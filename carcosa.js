/* the wheel is a safe. one step one way, eight back, nine back, five back, then let it rest.
   app.js calls Carcosa.step(±n) for every step and Carcosa.rest() when the wheel stops */
const Carcosa = (() => {
  const CODE = [1, 8, 9, 5];
  const VOLUME = .4; /* click loudness, 0 to 1 */
  const el = document.getElementById("carcosa"), poem = el.querySelector("div");
  let runs = [], timer, busy = false;

  poem.innerHTML = `Along the shore the cloud waves break,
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
Lost Carcosa.`.split("\n\n").map(v => `<p>${v}</p>`).join("");

  /* click.wav plays on the 1, the 8, the 9 and the 5, and nowhere else.
     browsers only allow sound after a tap, click or key. the file loads right away so it's ready by then */
  let audio, sound;
  const file = fetch("click.wav").then(r => r.arrayBuffer()).catch(() => null);
  const wake = () => {
    if (!audio) {
      audio = new AudioContext();
      sound = file.then(b => audio.decodeAudioData(b)).catch(() => null);
    }
    if (audio.state !== "running") audio.resume();
  };
  for (const e of ["pointerdown", "pointerup", "touchend", "keydown", "click", "wheel"]) addEventListener(e, wake, { capture: true, passive: true });
  const click = async () => {
    if (!audio) return;
    const asked = performance.now(), buffer = await sound;
    await audio.resume();
    if (!buffer || performance.now() - asked > 2500) return;
    const src = audio.createBufferSource(), vol = audio.createGain();
    vol.gain.value = VOLUME;
    src.buffer = buffer; src.connect(vol).connect(audio.destination); src.start();
  };
  /* follow the furthest attempt still possible, and only answer on its exact number */
  const listen = () => {
    const n = runs.map(Math.abs);
    for (let k = n.length; k; k--) {
      const tail = n.slice(-k), now = tail.pop();
      if (tail.every((x, i) => x === CODE[i]) && now <= CODE[k - 1]) return void (now === CODE[k - 1] && click());
    }
  };

  /* the hub as it is on screen right now, so the yellow grows out of it exactly */
  const hub = () => {
    const b = document.getElementById("hub").getBoundingClientRect();
    return `circle(${b.width / 2}px at ${b.left + b.width / 2}px ${b.top + b.height / 2}px)`;
  };
  const full = () => hub().replace(/^circle\([\d.]+px/, "circle(" + Math.hypot(innerWidth, innerHeight) * 1.5 + "px");
  const play = (frames, ms) => el.animate(frames, { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : ms, fill: "both" });

  /* the wheel's own text leaves before the yellow comes, and returns after it's gone */
  const quiet = on => document.getElementById("hub").classList.toggle("quiet", on);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  const open = async () => {
    if (busy || el.open) return;
    busy = true; runs = [];
    quiet(true);
    await wait(400);
    const blue = getComputedStyle(document.getElementById("hub")).backgroundColor, yellow = "#f3c62e";
    const a = play([
      { clipPath: hub(), backgroundColor: blue, easing: "ease-in-out" },
      { clipPath: hub(), backgroundColor: yellow, offset: .45, easing: "cubic-bezier(.6,0,.2,1)" },
      { clipPath: full(), backgroundColor: yellow }], 2000);
    el.showModal();
    el.focus();
    await a.finished;
    a.cancel();
    el.classList.add("read");
    busy = false;
  };
  const close = async () => {
    if (busy || !el.open) return;
    busy = true;
    el.classList.remove("read");
    await wait(300);
    const blue = getComputedStyle(document.getElementById("hub")).backgroundColor, yellow = getComputedStyle(el).backgroundColor;
    const a = play([
      { clipPath: full(), backgroundColor: yellow, easing: "cubic-bezier(.6,0,.2,1)" },
      { clipPath: hub(), backgroundColor: yellow, offset: .6, easing: "ease-in-out" },
      { clipPath: hub(), backgroundColor: blue }], 1500);
    await a.finished;
    el.close();
    a.cancel();
    quiet(false);
    busy = false;
  };
  el.addEventListener("click", e => { if (!e.target.closest("a")) close(); });
  el.addEventListener("cancel", e => { e.preventDefault(); close(); });

  return {
    get open() { return el.open; },
    step(d) {
      clearTimeout(timer);
      if (runs.length && Math.sign(runs.at(-1)) === Math.sign(d)) runs[runs.length - 1] += d;
      else runs.push(d);
      runs = runs.slice(-4);
      listen();
    },
    rest() {
      clearTimeout(timer);
      if (runs.length === 4 && CODE.every((c, i) => Math.abs(runs[i]) === c)) timer = setTimeout(open, 600);
    }
  };
})();
