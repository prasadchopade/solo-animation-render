// pen.js: one fat four-colour ballpoint, and the paper it's used on.
// A ballpoint can't do grey, glow or blur, so nothing here can either: dark means more lines. Every function is a pure function
// of its arguments and of BOIL, the number of the drawing we're on, which a frame sets before it paints anything.
export const TAU = Math.PI * 2, DEG = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, out3 = (x) => 1 - Math.pow(1 - clamp(x), 3), in2 = (x) => clamp(x) ** 2;
export const inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const mix = (A, B, u) => A.map((v, i) => lerp(v, B[i], u));
export const twos = (t, n = 2) => Math.floor(t * 30 / n + 1e-4) * n / 30;

// the studio's renderer converts colours with one matrix and labels them with another, so strong ones arrive shifted. In the film,
// but not in test stills (?raw), every ink is mixed so that it arrives as itself (106 found this)
const FIX = typeof window !== 'undefined' && !!window.C && !new URLSearchParams(location.search).has('raw');
export const hue = (h) => { if (!FIX) return h; const [R, G, B] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), y = 0.2126 * R + 0.7152 * G + 0.0722 * B, r = y + 1.402 * (R - y) / 1.5748, b = y + 1.772 * (B - y) / 1.8556, g = (y - 0.299 * r - 0.114 * b) / 0.587; return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); };
export const INK = { B: hue('#2137ad'), K: hue('#211f28'), R: hue('#d41b2c'), G: hue('#078a48') }, PAPER = hue('#f9f6ef');

// ---------------------------------------------------------------- chance, always the same
export const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export function dice(a) { a = (a * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const val = (i, s) => { let h = (i * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (((h ^ (h >>> 16)) >>> 0) / 4294967296) * 2 - 1; };
export const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return val(i, s) + (val(i + 1, s) - val(i, s)) * u; };
export const S = { boil: 0, z: 1, k: 1, n: 0, lim: Infinity };                            // boil: which drawing of the same thing this is (0, 1, 2…). z: how big we're drawing, so that the line stays one width. k: how hard it's pressed (things far away get a lighter hand). n, lim: stop after so many strokes
export const boil = (n) => { S.boil = n | 0; };

// ---------------------------------------------------------------- curves: [x, y] is smooth, [x, y, 1] is a corner
export function spline(P, closed = false, step = 7) {
  const n = P.length; if (n < 2) return P.map((p) => [p[0], p[1]]);
  const out = [[P[0][0], P[0][1]]], m = closed ? n : n - 1, at = (i) => (closed ? P[(i + n) % n] : P[i]);
  for (let i = 0; i < m; i++) {
    const p1 = at(i), p2 = at(i + 1), p0 = p1[2] ? null : at(i - 1), p3 = p2[2] ? null : at(i + 2), d2 = Math.sqrt(Math.hypot(p2[0] - p1[0], p2[1] - p1[1])) || 1e-3;
    let a = [p1[0] + (p2[0] - p1[0]) / 3, p1[1] + (p2[1] - p1[1]) / 3], b = [p2[0] - (p2[0] - p1[0]) / 3, p2[1] - (p2[1] - p1[1]) / 3];
    if (p0) { const d1 = Math.sqrt(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])) || 1e-3, k = 3 * d1 * (d1 + d2); a = [0, 1].map((j) => (d1 * d1 * p2[j] - d2 * d2 * p0[j] + (2 * d1 * d1 + 3 * d1 * d2 + d2 * d2) * p1[j]) / k); }
    if (p3) { const d3 = Math.sqrt(Math.hypot(p3[0] - p2[0], p3[1] - p2[1])) || 1e-3, k = 3 * d3 * (d3 + d2); b = [0, 1].map((j) => (d3 * d3 * p1[j] - d2 * d2 * p3[j] + (2 * d3 * d3 + 3 * d3 * d2 + d2 * d2) * p2[j]) / k); }
    if (!p0 && p3) a = [p1[0] + (b[0] - p1[0]) * 0.55, p1[1] + (b[1] - p1[1]) * 0.55];
    if (p0 && !p3) b = [p2[0] + (a[0] - p2[0]) * 0.55, p2[1] + (a[1] - p2[1]) * 0.55];
    const len = Math.hypot(a[0] - p1[0], a[1] - p1[1]) + Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(p2[0] - b[0], p2[1] - b[1]), k = Math.max(1, Math.round(len / step));
    for (let j = 1; j <= k; j++) { const u = j / k, v = 1 - u, c0 = v * v * v, c1 = 3 * v * v * u, c2 = 3 * v * u * u, c3 = u * u * u; out.push([c0 * p1[0] + c1 * a[0] + c2 * b[0] + c3 * p2[0], c0 * p1[1] + c1 * a[1] + c2 * b[1] + c3 * p2[1]]); }
  }
  return out;
}
export const loop = (P, step) => { const D = spline(P, true, step); D.pop(); return D; };
export const oval = (x, y, rx, ry = rx, a = 0, n = 40) => Array.from({ length: n }, (_, i) => { const u = (i / n) * TAU, c = Math.cos(u) * rx, s = Math.sin(u) * ry; return [x + c * Math.cos(a) - s * Math.sin(a), y + c * Math.sin(a) + s * Math.cos(a)]; });
export const box = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
export const move = (P, x, y, a = 0, s = 1) => { const c = Math.cos(a), n = Math.sin(a), sx = Array.isArray(s) ? s[0] : s, sy = Array.isArray(s) ? s[1] : s; return P.map((p) => { const u = p[0] * sx, v = p[1] * sy, q = [x + u * c - v * n, y + u * n + v * c]; if (p[2]) q.push(1); return q; }); };
export const flip = (P) => P.map((p) => [-p[0], ...p.slice(1)]);
// a limb: a centre line and a width at each of its points → its outline
export function tube(C, W, step = 8) { const D = spline(C, false, step), n = D.length, L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1])); const T = L[n - 1] || 1, k = W.length - 1, a = [], b = []; for (let i = 0; i < n; i++) { const p = D[Math.max(0, i - 1)], q = D[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, u = (L[i] / T) * k, j = Math.min(k - 1, Math.floor(u)), w = lerp(W[j], W[j + 1] ?? W[j], smooth(u - j)) / 2; a.push([D[i][0] - dy / d * w, D[i][1] + dx / d * w]); b.push([D[i][0] + dy / d * w, D[i][1] - dx / d * w]); } return { poly: a.concat(b.reverse()), a, b: b.slice().reverse(), mid: D }; }
// two bones: shoulder S to hand W, lengths a and b, the elbow on one side (+1 or -1)
export function elbow(A, W, a, b, side) { let dx = W[0] - A[0], dy = W[1] - A[1], d = Math.hypot(dx, dy) || 1; const m = (a + b) * 0.999; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), ux = dx / d, uy = dy / d; return { E: [A[0] + ux * x - uy * h * side, A[1] + uy * x + ux * h * side], W: [A[0] + dx, A[1] + dy] }; }

// ---------------------------------------------------------------- the line. A sure hand: long curves, gone over twice, ends that overshoot
function trace(g, D, seed, amp, ext, z = 1) {
  const n = D.length; let L = 0; g.beginPath();
  const p0 = D[0], p1 = D[Math.min(n - 1, 2)], q0 = D[n - 1], q1 = D[Math.max(0, n - 3)], d0 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]) || 1, d1 = Math.hypot(q0[0] - q1[0], q0[1] - q1[1]) || 1;
  const at = (x, y, l) => [x + (noise(l * z / 150, seed) + 0.3 * noise(l * z / 41, seed + 7)) * amp, y + (noise(l * z / 150, seed + 13) + 0.3 * noise(l * z / 41, seed + 19)) * amp];
  if (ext[0]) { const q = at(p0[0] + (p0[0] - p1[0]) / d0 * ext[0], p0[1] + (p0[1] - p1[1]) / d0 * ext[0], -ext[0]); g.moveTo(q[0], q[1]); }
  for (let i = 0; i < n; i++) { if (i) L += Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1]); const q = at(D[i][0], D[i][1], L); i || ext[0] ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
  if (ext[1]) { const q = at(q0[0] + (q0[0] - q1[0]) / d1 * ext[1], q0[1] + (q0[1] - q1[1]) / d1 * ext[1], L + ext[1]); g.lineTo(q[0], q[1]); }
}
// part of a polyline, from a to b of its length (0..1)
export function part(D, a, b) { const L = [0]; for (let i = 1; i < D.length; i++) L.push(L[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1])); const T = L[L.length - 1], A = a * T, B = b * T, out = [], pt = (s) => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [lerp(D[i - 1][0], D[i][0], u), lerp(D[i - 1][1], D[i][1], u)]; }; if (B <= A) return [pt(A), pt(A)]; out.push(pt(A)); for (let i = 0; i < L.length; i++) if (L[i] > A && L[i] < B) out.push(D[i]); out.push(pt(B)); return out; }
// o: ink, w, seed, passes, loose (how far the passes stray), closed, over (overshoot), a (how hard it's pressed), to (how much of it is drawn), dense (the points are already a curve)
export function line(g, P, o = {}) {
  if (S.n++ >= S.lim) return;
  const z = S.z, w = (o.w ?? 5) * S.k / z, passes = o.passes ?? 2, seed = (o.seed ?? 1) * 31 + (o.still ? 0 : S.boil) * 977, loose = o.loose ?? 1, a = o.a ?? 0.84, over = o.over ?? w * 0.9;
  let D = o.dense ? P : spline(P, o.closed, 7 / z); if (D.length < 2) return;
  if (o.closed) { const k = Math.max(3, Math.round(D.length * 0.05)), s = Math.floor(rnd(o.seed ?? 1) * D.length); D = D.slice(s).concat(D.slice(0, s)); D = D.concat(D.slice(0, k)); }
  if (o.to != null && o.to < 1) { if (o.to <= 0) return; D = part(D, 0, o.to); }
  g.strokeStyle = g.fillStyle = INK[o.ink || 'K']; g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'multiply';
  for (let k = 0; k < passes; k++) { const e = o.closed ? [0, 0] : [over * (rnd(seed + k * 3) - 0.25), over * (rnd(seed + k * 5 + 1) * 1.3 - 0.3)]; trace(g, k % 2 ? D.slice().reverse() : D, seed + k * 101, loose * w * (k ? 0.5 : 0.3), e.map((v) => Math.max(0, v)), z); g.globalAlpha = a * (k ? 0.72 : 1); g.lineWidth = w * (k ? 0.78 : 1); g.stroke(); }
  g.globalAlpha = 1;
}
// ---------------------------------------------------------------- paper left alone: clear a shape out of whatever's been drawn behind it
export function blank(g, D, grow = 0) { if (S.n >= S.lim) return; g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.fillStyle = g.strokeStyle = '#000'; g.beginPath(); D.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); if (grow > 0) { g.lineJoin = 'round'; g.lineWidth = grow * 2 / S.z; g.stroke(); } g.restore(); }
export const within = (g, D, fn) => { g.save(); g.beginPath(); D.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip(); fn(); g.restore(); };

// ---------------------------------------------------------------- shading: back and forth, in patches as wide as a wrist can swing
// D: a polygon (dense points). ang in degrees. gap between lines. len: how long a stroke the hand makes. zig: the pen stays down between lines
export function hatch(g, D, o = {}) {
  if (S.n++ >= S.lim) return;
  const ang = (o.ang ?? 60) * DEG, z = S.z, gap = (o.gap ?? 9) * Math.sqrt(S.k) / z, w = (o.w ?? 3.4) * S.k / z, len = (o.len ?? 150) / z, seed = (o.seed ?? 1) * 17 + (o.still ? 0 : S.boil) * 389, jag = (o.jag ?? 4) / z, a = o.a ?? 0.78, zig = o.zig ?? 1, bow = o.bow ?? 0.03, c = Math.cos(ang), n = Math.sin(ang), holes = o.holes || [];
  const R = (p) => [p[0] * c + p[1] * n, -p[0] * n + p[1] * c], U = (x, y) => [x * c - y * n, x * n + y * c], polys = [D].concat(holes).map((q) => q.map(R));
  let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const p of polys[0]) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
  const cut = (q, y) => { const X = []; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const A = q[j], B = q[i]; if ((A[1] > y) !== (B[1] > y)) X.push(A[0] + (y - A[1]) / (B[1] - A[1]) * (B[0] - A[0])); } return X.sort((u, v) => u - v); };
  const rows = Math.floor((y1 - y0) / gap), cols = Math.max(1, Math.round((x1 - x0) / len)), chain = Array.from({ length: cols }, () => []), dir = Array(cols).fill(0), left = Array(cols).fill(0);
  g.strokeStyle = INK[o.ink || 'B']; g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'multiply';
  const put = (j, i) => { const C = chain[j]; if (C.length > 1) { g.globalAlpha = a * (0.82 + 0.3 * rnd(seed + j * 7.3 + i * 1.7)); g.lineWidth = w * (0.88 + 0.24 * rnd(seed + j * 3.1 + i * 2.3)); g.beginPath(); g.moveTo(C[0][0], C[0][1]); for (let k = 1; k < C.length; k++) { const q = C[k]; q.length > 2 ? g.quadraticCurveTo(q[2], q[3], q[0], q[1]) : g.lineTo(q[0], q[1]); } g.stroke(); } chain[j] = []; };
  for (let i = 0; i <= rows; i++) {
    const y = y0 + (i + 0.5) * gap + noise(i * 1.7, seed + 3) * gap * 0.3, X = cut(polys[0], y); let Sg = []; for (let k = 0; k + 1 < X.length; k += 2) Sg.push([X[k], X[k + 1]]);
    for (let h = 1; h < polys.length; h++) { const H = cut(polys[h], y); for (let k = 0; k + 1 < H.length; k += 2) { const N = []; for (const s of Sg) { if (H[k + 1] <= s[0] || H[k] >= s[1]) N.push(s); else { if (H[k] > s[0]) N.push([s[0], H[k]]); if (H[k + 1] < s[1]) N.push([H[k + 1], s[1]]); } } Sg = N; } }
    for (let j = 0; j < cols; j++) {
      const wall = (m) => (m <= 0 ? -1e9 : m >= cols ? 1e9 : x0 + (m / cols) * (x1 - x0) + noise(i * 0.11, seed + m * 29) * len * 0.3 + (rnd(seed + i * 3.3 + m) - 0.5) * 16 / z), A = wall(j) - 5 / z, B = wall(j + 1) + 5 / z; let got = 0;
      for (const s of Sg) {
        let u = Math.max(s[0], A), v = Math.min(s[1], B); if (v - u < (o.min ?? 5) / z) continue; got++;
        u += (rnd(seed + i * 5.1 + j * 2.9) - 0.5) * jag * 2; v += (rnd(seed + i * 7.7 + j * 4.3) - 0.5) * jag * 2; if (v <= u) continue;
        if (got > 1 || !zig || left[j] <= 0) { put(j, i); left[j] = (o.run ?? 16) * (0.5 + rnd(seed + i * 1.3 + j * 9.1)); }
        const r = dir[j] & 1, C = chain[j], e = zig ? [r ? u : v] : r ? [v, u] : [u, v];
        if (!C.length && zig) { const P = U(r ? v : u, y - gap * 0.5); C.push(P); }
        if (!zig && C.length) { put(j, i); }
        for (const x of e) { const P = U(x, y + gap * 0.3 * (rnd(seed + i * 2.1 + j) - 0.5)), L0 = chain[j][chain[j].length - 1]; if (L0) { const dx = P[0] - L0[0], dy = P[1] - L0[1], k = bow * (r ? -1 : 1) * (0.5 + rnd(seed + i * 4.4)); chain[j].push([P[0], P[1], (P[0] + L0[0]) / 2 - dy * k, (P[1] + L0[1]) / 2 + dx * k]); } else chain[j].push(P); }
        dir[j]++; left[j]--;
      }
      if (!got) put(j, i);
    }
  }
  for (let j = 0; j < cols; j++) put(j, rows + 9); g.globalAlpha = 1;
}
// as dark as it goes: two lots of hatching, close together
export const solid = (g, D, o = {}) => { const gap = o.gap ?? 5.2, ang = o.ang ?? 62; hatch(g, D, { ...o, gap, ang, a: o.a ?? 0.8 }); hatch(g, D, { ...o, gap: gap * 1.25, ang: ang - (o.turn ?? 52), a: (o.a ?? 0.8) * 0.9, seed: (o.seed ?? 1) + 50 }); };
// curls: one long line that never stops going round
export function curls(g, D, o = {}) { if (S.n++ >= S.lim) return; const q = o.fix ? Math.max(1, Math.pow(1 / S.z, 0.45)) : 1, gap = (o.gap ?? 20) * q, r = (o.r ?? 12) * q, w = (o.w ?? 3.4) * S.k / S.z, seed = (o.seed ?? 1) * 23 + (o.still ? 0 : S.boil) * 571; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of D) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const P2 = new Path2D(); D.forEach((p, i) => (i ? P2.lineTo(p[0], p[1]) : P2.moveTo(p[0], p[1]))); P2.closePath(); g.strokeStyle = INK[o.ink || 'K']; g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'multiply'; const probe = PROBE(); let n = 0;
  for (let y = y0; y <= y1; y += gap) for (let x = x0 + (Math.round((y - y0) / gap) % 2 ? gap / 2 : 0); x <= x1; x += gap) { n++; const cx = x + (rnd(seed + n * 1.1) - 0.5) * gap * 0.5, cy = y + (rnd(seed + n * 2.3) - 0.5) * gap * 0.5; if (!probe.isPointInPath(P2, cx, cy)) continue; const a0 = rnd(seed + n * 3.7) * TAU, turns = 1.15 + rnd(seed + n * 4.9) * 0.8, rr = r * (0.75 + 0.5 * rnd(seed + n * 6.1)); g.globalAlpha = (o.a ?? 0.8) * (0.8 + 0.3 * rnd(seed + n * 8.3)); g.lineWidth = w; g.beginPath(); for (let k = 0; k <= 18; k++) { const u = k / 18, th = a0 + u * turns * TAU, q = rr * (0.35 + 0.65 * u); k ? g.lineTo(cx + Math.cos(th) * q, cy + Math.sin(th) * q * 0.9) : g.moveTo(cx + Math.cos(th) * q, cy + Math.sin(th) * q * 0.9); } g.stroke(); } g.globalAlpha = 1; }
let _p; const PROBE = () => (_p ||= document.createElement('canvas').getContext('2d'));
// a full stop, leaned on
export function dot(g, x, y, r, ink = 'K', seed = 1) { if (S.n++ >= S.lim) return; g.fillStyle = INK[ink]; g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.9; g.beginPath(); const s = seed + S.boil * 7; for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, q = r * (1 + 0.16 * noise(i * 0.9 % 12.6, s)); i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); g.globalAlpha = 1; }
// a lighter hand
export const light = (k, fn) => { const was = S.k; S.k = was * k; fn(); S.k = was; };
export const at = (g, x, y, a, s, fn) => { const z = S.z; g.save(); g.translate(x, y); if (a) g.rotate(a); if (Array.isArray(s)) { g.scale(s[0], s[1]); S.z = z * Math.sqrt(Math.abs(s[0] * s[1])); } else if (s !== 1) { g.scale(s, s); S.z = z * s; } fn(g); g.restore(); S.z = z; };

// ---------------------------------------------------------------- the paper: the ink sits on top of its tooth, so a few specks stay white
let _t; function tooth() { if (_t) return _t; const n = 420, c = document.createElement('canvas'); c.width = c.height = n; const k = c.getContext('2d'), I = k.createImageData(n, n), d = dice(77), A = Float32Array.from({ length: n * n }, () => d()); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = (u, v) => A[((y + v + n) % n) * n + ((x + u + n) % n)], v = (q(0, 0) * 2 + q(1, 0) + q(0, 1) + q(1, 1) * 0.7 + q(-1, 0) * 0.5) / 5.2; I.data[(y * n + x) * 4 + 3] = v > 0.6 ? Math.min(120, (v - 0.6) * 800) : 0; } k.putImageData(I, 0, 0); return (_t = c); }
const pool = []; let depth = 0;
// one sheet: `print` is what the form came with, `draw` is the pen
export function sheet(g, W, H, print, draw, o = {}) {
  const z = o.z || 1, c = pool[depth] || (pool[depth] = document.createElement('canvas')); if (c.width !== W * z || c.height !== H * z) { c.width = W * z; c.height = H * z; }
  const k = c.getContext('2d'); k.reset ? k.reset() : k.clearRect(0, 0, c.width, c.height); k.scale(z, z); depth++; draw(k); depth--;
  k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = o.tooth ?? 0.55; k.globalCompositeOperation = 'destination-out'; k.fillStyle = k.createPattern(tooth(), 'repeat'); k.fillRect(0, 0, c.width, c.height);
  g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; if (o.paper !== null) { g.fillStyle = o.paper || PAPER; g.fillRect(0, 0, W, H); } if (print) print(g); g.globalCompositeOperation = 'multiply'; g.drawImage(c, 0, 0, W, H); g.restore();
}
