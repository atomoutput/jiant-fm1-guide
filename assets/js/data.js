/* JIANT FM Field Guide — data.
   Every description is written for this guide, in our own words, from JIANT FM's V10.9.07 manual (docs/MANUAL.md)
   and its firmware source (GPL-3.0-only, Juan Ignacio Antonucci). See the Sources chapter for links. */
"use strict";

window.LOOM = window.LOOM || {};

/* hover explanations: after a page change the browser may report the still pointer as a fresh hover, so
   hovers are ignored for a moment after the page changes (taps and keyboard focus always work) */
(function () {
  let quietUntil = 0;
  LOOM.hoverQuiet = function () { quietUntil = Date.now() + 900; };
  LOOM.hoverOk = function () { return Date.now() > quietUntil; };
  window.addEventListener("hashchange", LOOM.hoverQuiet);
})();

LOOM.VERSION = "V10.9.07";

/* ---------- note helpers ---------- */
LOOM.NOTE_NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
LOOM.noteName = function (midi) {
  return LOOM.NOTE_NAMES[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
};
/* FM-1 keybed: 27 keys, index k = 0 (F3, MIDI 53) to 26 (G5, MIDI 79). */
LOOM.WHITE_K = [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19, 21, 23, 24, 26];
LOOM.BLACK_K = [1, 3, 5, 8, 10, 13, 15, 17, 20, 22, 25];
LOOM.BLACK_AFTER = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12, 14];
LOOM.KEY_BASE_MIDI = 53;
LOOM.keyNote = function (type, n) { return LOOM.noteName(LOOM.KEY_BASE_MIDI + (type === "w" ? LOOM.WHITE_K[n - 1] : LOOM.BLACK_K[n - 1])); };

/* ---------- the sections and their chains (V10.9.07, manual chapter 3) ----------
   Each chain is a list of groups; a group is [tab name, [pages]]. SELECT walks the pages and stops at the ends;
   a tap of the section button jumps to the next group's first page, round. */
LOOM.CHAINS = {
  home: [["ECOSYSTEM", ["ECOSYSTEM", "LIFE", "MACROS"]], ["BEING", ["BEING", "VISUAL"]], ["SONG", ["JAM", "TAKE", "ARRANGE"]],
    ["GENERATOR", ["GENERATOR 1", "GENERATOR 2", "GENERATOR 3", "GENERATOR 4"]]],
  edit: [["SOUND", ["(engine pages)", "LEVEL"]], ["TONE", ["FILTER"]], ["FOCUS", ["FOCUS"]], ["PLAY", ["MORE", "PLAY"]]],
  editAnalog: [["SOUND", ["OSC", "LEVEL"]], ["TONE", ["FILTER"]], ["FOCUS", ["FOCUS"]], ["PLAY", ["MORE", "PLAY"]]],
  editFm6: [["SOUND", ["ALGO", "PATCH", "LEVEL"]], ["TONE", ["FILTER"]], ["OPERATOR", ["OPERATOR", "OP ENV", "OPERATOR 2"]], ["PLAY", ["PLAY"]]],
  editDrum: [["KIT", ["KIT", "KIT 2", "LEVEL"]], ["SOUND", ["SOUND", "SOUND 2", "SOUND 3", "SOUND 4"]], ["TONE", ["CROSS MOD", "FILTER"]]],
  seq: [["STEP", ["STEP", "NOTE"]], ["PATTERN", ["LENGTH", "RHYTHM", "TRACK"]], ["EUCLID", ["EUCLID", "MODES / MELODY"]], ["PLAYHEADS", ["PLAYHEADS"]],
    ["STEP FX", ["STEP FX", "STEP FX 2"]], ["AUTO", ["AUTOMATION", "AUTO LIST"]], ["TRACK GEN", ["TRACK GEN"]],
    ["DRONE CLAY", ["DRONE CLAY", "CLAY MOD", "CLAY RHYTHM", "CLAY TIME"]]],
  fx: [["TRACK", ["SENDS", "DIST", "AUTO PAN", "OTT"]], ["BUSES", ["BUSES"]], ["DELAY", ["DLY", "DLY 2", "DLY 3"]], ["REVERB", ["REVERB", "REVERB 2", "GATE"]],
    ["CHORUS", ["CHORUS"]], ["SLICER", ["SLICER", "SL BUS", "SL BUS 2", "SL PITCH"]], ["PUNCH IN", ["PUNCH IN", "MACROS"]], ["MASTER", ["MASTER", "TAPE", "EQ"]]],
  glo: [["PADS", ["PADS"]], ["MIXER", ["MIXER", "SENDS"]], ["SETUP", ["GLOBAL", "SYSTEM", "KEY SPLIT", "KEY SPLIT 2"]], ["ENVELOPE", ["GLOBAL ENVELOPE"]]],
  env: [["ENV", ["ENV", "ENV DEST", "ENV 2"]]],
  lfo: [["MODULATION", ["MOD"]], ["LFO", ["LFO", "LFO 2", "LFO DEST"]], ["MOD SEQUENCE", ["MOD SEQ", "MOD SEQ 2"]]],
  sel: [["KEY", ["KEY"]], ["CHORD", ["CHORD"]], ["HARMONY", ["HARMONY"]]],
  arp: [["ARP", ["ARP", "MOD"]]],
  save: [["TOOLS", ["TOOLS"]], ["PROJECT", ["PART SLOTS", "PROJECTS"]], ["SOUND", ["USER", "PRESETS"]]]
};
/* a VOICE track's SEQ chain adds LYRIC STEP to AUTO (manual); every other chain above is as V10.9.07 shows it */
/* where each section opens at power-on (afterwards: the page you left) */
LOOM.OPENS = { home: "ECOSYSTEM", edit: "the engine's first page", seq: "STEP", fx: "SENDS", glo: "MIXER", env: "ENV", lfo: "LFO",
  sel: "KEY", arp: "ARP", save: "PROJECTS" };

/* ---------- every page and its four knobs (manual: "Every page and its four knobs") ---------- */
LOOM.PAGES = {
  ECOSYSTEM: { sec: "HOME", k: ["(the track's four HOME knobs)", "", "", ""], what: "The six tracks as creatures, one each. KNOB 1–4 are the selected track's four most useful engine controls." },
  LIFE: { sec: "HOME", k: ["FILTER", "TIMBRE", "STEREO", "FX"], what: "The tracks modulate each other, like an ecosystem: each knob is how much the others move that part of a track. 0 is off." },
  MACROS: { sec: "HOME", k: ["M1 CUT", "M2 REV", "M3 DLY", "M4 DIST"], what: "The four macros, each moving what you routed to it on FX › MACROS. HOME held + SELECT rolls DICE MACROS." },
  BEING: { sec: "HOME", k: ["(the track's HOME knobs)", "", "", ""], what: "The selected track's creature, large, moving with its sound." },
  VISUAL: { sec: "HOME", k: ["DENSITY", "WOBBLE", "PALETTE", "REACT"], what: "A picture made from the system's own graphics, reacting to the sound. OCT+ throws a new one." },
  JAM: { sec: "HOME", k: ["TRACK", "PART", "SWITCH", "TAKE"], what: "Play each track's sequences A–D live: pick the track and the part, and when it switches." },
  TAKE: { sec: "HOME", k: ["CHANGE", "WHEN", "PART", "BARS"], what: "Edit the take you recorded on JAM: pick a change, move it, its sequence, the bars; OCT+ adds one, OCT− deletes. With no take yet the cards read TAKE --." },
  ARRANGE: { sec: "HOME", k: ["ROW", "PART", "BARS", "SCENE"], what: "The song: rows that each play a part (A–D) for a number of bars. OCT+ adds a row." },
  "GENERATOR 1": { sec: "HOME", k: ["GENRE", "SEED", "ENERGY", "FORM"], what: "The song generator. GENRE: EXPLORE, RANDOM or one of 29 genres. FORM: LOOP, PARTS, SONG or MY LOOP. OCT+ makes the piece." },
  "GENERATOR 2": { sec: "HOME", k: ["DRUMS", "BASS", "CHORDS", "ARP"], what: "How much of each part: OFF, 10–100 % or AUTO (the genre's)." },
  "GENERATOR 3": { sec: "HOME", k: ["LEAD", "COMPLEX", "SWING", "HUMAN"], what: "The lead's share, how complex the parts are, the swing and the human feel." },
  "GENERATOR 4": { sec: "HOME", k: ["KEY", "ENTRY", "RADIO", "MOOD"], what: "KEY NEW or KEEP, ENTRY ALL or BUILD, RADIO (it goes on making pieces by itself) and MOOD from CALM to DANCE." },
  ENV: { sec: "ENV", k: ["ATK", "DEC", "SUS", "REL"], what: "The track's amp envelope: attack, decay, sustain and release." },
  "ENV DEST": { sec: "ENV", k: ["FILTER", "PITCH", "SHAPE", "LOOP"], what: "How much the envelope moves the filter, the pitch and the shape; LOOP makes it cycle." },
  "ENV 2": { sec: "ENV", k: ["ATK", "DEC", "SUS", "REL"], what: "A second envelope, a modulation source (ENV2) for the MOD matrix." },
  MOD: { sec: "LFO", k: ["SLOT", "SRC", "DEST (the card names its area, e.g. VOICE)", "AMT"], what: "The modulation matrix, four slots: a source (LFO, ENV, VEL, KEY, RAND, MSEQ, RAMP…), a destination and an amount. A new sound starts with VEL, KEY and AT on the cutoff and M2 on the mix." },
  LFO: { sec: "LFO", k: ["RATE", "WAVE", "MODE", "FADE"], what: "The track's LFO. WAVE: SIN, TRI, SAW, SQR, S&H, DRIFT. MODE: TRIG (restarts with each note) or FREE." },
  "LFO 2": { sec: "LFO", k: ["PHASE", "", "", ""], what: "Where in its cycle the LFO starts." },
  "LFO DEST": { sec: "LFO", k: ["PITCH", "FILTER", "SHAPE", "AMP"], what: "How much the LFO moves the pitch (vibrato), the filter, the shape and the level (tremolo)." },
  "MOD SEQ": { sec: "LFO", k: ["STEP", "LEVEL", "LEN", "SLEW"], what: "A step sequence of values, a modulation source (MSEQ)." },
  "MOD SEQ 2": { sec: "LFO", k: ["DIV", "", "", ""], what: "How fast MOD SEQ steps." },
  SENDS: { sec: "FX", k: ["CHORUS", "DLY", "REV", "DIST"], what: "How much of the track goes to the shared chorus, delay and reverb, and its own distortion." },
  DIST: { sec: "FX", k: ["DIST", "TYPE", "TONE", "NOISE"], what: "The track's distortion. TYPE: SOFT, HARD, FOLD, CRUSH, RECT, AMP, RING, STEPS, XOR, WOB, SFOLD, SAT." },
  "AUTO PAN": { sec: "FX", k: ["DEPTH", "RATE", "SYNC", "WAVE"], what: "Moves the track across the stereo field." },
  OTT: { sec: "FX", k: ["DEPTH", "TIME", "UP/DN", "X-OVER"], what: "A two-band upward and downward compressor on the track. Past 85 it goes extreme, for squashed, saturated basses." },
  BUSES: { sec: "FX", k: ["DLY", "REV", "CHO", "SLC"], what: "The shared effect buses' own levels." },
  DLY: { sec: "FX", k: ["TIME", "FEEDBK", "TONE", "MIX"], what: "The shared delay. Hold OCT+ and turn KNOB 4 for its GATE." },
  "DLY 2": { sec: "FX", k: ["WIDE", "PITCH", "SCATTER", "MOD"], what: "The delay's stereo width, pitch, scatter and modulation." },
  "DLY 3": { sec: "FX", k: ["TYPE", "PING", "DRIVE", "RIGHT"], what: "TYPE: ANALOG, DIGITAL or REVERS; ping-pong, drive and the right side's own time." },
  REVERB: { sec: "FX", k: ["TYPE", "SIZE", "DAMP", "PRE"], what: "The shared reverb. TYPE: ROOM, SPRING, SHIMR, RESO, CLOUD. PRE is the pre-delay." },
  "REVERB 2": { sec: "FX", k: ["MOD", "RATE", "FILT", "WIDE"], what: "The reverb's movement, filter and width (on ROOM, MOD is DIFF: the tail's diffusion)." },
  GATE: { sec: "FX", k: ["REV", "DLY", "", ""], what: "Gates on the reverb and the delay tails." },
  CHORUS: { sec: "FX", k: ["RATE", "DEPTH", "STEREO", "MIX"], what: "The shared chorus." },
  SLICER: { sec: "FX", k: ["MODE", "PAT", "RATE", "DEPTH"], what: "A rhythmic gate or stutter on a bus. MODE: OFF, GATE, STUT." },
  "SL BUS": { sec: "FX", k: ["T1", "T2", "T3", "T4"], what: "Which tracks go through the slicer." },
  "SL BUS 2": { sec: "FX", k: ["T5", "T6", "FX", ""], what: "The rest of the slicer's routing." },
  "SL PITCH": { sec: "FX", k: ["STEP", "PITCH", "LEN", "QUANT"], what: "A pitch per slicer step, chromatic or in the scale." },
  "PUNCH IN": { sec: "FX", k: ["M1 CUT", "M2 REV", "M3 DLY", "M4 DIST"], what: "The four macros (by default on the cutoff, reverb, delay and distortion), and OCT+ opens the punch-in editor: what each key does while FX is held." },
  "FX MACROS": { sec: "FX", k: ["MACRO", "DEST", "AMOUNT", "DESTS"], what: "Route each macro M1–M4 to destinations, with an amount each." },
  MASTER: { sec: "FX", k: ["CLIP", "PUNCH", "DUCK", "REL"], what: "The master: soft clip, punch, the kick's duck (pump) and its release." },
  TAPE: { sec: "FX", k: ["TAPE", "WOW", "", ""], what: "Tape saturation and wow on the whole mix." },
  EQ: { sec: "FX", k: ["LOW", "LO MID", "HI MID", "HIGH"], what: "Four bands, 60 Hz, 250 Hz, 2 kHz and 8 kHz, ±12 dB." },
  KEY: { sec: "SCL", k: ["ROOT", "SCALE", "QUANT", "ALL TRK"], what: "The song's key, global for every melodic track: root, scale (16 of them), QUANT (OFF, SNAP, WHITE, SEQ: how notes are pulled into it) and ALL TRK, which moves every sequence up or down the scale (±14 degrees; 0 = off)." },
  CHORD: { sec: "SCL", k: ["CHORD", "VOICING", "STRUM", "TRANS"], what: "One key plays a chord: its shape, voicing (CLOSE, LEAD, OPEN, +BASS), strum and transpose." },
  HARMONY: { sec: "SCL", k: ["PROG", "LENGTH", "EVOLVE", "SKIP"], what: "A chord progression the tracks follow, its length and how it changes." },
  LEVEL: { sec: "EDIT", k: ["GAIN", "LEVEL", "PAN", ""], what: "The track's clean GAIN (0–12 dB), its level and pan (the mixer's)." },
  FILTER: { sec: "EDIT", k: ["TYPE", "CUT", "RES", "IMAGE"], what: "Every engine's filter. TYPE: LP, HP, BP, COMB, COMB−. Hold OCT+ and turn KNOB 2 for KEY TRK." },
  WORDS: { sec: "EDIT", k: ["LANG", "LYRIC", "CONS", ""], what: "VOICE's words: a language and a lyric to sing." },
  SWARM: { sec: "EDIT", k: ["SIDE", "RATE", "MOVE", "TONE"], what: "EXT › SWARM: a melody from the Bluetooth devices around you." },
  "SWARM 2": { sec: "EDIT", k: ["SIDE", "NOISE", "MOD", "WAVE"], what: "More of SWARM." },
  FOCUS: { sec: "EDIT", k: ["PARAM", "(its value)", "SRC", "AMT"], what: "One parameter in close-up, with a modulation source on it." },
  MORE: { sec: "EDIT", k: ["(by engine)", "", "", ""], what: "ANALOG and PHASE: MORPH, DRIFT. MATH: RESTART, TIME, ALGO B, MORPH. WHEEL: DEPTH, DUST." },
  PLAY: { sec: "EDIT", k: ["POLY", "GLIDE", "UNISON", "VEL"], what: "POLY, MONO, LEG(ato) or UNI(son); glide time; unison voices; velocity amount." },
  OPERATOR: { sec: "EDIT (FM6)", k: ["OP", "COARSE", "FINE", "OUTPUT"], what: "One of FM6's six operators: its ratio and output level." },
  "OP ENV": { sec: "EDIT (FM6)", k: ["OP", "STAGE", "RATE", "LEVEL"], what: "The operator's envelope, a stage at a time." },
  "OPERATOR 2": { sec: "EDIT (FM6)", k: ["OP", "MODE", "DETUNE", "KEY VEL"], what: "Fixed or ratio mode, detune and velocity sensitivity." },
  KIT: { sec: "EDIT (DRUM-X)", k: ["MORPH", "SNAP", "TONE", "DECAY"], what: "The whole kit: MORPH between each sound's A and B sides, snap, tone and decay." },
  "KIT 2": { sec: "EDIT (DRUM-X)", k: ["NOISE", "BODY", "GLUE", ""], what: "The kit's noise, body and glue (bus compression)." },
  SOUND: { sec: "EDIT (DRUM-X)", k: ["SOUND", "PITCH", "DECAY", "LEVEL"], what: "One of the eight sounds (striking its key picks it too)." },
  "SOUND 2": { sec: "EDIT (DRUM-X)", k: ["SOUND", "NOISE", "COLOR", "PMOD"], what: "The sound's noise, colour and how far its pitch falls." },
  "SOUND 3": { sec: "EDIT (DRUM-X)", k: ["SOUND", "WAVE", "FILTER", "P.ENV"], what: "The sound's wave, noise filter and pitch envelope shape." },
  "SOUND 4": { sec: "EDIT (DRUM-X)", k: ["SOUND", "SIDE", "SEND", "KEY MAP"], what: "Which side (A/B), that hit's own send, and the KEY MAP (EXTENDED or CLASSIC)." },
  "CROSS MOD": { sec: "EDIT (DRUM-X)", k: ["RATE", "DEPTH", "SHAPE", "RAND"], what: "Moves MORPH by itself, in time; RAND gives each hit its own morph." },
  MIXER: { sec: "GLO", k: ["LEVEL", "PAN", "MUTE", "BPM / DJ FILT"], what: "The mixer. A tap of OCT+ switches KNOB 4 between the tempo and the master DJ FILTER." },
  "GLO SENDS": { sec: "GLO", k: ["CHORUS", "DLY", "REV", ""], what: "The selected track's sends, from the mixer side." },
  GLOBAL: { sec: "GLO", k: ["BPM", "SWING", "CLOCK", "TUNE"], what: "Tempo, swing, clock source and master tune." },
  SYSTEM: { sec: "GLO", k: ["TRACKS", "LOAD", "ROUTE", "CPU"], what: "TRACKS 4 or 6, LOAD (FULL, LITE, ECO), MIDI ROUTE (CH1-6 or SEL) and the CPU meter." },
  "KEY SPLIT": { sec: "GLO", k: ["SPLIT", "LOW TRK", "HIGH TRK", "KEY CUT"], what: "Two tracks on the keybed, one each side of a split point." },
  "KEY SPLIT 2": { sec: "GLO", k: ["LOW OCT", "HIGH OCT", "MIDI CH", "MIDI CUT"], what: "Each half's octave and the split's MIDI settings." },
  "GLOBAL ENVELOPE": { sec: "GLO", k: ["ATK", "DEC", "SUS", "REL"], what: "Scales every track's envelope at once, ×0.25 to ×3.97; OFF in the middle leaves them as they are." },
  PADS: { sec: "GLO", k: ["MODE", "START", "QUANT", "LATCH"], what: "White keys 1–6 become pads, one per track. MODE: PLAY, MUTE, RESET." },
  TOOLS: { sec: "SAVE", k: ["TARGET", "ACTION", "—", "DO"], what: "Clear a project, a track or the song, init a sound, or check the CPU. Hold OCT+ to do it." },
  "PART SLOTS": { sec: "SAVE", k: ["PART", "PLAY/EDIT", "ERASE", "SAVE"], what: "The project's parts A–D: save the music into one, load it, erase it." },
  PROJECTS: { sec: "SAVE", k: ["PROJECT", "LOAD", "ERASE", "SAVE"], what: "Six projects. KNOB 4 saves as SONG or as LOOP into one part." },
  USER: { sec: "SAVE", k: ["SLOT", "LOAD", "ERASE", "SAVE"], what: "Your own sounds, U01–U32." },
  PRESETS: { sec: "SAVE", k: ["No.", "ENG", "FAV", "LIST"], what: "Browse every sound by number and engine; mark favourites." },
  ARP: { sec: "ARP", k: ["MODE", "HITS", "STEPS", "OCT"], what: "A euclidean arpeggiator: MODE (26 kinds), HITS in STEPS, octaves. OCT+ held: ROT, SRC, E2, SWING." },
  "ARP MOD": { sec: "ARP", k: ["RATE", "GATE", "DEST", "AMT"], what: "Rate and gate, and per-hit modulation of velocity, gate, ratchets, octave or the engine's timbre, decay, pan, cutoff." },
  STEP: { sec: "SEQ", k: ["SEQ (or SEQ on a kit)", "NOTE (LANE)", "TIME (HIT)", "VEL (ACC)"], what: "A piano roll (a DRUM track: a grid). KNOB 1 is the track's sequence A–D. PRESETS moves the step cursor." },
  NOTE: { sec: "SEQ", k: ["FOCUS", "PITCH", "MOVE", "MICRO"], what: "Edit the cursor step: the chord or one note, its pitch, move it a step, or off the grid." },
  LENGTH: { sec: "SEQ", k: ["LEN", "DIV", "SWING", "GATE"], what: "Pattern length (up to 64), step size, swing and gate." },
  RHYTHM: { sec: "SEQ", k: ["SPAN", "FIT", "", ""], what: "Stretch the pattern over a span, or fit it into one." },
  TRACK: { sec: "SEQ", k: ["PITCH", "CHANCE", "HUMAN", "REC GRID"], what: "Transpose, chance, human feel and how hard recording snaps to the grid." },
  EUCLID: { sec: "SEQ", k: ["HITS / DENSITY", "STEPS", "ROTATE", "LANE / ROLE"], what: "Even rhythms: HITS spread over STEPS, rotated. On a kit, per lane." },
  "MODES / MELODY": { sec: "SEQ", k: ["ACCENT / CONTOUR", "GHOST / RANGE", "RATCHET / MOTIF", "VARY"], what: "On a kit (MODES): accents, ghosts, ratchets. On a melodic track (MELODY): contour, range, motif." },
  PLAYHEADS: { sec: "SEQ", k: ["HEAD", "RATE", "DIR", "INTVL"], what: "Extra playheads over the same pattern, at their own rate, direction and interval." },
  "STEP FX": { sec: "SEQ", k: ["ACTION", "LENGTH", "COND", "VALUE"], what: "The cursor step's first component. The black keys bend how the sequence walks, live." },
  "STEP FX 2": { sec: "SEQ", k: ["ACTION 2", "LENGTH", "COND", "VALUE"], what: "The step's second component (COND ELSE makes it one or the other)." },
  AUTOMATION: { sec: "SEQ", k: ["PLAY", "EVENT", "LOCK", "CLEAR"], what: "The track's recorded knob moves." },
  "AUTO LIST": { sec: "SEQ", k: ["ROW", "STEP", "PARAM", "VALUE"], what: "Every recorded lock and move, one at a time." },
  "LYRIC STEP": { sec: "SEQ", k: ["STEP", "WORD", "SYLL", "PLACE"], what: "A VOICE track's words on its steps." },
  "TRACK GEN": { sec: "SEQ", k: ["GENRE", "SEED", "ROLE", "ENERGY"], what: "The generator for this track alone. OCT+ makes it." },
  "DRONE CLAY": { sec: "SEQ", k: ["CLAY", "DRONE", "PITCH", "RATE"], what: "A drone shaped like clay by hits and modulators." },
  "CLAY MOD": { sec: "SEQ", k: ["MOD", "DEST", "SHAPE", "AMOUNT"], what: "What each clay modulator moves." },
  "CLAY RHYTHM": { sec: "SEQ", k: ["MOD", "RATE", "EUCLID", "DECAY"], what: "Each modulator's rhythm." },
  "CLAY TIME": { sec: "SEQ", k: ["RUN", "SEED", "", ""], what: "Run the clay and set its seed." }
};

/* the page a breadcrumb names ("FX · DELAY · DLY 2"): its section first, for names two sections share */
LOOM.pageInfo = function (crumb) {
  const parts = String(crumb || "").split(" · ").map((x) => x.trim());
  const sec = parts[0], page = (parts[parts.length - 1] || "").replace(/ \d+\/\d+$/, "");
  if (!page) return null;
  if (page === "MAP") return { name: sec + " map", section: sec, group: "", k: ["", "", "", ""],
    what: "You're holding " + sec + ": the screen shows what every key and knob does while it's held. Hold it until the map shows and let go to keep the layer open; press it again to close it." };
  const alias = { MODES: "MODES / MELODY", MELODY: "MODES / MELODY" };
  const p = LOOM.PAGES[sec + " " + page] || LOOM.PAGES[alias[page] || page];
  /* an engine's own pages (EDIT › SOUND): the first one's knobs are the engine's four; names like MOTION, COLOR and
     GATE mean the engine's page here, not the FX page of the same name */
  if (sec === "EDIT" && (parts[1] === "SOUND" || !p)) {
    const E = LOOM.ENGINES || [], g = parts[1] || "";
    const e = E.find((x) => x.pages && x.pages[0] === page);
    if (e) return { name: page, section: sec, group: g, engine: e.id, k: e.knobs.map((x) => x[0]), kd: e.knobs.map((x) => x[1]),
      what: "The " + e.id + " engine's first page: its four main knobs. Turn SELECT for its other pages." };
    const e2 = E.filter((x) => x.pages && x.pages[1] && x.pages[1].indexOf(page + " (") === 0);
    if (e2.length === 1) return { name: page, section: sec, group: g, engine: e2[0].id, k: /\((.*)\)/.exec(e2[0].pages[1])[1].split(", "),
      what: "The " + e2[0].id + " engine's second page: more of its own knobs." };
    if (!p || e2.length) return { name: page, section: sec, group: g, k: ["", "", "", ""],
      what: "One of this engine's own pages" + (e2.length ? " (" + e2.map((x) => x.id).join(" or ") + ")" : "") + ". The four cards are its knobs; turn SELECT for the next page." };
  }
  return p ? Object.assign({ name: page, section: sec, group: parts.length > 2 ? parts[1] : "" }, p) : null;
};

/* ---------- panel controls ---------- */
/* kind: knob | button | screen. "pages" lists the pages a button opens, in order. */
LOOM.CONTROLS = {
  master: { name: "MASTER", kind: "knob", where: "Top-left encoder",
    what: "The FM-1's output volume.",
    tips: ["Levels inside the song are on GLO › MIXER."] },
  select: { name: "SELECT", kind: "knob", where: "Top-left cluster",
    what: "Walks the pages of the section you're in, one page a click. It stops at the first and last page (no wrap).",
    tips: ["Hold a section button (SEQ, FX, ENV, LFO, SCL, ARP, SAVE) and turn SELECT to go into that section and along it.",
      "HOME held + SELECT opens the song generator. EDIT held + SELECT rolls the sound dice.",
      "GLO held + SELECT changes the tempo from any page.",
      "The manual says it moves the step cursor while step recording; in V10.9.07 it walks the pages there, so use PRESETS for the cursor (unverified on hardware)."] },
  presets: { name: "PRESETS", kind: "knob", where: "Top-left cluster",
    what: "Loads presets: the selected track's sounds, every engine's factory ones and then yours. On SEQ pages it moves the step cursor instead: slowly a step, fast a whole bar.",
    tips: ["PRESETS is the only way to reach steps 17–64.",
      "EDIT held + PRESETS jumps to the first sound of the next engine.",
      "On a DRUM-X track the presets are the eleven kits."] },
  algorithm: { name: "ALGORITHM", kind: "knob", where: "Top-left cluster",
    what: "Picks the track: T1–T4, or T1–T6 with TRACKS 6 (GLO › SYSTEM). In the MENU it moves between the tabs.",
    tips: ["In the emulator, ← and → turn ALGORITHM."] },
  k1: { name: "KNOB 1", kind: "knob", where: "Right of the screen",
    what: "The first of the four cards on the page. On most pages it picks (the slot, the sound, the operator, the step).",
    tips: ["On SEQ › STEP it is SEQ: the track's sequence A–D.", "With FX held it is the master DJ FILTER."] },
  k2: { name: "KNOB 2", kind: "knob", where: "Right of the screen", what: "The second card on the page.",
    tips: ["With FX held: macro M2."] },
  k3: { name: "KNOB 3", kind: "knob", where: "Right of the screen", what: "The third card on the page.",
    tips: ["With FX held: macro M3.", "SEQ › STEP on a synth track: TIME, the note's length (REST, TIE, NOTE, 2 ST … 16 ST)."] },
  k4: { name: "KNOB 4", kind: "knob", where: "Right of the screen", what: "The fourth card on the page.",
    tips: ["On the first EDIT page, hold OCT+ and turn KNOB 4 for the track's GAIN.", "On SAVE › PART SLOTS and PROJECTS it is the save action: turn it to OCT+, then press OCT+."] },
  fx: { name: "FX", kind: "button", where: "Button row 1",
    what: "Effects: the track's own (SENDS, DIST, AUTO PAN, OTT), the shared buses, delay, reverb, chorus, slicer, punch-in and macros, and the master.",
    pages: LOOM.CHAINS.fx.flatMap((g) => g[1]),
    tips: ["Hold FX: punch-in effects on the keys (repeat, reverse, freeze, tape stop…) and the DJ FILTER and macros on the knobs.",
      "Hold FX until its map shows and let go: the layer stays open ([FX] LOCKED). Press FX again to unlock."] },
  sel: { name: "SCL", kind: "button", where: "Button row 1",
    what: "Scale and harmony: KEY (root and scale), CHORD (one key plays a chord) and HARMONY (a progression).",
    pages: ["KEY", "CHORD", "HARMONY"],
    tips: ["Hold SCL: the keys set the root; the knobs are ROOT, SCALE, ROTATE and PITCH."] },
  env: { name: "ENV", kind: "button", where: "Button row 1",
    what: "The track's envelopes: ENV (ATK DEC SUS REL), ENV DEST (where it goes) and ENV 2.",
    pages: ["ENV", "ENV DEST", "ENV 2"], tips: ["The whole song's envelopes can be scaled at once on GLO › GLOBAL ENVELOPE."] },
  lfo: { name: "LFO", kind: "button", where: "Button row 1",
    what: "Modulation: the MOD matrix, the LFO and its destinations, and MOD SEQ.",
    pages: ["MOD", "LFO", "LFO 2", "LFO DEST", "MOD SEQ", "MOD SEQ 2"], tips: ["The LFO page opens first at power-on."] },
  edit: { name: "EDIT", kind: "button", where: "Button row 1",
    what: "The sound: the engine's own pages, LEVEL, FILTER, FOCUS, MORE and PLAY (voice mode, glide, unison, velocity).",
    pages: ["(engine pages)", "LEVEL", "FILTER", "FOCUS", "MORE", "PLAY"],
    tips: ["EDIT held + SELECT: the sound dice (OCT+ keeps it, OCT− cancels).", "EDIT held + PRESETS: the next engine.",
      "EDIT held + a knob turned: a momentary tweak that springs back.", "EDIT held + F3: INIT the sound; + G3: RECALL it."] },
  glo: { name: "GLO", kind: "button", where: "Button row 1",
    what: "Global: PADS, MIXER, SENDS, GLOBAL (tempo, swing, clock, tune), SYSTEM, KEY SPLIT and the GLOBAL ENVELOPE.",
    pages: ["PADS", "MIXER", "SENDS", "GLOBAL", "SYSTEM", "KEY SPLIT", "KEY SPLIT 2", "GLOBAL ENVELOPE"],
    tips: ["Hold GLO: black keys 1–6 mute tracks, white keys solo, F4 taps tempo, G4 UNDO, A4 RESOUND.",
      "GLO held + PLAY: RESTART from the top without stopping."] },
  home: { name: "HOME", kind: "button", where: "Button row 2",
    what: "HOME: ECOSYSTEM (the creatures), LIFE, MACROS, BEING, VISUAL, the SONG pages (JAM, TAKE, ARRANGE) and the GENERATOR.",
    pages: LOOM.CHAINS.home.flatMap((g) => g[1]),
    tips: ["Hold HOME about 0.7 s for the MENU (DISPLAY, CONTROL, AUDIO, SYSTEM).", "HOME held + SELECT: the song generator."] },
  save: { name: "SAVE", kind: "button", where: "Button row 2",
    what: "Saving: TOOLS, PART SLOTS, PROJECTS, USER sounds and PRESETS. SAVE opens on PROJECTS.",
    pages: ["TOOLS", "PART SLOTS", "PROJECTS", "USER", "PRESETS"],
    tips: ["Hold SAVE: F3–B3 play parts A–D, C4–F4 save into A–D, C5 NAME, G5 ARRANGE.",
      "SAVE held + OCT+ saves the music into the part playing; + OCT− recalls it as stored.", "Stop first: saving waits for STOP (STOP TO SAVE)."] },
  arp: { name: "ARP", kind: "button", where: "Button row 2",
    what: "The arpeggiator: ARP (MODE, HITS, STEPS, OCT) and MOD (RATE, GATE, DEST, AMT).",
    pages: ["ARP", "MOD"], tips: ["A double tap of ARP is HOLD.", "Hold OCT+ on ARP for ROT, SRC, E2 and SWING."] },
  seq: { name: "SEQ", kind: "button", where: "Button row 2",
    what: "The sequencer: STEP (piano roll or drum grid), NOTE, LENGTH, RHYTHM, TRACK, EUCLID, PLAYHEADS, STEP FX, AUTOMATION, TRACK GEN and DRONE CLAY.",
    pages: LOOM.CHAINS.seq.flatMap((g) => g[1]),
    tips: ["Hold SEQ for SEQ EDIT: select steps, pick an ACTION, OCT+ does it.", "SEQ held + G5: clear the cursor step.",
      "SEQ held + PLAY while playing: RESYNC every track on the next bar.", "SEQ held + REC: clear all sequences (it asks)."] },
  play: { name: "PLAY/STOP", kind: "button", where: "Button row 2",
    what: "Starts and stops the transport.",
    tips: ["Hold PLAY about 0.7 s: PANIC, every sound stops at once.", "GLO held + PLAY: RESTART."] },
  rec: { name: "REC", kind: "button", where: "Button row 2",
    what: "Arms recording. On SEQ › STEP while stopped it is step recording (KEYS WRITE STEPS); elsewhere notes and knob moves record live.",
    tips: ["Hold REC alone and let go: UNDO (again: redo).", "Hold REC: F3 CLEAR, G3 CLICK, A3 UNDO, B3 quantize.",
      "REC held + EDIT, FX, ENV, LFO, SCL, ARP or GLO clears that part's automation."] },
  octdown: { name: "OCT−", kind: "button", where: "Left, under the encoders",
    what: "The keys an octave down (to −3). In questions it means no / cancel.",
    tips: ["Press OCT− and OCT+ together to reset the octave.", "A note held + OCT−: vibrato, like raising a mod wheel.",
      "On a DRUM-X track the octaves change how the keys play the kit (short, ghost, flam…)."] },
  octup: { name: "OCT+", kind: "button", where: "Left, under the encoders",
    what: "The keys an octave up (to +3). In questions it means yes / OK, and on many pages it does the page's action.",
    tips: ["A note held + OCT+: bends the note up (2 semitones by default).", "OCT− and OCT+ held 5 s while running: update mode (UBOOT)."] },
  screen: { name: "Screen", kind: "screen", where: "Centre",
    what: "A 240 × 240 colour screen: the header, the tabs (the section's groups), four knob cards, the page's picture, and the footer with the breadcrumb (SECTION · GROUP · page n/N).",
    tips: ["Hold a button for its layer: after about half a second the screen shows that layer's MAP.", "MENU › DISPLAY has the colours, LARGE text, the saver and the panel type."] }
};

/* ---------- what the 27 keys do in each context ---------- */
LOOM.DRUM_LANES = ["BD", "SD", "CP", "CH", "OH", "TM", "RS", "CB"];
LOOM.DRUM_LANE_NAMES = { BD: "kick", SD: "snare", CP: "clap", CH: "closed hat", OH: "open hat", TM: "tom", RS: "rim", CB: "cowbell" };
/* OCT 0: key k plays GM note 29 + k (eng_drum.c drum_keys), through the GM map (DRUM_GM) */
LOOM.DRUM_PLAY = ["TM", "CH", "TM", "CH", "TM", "OH", "BD", "BD", "RS", "SD", "CP", "SD", "TM", "CH", "TM", "CH", "TM", "OH", "TM", "TM", "CB", "TM", "CB", "CB", "CB", "CH", "CB"];
LOOM.FX_WHITE = ["REPEAT 1/8", "REPEAT 1/16", "REPEAT 1/32", "REVERSE", "FREEZE", "OCT−", "OCT+", "1/2 TEMPO", "DEC−", "DEC+", "STUTTER 1/8", "STUTTER 1/16", "ATK+", "ARP", "RANDOM", "CLR AUTO"];
LOOM.FX_BLACK = ["MUTE T1", "MUTE T2", "MUTE T3", "MUTE T4", "MUTE T5", "MUTE T6", "LOOP 3", "TAPE STOP", "PITCH UP", "PITCH DOWN", "STRETCH"];
LOOM.LIVE_BLACK = ["RATE x2", "RATE x3/2", "RATE x2/3", "REVERSE", "PING-PONG", "RANDOM", "THIN", "GIRO −", "GIRO +", "page ◀", "page ▶"];
LOOM.KEY_CONTEXTS = {
  notes: { label: "Note names", desc: "The 27 keys span F3 to G5 at OCT 0 and play the selected track. OCT− / OCT+ shift them up to three octaves." },
  drumplay: { label: "Kit (playing)", desc: "On a DRUM-X track the keys play the kit through the General MIDI drum map: C the kick, D the snare, F♯ the closed hat. OCT changes how they play, not which sound." },
  grid: { label: "Drum grid (SEQ)", desc: "On SEQ › STEP of a DRUM-X track: white keys are the 16 steps of the page, black keys 1–8 pick the lane, black 9 held writes accents, black 10 and 11 page back and on." },
  fx: { label: "FX held", desc: "Hold FX: punch-in effects on the keys, gone when you let go. KNOB 1 is the DJ FILTER, KNOB 2–4 the macros M2–M4." },
  glo: { label: "GLO held", desc: "Hold GLO: mutes on the black keys, solos on the white, plus tap tempo, UNDO and RESOUND." },
  save: { label: "SAVE held", desc: "Hold SAVE: play and store the parts A–D, name, and jump to the song pages." },
  live: { label: "STEP FX (live)", desc: "On SEQ › STEP FX the black keys change how the sequencer walks the track while held; let go and it is back in phase." },
  pads: { label: "GLO › PADS", desc: "White keys 1–6 are pads, one per track. Black 1 + a pad resets it, black 2 + a pad mutes it." }
};
LOOM.keyLabel = function (ctx, type, n) {
  const k = type === "w" ? LOOM.WHITE_K[n - 1] : LOOM.BLACK_K[n - 1];
  switch (ctx) {
    case "notes": return LOOM.keyNote(type, n).replace("♯", "#");
    case "drumplay": return LOOM.DRUM_PLAY[k];
    case "grid": return type === "w" ? String(n) : (n <= 8 ? LOOM.DRUM_LANES[n - 1] : ["ACC", "◀", "▶"][n - 9]);
    case "fx": return type === "w" ? LOOM.FX_WHITE[n - 1].replace("REPEAT ", "RPT ").replace("STUTTER ", "STUT ") : LOOM.FX_BLACK[n - 1].replace("MUTE ", "M ");
    case "glo": return type === "b" ? (n <= 6 ? "M T" + n : n <= 10 ? ["KICK", "SNARE", "HAT", "PERC"][n - 7] : "") :
      (n <= 6 ? "SOLO" + n : ["ALL", "TAP", "UNDO", "RSND"][n - 7] || "");
    case "save": return type === "w" ? (n <= 4 ? "▶ " + "ABCD"[n - 1] : n <= 8 ? "SV " + "ABCD"[n - 5] : { 12: "NAME", 13: "PT/SG", 14: "JAM", 16: "ARR" }[n] || "") : "";
    case "live": return type === "b" ? LOOM.LIVE_BLACK[n - 1].replace("RATE ", "") : "";
    case "pads": return type === "w" ? (n <= 6 ? "T" + n : "") : (n === 1 ? "RESET" : n === 2 ? "MUTE" : "");
  }
  return "";
};
LOOM.keyInfo = function (ctx, type, n) {
  const k = type === "w" ? LOOM.WHITE_K[n - 1] : LOOM.BLACK_K[n - 1];
  const note = LOOM.keyNote(type, n);
  const base = (type === "w" ? "White key " : "Black key ") + n + " · " + note;
  let body = "";
  switch (ctx) {
    case "notes": body = "Plays " + note + " on the selected track at OCT 0 (OCT shifts it)."; break;
    case "drumplay": body = "Plays the " + LOOM.DRUM_LANE_NAMES[LOOM.DRUM_PLAY[k]] + " (" + LOOM.DRUM_PLAY[k] + ", MIDI note " + (29 + k) + " in the GM map) at OCT 0. Other octaves change how the keys play the kit: on the default EXTENDED key map +1 plays fills and +2/+3 ratchet sets, −1 the kick or tom chromatically, −2 an FX kit, −3 flams."; break;
    case "grid": body = type === "w" ? "Step " + n + " of the 16 shown. Tap to put the lane's hit there or take it away." :
      (n <= 8 ? "Picks (and plays) lane " + n + ": " + LOOM.DRUM_LANES[n - 1] + ", the " + LOOM.DRUM_LANE_NAMES[LOOM.DRUM_LANES[n - 1]] + "." :
        n === 9 ? "Hold it and tap white keys to set accents." : n === 10 ? "The previous 16 steps, when LEN is over 16." : "The next 16 steps, when LEN is over 16."); break;
    case "fx": body = type === "w" ? LOOM.FX_WHITE[n - 1] + (n <= 5 ? ": an effect on the whole mix, while held." : n === 16 ? ": empties the punch-in lane (its recorded effects)." : ": acts on every track's notes, from the next 1/16, while held.") :
      LOOM.FX_BLACK[n - 1] + (n <= 6 ? ": silences that track while held (not saved)." : n === 7 ? ": every track repeats its last three steps while held." : ": an effect on the whole mix, while held."); break;
    case "glo": body = type === "b" ? (n <= 6 ? "Mutes T" + n + " (latched: tap again to unmute; saved with the project)." : n <= 10 ? "Mutes the kit's " + ["kick", "snare", "hat", "percussion"][n - 7] + " group." : "Not used on the GLO layer.") :
      (n <= 6 ? "Solos T" + n + " while held." : n === 7 ? "Unmutes every track." : n === 8 ? "TAP: tap the tempo." : n === 9 ? "UNDO the last big change (again: redo)." : n === 10 ? "RESOUND: new sounds for every track, the notes kept." : "Not used on the GLO layer."); break;
    case "save": body = type === "w" ? (n <= 4 ? "Plays part " + "ABCD"[n - 1] + " (it waits for the bar line while playing)." : n <= 8 ? "Saves the music playing into part " + "ABCD"[n - 5] + " (asks before writing over a part with music)." :
      { 12: "NAME: rename the part or the project.", 13: "Switches between PART and SONG.", 14: "Opens JAM for a take.", 16: "Opens ARRANGE, the song's rows." }[n] || "Not used on the SAVE layer.") : "Not used on the SAVE layer."; break;
    case "live": body = type === "b" ? (n <= 7 ? LOOM.LIVE_BLACK[n - 1] + " while held; let go and the track lands where it would have been." : n <= 9 ? LOOM.LIVE_BLACK[n - 1] + ": a press moves the playhead a step (the other key undoes it)." : (n === 10 ? "Page back." : "Page on.")) :
      "On STEP FX the white keys hold step components."; break;
    case "pads": body = type === "w" ? (n <= 6 ? "Pad for T" + n + ": with MODE PLAY and stopped, hold it and that track plays its sequence." : "Not used on PADS.") :
      (n === 1 ? "Hold with a pad: RESET that track to step 1." : n === 2 ? "Hold with a pad: MUTE that track while held." : "Not used on PADS."); break;
  }
  return { title: base, body: body };
};

/* ---------- step components (STEP FX actions) ---------- */
LOOM.STEPFX = [
  ["ARP", "pitch", "An arpeggio over its LENGTH, replacing those steps. VALUE: the step's chord or the scale, range, order and rate."],
  ["SEQ", "flow", "The note walker: each pass this step plays the pattern's next written note."],
  ["OCT+ / OCT−", "pitch", "The steps of its LENGTH one to three octaves up or down, then back."],
  ["RATCH", "time", "Every step of its LENGTH split into 2 to 8 hits: FLAT, FADE or RISE."],
  ["STUT", "time", "Stutter: this step again in place of the next ones."],
  ["MUTE", "flow", "Its LENGTH of steps silent (CUT: what sounds is cut first)."],
  ["TRIG", "flow", "An Elektron-style trig condition: the steps play only on the passes its CONDITION holds."],
  ["TRANS", "pitch", "Transpose −7 to +7 scale degrees; with a RANGE it climbs a bit more each pass."],
  ["RAND", "pitch", "Each note up or down the scale at random, by up to 7 degrees."],
  ["LOCK", "sound", "The step's parameter locks only when its condition holds."],
  ["RAMP", "sound", "The step's first lock glides to its target over 1–32 steps or 1–16 bars; with no lock it is the MOD source RAMP."],
  ["SHIFT", "flow", "The steps after it play from another place in the pattern."],
  ["CHORD", "pitch", "The step's note played as a chord."],
  ["SOUND", "sound", "On a kit: SHORT, GHOST or FLAM hits."],
  ["BEND", "pitch", "The note glides up to ±12 semitones."]
];
LOOM.CONDITIONS = [["ALWAYS", "Every pass."], ["25 / 50 / 75 %", "A chance."], ["1ST / !1ST", "Only (or never) on the first pass after PLAY."],
  ["FILL / !FILL", "Only while FX is held (or not)."], ["PRE / !PRE", "If this track's last condition held (or not)."],
  ["NEI / !NEI", "The same, for the track before."], ["N:M / !N:M", "Pass N of every M (M up to 16), or every pass but that one."],
  ["ELSE (C2 only)", "Makes the step MONO: C1 acts if its condition holds, else C2."]];

/* ---------- engines (manual chapter 4) ---------- */
LOOM.ENGINES = [
  { id: "DRUM-X", family: "drums", presets: 13, tag: "synthesized 8-sound kit", power: "T1 (ACOUSTIC)",
    good: "every kind of drum, from 909 club to acoustic, dub and latin, all synthesized",
    knobs: [["MORPH", "Moves the whole kit between each sound's A and B sides. The knob to play live."], ["SNAP", "The attack's snap."], ["TONE", "Darker or brighter kit."], ["DECAY", "How long every hit rings."]],
    pages: ["KIT", "KIT 2", "LEVEL", "SOUND", "SOUND 2", "SOUND 3", "SOUND 4", "CROSS MOD", "FILTER"],
    notes: ["Eight sounds: BD SD CP CH OH TM RS CB. Its 13 presets are kits (DRUM-X, 909 CLUB, 808 BOOM, LOFI DUST and more).", "One kit per section, shared by every DRUM-X track.", "See the DRUM-X chapter for the octaves and the grid."] },
  { id: "ANALOG", family: "synth", presets: 26, tag: "two oscillators, subtractive", power: "T2 (PLUCK)",
    good: "basses, leads, plucks, pads, sync and ring sounds",
    knobs: [["WAVE", "SAW, SQR, TRI, SIN, PWM, SYNC, RING, SAW3, PLS3."], ["DETUNE", "Oscillator 2 against oscillator 1."], ["MIX", "The two oscillators' balance."], ["INT", "Oscillator 2's interval, ±24 semitones."]],
    pages: ["OSC", "LEVEL", "FILTER", "FOCUS", "MORE (MORPH, DRIFT)", "PLAY"],
    notes: ["MORE › MORPH slides SAW → SQR → TRI → SIN; DRIFT makes each voice wander like an old analog synth.", "Its filter is per voice."] },
  { id: "PHASE", family: "synth", presets: 16, tag: "phase distortion", power: "T3 (INIT SAW)",
    good: "CZ-style resonant sweeps, bright digital basses and pads",
    knobs: [["WAVE", "SAW, SQR, PLS, DSIN, SPLS, RSAW, RTRI, RTRP."], ["WAVE2", "The second wave."], ["BRIGHT", "How far the phase is bent."], ["ENV", "How much the envelope moves it."]],
    pages: ["WAVES", "SHAPE (DETUNE, LINE, SUB, FEEDBK)", "LEVEL", "FILTER", "FOCUS", "MORE (MORPH, DRIFT)", "PLAY"],
    notes: ["LINE mixes or ring-modulates the two waves.", "FEEDBK feeds the output back into the phase."] },
  { id: "FM6", family: "synth", presets: 15, tag: "six-operator FM (Dexed's msfa)", power: "T4 (FM BASS)",
    good: "DX7 e-pianos, bells, basses and brass; loads DX7 banks",
    knobs: [["ALG", "One of 32 algorithms, drawn on screen."], ["FEEDBK", "Operator feedback."], ["MOD", "How hard the modulators drive (a macro over the patch)."], ["RATIO", "The modulators' ratios (a macro)."]],
    pages: ["ALGO", "PATCH (SLOT, MOD ENV, VEL MOD, SPREAD)", "LEVEL", "FILTER", "OPERATOR", "OP ENV", "OPERATOR 2", "PLAY"],
    notes: ["SLOT: factory patches F1–F8, OWN, or B1–B32 from a DX7 bank sent by the web editor.", "Editing an operator makes the patch the track's own (OWN), saved with the project.", "Four voices per track."] },
  { id: "VOICE", family: "synth", presets: 15, tag: "formant voice", power: "T5 (CHANT)",
    good: "vowels, choirs, talking leads, sung words in nine languages",
    knobs: [["VOWEL", "The first vowel."], ["VOWEL2", "The second."], ["TALK", "Moves between them."], ["SHIFT", "Shifts the formants."]],
    pages: ["VOWELS", "SOURCE (BUZZ, BREATH, RESO, RAND)", "LEVEL", "FILTER", "WORDS", "FOCUS", "PLAY"],
    notes: ["It sings lyrics: LANG ES, EN, JA, RU, DE, FR, ZH, PT, GN.", "SEQ › LYRIC STEP puts words on steps."] },
  { id: "ANIMAL", family: "synth", presets: 31, tag: "animal calls (physical models)", power: "T6 (WHISTLE)",
    good: "birds, frogs, insects, a dog that barks or howls",
    knobs: [["MODE", "The creature."], ["PRESS", "How hard it calls."], ["CHAOS", "How wild."], ["SIZE", "How big."]],
    pages: ["CREATURE", "HABITS (SWEEP, RATE, GROUP, TEMP)", "LEVEL", "FILTER", "FOCUS", "PLAY"],
    notes: ["The DOG mode (V10.9.00) has factory presets DOG and HOWL."] },
  { id: "MATH", family: "synth", presets: 13, tag: "bytebeat and floatbeat formulas",
    good: "glitchy rhythms and tones from formulas, chiptune grit",
    knobs: [["CHIP", "BYTE's resolution (4BIT, 4B/2, 8BIT, 1BIT); on FLOAT, ALGO B."], ["WAVE", "BYTE, FLOAT or SYNC (the rhythm locked to the tempo)."], ["ALGO", "The formula: B01–B48, F01–F48, or USER."], ["VARIANT", "Mutates the formula."]],
    pages: ["FORMULA", "MOTION (MOTION, FEEDBK, MORPH, LOOP)", "LEVEL", "FILTER", "FOCUS", "MORE (RESTART, TIME, ALGO B, MORPH)", "PLAY"],
    notes: ["TIME LOCK (the default) keeps the formula's rhythm whatever key you play.", "A formula of your own can be sent from the web editor (ALGO USER)."] },
  { id: "WHEEL", family: "synth", presets: 10, tag: "drawbar organ",
    good: "organs with percussion, key click and a rotary speaker",
    knobs: [["BARS", "Sixteen registrations."], ["SUB", "The low bar."], ["BODY", "The middle."], ["TOP", "The high bars."]],
    pages: ["DRAWBARS", "COLOR (PERC, CLICK, GAIN, SPEED)", "LEVEL", "FILTER", "FOCUS", "MORE (DEPTH, DUST)", "PLAY"],
    notes: ["SPEED: the rotor OFF, SLOW or FAST. DUST adds an old organ's crackle."] },
  { id: "WEST", family: "synth", presets: 20, tag: "west-coast: folder and low-pass gate",
    good: "plucks, bongos, bells: every note a strike",
    knobs: [["FOLD", "How far the wavefolder folds."], ["SKEW", "Asymmetric folds (even harmonics)."], ["MOD", "Phase modulation depth."], ["RATIO", "The modulator's ratio, 0.5 to 8."]],
    pages: ["FOLD", "GATE (GATE, DECAY, RES, DUST)", "LEVEL", "FILTER", "FOCUS", "PLAY"],
    notes: ["DUST past 96 is METAL: a metallic tone into the folder."] },
  { id: "STRING", family: "synth", presets: 16, tag: "physical string, and guitar feedback",
    good: "plucked, struck and bowed strings; feedback guitar",
    knobs: [["EXCITE", "How it is played (plucked, struck, bowed, FDBK)."], ["DECAY", "How long it rings."], ["BRIGHT", "Brightness."], ["POS", "Where it is played."]],
    pages: ["STRING", "BODY (STRETCH, BODY, SIZE, BOW)", "LEVEL", "FILTER", "FOCUS", "PLAY"],
    notes: ["EXCITE FDBK is guitar feedback: GAIN, DIST, SPEAKR, BLOOM."] },
  { id: "ADD", family: "synth", presets: 16, tag: "additive",
    good: "organ-like, glassy and evolving spectra",
    knobs: [["MODE", "Ten spectra."], ["MORPH", "Moves through them."], ["BRIGHT", "Brightness."], ["PARTIAL", "The partials."]],
    pages: ["SPECTRUM", "MOTION (SHIFT, COMB, DECAY, MOTION)", "LEVEL", "FILTER", "FOCUS", "PLAY"], notes: ["Its creature is a crown of partials."] },
  { id: "WAVE", family: "synth", presets: 26, tag: "wavetables (JIANT BYTE's formula waves)",
    good: "moving digital tones, your own tables from Studio",
    knobs: [["A", "Table A."], ["POS", "Position in the table."], ["WARP", "OFF, SYNC, BEND, MIRROR, QUANT, FM."], ["AMT", "The warp's amount."]],
    pages: ["WAVE", "OSC B (B, MIX, DETUNE, SUB)", "LEVEL", "FILTER", "FOCUS", "PLAY"],
    notes: ["User tables U1–U6 come from JIANT Studio's wavetable editor."] },
  { id: "EXT", family: "external", presets: 12, tag: "the outside world",
    good: "processing the USB audio input, or SWARM: a melody from nearby Bluetooth devices",
    knobs: [["SOURCE", "IN 1, IN 2, 1+2, STEREO or SWARM."], ["GAIN", "Input gain."], ["GATE", "A gate on the input."], ["MODE", "THRU or KEYS."]],
    pages: ["INPUT", "COLOR (WIDTH, RING, BITS, RATE)", "LEVEL", "FILTER", "PLAY", "(SWARM, SWARM 2 with SOURCE SWARM)"],
    notes: ["USB audio arrives with GLO › SYSTEM ROUTE or MENU › AUDIO set to IN+OUT or STEMS+IN."] }
];
/* the order EDIT held + PRESETS steps through (V10.9.07, seen in the emulator) */
LOOM.ENGINE_ORDER = ["ANALOG", "PHASE", "FM6", "VOICE", "ANIMAL", "MATH", "WHEEL", "WEST", "STRING", "ADD", "WAVE", "EXT", "DRUM-X"];

/* ---------- DRUM-X ---------- */
LOOM.KITS = [
  ["DRUM-X", "The factory kit."], ["909 CLUB", "The club classic."], ["808 BOOM", "Long boomy kick."], ["LOFI DUST", "Dusty and soft."],
  ["INDUSTRIAL", "Hard and metallic."], ["ACOUSTIC", "The kit T1 starts with."], ["DUB ROOTS", "Round and deep."], ["TECHNO RAW", "Dry and driven."],
  ["BREAKS", "For breakbeats."], ["HIP HOP", "Boom bap."], ["LATIN PERC", "Bombo, timbal, a guiro on the closed hat, maracas, conga, clave, cowbell."]
];
LOOM.DRUM_OCT = [["+3", "RATCHET x2: the hit twice a step while held", "RATCH SETS"], ["+2", "REPEAT: once a step while held", "RATCH SETS"],
  ["+1", "REPEAT 1/2: every other step while held", "FILLS: real fills, nine kinds, a crash on the next downbeat"], ["0", "The kit", "The kit"],
  ["−1", "SHORT: half the decay", "KICK / TOM played chromatically (or one sound, by KEY MAP)"], ["−2", "GHOST: short, softer, darker", "FX KIT: the sounds as variants"],
  ["−3", "FLAM: a grace hit, then the hit 20 ms later", "FLAM"]];
LOOM.HITS = [["--", "No hit."], ["ON", "A hit."], ["x2 / x4 / x8", "Ratchets that spill over the steps after it."], ["SHORT", "Half the decay."], ["GHOST", "Short, soft, dark."], ["FLAM", "A grace hit first."]];

/* ---------- effects ---------- */
LOOM.EFFECTS = [
  { name: "SENDS", group: "track", knobs: ["CHORUS", "DLY", "REV", "DIST"], what: "Each track's sends to the shared chorus, delay and reverb, and its own distortion amount." },
  { name: "DIST", group: "track", knobs: ["DIST", "TYPE", "TONE", "NOISE"], what: "Twelve types: SOFT, HARD, FOLD, CRUSH, RECT, AMP, and JIANT BYTE's RING, STEPS, XOR, WOB, SFOLD, SAT." },
  { name: "AUTO PAN", group: "track", knobs: ["DEPTH", "RATE", "SYNC", "WAVE"], what: "The track moving across the stereo field, free or in time." },
  { name: "OTT", group: "track", knobs: ["DEPTH", "TIME", "UP/DN", "X-OVER"], what: "Two-band upward and downward compression. Past 85 an extreme zone for squashed, growling basses." },
  { name: "DELAY", group: "space", knobs: ["TIME", "FEEDBK", "TONE", "MIX"], what: "Shared delay: 1/32 to 4 bars or milliseconds; ANALOG, DIGITAL or REVERS; ping-pong, drive, scatter, pitch." },
  { name: "REVERB", group: "space", knobs: ["TYPE", "SIZE", "DAMP", "PRE"], what: "Five models: ROOM (a 4-line FDN), SPRING, SHIMR, RESO, CLOUD; plus modulation, filter, width and a gate." },
  { name: "CHORUS", group: "space", knobs: ["RATE", "DEPTH", "STEREO", "MIX"], what: "Shared stereo chorus." },
  { name: "SLICER", group: "rhythm", knobs: ["MODE", "PAT", "RATE", "DEPTH"], what: "A gate or stutter on a bus, with its own routing (SL BUS) and a pitch per step (SL PITCH)." },
  { name: "PUNCH IN", group: "rhythm", knobs: ["M1", "M2", "M3", "M4"], what: "Hold FX: repeat, reverse, freeze, tape stop, pitch ramps, stretch on the mix; octave, half tempo, decay, stutter, arp, random on the notes." },
  { name: "MASTER", group: "master", knobs: ["CLIP", "PUNCH", "DUCK", "REL"], what: "Soft clip, punch and the kick's duck (pump) on the whole mix." },
  { name: "TAPE", group: "master", knobs: ["TAPE", "WOW"], what: "Tape saturation and wow." },
  { name: "EQ", group: "master", knobs: ["LOW", "LO MID", "HI MID", "HIGH"], what: "Four-band EQ at 60 Hz, 250 Hz, 2 kHz, 8 kHz." },
  { name: "DJ FILTER", group: "master", knobs: ["one knob"], what: "Centre off, left low-pass, right high-pass. On GLO › MIXER's KNOB 4 (after a tap of OCT+) and on KNOB 1 with FX held." }
];
LOOM.REVERBS = ["ROOM", "SPRING", "SHIMR", "RESO", "CLOUD"];
LOOM.DIST_TYPES = ["SOFT", "HARD", "FOLD", "CRUSH", "RECT", "AMP", "RING", "STEPS", "XOR", "WOB", "SFOLD", "SAT"];

/* ---------- scales (masks from seq.c SCALE_MASK, bit 0 = root) ---------- */
LOOM.SCALES = [
  ["CHROMATIC", 0xFFF], ["MAJOR", 0xAB5], ["MINOR", 0x5AD], ["DORIAN", 0x6AD], ["MIXOLYDIAN", 0x6B5], ["PENTATONIC", 0x295],
  ["MINOR PENTA", 0x4A9], ["HARMONIC MIN", 0x9AD], ["PHRYGIAN", 0x5AB], ["LYDIAN", 0xAD5], ["LOCRIAN", 0x56B], ["MELODIC MIN", 0xAAD],
  ["BLUES", 0x4E9], ["WHOLE TONE", 0x555], ["DIM HALF-WHOLE", 0x6DB], ["DIM WHOLE-HALF", 0xB6D]
];
LOOM.scaleNotes = function (mask) { const s = []; for (let i = 0; i < 12; i++) if (mask & (1 << i)) s.push(i); return s; };
/* grooves for the rhythm lab: plain swing in JIANT (LENGTH › SWING, GLOBAL › SWING) */
LOOM.GROOVES = { "straight": { t: [0], v: [0] }, "swing": { t: [0, 12], v: [0] }, "human": { t: [0, 3, -2, 2], v: [0, -8, 4, -6] } };
LOOM.grooveAt = function (arr, i) { return arr[i % arr.length]; };

/* ---------- generator ---------- */
LOOM.GENRES = [["MINIMAL TECHNO", "128–134"], ["HARD TECHNO", "145–160"], ["HARD BASS", "150–160"], ["HOUSE", "118–126"], ["DEEP HOUSE", "120–126"],
  ["TECH HOUSE", "124–130"], ["TRIBAL", "125–132"], ["CUMBIA", "88–98"], ["REGGAETON", "94–102"], ["DEMBOW", "115–124"], ["ELECTRO", "128–135"],
  ["BREAKBEAT", "125–140"], ["DRUM & BASS", "172–176"], ["IDM GLITCH", "140–170"], ["IDM AMBIENT", "76–100"], ["IDM WEIRD", "100–130"], ["KRAUT", "118–140"],
  ["EBM", "118–138"], ["NEO CLASSIC", "70–112"], ["ELECTRO METAL", "100–140"], ["TECHNO ROCK", "125–140"], ["DREAM POP", "68–92"], ["PHONK", "130–156"],
  ["BAILE FUNK", "128–136"], ["JAZZ", "40–150"], ["HIP HOP", "136–150"], ["DUBSTEP", "138–142"], ["SHOEGAZE", "120–148"], ["METALCORE", "130–170"]];
LOOM.ARP_MODES = ["OFF", "UP", "DN", "UPDN", "RND", "ORD", "REPEAT", "DNUP", "UP+8", "CONV", "DIVG", "PINKY", "THUMB", "WALK", "CHORD", "TRNS", "HARM", "INV", "STACK2",
  "SPIRAL", "SKIP", "MIRROR", "BOUNCE", "STAIR", "CHAOS", "TRIAD", "SHUFFL"];
LOOM.CHORDS = ["OFF", "TRIAD", "7TH", "ADD9", "SUS2", "SUS4", "MAJ", "MIN", "7", "MAJ7", "MIN7", "POWER", "POP", "JAZZ", "SOUL", "DREAM", "QUART"];
LOOM.MOD_SRC = ["OFF", "LFO", "ENV", "VEL", "KEY", "RAND", "MODW", "AT", "EXPR", "M1–M4", "MSEQ", "NOISE", "PROX", "ENV2", "IN ENV", "T1–T6 ENV", "OCT+", "OCT−", "RAMP"];

/* ---------- MIDI ---------- */
LOOM.CC_SYNTH = [
  ["USB", "Class compliant, named FM-1. Notes in and out on the tracks' channels 1–6 (ROUTE CH1-6) or the selected track (SEL)."],
  ["TRS", "MIDI in only."],
  ["MIDI OUT", "KEYS, CLOCK, ALL or OFF (MENU)."],
  ["Program change", "Each track's sound on its channel. On channel 16, programs 0–3 call the sections and 16–21 the projects."],
  ["CC", "A list of CCs for each track's main controls (see the manual's MIDI chapter), and NRPN for every parameter."],
  ["MIDI LEARN", "Up to ten CCs of your own, on any knob."],
  ["Bluetooth MIDI", "Named \"JIANT FM-1\"; PROX/AIR turns how near a phone is into a modulation source."],
  ["USB HOST", "Experimental: a class-compliant keyboard or audio interface straight into the FM-1."]
];
LOOM.CC_MASTER = [];

/* ---------- versions (from the firmware's own change log, felucca.c FELUCCA_VERSION) ---------- */
LOOM.VERSIONS = [
  ["0.5–0.9", "2026", "JIANT grows out of Felucca 1.1.5.1, with SLOOP's song system: DRUM-X, ANIMAL, VOICE's words, the creatures.", true],
  ["V10.6", "2026", "EUCLID and MODES; the engine order DRUM-X ANALOG PHASE FM6 VOICE ANIMAL; MATH replaces LOFI."],
  ["V10.7", "2026", "WEST replaces NOISE; PRESETS always loads presets; the MORE pages; SEQ held as a layer."],
  ["V10.8.21", "2026-11", "DRONE CLAY."],
  ["V10.8.38", "2026-11", "The SEQ chain as it is now; GLO › MIXER's DJ FILTER on KNOB 4."],
  ["V10.8.39", "2026-11", "GEN's RADIO and MOOD.", true],
  ["V10.8.53", "2026-11", "SEQ EDIT (SEQ held): select steps, pick an action, OCT+ does it."],
  ["V10.8.54", "2026-11", "RESOUND (GLO held + A4)."],
  ["V10.8.69", "2026-11", "GEN's song plans from JIANT BYTE: two to five minutes, fills placed."],
  ["V10.8.71", "2026-11", "FX › OTT, two-band upward and downward compression."],
  ["V10.8.83", "2026-12", "The WAVE engine; user wavetables from Studio (V10.8.84).", true],
  ["V10.8.85", "2026-12", "GLO › PADS."],
  ["V10.8.86", "2026-12", "FX + KNOB 1 is the DJ FILTER; REPEAT on the beat."],
  ["V10.8.89", "2026-12", "GLO › GLOBAL ENVELOPE."],
  ["V10.8.98", "2026-12", "The euclidean ARP with per-hit modulation; eight more modes in V10.8.99."],
  ["V10.9.00", "2026-12", "User drum kits (U01–U32); ANIMAL's DOG."],
  ["V10.9.04", "2026-12", "Three or more held notes name their chord on screen."],
  ["V10.9.07", "2026-12-09", "Larger numbers and names on the knob cards. The version this guide follows.", true]
];

/* ---------- How do I… (our own phrasing) ---------- */
LOOM.HOWTO = [
  ["pick a track", "Turn ALGORITHM (T1–T4; T1–T6 with GLO › SYSTEM › TRACKS 6)."],
  ["change the sound", "Turn PRESETS on any page but the SEQ pages. There are 229 factory presets across the 13 engines."],
  ["jump to another engine", "Hold EDIT and turn PRESETS."],
  ["get a new variation of a sound", "Hold EDIT and turn SELECT (the sound dice). OCT+ keeps it, OCT− cancels."],
  ["make a whole song idea", "Hold HOME and turn SELECT (GENERATOR), pick a GENRE with KNOB 1, press OCT+, then PLAY."],
  ["undo a big change", "Hold GLO and press G4 (again: redo). Or hold REC alone and let go."],
  ["set the tempo", "Hold GLO and turn SELECT, from any page. Or GLO › GLOBAL › BPM, or tap it: GLO held + F4."],
  ["write a drum beat", "On the DRUM-X track: SEQ (STEP), black key 1–8 picks the lane, white keys toggle steps."],
  ["write notes step by step", "SEQ › STEP, stopped: press REC, play a note or chord, let go; turn KNOB 1 while holding to make it longer."],
  ["record live", "Press REC (not on STEP while stopped), then PLAY. Knob moves record as automation."],
  ["make a note longer", "SEQ › STEP, cursor on the note: turn KNOB 3 (TIME) right."],
  ["reach steps 17–64", "On a SEQ page turn PRESETS (slow: a step; fast: a bar)."],
  ["clear a step", "SEQ held + G5 (CLR STEP)."],
  ["lock a knob on one step", "On SEQ › STEP hold the step and turn a knob."],
  ["copy and paste steps", "Hold the step keys and turn SELECT to copy; hold a step key and press REC to paste."],
  ["make a step play only sometimes", "SEQ › STEP FX: ACTION TRIG (or MUTE), CONDITION 50 % or N:M."],
  ["make an even rhythm", "SEQ › EUCLID: HITS over STEPS, ROTATE."],
  ["play the sequence backwards live", "SEQ › STEP FX: hold black key 4 (REVERSE)."],
  ["use punch-in effects", "Hold FX and hold keys: repeat, reverse, freeze, tape stop…"],
  ["sweep the whole mix", "Hold FX and turn KNOB 1 (the DJ FILTER), or GLO › MIXER, tap OCT+, KNOB 4."],
  ["mute a track", "Hold GLO and tap its black key (1–6)."],
  ["solo a track", "Hold GLO and hold its white key (F3–D4)."],
  ["change the key or scale", "SCL › KEY: ROOT and SCALE."],
  ["play chords with one finger", "SCL › CHORD: pick a CHORD shape."],
  ["arpeggiate", "ARP: MODE, HITS, STEPS, OCT. A double tap of ARP holds."],
  ["route a modulation", "LFO › MOD: SLOT, SRC, DEST, AMT."],
  ["save the song", "Stop. SAVE, SELECT to PART SLOTS, KNOB 1 to the part, KNOB 4 to OCT+, press OCT+, name it, OCT+."],
  ["save quickly while playing", "Hold SAVE and press C4–F4 (parts A–D); it is written to flash when you stop."],
  ["chain parts into a song", "SAVE held + G5 (ARRANGE): OCT+ adds a row, KNOB 2 its part, KNOB 3 its bars."],
  ["save a sound", "SAVE › USER: SLOT, then SAVE."],
  ["name something", "SAVE held + C5: the keys type, phone-style."],
  ["open the MENU", "Hold HOME about 0.7 s."],
  ["stop every sound at once", "Hold PLAY about 0.7 s (PANIC)."],
  ["use 6 tracks", "GLO › SYSTEM › TRACKS 6."],
  ["update or install", "The web installer in Chrome or Edge, the FM-1 plugged straight in with a data cable."]
];

/* ---------- glossary ---------- */
LOOM.GLOSSARY = [
  ["Track", "One instrument (T1–T6). Each has its own engine, sound, effects and sequences."],
  ["Engine", "The kind of synth a track uses: DRUM-X, ANALOG, PHASE, FM6, VOICE, ANIMAL, MATH, WHEEL, WEST, STRING, ADD, WAVE or EXT."],
  ["Preset", "A saved sound. PRESETS steps through them."],
  ["Section", "One of the button groups: HOME, EDIT, SEQ, FX, GLO, ENV, LFO, SCL, ARP, SAVE."],
  ["Chain", "The pages of a section in a row. SELECT walks it."],
  ["Group / tab", "A part of a chain, shown as a tab at the top. A section button tap jumps to the next group."],
  ["Breadcrumb", "The footer line: SECTION · GROUP · page n/N. It tells you exactly where you are."],
  ["Card", "One of the four knob boxes on screen, with its name and value."],
  ["Layer", "What a button does while held: after about half a second the screen shows its MAP and the keys become shortcuts."],
  ["Sequence (SEQ A–D)", "Each track has four sequences; KNOB 1 on SEQ › STEP picks one."],
  ["Part (A–D)", "A saved state of all the music: sequences, sounds and mix. A project has four."],
  ["Project", "Six of them in flash, each with parts A–D and an arrangement."],
  ["Arrangement", "The song's rows: each plays a part for a number of bars."],
  ["Draft", "A piece the generator made that is not saved yet."],
  ["Step", "One slot of the sequence. A pattern has up to 64."],
  ["Piano roll", "SEQ › STEP on a melodic track: the steps across, the notes up and down."],
  ["Grid", "SEQ › STEP on a DRUM-X track: the eight lanes across sixteen steps."],
  ["Lane", "One drum sound's row on the grid."],
  ["Parameter lock", "A knob value held on one step only: hold the step and turn the knob."],
  ["Component", "A STEP FX action on a step: ratchet, stutter, mute, arp…, with a length and a condition."],
  ["Condition", "On which passes a component acts: a chance, the first pass, pass N of M…"],
  ["Euclidean rhythm", "Hits spread as evenly as possible over a number of steps."],
  ["Automation", "Knob moves recorded into the sequence."],
  ["Punch-in", "An effect held on a key with FX, gone when you let go."],
  ["Macro", "One knob (M1–M4) that moves several destinations."],
  ["MOD matrix", "Slots that route a source (LFO, envelope, velocity…) to a destination with an amount."],
  ["UNDO", "GLO held + G4: back from the last big change."],
  ["RESOUND", "GLO held + A4: new sounds for every track, the notes kept."],
  ["OCT+ / OCT−", "Also yes / no in questions, and the action key on many pages."],
  ["TRACKS / LOAD", "How many tracks run (4 or 6) and how much each may cost (FULL, LITE, ECO)."],
  ["DJ FILTER", "One knob on the whole mix: low-pass left, high-pass right."],
  ["Creature", "Each engine draws a creature on HOME that moves with its sound."]
];

/* ---------- combos (the key combo finder) ---------- */
LOOM.COMBOS = [
  { place: "Anywhere", does: "Song generator", keys: [["home", "HOME held"], ["select", "SELECT"]], when: "From any page. OCT+ makes a piece." },
  { place: "Anywhere", does: "Sound dice", keys: [["edit", "EDIT held"], ["select", "SELECT"]], when: "OCT+ keeps it, OCT− cancels." },
  { place: "Anywhere", does: "Next engine", keys: [["edit", "EDIT held"], ["presets", "PRESETS"]], when: "Its first sound." },
  { place: "Anywhere", does: "Tempo", keys: [["glo", "GLO held"], ["select", "SELECT"]], when: "From any page." },
  { place: "Anywhere", does: "UNDO / redo", keys: [["glo", "GLO held"], ["w9", "G4"]], when: "The last big change." },
  { place: "Anywhere", does: "UNDO (quick)", keys: [["rec", "REC held alone, let go"]], when: "Nothing touched while held." },
  { place: "Anywhere", does: "RESOUND", keys: [["glo", "GLO held"], ["w10", "A4"]], when: "New sounds, the song kept; G4 undoes." },
  { place: "Anywhere", does: "RESTART", keys: [["glo", "GLO held"], ["play", "PLAY"]], when: "From the top without stopping." },
  { place: "Anywhere", does: "PANIC", keys: [["play", "PLAY held 0.7 s"]], when: "Every sound off at once." },
  { place: "Anywhere", does: "MENU", keys: [["home", "HOME held 0.7 s"]], when: "DISPLAY, CONTROL, AUDIO, SYSTEM." },
  { place: "Anywhere", does: "Tap tempo", keys: [["glo", "GLO held"], ["w8", "F4"]], when: "Tap a few times." },
  { place: "Anywhere", does: "Mute a track", keys: [["glo", "GLO held"], ["b1", "black 1–6"]], when: "Latched." },
  { place: "Anywhere", does: "Solo a track", keys: [["glo", "GLO held"], ["w1", "F3–D4"]], when: "While held." },
  { place: "Anywhere", does: "Punch-in effects", keys: [["fx", "FX held"], ["w1", "a key"]], when: "While held. KNOB 1 is the DJ FILTER." },
  { place: "Anywhere", does: "Lock the FX layer", keys: [["fx", "FX held until the map, then let go"]], when: "[FX] LOCKED; FX again unlocks." },
  { place: "Anywhere", does: "Save the part playing", keys: [["save", "SAVE held"], ["octup", "OCT+"]], when: "Written to flash on stop." },
  { place: "Anywhere", does: "Save into part A–D", keys: [["save", "SAVE held"], ["w5", "C4–F4"]], when: "Asks before overwriting music." },
  { place: "Anywhere", does: "Play part A–D", keys: [["save", "SAVE held"], ["w1", "F3–B3"]], when: "Waits for the bar line." },
  { place: "Anywhere", does: "ARRANGE", keys: [["save", "SAVE held"], ["w16", "G5"]], when: "The song's rows." },
  { place: "Anywhere", does: "NAME", keys: [["save", "SAVE held"], ["w12", "C5"]], when: "On PART SLOTS, PROJECTS, USER." },
  { place: "Anywhere", does: "Clear a part's automation", keys: [["rec", "REC held"], ["edit", "a section button"]], when: "EDIT, FX, ENV, LFO, SCL, ARP or GLO. No question asked." },
  { place: "Anywhere", does: "Vibrato", keys: [["w5", "a note held"], ["octdown", "OCT−"]], when: "Fades in like a mod wheel." },
  { place: "Anywhere", does: "Pitch bend", keys: [["w5", "a note held"], ["octup", "OCT+"]], when: "Up 2 semitones by default." },
  { place: "Anywhere", does: "Momentary tweak", keys: [["edit", "EDIT held"], ["k1", "a knob"]], when: "Springs back when EDIT is let go." },
  { place: "SEQ pages", does: "SEQ EDIT", keys: [["seq", "SEQ held"]], when: "KNOB 1/2 the selection, 3 the ACTION, 4 its amount, OCT+ does it." },
  { place: "SEQ pages", does: "Clear the cursor step", keys: [["seq", "SEQ held"], ["w16", "G5"]], when: "Its locks too." },
  { place: "SEQ pages", does: "RESYNC", keys: [["seq", "SEQ held"], ["play", "PLAY"]], when: "While playing: every track from step 1 on the next bar." },
  { place: "SEQ pages", does: "Clear all sequences", keys: [["seq", "SEQ held"], ["rec", "REC"]], when: "It asks first." },
  { place: "SEQ pages", does: "Copy steps", keys: [["w1", "step keys held"], ["select", "SELECT"]], when: "Then a step key + REC pastes." },
  { place: "SEQ pages", does: "Clear steps", keys: [["w1", "step keys held"], ["edit", "EDIT"]], when: "" },
  { place: "SEQ › STEP", does: "Parameter lock", keys: [["w1", "a step held"], ["k1", "a knob"]], when: "" },
  { place: "First EDIT page", does: "GAIN", keys: [["octup", "OCT+ held"], ["k4", "KNOB 4"]], when: "0–12 dB." },
  { place: "Power-on", does: "Calibration", keys: [["octdown", "OCT−"], ["octup", "OCT+ held at power-on"]], when: "" },
  { place: "Power-on", does: "PANEL A", keys: [["octdown", "OCT−"], ["save", "SAVE held at power-on"]], when: "For screens that look washed out with B." },
  { place: "Running", does: "Update mode (UBOOT)", keys: [["octdown", "OCT−"], ["octup", "OCT+ held 5 s"]], when: "Let go during the countdown to cancel." }
];
