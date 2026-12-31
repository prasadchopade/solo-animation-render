// closeup.js: her face when it fills the frame. The same head as cast.js five times the size, sewn in the same yarn (so far more stitches), and
// built so the dye can run out of her skin: every stitch above the line has gone back to plain wool. Her hair and dress keep their colour.
(() => {
  const S = window.ST, K = window.CAST, P = K.P, { sm, cv, oval, part, pin, clamp, lerp } = S;
  const U = '#ece3d0', N = 18;                                             // undyed wool; the steps the dye goes down in
  const Y0 = 520, Y1 = 1760, limOf = (n) => lerp(Y0, Y1, n / N);           // from the top of her hair to the top of her dress
  const dyeFn = (c, n, seed) => { if (n <= 0) return null; const lim = limOf(n), u = S.hex(U), k = S.hex(c); return (x, y, r) => { const d = y - lim + (r - 0.5) * 120; return d < 0 ? u : d < 46 ? S.mix(k, u, 0.45) : k; }; };
  // paint a list of stitches over its own ground, some of them already plain
  function fill(g, Q, L, c, n, o = {}) {
    const lim = limOf(n);
    if (n <= 0) S.under(g, Q, c, o.under ?? 0.62); else { const b = S.bbox(Q), gr = g.createLinearGradient(0, b[1], 0, b[3] + 1), a = clamp((lim - 40 - b[1]) / (b[3] - b[1] + 1)), z = clamp((lim + 40 - b[1]) / (b[3] - b[1] + 1)); gr.addColorStop(0, S.css(S.lit(S.hex(a > 0 ? U : c), a > 0 ? 0.78 : 0.62))); gr.addColorStop(a, S.css(S.lit(S.hex(a > 0 ? U : c), a > 0 ? 0.78 : 0.62))); gr.addColorStop(Math.max(a, z), S.css(S.lit(S.hex(z >= 1 ? U : c), z >= 1 ? 0.78 : 0.62))); gr.addColorStop(1, S.css(S.lit(S.hex(z >= 1 ? U : c), z >= 1 ? 0.78 : 0.62))); g.fillStyle = gr; S.trace(g, Q); g.fill(); }
    const f = dyeFn(c, n); if (f) { const r = S.rng(o.seed || 3); for (const q of L) { const m = q[(q.length / 2) | 0]; q.c = f((q[0][0] + m[0]) / 2, (q[0][1] + m[1]) / 2, r()); } }
    S.sew(g, L, c, { w: 10, ...o });
  }
  const inkAt = (n, y) => (y < limOf(n) - 30 && n > 0 ? '#6b626c' : P.ink);
  const line = (g, pts, n, w, c) => { const Q = cv(pts), my = Q[(Q.length / 2) | 0][1]; S.stem(g, Q, c && !(n > 0 && my < limOf(n)) ? c : c ? '#a99c92' : inkAt(n, my), { w }); };
  // the still parts of the head at one step of the drain
  function head(n) {
    return part('cu.head' + n, [60, 180, 1020, 1960], (g) => {
      const hair = P.plum, skin = '#cf9264', X = (x) => 540 + (x - 540) * 5.1, Y = (y) => 930 + (y - 946) * 5.1, M = (L) => L.map((p) => [X(p[0]), Y(p[1]), p[2]]);
      const N0 = n, rows = (pts, c, o = {}) => { const Q = sm(M(pts), 8), n = o.skin ? N0 : 0; fill(g, Q, S.rows(Q, { w: 10.4, len: 34, seed: o.seed || 3, shade: o.shade }), c, n, { under: 0.78, ...o, w: 10.4 }); S.outline(g, Q, P.ink, { w: o.lw || 12, seed: 5 }); return Q; };
      // dress and neck
      { const Q = sm([[60, 1960, 1], [86, 1800], [190, 1690], [330, 1640], [420, 1600], [540, 1700], [660, 1600], [750, 1640], [890, 1690], [994, 1800], [1020, 1960, 1]], 8), L = S.laid(Q, { w: 11, bars: 60, tack: 48, seed: 5 }); fill(g, Q, L, P.gold, 0, { w: 11 }); S.sew(g, L.bars, P.goldL, { w: 9, shadow: 0.5 }); S.sew(g, L.tacks, P.goldL, { w: 6, twist: 0 }); S.outline(g, Q, P.ink, { w: 13, seed: 5 }); }
      rows([[517, 996], [563, 996], [564, 1046], [580, 1078], [540, 1092], [500, 1078], [516, 1046]], P.skinD, { seed: 11, skin: 1 });
      // the bun, wound
      { const Q = sm(M([[540, 804], [570, 811], [582, 834], [568, 857], [540, 864], [512, 857], [498, 834], [510, 811]]), 8); fill(g, Q, S.rows(Q, { w: 10.4, len: 38, seed: 7 }), hair, 0, { w: 10.4 }); S.outline(g, Q, P.ink, { w: 12, seed: 5 });
        const c = []; for (let a = 0.4; a < 11; a += 0.4) { const r = 116 * (1 - a / 13); c.push([540 + Math.cos(a) * r, Y(834) + Math.sin(a) * r * 0.86]); } S.stem(g, cv(c), '#2f1826', { w: 8 }); }
      rows([[540, 846], [590, 856], [616, 896], [613, 946], [600, 972], [480, 972], [467, 946], [464, 896], [490, 856]], hair, { seed: 5 });
      for (const s of [-1, 1]) { rows([[540 + s * 58, 926], [540 + s * 70, 924], [540 + s * 74, 946], [540 + s * 68, 966], [540 + s * 60, 964]], P.skinD, { lw: 10, skin: 1 }); const y = Y(982), x = X(540 + s * 67); S.knot(g, x, y, 34, P.ink); S.knot(g, x, y, 26, P.goldL); }
      rows([[540, 870], [580, 878], [602, 912], [600, 956], [584, 994], [558, 1020], [540, 1024], [522, 1020], [496, 994], [480, 956], [478, 912], [500, 878]], skin, { seed: 8, skin: 1, shade: (x, y, d) => 0.9 + 0.17 * d });
      // hair drawn back from the parting, thread by thread
      for (const s of [-1, 1]) {
        const A = cv(M([[540, 853], [540 + s * 34, 859], [540 + s * 63, 886], [540 + s * 74, 932]]), 8), B = cv(M([[540, 875], [540 + s * 25, 883], [540 + s * 47, 903], [540 + s * 60.5, 938]]), 8), Q = [...A, ...[...B].reverse()];
        fill(g, Q, S.ruled(A, B, { w: 9.4, len: 44, seed: 6 + s, wave: 0.03, shade: (f) => 0.86 + 0.34 * Math.abs(Math.sin(f * 9)) }), hair, 0, { w: 9.4 }); S.outline(g, Q, P.ink, { w: 11, seed: 5 });
      }
      // strands that got away; the small lines of a long day
      line(g, M([[487, 899], [475, 930], [481, 966], [470, 1000], [476, 1014]]), 0, 11, P.plum); line(g, M([[594, 894], [608, 926], [602, 958], [609, 984]]), 0, 11, P.plum); line(g, M([[501, 886], [492, 912], [494, 926]]), 0, 8, P.plum);
      line(g, M([[531, 924], [534, 950], [527, 972], [537, 981], [549, 976]]), n, 11, '#7e4a30');
      for (const s of [-1, 1]) line(g, M([[540 + s * 14, 958], [540 + s * 28, 965], [540 + s * 44, 959]]), n, 8, '#a5683f');
    }, { shadow: 0, res: 1 });
  }
  // q: drain 0..1, look [x, y], open 0..1.3, brow [up, worry], mouth 'press' | 'o' | 'flat' | 'smile', x y s (camera), sweat 0..1
  function herFace(g, q = {}) {
    const n = Math.round(clamp(q.drain || 0) * N), gone = (y) => n > 0 && y < limOf(n), t0 = q.t || 0, shake = q.shake || 0, X = (x) => 540 + (x - 540) * 5.1, Y = (y) => 930 + (y - 946) * 5.1;
    g.save(); g.translate(540 + (q.x || 0), 960 + (q.y || 0)); if (q.r) g.rotate(q.r); if (q.s) g.scale(q.s, q.s); g.translate(-540, -960);
    pin(g, head(n));
    const op = q.open ?? 1.15, lk = q.look || [0, 0], EY = Y(938), ew = 106, eh = 66;
    for (const s of [-1, 1]) {
      const x = X(540 + s * 30), y = EY, ik = P.ink, up = (d = 0) => cv([[x - ew - d, y + 6], [x - ew * 0.45, y - eh * 1.02 * op - d * 0.7], [x + ew * 0.42, y - eh * 1.02 * op - d * 0.7], [x + ew + d, y + 2]], 6), dn = (d = 0) => cv([[x - ew - d, y + 6], [x - ew * 0.35, y + eh * 0.66 * op + d * 0.6], [x + ew * 0.42, y + eh * 0.62 * op + d * 0.6], [x + ew + d, y + 2]], 6);
      const id = `cu.eye${s}|${Math.round(op * 10)}`, Q = [...up(), ...dn().reverse()];
      pin(g, part(id, [x - ew - 20, y - eh * 1.7, x + ew + 20, y + eh * 1.6], (h) => { S.under(h, Q, '#f8f1e0', 0.97); S.sew(h, S.laid(Q, { w: 8, ang: 0, seed: 3 }), '#f8f1e0', { w: 8, twist: 0.3, shadow: 0.35 }); }, { shadow: 0, res: 1.2 }));
      g.save(); S.trace(g, Q); g.clip(); const r = 44 * (q.ps || 1), px = x + lk[0] * 50, py = y - 4 + lk[1] * 26;
      pin(g, part('cu.iris' + Math.round(r) + '', [-60, -60, 60, 60], (h) => { S.fillRows(h, oval(0, 0, r, r, 0, 40), '#4a2c1c', { w: 7 }); S.fillRows(h, oval(0, 0, r * 0.62, r * 0.62, 0, 30), '#150f18', { w: 6 }); S.outline(h, oval(0, 0, r, r, 0, 40), '#150f18', { w: 6 }); }, { shadow: 0, px: 0, py: 0, res: 1.2 }), { x: px, y: py });
      g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(px - 15, py - 17, 10.5, 0, S.TAU); g.arc(px + 13, py + 14, 5, 0, S.TAU); g.fill(); g.restore();
      const t2 = part(`cu.lid${s}|${Math.round(op * 10)}|${ik}`, [x - ew - 50, y - eh * 1.9, x + ew + 50, y + eh * 1.7], (h) => {
        S.stem(h, cv([[x - ew * 0.86, y - eh * 1.24 * op], [x - ew * 0.2, y - eh * 1.56 * op], [x + ew * 0.5, y - eh * 1.5 * op], [x + ew * 1.0, y - eh * 1.05 * op]]), ik, { w: 8 });
        S.stem(h, up(3), ik, { w: 17 }); S.stem(h, dn(3), ik, { w: 9 }); const o = s; for (const [a, b, c, d] of [[0.99, -0.1, 1.24, -0.42], [0.86, -0.5, 1.08, -0.92], [0.66, -0.82, 0.8, -1.26]]) S.satin(h, cv([[x + o * ew * a, y + eh * b * op], [x + o * ew * c, y + eh * d * op]]), (t) => 12 - 8 * t, ik, { w: 5, twist: 0 });
      }, { shadow: 0, res: 1.2 }); pin(g, t2);
      const b = q.brow || [0, 0], by = Y(911), bn = false, K1 = K.flow(`cu.brow${s}${bn ? 'w' : ''}`, [[X(540 + s * 11), by], [X(540 + s * 31), by - 36], [X(540 + s * 55), by + 6]], [[X(540 + s * 12), by + 42], [X(540 + s * 31), by + 12], [X(540 + s * 54), by + 20]], bn ? '#c9bdb0' : P.plum, { w: 9, lw: 8, seed: 4, ink: bn ? '#6b626c' : P.ink, px: X(540 + s * 32), py: by, res: 1.2 });
      pin(g, K1, { y: b[0], r: s * b[1] });
    }
    const my = Y(1000), mg = gone(my), ik = P.ink, m = q.mouth || 'press';
    pin(g, part(`cu.m.${m}${mg ? 'w' : ''}`, [380, my - 90, 700, my + 110], (h) => {
      const L = (p, w = 13, c = ik) => S.stem(h, cv(p), c, { w }), lip = mg ? '#d8ccb9' : '#a8553f';
      if (m === 'press') { const Q = sm([[474, my + 6], [510, my - 14], [540, my - 7], [570, my - 14], [606, my + 6], [570, my + 24], [540, my + 27], [510, my + 24]]); S.fillRows(h, Q, lip, { w: 8 }); S.outline(h, Q, ik, { w: 8 }); L([[466, my + 8], [508, my + 2], [540, my + 7], [572, my + 2], [614, my + 8]], 11); }
      if (m === 'flat') { const Q = sm([[466, my + 2], [506, my - 16], [540, my - 8], [574, my - 16], [614, my + 2], [574, my + 28], [540, my + 32], [506, my + 28]]); S.fillRows(h, Q, lip, { w: 8 }); S.outline(h, Q, ik, { w: 8 }); L([[458, my + 2], [540, my + 5], [622, my + 2]], 11); }
      if (m === 'o') { const Q = oval(540, my + 14, 46, 54, 0, 40); S.fillRows(h, oval(540, my + 14, 62, 70, 0, 40), lip, { w: 8 }); S.outline(h, oval(540, my + 14, 62, 70, 0, 40), ik, { w: 8 }); S.fillRows(h, Q, mg ? '#8a8088' : P.mouth, { w: 8 }); S.outline(h, Q, ik, { w: 7 }); }
      if (m === 'smile') { const Q = sm([[456, my - 14], [506, my - 10], [540, my - 4], [574, my - 10], [624, my - 14], [580, my + 28], [540, my + 36], [500, my + 28]]); S.fillRows(h, Q, lip, { w: 8 }); S.outline(h, Q, ik, { w: 8 }); L([[446, my - 20], [500, my + 6], [540, my + 11], [580, my + 6], [634, my - 20]], 11); }
      L([[508, my + 62], [540, my + 67], [572, my + 62]], 7, mg ? '#c9bfae' : '#9a5a3c');
    }, { shadow: 0, res: 1.2 }), { x: q.quiver ? q.quiver * 3 : 0 });
    // what can't keep still: a bead of sweat, strands that spring loose, the needle rattling in her hair
    if (q.sweat > 0) { g.save(); g.translate(X(586), Y(888) + q.sweat * 190); g.scale(2.6, 2.6); K.tear(g, 0, 0, 0); g.restore(); }
    (q.pings || []).forEach(([sx, k], i) => { if (k <= 0) return; const u = Math.min(1, k * 5), o = 1 + 0.5 * Math.exp(-k * 7) * Math.sin(k * 42), x = X(540 + sx * 66), y = Y(878 - i * 9); S.stem(g, cv([[x, y], [x + sx * 34 * u, y - 34 * u * o], [x + sx * 74 * u * o, y - 22 * u], [x + sx * 92 * u * o, y + 16 * u]]), P.plum, { w: 11 }); });
    { const a = shake * Math.sin(t0 * 71) * 0.035, cx = X(540), cy = Y(834); g.save(); g.translate(cx, cy); g.rotate(a); g.translate(-cx, -cy); K.needle(g, X(482), Y(860), X(604), Y(806), 21); g.restore(); }
    g.restore();
  }
  window.CLOSE = { herFace, N };
})();
