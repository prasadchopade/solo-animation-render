// line.js: how this film is drawn. One thin, even black line round everything, flat colour inside it, no shading.
// The line is the same thickness on the page whether the thing is a mile off or an inch away: paths are laid down in their own
// space and stroked in the page's. A very small unevenness is pressed into every line, as if by hand. Living things are
// redrawn a few times a second (`boil`); our man isn't. Every function is a pure function of its arguments.
export const TAU = Math.PI * 2, DEG = Math.PI / 180, W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u, mix = (A, B, u) => A.map((a, i) => lerp(a, B[i], u));
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, out3 = (x) => 1 - Math.pow(1 - clamp(x), 3), in2 = (x) => clamp(x) ** 2, in3 = (x) => clamp(x) ** 3, inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// people move on twos (or threes) and hold still in between
export const twos = (t, n = 2) => Math.floor(t * 30 / n + 1e-4) * n / 30;
// 0 before a, 1 after b
export const ramp = (t, a, b) => clamp((t - a) / (b - a || 1e-6));

// ---------------------------------------------------------------- colour
// the studio's renderer (scripts/render.mjs) converts with one matrix and labels with another, so strong colours arrive shifted.
// In the film, but not in test stills (?raw), each colour is mixed so that it arrives as itself
const FIX = typeof window !== 'undefined' && !!window.C && !new URLSearchParams(location.search).has('raw');
export const ink = (h) => { if (!FIX) return h; const [R, G, B] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), y = 0.2126 * R + 0.7152 * G + 0.0722 * B, r = y + 1.402 * (R - y) / 1.5748, b = y + 1.772 * (B - y) / 1.8556, g = (y - 0.299 * r - 0.114 * b) / 0.587; return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); };
export const C = Object.fromEntries(Object.entries({
  INK: '#15130f', SALT: '#fbf7ec', SALT2: '#e9e3d2', SKY: '#3a9fd4', SKYLOW: '#8fd0f2', WHITE: '#ffffff', PAPER: '#fffdf5',
  THEIRS: '#6b4fa3', THEIRS2: '#513a82', OURS: '#aeb54a', OURS2: '#8c9335', HERS: '#dcdfa6', HERS2: '#bfc47c', THEIRN: '#c3b3e2', THEIRN2: '#a18fc9', ORANGE: '#f4701d', YELLOW: '#ffd23e', LEMON: '#ffe14a',
  HIM: '#f6d9bd', HIM2: '#e3b795', MAG: '#efc8aa', MAG2: '#d9a685', HER: '#c98a5e', HER2: '#ad6f46', THEM: '#f3cdb0',
  PLUM: '#8c2f4f', PLUM2: '#6d2140', RED: '#e03a2b', PINK: '#f4a6a0', GREY: '#b9bdc2', GREY2: '#8d939b', DARK: '#2b2d33',
  NIGHT: '#14265c', NIGHTSALT: '#8fa6dc', NIGHTLOW: '#22397c', SOUP: '#e0703a', WOOD: '#c98b4b', WOOD2: '#a86f35', BROW: '#54392f',
}).map(([k, v]) => [k, ink(v)]));

// ---------------------------------------------------------------- shapes
// A shape is a list of strokes, each { p: [[x, y], ...], z: closed }. Two ways to write one:
//   pen('M0 0C...')      an SVG path (M L H V C S Q T Z, absolute or relative)
//   thru([[x, y], [x, y, 1], ...], closed)   a smooth line through the points; a 1 makes that point a corner
const num = /-?\d*\.?\d+(?:e[-+]?\d+)?/gi;
const penCache = new Map();
export function pen(d) {
  if (typeof d !== 'string') return d; let S = penCache.get(d); if (S) return S; S = []; let cur = null, x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, last = '';
  const to = (a, b) => { cur.p.push([a, b]); x = a; y = b; }, bez = (x1, y1, x2, y2, x3, y3) => { const L = Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2), n = Math.max(3, Math.min(60, Math.ceil(L / 7))), X = x, Y = y; for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; cur.p.push([v * v * v * X + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3, v * v * v * Y + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3]); } px = x2; py = y2; x = x3; y = y3; };
  for (const m of d.matchAll(/([MLHVCSQTZ])([^MLHVCSQTZ]*)/gi)) {
    const c = m[1], r = c === c.toLowerCase(), U = c.toUpperCase(), a = (m[2].match(num) || []).map(Number); let i = 0;
    if (U === 'Z') { if (cur) cur.z = true; x = sx; y = sy; cur = null; last = U; continue; }
    do {
      const ox = r ? x : 0, oy = r ? y : 0;
      if (U === 'M' && i === 0) { cur = { p: [], z: false }; S.push(cur); to(a[0] + ox, a[1] + oy); sx = x; sy = y; i = 2; last = 'M'; continue; }
      if (!cur) { cur = { p: [[x, y]], z: false }; S.push(cur); sx = x; sy = y; }
      if (U === 'L' || U === 'M') { to(a[i] + ox, a[i + 1] + oy); i += 2; } else if (U === 'H') { to(a[i] + ox, y); i++; } else if (U === 'V') { to(x, a[i] + oy); i++; }
      else if (U === 'C') { bez(a[i] + ox, a[i + 1] + oy, a[i + 2] + ox, a[i + 3] + oy, a[i + 4] + ox, a[i + 5] + oy); i += 6; }
      else if (U === 'S') { const q = 'CS'.includes(last) ? [2 * x - px, 2 * y - py] : [x, y]; bez(...q, a[i] + ox, a[i + 1] + oy, a[i + 2] + ox, a[i + 3] + oy); i += 4; }
      else if (U === 'Q') { const qx = a[i] + ox, qy = a[i + 1] + oy, ex = a[i + 2] + ox, ey = a[i + 3] + oy, X = x, Y = y; bez(X + 2 / 3 * (qx - X), Y + 2 / 3 * (qy - Y), ex + 2 / 3 * (qx - ex), ey + 2 / 3 * (qy - ey), ex, ey); px = qx; py = qy; i += 4; }
      else if (U === 'T') { const q = 'QT'.includes(last) ? [2 * x - px, 2 * y - py] : [x, y], ex = a[i] + ox, ey = a[i + 1] + oy, X = x, Y = y; bez(X + 2 / 3 * (q[0] - X), Y + 2 / 3 * (q[1] - Y), ex + 2 / 3 * (q[0] - ex), ey + 2 / 3 * (q[1] - ey), ex, ey); px = q[0]; py = q[1]; i += 2; }
      last = U;
    } while (i < a.length);
  }
  if (penCache.size > 6000) penCache.clear(); penCache.set(d, S); return S;
}
export function thru(P, closed = false, step = 5) {
  const n = P.length, out = [], get = (i) => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]), m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const b = get(i), c = get(i + 1), a = b[2] ? b : get(i - 1), d = c[2] ? c : get(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.max(4, Math.ceil(L / step));
    // centripetal spacing keeps the line from overshooting where the points are uneven
    const ta = Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1e-3, tb = Math.sqrt(L) || 1e-3, tc = Math.sqrt(Math.hypot(d[0] - c[0], d[1] - c[1])) || 1e-3, M = [0, 1].map((q) => { const m1 = a === b ? (c[q] - b[q]) / tb : ((b[q] - a[q]) / ta - (c[q] - a[q]) / (ta + tb) + (c[q] - b[q]) / tb), m2 = d === c ? (c[q] - b[q]) / tb : ((c[q] - b[q]) / tb - (d[q] - b[q]) / (tb + tc) + (d[q] - c[q]) / tc); return [m1 * tb, m2 * tb]; });
    for (let j = 0; j < k; j++) { const u = j / k, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => (2 * u3 - 3 * u2 + 1) * b[q] + (u3 - 2 * u2 + u) * M[q][0] + (-2 * u3 + 3 * u2) * c[q] + (u3 - u2) * M[q][1])); }
  }
  if (!closed) out.push([P[n - 1][0], P[n - 1][1]]); return [{ p: out, z: closed }];
}
export const oval = (x, y, rx, ry = rx, a = 0) => { const n = Math.max(26, Math.min(110, Math.ceil((rx + ry) / 2))), ca = Math.cos(a), sa = Math.sin(a), p = []; for (let i = 0; i < n; i++) { const q = i / n * TAU, u = Math.cos(q) * rx, v = Math.sin(q) * ry; p.push([x + u * ca - v * sa, y + u * sa + v * ca]); } return [{ p, z: true }]; };
export const arc = (x, y, rx, ry, a0, a1, a = 0) => { const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * (rx + ry) / 12)), ca = Math.cos(a), sa = Math.sin(a), p = []; for (let i = 0; i <= n; i++) { const q = lerp(a0, a1, i / n), u = Math.cos(q) * rx, v = Math.sin(q) * ry; p.push([x + u * ca - v * sa, y + u * sa + v * ca]); } return [{ p, z: false }]; };
export const box = (x, y, w, h) => [{ p: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], z: true }];
export const poly = (P, z = true) => [{ p: P, z }];
export const seg = (x0, y0, x1, y1) => [{ p: [[x0, y0], [x1, y1]], z: false }];
export const flip = (S, x = 0) => pen(S).map((s) => ({ p: s.p.map(([a, b]) => [2 * x - a, b]), z: s.z }));
export const move = (S, dx, dy, k = 1, a = 0) => { const ca = Math.cos(a) * k, sa = Math.sin(a) * k; return pen(S).map((s) => ({ p: s.p.map(([x, y]) => [dx + x * ca - y * sa, dy + x * sa + y * ca]), z: s.z })); };
// from one shape to another with the same number of points
export const morph = (A, B, u) => A.map((s, i) => ({ z: s.z, p: s.p.map(([x, y], j) => [lerp(x, B[i].p[j][0], u), lerp(y, B[i].p[j][1], u)]) }));

// ---------------------------------------------------------------- the line
export const LW = 5;
// the page: the transform everything is stroked in (set once per frame, before anything is drawn)
let BASE = null, K0 = 1, SEED = 0, AMP = 1.0;
export const page = (g) => { BASE = g.getTransform(); K0 = Math.hypot(BASE.a, BASE.b); SEED = 0; AMP = 1; };
// inside fn every line belongs to one redrawing: living things pass the number of the drawing they're on
export const redraw = (seed, fn, amp = 1) => { const s = SEED, a = AMP; SEED = seed; AMP = amp; fn(); SEED = s; AMP = a; };
// which of its drawings a living thing is on: three of them, seven times a second
export const alive = (t, who = 0) => (who * 7.3 + [0, 1, 2, 1][Math.floor(t * 7.5 + who * 0.37) % 4] * 2.1);
function lay(g, S, k) {
  const A = AMP * 0.85 / k, f = k; g.beginPath();
  for (const s of S) {
    const p = s.p, n = p.length; if (!n) continue;
    for (let i = 0; i < n; i++) { const [x, y] = p[i], u = x * f, v = y * f, dx = A * (Math.sin(u * 0.019 + v * 0.011 + SEED) + 0.6 * Math.sin(v * 0.043 - u * 0.013 + SEED * 1.7)), dy = A * (Math.sin(v * 0.021 - u * 0.009 + SEED * 1.3 + 2) + 0.6 * Math.sin(u * 0.039 + v * 0.017 + SEED * 0.7)); if (i) g.lineTo(x + dx, y + dy); else g.moveTo(x + dx, y + dy); }
    if (s.z) g.closePath();
  }
}
const scaleOf = (m) => Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) / K0 || 1e-6;
// draw(g, shape, fill, { line, w }): fill (or null), then the line (line: null for none)
export function draw(g, S, fill, o = {}) {
  S = pen(S); const m = g.getTransform(), k = scaleOf(m); lay(g, S, k);
  if (fill) { g.fillStyle = fill; g.fill(o.rule || 'nonzero'); }
  const line = o.line === undefined ? C.INK : o.line;
  if (line) { g.setTransform(BASE); g.strokeStyle = line; g.lineWidth = o.w ?? LW; g.lineCap = o.cap || 'round'; g.lineJoin = 'round'; g.stroke(); g.setTransform(m); }
}
export const stroke = (g, S, w, line) => draw(g, S, null, { w, line });
export const flat = (g, S, c, rule) => draw(g, S, c, { line: null, rule });
export const at = (g, x, y, a, s, fn) => { g.save(); g.translate(x, y); if (a) g.rotate(a); if (Array.isArray(s)) g.scale(s[0], s[1]); else if (s !== 1) g.scale(s, s); fn(g); g.restore(); };
export const within = (g, S, fn) => { S = pen(S); g.save(); lay(g, S, scaleOf(g.getTransform())); g.clip(); fn(g); g.restore(); };
export const both = (g, fn) => { fn(g, 1); g.save(); g.scale(-1, 1); fn(g, -1); g.restore(); };
export const wash = (g, c, x = -200, y = -200, w = W + 400, h = H + 400) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

// ---------------------------------------------------------------- limbs and poses
// two bones: shoulder S to wrist P, lengths a and b, the elbow on one side (+1 or -1)
export function elbow(S, P, a, b, side) { let dx = P[0] - S[0], dy = P[1] - S[1], d = Math.hypot(dx, dy) || 1; const m = (a + b) * 0.999; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), ux = dx / d, uy = dy / d; return { E: [S[0] + ux * x - uy * h * side, S[1] + uy * x + ux * h * side], W: [S[0] + dx, S[1] + dy] }; }
// keyed poses: K = [[time, {numbers}, seconds], ...]. Each move takes `seconds` and ends on its own time; everything between is a hold
export function pose(t, K, d = 0.2) { let i = 0; while (i + 1 < K.length && t >= K[i + 1][0] - (K[i + 1][2] ?? d)) i++; const A = K[Math.max(0, i - 1)][1], B = K[i][1]; if (i === 0) return { ...B }; const dd = K[i][2] ?? d, u = inOut((t - (K[i][0] - dd)) / dd), o = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[k] ?? B[k], b = B[k] ?? A[k]; o[k] = typeof b === 'number' && typeof a === 'number' ? lerp(a, b, u) : (u < 0.5 ? a : b); } return o; }

// ---------------------------------------------------------------- lots of lines, each placed
// a point along a polyline, u = 0..1, and the piece of it between two places
const lens = (p) => { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return L; };
export function along(S, u) { const p = pen(S)[0].p, L = lens(p), d = clamp(u) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = p[i - 1], b = p[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; }
export function part(S, u0, u1, n = 16) { const p = []; for (let i = 0; i <= n; i++) { const q = along(S, lerp(u0, u1, i / n)); p.push([q[0], q[1]]); } return [{ p, z: false }]; }
// a family of lines between two guides: n of them, each started, ended and sometimes broken a little differently
export function family(g, A, B, n, o = {}) {
  A = pen(A); B = pen(B); const seed = o.seed ?? 1, trim = o.trim ?? 0.12, gap = o.gap ?? 0.35, w = o.w ?? 3.4, N = 18;
  for (let k = 0; k < n; k++) {
    const v = n === 1 ? 0.5 : k / (n - 1), r = (q) => rnd(seed * 31 + k * 7 + q), a0 = r(1) * trim + (o.in ?? 0), a1 = 1 - r(2) * trim - (o.out ?? 0), pts = [];
    for (let i = 0; i <= N; i++) { const u = lerp(a0, a1, i / N), a = along(A, u), b = along(B, u), q = clamp(v + (r(3) - 0.5) * 0.35 / n); pts.push([lerp(a[0], b[0], q), lerp(a[1], b[1], q)]); }
    if (r(4) < gap) { const c = 3 + Math.floor(r(5) * (N - 7)); stroke(g, [{ p: pts.slice(0, c), z: false }], w, o.line); stroke(g, [{ p: pts.slice(c + 2), z: false }], w, o.line); } else stroke(g, [{ p: pts, z: false }], w, o.line);
  }
}
// hairs growing out of a line: n of them, `len` long, leaning by `lean(u)` radians from the line's own direction
export function hairs(g, S, n, len, lean, o = {}) { const seed = o.seed ?? 1; for (let k = 0; k < n; k++) { const u = (k + 0.5 + (rnd(seed + k * 3.1) - 0.5) * 0.9) / n, [x, y, a] = along(S, u), q = a + lean(u) + (rnd(seed + k * 5.7) - 0.5) * (o.wild ?? 0.4), L = (typeof len === 'function' ? len(u) : len) * (0.7 + 0.6 * rnd(seed + k * 9.3)), c = (o.curl ?? 0.25) * (rnd(seed + k * 2.3) - (o.bias ?? 0.3)), ex = x + Math.cos(q) * L, ey = y + Math.sin(q) * L, mx = (x + ex) / 2 - Math.sin(q) * L * c, my = (y + ey) / 2 + Math.cos(q) * L * c; stroke(g, thru([[x, y], [mx, my], [ex, ey]], false, 5), o.w ?? 3.2, o.line); } }

// ---------------------------------------------------------------- tubes: fingers, arms, sleeves, hoses
// a smooth tube through the points P, as wide as W says at each of them. Returns its outline as an open line (one side, round
// the tip, back up the other side) and as a closed shape to fill. tip: 'round', 'flat' or 'none'
export function tube(P, W2, tip = 'round') {
  const mid = thru(P, false, 4)[0].p, L = lens(mid), tot = L[L.length - 1] || 1, pl = lens(P.map((q) => [q[0], q[1]])), pt = pl[pl.length - 1] || 1, width = (d) => { const u = d / tot * pt; let i = 1; while (i < pl.length - 1 && pl[i] < u) i++; const k = clamp((u - pl[i - 1]) / (pl[i] - pl[i - 1] || 1)); return lerp(W2[i - 1], W2[i], smooth(k)) / 2; };
  const A = [], B = [], n = mid.length; let ux = 1, uy = 0;
  for (let i = 0; i < n; i++) { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, r = width(L[i]); ux = dx / d; uy = dy / d; A.push([mid[i][0] - uy * r, mid[i][1] + ux * r]); B.push([mid[i][0] + uy * r, mid[i][1] - ux * r]); }
  const cap = []; if (tip === 'round') { const [x, y] = mid[n - 1], r = width(tot), a = Math.atan2(uy, ux); for (let i = 1; i < 10; i++) { const q = a + Math.PI / 2 - i / 10 * Math.PI; cap.push([x + Math.cos(q) * r, y + Math.sin(q) * r]); } }
  const p = [...A, ...cap, ...B.reverse()]; return { open: tip === 'none' ? [{ p: A, z: false }, { p: B, z: false }] : [{ p, z: false }], shut: [{ p, z: true }] };
}
export function limb(g, P, W2, fill, o = {}) { const t = tube(P, W2, o.tip ?? 'round'); flat(g, t.shut, fill); if (o.line !== null) stroke(g, t.open, o.w, o.line); return t; }

// the outline of a closed shape, without the stretches where skip(x, y) is true: where an ear joins a head there's no line
export function gaps(S, skip) { const p = pen(S)[0].p, n = p.length, out = []; let k0 = p.findIndex(([x, y]) => skip(x, y)); if (k0 < 0) return [{ p, z: true }]; let cur = null; for (let i = 0; i <= n; i++) { const q = p[(k0 + i) % n]; if (skip(q[0], q[1])) { if (cur && cur.p.length > 1) out.push(cur); cur = null; } else { if (!cur) cur = { p: [], z: false }; cur.p.push(q); } } if (cur && cur.p.length > 1) out.push(cur); return out; }
