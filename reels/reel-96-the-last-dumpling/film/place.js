// place.js — the things in the film: the red folder, the table, bowls, the umbrella, the card machine, the roof.
(() => {
  const I = window.INKS, M = window.MEN, { brush, pen, ln, shape, poly, mass, drag, lift, wash, splat, burst, drops, speed, spline, noise, clamp, lerp, rng, INK, PAPER, RED, RED_D, GREY, TAU } = I;

  // the bill: the only red thing in the film. A folder lying on a table, seen from a low camera: w wide, k = how squashed by perspective
  // o.open 0..1, o.slip (the corner of paper that sticks out)
  function folder(g, x, y, w, o = {}) {
    const k = o.k ?? 0.5, h = w * 0.66 * k, sk = o.skew ?? 0.12, sd = o.seed || 1, tp = o.taper ?? 0.12;
    const P = (u, v) => [x + (u - 0.5) * w * (1 - (1 - v) * tp) + (v - 0.5) * -sk * w, y + (v - 0.5) * h + (o.bend || 0) * h * (Math.abs(u - 0.5) * 2 - 0.4)];
    const quad = (a, b, c, d, col, e = 0.006) => { const S = spline([a, a, b, b, c, c, d, d], 8, true); g.save(); g.fillStyle = col; g.beginPath(); S.forEach((p, i) => { const n = (noise(i * 0.3, 1, sd) - 0.5) * w * e; i ? g.lineTo(p[0] + n, p[1] + n) : g.moveTo(p[0] + n, p[1] + n); }); g.closePath(); g.fill(); g.restore(); };
    g.save();
    if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.translate(-x, -y); }
    if (o.shadow !== false && k < 1) wash(g, [P(-0.04, 0.2), P(1.06, 0.2), P(1.1, 1.2), P(0.02, 1.24)], 0.45, { seed: sd, rough: w * 0.015 });                                     // its shadow
    if (o.slip) { const q = [P(0.56, -0.24), P(0.86, -0.2), P(0.9, 0.3), P(0.58, 0.3)]; quad(...q, PAPER); ln(g, [P(0.575, 0.05), P(0.56, -0.24), P(0.86, -0.2), P(0.885, 0.05)], w * 0.014, { p: 'flat', seed: sd }); ln(g, [P(0.62, 0.02), P(0.61, -0.17), P(0.82, -0.145), P(0.83, 0.02)], w * 0.007, { p: 'flat' }); const Q = []; for (let i = 0; i <= 16; i++) Q.push(P(0.72 + Math.cos(i / 16 * TAU) * 0.036, -0.045 + Math.sin(i / 16 * TAU) * 0.06)); ln(g, Q, w * 0.008, { p: 'flat' }); }
    quad(P(0.005, 0.03), P(1.005, 0.03), P(1.01, 1.07), P(-0.005, 1.07), INK);                                                                       // the back cover's edge
    quad(P(0, 0), P(1, 0), P(1, 1), P(0, 1), RED);
    brush(g, [[...P(0.06, 0.95), h * 0.07], [...P(0.5, 0.96), h * 0.1], [...P(0.96, 0.94), h * 0.06]], { col: RED_D, dry: 0.6, seed: sd + 3 }); brush(g, [[...P(0.035, 0.06), w * 0.022], [...P(0.035, 0.5), w * 0.03], [...P(0.035, 0.97), w * 0.026]], { col: RED_D, dry: 0.4, seed: sd + 6 });
    if (o.word !== false && window.LET) {                                                                                                         // BILL, lettered on the cover
      const p0 = P(0, 0), px = P(1, 0), py = P(0, 1); g.save(); g.transform((px[0] - p0[0]) / w, (px[1] - p0[1]) / w, (py[0] - p0[0]) / w, (py[1] - p0[1]) / w, p0[0], p0[1]);
      window.LET.line(g, o.word || 'BILL', w * 0.515, w * 0.70, w * 0.4, { align: 'center', seed: 4, w: 0.2, col: o.wordCol || PAPER, cond: o.wordCond || 0.56, track: 0.2, dry: 0.12, jitter: 0.5 }); g.restore();
    }
    ln(g, [P(0, 1.0), P(0.5, 1.01), P(1, 1.0)], w * 0.018, { p: 'flat', seed: sd + 4 });
    g.restore();
  }

  // a crack in something: a jagged black fork
  function crack(g, x, y, a, len, w, seed, depth = 0) {
    const R = rng(seed * 97 + 3), n = 5 + Math.floor(R() * 3); let px = x, py = y, b = a; const P = [[x, y, w]];
    for (let i = 1; i <= n; i++) { b = a + (R() - 0.5) * 1.1; px += Math.cos(b) * len / n; py += Math.sin(b) * len / n; P.push([px, py, w * (1 - i / n) + 0.8]); if (depth < 2 && R() < 0.42) crack(g, px, py, a + (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.6), len * 0.4 * R() + len * 0.12, w * 0.55 * (1 - i / n) + 0.6, seed + i * 7 + depth, depth + 1); }
    for (let i = 0; i < P.length - 1; i++) poly(g, [[P[i][0] - P[i][2] * 0.5, P[i][1] - P[i][2] * 0.4], [P[i + 1][0] - P[i + 1][2] * 0.5, P[i + 1][1] - P[i + 1][2] * 0.4], [P[i + 1][0] + P[i + 1][2] * 0.5, P[i + 1][1] + P[i + 1][2] * 0.4], [P[i][0] + P[i][2] * 0.5, P[i][1] + P[i][2] * 0.4]], INK);
  }

  // a soup bowl from the side: a black cup of a stroke with a white rim. w wide
  function bowl(g, x, y, w, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0);
    const h = w * 0.46;
    mass(g, [[-w / 2, -h * 0.5], [-w * 0.44, h * 0.05], [-w * 0.24, h * 0.42], [-w * 0.17, h * 0.55], [w * 0.17, h * 0.55], [w * 0.24, h * 0.42], [w * 0.44, h * 0.05], [w / 2, -h * 0.5]].flatMap((p) => [p, p]), { seed: o.seed || 1, rough: w * 0.012 });
    g.save(); g.fillStyle = PAPER; g.beginPath(); g.ellipse(0, -h * 0.5, w / 2, h * 0.2, 0, 0, TAU); g.fill(); g.restore();
    const E = []; for (let i = 0; i <= 24; i++) E.push([Math.cos(i / 24 * TAU) * w / 2, -h * 0.5 + Math.sin(i / 24 * TAU) * h * 0.2]); ln(g, E, w * 0.035, { p: 'flat', seed: 2 });
    if (!o.empty) wash(g, [[-w * 0.36, -h * 0.46], [0, -h * 0.36], [w * 0.36, -h * 0.46], [0, -h * 0.56]], 0.5, { rough: 1 });
    lift(g, [[-w * 0.36, -h * 0.12, h * 0.1], [-w * 0.25, h * 0.2, h * 0.14], [-w * 0.1, h * 0.36, h * 0.05]], { dry: 0.8, seed: 4 });
    g.restore();
  }
  function dumpling(g, x, y, w, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0);
    shape(g, [[-w * 0.5, w * 0.12], [-w * 0.44, -w * 0.1], [-w * 0.2, -w * 0.3], [w * 0.05, -w * 0.33], [w * 0.32, -w * 0.22], [w * 0.5, w * 0.06], [w * 0.44, w * 0.2], [0, w * 0.27], [-w * 0.42, w * 0.22]]);
    wash(g, [[-w * 0.44, w * 0.1], [0, w * 0.15], [w * 0.46, w * 0.08], [w * 0.4, w * 0.2], [0, w * 0.26], [-w * 0.4, w * 0.21]], 0.2, { rough: 2 });
    ln(g, [[-w * 0.5, w * 0.12], [-w * 0.44, -w * 0.1], [-w * 0.2, -w * 0.3], [w * 0.05, -w * 0.33], [w * 0.32, -w * 0.22], [w * 0.5, w * 0.06]], w * 0.055, { p: 'flat', seed: 1 }); ln(g, [[w * 0.5, w * 0.06], [w * 0.44, w * 0.2], [0, w * 0.28], [-w * 0.42, w * 0.22], [-w * 0.5, w * 0.12]], w * 0.075, { p: 'flat', seed: 2 });
    for (const [a, b] of [[-0.3, -0.24], [-0.15, -0.31], [0.02, -0.33], [0.18, -0.3], [0.32, -0.21]]) ln(g, [[a * w, b * w], [a * w * 0.86 + w * 0.02, b * w * 0.35], [a * w * 0.8, -b * w * 0.02]], w * 0.045, { p: 'in', seed: 3 });
    g.restore();
  }

  // the umbrella. o.open 0..1; (x, y) = the hand on the stick; len = stick above the hand; r = half its width when open
  function umbrella(g, x, y, len, r, o = {}) {
    const op = o.open ?? 1, sd = o.seed || 1;
    g.save(); g.translate(x, y); g.rotate(o.rot || 0);
    ln(g, [[0, len * 0.2], [0, -len * 0.5], [0, -len]], r * 0.03 + 5, { p: 'flat', seed: sd });
    ln(g, [[0, len * 0.16], [0, len * 0.3], [r * 0.06 + 8, len * 0.36], [r * 0.12 + 14, len * 0.3], [r * 0.12 + 14, len * 0.25]], r * 0.05 + 8, { p: 'flat', seed: sd });
    if (op < 0.05) { mass(g, [[-7, -len * 0.2], [-15, -len * 0.45], [-12, -len * 0.8], [-3, -len * 1.02], [3, -len * 1.02], [13, -len * 0.8], [16, -len * 0.42], [6, -len * 0.18]], { seed: sd }); lift(g, [[-6, -len * 0.4, 3], [-4, -len * 0.7, 4], [0, -len * 0.92, 2]], { dry: 0.8, seed: sd }); ln(g, [[0, -len], [0, -len * 1.1]], 6, { p: 'in' }); g.restore(); return; }
    const top = -len, dr = r * 0.46 * op, pts = [], n = 8;
    pts.push([-r * op, top + dr]); for (let i = 1; i < 9; i++) { const a = Math.PI - (i / 9) * Math.PI; pts.push([Math.cos(a) * r * op, top + dr - Math.sin(a) * dr * 1.5 - (1 - op) * r * 0.4 * Math.sin(a)]); } pts.push([r * op, top + dr]);
    g.save(); g.fillStyle = INK; g.beginPath(); const S = spline(pts, 6); S.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    for (let i = 0; i < n; i++) { const a = r * op * (1 - 2 * i / n), b = r * op * (1 - 2 * (i + 1) / n); g.quadraticCurveTo((a + b) / 2, top + dr - r * 0.1, b, top + dr + (i === n - 1 ? 0 : r * 0.035)); }
    g.closePath(); g.fill(); g.restore();
    for (const u of [-0.72, -0.34, 0.08, 0.5]) lift(g, [[u * r * 0.25 * op, top - dr * 0.42, r * 0.02], [u * r * 0.72 * op, top + dr * 0.1, r * 0.035], [u * r * op, top + dr * 0.82, r * 0.012]], { dry: 0.93, seed: sd + u * 10 });
    ln(g, [[0, top - dr * 0.46], [0, top - dr * 0.75]], r * 0.035 + 4, { p: 'in', seed: sd });
    g.restore();
  }

  window.PROPS = { folder, crack, bowl, dumpling, umbrella };
})();
