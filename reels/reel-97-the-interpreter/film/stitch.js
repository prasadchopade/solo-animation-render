// stitch.js: wool embroidery on linen, drawn stitch by stitch on a 2D canvas. Everything is seeded and a pure function of its arguments.
//   geometry   sm(points) a closed smooth shape · cv(points) an open curve ([x, y, 1] = a corner) · resample
//   fills      laid (long parallel threads, held by bars and tacks) · rows (stitches that follow the shape's own outline, ring inside ring)
//              ruled (stitches that flow between two edges: hair, beards, folds) · satin (short stitches across a stroke: letters)
//   lines      stem (a rope of short slanting stitches) · knot
//   cloth      linen(w, h, colour)
//   parts      part(id, box, paint) a piece of cut cloth, painted once and kept · pin(g, part, pose) puts it on the picture with its shadow
(() => {
  const C = window.C, TAU = Math.PI * 2;
  const rng = (s) => C.mulberry32(s >>> 0);
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const clamp = C.clamp, lerp = C.lerp;

  // ------------------------------------------------------------------ colour
  const hex = (h) => (Array.isArray(h) ? h : [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const mix = (a, b, k) => { a = hex(a); b = hex(b); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
  const lit = (c, k) => (k <= 1 ? [c[0] * k, c[1] * k, c[2] * k] : mix(c, [255, 246, 226], (k - 1)));
  const css = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;

  // ------------------------------------------------------------------ curves
  // centripetal Catmull-Rom through the points, flattened
  function span(p0, p1, p2, p3, out, step) {
    const d = (a, b) => Math.max(1e-6, Math.hypot(a[0] - b[0], a[1] - b[1]));
    const d1 = d(p0, p1), d2 = d(p1, p2), d3 = d(p2, p3), a1 = Math.sqrt(d1), a2 = Math.sqrt(d2), a3 = Math.sqrt(d3);
    const b1 = [0, 1].map((k) => (d1 * p2[k] - d2 * p0[k] + (2 * d1 + 3 * a1 * a2 + d2) * p1[k]) / (3 * a1 * (a1 + a2)));
    const b2 = [0, 1].map((k) => (d3 * p1[k] - d2 * p3[k] + (2 * d3 + 3 * a3 * a2 + d2) * p2[k]) / (3 * a3 * (a3 + a2)));
    const n = Math.max(2, Math.ceil(d2 / step));
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t, A = u * u * u, B = 3 * u * u * t, D = 3 * u * t * t, E = t * t * t;
      out.push([A * p1[0] + B * b1[0] + D * b2[0] + E * p2[0], A * p1[1] + B * b1[1] + D * b2[1] + E * p2[1]]);
    }
  }
  const refl = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1]];
  function cv(P, step = 4) {
    if (P.some((p, i) => p[2] && i > 0 && i < P.length - 1)) {                 // corners split the curve
      const out = []; let run = [P[0]];
      for (let i = 1; i < P.length; i++) { run.push(P[i]); if (P[i][2] || i === P.length - 1) { const q = cv(run.map((p) => [p[0], p[1]]), step); out.push(...(out.length ? q.slice(1) : q)); run = [P[i]]; } }
      return out;
    }
    const out = [[P[0][0], P[0][1]]], n = P.length;
    if (n === 2) { const m = Math.max(1, Math.ceil(Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) / step)); for (let i = 1; i <= m; i++) out.push([lerp(P[0][0], P[1][0], i / m), lerp(P[0][1], P[1][1], i / m)]); return out; }
    for (let i = 0; i < n - 1; i++) span(P[i - 1] || refl(P[0], P[1]), P[i], P[i + 1], P[i + 2] || refl(P[n - 1], P[n - 2]), out, step);
    return out;
  }
  function sm(P, step = 4) {
    const k = P.findIndex((p) => p[2]);
    if (k >= 0) { const Q = [...P.slice(k), ...P.slice(0, k), P[k]]; const o = cv(Q.map((p, i) => (i === 0 || i === Q.length - 1 ? [p[0], p[1], 1] : p)), step); o.pop(); return o; }
    const n = P.length, out = [];
    for (let i = 0; i < n; i++) span(P[(i - 1 + n) % n], P[i], P[(i + 1) % n], P[(i + 2) % n], out, step);
    return out;
  }
  const oval = (x, y, rx, ry, rot = 0, n = 40) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a) * rx, s = Math.sin(a) * ry; return [x + c * Math.cos(rot) - s * Math.sin(rot), y + c * Math.sin(rot) + s * Math.cos(rot)]; });
  function resample(P, step, closed = false) {
    const Q = closed ? [...P, P[0]] : P, S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
    const L = S[S.length - 1], n = Math.max(1, Math.round(L / step)), out = []; let j = 0;
    for (let i = 0; i <= n; i++) {
      const s = L * i / n; while (j < S.length - 2 && S[j + 1] < s) j++;
      const f = (s - S[j]) / Math.max(1e-9, S[j + 1] - S[j]); out.push([lerp(Q[j][0], Q[j + 1][0], f), lerp(Q[j][1], Q[j + 1][1], f)]);
    }
    if (closed) out.pop();
    out.len = L; return out;
  }
  const bbox = (P, m = 0) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of P) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } return [a - m, b - m, c + m, d + m]; };
  const trace = (g, P, close = true) => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); if (close) g.closePath(); };

  // ------------------------------------------------------------------ a stitch: shadow, body, light, and the twist of the yarn
  // L: polylines [[x, y], …], each with .b (brightness, 1 = the dye) and maybe .c (its own colour). Drawn in passes, so neighbours sit side by side.
  const LX = -0.5, LY = -0.86;
  function stroke(g, L, w, style, off) {
    g.lineWidth = w; g.strokeStyle = style; g.beginPath();
    for (const q of L) { const [ox, oy] = off ? off(q) : [0, 0]; g.moveTo(q[0][0] + ox, q[0][1] + oy); for (let i = 1; i < q.length; i++) g.lineTo(q[i][0] + ox, q[i][1] + oy); }
    g.stroke();
  }
  const side = (q, k) => { const n = q.length - 1, tx = q[n][0] - q[0][0], ty = q[n][1] - q[0][1], l = Math.hypot(tx, ty) || 1; let nx = -ty / l, ny = tx / l; if (nx * LX + ny * LY < 0) { nx = -nx; ny = -ny; } return [nx * k, ny * k]; };
  function part2(q, a, b) {                                               // the stretch of a stitch between fractions a and b
    if (q.length === 2) return [[lerp(q[0][0], q[1][0], a), lerp(q[0][1], q[1][1], a)], [lerp(q[0][0], q[1][0], b), lerp(q[0][1], q[1][1], b)]];
    const n = q.length - 1, i0 = Math.round(a * n), i1 = Math.max(i0 + 1, Math.round(b * n)); return q.slice(i0, i1 + 1);
  }
  function sew(g, L, c, o = {}) {
    if (!L.length) return;
    c = hex(c); const w = o.w || 8, r = rng(o.seed || 7), sheen = o.sheen ?? 0.2, tw = o.twist ?? 1;
    g.save(); g.lineCap = o.cap || 'round'; g.lineJoin = 'round';
    const groups = new Map();
    for (const q of L) { const col = q.c ? hex(q.c) : c, b = Math.round((q.b ?? 1) * 16) / 16, k = col.map((v) => v | 0).join() + '|' + b; let G = groups.get(k); if (!G) groups.set(k, (G = { col, b, L: [] })); G.L.push(q); }
    for (const G of groups.values()) stroke(g, G.L, w * 1.16, css(lit(G.col, 0.42 * Math.min(1, G.b)), o.shadow ?? 0.85), () => [w * 0.07, w * 0.13]);
    for (const G of groups.values()) stroke(g, G.L, w * 0.92, css(lit(G.col, G.b)));
    for (const G of groups.values()) {
      const H = [];
      for (const q of G.L) {
        if (q.length > 2) { for (let i = 1; i < q.length; i++) if (r() < 0.8) { const a = r() * 0.3, b = 0.7 + r() * 0.3; H.push([[lerp(q[i - 1][0], q[i][0], a), lerp(q[i - 1][1], q[i][1], a)], [lerp(q[i - 1][0], q[i][0], b), lerp(q[i - 1][1], q[i][1], b)]]); } }
        else H.push(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > w * 1.4 ? part2(q, 0.16, 0.84) : q);
      }
      stroke(g, H, w * 0.42, css(lit(G.col, G.b * (1 + sheen))), (q) => side(q, w * 0.17));
    }
    if (tw) {                                                            // the yarn's two plies: short slanting shadows
      const T = [];
      for (const q of L) {
        for (let i = 1; i < q.length; i++) {
          const x0 = q[i - 1][0], y0 = q[i - 1][1], dx = q[i][0] - x0, dy = q[i][1] - y0, l = Math.hypot(dx, dy); if (l < 1e-6) continue;
          const ux = dx / l, uy = dy / l, n = Math.max(1, Math.floor(l / (w * 0.82)));
          for (let k = 0; k < n; k++) { const s = (k + 0.2 + r() * 0.6) / n * l, h = w * 0.36, x = x0 + ux * s, y = y0 + uy * s; T.push([[x - uy * h - ux * h * 0.7, y + ux * h - uy * h * 0.7], [x + uy * h + ux * h * 0.7, y - ux * h + uy * h * 0.7]]); }
        }
      }
      g.lineCap = 'butt'; stroke(g, T, Math.max(0.7, w * 0.13), css(lit(c, 0.5), 0.34 * tw));
    }
    if (o.fuzz) {                                                        // loose fibres
      const F = []; for (const q of L) if (r() < o.fuzz) { const p = q[(r() * q.length) | 0], a = r() * TAU, l = w * (0.6 + r()); F.push([[p[0], p[1]], [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]]); }
      g.lineCap = 'round'; stroke(g, F, 0.8, css(lit(c, 1.15), 0.5));
    }
    g.restore();
  }

  // ------------------------------------------------------------------ rings inside a shape: a distance field and its contours
  function edt1(f, n, d, v, z) {
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = ((f[q] + q * q) - (f[r] + r * r)) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + f[r]; }
  }
  function field(P) {
    const [x0, y0, x1, y1] = bbox(P, 3).map(Math.round), W = x1 - x0 + 1, H = y1 - y0 + 1;
    const cv0 = document.createElement('canvas'); cv0.width = W; cv0.height = H; const g = cv0.getContext('2d', { willReadFrequently: true });
    g.translate(-x0, -y0); g.fillStyle = '#fff'; trace(g, P); g.fill();
    const A = g.getImageData(0, 0, W, H).data, D = new Float64Array(W * H), n = Math.max(W, H), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    for (let i = 0; i < W * H; i++) D[i] = A[i * 4 + 3] > 127 ? 1e12 : 0;
    for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = D[y * W + x]; edt1(f, H, d, v, z); for (let y = 0; y < H; y++) D[y * W + x] = d[y]; }
    for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = D[y * W + x]; edt1(f, W, d, v, z); for (let x = 0; x < W; x++) D[y * W + x] = Math.sqrt(d[x]); }
    return { D, W, H, x0, y0 };
  }
  function contours(F, lev) {
    const { D, W, H, x0, y0 } = F, next = new Map(), pt = new Map();
    const hx = (x, y) => (y * W + x) * 2, vx = (x, y) => (y * W + x) * 2 + 1;                  // the crossing on a cell's horizontal / vertical edge
    const put = (id, x, y) => { if (!pt.has(id)) pt.set(id, [x0 + x + 0.5, y0 + y + 0.5]); };
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const a = D[y * W + x], b = D[y * W + x + 1], c = D[(y + 1) * W + x + 1], d = D[(y + 1) * W + x];
      const k = (a > lev ? 1 : 0) | (b > lev ? 2 : 0) | (c > lev ? 4 : 0) | (d > lev ? 8 : 0); if (!k || k === 15) continue;
      const T = hx(x, y), B = hx(x, y + 1), Lf = vx(x, y), Rt = vx(x + 1, y);
      const t = () => { put(T, x + (lev - a) / (b - a), y); return T; }, bt = () => { put(B, x + (lev - d) / (c - d), y + 1); return B; };
      const l = () => { put(Lf, x, y + (lev - a) / (d - a)); return Lf; }, r = () => { put(Rt, x + 1, y + (lev - b) / (c - b)); return Rt; };
      const s = (p, q) => next.set(p, q);
      switch (k) {
        case 1: s(l(), t()); break; case 2: s(t(), r()); break; case 3: s(l(), r()); break; case 4: s(r(), bt()); break;
        case 5: s(l(), t()); s(r(), bt()); break; case 6: s(t(), bt()); break; case 7: s(l(), bt()); break; case 8: s(bt(), l()); break;
        case 9: s(bt(), t()); break; case 10: s(t(), r()); s(bt(), l()); break; case 11: s(bt(), r()); break; case 12: s(r(), l()); break;
        case 13: s(r(), t()); break; case 14: s(t(), l()); break;
      }
    }
    const loops = [];
    while (next.size) {
      const st = next.keys().next().value; let p = st; const L = [];
      while (next.has(p)) { const q = next.get(p); next.delete(p); L.push(pt.get(p)); p = q; }
      if (L.length > 6) loops.push(L);
    }
    return loops;
  }
  const smooth = (L, k = 3) => { const n = L.length; return L.map((_, i) => { let x = 0, y = 0; for (let j = -k; j <= k; j++) { const p = L[(i + j + n) % n]; x += p[0]; y += p[1]; } return [x / (2 * k + 1), y / (2 * k + 1)]; }); };

  // cut a line into stitches of about `len`, none of them bending much
  function cut(P, len, r, closed, o = {}) {
    const step = 3, Q = resample(P, step, closed), n = Q.length, out = []; if (n < 3) return out;
    let i = closed ? (r() * n) | 0 : 0; const end = closed ? i + n : n - 1;
    while (i < end) {
      let m = Math.max(2, Math.round(len * (0.75 + r() * 0.5) / step)); m = Math.min(m, end - i); if (end - i - m < 2) m = end - i;
      const at = (k) => Q[k % n];
      for (; m > 2; m--) { const a = at(i), b = at(i + m), c = at(i + (m >> 1)); if (Math.hypot((a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]) < (o.sag ?? 1.6)) break; }
      const q = [at(i), at(i + m)]; q.b = 1; out.push(q); i += m;
    }
    return out;
  }

  // rows: stitches that follow the outline, ring inside ring (split stitch, as faces were worked)
  function rows(P, o = {}) {
    const w = o.w || 8, r = rng(o.seed || 3), F = field(P), L = [], len = o.len || w * 3; let mx = 0; for (const v of F.D) if (v > mx) mx = v;
    for (let d = w * 0.5, k = 0; d < mx; d += w * 0.9, k++) for (const lp of contours(F, d)) for (const q of cut(smooth(lp, 4), len, r, true)) { const mxq = (q[0][0] + q[1][0]) / 2, myq = (q[0][1] + q[1][1]) / 2; q.b = (o.shade ? o.shade(mxq, myq, d / mx) : 1) * (0.94 + r() * 0.12); if (o.dye) q.c = o.dye(mxq, myq, r()); L.push(q); }
    return L;
  }
  // laid: long parallel threads across the shape, at angle `ang`
  function laid(P, o = {}) {
    const w = o.w || 8, r = rng(o.seed || 5), a = o.ang ?? Math.PI / 2, c = Math.cos(a), s = Math.sin(a), U = P.map((p) => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c]);
    let v0 = 1e9, v1 = -1e9; for (const q of U) { v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); }
    const back = (u, v) => [u * c - v * s, u * s + v * c], L = [], bars = [], tacks = [], n = U.length;
    const cross = (key, val) => { const X = []; for (let i = 0; i < n; i++) { const p = U[i], q = U[(i + 1) % n]; if ((p[key] <= val) !== (q[key] <= val)) X.push(p[1 - key] + (val - p[key]) / (q[key] - p[key]) * (q[1 - key] - p[1 - key])); } return X.sort((x, y) => x - y); };
    for (let v = v0 + w * 0.5; v < v1; v += w * 0.9) {
      const X = cross(1, v), b = (o.fold ? o.fold(back(0, v)[0], v) : 1) * (0.93 + r() * 0.14);
      for (let k = 0; k + 1 < X.length; k += 2) {
        const u0 = X[k] + (r() - 0.5) * w * 0.5, u1 = X[k + 1] + (r() - 0.5) * w * 0.5, m = Math.max(1, Math.round((u1 - u0) / 46)), q = []; if (u1 - u0 < 2) continue;
        for (let i = 0; i <= m; i++) q.push(back(lerp(u0, u1, i / m), v + (i && i < m ? (r() - 0.5) * w * 0.3 : 0))); q.b = b; if (o.dye) q.c = o.dye(0, v, r()); L.push(q);
      }
    }
    if (o.bars) {
      let u0 = 1e9, u1 = -1e9; for (const q of U) { u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); }
      for (let u = u0 + o.bars * (0.4 + r() * 0.3), k = 0; u < u1; u += o.bars * (0.94 + r() * 0.12), k++) {
        const X = cross(0, u);
        for (let j = 0; j + 1 < X.length; j += 2) {
          const a0 = X[j] + w * 0.3, a1 = X[j + 1] - w * 0.3; if (a1 - a0 < w * 1.5) continue;
          const m = Math.max(1, Math.round((a1 - a0) / 40)), q = []; for (let i = 0; i <= m; i++) q.push(back(u + (r() - 0.5) * w * 0.25, lerp(a0, a1, i / m))); q.b = o.barB ?? 1.1; bars.push(q);
          const T = o.tack || w * 4; for (let v = a0 + T * (k % 2 ? 0.25 : 0.75); v < a1; v += T) { const t = [back(u - w * 0.75, v), back(u + w * 0.75, v + w * 0.2)]; t.b = 0.8; tacks.push(t); }
        }
      }
    }
    L.bars = bars; L.tacks = tacks; return L;
  }
  // ruled: stitches that run along the flow between two edges A and B (same direction): hair, beards, moustaches, folds
  function ruled(A, B, o = {}) {
    const w = o.w || 8, r = rng(o.seed || 9), n = 24, a = resample(A, Math.max(1, plen(A) / n)), b = resample(B, Math.max(1, plen(B) / n)), L = [];
    const m = Math.min(a.length, b.length); let gap = 0; for (let i = 0; i < m; i++) gap = Math.max(gap, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
    const N = Math.max(1, Math.round(gap / (w * 0.8)));
    for (let k = 0; k < N; k++) {
      const f = N === 1 ? 0.5 : (k + 0.5) / N, wob = (r() - 0.5) * (o.wave ?? 0), line = [];
      for (let i = 0; i < m; i++) { const e = f + wob * Math.sin(i / m * 6 + k); line.push([lerp(a[i][0], b[i][0], e), lerp(a[i][1], b[i][1], e)]); }
      for (const q of cut(line, o.len || w * 3.4, r, false, { sag: 2.4 })) { q.b = (o.shade ? o.shade(f, (q[0][1] + q[1][1]) / 2) : 1) * (0.9 + r() * 0.2); L.push(q); }
    }
    return L;
  }
  const plen = (P) => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };

  // ------------------------------------------------------------------ painted fills and lines
  function under(g, P, c, k = 0.6) { g.fillStyle = css(lit(hex(c), k)); trace(g, P); g.fill(); }
  function fillRows(g, P, c, o = {}) { under(g, P, c, o.under); sew(g, rows(P, o), c, o); }
  function fillLaid(g, P, c, o = {}) {
    under(g, P, c, o.under); const L = laid(P, o); sew(g, L, c, { ...o, twist: 0.8 });
    if (L.bars.length) { sew(g, L.bars, o.barC || c, { ...o, w: (o.w || 8) * 0.8, shadow: 0.5 }); sew(g, L.tacks, o.tackC || o.barC || c, { ...o, w: (o.w || 8) * 0.55, twist: 0, shadow: 0.6 }); }
  }
  function fillRuled(g, A, B, c, o = {}) { under(g, [...A, ...[...B].reverse()], c, o.under ?? 0.74); sew(g, ruled(A, B, o), c, o); }
  // stem stitch: a rope of short stitches, each slanting a little across the line
  function stem(g, P, c, o = {}) {
    const w = o.w || 7, len = o.len || w * 2.6, r = rng(o.seed || 11), Q = resample(P, 2, o.closed), n = Q.length, m = Math.max(2, Math.round(len / 2)), L = [], tilt = (o.tilt ?? 0.16) * w * 1.7;
    const lim = o.closed ? n : n - 1;
    for (let i = 0; i < lim; i += Math.max(1, Math.round(m * 0.56))) {
      const a = Q[i % n], b = Q[o.closed ? (i + m) % n : Math.min(n - 1, i + m)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * tilt, ny = (b[0] - a[0]) / l * tilt;
      const q = [[a[0] + nx, a[1] + ny], [b[0] - nx, b[1] - ny]]; q.b = 0.92 + r() * 0.16; L.push(q);
    }
    sew(g, L, c, { w, twist: o.twist ?? 0.6, sheen: o.sheen ?? 0.28, seed: o.seed, shadow: o.shadow ?? 0.55 });
  }
  const outline = (g, P, c, o = {}) => stem(g, P, c, { ...o, closed: true });
  // satin: stitches straight across a stroke. width: a number or a function of the stroke's 0..1
  function satinList(P, width, o = {}) {
    const w = o.w || 6, r = rng(o.seed || 13), Q = resample(P, w * 0.8, o.closed), n = Q.length, L = [], sl = o.slant ?? 0.35;
    for (let i = 0; i < n; i++) {
      const a = Q[o.closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = Q[o.closed ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
      const h = (typeof width === 'function' ? width(n > 1 ? i / (n - 1) : 0.5) : width) / 2 * (0.97 + r() * 0.06), k = h * sl;
      const q = [[Q[i][0] - ty * h - tx * k, Q[i][1] + tx * h - ty * k], [Q[i][0] + ty * h + tx * k, Q[i][1] - tx * h + ty * k]]; q.b = 0.94 + r() * 0.12; L.push(q);
    }
    return L;
  }
  function satin(g, P, width, c, o = {}) { sew(g, satinList(P, width, o), c, { ...o, twist: o.twist ?? 0.4, sheen: o.sheen ?? 0.34 }); }
  function knot(g, x, y, r, c, o = {}) {                                   // a small wound knot
    c = hex(c); g.save(); g.fillStyle = css(lit(c, 0.4), 0.8); g.beginPath(); g.arc(x + r * 0.12, y + r * 0.2, r * 1.12, 0, TAU); g.fill();
    g.fillStyle = css(c); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = css(lit(c, 0.62), 0.7); g.lineWidth = Math.max(0.8, r * 0.14); g.beginPath(); for (let a = 0.6; a < 11; a += 0.3) { const q = r * 0.86 * (1 - a / 12); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke();
    g.fillStyle = css(lit(c, 1 + (o.sheen ?? 0.35)), 0.75); g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.36, r * 0.34, r * 0.22, -0.6, 0, TAU); g.fill(); g.restore();
  }

  // ------------------------------------------------------------------ the ground: plain-weave linen
  function linen(W, H, base, o = {}) {
    const k = o.res || 1, cw = Math.round(W * k), ch = Math.round(H * k), c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d', { willReadFrequently: true }), im = g.createImageData(cw, ch), d = im.data, r = rng(o.seed || 21), p = (o.pitch || 4.6) * k, amp = o.amp ?? 0.1;
    base = hex(base); const nx = Math.ceil(cw / p) + 2, ny = Math.ceil(ch / p) + 2;
    const wx = Float32Array.from({ length: nx }, () => (r() - 0.5) * 0.09 + (r() < 0.05 ? 0.07 : 0)), wy = Float32Array.from({ length: ny }, () => (r() - 0.5) * 0.09 + (r() < 0.05 ? 0.07 : 0));
    const N = 40, big = Float32Array.from({ length: (N + 1) * (N + 1) }, () => r() - 0.5);
    const low = (x, y) => { const X = x / cw * (N - 1), Y = y / ch * (N - 1), i = X | 0, j = Y | 0, f = X - i, h = Y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), q = j * (N + 1) + i; return lerp(lerp(big[q], big[q + 1], u), lerp(big[q + N + 1], big[q + N + 2], u), v); };
    for (let y = 0; y < ch; y++) {
      const j = Math.floor(y / p), fy = (y / p - j) * 2 - 1;
      for (let x = 0; x < cw; x++) {
        const i = Math.floor(x / p), fx = (x / p - i) * 2 - 1, over = (i + j) & 1;
        const cr = over ? 1 - fx * fx : 1 - fy * fy, al = over ? 1 - fy * fy * 0.5 : 1 - fx * fx * 0.5;                     // across and along the thread on top
        let b = 1 - amp + amp * 1.5 * cr * al + (over ? wx[i] : wy[j]) + low(x, y) * (o.stain ?? 0.07) + (r() - 0.5) * 0.035;
        const q = (y * cw + x) * 4; d[q] = clamp(base[0] * b, 0, 255); d[q + 1] = clamp(base[1] * b, 0, 255); d[q + 2] = clamp(base[2] * b * (1 - 0.02 * (1 - cr)), 0, 255); d[q + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0); return c;
  }

  // ------------------------------------------------------------------ parts: cut cloth on pins. Painted once, at RES pixels a unit, and kept.
  let RES = 1.35; const KEEP = new Map(), at = (k, fn) => { const o = RES; RES = k; try { fn(); } finally { RES = o; } };
  function part(id0, box, paint, o = {}) {
    const id = RES === 1.35 || o.res ? id0 : id0 + '@' + RES; let K = KEEP.get(id); if (K) return K;
    const [x0, y0, x1, y1] = box, R = o.res || RES, w = Math.ceil((x1 - x0) * R), h = Math.ceil((y1 - y0) * R), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.scale(R, R); g.translate(-x0, -y0); paint(g);
    let s = null;
    if (o.shadow !== 0) {                                                  // its soft shadow on the cloth, a quarter of the size
      const q = 0.3, m = 14; s = document.createElement('canvas'); s.width = Math.ceil((x1 - x0 + 2 * m) * q); s.height = Math.ceil((y1 - y0 + 2 * m) * q);
      const t = s.getContext('2d'); t.filter = `blur(${(o.blur || 5) * q}px)`; t.drawImage(c, m * q, m * q, (x1 - x0) * q, (y1 - y0) * q);
      t.filter = 'none'; t.globalCompositeOperation = 'source-in'; t.fillStyle = '#1b1016'; t.fillRect(0, 0, s.width, s.height); s.m = m;
    }
    K = { c, s, box, o }; KEEP.set(id, K); return K;
  }
  // pose: x y (moved by), r (turned, about the pin px py), s sx sy, a (alpha), sh (shadow strength)
  function pin(g, K, q = {}) {
    const [x0, y0, x1, y1] = K.box, px = q.px ?? K.o.px ?? (x0 + x1) / 2, py = q.py ?? K.o.py ?? (y0 + y1) / 2, sx = (q.s ?? 1) * (q.sx ?? 1), sy = (q.s ?? 1) * (q.sy ?? 1);
    g.save(); if (q.a != null) g.globalAlpha *= q.a;
    const go = () => { g.translate(px + (q.x || 0), py + (q.y || 0)); if (q.r) g.rotate(q.r); if (sx !== 1 || sy !== 1) g.scale(sx, sy); g.translate(-px, -py); };
    const sh = q.sh ?? K.o.sh ?? 0.42;
    if (K.s && sh > 0) {
      g.save(); const M = g.getTransform(), k = Math.hypot(M.a, M.b) || 1, dx = 3.2 * k, dy = 5.2 * k; g.setTransform(M.a, M.b, M.c, M.d, M.e + dx, M.f + dy); go(); g.globalAlpha *= sh; const m = K.s.m; g.drawImage(K.s, x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m); g.restore();
    }
    go(); g.drawImage(K.c, x0, y0, x1 - x0, y1 - y0); g.restore();
  }

  window.ST = { TAU, rng, hash, clamp, lerp, hex, mix, lit, css, cv, sm, oval, resample, plen, bbox, trace, sew, rows, laid, ruled, cut, under, fillRows, fillLaid, fillRuled, stem, outline, satin, satinList, knot, linen, part, pin, at, KEEP };
})();
