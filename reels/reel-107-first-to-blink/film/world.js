// world.js: the salt, the sky, the two armies, and everything that stands on the salt.
import { C, ink, thru as T, oval, box, poly, draw, stroke, flat, at, lerp, clamp, rnd, limb, within, family, TAU, W, H, wash, elbow, pen } from './line.js';
const F = 3.2, THIN = 2.6;

// light: 'day', 'night' or 'dawn'. Only the sky, the salt and the far things change: there's no shading to change
export const LIGHT = { day: { sky: C.SKY, salt: C.SALT, crack: ink('#cfc7b2') }, night: { sky: ink('#23396f'), salt: C.SALT, crack: ink('#cfc7b2') }, dawn: { sky: ink('#f7c9a8'), salt: ink('#eef0f6'), crack: ink('#b9c0d4') }, tue: { sky: C.SKY, salt: C.SALT, crack: ink('#cfc7b2') } };
// the ground as a camera sees it: cam = { hy: the horizon on the page, f: how long the lens is, h: how high the eye is, in metres }.
// on(cam, X, Z) is where a point X metres to the right and Z metres away lands, and how many pixels a metre is there
export const on = (cam, X, Z) => { const k = cam.f / Z; return [W / 2 + (X - (cam.x ?? 0)) * k, cam.hy + cam.h * k, k]; };
// salt dries into plates with five to seven sides; they get smaller the further they are
export function salt(g, cam, light = 'day', o = {}) {
  const K = LIGHT[light], bottom = o.bottom ?? H + 30; g.fillStyle = K.salt; g.fillRect(-20, cam.hy, W + 40, bottom - cam.hy);
  const size = o.size ?? 1.5, zn = Math.max(0.35, cam.f * cam.h / (bottom - cam.hy)), zf = Math.min(o.far ?? 1e9, size * cam.f * cam.h / 15 / Math.max(0.5, cam.h * 0.35)), sq = size * 0.866, r0 = Math.floor(zn / sq) - 1, r1 = Math.ceil(zf / sq), V = (i, r, q) => { const j = (n) => (rnd(i * 12.9 + r * 78.2 + q * 3.3 + n + (o.seed ?? 0)) - 0.5) * size * 0.34; return q ? [(i + (r % 2 ? 0.5 : 0)) * size + j(1), (r + 2 / 3) * sq + j(2)] : [(i + (r % 2 ? 0 : 0.5)) * size + j(3), (r + 1 / 3) * sq + j(4)]; };
  const line = (A, B) => { if (A[1] < 0.3 || B[1] < 0.3) return; const p = on(cam, A[0], A[1]), q = on(cam, B[0], B[1]); if (Math.max(p[0], q[0]) < -30 || Math.min(p[0], q[0]) > W + 30) return; if (Math.hypot(p[0] - q[0], (p[1] - q[1]) * 3) < 13) return; const mx = (p[0] + q[0]) / 2 + (rnd(A[0] * 9 + B[1]) - 0.5) * 0.1 * (q[1] - p[1]), my = (p[1] + q[1]) / 2 + (rnd(B[0] * 7 + A[1]) - 0.5) * 0.06 * Math.abs(q[0] - p[0]); stroke(g, T([[p[0], p[1]], [mx, my], [q[0], q[1]]]), THIN, K.crack); };
  for (let r = r0; r < r1; r++) { const z = (r + 1) * sq, half = (W / 2 + 60) * z / cam.f + size, c = cam.x ?? 0, i0 = Math.floor((c - half) / size) - 1, i1 = Math.ceil((c + half) / size) + 1; for (let i = i0; i <= i1; i++) { const lo = V(i, r, 0), hi = V(i, r, 1); if (r % 2) { line(V(i, r, 0), V(i, r, 1)); line(V(i, r, 0), V(i - 1, r, 1)); } else { line(V(i, r, 0), V(i, r, 1)); line(V(i, r, 0), V(i + 1, r, 1)); } line(hi, r % 2 ? V(i, r + 1, 0) : V(i - 1, r + 1, 0)); void lo; } }
  stroke(g, poly([[-20, cam.hy], [W + 20, cam.hy]], false), 4, o.line);
}
export const sun = (g, x, y, r = 78) => draw(g, oval(x, y, r), C.YELLOW);
export const moon = (g, x, y, r = 66) => { draw(g, oval(x, y, r), ink('#f4f0dc')); flat(g, oval(x - r * 0.3, y - r * 0.2, r * 0.2), ink('#dcd6bd')); flat(g, oval(x + r * 0.25, y + r * 0.3, r * 0.14), ink('#dcd6bd')); flat(g, oval(x + r * 0.2, y - r * 0.45, r * 0.1), ink('#dcd6bd')); };
export function stars(g, hy, n = 90, seed = 5) { g.fillStyle = ink('#fdf8e4'); for (let i = 0; i < n; i++) { const x = rnd(seed + i * 1.7) * W, y = rnd(seed + i * 3.1) * (hy - 30), r = 1.6 + rnd(i * 2.3) * 2.2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }

// ---------------------------------------------------------------- soldiers, seen from the front. 0,0 is the ground between the feet; a man is 175 high
// theirs: a long violet coat, a high collar, a smooth helmet, arms at the seams, all alike. Ours: pea green, any hat they like, any way of standing
const FAR1 = ink('#3a2b60'), FAR2 = ink('#5f6424');
const seg2 = (a, b, c, d) => [{ p: [[a, b], [c, d]], z: false }];
const SKINS = [C.THEM, C.HER, C.HIM, C.HER2, C.MAG];
export function theirs(g, o = {}) {
  const w = o.w ?? F, skin = SKINS[Math.floor((o.seed ?? 0) * 4.99)], c = C.THEIRS, ln = o.ln || C.INK;
  draw(g, T([[-15, -44, 1], [-14, -6, 1], [-21, 0, 1], [-3, 0, 1], [-3, -44, 1]], true), C.DARK, { w, line: ln }); draw(g, T([[15, -44, 1], [14, -6, 1], [21, 0, 1], [3, 0, 1], [3, -44, 1]], true), C.DARK, { w, line: ln });
  draw(g, T([[-19, -28, 1], [-17, -90], [-22, -138], [-9, -147, 1], [9, -147, 1], [22, -138], [17, -90], [19, -28, 1]], true), c, { w, line: ln });
  if (!o.far) { stroke(g, poly([[0, -146], [0, -28]], false), w, ln); draw(g, T([[-22, -136], [-26, -104], [-24, -76], [-18, -76], [-18, -110]], true), c, { w, line: ln }); draw(g, T([[22, -136], [26, -104], [24, -76], [18, -76], [18, -110]], true), c, { w, line: ln }); draw(g, box(-25, -77, 8, 9), C.WHITE, { w: 2 }); draw(g, box(17, -77, 8, 9), C.WHITE, { w: 2 }); for (let i = 0; i < 4; i++) flat(g, oval(5, -128 + i * 17, 1.9), C.WHITE); }
  draw(g, T([[-9, -165, 1], [-8, -152], [0, -148], [8, -152], [9, -165, 1]], true), skin, { w, line: ln }); draw(g, T([[-11, -146, 1], [-10, -154, 1], [0, -151], [10, -154, 1], [11, -146, 1]], true), c, { w, line: ln });
  draw(g, T([[-12, -161, 1], [-11, -171], [-5, -177], [5, -177], [11, -171], [12, -161, 1]], true), c, { w, line: ln });
  if (o.near) { stroke(g, T([[0, -159], [-2, -155.5], [1, -155]]), 2, ln); stroke(g, seg2(-3, -152.5, 3, -152.5), 2, ln); }
  if (o.eyes) { flat(g, oval(-3.6, -159, 1.15 * (o.scared ? 1.5 : 1)), C.INK); flat(g, oval(3.6, -159, 1.15 * (o.scared ? 1.5 : 1)), C.INK); }
}
export function ours(g, o = {}) {
  const s = o.seed ?? 0, r = (q) => rnd(s * 91 + q), w = o.w ?? F, skin = SKINS[Math.floor(r(1) * 4.99)], c = C.OURS, k = 0.9 + r(2) * 0.17, fat = 0.9 + r(3) * 0.5, lean = (r(4) - 0.5) * 0.12, hat = Math.floor(r(5) * 4), ln = o.ln || C.INK;
  at(g, 0, 0, lean * 0.3, [1, k], () => {
    draw(g, T([[-14, -44, 1], [-15, -6, 1], [-23, 0, 1], [-4, 0, 1], [-3, -44, 1]], true), C.DARK, { w, line: ln }); draw(g, T([[14, -44, 1], [16, -6, 1], [24, 0, 1], [5, 0, 1], [3, -44, 1]], true), C.DARK, { w, line: ln });
    draw(g, T([[-19 * fat, -34, 1], [-20 * fat, -84], [-21, -134], [-9, -145, 1], [9, -145, 1], [21, -134], [20 * fat, -84], [19 * fat, -34, 1]], true), c, { w, line: ln });
    if (!o.far) { stroke(g, T([[1, -144], [3, -90], [0, -34]]), w, ln); const pk = r(6) > 0.4; for (const q of [-1, 1]) { if (pk) { draw(g, T([[q * 21, -134], [q * 29, -108], [q * 24 * fat, -82], [q * 14, -78], [q * 17, -104]], true), c, { w, line: ln }); } else { draw(g, T([[q * 21, -134], [q * 27, -104], [q * 25, -74], [q * 18, -74], [q * 17, -108]], true), c, { w, line: ln }); draw(g, oval(q * 21.5, -70, 4.6), skin, { w: 2 }); } } for (let i = 0; i < 3; i++) flat(g, box(-4, -124 + i * 24, 9, 3.4), C.WOOD); }
  });
  at(g, lean * 40, -146 * k, lean, 1, () => {
    draw(g, T([[-9, -19, 1], [-8, -5], [0, 0], [8, -5], [9, -19, 1]], true), skin, { w, line: ln }); if (r(7) > 0.45) draw(g, T([[-12, 3, 1], [-10, -5], [0, -3], [10, -5], [12, 3, 1], [0, 7]], true), [ink('#4f8a8b'), C.WHITE, ink('#d9a441')][Math.floor(r(8) * 2.99)], { w, line: ln });
    if (hat === 0) draw(g, T([[-11, -14, 1], [-11, -24], [0, -33], [11, -24], [11, -14, 1]], true), C.OURS2, { w, line: ln }); else if (hat === 1) { draw(g, T([[-10, -17, 1], [-9, -27], [0, -30], [9, -27], [10, -17, 1]], true), c, { w, line: ln }); draw(g, T([[-17, -16, 1], [0, -20], [17, -16, 1], [0, -14]], true), c, { w, line: ln }); } else if (hat === 2) { draw(g, T([[-11, -12, 1], [-12, -24], [0, -32], [12, -24], [11, -12, 1]], true), ink('#c9a54e'), { w, line: ln }); } else { draw(g, T([[-10, -14, 1], [-10, -25], [0, -29], [10, -25], [10, -14, 1], [0, -20]], true), C.DARK, { w, line: ln }); }
    if (o.near) { stroke(g, T([[0, -11], [-2, -7], [1, -6.6]]), 2, ln); if (r(9) <= 0.7) stroke(g, seg2(-3, -3.6, 3, -3.6), 2, ln); }
    if (o.eyes) { if (o.asleep) { stroke(g, poly([[-6, -10], [-2, -10]], false), 2); stroke(g, poly([[2, -10], [6, -10]], false), 2); } else { flat(g, oval(-3.6, -11, 1.15), C.INK); flat(g, oval(3.6, -11, 1.15), C.INK); } if (r(9) > 0.7) stroke(g, T([[-5, -5], [0, -6.5], [5, -5]]), 3, C.DARK); }
  });
}
// an army standing on the salt: rows from z0 metres away to z1, between x0 and x1 metres. back: how far they've stepped back
export function army(g, cam, fn, o) { const dz = o.dz ?? 1.7, dx = o.dx ?? 1.15, rows = Math.floor((o.z1 - o.z0) / dz); for (let r = rows; r >= 0; r--) { const z = o.z0 + r * dz + (o.back ?? 0), [, y, k] = on(cam, 0, z), px = 1.75 * k; if (px < 5) continue; const n = Math.ceil((o.x1 - o.x0) / dx); for (let i = 0; i <= n; i++) { const X = o.x0 + i * dx + (r % 2) * dx * 0.5, id = i * 7.13 + r * 3.77, s = rnd(id + (o.seed ?? 0)), lo = o.loose ?? 0, [x] = on(cam, X + (s - 0.5) * dx * lo + (o.dxm ?? 0), z); if (x < -40 || x > W + 40) continue; if (o.skip && o.skip(X, r, i)) continue; at(g, x, y + (o.hop ?? 0) * px * 0.02, 0, px / 175, () => fn(g, { seed: s, ln: px < 60 ? (fn === theirs ? FAR1 : FAR2) : C.INK, w: px < 30 ? 1.1 : px < 60 ? 1.6 : px < 90 ? 2.2 : px < 170 ? 2.8 : F, far: px < 46, eyes: px > 60, near: px > 170, scared: o.scared, ...(o.each ? o.each(i, r, s) : {}) })); } } }
// the same two armies, a long way off and facing each other. f: 1 faces right, -1 left; 0,0 is the ground; 175 high
export function sideOn(g, f, c, skin, o = {}) { const w = o.w ?? 2, ln = o.ln || C.INK, hat = o.hat || c, k = o.k ?? 1, lean = o.lean ?? 0; at(g, 0, 0, lean * f, [f, k], () => { draw(g, T([[-9, -44, 1], [-11, -5, 1], [-12, 0, 1], [6, 0, 1], [3, -6, 1], [4, -44, 1]], true), C.DARK, { w, line: ln }); draw(g, T([[-16, -30, 1], [-15, -96], [-17, -136], [-6, -147, 1], [6, -146, 1], [13, -130], [14, -86], [15, -30, 1]], true), c, { w, line: ln }); draw(g, T([[-4, -134], [-6, -104], [-2, -78], [5, -78], [4, -108], [5, -132]], true), c, { w, line: ln }); draw(g, T([[-8, -166, 1], [-8, -150], [0, -146], [8, -150], [9, -156, 1], [12, -157, 1], [9, -164, 1]], true), skin, { w, line: ln }); draw(g, T([[-11, -160, 1], [-11, -171], [-3, -178], [6, -175], [11, -163, 1]], true), hat, { w, line: ln }); }); }
// ranks of them on either side of a gap: rows along the salt, away from us
export function facing(g, cam, f, o) { const c = f > 0 ? C.THEIRS : C.OURS, far = f > 0 ? FAR1 : FAR2, rows = Math.floor((o.z1 - o.z0) / (o.dz ?? 2)); for (let r = rows; r >= 0; r--) { const z = o.z0 + r * (o.dz ?? 2), [, y, k] = on(cam, 0, z), px = 1.75 * k; for (let i = o.n ?? 26; i >= 0; i--) { const q = f > 0 ? rnd(i + r * 7) * 0.02 : (rnd(i * 3.1 + r * 7.7) - 0.5) * 0.9, X = -f * (o.gap + (o.open ?? 0) * (z - o.z0) + i * (o.dx ?? 1.5)) + (f < 0 ? q : 0) - (o.back ?? 0) * f, [x] = on(cam, X, z); if (x < -30 || x > W + 30) continue; const s = rnd(i * 5.3 + r * 2.9 + 1); at(g, x, y, 0, px / 175, () => sideOn(g, f, c, SKINS[Math.floor(s * 4.99)], { w: px < 34 ? 1.1 : px < 70 ? 1.7 : 2.6, ln: px < 64 ? far : C.INK, k: f > 0 ? 1 : 0.9 + s * 0.2, lean: f > 0 ? 0 : (s - 0.5) * 0.14, hat: f > 0 ? c : [C.OURS2, c, ink('#c9a54e'), C.DARK][Math.floor(s * 31) % 4] })); } } }
