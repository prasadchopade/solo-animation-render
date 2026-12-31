// The dog: white, old, rough-coated, a bite out of one ear and the other one folded. Three flat tones like the boy: the moon on his edges, pale blue
// shade, and deep shade where he turns away. The tones meet along ragged fur, never softly. Drawn to the boy's left, so his light comes from the right.
// Every furry shape is carved once and then only moved.
(() => {
  const { fill, line, dot, inside, lerp, furry, hairs, path, union, poly, limbPoly } = CUT;
  const DOG = (window.DOG = {});
  const D2R = Math.PI / 180, PIT = '#04081a', once = (fn) => { let v; return () => (v = v || fn()); };
  const within = (g, P, fn) => { g.save(); g.clip(P); fn(); g.restore(); };
  const lit = (g, P, base, C, k = 1, w = 1.7) => CUT.rimmed(g, P, base, C.dogRim, [-C.lit[0] * k, C.lit[1] * k], C.ink, w);
  const paint = (g, P, col) => { g.fillStyle = col; g.fill(P); };

  // ------------------------------------------------------------------ the eye: small, dark, set deep under the brow. o.open, o.gx, o.gy, o.side
  DOG.eye = (g, x, y, w, o, C) => {
    const s = o.side, open = Math.max(0, o.open), t = w * 0.05 * s, h = w * 0.34 * open, lo = w * 0.31 * open, L = [[-w * 0.5, t], [-w * 0.30, -h * 0.72], [0, -h], [w * 0.30, -h * 0.76], [w * 0.5, -t], [w * 0.26, lo * 0.86], [0, lo], [-w * 0.26, lo * 0.86]];
    g.save(); g.translate(x, y);
    if (open > 0.1) {
      g.save(); g.scale(1.2, 1.3); fill(g, L, C.ink); g.restore(); line(g, [[s * -w * 0.48, w * 0.12], [s * -w * 0.70, w * 0.34]], 4, C.ink, [0.9, 0.05]); fill(g, L, C.dogEye);
      inside(g, L, () => { const ix = o.gx * w * 0.5, iy = (o.gy || 0) * w * 0.5; dot(g, ix, iy, w * 0.47, C.dogIris); dot(g, ix, iy, w * 0.32, PIT); fill(g, [[-w, -h - 6], [w, -h - 6], [w * 0.6, -h * 0.42], [0, -h * 0.56], [-w * 0.6, -h * 0.42]], C.ink); dot(g, ix - w * 0.13, iy - w * 0.06, w * 0.10, C.glint); });
      line(g, [[-w * 0.56, lo + 3], [0, lo + 7], [w * 0.52, lo + 3]], 2, C.dogLine, 0.05);                       // the loose lower lid of an old dog
    } else line(g, [[-w * 0.6, -1], [-w * 0.1, w * 0.14], [w * 0.4, w * 0.09], [w * 0.6, -2]], w * 0.13, C.ink, 0.2);
    g.restore();
  };

  // ------------------------------------------------------------------ the head, three-quarters to the right, towards the boy: the chin's underside at (0, 0)
  const SKULL = [[-58, -194], [-20, -208], [28, -208], [64, -197], [86, -174], [95, -142], [92, -112], [87, -84], [84, -56], [74, -30], [54, -10], [26, -2], [-4, -4], [-30, -16], [-50, -38], [-68, -64], [-84, -94], [-92, -126], [-90, -156], [-78, -178]];
  const HEAD = once(() => furry(SKULL, [{ from: 0.0, to: 0.20, step: 6, len: [6, 17], w: 7, flow: (x) => [x * 0.006, -1], pull: 0.5, even: 1 }, { from: 0.22, to: 0.50, step: 5.5, len: [9, 30], w: 8, flow: [0.5, 0.95], pull: 0.76, even: 1 }, { from: 0.50, to: 0.67, step: 5.5, len: [8, 24], w: 7, flow: [-0.05, 1], pull: 0.8, even: 1 }, { from: 0.67, to: 0.98, step: 5.5, len: [10, 36], w: 9, flow: [-0.62, 0.9], pull: 0.76, even: 1 }], 211));
  const T = once(() => ({
    side: furry([[-140, -230], [-66, -212], [-60, -168], [-74, -130], [-64, -96], [-46, -62], [-30, -38], [-12, -18], [0, 20], [-140, 30]], [{ from: 0.14, to: 0.52, step: 6, len: [8, 24], w: 8, flow: [0.35, 0.95], pull: 0.8, even: 1 }], 213),
    brow: [furry([[-50, -162], [-36, -169], [-14, -169], [2, -162], [-14, -160], [-34, -158]], [{ from: 0.50, to: 0.98, step: 4, len: [5, 13], w: 5, flow: [-0.7, 0.6], pull: 0.85, even: 1 }], 215), furry([[38, -164], [54, -171], [76, -170], [90, -161], [76, -159], [54, -160]], [{ from: 0.50, to: 0.98, step: 4, len: [5, 13], w: 5, flow: [0.75, 0.6], pull: 0.85, even: 1 }], 216)],
    muz: furry([[2, -142], [34, -144], [54, -112], [68, -84], [66, -62], [22, -62], [14, -88], [8, -114]], [{ from: 0.60, to: 0.98, step: 6, len: [6, 16], w: 7, flow: [-0.6, 0.8], pull: 0.8, even: 1 }], 217),
    beard: furry([[-40, -44], [-20, -28], [10, -20], [44, -24], [78, -34], [76, -8], [40, 4], [0, 6], [-36, -12]], [{ from: 0.50, to: 0.98, step: 5, len: [8, 20], w: 7, flow: [0, 1], pull: 0.8, even: 1 }], 218),
    dark: hairs([[-88, -160], [-62, -196], [-54, -150], [-66, -110], [-40, -60], [-60, -52], [-86, -100]], 54, () => [-0.5, 1], [12, 30], 3, 219), mid: hairs([[-40, -204], [60, -204], [84, -170], [92, -110], [80, -60], [70, -100], [40, -178], [-30, -182]], 60, (x) => [(x - 10) * 0.012, x > 50 ? 1 : -0.8], [10, 26], 2.6, 220),
    pale: hairs([[-60, -190], [-20, -200], [-10, -180], [-44, -150], [-60, -120], [-70, -150]], 22, () => [-0.35, 1], [10, 24], 2.4, 221),
  }));
  // the torn ear stands: a bite out of its outer edge
  const EAR_UP = [[-82, -154], [-99, -194], [-107, -214, 1], [-86, -222, 1], [-93, -230, 1], [-112, -236, 1], [-117, -266], [-108, -298, 1], [-80, -264], [-52, -226], [-28, -198], [-52, -176]];
  const EARUP = once(() => furry(EAR_UP, [{ from: 0.0, to: 0.12, step: 6, len: [4, 11], w: 6, flow: [-0.8, 0.1], pull: 0.5, even: 1 }, { from: 0.30, to: 0.44, step: 6, len: [4, 12], w: 6, flow: [-0.6, -0.6], pull: 0.5, even: 1 }, { from: 0.48, to: 0.84, step: 6, len: [4, 12], w: 6, flow: [0.7, -0.3], pull: 0.5, even: 1 }], 231)), EARIN = once(() => hairs([[-72, -168], [-88, -206], [-92, -244], [-70, -222], [-46, -200], [-54, -182]], 24, () => [-0.35, -1], [22, 48], 4, 233));
  const EAR_FOLD = [[38, -202], [58, -236], [92, -247], [123, -225], [141, -185], [148, -144, 1], [127, -160], [102, -178], [66, -192]];
  const EARFOLD = once(() => furry(EAR_FOLD, [{ from: 0.03, to: 0.46, step: 6, len: [4, 13], w: 6, flow: [0.7, -0.2], pull: 0.5, even: 1 }, { from: 0.50, to: 0.97, step: 6, len: [7, 22], w: 7, flow: [0.35, 1], pull: 0.7, even: 1 }], 241)), FOLDIN = once(() => furry([[70, -196], [100, -196], [128, -180], [160, -140], [130, -120], [90, -150]], [{ from: 0.0, to: 0.36, step: 6, len: [6, 14], w: 7, flow: [0.3, -1], pull: 0.6, even: 1 }], 243));

  /** o: { roll, s, yaw, eyes, brow (0 at rest, 1 asking), ear (0 at rest, 1 up and forward), flick, flick2, dx, dy } */
  DOG.head = (g, x, y, o, C) => {
    const e = o.eyes, b = o.brow || 0, ear = o.ear || 0, t = T();
    g.save(); g.translate(x, y); g.rotate((o.roll || 0) * D2R); g.scale(o.s || 1, o.s || 1);
    g.save(); g.translate(-60, -180); g.rotate((ear * 8 + (o.flick || 0)) * D2R); g.translate(60, 180); lit(g, EARUP(), C.dog, C); within(g, EARUP(), () => { fill(g, [[-70, -164], [-88, -204], [-80, -224], [-104, -240], [-106, -280], [-80, -252], [-48, -206], [-50, -180]], C.dogDeep); }); paint(g, EARIN(), C.dogMid); g.restore();
    fill(g, [[46, -196, 1], [68, -230], [102, -232], [122, -196], [108, -146, 1]], C.dogDeep);
    lit(g, HEAD(), C.dog, C, 1.15);
    within(g, HEAD(), () => {
      paint(g, t.side, C.dogMid); paint(g, t.dark, C.dogDeep); paint(g, t.mid, C.dogMid); paint(g, t.pale, C.dogPale);
      // the hollows of the eyes, the side of the long muzzle, its lit bridge, the lip's shadow
      fill(g, [[-54, -160], [-26, -166], [0, -158], [8, -138], [-4, -120], [-22, -108], [-44, -112], [-58, -134]], C.dogDeep); fill(g, [[34, -160], [58, -168], [86, -160], [96, -140], [84, -120], [66, -112], [48, -122], [36, -140]], C.dogDeep);
      fill(g, [[-2, -138], [-24, -108], [-42, -78], [-48, -50], [-34, -30], [0, -20], [26, -30], [16, -56], [10, -92]], C.dogMid);
      paint(g, t.muz, C.dogPale); fill(g, [[-46, -52], [-34, -36], [-6, -24], [26, -26], [46, -34], [66, -26], [82, -36], [80, -14], [40, 8], [-20, 2], [-48, -28]], C.dogDeep); paint(g, t.beard, C.dogMid);
      line(g, [[10, -184], [15, -168], [14, -150]], 4, C.dogMid, 0.05); line(g, [[26, -184], [25, -168], [28, -152]], 3.4, C.dogMid, 0.05);
      for (const q of [[[-4, -118], [-22, -92], [-30, -66]], [[4, -96], [-8, -72], [-10, -52]]]) line(g, q, 2.4, C.dogDeep, 0.04);
    });
    DOG.eye(g, -24, -137, 34, { ...e, side: -1 }, C); DOG.eye(g, 62, -140, 33, { ...e, side: 1 }, C);
    // the brows hang over them; when he asks, their inner ends climb
    [[t.brow[0], -6, 1], [t.brow[1], 34, -1]].forEach(([P, px, s]) => { g.save(); g.translate(px, -160); g.rotate(s * -(4 + 15 * b) * D2R); g.translate(-px, 155 - 4 * b); paint(g, P, C.dog); g.restore(); });
    // the mouth, the nose
    line(g, [[47, -40], [46, -30]], 3.4, C.ink, 0.6); line(g, [[46, -31], [30, -21], [6, -15], [-22, -15], [-44, -23], [-56, -33]], 3.4, C.ink, [0.8, 0.03]); line(g, [[46, -31], [59, -21], [77, -24]], 3.4, C.ink, [0.8, 0.05]);
    const N = [[21, -68], [31, -79], [48, -81], [65, -77], [74, -65], [70, -51], [56, -41], [45, -40], [28, -48]]; fill(g, N, C.ink); inside(g, N, () => { fill(g, [[26, -76], [48, -86], [72, -76], [62, -71], [46, -73], [32, -68]], C.noseShine); for (const k of [-1, 1]) line(g, [[47 + k * 7, -56], [47 + k * 16, -61], [47 + k * 20, -54], [47 + k * 15, -47]], 4.6, PIT, 0.3); line(g, [[47, -64], [47, -43]], 2, PIT, 0.4); });
    for (const [p, q] of [[4, -50], [-8, -42], [6, -38], [-18, -50], [-6, -58]]) dot(g, p, q, 1.8, C.dogLine);
    g.save(); g.translate(72, -200); g.rotate(-(ear * 10 + (o.flick2 || 0)) * D2R); g.translate(-72, 200); lit(g, EARFOLD(), C.dog, C); within(g, EARFOLD(), () => paint(g, FOLDIN(), C.dogMid)); g.restore();
    g.restore();
  };

  // ------------------------------------------------------------------ the tail, the coat, the legs
  const TAIL_S = [[40, 34], [4, 22], [-30, -6], [-58, -50], [-70, -102], [-62, -152], [-34, -186], [2, -196], [28, -182], [6, -168], [-14, -142], [-18, -104], [-6, -66], [18, -36], [50, -6]];
  const TAILF = once(() => furry(TAIL_S, [{ from: 0.06, to: 0.50, step: 6, len: [10, 28], w: 9, flow: (x, y) => [-0.5 + (y + 100) * -0.006, -0.9], pull: 0.6, even: 1 }, { from: 0.50, to: 0.94, step: 6, len: [16, 46], w: 10, flow: (x, y) => [0.8, 0.2 - y * 0.001], pull: 0.72, even: 1 }], 251)), TAILD = once(() => furry([[-120, 40], [-120, -220], [-52, -190], [-46, -130], [-30, -70], [10, -10], [30, 50]], [{ from: 0.44, to: 0.82, step: 7, len: [10, 28], w: 9, flow: [0.5, -0.9], pull: 0.8, even: 1 }], 253));
  DOG.tail = (g, x, y, a, C) => { g.save(); g.translate(x, y); g.rotate(a * D2R); lit(g, TAILF(), C.dog, C); within(g, TAILF(), () => paint(g, TAILD(), C.dogMid)); line(g, [[20, 6], [-14, -44], [-32, -104], [-24, -152]], 2.4, C.dogDeep, 0.03); g.restore(); };
  const BODY = [[-206, 4], [-222, -48], [-210, -118], [-164, -172], [-104, -196], [-54, -222], [16, -234], [84, -216], [132, -176], [156, -112], [160, -44], [150, 5], [60, 8], [-60, 8]];
  const BODYT = [{ from: 0.02, to: 0.34, step: 6.5, len: [10, 32], w: 9, flow: [-0.75, 0.35], pull: 0.62, even: 1 }, { from: 0.34, to: 0.62, step: 6.5, len: [10, 34], w: 9, flow: [0.75, 0.6], pull: 0.66, even: 1 }, { from: 0.62, to: 0.705, step: 6, len: [8, 26], w: 9, flow: [0.45, 1], pull: 0.6, even: 1 }, { from: 0.72, to: 0.97, step: 15, len: [5, 15], w: 9, flow: [0.1, 1], pull: 0.7, even: 1 }];
  const BODYP = once(() => CUT.fur(BODY, BODYT, 261)), BODYF = once(() => CUT.join(BODYP()));
  const BT = once(() => ({
    mid: furry([[-260, 40], [-260, -200], [-150, -200], [-120, -150], [-96, -110], [-40, -160], [60, -160], [112, -120], [120, 40]], [{ from: 0.36, to: 0.90, step: 8, len: [14, 36], w: 11, flow: [0.1, -1], pull: 0.7, even: 1 }], 263),
    deep: furry([[-118, 30], [-126, -60], [-96, -120], [-50, -130], [60, -130], [108, -96], [122, 30]], [{ from: 0.10, to: 0.72, step: 8, len: [12, 32], w: 10, flow: [0, -1], pull: 0.7, even: 1 }], 264),
    lines: hairs([[-206, -20], [-196, -110], [-140, -170], [-60, -200], [-40, -170], [-110, -130], [-130, -40]], 90, () => [-0.72, 0.8], [18, 42], 3, 265), lines2: hairs([[60, -196], [116, -166], [146, -100], [148, -20], [122, -20], [110, -110]], 44, () => [0.6, 0.85], [16, 36], 3, 266), pale: hairs([[-190, -100], [-150, -160], [-60, -206], [40, -216], [100, -190], [20, -190], [-80, -180], [-150, -130]], 40, (x) => [x < 0 ? -0.8 : 0.8, 0.6], [16, 34], 2.8, 267),
  }));
  // his neck, from the chest to the back of his head, carried by the head; and the ruff under his chin
  const NECK0 = [40, -170], NECKP = once(() => { const Q = limbPoly([[26, -132], [33, -148], NECK0], [190, 176, 156], false); return CUT.fur(Q, [{ from: 0, to: 1, step: 7, len: [9, 26], w: 9, flow: [0.1, 1], pull: 0.6, even: 1 }], 295, Q.along); });
  const RUFF = once(() => ({
    low: furry([[-96, -66], [-40, -88], [40, -90], [102, -68], [108, -38], [62, -26], [4, -20], [-60, -28], [-100, -42]], [{ from: 0.44, to: 1.10, step: 7, len: [14, 36], w: 10, flow: [0, 1], pull: 0.8, even: 1 }], 268), top: furry([[-78, -128], [-40, -150], [40, -150], [100, -126], [108, -94], [60, -72], [0, -66], [-54, -76], [-82, -100]], [{ from: 0.44, to: 1.16, step: 6, len: [14, 40], w: 10, flow: (x) => [x < -46 ? -1 : 0, x < -46 ? 0.7 : 1], pull: 0.8, even: 1 }], 269),
    dark: hairs([[-86, -120], [86, -120], [92, -62], [0, -46], [-86, -66]], 34, (x) => [x * 0.004, 1], [16, 34], 3, 270), pale: hairs([[10, -130], [92, -120], [92, -80], [40, -70]], 14, () => [0.3, 1], [16, 30], 2.8, 273), side: hairs([[-124, -120], [-60, -130], [-30, -20], [-110, -16]], 26, () => [0.25, 1], [18, 40], 3.2, 274),
  }));
  const LEG = once(() => [furry([[-150, -96], [-164, -52], [-140, -14], [-104, 8], [-66, 8], [-62, -24], [-92, -40], [-104, -84]], [{ from: 0.02, to: 0.52, step: 6.5, len: [6, 20], w: 8, flow: [-0.7, 0.6], pull: 0.65, even: 1 }], 271), furry([[116, -92], [106, -44], [78, -26], [74, 8], [116, 8], [150, -14], [164, -54], [150, -96]], [{ from: 0.40, to: 0.86, step: 6.5, len: [6, 20], w: 8, flow: [0.7, 0.6], pull: 0.65, even: 1 }], 272)]);
  const PAW = [[-35, 6], [-38, -12], [-29, -31], [-8, -40], [13, -39], [31, -28], [38, -11], [34, 6], [25, 14], [12, 11], [0, 17], [-12, 11], [-25, 14]], PAWF = once(() => furry(PAW, [{ from: 0.10, to: 0.52, step: 6, len: [4, 12], w: 6, flow: [0, 1], pull: 0.6, even: 1 }], 281));
  DOG.paw = (g, x, y, C, o = {}) => {
    const k = o.k || 1; g.save(); g.translate(x, y); g.rotate((o.a || 0) * D2R); g.scale(k, k); lit(g, PAWF(), C.dog, C, 0.9, 1.6);
    within(g, PAWF(), () => fill(g, [[-60, -20], [-30, -6], [-12, 2], [12, 2], [30, -4], [60, -8], [60, 40], [-60, 40]], C.dogMid));
    for (const [cx, top] of [[-12, -13], [12, -14]]) line(g, [[cx + 1, top], [cx - 1, 0], [cx, 12]], 3, C.ink, [0.05, 0.6]); for (const cx of [-25, 0, 24]) line(g, [[cx - 1, 9 + (cx ? 0 : 3)], [cx, 17 + (cx ? 0 : 3)]], 4, C.ink, 0.5); g.restore();
  };

  /**
   * the whole dog, lying, facing us over the deck's end. o.arm: { x, y } his right-hand paw is up, on that spot. o.rise 0–1: how much of him has come up
   * from behind the boards (1: all of him)
   */
  DOG.lying = (g, o, C, deck = 842) => {
    const x = o.x ?? 292, bob = o.breath || 0, D = deck, rise = o.rise ?? 1, t = BT();
    g.save(); if (rise < 1) { g.beginPath(); g.rect(-200, -400, 1600, 400 + D + 1); g.clip(); g.translate(0, (1 - rise) * 330); }
    if (!o.noTail) DOG.tail(g, x - 168, D - 40, (o.tail || 0), C);
    // when his head goes anywhere, his neck goes with it: one silhouette with the body
    const hx = o.dx || 0, hy = o.dy || 0, far = Math.abs(hx) > 12 || hy < -14, bx = 8 + hx, by = -146 + hy, nk = far ? CUT.bent(NECKP(), bx - NECK0[0], by - NECK0[1]) : null, R = RUFF();
    g.save(); g.translate(x, D); g.scale(1, 1 + bob * 0.004); lit(g, nk ? CUT.join([...BODYP(), ...nk]) : BODYF(), C.dog, C, 1.2);
    within(g, BODYF(), () => { paint(g, t.mid, C.dogMid); paint(g, t.lines, C.dogDeep); paint(g, t.lines2, C.dogDeep); paint(g, t.pale, C.dogPale); paint(g, t.deep, C.dogDeep); paint(g, R.side, C.dogMid); line(g, [[-128, -150], [-112, -100], [-122, -48], [-146, -8]], 3, C.dogLine, 0.04); });
    if (nk) { const N = CUT.join(nk); CUT.rimmed(g, N, C.dog, C.dogRim, [-C.lit[0], C.lit[1]]); within(g, N, () => { fill(g, [[bx - 160, by - 40], [bx - 60, by + 20], [bx + 10, by + 90], [bx + 110, by + 70], [bx + 160, by + 220], [bx - 220, by + 220]], C.dogMid); fill(g, [[bx - 60, by + 90], [bx + 20, by + 120], [bx + 90, by + 96], [bx + 120, by + 230], [bx - 120, by + 230]], C.dogDeep); }); }
    if (far) { g.save(); g.translate(hx * 0.45, Math.min(0, hy) * 0.4); paint(g, R.low, C.dogMid); paint(g, R.top, PRINT.mixHex(C.dog, C.dogMid, 0.42)); paint(g, R.dark, C.dogMid); paint(g, R.pale, C.dogPale); g.restore(); }
    LEG().forEach((P, i) => { if (i === 1 && o.arm) return; CUT.rimmed(g, P, C.dog, i ? C.dogRim : C.dogPale, [-C.lit[0] * 0.6, C.lit[1] * 0.6]); within(g, P, () => fill(g, i ? [[60, -40], [100, -20], [124, -30], [140, -100], [100, -120], [60, -60]] : [[-190, -110], [-150, -70], [-138, -24], [-100, 0], [-60, 2], [-60, 30], [-200, 30]], C.dogMid)); line(g, i ? [[104, -84], [94, -44], [72, -18]] : [[-98, -80], [-88, -42], [-64, -20]], 3.4, C.dogLine, [0.04, 0.5]); });
    g.restore();
    if (o.arm) DOG.arm(g, o, C, D); else DOG.paw(g, x + 96, D - 5, C);
    DOG.head(g, x + 2 + (o.dx || 0), D - 24 - bob * 0.5 + (o.dy || 0), o, C);
    DOG.paw(g, x - 84, D - 4, C, { k: 1.03 });
    g.restore();
  };
  /** the leg he reaches with: shoulder, elbow on the boards, forearm, wrist. The paw drops over the end of it */
  const ARM0 = [318, -72], ARMP = once(() => { const Q = limbPoly([[98, -122], [144, -44], [214, -80], [282, -110], ARM0], [92, 82, 59, 45, 42], true); return CUT.fur(Q, [{ from: 0.60, to: 0.80, step: 6, len: [6, 18], w: 8, flow: [-0.35, 1], pull: 0.75, even: 1 }, { from: 0.80, to: 0.93, step: 5, len: [12, 34], w: 9, flow: [-0.6, 0.8], pull: 0.75, even: 1 }, { from: 0.10, to: 0.40, step: 7, len: [4, 12], w: 7, flow: [-0.9, -0.3], pull: 0.6, even: 1 }], 291, Q.along); });
  const SHLD = once(() => furry([[56, -160], [112, -158], [150, -128], [144, -96], [112, -82], [66, -96]], [{ from: 0.20, to: 0.92, step: 5.5, len: [14, 38], w: 9, flow: [0.35, 1], pull: 0.8, even: 1 }], 292)), ARMH = once(() => hairs([[110, -110], [150, -96], [178, -70], [160, -20], [122, -30]], 26, () => [0.35, 1], [14, 30], 2.8, 293));
  DOG.arm = (g, o, C, deck) => {
    const x = o.x ?? 292, A = o.arm, ex = A.x - 8 - x, ey = A.y - 6 - deck, P = CUT.bend(ARMP(), ex - ARM0[0], ey - ARM0[1]);
    g.save(); g.translate(x, deck); lit(g, P, C.dog, C, 1.1); within(g, P, () => { fill(g, [[60, -150], [104, -76], [130, -34], [lerp(170, ex, 0.3), lerp(-48, ey - 38, 0.4) + 6], [lerp(170, ex, 0.75), ey - 30], [ex + 40, ey + 8], [ex + 40, ey + 80], [40, 60]], C.dogMid); paint(g, ARMH(), C.dogDeep); }); paint(g, SHLD(), C.dog); g.restore();
  };
  /** his paw, laid on the boy's sleeve: drawn after the boy, so it lies on top */
  DOG.pawOn = (g, o, C, deck = 842) => {
    const x = o.x ?? 292, A = o.arm; if (!A) return;
    g.save(); g.beginPath(); g.rect(x + 200, 0, 900, 1000); g.clip(); DOG.arm(g, o, C, deck); g.restore(); DOG.paw(g, A.x + 8, A.y + 4, C, { k: 0.98, a: -26 });
  };

  // ------------------------------------------------------------------ from the side, facing left, for the last shot: the head's middle at (0, 0)
  // the same head: broad skull, blunt rough muzzle, the dark round his eyes, the pale stripe, the beard
  const SIDE = [[-160, 4], [-157, -14], [-144, -28], [-112, -38], [-82, -49], [-64, -68], [-50, -98], [-20, -124], [22, -134], [68, -127], [104, -100], [124, -62], [130, -12], [118, 44], [92, 86], [50, 110], [0, 116], [-46, 110], [-88, 102], [-120, 94], [-142, 78], [-152, 56], [-158, 32]];
  const SIDEF = once(() => furry(SIDE, [{ from: 0.05, to: 0.14, step: 7, len: [4, 11], w: 6, flow: [0.9, -0.3], pull: 0.7, even: 1 }, { from: 0.145, to: 0.44, step: 5, len: [10, 30], w: 8, flow: [0.8, -0.5], pull: 0.55, even: 1 }, { from: 0.44, to: 0.66, step: 5, len: [22, 60], w: 11, flow: [0.7, 0.8], pull: 0.74, even: 1 }, { from: 0.66, to: 0.94, step: 4.6, len: [18, 50], w: 9, flow: [0.2, 1], pull: 0.8, even: 1 }], 311));
  // a second layer of coat on his cheek, and the ruff behind it
  const ST = once(() => ({
    mid: furry([[-200, 136], [-186, 40], [-122, 34], [-74, 20], [-34, 40], [4, 12], [22, -56], [52, -146], [200, -146], [200, 170]], [{ from: 0.10, to: 0.56, step: 5, len: [12, 34], w: 9, flow: [-0.4, -0.9], pull: 0.7, even: 1 }], 313), deep: hairs([[0, -40], [80, -84], [118, -20], [92, 64], [30, 98], [-40, 90], [-20, 20]], 90, () => [0.8, 0.6], [18, 44], 3.4, 314), pale: hairs([[-30, -100], [30, -128], [92, -104], [60, -66], [0, -66]], 44, () => [0.95, -0.15], [14, 32], 2.8, 315), beard: hairs([[-138, 62], [-60, 78], [20, 74], [40, 104], [-60, 106], [-128, 90]], 60, () => [0.25, 1], [16, 38], 3.2, 312),
    cheek: furry([[-26, -10], [22, -34], [60, -10], [58, 44], [20, 74], [-24, 62], [-44, 26]], [{ from: 0.10, to: 0.66, step: 5, len: [16, 42], w: 9, flow: [0.72, 0.72], pull: 0.8, even: 1 }], 330), cheekH: hairs([[-20, -6], [40, -20], [54, 30], [10, 62], [-30, 36]], 34, () => [0.75, 0.7], [14, 30], 2.8, 331),
    stripe: furry([[-154, -11], [-136, -23], [-96, -38], [-68, -58], [-52, -90], [-30, -114], [-2, -122], [-26, -88], [-46, -58], [-70, -34], [-112, -16], [-148, 0]], [{ from: 0.52, to: 0.94, step: 5.5, len: [6, 17], w: 7, flow: [0.4, 1], pull: 0.7, even: 1 }], 320),
    patch: furry([[-78, -56], [-54, -84], [-14, -82], [14, -52], [4, -14], [-32, -2], [-66, -20]], [{ from: 0.30, to: 0.96, step: 5, len: [6, 18], w: 7, flow: [0.5, 0.8], pull: 0.7, even: 1 }], 332),
    brow: furry([[-68, -68], [-50, -88], [-20, -88], [-2, -72], [-22, -64], [-48, -60]], [{ from: 0.46, to: 0.98, step: 3.8, len: [9, 22], w: 5.5, flow: [-0.7, 0.75], pull: 0.8, even: 1 }], 316),
    farEar: furry([[2, -116], [-8, -168], [-18, -194, 1], [8, -202, 1], [0, -213, 1], [-15, -219, 1], [-2, -276, 1], [48, -216], [80, -126]], [{ from: 0.0, to: 0.14, step: 6, len: [4, 13], w: 7, flow: [-0.8, 0.1], pull: 0.5, even: 1 }, { from: 0.56, to: 0.92, step: 6, len: [5, 15], w: 7, flow: [0.6, -0.5], pull: 0.5, even: 1 }], 317), farIn: hairs([[10, -136], [0, -190], [12, -246], [40, -206], [58, -142]], 22, () => [-0.25, -1], [24, 50], 4.2, 322),
    nearEar: furry([[26, -116], [40, -158], [84, -178], [132, -158], [152, -112], [146, -54], [120, 14, 1], [94, -34], [60, -84]], [{ from: 0.02, to: 0.36, step: 5.5, len: [5, 15], w: 7, flow: [0.5, -0.6], pull: 0.5, even: 1 }, { from: 0.38, to: 0.97, step: 5.5, len: [10, 32], w: 8, flow: [0.25, 1], pull: 0.72, even: 1 }], 318), nearIn: furry([[102, -182], [190, -170], [190, 30], [104, 30], [112, -62]], [{ from: 0.60, to: 0.98, step: 5.5, len: [10, 24], w: 8, flow: [-0.5, 0.9], pull: 0.7, even: 1 }], 319),
  }));
  // his body, lying along the boards: (0, 0) is their top edge, straight above the place where the noses meet. It never moves; the neck is carried by the head
  const BULK = [[122, 6], [106, -50], [110, -130], [142, -212], [200, -274], [268, -310], [346, -320], [440, -302], [530, -284], [640, -290], [720, -302, 1], [720, 6, 1], [560, 6], [400, 7], [240, 6]];
  const BULKP = once(() => CUT.fur(BULK.map((q) => q), [{ from: 0.0, to: 0.12, step: 6.5, len: [14, 38], w: 10, flow: [-0.3, 1], pull: 0.72, even: 1 }, { from: 0.12, to: 0.49, step: 7, len: [12, 34], w: 10, flow: [0.92, -0.12], pull: 0.62, even: 1 }, { from: 0.66, to: 0.99, step: 8, len: [8, 26], w: 10, flow: [0.25, 1], pull: 0.72, even: 1 }], 321));
  const MANE0 = [72, -128], MANEP = once(() => { const Q = limbPoly([[300, -184], [206, -188], [128, -162], MANE0], [252, 240, 218, 192], true); return CUT.fur(Q, [{ from: 0.04, to: 0.46, step: 6.5, len: [16, 44], w: 10, flow: [0.25, 1], pull: 0.78, even: 1 }, { from: 0.54, to: 0.97, step: 6.5, len: [12, 34], w: 10, flow: [0.92, -0.25], pull: 0.62, even: 1 }], 327, Q.along); });
  const BKT = once(() => ({
    back: furry([[60, -350], [760, -350], [760, -176], [560, -164], [400, -178], [290, -200], [200, -222], [130, -236]], [{ from: 0.50, to: 0.98, step: 8, len: [18, 48], w: 12, flow: [0.75, 0.75], pull: 0.8, even: 1 }], 323), flank: furry([[330, -226], [392, -176], [414, -106], [400, -34], [420, 20], [760, 20], [760, -70], [600, -76], [496, -110], [440, -176]], [{ from: 0.0, to: 0.26, step: 7, len: [12, 34], w: 10, flow: [0.8, 0.6], pull: 0.75, even: 1 }, { from: 0.60, to: 0.99, step: 8, len: [14, 38], w: 11, flow: [0.6, -0.6], pull: 0.7, even: 1 }], 329),
    dark: hairs([[120, -220], [240, -300], [420, -304], [700, -290], [700, -180], [420, -190], [240, -200], [130, -150]], 130, () => [1, 0.32], [24, 58], 3.6, 324), mid: hairs([[160, -176], [290, -190], [390, -140], [370, -70], [220, -70], [130, -80]], 70, () => [0.75, 0.75], [20, 46], 3.2, 326), pale: hairs([[400, -140], [700, -140], [700, -70], [470, -100]], 36, () => [1, 0.3], [22, 48], 3, 325),
  }));
  // the foreleg, laid along the boards, elbow to wrist; its paw over their edge
  const FORE = once(() => { const Q = limbPoly([[404, -54], [330, -34], [244, -27], [176, -24]], [104, 74, 56, 50], false); return CUT.fur(Q, [{ from: 0.06, to: 0.34, step: 7, len: [8, 24], w: 9, flow: [0.5, 1], pull: 0.7, even: 1 }], 331, Q.along); }), ELBOW = once(() => furry([[346, -96], [400, -112], [470, -70], [470, 4], [404, 10], [366, -4], [340, -44]], [{ from: 0.62, to: 1.02, step: 5.5, len: [16, 40], w: 10, flow: [-0.9, 0.5], pull: 0.82, even: 1 }], 333));
  const TOES = [[206, -47], [176, -53], [146, -42], [126, -20], [122, 2], [132, 15], [150, 17], [162, 13], [176, 18], [192, 13], [210, 8]];
  const PAWLEG = once(() => CUT.join([...FORE(), CUT.sample(TOES, true, 3)]));
  /** (x, y): the tip of his nose; o.deck: the top of the boards. o.pitch: 90 is straight down; o.ears: 0 up, 1 laid back; o.eye: { open, gx, gy } */
  // the coat's shade, over his hindquarters
  const SHADE = once(() => furry([[760, -360], [388, -360], [372, -290], [344, -214], [352, -150], [330, -96], [352, -40], [340, 30], [760, 30]], [{ from: 0.24, to: 0.62, step: 8, len: [16, 44], w: 11, flow: [-0.9, 0.35], pull: 0.8, even: 1 }], 337));
  const SHADEH = once(() => hairs([[380, -300], [540, -290], [540, -40], [360, -40], [366, -200]], 70, () => [1, 0.28], [22, 56], 3.6, 338));
  // his tail for the close-up: a plume cut straight (root at x 0, tip at PL), laid along a bent spine, so its tip can trail behind. The long feathers hang on the y < 0 side
  const PL = 372, PLUME = once(() => CUT.fur([[-30, -24], [40, -36], [130, -56], [220, -66], [300, -54], [352, -26], [372, 2], [346, 18], [290, 30], [200, 36], [110, 32], [40, 26], [-30, 22]],
    [{ from: 0.02, to: 0.44, step: 6.5, len: [20, 54], w: 12, flow: [0.86, -0.62], pull: 0.72, even: 1 }, { from: 0.44, to: 0.56, step: 6, len: [22, 50], w: 11, flow: [1, 0.12], pull: 0.8, even: 1 }, { from: 0.56, to: 0.95, step: 7, len: [10, 26], w: 10, flow: [0.9, 0.42], pull: 0.7, even: 1 }], 341));
  const PLUMEIN = once(() => CUT.fur([[-40, 60], [-40, -4], [60, -10], [150, -20], [236, -22], [300, -6], [330, 22], [330, 60]], [{ from: 0.10, to: 0.62, step: 7.5, len: [14, 40], w: 11, flow: [0.86, -0.6], pull: 0.8, even: 1 }], 343));
  const HAIRS = [[20, -14, 92, -30], [90, -40, 158, -52], [70, 10, 150, 6], [170, -6, 246, -10], [190, -44, 262, -46], [250, 12, 316, 6], [140, 22, 206, 22], [262, -26, 326, -14]];
  /** (x, y): its root. a: the way it leaves the body, in degrees (-90 up, 180 along the boards towards his head); c: how much further round its tip points; f: 0–1 how flat it's pressed */
  DOG.plume = (g, x, y, a, c, f, C) => {
    const N = 48, K = 1.26, PLEN = PL * K, X = [[x, y]], A = []; for (let i = 0; i <= N; i++) { const u = i / N; A.push((a + c * u * u * (1.6 - 0.6 * u)) * D2R); if (i) { const q = (A[i] + A[i - 1]) / 2, d = PLEN / N; X.push([X[i - 1][0] + Math.cos(q) * d, X[i - 1][1] + Math.sin(q) * d]); } }
    const at = (px, py) => { px *= K; py *= K; const v = px / PLEN * N, i = Math.max(0, Math.min(N, Math.round(v))), d = (v - i) * PLEN / N, q = A[i], w = py * (1 - 0.16 * f); return [X[i][0] + Math.cos(q) * d - Math.sin(q) * w, X[i][1] + Math.sin(q) * d + Math.cos(q) * w]; };
    const lay = (L) => CUT.join(L.map((P) => P.map(([px, py]) => at(px, py)))), out = lay(PLUME());
    lit(g, out, C.dogPale, C, 1.5, 2.1); within(g, out, () => { paint(g, lay(PLUMEIN()), C.dog); for (const [x0, y0, x1, y1] of HAIRS) line(g, [at(x0, y0), at((x0 + x1) / 2, (y0 + y1) / 2 - 5), at(x1, y1)], 3, C.dogMid, 0.05); });
  };
  DOG.side = (g, x, y, o, C) => {
    const a = -(o.pitch ?? 72) * D2R, k = o.s || 1, c = Math.cos(a), s = Math.sin(a), tip = [-160 * c - 4 * s, -160 * s + 4 * c], cx = x - tip[0] * k, cy = y - tip[1] * k, back = o.ears || 0, e = o.eye || {}, t = ST(), bt = BKT(), L = C.lit, D = o.deck ?? 806;
    // the light, turned with his head
    const lit2 = (P, base, kk = 1, w = 1.7, turned = true) => { const lx = L[0] * kk, ly = L[1] * kk, r = turned ? -a : 0, ox = lx * Math.cos(r) - ly * Math.sin(r), oy = lx * Math.sin(r) + ly * Math.cos(r); CUT.rimmed(g, P, base, C.dogRim, [ox, oy], C.ink, w); };
    g.save(); g.translate(x, D);
    const nk = CUT.bent(MANEP(), cx - x - MANE0[0], cy - D - MANE0[1]), all = CUT.join([...BULKP(), ...nk]); lit2(all, C.dog, 1.3, 1.8, false);
    within(g, all, () => {
      paint(g, bt.back, C.dogMid); paint(g, bt.dark, C.dogDeep); paint(g, bt.flank, C.dogMid); paint(g, bt.mid, C.dogMid); paint(g, bt.pale, C.dogPale);
      paint(g, SHADE(), C.dogShade); paint(g, SHADEH(), C.dogDeep);
      const hx = cx - x, hy = cy - D; fill(g, [[hx + 10, hy + 40], [hx + 120, hy - 50], [hx + 158, hy + 30], [hx + 146, hy + 116], [hx + 90, hy + 200], [hx - 20, hy + 180]], C.dogDeep);                      // his head's shadow, on his own chest
    });
    // the foreleg and its paw are one shape; the elbow is lost in the coat
    g.save(); g.translate(168, 3); g.scale(1.26, 1.26); g.translate(-110, -3); fill(g, [[150, -44], [230, -66], [330, -92], [410, -132], [470, -120], [450, -40], [330, -30], [180, -30]], C.dogDeep); const F = PAWLEG(); lit2(F, C.dog, 1, 1.8, false); within(g, F, () => fill(g, [[110, -70], [210, -66], [330, -82], [440, -130], [440, -46], [330, -46], [236, -38], [176, -38], [148, -27], [134, -10], [116, -12]], C.dogMid)); within(g, F, () => fill(g, [[176, -160], [160, -96], [170, -44], [150, 24], [500, 24], [500, -160]], C.dogShade));
    paint(g, ELBOW(), C.dogShade);
    for (const q of [[[158, -40], [146, -18], [149, 12]], [[182, -44], [172, -18], [176, 13]]]) line(g, q, 3.2, C.ink, [0.05, 0.6]); for (const [u, v] of [[127, 9], [153, 15], [181, 16]]) line(g, [[u, v - 5], [u - 5, v + 5]], 5, C.ink, 0.5); g.restore();
    // his tail, curled round him on the boards, or up over his back. o.tail: { a, c, f }, see DOG.plume; its root is out of the picture
    if (o.tail) DOG.plume(g, 636, -150, o.tail.a, o.tail.c, o.tail.f || 0, C);
    g.restore();
    g.save(); g.translate(cx, cy); g.scale(k, k);
    g.rotate(a);
    g.save(); g.translate(40, -112); g.rotate(back * 0.62); g.translate(-40, 112); lit2(t.farEar, C.dogMid, 0.9); within(g, t.farEar, () => paint(g, t.farIn, C.dogDeep)); g.restore();
    lit2(SIDEF(), C.dog, 1.2);
    within(g, SIDEF(), () => {
      paint(g, t.mid, C.dogMid); paint(g, t.deep, C.dogDeep); paint(g, t.pale, C.dogPale); fill(g, [[-156, 42], [-138, 52], [-106, 64], [-76, 68], [-48, 64], [-36, 78], [-60, 124], [-164, 118]], C.dogDeep); paint(g, t.beard, C.dogMid);
      paint(g, t.cheek, C.dog); paint(g, t.cheekH, C.dogMid); paint(g, t.patch, C.dogDeep); paint(g, t.stripe, C.dogPale);
    });
    line(g, [[-154, 35], [-136, 48], [-104, 60], [-74, 64], [-50, 60], [-36, 46]], 4, C.ink, [0.8, 0.05]); for (const [p, q] of [[-114, 20], [-100, 36], [-122, 34], [-90, 18], [-86, 44]]) dot(g, p, q, 2.3, C.dogLine);
    const N = [[-165, 2], [-161, -19], [-144, -34], [-125, -30], [-116, -9], [-124, 14], [-141, 26], [-158, 20]]; fill(g, N, C.ink); inside(g, N, () => { fill(g, [[-164, -20], [-145, -38], [-120, -30], [-131, -24], [-149, -16]], C.noseShine); line(g, [[-149, 3], [-138, -7], [-127, 2], [-132, 12]], 6.5, PIT, 0.3); line(g, [[-163, -2], [-160, 15]], 2.8, C.noseShine, 0.2); });
    const ex = -34, ey = -42, op = e.open ?? 1;
    if (op > 0.1) { const E = [[ex - 23, ey + 3], [ex - 14, ey - 11 * op], [ex + 5, ey - 12 * op], [ex + 22, ey], [ex + 11, ey + 12], [ex - 10, ey + 13]]; g.save(); g.translate(ex, ey); g.scale(1.24, 1.34); g.translate(-ex, -ey); fill(g, E, C.ink); g.restore(); fill(g, E, C.dogEye); inside(g, E, () => { const ix = ex + (e.gx ?? -0.2) * 16, iy = ey + (e.gy ?? 0.1) * 14; dot(g, ix, iy, 18, C.dogIris); dot(g, ix, iy, 12.5, PIT); dot(g, ix - 4.5, iy - 5, 4, C.glint); }); line(g, [[ex - 24, ey + 6], [ex - 36, ey + 18]], 4.4, C.ink, [0.9, 0.05]); line(g, [[ex - 19, ey + 18], [ex, ey + 22], [ex + 19, ey + 17]], 2.2, C.dogLine, 0.05); } else line(g, [[ex - 28, ey + 4], [ex - 4, ey - 7], [ex + 26, ey + 2]], 6.5, C.ink, 0.25);
    paint(g, t.brow, C.dog);
    g.save(); g.translate(76, -106); g.rotate(back * 0.40); g.translate(-76, 106); lit2(t.nearEar, C.dog, 1); within(g, t.nearEar, () => paint(g, t.nearIn, C.dogMid)); g.restore();
    g.restore();
  };
})();
