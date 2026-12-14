/* JIANT FM Field Guide: the Live FM-1's explainer. JIANT FM shows where you are in the footer of its screen
   (SECTION · GROUP · page), and the guide's build of the emulator passes that breadcrumb on. This file turns it into
   plain words: which page you're on, which button gets you there, what it's for, and what its four knobs do.
   Written for this guide from the JIANT FM V10.9.07 manual and source (GPL-3.0, Juan Ignacio Antonucci). */
(function () {
  "use strict";
  const L = window.LOOM = window.LOOM || {};
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* each section's chapter in this guide */
  const CH = { HOME: "#song", EDIT: "#engines", SEQ: "#seq", FX: "#fx", GLO: "#mix", ENV: "#shaping", LFO: "#shaping",
    SCL: "#harmony", ARP: "#arp", SAVE: "#song", MENU: "#setup" };
  const state = { crumb: "", info: null };

  function onCrumb(c) {
    c = String(c || "").trim();
    state.crumb = c;
    state.info = c && L.pageInfo ? L.pageInfo(c) : null;
    return "page";
  }

  /* the explainer, short (one line) or full (every knob) */
  function html(full) {
    const c = state.crumb, info = state.info;
    if (!c) return `<span class="muted">Switch it on, then press a button or turn a knob: I'll explain each page and its knobs here.</span>`;
    const parts = c.split(" · "), sec = parts[0];
    if (!info) {
      return `<b>${esc(parts[parts.length - 1])}</b> <span class="muted">(${esc(sec)})</span>: ` +
        (parts.length === 1 ? "a question or a banner over the page. OCT+ means yes, OCT− no." : "a page this guide has no notes for yet. The four cards are its knobs.");
    }
    const where = [info.section, info.group && info.group !== info.name ? info.group : ""].filter(Boolean).join(" › ");
    let h = `<b>${esc(info.name)}</b>${where ? ` <span class="muted">(${esc(where)})</span>` : ""}: ${esc(info.what)}`;
    const ks = (info.k || []).map((k, i) => [k, info.kd ? info.kd[i] : ""]).filter((x) => x[0]);
    if (!full && ks.length) h += ` <span class="muted">· knobs: ${esc(ks.map((x) => x[0]).join(", "))}</span>`;
    if (full) {
      if (ks.length) h += `<ul class="emu-ex-knobs">${ks.map((x, i) => `<li><b>KNOB ${i + 1} · ${esc(x[0])}</b>${x[1] ? ": " + esc(x[1]) : ""}</li>`).join("")}</ul>`;
      if (CH[sec]) h += `<a href="${CH[sec]}" class="emu-ex-link">More in the guide ›</a>`;
    }
    return h;
  }

  L.liveExplain = { onCrumb, html, state };
})();
