// shots.js: the pictures, in order. SHOTS.<name>(g, t) paints one whole frame, t seconds into that shot
import { S, sheet, boil, line, hatch, solid, blank, within, dot, spline, loop, oval, box, rnd, lerp, clamp, at, noise, smooth, twos, light, salted, TAU } from './pen.js';
import { write, type, rule } from './letters.js'; import * as M from './mom.js'; import * as N from './men.js'; import * as W from './world.js'; import * as Po from './police.js';
const FW = 1080, FH = 1920;
export const SHOTS = {
  // 1. The form, and the worst of it: four guns on somebody's mom. She's looking at their feet. It's the policewoman's own sketch, so it's the policewoman's own mother.
  // The same picture comes back at the start of statement 2 with somebody else's mother in it (who, head: false for the form's rows)
  guns(g, t, o = {}) {
    const who = o.who || 'mine', form = o.form !== false, F = 1496;
    sheet(g, FW, FH, (k) => (form ? W.formPrint(k) : W.headPrint(k)), (k) => {
      // the floor, and the mud they've walked in
      line(k, [[-20, F - 176], [1100, F - 176]], { ink: 'K', w: 4.4, seed: 599 }); for (let i = 0; i < 9; i++) { const y = F - 176 + 15 * (i + 1) * (i + 2) / 1.5; if (y < 1940) line(k, [[-20, y], [1100, y]], { ink: 'K', w: 2.8, passes: 1, seed: 600 + i }); } for (let i = -6; i < 7; i++) line(k, [[540 + i * 92, F - 176], [540 + i * 270, 1940]], { ink: 'K', w: 2.8, passes: 1, seed: 620 + i });
      [[372, 1850, -0.14], [300, 1762, -0.1], [352, 1668, -0.3], [248, 1610, -0.4], [700, 1858, 0.16], [780, 1772, 0.1], [724, 1690, 0.3], [836, 1626, 0.4]].forEach(([x, y, a], i) => { const q = lerp(0.66, 1.18, (y - 1600) / 260); N.bootprint(k, x, y, a, q, i * 9); });
      [[548, 1740, 0.24], [960, 1786, -0.3], [118, 1830, 0.5], [556, 1880, -0.2]].forEach(([x, y, a], i) => N.note(k, x, y, a, 1.1, 640 + i * 4));
      const r = (x, y, q, d, oo) => salted(oo.who + 3, () => at(k, x, y, 0, q, () => N.robber(k, { side: d, lx: d * 0.9, ly: 0.9, ...oo })));
      r(208, F - 92, 0.58, 1, { who: 1, aim: [300, -610] }); r(878, F - 92, 0.61, -1, { who: 3, aim: [-296, -560] }); r(38, F + 52, 0.69, 1, { who: 0, aim: [418, -590] }); r(1046, F + 52, 0.79, -1, { who: 2, aim: [-392, -470] });
      at(k, 540, F + 44, 0, 0.76, () => M.front(k, { who, lx: -0.95, ly: 0.9 }));
      if (form) W.formWrite(k); else W.headWrite(k, '2', 'A SUSPECT');
    });
  },
  // statement 1: six hours in. Fifty policemen, bored stiff, and she strolls through them with her shopping
  walk(g, t) {
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      const Y0 = 372, HZ = 640; W.night(k, [[-20, Y0], [1100, Y0], [1100, HZ], [-20, HZ]], t, { n: 60, seed: 1 });
      line(k, [[-20, HZ], [1100, HZ]], { ink: 'B', w: 4.6, seed: 4 }); for (const [x0, x1] of [[498, 120], [582, 960]]) line(k, [[x0, HZ + 6], [x1, 1940]], { ink: 'B', w: 4.6, seed: 5 + x0 }); for (const [y0, y1] of [[690, 720], [770, 822], [900, 975]]) line(k, [[540, y0], [540, y1]], { ink: 'B', w: 7, seed: 9 + y0 });
      W.pelt(k, t, { y0: HZ + 10, y1: 1900, n: 84, out: (x, y) => x > 300 && x < 780 && y > 930 && y < 1590 });
      let id = 0; const edge = (u) => (u < -116 ? -150 : u < 112 ? -262 : -142), row = (y, s, sz, pen, cars) => light(pen, () => cars.forEach(([x, flip, lamp, us], c) => { const f = flip ? -1 : 1, who = us.map(([u, does, lid]) => { id++; const i = id, r = (q) => rnd(i * 3.7 + q), px = x + f * u * s; return (part) => salted(i, () => at(k, px, y + edge(u) * s, 0, s * sz, () => Po.leaner(k, { part, does, seed: i, lx: clamp((540 - px) / 240, -1, 1), ly: 0.4, nose: 0.75 + r(1) * 0.75, brow: 0.3 + r(2) * 0.9, tash: r(3) > 0.82, mouth: -0.3 + r(4) * 0.4, big: lid, side: px < 540 ? 1 : -1, wide: 0.9 + 0.24 * r(5) }))); }); who.forEach((fn) => fn('back')); salted(c + Math.round(y), () => W.carSide(k, x, y, s, { flip, legs: s > 0.4 ? us.filter((q) => Math.abs(q[0]) < 190).map((q) => q[0]) : null, seed: c + 1, lamp: lamp ? (t * 2.2 + c * 0.5) % 1 : false, word: s > 0.5 ? 1 : 0 })); who.forEach((fn) => fn('front')); }));
      row(716, 0.26, 0.5, 0.6, [[120, 0, 1, [[-214, 'look'], [0, 'look'], [200, 'chin']]], [366, 1, 0, [[-200, 'look'], [-20, 'cup'], [210, 'look']]], [724, 0, 0, [[-210, 'look'], [10, 'chin'], [200, 'look']]], [966, 1, 1, [[-206, 'look'], [204, 'sleep']]]]);
      row(934, 0.46, 0.56, 0.78, [[214, 1, 0, [[-222, 'look'], [-20, 'cup', 1]]], [884, 0, 0, [[-206, 'yawn'], [0, 'sleep'], [214, 'look']]]]);
      [[932, 700, 22], [956, 672, 30], [990, 640, 38]].forEach(([x, y, h], i) => write(k, 'z', x, y - h, h, { ink: 'B', w: 5, seed: 31 + i, slant: 0.1 }));
      row(1290, 0.86, 0.62, 1, [[92, 0, 0, [[20, 'look'], [214, 'cup', 1]]], [996, 1, 1, [[-196, 'paper'], [204, 'chin', 1]]]]);
      hatch(k, loop([[330, 1560], [540, 1548], [760, 1560], [700, 1584], [540, 1590], [380, 1582]], 8), { ink: 'B', ang: 1, gap: 7, w: 4, len: 200, seed: 48, jag: 18 });
      at(k, 540, 1556, 0, 0.94, () => M.front(k, { who: 'captain', lx: 0, ly: 0, step: Math.sin(t * 7) }));
      W.headWrite(k, '1', 'THE CAPTAIN');
    });
  },
  // the only thing anybody agrees on
  slippers(g, t) {
    sheet(g, FW, FH, (k) => W.descPrint(k), (k) => {
      const FL = 1500, T = 0.62, ph = (i) => ((t / T + i * 0.5) % 1 + 1) % 1, sole = (i) => { const u = ph(i); if (u < 0.56) { const v = u / 0.56; return { x: lerp(300, -300, v), y: 0, heel: smooth((v - 0.62) / 0.38) * 0.9, lag: smooth((v - 0.74) / 0.26) * 0.5 }; } const v = (u - 0.56) / 0.44; return { x: lerp(-300, 300, smooth(v)), y: -Math.sin(v * Math.PI) * 120, heel: lerp(0.9, 0, smooth(v * 1.15)), lag: 0.5 + 1.3 * Math.sin(Math.min(1, v * 1.1) * Math.PI) * (1 - v * 0.4) }; };
      for (let i = 0; i < 5; i++) { const x = ((i * 330 - t * 968) % 1650 + 1650) % 1650 - 260; line(k, [[x, FL + 60 + (i % 3) * 46], [x + 190, FL + 58 + (i % 3) * 46]], { ink: 'K', w: 4, seed: 850 + i, passes: 1 }); } line(k, [[-20, FL + 12], [1100, FL + 12]], { ink: 'K', w: 5, seed: 849 });
      [1, 0].forEach((i) => { const f = sole(i); salted(i, () => M.step(k, 520 + f.x, FL + f.y, 2.55, f.heel, f.lag)); if (ph(i) < 0.12) for (const d of [-1, 0, 1]) line(k, [[520 + f.x - 150 + d * 30, FL - 20 - Math.abs(d) * -6], [520 + f.x - 196 + d * 46, FL - 60 + Math.abs(d) * 20]], { ink: 'R', w: 5.4, seed: 860 + d, passes: 1 }); });
      W.descWrite(k, clamp(t / 2.1));
    });
  },
  // the captain, a megaphone, and how she looks at him. look: when she looks (s); everything stops but one drop
  captain(g, t, o = {}) {
    const LOOK = o.look ?? 2.1, q = Math.min(t, LOOK), u = clamp((t - LOOK) / 0.45);
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      const dark = spline([[-20, 760], [120, 742], [230, 770], [262, 880], [236, 1040], [262, 1240], [240, 1440], [262, 1566], [-20, 1566]]); W.night(k, dark, q, { n: 40, seed: 3, len: 90 }); line(k, [[-20, 1572], [1100, 1572]], { ink: 'B', w: 4.6, seed: 5 }); hatch(k, loop([[60, 1582], [300, 1574], [960, 1574], [1060, 1584], [900, 1604], [240, 1606]], 8), { ink: 'B', ang: 1, gap: 7, w: 4, len: 260, seed: 6, jag: 20 }); W.pelt(k, q, { y0: 1600, y1: 1900, n: 26 });
      const inn = smooth(t / 0.35); at(k, 962 + (1 - inn) * 260, 1566, 0, [-0.94, 0.94], () => Po.captainSide(k, { bend: inn * 1.3, lx: 0.5, ly: 0.7, mega: t < LOOK - 0.42 ? 1 : 0 }));
      at(k, 206, 1572, 0, 0.94, () => M.side(k, { who: 'captain', tilt: -0.5 * smooth((t - LOOK + 0.5) / 0.4), lx: 0.6, ly: -0.5 * smooth((t - LOOK + 0.5) / 0.4), arm: [40, -236], hold: 'bag' }));
      if (t < LOOK - 0.3) W.shout(k, ["MA'AM.", "YOU CAN'T", 'BE HERE.'].slice(0, t > 0.95 ? 3 : 1), 766, 370, 84, 'B', { align: 'c' });
      if (u > 0) { M.sight(k, 290, 1062, 462, 862, { to: u, w: 6.4, step: 32, on: 19 }); const d = clamp((t - LOOK - 0.7) / 0.34); if (d > 0 && d < 1) line(k, [[404, 800 + d * d * 620], [404, 822 + d * d * 620]], { ink: 'B', w: 9, seed: 871, passes: 1 }); }
      W.headWrite(k, '1', 'THE CAPTAIN');
    });
  },
  // he tucks his shirt in, and it goes down the line. me: when we get to her (s)
  shirts(g, t, o = {}) {
    const ME = o.me ?? 2.9, GO = 0.95;
    sheet(g, FW, FH, null, (k) => {
      // how far down the line we are: it starts slowly and runs away
      const n = 22, gap = 330, u = clamp((t - GO) / (ME - GO)), cam = 540 + (n * gap) * (u < 1 ? Math.pow(u, 2.1) * (1 - 0.0) : 1), FL = 1690, pass = (i) => GO + (ME - GO) * Math.pow(Math.max(0, i * gap - 260) / (n * gap), 1 / 2.1);
      line(k, [[-20, FL], [1100, FL]], { ink: 'B', w: 5, seed: 1 }); hatch(k, [[-20, FL], [1100, FL], [1100, 1940], [-20, 1940]], { ink: 'B', ang: 3, gap: 9, w: 4, len: 190, seed: 2, jag: 10, a: 0.7 });
      const tuck = (t0, d = 0.5) => { const v = clamp((t - t0) / d); return { tuck: smooth((v - 0.25) / 0.5), hands: v > 0.06 && v < 0.9 ? 1 : 0, nod: v > 0.02 && v < 0.8 ? 1 : 0, brow: v >= 0.8 ? 1 : 0.3, ly: v >= 0.8 ? -0.5 : 0 }; };
      for (let i = n; i >= 1; i--) { const x = i * gap + 540 - cam + 540; if (x < -260 || x > 1340) continue; const r = (q) => rnd(i * 5.3 + q); if (i === n) { const T = tuck(ME + 0.5, 0.6); at(k, x, FL, 0, 1.3, () => Po.me(k, { ...T, lx: t < ME + 0.5 ? -0.8 : 0, big: t < ME + 0.5 ? 1 : 0 })); } else salted(i, () => at(k, x, FL, 0, 1.24 + 0.1 * r(1), () => Po.cop(k, { seed: i, w: 0.86 + 0.5 * r(2) * r(2), nose: 0.6 + 0.7 * r(3), belly: r(4) > 0.7 ? 0.8 : 0, tash: r(5) > 0.8 && i > 2 && i < n - 1 ? 1 : 0, ...tuck(pass(i) - 0.1, 0.34) }))); }
      const x0 = 540 - cam + 540; if (x0 > -500) at(k, x0, FL, 0, 1.2, () => Po.captain(k, tuck(0.12, 0.8)));
      if (t > ME + 0.12) { const w = clamp((t - ME - 0.12) / 0.4); write(k, 'me', 760, 430, 96, { ink: 'B', w: 6, bold: 2, fat: 4, seed: 881, to: w }); if (w > 0.5) { line(k, [[776, 560], [744, 610], [690, 640]], { ink: 'B', w: 6, seed: 882, to: clamp((w - 0.5) / 0.3) }); if (w > 0.85) line(k, [[716, 612], [686, 642], [726, 656]], { ink: 'B', w: 6, seed: 883 }); } }
    });
  },
  // the robbery. Close to us she's wiping the big one's cheek. Behind them, small, in full view, the other three are tidying up
  hanky(g, t) {
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      const FL = 842, rub = Math.sin(t * 15);
      light(0.86, () => {
        line(k, [[-20, FL], [1100, FL]], { ink: 'K', w: 5, seed: 1 });
        W.vault(k, 800, FL - 222, 0.98, { shelf: (q, i, x, y) => { if (i < 2) for (let n = 0; n < 7; n++) N.foil(q, -138 + n * 46, y - 20, 0, 0.5, 1700 + i * 20 + n); } });
        W.counter(k, -20, 318, FL - 226, 226);
        [0, 1].forEach((i) => at(k, 92 + i * 148, FL - 226 - 168, 0, 0.78, () => M.bag(k, 0, 0, { seed: 300 + i * 20 })));
        [[566, FL + 30, 0.1], [676, FL + 44, -0.24]].forEach(([x, y, a], i) => N.note(k, x, y, a, 0.62, 1840 + i * 5));
        const stack = (fn, sc) => (q, x, y) => [0, 1, 2].forEach((i) => fn(q, x + (i % 2) * 8, y - i * (fn === N.foil ? 50 : 42), 0, sc, 1860 + i * 9));
        at(k, 500, FL + 2, 0, [-0.33, 0.33], () => N.carrier(k, { who: 1, ph: 1.9, carry: stack(N.bundle, 1.25) }));
        at(k, 632, FL + 2, 0, 0.33, () => N.carrier(k, { who: 2, ph: 0.7, carry: stack(N.foil, 1.15) }));
        at(k, 366, FL + 2, 0, [-0.34, 0.34], () => N.carrier(k, { who: 3, ph: 3.2, ly: 0.2, reach: [214, -930], carry: (q, x, y) => N.bundle(q, x + 34, y + 2, 0.3, 1.15, 1890) }));
      });
      [[402, 1136, 0.2, 0.74], [944, 968, -0.3, 0.66], [470, 1822, -0.16, 1.05], [84, 1640, 0.4, 0.95], [1000, 1880, 0.2, 1.15], [520, 1560, 0.5, 0.85]].forEach(([x, y, a, q], i) => N.note(k, x, y, a, q, 1900 + i * 5));
      at(k, 704, 1196, 0, 1.2, () => N.seated(k, { sq: 1, wink: -1, lx: 0.9, ly: 0.2, brow: 1 }));
      at(k, 262, 1890, 0, 1.2, () => M.side(k, { who: 'hostage', tilt: -0.16, lx: 0.4, ly: -0.4, arm: [226, -506], up: 134, lo: 136, bend: 1, hold: () => {}, tongue: 1, farArm: [262, -446], farUp: 136, farLo: 140, farBend: 1, farHold: (q, x, y) => M.cup(q, x + 18, y + 2, -0.1, 0.94) }));
      at(k, 572 + rub * 9, 1268 - rub * 6, 0, 1.2, () => M.hanky(k, 0, 0, -0.1));
      W.headWrite(k, '3', 'A HOSTAGE'); ['PICK ALL THAT UP', 'BEFORE SOMEBODY', 'SLIPS.'].forEach((s, i) => write(k, s, 56, 894 + i * 72, 54, { ink: 'R', w: 5.6, bold: 2, fat: 4, cond: 0.76, track: 7, seed: 95 + i }));
    });
  },
  // sixty-five witnesses
  wall(g, t) {
    const A = [540, 640, 0.02, 2.5];
    sheet(g, FW, FH, (k) => W.posterPrint(k, ...A), (k) => {
      hatch(k, [[-20, -20], [1100, -20], [1100, 1940], [-20, 1940]], { ink: 'B', ang: 64, gap: 8, w: 4, len: 170, seed: 1, jag: 8, a: 0.8 }); hatch(k, [[-20, -20], [1100, -20], [1100, 1940], [-20, 1940]], { ink: 'B', ang: 20, gap: 12, w: 3.8, len: 150, seed: 2, jag: 8, a: 0.66 });
      light(0.62, () => { for (let i = 0; i < 64; i++) { const c = i % 8, r = Math.floor(i / 8); W.poster(k, i, 72 + c * 134, 30 + r * 226 + (c % 2) * 14, (rnd(i * 1.9) - 0.5) * 0.09, 0.66); } });
      at(k, A[0], A[1], A[2], 1, () => W.poster(k, 64, 0, 0, 0, A[3], { print: 1, name: 'me' })); N.thumb(k, 541, 664, -0.5, 0.92);
    });
  },
  // the last bus. You've got your feet up on the seat in front. down: 0..1 for each foot; eyes: how far her look's got
  bus(g, t, o = {}) {
    sheet(g, FW, FH, null, (k) => {
      const Y = 1060, FLR = 1700, X = 300, Z = 1.3, dn = o.down || [0, 0], FY = Y + 466 * Z; W.busInside(k, t, { sway: Math.sin(t * 2.2) }); W.riders(k);
      // what's over the top of the seat: two bags, and a hat with eye holes in it
      for (const d of [-1, 1]) at(k, d < 0 ? 126 : 556, Y - 108, 0, 1.16, () => M.bag(k, 0, 0, { seed: 300 + d * 20, in: d > 0 ? (q) => N.bundle(q, 14, 54, -0.5, 0.8, 2805) : null }));
      within(k, [[-20, 400], [1100, 400], [1100, Y + 40], [-20, Y + 40]], () => at(k, X, FY, 0, Z, () => M.back(k, { bags: false, who: 'mine', hat: 1, peep: 1, legs: 0 })));
      M.dangle(k, X, Y + 486, 1.12, Math.sin(t * 2.2)); W.seatBack(k, 44, 1036, Y, 318, { floor: FLR }); line(k, [[-20, FLR], [1100, FLR]], { ink: 'K', w: 5, seed: 3 });
      W.shoeUp(k, 906, Y + 2 + dn[0] * 1300, 0.16, 0.92, { side: 1, seed: 1, knee: lerp(-270, -60, dn[0]) }); W.shoeUp(k, 780, Y + 10 + dn[1] * 1300, -0.12, 0.92, { side: -1, seed: 2, knee: lerp(230, 60, dn[1]) });
      if (o.eyes !== 0) [-1, 1].forEach((d) => M.sight(k, X + d * 30 * Z + 8, FY - 552 * Z, 704 - d * 2, FY - 552 * Z - 14 + d * 20, { to: o.eyes ?? 1, step: 32, on: 19, w: 6 }));
    });
  },
};
