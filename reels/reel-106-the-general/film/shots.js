// shots.js: every picture in the film, each a pure function of its own time in seconds. The square and the breakfast are here;
// the rest is in shots2.js and shots3.js.
import * as I from './ink.js'; import { CREAM, RED, BLACK, GOLD, lerp, clamp, fill, line, rect, disc, oval, poly, at, clip, bar, elbow, word, wordW, fit, rnd, twos } from './ink.js';
import { general, head, neck, chest, comb, cut } from './general.js'; import { hand } from './hands.js'; import { side } from './side.js'; import { hair, body, person } from './folk.js'; import { barber, holdComb, herHead, INKS, DAY } from './her.js';

export const SHOTS = {};
// a wall that runs away from us. q: across it from the near end (0) to the far end (1); v: down it
const wall = (W) => (q, v) => { const u = 1 - Math.pow(1 - q, 1.35), x = lerp(W.x0, W.x1, u); return [x, lerp(lerp(W.t0, W.t1, u), lerp(W.b0, W.b1, u), v)]; };
// a muzzle flash: a flat tongue of fire and loose sparks. An impact: short ticks. Never a star
export const flash = (g, x, y, r, a, k) => at(g, x, y, a, r / 60, () => { fill(g, 'M0 -9L34 -30L30 -14L78 -20L52 -4L104 2L52 8L76 24L30 16L34 32L0 10Z', GOLD); fill(g, 'M0 -5L26 -14L62 0L26 14L0 6Z', CREAM); disc(g, 96 + k * 14, -26, 5, GOLD); disc(g, 88 - k * 10, 32, 4, CREAM); });
export const ticks = (g, x, y, r0, r1, n, a, w, c) => { for (let i = 0; i < n; i++) { const b = a + i / n * I.TAU, r = r1 * (i % 2 ? 0.8 : 1); bar(g, [x + Math.cos(b) * r0, y + Math.sin(b) * r0], [x + Math.cos(b) * r, y + Math.sin(b) * r], w, w * 0.4, c); } };
// a flag cut like a comb
export const flag = (g, x, y, w, h, c, sw = 0, n = 7) => { const sp = h * 0.42, tw = w / (n + (n - 1) * 0.5); rect(g, x, y, w, sp, c); for (let i = 0; i < n; i++) { const x0 = x + i * tw * 1.5, d = Math.sin(sw + i * 0.5) * 5; poly(g, [[x0, y + sp - 1], [x0 + tw, y + sp - 1], [x0 + tw + d, y + h], [x0 + d, y + h]], c); } };
// a spent bullet, squashed flat, like a coin that's been on a railway line
export const slug = (g, x, y, a, s, flat = 1) => at(g, x, y, a, [s, s * flat], () => { fill(g, 'M-17 -8L-8 -17L6 -15L18 -8L17 7L5 17L-9 14L-19 5Z', BLACK); fill(g, 'M-12 -6L-5 -12L6 -11L3 -7L-5 -7L-9 -1Z', CREAM); });

// ---------------------------------------------------------------- 1: the square. Everybody's shooting at him
const WL = { x0: -30, x1: 250, t0: 520, t1: 744, b0: 1830, b1: 1560 }, WR = { x0: 1110, x1: 830, t0: 520, t1: 744, b0: 1830, b1: 1560 };
const HIT = Array.from({ length: 168 }, (_, i) => ({ t: -0.9 + i * 0.033 + rnd(i) * 0.02, L: rnd(i + 9) < 0.5, c: Math.floor(rnd(i + 3) * 2), r: Math.floor(rnd(i + 5) * 5), x: 540 + (rnd(i + 21) - 0.5) * 400, y: 1120 + rnd(i + 31) * 340 }));
const clipQ = (g, Z, cx, cy, kx, ky, fn) => { g.save(); g.beginPath(); Z.forEach(([x, y], i) => (i ? g.lineTo((x - cx) / kx, (y - cy) / ky) : g.moveTo((x - cx) / kx, (y - cy) / ky))); g.closePath(); g.clip(); fn(); g.restore(); };
// somebody at a window with a rifle to the shoulder, facing +x
const HATS = [(g) => fill(g, 'M-20 -34H22L18 -54H-14Z', BLACK), (g) => disc(g, -16, -40, 12, BLACK), (g) => fill(g, 'M-26 -30H34V-36H16L12 -50H-14L-18 -36H-26Z', BLACK), () => {}, (g) => fill(g, 'M-24 -36Q-4 -60 20 -36L8 -10L-28 6Z', BLACK)];
function shooter(g, k) { HATS[k % 5](g); fill(g, 'M-20 -30Q-6 -44 12 -36L18 -22L27 -14L19 -8L18 2L4 6L8 18Q34 24 36 40L58 24L66 34L40 70L36 96H-52L-48 40Q-42 18 -16 14L-22 -8Z', BLACK); fill(g, 'M-12 6L30 -8L78 -8V2L34 6L0 24Z', BLACK); }
function street(g, W, L, t) {
  const P = wall(W); poly(g, [[W.x0, W.t0], [W.x1, W.t1], [W.x1, W.b1], [W.x0, W.b0]], BLACK); poly(g, [[W.x0, W.t0 - 26], [W.x1, W.t1 - 16], [W.x1, W.t1 + 12], [W.x0, W.t0 + 22]], RED);
  for (let c = 0; c < 2; c++) for (let r = 0; r < 5; r++) {
    const a = 0.07 + c * 0.47, b = 0.10 + r * 0.178, Z = [P(a, b), P(a + 0.35, b), P(a + 0.35, b + 0.13), P(a, b + 0.13)], cx = (Z[0][0] + Z[2][0]) / 2, cy = (Z[0][1] + Z[2][1]) / 2, k = Math.abs(Z[1][0] - Z[0][0]) / 104, fx = L ? k : -k;
    poly(g, Z, (r + c) % 3 ? RED : GOLD); at(g, cx - (L ? 12 : -12) * k, cy + 8 * k, 0, [fx, k], () => clipQ(g, Z, cx - (L ? 12 : -12) * k, cy + 8 * k, fx, k, () => shooter(g, r * 2 + c + (L ? 0 : 3))));
    const T = [540 + (L ? -100 : 100), 1230], m0 = [cx + (L ? 26 : -26) * k, cy + 4 * k], an = Math.atan2(T[1] - m0[1], T[0] - m0[0]), l = 104 * k, m = [m0[0] + Math.cos(an) * l, m0[1] + Math.sin(an) * l]; at(g, m0[0], m0[1], an, [k, L ? k : -k], () => { rect(g, 0, -6, 66, 13, GOLD); rect(g, 0, -9, 104, 7, CREAM); rect(g, 97, -15, 5, 8, CREAM); });
    for (const h of HIT) if (h.L === L && h.c === c && h.r === r) { const u = t - h.t; if (u >= -0.01 && u < 0.135) flash(g, m[0], m[1], 76 * k, an, rnd(h.t)); }
  }
}
// bullets: flat against his coat for a moment, then they drop and lie there
function bullets(g, t, lying) { for (const h of HIT) { const u = t - h.t - 0.066; if (u < 0) continue; const st = 0.12, y = u < st ? h.y : Math.min(1650 + rnd(h.x) * 210, h.y + 1500 * (u - st) ** 2), dn = y >= 1650 && u > st + 0.2, a = dn ? 0 : (u - st) * 9 * (h.L ? 1 : -1); if (dn !== !!lying) continue; if (u < 0.07) { ticks(g, h.x, h.y, 24, 54, 8, rnd(h.y), 8, CREAM); slug(g, h.x, h.y, 0, 0.8); } else slug(g, h.x + (u > st ? (h.L ? -1 : 1) * Math.min(1, u - st) * 70 : 0), y, a, 0.84, dn ? 0.42 : 1); } }
SHOTS.square = (g, t, o = {}) => {
  // a slow push in; the words stay where they are
  const T = twos(t), z = 1 + 0.018 * t; rect(g, 0, 0, 1080, 1920, CREAM); g.save(); g.translate(515, 1180); g.scale(z, z); g.translate(-515, -1180); I.sunburst(g, 512, 858, 262, GOLD, { n: 22, w: 40, long: 4.0 });
  poly(g, [[250, 1548], [830, 1548], [1240, 1920], [-160, 1920]], GOLD); for (const [y, h] of [[1572, 5], [1612, 7], [1676, 10], [1776, 14], [1900, 18]]) rect(g, 0, y, 1080, h, BLACK); for (let i = -4; i <= 4; i++) bar(g, [540 + i * 66, 1548], [540 + i * 172, 1920], 3, 9, BLACK);
  street(g, WL, true, T); street(g, WR, false, T); bullets(g, T, 1);
  const late = -Math.abs(Math.sin((T * 2 - 0.12) * Math.PI)) * 8, cb = Math.sin(T * 2.2 * Math.PI);
  general(g, 500, 1050, 0.74, { walk: T * 2, arms: 'behind', legC: BLACK, head: { lid: I.blink(T, 0.42, 1.2) } });
  barber(g, 858, 1034 + late, 0.8, true, { H2: [262 + cb * 14, -330 + cb * 20], a2: -0.5 + cb * 0.06, hold2: holdComb, la: 226, lb: 222, bend: 1, H: [10, 470], grip: 'fist', a: 1.45, face: { lid: I.blink(T, 0.66, 0.4) }, nod: 0.02 });
  bullets(g, T, 0); g.restore();
  const W = (w, y, h, c) => word(g, w, 515, y, h, c, { align: 'c', edge: CREAM });
  if (t < (o.flip ?? 2.0)) { W('NOBODY', 278, 196, BLACK); W('CAN KILL HIM', 492, 124, RED); } else { W('EXCEPT THE', 278, 104, BLACK); W('FIRST PERSON', 396, 104, BLACK); W('HE EVER LOVED', 514, 104, RED); }
};

// ---------------------------------------------------------------- 5: breakfast. He's doing nothing at all
const EGGMAN = { face: 'egg', hair: hair.side(BLACK), lid: 0.35, brow: 0.2 }, BUTTONMAN = { face: 'thin', hair: hair.slick, lid: 0.45, brow: 0.5 }, LATHERMAN = { face: 'old', hair: hair.side(CREAM), lid: 0.5, brow: 0.5 };
export const GUYS = { egg: EGGMAN, buttons: BUTTONMAN, lather: LATHERMAN };
// a waiter from the side, in a short cream jacket. H, H2: his hands, in his own space, facing +x
export function waiter(g, who, x, y, s, flip, o = {}) {
  at(g, x, y, o.lean ?? 0, [flip ? -s : s, s], () => {
    const w = who === 'egg' ? 1.16 : who === 'lather' ? 0.9 : 0.86, bel = who === 'egg' ? 146 : 84, S = [4 * w, 84];
    const arm = (H, far, a, grip, over) => { if (!H) return; const S1 = [S[0] + (far ? 26 : 0), S[1]], q = elbow(S1, H, 176, 170, o.bend ?? 1), c = far ? GOLD : CREAM; if (!far) { bar(g, S1, q.E, 84, 70, GOLD, true); bar(g, q.E, q.W, 68, 54, GOLD, true); } bar(g, S1, q.E, 76, 62, c, true); bar(g, q.E, q.W, 60, 46, c, true); const an = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]); at(g, q.W[0], q.W[1], an, 1, () => rect(g, -20, -27, 16, 54, BLACK)); hand(g, grip || 'pinch', q.W[0], q.W[1], a ?? an, [0.74, (o.palm ?? 1) * 0.74], { skin: GOLD, lw: 4.5, light: far ? null : CREAM, over }); };
    arm(o.H2, true, o.a2, o.grip2, o.over2);
    for (const k of [0, 1]) bar(g, [k ? 26 * w : -34 * w, 420], [k ? 30 * w : -40 * w, 1200], 84 * w, 70 * w, BLACK);
    { const J = `M${-74 * w} 40Q${-64 * w} 0 -34 -2L28 0Q${66 * w} 14 ${76 * w} 96L${bel} 330L${bel - 12} 452H${-100 * w}L${-90 * w} 130Z`; fill(g, J, CREAM); clip(g, J, () => line(g, J, 9, GOLD, 'butt', 'round')); } fill(g, `M${-74 * w} 40Q${-64 * w} 0 -34 -2L-20 0L${-40 * w} 452H${-100 * w}L${-90 * w} 130Z`, GOLD);
    line(g, `M${50 * w} 60Q${66 * w} 200 ${bel - 40} 440`, 6, BLACK); for (let i = 0; i < 3; i++) disc(g, lerp(58 * w, bel - 24, (i + 0.6) / 3), 150 + i * 104, 8, BLACK);
    at(g, 0, 0, o.nod ?? 0, 1, () => side(g, { shade: RED, ...GUYS[who], ...(o.face || {}) }));
    fill(g, 'M-46 8L-42 -18Q-8 0 26 -16L34 10Q0 30 -46 8Z', CREAM); fill(g, 'M24 -6L56 -24V22L24 8L-4 18V-14Z', BLACK);
    arm(o.H, false, o.a, o.grip, o.over);
  });
}
// a gloved hand lying flat on a table, from the front. k: 1 or -1, which hand
export const flat = (g, x, y, k, s = 1) => at(g, x, y, 0, [k * s, s], () => { fill(g, 'M-50 -34H32Q48 -18 50 26Q50 44 38 44H-40Q-58 40 -58 10Z', CREAM); for (const x0 of [-32, -8, 16]) fill(g, `M${x0} 2L${x0 + 5} 2L${x0 + 6} 44H${x0 - 1}Z`, BLACK); fill(g, 'M32 -34Q66 -20 70 12Q72 30 58 30Q48 22 46 6L32 -10Z', CREAM); fill(g, 'M36 -10L47 6L50 26L44 30L38 6Z', BLACK); fill(g, 'M-58 -52H40V-28H-58Z', GOLD); });
// an egg: white, with its shadow in gold. off: the top's been taken off it
const EGG = 'M-54 -60Q-52 -156 0 -164Q52 -156 54 -60Q46 -30 0 -28Q-46 -30 -54 -60Z', HALF = 'M-53 -92H53L54 -60Q46 -30 0 -28Q-46 -30 -54 -60Z';
export function egg(g, x, y, off, t = 0, o = {}) { at(g, x, y, 0, o.s ?? 1, () => { const E = off ? HALF : EGG; fill(g, E, CREAM); clip(g, E, () => { fill(g, 'M10 -170Q34 -110 14 -20H70V-170Z', GOLD); line(g, E, 6, GOLD); }); if (off) { oval(g, 0, -92, 53, 14, CREAM); oval(g, 0, -92, 36, 9, GOLD); }
  if (o.cup !== false) { fill(g, 'M-58 -62H58Q54 0 16 6V20H46V36H-46V20H-16V6Q-54 0 -58 -62Z', BLACK); rect(g, -40, -48, 8, 26, CREAM); } }); }
const knife = (g) => { rect(g, 34, -20, 70, 15, BLACK); poly(g, [[98, -25], [246, -27], [262, -15], [246, -6], [98, -4]], GOLD); rect(g, 98, -9, 150, 5, BLACK); };
export const plaque = (g, s, x, y, h = 54, c = CREAM) => { const w = wordW(s, h); rect(g, x - w / 2 - 26, y - 18, w + 52, h + 36, BLACK); word(g, s, x, y, h, c, { align: 'c' }); };
// his arms from the front, lying on a table: x, y the neck, s the size; hands at hx either side, on the table's edge
export function tableArms(g, x, y, s, hx, hy) { for (const k of [-1, 1]) { const E = [k * 392, 330], H = [k * hx / s, (hy - y) / s - 26], c = k > 0 ? BLACK : RED, e = k > 0 ? RED : BLACK; at(g, x, y, 0, s, () => { fill(g, `M${k * 270} 90L${k * 346} 122C${k * 392} 146 ${k * 410} 230 ${k * 430} 330Q${k * 426} 392 ${k * 372} 396L${k * 306} 372L${k * 292} 250Z`, c); bar(g, E, H, 116, 86, e, true); bar(g, E, H, 102, 74, c, true); }); flat(g, x + k * hx, hy, k, 1); } }
SHOTS.breakfast = (g, t) => {
  // buttons first. Then closer, for the egg
  const T = twos(t), TY = 1290, B = 1.6, two = T >= B - 0.01, u = T - B, z = two ? 1.42 : 1; g.save(); if (two) { g.translate(540 - 704 * z, 960 - 1092 * z); g.scale(z, z); } rect(g, -100, 0, 1400, 1920, BLACK); I.sunburst(g, 540, 690, 330, GOLD, { n: 24, w: 46, long: 3.0, short: 1.5 });
  const cb = Math.sin(T * 7); general(g, 540, 930, 0.88, { legs: false, head: { lid: I.blink(T, 0.5, 1.6), over: null } });
  barber(g, 792, 600, 0.84, true, { H2: [206 + cb * 14, -34 + cb * 20], a2: -0.2 + cb * 0.05, hold2: holdComb, bend: 1, la: 156, lb: 150, H: [40, 430], legs: false, belt: false, face: { lid: 0.66 } });
  rect(g, -100, TY, 1400, 700, GOLD); rect(g, -100, TY + 52, 1400, 16, BLACK); for (let i = 0; i < 20; i++) rect(g, -8 + i * 62, TY + 66, 34, 66, BLACK); rect(g, -100, TY + 130, 1400, 600, RED);
  tableArms(g, 540, 930, 0.88, 238, TY + 6);
  // tap, tap, off with the top, and he blows on it
  const tap = two && ((u > 0.05 && u < 0.14) || (u > 0.31 && u < 0.4)), off = two && u > 0.56, blow = two && u > 0.84, ex = 452; egg(g, ex, TY + 10, off, t);
  if (off && u < 1.02) at(g, ex + 100 + (u - 0.56) * 300, TY - 120 - Math.sin((u - 0.56) / 0.46 * Math.PI) * 130, (u - 0.56) * 6, 1, () => { fill(g, 'M-44 0Q-40 -58 0 -64Q40 -58 44 0Z', CREAM); fill(g, 'M10 -63Q40 -52 44 0H20Z', GOLD); });
  const r = two ? 0 : 1; waiter(g, 'buttons', 146, 850, 1.06, false, { H: [262, 122 + Math.sin(T * 13) * 7 * r], a: 0.12, H2: null, lean: 0.07, nod: 0.12, over: null }); for (const [q, c] of [[15, GOLD], [5, BLACK]]) disc(g, 462 + Math.sin(T * 13) * 3 * r, 990 + Math.sin(T * 13) * 7 * r, q, c);
  waiter(g, 'egg', 966, 930, 1.12, true, { H: [262, tap ? 232 : 186], a: tap ? 0.42 : 0.16, nod: 0.16, grip: 'hold', face: { mouth: blow ? 'blow' : 'flat' }, over: knife });
  if (off) for (let i = 0; i < 3; i++) { const l = blow ? 1 : 0, sw = Math.sin(T * 9 + i * 2) * 8; cut(g, [ex - 26 + i * 26, TY - 92, ex - 40 + i * 26 + sw - l * 50, TY - 140, ex - 22 + i * 26 - l * 130, TY - 186 + l * 44], 10, CREAM, 0.4); }
  if (blow) for (let i = 0; i < 3; i++) { const q = ((u - 0.84) * 2.2 + i / 3) % 1; cut(g, [770 - q * 150, 980 + i * 40, 720 - q * 170, 990 + i * 52, 670 - q * 180, 1020 + i * 56], 7 * (1 - q), CREAM); }
  if (!two) plaque(g, 'BUTTON GUY', 250, TY + 164, 56); plaque(g, 'EGG GUY', two ? 700 : 800, TY + (two ? 120 : 164), 56); g.restore();
};
import * as Kt from './kitchen.js';
SHOTS.last = (g, t) => { const T = twos(t); Kt.room(g, { shut: 0, city: { drop: 0 } }); Kt.calendar(g, 878, 474, 0.94); Kt.feetUp(g, T, { knife: Math.sin(T * 6) }); Kt.table(g); };
