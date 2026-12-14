// JIANT FM Field Guide: presses every walk in assets/js/walks.js on JIANT FM's own firmware (emu/felucca.wasm, run
// headless) and saves the real screen after each step to assets/screens/. Run: node tools/capture.mjs [filter]
// Writes tour{part}-{step}.png, {goal}-{step}.png, jam{part}-{step}.png, the panel map's x-*.png, and
// tools/capture-log.json (the breadcrumb after every step, for checking the words against the screens).
import fs from "fs";
import vm from "vm";
import { device, act } from "./fm1.mjs";
const root = new URL("..", import.meta.url).pathname;
const out = root + "assets/screens/";
fs.mkdirSync(out, { recursive: true });
const ctx = { LOOM: {} }; ctx.window = ctx;
vm.runInNewContext(fs.readFileSync(root + "assets/js/walks.js", "utf8"), ctx);
const { TOUR, GOALS, JAM } = ctx.LOOM;
const only = process.argv[2] || "";
const log = fs.existsSync(root + "tools/capture-log.json") ? JSON.parse(fs.readFileSync(root + "tools/capture-log.json", "utf8")) : {};
const shot = (d, name) => { d.png(out + name + ".png", 1); log[name] = d.crumb(); };
async function fresh(setup) { const d = await device(); d.boot(); for (const a of setup || []) act(d, a); return d; }
async function run(prefix, parts, key) {
  if (only && !prefix.startsWith(only)) return;
  const d = await fresh();
  parts.forEach((p, s) => p.items.forEach((it, i) => { for (const a of it.act) act(d, a); shot(d, `${prefix}${s + 1}-${i + 1}`); }));
}
await run("tour", TOUR);
await run("jam", JAM);
for (const g of GOALS) {
  if (only && !g.id.startsWith(only)) continue;
  const d = await fresh(g.setup);
  g.steps.forEach((st, i) => { for (const a of st.act) act(d, a); shot(d, `${g.id}-${i + 1}`); });
}
// the panel map: the screen each control (or key layer) opens
const BEAT = ["tap SEQ", "key b1", "keys w1 w5 w9 w13", "key b2", "keys w5 w13", "key b4", "keys w3 w7 w11 w15"];
const BASS = ["turn ALGO 1", "tap SEQ", "tap REC", "key w1", "turn PRESETS 2 300", "key w1", "turn PRESETS 1 300", "key w8", "turn PRESETS 2 300", "key w5", "tap REC"];
const X = {
  "x-home": [], "x-being": ["tap HOME"], "x-song": ["tap HOME", "tap HOME"], "x-gen": ["tap HOME", "tap HOME", "tap HOME"],
  "x-drum": BEAT, "x-roll": BEAT.concat(["turn ALGO 1"], BASS.slice(2)), "x-rec": ["turn ALGO 1", "tap SEQ", "tap REC"],
  "x-edit": ["turn ALGO 1", "tap EDIT"], "x-filter": ["turn ALGO 1", "tap EDIT", "tap EDIT"], "x-presets": ["turn ALGO 1", "tap EDIT", "turn PRESETS 1"],
  "x-algo": ["turn ALGO 3"], "x-knob": ["turn ALGO 1", "turn K1 6"],
  "x-fx": ["tap FX"], "x-scl": ["tap SCL"], "x-env": ["turn ALGO 1", "tap ENV"], "x-lfo": ["turn ALGO 1", "tap LFO"], "x-arp": ["turn ALGO 1", "tap ARP"],
  "x-glo": ["tap GLO"], "x-save": ["tap SAVE"], "x-play": BEAT.concat(["tap PLAY", "wait 500"]),
  "x-select": ["tap FX", "turn SELECT 1"], "x-oct": ["turn ALGO 1", "tap OCT+"], "x-master": BEAT.concat(["tap FX", "turn SELECT 20"]),
  "x-fxmap": ["down FX", "wait 700"], "x-glomap": ["down GLO", "wait 700"], "x-savemap": ["down SAVE", "wait 700"], "x-stepfx": BEAT.concat(["turn SELECT 8"]), "x-pads": ["tap GLO", "turn SELECT -1"],
};
if (!only || only === "x") for (const [name, acts] of Object.entries(X)) { const d = await fresh(acts); shot(d, name); }
fs.writeFileSync(root + "tools/capture-log.json", JSON.stringify(log, null, 1));
console.log(Object.keys(log).length, "screens");
