/* The only file you need to edit. Copy a block, change it, save.

   name    project name
   for     exactly what it runs on. a new one shows up on the site by itself
           for two, use a list: ["KOReader", "Knulli"]
   what    one or two sentences
   links   label: url. the first one is the main link

   optional: kind, status, stack, hidden: true
   order here = order on the site */

/* shown under your name. leave it as "" to hide it */
const TAGLINE = "What I make is what I need at that time.";

const PROJECTS = [
  {
    name: "Kobold",
    for: "KOReader",
    kind: "Plugin",
    status: "Maintained",
    what: "KOReader home screen styled like a stock e-reader home.",
    stack: "Lua, KOReader",
    links: { "Get it": "https://github.com/unitreign/kobold" }
  },
  {
    name: "NOUS",
    for: "Xteink X4",
    kind: "Firmware",
    status: "Occasional",
    what: "Custom Xteink X4 firmware for fast, offline EPUB reading. Reading stats, auto-sleep, hidden books, batch convert.",
    stack: "C++, ESP32, PlatformIO",
    links: { "Visit site": "https://nous.reign.fyi/", "Code": "https://github.com/unitreign/nous" }
  },
  {
    name: "Ocean Flame",
    for: "Snowsky Echo",
    kind: "Firmware editor",
    status: "Complete",
    what: "Firmware image and font editor for Snowsky Echo and Echo Mini. Fork of flame-ocean with support for the Echo.",
    stack: "Svelte 5, SvelteKit, Bun",
    links: { "Open editor": "https://oflame.reign.fyi/", "Code": "https://github.com/unitreign/ocean-flame" }
  },
  {
    name: "Spark",
    for: "Snowsky Echo",
    kind: "Theme editor",
    status: "Complete",
    what: "Custom theme maker for Snowsky Echo.",
    stack: "Vanilla JS, Canvas API",
    links: { "Open Spark": "https://spark.reign.fyi/" }
  },
  {
    name: "PlayTime",
    for: "Knulli",
    kind: "App",
    status: "Maintained",
    what: "Knulli app to track game playtimes.",
    stack: "Go, SDL2, Knulli",
    links: { "Get it": "https://github.com/unitreign/playtime" }
  },
  {
    name: "Delve",
    for: "Any browser",
    kind: "Indie game",
    status: "Maintained",
    what: "Dungeon diving minigame. Swipe to move down.",
    stack: "Vanilla JS, Canvas 2D, Web Audio",
    links: { "Play": "https://delve.reign.fyi/" }
  },
  {
    name: "Loomi",
    for: "Any browser",
    kind: "Internet radio",
    status: "Complete",
    what: "Internet radio.",
    stack: "JavaScript, Radio API, Vercel",
    links: { "Listen": "https://loomi-pied.vercel.app/", "Code": "https://github.com/unitreign/loomi-web" }
  }
];

/* optional: a few words under each platform, for people who don't know it */
const ABOUT = {
  "KOReader": "e-reader app",
  "Xteink X4": "tiny e-reader",
  "Snowsky Echo": "music player",
  "Knulli": "handheld firmware"
};
