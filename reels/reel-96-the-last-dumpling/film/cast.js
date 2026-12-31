// cast.js — the three men from the chest up, and their hands, for close shots. (HQ, gate 1: "Come closer.")
// Busts are drawn in head units (1 = the head's own scale), the head's middle at (0, 0), facing right; o.flip turns them round.
(() => {
  const I = window.INKS, M = window.MEN, P = window.PROPS, { brush, pen, ln, shape, poly, mass, drag, lift, wash, drops, spline, noise, clamp, lerp, rng, INK, PAPER, RED, GREY, TAU } = I;
  const { tube, dot, finger } = M;

  const nodAt = (x, y, s, flip, a, [px, py]) => { const c = Math.cos(a), v = Math.sin(a); return [x + (flip ? -1 : 1) * s * (px - px * c + py * v), y + s * (py - px * v - py * c)]; };
  const headOf = (g, fn, x, y, s, o, piv) => { const a = o.nod || 0, [hx, hy] = nodAt(x, y, s, o.flip, a, piv), d = o.hd || [0, 0]; fn(g, hx + (o.flip ? -1 : 1) * d[0] * s, hy + d[1] * s, s, { rot: (o.flip ? -1 : 1) * ((o.head || 0) + a), flip: o.flip, seed: o.seed || 1, e: o.e, bald: o.bald, onHead: o.onHead }); };
  // ---------------------------------------------------------------- the tall one: a black cardigan, a white shirt done up to the neck
  // o: e (face), head (its tilt), body (the trunk's tilt), b (how far down he's drawn), flip, seed, noHead
  function bustT(g, x, y, s, o = {}) {
    const b = o.b || 620, sd = o.seed || 1;
    g.save(); g.translate(x, y); g.scale(o.flip ? -s : s, s); g.save(); g.rotate(o.body || 0); g.translate(0, -(o.br || 0));
    mass(g, [[-54, 128], [-100, 152], [-146, 190], [-170, 262], [-180, 380], [-182, b], [104, b], [106, 380], [98, 268], [80, 204], [46, 164], [18, 142]], { seed: sd + 6, rough: 1.5 });
    poly(g, [[-34, 146], [16, 142], [46, 184], [52, 300], [48, b], [26, b], [22, 380], [-4, 262]], PAPER);
    wash(g, [[-30, 150], [-2, 262], [24, 380], [28, b], [36, b], [32, 372], [12, 250], [-8, 168]], 0.3, { seed: sd, rough: 3, dir: 1.4 });
    ln(g, [[-34, 146], [-4, 262], [22, 380], [26, b]], 5, { p: 'flat', seed: 3 }); ln(g, [[44, 182], [52, 300], [49, b]], 6, { p: 'flat', seed: 4 });
    for (let v = 226; v < b; v += 62) dot(g, 33 + (v - 226) * 0.012, v, 3.4);
    lift(g, [[-104, 176, 5], [-128, 262, 20], [-138, 400, 9]], { dry: 0.93, seed: sd + 4 }); lift(g, [[-44, 196, 4], [-34, 300, 12], [-14, 440, 6]], { dry: 0.95, seed: sd + 5 }); lift(g, [[78, 250, 3], [84, 350, 9], [80, 470, 3]], { dry: 0.9, seed: sd + 6 });
    // neck: two cords and an Adam's apple, dark under the jaw
    shape(g, [[-46, 36], [-58, 96], [-68, 136], [-40, 178], [8, 176], [18, 142], [6, 104], [0, 60]]);
    mass(g, [[-46, 40], [-56, 92], [-62, 128], [-36, 118], [-6, 122], [10, 128], [4, 104], [14, 96], [-8, 92], [-34, 70]], { seed: sd, rough: 1 }); drag(g, [[-50, 118], [-26, 116], [2, 124]], [4, 26], { w: 11, seed: sd + 9 });
    ln(g, [[8, 112], [13, 126], [7, 138], [16, 150]], 4.6, { seed: 3 });
    // the collar, done up
    poly(g, [[-70, 128], [-28, 164], [-40, 200], [-84, 160]], PAPER); ln(g, [[-70, 128], [-28, 164], [-40, 200], [-84, 160], [-70, 128]], 5, { p: 'flat', seed: 2 });
    poly(g, [[14, 136], [32, 148], [28, 190], [-12, 166]], PAPER); ln(g, [[14, 136], [32, 148], [28, 190], [-12, 166], [2, 152]], 5, { p: 'flat', seed: 5 });
    g.restore(); g.restore();
    if (!o.noHead) headOf(g, M.tallQ, x, y, s, o, [-14, 112]);
  }

  // ---------------------------------------------------------------- the round one: a white shirt open at the neck, braces, a good deal of dinner
  function bustR(g, x, y, s, o = {}) {
    const b = o.b || 620, sd = o.seed || 1;
    g.save(); g.translate(x, y); g.scale(o.flip ? -s : s, s); g.save(); g.rotate(o.body || 0); g.translate(0, -(o.br || 0));
    shape(g, [[-60, 92], [-116, 120], [-170, 158], [-208, 232], [-222, 340], [-226, b], [172, b], [170, 340], [150, 232], [112, 156], [62, 112]]);
    wash(g, [[-120, 130], [-170, 160], [-208, 232], [-224, 340], [-226, b], [-150, b], [-150, 360], [-140, 240]], 0.2, { seed: sd, rough: 6, dir: 1.4 });
    ln(g, [[-64, 96], [-116, 120], [-170, 158], [-208, 232], [-222, 340], [-226, b]], 9, { p: 'flat', seed: 2 }); ln(g, [[66, 112], [112, 156], [150, 232], [170, 340], [172, b]], 7.5, { p: 'flat', seed: 3 });
    brush(g, [[-122, 124, 26], [-118, 240, 30], [-98, 420, 30], [-90, b, 30]], { dry: 0.14, seed: sd + 6 }); brush(g, [[98, 146, 22], [110, 250, 26], [112, 420, 26], [110, b, 26]], { dry: 0.14, seed: sd + 7 });
    ln(g, [[8, 182], [16, 320], [18, b]], 4, { p: 'flat', seed: 5 }); for (let v = 226; v < b; v += 74) dot(g, 26, v, 4);
    for (const Q of [[[-190, 250], [-160, 262], [-140, 254]], [[-206, 320], [-172, 336], [-146, 328]], [[60, 210], [40, 240], [44, 270]], [[148, 260], [134, 280], [136, 306]]]) ln(g, Q, 4.6, { p: 'in' });
    // a short thick neck in the dark, and what's under the top button
    shape(g, [[-62, 70], [-68, 120], [-20, 178], [10, 196], [40, 172], [62, 124], [54, 80]]);
    mass(g, [[-64, 72], [-68, 116], [-40, 122], [6, 128], [54, 118], [58, 84], [20, 96]], { seed: sd, rough: 1 }); drag(g, [[-50, 118], [0, 126], [50, 116]], [2, 24], { w: 11, seed: sd + 9 });
    for (const [a, c] of [[-10, 158], [2, 166], [14, 156], [6, 178], [-2, 150]]) ln(g, [[a, c], [a + 4, c + 6], [a + 2, c + 12]], 2.6, { p: 'in' });
    poly(g, [[-70, 88], [-22, 146], [-48, 192], [-104, 130]], PAPER); ln(g, [[-70, 88], [-22, 146], [-48, 192], [-104, 130], [-72, 92]], 5.4, { p: 'flat', seed: 2 }); ln(g, [[-22, 146], [2, 184], [9, 200]], 5, { p: 'flat' });
    poly(g, [[60, 94], [34, 146], [62, 184], [96, 126]], PAPER); ln(g, [[60, 94], [34, 146], [62, 184], [96, 126], [62, 96]], 5.4, { p: 'flat', seed: 4 }); ln(g, [[34, 146], [16, 182], [9, 200]], 5, { p: 'flat' });
    g.restore(); g.restore();
    if (!o.noHead) headOf(g, M.roundQ, x, y, s, o, [-6, 96]);
  }

  // his cap, off his head: the same shapes roundQ wears, in the same box
  function cap(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(o.flip ? -s : s, s); const sd = o.seed || 1;
    if (o.inside) { mass(g, [[-92, -34], [-40, -20], [30, -22], [90, -36], [60, -56], [0, -60], [-60, -54]], { seed: 4 }); }
    mass(g, [[-97, -26], [-100, -60], [-76, -96], [-34, -119], [16, -123], [62, -108], [88, -78], [95, -48], [66, -46], [20, -50], [-26, -44], [-66, -32]], { seed: sd + 70, rough: 1.8 }); mass(g, [[40, -58], [76, -62], [110, -54], [136, -36], [130, -26], [98, -35], [66, -40], [42, -44]], { seed: sd + 71, rough: 1.4 });
    lift(g, [[-86, -58, 6], [-48, -92, 13], [10, -103, 13], [54, -90, 4]], { seed: sd + 72, dry: 0.92 }); lift(g, [[-70, -48, 3], [-20, -64, 5], [40, -68, 4], [74, -65, 2]], { seed: sd + 73, dry: 0.92 }); lift(g, [[58, -52, 2], [92, -49, 4], [120, -37, 2]], { seed: sd + 74, dry: 0.7 }); dot(g, 6, -124, 7, INK, 5); g.restore();
  }

  // ---------------------------------------------------------------- hands
  // a fist round a stick. (x, y) = where the stick passes through it, a = the stick's lean from upright; the wrist comes in from the left and below
  // (o.flip: from the right). s = 100: about 170 px across
  function grip(g, x, y, s, a = 0, o = {}) {
    g.save(); g.translate(x, y); g.rotate(a); const k = s / 100; g.scale(o.flip ? -k : k, k); const q = o.chub || 0, sd = o.seed || 1, lw = o.lw || 7;
    shape(g, [[-92, 96], [-86, 30], [-74, -28], [-50, -66], [-6, -78], [40, -72], [62, -40], [60, 40], [30, 74], [-20, 92], [-40, 118]]);
    wash(g, [[-86, 60], [-60, 40], [-30, 60], [20, 70], [40, 60], [20, 84], [-30, 100], [-80, 104]], 0.2, { rough: 4, seed: sd });
    ln(g, [[-94, 100], [-88, 30], [-76, -28], [-50, -67], [-10, -78]], lw * 1.05, { p: 'flat', seed: sd }); ln(g, [[58, 40], [26, 77], [-22, 94], [-42, 122]], lw * 1.6, { p: 'flat', seed: sd + 1 });
    for (let i = 0; i < 4; i++) { const v = -52 + i * 31, d = [2, 8, 7, -2][i]; tube(g, [[-46, v + 4, 33 + 4 * q], [0, v - 4, 34 + 4 * q], [44 + d, v - 1, 32 + 4 * q], [56 + d, v + 9, 23 + 3 * q]], { lw, seed: sd + i * 3 + 2, wa: 1.3, wb: 0.7 }); ln(g, [[20 + d, v - 15], [25 + d, v - 3], [21 + d, v + 9]], lw * 0.5, { seed: i }); }
    for (let i = 0; i < 4; i++) { const v = -52 + i * 31; ln(g, [[-52, v - 10], [-42, v - 2], [-44, v + 10]], lw * 0.7, { seed: i + 3 }); }
    tube(g, [[-74, 62, 40 + 6 * q], [-56, 14, 38 + 5 * q], [-22, -18, 33 + 4 * q], [12, -26, 24 + 3 * q]], { lw, seed: sd + 20, wa: 1.2, wb: 0.9 }); ln(g, [[18, -36], [2, -37], [-6, -28], [2, -18], [16, -17]], lw * 0.45, { p: 'flat' }); ln(g, [[-40, -20], [-32, -8], [-40, 6]], lw * 0.45, {});
    g.restore();
  }
  // a punch, seen from the thumb's side, going along a
  function punch(g, x, y, s, a, o = {}) {
    g.save(); g.translate(x, y); g.rotate(a); const k = s / 100, q = o.chub || 0, lw = o.lw || 7; g.scale(k, o.flip ? -k : k);
    shape(g, [[-116, -44 - 6 * q], [-60, -58 - 6 * q], [10, -70 - 4 * q], [56, -62], [78, -30], [76, 30], [54, 66], [-10, 72 + 4 * q], [-64, 58 + 6 * q], [-116, 48 + 6 * q]]);
    ln(g, [[-120, -44 - 6 * q], [-60, -59 - 6 * q], [10, -71 - 4 * q], [54, -64]], lw * 1.05, { p: 'flat', seed: 1 }); ln(g, [[40, 70], [-10, 73 + 4 * q], [-64, 59 + 6 * q], [-120, 48 + 6 * q]], lw * 1.7, { p: 'flat', seed: 2 }); wash(g, [[-114, 14], [-60, 30], [0, 44], [40, 50], [30, 68], [-10, 72], [-64, 58], [-114, 46]], 0.2, { rough: 4 });
    tube(g, [[14, 44, 36], [58, 40, 38], [80, 56, 34], [54, 74, 28], [22, 70, 22]], { lw, seed: 3 }); tube(g, [[10, 4, 38], [60, 0, 41], [86, 18, 38], [58, 42, 32], [22, 40, 26]], { lw, seed: 4, wa: 1.2 }); tube(g, [[2, -44, 40], [56, -46, 44], [88, -22, 42], [62, 8, 34], [26, 8, 28]], { lw, seed: 5, wa: 1.3 });
    ln(g, [[72, -56], [84, -46], [90, -32]], lw * 0.5); ln(g, [[78, -8], [88, 2], [90, 14]], lw * 0.5);
    tube(g, [[-74, 34, 42 + 5 * q], [-36, 30, 40 + 5 * q], [6, 14, 36 + 4 * q], [40, 6, 26 + 3 * q]], { lw, seed: 8, wa: 1.2 }); ln(g, [[46, -4], [28, -3], [21, 7], [30, 17], [45, 14]], lw * 0.45, { p: 'flat' }); ln(g, [[-10, 6], [-2, 20], [-10, 32]], lw * 0.45); g.restore();
  }
  // a fist with one finger out, pointing along a
  function point(g, x, y, s, a, o = {}) {
    g.save(); g.translate(x, y); g.rotate(a); const k = s / 100; g.scale(k, o.flip ? -k : k); const lw = o.lw || 7, q = o.chub || 0;
    shape(g, [[-110, -34], [-60, -46], [-6, -44], [22, -30], [26, 20], [10, 46], [-50, 52], [-110, 36]]);
    ln(g, [[-114, -35], [-60, -47], [-10, -45]], lw, { p: 'flat', seed: 1 }); ln(g, [[8, 47], [-50, 53], [-114, 36]], lw * 1.6, { p: 'flat', seed: 2 }); wash(g, [[-108, 14], [-40, 26], [14, 26], [6, 46], [-50, 52], [-108, 36]], 0.18, { rough: 4 });
    for (const [v, d] of [[38, -6], [16, 2], [-6, 6]]) tube(g, [[-34, v, 30], [2 + d, v - 2, 31], [22 + d, v + 3, 29], [10 + d, v + 15, 22]], { lw: lw * 0.9, seed: v + 9 });
    finger(g, -14, -30, -0.04, 120, 32 + 6 * q, -3, { lw: lw * 0.9, seed: 5, chub: q });
    tube(g, [[-64, 6, 34], [-34, 2, 32], [-4, 4, 28], [12, 10, 20]], { lw: lw * 0.9, seed: 8, wa: 1.2 }); g.restore();
  }
  // a few crumpled banknotes, in a box about 200 wide; no country's
  function notes(g) {
    for (const [x, y, a, sd] of [[16, -34, -0.42, 3], [34, 26, 0.34, 8], [30, -4, -0.06, 5]]) {
      g.save(); g.translate(x, y); g.rotate(a); const R = rng(sd * 77), j = (p, q) => [p + (R() - 0.5) * 13, q + (R() - 0.5) * 13], w = 78, h = 40;
      const E = [j(-w, -h), j(-w * 0.45, -h - 6), j(0, -h + 6), j(w * 0.5, -h - 4), j(w, -h + 2), j(w + 6, 0), j(w - 4, h), j(w * 0.4, h - 6), j(-w * 0.1, h + 7), j(-w * 0.6, h - 2), j(-w, h), j(-w - 5, 4)];
      poly(g, E, PAPER); ln(g, [...E, E[0]].flatMap((p) => [p, p]), 5.6, { p: 'flat', seed: sd }); const F = E.map(([p, q]) => [p * 0.84, q * 0.74]); ln(g, [...F, F[0]].flatMap((p) => [p, p]), 2.4, { p: 'flat', seed: sd + 1 });
      const C = []; for (let i = 0; i <= 14; i++) C.push([Math.cos(i / 14 * TAU) * 19, Math.sin(i / 14 * TAU) * 21]); ln(g, C, 3.4, { p: 'flat' }); window.LET.line(g, '10', 0, 11, 23, { align: 'center', w: 0.2, seed: sd, dry: 0.1, cond: 0.9 }); for (const [p, q] of [[-50, -12], [52, 24]]) window.LET.line(g, '10', p, q, 17, { align: 'center', w: 0.2, seed: sd + 2, dry: 0.1, cond: 0.9 });
      for (const Q of [[[-w * 0.3, -h], [-w * 0.16, -4], [-w * 0.34, h]], [[w * 0.36, -h], [w * 0.5, 2], [w * 0.4, h]]]) ln(g, Q.map(([p, q]) => j(p, q)), 2.4, { p: 'in' });
      wash(g, [[-w * 0.3, -h], [-w * 0.12, -4], [-w * 0.3, h], [-w * 0.05, h], [w * 0.05, 0], [-w * 0.05, -h]], 0.16, { rough: 3 }); g.restore();
    }
  }

  function bigShoe(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(o.flip ? -s : s, s); const fl = o.flap || 0;
    if (fl) { shape(g, [[170, -30], [262, -40], [270, -14], [230, 2], [170, -4]]); ln(g, [[176, -24], [216, -30], [262, -36]], 4); for (const v of [196, 214, 232, 248]) ln(g, [[v, -14], [v + 4, -8 + fl * 4]], 4, { p: 'in' }); }
    mass(g, [[-6, -14], [-12, -60], [2, -116], [14, -150], [66, -158], [112, -152], [126, -118], [166, -96], [220, -82], [258, -56], [270, -28], [262, -18], [120, -14]], { seed: 3, rough: 1.4 });
    g.save(); g.translate(150, -6); g.rotate(fl * 0.13); mass(g, [[-20, -6], [60, -8], [124, -8], [128, 6], [60, 13], [-20, 10]], { seed: 5, rough: 1 }); g.restore(); mass(g, [[-14, -8], [150, -8], [150, 8], [78, 8], [74, 20], [-10, 20]].flatMap((p) => [p, p]), { seed: 6, rough: 1 });
    ln(g, [[-12, -13], [80, -11], [168, -13]], 4.4, { p: 'flat', col: PAPER }); lift(g, [[8, -100, 4], [14, -70, 10], [16, -36, 4]], { dry: 0.8, seed: 3 }); lift(g, [[150, -74, 3], [206, -64, 11], [246, -44, 4]], { dry: 0.85, seed: 4 }); for (const [a, b] of [[132, 0], [146, 3]]) ln(g, [[a, -100 + b], [a + 8, -78 + b], [a + 2, -60 + b]], 4, { col: PAPER, p: 'in' });
    for (const [a, b, c, d] of [[84, -140, 126, -108], [94, -118, 140, -92], [108, -140, 104, -108], [124, -118, 122, -90]]) ln(g, [[a, b], [(a + c) / 2, (b + d) / 2 - 3], [c, d]], 5.4, { p: 'flat', col: PAPER }); ln(g, [[100, -138], [74, -122], [66, -100], [80, -108], [100, -134]], 5, { p: 'flat', col: PAPER }); ln(g, [[102, -136], [122, -146], [142, -136], [128, -128], [104, -134]], 5, { p: 'flat', col: PAPER });
    if (o.tape) { const Q = [[172, -112], [206, -104], [196, 14], [162, 14]]; poly(g, Q, PAPER); ln(g, [...Q, Q[0]].flatMap((p) => [p, p]), 5.4, { p: 'flat', seed: 3 }); for (const v of [-76, -40, -6]) ln(g, [[170, v], [186, v + 4], [201, v - 1]], 2.8, { p: 'in' }); }
    g.restore();
  }
  // o.curl 0..1: the toe that has been seen
  function bigSock(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(o.flip ? -s : s, s); const c = o.curl || 0, back = o.back || 0;                                      // curl: the toe bending; back: pulled in out of sight
    const T0 = [[214, -58], [252, -64], [284, -50], [292, -28], [276, -8], [236, 4], [210, -2]].map(([a, b]) => { const k = clamp((a - 214) / 80), r = c * 0.9 * k; return [a - 10 * c * k - 66 * back, b + 26 * c * k * k + r]; });
    shape(g, T0); ln(g, T0.slice(0, 6), 9, { p: 'flat', seed: 4 }); { const [a, b] = [T0[2][0], T0[2][1]]; ln(g, [[a - 26, b - 4], [a - 10, b - 6], [a + 1, b + 6], [a - 4, b + 17], [a - 22, b + 13]], 4.4, { p: 'flat' }); }
    shape(g, [[-4, -4], [-14, -50], [-4, -110], [4, -190], [106, -196], [112, -120], [150, -92], [206, -78], [232, -60], [238, -30], [226, 2], [120, 6], [40, 6]]);
    wash(g, [[-10, -40], [40, -24], [120, -22], [220, -22], [224, 2], [120, 6], [6, 6]], 0.2, { rough: 4 });
    for (const [a, w] of [[-172, 15], [-142, 15]]) brush(g, [[2, a + 8, w], [54, a + 11, w + 2], [110, a, w]], { dry: 0.2, seed: 9 + w });
    ln(g, [[106, -190], [112, -120], [150, -92], [206, -78], [230, -62]], 9, { p: 'flat', seed: 2 }); ln(g, [[4, -186], [-4, -110], [-14, -50], [-6, -6], [40, 7], [120, 7], [224, 3]], 12, { p: 'flat', seed: 3 });
    for (const Q of [[[40, -96], [70, -92], [92, -100]], [[52, -78], [84, -74], [110, -82]], [[0, -60], [14, -44], [30, -40]]]) ln(g, Q, 4.4, { p: 'in' });
    // where the wool gave out
    ln(g, [[208, -80], [226, -66], [218, -50], [234, -40], [222, -26], [236, -14], [224, 4]], 9, { p: 'flat', seed: 7 }); for (const [a, b, u, v] of [[222, -58, 240, -62], [230, -36, 248, -34], [228, -12, 244, -6]]) ln(g, [[a, b], [u, v]], 3.6, { p: 'in' });
    g.restore();
  }

  // the umbrella rolled up. (x, y) = the hand on it; len above the hand, w = the roll's width; the point is at the top
  function rolled(g, x, y, len, w, a = 0) {
    g.save(); g.translate(x, y); g.rotate(a);
    ln(g, [[0, -len * 0.06], [0, len * 0.2], [w * 0.1, len * 0.27], [w * 0.7, len * 0.3], [w * 1.2, len * 0.25], [w * 1.25, len * 0.2]], w * 0.34, { p: 'flat', seed: 3 });
    mass(g, [[-w * 0.24, -len * 0.1], [-w * 0.62, -len * 0.22], [-w * 0.6, -len * 0.5], [-w * 0.34, -len * 0.8], [-w * 0.08, -len * 0.95], [w * 0.08, -len * 0.95], [w * 0.36, -len * 0.78], [w * 0.62, -len * 0.46], [w * 0.56, -len * 0.2], [w * 0.22, -len * 0.1]], { seed: 4, rough: w * 0.03 });
    ln(g, [[0, -len * 0.92], [0, -len * 1.06]], w * 0.16, { p: 'in' });
    for (const [u, v, k, q] of [[-0.42, 0.24, 0.1, 0.86], [-0.08, 0.2, 0.26, 0.8], [0.3, 0.22, 0.36, 0.7]]) lift(g, [[w * u, -len * v, w * 0.05], [w * (u + k * 0.5), -len * (v + q) * 0.5, w * 0.13], [w * k * 0.2, -len * q, w * 0.03]], { dry: 0.85, seed: 5 + u * 10 });
    brush(g, [[-w * 0.6, -len * 0.38, w * 0.16], [0, -len * 0.4, w * 0.18], [w * 0.58, -len * 0.42, w * 0.14]], { col: PAPER, dry: 0.3, seed: 6 }); g.restore();
  }

  // ---------------------------------------------------------------- rain
  // Streaks that fall at their own speeds, so any second can be drawn on its own. o: n, seed, ang, len, w, v (px a second), col, dry(x, y) -> true where none falls,
  // flip: true draws them light on black and black on light (over the men)
  function rain(g, t, o = {}) {
    const R = rng(o.seed || 5), n = o.n || 160, a = o.ang ?? 1.74, c = Math.cos(a), v = Math.sin(a), X0 = -300, XW = 1700, H = 2300;
    g.save(); g.fillStyle = o.flip ? '#ffffff' : (o.col || INK); if (o.flip) g.globalCompositeOperation = 'difference'; g.beginPath();
    for (let i = 0; i < n; i++) {
      const xb = X0 + R() * XW, yb = R() * H, sp = (o.v || 2600) * (0.8 + 0.45 * R()), l = (o.len || 80) * (0.45 + 1.7 * R() * R() + 0.3 * R()), w = (o.w || 1.7) * (0.45 + 1.2 * R() * R());
      const y = ((yb + sp * t) % H) - 200, x = xb + (y * c) / v; if (o.dry && (o.dry(x, y) || o.dry(x + c * l, y + v * l))) continue;
      g.moveTo(x, y); g.lineTo(x + c * l - v * w, y + v * l + c * w); g.lineTo(x + c * l * 1.03, y + v * l * 1.03); g.lineTo(x + c * l + v * w, y + v * l - c * w); g.closePath();
    }
    g.fill(); g.restore();
  }
  // where rain hits something: a tick or two and a couple of round beads, thrown up off the line. pts: [[x, y], ...], n hits
  function patter(g, pts, n, o = {}) {
    const S = spline(pts, 5), R = rng((o.seed || 1) * 57 + 3), z = o.z || 1; g.save(); g.fillStyle = o.col || INK; g.beginPath();
    for (let i = 0; i < n; i++) {
      const p = S[Math.floor(R() * (S.length - 1))], k = (0.6 + 0.8 * R()) * z;
      for (const a of [-2.3, -0.85]) if (R() < 0.34) { const b = a + (R() - 0.5) * 0.4, l = (8 + 11 * R()) * k, w = 1.15 * k, c = Math.cos(b), v = Math.sin(b), x = p[0] + c * 5 * k, y = p[1] + v * 5 * k; g.moveTo(x - v * w, y + c * w); g.lineTo(x + c * l, y + v * l); g.lineTo(x + v * w, y - c * w); g.closePath(); }
      for (let j = 0; j < 2; j++) if (R() < 0.75) { const b = -Math.PI / 2 + (R() - 0.5) * 2.2, d = (14 + 30 * R()) * k, r = (1.1 + 1.9 * R() * R()) * k, x = p[0] + Math.cos(b) * d, y = p[1] + Math.sin(b) * d; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }
    }
    g.fill(); g.restore();
  }

  window.CAST = { nodAt, bustT, bustR, cap, grip, punch, point, notes, rain, patter, bigShoe, bigSock, rolled };
})();
