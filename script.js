/* ==========================================================================
   config: edit these
   ========================================================================== */

/* projects list. add, remove or reorder here, sorting is handled for you */
const PROJECTS = [
  {name:"Kobold", cat:"KOReader plugin", status:"Maintained",
   desc:"KOReader home screen styled like a stock e-reader home.",
   url:"https://github.com/unitreign/kobold", action:"View repo",
   stack:["Lua","KOReader"]},
  {name:"Delve", cat:"Indie game", status:"Maintained",
   desc:"Dungeon diving minigame. Swipe to move down.",
   url:"https://delve.reign.fyi/", action:"Play Delve",
   stack:["Vanilla JS","Canvas 2D","Web Audio"]},
  {name:"NOUS", cat:"Firmware", status:"Occasional",
   desc:"Custom Xteink X4 firmware for fast, offline EPUB reading. Reading stats, auto-sleep, hidden books, batch convert.",
   url:"https://github.com/unitreign/nous", action:"View repo",
   site:"https://nous.reign.fyi/", siteLabel:"Visit site",
   stack:["C++","ESP32","PlatformIO"]},
  {name:"PlayTime", cat:"Handheld app", status:"Maintained",
   desc:"Knulli app to track game playtimes.",
   url:"https://github.com/unitreign/playtime", action:"View repo",
   stack:["Go","SDL2","Knulli"]},
  {name:"Loomi", cat:"Internet radio", status:"Complete",
   desc:"Internet radio.",
   url:"https://github.com/unitreign/loomi-web", action:"View repo",
   site:"https://loomi-pied.vercel.app/", siteLabel:"Open radio",
   stack:["JavaScript","Radio API","Vercel"]},
  {name:"Ocean Flame", cat:"Firmware editor", status:"Complete",
   desc:"Firmware image and font editor for Snowsky Echo and Echo Mini. Fork of flame-ocean with support for the Echo.",
   url:"https://github.com/unitreign/ocean-flame", action:"View repo",
   site:"https://oflame.reign.fyi/", siteLabel:"Open editor",
   stack:["Svelte 5","SvelteKit","Bun"]},
  {name:"Spark", cat:"Theme editor", status:"Complete",
   desc:"Custom theme maker for Snowsky Echo.",
   url:"https://spark.reign.fyi/", action:"Open Spark",
   stack:["Vanilla JS","Canvas API"]}
];

/* sort order for the Status option */
const STATUS_RANK = {"Live":0,"Maintained":1,"Occasional":2,"Finished":3,"Complete":4,"Paused":5};

/* repos pulled into the Log tab and the desktop commit ticker */
const LOG_REPOS = [
  {repo:"unitreign/kobold",   label:"Kobold",   limit:10},
  {repo:"unitreign/playtime", label:"PlayTime", limit:3}
];
const LOG_KEYWORD = "";  // e.g. "[log]" to only include matching commits; "" = every commit
const LOG_MANUAL = [];   // hand-written entries: {date:"YYYY-MM-DD", label:"Name", title:"..."}
const LOG_CACHE_KEY = "reign-log-cache-v1";

/* accent colors, each with a dark and a light version */
const PALETTES = [
  {name:"Alarm red",      dark:"#ff5a4a", light:"#c62f1f"},
  {name:"Signal yellow",  dark:"#f2dc5a", light:"#f0cf1c"},
  {name:"Acid lime",      dark:"#c4f535", light:"#7fb300"},
  {name:"Hazard orange",  dark:"#ff8a3d", light:"#e0561a"},
  {name:"Coolant cyan",   dark:"#6fe6ff", light:"#0a7fa0"},
  {name:"Phosphor green", dark:"#7dff9a", light:"#1f8f3e"},
  {name:"Pale violet",    dark:"#b9a4ff", light:"#5b3fd6"},
  {name:"Bone pink",      dark:"#ff9fc9", light:"#c2286b"}
];

/* hidden entry: click the power lamp five times */
const CARCOSA = {name:"Carcosa", cat:"Poem", status:"Found", desc:"", poem:`Along the shore the cloud waves break,
The twin suns sink behind the lake,
The shadows lengthen
In Carcosa.
Strange is the night where black stars rise,
And strange moons circle through the skies
But stranger still is
Lost Carcosa.
Songs that the Hyades shall sing,
Where flap the tatters of the King,
Must die unheard in
Dim Carcosa.
Song of my soul, my voice is dead;
Die thou, unsung, as tears unshed
Shall dry and die in
Lost Carcosa.`};


/* ==========================================================================
   helpers
   ========================================================================== */
const $ = id => document.getElementById(id);
const root = document.documentElement;
const esc = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad2 = n => String(n).padStart(2, "0");
const stackChips = p => (p.stack || []).map(t => `<li>${esc(t)}</li>`).join("");
const counter = pos => `${pad2(pos + 1)} / ${pad2(PROJECTS.length)}`;
const reducedMotion = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const phoneMQ = matchMedia("(max-width:820px)");

const store = {
  get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k,v); } catch(e){} }
};


/* ==========================================================================
   github log: commits cached on this device, refreshed with ETags
   ========================================================================== */
const logsEl = $("logs");
let logCache = {};
try { logCache = JSON.parse(localStorage.getItem(LOG_CACHE_KEY)) || {}; } catch(e){ logCache = {}; }
const saveLogCache = () => store.set(LOG_CACHE_KEY, JSON.stringify(logCache));

function cachedEntries(cfg){
  const c = logCache[cfg.repo];
  if(!c || !c.commits) return [];
  return c.commits.slice(0, cfg.limit).map(x => ({date:x.date, label:cfg.label, title:x.title, url:x.url}));
}

/* returns true if the repo changed, false if GitHub says nothing new (304) */
async function fetchRepo(cfg){
  const cached = logCache[cfg.repo] || {};
  const headers = {"Accept":"application/vnd.github+json"};
  if(cached.etag) headers["If-None-Match"] = cached.etag;
  const perPage = LOG_KEYWORD ? 50 : cfg.limit;
  const res = await fetch(`https://api.github.com/repos/${cfg.repo}/commits?per_page=${perPage}`, {headers});
  if(res.status === 304){
    logCache[cfg.repo] = {...cached, checkedAt: Date.now()};
    return false;
  }
  if(!res.ok) throw new Error(cfg.repo + " " + res.status);
  const kw = LOG_KEYWORD.toLowerCase();
  const commits = (await res.json())
    .filter(c => !kw || c.commit.message.toLowerCase().includes(kw))
    .slice(0, cfg.limit)
    .map(c => ({
      date: c.commit.author.date.slice(0,10),
      title: c.commit.message.split("\n")[0],
      url: c.html_url
    }));
  logCache[cfg.repo] = {etag: res.headers.get("ETag"), checkedAt: Date.now(), commits};
  return true;
}

function renderLog(status){
  const entries = [...LOG_MANUAL, ...LOG_REPOS.flatMap(cachedEntries)]
    .sort((a,b) => b.date.localeCompare(a.date));
  logsEl.innerHTML = `<p class="sync">${esc(status)}</p>` + (entries.length ? entries.map(l => `
    <article class="entry">
      <span class="d">${esc(l.date)}</span>
      <span class="p">${esc(l.label)}</span>
      <h4>${l.url ? `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title)}</a>` : esc(l.title)}</h4>
    </article>`).join("") : `<p class="empty">No entries yet.</p>`);
}

async function refreshLog(){
  renderLog("Checking GitHub...");
  let changed = false, failed = false;
  for(const cfg of LOG_REPOS){
    try { changed = (await fetchRepo(cfg)) || changed; }
    catch(e){ failed = true; }
  }
  saveLogCache();
  renderLog(failed ? "Offline or rate limited. Showing saved entries."
          : changed ? "Updated just now."
          : "Up to date.");
}


/* ==========================================================================
   projects: sorting
   ========================================================================== */
const sortEl = $("sort");
const dirBtn = $("dir");
let sortKey = "no", sortDir = "asc";
let order = [];   // PROJECTS indices in display order

function orderIndices(){
  const P = PROJECTS;
  const byName = (a,b) => P[a].name.localeCompare(P[b].name);
  const cmp = {
    no:     (a,b) => a - b,
    name:   byName,
    status: (a,b) => (STATUS_RANK[P[a].status] ?? 9) - (STATUS_RANK[P[b].status] ?? 9) || byName(a,b),
    cat:    (a,b) => P[a].cat.localeCompare(P[b].cat) || byName(a,b)
  }[sortKey];
  const idx = P.map((_,i) => i).sort(cmp);
  if(sortDir === "desc") idx.reverse();
  return idx;
}

function setDir(d){
  sortDir = d;
  dirBtn.dataset.dir = d;
  dirBtn.setAttribute("aria-label", d === "asc" ? "Sorted ascending, switch to descending" : "Sorted descending, switch to ascending");
}

sortEl.addEventListener("change", () => { sortKey = sortEl.value; store.set("reign-sort", sortKey); renderRows(); });
dirBtn.addEventListener("click", () => {
  setDir(sortDir === "asc" ? "desc" : "asc");
  store.set("reign-sortdir", sortDir);
  renderRows();
});


/* ==========================================================================
   projects: list rows
   ========================================================================== */
const rows = $("rows");

function renderRows(){
  order = orderIndices();
  rows.innerHTML = order.map((i,pos) => {
    const p = PROJECTS[i];
    return `
    <button class="bar" data-i="${i}" aria-haspopup="dialog">
      <span class="top"><span class="ix">${pad2(pos+1)}</span><span class="tag">${esc(p.status)}</span></span>
      <span class="body"><h2>${esc(p.name)}</h2><span class="meta">${esc(p.cat)} · ${esc(p.status)}</span>${p.desc ? `<span class="desc">${esc(p.desc)}</span>` : ""}</span>
      <span class="go" aria-hidden="true">→</span>
    </button>`;
  }).join("");
  rows.querySelectorAll(".bar").forEach(b => b.addEventListener("click", () => {
    if(phoneMQ.matches) openAt(+b.dataset.i); else selectProject(+b.dataset.i);
  }));
  if(!PROJECTS[selIdx]) selIdx = order[0];
  markSelected();
  renderDetail(selIdx, false);
}

/* desktop: up/down arrows move the selection */
rows.addEventListener("keydown", e => {
  if(phoneMQ.matches || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
  const cur = e.target.closest(".bar"); if(!cur) return;
  e.preventDefault();
  const pos = order.indexOf(+cur.dataset.i) + (e.key === "ArrowDown" ? 1 : -1);
  if(pos < 0 || pos >= order.length) return;
  selectProject(order[pos]);
  const next = rows.querySelector(`.bar[data-i="${order[pos]}"]`);
  if(next){ next.focus(); next.scrollIntoView({block:"nearest"}); }
});

/* phones: row height follows the viewport, ~5 visible with the next one peeking in */
function slotRows(){
  if(!phoneMQ.matches){ rows.style.removeProperty("--slot"); return; }
  const cs = getComputedStyle(rows);
  const h = rows.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  if(h <= 0) return;
  rows.style.setProperty("--slot", (h / 5.2) + "px");
}
let slotFrame = 0;
new ResizeObserver(() => {
  cancelAnimationFrame(slotFrame);
  slotFrame = requestAnimationFrame(slotRows);
}).observe(rows);


/* ==========================================================================
   projects: desktop detail pane + commit ticker
   ========================================================================== */
const detailEl = $("detail");
let selIdx = -1;

const ghRepo = u => ((u || "").match(/github\.com\/([^/]+\/[^/#?]+)/i) || [])[1] || null;
/* the ticker only follows repos listed in LOG_REPOS */
const cfgFor = repo => LOG_REPOS.find(c => c.repo.toLowerCase() === (repo || "").toLowerCase()) || null;

function markSelected(){
  rows.querySelectorAll(".bar").forEach(b => b.setAttribute("aria-current", +b.dataset.i === selIdx ? "true" : "false"));
}

function selectProject(i){
  if(i === selIdx) return;
  selIdx = i;
  markSelected();
  renderDetail(i, true);
}

function renderDetail(i, animate){
  const p = PROJECTS[i]; if(!p) return;
  const cfg = p.poem ? null : cfgFor(ghRepo(p.url));
  const repo = cfg ? cfg.repo : null;
  detailEl.innerHTML = `
    <div class="d-inner">
      <div class="d-top"><span>${counter(order.indexOf(i))}</span><span class="d-tag">${esc(p.status)}</span></div>
      <div class="d-main">
        <h2>${esc(p.name)}</h2>
        <div class="d-cat">${esc(p.cat)}</div>
        ${p.stack ? `<ul class="stack">${stackChips(p)}</ul>` : ""}
        <p${p.poem ? ' class="poem"' : ""}>${esc(p.poem || p.desc)}</p>
        ${p.note ? `<p class="d-note">${esc(p.note)}</p>` : ""}
      </div>
      ${p.poem ? "" : `<div class="d-bottom">
        <dl><dt>Link</dt><dd>${esc(p.url)}</dd></dl>
        <div class="d-actions">
          <a class="btn primary" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.action || "Open")} ↗</a>
          ${p.site ? `<a class="btn" href="${esc(p.site)}" target="_blank" rel="noopener">${esc(p.siteLabel || "Visit site")} ↗</a>` : ""}
        </div>
        ${repo ? `<div class="d-ticker" id="d-ticker"></div>` : ""}
      </div>`}
    </div>`;
  if(animate && !reducedMotion()) detailEl.firstElementChild.classList.add("in");
  detailEl.scrollTop = 0;
  if(repo) loadTicker(i, repo);
}

function paintTicker(i, repo, note){
  const box = $("d-ticker");
  if(!box || selIdx !== i) return;
  const items = cachedEntries(cfgFor(repo)).slice(0, 3);
  box.innerHTML = `<div class="t-head"><span>Latest commits</span><span>${esc(repo)}</span></div>` +
    (items.length
      ? `<ul>${items.map(c => `<li><span class="dt">${esc(c.date)}</span><a href="${esc(c.url)}" target="_blank" rel="noopener" title="${esc(c.title)}">${esc(c.title)}</a></li>`).join("")}</ul>`
      : `<p class="t-empty">${esc(note || "No commits to show.")}</p>`);
}

async function loadTicker(i, repo){
  paintTicker(i, repo, "Checking GitHub...");
  const c = logCache[repo];
  if(c && c.commits && Date.now() - (c.checkedAt || 0) < 600000) return;  // fresh enough (10 min)
  let note = "";
  try { await fetchRepo(cfgFor(repo)); saveLogCache(); }
  catch(e){ note = "Offline or rate limited."; }
  paintTicker(i, repo, note);
}


/* ==========================================================================
   projects: phone modal, prev/next follow the current sort, slides between
   ========================================================================== */
const dlg = $("dlg");
const dlgBody = $("dlg-bodyel");
let curPos = 0, closeTimer = 0;

function closeDlg(){
  if(!dlg.open || dlg.classList.contains("closing")) return;
  dlg.classList.add("closing");
  closeTimer = setTimeout(() => { dlg.close(); dlg.classList.remove("closing"); }, 140);
}

function slideFrom(dir, ghost){
  const o = {duration:280, easing:"cubic-bezier(.2,.8,.2,1)", fill:"both"};
  ghost.animate([{transform:"translateX(0)"},{transform:`translateX(${-dir*100}%)`}], o).onfinish = () => ghost.remove();
  dlgBody.animate([{transform:`translateX(${dir*100}%)`},{transform:"translateX(0)"}], o);
}

/* snapshot the current body so it can slide out while the new one slides in */
function makeGhost(){
  dlgBody.getAnimations().forEach(a => a.cancel());
  dlgBody.parentNode.querySelectorAll(".ghost").forEach(g => g.remove());
  const ghost = dlgBody.cloneNode(true);
  ghost.removeAttribute("id");
  ghost.querySelectorAll("[id]").forEach(e => e.removeAttribute("id"));
  ghost.classList.add("ghost");
  ghost.setAttribute("aria-hidden", "true");
  dlgBody.parentNode.insertBefore(ghost, dlgBody);
  ghost.scrollTop = dlgBody.scrollTop;
  return ghost;
}

function fill(pos, dir = 0){
  const ghost = dir && dlg.open && phoneMQ.matches && !reducedMotion() ? makeGhost() : null;
  curPos = (pos + order.length) % order.length;
  const p = PROJECTS[order[curPos]];

  $("dlg-num").textContent = counter(curPos);
  $("dlg-name").textContent = p.name;
  $("dlg-cat").textContent = p.cat;
  const stack = $("dlg-stack");
  stack.innerHTML = stackChips(p);
  stack.hidden = !p.stack;
  const desc = $("dlg-desc");
  desc.textContent = p.poem || p.desc;
  desc.style.whiteSpace = p.poem ? "pre-line" : "";
  dlgBody.querySelector("dl").hidden = !!p.poem;
  const note = $("dlg-note");
  note.hidden = !p.note; note.textContent = p.note || "";
  $("dlg-status").textContent = p.status;
  $("dlg-url").textContent = p.url;
  const open = $("dlg-open");
  open.hidden = !!p.poem;
  open.href = p.url; open.textContent = (p.action || "Open") + " ↗";
  const site = $("dlg-site");
  site.hidden = !p.site || !!p.poem;
  site.href = p.site || "#";
  site.textContent = (p.siteLabel || "Visit site") + " ↗";

  dlgBody.scrollTop = 0;
  if(ghost) slideFrom(dir, ghost);
}

function openAt(i){
  const pos = order.indexOf(i);
  fill(pos < 0 ? 0 : pos);
  clearTimeout(closeTimer);
  dlg.classList.remove("closing");
  if(!dlg.open) dlg.showModal();
}

dlg.addEventListener("cancel", e => { e.preventDefault(); closeDlg(); });
dlg.addEventListener("click", e => { if(e.target === dlg) closeDlg(); });
$("dlg-close").addEventListener("click", closeDlg);
$("dlg-prev").addEventListener("click", () => fill(curPos-1, -1));
$("dlg-next").addEventListener("click", () => fill(curPos+1, 1));
document.addEventListener("keydown", e => {
  if(!dlg.open) return;
  if(e.key === "ArrowRight") fill(curPos+1, 1);
  if(e.key === "ArrowLeft")  fill(curPos-1, -1);
});


/* ==========================================================================
   tabs: Projects, Log, About
   ========================================================================== */
const tabs = ["tab-projects","tab-log","tab-about"].map($);
const panels = ["panel-projects","panel-log","panel-about"].map($);

function showTab(i){
  tabs.forEach((t,k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
  panels.forEach((p,k) => { p.hidden = k !== i; });
  const shown = panels[i];
  shown.classList.remove("tab-in");
  void shown.offsetWidth;  // restart the animation
  shown.classList.add("tab-in");
  store.set("reign-tab", String(i));
}

tabs.forEach((t,i) => {
  t.addEventListener("click", () => showTab(i));
  t.addEventListener("keydown", e => {
    if(e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    showTab(n); tabs[n].focus();
  });
});


/* ==========================================================================
   theme + accent color
   ========================================================================== */
const themeBtn = $("theme");
const themeIco = $("theme-ico");
const palette = $("palette");
const SUN = '<circle cx="12" cy="12" r="4.5"/><line x1="12" y1="2" x2="12" y2="4.5"/><line x1="12" y1="19.5" x2="12" y2="22"/><line x1="2" y1="12" x2="4.5" y2="12"/><line x1="19.5" y1="12" x2="22" y2="12"/><line x1="4.9" y1="4.9" x2="6.7" y2="6.7"/><line x1="17.3" y1="17.3" x2="19.1" y2="19.1"/><line x1="4.9" y1="19.1" x2="6.7" y2="17.3"/><line x1="17.3" y1="6.7" x2="19.1" y2="4.9"/>';
const MOON = '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>';
let accentIndex = 0;

palette.innerHTML = PALETTES.map((c,i) =>
  `<button class="swatch" data-i="${i}" aria-pressed="false" title="${esc(c.name)}"></button>`).join("");
const swatches = [...palette.querySelectorAll(".swatch")];

const getTheme = () => root.dataset.theme === "light" ? "light" : "dark";

function applyAccent(){
  const t = getTheme();
  root.style.setProperty("--yellow", PALETTES[accentIndex][t]);
  swatches.forEach((s,k) => {
    s.setAttribute("aria-pressed", k === accentIndex);
    s.style.setProperty("--c", PALETTES[k][t]);
  });
}

function applyTheme(t){
  root.dataset.theme = t;
  themeIco.innerHTML = t === "dark" ? MOON : SUN;
  themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
  themeBtn.setAttribute("aria-pressed", t === "light");
  applyAccent();
}

/* cross-fade the whole screen when the browser supports view transitions */
function themeSwap(next){
  const swap = () => { applyTheme(next); store.set("reign-theme", next); };
  if(document.startViewTransition && !reducedMotion()) document.startViewTransition(swap);
  else swap();
}

swatches.forEach((s,i) => s.addEventListener("click", () => {
  accentIndex = i; applyAccent(); store.set("reign-accent-v2", String(i));
}));
themeBtn.addEventListener("click", () => themeSwap(getTheme() === "dark" ? "light" : "dark"));

/* palette popover: hover on desktop, press and hold on touch */
const popWrap = themeBtn.parentElement;
const hoverDevice = matchMedia("(hover:hover)");
let openT = 0, closeT = 0, pressT = 0, held = false;
const openPal = () => { clearTimeout(closeT); palette.hidden = false; };
const closePal = () => { palette.hidden = true; };

popWrap.addEventListener("mouseenter", () => {
  if(!hoverDevice.matches) return;
  clearTimeout(closeT);
  openT = setTimeout(openPal, 350);
});
popWrap.addEventListener("mouseleave", () => {
  if(!hoverDevice.matches) return;
  clearTimeout(openT);
  closeT = setTimeout(closePal, 200);
});
themeBtn.addEventListener("pointerdown", () => {
  held = false;
  pressT = setTimeout(() => { held = true; openPal(); }, 450);
});
["pointerup","pointerleave","pointercancel"].forEach(ev => themeBtn.addEventListener(ev, () => clearTimeout(pressT)));
/* a completed hold shouldn't also toggle the theme */
document.addEventListener("click", e => {
  if(held && e.target.closest("#theme")){ e.stopPropagation(); e.preventDefault(); held = false; }
}, true);
document.addEventListener("pointerdown", e => { if(!popWrap.contains(e.target)) closePal(); });
document.addEventListener("keydown", e => { if(e.key === "Escape") closePal(); });


/* ==========================================================================
   easter egg: power lamp x5 adds Carcosa
   ========================================================================== */
let pwrCount = 0, pwrT = 0;
$("power").addEventListener("click", () => {
  pwrCount++;
  clearTimeout(pwrT);
  pwrT = setTimeout(() => { pwrCount = 0; }, 3000);
  if(pwrCount < 5) return;
  pwrCount = 0;
  if(!PROJECTS.some(p => p.poem)){
    PROJECTS.push(CARCOSA);
    renderRows();
  }
});


/* ==========================================================================
   dot sheet: something wanders under the background grid every now and then.
   you never see it, only the dots above it lifting toward you (bigger).
   ========================================================================== */
(() => {
  if(reducedMotion()) return;  // keep the plain CSS dots

  const GAP = 14, R = 1.1;               // same grid as the CSS background
  const LIFT = 2.6, SPREAD = 5;          // max extra radius / outward push at the peak
  /* cursor magnet: pulls dots toward it, weaker when a card sits between it and the sheet */
  const MAG_RADIUS = 70, MAG_PULL = 7, MAG_LIFT = 1.8;
  const MAG_OPEN = 1, MAG_ON_CARD = .35;
  const CARDS = ".logo,.statement,.icon-btn,.panel,.palette,dialog,.bezel-top span";
  const cv = document.createElement("canvas");
  cv.id = "sheet";
  cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  root.classList.add("sheet-on");
  const ctx = cv.getContext("2d");

  let W = 0, H = 0, cols = 0, rowsN = 0, hgt = new Float32Array(0), color = "#2a2a22";
  function resize(){
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / GAP) + 1; rowsN = Math.ceil(H / GAP) + 1;
    hgt = new Float32Array(cols * rowsN);
    mag = new Float32Array(cols * rowsN);
    dirty = true;
  }

  /* ---- the magnet (mouse/pen only, touch has no hover) ---- */
  let mag = new Float32Array(0);
  const cursor = {x:-999, y:-999, on:false, strength:0};
  addEventListener("pointermove", e => {
    if(e.pointerType === "touch") return;
    cursor.x = e.clientX; cursor.y = e.clientY; cursor.on = true;
    cursor.overCard = !!(e.target.closest && e.target.closest(CARDS));
  }, {passive:true});
  document.documentElement.addEventListener("pointerleave", () => { cursor.on = false; });
  addEventListener("blur", () => { cursor.on = false; });
  const readColor = () => { color = getComputedStyle(root).getPropertyValue("--mute").trim() || color; dirty = true; };
  new MutationObserver(readColor).observe(root, {attributes:true, attributeFilter:["data-theme"]});

  /* ---- the critter ---- */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const cat = {x:-999, y:-999, ang:0, v:0, tx:0, ty:0, len:0, wid:0, state:"rest", timer:rnd(2, 6), exit:false, seed:rnd(0, 99)};

  const edgePoint = () => {
    const m = 90, side = Math.floor(rnd(0, 4));
    return side === 0 ? [-m, rnd(0, H)] : side === 1 ? [W + m, rnd(0, H)]
         : side === 2 ? [rnd(0, W), -m] : [rnd(0, W), H + m];
  };
  const midPoint = () => [rnd(W * .12, W * .88), rnd(H * .15, H * .85)];
  function goTo(exit){
    [cat.tx, cat.ty] = exit ? edgePoint() : midPoint();
    cat.exit = exit; cat.state = "move"; cat.flee = false;
  }

  /* spooked: bolt straight off the closest edge */
  function flee(){
    const m = 90, l = cat.x, r = W - cat.x, t = cat.y, b = H - cat.y, min = Math.min(l, r, t, b);
    [cat.tx, cat.ty] = min === l ? [-m, cat.y] : min === r ? [W + m, cat.y]
                     : min === t ? [cat.x, -m] : [cat.x, H + m];
    cat.exit = true; cat.state = "move"; cat.flee = true;
  }

  function think(dt){
    /* cursor touched it: run */
    if(cat.state !== "rest" && !cat.flee && cursor.on &&
       Math.hypot(cursor.x - cat.x, cursor.y - cat.y) < Math.max(cat.len, cat.wid) * 1.1) flee();

    if(cat.state === "rest"){
      if((cat.timer -= dt) > 0) return;
      [cat.x, cat.y] = edgePoint();
      cat.ang = Math.atan2(H / 2 - cat.y, W / 2 - cat.x);
      cat.v = 0;
      goTo(Math.random() < .45);              // straight across, or wander in and stop
      return;
    }
    if(cat.state === "pause"){
      if((cat.timer -= dt) > 0) return;
      goTo(Math.random() < .55);              // leave, or shuffle somewhere else
      return;
    }
    /* moving: steer toward the target with a bit of wander, ease in and out */
    const dx = cat.tx - cat.x, dy = cat.ty - cat.y, dist = Math.hypot(dx, dy);
    if(dist < 12){
      if(cat.exit){ cat.state = "rest"; cat.timer = rnd(6, 22); cat.x = cat.y = -999; }
      else { cat.state = "pause"; cat.timer = rnd(2.5, 9); }
      return;
    }
    const t = performance.now() / 1000;
    const want = Math.atan2(dy, dx) + Math.sin(t * .9 + cat.seed) * (cat.flee ? .12 : .5) * Math.min(1, dist / 200);
    let d = want - cat.ang;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const turn = cat.flee ? 7 : 2.2;
    cat.ang += Math.max(-turn * dt, Math.min(turn * dt, d));
    const top = cat.flee ? 340 : 85 + Math.sin(t * .37 + cat.seed) * 25;
    const goal = cat.flee ? top : Math.min(top, dist * 1.2);  // slow down when arriving (unless running)
    cat.v += (goal - cat.v) * Math.min(1, dt * (cat.flee ? 6 : 2));
    cat.x += Math.cos(cat.ang) * cat.v * dt;
    cat.y += Math.sin(cat.ang) * cat.v * dt;
  }

  /* ---- render ---- */
  let dirty = true, last = performance.now();
  function frame(now){
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    think(dt);

    /* long and narrow when walking, curls up round when it stops (and breathes) */
    const moving = cat.state === "move";
    const breathe = moving ? 1 : 1 + Math.sin(now / 1000 * 2.2) * .05;
    cat.len += ((moving ? 50 : 36) * breathe - cat.len) * Math.min(1, dt * 3);
    cat.wid += ((moving ? 27 : 34) * breathe - cat.wid) * Math.min(1, dt * 3);
    const present = cat.state !== "rest";
    const c = Math.cos(cat.ang), s = Math.sin(cat.ang);
    const ia = 1 / (2 * cat.len * cat.len), ib = 1 / (2 * cat.wid * cat.wid);
    const reach = cat.len * 3.2;

    /* magnet strength eases between open (strong) and over a card (damped) */
    const magGoal = !cursor.on ? 0 : cursor.overCard ? MAG_ON_CARD : MAG_OPEN;
    cursor.strength += (magGoal - cursor.strength) * Math.min(1, dt * 6);
    if(cursor.strength < .003) cursor.strength = 0;
    const mi = 1 / (2 * MAG_RADIUS * MAG_RADIUS), mreach = MAG_RADIUS * 3;

    let active = false;
    const k = Math.min(1, dt * 7);  // how fast the sheet follows (the lag gives it some give)
    const km = Math.min(1, dt * 10);
    for(let j = 0; j < rowsN; j++){
      for(let i = 0; i < cols; i++){
        const n = j * cols + i;
        const px = i * GAP + GAP / 2, py = j * GAP + GAP / 2;
        let target = 0;
        if(present){
          const dx = px - cat.x, dy = py - cat.y;
          if(dx > -reach && dx < reach && dy > -reach && dy < reach){
            const u = dx * c + dy * s, v = -dx * s + dy * c;
            target = Math.exp(-(u * u * ia + v * v * ib));
          }
        }
        const h = hgt[n] + (target - hgt[n]) * k;
        hgt[n] = h < .002 ? 0 : h;

        let mt = 0;
        if(cursor.strength){
          const dx = px - cursor.x, dy = py - cursor.y;
          if(dx > -mreach && dx < mreach && dy > -mreach && dy < mreach){
            /* raised dots (over the critter) are closer to the magnet, so they feel it more */
            mt = cursor.strength * Math.exp(-(dx * dx + dy * dy) * mi) * (1 + hgt[n] * .6);
          }
        }
        const m = mag[n] + (mt - mag[n]) * km;
        mag[n] = m < .002 ? 0 : m;

        if(hgt[n] || mag[n]) active = true;
      }
    }

    if(active || dirty){
      dirty = active;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = color;
      ctx.beginPath();
      for(let j = 0; j < rowsN; j++){
        for(let i = 0; i < cols; i++){
          const n = j * cols + i, h = hgt[n], m = mag[n];
          let x = i * GAP + GAP / 2, y = j * GAP + GAP / 2;
          if(h){
            /* closer to us = bigger, and nudged out from the bump like perspective */
            const dx = x - cat.x, dy = y - cat.y, d = Math.hypot(dx, dy) || 1;
            x += dx / d * h * SPREAD; y += dy / d * h * SPREAD;
          }
          if(m){
            /* slide toward the cursor, never past it */
            const dx = cursor.x - x, dy = cursor.y - y, d = Math.hypot(dx, dy) || 1;
            const step = Math.min(m * MAG_PULL, d * .5);
            x += dx / d * step; y += dy / d * step;
          }
          const r = R + h * LIFT + m * MAG_LIFT;
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
      }
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  addEventListener("resize", resize);
  resize();
  readColor();
  requestAnimationFrame(frame);
})();


/* ==========================================================================
   boot: restore saved choices, then render
   ========================================================================== */
const savedSort = store.get("reign-sort");
sortKey = ["no","name","status","cat"].includes(savedSort) ? savedSort : "no";
sortEl.value = sortKey;
setDir(store.get("reign-sortdir") === "desc" ? "desc" : "asc");

const savedAccent = parseInt(store.get("reign-accent-v2"), 10);
if(PALETTES[savedAccent]) accentIndex = savedAccent;

const savedTheme = store.get("reign-theme");
const sysLight = matchMedia("(prefers-color-scheme: light)");
applyTheme(savedTheme === "light" || savedTheme === "dark" ? savedTheme : (sysLight.matches ? "light" : "dark"));
/* follow the system until a theme is picked by hand */
sysLight.addEventListener("change", e => {
  if(!store.get("reign-theme")) applyTheme(e.matches ? "light" : "dark");
});

renderRows();
slotRows();
refreshLog();

const savedTab = parseInt(store.get("reign-tab"), 10);
showTab(savedTab >= 0 && savedTab < 3 ? savedTab : 0);
