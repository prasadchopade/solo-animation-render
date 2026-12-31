// ink.js: how the people are drawn. Flat shapes with clean edges, solid black, two steels, paper white and one red. Nothing is
// shaded by a computer: every black is put where it is on purpose.
export const TAU = Math.PI * 2, PI = Math.PI;
export const K = '#07090c', W = '#f1f5f7', P1 = '#bcc8d0', P2 = '#8b99a6', P3 = '#56636f', P4 = '#2b353f', R = '#e2141f', R2 = '#86090f', B = '#1f4a78', B1 = '#4a8fd0';
export const L2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const lerp = (a, b, t) => a + (b - a) * t;
export const rot2 = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
// a closed curve through points; a third number 1 makes a sharp corner. k: how round (1 is a full spline)
export function trace(g, P, k = 0.86, open = false) {
  const n = P.length, at = (i) => P[(i + n) % n]; g.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const a = open && i === 0 ? P[0] : at(i - 1), b = at(i), c = at(i + 1), d = open && i + 2 > n - 1 ? P[n - 1] : at(i + 2), f = k / 6;
    const c1 = b[2] ? [b[0] + (c[0] - b[0]) / 3, b[1] + (c[1] - b[1]) / 3] : [b[0] + (c[0] - a[0]) * f, b[1] + (c[1] - a[1]) * f];
    const c2 = c[2] ? [c[0] - (c[0] - b[0]) / 3, c[1] - (c[1] - b[1]) / 3] : [c[0] - (d[0] - b[0]) * f, c[1] - (d[1] - b[1]) * f];
    g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], c[0], c[1]);
  }
  if (!open) g.closePath();
}
// a flat shape. line: how thick its own black edge is (0: none; the picture's last pass draws one round every sheet anyway)
export const shape = (g, P, fill, line = 0, k) => { g.beginPath(); trace(g, P, k); if (line) { g.lineWidth = line * 2; g.strokeStyle = K; g.lineJoin = 'round'; g.stroke(); } g.fillStyle = fill; g.fill(); };
export const poly = (g, P, fill, line = 0) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (line) { g.lineWidth = line * 2; g.strokeStyle = K; g.lineJoin = 'round'; g.stroke(); } g.fillStyle = fill; g.fill(); };
export const oval = (g, x, y, rx, ry, fill, a = 0, line = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), a, 0, TAU); if (line) { g.lineWidth = line * 2; g.strokeStyle = K; g.stroke(); } g.fillStyle = fill; g.fill(); };
// draw only inside a shape
export const inside = (g, P, fn, k) => { g.save(); g.beginPath(); trace(g, P, k); g.clip(); fn(); g.restore(); };
// flat, with its blacks: a shape, then whatever is cut into it
export const flat = (g, P, fill, line, fn, k) => { shape(g, P, fill, line, k); if (fn) { inside(g, P, fn, k); if (line) { g.beginPath(); trace(g, P, k); g.lineWidth = 3; g.strokeStyle = K; g.stroke(); } } };
// a stroke that swells and thins: a fold, a brow, a lash. w: its widest; from a (0..1 of w) through its peak to b
export function cut(g, P, w, fill = K, o = {}) {
  const a = o.a ?? 0, b = o.b ?? 0, pk = o.peak ?? 0.45, Q = [], N = o.n ?? 8;
  for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < N; j++) { const t = j / N, t2 = t * t, t3 = t2 * t; Q.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3))); } } Q.push(P[P.length - 1]);
  const A = [], Z = []; Q.forEach((q, i) => { const u = i / (Q.length - 1), p = Q[Math.max(0, i - 1)], n = Q[Math.min(Q.length - 1, i + 1)], d = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, r = w / 2 * (u < pk ? a + (1 - a) * Math.sin(u / pk * PI / 2) : b + (1 - b) * Math.cos((u - pk) / (1 - pk) * PI / 2)), nx = -(n[1] - p[1]) / d * r, ny = (n[0] - p[0]) / d * r; A.push([q[0] + nx, q[1] + ny]); Z.push([q[0] - nx, q[1] - ny]); });
  poly(g, [...A, ...Z.reverse()], fill);
}
// one place, turned and sized: at(g, [x, y], angle, scale, fn)
export const at = (g, p, a, s, fn) => { g.save(); g.translate(p[0], p[1]); if (a) g.rotate(a); if (Array.isArray(s)) g.scale(s[0], s[1]); else if (s !== 1) g.scale(s, s); fn(g); g.restore(); };
// one finger: from the knuckle A over the joint J to the tip Z. w0, w1: how thick at the knuckle and at the tip. dark: which side is black (+1 or -1)
export function finger(g, A, J, Z, w0, w1, o = {}) {
  const nr = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; }, u = nr(A, J), v = nr(J, Z), n = [-u[1], u[0]], m = [-v[1], v[0]], P = (p, k, r, a = [0, 0], q = 0) => [p[0] + k[0] * r + a[0] * q, p[1] + k[1] * r + a[1] * q], a = w0 / 2, b = (w0 + w1) / 4 * 1.08, c = w1 / 2, s = o.dark ?? 1, F = o.fill || W, ln = o.line ?? 5;
  const O = [[...P(A, n, -a, u, -6), 1], P(A, n, -a), P(J, m, -b), P(Z, m, -c * 0.98, v, -c * 0.6), P(Z, m, -c * 0.62, v, c * 0.72), P(Z, m, c * 0.30, v, c * 0.98), P(Z, m, c, v, -c * 0.2), P(J, m, b), P(A, n, a), [...P(A, n, a, u, -6), 1]];
  shape(g, O, F, ln); inside(g, O, () => { if (o.shade !== 0) { const q = o.shade ?? 0.42; shape(g, [[...P(A, n, s * a * q, u, -10), 1], P(J, m, s * b * (q + 0.06)), P(Z, m, s * c * (q - 0.1), v, -c * 0.2), [...P(Z, m, s * c * 0.4, v, c * 3), 1], [...P(Z, m, s * c * 4, v, c * 3), 1], [...P(A, n, s * a * 4, u, -10), 1]], o.sh || K); } if (o.joint !== 0) cut(g, [P(J, m, -s * b * 0.8, v, -4), P(J, m, -s * b * 0.1, v, 1), P(J, m, s * b * 0.5, v, -2)], w0 * 0.08, K, { a: 0.1, b: 0.2 }); });
  g.beginPath(); trace(g, O); g.lineWidth = 3; g.strokeStyle = K; if (ln) g.stroke(); if (o.root) oval(g, A[0] - u[0] * w0 * 0.16, A[1] - u[1] * w0 * 0.16, w0 * 0.42, w0 * 0.42, F); if (o.nail) shape(g, [P(Z, m, -c * 0.52, v, -c * 0.8), P(Z, m, -c * 0.46, v, c * 0.42), P(Z, m, c * 0.40, v, c * 0.46), P(Z, m, c * 0.50, v, -c * 0.8)], o.nail === 1 ? P1 : o.nail, 2);
}
// a sleeve, a leg, a strap: a bent tube through S, w its widths along the way. o.dark: from where across (-1..1) it's black; o.side: which side.
// Returns P(u, v): the point u along it and v across it
export function tube(g, S, w, fill, line = 0, o = {}, fn) {
  const N = 12, n = S.length - 1, sm = (u) => { const x = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(x), t = x - i, p0 = S[Math.max(0, i - 1)], p1 = S[i], p2 = S[i + 1], p3 = S[Math.min(n, i + 2)], t2 = t * t, t3 = t2 * t, f = (c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3); return [f(0), f(1)]; };
  const wd = (u) => { const m = w.length - 1, x = Math.min(m - 1e-6, Math.max(0, u * m)), i = Math.floor(x), t = x - i, s = t * t * (3 - 2 * t); return w[i] + (w[i + 1] - w[i]) * s; };
  const P = (u, v) => { const c = sm(Math.min(1, Math.max(0, u))), a = sm(Math.max(0, u - 0.01)), b = sm(Math.min(1, u + 0.01)), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = wd(u) / 2 * v, ex = u < 0 ? u : u > 1 ? u - 1 : 0, L = ex * Math.hypot(S[n][0] - S[0][0], S[n][1] - S[0][1]); return [c[0] + (b[1] - a[1]) / d * r + (b[0] - a[0]) / d * L, c[1] - (b[0] - a[0]) / d * r + (b[1] - a[1]) / d * L]; };
  const strip = (v0, v1, u0 = 0, u1 = 1) => { const A = [], B = []; for (let i = 0; i <= N * n; i++) { const u = u0 + (u1 - u0) * i / (N * n); A.push(P(u, typeof v0 === 'function' ? v0(u) : v0)); B.push(P(u, typeof v1 === 'function' ? v1(u) : v1)); } return [...A, ...B.reverse()]; };
  const bulge = o.bulge || ((u) => 1), O = strip((u) => -bulge(u), (u) => bulge(u)); poly(g, O, fill, line);
  g.save(); g.beginPath(); O.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); if (o.dark !== undefined) poly(g, strip(o.dark, (o.side ?? 1) * 1.4), o.shade || K); if (fn) fn(P, strip); g.restore(); if (line) { g.beginPath(); O.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.lineWidth = 3; g.strokeStyle = K; g.stroke(); } return P;
}

// sweat, or a tear. len: how far it has run down already; lean: which way; every one its own size
export const drip = (g, x, y, r, len = 0, lean = 0) => { if (len) cut(g, [[x - lean, y - r - len], [x - lean * 0.2, y - r - len * 0.45], [x - r * 0.1, y - r * 0.8]], r * 0.55, K, { a: 0, b: 0.8, peak: 0.8 });
  const S = len ? [[x - r * 0.15, y - r * 1.7, 1], [x + r * 0.85, y - r * 0.1], [x + r * 0.5, y + r * 0.92], [x - r * 0.45, y + r * 0.95], [x - r * 0.95, y]] : [[x, y - r], [x + r * 0.95, y - r * 0.1], [x + r * 0.45, y + r * 0.9], [x - r * 0.5, y + r * 0.85], [x - r * 0.95, y - r * 0.15]]; shape(g, S, W, 3.5); cut(g, [[x + r * 0.62, y - r * 0.35], [x + r * 0.5, y + r * 0.42], [x - r * 0.15, y + r * 0.68]], r * 0.42, K, { a: 0, b: 0 }); };
