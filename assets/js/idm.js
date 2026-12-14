/* JIANT FM Field Guide — the advanced jam: a euclidean track built step by step (LOOM.JAM, walks.js).
   Every step was played on JIANT FM V10.9.07's own firmware (run headless), and the screen after it is the real one
   (assets/screens/jam{part}-{step}.png). Each step has the press (t), a plain-words reason (p) and the
   deeper idea for people who know synths (d). */
"use strict";

(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const IDM = LOOM.JAM;
  LOOM.IDM = IDM;

  const BTN = (s) => (LOOM.fmtButtons ? LOOM.fmtButtons(s) : s);
  function init() {
    const host = $("#idm-panel");
    if (!host || !LOOM.Panel) return;
    const panel = LOOM.Panel(host, { interactive: false });
    const stepsEl = $("#idm-steps"), card = $("#idm-card");
    let s = 0, i = 0;
    const done = new Set();
    IDM.forEach((st, n) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "Part " + (n + 1) + ": " + st.title);
      b.textContent = String(n + 1);
      b.addEventListener("click", () => { s = n; i = 0; render(); });
      stepsEl.appendChild(b);
    });
    function render() {
      const st = IDM[s], it = st.items[i];
      stepsEl.querySelectorAll("button").forEach((b, n) => { b.className = n === s ? "on" : done.has(n) ? "done" : ""; });
      card.innerHTML = `<div class="kicker">Part ${s + 1} of ${IDM.length}</div><h3>${esc(st.title)}</h3><p class="muted">${esc(st.goal)}</p>
        <ol>${st.items.map((x, n) => `<li data-n="${n}" class="${n === i ? "cur" : ""}">${BTN(esc(x.t))}</li>`).join("")}</ol>
        <div class="why why-plain"><b>In plain words</b><p>${BTN(esc(it.p))}</p></div>
        <div class="why why-deep"><b>For advanced users</b><p>${BTN(esc(it.d))}</p></div>
        <div class="tour-controls"><button class="btn" id="idm-prev">◀ Back</button><button class="btn primary" id="idm-next">${s === IDM.length - 1 && i === st.items.length - 1 ? "Done ✓" : "Next ▶"}</button>
        <button class="btn small-btn" data-emu-open>Do it on the live FM-1 ▶</button></div>
        <p class="small muted">Step ${i + 1} of ${st.items.length}. The little screen shows the real JIANT FM V10.9.07 screen after this step.</p>`;
      card.querySelectorAll("li").forEach((li) => li.addEventListener("click", () => { i = +li.dataset.n; render(); }));
      $("#idm-prev").disabled = s === 0 && i === 0;
      $("#idm-prev").onclick = () => { if (i > 0) i--; else if (s > 0) { s--; i = IDM[s].items.length - 1; } render(); };
      $("#idm-next").onclick = () => {
        if (i < st.items.length - 1) i++;
        else { done.add(s); if (s < IDM.length - 1) { s++; i = 0; } }
        render();
      };
      panel.setContext(it.ctx);
      panel.highlight(it.hl);
      panel.setScreen({ img: `assets/screens/jam${s + 1}-${i + 1}.png` });
      if (LOOM.emuGuide) LOOM.emuGuide({
        goal: { title: "Advanced jam: " + st.title, steps: st.items }, step: { do: it.t, hl: it.hl }, n: i,
        first: s === 0 && i === 0, last: s === IDM.length - 1 && i === st.items.length - 1,
        prev: "idm-prev", next: "idm-next" }, "#idm-jam");
    }
    render();
  }
  LOOM.initIdm = init;
})();
