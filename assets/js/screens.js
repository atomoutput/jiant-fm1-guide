/* JIANT FM guide: the screen explainer (point at any part of a real screen) and the combo finder.
   The screens are JIANT FM V10.9.07 running in its own emulator (built from the GPL-3.0 source); every part's place is
   in the screen's own 240 x 240 pixels. The layout follows the manual's "LENTE" skin: header, tabs, four knob cards,
   the panel, the footer. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const NOTE = ["F3", "F#3", "G3", "G#3", "A3", "A#3", "B3", "C4", "C#4", "D4", "D#4", "E4", "F4", "F#4", "G4", "G#4", "A4", "A#4", "B4", "C5", "C#5", "D5", "D#5", "E5", "F5", "F#5", "G5"];
  const keyName = (id) => {
    const m = /^([wb])(\d+)$/.exec(id); if (!m) return null;
    const arr = m[1] === "w" ? LOOM.WHITE_K || [] : LOOM.BLACK_K || [];
    const semi = arr[+m[2] - 1];
    return (m[1] === "w" ? "white key " : "black key ") + m[2] + (semi != null && NOTE[semi] ? " (" + NOTE[semi] + ")" : "");
  };
  const NAME = (id) => ({ k1: "KNOB 1", k2: "KNOB 2", k3: "KNOB 3", k4: "KNOB 4", select: "SELECT", algorithm: "ALGORITHM", presets: "PRESETS",
    master: "MASTER", octdown: "OCT−", octup: "OCT+", sel: "SCL", play: "PLAY/STOP" })[id] || keyName(id) || id.toUpperCase();

  /* ---------- the parts every page shares ---------- */
  const CARD_X = [3, 62, 121, 180];
  /* o: { sec (the section's button id), song (header shows the project), tabs: what the tabs are, cards: [[name, what], …] or null,
         noTabs, foot: footer words, bars: true when the footer has step bars } */
  function common(o) {
    const sec = o.sec, SEC = NAME(sec);
    const P = [
      { id: "trk", r: [1, 1, 17, 20], name: "Track number", what: "The selected track (1–6) in its own colour. The selected track is the one the keys play and the knobs edit.", how: "Turn ALGORITHM to pick another track.", hl: ["algorithm"], rel: ["mid"] },
      { id: "state", r: [19, 1, 12, 20], name: "Play state", what: "A grey square while stopped, an orange triangle while playing, violet while it counts in.", how: "PLAY/STOP starts and stops. Hold PLAY about 0.7 s for PANIC (every sound off).", hl: ["play"] },
      { id: "bpm", r: [32, 1, 34, 20], name: "Tempo (BPM)", what: "Beats per minute, in violet; orange while it changes. A REC dot appears just after it while a track is armed.", how: "Hold GLO and turn SELECT, from any page.", hl: ["glo", "select"] },
      o.map ? { id: "mid", r: [68, 1, 134, 20], name: o.map, what: "The layer you're holding: " + o.map + ". While a button is held the keys and knobs do that layer's jobs, and this map shows them after about half a second.", how: "Let go of the button and the page you were on comes back.", hl: [sec] } :
      { id: "mid", r: [68, 1, 134, 20], name: "What the page is of", what: o.song ? "On the song's pages (SAVE, ARRANGE, TOOLS, GLOBAL) the project: P1 and its name. Messages such as SAVED appear here for a moment." : "The track, its engine or its sound (TRACK 2 / ANALOG, DRUM ACOUSTIC). Messages such as SAVED or T3 MUTED appear here for a moment, and with three or more notes held on a melodic track it names the chord.", how: o.song ? "SAVE › PROJECTS picks the project; hold SAVE and press C5 to NAME it." : "ALGORITHM changes the track; PRESETS changes its sound.", hl: o.song ? ["save"] : ["algorithm", "presets"], rel: ["trk"] },
      { id: "load", r: [204, 1, 16, 20], name: "Load", what: "How much of the audio time the sound takes, 0–99 (the manual's \"load\"). It only moves once it changes by 3.", how: "If it runs high, GLO › SYSTEM has LOAD (FULL, LITE, ECO) and TRACKS 4 or 6.", hl: ["glo"] },
      { id: "batt", r: [220, 1, 20, 20], name: "Battery", what: "The battery; violet while USB powers the FM-1.", how: "", hl: [] },
    ];
    if (!o.noTabs) P.push({ id: "tabs", r: [0, 23, 240, 17], name: "Tabs: the " + SEC + " groups", what: (o.tabs || "The groups of the " + SEC + " section.") + " The one you're in is filled violet; a dot a page sits under each.", how: "Turn SELECT to walk the pages one by one; tap " + SEC + " to jump to the next group.", hl: [sec, "select"], rel: ["crumb"] });
    (o.cards || []).forEach((c, i) => {
      if (!c) return;
      P.push({ id: "k" + (i + 1), r: [CARD_X[i], 41, 57, 40], name: "KNOB " + (i + 1) + ": " + c[0], what: c[1], how: c[2] || "Turn KNOB " + (i + 1) + ". The card you turn lights orange; a name in violet means the value is locked or automated.", hl: ["k" + (i + 1)] });
    });
    if (o.bars) P.push({ id: "bars", r: [2, 226, 90, 14], name: "Step bars", what: "The bar you edit, four small bars under each card's place: a lit one has a note or hit, the short orange mark is where the cursor is.", how: "PRESETS moves the step cursor on SEQ pages (slowly a step, fast a whole bar).", hl: ["presets"], rel: ["crumb"] });
    P.push({ id: "crumb", r: o.bars ? [92, 226, 104, 14] : [2, 226, 194, 14], name: "Breadcrumb", what: o.foot || "Where you are, SECTION · GROUP · page; the page's name shows here (" + (o.page || "the page") + ").", how: "Lost? Tap HOME to go back to the creatures, or read the crumb: the live screen explainer in the FM-1 dock reads it for you.", hl: ["home"], rel: ["pos", "tabs"] });
    if (o.pos !== false) P.push({ id: "pos", r: [196, 226, 44, 14], name: "Page number", what: "This page's place in the section's chain of pages (" + (o.pos || "n/N") + ").", how: "SELECT walks the chain; it stops at the first and last page.", hl: ["select"], rel: ["crumb"] });
    return P;
  }
  const K = (name) => { const p = LOOM.PAGES && LOOM.PAGES[name]; return p ? p.k : []; };

  const SCREENS = [
    { id: "home", img: "x-home", title: "HOME (the creatures)", ctx: "drumplay", lead: "Where the FM-1 starts: one creature per track, drawn by its engine and shaped by its four knobs. Here T1, the drum kit, is selected.",
      parts: [
        { id: "c1", r: [0, 92, 52, 66], name: "Creature 1: the selected track", what: "T1 DRUM ACOUSTIC. The selected track is drawn bigger, its number in violet. Each creature swells and heats up with its own sound, and its eyes shut on a hit.", how: "Turn ALGORITHM to select another creature; play the keys to hear it.", hl: ["algorithm"], rel: ["k1", "k2", "k3", "k4"] },
        { id: "c2", r: [92, 86, 40, 42], name: "Creature 2", what: "T2 ANALOG PLUCK. Its species comes from its engine (ANALOG), its shape from its four HOME knobs.", how: "Turn ALGORITHM to 2 to make it the selected track.", hl: ["algorithm"] },
        { id: "c4", r: [56, 156, 50, 48], name: "Creature 4", what: "T4 FM6 FM BASS. A muted track falls asleep: a dim outline with its eyes shut.", how: "Hold GLO and press black key 4 to mute or unmute it.", hl: ["glo", "b4"] },
        { id: "c56", r: [118, 128, 102, 76], name: "Creatures 5 and 6 (asleep)", what: "With the default TRACKS 4, T5 and T6 are off and drawn asleep, like a muted track.", how: "GLO › SYSTEM › TRACKS 6 wakes them (ALGORITHM then reaches T6).", hl: ["glo"] },
      ].concat(common({ sec: "home", page: "ECOSYSTEM", pos: "1/12", tabs: "HOME's groups: ECO (ECOSYSTEM, LIFE, MACROS), BEING, SONG (JAM, TAKE, ARRANGE) and GENE (the song generator).",
        cards: [["MORPH", "On HOME the four cards are the selected track's four most useful engine controls. For DRUM-X: MORPH moves the kit between each sound's A and B sides."],
          ["TUNE", "The kit's tuning (T1's HOME knob 2)."], ["TONE", "Darker or brighter kit."], ["DECAY", "How long every hit rings."]] })) },

    { id: "drum", img: "x-drum", title: "SEQ › STEP (the drum grid)", ctx: "grid", lead: "On a DRUM-X track SEQ › STEP is a grid: eight lanes, the 16 steps of one bar. This is the first jam's beat on T1.",
      parts: [
        { id: "strip", r: [4, 83, 58, 18], name: "The pattern's bars", what: "A small strip of the pattern's bars; the one you edit is tinted.", how: "PRESETS moves the cursor along the pattern, a bar at a time when turned fast.", hl: ["presets"], rel: ["cursor"] },
        { id: "lanes", r: [2, 103, 20, 120], name: "Lanes", what: "The kit's eight sounds: BD kick, SD snare, CP clap, CH closed hat, OH open hat, TM tom, RS rim, CB cowbell. The lit one (CH) is the lane the white keys write.", how: "Press black keys 1–8 to pick the lane (KNOB 2, LANE, too).", hl: ["b1", "b2", "b3", "b4", "k2"], rel: ["hits"] },
        { id: "hits", r: [22, 103, 216, 120], name: "Hits", what: "A dot is an empty step, an orange ball a hit. Each white key is one of the bar's 16 steps, left to right.", how: "Tap a white key to put a hit on that step of the lit lane, or take it off. Hold black key 9 while tapping for an accent.", hl: ["w1", "w5", "w9", "w13", "b9"], rel: ["lanes", "cursor"] },
        { id: "cursor", r: [222, 150, 16, 16], name: "Step cursor", what: "The ringed hit is the cursor step (15 of 16, as KNOB 1's card says). A held step plus a knob writes a parameter lock there.", how: "PRESETS moves the cursor; black keys 10 and 11 page back and on.", hl: ["presets", "b10", "b11"], rel: ["k1"] },
      ].concat(common({ sec: "seq", page: "STEP", pos: "1/17", bars: true, tabs: "SEQ's groups: STEP, PAT, EUCLID, HEAD, SFX, AUTO, GEN, CLAY.",
        cards: [["SEQ", "The track's sequence A–D, with the cursor's step (A 15/16)."], ["LANE", "The lane the keys write: here HH CL, the closed hat."], ["HIT", "Whether the cursor step has a hit on that lane."], ["ACC", "The cursor step's accent."]] })) },

    { id: "roll", img: "x-roll", title: "SEQ › STEP (the piano roll)", ctx: "notes", lead: "On a melodic track SEQ › STEP is a piano roll. This is T2's bass line from the first jam.",
      parts: [
        { id: "strip", r: [4, 83, 58, 18], name: "The pattern's bars", what: "The pattern's bars, small; the one you edit is tinted.", how: "PRESETS moves the cursor along the pattern.", hl: ["presets"], rel: ["cursor"] },
        { id: "keys", r: [2, 103, 20, 122], name: "Rows of the roll", what: "The roll shows 30 semitones, one row each, the rows in the scale tinted. A key held on the track marks its row at the left.", how: "OCT− and OCT+ shift the keys (and so what you write) by an octave.", hl: ["octdown", "octup"], rel: ["notes"] },
        { id: "notes", r: [22, 134, 80, 56], name: "Notes", what: "Each bar is a note: its row is its pitch, its length its length in steps. A step holds up to four notes (a chord).", how: "Step record: stopped on this page, press REC and play a note; KNOB 3 (TIME) makes a note longer or shorter.", hl: ["rec", "k3"], rel: ["k2", "k3"] },
        { id: "cursor", r: [138, 103, 16, 122], name: "Step cursor", what: "The frame round a column is the cursor step (10 of 16 here). The cards edit this step.", how: "Turn PRESETS: slowly a step, fast a whole bar. The step keys move it too.", hl: ["presets"], rel: ["k1", "k4"] },
      ].concat(common({ sec: "seq", page: "STEP", pos: "1/17", bars: true, tabs: "SEQ's groups: STEP, PAT, EUCLID, HEAD, SFX, AUTO, GEN, CLAY.",
        cards: [["SEQ", "The track's sequence A–D (here A) and the cursor's step, 10 of 16."], ["NOTE", "The cursor step's note; KNOB 2 transposes it. -- means no note."], ["TIME", "The note's length: REST ← TIE ← NOTE → 2 ST … 16 ST. REST clears the step."], ["VEL", "The step's velocity, 1–127 (96 when none was recorded); past 127: ACC, SLD, A+S."]] })) },

    { id: "edit", img: "x-edit", title: "EDIT (an engine's page)", ctx: "notes", lead: "EDIT is the sound. Its first page is the engine's own: here T2's ANALOG engine, its OSC page.",
      parts: [
        { id: "being", r: [80, 110, 82, 86], name: "The engine's creature", what: "ANALOG's creature, alive with the sound: it moves as you play and turn the knobs. Each engine draws its own.", how: "Play the keys and watch it react; hold EDIT and turn SELECT to roll the sound dice.", hl: ["edit", "select"] },
      ].concat(common({ sec: "edit", page: "OSC", pos: "1/6", tabs: "EDIT's groups: SOUND (the engine's pages), TONE (FILTER), FOCUS and PLAY.",
        cards: [["WAVE", "SAW, SQR, TRI, SIN, PWM, SYNC, RING, SAW3, PLS3."], ["DETUNE", "Oscillator 2 against oscillator 1, in cents."], ["MIX", "The two oscillators' balance."], ["INT", "Oscillator 2's interval, ±24 semitones."]] })) },

    { id: "filter", img: "x-filter", title: "EDIT › TONE (the filter)", ctx: "notes", lead: "Every engine has the same filter page. The curve is the filter: what passes and what is cut.",
      parts: [
        { id: "curve", r: [8, 100, 226, 112], name: "Filter curve", what: "LP · PER VOICE: a low-pass filter, one per voice. Left is low, right high (100, 1K, 10K Hz). The ball is the cutoff; the bump at it is the resonance.", how: "KNOB 2 moves the cutoff, KNOB 3 raises the bump. Hold OCT+ and turn KNOB 2 for KEY TRK.", hl: ["k2", "k3", "octup"], rel: ["k2", "k3"] },
      ].concat(common({ sec: "edit", page: "FILTER", pos: "3/6", tabs: "EDIT's groups: SOUND, TONE, FOCUS, PLAY.",
        cards: [["TYPE", "LP, HP, BP, COMB, COMB−."], ["CUT-HZ", "The cutoff, in hertz."], ["RES", "Resonance: a whistle at the cutoff."], ["IMAGE", "The filter's stereo image."]] })) },

    { id: "fx", img: "x-fx", title: "FX › SENDS", ctx: "notes", lead: "FX starts on the track's own sends: how much of it goes to the shared chorus, delay and reverb, and its distortion.",
      parts: [
        { id: "tubes", r: [20, 100, 210, 62], name: "The four sends as tubes", what: "CHOR, DLY, REV, DIST: each tube fills with its amount. All 0 % here: the track is dry.", how: "Turn KNOB 1–4.", hl: ["k1", "k2", "k3", "k4"], rel: ["k1", "k2", "k3", "k4"] },
        { id: "dist", r: [2, 172, 100, 50], name: "Distortion curve", what: "The distortion's shape (TYPE SOFT here) and its TONE. A flat line with a soft bend means little or no colour.", how: "Turn SELECT to the next page, DIST, for its type and tone.", hl: ["select"] },
      ].concat(common({ sec: "fx", page: "SENDS", pos: "1/21", tabs: "FX's groups: TRACK, BUSES, DELAY, REV, CHO and on (slicer, pitch, master).",
        cards: [["CHORUS", "The send to the shared chorus."], ["DLY", "The send to the shared delay."], ["REV", "The send to the shared reverb."], ["DIST", "The track's own distortion."]] })) },

    { id: "glo", img: "x-glo", title: "GLO › MIXER", ctx: "glo", lead: "The mixer: one fader per track. KNOB 1–3 work on the selected track; KNOB 4 is the tempo here.",
      parts: [
        { id: "faders", r: [2, 100, 166, 108], name: "Faders", what: "One tube per track, its name on top (ACOUS, PLUCK, INIT, FM). The ball is the track's level, the number under it its dB. The selected track's ball is ringed.", how: "ALGORITHM picks the track; KNOB 1 sets its level.", hl: ["algorithm", "k1"], rel: ["k1"] },
        { id: "off", r: [168, 100, 70, 108], name: "Tracks that are off", what: "With TRACKS 4, T5 and T6 are greyed and say OFF.", how: "GLO › SYSTEM › TRACKS 6 turns them on.", hl: ["glo"] },
      ].concat(common({ sec: "glo", page: "MIXER", pos: "2/8", tabs: "GLO's groups: PADS, MIXER, SETUP (GLOBAL, SYSTEM, KEY SPLIT) and ENV (GLOBAL ENVELOPE).",
        cards: [["LEVEL-DB", "The selected track's level."], ["PAN", "Its place left to right."], ["MUTE", "Mutes it."], ["BPM", "The tempo; a tap of OCT+ switches this card to the master DJ FILTER."]] })) },

    { id: "scl", img: "x-scl", title: "SCL › KEY", ctx: "notes", lead: "The song's key, for every melodic track: a root and a scale, and how played notes are pulled into it.",
      parts: [
        { id: "name", r: [4, 86, 232, 22], name: "Key and scale", what: "C CHROMATIC: every note is allowed, the default.", how: "KNOB 1 the root, KNOB 2 the scale (16 of them). Hold SCL and press a key to set the root to that note.", hl: ["k1", "k2", "sel"], rel: ["chips"] },
        { id: "chips", r: [4, 110, 232, 24], name: "The scale's notes", what: "The 12 notes; the root is ringed, the ones in the scale lit.", how: "Change KNOB 2 and watch notes drop out.", hl: ["k2"], rel: ["kb"] },
        { id: "kb", r: [4, 138, 232, 86], name: "Keyboard", what: "The keys coloured by note; the numbers show which ones are in the scale.", how: "With QUANT on SNAP or WHITE, the keys are pulled into the scale as you play.", hl: ["k3"] },
      ].concat(common({ sec: "sel", page: "KEY", pos: "1/3", tabs: "SCL's groups: KEY, CHORD, HARMONY.",
        cards: [["ROOT", "The key's root note."], ["SCALE", "One of 16 scales."], ["QUANT", "OFF, SNAP, WHITE or SEQ: how notes are pulled into the scale."], ["ALL TRK", "Transposes every track's sequence at once."]] })) },

    { id: "env", img: "x-env", title: "ENV (the envelope)", ctx: "notes", lead: "The track's amp envelope: how each note starts, holds and fades.",
      parts: [
        { id: "curve", r: [8, 92, 228, 112], name: "Envelope curve", what: "Attack up (A), decay down (D) to the sustain level (S), and release (R) after you let go. Times are in ms.", how: "KNOB 1 attack, KNOB 2 decay, KNOB 3 sustain, KNOB 4 release.", hl: ["k1", "k2", "k3", "k4"], rel: ["k1", "k2", "k3", "k4"] },
      ].concat(common({ sec: "env", page: "ENV", pos: "1/3", tabs: "ENV's only group: ENV, ENV DEST and ENV 2.",
        cards: [["ATK-MS", "Attack: how fast the note starts."], ["DEC-MS", "Decay: how fast it falls to the sustain."], ["SUS", "Sustain: the level held while the key is down. 0 % makes a pluck."], ["REL", "Release: how long it rings after you let go."]] })) },

    { id: "lfo", img: "x-lfo", title: "LFO", ctx: "notes", lead: "A slow wave that moves the sound by itself. Where it goes is on LFO DEST, two pages on.",
      parts: [
        { id: "wave", r: [4, 92, 232, 120], name: "The wave running", what: "1.18 HZ · SIN · TRIG: the LFO's shape running live, the dot where it is now (PHASE and VALUE).", how: "KNOB 2 changes the wave: SIN, TRI, SAW, SQR, S&H, DRIFT.", hl: ["k2"], rel: ["k1", "k2"] },
      ].concat(common({ sec: "lfo", page: "LFO", pos: "2/6", tabs: "LFO's groups: MODULATION (the MOD matrix), LFO and MOD SEQ.",
        cards: [["RATE-HZ", "How fast it cycles."], ["WAVE", "SIN, TRI, SAW, SQR, S&H, DRIFT."], ["MODE", "TRIG restarts with each note; FREE runs on."], ["FADE-MS", "How long it takes to fade in."]] })) },

    { id: "arp", img: "x-arp", title: "ARP", ctx: "notes", lead: "A euclidean arpeggiator: hold notes and it plays them as a rhythm. It's off until MODE is set.",
      parts: [
        { id: "sum", r: [4, 92, 232, 120], name: "ARP OFF", what: "The summary line reads MODE · rate · octaves (OFF · 1/16 · OCT 1). With a MODE on, the hits are drawn here.", how: "Turn KNOB 1 to pick one of 26 modes. A double tap of ARP is HOLD.", hl: ["k1", "arp"], rel: ["k1"] },
      ].concat(common({ sec: "arp", page: "ARP", pos: "1/2", tabs: "ARP's group: ARP and its MOD page.",
        cards: [["MODE", "26 kinds, or OFF."], ["HITS", "How many notes in the pattern."], ["STEPS", "Over how many steps (the euclidean spread)."], ["OCT", "How many octaves it climbs."]] })) },

    { id: "save", img: "x-save", title: "SAVE › PROJECTS", ctx: "save", lead: "SAVE opens on PROJECTS: six projects, each with its four parts A–D.",
      parts: [
        { id: "grid", r: [2, 90, 236, 130], name: "Projects 1–6", what: "One box per project, its parts A–D inside. The violet one is the project you're in; the ringed part is the one playing.", how: "KNOB 1 picks a project.", hl: ["k1"], rel: ["k1"] },
      ].concat(common({ sec: "save", song: true, page: "PROJECTS", pos: "3/5", tabs: "SAVE's groups: TOOLS, PROJECT (PART SLOTS, PROJECTS) and SOUND (USER, PRESETS).",
        cards: [["PROJECT", "Which project the actions work on."], ["LOAD", "Load it: turn to OCT+, then press OCT+."], ["ERASE", "Erase it (it asks first)."], ["SAVE", "Save into it, as SONG or as LOOP into one part. Stop first: saving waits for STOP."]] })) },

    { id: "gen", img: "x-gen", title: "HOME › GENERATOR", ctx: "notes", lead: "The song generator: pick a genre and a form, press OCT+, and it writes a whole piece into the parts.",
      parts: [
        { id: "parts", r: [2, 85, 236, 52], name: "Parts A–D", what: "The four parts the piece goes into, EMPTY until it's made.", how: "Press OCT+ to make a piece; OCT− goes back to what was there.", hl: ["octup", "octdown"], rel: ["hint"] },
        { id: "hint", r: [2, 210, 236, 14], name: "What OCT does here", what: "READY · OCT+ NEW · OCT− BACK.", how: "Undo is GLO held + G4 if you change your mind later.", hl: ["octup", "octdown"] },
      ].concat(common({ sec: "home", page: "GENERATOR 1", pos: "9/12", tabs: "HOME's groups: ECO, BEING, SONG and GENE (here).",
        cards: [["GENRE", "EXPLORE, RANDOM or one of 29 genres."], ["SEED", "A number: the same seed gives the same piece."], ["ENERGY", "How busy and loud."], ["FORM", "LOOP, PARTS, SONG or MY LOOP."]] })) },

    { id: "song", img: "x-song", title: "HOME › SONG › JAM", ctx: "notes", lead: "Play each track's sequences A–D live and pick when they switch.",
      parts: [
        { id: "grid", r: [2, 86, 236, 136], name: "Tracks × sequences", what: "One row per track (T1–T6), one column per sequence A–D. The ringed cell is the selected track's sequence.", how: "KNOB 1 picks the track, KNOB 2 the part; REC here records a take.", hl: ["k1", "k2", "rec"], rel: ["k1", "k2"] },
      ].concat(common({ sec: "home", song: true, page: "JAM", pos: "6/12", tabs: "HOME's groups: ECO, BEING, SONG (JAM, TAKE, ARRANGE) and GENE.",
        cards: [["TRACK", "Which track's row you work on."], ["PART", "Its sequence A–D."], ["SWITCH", "When a change happens (here at the next 1/16)."], ["TAKE", "The take you recorded (FREE: none yet)."]] })) },

    { id: "rec", img: "x-rec", title: "Step recording", ctx: "notes", lead: "Stopped on SEQ › STEP, press REC: each note or chord you play goes into the cursor step, and the cursor moves on.",
      parts: [
        { id: "msg", r: [68, 1, 134, 20], name: "KEYS WRITE STEPS", what: "The header says the keys now write steps. The red dot after the tempo is the armed track.", how: "Press REC again to stop step recording.", hl: ["rec"] },
        { id: "pill", r: [62, 203, 116, 14], name: "Reminder pill", what: "KEYS WRITE STEPS also shows over the roll, so you know the keys write.", how: "While keys are held, KNOB 1 sets how many steps the note lasts.", hl: ["k1"] },
        { id: "cursor", r: [22, 115, 14, 96], name: "Step cursor", what: "The frame is the step your next note goes into.", how: "PRESETS moves it. The manual says SELECT does too while step recording; in V10.9.07 it walked the pages (unverified on hardware).", hl: ["presets"] },
      ].concat(common({ sec: "seq", page: "STEP", pos: "1/17", tabs: "SEQ's groups: STEP, PAT, EUCLID, HEAD, SFX.",
        cards: [["SEQ", "The sequence and the cursor step (A 1/16)."], ["NOTE", "The cursor step's note (-- empty)."], ["TIME", "Its length (REST: nothing yet)."], ["VEL", "Its velocity, 96 by default."]] }).filter((p) => p.id !== "mid")) },

    { id: "stepfx", img: "x-stepfx", title: "SEQ › STEP FX", ctx: "live", lead: "Step effects: give the cursor step an action (a ratchet, a jump…) and a condition. The black keys bend the sequence live here.",
      parts: [
        { id: "grid", r: [2, 103, 236, 120], name: "The grid with the cursor", what: "The same grid as STEP; a step with a component gets a small mark on top.", how: "PRESETS moves the cursor; hold a black key to bend how the sequence walks, live (let go and it's back in phase).", hl: ["presets", "b1"] },
      ].concat(common({ sec: "seq", page: "STEP FX", pos: "9/17", bars: true, tabs: "SEQ's groups; SFX (step effects) is lit.",
        cards: [["ACTION", "What the step does (OFF here)."], ["LENGTH", "How long the action lasts."], ["COND", "When it happens (a condition)."], null] })) },

    { id: "fxmap", img: "x-fxmap", title: "FX held (punch-in map)", ctx: "fx", lead: "Hold FX for about half a second and the map shows what every key does while FX is held: punch-in effects, gone when you let go.",
      parts: [
        { id: "chips", r: [2, 86, 236, 116], name: "Punch-in effects", what: "One chip per key, in key order: repeats (RPT 1/8 …), REVERSE, FREEZE, TAPE STOP, stutters, pitch up and down, STRETCH and more.", how: "Keep FX held and press a key; let go of the key and it stops.", hl: ["fx", "w1", "w2", "b1"] },
        { id: "tracks", r: [2, 202, 236, 18], name: "Tracks", what: "T1–T6: which tracks the punch-in effects work on.", how: "", hl: ["fx"] },
      ].concat(common({ sec: "fx", map: "[FX] HOLD", page: "MAP", noTabs: true, pos: false, foot: "MAP: you're looking at a layer map. Hold FX until it shows and let go to keep it open ([FX] LOCKED); FX again unlocks.",
        cards: [["DJ FILT", "KNOB 1 with FX held: the master DJ filter."], ["M2 REV", "Macro 2, by default the reverb."], ["M3 DLY", "Macro 3, by default the delay."], ["M4 DIST", "Macro 4, by default the distortion."]] })) },

    { id: "glomap", img: "x-glomap", title: "GLO held (the mix map)", ctx: "glo", lead: "Hold GLO: the keys mute, solo, tap the tempo, undo and resound.",
      parts: [
        { id: "black", r: [2, 86, 236, 56], name: "Black keys", what: "MUTE T1–T6 (latched: press again to unmute), then KICK, SNARE, HAT, PERC: the DRUM-X groups' mutes.", how: "Keep GLO held and press a black key.", hl: ["glo", "b1", "b2", "b7"] },
        { id: "white", r: [2, 142, 236, 80], name: "White keys", what: "SOLO T1–T6 while held, UNMUTE (everything), TAP tempo, UNDO and RESOUND (new sounds, notes kept).", how: "GLO held + G4 is UNDO (again: redo).", hl: ["glo", "w1", "w7", "w8", "w9", "w10"] },
      ].concat(common({ sec: "glo", map: "[GLO] SET", page: "MAP", noTabs: true, pos: false, foot: "MAP: the GLO layer.",
        cards: [["LEVEL-DB", "With GLO held, the knobs are the levels of T1–T4."], ["LEVEL-DB", "T2's level."], ["LEVEL-DB", "T3's level."], ["LEVEL-DB", "T4's level."]] })) },

    { id: "savemap", img: "x-savemap", title: "SAVE held (the song map)", ctx: "save", lead: "Hold SAVE: the keys play and store the parts A–D, name, and reach the song pages.",
      parts: [
        { id: "white", r: [2, 86, 236, 136], name: "Keys", what: "PLAY A–D (F3–B3), SAVE A–D (C4–F4), NAME (C5), PART (D5: what PLAY plays), SONG REC (E5) and ARRANGE (G5).", how: "Keep SAVE held and press a key. SAVE held + OCT+ saves into the part playing.", hl: ["save", "w1", "w5", "w12", "w16"] },
      ].concat(common({ sec: "save", map: "[SAVE] SONG", page: "MAP", noTabs: true, pos: false, foot: "MAP: the SAVE layer.",
        cards: [["SONG", "The song's own cards on this layer (their details are unverified)."], ["PART", "The part."], ["PLAY", "PART or SONG: what PLAY plays."], ["REC", "Song recording."]] })) },

    { id: "pads", img: "x-pads", title: "GLO › PADS", ctx: "pads", lead: "White keys 1–6 become pads, one per track: play, mute or restart tracks live.",
      parts: [
        { id: "tracks", r: [2, 86, 236, 136], name: "Pads T1–T6", what: "PADS PLAY THEIR TRACKS. Black 1 + a pad resets it, black 2 + a pad mutes it.", how: "Press white keys 1–6.", hl: ["w1", "w2", "w3", "w4", "b1", "b2"] },
      ].concat(common({ sec: "glo", page: "PADS", pos: "1/8", tabs: "GLO's groups: PADS, MIXER, SETUP, ENV.",
        cards: [["MODE", "PLAY, MUTE or RESET."], ["START", "How a pad starts its track (RESTART)."], ["QUANT", "When a press takes effect (1/16)."], ["LATCH", "Whether a pad stays on after you let go."]] })) },
  ];

  /* a part may only point at parts this screen has */
  SCREENS.forEach((s) => s.parts.forEach((p) => { if (p.rel) p.rel = p.rel.filter((r) => s.parts.some((q) => q.id === r)); }));

  /* ---------- the combos (the manual's, checked on V10.9.07 where the emulator can show them) ---------- */
  const C = (place, keys, does, when, hl, shot, ctx) => ({ place, keys, does, when, hl, shot, ctx });
  const COMBOS = [
    C("Anywhere", [["hold", "HOME"], ["turn", "SELECT"]], "Song generator", "Make a whole piece: pick a genre, then OCT+.", ["home", "select"], "x-gen"),
    C("Anywhere", [["hold", "HOME"], ["wait", "0.7 s"]], "MENU", "DISPLAY, CONTROL, AUDIO, SYSTEM settings.", ["home"], ""),
    C("Anywhere", [["hold", "EDIT"], ["turn", "SELECT"]], "Sound dice", "A new variation of the sound; OCT+ keeps it, OCT− cancels.", ["edit", "select"], "x-edit"),
    C("Anywhere", [["hold", "EDIT"], ["turn", "PRESETS"]], "Next engine", "Jump to the first sound of the next engine.", ["edit", "presets"], "x-edit"),
    C("Anywhere", [["hold", "EDIT"], ["turn", "a knob"]], "Momentary tweak", "Turn as many knobs as you like; they glide back when you let go of EDIT.", ["edit", "k1"], ""),
    C("Anywhere", [["hold", "EDIT"], ["press", "F3"]], "INIT the sound", "Back to the engine's defaults, dry (it asks first; steps stay).", ["edit", "w1"], ""),
    C("Anywhere", [["hold", "EDIT"], ["press", "G3"]], "RECALL the sound", "The sound as the part stored it (it asks first).", ["edit", "w2"], ""),
    C("Anywhere", [["hold", "GLO"], ["turn", "SELECT"]], "Tempo", "Change the BPM from any page.", ["glo", "select"], "x-glomap", "glo"),
    C("Anywhere", [["hold", "GLO"], ["press", "F4"]], "Tap tempo", "Tap a few times; it follows from the third tap.", ["glo", "w8"], "x-glomap", "glo"),
    C("Anywhere", [["hold", "GLO"], ["press", "G4"]], "UNDO (again: redo)", "The last big change went wrong.", ["glo", "w9"], "x-glomap", "glo"),
    C("Anywhere", [["hold", "REC"], ["wait", "let go"]], "UNDO, quick", "REC held alone and let go, nothing else touched.", ["rec"], ""),
    C("Anywhere", [["hold", "GLO"], ["press", "A4"]], "RESOUND", "New sounds for the whole song, its notes kept; G4 undoes.", ["glo", "w10"], "x-glomap", "glo"),
    C("Anywhere", [["hold", "GLO"], ["press", "PLAY"]], "RESTART", "Back to the top without stopping.", ["glo", "play"], "x-glomap", "glo"),
    C("Anywhere", [["hold", "PLAY"], ["wait", "0.7 s"]], "PANIC", "A note is stuck: every sound off at once.", ["play"], ""),
    C("Anywhere", [["hold", "GLO"], ["press", "black 1–6"]], "Mute a track", "Latched: press again to unmute.", ["glo", "b1"], "x-glomap", "glo"),
    C("Anywhere", [["hold", "GLO"], ["press", "F3–D4"]], "Solo a track", "Only while held.", ["glo", "w1"], "x-glomap", "glo"),
    C("Anywhere", [["hold", "GLO"], ["press", "E4"]], "Unmute everything", "Tracks and drum groups: ALL UNMUTED.", ["glo", "w7"], "x-glomap", "glo"),
    C("Anywhere", [["hold", "FX"], ["press", "a key"]], "Punch-in effect", "Repeat, reverse, freeze, tape stop… while held. KNOB 1 is the DJ FILTER.", ["fx", "w1"], "x-fxmap", "fx"),
    C("Anywhere", [["hold", "FX"], ["wait", "the map"], ["press", "let go"]], "Lock the FX layer", "[FX] LOCKED: play effects with both hands; FX again unlocks.", ["fx"], "x-fxmap", "fx"),
    C("Anywhere", [["hold", "SCL"], ["press", "a key"]], "Set the root", "The song's key root becomes that note (ROOT D).", ["sel", "w1"], "x-scl"),
    C("Anywhere", [["hold", "SAVE"], ["press", "OCT+"]], "Save into the part playing", "Keep what you just did (written once stopped).", ["save", "octup"], "x-savemap", "save"),
    C("Anywhere", [["hold", "SAVE"], ["press", "OCT−"]], "Recall the part playing", "Go back to the part as stored.", ["save", "octdown"], "x-savemap", "save"),
    C("Anywhere", [["hold", "SAVE"], ["press", "C4–F4"]], "Save into part A–D", "Asks before overwriting music.", ["save", "w5"], "x-savemap", "save"),
    C("Anywhere", [["hold", "SAVE"], ["press", "F3–B3"]], "Play part A–D", "Waits for the bar line while playing.", ["save", "w1"], "x-savemap", "save"),
    C("Anywhere", [["hold", "SAVE"], ["press", "G5"]], "ARRANGE", "The song's rows.", ["save", "w16"], "x-savemap", "save"),
    C("Anywhere", [["hold", "SAVE"], ["press", "C5"]], "NAME", "Rename the project, part or user sound.", ["save", "w12"], "x-savemap", "save"),
    C("Anywhere", [["hold", "REC"], ["press", "a section button"]], "Clear a part's automation", "EDIT, FX, ENV, LFO, SCL, ARP or GLO. No question asked.", ["rec", "edit"], ""),
    C("Anywhere", [["hold", "REC"], ["press", "F3"]], "Clear the track", "Its steps and automation (UNDO brings them back).", ["rec", "w1"], ""),
    C("Anywhere", [["hold", "REC"], ["press", "G3"]], "Click", "The metronome: OFF, REC or ON.", ["rec", "w2"], ""),
    C("Anywhere", [["hold", "a note"], ["press", "OCT−"]], "Vibrato", "Fades in like a mod wheel.", ["w5", "octdown"], ""),
    C("Anywhere", [["hold", "a note"], ["press", "OCT+"]], "Pitch bend", "Up 2 semitones by default.", ["w5", "octup"], ""),
    C("Anywhere", [["press", "OCT−"], ["press", "OCT+ together"]], "Reset the octave", "Back to OCT 0.", ["octdown", "octup"], "x-oct"),
    C("ARP", [["tap", "ARP"], ["tap", "ARP"]], "Arp HOLD", "A double tap: it keeps playing after you let go.", ["arp"], "x-arp"),
    C("SEQ pages", [["hold", "SEQ"]], "SEQ EDIT", "KNOB 1/2 the selection, 3 the ACTION, 4 its amount; OCT+ does it.", ["seq"], "x-roll"),
    C("SEQ pages", [["hold", "SEQ"], ["press", "G5"]], "Clear the cursor step", "Its locks too.", ["seq", "w16"], "x-roll"),
    C("SEQ pages", [["hold", "SEQ"], ["press", "PLAY"]], "RESYNC", "While playing: every track from step 1 on the next bar.", ["seq", "play"], "x-roll"),
    C("SEQ pages", [["hold", "SEQ"], ["press", "REC"]], "Clear all sequences", "It asks first.", ["seq", "rec"], "x-roll"),
    C("SEQ pages", [["hold", "step keys"], ["turn", "SELECT"]], "Copy steps", "Then a step key + REC pastes them.", ["w1", "w2", "select"], "x-drum", "grid"),
    C("SEQ pages", [["hold", "step keys"], ["press", "EDIT"]], "Clear steps", "Just those steps.", ["w1", "w2", "edit"], "x-drum", "grid"),
    C("SEQ › STEP", [["hold", "a step"], ["turn", "a knob"]], "Parameter lock", "One step brighter, one hit with more reverb.", ["w5", "k1"], "x-drum", "grid"),
    C("SEQ › STEP", [["turn", "PRESETS"]], "Move the step cursor", "Slowly a step, fast a whole bar.", ["presets"], "x-roll"),
    C("SEQ › STEP (stopped)", [["tap", "REC"], ["play", "notes"]], "Step recording", "KEYS WRITE STEPS: each note or chord into the cursor step.", ["rec"], "x-rec"),
    C("Step recording", [["hold", "keys"], ["turn", "KNOB 1"]], "Note length while writing", "The note lasts that many steps (1–16).", ["w1", "k1"], "x-rec"),
    C("Step recording", [["hold", "keys"], ["press", "ARP"]], "Write the chord as an arpeggio", "KNOB 1 its resolution, KNOB 2 the order.", ["w1", "arp"], "x-rec"),
    C("SEQ › STEP (drums)", [["press", "black 1–8"]], "Pick a lane", "Which drum the white keys write.", ["b1", "b2"], "x-drum", "grid"),
    C("SEQ › STEP (drums)", [["hold", "black 9"], ["press", "a step"]], "Accent a hit", "Writes the hit with an accent.", ["b9", "w1"], "x-drum", "grid"),
    C("First EDIT page", [["hold", "OCT+"], ["turn", "KNOB 4"]], "GAIN", "The track's clean gain, 0–12 dB.", ["octup", "k4"], "x-edit"),
    C("A question", [["press", "OCT+"], ["or", "OCT−"]], "Yes / no", "JIANT FM asks before anything destructive: OCT+ YES, OCT− NO.", ["octup", "octdown"], ""),
    C("Power-on", [["hold", "OCT− and OCT+"], ["wait", "power on"]], "Calibration", "Calibrate the keys and knobs.", ["octdown", "octup"], ""),
    C("Power-on", [["hold", "OCT− and SAVE"], ["wait", "power on"]], "PANEL A", "For screens that look washed out with panel B.", ["octdown", "save"], ""),
    C("Running", [["hold", "OCT− and OCT+"], ["wait", "5 s"]], "Update mode (UBOOT)", "To install firmware; let go during the countdown to cancel.", ["octdown", "octup"], ""),
  ];

  /* ---------- the screen explainer ---------- */
  function initScreens() {
    const host = $("#scr-explorer");
    if (!host) return;
    host.innerHTML = `<div class="scr-tabs" role="tablist" aria-label="Screens"></div>
      <div class="scr-body">
        <div class="scr-left"><p class="scr-lead small muted"></p>
          <div class="scr-frame"><img alt=""><svg viewBox="0 0 240 240" class="scr-map" aria-label="Parts of the screen"></svg></div>
          <div class="scr-btns"><button class="btn small-btn" data-scr-all aria-pressed="false">Show every part</button>
            <button class="btn small-btn" data-scr-step="1">Next part ▶</button>
            <button class="btn small-btn" data-emu-open>Try it on the live FM-1 ▶</button></div></div>
        <div class="scr-right"><div class="scr-info card" aria-live="polite"></div><div class="scr-panel panel-svg"></div></div>
      </div>`;
    const tabs = $(".scr-tabs", host), img = $(".scr-frame img", host), svg = $(".scr-map", host), info = $(".scr-info", host);
    const panel = LOOM.Panel($(".scr-panel", host), { interactive: false });
    let scr = SCREENS[0], part = null;
    SCREENS.forEach((s) => {
      const b = document.createElement("button");
      b.className = "chip"; b.textContent = s.title; b.setAttribute("role", "tab"); b.dataset.id = s.id;
      b.addEventListener("click", () => show(s.id));
      tabs.appendChild(b);
    });
    function show(id) {
      LOOM.hoverQuiet();
      scr = SCREENS.find((s) => s.id === id) || SCREENS[0];
      tabs.querySelectorAll(".chip").forEach((b) => { const on = b.dataset.id === scr.id; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      img.src = `assets/screens/${scr.img}.png`;
      img.alt = "JIANT FM screen: " + scr.title;
      $(".scr-lead", host).textContent = scr.lead;
      panel.setContext(scr.ctx);
      panel.setScreen({ img: `assets/screens/${scr.img}.png` });
      // smaller parts on top, so a dot inside a cell can still be reached
      const parts = scr.parts.slice().sort((a, b) => b.r[2] * b.r[3] - a.r[2] * a.r[3]);
      svg.innerHTML = parts.map((p) => `<rect class="hot" tabindex="0" role="button" data-p="${p.id}" x="${p.r[0]}" y="${p.r[1]}" width="${p.r[2]}" height="${p.r[3]}" rx="2"><title>${esc(p.name)}</title></rect>`).join("");
      svg.querySelectorAll(".hot").forEach((r) => {
        const go = () => pick(r.dataset.p);
        r.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && LOOM.hoverOk()) go(); }); r.addEventListener("focus", go);
        r.addEventListener("click", () => { go(); narrowShow(info); });
        r.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
      pick(null);
    }
    function pick(id) {
      part = id ? scr.parts.find((p) => p.id === id) : null;
      svg.querySelectorAll(".hot").forEach((r) => {
        r.classList.toggle("on", !!part && r.dataset.p === part.id);
        r.classList.toggle("rel", !!part && (part.rel || []).includes(r.dataset.p));
      });
      if (!part) {
        info.innerHTML = `<div class="kicker">${esc(scr.title)}</div><p>Point at any part of the screen, or tap it, to see what it is and which control changes it. <b>Tab</b> moves through the parts with the keyboard.</p>
          <p class="small muted">${scr.parts.length} parts on this screen. Good places to start:</p>
          <p>${scr.parts.slice(0, 3).map((p) => `<button class="linkish" data-go="${p.id}">${esc(p.name)}</button>`).join(" · ")}</p>`;
        info.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => pick(b.dataset.go)));
        panel.highlight([]);
        if (LOOM.emuGuide) LOOM.emuGuide(null, "#screens");
        return;
      }
      const rel = (part.rel || []).map((r) => scr.parts.find((p) => p.id === r)).filter(Boolean);
      info.innerHTML = `<div class="kicker">${esc(scr.title)}</div><h3>${esc(part.name)}</h3><p>${esc(part.what)}</p>
        ${part.how ? `<p><b>How to change it:</b> ${esc(part.how)}</p>` : ""}
        ${(part.hl || []).length ? `<p class="small">Lit on the drawing: ${part.hl.map((h) => `<span class="key-name">${esc(NAME(h))}</span>`).join(" ")}</p>` : ""}
        ${rel.length ? `<p class="small muted">Goes with: ${rel.map((r) => `<button class="linkish" data-go="${r.id}">${esc(r.name)}</button>`).join(", ")} (dashed on the screen)</p>` : ""}`;
      info.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => pick(b.dataset.go)));
      panel.highlight(part.hl || []);
      if (LOOM.emuGuide) LOOM.emuGuide({ goal: { title: "Screen: " + scr.title, steps: [part] }, step: { do: part.name + ": " + (part.how || part.what), hl: part.hl || [] }, n: 0, noNav: true }, "#screens");
    }
    host.querySelector("[data-scr-all]").addEventListener("click", (e) => {
      const on = host.classList.toggle("scr-all"); e.currentTarget.setAttribute("aria-pressed", on);
    });
    host.querySelector("[data-scr-step]").addEventListener("click", () => {
      const ids = scr.parts.map((p) => p.id), i = part ? ids.indexOf(part.id) : -1;
      pick(ids[(i + 1) % ids.length]);
    });
    show("home");
    LOOM._screens = { SCREENS, show, pick };
  }

  /* ---------- the combo finder ---------- */
  function initCombos() {
    const host = $("#combo-finder");
    if (!host) return;
    /* six plain groups for the filter; each combo still shows its exact place */
    const GROUPS = [
      ["Anywhere", /^(Anywhere|A question|ARP|First EDIT page)$/],
      ["Sequencer", /^SEQ/],
      ["Step recording", /^Step recording/],
      ["Power-on & update", /^(Power-on|Running)/],
    ];
    const groupOf = (c) => (GROUPS.find((g) => g[1].test(c.place)) || ["Anywhere"])[0];
    const count = (g) => COMBOS.filter((c) => groupOf(c) === g).length;
    host.innerHTML = `<div class="combo-tools"><input type="search" class="filter" placeholder="Search: undo, solo, tempo, lock…" aria-label="Search combos">
        <div class="chips combo-places"><button class="chip on" data-place="">All (${COMBOS.length})</button>${GROUPS.map(([g]) => `<button class="chip" data-place="${esc(g)}">${esc(g)} (${count(g)})</button>`).join("")}</div></div>
      <div class="combo-body"><ol class="combo-list"></ol>
        <div class="combo-side"><div class="combo-panel panel-svg"></div><div class="combo-info card small" aria-live="polite">Point at a combo to light its controls.</div>
          <button class="btn small-btn" data-emu-open>Try it on the live FM-1 ▶</button></div></div>`;
    const list = $(".combo-list", host), inp = $("input", host), side = $(".combo-info", host);
    const panel = LOOM.Panel($(".combo-panel", host), { interactive: false });
    panel.setScreen(LOOM.Panel.BLANK);
    // the real screen where the combo is used (none for "Anywhere": it works on every page)
    const shotOf = (c) => c.shot || "";
    let place = "";
    const VERB = { hold: "Hold", press: "press", turn: "turn", tap: "tap", play: "play", wait: "wait", or: "or" };
    const keysHtml = (c) => c.keys.map((k, i) => `${i ? '<span class="combo-then">→</span>' : ""}<span class="combo-k combo-${k[0]}"><small>${esc(i ? VERB[k[0]] : VERB[k[0]].replace(/^./, (m) => m.toUpperCase()))}</small><b>${esc(k[1])}</b></span>`).join("");
    function render() {
      const q = inp.value.trim().toLowerCase();
      const rows = COMBOS.filter((c) => (!place || groupOf(c) === place) && (!q || (c.does + " " + c.when + " " + c.place + " " + c.keys.map((k) => k[1]).join(" ")).toLowerCase().includes(q)));
      list.innerHTML = rows.map((c) => `<li tabindex="0" data-i="${COMBOS.indexOf(c)}"><div class="combo-keys">${keysHtml(c)}</div>
        <div class="combo-what"><b>${esc(c.does)}</b><span class="combo-place">${esc(c.place)}</span><p class="small muted">When: ${esc(c.when)}</p></div></li>`).join("") || `<li class="muted">No combo matches. Try another word.</li>`;
      list.querySelectorAll("li[data-i]").forEach((li) => {
        const go = () => pick(+li.dataset.i, li);
        li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && LOOM.hoverOk()) go(); }); li.addEventListener("focus", go);
        li.addEventListener("click", () => { go(); narrowShow(side.closest(".combo-side") || side); });
      });
    }
    function pick(i, li) {
      const c = COMBOS[i];
      list.querySelectorAll("li").forEach((x) => x.classList.toggle("on", x === li));
      panel.setContext(c.ctx || "notes");
      panel.highlight(c.hl);
      panel.setScreen(LOOM.Panel.shot(shotOf(c)));
      side.innerHTML = `<b>${esc(c.does)}</b><br>Where: ${esc(c.place)}.<br>Lit: ${c.hl.map((h) => `<span class="key-name">${esc(NAME(h))}</span>`).join(" ")}`;
      if (LOOM.emuGuide) LOOM.emuGuide({ goal: { title: "Combo", steps: [c] }, step: { do: c.keys.map((k) => VERB[k[0]] + " " + k[1]).join(", then ") + ": " + c.does + ".", hl: c.hl }, n: 0, noNav: true }, "#combos");
    }
    inp.addEventListener("input", render);
    host.querySelectorAll("[data-place]").forEach((b) => b.addEventListener("click", () => {
      host.querySelectorAll("[data-place]").forEach((x) => x.classList.remove("on")); b.classList.add("on"); place = b.dataset.place; render();
    }));
    render();
    LOOM._combos = { COMBOS, pick };
  }

  LOOM.SCREENS_EX = SCREENS;
  LOOM.COMBOS = COMBOS;
  /* on a phone the explanation sits below (or above) what was tapped: bring it into view */
  function narrowShow(el) {
    if (!el || !window.matchMedia || !window.matchMedia("(max-width: 860px)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  LOOM.initScreens = function () { initScreens(); initCombos(); };
})();
