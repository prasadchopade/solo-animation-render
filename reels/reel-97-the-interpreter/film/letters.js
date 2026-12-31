// letters.js: our own sewn capitals. Each letter is a few strokes on a 100-unit cap height; satin stitches run across them, a little wider at the
// ends. A word can be sewn in stitch by stitch (0..1) and pulled out again, leaving its needle holes.
(() => {
  const S = window.ST, { rng, hash, lerp, clamp } = S, T = 16.5;
  // tall poster capitals with straight sides. c = a smooth curve, o = closed; w = its own thickness
  const c = (...p) => ({ p, c: 1 }), l = (...p) => ({ p }), o = (...p) => ({ p, c: 1, o: 1 }), th = (k, s) => ({ ...s, w: k });
  const O = (x0, x1) => o([x0, 32], [x0, 68], [x0 + 4, 83], [(x0 + x1) / 2, 91], [x1 - 4, 83], [x1, 68], [x1, 32], [x1 - 4, 17], [(x0 + x1) / 2, 9], [x0 + 4, 17]);
  const G = {
    A: [56, l([6, 100], [26, 1]), l([30, 1], [50, 100]), th(15, l([15, 69], [41, 69]))],
    B: [53, l([9, 0], [9, 100]), c([9, 9], [27, 9], [38, 15], [41, 28], [38, 41], [27, 47], [9, 47]), c([9, 48], [28, 48], [40, 54], [44, 69], [40, 85], [28, 91], [9, 91])],
    C: [51, c([42, 32], [39, 17], [26, 9], [13, 17], [9, 32], [9, 68], [13, 83], [26, 91], [39, 83], [42, 68])],
    D: [53, l([9, 0], [9, 100]), c([9, 9], [26, 9], [40, 17], [44, 34], [44, 66], [40, 83], [26, 91], [9, 91])],
    E: [45, l([9, 0], [9, 100]), l([9, 9], [43, 9]), th(16, l([9, 49], [38, 49])), l([9, 91], [43, 91])],
    F: [43, l([9, 0], [9, 100]), l([9, 9], [42, 9]), th(16, l([9, 50], [37, 50]))],
    G: [53, c([44, 30], [40, 16], [27, 9], [14, 17], [9, 32], [9, 68], [14, 83], [27, 91], [40, 84], [44, 70], [44, 54]), th(16, l([28, 54], [50, 54]))],
    H: [54, l([9, 0], [9, 100]), l([45, 0], [45, 100]), th(16, l([9, 49], [45, 49]))],
    I: [18, l([9, 0], [9, 100])],
    J: [44, c([35, 0], [35, 68], [31, 84], [20, 91], [9, 84], [6, 70])],
    K: [54, l([9, 0], [9, 100]), l([45, 0], [17, 55]), l([24, 43], [48, 100])],
    L: [43, l([9, 0], [9, 100]), l([9, 91], [42, 91])],
    M: [70, l([8.5, 100], [8.5, 0]), th(15, l([12, 1], [33.5, 64])), th(15, l([36.5, 64], [58, 1])), l([61.5, 0], [61.5, 100])],
    N: [54, l([8.5, 100], [8.5, 0]), th(15, l([12, 2], [42, 98])), l([45.5, 100], [45.5, 0])],
    O: [53, O(9, 44)],
    P: [51, l([9, 0], [9, 100]), c([9, 9], [27, 9], [39, 16], [42, 31], [39, 46], [27, 53], [9, 53])],
    Q: [53, O(9, 44), l([30, 74], [47, 104])],
    R: [54, l([9, 0], [9, 100]), c([9, 9], [27, 9], [39, 16], [42, 29], [39, 43], [27, 50], [9, 50]), l([28, 50], [46, 100])],
    S: [51, c([42, 31], [39, 16], [26, 9], [12, 16], [9, 29], [14, 42], [26, 50], [38, 58], [43, 71], [39, 84], [26, 91], [12, 84], [8, 69])],
    T: [50, l([0, 9], [50, 9]), l([25, 9], [25, 100])],
    U: [53, c([9, 0], [9, 68], [14, 84], [26.5, 91], [39, 84], [44, 68], [44, 0])],
    V: [54, l([6, 0], [25, 99]), l([29, 99], [48, 0])],
    W: [78, l([7, 0], [20, 99]), th(14.5, l([24, 99], [37.5, 14])), th(14.5, l([40.5, 14], [54, 99])), l([58, 99], [71, 0])],
    X: [54, l([6, 0], [48, 100]), l([48, 0], [6, 100])],
    Y: [54, l([6, 0], [26, 56]), l([48, 0], [28, 56]), l([27, 52], [27, 100])],
    Z: [48, l([3, 9], [45, 9]), l([40, 10], [8, 90]), l([3, 91], [46, 91])],
    0: [53, O(9, 44)],
    4: [54, l([39, 100], [39, 0]), l([35, 2], [7, 66]), th(16, l([3, 70], [53, 70]))],
    "'": [15, th(14, l([7.5, 0], [6, 28]))],
    ',': [18, th(14, l([10, 84], [4, 116]))],
    '.': [19, { dot: [9.5, 91, 9.5] }],
    '?': [49, c([7, 28], [11, 14], [25, 9], [38, 16], [41, 30], [36, 45], [26, 56], [25, 70]), { dot: [25, 91, 9.5] }],
    '!': [18, l([9, 0], [9, 68]), { dot: [9, 91, 9.5] }],
  };
  const TRACK = 11, SPACE = 28;
  const kern = { AT: -7, TA: -7, AV: -6, VA: -6, LT: -7, LY: -8, TO: -2, OT: -2, YO: -4, FA: -5, AY: -6, WA: -4, AW: -4, "L'": -5, RT: -2, LO: -1 };
  const width = (s) => { let x = 0; for (let i = 0; i < s.length; i++) { const ch = s[i]; x += ch === ' ' ? SPACE - TRACK : G[ch][0]; if (i < s.length - 1) x += TRACK + (kern[ch + s[i + 1]] || 0); } return x; };

  // a row of text → its letters, placed: x y = the row's left (or centre) and its cap line
  function row(text, x, y, cap, o = {}) {
    const k = cap / 100, W = width(text) * k; let cx = o.center ? x - W / 2 : x; const L = [];
    for (let i = 0; i < text.length; i++) {
      const ch = text[i]; if (ch === ' ') { cx += SPACE * k; continue; }
      L.push({ ch, x: cx, y, k }); cx += (G[ch][0] + TRACK + (kern[ch + text[i + 1]] || 0)) * k;
    }
    return { text, L, x0: o.center ? x - W / 2 : x, x1: (o.center ? x - W / 2 : x) + W, y, cap };
  }
  const STYLE = {                                                          // c body, e the dark edge it stands on, w yarn
    scarlet: { c: '#d2301c', e: '#5c1414', ed: 4, sheen: 0.26 },
    flame: { c: '#f2563a', e: '#1a1020', ed: 6, sheen: 0.22 },
    woad: { c: '#2c6088', e: '#142a44', ed: 4, sheen: 0.28 },
    gold: { c: '#e29a10', e: '#3c1f0b', ed: 10, sheen: 0.55 },
    glint: { c: '#ffdc5e', e: '#b97708', ed: 4, sheen: 0.7 },
    ink: { c: '#33253a', e: '#1c1322', ed: 2, sheen: 0.24 },
    cream: { c: '#f3e9d2', e: '#0e1830', ed: 6, sheen: 0.1 },
    sky: { c: '#8fc3de', e: '#0e1830', ed: 6, sheen: 0.2 },
  };
  // the stitches of one letter, in sewing order: [{ a: edge stitch, b: body stitch }]
  const CACHE = new Map();
  function stitches(ch, k, st, o = {}) {
    const id = `${ch}|${k.toFixed(4)}|${st}`; if (CACHE.has(id)) return CACHE.get(id);
    const Y = STYLE[st], w = o.w || clamp(cap2w(k * 100), 3.4, 7.5), out = [];
    G[ch].slice(1).forEach((s, i) => {
      if (s.dot) { out.push({ dot: s.dot.map((v) => v * k) }); return; }
      const P = s.o ? S.sm(s.p.map(([x, y]) => [x * k, y * k]), 2) : s.c ? S.cv(s.p.map(([x, y]) => [x * k, y * k]), 2) : s.p.map(([x, y]) => [x * k, y * k]);
      const wd = (s.w || T) * k, fl = s.o ? () => wd : () => wd;
      const A = S.satinList(P, (t) => fl(t) + Y.ed, { w, closed: s.o, seed: hash(ch) + i, slant: 0.03 }), B = S.satinList(P, fl, { w, closed: s.o, seed: hash(ch) + i, slant: 0.03 });
      B.forEach((b, j) => out.push({ a: A[j], b }));
    });
    out.w = w; CACHE.set(id, out); return out;
  }
  const cap2w = (cap) => cap * 0.052;
  function sewLetter(g, Lt, st, k0 = 0, k1 = 1) {                          // the part of a letter between two fractions of its stitches
    const Q = stitches(Lt.ch, Lt.k, st), n = Q.length, i0 = Math.round(n * k0), i1 = Math.round(n * k1), Y = STYLE[st]; if (i1 <= i0) return;
    const R = Q.slice(i0, i1), w = Q.w; g.save(); g.translate(Lt.x, Lt.y);
    const a = R.filter((q) => q.a).map((q) => q.a), b = R.filter((q) => q.b).map((q) => q.b), dots = R.filter((q) => q.dot);
    S.sew(g, a, Y.e, { w: w * 1.1, twist: 0, shadow: 0.35, sheen: 0.1 });
    for (const { dot } of dots) S.knot(g, dot[0], dot[1], dot[2] + Y.ed / 2, Y.e);
    S.sew(g, b, Y.c, { w, twist: 0.35, sheen: Y.sheen, seed: hash(Lt.ch) });
    for (const { dot } of dots) S.knot(g, dot[0], dot[1], dot[2], Y.c);
    g.restore();
  }
  // the end of the thread in a half-sewn letter
  function tip(Lt, st, k) { const Q = stitches(Lt.ch, Lt.k, st), i = clamp(Math.round(Q.length * k) - 1, 0, Q.length - 1), q = Q[i]; const p = q.dot ? q.dot : q.b[1]; return [Lt.x + p[0], Lt.y + p[1]]; }
  function holes(g, Lt, st, a = 0.3) {                                     // what the needle leaves behind
    const Q = stitches(Lt.ch, Lt.k, st); g.save(); g.translate(Lt.x, Lt.y); g.fillStyle = `rgba(90,66,44,${a})`;
    Q.forEach((q, i) => { if (!q.b || i % 2) return; for (const p of [q.b[0], q.b[1]]) { g.beginPath(); g.arc(p[0], p[1], 1.25, 0, S.TAU); g.fill(); } }); g.restore();
  }
  // a whole row, `in` 0..1 sewn from the left, `out` 0..1 pulled from the right
  function draw(g, R, st, p = 1, q = 0, o = {}) {
    const n = R.L.length; if (p <= 0) return null;
    if (p >= 1 && q <= 0) {
      const m = 14, K = S.part(`row|${R.text}|${st}|${R.cap}`, [R.x0 - m, R.y - m, R.x1 + m, R.y + R.cap * 1.24 + m], (h) => { for (const Lt of R.L) sewLetter(h, Lt, st); }, { blur: 4 });
      S.pin(g, K, { x: R.x0 + m - (K.box[0] + 2 * m), y: R.y - (K.box[1] + m), sh: o.sh ?? 0.4 }); return null;
    }
    let end = null; const a = p * n, b = (1 - q) * n;
    R.L.forEach((Lt, i) => {
      const k1 = Math.min(clamp(a - i), clamp(b - i)); if (q > 0 && k1 < 1 && o.holes !== 0) holes(g, Lt, st);
      if (k1 > 0) { sewLetter(g, Lt, st, 0, k1); if (k1 < 1 || i === n - 1) end = tip(Lt, st, k1); else if (end === null || k1 === 1) end = tip(Lt, st, 1); }
    });
    return end;
  }
  // letters pulled off the cloth, still on their thread: hung along a curve like washing. path: points; from: how far along (px) the first one hangs;
  // gone(s) true = already out of sight (up a sleeve, in a mouth); swing: radians
  const plan = (P) => { const S2 = [0]; for (let i = 1; i < P.length; i++) S2.push(S2[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return S2; };
  function at(P, D, s) { if (s <= 0) return [P[0][0], P[0][1], Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0])]; const n = P.length - 1; if (s >= D[n]) return [P[n][0], P[n][1], Math.atan2(P[n][1] - P[n - 1][1], P[n][0] - P[n - 1][0])]; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (D[m] <= s) lo = m; else hi = m; } const f = (s - D[lo]) / Math.max(1e-6, D[hi] - D[lo]); return [lerp(P[lo][0], P[hi][0], f), lerp(P[lo][1], P[hi][1], f), Math.atan2(P[hi][1] - P[lo][1], P[hi][0] - P[lo][0])]; }
  function strung(g, text, path, o = {}) {
    const P = S.cv(path, 6), D = plan(P), L = D[D.length - 1], cap = o.cap || 40, k = cap / 100, st = o.st || 'scarlet', col = STYLE[st].c, a = clamp(o.t0 ?? 0, 0, L), b = clamp(o.t1 ?? L, 0, L), m = 24;
    if (b > a) { const Q = []; for (let i = 0; i <= m; i++) { const p = at(P, D, lerp(a, b, i / m)); Q.push([p[0], p[1]]); } S.stem(g, Q, col, { w: o.w || 5.4, tilt: 0.12, sheen: 0.3 }); }
    let s = o.from ?? 0; for (let i = 0; i < text.length; i++) {
      const ch = text[i]; if (ch === ' ') { s += 26 * k; continue; } const w = G[ch][0] * k, c = s + w / 2; s += w + (o.track ?? 9) * k; if (c < a || c > b) continue;
      const [x, y, r] = at(P, D, c), sw = (o.swing ? o.swing(i, c) : 0), Kp = S.part(`str|${ch}|${st}|${cap}`, [-w / 2 - 8, -8, w / 2 + 8, cap + 10], (h) => sewLetter(h, { ch, x: -w / 2, y: 0, k }, st), { blur: 3, px: 0, py: 0 });
      let q = r; if (Math.cos(q) < 0) q += Math.PI; S.pin(g, Kp, { x, y: y + 1, r: q * (o.follow ?? 0.8) + sw, sh: 0.3 });
    }
  }
  // one letter by itself, hung by the middle of its top edge: x y, r (turned), s (scale). For letters that have left the cloth
  function one(g, ch, st, cap, x, y, r = 0, o = {}) {
    const k = cap / 100, w = G[ch][0] * k, K1 = S.part(`str|${ch}|${st}|${cap}`, [-w / 2 - 8, -8, w / 2 + 8, cap * (ch === ',' ? 1.2 : 1) + 10], (h) => sewLetter(h, { ch, x: -w / 2, y: 0, k }, st), { blur: 3, px: 0, py: 0 });
    S.pin(g, K1, { x, y, r, s: o.s, a: o.a, sh: o.sh ?? 0.3 });
  }
  const glyph = (ch) => G[ch][0];
  const strungLen = (text, cap, track = 9) => { let s = 0; for (const ch of text) s += (ch === ' ' ? 26 : G[ch][0] + track) * cap / 100; return s; };
  window.LT = { strung, strungLen, one, glyph, G, T, row, width, draw, holes, sewLetter, stitches, STYLE, tip };
})();
