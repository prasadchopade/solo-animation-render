// The cutting tools: everything in the picture is a flat shape (a block of colour) and a cut line that swells and thins.
// Pure functions of their arguments. Points are [x, y] or [x, y, 1]: the 1 makes a corner.
(() => {
  const CUT = (window.CUT = {});
  const clamp = (CUT.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  const lerp = (CUT.lerp = (a, b, k) => a + (b - a) * k);
  CUT.mix = (A, B, k) => A.map((p, i) => [lerp(p[0], B[i][0], k), lerp(p[1], B[i][1], k), p[2]]);
  CUT.rnd = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // the bezier handles of a smooth curve through the points: handles as long as a third of their own segment, so a short
  // segment next to a long one never overshoots
  const K = 0.36;
  function segs(pts, closed) {
    const n = pts.length, out = [], m = closed ? n : n - 1;
    const tan = (i) => {
      const p = pts[i];
      if (p[2]) return null;
      const a = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)], b = closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)];
      const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    };
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % n, p = pts[i], q = pts[j], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1e-6;
      const a = tan(i) || [dx / L, dy / L], b = tan(j) || [dx / L, dy / L];
      out.push([p, [p[0] + a[0] * L * K, p[1] + a[1] * L * K], [q[0] - b[0] * L * K, q[1] - b[1] * L * K], q]);
    }
    return out;
  }
  CUT.path = (pts, closed = true, into = null) => {
    const P = into || new Path2D();
    if (!pts.length) return P;
    P.moveTo(pts[0][0], pts[0][1]);
    for (const [, a, b, q] of segs(pts, closed)) P.bezierCurveTo(a[0], a[1], b[0], b[1], q[0], q[1]);
    if (closed) P.closePath();
    return P;
  };
  CUT.sample = (pts, closed = false, step = 5) => {
    const out = [];
    for (const [p, a, b, q] of segs(pts, closed)) {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(3, Math.ceil(L / step));
      for (let i = 0; i < n; i++) {
        const u = i / n, v = 1 - u, c0 = v * v * v, c1 = 3 * v * v * u, c2 = 3 * v * u * u, c3 = u * u * u;
        out.push([c0 * p[0] + c1 * a[0] + c2 * b[0] + c3 * q[0], c0 * p[1] + c1 * a[1] + c2 * b[1] + c3 * q[1]]);
      }
    }
    if (!closed) out.push([pts[pts.length - 1][0], pts[pts.length - 1][1]]);
    return out;
  };

  CUT.fill = (g, pts, col) => { g.fillStyle = col; g.fill(CUT.path(pts, true)); };

  // a cut line: a ribbon whose width swells in the middle (open) or with its direction, like a blade held at one angle (closed)
  const ribbon = (g, S, wAt, closed) => {
    const n = S.length, A = [], B = [];
    for (let i = 0; i < n; i++) {
      const a = S[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = S[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      let x = b[0] - a[0], y = b[1] - a[1]; const l = Math.hypot(x, y) || 1; x /= l; y /= l;
      const w = wAt(i / Math.max(1, n - 1), x, y) / 2;
      A.push([S[i][0] - y * w, S[i][1] + x * w]); B.push([S[i][0] + y * w, S[i][1] - x * w]);
    }
    g.beginPath();
    A.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    if (closed) { g.closePath(); B.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill('evenodd'); return; }
    for (let i = n - 1; i >= 0; i--) g.lineTo(B[i][0], B[i][1]);
    g.closePath(); g.fill();
  };
  /** an open line: w at its thickest, tapering to a fraction `end` of it at both ends (or [start, end]) */
  CUT.line = (g, pts, w, col, end = 0.15, step = 4) => {
    const [e0, e1] = Array.isArray(end) ? end : [end, end];
    g.fillStyle = col;
    ribbon(g, CUT.sample(pts, false, step), (u) => w * Math.max(u < 0.5 ? e0 + (1 - e0) * Math.sin(Math.PI * Math.min(0.5, u * 1.25)) : e1 + (1 - e1) * Math.sin(Math.PI * Math.min(0.5, (1 - u) * 1.25)), 0.04), false);
  };
  /** the key line round a shape: thick where it runs down to the left, thin where it runs up to the right */
  CUT.key = (g, pts, w, col, closed = true, swing = 0.45) => {
    g.fillStyle = col;
    ribbon(g, CUT.sample(pts, closed, 4), (u, x, y) => w * (1 - swing + swing * 2 * Math.abs(x * 0.42 + y * 0.9)), closed);
  };
  CUT.shape = (g, pts, col, w = 0, ink = null, swing = 0.45) => { CUT.fill(g, pts, col); if (w && ink) CUT.key(g, pts, w, ink, true, swing); };
  CUT.dot = (g, x, y, r, col, ry = r, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, ry, rot, 0, Math.PI * 2); g.fill(); };
  /** a limb: a run of centre points with a width at each, round at its end. Its outline is left open where it leaves the body. Returns the shape */
  CUT.limb = (g, pts, widths, col, w = 0, ink = null, o = {}) => {
    const S = CUT.sample(pts, false, 6), n = S.length, A = [], B = [], at = (u) => { const f = u * (widths.length - 1), i = Math.min(widths.length - 2, Math.floor(f)), k = f - i, e = k * k * (3 - 2 * k); return lerp(widths[i], widths[i + 1], e) / 2; };
    let ang = 0;
    for (let i = 0; i < n; i++) {
      const a = S[Math.max(0, i - 1)], b = S[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = at(i / (n - 1)); ang = Math.atan2(dy, dx);
      A.push([S[i][0] - dy / l * r, S[i][1] + dx / l * r]); B.push([S[i][0] + dy / l * r, S[i][1] - dx / l * r]);
    }
    const E = S[n - 1], r = at(1), cap = [];
    if (o.flat) cap.push(); else for (let k = 1; k < 7; k++) { const q = ang + Math.PI / 2 - Math.PI * k / 7; cap.push([E[0] + Math.cos(q) * r, E[1] + Math.sin(q) * r]); }
    const edge = [...A, ...cap, ...B.slice().reverse()];
    g.fillStyle = col; g.beginPath(); edge.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill();
    if (o.shade) { g.save(); g.clip(); g.fillStyle = o.shade; const k = o.side || 1; g.beginPath(); (k > 0 ? A : B).forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); for (let i = n - 1; i >= 0; i--) { const q = (k > 0 ? A : B)[i], m = 0.62; g.lineTo(lerp(q[0], S[i][0], m), lerp(q[1], S[i][1], m)); } g.closePath(); g.fill(); g.restore(); }
    if (w && ink) CUT.key(g, edge.filter((q, i) => i % 2 === 0 || i === edge.length - 1), w, ink, false, o.swing ?? 0.4);
    return edge;
  };
  // ------------------------------------------------------------------ softer tools: wiped shade, and fur cut a hair at a time
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  /** a wiped patch of shade: an ellipse that fades to nothing at its edge */
  CUT.soft = (g, x, y, rx, ry, rot, col, a = 1) => {
    const [r, gg, b] = rgb(col); g.save(); g.translate(x, y); g.rotate(rot * Math.PI / 180); g.scale(rx, ry);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${r},${gg},${b},${a})`); q.addColorStop(0.5, `rgba(${r},${gg},${b},${a * 0.62})`); q.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  };
  const area = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const cw = (P) => (area(P) < 0 ? P.slice().reverse() : P);
  const add = (path, P) => { P = cw(P); P.forEach((q, i) => (i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1]))); path.closePath(); };
  const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  /**
   * a furry shape as one path: its outline, with tufts along it. T: [{ from, to (0–1 round the outline), step, len: [a, b], w, flow: [x, y] or
   * (x, y) => [x, y], pull: 0–1 how much the flow beats the outline's own normal }]
   */
  CUT.furry = (pts, T, seed = 1) => CUT.join(CUT.fur(pts, T, seed));
  CUT.join = (list) => { const path = new Path2D(); for (const P of list) add(path, P); return path; };
  /**
   * the same fur as polygons, for shapes that bend: every point is [x, y, w], w being how far its place on the outline moves with the far end (0–1). W gives w for
   * each of pts, which are then taken as they are. Bend it with CUT.bend: the hairs ride along and never change places
   */
  CUT.fur = (pts, T, seed = 1, W = null) => {
    let S = W ? pts.map((q, i) => [q[0], q[1], W[i]]) : CUT.sample(pts, true, 3); S = cw(S); const out = [S.map((q) => [q[0], q[1], q[2] || 0])], n = S.length, r = CUT.rnd(seed), L = [0];
    for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(S[i % n][0] - S[i - 1][0], S[i % n][1] - S[i - 1][1]));
    for (const t of T) {
      let d = t.from * L[n]; const end = t.to * L[n];
      while (d < end) {
        let i = 0; const dd = ((d % L[n]) + L[n]) % L[n]; { let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= dd) lo = m; else hi = m; } i = lo; }
        const p = S[i % n], a = S[(i - 1 + n) % n], b = S[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, ux = tx / l, uy = ty / l, nx = uy, ny = -ux, h = p[2] || 0;       // the outline runs clockwise on screen: the outside is to its left
        const f = typeof t.flow === 'function' ? t.flow(p[0], p[1]) : t.flow || [nx, ny], pl = t.pull ?? 0.6; let vx = nx * (1 - pl) + f[0] * pl + (r() - 0.5) * 0.34, vy = ny * (1 - pl) + f[1] * pl + (r() - 0.5) * 0.34; const vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl;
        const u = (d / L[n] - t.from) / (t.to - t.from), env = t.even ? 1 : 0.45 + 0.55 * Math.sin(Math.PI * clamp(u)), len = lerp(t.len[0], t.len[1], r() * r()) * env, w = (t.w || 7) * (0.7 + r() * 0.6), bend = (r() - 0.5) * len * 0.35;
        const cx = p[0] - nx * 3, cy = p[1] - ny * 3, mx = cx + vx * len * 0.55 - vy * bend, my = cy + vy * len * 0.55 + vx * bend;
        out.push([[cx - ux * w * 0.5, cy - uy * w * 0.5, h], [mx - ux * w * 0.3, my - uy * w * 0.3, h], [cx + vx * len, cy + vy * len, h], [mx + ux * w * 0.3, my + uy * w * 0.3, h], [cx + ux * w * 0.5, cy + uy * w * 0.5, h]]);
        d += t.step * (0.7 + r() * 0.6);
      }
    }
    return out;
  };
  /** fur (or hairs) from CUT.fur, every point carried by (dx, dy) as far as its w says */
  CUT.bent = (list, dx, dy) => list.map((P) => P.map(([x, y, w]) => [x + dx * w, y + dy * w]));
  CUT.bend = (list, dx, dy) => CUT.join(CUT.bent(list, dx, dy));
  /** lay a path down: a thread of ink round it (heavier below and to one side, as if the block had slipped), then its colour */
  CUT.lay = (g, path, col, ink = null, w = 2.2, slip = [0.7, 1.1]) => { if (ink) { g.save(); g.translate(slip[0], slip[1]); g.strokeStyle = ink; g.lineWidth = w * 2; g.lineJoin = 'round'; g.stroke(path); g.restore(); } g.fillStyle = col; g.fill(path); };
  /** single hairs inside a shape, as one path: n of them, each len long, lying along flow(x, y) */
  CUT.hairs = (region, n, flow, len, w, seed = 1) => {
    const path = new Path2D(), P = CUT.sample(region, true, 6), r = CUT.rnd(seed); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let i = 0, k = 0; i < n && k < n * 12; k++) {
      const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()); if (!inPoly(P, x, y)) continue; i++;
      const f = flow(x, y), l = Math.hypot(f[0], f[1]) || 1, vx = f[0] / l + (r() - 0.5) * 0.3, vy = f[1] / l + (r() - 0.5) * 0.3, L = lerp(len[0], len[1], r()), b = (r() - 0.5) * L * 0.28, h = w * (0.6 + r() * 0.7) / 2, mx = x + vx * L * 0.5 - vy * b, my = y + vy * L * 0.5 + vx * b;
      add(path, [[x, y], [mx - vy * h, my + vx * h], [x + vx * L, y + vy * L], [mx + vy * h, my - vx * h]]);
    }
    return path;
  };
  // ------------------------------------------------------------------ one hard light: the moon behind them
  /** the outline of a limb as a plain polygon (see CUT.limb) */
  CUT.limbPoly = (pts, widths, flat = false) => {
    const S = CUT.sample(pts, false, 6), n = S.length, A = [], B = [], at = (u) => { const f = u * (widths.length - 1), i = Math.min(widths.length - 2, Math.floor(f)), k = f - i, e = k * k * (3 - 2 * k); return lerp(widths[i], widths[i + 1], e) / 2; }; let ang = 0;
    for (let i = 0; i < n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = at(i / (n - 1)); ang = Math.atan2(dy, dx); A.push([S[i][0] - dy / l * r, S[i][1] + dx / l * r]); B.push([S[i][0] + dy / l * r, S[i][1] - dx / l * r]); }
    const E = S[n - 1], r = at(1), cap = []; if (!flat) for (let k = 1; k < 7; k++) { const q = ang + Math.PI / 2 - Math.PI * k / 7; cap.push([E[0] + Math.cos(q) * r, E[1] + Math.sin(q) * r]); }
    const out = [...A, ...cap, ...B.reverse()]; out.along = [...A.map((q, i) => i / (n - 1)), ...cap.map(() => 1), ...A.map((q, i) => 1 - i / (n - 1))]; return out;
  };
  /** many outlines as one path: point lists are smoothed, polygons (marked .poly) taken as they are */
  CUT.poly = (P) => { P.poly = true; return P; };
  CUT.union = (list) => { const path = new Path2D(); for (const q of list) add(path, q.poly ? q : CUT.sample(q, true, 3)); return path; };
  /**
   * a shape in shadow with the light catching its edge: ink round it, the rim's colour, then the shadow's colour slid `off` px away from the light.
   * The edge between them is as sharp as a cut
   */
  CUT.rimmed = (g, path, base, rim, off, ink = null, w = 1.8) => {
    if (ink) { g.strokeStyle = ink; g.lineWidth = w * 2; g.lineJoin = 'round'; g.stroke(path); }
    g.save(); g.clip(path); g.fillStyle = rim; g.fill(path); g.translate(off[0], off[1]); g.fillStyle = base; g.fill(path); g.restore();
  };
  /** draw inside a shape only */
  CUT.inside = (g, pts, fn) => { g.save(); g.clip(CUT.path(pts, true)); fn(g); g.restore(); };
})();
