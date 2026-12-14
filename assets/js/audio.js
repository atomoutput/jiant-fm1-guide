/* JIANT FM guide: sound labs (Web Audio).
   These are small browser models that show what a control does. They are NOT JIANT FM's DSP code,
   and they will not sound exactly like the FM-1. */
"use strict";

(function () {
  const $ = (s) => document.querySelector(s);
  let ctx = null, master = null;
  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.5;
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 12;
      master.connect(lim); lim.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------- short percussive voices for the rhythm labs ---------- */
  function click(t, vel, accent) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    const n = c.createBufferSource();
    const buf = c.createBuffer(1, c.sampleRate * 0.06, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.012));
    n.buffer = buf; f.type = "highpass"; f.frequency.value = 6000;
    g.gain.value = (vel / 127) * (accent ? 0.9 : 0.6);
    n.connect(f); f.connect(g); g.connect(master); n.start(t);
    void o;
  }
  function kick(t) {
    const c = ac(); const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.32);
  }

  /* a short pluck for the keys of the scale lab */
  function pluck(m, t, len) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.value = mtof(m); f.type = "lowpass"; f.Q.value = 2;
    f.frequency.setValueAtTime(4000, t); f.frequency.exponentialRampToValueAtTime(500, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.05);
  }

  LOOM.audio = {
    ctx: ac,
    /* steps: 16 (or n) values, 1 = a hit; swing: how late the odd steps are, in steps (core.h: SWING / 250) */
    playSteps(steps, bpm, swing) {
      const c = ac(); if (!c) return;
      const sx = 60 / bpm / 4, t0 = c.currentTime + 0.08, n = steps.length;
      for (let rep = 0; rep < 2; rep++) for (let i = 0; i < 16; i++) {
        const k = rep * 16 + i, t = t0 + (k + (k % 2 ? swing || 0 : 0)) * sx;
        if (i % 4 === 0) kick(t0 + k * sx);
        if (steps[k % n]) click(t, 110, k % n === 0);
      }
    },
    playNotes(notes) { const c = ac(); if (!c) return; notes.forEach((m, i) => pluck(m, c.currentTime + 0.03 + i * 0.02, 0.6)); },
  };

  function spectrum(x, size) {
    const N = size, mags = new Float32Array(N / 2);
    for (let k = 1; k < N / 2; k++) {
      let re = 0, im = 0;
      for (let n = 0; n < N; n++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / N); const a = 2 * Math.PI * k * n / N; re += x[n] * w * Math.cos(a); im -= x[n] * w * Math.sin(a); }
      mags[k] = Math.sqrt(re * re + im * im) / N;
    }
    return mags;
  }
  function drawWave(cv, data, color, label) {
    const g = cv.getContext("2d"), W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H); g.strokeStyle = "#262236"; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
    g.strokeStyle = color; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < data.length; i++) { const x = i / (data.length - 1) * W, y = H / 2 - data[i] * H * 0.42; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.fillStyle = "#a9a2bd"; g.font = "12px system-ui"; g.fillText(label, 8, 16);
  }
  function drawBars(cv, mags, color, label) {
    const g = cv.getContext("2d"), W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    const n = Math.min(mags.length, 160), bw = W / n;
    let mx = 1e-9; for (let k = 1; k < n; k++) mx = Math.max(mx, mags[k]);
    g.fillStyle = color;
    for (let k = 1; k < n; k++) { const db = 20 * Math.log10(mags[k] / mx + 1e-6); const h = Math.max(0, (db + 60) / 60) * (H - 22); g.fillRect(k * bw, H - h, Math.max(1, bw - 1), h); }
    g.fillStyle = "#a9a2bd"; g.font = "12px system-ui"; g.fillText(label, 8, 16);
  }

  /* ================= FM lab: two operators, the idea behind FM6 ================= */
  function fmRender(p, f, seconds, sr) {
    const n = Math.floor(seconds * sr), out = new Float32Array(n), TAU = Math.PI * 2;
    let pc = 0, pm = 0, fb1 = 0, fb2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr, env = Math.exp(-t / (0.05 + p.env * 1.5));
      const idx = p.mod * 6 * (p.env >= 0.99 ? 1 : env), fb = (fb1 + fb2) * 0.5 * p.fb * 1.5;
      const m = Math.sin(TAU * pm + fb); fb2 = fb1; fb1 = m;
      out[i] = Math.sin(TAU * pc + idx * m);
      pc += f / sr; pm += f * p.ratio / sr; pc %= 1; pm %= 1;
    }
    return out;
  }
  function initFM() {
    const host = $("#lab-fm");
    if (!host) return;
    const R = (id, lbl, min, max, val, step) => `<label class="ctrl">${lbl}<input type="range" id="${id}" min="${min}" max="${max}" step="${step || 1}" value="${val}"><output id="${id}-o"></output></label>`;
    host.innerHTML = `<div class="controls">${R("fm-mod", "MOD: how hard the modulator drives", 0, 100, 45)}${R("fm-ratio", "RATIO: modulator ÷ note", 0.5, 8, 2, 0.5)}${R("fm-fb", "FEEDBK", 0, 100, 0)}${R("fm-env", "MOD ENV: how fast the brightness falls", 0, 100, 30)}</div>
      <div class="controls"><button class="btn primary" id="fm-play">▶ Play C4</button><button class="btn" id="fm-chord">▶ Play a chord</button>
      <button class="btn" data-pre="ep">e-piano</button><button class="btn" data-pre="bell">bell</button><button class="btn" data-pre="bass">FM bass</button><button class="btn" data-pre="brass">brass</button></div>
      <div class="grid2"><canvas class="scope" id="fm-wave" width="560" height="170" aria-label="Waveform"></canvas><canvas class="scope" id="fm-spec" width="560" height="170" aria-label="Harmonics"></canvas></div>
      <div class="explain" id="fm-explain"></div>
      <p class="disclaimer">A two-operator model built for this guide. FM6 is a six-operator engine (Dexed's msfa code) with 32 algorithms, an envelope per operator and DX7 patches; its HOME knobs MOD and RATIO are macros over the whole patch. The names here borrow FM6's, the sound does not.</p>`;
    const ids = ["mod", "ratio", "fb", "env"];
    const P = () => ({ mod: +$("#fm-mod").value / 100, ratio: +$("#fm-ratio").value, fb: +$("#fm-fb").value / 100, env: +$("#fm-env").value / 100 });
    function draw() {
      ids.forEach((k) => { const r = $("#fm-" + k); $("#fm-" + k + "-o").textContent = k === "ratio" ? (+r.value).toFixed(1) + ":1" : r.value; });
      const p = P(), sr = 44100, f = 261.63, x = fmRender(p, f, 0.25, sr);
      const per = Math.round(sr / f * 2), start = Math.round(0.01 * sr);
      drawWave($("#fm-wave"), x.slice(start, start + per), "#a77bff", "two cycles of the sound, 10 ms after the strike");
      const N = 512;
      drawBars($("#fm-spec"), spectrum(x.slice(start, start + N), N), "#ff8a3d", "harmonics (left = low): FM adds partials at note ± n × modulator");
      const whole = Math.abs(p.ratio - Math.round(p.ratio)) < 0.01;
      $("#fm-explain").innerHTML = `<b>What you see:</b> one sine (the modulator) at ${p.ratio.toFixed(1)}× the note bends the pitch of another (the carrier). ${whole ? "A whole-number ratio keeps the new partials in tune with the note." : "A half-number ratio puts partials between the harmonics: hollow, or an octave-down feel."} More <b>MOD</b> spreads energy into more partials; a short <b>MOD ENV</b> lets the brightness fall after the strike, which is what makes FM sound struck. <b>FEEDBK</b> feeds the modulator back into itself, toward a saw and then noise.`;
    }
    ids.forEach((k) => $("#fm-" + k).addEventListener("input", draw));
    function play(notes) {
      const c = ac(); if (!c) { $("#fm-explain").textContent = "This browser can't play the sound lab (no Web Audio)."; return; }
      const p = P(), sr = c.sampleRate;
      notes.forEach((m, i) => {
        const x = fmRender(p, mtof(m), 1.4, sr), buf = c.createBuffer(1, x.length, sr), d = buf.getChannelData(0);
        for (let j = 0; j < x.length; j++) d[j] = x[j] * Math.min(1, j / 200) * Math.exp(-j / sr / 0.7) * 0.32 / Math.sqrt(notes.length);
        const s = c.createBufferSource(); s.buffer = buf; s.connect(master); s.start(c.currentTime + 0.03 + i * 0.02);
      });
    }
    $("#fm-play").addEventListener("click", () => play([60]));
    $("#fm-chord").addEventListener("click", () => play([57, 60, 64, 67]));
    const PRE = { ep: [30, 1, 0, 25], bell: [55, 3.5, 0, 60], bass: [60, 0.5, 35, 20], brass: [50, 1, 20, 99] };
    host.querySelectorAll("[data-pre]").forEach((b) => b.addEventListener("click", () => { const v = PRE[b.dataset.pre]; ids.forEach((k, i) => { $("#fm-" + k).value = v[i]; }); draw(); play(b.dataset.pre === "bass" ? [36] : [60]); }));
    draw();
  }

  /* ================= ANALOG lab: two oscillators ================= */
  function initAnalog() {
    const host = $("#lab-analog");
    if (!host) return;
    const R = (id, lbl, min, max, val) => `<label class="ctrl">${lbl}<input type="range" id="${id}" min="${min}" max="${max}" value="${val}"><output id="${id}-o"></output></label>`;
    host.innerHTML = `<div class="controls"><label class="ctrl">WAVE (KNOB 1)<select id="an-wave"><option value="sawtooth">SAW</option><option value="square">SQR</option><option value="triangle">TRI</option><option value="sine">SIN</option></select></label>
      ${R("an-det", "DETUNE (cents)", 0, 50, 8)}${R("an-mix", "MIX (%)", 0, 100, 40)}${R("an-int", "INT (semitones)", -24, 24, 0)}
      <button class="btn primary" id="an-play">▶ Play C3</button></div>
      <canvas class="scope" id="an-wave-c" width="1120" height="170" aria-label="The two oscillators added"></canvas>
      <div class="explain" id="an-explain"></div>
      <p class="disclaimer">Browser oscillators standing in for ANALOG's. The knob names and ranges are ANALOG's first page (WAVE, DETUNE, MIX, INT ±24); ANALOG also has SYNC, RING, PWM and more waves, MORE › MORPH and DRIFT, and a filter per voice.</p>`;
    const W = { sawtooth: (p) => 2 * p - 1, square: (p) => (p < 0.5 ? 1 : -1), triangle: (p) => 1 - 4 * Math.abs(p - 0.5), sine: (p) => Math.sin(2 * Math.PI * p) };
    function draw() {
      ["det", "mix", "int"].forEach((k) => { $("#an-" + k + "-o").textContent = $("#an-" + k).value; });
      const w = W[$("#an-wave").value], det = +$("#an-det").value, mix = +$("#an-mix").value / 100, int = +$("#an-int").value;
      const r2 = Math.pow(2, (int + det / 100) / 12), N = 1200, cyc = 6, data = new Float32Array(N);
      for (let i = 0; i < N; i++) { const p = (i / N) * cyc; data[i] = (w(p % 1) * (1 - mix) + w((p * r2) % 1) * mix) * 0.9; }
      drawWave($("#an-wave-c"), data, "#a77bff", "six cycles of oscillator 1, with oscillator 2 added");
      $("#an-explain").innerHTML = `<b>DETUNE</b> pulls oscillator 2 a few cents off: the two drift in and out of phase, which is the slow beating that makes a synth sound wide. <b>INT</b> moves it by whole semitones (7: a fifth, 12: an octave). <b>MIX</b> is how much of oscillator 2 you hear.`;
    }
    ["an-wave", "an-det", "an-mix", "an-int"].forEach((id) => $("#" + id).addEventListener("input", draw));
    $("#an-wave").addEventListener("change", draw);
    $("#an-play").addEventListener("click", () => {
      const c = ac(); if (!c) return;
      const t = c.currentTime + 0.03, lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3000; lp.connect(master);
      const mix = +$("#an-mix").value / 100, f = mtof(48);
      [[0, 1 - mix], [+$("#an-int").value * 100 + +$("#an-det").value, mix]].forEach(([cents, lvl]) => {
        const o = c.createOscillator(), g = c.createGain(); o.type = $("#an-wave").value; o.frequency.value = f; o.detune.value = cents;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3 * lvl, t + 0.02); g.gain.setValueAtTime(0.3 * lvl, t + 1.2); g.gain.linearRampToValueAtTime(0, t + 1.5);
        o.connect(g); g.connect(lp); o.start(t); o.stop(t + 1.6);
      });
    });
    draw();
  }

  LOOM.initAudioLabs = function () { initFM(); initAnalog(); };
})();
