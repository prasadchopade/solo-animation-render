// shots.js: the pictures, in order. SHOTS.<name>(g, t) paints one whole frame, t seconds into that shot
import { S, sheet, boil, line, hatch, solid, blank, within, dot, spline, loop, oval, box, rnd, lerp, clamp, at, noise, smooth, twos, light, TAU } from './pen.js';
import { write, type, rule } from './letters.js'; import * as M from './mom.js'; import * as N from './men.js'; import * as W from './world.js';
const FW = 1080, FH = 1920;
export const SHOTS = {
  // 1. Night, rain, fifty policemen with their guns up, and somebody's mom
  walk(g, t) {
    sheet(g, FW, FH, (k) => W.formPrint(k), (k) => {
      const top = spline([[-20, 772], [200, 752], [420, 766], [640, 750], [860, 764], [1100, 752]]), HZ = 1170, VX = 540, sky = top.concat([[1100, HZ], [-20, HZ]]);
      // the night
      hatch(k, sky, { ink: 'B', ang: W.RAIN, gap: 5.2, w: 4, len: 190, seed: 1, jag: 9, a: 0.86 }); hatch(k, sky, { ink: 'B', ang: W.RAIN - 20, gap: 7, w: 3.8, len: 130, seed: 2, jag: 8, a: 0.8 }); hatch(k, sky, { ink: 'B', ang: W.RAIN + 52, gap: 12, w: 3.6, len: 150, seed: 3, jag: 8, a: 0.6 });
      // the road, but not where the bank's lights fall on it
      [-1, 1].forEach((d, i) => { const R = [[VX + d * 150, HZ], [VX + d * 580, HZ], [VX + d * 580, 1940], [VX + d * 400, 1940]]; hatch(k, R, { ink: 'B', ang: 3, gap: 7.5, w: 3.8, len: 170, seed: 4 + i, jag: 12, a: 0.8 }); hatch(k, R, { ink: 'B', ang: -d * 50, gap: 11, w: 3.6, len: 120, seed: 6 + i, jag: 9, a: 0.62 }); });
      W.rain(k, t, { n: 150, y0: 760 }); W.bank(k, VX, HZ, 0.9);
      // fifty of them, in two lines, all the way to the steps
      const Z = (n) => 1 / (1 + n * 0.62), place = (n, d) => { const z = Z(n); return [VX + d * (96 + 404 * z), HZ + 850 * z, 1.1 * z]; };
      for (let n = 24; n >= 0; n--) for (const d of [-1, 1]) { const [x, y, q] = place(n, d); if (q < 0.1) continue; at(k, x, y, 0, q, () => N.copBack(k, { seed: 3 + n * 2 + (d > 0 ? 1 : 0), look: -d, nose: 0.7 + rnd(n * 3 + d) * 0.7, drop: rnd(n * 5 + d), tash: rnd(n * 7 + d) > 0.7, brow: n ? rnd(n * 9 + d) : 0.9 })); }
      W.tape(k, 250, 1034, 830, 1034, 16, { h: 36 });
      at(k, VX, 1500, 0, 0.7, () => M.back(k, { who: 'captain', step: Math.sin(t * 7) }));
      W.formWrite(k);
    });
  },
  // the other first picture: four guns on her, and she's looking at their feet
  guns(g, t) {
    sheet(g, FW, FH, (k) => W.formPrint(k), (k) => {
      const F = 1470, kk = (x, y, q, flip, o) => at(k, x, y, 0, [q * flip, q], () => N.gunman(k, { mud: 1, ly: 0.6, lx: 0.6, ...o }));
      // the floor, and what's all over it
      for (let i = 0; i < 9; i++) line(k, [[-20, F + 26 + i * 52], [1100, F + 26 + i * 52]], { ink: 'K', w: 3.2, passes: 1, seed: 600 + i }); for (let i = -7; i < 8; i++) line(k, [[540 + i * 92, F + 26], [540 + i * 190, 1930]], { ink: 'K', w: 3.2, passes: 1, seed: 620 + i });
      [[250, 1700, 0.2], [420, 1800, -0.5], [650, 1690, 0.4], [820, 1760, -0.2], [520, 1660, 0.1], [140, 1850, 0.6], [930, 1880, -0.4]].forEach(([x, y, a], i) => N.note(k, x, y, a, 1.1, 640 + i * 4));
      kk(250, F - 60, 0.66, 1, { who: 1, aim: [330, -470] }); kk(820, F - 60, 0.66, -1, { who: 3, aim: [330, -430] }); kk(66, F + 40, 0.78, 1, { who: 0, aim: [470, -470] }); kk(1010, F + 40, 0.82, -1, { who: 2, aim: [470, -400] });
      at(k, 540, F + 60, 0, 0.72, () => M.front(k, { who: 'boys', lx: -0.9, ly: 0.8 })); M.sight(k, 505, 1172, 196, F - 6);
      W.formWrite(k);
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
        [[420, FL + 34, 0.1], [596, FL + 46, -0.24]].forEach(([x, y, a], i) => N.note(k, x, y, a, 0.62, 1840 + i * 5));
        const stack = (fn, sc) => (q, x, y) => [0, 1, 2].forEach((i) => fn(q, x + (i % 2) * 8, y - i * (fn === N.foil ? 50 : 42), 0, sc, 1860 + i * 9));
        at(k, 522, FL + 2, 0, [-0.33, 0.33], () => N.carrier(k, { who: 1, ph: 1.9, carry: stack(N.bundle, 1.25) }));
        at(k, 604, FL + 2, 0, 0.33, () => N.carrier(k, { who: 2, ph: 0.7, carry: stack(N.foil, 1.15) }));
        at(k, 366, FL + 2, 0, [-0.34, 0.34], () => N.carrier(k, { who: 3, ph: 3.2, ly: 0.2, reach: [214, -930], carry: (q, x, y) => N.bundle(q, x + 34, y + 2, 0.3, 1.15, 1890) }));
      });
      at(k, 640, 1250, 0, 1.32, () => { N.folded(k, { sq: 1, wink: -1, lx: 0.9, ly: 0.2, brow: 1 }); });
      at(k, 262, 1880, 0, 1.2, () => M.side(k, { who: 'hostage', tilt: -0.2, lx: 0.4, ly: -0.5, arm: [172, -514], up: 104, lo: 116, bend: 1, hold: () => {} }));
      for (let i = 0; i < 4; i++) line(k, [[572 + i * 10, 1262 + i * 17], [594 + i * 8, 1254 + i * 17], [610 + i * 7, 1264 + i * 16]], { ink: 'R', w: 5, seed: 90 + i, passes: 1 });
      at(k, 532 + rub * 9, 1300 - rub * 6, 0, 1.2, () => M.hanky(k, 0, 0, -0.1));
      W.headWrite(k, '3', 'A HOSTAGE'); ['PICK ALL THAT UP', 'BEFORE SOMEBODY', 'SLIPS.'].forEach((s, i) => write(k, s, 56, 894 + i * 70, 52, { ink: 'R', w: 5, bold: 2, fat: 4, cond: 0.8, seed: 95 + i }));
    });
  },
  // sixty-five witnesses
  wall(g, t) {
    const A = [540, 640, 0.02, 2.5];
    sheet(g, FW, FH, (k) => W.posterPrint(k, ...A), (k) => {
      hatch(k, [[-20, -20], [1100, -20], [1100, 1940], [-20, 1940]], { ink: 'B', ang: 64, gap: 8, w: 4, len: 170, seed: 1, jag: 8, a: 0.8 }); hatch(k, [[-20, -20], [1100, -20], [1100, 1940], [-20, 1940]], { ink: 'B', ang: 20, gap: 12, w: 3.8, len: 150, seed: 2, jag: 8, a: 0.66 });
      light(0.62, () => { for (let i = 0; i < 64; i++) { const c = i % 8, r = Math.floor(i / 8); W.poster(k, i, 72 + c * 134, 30 + r * 226 + (c % 2) * 14, (rnd(i * 1.9) - 0.5) * 0.09, 0.66); } });
      at(k, A[0], A[1], A[2], 1, () => W.poster(k, 64, 0, 0, 0, A[3], { print: 1 })); N.thumb(k, 541, 664, -0.5, 0.92);
    });
  },
};
