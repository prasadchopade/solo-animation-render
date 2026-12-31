// ink.js — one brush, black ink, white paper and one red. Every mark in the film is made here.
// Everything is a pure function of its arguments (seeded noise only), so any frame can be painted in any order.
//
//   brush(g, [[x, y, w], ...], o)   a loaded brush: bristles that run dry along the stroke (o.dry 0..1), ragged ends
//   pen(g, [[x, y, w], ...], o)     the tip of the brush: a line whose weight you set point by point
//   ln(g, [[x, y], ...], w, o)      the same with an automatic weight: thin, thick, thin (o.p: 'belly' | 'in' | 'out' | 'flat')
//   shape(g, pts, col)              a closed smooth shape, filled
//   splat / spray / drops           ink that has hit the paper
//   wash                            thinned ink: a flat grey with a darker wet edge
(() => {
  const TAU = Math.PI * 2;
  // The red on the phone is #e3170d. The renderer converts with one colour matrix (601) and labels the video with another (709), which
  // turns it orange, #f32908. So the film's page (it has the engine, C) paints the red that arrives as the right one.
  const INK = '#0b0b0d', PAPER = '#fbfaf7', RED = window.C ? '#d1020f' : '#e3170d', RED_D = window.C ? '#9b0009' : '#a90d07';
  const GREY = (v) => { const k = Math.round(251 - v * 240); return `rgb(${k},${k},${k + 1})`; };   // 0 paper … 1 ink
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;

  function rng(a) {
    a |= 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function h2(ix, iy, s) {
    let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  }
  function noise(x, y, s) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return lerp(lerp(h2(ix, iy, s), h2(ix + 1, iy, s), u), lerp(h2(ix, iy + 1, s), h2(ix + 1, iy + 1, s), u), v);
  }

  // ---------------------------------------------------------------- curves
  // Catmull-Rom through the points, sampled every `step` px. Extra columns (width…) ride along.
  function spline(P, step = 6, closed = false) {
    const n = P.length, out = [];
    if (n < 2) return P.map((p) => [...p]);
    const at = (i) => (closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]);
    const dim = P[0].length, segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      const m = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
      for (let k = 0; k < m; k++) {
        const u = k / m, u2 = u * u, u3 = u2 * u, q = [];
        for (let e = 0; e < dim; e++) q.push(0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u3));
        if (dim > 2) q[2] = Math.max(0, lerp(b[2], c[2], u));       // widths never overshoot
        out.push(q);
      }
    }
    if (!closed) out.push([...P[n - 1]]);
    return out;
  }
  function measure(S) {                       // arc length and unit normal at every sample
    const n = S.length, s = new Float64Array(n), nx = new Float64Array(n), ny = new Float64Array(n);
    for (let i = 1; i < n; i++) s[i] = s[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]);
    for (let i = 0; i < n; i++) {
      const a = S[Math.max(0, i - 1)], b = S[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      nx[i] = -dy / l; ny[i] = dx / l;
    }
    return { s, nx, ny, L: s[n - 1] };
  }

  // ---------------------------------------------------------------- the loaded brush
  // Each bristle is a hair of ink with pointed ends; where the brush runs dry, hairs drop out in long streaks.
  // o: seed, dry 0..1 (how thirsty it ends), wet 0..1 (how much of the start stays solid), rag (ragged ends), col, lean -1..1 (which side
  //    runs dry first), from/to 0..1 (writing it on), pitch (px between bristles), streak (px: how long the streaks are), edge (ragged sides)
  function brush(g, P, o = {}) {
    const S = spline(P, o.step || 7);
    if (S.length < 2) return;
    const M = measure(S), L = M.L;
    if (L < 1) return;
    let wm = 0; for (const p of S) wm = Math.max(wm, p[2]);
    if (wm < 0.4) return;
    const seed = (o.seed || 1) | 0, dry = o.dry ?? 0.35, wet = o.wet ?? 0.3, rag = o.rag ?? 1, streak = o.streak || clamp(wm * 3.2, 60, 420), lean = o.lean || 0;
    const n = clamp(Math.round(wm / (o.pitch || clamp(wm / 60, 1.05, 2.1))), 5, 150), r = rng(seed * 7919 + 17), ns = S.length;
    const s0 = (o.from || 0) * L, s1 = (o.to ?? 1) * L, w0 = S[0][2], w1 = S[ns - 1][2], sideN = seed * 3 + 11, tail = Math.max(w1, wm * 0.5);
    g.save(); g.fillStyle = o.col || INK; if (o.alpha != null) g.globalAlpha *= o.alpha;
    g.beginPath();
    const A = [], B = [];
    const flush = (i0, i1, u, hair, cutA, cutB) => {              // one hair from sample i0 to i1: a sliver with pointed ends
      if (i1 - i0 < 1) return;
      A.length = 0; B.length = 0;
      const sa = M.s[i0], sb = M.s[i1], ta = cutA ? 0.01 : 16 + hair * 26, tb = cutB ? 0.01 : 22 + hair * 60;
      for (let i = i0; i <= i1; i++) {
        const s = M.s[i], wv = S[i][2] * 0.5 * (1 + (noise(s / 30, u > 0 ? 3 : 8, sideN) - 0.5) * 0.13 * (o.edge ?? 1)), k = u * wv;
        const h = Math.max(0.25, (wv / n) * 1.55) * Math.min(1, (s - sa) / ta + 0.12, (sb - s) / tb + 0.08) + 0.12;
        A.push(S[i][0] + M.nx[i] * (k + h), S[i][1] + M.ny[i] * (k + h)); B.push(S[i][0] + M.nx[i] * (k - h), S[i][1] + M.ny[i] * (k - h));
      }
      g.moveTo(A[0], A[1]); for (let q = 2; q < A.length; q += 2) g.lineTo(A[q], A[q + 1]);
      for (let q = B.length - 2; q >= 0; q -= 2) g.lineTo(B[q], B[q + 1]);
      g.closePath();
    };
    for (let j = 0; j < n; j++) {
      const u0 = ((j + 0.5) / n) * 2 - 1, u = u0 + (r() - 0.5) * 0.5 / n, e2 = u0 * u0, hair = r(), arc = 1 - Math.sqrt(Math.max(0, 1 - e2 * 0.98));
      const a = arc * w0 * 0.42 + noise(u0 * 2.6 + 9, 0.5, seed + 71) * w0 * 0.2 * rag + hair * hair * 4 * rag;
      const b = arc * w1 * 0.5 + (Math.pow(noise(u0 * 3.4 + 5, 0.5, seed + 31), 1.4) * 1.3 + hair * hair * 0.9) * tail * (0.12 + dry * 1.1) * rag;
      const lo = Math.max(a, s0), hi = Math.min(L - b, s1), side = lean ? Math.max(0, u0 * Math.sign(lean)) * Math.abs(lean) : 0;
      let st = -1;
      for (let i = 0; i < ns; i++) {
        const s = M.s[i];
        if (s < lo) continue;
        if (s > hi) { if (st >= 0) flush(st, i - 1, u, hair, st === 0 || M.s[st] - lo < 8, false); st = -1; break; }
        const x = s / L, d = dry * (Math.pow(clamp((x - wet) / (1 - wet + 1e-6)), 0.8) * 1.02 + side * 0.75 + Math.pow(Math.abs(u0), 9) * 0.3);
        const on = d < 0.02 || noise(u0 * 4.2 + 60, s / streak + seed * 0.37, seed) * 0.34 + noise(u0 * n * 0.33 + 90, s / streak + 3, seed + 3) * 0.5 + hair * 0.16 < 1.0 - d * 0.86;
        if (on) { if (st < 0) st = i; } else if (st >= 0) { flush(st, i, u, hair, st === 0 || M.s[st] - lo < 8, false); st = -1; }
        if (i === ns - 1 && st >= 0) flush(st, i, u, hair, st === 0 || M.s[st] - lo < 8, o.to != null && o.to < 1);
      }
    }
    g.fill(); g.restore();
  }

  // ---------------------------------------------------------------- the tip of the brush: a line with weight
  function pen(g, P, o = {}) {
    const S = spline(P, o.step || 5);
    if (S.length < 2) return;
    const M = measure(S), seed = (o.seed || 1) | 0, rough = o.rough ?? 0.09, n = S.length;
    const to = (o.to ?? 1) * M.L, from = (o.from || 0) * M.L;
    if (to <= from) return;
    const A = [], B = [];
    for (let i = 0; i < n; i++) {
      const s = M.s[i]; if (s < from || s > to) continue;
      const w = Math.max(0.35, S[i][2] * 0.5 * (1 + (noise(s / 22, 1.5, seed) - 0.5) * 2 * rough)), w2 = Math.max(0.35, S[i][2] * 0.5 * (1 + (noise(s / 22, 7.5, seed) - 0.5) * 2 * rough));
      A.push([S[i][0] + M.nx[i] * w, S[i][1] + M.ny[i] * w]); B.push([S[i][0] - M.nx[i] * w2, S[i][1] - M.ny[i] * w2]);
    }
    if (A.length < 2) return;
    g.save(); g.fillStyle = o.col || INK; if (o.alpha != null) g.globalAlpha *= o.alpha;
    g.beginPath(); g.moveTo(A[0][0], A[0][1]);
    for (let i = 1; i < A.length; i++) g.lineTo(A[i][0], A[i][1]);
    const e = A.length - 1, ra = Math.hypot(A[e][0] - B[e][0], A[e][1] - B[e][1]) / 2;
    if (ra > 1) g.arc((A[e][0] + B[e][0]) / 2, (A[e][1] + B[e][1]) / 2, ra, Math.atan2(A[e][1] - B[e][1], A[e][0] - B[e][0]), Math.atan2(B[e][1] - A[e][1], B[e][0] - A[e][0]), true);
    for (let i = e; i >= 0; i--) g.lineTo(B[i][0], B[i][1]);
    const rb = Math.hypot(A[0][0] - B[0][0], A[0][1] - B[0][1]) / 2;
    if (rb > 1) g.arc((A[0][0] + B[0][0]) / 2, (A[0][1] + B[0][1]) / 2, rb, Math.atan2(B[0][1] - A[0][1], B[0][0] - A[0][0]), Math.atan2(A[0][1] - B[0][1], A[0][0] - B[0][0]), true);
    g.closePath(); g.fill(); g.restore();
  }
  const PROF = {
    belly: (x) => 0.1 + 0.95 * Math.pow(Math.sin(Math.PI * clamp(0.03 + x * 0.94)), 0.9),
    in: (x) => 1 - 0.82 * Math.pow(x, 1.15), out: (x) => 0.18 + 0.82 * Math.pow(x, 0.9),
    flat: (x) => 0.72 + 0.3 * Math.sin(Math.PI * clamp(x * 0.96 + 0.02)), hook: (x) => (x < 0.75 ? 0.55 + 0.45 * x / 0.75 : 1 - 0.85 * (x - 0.75) / 0.25),
  };
  function ln(g, P, w, o = {}) {
    const S = spline(P.map((p) => [p[0], p[1]]), 6), M = measure(S), f = PROF[o.p || 'belly'];
    pen(g, S.map((p, i) => [p[0], p[1], w * f(M.s[i] / (M.L || 1))]), { ...o, step: 1e9 });
  }

  // ---------------------------------------------------------------- shapes
  function trace(g, P, closed = true, step = 7) {
    const S = spline(P, step, closed);
    g.moveTo(S[0][0], S[0][1]); for (let i = 1; i < S.length; i++) g.lineTo(S[i][0], S[i][1]);
    if (closed) g.closePath();
  }
  function shape(g, P, col = PAPER) { g.save(); g.fillStyle = col; g.beginPath(); trace(g, P); g.fill(); g.restore(); }
  function poly(g, P, col = PAPER) { g.save(); g.fillStyle = col; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); g.restore(); }
  // a filled black mass whose edge is a brush's: the shape, its sides nibbled, and a few dry streaks lifted out of it
  function mass(g, P, o = {}) {
    const S = spline(P, 6, true), M = measure(S), seed = o.seed || 1, am = (o.rough ?? 2.2) * 0.55;
    g.save(); g.fillStyle = o.col || INK; g.beginPath();
    S.forEach((p, i) => { const k = (noise(M.s[i] / 9, 2.5, seed) - 0.5) * 2 * am + (noise(M.s[i] / 34, 5.5, seed) - 0.5) * 2 * am; const x = p[0] + M.nx[i] * k, y = p[1] + M.ny[i] * k; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.closePath(); g.fill(); g.restore();
  }
  // feathering, as a comic inker does it: tapered spikes that carry a black edge out into the white. edge: points along the black;
  // dir: [dx, dy] each spike's reach (o.fan bends it along the edge); o.n, o.w (base width), o.col
  function feather(g, edge, dir, o = {}) {
    const S = spline(edge, 3), M = measure(S), n = o.n || Math.max(3, Math.round(M.L / (o.gap || 9))), R = rng((o.seed || 1) * 733 + 1);
    g.save(); g.fillStyle = o.col || INK; g.beginPath();
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 + (R() - 0.5) * 0.5) / n, q = S[Math.min(S.length - 1, Math.round(u * (S.length - 1)))], k = (0.35 + 0.9 * R()) * (o.even ? 1 : 0.45 + 0.75 * Math.sin(Math.PI * u)), bend = (o.fan || 0) * (u - 0.5);
      const dx = (dir[0] * Math.cos(bend) - dir[1] * Math.sin(bend)) * k, dy = (dir[0] * Math.sin(bend) + dir[1] * Math.cos(bend)) * k, l = Math.hypot(dx, dy) || 1, w = (o.w || 9) * (0.6 + 0.7 * R()) * 0.5, nx = -dy / l * w, ny = dx / l * w;
      const bx = q[0] - dx * 0.25, by = q[1] - dy * 0.25;
      g.moveTo(bx + nx * 1.3, by + ny * 1.3); g.quadraticCurveTo(bx + dx * 0.55 + nx * 0.75, by + dy * 0.55 + ny * 0.75, q[0] + dx, q[1] + dy); g.quadraticCurveTo(bx + dx * 0.55 - nx * 0.75, by + dy * 0.55 - ny * 0.75, bx - nx * 1.3, by - ny * 1.3); g.closePath();
    }
    g.fill(); g.restore();
  }
  // the same edge made with a thirsty brush: strokes that start in the black and run dry in the light
  function drag(g, edge, dir, o = {}) {
    const S = spline(edge, 3), M = measure(S), w = o.w || 16, n = o.n || Math.max(3, Math.round(M.L / (w * 0.62))), R = rng((o.seed || 1) * 733 + 1);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 + (R() - 0.5) * 0.4) / n, q = S[Math.min(S.length - 1, Math.round(u * (S.length - 1)))], k = (0.45 + 0.8 * R()) * (o.even ? 1 : 0.6 + 0.55 * Math.sin(Math.PI * u)), bend = (o.fan || 0) * (u - 0.5) + (R() - 0.5) * 0.16;
      const dx = (dir[0] * Math.cos(bend) - dir[1] * Math.sin(bend)) * k, dy = (dir[0] * Math.sin(bend) + dir[1] * Math.cos(bend)) * k, c = (R() - 0.5) * 0.14, ww = w * (0.75 + 0.55 * R());
      brush(g, [[q[0] - dx * 0.35, q[1] - dy * 0.35, ww], [q[0] + dx * 0.35 - dy * c, q[1] + dy * 0.35 + dx * c, ww * 0.9], [q[0] + dx, q[1] + dy, ww * 0.55]], { dry: o.dry ?? 1, wet: 0.12, rag: 1.5, seed: (o.seed || 1) * 31 + i, col: o.col, pitch: o.pitch || 1.05, streak: 70, step: 4 });
    }
  }
  // streaks of bare paper dragged through a black mass (folds, light on cloth, grey in a moustache)
  function lift(g, P, o = {}) { brush(g, P, { dry: 0.95, wet: 0, rag: 1.4, ...o, col: o.col || PAPER }); }

  // ---------------------------------------------------------------- ink that has hit the paper
  // a blot: a wet body with an uneven rim, necks that end in beads, and the beads that got away.
  // o.dir (radians) + o.focus aim it, o.rays, o.reach (× r)
  function splat(g, x, y, r, o = {}) {
    const sd = (o.seed || 1), R = rng(sd * 131 + 7), n = o.rays || 26, reach = o.reach ?? 1.5;
    const aim = (a) => (o.dir == null ? 1 : Math.pow(clamp(0.5 + 0.5 * Math.cos(a - o.dir)), o.focus || 2.2));
    g.save(); g.fillStyle = o.col || INK;
    if (!o.hollow) {
      g.beginPath();
      for (let i = 0; i <= 90; i++) { const a = (i / 90) * TAU, q = r * (0.74 + 0.3 * noise(Math.cos(a) * 2.1 + 5, Math.sin(a) * 2.1 + 5, sd) + 0.16 * noise(Math.cos(a) * 6 + 9, Math.sin(a) * 6 + 9, sd + 1)) * (o.dir == null ? 1 : 0.86 + 0.3 * aim(a)); i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + q, y); }
      g.closePath(); g.fill();
    }
    const beads = [];
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = ((i + (R() - 0.5) * 0.95) / n) * TAU, k = aim(a), big = R(), t = r * (0.9 + reach * k * (big < 0.25 ? 0.6 + 0.75 * R() : 0.08 + 0.4 * R()));
      const c = Math.cos(a), s = Math.sin(a), hw = r * (0.05 + 0.13 * R()) * (0.5 + 0.5 * k), neck = hw * (0.16 + 0.2 * R()), bead = hw * (0.35 + 0.65 * R()) * (big < 0.25 ? 1 : 0.75);
      if (!o.hollow) {
        const b0 = r * 0.6, m = (b0 + t) * 0.45;
        g.moveTo(x + c * b0 - s * hw * 1.8, y + s * b0 + c * hw * 1.8); g.quadraticCurveTo(x + c * m - s * neck, y + s * m + c * neck, x + c * t - s * neck * 0.7, y + s * t + c * neck * 0.7);
        g.lineTo(x + c * t + s * neck * 0.7, y + s * t - c * neck * 0.7); g.quadraticCurveTo(x + c * m + s * neck, y + s * m - c * neck, x + c * b0 + s * hw * 1.8, y + s * b0 - c * hw * 1.8); g.closePath();
        beads.push([x + c * t, y + s * t, bead * 1.3, bead, a]);
      }
      let d = t; const m2 = Math.floor(R() * 3.4 * k + (big < 0.25 ? 1.3 : 0));
      for (let q = 0; q < m2; q++) { d += r * (0.1 + 0.5 * R()) * (0.35 + k); const z = r * (0.012 + 0.075 * Math.pow(R(), 2.6)), b = a + (R() - 0.5) * 0.1; beads.push([x + Math.cos(b) * d, y + Math.sin(b) * d, z * (1 + R() * 1.3), z, b]); }
    }
    g.fill(); g.beginPath();
    for (const [cx, cy, rx, ry, b] of beads) { g.moveTo(cx + Math.cos(b) * rx, cy + Math.sin(b) * rx); g.ellipse(cx, cy, rx, ry, b, 0, TAU); }
    g.fill(); g.restore();
  }
  // a blow: brush strokes flung out from a point, each running dry, over a blot. r0 clear centre, r1 how far. o.dir/o.focus aim it
  function burst(g, x, y, r0, r1, o = {}) {
    const R = rng((o.seed || 1) * 401 + 9), n = o.n || 30, aim = (a) => (o.dir == null ? 1 : Math.pow(clamp(0.5 + 0.5 * Math.cos(a - o.dir)), o.focus || 1.6)), t = o.t ?? 1;
    for (let i = 0; i < n; i++) {
      const a = o.arc ? lerp(o.arc[0], o.arc[1], (i + 0.5 + (R() - 0.5) * 0.9) / n) : ((i + (R() - 0.5) * 0.9) / n) * TAU, k = aim(a), len = (r1 - r0) * (0.25 + 0.75 * Math.pow(R(), 1.3)) * (0.25 + 0.75 * k) * t, w = (o.w || r1 * 0.075) * (0.25 + 1.1 * R() * R()) * (0.5 + 0.5 * k), st = r0 * (0.85 + 0.4 * R());
      if (len < 12) continue;
      const c = Math.cos(a), s = Math.sin(a), bend = (R() - 0.5) * 0.05;
      brush(g, [[x + c * st, y + s * st, w * 0.7], [x + Math.cos(a + bend) * (st + len * 0.45), y + Math.sin(a + bend) * (st + len * 0.45), w], [x + Math.cos(a + bend * 2) * (st + len), y + Math.sin(a + bend * 2) * (st + len), w * 0.35]], { dry: 0.55 + 0.45 * R(), wet: 0.12, rag: 1.3, seed: (o.seed || 1) * 97 + i, col: o.col });
    }
    if (o.drops !== 0) drops(g, x, y, { n: o.drops ?? 70, len: r1 * 1.25 * t, dir: o.dir || 0, spread: o.dir == null ? TAU : 2.2, size: r1 * 0.03, seed: (o.seed || 1) + 5, col: o.col });
  }
  // loose drops thrown along a direction. o.n, o.dir, o.spread, o.len, o.size, o.t (0..1: how far they've flown)
  function drops(g, x, y, o = {}) {
    const R = rng((o.seed || 1) * 977 + 3), n = o.n || 40, sp = o.spread ?? TAU, len = o.len || 300, z = o.size || 9, t = o.t ?? 1;
    g.save(); g.fillStyle = o.col || INK; g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (o.dir || 0) + (R() - 0.5) * sp, d = len * (0.12 + 0.88 * Math.pow(R(), 0.8)) * t, big = R(), s = z * (0.08 + 0.3 * R() * R() + (big < 0.09 ? 0.55 * R() + 0.2 : 0)), el = 1 + (o.streak ?? 0.6) * (0.3 + 1.5 * R()), q = R(), sd = (o.seed || 1) * 7 + i;
      const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d + (o.fall || 0) * t * t * (0.4 + q), c = Math.cos(a), v = Math.sin(a);
      if (s < 2.2) { g.moveTo(cx + s * el * c, cy + s * el * v); g.ellipse(cx, cy, s * el, s, a, 0, TAU); continue; }
      const m = 16; for (let j = 0; j <= m; j++) { const f = (j / m) * TAU, cf = Math.cos(f), sf = Math.sin(f), r = s * (0.86 + 0.28 * noise(cf * 1.4 + 3, sf * 1.4 + 3, sd)), u = r * cf * (cf < 0 ? el * 1.25 : 1), w = r * sf * (cf < 0 ? 1 + 0.35 * cf : 1), px = cx + c * u - v * w, py = cy + v * u + c * w; j ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.closePath();
      if (big < 0.3 && el > 1.6) { const k = s * el * (1.6 + 1.6 * q), r2 = s * 0.22; g.moveTo(cx - c * k + c * r2, cy - v * k + v * r2); g.arc(cx - c * k, cy - v * k, r2, a, a + TAU); }
    }
    g.fill(); g.restore();
  }
  // speed lines. radial: from a focus outwards (o.r0 clear radius); or parallel along o.dir
  function speed(g, o = {}) {
    const R = rng((o.seed || 1) * 613 + 5), n = o.n || 90, W = 1080, H = 1920;
    g.save(); g.fillStyle = o.col || INK; g.beginPath();
    for (let i = 0; i < n; i++) {
      if (o.dir == null) {
        const a = ((i + R()) / n) * TAU, r0 = (o.r0 || 420) * (0.92 + 0.5 * R() * R()) * (o.oval ? 1 / Math.hypot(Math.cos(a) / 1, Math.sin(a) / o.oval) : 1), w = (o.w || 0.012) * (0.25 + R() * R() * 1.6), r1 = 2400;
        const c = Math.cos(a), s = Math.sin(a), px = -s, py = c;
        g.moveTo(o.x + c * r0, o.y + s * r0); g.lineTo(o.x + c * r1 + px * r1 * w, o.y + s * r1 + py * r1 * w); g.lineTo(o.x + c * r1 - px * r1 * w, o.y + s * r1 - py * r1 * w); g.closePath();
      } else {
        const c = Math.cos(o.dir), s = Math.sin(o.dir), off = (R() - 0.5) * 2600, st = (R() - 0.5) * 2600 + (o.shift || 0), l = (o.len || 700) * (0.3 + R()), w = (o.w || 7) * (0.2 + R() * R() * 1.5);
        const x = W / 2 + c * st - s * off, y = H / 2 + s * st + c * off;
        g.moveTo(x, y); g.quadraticCurveTo(x + c * l * 0.4 - s * w, y + s * l * 0.4 + c * w, x + c * l, y + s * l); g.quadraticCurveTo(x + c * l * 0.4 + s * w, y + s * l * 0.4 - c * w, x, y);
      }
    }
    g.fill(); g.restore();
  }
  // thinned ink: flat grey laid over the lines, with a slightly darker wet edge
  let TILE = null;
  function tile() {
    if (TILE) return TILE; const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), per = (u, v, fx, fy, sd) => {   // periodic, so the tile has no seams
      const X = u * fx, Y = v * fy, ix = Math.floor(X), iy = Math.floor(Y), a = X - ix, b = Y - iy, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), h = (i, j) => h2(((i % fx) + fx) % fx, ((j % fy) + fy) % fy, sd);
      return lerp(lerp(h(ix, iy), h(ix + 1, iy), s), lerp(h(ix, iy + 1), h(ix + 1, iy + 1), s), t); };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = i / n, v = j / n, pool = per(u, v, 4, 5, 3) * 0.6 + per(u, v, 9, 11, 4) * 0.4, hair = per(u, v, 5, 128, 5) * 0.55 + per(u, v, 9, 256, 6) * 0.45, grain = per(u, v, 200, 200, 7);
      const k = clamp(0.42 + (pool - 0.5) * 0.75 + (hair - 0.5) * 0.85 + (grain - 0.5) * 0.3, 0, 1), q = (j * n + i) * 4; im.data[q] = 11; im.data[q + 1] = 11; im.data[q + 2] = 14; im.data[q + 3] = Math.round(k * 255);
    }
    x.putImageData(im, 0, 0); return (TILE = c);
  }
  // o.dir: the way the brush was dragged (radians); o.rough: how far the edge wanders
  function wash(g, P, v = 0.14, o = {}) {
    const S = spline(P, 8, true), M = measure(S), seed = o.seed || 3, am = o.rough ?? 7, pat = g.createPattern(tile(), 'repeat');
    pat.setTransform(new DOMMatrix().rotate((o.dir ?? 0.5) * 180 / Math.PI).scale(o.grain || 0.5).translate((seed * 97) % 512, (seed * 53) % 512));
    g.save(); g.fillStyle = pat; const base = g.globalAlpha;
    for (let c = 0; c < 2; c++) {
      g.beginPath(); S.forEach((p, i) => { const k = (noise(M.s[i] / 42, 1.5 + c * 9, seed) - 0.5) * 2 * am + (noise(M.s[i] / 7, 3.5 + c * 5, seed) - 0.5) * am * 0.7 - c * am * 0.5; const x = p[0] + M.nx[i] * k, y = p[1] + M.ny[i] * k; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
      g.globalAlpha = base * Math.min(1, v * 1.25); g.fill();
    }
    g.restore();
  }
  function paper(g, W = 1080, H = 1920, col = PAPER) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); }

  window.INKS = { INK, PAPER, RED, RED_D, GREY, TAU, clamp, lerp, rng, noise, h2, spline, measure, brush, pen, ln, trace, shape, poly, mass, feather, drag, lift, splat, burst, drops, speed, wash, paper };
})();
