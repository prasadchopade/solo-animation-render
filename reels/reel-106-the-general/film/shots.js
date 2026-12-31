// shots.js: every picture in the film, each a pure function of its own time in seconds.
import * as I from './ink.js'; import { CREAM, RED, BLACK, GOLD, lerp, clamp, fill, line, rect, disc, oval, poly, at, clip, word, wordW, fit, rnd, twos } from './ink.js';
import { general, head, neck, chest, comb, cut } from './general.js'; import { hand } from './hands.js'; import { side } from './side.js';

export const SHOTS = {};
// a wall that runs away from us. q: across it from the near end (0) to the far end (1); v: down it
const wall = (W) => (q, v) => { const u = 1 - Math.pow(1 - q, 1.35), x = lerp(W.x0, W.x1, u); return [x, lerp(lerp(W.t0, W.t1, u), lerp(W.b0, W.b1, u), v)]; };
// a muzzle flash: a flat tongue of fire and four loose sparks. An impact: short ticks. Never a star
const flash = (g, x, y, r, a, k) => at(g, x, y, a, r / 60, () => { fill(g, 'M0 -9L34 -30L30 -14L78 -20L52 -4L104 2L52 8L76 24L30 16L34 32L0 10Z', GOLD); fill(g, 'M0 -5L26 -14L62 0L26 14L0 6Z', CREAM); disc(g, 96 + k * 14, -26, 5, GOLD); disc(g, 88 - k * 10, 32, 4, CREAM); });
const ticks = (g, x, y, r0, r1, n, a, w, c) => { for (let i = 0; i < n; i++) { const b = a + i / n * I.TAU, r = r1 * (i % 2 ? 0.8 : 1); I.bar(g, [x + Math.cos(b) * r0, y + Math.sin(b) * r0], [x + Math.cos(b) * r, y + Math.sin(b) * r], w, w * 0.4, c); } };
// a banner cut like a comb
export const banner = (g, x, y, w, h, c, n = 6) => { const sp = h * 0.42, tw = w / (n + (n - 1) * 0.5); rect(g, x, y, w, sp, c); for (let i = 0; i < n; i++) rect(g, x + i * tw * 1.5, y + sp - 1, tw, h - sp - (i % 2 ? 0 : 0), c); };

// ---------------------------------------------------------------- 1: the square. Everybody's shooting at him
const WL = { x0: -30, x1: 262, t0: -500, t1: 520, b0: 1800, b1: 1560 }, WR = { x0: 1110, x1: 818, t0: -500, t1: 520, b0: 1800, b1: 1560 };
const HIT = Array.from({ length: 118 }, (_, i) => ({ t: -0.9 + i * 0.045 + rnd(i) * 0.03, L: rnd(i + 9) < 0.5, c: Math.floor(rnd(i + 3) * 2), r: 1 + Math.floor(rnd(i + 5) * 4), x: 540 + (rnd(i + 21) - 0.5) * 430, y: 1080 + rnd(i + 31) * 420 }));
function street(g, W, L, t) {
  const P = wall(W), quad = (a, b, c, d) => [P(a, b), P(c, b), P(c, d), P(a, d)];
  poly(g, [[W.x0, W.t0], [W.x1, W.t1], [W.x1, W.b1], [W.x0, W.b0]], BLACK);
  for (let c = 0; c < 2; c++) for (let r = 0; r < 5; r++) {
    const a = 0.10 + c * 0.46, b = 0.505 + r * 0.098, Z = quad(a, b, a + 0.32, b + 0.068), cx = (Z[0][0] + Z[2][0]) / 2, cy = (Z[0][1] + Z[2][1]) / 2, k = Math.abs(Z[1][0] - Z[0][0]) / 86;
    poly(g, Z, (r + c) % 3 ? GOLD : RED); at(g, cx, cy, 0, [L ? k : -k, k], () => { clipQ(g, Z, cx, cy, L ? k : -k, k, () => { disc(g, -8, -6, 17, BLACK); fill(g, 'M-44 60Q-40 14 -8 14Q24 14 30 60Z', BLACK); }); });
    const T = [540 + (L ? -120 : 120), 1150], an = Math.atan2(T[1] - cy, T[0] - cx), l = 92 * k, m = [cx + Math.cos(an) * l, cy + Math.sin(an) * l]; I.bar(g, [cx, cy + 4], m, 9 * k, 6 * k, (r + c) % 3 ? CREAM : CREAM);
    for (const h of HIT) if (h.L === L && h.c === c && h.r === r) { const u = t - h.t; if (u >= -0.01 && u < 0.1) { flash(g, m[0], m[1], 62 * k, an, rnd(h.t)); I.bar(g, [lerp(m[0], h.x, 0.34), lerp(m[1], h.y, 0.34)], [lerp(m[0], h.x, 0.86), lerp(m[1], h.y, 0.86)], 3, 7, CREAM); } }
  }
}
const clipQ = (g, Z, cx, cy, kx, ky, fn) => { g.save(); g.beginPath(); Z.forEach(([x, y], i) => (i ? g.lineTo((x - cx) / kx, (y - cy) / ky) : g.moveTo((x - cx) / kx, (y - cy) / ky))); g.closePath(); g.clip(); fn(); g.restore(); };
// bullets: flat against his coat for a moment, then they drop and lie there
function bullets(g, t) { for (const h of HIT) { const u = t - h.t - 0.066; if (u < 0) continue; const st = 0.12, y = u < st ? h.y : Math.min(1700 + rnd(h.x) * 130, h.y + 1500 * (u - st) ** 2), dn = y >= 1700, a = dn ? 0 : (u - st) * 9 * (h.L ? 1 : -1); if (u < 0.07) { ticks(g, h.x, h.y, 20, 46, 8, rnd(h.y), 7, BLACK); oval(g, h.x, h.y, 15, 15, BLACK); oval(g, h.x, h.y, 7, 7, GOLD); } else at(g, h.x + (u > st ? (h.L ? -1 : 1) * Math.min(1, u - st) * 60 : 0), y, a, 1, () => { oval(g, 0, 0, 17, dn ? 7 : 13, BLACK); oval(g, -2, -2, 9, dn ? 3 : 6, GOLD); }); } }
function tuba(g, x, y, s, t, o = {}) { const b = o.still ? 0 : -Math.abs(Math.sin((t * 2 - 0.35) * Math.PI)) * 14; at(g, x, y + b, o.a ?? -0.06, s, () => { fill(g, 'M-84 60Q-80 0 0 -4Q80 0 84 60L96 460H-96Z', BLACK); rect(g, -8, 0, 16, 460, GOLD); at(g, -14, 0, 0, 0.62, () => side(g, { face: 'egg', mouth: 'blow', shade: BLACK, lid: 0.6 })); fill(g, 'M-72 -142L52 -150L46 -196H-66Z', BLACK); rect(g, -72, -158, 124, 14, GOLD); fill(g, 'M44 -138L92 -128L44 -122Z', BLACK); line(g, 'M44 -54C84 -58 110 -20 108 60C106 190 30 220 -30 190C-84 160 -70 70 0 74C46 76 60 120 52 170', 34, GOLD, 'round'); line(g, 'M44 -54C84 -58 110 -20 108 60C106 190 30 220 -30 190C-84 160 -70 70 0 74C46 76 60 120 52 170', 7, BLACK, 'round'); fill(g, 'M2 90L-70 -300L190 -250L70 90Z', GOLD); at(g, 60, -278, 0.19, 1, () => { oval(g, 0, 0, 150, 58, GOLD); oval(g, 0, 0, 122, 42, BLACK); }); hand(g, 'fist', 96, 120, 3.3, 0.5, { skin: CREAM, lw: 6 }); }); }
SHOTS.square = (g, t) => {
  const T = twos(t); rect(g, 0, 0, 1080, 1920, RED);
  I.sunburst(g, 540, 812, 268, GOLD, { n: 36, w: 56, long: 4.6, short: 2.5, a: 0.087 });
  poly(g, [[262, 1548], [818, 1548], [1200, 1920], [-120, 1920]], CREAM); for (let i = -4; i <= 4; i++) I.bar(g, [540 + i * 62, 1548], [540 + i * 210, 1920], 3, 9, GOLD); for (const [y, h] of [[1580, 4], [1640, 7], [1740, 11], [1880, 14]]) rect(g, 0, y, 1080, h, GOLD);
  street(g, WL, true, T); street(g, WR, false, T); tuba(g, 322, 1010, 0.5, T);
  barber0(g, T); general(g, 540, 1010, 0.72, { walk: T * 2, arms: 'behind', head: { lid: 0.42 } }); bullets(g, T); combing(g, T);
  word(g, 'NOBODY', 540, 278, 176, CREAM, { align: 'c' }); word(g, 'CAN KILL HIM', 540, 474, 116, CREAM, { align: 'c' });
};
// her, behind him, before we've seen her face: she's looking the other way
function barber0(g, t) { const b = -Math.abs(Math.sin((t * 2 - 0.12) * Math.PI)) * 8; at(g, 806, 1052 + b, 0, 0.74, () => { fill(g, 'M-96 60Q-74 4 -10 -4Q84 0 106 74L130 720H-116Z', CREAM); fill(g, 'M30 -2Q88 8 106 74L130 720H52Z', GOLD); fill(g, 'M-38 -40L32 -40L40 16L-6 30L-46 14Z', GOLD); fill(g, 'M-60 -150Q-66 -236 8 -240Q84 -236 84 -150Q82 -76 46 -34L-32 -34Q-58 -80 -60 -150Z', BLACK); fill(g, 'M70 -150Q98 -158 96 -130Q92 -108 72 -112Z', GOLD); disc(g, 6, -248, 44, BLACK); I.bar(g, [-46, -276], [62, -222], 9, 9, GOLD); cut(g, [-30, -200, 0, -226, 30, -262], 8, CREAM); }); }
function combing(g, t) {
  const k = Math.sin(t * 2.2 * Math.PI), hx = 634 + k * 18, hy = 716 + k * 26, b = -Math.abs(Math.sin((t * 2 - 0.12) * Math.PI)) * 8, S = [866, 1100 + b], q = I.elbow(S, [hx + 92, hy + 50], 236, 250, -1);
  I.bar(g, S, q.E, 86, 70, CREAM, true); I.bar(g, q.E, q.W, 56, 38, GOLD, true); const u = [q.W[0] - q.E[0], q.W[1] - q.E[1]], l = Math.hypot(...u), c = [q.E[0] + u[0] / l * 34, q.E[1] + u[1] / l * 34]; at(g, c[0], c[1], Math.atan2(u[1], u[0]), 1, () => rect(g, -20, -39, 40, 78, CREAM)); at(g, c[0], c[1], Math.atan2(u[1], u[0]), 1, () => rect(g, 12, -39, 8, 78, BLACK));
  combHand(g, q.W[0], q.W[1], Math.atan2(hy - q.W[1], hx - q.W[0]), 0.56);
}
// her hand and the comb, wherever his hair is
export function combHand(g, x, y, a, s, o = {}) { at(g, x, y, a, [s, -s], () => { hand(g, 'hold', 0, 0, 0, 1, { lw: 4.5, skin: o.skin, over: () => { rect(g, 40, -26, 196, 20, o.comb || CREAM); for (let i = 0; i < 12; i++) rect(g, 98 + i * 11.4, -8, 6.4, 46, o.comb || CREAM); } }); }); }

// ---------------------------------------------------------------- 5: breakfast. He's doing nothing at all
export const hairs = {
  slick: (g) => { fill(g, 'M72 -222Q40 -266 -20 -262Q-82 -248 -86 -176Q-84 -134 -62 -108L-44 -130Q-34 -176 -8 -186Q40 -190 72 -222Z', BLACK); cut(g, [50, -232, 0, -246, -52, -200], 6, CREAM); },
  egg: (g) => { fill(g, 'M-86 -150Q-86 -90 -62 -66L-40 -84Q-36 -120 -46 -150Q-66 -168 -86 -150Z', BLACK); },
  old: (g) => { fill(g, 'M-74 -206Q-88 -140 -58 -100L-34 -110Q-24 -140 -30 -166Q-40 -196 -22 -214Q-56 -232 -74 -206Z', CREAM); },
};
const tache = { point: (g, x, y) => fill(g, `M${x + 2} ${y - 14}L${x - 44} ${y - 2}L${x - 20} ${y - 22}L${x + 2} ${y - 20}Z`, BLACK), brush: (g, x, y) => fill(g, `M${x + 6} ${y - 18}L${x - 34} ${y - 20}L${x - 36} ${y - 2}L${x + 4} ${y - 4}Z`, CREAM) };
export const GUY = { buttons: { face: 'thin', hair: hairs.slick, moustache: tache.point, lid: 0.45, brow: 0.5 }, egg: { face: 'egg', hair: hairs.egg, lid: 0.35, brow: 0.2 }, blow: { face: 'old', hair: hairs.old, moustache: null, lid: 0.5, brow: 0.6, browC: CREAM } };
// a servant from the waist up, from the side. H: where his near hand is (in his own space, facing +x), H2 the far one
export function servant(g, who, x, y, s, flip, o = {}) {
  at(g, x, y, o.lean ?? 0, [flip ? -s : s, s], () => {
    const w = o.w ?? 1, S = [6 * w, 84], arm = (H, k, a) => { if (!H) return; const q = I.elbow([S[0] + (k ? 26 : 0), S[1]], H, 176, 170, o.bend ?? 1); I.bar(g, [S[0] + (k ? 26 : 0), S[1]], q.E, 74, 60, k ? RED : BLACK, true); I.bar(g, q.E, q.W, 60, 44, k ? RED : BLACK, true); const an = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]); at(g, q.W[0], q.W[1], an, 1, () => rect(g, -26, -25, 24, 50, GOLD)); hand(g, o.grip || 'pinch', q.W[0], q.W[1], a ?? an, [0.74, (o.palm ?? 1) * 0.74], { skin: CREAM, lw: 5, over: k ? null : o.over }); };
    arm(o.H2, 1, o.a2);
    fill(g, `M${-84 * w} 70Q${-70 * w} 6 -40 0L30 0Q${74 * w} 16 ${84 * w} 110L${(o.belly ?? 92) * w} 560L${(o.belly ?? 92) * w} 1300H${-104 * w}V560Z`, BLACK); fill(g, 'M-46 10L-40 -26L26 -22L34 14L0 26Z', CREAM); fill(g, `M22 12L${40 * w} 24L${(o.belly ?? 92) * w * 0.86} 300L${56 * w} 300Z`, GOLD);
    at(g, 0, 0, o.nod ?? 0, 1, () => side(g, { shade: BLACK, ...GUY[who], ...(o.face || {}) })); fill(g, 'M-52 8L-46 -20Q-8 0 28 -18L36 14Q0 34 -52 8Z', CREAM);
    arm(o.H, 0, o.a);
  });
}
// a gloved hand lying flat on a table, from the front. k: 1 or -1, which hand
export const flat = (g, x, y, k, s = 1) => at(g, x, y, 0, [k * s, s], () => { fill(g, 'M-50 -78H30L36 -34H-54Z', BLACK); rect(g, -54, -42, 90, 12, GOLD); fill(g, 'M-50 -34H32Q48 -18 50 26Q50 44 38 44H-40Q-58 40 -58 10Z', CREAM); for (const x0 of [-32, -8, 16]) fill(g, `M${x0} 2L${x0 + 5} 2L${x0 + 6} 44H${x0 - 1}Z`, BLACK); fill(g, 'M32 -34Q66 -20 70 12Q72 30 58 30Q48 22 46 6L32 -10Z', CREAM); fill(g, 'M36 -10L47 6L50 26L44 30L38 6Z', BLACK); });
SHOTS.breakfast = (g, t) => {
  const T = twos(t), TY = 1330; rect(g, 0, 0, 1080, 1920, BLACK);
  I.sunburst(g, 540, 690, 312, GOLD, { n: 40, w: 58, long: 3.6, short: 2.2, inner: RED });
  general(g, 540, 920, 0.88, { legs: false, head: { lid: 0.5 } });
  for (const k of [-1, 1]) at(g, 540, 920, 0, [k * 0.88, 0.88], () => { fill(g, 'M286 92L352 126C384 150 396 250 398 340L372 500L250 520L262 420L302 340Z', k > 0 ? GOLD : CREAM); });
  rect(g, 0, TY, 1080, 700, RED); rect(g, 0, TY + 56, 1080, 18, GOLD); for (let i = 0; i < 18; i++) rect(g, -8 + i * 62, TY + 72, 34, 92, GOLD);
  for (const k of [-1, 1]) flat(g, 540 + k * 262, TY + 6, k, 1);
  const c = t % 1.5, up = c < 0.5 ? (c % 0.25 < 0.1 ? 0 : 1) : 1, off = c > 0.5, blow = c > 0.95;          // tap, tap, off with the top, and he blows on it
  egg(g, 540, TY + 8, off, t);
  servant(g, 'buttons', 150, 870, 1.08, false, { H: [262, 150 + Math.sin(T * 9) * 4], a: 0.2, H2: [250, 196], a2: -0.05, lean: 0.09, w: 0.86, nod: 0.10 });
  servant(g, 'egg', 936, 960, 1.16, true, { H: [236, 196 - up * 34], a: 0.62 - up * 0.2, belly: 150, w: 1.14, nod: 0.16, grip: 'hold', palm: 1, face: { mouth: blow ? 'blow' : 'flat' }, over: () => { poly(g, [[30, -22], [250, -34], [262, -22], [250, -12], [30, -8]], CREAM); } });
  combHand(g, 760 + Math.sin(T * 7) * 12, 560 + Math.sin(T * 7) * 16, Math.PI + 0.35, 0.78);
  word(g, 'BUTTON GUY', 84, TY + 196, 62, CREAM); word(g, 'EGG GUY', 950, TY + 196, 62, CREAM, { align: 'r' });
};
const spoon = (g) => { rect(g, 60, -8, 130, 10, GOLD); oval(g, 212, -4, 34, 17, GOLD); oval(g, 212, -9, 24, 10, CREAM); };
export function egg(g, x, y, off, t = 0, o = {}) { at(g, x, y, 0, o.s ?? 1, () => { if (o.cup !== false) if (!off) { fill(g, 'M-54 -60Q-52 -156 0 -164Q52 -156 54 -60Q46 -30 0 -28Q-46 -30 -54 -60Z', GOLD); fill(g, 'M-44 -78Q-42 -140 -8 -152Q-30 -120 -30 -72Z', CREAM); } else { fill(g, 'M-53 -92H53L54 -60Q46 -30 0 -28Q-46 -30 -54 -60Z', GOLD); oval(g, 0, -92, 53, 14, CREAM); oval(g, 0, -92, 34, 8, GOLD); } if (o.cup !== false) { fill(g, 'M-58 -62H58Q54 0 16 6V20H46V36H-46V20H-16V6Q-54 0 -58 -62Z', BLACK); rect(g, -40, -48, 8, 26, CREAM); } }); }
import * as Kt from './kitchen.js'; import { herHead, INKS, DAY } from './her.js';
SHOTS.last = (g, t) => { const T = twos(t); Kt.room(g, { k: 0, shut: 0 }); Kt.calendar(g, 838, 430, 1.05); Kt.feetUp(g, T, { knife: Math.sin(T * 6) }); };
SHOTS.heads = (g, t) => { rect(g, 0, 0, 1080, 960, RED); rect(g, 0, 960, 1080, 960, Kt.K.wall); at(g, 420, 860, 0, 2.6, () => herHead(g, INKS, {})); at(g, 420, 1840, 0, 2.6, () => herHead(g, DAY, {})); };
