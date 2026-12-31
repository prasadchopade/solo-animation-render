// The night print: the wood's grain, the hand-wiped fades of colour, the paper, and the cut letters. All seeded: the block is
// carved once, when the film loads, and never changes.
(() => {
  const { rnd, clamp, lerp } = CUT;
  const PRINT = (window.PRINT = {});

  // smooth seeded 2D noise, 0–1
  PRINT.noise = (seed) => {
    const r = rnd(seed), P = new Float32Array(65536); for (let i = 0; i < P.length; i++) P[i] = r();
    return (x, y) => {
      const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
      const at = (p, q) => P[((p & 255) + (q & 255) * 256) & 65535];
      return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v);
    };
  };
  const hex = (PRINT.hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  PRINT.mixHex = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };

  /**
   * a wiped block of colour w × h: stops [[y 0–1, '#hex'], …] fading by hand into each other, with the grain of the wood in it.
   * o.grain: how strongly the grain shows (0–1); o.seed; o.scale: the grain's spacing in px
   */
  PRINT.block = (w, h, stops, o = {}) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    const N = PRINT.noise(o.seed || 11), M = PRINT.noise((o.seed || 11) + 5), S = stops.map(([y, col]) => [y, hex(col)]), G = o.grain ?? 0.5, sp = o.scale || 11;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const warp = N(x / 520, y / 95) * 5.2 + N(x / 170 + 40, y / 38) * 1.1;          // the rings of the tree, seen along the plank
        const v = y / sp + warp, f = v - Math.floor(v), broken = M(x / 260, y / 9);
        let line = Math.max(0, 1 - Math.abs(f - 0.5) * 5.2); line *= line * (3 - 2 * line); line *= clamp((broken - 0.28) * 2.2);
        const mott = (M(x / 46 + 9, y / 30) - 0.5) * 0.055 + (N(x / 3.1, y / 1.7) - 0.5) * 0.035;  // the baren's rubbing, the paper's tooth
        const u = clamp(y / h + (N(x / 330, y / 160 + 70) - 0.5) * (o.wipe ?? 0.05));   // no fade wiped by hand is quite level
        let i = 0; while (i < S.length - 2 && u > S[i + 1][0]) i++;
        const k = clamp((u - S[i][0]) / (S[i + 1][0] - S[i][0])), e = k * k * (3 - 2 * k) * 0.35 + k * 0.65, A = S[i][1], B = S[i + 1][1], q = (y * w + x) * 4;
        const lift = 1 + mott + line * 0.30 * G, add = line * 13 * G;
        d[q] = A[0] + (B[0] - A[0]) * e; d[q + 1] = A[1] + (B[1] - A[1]) * e; d[q + 2] = A[2] + (B[2] - A[2]) * e;
        d[q] = d[q] * lift + add * 0.7; d[q + 1] = d[q + 1] * lift + add * 0.9; d[q + 2] = d[q + 2] * lift + add; d[q + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    return c;
  };

  // ------------------------------------------------------------------ the letters, cut with a knife
  // each letter: its width, then its strokes, each one run of centre-line points on a 100-high body ([x, y] smooth, [x, y, 1] a
  // corner). The blade is held flat, so uprights come out heavy and bars lighter, and no two E's are quite the same.
  const c = 1;
  const ABC = {
    A: [60, [[11, 100, c], [30, 1, c]], [[49, 100, c], [30, 1, c]], [[17, 69, c], [43, 69, c]]],
    C: [54, [[45, 27, c], [42, 13], [29, 9], [15, 14], [11.5, 30], [11.5, 70], [15, 86], [29, 91], [42, 87], [45, 73, c]]],
    D: [55, [[11.5, 0, c], [11.5, 100, c]], [[8, 9.2, c], [24, 9.2], [39, 14], [43.5, 32], [43.5, 68], [39, 86], [24, 90.8], [8, 90.8, c]]],
    E: [46, [[11.5, 0, c], [11.5, 100, c]], [[8, 9.2, c], [43, 9.2, c]], [[8, 49, c], [39, 49, c]], [[8, 90.8, c], [44, 90.8, c]]],
    F: [44, [[11.5, 0, c], [11.5, 100, c]], [[8, 9.2, c], [42, 9.2, c]], [[8, 50, c], [38, 50, c]]],
    G: [55, [[46, 27, c], [42, 13], [29, 9], [15, 14], [11.5, 30], [11.5, 70], [15, 86], [28, 91], [40, 87], [44, 74], [44, 54, c]], [[29, 57, c], [52, 57, c]]],
    H: [57, [[11.5, 0, c], [11.5, 100, c]], [[45.5, 0, c], [45.5, 100, c]], [[8, 49, c], [49, 49, c]]],
    I: [23, [[11.5, 0, c], [11.5, 100, c]]],
    K: [57, [[11.5, 0, c], [11.5, 100, c]], [[13, 62, c], [45, 0, c]], [[25, 42, c], [47, 100, c]]],
    L: [43, [[11.5, 0, c], [11.5, 100, c]], [[8, 90.8, c], [42, 90.8, c]]],
    M: [72, [[11.5, 0, c], [11.5, 100, c]], [[60.5, 0, c], [60.5, 100, c]], [[13, 2, c], [36, 72, c]], [[59, 2, c], [36, 72, c]]],
    N: [59, [[11.5, 0, c], [11.5, 100, c]], [[47.5, 0, c], [47.5, 100, c]], [[13, 2, c], [46, 98, c]]],
    O: [57, 'o', [[28.5, 9], [15, 14], [11.5, 32], [11.5, 68], [15, 86], [28.5, 91], [42, 86], [45.5, 68], [45.5, 32], [42, 14]]],
    P: [53, [[11.5, 0, c], [11.5, 100, c]], [[8, 9.2, c], [25, 9.2], [38, 13], [42, 30], [38, 48], [25, 52.5], [8, 52.5, c]]],
    R: [56, [[11.5, 0, c], [11.5, 100, c]], [[8, 9.2, c], [25, 9.2], [38, 13], [42, 29], [38, 46], [25, 50.5], [8, 50.5, c]], [[27, 52, c], [45, 100, c]]],
    S: [52, [[43, 25, c], [39, 12], [26, 8.6], [13, 13], [11, 28], [18, 41], [32, 53], [41, 67], [38, 85], [26, 91.2], [12, 87], [8, 72, c]]],
    T: [49, [[2, 9.2, c], [47, 9.2, c]], [[24.5, 4, c], [24.5, 100, c]]],
    U: [56, [[11.5, 0, c], [11.5, 68], [15, 86], [28, 91], [41, 86], [44.5, 68], [44.5, 0, c]]],
    V: [57, [[11, 0, c], [28.5, 99, c]], [[46, 0, c], [28.5, 99, c]]],
    W: [80, [[11, 0, c], [24, 99, c]], [[40, 14, c], [24, 99, c]], [[40, 14, c], [56, 99, c]], [[69, 0, c], [56, 99, c]]],
    Y: [55, [[10, 0, c], [27.5, 56, c]], [[45, 0, c], [27.5, 56, c]], [[27.5, 50, c], [27.5, 100, c]]],
    '.': [25, [[12.5, 77, c], [12.5, 100, c]]],
    "'": [21, [[10.5, 0, c], [9.5, 29, c]]],
    ' ': [25],
  };
  const TRACK = 8, UP = 20.5, BAR = 15.6;
  PRINT.width = (s, size) => { let w = 0; for (const ch of s) w += (ABC[ch] || ABC[' '])[0] + TRACK; return (w - TRACK) * size / 100; };
  /** one line of cut letters. (x, y) is the left end of the baseline; size is the cap height. o.squeeze narrows it */
  PRINT.letters = (g, s, x, y, size, col, o = {}) => {
    const r = rnd(o.seed || 101), k = size / 100, sq = o.squeeze || 1, fat = o.fat || 0;
    g.save(); g.translate(x, y - size); g.scale(k * sq, k); g.fillStyle = col;
    let cx = 0;
    [...s].forEach((ch) => {
      const L = ABC[ch] || ABC[' '], ring = L[1] === 'o', dy = (r() - 0.5) * 1.5, lean = (r() - 0.5) * 0.012, sx = r() * 50, wob = PRINT.noise(7);
      const cutAt = (px, py, side) => (wob(px / 17 + sx + side * 9, py / 19 + sx) - 0.5) * 1.5;       // the knife wanders
      g.save(); g.translate(cx, dy); g.transform(1, 0, lean, 1, 0, 0);
      for (const st of L.slice(ring ? 2 : 1)) {
        const S = CUT.sample(st, ring, 3.4), n = S.length, A = [], B = [];
        for (let i = 0; i < n; i++) {
          const a = S[ring ? (i - 1 + n) % n : Math.max(0, i - 1)], b = S[ring ? (i + 1) % n : Math.min(n - 1, i + 1)], dx = b[0] - a[0], dyy = b[1] - a[1], l = Math.hypot(dx, dyy) || 1;
          const w = (BAR * Math.abs(dx / l) + UP * Math.abs(dyy / l)) / 2 / Math.max(1, Math.hypot(dx / l, dyy / l) * 0.995 + Math.abs(dx * dyy) / (l * l) * 0.36) + fat;
          const nx = -dyy / l, ny = dx / l, e = !ring && (i === 0 ? -fat : i === n - 1 ? fat : 0), px = S[i][0] + dx / l * e, py = S[i][1] + dyy / l * e;
          const wa = w + cutAt(px, py, 1), wb = w + cutAt(px, py, 2);
          A.push([px + nx * wa, py + ny * wa]); B.push([px - nx * wb, py - ny * wb]);
        }
        g.beginPath(); A.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
        if (ring) { g.closePath(); B.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill('evenodd'); }
        else { for (let i = n - 1; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); g.fill(); }
      }
      g.restore();
      cx += L[0] + TRACK;
    });
    g.restore();
  };
  /** centred lines (on o.cx, 540 if not given); each is fitted to o.fit[i] px if given */
  PRINT.words = (g, lines, o) => {
    lines.forEach((s, i) => {
      const w = PRINT.width(s, o.size), sq = o.fit && o.fit[i] ? o.fit[i] / w : 1;
      PRINT.letters(g, s, (o.cx ?? 540) - w * sq / 2, o.y + i * o.lead, o.size, o.col, { seed: (o.seed || 101) + i * 17, squeeze: sq, fat: o.fat });
    });
  };
})();
