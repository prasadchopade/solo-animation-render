// shots.js — the film's stage: the drawings several shots share, and the list the acts add their shots to.
// Every shot is a function of the film's own clock (film/timing.js): FILM.paint(g, t) paints any second on its own.
(() => {
  const I = window.INKS, M = window.MEN, B = window.BODY, P = window.PROPS, L = window.LET, K = window.CAST, V = window.MOVE;
  const { brush, pen, ln, shape, poly, mass, drag, lift, wash, splat, burst, drops, speed, paper, spline, noise, rng, INK, PAPER, RED, RED_D, GREY, TAU } = I, { clamp, lerp } = V;
  const H = (g, f, px = 6, col) => M.halo(g, f, px, col);
  // shots, in order: shot('slap', (g, d, D, t) => …)   d = seconds into it, D = how long it lasts, t = film time
  const SHOTS = [], names = Object.keys(window.TIMING.cut);
  const shot = (name, draw) => { const i = names.indexOf(name); if (i < 0) throw new Error('no shot ' + name); SHOTS.push({ name, from: window.TIMING.cut[name] / 30, to: window.TIMING.cut[names[i + 1]] / 30, draw }); SHOTS.sort((a, b) => a.from - b.from); };
  // a line of dialogue. h = height of the capitals. o.chars letters are written so far; o.fit squeezes it to a width; o.clear leaves bare paper round it (o.rim: another colour)
  const say = (g, s, x, y, h, o = {}) => { const q = { w: 0.2, cond: 0.82, track: 0.12, seed: 3, ...o }; if (q.fit) q.cond *= q.fit / L.width(s, h, q); if (q.chars != null && q.chars <= 0) return; if (q.clear) H(g, (k) => L.line(k, s, x, y, h, q), q.clear, q.rim); else L.line(g, s, x, y, h, q); };
  // a spoken line on one or two rows: rows = [[text, x, y, h, options], …]; the letters come as he says them
  const tell = (g, sp, rows) => { let n = 0; for (const [s, x, y, h, o] of rows) { say(g, s, x, y, h, { ...o, chars: sp.done && sp.chars >= 1e3 ? undefined : sp.chars - n }); n += s.length; } };
  const cam = (g, cx, cy, z, sx = 540, sy = 960, r = 0) => { g.translate(sx, sy); if (r) g.rotate(r); g.scale(z, z); g.translate(-cx, -cy); };
  const GL = { eyes: 'glare', mouth: 'grin', wind: 0.5 }, SHO = { eyes: 'glare', mouth: 'shout', wind: 1 };

  // the waiter from the chest up: white sleeves, a black waistcoat, the apron's bib. o.arms: false leaves the sleeves to the shot
  function bustW(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s); if (o.body) g.rotate(o.body); const b = o.b || 560;
    if (o.arms !== false) for (const k of o.arms === 'left' ? [-1] : [-1, 1]) { const A = [[60 * k, 118], [128 * k, 146], [170 * k, 210], [182 * k, 330], [176 * k, b], [96 * k, b], [100 * k, 260]]; shape(g, A, PAPER); ln(g, [[58 * k, 116], [128 * k, 146], [171 * k, 210], [183 * k, 330], [177 * k, b]], 10); wash(g, [[104 * k, 230], [140 * k, 250], [150 * k, b], [98 * k, b]], k > 0 ? 0.24 : 0.12, { seed: 5 + k, dir: 1.5 }); ln(g, [[180 * k, 300], [150 * k, 322], [128 * k, 318]], 6, { p: 'in' }); ln(g, [[182 * k, 350], [158 * k, 366], [140 * k, 360]], 5, { p: 'in' }); }
    mass(g, [[-70, 112], [0, 100], [70, 112], [104, 150], [112, 260], [104, b], [-104, b], [-112, 260], [-104, 150]], { seed: 2 });
    if (o.apron === false) { poly(g, [[-46, 106], [46, 106], [52, 200], [46, 330], [34, b], [-34, b], [-46, 330], [-52, 200]], PAPER); wash(g, [[14, 130], [50, 130], [52, 200], [46, 330], [34, b], [12, b]], 0.24, { seed: 4, dir: 1.5 }); for (let v = 196; v < b; v += 62) M.dot(g, -2, v, 4.6); }
    else { poly(g, [[-66, 150], [66, 150], [80, b], [-80, b]], PAPER); poly(g, [[-46, 100], [46, 100], [18, 152], [-18, 152]], PAPER); for (const k of [-1, 1]) poly(g, [[66 * k, 152], [84 * k, 116], [70 * k, 110], [48 * k, 152]], PAPER); wash(g, [[30, 152], [66, 150], [80, b], [38, b]], 0.2, { seed: 4, dir: 1.5 }); ln(g, [[-66, 151], [0, 154], [66, 151]], 5, { p: 'flat' }); }
    g.restore();
    M.waiterF(g, x, y, s * 1.02, { seed: 2, e: o.e, rot: o.rot || 0 });
    g.save(); g.translate(x, y); g.scale(s, s); if (o.body) g.rotate(o.body); mass(g, [[0, 124], [-34, 106], [-40, 146], [0, 133], [40, 146], [34, 106]].flatMap((p) => [p, p]), { seed: 4 }); g.restore();
  }

  // ---------------------------------------------------------------- 1 · the table. Everything hangs on where the bill is: q.dx drags it, and both men, left or right
  // q.T, q.R: { x, y, rot, nod, e }; q.hT, q.hR: how each hand holds (handSlap's fa, fl, ta, spread); q.W: the waiter's face, or false; q.dump: { x, y, up, rot, sq } or false; q.bowls: [{ up, rot, x, y, off }, …]
  function table(g, q) {
    const dx = q.dx || 0, blow = q.blow ?? 0, T = { x: 236, y: 1090, rot: 0.06, nod: 0, e: GL, ...q.T }, R = { x: 834, y: 1100, rot: -0.05, nod: 0, e: GL, ...q.R }, F = { x: 545 + dx, y: 1506, rot: -0.045 + dx * 0.0004, ...q.F };
    if (!q.split) { brush(g, [[-690, 1500, 20], [-90, 1700, 30], [220, 1836, 40], [560, 1874, 44], [900, 1830, 38], [1170, 1690, 26], [1700, 1480, 16]], { dry: 0.5, wet: 0.4, seed: 5 }); }
    if (blow > 0.02) { g.save(); g.translate(540, 1516); g.scale(1, 0.66); burst(g, 0, 0, 150, 150 + 850 * blow, { seed: 11, n: 30, w: 92 * Math.min(1, blow * 1.6), drops: 0, arc: [-0.1, Math.PI + 0.1] }); g.restore(); }
    const cr = q.crack ?? 1; for (const [a, len, sd] of [[0.42, 460, 3], [1.2, 420, 5], [1.95, 430, 8], [2.7, 460, 4]]) P.crack(g, 540 + Math.cos(a) * 150, 1546 + Math.sin(a) * 90, a, len * cr, 20 * cr, sd);
    if (q.W !== false) bustW(g, 520, 884 + (q.wy || 0), 1.0, { e: q.W, rot: q.wrot || 0 });
    // the last dumpling, on its plate between them
    if (q.dump !== false) { const d = { x: 497, y: 1296, rot: 0.05, up: 0, sq: 0, ...q.dump }; g.save(); shape(g, [[404, 1330], [497, 1306], [590, 1330], [560, 1356], [434, 1356]]); ln(g, [[402, 1329], [440, 1311], [497, 1305], [556, 1311], [592, 1329], [556, 1350], [497, 1357], [438, 1350], [402, 1329]], 6.5, { p: 'flat', seed: 3 }); ln(g, [[432, 1330], [497, 1318], [562, 1330]], 3, { p: 'flat' }); g.restore();
      if (d.up > 4) for (const k of [-1, 0, 1]) ln(g, [[497 + 34 * k, 1300], [497 + 36 * k, 1300 - d.up * 0.55]], 5, { p: 'out' }); H(g, (h) => { h.save(); h.translate(d.x, d.y - d.up + 26); h.scale(1 + d.sq * 0.7, 1 - d.sq); P.dumpling(h, 0, -26, 118, { rot: d.rot }); h.restore(); }, 4); }
    // the tall one: a black cardigan
    H(g, (h) => { const x = T.x - 236, y = T.y - 1090; h.save(); h.translate(x * 0.8, y * 0.6);
      mass(h, [[120, 1124], [214, 1234], [262, 1266], [240, 1334], [214, 1424], [150, 1504], [-60, 1564], [-360, 1600], [-460, 1300], [-160, 1280], [-60, 1290], [30, 1254]], { seed: 6 }); lift(h, [[30, 1300, 10], [100, 1400, 26], [60, 1500, 8]], { dry: 0.93, seed: 4 }); h.restore();
      const [X, Y] = K.nodAt(T.x, T.y, 1.95, false, T.nod, [-14, 112]); M.tallQ(h, X, Y, 1.95, { seed: 1, e: T.e, rot: T.rot + T.nod }); }, 5);
    // the round one: a white shirt and braces
    H(g, (h) => { const x = R.x - 834, y = R.y - 1100; h.save(); h.translate(x * 0.8, y * 0.6);
      shape(h, [[1660, 1254], [990, 1244], [890, 1294], [856, 1404], [900, 1524], [1660, 1744]]); ln(h, [[1640, 1270], [1240, 1256], [1100, 1248], [990, 1244], [892, 1294], [856, 1404], [880, 1494]], 14); brush(h, [[1010, 1248, 44], [964, 1334, 48], [952, 1474, 40]], { dry: 0.3, seed: 12 }); wash(h, [[1000, 1404], [900, 1444], [900, 1534], [1100, 1604], [1100, 1424]], 0.2, { dir: 0.3 }); h.restore();
      const [X, Y] = K.nodAt(R.x, R.y, 1.95, true, R.nod, [-6, 96]); M.roundQ(h, X, Y, 1.95, { seed: 1, e: R.e, flip: true, rot: R.rot - R.nod }); }, 5);
    if (q.under) q.under(g);
    // the bill, and both hands on it
    P.folder(g, F.x, F.y, 520, { seed: 1, k: 0.74, rot: F.rot });
    const hx = q.thx ?? dx, hr = q.rhx ?? dx, hyT = q.thy || 0, hyR = q.rhy || 0;
    M.handSlap(g, 60 + hx, 1522 + hyT, 1.6, { seed: 1, rot: -0.05, ...q.hT }); M.handSlap(g, 1004 + hr, 1522 + hyR, 1.6, { seed: 2, flip: true, rot: 0.05, chub: 1, ...q.hR });
    g.save(); g.translate(hx, hyT); poly(g, [[16, 1468], [70, 1472], [76, 1574], [18, 1582]], PAPER); ln(g, [[70, 1468], [77, 1522], [74, 1578]], 7, { p: 'flat' }); for (const [a, b, c, d] of [[72, 1480, 92, 1473], [76, 1504, 96, 1508], [76, 1542, 92, 1553], [73, 1568, 88, 1582]]) ln(g, [[a, b], [c, d]], 3.4, { p: 'in' });
    brush(g, [[34, 1526, 130], [-30, 1546, 150], [-120, 1586, 150], [-260, 1630, 150], [-520, 1690, 150]], { dry: 0.1, wet: 0.85, seed: 8 }); g.restore();
    g.save(); g.translate(hr, hyR); M.tube(g, [[1640, 1650, 220], [1340, 1600, 210], [1200, 1566, 200], [1120, 1536, 180], [1062, 1524, 152]], { lw: 12, seed: 5 }); g.restore();
    // soup, two bowls: all they had
    for (const [k, x, y] of [[0, 178, 1706], [1, 896, 1712]]) { const u = (q.bowls || [{}, {}])[k] || {}, up = u.up || 0; if (u.off) continue; if (up < 6) wash(g, [[x - 90, y + 34], [x + 110, y + 34], [x + 130, y + 60], [x - 70, y + 62]], 0.4, { rough: 5 }); H(g, (h) => P.bowl(h, x + (u.x || 0), y - up, 218, { rot: u.rot || 0, seed: 2 + k }), 4); }
    if (blow > 0.02) drops(g, 540, 1566, { n: 120, dir: Math.PI / 2, spread: 2.9, len: 720 * Math.min(1, 0.4 + blow * 0.6), size: 26, seed: 9, streak: 0.8 }); else drops(g, 540, 1566, { n: 60, dir: Math.PI / 2, spread: 2.9, len: 620, size: 20, seed: 9, streak: 0 });
  }
  const title = (g) => { const o = { w: 0.225, cond: 0.88, track: 0.12 }; L.line(g, 'ONLY ONE', 84, 412, 126, { ...o, seed: 3 }); L.line(g, 'OF THEM', 84, 561, 126, { ...o, seed: 9 }); L.line(g, 'CAN PAY.', 84, 710, 126, { ...o, seed: 14 }); };
  // the table, in two: d = seconds since it went
  function broken(h, d) {
    const o = 0.35 + 0.65 * V.E.back(clamp(d / 0.24));
    // the drop between the halves
    const A = [[-26, -20], [-52, 50], [-20, 96], [-96, 170], [-58, 236], [-150, 330], [-110, 420]], C = [[190, 420], [120, 318], [168, 240], [74, 176], [116, 92], [40, 40], [58, -20]];
    for (const k of [-1, 1]) {                                                     // each half tips towards the crack
      h.save(); h.translate(540 + 30 * k, 1650); h.rotate(0.12 * k * -1 * o); const x = (a) => a * k;
      const E = [[x(-10), -110], [x(700), -130], [x(700), 60], [x(420), 150], [x(150), 196], [x(20), 206]]; poly(h, E, PAPER);
      brush(h, [[x(700), 56, 30], [x(420), 150, 40], [x(150), 196, 46], [x(26), 206, 40]], { dry: 0.35, wet: 0.5, seed: 6 + k }); brush(h, [[x(700), 110, 14], [x(420), 204, 20], [x(170), 250, 22], [x(60), 258, 16]], { dry: 0.8, seed: 9 + k });
      for (const [a, len, sd] of [[k < 0 ? 2.9 : 0.24, 260, 3], [k < 0 ? 2.5 : 0.62, 220, 5]]) P.crack(h, x(70), 40, a, len, 20, sd); h.restore(); }
    mass(h, [...A, ...C].map(([a, c]) => [540 + a * o * 1.15, 1570 + c]).flatMap((p) => [p, p]), { seed: 3, rough: 3 });
    { const R = rng(17); for (let i = 0; i < 15; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.5, q = (150 + 420 * R()) * o, x = 540 + Math.cos(a) * q * 1.25, y = 1690 + Math.sin(a) * q * 0.36, l = 30 + 60 * R(), z = 6 + 10 * R(), c = Math.cos(a + (R() - 0.5)), v = Math.sin(a + (R() - 0.5)); poly(h, [[x, y], [x + c * l * 0.4 - v * z, y + v * l * 0.4 + c * z], [x + c * l, y + v * l], [x + c * l * 0.5 + v * z * 0.6, y + v * l * 0.5 - c * z * 0.6]], INK); } }
  }
  // soup: black, with the noodles showing white
  function pour(g, P0, w, sd, o = {}) {
    brush(g, P0.map(([x, y], i) => [x, y, w * [0.7, 1, 1.05, 0.9, 0.6][Math.min(4, i)]]), { dry: o.dry ?? 0.5, wet: 0.55, seed: sd, rag: 1.6 }); lift(g, P0.map(([x, y], i) => [x - w * 0.22, y, w * 0.12]), { dry: 0.94, seed: sd + 1 }); lift(g, P0.map(([x, y], i) => [x + w * 0.26, y, w * 0.08]), { dry: 0.94, seed: sd + 2 });
  }
  function noodle(g, P0, w = 13) { ln(g, P0, w + 9, { p: 'flat', seed: 2 }); ln(g, P0, w, { p: 'flat', seed: 2, col: PAPER }); }
  const onion = (g, x, y, r, a = 0) => { const Q = []; for (let i = 0; i <= 12; i++) Q.push([x + Math.cos(i / 12 * TAU + a) * r, y + Math.sin(i / 12 * TAU + a) * r * 0.75]); ln(g, Q, r * 0.95, { p: 'flat' }); ln(g, Q, r * 0.4, { p: 'flat', col: PAPER }); };
  // the sole of his shoe, coming at us; it has a hole in it
  function sole(g, x, y, s, a) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    const F = [[-6, -262], [58, -246], [96, -190], [100, -110], [78, -30], [62, 40], [74, 120], [72, 196], [34, 244], [-22, 250], [-66, 220], [-78, 150], [-66, 60], [-74, -20], [-98, -110], [-92, -196], [-58, -246]];
    shape(g, F.map(([p, q]) => [p * 1.12, q * 1.07])); mass(g, F.map(([p, q]) => [p * 1.12, q * 1.07]), { seed: 3, rough: 2 }); shape(g, F.map(([p, q]) => [p * 0.98, q * 0.985])); mass(g, F.map(([p, q]) => [p * 0.9, q * 0.94]), { seed: 4, rough: 2 });
    poly(g, [[-80, 92], [76, 84], [77, 96], [-80, 106]], PAPER); for (const [p, q] of [[-44, 140], [-44, 190], [-14, 222], [24, 216], [46, 176], [44, 134]]) M.dot(g, p, q, 4.6, PAPER);
    for (const [p, q, l] of [[-52, -210, 70], [40, -214, 60], [-70, -60, 60], [58, -60, 50], [-46, 20, 50]]) lift(g, [[p, q, 3], [p + 8, q + l * 0.5, 9], [p + 4, q + l, 3]], { dry: 0.9, seed: p + 99 });
    ln(g, [[-60, -150], [-6, -120], [52, -150]], 9, { p: 'flat', col: PAPER }); ln(g, [[-66, -96], [-6, -66], [58, -98]], 9, { p: 'flat', col: PAPER }); ln(g, [[-60, -44], [-6, -16], [50, -46]], 9, { p: 'flat', col: PAPER }); g.restore();
  }
  // the ridge and its tiles. y = the ridge, o.col for the lines, o.n rows
  function roof(g, y, o = {}) {
    const col = o.col || INK; for (let i = 0; i < 12; i++) ln(g, [[30 + (i - 1) * 116, y + 40], [4 + (i - 1) * 121, y + 130], [-34 + (i - 1) * 130, y + 420]], 9, { p: 'in', seed: i, col });
    for (const [r, k] of [[96, 1], [176, 1.05], [272, 1.12]]) for (let i = -1; i < 11; i++) { const w = 122 * k, x = -20 + i * w - r * 0.1; ln(g, [[x, y + r], [x + w * 0.5, y + r + 18], [x + w, y + r]], 7, { seed: i + 3, col }); }
    brush(g, [[-80, y + 26, 64], [300, y, 80], [760, y, 78], [1160, y + 28, 56]], { dry: 0.4, wet: 0.4, seed: 14, col });
  }
  const RA = 1.68;                                                                 // the way the rain leans, all film long
  const redbox = (x0, y0, x1, y1) => (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
  // rain that only falls where he isn't holding anything: the edges of the picture
  const edges = (g, t, m = 46) => K.rain(g, t, { n: 420, ang: RA, len: 80, w: 2.2, seed: 4, dry: (x) => x > m && x < 1080 - m });

  // T and R from the chest up, on the ridge. q.T, q.R: { x, y, s, head, body, e }; q.front(g) is what's in front of them
  function pair(g, q = {}) {
    const T = { x: 308, y: 1050, s: 1.8, head: 0.34, body: 0, ...q.T }, R = { x: 784, y: 1072, s: 1.8, head: 0.3, body: 0, ...q.R };
    H(g, (h) => K.bustT(h, T.x, T.y, T.s, { seed: 1, b: 420, ...T }), 7); H(g, (h) => K.bustR(h, R.x, R.y, R.s, { seed: 1, b: 420, flip: true, ...R }), 7);
    if (q.front) q.front(g);
    if (q.ridge !== false) { const y = q.ry || 1690; shape(g, [[-100, y], [1180, y], [1180, 2000], [-100, 2000]].flatMap((p) => [p, p])); for (let i = 0; i < 12; i++) ln(g, [[30 + (i - 1) * 116, y + 30], [4 + (i - 1) * 121, y + 110], [-34 + (i - 1) * 130, y + 300]], 9, { p: 'in', seed: i }); for (const r of [90, 176]) for (let i = -1; i < 11; i++) ln(g, [[-20 + i * 124, y + r], [42 + i * 124, y + r + 18], [104 + i * 124, y + r]], 7, { seed: i + 3 }); brush(g, [[-80, y + 26, 64], [300, y, 80], [760, y, 78], [1160, y + 28, 56]], { dry: 0.4, wet: 0.4, seed: 14 }); }
  }
  const DOWN = { eyes: 'open', look: [2, 5], mouth: 'flat', wind: 0 };
  // the rubber stamp: a red box and PAID in it, inked unevenly. In a box about 820 wide, round (0, 0)
  function stamp(g, x, y, s, a) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    for (const [k, w] of [[0, 22], [32, 9]]) for (const Q of [[[-410 + k, -150 + k], [0, -154 + k], [410 - k, -148 + k]], [[410 - k, -152 + k], [412 - k, 0], [408 - k, 150 - k]], [[412 - k, 148 - k], [0, 152 - k], [-410 + k, 150 - k]], [[-408 + k, 152 - k], [-412 + k, 0], [-410 + k, -152 + k]]]) brush(g, Q.map(([p, q]) => [p, q, w]), { col: RED, dry: 0.45, wet: 0.5, seed: 5 + k, rag: 0.4 });
    L.line(g, 'PAID', 4, 96, 196, { align: 'center', w: 0.24, cond: 1.02, track: 0.16, seed: 4, col: RED, dry: 0.3, jitter: 0.3 }); g.restore();
  }
  // one bill. o.word is what the waiter has written across the top
  function sheet(g, o = {}) {
    const X0 = 96, X1 = 976, Y0 = 268, Y1 = 1760; g.save(); if (o.rot) { g.translate(536, 1000); g.rotate(o.rot); g.translate(-536, -1000); }
    shape(g, [[X0, Y0], [X1, Y0 + 6], [X1 + 4, Y1], [X0 - 4, Y1 - 6]].flatMap((p) => [p, p, p])); ln(g, [[X0, Y0], [536, Y0 - 3], [X1, Y0 + 6]], 7, { p: 'flat', seed: 2 }); ln(g, [[X0, Y0], [X0 - 4, 1000], [X0 - 4, Y1]], 7, { p: 'flat', seed: 3 }); ln(g, [[X1, Y0 + 6], [X1 + 5, 1000], [X1 + 4, Y1]], 10, { p: 'flat', seed: 4 }); 
    if (o.word) L.line(g, o.word, 150, 500, o.h || 158, { w: 0.2, cond: Math.min(0.92, 0.82 * 760 / (L.width(o.word, o.h || 158, { cond: 0.82, track: 0.12 }) || 1)), track: 0.12, seed: o.seed || 5 });
    brush(g, [[150, 566, 8], [520, 562, 10], [926, 568, 7]], { dry: 0.5, seed: 4 });
    if (o.lines !== false) { const q = { w: 0.17, cond: 0.8, track: 0.12 }; L.line(g, '2 SOUP', 150, 730, 78, { ...q, seed: 3 }); L.line(g, '10.00', 926, 730, 78, { ...q, seed: 6, align: 'right' }); L.line(g, '1 DUMPLING', 150, 872, 78, { ...q, seed: 7 }); L.line(g, '2.20', 926, 872, 78, { ...q, seed: 8, align: 'right' }); brush(g, [[150, 938, 6], [520, 934, 7], [926, 940, 5]], { dry: 0.6, seed: 6 }); L.line(g, 'TOTAL', 150, 1112, 112, { ...q, w: 0.2, seed: 9 }); L.line(g, '12.20', 926, 1112, 112, { ...q, w: 0.2, seed: 10, align: 'right' }); }
    if (o.body) o.body(g); g.restore();
  }
  const cover = (g) => { shape(g, [[20, 196], [1056, 200], [1062, 1850], [14, 1846]].flatMap((p) => [p, p, p]), INK); shape(g, [[34, 210], [1042, 214], [1048, 1834], [28, 1830]].flatMap((p) => [p, p, p]), RED); brush(g, [[60, 1800, 40], [540, 1806, 54], [1020, 1800, 40]], { col: RED_D, dry: 0.6, seed: 3 }); };
  const thumbs = (g) => { M.handSlap(g, -96, 1690, 1.75, { rot: -0.16, seed: 1, spread: 0.6 }); M.handSlap(g, 1176, 1706, 1.8, { rot: 0.16, flip: true, chub: 1, seed: 2, spread: 0.6 }); };
  // what he drew on it: the two of them, and himself, looking on. A biro, not a brush. About 700 wide, round (0, 0)
  function doodle(g, x, y, s, o = {}) {
    const pl = (o.pull || 0) * 14, lf = (o.laugh || 0) * 9, bo = (o.boil || 0) * 7;
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot || 0); const w = o.w || 9, jig = (P0) => (o.boil == null ? P0 : P0.map(([a, b], i) => [a + (noise(i * 2.3 + a * 0.05, bo, 5) - 0.5) * 5, b + (noise(i * 1.9 + b * 0.05, bo, 9) - 0.5) * 5])), l = (P0, k = 1, col) => ln(g, jig(P0), w * k, { p: 'flat', seed: P0.length + (P0[0][0] | 0) + bo, rough: 0.06, col }), o1 = (cx, cy, rx, ry, k = 1) => { const Q = []; for (let i = 0; i <= 18; i++) { const a = -1.2 + i / 18 * (TAU + 0.25); Q.push([cx + Math.cos(a) * rx * (1 + 0.03 * Math.sin(i)), cy + Math.sin(a) * ry]); } l(Q, k); };
    // the bill between them, and it's red
    { const Q = [[-64, 4], [60, -8], [66, 62], [-58, 72]].map(([a, b]) => [a + pl, b]); poly(g, Q, RED); l([...Q, Q[0]].flatMap((p) => [p, p]), 0.9); }
    // the thin one, leaning on his heels
    g.save(); g.translate(pl * 0.6, 0); o1(-262, -122, 44, 54); for (const [a, b] of [[-284, -178], [-262, -184], [-240, -178]]) l([[a, b], [a + 14, b - 30], [a + 34, b - 38]], 0.7); o1(-262, -128, 17, 15, 0.9); o1(-224, -128, 16, 15, 0.9); l([[-245, -128], [-240, -128]], 0.9); l([[-262, -96], [-244, -84], [-226, -94]]);
    l([[-270, -66], [-296 - pl * 0.4, 30], [-318 - pl * 0.6, 112]]); l([[-280, -30], [-190, 8], [-66 + pl * 0.4, 24]]); l([[-286, -8], [-196, 44], [-62 + pl * 0.4, 54]]); g.restore(); l([[-318, 112], [-258, 170], [-204, 226], [-176, 222]]); l([[-318, 112], [-300, 190], [-256, 250], [-226, 248]]);
    // the round one
    g.save(); g.translate(pl * 0.6, 0); o1(268, -96, 52, 50); l([[212, -120], [226, -156], [282, -166], [322, -136], [326, -112]], 1.1); l([[196, -108], [226, -122], [270, -122], [326, -112]], 1.3); g.save(); g.fillStyle = INK; g.beginPath(); I.trace(g, [[212, -118], [228, -154], [282, -164], [320, -136], [324, -114], [270, -122]]); g.fill(); g.restore(); M.dot(g, 244, -98, 5); M.dot(g, 278, -98, 5); brush(g, [[214, -66, 8], [262, -84, 20], [308, -64, 8]], { dry: 0.2, seed: 3 });
    o1(292, 36, 82, 88); l([[232, -14], [160, 14], [66 + pl * 0.4, 14]]); l([[228, 26], [150, 46], [68 + pl * 0.4, 46]]); g.restore(); l([[256, 116], [214, 178], [188, 240], [158, 240]]); l([[316, 122], [292, 190], [262, 250], [232, 252]]);
    // and somebody in a helmet, as happy as anybody has ever been
    g.save(); g.translate(0, -lf); l([[-84, -150], [-86, -206], [-58, -262], [0, -284], [58, -262], [86, -206], [84, -150]], 1.2); l([[-84, -150], [-62, -150], [-60, -186]]); l([[84, -150], [62, -150], [60, -186]]); g.save(); g.fillStyle = INK; g.beginPath(); I.trace(g, [[-80, -206], [-50, -232], [0, -240], [50, -232], [80, -206], [54, -200], [0, -208], [-54, -200]]); g.fill(); g.restore(); M.dot(g, -86, -178, 9); M.dot(g, 86, -178, 9); l([[-62, -152], [-50, -106], [0, -78], [50, -106], [62, -152]]); l([[-34, -152], [-24, -166], [-12, -152]], 1.1); l([[12, -152], [24, -166], [36, -152]], 1.1); l([[-34, -128], [-16, -108 + lf * 0.6], [2, -103 + lf * 0.8], [20, -108 + lf * 0.6], [36, -130]], 1.2); l([[-34, -128], [36, -130]], 0.9); g.restore(); l([[0, -78 - lf], [0, -34]]); l([[0, -62 - lf], [-46, -54 - lf], [-60, -88 - lf * 2]]); l([[0, -62 - lf], [46, -54 - lf], [62, -90 - lf * 2]]);
    // the noise they make
    for (const [a, b, c, d] of [[-112, -36, -92, -74], [-78, -44, -72, -70], [100, -42, 84, -82], [-104, 104, -84, 140], [0, 104, 0, 146], [96, 96, 82, 134]]) l([[a, b], [c, d]], 0.9); g.restore();
  }
  // water down a face: beads that run and hang
  const runs = (g, L0, col = INK) => { for (const [P0, w] of L0) { ln(g, P0, w, { p: 'out', col }); const [x, y] = P0[P0.length - 1]; M.dot(g, x, y + w * 0.5, w * 0.8, col, w * 1.15); } };
  // everything they have, in a box about 500 wide
  const COINS = [[-190, -40, 34], [-120, 26, 31], [-52, -52, 35], [-158, 70, 29], [22, 34, 33], [92, -44, 31], [-20, 84, 28], [158, 30, 35], [70, 96, 30], [208, -30, 28], [148, 104, 27]];
  function coin(g, x, y, r, a = 0) { g.save(); g.translate(x, y); g.rotate(a); const E = (k) => { const Q = []; for (let i = 0; i <= 18; i++) Q.push([Math.cos(i / 18 * TAU) * r * k, Math.sin(i / 18 * TAU) * r * k * 0.72]); return Q; }; const O = E(1); shape(g, O.map(([p, q]) => [p, q + r * 0.2]), INK); shape(g, O); ln(g, O, r * 0.17, { p: 'flat', seed: r | 0 }); ln(g, E(0.66), r * 0.08, { p: 'flat' }); ln(g, [[-r * 0.06, -r * 0.24], [r * 0.04, -r * 0.28], [r * 0.04, r * 0.26]], r * 0.15, { p: 'flat' }); g.restore(); }
  function button(g, x, y, r) { g.save(); g.translate(x, y); g.scale(1, 0.78); M.dot(g, 0, r * 0.18, r * 1.04, INK); M.dot(g, 0, 0, r, INK); M.dot(g, 0, 0, r * 0.8, PAPER); M.dot(g, 0, 0, r * 0.66, INK); for (const [a, b] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) M.dot(g, a * r, b * r, r * 0.13, PAPER); g.restore(); ln(g, [[x - r * 0.2, y - r * 0.2], [x - r * 0.9, y - r * 1.1], [x - r * 1.5, y - r * 0.9]], 4, { p: 'in' }); }
  function half(g, x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const Q = [[-60, 30], [-56, -20], [-20, -52], [22, -50], [36, -26], [20, -10], [34, 8], [16, 24], [26, 40], [-20, 46]]; shape(g, Q); wash(g, [[-56, 14], [0, 26], [24, 30], [22, 42], [-20, 46], [-56, 32]], 0.24, { rough: 2 }); ln(g, [[-20, 46], [-60, 30], [-56, -20], [-20, -52], [22, -50]], 9, { p: 'flat' }); ln(g, [[22, -50], [38, -26], [20, -10], [36, 8], [16, 24], [28, 40], [-20, 46]], 7, { p: 'flat', seed: 4 }); for (const [a, b] of [[-32, -40], [-10, -48], [10, -44]]) ln(g, [[a, b], [a + 4, b + 30]], 5.5, { p: 'in' }); M.dot(g, 6, 4, 4); M.dot(g, 0, 18, 3); g.restore(); }

  window.STAGE = { H, shot, say, tell, cam, GL, SHO, bustW, table, title, broken, pour, noodle, onion, sole, roof, RA, redbox, edges, pair, DOWN, stamp, sheet, cover, thumbs, doodle, runs, COINS, coin, button, half };
  window.FILM = { SHOTS, paint(g, t) { const s = SHOTS.find((q) => t >= q.from - 1e-6 && t < q.to - 1e-6) || SHOTS[SHOTS.length - 1]; paper(g); g.save(); s.draw(g, t - s.from, s.to - s.from, t); g.restore(); } };
})();
