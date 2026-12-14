// Explore: node tools/try.mjs OUTDIR "tap SEQ" "turn SELECT 2" … → prints the breadcrumb after each act, writes OUTDIR/NN.png.
import fs from "fs";
import { device, act } from "./fm1.mjs";
const [out, ...acts] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const d = await device(); d.boot();
let n = 0;
d.png(`${out}/00.png`, 1); console.log("00", d.crumb());
for (const a of acts) { act(d, a); n++; const f = String(n).padStart(2, "0"); d.png(`${out}/${f}.png`, 1); console.log(f, a, "→", d.crumb()); }
