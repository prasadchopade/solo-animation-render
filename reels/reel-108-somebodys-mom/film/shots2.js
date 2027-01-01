// shots2.js: the rest of the pictures: statement 2 from the boots on, statement 3, and what the police found. Each one is NAME(g, t, o), t seconds in;
// o has the times of the words that matter in it (film.js gives them)
import { S, sheet, line, hatch, solid, blank, within, dot, spline, loop, oval, box, tube, rnd, lerp, clamp, at, noise, smooth, out3, inOut, light, salted, TAU } from './pen.js';
import { write, type, rule } from './letters.js'; import * as M from './mom.js'; import * as N from './men.js'; import * as W from './world.js'; import * as Po from './police.js'; import * as Pe from './people.js';
const FW = 1080, FH = 1920, say = (k, rows, x, y, h, ink, o = {}) => rows.forEach((s, i) => { const t = o.t ?? 9, a = (o.at || [])[i] ?? i * 0.16; if (t > a) write(k, s, x, y + i * h * (o.lead ?? 1.26), h, { ink, align: o.align || 'l', w: 5.8, bold: 4, heavy: h > 84 ? 4 : 3, fat: h * 0.108, cond: o.cond ?? 0.8, track: 8, seed: (o.seed ?? 200) + i, to: clamp((t - a) / 0.22) }); });
// a floor that runs off the picture: the mark where the wall stops, and a few boards
const floor = (k, y, ink = 'K') => line(k, [[-20, y], [1100, y]], { ink, w: 5, seed: 1 });
export const MORE = {
  near(g, t, o = {}) {
    const D1 = o.d1 ?? 0.55, D2 = o.d2 ?? 1.2, dip = smooth((t - D1 - 0.28) / 0.2), a = smooth((t - D1) / 0.13), b = smooth((t - D2) / 0.13), lx = -a + 1.9 * b;
    sheet(g, FW, FH, null, (k) => {
      for (let i = 0; i < 4; i++) line(k, [[-20, 1180 + i * 150 + i * i * 22], [1100, 1180 + i * 150 + i * i * 22]], { ink: 'K', w: 3, passes: 1, seed: 600 + i });
      at(k, 540, 2100, 0, 2.5, () => M.front(k, { who: 'mine', lx, ly: 1.1 * a, shut: Math.max(0, 1 - Math.abs(t - 0.28) / 0.09) }));
      // an arm, a cuff, a fist and a muzzle. Each of them shakes on its own
      [[-60, 560, 236, 742, 0, 1], [-60, 1130, 226, 1000, 1, 1], [1140, 520, 846, 736, 2, -1], [1140, 1150, 858, 1010, 3, -1]].forEach(([x0, y0, x1, y1, n, d]) => { const X = x1 + 7 * noise(t * 7, n * 9), Y = y1 + 10 * noise(t * 6, n * 9 + 4) + 92 * dip * (0.7 + 0.3 * (n % 2)), dx = X - x0, dy = Y - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; salted(n, () => { const Wr = [X - ux * 92, Y - uy * 92], ang = Math.atan2(lerp(uy, 0.5, dip * 0.5), ux), A = tube([[x0, y0], [(x0 + Wr[0]) / 2, (y0 + Wr[1]) / 2 + 16], Wr], [190, 168, 122], 9); N.pistol(k, Wr[0] + Math.cos(ang) * 40, Wr[1] + Math.sin(ang) * 40, ang, 1.75, { flip: d < 0 }); blank(k, A.poly, 1); solid(k, A.poly, { ink: 'K', gap: 6.4, w: 4.4, seed: 2500 + n * 9, ang: ang * 57.3 + 62, turn: 46, jag: 3 }); line(k, A.a, { ink: 'K', w: 5.8, dense: true, seed: 2501 + n * 9 }); line(k, A.b, { ink: 'K', w: 5.8, dense: true, seed: 2502 + n * 9 }); line(k, [A.a[A.a.length - 1], A.b[A.b.length - 1]], { ink: 'K', w: 5.4, seed: 2503 + n * 9 }); }); });
    }, { page: 17 });
  },
  // four pairs of boots on the mat, four guns in a row on the counter, smallest to biggest. The last one isn't straight. It is now
  tidy(g, t, o = {}) {
    const ST = 0.42, u = smooth((t - ST) / 0.16), inn = smooth((t - 0.06) / 0.3) * (1 - smooth((t - 0.86) / 0.34));
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      const C = 800, F = 1530;
      W.counter(k, -20, 1060, C, 420); [[206, 112], [356, 152], [546, 200]].forEach(([x, L], i) => N.piece(k, x, C - 66 * L / 200, L, 0, i + 1)); { const L = 296, x = 806, a = 0.2 * (1 - u); N.piece(k, x + 10 * (1 - u), C - 66 * L / 200 - 10 * (1 - u), L, a, 4); }
      floor(k, F - 108); W.mat(k, 60, 940, F, 104); [[176, 0.84], [386, 0.94], [606, 1.06], [842, 1.24]].forEach(([x, q], i) => N.boots(k, x, F - 18, q, i + 1));
      // and somebody had another one
      { const A0 = (o.one ?? 2.42) - 0.3, v = smooth((t - A0) / 0.3) * (1 - smooth((t - A0 - 0.62) / 0.3)), L = 74; if (t > A0 + 0.3) N.piece(k, 96, C - 66 * L / 200, L, 0, 7); if (v > 0.01) { const X = lerp(-190, 74, v), Y = C - 96 - (1 - v) * 40; if (t <= A0 + 0.3) N.piece(k, X + 26, Y + 74, L, 0.1, 7); N.reachIn(k, X - 330, Y - 210, X + 14, Y + 46); } }
      // one finger
      if (inn > 0) N.thumb(k, 918 + (1 - inn) * 330, C - 176 + u * 26 - (1 - inn) * 330, -0.72, 0.94, { ink: 'R' });
      W.headWrite(k, '2', 'A SUSPECT');
    }, { page: 7 });
  },
  // three boys in a row, and the biggest one with his nose in the corner. o.ask: when she says it
  corner(g, t, o = {}) {
    const AS = o.ask ?? 0.2, FI = (o.done ?? AS + 1.0) + 0.1, UP = FI + 0.95;
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      const F = 1500, CX = 842; line(k, [[CX, 600], [CX, F - 126]], { ink: 'K', w: 5, seed: 2 }); line(k, [[CX, F - 126], [-20, F - 40]], { ink: 'K', w: 5, seed: 3 }); line(k, [[CX, F - 126], [1100, F - 64]], { ink: 'K', w: 5, seed: 4 }); hatch(k, [[CX, 600], [1100, 560], [1100, F - 66], [CX, F - 126]], { ink: 'K', ang: 88, gap: 17, w: 3.6, len: 300, seed: 5, jag: 16, a: 0.5 });
      const sh = (x, y, w) => hatch(k, loop([[x - w, y - 4], [x, y - 9], [x + w, y - 4], [x + w * 1.14, y + 7], [x, y + 13], [x - w * 0.9, y + 9]], 6), { ink: 'K', ang: 4, gap: 5.6, w: 3.8, len: 90, seed: 40 + x, jag: 8, a: 0.8 }); sh(850, F + 22, 96); sh(606, F + 102, 82); sh(372, F + 112, 86); sh(138, F + 102, 80);
      at(k, 850, F + 20, 0, 0.84, () => N.corner(k, { up: inOut((t - UP) / 0.4) }));
      [[3, 606, 0.24], [2, 372, 0.12], [1, 138, 0]].forEach(([w, x, d]) => { const p = t > FI + d, look = t > AS + 0.25; salted(w, () => at(k, x, F + 110 - (w === 2 ? 0 : 10), 0, 0.76, () => N.boy(k, w, { hole: w === 1 ? 1 : 0, point: p ? 1 : 0, aim: [[0, 0], [338, -1010], [318, -560], [292, -640]][w], lx: p ? 1 : look ? -0.2 : 0.3, ly: p ? 0 : look ? 0.9 : 0.4, brow: look ? 1 : 0.6, tilt: p ? 0 : 0.03 * (w - 2) }))); });
      say(k, ['WHO STARTED', 'THIS?'], 72, 396, 96, 'R', { t: t - AS, at: [0, (o.this ?? 0.62) - AS], seed: 210 }); W.headWrite(k, '2', 'A SUSPECT');
    }, { page: 7 });
  },
  // a wall of sandwiches, fifteen faces, and one hand that can't wait. o.later: when she says so
  lunch(g, t, o = {}) {
    const LA = o.later ?? 2.05, DROP = LA + 0.86, sad = t > DROP, HZ = t < DROP - 0.06 ? out3((t - 1.62) / 0.6) : 1 - smooth((t - DROP + 0.06) / 0.24);
    // out of one shopping bag, like somebody dealing cards: one swing of her arm, one row
    const F0 = 0.50, GAP = 0.27, N5 = [7, 6, 5, 4, 3], v0 = (t - F0 + 0.135) / GAP, r0 = Math.floor(v0), v = v0 - r0, busy = t > F0 - 0.2 && r0 < 5, out = busy && r0 >= 0 ? smooth((v - 0.12) / 0.36) * (1 - smooth((v - 0.74) / 0.26)) : 0, watch = busy && r0 >= 0 && v > 0.45;
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      const C = 1326, mood = sad ? 'sad' : 'hungry', lk = (x) => (sad ? { lx: clamp((220 - x) / 300, -1, 1), ly: 0.9 } : busy ? { lx: clamp(((watch ? 760 : 250) - x) / 160, -1, 1), ly: watch ? 0.5 : 1 } : { lx: clamp((690 - x) / 300, -1, 1), ly: 1 }), dx = busy ? (watch ? 9 : -9) : 0;
      // three rows of them, and every head goes with every sandwich
      [[712, 0.76, [['p', 8, 196], ['p', 3, 344], ['p', 2, 748], ['p', 6, 862]]], [846, 0.8, [['p', 0, 104], ['p', 5, 262], ['b', 1, 440], ['b', 3, 634], ['p', 9, 796], ['b', 0, 972]]], [972, 0.88, [['p', 7, 44], ['p', 10, 326], ['p', 1, 506], ['b', 2, 830], ['p', 4, 1046]]]].forEach(([y, q, row], r) => light(1 - (2 - r) * 0.1, () => row.forEach(([kind, i, x]) => { const nod = sad ? 10 : busy ? (watch ? -5 : 4) : 4 * Math.sin(t * 5 + x); salted(i + r * 20, () => at(k, x + dx * (0.7 + 0.5 * rnd(x)), y + nod, 0, q, () => { if (kind === 'b') N.half(k, i, { ...lk(x), ...(i === 2 && !busy && !sad ? { lx: t > LA + 0.1 ? -1 : 0, ly: t > LA + 0.1 ? 0.6 : 1.4 } : {}), turn: busy ? (watch ? 0.4 : -0.4) : 0, brow: sad ? 1 : 0.9, say: sad ? 0 : 0.5, tilt: 0 }); else at(k, 0, 740 * Pe.WHO11[i].h + 20, 0, 1, () => Pe.person(k, i, { half: 1, mood, ...lk(x) })); })); })));
      N.sneak(k, 838, 992, HZ, 'arm'); blank(k, [[-20, C - 112], [1100, C - 112], [1100, C + 4], [-20, C + 4]]); line(k, [[-20, C - 112], [1100, C - 112]], { ink: 'K', w: 5, seed: 31 }); W.counter(k, -20, 1100, C, 250); const air = []; N5.forEach((n, r) => { for (let i = 0; i < n; i++) { const u = clamp((t - F0 - r * GAP - i * 0.011) / 0.235), X = 726 + (i - (n - 1) / 2) * 104, Y = C - 30 - r * 68; if (u <= 0) continue; const sd = 1700 + r * 20 + i; if (u >= 1) N.foil(k, X + (rnd(sd) - 0.5) * 12, Y + (rnd(sd * 1.3) - 0.5) * 6, (rnd(sd * 1.7) - 0.5) * 0.13, [0.9 + 0.08 * rnd(sd * 2.1), 0.86 + 0.14 * rnd(sd * 2.9)], sd); else air.push([lerp(424, X, u), lerp(1262, Y, u) - (170 + 14 * i) * 4 * u * (1 - u) * 0.62, (1 - u) * (-1.7 - 0.25 * i), lerp(0.6, 0.92, u), 1700 + r * 20 + i]); } }); air.forEach(([x, y, a, q, sd]) => N.foil(k, x, y, a, q, sd)); if (HZ > 0.62) N.sneak(k, 838, 992, HZ, 'fingers');
      // and her, who isn't even looking
      floor(k, 1800); M.bag(k, 384, 1572, { seed: 357, slack: 0.5 }); const hip = smooth((t - F0 - GAP * 4 - 0.14) / 0.2), sw = (a, m, b) => lerp(lerp(a, m, out), lerp(m, b, out), out), R = [lerp(sw(10, 236, 214), 116, hip), lerp(sw(-206, -250, -506), -280, hip), hip > 0.5 ? -1 : 1];
      at(k, 208, 1790, busy ? lerp(-0.035, 0.05, out) : 0, 1.0, () => M.front(k, { who: 'hostage', fill: clamp((t - 0.02) / 0.46), bags: false, lx: lerp(0, 1, smooth((t - LA + 0.5) / 0.2)), ly: lerp(0, -0.6, smooth((t - LA + 0.5) / 0.2)), reach: { 1: R, '-1': [-34, -250, 1] }, hold: { '-1': (q, x, y) => { M.bag(q, x, y + 2, { seed: 300 }); M.fist(q, x, y, -1); } } }));
      say(k, ['THOSE ARE FOR LATER.'], 72, 378, 76, 'R', { t: t - LA, at: [0], cond: 0.78, lead: 1.24, seed: 220 }); W.headWrite(k, '3', 'A HOSTAGE', { to: clamp(t / 0.5) });
    }, { page: 8 });
  },
  // put them in the fridge. No fridge that way. No fridge that way. Ah
  fridge(g, t, o = {}) {
    const PUT = o.put ?? 0.25, L1 = PUT + 0.52, L2 = PUT + 1.06, SE = PUT + 1.24, lx = t < L1 ? -1 : t < L2 ? 1 : 0.9, seen = t > SE;
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      const F = 1560; floor(k, F - 120); W.vault(k, 706, 960, 1.5, { shelf: (q, i, x, y) => { for (let n = 0; n < (i === 0 ? 4 : 5); n++) N.bundle(q, -124 + n * 62 + (i === 0 ? 30 : 0), y - 18, 0, 0.56, 1750 + i * 30 + n); if (i === 1) for (let n = 0; n < 4; n++) N.bundle(q, -92 + n * 62, y - 44, 0, 0.56, 1770 + n); } });
      at(k, 292, F + 60, 0, 0.98, () => N.laden(k, 1, { lx, turn: t < 0.1 ? 0 : t < L1 ? -0.9 : t < L2 ? -0.1 : seen ? 0.95 : 0.3, ly: seen ? -0.5 : 0.1, brow: seen ? 1.4 : 0.8, tilt: seen ? 0.1 : lx * 0.05, stack: (q) => { for (let r = 0; r < 5; r++) for (let i = 0; i < 2; i++) N.foil(q, -50 + i * 100 + (r % 2) * 10, -14 - r * 62, 0, 0.9, 1800 + r * 9 + i); } }));
      say(k, ['PUT THEM IN THE FRIDGE.'], 72, 372, 72, 'R', { t: t - PUT, at: [0], cond: 0.72, lead: 1.24, seed: 223 }); W.headWrite(k, '3', 'A HOSTAGE');
    }, { page: 8 });
  },
  // her bags, big. So that's where it's going
  stash(g, t) {
    const u = out3((t - 0.06) / 0.26), dn = smooth((t - 0.36) / 0.16), go = smooth((t - 0.62) / 0.24), sq = dn * (1 - smooth((t - 0.56) / 0.2));
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      const C = 1420; W.counter(k, -20, 1100, C, 330); floor(k, 1752);
      at(k, 300, C - 740, 0, 3.3, () => M.bag(k, 0, 0, { seed: 300, in: (q) => { N.bundle(q, -14, 58, 0.12, 0.62, 2841); N.bundle(q, 20, 52, -0.2, 0.6, 2845); } }));
      const X = 772, Y = C - 744; at(k, X, Y, 0, [3.34 * (1 + 0.03 * sq), 3.34 * (1 - 0.03 * sq)], () => M.bag(k, 0, 0, { seed: 357, in: (q) => { N.bundle(q, -18, 60, -0.14, 0.62, 2851); N.bundle(q, 22, 60, 0.16, 0.6, 2855); const hx = lerp(120, 4, u), hy = lerp(-60, 8, u) + dn * 30; N.bundle(q, hx, hy, 0.06, 0.64, 2859); } }));
      if (go < 1) { const hx = X + lerp(120, 4, u) * 3.34 + go * 420, hy = Y + (lerp(-60, 8, u) + dn * 30) * 3.34 - go * 330; at(k, hx + 30, hy - 34, 0, 1.5, () => N.reachIn(k, 330, -250, 0, 0)); }
      W.headWrite(k, '3', 'A HOSTAGE');
    }, { page: 9 });
  },
  // out they come, in twos, holding hands. Sixteen of them, and the one who said no has to hold hers
  twos(g, t, o = {}) {
    const hop = (i) => Math.sin(t * 7.6 + i * 0.4), bb = (i) => -Math.abs(Math.cos(t * 7.6 + i * 0.4)) * 14;
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      W.night(k, [[-20, 372], [1100, 372], [1100, 560], [-20, 560]], t, { n: 30, seed: 7, hand: 500 }); W.bank(k, 842, 792, 0.52, { door: 1 }); line(k, [[-20, 792], [1100, 792]], { ink: 'B', w: 4.6, seed: 4 }); W.pelt(k, t, { y0: 800, y1: 1880, n: 70, out: (x, y) => x > 60 && x < 800 && y > 760 });
      // the line of them, back to front
      const P = [[766, 824, 0.13, 'p', 9, 'p', 8], [748, 866, 0.19, 'p', 6, 'p', 7], [720, 928, 0.26, 'p', 2, 'p', 5], [684, 1016, 0.35, 'p', 10, 'p', 1], [640, 1130, 0.46, 'b', 3, 'p', 4], [588, 1270, 0.58, 'b', 2, 'p', 3], [520, 1420, 0.72, 'b', 1, 'p', 0]];
      P.forEach(([x, y, q, k1, i1, k2, i2], n) => light(lerp(0.62, 1, n / 6), () => { const gap = 250, hy = -438, one = (kind, i, d) => { const w = kind === 'b' ? N.BOY[i] : Pe.WHO11[i], R = { [-d]: [-d * (gap / 2 - 6), hy, -d] }; if (kind === 'b') N.boy(k, i, { step: hop(n) * d, reach: { ...R, [d]: [d * 130 * w.w, -440] }, lx: 0.2, ly: 0.9, brow: 1, nohand: { [-d]: d < 0 } }); else Pe.person(k, i, { step: hop(n) * d, reach: R, mood: 'sheep', ly: 0.6, nohand: { [-d]: d < 0 } }); }; salted(n * 3, () => at(k, x, y + bb(n) * q, 0, q, () => { at(k, -gap / 2, 0, 0, 1, () => one(k1, i1, -1)); at(k, gap / 2, 0, 0, 1, () => one(k2, i2, 1)); })); }));
      // and at the front
      at(k, 274, 1640 + bb(9), 0, 0.9, () => { N.boy(k, 0, { step: hop(9), reach: { 1: [148, -352, 1], '-1': [-176, -400] }, lx: 0.5, ly: 1, brow: 1.2, nohand: { 1: 1, '-1': 1 } }); M.bag(k, -172, -420, { seed: 380, in: (q) => N.bundle(q, 10, 56, -0.4, 0.7, 2810) }); N.hand(k, -171, -430, 30, 2812); });
      at(k, 612, 1648 + bb(9) * 0.7, 0, 1.0, () => M.front(k, { who: 'captain', hat: 1, bags: { 1: 1 }, reach: { '-1': [-204, -330, 1] }, hold: { '-1': () => {} } })); N.hand(k, 404, 1326 + bb(9) * 0.8, 29, 2813);
      Po.agog(k, 1010, 1690, 0.9, t); W.headWrite(k, '4', 'THE CAPTAIN', { to: clamp(t / 0.4) });
    }, { page: 10 });
  },
  // the bus stop. She's got somebody's mask on for a hat, and it's on back to front
  stop(g, t, o = {}) {
    const F = 1590, pull = smooth((t - 0.2) / 2.5), look = smooth((t - (o.look ?? 2.5)) / 0.3);
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      W.night(k, [[-20, 372], [1100, 372], [1100, 1010], [-20, 1010]], t, { n: 90, seed: 11, hand: 420, len: 90 }); line(k, [[-20, 1010], [1100, 1010]], { ink: 'B', w: 4.6, seed: 4 }); hatch(k, [[-20, 1200], [1100, 1190], [1100, 1216], [-20, 1226]], { ink: 'B', ang: 1, gap: 8, w: 4, len: 260, seed: 5, jag: 20 }); line(k, [[-20, 1450], [1100, 1450]], { ink: 'B', w: 5, seed: 6 }); line(k, [[-20, 1476], [1100, 1476]], { ink: 'B', w: 4.4, seed: 7 }); W.pelt(k, t, { y0: 1020, y1: 1900, n: 76, out: (x, y) => x > 70 && x < 930 && y < F });
      W.busStop(k, 112, F - 60, 980);
      const HX = 336, HZ = 1.0, hand = [236, lerp(-420, -258, pull)];
      hatch(k, loop([[160, F + 6], [540, F - 6], [1000, F + 6], [860, F + 26], [300, F + 28]], 8), { ink: 'B', ang: 1, gap: 7, w: 4, len: 240, seed: 9, jag: 20 });
      at(k, 650, F, 0, 1.0, () => Po.captainBack(k, { hand, tilt: -0.16 * look, behind: (q) => { M.bag(q, hand[0] - 4, hand[1] + 8, { seed: 341, swing: 0.34, in: (z) => N.bundle(z, -12, 54, 0.3, 0.7, 2824) }); M.bag(q, hand[0] + 6, hand[1] + 4, { seed: 362, swing: -0.34, in: (z) => N.bundle(z, 12, 54, -0.5, 0.74, 2820) }); }, umb: [-292, -776], umbrella: (q, x, y) => W.umbrella(q, x - 2, y + 20, 206, 196, -0.03) }));
      at(k, HX, F + 4, 0, HZ, () => M.back(k, { who: 'captain', bags: false, hat: 1, peep: 1 }));
      // where the rain's landing, which is on him
      for (let i = 0; i < 9; i++) { const v = (t * 2.6 + rnd(i * 3.7)) % 1, a = rnd(i * 5.1 + Math.floor(t * 2.6 + rnd(i * 3.7))); const x = 510 + a * 290, y = a > 0.3 && a < 0.7 ? 508 : 770; if (v < 0.4) for (const d of [-1, 0, 1]) line(k, [[x + d * 5, y - 6], [x + d * 16, y - 20 - (d ? 0 : 8)]], { ink: 'B', w: 4.4, passes: 1, seed: 900 + i * 3 + d, over: 0 }); }
      W.headWrite(k, '4', 'THE CAPTAIN');
    }, { page: 11 });
  },
  // the station. o.ask, o.ans: when each of them speaks
  station(g, t, o = {}) {
    const AS = o.ask ?? 0.3, AN = o.ans ?? 2.9, QE = o.askEnd ?? 1.9, AE = o.ansEnd ?? AN + 1.5, UP = o.up ?? AE + 0.35, pu = out3((t - UP) / 0.3), g1 = t > QE + 0.15 && t < AN - 0.1;
    sheet(g, FW, FH, null, (k) => {
      const SE = 1210; for (let i = 0; i < 5; i++) line(k, [[-20, 640 + i * 150], [1100, 640 + i * 150]], { ink: 'K', w: 2.6, passes: 1, seed: 20 + i }); W.clock(k, 916, 606, 66, 31 + t * 1); W.wanted(k, 272, 640, 0.9, -0.03);
      // the bench, and the four of them on it in blankets
      const Be = loop(box(-20, SE, 1120, 44), 8);
      [[3, 148, 0.8], [1, 386, 0.8], [0, 650, 0.9], [2, 916, 0.82]].forEach(([w, x, q], n) => { const gl = pu > 0.4 ? [[1, 0.9], [1, 1], [0.5, 1], [-0.7, 1]][n] : g1 ? [[1, 0], [-0.9, 0], [-1, 0], [-1, 0]][n] : t >= AN - 0.1 ? [0, 0.5] : [0, 0.6], talk = w === 0 && t > AN && t < AE; salted(w, () => at(k, x, SE, 0, q, () => N.blanket(k, w, { wet: 1, lx: w === 0 && t > AN && pu < 0.4 ? 0 : gl[0], ly: gl[1], brow: g1 ? 1.3 : 0.9, say: talk ? 0.35 + 0.65 * Math.abs(Math.sin(t * 15)) : 0 }))); });
      blank(k, Be); line(k, Be, { ink: 'K', w: 5.4, closed: true, dense: true, seed: 30 }); hatch(k, Be, { ink: 'K', ang: 2, gap: 9, w: 3.8, len: 300, seed: 31, jag: 12 });
      [[3, 148, 0.8], [1, 386, 0.8], [0, 650, 0.9], [2, 916, 0.82]].forEach(([w, x, q]) => at(k, x, SE + 44, 0, q, () => N.bareLegs(k, w, Math.sin(t * 3 + w) * (w === 2 ? 1 : 0)))); line(k, [[-20, 1500], [1100, 1500]], { ink: 'K', w: 5, seed: 32 });
      // and whoever's asking
      at(k, 430, 2236, 0, 1.0, () => Po.captainBack(k, { left: 1, hand: [250, -330], tilt: 0.1 * pu, noarm: t > UP })); if (t > UP) Po.palmUp(k, 776, 1384 + (1 - pu) * 640, 0.55, { a: 0.05, elbow: 1, lines: clamp((t - UP - 0.34) / 0.45) });
      say(k, ['WE THOUGHT SHE WAS', 'ONE OF YOURS.'], 72, 446, 74, 'K', { t: t - AN, at: [0, (o.one ?? AN + 0.75) - AN], cond: 0.8, seed: 230 }); if (t < AN + 9) { const q = t - AS; if (q > 0) say(k, ['WHICH ONE OF YOU IS HERS?'], 72, 322, 64, 'B', { t: q, at: [0], cond: 0.74, seed: 240 }); }
    }, { page: 12 });
  },
  // the same form as the first picture, put right. o.cut: when the pen starts
  form(g, t, o = {}) {
    const A = o.cut ?? 0.55, B2 = A + 0.5, C2 = B2 + 0.28;
    sheet(g, FW, FH, (k) => W.formPrint(k), (k) => {
      const F = 1660; line(k, [[-20, F], [1100, F]], { ink: 'K', w: 5, seed: 1 }); W.vault(k, 470, 1230, 1.9, { door: 1, shelf: (q, i, x, y) => { const n = [6, 7, 6][i]; for (let j = 0; j < n; j++) N.foil(q, (j - (n - 1) / 2) * 50 + (rnd(i * 9 + j) - 0.5) * 6, y - 14, (rnd(i * 7 + j * 3) - 0.5) * 0.14, 0.41 + 0.06 * rnd(i * 5 + j * 2), 1900 + i * 20 + j); if (i) for (let j = 0; j < n - 1; j++) N.foil(q, (j - (n - 2) / 2) * 50 + (rnd(i * 4 + j) - 0.5) * 8, y - 44, (rnd(i * 3 + j * 5) - 0.5) * 0.2, 0.41 + 0.06 * rnd(i * 2 + j * 7), 1960 + i * 20 + j); } });
      W.formWrite(k);
      if (t > A) { line(k, [[60, 658], [300, 640], [560, 654], [940, 634]], { ink: 'B', w: 9, seed: 971, to: clamp((t - A) / 0.2) }); line(k, [[940, 662], [600, 634], [280, 666], [64, 638]], { ink: 'B', w: 9, seed: 972, to: clamp((t - A - 0.2) / 0.18) }); }
      if (t > B2) { line(k, [[812, 404], [868, 380], [918, 358]], { ink: 'B', w: 9, seed: 973, to: clamp((t - B2) / 0.12) }); } if (t > C2) write(k, '5', 728, 322, 92, { ink: 'R', align: 'c', bold: 5, heavy: 5, fat: 13, w: 5.6, seed: 974, to: clamp((t - C2) / 0.26) });
    }, { page: 1 });
  },
  // the cover. Her, big, and four of them round her looking at their own boots. No guns on it, and the title and both eyes inside the middle 1080 x 1440, which is what a profile shows
  cover(g) {
    sheet(g, FW, FH, (k) => { type(k, 'INCIDENT', 72, 318, 50, { space: 2 }); rule(k, 72, 346, 1008, 346, 5); }, (k) => {
      write(k, 'BANK ROBBERY', 292, 274, 50, { ink: 'B', w: 5, bold: 2, fat: 3.4, seed: 19, slant: 0.08, cond: 0.88 });
      // the street: a line of policemen, six hours in, and her coming through the middle of it with her shopping. No guns on the cover (HQ, 1 Jan)
      const F = 1660; line(k, [[-20, F - 26], [1100, F - 26]], { ink: 'B', w: 5, seed: 5 }); W.pelt(k, 0.4, { y0: 860, y1: F - 60, n: 40, out: (x, y) => y < 860 });
      const cops = [[436, 0.74, { seed: 33, specs: 1, does: 'yawn', side: -1 }], [706, 0.76, { seed: 36, kind: 'old', does: 'sleep', side: 1, headW: 0.94 }], [212, 0.80, { seed: 34, kind: 'bob', w: 0.94, does: 'cup', side: 1, big: 1, lx: 1, ly: 1 }], [888, 0.82, { seed: 35, kind: 'round', w: 1.16, belly: 0.8, does: 'fold', big: 1, lx: -1, ly: 1 }], [46, 0.93, { seed: 31, kind: 'long', w: 1.0, tash: 1, lx: 1, ly: 0.9, big: 1 }], [1046, 0.94, { seed: 40, kind: 'old', w: 1.08, beard: 1, lx: -1, ly: 0.9 }]];
      cops.forEach(([x, z, o], i) => salted(i + 3, () => at(k, x, F - 20 + (i > 3 ? 18 : 0), 0, z, () => Po.cop(k, { tuck: 0, ...o }))));
      hatch(k, loop([[120, F + 96], [540, F + 84], [980, F + 96], [840, F + 126], [260, F + 128]], 8), { ink: 'B', ang: 1, gap: 8, w: 4.2, len: 240, seed: 9, jag: 20 }); W.pelt(k, 0.7, { y0: F + 40, y1: 1900, n: 22 });
      at(k, 540, F + 96, 0.018, 1.06, () => M.front(k, { who: 'mine', lx: 0, ly: 0, up: { 1: 0.5 }, swing: 0.1 }));
      write(k, "SOMEBODY'S", 540, 396, 186, { ink: 'R', align: 'c', bold: 5, heavy: 5, fat: 24, w: 9, cond: 0.66, track: 12, seed: 31, slant: 0.02 }); write(k, 'MOM', 540, 622, 200, { ink: 'R', align: 'c', bold: 5, heavy: 5, fat: 27, w: 9.6, cond: 0.84, track: 18, seed: 37, slant: 0.02 });
    }, { page: 1 });
  },
};
