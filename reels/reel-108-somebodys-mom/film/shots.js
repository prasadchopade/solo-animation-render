// shots.js: the pictures, in order. SHOTS.<name>(g, t) paints one whole frame, t seconds into that shot
import { S, sheet, boil, line, hatch, solid, blank, within, dot, spline, loop, oval, box, rnd, lerp, clamp, at, noise, smooth, out3, twos, light, salted, TAU } from './pen.js';
import { write, type, rule } from './letters.js'; import * as M from './mom.js'; import * as N from './men.js'; import * as W from './world.js'; import * as Po from './police.js'; import { MORE } from './shots2.js';
const FW = 1080, FH = 1920;
const MIX = Array.from({ length: 61 }, (_, i) => i + 3).map((i) => [rnd(i * 7.31 + 2), i]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
export const SHOTS = {
  // 1. The form, and the worst of it: four guns on somebody's mom. She's looking at their feet. It's the policewoman's own sketch, so it's the policewoman's own mother.
  // The same picture comes back at the start of statement 2 with somebody else's mother in it (who, head: false for the form's rows)
  // o.shoes, o.no: when they're said. Then everybody looks at him, and she puts a bag down
  guns(g, t, o = {}) {
    const two = o.two, who = two ? 'boys' : 'mine', F = 1496, SH = o.shoes ?? 1.5, NO = o.no ?? 2.3, LK = NO + 0.34, DN = NO + 1.15, turn = two ? smooth((t - NO - 0.16) / 0.2) : 0, hit = two && t > LK, boots = two ? 0 : smooth((t - (o.boots ?? 2.9)) / 0.16);
    sheet(g, FW, FH, (k) => (two ? W.headPrint(k) : W.formPrint(k)), (k) => {
      // the floor, and the mud they've walked in
      line(k, [[-20, F - 176], [1100, F - 176]], { ink: 'K', w: 4.4, seed: 599 }); for (let i = 0; i < 9; i++) { const y = F - 176 + 15 * (i + 1) * (i + 2) / 1.5; if (y < 1940) line(k, [[-20, y], [1100, y]], { ink: 'K', w: 2.8, passes: 1, seed: 600 + i }); } for (let i = -6; i < 7; i++) line(k, [[540 + i * 92, F - 176], [540 + i * 270, 1940]], { ink: 'K', w: 2.8, passes: 1, seed: 620 + i });
      [[372, 1850, -0.14], [300, 1762, -0.1], [352, 1668, -0.3], [248, 1610, -0.4], [700, 1858, 0.16], [780, 1772, 0.1], [724, 1690, 0.3], [836, 1626, 0.4]].forEach(([x, y, a], i) => { const z = lerp(0.66, 1.18, (y - 1600) / 260); N.bootprint(k, x, y, a, z, i * 9); });
      [[548, 1740, 0.24], [960, 1786, -0.3], [118, 1830, 0.5], [556, 1880, -0.2]].forEach(([x, y, a], i) => at(k, x, y, 0, [1.16, 0.74], () => N.note(k, 0, 0, a, 1, 640 + i * 4)));
      const ST = 0.31, NS = 4, wk = two ? 1 : clamp((t + 0.10) / (ST * NS + 0.10)), ease = 1 - (1 - wk) ** 1.35, far = 1 - ease, lag = two ? 0 : (1 - clamp((t - 0.02) / (ST * NS + 0.10))) ** 1.35, wv = Math.PI * (t + 0.10) / ST, going = two ? 0 : 1 - smooth((t - ST * NS + 0.12) / 0.12), sw = Math.sin(wv) * going, settle = two || t < ST * NS ? 0 : Math.exp(-(t - ST * NS) * 4.2) * Math.sin((t - ST * NS) * 17);
      const glance = (a, b) => smooth((t - a) / 0.13) * (1 - smooth((t - b) / 0.13)), act = (w, d) => { const gl = { 1: glance(0.72, 1.55), 3: glance(0.98, 1.72), 0: glance(1.62, 2.28), 2: glance(1.86, 2.4) }[w]; return { turn: d * gl * 1.15, lx: lerp(lerp(d * 0.9, d, gl), d * 0.1, boots), ly: lerp(lerp(lerp(0.9, 0.15, lag), 0, gl), 1.3, boots), tilt: d * 0.12 * boots + d * 0.07 * gl, wide: gl > 0.5, dip: 46 * gl + 70 * boots - lag * [128, 62, 118, 58][w], back: -d * 44 * gl }; };
      const r = (x, y, z, d, oo) => salted(oo.who + 3, () => at(k, x, y, 0, z, () => N.robber(k, { side: d, lx: d * 0.9, ly: 0.9, ...oo, ...(two ? {} : act(oo.who, d)), aim: [oo.aim[0] + (two ? 0 : act(oo.who, d).back) + 7 * noise(t * 7, oo.who * 9) * (hit ? 0 : 1), oo.aim[1] + 9 * noise(t * 6, oo.who * 9 + 4) * (hit ? 0 : 1) + (two ? 0 : act(oo.who, d).dip)] }))), to = (d) => ({ turn: -turn, lx: lerp(d * 0.9, -1, turn), ly: lerp(0.9, 0.5, turn), wide: turn > 0.5 });
      r(208, F - 92, 0.58, 1, { who: 1, aim: [300, -610], ...(two ? to(1) : {}) }); r(878, F - 92, 0.61, -1, { who: 3, aim: [-296, -560], ...(two ? to(-1) : {}) });
      // the biggest one says no, and then he can feel it
      r(two ? 64 : 38, F + 52, 0.69, 1, { who: 0, aim: [418 - (two ? 30 : 0), -590], ...(two && t > NO - 0.05 ? { say: t < NO + 0.3 ? 1 : 0, lx: hit ? 1 : 0.9, ly: hit ? 0.8 : 0.9, wide: hit } : {}) }); r(1046, F + 52, 0.79, -1, { who: 2, aim: [-392, -470], ...(two ? to(-1) : {}) });
      const u = smooth((t - DN) / 0.5), fill = two ? clamp((t - 0.1) / 1.15) : 1; at(k, 540 + sw * 7, F + 44 - far * 138 - Math.abs(sw) * 9, sw * 0.045, 0.76 - far * 0.135, () => M.front(k, { who, fill, lx: two ? lerp(0, -1, smooth((t - 1.2) / 0.16)) : lerp(0, -0.95, smooth((t - 2.5) / 0.16)), ly: two ? lerp(0, hit ? 0 : 0.9, smooth((t - 1.2) / 0.16)) : lerp(0, 0.9, smooth((t - 2.5) / 0.16)), shut: two ? 0 : Math.max(0, 1 - Math.abs(t - 1.62) / 0.11), down: two ? { '-1': u } : null, swing: two ? 0 : Math.cos(wv) * 0.13 * going + settle * 0.15, up: two ? null : { 1: Math.max(0, sw), '-1': Math.max(0, -sw) }, tap: two ? null : { 1: t > 1.5 ? Math.max(0, Math.sin((t - 1.5) * 15.7)) : 0 } }));
      if (!two) { W.formWrite(k); return; }
      W.headWrite(k, '2', 'A SUSPECT', { to: clamp(t / 0.5) }); if (t > SH) write(k, 'SHOES.', 540, 410, 124, { ink: 'R', align: 'c', w: 5.8, bold: 5, heavy: 5, fat: 14, cond: 0.78, track: 12, seed: 91, to: clamp((t - SH) / 0.2) }); if (t > NO) write(k, 'NO.', 76, 576, 124, { ink: 'K', w: 5.8, bold: 5, heavy: 5, fat: 14, cond: 0.78, track: 12, seed: 97, to: clamp((t - NO) / 0.14) });
      if (hit) M.sight(k, 512, F + 44 - 520 * 0.76, 120, F + 52 - 893 * 0.69, { to: smooth((t - LK) / 0.26), w: 8.4, step: 34, on: 21 });
    }, { page: two ? 6 : 1 });
  },
  // statement 1: six hours in. Fifty policemen in a line, bored stiff, with their shirts hanging out, and she strolls along in front of them with her shopping. The pen draws her in as she goes
  walk(g, t, o = {}) {
    const F = 1560, HZ = 560, cam = 90 + (o.raw ?? t) * 300, st = Math.sin(t * 9.4), bob = Math.abs(Math.cos(t * 9.4)) * 9;
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      W.night(k, [[-20, 372], [1100, 372], [1100, HZ], [-20, HZ]], t, { n: 46, seed: 1, hand: 500 }); line(k, [[-20, HZ], [1100, HZ]], { ink: 'B', w: 4.6, seed: 4 });
      light(0.7, () => [0, 1, 2, 3, 4].forEach((i) => salted(i, () => W.carSide(k, 40 + i * 290 - cam * 0.16, 690 + (i % 2) * 14, 0.34, { flip: i % 2, seed: i + 1, word: 0, lamp: i % 2 ? (t * 2.2 + i * 0.4) % 1 : false }))));
      W.pelt(k, t, { y0: HZ + 8, y1: F - 40, n: 60 }); line(k, [[-20, F - 34], [1100, F - 34]], { ink: 'B', w: 4.6, seed: 5 });
      const does = ['fold', 'cup', 'sleep', 'yawn', 'cup', 'fold', 'sleep', 'cup', 'yawn'];
      for (let i = 0; i < 9; i++) { const x = 40 + i * 236 - cam * 0.62; if (x < -230 || x > 1310) continue; const r = (q) => rnd(i * 5.3 + q + 40), see = Math.abs(x - 540) < 250 && does[i] !== 'sleep' && does[i] !== 'yawn'; salted(i, () => at(k, x, F - 36, 0, 0.94 + 0.05 * r(1), () => Po.cop(k, { seed: i + 30, kind: ['long', 'round', 'old', null, 'bob', null, 'round', 'long', 'bob'][i], w: [0.86, 1.22, 0.9, 1.0, 1.3, 0.84, 1.1, 0.92, 1.2][i], specs: i === 3 || i === 7, beard: i === 5, headW: [1, 1.14, 0.92, 1, 1.12, 0.9, 1.06, 0.96, 1.1][i], nose: 0.7 + 0.7 * r(3), belly: r(4) > 0.6 ? 0.8 : 0, tash: r(5) > 0.74 && i !== 4 && i !== 8 ? 1 : 0, tuck: 0, does: does[i], side: i % 2 ? 1 : -1, lx: see ? clamp((540 - x) / 200, -1, 1) : 0, ly: see ? 1 : 0.2, big: see }))); }
      hatch(k, [[-20, F + 26], [1100, F + 26], [1100, F + 70], [-20, F + 74]], { ink: 'B', ang: 1, gap: 9, w: 4, len: 220, seed: 48, jag: 30 }); W.pelt(k, t, { y0: F + 60, y1: 1900, n: 26 });
      at(k, 540, F + 30 - bob, 0, 1.06, () => M.side(k, { who: 'captain', fill: clamp((t - 0.04) / 0.8), step: st, arm: [44 + st * 6, -236], hold: 'bag', swing: st * 0.08, lx: 0.3 }));
      W.headWrite(k, '1', 'THE CAPTAIN', { to: clamp(t / 0.5) });
    }, { page: 3 });
  },
  // the only thing anybody agrees on
  slippers(g, t) {
    sheet(g, FW, FH, (k) => W.descPrint(k), (k) => {
      const FL = 1500, T = 0.62, ph = (i, d = 0) => (((t - d) / T + i * 0.5) % 1 + 1) % 1, A = 152, sole = (i) => { const u = ph(i); if (u < 0.56) { const v = u / 0.56; return { x: lerp(A, -A, v), y: 0, heel: smooth((v - 0.62) / 0.38) * 0.9, lag: smooth((v - 0.74) / 0.26) * 0.5 }; } const v = (u - 0.56) / 0.44; return { x: lerp(-A, A, smooth(v)), y: -Math.sin(v * Math.PI) * 84, heel: lerp(0.9, 0, smooth(v * 1.15)), lag: 0.5 + 1.3 * Math.sin(Math.min(1, v * 1.1) * Math.PI) * (1 - v * 0.4) }; };
      for (let i = 0; i < 5; i++) { const x = ((i * 330 - t * 968) % 1650 + 1650) % 1650 - 260; line(k, [[x, FL + 60 + (i % 3) * 46], [x + 190, FL + 58 + (i % 3) * 46]], { ink: 'K', w: 4, seed: 850 + i, passes: 1 }); } line(k, [[-20, FL + 12], [1100, FL + 12]], { ink: 'K', w: 5, seed: 849 });
      // whoever they belong to is going backwards. He hasn't decided to
      const back = (i, d, B, hi) => { const u = ph(i, d); if (u < 0.5) return { x: lerp(B, -B, u / 0.5), y: 0, r: 0 }; const v = (u - 0.5) / 0.5; return { x: lerp(-B, B, smooth(v)), y: -Math.sin(v * Math.PI) * hi, r: Math.sin(v * Math.PI) * 0.16 }; };
      light(0.72, () => [1, 0].forEach((i) => { const f = back(i, 0.20, 70, 34); N.bootLeg(k, 1064 + f.x, FL - 22 + f.y, 1.5, f.r, 5 + i, 380); }));
      [1, 0].forEach((i) => { const f = back(i, 0.07, 84, 50); N.bootLeg(k, 896 + f.x, FL + 10 + f.y, 1.92, f.r, 1 + i, 330); });
      [1, 0].forEach((i) => { const f = sole(i); salted(i, () => M.step(k, 264 + f.x, FL + f.y, 1.72, f.heel, f.lag)); if (ph(i) < 0.12) for (const d of [-1, 0, 1]) line(k, [[264 + f.x - 102 + d * 22, FL - 14 - Math.abs(d) * -5], [264 + f.x - 136 + d * 34, FL - 44 + Math.abs(d) * 15]], { ink: 'R', w: 5.2, seed: 860 + d, passes: 1 }); });
      W.descWrite(k, clamp(t / 1.7));
    }, { page: 2 });
  },
  // the captain, a megaphone, and how she looks at him. look: when she looks (s); everything stops but one drop
  captain(g, t, o = {}) {
    const LOOK = o.look ?? 2.1, q = Math.min(t, LOOK), u = clamp((t - LOOK) / 0.45);
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      const dark = spline([[-20, 760], [120, 742], [230, 770], [262, 880], [236, 1040], [262, 1240], [240, 1440], [262, 1566], [-20, 1566]]); W.night(k, dark, q, { n: 40, seed: 3, len: 90 }); line(k, [[-20, 1572], [1100, 1572]], { ink: 'B', w: 4.6, seed: 5 }); hatch(k, loop([[60, 1582], [300, 1574], [960, 1574], [1060, 1584], [900, 1604], [240, 1606]], 8), { ink: 'B', ang: 1, gap: 7, w: 4, len: 260, seed: 6, jag: 20 }); W.pelt(k, q, { y0: 1600, y1: 1900, n: 26 });
      const inn = smooth(t / 0.35); at(k, 962 + (1 - inn) * 260, 1566, 0, [-0.94, 0.94], () => Po.captainSide(k, { bend: inn * 1.3, lx: t > LOOK + 0.5 ? -1.4 : 0.5, ly: t > LOOK + 0.5 ? 1.3 : 0.7, mega: t < LOOK - 0.42 ? 1 : 0 }));
      at(k, 206, 1572, 0, 0.94, () => M.side(k, { who: 'captain', tilt: -0.1 * smooth((t - LOOK + 0.5) / 0.4), lx: 0.8, ly: 0.5 * smooth((t - LOOK + 0.3) / 0.2), arm: [40, -236], hold: 'bag' }));
      if (t < LOOK - 0.3) W.shout(k, ["MA'AM.", "YOU CAN'T", 'BE HERE.'].slice(0, t > (o.you ?? 0.95) ? 3 : 1), 766, 370, 84, 'B', { align: 'c' });
      if (u > 0) { M.sight(k, 300, 1086, 846, 1214, { to: u, w: 7, step: 34, on: 20 }); const d = clamp((t - (o.drop ?? LOOK + 1.04) + 0.34) / 0.34); if (d > 0 && d < 1) line(k, [[404, 800 + d * d * 620], [404, 822 + d * d * 620]], { ink: 'B', w: 9, seed: 871, passes: 1 }); }
      W.headWrite(k, '1', 'THE CAPTAIN');
    }, { page: 4 });
  },
  // he tucks his shirt in, and it goes down the line. me: when we get to her (s)
  shirts(g, t, o = {}) {
    const ME = o.me ?? 2.9, GO = 0.95;
    sheet(g, FW, FH, null, (k) => {
      // how far down the line we are: it starts slowly and runs away
      const n = 22, gap = 330, u = clamp(((o.raw ?? t) - GO) / (ME - GO)), cam = 540 + (n * gap) * (u < 1 ? Math.pow(u, 2.1) * (1 - 0.0) : 1), FL = 1690, pass = (i) => GO + (ME - GO) * Math.pow(Math.max(0, i * gap - 260) / (n * gap), 1 / 2.1);
      line(k, [[-20, FL], [1100, FL]], { ink: 'B', w: 5, seed: 1 }); hatch(k, [[-20, FL], [1100, FL], [1100, 1940], [-20, 1940]], { ink: 'B', ang: 3, gap: 9, w: 4, len: 190, seed: 2, jag: 10, a: 0.7 });
      const tuck = (t0, d = 0.5) => { const v = clamp((t - t0) / d); return { tuck: smooth((v - 0.25) / 0.5), hands: v > 0.06 && v < 0.9 ? 1 : 0, nod: v > 0.02 && v < 0.8 ? 1 : 0, brow: v >= 0.8 ? 1 : 0.3, ly: v >= 0.8 ? -0.5 : 0 }; };
      for (let j = n - 1; j >= 0; j--) { const i = j || n, x = i * gap + 540 - cam + 540 + (i === n ? 76 : 0); if (x < -260 || x > 1340) continue; const r = (q) => rnd(i * 5.3 + q); if (i === n) { const T = tuck(ME + 0.5, 0.6); at(k, x, FL, 0, 1.3, () => Po.me(k, { ...T, lx: t < ME + 0.5 ? -0.8 : 0, big: t < ME + 0.5 ? 1 : 0 })); } else salted(i, () => at(k, x, FL, 0, 1.18 + 0.2 * r(1), () => Po.cop(k, { seed: i, kind: [null, 'bob', 'old', 'long', null, 'round', 'bob', 'long', 'old', null, 'round', 'bob'][i % 12], w: 0.84 + 0.56 * r(2) * r(2), specs: i % 7 === 4, beard: i % 9 === 4, headW: 0.9 + 0.24 * r(6), nose: 0.6 + 0.7 * r(3), belly: r(4) > 0.7 ? 0.8 : 0, tash: r(5) > 0.8 && i > 2 && i < n - 1 && i % 12 !== 1 && i % 12 !== 6 && i % 12 !== 11 ? 1 : 0, ...tuck(pass(i) - 0.1, 0.34) }))); }
      const x0 = 540 - cam + 540; if (x0 > -500) at(k, x0, FL, 0, 1.2, () => Po.captain(k, tuck(0.12, 0.8)));
      if (t > ME + 0.12) { const w = clamp((t - ME - 0.12) / 0.4); write(k, 'me', 800, 430, 96, { ink: 'B', w: 6, bold: 2, fat: 4, seed: 881, to: w }); if (w > 0.5) { line(k, [[826, 560], [806, 612], [764, 640]], { ink: 'B', w: 6, seed: 882, to: clamp((w - 0.5) / 0.3) }); if (w > 0.85) line(k, [[790, 612], [760, 642], [800, 656]], { ink: 'B', w: 6, seed: 883 }); } }
    }, { page: 5 });
  },
  // the robbery. Close to us she's wiping the big one's cheek. Behind them, small, in full view, the other three are tidying up
  hanky(g, t, o = {}) {
    const AT = o.at || [0.35, 1.1, 2.0], wipe = t < 0.95 || t > 2.75, rub = wipe ? Math.sin(t * 15) : 0;
    sheet(g, FW, FH, (k) => W.headPrint(k), (k) => {
      const FL = 842, ns = Math.min(14, 4 + Math.floor(t / 0.42));
      light(0.86, () => {
        line(k, [[-20, FL], [1100, FL]], { ink: 'K', w: 5, seed: 1 });
        // the shelves: sandwiches from the left, and what's left of the money on the right
        W.vault(k, 800, FL - 222, 0.98, { shelf: (q, i, x, y) => { if (i < 2) for (let n = 0; n < 7; n++) { const j = i * 7 + n; if (j < ns) N.foil(q, -138 + n * 46, y - 14, 0, 0.42, 1700 + i * 20 + n); else if (j > ns) N.bundle(q, -140 + n * 46, y - 12, 0, 0.42, 1730 + j); } } });
        W.counter(k, -20, 318, FL - 226, 226); [0, 1].forEach((i) => at(k, 92 + i * 148, FL - 226 - 168, 0, 0.78, () => M.bag(k, 0, 0, { seed: 300 + i * 20 })));
        [[566, FL + 30, 0.1, 1.5], [676, FL + 44, -0.24, 2.5]].forEach(([x, y, a, gone], i) => { if (t < gone) at(k, x, y, 0, [0.7, 0.36], () => N.note(k, 0, 0, a * 2, 1, 1840 + i * 5)); });
        const stack = (fn, sc, dy) => (q, x, y) => [0, 1, 2].forEach((i) => fn(q, x + (i % 2) * 8, y - i * dy, 0, sc, 1860 + i * 9));
        // to the bags with money, back to the vault with sandwiches
        [[3, 0.36], [1, 0.1], [2, 0.84]].forEach(([w, ph]) => { const P = 3.3, u = ((t / P + ph) % 1 + 1) % 1, L0 = 358, R0 = 646; let x, d, c, go = 1, rc = null; if (u < 0.32) { x = lerp(R0, L0, u / 0.32); d = -1; c = 'G'; } else if (u < 0.44) { x = L0; d = -1; c = u < 0.4 ? 'G1' : null; go = 0; rc = [214, -930]; } else if (u < 0.52) { x = L0 + 10; d = 1; c = 'S'; go = 0; } else if (u < 0.84) { x = lerp(L0, R0, (u - 0.52) / 0.32); d = 1; c = 'S'; } else { x = R0; d = 1; c = u < 0.92 ? 'S1' : 'G'; go = 0; rc = u < 0.92 ? [226, -690] : null; } at(k, x, FL + 2, 0, [0.335 * d, 0.335], () => N.carrier(k, { who: w, ph: go ? t * 10 + w : 0.35, ly: 0.3, reach: rc, carry: c === 'G' ? stack(N.bundle, 1.25, 42) : c === 'S' ? stack(N.foil, 1.15, 40) : c ? (q, x2, y2) => (c === 'G1' ? N.bundle : N.foil)(q, x2 + 34, y2 + 2, 0.2, 1.15, 1890) : null })); });
      });
      [[420, 1120, 0.5, 0.86], [962, 942, -0.6, 0.74], [480, 1806, -0.3, 1.3], [70, 1560, 0.8, 1.12], [1004, 1868, 0.4, 1.4], [70, 1180, -0.5, 0.9], [536, 950, 0.3, 0.74]].forEach(([x, y, a, q], i) => at(k, x, y, 0, [q * 1.1, q * 0.5], () => N.note(k, 0, 0, a, 1, 1900 + i * 5)));
      at(k, 704, 1196, 0, 1.2, () => N.seated(k, wipe ? { sq: 1, wink: -1, lx: 0.9, ly: 0.2, brow: 1 } : { sq: 0.5, lx: 0.1, ly: 0, brow: 1.3 }));
      at(k, 262, 1890, 0, 1.2, () => M.side(k, { who: 'hostage', tilt: -0.16, lx: 0.4, ly: -0.4, arm: [226, -506], up: 134, lo: 136, bend: 1, hold: () => {}, farArm: [262, -446], farUp: 136, farLo: 140, farBend: 1, farHold: (q, x, y) => M.cup(q, x + 18, y + 2, -0.1, 0.94) }));
      at(k, 572 + rub * 9, 1268 - rub * 6, 0, 1.2, () => M.hanky(k, 0, 0, -0.1));
      W.headWrite(k, '3', 'A HOSTAGE'); ['PICK ALL THAT UP', 'BEFORE SOMEBODY', 'SLIPS.'].forEach((s, i) => { if (t > AT[i]) write(k, s, 74, 868 + i * 66, 52, { ink: 'R', w: 5.6, bold: 2, fat: 4, cond: 0.76, track: 7, seed: 95 + i, to: clamp((t - AT[i]) / 0.3) }); });
    }, { page: 9 });
  },
  // sixty-five witnesses
  wall(g, t, o = {}) {
    const ALL = o.all ?? 2.2, ME = o.me ?? 4.4, OFF = o.off ?? ME + 0.95, A = [540, 640, 0.02, 2.5], B3 = [520, 470, 3.3], three = [[0, 0.0, -0.02, 'the captain'], [1, o.b2 ?? 0.7, 0.03, 'a suspect'], [2, o.b3 ?? 1.4, -0.012, 'a hostage']], big = t < ALL ? three.filter((q) => t >= q[1]) : [], top = big[big.length - 1], land = (t0) => 1 + 0.16 * (1 - smooth((t - t0) / 0.1)), inn = smooth((t - ME) / 0.22);
    sheet(g, FW, FH, (k) => { if (top) W.posterPrint(k, B3[0], B3[1], top[2], B3[2] * land(top[1])); if (t >= ME) W.posterPrint(k, A[0] + (1 - inn) * 700, A[1] + (1 - inn) * 160, A[2] + (1 - inn) * 0.3, A[3]); }, (k) => {
      hatch(k, [[-20, -20], [1100, -20], [1100, 1940], [-20, 1940]], { ink: 'B', ang: 64, gap: 8, w: 4, len: 170, seed: 1, jag: 8, a: 0.8 }); hatch(k, [[-20, -20], [1100, -20], [1100, 1940], [-20, 1940]], { ink: 'B', ang: 20, gap: 12, w: 3.8, len: 150, seed: 2, jag: 8, a: 0.66 });
      for (let i = 0; i < 11; i++) { const x = rnd(i * 3.3) * 1080, y = rnd(i * 7.1) * 1920, R = 120 + 190 * rnd(i * 2.9), D = loop(Array.from({ length: 9 }, (_, j) => { const u = j / 9 * TAU, q = R * (0.7 + 0.5 * rnd(i * 9 + j)); return [x + Math.cos(u) * q, y + Math.sin(u) * q * 1.2]; }), 6); hatch(k, D, { ink: 'B', ang: 64 + (rnd(i) - 0.5) * 50, gap: 7 + 4 * rnd(i * 1.7), w: 4.2, len: 130 + 90 * rnd(i * 4.1), seed: 700 + i, jag: 18, a: 0.45 + 0.4 * rnd(i * 5.9) }); }
      // they come faster and faster
      if (t >= ALL) { const n = 3 + Math.floor(61 * Math.pow(clamp((t - ALL) / (o.fill ?? 1.35)), 1.3) + 1e-6); light(0.62, () => { for (let j = 0; j < Math.min(64, n); j++) { const i = j < 3 ? j : MIX[j - 3], c = i % 8, r = Math.floor(i / 8); W.poster(k, i, 72 + c * 134, 30 + r * 226 + (c % 2) * 14, (rnd(i * 1.9) - 0.5) * 0.09, 0.66); } }); }
      big.forEach((q) => at(k, B3[0], B3[1], q[2], 1, () => W.poster(k, q[0], 0, 0, 0, B3[2] * land(q[1]), { print: 1, name: q[3] })));
      if (t >= ME) { const x = (1 - inn) * 700, y = (1 - inn) * 160, go = smooth((t - OFF) / 0.3); at(k, A[0] + x, A[1] + y, A[2] + (1 - inn) * 0.3, 1, () => W.poster(k, 64, 0, 0, 0, A[3], { print: 1, name: 'me', pin: inn >= 1 ? 1 : 0 })); if (go < 1) N.grip(k, 742 + x + go * 420, 1010 + y + go * 240, 0.1, 1.02); }
    }, { page: 14 });
  },
  // the last bus. You've got your feet up on the seat in front. down: 0..1 for each foot; eyes: how far her look's got
  bus(g, t, o = {}) {
    const LK = o.look ?? 1.35, F1 = o.f1 ?? LK + 1.4, F2 = o.f2 ?? F1 + 0.58, GO = o.go ?? F2 + 0.7, GV = o.give ?? GO + 0.3, gv = out3((t - GV) / 0.42), WG = GV + 1.20, wag = t > WG && t < WG + 0.62 ? Math.sin((t - WG) / 0.62 * Math.PI * 4) * (1 - 0.35 * (t - WG) / 0.62) : 0, q = t < LK ? t : t < GO ? LK : t - (GO - LK), dn = [smooth((t - F1) / 0.42), smooth((t - F2) / 0.42)], out = smooth((t - LK - 0.22) / 0.34), back = smooth((t - GO + 0.2) / 0.3), rock = Math.sin(q * 2.2) * 3 + Math.sin(q * 5.3) * 1.5;
    sheet(g, FW, FH, null, (k) => {
      const Y = 1060, FLR = 1700, X = 300, Z = 1.3, FY = Y + 466 * Z; W.busInside(k, q, { sway: Math.sin(q * 2.2) }); W.riders(k);
      // what's over the top of the seat: two bags, and a hat with eye holes in it
      for (const d of [-1, 1]) at(k, d < 0 ? 126 : 556, Y - 108 + rock * 0.6, rock * 0.004, 1.16, () => M.bag(k, 0, 0, { seed: 300 + d * 20, in: d > 0 ? (z) => N.bundle(z, 14, 54, -0.5, 0.8, 2805) : null }));
      within(k, [[-20, 400], [1100, 400], [1100, Y + 40], [-20, Y + 40]], () => at(k, X + rock * 0.8, FY, rock * 0.003, Z, () => M.back(k, { bags: false, who: 'mine', hat: 1, legs: 0 })));
      M.dangle(k, X, Y + 486, 1.12, Math.sin(q * 3.1)); W.seatBack(k, 44, 1036, Y, 318, { floor: FLR }); M.overSeat(k, 452, Y + 10, gv, (z, x, y, w) => N.foil(z, x, y, 0.1 - w * 0.10, 1.9, 2830), Y - 2, wag); line(k, [[-20, FLR], [1100, FLR]], { ink: 'K', w: 5, seed: 3 });
      if (dn[0] < 1) W.shoeUp(k, 934 + dn[0] * 60, Y + 2 + dn[0] * 1250 + rock * 0.4, 0.17, 0.9, { side: 1, seed: 1, knee: 66 }); if (dn[1] < 1) W.shoeUp(k, 752 + dn[1] * 40, Y + 6 + dn[1] * 1250 + rock * 0.4, -0.11, 0.9, { side: -1, seed: 2, knee: -70 });
      if (out > 0 && back < 1) [-1, 1].forEach((d) => { const x0 = X + d * 30 * Z + 8, y0 = FY - 552 * Z, x1 = 676 - d * 2, y1 = FY - 552 * Z - 14 + d * 20; M.sight(k, x0, y0, lerp(x0, x1, 1), lerp(y0, y1, 1), { to: out * (1 - back), step: 32, on: 19, w: 6 }); });
    }, { page: 16 });
  },
};
Object.assign(SHOTS, MORE);
