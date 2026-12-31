// page.js: things drawn by a child's hand: the notebook, and the red tick that lands on the picture.
import * as THREE from 'three';
import { rnd, clamp, lerp } from './kit3.js';

// capitals the way a seven-year-old makes them: strokes in a box 1 high
const L = {
  A: [[[0, 1], [0.36, 0]], [[0.36, 0], [0.74, 1]], [[0.15, 0.64], [0.60, 0.62]]], B: [[[0.06, 0], [0.04, 1]], [[0.05, 0.03], [0.42, 0.06], [0.50, 0.24], [0.38, 0.44], [0.06, 0.48]], [[0.06, 0.48], [0.50, 0.52], [0.60, 0.76], [0.44, 0.97], [0.04, 1]]],
  D: [[[0.06, 0], [0.04, 1]], [[0.03, 0.02], [0.44, 0.10], [0.66, 0.46], [0.48, 0.88], [0.03, 0.99]]], E: [[[0.06, 0.01], [0.05, 1]], [[0.05, 0.02], [0.58, 0]], [[0.05, 0.48], [0.48, 0.47]], [[0.05, 0.99], [0.60, 0.97]]], F: [[[0.06, 0.01], [0.04, 1]], [[0.05, 0.02], [0.58, 0]], [[0.05, 0.47], [0.46, 0.45]]],
  G: [[[0.62, 0.16], [0.36, 0], [0.08, 0.24], [0.04, 0.66], [0.30, 1], [0.60, 0.88], [0.62, 0.58]], [[0.40, 0.56], [0.70, 0.56]]], H: [[[0.05, 0], [0.04, 1]], [[0.60, 0], [0.62, 1]], [[0.04, 0.50], [0.62, 0.48]]], I: [[[0.14, 0], [0.13, 1]]], L: [[[0.06, 0], [0.04, 0.98]], [[0.04, 0.98], [0.54, 0.96]]],
  M: [[[0.03, 1], [0.08, 0]], [[0.08, 0], [0.40, 0.62]], [[0.40, 0.62], [0.74, 0]], [[0.74, 0], [0.80, 1]]], N: [[[0.05, 1], [0.06, 0]], [[0.06, 0], [0.60, 0.98]], [[0.60, 0.98], [0.61, 0]]], O: [[[0.36, 0], [0.08, 0.22], [0.04, 0.66], [0.30, 1], [0.62, 0.78], [0.64, 0.30], [0.34, 0]]], P: [[[0.06, 0], [0.04, 1]], [[0.05, 0.02], [0.48, 0.06], [0.58, 0.28], [0.42, 0.52], [0.06, 0.56]]],
  R: [[[0.06, 0], [0.04, 1]], [[0.05, 0.02], [0.48, 0.05], [0.56, 0.26], [0.40, 0.48], [0.06, 0.52]], [[0.26, 0.52], [0.62, 1]]], S: [[[0.56, 0.14], [0.32, 0], [0.08, 0.18], [0.20, 0.42], [0.48, 0.58], [0.56, 0.82], [0.30, 1], [0.03, 0.86]]], T: [[[0, 0.02], [0.62, 0]], [[0.31, 0.01], [0.30, 1]]], X: [[[0.03, 0], [0.60, 1]], [[0.60, 0], [0.02, 1]]],
};
const WID = (c) => Math.max(...L[c].flat().map((p) => p[0]));
/** one pencil stroke through points, soft lead, uneven pressure */
function pencil(g, P, w, colr, r, n = 3) {
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = colr; const pts = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 8; k++) { const u = k / 8, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], q = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); pts.push([q(0), q(1)]); } pts.push(P[P.length - 1]);
  for (let m = 0; m < n; m++) { const ox = (r() - 0.5) * w * 0.5, oy = (r() - 0.5) * w * 0.5; g.globalAlpha = 0.55 + 0.35 * r(); g.lineWidth = w * (0.62 + 0.4 * r()); g.beginPath(); pts.forEach((p, i) => { const x = p[0] + ox + (r() - 0.5) * w * 0.16, y = p[1] + oy + (r() - 0.5) * w * 0.16; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); } g.globalAlpha = 1;
}
export function write(g, text, x, y, h, o = {}) { const r = rnd(o.seed ?? 3), at = []; let X = x; for (const c of text) { const k = h * (0.94 + 0.12 * r()), dy = (r() - 0.5) * h * 0.09, tilt = (r() - 0.5) * 0.09, w = WID(c) * k * 0.92; for (const s of L[c]) pencil(g, s.map(([u, v]) => [X + u * k * 0.92 + (v - 0.5) * k * tilt, y + dy + v * k]), o.w ?? h * 0.085, o.color || '#34343c', r); at.push([X, y + dy, w, k]); X += w + h * 0.24; } at.end = X; return at; }
/** the page: six signs, a letter crossed out of each, a tick beside five of them */
export const LIST = [['SALMON', 3], ['BEARDS', 4], ['BREAD', 2], ['FLIGHTS', 1], ['PANTS', 0], ['DEAD', 1]];
export const PAGE = { w: 1080, h: 3700, row: (i) => (i < 5 ? 900 + i * 285 : 2615), px: 2000 };
export function pageTexture() {
  const c = document.createElement('canvas'); c.width = PAGE.w; c.height = PAGE.h; const g = c.getContext('2d'), r = rnd(77); g.fillStyle = '#efe4c6'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,90,40' : '255,250,230'},${0.02 + r() * 0.03})`; g.beginPath(); g.ellipse(r() * c.width, r() * c.height, 20 + r() * 120, 8 + r() * 40, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(96,140,150,.42)'; g.lineWidth = 3; for (let y = 180; y < c.height; y += 142.5) { g.beginPath(); g.moveTo(0, y + (r() - 0.5) * 3); g.lineTo(c.width, y + (r() - 0.5) * 3); g.stroke(); } g.strokeStyle = 'rgba(190,80,70,.40)'; g.beginPath(); g.moveTo(132, 0); g.lineTo(130, c.height); g.stroke();
  const red = '#c23a28'; LIST.forEach(([t, k], i) => { const big = i === 5, h = big ? 285 : 140, x = big ? 112 : 160, at = write(g, t, x, PAGE.row(i), h, { seed: 20 + i, w: big ? 27 : 14.5 }), [lx, ly, lw, lh] = at[k], q = rnd(60 + i); pencil(g, [[lx - lw * 0.22, ly + lh * 0.92], [lx + lw * 0.45, ly + lh * 0.48], [lx + lw * 1.20, ly + lh * 0.05]], big ? 27 : 13, red, q, 4); if (!big) { const X = 935, Y = PAGE.row(i) + 62; pencil(g, [[X - 40, Y + 22], [X - 6, Y + 74], [X + 78, Y - 46]], 15, red, q, 4); } });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** the foot of the page as it lies on the table: the last word, and a last tick in pencil. draw(p): 0 nothing … 1 the whole tick. Seen from across a street, so it's written thicker than in the close shot */
export function lastPage() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 700; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; let was = -1; const A = [276, 560], B = [334, 646], C = [484, 446], K = 0.30, tip = (p) => { const u = clamp(p / K), v = clamp((p - K) / (1 - K)); return v > 0 ? [lerp(B[0], C[0], v), lerp(B[1], C[1], v)] : [lerp(A[0], B[0], u), lerp(A[1], B[1], u)]; };
  t.draw = (p) => { if (p === was) return t; was = p; const q = rnd(65), red = '#cf2f1b', out = (at, k, w) => { const [lx, ly, lw, lh] = at[k]; pencil(g, [[lx - lw * 0.30, ly + lh * 1.06], [lx + lw * 0.45, ly + lh * 0.48], [lx + lw * 1.28, ly - lh * 0.10]], w, red, q, 5); }; g.globalAlpha = 1; g.fillStyle = '#f3e9cd'; g.fillRect(0, 0, 540, 700); g.strokeStyle = 'rgba(96,140,150,.45)'; g.lineWidth = 5; for (let y = 34; y < 700; y += 71) { g.beginPath(); g.moveTo(0, y); g.lineTo(540, y); g.stroke(); }
    const old = write(g, 'PANTS', 58, 42, 74, { seed: 24, w: 13, color: '#24242b' }); out(old, 0, 13); pencil(g, [[432, 82], [452, 112], [500, 40]], 15, red, q, 4); const at = write(g, 'DEAD', 40, 212, 150, { seed: 25, w: 27, color: '#24242b' }); out(at, 1, 40);
    if (p > 0) { const P = [A]; if (p <= K) P.push(tip(p)); else P.push(B, tip(p)); pencil(g, P, 32, '#2f2f38', rnd(41), 5); } t.needsUpdate = true; return t; };
  t.tip = tip; return t;
}
/** the red tick on the picture itself. p: 0 … 1 drawn. Says whether it drew anything */
export function tick(g, p, o = {}) {
  if (p <= 0) return false; const x = o.x ?? 540, y = o.y ?? 1180, s = o.s ?? 1, r = rnd(9), P = [[x - 205 * s, y - 10 * s], [x - 60 * s, y + 165 * s], [x + 265 * s, y - 250 * s]], l1 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), l2 = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]), T = l1 + l2; g.save(); g.globalAlpha = o.a ?? 1; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let m = 0; m < 26; m++) { const w = (o.w ?? 46) * s, ox = (r() - 0.5) * w, oy = (r() - 0.5) * w * 0.7, len = T * clamp(p * 1.04 - r() * 0.02); g.strokeStyle = ['#d8432d', '#c93a27', '#e2583c', '#b83222'][m % 4]; g.lineWidth = (5 + r() * 11) * s; const dash = r() < 0.35 ? [30 + r() * 90, 3 + r() * 6] : null; g.beginPath(); const N = 60; let on = false; for (let i = 0; i <= N; i++) { const d = (T * i) / N; if (d > len) break; const u = d < l1 ? d / l1 : (d - l1) / l2, A = d < l1 ? P[0] : P[1], B = d < l1 ? P[1] : P[2], X = lerp(A[0], B[0], u) + ox + Math.sin(i * 0.5 + m) * 1.6 * s, Y = lerp(A[1], B[1], u) + oy + Math.cos(i * 0.6 + m * 2) * 1.6 * s; on ? g.lineTo(X, Y) : g.moveTo(X, Y); on = true; } if (dash) g.setLineDash(dash); else g.setLineDash([]); g.stroke(); } g.restore(); return true;
}
