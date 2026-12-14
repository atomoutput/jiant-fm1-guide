/* JIANT FM Field Guide — an original SVG drawing of the M-VAVE FM-1 panel.
   Layout proportions follow the public panel geometry in fm1-base (web/fm1panel.js); the drawing is our own. */
"use strict";

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const TRACK_COLORS = ["#f5c518", "#ff8a2a", "#e8433a", "#d94fc8", "#8a6cff", "#4a8cff", "#c8a878", "#8fb48c"];

  function Panel(container, opts) {
    opts = opts || {};
    const svg = el("svg", { viewBox: "0 0 1000 640", role: "img", "aria-label": "Drawing of the FM-1 panel. Click a control to learn what it does." });
    const ctls = {};
    let selected = null;
    let ctx = opts.context || "notes";
    const uid = "p" + (Panel.n = (Panel.n || 0) + 1);

    // body
    const defs = el("defs", {}, svg);
    const grad = el("linearGradient", { id: uid + "-body", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: "0", "stop-color": "#ece6da" }, grad);
    el("stop", { offset: "1", "stop-color": "#d8d0c2" }, grad);
    const kg = el("radialGradient", { id: uid + "-knob", cx: ".38", cy: ".32", r: ".8" }, defs);
    el("stop", { offset: "0", "stop-color": "#5a514a" }, kg);
    el("stop", { offset: "1", "stop-color": "#24201c" }, kg);
    el("rect", { x: 4, y: 4, width: 992, height: 632, rx: 44, fill: "url(#" + uid + "-body)", stroke: "#b9b0a0", "stroke-width": 2 }, svg);
    el("rect", { x: 14, y: 14, width: 972, height: 612, rx: 36, fill: "none", stroke: "#ffffff88", "stroke-width": 1.5 }, svg);

    function addCtl(id, group, title) {
      group.setAttribute("class", "ctl");
      group.setAttribute("data-id", id);
      group.setAttribute("tabindex", opts.interactive === false ? -1 : 0);
      group.setAttribute("role", "button");
      group.setAttribute("aria-label", title);
      const t = el("title", {}, group); t.textContent = title;
      ctls[id] = group;
      if (opts.interactive !== false) {
        group.addEventListener("click", () => api.select(id, true));
        group.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); api.select(id, true); } });
      }
      return group;
    }

    // knobs
    const knob = (id, label, cx, cy, r) => {
      const g = addCtl(id, el("g", {}, svg), label + " encoder");
      el("circle", { cx, cy, r: r + 7, fill: "#c9c0b1" }, g);
      el("circle", { class: "face", cx, cy, r, fill: "url(#" + uid + "-knob)", stroke: "#0b0a10", "stroke-width": 2 }, g);
      el("line", { x1: cx, y1: cy - r + 4, x2: cx, y2: cy - r / 2.4, stroke: "#eeeaf6", "stroke-width": 3, "stroke-linecap": "round" }, g);
      const tx = el("text", { x: cx, y: cy + r + 23, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: "#4a4038", "font-family": "system-ui, sans-serif", "letter-spacing": ".04em" }, g);
      tx.textContent = label;
    };
    knob("master", "MASTER", 105, 100, 24); knob("select", "SELECT", 215, 100, 24);
    knob("presets", "PRESETS", 105, 205, 24); knob("algorithm", "ALGORITHM", 215, 205, 24);
    for (let i = 0; i < 4; i++) knob("k" + (i + 1), "KNOB " + (i + 1), 610 + i * 104, 100, 22);

    // screen
    const sg = addCtl("screen", el("g", {}, svg), "Screen");
    el("rect", { class: "face", x: 300, y: 44, width: 236, height: 236, rx: 26, fill: "#2a2522", stroke: "#0b0a10", "stroke-width": 2 }, sg);
    const scr = el("g", {}, sg);
    el("rect", { x: 316, y: 60, width: 204, height: 204, rx: 6, fill: "#16110d" }, scr);
    const sHeader = el("text", { x: 324, y: 79, "font-size": 12, fill: "#eeeaf6", "font-family": "ui-monospace, monospace", "font-weight": 700 }, scr);
    const sRight = el("text", { x: 512, y: 79, "font-size": 11, fill: "#a9a2bd", "font-family": "ui-monospace, monospace", "text-anchor": "end" }, scr);
    el("line", { x1: 322, y1: 86, x2: 514, y2: 86, stroke: "#332d45" }, scr);
    const sMid = el("g", {}, scr);
    const sTag = el("text", { x: 324, y: 214, "font-size": 10, fill: "#a9a2bd", "font-family": "ui-monospace, monospace" }, scr);
    const sKnobs = [];
    for (let i = 0; i < 4; i++) {
      el("rect", { x: 322 + i * 49, y: 222, width: 45, height: 4, rx: 2, fill: "#332d45" }, scr);
      const bar = el("rect", { x: 322 + i * 49, y: 222, width: 20, height: 4, rx: 2, fill: TRACK_COLORS[1] }, scr);
      const t = el("text", { x: 322 + i * 49, y: 238, "font-size": 9, fill: "#eeeaf6", "font-family": "ui-monospace, monospace" }, scr);
      sKnobs.push({ bar, t });
    }
    const sHelp = el("text", { x: 324, y: 255, "font-size": 8.5, fill: "#7a7390", "font-family": "ui-monospace, monospace" }, scr);
    const sImg = el("image", { x: 316, y: 60, width: 204, height: 204, preserveAspectRatio: "xMidYMid meet", visibility: "hidden" }, sg);

    // button tray
    el("rect", { x: 568, y: 160, width: 400, height: 140, rx: 18, fill: "#d6d0e6" }, svg);
    const btn = (id, label, x, y, w, h, color) => {
      const g = addCtl(id, el("g", {}, svg), label + " button");
      el("rect", { class: "face", x, y, width: w, height: h, rx: 11, fill: color || "#3a332d", stroke: "#0b0a10", "stroke-width": 1.5 }, g);
      const fs = label.length > 5 ? 10 : 13;
      const tx = el("text", { x: x + w / 2, y: y + h / 2 + 4.5, "text-anchor": "middle", "font-size": fs, "font-weight": 800, fill: "#eeeaf6", "font-family": "system-ui, sans-serif", "letter-spacing": ".03em" }, g);
      tx.textContent = label;
    };
    ["fx", "sel", "env", "lfo", "edit", "glo"].forEach((id, i) => btn(id, LOOM.CONTROLS[id].name, 582 + i * 63, 174, 54, 48));
    ["home", "save", "arp", "seq", "play", "rec"].forEach((id, i) => btn(id, id === "play" ? "PLAY" : LOOM.CONTROLS[id].name, 582 + i * 63, 236, 54, 48, id === "rec" ? "#6a2a22" : id === "play" ? "#2f4a2c" : null));
    el("rect", { x: 58, y: 258, width: 210, height: 58, rx: 14, fill: "#d6d0e6" }, svg);
    btn("octdown", "OCT−", 72, 268, 82, 38); btn("octup", "OCT+", 170, 268, 82, 38);
    const brand = el("text", { x: 300, y: 312, "font-size": 15, "font-weight": 800, fill: "#857e99", "font-family": "system-ui, sans-serif", "letter-spacing": ".18em" }, svg);
    brand.textContent = "FM-1 · JIANT FM";

    // keybed
    const x0 = 36, y0 = 340, w = 928, h = 270;
    el("rect", { x: x0, y: y0, width: w, height: h, rx: 22, fill: "#2b2520" }, svg);
    const pitch = (w - 24) / 16, kw = pitch * 0.78;
    const keyLabels = [];
    LOOM.BLACK_AFTER.forEach((a, j) => {
      const n = j + 1;
      const cx = x0 + 12 + (a + 1) * pitch;
      const g = addCtl("b" + n, el("g", {}, svg), "Black key " + n);
      el("rect", { class: "face", x: cx - kw / 2, y: y0 + h * 0.06, width: kw, height: h * 0.33, rx: kw / 2, fill: "#151210", stroke: "#000", "stroke-width": 1.5 }, g);
      const lt = el("text", { class: "keylabel", x: cx, y: y0 + h * 0.06 + h * 0.33 - 14, "text-anchor": "middle", style: "fill:#d6d0e6;font-size:11px" }, g);
      const nt = el("text", { x: cx, y: y0 + h * 0.06 + 20, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "#6b6158", "font-family": "system-ui" }, g);
      nt.textContent = n;
      keyLabels.push({ type: "b", n, t: lt });
    });
    for (let i = 0; i < 16; i++) {
      const n = i + 1;
      const x = x0 + 12 + i * pitch + (pitch - kw) / 2;
      const g = addCtl("w" + n, el("g", {}, svg), "White key " + n);
      el("rect", { class: "face", x, y: y0 + h * 0.43, width: kw, height: h * 0.52, rx: 12, fill: "#efe9de", stroke: "#857e99", "stroke-width": 1.5 }, g);
      const nt = el("text", { x: x + kw / 2, y: y0 + h * 0.43 + 20, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#a39784", "font-family": "system-ui" }, g);
      nt.textContent = n;
      const lt = el("text", { class: "keylabel", x: x + kw / 2, y: y0 + h * 0.43 + h * 0.52 - 16, "text-anchor": "middle", style: "font-size:11px" }, g);
      keyLabels.push({ type: "w", n, t: lt });
    }
    container.appendChild(svg);

    const api = {
      svg, ctls,
      select(id, fromUser) {
        if (selected && ctls[selected]) ctls[selected].classList.remove("sel");
        selected = id;
        if (ctls[id]) ctls[id].classList.add("sel");
        if (opts.onSelect) opts.onSelect(id, ctx, fromUser);
      },
      highlight(ids, cls) {
        cls = cls || "hl";
        Object.values(ctls).forEach((g) => g.classList.remove("hl", "hl2", "pulse"));
        (ids || []).forEach((id) => { if (ctls[id]) { ctls[id].classList.add(cls); ctls[id].classList.add("pulse"); } });
      },
      setContext(c) {
        ctx = c;
        keyLabels.forEach((k) => {
          let s = LOOM.keyLabel(c, k.type, k.n) || "";
          if (s.length > 7) s = s.slice(0, 6) + "…";
          k.t.textContent = s;
        });
      },
      setScreen(s) {
        s = s || {};
        if (s.img) { sImg.setAttribute("href", s.img); sImg.setAttribute("visibility", "visible"); scr.setAttribute("visibility", "hidden"); return; }
        if (s.blank) { sImg.setAttribute("visibility", "hidden"); scr.setAttribute("visibility", "hidden"); return; }
        sImg.setAttribute("visibility", "hidden"); scr.removeAttribute("visibility");
        sHeader.textContent = s.header || "";
        sRight.textContent = s.right || "S1 120";
        while (sMid.firstChild) sMid.removeChild(sMid.firstChild);
        if (s.grid) {
          for (let i = 0; i < 16; i++) {
            const on = s.grid[i];
            el("rect", { x: 324 + (i % 8) * 24, y: 100 + Math.floor(i / 8) * 42, width: 20, height: 34, rx: 3,
              fill: on ? (s.gridColor || TRACK_COLORS[0]) : "#1d1a28", opacity: on ? (s.playing === i ? 1 : 0.6) : 1,
              stroke: s.playing === i ? "#eeeaf6" : "none" }, sMid);
          }
        }
        (s.lines || []).forEach((line, i) => {
          const t = el("text", { x: 324, y: (s.grid ? 196 : 108) + i * 17, "font-size": i === 0 && !s.grid ? 13 : 11,
            fill: i === 0 ? "#a77bff" : "#e4def0", "font-family": "ui-monospace, monospace" }, sMid);
          t.textContent = line;
        });
        sTag.textContent = s.tag || "";
        (s.knobs || ["", "", "", ""]).forEach((k, i) => {
          sKnobs[i].t.textContent = (k || "").slice(0, 8);
          sKnobs[i].bar.setAttribute("width", k ? 10 + ((i * 13 + 7) % 30) : 0);
        });
        sHelp.textContent = s.help || "";
      }
    };
    api.setContext(ctx);
    // start dark: a drawn page would look like something JIANT FM shows, and it isn't
    api.setScreen(Panel.BLANK);
    return api;
  }

  Panel.BLANK = { blank: true };
  /* the real JIANT FM screen each control opens, captured from V10.9.07 by tools/capture.mjs (assets/screens/x-*.png) */
  Panel.REAL = { home: "x-home", edit: "x-edit", presets: "x-presets", algorithm: "x-algo", select: "x-select",
    k1: "x-knob", k2: "x-knob", k3: "x-knob", k4: "x-knob", fx: "x-fx", sel: "x-scl", env: "x-env", lfo: "x-lfo", glo: "x-glo",
    save: "x-save", arp: "x-arp", seq: "x-roll", play: "x-play", rec: "x-rec", octdown: "x-oct", octup: "x-oct", screen: "x-home" };
  Panel.REAL_KEYS = { notes: "x-edit", drumplay: "x-home", grid: "x-drum", fx: "x-fxmap", glo: "x-glomap", save: "x-savemap",
    live: "x-stepfx", pads: "x-pads" };
  Panel.shot = (name) => (name ? { img: "assets/screens/" + name + ".png" } : Panel.BLANK);
  LOOM.Panel = Panel;
})();
