// THREE LIES · the letters: our own alphabet, cut with a knife. Capitals only, heavy, slightly flared at the ends, every
// curve made of straight cuts, and no two of the same letter quite alike. Drawn into the press's overlay (red = cut white),
// so the same wobble that carves the faces carves the words.
(() => {
  const G = {   // width, then strokes (polylines; a trailing 1 closes the shape). Cap height = 1, y down
    A: [.80, [[.07, 1], [.40, .02], [.73, 1]], [[.20, .69], [.60, .69]]],
    B: [.68, [[.13, 0], [.13, 1]], [[.13, .08], [.44, .08], [.56, .17], [.56, .36], [.44, .47], [.13, .47]], [[.13, .47], [.48, .47], [.60, .59], [.60, .81], [.48, .92], [.13, .92]]],
    C: [.68, [[.63, .22], [.51, .08], [.27, .08], [.12, .27], [.12, .73], [.27, .92], [.51, .92], [.63, .78]]],
    D: [.74, [[.13, 0], [.13, 1]], [[.13, .08], [.42, .08], [.63, .30], [.63, .70], [.42, .92], [.13, .92]]],
    E: [.60, [[.13, 0], [.13, 1]], [[.13, .09], [.56, .09]], [[.13, .49], [.49, .49]], [[.13, .91], [.57, .91]]],
    F: [.57, [[.13, 0], [.13, 1]], [[.13, .09], [.55, .09]], [[.13, .50], [.48, .50]]],
    G: [.74, [[.64, .22], [.52, .08], [.27, .08], [.12, .27], [.12, .73], [.27, .92], [.50, .92], [.64, .82], [.64, .55], [.42, .55]]],
    H: [.76, [[.13, 0], [.13, 1]], [[.63, 0], [.63, 1]], [[.13, .49], [.63, .49]]],
    I: [.27, [[.135, 0], [.135, 1]]],
    J: [.50, [[.37, 0], [.37, .74], [.25, .92], [.06, .88]]],
    K: [.72, [[.13, 0], [.13, 1]], [[.62, .01], [.20, .53]], [[.30, .42], [.66, 1]]],
    L: [.56, [[.13, 0], [.13, 1]], [[.13, .91], [.54, .91]]],
    M: [.96, [[.12, 1], [.15, .02], [.48, .66], [.81, .02], [.84, 1]]],
    N: [.78, [[.13, 1], [.13, .02], [.65, .98], [.65, 0]]],
    O: [.80, [[.27, .08], [.53, .08], [.68, .28], [.68, .72], [.53, .92], [.27, .92], [.12, .72], [.12, .28], 1]],
    P: [.64, [[.13, 0], [.13, 1]], [[.13, .08], [.45, .08], [.58, .19], [.58, .43], [.45, .55], [.13, .55]]],
    Q: [.80, [[.27, .08], [.53, .08], [.68, .28], [.68, .72], [.53, .92], [.27, .92], [.12, .72], [.12, .28], 1], [[.45, .70], [.76, 1.06]]],
    R: [.68, [[.13, 0], [.13, 1]], [[.13, .08], [.45, .08], [.58, .18], [.58, .41], [.45, .52], [.13, .52]], [[.34, .52], [.62, 1]]],
    S: [.62, [[.55, .19], [.44, .08], [.20, .08], [.10, .19], [.10, .35], [.20, .45], [.43, .54], [.54, .65], [.54, .81], [.43, .92], [.18, .92], [.06, .80]]],
    T: [.64, [[.03, .09], [.61, .09]], [[.32, .05], [.32, 1]]],
    U: [.74, [[.13, 0], [.13, .72], [.27, .92], [.47, .92], [.61, .72], [.61, 0]]],
    V: [.74, [[.06, 0], [.37, .98], [.68, 0]]],
    W: [1.04, [[.05, 0], [.27, .98], [.52, .30], [.77, .98], [.99, 0]]],
    X: [.74, [[.08, 0], [.66, 1]], [[.66, 0], [.08, 1]]],
    Y: [.72, [[.06, 0], [.36, .52], [.66, 0]], [[.36, .50], [.36, 1]]],
    Z: [.64, [[.06, .09], [.56, .09], [.08, .91], [.60, .91]]],
    0: [.70, [[.24, .08], [.46, .08], [.59, .28], [.59, .72], [.46, .92], [.24, .92], [.11, .72], [.11, .28], 1]],
    1: [.42, [[.06, .22], [.25, .06], [.25, 1]]],
    2: [.64, [[.09, .24], [.20, .08], [.44, .08], [.54, .20], [.54, .38], [.08, .91], [.58, .91]]],
    3: [.62, [[.08, .18], [.20, .08], [.42, .08], [.52, .19], [.52, .36], [.40, .47], [.24, .47]], [[.40, .47], [.54, .59], [.54, .80], [.42, .92], [.18, .92], [.06, .80]]],
    4: [.70, [[.46, 1], [.46, .03], [.08, .68], [.66, .68]]],
    5: [.62, [[.54, .09], [.15, .09], [.12, .46], [.38, .42], [.53, .56], [.53, .78], [.40, .92], [.18, .92], [.06, .81]]],
    6: [.66, [[.52, .12], [.38, .08], [.24, .12], [.11, .34], [.11, .74], [.24, .92], [.43, .92], [.55, .78], [.55, .60], [.43, .47], [.24, .47], [.12, .60]]],
    7: [.60, [[.05, .09], [.54, .09], [.24, 1]]],
    8: [.66, [[.22, .08], [.44, .08], [.53, .19], [.53, .34], [.42, .46], [.24, .46], [.13, .34], [.13, .19], 1], [[.24, .46], [.42, .46], [.56, .60], [.56, .80], [.43, .92], [.22, .92], [.10, .80], [.10, .60], 1]],
    9: [.66, [[.13, .88], [.28, .92], [.42, .88], [.55, .66], [.55, .26], [.42, .08], [.23, .08], [.11, .22], [.11, .40], [.23, .53], [.42, .53], [.54, .40]]],
    '.': [.26, [[.13, .80], [.13, 1.0]]], ',': [.28, [[.16, .80], [.155, 1.0], [.04, 1.27]]], '!': [.28, [[.14, 0], [.14, .62]], [[.14, .80], [.14, 1]]],
    '?': [.60, [[.08, .22], [.19, .08], [.42, .08], [.52, .20], [.52, .36], [.31, .50], [.31, .62]], [[.31, .80], [.31, 1]]],
    "'": [.20, [[.13, .02], [.115, .12], [.065, .27]]], '’': [.20, [[.13, .02], [.115, .12], [.065, .27]]], ':': [.26, [[.13, .24], [.13, .44]], [[.13, .80], [.13, 1]]],
    '—': [.96, [[.04, .56], [.92, .56]]], '-': [.42, [[.04, .56], [.38, .56]]], '…': [.86, [[.13, .88], [.13, 1]], [[.43, .88], [.43, 1]], [[.73, .88], [.73, 1]]],
    '“': [.40, [[.13, -.02], [.09, .24]], [[.29, -.02], [.25, .24]]], '”': [.40, [[.15, -.02], [.11, .24]], [[.31, -.02], [.27, .24]]],
  };
  const PAIR = { AV: -.12, VA: -.12, AT: -.10, TA: -.10, LT: -.12, AY: -.12, YA: -.10, PA: -.10, LY: -.12, AW: -.09, WA: -.09, TO: -.05, OT: -.03, FA: -.08, RY: -.05, RT: -.03, "L'": -.12, "T'": -.02, 'KE': -.03, 'KI': -.03 };
  const rnd = (a, b, c) => { let t = Math.imul((a * 73856093) ^ (b * 19349663) ^ (c * 83492791), 0x5bd1e995); t ^= t >>> 13; t = Math.imul(t, 0x5bd1e995); t ^= t >>> 15; return (t >>> 0) / 4294967296 * 2 - 1; };

  // one stroke as a solid shape: straight cuts, mitred corners, a little wider and cut at a slant at the open ends
  function stroke(g, pts, w, closed, sd) {
    const n = pts.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)], b = pts[i], c = closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)];
      const d1 = norm(b, a, c, b), d2 = norm(c, b, b, a);
      let mx = d1[0] + d2[0], my = d1[1] + d2[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
      const nx = -my, ny = mx, cs = Math.max(.45, Math.abs(mx * d1[0] + my * d1[1])); let hw = w / 2 / cs;
      const end = !closed && (i === 0 || i === n - 1); if (end) hw *= 1.13 + .05 * rnd(sd, i, 3);
      const sl = end ? w * .10 * rnd(sd, i, 5) : 0, ext = 0;
      L.push([b[0] + nx * hw + mx * (sl + ext), b[1] + ny * hw + my * (sl + ext)]); R.push([b[0] - nx * hw + mx * (ext - sl), b[1] - ny * hw + my * (ext - sl)]);
    }
    const draw = (P) => { P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
    g.beginPath();
    if (closed) { draw(L); draw(R.slice().reverse()); g.fill(HALO ? 'nonzero' : 'evenodd'); } else { draw([...L, ...R.reverse()]); g.fill(); }
    if (HALO) g.stroke();
  }
  function norm(p, q, r, s) { let x = p[0] - q[0], y = p[1] - q[1]; if (Math.hypot(x, y) < 1e-6) { x = r[0] - s[0]; y = r[1] - s[1]; } const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }

  let HALO = 0;
  const SPACE = .40, TRACK = .055;
  function width(s, h) { let x = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === ' ') { x += SPACE; continue; } const q = G[c]; if (!q) throw new Error('no letter for ' + c); x += q[0] + TRACK + (PAIR[c + (s[i + 1] || '')] || 0); } return Math.max(0, x - TRACK) * h; }
  // a line of type: x, y = left and top of the capitals; h = cap height
  function line(g, s, x, y, h, o = {}) {
    const w = (o.w || .205) * h, sd0 = o.seed || 1; let cx = x;
    for (let i = 0; i < s.length; i++) {
      const c = s[i]; if (c === ' ') { cx += SPACE * h; continue; } const q = G[c], sd = sd0 * 131 + i * 17 + c.charCodeAt(0);
      if (o.upto == null || i < o.upto) {
        const dy = .018 * rnd(sd, 1, 1) * h, ro = .016 * rnd(sd, 2, 2), sc = 1 + .025 * rnd(sd, 4, 4), mx = cx + q[0] * h / 2, my = y + h / 2 + dy;
        g.save(); g.translate(mx, my); g.rotate(ro); g.scale(sc, sc); g.translate(-q[0] * h / 2, -h / 2);
        q.slice(1).forEach((P, k) => { const cl = P[P.length - 1] === 1, pts = (cl ? P.slice(0, -1) : P).map(([a, b], j) => [(a + .010 * rnd(sd, k * 9 + j, 6)) * h, (b + .010 * rnd(sd, k * 9 + j, 7)) * h]); stroke(g, pts, w * (1 + .05 * rnd(sd, k, 8)), cl, sd + k); });
        g.restore();
      }
      cx += (q[0] + TRACK + (PAIR[c + (s[i + 1] || '')] || 0)) * h;
    }
    return cx - x;
  }
  // a block: breaks into lines no wider than max (or takes an array of lines), aligned l / c / r about x; returns its box
  function wrap(s, h, max) { const out = []; let cur = ''; for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (cur && width(t, h) > max) { out.push(cur); cur = w; } else cur = t; } if (cur) out.push(cur); return out; }
  function block(g, s, x, y, h, o = {}) {
    const L = Array.isArray(s) ? s : wrap(s, h, o.max || 860), lh = h * (o.lead || 1.34), ws = L.map((l) => width(l, h)), mw = Math.max(...ws), al = o.align || 'l';
    const x0 = al === 'l' ? x : al === 'c' ? x - mw / 2 : x - mw;
    if (o.plate) { const m = o.pad ?? h * .34; g.fillStyle = '#0f0'; g.beginPath(); const pts = [[x0 - m, y - m], [x0 + mw * .5, y - m * 1.06], [x0 + mw + m, y - m * .94], [x0 + mw + m * 1.05, y + lh * (L.length - 1) + h + m], [x0 + mw * .45, y + lh * (L.length - 1) + h + m * 1.07], [x0 - m * 1.04, y + lh * (L.length - 1) + h + m * .95]]; pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); }
    if (o.halo) { g.save(); g.fillStyle = '#0f0'; g.strokeStyle = '#0f0'; g.lineJoin = 'bevel'; g.lineWidth = o.halo * 2; HALO = 1; L.forEach((l, i) => { const lx = al === 'l' ? x0 : al === 'c' ? x - ws[i] / 2 : x - ws[i]; line(g, l, lx, y + lh * i, h, { seed: (o.seed || 1) + i * 7, w: o.w }); }); HALO = 0; g.restore(); }
    g.fillStyle = o.fill || '#f00'; let left = o.upto ?? 1e9;
    L.forEach((l, i) => { const lx = al === 'l' ? x0 : al === 'c' ? x - ws[i] / 2 : x - ws[i]; line(g, l, lx, y + lh * i, h, { seed: (o.seed || 1) + i * 7, w: o.w, upto: left }); left -= l.length; });
    return { x: x0, y, w: mw, h: lh * (L.length - 1) + h, lines: L };
  }
  window.LETTERS = { G, line, block, width, wrap };
})();
