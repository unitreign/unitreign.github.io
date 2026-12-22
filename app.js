/* Builds the whole page from projects.js. Nothing to edit here. */
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const notes = typeof ABOUT === "undefined" ? {} : ABOUT;
  const list = PROJECTS.filter(p => !p.hidden);
  const n = list.length, dial = $("dial"), ring = $("ring");

  $("tagline").textContent = typeof TAGLINE === "undefined" ? "" : TAGLINE;

  /* a short list repeats until it fills the wheel. copies are hidden from screen readers */
  const slots = n * Math.ceil(14 / n), step = 360 / slots;
  ring.style.setProperty("--step", step);
  ring.innerHTML = Array.from({ length: slots }, (_, s) => {
    const p = list[s % n], fit = Math.min(1, step / 18, 12 / p.name.length);
    return `<li style="--s:${s};--fit:${fit}" ${s < n ? "" : "aria-hidden=true"}><button data-s="${s}" ${s < n ? "" : "tabindex=-1"}>${esc(p.name)}</button></li>`;
  }).join("");
  const buttons = [...ring.querySelectorAll("button")];
  const mod = (a, b) => (a % b + b) % b;

  /* every project is stacked in the same spot with one visible, sharing the same rows. the longest text sets each row's height, so nothing moves between projects */
  $("info").innerHTML = list.map(p => `<article><h2>${esc(p.name)}</h2>
    <p class="kind">${[p.kind, p.status].filter(Boolean).map(esc).join(", ")}</p>
    <p class="what">${esc(p.what)}</p>
    <ul class="tags" aria-label="Built with">${(p.stack || "").split(",").map(t => t.trim()).filter(Boolean).map(t => `<li>${esc(t)}</li>`).join("")}</ul>
    <div class="links">${Object.entries(p.links || {}).map(([label, url]) =>
      `<a href="${esc(url)}" aria-label="${esc(label)}: ${esc(p.name)}">${esc(label)}</a>`).join("")}</div></article>`).join("");

  let rot = 0, at = null, hubText = "";
  const show = s => {
    if (s === at) return;
    at = s;
    buttons.forEach((b, i) => { b.classList.toggle("on", i === s); b.toggleAttribute("aria-current", i % n === s % n); });
    const p = list[s % n], on = [p.for].flat();
    const text = `for ${on.map(r => `<b>${esc(r)}</b>`).join("")}${on.length === 1 ? esc(notes[on[0]]) : ""}`;
    if (text !== hubText) {
      /* the old one fades out while the new one fades in on top */
      hubText = text;
      for (const old of $("hub").children) { old.className = "out"; setTimeout(() => old.remove(), 250); }
      $("hub").insertAdjacentHTML("beforeend", `<span>${text}</span>`);
    }
    [...$("info").children].forEach((a, i) => a.classList.toggle("on", i === s % n));
  };
  /* steps for the safe. a step counts once the wheel is well past halfway, so wobbling doesn't */
  let counted = null;
  const count = () => {
    if (counted === null) return;
    const d = Math.trunc((rot / step - counted) + Math.sign(rot / step - counted) * .25);
    if (d) { counted += d; Carcosa.step(d); }
  };
  const turn = r => { rot = r; count(); ring.style.setProperty("--rot", rot); show(mod(Math.round(rot / step), slots)); };
  const settle = (r = rot) => {
    turn(Math.round(r / step) * step);
    history.replaceState(null, "", "#" + slug(list[at % n].name));
    Carcosa.rest();
  };
  /* go to a slot the short way round */
  const go = s => settle(rot + (mod(s - rot / step + slots / 2, slots) - slots / 2) * step);

  /* drag: follow the finger around the hub, then coast a little */
  let hold = null;
  const angle = e => { const b = dial.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.right) * 180 / Math.PI; };
  dial.addEventListener("pointerdown", e => { if (e.button === 0) hold = { a: angle(e), y: e.clientY, x: e.clientX, v: 0, t: e.timeStamp, s: e.target.dataset.s, moved: false }; });
  addEventListener("pointermove", e => {
    if (!hold) return;
    if (!hold.moved && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) < 6) return;
    if (!hold.moved) { hold.moved = true; hold.a = angle(e); dial.classList.add("held"); }
    const a = angle(e), d = mod(a - hold.a + 180, 360) - 180, dt = Math.max(1, e.timeStamp - hold.t);
    hold.v = hold.v * .6 + d / dt * .4; hold.a = a; hold.t = e.timeStamp;
    turn(rot + d);
  });
  const drop = e => {
    if (!hold) return;
    const h = hold; hold = null;
    dial.classList.remove("held");
    if (h.moved) settle(rot + (e.timeStamp - h.t < 80 ? Math.max(-120, Math.min(120, h.v * 160)) : 0));
    else if (h.s && e.type === "pointerup") go(+h.s);
  };
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", drop);

  let rest;
  dial.addEventListener("wheel", e => {
    if (e.ctrlKey) return;
    e.preventDefault();
    turn(rot + Math.max(-step, Math.min(step, (e.deltaMode ? e.deltaY * 30 : e.deltaY) * .22)));
    clearTimeout(rest); rest = setTimeout(settle, 130);
  }, { passive: false });

  /* enter, space and screen readers click without a pointer */
  ring.addEventListener("click", e => { if (e.detail === 0 && e.target.dataset.s) go(+e.target.dataset.s); });
  ring.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) go(+e.target.dataset.s); });
  const nudge = d => settle((Math.round(rot / step) + d) * step);
  addEventListener("keydown", e => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d && !Carcosa.open && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); nudge(d); }
  });

  /* dark mode: follows the device until someone picks a side, then remembers it */
  const root = document.documentElement, system = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : system.matches;
  const mark = () => $("theme").setAttribute("aria-pressed", isDark());
  mark();
  system.addEventListener("change", mark);
  $("theme").onclick = () => {
    const next = isDark() ? "light" : "dark", b = $("theme").getBoundingClientRect();
    const swap = () => { root.dataset.theme = next; try { localStorage.setItem("reign-theme", next); } catch {} mark(); };
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
    root.style.setProperty("--x", b.left + b.width / 2 + "px");
    root.style.setProperty("--y", b.top + b.height / 2 + "px");
    document.startViewTransition(swap);
  };

  const fromUrl = () => Math.max(0, list.findIndex(p => slug(p.name) === location.hash.slice(1)));
  addEventListener("hashchange", () => go(fromUrl()));
  /* a small spin on load shows that it turns */
  const first = fromUrl();
  turn((first - 3) * step);
  requestAnimationFrame(() => requestAnimationFrame(() => { turn(first * step); counted = first; }));
}
