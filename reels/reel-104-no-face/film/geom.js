// geom.js: the places, as plain triangles with a colour at every corner. No three.js in here, so the light simulator
// (tools/bake.mjs, in Node) and the film read the same rooms. Metres, y up; colours are sRGB hex, kept as linear light.
export const toLin = (h) => [16, 8, 0].map((s) => { const c = ((h >> s) & 255) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mulS = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(...a), norm = (a) => mulS(a, 1 / (len(a) || 1));
export const rnd = (seed) => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export class Room {
  constructor() { this.parts = new Map(); this.xf = null; }
  part(mat = 'matte') { let p = this.parts.get(mat); if (!p) { p = { pos: [], nor: [], col: [], uv: [], idx: [] }; this.parts.set(mat, p); } return p; }
  // everything added inside fn is turned and moved: yaw (deg), then to o
  put(o, yaw, fn, tilt = 0, s = 1) { const old = this.xf, c = Math.cos(yaw * Math.PI / 180), n = Math.sin(yaw * Math.PI / 180), ct = Math.cos(tilt * Math.PI / 180), st = Math.sin(tilt * Math.PI / 180);
    const f = (v, t) => { let [x, y, z] = v; if (t) { x *= s; y *= s; z *= s; } [y, z] = [y * ct - z * st, y * st + z * ct]; const r = [x * c + z * n, y, -x * n + z * c]; return t ? add(r, o) : r; };
    this.xf = old ? (v, t) => old(f(v, t), t) : f; fn(this); this.xf = old; return this; }
  _v(p, v, n, c, u, w) { if (this.xf) { v = this.xf(v, 1); n = this.xf(n, 0); } p.pos.push(...v); p.nor.push(...n); p.col.push(...c); p.uv.push(u, w); return p.pos.length / 3 - 1; }
  // a, b, c, d go round anticlockwise seen from the front
  quad(a, b, c, d, col, mat, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = this.part(mat), n = norm(cross(sub(b, a), sub(d, a))), k = Array.isArray(col) ? col : toLin(col); const i = [a, b, c, d].map((v, j) => this._v(p, v, n, k, uv[j][0], uv[j][1])); p.idx.push(i[0], i[1], i[2], i[0], i[2], i[3]); return this; }
  // a flat rectangle with holes cut out: o corner, u and v edges (metres along them), holes [[u0, v0, u1, v1]…]
  wall(o, u, v, col, mat, holes = []) { const U = len(u), Vv = len(v), us = [0, U], vs = [0, Vv]; for (const h of holes) { us.push(h[0], h[2]); vs.push(h[1], h[3]); }
    const q = (a) => [...new Set(a.map((x) => Math.round(x * 1e5) / 1e5))].sort((x, y) => x - y), A = q(us), B = q(vs), un = norm(u), vn = norm(v);
    for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < B.length - 1; j++) { const mu = (A[i] + A[i + 1]) / 2, mv = (B[j] + B[j + 1]) / 2; if (holes.some((h) => mu > h[0] && mu < h[2] && mv > h[1] && mv < h[3])) continue;
      const P = (s, t) => add(o, add(mulS(un, s), mulS(vn, t))); this.quad(P(A[i], B[j]), P(A[i + 1], B[j]), P(A[i + 1], B[j + 1]), P(A[i], B[j + 1]), col, mat, [[A[i], B[j]], [A[i + 1], B[j]], [A[i + 1], B[j + 1]], [A[i], B[j + 1]]]); }
    return this; }
  box(c, h, col, mat, o = {}) { const [x, y, z] = c, [a, b, d] = h, v = (i, j, k) => [x + i * a, y + j * b, z + k * d], s = o.skip || '';
    if (!s.includes('f')) this.quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), o.f ?? col, mat); if (!s.includes('b')) this.quad(v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), col, mat);
    if (!s.includes('r')) this.quad(v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), col, mat); if (!s.includes('l')) this.quad(v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), col, mat);
    if (!s.includes('t')) this.quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), o.t ?? col, mat); if (!s.includes('u')) this.quad(v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1), col, mat); return this; }
  // a round bar from a to b
  bar(a, b, r, col, mat, r2 = r, seg = 10, caps = true) { const p = this.part(mat), y = norm(sub(b, a)), t = Math.abs(y[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], x = norm(cross(t, y)), z = cross(y, x), k = Array.isArray(col) ? col : toLin(col), L = len(sub(b, a)); const I = [];
    for (let i = 0; i <= seg; i++) { const g = i / seg * Math.PI * 2, n = add(mulS(x, Math.cos(g)), mulS(z, Math.sin(g))); I.push(this._v(p, add(a, mulS(n, r)), n, k, i / seg, 0), this._v(p, add(b, mulS(n, r2)), n, k, i / seg, L)); }
    for (let i = 0; i < seg; i++) p.idx.push(I[i * 2], I[i * 2 + 2], I[i * 2 + 3], I[i * 2], I[i * 2 + 3], I[i * 2 + 1]);
    if (caps) for (const [c, rr, nn, f] of [[a, r, mulS(y, -1), 1], [b, r2, y, 0]]) { const m = this._v(p, c, nn, k, 0.5, 0.5), J = []; for (let i = 0; i <= seg; i++) { const g = i / seg * Math.PI * 2; J.push(this._v(p, add(c, add(mulS(x, Math.cos(g) * rr), mulS(z, Math.sin(g) * rr))), nn, k, 0, 0)); } for (let i = 0; i < seg; i++) f ? p.idx.push(m, J[i + 1], J[i]) : p.idx.push(m, J[i], J[i + 1]); }
    return this; }
  // bars through a list of points (a bent pipe, a bicycle frame, a cable)
  wire(pts, r, col, mat, seg = 8) { for (let i = 0; i < pts.length - 1; i++) { this.bar(pts[i], pts[i + 1], r, col, mat, r, seg, false); if (i) this.ball(pts[i], r, col, mat, 6); } return this; }
  arc(c, x, y, R, a0, a1, r, col, mat, n = 20, seg = 6) { const P = []; for (let i = 0; i <= n; i++) { const g = (a0 + (a1 - a0) * i / n) * Math.PI / 180; P.push(add(c, add(mulS(x, Math.cos(g) * R), mulS(y, Math.sin(g) * R)))); } for (let i = 0; i < n; i++) this.bar(P[i], P[i + 1], r, col, mat, r, seg, false); return this; }
  // a turned shape about a vertical line through o: profile [[radius, height]…] from the bottom up
  turned(o, prof, col, mat, seg = 20, sx = 1, sz = 1) { const p = this.part(mat), k = Array.isArray(col) ? col : toLin(col), I = [];
    for (let j = 0; j < prof.length; j++) { const a = prof[Math.max(0, j - 1)], b = prof[Math.min(prof.length - 1, j + 1)], d = norm([b[1] - a[1], -(b[0] - a[0]), 0]); I.push([]);
      for (let i = 0; i <= seg; i++) { const g = i / seg * Math.PI * 2, c = Math.cos(g), s = Math.sin(g); I[j].push(this._v(p, [o[0] + prof[j][0] * c * sx, o[1] + prof[j][1], o[2] + prof[j][0] * s * sz], norm([d[0] * c, d[1], d[0] * s]), k, i / seg, prof[j][1])); } }
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < seg; i++) p.idx.push(I[j][i], I[j + 1][i], I[j + 1][i + 1], I[j][i], I[j + 1][i + 1], I[j][i + 1]); return this; }
  ball(o, r, col, mat, seg = 12, sy = 1) { const n = Math.max(4, seg >> 1), P = []; for (let j = 0; j <= n; j++) { const g = -Math.PI / 2 + j / n * Math.PI; P.push([Math.cos(g) * r, Math.sin(g) * r * sy]); } return this.turned(o, P, col, mat, seg); }
  // one curved sheet: f(u, v) → point, u and v in 0..1 (a shirt on a line, a newspaper, a leaf); both sides show
  sheet(f, nu, nv, col, mat, uv = true) { const p = this.part(mat), k = typeof col === 'function' ? null : Array.isArray(col) ? col : toLin(col), I = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, e = 1e-3, a = f(u, v), n = norm(cross(sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e))))); I.push(this._v(p, a, n, k || (Array.isArray(col(u, v)) ? col(u, v) : toLin(col(u, v))), u, v)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = I[j * (nu + 1) + i], b = I[j * (nu + 1) + i + 1], c = I[(j + 1) * (nu + 1) + i + 1], d = I[(j + 1) * (nu + 1) + i]; p.idx.push(a, b, c, a, c, d); } return this; }
}
