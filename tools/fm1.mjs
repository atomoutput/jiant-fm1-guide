// JIANT FM Field Guide: drives the self-hosted JIANT FM build (emu/felucca.wasm) in Node, as JIANT's own web/emu/emu_test.mjs does, to capture its screens.
import fs from "fs";
import zlib from "zlib";
export const B = { FX: 0, SCL: 1, ENV: 2, LFO: 3, EDIT: 4, GLO: 5, HOME: 6, SAVE: 7, ARP: 8, SEQ: 9, PLAY: 10, REC: 11, OCTDN: 12, OCTUP: 13 };
export const EN = { SELECT: 0, ALGO: 1, PRESETS: 2, K1: 3, K2: 4, K3: 5, K4: 6 };
const WASM = process.env.WASM || new URL("../emu/felucca.wasm", import.meta.url).pathname;
const bytes = fs.readFileSync(WASM);
export async function device() {
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const ex = instance.exports, mem = ex.memory;
  ex._initialize(); ex.web_nor_erase(); ex.web_boot();
  const d = { ex, mem, btn: 0, keys: 0 };
  d.render = (ms) => { const n = Math.round(ms * 44.1); for (let k = 0; k < n; k += 128) ex.web_render(Math.min(128, n - k)); };
  d.down = (b) => { d.btn |= 1 << b; ex.web_buttons(d.btn); d.render(30); };
  d.up = (b) => { d.btn &= ~(1 << b); ex.web_buttons(d.btn); d.render(30); };
  d.tap = (b, hold = 60) => { d.down(b); d.render(hold); d.up(b); d.render(120); };
  d.hold = (b, ms) => { d.down(b); d.render(ms); };
  d.kdown = (k) => { d.keys |= 1 << k; ex.web_keys(d.keys); d.render(30); };
  d.kup = (k) => { d.keys &= ~(1 << k); ex.web_keys(d.keys); d.render(30); };
  d.key = (k, ms = 80) => { d.kdown(k); d.render(ms); d.kup(k); d.render(120); };
  d.turn = (role, n) => { for (let i = 0; i < Math.abs(n); i++) { ex.web_enc(role, Math.sign(n)); d.render(40); } d.render(150); };
  d.crumb = () => { const p = ex.web_crumb(), u = new Uint8Array(mem.buffer, p, 48); let s = ""; for (const c of u) { if (!c) break; s += c === 0xb7 ? "·" : String.fromCharCode(c); } return s; };
  d.screen = () => new Uint16Array(mem.buffer, ex.web_screen(), 240 * 240).slice();
  d.png = (file, scale = 2) => fs.writeFileSync(file, png565(d.screen(), scale));
  d.boot = () => d.render(2600);
  return d;
}
function crc32(buf) { let c, crc = 0xffffffff; for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return (crc ^ 0xffffffff) >>> 0; }
function chunk(type, data) { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]); }
export function png565(fb, s = 2) {
  const W = 240 * s, raw = Buffer.alloc((W * 3 + 1) * W);
  for (let y = 0; y < W; y++) {
    raw[y * (W * 3 + 1)] = 0;
    for (let x = 0; x < W; x++) {
      const v = fb[Math.floor(y / s) * 240 + Math.floor(x / s)], p = ((v >> 8) | (v << 8)) & 0xFFFF, o = y * (W * 3 + 1) + 1 + x * 3;
      raw[o] = ((p >> 11) & 31) * 255 / 31; raw[o + 1] = ((p >> 5) & 63) * 255 / 63; raw[o + 2] = (p & 31) * 255 / 31;
    }
  }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(W, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// The guide's key ids: w1–w16 are the white keys F3…G5, b1–b11 the black keys F#3…F#5 (LOOM.WHITE_K / BLACK_K).
export const WHITE_K = [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19, 21, 23, 24, 26];
export const BLACK_K = [1, 3, 5, 8, 10, 13, 15, 17, 20, 22, 25];
const BTN = { ...B, "OCT-": B.OCTDN, "OCT+": B.OCTUP, "OCT−": B.OCTDN };
const ENC = { ...EN, ALGORITHM: 1 };
const kid = (s) => { const m = /^([wb])(\d+)$/.exec(s); if (!m) throw new Error("bad key " + s); return (m[1] === "w" ? WHITE_K : BLACK_K)[+m[2] - 1]; };
const bid = (s) => { if (!(s in BTN)) throw new Error("bad button " + s); return BTN[s]; };
const eid = (s) => { if (!(s in ENC)) throw new Error("bad encoder " + s); return ENC[s]; };
// One act is a short command: "tap SEQ", "down GLO", "up GLO", "hold PLAY 800", "turn SELECT 3", "key w1",
// "keys w1 w5 w9" (one after another), "chord w1 w3 w5" (together), "kdown w5", "kup w5", "wait 500".
export function act(d, line) {
  const [c, ...a] = line.trim().split(/\s+/);
  switch (c) {
    case "tap": return d.tap(bid(a[0]), a[1] ? +a[1] : 60);
    case "down": return d.down(bid(a[0]));
    case "up": return d.up(bid(a[0]));
    case "hold": d.hold(bid(a[0]), +a[1]); return d.up(bid(a[0]));
    case "turn": { const e = eid(a[0]), n = +a[1]; for (let i = 0; i < Math.abs(n); i++) { d.ex.web_enc(e, Math.sign(n)); d.render(a[2] ? +a[2] : 60); } return d.render(150); }
    case "key": return d.key(kid(a[0]), a[1] ? +a[1] : 80);
    case "keys": for (const k of a) d.key(kid(k)); return;
    case "chord": for (const k of a) d.kdown(kid(k)); d.render(150); for (const k of a) d.kup(kid(k)); return d.render(150);
    case "kdown": return d.kdown(kid(a[0]));
    case "kup": return d.kup(kid(a[0]));
    case "wait": return d.render(+a[0]);
    default: throw new Error("bad act " + line);
  }
}
