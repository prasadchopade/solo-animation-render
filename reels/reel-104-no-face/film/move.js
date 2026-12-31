// move.js: how things move. Everything is a pure function of time.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);
export const ease = { lin: (x) => x, io: (x) => x * x * (3 - 2 * x), io2: (x) => x * x * x * (x * (6 * x - 15) + 10), in: (x) => x * x, in3: (x) => x * x * x, out: (x) => 1 - (1 - x) * (1 - x), out3: (x) => 1 - (1 - x) ** 3, back: (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2 };
// from 0 to 1 between a and b
export const ramp = (t, a, b, e = ease.io) => e(clamp((t - a) / (b - a)));
// [[time, value, ease into it], …], numbers or lists
export function keys(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], (K[i][2] || ease.io)(clamp((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])))); return K[K.length - 1][1]; }
// a knock that rings: 0 before t0, then swings and dies
export const ring = (t, t0, hz = 3, damp = 5) => (t <= t0 ? 0 : Math.exp(-(t - t0) * damp) * Math.sin((t - t0) * hz * 2 * Math.PI));
// something alive: slow wander, always the same for the same seed
export const wander = (t, seed = 0, f = 0.35) => Math.sin(t * f * 6.283 + seed * 1.7) * 0.6 + Math.sin(t * f * 6.283 * 1.71 + seed * 3.1) * 0.4;
// blinks: shut for a moment every few seconds; gives 0 (open) … 1 (shut)
export const blink = (t, seed = 0, every = 3.1) => { const u = ((t + seed * 1.37) % every + every) % every, k = every - 0.16; return u > k ? Math.sin((u - k) / 0.16 * Math.PI) : 0; };

// ------------------------------------------------------------------ walking. path(s) → [x, z] at s metres along; the feet are planted
// on it and stay where they are until they lift, so nobody slides. s should come to rest on a half step: (k + 0.5) × step
export function walk(path, s, o = {}) {
  const st = o.step ?? 0.60, w = o.wide ?? 0.085, e = 0.02, p = path(s), a = path(s + e), b = path(s - e), yaw = Math.atan2(a[0] - b[0], a[1] - b[1]), c = Math.cos(yaw), n = Math.sin(yaw);
  const local = (x, z) => { const dx = x - p[0], dz = z - p[1]; return [dx * c - dz * n, dx * n + dz * c]; };
  const foot = (side) => {                                                                                   // side: +1 left (even steps), -1 right
    const off = side > 0 ? 0 : st, k = Math.floor((s - off + 0.6 * st) / (2 * st)), base = off + 2 * st * k, u = s - base;    // u: how far the body is past this foot
    const place = (q) => { const m = path(q), f = path(q + e), g = path(q - e), y = Math.atan2(f[0] - g[0], f[1] - g[1]); return [m[0] + Math.cos(y) * w * side, m[1] - Math.sin(y) * w * side, y]; };
    const A = place(base); if (u <= 0.6 * st) { const h = clamp((u - 0.18 * st) / (0.42 * st)), hs = clamp((-0.36 * st - u) / (0.24 * st)); return { w: A, up: 0.050 * h * h, pitch: 30 * h * h - 16 * hs, fwd: 0.035 * h * h }; }
    const B = place(base + 2 * st), v = clamp((u - 0.6 * st) / (0.8 * st)), q = ease.io(v); return { w: [lerp(A[0], B[0], q), lerp(A[1], B[1], q), lerp(A[2], B[2], q)], up: 0.050 * (1 - v) + (o.lift ?? 0.055) * Math.sin(Math.PI * v), pitch: 30 * (1 - v) ** 1.5 - 16 * ease.in(v), fwd: 0.035 * (1 - v) };
  };
  const L = foot(1), R = foot(-1), ph = s / (2 * st) * 2 * Math.PI, amt = o.amt ?? 1, sw = Math.cos(ph) * amt;
  const F = (f, sd) => { const q = local(f.w[0], f.w[1]); return { foot: [q[0], 0.075 + f.up, q[1] + f.fwd], yaw: (f.w[2] - yaw) * 57.3 + sd * 5, pitch: f.pitch, pole: [sd * 0.08, 0, 1] }; };
  // the swing of the arms and hips: the left leg is forward when cos is falling through its step
  const fw = clamp((local(L.w[0], L.w[1])[1] - local(R.w[0], R.w[1])[1]) / (1.2 * st), -1, 1) * amt;
  return { x: p[0], z: p[1], yaw, fw, legL: F(L, 1), legR: F(R, -1), hip: { x: 0.016 * sw, y: -0.020 - 0.016 * Math.abs(fw) + (o.sink || 0), yaw: -5 * fw, roll: 2.4 * sw }, spine: { yaw: 9 * fw, pitch: o.leanF ?? 3, roll: -1.6 * sw },
    arms: (B, k = 1) => ({ L: { hand: [B.sh + 0.052, B.hipY - 0.050 + 0.030 * Math.abs(fw) * k, 0.035 - 0.165 * fw * k] }, R: { hand: [-B.sh - 0.052, B.hipY - 0.050 + 0.030 * Math.abs(fw) * k, 0.035 + 0.165 * fw * k] } }) };
}
// a smooth path through points [x, z]; returns { at(s), length }
export function route(pts) {
  const P = []; const N = 24; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let j = 0; j < N; j++) { const t = j / N, t2 = t * t, t3 = t2 * t; P.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } P.push(pts[pts.length - 1].slice());
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = S[S.length - 1];
  return { length: T, at: (s) => { if (s <= 0) { const d = [P[1][0] - P[0][0], P[1][1] - P[0][1]], l = Math.hypot(...d); return [P[0][0] + d[0] / l * s, P[0][1] + d[1] / l * s]; } if (s >= T) { const n = P.length, d = [P[n - 1][0] - P[n - 2][0], P[n - 1][1] - P[n - 2][1]], l = Math.hypot(...d); return [P[n - 1][0] + d[0] / l * (s - T), P[n - 1][1] + d[1] / l * (s - T)]; } let lo = 0, hi = S.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; } return lerp(P[lo], P[hi], (s - S[lo]) / (S[hi] - S[lo] || 1)); } };
}
