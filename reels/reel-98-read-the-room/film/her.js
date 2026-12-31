// her.js — the woman: one head that turns, looks, smiles and laughs; her arms and hands are drawn shot by shot.
// Head units: 100 = half the width of her face, the origin between her eyes, y down.
(() => {
  const C = window.C, I = window.INK, P = I.PAL;
  const { shape, brush, oval, lerp, clamp } = I;
  const SK = { lit: '#ffd092', mid: '#e79a55', sh: '#a9502a' };
  const RD = { sh: '#5c1411', fold: '#8f1f18' };           // her jumper's shadow and its folds
  const LIP = { up: '#a5341f', lo: '#c4513a' }, NAIL = ['#c8321f', '#a02a1c'], SKS = '#bd6c3e', LNS = '#5a2612';   // … and her skin and its lines on the shadow side   // lips and nail varnish, lit and in the shade
  const BK = 1.13, BY = 184;                               // her body against her head: a grown woman's shoulders
  const body = (g, fn) => { g.save(); g.translate(0, BY); g.scale(BK, BK); g.translate(0, -BY); fn(); g.restore(); };
  const SHADE = '#8a4527';                                 // her shadow side: laid over the skin, so everything on it darkens together

  // o: { a: turn (rad, > 0 to the picture's right), tip: nod (> 0 down), look: [x, y] −1..1, lid: 0 shut … 1 open … 1.25 wide, brow: up (units), knit,
  //      smile −1..1, open 0..1 (mouth), smirk −1..1, laugh 0..1, fog 0..1, clear 0..1 (the hole the fog opens), light: 1 lit from the right, −1 from the left,
  //      dark 0..1 how deep her shadow side is, glint, sway (bun), lens: fn(g, side) drawn inside each lens }
  function head(g, o = {}) {
    const a = o.a || 0, tip = o.tip || 0, L = o.light ?? 1, sa = Math.sin(a), ty = tip * 26, lid = o.lid ?? 1, look = o.look || [0, 0], laugh = o.laugh || 0;
    const X = (lon, r = 100) => r * Math.sin(lon + a), K = (lon) => Math.max(0.12, Math.cos(lon + a));
    const chin = 30 * sa, sq = (x) => (x * sa > 0 ? x * (1 - 0.1 * Math.abs(sa)) : x * (1 + 0.05 * Math.abs(sa)));
    const jaw = 1 + 0.05 * laugh, drop = 10 * (o.open || 0) + 6 * laugh + Math.max(0, ty) * 0.3;
    const face = [[chin, 151 + drop], [chin + 27, 145 + drop], [sq(59 * jaw) + chin * 0.72, 114 + drop * 0.6], [sq(83) + chin * 0.28, 62], [sq(97), 4], [sq(96), -48], [sq(80), -104], [sq(42), -138], [0, -147],
      [sq(-42), -138], [sq(-80), -104], [sq(-96), -48], [sq(-97), 4], [sq(-83) + chin * 0.28, 62], [sq(-59 * jaw) + chin * 0.72, 114 + drop * 0.6], [chin - 27, 145 + drop]];

    // ---- the hair behind: a cloud of curls down to the jaw; it lags a little when she moves
    const bnc = o.bounce || 0, lag = o.lag || 0, hy0 = ty * 0.3;
    if (o.back !== false) hairBack(g, o);
    // ---- the face, its features, then the shadow laid over all of it
    g.save(); g.beginPath(); I.trace(g, face); g.fillStyle = SK.lit; g.fill(); g.clip();
    const eyeY = 2 + ty, eyes = [-0.44, 0.44];
    // cheeks
    if (o.blush) for (const e of eyes) oval(g, X(e * 1.32), 50 + ty, 21 * K(e * 1.3), 12, I.rgba(P.amber, 0.55 * o.blush));
    // eyes: almond, the upper lid resting on the iris; when she reads, the lid comes down with the eye
    eyes.forEach((e, i) => {
      const s = i ? 1 : -1, cx = X(e), k = K(e), op = clamp(lid * (1 - laugh), 0, 1.3), w = 24 * k, at = (x, y, c) => [cx + s * w * x, eyeY + y, c];   // x: −1 the nose's side … 1 the temple's
      const up = lerp(9, -12.5, Math.min(1, op)) - (op > 1 ? (op - 1) * 22 : 0), lo = 10.5 + (op > 1 ? (op - 1) * 8 : 0) - 4.5 * Math.max(0, o.smile || 0) - 3 * laugh, dn = clamp((look[1] - 0.45) * 2.4) * clamp((0.78 - op) * 3);
      if (dn > 0.5) {                                      // reading: the lid is down over most of the eye, the lashes point at the page
        const E = [at(-0.96, 4, 1), at(-0.45, 8.6), at(0.1, 9.6), at(0.6, 7.6), at(1, 2, 1), at(0.62, 12.4), at(0.05, 16), at(-0.55, 13)];
        shape(g, E, '#fff6e2'); g.save(); I.clipTo(g, E); oval(g, cx + look[0] * 9 * k, eyeY + 13.4, 9.6 * Math.max(0.62, k), 9.4, P.ink); g.restore();
        brush(g, [at(-1.04, 3.4), at(-0.45, 8.2), at(0.1, 9.2), at(0.62, 7.2), at(1.16, 0)], 7.8, P.ink, { a: 0.25, b: 0.2, peak: 0.6 }); for (const [x, y, x2, y2] of [[0.62, 7.6, 0.86, 13.4], [0.9, 4.6, 1.22, 9.4]]) brush(g, [at(x, y), at((x + x2) / 2 + 0.04, (y + y2) / 2), at(x2, y2)], 3.6, P.ink, { a: 1, b: 0, peak: 0.1, m: 4 });
        brush(g, [at(-0.8, -5.6), at(0.05, -11), at(0.94, -5)], 3.2, SK.sh, { a: 0, b: 0 }); brush(g, [at(0.9, 6), at(0.4, 15), at(-0.3, 15.6)], 2.4, SK.sh, { a: 0.3, b: 0 });
      } else if (op > 0.06) {
        const E = [at(-1, 4 + 2 * dn, 1), at(-0.5, up * 0.74 + 2 * dn), at(0.08, up + 2 * dn), at(0.62, up * 0.8 + 2 * dn), at(1, -1 + 3 * dn, 1), at(0.5, lo * 0.72 + 2 * dn), at(-0.1, lo + 2 * dn), at(-0.62, lo * 0.84 + 2 * dn)];
        shape(g, E, '#fff6e2');
        g.save(); I.clipTo(g, E);
        const ix = cx + look[0] * 10.5 * k, iy = eyeY + look[1] * 8.5 - 1.5 + 6 * dn, ik = Math.max(0.62, k);
        oval(g, ix, iy, 12.4 * ik, 13, P.ink); if (op > 0.6) { oval(g, ix, iy, 9.4 * ik, 10, '#54270f'); oval(g, ix, iy, 5.4 * ik, 5.8, P.ink); oval(g, ix + 4 * L, iy - 5, 3.2, 3.6, '#fff6e2'); }
        g.restore();
        brush(g, [at(-1.06, 4.5 + 2 * dn), at(-0.5, up * 0.78 + 2 * dn), at(0.08, up - 1 + 2 * dn), at(0.64, up * 0.8 - 0.5 + 2 * dn), at(1.24, -3 + 5 * dn)], 7.6, P.ink, { a: 0.2, b: 0.12, peak: 0.66 });
        if (!laugh) brush(g, [at(-0.72, up * 0.8 - 5), at(0.1, up - 8.5), at(0.96, up * 0.74 - 5)], 3.2, SK.sh, { a: 0, b: 0 });              // the fold of the lid
        brush(g, [at(0.94, 2 + 2 * dn), at(0.42, lo * 0.86 + 2 * dn), at(-0.2, lo + 1 + 2 * dn)], 2.6, SK.sh, { a: 0.4, b: 0 });
      } else {                                           // shut: a smiling arc when she laughs, a resting one when she blinks
        const joy = laugh > 0.3, y = eyeY + (joy ? 9 : 6), h = joy ? -19 : 8;
        brush(g, [at(-1.08, y - eyeY), at(-0.6, y - eyeY + h * 0.78), at(0, y - eyeY + h), at(0.62, y - eyeY + h * 0.78), at(1.12, y - eyeY)], joy ? 9 : 8, P.ink, { a: 0.3, b: 0.3 });
        if (!joy) brush(g, [at(1.0, y - eyeY - 1), at(1.28, y - eyeY + 4)], 5, P.ink, { a: 1, b: 0, peak: 0.05, m: 4 });
      }
      // brow
      const bq = -43 + ty * 1.05 - (o.brow || 0) - 8 * laugh, kn = (o.knit || 0), lift = s * (o.quirk || 0);
      brush(g, [[cx - s * w * 1.12, bq + 7 * kn + 3 - lift * 2], [cx + s * w * 0.1, bq - 7 - lift * 5], [cx + s * w * 1.5, bq + 7 - 3 * kn - lift * 3]], 9.6, P.ink, { a: 0.8, b: 0.04, peak: 0.28 });
    });
    // freckles
    for (const [lo, y, r] of [[-0.58, 60, 1.9], [-0.44, 63, 1.5], [0.58, 60, 1.9], [0.72, 63, 1.5]]) oval(g, X(lo), y + ty, r * K(lo), r, SK.sh);
    // nose: its underside, and the wing on the lit side
    const nx = X(0, 106), ny = 53 + ty * 1.25;
    brush(g, [[nx - 11, ny - 1], [nx - 4, ny + 4.6], [nx + 4, ny + 4.6], [nx + 11, ny]], 4.8, '#5a2410', { a: 0.1, b: 0.1 }); brush(g, [[nx + 12 * L, ny - 9], [nx + 15.5 * L, ny - 3], [nx + 11 * L, ny + 2]], 3.6, SK.sh, { a: 0, b: 0.3 });
    // mouth: two lips and the line between them
    const mx = X(0, 98) + 2, my = 97 + ty * 1.15, sm = (o.smile || 0) + 0.9 * laugh, kir = o.smirk || 0, op = clamp((o.open || 0) + laugh * (o.gape ?? 0.8));
    const mw = 26 + 13 * Math.max(0, sm) - 5 * Math.max(0, -sm), l = [mx - mw * Math.max(0.7, K(-0.3)), my - 9 * sm - 7 * Math.max(0, -kir)], r = [mx + mw * Math.max(0.7, K(0.3)), my - 9 * sm - 7 * Math.max(0, kir)], md = my + 1.5 * sm;
    if (op > 0.04) {
      const d = 46 * op, top = my + 1 * sm;
      const M = [[l[0], l[1], 1], [mx - mw * 0.45, top], [mx, top + 2], [mx + mw * 0.45, top], [r[0], r[1], 1], [mx + mw * 0.66, my + d * 0.62], [mx, my + d], [mx - mw * 0.66, my + d * 0.62]];
      brush(g, [[l[0] - 1, l[1] - 1], [mx - mw * 0.4, top - 4.5], [mx - 5, top - 6], [mx, top - 4], [mx + 5, top - 6], [mx + mw * 0.4, top - 4.5], [r[0] + 1, r[1] - 1]], 10, LIP.up, { a: 0, b: 0 });
      brush(g, [[l[0], l[1] + 3], [mx - mw * 0.66, my + d * 0.66], [mx, my + d + 4], [mx + mw * 0.66, my + d * 0.66], [r[0], r[1] + 3]], 12, LIP.lo, { a: 0, b: 0 });
      shape(g, M, '#3a0d10'); g.save(); I.clipTo(g, M);
      shape(g, [[l[0], l[1] - 6], [mx, top - 8], [r[0], r[1] - 6], [r[0] - 6, r[1] + 10], [mx, top + 12], [l[0] + 6, l[1] + 10]], '#fff6e2');
      oval(g, mx, my + d * 1.02, mw * 0.62, d * 0.36, P.red); g.restore();
      brush(g, [[l[0] - 3, l[1] - 2], [mx - mw * 0.45, top], [mx, top + 2], [mx + mw * 0.45, top], [r[0] + 3, r[1] - 2]], 4.4, P.ink, { a: 0.4, b: 0.4 });
    } else {
      const ln = [[mx - mw * 0.42, md + 1], [mx - 5, md], [mx, md + 1.6], [mx + 5, md], [mx + mw * 0.42, md + 1]], th = 1 - 0.3 * Math.max(0, sm);
      shape(g, [[l[0] + 2, l[1], 1], [mx - mw * 0.44, md - 6 * th], [mx - 6, md - 9.5 * th], [mx, md - 7 * th], [mx + 6, md - 9.5 * th], [mx + mw * 0.44, md - 6 * th], [r[0] - 2, r[1], 1], ...ln.slice().reverse()], LIP.up);
      shape(g, [[l[0] + 2, l[1], 1], ...ln, [r[0] - 2, r[1], 1], [mx + mw * 0.5, md + 9.5 * th], [mx, md + 13 * th], [mx - mw * 0.5, md + 9.5 * th]], LIP.lo);
      brush(g, [[l[0], l[1]], ...ln, [r[0], r[1]]], 5, P.ink, { a: 0.35, b: 0.35 });
    }
    if (sm > 0.55 || Math.abs(kir) > 0.3) for (const [q, s, v] of [[l, -1, Math.max(sm, -kir)], [r, 1, Math.max(sm, kir)]]) if (v > 0.5) brush(g, [[q[0] + s * 6, q[1] - 6], [q[0] + s * 9, q[1]], [q[0] + s * 6, q[1] + 5]], 3.4 * Math.min(1, v * 1.2), SK.sh, {});
    if (laugh > 0.3) for (const s of [-1, 1]) brush(g, [[X(s * 0.46), 42 + ty], [X(s * 0.62), 48 + ty], [X(s * 0.7), 60 + ty]], 3.6, SK.sh, { a: 0 });
    // the shadow side: one hard edge down the brow, the nose, the lips and the chin
    const dk = o.dark ?? 0.92;
    if (dk > 0) {
      const x = (lon, r) => X(lon * L, r), n = (d) => nx + d * L;
      const ed = [[x(-0.34), -150], [x(-0.36), -74 + ty], [x(-0.27), -40 + ty], [x(-0.12), -22 + ty], [x(-0.04, 104), 2 + ty], [n(2), 34 + ty * 1.2], [n(7), 50 + ty * 1.2, 1], [n(-13), 56 + ty * 1.2], [x(-0.22), 72 + ty], [x(-0.2), 88 + ty], [x(-0.1), 102 + ty], [x(-0.17), 126 + ty], [chin - 4 * L, 172]];
      g.save(); g.globalCompositeOperation = 'multiply'; g.beginPath(); I.trace(g, [...ed, [-L * 170, 170, 1], [-L * 170, -170, 1]]);
      if (o.patch !== false) I.trace(g, [[x(-0.27), 40 + ty, 1], [x(-0.42), 47 + ty], [x(-0.62), 37 + ty, 1], [x(-0.56), 60 + ty], [x(-0.36), 78 + ty, 1], [x(-0.3), 58 + ty]]);
      g.fillStyle = I.mix('#ffffff', o.shade || SHADE, dk); g.fill('evenodd'); g.restore();
    }
    // the hair's own shadow on her forehead
    g.save(); g.globalCompositeOperation = 'multiply'; shape(g, [[sq(-102), -30 + ty * 0.4], [sq(-70), -80 + ty * 0.4], [X(-0.1), -96 + ty * 0.4], [sq(70), -78 + ty * 0.4], [sq(102), -30 + ty * 0.4], [110, -170, 1], [-110, -170, 1]], '#c98552'); g.restore();
    g.restore();

    // ---- the curls in front: over the forehead from a side parting, and down past the temples
    const hy = ty * 0.35 + bnc * 0.6, sw = (x) => sq(x) + lag * 0.4, ps = L > 0 ? 1 : -1;
    const fr = [[sw(-118), 92], [sw(-104), 78], [sw(-106), 52], [sw(-99), 30], [sw(-103), 8], [sw(-98), -10], [sw(-92), -34], [sw(-88), -52], [sw(-70), -66], [sw(-58), -60], [sw(-42), -76], [sw(-26), -72], [sw(-8), -88], [sw(10), -98], [sw(30), -92], [sw(44), -80], [sw(60), -78], [sw(74), -62], [sw(88), -50], [sw(94), -30], [sw(100), -8], [sw(103), 14], [sw(99), 36], [sw(106), 58], [sw(103), 80], [sw(117), 92], [sw(132), 50], [sw(128), 0], [sw(122), -60], [sw(96), -126], [sw(44), -162], [sw(-20), -166], [sw(-84), -140], [sw(-120), -80], [sw(-128), -10], [sw(-132), 50]];
    shape(g, fr.map(([x, y]) => [x * (ps > 0 ? 1 : 1), y + hy]), P.ink);
    // single curls hanging loose on the forehead and at the cheeks
    const curl = (x, y, r, w, a0, a1, c) => { const q = []; for (let i = 0; i <= 8; i++) { const an = lerp(a0, a1, i / 8), rr = r * (1 - 0.32 * i / 8); q.push([sw(x) + Math.cos(an) * rr, y + hy + Math.sin(an) * rr]); } brush(g, q, w, c || P.ink, { a: 0.7, b: 0.15, peak: 0.3, m: 5 }); };
    curl(-34, -58, 19, 9, -2.6, 1.3); curl(24, -74, 17, 8, -2.4, 1.5); curl(66, -52, 15, 7.5, -2.2, 1.6); curl(-74, -40, 15, 8, -2.7, 1.0);
    curl(-104, 92, 16, 9, -1.9, 1.5); curl(105, 90, 14, 8, -1.3, -4.7);
    // the lamp in the curls
    if ((o.hairlight ?? 1) > 0) for (const [x, y, r, w, a0, a1] of [[88, -96, 17, 5, -1.9, 0.7], [62, -128, 18, 5, -2.2, 0.4], [104, -58, 15, 4.5, -1.6, 0.9], [36, -112, 15, 4, -2.3, 0.2], [74, -78, 12, 3.6, -1.9, 0.6], [16, -142, 16, 4, -2.4, 0.1], [112, -20, 13, 4, -1.5, 1.0]]) curl(x * L, y, r, w, L > 0 ? a0 : Math.PI - a0, L > 0 ? a1 : Math.PI - a1, I.mix(P.burnt, P.amber, 0.45 * (o.hairlight ?? 1)));

    // the lobe of the lit ear under the curls, and a gold hoop hanging from it
    if (L * sa < 0.3 && o.hoop !== false) { const lx = L * 94 + 5 * sa, ly = 88 + ty * 0.7; oval(g, lx, ly, 7.5, 9, SK.mid); g.strokeStyle = P.hot; g.lineWidth = 4; g.beginPath(); g.arc(lx + L, ly + 17, 11, 0, I.TAU); g.stroke(); }
    // ---- the glasses: round, thin, hers
    const gy = 4 + ty, R = 42, cs = eyes.map((e) => [X(e, 104), gy, R * lerp(0.62, 1, K(e)), R]);
    for (let i = 0; i < 2; i++) {
      const [cx, cyy, rx, ry] = cs[i];
      g.save(); g.beginPath(); g.ellipse(cx, cyy, rx, ry, 0, 0, I.TAU); g.clip();
      if (o.lens) o.lens(g, i, cx, cyy, rx, ry);
      const gl = o.glint ?? 0.5;                          // the lamp on the glass: two hard slanting bars
      if (gl > 0) { g.globalAlpha = 0.5 * gl; g.fillStyle = P.cream; g.beginPath(); const x0 = cx + L * rx * 0.32; g.moveTo(x0, cyy - ry * 1.1); g.lineTo(x0 + L * 13, cyy - ry * 1.1); g.lineTo(x0 - L * 17, cyy + ry * 1.1); g.lineTo(x0 - L * 30, cyy + ry * 1.1); g.fill(); g.beginPath(); g.moveTo(x0 + L * 21, cyy - ry * 1.1); g.lineTo(x0 + L * 26, cyy - ry * 1.1); g.lineTo(x0 - L * 4, cyy + ry * 1.1); g.lineTo(x0 - L * 9, cyy + ry * 1.1); g.fill(); g.globalAlpha = 1; }
      if (o.fog > 0) {                                    // breath of the tea: a white disc, which clears from the middle out
        g.globalAlpha = clamp(o.fog); g.beginPath(); g.rect(cx - R * 1.5, cyy - R * 1.5, R * 3, R * 3);
        const c = o.clear || 0; if (c > 0) { const q = []; for (let k = 0; k < 14; k++) { const an = k / 14 * I.TAU, rr = R * 1.5 * c * (1 + 0.16 * Math.sin(k * 2.3 + i) + 0.1 * Math.sin(k * 5.1)); q.push([cx + Math.cos(an) * rr, cyy + 4 + Math.sin(an) * rr]); } I.trace(g, q.reverse()); }
        g.fillStyle = '#f5e2c2'; g.fill('evenodd'); g.globalAlpha = 1;
      }
      g.restore();
    }
    g.lineCap = 'round';
    const rim = o.rim || P.ink, rw = o.rw || 6.5;
    for (const [i, s] of [[0, -1], [1, 1]]) { if (s * sa > 0.45) continue; const [cx, cyy, rx] = cs[i]; g.strokeStyle = rim; g.lineWidth = rw * 0.9; g.beginPath(); g.moveTo(cx + s * rx, cyy - 6); g.lineTo(sq(s * 101), cyy - 10); g.stroke(); }
    for (const [cx, cyy, rx, ry] of cs) { g.strokeStyle = rim; g.lineWidth = rw; g.beginPath(); g.ellipse(cx, cyy, rx, ry, 0, 0, I.TAU); g.stroke(); }
    g.strokeStyle = rim; g.lineWidth = rw; g.beginPath(); g.moveTo(cs[0][0] + cs[0][2], gy - 8); g.quadraticCurveTo(X(0, 112), gy - 17, cs[1][0] - cs[1][2], gy - 8); g.stroke();
    // the lamp along the lit side of each rim
    g.strokeStyle = P.hot; g.lineWidth = rw * 0.42;
    for (const [cx, cyy, rx, ry] of cs) { g.beginPath(); g.ellipse(cx, cyy, rx + 0.4, ry + 0.4, 0, L > 0 ? -1.15 : Math.PI - 0.15, L > 0 ? 0.15 : Math.PI + 1.15); g.stroke(); }
  }

  // the hair behind the neck: drawn first of all, with the same numbers the head gets
  function hairBack(g, o = {}) { cloud(g, { x: -10 * Math.sin(o.a || 0) + (o.lag || 0), y: (o.tip || 0) * 26 * 0.3 + (o.bounce || 0), L: o.light ?? 1, hl: o.hairlight ?? 1, rim2: o.rim2 }); }
  // o: { x, y, L: the lit side, hl: how much light, back: seen from behind }
  function cloud(g, o = {}) {
    const cx = o.x || 0, cy = -30 + (o.y || 0), L = o.L ?? 1, r = C.mulberry32(o.back ? 41 : 17), N = 21, col = o.col || P.ink, vv = o.vol || 1;
    if (vv !== 1) { g.save(); g.translate(cx, cy + 10); g.scale(vv, vv); g.translate(-cx, -cy - 10); cloud(g, { ...o, vol: 1 }); g.restore(); return; }
    // round curls all along the edge, some big, some small, over one dark mass
    oval(g, cx, cy, 134, 140, col);
    for (let i = 0; i < N; i++) {
      const an = -Math.PI / 2 + (i + 0.5 * (r() - 0.5)) * I.TAU / N, dn = Math.sin(an) > 0 ? 1.1 : 1, e = r();
      oval(g, cx + Math.cos(an) * (124 + 8 * r()) * (Math.sin(an) > 0.5 ? 0.92 : 1), cy + Math.sin(an) * (120 + 8 * r()) * dn, 22 + 13 * e, 21 + 12 * e, col);
    }
    const curl = (x, y, r0, w0, b0, b1, c) => { const q1 = 0.5 + 0.5 * Math.sin(x * 1.7 + y * 2.3), q2 = 0.5 + 0.5 * Math.sin(x * 3.1 - y * 1.1), r = r0 * (0.72 + 0.62 * q1), w = w0 * (0.7 + 0.6 * q2), a0 = b0 + 0.9 * (q2 - 0.5), a1 = b1 + 1.1 * (q1 - 0.5), k = []; for (let i = 0; i <= 8; i++) { const an = lerp(a0, a1, i / 8), rr = r * (1 - 0.3 * i / 8); k.push([cx + x + Math.cos(an) * rr, cy + y + Math.sin(an) * rr]); } brush(g, k, w, c, { a: 0.5, b: 0.1, peak: 0.35, m: 5 }); };
    const hl = o.hl ?? 1; if (hl <= 0) return;
    const rim = I.mix(P.burnt, P.amber, 0.55 * hl), in1 = I.mix(P.umber, P.burnt, 0.9 * hl), S = (a0) => (L > 0 ? a0 : Math.PI - a0);
    for (const [x, y, r, w, a0, a1] of [[108, -44, 22, 6.5, -1.7, 0.9], [94, -84, 21, 6.5, -2.0, 0.6], [64, -108, 21, 6, -2.3, 0.3], [116, 6, 21, 6.5, -1.4, 1.1], [106, 52, 19, 6, -1.2, 1.3], [28, -118, 19, 5, -2.5, 0.1]]) curl(x * L, y, r, w, S(a0), S(a1), rim);
    if (o.rim2 !== null) for (const [x, y, r, w, a0, a1] of [[-110, -42, 21, 5.5, -1.6, 0.8], [-95, -84, 20, 5.5, -1.9, 0.5], [-66, -112, 20, 5, -2.2, 0.2], [-117, 6, 20, 5.5, -1.3, 1.0], [-108, 52, 18, 5, -1.1, 1.2], [-92, 90, 15, 4.5, -0.8, 1.4]]) curl(x * L, y, r, w, L > 0 ? Math.PI - a0 : a0, L > 0 ? Math.PI - a1 : a1, o.rim2 || '#274a73');
    if (o.back) for (const [x, y, r, w, a0, a1] of [[92, -20, 24, 5.5, -1.7, 1.0], [84, 34, 23, 5, -1.4, 1.3], [58, -76, 24, 5.5, -2.1, 0.6], [44, -24, 24, 4.5, -1.8, 0.9], [38, 32, 23, 4.5, -1.5, 1.2], [60, 82, 21, 4.5, -1.1, 1.5], [8, -92, 22, 4.5, -2.3, 0.3], [2, 0, 23, 4, -1.8, 0.8], [14, 74, 21, 4, -1.3, 1.3], [-34, -54, 22, 3.5, -2.1, 0.5], [-30, 40, 21, 3.5, -1.6, 0.9]]) curl(x * L, y, r, w, S(a0), S(a1), in1);
  }

  // the jumper without its arms: V-necked, loose, turning over the chest from light into shade, the edge between them feathered like ink
  function jumper(g, o = {}) {
    const L = o.light ?? 1, br = o.br || 0, lo = o.low ?? 900, w = o.w ?? 232;
    const out = [[-66, 180], [0, 196], [66, 180], [122, 206], [176, 238], [w - 26, 286], [w - 10, 352], [w - 2, 520], [w, lo, 1], [-w, lo, 1], [-w + 2, 520], [-w + 10, 352], [-w + 26, 286], [-176, 238], [-122, 206]].map(([x, y, c]) => [x, y - br * (y < 400 ? 1 : 0), c]);
    const edge = [[-34, 170], [-4, 262], [22, 326], [44, 384], [30, 446], [6, 508], [20, 600], [10, Math.max(640, lo) + 20]].map(([x, y]) => [x * L, y]);
    g.save(); g.beginPath(); I.trace(g, out); g.fillStyle = P.red; g.fill(); g.clip();
    shape(g, [...edge.map((p, i) => (i === 7 ? [...p, 1] : p)), [-300 * L, Math.max(640, lo) + 20, 1], [-300 * L, 150, 1]], RD.sh);
    for (const [x, y, x1, y1, x2, y2, w1] of [[36, 366, 88, 384, 150, 366, 9], [30, 432, 74, 456, 118, 456, 8], [12, 566, 60, 590, 122, 578, 9]]) brush(g, [[x * L, y], [x1 * L, y1], [x2 * L, y2]], w1, RD.fold, { a: 0.7, b: 0, peak: 0.25 });
    brush(g, [[78 * L, 222], [112 * L, 296], [104 * L, 372]], 10, RD.fold, {}); brush(g, [[150 * L, 268], [176 * L, 348], [170 * L, 480], [180 * L, 660]], 11, RD.fold, { a: 0, b: 0.3 }); brush(g, [[62 * L, 440], [116 * L, 462], [182 * L, 436]], 10, RD.fold, { a: 0, b: 0 }); brush(g, [[96 * L, 500], [128 * L, 560], [120 * L, 640]], 9, RD.fold, {});
    brush(g, [[-84 * L, 232], [-112 * L, 306], [-104 * L, 384]], 9, P.red3, {}); brush(g, [[-154 * L, 272], [-180 * L, 352], [-174 * L, 484], [-184 * L, 660]], 10, P.red3, { a: 0, b: 0.3 });
    g.restore();
  }
  // the neck, the collarbones and the V of the jumper, drawn after the jumper and before the head
  function neck(g, o = {}) {
    const L = o.light ?? 1, a = o.a || 0, x = 12 * Math.sin(a);
    brush(g, [[-76, 186], [-60, 164], [0, 152], [60, 164], [76, 186]], 19, P.red3, { a: 0.8, b: 0.8 });
    const n = [[x - 47, 84, 1], [x + 47, 84, 1], [49, 146], [56, 172], [70, 184, 1], [36, 234], [0, 272, 1], [-36, 234], [-70, 184, 1], [-56, 172], [-49, 146]];
    g.save(); g.beginPath(); I.trace(g, n); g.fillStyle = SK.lit; g.fill(); g.clip();
    brush(g, [[L * 12, 219], [L * 34, 211], [L * 72, 197]], 5, SK.sh, { a: 0.5, b: 0 }); brush(g, [[-L * 12, 219], [-L * 34, 211], [-L * 72, 197]], 5, SK.sh, { a: 0.5, b: 0 }); brush(g, [[L * 43, 128], [L * 30, 176], [L * 9, 216]], 4.5, SK.sh, { a: 0, b: 0.5 });
    g.globalCompositeOperation = 'multiply';
    shape(g, [[x - 100, 60, 1], [x + 100, 60, 1], [x + L * 52, 124], [x + L * 27, 158], [L * 12, 206], [L * 4, 240], [L * 6, 290, 1], [-L * 110, 290, 1]], o.shade || SHADE); g.restore();
    const v = (s) => [[s * 66, 168], [s * 72, 186], [s * 42, 232], [0, 270]];
    brush(g, v(-L), 17, P.red3, { a: 0.8, b: 1 }); brush(g, v(L), 17, RD.fold, { a: 0.8, b: 1 }); brush(g, v(L).map(([x1, y]) => [x1 + 3 * L, y - 3]), 8, P.red, { a: 0.6, b: 0.6 });
  }
  // a sleeve from the shoulder over the elbow to the cuff: one smooth tube that thins towards the wrist
  function sleeve(g, sh, el, wr, w0, w1, w2, col) {
    const q = I.walk([sh, el, wr], 14), n = q.length - 1, Lf = [], Rt = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = q[Math.max(0, i - 1)], r = q[Math.min(n, i + 1)], dx = r[0] - p[0], dy = r[1] - p[1], d = Math.hypot(dx, dy) || 1, h = (u < 0.5 ? lerp(w0, w1, u * 2) : lerp(w1, w2, u * 2 - 1)) / 2;
      Lf.push([q[i][0] - dy / d * h, q[i][1] + dx / d * h]); Rt.push([q[i][0] + dy / d * h, q[i][1] - dx / d * h]);
    }
    g.beginPath(); [...Lf, ...Rt.reverse()].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = col; g.fill();
  }
  // an arm with a corner at the elbow: two straight tapered pieces and the joint between them
  function limb(g, a, b, c, w0, w1, w2, col) {
    const seg = (p, q, h0, h1) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; I.flat(g, [[p[0] + nx * h0, p[1] + ny * h0], [q[0] + nx * h1, q[1] + ny * h1], [q[0] - nx * h1, q[1] - ny * h1], [p[0] - nx * h0, p[1] - ny * h0]], col); };
    oval(g, a[0], a[1], w0 / 2, w0 / 2, col); seg(a, b, w0 / 2, w1 / 2); oval(g, b[0], b[1], w1 / 2, w1 / 2, col); seg(b, c, w1 / 2, w2 / 2);
  }
  // an arm with its sleeve pushed up over the elbow: red to the cuff, bare forearm to the wrist
  // o: { lit, k: scale, w: [shoulder, elbow, forearm, wrist], cuff: where the sleeve stops along the forearm, col }
  function arm(g, sh, el, wr, o = {}) {
    const lit = o.lit !== false, k = o.k || 1, w = (o.w || [92, 84, 66, 50]).map((v) => v * k), cu = o.cuff ?? 0.28, col = o.col || (lit ? P.red : '#6a1713'), fold = lit ? RD.fold : P.red3;
    const dx = wr[0] - el[0], dy = wr[1] - el[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, at = (t, h) => [el[0] + dx * t + nx * h, el[1] + dy * t + ny * h], dn = ny >= 0 ? 1 : -1;
    const fa = [at(cu - 0.12, w[2] * 0.54), at(0.5, w[2] * 0.48), at(0.8, w[3] * 0.54), at(1.04, w[3] * 0.5), at(1.04, -w[3] * 0.5), at(0.8, -w[3] * 0.54), at(0.5, -w[2] * 0.47), at(cu - 0.12, -w[2] * 0.52)];
    if (o.over) limb(g, sh, el, el, w[0], w[1], w[1], col);          // the forearm comes back up in front of the upper arm, so that goes down first
    g.save(); g.beginPath(); I.trace(g, fa); g.fillStyle = lit ? SK.lit : '#f2bd80'; g.fill(); g.clip();
    shape(g, [at(-0.1, dn * w[2] * 0.12), at(0.5, dn * w[2] * 0.16), at(1.1, dn * w[3] * 0.1), at(1.1, dn * w[2]), at(-0.1, dn * w[2])], lit ? '#eeb06c' : '#d98f50'); shape(g, [at(cu - 0.14, w[2]), at(cu + 0.1, w[2] * 0.7), at(cu + 0.13, 0), at(cu + 0.1, -w[2] * 0.7), at(cu - 0.14, -w[2])], lit ? '#c8743a' : '#a45a30'); g.restore();
    oval(g, wr[0], wr[1], w[3] * 0.5, w[3] * 0.5, lit ? SK.lit : '#f2bd80');
    const c = at(cu, 0); if (o.over) limb(g, el, el, c, w[1], w[1], w[1] * 0.9, col); else limb(g, sh, el, c, w[0], w[1], w[1] * 0.9, col);
    const e0 = 10 * k / d; for (const [t, q, b] of [[cu + 0.2 * e0, 0.45, 9], [cu - 0.9 * e0, 0.36, 5]]) brush(g, [at(t - 0.2 * e0, w[1] * q), at(t + 0.5 * e0, w[1] * 0.12), at(t + 0.45 * e0, -w[1] * 0.16), at(t - 0.2 * e0, -w[1] * q)], b * k, fold, { a: 0.3, b: 0.3, m: 6 });
    if (o.body) { const q = o.body; brush(g, [[sh[0] - q * w[0] * 0.44, sh[1] + 0.1 * (el[1] - sh[1])], [(sh[0] + el[0]) / 2 - q * (w[0] + w[1]) * 0.245, (sh[1] + el[1]) / 2], [el[0] - q * w[1] * 0.47, el[1] - 0.06 * w[1]]], 7 * k, fold, { a: 0, b: 0.2 }); }
  }
  // fingers as an inker draws them: one flat shape, then parted by lines that start at the tips and fade towards the knuckles
  // F: [[knuckle, joint, tip, thickness], …] from the top one down
  function fingers(g, F, sk, ln, nail, o = {}) {
    const lw = o.lw || 2.8;
    for (const [a, b, c, w] of F) { brush(g, [a, b, c], w, sk, { a: 1, b: 0.82, peak: 0.3, m: 8 }); oval(g, c[0], c[1], w * 0.41, w * 0.41, sk); }
    F.forEach(([a, b, c, w], i) => {
      const n = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], d = Math.hypot(x, y) || 1, s = x < 0 ? -1 : 1; return [-y / d * s, x / d * s, x / d, y / d]; }, u = n(b, c), v = n(a, b), h = w * 0.46;
      if (i < F.length - 1 || o.last) brush(g, [[c[0] + u[2] * w * 0.4, c[1] + u[3] * w * 0.4 + u[1] * 1], [c[0] + u[0] * h * 0.86 + u[2] * w * 0.12, c[1] + u[1] * h * 0.86 + u[3] * w * 0.12], [b[0] + (u[0] + v[0]) * h * 0.52, b[1] + (u[1] + v[1]) * h * 0.52], [lerp(b[0], a[0], 0.75) + v[0] * h, lerp(b[1], a[1], 0.75) + v[1] * h]], lw, ln, { a: 0.3, b: 0, peak: 0.3, m: 8 });
      if (o.joints !== false) brush(g, [[b[0] + v[0] * -h * 0.5, b[1] + v[1] * -h * 0.5], [b[0] - u[2] * 1.6, b[1]], [b[0] + v[0] * h * 0.3, b[1] + v[1] * h * 0.3]], lw * 0.55, ln, { a: 0, b: 0, m: 4 });
      if (nail) { const an = Math.atan2(u[3], u[2]); oval(g, c[0] + u[2] * w * 0.06, c[1] + u[3] * w * 0.06 - 0.5, w * 0.29, w * 0.23, nail, an); }
    });
  }
  // one finger: a tapered shape from the knuckle to the tip, with a shadow line under it and a nail
  function finger(g, a, b, c, w, col, line, nail, ow = 1.7) {
    brush(g, [a, b, c], w + 2 * ow, line, { a: 1, b: 0.72, peak: 0.25, m: 6 }); g.lineCap = 'round';
    const an = Math.atan2(c[1] - b[1], c[0] - b[0]); oval(g, c[0], c[1], w * 0.36 + ow, w * 0.36 + ow, line);
    brush(g, [a, b, c], w, col, { a: 1, b: 0.7, peak: 0.25, m: 6 }); oval(g, c[0], c[1], w * 0.35, w * 0.35, col);
    if (nail) oval(g, c[0] - Math.cos(an) * w * 0.02, c[1] - Math.sin(an) * w * 0.02, w * 0.27, w * 0.2, nail, an);
  }
  // a hand round the outside of the book, seen from the cover's side. s: 1 the picture's right; (x, y): the cover's edge; lit: false for the shade across it
  function bookHand(g, x, y, s, lit = true) {
    const q = (dx, dy) => [x + s * dx, y + dy], draw = (h) => {
      shape(h, [q(-8, -38), q(14, -45), q(36, -32), q(47, 0), q(62, 40), q(78, 74), q(56, 92), q(30, 78), q(14, 58), q(-8, 48), q(-12, 6)], SK.lit);
      fingers(h, [[q(16, -24), q(-20, -32), q(-54, -39), 18.5], [q(19, -2), q(-22, -8), q(-69, -12), 19.5], [q(18, 20), q(-20, 16), q(-62, 16), 19], [q(13, 40), q(-16, 39), q(-44, 43), 16]], SK.lit, '#8a3c20', NAIL[0], { last: true });
      brush(h, [q(26, -28), q(35, 4), q(28, 42)], 4.5, '#e39a58', { a: 0, b: 0 });
    };
    if (lit) draw(g); else I.shaded(g, draw, [q(70, -80), q(-6, -70), q(-24, -30), q(-12, 4), q(-26, 34), q(-8, 80), q(70, 80)], 'rgba(196,112,52,0.5)');
  }
  // two fingers and a thumb on the corner of a page; (x, y): the corner
  function pinch(g, x, y) {
    shape(g, [[x + 16, y + 2], [x + 42, y - 6], [x + 66, y + 14], [x + 74, y + 48], [x + 56, y + 70], [x + 28, y + 62], [x + 14, y + 34]], SK.lit);
    fingers(g, [[[x + 40, y + 10], [x + 20, y - 6], [x - 6, y - 3], 18.5], [[x + 42, y + 28], [x + 18, y + 14], [x - 2, y + 17], 18.5], [[x + 42, y + 46], [x + 24, y + 36], [x + 8, y + 40], 17]], SK.lit, '#8a3c20', NAIL[0], { last: true });
  }
  function reading(g, o = {}) {
    const L = 1, br = (o.breath || 0) * 3, pg = o.page ?? 0;            // pg 0 → 1: one page goes over
    const lean = (fn) => { g.save(); g.translate(0, 120); g.rotate(o.tilt || 0); g.translate(0, -120); fn(); g.restore(); };
    lean(() => hairBack(g, { light: L, ...o.head }));
    body(g, () => { jumper(g, { light: L, br, low: 660, w: 222 }); neck(g, { ...o.head, light: L }); });
    lean(() => head(g, { light: L, ...o.head, back: false }));
    g.save(); g.translate(0, BY); g.scale(BK, BK); g.translate(0, -BY);
    const bk = [0, 418 - br], off = o.off || 0;
    // the lit hand, off the cover: out past its edge, then behind the book to the corner of the page and across with it
    const A = 0.3, slide = 104 * I.smooth(off / A);        // first it slides out past the edge of the cover, then it goes round behind
    if (off > A) {
      const th = Math.PI * pg, sn = Math.sin(th), T = [Math.cos(th) * 152, bk[1] - 96 - 70 * sn], e = I.smooth((off - A) / (1 - A)), out = [206, bk[1] + 14], c = [lerp(out[0], T[0], e), lerp(out[1], T[1], e) - 26 * Math.sin(Math.PI * e)];
      arm(g, [176, 284 - br], [lerp(282, 256, e), lerp(618, 566, e)], [c[0] + 64, c[1] + 62], { body: 1, cuff: 0.3, over: true }); pinch(g, c[0], c[1]);
    }
    // the pages, seen over the top of the covers, and the one that's turning
    g.save(); g.translate(bk[0], bk[1]);
    shape(g, [[-158, -92, 1], [-120, -110], [-50, -116], [0, -98, 1], [50, -116], [120, -110], [158, -92, 1], [150, -70, 1], [-150, -70, 1]], P.cream);
    shape(g, [[-158, -92, 1], [-120, -110], [-50, -116], [0, -98, 1], [0, -70, 1], [-150, -70, 1]], '#b0683a');
    if (pg > 0 && pg < 1) {                                // one page going over: its free edge leads, its belly lags, so it never thins to a line
      const th = Math.PI * pg, sn = Math.sin(th), T = [Math.cos(th) * 152, -96 - 70 * sn], mid = [T[0] * 0.5 + 34 * sn, (-97 + T[1]) / 2 - 14 * Math.abs(Math.cos(th)) - 4], col = pg < 0.52 ? '#fff6e2' : '#e0a869';
      I.flat(g, [[0, -97], T, [T[0] + 3 * Math.sign(T[0]), -74], [0, -74]], col);
      g.beginPath(); g.moveTo(0, -80); g.lineTo(0, -97); g.quadraticCurveTo(mid[0], mid[1], T[0], T[1]); g.closePath(); g.fillStyle = col; g.fill();
    }
    // the covers: the spine is nearest us
    const cov = (s, col) => I.flat(g, [[s * 9, -96], [s * 166, -86], [s * 166, 104], [s * 9, 120]], col);
    cov(-1, '#13233f'); cov(1, '#2f5c94'); I.flat(g, [[-10, -97], [10, -97], [10, 121], [-10, 121]], '#1d3a63');
    brush(g, [[30, -78], [30, 0], [30, 100]], 3, '#5d8fc4', { a: 1, b: 1 }); brush(g, [[146, -72], [146, 10], [146, 86]], 3, '#5d8fc4', { a: 1, b: 1 });
    g.restore();
    // arms and hands: elbows out, sleeves pushed up, the hands on the covers. off: 0..1 the lit hand leaves the cover (it goes behind the book to turn the page)
    for (const s of [-1, 1]) {
      if (s > 0 && off > A) continue; const d = s > 0 ? slide : 0, by = bk[1] + 40 - 0.06 * d, rest = [s * 226 + d, by + 78];
      arm(g, [s * 176, 284 - br], [s * 266 + 0.25 * d, 618], rest, { lit: s > 0, body: s, cuff: 0.2 }); bookHand(g, s * 162 + d, by, s, s > 0);
    }
    g.restore();
  }
  // the torso, front on, with no arms; o: { light, a (the head's turn), breath, low: how far down it goes }
  function bust(g, o = {}) {
    const L = o.light ?? 1;
    if (o.head) hairBack(g, o.head);
    body(g, () => { jumper(g, { light: L, br: (o.breath || 0) * 3, low: o.low ?? 900, w: o.w }); neck(g, { a: o.a, light: L }); });
  }
  // the mug and the two hands round it; k: 0 closed on it … 1 open, sliding away. Units: head units, the origin in the middle of the mug
  const MUG = { w: 50, h: 58 };
  function mug(g, o = {}) {
    const { w, h } = MUG, L = o.light ?? 1;
    g.lineCap = 'round'; for (const [lw, c, dx] of [[15, '#234876', 0], [5, '#7fa8d6', 2]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(w - 6, -34); g.bezierCurveTo(w + 44 + dx, -40, w + 44 + dx, 34, w - 10, 30); if (lw > 6) g.stroke(); }
    const cup = () => { g.beginPath(); g.moveTo(-w, -h); g.lineTo(w, -h); g.lineTo(w - 4, h - 15); g.quadraticCurveTo(w - 5, h, w - 20, h); g.lineTo(-w + 20, h); g.quadraticCurveTo(-w + 5, h, -w + 4, h - 15); g.closePath(); };
    cup(); g.fillStyle = '#2f5c94'; g.fill(); g.save(); cup(); g.clip();
    I.flat(g, L > 0 ? [[-w, -h], [-w * 0.15, -h], [-w * 0.2, h], [-w, h]] : [[w, -h], [w * 0.15, -h], [w * 0.2, h], [w, h]], '#1a3459'); g.restore();
    oval(g, 0, -h, w, 9, '#8fb4de'); oval(g, 0, -h + 1, w - 6, 6, '#5a2712');
    brush(g, [[L * (w - 9), -h + 16], [L * (w - 10), 0], [L * (w - 14), h - 16]], 5, '#7fa8d6', { a: 0, b: 0 });
  }
  // k: 0 holding it … 1 let go, opening away. The shade falls across both hands from the same side
  const WR = { l: [-122, 98], r: [140, 100] };             // where the two wrists are, from the middle of the mug
  function thumbs(g, o = {}) {                             // drawn before the mug: short, thick, on her side of it
    const k = o.k || 0, d = 46 * k; shape(g, [[-62 - d, -34], [-66 - d, -58], [-52 - d, -76], [-30 - d, -76], [-22 - d, -62], [-30 - d, -44]], SK.lit); const e = d * 0.8; shape(g, [[116 + e, -24], [112 + e, -46], [92 + e, -60], [60 + e, -75], [36 + e, -78], [25 + e, -66], [34 + e, -53], [62 + e, -46], [84 + e, -34], [96 + e, -14]], SK.lit); brush(g, [[60 + e, -46], [78 + e, -37], [92 + e, -22]], 3, '#8a3c20', { a: 0, b: 0 });
  }
  // k: 0 holding it … 1 let go; pin: 0..1 her little finger slips under the cup, so that it lands on her and not on the table
  function mugHands(g, o = {}) {
    const k = o.k || 0, d = 46 * k, sk = SK.lit, md = '#eeb06c', ln = '#8a3c20', nl = NAIL[0], r = 16 * k, pn = o.pin || 0, m = (a, b) => [lerp(a[0], b[0], pn), lerp(a[1], b[1], pn)];
    const p = (x, y) => [x - d, y], q = (x, y) => [x + d * 0.8, y];
    // the hand that goes round it, from the left
    const aw = o.away || 0, s1 = Math.min(1, aw / 0.55), s2 = Math.max(0, (aw - 0.55) / 0.45), mm = (a, b) => [lerp(b[0], a[0], s2), lerp(b[1], a[1], s2)], L4 = pn > 0 ? [mm(p(-68, 30), m(p(-68, 30), p(-72, 40))), mm(p(-36, 30), m(p(-36, 30), p(-46 - 8 * s1, 64 - 2 * s1))), mm(p(-4 - r, 34), m(p(-4 - r, 34), p(2 - 30 * s1, 71 - 2 * s1))), 16.5] : [p(-68, 30), p(-36, 30), p(-4 - r, 34), 16.5];
    I.shaded(g, (h) => shape(h, [p(-46, -44), p(-66, -52), p(-88, -40), p(-106, -4), p(-128, 52), p(-148, 92), p(-128, 124), p(-98, 116), p(-78, 80), p(-58, 56), p(-44, 32), p(-42, -14)], sk), [p(-98, -24), p(-109, 0), p(-130, 54), p(-149, 92), p(-128, 125), p(-116, 104), p(-108, 58), p(-94, 14)], md);
    fingers(g, [L4], sk, ln, nl, { last: true }); fingers(g, [[p(-72, -32), p(-36, -38), p(10 - r, -34), 19.5], [p(-76, -10), p(-34, -15), p(26 - r, -12), 20.5], [p(-74, 12), p(-34, 9), p(17 - r, 12), 19.5]], sk, ln, nl, { last: true });
    // through the handle: the fingers come over its outside edge and go in behind it, so there are no fingertips to see
    I.shaded(g, (h) => shape(h, [q(92, -48), q(114, -44), q(134, -18), q(140, 20), q(156, 62), q(166, 98), q(142, 122), q(112, 106), q(98, 62), q(86, 40), q(84, -20)], sk), [q(128, -26), q(135, -14), q(141, 20), q(157, 62), q(167, 98), q(143, 123), q(136, 100), q(134, 58), q(124, 14)], md);
    fingers(g, [[q(120, -24), q(100, -31), q(78, -24), 19.5], [q(126, -3), q(104, -9), q(76, -3), 20.5], [q(124, 18), q(102, 13), q(77, 18), 19.5], [q(114, 37), q(98, 34), q(80, 38), 16.5]], sk, ln, k > 0.4 ? nl : null, { last: true, joints: false });
    for (const [x, y] of [[103, -28], [107, -6], [105, 16], [100, 36]]) brush(g, [q(x, y - 6), q(x - 2, y), q(x, y + 5)], 1.8, ln, { a: 0, b: 0, m: 4 });
  }
  // her at the counter, front on, the mug at height my (290 at her chest, 108 at her lips); her elbows come up with it
  function withMug(g, o = {}) {
    const my = o.my ?? 290, up = clamp((290 - my) / 198), L = o.head.light ?? 1, br = (o.breath || 0) * 2.4;
    bust(g, { a: o.head.a, light: L, breath: o.breath, head: o.head });
    head(g, { ...o.head, back: false });
    g.save(); g.translate(0, BY); g.scale(BK, BK); g.translate(0, -BY);
    const mx = 4 + 14 * Math.sin(o.head.a || 0) * up, el = (s) => [s * lerp(232, 246, up), lerp(528, 462, up)];
    // the arms' own shadow on her chest, then the arms
    for (const s of [-1, 1]) { const e = el(s), w = [mx + s * 126, my + 96]; brush(g, [[e[0] - s * 30, e[1] + 26], [(e[0] + w[0]) / 2 - s * 6, (e[1] + w[1]) / 2 + 34], [w[0] - s * 30, w[1] + 40]], 40, s === L ? RD.fold : '#430d10', { a: 0.5, b: 0.2 }); }
    for (const s of [-L, L]) { const w0 = s > 0 ? WR.r : WR.l; arm(g, [s * 176, 284 - br], el(s), [mx + w0[0], my + w0[1]], { lit: s === L, w: [92, 82, 62, 48], body: s }); }
    g.save(); g.translate(mx, my); g.rotate(-0.05 * up); thumbs(g, {}); mug(g, { light: L }); mugHands(g, { light: L }); g.restore();
    g.restore();
  }
  // from behind: hair swept up to the bun, one ear, the glasses' arm; rim: the lit side (1 right, -1 left)
  function back(g, o = {}) {
    const L = o.light ?? -1, rc = o.rim || P.amber;
    shape(g, [[-46, 60, 1], [46, 60, 1], [50, 150], [70, 210, 1], [-70, 210, 1], [-50, 150]], '#8a3f20');
    shape(g, [[-300, 700, 1], [-268, 330], [-196, 246], [-80, 190], [0, 178], [80, 190], [196, 246], [268, 330], [300, 700, 1]], o.cloth || RD.sh);
    brush(g, [[L * 78, 196], [L * 190, 246], [L * 262, 330], [L * 288, 520], [L * 296, 700]], 16, P.red, { a: 0.3, b: 0.6 });
    brush(g, [[-74, 190], [0, 216], [74, 190]], 26, P.red3, { a: 0.8, b: 0.8 });
    cloud(g, { L, back: true, hl: o.hl ?? 1 });
  }
  // in profile, looking to the picture's left; o: { look: 0 ahead … 1 back over her shoulder, lid, brow, hl, neck: false for none, smile }. Head units
  function profile(g, o = {}) {
    const L = 1, sm = o.smile || 0;
    cloud(g, { x: 34 - 60 * (1 - (o.vol || 1)), y: 0, L: o.hlSide ?? 1, hl: o.hl ?? 1, rim2: o.rim2, vol: o.vol });
    if (o.neck !== false) {
      const N = [[-22, 96, 1], [44, 70, 1], [54, 150], [72, 214, 1], [-30, 214, 1], [-14, 158]];
      shape(g, N, o.skin || SK.lit); g.save(); g.beginPath(); I.trace(g, N); g.clip(); g.globalCompositeOperation = 'multiply'; shape(g, [[-40, 70, 1], [80, 60, 1], [80, 220, 1], [30, 220, 1], [16, 170], [-34, 146, 1]], SHADE); g.restore();
    }
    const F = [[6, -140, 1], [-52, -120], [-83, -84], [-91, -46], [-86, -22], [-91, -4], [-108, 33], [-112, 44], [-104, 53], [-94, 60], [-101, 74], [-104, 83], [-94, 88], [-101, 97], [-94, 109], [-93, 124], [-78, 140], [-42, 134], [14, 104], [44, 58], [60, 0, 1]];
    g.save(); g.beginPath(); I.trace(g, F); g.fillStyle = SK.lit; g.fill(); g.clip();
    shape(g, [[-90, 87], [-103, 77], [-104, 85, 1], [-101, 98], [-92, 106], [-86, 96]], LIP.lo); shape(g, [[-88, 88, 1], [-101, 72], [-106, 84, 1]], LIP.up);
    g.globalCompositeOperation = 'multiply'; shape(g, [[70, -150, 1], [34, -150, 1], [16, -60], [8, 10], [18, 62], [-14, 108], [-44, 160, 1], [80, 160, 1]], SHADE); shape(g, [[-110, 48, 1], [-93, 58, 1], [-76, 54], [-88, 44]], SHADE); g.restore();
    const lid = o.lid ?? 1;
    shape(g, [[-83, 0 + 3 * (1 - lid), 1], [-72, -10 * lid], [-54, -5], [-47, 3, 1], [-63, 8]], '#fff6e2'); oval(g, -74 + 17 * (o.look || 0), -1, 6.4, 8, P.ink);
    brush(g, [[-88, 1], [-73, -12 * lid], [-53, -7], [-38, 0]], 7.5, P.ink, { a: 0.7, b: 0.3 }); brush(g, [[-91, -36 - (o.brow || 0)], [-70, -44 - (o.brow || 0)], [-36, -36]], 10, P.ink, { a: 0.7, b: 0.1, peak: 0.3 });
    brush(g, [[-102, 87], [-86, 88 - 3 * sm], [-70, 85 - 9 * sm]], 5, P.ink, { a: 0.3, b: 0.1 });
    // curls over the brow and the cheek
    for (const [x, y, r] of [[-30, -122, 34], [6, -110, 34], [-54, -104, 20], [18, -62, 30], [30, -20, 30], [38, 24, 28], [34, 66, 24], [22, 98, 18]]) oval(g, x, y, r, r, P.ink);
    if (o.hoop !== false) { g.strokeStyle = P.hot; g.lineWidth = 5; g.beginPath(); g.arc(12, 122, 11, 0, I.TAU); g.stroke(); }
    // glasses, side on
    g.strokeStyle = P.ink; g.lineWidth = 7; g.beginPath(); g.ellipse(-72, 5, 23, 42, 0, 0, I.TAU); g.stroke(); g.beginPath(); g.moveTo(-49, -6); g.lineTo(20, -10); g.stroke(); g.strokeStyle = P.hot; g.lineWidth = 3; g.beginPath(); g.ellipse(-72, 5, 23.5, 42.5, 0, -2.4, -0.9); g.stroke();
  }
  // ------------------------------------------------------------------ her whole figure: 168 cm, seven and a half heads. Units: 1 = 1 cm, y down
  const HU = 0.0791;                                       // one head unit in centimetres: 22 cm from her chin to the top of her skull
  const J = ['#2f5c94', '#16294a'];                        // jeans, lit and in the shade
  // from the side, facing left, a hand out in front of her; the origin on the floor under her
  // o: { tip: [x, y] her fingertip, look, lid, brow, up: 0..1 on her toes }
  function stand(g, o = {}) {
    const tp = o.tip || [-50, -115], up = 1.6 * (o.up || 0), SH = [0.6 - 45 * (o.lean || 0), -133 - up];
    // the far leg: bent, half a step ahead, the heel up
    shape(g, [[-9, -92], [-15.6, -72], [-18.6, -54], [-17.2, -46], [-15, -36], [-12.6, -22], [-12, -10.4, 1], [-4.2, -10.4, 1], [-3.4, -24], [-3.6, -36], [-7, -48], [-2, -66], [5, -84], [6, -94]], J[1]);
    shape(g, [[-12, -11], [-4.4, -11], [-3.6, -7], [-6, -3.6], [-14, -1.8], [-22.6, 0.2], [-25.4, -1.2], [-22, -4.6], [-15, -7.4]], '#8d8f9c');
    // the near leg: straight, her weight on it; a full thigh, a knee, a calf
    const leg = [[-9.8, -92], [-11, -78], [-9.4, -62], [-7, -50], [-6.8, -43], [-6.2, -34], [-4.8, -20], [-4.4, -8.6, 1], [5.6, -8.6, 1], [7.4, -20], [9.8, -34], [7, -47], [10, -61], [14.4, -76], [16.6, -90]];
    g.save(); g.beginPath(); I.trace(g, leg); g.fillStyle = J[0]; g.fill(); g.clip(); shape(g, [[6, -96, 1], [4, -72], [1.4, -50], [3.8, -34], [2.2, -8, 1], [24, -8, 1], [24, -96, 1]], J[1]); brush(g, [[-6.6, -49], [-1.6, -46.4], [3, -48.4]], 1, J[1], { a: 0, b: 0, m: 5 }); brush(g, [[-4.8, -10.8], [0.6, -10], [6, -10.8]], 2.6, '#4a78b4', { a: 0.8, b: 0.8, m: 4 }); g.restore();
    shape(g, [[-3.6, -9], [5, -9], [6.6, -5], [6.2, -0.4, 1], [-6, 0.3], [-16, 0.3], [-18.4, -1.4], [-15, -4.6], [-8, -6.4]], P.cream); brush(g, [[-17.8, -0.2], [-6, 0.2], [6, 0]], 1.4, '#a5763f', { a: 0.6, b: 0.6, m: 4 }); shape(g, [[-3.4, -9.8], [4.8, -9.8], [5.2, -7.2], [-4.6, -7]], SK.lit);
    const ln = o.lean || 0; g.save(); g.translate(0, -up); g.translate(2, -88); g.rotate(-ln); g.translate(-2, 88);
    // the jumper: over the chest, in at the waist, and it stops at her hips
    const T = [[-5.6, -143], [-9, -136.4], [-13.2, -129], [-15, -121.6], [-13.4, -114], [-10.4, -106], [-10.8, -97], [-12.6, -88.6, 1], [16.8, -89.4, 1], [14.6, -98], [10.2, -107], [10.8, -119], [11.6, -129], [9.4, -137.6], [6.8, -143.4]];
    g.save(); g.beginPath(); I.trace(g, T); g.fillStyle = P.red; g.fill(); g.clip();
    shape(g, [[4, -146, 1], [3.4, -128], [1.6, -118], [2.6, -108], [5, -99], [3.4, -86, 1], [30, -86, 1], [30, -146, 1]], RD.sh); for (const [x, y, x1, y1, x2, y2] of [[2.4, -117, -2, -115, -6, -116.4], [3, -106, -1.6, -103.4, -6, -104.4]]) brush(g, [[x, y], [x1, y1], [x2, y2]], 1.6, RD.sh, { a: 1, b: 0, peak: 0.1, m: 6 });
    brush(g, [[-13, -90.6], [2, -89.4], [17, -91]], 3.6, RD.fold, { a: 0.9, b: 0.9 }); brush(g, [[3.4, -89.6], [10, -90], [17, -91]], 3.8, P.red3, { a: 0.9, b: 0.9 }); g.restore();
    g.save(); g.translate(-0.2, -157.4); g.scale(HU * 0.97, HU * 0.97); profile(g, { look: o.look, lid: o.lid ?? 1.05, brow: o.brow || 0, hl: o.hl, vol: 0.97 }); g.restore();
    brush(g, [[-7, -141.6], [0, -138.8], [8.6, -143.2]], 3.4, RD.fold, { a: 0.8, b: 0.8 });
    g.restore();
    // the near arm: the sleeve pushed up, a bare forearm, one finger on the switch
    const wr = [tp[0] + 16.6, tp[1] + 3.4], dx = wr[0] - SH[0], dy = wr[1] - SH[1], A = 27.6, B = 24, d = Math.min(A + B - 0.4, Math.hypot(dx, dy)), c = clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1), an = Math.atan2(dy, dx) - Math.acos(c), el = [SH[0] + Math.cos(an) * A, SH[1] + Math.sin(an) * A];
    arm(g, SH, el, wr, { k: 0.128, w: [92, 78, 62, 45], cuff: 0.2 }); hand(g, wr, tp);
  }
  // from behind, sitting on a step and watching something: 90 cm from the step to her crown. The origin on the step, under her
  // o: { turn: 0 facing away … 1 in profile, looking left, breath, phone: 0 down … 1 held up, screen: fn(g) drawn on the phone (8 x 16.5 cm), smile, look, rim: the lamp's colour on her edges }
  function sitBack(g, o = {}) {
    const br = 0.5 * (o.breath || 0), ph = o.phone || 0, tn = o.turn || 0, DK = o.cloth || '#7a1a15', DK2 = '#4a0f10', z = o.big || 1, KA = 0.128;
    // knees apart in front of her, hips on the step
    for (const sd of [-1, 1]) { shape(g, [[sd * 8, -17], [sd * 22, -20.4], [sd * 32, -14], [sd * 33.4, -5], [sd * 27, 1.4], [sd * 10, 2]], sd > 0 ? '#234876' : J[1]); if (sd > 0) brush(g, [[23, -19.4], [31.6, -13.6], [33, -5]], 1.1, '#4a78b4', { a: 0, b: 0 }); for (const [x, y, x1, y1, x2, y2] of [[22, -13, 26, -10, 32, -11], [21, -7, 26, -5, 32.4, -7], [20, -2, 25, -1.6, 30, -3]]) brush(g, [[sd * x, y], [sd * x1, y1], [sd * x2, y2]], 0.9, sd > 0 ? J[1] : '#0d1a31', { a: 0, b: 0.2, m: 5 }); }
    shape(g, [[-20, -13], [-23.6, -5], [-22, 2.4], [0, 3.6], [22, 2.4], [23.6, -5], [20, -13]], J[0]); shape(g, [[-20, -13], [-23.6, -5], [-22, 2.4], [-2, 3.6], [-5, -6], [-3, -14]], '#1f3f6b'); brush(g, [[0, -9], [0.8, -3], [0, 3]], 0.9, J[1], { a: 0.4, b: 0.4 });
    const SR = [16.6, -55.4 - br], SL = [-16.6, -55.4 - br], el = [lerp(22.4, 28.6, ph), lerp(-33, -36.4, ph)], wr = [lerp(17, 33.8, ph), lerp(-22, -52, ph)];
    const phone = () => {
      const px = wr[0] - 0.4, py = wr[1] - 6.4 - 6.6 * z, hw = 4.6 * z, bot = py + 9.2 * z;
      arm(g, SR, el, wr, { k: KA, w: [94, 82, 64, 48], cuff: 0.3, col: DK });
      shape(g, [[wr[0] - 3.4, wr[1] + 2], [px - 5.4, bot + 1.4], [px - 6.4, bot - 5], [px - 5, bot - 14], [px + 5, bot - 14], [px + 7, bot - 6], [px + 5.6, bot + 1], [wr[0] + 3.4, wr[1] + 2]], SK.lit);
      g.save(); g.translate(px, py); g.rotate(0.05); g.scale(z, z); g.fillStyle = P.ink; g.beginPath(); g.roundRect(-4.6, -9.2, 9.2, 18.4, 1.4); g.fill(); g.beginPath(); g.roundRect(-4.05, -8.6, 8.1, 17.2, 0.9); g.clip(); if (o.screen) o.screen(g); else { g.fillStyle = '#dfe9f5'; g.fillRect(-5, -9, 10, 18); } g.restore();
      fingers(g, [[1.6, 2.4], [5, 2.9], [8.4, 2.8], [11.6, 2.3]].map(([y, l]) => [[px - hw - 0.8, py + y + 1], [px - hw + 0.2, py + y + 0.3], [px - hw + l, py + y], 3.2]), SK.lit, '#8a3c20', NAIL[0], { lw: 0.42, last: true, joints: false });
      fingers(g, [[[px + 5.2, bot + 0.4], [px + hw + 1, bot - 6], [px + hw - 1.2, bot - 13.2], 4]], SK.lit, '#8a3c20', NAIL[0], { lw: 0.42, last: true, joints: false });
    };
    if (ph < 0.6) { if (ph > 0.12) phone(); else limb(g, SR, [21.6, -35.4], [10, -27], 12, 10.6, 9, DK2); }
    const T = [[-6.6, -67.6], [-13, -65], [-19, -60.8], [-20.4, -53], [-17.6, -43], [-15.4, -33], [-15.8, -23], [-19, -13], [-20.6, -5, 1], [20.6, -5, 1], [19, -13], [15.8, -23], [15.4, -33], [17.6, -43], [20.4, -53], [19, -60.8], [13, -65], [6.6, -67.6]].map(([x, y, c]) => [x, y - (y < -40 ? br : 0), c]);
    g.save(); g.beginPath(); I.trace(g, T); g.fillStyle = DK; g.fill(); g.clip(); shape(g, [[-3, -70, 1], [-5, -50], [-2, -34], [-6, -18], [-3, 0, 1], [-30, 0, 1], [-30, -70, 1]], RD.sh);
    brush(g, [[-9, -58], [-11.4, -46], [-9.4, -34]], 1.5, DK2, {}); brush(g, [[1.6, -61], [2.4, -42], [1.2, -20]], 1.3, DK2, {}); brush(g, [[11, -56], [12.6, -44], [10.4, -32]], 1.5, DK2, {}); brush(g, [[-14, -20], [-4, -16.6], [6, -19]], 1.4, DK2, { a: 0, b: 0 });
    brush(g, [[-21, -7.2], [0, -5.8], [21, -7.2]], 3.4, DK2, { a: 0.9, b: 0.9 }); brush(g, [[7.4, -66.4 - br], [13.2, -64.4 - br], [18.6, -60.4 - br]], 1.5, P.red, { a: 0, b: 0.3 }); g.restore();
    // the arm round the cat
    { const h = o.pet || 0, wl = [-37.4 - 0.4 * h, -19.6 + 1.8 * h], q = (x, y) => [wl[0] + x, wl[1] + y]; arm(g, SL, [-26.6, -31.4], wl, { k: KA, w: [94, 82, 62, 47], cuff: 0.18, col: RD.sh });
      shape(g, [q(2.4, -3), q(-3.6, -4.2), q(-8, -2.4), q(-9, 1.4), q(-6, 4.4), q(0, 3.8)], SK.lit); fingers(g, [[q(-5.4, -2.4), q(-9.4, -2.2), q(-13, -0.4), 2.4], [q(-6, -0.2), q(-10.2, 0.8), q(-13.8, 3), 2.5], [q(-5.6, 1.8), q(-9.4, 3.4), q(-12.4, 6), 2.4], [q(-4, 3.2), q(-7, 5.4), q(-9.4, 8), 2.1]], SK.lit, '#8a3c20', NAIL[0], { lw: 0.42, last: true, joints: false }); }
    if (ph >= 0.6) phone();
    else limb(g, SR, [19.4, -45], [21.6, -35.4], 12, 11.2, 10.6, DK); if (ph > 0.96 || ph <= 0.12) brush(g, ph >= 0.6 ? [[20.4, -58 - br], [30, -44], [33.6, -37]] : [[20.2, -58 - br], [25, -46], [26.8, -35]], 1.3, P.red, { a: 0.1, b: 0.1 });
    // the nape, the hoops, and the head: curls down to her collar; when she turns, her face comes out from behind them
    shape(g, [[-5.4, -75, 1], [5.4, -75, 1], [5.8, -69], [8.4, -65.6, 1], [-8.4, -65.6, 1], [-5.8, -69]].map(([x, y, c]) => [x, y - br, c]), '#cf8a52'); if (tn > 0.02) shape(g, [[-5.2 - 3 * tn, -72], [1, -75], [3.6, -72], [3.8, -66.4, 1], [-6.6, -66.2, 1], [-5.4 - tn, -68.6]].map(([x, y, c]) => [x, y - br, c]), SK.lit);
    brush(g, [[-8.8, -66.8 - br], [0, -64.4 - br], [8.8, -66.8 - br]], 2.6, DK2, { a: 0.8, b: 0.8 });
    for (const sd of [-1, 1]) if (tn < 0.3) { g.strokeStyle = sd > 0 ? P.hot : '#c9853a'; g.lineWidth = 0.45; g.beginPath(); g.arc(sd * 9.2, -68.6 - br, 1.25, 0, I.TAU); g.stroke(); }
    g.save(); g.translate(-2.4 * tn, -78.6 - 0.6 * tn - br); g.scale(HU, HU);
    if (tn > 0.97) profile(g, { neck: false, look: o.look || 0, lid: o.lid ?? 0.95, smile: o.smile || 0, hl: o.hl ?? 1, brow: 2, rim2: '#7a3f1c' });
    else {
      g.save(); g.translate(0, 12 * (1 - tn)); g.scale(1, 1 + 0.08 * (1 - tn)); cloud(g, { x: 24 * tn, L: 1, back: true, hl: o.hl ?? 1, rim2: '#7a3f1c' }); if (tn < 0.02) for (const [x, y, r] of [[-86, 92, 26], [-56, 106, 27], [-22, 112, 27], [14, 112, 27], [50, 106, 27], [84, 92, 26]]) oval(g, x, y, r, r, P.ink); g.restore();
      if (tn > 0.02) { g.save(); g.translate(-6 * tn, 0); g.beginPath(); g.rect(-400, -400, 400 + lerp(-128, 74, tn), 800); g.clip(); profile(g, { neck: false, look: o.look || 0, lid: o.lid ?? 0.95, smile: o.smile || 0, hl: 0, brow: 2, rim2: null }); g.restore(); for (const [y, r] of [[-120, 30], [-78, 32], [-34, 31], [10, 30], [52, 27], [88, 22]]) oval(g, lerp(-128, 78, tn), y, r, r, P.ink); }
    }
    g.restore();
  }
  // from the front, on her feet in a doorway, the cat under one arm and the other hand out to the lock. Units cm, the origin on the floor between her feet
  // o: { key: [x, y] her fingertips (the picture's left), keys: she has them, look, a, cat: fn(g) drawn in the crook of her arm, step: 0..1 a pace back }
  function leave(g, o = {}) {
    const key = o.key || [-40, -106], st = o.step || 0;
    // legs: her weight on one, the other a pace out; feet turned a little outwards
    const leg = (sd, f, c0, c1) => {
      const X = (x) => sd * x + f, L = [[X(0.6), -90], [X(17.6), -92], [X(18.6), -78], [X(16.4), -62], [X(13.6), -49], [X(14), -38], [X(12.4), -24], [X(10.4), -8, 1], [X(3.6), -8, 1], [X(3.4), -26], [X(3.2), -40], [X(4.4), -50], [X(2.4), -66], [X(0.4), -80]];
      g.save(); g.beginPath(); I.trace(g, L); g.fillStyle = c0; g.fill(); g.clip(); shape(g, [[X(-2), -94, 1], [X(5), -94, 1], [X(6.6), -66], [X(6), -44], [X(6), -6, 1], [X(-2), -6, 1]], c1); brush(g, [[X(5), -50], [X(9), -47.6], [X(13), -49.6]], 0.9, c1, { a: 0, b: 0, m: 5 }); g.restore();
      shape(g, [[X(3), -9.4], [X(10.8), -9.4], [X(13.4), -4.6], [X(15.4), -1], [X(12), 0.8], [X(4), 0.6], [X(2.4), -3.6]], P.cream); shape(g, [[X(3.4), -10], [X(10.6), -10], [X(11), -7.6], [X(3), -7.4]], SK.lit);
    };
    leg(-1, -2 - 3 * st, J[1], '#0d1a31'); leg(1, 3 + 3 * st, J[0], J[1]);
    const T = [[-6.4, -143.6], [-13.6, -141], [-19.4, -136], [-18.6, -126], [-15.4, -114], [-13.8, -105], [-16, -96], [-18.2, -88, 1], [18.4, -88, 1], [16.2, -96], [14, -105], [15.6, -114], [18.8, -126], [19.6, -136], [13.8, -141], [6.4, -143.6]];
    g.save(); g.beginPath(); I.trace(g, T); g.fillStyle = P.red; g.fill(); g.clip(); shape(g, [[-3, -146, 1], [1, -128], [4, -118], [0, -104], [2, -84, 1], [-30, -84, 1], [-30, -146, 1]], RD.sh); for (const [x, y, x1, y1, x2, y2] of [[3, -121, 7, -119, 11, -120.6], [1, -106, 5, -103.6, 10, -104.6]]) brush(g, [[x, y], [x1, y1], [x2, y2]], 1.3, RD.sh, { a: 1, b: 0, peak: 0.1, m: 6 }); brush(g, [[-19, -90], [0, -88.6], [19, -90]], 3.4, RD.fold, { a: 0.9, b: 0.9 }); g.restore();
    // the cat, against her side, held in the crook of the arm
    if (o.cat) o.cat(g);
    arm(g, [16.4, -131], [24, -108], [7.6, -103.4], { k: 0.128, w: [88, 78, 60, 47], cuff: 0.2 }); shape(g, [[8.4, -106.4], [2, -106.6], [-2, -103.6], [-1.4, -100.4], [3.4, -99.8], [8.4, -100.4]], SK.lit); fingers(g, [[[1.6, -105.6], [-2.8, -105.4], [-6.4, -103.6], 2.3], [[1, -103.6], [-3.6, -102.8], [-7.2, -100.8], 2.4], [[1.4, -101.6], [-2.6, -100.2], [-5.6, -98.2], 2.3]], SK.lit, '#8a3c20', NAIL[0], { lw: 0.42, last: true, joints: false });
    // the arm that reaches back in
    const sh = [-15.6, -131], wr = [key[0] + 7.6, key[1] - 1], d = Math.hypot(wr[0] - sh[0], wr[1] - sh[1]), A = 27, B = 24, dd = Math.min(d, A + B - 0.3), an = Math.atan2(wr[1] - sh[1], wr[0] - sh[0]) - Math.acos(clamp((A * A + dd * dd - B * B) / (2 * A * dd), -1, 1)), el = [sh[0] + Math.cos(an) * A, sh[1] + Math.sin(an) * A], w1 = [sh[0] + (wr[0] - sh[0]) * dd / d, sh[1] + (wr[1] - sh[1]) * dd / d];
    arm(g, sh, el, w1, { k: 0.128, w: [88, 78, 60, 47], cuff: 0.22, col: '#a3241a' }); shape(g, [[w1[0] + 1, w1[1] - 3], [w1[0] - 4, w1[1] - 3.8], [w1[0] - 6.6, w1[1] - 1], [w1[0] - 5.6, w1[1] + 2.6], [w1[0], w1[1] + 3.2]], SK.lit); fingers(g, [[[w1[0] - 3.4, w1[1] - 2.4], [w1[0] - 7, w1[1] - 2.6], [w1[0] - 10, w1[1] - 1], 2.3], [[w1[0] - 3.4, w1[1] - 0.2], [w1[0] - 7.2, w1[1] + 0.2], [w1[0] - 9.8, w1[1] + 1.6], 2.3], [[w1[0] - 3, w1[1] + 1.8], [w1[0] - 5.8, w1[1] + 2.6], [w1[0] - 8, w1[1] + 4], 2.2]], SK.lit, '#8a3c20', NAIL[0], { lw: 0.42, last: true, joints: false });
    if (o.keys) { const kx = w1[0] - 10, ky = w1[1] + 1; brush(g, [[kx + 1, ky - 1], [kx - 7, ky - 1]], 1.7, P.hot, { a: 1, b: 1, m: 2 }); I.flat(g, [[kx - 6.6, ky - 0.6], [kx - 4.4, ky - 0.6], [kx - 4.4, ky + 1.6], [kx - 6.6, ky + 1.6]], P.hot); g.strokeStyle = P.hot; g.lineWidth = 0.9; g.beginPath(); g.arc(kx + 2, ky + 3, 2.4, 0, I.TAU); g.stroke(); shape(g, [[kx + 0.2, ky + 5.4], [kx + 4, ky + 5.4], [kx + 3.6, ky + 12], [kx + 0.6, ky + 12]], P.red); }
    // the head, straight on her neck
    g.save(); g.translate(0, -157.4); g.scale(HU, HU); const hd = { a: o.a ?? -0.2, look: o.look || [-0.8, 0.3], tip: 0.06, lid: 1, glint: 0.9, rim2: '#c9853a' }; hairBack(g, hd); g.save(); g.translate(0, BY); g.scale(BK, BK); g.translate(0, -BY); neck(g, { a: hd.a }); g.restore(); head(g, { ...hd, back: false }); g.restore();
  }
  // the cat held against her chest, both arms round it. Head units, front on; o: { head, breath, cat: fn(g) drawn between her chest and her arms, light, low }
  function holding(g, o = {}) {
    const L = o.head.light ?? 1, br = (o.breath || 0) * 2.4;
    bust(g, { a: o.head.a, light: L, breath: o.breath, head: o.head, low: o.low, w: 212 });
    head(g, { ...o.head, back: false });
    g.save(); g.translate(0, BY); g.scale(BK, BK); g.translate(0, -BY);
    if (o.lap) for (const s of [-L, L]) {                  // sitting: the thighs come towards us in the light, and the shins go down in the shade
      const lit = s === L, q = (k) => k.map(([x, y, c]) => [s * x, y, c]), leg = q([[12, 606], [96, 584], [182, 602], [212, 660], [208, 732], [186, 832], [156, 990], [132, 1190, 1], [52, 1190, 1], [54, 990], [44, 846], [28, 752], [13, 682]]);
      g.save(); g.beginPath(); I.trace(g, leg); g.fillStyle = lit ? J[0] : '#1f3f6b'; g.fill(); g.clip();
      shape(g, q([[0, 704], [38, 742], [104, 768], [164, 758], [226, 700], [300, 900, 1], [280, 1220, 1], [0, 1220, 1]]), lit ? J[1] : '#0d1a31');
      if (lit) brush(g, q([[120, 606], [176, 626], [199, 680]]), 9, '#5d8fc4', { a: 0, b: 0 }); brush(g, q([[40, 636], [88, 662], [104, 706]]), 7, lit ? J[1] : '#0d1a31', { a: 0, b: 0 }); brush(g, q([[184, 860], [165, 1000], [152, 1180]]), 7, lit ? J[0] : '#1f3f6b', { a: 0, b: 0.4 });
      g.restore();
    }
    if (o.cat) o.cat(g);
    for (const s of [-L, L]) {
      const lit = s === L, wr = [s * (lit ? 92 : 104), lit ? 540 : 590], q = (dx, dy) => [wr[0] - s * dx, wr[1] + dy];
      arm(g, [s * 170, 286 - br], [s * 216, 476], wr, { lit, body: s, w: [88, 80, 62, 48], cuff: 0.24 });
      const draw = (h) => {
        shape(h, [q(-6, -25), q(24, -33), q(58, -26), q(70, 0), q(60, 26), q(28, 33), q(-6, 25)], SK.lit);
        fingers(h, [[q(42, -20), q(78, -30), q(108, -32), 17], [q(50, -7), q(90, -12), q(126, -11), 18], [q(50, 8), q(90, 8), q(120, 11), 17.5], [q(42, 20), q(74, 24), q(98, 28), 15]], SK.lit, '#8a3c20', NAIL[0], { last: true });
      };
      if (lit) draw(g); else I.shaded(g, draw, [q(-40, -60), q(40, -60), q(66, -14), q(50, 12), q(70, 60), q(-40, 60)], 'rgba(196,112,52,0.5)');
    }
    g.restore();
  }
  // a small hand with one finger out, from the wrist to the fingertip
  function hand(g, wr, tp) {
    const an = Math.atan2(tp[1] - wr[1], tp[0] - wr[0]), D = Math.hypot(tp[0] - wr[0], tp[1] - wr[1]);
    g.save(); g.translate(wr[0], wr[1]); g.rotate(an);     // along the hand: x from the wrist to the tip
    const m = Math.cos(an) < 0 ? -1 : 1, q = (x, y) => [x, y * m];
    shape(g, [q(-1, -2.9), q(3.4, -3.8), q(8.4, -3.6), q(10, -1), q(9.2, 3.2), q(5.4, 5), q(0, 3.2)], SK.lit);
    finger(g, q(7.6, -2.2), q(D * 0.68, -2.3), q(D - 0.6, -1.2), 2.2, SK.lit, '#8a3c20', NAIL[0], 0.28);
    for (const [x, y] of [[8.6, 0.6], [8, 2.6], [6.6, 4.2]]) { brush(g, [q(x - 4, y - 0.4), q(x + 1, y), q(x - 1.6, y + 1.7)], 2.2, '#8a3c20', { a: 0.9, b: 0.8, m: 4 }); brush(g, [q(x - 4, y - 0.4), q(x + 0.9, y), q(x - 1.6, y + 1.5)], 1.6, SK.lit, { a: 0.9, b: 0.8, m: 4 }); }
    g.restore();
  }
  function keyHand(g, o = {}) {
    const sk = o.skin || '#e9ae6c', md = o.mid || '#b8713c', ln = '#5a2410', hot = P.hot;
    const fa = [[-205, 118], [-150, 215], [-330, 470], [-620, 860], [-900, 760], [-560, 420], [-330, 210]]; g.save(); g.beginPath(); I.trace(g, fa); g.fillStyle = sk; g.fill(); g.clip(); shape(g, [[-330, 215], [-250, 260], [-440, 560], [-700, 900], [-960, 760], [-560, 420]], md); g.restore();
    brush(g, [[-156, 214], [-330, 466], [-610, 850]], 7, hot, { a: 0.2, b: 0.2 });
    shape(g, [[-486, 476], [-344, 546], [-572, 900], [-1000, 1580, 1], [-1500, 2300, 1], [-2300, 1700, 1], [-1500, 1060, 1], [-846, 590], [-612, 414]], '#a3241a'); for (const [x0, y0, x1, y1, x2, y2, w] of [[-608, 424, -500, 496, -356, 546, 26], [-664, 470, -560, 552, -404, 610, 14]]) brush(g, [[x0, y0], [x1, y1], [x2, y2]], w, '#6a1713', { a: 0.4, b: 0.4 });
    shape(g, [[-60, 44], [-120, 14], [-210, 40], [-268, 118], [-262, 206], [-196, 246], [-110, 214], [-52, 142]], sk); shape(g, [[-214, 40], [-270, 118], [-264, 206], [-226, 236], [-216, 170], [-196, 96]], md);
    fingers(g, [[[-120, 84], [-30, 92], [22, 52], 48], [[-138, 132], [-46, 150], [-6, 118], 47], [[-158, 176], [-76, 198], [-38, 172], 44], [[-182, 214], [-112, 236], [-80, 216], 38]], sk, ln, null, { lw: 5.5, last: true, joints: false }); for (const [x, y] of [[-28, 70], [-44, 128], [-74, 178]]) brush(g, [[x - 14, y - 6], [x + 4, y - 2], [x + 18, y - 12]], 4, hot, { a: 0, b: 0 });
    fingers(g, [[[-178, 56], [-96, -8], [-10, -8], 54]], sk, ln, NAIL[0], { lw: 6, last: true, joints: false }); brush(g, [[-150, 14], [-90, -34], [-14, -32]], 5, hot, { a: 0, b: 0.3 });
  }
  // her own hand on the door handle, as she sees it: the back of it, four fingers over the top, the thumb along underneath, the keys hanging off it.
  // The origin is on the lever, in pixels. sw: how the keys swing
  function leverHand(g, o = {}) {
    const sk = o.skin || '#e9ae6c', md = o.mid || '#b8713c', ln = '#5a2410', sl = o.sleeve || '#a3241a', sf = o.fold || '#6a1713', sw = o.sw || 0;
    { g.save(); g.translate(52, 118); g.rotate(0.35 * sw - 0.08); g.strokeStyle = '#c9ccd6'; g.lineWidth = 6; g.beginPath(); g.arc(0, 40, 38, 0, I.TAU); g.stroke(); g.save(); g.translate(8, 76); g.rotate(-0.5 + 0.4 * sw); g.strokeStyle = '#e8b25c'; g.lineWidth = 15; g.beginPath(); g.ellipse(0, 26, 24, 28, 0, 0, I.TAU); g.stroke(); I.flat(g, [[-7, 52], [7, 52], [7, 176], [-7, 176]], '#e8b25c'); I.flat(g, [[7, 128], [20, 128], [20, 140], [7, 140]], '#9a6a30'); I.flat(g, [[7, 150], [26, 150], [26, 164], [7, 164]], '#9a6a30'); g.restore(); g.translate(-10, 76); g.rotate(0.25 * sw + 0.12); shape(g, [[-30, 0, 1], [30, 0, 1], [36, 34], [36, 148], [0, 166], [-36, 148], [-36, 34]], P.red); shape(g, [[8, 0, 1], [30, 0, 1], [36, 34], [36, 148], [0, 166], [12, 104]], P.red2); oval(g, 0, 17, 8, 8, '#2a120b'); I.title(g, '4', -21, 112, 84, P.cream); g.restore(); }
    // the forearm and the pushed-up sleeve, from below left
    const fa = [[-104, 92], [-30, 190], [-176, 420], [-420, 780], [-700, 640], [-400, 330], [-196, 150]]; g.save(); g.beginPath(); I.trace(g, fa); g.fillStyle = sk; g.fill(); g.clip(); shape(g, [[-190, 150], [-120, 214], [-270, 470], [-500, 800], [-780, 640], [-400, 320]], md); g.restore();
    shape(g, [[-316, 392], [-196, 474], [-440, 860], [-900, 1560, 1], [-1500, 2200, 1], [-2300, 1600, 1], [-1300, 980, 1], [-640, 530], [-430, 350]], sl); for (const [x0, y0, x1, y1, x2, y2, w] of [[-428, 358, -326, 424, -206, 474, 24], [-486, 404, -384, 482, -256, 540, 13]]) brush(g, [[x0, y0], [x1, y1], [x2, y2]], w, sf, { a: 0.4, b: 0.4 });
    // the back of the hand
    I.shaded(g, (h) => shape(h, [[-104, -34], [-58, -58], [10, -62], [74, -50], [104, -20], [102, 30], [66, 104], [4, 188], [-84, 198], [-142, 130], [-138, 40]], sk), [[-150, 20], [-96, -10], [-84, 60], [-92, 130], [-60, 210], [-160, 210]], md);
    // the fingers, over the top and down behind it
    for (const [x, y, w] of [[-88, -44, 44], [-36, -58, 50], [20, -60, 51], [74, -48, 48]]) { shape(g, [[x - w / 2, y + 40, 1], [x - w / 2 - 1, y], [x - w * 0.3, y - 26], [x + w * 0.1, y - 32], [x + w * 0.42, y - 20], [x + w / 2, y + 4], [x + w / 2 - 2, y + 42, 1]], sk); brush(g, [[x + w / 2 - 1, y - 6], [x + w / 2 - 1, y + 26], [x + w / 2 - 8, y + 62]], 5.5, ln, { a: 0.4, b: 0 }); brush(g, [[x - 9, y + 26], [x, y + 21], [x + 9, y + 25]], 3.4, ln, { a: 0, b: 0, m: 5 }); }
    // the thumb, along the underside
    fingers(g, [[[52, 98], [112, 82], [172, 46], 50]], sk, ln, NAIL[0], { lw: 6, last: true, joints: false });
  }
  // her own leg, going over something, as she sees it: the knee, the shin, a white shoe. The origin is where the shoe's going
  function overLeg(g, o = {}) {
    const j = o.jean || '#1c3357', j2 = o.shade || '#101f38', hot = o.rim || '#4f7bb0', sh = o.shoe || '#c3cfdf', s2 = o.sole || '#71829c';
    shape(g, [[-52, 60], [-62, -30], [-44, -112], [0, -142], [44, -114], [62, -34], [54, 62], [0, 84]], s2); shape(g, [[-44, 54], [-52, -30], [-36, -100], [0, -126], [36, -102], [52, -34], [46, 56], [0, 74]], sh); for (const y of [-58, -32, -6]) brush(g, [[-24, y + 4], [0, y - 4], [24, y + 4]], 6, s2, { a: 0.3, b: 0.3, m: 4 }); shape(g, [[-30, 18], [0, 4], [30, 18], [34, 64], [-34, 64]], s2);
    I.shaded(g, (h) => shape(h, [[-66, 36], [0, 22], [68, 36], [96, 190], [128, 330], [170, 640, 1], [-120, 640, 1], [-104, 330], [-84, 180]], j), [[10, 20], [90, 30], [190, 640, 1], [40, 640, 1], [54, 330], [30, 180]], j2); brush(g, [[-66, 40], [-84, 180], [-103, 330], [-118, 600]], 7, hot, { a: 0.2, b: 0.2 }); brush(g, [[-64, 44], [0, 30], [66, 44]], 10, j2, { a: 0.5, b: 0.5, m: 6 }); brush(g, [[-60, 300], [0, 330], [84, 306]], 8, j2, { a: 0, b: 0 }); brush(g, [[-70, 336], [-6, 366], [70, 350]], 6, j2, { a: 0, b: 0 });
  }
  // a hand coming up from below right with one finger out: the switch. (x, y): the fingertip. Drawn big
  function pointHand(g, x, y, k, o = {}) {
    const sk = o.skin || SK.lit, ln = o.line || '#8a3c20', nl = NAIL[0], q = (dx, dy) => [x + dx * k, y + dy * k];
    // a bare forearm, and the pushed-up sleeve at the corner of the picture
    const fa = [q(172, 178), q(236, 236), q(330, 330), q(470, 460), q(400, 560), q(250, 440), q(150, 330), q(108, 268)]; g.save(); g.beginPath(); I.trace(g, fa); g.fillStyle = sk; g.fill(); g.clip(); shape(g, [q(110, 262), q(180, 300), q(290, 396), q(440, 540), q(380, 640), q(200, 460), q(90, 330)], '#e39a58'); shape(g, [q(300, 280), q(400, 390), q(330, 480), q(420, 640), q(560, 560), q(500, 300)], '#c8743a'); g.restore();
    shape(g, [q(362, 316), q(420, 352), q(640, 560), q(520, 760), q(330, 560), q(286, 478), q(300, 400)], P.red); for (const [x0, y0, x1, y1, x2, y2, w0] of [[366, 322, 330, 396, 292, 474, 17], [392, 344, 366, 420, 330, 512, 10], [424, 372, 400, 452, 372, 548, 9]]) brush(g, [q(x0, y0), q(x1, y1), q(x2, y2)], w0 * k, RD.fold, { a: 0.35, b: 0.35 });
    shape(g, [q(112, 208), q(166, 168), q(206, 206), q(190, 252), q(140, 292), q(104, 262)], sk);
    // a loose fist, the three folded fingers, the one that's out, the thumb across them
    shape(g, [q(46, 98), q(92, 82), q(144, 104), q(184, 160), q(178, 224), q(128, 254), q(78, 228), q(46, 172)], sk); shape(g, [q(150, 120), q(182, 162), q(176, 222), q(134, 248), q(150, 200), q(158, 160)], '#e39a58');
    fingers(g, [[q(136, 122), q(88, 124), q(64, 152), 36 * k], [q(150, 152), q(102, 156), q(80, 184), 35 * k], [q(156, 186), q(114, 192), q(98, 216), 32 * k]], sk, ln, null, { lw: 4.2 * k, last: true, joints: false });
    fingers(g, [[q(118, 112), q(56, 50), q(6, 8), 37 * k]], sk, ln, nl, { lw: 4.6 * k, last: true }); fingers(g, [[q(142, 212), q(90, 178), q(60, 126), 38 * k]], sk, ln, nl, { lw: 4.6 * k, last: true, joints: false });
  }
  window.HER = { keyHand, leverHand, overLeg, arm, thumbs, WR, fingers, leave, stand, sitBack, holding, hand, jumper, body, HU, J, LIP, NAIL, BK, BY, hairBack, limb, profile, pointHand, mug, mugHands, withMug, MUG, cloud, back, bust, head, neck, reading, sleeve, finger, bookHand, SK, SHADE, RD };
})();
