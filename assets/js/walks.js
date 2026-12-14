/* JIANT FM Field Guide — the walk-throughs: the first jam (LOOM.TOUR), the "I want to…" goals (LOOM.GOALS) and the
   advanced jam (LOOM.JAM). Pure data. Each step's `act` is what tools/capture.mjs presses on JIANT FM V10.9.07's own
   firmware (its browser build, run headless); the screen after those presses is assets/screens/<walk>-<step>.png.
   Acts: "tap SEQ", "down GLO" / "up GLO" (held), "hold PLAY 900", "turn SELECT 3" (encoder: SELECT ALGO PRESETS
   K1–K4; an optional third number is the ms between clicks, smaller = faster, and JIANT speeds up fast turns),
   "key w1" (white key 1–16 / black key b1–b11), "keys w1 w5", "chord w1 w3 w5", "kdown w5" / "kup w5", "wait 500".
   The tour and the advanced jam run on from one step to the next; each goal starts from a fresh power-on (plus its
   `setup`, which is pressed but not shown). */
"use strict";

(function () {
  const W = (...n) => n.map((x) => "w" + x);
  const BEAT = ["tap SEQ", "key b1", "keys w1 w5 w9 w13", "key b2", "keys w5 w13", "key b4", "keys w3 w7 w11 w15"];

  /* ---------- first jam: t (what to do), hl (lit controls), ctx (what the keys mean), act ---------- */
  LOOM.TOUR = [
    { title: "Look around", goal: "Switch on, pick a track, hear it.", items: [
      { t: "Switch the FM-1 on. JIANT FM draws its signature, then opens HOME: one creature for each track, and the header shows track 1's sound, DRUM ACOUSTIC.", hl: [], ctx: "drumplay", act: [] },
      { t: "Turn ALGORITHM one click right. The circle in the header says 2 and the sound is ANALOG PLUCK: track 2.", hl: ["algorithm"], ctx: "notes", act: ["turn ALGO 1"] },
      { t: "Play a few keys. Hold three together for a chord: the header names it (C). On HOME the keys play the selected track.", hl: ["w5", "w7", "w9"], ctx: "notes", act: ["chord w5 w7 w9"] },
      { t: "Turn PRESETS two clicks and play: GLASS KEYS, another ANALOG sound. The header shows each sound's name.", hl: ["presets"], ctx: "notes", act: ["turn PRESETS 2", "key w5"] },
      { t: "Turn PRESETS back two clicks to ANALOG PLUCK (the tour's bass) and turn KNOB 1. On HOME the four knobs are the engine's four most useful controls; on ANALOG, KNOB 1 is the filter's cutoff.", hl: ["presets", "k1"], ctx: "notes", act: ["turn PRESETS -2", "turn K1 6", "key w1"] }] },

    { title: "A beat", goal: "Kick, snare and hats on track 1.", items: [
      { t: "Turn ALGORITHM back to T1 and press SEQ. On a drum track SEQ › STEP is a grid: a row for each drum, 16 steps across.", hl: ["algorithm", "seq"], ctx: "grid", act: ["turn ALGO -1", "tap SEQ"] },
      { t: "Press black key 1 (BD, the kick), then white keys 1, 5, 9 and 13.", hl: ["b1", ...W(1, 5, 9, 13)], ctx: "grid", act: ["key b1", "keys w1 w5 w9 w13"] },
      { t: "Press black key 2 (SD, the snare), then white keys 5 and 13.", hl: ["b2", "w5", "w13"], ctx: "grid", act: ["key b2", "keys w5 w13"] },
      { t: "Press black key 4 (CH, the closed hat), then white keys 3, 7, 11 and 15.", hl: ["b4", ...W(3, 7, 11, 15)], ctx: "grid", act: ["key b4", "keys w3 w7 w11 w15"] },
      { t: "Press PLAY. A small mark walks along the top of the grid. Tap white keys while it plays to add or take away hits.", hl: ["play"], ctx: "grid", act: ["tap PLAY", "wait 700"] }] },

    { title: "A bass line", goal: "Write four notes on track 2, one step at a time.", items: [
      { t: "Press PLAY to stop, then turn ALGORITHM to T2. On a synth track SEQ › STEP is a piano roll.", hl: ["play", "algorithm"], ctx: "notes", act: ["tap PLAY", "turn ALGO 1"] },
      { t: "Press REC. The screen says KEYS WRITE STEPS: each note you play goes into the step under the cursor, and the cursor moves on.", hl: ["rec"], ctx: "notes", act: ["tap REC"] },
      { t: "Play F3 (white key 1). Turn PRESETS two clicks to skip two steps, and play F3 again.", hl: ["w1", "presets"], ctx: "notes", act: ["key w1", "turn PRESETS 2 300", "key w1"] },
      { t: "Turn PRESETS one click and play the F an octave up (white key 8). Skip two more and play C4 (white key 5).", hl: ["presets", "w8", "w5"], ctx: "notes", act: ["turn PRESETS 1 300", "key w8", "turn PRESETS 2 300", "key w5"] },
      { t: "Press REC to stop writing, then PLAY. Drums and bass play together.", hl: ["rec", "play"], ctx: "notes", act: ["tap REC", "tap PLAY", "wait 600"] }] },

    { title: "Shape the bass", goal: "Make the bass brighter and squelchier.", items: [
      { t: "Press EDIT: SOUND › OSC, ANALOG's oscillator (WAVE, DETUNE, MIX, INT).", hl: ["edit"], ctx: "notes", act: ["tap EDIT"] },
      { t: "Press EDIT again: TONE › FILTER. Turn KNOB 2 (CUT) up and the bass opens up and gets brighter.", hl: ["edit", "k2"], ctx: "notes", act: ["tap EDIT", "turn K2 8 20"] },
      { t: "Turn KNOB 3 (RES) up: a ringing peak at the cutoff, the classic squelch.", hl: ["k3"], ctx: "notes", act: ["turn K3 12 40"] }] },

    { title: "Space", goal: "Send the bass to the echo and the drums to the reverb.", items: [
      { t: "Press FX: TRACK › SENDS. Turn KNOB 2 (DLY) up: track 2 now goes into the shared delay.", hl: ["fx", "k2"], ctx: "notes", act: ["tap FX", "turn K2 12 40"] },
      { t: "Turn ALGORITHM to T1 and turn KNOB 3 (REV) up a little: the drums get a room around them.", hl: ["algorithm", "k3"], ctx: "drumplay", act: ["turn ALGO -1", "turn K3 10 40"] }] },

    { title: "Play it live", goal: "Effects and mutes you play with your hands.", items: [
      { t: "Hold FX: its map shows what each key does while FX is held. Hold white key 2 (RPT 1/16): the music repeats a sixteenth.", hl: ["fx", "w2"], ctx: "fx", act: ["down FX", "kdown w2", "wait 300"] },
      { t: "Let go of both: everything carries on, in time. Now hold GLO and press black key 1: T1 is muted.", hl: ["glo", "b1"], ctx: "glo", act: ["kup w2", "up FX", "down GLO", "key b1"] },
      { t: "Still holding GLO, press black key 1 again to bring the drums back, then let go of GLO.", hl: ["glo", "b1"], ctx: "glo", act: ["key b1", "up GLO", "wait 200"] }] },

    { title: "Keep it", goal: "Save the loop as part A and make it a song.", items: [
      { t: "Press PLAY to stop. Press SAVE (it opens on PROJECTS) and turn SELECT one click left: PART SLOTS.", hl: ["play", "save", "select"], ctx: "notes", act: ["tap PLAY", "tap SAVE", "turn SELECT -1"] },
      { t: "Turn KNOB 4 until its card says OCT+, then press OCT+: the NAME screen, where the keys type a name.", hl: ["k4", "octup"], ctx: "notes", act: ["turn K4 3", "tap OCT+"] },
      { t: "Press OCT+ again to keep the name. The screen says SAVED, and part A holds your loop.", hl: ["octup"], ctx: "notes", act: ["tap OCT+", "wait 300"] },
      { t: "Hold SAVE and press white key 16 (G5): HOME › SONG › ARRANGE. Press OCT+ to add a row: part A for 4 bars. Press PLAY to hear the song.", hl: ["save", "w16", "octup"], ctx: "save", act: ["down SAVE", "key w16", "up SAVE", "tap OCT+"] }] }
  ];

  /* ---------- the coach: do, hl, ctx, see (what you'll notice), why, act ---------- */
  LOOM.GOALS = [
    { id: "sound", cat: "First steps", lvl: "novice", title: "Hear a sound and pick one I like", basics: "b-wave", steps: [
      { do: "Switch the FM-1 on (in the live emulator, press Switch on). JIANT FM opens on HOME.", hl: [], ctx: "drumplay", act: [], see: "Six creatures, one for each track, and in the header a 1 in a circle, the tempo 120 and DRUM ACOUSTIC.", why: "A track is one instrument. JIANT FM has six; with the default TRACKS 4 you reach T1–T4." },
      { do: "Turn ALGORITHM one click right.", hl: ["algorithm"], ctx: "notes", act: ["turn ALGO 1"], see: "A 2 in the circle and ANALOG PLUCK: track 2 and its sound.", why: "ALGORITHM picks the track on every page." },
      { do: "Play some keys.", hl: ["w5", "w7", "w9"], ctx: "notes", act: ["chord w5 w7 w9"], see: "You hear track 2. Hold three keys together for a chord.", why: "On HOME, EDIT and most pages the keys play the selected track." },
      { do: "Turn PRESETS one click at a time, playing a key after each.", hl: ["presets"], ctx: "notes", act: ["turn PRESETS 1", "key w5"], see: "A new name in the header with each click.", why: "A preset is a saved sound. PRESETS goes through every factory sound of the track's engine, then your own." },
      { do: "Stop on one you like. Nothing else to press.", hl: [], ctx: "notes", act: ["turn PRESETS 1", "key w7"], see: "The sound stays on track 2.", why: "JIANT FM keeps your work by itself; SAVE puts it into a part you can call back." }] },

    { id: "beat", cat: "First steps", lvl: "novice", title: "Make a drum beat", basics: "b-rhythm", steps: [
      { do: "On HOME, with track 1 picked (a 1 in the header), press SEQ.", hl: ["seq"], ctx: "grid", act: ["tap SEQ"], see: "A grid: eight rows (BD, SD, CP, CH, OH, TM, RS, CB) and 16 steps across.", why: "T1 is DRUM-X, the drum engine. On its STEP page the white keys are steps and the black keys pick the drum." },
      { do: "Press black key 1, then white keys 1, 5, 9 and 13.", hl: ["b1", ...W(1, 5, 9, 13)], ctx: "grid", act: ["key b1", "keys w1 w5 w9 w13"], see: "Four dots on the BD row, one on every beat.", why: "A kick on every beat is the four on the floor of house and techno." },
      { do: "Press black key 2, then white keys 5 and 13.", hl: ["b2", "w5", "w13"], ctx: "grid", act: ["key b2", "keys w5 w13"], see: "The SD (snare) row gets two dots.", why: "A snare on beats 2 and 4 is the backbeat of pop, rock and hip-hop." },
      { do: "Press black key 4, then white keys 3, 7, 11 and 15.", hl: ["b4", ...W(3, 7, 11, 15)], ctx: "grid", act: ["key b4", "keys w3 w7 w11 w15"], see: "Hats on the CH row, between the beats.", why: "Offbeat hats make it move. Every drum keeps its own row." },
      { do: "Press PLAY. Press it again to stop.", hl: ["play"], ctx: "grid", act: ["tap PLAY", "wait 700"], see: "A triangle in the header and a mark walking above the grid.", why: "The pattern loops until you stop it. Tap white keys while it plays to add or take away hits." }] },

    { id: "tempo", cat: "First steps", lvl: "novice", title: "Make it faster or slower", basics: "b-rhythm", steps: [
      { do: "Hold GLO and turn SELECT a few clicks right.", hl: ["glo", "select"], ctx: "glo", act: ["down GLO", "turn SELECT 8"], see: "The tempo in the header climbs from 120 to 128. While GLO is held, the screen shows its map.", why: "GLO held + SELECT is the tempo, from any page." },
      { do: "Let go of GLO.", hl: ["glo"], ctx: "notes", act: ["up GLO"], see: "You're back where you were, at the new tempo.", why: "Roughly: 70–90 hip-hop, 120–128 house, 130–140 techno, 170+ drum & bass." },
      { do: "Or press GLO and turn KNOB 4 (BPM) on the MIXER page.", hl: ["glo", "k4"], ctx: "notes", act: ["tap GLO", "turn K4 -4"], see: "MIXER, with BPM on the fourth card.", why: "The same tempo. A tap of OCT+ here turns KNOB 4 into the master DJ FILTER." }] },

    { id: "lost", cat: "First steps", lvl: "novice", title: "Find my way when I'm lost", basics: "", steps: [
      { do: "Press FX and look at the top and bottom of the screen.", hl: ["fx"], ctx: "notes", act: ["tap FX"], see: "Tabs along the top (TRACK, BUSES, DELAY…), the page's name at the bottom and 1/21: page 1 of 21.", why: "Each button opens a section. Its pages are one chain, in groups; the lit tab is the group." },
      { do: "Turn SELECT one click right.", hl: ["select"], ctx: "notes", act: ["turn SELECT 1"], see: "The next page, DIST, and 2/21.", why: "SELECT walks the section's pages, one a click, and stops at the first and last." },
      { do: "Press FX again.", hl: ["fx"], ctx: "notes", act: ["tap FX"], see: "BUSES: a tap of the button jumps to the next group.", why: "Tap to jump a group, SELECT to step a page." },
      { do: "Hold GLO.", hl: ["glo"], ctx: "glo", act: ["down GLO", "wait 700"], see: "GLO's map: what each key does while GLO is held.", why: "Every button that has a layer shows its map while held." },
      { do: "Let go. Something stuck or too loud? Hold PLAY for a moment: PANIC.", hl: ["play"], ctx: "notes", act: ["up GLO", "hold PLAY 900"], see: "The transport stops and every sound ends at once.", why: "Hold GLO and press white key 9 (G4) to UNDO the last big change, such as a generated song; press it again to redo." }] },

    { id: "bass", cat: "Make music", lvl: "novice", title: "Add a bass line", basics: "b-keys", steps: [
      { do: "Turn ALGORITHM to T2 and press SEQ.", hl: ["algorithm", "seq"], ctx: "notes", act: ["turn ALGO 1", "tap SEQ"], see: "A piano roll: low notes at the bottom, steps across, the cursor on step 1.", why: "A synth track's STEP page shows notes by pitch." },
      { do: "Press REC.", hl: ["rec"], ctx: "notes", act: ["tap REC"], see: "KEYS WRITE STEPS, and a red dot in the header.", why: "Recording while stopped on STEP writes steps one at a time." },
      { do: "Play F3 (white key 1), turn PRESETS two clicks, play F3 again.", hl: ["w1", "presets"], ctx: "notes", act: ["key w1", "turn PRESETS 2 300", "key w1"], see: "Two notes on the roll, with gaps where you skipped.", why: "A key writes the step and moves the cursor on. PRESETS moves the cursor without writing." },
      { do: "Turn PRESETS one click, play white key 8; two more, play white key 5.", hl: ["presets", "w8", "w5"], ctx: "notes", act: ["turn PRESETS 1 300", "key w8", "turn PRESETS 2 300", "key w5"], see: "Four notes: F, F, the F an octave up, C.", why: "Hold a key and turn KNOB 1 to make that note last several steps." },
      { do: "Press REC, then PLAY.", hl: ["rec", "play"], ctx: "notes", act: ["tap REC", "tap PLAY", "wait 600"], see: "The red dot goes, the triangle appears and the line plays.", why: "REC tapped again disarms; nothing else is written." }] },

    { id: "record", cat: "Make music", lvl: "core", title: "Record what I play, live", basics: "b-rhythm", setup: BEAT.concat(["tap HOME"]), steps: [
      { do: "Turn ALGORITHM to T2 and press REC.", hl: ["algorithm", "rec"], ctx: "notes", act: ["turn ALGO 1", "tap REC"], see: "A red dot in the header: track 2 is armed. Stopped, nothing starts yet.", why: "Anywhere but STEP while stopped, REC arms live recording." },
      { do: "Press PLAY.", hl: ["play"], ctx: "notes", act: ["tap PLAY", "wait 400"], see: "COUNT-IN, 1 BAR: 4, 3, 2, 1.", why: "A bar of clicks to get ready. MENU › AUDIO sets the COUNT-IN (OFF, 1 BAR, 2 BARS) and the CLICK." },
      { do: "When the drums start, play a few notes in time.", hl: ["w1", "w5", "w8"], ctx: "notes", act: ["wait 1800", "key w1", "wait 250", "key w5", "wait 250", "key w8", "wait 300"], see: "The music plays and your notes are written as you go.", why: "Notes land on the nearest step (REC GRID 100 %), with the length and velocity you played. Knob moves are recorded as automation." },
      { do: "Press REC to stop recording, then SEQ to see what you played.", hl: ["rec", "seq"], ctx: "notes", act: ["tap REC", "tap SEQ"], see: "Your notes on the piano roll, still playing.", why: "Hold REC alone for a moment and let go to UNDO a take; again to redo." }] },

    { id: "gen", cat: "Make music", lvl: "novice", title: "Let it write a song for me", basics: "", steps: [
      { do: "Hold HOME and turn SELECT one click right, then let go.", hl: ["home", "select"], ctx: "notes", act: ["down HOME", "turn SELECT 1", "up HOME"], see: "GENERATOR 1: GENRE EXPLORE, SEED, ENERGY, FORM, and READY · OCT+ NEW.", why: "The generator writes a whole piece: engines, sounds, parts, scale, tempo and effects." },
      { do: "Press OCT+.", hl: ["octup"], ctx: "notes", act: ["tap OCT+", "wait 500"], see: "A new seed and tempo, the parts drawn as rows, and DRAFT · SAVE KEEPS · OCT+ NEW.", why: "It's a draft until you save it." },
      { do: "Press PLAY.", hl: ["play"], ctx: "notes", act: ["tap PLAY", "wait 800"], see: "The song plays through its parts.", why: "KNOB 1 picks a GENRE first if you want one: RANDOM or one of 29 styles." },
      { do: "Not your thing? Press OCT+ again.", hl: ["octup"], ctx: "notes", act: ["tap OCT+", "wait 600"], see: "A new seed, a new tempo and a new piece. While it plays, the new one comes in on the next bar.", why: "To go back to what was there before, hold GLO and press white key 9 (G4): UNDO." }] },

    { id: "euclid", cat: "Make music", lvl: "core", title: "Make an even, rolling rhythm", basics: "b-rhythm", steps: [
      { do: "On T1, press SEQ and turn SELECT five clicks right.", hl: ["seq", "select"], ctx: "grid", act: ["tap SEQ", "turn SELECT 5"], see: "EUCLID: DENSITY, STEPS, ROTATE, LANE ALL.", why: "A euclidean rhythm spreads some hits as evenly as possible over some steps." },
      { do: "Turn KNOB 4 one click (LANE BD), then KNOB 1 to 4.", hl: ["k4", "k1"], ctx: "grid", act: ["turn K4 1", "turn K1 4"], see: "HITS 4 on the kick: four dots round the circle.", why: "4 hits over 16 steps is the four on the floor." },
      { do: "Turn KNOB 4 three clicks (LANE CH), KNOB 1 to 7 and KNOB 3 (ROTATE) one click.", hl: ["k4", "k1", "k3"], ctx: "grid", act: ["turn K4 3", "turn K1 7", "turn K3 1"], see: "Seven hat hits, shifted a step.", why: "7 over 16 is a lopsided, rolling pattern found in music all over the world." },
      { do: "Turn SELECT back to STEP and press PLAY.", hl: ["select", "play"], ctx: "grid", act: ["turn SELECT -5", "tap PLAY", "wait 500"], see: "The kick and hat rows filled in on the grid.", why: "EUCLID writes real steps; edit them by hand afterwards." }] },

    { id: "scale", cat: "Make music", lvl: "core", title: "Stay in key", basics: "b-scale", steps: [
      { do: "Turn ALGORITHM to T2 and press SCL.", hl: ["algorithm", "sel"], ctx: "notes", act: ["turn ALGO 1", "tap SCL"], see: "KEY: ROOT C, SCALE CHR (chromatic), the scale drawn as a keyboard.", why: "The key is the set of notes a piece uses." },
      { do: "Turn KNOB 2 two clicks.", hl: ["k2"], ctx: "notes", act: ["turn K2 2"], see: "C MINOR: seven notes lit.", why: "Minor sounds darker than major. KNOB 1 moves the root." },
      { do: "Turn KNOB 3 (QUANT) one click.", hl: ["k3"], ctx: "notes", act: ["turn K3 1"], see: "QUANT SNAP.", why: "Keys snap to the scale. WHITE puts the scale on the white keys; SEQ snaps the sequencer's notes too. The key is global: every melodic track follows it." }] },

    { id: "chords", cat: "Make music", lvl: "core", title: "Play chords with one finger", basics: "b-scale", steps: [
      { do: "Turn ALGORITHM to T2, press SCL twice.", hl: ["algorithm", "sel"], ctx: "notes", act: ["turn ALGO 1", "tap SCL", "turn K2 2", "tap SCL"], see: "CHORD OFF.", why: "SCL's second group is CHORD. (Step 1 also set the scale to MINOR on KEY.)" },
      { do: "Turn KNOB 1 two clicks.", hl: ["k1"], ctx: "notes", act: ["turn K1 2"], see: "7TH, and C MIN7 drawn on the keyboard.", why: "The chord follows the scale: on C in C minor, a minor seventh." },
      { do: "Play one key.", hl: ["w5"], ctx: "notes", act: ["kdown w5", "wait 200"], see: "Four notes from one finger.", why: "KNOB 2 VOICING spreads the notes, KNOB 3 STRUM plays them one after another." }] },

    { id: "arp", cat: "Make music", lvl: "core", title: "Make held notes ripple (arpeggio)", basics: "b-keys", steps: [
      { do: "Turn ALGORITHM to T2 and press ARP.", hl: ["algorithm", "arp"], ctx: "notes", act: ["turn ALGO 1", "tap ARP"], see: "ARP OFF.", why: "An arpeggiator plays the notes you hold one at a time." },
      { do: "Turn KNOB 1 (MODE) two clicks.", hl: ["k1"], ctx: "notes", act: ["turn K1 2"], see: "MODE DN, its rhythm drawn as a row.", why: "MODE is the order: up, down and 24 more." },
      { do: "Hold a chord.", hl: ["w1", "w3", "w5"], ctx: "notes", act: ["kdown w1", "kdown w3", "kdown w5", "wait 600"], see: "The notes come one by one.", why: "HITS in STEPS make the rhythm euclidean; OCT spreads it over octaves." }] },

    { id: "brightness", cat: "Shape the sound", lvl: "novice", title: "Make a sound brighter or darker", basics: "b-filter", steps: [
      { do: "Turn ALGORITHM to T2 and press EDIT twice.", hl: ["algorithm", "edit"], ctx: "notes", act: ["turn ALGO 1", "tap EDIT", "tap EDIT"], see: "TONE › FILTER: TYPE LP, CUT-HZ, RES and the filter's curve.", why: "Every engine has this filter. LP lets lows through." },
      { do: "Turn KNOB 2 (CUT) right while you play.", hl: ["k2", "w5"], ctx: "notes", act: ["turn K2 10 20", "key w5"], see: "The curve's corner moves right.", why: "Higher cutoff: brighter. Lower: darker, muffled." },
      { do: "Turn KNOB 3 (RES) up.", hl: ["k3"], ctx: "notes", act: ["turn K3 15 40"], see: "A peak at the corner.", why: "Resonance rings at the cutoff: the squelch of acid lines." }] },

    { id: "envelope", cat: "Shape the sound", lvl: "core", title: "Make notes fade in or ring out", basics: "b-env", steps: [
      { do: "Turn ALGORITHM to T2 and press ENV.", hl: ["algorithm", "env"], ctx: "notes", act: ["turn ALGO 1", "tap ENV"], see: "ATK-MS, DEC-MS, SUS, REL-MS and the envelope's shape.", why: "The envelope is how loud a note is over time." },
      { do: "Turn KNOB 1 (ATK) right.", hl: ["k1"], ctx: "notes", act: ["turn K1 12 8"], see: "The rise at the start gets longer.", why: "A slow attack fades notes in, like a bowed string or a pad." },
      { do: "Turn KNOB 4 (REL) right.", hl: ["k4"], ctx: "notes", act: ["turn K4 10 15"], see: "The tail at the end gets longer.", why: "A long release lets notes ring on after you let go." }] },

    { id: "wobble", cat: "Shape the sound", lvl: "core", title: "Make it wobble (LFO)", basics: "b-filter", steps: [
      { do: "Turn ALGORITHM to T2 and press LFO.", hl: ["algorithm", "lfo"], ctx: "notes", act: ["turn ALGO 1", "tap LFO"], see: "LFO: RATE-HZ, WAVE SIN, MODE TRIG and the wave.", why: "An LFO is a slow wave that moves something for you." },
      { do: "Turn SELECT two clicks right.", hl: ["select"], ctx: "notes", act: ["turn SELECT 2"], see: "LFO DEST: PITCH, FILTER, SHAPE, AMP.", why: "Where the wave goes." },
      { do: "Turn KNOB 2 (FILTER) up and play.", hl: ["k2", "w5"], ctx: "notes", act: ["turn K2 12 40", "kdown w5", "wait 400"], see: "The tone sweeps up and down by itself.", why: "LFO on the filter is the wobble. On PITCH it's vibrato, on AMP tremolo." }] },

    { id: "space", cat: "Shape the sound", lvl: "core", title: "Add echo and reverb", basics: "fx-words", steps: [
      { do: "Turn ALGORITHM to T2 and press FX.", hl: ["algorithm", "fx"], ctx: "notes", act: ["turn ALGO 1", "tap FX"], see: "TRACK › SENDS: CHORUS, DLY, REV, DIST.", why: "The delay and reverb are shared; each track sends some of itself to them." },
      { do: "Turn KNOB 2 (DLY) and KNOB 3 (REV) up.", hl: ["k2", "k3"], ctx: "notes", act: ["turn K2 14 35", "turn K3 14 35"], see: "The sliders rise.", why: "More send, more echo or room on this track only." },
      { do: "Press FX twice for DELAY.", hl: ["fx"], ctx: "notes", act: ["tap FX", "tap FX"], see: "DLY: TIME, FEEDBK, TONE, MIX.", why: "FEEDBK is how many repeats. REVERB is the next group." }] },

    { id: "engine", cat: "Shape the sound", lvl: "core", title: "Try a different kind of synth", basics: "b-wave", steps: [
      { do: "Turn ALGORITHM to T2 and press EDIT.", hl: ["algorithm", "edit"], ctx: "notes", act: ["turn ALGO 1", "tap EDIT"], see: "ANALOG's first page, OSC.", why: "An engine is a way of making sound. JIANT FM has 13." },
      { do: "Hold EDIT and turn PRESETS one click.", hl: ["edit", "presets"], ctx: "notes", act: ["down EDIT", "turn PRESETS 1"], see: "PHASE GLASS PAD: the first sound of the next engine.", why: "EDIT held + PRESETS jumps engine to engine instead of preset to preset." },
      { do: "Let go and play.", hl: ["edit", "w5"], ctx: "notes", act: ["up EDIT", "key w5"], see: "PHASE's first page, WAVES: WAVE, WAVE2, BRIGHT, ENV, with its own creature.", why: "Each engine has its own first page; FILTER and the rest stay the same." }] },

    { id: "dice", cat: "Shape the sound", lvl: "core", title: "Roll a new variation of my sound", basics: "", steps: [
      { do: "Turn ALGORITHM to T2, hold EDIT and turn SELECT one click.", hl: ["algorithm", "edit", "select"], ctx: "notes", act: ["turn ALGO 1", "down EDIT", "turn SELECT 1"], see: "DICE: BEFORE and NOW, KEEP DICED SOUND?, and the rolled sound's name in the header.", why: "The sound dice rolls a variation of the sound, in its own engine." },
      { do: "Let go and play to compare.", hl: ["edit", "w5"], ctx: "notes", act: ["up EDIT", "key w5"], see: "The question waits.", why: "Turn SELECT with EDIT held again for another roll." },
      { do: "Press OCT+ to keep it (OCT− brings the old sound back).", hl: ["octup"], ctx: "notes", act: ["tap OCT+"], see: "SOUND DICED.", why: "Nothing is lost until you say OK." }] },

    { id: "punch", cat: "Perform", lvl: "core", title: "Play effects with my fingers", basics: "fx-words", setup: BEAT.concat(["tap PLAY"]), steps: [
      { do: "While the beat plays, hold FX.", hl: ["fx"], ctx: "fx", act: ["down FX", "wait 700"], see: "FX's map: RPT, REVERSE, FREEZE and more on the keys.", why: "Punch-in effects act while a key is held and stop when you let go." },
      { do: "Still holding FX, hold white key 4.", hl: ["fx", "w4"], ctx: "fx", act: ["kdown w4", "wait 300"], see: "REVERSE.", why: "Everything plays backwards while held." },
      { do: "Let go of both.", hl: [], ctx: "grid", act: ["kup w4", "up FX", "wait 200"], see: "Back on the beat, in time.", why: "The music carries on underneath; you land where you would have been." }] },

    { id: "mute", cat: "Perform", lvl: "novice", title: "Mute and solo tracks", basics: "", setup: BEAT.concat(["tap PLAY"]), steps: [
      { do: "Hold GLO.", hl: ["glo"], ctx: "glo", act: ["down GLO", "wait 700"], see: "GLO's map: MUTE T1–T6 on the black keys, SOLO on the white.", why: "Mutes are how live sets are built." },
      { do: "Still holding GLO, press black key 1.", hl: ["glo", "b1"], ctx: "glo", act: ["key b1"], see: "T1 MUTED.", why: "A mute stays until you press it again. White keys 1–6 solo while held." },
      { do: "Press black key 1 again and let go of GLO.", hl: ["glo", "b1"], ctx: "glo", act: ["key b1", "up GLO"], see: "The drums are back.", why: "Black keys 7–10 mute only the kick, snare, hat or percussion." }] },

    { id: "livefx", cat: "Perform", lvl: "core", title: "Twist the sequence live", basics: "b-rhythm", setup: BEAT.concat(["tap PLAY"]), steps: [
      { do: "On SEQ, turn SELECT to STEP FX.", hl: ["select"], ctx: "live", act: ["turn SELECT 8"], see: "STEP FX: ACTION, LENGTH, COND, VALUE.", why: "On this page the black keys change how the sequencer walks." },
      { do: "Hold black key 4.", hl: ["b4"], ctx: "live", act: ["kdown b4", "wait 400"], see: "The track plays backwards.", why: "1 x2, 2 x3/2, 3 x2/3, 4 REVERSE, 5 PING-PONG, 6 RANDOM, 7 THIN." },
      { do: "Let go.", hl: [], ctx: "live", act: ["kup b4", "wait 300"], see: "Back in phase.", why: "It lands where it would have been had you touched nothing. None of it is saved." }] },

    { id: "save", cat: "Make a song", lvl: "novice", title: "Save my loop", basics: "", setup: BEAT, steps: [
      { do: "Press SAVE, then turn SELECT one click left.", hl: ["save", "select"], ctx: "notes", act: ["tap SAVE", "turn SELECT -1"], see: "PART SLOTS: parts A–D, all EMPTY.", why: "A part is a snapshot of all six tracks' music." },
      { do: "Turn KNOB 4 until it says OCT+, and press OCT+.", hl: ["k4", "octup"], ctx: "notes", act: ["turn K4 3", "tap OCT+"], see: "NAME: the keys type letters.", why: "Keep the name offered or type one." },
      { do: "Press OCT+ again.", hl: ["octup"], ctx: "notes", act: ["tap OCT+", "wait 300"], see: "SAVED, and part A no longer EMPTY.", why: "Playing, SAVE held + white keys 5–8 store A–D at once." }] },

    { id: "song", cat: "Make a song", lvl: "core", title: "Chain parts into a song", basics: "", setup: BEAT.concat(["down SAVE", "key w5", "up SAVE", "key b2", "keys w5 w13", "down SAVE", "key w6", "up SAVE"]), steps: [
      { do: "With parts A and B saved, hold SAVE.", hl: ["save"], ctx: "save", act: ["down SAVE", "wait 700"], see: "SAVE's map: PLAY A–D, SAVE A–D, NAME, ARRANGE.", why: "Here A is the beat and B the beat without the snare." },
      { do: "Press white key 16 (ARRANGE), let go, press OCT+.", hl: ["w16", "octup"], ctx: "save", act: ["key w16", "up SAVE", "tap OCT+"], see: "ROW 1/1: part A for 4 bars.", why: "A song is rows: each plays a part for some bars." },
      { do: "Press OCT+ again and turn KNOB 2 to B.", hl: ["octup", "k2"], ctx: "notes", act: ["tap OCT+", "turn K2 1"], see: "OCT+ copied the row; now ROW 2/2 plays part B.", why: "KNOB 3 sets each row's bars, KNOB 1 picks the row." },
      { do: "Press PLAY.", hl: ["play"], ctx: "notes", act: ["tap PLAY", "wait 600"], see: "The rows play in order.", why: "Make music, save it into a part, chain parts in ARRANGE." }] }
  ];

  /* ---------- the advanced jam: t, hl, ctx, p (plain words), d (deeper), act ---------- */
  LOOM.JAM = [
    { title: "Set the stage", goal: "A techno tempo, in A minor.", items: [
      { t: "Hold GLO and turn SELECT right to 126, then let go.", hl: ["glo", "select"], ctx: "glo", act: ["down GLO", "turn SELECT 6", "up GLO"],
        p: "126 beats a minute: steady and driving, a little slower than a heartbeat after a run.",
        d: "GLO held + SELECT sets GLOBAL's BPM from any page; GLO › SETUP › GLOBAL has SWING and the clock source too." },
      { t: "Press SCL. Turn KNOB 1 (ROOT) to A, KNOB 2 (SCALE) to MIN and KNOB 3 (QUANT) one click to SNAP.", hl: ["sel", "k1", "k2", "k3"], ctx: "notes", act: ["tap SCL", "turn K1 9", "turn K2 2", "turn K3 1"],
        p: "We pick seven notes that sound good together, A minor, and make the keys stay on them.",
        d: "ROOT, SCALE and QUANT are global: every melodic track follows them. SNAP pulls played notes into the scale; the generated melody later takes its pitches from it." }] },

    { title: "Euclidean drums", goal: "T1's kick, hats and snare from the EUCLID page.", items: [
      { t: "Press SEQ and turn SELECT to EUCLID. Turn KNOB 4 to LANE BD and KNOB 1 to 4 hits.", hl: ["seq", "select", "k4", "k1"], ctx: "grid", act: ["tap SEQ", "turn SELECT 5", "turn K4 1", "turn K1 4"],
        p: "Four kicks spread evenly over the bar: the steady thump.",
        d: "E(4,16) is four on the floor. EUCLID writes the result into the lane's real steps, so you can still edit them on STEP." },
      { t: "Turn KNOB 4 to LANE CH, KNOB 1 to 7 and KNOB 3 (ROTATE) to 1.", hl: ["k4", "k1", "k3"], ctx: "grid", act: ["turn K4 3", "turn K1 7", "turn K3 1"],
        p: "Seven hats over sixteen steps can't be even, so they bunch up and roll.",
        d: "E(7,16) is a common West African bell pattern; rotating by one moves it off the downbeat so it pushes against the kick." },
      { t: "Turn KNOB 4 to LANE SD and KNOB 1 to 2.", hl: ["k4", "k1"], ctx: "grid", act: ["turn K4 -2", "turn K1 2"],
        p: "Two snares, on the two and the four.",
        d: "The snare lane starts with ROTATE 4, so E(2,16) lands on steps 5 and 13, the backbeat, with no rotating by hand." },
      { t: "Turn SELECT one click to MODES and turn KNOB 2 (GHOST) and KNOB 3 (RATCHET) to 3. Press PLAY.", hl: ["select", "k2", "k3", "play"], ctx: "grid", act: ["turn SELECT 1", "turn K2 3", "turn K3 3", "tap PLAY", "wait 600"],
        p: "Little quiet extra hits and quick rolls appear between the main ones.",
        d: "MODES adds generated ACCENT, GHOST and RATCHET layers on top of the euclidean lanes; VARY changes them from bar to bar." }] },

    { title: "FM bass", goal: "A held, sliding bass on T4, written by step.", items: [
      { t: "Press PLAY to stop. Turn ALGORITHM to T4 (FM BASS) and turn SELECT left to STEP.", hl: ["play", "algorithm", "select"], ctx: "notes", act: ["tap PLAY", "turn ALGO 3", "turn SELECT -9"],
        p: "Track 4 is an FM synth: it makes metallic, punchy sounds by letting waves bend each other.",
        d: "FM6 is a six-operator engine on Dexed's msfa code, with 32 algorithms; FM BASS is one of its 15 factory sounds." },
      { t: "Press REC. Play A3 (white key 3), skip a step with PRESETS, play A3, then A4 (white key 10).", hl: ["rec", "w3", "presets", "w10"], ctx: "notes", act: ["tap REC", "key w3", "turn PRESETS 1 300", "key w3", "key w10"],
        p: "The bass jumps between the low A and the A an octave up.",
        d: "Octave jumps on an FM bass are a techno staple; with QUANT SNAP a wrong key would still land in A minor." },
      { t: "Turn PRESETS one click. Hold C4 (white key 5) and turn KNOB 1 two clicks: it lasts three steps. Let go.", hl: ["presets", "w5", "k1"], ctx: "notes", act: ["turn PRESETS 1 300", "kdown w5", "turn K1 2", "kup w5"],
        p: "One long note to finish the phrase.",
        d: "While keys are held in step recording, KNOB 1 is the note's length in steps; it's written as a NOTE with TIEs after it." },
      { t: "Press REC to disarm, then PLAY.", hl: ["rec", "play"], ctx: "notes", act: ["tap REC", "tap PLAY", "wait 600"],
        p: "Drums and bass play together.",
        d: "To accent a step, put the cursor on it and turn KNOB 4 (VEL) past 127: ACC, then SLD (slide), then A+S." }] },

    { title: "A melody that writes itself", goal: "T3 plays a generated line that stays in key.", items: [
      { t: "Turn ALGORITHM to T3, then SELECT to EUCLID and KNOB 1 to 5 hits.", hl: ["algorithm", "select", "k1"], ctx: "notes", act: ["turn ALGO -1", "turn SELECT 5", "turn K1 5"],
        p: "Five notes spread over the bar, and the FM-1 picks which notes they are.",
        d: "On a melodic track EUCLID's ROLE is MELOD: the hits get pitches from MELODY's contour, within the key set on SCL." },
      { t: "Turn SELECT one click to MELODY and KNOB 1 (CONTOUR) one click to UP.", hl: ["select", "k1"], ctx: "notes", act: ["turn SELECT 1", "turn K1 1"],
        p: "The tune now climbs.",
        d: "CONTOUR shapes the line (WALK, UP, LEAP…), RANGE how far it reaches, MOTIF repeats a cell, VARY changes it each bar." },
      { t: "Press FX and turn KNOB 2 (DLY) and KNOB 3 (REV) up.", hl: ["fx", "k2", "k3"], ctx: "notes", act: ["tap FX", "turn K2 14 35", "turn K3 14 35"],
        p: "The melody gets an echo and a big room, so it floats over the beat.",
        d: "Sends go to the shared buses; FX › DELAY sets the time (synced) and FEEDBK, FX › REVERB has five models." }] },

    { title: "Movement", goal: "Let the melody's tone breathe on its own.", items: [
      { t: "Press LFO and turn SELECT two clicks to LFO DEST.", hl: ["lfo", "select"], ctx: "notes", act: ["tap LFO", "turn SELECT 2"],
        p: "We choose what the slow wave will move.",
        d: "Each track has its own LFO (six waves, TRIG or FREE) plus the MODULATION matrix's four slots." },
      { t: "Turn KNOB 2 (FILTER) up.", hl: ["k2"], ctx: "notes", act: ["turn K2 14 35", "wait 300"],
        p: "The melody now gets brighter and darker by itself, like waves.",
        d: "LFO → cutoff; set its RATE on the LFO page (back one click) slow for a breathing sweep, or in time for a pulse." }] },

    { title: "Play it live", goal: "Bend the sequence and the sound with your hands.", items: [
      { t: "Turn ALGORITHM to T1. Press SEQ and turn SELECT to STEP FX. Hold black key 1.", hl: ["algorithm", "seq", "select", "b1"], ctx: "live", act: ["turn ALGO -2", "tap SEQ", "turn SELECT -12", "turn SELECT 8", "kdown b1", "wait 400"],
        p: "The drums play twice as fast while you hold it, a sudden roll.",
        d: "Black keys 1–7 on STEP FX change how the sequencer walks the track (RATE x2, x3/2, x2/3, REVERSE, PING-PONG, RANDOM, THIN); let go and it's back in phase." },
      { t: "Let go. Hold FX and white key 1 (RPT 1/8).", hl: ["fx", "w1"], ctx: "fx", act: ["kup b1", "down FX", "kdown w1", "wait 400"],
        p: "The whole mix repeats a short slice: a stutter before a change.",
        d: "Punch-in effects work on the master; RPT is a beat repeat. KNOB 1 while FX is held is the DJ FILTER." },
      { t: "Let go of both. Hold GLO and press black key 9 (HAT) to mute only the hats.", hl: ["glo", "b9"], ctx: "glo", act: ["kup w1", "up FX", "down GLO", "key b9", "up GLO"],
        p: "Only the hats drop out; take them away and bring them back to build tension.",
        d: "GLO's black keys 7–10 mute DRUM-X's kick, snare, hat and percussion groups; 1–6 mute whole tracks." }] },

    { title: "Make it a song", goal: "Two parts and an arrangement.", items: [
      { t: "Hold SAVE and press white key 5 (SV A). Let go.", hl: ["save", "w5"], ctx: "save", act: ["down SAVE", "key w5", "up SAVE"],
        p: "The loop as it is now is kept as part A, without stopping.",
        d: "SAVE held + white 5–8 stores A–D live; white 1–4 plays them. The hat mute is saved with it." },
      { t: "Hold GLO, press black key 9 to bring the hats back and black key 4 to mute the bass, let go. Hold SAVE and press white key 6 (SV B).", hl: ["glo", "b9", "b4", "save", "w6"], ctx: "save", act: ["down GLO", "key b9", "key b4", "up GLO", "down SAVE", "key w6", "up SAVE"],
        p: "A second version: hats in, bass out. That's part B.",
        d: "Parts hold every track's sequences and mutes; sounds and effects belong to the project." },
      { t: "Hold SAVE, press white key 16 (ARRANGE), let go. Press OCT+ for a row of A. Press OCT+ again to copy the row, and turn KNOB 2 to B.", hl: ["save", "w16", "octup", "k2"], ctx: "notes", act: ["down SAVE", "key w16", "up SAVE", "tap OCT+", "tap OCT+", "turn K2 1"],
        p: "The song: four bars of A, then four of B.",
        d: "ARRANGE rows play a part for KNOB 3's bars; KNOB 4 adds a SCENE. HOME › SONG › JAM plays each track's sequences A–D live instead." }] }
  ];
})();
