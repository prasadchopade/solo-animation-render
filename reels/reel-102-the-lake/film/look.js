// The look pages: single frames for the tests, drawn by the film's own code. tools/look.mjs saves them.
(() => {
  const L = (window.LOOK = {});
  window.LOOKREADY = Promise.resolve(true);
  const C = LAKE.NIGHT, lerpN = CUT.lerp;
  const boy = { roll: 5, brow: 0.8, mouth: 0.4, eyes: { open: 1, down: 0.92, gx: -0.24, gy: 0.16, wet: 0 } };
  const dog = { roll: 5, brow: 0.7, ear: 0, tail: 0, eyes: { open: 1, gx: 0.44, gy: -0.02 } };
  const ball = { x: 514, y: 813, a: 0.5 };
  const head = (g, a, b) => {
    PRINT.words(g, a, { size: 86, y: 358, lead: 100, col: C.words, fit: [650, 506] });
    LAKE.turned(g, () => PRINT.words(g, b, { size: 86, y: 358, lead: 100, col: C.hidden, fit: [650, 540], seed: 77 }));
  };
  L.open = (g, t) => { LAKE.frame(g, C, { boy, dog, ball }, { boy, ball }, { t }); head(g, ['HIS DOG HAS NO', 'REFLECTION.'], ['HIS DOG IS ONLY', 'A REFLECTION.']); };
  // the boy on his own, big: 0 at rest, 1 his hand open, 2 reaching, 3 the face up to the rain
  L.boy = (g, n) => { g.fillStyle = '#1b3f63'; g.fillRect(0, 0, 1080, 1920); LAKE.jetty(g, C); const b2 = { ...boy, eyes: { ...boy.eyes, wet: n ? 0.9 : 0 } }; BOY.lying(g, n === 1 ? { ...b2, open: 1 } : n === 2 ? { ...b2, dx: -10, dy: 4, reach: { wx: 566, wy: 810, tx: 486, ty: 901 } } : n === 3 ? { ...b2, lookUp: 1, roll: -4 } : b2, C); };
  // any second of the film itself
  L.film = (g, t) => FILMPAINT.paint(g, t);
  // the cover: frame 0 without the faint line (viewers could read it in a grid of covers)
  L.cover = (g) => { FILMPAINT.COVER = true; FILMPAINT.paint(g, 0); FILMPAINT.COVER = false; };
  L.rings = (g, t) => {
    const b2 = { ...boy, dx: -10, dy: 4, brow: 1, eyes: { ...boy.eyes, wet: 0.9 }, reach: { wx: 566, wy: 810, tx: 486, ty: 901 } };
    LAKE.frame(g, C, { boy: b2, dog: { ...dog, dy: -34, roll: 1, ear: 1, brow: 1, tail: 12, eyes: { open: 1, gx: 0.30, gy: 0.34 } }, ball }, { boy: b2, ball }, { t, rings: [{ x: 486, y: 902, age: t || 1.3, k: 1 }] });
  };
  // the same moment, his coat held open over nobody
  L.coat = (g, t) => {
    const C = LAKE.STORM;
    t = t || 3;
    const S = { e: [476, 522], w: [240, 480], wave: 0 };
    const b4 = { ...boy, roll: 7, brow: 1, mouth: 0.2, eyes: { open: 1, down: 0.72, gx: -0.32, gy: 0.34, wet: 0.5 }, share: S, x: 792 };
    const d4 = { ...dog, brow: 0.9, ear: 0.2, dy: -2 };
    const dry = [[176, 456, 1], [280, 440], [380, 448], [470, 472], [560, 548], [630, 636], [654, 690, 1], [646, 905, 1], [150, 905, 1]];
    const over = (g2) => {
      LAKE.splash(g2, C, [[186, 452], [280, 442], [380, 450], [466, 474]], 18, t, 3); LAKE.splash(g2, C, [[496, 492], [560, 552], [626, 636]], 7, t, 5);
      LAKE.splash(g2, C, [[716, 520], [770, 494], [840, 498], [896, 540]], 9, t, 9); LAKE.splash(g2, C, [[936, 690], [986, 724], [1006, 790]], 6, t, 12); LAKE.splash(g2, C, [[1026, 842], [1100, 842]], 4, t, 15); LAKE.splash(g2, C, [[-40, 842], [80, 842]], 4, t, 18);
    };
    const all = { ball, over, storm: 1 };
    LAKE.frame(g, C, { ...all, rain: { t, k: 0.3, dry }, boy: b4, dog: d4 }, { ...all, rain: { t, k: 1, dry }, boy: b4 }, { t, rain: 1, still: [[170, 470, 1], [280, 446], [380, 454], [470, 480], [556, 556], [626, 650], [640, 720, 1], [640, 906, 1], [96, 906, 1], [120, 640]] });
  };
  // the last shot: u 0 (as near as he can get, the dog still down there looking) → 1 (the nose has come through)
  L.nose = (g, u) => {
    const X = 548, by = 902 - 25, noseY = lerpN(846, 902 + 25, u), t = 3, T = CLOSE.top;
    const boyO = { pitch: 82, brow: 1, lid: u >= 1 ? 1 : 0.1, smile: u >= 1 ? 1 : 0, wet: 0.8, s: 1.1 }, dogO = { ears: 0.55 * u, eye: { open: 1, gx: -0.35, gy: 0.15 } };
    const dry = [[128, T(140) - 30, 1], [250, T(250) - 54], [560, T(560) - 54], [1160, T(1160) - 50, 1], [1160, 990, 1], [150, 990, 1]];
    const set = (g2, dog) => { CLOSE.coat(g2, C); CLOSE.back(g2, C); if (dog) dog(); else CLOSE.boy(g2, X + 12, by, boyO, C); LAKE.rain(g2, C, { t, k: 1, dry }); LAKE.splash(g2, C, [[150, T(150) - 34], [250, T(250) - 52], [560, T(560) - 54], [1130, T(1130) - 50]], 24, t, 3); };
    LAKE.frame(g, C, { storm: 1, scene: (g2) => set(g2, () => CLOSE.dog(g2, X, noseY, dogO, C)) }, { storm: 1, scene: (g2) => set(g2) }, { t, calm: 0.4, rings: u >= 1 ? [{ x: X, y: 902, age: 0.30, k: 0.55 }] : [] });
    if (noseY > 902) CLOSE.through(g, X, noseY, dogO, C);
  };
  // four ways of looking down
  L.gaze = (g) => { const V = [[0.8, -0.30, 0.14], [0.92, -0.24, 0.34], [0.7, -0.34, 0.42], [1.0, -0.18, 0.30]]; V.forEach(([down, gx, gy], i) => { const q = document.createElement('canvas'); q.width = 1080; q.height = 902; const z = q.getContext('2d'); LAKE.build(C); z.fillStyle = '#4d7f9b'; z.fillRect(0, 0, 1080, 902); BOY.lying(z, { ...boy, eyes: { ...boy.eyes, down, gx, gy } }, C); g.drawImage(q, 520, 480, 500, 422, (i % 2) * 540, Math.floor(i / 2) * 456, 540, 456); }); };
  // every pair of lines in its place, on the still picture: 1, 2, 3; and 4, the instruction
  const PAIRS = { 1: [['HIS DOG HAS NO', 'REFLECTION.'], ['HIS DOG IS ONLY', 'A REFLECTION.'], [650, 506], [650, 540]], 2: [['HE NEVER', 'LOOKS UP.'], ['HE NEVER', 'LOOKS AWAY.'], [452, 470], [452, 520]], 3: [['HE NEVER', 'PETS HIM.'], ['ONE TOUCH', "AND HE'S GONE."], [452, 470], [490, 590]] };
  const SET = { size: 86, y: 358, lead: 100 };
  L.pair = (g, n) => {
    LAKE.frame(g, C, { boy, dog, ball }, { boy, ball }, { t: n });
    if (PAIRS[n]) { const [a, b2, fa, fb] = PAIRS[n]; PRINT.words(g, a, { ...SET, col: C.words, fit: fa, seed: 100 + n }); LAKE.turned(g, () => PRINT.words(g, b2, { ...SET, col: C.hidden, fit: fb, seed: 70 + n })); }
    if (n === 4) { g.fillStyle = 'rgba(8,19,39,0.80)'; g.fillRect(0, 764, 1080, 276); PRINT.words(g, ['TURN YOUR PHONE', 'UPSIDE DOWN'], { size: 98, y: 884, lead: 124, col: C.words, fit: [760, 760] }); }
  };
  // the exact box of every line, as the phone shows it, against the safe area (top 269, bottom 1536, right 950; and 130 on the left, for a phone held the other way up)
  L.boxes = (g) => {
    const box = (fn) => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const q = c.getContext('2d', { willReadFrequently: true }); fn(q); const d = q.getImageData(0, 0, 1080, 1920).data; let x0 = 1080, x1 = 0, y0 = 1920, y1 = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) { const p = (i - 3) / 4, x = p % 1080, y = (p / 1080) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };
    const say = (w, how, fn) => { const q = box(fn); console.log(w.padEnd(30), how.padEnd(7), 'x', q[0], '-', q[2], ' y', q[1], '-', q[3], q[1] >= 269 && q[3] <= 1536 && q[0] >= 130 && q[2] <= 950 ? 'ok' : 'OUT'); };
    const { LINES, SET, STAY } = FILMPAINT.words;
    for (const l of LINES) { const Z = SET, up = l.up || l.both, dn = l.dn || l.both; if (up) say(up.join(' '), 'upright', (q) => PRINT.words(q, up, { fit: l.uf, ...Z, cx: Z.up, col: '#fff', seed: l.s })); say(dn.join(' '), 'turned', (q) => LAKE.turned(q, () => PRINT.words(q, dn, { fit: l.dn ? l.df : l.uf, ...Z, cx: Z.dn, col: '#fff', seed: l.dn ? l.s - 30 : l.s }))); }
    say('STAY.', 'turned', (q) => LAKE.turned(q, () => PRINT.letters(q, ...STAY, '#fff', { seed: 151 })));
  };
  // the boy and the coat as one flat black shape, the way he's held for a turned phone: does the outline alone say what he's doing?
  L.sil = (g, t) => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 902; const q = c.getContext('2d'); BOY.sharing(q, FILMPAINT.boy(t || 25.5), LAKE.STORM, 842); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#000'; q.fillRect(0, 0, 1080, 902);
    g.fillStyle = '#e9e6dc'; g.fillRect(0, 0, 1080, 1920); g.fillStyle = '#000'; g.fillRect(0, 842, 1080, 26); g.drawImage(c, 0, 0);
  };
  // the block and the letters on their own
  L.abc = (g) => {
    g.drawImage(PRINT.block(1080, 1920, C.sky, { grain: 0.6, seed: 11 }), 0, 0);
    PRINT.words(g, ['HIS DOG HAS NO', 'REFLECTION.', 'HIS DOG IS ONLY', 'A REFLECTION.', 'HE NEVER LOOKS UP.', 'HE NEVER LOOKS AWAY.', 'HE NEVER PETS HIM.', "ONE TOUCH AND HE'S GONE.", 'TURN YOUR PHONE', 'UPSIDE DOWN', 'STAY.'], { size: 74, y: 360, lead: 110, col: C.words });
  };
})();
