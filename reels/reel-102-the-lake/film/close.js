// The one close-up: inside the coat, his face flat over the water, and the old dog's coming up to meet it, where his own reflection ought to be.
// Both are drawn upright, nose down to the waterline, like everything else. The only light under there comes off the water, where they meet.
(() => {
  const { fill, key, line, dot, inside, lerp, rnd, path, union, poly, limbPoly } = CUT;
  const CLOSE = (window.CLOSE = {});
  const D2R = Math.PI / 180, once = (fn) => { let v; return () => (v = v || fn()); };
  const within = (g, P, fn) => { g.save(); g.clip(P); fn(); g.restore(); };
  const turn = (a) => { const c = Math.cos(a), s = Math.sin(a); return (x, y) => [x * c - y * s, x * s + y * c]; };

  // ------------------------------------------------------------------ the boy, from the side, facing left: the head's middle at (0, 0)
  const FACE = [[-92, -184], [-130, -154], [-152, -110], [-156, -72], [-148, -44], [-141, -24], [-147, -4], [-164, 16], [-180, 28], [-182, 41], [-172, 50], [-157, 52], [-151, 59], [-159, 70], [-163, 79], [-153, 87], [-158, 95], [-156, 105], [-145, 112], [-147, 127], [-139, 144], [-118, 156], [-82, 160], [-34, 152], [14, 130], [44, 90], [58, 40], [60, -40], [20, -140], [-48, -188]], TIP = [-182, 38];
  const DOME = [[-104, -150], [-122, -176], [-108, -208], [-58, -234], [10, -242], [82, -224], [138, -180], [168, -114], [174, -42], [160, 24], [134, 78], [110, 100], [94, 92], [86, 52], [66, 12], [44, -20], [34, -62], [0, -98], [-50, -122], [-88, -134]];
  const LOCKS = [[[-2, -232], [-62, -222], [-108, -188], [-132, -146], [-134, -108]], [[14, -230], [-40, -214], [-84, -178], [-106, -132], [-104, -96]], [[30, -228], [-14, -206], [-54, -168], [-74, -122], [-70, -84]], [[46, -224], [14, -196], [-20, -154], [-38, -110], [-32, -70]], [[60, -220], [44, -184], [18, -140], [2, -96], [8, -52]], [[74, -216], [76, -172], [58, -124], [40, -78], [44, -34]], [[88, -208], [108, -160], [100, -106], [84, -58], [80, -4]], [[100, -200], [136, -144], [136, -86], [118, -32], [106, 40]], [[112, -190], [154, -130], [160, -66], [146, -6], [126, 70]]];
  // wet, but it's the same mop: it lies the way it grows, in layers, from the crown to his forehead and down to his neck
  const TUFTS = [[[112, -176], [62, -236], [-2, -254], [-40, -246]], [[34, -196], [-22, -234], [-72, -246], [-112, -226]], [[84, -186], [146, -186], [184, -140], [194, -92]], [[132, -112], [180, -66], [194, -12], [184, 32]], [[124, -10], [154, 40], [160, 84], [144, 122]]];
  const HAIR = once(() => union([DOME, ...LOCKS.map((q) => poly(limbPoly(q, [26, 42, 42, 27, 1.5]))), ...TUFTS.map((q) => poly(limbPoly(q, [34, 38, 22, 2])))])), FP = once(() => path(FACE));
  /** (x, y): the tip of his nose. o.pitch: how far his face is over (90: flat to the water); o.lid: 0 open, 1 shut; o.tight: shut hard; o.smile 0–1; o.wet */
  CLOSE.boy = (g, x, y, o, C) => {
    const a = -(o.pitch ?? 82) * D2R, T = turn(a), tip = T(...TIP), k = o.s || 1, lid = o.lid || 0, sm = o.smile || 0, tt = o.tight || 0, cx = x - tip[0] * k, cy = y - tip[1] * k, L = C.lit;
    // the light keeps its direction when his head turns
    const lit = (P, base, rim, kk = 1, w = 1.9, turned = false) => { const r = turned ? -a : 0, lx = L[0] * kk, ly = L[1] * kk; CUT.rimmed(g, P, base, rim, [lx * Math.cos(r) - ly * Math.sin(r), lx * Math.sin(r) + ly * Math.cos(r)], C.ink, w); };
    const cut = (q, w = 2.6) => line(g, q, w, C.jacketInk, 0.04);
    g.save(); g.translate(cx, cy); g.scale(k, k);
    // the shoulder, the hood lying behind his neck, the neck, the shirt's collar
    const B = path([[176, -84], [236, -150], [340, -182], [470, -176], [780, -166, 1], [780, 260, 1], [430, 216], [286, 168], [206, 106], [170, 30]]); lit(B, C.jacket, C.jacketRim, 1.3);
    within(g, B, () => { fill(g, [[214, -96], [330, -84], [470, -70], [800, -60], [800, 130], [520, 124], [400, 84], [330, 20], [250, -40]], C.jacketDeep); for (const q of [[330, -166, 366, -40], [366, -40, 350, 66], [440, -130, 470, -20], [262, 40, 322, 112], [430, 60, 520, 124]]) cut([[q[0], q[1]], [(q[0] + q[2]) / 2 + 12, (q[1] + q[3]) / 2], [q[2], q[3]]]); });
    // the arm belongs to this shoulder: his back's outline stops where the sleeve goes up (the sleeve stays where it is, and he moves), and the seam runs round under it
    { const X0 = (900 - cx) / k, edge = (v) => (Math.min(1003, 1003 - 0.42 * (446 - (cy + v * k))) - 7 - cx) / k; fill(g, [[X0, -200, 1], [edge(-200), -200, 1], [edge(-170), -170, 1], [edge(-170), -140, 1], [X0, -140, 1]], C.jacket); }
    fill(g, [[254, -74, 1], [236, -166, 1], [417, -166, 1], [441, -74, 1]], C.jacket); within(g, B, () => fill(g, [[214, -96], [330, -84], [470, -70], [800, -60], [800, 130], [520, 124], [400, 84], [330, 20], [250, -40]], C.jacketDeep));
    line(g, [[226, -183], [298, -116], [378, -112], [419, -142], [406, -184]], 3, C.jacketInk, 0.05); line(g, [[228, -175], [298, -108], [380, -104], [425, -138]], 2.4, C.jacketRim, 0.05);
    const N = path([[84, -88], [140, -98], [198, -92], [226, -40], [218, 28], [190, 68], [144, 56], [104, 28]]); lit(N, C.skin, C.skinRim, 0.9); within(g, N, () => fill(g, [[70, -120], [130, -40], [150, 0], [236, 24], [250, -120]], C.skinDeep));
    line(g, [[196, -92], [224, -40], [218, 26], [192, 70]], 12, C.shirt, 0.6); line(g, [[189, -92], [217, -40], [211, 26], [186, 70]], 2.2, C.ink, 0.4);
    const HD = path([[104, -96], [134, -142], [206, -168], [300, -176], [372, -158], [320, -118], [236, -92], [160, -76]]); lit(HD, C.jacket, C.jacketRim, 0.8); within(g, HD, () => fill(g, [[90, -170], [190, -130], [300, -124], [400, -110], [400, -220], [90, -220]], C.jacketDeep)); cut([[140, -108], [214, -136], [304, -146]]);
    g.rotate(a);
    lit(FP(), C.skin, C.skinRim, 1.5, 1.9, true);
    within(g, FP(), () => {
      // shade only where his head turns away from the water: the crown, behind the cheek, under the jaw's corner
      fill(g, [[14, -200], [20, -110], [26, -40], [32, 20], [26, 66], [6, 104], [-10, 130], [-4, 190], [90, 210], [90, -200]], C.skinDeep); fill(g, [[-160, -210], [-146, -150], [-112, -128], [-70, -114], [-20, -96], [40, -70], [90, -210]], C.skinDeep);
      fill(g, [[-142, -34], [-126, -42], [-98, -38], [-84, -24], [-100, -20], [-124, -24]], C.skinDeep); fill(g, [[-160, 51], [-152, 38], [-139, 42], [-142, 55]], C.skinDeep);
    });
    // the eye. Shut, it's a smile's eye: the lids meet in an arch
    const ex = -108, ey = -6, op = 1 - lid;
    if (op > 0.08) {
      const E = [[ex - 26, ey + 5], [ex - 21, ey - 15 * op], [ex + 5, ey - 18 * op], [ex + 31, ey + 2, 1], [ex + 8, ey + 14 - 4.5 * sm], [ex - 17, ey + 15 - 3.5 * sm]];
      fill(g, E, C.eye); inside(g, E, () => { dot(g, ex - 14, ey + 1, 14, C.iris, 18); dot(g, ex - 15, ey - 6, 3.8, C.glint); if (o.wet) line(g, [[ex - 20, ey + 12], [ex + 6, ey + 12], [ex + 26, ey + 4]], 4.2 * o.wet, C.tear, 0.2); });
      line(g, [[ex - 30, ey - 4 * op], [ex - 19, ey - 17 * op], [ex + 6, ey - 20 * op], [ex + 35, ey + 3]], 5.6, C.ink, [0.4, 0.25]); for (const [u, v] of [[-27, -3], [-22, -12], [-12, -18]]) line(g, [[ex + u, ey + v], [ex + u - 10, ey + v - 4]], 2.6, C.ink, [0.9, 0.05]); line(g, [[ex - 12, ey - 28], [ex + 10, ey - 31], [ex + 32, ey - 17]], 2, C.skinLine, 0.04);
    } else {
      line(g, [[ex - 27, ey + lerp(8, 1, tt)], [ex - 12, ey + lerp(-4 - 3 * sm, 8, tt)], [ex + 10, ey + lerp(-4 - 3 * sm, 9, tt)], [ex + 34, ey + lerp(9, 1, tt)]], 5.6, C.ink, [0.45, 0.2]); if (tt > 0.5) { line(g, [[ex - 14, ey - 5], [ex + 6, ey - 6], [ex + 28, ey - 6]], 2, C.skinLine, 0.05); line(g, [[ex - 10, ey + 20], [ex + 8, ey + 21], [ex + 22, ey + 17]], 2, C.skinLine, 0.05); }        // tight: shut hard, or an arch, a smile's eye
      for (const [u, v, w] of [[-27, 8, -9], [-20, 2, -9], [-11, -2, -6]]) line(g, [[ex + u, ey + v], [ex + u + w, ey + v + 8]], 2.6, C.ink, [0.9, 0.05]);
      if (sm > 0.4) line(g, [[ex - 8, ey + 21], [ex + 12, ey + 19], [ex + 28, ey + 22]], 2, C.skinLine, 0.04);                                                       // the cheek, pushed up by the smile
    }
    line(g, [[-142, -52 - 6 * (o.brow || 0)], [-116, -64 - 3 * (o.brow || 0)], [-74, -50]], 6.6, C.hair, [0.6, 0.06]);
    line(g, [[-161, 47], [-153, 39], [-157, 27]], 2.4, C.skinLine, 0.08); dot(g, -166, 46, 3, C.ink, 1.8);
    line(g, [[-153, 87], [-136, 89 - 1 * sm], [-122 + 6 * sm, 86 - 17 * sm]], 3.8, C.skinLine, [0.7, 0.06]); if (sm > 0.05) { line(g, [[-114 + 5 * sm, 58 - 3 * sm], [-105 + 5 * sm, 71], [-108 + 5 * sm, 86]], 2.4, C.skinLine, 0.05); line(g, [[ex - 16, ey + 24 - 4 * sm], [ex + 6, ey + 24 - 6 * sm], [ex + 26, ey + 17 - 4 * sm]], 2, C.skinLine, 0.05); }
    lit(HAIR(), C.hair, C.hairRim, 0.9, 1.6, true);
    for (const q of LOCKS) for (let i = 0; i < 5; i++) { const f = (i - 2) * 8.5; line(g, q.map(([u, v], j) => [u + f * [0.25, 0.7, 0.95, 0.8, 0.2][j], v + [0, 3, 2, 0, -8][j]]), 2, C.hairLine, 0.02, 9); }
    const ER = path([[42, -6], [62, -22], [86, -14], [92, 16], [78, 48], [60, 66], [47, 52]]); lit(ER, C.skin, C.skinRim, 0.7, 1.6, true); within(g, ER, () => fill(g, [[70, -30], [80, 10], [62, 70], [110, 70], [110, -30]], C.skinDeep)); line(g, [[56, 0], [74, -6], [78, 18], [64, 40]], 2.4, C.skinLine, 0.06);
    g.restore();
    // wet ropes of the fringe, hanging straight down off his brow. None of them reaches the water
    g.save(); g.translate(cx, cy); g.scale(k, k);
    for (const [ux, uy, dx, len, w] of [[-132, -126, -4, 58, 18], [-126, -148, -8, 84, 24], [-116, -168, -8, 92, 24], [-100, -188, -6, 88, 24], [-76, -206, -4, 94, 24], [-46, -220, -2, 76, 22], [-12, -230, 2, 62, 20], [-104, -112, 2, 42, 15]]) {
      const p = T(ux, uy), P = union([poly(limbPoly([[p[0] + 5, p[1] - 30], [p[0] + dx * 0.2, p[1] + len * 0.35], [p[0] + dx, p[1] + len]], [w, w * 0.86, 1.6]))]); g.fillStyle = C.hair; g.fill(P); line(g, [[p[0] - 4, p[1] - 10], [p[0] + dx * 0.2 - 6, p[1] + len * 0.4], [p[0] + dx * 0.9 - 1, p[1] + len * 0.92]], 2.4, C.hairRim, 0.03); line(g, [[p[0] + 8, p[1] - 22], [p[0] + dx * 0.25 + 4, p[1] + len * 0.38], [p[0] + dx * 0.95, p[1] + len * 0.9]], 1.9, C.hairLine, 0.02);
    }
    g.restore();
  };

  /** the dog, exactly where his own reflection ought to be: the same pose, over the same edge */
  CLOSE.dog = (g, x, noseY, o, C) => DOG.side(g, x, noseY, { s: 1.19, pitch: 70, ...o }, C);
  /** the part of him that has come through: his nose, above the water. Drawn on the real side of the line */
  CLOSE.through = (g, x, noseY, o, C) => { g.save(); g.beginPath(); g.rect(0, 900.5, 1080, 80); g.clip(); CLOSE.dog(g, x, noseY, o, C); g.restore(); };

  /** the boards, closer */
  CLOSE.back = (g, C) => {
    const D = 806, W = 1080, M = 60;
    g.fillStyle = C.gap; g.fillRect(-M, D + 60, W + 2 * M, 902 - D - 60); for (const [y, a, b] of [[894, -20, 150], [888, 210, 380], [895, 640, 840], [887, 880, 1090]]) line(g, [[a, y], [lerp(a, b, 0.4), y - 3], [b, y]], 4, C.deckShade, 0.02);
    g.fillStyle = C.deckShade; g.fillRect(-M, D + 34, W + 2 * M, 32); line(g, [[-M, D + 66], [540, D + 67], [W + M, D + 66]], 5, C.ink, 1);
    const r = rnd(8);
    for (let x = -M - 40, i = 0; x < W + M; i++) { const w = 184 + r() * 46, P = [[x + 3, D, 1], [x + w - 4, D, 1], [x + w - 4, D + 37, 1], [x + 3, D + 37, 1]]; fill(g, P, i % 3 === 1 ? C.deckLight : C.deck); inside(g, P, () => { const cx = x + w * (0.3 + r() * 0.4), cy = D + 58 + r() * 30; g.strokeStyle = C.deckShade; for (let k = 1; k < 9; k++) { g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, k * 17 + r() * 4, k * 9.6, 0, Math.PI, Math.PI * 2); g.stroke(); } }); key(g, P, 4.2, C.ink, true, 0.25); x += w; }
  };
  /** the coat over them both: the same sleeve as in the wide shot, seen closer. It comes up off his shoulder on the right and runs along the top to his hand; the lining hangs from it */
  const D = 806, ARM = [[950, 640], [916, 498], [868, 352], [806, 226], [712, 162], [560, 160], [386, 146], [222, 118]], WIDE = [204, 194, 184, 184, 184, 166, 150, 138], ARMQ = limbPoly(ARM, WIDE, true), half = ARMQ.length / 2;
  // its outer edge, from his hand round to his back: where the rain lands
  const OUT = [[52, 44], [116, 30], ...ARMQ.slice(0, half).filter((q, i) => i % 6 === 0 && q[1] < 478).reverse()]; CLOSE.sleeveTop = OUT;
  const IN = ARMQ.slice(half).filter((q, i, A) => i % 7 === 0 || i === A.length - 1).reverse();
  CLOSE.coat = (g, C, t = 0) => {
    const cut = (q, w = 3, e = 0.04) => line(g, q, w, C.jacketInk, e), sw = (k) => 7 * Math.sin(t * 5.2 + k), FE = [[50, 142], [94 + sw(0) * 0.3, 272], [84 + sw(0.7) * 0.7, 470], [110 + sw(1.4), 694]];
    const hem = (u) => [lerp(FE[3][0], 800, u), lerp(694, D + 8, Math.pow(u, 1.4)) + (1 - u) * 16 * (Math.sin(u * 19 + 0.6 + t * 2.1) - Math.sin(0.6 + t * 2.1)) + 26 * Math.sin(u * Math.PI)], hs = []; for (let i = 0; i <= 30; i++) hs.push(hem(i / 30));
    const top = IN.filter(([x, y]) => y < 540 && x > 130), fs = CUT.sample(FE, false, 14), edge = [[50, 142], [150, 148], ...top.slice().reverse()], L = union([poly([...edge, [1000, 560], [1000, D + 8], ...hs.slice().reverse(), ...fs.slice().reverse()])]);
    g.save(); g.beginPath(); g.rect(-100, -200, 1400, D + 206); g.clip(); g.strokeStyle = C.ink; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(L); g.fillStyle = C.lining; g.fill(L);
    within(g, L, () => {
      for (const [u, x0, w, e] of [[0.12, 214, 58, -10], [0.30, 356, 62, -6], [0.50, 512, 62, 8], [0.70, 660, 62, 12], [0.92, 800, 60, 12]]) {
        const q = hem(u), mx = (x0 + q[0]) / 2 + e, my = (190 + q[1]) / 2; fill(g, [[x0, 180], [mx, my], [q[0], q[1] + 6], [q[0] + w, q[1] + 10], [mx + w * 0.7, my], [x0 + w * 0.3, 180]], C.liningDeep); fill(g, [[x0 - 44, 150], [mx - 46, my], [q[0] - 40, q[1] + 8], [q[0] - 24, q[1] + 8], [mx - 22, my], [x0 - 34, 150]], C.liningLit);
      }
      for (const q of [[[122, 204], [140, 290], [136, 392]], [[156, 208], [204, 282], [240, 372]], [[196, 206], [282, 254], [372, 306]]]) line(g, q, 4, C.jacketInk, [0.7, 0.04]);                                            // pulled into his fist
      const h2 = hs.map((q, i) => { const a = hs[Math.max(0, i - 1)], b = hs[Math.min(hs.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + (b[1] - a[1]) / l * 54, q[1] - (b[0] - a[0]) / l * 54]; });
      g.fillStyle = C.jacketDeep; g.beginPath(); [...hs, ...h2.slice().reverse()].forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); g.fillRect(790, D - 48, 300, 70); const R = CUT.sample(hs, false, 17), R2 = CUT.sample(h2, false, 17); R.forEach((q, i) => { if (R2[i]) cut([q, R2[i]], 2.6, 0.6); }); line(g, h2.filter((q, i) => i % 3 === 0 || i === h2.length - 1), 3.4, C.ink, 1);
      line(g, edge.map(([x, y]) => [x + 2, y + 6]), 24, C.jacketInk, 1); for (const [x, y] of CUT.sample(edge.map(([x, y]) => [x - 2, y + 10]), false, 14)) dot(g, x, y, 3, C.zip, 3);
      line(g, FE.map(([x, y]) => [x + 9, y]), 20, C.jacketInk, 1); for (const [x, y] of CUT.sample(FE, false, 14)) dot(g, x + 9, y, 2.6, C.zip, 3.4);
    });
    g.restore();
    // the sleeve, the creases in the crook of his arm, the cuff, the hand
    const S = union([poly(ARMQ)]); CUT.rimmed(g, S, C.jacket, C.jacketRim, [1, 5], C.ink, 2.2);
    within(g, S, () => {
      fill(g, [...ARM.map(([x, y], i) => [x - [30, 34, 36, 30, 8, 0, -4, -6][i], y + [0, 10, 24, 34, 34, 30, 28, 24][i]]), [200, 260], [470, 330], [760, 420], [840, 660]], C.jacketDeep);
      for (const [a, b, c, d] of [[520, 238, 510, 172], [474, 244, 460, 168], [430, 240, 408, 172], [500, 80, 490, 118], [452, 84, 448, 122], [700, 90, 682, 138], [744, 104, 722, 150], [986, 410, 940, 424], [964, 340, 922, 364], [306, 72, 298, 108]]) { cut([[a, b], [(a + c) / 2 + 8, (b + d) / 2], [c, d]]); line(g, [[a + 6, b + 1], [(a + c) / 2 + 14, (b + d) / 2 + 1], [c + 6, d]], 2.4, C.jacketRim, 0.04); }
    });
    const a = Math.atan2(118 - 146, 222 - 336) + Math.PI, K = { ...C, lit: [1, 4] }; BOY.grip(g, 208, 118, a, K, 2.0); g.save(); g.translate(222, 118); g.rotate(a); const Q = path([[50, -76, 1], [-16, -66, 1], [-16, 62, 1], [50, 72, 1]]); CUT.rimmed(g, Q, C.jacketRim, C.skinRim, [0.8, 3], C.ink, 2.2); for (let i = 1; i < 9; i++) cut([[46, -72 + i * 16.4], [-14, -64 + i * 14.2]], 3, 0.7); g.restore();
  };
})();
