// sets.js: the places in the film, built from geom.js, each with its camera, its sun and its windows. Read by the film and
// by the light simulator (tools/bake.mjs), so nothing here may touch the page. Metres, y up, the camera looks down -z.
// cam: shift moves the picture up or down, shiftX sideways, like the back of a view camera: uprights stay upright.
import { Room, toLin, rnd } from './geom.js';

export const S2 = (e, a) => { const E = e * Math.PI / 180, A = a * Math.PI / 180; return [-Math.cos(E) * Math.cos(A), Math.sin(E), -Math.cos(E) * Math.sin(A)]; };   // a sun e degrees up, on the left, a degrees behind the picture

// ------------------------------------------------------------------ things
export function chair(R, o, yaw, col = 0xb5532f) {              // a plain wooden kitchen chair, seat 0.45 up
  R.put(o, yaw, (r) => {
    const h = 0.45, w = 0.195, d = 0.190;
    for (const [x, z] of [[-1, 1], [1, 1]]) r.bar([x * w, 0, z * d], [x * w * 0.96, h - 0.02, z * d * 0.94], 0.016, col, 'matte', 0.019, 8);
    for (const x of [-1, 1]) { r.bar([x * w, 0, -d - 0.03], [x * w * 0.97, h, -d], 0.016, col, 'matte', 0.019, 8); r.bar([x * w * 0.97, h, -d], [x * w * 0.92, 0.90, -d - 0.075], 0.019, col, 'matte', 0.014, 8); }
    r.box([0, h, 0], [0.215, 0.014, 0.205], col, 'matte', { t: 0xc9683c });
    for (const z of [-1, 1]) r.bar([-w, 0.20, z * d], [w, 0.20, z * d], 0.010, col, 'matte', 0.010, 6); for (const x of [-1, 1]) r.bar([x * w, 0.16, -d], [x * w, 0.16, d], 0.010, col, 'matte', 0.010, 6);
    r.put([0, 0.845, -d - 0.064], 0, (q) => q.box([0, 0, 0], [0.19, 0.050, 0.010], col), 8); r.put([0, 0.700, -d - 0.040], 0, (q) => q.box([0, 0, 0], [0.185, 0.026, 0.008], col), 8);
  });
}
export function bicycle(R, o, yaw, lean = 0, col = 0x2e5f8a) {  // along z, front wheel at +z, wheels on the floor
  R.put(o, yaw, (r) => r.put([0, 0, 0], 0, (b) => {
    const tyre = 0x23262a, steel = 0x9aa3a6, Rr = 0.335, L = 0.52, X = [0, 0, 1], Y = [0, 1, 0];
    for (const z of [-L, L]) { b.arc([0, Rr, z], X, Y, Rr, 0, 360, 0.017, tyre, 'matte', 30, 7); b.arc([0, Rr, z], X, Y, Rr - 0.022, 0, 360, 0.007, steel, 'matte', 30, 5); for (let i = 0; i < 14; i++) { const g = i / 14 * Math.PI * 2; b.bar([0, Rr, z], [0, Rr + Math.sin(g) * (Rr - 0.02), z + Math.cos(g) * (Rr - 0.02)], 0.0016, steel, 'matte', 0.0016, 4, false); } b.bar([-0.03, Rr, z], [0.03, Rr, z], 0.016, steel); }
    const bb = [0, 0.29, -0.06], seat = [0, 0.80, -0.20], head = [0, 0.86, 0.36], hb = [0, 0.74, 0.385], rear = [0, Rr, -L], front = [0, Rr, L];
    for (const [p, q, t] of [[bb, seat, 0.015], [seat, head, 0.014], [bb, hb, 0.017], [hb, [0, 0.95, 0.33], 0.017]]) b.bar(p, q, t, col, 'gloss');
    for (const x of [-0.045, 0.045]) { b.bar([x * 0.4, seat[1] - 0.05, seat[2]], [x, Rr, -L], 0.008, col, 'gloss', 0.007, 6); b.bar([x * 0.5, bb[1], bb[2]], [x, Rr, -L], 0.009, col, 'gloss', 0.007, 6); b.bar([x, 0.66, 0.40], [x, Rr, L], 0.011, col, 'gloss', 0.008, 6); b.bar([x * 0.2, hb[1], hb[2]], [x, 0.66, 0.40], 0.012, col, 'gloss', 0.011, 6); }
    b.bar([0, 0.95, 0.33], [0, 1.00, 0.315], 0.012, steel); b.wire([[-0.27, 1.02, 0.18], [-0.24, 1.03, 0.28], [-0.10, 1.00, 0.335], [0.10, 1.00, 0.335], [0.24, 1.03, 0.28], [0.27, 1.02, 0.18]], 0.0105, steel, 'gloss');
    for (const x of [-1, 1]) b.bar([x * 0.272, 1.018, 0.175], [x * 0.285, 1.012, 0.075], 0.016, 0x2a2320);
    b.bar(seat, [0, 0.90, -0.225], 0.011, steel); b.ball([0, 0.925, -0.235], 0.085, 0x3a2a22, 'matte', 12, 0.36); b.bar([0, 0.925, -0.20], [0, 0.920, -0.06], 0.050, 0x3a2a22, 'matte', 0.018, 10);
    b.arc(bb, X, Y, 0.095, 0, 360, 0.006, steel, 'matte', 20, 5); b.bar([0.045, bb[1], bb[2]], [0.055, bb[1] - 0.15, bb[2] + 0.07], 0.009, steel); b.bar([-0.045, bb[1], bb[2]], [-0.055, bb[1] + 0.15, bb[2] - 0.07], 0.009, steel); b.box([0.095, bb[1] - 0.15, bb[2] + 0.07], [0.042, 0.010, 0.030], tyre); b.box([-0.095, bb[1] + 0.15, bb[2] - 0.07], [0.042, 0.010, 0.030], tyre);
    b.arc([0, Rr, -L], X, Y, Rr + 0.035, 20, 170, 0.012, 0xd8d2c2, 'gloss', 16, 6); b.arc([0, Rr, L], X, Y, Rr + 0.035, 10, 150, 0.012, 0xd8d2c2, 'gloss', 16, 6);
    b.ball([0.10, 1.030, 0.325], 0.022, 0xd8c25a, 'gloss', 10, 0.8);
    // a wicker basket with somebody's newspaper in it
    for (const y of [0.80, 0.87, 0.94]) b.wire([[-0.13, y, 0.42], [-0.15, y, 0.66], [0.15, y, 0.66], [0.13, y, 0.42]], 0.006, 0xb98a4a); for (const x of [-0.14, -0.07, 0, 0.07, 0.14]) b.bar([x, 0.78, 0.655], [x * 1.05, 0.95, 0.665], 0.005, 0xb98a4a, 'matte', 0.005, 5); b.box([0, 0.782, 0.54], [0.135, 0.006, 0.115], 0xa87a3e);
  }, 0));
}
export function pot(R, o, r = 0.09, h = 0.16, col = 0xb65a38) { R.turned(o, [[0, 0], [r * 0.72, 0], [r, h], [r * 1.10, h], [r * 1.10, h + 0.025], [r * 0.92, h + 0.025], [r * 0.9, h * 0.9], [0, h * 0.9]], col, 'matte', 18); }
export function leafy(R, o, H, W, n, seed, cols = [0x3f7a45, 0x56924a, 0x2f6240], fruit = 0) {
  const k = rnd(seed); for (let i = 0; i < 3; i++) R.bar([o[0], o[1], o[2]], [o[0] + (k() - 0.5) * W * 0.5, o[1] + H * (0.8 + 0.2 * k()), o[2] + (k() - 0.5) * W * 0.5], 0.006, 0x5a7a3a, 'matte', 0.003, 5);
  for (let i = 0; i < n; i++) { const a = k() * 6.283, h = 0.12 + 0.88 * k(), rr = W * (0.25 + 0.75 * k()) * (0.55 + 0.45 * Math.sin(h * 2.6)), b = [o[0] + Math.cos(a) * rr * 0.35, o[1] + H * h, o[2] + Math.sin(a) * rr * 0.35], L = W * (0.45 + 0.35 * k()), dr = -0.35 + 0.55 * k(), wd = L * 0.24, c = cols[Math.floor(k() * cols.length)], tw = (k() - 0.5) * 0.7;
    R.sheet((u, v) => { const t = u, s = (v - 0.5) * 2 * wd * Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.04)); return [b[0] + Math.cos(a) * L * t - Math.sin(a) * s, b[1] + dr * L * t - 0.5 * L * t * t + s * tw, b[2] + Math.sin(a) * L * t + Math.cos(a) * s]; }, 4, 2, c); }
  for (let i = 0; i < fruit; i++) { const a = k() * 6.283, h = 0.25 + 0.6 * k(); R.ball([o[0] + Math.cos(a) * W * 0.42, o[1] + H * h, o[2] + Math.sin(a) * W * 0.42], 0.020 + 0.010 * k(), k() > 0.35 ? 0xc83a22 : 0xd88a2a, 'gloss', 10); }
}
export function carton(R, o, h, yaw, col = 0xb08550, open = 0) { R.put(o, yaw, (r) => { r.box([0, h[1], 0], h, col, 'matte', { t: 0xc29a62 }); r.box([0, h[1] * 2 + 0.0015, 0], [h[0] * 0.13, 0.001, h[2]], 0xd8c69a); if (open) r.sheet((u, v) => [h[0] * (2 * u - 1), h[1] * 2 + 0.10 * v, h[2] + 0.07 * v], 1, 1, 0xc29a62); }); }
export function brolly(R, top, len, col, seed) {                 // a wet umbrella, shut, hanging by its hook
  const k = rnd(seed); R.arc([top[0], top[1] - 0.045, top[2]], [1, 0, 0], [0, 1, 0], 0.030, -20, 200, 0.008, 0x5a3a22, 'gloss', 10, 6); R.bar([top[0] - 0.028, top[1] - 0.055, top[2]], [top[0] - 0.02, top[1] - len, top[2]], 0.006, 0x8a8f92);
  R.turned([top[0] - 0.024, top[1] - len + 0.03, top[2]], [[0.006, 0], [0.020, 0.06], [0.040, len * 0.36], [0.052, len * 0.62], [0.046, len * 0.72], [0.012, len * 0.80]], col, 'matte', 12, 1, 0.8);
}
export function shirt(R, o, col, w = 0.46, h = 0.62, seed = 1) { const k = rnd(seed)() * 6; R.sheet((u, v) => { const x = (u - 0.5) * w * (1 + 0.10 * v), sl = v < 0.34 ? (Math.abs(u - 0.5) > 0.40 ? 1 : 0) : 0; return [o[0] + 0.030 * Math.sin(u * 11 + k) * (0.35 + v), o[1] - h * v - 0.05 * Math.sin(Math.PI * u) * (1 - v) - 0.02 * sl, o[2] + x]; }, 14, 8, col); }
export function alarm(R, o, open = 1, side = 1, C1 = 0xd9d6c8, C2 = 0xe2dfd2) {                // the round thing on the ceiling: a base, and its cover hanging from the hinge
  R.turned([o[0], o[1] - 0.030, o[2]], [[0, 0.006], [0.050, 0.004], [0.057, 0.012], [0.058, 0.030]], C1, 'matte', 22);
  if (open) { R.box([o[0], o[1] - 0.0245, o[2]], [0.014, 0.0030, 0.026], 0x2b2d2e); R.wire([[o[0] + 0.012, o[1] - 0.028, o[2]], [o[0] + 0.022, o[1] - 0.052, o[2] + 0.012], [o[0] + 0.012, o[1] - 0.070, o[2] + 0.018]], 0.0018, 0xb3271e, 'matte', 5); R.wire([[o[0] + 0.006, o[1] - 0.028, o[2] + 0.004], [o[0] + 0.010, o[1] - 0.058, o[2] + 0.016], [o[0] + 0.004, o[1] - 0.072, o[2] + 0.018]], 0.0018, 0x1c1c1e, 'matte', 5);
    R.put([o[0] + side * 0.056, o[1] - 0.026, o[2]], 0, (r) => r.put([0, -0.056, 0], 0, (q) => { q.bar([-0.008, 0, 0], [0.008, 0, 0], 0.056, C2, 'matte', 0.050, 22); }, 0)); }
  else R.turned([o[0], o[1] - 0.052, o[2]], [[0, 0], [0.040, 0.002], [0.055, 0.012], [0.057, 0.030]], 0xe2dfd2, 'matte', 22);
}
export const NOTE = { at: [0.35, 0.4665, -4.72], yaw: 24 };

// ------------------------------------------------------------------ 1 · the corridor. One frame, four lights
const C0 = { x0: -1.15, x1: 1.15, H: 2.60, z0: 1.2, z1: -10.5, sill: 0.92, top: 2.22, wins: [-0.10, -1.95, -3.90, -5.70, -7.70, -9.55], ww: 0.96 };
export const DOORS = { 13: [-3.15, -4.00], 12: [-4.95, -5.80], 11: [-6.95, -7.80], 10: [-8.95, -9.80] };
const PAL = { up: 0xd3dfc9, dado: 0x3f8474, rail: 0x274f47, skirt: 0x274f47, floor: 0xa34a34, floor2: 0x8f3f2d, ceil: 0xdfe3d3, door: 0xd39a2c, frame: 0xe6e2cf, win: 0xeae7d6 };
function corridor(o = {}) {
  const R = new Room(), { x0, x1, H, z0, z1, sill, top, wins, ww } = C0, L = z0 - z1, dado = 1.02, night = o.time === 'night', eve = o.time === 'evening';
  // the floor: old boards, painted red
  const nb = 11, bw = (x1 - x0) / nb, k = rnd(4); for (let i = 0; i < nb; i++) { const c = toLin(PAL.floor).map((v, j) => v * (0.88 + 0.22 * k())); R.quad([x0 + i * bw + 0.003, 0, z0], [x0 + (i + 1) * bw - 0.003, 0, z0], [x0 + (i + 1) * bw - 0.003, 0, z1], [x0 + i * bw + 0.003, 0, z1], c, 'gloss'); } R.quad([x0, -0.004, z0], [x1, -0.004, z0], [x1, -0.004, z1], [x0, -0.004, z1], 0x3a1a14);
  // the ceiling; that evening, what came out of number 12 is all over it (a picture drawn in shots.js)
  R.quad([x0, H, z1], [x1, H, z1], [x1, H, z0], [x0, H, z0], PAL.ceil);
  if (eve) { const X = x1 - 0.0015; R.quad([x0, H - 0.001, -9.4], [x1, H - 0.001, -9.4], [x1, H - 0.001, -1.6], [x0, H - 0.001, -1.6], PAL.ceil, 'soot'); R.quad([X, 2.04, -7.20], [X, 2.04, -3.55], [X, H, -3.55], [X, H, -7.20], PAL.up, 'sootw'); R.quad([X, 1.02, -4.95], [X, 1.02, -4.20], [X, 2.04, -4.20], [X, 2.04, -4.95], PAL.up, 'soots', [[1, 0], [0, 0], [0, 1], [1, 1]]); R.quad([X, 1.02, -6.55], [X, 1.02, -5.80], [X, 2.04, -5.80], [X, 2.04, -6.55], PAL.up, 'soots');
    { const P = [[-0.24, 1.2], [-0.30, -0.6], [-0.26, -2.2], [-0.66, -3.4], [-0.98, -4.5], [-0.80, -5.6], [-0.12, -6.02], [0.70, -5.82], [1.30, -5.50], [2.2, -5.2]], Q = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < 7; j++) { const t = j / 7, f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); Q.push([f(0), 0.026, f(1)]); } } R.wire(Q, 0.027, 0xd9b878, 'matte', 8); } }
  // the left wall and its windows
  const holes = wins.map((z) => [z0 - z - ww / 2, sill, z0 - z + ww / 2, top]);
  R.wall([x0, 0, z0], [0, 0, -L], [0, dado, 0], PAL.dado, 'gloss', holes.map((h) => [h[0], h[1], h[2], dado])); R.wall([x0, dado, z0], [0, 0, -L], [0, H - dado, 0], PAL.up, 'matte', holes.map((h) => [h[0], 0, h[2], h[3] - dado]));
  for (const z of wins) { const a = z + ww / 2, b = z - ww / 2, t = 0.17, w = PAL.win; R.quad([x0, sill, a], [x0, sill, b], [x0 - t, sill, b], [x0 - t, sill, a], w); R.quad([x0, top, b], [x0, top, a], [x0 - t, top, a], [x0 - t, top, b], w); R.quad([x0, sill, b], [x0, top, b], [x0 - t, top, b], [x0 - t, sill, b], w); R.quad([x0 - t, sill, a], [x0 - t, top, a], [x0, top, a], [x0, sill, a], w);
    const X = x0 - t + 0.03, f = (c, h) => R.box(c, h, w); f([X, sill + 0.03, z], [0.022, 0.030, ww / 2]); f([X, top - 0.03, z], [0.022, 0.030, ww / 2]); f([X, (sill + top) / 2, a - 0.028], [0.022, (top - sill) / 2, 0.028]); f([X, (sill + top) / 2, b + 0.028], [0.022, (top - sill) / 2, 0.028]); f([X, (sill + top) / 2, z], [0.020, (top - sill) / 2, 0.018]); f([X, sill + (top - sill) * 0.66, z], [0.018, 0.016, ww / 2]);
    R.box([x0 + 0.045, sill - 0.018, z], [0.075, 0.018, ww / 2 + 0.05], w); R.quad([x0 - 0.5, 0.2, z + 1.4], [x0 - 0.5, 0.2, z - 1.4], [x0 - 0.5, 3.2, z - 1.4], [x0 - 0.5, 3.2, z + 1.4], night ? 0x18243a : eve ? 0x8f7fae : 0xcfe6ee, 'sky'); }
  R.box([x0 + 0.008, dado, (z0 + z1) / 2], [0.008, 0.016, L / 2], PAL.rail, 'gloss'); R.box([x0 + 0.010, 0.06, (z0 + z1) / 2], [0.010, 0.06, L / 2], PAL.skirt, 'gloss');
  // the right wall, its doors and their numbers
  const dh = 2.04, dl = Object.entries(DOORS).sort((a, b) => b[1][0] - a[1][0]), hr = dl.map(([, [a, b]]) => [a, b]);
  const segs = []; let zc = z0; for (const [a, b] of hr) { segs.push([zc, a]); zc = b; } segs.push([zc, z1]);
  for (const [a, b] of segs) { R.quad([x1, 0, b], [x1, 0, a], [x1, dado, a], [x1, dado, b], PAL.dado, 'gloss'); R.quad([x1, dado, b], [x1, dado, a], [x1, dh, a], [x1, dh, b], PAL.up); R.box([x1 - 0.008, dado, (a + b) / 2], [0.008, 0.016, (a - b) / 2], PAL.rail, 'gloss'); R.box([x1 - 0.010, 0.06, (a + b) / 2], [0.010, 0.06, (a - b) / 2], PAL.skirt, 'gloss'); }
  R.quad([x1, dh, z1], [x1, dh, z0], [x1, H, z0], [x1, H, z1], PAL.up);
  for (const [n, [a, b]] of dl) { const zc2 = (a + b) / 2, w = (a - b) / 2, open = (n === '12' && eve) || (n === '11' && night), X = x1 + 0.05, burnt = n === '12' && eve, FR = burnt ? 0x1d1716 : PAL.frame;
    for (const z of [a, b]) R.box([x1 - 0.004, dh / 2, z + (z === a ? 0.035 : -0.035)], [0.022, dh / 2 + 0.02, 0.035], FR); R.box([x1 - 0.004, dh + 0.035, zc2], [0.022, 0.035, w + 0.07], FR);
    R.quad([x1, 0, a], [X, 0, a], [X, dh, a], [x1, dh, a], FR); R.quad([X, 0, b], [x1, 0, b], [x1, dh, b], [X, dh, b], FR); R.quad([x1, dh, b], [x1, dh, a], [X, dh, a], [X, dh, b], FR);
    if (!open) { R.quad([X, 0.012, b], [X, 0.012, a], [X, dh, a], [X, dh, b], PAL.door, 'gloss'); for (const [y0, y1] of [[0.16, 0.86], [1.00, 1.90]]) for (const s of [-1, 1]) { const zz = zc2 + s * w * 0.47; R.box([X - 0.004, (y0 + y1) / 2, zz], [0.006, (y1 - y0) / 2, w * 0.36], 0xc38a24, 'gloss'); R.box([X - 0.010, (y0 + y1) / 2, zz], [0.004, (y1 - y0) / 2 - 0.05, w * 0.36 - 0.05], 0xdba636, 'gloss'); } R.ball([X - 0.045, 1.02, a - 0.075], 0.026, 0xc9b36a, 'gloss', 12); R.quad([X + 0.002, 0, b], [X + 0.002, 0, a], [X + 0.002, 0.013, a], [X + 0.002, 0.013, b], 0x0e0b0a); }
    else { const dp = 2.6, wc = n === '12' ? 0x171316 : 0xd9b98a, X2 = x1 + dp; R.quad([X, 0, a + 0.9], [X2, 0, a + 0.9], [X2, 0, b - 0.9], [X, 0, b - 0.9], n === '12' ? 0x151112 : 0x8a5a3a); R.quad([X2, 0, b - 0.9], [X2, 0, a + 0.9], [X2, 2.5, a + 0.9], [X2, 2.5, b - 0.9], wc); R.quad([X, 0, b - 0.9], [X2, 0, b - 0.9], [X2, 2.5, b - 0.9], [X, 2.5, b - 0.9], wc); R.quad([X2, 0, a + 0.9], [X, 0, a + 0.9], [X, 2.5, a + 0.9], [X2, 2.5, a + 0.9], wc); R.quad([X, 2.5, b - 0.9], [X2, 2.5, b - 0.9], [X2, 2.5, a + 0.9], [X, 2.5, a + 0.9], n === '12' ? 0x0c0a0b : 0xe8d8b8); R.put([X + 0.02, 0, b], 0, (r) => { r.box([0.425, dh / 2, 0.02], [0.425, dh / 2 - 0.01, 0.018], burnt ? 0x2a1a14 : PAL.door, 'gloss'); }); }
    // a small enamel sign that sticks out into the corridor, so you can read it from the end
    R.bar([x1, 1.84, b - 0.10], [x1 - 0.05, 1.84, b - 0.10], 0.005, 0x2d3336); R.box([x1 - 0.115, 1.84, b - 0.10], [0.068, 0.050, 0.004], 0xf2efe2, 'gloss', { f: 0xf2efe2 }); R.quad([x1 - 0.181, 1.792, b - 0.0955], [x1 - 0.049, 1.792, b - 0.0955], [x1 - 0.049, 1.888, b - 0.0955], [x1 - 0.181, 1.888, b - 0.0955], 0xffffff, 'no' + n); }
  // the end: a wall, a clock, the way to the stairs behind the camera
  R.quad([x0, 0, z1], [x1, 0, z1], [x1, dado, z1], [x0, dado, z1], PAL.dado, 'gloss'); R.quad([x0, dado, z1], [x1, dado, z1], [x1, H, z1], [x0, H, z1], PAL.up); R.box([0, dado, z1 + 0.008], [1.15, 0.016, 0.008], PAL.rail, 'gloss'); R.box([0, 0.06, z1 + 0.01], [1.15, 0.06, 0.01], PAL.skirt, 'gloss');
  R.quad([x1, 0, z0], [x0, 0, z0], [x0, dado, z0], [x1, dado, z0], PAL.dado, 'gloss'); R.quad([x1, dado, z0], [x0, dado, z0], [x0, H, z0], [x1, H, z0], PAL.up); { const a = -0.42, b = 0.62, Z = z0 - 0.004; R.quad([b, 0, Z], [a, 0, Z], [a, 2.12, Z], [b, 2.12, Z], eve ? 0x6b6180 : 0x5d6f74); for (const x of [a, b]) R.box([x, 1.07, z0 - 0.012], [0.036, 1.07, 0.014], PAL.frame); R.box([(a + b) / 2, 2.15, z0 - 0.012], [(b - a) / 2 + 0.036, 0.036, 0.014], PAL.frame); for (let i = 0; i < 5; i++) R.quad([b - 0.04, 0.17 * i, Z - 0.002], [a + 0.30 + i * 0.13, 0.17 * i, Z - 0.002], [a + 0.30 + i * 0.13, 0.17 * (i + 1), Z - 0.002], [b - 0.04, 0.17 * (i + 1), Z - 0.002], i % 2 ? 0x43394e : 0x4f4459); }
  if (!o.noClock) R.put([0.06, 1.86, z1 + 0.02], 0, (r) => { r.bar([0, 0, 0], [0, 0, 0.035], 0.215, 0x33393a, 'gloss', 0.215, 28); r.bar([0, 0, 0.03], [0, 0, 0.040], 0.190, 0xf3f0e4, 'matte', 0.190, 28); const [hh, mm] = o.clock || [7, 25], A = (g, l, w, z) => { const c = Math.sin(g), s = Math.cos(g); r.bar([-c * 0.02, -s * 0.02, z], [c * l, s * l, z], w, 0x1c1e20, 'matte', w * 0.7, 6); }; for (let i = 0; i < 12; i++) { const g = i / 12 * Math.PI * 2; r.bar([Math.sin(g) * 0.150, Math.cos(g) * 0.150, 0.042], [Math.sin(g) * 0.172, Math.cos(g) * 0.172, 0.042], 0.0055, 0x1c1e20, 'matte', 0.0055, 5); } A((hh % 12 + mm / 60) / 12 * Math.PI * 2, 0.095, 0.0085, 0.046); A(mm / 60 * Math.PI * 2, 0.145, 0.0060, 0.050); });
  // overhead: a pipe, a line with somebody's washing, the lamp, and the thing on the ceiling
  R.wire([[-0.86, H - 0.075, z0], [-0.86, H - 0.075, -8.3], [-0.86, H - 0.30, -8.6], [-0.86, H - 0.30, z1]], 0.030, 0x7f9488, 'gloss', 14); for (const z of [-2.2, -4.4, -6.6]) R.box([-0.86, H - 0.036, z], [0.034, 0.036, 0.012], 0xa3af9f);
  { const P = []; for (let i = 0; i <= 10; i++) P.push([-0.86 + 2.0 * i / 10, H - 0.12 - 0.07 * Math.sin(Math.PI * i / 10), -6.15]); R.wire(P, 0.0065, 0x6b5a48, 'matte', 6); R.box([1.14, H - 0.12, -6.15], [0.014, 0.022, 0.022], 0x6b5a48); }
  R.put([0, 0, 0], 0, () => { for (const [x, c, s, w] of [[-0.40, 0x7fa3b6, 3, 0.34], [0.02, 0xe7e3d6, 7, 0.38], [0.44, 0xc98f86, 9, 0.30]]) { R.put([x, H - 0.175, -6.15], 90, (r) => shirt(r, [0, 0, 0], c, w, 0.46, s)); for (const q of [-1, 1]) R.box([x + q * w * 0.42, H - 0.172, -6.142], [0.006, 0.020, 0.006], 0xd9b36a); } });
  R.wire([[0.02, H, -7.15], [0.02, H - 0.46, -7.15]], 0.004, 0x3a3a36, 'matte', 5); R.bar([0.02, H - 0.52, -7.15], [0.02, H - 0.44, -7.15], 0.020, 0x3a3a36); R.ball([0.02, H - 0.575, -7.15], 0.036, eve ? 0xffd9a0 : 0xe9e6d8, eve ? 'glow' : 'gloss', 14, 1.15);
  alarm(R, [0.38, H, -4.74], night ? 0 : 1, -1, eve ? 0x332c2e : 0xd9d6c8, eve ? 0x393133 : 0xe2dfd2);
  // on the floor
  if (!o.noBike) bicycle(R, [-0.905, 0, -4.30], 3, 0);
  for (const [i, z] of [[0, -3.90], [1, -5.70], [2, -7.70]]) for (const [j, dz] of [[0, 0.24], [1, -0.20]]) { if (i === 1 && j === 1) continue; pot(R, [x0 + 0.055, sill, z + dz], 0.062, 0.105, j ? 0xb65a38 : 0xcf7a48); leafy(R, [x0 + 0.055, sill + 0.09, z + dz], 0.42 + 0.10 * ((i + j) % 2), 0.17, 26, 20 + i * 5 + j, undefined, i < 2 ? 4 : 0); }
  carton(R, [0.86, 0, -8.35], [0.21, 0.17, 0.17], 6); carton(R, [0.90, 0.34, -8.33], [0.16, 0.12, 0.14], -9, 0xa87b48, 1); carton(R, [-0.86, 0, -9.3], [0.20, 0.22, 0.2], 12);
  R.put([-0.80, 0, -7.55], 10, (r) => { r.bar([0, 0, 0], [0.05, 1.32, -0.10], 0.088, 0x7e3b52, 'matte', 0.088, 16); r.bar([0.002, 0.10, -0.006], [0.004, 0.13, -0.012], 0.091, 0xd8c69a, 'matte', 0.091, 16); r.bar([0.04, 1.12, -0.084], [0.042, 1.15, -0.088], 0.091, 0xd8c69a, 'matte', 0.091, 16); });
  { const q = rnd(9); for (let i = 0; i < 16; i++) { const a = (q() - 0.5) * 60, x = 0.72 + (q() - 0.5) * 0.30, z = -6.32 + (q() - 0.5) * 0.34, c = [0xf0ece0, 0xe7dcc0, 0xd7e0e4, 0xf0ece0, 0xd9a48c][i % 5]; R.put([x, 0.004 + i * 0.0035, z], a, (r) => r.box([0, 0, 0], [0.075 + 0.04 * q(), 0.0015, 0.055 + 0.03 * q()], c)); } }
  { const w = 0x8a6238; R.put([0.88, 0, -4.42], -4, (r) => { for (const [x, z, a, b] of [[0, 0.15, 0.20, 0.008], [0, -0.15, 0.20, 0.008], [0.20, 0, 0.008, 0.15], [-0.20, 0, 0.008, 0.15]]) for (const y of [0.05, 0.16]) r.box([x, y, z], [a, 0.040, b], w); for (let i = 0; i < 8; i++) { const x = -0.13 + (i % 4) * 0.088, z = i < 4 ? 0.07 : -0.07; r.turned([x, 0.01, z], [[0.034, 0], [0.036, 0.16], [0.030, 0.20], [0.012, 0.25], [0.012, 0.30]], [0x2f5a3c, 0x57391f, 0x2f5a3c, 0x87a7a0][i % 4], 'gloss', 10); } }); }
  if (!o.noChair) chair(R, [0.35, 0, -4.74], -62);
  if (!o.noChair && !night && !o.noNote) R.put(NOTE.at, NOTE.yaw, (r) => { r.sheet((u, v) => [(u - 0.5) * 0.105, 0.001, (v - 0.5) * 0.074], 1, 1, 0xf6f2e2); r.sheet((u, v) => [(u - 0.5) * 0.105, 0.001 + 0.022 * v * (0.8 + 0.2 * u), (v - 0.5) * 0.074 * (1 - 0.05 * v)], 2, 3, 0xfbf8ec); });
  return R;
}

// ------------------------------------------------------------------ 2 · the tram. The near half empty, the far half full
export const TR = { x: 1.10, H: 2.22, z0: 0.9, z1: -9.0, sill: 0.94, top: 1.86, bay: 1.18, post: 0.13 };
function tram(o = {}) {
  const R = new Room(), T = TR, y0 = 0.44, yel = 0xeda11c, yel2 = 0xd9881a, cream = 0xf3e9cd, wood = 0xb0602a, wood2 = 0x8f4f22, steel = 0xaab2b0, n = Math.round((T.z0 - T.z1) / T.bay), L = T.z0 - T.z1, bay = L / n, eve = o.time === 'evening';
  const k = rnd(12); for (let i = 0; i < 9; i++) { const w = 2 * T.x / 9, c = toLin(0x5a6a78).map((v) => v * (0.85 + 0.3 * k())); R.quad([-T.x + i * w + 0.004, 0, T.z0], [-T.x + (i + 1) * w - 0.004, 0, T.z0], [-T.x + (i + 1) * w - 0.004, 0, T.z1], [-T.x + i * w + 0.004, 0, T.z1], c); } R.quad([-T.x, -0.006, T.z0], [T.x, -0.006, T.z0], [T.x, -0.006, T.z1], [-T.x, -0.006, T.z1], 0x2a211c);
  R.quad([-T.x, T.H, T.z1], [T.x, T.H, T.z1], [T.x, T.H, T.z0], [-T.x, T.H, T.z0], cream); for (let i = 0; i <= n; i++) R.box([0, T.H - 0.010, T.z0 - i * bay], [T.x, 0.010, 0.022], 0xd9c79a);     // ribs across the roof, one to a window
  for (const q of [-1, 1]) {
    const X = q * T.x, hol = []; for (let i = 0; i < n; i++) hol.push([i * bay + T.post / 2, T.sill, (i + 1) * bay - T.post / 2, T.top]);
    const W = (y, h, c, m, hs) => (q < 0 ? R.wall([X, y, T.z0], [0, 0, -L], [0, h, 0], c, m, hs) : R.wall([X, y, T.z1], [0, 0, L], [0, h, 0], c, m, hs.map((a) => [L - a[2], a[1], L - a[0], a[3]])));
    W(0, T.sill, yel2, 'gloss', []); W(T.sill, T.top - T.sill, yel, 'gloss', hol.map((h) => [h[0], 0, h[2], T.top - T.sill])); W(T.top, T.H - T.top, cream, 'matte', []);
    for (const h of hol) { const a = T.z0 - h[0], b = T.z0 - h[2], z = (a + b) / 2, X2 = X + q * 0.03; R.box([X2, T.sill, z], [0.045, 0.016, (a - b) / 2], cream); R.box([X2, T.top, z], [0.035, 0.014, (a - b) / 2], cream); for (const e of [a, b]) R.box([X2, (T.sill + T.top) / 2, e], [0.035, (T.top - T.sill) / 2, 0.014], cream); R.box([X2, T.sill + 0.62, z], [0.012, 0.010, (a - b) / 2], steel, 'gloss'); }
    if (!o.bare) { const a = q < 0 ? 3 : -34, b = q < 0 ? -34 : 3; R.quad([q * 3.2, -3, a], [q * 3.2, -3, b], [q * 3.2, 6, b], [q * 3.2, 6, a], eve ? 0xb39ac6 : 0xcfe5ea, 'sky'); const kk = rnd(q < 0 ? 5 : 8), tones = eve ? [0x8f7aa6, 0x7d6a96, 0xa08ab4] : [0xb9cdd0, 0xa9c0c5, 0xc9d6d2, 0xd9c7a6]; for (let z = 4; z > -34;) { const w = 1.4 + 2.2 * kk(), h = 1.2 + 1.9 * kk(), c = tones[Math.floor(kk() * tones.length)]; const A = q < 0 ? z : z - w, B = q < 0 ? z - w : z; R.quad([q * 3.1, -2, A], [q * 3.1, -2, B], [q * 3.1, h, B], [q * 3.1, h, A], c, 'sky'); z -= w + (kk() > 0.7 ? 0.6 : 0); } }
    // the bench: slats, a rounded front, a back that leans
    for (let i = 0; i < 6; i++) R.box([X - q * (0.075 + i * 0.066), y0 - (i === 5 ? 0.010 : 0), (T.z0 + T.z1) / 2], [0.028, 0.014, L / 2], i % 2 ? wood : 0xb66d34, 'gloss'); for (let i = 0; i < 4; i++) R.box([X - q * (0.035 - i * 0.006), 0.55 + i * 0.105, (T.z0 + T.z1) / 2], [0.012, 0.042, L / 2], i % 2 ? wood : 0xb66d34, 'gloss');
    for (let i = 0; i <= n; i++) { const z = T.z0 - i * bay; R.box([X - q * 0.22, y0 / 2, z - 0.1], [0.20, y0 / 2 - 0.014, 0.016], wood2); }
    R.bar([q * 0.56, 1.93, T.z0], [q * 0.56, 1.93, T.z1], 0.015, steel, 'gloss', 0.015, 10); for (let i = 0; i < n; i++) R.bar([q * 0.56, 1.93, T.z0 - (i + 0.5) * bay], [q * 0.56, T.H, T.z0 - (i + 0.5) * bay], 0.010, steel, 'gloss');
  }
  for (const [z, q] of [[-3.35, -1], [-3.35, 1], [-6.4, 1]]) R.bar([q * 0.56, 0, z], [q * 0.56, 1.93, z], 0.017, steel, 'gloss', 0.017, 10);
  // the far end: a wide window across the whole of it
  R.wall([-T.x, 0, T.z1], [2 * T.x, 0, 0], [0, T.H, 0], yel, 'gloss', [[0.10, 0.90, 2 * T.x - 0.10, 1.96]]); if (!o.bare) R.quad([-T.x, 0.7, T.z1 - 0.25], [T.x, 0.7, T.z1 - 0.25], [T.x, T.H, T.z1 - 0.25], [-T.x, T.H, T.z1 - 0.25], eve ? 0xb39ac6 : 0xd6e8ea, 'sky'); for (const x of [-0.36, 0.36]) R.box([x, 1.43, T.z1 - 0.01], [0.018, 0.53, 0.014], cream); for (const y of [0.90, 1.96]) R.box([0, y, T.z1 + 0.005], [T.x - 0.09, 0.016, 0.030], cream);
  R.quad([T.x, 0, T.z0], [-T.x, 0, T.z0], [-T.x, T.H, T.z0], [T.x, T.H, T.z0], 0xb79a4a);
  for (let i = 0; i < 6; i++) { const z = -0.4 - i * 1.5; R.turned([0, T.H - 0.055, z], [[0, 0], [0.060, 0.006], [0.082, 0.030], [0.088, 0.055]], eve ? 0xffe0a8 : 0xf4efdc, eve ? 'glow' : 'matte', 56); }
  if (!o.bare) R.quad([-6, -4, -33], [6, -4, -33], [6, 8, -33], [-6, 8, -33], eve ? 0xb39ac6 : 0xcfe5ea, 'sky');
  if (!eve) R.quad([-3.0, -3, -1.75], [-3.0, -3, -16], [-3.0, 7, -16], [-3.0, 7, -1.75], 0x000000, 'cast');   // the building the tram is passing: it keeps the far end in the shade
  if (!o.noStraps) for (const q of [-1, 1]) for (let i = 0; i < 6; i++) strap(R, [q * 0.56, 1.93, -0.98 - i * 1.18], 0);
  return R;
}
export function strap(R, o, a) {                                     // a leather strap and a rounded triangle to hold on to
  const c = Math.cos(a), s = Math.sin(a), P = (d, x = 0, z = 0) => [o[0] + s * d + c * x, o[1] - c * d + s * x, o[2] + z]; R.bar(P(-0.018), P(0.13), 0.0100, 0x7a5230, 'matte', 0.0090, 8); R.box(P(0.135), [0.015, 0.009, 0.010], 0xaab2b0, 'gloss');
  const Q = []; for (let i = 0; i <= 30; i++) { const t = i / 30 * Math.PI * 2, r = 0.053 * (1 + 0.15 * Math.cos(3 * t)); Q.push(P(0.204 - r * Math.cos(t) * 0.98, r * Math.sin(t))); } R.wire(Q, 0.0068, 0x8a5c34, 'matte', 8);
}
const TRAM = { cam: { pos: [0.42, 1.46, 0.75], look: [0.42, 1.46, -5], fov: 38, shift: -0.30, shiftX: -0.13 }, probes: { him: [0.55, 1.10, -2.40], crowd: [0, 1.4, -5.6], back: [0, 1.4, -7.6], left: [-0.6, 1.1, -3.0] }, bounces: 4, box: [[-1.35, 0, -9.1], [1.35, 2.3, 0.9]] };
const tramWin = (L) => [-1, 1].map((q) => ({ o: [q * (TR.x + 0.10), TR.sill, TR.z0], u: [0, 0, TR.z1 - TR.z0], v: [0, TR.top - TR.sill, 0], L, up: 1 }));

// ------------------------------------------------------------------ 3 · the bathroom. The mirror is a window into the same room the other way round
export const BA = { zm: -1.0, mx: 0.275, my0: 1.07, my1: 1.93, x0: -0.95, x1: 1.15, z1: -3.05, H: 2.55 };
function bathroom(o = {}) {
  const R = new Room(), B = BA, tile = 0x4f9c89, gr = 0xdfe9dd;
  // the wall the mirror hangs on: in shade, because the sun comes from behind it
  R.wall([-1.3, 0, B.zm], [2.6, 0, 0], [0, 2.7, 0], tile, 'shadetiles', [[1.3 - B.mx, B.my0, 1.3 + B.mx, B.my1]]);
  for (const [c, h] of [[[0, B.my1 + 0.013, B.zm + 0.012], [B.mx + 0.026, 0.013, 0.016]], [[0, B.my0 - 0.013, B.zm + 0.012], [B.mx + 0.026, 0.013, 0.016]], [[-B.mx - 0.013, (B.my0 + B.my1) / 2, B.zm + 0.012], [0.013, (B.my1 - B.my0) / 2, 0.016]], [[B.mx + 0.013, (B.my0 + B.my1) / 2, B.zm + 0.012], [0.013, (B.my1 - B.my0) / 2, 0.016]]]) R.box(c, h, 0xf2ead2, 'shade');
  // the shelf and what's on it
  R.box([0, B.my0 - 0.062, B.zm + 0.065], [0.36, 0.008, 0.065], 0xe9f0ea, 'shadegloss'); R.turned([0.205, B.my0 - 0.054, B.zm + 0.075], [[0.030, 0], [0.034, 0.085], [0.031, 0.085], [0.028, 0.006], [0, 0.006]], 0xc9432e, 'shadegloss', 40);
  R.turned([-0.215, B.my0 - 0.054, B.zm + 0.070], [[0, 0], [0.033, 0], [0.036, 0.012], [0.036, 0.040], [0.030, 0.046], [0.030, 0.058], [0, 0.060]], 0x2c5c86, 'shadegloss', 40); R.turned([-0.125, B.my0 - 0.054, B.zm + 0.078], [[0.012, 0], [0.018, 0.004], [0.018, 0.095], [0.008, 0.112], [0.008, 0.125], [0, 0.126]], 0xe9e2cf, 'shadegloss', 40);
  R.sheet((u, v) => [0.03 + 0.100 * u, B.my0 - 0.054 + 0.012 * Math.sin(Math.PI * v) + 0.010 * u, B.zm + 0.045 + 0.034 * v], 3, 5, 0xe9ece6, 'shade');
  R.turned([0, 0.62, B.zm + 0.24], [[0.05, 0], [0.16, 0.06], [0.24, 0.16], [0.262, 0.215], [0.250, 0.220], [0.225, 0.17], [0.05, 0.10]], 0xf0f1e8, 'shadegloss', 26, 1.12, 0.9); for (const x of [-0.10, 0.10]) { R.bar([x, 0.835, B.zm + 0.055], [x, 0.885, B.zm + 0.055], 0.012, 0xb4bcba, 'shadegloss'); R.bar([x - 0.03, 0.892, B.zm + 0.055], [x + 0.03, 0.892, B.zm + 0.055], 0.009, 0xb4bcba, 'shadegloss'); } R.wire([[0, 0.835, B.zm + 0.05], [0, 0.93, B.zm + 0.06], [0, 0.94, B.zm + 0.14], [0, 0.90, B.zm + 0.16]], 0.011, 0xb4bcba, 'shadegloss', 10);
  // through the glass: the room behind her
  const z0 = B.zm - 0.001, z1 = B.z1, zl = z0 - z1, wA = [0.02, 1.16, 0.62, 2.28], wB = [1.02, 1.16, 1.62, 2.28];
  R.wall([B.x0, 0, z0], [0, 0, -zl], [0, B.H, 0], tile, 'tiles', [wA, wB]); R.wall([B.x1, 0, z1], [0, 0, zl], [0, B.H, 0], tile, 'tiles'); R.quad([B.x0, B.H, z1], [B.x1, B.H, z1], [B.x1, B.H, z0], [B.x0, B.H, z0], 0xe6ebdd); R.quad([B.x0, 0, z0], [B.x1, 0, z0], [B.x1, 0, z1], [B.x0, 0, z1], 0xb9563c); R.quad([B.x1, 0, z0], [B.x0, 0, z0], [B.x0, B.my0, z0], [B.x1, B.my0, z0], tile);
  R.wall([B.x0, 0, z1], [B.x1 - B.x0, 0, 0], [0, B.H, 0], tile, 'tiles', [[0.10, 0, 0.92, 2.06]]);
  R.quad([B.x0 + 0.10, 0, z1 - 0.03], [B.x0 + 0.92, 0, z1 - 0.03], [B.x0 + 0.92, 2.06, z1 - 0.03], [B.x0 + 0.10, 2.06, z1 - 0.03], 0xd9a12c, 'gloss'); for (const [a, b, c, d] of [[0.18, 1.12, 0.48, 1.94], [0.55, 1.12, 0.85, 1.94]]) R.box([B.x0 + (a + c) / 2, (b + d) / 2, z1 - 0.022], [(c - a) / 2, (d - b) / 2, 0.006], 0xc98f22, 'gloss'); for (const x of [0.07, 0.95]) R.box([B.x0 + x, 1.04, z1 + 0.012], [0.035, 1.04, 0.016], 0xe9e6d3); R.box([B.x0 + 0.51, 2.10, z1 + 0.012], [0.475, 0.035, 0.016], 0xe9e6d3); R.ball([B.x0 + 0.86, 1.02, z1 + 0.02], 0.024, 0xd8c66e, 'gloss');
  // (the towel and its rail are drawn: mirror.js)
  for (const [w, k] of [[wA, 1], [wB, 1]]) { const a = z0 - w[0], b = z0 - w[2], t = 0.12, c = 0xeceada; R.quad([B.x0, w[1], a], [B.x0, w[1], b], [B.x0 - t, w[1], b], [B.x0 - t, w[1], a], c); R.quad([B.x0, w[3], b], [B.x0, w[3], a], [B.x0 - t, w[3], a], [B.x0 - t, w[3], b], c); R.quad([B.x0, w[1], b], [B.x0, w[3], b], [B.x0 - t, w[3], b], [B.x0 - t, w[1], b], c); R.quad([B.x0 - t, w[1], a], [B.x0 - t, w[3], a], [B.x0, w[3], a], [B.x0, w[1], a], c); if (w === wB) { R.box([B.x0 - 0.08, (w[1] + w[3]) / 2, (a + b) / 2], [0.014, (w[3] - w[1]) / 2, 0.013], c); R.box([B.x0 - 0.08, w[1] + (w[3] - w[1]) * 0.55, (a + b) / 2], [0.014, 0.013, (a - b) / 2], c); } R.quad([B.x0 - 0.5, 0.4, a + 1], [B.x0 - 0.5, 0.4, b - 1], [B.x0 - 0.5, 3.2, b - 1], [B.x0 - 0.5, 3.2, a + 1], 0xd8ecf0, 'sky'); }
  return R;
}
const BATH = { cam: { pos: [0, 1.50, 0], look: [0, 1.50, -2], fov: 58, shift: 0.021, shiftX: 0, near: 0.05 }, probes: { her: [0, 1.45, -1.32], left: [-0.25, 1.4, -1.3] }, bounces: 4, box: [[-1.1, 0.3, -3.1], [1.2, 2.6, -0.7]] };

const CORR = { cam: { pos: [-0.62, 1.45, 0], look: [-0.62, 1.45, -5], fov: 54, shift: -0.165, shiftX: 0.430 }, probes: { door11: [0.75, 1.3, -7.2], glasses: [0.25, 1.35, -6.1], chair: [0.10, 1.35, -5.2], front: [0.05, 1.35, -3.6], near: [0.3, 1.35, -2.0], up: [0.33, 1.95, -5.0] }, bounces: 4, box: [[-1.6, 0, -10.6], [1.25, 2.65, 1.2]] };
const winOf = (L) => C0.wins.map((z) => ({ o: [C0.x0 - 0.10, C0.sill, z + C0.ww / 2], u: [0, 0, -C0.ww], v: [0, C0.top - C0.sill, 0], L, up: 1 }));

// that evening: dusk in the windows, the bulb down the end, and a work light the brigade has stood by the bicycle
const EVEW = [0.27, 0.235, 0.42], EVEL = [{ p: [0.02, 2.02, -7.15], col: [0.80, 0.52, 0.25] }, { p: [-0.98, 1.72, -3.05], col: [0.92, 0.84, 0.70] }];

export const SHOTS = {
  'tram-morning': { ...TRAM, room: () => tram({ time: 'morning', bare: 1, noStraps: 1 }), sun: { dir: S2(18, -30), col: [3.6, 2.80, 1.80] }, windows: tramWin([0.60, 0.80, 0.95]) },
  'tram-evening': { ...TRAM, room: () => tram({ time: 'evening', bare: 1, noStraps: 1 }), windows: tramWin([0.20, 0.155, 0.30]), lamps: [0, 1, 2, 3, 4, 5].map((i) => ({ p: [0, 2.02, -0.4 - i * 1.5], col: [0.44, 0.29, 0.135] })) },
  // close to the far window, where he's standing
  'tram-close': { ...TRAM, cam: { pos: [0.10, 1.50, -5.55], look: [0.10, 1.50, -9], fov: 44, shift: -0.10, shiftX: 0.0 }, probes: {}, room: () => tram({ time: 'evening', bare: 1, noStraps: 1 }), windows: tramWin([0.20, 0.155, 0.30]), lamps: [0, 1, 2, 3, 4, 5].map((i) => ({ p: [0, 2.02, -0.4 - i * 1.5], col: [0.44, 0.29, 0.135] })) },
  'bathroom': { ...BATH, room: () => bathroom(), sun: { dir: [-0.86, 0.40, 0.30], col: [3.1, 2.42, 1.62] }, windows: [{ o: [BA.x0 - 0.08, 1.16, BA.zm - 0.02], u: [0, 0, -0.60], v: [0, 1.12, 0], L: [0.85, 1.05, 1.15], up: 1 }, { o: [BA.x0 - 0.08, 1.16, BA.zm - 1.02], u: [0, 0, -0.60], v: [0, 1.12, 0], L: [0.85, 1.05, 1.15], up: 1 }, { o: [-1.6, 1.0, -0.5], u: [0, 0, 1.0], v: [0, 1.4, 0], L: [0.75, 0.95, 1.05] }] },
  'corridor-morning': { ...CORR, room: () => corridor({ time: 'morning', clock: [7, 25] }), sun: { dir: S2(20, 8), col: [3.4, 2.62, 1.72] }, windows: winOf([0.62, 0.86, 1.02]) },
  // the same place to stand, a longer lens: for one joke
  'corridor-close': { ...CORR, cam: { pos: [-0.62, 1.45, 0], look: [-0.62, 1.45, -5], fov: 17.2, shift: -0.39, shiftX: 1.90 }, probes: {}, room: () => corridor({ time: 'morning', clock: [7, 25] }), sun: { dir: S2(20, 8), col: [3.4, 2.62, 1.72] }, windows: winOf([0.62, 0.86, 1.02]) },
  'corridor-evening': { ...CORR, room: () => corridor({ time: 'evening', clock: [19, 10] }), windows: winOf(EVEW), lamps: EVEL },
  'corridor-fire': { ...CORR, cam: { pos: [-0.90, 1.50, -2.25], look: [-0.90 + 0.375, 1.50, -2.25 - 0.927], fov: 62, shift: -0.20, shiftX: -0.13 }, probes: {}, room: () => corridor({ time: 'evening', clock: [19, 10], noClock: 1, noBike: 1 }), windows: winOf(EVEW), lamps: EVEL },
  'corridor-back': { ...CORR, cam: { pos: [-0.45, 1.36, -4.95], look: [-0.45, 1.36, 0], fov: 21, shift: 0.30, shiftX: 1.06 }, probes: {}, room: () => corridor({ time: 'evening', clock: [19, 10] }), windows: winOf(EVEW), lamps: EVEL },
  // a quarter of an hour later. The bit of paper on the chair is drawn (acts.js), because she picks it up
  'corridor-after': { ...CORR, room: () => corridor({ time: 'evening', clock: [19, 24], noNote: 1 }), windows: winOf(EVEW), lamps: EVEL },
  'corridor-night': { ...CORR, room: () => corridor({ time: 'night', clock: [3, 2] }), windows: winOf([0.050, 0.080, 0.150]), lamps: [{ p: [2.6, 1.9, -7.4], col: [2.0, 1.28, 0.58] }] },
};
