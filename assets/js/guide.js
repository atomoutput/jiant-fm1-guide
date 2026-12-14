/* JIANT FM Field Guide — chapter widgets: panel explorer, guided tour, engine/kit/effect explorers, tables. */
"use strict";

(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const h = (tag, attrs, html) => {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === "class") e.className = attrs[k];
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    if (html != null) e.innerHTML = html;
    return e;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* button and knob names in running text get the button look ("SEQ › STEP" pages stay plain: only the names that
     stand alone are marked) */
  const BTN = (s) => s.replace(/(^|[^A-Za-z0-9›·-])(SEQ|EDIT|ENV|FX|LFO|ARP|GLO|HOME|SAVE|SCL|REC|PLAY|OCT−|OCT\+|OCT-|SELECT|ALGORITHM|PRESETS|KNOB [1-4]|MASTER)(?![A-Za-z0-9])/g,
    (m, pre, name, at, str) => /(STEP|PUNCH|DJ|SL|ENV|MOD|TRACK|GLOBAL) $/.test(str.slice(Math.max(0, at - 7), at + pre.length)) ? m : pre + '<span class="btn-name">' + name + "</span>");
  LOOM.fmtButtons = BTN;

  /* ---------------- panel explorer ---------------- */
  function initExplorer() {
    const host = $("#panel-explorer");
    if (!host) return;
    const info = $("#panel-info");
    const ctxbar = $("#panel-ctx");
    let panel;
    const show = (id, ctx) => {
      let html = "";
      const m = /^([wb])(\d+)$/.exec(id);
      if (m) {
        const ki = LOOM.keyInfo(ctx, m[1], +m[2]);
        html = `<h3>${esc(ki.title)}</h3><div class="where">${esc(LOOM.KEY_CONTEXTS[ctx].label)}</div><p>${esc(ki.body)}</p>
          <p class="small muted">${esc(LOOM.KEY_CONTEXTS[ctx].desc)}</p>`;
        panel.setScreen(LOOM.Panel.shot(LOOM.Panel.REAL_KEYS[ctx]));
      } else {
        const c = LOOM.CONTROLS[id];
        if (!c) return;
        html = `<h3>${esc(c.name)}</h3><div class="where">${esc(c.where)} · ${c.kind}</div><p>${BTN(esc(c.what))}</p>`;
        if (c.pages) html += `<h4>Pages (turn SELECT)</h4><div class="pagechips">${c.pages.map((p, i) => `<span class="chip">${i + 1}. ${esc(p)}</span>`).join("")}</div>`;
        if (c.tips && c.tips.length) html += `<h4>Good to know</h4><ul>${c.tips.map((t) => `<li>${BTN(esc(t))}</li>`).join("")}</ul>`;
        panel.setScreen(LOOM.Panel.shot(LOOM.Panel.REAL[id]));
      }
      info.innerHTML = html;
    };
    panel = LOOM.Panel(host, { onSelect: (id, ctx) => show(id, ctx) });
    LOOM._explorerPanel = panel;
    Object.keys(LOOM.KEY_CONTEXTS).forEach((k, i) => {
      const b = h("button", { class: "chip" + (i === 0 ? " on" : ""), "data-ctx": k }, esc(LOOM.KEY_CONTEXTS[k].label));
      b.addEventListener("click", () => {
        ctxbar.querySelectorAll(".chip").forEach((x) => x.classList.remove("on"));
        b.classList.add("on");
        panel.setContext(k);
        $("#panel-ctx-desc").textContent = LOOM.KEY_CONTEXTS[k].desc;
      });
      ctxbar.appendChild(b);
    });
    $("#panel-ctx-desc").textContent = LOOM.KEY_CONTEXTS.notes.desc;
    // quick finder
    const finder = $("#panel-find");
    if (finder) finder.addEventListener("input", () => {
      const q = finder.value.trim().toLowerCase();
      if (!q) { panel.highlight([]); return; }
      const ids = Object.keys(LOOM.CONTROLS).filter((id) => {
        const c = LOOM.CONTROLS[id];
        return (c.name + " " + c.what + " " + (c.tips || []).join(" ") + " " + (c.pages || []).join(" ")).toLowerCase().includes(q);
      });
      panel.highlight(ids);
    });
  }

  /* ---------------- guided first-jam tour (LOOM.TOUR, walks.js) ---------------- */
  function initTour() {
    const host = $("#tour-panel");
    if (!host) return;
    const TOUR = LOOM.TOUR;
    const panel = LOOM.Panel(host, { interactive: false });
    const stepsEl = $("#tour-steps"), card = $("#tour-card");
    let s = 0, i = 0;
    const done = new Set();
    TOUR.forEach((st, n) => {
      const b = h("button", { "aria-label": "Step " + (n + 1) + ": " + st.title }, String(n + 1));
      b.addEventListener("click", () => { s = n; i = 0; render(); });
      stepsEl.appendChild(b);
    });
    function render() {
      const st = TOUR[s];
      stepsEl.querySelectorAll("button").forEach((b, n) => { b.className = n === s ? "on" : done.has(n) ? "done" : ""; });
      card.innerHTML = `<div class="kicker">Step ${s + 1} of ${TOUR.length}</div><h3>${esc(st.title)}</h3><p class="muted">${esc(st.goal)}</p>
        <ol>${st.items.map((it, n) => `<li data-n="${n}" class="${n === i ? "cur" : ""}">${BTN(esc(it.t))}</li>`).join("")}</ol>
        <div class="tour-controls"><button class="btn" id="tour-prev">◀ Back</button><button class="btn primary" id="tour-next">Next ▶</button>
        <button class="btn small-btn" data-emu-open>Do it on the live FM-1 ▶</button></div>
        <p class="small muted">The little screen shows the real JIANT FM V10.9.07 screen after this step.</p>`;
      card.querySelectorAll("li").forEach((li) => li.addEventListener("click", () => { i = +li.dataset.n; render(); }));
      $("#tour-prev").disabled = s === 0 && i === 0;
      $("#tour-prev").onclick = () => { if (i > 0) i--; else if (s > 0) { s--; i = TOUR[s].items.length - 1; } render(); };
      $("#tour-next").onclick = () => {
        if (i < st.items.length - 1) i++;
        else { done.add(s); if (s < TOUR.length - 1) { s++; i = 0; } }
        render();
      };
      const it = st.items[i];
      panel.setContext(it.ctx);
      panel.highlight(it.hl);
      panel.setScreen({ img: `assets/screens/tour${s + 1}-${i + 1}.png` });
      if (LOOM.emuGuide) LOOM.emuGuide({
        goal: { title: "First jam: " + st.title, steps: st.items }, step: { do: it.t, hl: it.hl }, n: i,
        first: s === 0 && i === 0, last: s === TOUR.length - 1 && i === st.items.length - 1,
        prev: "tour-prev", next: "tour-next" }, "#quickstart");
    }
    render();
  }

  /* ---------------- engine explorer ---------------- */
  function knobSvg(v) {
    const a = -135 + v * 270, r = 18, cx = 23, cy = 23;
    const rad = (d) => (d - 90) * Math.PI / 180;
    const x = cx + r * Math.cos(rad(a)), y = cy + r * Math.sin(rad(a));
    return `<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="19" fill="#0b0a10" stroke="#332d45" stroke-width="2"/>
      <path d="M ${cx + r * Math.cos(rad(-135))} ${cy + r * Math.sin(rad(-135))} A ${r} ${r} 0 ${a + 135 > 180 ? 1 : 0} 1 ${x} ${y}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
      <line x1="23" y1="23" x2="${x}" y2="${y}" stroke="#eeeaf6" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  }
  function initEngines() {
    const tabs = $("#engine-tabs"), view = $("#engine-view");
    if (!tabs) return;
    const filt = $("#engine-filter");
    function renderTabs() {
      tabs.innerHTML = "";
      const fam = filt ? filt.dataset.fam || "all" : "all";
      LOOM.ENGINES.filter((e) => fam === "all" || e.family === fam).forEach((e) => {
        const b = h("button", { "data-id": e.id }, `${esc(e.id)}<small>${esc(e.tag)}</small>`);
        b.addEventListener("click", () => show(e.id));
        tabs.appendChild(b);
      });
    }
    function show(id) {
      const e = LOOM.ENGINES.find((x) => x.id === id);
      tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.id === id));
      view.innerHTML = `<div><div class="kicker"><span class="badge core">${esc(e.family)}</span> ${e.presets ? e.presets + " factory presets" : "no presets"}</div>
        <h3 style="margin-top:6px">${esc(e.id)} <span class="muted small">— ${esc(e.tag)}</span></h3>
        <p><b>Good for:</b> ${esc(e.good)}</p>
        <div class="knobrow">${e.knobs.map((k, i) => `<div class="knobcell" tabindex="0" data-i="${i}">${knobSvg(0.2 + i * 0.2)}<b>${esc(k[0])}</b><small>KNOB ${i + 1}</small></div>`).join("")}</div>
        <div class="knobdesc" id="knobdesc">Click a knob to see what it does.</div></div>
        <div><h4>Pages (EDIT, then SELECT)</h4><div class="pagechips">${e.pages.map((p, i) => `<span class="chip">${i + 1}. ${esc(p)}</span>`).join("")}</div>
        <h4>Notes</h4><ul>${e.notes.map((n) => `<li>${BTN(esc(n))}</li>`).join("")}</ul></div>`;
      view.querySelectorAll(".knobcell").forEach((c) => {
        const act = () => {
          view.querySelectorAll(".knobcell").forEach((x) => x.classList.remove("on"));
          c.classList.add("on");
          const k = e.knobs[+c.dataset.i];
          $("#knobdesc").innerHTML = `<b>${esc(k[0])}</b> — ${BTN(esc(k[1]))}`;
        };
        c.addEventListener("click", act);
        c.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); act(); } });
      });
      view.querySelector(".knobcell").click();
    }
    if (filt) filt.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
      filt.querySelectorAll(".chip").forEach((x) => x.classList.remove("on"));
      c.classList.add("on"); filt.dataset.fam = c.dataset.fam; renderTabs();
      const first = tabs.querySelector("button"); if (first) show(first.dataset.id);
    }));
    renderTabs();
    show(LOOM.ENGINES[0].id);
  }

  /* ---------------- tables ---------------- */
  function table(headers, rows, opts) {
    opts = opts || {};
    return `<div class="tablewrap"><table${opts.id ? ` id="${opts.id}"` : ""}><thead><tr>${headers.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td>${opts.raw && opts.raw.includes(i) ? c : BTN(esc(c))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function filterable(inputSel, tableSel) {
    const inp = $(inputSel), tb = $(tableSel);
    if (!inp || !tb) return;
    inp.addEventListener("input", () => {
      const q = inp.value.trim().toLowerCase();
      tb.querySelectorAll("tbody tr").forEach((tr) => { tr.style.display = !q || tr.textContent.toLowerCase().includes(q) ? "" : "none"; });
    });
  }
  function initTables() {
    const fill = (id, html) => { const n = document.getElementById(id); if (n) n.innerHTML = html; };
    fill("stepfx-table", table(["Action", "Kind", "What it does"], LOOM.STEPFX, { id: "stepfx" }));
    fill("cond-table", table(["Condition", "When it acts"], LOOM.CONDITIONS));
    fill("kits-cards", LOOM.KITS.map((k) => `<div class="card"><h3>${esc(k[0])}</h3><p>${esc(k[1])}</p></div>`).join(""));
    fill("drumoct-table", table(["OCT", "Hits, on the grid's keys", "Playing the kit"], LOOM.DRUM_OCT));
    fill("hits-table", table(["Value", "What it is"], LOOM.HITS));
    fill("midi-table", table(["Port or feature", "What it does"], LOOM.CC_SYNTH));
    fill("howto-table", table(["How do I…", "Do this"], LOOM.HOWTO, { id: "howto" }));
    fill("glossary-table", table(["Word", "Meaning"], LOOM.GLOSSARY, { id: "glossary" }));
    fill("genre-table", table(["Genre", "BPM range"], LOOM.GENRES, { id: "genres" }));
    const pages = Object.entries(LOOM.PAGES || {}).map(([name, p]) => [name, p.sec, (p.k || []).filter(Boolean).join(" · ") || "—", p.what]);
    fill("pages-table", table(["Page", "Section", "KNOB 1–4", "What it does"], pages, { id: "pages" }));
    const chips = (a) => a.map((r) => `<span class="chip">${esc(r)}</span>`).join(" ");
    fill("reverb-list", chips(LOOM.REVERBS));
    fill("dist-list", chips(LOOM.DIST_TYPES));
    fill("arp-list", chips(LOOM.ARP_MODES));
    fill("chord-list", chips(LOOM.CHORDS));
    fill("modsrc-list", chips(LOOM.MOD_SRC));
    fill("scale-list", chips(LOOM.SCALES.map((x) => x[0])));
    filterable("#howto-filter", "#howto");
    filterable("#stepfx-filter", "#stepfx");
    filterable("#glossary-filter", "#glossary");
    filterable("#pages-filter", "#pages");
    filterable("#genre-filter", "#genres");
    // versions
    const tl = document.getElementById("versions-timeline");
    if (tl) tl.innerHTML = LOOM.VERSIONS.map((v) => `<div class="ev${v[3] ? " major" : ""}"><b>${esc(v[0])}</b><time>${esc(v[1])}</time><p>${esc(v[2])}</p></div>`).join("");
    // effects explorer
    const fxHost = document.getElementById("fx-cards"), fxFilter = document.getElementById("fx-filter");
    if (fxHost) {
      const render = (g) => {
        fxHost.innerHTML = LOOM.EFFECTS.filter((e) => g === "all" || e.group === g).map((e) => `<div class="card"><div class="kicker">${esc(e.group)}${e.mem ? ' · <span style="color:var(--accent2)">uses memory' + (typeof e.mem === "string" ? " (" + esc(e.mem) + ")" : "") + "</span>" : ""}</div>
          <h3>${esc(e.name)}</h3><p>${esc(e.what)}</p><p class="small" style="color:var(--ink)">${e.knobs.length > 1 ? e.knobs.map((k, i) => `<span class="key-name">K${i + 1}</span> ${esc(k)}`).join("<br>") : esc(e.knobs[0])}</p></div>`).join("");
      };
      fxFilter.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
        fxFilter.querySelectorAll(".chip").forEach((x) => x.classList.remove("on")); c.classList.add("on"); render(c.dataset.g);
      }));
      render("all");
    }
  }

  LOOM.initGuide = function () { initExplorer(); initTour(); initEngines(); initTables(); };
})();
