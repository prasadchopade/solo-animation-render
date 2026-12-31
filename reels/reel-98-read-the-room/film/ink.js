// ink.js — the drawing hand of this reel: brush strokes that swell and thin, flat shapes with hard edges, one camera, and captions
// that are things in the room (every point of every letter goes through that camera). Pure functions of their arguments.
(() => {
  const C = window.C;
  const clamp = C.clamp, lerp = C.lerp, TAU = Math.PI * 2;

  // three colours on black: the lamp (amber), the night outside (blue), her (red). White belongs to the captions alone.
  const PAL = {
    ink: '#07080d', ink2: '#0c0f17', night: '#101b2d', blue: '#23456e', blue2: '#5d8fc4', blue3: '#a9cdee',
    amber: '#f2a23a', hot: '#ffcf78', cream: '#ffe9bf', burnt: '#8f4218', umber: '#3d1a0e', soot: '#1a0e0c',
    red: '#d13a24', red2: '#7d1b17', red3: '#3a0c10', white: '#ffffff',
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], clamp(k)))).join(',')})`; };
  const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;

  // ------------------------------------------------------------------ easing for hands and heads: one move, no overshoot, soft at both ends
  const smooth = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };                 // minimum jerk
  const go = (t, a, b) => smooth((t - a) / (b - a));                                                    // 0 → 1 between two seconds
  const keys = (t, k) => { let v = k[0][1]; for (let i = 1; i < k.length; i++) { if (t <= k[i - 1][0]) break; v = lerp(k[i - 1][1], k[i][1], go(t, k[i - 1][0], k[i][0])); } return v; };
  const keyPt = (t, k) => [keys(t, k.map(([s, p]) => [s, p[0]])), keys(t, k.map(([s, p]) => [s, p[1]]))];

  // ------------------------------------------------------------------ shapes
  // a smooth path through points; [x, y, 1] is a sharp corner
  function trace(g, pts, closed = true, k = 1) {
    const n = pts.length, at = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
    const tan = (i) => (at(i)[2] ? null : [(at(i + 1)[0] - at(i - 1)[0]) / 6 * k, (at(i + 1)[1] - at(i - 1)[1]) / 6 * k]);
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i), b = at(i + 1), ta = tan(i), tb = tan(i + 1);
      const c1 = ta ? [a[0] + ta[0], a[1] + ta[1]] : [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3];
      const c2 = tb ? [b[0] - tb[0], b[1] - tb[1]] : [b[0] - (b[0] - a[0]) / 3, b[1] - (b[1] - a[1]) / 3];
      g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], b[0], b[1]);
    }
    if (closed) g.closePath();
  }
  function shape(g, pts, fill, k = 1) { g.beginPath(); trace(g, pts, true, k); g.fillStyle = fill; g.fill(); }
  function clipTo(g, pts, k = 1) { g.beginPath(); trace(g, pts, true, k); g.clip(); }
  function flat(g, pts, fill) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = fill; g.fill(); }
  function oval(g, x, y, rx, ry, fill, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); g.fillStyle = fill; g.fill(); }

  // the points of an open smooth curve, evenly enough spaced for a brush
  function walk(pts, m = 10) {
    if (pts.length < 2) return pts;
    const out = [], n = pts.length, at = (i) => pts[clamp(i, 0, n - 1)];
    for (let i = 0; i < n - 1; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      for (let s = 0; s < m; s++) {
        const u = s / m, u2 = u * u, u3 = u2 * u, f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (3 * b - a - 3 * c + d) * u3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push([pts[n - 1][0], pts[n - 1][1]]);
    return out;
  }
  // a brush stroke: it starts thin (a), swells to w at `peak`, and leaves thin (b)
  function brush(g, pts, w, col, o = {}) {
    const q = walk(pts, o.m || 10), n = q.length - 1, a = o.a ?? 0.08, b = o.b ?? 0.05, pk = o.peak ?? 0.45, L = [], R = [];
    let len = [0]; for (let i = 1; i <= n; i++) len.push(len[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const T = len[n] || 1;
    for (let i = 0; i <= n; i++) {
      const u = len[i] / T, p = q[Math.max(0, i - 1)], r = q[Math.min(n, i + 1)], dx = r[0] - p[0], dy = r[1] - p[1], d = Math.hypot(dx, dy) || 1;
      const e = u < pk ? lerp(a, 1, Math.sin(Math.PI / 2 * u / pk)) : lerp(b, 1, Math.sin(Math.PI / 2 * (1 - u) / (1 - pk)));
      const h = w * e / 2; L.push([q[i][0] - dy / d * h, q[i][1] + dx / d * h]); R.push([q[i][0] + dy / d * h, q[i][1] - dx / d * h]);
    }
    g.beginPath(); [...L, ...R.reverse()].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = col; g.fill();
  }
  // the last part of a brush stroke, from u0 on, in another colour (the white tip of a tail)
  function clipBrush(g, pts, w, col, o, u0) {
    const q = walk(pts, 14), a = q[Math.floor(u0 * (q.length - 1))], b = q[Math.min(q.length - 1, Math.floor(u0 * (q.length - 1)) + 2)], an = Math.atan2(b[1] - a[1], b[0] - a[0]);
    g.save(); g.beginPath(); const R = w * 8, c = Math.cos(an), s = Math.sin(an); [[0, -R], [R, -R], [R, R], [0, R]].forEach(([x, y], i) => (i ? g.lineTo(a[0] + x * c - y * s, a[1] + x * s + y * c) : g.moveTo(a[0] + x * c - y * s, a[1] + x * s + y * c))); g.closePath(); g.clip(); brush(g, pts, w * 1.04, col, o); g.restore();
    const pk = o.peak ?? 0.45, e = u0 < pk ? 1 : lerp(o.b ?? 0.05, 1, Math.sin(Math.PI / 2 * (1 - u0) / (1 - pk))); oval(g, a[0], a[1], w * e * 0.52, w * e * 0.52, col);      // it starts round, not cut
  }
  // feathering: a row of short brush ticks along an edge, the way ink fades into light
  function feather(g, pts, dir, len, w, n, col, seed = 1) {
    const r = C.mulberry32(seed), q = walk(pts, 24);
    for (let i = 0; i < n; i++) {
      const p = q[Math.min(q.length - 1, Math.floor((i + 0.2 + r() * 0.6) / n * q.length))], l = len * (0.45 + 0.55 * r()), a = dir + (r() - 0.5) * 0.22;
      brush(g, [[p[0] - Math.cos(a) * w, p[1] - Math.sin(a) * w], [p[0] + Math.cos(a) * l * 0.5, p[1] + Math.sin(a) * l * 0.5], [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]], w * (0.7 + 0.5 * r()), col, { a: 0.9, b: 0, peak: 0.1, m: 4 });
    }
  }

  // draw something on its own sheet first, then lay the whole sheet down at once (a shadow with no seams, a figure that fades as one)
  const SHEETS = []; let depth = 0;
  function onSheet(g, fn, o = {}) {
    const c = (SHEETS[depth] ||= Object.assign(document.createElement('canvas'), { width: C.W, height: C.H })), h = c.getContext('2d'); if (h.reset) h.reset(); h.clearRect(0, 0, C.W, C.H); h.setTransform(g.getTransform());
    depth++; try { fn(h); } finally { depth--; }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= o.a ?? 1; if (o.op) g.globalCompositeOperation = o.op; if (o.filter) g.filter = o.filter; g.drawImage(c, 0, 0); g.restore();
  }
  // draw something, then lay one shadow across all of it (a hand whose fingers go from light into shade together)
  function shaded(g, fn, pts, col, a = 1) { onSheet(g, (h) => { fn(h); h.save(); h.globalCompositeOperation = 'source-atop'; h.globalAlpha = a; shape(h, pts, col); h.restore(); }); }
  function tint(g, fn, col, a) { onSheet(g, (h) => { fn(h); h.save(); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'source-atop'; h.globalAlpha = a; h.fillStyle = col; h.fillRect(0, 0, C.W, C.H); h.restore(); }); }

  // ------------------------------------------------------------------ the camera: x right, y up, z away; yaw > 0 turns right; metres → pixels
  function look(c) {
    const cy = Math.cos(c.yaw || 0), sy = Math.sin(c.yaw || 0), cp = Math.cos(c.pitch || 0), sp = Math.sin(c.pitch || 0), cr = Math.cos(c.roll || 0), sr = Math.sin(c.roll || 0);
    const f = c.f || 1300, ox = c.cx ?? 540, oy = c.cy ?? 960;
    const eye = (X, Y, Z) => {
      const x = X - c.x, y = Y - c.y, z = Z - c.z, x1 = x * cy - z * sy, z1 = x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2];
    };
    const flatOf = (e) => [ox + f * e[0] / e[2], oy - f * e[1] / e[2], e[2]];
    const P = (X, Y, Z) => { const e = eye(X, Y, Z); return flatOf([e[0], e[1], Math.max(0.02, e[2])]); };
    return { c, f, ox, oy, eye, flatOf, P, k: (Z) => f / Z };
  }
  const NEAR = 0.05;
  function clipNear(q) {                               // a polygon in eye space, cut at the near plane
    if (q.every((p) => p[2] >= NEAR)) return q;
    const out = [];
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
      if (ia) out.push(a);
      if (ia !== ib) { const u = (NEAR - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), NEAR]); }
    }
    return out;
  }
  function trace3(g, V, pts) {
    const q = clipNear(pts.map((p) => V.eye(p[0], p[1], p[2]))); if (q.length < 3) return false;
    q.forEach((e, i) => { const p = V.flatOf(e); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); return true;
  }
  function poly3(g, V, pts, fill) { g.beginPath(); if (trace3(g, V, pts)) { g.fillStyle = fill; g.fill(); } }

  // ------------------------------------------------------------------ captions in the room
  const LAY = {};
  function layout(font, s) {
    const key = font + '|' + s; if (LAY[key]) return LAY[key];
    const F = window.GLYPHS[font], out = []; let x = 0, prev = '';
    for (const ch of s) { const G = F.g[ch] || F.g[' ']; x += F.k[prev + ch] || 0; out.push({ ch, x, a: G.a, c: G.c }); x += G.a + (font === 'cap' ? 14 : 0); prev = ch; }
    return (LAY[key] = { w: x, L: out, cap: F.cap });
  }
  // o: { t: text or [lines], p: [x, y, z] its middle, yaw, roll, pitch, h: capital height in metres, col, side, depth (m), ink (outline, px),
  //      a, fog 0..1, n: letters shown, mod(i, N, ch, line, cx) → {x, y, r, s, a} in letter heights (cx: the letter's distance from the middle of its line), font, name, lead }
  const seen = [];                                     // what was drawn this frame, with its box on screen (tools/safe_scan.mjs reads it)
  function caption(g, V, o) {
    const lines = Array.isArray(o.t) ? o.t : [o.t], font = o.font || 'cap', k = o.h / 700, lead = (o.lead ?? 1.42) * 700, al = o.a ?? 1;
    if (al <= 0.003) return null;
    const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), cr = Math.cos(o.roll || 0), sr = Math.sin(o.roll || 0), cp = Math.cos(o.pitch || 0), sp = Math.sin(o.pitch || 0);
    const at = (u, v, w) => {                          // letter units → the room; w > 0 is behind the face
      const u1 = (u * cr - v * sr) * k, v1 = (u * sr + v * cr) * k, w1 = w + v1 * sp, v2 = v1 * cp;
      return [o.p[0] + u1 * cy - w1 * sy, o.p[1] + v2, o.p[2] + u1 * sy + w1 * cy];
    };
    let i = 0; const N = lines.reduce((s, l) => s + l.length, 0), show = o.n ?? N, faces = [];
    const B = [1e9, 1e9, -1e9, -1e9];
    lines.forEach((line, li) => {
      const Y = layout(font, line), x0 = o.align === 'left' ? 0 : o.align === 'right' ? -Y.w : -Y.w / 2, y0 = ((lines.length - 1) / 2 - li) * lead - 350;
      for (const q of Y.L) {
        const id = i++; if (id >= show || !q.c.length) continue;
        const m = o.mod ? o.mod(id, N, q.ch, li, (x0 + q.x + q.a / 2) / 700) || {} : {}, s = m.s ?? 1, r = m.r || 0, mx = q.x + q.a / 2, c = Math.cos(r) * s, d = Math.sin(r) * s;
        const pt = (p) => { const u = p[0] - q.a / 2, v = p[1] - 350; return [x0 + mx + u * c - v * d + (m.x || 0) * 700, y0 + 350 + u * d + v * c + (m.y || 0) * 700]; };
        faces.push({ cs: q.c.map((c1) => c1.map(pt)), a: (m.a ?? 1), col: q.ch === '|' ? PAL.amber : null });   // the writing cursor is the lamp's colour, not a letter
      }
    });
    if (!faces.length) return null;
    if (o.measure) { for (const f of faces) for (const c of f.cs) for (const [u, v] of c) { const e = V.eye(...at(u, v, 0)); if (e[2] < NEAR) continue; const p = V.flatOf(e); B[0] = Math.min(B[0], p[0]); B[1] = Math.min(B[1], p[1]); B[2] = Math.max(B[2], p[0]); B[3] = Math.max(B[3], p[1]); } return { box: B }; }
    const draw = (w) => { g.beginPath(); for (const f of faces) for (const c of f.cs) trace3(g, V, c.map(([u, v]) => at(u, v, w))); };
    g.save(); g.globalAlpha *= al;
    const fo = o.fog || 0, ga = g.globalAlpha, edge = (1 - fo) ** 5; if (fo >= 0.995) { g.restore(); return null; }
    if (fo > 0.004) g.filter = `blur(${(fo * 24).toFixed(1)}px)`;
    const mid = V.eye(...o.p), px = V.f / Math.max(0.05, mid[2]);     // pixels per metre, there
    g.globalAlpha = ga * edge;
    if (o.ink && edge > 0.01) { draw(0); g.lineJoin = 'round'; g.lineWidth = o.ink; g.strokeStyle = o.inkCol || PAL.ink; g.stroke(); }
    if (o.depth && edge > 0.01) {                       // the letter's thickness: from the back to the front, in steps smaller than a pixel or two
      const steps = clamp(Math.ceil(o.depth * px / 1.6), 2, 26);
      for (let s = steps; s >= 1; s--) { draw(o.depth * s / steps); g.fillStyle = o.side || PAL.ink; if (o.ink) { g.lineWidth = o.ink; g.strokeStyle = o.inkCol || PAL.ink; g.stroke(); } g.fill(); }
    }
    g.globalAlpha = ga * (1 - fo) ** 1.3;
    if (faces.every((f) => f.a >= 0.999 && !f.col)) { draw(0); g.fillStyle = o.col || PAL.white; g.fill(); }
    else for (const f of faces) { g.save(); g.globalAlpha *= clamp(f.a); g.beginPath(); for (const c of f.cs) trace3(g, V, c.map(([u, v]) => at(u, v, 0))); g.fillStyle = f.col || o.col || PAL.white; g.fill(); g.restore(); }
    g.restore();
    for (const f of faces) for (const c of f.cs) for (const [u, v] of c) { const e = V.eye(...at(u, v, 0)); if (e[2] < NEAR) continue; const p = V.flatOf(e); B[0] = Math.min(B[0], p[0]); B[1] = Math.min(B[1], p[1]); B[2] = Math.max(B[2], p[0]); B[3] = Math.max(B[3], p[1]); }
    seen.push({ name: o.name || lines.join(' '), box: B, a: al * (o.fog ? 1 - o.fog : 1), cap: o.h * px });
    return { box: B, px };
  }
  // the same letters flat on the glass: the big title
  const FLAT = look({ x: 0, y: 0, z: 0, f: 1000, cx: 0, cy: 0 });
  function title(g, s, x, y, size, col, o = {}) {        // y: the baseline; size: the em in pixels
    const h = size * 0.7;
    return caption(g, FLAT, { t: s, font: 'head', p: [x, -(y - h / 2), 1000], h, col, align: 'left', ink: o.ink, a: o.a, n: o.n, mod: o.mod, name: s });
  }

  window.INK = { onSheet, shaded, tint, clipBrush, PAL, mix, rgba, smooth, go, keys, keyPt, trace, shape, clipTo, flat, oval, walk, brush, feather, look, trace3, poly3, layout, caption, title, seen, TAU, clamp, lerp };
})();
