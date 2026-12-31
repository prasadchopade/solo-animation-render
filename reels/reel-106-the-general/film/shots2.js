// shots2.js: the pictures between the square and the razor.
import * as I from './ink.js'; import { CREAM, RED, BLACK, GOLD, lerp, clamp, smooth, inOut, in2, out3, fill, line, rect, disc, oval, poly, at, clip, bar, elbow, word, wordW, rnd, twos, pose } from './ink.js';
import { general, head, comb, cut, lock, dent, chair } from './general.js'; import { hand } from './hands.js'; import { side } from './side.js'; import { hair, body, sit, person, horse, MOMS } from './folk.js'; import { barber, holdComb, sleeve } from './her.js'; import { flag, flash, ticks, flat, plaque } from './shots.js';
export const S2 = {};
// what the woman with the axe is called: on her desk, over the bus and on the axe
const WHO = 'ROSA';
const plate = (g, x, y, r = 1) => { oval(g, x, y, 92 * r, 20 * r, CREAM); oval(g, x, y - 3 * r, 56 * r, 9 * r, GOLD); rect(g, x - 92 * r, y - 2, 184 * r, 4, BLACK); };

// ---------------------------------------------------------------- 2: everybody's very nice to their mom
S2.mom = (g, t) => {
  const T = twos(t); rect(g, 0, 0, 1080, 1920, RED); rect(g, 0, 1470, 1080, 450, BLACK); for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) if ((i + r) % 2) rect(g, i * 150 - 60, 1470 + r * 112, 150, 112, CREAM);
  // the sink and the plates
  rect(g, 700, 1080, 400, 44, CREAM); rect(g, 720, 1124, 380, 400, GOLD); for (const x of [760, 900]) { rect(g, x, 1160, 118, 320, CREAM); disc(g, x + 100, 1310, 9, BLACK); }
  const n = 4 + Math.floor(t * 4.4), wob = Math.sin(T * 13) * 3; for (let i = 0; i < n; i++) plate(g, 958 + Math.sin(i * 1.7) * 8 + wob * (i / n) * 1.6, 1062 - i * 21, 1);
  const fl = (t * 4.4) % 1; if (fl < 0.6) { const u = fl / 0.6; plate(g, lerp(800, 958, u), lerp(1000, 1062 - n * 21, u) - Math.sin(u * Math.PI) * 60, 1); }
  // him: enormous, in an apron
  const k = Math.sin(T * 22), hx = 800 + k * 26, hy = 1016 + Math.cos(T * 22) * 12;
  bar(g, [508, 1360], [496, 1960], 200, 176, BLACK); bar(g, [628, 1360], [660, 1960], 190, 170, BLACK); poly(g, [[566, 1500], [584, 1500], [590, 1960], [566, 1960]], GOLD);
  { const q = elbow([596, 770], [hx + 30, hy + 6], 260, 230, 1); bar(g, [596, 770], q.E, 140, 108, BLACK, true); bar(g, q.E, q.W, 100, 70, GOLD, true); bar(g, q.E, q.W, 92, 62, CREAM, true); hand(g, 'fist', q.W[0], q.W[1], 0.4, 0.86, { skin: CREAM }); }
  fill(g, 'M420 690Q500 610 600 650Q700 690 716 830L724 1180L700 1470H400L370 1150Q340 850 420 690Z', BLACK); fill(g, 'M600 650Q700 690 716 830L724 1180L700 1470H560L590 1150L600 860Z', CREAM); fill(g, 'M590 1040L560 1470H700L716 1290L722 1040Z', CREAM); for (let i = 0; i < 9; i++) rect(g, 600 + (i % 3) * 40, 900 + Math.floor(i / 3) * 170, 16, 16, RED);
  fill(g, 'M372 1096L612 1010L610 1050L372 1140Z', CREAM); at(g, 392, 1112, 0, 1, () => { fill(g, 'M0 0Q-70 -70 -84 -10Q-70 34 0 6ZM0 0Q-56 60 -30 92Q10 80 8 4Z', CREAM); disc(g, 0, 2, 15, RED); });
  at(g, 566, 668, 0.10 + k * 0.015, 0.92, () => side(g, { face: 'man', hair: hair.short(BLACK), shade: RED, lid: 0.15, brow: 0.9, look: -0.6 }));
  { const q = elbow([540, 790], [hx + 6, hy + 34], 270, 240, 1); bar(g, [540, 790], q.E, 156, 120, BLACK, true); bar(g, q.E, q.W, 112, 78, GOLD, true); plate(g, 822, 1010 + k * 6, 0.94); hand(g, 'fist', q.W[0], q.W[1], 0.2, 0.96, { skin: GOLD, light: CREAM }); }
  for (let i = 0; i < 9; i++) { const u = (t * 0.9 + rnd(i)) % 1; disc(g, 760 + rnd(i + 4) * 150, 1070 - u * 240, 10 + rnd(i + 8) * 15 * (1 - u), i % 3 ? CREAM : RED); }
  // her: tiny, on a throne
  at(g, 268, 1180, 0, 1, () => { fill(g, 'M-196 -330Q-170 -420 -60 -420Q30 -420 40 -330L48 60H-196Z', GOLD); fill(g, 'M-150 -290Q-130 -370 -60 -372Q0 -370 6 -300L10 60H-150Z', BLACK); fill(g, 'M-216 40Q-216 -20 -166 -20H150Q196 -20 196 40V290H-216Z', GOLD); fill(g, 'M-150 40H130V110H-150Z', CREAM); for (const x of [-190, 150]) rect(g, x, 290, 34, 60, BLACK); });
  person(g, 224, 958, 0.6, false, { sit: true, face: 'old', hair: hair.bun(CREAM, BLACK), coat: BLACK, edge: CREAM, bag: null, lid: 0.55, brow: 0.5, mouth: T > 1.9 ? 'smile' : 'flat', nod: T > 1.9 && T < 2.5 ? Math.sin((T - 1.9) * 10) * 0.05 : 0, shade: RED, legs: CREAM, shoe: GOLD });
  poly(g, [[380, 1080], [466, 1080], [466, 1096], [380, 1096]], BLACK);
};

// ---------------------------------------------------------------- 2b: so everybody's very nice to their mom
const SONS = [{ face: 'man', hair: hair.short(BLACK), coat: BLACK, edge: CREAM, c: GOLD, m: MOMS[0] }, { face: 'egg', hair: hair.side(BLACK), coat: RED, edge: BLACK, c: BLACK, m: MOMS[1] }, { face: 'thin', hair: hair.slick, coat: GOLD, edge: CREAM, c: RED, m: MOMS[2] }, { face: 'broad', hair: hair.side(BLACK), coat: BLACK, edge: GOLD, c: GOLD, m: MOMS[0] }];
S2.nice = (g, t) => {
  const T = twos(t); rect(g, 0, 0, 1080, 1920, CREAM); rect(g, 0, 1640, 1080, 300, RED); rect(g, 0, 1640, 1080, 14, BLACK);
  for (let i = 0; i < 5; i++) { const x = -90 + i * 290; rect(g, x, 330, 200, 1310, i % 2 ? GOLD : RED); poly(g, [[x - 16, 330], [x + 216, 330], [x + 100, 236]], BLACK); for (let j = 0; j < 6; j++) for (const k of [30, 118]) rect(g, x + k, 410 + j * 190, 52, 96, CREAM); }
  for (let i = 3; i >= 0; i--) { const q = SONS[i], x = 1010 - i * 440 + T * 250, w = T * 2 * Math.PI + i * 1.3, bob = -Math.abs(Math.sin(w)) * 12, y = 960 + bob, st = Math.sin(w) * 88;
    // the chair, held up over his head, and her in it
    at(g, x - 6, y - 262, Math.sin(w) * 0.02, 0.62, () => { fill(g, 'M-206 -340Q-180 -430 -70 -430Q20 -430 30 -340L38 40H-206Z', q.c); fill(g, 'M-160 -300Q-140 -380 -70 -382Q-10 -380 -4 -310L0 40H-160Z', q.c === BLACK ? RED : BLACK); fill(g, 'M-226 30Q-226 -30 -176 -30H140Q186 -30 186 30V170H-226Z', q.c); rect(g, -160, 30, 280, 52, CREAM); for (const u of [-206, 148]) rect(g, u, 170, 30, 40, q.c === BLACK ? RED : BLACK); });
    person(g, x - 44, y - 400, 0.4, false, { sit: true, ...q.m, coat: q.c === RED ? BLACK : RED, edge: CREAM, lid: 0.55, brow: 0.5 });
    person(g, x, y, 0.78, false, { ...q, w: 1.42, belly: 130, hem: 480, legs: BLACK, shoe: BLACK, step: st, collar: CREAM, lid: 0.3, brow: 0.8, look: 0.2 }, () => { for (const k of [1, 0]) { const S = [k ? 40 : -10, 96], q2 = elbow(S, [k ? 116 : -96, -190], 160, 156, k ? 1 : -1); bar(g, S, q2.E, 112, 92, k ? q.edge : BLACK, true); bar(g, S, q2.E, 100, 82, k ? q.edge : q.coat, true); bar(g, q2.E, q2.W, 86, 62, k ? q.edge : q.coat, true); hand(g, 'press', q2.W[0], q2.W[1], -1.5, 0.8, { skin: GOLD, lw: 5 }); } }); }
};

// ---------------------------------------------------------------- 3: it doesn't take much
const towel = (g, x, y, a, s, bend) => at(g, x, y, a, s, () => { const P = [], Q = []; for (let i = 0; i <= 10; i++) { const u = i / 10, w = 20 + 46 * Math.sin(u * 1.5), yy = Math.sin(u * 5 + bend) * 26 * (1 - Math.abs(bend) * 0.1) * u; P.push([u * 330, yy - w]); Q.push([u * 330, yy + w]); } g.save(); g.lineJoin = 'round'; g.strokeStyle = BLACK; g.lineWidth = 7; g.beginPath(); [...P, ...Q.slice().reverse()].forEach(([x1, y1], i) => (i ? g.lineTo(x1, y1) : g.moveTo(x1, y1))); g.closePath(); g.stroke(); g.restore(); poly(g, [...P, ...Q.slice().reverse()], CREAM); for (const j of [7, 8.4]) { const i = Math.floor(j), f = j - i, a0 = P[i], a1 = P[Math.min(10, i + 1)], b0 = Q[i], b1 = Q[Math.min(10, i + 1)], m = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; poly(g, [m(a0, a1, f), m(a0, a1, f + 0.45), m(b0, b1, f + 0.45), m(b0, b1, f)], RED); } });
const cookie = (g, x, y, r = 39) => { disc(g, x, y, r + 4, BLACK); disc(g, x, y, r, GOLD); for (const [a, b, c] of [[-14, -14, 7], [12, -18, 6], [16, 10, 7], [-10, 14, 6], [0, -2, 5]]) disc(g, x + a * r / 39, y + b * r / 39, c * r / 39, BLACK); };
S2.towel = (g, t, o = {}) => {
  const T = twos(t), SN = o.snap ?? 1.32; rect(g, 0, 0, 1080, 1920, CREAM); rect(g, 0, 1500, 1080, 420, BLACK); for (let i = 0; i < 9; i++) rect(g, i * 130 - 10, 1500, 64, 420, GOLD);
  rect(g, 0, 640, 1080, 26, BLACK); for (const [x, h] of [[120, 150], [230, 110], [330, 172], [760, 120], [880, 160], [990, 108]]) { rect(g, x - 38, 640 - h, 76, h, x % 3 ? RED : GOLD); rect(g, x - 44, 640 - h - 16, 88, 20, BLACK); }
  // the table with the jar on it
  const hit = T - SN, jolt = hit > 0.62 && hit < 0.8 ? -10 : 0;
  rect(g, 372, 1180, 400, 34, RED); for (const x of [402, 716]) rect(g, x, 1214, 26, 290, RED);
  at(g, 566, 1180 + jolt, 0, 1, () => { fill(g, 'M-20 -70H20L30 -8H62V0H-62V-8H-30Z', BLACK); fill(g, 'M-126 -96H126Q118 -66 0 -66Q-118 -66 -126 -96Z', BLACK); const N = [[-80, -128], [0, -128], [80, -128], [-40, -188], [40, -188]]; for (const [x, y] of N) cookie(g, x, y); });
  // him, reaching. Then stiff as a plank, over he goes
  const fall = hit < 0.16 ? 0 : Math.min(1, ((hit - 0.16) / 0.46) ** 2.2), reach = clamp((T - 0.1) / 0.5), S = 0.98;
  at(g, lerp(884, 800, fall), lerp(1560, 1440, fall), fall * 1.58, 1, () => { at(g, -20, -896 * S, 0, 1, () => { person(g, 0, 0, S, true, { face: 'broad', hair: hair.side(BLACK), coat: RED, edge: BLACK, belly: 140, w: 1.5, hem: 470, legs: GOLD, shoe: BLACK, lid: hit > 0 ? 0 : 0.3, brow: hit > 0 ? 1.4 : 0.6, mouth: hit > 0 ? 'open' : 'smile', nod: hit > 0 ? 0 : 0.16 * reach, collar: CREAM, shade: RED }, () => { const W = [lerp(150, 262, reach), lerp(330, 118, reach)], q = elbow([20, 96], W, 176, 176, 1); bar(g, [20, 96], q.E, 104, 84, RED, true); bar(g, q.E, q.W, 78, 54, RED, true); if (reach > 0.7) cookie(g, q.W[0] + 122, q.W[1] + 6, 32); hand(g, 'pinch', q.W[0], q.W[1], hit > 0 ? 0.0 : 0.2, 0.8, { skin: GOLD, light: null }); }); }); });
  // her: no taller than the table's top and a half
  const u = hit < -0.22 ? 0 : hit < -0.06 ? 1 : hit < 0.1 ? 2 : 3;
  person(g, 206, 1090, 0.66, false, { face: 'old', hair: hair.scarf(RED, CREAM), glasses: BLACK, lean: u === 2 ? 0.2 : 0.13, coat: BLACK, edge: GOLD, hem: 640, belly: 96, legs: RED, shoe: BLACK, lid: u === 3 ? 0.62 : 0.4, brow: u === 1 ? -0.8 : 0.4, mouth: 'frown', shade: RED, lookY: u === 3 ? 0.9 : 0 }, () => { const W = [[150, 250], [-60, -40], [250, 40], [176, 170]][u], q = elbow([10, 90], W, 160, 156, u === 1 ? 1 : 1); bar(g, [10, 90], q.E, 78, 64, BLACK, true); bar(g, q.E, q.W, 60, 44, GOLD, true); towel(g, q.W[0], q.W[1], [1.35, 2.7, 0.02, 1.2][u], [0.86, 0.9, 1.5, 0.86][u], [0, 2, 0, 0.6][u]); hand(g, 'fist', q.W[0], q.W[1], [1.3, 2.7, 0.0, 1.2][u], 0.8, { skin: GOLD, lw: 5 }); });
  if (hit >= 0 && hit < 0.14) for (let i = 0; i < 9; i++) { const a = -2.2 + i * 0.34; bar(g, [668 + Math.cos(a) * 60, 1010 + Math.sin(a) * 60], [668 + Math.cos(a) * 170, 1010 + Math.sin(a) * 170], 12, 3, BLACK); }
};
S2.framed = (g, t) => {
  rect(g, 0, 0, 1080, 1920, RED); for (let i = 0; i < 12; i++) rect(g, i * 96, 0, 8, 1920, BLACK);
  g.save(); g.translate(540, 424); g.rotate(Math.sin(twos(t) * 13) * 0.045 * Math.exp(-twos(t) * 4.2)); g.translate(-540, -424);
  poly(g, [[540, 420], [250, 560], [262, 566], [540, 436], [818, 566], [830, 560]], BLACK); disc(g, 540, 424, 14, GOLD);
  rect(g, 176, 556, 728, 860, BLACK); rect(g, 160, 540, 728, 860, GOLD); rect(g, 206, 586, 636, 768, BLACK); rect(g, 226, 606, 596, 728, CREAM); rect(g, 226, 606, 596, 14, BLACK);
  // the towel, the same one, pinned at the corners on black
  rect(g, 226, 606, 596, 728, BLACK); fill(g, 'M322 660Q520 700 726 660L740 1096Q640 1120 610 1086Q560 1126 520 1092Q470 1130 430 1088Q380 1124 308 1098Z', CREAM); for (const y of [930, 1000]) fill(g, `M${322 - (y - 660) * 0.03} ${y}Q520 ${y + 36} ${726 + (y - 660) * 0.03} ${y}L${727 + (y - 660) * 0.03} ${y + 38}Q520 ${y + 74} ${320 - (y - 660) * 0.03} ${y + 38}Z`, RED); cut(g, [400, 700, 392, 860, 412, 1060], 9, GOLD, 0.4); cut(g, [640, 700, 652, 860, 634, 1050], 9, GOLD, 0.4); for (const x of [326, 722]) disc(g, x, 668, 15, GOLD), disc(g, x - 3, 665, 5, BLACK);
  // the black ribbon across the corner
  g.save(); g.beginPath(); g.rect(160, 540, 728, 860); g.clip(); poly(g, [[660, 540], [742, 540], [888, 686], [888, 768]], BLACK); g.restore();
  // the brass plate
  rect(g, 250, 1214, 548, 96, GOLD); rect(g, 250, 1214, 548, 6, BLACK); rect(g, 250, 1304, 548, 6, BLACK); word(g, "IT DOESN'T TAKE MUCH", 524, 1240, 46, BLACK, { align: 'c', gap: 8 }); g.restore();
};

// ---------------------------------------------------------------- 4: so the general took all the moms
S2.moms = (g, t, o = {}) => {
  const T = twos(t), D = o.dur ?? 3.4, pan = lerp(-170, 872, inOut(clamp((t - 0.40) / 1.36))); rect(g, 0, 0, 1080, 1920, BLACK); rect(g, 0, 1450, 1080, 470, CREAM);
  g.save(); g.translate(-pan * 0.55, 0); for (let i = 0; i < 7; i++) { rect(g, 40 + i * 300, 0, 110, 1450, RED); for (const d of [24, 50, 76]) rect(g, 40 + i * 300 + d, 0, 9, 1450, BLACK); I.poly(g, [[14 + i * 300, 1410], [176 + i * 300, 1410], [190 + i * 300, 1450], [0 + i * 300, 1450]], RED); } g.restore();
  rect(g, 0, 1380, 1080, 90, CREAM); g.save(); g.translate(-pan, -66);
  // comb banners
  for (let i = 0; i < 4; i++) { const x = 130 + i * 460; flag(g, x, 250, 300, 330, GOLD, T * 3 + i); }
  // a guard: they didn't come by themselves
  at(g, -74, 700, 0, 1, () => { bar(g, [96, 330], [96, 930], 26, 40, RED); poly(g, [[88, -170], [96, -330], [106, -170]], CREAM); rect(g, 88, -176, 18, 510, GOLD); rect(g, 84, -20, 26, 14, BLACK); });
  person(g, -76, 700, 1, false, { face: 'man', hair: (gg) => { hair.short(BLACK)(gg); fill(gg, 'M92 -196H-92L-84 -396Q0 -424 78 -396Z', RED); rect(gg, -92, -214, 184, 22, GOLD); fill(gg, 'M88 -198L132 -180L86 -182Z', BLACK); comb(gg, 4, -300, 84, GOLD, { n: 7, h: 0.6 }); }, coat: CREAM, edge: GOLD, hem: 500, legs: RED, shoe: BLACK, collar: BLACK, lid: 0.5, brow: 0.2, shade: RED }, () => { const q = elbow([6, 92], [92, 196], 150, 140, 1); bar(g, [6, 92], q.E, 82, 68, BLACK, true); bar(g, q.E, q.W, 68, 50, BLACK, true); bar(g, [6, 92], q.E, 72, 60, CREAM, true); bar(g, q.E, q.W, 60, 42, CREAM, true); hand(g, 'fist', q.W[0], q.W[1], 0, 0.76, { skin: GOLD, light: CREAM, lw: 5 }); });
  rect(g, 20, 1330, 1300, 36, GOLD); for (const x of [60, 480, 900]) rect(g, x, 1366, 30, 140, GOLD);
  MOMS.forEach((m, i) => { const x = 170 + i * 412, b = i === 1 ? Math.sin(T * 5) * 0.012 : 0; person(g, x, 960, 1, false, { sit: true, ...m, shade: RED, nod: b + (i === 2 && t > D - 0.95 ? 0.05 : 0), look: i === 2 ? 0.8 : 0 }); card(g, x + 62, 1530, 'THE ' + m.name, 'MOM'); });
  { const sn = T - 1.9, pb = sn > 0 && sn < 0.42; horse(g, 1500, 1010, 1.02, false, { lid: pb ? 0.95 : T > 2.7 ? 0.25 : 0.55, look: T > 2.7 ? -0.7 : 0, nod: pb ? -0.05 + Math.sin(sn * 60) * 0.018 : 0.03 }); } card(g, 1486, 1530, "THE COLONEL'S", 'HORSE');
  g.restore();
};
const card = (g, x, y, a, b) => { rect(g, x - 178, y - 72, 356, 142, CREAM); rect(g, x - 172, y - 66, 344, 130, BLACK); word(g, a, x, y - 48, 40, CREAM, { align: 'c' }); word(g, b, x, y + 4, 46, GOLD, { align: 'c' }); };

// ---------------------------------------------------------------- 4b: and everybody did what he said. The same street, the same sons
S2.carry = (g, t) => {
  const T = twos(t), w = T * 2 * Math.PI, bob = -Math.abs(Math.sin(w)) * 13, st = Math.sin(w) * 78, cb = Math.sin(T * 13); rect(g, 0, 0, 1080, 1920, CREAM); rect(g, 0, 1640, 1080, 300, RED); rect(g, 0, 1640, 1080, 14, BLACK);
  for (let i = 0; i < 8; i++) { const x = ((i * 290 - T * 250) % 2320 + 2320) % 2320 - 620; rect(g, x, 830, 200, 810, i % 2 ? GOLD : RED); poly(g, [[x - 16, 830], [x + 216, 830], [x + 100, 746]], BLACK); for (let j = 0; j < 4; j++) for (const k of [30, 118]) rect(g, x + k, 900 + j * 180, 52, 96, CREAM); }
  at(g, 0, bob, Math.sin(w) * 0.008, 1, () => { I.sunburst(g, 500, 470, 196, GOLD, { n: 20, w: 34, long: 2.5, short: 1.5 }); at(g, 500, 590, 0, 0.5, () => chair(g)); general(g, 500, 590, 0.5, { legs: false, head: { lid: 0.42 } });
    barber(g, 706, 548, 0.44, true, { H2: [262 + cb * 12, -300 + cb * 16], a2: -0.5, hold2: holdComb, bend: 1, la: 226, lb: 220, H: [10, 470], grip: 'fist', a: 1.45, legs: true, face: { lid: 0.66 } });
    rect(g, 70, 926, 880, 40, GOLD); rect(g, 70, 958, 880, 14, BLACK); for (let i = 0; i < 16; i++) rect(g, 84 + i * 55, 972, 30, 34, GOLD); });
  for (let i = 3; i >= 0; i--) { const q = SONS[i], x = 850 - i * 232, y = 1118 + bob; person(g, x, y, 0.62, false, { ...q, w: 1.42, belly: 130, hem: 480, legs: BLACK, shoe: BLACK, step: st, collar: CREAM, lid: 0.3, brow: 0.8, look: 0.2 }, () => { for (const k of [1, 0]) { const S = [k ? 40 : -10, 96], q2 = elbow(S, [k ? 104 : -84, -178], 160, 156, k ? 1 : -1); bar(g, S, q2.E, 112, 92, k ? q.edge : BLACK, true); bar(g, S, q2.E, 100, 82, k ? q.edge : q.coat, true); bar(g, q2.E, q2.W, 86, 62, k ? q.edge : q.coat, true); hand(g, 'press', q2.W[0], q2.W[1], -1.5, 0.8, { skin: GOLD, lw: 5 }); } }); }
};

// ---------------------------------------------------------------- 6: the balcony. "He said he'd never loved anybody."
S2.flags = (g, t) => {
  const T = twos(t); rect(g, 0, 0, 1080, 1920, CREAM); g.save(); const z = 1 + 0.012 * t; g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
  I.sunburst(g, 500, 700, 330, GOLD, { n: 24, w: 46, long: 3.2, short: 1.5 });
  for (const [x, w, h, k] of [[-40, 270, 640, 0], [850, 270, 640, 2]]) { rect(g, x - 10, 236, w + 20, 20, BLACK); flag(g, x, 256, w, h, RED, T * 2.6 + k, 7); }
  const cb = Math.sin(T * 7); general(g, 500, 960, 0.96, { legs: false, arms: 'behind', head: { lid: I.blink(T, 0.45, 1.7), smile: 1.2 } });
  barber(g, 850, 790, 1.0, true, { H2: [250 + cb * 14, -190 + cb * 20], a2: -0.42 + cb * 0.05, hold2: holdComb, bend: 1, la: 200, lb: 194, H: [20, 460], grip: 'fist', a: 1.4, legs: false, face: { lid: 0.66 } });
  g.restore();
  rect(g, 0, 1320, 1080, 600, BLACK); rect(g, 0, 1300, 1080, 34, GOLD); for (let i = 0; i < 14; i++) rect(g, 14 + i * 78, 1334, 40, 110, GOLD); rect(g, 0, 1440, 1080, 24, GOLD);
  rect(g, 96, 1392, 838, 132, CREAM); { const w = I.wordW('FIRST LOVE: ', 82), n = I.wordW('NONE', 82), x = 515 - (w + n) / 2; word(g, 'FIRST LOVE: ', x, 1417, 82, BLACK); word(g, 'NONE', x + w + 6, 1417, 82, RED); }
};

// ---------------------------------------------------------------- 7: one rifle, and a queue for it
const nunHair = (g) => { fill(g, 'M66 -214Q44 -272 -20 -268Q-100 -250 -100 -160L-118 40L-20 60L-34 -40Q-20 -60 2 -60Q-14 -130 20 -176Q44 -196 66 -214Z', BLACK); fill(g, 'M72 -206Q56 -236 24 -240Q-30 -226 -34 -150Q-34 -80 -6 -40L28 -30L14 -58Q-8 -90 -2 -140Q12 -188 72 -206Z', CREAM); };
const bowler = (g) => { hair.short(BLACK)(g); fill(g, 'M92 -214H-104Q-108 -232 -92 -234H84Q100 -230 92 -214Z', BLACK); fill(g, 'M70 -232Q70 -318 -8 -318Q-88 -316 -84 -232Z', BLACK); rect(g, -85, -250, 154, 14, GOLD); };
const flatcap = (g) => { hair.side(CREAM)(g); fill(g, 'M108 -206Q60 -286 -30 -274Q-98 -262 -92 -196Q0 -232 108 -206Z', GOLD); };
export const QUEUE = [
  { face: 'man', hair: bowler, coat: BLACK, edge: CREAM, hem: 590, legs: BLACK, collar: CREAM, lid: 0.5, brow: 0.2, prop: 'paper' },
  { face: 'woman', hair: nunHair, coat: BLACK, edge: BLACK, hem: 800, flare: 26, legs: BLACK, lid: 0.45, brow: 0.5, collar: CREAM },
  { face: 'broad', hair: hair.hat(BLACK, GOLD, RED), coat: CREAM, edge: BLACK, hem: 600, legs: GOLD, lid: 0.55, brow: 0.2, prop: 'bag' },
  { face: 'old', hair: flatcap, coat: GOLD, edge: BLACK, hem: 560, legs: BLACK, lid: 0.6, brow: 0.3, belly: 104 },
  { face: 'thin', hair: hair.long(BLACK, CREAM), coat: CREAM, edge: GOLD, hem: 640, legs: BLACK, lid: 0.5, brow: 0.2 },
  { face: 'broad', hair: hair.short(BLACK), coat: BLACK, edge: RED, hem: 560, legs: BLACK, lid: 0.5, brow: 0.1 },
];
const RIFLE = (g, x, y, k) => at(g, x + k * 26, y, k * 0.05, 1, () => { fill(g, 'M170 -22L64 -26L20 -14L-330 -12V6L20 8L60 22L96 24L168 66L190 60Z', BLACK); rect(g, -330, -22, 10, 12, BLACK); rect(g, -40, -20, 110, 12, GOLD); line(g, 'M66 22Q60 44 84 44Q96 40 94 26', 6, BLACK); });
S2.queue = (g, t) => {
  const T = twos(t), step = 1.24, gap = 292, n = Math.floor(t / step), u = t - n * step; rect(g, 0, 0, 1080, 1920, RED); rect(g, 0, 1470, 1080, 450, CREAM); rect(g, 0, 1470, 1080, 14, BLACK); for (let i = 0; i < 6; i++) rect(g, 0, 1560 + i * 74, 1080, 7, BLACK);
  // his posters, pasted along the wall
  for (let i = 0; i < 4; i++) { const x = -60 + i * 330, y = 470; rect(g, x, y, 280, 420, CREAM); g.save(); g.beginPath(); g.rect(x + 14, y + 14, 252, 392); g.clip(); rect(g, x, y, 280, 420, BLACK); I.sunburst(g, x + 140, y + 170, 86, GOLD, { n: 18, w: 14, long: 3 }); at(g, x + 140, y + 300, 0, 0.44, () => { chestSmall(g); head(g, { lid: 0.4 }); }); g.restore(); for (let j = 0; j < 5; j++) { const hx = x + 30 + rnd(i * 7 + j) * 220, hy = y + 30 + rnd(i * 5 + j + 20) * 350; disc(g, hx, hy, 7, CREAM); disc(g, hx, hy, 4, BLACK); } }
  // the counter: now serving
  rect(g, 250, 276, 580, 150, BLACK); word(g, 'NOW SERVING', 282, 326, 50, CREAM); word(g, String(412 + n + (u > 0.2 ? 1 : 0)), 800, 302, 98, RED, { align: 'r' });
  // the queue. Whoever's at the front fires, shrugs and goes
  const adv = inOut(clamp((u - 0.96) / 0.28));
  for (let i = 5; i >= 0; i--) { const q = QUEUE[(i + n) % QUEUE.length], x = 420 + i * gap - (i > 0 ? adv * gap : 0), front = i === 0; if (front && u > 0.96) { const w = (u - 0.96) / 0.28; mk(g, q, x - w * 760, 1000 - Math.abs(Math.sin(w * 6)) * 12, 0, 0); continue; }
    const fire = front && u > 0.14 && u < 0.26 ? 1 : 0, shrug = front && u > 0.46 && u < 0.94 ? 1 : 0; mk(g, q, x + fire * 16, 1000 + (i > 0 && adv > 0 && adv < 1 ? -Math.abs(Math.sin(adv * 6)) * 10 : 0), front ? 1 : 0, shrug, i > 0 && adv > 0 && adv < 1 ? Math.sin(adv * Math.PI) * 70 : 0); }
  const f = u > 0.14 && u < 0.24; for (const [a, b] of [[60, 1490], [180, 1490], [120, 1500]]) bar(g, [118, 1150], [a, b], 16, 12, BLACK); RIFLE(g, 128, 1144, f ? 1 : 0); if (f) flash(g, -170, 1142, 120, Math.PI, rnd(n));
};
const chestSmall = (g) => { fill(g, 'M-88 30L-296 84L-346 214L-300 460H300L346 214L296 84L88 30Z', RED); fill(g, 'M-262 74L-168 50L236 610V676H196Z', CREAM); fill(g, 'M-90 -34L-98 62L0 84L98 62L90 -34L0 -12Z', BLACK); fill(g, 'M-78 -60L-84 0H84L78 -60Z', GOLD); };
function mk(g, q, x, y, front, shrug, step = 0) { person(g, x, y - shrug * 6, 0.9, true, { ...q, step, shade: RED, nod: shrug ? 0.10 : 0, brow: shrug ? 1.4 : q.brow, mouth: shrug ? 'frown' : 'flat', lean: front && !shrug ? 0.03 : 0 }, () => {
    const c = q.coat, near = front && !shrug ? [214, 158] : shrug ? [150, 40] : q.prop === 'bag' ? [40, 470] : [96, 330], e = elbow([8, 92], near, 178, 172, front && !shrug ? 1 : shrug ? 1 : 1);
    bar(g, [8, 92], e.E, 84, 70, c === BLACK ? CREAM : BLACK, true); bar(g, e.E, e.W, 70, 50, c === BLACK ? CREAM : BLACK, true); bar(g, [8, 92], e.E, 74, 62, c, true); bar(g, e.E, e.W, 62, 44, c, true);
    if (q.prop === 'bag') { const [bx, by] = shrug || front ? [30, 380] : near; at(g, bx, by, 0, 1, () => { fill(g, 'M-70 60H70L82 240H-82Z', BLACK); line(g, 'M-34 62Q0 -16 34 62', 9, BLACK); fill(g, 'M10 60L34 -40L52 -36L40 60Z', CREAM); fill(g, 'M34 -40L16 -96L44 -70L60 -110L62 -66L86 -84L52 -36Z', BLACK); }); }
    if (q.prop === 'paper') { at(g, 30, 240, -0.12, 1, () => { rect(g, -90, -24, 190, 46, CREAM); for (let i = 0; i < 3; i++) rect(g, -78, -14 + i * 12, 160, 4, BLACK); }); }
    hand(g, shrug ? 'open' : 'fist', e.W[0], e.W[1], shrug ? -0.5 : front ? 0.1 : 1.3, 0.72, { skin: GOLD, light: CREAM, lw: 5 }); }); }

// ---------------------------------------------------------------- 8: his mom
const PAN = (g) => { rect(g, 20, -13, 150, 24, GOLD); rect(g, 150, -9, 40, 16, BLACK); disc(g, 272, 0, 92, BLACK); g.strokeStyle = CREAM; g.lineWidth = 7; g.beginPath(); g.arc(272, 0, 74, 2.4, 4.2); g.stroke(); };
const HISMOM = { face: 'old', hair: hair.quiff(BLACK, CREAM), coat: BLACK, edge: GOLD, legs: CREAM, shoe: BLACK, shade: RED, collar: CREAM };
const floor = (g, y) => { rect(g, -20, y, 1120, 500, GOLD); rect(g, -20, y, 1120, 14, BLACK); for (const [d, h] of [[60, 6], [140, 9], [250, 13]]) rect(g, -20, y + d, 1120, h, BLACK); };
const ladder = (g) => { for (const [a, b] of [[[114, 1250], [56, 1800]], [[284, 1250], [356, 1800]], [[146, 1250], [134, 1800]], [[260, 1250], [270, 1800]]]) bar(g, a, b, 22, 22, b[0] % 100 > 80 ? GOLD : RED); rect(g, 90, 1238, 220, 26, RED); for (let i = 0; i < 3; i++) rect(g, 104 - i * 16, 1366 + i * 130, 200 + i * 30, 20, RED); };
// he's walking towards us, being combed. It lands. He goes on walking, and she goes on combing
S2.pan = (g, t, o = {}) => {
  const T = twos(t), H = o.hit ?? 1.3, h = T - H, sh = h > 0 && h < 0.3 ? Math.sin(h * 90) * 14 * (1 - h / 0.3) : 0; rect(g, 0, 0, 1080, 1920, CREAM); g.save(); g.translate(sh * 0.5, sh); I.sunburst(g, 600, 800, 300, GOLD, { n: 22, w: 44, long: 3.4, short: 1.55 }); floor(g, 1560); g.restore();
  const gs = 0.92 + (T - 1.3) * 0.085, gx = 600, gy = 1010 - (gs - 0.92) * 157, cb = Math.sin(T * 13.5);
  general(g, gx, gy, gs, { walk: T * 2.2 + 0.14, arms: 'behind', legC: BLACK, head: { lid: 0.42, over: (gg) => lock(gg, h > 0.1 ? Math.min(1, (h - 0.1) / 0.12) : 0) } });
  barber(g, gx + 372 * gs, gy - 12, gs * 1.06, true, { H2: [262 + cb * 12, -310 + cb * 16], a2: -0.5, hold2: holdComb, bend: 1, la: 226, lb: 220, H: [10, 470], grip: 'fist', a: 1.45, legs: true, face: { lid: 0.62 } });
  // his mother, on a stepladder
  const px = 206, py = 930; at(g, 10, 0, 0, 1, () => ladder(g)); card(g, 214, 1396, "THE GENERAL'S", 'MOM');
  const po = h < -0.42 ? 0 : h < -0.08 ? 1 : 2, A = [[0.95, 96, 236], [-2.35, 16, -56], [-0.36, 84, -52]][po];
  const drawArm = (far) => { const S1 = [far ? 26 : 2, 88], W = [A[1] - (far ? 34 : 0) * Math.cos(A[0]), A[2] - (far ? 34 : 0) * Math.sin(A[0])], q = elbow(S1, W, 158, 152, 1); bar(g, S1, q.E, 76, 62, far ? GOLD : BLACK, true); bar(g, q.E, q.W, 58, 42, far ? GOLD : BLACK, true); hand(g, 'fist', q.W[0], q.W[1], A[0], 0.74, { skin: GOLD, light: CREAM, lw: 5 }); };
  const shook = h > 0 && h < 0.34 ? Math.sin(h * 120) * 0.05 : 0;
  person(g, px, py, 0.8, false, { ...HISMOM, lid: h > 0.2 ? 0.05 : 0.2, brow: po === 1 ? -0.9 : h > 0.2 ? 1.2 : 0.2, hem: 344, stand: false }, () => { for (const x of [-50, 14]) { rect(g, x, 338, 30, 34, CREAM); fill(g, `M${x - 6} 362H${x + 30}Q${x + 60} 366 ${x + 66} 386H${x - 6}Z`, BLACK); } drawArm(true); at(g, A[1], A[2], A[0] + shook, 0.94, () => PAN(g)); drawArm(false); });
  if (h >= 0 && h < 0.24) { const r = 90 + h * 700; for (let i = 0; i < 3; i++) { g.strokeStyle = RED; g.lineWidth = 14 * (1 - h / 0.26); g.beginPath(); g.arc(462, 800, r + i * 64, 2.3, 4.6); g.stroke(); } ticks(g, 474, 806, 70, 170, 12, 0.2, 14, BLACK); }
};
// 8b: one lock of hair
S2.curl = (g, t) => {
  const T = twos(t), s = 1.82, X = 500, Y = 1300, w = T * 2.2 + 0.2, bob = -Math.abs(Math.sin(w * Math.PI)) * 12 * s, up = I.smooth(clamp((T - 0.42) / 0.2)), out = I.smooth(clamp((T - 0.72) / 0.16)), inn = I.smooth(clamp((T - 0.1) / 0.2)); rect(g, 0, 0, 1080, 1920, CREAM); I.sunburst(g, 520, 860, 500, GOLD, { n: 24, w: 70, long: 2.6, short: 1.36 });
  general(g, X, Y, s, { legs: false, arms: 'behind', walk: w, head: { lid: 0.42, over: (gg) => lock(gg, T < 0.07 ? 1.12 : T < 0.14 ? 0.93 : 1 - up) } });
  // a hand we've seen before, and what it does all day
  const W = [lerp(lerp(1420, 890, inn), 1420, out), lerp(lerp(900, 808, inn) - up * 128, 640, out) + bob], q = elbow([1300, 1150], W, 330, 320, 1), u = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]); bar(g, q.E, q.W, 112, 76, GOLD, true); sleeve(g, [1300, 1150], q.E, 190, 158); at(g, q.E[0] + Math.cos(u) * 40, q.E[1] + Math.sin(u) * 40, u, 1, () => { rect(g, -30, -74, 60, 148, CREAM); rect(g, 28, -74, 10, 148, BLACK); });
  hand(g, 'hold', q.W[0], q.W[1], 0.06, [-1.5, 1.5], { skin: GOLD, light: CREAM, lw: 5, over: (gg) => { fill(gg, 'M36 -30H220V-2H36Z', BLACK); for (let i = 0; i < 11; i++) rect(gg, 90 + i * 11.4 - 2, -8, 10.4, 48, BLACK); holdComb(gg); } });
};
// 8c: he's gone. She still has the pan
S2.hurt = (g, t) => {
  const T = twos(t); rect(g, 0, 0, 1080, 1920, CREAM); floor(g, 1640); g.save(); g.translate(28, -112); g.scale(1.1, 1.1); at(g, 130, -112, 0, 1.18, () => ladder(g));
  person(g, 372, 846, 1.12, false, { ...HISMOM, legs: GOLD, shoe: BLACK, sit: true, arm: false, lid: I.blink(T, 0.5, 2.0), lookY: 0.7, brow: 1.3, mouth: 'frown', nod: 0.1 }, () => {
    const c = [330, 28]; for (const far of [1, 0]) { const W = [c[0] - 108 + far * 12, 268 - far * 62], q = elbow([far ? 34 : 4, 86], W, 170, 160, 1); bar(g, [far ? 34 : 4, 86], q.E, 78, 64, far ? GOLD : BLACK, true); bar(g, q.E, q.W, 60, 44, far ? GOLD : BLACK, true); if (far) at(g, c[0], c[1], 1.86, 1, () => { rect(g, 130, -15, 210, 30, GOLD); rect(g, 130, 4, 210, 11, BLACK); disc(g, 0, 0, 152, BLACK); g.strokeStyle = GOLD; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 136, 0, 7); g.stroke(); at(g, 0, 0, -1.86, 1, () => dent(g, 0.5, CREAM, 6)); }); hand(g, 'fist', q.W[0], q.W[1], -0.1, 0.8, { skin: GOLD, light: CREAM, lw: 5 }); }
  }); g.restore();
};

// ---------------------------------------------------------------- 9a: the class photo
const braid = (len = 0) => (g) => { hair.short(BLACK)(g); fill(g, `M-70 -140Q-124 -90 -104 -20L-120 ${40 + len}L-84 ${62 + len}L-68 -10Q-66 -80 -50 -110Z`, BLACK); poly(g, [[-124, 20 + len], [-78, 28 + len], [-82, 46 + len], [-126, 38 + len]], RED); cut(g, [50, -232, 0, -246, -52, -200], 6, CREAM); };
S2.photo = (g, t) => {
  const T = twos(t); rect(g, 0, 0, 1080, 1920, RED); at(g, 515, 900, -0.03, 1, () => { rect(g, -432, -590, 890, 1210, BLACK); rect(g, -450, -610, 890, 1210, CREAM); g.save(); g.beginPath(); g.rect(-412, -572, 814, 1060); g.clip(); rect(g, -412, -572, 814, 1060, GOLD); for (let i = 0; i < 9; i++) rect(g, -412 + i * 96, -572, 6, 1060, BLACK);
    const H = [hair.pigtail(CREAM, RED), hair.bowl(BLACK), hair.curls(RED, CREAM), hair.short(CREAM), hair.pigtail(BLACK, CREAM), hair.bowl(CREAM), hair.short(BLACK), hair.curls(BLACK, CREAM)], C = [BLACK, CREAM, RED];
    const kid = (x, y, i, flip) => person(g, x, y, 0.6, flip, { face: 'kid', hair: H[i % 8], coat: C[i % 3], edge: C[(i + 1) % 3], w: 0.8, hem: 700, stand: false, collar: i % 2 ? CREAM : null, lid: i % 5 === 3 ? 1 : 0, brow: null, mouth: ['smile', 'flat', 'open', 'smile'][i % 4], shade: null });
    for (const [x, i, f] of [[-300, 2, 0], [-110, 5, 1], [90, 1, 0], [290, 3, 1]]) kid(x, -240, i, f);
    kid(-330, 60, 4, 0); kid(300, 60, 0, 1);
    // him, and somebody looking at him
    at(g, 80, 76, 0, 0.62, () => { fill(g, 'M-88 30L-190 70Q-230 90 -232 160L-226 700H226L232 160Q230 90 190 70L88 30Z', RED); fill(g, 'M226 700L232 160Q230 90 190 70L150 54L170 700Z', BLACK); fill(g, 'M-78 -60L-84 40H84L78 -60Z', GOLD); fill(g, 'M-86 -10L-150 60L-20 96L0 40L20 96L150 60L86 -10L0 34Z', CREAM); head(g, { lid: 0.42 }); });
    person(g, -140, 76, 0.6, false, { face: 'kid', hair: braid(), coat: BLACK, edge: CREAM, w: 0.8, hem: 700, stand: false, collar: CREAM, lid: 0, brow: null, mouth: 'smile', shade: null, look: 0.6 });
    for (const [x, i, f] of [[-290, 6, 1], [-95, 7, 0], [110, 8, 1], [300, 11, 0]]) kid(x, 390, i, f); g.restore();
    // somebody's red pencil
    const k = clamp((t - 0.40) / 0.24); if (k > 0) { g.save(); const L = 1500; g.setLineDash([L]); g.lineDashOffset = L * (1 - k); for (const [w, c] of [[30, CREAM], [18, RED]]) line(g, 'M-60 -118C-150 -150 -246 -110 -262 -14C-272 78 -204 128 -128 122C-40 112 10 48 -4 -36C-16 -110 -96 -148 -178 -124', w, c, 'round', 'round'); g.restore(); }
  });
};

// ---------------------------------------------------------------- 9: second grade. He had the hair already
S2.grade = (g, t) => {
  const T = twos(t); rect(g, 0, 0, 1080, 1920, CREAM); rect(g, 60, 270, 960, 560, GOLD); rect(g, 84, 294, 912, 512, BLACK); at(g, 400, 556, -0.02, 1, () => dent(g, 0.84, CREAM, 9)); word(g, '2B', 726, 352, 120, CREAM); line(g, 'M722 494H868', 7, CREAM); rect(g, 60, 826, 960, 22, RED);
  rect(g, 0, 1480, 1080, 440, GOLD); for (let i = 0; i < 6; i++) rect(g, 0, 1480 + i * 78, 1080, 8, RED);
  // him, at seven
  at(g, 720, 1072, 0, 0.62, () => { fill(g, 'M-88 30L-190 70Q-230 90 -232 160L-226 420H226L232 160Q230 90 190 70L88 30Z', RED); fill(g, 'M226 420L232 160Q230 90 190 70L150 54L170 420Z', BLACK); for (let i = 0; i < 3; i++) disc(g, 0, 130 + i * 90, 13, GOLD); fill(g, 'M-78 -60L-84 40H84L78 -60Z', GOLD); fill(g, 'M-86 -10L-150 60L-20 96L0 40L20 96L150 60L86 -10L0 34Z', CREAM); line(g, 'M-86 -10L-150 60L-20 96L0 40L20 96L150 60L86 -10', 6, GOLD); head(g, { lid: I.blink(T, 0.42, 1.1) }); });
  // Rosa, looking at him. He's looking at us
  const give = I.smooth(clamp((T - 0.86) / 0.3));
  person(g, 300, 1100, 0.62, false, { face: 'kid', hair: braid(), coat: BLACK, edge: CREAM, w: 0.86, hem: 420, stand: false, collar: CREAM, lid: 0, brow: null, mouth: 'smile', shade: null, look: 0.6 }, () => { const W = [lerp(150, 330, give), 268], q = elbow([6, 90], W, 176, 170, 1); bar(g, [6, 90], q.E, 70, 58, CREAM, true); bar(g, [6, 90], q.E, 62, 50, BLACK, true); bar(g, q.E, q.W, 56, 40, CREAM, true); bar(g, q.E, q.W, 48, 34, BLACK, true); hand(g, 'open', q.W[0], q.W[1], 0.1, 0.62, { skin: GOLD, light: CREAM, lw: 6 }); });
  // four feet that don't reach the floor
  for (const [x, c, sh] of [[250, CREAM, RED], [312, CREAM, RED], [694, GOLD, BLACK], [752, GOLD, BLACK]]) { bar(g, [x, 1480], [x + 4, 1660], 34, 28, c); fill(g, `M${x - 14} 1648H${x + 20}Q${x + 52} 1656 ${x + 58} 1682H${x - 14}Z`, sh); }
  // the desks, one long top, and an apple that nobody's looking at
  for (const [x, n] of [[84, WHO], [560, 'HIM']]) { rect(g, x, 1322, 430, 34, BLACK); rect(g, x + 22, 1356, 386, 150, RED); for (const u of [x + 30, x + 372]) rect(g, u, 1506, 28, 330, BLACK); rect(g, x + 108, 1384, 214, 84, CREAM); word(g, n, x + 215, 1400, 54, BLACK, { align: 'c' }); }
  for (const k of [-1, 1]) at(g, 720 + k * 104, 1312, 0, [k * 0.7, 0.7], () => { fill(g, 'M-50 -40H32Q48 -18 50 22Q50 34 38 34H-40Q-58 30 -58 6Z', GOLD); for (const x0 of [-30, -6, 18]) rect(g, x0, 0, 5, 34, BLACK); fill(g, 'M-60 -60H42V-34H-60Z', CREAM); });
  at(g, lerp(430, 572, give), 1322, 0, 1, () => { fill(g, 'M0 -62Q-44 -76 -48 -34Q-46 4 -14 4Q0 -2 14 4Q46 4 48 -34Q44 -76 0 -62Z', RED); fill(g, 'M20 -68Q44 -66 48 -34Q46 4 14 4Q34 -22 20 -68Z', BLACK); line(g, 'M0 -60Q4 -78 14 -86', 7, BLACK, 'round'); fill(g, 'M10 -78Q30 -100 46 -82Q28 -68 10 -78Z', GOLD); });
};

// ---------------------------------------------------------------- 10: two days on a bus
// an axe: the handle runs along +x, the head's at the far end with its edge towards +y
const HEAD = 'M182 -36H270L276 34Q284 104 322 158Q230 214 136 158Q170 104 176 34Z', EDGE = 'M136 158Q230 214 322 158L308 134Q228 178 151 134Z';
const axeHead = (g) => { fill(g, HEAD, BLACK); fill(g, EDGE, CREAM); fill(g, 'M192 -22H260V-10H192Z', GOLD); };
export const AXE = (g, tail = -210) => { rect(g, tail, -15, 250 - tail, 30, BLACK); rect(g, tail, -8, 250 - tail, 6, GOLD); axeHead(g); line(g, EDGE, 5, BLACK, 'butt', 'round'); };
export const ROSA = { face: 'woman', hair: braid(70), coat: BLACK, edge: CREAM, shade: RED, legs: CREAM, shoe: BLACK, collar: null };
S2.bus = (g, t) => {
  const T = twos(t), b = Math.abs(Math.sin(T * 9)) > 0.93 ? -12 : Math.sin(T * 23) * 2.5; rect(g, 0, 0, 1080, 1920, RED); g.save(); g.translate(0, b);
  // windows, and the country going by
  for (let i = 0; i < 3; i++) { const x = -110 + i * 440; rect(g, x, 470, 390, 420, BLACK); g.save(); g.beginPath(); g.rect(x + 16, 486, 358, 388); g.clip(); rect(g, x, 400, 390, 490, CREAM); if (i === 2) disc(g, x + 108, 590, 40, GOLD); rect(g, x, 818, 390, 80, GOLD); for (let j = 0; j < 9; j++) { const hx = ((j * 210 - T * 900) % 1890 + 1890) % 1890 - 380, r = 46 + (j * 7 % 5) * 9; rect(g, hx - 7, 790, 14, 60, BLACK); disc(g, hx, 790 - r * 0.7, r, j % 3 ? BLACK : RED); } g.restore(); }
  rect(g, -40, 386, 1160, 22, GOLD); for (let i = 0; i < 5; i++) { const x = 90 + i * 236; line(g, `M${x} 408V${456}`, 12, BLACK); g.strokeStyle = GOLD; g.lineWidth = 14; g.beginPath(); g.ellipse(x, 486, 30, 32, Math.sin(T * 6 + i) * 0.1, 0, 7); g.stroke(); }
  
  rect(g, -40, 1560, 1160, 500, BLACK); rect(g, -40, -40, 1160, 426, BLACK); word(g, WHO + '. DAY 2.', 515, 284, 90, CREAM, { align: 'c' }); 
  const seat = (x) => { fill(g, `M${x - 176} 900Q${x - 176} 860 ${x - 130} 860Q${x - 92} 864 ${x - 88} 910L${x - 60} 1330H${x + 206}Q${x + 236} 1336 ${x + 236} 1370V1430H${x - 150}Z`, GOLD); rect(g, x - 130, 1430, 330, 26, BLACK); for (const u of [x - 100, x + 160]) rect(g, u, 1456, 26, 110, BLACK); };
  const S = [[-140, null], [300, null], [740, { face: 'broad', hair: hair.short(BLACK), coat: CREAM, edge: GOLD }, -0.5], [1160, { face: 'egg', hair: hair.side(BLACK), coat: BLACK, edge: CREAM }, 0.4]];
  for (const [x, q, tilt] of S) { seat(x); if (q) { const br = Math.sin(T * 2.4 + x) * 0.03; person(g, x, 1000, 1, false, { sit: true, ...q, shade: RED, lid: 1, brow: 0.3, mouth: 'open', nod: tilt + br, legs: BLACK, shoe: BLACK }); } }
  person(g, 300, 1000, 1, false, { sit: true, ...ROSA, shoe: RED, lid: 0.08, brow: -0.5, mouth: 'flat', arm: false }); at(g, 478, 880, -Math.PI / 2 + 0.03, 1.2, () => AXE(g, -590)); for (const [w, a] of [[[158, 226], -0.1], [[160, 128], -0.1]]) at(g, 300, 1000, 0, 1, () => { const q = elbow([4, 84], w, 150, 146, 1); bar(g, [4, 84], q.E, 82, 70, CREAM, true); bar(g, [4, 84], q.E, 74, 62, BLACK, true); bar(g, q.E, q.W, 68, 50, CREAM, true); bar(g, q.E, q.W, 60, 44, BLACK, true); hand(g, 'fist', q.W[0], q.W[1], a, 0.8, { skin: GOLD, light: CREAM, lw: 5 }); });
  g.restore();

};

// ---------------------------------------------------------------- 11: and an autograph
// what's left of it: it hangs like a flower nobody's watered. k: how far it's drooped
const bentAxe = (g, k) => { const e = lerp(0, 1.5, k), x = lerp(250, 212, k), y = lerp(0, 96, k); rect(g, -210, -15, 306, 30, BLACK); rect(g, -210, -8, 306, 6, GOLD); line(g, `M94 0Q${lerp(180, 206, k)} ${lerp(0, -4, k)} ${x} ${y}`, 30, BLACK, 'round'); line(g, `M94 -5Q${lerp(180, 206, k)} ${lerp(-5, -9, k)} ${x} ${y}`, 6, GOLD); at(g, x, y, e, 1, () => { g.translate(-196, 0); axeHead(g); line(g, EDGE, 5, BLACK, 'butt', 'round'); }); };
S2.axe = (g, t) => {
  const T = twos(t), H = 0.42, h = T - H; rect(g, 0, 0, 1080, 1920, CREAM); I.sunburst(g, 640, 800, 290, GOLD, { n: 22, w: 42, long: 3.6, short: 1.55 }); floor(g, 1520);
  // he's walking towards us. It lands, and he goes on, and past
  const go = clamp((t - H) / 0.92), k3 = go * go * go, pre = Math.min(0, t - H), gx = lerp(620, 1580, k3), gs = lerp(0.86, 1.6, k3 * 0.9 + go * 0.1) + pre * 0.09, gy = lerp(1016, 900, k3) - pre * 14;
  if (go < 1) { const cb = Math.sin(T * 13.5); general(g, gx, gy, gs, { walk: T * 2.2 + 0.3, arms: 'behind', legC: BLACK, head: { lid: 0.42 } }); barber(g, gx + 372 * gs, gy - 12, gs * 1.06, true, { H2: [262 + cb * 12, -310 + cb * 16], a2: -0.5, hold2: holdComb, bend: 1, la: 226, lb: 220, H: [10, 470], grip: 'fist', a: 1.45, face: { lid: 0.66 } }); }
  // Rosa, and what's left of the axe
  const po = h < -0.05 ? 0 : 1, W = [[40, -168], [78, 44]][po], a = [-1.95, 0.0][po], jar = h > 0 && h < 0.4 ? Math.sin(h * 100) * 0.05 * (1 - h / 0.4) : 0, wob = h > 0 ? 1 + Math.sin(h * 26) * 0.12 * Math.exp(-h * 4) : 1;
  person(g, 168, 960, 1.02, false, { ...ROSA, hem: 640, lean: po ? 0.05 : -0.06, lid: 0.02, brow: h > 0.5 ? 0.9 : -0.7, mouth: h > 0.5 ? 'flat' : 'open' }, () => { const ax = () => at(g, W[0] + Math.cos(a) * 40, W[1] + Math.sin(a) * 40, a + jar, 1.0, () => { g.translate(120, 0); po ? bentAxe(g, clamp(h / 0.1) * wob) : AXE(g); }); const arm = (S, V, far) => { const q = elbow(S, V, 178, 172, 1); bar(g, S, q.E, 86, 74, CREAM, true); bar(g, q.E, q.W, 72, 54, CREAM, true); bar(g, S, q.E, 78, 66, BLACK, true); bar(g, q.E, q.W, 64, 46, BLACK, true); hand(g, 'fist', q.W[0], q.W[1], a, 0.8, { skin: GOLD, light: CREAM, lw: 5 }); }; arm([30, 86], [W[0] + Math.cos(a) * 90, W[1] + Math.sin(a) * 90], true); ax(); arm([4, 90], W, false); });
  if (h >= 0 && h < 0.18) ticks(g, 392, 1050, 60, 230, 14, 0.1, 18, RED);
};
// To Rosa, and his name, which is mostly a wave
const WAVE = 'M-116 92Q-104 20 -76 38Q-62 54 -84 96Q-50 40 -26 48Q-12 62 -30 94Q0 46 26 60Q38 78 22 98Q60 50 80 66Q94 84 76 100Q130 84 196 34', TO = ['M-160 -62H-100', 'M-130 -62V2', 'M-66 -20A17 20 0 1 1 -100 -20A17 20 0 1 1 -66 -20'];
const NAMES = { ROSA: ['M-30 2V-62H0A18 17 0 0 1 0 -28H-30M-6 -28L26 2', 'M74 -20A17 20 0 1 1 40 -20A17 20 0 1 1 74 -20', 'M122 -36Q102 -50 96 -34Q96 -22 110 -18Q126 -12 118 0Q104 10 90 -4', 'M176 -20A17 20 0 1 1 142 -20A17 20 0 1 1 176 -20M178 -40V4'],
  BRENDA: ['M-30 2V-62H-6A15 15 0 0 1 -6 -32H-30M-6 -32A17 17 0 0 1 -6 2H-30', 'M22 2V-38M22 -20Q30 -39 45 -35', 'M55 -17H86Q86 -39 71 -39Q55 -39 55 -18Q55 3 73 3Q82 3 88 -5', 'M102 2V-38M102 -20Q110 -39 124 -38Q136 -36 136 -20V2', 'M183 -19A17 20 0 1 1 149 -19A17 20 0 1 1 183 -19M184 -66V2', 'M232 -19A17 20 0 1 1 198 -19A17 20 0 1 1 232 -19M234 -38V3'] };
const SIGN = [...TO, ...NAMES[WHO], WAVE], SX = WHO === 'ROSA' ? [-8, 0.84] : [-34, 0.78];
S2.sign = (g, t) => {
  const T = twos(t); rect(g, 0, 0, 1080, 1920, RED); rect(g, 0, 1520, 1080, 400, CREAM); rect(g, 0, 1520, 1080, 16, BLACK);
  // Rosa, holding it. She's looking at it
  person(g, 208, 900, 1.5, false, { ...ROSA, hem: 720, stand: false, lid: 0.5, lookY: 0.8, brow: 1.1, mouth: 'flat', nod: 0.12 });
  const k = clamp((t - 0.24) / 0.86), wr = k > 0 && k < 1, inn = I.smooth(clamp(t / 0.2)), done = I.smooth(clamp((T - 1.14) / 0.2)), N = SIGN.length;
  // the blade, flat towards us, with a dent in it the size of a shoulder
  const BX = 618, BY = 1000; at(g, BX, BY, 0, 1.2, () => { rect(g, -350, -18, 470, 36, BLACK); rect(g, -350, -9, 470, 7, GOLD); const B = 'M-74 -52H74L80 40C96 120 160 190 268 240Q262 300 226 330Q190 340 160 372Q110 330 58 330Q14 334 -14 372Q-140 378 -236 322Q-262 290 -268 240C-160 190 -96 120 -80 40Z'; fill(g, B, BLACK); clip(g, B, () => line(g, 'M268 240Q262 300 226 330Q190 340 160 372Q110 330 58 330Q14 334 -14 372Q-140 378 -236 322Q-262 290 -268 240', 46, CREAM, 'butt', 'round')); rect(g, -54, -36, 108, 14, GOLD);
    at(g, SX[0], 186, 0, SX[1], () => SIGN.forEach((d, i) => { const L = i === N - 1 ? 900 : 260, z = i === N - 1 ? clamp((k * (N + 2) - i) / 3) : clamp(k * (N + 2) - i); if (z > 0) { g.setLineDash([L]); g.lineDashOffset = L * (1 - z); line(g, d, 13, CREAM, 'round', 'round'); g.setLineDash([]); } })); });
  for (const [x, y, a] of [[214, 1006, 0], [350, 998, -0.04]]) { bar(g, [x === 214 ? 150 : 236, 1050], [x, y], 90, 70, CREAM, true); bar(g, [x === 214 ? 150 : 236, 1050], [x, y], 78, 60, BLACK, true); hand(g, 'fist', x, y, a, 1.12, { skin: GOLD, light: CREAM, lw: 5 }); }
  // a small man in a small hat, with a very good pen. He signs it, and takes his hand away, and we can read it
  const u = clamp(k * (N + 2) / (N - 1)), v = clamp((k * (N + 2) - (N - 1)) / 3), qx = u < 1 ? lerp(-150, WHO === 'ROSA' ? 180 : 236, u) : lerp(-110, 196, v), qy = u < 1 ? -24 : 74, px = lerp(BX + (SX[0] + qx * SX[1]) * 1.2, 990, done) + (wr ? Math.sin(T * 30) * 8 : 0), py = lerp(BY + (186 + qy * SX[1]) * 1.2 - 20, 1400, done) + (wr ? Math.sin(T * 37) * 20 : 0), bx = lerp(1340, 1044, inn);
  person(g, bx, 1090, 1.12, true, { face: 'old', hair: (gg) => { hair.side(CREAM)(gg); fill(gg, 'M88 -196H-84L-80 -262Q0 -290 76 -262Z', BLACK); rect(gg, -82, -214, 166, 18, GOLD); fill(gg, 'M84 -200L130 -186L84 -184Z', GOLD); comb(gg, 24, -240, 50, GOLD, { n: 6, h: 0.6 }); }, coat: BLACK, edge: GOLD, stand: false, hem: 780, collar: CREAM, lid: 0.55, brow: 0.5, nod: 0.14 - done * 0.1, mouth: done > 0.5 ? 'smile' : 'flat' }, () => { const V = [(bx - px) / 1.12 - 128, (py - 1090) / 1.12 - 6], q = elbow([6, 92], V, 190, 184, 1); bar(g, [6, 92], q.E, 88, 74, GOLD, true); bar(g, q.E, q.W, 74, 54, GOLD, true); bar(g, [6, 92], q.E, 78, 64, BLACK, true); bar(g, q.E, q.W, 64, 46, BLACK, true); hand(g, 'hold', q.W[0], q.W[1], 0.42, 0.9, { skin: CREAM, lw: 5, over: () => { poly(g, [[-10, -30], [118, -25], [150, -14], [118, -7], [-10, -8]], GOLD); rect(g, 30, -28, 14, 21, RED); } }); });
};
