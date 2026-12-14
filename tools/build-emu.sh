#!/bin/sh
# Builds the guide's copy of JIANT FM's browser emulator (emu/) from JIANT's own sources, as JIANT's site workflow does
# (.github/workflows/emulator.yml: build.generate(), then web/emu/build.sh with Emscripten 6.0.11), plus two small,
# marked additions for the guide: web_crumb() (guide-api.h, the footer's breadcrumb) and the page passing it on.
#   tools/build-emu.sh /path/to/JIANT-checkout   (at the public release, V10.9.07: c1fb1571a3e45f51f63936446ad8ed27ab84171c)
# Needs python3 with Pillow, numpy and fonttools, and emcc on PATH (emsdk 6.0.11).
set -e
SRC=$(cd "$1" && pwd); ROOT=$(cd "$(dirname "$0")/.." && pwd); OUT=$ROOT/emu
cp "$ROOT/tools/guide-api.h" "$SRC/web/emu/guide-api.h"
grep -q web_crumb "$SRC/web/emu/felucca_web.c" || cat "$SRC/web/emu/guide-api.h" >> "$SRC/web/emu/felucca_web.c"
(cd "$SRC" && python3 -c "import sys; sys.path.insert(0, 'tools'); import build; build.generate()" && EMU_PREVIEW=0 sh web/emu/build.sh)
mkdir -p "$OUT/fonts"
cp "$SRC/build/emu/felucca.wasm" "$SRC/build/emu/worklet.js" "$SRC/build/emu/index.html" "$OUT/"
cp "$SRC/build/emu/fonts/"* "$OUT/fonts/"
python3 "$ROOT/tools/patch-emu.py" "$OUT"
(cd "$SRC" && git rev-parse HEAD) > "$OUT/SOURCE_COMMIT"
echo "emu: $(wc -c < "$OUT/felucca.wasm") B wasm from $(cat "$OUT/SOURCE_COMMIT")"
