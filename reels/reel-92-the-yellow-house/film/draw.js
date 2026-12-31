// Reel 92 · The Yellow House — the paint: helpers, smooth shapes through a few points, and a dry-brush texture fixed to each shape
// (so nothing boils). Everything is a pure function of its arguments. people.js draws the men, the officer and the cat; place.js the
// street and the house; film.js stages them. The base helpers come from reel 79 (source/reel-79-the-crash, draw.js).
(() => {
  const { clamp, lerp, mulberry32 } = C;
  const TAU = Math.PI * 2;
  const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const mj = (u) => { u = clamp(u); return u * u * u * (10 - 15 * u + 6 * u * u); };   // minimum jerk
  function key(t, keys) {                              // keyed values, minimum-jerk between keys: [[t, v], ...], v a number or an array
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1] = keys[i];
      if (t <= t1) { const [t0, v0] = keys[i - 1], u = mj((t - t0) / (t1 - t0)); return Array.isArray(v0) ? v0.map((a, k) => lerp(a, v1[k], u)) : lerp(v0, v1, u); }
    }
    return keys[keys.length - 1][1];
  }
  const jolt = (t, t0, f = 7, d = 6) => { const x = t - t0; if (x <= 0) return 0; return Math.min(1, x * 30) * Math.exp(-d * x) * Math.sin(TAU * f * x * 0.5); };
  const R = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); };
  const lg = (g, x0, y0, x1, y1, ...stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const rg = (g, x, y, r0, r1, ...stops) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const poly = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };
  // a smooth closed curve through points (Catmull-Rom); a point with a third value 1 is a sharp corner
  function blob(g, pts, k = 0.5, begin = true) {
    const n = pts.length; if (begin) g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = p1[2] ? [p1[0], p1[1]] : [p1[0] + (p2[0] - p0[0]) * k / 3, p1[1] + (p2[1] - p0[1]) * k / 3];
      const c2 = p2[2] ? [p2[0], p2[1]] : [p2[0] - (p3[0] - p1[0]) * k / 3, p2[1] - (p3[1] - p1[1]) * k / 3];
      g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1]);
    }
    g.closePath();
  }
  const line = (g, pts, k = 0.5) => {                  // an open smooth curve
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 3, p1[1] + (p2[1] - p0[1]) * k / 3, p2[0] - (p3[0] - p1[0]) * k / 3, p2[1] - (p3[1] - p1[1]) * k / 3, p2[0], p2[1]);
    }
  };
  const font = (size, kind = 'cond') => (kind === 'cond' ? `700 condensed ${size}px Bahn` : kind === 'semi' ? `700 semi-condensed ${size}px Bahn` : `600 ${size}px Bahn`);
  // whatever `draw` paints, laid down as one sheet at alpha a, so that nothing in it shows through anything else while it fades
  let LAY = null;
  function fade(g, a, draw) {
    if (a <= 0.002) return; if (a >= 0.995) return draw(g);
    const cv = g.canvas; LAY = LAY || document.createElement('canvas').getContext('2d'); if (LAY.canvas.width !== cv.width || LAY.canvas.height !== cv.height) { LAY.canvas.width = cv.width; LAY.canvas.height = cv.height; }
    const q = LAY; q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, cv.width, cv.height); q.setTransform(g.getTransform()); draw(q); q.restore();
    g.save(); g.globalAlpha *= a; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(q.canvas, 0, 0); g.restore();
  }
  function txt(g, s, x, y, size, color = '#13213a', o = {}) {
    if (o.stroke && (o.a ?? 1) < 0.995) return fade(g, o.a, (q) => txt(q, s, x, y, size, color, { ...o, a: 1 }));
    g.save();
    g.font = font(size, o.kind || 'cond'); g.fillStyle = color; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
    g.globalAlpha *= o.a ?? 1;
    if (o.fit) { const w = g.measureText(s).width; if (w > o.fit) { size *= o.fit / w; g.font = font(size, o.kind || 'cond'); } }
    if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = 0; y = 0; }
    if (o.shadow) { g.shadowColor = o.shadow; g.shadowBlur = o.sb ?? 0; g.shadowOffsetY = o.sy ?? 6; }
    if (window.SAFE_ON && !o.bg && g.globalAlpha > 0.05) {              // tools/safe_scan.mjs: this line's box on the screen, stroke included
      const w = g.measureText(s).width, pad = o.stroke ? size * (o.sw ?? 0.14) / 2 : 0, x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, M = g.getTransform();
      const P = [[x0 - pad, y - size * 0.74 - pad], [x0 + w + pad, y + pad]].flatMap(([a, b]) => [M.transformPoint(new DOMPoint(a, b))]), top = Math.round(Math.min(P[0].y, P[1].y)), bot = Math.round(Math.max(P[0].y, P[1].y)), right = Math.round(Math.max(P[0].x, P[1].x));
      if (top < 269 || bot > 1536 || right > 950) (window.SAFE_HITS = window.SAFE_HITS || []).push({ s, top, bot, right });
    }
    if (o.stroke) { g.lineJoin = 'round'; g.strokeStyle = o.stroke; g.lineWidth = size * (o.sw ?? 0.14); g.strokeText(s, x, y); g.shadowColor = 'rgba(0,0,0,0)'; }
    g.fillText(s, x, y);
    g.restore();
  }

  // ------------------------------------------------------------------ the paint: two tileable textures, made once from a seed
  const TX = {};
  function tile(seed, draw) { const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'); draw(q, mulberry32(seed)); return c; }
  function wrap(q, f) { for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { q.save(); q.translate(dx, dy); f(); q.restore(); } }
  function textures(g) {
    if (TX.dark) return TX;
    const streaks = (col, n, a0) => tile(n, (q, r) => {              // dry-brush streaks, a little slanted, of many lengths
      q.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const x = r() * 512, y = r() * 512, L = 30 + r() * 150, w = 0.8 + r() * 2.6, a = a0 * (0.3 + r() * 0.7), sl = -0.12 + (r() - 0.5) * 0.1;
        wrap(q, () => { q.strokeStyle = col(a); q.lineWidth = w; q.beginPath(); q.moveTo(x, y); q.lineTo(x + L, y + L * sl); q.stroke(); });
      }
      for (let i = 0; i < n * 2; i++) { const x = r() * 512, y = r() * 512, s = 0.6 + r() * 1.6, a = a0 * r(); q.fillStyle = col(a); q.fillRect(x, y, s, s); }
    });
    TX.dark = g.createPattern(streaks((a) => `rgba(24,20,60,${a.toFixed(3)})`, 420, 0.15), 'repeat');
    TX.light = g.createPattern(streaks((a) => `rgba(255,255,255,${a.toFixed(3)})`, 420, 0.26), 'repeat');
    return TX;
  }
  const TEX = { k: 1, a: 1, m: 0 };  // a shot's stroke size and strength: 1 as drawn; a close-up asks for less, for its whole length
  const brush = (k = 1, a = 1) => { TEX.k = k; TEX.a = a; TEX.m = 0; };
  // for a deep push: two stroke sizes an octave apart, cross-fading as the camera goes in, so strokes keep their size on the screen without sliding over the shape
  const brushZoom = (z, size, a = 1) => { const L = Math.log2(z / size), n = Math.floor(L); TEX.k = Math.pow(2, -n); TEX.a = a; TEX.m = L - n; };
  // light: under a tone, every colour that goes through ink, pen or tc comes out as that light would have it. No tone: as mixed. One drawing, two times of day
  let TN = null;
  const tone = (t) => { TN = t || null; };
  const mkTone = (fixed, fn) => ({ fn, map: new Map(Object.entries(fixed)) });
  function tc(col) {
    if (!TN || typeof col !== 'string') return col; let v = TN.map.get(col); if (v !== undefined) return v;
    const h = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(col), q = h ? [parseInt(h[1], 16), parseInt(h[2], 16), parseInt(h[3], 16), null] : (/rgba?\(([^)]+)\)/.exec(col) || [])[1]?.split(',').map(Number);
    if (!q) v = col; else { const c = TN.fn(q[0], q[1], q[2]).map((x) => Math.round(clamp(x / 255) * 255)); v = q[3] == null ? '#' + c.map((x) => x.toString(16).padStart(2, '0')).join('') : `rgba(${c.join(',')},${q[3]})`; }
    TN.map.set(col, v); return v;
  }
  const DK = new Map();                // how much light chalk a colour takes: all of it on a light or mid colour, less on a dark one, where it reads as scratches
  const chalkOn = (col) => { if (!DK.has(col)) { const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(col); DK.set(col, m ? lerp(0.45, 1, clamp(((0.3 * parseInt(m[1], 16) + 0.59 * parseInt(m[2], 16) + 0.11 * parseInt(m[3], 16)) / 255 - 0.16) / 0.20)) : 1); } return DK.get(col); };
  // fill the current path with a colour, then the brush texture over it (fixed to the shape's own space)
  function ink(g, col, o = {}) {
    const rule = o.rule || 'nonzero'; col = tc(col); g.fillStyle = col; g.fill(rule);
    if (o.tx === 0) return;
    const T = textures(g), sc = (o.ts ?? 1.4) * TEX.k;
    for (const [k, a] of [['dark', o.td ?? 0.8], ['light', (o.tl ?? 0.7) * chalkOn(col)]]) {
      if (!a) continue;
      for (const [q, w] of TEX.m ? [[sc, 1 - TEX.m], [sc / 2, TEX.m]] : [[sc, 1]]) { if (w < 0.02) continue; T[k].setTransform(new DOMMatrix([q, 0, 0, q, o.tox ?? 0, o.toy ?? 0])); g.save(); g.globalAlpha *= a * TEX.a * w; g.fillStyle = T[k]; g.fill(rule); g.restore(); }
    }
  }
  const pen = (g, col, w) => { g.strokeStyle = tc(col); g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; };

  // ------------------------------------------------------------------ limbs: one tapered shape along a smoothly bent centre line
  // two bones: S to target T with lengths a, b; the joint bends to the given side (+1/-1). The reach is held inside the bones.
  function joint(S, T, a, b, side) {
    let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy) || 1e-6;
    const dd = clamp(d, Math.abs(a - b) + (a + b) * 0.12, (a + b) * 0.998), ux = dx / d, uy = dy / d;
    const W = [S[0] + ux * dd, S[1] + uy * dd];
    const ang = Math.acos(clamp((a * a + dd * dd - b * b) / (2 * a * dd), -1, 1)), base = Math.atan2(uy, ux) + side * ang;
    return { E: [S[0] + Math.cos(base) * a, S[1] + Math.sin(base) * a], W };
  }
  // the centre line S -> E -> W with its corner rounded (k: how much of the shorter bone the bend takes)
  function bend(S, E, W, k = 0.55) {
    const a = Math.hypot(E[0] - S[0], E[1] - S[1]) || 1, b = Math.hypot(W[0] - E[0], W[1] - E[1]) || 1, r = Math.min(a, b) * k;
    const A = [E[0] + (S[0] - E[0]) / a * r, E[1] + (S[1] - E[1]) / a * r], B = [E[0] + (W[0] - E[0]) / b * r, E[1] + (W[1] - E[1]) / b * r];
    const P = [S, [(S[0] + A[0]) / 2, (S[1] + A[1]) / 2], A];
    for (let i = 1; i < 10; i++) { const u = i / 10, v = 1 - u; P.push([v * v * A[0] + 2 * u * v * E[0] + u * u * B[0], v * v * A[1] + 2 * u * v * E[1] + u * u * B[1]]); }
    P.push(B, [(B[0] + W[0]) / 2, (B[1] + W[1]) / 2], W);
    return P;
  }
  // the outline of a tube along points P with widths w0 (start), w1 (at the bend), w2 (end); capped round at both ends
  function tube(g, P, w0, w1, w2) {
    const n = P.length, L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const tot = L[n - 1] || 1, half = (i) => { const u = L[i] / tot; return (u < 0.5 ? lerp(w0, w1, sstep(0, 1, u * 2)) : lerp(w1, w2, sstep(0, 1, u * 2 - 1))) / 2; };
    const N = P.map((p, i) => { const q0 = P[Math.max(0, i - 1)], q1 = P[Math.min(n - 1, i + 1)], dx = q1[0] - q0[0], dy = q1[1] - q0[1], d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d]; });
    g.beginPath();
    const aS = Math.atan2(N[0][1], N[0][0]), aE = Math.atan2(N[n - 1][1], N[n - 1][0]);
    g.arc(P[0][0], P[0][1], half(0), aS, aS + Math.PI, false);                                     // round the start, from the left side to the right
    for (let i = 1; i < n; i++) g.lineTo(P[i][0] - N[i][0] * half(i), P[i][1] - N[i][1] * half(i));
    g.arc(P[n - 1][0], P[n - 1][1], half(n - 1), aE + Math.PI, aE + TAU, false);
    for (let i = n - 2; i >= 0; i--) g.lineTo(P[i][0] + N[i][0] * half(i), P[i][1] + N[i][1] * half(i));
    g.closePath();
  }
  // a whole limb: bones a, b from S toward T, drawn as one shape. Returns { E, W, an } (an = the lower bone's angle)
  function limb(g, S, T, a, b, side, w0, w1, w2, col, o = {}) {
    const { E, W } = joint(S, T, a, b, side);
    tube(g, bend(S, E, W, o.k ?? 0.55), w0, w1, w2); ink(g, col, o);
    return { E, W, an: Math.atan2(W[1] - E[1], W[0] - E[0]) };
  }

  window.D = { TAU, sstep, mj, key, jolt, R, ell, lg, rg, poly, blob, line, font, txt, fade, ink, TEX, brush, brushZoom, tone, mkTone, tc, pen, textures, joint, bend, tube, limb };
})();
