// world.js: the cloth the story is sewn on: the linen, the table, the living border (two armies, two boys, a goat under its own small cloud),
// spears, the running pattern at the hems.
(() => {
  const S = window.ST, K = window.CAST, P = K.P, { sm, cv, oval, part, pin, clamp, lerp } = S;
  const sc = (pts, k) => pts.map((p) => [p[0] * k, p[1] * k, p[2]]);
  const STEEL = '#a9aebb', LEG = '#4b3a44';

  // ------------------------------------------------------------------ a soldier, feet at 0,0, facing right; k scales the shape, never the yarn
  // q: side 'r' | 'b', face 'side' | 'front' | 'happy', spear 'level' | 'up' | 'down' (upside down) | 'none', boy, arm [x, y], walk 0..1, look
  function soldier(g, q) {
    const k = (q.k || 1) * (q.boy ? 0.74 : 1), hk = q.boy ? 1.3 : 1, col = q.side === 'r' ? P.red : P.blue, colD = q.side === 'r' ? P.redD : P.blueD, id = `s.${q.side}.${k.toFixed(2)}.`, R = { res: q.res || 2, blur: 3 }, w = q.w || 5;
    g.save(); g.translate(q.x, q.y); g.scale(q.flip ? -1 : 1, 1); if (q.r) g.rotate(q.r);
    const st = (n, a, b, wd, c, o = {}) => { const A = cv(sc([a, ...(o.mid ? [o.mid] : []), b], k)); return part(id + n, S.bbox(A, wd + 8), (h) => { S.satin(h, A, wd + 4.5, P.ink, { w: 4, twist: 0 }); S.satin(h, A, wd, c, { w: 4 }); }, { ...R, ...o }); };
    const step = q.walk != null ? Math.sin(q.walk * S.TAU) : 0, bob = q.walk != null ? -Math.abs(Math.cos(q.walk * S.TAU)) * 3 * k : 0;
    pin(g, st('leg1', [-8, -30], [-9, -3], 9 * k, LEG, { px: -8 * k, py: -30 * k }), { r: step * 0.42, y: bob }); pin(g, st('leg2', [8, -30], [9, -3], 9 * k, LEG, { px: 8 * k, py: -30 * k }), { r: -step * 0.42, y: bob });
    g.translate(0, bob);
    const spear = (n, a, b) => part(id + n, S.bbox([sc([a], k)[0], sc([b], k)[0]], 22), (h) => {
      const A = sc([a, b], k), l = Math.hypot(A[1][0] - A[0][0], A[1][1] - A[0][1]), u = [(A[1][0] - A[0][0]) / l, (A[1][1] - A[0][1]) / l], n2 = [-u[1], u[0]], T = A[1];
      S.stem(h, cv([A[0], [T[0] - u[0] * 10, T[1] - u[1] * 10]]), '#8a5f3a', { w: 5.6 }); const hd = sm([[T[0] + u[0] * 14, T[1] + u[1] * 14, 1], [T[0] + n2[0] * 7, T[1] + n2[1] * 7], [T[0] - u[0] * 13, T[1] - u[1] * 13, 1], [T[0] - n2[0] * 7, T[1] - n2[1] * 7]]);
      S.fillRows(h, hd, '#dfe3e6', { w: 4 }); S.outline(h, hd, P.ink, { w: 3.8 });
    }, R);
    if (q.spear === 'up') pin(g, spear('spu', [20, -6], [20, -136]));
    if (q.spear === 'lamp') { pin(g, st('lpole', [24, -6], [24, -162], 5 * k, '#8a5f3a')); const x = 24 * k, y = -170 * k; g.save(); const gl = g.createRadialGradient(x, y, 2, x, y, 54); gl.addColorStop(0, 'rgba(255,196,80,0.8)'); gl.addColorStop(1, 'rgba(255,176,60,0)'); g.fillStyle = gl; g.fillRect(x - 56, y - 56, 112, 112); g.restore(); pin(g, part('s.lamp', [-20, -34, 20, 34], (h) => boxLamp(h, 0, -28, 0.82, true), { shadow: 0, px: 0, py: 0, res: 2.4 }), { x, y }); }
    if (q.spear === 'down') pin(g, spear('spd', [22, -150], [22, -14]));
    const tunic = shapeAt(id + 'tun', [[-17, -80], [0, -84], [17, -80], [25, -28, 1], [-25, -28, 1]], k, col, 'laid', { w, bars: 17, tack: 14, barC: q.side === 'r' ? P.redL : P.blueL, seed: 3, lw: 4.4, ...R });
    pin(g, tunic);
    // the head: a pot of a helmet; from the side one eye, from the front two
    const sd = q.face === 'side', hx = sd ? 3 : 0, bk = q.boy ? 1.14 : 1, head = shapeAt(id + 'hd' + (sd ? 's' : 'f'), oval(hx, -96, 19, 19.5, 0, 22), k * bk, P.skin, 'rows', { w: 4.6, lw: 4.2, poly: 1, ...R }), hb = q.boy ? 12 * k : 0;
    g.save(); if (q.nod) { g.translate(0, -80 * k); g.rotate(q.nod); g.translate(0, 80 * k); }
    g.translate(0, hb);
    if (q.hair === 1) pin(g, shapeAt(id + 'brd' + (sd ? 's' : 'f'), sd ? [[-10, -96], [4, -84], [20, -88], [22, -74], [8, -62], [-8, -72]] : [[-19, -96], [0, -84], [19, -96], [16, -74], [0, -64], [-16, -74]], k, P.ging, 'rows', { w: 4.6, lw: 4, ...R }));
    pin(g, head); if (q.hair === 1) pin(g, shapeAt(id + 'brd2' + (sd ? 's' : 'f'), sd ? [[-8, -88], [6, -83], [21, -86], [20, -74], [8, -64], [-6, -74]] : [[-17, -88], [0, -82], [17, -88], [14, -73], [0, -66], [-14, -73]], k, P.ging, 'rows', { w: 4.6, lw: 4, ...R }));
    const kk = k * bk, E = (x, y, r = 3.4) => { g.fillStyle = '#1d1620'; g.beginPath(); g.arc(x * kk, y * kk, Math.max(2.2, r * kk), 0, S.TAU); g.fill(); }, L = (a, b, c2, d, wd = 3.4) => { g.strokeStyle = P.ink; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(a * kk, b * kk); g.lineTo(c2 * kk, d * kk); g.stroke(); };
    const lk = q.look || [0, 0], grin = (x, y, r) => { g.strokeStyle = P.ink; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(x * kk, y * kk, r * kk, 0.35, Math.PI - 0.35); g.stroke(); };
    if (!(q.boy && q.blind)) {
      if (sd) { E(11 + lk[0] * 2.4, -95 + lk[1] * 2.4); if (!q.boy) L(4, -104, 18, -99.5); pin(g, part(id + 'ns' + bk, [14 * kk, -100 * kk, 34 * kk, -78 * kk], (h) => S.knot(h, 23.5 * kk, -89.5 * kk, 5.6 * kk, '#dd9a72'), { ...R, shadow: 0 })); if (q.hair === 2) pin(g, st('ms', [22, -83], [4, -79], 6 * k, P.dark, {})); else if (q.hair !== 1) { if (q.boy) grin(12, -84, 4.4); else L(10, -82, 18, -81); } }
      else { E(-7 + lk[0] * 3, -96 + lk[1] * 3); E(7 + lk[0] * 3, -96 + lk[1] * 3); pin(g, part(id + 'nf' + bk, [-9 * kk, -97 * kk, 9 * kk, -80 * kk], (h) => S.knot(h, 0, -88.5 * kk, 4.8 * kk, '#dd9a72'), { ...R, shadow: 0 })); if (q.face === 'happy') grin(0, -84, 6.4); else if (q.hair !== 1) L(-4, -80, 4, -80); }
    } else { pin(g, part(id + 'nsb', [12 * kk, -98 * kk, 34 * kk, -76 * kk], (h) => S.knot(h, 22.5 * kk, -87 * kk, 5.2 * kk, '#dd9a72'), { ...R, shadow: 0 })); grin(11, -83, 5); }
    const HK = k * (q.boy ? 1.2 : 1), dy = q.boy ? (q.blind ? 11 * k : -3 * k) : 0;
    const helm = part(id + 'helm', [-34 * HK, -146 * HK, 34 * HK, -92 * HK], (h) => {
      const D = sm(sc([[-21, -106, 1], [-19, -121], [0, -134], [19, -121], [21, -106, 1], [0, -103]], HK)); S.fillRows(h, D, STEEL, { w: 4.8 }); S.outline(h, D, P.ink, { w: 4.4 });
      S.satin(h, cv(sc([[-26, -105], [0, -101], [26, -105]], HK)), 7.4, P.ink, { w: 4, twist: 0 }); S.satin(h, cv(sc([[-25, -105], [0, -101], [25, -105]], HK)), 4.2, '#d5d9df', { w: 4 }); S.knot(h, 0, -136 * HK, 4.6 * HK, q.side === 'r' ? P.red : P.blue);
    }, { ...R, px: 0, py: -104 * HK });
    pin(g, helm, { y: dy + (q.lift || 0), x: sd ? 2 : 0, r: q.tip || 0 });
    g.restore();
    if (q.spear === 'level') pin(g, spear('spl', [-46, -40], [70, -58]), { r: q.poke || 0 });
    const hand = q.arm || (q.spear === 'level' ? [18, -50] : [20, -56]);
    const an = `arm${hand[0]}_${hand[1]}`; pin(g, st(an, [-5, -72], hand, 9.5 * k, colD, { mid: [(hand[0] - 4) / 2 - 2, (hand[1] - 72) / 2 + 5] })); pin(g, part(id + an + 'h', [hand[0] * k - 10, hand[1] * k - 10, hand[0] * k + 10, hand[1] * k + 10], (h) => S.knot(h, hand[0] * k, hand[1] * k, 5.4 * k, P.skin), { ...R, shadow: 0 }));
    if (q.hold) q.hold(g, hand[0] * k, hand[1] * k, k);
    g.restore();
  }
  function shapeAt(id, pts, k, col, kind, o = {}) { return K.shape(id + k, sc(pts, k), col, kind, o); }

  // ------------------------------------------------------------------ the goat, side on, facing right; its feet at 0,0. head: 'graze' | 'up' (offended) | 'us'
  function goat(g, q) {
    const k = q.k || 1, id = `goat.${k}.`, R = { res: q.res || 2, blur: 3 }, W = '#f1e8d5', w = q.w || 5, lw = q.lw || 4.4, HORN = '#8c7a62';
    g.save(); g.translate(q.x, q.y); if (q.flip) g.scale(-1, 1); if (q.r) g.rotate(q.r);
    const st = (n, pts, wd, c, o = {}) => { const A = cv(sc(pts, k)); return part(id + n, S.bbox(A, wd + 8), (h) => { S.satin(h, A, wd + lw, P.ink, { w: 4, twist: 0 }); S.satin(h, A, wd, c, { w: 4 }); }, { ...R, ...o }); };
    const lg = q.sit ? [] : [['l1', -24, -26], ['l2', -13, -12], ['l3', 14, 13], ['l4', 25, 27]];
    for (const [n, x, x2] of lg) pin(g, st(n, [[x, -30], [x2, -4]], 6 * k, W, {}));
    pin(g, st('tail', [[-33, -50], [-43, -58], [-42, -66]], 6 * k, W, { px: -33 * k, py: -50 * k }), { r: q.tail || 0 });
    const hd = q.head || 'graze', BODY = {
      graze: [[-34, -48], [-22, -58], [4, -59], [26, -57], [46, -50], [60, -38], [56, -24], [42, -26], [30, -29], [4, -25], [-26, -27]],
      up: [[-34, -48], [-22, -58], [4, -59], [22, -62], [30, -82], [40, -92], [56, -88], [54, -70], [44, -52], [32, -32], [4, -25], [-26, -27]],
      us: [[-34, -48], [-22, -58], [4, -59], [24, -62], [38, -82], [52, -88], [64, -76], [56, -52], [38, -32], [4, -25], [-26, -27]],
    }[hd];
    pin(g, shapeAt(id + 'body' + hd, BODY, k, W, 'rows', { w, lw, seed: 4, under: 0.86, ...R, top: (h) => { for (let i = 0; i < 6; i++) S.stem(h, cv(sc([[-22 + i * 9, -33 + (i % 2) * 2], [-24 + i * 9, -23]], k)), i % 2 ? '#cfc4ab' : '#e3d8c0', { w: 3.4 }); } }));
    if (hd === 'us') {                                                      // the face turned to us: flat, unimpressed
      for (const s of [-1, 1]) pin(g, st('hu' + s, [[52 + s * 6, -94], [52 + s * 12, -106], [52 + s * 22, -110]], 4.6 * k, HORN)); for (const s of [-1, 1]) pin(g, shapeAt(id + 'eu' + s, [[52 + s * 11, -86], [52 + s * 24, -92], [52 + s * 27, -86], [52 + s * 14, -80]], k, '#d8b79a', 'rows', { w: 4, lw: 3.8, ...R }));
      pin(g, shapeAt(id + 'fu', [[52, -98], [64, -92], [63, -78], [59, -64], [52, -60], [45, -64], [41, -78], [40, -92]], k, W, 'rows', { w, lw, seed: 6, under: 0.86, ...R }));
      for (const s of [-1, 1]) { g.fillStyle = '#d9a52c'; g.beginPath(); g.ellipse((52 + s * 6.4) * k, -84 * k, 4.4 * k, 3.6 * k, 0, 0, S.TAU); g.fill(); g.strokeStyle = P.ink; g.lineWidth = 2.2; g.stroke(); g.fillStyle = '#1d1620'; g.fillRect((52 + s * 6.4 - 2.6) * k, -85 * k, 5.2 * k, 2.2 * k); g.fillStyle = '#e6dbc4'; g.fillRect((52 + s * 6.4 - 5) * k, -89 * k, 10 * k, 3.4 * k); g.strokeStyle = P.ink; g.lineWidth = 2.6; g.beginPath(); g.moveTo((52 + s * 6.4 - 5) * k, -85.6 * k); g.lineTo((52 + s * 6.4 + 5) * k, -85.6 * k); g.stroke(); }
      const ch = q.chew || 0, mv = { x: ch * 2.4 * k, y: Math.abs(ch) * 1.6 * k };
      if (q.mouthful) q.mouthful(g, 52 * k + mv.x, -64 * k + mv.y, k);
      pin(g, shapeAt(id + 'muz', [[46, -70], [52, -72], [58, -70], [58, -62], [52, -58], [46, -62]], k, '#e2c3a8', 'rows', { w: 4, lw: 3.8, ...R }), mv);
      pin(g, st('bdu', [[52, -58], [52, -47]], 5 * k, W, { px: 52 * k, py: -58 * k }), { ...mv, r: -ch * 0.2 });
    } else {
      const [hx, hy, hr] = { graze: [50, -33, 0.86], up: [44, -84, -0.34] }[hd];
      g.save(); g.translate(hx * k, hy * k); g.rotate(hr + (q.tilt || 0)); g.translate(-50 * k, 78 * k);
      pin(g, st('horn', [[48, -88], [42, -100], [32, -106]], 5 * k, HORN));
      pin(g, st('bd', [[62, -68], [60, -55]], 5 * k, W));
      pin(g, shapeAt(id + 'face', [[42, -84], [52, -92], [64, -88], [78, -78], [80, -70], [70, -66], [54, -68], [44, -74]], k, W, 'rows', { w, lw, seed: 6, under: 0.86, ...R }));
      pin(g, shapeAt(id + 'ear', [[46, -84], [36, -87], [29, -81], [38, -76]], k, '#d8b79a', 'rows', { w: 4, lw: 3.8, ...R, px: 44 * k, py: -82 * k }), { r: q.ear || 0 });
      const ex = 60 * k, ey = -81 * k; g.fillStyle = '#d9a52c'; g.beginPath(); g.arc(ex, ey, 4.3 * k, 0, S.TAU); g.fill(); g.strokeStyle = P.ink; g.lineWidth = 2.2; g.stroke(); g.fillStyle = '#1d1620'; g.fillRect(ex - 2.6 * k, ey - 1.1 * k, 5.2 * k, 2.2 * k);
      if (hd === 'up') { g.strokeStyle = P.ink; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - 6 * k, ey - 6.4 * k); g.lineTo(ex + 6 * k, ey - 3.6 * k); g.stroke(); }
      g.strokeStyle = P.ink; g.lineWidth = 2.4; g.beginPath(); g.moveTo(69 * k, -70.5 * k); g.lineTo(78 * k, -72 * k); g.stroke();
      g.restore();
    }
    g.restore();
  }
  // its own small cloud, raining on nobody else. t: seconds (the drops fall)
  function cloud(g, x, y, k, t, o = {}) {
    const id = `cloud.${k}`, C1 = part(id, [-50 * k, -30 * k, 50 * k, 22 * k], (h) => { const Q = sm(sc([[-38, 8], [-42, -6], [-26, -14], [-14, -24], [4, -22], [14, -16], [30, -16], [40, -2], [34, 10], [0, 12]], k)); S.fillRows(h, Q, '#8fa3b4', { w: o.w || 5 }); S.outline(h, Q, P.ink, { w: o.lw || 4.2 }); }, { res: o.w ? 1.2 : 2, blur: 3 });
    const f = Math.floor(t * 10);                                          // drops step ten times a second
    for (let i = 0; i < (o.drops || 6); i++) { const n = o.drops || 6, u = ((f * 0.21 + i * 0.37) % 1), dx = (-32 + i * 66 / (n - 1)) * k, dy = (14 + u * (o.fall || 34)) * k; g.strokeStyle = '#3f86ad'; g.lineWidth = Math.max(3.4, 1.7 * k); g.lineCap = 'round'; g.globalAlpha = u > 0.85 ? 0.4 : 1; g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx - 2 * k, y + dy + 7 * k); g.stroke(); g.globalAlpha = 1; }
    pin(g, C1, { x, y, px: 0, py: 0 });
  }

  // ------------------------------------------------------------------ the sky: long laid threads, each its own dye; stops [[y, colour], …]
  function sky(g, id, x0, x1, stops, o = {}) {
    const y0 = stops[0][0], y1 = stops[stops.length - 1][0], w = o.w || 8.4, at = (y) => { let i = 0; while (i < stops.length - 2 && stops[i + 1][0] < y) i++; const [a, ca] = stops[i], [b, cb] = stops[i + 1]; return S.mix(ca, cb, clamp((y - a) / (b - a))); };
    const K0 = part('sky.' + id, [x0, y0, x1, y1], (h) => {
      const r = S.rng(o.seed || 31), wave = (x, y) => Math.sin(x / 210 + y / 95) * 4 + Math.sin(x / 83 - y / 60) * 1.4;
      for (let y = y0 - 6; y < y1 + 8; y += w * 0.92) {                    // each thread runs right across, bending a little with the ones beside it
        const c = at(y + (r() - 0.5) * (o.mix ?? 40)), q = []; for (let x = x0 - 10; x <= x1 + 40; x += 42) q.push([x, y + wave(x, y) + (r() - 0.5) * 1.1]);
        q.b = 0.95 + r() * 0.1; S.sew(h, [q], c, { w: w * 1.02, twist: 0.42, sheen: 0.055, seed: Math.round(y) + 7, shadow: 0.62 });
      }
      if (o.bars !== 0) for (let x = x0 + 46 + r() * 20; x < x1; x += (o.bars || 118) * (0.94 + r() * 0.12)) {      // the threads that hold them, upright and faint
        for (let y = y0; y < y1; y += 46) { const q = [[x + wave(y, x) * 0.5, y], [x + wave(y + 46, x) * 0.5, Math.min(y1, y + 46)]]; S.sew(h, [q], S.lit(at(y + 23), 1.07), { w: w * 0.62, twist: 0.3, sheen: 0.05, shadow: 0.32 }); }
      }
    }, { shadow: 0, res: o.res });
    pin(g, K0);
  }
  function sun(g, x, y, r, c = '#f8dd8a', o = {}) {
    pin(g, part(`sun${x}_${y}_${r}`, [x - r - 70, y - r - 70, x + r + 70, y + r + 70], (h) => {
      for (let i = 0; i < 32; i++) { const a = i / 32 * S.TAU, l = i % 2 ? 34 : 54; S.satin(h, cv([[x + Math.cos(a) * (r + 10), y + Math.sin(a) * (r + 10)], [x + Math.cos(a) * (r + l), y + Math.sin(a) * (r + l)]]), (t) => 11 - 8 * t, c, { w: 4.6 }); }
      const Q = oval(x, y, r, r, 0, 80); S.under(h, Q, c, 0.8); S.sew(h, S.rows(Q, { w: 7, seed: 9, shade: (a, b, d) => 0.93 + d * 0.16 }), c, { w: 7, sheen: 0.4 }); S.outline(h, Q, '#a8651b', { w: 5.4 });
    }, { sh: 0.18 }));
  }
  // ------------------------------------------------------------------ the table: a bleached cloth with a drawn hem
  function table(g, q = {}) {
    const x0 = 92, x1 = 988, y0 = 1096, y1 = 1398;
    const T = part('table', [x0 - 40, y0 - 14, x1 + 40, y1 + 34], (h) => {
      const hem = []; for (let i = 0; i <= 10; i++) hem.push([x1 + 14 - (x1 - x0 + 28) * i / 10, y1 + (i % 2 ? 12 : -4)]);
      const Q = sm([[x0, y0, 1], [x1, y0, 1], [x1 + 8, y0 + 150], [x1 + 14, y1, 1], ...hem.slice(1, -1), [x0 - 14, y1, 1], [x0 - 8, y0 + 150]]);
      h.save(); S.trace(h, Q); h.clip(); h.drawImage(S.linen(x1 - x0 + 80, y1 - y0 + 60, '#f7f0df', { res: 1.35, seed: 5, pitch: 3.9, amp: 0.05, stain: 0.03 }), x0 - 40, y0 - 14, x1 - x0 + 80, y1 - y0 + 60);
      for (const [x, a] of [[x0 + 24, 0.16], [x0 + 58, 0.1], [x1 - 24, 0.16], [x1 - 58, 0.1]]) { const gr = h.createLinearGradient(x - 20, 0, x + 20, 0); gr.addColorStop(0, 'rgba(70,52,60,0)'); gr.addColorStop(0.5, `rgba(70,52,60,${a})`); gr.addColorStop(1, 'rgba(70,52,60,0)'); h.fillStyle = gr; h.fillRect(x - 20, y0, 40, y1 - y0 + 30); }
      const top = h.createLinearGradient(0, y0, 0, y0 + 26); top.addColorStop(0, 'rgba(70,52,60,0.22)'); top.addColorStop(1, 'rgba(70,52,60,0)'); h.fillStyle = top; h.fillRect(x0, y0, x1 - x0, 26); h.restore();
      S.outline(h, Q, P.ink, { w: 6.5 });
    }, { sh: 0.5 });
    pin(g, T, q);
  }
  // spears and pennants standing behind each king
  function spears(g, side, q = {}) {
    const s = side === 'r' ? 1 : -1, X = (x) => (side === 'r' ? x : 1080 - x), col = side === 'r' ? P.red : P.blue, c2 = side === 'r' ? P.gold : P.wool;
    const B = part('spears.' + side, side === 'r' ? [-30, 440, 210, 1000] : [870, 440, 1110, 1000], (h) => {
      [[16, 560, 0], [54, 494, 1], [92, 584, 0]].forEach(([x, y, f], i) => {
        S.stem(h, cv([[X(x), y + 20], [X(x + 3), 1000]]), '#8a5f3a', { w: 7 });
        const H = sm([[X(x), y - 26, 1], [X(x + 11), y], [X(x), y + 24, 1], [X(x - 11), y]]); S.fillRows(h, H, '#dfe3e6', { w: 5 }); S.outline(h, H, P.ink, { w: 4.4 });
        if (f) { const F = sm([[X(x + 3), y + 40, 1], [X(x + 44), y + 50], [X(x + 74), y + 44, 1], [X(x + 56), y + 66], [X(x + 76), y + 90, 1], [X(x + 40), y + 88], [X(x + 3), y + 94, 1]]); S.fillLaid(h, F, i > 1 ? c2 : col, { w: 6.4, ang: 0.05, bars: 0, seed: i }); S.outline(h, F, P.ink, { w: 4.8 }); }
      });
    }, { sh: 0.3 });
    pin(g, B, { px: side === 'r' ? 80 : 1000, py: 1000, r: (q.r || 0), x: q.x || 0 });
  }
  // the running pattern at the hems: a wave with a seed in every bend
  function hemBand(g, y0, y1, X0 = 0, X1 = 1080, o = {}) {
    const m = (y0 + y1) / 2, a = (y1 - y0) * 0.3, n = Math.round((X1 - X0) / 120), W2 = (X1 - X0) / n;
    S.stem(g, cv([[X0, y0], [X1, y0 + 2]]), o.c1 || P.ink, { w: 7 }); S.stem(g, cv([[X0, y1], [X1, y1 - 2]]), o.c1 || P.ink, { w: 7 });
    const pts = []; for (let i = 0; i <= n * 2; i++) pts.push([X0 + i * W2 / 2, m + (i % 2 ? a : -a)]); S.stem(g, cv(pts), o.c2 || P.green, { w: 9 });
    for (let i = 0; i < n * 2; i++) { const x = X0 + (i + 0.5) * W2 / 2 + W2 / 4, up = i % 2; const F = sm([[x - 15, m + (up ? 1 : -1) * a * 0.2], [x, m + (up ? -1 : 1) * a * 0.55], [x + 15, m + (up ? 1 : -1) * a * 0.2], [x, m + (up ? 1 : -1) * a * 0.75]]); S.fillRows(g, F, [P.red, P.gold, P.blue][i % 3], { w: 5.4 }); S.outline(g, F, P.ink, { w: 4.4 }); }
  }
  // ------------------------------------------------------------------ the night: her room, on linen dyed with indigo
  const NIGHT = '#22335a', LAMP = '#e0a03a';
  const yarn = (g, pts, c = '#d2301c', w = 6, o = {}) => S.stem(g, cv(pts), c, { w, tilt: 0.1, ...o });
  const DOOR = [[566, 1344, 1], [566, 640], [592, 480], [676, 376], [794, 340], [912, 376], [996, 480], [1022, 640], [1022, 1344, 1]], WIN = [[92, 768, 1], [92, 520], [140, 410], [282, 356], [424, 410], [472, 520], [472, 768, 1]];
  const FR = (h, P0, w, c) => { S.satin(h, cv(P0), w + 9, '#0b1225', { w: 6, twist: 0 }); S.satin(h, cv(P0), w, c, { w: 6 }); };
  const H1 = [[70, 830, 1], [70, 640, 1], [170, 588], [286, 622], [390, 654], [500, 600, 1], [500, 830, 1]], H2 = [[70, 830, 1], [70, 744, 1], [200, 712], [340, 734], [500, 690, 1], [500, 830, 1]];
  const along = (P0, x) => { const Q = cv(P0.slice(1, -1)); for (let i = 1; i < Q.length; i++) if (Q[i][0] >= x) return lerp(Q[i - 1][1], Q[i][1], (x - Q[i - 1][0]) / Math.max(1e-6, Q[i][0] - Q[i - 1][0])); return Q[Q.length - 1][1]; };
  // her room: q.open 0 a shut door, 1 an arch full of lamplight
  function room(g, q = {}) {
    pin(g, part('wall', [-20, -10, 1100, 1350], (h) => {
      const Q = [[-20, -10], [1100, -10], [1100, 1350], [-20, 1350]], tone = (x) => S.mix('#2b1a34', '#5a3248', clamp((x + 100) / 1000)); h.fillStyle = '#24152c'; h.fillRect(-20, -10, 1120, 1360);
      const r = S.rng(61); for (let x = -16; x < 1100; x += 8.2) { const board = ((x + 20) % 156) < 9, q = []; for (let y = -10; y <= 1350; y += 46) q.push([x + (r() - 0.5) * 1.2, y]); q.b = (board ? 0.45 : 1) * (0.94 + r() * 0.12); S.sew(h, [q], tone(x), { w: 8.6, twist: 0.42, sheen: 0.05, seed: Math.round(x) + 90, shadow: 0.6 }); }
      for (const y of [214, 980]) { const L = []; for (let x = -16; x < 1100; x += 30) L.push([[x, y + Math.sin(x / 90) * 2], [x + 26, y + Math.sin((x + 26) / 90) * 2]]); S.sew(h, L, '#6d4058', { w: 5, twist: 0.3, sheen: 0.1 }); }
    }, { shadow: 0 }));
    g.drawImage(floorCloth(), -20, 1340);
    pin(g, part('win', [40, 300, 530, 830], (h) => {
      const V = sm(WIN); h.save(); S.trace(h, V); h.clip(); S.under(h, V, '#0c1530', 1); S.sew(h, S.laid(V, { w: 7, ang: 0, seed: 12 }), '#101c3d', { w: 7, sheen: 0.06 });
      for (const [x, y] of [[132, 470], [180, 420], [304, 440], [420, 540], [150, 560], [254, 396], [230, 510], [440, 460]]) star(h, x, y, 7);
      S.sew(h, S.rows(oval(366, 478, 32, 32), { w: 5.4 }), '#f3ebd8', { w: 5.4 });
      const hill = (P0, c, s) => { const Q = sm(P0); S.fillLaid(h, Q, c, { w: 7, ang: -0.12, bars: 0, seed: s }); S.stem(h, cv(P0.slice(1, -1)), '#9fb4cf', { w: 5 }); };
      hill(H1, '#2b4a72', 3); hill(H2, '#35637c', 4); h.restore(); FR(h, WIN, 20, '#8a94ad'); FR(h, [[66, 782], [498, 782]], 24, '#8a94ad');
    }, { shadow: 0 }));
    pin(g, part('door' + (q.open ? 1 : 0), [520, 290, 1070, 1370], (h) => {
      const D = sm(DOOR);
      if (q.open) {
        S.fillLaid(h, D, LAMP, { w: 8.4, ang: 0, bars: 52, tack: 60, barC: '#eebb58', seed: 71 });
        const gl = h.createRadialGradient(794, 1000, 40, 794, 1000, 680); gl.addColorStop(0, 'rgba(255,232,150,0.5)'); gl.addColorStop(1, 'rgba(130,52,18,0.4)'); h.save(); S.trace(h, D); h.clip(); h.fillStyle = gl; h.fillRect(540, 320, 500, 1040); h.restore();
      } else {
        S.fillLaid(h, D, '#5a3a2c', { w: 9, ang: 1.5708, bars: 0, seed: 72, fold: (x) => (Math.abs(((x - 566) % 92) - 46) > 41 ? 0.55 : 1) });
        for (const y of [560, 1130]) { S.satin(h, cv([[572, y], [960, y]]), 26, P.ink, { w: 5, twist: 0 }); S.satin(h, cv([[572, y], [958, y]]), 17, '#8f97a5', { w: 5 }); } S.satin(h, oval(626, 880, 22, 26, 0, 30), 10, P.ink, { w: 5, closed: true, twist: 0 }); S.satin(h, oval(626, 880, 22, 26, 0, 30), 5.6, '#c9ced6', { w: 4.6, closed: true });
        S.stem(h, cv([[572, 1338], [1016, 1338]]), '#ffcf6b', { w: 7 });
      }
      FR(h, DOOR, 26, '#8a94ad'); S.stem(h, cv([[-20, 1346], [1100, 1346]]), '#8a94ad', { w: 8 });
    }, { shadow: 0 }));
    S.stem(g, cv([[-20, 1346], [560, 1346]]), '#8a94ad', { w: 8, seed: 3 }); S.stem(g, cv([[1026, 1346], [1100, 1346]]), '#8a94ad', { w: 8, seed: 4 });
  }
  let FC = null; const floorCloth = () => FC || (FC = S.linen(1120, 640, '#26172c', { seed: 8, amp: 0.16 }));
  const inDoor = (g, fn) => { g.save(); g.beginPath(); const D = sm(DOOR); g.moveTo(-60, 1343); g.lineTo(-60, 300); g.lineTo(594, 300); D.slice(0, Math.floor(D.length * 0.5)).forEach(() => 0); g.lineTo(594, 340); g.closePath(); fn(); g.restore(); };
  // the men going home past the window, each with a lantern; q.walk moves them; the smallest one leads the front row, helmet over his eyes
  function goingHome(g, q = {}) {
    g.save(); S.trace(g, sm([[104, 766, 1], [104, 522], [150, 420], [282, 368], [414, 420], [460, 522], [460, 766, 1]])); g.clip();
    const man = (x, y, k, ph, dir, boy, sd) => {
      g.save(); g.translate(x, y - Math.abs(Math.sin(ph)) * 3); g.scale(dir, 1); const id = 'wm' + k + (boy ? 'b' : '') + sd;
      g.fillStyle = 'rgba(255,214,120,0.24)'; g.beginPath(); g.arc(17 * k, -21 * k, 16 * k, 0, S.TAU); g.fill();
      pin(g, part(id, [-26 * k - 4, -58 * k, 30 * k, 8], (h) => {
        const c = sd === 'r' ? '#b5584a' : '#5f8db4'; for (const d of [-4, 4]) S.satin(h, cv([[d * k, -1], [d * k, -11 * k]]), 4.8 * k, '#0b1225', { w: 3, twist: 0 });
        const B = sm([[-9 * k, -9 * k, 1], [-7 * k, -27 * k], [7 * k, -27 * k], [10 * k, -9 * k, 1]]); S.fillRows(h, B, c, { w: 3.8 }); S.outline(h, B, '#0b1225', { w: 3.2 });
        S.knot(h, 1.5 * k, -33 * k, 7.6 * k, '#0b1225'); S.knot(h, 1.5 * k, -33 * k, 6.4 * k, '#cf9b6e'); const hk = boy ? 1.55 : 1, hy = boy ? -31 * k : -36 * k, D = sm([[-9 * k * hk, hy, 1], [-7 * k * hk, hy - 8 * k * hk], [1 * k, hy - 11.5 * k * hk], [9 * k * hk, hy - 8 * k * hk], [11 * k * hk, hy, 1]]); S.fillRows(h, D, '#c3cad8', { w: 3.6 }); S.outline(h, D, '#0b1225', { w: 3.2 });
        S.stem(h, cv([[4 * k, -18 * k], [17 * k, -28 * k]]), '#8a5f3a', { w: 3.4 }); S.knot(h, 17 * k, -21 * k, 6 * k, '#0b1225'); S.knot(h, 17 * k, -21 * k, 4.6 * k, '#ffd66e');
      }, { shadow: 0, res: 3 })); g.restore();
    };
    const w = q.walk || 0; for (let i = 0; i < 6; i++) { const x = 84 + ((i * 70 + w * 30) % 420); man(x, along(H1, x) + 2, 1.05, i + w * 6, 1, 0, 'r'); }
    for (let i = 0; i < 5; i++) { const x = 486 - ((i * 84 + (i ? 26 : 0) + w * 46) % 446); man(x, along(H2, x) + 2, i ? 1.5 : 1.3, i * 2 + w * 7, -1, i === 0, 'b'); }
    g.restore();
  }
  function bed(g) {                                                         // a low bed with a blanket, the bag stands on it
    pin(g, part('bed', [-60, 1170, 560, 1360], (h) => { const B = sm([[-40, 1196, 1], [500, 1196, 1], [512, 1240], [506, 1344, 1], [-40, 1344, 1]]); S.fillLaid(h, B, '#2f6f78', { w: 8, ang: 1.5708, bars: 0, seed: 7, fold: (x) => (Math.floor((x + 40) / 46) % 3 === 1 ? 1.35 : 1) }); S.outline(h, B, P.ink, { w: 6.4 }); S.stem(h, cv([[-40, 1222], [508, 1222]]), '#1c4650', { w: 5 }); }));
  }
  function bag(g, q = {}) {                                                 // a travelling bag packed in a hurry: a boot, a rolled gown, a sleeve hanging out
    pin(g, part('bag', [-130, -236, 140, 16], (h) => {
      const F = (p, c, o = {}) => { const Q = sm(p); S.fillRows(h, Q, c, { w: 5.6, seed: o.s || 1 }); S.outline(h, Q, P.ink, { w: 4.8 }); return Q; };
      F([[-70, -108, 1], [-74, -178], [-66, -204, 1], [-38, -204, 1], [-36, -150], [-14, -132], [-16, -108, 1]], '#6b3f2a', { s: 2 }); S.stem(h, cv([[-74, -186], [-38, -186]]), P.ink, { w: 3.6 });
      F([[-24, -106, 1], [-22, -152, 1], [48, -164, 1], [52, -106, 1]], '#3f8a86', { s: 3 }); for (const y of [-120, -134, -148]) S.stem(h, cv([[-20, y], [16, y - 4], [49, y - 6]]), P.ink, { w: 3.2 });
      F([[40, -106], [46, -150], [74, -160], [92, -138], [86, -106]], '#c9705c', { s: 4 });
      const B = sm([[-98, -116, 1], [98, -116, 1], [112, -56], [98, 0, 1], [-98, 0, 1], [-112, -56]]); S.fillLaid(h, B, '#8d5236', { w: 7.6, bars: 30, tack: 28, barC: '#bd8056', seed: 8 }); S.outline(h, B, P.ink, { w: 6 });
      F([[56, -120, 1], [96, -118, 1], [104, -70], [96, -42, 1], [72, -44, 1], [74, -78]], '#c9705c', { s: 6 });
      S.satin(h, cv([[-100, -112], [60, -112]]), 19, P.ink, { w: 5, twist: 0 }); S.satin(h, cv([[-98, -112], [58, -112]]), 12, P.gold, { w: 5 }); S.knot(h, -20, -90, 11, P.gold);
    }), q);
  }
  const curl2 = (x, y, r) => { const p = []; for (let a = 0; a < 9; a += 0.5) p.push([x + Math.cos(a) * r * (1 - a / 11), y + Math.sin(a) * r * (1 - a / 11)]); return cv(p); };
  function sword(g, q = {}) {
    const K0 = part('sword', [-74, -64, 560, 64], (h) => {
      const B = sm([[40, -21, 1], [430, -18], [500, -12], [540, 0, 1], [500, 12], [430, 18], [40, 21, 1]]); S.fillLaid(h, B, '#b4c3d1', { w: 7, ang: 0, bars: 0, seed: 8, under: 0.75 }); S.stem(h, cv([[52, -11], [480, -9]]), '#eef4f8', { w: 5 }); S.stem(h, cv([[52, 0], [470, 0]]), '#6f8193', { w: 6 }); S.outline(h, B, P.ink, { w: 8 });
      S.satin(h, cv([[-34, 0], [28, 0]]), 30, P.ink, { w: 5, twist: 0 }); S.satin(h, cv([[-32, 0], [26, 0]]), 22, '#7c4a35', { w: 6 }); S.satin(h, cv([[-20, 0], [-14, 0]]), 23, P.gold, { w: 5 }); S.satin(h, cv([[4, 0], [10, 0]]), 23, P.gold, { w: 5 });
      const D = oval(36, 0, 14, 46); S.fillRows(h, D, P.gold, { w: 6 }); S.outline(h, D, P.ink, { w: 5.6 }); S.knot(h, -48, 0, 20, P.ink); S.knot(h, -48, 0, 16.5, P.gold);
    }, { px: 0, py: 0, sh: 0.5 });
    pin(g, K0, q);
  }
  // the living border: q.mood 'war' | 'turn' | 'cheese' …; y the ground
  const ROW = [[40, 1, 0.92], [122, 2, 0.98], [204, 0, 0.9], [288, 1, 0.96]];
  function strip(g, Y, t, q = {}) {
    S.stem(g, cv([[-20, Y + 4], [1100, Y + 4]]), P.ink, { w: 7 });
    for (const sd of ['r', 'b']) {
      const X = (x) => (sd === 'r' ? x : 1080 - x), fl = sd === 'b';
      ROW.forEach(([x, hair, k], i) => soldier(g, { side: sd, x: X(x), y: Y, k, hair: sd === 'r' ? hair : (hair + 1) % 3, face: q.face || 'side', spear: q.spear || 'level', flip: fl, look: q.look ? [(fl ? -1 : 1) * q.look[0], q.look[1]] : null, ...(q.each ? q.each(sd, i) : {}) }));
    }
    soldier(g, { side: 'r', x: 386, y: Y, boy: 1, face: q.face || 'side', spear: 'down', tip: -0.26, look: q.look, ...(q.redBoy || {}) });
    soldier(g, { side: 'b', x: 694, y: Y, boy: 1, blind: 1, face: 'side', spear: 'up', flip: 1, tip: 0.06, ...(q.blueBoy || {}) });
    if (q.goat !== false) { goat(g, { x: 524, y: Y, k: 1.16, head: 'graze', ...(q.goat || {}) }); cloud(g, 520, Y - 98, 0.74, t, { fall: 20 }); }
  }
  // ------------------------------------------------------------------ the last picture: hills at night, two lines going home, two boys and a cheese
  function lantern(g, x, y, k = 1) { g.save(); const gl = g.createRadialGradient(x, y, 2, x, y, 46 * k); gl.addColorStop(0, 'rgba(255,214,120,0.55)'); gl.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gl; g.fillRect(x - 50 * k, y - 50 * k, 100 * k, 100 * k); g.restore(); pin(g, part('lamp' + k, [-14 * k, -14 * k, 14 * k, 14 * k], (h) => { S.knot(h, 0, 0, 8.6 * k, '#0b1225'); S.knot(h, 0, 0, 6.6 * k, '#ffd66e'); }, { shadow: 0, res: 2, px: 0, py: 0 }), { x, y }); }
  const HILLS = [
    [[[-30, 1000, 1], [-30, 800, 1], [160, 742], [400, 812], [640, 776], [860, 722], [1110, 800, 1], [1110, 1100, 1], [-30, 1100, 1]], '#23406b', '#7f97bd'],
    [[[-30, 1120, 1], [-30, 960, 1], [220, 918], [520, 966], [800, 900], [1110, 958, 1], [1110, 1300, 1], [-30, 1300, 1]], '#2b5474', '#8fb0c4'],
    [[[-30, 1300, 1], [-30, 1180, 1], [300, 1132], [540, 1120], [780, 1132], [1110, 1180, 1], [1110, 1960, 1], [-30, 1960, 1]], '#2f6a6a', '#a9cdbf'],
  ];
  // a plain lantern: a ring, a peaked lid, four panes in a dark frame. x y = the top of its ring
  function boxLamp(h, x, y, k, on = true) {
    const M = (L) => L.map((p) => [x + p[0] * k, y + p[1] * k, p[2]]); S.stem(h, oval(x, y + 5 * k, 5 * k, 5 * k, 0, 16), P.ink, { w: 3, closed: true });
    const B = sm(M([[-15, 24, 1], [15, 24, 1], [18, 58, 1], [-18, 58, 1]])), R = sm(M([[-20, 24, 1], [0, 9, 1], [20, 24, 1]])), F = sm(M([[-20, 57, 1], [20, 57, 1], [18, 65, 1], [-18, 65, 1]]));
    S.fillLaid(h, B, on ? '#ffd45e' : '#6f5a44', { w: 4.4, ang: 1.5708, bars: 0, under: 0.94 }); if (on) S.fillRows(h, sm(M([[0, 32, 1], [5, 44], [0, 52], [-5, 44]])), '#fff6d8', { w: 3.4, under: 0.98 });
    S.outline(h, B, P.ink, { w: 4 }); S.stem(h, cv(M([[-6, 24], [-7, 58]])), P.ink, { w: 2.4 }); S.stem(h, cv(M([[6, 24], [7, 58]])), P.ink, { w: 2.4 });
    for (const Q of [R, F]) { S.fillRows(h, Q, '#5b4a52', { w: 4 }); S.outline(h, Q, P.ink, { w: 3.6 }); }
  }
  const star = (h, x, y, k, w = 3) => { for (const a of [0.3, 1.347, 2.394]) S.stem(h, cv([[x - Math.cos(a) * k, y - Math.sin(a) * k], [x + Math.cos(a) * k, y + Math.sin(a) * k]]), '#efe6d2', { w }); };   // six points: a star, never a cross
  function hills(g) {
    sky(g, 'night', -20, 1100, [[0, '#0d1733'], [420, '#16244c'], [760, '#26407a'], [1000, '#31508a']], { seed: 81, mix: 80 });
    pin(g, part('nightsky', [-20, 200, 1100, 760], (h) => {
      const r = S.rng(17); for (let i = 0; i < 26; i++) { const x = 40 + r() * 1000, y = 250 + r() * 380; if (Math.hypot(x - 540, y - 470) < 150) continue; const k = 4 + r() * 5; star(h, x, y, k, 2.6); }
    }, { shadow: 0 }));
    HILLS.forEach(([P0, c, e], i) => pin(g, part('hill' + i, S.bbox(sm(P0), 12), (h) => { const Q = sm(P0); S.fillLaid(h, Q, c, { w: 8, ang: [-0.1, 0.08, 0.02][i], bars: 96, tack: 200, barC: S.lit(S.hex(c), 1.12), seed: 90 + i, sheen: 0.06 }); S.stem(h, cv(P0.slice(1, -2)), e, { w: 6 }); }, { shadow: 0 })));
  }
  // a boy, as big in the frame as his father was: a small face under a helmet made for somebody else. Facing right; flip for the other one.
  // q: side, blind (it has slipped over his eyes), jaw 0..1 (chewing), look, tip, lift
  function boy(g, q = {}) {
    const sd = q.side || 'r', id = 'boy.' + sd, r = sd === 'r', c = r ? P.red : P.blue, sh = (n, p, col, o = {}) => K.shape(id + n, p, col, 'rows', { w: 6, lw: 5.4, ...o });
    g.save(); g.translate(q.x || 0, q.y || 0); g.scale(q.flip ? -1 : 1, 1);
    if (q.coat !== false) pin(g, K.shape(id + 'coat', [[96, 1420, 1], [104, 1180], [150, 1084], [236, 1046], [330, 1060], [392, 1120], [420, 1230], [424, 1420, 1]], c, 'laid', { w: 8, bars: 42, tack: 34, barC: r ? P.redL : P.blueL, seed: 12 }));
    g.save(); g.translate(280, 1040); g.rotate(q.nod || 0); g.translate(-280, -1040);
    pin(g, sh('neck', [[236, 990], [320, 990], [330, 1078], [226, 1078]], P.skinD));
    const jw = q.jaw || 0, F = r ? [[196, 800], [300, 770], [396, 800], [412, 846], [410, 872], [440, 896], [452, 914], [438, 930], [414, 934], [416, 956], [404, 996], [360, 1030], [286, 1034], [224, 1008], [192, 940], [184, 866]]
      : [[206, 800], [300, 770], [384, 800], [398, 846], [398, 874], [436, 902], [446, 916], [430, 928], [404, 932], [404, 956], [398, 1004], [366, 1040], [300, 1044], [244, 1012], [208, 940], [198, 866]];
    pin(g, sh('head', F, P.skin, { w: 5.8, seed: 4, shade: (x, y, d) => 0.92 + 0.14 * d }));
    const L = (n, p, col = P.ink, w = 4.6) => pin(g, K.line(id + n, p, col, w));
    if (r) for (const [x, y] of [[352, 902], [372, 914], [340, 922], [384, 898]]) { g.fillStyle = '#a5603a'; g.beginPath(); g.arc(x, y, 3.4, 0, S.TAU); g.fill(); }
    L('ala', [[420, 890], [406, 908], [416, 926]]); L('nos', [[428, 926], [436, 920]], P.ink, 4);
    if (!q.blind) { K.eye(g, id + '.eye', { x: 370, y: 862, w: 24, h: 16, open: q.open ?? 0.9, look: q.look || [0.7, 0.3], skin: P.skin, bag: 0 }); L('brow', r ? [[346, 832], [372, 824], [398, 832]] : [[346, 834], [372, 828], [396, 834]], r ? '#9a5526' : '#3b2a2c', 6.4); }
    if (jw > 0.15) { const n = Math.round(jw * 3); pin(g, part(id + 'mo' + n, [350, 930, 440, 1010], (h) => { const Q = sm([[372, 960], [398, 954], [416, 958], [410, 970 + n * 5], [388, 974 + n * 6]]); S.fillRows(h, Q, P.mouth, { w: 4.6 }); S.outline(h, Q, P.ink, { w: 4.2 }); }, { shadow: 0 })); } else L('sm', [[416, 960], [396, 972], [372, 966], [362, 954]]);
    L('cheek', [[344, 940], [352, 962], [348, 982]], P.skinD, 4);
    pin(g, sh('ear', [[232, 862], [254, 852], [268, 872], [262, 906], [242, 916], [230, 896]], P.skinD, { w: 5 }));
    pin(g, K.shape(id + 'mop', r ? [[186, 880], [178, 806], [206, 746], [280, 722], [356, 736], [404, 786], [424, 836, 1], [392, 822], [372, 846, 1], [346, 816], [318, 840, 1], [292, 812], [262, 842, 1], [246, 838], [240, 900, 1], [222, 872], [206, 912, 1]] : [[196, 886], [184, 806], [214, 744], [290, 722], [360, 740], [400, 790], [410, 842, 1], [378, 816], [350, 838, 1], [330, 808], [296, 834, 1], [272, 814], [252, 850, 1], [244, 902, 1], [228, 876], [212, 918, 1]], r ? P.ging : '#3b2a2c', 'rows', { w: 5.8, lw: 5, seed: 3, top: (h) => { for (const q0 of [[[214, 800], [250, 760], [310, 744]], [[232, 822], [276, 782], [344, 768]], [[300, 800], [340, 784], [382, 800]]]) S.stem(h, cv(q0), r ? '#8a4a1e' : '#59434a', { w: 4 }); } }));
    pin(g, part(id + 'helm', [70, 520, 580, 900], (h) => {
      const D = sm([[132, 812, 1], [128, 720], [170, 622], [262, 566], [354, 562], [446, 612], [492, 706], [494, 806, 1], [310, 778]]); S.fillRows(h, D, '#aeb8c8', { w: 7, seed: 6, shade: (x, y, d) => 0.88 + 0.22 * d }); S.outline(h, D, P.ink, { w: 6 });
      S.stem(h, cv([[196, 640], [176, 700], [172, 764]]), '#dfe6ee', { w: 6 }); for (const [x, y] of [[180, 790], [246, 776], [312, 770], [378, 774], [444, 788]]) { S.knot(h, x, y, 8, P.ink); S.knot(h, x, y, 5.8, '#e6ebf0'); }
      const B = cv([[100, 830], [200, 806], [312, 798], [424, 806], [530, 826]]); S.satin(h, B, 33, P.ink, { w: 5, twist: 0 }); S.satin(h, B, 23, '#d5dbe3', { w: 5.4 });
      S.knot(h, 312, 550, 17, P.ink); S.knot(h, 312, 550, 13, c);
    }, { px: 230, py: 830 }), { y: (q.blind ? 58 : -8) + (q.lift || 0), r: q.tip ?? (q.blind ? 0.05 : -0.09) });
    g.restore();
    if (q.arm !== false) { const a = q.hand || [404, 1150], A = cv([[180, 1190], [(180 + a[0]) / 2 - 10, (1190 + a[1]) / 2 + 56], a]); pin(g, part(`${id}arm${a.map(Math.round).join('_')}`, S.bbox(A, 60), (h) => { S.satin(h, A, (t) => 70 - 14 * t, P.ink, { w: 6, twist: 0 }); S.satin(h, A, (t) => 60 - 14 * t, r ? P.redD : P.blueD, { w: 6 }); const H = oval(a[0] + 12, a[1], 27, 22, 0, 24); S.fillRows(h, H, P.skin, { w: 5.6 }); S.outline(h, H, P.ink, { w: 5 }); for (const d of [-6, 5, 16]) S.stem(h, cv([[a[0] + 16 + d * 0.5, a[1] - 12 + d], [a[0] + 34, a[1] - 9 + d]]), P.ink, { w: 3.4 }); })); if (q.wedge) wedge(g, a[0] + 40, a[1] - 26, q.wedge); }
    g.restore();
  }
  // The same boy, whole, walking home: feet at 0,0, facing right, about 900 units tall (most of it helmet). ph: the walk, in turns · near, far: what his
  // hands do ('swing', 'push' the helmet up from behind, 'wave', or a point [x, y] to hold on to) · the rest as boy()
  function boyWalk(g, q = {}) {
    const HA = window.HANDS, sd = q.side || 'b', c = sd === 'r' ? P.red : P.blue, cD = sd === 'r' ? P.redD : P.blueD, cL = sd === 'r' ? P.redL : P.blueL, k = q.k || 0.36, ph = (q.ph || 0) * S.TAU, sw = Math.sin(ph), bob = -Math.abs(Math.cos(ph)) * 20, w = q.w || 0;
    g.save(); g.translate(q.x, q.y); g.scale(k * (q.flip ? -1 : 1), k); g.translate(-280, -1440);
    const leg = (n, hx, s) => { const f = [hx + s * 78, 1418 - Math.max(0, s * (Math.cos(ph) > 0 ? 1 : -1)) * 16], kn = [(hx + f[0]) / 2 + 14, 1360]; pin(g, part(`bw.leg${n}.${Math.round(f[0])}.${Math.round(f[1])}.${Math.round(bob)}`, S.bbox([[hx, 1270], f], 70), (h) => { const A = cv([[hx, 1276 + bob], kn, f]); S.satin(h, A, 66, P.ink, { w: 7, twist: 0 }); S.satin(h, A, 52, LEG, { w: 7 }); const B = sm([[f[0] - 34, f[1] - 26], [f[0] + 14, f[1] - 30], [f[0] + 58, f[1] - 4], [f[0] + 56, f[1] + 20], [f[0] - 34, f[1] + 20]]); S.fillRows(h, B, '#6b3f2a', { w: 7 }); S.outline(h, B, P.ink, { w: 8 }); })); };
    leg('f', 300, -sw); leg('n', 258, sw);
    g.translate(0, bob);
    const A = { w0: 86, w1: 74, w2: 78, col: cD, barC: cL, bars: 40, yw: 8, lw: 8, hw: 6, reach: 0 }, hand = (n, how, at) => {
      if (how === 'swing') HA.arm(g, { ...A, id: 'bw' + n + sd, at, el: [at[0] - 10 - sw * 40 * (n === 'n' ? 1 : -1), 1210], to: [at[0] + 10 - sw * 86 * (n === 'n' ? 1 : -1), 1286], hand: 'fist', hs: 1.2 });
      if (how === 'push') HA.arm(g, { ...A, id: 'bwp' + sd, at, el: [58, 1060], to: [96, 906], hand: 'open', hs: 1.3, turn: 0.1, flip: true });
      if (how === 'wave') { const v = Math.round(Math.sin(w * 15)); HA.arm(g, { ...A, id: 'bww' + sd, at, el: [500, 1170], to: [576 + v * 18, 1000], hand: 'open', hs: 1.7, turn: v * 0.24 }); }
    };
    hand('f', q.far || 'swing', [336, 1130]);
    pin(g, K.shape('bw.tunic' + sd, [[176, 1120], [214, 1064], [280, 1046], [346, 1064], [384, 1124], [404, 1310, 1], [156, 1310, 1]], c, 'laid', { w: 8.5, bars: 46, tack: 38, barC: cL, seed: 12, lw: 8 })); pin(g, part('bw.belt' + sd, [140, 1200, 420, 1260], (h) => S.satin(h, cv([[166, 1226], [280, 1234], [396, 1226]]), 26, '#6b3f2a', { w: 7 }), { shadow: 0 }));
    boy(g, { ...q, x: 0, y: 0, flip: 0, side: sd, coat: false, arm: false });
    hand('n', q.near || 'swing', [214, 1130]);
    g.restore();
  }
  function wedge(g, x, y, bite) { pin(g, part('wedge' + Math.round(bite * 3), [-50, -46, 60, 40], (h) => { const b = Math.round(bite * 3) / 3, Q = sm([[-40, 20, 1], [-36, -14, 1], [50 - 34 * b, -6 - 8 * b, 1], [46 - 30 * b, 24, 1]]); S.fillRows(h, Q, '#f0c85a', { w: 5 }); S.outline(h, Q, P.ink, { w: 5 }); S.knot(h, -14, 4, 7, '#c78a2a'); }, {}), { x, y, px: 0, py: 0 }); }
  // the goat's head, turned to us, in the interpreter's place. q: chew -1..1, up 0..1 (how far it has risen), look (unused: it looks at you)
  function goatHead(g, q = {}) {
    const W = '#f1e8d5', H = '#8c7a62', ch = q.chew || 0; g.save(); g.translate(q.x || 0, q.y || 0); if (q.s) { g.translate(540, 1000); g.scale(q.s, q.s); g.translate(-540, -1000); }
    const f = (n, p, c, o = {}) => K.shape('gh.' + n, p, c, 'rows', { w: 6.4, lw: 5.6, under: 0.84, ...o });
    if (q.neck !== 0) pin(g, f('neck', [[484, 1000], [596, 1000], [612, 1120], [632, 1300, 1], [448, 1300, 1], [468, 1120]], W, { seed: 4 }));
    for (const s of [-1, 1]) { const A = cv([[540 + s * 24, 878], [540 + s * 34, 812], [540 + s * 52, 752], [540 + s * 84, 712], [540 + s * 112, 710]]); pin(g, part('gh.horn' + s, S.bbox(A, 30), (h) => { S.satin(h, A, (t) => 41 - 27 * t, P.ink, { w: 5.4, twist: 0 }); S.satin(h, A, (t) => 32 - 25 * t, H, { w: 5.4 }); }));
      pin(g, f('ear' + s, [[540 + s * 56, 902], [540 + s * 98, 888], [540 + s * 134, 912], [540 + s * 104, 934], [540 + s * 64, 930]], '#e3d3b8', { px: 540 + s * 56, py: 912 }), { r: s * (q.ear || 0) }); }
    pin(g, f('face', [[540, 852], [584, 862], [604, 902], [596, 962], [574, 1028], [540, 1052], [506, 1028], [484, 962], [476, 902], [496, 862]], W, { seed: 6, shade: (x, y, d) => 0.92 + 0.14 * d }));
    pin(g, K.flow('gh.tuft', [[516, 846], [508, 884], [524, 922]], [[566, 846], [572, 884], [548, 926]], '#d8caae', { w: 5.6, seed: 4, lw: 4.6 }));
    const lid = Math.round((q.lid ?? 1) * 3), pu = q.pup || [0, 0];                    // lid 1 = half shut, unimpressed; 0 = wide open
    for (const s of [-1, 1]) {
      const x = 540 + s * 33, y = 932, B0 = [x - 36, y - 40, x + 36, y + 32], ly = y - 19 + lid * 5.4;
      pin(g, part('gh.eb' + s, B0, (h) => { const Q = oval(x, y, 22, 18, 0, 26); S.fillRows(h, Q, '#e0a92f', { w: 4.6 }); S.outline(h, Q, P.ink, { w: 4.6 }); }, { shadow: 0 }));
      pin(g, part('gh.pu' + s, B0, (h) => S.satin(h, cv([[x - 13, y + 1], [x + 13, y + 1]]), 9.5, '#1d1620', { w: 4, twist: 0 }), { shadow: 0 }), { x: pu[0] * 6, y: pu[1] * 8 });
      pin(g, part('gh.li' + s + lid, B0, (h) => { const T = sm([[x - 26, ly, 1], [x - 21, y - 20], [x, y - 26], [x + 21, y - 20], [x + 26, ly, 1]]); S.fillRows(h, T, '#e6dac2', { w: 4.6 }); S.stem(h, cv([[x - 26, ly], [x + 26, ly]]), P.ink, { w: 6.4 }); }, { shadow: 0 }), { r: (q.cross || 0) * s, px: x, py: y });
    }
    if (q.behind) q.behind(g);
    const mx = ch * 13, my = Math.abs(ch) * 7;
    pin(g, K.flow('gh.beard', [[516, 1046], [510, 1092], [522, 1150], [538, 1186]], [[564, 1046], [572, 1092], [558, 1150], [542, 1188]], '#d8caae', { w: 5.6, seed: 7, lw: 5, px: 540, py: 1046 }), { x: mx, y: my, r: -ch * 0.12 });
    pin(g, f('muz', [[504, 1008], [540, 996], [576, 1008], [582, 1034], [562, 1054], [540, 1058], [518, 1054], [498, 1034]], '#e6d2b8', { seed: 8 }), { x: mx, y: my });
    for (const s of [-1, 1]) pin(g, K.line('gh.no' + s, [[540 + s * 9, 1016], [540 + s * 18, 1011], [540 + s * 22, 1018]], P.ink, 4.6), { x: mx * 0.6, y: my * 0.6 });
    pin(g, K.line('gh.mo', [[512, 1036], [526, 1044], [540, 1034], [554, 1044], [568, 1036]], P.ink, 4.6), { x: mx, y: my });
    g.restore();
  }
  function cheese(g, q = {}) {                                              // where the table was: one enormous cheese
    pin(g, part('cheese', [170, 1080, 910, 1430], (h) => {
      const B = sm([[214, 1168, 1], [866, 1168, 1], [866, 1330], [700, 1388], [540, 1400], [380, 1388], [214, 1330]]), T = oval(540, 1168, 326, 62, 0, 90);
      S.fillLaid(h, B, '#d9982c', { w: 8, ang: 1.5708, bars: 0, seed: 21, fold: (x) => 1.12 - Math.abs(x - 540) / 900 }); S.outline(h, B, P.ink, { w: 6.4 }); S.fillRows(h, T, '#f4d474', { w: 7.4, seed: 22 }); S.outline(h, T, P.ink, { w: 6 });
      { const C0 = sm([[540, 1168, 1], [856, 1183, 1], [856, 1338, 1], [762, 1370, 1], [762, 1213, 1]]); S.fillRows(h, C0, '#fae7a4', { w: 7, seed: 24 }); S.outline(h, C0, P.ink, { w: 6 }); S.stem(h, cv([[762, 1213], [762, 1370]]), P.ink, { w: 6 }); for (const [x, y, r] of [[808, 1250, 17], [828, 1310, 11], [742, 1194, 7]]) { S.fillRows(h, oval(x, y, r * 0.8, r, 0, 22), '#d9b04e', { w: 4.6 }); S.outline(h, oval(x, y, r * 0.8, r, 0, 22), P.ink, { w: 3.8 }); } }
      for (const [x, y, r] of [[330, 1268, 25], [474, 1310, 18], [612, 1262, 29], [700, 1322, 17], [270, 1330, 13], [560, 1360, 13]]) { S.fillRows(h, oval(x, y, r * 1.1, r, 0, 26), '#a86f1f', { w: 5 }); S.outline(h, oval(x, y, r * 1.1, r, 0, 26), P.ink, { w: 4.4 }); }
      for (const [x, y, r] of [[400, 1160, 15], [520, 1192, 14], [640, 1142, 10]]) { S.fillRows(h, oval(x, y, r * 1.5, r * 0.6, 0, 22), '#c98f30', { w: 4.4 }); S.outline(h, oval(x, y, r * 1.5, r * 0.6, 0, 22), P.ink, { w: 3.8 }); }
    }), q);
  }
  // the men on the hills, going home both ways, a lantern each. t: seconds
  function lines(g, t) {
    for (const [i, x0, sp, n, d, k] of [[0, 500, 62, 9, -1, 0.62], [0, 580, 62, 9, 1, 0.62], [1, 470, 104, 6, -1, 0.95], [1, 610, 104, 6, 1, 0.95]]) for (let j = 0; j < n; j++) {
      const x = x0 + d * (j * sp + ((t * 30 * k) % sp)), y = along(HILLS[i][0].slice(0, -1), x); if (x < -40 || x > 1120) continue;
      soldier(g, { side: d < 0 ? 'r' : 'b', x, y: y + 3, k, face: 'side', spear: 'none', flip: d < 0, walk: t * 1.5 + j * 0.37, hair: j % 3, arm: [22, -56], hold: (h, a, b) => lantern(h, a + 6, b + 14, 0.9) });
    }
  }
  function lastPicture(g, q = {}) {
    const t = q.t || 0; hills(g); if (q.moon !== false) moon(g, 540, 560, 118); lines(g, t);
    const up = q.up ?? 1;
    if (up > 0) { cloud(g, 540, 650 + 260 * (1 - up), 1.9, t, { fall: 30 }); goatHead(g, { y: -14 + 330 * (1 - up), chew: q.chew || 0, ear: q.ear || 0 }); }
    boy(g, { side: 'r', x: -38, y: 40, ...(q.red || {}) }); boy(g, { side: 'b', x: 1118, y: 40, flip: 1, blind: 1, ...(q.blue || {}) });
    cheese(g, { y: 26, ...(q.cheese || {}) });
    if (q.front) q.front(g);
  }
  // the goat to itself: side on, its head turned to us, wet. x y = between its feet; up 0..1 = how far the head has come up
  function goatBig(g, q = {}) {
    const W = '#f1e8d5', u = q.up ?? 1, t = q.t || 0; g.save(); g.translate(q.x, q.y);
    const f = (n, p, c, o = {}) => K.shape('gb.' + n, p, c, 'rows', { w: 9, lw: 9.5, under: 0.84, blur: 7, ...o }), leg = (n, a, b) => { const A = cv([a, b]); pin(g, part('gb.' + n, S.bbox(A, 60), (h) => { S.satin(h, A, 74, P.ink, { w: 7, twist: 0 }); S.satin(h, A, 58, W, { w: 7 }); S.satin(h, cv([[b[0], b[1] - 34], [b[0], b[1] + 4]]), 61, '#4b3a44', { w: 7 }); }, { blur: 7 })); };
    leg('l1', [-322, -270], [-334, -6]); leg('l2', [-196, -260], [-184, -4]); leg('l3', [90, -260], [84, -6]); leg('l4', [204, -270], [218, -4]);
    { const A = cv([[-392, -500], [-456, -556], [-446, -640]]); pin(g, part('gb.tail', S.bbox(A, 60), (h) => { S.satin(h, A, (k) => 70 - 24 * k, P.ink, { w: 7, twist: 0 }); S.satin(h, A, (k) => 54 - 22 * k, W, { w: 7 }); }, { px: -392, py: -500 }), { r: Math.sin(t * 9) * 0.12 }); }
    pin(g, f('body', [[-400, -500], [-312, -590], [-70, -604], [130, -612], [262, -596], [312, -440], [280, -290], [150, -232], [-70, -214], [-300, -232], [-396, -330]], W, { seed: 4, top: (h) => { for (let i = 0; i < 16; i++) { const x = -330 + i * 36, y = -290 + (i % 3) * 16; S.stem(h, cv([[x, y], [x - 7, y + 46], [x + 4, y + 88]]), i % 2 ? '#cfc4ab' : '#ddd1b8', { w: 6.6 }); } } }));
    for (let i = 0; i < 6; i++) { const k = (t * 1.6 + i * 0.37) % 1; g.save(); g.globalAlpha *= 1 - k; g.strokeStyle = '#3f86ad'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); const x = -300 + i * 70, y = -196 + k * 150; g.moveTo(x, y); g.lineTo(x - 2, y + 22); g.stroke(); g.restore(); }   // wet through
    g.save(); g.translate(168, -352 + 260 * (1 - u)); g.scale(2.12, 2.12); g.translate(-540, -1010); goatHead(g, { chew: q.chew || 0, ear: q.ear || 0, lid: q.lid ?? 1, pup: q.pup || [0, 0], cross: q.cross || 0, neck: 0 }); g.restore();
    g.restore();
    cloud(g, q.x - 208, q.y - 742, 4.4, t, { fall: 34, w: 9, lw: 8, drops: 11 });
  }
  // The last picture, part for part the first: a boy where each king was, a cheese where the table was, a low moon where the sun was, and the goat
  // where she was. w: the clock on twos; T: the film's times
  const EAT = [[-60, 1290], [100, 1282], [330, 1296], [560, 1300], [712, 1282], [764, 1206], [728, 1080], [650, 972], [566, 914]];
  function meadow(g) {
    pin(g, part('meadow', [-20, 1440, 1100, 1930], (h) => {
      const r = S.rng(23); for (let i = 0; i < 34; i++) { const x = r() * 1080, y = 1490 + r() * 400, k = 0.7 + r() * 0.8, c = r() < 0.5 ? '#7fae8c' : '#4f8f7c'; for (const d of [-1, 0, 1]) S.stem(h, cv([[x + d * 5 * k, y], [x + d * 9 * k, y - 18 * k], [x + d * 17 * k, y - (d ? 30 : 38) * k]]), c, { w: 5 }); if (r() < 0.36) { const fx = x + (r() - 0.5) * 60, fy = y - 24 * k; for (let a = 0; a < 5; a++) S.knot(h, fx + Math.cos(a * 1.257) * 8, fy + Math.sin(a * 1.257) * 8, 5.4, '#efe6d2'); S.knot(h, fx, fy, 4.6, '#dba02a'); } }
    }, { shadow: 0 }));
  }
  function lastPicture2(g, q) {
    const { t, w, T } = q, L = window.LT, bk = (u, k = 1) => { u = clamp(u); const c = 1.7 * k; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
    hills(g); moon(g, 838, 452, 92, '#f0c25e'); lines(g, t); meadow(g);
    const up = bk((w - T.goatUp) / 0.26, 0.7), part2 = bk((w - T.goatUp - 0.02) / 0.2, 0.8), ch = t > T.eat ? Math.sin(w * 13) : 0, tk = clamp((w - T.tink + 0.08) / 0.08), hit = t > T.tink ? Math.exp(-(t - T.tink) * 9) * Math.sin((t - T.tink) * 46) : 0;
    // the string: how far it has been pulled in, letter by letter
    const P0 = cv(EAT, 6), D = [0]; for (let i = 1; i < P0.length; i++) D.push(D[i - 1] + Math.hypot(P0[i][0] - P0[i - 1][0], P0[i][1] - P0[i - 1][1])); const LEN = D[D.length - 1], at = (s) => { s = clamp(s, 0, LEN); let i = 1; while (i < D.length - 1 && D[i] < s) i++; const f = (s - D[i - 1]) / Math.max(1e-6, D[i] - D[i - 1]); return [lerp(P0[i - 1][0], P0[i][0], f), lerp(P0[i - 1][1], P0[i][1], f), Math.atan2(P0[i][1] - P0[i - 1][1], P0[i][0] - P0[i - 1][0])]; };
    const CAP = 116, word = 'WET GOAT', cs = []; { let s = 246; for (const c of word) { if (c === ' ') { s += 34 * CAP / 100; continue; } const gw = L.glyph(c) * CAP / 100; cs.push([c, s + gw / 2]); s += gw + 13 * CAP / 100; } }
    // it eats them one at a time, the last first: each letter is sucked along the thread and up; the ones still waiting hang where they are, right way up
    const step1 = (T.end - T.eat - 0.02) / cs.length, FLY = 0.34, swing = t < T.goatUp + 0.2 ? 0 : Math.sin((t - T.goatUp) * 9) * 0.13 * Math.exp(-(t - T.goatUp - 0.2) * 1.8) + (t > T.eat ? 0.05 * Math.sin((t - T.eat) * 30) * Math.exp(-(((t - T.eat) / step1) % 1) * 4) : 0);
    const letters = (h, mouth) => cs.forEach(([c, s0], i) => {
      const go = T.eat + (cs.length - 1 - i) * step1, u = clamp((t - go) / FLY), s = lerp(s0, LEN + 14, u * u * (1.6 - 0.6 * u)), inM = s > LEN - 92; if (s > LEN + 10 || inM !== mouth) return; const [x, y, a] = at(s), rise = clamp((s - (LEN - 330)) / 150);
      L.one(h, c, 'scarlet', CAP, x, y, (1 - rise) * (swing * (0.7 + 0.3 * Math.sin(i * 2.1)) + clamp(a, -0.12, 0.12) * 0.4) + rise * (a + 0.9) * 0.6, { s: 1 - 0.42 * clamp((s - (LEN - 170)) / 170) });
    });
    const thread = (h) => { const Q = []; for (let i = 0; i <= 40; i++) { const p = at(lerp(0, LEN, i / 40)); Q.push([p[0], p[1]]); } S.stem(h, Q, '#d2301c', { w: 7, tilt: 0.12, sheen: 0.3 }); };
    if (up > 0.02) {
      g.save(); g.translate(0, -151 + 620 * (1 - up)); g.translate(540, 1000); g.scale(1.6, 1.6); g.translate(-540, -1000);
      goatHead(g, { chew: ch * 0.6, ear: Math.sin(w * 6) * 0.06, lid: 1, behind: up < 0.98 ? null : (h) => { h.save(); h.translate(540, 1000); h.scale(1 / 1.6, 1 / 1.6); h.translate(-540, -1000 + 151); letters(h, true); h.restore(); } }); g.restore();
      cloud(g, 540, 372 + 500 * (1 - up), 2.1, t, { fall: 40 });
    }
    // the boys: brim to brim, then out of its way
    const lean = 24 * bk(tk, 0.8), out = 145 * part2, sg = 'wait';
    for (const d of [1, -1]) {
      const tx = 60 + lean - out + (d > 0 ? hit * 4 : -hit * 4);
      g.save(); if (d < 0) { g.translate(1080, 0); g.scale(-1, 1); } g.translate(tx, 196); g.scale(0.86, 0.86);
      const startled = t >= T.goatUp && t < T.goatUp + 0.5, chew = t < T.tink - 0.5 ? (Math.sin(w * 11 + d) > 0 ? 0.6 : 0) : 0;
      boy(g, { side: d > 0 ? 'r' : 'b', blind: d < 0 && !(t > T.goatUp + 0.12), tip: (d > 0 ? -0.09 : 0.05) - 0.06 * part2 + hit * 0.05, lift: startled ? -16 : 0, jaw: startled ? 0.9 : chew, open: startled ? 1.25 : 0.9, look: t < T.goatUp ? [0.7, 0.15] : [0.9, -0.55], nod: -0.05 * part2, arm: t < T.goatUp, hand: [404, 1052], wedge: t < T.goatUp ? 0.34 : 0 });
      g.restore();
    }
    cheese(g, { y: 44, sx: 1.14, sy: 1.04, px: 540, py: 1290 });
    if (up > 0.98) { thread(g); letters(g, false); }
  }
  function moon(g, x, y, r, c = '#ece6d2') { const gold = c !== '#ece6d2'; pin(g, part(`moon${x}_${y}_${r}`, [x - r - 60, y - r - 60, x + r + 60, y + r + 60], (h) => { const Q = oval(x, y, r, r, 0, 80), k = r / 118; S.under(h, Q, c, 0.85); S.sew(h, S.rows(Q, { w: 7, seed: 9, shade: (a, b, d) => 0.9 + d * 0.16 }), c, { w: 7, sheen: 0.16 }); S.outline(h, Q, gold ? '#a8651b' : '#8d97b0', { w: 5.4 }); for (const [a, b, z] of [[-74, -56, 20], [66, -78, 14], [84, 18, 18], [-78, 44, 13]]) S.sew(h, S.rows(oval(x + a * k, y + b * k, z * k, z * k, 0, 24), { w: 5 }), gold ? '#d9a63f' : '#cfcabb', { w: 5 }); }, { sh: 0.1 })); }
  window.WORLD = { boyWalk, boxLamp, star, bed, goatBig, lastPicture2, goatHead, moon, lines, wedge, lastPicture, hills, boy, cheese, lantern, sky, sun, goingHome, strip, sword, room, bag, yarn, NIGHT, LAMP, soldier, goat, cloud, table, spears, hemBand, shapeAt, sc, STEEL };
})();
