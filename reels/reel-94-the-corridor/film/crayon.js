// crayon.js — the girl's white wax crayon: our own letters, drawn stroke by stroke, with the paper's tooth showing through.
//   CRAYON.word(g, 'ROAR', x, y, {size, w, seed, prog, col, grow, spread, tilt})   y is the baseline
// Pure: the same arguments always draw the same pixels. `prog` 0..1 writes the word on; `boil` picks one of a few redraws.
(() => {
  const C = window.C, { clamp, lerp, mulberry32 } = C;

  // glyphs: width, then strokes. A stroke is a list of points in cap heights (y 0 = cap line, 1 = baseline). Curves go
  // through their points (Catmull-Rom); a point repeated is a corner.
  const c = (...p) => p;                       // a curve
  const l = (...p) => { const o = []; p.forEach((q, i) => { o.push(q); if (i && i < p.length - 1) o.push(q); }); return o; };   // corners
  const G = {
    A: [0.74, l([0.03, 1.01], [0.36, -0.02], [0.71, 1.0]), c([0.13, 0.67], [0.36, 0.63], [0.62, 0.65])],
    B: [0.66, l([0.08, 0.0], [0.09, 1.0]), c([0.07, 0.02], [0.4, 0.0], [0.53, 0.2], [0.42, 0.42], [0.1, 0.48]), c([0.1, 0.48], [0.48, 0.48], [0.62, 0.72], [0.46, 0.97], [0.08, 1.0])],
    C: [0.68, c([0.63, 0.17], [0.46, 0.0], [0.22, 0.06], [0.07, 0.36], [0.08, 0.70], [0.27, 0.97], [0.50, 0.97], [0.65, 0.81])],
    L: [0.56, l([0.09, 0.0], [0.1, 0.98], [0.54, 0.96])],
    D: [0.7, l([0.08, 0.0], [0.09, 1.0]), c([0.06, 0.01], [0.4, 0.04], [0.65, 0.3], [0.64, 0.68], [0.4, 0.95], [0.08, 1.0])],
    E: [0.6, c([0.56, 0.02], [0.3, 0.01], [0.08, 0.03]), l([0.08, 0.02], [0.09, 1.0]), c([0.09, 0.5], [0.28, 0.48], [0.47, 0.48]), c([0.08, 0.99], [0.32, 1.0], [0.58, 0.97])],
    F: [0.58, c([0.56, 0.02], [0.3, 0.01], [0.08, 0.03]), l([0.08, 0.02], [0.1, 1.02]), c([0.09, 0.5], [0.28, 0.48], [0.47, 0.49])],
    G: [0.76, c([0.66, 0.16], [0.5, 0.01], [0.26, 0.05], [0.07, 0.34], [0.08, 0.72], [0.3, 0.98], [0.56, 0.94], [0.69, 0.76]), l([0.69, 0.76], [0.69, 0.55], [0.42, 0.56])],
    H: [0.7, l([0.08, -0.01], [0.09, 1.01]), l([0.62, 0.0], [0.62, 1.0]), c([0.08, 0.5], [0.35, 0.47], [0.62, 0.49])],
    I: [0.22, l([0.11, 0.0], [0.11, 1.0])],
    K: [0.66, l([0.08, 0.0], [0.09, 1.0]), l([0.58, 0.03], [0.1, 0.58]), l([0.24, 0.43], [0.62, 1.0])],
    M: [0.88, l([0.07, 1.0], [0.1, 0.0], [0.44, 0.66], [0.77, 0.0], [0.82, 1.0])],
    N: [0.72, l([0.08, 1.0], [0.09, 0.0], [0.62, 0.98], [0.63, -0.01])],
    O: [0.8, c([0.42, 0.02], [0.18, 0.1], [0.05, 0.42], [0.12, 0.8], [0.38, 0.99], [0.65, 0.84], [0.75, 0.48], [0.62, 0.12], [0.38, 0.02])],
    R: [0.68, l([0.08, 0.01], [0.09, 1.01]), c([0.06, 0.03], [0.42, 0.0], [0.58, 0.22], [0.44, 0.48], [0.1, 0.54]), l([0.3, 0.53], [0.63, 1.0])],
    S: [0.6, c([0.53, 0.14], [0.36, 0.0], [0.13, 0.06], [0.09, 0.27], [0.28, 0.46], [0.5, 0.6], [0.52, 0.84], [0.32, 0.99], [0.05, 0.88])],
    T: [0.66, c([0.02, 0.04], [0.33, 0.02], [0.64, 0.03]), l([0.33, 0.03], [0.34, 1.01])],
    U: [0.7, c([0.07, 0.0], [0.07, 0.5], [0.13, 0.86], [0.35, 1.0], [0.57, 0.86], [0.63, 0.5], [0.63, -0.01])],
    V: [0.7, l([0.03, 0.0], [0.35, 1.02], [0.68, -0.01])],
    W: [0.96, l([0.03, 0.0], [0.24, 1.0], [0.48, 0.34], [0.71, 1.0], [0.94, -0.01])],
    Y: [0.66, l([0.03, 0.0], [0.33, 0.5], [0.33, 0.5]), l([0.64, -0.01], [0.33, 0.5], [0.31, 1.01])],
    Z: [0.62, l([0.05, 0.03], [0.56, 0.02], [0.05, 0.98], [0.6, 0.97])],
    // lower case, for the smallest things anyone says
    a: [0.58, c([0.47, 0.5], [0.3, 0.42], [0.1, 0.58], [0.1, 0.85], [0.28, 0.99], [0.46, 0.82]), l([0.48, 0.47], [0.49, 0.99])],
    c: [0.52, c([0.46, 0.55], [0.32, 0.42], [0.14, 0.50], [0.07, 0.72], [0.14, 0.94], [0.31, 1.0], [0.47, 0.89])],
    e: [0.56, c([0.08, 0.73], [0.45, 0.69], [0.44, 0.5], [0.26, 0.42], [0.08, 0.6], [0.09, 0.86], [0.28, 1.0], [0.48, 0.9])],
    f: [0.40, c([0.38, 0.10], [0.27, 0.02], [0.17, 0.14], [0.16, 0.50], [0.16, 1.0]), c([0.02, 0.46], [0.16, 0.44], [0.33, 0.44])],
    k: [0.52, l([0.08, 0.02], [0.09, 1.0]), l([0.42, 0.45], [0.1, 0.72]), l([0.21, 0.64], [0.46, 1.0])],
    o: [0.56, c([0.28, 0.43], [0.1, 0.55], [0.08, 0.82], [0.27, 0.99], [0.46, 0.84], [0.46, 0.56], [0.26, 0.43])],
    r: [0.42, l([0.09, 0.45], [0.1, 1.0]), c([0.1, 0.66], [0.2, 0.48], [0.39, 0.47])],
    t: [0.44, l([0.2, 0.12], [0.2, 0.86], [0.36, 0.98]), c([0.03, 0.44], [0.2, 0.43], [0.38, 0.42])],
    w: [0.74, l([0.05, 0.46], [0.2, 0.99], [0.36, 0.6], [0.52, 0.99], [0.69, 0.45])],
    ' ': [0.36],
  };

  // a stroke's control points → a dense polyline (corners kept: a repeated point has a zero tangent)
  function dense(P, step) {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p1 = P[i], p2 = P[i + 1], d = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      if (d < 1e-6) continue;
      const p0 = P[Math.max(0, i - 1)], p3 = P[Math.min(P.length - 1, i + 2)];
      const n = Math.max(2, Math.ceil(d / step));
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3)));
      }
    }
    out.push(P[P.length - 1]);
    return out;
  }

  // the wax's grain: where the paper's valleys stay bare
  let TOOTH = null;
  function tooth() {
    if (TOOTH) return TOOTH;
    const n = 512, a = PAPER.noiseTile(n, 41, [150, 256]), b = PAPER.noiseTile(n, 43, [7, 22]);
    const cv = PAPER.mk(n, n), g = cv.getContext('2d'), id = g.createImageData(n, n);
    for (let i = 0; i < n * n; i++) { const v = 0.72 * a[i] + 0.28 * b[i]; id.data[i * 4 + 3] = clamp((0.455 - v) / 0.07) * 255; }
    g.putImageData(id, 0, 0);
    return (TOOTH = cv);
  }
  let TMP = null;
  const tmp = () => (TMP ??= PAPER.mk().getContext('2d', { willReadFrequently: false }));

  const advance = (ch, tr) => (G[ch] ? G[ch][0] : 0.4) + tr;
  function measure(s, size, o = {}) { let x = 0; for (const ch of s) x += advance(ch, o.track ?? 0.13); return (x - (o.track ?? 0.13)) * size; }

  /** Write a word. o: size (cap height px), w (stroke px), seed, prog, col, align 0|0.5|1, track, tilt (deg),
   *  jig (roughness, em), bare 0..1 (how much paper shows), sizeOf(i, n) → per-letter scale, dyOf(i, n) → per-letter lift (em) */
  function word(g, s, x, y, o = {}) {
    const size = o.size ?? 120, w = o.w ?? size * 0.12, seed = (o.seed ?? 1) + (o.boil ?? 0) * 977, prog = o.prog ?? 1;
    if (prog <= 0) return;
    const jig = o.jig ?? 0.018, tr = o.track ?? 0.13, n = s.length, t = tmp(), cv = t.canvas;
    t.reset ? t.reset() : t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, cv.width, cv.height);
    let tot = 0; for (let i = 0; i < n; i++) tot += advance(s[i], tr) * (o.sizeOf ? o.sizeOf(i, n) : 1);
    tot -= tr; let cx = -(o.align ?? 0) * tot * size;
    // every stroke of the word in order, so prog writes it on as a hand would
    const strokes = [];
    for (let i = 0; i < n; i++) {
      const k = o.sizeOf ? o.sizeOf(i, n) : 1, gl = G[s[i]], r = mulberry32(seed * 31 + i * 101);
      const rot = (r() - 0.5) * 0.09, dy = (r() - 0.5) * 0.05 + (o.dyOf ? o.dyOf(i, n) : 0);
      if (gl) for (let q = 1; q < gl.length; q++) {
        for (let ps = 0; ps < (o.passes ?? 1); ps++) {
        const P = gl[q].map(([a, b], j, all) => {
          const same = j && all[j - 1][0] === a && all[j - 1][1] === b;     // a corner's twin moves with it
          if (!same) { all._j = [(r() - 0.5) * 2 * jig * 2.2, (r() - 0.5) * 2 * jig * 2.2]; }
          const X = (a + all._j[0] - gl[0] / 2), Y = (b + all._j[1] - 0.5);
          return [cx + (gl[0] / 2 + X * Math.cos(rot) - Y * Math.sin(rot)) * size * k, (0.5 + X * Math.sin(rot) + Y * Math.cos(rot) - 1) * size * k + dy * size];
        });
        strokes.push(dense(P, 5));
        }
      }
      cx += advance(s[i], tr) * size * k;
    }
    const all = strokes.reduce((a, p) => a + p.length, 0); let left = Math.ceil(all * clamp(prog));
    t.translate(x, y); t.rotate((o.tilt ?? 0) * Math.PI / 180);
    t.lineCap = 'round'; t.lineJoin = 'round'; t.strokeStyle = o.col ?? '#fff';
    const r = mulberry32(seed * 7 + 5);
    for (const p of strokes) {
      if (left <= 1) break;
      const m = Math.min(p.length, left); left -= p.length; if (m < 2) continue;
      const ph = r() * 9, press = 0.86 + 0.22 * r(), nb = 11, N = [];
      for (let i = 0; i < m; i++) { const u = p[Math.min(p.length - 1, i + 1)], v = p[Math.max(0, i - 1)], dx = u[0] - v[0], dy = u[1] - v[1], L = Math.hypot(dx, dy) || 1; N.push([-dy / L, dx / L]); }
      for (let b = 0; b < nb; b++) {
        const o = (b / (nb - 1) - 0.5), edge = Math.abs(o) * 2, a = r() * 40, skip = 0.10 + 0.52 * edge * edge, off = o * w * 0.94 * press;
        t.lineWidth = w * (0.135 + 0.05 * r()); t.globalAlpha = 1 - 0.30 * edge; let on = false; t.beginPath();
        for (let i = 0; i < m; i++) {                      // where this bristle touches the paper
          const n1 = Math.sin(i * 0.33 + a) * 0.5 + Math.sin(i * 0.119 + a * 1.7) * 0.35 + Math.sin(i * 0.77 + a * 0.6) * 0.28, touch = n1 * 0.5 + 0.5 > skip;
          const taper = Math.min(1, (i + 1.6) / 3, (p.length - i + 0.6) / 3), wob = off * (0.55 + 0.45 * taper) + Math.sin(i * 0.23 + ph) * w * 0.05;
          const X = p[i][0] + N[i][0] * wob, Y = p[i][1] + N[i][1] * wob;
          if (touch) { on ? t.lineTo(X, Y) : t.moveTo(X, Y); on = true; } else on = false;
        }
        t.stroke();
      }
    }
    // the paper shows through
    t.setTransform(1, 0, 0, 1, 0, 0); t.globalAlpha = o.bare ?? 0.62; t.globalCompositeOperation = 'destination-out';
    t.fillStyle = t.createPattern(tooth(), 'repeat'); t.translate((seed * 37) % 512, (seed * 91) % 512); t.fillRect(-512, -512, cv.width + 1024, cv.height + 1024);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= o.alpha ?? 1; if (o.halo) { g.filter = `drop-shadow(0 0 ${o.halo}px rgba(0,0,0,0.9)) drop-shadow(0 0 ${o.halo * 0.5}px rgba(0,0,0,0.8))`; } g.drawImage(cv, 0, 0); g.restore();
  }

  window.CRAYON = { word, measure, G, dense, tooth };
})();
