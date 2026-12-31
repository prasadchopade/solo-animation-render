// hands.js: hands and sleeves, for everybody. A hand is one piece of cloth: wrist at 0,0, fingers up (-y), about 90 units long; a sleeve is a
// tapered piece from shoulder to wrist through the elbow, with a cuff. Both are pinned, never stretched.
(() => {
  const S = window.ST, K = window.CAST, P = K.P, { sm, cv, oval, part, pin, clamp, lerp } = S;
  const HAND = {
    // the palm to us, fingers a little apart: a wave, a stop
    open: { q: [[-14, 2, 1], [-19, -14], [-30, -26], [-42, -44], [-37, -52], [-28, -45], [-19, -36, 1], [-24, -68], [-18, -77], [-11, -70], [-9, -45, 1], [-10, -80], [-2, -89], [5, -80], [4, -45, 1], [9, -76], [16, -83], [21, -74], [15, -41, 1], [25, -61], [32, -62], [33, -53], [23, -26], [15, 2, 1]], l: [[[-13, -30], [-2, -24], [10, -28]]] },
    // round a thread, a hilt, a handle
    fist: { q: [[-14, 2, 1], [-21, -14], [-21, -32], [-12, -45], [4, -48], [18, -43], [24, -28], [20, -11], [14, 2, 1]], l: [[[23, -34], [10, -36], [3, -33]], [[24, -23], [10, -25], [4, -22]], [[21, -12], [10, -14], [5, -11]]], t: [[-16, -20], [-4, -31], [8, -31], [11, -24], [2, -18], [-9, -11]] },
    // finger and thumb on a needle, the others folded
    pinch: { q: [[-13, 2, 1], [-20, -13], [-20, -30], [-13, -46], [-6, -62], [0, -70], [6, -67], [6, -56], [3, -46], [15, -45], [23, -34], [22, -17], [14, 2, 1]], l: [[[-10, -30], [-4, -48], [1, -62]], [[5, -41], [14, -41], [22, -36]], [[6, -30], [14, -31], [23, -27]], [[5, -19], [13, -20], [21, -16]]] },
    // laid flat, seen from the back: on a heart, on a back, on a table
    flat: { q: [[-15, 2, 1], [-20, -16], [-34, -30], [-38, -44], [-29, -47], [-20, -38, 1], [-21, -66], [-14, -73], [-8, -68], [-7, -52, 1], [-6, -78], [1, -84], [7, -78], [7, -52, 1], [11, -72], [17, -77], [22, -70], [20, -44, 1], [27, -56], [33, -54], [32, -42], [24, -18], [15, 2, 1]], l: [[[-7, -52], [-6, -36]], [[7, -52], [7, -36]], [[20, -44], [17, -32]]] },
    // one finger up: wait
    point: { q: [[-14, 2, 1], [-21, -14], [-21, -30], [-13, -44], [-10, -76], [-4, -85], [3, -77], [4, -46], [17, -44], [24, -31], [21, -12], [14, 2, 1]], l: [[[4, -46], [4, -36]], [[23, -34], [12, -35], [6, -32]], [[23, -22], [12, -24], [7, -21]]], t: [[-16, -18], [-4, -30], [9, -30], [12, -23], [2, -17], [-8, -10]] },
  };
  // q: x y r s flip · col skin · ink · w yarn
  function hand(g, kind, q = {}) {
    const H = HAND[kind], col = q.col || P.skin, ink = q.ink || P.ink, w = q.w || 5.2, sc = q.k || 1, id = `hand.${kind}.${col}.${ink}.${w}.${sc}`, M = (L) => L.map((p) => [p[0] * sc, p[1] * sc, p[2]]);
    const K1 = part(id, S.bbox(M(H.q), 12), (h) => {
      const Q = sm(M(H.q), 2); S.fillRows(h, Q, col, { w, seed: 7, shade: (x, y, d) => 0.93 + 0.12 * d }); S.outline(h, Q, ink, { w: w * 0.86 });
      for (const l of H.l || []) S.stem(h, cv(M(l), 2), ink, { w: w * 0.62 });
      if (H.t) { const T = sm(M(H.t), 2); S.fillRows(h, T, S.lit(S.hex(col), 1.06), { w: w * 0.9 }); S.outline(h, T, ink, { w: w * 0.7 }); }
    }, { px: 0, py: 0, blur: 4, res: q.res });
    pin(g, K1, { x: q.x, y: q.y, r: q.r, s: q.s, sx: q.flip ? -1 : 1, sh: q.sh });
  }
  // a tapered tube round a bent line: the outline of a sleeve
  function tube(A, wd) {
    const n = A.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const a = A[Math.max(0, i - 1)], b = A[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = wd(i / (n - 1)) / 2; L.push([A[i][0] + nx * h, A[i][1] + ny * h]); R.push([A[i][0] - nx * h, A[i][1] - ny * h]); }
    return [...L, ...R.reverse()];
  }
  // An arm in two pieces, upper and fore, with one round elbow and no seam: the ink of each piece goes down before its cloth, so only the outer edge
  // and the fold inside the elbow show. o: at shoulder, el elbow, to wrist; w0 w1 w2 widths at shoulder, elbow, cuff; col barC ink; open (true = the
  // shoulder melts into a body of the same cloth); hand (kind), hs its scale, turn, flip, reach (how far out of the sleeve); cuff colour; id
  function arm(g, o) {
    const ink = o.ink || P.ink, yw = o.yw || 7.6, lw = o.lw || 6, r2 = (p) => p.map((v) => Math.round(v * 2) / 2), at = r2(o.at), el = r2(o.el), to = r2(o.to), an = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), a1 = an(at, el), a2 = an(el, to);
    const L1 = Math.hypot(el[0] - at[0], el[1] - at[1]), L2 = Math.hypot(to[0] - el[0], to[1] - el[1]), M = (p, a, u, v) => [p[0] + Math.cos(a) * u - Math.sin(a) * v, p[1] + Math.sin(a) * u + Math.cos(a) * v];
    const e1 = (d, m = 0) => cv([0, 0.35, 0.7, 1].map((t) => M(at, a1, L1 * t, d * (m + lerp(o.w0, o.w1, t) * (1 + 0.07 * Math.sin(t * Math.PI)) / 2))), 5), e2 = (d, m = 0) => cv([0, 0.35, 0.7, 1].map((t) => M(el, a2, L2 * t, d * (m + lerp(o.w1, o.w2, Math.pow(t, 1.7)) * (1 - 0.03 * Math.sin(t * Math.PI)) / 2))), 5);
    const cap = (p, a, w, from, to2) => Array.from({ length: 13 }, (_, i) => { const q = lerp(from, to2, i / 12) + a; return [p[0] + Math.cos(q) * w / 2, p[1] + Math.sin(q) * w / 2]; });
    const U = [...e1(-1), ...cap(el, a1, o.w1, -Math.PI / 2, Math.PI / 2), ...e1(1).reverse(), ...cap(at, a1, o.w0, Math.PI / 2, Math.PI * 1.5)], F = [...e2(-1), ...e2(1).reverse(), ...cap(el, a2, o.w1 * 0.99, Math.PI / 2, Math.PI * 1.5)];
    const id = `arm.${o.id}.${[...at, ...el, ...to].join('_')}.${o.w2}`, D = M(to, a2, 0, 0), flat = 0.3, mouth = Array.from({ length: 28 }, (_, i) => { const q = i / 28 * S.TAU; return M(D, a2, Math.cos(q) * o.w2 * 0.5 * flat, Math.sin(q) * o.w2 * 0.5); });
    pin(g, part(id, S.bbox([...U, ...F, ...mouth], 18), (h) => {
      const tail = (Q, k) => Q.slice(Math.round(Q.length * k)), ed = { w: lw * 1.1, seed: 5 }, m = lw * 0.42;
      S.outline(h, cap(el, 0, o.w1 + 2 * m, 0, S.TAU).slice(0, 12), ink, ed); for (const d of [-1, 1]) S.stem(h, tail(e1(d, m), o.open ? 0.3 : 0), ink, ed); if (!o.open) S.stem(h, cap(at, a1, o.w0, Math.PI / 2, Math.PI * 1.5), ink, ed);
      const lay = (Q, a, sd) => { S.under(h, Q, o.col, 0.66); const Ls = S.laid(Q, { w: yw, ang: a, bars: o.bars ?? 36, tack: 30, seed: sd }); S.sew(h, Ls, o.col, { w: yw, twist: 0.8, sheen: 0.2 }); S.sew(h, Ls.bars, o.barC || o.col, { w: yw * 0.8, shadow: 0.5 }); S.sew(h, Ls.tacks, o.barC || o.col, { w: yw * 0.55, twist: 0, shadow: 0.6 }); };
      lay(U, a1, 14); for (const d of [-1, 1]) S.stem(h, e2(d, m), ink, ed); lay(F, a2, 15);
      S.fillRows(h, mouth, S.mix(o.col, '#1c0f18', 0.72), { w: 5 }); S.outline(h, mouth, ink, { w: lw });   // the dark inside of the cuff
      if (o.cuff) { const near = mouth.slice(7, 22).map((p) => M(p, a2, -7, 0)); S.stem(h, near, o.cuff, { w: 9 }); }
    }));
    if (o.hand && o.hand !== 'none') { const p = M(to, a2, o.reach ?? 4, 0); hand(g, o.hand, { x: p[0], y: p[1], r: a2 + Math.PI / 2 + (o.turn || 0), s: o.hs || 1, flip: o.flip, col: o.skin, ink: o.ink, w: o.hw }); }
    return { x: to[0], y: to[1], ang: a2 };
  }
  // the interpreter's own arm, in her bust's units (neck at 540,1062)
  const herArm = (g, s, el, to, o = {}) => arm(g, { id: 'her' + (o.white ? 'w' : ''), at: [540 + s * 52, 1106], open: true, el, to, w0: 44, w1: 40, w2: 58, col: o.white ? '#e8dec9' : '#cf921c', barC: o.white ? '#f6efe0' : '#ecc052', bars: 34, yw: 6.8, lw: 5.2, cuff: o.white ? '#d9cfbc' : '#2f7f86', hand: 'fist', hs: 0.82, reach: 0, skin: o.white ? '#efe6d3' : '#cf9264', ink: o.white ? '#5d5563' : P.ink, hw: 5.6, flip: s < 0, ...o });
  window.HANDS = { hand, tube, arm, herArm, HAND };
})();
