// sdf.js: clay. A shape is a function that says how far a point is from its skin; shapes melt into each other; mesh()
// walks a grid and lays a skin of triangles over it (surface nets), with smooth normals taken from the function itself.
import * as THREE from 'three';

const { sqrt, abs, min, max, hypot } = Math;
export const sph = (x, y, z, r) => (X, Y, Z) => hypot(X - x, Y - y, Z - z) - r;
/** an ellipsoid; rot: turn about z (radians), then about x */
export const ell = (x, y, z, a, b, c, rz = 0, rx = 0) => { const C = Math.cos(rz), S = Math.sin(rz), Cx = Math.cos(rx), Sx = Math.sin(rx); return (X, Y, Z) => { let u = X - x, v = Y - y, w = Z - z; if (rz) { const q = u * C + v * S; v = -u * S + v * C; u = q; } if (rx) { const q = v * Cx + w * Sx; w = -v * Sx + w * Cx; v = q; } const k0 = hypot(u / a, v / b, w / c), k1 = hypot(u / (a * a), v / (b * b), w / (c * c)); return k1 < 1e-9 ? -min(a, b, c) : (k0 * (k0 - 1)) / k1; }; };
/** a limb: from A to B, radius ra to rb */
export const cap = (A, B, ra, rb = ra) => { const [ax, ay, az] = A, dx = B[0] - ax, dy = B[1] - ay, dz = B[2] - az, L = dx * dx + dy * dy + dz * dz || 1e-9; return (X, Y, Z) => { const px = X - ax, py = Y - ay, pz = Z - az, t = min(1, max(0, (px * dx + py * dy + pz * dz) / L)); return hypot(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t); }; };
/** a rope through many points, each [x, y, z, radius] */
export const rope = (P, k = 0.02) => { const c = P.slice(1).map((p, i) => cap(P[i], p, P[i][3], p[3])); return melt(k, ...c); };
export const box = (x, y, z, a, b, c, r = 0, rz = 0) => { const C = Math.cos(rz), S = Math.sin(rz); return (X, Y, Z) => { let u = X - x, v = Y - y; const w = abs(Z - z) - c + r; if (rz) { const q = u * C + v * S; v = -u * S + v * C; u = q; } u = abs(u) - a + r; v = abs(v) - b + r; return hypot(max(u, 0), max(v, 0), max(w, 0)) + min(max(u, v, w), 0) - r; }; };
const sm = (a, b, k) => { if (k <= 0) return min(a, b); const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export const melt = (k, ...f) => (X, Y, Z) => { let d = 1e9; for (let i = 0; i < f.length; i++) d = sm(d, f[i](X, Y, Z), k); return d; };
export const cut = (k, a, ...b) => (X, Y, Z) => { let d = a(X, Y, Z); for (let i = 0; i < b.length; i++) d = -sm(-d, b[i](X, Y, Z), k); return d; };
export const both = (k, a, b) => (X, Y, Z) => -sm(-a(X, Y, Z), -b(X, Y, Z), k);
export const grow = (a, r) => (X, Y, Z) => a(X, Y, Z) - r;
export const shell = (a, r) => (X, Y, Z) => abs(a(X, Y, Z)) - r;
export const wob = (a, fn) => (X, Y, Z) => a(X, Y, Z) + fn(X, Y, Z);
/** a skirt, a coat, a cape: prof = [[y, half width, half depth, centre z], …] from the bottom up; folds deepen towards the hem */
export const gown = (prof, folds = 0, nf = 9, ph = 0) => { const n = prof.length - 1, y0 = prof[0][0], y1 = prof[n][0]; return (X, Y, Z) => { const y = min(y1, max(y0, Y)); let i = 0; while (i < n - 1 && y > prof[i + 1][0]) i++; const p = prof[i], q = prof[i + 1]; let t = (y - p[0]) / (q[0] - p[0]); t = t * t * (3 - 2 * t) * 0.6 + t * 0.4; const a = p[1] + (q[1] - p[1]) * t, c = p[2] + (q[2] - p[2]) * t, z = Z - ((p[3] || 0) + ((q[3] || 0) - (p[3] || 0)) * t); const m = min(a, c), k0 = hypot(X / a, z / c); let d = k0 < 1e-6 ? -m : (hypot(X, z) * (1 - 1 / k0)); d = max(d, -m); if (folds) { const hem = 1 - (y - y0) / (y1 - y0), th = Math.atan2(z / c, X / a); d += folds * hem * hem * Math.sin(th * nf + ph + Math.sin(th * 3.0 + ph) * 0.9); } const dy = max(y0 - Y, Y - y1); return min(max(d, dy), 0) + hypot(max(d, 0), max(dy, 0)); }; };

/** a skin over f inside [lo, hi], grid step h. color: '#hex' or (x, y, z, nx, ny, nz) → [r, g, b] linear */
export const PLANES = { k: 0.72, n: 2.1 };
export function skin(f, lo, hi, h, color, pk = PLANES.k) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, F = new Float32Array(nx * ny * nz).fill(1), at = (i, j, k) => i + nx * (j + ny * k), BL = 6, reach = BL * h * 0.5 * 1.7321 * 1.5 + h;
  for (let K = 0; K < nz; K += BL) for (let J = 0; J < ny; J += BL) for (let I = 0; I < nx; I += BL) {
    const d = f(lo[0] + (I + BL / 2) * h, lo[1] + (J + BL / 2) * h, lo[2] + (K + BL / 2) * h), far = abs(d) > reach;
    for (let k = K; k < min(nz, K + BL); k++) for (let j = J; j < min(ny, J + BL); j++) for (let i = I; i < min(nx, I + BL); i++) F[at(i, j, k)] = far ? d : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const c = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let q = 0; q < 8; q++) { c[q] = F[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (c[q] < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of E) { if ((c[a] < 0) === (c[b] < 0)) continue; const t = c[a] / (c[a] - c[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    id[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / n) * h, lo[1] + (j + y / n) * h, lo[2] + (k + z / n) * h);
  }
  const T = [], quad = (a, b, c2, d, flip) => { if (a < 0 || b < 0 || c2 < 0 || d < 0) return; if (flip) T.push(a, c2, b, a, d, c2); else T.push(a, b, c2, a, c2, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[at(i, j, k)] < 0;
    if (s !== F[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== F[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== F[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
  const n = P.length / 3, N = new Float32Array(n * 3), e = h * 0.7, C = color ? new Float32Array(n * 3) : null, cc = typeof color === 'string' ? new THREE.Color(color) : null;
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), g = f(x, y, z + e) - f(x, y, z - e); const l = hypot(a, b, g) || 1; a /= l; b /= l; g /= l; const a0 = a, b0 = b, g0 = g; if (pk > 0) { const n2 = PLANES.n, qa = Math.round(a * n2) / n2, qb = Math.round(b * n2) / n2, qg = Math.round(g * n2) / n2; a += (qa - a) * pk; b += (qb - b) * pk; g += (qg - g) * pk; const l2 = hypot(a, b, g) || 1; a /= l2; b /= l2; g /= l2; } N[i * 3] = a; N[i * 3 + 1] = b; N[i * 3 + 2] = g; if (C) { const q = cc ? [cc.r, cc.g, cc.b] : color(x, y, z, a0, b0, g0); C[i * 3] = q[0]; C[i * 3 + 1] = q[1]; C[i * 3 + 2] = q[2]; } }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (C) G.setAttribute('color', new THREE.BufferAttribute(C, 3)); G.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(T, 1) : new THREE.Uint16BufferAttribute(T, 1)); return G;
}
export const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
export const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
