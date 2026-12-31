// flat.js: how the people are drawn. Flat shapes with clean edges: a colour in the light, a colour in the shade, one deeper
// colour for the cuts, and nothing in between. No outlines, no texture. Everybody is drawn twice, once for the sun and once
// for the shade; paint.js then lets the room's own light decide, pixel by pixel, which of the two you see.
export const TAU = Math.PI * 2;
export const mixc = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const L2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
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
export const shape = (g, P, fill, k) => { g.beginPath(); trace(g, P, k); g.fillStyle = fill; g.fill(); };
export const poly = (g, P, fill) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); };
export const oval = (g, x, y, rx, ry, fill, a = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), a, 0, TAU); g.fillStyle = fill; g.fill(); };
// draw only inside a shape
export const inside = (g, P, fn, k) => { g.save(); g.beginPath(); trace(g, P, k); g.clip(); fn(); g.restore(); };
// a stroke that swells and thins: a cut, a brow, a lash. w: its widest; from a (0..1 of w) through peak to b
export function cut(g, P, w, fill, o = {}) {
  const a = o.a ?? 0, b = o.b ?? 0, pk = o.peak ?? 0.45, Q = [], N = o.n ?? 6;
  for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < N; j++) { const t = j / N, t2 = t * t, t3 = t2 * t; Q.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3))); } } Q.push(P[P.length - 1]);
  const A = [], B = []; Q.forEach((q, i) => { const u = i / (Q.length - 1), p = Q[Math.max(0, i - 1)], n = Q[Math.min(Q.length - 1, i + 1)], d = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, r = w / 2 * (u < pk ? a + (1 - a) * Math.sin(u / pk * Math.PI / 2) : b + (1 - b) * Math.cos((u - pk) / (1 - pk) * Math.PI / 2)), nx = -(n[1] - p[1]) / d * r, ny = (n[0] - p[0]) / d * r; A.push([q[0] + nx, q[1] + ny]); B.push([q[0] - nx, q[1] - ny]); });
  poly(g, [...A, ...B.reverse()], fill);
}
// one place, turned and sized: at(g, [x, y], angle, scale, fn)
export const at = (g, p, a, s, fn) => { g.save(); g.translate(p[0], p[1]); if (a) g.rotate(a); if (Array.isArray(s)) g.scale(s[0], s[1]); else if (s !== 1) g.scale(s, s); fn(g); g.restore(); };

// two bones in the picture plane: shoulder to hand, bending to one side (+1 or -1)
export function bend(S, W, a, b, side) { let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1; const m = (a + b) * 0.999; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), ux = dx / d, uy = dy / d; return { E: [S[0] + ux * x - uy * h * side, S[1] + uy * x + ux * h * side], W: [S[0] + dx, S[1] + dy] }; }

// a colour family → what to draw with: a the main flat, b its turned-away side, c the deepest cut
export const fam = (L, S, D, sun) => ({ L, S, D, sun: sun || L });
export const pick = (F, lit) => (lit ? { a: F.L, b: F.S, c: F.D, h: F.sun } : { a: F.S, b: mixc(F.S, F.D, 0.55), c: F.D, h: F.S });
export const palette = (P, lit) => Object.fromEntries(Object.entries(P).map(([k, F]) => [k, pick(F, lit)]));

// a sleeve or a trouser leg: straight sides, a real elbow, a cuff. w: [top, elbow in, elbow out, cuff]. sun: which side is lit
// (+1 the left of the way it runs). stripes: how many run along it. Returns the outline
export function limb(g, S, E, W, w, c, o = {}) {
  const dir = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; }, u = dir(S, E), v = dir(E, W), nu = [-u[1], u[0]], nv = [-v[1], v[0]], cr = u[0] * v[1] - u[1] * v[0], out = cr > 0 ? -1 : 1, P = (p, n, r, a = [0, 0], q = 0) => [p[0] + n[0] * r + a[0] * q, p[1] + n[1] * r + a[1] * q];
  const m = dir([0, 0], [nu[0] + nv[0], nu[1] + nv[1]]), k = Math.min(1.25, 1 / Math.max(0.55, m[0] * nu[0] + m[1] * nu[1]));
  const A = [P(S, nu, w[0] / 2), ...(out > 0 ? [P(E, nu, w[1] / 2, u, -w[1] * 0.16), P(E, m, w[2] / 2 * k), P(E, nv, w[1] / 2, v, w[1] * 0.16)] : [[...P(E, m, w[2] / 2 * 0.92), 1]]), [...P(W, nv, w[3] / 2), 1]];
  const B = [P(S, nu, -w[0] / 2), ...(out < 0 ? [P(E, nu, -w[1] / 2, u, -w[1] * 0.16), P(E, m, -w[2] / 2 * k), P(E, nv, -w[1] / 2, v, w[1] * 0.16)] : [[...P(E, m, -w[2] / 2 * 0.92), 1]]), [...P(W, nv, -w[3] / 2), 1]];
  const O = [...A, ...B.reverse()], side = o.sun ?? 1, edge = o.edge ?? 0.10;
  shape(g, O, c.a, 0.7);
  inside(g, O, () => {
    const mid = (f) => [[...P(S, nu, w[0] / 2 * f, u, -w[0]), 1], [...P(S, nu, w[0] / 2 * f), 1], [...P(E, m, w[2] / 2 * f * k), 1], [...P(W, nv, w[3] / 2 * f), 1], [...P(W, nv, w[3] / 2 * f, v, 40), 1]];
    if (o.stripes) for (let i = 0; i < o.stripes; i++) { const f = -1 + 2 * (i + 0.5) / o.stripes, M = mid(f), Z = w[3] / o.stripes * (o.sw ?? 0.42); const T = mid(f + (o.sw ?? 0.42) * 2 / o.stripes * 0.5), U = mid(f - (o.sw ?? 0.42) * 2 / o.stripes * 0.5); g.beginPath(); trace(g, T, 0.7, true); U.reverse().forEach((q) => g.lineTo(...q)); g.closePath(); g.fillStyle = o.stripe.a; g.fill(); void M; void Z; }
    if (side) { const M = mid(edge * side), far = mid(-side * 1.8), sh = [...M, ...far.reverse()]; g.globalCompositeOperation = o.stripes ? 'multiply' : 'source-over'; shape(g, sh, o.stripes ? o.veil : c.b, 0.7); g.globalCompositeOperation = 'source-over'; }
    // the folds where it bends: wedges that start in the crook of the elbow and die out across the sleeve
    if (o.folds !== 0) { const n = o.folds ?? 2, I = P(E, m, -out * w[2] * 0.52); for (let i = 0; i < n; i++) { const d = i % 2 ? v : [-u[0], -u[1]], r = w[2] * (0.62 + 0.16 * i), t = [I[0] + m[0] * out * r * 0.62 + d[0] * r * 0.60, I[1] + m[1] * out * r * 0.62 + d[1] * r * 0.60]; cut(g, [I, [I[0] * 0.5 + t[0] * 0.5 + d[0] * r * 0.10, I[1] * 0.5 + t[1] * 0.5 + d[1] * r * 0.10], t], w[1] * 0.15, o.cutc || c.c, { a: 1, b: 0, peak: 0.05 }); } }
  }, 0.7);
  return O;
}
