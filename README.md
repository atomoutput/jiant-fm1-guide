# JIANT FM Field Guide · for the M-VAVE FM-1

An unofficial, interactive guide to **JIANT FM**, Juan Jiant's firmware for the M-VAVE FM-1, following **V10.9.07** (commit `c1fb157`).

Live site: https://atomoutput.github.io/jiant-fm1-guide/

## What's in it

- **A course from scratch**: 18 short lessons, from "what is sound?" to a first song, with a progress bar that remembers where you are.
- **Sound and music basics** with Web Audio labs you can hear (waves, keys, scales, rhythm, filter, envelope, LFO).
- **Goal coach**: 22 "I want to…" goals, step by step, with the control to press lit on a drawn FM-1 and the real screen after each step.
- **First jam** (7 parts) and an **advanced jam** (euclidean techno in A minor at 126 BPM, 7 parts).
- **Live FM-1**: the real JIANT FM V10.9.07 firmware, built from its source to WebAssembly, docked beside any chapter, with a screen explainer that says what the live screen shows.
- **Panel map**, **screen explainer** (20 real screens with hotspots) and **combo finder** (every hold-and-press).
- Chapters on the sequencer, step FX, scales and chords, the ARP, the engines, DRUM-X, modulation, effects, songs and the generator, live playing, mixing, saving, the MENU and MIDI, versions and troubleshooting.
- **Labs** for EUCLID, scale quantizing and swing that use the firmware's own rules.
- A **Sources** page that marks anything unconfirmed as unverified.

It is a static site: open `index.html` or serve the folder. No build step.

## Sources

Every fact is checked against JIANT FM's own source code and manual: https://github.com/juanjiant-bit/JIANT and https://juanjiant-bit.github.io/JIANT/. When this guide and the official manual disagree, the manual and the firmware win.

## Credits

**JIANT FM** is by Juan Ignacio Antonucci (Juan Jiant), licensed GPL-3.0-only. It is a fork of **Felucca** by Leo Kuroshita (Hügelton Instruments), with its song system from **SLOOP** by Andre Rezemini, and draws on Velo and the X0X emulator by Charles Vestal, msfa / Dexed (Apache-2.0) for FM6, klattsch (design reference for VOICE) and fm1-clk320-probe by curist. Fonts: IBM Plex Mono, Michroma, Chakra Petch, Inter Tight (SIL OFL) and Fukiai (MIT).

This guide is not affiliated with Juan Jiant, Hügelton Instruments or M-VAVE.

## Licences

- The guide's own code and text (everything outside `emu/` and `assets/screens/`) is under the **MIT** licence in `LICENSE`.
- `emu/` holds JIANT FM V10.9.07 compiled to WebAssembly with its emulator page, and `assets/screens/` holds screen captures made by running that firmware. Both are JIANT FM's and stay under **GPL-3.0-only**; the corresponding source is JIANT FM at commit `c1fb1571a3e45f51f63936446ad8ed27ab84171c` (see `emu/SOURCE_COMMIT`; the GPL text is `emu/COPYING`, other licences in `emu/LICENSES`). The fonts in `emu/` keep their own licences (SIL OFL, MIT).
- `tools/capture.mjs` is the script that made the screen captures.
