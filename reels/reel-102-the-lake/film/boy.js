// The boy: thirteen, on his front at the end of a jetty, looking down into the water. The moon is behind him, so he is three flat tones:
// a bright cut edge towards the moon, blue shade, and deep shade for the planes that turn away. No soft shading anywhere.
// Drawn as the picture first shows him (upright, the dog to his left). Pure functions of the pose.
(() => {
  const { fill, line, dot, inside, lerp, clamp, path, union, poly, limbPoly, rimmed } = CUT;
  const BOY = (window.BOY = {});
  const D2R = Math.PI / 180, once = (fn) => { let v; return () => (v = v || fn()); };
  const alpha = (g, a, fn) => { const q = g.globalAlpha; g.globalAlpha = q * a; fn(); g.globalAlpha = q; };
  const within = (g, P, fn) => { g.save(); g.clip(P); fn(); g.restore(); };
  const add = ([a, b], x, y) => [a + x, b + y];

  /** a shape of his, lit along the edge that faces the moon. C.lit: how far the shade is slid off that edge */
  const lit = (BOY.lit = (g, P, base, rim, C, k = 1, w = 1.7) => rimmed(g, P, base, rim, [C.lit[0] * k, C.lit[1] * k], C.ink, w));
  const cloth = (g, pts, C, k = 1) => { const P = path(pts, true); lit(g, P, C.jacket, C.jacketRim, C, k); return P; };
  const arm = (g, pts, widths, base, rim, C, k = 1, flat = true) => { const P = union([poly(limbPoly(pts, widths, flat))]); lit(g, P, base, rim, C, k); return P; };

  // ------------------------------------------------------------------ the eye, looking down. o.open, o.down, o.gx, o.gy, o.wet; far: the one on the turned-away side
  BOY.eye = (g, x, y, w, o, C) => {
    const s = o.side || 1, d = o.down || 0, open = o.open ?? 1, r = w * 0.28, top = lerp(-w * 0.33, -w * 0.03, d) * lerp(0.1, 1, open) + (1 - open) * w * 0.12, lo = lerp(w * 0.15, w * 0.215, d), cy = lerp(1, w * 0.03, d);
    const up = [[-w / 2, cy + 2 * s, 1], [-w * 0.26, top * 0.82 + cy * 0.2], [w * 0.04, top], [w * 0.30, top * 0.76 + cy * 0.2], [w / 2, cy - 2 * s, 1]], dn = [[w / 2, cy - 2 * s, 1], [w * 0.27, lo * 0.8], [0, lo], [-w * 0.27, lo * 0.8], [-w / 2, cy + 2 * s, 1]];
    g.save(); g.translate(x, y);
    if (open > 0.06) {
      const L = [...up, ...dn.slice(1, 4)]; fill(g, L, C.eye);
      inside(g, L, () => {
        fill(g, [[-w, top - 9], [w, top - 9], [w * 0.6, top + w * 0.085], [0, top + w * 0.10], [-w * 0.6, top + w * 0.085]], C.skinDeep);
        const ix = o.gx * w * 0.5, iy = lerp(-w * 0.03, w * 0.07, d) + (o.gy || 0) * w * 0.5;
        dot(g, ix, iy, r, C.iris); if (o.wet) { alpha(g, o.wet, () => line(g, [[-w * 0.40, lo * 0.62], [0, lo * 0.88], [w * 0.40, lo * 0.58]], w * 0.085, C.tear, 0.3)); }
        dot(g, ix - r * 0.42, iy - r * 0.10, r * 0.22, C.glint);
      });
    }
    line(g, dn.map((q) => [q[0] * 0.92, q[1] + 1]), 1.7, C.skinLine, 0.04);
    const lash = up.map((q) => q.slice()); if (s > 0) lash[4] = [w / 2 + 4, cy + 2]; else lash[0] = [-w / 2 - 4, cy + 2];
    line(g, lash, w * 0.092, C.ink, s > 0 ? [0.12, 0.5] : [0.5, 0.12]);
    const cr = lerp(top - w * 0.15, -w * 0.21, d); line(g, [[-w * 0.38, cr + w * 0.10], [-w * 0.12, cr], [w * 0.16, cr], [w * 0.42, cr + w * 0.10]], 1.8, C.skinLine, 0.03);
    g.restore();
  };

  // ------------------------------------------------------------------ the head, three-quarters to the left, bent over the water: the chin at (0, 0), up is negative
  const FACE = [[-62, -190], [-73, -168], [-78, -150], [-72, -135], [-77, -114], [-75, -90], [-66, -62], [-53, -38], [-38, -16], [-20, -2], [-2, 1], [17, -5], [44, -23], [68, -48], [84, -76], [91, -104], [96, -150], [88, -190], [50, -216], [0, -222], [-42, -212]];
  const EAR = [[86, -148], [98, -158], [110, -149], [112, -126], [104, -103], [92, -97]];
  const DOME = [[-64, -182], [-84, -206], [-84, -236], [-58, -258], [-6, -268], [50, -263], [92, -240], [113, -204], [118, -162], [113, -120], [104, -92], [96, -106], [99, -142], [92, -172], [70, -192], [20, -208], [-30, -204]];
  // each lock: its line from the crown to its tip, its width at the root
  const DRY = [
    [[[8, -255], [-44, -238], [-77, -205], [-86, -164]], 34], [[[18, -257], [-22, -234], [-54, -199], [-65, -155]], 36], [[[28, -258], [4, -230], [-25, -195], [-40, -147]], 38], [[[38, -258], [26, -227], [5, -191], [-13, -153]], 37], [[[46, -257], [49, -225], [36, -187], [16, -147]], 36],
    [[[56, -255], [73, -221], [67, -183], [47, -149]], 34], [[[66, -251], [94, -215], [95, -177], [80, -144]], 32], [[[76, -247], [110, -207], [113, -160], [103, -110]], 32], [[[84, -243], [120, -195], [123, -146], [111, -86]], 28],
  ];
  const TUFTS = [[[[4, -258], [-26, -271], [-56, -266]], 24], [[[34, -262], [22, -279], [0, -284]], 22], [[[58, -258], [76, -272], [82, -285]], 22], [[[86, -240], [110, -250], [126, -243]], 22], [[[-62, -240], [-88, -236], [-99, -221]], 20], [[[110, -198], [128, -190], [135, -172]], 18]];
  const WET = [
    [[[6, -253], [-44, -236], [-74, -204], [-82, -152]], 28], [[[16, -255], [-22, -233], [-52, -198], [-64, -138]], 28], [[[26, -256], [4, -230], [-22, -195], [-40, -130]], 29], [[[36, -256], [26, -227], [8, -191], [-8, -136]], 28], [[[46, -255], [48, -225], [38, -187], [22, -132]], 28],
    [[[56, -253], [72, -221], [68, -183], [54, -134]], 27], [[[66, -249], [92, -215], [94, -177], [84, -126]], 26], [[[76, -245], [108, -207], [111, -160], [104, -96]], 26], [[[84, -241], [117, -195], [120, -146], [111, -72]], 24],
  ];
  const lockPoly = ([q, w]) => poly(limbPoly(q, q.length > 3 ? [w * 0.7, w * 1.12, w * 0.95, 1.2] : [w, w * 0.62, 1], false));
  const HAIR = { dry: once(() => union([DOME, ...DRY.map(lockPoly), ...TUFTS.map(lockPoly)])), wet: once(() => union([DOME, ...DRY.slice(6).map(lockPoly), ...WET.map(lockPoly), lockPoly([[[-4, -258], [-40, -262], [-70, -248]], 22]), lockPoly([[[92, -236], [116, -232], [128, -214]], 20])])) };
  const hair = (g, wet, C) => {
    const H = wet ? HAIR.wet() : HAIR.dry(); lit(g, H, C.hair, C.hairRim, C, 0.85, 1.4);
    g.save(); g.beginPath(); g.moveTo(-72, -196); g.lineTo(-58, -222); g.lineTo(40, -236); g.lineTo(140, -200); g.lineTo(140, -40); g.lineTo(-95, -40); g.lineTo(-95, -178); g.closePath(); g.clip(); g.fillStyle = C.hair; g.fill(H); g.restore();
    // the comb's lines: they follow each lock, and the ones nearest the moon are lit
    (wet ? WET : DRY).forEach(([q, w], i) => { for (let k = 0; k < 4; k++) { const o = (k - 1.5) * w * 0.25; line(g, q.map(([x, y], j) => [x + o * [0.35, 0.95, 0.9, 0.12][j], y + [3, 4, 0, -9][j]]), wet ? 1.9 : 1.5, i < 2 && k < 2 ? C.hairLit : C.hairLine, 0.02, 9); } });
    for (const q of [[[30, -256], [80, -240], [108, -198], [114, -150]], [[24, -258], [90, -246], [116, -200], [119, -140]], [[0, -262], [-50, -250], [-76, -224]], [[10, -264], [60, -258], [98, -228]]]) line(g, q, 1.5, C.hairLine, 0.02, 9);
  };

  /** o: { roll, s, eyes, brow, mouth, part (lips apart), tear 0–1, wetHair } */
  BOY.head = (g, x, y, o, C) => {
    const e = o.eyes, b = o.brow || 0, m = o.mouth || 0, S = C.skinDeep;
    g.save(); g.translate(x, y); g.rotate((o.roll || 0) * D2R); g.scale(o.s || 1, o.s || 1);
    lit(g, path(EAR), C.skin, C.skinRim, C, 0.55, 1.4); line(g, [[92, -140], [101, -148], [103, -128], [97, -110]], 2.2, S, 0.06);
    const P = path(FACE); lit(g, P, C.skin, C.skinRim, C, 1.05, 1.5);
    within(g, P, () => {
      fill(g, [[66, -230, 1], [64, -156], [58, -122], [63, -96], [54, -66], [34, -40], [14, -20], [4, 14, 1], [130, 20, 1], [130, -230, 1]], S);                                    // the side of his face, and the jaw
      fill(g, [[-96, -240, 1], [116, -240, 1], [112, -150], [70, -146], [40, -151], [10, -146], [-24, -152], [-54, -147], [-84, -156]], S);                                          // the fringe's shadow
      fill(g, [[-27, -148], [-21, -126], [-12, -104], [-12, -87], [-22, -78], [-36, -75], [-48, -79], [-41, -85], [-31, -92], [-33, -112], [-32, -130]], S);                               // the nose: its far side is lit, this side isn't
      fill(g, [[-10, -150], [18, -153], [48, -148], [60, -134], [50, -128], [28, -133], [6, -131], [-8, -136]], S); fill(g, [[-36, -150], [-56, -152], [-74, -144], [-69, -131], [-52, -133], [-39, -136]], S);      // the sockets
      fill(g, [[-34, -33], [-19, -30], [-4, -33], [-11, -26], [-21, -24], [-30, -28]], S);                                                                                             // under the lip
      line(g, [[-37, -114], [-48, -91], [-48, -83]], 3, C.skinRim, [0.05, 0.4]);
    });
    BOY.eye(g, -51, -119, 36, { ...e, side: -1 }, C); BOY.eye(g, 25, -119, 48, { ...e, side: 1 }, C);
    line(g, [[-73, -143 + 3 * b], [-55, -152 - 1 * b], [-36, -149 - 8 * b]], 7, C.hair, [0.12, 0.6]); line(g, [[-5, -150 - 9 * b], [24, -157 - 2 * b], [60, -143 + 4 * b]], 7.6, C.hair, [0.6, 0.08]);
    line(g, [[-49, -87], [-46, -79], [-37, -75], [-30, -77]], 2.2, C.skinLine, [0.08, 0.3]); line(g, [[-17, -87], [-13, -82], [-18, -77]], 1.9, C.skinLine, 0.08);
    // the mouth: shut, or (part) a little open with a held breath behind it
    const p = o.part || 0; fill(g, [[-41, -45 + 2 * m], [-31, -52], [-24, -49.5], [-16, -52], [4, -43 + 3 * m], [-10, -43 + 2 * p], [-23, -42 + 3 * p], [-34, -43 + 2 * p]], C.lipDeep);
    if (p > 0.05) fill(g, [[-35, -44], [-23, -46], [-7, -44], [-14, -42 + 6 * p], [-25, -41 + 7 * p]], C.ink);
    line(g, [[-42, -44 + 2.5 * m], [-32, -47], [-24, -45], [-16, -47], [5, -42 + 3.5 * m]], 2.6, C.skinLine, [0.1, 0.14]);
    if (o.tear) { const u = o.tear, tx = lerp(-52, -57, u), ty = lerp(-108, -30, u); line(g, [[-51, -110], [lerp(-51, tx, 0.5) - 2, lerp(-110, ty, 0.5)], [tx, ty]], 2.6, C.tear, 0.1); dot(g, tx, ty, 3.2, C.tear, 4.6); }
    hair(g, o.wetHair, C);
    if (o.wetHair) for (const [a, c] of [[-64, -132], [-39, -124], [23, -126], [85, -120], [111, -66]]) { line(g, [[a, c - 7], [a, c]], 2.6, C.tear, [0.1, 0.8]); dot(g, a, c + 2, 2.3, C.tear, 3.4); }
    g.restore();
  };

  // ------------------------------------------------------------------ the head thrown back, the face up to the rain: the chin at (0, 0)
  const FACE_UP = [[-60, -146], [-72, -126], [-75, -104], [-71, -80], [-63, -52], [-49, -26], [-28, -6], [-4, 2], [20, -4], [46, -24], [70, -50], [84, -78], [91, -108], [90, -140], [60, -166], [8, -174], [-36, -166]];
  const UP = once(() => union([[[-64, -126], [-83, -148], [-83, -184], [-56, -212], [-2, -224], [54, -218], [98, -192], [119, -152], [121, -106], [109, -70], [97, -82], [99, -116], [90, -140], [60, -154], [20, -158], [-22, -156], [-54, -146]],
    ...[[[[-8, -192], [-42, -172], [-64, -134]], 34], [[[10, -196], [-14, -168], [-34, -132]], 34], [[[34, -196], [22, -166], [4, -137]], 34], [[[58, -192], [58, -162], [44, -136]], 32], [[[78, -182], [88, -152], [80, -128]], 30], [[[96, -170], [112, -130], [108, -80]], 28], [[[-20, -206], [-52, -214], [-78, -204]], 24], [[[20, -214], [34, -236], [58, -242]], 22], [[[62, -208], [90, -220], [112, -212]], 22], [[[104, -170], [130, -168], [142, -148]], 20]].map(lockPoly)]));
  BOY.headUp = (g, x, y, o, C) => {
    const S = C.skinDeep, e = o.eyes || {};
    g.save(); g.translate(x, y); g.rotate((o.roll || 0) * D2R); g.scale(o.s || 1, o.s || 1);
    lit(g, path([[86, -108], [100, -118], [111, -108], [111, -84], [102, -62], [91, -58]]), C.skin, C.skinRim, C, 0.55, 1.4); line(g, [[93, -100], [101, -106], [103, -88], [97, -72]], 2.2, S, 0.06);
    const P = path(FACE_UP); lit(g, P, C.skin, C.skinRim, C, 1.5, 1.5);
    within(g, P, () => {
      fill(g, [[66, -190, 1], [60, -120], [64, -84], [50, -52], [26, -32], [0, -26], [-24, -30], [-44, -20], [-30, 16, 1], [130, 20, 1], [130, -190, 1]], S);                       // the side of the face and all the underside of the jaw
      fill(g, [[-26, -118], [-16, -98], [-10, -78], [-18, -68], [-34, -65], [-47, -70], [-40, -76], [-34, -92]], S);
    });
    // the eyes turned up, screwed up against the rain; the nose seen from under; the lips apart
    const op = 0.70 * (e.open ?? 1);
    const eye = (ex, ey, w, s) => {
      const L = [[ex - w / 2, ey + 2 * s, 1], [ex - w * 0.2, ey - w * 0.31 * op], [ex + w * 0.12, ey - w * 0.32 * op], [ex + w / 2, ey - 2 * s, 1], [ex + w * 0.2, ey + w * 0.19 * op], [ex - w * 0.2, ey + w * 0.19 * op]];
      if (op > 0.12) { fill(g, L, C.eye); inside(g, L, () => { dot(g, ex - w * 0.05, ey - w * 0.07, w * 0.23, C.iris); dot(g, ex - w * 0.12, ey - w * 0.09, w * 0.065, C.glint); }); }
      line(g, [L[0], L[1], L[2], [ex + w / 2 + (s > 0 ? 4 : 0), ey]], 3.8, C.ink, [0.3, 0.3]); line(g, [L[3], L[4], L[5], L[0]], 1.9, C.skinLine, 0.05);
      line(g, [[ex - w * 0.36, ey - w * 0.30], [ex + w * 0.04, ey - w * 0.40], [ex + w * 0.46, ey - w * 0.24]], 1.8, C.skinLine, 0.05);
    };
    eye(-48, -110, 31, -1); eye(26, -110, 43, 1);
    line(g, [[-70, -124], [-52, -132], [-32, -126]], 6.4, C.hair, [0.12, 0.5]); line(g, [[-6, -127], [24, -135], [60, -122]], 7, C.hair, [0.5, 0.08]);
    line(g, [[-36, -110], [-45, -84], [-46, -74]], 3, C.skinRim, [0.05, 0.4]); fill(g, [[-41, -71], [-34, -74], [-30, -69], [-36, -67]], C.ink); fill(g, [[-23, -72], [-16, -74], [-13, -69], [-19, -67]], C.ink); line(g, [[-49, -76], [-44, -66], [-28, -63], [-12, -66], [-8, -74]], 2.3, C.skinLine, 0.1);
    fill(g, [[-42, -46], [-30, -52], [-22, -49], [-14, -52], [8, -45], [-6, -36], [-22, -33], [-36, -38]], C.lipDeep); fill(g, [[-34, -46], [-22, -47], [0, -45], [-10, -40], [-26, -39]], C.ink);
    lit(g, UP(), C.hair, C.hairRim, C, 0.85, 1.4);
    for (const q of [[[-6, -210], [-46, -188], [-66, -142]], [[12, -212], [-12, -178], [-32, -140]], [[34, -212], [24, -176], [8, -144]], [[58, -208], [60, -172], [48, -142]], [[78, -200], [90, -162], [84, -134]], [[90, -192], [112, -148], [110, -92]], [[20, -218], [70, -206], [104, -166]]]) for (const k of [-5, 3]) line(g, q.map(([u, v]) => [u + k, v]), 1.7, C.hairLine, 0.02);
    // rain on his face
    for (const [a, c, l] of [[-56, -92, 16], [4, -96, 20], [44, -88, 14], [-30, -30, 12], [30, -34, 14], [70, -80, 12]]) { line(g, [[a, c - l], [a + 1, c]], 2.4, C.tear, [0.1, 0.8]); dot(g, a + 1, c + 1, 2, C.tear, 3); }
    g.restore();
  };

  // ------------------------------------------------------------------ hands: flat shade, a lit edge, ink between the fingers
  const finger = (g, pts, w, C, k = 0.7, ink = 1.2) => { const P = union([poly(limbPoly(pts, w))]); lit(g, P, C.skin, C.skinRim, C, k, ink); return P; };
  /** the hand on the other sleeve. o.open 0–1: from at rest to open, asking. (x, y): the wrist */
  BOY.handRest = (g, x, y, C, o = {}) => {
    const k = o.open || 0, L = (a, b) => lerp(a, b, k);
    g.save(); g.translate(x, y); g.rotate((o.a || 0) * D2R); g.scale(o.s || 1, o.s || 1);
    if (k > 0.05) finger(g, [[-20, -18], [-42, L(-18, -35)], [L(-52, -61), L(-14, -47)]], [19, 17, 13.5], C);                                            // the thumb comes up when it opens
    finger(g, [[-16, 13], [-42, L(24, 29)], [L(-60, -66), L(37, 40)]], [17, 15.5, 12], C); finger(g, [[-32, 9], [-65, L(16, 20)], [L(-88, -92), L(32, 27)]], [18, 16.5, 12.5], C); finger(g, [[-40, -2], [-76, L(2, 3)], [L(-103, -107), L(19, 8)]], [18, 16.5, 12.5], C); finger(g, [[-38, -13], [-72, L(-13, -15)], [L(-96, -100), L(1, -13)]], [17, 16, 12.5], C);
    const B = path([[20, -24], [-16, -26], [-43, -22], [-54, -10], [-51, 6], [-35, 17], [-8, 21], [20, 18]]); g.fillStyle = C.skin; g.fill(B); within(g, B, () => fill(g, [[24, 2], [-10, 6], [-40, 4], [-40, 26], [24, 28]], C.skinDeep));
    line(g, [[20, -25], [-16, -27], [-43, -22]], 3, C.skinRim, [0.7, 0.2]); line(g, [[20, -26.5], [-16, -28.5], [-43, -23.5], [-56, -17]], 1.8, C.ink, [0.6, 0.1]); line(g, [[-26, 22], [-4, 22], [20, 19]], 2, C.ink, [0.1, 0.6]);
    for (const [kx, ky] of [[-49, -14], [-53, -2], [-45, 8]]) line(g, [[kx - 5, ky - 3], [kx, ky], [kx - 4, ky + 4]], 1.8, C.skinLine, 0.08);
    g.restore();
  };
  /** going down to the water, its back to us: the wrist at (x, y), the tip of the first finger at (tx, ty). o.drop 0–1: a drop gathering on it */
  BOY.handDip = (g, x, y, tx, ty, C, o = {}) => {
    const dx = tx - x, dy = ty - y, L = Math.hypot(dx, dy) / 122, a = Math.atan2(dy, dx) - Math.atan2(99, -72);
    g.save(); g.translate(x, y); g.rotate(a); g.scale(L, L);
    const low = (F, q) => within(g, F, () => fill(g, q, C.skinDeep));
    finger(g, [[-24, -4], [-49, 8], [-62, 28]], [21, 18, 13.5], C);
    // o.soft: 0 pointing, the other three folded away; 1 let go
    const f = o.soft || 0, m = (P, Q) => P.map((q, i) => [lerp(q[0], Q[i][0], f), lerp(q[1], Q[i][1], f)]);
    low(finger(g, m([[-6, 46], [-10, 60], [-4, 70]], [[-6, 46], [-9, 62], [-2, 73]]), [16, 15, 12], C), [[-14, 40], [40, 40], [40, 90], [-6, 90]]); low(finger(g, m([[-20, 47], [-28, 67], [-25, 81]], [[-20, 47], [-26, 69], [-20, 84]]), [18, 16.5, 13], C), [[-20, 40], [30, 40], [30, 100], [-20, 100]]); low(finger(g, m([[-34, 43], [-47, 68], [-51, 90]], [[-34, 43], [-44, 68], [-39, 87]]), [19, 17.5, 14], C), [[-36, 40], [20, 40], [20, 110], [-40, 110]]);
    finger(g, m([[-46, 30], [-61, 62], [-72, 97]], [[-46, 30], [-62, 60], [-66, 91]]), [21.5, 20, 15.5], C);
    const B = path([[20, -22], [-10, -25], [-33, -12], [-50, 9], [-57, 28], [-50, 44], [-32, 55], [-12, 57], [3, 49], [17, 30], [26, 2]]); g.fillStyle = C.skin; g.fill(B); within(g, B, () => fill(g, [[42, -34], [19, -10], [12, 14], [-6, 34], [-16, 70], [60, 70]], C.skinDeep));
    line(g, [[18, -23], [-11, -26], [-34, -13], [-51, 9]], 3.2, C.skinRim, [0.5, 0.2]); line(g, [[16, -25], [-12, -28], [-36, -14], [-53.5, 9], [-58, 24]], 1.8, C.ink, [0.5, 0.1]); line(g, [[26, -6], [25, 12], [17, 31], [4, 48]], 2, C.ink, 0.2);
    for (const [kx, ky] of [[-50, 32], [-36, 43], [-21, 47]]) line(g, [[kx - 6, ky + 1], [kx, ky - 3], [kx + 6, ky + 2]], 1.8, C.skinLine, 0.08); line(g, [[-61, 60], [-57, 64]], 1.6, C.skinLine, 0.1);
    g.restore();
    if (o.drop) { const r = 5.5 * o.drop, f = o.soft || 0; dot(g, tx + 7 * f, ty - 6 * f + r * 1.2, r * 0.9, C.tear, r * 1.35); }
  };

  /** a fist at the zip, the tab between finger and thumb. (x, y): the tab */
  BOY.handZip = (g, x, y, C) => {
    g.save(); g.translate(x, y);
    const B = path([[6, -20], [30, -28], [58, -22], [72, -2], [66, 22], [38, 30], [10, 22], [0, 4]]); lit(g, B, C.skin, C.skinRim, C, 0.8, 1.4); within(g, B, () => fill(g, [[80, -30], [44, -10], [34, 6], [0, 14], [10, 40], [80, 40]], C.skinDeep));
    for (const q of [[[8, -8], [26, -10], [40, -6]], [[4, 4], [24, 4], [38, 8]], [[10, 15], [26, 16], [38, 19]]]) line(g, q, 1.9, C.ink, [0.6, 0.05]);
    finger(g, [[34, -26], [14, -24], [-2, -10]], [17, 16, 11], C); line(g, [[-5, -7], [-8, 6]], 4.4, C.zip, 0.9); g.restore();
  };

  // ------------------------------------------------------------------ his body, on his front, up on his forearms
  const cutter = (g, C) => (pts, w = 2, e = 0.04) => line(g, pts, w, C.jacketInk, e);
  /** back, hood, neck and the front of the jacket; everything behind the arms and the head */
  const trunk = (g, x, D, bob, C) => {
    const cut = cutter(g, C), SH = [[x - 186, D + 4, 1], [x - 200, D - 44], [x - 198, D - 92], [x - 168, D - 128], [x - 112, D - 148 - bob], [x - 58, D - 166 - bob], [x + 62, D - 170 - bob], [x + 116, D - 150 - bob], [x + 170, D - 128], [x + 202, D - 90], [x + 206, D - 42], [x + 194, D + 4, 1]], P = cloth(g, SH, C, 1.2);
    within(g, P, () => {
      fill(g, [[x + 72, D - 190, 1], [x + 88, D - 120], [x + 70, D - 60], [x + 90, D + 10, 1], [x + 230, D + 10, 1], [x + 230, D - 190, 1]], C.jacketDeep); fill(g, [[x - 110, D - 96], [x - 40, D - 124], [x + 90, D - 124], [x + 90, D + 10, 1], [x - 130, D + 10, 1]], C.jacketDeep);
      cut([[x - 126, D - 146], [x - 146, D - 96], [x - 140, D - 36]], 2.2); cut([[x + 130, D - 146], [x + 150, D - 96], [x + 144, D - 36]], 2.2);
      for (const [a, b, c, d] of [[-184, -92, -170, -56], [-172, -110, -158, -84], [-160, -48, -150, -20], [178, -96, 166, -58], [160, -50, 150, -22]]) { cut([[x + a, D + b], [x + (a + c) / 2 + 5, D + (b + d) / 2], [x + c, D + d]]); if (a < 0) line(g, [[x + a + 4, D + b + 2], [x + (a + c) / 2 + 9, D + (b + d) / 2 + 2], [x + c + 4, D + d]], 1.8, C.jacketRim, 0.04); }
    });
    // the hood lies on his back, round his neck
    const HD = cloth(g, [[x - 96, D - 118], [x - 122, D - 146], [x - 104, D - 178 - bob], [x - 44, D - 196 - bob], [x + 44, D - 200 - bob], [x + 106, D - 184 - bob], [x + 128, D - 150], [x + 104, D - 116], [x + 40, D - 96], [x - 36, D - 96]], C, 1.1);
    within(g, HD, () => { fill(g, [[x - 66, D - 130], [x - 20, D - 160], [x + 60, D - 166], [x + 150, D - 190], [x + 150, D - 80], [x - 60, D - 80]], C.jacketDeep); cut([[x - 100, D - 134], [x - 84, D - 166], [x - 40, D - 184]], 2.2, 0.2); cut([[x + 108, D - 130], [x + 100, D - 164], [x + 56, D - 186]], 2.2, 0.2); });
  };
  const neck = (g, x, D, bob, C) => { const N = path([[x - 40, D - 142], [x + 10, D - 168], [x + 58, D - 214 - bob], [x + 88, D - 210 - bob], [x + 92, D - 168 - bob], [x + 98, D - 134], [x + 56, D - 96], [x - 16, D - 92]]); lit(g, N, C.skinDeep, C.skinDeep, C, 0, 1.4); within(g, N, () => { line(g, [[x + 78, D - 200], [x + 60, D - 158], [x + 28, D - 124]], 4.4, C.skin, 0.05); }); };
  /** the collar and the zip, done up to his chest */
  const collar = (g, x, D, C, open = 0) => {
    if (open > 0) { const T = path([[x - 30, D - 92], [x + 4, D - 96], [x + 32, D - 96], [x + 16, D - 56], [x + 2, D - 26], [x - 10, D - 56]]); lit(g, T, C.shirt, C.shirtRim, C, 0.5); within(g, T, () => fill(g, [[x + 6, D - 100], [x + 2, D - 20], [x + 40, D - 20], [x + 40, D - 100]], C.shirtDeep)); }
    const cut = cutter(g, C), K1 = cloth(g, [[x - 74, D - 128], [x - 58, D - 140], [x - 24, D - 112], [x - 8, D - 84], [x - 16, D - 66], [x - 44, D - 84]], C, 0.8), K2 = cloth(g, [[x + 100, D - 148], [x + 86, D - 154], [x + 40, D - 112], [x + 4, D - 84], [x + 8, D - 64], [x + 54, D - 86]], C, 0.5);
    within(g, K2, () => fill(g, [[x + 110, D - 160], [x + 60, D - 104], [x + 8, D - 60], [x + 120, D - 60]], C.jacketDeep));
    if (open > 0) { for (const [q, e] of [[[[x - 32, D - 86], [x - 16, D - 56], [x, D - 28]], 1], [[[x + 34, D - 90], [x + 20, D - 58], [x + 4, D - 28]], 1]]) { line(g, q, 8, C.jacketInk, 1); for (const [a, b] of CUT.sample(q, false, 7)) dot(g, a, b, 2, C.zip, 1.5); } }
    else { line(g, [[x - 4, D - 82], [x - 2, D - 58], [x, D - 30]], 8, C.jacketInk, 1); for (let y = D - 80; y < D - 30; y += 7) dot(g, x - 3 + (y - D + 80) * 0.05, y, 2, C.zip, 1.5);
    dot(g, x - 4, D - 86, 4.4, C.zip, 5.4); line(g, [[x - 4, D - 84], [x - 9, D - 68]], 4, C.zip, 0.8); } cut([[x - 40, D - 78], [x - 30, D - 56]]);
  };
  /** the far forearm (his right), underneath, its elbow towards the dog */
  const under = (g, x, D, C) => {
    const cut = cutter(g, C), P = cloth(g, [[x - 208, D + 6], [x - 214, D - 22], [x - 186, D - 47], [x - 110, D - 51], [x - 10, D - 42], [x + 40, D - 24], [x + 30, D + 8, 1], [x - 100, D + 12]], C, 1.1);
    within(g, P, () => { fill(g, [[x - 230, D - 6], [x - 150, D - 12], [x - 40, D - 14], [x + 60, D - 14], [x + 60, D + 30], [x - 230, D + 30]], C.jacketDeep); for (const [a, b, c, d] of [[-192, -30, -180, -8], [-170, -44, -160, -24], [-128, -48, -122, -32]]) { cut([[x + a, D + b], [x + (a + c) / 2 + 3, D + (b + d) / 2], [x + c, D + d]]); line(g, [[x + a + 4, D + b + 1], [x + (a + c) / 2 + 7, D + (b + d) / 2 + 1], [x + c + 4, D + d]], 1.7, C.jacketRim, 0.04); } });
  };
  /** the near forearm (his left), on top. sl, up: how far the cuff has slid towards the dog, and dropped */
  const over = (g, x, D, sl, up, C) => {
    const e = sl * (sl > 0 ? 0.05 : 0.62), cut = cutter(g, C), A = [[x + 212 + e, D + 8], [x + 216 + e, D - 22], [x + 182 + e, D - 47], [x + 90 + e, D - 51 + up * 0.2], [x - 10 + sl * 0.85, D - 48 + up * 0.8], [x - 66 + sl, D - 46 + up], [x - 72 + sl, D - 22 + up], [x - 66 + sl, D + 3 + up], [x - 10 + sl * 0.85, D + 9 + up * 0.8], [x + 90 + e, D + 13], [x + 180 + e, D + 15]], P = cloth(g, A, C, 1.1);
    within(g, P, () => {
      fill(g, [[x + 240 + e, D - 14], [x + 140 + e, D - 14], [x + 30 + e, D - 14 + up * 0.4], [x - 80 + sl, D - 14 + up], [x - 80 + sl, D + 40], [x + 240 + e, D + 40]], C.jacketDeep); fill(g, [[x - 50 + sl * 0.9, D - 60], [x + 72, D - 60], [x + 50, D - 22], [x - 30 + sl * 0.9, D - 20]], C.jacketDeep);   // his head's shadow
      const cx = x - 46 + sl; fill(g, [[cx - 32, D - 56 + up, 1], [cx, D - 56 + up, 1], [cx + 2, D + 18 + up, 1], [cx - 32, D + 18 + up, 1]], C.jacketDeep); for (let i = 0; i < 7; i++) cut([[cx - 24, D - 40 + i * 7 + up], [cx - 2, D - 41 + i * 7.4 + up]], 1.7, 0.6); cut([[cx, D - 52 + up], [cx + 3, D - 22 + up], [cx + 1, D + 8 + up]], 2.2, 0.6);
      for (const [a, b, c, d] of [[34, -50, 52, -20], [72, -52, 86, -28], [150, -48, 142, -26], [186, -44, 176, -4], [204, -30, 197, -8]]) cut([[x + a + e, D + b], [x + (a + c) / 2 + 6 + e, D + (b + d) / 2], [x + c + e, D + d]]);
    });
  };

  /**
   * the boy at the edge. o.open 0–1: his hand opening; o.reach: { wx, wy, tx, ty, drop } his hand going down to the water; o.lookUp: his head thrown back;
   * o.dx, o.dy, o.breath
   */
  BOY.lying = (g, o, C, deck = 842) => {
    const x = o.x ?? 784, D = deck, bob = o.breath || 0, R = o.reach, V = o.slide || [0, 0], sl = R ? R.wx + 20 - (x - 66) : V[0], up = R ? R.wy - (D - 22) : V[1];
    trunk(g, x, D, bob, C); neck(g, x, D, bob, C); collar(g, x, D, C, o.zip || 0); under(g, x, D, C);
    if (o.zip) { const Q = cloth(g, [[x + 168, D - 104], [x + 200, D - 78], [x + 214, D - 30], [x + 200, D + 4], [x + 150, D + 8], [x + 70, D - 8], [x + 64, D - 72], [x + 130, D - 66], [x + 150, D - 84]], C, 1); within(g, Q, () => { fill(g, [[x + 240, D - 120], [x + 176, D - 70], [x + 150, D - 26], [x + 60, D - 30], [x + 60, D + 20], [x + 240, D + 20]], C.jacketDeep); const cut = cutter(g, C); cut([[x + 156, D - 78], [x + 168, D - 44], [x + 160, D - 12]]); cut([[x + 182, D - 70], [x + 190, D - 40]]); cut([[x + 110, D - 62], [x + 118, D - 38]]); }); const q = path([[x + 84, D - 70, 1], [x + 58, D - 68, 1], [x + 56, D - 16, 1], [x + 82, D - 14, 1]]); lit(g, q, C.jacketDeep, C.jacketRim, C, 0.6); BOY.handZip(g, x + 2, D - 40, C); }
    else if (R) { const P = cloth(g, [[x + 200, D - 96], [x + 214, D - 40], [x + 200, D + 6], [x + 90, D + 8], [x + 108, D - 66]], C, 0.8); within(g, P, () => fill(g, [[x + 110, D - 100], [x + 130, D], [x + 230, D + 20], [x + 230, D - 110]], C.jacketDeep)); if (R.flat != null) BOY.handRest(g, R.wx, R.wy, C, { a: R.flat, open: R.open || 0 }); else BOY.handDip(g, R.wx, R.wy, R.tx, R.ty, C, R); } else BOY.handRest(g, x - 58 + sl, D - 20 + up, C, { a: 3, open: o.open || 0 });
    if (!o.zip) over(g, x, D, sl, up, C);
    if (o.lookUp) BOY.headUp(g, x + 4 + (o.dx || 0), D - 126 + (o.dy || 0), { s: 0.99, ...o }, C);
    else BOY.head(g, x - 12 + (o.dx || 0), D - 108 - bob * 0.6 + (o.dy || 0), { s: 0.92, ...o }, C);
  };

  // ------------------------------------------------------------------ in the rain, one side of his jacket held open over the empty place beside him
  /** a fist seen from the thumb's side, the cloth's corner pinched in it. (x, y): the corner; the wrist is to the right */
  BOY.clutch = (g, x, y, a, C, s = 1, pulls = true) => {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    if (pulls) for (const q of [[[-16, 24], [-9, 44], [-8, 66]], [[-31, 26], [-34, 48], [-31, 74]], [[2, 20], [15, 38], [24, 58]]]) line(g, q, 2.4, C.jacketInk, [0.7, 0.05]);                     // the cloth, pulled into it
    const M = path([[-34, -20], [-52, -8], [-55, 8], [-46, 23], [-30, 27], [-18, 20], [-22, -6]]); lit(g, M, C.skinDeep, C.skinRim, C, 0.6, 1.4);                                           // the other fingers, behind
    const B = path([[48, -25], [20, -32], [-10, -33], [-33, -25], [-40, -10], [-26, 8], [6, 17], [36, 13], [49, 6]]); lit(g, B, C.skin, C.skinRim, C, 0.9, 1.4);
    within(g, B, () => fill(g, [[60, -4], [30, -10], [4, -12], [-20, -8], [-50, 4], [-40, 30], [60, 30]], C.skinDeep));
    const I = finger(g, [[-22, -17], [-41, -6], [-41, 11], [-20, 16]], [19, 19, 17, 12], C, 0.7); within(g, I, () => fill(g, [[-14, -20], [-30, 0], [-32, 10], [-60, 16], [-60, 40], [0, 40], [0, -20]], C.skinDeep)); line(g, [[-49, 0], [-41, 1]], 1.8, C.skinLine, 0.1);
    const T = finger(g, [[30, 7], [8, 1], [-19, 3]], [25, 20, 13], C, 0.8); within(g, T, () => fill(g, [[50, 6], [10, 4], [-30, 8], [-30, 30], [50, 30]], C.skinDeep)); fill(g, [[-25, 0], [-17, -3.5], [-11, -1], [-17, 2.5]], C.skinRim); line(g, [[2, -7], [5, 0]], 1.8, C.skinLine, 0.1);
    g.restore();
  };
  /**
   * the hand that holds the coat up: the fingers over the cloth's edge towards us. (x, y): the wrist; the hand points left, a turns it. It's the brightest thing on
   * the coat, with its cuff: that's what says there's an arm in there
   */
  BOY.grip = (g, x, y, a, C, s = 1) => {
    const L = { ...C, skin: PRINT.mixHex(C.skin, '#ecd9c4', 0.55), skinDeep: PRINT.mixHex(C.skinDeep, '#c9b3a4', 0.38), skinRim: '#fff2df' };
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    const B = path([[16, -20], [-8, -25], [-32, -33], [-56, -37], [-76, -32], [-84, -18], [-84, 14], [-74, 31], [-46, 35], [-14, 27], [16, 19]]); lit(g, B, L.skin, L.skinRim, L, 0.9, 1.6);
    within(g, B, () => fill(g, [[24, 4], [-10, 4], [-30, 12], [-36, 50], [24, 50]], L.skinDeep));
    for (const [y, h, l, r] of [[24.5, 15, -84, -40], [9.5, 17, -92, -37], [-7.5, 18, -94, -36], [-25, 18, -88, -38]]) {                                               // four fingers, one above the other, rolled in to the palm
      const F = finger(g, [[r, y + 1], [(l + r) / 2, y - 0.6], [l + h / 2, y + 0.6]], [h, h + 1.5, h - 0.5], L, 0.55, 1.5); within(g, F, () => { fill(g, [[l - 8, y + h * 0.26], [l + 16, y + h * 0.20], [r + 6, y + h * 0.24], [r + 6, y + h], [l - 8, y + h]], L.skinDeep); line(g, [[l + 15, y - h * 0.34], [l + 12, y], [l + 14, y + h * 0.3]], 1.5, L.skinLine, 0.08); });
    }
    const Th = finger(g, [[8, -7], [-16, -14], [-38, -10], [-58, 3]], [27, 25, 21, 16.5], L, 0.8, 1.7); within(g, Th, () => fill(g, [[16, 0], [-14, -6], [-34, -1], [-52, 14], [-40, 30], [16, 30]], L.skinDeep));       // and the thumb across them
    line(g, [[-30, -20], [-27, -13], [-30, -6]], 1.5, L.skinLine, 0.08); fill(g, [[-65, 2], [-61, -4], [-53, -7], [-49, -3], [-52, 3], [-60, 8]], L.skinRim); line(g, [[-52, -8], [-48, -3], [-52, 4]], 1.2, L.skinLine, 0.2);
    g.restore();
  };
  /** the sleeve, from his neck to the wrist: the shoulder comes up beside his ear, the elbow hangs a little, the hand is highest. S: { e: elbow, w: wrist, lift: 0 (his
   * shoulder's down, he's lying on that arm) to 1 } */
  BOY.sleeve = ({ e: [ex, ey], w: [wx, wy], lift: u = 1 }, x, D = 842) => [[x - 34, D - 100], [lerp(x - 130, ex, 0.06), lerp(D - 92, lerp(D - 196, ey, 0.10), u)], [lerp(x - 158, ex, 0.22), lerp(D - 80, lerp(D - 236, ey, 0.30), u)], [lerp(x - 158, ex, 0.62), lerp(D - 60, lerp(D - 240, ey, 0.72), u)], [ex, ey], [lerp(ex, wx, 0.5), lerp(ey, wy, 0.46) + 3], [wx, wy]];
  /** the top of that sleeve, from his shoulder to his hand: where the rain lands */
  BOY.sleeveTop = (S, x) => { const P = BOY.sleeve(S, x), H = [60, 57, 53, 48, 44, 40, 35]; return P.slice(1).map((q, i) => { const p = P[i], n = P[Math.min(P.length - 1, i + 2)], dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy) || 1; return [q[0] + (-dy / l) * -H[i + 1], q[1] + (dx / l) * H[i + 1]]; }).concat([[S.w[0] - 78, S.w[1] - 40]]); };
  /**
   * o.share: { e: [x, y] his elbow, w: [x, y] his wrist, lift, hang (0: the cloth's still catching up with the arm), drop (0: gathered up under it; 1: open),
   * bare (how far his jacket has come open), left: [x, y] how far his other hand is from its place, t }. His arm is straight out over the empty place beside him, and one side of his jacket hangs from it like a
   * curtain: the lining towards us, the zip down its edge, the ribbed hem clear of the boards. dog(): paints whoever is in there, in front of the lining.
   * mask: paint only what the coat shelters, cut out along his own outline: the water uses it to know what stays whole
   */
  BOY.sharing = (g, o, C, deck = 842, dog = null, mask = false) => {
    const S = o.share, x = o.x ?? 792, D = deck, bob = o.breath || 0, [ex, ey] = S.e, [wx, wy] = S.w, t = S.t || 0, cut = cutter(g, C), op = (q) => { if (mask) g.globalCompositeOperation = q; };
    const crease = (a, b2, c, d, w = 2.2) => { cut([[a, b2], [(a + c) / 2 - 4, (b2 + d) / 2], [c, d]], w); line(g, [[a + 4, b2 + 1], [(a + c) / 2, (b2 + d) / 2 + 1], [c + 4, d]], 1.8, C.jacketRim, 0.04); };
    if (mask) g.save(); else trunk(g, x, D, bob, C);
    g.save(); g.beginPath(); g.rect(-300, -400, 1800, D + 404); g.clip();                                                                                      // where it does reach the boards it lies on them
    // the cloth: along under the sleeve (the zip, from his collar), down from the hand, back along the hem to his waist
    const ga = Math.atan2(wy - ey, wx - ex) + Math.PI, gx = wx - 54 * Math.cos(ga) - 14 * Math.sin(ga), gy = wy - 54 * Math.sin(ga) + 14 * Math.cos(ga) - 2, far = Math.min(D + 30, wy + lerp(96, 272, S.drop ?? 1)), sw = (k) => 5 * Math.sin(t * 5.2 + k), SL = BOY.sleeve(S, x, D), hang = S.hang ?? 1;   // the cloth is held where the fingers are, wherever the hand is
    const Z = [[x - 60, D - 112], [lerp(x - 96, ex, 0.30), lerp(D - 150, ey + 44, 0.42)], [ex + 60, lerp(SL[3][1] * 0.4 + ey * 0.6 + 26, ey + 50, hang)], [ex - 30, ey + lerp(24, 40, hang)], [lerp(ex, wx, 0.62), lerp(ey, wy, 0.62) + lerp(20, 34, hang)], [gx + 24, gy + 4], [gx - 26, gy]];
    const FE = [[gx - 26, gy], [gx - 16 + sw(0) * 0.4, lerp(gy, far, 0.30)], [gx - 26 + sw(0.7), lerp(gy, far, 0.66)], [gx - 14 + sw(1.4) * 1.5, far]], hx = x - 146, hem = (u) => [lerp(FE[3][0], hx, u), lerp(far, D + 4, Math.pow(u, 1.5)) + (1 - u) * (9 * Math.sin(u * 21 + 0.6 + t * 2.1) - 9 * Math.sin(0.6 + t * 2.1)) + 16 * Math.sin(u * Math.PI)];
    const HEM = []; for (let i = 0; i <= 24; i++) HEM.push(hem(i / 24)); const zs = CUT.sample(Z, false, 10), fs = CUT.sample(FE, false, 10), hs = CUT.sample(HEM, false, 6), panel = union([poly([...zs, ...fs.slice(1), ...hs.slice(1), [x - 30, D + 8], [x - 30, D - 60]])]);
    g.strokeStyle = C.ink; g.lineWidth = 3.6; g.lineJoin = 'round'; g.stroke(panel); g.fillStyle = C.lining; g.fill(panel);
    within(g, panel, () => {
      // it hangs in folds: each falls from the sleeve to the hem, dark on one side, and the light catches the one beside it
      for (const [u, v, w] of [[0.06, 0.10, 30], [0.22, 0.25, 34], [0.40, 0.42, 34], [0.58, 0.59, 34], [0.76, 0.78, 36]]) { const p = zs[Math.round((1 - u) * (zs.length - 1))], q = hem(v), m = [(p[0] + q[0]) / 2 + 5, (p[1] + q[1]) / 2]; fill(g, [[p[0], p[1] + 8], [m[0] - 3, m[1]], [q[0], q[1]], [q[0] + w, q[1] + 4], [m[0] + w * 0.66, m[1]], [p[0] + w * 0.22, p[1] + 8]], C.liningDeep); fill(g, [[p[0] - 12, p[1] + 60], [m[0] - 20, m[1]], [q[0] - 20, q[1] - 34], [q[0] - 4, q[1] - 34], [m[0] - 7, m[1]]], C.liningLit); }
      for (const q of [[[gx - 6, gy + 34], [gx + 4, gy + 74], [gx + 2, gy + 122]], [[gx + 14, gy + 36], [gx + 38, gy + 72], [gx + 56, gy + 116]], [[gx + 34, gy + 34], [gx + 78, gy + 58], [gx + 124, gy + 84]]]) line(g, q, 2.6, C.jacketInk, [0.7, 0.04]);                                         // pulled into his fist
      { g.save(); g.translate(x - 86, D - 92); g.rotate(-0.5); g.fillStyle = C.zip; g.fillRect(-17, -9, 34, 18); g.fillStyle = C.liningDeep; g.fillRect(-12, -3, 24, 2.4); g.fillRect(-12, 2, 16, 2.4); g.restore(); }
      // the ribbed hem
      const h2 = hs.map((q, i) => { const a = hs[Math.max(0, i - 1)], b = hs[Math.min(hs.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + (b[1] - a[1]) / l * 28, q[1] - (b[0] - a[0]) / l * 28]; });
      g.fillStyle = C.jacketDeep; g.beginPath(); [...hs, ...h2.slice().reverse()].forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); hs.forEach((q, i) => { if (i % 2 === 0) cut([q, h2[i]], 1.8, 0.6); }); line(g, h2.filter((q, i) => i % 5 === 0 || i === h2.length - 1), 2.2, C.ink, 1);
      const zip = [...zs, ...fs.slice(1)]; line(g, zip.filter((q, i) => i % 3 === 0 || i === zip.length - 1).map(([a, b]) => [a + 5, b + 5]), 11, C.jacketInk, 1); for (const [a, b] of zip) dot(g, a + 5, b + 5, 2.1, C.zip, 2.1);
    });
    g.restore();
    // the sleeve over it, the seam at the shoulder, the creases in the crook of his arm
    const AP = arm(g, SL, [118, 118, 112, 100, 92, 81, 70], C.jacket, C.jacketRim, C, 1.4);
    within(g, AP, () => { fill(g, [...SL.map(([a, b], i) => [a, b + [30, 26, 20, 16, 13, 12, 11][i]]), [wx, wy + 90], [ex, ey + 100], [SL[2][0], SL[2][1] + 120], [x - 60, D]], C.jacketDeep); });
    line(g, [[SL[1][0] + 6, SL[1][1] - 60], [SL[1][0] - 22, SL[1][1] - 20], [SL[1][0] - 8, SL[1][1] + 46]], 2.6, C.jacketInk, 0.06);
    for (const q of [[ex + 26, ey + 40, ex + 20, ey + 2], [ex + 4, ey + 42, ex - 4, ey - 4], [ex - 18, ey + 40, ex - 32, ey + 4], [ex + 8, ey - 42, ex + 2, ey - 20], [ex - 16, ey - 42, ex - 18, ey - 18], [lerp(SL[3][0], ex, 0.2), SL[3][1] - 48, lerp(SL[3][0], ex, 0.2) - 4, SL[3][1] - 22], [lerp(ex, wx, 0.55), lerp(ey, wy, 0.55) - 36, lerp(ex, wx, 0.55) - 6, lerp(ey, wy, 0.55) - 14]]) crease(...q);
    { const a = Math.atan2(wy - ey, wx - ex) + Math.PI; BOY.grip(g, wx - 8, wy + 1, a, C, 1.08); g.save(); g.translate(wx, wy); g.rotate(a); const Q = path([[26, -38, 1], [-8, -33, 1], [-8, 31, 1], [26, 36, 1]]); lit(g, Q, C.jacketRim, C.skinRim, C, 0.6); for (let i = 1; i < 8; i++) cut([[24, -36 + i * 9.2], [-7, -32 + i * 7.9]], 2, 0.7); g.restore(); }
    op('destination-out');
    // the pale shirt, where the jacket's open
    const bw = lerp(0.30, 1, S.bare ?? 1), T = path([[x - 108, D + 4, 1], [x - 104, D - 58], [x - 78, D - 98], [x - 18, D - 104], [x + 50, D - 92], [x + 84, D - 40], [x + 88, D + 4, 1]].map(([u, v, c]) => [x - 8 + (u - x + 8) * bw, v, c])); lit(g, T, C.shirt, C.shirtRim, C, 0.9); within(g, T, () => { fill(g, [[x - 60, D - 110], [x - 40, D - 60], [x - 50, D + 10], [x + 110, D + 10], [x + 110, D - 110]], C.shirtDeep); });
    neck(g, x, D, bob, C); const K2 = cloth(g, [[x + 100, D - 148], [x + 86, D - 154], [x + 44, D - 112], [x + 30, D - 70], [x + 52, D - 50], [x + 80, D - 86]], C, 0.5); within(g, K2, () => fill(g, [[x + 110, D - 160], [x + 60, D - 104], [x + 30, D - 40], [x + 120, D - 40]], C.jacketDeep));
    op('source-over'); if (dog) dog();
    const V = S.left || [0, 0]; BOY.handRest(g, x - 40 + V[0], D - 18 + V[1], C, { a: 0 }); op('destination-out'); over(g, x + 26, D, V[0], V[1], C);
    BOY.head(g, x - 6 + (o.dx || 0), D - 100 + (o.dy || 0), { s: 0.92, ...o, wetHair: true }, C);
    if (mask) g.restore();
  };
})();
