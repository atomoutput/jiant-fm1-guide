# The guide's marked changes to JIANT's emulator page and worklet (both GPL-3.0-only, as the originals).
import sys, re
from pathlib import Path
out = Path(sys.argv[1])
w = (out / "worklet.js").read_text()
a = "msg.fb = new Uint16Array(mem, ex.web_screen(), 240 * 240).slice();"
assert a in w
w = w.replace(a, a + "\n        /* (JIANT FM Field Guide) the footer's breadcrumb with each new screen */\n"
              "        if (ex.web_crumb) { const p = ex.web_crumb(), u = new Uint8Array(mem, p, 48); let s = \"\";"
              " for (const c of u) { if (!c) break; s += c === 0xb7 ? \"\\u00b7\" : String.fromCharCode(c); } msg.crumb = s; }", 1)
(out / "worklet.js").write_text(w)
h = (out / "index.html").read_text()
a = "if (m.fb) drawScreen(m.fb);"
assert a in h
h = h.replace(a, a + "\n          /* (JIANT FM Field Guide) the page the firmware is on, for the guide's live explainer */\n"
              "          if (m.crumb !== undefined && m.crumb !== window.jgCrumb) { window.jgCrumb = m.crumb; window.dispatchEvent(new CustomEvent(\"jg-crumb\", { detail: m.crumb })); }", 1)
a = "// ------------------------------------------------------------------ switching on"
assert a in h
h = h.replace(a, "/* (JIANT FM Field Guide) the panel's parts, for the guide to light a control and turn a knob (this page is a module) */\n"
              "window.jgParts = () => ({ knobs, buttons, keys, WHITE, BLACK, turn });\n\n" + a, 1)
site = "https://juanjiant-bit.github.io/JIANT/"
h = h.replace('href="../webapp/editor/"', f'href="{site}webapp/editor/" target="_blank" rel="noopener"')
h = h.replace('href="../webapp/installer/"', f'href="{site}webapp/installer/" target="_blank" rel="noopener"')
h = h.replace('href="../"', f'href="{site}" target="_blank" rel="noopener"')
h = h.replace('href="devices.html"', f'href="{site}emu/devices.html" target="_blank" rel="noopener"')
h = h.replace("<!doctype html>\n", "<!doctype html>\n<!-- A copy of JIANT FM's browser emulator, built from JIANT's sources for the JIANT FM Field Guide (tools/build-emu.sh);\n     the guide's two small additions are marked \"(JIANT FM Field Guide)\". -->\n", 1)
(out / "index.html").write_text(h)
print("patched", out)
