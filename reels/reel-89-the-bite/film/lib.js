// film/lib.js: math, eases, keyed values, two-bone IK, hands and text for reel 89. Every function is pure (no state kept
// between frames): any frame can be painted in any order.
(() => {
  const W = 1080, H = 1920;
  const SAFE = { top: 269, right: 950, bot: 1536 };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const span = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
  const TAU = Math.PI * 2, DEG = Math.PI / 180;

  // eases: io = in-out cubic; out/in; sine; anti = a small anticipation and overshoot (in-out back, ~3 %)
  const E = {
    lin: (x) => clamp(x),
    io: (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
    out: (x) => 1 - Math.pow(1 - clamp(x), 3),
    in: (x) => Math.pow(clamp(x), 3),
    sine: (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x)),
    anti: (x) => {
      x = clamp(x); const c = 0.9 * 1.525;
      return x < 0.5 ? (Math.pow(2 * x, 2) * ((c + 1) * 2 * x - c)) / 2 : (Math.pow(2 * x - 2, 2) * ((c + 1) * (x * 2 - 2) + c) + 2) / 2;
    },
    // lands with a small overshoot and settles (a damped spring, 2.8 % over at its peak)
    land: (x) => { x = clamp(x); return x >= 1 ? 1 : 1 - Math.exp(-8 * x) * Math.cos(7 * x); },
  };

  // keyed value: keys = [[t, v, ease?], ...] (v a number, an array or an object of numbers); the ease on a key shapes the
  // segment that ARRIVES at it. Before the first key: its value; after the last: the last.
  function mixv(a, b, k) {
    if (typeof a === 'number') return lerp(a, b, k);
    if (Array.isArray(a)) return a.map((x, i) => mixv(x, b[i], k));
    const o = {}; for (const key of Object.keys(a)) o[key] = key in b ? mixv(a[key], b[key], k) : a[key]; return o;
  }
  function key(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i];
      if (t < t1) { const [t0, v0] = keys[i - 1]; return mixv(v0, v1, (e || E.io)(span(t, t0, t1))); }
    }
    return keys[keys.length - 1][1];
  }

  // seeded random (mulberry32) and smooth 1D noise
  function rng(seed) {
    let a = seed | 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function noise(seed) {
    const r = rng(seed), v = Array.from({ length: 256 }, () => r() * 2 - 1);
    return (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(v[i & 255], v[(i + 1) & 255], u); };
  }

  // ------------------------------------------------------------------ geometry
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k];
  const len = (p) => Math.hypot(p[0], p[1]);
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  const polar = (p, a, r) => [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r];
  const mixp = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];

  // two-bone IK: root, target, lengths a (upper) and b (lower), bend = +1 / -1 (which side the middle joint goes).
  // The limb never stretches: a target out of reach is met at full reach along its direction, and a target too close
  // is pushed out to the nearest the joints can fold to (a real joint limit).
  function ik(root, target, a, b, bend) {
    const d0 = dist(root, target), th = ang(root, target);
    const d = clamp(d0, Math.abs(a - b) + 1e-3, a + b - 1e-3);
    const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const mid = polar(root, th + bend * al, a);
    const end = polar(root, th, d);
    return { mid, end, reach: d0 / (a + b) };
  }

  // ------------------------------------------------------------------ drawing helpers
  function rrect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, TAU); }
  function ellipse(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); }
  // a limb as one smooth stroke through its joints (no seam at the elbow): widths taper from w0 to w1
  function limb(g, pts, w0, w1, col) {
    g.save(); g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
    const n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      g.lineWidth = lerp(w0, w1, (i + 0.5) / (n - 1));
      g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke();
    }
    g.restore();
  }
  // a tapered tube along a polyline (filled outline: offsets on both sides), for limbs seen large
  function tube(g, pts, widths, col, o = null) {
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)];
      const a = Math.atan2(q[1] - o[1], q[0] - o[0]) + Math.PI / 2, w = widths[i] / 2;
      L.push(polar(p, a, w)); R.push(polar(p, a + Math.PI, w));
    }
    g.beginPath(); g.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < L.length; i++) g.lineTo(L[i][0], L[i][1]);
    const e = pts[pts.length - 1], ea = ang(pts[pts.length - 2], e);
    g.arc(e[0], e[1], widths[widths.length - 1] / 2, ea - Math.PI / 2, ea + Math.PI / 2);
    for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    const s = pts[0], sa = ang(pts[1], s);
    g.arc(s[0], s[1], widths[0] / 2, sa - Math.PI / 2, sa + Math.PI / 2);
    g.closePath(); g.fillStyle = col; g.fill();
    if (o && o.line) { g.strokeStyle = o.line; g.lineWidth = o.lw || 3; g.lineJoin = 'round'; g.stroke(); }
  }
  // a smooth closed blob through points (Catmull-Rom → Bézier)
  function blob(g, pts) {
    const n = pts.length; g.beginPath();
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      if (i === 0) g.moveTo(p1[0], p1[1]);
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    g.closePath();
  }
  // an open smooth curve through points
  function curve(g, pts) {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)];
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
  }

  // ------------------------------------------------------------------ hands
  // One cartoon hand, a few fixed poses, drawn whole (fingers never morph). Local frame: the wrist at (0,0), the hand
  // pointing along +x, the thumb on the side of `side` (+1: thumb toward +y). s = the hand's length in px.
  // poses: 'open' (flat, fingers together), 'reach' (open, fingers slightly spread), 'grip' (closed round something),
  // 'fist', 'pinch' (thumb and index meeting), 'phone' (holding a phone upright: drawn by phoneHand), 'hold' (lifting).
  function hand(g, wrist, angle, s, pose, skin, shade, side = 1) {
    g.save(); g.translate(wrist[0], wrist[1]); g.rotate(angle); g.scale(s / 100, side * s / 100);
    g.fillStyle = skin; g.strokeStyle = shade; g.lineWidth = 2.2; g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = 3.2;
    const finger = (x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); rrect(g, -w / 2, -w / 2, l + w / 2, w, w / 2); g.fill(); g.stroke(); g.restore(); };
    if (pose === 'open' || pose === 'reach') {
      const sp = pose === 'reach' ? 0.09 : 0.03;
      // fingers (back to front), then the palm, then the thumb
      [[-14, -sp * 1.5], [-5, -sp * 0.5], [4, sp * 0.5], [13, sp * 1.5]].forEach(([y, a], i) => finger(44, y, a, [30, 36, 34, 27][i], 11.5));
      rrect(g, 0, -20, 52, 40, 16); g.fill(); g.stroke();
      finger(14, 16, 0.85, 30, 13);
    } else if (pose === 'grip' || pose === 'fist') {
      rrect(g, 0, -20, 54, 40, 16); g.fill(); g.stroke();
      // curled fingers: four rounded knuckle pads in a row across the front of the fist
      for (let i = 0; i < 4; i++) { rrect(g, 40, -20 + i * 10.4, 26, 11, 5.5); g.fill(); g.stroke(); }
      finger(18, 14, pose === 'grip' ? 0.35 : 0.15, 30, 13); // thumb along the side / over the fingers
    } else if (pose === 'pinch') {
      [[-10, 0.25], [-1, 0.32], [8, 0.4]].forEach(([y, a], i) => finger(40, y, a, [22, 24, 20][i], 11)); // three curled back
      rrect(g, 0, -20, 50, 40, 16); g.fill(); g.stroke();
      finger(44, -16, -0.18, 30, 11.5);            // the index, reaching
      finger(16, 15, 0.35, 40, 13);                 // the thumb, meeting it
      circle(g, 76, -12, 3.2); g.fillStyle = shade; g.fill();
    } else if (pose === 'hold') {                   // fingers curled under something held from below
      rrect(g, 0, -20, 52, 40, 16); g.fill(); g.stroke();
      [[-15, 0.55], [-5, 0.6], [5, 0.65], [14, 0.7]].forEach(([y, a]) => finger(42, y, a, 24, 11));
      finger(14, -18, -0.6, 28, 13);
    } else if (pose === 'wrap') {                   // fingers wrapped over something round (a forearm): the back of the hand and four fingertips
      rrect(g, 0, -21, 50, 42, 17); g.fill(); g.stroke();
      [[-16, 1.5], [-6, 1.55], [4, 1.6], [13, 1.65]].forEach(([y, a]) => finger(46, y + 4, a, 20, 11.5));
      finger(10, -19, -0.25, 34, 13);              // the thumb along the far side
    }
    g.restore();
  }

  // ------------------------------------------------------------------ text (overlays) and the safe-zone sweep
  // txt() draws one overlay line in SCREEN space and, when the sweep is on (tools/safe_scan.mjs), records any line that
  // crosses the safe zones (top 269, right 950, bottom 1536), measured through the transform it was drawn under.
  window.SAFE_HITS = window.SAFE_HITS || [];
  function font(g, size, weight = 700, stretch = 'condensed') {
    g.font = `${weight} ${size}px Bahn`; g.fontStretch = stretch; g.textBaseline = 'alphabetic';
  }
  function measure(g, s, size, weight = 700, stretch = 'condensed', track = 0) {
    g.save(); font(g, size, weight, stretch); const w = g.measureText(s).width + track * size * Math.max(0, s.length - 1); g.restore(); return w;
  }
  function record(g, s, x0, y0, x1, y1) {
    if (!window.SAFE_ON) return;
    const m = g.getTransform();
    const pts = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
    const top = Math.min(...pts.map((p) => p[1])), bot = Math.max(...pts.map((p) => p[1])), right = Math.max(...pts.map((p) => p[0]));
    if (top < SAFE.top - 0.5 || bot > SAFE.bot + 0.5 || right > SAFE.right + 0.5)
      window.SAFE_HITS.push({ s, top: Math.round(top), bot: Math.round(bot), right: Math.round(right) });
  }
  // o: { size, weight, stretch, color, align ('left'|'center'|'right'), stroke, sw (stroke width), alpha, shadow, track }
  function txt(g, s, x, y, o = {}) {
    const size = o.size || 60;
    g.save();
    font(g, size, o.weight || 700, o.stretch || 'condensed');
    if (o.track) g.letterSpacing = `${o.track * size}px`;
    const w = g.measureText(s).width;
    const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    g.globalAlpha *= o.alpha ?? 1;
    if (o.shadow) { g.shadowColor = o.shadow; g.shadowBlur = size * 0.18; g.shadowOffsetY = size * 0.05; }
    if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.sw || size * 0.16; g.strokeStyle = o.stroke; g.strokeText(s, x0, y); g.shadowColor = 'transparent'; }
    g.fillStyle = o.color || '#fff'; g.fillText(s, x0, y);
    if (!o.scenery) record(g, s, x0 - (o.stroke ? (o.sw || size * 0.16) / 2 : 0), y - size * 0.74, x0 + w + (o.stroke ? (o.sw || size * 0.16) / 2 : 0), y + size * 0.2);
    g.restore();
    return w;
  }
  // a box drawn as an overlay (a chip, a bubble, a tag): recorded like text
  function boxRec(g, label, x, y, w, h) { record(g, label, x, y, x + w, y + h); }

  window.L = { W, H, SAFE, clamp, lerp, span, TAU, DEG, E, key, mixv, rng, noise, add, sub, mul, len, dist, ang, polar, mixp, ik,
    rrect, circle, ellipse, limb, tube, blob, curve, hand, font, measure, txt, boxRec, record };
})();
