/* JIANT FM guide: interactive labs.
   Each lab is a small model of behaviour the manual describes. Where a lab copies a rule from the firmware's source
   (V10.9.07, commit c1fb157), the file and function are named on the page; the rest is marked as a teaching model. */
"use strict";

(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NN = (m) => LOOM.noteName(m);

  function ctrl(label, inner) { return `<label class="ctrl">${esc(label)}${inner}</label>`; }
  function select(id, opts, val) {
    return `<select id="${id}">${opts.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === String(val) ? " selected" : ""}>${esc(t)}</option>`; }).join("")}</select>`;
  }
  function range(id, min, max, val, step) {
    return `<input type="range" id="${id}" min="${min}" max="${max}" step="${step || 1}" value="${val}"><output id="${id}-o">${val}</output>`;
  }
  function bindRange(id, fmt, cb) {
    const r = document.getElementById(id), o = document.getElementById(id + "-o");
    const upd = () => { o.textContent = fmt ? fmt(+r.value) : r.value; cb && cb(); };
    r.addEventListener("input", upd); upd();
  }

  /* a piano strip, used by the scale lab */
  function pianoLayout(host) {
    const kids = [...host.children].filter((k) => k.classList.contains("k"));
    const nW = kids.filter((k) => !k.classList.contains("b")).length; if (!nW) return;
    const w = 100 / nW; let wi = 0;
    host.classList.add("piano"); host.style.setProperty("--nw", nW);
    kids.forEach((k) => {
      if (k.classList.contains("b")) { k.style.left = Math.max(0, wi * w - w * 0.31) + "%"; k.style.width = w * 0.62 + "%"; }
      else { k.style.left = wi * w + "%"; k.style.width = w + "%"; wi++; }
    });
  }
  window.pianoLayout = pianoLayout;

  /* ================= EUCLID ================= */
  /* seq › EUCLID's rule, as ui_euclid.c eu_hit: step i is a hit when ((i − ROTATE) × HITS) mod STEPS < HITS */
  LOOM.euclid = function (hits, steps, rot) {
    const n = Math.max(1, steps), out = [];
    for (let i = 0; i < n; i++) { const j = (i + n - (rot % n)) % n; out.push(hits > 0 && (j * hits) % n < hits ? 1 : 0); }
    return out;
  };
  function initEuclid() {
    const host = $("#lab-euclid");
    if (!host) return;
    host.innerHTML = `<div class="controls">
        ${ctrl("HITS (KNOB 1)", range("eu-h", 0, 16, 5))}${ctrl("STEPS (KNOB 2)", range("eu-n", 1, 16, 16))}${ctrl("ROTATE (KNOB 3)", range("eu-r", 0, 15, 0))}
        <button class="btn primary" id="eu-play">▶ Hear it</button>
        <button class="btn" data-eu="4,16,0">four on the floor</button><button class="btn" data-eu="3,8,0">tresillo</button><button class="btn" data-eu="5,8,0">cinquillo</button><button class="btn" data-eu="7,16,2">7 of 16</button></div>
      <div class="svgbox"><svg id="eu-svg" viewBox="0 0 780 240" role="img" aria-label="A euclidean rhythm drawn on a circle and as a row of steps"></svg></div>
      <div class="explain" id="eu-explain"></div>
      <p class="disclaimer">The rule is copied from the firmware (ui_euclid.c, eu_hit). On the FM-1 it lives on SEQ › EUCLID, one rhythm per lane on a kit; the ARP uses its own euclidean HITS and STEPS too.</p>`;
    function draw() {
      const h = +$("#eu-h").value, n = +$("#eu-n").value, r = +$("#eu-r").value % Math.max(1, +$("#eu-n").value);
      $("#eu-r-o").textContent = r;
      const p = LOOM.euclid(h, n, r);
      let s = `<circle cx="120" cy="120" r="88" fill="none" stroke="var(--line)" stroke-width="2"/>`;
      p.forEach((on, i) => {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2, x = 120 + Math.cos(a) * 88, y = 120 + Math.sin(a) * 88;
        s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${on ? 11 : 6}" fill="${on ? "var(--accent2)" : "var(--panel2)"}" stroke="${i === r ? "var(--accent)" : "none"}" stroke-width="3"/>`;
      });
      const pts = p.map((on, i) => on ? i : -1).filter((i) => i >= 0).map((i) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return `${(120 + Math.cos(a) * 88).toFixed(1)},${(120 + Math.sin(a) * 88).toFixed(1)}`; });
      if (pts.length > 2) s += `<polygon points="${pts.join(" ")}" fill="var(--accent2)" fill-opacity=".12" stroke="var(--accent2)" stroke-opacity=".5"/>`;
      const cw = Math.min(30, 500 / n);
      p.forEach((on, i) => { s += `<rect x="${250 + i * cw}" y="100" width="${cw - 3}" height="40" rx="6" fill="${on ? "var(--accent2)" : "var(--panel2)"}" stroke="${i === r ? "var(--accent)" : "none"}" stroke-width="2"/><text x="${250 + i * cw + (cw - 3) / 2}" y="160" text-anchor="middle" font-size="11" fill="var(--faint)">${i + 1}</text>`; });
      s += `<text x="250" y="86" font-size="13" fill="var(--muted)">${h} hits over ${n} steps${r ? ", turned " + r : ""}: ${p.map((v) => (v ? "x" : ".")).join("")}</text>`;
      $("#eu-svg").innerHTML = s;
      $("#eu-explain").innerHTML = h === 0 ? "No hits: the lane is silent." : h >= n ? "As many hits as steps: every step plays." :
        `The ${h} hits are spread as evenly as ${n} steps allow, so the gaps are only ever two sizes. <b>ROTATE</b> slides the whole pattern later, step by step; the ringed step is where the cycle now starts. Shorter STEPS than 16 makes a cycle that drifts against the bar (polyrhythm).`;
      return p;
    }
    ["eu-h", "eu-n", "eu-r"].forEach((id) => bindRange(id, null, draw));
    host.querySelectorAll("[data-eu]").forEach((b) => b.addEventListener("click", () => { const [h, n, r] = b.dataset.eu.split(",").map(Number); $("#eu-h").value = h; $("#eu-n").value = n; $("#eu-r").value = r; ["eu-h", "eu-n", "eu-r"].forEach((id) => { $("#" + id + "-o").textContent = $("#" + id).value; }); draw(); }));
    $("#eu-play").addEventListener("click", () => { const p = draw(); LOOM.audio && LOOM.audio.playSteps(p, 116, 0); });
    draw();
  }

  /* ================= SCL › KEY: what QUANT does to the keys ================= */
  /* as seq.c kb_map: key k (0 = F3) is MIDI 53 + k; SNAP and SEQ round a note DOWN onto the scale (scale_snap);
     WHITE walks the scale on the white keys, C4 the root, and silences the black keys */
  const DEGREE = [0, -1, 1, -1, 2, 3, -1, 4, -1, 5, -1, 6];
  LOOM.quantKey = function (k, root, mask, mode) {
    let n = 53 + k;
    const on = (m) => (mask >> (((m - root) % 12 + 12) % 12)) & 1;
    if (mode === "SNAP" || mode === "SEQ") { let g = 12; while (g-- && !on(n)) n--; return n; }
    if (mode === "WHITE") {
      let degree = DEGREE[n % 12]; if (degree < 0) return null;
      let count = 0; for (let i = 0; i < 12; i++) count += (mask >> i) & 1;
      degree += (Math.floor(n / 12) - 5) * 7;
      let oct = Math.trunc(degree / count); degree %= count; if (degree < 0) { degree += count; oct--; }
      let i = 0; for (; i < 12; i++) if ((mask >> i) & 1) { if (!degree) break; degree--; }
      return 60 + root + 12 * oct + i;
    }
    return n;
  };
  function initQuant() {
    const host = $("#lab-quant");
    if (!host) return;
    host.innerHTML = `<div class="controls">
        ${ctrl("ROOT (KNOB 1)", select("qn-root", LOOM.NOTE_NAMES.map((n, i) => [i, n]), 0))}
        ${ctrl("SCALE (KNOB 2)", select("qn-scale", LOOM.SCALES.map((s, i) => [i, s[0]]), 1))}
        ${ctrl("QUANT (KNOB 3)", select("qn-mode", ["OFF", "SNAP", "WHITE", "SEQ"], "WHITE"))}</div>
      <div class="rowlabel">The FM-1's 27 keys (OCT 0). Under each key: the note it plays. Tap a key to hear it.</div>
      <div class="minikb qkb" id="qn-kb"></div>
      <div class="explain" id="qn-explain"></div>
      <p class="disclaimer">The mapping is copied from the firmware (seq.c, kb_map and scale_snap). ROOT, SCALE and QUANT are global: every melodic track follows them; drum tracks have none.</p>`;
    function draw() {
      const root = +$("#qn-root").value, mask = LOOM.SCALES[+$("#qn-scale").value][1], mode = $("#qn-mode").value;
      const kb = $("#qn-kb"); kb.innerHTML = "";
      for (let k = 0; k < 27; k++) {
        const m = 53 + k, black = [1, 3, 6, 8, 10].includes(m % 12), out = LOOM.quantKey(k, root, mask, mode);
        const d = document.createElement("button");
        d.className = "k" + (black ? " b" : "") + (out == null ? " mute" : out !== m ? " moved" : "");
        d.innerHTML = `<span>${out == null ? "–" : esc(NN(out).replace("♯", "#"))}</span>`;
        d.title = NN(m) + " plays " + (out == null ? "nothing" : NN(out));
        d.addEventListener("click", () => { if (out != null && LOOM.audio) LOOM.audio.playNotes([out]); });
        kb.appendChild(d);
      }
      pianoLayout(kb);
      const D = { OFF: "OFF: every key plays its own note. The scale only matters to the generator, the arpeggiator and the harmony pages.",
        SNAP: "SNAP: a key outside the scale plays the scale note just below it, so a wrong note can't happen. Keys that moved are marked.",
        WHITE: "WHITE: the white keys walk the scale one degree each, C4 being the root, and the black keys are silent. Any scale becomes 'play only the white keys'.",
        SEQ: "SEQ: the keys work as SNAP, and the sequencer's notes are snapped too as they play, so changing the scale re-tunes what's written." };
      $("#qn-explain").textContent = D[mode];
    }
    ["qn-root", "qn-scale", "qn-mode"].forEach((id) => $("#" + id).addEventListener("change", draw));
    draw();
  }

  /* ================= SWING ================= */
  /* core.h swing_step_len: SWING (the track's own + GLOBAL's, at most 100) makes even steps longer and odd ones
     shorter by SWING / 250 of a step; at 100: 1.4 and 0.6 */
  function initSwing() {
    const host = $("#lab-swing");
    if (!host) return;
    host.innerHTML = `<div class="controls">${ctrl("SWING (track + GLOBAL)", range("sw-a", 0, 100, 40))}
        <button class="btn primary" id="sw-play">▶ Hear the hats</button></div>
      <div class="svgbox"><svg id="sw-svg" viewBox="0 0 780 150" role="img" aria-label="Sixteenth notes moved by swing"></svg></div>
      <div class="explain" id="sw-explain"></div>
      <p class="disclaimer">The timing is copied from the firmware (core.h, swing_step_len). SWING is on SEQ › LENGTH (the track) and GLO › GLOBAL (the song); the two add up, to 100 at most.</p>`;
    function offs() { const a = +$("#sw-a").value; return Array.from({ length: 16 }, (_, i) => (i % 2 ? a / 250 : 0)); }
    function draw() {
      const o = offs(), a = +$("#sw-a").value, W = 680, sx = W / 16;
      let s = "";
      for (let i = 0; i <= 16; i++) s += `<line x1="${60 + i * sx}" y1="20" x2="${60 + i * sx}" y2="120" stroke="${i % 4 ? "var(--line)" : "var(--faint)"}" stroke-dasharray="${i % 4 ? "3 4" : ""}"/>`;
      s += `<text x="8" y="56" font-size="12" fill="var(--muted)">straight</text><text x="8" y="106" font-size="12" fill="var(--muted)">swung</text>`;
      for (let i = 0; i < 16; i++) {
        s += `<circle cx="${60 + i * sx}" cy="52" r="7" fill="var(--panel2)" stroke="var(--faint)"/>`;
        s += `<circle cx="${60 + (i + o[i]) * sx}" cy="102" r="8" fill="${i % 2 ? "var(--accent2)" : "var(--accent)"}"/>`;
      }
      $("#sw-svg").innerHTML = s;
      $("#sw-explain").innerHTML = a ? `Every second sixteenth comes <b>${Math.round(a / 2.5)} %</b> of a step late, because the step before it is ${(1 + a / 250).toFixed(2)}× as long and the one after ${(1 - a / 250).toFixed(2)}×. The beats (every fourth dot) never move.` : "SWING 0: every sixteenth is even.";
    }
    bindRange("sw-a", null, draw);
    $("#sw-play").addEventListener("click", () => LOOM.audio && LOOM.audio.playSteps(new Array(16).fill(1), 104, +$("#sw-a").value / 250));
    draw();
  }

  /* ================= punch-in keys (FX held) ================= */
  function initPunch() {
    const host = $("#lab-punch");
    if (!host) return;
    host.innerHTML = `<div class="panel-svg" id="pu-panel"></div><div class="explain" id="pu-explain">Tap a key: this is what it does while FX is held. Let go of FX (or the key) and the effect stops.</div>`;
    const p = LOOM.Panel($("#pu-panel"), { context: "fx", onSelect: (id) => {
      const m = /^([wb])(\d+)$/.exec(id);
      if (!m) { $("#pu-explain").textContent = "With FX held, KNOB 1 is the DJ FILTER and KNOB 2–4 the macros M2–M4. Tap a key to see its effect."; return; }
      const ki = LOOM.keyInfo("fx", m[1], +m[2]);
      $("#pu-explain").innerHTML = `<b>${esc(ki.title)}</b>: ${esc(ki.body)}`;
    } });
    p.setContext("fx");
    p.setScreen(LOOM.Panel.shot("x-fxmap"));
  }

  /* ================= from project to step ================= */
  function initHierarchy() {
    const host = $("#lab-hier");
    if (!host) return;
    const C = ["var(--t1)", "var(--t2)", "var(--t3)", "var(--t4)", "var(--t5)", "var(--t6)"];
    let s = "";
    const box = (x, y, w, h, fill, stroke) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke || "none"}"/>`;
    const txt = (x, y, t, o) => `<text x="${x}" y="${y}" font-size="${(o && o.size) || 12}" fill="${(o && o.fill) || "var(--ink)"}" font-weight="${(o && o.bold) ? 700 : 400}" text-anchor="${(o && o.anchor) || "start"}">${esc(t)}</text>`;
    s += txt(10, 22, "PROJECT P1 (one of six, SAVE › PROJECTS)", { bold: true, fill: "var(--accent)" });
    ["A", "B", "C", "D"].forEach((p, i) => { s += box(10 + i * 92, 34, 84, 30, i === 0 ? "var(--accent)" : "var(--panel2)"); s += txt(52 + i * 92, 54, "PART " + p, { anchor: "middle", fill: i === 0 ? "var(--bg)" : "var(--muted)", bold: i === 0 }); });
    s += txt(10, 84, "A part stores the music and the sounds: SAVE held + C4–F4 saves into A–D, F3–B3 plays one.", { size: 11, fill: "var(--muted)" });
    s += txt(10, 116, "PART A: six tracks, each with its four sequences", { bold: true, fill: "var(--accent)" });
    for (let t = 0; t < 6; t++) {
      const y = 126 + t * 24;
      s += box(10, y, 46, 20, C[t]); s += txt(33, y + 14, "T" + (t + 1), { anchor: "middle", fill: "var(--bg)", bold: true });
      ["A", "B", "C", "D"].forEach((q, i) => { const on = i === [0, 0, 1, 0, 0, 0][t]; s += box(64 + i * 34, y, 30, 20, on ? C[t] : "var(--panel2)"); s += txt(79 + i * 34, y + 14, q, { anchor: "middle", fill: on ? "var(--bg)" : "var(--faint)", size: 11 }); });
    }
    s += txt(10, 284, "KNOB 1 on SEQ › STEP picks a track's sequence; HOME › SONG › JAM switches them live.", { size: 11, fill: "var(--muted)" });
    s += txt(420, 116, "SEQUENCE T2 · A: up to 64 steps", { bold: true, fill: "var(--accent)" });
    for (let b = 0; b < 4; b++) { s += box(420 + b * 86, 126, 80, 20, b === 0 ? "var(--t2)" : "var(--panel2)"); s += txt(460 + b * 86, 140, "bar " + (b + 1), { anchor: "middle", size: 11, fill: b === 0 ? "var(--bg)" : "var(--faint)" }); }
    for (let i = 0; i < 16; i++) s += `<rect x="${420 + i * 21}" y="156" width="18" height="26" rx="4" fill="${[0, 3, 6, 10, 13].includes(i) ? "var(--t2)" : "var(--panel2)"}" stroke="${i === 6 ? "var(--ink)" : "none"}" stroke-width="2"/>`;
    s += `<path d="M 553 184 L 553 198" stroke="var(--ink)"/>`;
    s += box(420, 200, 340, 92, "var(--panel)", "var(--line)");
    s += txt(434, 220, "STEP 7", { bold: true, fill: "var(--accent)" });
    s += txt(434, 240, "up to 4 notes (a chord) · TIME (its length) · VEL", { size: 11.5 });
    s += txt(434, 258, "parameter locks (a step held + a knob)", { size: 11.5 });
    s += txt(434, 276, "two STEP FX components (an action, a condition)", { size: 11.5 });
    host.innerHTML = `<div class="svgbox"><svg viewBox="0 0 780 300" role="img" aria-label="How a JIANT FM project is organised: project, parts A to D, six tracks, sequences A to D, steps">${s}</svg></div>
      <p class="disclaimer">Drawn from the manual (SAVE, SEQ › STEP, STEP FX). The song itself is a list of parts on HOME › SONG › ARRANGE.</p>`;
  }

  /* ================= where a note goes ================= */
  function initFlow() {
    const host = $("#lab-flow");
    if (!host) return;
    const B = [
      ["keys", "Keys, steps, ARP", "A key, a step or the arpeggiator starts a note on the selected track. SCL's QUANT and CHORD can change which notes.", "sel"],
      ["eng", "Engine", "The track's engine makes the sound (ANALOG, FM6, DRUM-X …), with its own pages on EDIT.", "edit"],
      ["flt", "FILTER", "Every engine's filter: LP, HP, BP, COMB, COMB−; on EDIT › TONE.", "edit"],
      ["amp", "ENV and LFO", "The amp envelope shapes each note; the LFO, MOD SEQ and the MOD matrix move parameters.", "env"],
      ["trk", "Track FX", "The track's own: DIST, AUTO PAN, OTT (FX › TRACK).", "fx"],
      ["mix", "MIXER", "LEVEL, PAN, MUTE per track (GLO › MIXER).", "glo"],
      ["bus", "Shared buses", "SENDS feed the shared CHORUS, DELAY and REVERB (and the SLICER on chosen tracks).", "fx"],
      ["mst", "MASTER", "CLIP, PUNCH, DUCK, then TAPE and EQ on the whole mix, and the DJ FILTER.", "fx"],
      ["out", "Out", "MASTER (the top-left knob) sets the output volume.", "master"],
    ];
    host.innerHTML = `<div class="flow">${B.map((b, i) => `${i ? '<span class="flow-arr">→</span>' : ""}<button class="flow-b" data-f="${b[0]}">${esc(b[1])}</button>`).join("")}</div>
      <div class="explain" id="fl-explain">Tap a block to see what happens there and which button opens it.</div>
      <p class="disclaimer">A simplified picture from the manual's chapters. The exact order of the stages inside the firmware is unverified.</p>`;
    host.querySelectorAll(".flow-b").forEach((el) => el.addEventListener("click", () => {
      const b = B.find((x) => x[0] === el.dataset.f);
      host.querySelectorAll(".flow-b").forEach((x) => x.classList.toggle("on", x === el));
      const btn = { sel: "SCL", edit: "EDIT", env: "ENV", fx: "FX", glo: "GLO", master: "MASTER" }[b[3]];
      $("#fl-explain").innerHTML = `<b>${esc(b[1])}</b>: ${esc(b[2])} <span class="btn-name">${esc(btn)}</span>`;
    }));
  }

  LOOM.initLabs = function () { initEuclid(); initQuant(); initSwing(); initPunch(); initHierarchy(); initFlow(); };
})();
