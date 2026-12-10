// film/paper.js: reel 68's paper toolkit. blob, limb, strip and grain (with the outline helpers they need: loopNoise,
// tooth, the path recorder) come from reel 48 (tag source/reel-48-whos-drowning, film/paper.js), as the brief names
// them; the fill, the sheet texture, the glow and the motion curves are this reel's own.
// Everything is a pure function of its arguments and a seed (mulberry32 only): any frame paints the same in any order.
(() => {
  const { mulberry32, clamp, lerp } = C;
  const TAU = Math.PI * 2;

  // ---------------------------------------------------------------- from reel 48 (blob, limb, strip, grain + helpers)
  const loopCache = new Map();
  function loopNoise(seed) {
    if (loopCache.has(seed)) return loopCache.get(seed);
    const r = mulberry32(seed * 7919 + 17);
    const k = [1, 2, 3, 4, 6, 9].map((m) => ({ m, a: (r() * 2 - 1) / Math.sqrt(m), p: r() * TAU }));
    const norm = k.reduce((s, q) => s + Math.abs(q.a), 0) || 1;
    const f = (th) => k.reduce((s, q) => s + q.a * Math.sin(q.m * th + q.p), 0) / norm;
    loopCache.set(seed, f);
    return f;
  }
  const tooth = (seed, i) => { const r = mulberry32(seed * 131 + i * 977 + 5); return r() - 0.5; };
  function begin(g) { g.beginPath(); }
  function to(g, x, y, first) { if (first) g.moveTo(x, y); else g.lineTo(x, y); }
  function close(g) { g.closePath(); }

  function blob(g, cx, cy, rx, ry, rot = 0, seed = 1, cut = 0.055, tear = 0) {
    const n = Math.max(16, Math.min(96, Math.round((rx + ry) * 0.55)));
    const f = loopNoise(seed), c = Math.cos(rot), s = Math.sin(rot);
    begin(g);
    for (let i = 0; i < n; i++) {
      const th = (i / n) * TAU;
      const k = 1 + cut * f(th) + (tear ? tear * tooth(seed, i) : 0);
      const x = Math.cos(th) * rx * k, y = Math.sin(th) * ry * k;
      to(g, cx + x * c - y * s, cy + x * s + y * c, i === 0);
    }
    close(g);
  }
  function limb(g, x1, y1, x2, y2, r1, r2 = r1, seed = 3, cut = 0.09) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1e-6, a = Math.atan2(dy, dx);
    const f = loopNoise(seed), pts = [];
    const N = 10;
    for (let i = 0; i <= N; i++) { const th = -Math.PI / 2 + (i / N) * Math.PI; pts.push([L + Math.cos(th) * r2, Math.sin(th) * r2, th]); }
    for (let i = 0; i <= N; i++) { const th = Math.PI / 2 + (i / N) * Math.PI; pts.push([Math.cos(th) * r1, Math.sin(th) * r1, th]); }
    const c = Math.cos(a), s = Math.sin(a);
    begin(g);
    pts.forEach(([x, y, th], i) => {
      const k = 1 + cut * f(th + i * 0.37);
      to(g, x1 + (x * c - y * s) * (i % 2 ? k : 1), y1 + (x * s + y * c) * (i % 2 ? k : 1), i === 0);
    });
    close(g);
  }
  function strip(g, pts, w, seed = 9, tearAmp = 0.35, taper = 0) {
    const top = [], bot = [];
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const [xa, ya] = pts[Math.max(0, i - 1)], [xb, yb] = pts[Math.min(pts.length - 1, i + 1)];
      let nx = -(yb - ya), ny = xb - xa; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      const t1 = 1 + tearAmp * tooth(seed, i * 2), t2 = 1 + tearAmp * tooth(seed, i * 2 + 1);
      const tp = taper ? Math.pow(Math.max(0.08, Math.sin((Math.PI * i) / Math.max(1, pts.length - 1))), taper) : 1;
      top.push([x + nx * w * 0.5 * t1 * tp, y + ny * w * 0.5 * t1 * tp]);
      bot.push([x - nx * w * 0.5 * t2 * tp, y - ny * w * 0.5 * t2 * tp]);
    }
    begin(g);
    top.forEach(([x, y], i) => to(g, x, y, i === 0));
    for (let i = bot.length - 1; i >= 0; i--) to(g, bot[i][0], bot[i][1], false);
    close(g);
  }
  function grain(g, tile, alpha = 0.6, clip = true, ox = 0, oy = 0) {
    g.save();
    if (clip) g.clip();
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = alpha;
    const pat = g.createPattern(tile, 'repeat');
    g.translate(ox, oy);
    g.fillStyle = pat;
    g.fillRect(-ox - 4000, -oy - 4000, 8000, 8000);
    g.restore();
  }

  // ---------------------------------------------------------------- this reel's own
  // a sheet of paper's texture (soft mottle and fibres on white, for multiply), built once per seed
  const sheets = new Map();
  function sheet(seed = 7, size = 320) {
    if (sheets.has(seed)) return sheets.get(seed);
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), r = mulberry32(seed * 4049 + 1);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, size, size);
    for (let i = 0; i < 46; i++) {
      const x = r() * size, y = r() * size, R = 16 + r() * 50, a = 0.03 + r() * 0.045;
      for (const [ox, oy] of [[0, 0], [size, 0], [-size, 0], [0, size], [0, -size]]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, R);
        gr.addColorStop(0, `rgba(110, 92, 80, ${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(x + ox - R, y + oy - R, R * 2, R * 2);
      }
    }
    g.lineCap = 'round';
    for (let i = 0; i < 150; i++) {
      const x = r() * size, y = r() * size, a = r() * TAU, L = 6 + r() * 20;
      g.strokeStyle = r() < 0.6 ? `rgba(100, 86, 76, ${0.05 + r() * 0.07})` : `rgba(255, 255, 255, ${0.3 + r() * 0.3})`;
      g.lineWidth = 0.7 + r() * 1.0;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.5) * L * 0.5, y + Math.sin(a + 0.5) * L * 0.5, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
    }
    sheets.set(seed, c);
    return c;
  }
  const patCache = new WeakMap();
  function pattern(g, tile) {
    let m = patCache.get(g); if (!m) { m = new Map(); patCache.set(g, m); }
    if (!m.has(tile)) m.set(tile, g.createPattern(tile, 'repeat'));
    return m.get(tile);
  }

  // fill the current path as a piece of cut paper: a crisp contact shadow (light from the upper left), the colour, its
  // own sheet's texture, and a pale cut edge on the side facing the light.
  // o: { lift (px the piece stands off the layer below), shadow false, tex (texture alpha), edge (0..1), alpha }
  function paint(g, color, o = {}) {
    g.save();
    g.globalAlpha *= o.alpha ?? 1;
    if (o.shadow !== false) {
      const m = g.getTransform(), sc = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
      const d = (o.lift ?? 3) * Math.min(2.2, Math.max(0.6, sc));
      g.shadowColor = o.shadowColor || 'rgba(10, 8, 24, 0.42)';
      g.shadowBlur = d * 0.6; g.shadowOffsetX = d * 0.45; g.shadowOffsetY = d * 0.7;
    }
    g.fillStyle = color; g.fill();
    g.shadowColor = 'transparent';
    if (o.tex !== 0) {                                       // the same path again, multiplied with the sheet's texture
      g.save();
      g.globalCompositeOperation = 'multiply'; g.globalAlpha *= o.tex ?? 0.7;
      g.fillStyle = pattern(g, sheet(o.seed ?? 7)); g.fill();
      g.restore();
    }
    if ((o.edge ?? 0.5) > 0) {
      g.strokeStyle = `rgba(255, 250, 236, ${0.42 * (o.edge ?? 0.5)})`; g.lineWidth = o.edgeW ?? 1.6; g.lineJoin = 'round';
      g.stroke();
    }
    g.restore();
  }
  // a soft light: additive radial glow (string lights, lamps, the flash)
  function glow(g, x, y, r, color, a = 1) {
    g.save();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = a;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
  }
  // a smooth sleeve or limb along a curve: pts sampled from a quadratic through (a, ctl, b), width from w0 to w1
  function tube(g, ax, ay, cx, cy, bx, by, w0, w1, n = 14) {
    const pts = [], ws = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      pts.push([v * v * ax + 2 * v * u * cx + u * u * bx, v * v * ay + 2 * v * u * cy + u * u * by]);
      ws.push(lerp(w0, w1, u));
    }
    const L = [], R = [];
    for (let i = 0; i <= n; i++) {
      const [x, y] = pts[i], [xa, ya] = pts[Math.max(0, i - 1)], [xb, yb] = pts[Math.min(n, i + 1)];
      let nx = -(yb - ya), ny = xb - xa; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
      L.push([x + nx * ws[i] / 2, y + ny * ws[i] / 2]); R.push([x - nx * ws[i] / 2, y - ny * ws[i] / 2]);
    }
    g.beginPath();
    L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    const [ex, ey] = pts[n], [px, py] = pts[n - 1], ang = Math.atan2(ey - py, ex - px);
    g.arc(ex, ey, ws[n] / 2, ang - Math.PI / 2, ang + Math.PI / 2);
    for (let i = n; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    const [sx, sy] = pts[0], [qx, qy] = pts[1], a0 = Math.atan2(sy - qy, sx - qx);
    g.arc(sx, sy, ws[0] / 2, a0 - Math.PI / 2, a0 + Math.PI / 2);
    g.closePath();
    return pts;
  }

  // an arm or leg with a real joint: straight from a to the joint j, a rounded bend there, straight to b; widths w0 → w1
  function tube2(g, ax, ay, jx, jy, bx, by, w0, w1, r = null) {
    const d1 = Math.hypot(jx - ax, jy - ay) || 1e-6, d2 = Math.hypot(bx - jx, by - jy) || 1e-6;
    const rr = Math.min(r ?? (w0 + w1) * 0.42, d1 * 0.45, d2 * 0.45);
    const p1x = jx - (jx - ax) / d1 * rr, p1y = jy - (jy - ay) / d1 * rr, p2x = jx + (bx - jx) / d2 * rr, p2y = jy + (by - jy) / d2 * rr;
    const pts = [], n1 = 6, n2 = 8, n3 = 6;
    for (let i = 0; i <= n1; i++) pts.push([lerp(ax, p1x, i / n1), lerp(ay, p1y, i / n1)]);
    for (let i = 1; i <= n2; i++) { const u = i / n2, v = 1 - u; pts.push([v * v * p1x + 2 * v * u * jx + u * u * p2x, v * v * p1y + 2 * v * u * jy + u * u * p2y]); }
    for (let i = 1; i <= n3; i++) pts.push([lerp(p2x, bx, i / n3), lerp(p2y, by, i / n3)]);
    const N = pts.length - 1, L = [], R = [];
    for (let i = 0; i <= N; i++) {
      const w = lerp(w0, w1, i / N), [x, y] = pts[i], [xa, ya] = pts[Math.max(0, i - 1)], [xb, yb] = pts[Math.min(N, i + 1)];
      let nx = -(yb - ya), ny = xb - xa; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
      L.push([x + nx * w / 2, y + ny * w / 2]); R.push([x - nx * w / 2, y - ny * w / 2]);
    }
    g.beginPath();
    L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    const ae = Math.atan2(pts[N][1] - pts[N - 1][1], pts[N][0] - pts[N - 1][0]);
    g.arc(pts[N][0], pts[N][1], w1 / 2, ae - Math.PI / 2, ae + Math.PI / 2);
    for (let i = N; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    const as = Math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0]);
    g.arc(pts[0][0], pts[0][1], w0 / 2, as - Math.PI / 2, as + Math.PI / 2);
    g.closePath();
  }

  // ---------------------------------------------------------------- motion curves (pure functions of time)
  const ramp = (t, a, b) => clamp((t - a) / (b - a));
  const mj = (x) => { x = clamp(x); return x * x * x * (10 + x * (-15 + 6 * x)); };          // minimum-jerk 0→1
  const sm = (t, a, b) => mj(ramp(t, a, b));
  const outBack = (x, k = 1.6) => { x = clamp(x); const c = k + 1; return 1 + c * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
  // a settle: overshoots its target and comes back (a flung gesture)
  const settle = (t, a, d = 0.5, k = 1.5) => outBack(ramp(t, a, a + d), k);
  // keys [[t, v], ...] with minimum-jerk between them
  function keys(t, K) {
    if (t <= K[0][0]) return K[0][1];
    for (let i = 1; i < K.length; i++) if (t < K[i][0]) {
      const [t0, v0] = K[i - 1], [t1, v1] = K[i], u = mj((t - t0) / (t1 - t0));
      return Array.isArray(v0) ? v0.map((v, j) => lerp(v, v1[j], u)) : lerp(v0, v1, u);
    }
    return K[K.length - 1][1];
  }
  // slow, seeded life: breathing, a weight shift, a drifting look (each person gets their own seed)
  function life(t, seed) {
    const n1 = C.noise1(seed * 11 + 3), n2 = C.noise1(seed * 17 + 5);
    return { breath: Math.sin(t * 1.7 + seed) * 0.5 + 0.5, sway: n1(t * 0.45) , look: n2(t * 0.3) };
  }

  window.PAPER = { TAU, loopNoise, tooth, blob, limb, strip, grain, sheet, paint, glow, tube, tube2, ramp, mj, sm, outBack, settle, keys, life };
})();
