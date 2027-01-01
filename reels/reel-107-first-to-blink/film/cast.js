// cast.js: everything of them below the chin, and the things they hold.
import { C, ink, thru as T, oval, box, poly, draw, stroke, flat, at, lerp, clamp, rnd, limb, tube, within, family, pen, both, seg, TAU } from './line.js';
import { face } from './him.js'; import * as N from './nurses.js'; import { hand } from './hands.js'; import { word, wide } from './letters.js';
const F = 3.2, NAIL = ink('#e2ab8c'), STEEL = ink('#c3cdd4'), STEEL2 = ink('#93a1ab'), RUB = ink('#33363d');

// ---------------------------------------------------------------- him, below the face (his face space)
const WOOL = ink('#43283a'), YARN = [ink('#94405a'), ink('#cf9a3c'), ink('#4c8583'), ink('#c06a4a'), ink('#7f8a45')], PALE = ink('#e9ddc2');
// crochet: pale squares with a coloured heart, on dark wool. The rows follow his shoulder and hang from it. side: -1 or 1
function crochet(g, S, side, id) {
  draw(g, S, WOOL); within(g, S, () => {
    const top = T([[side * -60, 372], [side * 110, 388], [side * 224, 416], [side * 330, 506], [side * 404, 700], [side * 420, 900]])[0].p, L = [0]; for (let i = 1; i < top.length; i++) L.push(L[i - 1] + Math.hypot(top[i][0] - top[i - 1][0], top[i][1] - top[i - 1][1]));
    const on = (u) => { let i = 1; while (i < L.length - 1 && L[i] < u) i++; const k = (u - L[i - 1]) / (L[i] - L[i - 1] || 1); return [lerp(top[i - 1][0], top[i][0], k), lerp(top[i - 1][1], top[i][1], k)]; }, P = (u, v) => { const [x, y] = on(u), o = clamp(u / 620); return [x + side * v * 0.16 * o - side * v * 0.34 * clamp((u - 340) / 300), y + v * (1 - 0.12 * o)]; }, s = 86;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const q = (a, b) => P((i + a) * s, (j + b) * s + 6), quad = (m) => poly([q(m, m), q(1 - m, m), q(1 - m, 1 - m), q(m, 1 - m)]); draw(g, quad(0.1), PALE, { w: F, line: C.INK }); draw(g, quad(0.27), YARN[Math.floor(rnd(id + i * 5.1 + j * 9.7) * 4.99)], { w: 2.6 }); flat(g, quad(0.42), PALE); }
  }); stroke(g, S, 6);
}
// the back of the blanket
export function crochetBack(g) { const S = T([[-110, 392, 1], [-220, 424], [-322, 508], [-384, 690], [-404, 1000, 1], [404, 1000, 1], [384, 690], [322, 508], [220, 424], [110, 390, 1], [0, 420]], true); crochet(g, T([[6, 418, 1], [-110, 392, 1], [-220, 424], [-322, 508], [-384, 690], [-404, 1000, 1], [6, 1000, 1]], true), -1, 41); crochet(g, T([[0, 418, 1], [110, 390, 1], [220, 424], [322, 508], [384, 690], [404, 1000, 1], [0, 1000, 1]], true), 1, 77); stroke(g, S, 6); }
// the chair: it's bigger than he is
export function chair(g) { for (const x of [-196, -118, 118, 196]) draw(g, box(x - 11, 250, 22, 400), C.WOOD); draw(g, T([[-250, 196, 1], [-120, 182], [0, 178], [120, 182], [250, 196, 1], [254, 262, 1], [0, 244], [-254, 262, 1]], true), C.WOOD); stroke(g, T([[-232, 214], [0, 196], [232, 214]]), F, C.WOOD2); for (const s of [-1, 1]) { draw(g, box(s * 240 - 16, 170, 32, 700), C.WOOD); draw(g, oval(s * 240, 164, 20), C.WOOD); } }
// o: tuck 0 (hanging open) .. 1 (up under his chin), snow
export function body(g, o = {}) {
  const k = o.tuck ?? 0;
  if (!o.nochair) chair(g);
  // neck, shirt, tie, cardigan
  draw(g, T([[-78, 290, 1], [-74, 370], [-84, 450, 1], [84, 450, 1], [74, 370], [78, 290, 1]], true), C.HIM); for (const s of [-1, 1]) { stroke(g, T([[s * 30, 340], [s * 22, 388], [s * 12, 424]])); stroke(g, T([[s * 54, 336], [s * 48, 380], [s * 38, 420]]), F); } stroke(g, T([[-10, 356], [0, 366], [12, 356]]), F); stroke(g, T([[-30, 398], [0, 406], [32, 398]]), F);
  if (!o.up) draw(g, box(-270, 860, 540, 300), C.DARK); draw(g, T([[-92, 396, 1], [-190, 430], [-262, 500], [-296, 640], [-300, 900, 1], [300, 900, 1], [296, 640], [262, 500], [190, 430], [92, 396, 1]], true), C.PLUM);
  draw(g, T([[-88, 388, 1], [-60, 470], [0, 640, 1], [60, 470], [88, 388, 1], [40, 420], [0, 430], [-40, 420]], true), C.WHITE);
  { const TIE = T([[-20, 434, 1], [20, 434, 1], [14, 470, 1], [30, 620], [0, 660, 1], [-30, 620], [-14, 470, 1]], true); flat(g, TIE, ink('#c98b2f')); within(g, TIE, () => { for (let i = 0; i < 6; i++) stroke(g, seg(-40, 496 + i * 24, 40, 484 + i * 24), 2.6); }); stroke(g, TIE); }
  draw(g, T([[-20, 434, 1], [20, 434, 1], [15, 470, 1], [-15, 470, 1]], true), ink('#c98b2f'));
  for (const s of [-1, 1]) { if (k < 0.6) draw(g, T([[s * 92, 372, 1], [s * 108, 402], [s * 56, 476, 1], [s * 10, 436, 1], [s * 44, 424]], true), C.WHITE); draw(g, T([[s * 92, 396, 1], [s * 116, 402, 1], [s * 82, 520], [s * 22, 690, 1], [0, 660, 1], [s * 60, 510]], true), C.PLUM); for (let i = 0; i < 7; i++) { const u = i / 6, x = lerp(104, 14, u * u * 0.3 + u * 0.7), y = lerp(412, 672, u); stroke(g, seg(s * (x - 14), y + 2, s * (x + 8), y - 6), 2.6); } }
  stroke(g, T([[0, 690], [2, 900]])); for (let i = 0; i < 2; i++) { draw(g, oval(16, 724 + i * 84, 13), ink('#d8b98a')); flat(g, oval(12, 724 + i * 84, 2.2), C.INK); flat(g, oval(20, 724 + i * 84, 2.2), C.INK); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) stroke(g, T([[s * (128 + i * 18), 436 + i * i * 1.4], [s * (134 + i * 18), 600], [s * (130 + i * 19), 900]]), 2.2, C.PLUM2);
  // the blanket. Loose: two sides hanging. Tucked: one side over the other, up to his chin
  const inX = lerp(150, -36, k), inY = lerp(470, 452, k);
  crochet(g, T([[-110, lerp(398, 384, k), 1], [-220, 420], [-322, 508], [-384, 690], [-404, 940, 1], [lerp(-130, 120, k), 940, 1], [lerp(-176, 96, k), 660], [lerp(-150, 30, k), inY], [lerp(-118, -30, k), lerp(410, 412, k), 1]], true), -1, 3);
  crochet(g, T([[110, lerp(398, 382, k), 1], [220, 420], [322, 508], [384, 690], [404, 940, 1], [lerp(130, -110, k), 940, 1], [lerp(176, -70, k), 660], [inX * 1, inY], [lerp(118, 34, k), lerp(410, 404, k), 1]], true), 1, 91);
  if (k > 0.6) { stroke(g, T([[36, 408], [-10, 430], [-36, 452]])); stroke(g, T([[60, 470], [20, 500], [-20, 560]]), F); }
  for (const s of [-1, 1]) { stroke(g, T([[s * 196, 440], [s * 232, 520], [s * 226, 640], [s * 244, 760]]), 5); stroke(g, T([[s * 296, 520], [s * 306, 600], [s * 300, 700]]), 5); stroke(g, T([[s * 130, 430], [s * 150, 500], [s * 146, 560]]), 4); }
}
// one hair, and the wind
export const hair = (g, t, o = {}) => { const a = Math.sin(t * 5.1) * 0.22 + Math.sin(t * 2.3 + 1) * 0.2 + (o.lean ?? 0.25); stroke(g, T([[8, -249], [10 + a * 10, -292], [14 + a * 46, -328], [18 + a * 104, -342 + Math.abs(a) * 26]]), 4.4, C.INK); stroke(g, T([[-4, -249], [-4 + a * 8, -278], [-4 + a * 30, -298]]), 3.4, C.INK); };
// all of him, as he always sits. The face goes down last, and nothing about it depends on anything
export function him(g, o = {}) { body(g, o); if (!o.nohair) hair(g, o.t ?? 0, { lean: o.wind ?? 0.25 }); face(g); }

// ---------------------------------------------------------------- her, below the face (her face space). Arms are given by their joints
// arm: { S, E, W (shoulder, elbow, wrist), hand: { kind, a, flip, s, ... }, front }
export function arm(g, A, c, skin, o = {}) { // half: 'up' (shoulder to elbow), 'down' (elbow to hand), or both
  const { S, E, W: P } = A, mx = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], k = A.k ?? 1, half = o.half, w = (L) => L.map((v) => v * k), i0 = mx(S, [0, S[1] + 30], 0.3);
  if (half !== 'down') {
    if (A.long) limb(g, [i0, [S[0], S[1] + 30], mx(S, E, 0.5), E], w([92, 104, 110, 100]), c);
    else { limb(g, [mx(S, E, 0.36), mx(S, E, 0.68), E], w([80, 76, 67]), skin); limb(g, [[S[0] * 0.72, S[1] + 26], [S[0] * 0.9, S[1] + 34], [lerp(S[0], E[0], 0.22), S[1] + 92], mx(S, E, 0.6)], w([88, 98, 112, 122]), c, { tip: 'flat' }); }
    if (half !== 'up') flat(g, oval(S[0] - Math.sign(S[0]) * 32, S[1] + 8, 52, 54), c);
  }
  if (half === 'up') return;
  if (A.long) { limb(g, [E, mx(E, P, 0.5), mx(E, P, 0.95)], w([100, 88, 74]), c, { tip: 'flat' }); flat(g, oval(E[0], E[1], 48 * k), c); const q = mx(E, P, 0.34), r = mx(S, E, 0.86); stroke(g, T([[r[0] + 4, r[1]], E, q].map(([x, y]) => [x - Math.sign(S[0]) * 16, y - 6])), F); }
  else { limb(g, [E, mx(E, P, 0.5), P], w([67, 60, 53]), skin, { tip: 'none' }); flat(g, oval(E[0], E[1], 31.5 * k), skin); if (A.strap) { const a = Math.atan2(E[1] - P[1], E[0] - P[0]); at(g, P[0] + Math.cos(a) * 30, P[1] + Math.sin(a) * 30, a, 1, () => draw(g, T([[-9, -29, 1], [9, -30, 1], [9, 30, 1], [-9, 29, 1]], true), ink('#3b3f47'), { w: F })); } }
  if (A.hand) { const h = A.hand; hand(g, h.kind, P[0], P[1], h.a ?? Math.atan2(P[1] - E[1], P[0] - E[0]), h.s ?? 1, { skin, nail: h.nail === undefined ? NAIL : h.nail, flip: h.flip, over: h.over, bend: h.bend }); }
}
export function scrubs(g, c, c2, skin, o = {}) {
  if (!o.nolegs) for (const q of [-1, 1]) { draw(g, T([[q * 6, 860, 1], [q * 10, 1300], [q * 22, 1960, 1], [q * 178, 1960, 1], [q * 190, 1300], [q * 198, 860, 1]], true), c2); stroke(g, T([[q * 108, 940], [q * 100, 1300], [q * 104, 1800]]), F); }
  draw(g, T([[-46, 176, 1], [-44, 230], [-62, 274, 1], [62, 274, 1], [44, 230], [46, 176, 1]], true), skin); stroke(g, T([[-26, 226], [-14, 262]]), F); stroke(g, T([[28, 226], [16, 262]]), F);
  draw(g, T([[-58, 246, 1], [-130, 272], [-196, 306], [-226, 380], [-206, 540], [-212, 900, 1], [212, 900, 1], [206, 540], [226, 380], [196, 306], [130, 272], [58, 246, 1], [0, 380, 1]], true), c);
  draw(g, T([[-58, 246, 1], [0, 380, 1], [58, 246, 1], [76, 254, 1], [0, 412, 1], [-76, 254, 1]], true), c2, { w: F }); flat(g, T([[-50, 256, 1], [0, 372, 1], [50, 256, 1]], true), skin); stroke(g, T([[-56, 250, 1], [0, 378, 1], [56, 250, 1]])); stroke(g, T([[-20, 290], [0, 300], [20, 290]]), F);
  draw(g, box(34, 470, 104, 110), c); stroke(g, seg(34, 490, 138, 490), F); draw(g, box(58, 444, 12, 60), C.WHITE, { w: F }); draw(g, box(80, 450, 12, 54), C.YELLOW, { w: F });
  stroke(g, T([[-120, 430], [-104, 540], [-110, 680]]), F); stroke(g, T([[150, 640], [138, 780], [146, 880]]), F); stroke(g, T([[-60, 760], [-52, 830], [-58, 896]]), F);
}
export function parka(g, c, o = {}) { for (const s of [-1, 1]) { draw(g, T([[s * 64, 226, 1], [s * 140, 262], [s * 214, 306], [s * 250, 400], [s * 244, 980, 1], [s * 76, 980, 1], [s * 70, 560], [s * 84, 340, 1]], true), c); for (let i = 0; i < 5; i++) stroke(g, T([[s * 84, 400 + i * 120], [s * 160, 420 + i * 120], [s * 240, 402 + i * 120]]), F); } draw(g, T([[-96, 214, 1], [-120, 250], [-104, 300], [-60, 330, 1], [-44, 262, 1], [44, 262, 1], [60, 330, 1], [104, 300], [120, 250], [96, 214, 1], [0, 250]], true), C.WHITE); for (let i = 0; i < 9; i++) { const s = i < 5 ? -1 : 1, k = i < 5 ? i : i - 5; stroke(g, T([[s * (106 - k * 10), 240 + k * 18], [s * (92 - k * 9), 250 + k * 17]]), F); } }
// round her neck: the two ear-pieces hang on one side and the disc on the other
export const scope = (g, o = {}) => { const R = [[-44, 236], [-82, 300], [-92, 400], [-84, 486]], Q = [[44, 236], [84, 300], [98, 400], [84, 500], [66, 560]]; for (const S of [R, Q]) { stroke(g, T(S), 15, C.INK); stroke(g, T(S), 8, RUB); } for (const d of [-1, 1]) { const E = [[-84, 484], [-84 + d * 15, 520], [-84 + d * 20, 566], [-84 + d * 9, 600]]; stroke(g, T(E), 9, C.INK); stroke(g, T(E), 4, STEEL); draw(g, oval(-84 + d * 7, 606, 9, 11, d * 0.5), RUB, { w: F }); } disc(g, 62, 582, 0.9); };
export const disc = (g, x, y, s = 1) => { draw(g, oval(x, y, 26 * s), STEEL); draw(g, oval(x, y, 16 * s), C.WHITE, { w: F }); };
export function thermos(g, x, y, a, s, o = {}) { at(g, x, y, a, s, () => { draw(g, T([[-34, -96, 1], [-36, 96], [-28, 112, 1], [28, 112, 1], [36, 96], [34, -96, 1]], true), C.PLUM); draw(g, box(-36, -40, 72, 22), C.WHITE, { w: F }); draw(g, box(-36, 76, 72, 14), STEEL, { w: F }); draw(g, T([[-30, -96, 1], [-30, -142], [-22, -152, 1], [22, -152, 1], [30, -142], [30, -96, 1]], true), STEEL); stroke(g, seg(-30, -110, 30, -110), F); stroke(g, seg(-18, -10, -18, 60), 4, C.PINK); }); }
export function clipboard(g, x, y, a, s, o = {}) { at(g, x, y, a, s, () => { draw(g, T([[-96, -130, 1], [96, -130, 1], [98, 134, 1], [-98, 134, 1]], true), C.WOOD); if (!o.back) { draw(g, box(-82, -108, 164, 230), C.PAPER, { w: F }); for (let i = 0; i < 6; i++) stroke(g, seg(-66, -60 + i * 30, 30 + rnd(i) * 36, -60 + i * 30), F, ink('#8c93a0')); } draw(g, T([[-34, -140, 1], [-28, -156], [28, -156], [34, -140, 1], [34, -112, 1], [-34, -112, 1]], true), STEEL); draw(g, oval(0, -142, 7), C.WOOD, { w: F }); }); }
export function folder(g, x, y, a, s, o = {}) { at(g, x, y, a, s, () => { draw(g, T([[-190, -150, 1], [-190, -176, 1], [-70, -176, 1], [-56, -150, 1], [190, -150, 1], [194, 156, 1], [-194, 156, 1]], true), ink('#e9cf9a')); draw(g, box(-150, -96, 300, 150), C.PAPER, { w: F }); word(g, 'PATIENT:', 0, -78, 44, { w: 6.5 * (o.pen ?? 1), align: 'c', c: o.c || C.THEIRS2 }); word(g, o.name || 'MAGNUS', 0, -16, 54, { w: 8 * (o.pen ?? 1), align: 'c' }); }); }

// ---------------------------------------------------------------- the table and what's on it (page space)
export function table(g, o = {}) { const y = o.y ?? 1496; draw(g, box(104, y + 120, 44, 500), C.WOOD2); draw(g, box(932, y + 120, 44, 500), C.WOOD2); draw(g, T([[150, y, 1], [930, y, 1], [1020, y + 124, 1], [60, y + 124, 1]], true), C.WOOD); for (let i = 1; i < 4; i++) { const v = (i / 4) ** 1.3; stroke(g, seg(lerp(150, 60, v) + 9, y + 124 * v, lerp(930, 1020, v) - 9, y + 124 * v), F, C.WOOD2); } draw(g, T([[60, y + 124, 1], [1020, y + 124, 1], [1018, y + 168, 1], [62, y + 168, 1]], true), C.WOOD2); }
export function bowl(g, x, y, s = 1, o = {}) { at(g, x, y, 0, s, () => { const inner = oval(0, -62, 92, 20); draw(g, T([[-100, -62, 1], [-88, -18], [-50, 6], [0, 13], [50, 6], [88, -18], [100, -62, 1]], true), C.WHITE); stroke(g, T([[-87, -39], [0, -18], [87, -39]]), 9, C.OURS); draw(g, oval(0, -62, 100, 24), C.WHITE); if (o.soup !== false) { draw(g, inner, C.SOUP, { w: F }); if (!o.skin) for (const [a, b] of [[-30, -58], [22, -66], [40, -54]]) draw(g, oval(a, b, 9, 4), ink('#c9d46a'), { w: 2.2 }); } else { draw(g, inner, ink('#eef0ea'), { w: F }); flat(g, oval(6, -54, 40, 8), C.SOUP); } if (o.spoon) { stroke(g, T([[20, -66], [70, -112], [122, -150]]), 15, C.INK); stroke(g, T([[20, -66], [70, -112], [122, -150]]), 7, STEEL); } }); if (o.steam !== undefined) for (let i = 0; i < 3; i++) { const p = (o.steam * 0.55 + i / 3) % 1, yy = y - 92 * s - p * 120, xx = x - 36 * s + i * 36 * s; stroke(g, T([[xx, yy], [xx + 12 * Math.sin(p * 9 + i), yy - 22], [xx - 10 * Math.sin(p * 7 + i), yy - 46]]), 4.2 * (1 - p) + 0.6, C.INK); } }

// ---------------------------------------------------------------- the crow. Front on: 0,0 is between its feet; it's about 300 high
export function crow(g, o = {}) {
  const K = ink('#20202b'), L2 = ink('#56618a'), hx = (o.turn ?? 0) * 20, side = o.side ?? 0;
  // legs, claws
  for (const s of [-1, 1]) { stroke(g, seg(s * 32, -34, s * 36, -4), 13, C.INK); stroke(g, seg(s * 32, -34, s * 36, -4), 6, C.GREY2); for (const d of [-24, 0, 24]) { stroke(g, T([[s * 36, -6], [s * 36 + d * 0.7, 2], [s * 36 + d, 14]]), 10, C.INK); stroke(g, T([[s * 36, -6], [s * 36 + d * 0.7, 2], [s * 36 + d, 14]]), 4, C.GREY2); } }
  // body, breast feathers, folded wings
  draw(g, T([[-20, -222, 1], [-74, -190], [-100, -126], [-84, -58], [-40, -22], [0, -14], [40, -22], [84, -58], [100, -126], [74, -190], [20, -222, 1]], true), K);
  for (let r = 0; r < 5; r++) for (let i = -2; i <= 2; i++) { const x = i * 22 + (r % 2) * 11, y = -170 + r * 27; if (Math.abs(x) > 56) continue; stroke(g, T([[x - 9, y], [x, y + 11], [x + 9, y]]), 2.6, L2); }
  for (const s of [-1, 1]) at(g, 0, 0, 0, [s, 1], () => { draw(g, T([[56, -196, 1], [104, -160], [122, -96], [108, -20], [88, 30, 1], [82, -40], [66, -110], [50, -160]], true), K); for (let i = 0; i < 4; i++) stroke(g, T([[72 + i * 8, -140 + i * 20], [92 + i * 3, -90 + i * 22], [92 + i * 2, -44 + i * 20]]), 2.6, L2); });
  // head: two round eyes and a beak pointing straight at you
  const pk = o.peck ?? 0; at(g, hx * (1 - pk), -250 + pk * 172, (o.tilt ?? 0) * (1 - pk), 1, () => { draw(g, T([[-58, 36, 1], [-70, -4], [-56, -50], [-18, -74], [18, -74], [56, -50], [70, -4], [58, 36, 1], [30, 56], [0, 62], [-30, 56]], true), K); for (const [x, y] of [[-20, -60], [0, -66], [20, -60], [-34, -48], [34, -48]]) stroke(g, T([[x - 6, y], [x, y + 9], [x + 6, y]]), 2.4, L2); for (const s of [-1, 1]) { draw(g, oval(s * 35 + hx * 0.3, -14, 14), ink('#e8e4d4'), { w: F }); flat(g, oval(s * 35 + hx * 0.42, -14 + pk * 3, 8), C.INK); } const b = hx * 0.5; draw(g, T([[b - 24, 2, 1], [b, -20], [b + 24, 2, 1], [b + 15, 42], [b, 88, 1], [b - 15, 42]], true), ink('#4a4f5c')); stroke(g, T([[b - 23, 4], [b, 18], [b + 23, 4]])); stroke(g, seg(b, 18, b, 82), F); flat(g, oval(b - 8, 4, 2.2), C.INK); flat(g, oval(b + 8, 4, 2.2), C.INK); });
}
const BREATH = ink('#7d93ad');
// a cloud of breath: a few circles, and only the line round the outside of them
export function puff(g, x, y, r, o = {}) { if (r < 2) return; const sd = o.seed ?? 0, B = [[0, 0, 0.72], [-0.72, 0.1, 0.5], [0.7, 0.12, 0.54], [-0.34, -0.42, 0.5], [0.36, -0.4, 0.56], [0.02, 0.36, 0.5]].map(([a, b, q], i) => [x + (a + (rnd(sd + i) - 0.5) * 0.16) * r, y + (b + (rnd(sd + i * 3) - 0.5) * 0.12) * r, q * r]); for (const [a, b, q] of B) stroke(g, oval(a, b, q), (o.w ?? 4) * 2, o.line || BREATH); for (const [a, b, q] of B) flat(g, oval(a, b, q), o.c || C.WHITE); }
// her watch, on the inside of a wrist at x, y, seen from her side: it says two minutes to four
export function watch(g, x, y, a, o = {}) { at(g, x, y, a, o.s ?? 1, () => { draw(g, T([[-20, -34, 1], [20, -34, 1], [20, 34, 1], [-20, 34, 1]], true), ink('#3b3f47')); draw(g, oval(0, 0, 27), STEEL); draw(g, oval(0, 0, 20), C.PAPER, { w: F }); stroke(g, seg(0, 0, 11, 6), 4); stroke(g, seg(0, 0, -3, -15), 3.2); }); }
