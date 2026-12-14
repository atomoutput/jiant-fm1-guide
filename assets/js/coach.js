/* JIANT FM Field Guide — "I want to…" coach and screen anatomy.
   Each goal is a short walk-through: which control to touch (lit on the drawn FM-1), the real JIANT FM screen
   after the step (assets/screens, captured from the V10.9.07 firmware by tools/capture.mjs), and why it works. */
"use strict";

(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (s) => (LOOM.fmtButtons ? LOOM.fmtButtons(esc(s)) : esc(s));

  /* the goals live in walks.js (LOOM.GOALS): do, hl, ctx, see, why, and act (what the capture pressed) */
  const GOALS = LOOM.GOALS;

  const BASIC_NAMES = { "b-wave": "what sound is", "b-keys": "notes and the keyboard", "b-scale": "scales and chords", "b-rhythm": "beats, bars and steps", "b-filter": "filters", "b-env": "envelopes", "fx-words": "what effects do", "b-lfo": "LFOs", "synth": "what a synthesizer does", "mix-words": "mixing" };

  function initCoach() {
    const host = $("#coach"); if (!host) return;
    host.innerHTML = `<div class="coach-pick"><input type="search" id="coach-filter" placeholder="What do you want to do? (e.g. drums, record, save)" aria-label="Filter goals"><div id="coach-list"></div></div>
      <div class="coach-run" id="coach-run" hidden>
        <div class="coach-top"><button class="btn" id="coach-back">◀ All goals</button><div class="coach-title" id="coach-title"></div><div class="coach-prog" id="coach-prog"></div></div>
        <div class="panel-layout"><div class="panel-svg" id="coach-panel"></div>
        <div class="coach-card" id="coach-card"></div></div></div>`;
    const done = new Set(JSON.parse(localStorage.getItem("jiantfm-goals") || "[]"));
    let panel = null, g = null, i = 0;
    function list() {
      const q = ($("#coach-filter").value || "").toLowerCase();
      const cats = [...new Set(GOALS.map((x) => x.cat))];
      $("#coach-list").innerHTML = cats.map((c) => {
        const items = GOALS.filter((x) => x.cat === c && (!q || (x.title + " " + x.steps.map((s) => s.do).join(" ")).toLowerCase().includes(q)));
        if (!items.length) return "";
        return `<h4>${esc(c)}</h4><div class="coach-goals">${items.map((x) => `<button class="coach-goal${done.has(x.id) ? " done" : ""}" data-g="${x.id}"><span class="badge ${x.lvl}">${x.lvl === "novice" ? "Beginner" : "Core"}</span><b>${esc(x.title)}</b><span class="small muted">${x.steps.length} steps${done.has(x.id) ? " · done ✓" : ""}</span></button>`).join("")}</div>`;
      }).join("") || `<p class="muted">No goal matches. Try the <a href="#howto-sec">How do I… list</a>, which has more.</p>`;
      $("#coach-list").querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => open(b.dataset.g)));
    }
    function open(id, n) {
      g = GOALS.find((x) => x.id === id); if (!g) return;
      i = n || 0;
      $(".coach-pick", host).hidden = true; $("#coach-run").hidden = false;
      if (!panel) panel = LOOM.Panel($("#coach-panel"), { interactive: false });
      render();
      $("#coach-run").scrollIntoView({ block: "start", behavior: "smooth" });
    }
    function render() {
      const st = g.steps[i];
      const shot = `assets/screens/${g.id}-${i + 1}.png`;
      $("#coach-title").textContent = g.title;
      $("#coach-prog").innerHTML = g.steps.map((_, n) => `<button class="${n === i ? "on" : n < i ? "done" : ""}" data-n="${n}" aria-label="Step ${n + 1}">${n + 1}</button>`).join("");
      $("#coach-prog").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { i = +b.dataset.n; render(); }));
      const last = i === g.steps.length - 1;
      $("#coach-card").innerHTML = `<div class="kicker">Step ${i + 1} of ${g.steps.length}</div>
        <div class="coach-do"><span class="coach-lbl">Do this</span><p>${fmt(st.do)}</p></div>
        <div class="coach-see"><span class="coach-lbl">You should see</span><p>${fmt(st.see)}</p>
          <figure class="real-shot"><img src="${shot}" width="240" height="240" alt="The real JIANT FM screen after step ${i + 1}" loading="lazy"><figcaption>The real screen after this step</figcaption></figure></div>
        <div class="coach-why"><span class="coach-lbl">Why it works</span><p>${fmt(st.why)}</p></div>
        ${g.basics && i === 0 ? `<p class="small">New to this? Read <a href="#${g.basics}">${BASIC_NAMES[g.basics]}</a> first (2 minutes, with sound).</p>` : ""}
        <div class="tour-controls"><button class="btn" id="coach-prev"${i === 0 ? " disabled" : ""}>◀ Back</button>
        <button class="btn primary" id="coach-next">${last ? "Done ✓" : "Next ▶"}</button></div>
        <p class="small muted">The lit controls are the ones to touch. The screens are real: JIANT FM V10.9.07 running in its own emulator, after each step. ${LOOM.emuOpen ? `<button class="btn small-btn" data-emu-open>Do it on the live FM-1 ▶</button>` : ""}</p>`;
      $("#coach-prev").onclick = () => { if (i > 0) { i--; render(); } };
      $("#coach-next").onclick = () => {
        if (!last) { i++; render(); return; }
        done.add(g.id); localStorage.setItem("jiantfm-goals", JSON.stringify([...done])); if (LOOM.learnRefresh) LOOM.learnRefresh();
        const nextG = GOALS[(GOALS.indexOf(g) + 1) % GOALS.length];
        $("#coach-card").innerHTML = `<div class="kicker">Done</div><h3>Nice: ${esc(g.title.toLowerCase())}.</h3>
          <p>Up next, if you like: <b>${esc(nextG.title)}</b>.</p><div class="tour-controls"><button class="btn" id="coach-again">Do it again</button><button class="btn primary" id="coach-nextg">Next goal ▶</button><button class="btn" id="coach-all">All goals</button></div>`;
        $("#coach-again").onclick = () => open(g.id);
        $("#coach-nextg").onclick = () => open(nextG.id);
        $("#coach-all").onclick = back;
      };
      panel.setContext(st.ctx || "notes");
      panel.highlight(st.hl);
      panel.setScreen({ img: shot });
      if (LOOM.emuGuide) LOOM.emuGuide({ goal: g, step: st, n: i, shot });
    }
    function back() { $("#coach-run").hidden = true; $(".coach-pick", host).hidden = false; list(); if (LOOM.emuGuide) LOOM.emuGuide(null); }
    $("#coach-back").addEventListener("click", back);
    $("#coach-filter").addEventListener("input", list);
    list();
    LOOM.openGoal = (id) => { location.hash = "#coach-sec"; setTimeout(() => open(id), 50); };
    document.addEventListener("click", (e) => { const a = e.target.closest("[data-goal]"); if (a) { e.preventDefault(); LOOM.openGoal(a.dataset.goal); } });
  }

  /* ---------- screen anatomy: the real screen, click a part of it ---------- */
  const PARTS = [
    { k: "header", x: 0, y: 0, w: 240, h: 19, name: "Header", txt: "Left: the play state (a grey square stopped, an orange triangle playing, violet while counting in) and the BPM, with the REC dot when a track is armed. Middle: the track in its circle and its sound (or the project's name on the song pages, messages like SAVED, and the chord's name when you hold three or more notes). Right: the octave when it isn't 0, the load (0–99, how much of the audio time the sound takes) and the battery." },
    { k: "tabs", x: 0, y: 19, w: 240, h: 18, name: "Tabs", txt: "The section's groups. The one you're on is filled violet. A tap of the section's button jumps to the next group; SELECT walks every page, one by one." },
    { k: "cards", x: 0, y: 37, w: 240, h: 46, name: "Cards", txt: "KNOB 1 to KNOB 4, left to right: the name small on top, the value big under it. The card you're turning lights orange. A violet name means the value is locked or automated; a card that reads OCT+ is an armed action (press OCT+ to do it)." },
    { k: "panel", x: 0, y: 83, w: 240, h: 139, name: "Panel", txt: "The page's picture: the track's creature, the drum grid or piano roll, an envelope, the LFO moving, a list. Holding a button for half a second shows that layer's MAP here." },
    { k: "footer", x: 0, y: 222, w: 240, h: 18, name: "Footer", txt: "Step bars or key hints, and the breadcrumb: SECTION · GROUP · page, with the page's place in the chain at the right (OSC 1/6). When you're lost, read this line." }
  ];
  function initAnatomy() {
    const host = $("#screen-anatomy"); if (!host) return;
    host.innerHTML = `<div class="grid2"><svg viewBox="0 0 240 240" role="img" aria-label="The JIANT FM screen, with its parts marked" class="anat">
      <image href="assets/screens/x-edit.png" x="0" y="0" width="240" height="240" style="image-rendering:pixelated"/>
      ${PARTS.map((p) => `<rect class="anat-hit" data-k="${p.k}" x="${p.x + 1}" y="${p.y + 1}" width="${p.w - 2}" height="${p.h - 2}" rx="3" tabindex="0" role="button" aria-label="${p.name}"/>`).join("")}
      </svg><div class="explain" id="anat-explain"><b>Click any part of the screen</b> to see what it tells you. This is the real screen of EDIT on track 2.</div></div>`;
    const pick = (k) => {
      const p = PARTS.find((x) => x.k === k);
      host.querySelectorAll(".anat-hit").forEach((r) => r.classList.toggle("on", r.dataset.k === k));
      $("#anat-explain").innerHTML = `<b>${p.name}.</b> ${esc(p.txt)}`;
    };
    host.querySelectorAll(".anat-hit").forEach((r) => {
      r.addEventListener("click", () => pick(r.dataset.k));
      r.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(r.dataset.k); } });
    });
  }

  LOOM.initCoach = function () { initCoach(); initAnatomy(); };
})();
