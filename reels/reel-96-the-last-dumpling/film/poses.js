// poses.js — the fight's key poses, drawn full size. POSES[i] = { t, what, draw(g) }
(() => {
  const I = window.INKS, M = window.MEN, B = window.BODY, P = window.PROPS, T = window.LET, { brush, ln, shape, poly, mass, lift, wash, splat, burst, drops, speed, paper, INK, PAPER, rng } = I;
  const N = 'grin', SH = { eyes: 'glare', mouth: 'shout', wind: 1 }, GR = { eyes: 'glare', mouth: N, wind: 0.3 };
  const rain = (g, n, seed, ang, o = {}) => { const R = rng(seed); g.save(); g.fillStyle = INK; g.beginPath(); for (let i = 0; i < n; i++) { const x = R() * 1400 - 160, y = R() * 2000 - 60, l = (o.len || 60) * (0.5 + 1.8 * R()), w = (o.w || 1.6) * (0.5 + 1.1 * R()), c = Math.cos(ang), s = Math.sin(ang); g.moveTo(x, y); g.lineTo(x + c * l - s * w, y + s * l + c * w); g.lineTo(x + c * l + s * w, y + s * l - c * w); g.closePath(); } g.fill(); g.restore(); };
  const floor = (g, y = 1500) => brush(g, [[-60, y + 14, 26], [360, y, 34], [760, y + 4, 32], [1140, y + 18, 18]], { dry: 0.6, wet: 0.3, seed: 5 });
  const H = (g, f, px = 6) => M.halo(g, f, px);
  const list = [];
  const pose = (t, what, draw) => list.push({ t, what, draw });

  pose(0.0, 'SLAP. Both hands are already on the bill', (g) => window.LOOK.frame0(g));
  pose(2.7, '"NO, YOU DID!" The table goes in two', (g) => {
    paper(g); floor(g, 1540); burst(g, 540, 1240, 60, 620, { seed: 6, n: 26, w: 60, drops: 60, dir: -Math.PI / 2, focus: 1.1 });
    for (const k of [-1, 1]) { g.save(); g.translate(540 + 14 * k, 1330); g.rotate(-0.42 * k); poly(g, [[0, -14], [250 * k, -14], [250 * k, 22], [0, 22]], INK); lift(g, [[20 * k, 0, 4], [120 * k, -2, 7], [230 * k, 0, 3]], { dry: 0.8, seed: 3 }); brush(g, [[190 * k, 20, 30], [196 * k, 130, 30], [204 * k, 250, 24]], { dry: 0.3, seed: 4 }); g.restore(); }
    for (const [a, l, sd] of [[-1.2, 220, 3], [-1.9, 240, 6], [-1.55, 330, 9]]) P.crack(g, 540, 1300, a, l, 14, sd);
    H(g, (q) => B.tall(q, { at: [236, 1200], s: 1.12, spine: -62, armN: [38, 20], armF: [24, 4], legN: [96, 100, 0], legF: [70, 118, 0], neckA: -40, head: 8, handN: { k: 'open', a: 20 }, handF: { k: 'open', a: 0 }, e: SH, tail: [-30, 0] }));
    H(g, (q) => B.round(q, { at: [850, 1262], s: 1.12, dir: -1, spine: -112, armN: [146, 164], armF: [158, 178], legN: [84, 80, 180], legF: [112, 66, 180], neckA: -138, head: -6, handN: { k: 'open', a: 164 }, handF: { k: 'open', a: 180 }, e: SH }));
    P.folder(g, 540, 1080, 190, { word: false, k: 0.8, rot: 0.2 }); P.bowl(g, 350, 860, 130, { rot: -0.7 }); P.bowl(g, 720, 830, 130, { rot: 0.6 }); P.dumpling(g, 560, 780, 92, { rot: 0.4 });
  });
  pose(3.6, 'The soup comes down on everybody but one', (g) => {
    paper(g); floor(g, 1560);
    for (const k of [-1, 1]) { brush(g, [[540 + 120 * k, 420, 90], [540 + 330 * k, 470, 190], [540 + 430 * k, 760, 170], [540 + 452 * k, 1120, 80]], { dry: 0.55, wet: 0.4, seed: 8 + k, rag: 1.6 }); brush(g, [[540 + 250 * k, 560, 60], [540 + 350 * k, 760, 90], [540 + 372 * k, 1010, 40]], { dry: 0.7, seed: 11 + k }); drops(g, 540 + 380 * k, 900, { n: 60, dir: Math.PI / 2, spread: 2.2, len: 420, size: 26, seed: 6 + k }); }
    splat(g, 540, 430, 120, { seed: 4, rays: 30, reach: 2.6, dir: -Math.PI / 2, focus: 1 });
    H(g, (q) => { P.umbrella(q, 700, 1010, 470, 350, { open: 1, rot: -0.34 }); B.waiter(q, { at: [540, 1560], s: 1.2, armL: [104, 84], armR: [40, -70], handR: { k: 'fist', a: -80 }, overR: true, e: { eyes: 'tired', look: [-6, 0] } }); });
    H(g, (q) => B.tall(q, { at: [150, 1250], s: 1.05, spine: -84, armN: [120, 60], armF: [40, 10], legN: [100, 92, 0], legF: [74, 100, 0], head: 6, handN: { k: 'fist', a: 60 }, handF: { k: 'fist', a: 10 }, e: { eyes: 'shut', mouth: 'grin' } }));
    H(g, (q) => { const J = B.round(q, { at: [900, 1300], s: 1.05, dir: -1, spine: -94, armN: [60, -70], armF: [150, 190], legN: [80, 96, 180], legF: [104, 88, 180], handF: { k: 'fist', a: 190 }, handN: { k: 'fist', a: -70 }, e: { eyes: 'happy', mouth: 'grin' } }); });
    P.dumpling(g, 884, 760, 84, { rot: 0.3 });
  });
  /* drawn, then cut from the film: where four of ten readers nearly left */ window.LOOK.chopsticks = ((g) => {
    paper(g); speed(g, { x: 540, y: 960, r0: 520, n: 70, w: 0.014, seed: 4 });
    H(g, (q) => M.tallQ(q, 130, 760, 2.2, { seed: 2, rot: 0.1, e: { ...GR, brow: 0.8 } })); H(g, (q) => M.roundQ(q, 960, 780, 2.2, { seed: 2, flip: true, rot: -0.08, e: { ...GR, brow: 0.8 } }));
    P.folder(g, 540, 1130, 300, { k: 1.1, rot: -0.12 }); splat(g, 540, 1110, 60, { seed: 9, rays: 24, reach: 3.4 });
    H(g, (q) => { brush(q, [[-60, 1560, 170], [90, 1440, 150], [216, 1320, 112]], { dry: 0.1, seed: 3 }); B.sticks(q, 250, 1290, -34, 130, { gap: 0.22 }); }); H(g, (q) => { M.tube(q, [[1150, 1580, 190], [990, 1440, 160], [860, 1316, 120]], { lw: 12, cap: false }); B.sticks(q, 830, 1290, 214, 134, { gap: 0.22, flip: true }); });
  });
  pose(5.1, 'He runs up the wall', (g) => {
    paper(g); brush(g, [[946, -60, 60], [930, 700, 74], [940, 1980, 58]], { dry: 0.35, wet: 0.4, seed: 7 }); floor(g, 1620);
    { const R = rng(4); for (let i = 0; i < 16; i++) { const x = 380 + R() * 520, y = 1100 + R() * 420; brush(g, [[x, y, 16 * R() + 4], [x + 6, y + 180, 14 * R() + 4], [x, y + 420, 2]], { dry: 0.9, seed: i }); } }
    H(g, (q) => B.tall(q, { at: [596, 830], s: 1.22, spine: 196, armN: [262, 320], armF: [120, 84], legN: [-34, 26, -78], legF: [40, -8, -90], neckA: 214, head: -84, handN: { k: 'fist', a: 320 }, handF: { k: 'fist', a: 84 }, e: { ...GR, wind: 1 }, tail: [10, 90], up: 1 }));
    for (const y of [760, 1010, 1240]) splat(g, 912, y, 24, { seed: y, rays: 14, reach: 2.4, dir: Math.PI, focus: 1.4 });
    H(g, (q) => B.round(q, { at: [250, 1400], s: 0.92, dir: 1, spine: -96, armN: [30, -40], armF: [20, -60], legN: [96, 90, 0], legF: [76, 96, 0], head: -26, handN: { k: 'open', a: -40 }, handF: { k: 'open', a: -60 }, e: { eyes: 'wide', mouth: 'flat' } }));
  });
  pose(5.9, 'The big one. ("MY BACK.")', (g) => {
    paper(g); speed(g, { dir: 0.42, n: 70, len: 900, w: 9, seed: 3 }); floor(g, 1620);
    H(g, (q) => B.tall(q, { at: [470, 800], s: 1.36, spine: -156, armN: [176, 236], armF: [-60, -20], legN: [22, 20, 62], legF: [96, 196, 210], neckA: -128, head: 10, handN: { k: 'fist', a: 236 }, handF: { k: 'open', a: -20 }, e: SH, tail: [-120, -30] }));
    H(g, (q) => B.round(q, { at: [806, 1410], s: 1.0, dir: -1, spine: -78, armN: [196, 246], armF: [210, 262], legN: [66, 104, 180], legF: [118, 84, 180], head: 14, handN: { k: 'open', a: 246 }, handF: { k: 'open', a: 262 }, e: { eyes: 'wide', mouth: 'grin' } }));
  });
  pose(7.2, 'Caught, hugged off the ground, CRACK. "BETTER?"', (g) => {
    paper(g); floor(g, 1640);
    for (const [a, l] of [[-2.7, 190], [-2.35, 230], [-2.0, 190]]) ln(g, [[470 + Math.cos(a) * 250, 1090 + Math.sin(a) * 250], [470 + Math.cos(a) * (250 + l), 1090 + Math.sin(a) * (250 + l)]], 22, { p: 'in', seed: 3 });
    H(g, (q) => B.round(q, { at: [740, 1376], s: 1.3, dir: -1, spine: -80, armN: [170, 176], armF: [176, 180], legN: [74, 98, 180], legF: [112, 84, 180], head: 10, handN: { k: 'none' }, handF: { k: 'none' }, e: { eyes: 'shut', mouth: 'flat' } }));
    H(g, (q) => B.tall(q, { at: [430, 1180], s: 1.3, dir: -1, spine: -52, armN: [214, 250], armF: [196, 226], legN: [122, 66, 120], legF: [104, 50, 100], neckA: -18, head: 52, handN: { k: 'open', a: 250 }, handF: { k: 'open', a: 226 }, e: { eyes: 'wide', mouth: 'shout' }, tail: [20, 40] }));
    H(g, (q) => { const s = 1.3; B.limb(q, [[700, 1120], [560, 1206], [420, 1172]], [74 * s, 60 * s, 42 * s], { pale: true, lw: 12, seed: 8 }); M.fist(q, 408, 1168, 78, Math.PI + 0.1); });
  });
  pose(8.3, 'WHAM. They’re at it again', (g) => {
    paper(g); burst(g, 540, 900, 110, 980, { seed: 14, n: 38, w: 88, drops: 120 }); floor(g, 1620);
    H(g, (q) => B.tall(q, { at: [270, 1220], s: 1.26, spine: -70, armN: [-34, -52], armF: [150, 200], legN: [128, 96, 0], legF: [44, 86, 0], head: 4, handN: { k: 'fist', a: -52 }, handF: { k: 'fist', a: 200 }, e: SH, tail: [-70, 0], sockF: true }));
    H(g, (q) => B.round(q, { at: [820, 1300], s: 1.2, dir: -1, spine: -108, armN: [214, 232], armF: [30, -20], legN: [52, 84, 180], legF: [134, 88, 180], head: -4, handN: { k: 'fist', a: 232 }, handF: { k: 'fist', a: -20 }, e: SH }));
    M.shoe(g, [330, 420], [404, 372], { up: 1 });
  });
  pose(8.9, '"JUST GOING TO THE BATHROOM."', (g) => {
    paper(g); floor(g, 1600);
    H(g, (q) => { P.folder(q, 742, 1090, 210, { word: false, k: 1.1, rot: 1.2 }); B.round(q, { at: [600, 1240], s: 1.5, dir: -1, spine: -82, armN: [70, 20], armF: [196, 250], legN: [58, 118, 160], legF: [106, 84, 180], head: 6, handF: { k: 'open', a: 250 }, handN: { k: 'none' }, e: { eyes: 'happy', mouth: 'grin' } }); });
  });
  pose(11.1, '"YOU DID THAT AT MY WEDDING!"', (g) => {
    paper(g); speed(g, { x: 560, y: 1080, r0: 560, n: 110, w: 0.02, seed: 8, oval: 1.25 }); H(g, (q) => { mass(q, [[60, 1980], [120, 1700], [300, 1560], [520, 1600], [760, 1700], [860, 1980]], { seed: 3 }); M.tallQ(q, 520, 1160, 4.3, { seed: 2, rot: -0.06, e: { eyes: 'wide', mouth: 'shout', wind: 1, brow: 1 } }); }, 8);
    T.line(g, 'WEDDING!', 515, 520, 210, { align: 'center', seed: 5, w: 0.2, cond: 0.66, track: 0.12 });
  });
  pose(12.2, 'Up through the ceiling', (g) => {
    paper(g); g.save(); g.fillStyle = INK; g.fillRect(0, 760, 1080, 90); g.restore(); mass(g, [[250, 740], [330, 700], [450, 730], [560, 690], [680, 735], [800, 700], [860, 780], [800, 870], [680, 850], [560, 900], [420, 860], [300, 890], [230, 820]].map((p) => [p[0], p[1]]), { col: PAPER, rough: 6, seed: 3 });
    burst(g, 540, 800, 180, 900, { seed: 9, n: 30, w: 60, dir: -Math.PI / 2, focus: 1, drops: 90 }); { const R = rng(8); for (let i = 0; i < 22; i++) { const x = 160 + R() * 760, y = 160 + R() * 620, a = R() * 6, z = 26 + R() * 44; g.save(); g.translate(x, y); g.rotate(a); shape(g, [[-z, -z * 0.5], [z, -z * 0.5], [z, z * 0.5], [-z, z * 0.5]].flatMap((p) => [p, p]), INK); lift(g, [[-z * 0.7, 0, 4], [0, 0, 7], [z * 0.7, 0, 3]], { dry: 0.7, seed: i }); g.restore(); } }
    H(g, (q) => B.tall(q, { at: [560, 1330], s: 1.16, spine: -96, armN: [-84, -96], armF: [-70, -84], legN: [112, 84, 60], legF: [78, 126, 110], head: -24, handN: { k: 'fist', a: -96 }, handF: { k: 'fist', a: -84 }, e: SH, tail: [0, 60] }));
    H(g, (q) => B.round(q, { at: [550, 600], s: 1.16, dir: -1, spine: -84, armN: [-70, -86], armF: [120, 160], legN: [70, 128, 110], legF: [106, 92, 100], head: 10, handN: { k: 'fist', a: -86 }, handF: { k: 'open', a: 160 }, e: SH }));
  });
  const ridge = (g, y) => { brush(g, [[-80, y + 60, 60], [300, y, 78], [760, y + 2, 78], [1160, y + 64, 56]], { dry: 0.4, wet: 0.45, seed: 4 }); for (let i = 0; i < 11; i++) ln(g, [[20 + i * 106, y + 34], [-14 + i * 112, y + 190], [-60 + i * 121, y + 420]], 9, { p: 'in', seed: i }); };
  pose(12.9, 'The roof. Two bank cards are drawn', (g) => {
    paper(g); rain(g, 210, 4, 1.8, { len: 90, w: 2 }); ridge(g, 1400);
    H(g, (q) => B.tall(q, { at: [220, 1130], s: 0.98, spine: -98, armN: [60, -8], armF: [200, 230], legN: [126, 92, 0], legF: [48, 98, 0], head: -2, handN: { k: 'card', a: -10, s: 1.3 }, handF: { k: 'open', a: 230 }, e: { eyes: 'glare', mouth: 'flat', wind: 1 }, tail: [-110, -10] }));
    H(g, (q) => B.round(q, { at: [850, 1186], s: 0.98, dir: -1, spine: -84, armN: [118, 188], armF: [-20, -60], legN: [54, 88, 180], legF: [130, 84, 180], head: 2, handN: { k: 'card', a: 190, s: 1.3, flip: true }, handF: { k: 'open', a: -60 }, e: { eyes: 'glare', mouth: 'flat', wind: 0.6 } }));
    H(g, (q) => { P.umbrella(q, 590, 1330, 220, 180, { open: 1, rot: 0.06 }); poly(q, [[430, 1300], [640, 1300], [650, 1400], [420, 1400]], PAPER); M.waiterF(q, 530, 1320, 0.72, { e: { eyes: 'tired' } }); mass(q, [[400, 1376], [670, 1376], [680, 1420], [394, 1420]], { seed: 3 }); });
  });
  pose(14.0, 'He holds it as high as he can, and shuts his eyes', (g) => {
    paper(g); rain(g, 170, 9, 1.8, { len: 90, w: 2 }); ridge(g, 1560);
    H(g, (q) => { P.folder(q, 520, 560, 210, { word: false, k: 1.42, taper: 0.02, skew: 0, rot: 0.04 }); M.machine(q, 520, 584, 190, 0.04); });
    H(g, (q) => { B.waiter(q, { at: [560, 1570], s: 1.3, armL: [-104, -86], armR: [70, 104], handL: { k: 'fist', a: -88 }, handR: { k: 'fist', a: 100 }, e: { eyes: 'tight', mouth: 'wince' }, head: 6, sway: 40 }); P.umbrella(q, 700, 1230, -230, 60, { open: 0, rot: 0.1 }); });
    H(g, (q) => B.tall(q, { at: [70, 1330], s: 0.8, spine: -60, armN: [150, 100], armF: [20, -30], legN: [30, 96, 0], legF: [140, 170, 100], head: -14, handF: { k: 'card', a: -30, s: 1.3 }, handN: { k: 'fist', a: 100 }, e: SH, tail: [-70, 10] }));
    H(g, (q) => B.round(q, { at: [980, 1376], s: 0.8, dir: -1, spine: -118, armN: [30, 80], armF: [160, 210], legN: [40, 10, 80], legF: [150, 84, 180], head: 14, handF: { k: 'card', a: 210, s: 1.3 }, handN: { k: 'fist', a: 80 }, e: SH }));
  });
  pose(15.1, 'They leap', (g) => {
    paper(g); rain(g, 150, 12, 1.8, { len: 90, w: 2 }); ridge(g, 1690);
    H(g, (q) => { P.folder(q, 524, 700, 180, { word: false, k: 1.42, taper: 0.02, skew: 0 }); M.machine(q, 524, 718, 164, 0.02); });
    H(g, (q) => B.waiter(q, { at: [554, 1700], s: 1.12, armL: [-100, -88], armR: [64, 110], handL: { k: 'fist', a: -88 }, handR: { k: 'fist', a: 110 }, e: { eyes: 'tight', mouth: 'wince' }, sway: 20 }));
    H(g, (q) => B.tall(q, { at: [96, 830], s: 1.06, spine: -44, armN: [-6, -14], armF: [196, 170], legN: [52, 128, 120], legF: [152, 168, 170], neckA: -36, head: 10, handN: { k: 'card', a: -12, s: 1.3 }, handF: { k: 'open', a: 170 }, e: SH, tail: [-90, 20] }));
    H(g, (q) => B.round(q, { at: [946, 840], s: 1.06, dir: -1, spine: -132, armN: [186, 196], armF: [-20, 20], legN: [122, 60, 60], legF: [24, 10, 20], neckA: -140, head: -6, handN: { k: 'card', a: 194, s: 1.3, flip: true }, handF: { k: 'open', a: 20 }, e: SH }));
  });
  pose(15.6, 'Both cards, one machine. (beep)', (g) => window.LOOK.leap2(g));
  window.POSES = list;
  // the whole fight on one sheet
  window.LOOK.poses = (g) => {
    const cols = 5, w = 420, h = w * 16 / 9, gap = 24, top = 70; g.fillStyle = '#d9d8d4'; g.fillRect(0, 0, 4000, 4000);
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const q = c.getContext('2d');
    list.forEach((p, i) => { q.reset(); p.draw(q); const x = gap + (i % cols) * (w + gap), y = gap + Math.floor(i / cols) * (h + top + gap); g.drawImage(c, x, y, w, h); g.fillStyle = '#111'; g.font = '700 25px Arial'; g.fillText(`${i + 1}  ·  ${p.t.toFixed(1)} s`, x, y + h + 30); g.font = '400 21px Arial'; g.fillText(p.what, x, y + h + 57, w); });
  };
  window.LOOK.poses.w = 24 + 5 * 444; window.LOOK.poses.h = Math.round(24 + 3 * (420 * 16 / 9 + 94));
  window.LOOK.pose = (g, i) => list[i].draw(g);
  // the picture the ending turns on: it never stopped raining
  window.LOOK.circle = (g) => {
    g.save(); g.fillStyle = INK; g.fillRect(0, 0, 1080, 1920); g.restore();
    const ang = 1.74, R = rng(21), c = Math.cos(ang), v = Math.sin(ang);
    // the rain, in bare paper
    g.save(); g.fillStyle = PAPER; g.beginPath(); for (let i = 0; i < 620; i++) { const x = R() * 1500 - 160, y = R() * 2100 - 140, l = 50 + 190 * R() * R(), w = 0.7 + 2.3 * R() * R(); g.moveTo(x, y); g.lineTo(x + c * l - v * w, y + v * l + c * w); g.lineTo(x + c * l + v * w, y + v * l - c * w); g.closePath(); } g.fill(); g.restore();
    // the dry circle: everything under the umbrella
    const dry = [[24, 800], [130, 690], [380, 640], [660, 720], [748, 840], [734, 1100], [700, 1440], [640, 1530], [330, 1560], [70, 1520], [18, 1400], [14, 1150]];
    mass(g, dry, { col: PAPER, rough: 9, seed: 4 }); for (let i = 0; i < 26; i++) { const k = i / 25, L = i % 2 === 0; const x = L ? 26 + 12 * R() : 716 - 10 * R(), y = 830 + 660 * k; brush(g, [[x, y, 14], [x + (L ? -22 : 24), y + 70, 9], [x + (L ? -30 : 30), y + 130, 3]], { col: PAPER, dry: 1, wet: 0.05, seed: i }); }
    // the ridge
    g.save(); g.fillStyle = PAPER; for (let i = 0; i < 12; i++) ln(g, [[-10 + i * 108, 1600], [-50 + i * 114, 1740], [-96 + i * 122, 1930]], 7, { p: 'in', col: PAPER, seed: i }); g.restore(); brush(g, [[-60, 1556, 56], [330, 1524, 66], [720, 1528, 62], [1140, 1580, 50]], { dry: 0.25, wet: 0.6, seed: 4 }); brush(g, [[720, 1500, 5], [900, 1512, 7], [1120, 1548, 4]], { col: PAPER, dry: 0.7, seed: 8 });
    // the two of them, dry
    H(g, (q) => B.tall(q, { at: [168, 1452], s: 1.02, spine: -88, armN: [70, 24], armF: [60, 20], legN: [4, 74, 0], legF: [-4, 84, 0], neckA: -78, head: -24, handN: { k: 'open', a: 30 }, handF: { k: 'none' }, e: { eyes: 'open', look: [4, -5], mouth: 'flat' } }));
    H(g, (q) => B.round(q, { at: [410, 1462], s: 1.02, spine: -92, armN: [74, 10], armF: [50, 0], legN: [6, 84, 0], legF: [-4, 80, 0], neckA: -84, head: -26, handN: { k: 'none' }, handF: { k: 'none' }, e: { eyes: 'open', look: [4, -5], mouth: 'flat' }, }, { pre: (h) => { P.folder(h, 556, 1330, 190, { word: false, k: 0.62, rot: -0.1, shadow: false }); } })); M.fist(g, 520, 1352, 56, -0.2);
    // him, not dry: the umbrella hangs off his own fist
    let F = null; H(g, (q) => { F = B.waiter(q, { at: [892, 1590], s: 1.36, armL: [142, 188], armR: [84, 92], handL: { k: 'none' }, handR: { k: 'fist', a: 92 }, overL: true, e: { eyes: 'tired', look: [-6, 3], mouth: 'flat' }, head: -4, sway: 26 }); }, 6);
    H(g, (q) => { P.umbrella(q, F.wL[0] - 12, F.wL[1], 330, 392, { open: 1, rot: -0.4 }); }, 7); H(g, (q) => M.fist(q, F.wL[0] - 14, F.wL[1], 74, 188 * Math.PI / 180), 4);
    // water coming off the umbrella, and off him
    drops(g, 400, 600, { n: 90, dir: -Math.PI / 2 - 0.2, spread: 2.6, len: 330, size: 15, seed: 6, col: PAPER }); drops(g, 900, 640, { n: 60, dir: -Math.PI / 2, spread: 2.9, len: 230, size: 13, seed: 9, col: PAPER });
    g.save(); g.fillStyle = PAPER; g.beginPath(); for (let i = 0; i < 90; i++) { const x = 760 + R() * 300, y = 480 + R() * 1050, l = 40 + 120 * R(), w = 0.8 + 1.8 * R(); g.moveTo(x, y); g.lineTo(x + c * l - v * w, y + v * l + c * w); g.lineTo(x + c * l + v * w, y + v * l - c * w); g.closePath(); } g.fill(); g.restore();
    g.save(); g.fillStyle = INK; g.beginPath(); for (let i = 0; i < 70; i++) { const x = 770 + R() * 260, y = 520 + R() * 1000, l = 30 + 90 * R(), w = 0.6 + 1.6 * R(); g.moveTo(x, y); g.lineTo(x + c * l - v * w, y + v * l + c * w); g.lineTo(x + c * l + v * w, y + v * l - c * w); g.closePath(); } g.fill(); g.restore();
  };
})();
