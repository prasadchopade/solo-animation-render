// Reel 93 · the people, cut in lino. Every drawing is in millimetres, so 1 unit is 1 mm of a real person: heads have their
// origin between the eyes, bodies have it on the ground between the feet, and y runs down as on paper.
// Limbs are one tapering tube from shoulder to wrist (P.tube along P.bent), so no joint ever shows. Hands are whole poses,
// swapped, never morphed. Hair, moustaches and hats are drawn in the head's own frame.
(() => {
  const { TAU, clamp, lerp, mix2, sstep, hash, spl, blob, ell, rr, tube, bent, elbow, stroke, gouge, PAPER, INK } = P;
  const SK = {                                            // skin: the block, its shadow, its flush, its light
    a: { c: '#ffcda3', d: '#e8936a', f: '#ff8f7a', l: '#ffe6cb' },
    b: { c: '#eeb07c', d: '#c97a49', f: '#ec7a5c', l: '#ffd3a6' },
    c: { c: '#c98550', d: '#99562d', f: '#d9603f', l: '#e6ac78' },
    d: { c: '#985c38', d: '#6b3a23', f: '#b0583a', l: '#c18457' },
  };
  const HAIR = '#2c1638', HAIR2 = '#5b3a78';

  // ------------------------------------------------------------------ small parts shared by the faces
  // an eye: the paper white, an iris that looks, the lid as one swelling cut. o: w, h, look [x, y], close 0..1, tilt, lash, lidW
  function eye(G, cx, cy, side, o = {}) {
    const w = o.w ?? 27, h = o.h ?? 17, cl = clamp(o.close ?? 0), lk = o.look || [0, 0], tilt = (o.tilt ?? 0) * side, up = h * (1 - cl), dn = h * 0.72 * (1 - cl * 0.55);
    G.save().move(cx, cy).rot(tilt);
    if (cl < 0.86) {
      const shape = spl([[-w, 2, 1], [-w * 0.45, -up * 0.92], [w * 0.2, -up], [w * 0.75, -up * 0.5], [w, 1, 1], [w * 0.45, dn * 0.9], [-w * 0.4, dn]], true);
      G.fill(shape, o.white || '#fffaf0');
      G.clip(shape, () => {
        const r = o.ir ?? h * 0.98, x = lk[0], y = lk[1] - 1;
        G.fill(ell(x, y, r, r), o.iris || '#4a2417').fill(ell(x, y, r * 0.6, r * 0.6), '#1c0d20').fill(ell(x - r * 0.34, y - r * 0.38, r * 0.27, r * 0.27), '#fffaf0');
        G.fill([[-w - 4, -h * 1.6], [w + 4, -h * 1.6], [w + 4, -up + h * 0.34], [0, -up + h * 0.2], [-w - 4, -up + h * 0.62]], 'rgba(44,22,56,0.20)');
      });
      G.line(spl([[-w - 2, 3], [-w * 0.45, -up * 0.95], [w * 0.2, -up - 1], [w * 0.78, -up * 0.5], [w + 5, 0]]), o.lidW ?? 7.5, INK, { t0: 0.22, t1: 0.3, e0: 0.35, e1: 0.2 });
      if (o.under) G.line(spl([[-w * 0.6, dn + 7], [0, dn + 11], [w * 0.7, dn + 5]]), 2.6, o.under);
    } else G.line(spl(o.happy ? [[-w, 5], [0, -h * 0.55], [w, 5]] : [[-w, 0], [0, h * 0.5], [w, 0]]), o.lidW ?? 7.5, INK, { t0: 0.3, t1: 0.3 });
    if (o.lash) for (let i = 0; i < 3; i++) { const u = 0.55 + i * 0.22, x = side * w * u, y = (cl < 0.86 ? -up * (1 - u * u) - 1 : 2) + i * 1.5; G.line([[x, y], [x + side * (7 + i * 2), y - (cl < 0.86 ? 9 - i * 2.5 : -5)]], 4.2, INK, { t0: 0, t1: 0.9 }); }
    G.restore();
  }
  // a mouth for talking. o: w half width, h how open, up corner lift, round 0..1, teeth, lip colours
  function mouth(G, cx, cy, o = {}) {
    const w = o.w ?? 34, h = o.h ?? 0, up = o.up ?? 6, rd = o.round ?? 0, lip = o.lip || '#8c2f2b', lipL = o.lipL || lip;
    G.save().move(cx, cy);
    if (h < 2) {
      if (o.full) { G.fill(spl([[-w, -up, 1], [-w * 0.35, -9], [0, -5], [w * 0.35, -9], [w, -up, 1], [w * 0.4, 11], [0, 14], [-w * 0.4, 11]], true), lip); }
      G.line(spl([[-w - 4, -up - 2], [-w * 0.45, 2], [0, 4], [w * 0.45, 2], [w + 4, -up - 2]]), o.lw ?? 6, INK, { t0: 0.25, t1: 0.25, e0: 0.3, e1: 0.3 });
    } else {
      const W = lerp(w, w * 0.62, rd), top = -h * 0.34, bot = h * 0.72, out = o.full ? 8 : 4;
      const lipS = spl([[-W - out, -up * (1 - rd), 1 - (rd > 0.5)], [-W * 0.4, top - out - 3], [0, top - out + 1], [W * 0.4, top - out - 3], [W + out, -up * (1 - rd), 1 - (rd > 0.5)], [W * 0.5, bot + out + 2], [0, bot + out + 5], [-W * 0.5, bot + out + 2]], true);
      const hole = spl([[-W, -up * (1 - rd)], [-W * 0.42, top], [W * 0.42, top], [W, -up * (1 - rd)], [W * 0.5, bot], [0, bot + 2], [-W * 0.5, bot]], true);
      G.fill(lipS, lip).fill(hole, '#4a1024');
      G.clip(hole, () => { if (o.teeth !== 0) G.fill(rr(-W, top - 6, W * 2, Math.min(h * 0.42, 15) + 4, 5), '#fffaf0'); G.fill(ell(0, bot + 5, W * 0.62, h * 0.32), '#e8655f'); });
    }
    G.restore();
  }
  // a row of hair or cloth cuts that follow a curve: marks stand across the line, each `len` long
  function comb(G, line, len, gap, w, col, seed = 1, lean = 0) {
    const p = P.even(line, Math.max(2, Math.round(P.even(line, 40).len / gap))), list = [];
    for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i + 1], g = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2 + lean, L = len * (0.6 + 0.7 * hash(i * 71 + seed * 13)); list.push([p[i][0] + Math.cos(g) * L * 0.3, p[i][1] + Math.sin(g) * L * 0.3, L, g, w]); }
    G.cuts(null, list, col);
  }

  // a low sun from the left: one step darker down the far side of the face, its edge following the cheek, outside the eye and the mouth (HQ: a
  // hard split read as a stain). Laid over the finished face, inside `shapes` (its own outlines). k: the face's size against the thief's; o.a: how dark
  function farSide(G, shapes, k = 1, o = {}) {
    if (!W.crime) return; const g = G.g, e = [[60, -190], [84, -128], [88, -62], [80, -8], [86, 44], [74, 92], [46, 134], [10, 190]];
    g.save(); g.beginPath(); for (const q of shapes) { const a = q.reduce((n, [x, y], i) => { const [u, v] = q[(i + 1) % q.length]; return n + x * v - u * y; }, 0); G.trace(a < 0 ? q.slice().reverse() : q); } g.clip(); g.globalCompositeOperation = 'multiply';
    G.fill([...spl(e.map(([x, y]) => [x * k, y * k])), [260 * k, 190 * k], [260 * k, -190 * k]], `rgba(96,48,104,${o.a ?? 0.34})`); g.restore();
  }

  // ------------------------------------------------------------------ the thief
  // about forty-five, round and dapper: black hair flat with grease, a curled moustache, a green jacket, a red neckerchief,
  // loud checked trousers. All of him is 1450 mm.
  const TH = { sk: SK.a, jc: '#1fa35c', jd: '#0f6a41', jl: '#63cf8d', tr: '#ff8a1f', trL: '#fff0d2', trD: '#b8431a', sc: '#e8352e', scD: '#a71c2c' };
  function moustache(G, o = {}) {
    const d = o.droop ?? 0;
    for (const s of [-1, 1]) {
      const x = (v) => v * s, tip = [[x(4), 54, 1], [x(30), 45], [x(62), 52 + d * 6], [x(92), 60 + d * 14], [x(120), 48 + d * 22], [x(130), 24 + d * 20], [x(116), 8 + d * 16], [x(100), 16 + d * 14], [x(104), 32 + d * 14, 1], [x(108), 23 + d * 14], [x(117), 22 + d * 16], [x(119), 34 + d * 18], [x(108), 46 + d * 16], [x(98), 66 + d * 14], [x(72), 84 + d * 8], [x(36), 88], [x(8), 72], [0, 64, 1]];
      G.fill(spl(tip, true), INK);
      for (const [a, b, c, e, f, g, w] of [[14, 59, 44, 54, 84, 66, 4.5], [15, 68, 40, 68, 74, 76, 4], [74, 58, 100, 58, 118, 40, 3.6]]) G.line(spl([[x(a), b], [x(c), e], [x(f), g]]), w, HAIR2);
    }
  }
  // his head from the front. o: look, close, brows (-1..1), mouth {..}, wink (0..1, his left eye, on our right), cream (ice cream on the moustache)
  function thiefHead(G, o = {}) {
    const S = TH.sk, lk = o.look || [0, 0], br = o.brows ?? 0;
    for (const s of [-1, 1]) { const e = blob([s * 96, -20], [s * 122, -30], [s * 132, 2], [s * 118, 38], [s * 98, 40]); G.block(e, S.c, { edge: s < 0 ? 2 : 0 }).line(spl([[s * 106, -14], [s * 120, -12], [s * 118, 14], [s * 106, 20]]), 5, S.d); }
    const skull = blob([0, -128], [56, -118], [92, -66], [98, -6], [110, 48], [96, 104], [52, 138], [0, 146], [-52, 138], [-96, 104], [-110, 48], [-98, -6], [-92, -66], [-56, -118]);
    G.block(skull, S.c, { edge: 2 });
    G.shade(skull, spl([[58, -130], [70, -60], [58, -6], [84, 52], [60, 112], [34, 150]]), [[160, 150], [160, -130]], S.d, { L: 22, gap: 11, dir: 1, seed: 3 });
    G.clip(skull, () => G.fill(spl([[-74, 118, 1], [-20, 131], [44, 122, 1], [60, 170, 1], [-90, 170, 1]], true), S.d)).line(spl([[-26, 122], [0, 128], [26, 122]]), 5, S.d);   // the roll under his chin
    if (!W.crime) G.clip(skull, () => { G.fill(ell(-66, 44, 30, 22, -0.2), S.f).cuts(null, [[-80, 36, 20, 0.9, 3], [-66, 40, 24, 0.9, 3], [-52, 45, 20, 0.9, 3]], S.c); });
    // hair: flat, parted, a widow's peak, sideburns, and one curl that got away
    const hair = spl([[-104, 2, 1], [-108, -60], [-84, -128], [-30, -156], [30, -156], [84, -128], [108, -60], [104, 2, 1], [90, -8], [88, -48], [70, -86], [34, -100], [6, -82, 1], [-30, -102], [-68, -88], [-88, -48], [-90, -8]], true);
    G.block(hair, INK, { edge: 2 });
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) G.line(spl([[s * (8 + i * 3), -92 - i * 11], [s * (44 + i * 4), -112 - i * 8], [s * (84 + i * 2), -78 - i * 10], [s * (98 - i), -34 - i * 12]]), 4.2 - i * 0.3, HAIR2, { t0: 0.4, t1: 0.6 });
    G.line(spl([[4, -88], [-14, -72], [-10, -54], [8, -56], [6, -68]]), 9, INK, { t0: 0.1, t1: 0.6 });
    // eyes, bags, brows
    for (const s of [-1, 1]) {
      const cl = s > 0 && o.wink ? Math.max(o.close ?? 0, o.wink) : (o.close ?? 0);
      eye(G, s * 40, -10, s, { w: 23, h: o.wide ? 19 : 15, look: lk, close: cl, tilt: 0.05, ir: 12, iris: '#3b2a1c', under: S.d, happy: s > 0 && o.wink, lidW: 8 });
      G.save().move(s * (42 - 3 * (o.frown ?? 0)), -44 - br * 12 + 7 * (o.frown ?? 0)).rot(s * (0.10 - br * 0.12 - 0.40 * (o.frown ?? 0))).fill(spl([[-s * 30, 6, 1], [-s * 14, -9], [s * 14, -10], [s * 34, 6, 1], [s * 12, 5], [-s * 12, 7]], true), INK).restore();
    }
    // the mouth sits under the moustache; the nose over it all
    const mo = o.mouth || { w: 24, h: 0, up: 5 };
    mouth(G, 0, 98, { lip: '#c94f45', ...mo });
    moustache(G, { droop: o.droop });
    const nose = blob([-10, -22], [10, -22], [16, 8], [34, 28], [28, 52], [0, 58], [-28, 52], [-34, 28], [-16, 8]);
    G.fill(nose, W.crime ? '#f2a886' : S.f).shade(nose, spl([[10, -24], [8, 10], [18, 30], [6, 60]]), [[60, 60], [60, -24]], S.d, { L: 9, gap: 8, seed: 5 });
    G.cuts(null, [[-14, 26, 20, -1.0, 6]], S.l).line(spl([[-30, 40], [-24, 53], [-10, 50]]), 4.5, INK).line(spl([[30, 40], [24, 53], [10, 50]]), 4.5, INK);
    farSide(G, [skull, hair, blob([96, -20], [122, -30], [132, 2], [118, 38], [98, 40])]);
    if (o.cream) { G.fill(blob([44, 56], [62, 48], [82, 56], [84, 74], [70, 88], [64, 104], [56, 88], [44, 78]), '#ff8fb4').cuts(null, [[60, 62, 18, 0.2, 5]], '#ffd0de'); }
  }

  // ------------------------------------------------------------------ the policewoman
  // warm, thirty-something, brown skin, dark curls pinned under her cap, a gap she shows when she smiles
  const PW = { sk: SK.d, nv: '#2749a8', nd: '#142a6b', nl: '#5f83e0', gold: '#ffc21a', goldD: '#d98a00', shirt: '#cfe6ff', shirtD: '#93b8e6' };
  // o: m (mouth shape), look, close, brows, smile 0..1 (cheeks), tilt handled by the caller
  function copHead(G, o = {}) {
    const S = PW.sk, lk = o.look || [0, 0], br = o.brows ?? 0, sm = o.smile ?? 0.4; o = { ...o, close: Math.max(o.close ?? 0, 0.13 + 0.10 * sm) };
    // the curls behind, then ears with a gold stud
    const back = blob([-96, -70], [-124, -30], [-126, 26], [-108, 66], [-84, 60], [-70, 0], [70, 0], [84, 60], [108, 66], [126, 26], [124, -30], [96, -70]);
    G.block(back, INK, { edge: 2 });
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -44 + i * 19, x = s * (112 - Math.abs(i - 2.4) * 4); G.fill(ell(x, y, 17, 14, s * 0.3), INK).line(ell(x, y, 10, 8, 0, 0.4 + i, 4.2 + i, 20), 3.6, HAIR2); }
    for (const s of [-1, 1]) { G.fill(blob([s * 86, -12], [s * 104, -18], [s * 108, 14], [s * 98, 38], [s * 86, 34]), S.c).line(spl([[s * 94, -6], [s * 102, -2], [s * 98, 18]]), 4, S.d).fill(ell(s * 98, 40, 7, 7), PW.gold); }
    const face = blob([0, -120], [54, -112], [88, -62], [94, 0], [88, 50], [62, 98], [24, 124], [0, 128], [-24, 124], [-62, 98], [-88, 50], [-94, 0], [-88, -62], [-54, -112]);
    G.block(face, S.c, { edge: 2 });
    G.shade(face, spl([[70, -124], [80, -56], [72, 0], [84, 44], [66, 92], [40, 134]]), [[150, 142], [150, -124]], S.d, { L: 13, gap: 9, dir: 1, seed: 21 });
    // cheeks: a soft flush with the grain cut through it, lifted by the smile
    if (!W.crime) for (const s of [-1, 1]) G.save().move(s * 56, 40 - sm * 8).fill(ell(0, 0, 23, 15, s * -0.2), S.f).cuts(null, [[-9, -1, 16, -0.8 * s, 2.6], [1, 1, 19, -0.8 * s, 2.6], [11, 0, 14, -0.8 * s, 2.6]], S.c).restore();
    // the cap's shadow on her brow
    G.clip(face, () => G.fill(spl([[-104, -56, 1], [-40, -50], [40, -50], [104, -56, 1], [110, -140, 1], [-110, -140, 1]], true), S.d));
    for (const s of [-1, 1]) {
      eye(G, s * 41, 0, s, { w: 28, h: 22 - sm * 2, look: lk, close: o.close ?? 0, tilt: 0.05, ir: 17.5, iris: '#6a3417', lash: true, happy: true, lidW: 7 });
      G.line(spl([[s * 15, -36 - br * 7], [s * 38, -46 - br * 10], [s * 68, -35 - br * 5]]), 9, INK, { t0: 0.25, t1: 0.7 });
    }
    // nose: one light cut down the bridge, the wing and its shadow
    G.cuts(null, [[-4, 18, 28, 1.5, 4.5]], S.l).line(spl([[-16, 38], [-12, 47], [-3, 46], [3, 48], [12, 46], [16, 38]]), 4.6, '#4a2417', { t0: 0.3, t1: 0.3 });
    mouth(G, 0, 80, { w: 35, h: 0, up: 8 + sm * 6, full: true, lip: '#d8483f', ...(o.m || {}) });
    if (sm > 0.75) for (const s of [-1, 1]) G.line(spl([[s * 49, 66], [s * 53, 72], [s * 51, 79]]), 3, S.d);
    farSide(G, [face, back, blob([86, -12], [104, -18], [108, 14], [98, 38], [86, 34])], 0.92, { a: 0.24 });
    copCap(G);
  }
  function copCap(G) {
    const crown = spl([[-92, -84, 1], [-120, -132], [-108, -176], [-50, -200], [0, -206], [50, -200], [108, -176], [120, -132], [92, -84, 1], [0, -100]], true);
    G.block(crown, PW.nv, { edge: 2 });
    G.shade(crown, spl([[44, -212], [62, -160], [56, -88]]), [[160, -88], [160, -212]], PW.nd, { L: 18, gap: 10, seed: 6 });
    G.cuts(crown, [[-70, -166, 44, -0.5, 7], [-44, -182, 30, -0.35, 5]], PW.nl);
    const band = spl([[-94, -96, 1], [0, -118], [94, -96, 1], [92, -68, 1], [0, -90], [-92, -68, 1]], true);
    G.fill(band, PW.nd); for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15, x = lerp(-90, 90, u), y = -82 - 22 * (1 - Math.pow(u * 2 - 1, 2)) + 3; if (Math.abs(x) > 24) G.fill(ell(x, y, 3.4, 3.4), PAPER); }
    const peak = spl([[-94, -72, 1], [0, -94], [94, -72, 1], [84, -46], [40, -58], [0, -61], [-40, -58], [-84, -46]], true);
    G.fill(peak, INK).cuts(peak, [[-40, -70, 54, -0.12, 5], [16, -76, 20, 0.05, 3.5]], HAIR2);
    // a plain badge: a sun, no real insignia
    G.save().move(0, -122); const star = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 17 : 24; star.push([Math.cos(a) * r, Math.sin(a) * r]); }
    G.fill(star, PW.gold).fill(ell(0, 0, 11, 11), PW.goldD).fill(ell(-1.5, -1.5, 8.5, 8.5), '#ffe08a').restore();
  }
  // the front of the uniform, the same on everyone who wears it and in every shot: open lapels, a tie, three gold buttons, a belt with a
  // gold buckle. Drawn in the close-up's own frame (the head's origin). o.skin: whose neck is in the collar; o.belt: half its width
  function uniform(G, o = {}) {
    const S = o.skin || PW.sk;
    G.fill([[-60, 158], [60, 158], [30, 372], [0, 404], [-30, 372]], PW.shirt);
    G.fill(spl([[-42, 90, 1], [-44, 148], [-40, 176], [0, 206, 1], [40, 176], [44, 148], [42, 90, 1]], true), S.c); G.clip(spl([[-42, 90, 1], [-44, 148], [-40, 176], [0, 206, 1], [40, 176], [44, 148], [42, 90, 1]], true), () => G.fill(spl([[-60, 128, 1], [0, 160], [60, 122, 1], [60, 60, 1], [-60, 60, 1]], true), S.d));
    for (const s of [-1, 1]) G.block(spl([[s * 58, 146, 1], [s * 84, 176, 1], [s * 38, 244, 1], [s * 4, 194, 1]], true), PAPER, { edge: 0 }).line([[s * 60, 150], [s * 40, 240]], 3, PW.shirtD);
    G.fill([[-15, 194], [15, 194], [10, 218], [-10, 218]], PW.nd).fill([[-10, 218], [10, 218], [19, 340], [0, 372], [-19, 340]], PW.nd);
    for (const s of [-1, 1]) G.fill(spl([[s * 62, 160, 1], [s * 112, 196, 1], [s * 92, 246, 1], [s * 118, 258, 1], [s * 10, 432, 1], [s * 2, 384, 1], [s * 40, 246, 1]], true), '#3358bd').line([[s * 112, 196], [s * 92, 246], [s * 118, 258], [s * 10, 432]], 4, PW.nd, { t0: 0, t1: 0.1 });
    G.line([[2, 430], [3, 652]], 5, PW.nd, { t0: 0, t1: 0 });
    for (let i = 0; i < 3; i++) G.fill(ell(-14, 466 + i * 64, 12, 12), PW.gold).fill(ell(-12, 468 + i * 64, 7, 7), PW.goldD);
    const w = o.belt ?? 192; G.fill(rr(-w, 652, w * 2, 56, 8), INK).fill(rr(-34, 650, 68, 60, 8), PW.gold).fill(rr(-20, 664, 40, 32, 4), INK);
  }
  // the radio, clipped on her left shoulder
  function shoulderRadio(G) { G.save().rot(0.12).fill(rr(-26, -40, 52, 84, 10), INK).fill(rr(-16, -28, 32, 20, 4), '#8fdc7a').fill(rr(10, -84, 9, 50, 4), INK).cuts(null, [[-6, 10, 26, 0, 4], [-6, 20, 26, 0, 4], [-6, 30, 26, 0, 4]], '#6b5590').restore(); }
  // her shoulders for the close-ups. Same frame as the head
  function copBust(G, o = {}) {
    const S = PW.sk;
    for (const s of [-1, 1]) { G.save().move(s * 236, 850).rot(1.57 + s * 0.14).scl(1, s); W.HANDS.rest(G, S); G.restore(); W.sleeve(G, [s * 190, 262], [s * 268, 560], [s * 236, 860], 128, { c: PW.nv, d: PW.nd, l: PW.nl }, { seed: 33 + s, fold: false, edge: 3, cuff: 0.07, cuffC: PW.nd }); }
    const coat = spl([[-60, 160, 1], [-150, 186], [-206, 226], [-216, 330], [-190, 520], [-196, 900, 1], [196, 900, 1], [190, 520], [216, 330], [206, 226], [150, 186], [60, 160, 1]], true);
    G.fill(coat, PW.nv).line(spl([[-160, 184], [-206, 226], [-216, 330], [-190, 520], [-196, 900]]), 5, PW.nd, { t0: 0.3, t1: 0 });
    G.shade(coat, spl([[150, 170], [150, 260], [128, 420], [140, 900]]), [[330, 900], [330, 170]], PW.nd, { L: 30, gap: 16, seed: 31 });
    uniform(G); if (o.radio !== false) { G.save().move(150, 244); shoulderRadio(G); G.restore(); }
  }

  window.W = { farSide, SK, TH, PW, eye, mouth, comb, moustache, thiefHead, copHead, copCap, copBust, uniform, shoulderRadio, HAIR, HAIR2 };
})();
// ---------------------------------------------------------------------------------------------------------- more faces
(() => {
  const { TAU, clamp, lerp, spl, blob, ell, rr, hash, PAPER, INK } = P;
  const { SK, TH, eye, mouth, HAIR2 } = W;

  // the thief from the side, facing left, his left ear to us. Same frame and size as thiefHead. o: lookX, brows, close, mouth h
  function thiefSide(G, o = {}) {
    const S = TH.sk, br = o.brows ?? 0, mh = o.mh ?? 0;
    const skull = spl([[-40, -134], [40, -150], [112, -118], [138, -44], [128, 34], [96, 92], [60, 122], [40, 160, 1], [-22, 160, 1], [-30, 142], [-70, 146 + mh * 14], [-96, 128 + mh * 12], [-98, 106 + mh * 8], [-88, 96 + mh * 2, 1], [-94, 86], [-88, 70, 1], [-94, 58], [-90, 10], [-98, -14], [-92, -52], [-86, -96]], true);
    G.block(skull, S.c, { edge: 2 });
    G.shade(skull, spl([[60, -150], [84, -60], [52, 20], [66, 80], [10, 130], [-40, 150]]), [[-20, 190], [170, 190], [170, -150]], S.d, { L: 22, gap: 11, dir: 1, seed: 3 });
    if (!W.crime) G.clip(skull, () => G.fill(ell(-52, 44, 26, 20, 0.2), S.f).cuts(null, [[-62, 40, 18, 0.9, 3], [-50, 44, 22, 0.9, 3], [-38, 48, 18, 0.9, 3]], S.c));
    // hair, slicked back, a sideburn
    const hair = spl([[-90, -88, 1], [-74, -134], [-10, -164], [70, -158], [130, -112], [150, -40], [140, 30], [112, 60, 1], [98, 20], [88, -8], [56, -30], [44, 0], [40, 34, 1], [24, 30, 1], [22, -24], [4, -66], [-44, -84]], true);
    G.block(hair, INK, { edge: 2 });
    for (let i = 0; i < 6; i++) G.line(spl([[-64 + i * 8, -104 - i * 8], [-4 + i * 6, -124 - i * 6], [62 + i * 6, -104 - i * 7], [104 + i * 5, -40 - i * 4]]), 4.4 - i * 0.3, HAIR2, { t0: 0.4, t1: 0.6 });
    // ear
    G.fill(blob([44, -14], [66, -22], [80, 2], [70, 34], [50, 38]), S.c).line(spl([[52, -8], [68, -8], [68, 14], [56, 24]]), 5, S.d);
    // eye, brow, bag
    G.save().move(-66, -10);
    if ((o.close ?? 0) < 0.8) { const w = spl([[-20, 3, 1], [-10, -13], [8, -13], [20, 0, 1], [4, 9], [-10, 9]], true); G.fill(w, '#fffaf0').clip(w, () => G.fill(ell(-9 + (o.lookX ?? 0), -1, 8.5, 11), '#3b2a1c').fill(ell(-10 + (o.lookX ?? 0), -1, 5, 7), '#1c0d20').fill(ell(-13 + (o.lookX ?? 0), -5, 2.8, 2.8), '#fffaf0')); }
    G.line(spl([[-23, 3], [-10, -14], [8, -14], [24, 2]]), 7.5, INK, { t0: 0.2, t1: 0.35 }).line(spl([[-14, 15], [2, 19], [16, 12]]), 3.5, S.d);
    G.save().move(0, -30 - br * 12).rot(-0.12 + br * 0.14).fill(spl([[-30, 3, 1], [-14, -11], [12, -11], [34, 3, 1], [10, 4], [-12, 6]], true), INK).restore();
    G.restore();
    if (mh > 0.02) G.fill(spl([[-92, 98, 1], [-66, 94], [-52, 100, 1], [-64, 102 + mh * 24], [-88, 104 + mh * 20]], true), '#4a1024'); else G.line(spl([[-90, 97], [-72, 101], [-56, 94]]), 5.5, INK);
    // the nose, then the moustache curling forward past it
    const nose = blob([-84, -18], [-104, 4], [-138, 22], [-142, 44], [-120, 56], [-92, 52], [-76, 20]);
    G.block(nose, W.crime ? '#f2a886' : S.f, { edge: 1.5 }).cuts(null, [[-122, 28, 18, -0.5, 5]], S.l).line(spl([[-112, 53], [-100, 42], [-90, 50]]), 5, INK);
    const mo = spl([[-84, 60, 1], [-112, 62], [-146, 76], [-176, 72], [-188, 50], [-174, 34], [-160, 46, 1], [-170, 48], [-172, 58], [-152, 64, 0], [-126, 84], [-84, 92], [-46, 86], [-28, 70, 1], [-50, 62]], true);
    G.fill(mo, INK).line(spl([[-52, 72], [-92, 66], [-134, 72]]), 4.5, HAIR2).line(spl([[-48, 80], [-84, 80], [-116, 78]]), 3.8, HAIR2).line(spl([[-132, 74], [-164, 70], [-180, 52]]), 3.4, HAIR2);
    if (o.cream) G.fill(blob([-132, 58], [-112, 50], [-94, 60], [-98, 78], [-108, 96], [-116, 80], [-130, 76]), '#ff8fb4').cuts(null, [[-116, 62, 16, 0.2, 4]], '#ffd0de');
  }

  // ------------------------------------------------------------------ you: five years old. o: look, close, m, brows, up (hair blown up)
  const KID = { sk: SK.c, j1: '#e8352e', j2: '#fff3dc', jd: '#a71c2c', dn: '#3d6fd1', dd: '#234a9c', dl: '#7ba3ef' };
  function kidHead(G, o = {}) {
    const S = KID.sk, br = o.brows ?? 0;
    for (const s of [-1, 1]) G.block(blob([s * 98, -4], [s * 122, -10], [s * 128, 22], [s * 112, 46], [s * 96, 42]), S.c, { edge: s < 0 ? 2 : 0 }).line(spl([[s * 106, 4], [s * 116, 12], [s * 108, 28]]), 5, S.d);
    const face = blob([0, -120], [62, -110], [102, -56], [110, 8], [102, 60], [68, 98], [32, 113], [0, 117], [-32, 113], [-68, 98], [-102, 60], [-110, 8], [-102, -56], [-62, -110]);
    G.block(face, S.c, { edge: 2 });
    G.shade(face, spl([[84, -110], [94, -50], [84, 10], [94, 50], [62, 96], [30, 124]]), [[170, 130], [170, -110]], S.d, { L: 13, gap: 9, dir: 1, seed: 17 });
    for (const s of [-1, 1]) G.save().move(s * 70, 52).fill(ell(0, 0, 25, 18, 0), S.f).cuts(null, [[-9, 0, 18, -0.8 * s, 3], [2, 1, 21, -0.8 * s, 3], [12, 0, 15, -0.8 * s, 3]], S.c).restore();
    for (const s of [-1, 1]) {
      eye(G, s * 45, 14, s, { w: 27, h: 27, look: o.look || [0, 0], close: o.close ?? 0, tilt: 0, ir: 21, iris: '#5a2c14', lidW: 7, happy: o.happy });
      G.line(spl([[s * 24, -30 - br * 8], [s * 46, -40 - br * 10], [s * 70, -30 - br * 6]]), 8, INK, { t0: 0.3, t1: 0.6 });
    }
    G.line(spl([[-11, 44], [-5, 51], [5, 51], [11, 44]]), 5.5, S.d, { t0: 0.3, t1: 0.3 }).cuts(null, [[-2, 36, 14, 1.5, 5]], S.l);
    const m = o.m || { w: 24, h: 0, up: 8 };
    mouth(G, 0, 76, { lip: '#a8432f', ...m });
    if ((m.h ?? 0) > 14) G.fill(rr(-3, 76 - m.h * 0.34 - 1, 7, 11, 1), '#4a1024');                       // the gap in the front teeth
    // hair: short, thick, brushed by nobody, with a tuft that stands up
    const u = o.up ?? 0;
    const hair = spl([[-112, 10, 1], [-124, -50], [-104, -112], [-52, -146], [-26, -150], [-34, -178 - u * 14, 1], [-6, -160], [6, -190 - u * 18, 1], [22, -156], [40, -174 - u * 10, 1], [52, -146], [104, -112], [124, -50], [112, 10, 1], [102, -28], [92, -52, 1], [76, -40, 1], [66, -70, 1], [44, -50, 1], [28, -78, 1], [4, -54, 1], [-16, -80, 1], [-40, -52, 1], [-58, -78, 1], [-78, -44, 1], [-92, -56, 1], [-102, -28]], true, 0.35);
    G.block(hair, INK, { edge: 2 });
    for (const [a, b, c, d, e, f] of [[-92, -46, -84, -92, -40, -128], [-58, -84, -46, -112, -14, -138], [-10, -86, 4, -116, 30, -138], [34, -82, 52, -106, 66, -126], [70, -70, 88, -88, 92, -104], [-104, -20, -108, -52, -96, -86]]) G.line(spl([[a, b], [c, d], [e, f]]), 5, HAIR2, { t0: 0.5, t1: 0.5 });
  }

  // ------------------------------------------------------------------ the tall man: long all over, ginger, round glasses, a neat moustache
  const TM = { sk: SK.a, hair: '#d9541e', hd: '#9c3216', hl: '#ff9a52', cd: '#f2b81f', cdD: '#c07f0a', sh: '#8fd0e8', tr: '#7a5a8c', trD: '#523a66' };
  function tallHead(G, o = {}) {
    const S = TM.sk, br = o.brows ?? 0, lk = o.look || [0, 0];
    for (const s of [-1, 1]) G.block(blob([s * 66, -14], [s * 86, -22], [s * 92, 8], [s * 82, 36], [s * 66, 32]), S.c, { edge: s < 0 ? 2 : 0 }).line(spl([[s * 73, -6], [s * 83, -2], [s * 77, 18]]), 4, S.d);
    const face = blob([0, -150], [44, -140], [68, -92], [72, 0], [68, 70], [52, 128], [26, 160], [0, 170], [-26, 160], [-52, 128], [-68, 70], [-72, 0], [-68, -92], [-44, -140]);
    G.block(face, S.c, { edge: 2 });
    G.shade(face, spl([[50, -150], [56, -70], [48, 0], [58, 70], [40, 130], [20, 176]]), [[130, 176], [130, -150]], S.d, { L: 13, gap: 10, dir: 1, seed: 41 });
    for (const s of [-1, 1]) G.fill(ell(s * 44, 40, 17, 12), S.f);
    const hair = spl([[-76, -36, 1], [-84, -100], [-56, -160], [-10, -176], [8, -200], [30, -178], [62, -156], [84, -100], [76, -36, 1], [66, -70], [56, -104], [20, -124], [-14, -108], [-44, -116], [-66, -70]], true);
    G.block(hair, TM.hair, { edge: 2 });
    for (const [a, b, c, d, e, f] of [[-62, -86, -58, -124, -26, -156], [-40, -122, -20, -140, 6, -168], [10, -130, 34, -142, 40, -164], [52, -112, 66, -110, 66, -138]]) G.line(spl([[a, b], [c, d], [e, f]]), 5, TM.hd, { t0: 0.5, t1: 0.5 });
    for (const s of [-1, 1]) {
      eye(G, s * 32, -6, s, { w: 18, h: 14, look: lk, close: o.close ?? 0, ir: 9.5, iris: '#3d7a66', lidW: 6, tilt: -0.1 });
      G.line(spl([[s * 10, -44 - br * 8], [s * 30, -48 - br * 8], [s * 56, -36 - br * 2]]), 8, TM.hd, { t0: 0.3, t1: 0.6 });
    }
    // round glasses
    for (const s of [-1, 1]) { const R = ell(s * 33, -4, 28, 28); G.fills([R, ell(s * 33, -4, 23.5, 23.5).reverse()], INK, 'evenodd').line([[s * 60, -10], [s * 80, -14]], 5, INK, { t0: 0, t1: 0 }).cuts(null, [[s * 33 - 10, -14, 16, -0.9, 3.5]], '#ffffff'); }
    G.line(spl([[-6, -8], [0, -12], [6, -8]]), 5, INK, { t0: 0, t1: 0 });
    // a long nose, a neat moustache with the same curl, a mild mouth
    G.fill(spl([[-7, 14, 1], [-10, 48], [-17, 66], [-6, 76], [8, 76], [18, 66], [10, 48], [7, 14, 1]], true), S.f).line(spl([[-16, 66], [-6, 75], [8, 75], [17, 66]]), 4.5, INK);
    mouth(G, 0, 118, { w: 20, h: 0, up: -2, lip: '#c94f45', ...(o.m || {}) });
    const MU = ([x, y, c]) => [x * 1.34, 84 + (y - 78) * 1.75, c];
    for (const s of [-1, 1]) G.fill(spl([[0, 82, 1], [s * 16, 78], [s * 40, 88], [s * 58, 82], [s * 60, 70], [s * 50, 70, 1], [s * 53, 76], [s * 42, 78], [s * 24, 72], [0, 74, 1]].map(MU), true), '#7d2a10');
    G.line(spl([[-40, 94], [-22, 86], [-8, 88]]), 3.6, TM.hd).line(spl([[40, 94], [22, 86], [8, 88]]), 3.6, TM.hd);
  }
  Object.assign(W, { thiefSide, KID, kidHead, TM, tallHead });
})();
// ---------------------------------------------------------------------------------------------------------- hands and sleeves
// Every hand is a whole pose. Adult hands are about 190 mm from the wrist to the longest fingertip.
(() => {
  const { TAU, clamp, lerp, mix2, spl, blob, ell, rr, tube, bent, comb, PAPER, INK } = P;
  const { SK, HAIR2 } = W;

  // one finger: a tapering tube with its shadow laid on the side away from the light, and a nail if we can see it
  function finger(G, pts, w, S, o = {}) {
    const T = tube(pts.length > 2 ? spl(pts) : pts, [w, w * 0.98, w * (o.tip ?? 0.8)], { n: 14, cap0: o.cap0 ?? 1 }), out = T.outline();
    G.save().move(o.dx ?? 2.2, o.dy ?? 2.6).fill(out, o.sh || S.d).restore().fill(out, S.c);
    if (o.nail) { const q = T.at(0.93), a = Math.atan2(q.t[1], q.t[0]); G.fill(ell(q.p[0] - q.t[0] * w * 0.08, q.p[1] - q.t[1] * w * 0.08, w * 0.3, w * 0.24, a), S.l); }
    return T;
  }
  // frame for these: the wrist at the origin, the fingers toward +x, the thumb up (-y). Flip with G.scl(1, -1) or (-1, 1)
  const HANDS = {
    // the back of a hand going out to take something, fingers opening
    reach(G, S, o = {}) {
      const sp = o.spread ?? 1, cu = o.curl ?? 0.3;
      const F = [[96, -33, 78, 25, -0.17], [102, -11, 90, 26, -0.03], [100, 12, 84, 25, 0.10], [92, 33, 64, 21, 0.24]];
      finger(G, [[20, -34], [46, -66], [84, -84 * sp + 6]], 30, S, { nail: true });
      for (const [x, y, L, w, a0] of F.slice().reverse()) { const a = a0 * sp + 0.04, mx = x + Math.cos(a) * L * 0.55, my = y + Math.sin(a) * L * 0.55, b = a + cu; finger(G, [[x - 26, y], [mx, my], [mx + Math.cos(b) * L * 0.5, my + Math.sin(b) * L * 0.5]], w, S, { nail: true }); }
      const palm = blob([-12, -31], [38, -45], [88, -45], [108, -24], [108, 24], [88, 45], [40, 44], [-12, 31]);
      G.fill(palm, S.c).shade(palm, spl([[-14, 14], [40, 24], [112, 20]]), [[112, 60], [-14, 60]], S.d, { L: 9, gap: 9, dir: 1, seed: 12 });
      for (const y of [-24, -2, 21]) G.line(spl([[86, y - 6], [94, y], [86, y + 6]]), 3.4, S.d);
    },
    // a fist closed over a handle or an edge
    grip(G, S) {
      const fist = blob([-12, -31], [36, -46], [88, -48], [124, -36], [130, 0], [124, 36], [90, 46], [40, 44], [-12, 31]);
      G.save().move(2.5, 3).fill(fist, S.d).restore().fill(fist, S.c).shade(fist, spl([[-14, 18], [50, 26], [132, 20]]), [[140, 60], [-14, 60]], S.d, { L: 9, gap: 9, dir: 1, seed: 13 });
      for (const y of [-22, 1, 23]) G.line(spl([[80, y - 2], [104, y], [131, y - 1]]), 4.4, S.d, { t0: 0.5, t1: 0.05 });
      finger(G, [[22, -30], [58, -54], [102, -50]], 29, S, { nail: true });
    },
    // hanging, half open
    rest(G, S) {
      finger(G, [[16, -28], [44, -48], [78, -44]], 27, S);
      const F = [[88, 28, 56, 20, 0.34], [94, 10, 74, 23, 0.26], [96, -10, 80, 24, 0.18], [92, -29, 70, 23, 0.1]];
      for (const [x, y, L, w, a] of F) finger(G, [[x - 24, y], [x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5], [x + Math.cos(a + 0.4) * L * 0.96, y + Math.sin(a + 0.4) * L * 0.96]], w, S);
      G.fill(blob([-12, -30], [36, -42], [86, -42], [104, -22], [102, 24], [84, 41], [38, 41], [-12, 30]), S.c);
    },
  };
  // fingers round something held up in front of us (a cone, a cup, a phone's back). Frame: the thing's middle at the origin,
  // the hand coming in from the left (-x); `reach` = how far across the fingertips get. Draw it over the thing.
  function wrap(G, S, o = {}) {
    const r = o.reach ?? 34, w = o.w ?? 24, x0 = o.x0 ?? -62, n = o.n ?? 4, tilt = o.tilt ?? 0.05;
    G.fill(blob([x0 - 22, -44], [x0 + 6, -56], [x0 + 26, -48], [x0 + 30, 0], [x0 + 26, 48], [x0 + 2, 56], [x0 - 26, 44], [x0 - 32, 0]), S.c);
    for (let i = n - 1; i >= 0; i--) { const y = (i - (n - 1) / 2) * w * 0.98, L = r - (i === 0 ? 8 : i === n - 1 ? 12 : 0); finger(G, [[x0 + 4, y], [lerp(x0, L, 0.55), y - 4 + tilt * 20], [L, y + tilt * 40]], w, S, { nail: o.nail }); }
  }
  // the finger to his lips: the index straight up from the thumb's side of a closed hand, the thumb folded across the others.
  // Frame: the fingertip at the origin, the wrist below at about (26, 236)
  function shush(G, S) {
    const fist = blob([-22, 104], [20, 96], [64, 104], [80, 136], [74, 184], [44, 214], [2, 216], [-24, 190], [-30, 146]);
    G.save().move(3, 3.5).fill(fist, S.d).restore().fill(fist, S.c);
    G.shade(fist, spl([[40, 92], [54, 130], [44, 170], [20, 222]]), [[120, 222], [120, 92]], S.d, { L: 10, gap: 9, dir: 1, seed: 15 });
    for (const [y, x1] of [[128, 78], [153, 78], [177, 70]]) G.line(spl([[18, y - 3], [46, y - 1], [x1, y]]), 5, S.d, { t0: 0.35, t1: 0.05 });
    finger(G, [[-6, 142], [-3, 74], [0, 12]], 32, S, { nail: false, tip: 0.86 });
    G.line(spl([[-14, 66], [-3, 70], [8, 66]]), 3.6, S.d).fill(ell(0, 12, 8.5, 11), S.l);
    finger(G, [[-16, 178], [16, 152], [50, 146]], 31, S, { nail: true });
  }

  // a sleeve (or a trouser leg): one shape from S through E to W. w: its width at the shoulder; C: {c, d, l}
  function sleeve(G, S0, E, W0, w, C, o = {}) {
    const T = tube(bent(S0, E, W0, o.r ?? 0.5), o.wid || [w * 1.06, w * 1.02, w * 0.94, w * 0.84], { n: 30, cap0: o.cap0 ?? 1, cap1: o.cap1 ?? 0 }), out = T.outline(), m = T.at(0.5);
    const v = o.side ?? (m.n[0] * 0.55 + m.n[1] * 0.83 > 0 ? 1 : -1);
    if (o.edge ?? 1.6) { const e = o.edge ?? 1.6, L = T.side(o.melt ?? 0.16, 1, -1, 24), R = T.side(o.melt ?? 0.16, 1, 1, 24); G.save().move(-e, -e * 0.8).fill([...L, ...R.reverse()], PAPER).restore(); }
    G.fill(out, C.c);
    if (o.pattern) G.clip(out, () => o.pattern(T, v));
    const at = o.at ?? 0.28, mt = o.melt ?? 0.16, ed = []; for (let i = 0; i <= 24; i++) { const u = lerp(mt * 0.5, 1, i / 24); ed.push(T.pt(u, v * lerp(1.05, at, P.sstep(mt * 0.5, mt + 0.16, u)))); }
    G.clip(out, () => G.fill(comb(ed, T.side(mt * 0.5, 1, v * 1.7, 24).reverse(), { L: w * (o.tooth ?? 0.2), gap: o.gap ?? Math.max(9, w * 0.1), dir: v, seed: o.seed ?? 5 }), C.d));
    if (o.fold !== false) { const a = Math.atan2(E[1] - S0[1], E[0] - S0[0]), b = Math.atan2(W0[1] - E[1], W0[0] - E[0]); let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; if (Math.abs(d) > 0.5) { const u = 0.5, s = d > 0 ? 1 : -1; for (const [k, L] of [[-0.05, 0.72], [0.05, 0.55]]) G.line(spl([T.pt(u + k, s * 1.0), T.pt(u + k * 0.6, s * (1 - L)), T.pt(u + k * 0.4, s * (1 - L * 1.5))]), w * 0.07, C.d, { t0: 0.05, t1: 0.7 }); } }
    if (C.l) G.clip(out, () => G.cuts(null, [[...T.pt(0.16, -v * 0.52), w * 0.62, Math.atan2(T.at(0.16).t[1], T.at(0.16).t[0]), w * 0.09], [...T.pt(0.74, -v * 0.5), w * 0.5, Math.atan2(T.at(0.74).t[1], T.at(0.74).t[0]), w * 0.075]], C.l));
    if (o.cuff) { const cf = T.band(1 - o.cuff, 1, -1.06, 1.06); G.fill(cf, o.cuffC || C.d); if (o.cuffL) G.line(T.side(1 - o.cuff * 0.5, 1 - o.cuff * 0.5 + 0.001, 0, 2), 1, o.cuffL); }
    return T;
  }
  // the bare wrist between a cuff and a hand: from the end of a sleeve T to where the hand starts, along the forearm
  function wrist(G, S, a, b, w) { G.fill(tube([a, b], [w, w * 0.92], { n: 4 }).outline(), S.c); }
  // put a hand at the end of an arm: at W, turned along E -> W (plus rot), thumb up or down (flip), size k
  function handAt(G, pose, W0, ang, S, k = 1, flip = 1, o) { G.save().move(W0[0], W0[1]).rot(ang).scl(k, k * flip); HANDS[pose](G, S, o); G.restore(); }

  // ------------------------------------------------------------------ your own hands, as you see them. Short, soft, five years old,
  // but nothing before 13 s may say so: at the start only the coin, a thumb and a fingertip clear the bottom of the frame.
  // Frame: the coin's middle at the origin; o.r: its radius; o.sticker: the sticker on the back of your hand
  function coin(G, r, o = {}) {
    const sq = o.turn ?? 1;
    G.save().scl(sq, 1).fill(ell(r * 0.05, r * 0.06, r, r), '#b86a00').fill(ell(0, 0, r, r), '#ffc21a').fills([ell(0, 0, r * 0.86, r * 0.86), ell(0, 0, r * 0.80, r * 0.80).reverse()], '#d98a00', 'evenodd');
    G.shade(ell(0, 0, r * 0.8, r * 0.8), spl([[r * 0.42, -r], [r * 0.5, -r * 0.2], [r * 0.2, r * 0.5], [-r * 0.2, r]]), [[r, r], [r, -r]], '#f0a000', { L: r * 0.16, gap: r * 0.085, dir: 1, seed: 51 });
    const st = []; for (let i = 0; i < 10; i++) { const a = -TAU / 4 + i / 10 * TAU, q = i % 2 ? 0.22 : 0.52; st.push([Math.cos(a) * r * q, Math.sin(a) * r * q]); }
    G.save().move(r * 0.03, r * 0.035).fill(st, '#b86a00').restore().fill(st, '#ffe79a');
    G.cuts(null, [[-r * 0.52, -r * 0.42, r * 0.5, -0.8, r * 0.09], [-r * 0.34, -r * 0.62, r * 0.22, -0.55, r * 0.07]], '#fff6d8').restore();
  }
  const KJ = { c: '#e8352e', d: '#a71c2c', l: '#ff7a6b' };
  function stripes(T, v, G, n = 5, col = PAPER, u0 = 0) { for (let i = 0; i < n; i++) { const a = u0 + (i + 0.25) / n * (1 - u0), b = u0 + (i + 0.72) / n * (1 - u0); G.fill(T.band(a, b, -1.1, 1.1, 5), col); } }
  function coinHand(G, o = {}) {
    const S = SK.c, r = o.r ?? 100;
    // the sleeve from below, then the closed fingers, the coin, the fingertip behind it and the thumb across its foot
    const A = [r * 0.62, r * 3.9], B = [r * 0.52, r * 2.0];
    G.fill(tube([[r * 0.52, r * 2.3], [r * 0.42, r * 1.5]], [r * 0.92, r * 0.98], { n: 5 }).outline(), S.c);
    sleeve(G, A, mix2(A, B, 0.5), B, r * 1.28, KJ, { fold: false, wid: [r * 1.5, r * 1.3, r * 1.14], edge: 3, gap: 13, cuff: 0.13, cuffC: KJ.d });
    const cr = r * (o.cr ?? 0.74);
    finger(G, [[r * 0.98, r * 0.96], [r * 0.94, r * 0.36], [r * 0.50, -r * 0.30]], r * 0.50, S, { nail: false, dx: 4, dy: 4 });
    if (!o.paw) {
      const fist = blob([-r * 0.24, r * 0.86], [r * 0.3, r * 0.52], [r * 0.90, r * 0.5], [r * 1.34, r * 0.80], [r * 1.40, r * 1.34], [r * 1.06, r * 1.80], [r * 0.36, r * 1.88], [-r * 0.20, r * 1.52]);
      G.save().move(4, 5).fill(fist, S.d).restore().fill(fist, S.c);
      for (const [x, y] of [[1.06, 0.94], [1.10, 1.24], [1.04, 1.52]]) G.line(spl([[r * (x - 0.52), r * (y + 0.13)], [r * (x - 0.1), r * (y + 0.1)], [r * (x + 0.26), r * (y + 0.12)]]), r * 0.06, S.d, { t0: 0.5, t1: 0.1 });
      G.shade(fist, spl([[r * 0.98, r * 0.4], [r * 1.16, r * 1.1], [r * 0.86, r * 2.0]]), [[r * 1.7, r * 2.0], [r * 1.7, r * 0.4]], S.d, { L: r * 0.12, gap: 11, dir: 1, seed: 52 });
    }
    if (o.paw) G.fill(blob([-r * 0.16, r * 1.3], [r * 0.02, r * 0.56], [r * 0.5, r * 0.3], [r * 1.0, r * 0.5], [r * 1.16, r * 1.3]), S.c).shade(blob([-r * 0.16, r * 1.3], [r * 0.02, r * 0.56], [r * 0.5, r * 0.3], [r * 1.0, r * 0.5], [r * 1.16, r * 1.3]), spl([[-r * 0.2, r * 0.98], [r * 0.5, r * 0.86], [r * 1.2, r * 0.94]]), [[r * 1.2, r * 1.5], [-r * 0.2, r * 1.5]], S.d, { L: r * 0.09, gap: r * 0.10, dir: 1, seed: 55 });
    if (!o.empty) coin(G, cr, { turn: o.turn });
    if (o.paw) {                                            // a sleeve too long for the arm in it: only the thumb and a fingertip come out
      const T = tube([[r * 0.66, r * 4.4], [r * 0.56, r * 2.4], [r * 0.46, r * 0.98]], [r * 1.7, r * 1.62, r * 1.5], { cap0: 0, cap1: 0.16 }), out = T.outline();
      finger(G, [[r * 0.36, r * 1.36], [r * 0.02, r * 0.78], [-r * 0.08, r * 0.16]], r * 0.52, S, { dx: 5, dy: 5, tip: 0.86 }); G.fill(ell(-r * 0.085, r * 0.19, r * 0.155, r * 0.20, -0.2), S.l);
      G.block(out, KJ.c, { edge: 3 }); G.clip(out, () => G.cuts(null, [[...T.pt(0.30, -0.55), r * 1.1, -1.62, r * 0.10], [...T.pt(0.62, -0.62), r * 0.8, -1.62, r * 0.08], [...T.pt(0.74, -0.38), r * 0.5, -1.62, r * 0.06]], KJ.l));
      G.shade(out, T.side(0, 1, 0.3, 24), T.side(0, 1, 1.4, 24).reverse(), KJ.d, { L: r * 0.24, gap: 14, dir: 1, seed: 53 });
      G.fill(T.band(0.915, 1.0, -1.04, 1.04), KJ.d).fill(T.band(0.905, 0.915, -1.0, 1.0), KJ.l);
      return;
    }
    finger(G, [[r * 0.30, r * 1.46], [-r * 0.02, r * 0.84], [-r * 0.10, r * 0.30]], r * 0.62, S, { dx: 5, dy: 5, tip: 0.88 });
    G.fill(ell(-r * 0.105, r * 0.32, r * 0.18, r * 0.22, -0.2), S.l).line(spl([[r * 0.02, r * 0.92], [r * 0.12, r * 0.86], [r * 0.2, r * 0.92]]), 4, S.d);
    if (o.sticker) sticker(G, r * 0.74, r * 1.26, r * 0.50, o.sticker);
  }
  // the reward: I HELPED!
  function sticker(G, x, y, r, k = 1, o = {}) {
    G.save().move(x, y).rot(o.rot ?? -0.16).scl(k);
    const sc = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, q = 1 + 0.045 * Math.cos(i / 48 * TAU * 16); sc.push([Math.cos(a) * r * q, Math.sin(a) * r * q]); }
    G.save().move(r * 0.05, r * 0.07).fill(sc, 'rgba(44,22,56,0.35)').restore().fill(sc, '#ffffff').fill(ell(0, 0, r * 0.9, r * 0.9), '#ffc21a');
    const st = []; for (let i = 0; i < 10; i++) { const a = -TAU / 4 + i / 10 * TAU, q = i % 2 ? 0.17 : 0.38; st.push([Math.cos(a) * r * q, Math.sin(a) * r * q - r * 0.36]); }
    G.fill(st, '#e8352e');
    word(G, o.text || 'I HELPED!', 0, r * 0.42, r * 0.5, INK, { fit: r * 1.62 });
    G.restore();
  }
  // lettering inside a drawing: follows the pen's transform at its middle (good for flat things; small text on cards that lean)
  function word(G, s, x, y, size, col, o = {}) {
    const g = G.g, a = G.pt(x, y), b = G.pt(x + 10, y), c = G.pt(x, y + 10);
    g.save(); g.transform((b[0] - a[0]) / 10, (b[1] - a[1]) / 10, (c[0] - a[0]) / 10, (c[1] - a[1]) / 10, a[0], a[1]);
    g.font = `700 condensed ${size}px Bahn`; g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic';
    let k = 1; if (o.fit) { const m = g.measureText(s).width; if (m > o.fit) k = o.fit / m; }
    g.scale(k * (o.sx ?? 1), k * (o.sy ?? 1));
    if (o.stroke) { g.lineJoin = 'round'; g.strokeStyle = o.stroke; g.lineWidth = size * (o.sw ?? 0.14); g.strokeText(s, 0, 0); }
    g.fillStyle = col; g.fillText(s, 0, 0); g.restore();
  }
  Object.assign(W, { finger, HANDS, wrap, shush, sleeve, wrist, handAt, coin, coinHand, sticker, word, stripes, KJ });
})();
// ---------------------------------------------------------------------------------------------------------- the queue, the seller, the dog
// Full figures from the front, the origin on the ground between the feet, y down. Each has a face, a build and a way of using a phone.
(() => {
  const { TAU, clamp, lerp, mix2, spl, blob, ell, rr, tube, bent, comb, hash, PAPER, INK } = P;
  const { SK, HAIR2, eye, mouth, finger, wrap, sleeve, handAt, word, stripes } = W;

  function shoe(G, x, y, s, col, colD, o = {}) {       // from the front, toe toward us
    G.save().move(x, y).scl(s, 1);
    const p = spl([[-46, -58, 1], [-54, -20], [-50, 8], [0, 16], [54, 8], [58, -20], [40, -58, 1]], true);
    G.block(p, col, { edge: 1.6 }).shade(p, spl([[20, -60], [26, -20], [8, 20]]), [[90, 20], [90, -60]], colD, { L: 12, gap: 10, dir: 1, seed: 61 }).fill(spl([[-54, 0, 1], [0, 8], [58, 0, 1], [54, 14, 1], [0, 22], [-52, 14, 1]], true), INK);
    G.restore();
  }
  function phone(G, col, o = {}) {                      // its back to us: the frame's middle is the phone's
    const w = o.w ?? 84, h = o.h ?? 168;
    G.block(rr(-w / 2, -h / 2, w, h, 13), INK, { edge: 1.5 }).fill(rr(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 11), col);
    G.fill(rr(-w / 2 + 10, -h / 2 + 10, 30, 42, 9), INK).fill(ell(-w / 2 + 20, -h / 2 + 22, 6, 6), '#8a7ba8').fill(ell(-w / 2 + 30, -h / 2 + 38, 6, 6), '#8a7ba8');
    if (o.star) { const st = []; for (let i = 0; i < 10; i++) { const a = -TAU / 4 + i / 10 * TAU, q = i % 2 ? 9 : 20; st.push([Math.cos(a) * q + 4, Math.sin(a) * q + 34]); } G.fill(st, PAPER); }
  }

  // ---- your grown-up: lilac coat, dark curls to her shoulders, both thumbs busy. 1700 mm
  const MUM = { c: '#b58bea', d: '#7d52c4', l: '#dcc4ff' };
  function mumHead(G, o = {}) {
    const S = SK.c, cl = o.close ?? 0.5, sm = o.smile ?? 0.6;
    const back = blob([0, -168], [70, -158], [124, -104], [146, -30], [150, 50], [140, 118], [96, 146], [60, 120], [-60, 120], [-96, 146], [-140, 118], [-150, 50], [-146, -30], [-124, -104], [-70, -158]);
    G.block(back, INK, { edge: 2 });
    for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, u = i / 22, x = s * (92 + 40 * Math.sin(u * 3.1)), y = -110 + u * 230; G.line(ell(x, y, 17, 13, s * 0.4, 0.3 + i, 4.4 + i, 18), 5, HAIR2, { t0: 0.4, t1: 0.4 }); }
    const face = blob([0, -114], [52, -106], [84, -58], [88, 2], [78, 58], [48, 102], [16, 120], [-16, 120], [-48, 102], [-78, 58], [-88, 2], [-84, -58], [-52, -106]);
    G.block(face, S.c, { edge: 2 }).shade(face, spl([[64, -120], [74, -50], [66, 6], [76, 48], [54, 96], [30, 128]]), [[150, 130], [150, -120]], S.d, { L: 14, gap: 10, dir: 1, seed: 71 });
    for (const s of [-1, 1]) { if (!W.crime) G.save().move(s * 52, 42).fill(ell(0, 0, 21, 13, s * -0.2), S.f).restore(); eye(G, s * 38, 2, s, { w: 25, h: 19, close: cl, look: o.look || [0, 12], ir: 13, iris: '#5a2c14', lash: true, lidW: 7 }); G.line(spl([[s * 14, -34], [s * 36, -43], [s * 62, -33]]), 8, INK, { t0: 0.25, t1: 0.7 }); }
    G.line(spl([[-14, 40], [-9, 48], [9, 48], [14, 40]]), 4.6, S.d);
    mouth(G, 0, 76, { w: 28, h: o.open ?? 0, up: 6 + sm * 8, full: true, lip: '#c9365f' });
    const top = spl([[-96, 10, 1], [-104, -60], [-72, -132], [0, -156], [72, -132], [104, -60], [96, 10, 1], [84, -36], [62, -84], [20, -104], [-6, -92, 1], [-40, -98], [-74, -62], [-88, -20]], true);
    G.fill(top, INK); for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.36; G.line(ell(Math.cos(a) * 88, -44 + Math.sin(a) * 88, 16, 12, a, 0.4, 4.4, 16), 5, HAIR2, { t0: 0.4, t1: 0.4 }); }
    for (const s of [-1, 1]) G.fill(ell(s * 90, 62, 9, 9), '#ffc21a');
    W.farSide(G, [face, back], 0.95);
  }
  function mum(G, o = {}) {
    const S = SK.c;
    G.fill(tube([[-70, -470], [-66, -60]], [96, 74], { cap1: 0 }).outline(), '#0c8c88').fill(tube([[70, -470], [66, -60]], [96, 74], { cap1: 0 }).outline(), '#0c8c88');
    shoe(G, -66, -14, 1, '#e8352e', '#a71c2c'); shoe(G, 66, -14, -1, '#e8352e', '#a71c2c');
    const coat = spl([[-84, -1392], [-176, -1356], [-206, -1270], [-190, -1080], [-196, -900], [-252, -420, 1], [252, -420, 1], [196, -900], [190, -1080], [206, -1270], [176, -1356], [84, -1392], [0, -1376]], true);
    G.block(coat, MUM.c, { edge: 3 }).shade(coat, spl([[120, -1400], [110, -1100], [120, -800], [150, -400]]), [[420, -400], [420, -1400]], MUM.d, { L: 40, gap: 20, dir: 1, seed: 72 });
    G.line(spl([[0, -1300], [-4, -900], [4, -420]]), 9, MUM.d, { t0: 0.05, t1: 0.05 }).cuts(coat, [[-150, -760, 190, 1.45, 15], [-196, -560, 150, 1.35, 13], [-90, -640, 130, 1.5, 11]], MUM.l);
    for (let i = 0; i < 3; i++) G.fill(ell(-40, -980 + i * 150, 17, 17), '#ffc21a').fill(ell(-38, -978 + i * 150, 9, 9), '#d98a00');
    G.fill(spl([[-40, -1420, 1], [-44, -1370], [0, -1330, 1], [44, -1370], [40, -1420, 1]], true), S.d);
    for (const s of [-1, 1]) G.block(spl([[s * 42, -1408, 1], [s * 118, -1370, 1], [s * 96, -1270, 1], [s * 8, -1180, 1], [s * 14, -1318, 1]], true), s < 0 ? MUM.c : MUM.d, { edge: 2 });
    G.save().move(0, -1508).rot(o.tilt ?? 0.06).scl(1, 0.97); mumHead(G, { close: 0.66, ...o }); G.restore();
    // both hands on the phone, elbows in
    const py = -1140 + (o.bob ?? 0);
    for (const s of [-1, 1]) sleeve(G, [s * 154, -1306], [s * 206, -1046], [s * 96, py + 34], 104, MUM, { cuff: 0.07, cuffC: MUM.d, seed: 73 + s });
    G.save().move(0, py); phone(G, '#ff5d8f', { star: true });
    wrap(G, S, { reach: -8, x0: -58, w: 25 }); G.scl(-1, 1).move(0, 10); wrap(G, S, { reach: -14, x0: -58, w: 25 }); G.restore();
  }

  // ---- the big man: a beard like a doormat, a mustard hoodie, the phone up close to his face. 1820 mm
  const BIG = { c: '#f2a81f', d: '#b96a08', l: '#ffd267' };
  function bigHead(G, o = {}) {
    const S = SK.b, H = '#7a331c', HD = '#4f1d14', HL = '#a8552f';
    for (const s of [-1, 1]) G.block(blob([s * 92, -16], [s * 114, -24], [s * 122, 8], [s * 108, 40], [s * 92, 38]), S.c, { edge: s < 0 ? 2 : 0 }).line(spl([[s * 100, -6], [s * 110, 0], [s * 104, 20]]), 5, S.d);
    const face = blob([0, -132], [60, -122], [94, -70], [98, 0], [92, 60], [50, 110], [0, 120], [-50, 110], [-92, 60], [-98, 0], [-94, -70], [-60, -122]);
    G.block(face, S.c, { edge: 2 }).shade(face, spl([[62, -134], [78, -60], [66, 0], [80, 60]]), [[150, 60], [150, -134]], S.d, { L: 16, gap: 10, dir: 1, seed: 81 });
    const beard = spl([[-100, 6, 1], [-112, 70], [-96, 140], [-54, 190], [-20, 204], [0, 196], [26, 208], [58, 188], [98, 138], [112, 70], [100, 6, 1], [84, 34], [58, 42], [30, 38], [0, 48], [-30, 38], [-58, 42], [-84, 34]], true);
    G.block(beard, H, { edge: 2 }).shade(beard, spl([[60, 20], [66, 90], [46, 150], [20, 215]]), [[150, 215], [150, 20]], HD, { L: 22, gap: 11, dir: 1, seed: 82 });
    for (let i = 0; i < 11; i++) { const x = -78 + i * 13; G.line(spl([[x, 66 + Math.abs(i - 5) * -3], [x * 0.94 + 3, 112], [x * 0.8, 150 + (i % 3) * 10]]), 5, HL, { t0: 0.5, t1: 0.6 }); }
    mouth(G, 0, 72, { w: 22, h: o.open ?? 0, up: 0, lip: '#c94f45' });
    const hair = spl([[-104, -10, 1], [-112, -80], [-76, -146], [-20, -162], [44, -160], [92, -124], [110, -60], [104, -10, 1], [94, -50], [80, -88], [40, -108], [-30, -100], [-76, -84], [-94, -46]], true);
    G.block(hair, H, { edge: 2 }); for (let i = 0; i < 5; i++) G.line(spl([[-80 + i * 34, -94 - (i % 2) * 8], [-66 + i * 34, -124], [-44 + i * 32, -142]]), 5, HL, { t0: 0.5, t1: 0.5 });
    for (const s of [-1, 1]) { eye(G, s * 38, -8, s, { w: 20, h: 14, close: o.close ?? 0.5, look: [o.lookX ?? 9, 8], ir: 10, iris: '#4a5a2c', lidW: 7, under: S.d }); G.save().move(s * 40, -38).rot(s * 0.05).fill(spl([[-30, 4, 1], [-10, -10], [18, -9], [32, 4, 1], [10, 5]], true), HD).restore(); }
    G.fill(blob([-9, -14], [9, -14], [14, 14], [26, 32], [16, 46], [-16, 46], [-26, 32], [-14, 14]), W.crime ? S.d : S.f).line(spl([[-22, 36], [-14, 45], [-4, 42]]), 4.5, INK).line(spl([[22, 36], [14, 45], [4, 42]]), 4.5, INK);
    W.farSide(G, [face, beard, hair, blob([92, -16], [114, -24], [122, 8], [108, 40], [92, 38])], 1);
  }
  function big(G, o = {}) {
    const S = SK.b;
    for (const s of [-1, 1]) G.block(tube([[s * 118, -900], [s * 112, -460], [s * 108, -50]], [210, 176, 150], { cap1: 0 }).outline(), s < 0 ? '#3d5fae' : '#2b4482', { edge: 2 });
    shoe(G, -112, -14, 1.15, '#fff3dc', '#d9b98a'); shoe(G, 112, -14, -1.15, '#fff3dc', '#d9b98a');
    const body = spl([[-96, -1520], [-240, -1470], [-306, -1350], [-314, -1120], [-300, -900], [-270, -800, 1], [270, -800, 1], [300, -900], [314, -1120], [306, -1350], [240, -1470], [96, -1520], [0, -1500]], true);
    G.block(body, BIG.c, { edge: 3 }).shade(body, spl([[180, -1520], [196, -1250], [170, -1000], [196, -780]]), [[480, -780], [480, -1520]], BIG.d, { L: 48, gap: 22, dir: 1, seed: 83 });
    G.fill(rr(-272, -850, 544, 60, 18), BIG.d).cuts(body, [[-236, -1290, 190, 1.55, 17], [-268, -1040, 150, 1.6, 13]], BIG.l);
    G.fill(spl([[-150, -1030, 1], [-120, -1090], [120, -1090], [150, -1030, 1], [176, -880, 1], [-176, -880, 1]], true), BIG.d).line(spl([[-150, -1028], [-172, -884]]), 7, '#8f4f06').line(spl([[150, -1028], [172, -884]]), 7, '#8f4f06');
    G.block(spl([[-128, -1530], [-150, -1450], [0, -1380], [150, -1450], [128, -1530], [0, -1490]], true), BIG.d, { edge: 2 });
    for (const s of [-1, 1]) G.line(spl([[s * 40, -1410], [s * 46, -1330], [s * 38, -1240]]), 11, PAPER, { t0: 0, t1: 0 });
    G.save().move(6, -1620).rot(0.09); bigHead(G, o); G.restore();
    // his right arm down with a drink, his left hand holding the phone up by his face
    sleeve(G, [-236, -1384], [-318, -1120], [-226, -962], 152, BIG, { cuff: 0.07, cuffC: '#8f4f06', seed: 84 });
    G.save().move(-150, -960).rot(0.06); G.block([[-46, -96], [46, -96], [36, 84], [-36, 84]], '#e8352e', { edge: 2 }).fill([[-46, -96], [46, -96], [44, -70], [-44, -70]], PAPER).fill(rr(4, -190, 13, 100, 5), PAPER).cuts(null, [[-24, 0, 90, 1.5, 9]], '#ff7a6b'); wrap(G, S, { reach: 34, x0: -52, w: 28 }); G.restore();
    sleeve(G, [236, -1384], [336, -1128], [212, -1366 + (o.bob ?? 0)], 152, BIG, { cuff: 0.08, cuffC: '#8f4f06', seed: 85 });
    G.save().move(120, -1400 + (o.bob ?? 0)).rot(-0.08); phone(G, '#14b8ac', { w: 92, h: 180 }); G.scl(-1, 1); wrap(G, S, { reach: 26, x0: -60, w: 30 }); G.restore();
  }

  // ---- the old lady: a white perm, red glasses, a phone at arm's length and one finger to work it. 1580 mm
  const GRAN = { c: '#14b8ac', d: '#0a7c78', l: '#7fe6d8' };
  function granHead(G, o = {}) {
    const S = SK.a, wv = '#fffaf0', wd = '#cdbbe0';
    const puff = []; for (let i = 0; i < 13; i++) { const a = Math.PI * 0.86 + i / 12 * Math.PI * 1.28; puff.push([Math.cos(a) * 108, -30 + Math.sin(a) * 112]); }
    G.save().move(-2.5, -2); for (const [x, y] of puff) G.fill(ell(x, y, 40, 38), PAPER); G.restore();
    for (const [x, y] of puff) G.fill(ell(x, y, 40, 38), wv); G.fill(ell(0, -50, 104, 100), wv);
    puff.forEach(([x, y], i) => G.line(ell(x, y, 22, 20, 0, i, i + 4, 18), 5, wd, { t0: 0.4, t1: 0.4 }));
    const face = blob([0, -98], [56, -92], [86, -46], [90, 10], [82, 62], [50, 102], [0, 116], [-50, 102], [-82, 62], [-90, 10], [-86, -46], [-56, -92]);
    G.block(face, S.c, { edge: 2 }).shade(face, spl([[66, -100], [76, -30], [66, 20], [78, 60], [50, 104]]), [[150, 104], [150, -100]], S.d, { L: 12, gap: 10, dir: 1, seed: 91 });
    for (const [x, y] of [[-66, -76], [-26, -94], [20, -96], [62, -78]]) G.fill(ell(x, y, 28, 24), wv).line(ell(x, y, 15, 12, 0, 0.5, 4, 14), 4.5, wd);
    for (const s of [-1, 1]) { if (!W.crime) G.fill(ell(s * 54, 50, 22, 15), S.f); eye(G, s * 36, 6, s, { w: 19, h: 15, close: o.close ?? 0.42, look: [-3, 8], ir: 9, iris: '#3b6ea8', lidW: 6 }); G.line(spl([[s * 14, -34], [s * 36, -44], [s * 58, -34]]), 5, wd); }
    for (const s of [-1, 1]) { const o1 = spl([[s * 8, -14, 1], [s * 40, -24], [s * 80, -30, 1], [s * 74, 8], [s * 44, 34], [s * 14, 22]], true), o2 = spl([[s * 14, -8], [s * 40, -16], [s * 70, -19], [s * 66, 6], [s * 42, 26], [s * 19, 16]], true); G.fills([o1, o2.slice().reverse()], '#e8352e', 'evenodd'); }
    G.line([[-10, -4], [10, -4]], 7, '#e8352e', { t0: 0, t1: 0 });
    G.fill(blob([-7, 10], [7, 10], [17, 36], [0, 48], [-17, 36]), W.crime ? S.d : S.f).line(spl([[-13, 40], [0, 47], [13, 40]]), 4, S.d);
    mouth(G, 0, 78, { w: 20, h: o.open ?? 9, round: 0.6, up: 2, lip: '#e8352e', teeth: 0 });
    for (const s of [-1, 1]) G.line(spl([[s * 34, 62], [s * 42, 76], [s * 36, 90]]), 3.4, S.d).fill(ell(s * 90, 58, 9, 9), '#fffaf0');
    W.farSide(G, [face, ell(0, -50, 104, 100), ...puff.map(([x, y]) => ell(x, y, 40, 38))], 0.92);
  }
  function gran(G, o = {}) {
    const S = SK.a;
    for (const s of [-1, 1]) G.fill(tube([[s * 62, -380], [s * 60, -60]], [76, 62], { cap1: 0 }).outline(), s < 0 ? S.c : S.d);
    shoe(G, -62, -14, 1, INK, INK); shoe(G, 62, -14, -1, INK, INK);
    const dress = spl([[-150, -1000], [-196, -700], [-214, -350, 1], [214, -350, 1], [196, -700], [150, -1000]], true);
    G.block(dress, '#ff7fa3', { edge: 2 }); G.clip(dress, () => { for (let i = 0; i < 26; i++) { const x = -190 + hash(i * 7) * 380, y = -980 + hash(i * 13 + 3) * 620; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + i; G.fill(ell(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 10, 10), PAPER); } G.fill(ell(x, y, 8, 8), '#ffc21a'); } });
    G.fill([[-90, -1280], [90, -1280], [120, -980], [-120, -980]], '#fffaf0');
    const cardi = spl([[-80, -1290], [-170, -1250], [-204, -1150], [-200, -960], [-212, -720, 1], [-60, -700, 1], [-30, -1000], [0, -1220, 1], [30, -1000], [60, -700, 1], [212, -720, 1], [200, -960], [204, -1150], [170, -1250], [80, -1290], [0, -1270]], true);
    G.block(cardi, GRAN.c, { edge: 3 }).shade(cardi, spl([[118, -1300], [122, -1100], [106, -900], [130, -690]]), [[320, -690], [320, -1300]], GRAN.d, { L: 36, gap: 18, dir: 1, seed: 92 });
    G.fill(spl([[-34, -1310, 1], [-36, -1262], [0, -1226, 1], [36, -1262], [34, -1310, 1]], true), S.d);
    G.line(spl([[-52, -1262], [-26, -1214], [0, -1200], [26, -1214], [52, -1262]]), 15, '#fffaf0', { t0: 0, t1: 0 });
    G.save().move(0, -1400).rot(-0.03).move(0, 4); granHead(G, o); G.restore();
    // the phone held well out in front; the other hand pecks at it
    sleeve(G, [-148, -1196], [-226, -980], [-134, -1034 + (o.bob ?? 0)], 100, GRAN, { cuff: 0.07, cuffC: GRAN.d, seed: 93 });
    G.save().move(-40, -1040 + (o.bob ?? 0)).rot(0.05); phone(G, '#ffc21a', { w: 96, h: 178 }); wrap(G, S, { reach: 22, x0: -60, w: 25 }); G.restore();
    sleeve(G, [148, -1196], [246, -996], [158, -1022], 100, GRAN, { cuff: 0.07, cuffC: GRAN.d, seed: 94 });
    G.save().move(150, -1020).rot(Math.PI + 0.12 + (o.peck ?? 0) * 0.12).scl(1, -1);
    G.fill(blob([-10, -28], [36, -42], [80, -40], [96, 0], [78, 38], [36, 40], [-10, 28]), S.c); for (const y of [-6, 14]) G.line(spl([[62, y], [84, y + 2], [94, y + 1]]), 4.5, S.d); finger(G, [[62, -28], [110, -34], [150, -30]], 23, S, { nail: true }); G.restore();
  }

  // ---- the seller, his back to us: a paper hat, headphones, a stripy apron's strings; his phone propped up, playing a match
  function seller(G, o = {}) {
    const S = SK.b, b = o.bob ?? 0;
    const coat = spl([[-90, -40], [-190, -4], [-236, 90], [-250, 420, 1], [250, 420, 1], [236, 90], [190, -4], [90, -40], [0, -26]], true);
    G.block(coat, '#ffd7e4', { edge: 0 }); G.clip(coat, () => { for (let i = -7; i <= 7; i++) G.fill([[i * 36 - 9, -60], [i * 36 + 9, -60], [i * 40 + 10, 430], [i * 40 - 10, 430]], '#ff5d8f'); });
    G.shade(coat, spl([[120, -50], [130, 120], [110, 420]]), [[400, 420], [400, -50]], '#c9366b', { L: 34, gap: 16, dir: 1, seed: 101 });
    G.line(spl([[-74, -34], [-30, 90], [0, 196]]), 26, '#fffaf0', { t0: 0, t1: 0 }).line(spl([[74, -34], [30, 90], [0, 196]]), 26, '#fffaf0', { t0: 0, t1: 0 }).line(spl([[-240, 236], [0, 200], [240, 236]]), 24, '#fffaf0', { t0: 0, t1: 0 });
    for (const s of [-1, 1]) G.block(spl([[0, 200, 1], [s * 50, 160], [s * 84, 186], [s * 60, 226]], true), '#fffaf0', { edge: 0 }).line(spl([[s * 6, 206], [s * 34, 270], [s * 30, 330]]), 20, '#fffaf0', { t0: 0, t1: 0.2 }).line(spl([[s * 12, 200], [s * 44, 192]]), 5, '#d6c3e6');
    G.save().move(0, -120).rot(Math.sin(b) * 0.05);
    G.fill(rr(-46, 40, 92, 70, 20), S.d);
    for (const s of [-1, 1]) G.fill(ell(s * 92, 4, 20, 30), S.c);
    G.fill(rr(-44, 20, 88, 104, 18), S.c).fill(rr(6, 20, 38, 104, 12), S.d);
    const skull = blob([0, -128], [66, -114], [94, -52], [90, 14], [62, 58], [0, 70], [-62, 58], [-90, 14], [-94, -52], [-66, -114]);
    G.fill(skull, '#8a3a1c').shade(skull, spl([[46, -130], [56, -30], [40, 74]]), [[140, 74], [140, -130]], '#5c2414', { L: 16, gap: 10, dir: 1, seed: 102 }); for (let i = 0; i < 7; i++) { const x = -72 + i * 24; G.line(spl([[x, -60], [x * 0.8, -10], [x * 0.16, 14]]), 5.5, '#c46a3c', { t0: 0.5, t1: 0.3 }); }
    G.save().move(0, 14).rot(0.12 * Math.sin(b * 1.0 + 0.8)); const pt = spl([[-10, -2, 1], [-30, 40], [-24, 110], [-6, 170], [10, 190, 1], [22, 120], [28, 46], [10, -2, 1]], true); G.block(pt, '#8a3a1c', { edge: 1.4 }).line(spl([[-6, 20], [-8, 90], [6, 160]]), 5, '#c46a3c').line(spl([[10, 24], [10, 90]]), 4, '#5c2414'); G.fill(rr(-19, -14, 38, 24, 9), '#ffc21a'); G.restore();
    // the paper hat and the headphones over it
    G.block(spl([[-90, -70, 1], [-80, -176, 1], [0, -214], [84, -176, 1], [92, -70, 1], [0, -52]], true), '#fffaf0', { edge: 0 }).line(spl([[-60, -150], [-6, -172], [60, -152]]), 6, '#d6c3e6').fill(spl([[-90, -84, 1], [0, -66], [92, -84, 1], [90, -62, 1], [0, -44], [-88, -62, 1]], true), '#e8352e');
    G.fills([spl([[-112, 10, 1], [-116, -80], [-60, -166], [0, -180], [60, -166], [116, -80], [112, 10, 1], [94, 10, 1], [96, -74], [50, -148], [0, -160], [-50, -148], [-96, -74], [-94, 10, 1]], true)], '#14b8ac');
    for (const s of [-1, 1]) G.fill(rr(s * 104 - 24, -26, 48, 74, 20), '#0c8c88').cuts(null, [[s * 104 - 8, 6, 40, 1.57, 7]], '#7fe6d8');
    G.restore();
  }

  // ---- the dog: enormous, shaggy, kind. From the front, sitting; the frame's origin is between its eyes. o: look, tongue, tilt, sticker
  const DOG = { c: '#fff3dc', d: '#dcb98a', b: '#b0632c', bd: '#7a3a17', bl: '#d98a4d' };
  function fur(G, line, L, w, col, seed, lean = 0) { const p = P.even(line, 60), n = Math.max(3, Math.round(p.len / (w * 1.05))), q = P.even(line, n), out = []; for (let i = 0; i <= n; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], g = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2 + lean, k = L * (0.65 + 0.6 * hash(i * 53 + seed * 17)); out.push(P.gouge(q[i][0] + Math.cos(g) * k * 0.36, q[i][1] + Math.sin(g) * k * 0.36, k, g, w * 1.5)); } G.fills(out, col); }
  function dogHead(G, o = {}) {
    const lk = o.look || [0, 0];
    // the ruff, the ears, the skull
    G.save().move(-3, -2.5).fill(blob([0, -150], [110, -130], [170, -30], [190, 110], [150, 250], [0, 300], [-150, 250], [-190, 110], [-170, -30], [-110, -130]), PAPER).restore();
    const ruff = blob([0, -146], [110, -126], [166, -30], [186, 110], [146, 246], [0, 296], [-146, 246], [-186, 110], [-166, -30], [-110, -126]);
    G.fill(ruff, DOG.c); fur(G, spl([[-150, 210], [-70, 268], [0, 280], [70, 268], [150, 210]]), 60, 20, DOG.d, 3); fur(G, spl([[-150, 130], [-70, 196], [0, 212], [70, 196], [150, 130]]), 50, 18, DOG.d, 5);
    for (const s of [-1, 1]) { const ear = spl([[s * 62, -122, 1], [s * 140, -136], [s * 196, -60], [s * 206, 60], [s * 176, 130], [s * 134, 80], [s * 112, -10]], true); G.block(ear, DOG.b, { edge: s < 0 ? 2.5 : 0 }); G.clip(ear, () => fur(G, spl([[s * 118, 6], [s * 160, 60], [s * 196, 40]]), 56, 17, DOG.bd, 7 + s)); G.clip(ear, () => fur(G, spl([[s * 100, -96], [s * 140, -60], [s * 180, -50]]), 50, 14, DOG.bl, 11 + s)); }
    const skull = blob([0, -146], [74, -132], [122, -70], [128, 6], [104, 60], [0, 90], [-104, 60], [-128, 6], [-122, -70], [-74, -132]);
    G.fill(skull, DOG.b); G.clip(skull, () => { G.fill(spl([[-26, -160, 1], [-14, -60], [-52, 40], [0, 100], [52, 40], [14, -60], [26, -160, 1]], true), DOG.c); fur(G, spl([[-120, -30], [-86, 30], [-60, 60]]), 46, 14, DOG.bd, 21); fur(G, spl([[60, 60], [86, 30], [120, -30]]), 46, 14, DOG.bd, 22); fur(G, spl([[-96, -110], [-60, -90], [-34, -84]]), 44, 13, DOG.bl, 23); fur(G, spl([[34, -84], [60, -90], [96, -110]]), 44, 13, DOG.bl, 24); });
    // the muzzle, the tongue, the nose
    if (o.lap > 0.02) { const L = o.lap; G.fill(tube(spl([[10, 116], [lerp(30, 92, L), lerp(150, 122, L)], [lerp(24, 150, L), lerp(178, 84, L)]]), [44, 42, 34], {}).outline(), '#f2607d').line(spl([[16, 124], [lerp(30, 90, L), lerp(152, 124, L)], [lerp(26, 134, L), lerp(172, 92, L)]]), 5, '#c93a5a'); }
    else if (o.tongue !== 0 && !W.crime) G.fill(spl([[-22, 118, 1], [-26, 168], [0, 196 + (o.tongue ?? 1) * 6 + 9 * Math.sin((W.now ?? 0) * 17)], [26, 168], [22, 118, 1]], true), '#f2607d').line([[0, 126], [0, 178]], 5, '#c93a5a');
    const muz = blob([0, 6], [48, 16], [84, 54], [78, 104], [38, 126], [0, 118], [-38, 126], [-78, 104], [-84, 54], [-48, 16]);
    G.block(muz, DOG.c, { edge: 2 }); G.clip(muz, () => { fur(G, spl([[26, 118], [60, 104], [84, 70]]), 36, 12, DOG.d, 31); fur(G, spl([[-84, 70], [-60, 104], [-26, 118]]), 36, 12, DOG.d, 32); });
    G.line(spl([[0, 62], [0, 96], [-22, 116], [-52, 110]]), 7, INK, { t0: 0, t1: 0.4 }).line(spl([[0, 96], [22, 116], [52, 110]]), 7, INK, { t0: 0.1, t1: 0.4 });
    for (const s of [-1, 1]) for (const [x, y] of [[36, 76], [52, 88], [48, 68]]) G.fill(ell(s * x, y, 3.6, 3.6), DOG.bd);
    const nose = blob([0, 16], [34, 18], [42, 34], [26, 56], [0, 64], [-26, 56], [-42, 34], [-34, 18]); G.fill(nose, INK).cuts(null, [[-10, 27, 30, -0.1, 8]], '#8a7ba8');
    if (o.cream) { G.save().move(6, 22).scl(o.cream); G.fill(blob([-40, 6], [-26, -14], [2, -20], [30, -12], [44, 8], [30, 26], [12, 22], [4, 40], [-8, 24], [-28, 24]), '#ff8fb4').cuts(null, [[-14, -4, 26, -0.3, 6], [10, 4, 18, 0.2, 5]], '#ffd0de'); G.restore(); }
    for (const s of [-1, 1]) { const x = s * 56, y = -34; G.fill(ell(x, y, 25, 26), '#1c0d20').fill(ell(x + lk[0], y + lk[1], 19, 20), '#4a2417').fill(ell(x + lk[0], y + lk[1], 11, 12), '#1c0d20').fill(ell(x - 8 + lk[0] * 0.6, y - 9 + lk[1] * 0.6, 7, 7), '#fffaf0').line(spl([[s * 34, -74 - (o.brows ?? 0) * 8], [s * 58, -84 - (o.brows ?? 0) * 10], [s * 82, -68]]), 11, DOG.bd, { t0: 0.3, t1: 0.5 }); }
  }
  function dog(G, o = {}) {                                   // the whole dog, sitting; origin on the ground; eyes about 950 mm up
    const chest = spl([[-120, -760], [-190, -560], [-214, -300], [-190, -40], [-120, 0, 1], [120, 0, 1], [190, -40], [214, -300], [190, -560], [120, -760]], true);
    G.block(spl([[-150, -320], [-290, -220], [-300, -60], [-230, 0, 1], [230, 0, 1], [300, -60], [290, -220], [150, -320]], true), DOG.b, { edge: 3 });
    G.block(chest, DOG.c, { edge: 3 }); fur(G, spl([[-150, -470], [0, -400], [150, -470]]), 90, 26, DOG.d, 41); fur(G, spl([[-130, -300], [0, -240], [130, -300]]), 80, 24, DOG.d, 42);
    for (const s of [-1, 1]) { G.block(tube([[s * 84, -330], [s * 88, -150], [s * 90, -36]], [104, 92, 104], {}).outline(), DOG.c, { edge: 2 }); for (const dx of [-22, 4, 30]) G.line([[s * 88 + dx, -30], [s * 88 + dx, 8]], 6, DOG.bd, { t0: 0.6, t1: 0 }); }
    G.save().move(0, -950).rot(o.tilt ?? 0); dogHead(G, o); if (o.sticker) W.sticker(G, 4, -92, 46, o.sticker, { rot: 0.12 }); G.restore();
  }
  Object.assign(W, { shoe, phone, MUM, mum, mumHead, BIG, big, bigHead, GRAN, gran, granHead, seller, DOG, dog, dogHead, fur });
})();
// ---------------------------------------------------------------------------------------------------------- whole bodies
(() => {
  const { TAU, clamp, lerp, mix2, spl, blob, ell, rr, tube, bent, elbow, comb, hash, PAPER, INK } = P;
  const { SK, TH, PW, KID, TM, KJ, HAIR2, eye, mouth, finger, wrap, shush, sleeve, handAt, HANDS, coin, coinHand, word, stripes, shoe } = W;
  const JK = { c: TH.jc, d: TH.jd, l: TH.jl }, TR = { c: TH.tr, d: TH.trD, l: null };

  // ------------------------------------------------------------------ props he carries
  // the money tin, its lid not quite shut on the notes. Origin: the middle of its base. open 0..1; coins: none here
  function tin(G, o = {}) {
    const w = o.w ?? 300, h = o.h ?? 170, x = -w / 2;
    if (o.notes !== false) for (const [dx, r, c, d] of [[-70, -0.32, '#8fdc7a', '#3f9a4a'], [-18, 0.1, '#a8e892', '#3f9a4a'], [40, -0.12, '#8fdc7a', '#3f9a4a'], [84, 0.36, '#a8e892', '#3f9a4a']]) { G.save().move(dx, -h + 14).rot(r); G.block(rr(-34, -66, 68, 90, 5), c, { edge: 1.6 }).fill(ell(0, -30, 15, 15), d).fill(ell(0, -30, 9, 9), c).line([[-24, -58], [24, -58]], 5, d, { t0: 0, t1: 0 }); G.restore(); }
    const body = spl([[x, -h + 18, 1], [x + 8, 0, 1], [-x - 8, 0, 1], [-x, -h + 18, 1]], true);
    G.block(body, '#ffc21a', { edge: 2 }).shade(body, spl([[w * 0.22, -h], [w * 0.26, -h / 2], [w * 0.2, 6]]), [[w, 6], [w, -h]], '#d98a00', { L: 26, gap: 13, dir: 1, seed: 111 });
    G.block(rr(x - 8, -h - 2, w + 16, 34, 9), '#ffd95c', { edge: 1.6 }).fill(rr(x - 8, -h + 20, w + 16, 11, 5), '#d98a00');
    G.fill(rr(-26, -h + 18, 52, 46, 8), INK).fill(ell(0, -h + 34, 8, 8), '#ffd95c').fill([[-4, -h + 36], [4, -h + 36], [6, -h + 54], [-6, -h + 54]], '#ffd95c');
    if (o.handle !== false) G.fill(tube(spl([[-62, -h + 2], [-54, -h - 36], [0, -h - 48], [54, -h - 36], [62, -h + 2]]), 15, { cap0: 0, cap1: 0 }).outline(), INK);
    word(G, 'CASH', 0, -22, 64, INK, { fit: w - 60 });
  }
  // an ice cream: a waffle cone and a pink swirl. Origin: where a hand would hold it. lick 0..1 takes the top down
  function cone(G, o = {}) {
    const k = o.k ?? 1; G.save().scl(k); if (o.bare) G.move(0, -58);
    const c = spl([[-46, -52, 1], [0, 92, 1], [46, -52, 1]], true); G.block(c, '#e8a650', { edge: 1.6 });
    G.clip(c, () => { for (let i = -4; i < 5; i++) { G.line([[-70 + i * 26, -60], [i * 26 + 30, 100]], 5, '#b8701f', { t0: 0, t1: 0 }).line([[70 + i * 26, -60], [i * 26 - 30, 100]], 5, '#b8701f', { t0: 0, t1: 0 }); } });
    G.fill(rr(-54, -72, 108, 26, 10), '#f7c77d').fill(rr(-54, -56, 108, 10, 5), '#b8701f');
    if (o.bare) { G.fill(spl([[-54, -74, 1], [-44, -86], [-34, -70, 1], [-18, -80], [-4, -68, 1], [12, -84], [26, -70, 1], [42, -82], [54, -72, 1], [54, -60, 1], [-54, -60, 1]], true), '#ff8fb4').cuts(null, [[-30, -68, 26, 0.1, 5]], '#ffd0de'); G.restore(); return; }
    const L = o.lick ?? 0;
    const sw = spl([[-58, -72, 1], [-66, -92], [-50, -112], [-52, -128], [-30, -146], [-26, -164 + L * 16], [6, -190 + L * 40], [14, -170 + L * 26], [30, -150 + L * 6], [46, -132], [50, -112], [66, -94], [58, -72, 1]], true);
    G.block(sw, '#ff8fb4', { edge: 1.6 }).shade(sw, spl([[14, -196], [26, -140], [22, -100], [34, -66]]), [[90, -66], [90, -196]], '#e2557f', { L: 13, gap: 9, dir: 1, seed: 112 });
    G.line(spl([[-52, -112], [0, -98], [50, -114]]), 5.5, '#e2557f').line(spl([[-30, -146], [4, -134], [34, -148]]), 5, '#e2557f').cuts(null, [[-36, -100, 24, -0.4, 6], [-22, -132, 18, -0.5, 5]], '#ffd0de');
    G.save().move(26, -150).rot(0.5).block(rr(-10, -56, 20, 68, 4), '#f3cf86', { edge: 1.2 }).cuts(null, [[0, -42, 17, -0.6, 4], [0, -26, 17, -0.6, 4], [0, -10, 17, -0.6, 4]], '#b8701f').restore();
    G.restore();
  }

  // his loud trousers: orange, crossed with cream and plum, the pattern woven round each leg
  function checks(G, T) {
    const n = Math.round(T.len / 74); for (let i = 0; i < n; i++) { const a = (i + 0.18) / n, b = (i + 0.52) / n; G.fill(T.band(a, b, -1.1, 1.1, 5), 'rgba(255,243,220,0.72)'); }
    G.fill(T.band(0, 1, -0.62, -0.18, 24), 'rgba(255,243,220,0.72)').fill(T.band(0, 1, 0.32, 0.78, 24), 'rgba(255,243,220,0.72)');
    for (let i = 0; i < n; i++) { const a = (i + 0.76) / n; G.fill(T.band(a, a + 9 / T.len, -1.1, 1.1, 5), '#7a2b52'); }
    for (const v of [-0.88, 0.06]) G.fill(T.band(0, 1, v, v + 0.07, 24), '#7a2b52');
  }
  function trouser(G, H, K, A, w, o = {}) { return sleeve(G, H, K, A, w, TR, { wid: [w * 1.12, w * 1.04, w * 0.86, w * 0.72], pattern: () => { const L = Math.hypot(K[0] - H[0], K[1] - H[1]) || 1, H2 = [H[0] - (K[0] - H[0]) / L * 120, H[1] - (K[1] - H[1]) / L * 120]; checks(G, tube(bent(H2, K, A, 0.45), [w * 1.12, w * 1.1, w * 1.02, w * 0.86, w * 0.72], { cap0: 0, cap1: 0 })); }, at: 0.42, tooth: 0.14, melt: o.melt ?? 0.05, fold: false, seed: o.seed ?? 113, side: o.side, r: 0.45, edge: o.edge }); }
  // a pointed two-tone shoe from the side, toe to the left; origin at the ankle, its sole about 58 below
  function spat(G, x, y, a = 0, k = 1) {
    G.save().move(x, y).rot(a).scl(k); const p = spl([[-26, -34, 1], [-40, 6], [-96, 24], [-150, 30], [-160, 46, 1], [-150, 58, 1], [44, 58, 1], [48, 14], [34, -34, 1]], true);
    G.block(p, INK, { edge: 1.6 }).fill(spl([[-26, -34, 1], [-44, 10], [-58, 26, 1], [-34, 44, 1], [40, 44, 1], [47, 14], [34, -34, 1]], true), PAPER).fill([[-160, 50], [-90, 58], [-150, 58]], '#5b4a78');
    for (let i = 0; i < 3; i++) G.fill(ell(6 - i * 9, -14 + i * 19, 4, 4), INK);
    G.cuts(null, [[-104, 36, 44, 0.08, 6]], '#8a7ba8').restore();
  }

  // ------------------------------------------------------------------ the thief from the front. Origin on the ground
  // o.head: thiefHead's options; o.tilt; o.right: 'up' (startled) | 'shush' | 'cone' ; o.left: 'tin' (tin under the arm, cone in that hand if o.cone)
  function thiefFront(G, o = {}) {
    const S = TH.sk, hx = o.hx ?? 0, hy = o.hy ?? 0;
    const FE = (cy, cx) => [-262 + cx * 0.3, -722 + cy * 0.45], FW = (cy, cx) => [-150 + cx, -902 + cy];      // o.fore: the elbow low, the forearm rising to the cone
    const upper = (cy, cx) => { const E = FE(cy, cx); sleeve(G, [-194, -1026], [-276 + cx * 0.15, (E[1] - 1026) / 2], E, 126, JK, { seed: 117, fold: false }); };
    const fore = (cy, cx) => { const E = FE(cy, cx), Q = FW(cy, cx); sleeve(G, E, mix2(E, Q, 0.5), Q, 118, JK, { cuff: 0.20, cuffC: PAPER, seed: 118, melt: 0, fold: false }); };
    if (o.only !== 'sleeve' && o.only !== 'cone') {
    for (const s of [-1, 1]) { trouser(G, [s * 78, -720], [s * 96, -370], [s * 88, -70], 176, { seed: 114 + s }); G.save().move(s * 92, -18).scl(s, 1); const p = spl([[-40, -60, 1], [-48, -14], [-36, 22], [6, 34], [44, 22], [48, -20], [36, -60, 1]], true); G.block(p, INK, { edge: 1.6 }).fill(spl([[-40, -60, 1], [-46, -26], [0, -10], [46, -30], [36, -60, 1]], true), PAPER).restore(); }
    const jk = spl([[-70, -1120], [-172, -1092], [-226, -1000], [-236, -840], [-216, -640, 1], [216, -640, 1], [236, -840], [226, -1000], [172, -1092], [70, -1120], [0, -1108]], true);
    G.block(jk, JK.c, { edge: 3 }).shade(jk, spl([[136, -1120], [150, -960], [134, -800], [150, -630]]), [[330, -630], [330, -1120]], JK.d, { L: 34, gap: 15, dir: 1, seed: 115 });
    G.fill(spl([[-54, -1118, 1], [54, -1118, 1], [60, -900], [27, -790], [0, -746, 1], [-27, -790], [-60, -900]], true), '#ffd95c').fill([[-44, -1118], [44, -1118], [0, -960]], PAPER);
    for (let i = 0; i < 3; i++) G.fill(ell(0, -930 + i * 58, 9, 9), INK);
    for (const s of [-1, 1]) G.block(spl([[s * 60, -1128, 1], [s * 122, -1092, 1], [s * 118, -1000, 1], [s * 84, -986, 1], [s * 26, -756, 1], [s * 46, -900]], true), s < 0 ? '#2cba6c' : JK.c, { edge: 1.6 }).line([[s * 122, -1092], [s * 118, -1000], [s * 84, -986], [s * 26, -756]], 5, JK.d, { t0: 0, t1: 0.1 });
    G.line([[0, -750], [5, -640]], 6, JK.d, { t0: 0, t1: 0 }).fill(ell(20, -706, 10, 10), INK);
    G.cuts(jk, [[-196, -960, 110, 1.62, 14], [-190, -780, 90, 1.7, 11]], JK.l);
    // neckerchief, knotted
    G.fill(spl([[-52, -1150, 1], [-58, -1118], [0, -1084], [58, -1118], [52, -1150, 1]], true), S.d);
    const left = () => {                                   // his left arm, on our right: hugging the tin, or up at his lips
      if (o.left === 'shush') {
        if (o.tin !== false) { G.save().move(206, -790).rot(-0.12); tin(G, { w: 230, h: 146, handle: false }); G.restore(); }
        const li = o.lift ?? 1, tip = [lerp(150, hx, li), lerp(-980, -1285 + hy + 84, li)]; sleeve(G, [194, -1026], mix2([330, -850], [286, -826], li), [tip[0] - 8, tip[1] + 256], 126, JK, { cuff: 0.1, cuffC: PAPER, seed: 116 });
        G.save().move(tip[0], tip[1]).rot(-0.02).scl(-1, 1); shush(G, S); G.restore(); return;
      }
      sleeve(G, [194, -1026], [318, -838], [232, -716], 128, JK, { cuff: 0.09, cuffC: PAPER, seed: 116 });
      if (o.tin !== false) { G.save().move(104, -742).rot(-0.07); tin(G, { w: 266, h: 176, notes: true, handle: false }); G.restore(); }
      G.save().move(196, -742).rot(0.10).scl(-1, 1); wrap(G, S, { reach: 40, x0: -44, w: 26 }); G.restore();
    };
    const right = () => {                                  // his right arm, on our left
      if (o.right === 'shush') {
        const tip = [hx + 2, -1285 + hy + 66]; sleeve(G, [-194, -1026], [-268, -842], [tip[0] + 6, tip[1] + 262], 126, JK, { cuff: 0.1, cuffC: PAPER, seed: 117 });
        G.save().move(tip[0], tip[1]).rot(0.02); shush(G, S); G.restore();
      } else if (o.right === 'cone') {
        const cy = o.coneY ?? 0, cx = o.coneX ?? 0; if (o.fore) { upper(cy, cx); fore(cy, cx); } else sleeve(G, [-194, -1026], [-306 + cx * 0.3, -850 + cy * 0.6], [-206 + cx, -914 + cy], 126, JK, { cuff: 0.09, cuffC: PAPER, seed: 117 });
        G.save().move(-146 + cx, -962 + cy); cone(G, { k: 0.92, lick: o.lick, bare: o.bare }); wrap(G, S, { reach: 26, x0: -52, w: 25 }); G.restore();
      } else { sleeve(G, [-194, -1026], [-272, -822], [-236, -592], 126, JK, { cuff: 0.08, cuffC: PAPER, seed: 117 }); handAt(G, 'rest', [-236, -592], 1.4, S, 1, -1); }
    };
    if (o.left !== 'shush') left(); if (o.right !== 'shush' && o.only !== 'body') right();
    for (const s of [-1, 1]) G.block(spl([[s * 6, -1082, 1], [s * 40, -1066], [s * 58, -1006, 1], [s * 22, -1020, 1]], true), s < 0 ? TH.sc : TH.scD, { edge: 1.2 });
    G.block(spl([[-74, -1136, 1], [-50, -1090], [0, -1066], [50, -1090], [74, -1136, 1], [40, -1108], [0, -1098], [-40, -1108]], true), TH.sc, { edge: 1.6 }).fill(ell(0, -1078, 19, 16), TH.sc).line(spl([[-12, -1086], [0, -1070], [12, -1086]]), 4.5, TH.scD);
    G.save().move(hx, -1285 + hy).rot(o.tilt ?? 0); W.thiefHead(G, o.head || {}); G.restore();
    if (o.right === 'shush') right(); if (o.left === 'shush') left();
    } else { const cy = o.coneY ?? 0, cx = o.coneX ?? 0; if (o.only === 'sleeve') upper(cy, cx); else { fore(cy, cx); G.save().move(-146 + cx, -962 + cy); cone(G, { k: 0.92, lick: o.lick, bare: o.bare }); wrap(G, S, { reach: 26, x0: -52, w: 25 }); G.restore(); } }
  }

  // ------------------------------------------------------------------ the thief from the side, facing left. Origin on the ground under his hips
  // o.fa, o.fb: the near and the far ankle [x, y, foot angle]; o.lean; o.bob; o.head; o.near: 'tin' | 'reach' ; o.reachTo [x, y] ; o.cone: his far hand holds it to his mouth
  function thiefWalk(G, o = {}) {
    const S = TH.sk, by = o.bob ?? 0, lean = o.lean ?? 0.06, hip = [0, -742 - by];
    const leg = (A, w, far) => { const { E, W: Q } = elbow(hip, [A[0], A[1]], 366, 330, 1); trouser(G, [hip[0] + (far ? -6 : 6), hip[1]], E, Q, w, { seed: far ? 121 : 122 }); spat(G, Q[0], Q[1], A[2] || 0); };
    const fb = o.fb || [150, -78, 0.3], fa = o.fa || [-190, -64, -0.12];
    G.save(); leg(fb, 150, true); G.restore();
    G.save().move(hip[0], hip[1]).rot(-lean).move(-hip[0], -hip[1] - by);
    // the far arm, forward, with the cone at his moustache
    if (o.cone) { const H = o.coneAt || [-236, -1096]; sleeve(G, [-30, -1040], [-128, -868], [H[0] + 66, H[1] + 56], 112, { c: JK.d, d: '#0a4d2e' }, { cuff: 0.1, cuffC: '#d9c6a8', seed: 123 }); G.save().move(H[0], H[1]).rot(0.12); cone(G, { k: 0.92, lick: o.lick, bare: o.bare }); G.scl(-1, 1); wrap(G, S, { reach: 24, x0: -50, w: 24 }); G.restore(); }
    // the body: a round front, a short jacket with a tail
    const body = spl([[-34, -1108], [-108, -1060], [-158, -940], [-166, -820], [-132, -700, 1], [128, -660, 1], [156, -800], [140, -960], [96, -1070], [30, -1112]], true);
    G.block(body, JK.c, { edge: 3 }).shade(body, spl([[70, -1112], [84, -960], [70, -800], [86, -650]]), [[260, -650], [260, -1112]], JK.d, { L: 30, gap: 14, dir: 1, seed: 124 });
    G.fill(spl([[-104, -1064, 1], [-160, -940], [-168, -820], [-136, -704, 1], [-92, -704, 1], [-112, -860], [-84, -1000]], true), '#ffd95c').line(spl([[-90, -1066], [-84, -990], [-112, -860], [-92, -700]]), 7, JK.d, { t0: 0, t1: 0 }).cuts(body, [[-40, -960, 100, 1.5, 13], [-30, -800, 80, 1.5, 10]], JK.l);
    G.fill(spl([[-40, -1150, 1], [-60, -1100], [50, -1096], [48, -1150, 1]], true), S.d);
    G.block(spl([[-92, -1112, 1], [-80, -1072], [0, -1056], [84, -1080], [78, -1130, 1], [0, -1096]], true), TH.sc, { edge: 1.6 }).block(spl([[-92, -1108, 1], [-140, -1080], [-156, -1024, 1], [-106, -1046, 1]], true), TH.sc, { edge: 1.2 });
    G.save().move(o.hx ?? -24, -1285 + (o.hy ?? 0)).rot((o.tilt ?? 0) + lean); W.thiefSide(G, o.head || {}); G.restore();
    G.restore();
    G.save(); leg(fa, 172, false); G.restore();
    // the near arm over it all
    G.save().move(hip[0], hip[1]).rot(-lean).move(-hip[0], -hip[1] - by);
    if (o.near === 'reach') {                              // the near arm out across the counter: o.reachTo is where the wrist goes, o.pose the hand
      const Q = elbow([30, -1036], o.reachTo, 292, 286, o.elbowSide ?? -1), a = Math.atan2(Q.W[1] - Q.E[1], Q.W[0] - Q.E[0]);
      sleeve(G, [30, -1036], Q.E, Q.W, 128, JK, { cuff: 0.09, cuffC: PAPER, seed: 126 });
      G.save().move(Q.W[0], Q.W[1]).rot(a + (o.handRot ?? 0)).scl(1.12, -1.12); HANDS[o.pose || 'reach'](G, S, { spread: o.spread, curl: o.curl }); G.restore();
    } else if ((o.near || 'tin') === 'tin') { G.save().move(4, -800).rot(0.05); tin(G, { w: 256, h: 158, handle: false }); G.restore(); sleeve(G, [38, -1046], [150, -838], [-60, -812], 126, JK, { cuff: 0.09, cuffC: PAPER, seed: 125 }); G.save().move(-60, -812).rot(Math.PI - 0.1).scl(1, -1); HANDS.rest(G, S); G.restore(); }
    G.restore();
  }

  // ------------------------------------------------------------------ you, from outside at last: on a grown-up's chair, facing us. Origin on
  // the ground under the chair. o.up 0..1: both arms thrown up; o.swing: the feet; o.head; o.coin
  function kid(G, o = {}) {
    const S = KID.sk, up = o.up ?? 0, sw = o.swing ?? 0, held = o.hold && up > 0.02;
    // the legs hang over the edge: short, foreshortened, nowhere near the ground
    for (const s of [-1, 1]) {
      const a = Math.sin(sw + (s > 0 ? 1.9 : 0)) * 0.16, K = [s * 74, -432], F = [s * 78 + Math.sin(a) * 60, -432 + Math.cos(a) * 214];
      G.block(tube([[s * 60, -470], K, F], [116, 112, 84], { cap1: 0 }).outline(), KID.dn, { edge: 2 });
      G.shade(tube([[s * 60, -470], K, F], [116, 112, 84], { cap1: 0 }).outline(), [[s * 74 + 22, -500], [s * 78 + 22 + Math.sin(a) * 60, -200]], [[s * 74 + 140, -200], [s * 74 + 140, -500]], KID.dd, { L: 14, gap: 10, dir: 1, seed: 131 });
      G.fill(blob([s * 74 - 60, -452], [s * 74, -482], [s * 74 + 60, -452], [s * 74 + 52, -404], [s * 74, -388], [s * 74 - 52, -404]), KID.dn).line(spl([[s * 74 - 46, -404], [s * 74, -390], [s * 74 + 46, -404]]), 6, KID.dd).cuts(null, [[s * 74 - 20, -450, 44, -0.2, 8]], KID.dl);
      G.fill(tube([F, [F[0], F[1] + 26]], [70, 66], { cap0: 0, cap1: 0 }).outline(), PAPER);
      G.save().move(F[0], F[1] + 62).rot(-a * 1.2); const p = blob([0, -48], [44, -38], [52, 4], [34, 36], [0, 42], [-34, 36], [-52, 4], [-44, -38]); G.block(p, '#ffc21a', { edge: 2 }).shade(p, spl([[18, -54], [26, 0], [6, 48]]), [[70, 48], [70, -54]], '#d98a00', { L: 10, gap: 9, dir: 1, seed: 132 }).fill(spl([[-50, 12, 1], [0, 30], [50, 12, 1], [34, 38], [0, 46], [-34, 38]], true), PAPER).line(spl([[-18, -28], [0, -20], [18, -28]]), 6, PAPER).line(spl([[-20, -12], [0, -4], [20, -12]]), 6, PAPER); if (s > 0) G.line(spl([[16, -26], [44, -34], [52, -10], [44, 14]]), 5, PAPER, { t0: 0, t1: 0.4 }); G.restore();
    }
    // the jumper, the dungarees
    const body = spl([[-52, -786], [-112, -760], [-126, -660], [-122, -540], [-128, -448, 1], [128, -448, 1], [122, -540], [126, -660], [112, -760], [52, -786]], true);
    G.block(body, KJ.c, { edge: 2 }); G.clip(body, () => { for (let i = 0; i < 6; i++) G.fill(spl([[-150, -760 + i * 56, 1], [0, -748 + i * 56], [150, -760 + i * 56, 1], [150, -733 + i * 56, 1], [0, -721 + i * 56], [-150, -733 + i * 56, 1]], true), PAPER); });
    G.shade(body, spl([[76, -790], [88, -640], [76, -440]]), [[180, -440], [180, -790]], KJ.d, { L: 16, gap: 11, dir: 1, seed: 133 });
    const bib = spl([[-70, -668, 1], [70, -668, 1], [84, -560], [134, -520, 1], [136, -440, 1], [-136, -440, 1], [-134, -520, 1], [-84, -560]], true);
    G.block(bib, KID.dn, { edge: 2 }).shade(bib, spl([[60, -680], [66, -560], [80, -430]]), [[190, -430], [190, -680]], KID.dd, { L: 14, gap: 10, dir: 1, seed: 134 }).fill(rr(-36, -640, 72, 56, 8), KID.dl).line([[-36, -618], [36, -618]], 5, KID.dd, { t0: 0, t1: 0 });
    for (const s of [-1, 1]) { G.fill(tube([[s * 58, -656], [s * 66, -770]], 30, { cap0: 0, cap1: 0 }).outline(), KID.dn); G.fill(ell(s * 58, -650, 12, 12), '#ffc21a'); }
    G.fill(spl([[-34, -800, 1], [-36, -776], [0, -764], [36, -776], [34, -800, 1]], true), S.d);
    // the arms: resting on the knees with the coin, or up as high as they go
    const arm = (s) => {
      const A = [s * 96, -738], E = mix2([s * 168, -610], [s * 188, -858], up), H = mix2([s * 82, -500], [s * 214, -1046], up);
      sleeve(G, A, E, H, 78, KJ, { seed: 135 + s, gap: 10, wid: [84, 80, 74, 66], cuff: 0.09, cuffC: KJ.d });
      G.save().move(H[0], H[1]).rot(Math.atan2(H[1] - E[1], H[0] - E[0]));
      if (held) {                              // a fist closed on the edge of the page, thumb in front
        const f = s < 0 ? 1 : -1; G.fill(blob([-8, -24], [24, -35], [54, -34], [70, -10], [68, 16], [50, 32], [24, 34], [-8, 24]), S.c); for (const y of [-14, 2, 18]) G.line([[44, y * f], [69, y * f]], 4.4, S.d, { t0: 0.5, t1: 0 });
        if (s < 0 && o.coin) { G.save().move(60, -34); coin(G, 27); G.restore(); }
        finger(G, [[14, 22 * f], [40, 34 * f], [66, 24 * f]], 23, S, { nail: true });
      } else if (up > 0.5) { for (const [x, y, L, w, a] of [[54, -24, 40, 19, -0.3], [62, -7, 46, 20, -0.08], [60, 11, 42, 19, 0.14], [52, 26, 32, 17, 0.36]]) if (!(s < 0 && o.coin)) finger(G, [[x - 20, y], [x + Math.cos(a) * L, y + Math.sin(a) * L]], w, S); finger(G, [[14, s < 0 ? 24 : -24], [30, s < 0 ? 56 : -56]], 22, S); G.fill(blob([-8, -24], [28, -36], [62, -30], [68, 0], [62, 30], [28, 36], [-8, 24]), S.c).line(spl([[20, -12], [34, 0], [22, 14]]), 4, S.d); if (s < 0 && o.coin) { G.save().move(74, 0); coin(G, 31); G.restore(); for (const y of [-26, -8, 10]) finger(G, [[34, y], [62, y + 4]], 19, S); } }
      else { G.fill(blob([-8, -24], [26, -34], [58, -30], [68, 0], [56, 30], [26, 34], [-8, 24]), S.c); for (const y of [-14, 0, 14]) G.line([[40, y], [62, y]], 4, S.d); if (s < 0 && o.coin) { G.save().move(52, -30); coin(G, 31); G.restore(); finger(G, [[20, -16], [48, -14]], 21, S); } }
      G.restore();
    };
    if (!held && up <= 0.5) { arm(-1); arm(1); }
    G.save().move(0, -888 + (o.hy ?? 0)).rot(o.tilt ?? 0); W.kidHead(G, o.head || {}); G.restore();
    if (held) { G.save().move(0, lerp(560, 0, up)); o.hold(); G.restore(); }
    if (held || up > 0.5) { arm(-1); arm(1); }
  }
  // the chair: a grown-up's, painted turquoise. part 'back' goes behind you, 'seat' under you
  function chair(G, part) {
    const c = '#14b8ac', d = '#0a7c78';
    if (part === 'back') { for (const s of [-1, 1]) G.block(tube([[s * 178, 0], [s * 172, -470], [s * 184, -960]], 34, { cap0: 0 }).outline(), s < 0 ? c : d, { edge: 2 }); G.block(spl([[-190, -960, 1], [0, -996], [190, -960, 1], [186, -872, 1], [0, -904], [-186, -872, 1]], true), c, { edge: 2 }).block(rr(-176, -770, 352, 46, 8), c, { edge: 2 }); }
    else { for (const s of [-1, 1]) G.block(tube([[s * 196, 0], [s * 186, -430]], 38, { cap0: 0 }).outline(), s < 0 ? c : d, { edge: 2 }); G.fill(spl([[-186, -506, 1], [186, -506, 1], [226, -462, 1], [-226, -462, 1]], true), '#3fcfc3').block(rr(-226, -466, 452, 48, 12), c, { edge: 2 }).fill(rr(-226, -438, 452, 20, 8), d).fill(rr(-180, -210, 360, 26, 8), d); }
  }

  Object.assign(W, { tin, cone, checks, spat, thiefFront, thiefWalk, kid, chair });
})();
// ---------------------------------------------------------------------------------------------------------- the policewoman, whole; the tall man; two officers
(() => {
  const { TAU, clamp, lerp, mix2, spl, blob, ell, rr, tube, bent, elbow, comb, hash, PAPER, INK } = P;
  const { SK, PW, TM, HAIR2, eye, mouth, finger, wrap, sleeve, handAt, HANDS, word, shoe } = W;
  const NV = { c: PW.nv, d: PW.nd, l: PW.nl };

  function radio(G, o = {}) { G.block(rr(-34, -62, 68, 132, 12), INK, { edge: 1.6 }).fill(rr(-22, -46, 44, 30, 5), '#8fdc7a').fill(tube([[18, -60], [20, -176]], [15, 9], {}).outline(), INK).cuts(null, [[0, 6, 40, 0, 5], [0, 20, 40, 0, 5], [0, 34, 40, 0, 5]], '#6b5590').fill(ell(-14, 54, 6, 6), '#e8352e'); }
  // from the side, facing left: the same cap, curls and stud
  function copSide(G, o = {}) {
    const S = PW.sk, m = o.mh ?? 0, sm = o.smile ?? 0.5;
    for (let i = 0; i < 12; i++) { const x = 40 + (i % 4) * 26, y = -40 + Math.floor(i / 4) * 34; G.fill(ell(x, y, 24, 20), INK).line(ell(x, y, 13, 10, 0, i, i + 4, 16), 4, HAIR2); }
    const f = spl([[-30, -112], [30, -112], [70, -60], [62, 30], [46, 90, 1], [44, 150, 1], [-16, 150, 1], [-16, 122], [-54, 126], [-78, 112], [-80, 92], [-88, 80, 1], [-80, 74], [-92, 62, 1], [-84, 52], [-104, 36], [-84, 4], [-88, -30], [-78, -80]], true);
    G.block(f, S.c, { edge: 2 }).shade(f, spl([[40, -110], [34, -20], [24, 60], [-10, 118], [-20, 150]]), [[120, 150], [120, -110]], S.d, { L: 13, gap: 10, dir: 1, seed: 151 });
    G.fill(spl([[8, -84, 1], [60, -92], [92, -50], [84, 20], [58, 84, 1], [40, 60], [34, 10], [22, -20], [2, -40, 1]], true), INK); for (let i = 0; i < 4; i++) G.line(spl([[22 + i * 12, -64], [44 + i * 11, -20 + i * 6], [48 + i * 7, 40]]), 3.6, HAIR2, { t0: 0.4, t1: 0.6 });
    G.fill(ell(-44, 42, 22, 15), S.f).fill(blob([26, -6], [46, -12], [54, 14], [44, 38], [28, 36]), S.c).line(spl([[34, -2], [46, 2], [42, 22]]), 4, S.d).fill(ell(38, 42, 8, 8), PW.gold);
    if (!o.close) { const w = spl([[-80, 2, 1], [-70, -16], [-52, -16], [-38, 0, 1], [-54, 11], [-70, 11]], true); G.fill(w, '#fffaf0').clip(w, () => G.fill(ell(-66, -3, 10, 13), '#5a2c14').fill(ell(-67, -3, 6, 8), '#1c0d20').fill(ell(-70, -8, 3, 3), '#fffaf0')); G.line(spl([[-84, 0], [-70, -18], [-50, -17], [-34, -1]]), 7, INK, { t0: 0.1, t1: 0.35 }).line([[-82, -4], [-94, -12]], 4.5, INK, { t0: 0, t1: 0.9 }); } else G.line(spl([[-82, 0], [-62, 8], [-38, 0]]), 7, INK);
    G.line(spl([[-86, -34], [-64, -46], [-38, -36]]), 9, INK, { t0: 0.3, t1: 0.6 }).line(spl([[-96, 48], [-86, 52], [-80, 44]]), 4.5, '#4a2417');
    if (m > 0.03) G.fill(spl([[-92, 72, 1], [-70, 66], [-54, 74 - sm * 6, 1], [-66, 84 + m * 18], [-86, 82 + m * 18]], true), '#4a1024'); G.fill(spl([[-93, 64, 1], [-78, 66], [-58, 72 - sm * 6, 1], [-76, 78 - (m > 0.03 ? 4 : 0)], [-90, 74, 1]], true), '#d8483f').line(spl([[-90, 75], [-74, 78], [-54, 71 - sm * 8]]), 5, INK, { t0: 0.1, t1: 0.4 });
    const cr = spl([[-84, -84, 1], [-104, -130], [-84, -176], [-10, -204], [70, -194], [104, -150], [82, -76, 1], [0, -92]], true);
    G.block(cr, PW.nv, { edge: 2 }).shade(cr, spl([[36, -206], [48, -150], [40, -80]]), [[150, -80], [150, -206]], PW.nd, { L: 16, gap: 10, dir: 1, seed: 152 }).cuts(cr, [[-62, -160, 40, -0.5, 7]], PW.nl);
    G.fill(spl([[-88, -92, 1], [0, -108], [84, -86, 1], [82, -60, 1], [0, -80], [-88, -64, 1]], true), PW.nd); for (let i = 0; i < 8; i++) G.fill(ell(-48 + i * 17, -84 - 6 * Math.sin(i / 7 * 3.1), 3.4, 3.4), PAPER);
    G.fill(spl([[-84, -72, 1], [-128, -58], [-142, -44, 1], [-100, -48], [-60, -58, 1]], true), INK); G.save().move(-74, -112); const st = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? 14 : 20; st.push([Math.cos(a) * r * 0.7, Math.sin(a) * r]); } G.fill(st, PW.gold).restore();
  }
  // down on one knee, facing left. Origin on the ground under her
  function copKneel(G, o = {}) {
    const S = PW.sk;
    // the back leg folded under, the front knee up
    G.block(tube(bent([50, -540], [84, -86], [360, -70], 0.35), [220, 180, 146, 110], { cap1: 0 }).outline(), PW.nd, { edge: 2 }); G.block(spl([[330, -118, 1], [400, -110], [436, -50], [420, 0, 1], [330, 0, 1]], true), INK, { edge: 1.5 });
    const T = sleeve(G, [40, -520], [-226, -436], [-226, -70], 200, NV, { wid: [210, 186, 160, 120], seed: 153, fold: false }); void T;
    G.block(spl([[-290, -96, 1], [-170, -96, 1], [-164, 0, 1], [-352, 0, 1], [-366, -30], [-330, -52]], true), INK, { edge: 1.5 }).cuts(null, [[-300, -36, 60, 0.1, 7]], '#8a7ba8');
    const body = spl([[-60, -1040], [-128, -980], [-150, -820], [-140, -640], [-116, -470, 1], [168, -400, 1], [172, -640], [140, -880], [84, -1020], [20, -1048]], true);
    G.block(body, PW.nv, { edge: 3 }).shade(body, spl([[60, -1040], [74, -840], [60, -640], [80, -430]]), [[260, -430], [260, -1040]], PW.nd, { L: 32, gap: 15, dir: 1, seed: 154 }).fill([[-134, -566], [166, -532], [166, -478], [-126, -510]], INK).fill(rr(-134, -566, 46, 58, 6), PW.gold).fill(rr(-126, -552, 26, 30, 4), INK);
    G.clip(body, () => { G.fill([[-112, -1010], [-46, -1030], [-60, -900], [-140, -800], [-170, -860]], PW.shirt).fill([[-118, -978], [-98, -984], [-118, -850], [-146, -816], [-160, -850]], PW.nd); });
    G.fill(spl([[-62, -1040, 1], [6, -1008, 1], [-24, -960, 1], [8, -944, 1], [-136, -786, 1], [-122, -850, 1], [-66, -950, 1]], true), '#3358bd').line([[6, -1008], [-24, -960], [8, -944], [-136, -786]], 4.5, PW.nd, { t0: 0, t1: 0.1 });
    for (let i = 0; i < 3; i++) G.fill(ell(-120 + i * 3, -748 + i * 64, 9, 12), PW.gold).fill(ell(-118 + i * 3, -746 + i * 64, 5, 7), PW.goldD);
    G.fill(spl([[-40, -1080, 1], [-80, -1000, 1], [30, -1010, 1], [40, -1090, 1]], true), S.d).block(spl([[-46, -1072, 1], [-104, -1010, 1], [-96, -950, 1], [-30, -1020, 1], [44, -1030, 1], [40, -1084, 1]], true), PAPER, { edge: 1.2 });
    G.save().move(-20, -1204 + (o.hy ?? 0)).rot(o.tilt ?? 0.05); copSide(G, o); G.restore();
    sleeve(G, [36, -950], [92, -690], [-118, -546], 128, NV, { cuff: 0.08, cuffC: PW.nd, seed: 155 }); G.save().move(26, -930).scl(0.9); W.shoulderRadio(G); G.restore(); handAt(G, 'rest', [-118, -546], Math.PI - 0.30, S, 0.94, -1);
  }
  // standing, from the front. o.radio 0..1: the radio up to her mouth; o.m, o.look. Origin on the ground
  function copStand(G, o = {}) {
    const S = PW.sk, rd = o.radio ?? 0, pu = o.pageUp ?? 1;
    // o.page: a sheet held out by its bottom corner; o.pageUp 0..1 brings it, and the arm, out from behind her back
    const pageArm = () => {
      const PH = mix2([-40, -960], [-226, -1016], P.sstep(0, 1, pu)), r = lerp(-1.15, -0.07, pu), c = Math.cos(r), q = Math.sin(r), gx = 112, gy = 194;
      if (pu > 0.02) { G.save().move(PH[0] - (gx * c - gy * q), PH[1] - (gx * q + gy * c)).rot(r).scl(0.74); o.page(); G.restore(); }
      sleeve(G, [-172, -1360], mix2([-286, -1150], [-296, -1190], pu), PH, 118, NV, { cuff: 0.07, cuffC: PW.nd, seed: 158 }); G.save().move(PH[0] - 46, PH[1] - 8).rot(-0.12).scl(-1, 1); wrap(G, S, { reach: 10, x0: -46, w: 24 }); G.restore();
    };
    if (o.page && pu < 0.5) pageArm();
    for (const s of [-1, 1]) { sleeve(G, [s * 82, -880], [s * 92, -460], [s * 88, -70], 176, NV, { wid: [196, 176, 150, 132], seed: 156 + s, melt: 0.04, fold: false }); shoe(G, s * 90, -14, s < 0 ? 1.15 : -1.15, INK, INK); }
    const b = spl([[-70, -1452], [-176, -1424], [-214, -1330], [-196, -1120], [-184, -960], [-196, -820, 1], [196, -820, 1], [184, -960], [196, -1120], [214, -1330], [176, -1424], [70, -1452], [0, -1440]], true);
    G.block(b, PW.nv, { edge: 3 }).shade(b, spl([[120, -1450], [134, -1240], [112, -1040], [130, -810]]), [[340, -810], [340, -1450]], PW.nd, { L: 36, gap: 17, dir: 1, seed: 157 }).cuts(b, [[-172, -1260, 130, 1.62, 15]], PW.nl);
    G.fill(rr(96, -950, 60, 96, 10), '#5b4a78').fill(rr(-168, -950, 70, 74, 10), '#5b4a78'); G.save().move(0, -1612); W.uniform(G); G.restore();
    if (o.page && pu >= 0.5) pageArm(); if (!o.page) { const PH = [-190, -905]; sleeve(G, [-172, -1360], [-268, -1130], PH, 118, NV, { cuff: 0.07, cuffC: PW.nd, seed: 158 }); G.save().move(PH[0], PH[1]).rot(0.4).scl(0.95); HANDS.grip(G, S); G.restore(); }
    G.save().move(0, -1566 + (o.hy ?? 0)).rot(o.tilt ?? 0); W.copHead(G, o); G.restore();
    const H = mix2([190, -900], [96, -1452], rd), E = mix2([262, -1130], [292, -1190], rd);
    sleeve(G, [172, -1360], E, [H[0] + lerp(0, 34, rd), H[1] + lerp(0, 74, rd)], 118, NV, { cuff: 0.07, cuffC: PW.nd, seed: 159 });
    if (rd < 0.62) { G.save().move(156, -1352); W.shoulderRadio(G); G.restore(); }
    if (rd > 0.5) { G.save().move(H[0], H[1]).rot(-0.18); if (rd >= 0.62) radio(G); G.scl(-1, 1).move(0, 26); wrap(G, S, { reach: 16, x0: -46, w: 25 }); G.restore(); } else { G.save().move(H[0], H[1]).rot(1.7).scl(1, -1); HANDS.rest(G, S); G.restore(); }
  }

  // ------------------------------------------------------------------ the tall man: 2080 mm of him, a bunch of flowers, trousers that gave up early
  function flowers(G, o = {}) {
    const F = [[-52, -150, '#e8352e'], [0, -186, '#ff8fb4'], [52, -152, '#ffc21a'], [-28, -112, '#ff8fb4'], [30, -114, '#e8352e'], [0, -146, '#fffaf0']];
    for (const [x, y] of F) G.line(spl([[0, 60], [x * 0.4, y * 0.4], [x, y]]), 9, '#1fa35c', { t0: 0, t1: 0.1 });
    G.block(spl([[-74, -86, 1], [-20, -100], [0, -84], [22, -100], [76, -88, 1], [22, 70, 1], [-20, 70, 1]], true), '#bfe9ff', { edge: 1.6 }).line(spl([[-50, -80], [-16, 60]]), 5, '#7fbfe0', { t0: 0.1 }).line(spl([[48, -84], [14, 60]]), 5, '#7fbfe0', { t0: 0.1 }).fill(rr(-24, 14, 50, 18, 6), '#e8352e');
    for (const [x, y, c] of F) { for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + x; G.fill(ell(x + Math.cos(a) * 19, y + Math.sin(a) * 19, 15, 15), c); } G.fill(ell(x, y, 11, 11), c === '#ffc21a' ? '#b8701f' : '#ffc21a'); }
  }
  const CD = { c: TM.cd, d: TM.cdD, l: '#ffdf7a' }, TT = { c: TM.tr, d: TM.trD, l: '#a58ab8' };
  function tall(G, o = {}) {
    const S = TM.sk;
    const LG = 350; for (const s of [-1, 1]) { G.fill(tube([[s * 66, -200], [s * 66, -40]], 56, { cap1: 0 }).outline(), s < 0 ? '#e8352e' : '#a71c2c'); sleeve(G, [s * 62, -1090 - LG], [s * 76, -800], [s * 68, -180], 128, TT, { wid: [150, 132, 114, 104], seed: 161 + s, melt: 0.04, fold: false }); G.save().move(s * 68, -16).scl(s < 0 ? 1.1 : -1.1, 1.05); shoe(G, 0, 0, 1, '#7a3a17', '#4f1d14'); G.restore(); }
    G.move(0, -LG);
    const b = spl([[-52, -1748], [-126, -1716], [-156, -1620], [-148, -1400], [-150, -1180], [-154, -1020, 1], [154, -1020, 1], [150, -1180], [148, -1400], [156, -1620], [126, -1716], [52, -1748]], true);
    G.fill([[-60, -1740], [60, -1740], [70, -1030], [-70, -1030]], TM.sh).fill([[-13, -1700], [13, -1700], [20, -1300], [0, -1260], [-20, -1300]], '#e8352e');
    for (const s of [-1, 1]) G.block(spl([[s * 40, -1756, 1], [s * 126, -1716], [s * 156, -1620], [s * 148, -1400], [s * 150, -1180], [s * 154, -1020, 1], [s * 30, -1014, 1], [s * 26, -1500, 1]], true), s < 0 ? CD.c : '#dba015', { edge: s < 0 ? 3 : 0 });
    G.shade(b, spl([[96, -1748], [108, -1500], [92, -1250], [108, -1010]]), [[260, -1010], [260, -1748]], CD.d, { L: 26, gap: 15, dir: 1, seed: 163 }); for (let i = 0; i < 5; i++) G.fill(ell(-42, -1420 + i * 86, 10, 10), '#7a3a17');
    G.line(spl([[-28, -1500], [-30, -1250], [-28, -1020]]), 8, CD.d, { t0: 0, t1: 0 }).line(spl([[28, -1500], [30, -1250], [28, -1020]]), 8, CD.d, { t0: 0, t1: 0 }).cuts(b, [[-126, -1560, 130, 1.6, 12], [-120, -1240, 110, 1.6, 10]], CD.l);
    G.fill(spl([[-32, -1800, 1], [-34, -1748], [0, -1700, 1], [34, -1748], [32, -1800, 1]], true), S.d); for (const s of [-1, 1]) G.block(spl([[s * 34, -1768, 1], [s * 62, -1740, 1], [s * 34, -1680, 1], [s * 2, -1716, 1]], true), PAPER, { edge: 1 });
    G.save().move(0, -1890 + (o.hy ?? 0)).rot(o.tilt ?? 0); W.tallHead(G, o); G.restore();
    sleeve(G, [128, -1656], [196, -1370], [168, -1090], 96, CD, { cuff: 0.06, cuffC: CD.d, seed: 164 }); G.save().move(168, -1090).rot(1.62).scl(0.98, -0.98); HANDS.rest(G, S); G.restore();
    sleeve(G, [-128, -1656], [-214, -1390], [-70, -1300], 96, CD, { cuff: 0.06, cuffC: CD.d, seed: 165 });
    if (o.flowers !== false) { G.save().move(0, -1330).rot(0.08); flowers(G); wrap(G, S, { reach: 28, x0: -50, w: 23 }); G.restore(); }
    G.move(0, LG);
  }
  // the same man in profile, facing left, walking: what you see of him from one metre up. o.fa, o.fb: the ankles; o.bob; o.sticker: what it says
  function tallWalk(G, o = {}) {
    const S = TM.sk, hip = [0, -1440 - (o.bob ?? 0)], SO = '#e8352e', SD = '#a71c2c';
    const leg = (A, far) => {
      const { E, W: Q } = elbow(hip, A, 700, 690, 1), C = mix2(E, Q, 0.86), a = A[2] || 0;
      G.fill(tube([mix2(E, Q, 0.80), Q], 58, { cap0: 0 }).outline(), far ? SD : SO);
      G.save().move(Q[0], Q[1]).rot(a); G.block(spl([[-32, -34, 1], [-46, 8], [-100, 22], [-160, 30], [-174, 46, 1], [-160, 60, 1], [52, 60, 1], [56, 14], [38, -36, 1]], true), '#7a3a17', { edge: 1.6 }).fill([[-172, 48], [54, 48], [52, 62], [-160, 62]], '#4f1d14').cuts(null, [[-104, 36, 44, 0.08, 6]], '#b8701f'); G.restore();
      sleeve(G, [hip[0] + (far ? -8 : 8), hip[1]], E, C, 150, far ? { c: TT.d, d: '#3c2a4c', l: null } : TT, { wid: [172, 146, 122, 112], seed: far ? 181 : 182, melt: 0.03, fold: false, r: 0.24 });
    };
    leg(o.fb || [200, -64, 0], true);
    const y = -(o.bob ?? 0), b = spl([[-46, -2060 + y], [-124, -1990 + y], [-148, -1800 + y], [-136, -1560 + y], [-128, -1396 + y, 1], [132, -1380 + y, 1], [138, -1600 + y], [126, -1860 + y], [84, -2010 + y], [20, -2064 + y]], true);
    G.block(b, CD.c, { edge: 3 }).shade(b, spl([[60, -2060 + y], [76, -1800 + y], [58, -1600 + y], [74, -1370 + y]]), [[260, -1370 + y], [260, -2060 + y]], CD.d, { L: 28, gap: 15, dir: 1, seed: 183 });
    G.fill(spl([[-108, -2010 + y, 1], [-150, -1800 + y], [-138, -1560 + y], [-130, -1396 + y, 1], [-88, -1394 + y, 1], [-98, -1600 + y], [-100, -1820 + y], [-72, -2030 + y]], true), TM.sh).line(spl([[-76, -2030 + y], [-102, -1820 + y], [-98, -1600 + y], [-88, -1396 + y]]), 7, CD.d, { t0: 0, t1: 0 });
    G.fill(spl([[-70, -2036 + y, 1], [-116, -1940 + y], [-140, -1810 + y], [-128, -1716 + y, 1], [-110, -1790 + y], [-102, -1910 + y], [-52, -2030 + y, 1]], true), '#e8352e');
    G.fill(tube([[-10, -2170 + y], [4, -2040 + y]], 72, { cap0: 0, cap1: 0 }).outline(), S.d).block(spl([[-54, -2094 + y, 1], [-70, -2050 + y, 1], [-8, -2012 + y, 1], [62, -2046 + y, 1], [44, -2096 + y, 1]], true), PAPER, { edge: 1.2 });
    leg(o.fa || [-200, -64, 0], false);
    G.save().move(-14, -2250 + y).rot(o.tilt ?? 0); W.tallHead(G, { look: [-5, 11], brows: 0.6, m: { w: 20, h: 0, up: 9 }, ...(o.head || {}) }); G.restore();
    // the flowers out in front of him, as if nothing had happened
    sleeve(G, [16, -1976 + y], [36, -1690 + y], [-196, -1650 + y], 104, CD, { cuff: 0.06, cuffC: CD.d, seed: 184 }); G.save().move(-240, -1700 + y).rot(-0.06); flowers(G); G.scl(-1, 1); wrap(G, S, { reach: 28, x0: -50, w: 23 }); G.restore();
    if (o.sticker) W.sticker(G, 30, -1812 + y, 134, 1, { text: o.sticker, rot: -0.10 });
  }
  // an officer from the bus stop: o.look 1 or 2 pick the person. From the front
  function officer(G, who, o = {}) {
    const S = who === 1 ? SK.b : SK.a, H = who === 1 ? '#7a331c' : '#e9b23c', sz = who === 1 ? 1 : 0.95;
    G.save().scl(sz);
    for (const s of [-1, 1]) { sleeve(G, [s * 84, -900], [s * 94, -470], [s * 90, -70], 180, NV, { wid: [200, 180, 154, 136], seed: 171 + s, melt: 0.04, fold: false }); shoe(G, s * 92, -14, s < 0 ? 1.15 : -1.15, INK, INK); }
    const b = spl([[-80, -1480], [-196, -1448], [-236, -1350], [-224, -1120], [-206, -960], [-210, -830, 1], [210, -830, 1], [206, -960], [224, -1120], [236, -1350], [196, -1448], [80, -1480]], true);
    G.block(b, PW.nv, { edge: 3 }).shade(b, spl([[130, -1480], [146, -1240], [122, -1040], [140, -820]]), [[360, -820], [360, -1480]], PW.nd, { L: 36, gap: 17, dir: 1, seed: 173 });
    G.save().move(0, -1640); W.uniform(G, { skin: S, belt: 206 }); G.restore(); G.fill(ell(-104, -1262, 24, 28), PW.gold).fill(ell(-102, -1260, 14, 17), PW.goldD);
    G.save().move(0, -1600 + 34 * (o.dip ?? 0)).rot(o.tilt ?? 0).move(0, 120).scl(1, 1 - 0.10 * (o.dip ?? 0)).move(0, -120);
    for (const s of [-1, 1]) G.fill(blob([s * 84, -14], [s * 106, -20], [s * 110, 12], [s * 98, 36], [s * 84, 32]), S.c);
    const f = blob([0, -118], [54, -110], [86, -60], [90, 0], [82, 60], [48, 108], [0, 122], [-48, 108], [-82, 60], [-90, 0], [-86, -60], [-54, -110]);
    G.block(f, S.c, { edge: 2 }).shade(f, spl([[62, -118], [72, -30], [64, 40], [40, 112]]), [[150, 112], [150, -118]], S.d, { L: 13, gap: 10, dir: 1, seed: 174 });
    if (who === 1) { const br = spl([[-88, 20, 1], [-84, 70], [-50, 116], [0, 130], [50, 116], [84, 70], [88, 20, 1], [66, 52], [30, 50], [0, 58], [-30, 50], [-66, 52]], true); G.fill(br, H); } else for (const s of [-1, 1]) G.fill(spl([[s * 74, -60, 1], [s * 104, -40], [s * 108, 60], [s * 90, 110, 1], [s * 84, 30]], true), H);
    for (const s of [-1, 1]) { eye(G, s * 36, 0, s, { w: 19, h: 14, look: o.look || [0, 0], ir: 10, iris: '#3a2416', lidW: 6, close: o.close ?? 0 }); G.line(spl([[s * 14, -30], [s * 36, -38], [s * 60, -28]]), 9, who === 1 ? '#4f1d14' : '#b8801f'); G.fill(ell(s * 52, 42, 18, 12), S.f); }
    G.line(spl([[-12, 34], [0, 44], [12, 34]]), 5, S.d); mouth(G, 0, 80, { w: 22, h: 0, up: o.up ?? -3, lip: '#c94f45' });
    W.copCap(G); G.restore();
    if (o.front) o.front();
    if (o.arms !== false) for (const s of [-1, 1]) { const H2 = (o.hands || [[-250, -930], [250, -930]])[s < 0 ? 0 : 1], E = (o.elbows || [[-300, -1150], [300, -1150]])[s < 0 ? 0 : 1]; sleeve(G, [s * 192, -1384], E, H2, 124, NV, { cuff: 0.07, cuffC: PW.nd, seed: 175 + s }); if (o.flip) { G.save().move(H2[0] - 40, H2[1]).rot(0.06).scl(-1, 1); wrap(G, S, { reach: 8, x0: -44, w: 25 }); G.restore(); } else { G.save().move(H2[0], H2[1]).rot(Math.atan2(H2[1] - E[1], H2[0] - E[0])).scl(1, s < 0 ? -1 : 1); HANDS.rest(G, S); G.restore(); } }
    G.restore();
  }
  Object.assign(W, { radio, copSide, copKneel, copStand, flowers, tall, tallWalk, officer });
})();
