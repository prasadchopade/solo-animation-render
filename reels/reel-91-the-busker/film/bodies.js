// Reel 91 · bodies. A figure is a set of joints (a pose, in px, the ground at 0, up is minus) dressed in somebody's clothes. An arm or a
// leg is one shape from shoulder to wrist, bent round its elbow, never two pieces with a seam; hands are whole drawings, one per pose,
// their fingers painted as strokes. Hands are always at the end of an arm. Pure functions.
(() => {
  const { clamp, lerp } = C, { brush } = PAINT, { smooth, fill, RR, ell, poly, mix, INK, SKIN } = PP, I = WHO.INKS;
  const dk = (c, u = 0.3) => mix(c, INK, u), lt = (c, u = 0.25) => mix(c, '#fff4dc', u);

  // a bent tube from a to c round b; w = widths at the three joints. r how round the bend is; shade on the side the sun doesn't reach
  function tube(g, a, b, c, w, col, o = {}) {
    const r = o.r ?? 0.3, P = [], m = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], p1 = m(b, a, r), p2 = m(b, c, r);
    for (let i = 0; i <= 6; i++) P.push([...m(a, p1, i / 6), i / 6 * (1 - r)]); for (let i = 1; i <= 8; i++) { const u = i / 8, q = m(p1, b, u), z = m(b, p2, u); P.push([...m(q, z, u), 1 - r + u * 2 * r]); } for (let i = 1; i <= 6; i++) P.push([...m(p2, c, i / 6), 1 + r + i / 6 * (1 - r)]);
    const n = P.length, W = (u) => (u < 1 ? lerp(w[0], w[1], u) : lerp(w[1], w[2], u - 1)), L = [], R = [], M = [];
    for (let i = 0; i < n; i++) { const q = P[Math.max(0, i - 1)], z = P[Math.min(n - 1, i + 1)], dx = z[0] - q[0], dy = z[1] - q[1], d = Math.hypot(dx, dy) || 1, h = W(P[i][2]) / 2, nx = -dy / d, ny = dx / d; L.push([P[i][0] + nx * h, P[i][1] + ny * h]); R.push([P[i][0] - nx * h, P[i][1] - ny * h]); const s = (nx * 0.75 + ny * 0.66) > 0 ? 1 : -1; M.push([P[i][0] + nx * h * 0.62 * s, P[i][1] + ny * h * 0.62 * s]); }
    const path = () => { g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]); for (let i = n - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); };
    if (o.cap !== false) { ell(g, a[0], a[1], w[0] / 2, w[0] / 2); fill(g, col); } { const ux = a[0] - b[0], uy = a[1] - b[1], vx = c[0] - b[0], vy = c[1] - b[1], cs = (ux * vx + uy * vy) / ((Math.hypot(ux, uy) * Math.hypot(vx, vy)) || 1); if (cs > 0.2) { const q = m(m(p1, b, 0.5), m(b, p2, 0.5), 0.5); ell(g, q[0], q[1], w[1] * 0.5, w[1] * 0.5); fill(g, col); } }
    path(); fill(g, col); g.save(); path(); g.clip(); brush(g, M.filter((_, i) => i % 3 === 0 || i === n - 1), Math.max(...w) * 0.42, o.sh || dk(col), { pow: 0.25 });
    if (o.folds !== false) { const s = Math.sign((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) || 1, dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * s, ny = dx / d * s; for (const k of [-0.16, 0.12]) brush(g, [[b[0] + nx * w[1] * 0.5 + dx / d * w[1] * k * 2, b[1] + ny * w[1] * 0.5 + dy / d * w[1] * k * 2], [b[0] - nx * w[1] * 0.12 + dx / d * w[1] * k * 3, b[1] - ny * w[1] * 0.12 + dy / d * w[1] * k * 3]], w[1] * 0.11, dk(col, 0.36)); }
    g.restore();
  }

  // hands: the wrist at 0, 0, the hand along +x, about 100 long. f = -1 mirrors it (the other hand, or the other side of it)
  function hand(g, pose, x, y, rot, s, skin, f = 1) {
    const sk = SKIN[skin], A = sk.a, D = sk.b, L = sk.c; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s * f);
    const fin = (p, w, c = A) => brush(g, p, w, c, { pow: 0.24, k0: 0.05, k1: 0.9 }), palm = (p, c = A) => { smooth(g, p); fill(g, c); }, crease = (p, w = 5) => brush(g, p, w, D);
    switch (pose) {
      case 'claw':                                  // reaching for something: fingers spread and hooked
        fin([[14, -12], [46, -50], [80, -66]], 27, mix(A, D, 0.3)); fin([[36, 14], [84, 36], [100, 62]], 23, mix(A, D, 0.36)); fin([[62, 10], [104, 16], [126, 38]], 23); fin([[64, -4], [112, -8], [140, 12]], 24); fin([[60, -18], [102, -34], [132, -22]], 24); palm([[-10, -22], [24, -30], [62, -28], [76, -4], [66, 22], [28, 31], [-10, 22]]); crease([[62, 8], [80, 11]]); crease([[63, -10], [82, -13]]); break;
      case 'grip':                                  // closed round a neck or a rail, knuckles to us, the thumb over
        for (let i = 0; i < 4; i++) fin([[42 + i * 2, -27 + i * 17], [72, -29 + i * 17], [84, -23 + i * 17]], 21, i % 2 ? mix(A, D, 0.2) : A); palm([[-10, -22], [20, -33], [54, -34], [62, 0], [56, 34], [20, 33], [-10, 22]]); for (let i = 0; i < 3; i++) crease([[56, -18 + i * 17], [80, -20 + i * 17]]); fin([[12, -26], [40, -46], [66, -44]], 23, A); break;
      case 'strum':                                 // loose, the first finger and thumb together, the rest curled under
        fin([[40, 20], [66, 32], [62, 50]], 21, D); fin([[48, 10], [80, 22], [80, 44]], 22, mix(A, D, 0.3)); palm([[-10, -21], [22, -28], [54, -24], [66, 2], [52, 25], [16, 28], [-10, 21]]); fin([[52, -8], [88, 4], [102, 30]], 22); fin([[26, -20], [62, -26], [98, 24]], 21); crease([[50, 8], [64, 14]]); break;
      case 'fret':                                  // the hand under the neck, four fingers up over the strings, the thumb behind
        palm([[-10, -20], [18, -29], [46, -30], [54, 0], [46, 30], [18, 29], [-10, 20]]); crease([[6, 14], [36, 20]], 9); for (let i = 0; i < 4; i++) fin([[36, -24 + i * 16], [66, -26 + i * 16.5], [84 - (i === 3 ? 8 : 0), -21 + i * 15]], 18.5, i % 2 ? mix(A, D, 0.18) : A); for (let i = 0; i < 3; i++) crease([[46, -16 + i * 16], [78, -17 + i * 16]], 4); break;
      case 'point': fin([[52, -16], [96, -20], [134, -18]], 22); for (let i = 1; i < 4; i++) fin([[46, -14 + i * 15], [70, -12 + i * 15], [60, -4 + i * 15]], 20, i % 2 ? A : mix(A, D, 0.25)); palm([[-10, -21], [22, -30], [56, -28], [62, 4], [50, 30], [16, 30], [-10, 21]]); fin([[14, -24], [40, -36], [62, -26]], 21); break;
      case 'mic':                                   // round a handset held to the mouth
        palm([[-10, -21], [22, -31], [52, -32], [60, 0], [52, 32], [20, 31], [-10, 21]]); for (let i = 0; i < 4; i++) fin([[44, -24 + i * 16], [72, -22 + i * 16], [62, -14 + i * 16]], 20, i % 2 ? mix(A, D, 0.2) : A); break;
      default:                                      // at rest: fingers together, a little curl
        fin([[56, 14], [88, 24], [100, 40]], 20, D); fin([[60, 4], [96, 12], [112, 32]], 21, mix(A, D, 0.2)); fin([[60, -8], [100, 0], [118, 20]], 22); palm([[-10, -21], [24, -28], [60, -22], [70, 0], [58, 24], [22, 28], [-10, 21]]); fin([[20, -20], [48, -30], [70, -20]], 21); crease([[62, 2], [78, 5]]);
    }
    if (g.wristLine) brush(g, [[-8, -18], [-6, 18]], 5, L); g.restore();
  }

  function fistThumb(g, x, y, rot, s) { const sk = SKIN.fair, A = sk.a, D = sk.b; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); smooth(g, [[-12, -24], [20, -36], [58, -30], [70, 2], [60, 38], [22, 42], [-12, 26]]); fill(g, A); for (let i = 0; i < 4; i++) brush(g, [[34, -22 + i * 18], [58, -22 + i * 18], [66, -14 + i * 18]], 19, i % 2 ? mix(A, D, 0.2) : A, { pow: 0.22 }); for (let i = 0; i < 3; i++) brush(g, [[42, -13 + i * 18], [68, -13 + i * 18]], 4.5, D); brush(g, [[14, -26], [54, -48], [104, -50], [134, -46]], 28, A, { pow: 0.16, k0: 0.04, k1: 0.92 }); brush(g, [[30, -22], [66, -36], [110, -38]], 6, D); g.restore(); }

  function shoe(g, x, y, rot, s, c, f = 1) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * f, s); smooth(g, [[-26, -36, 1], [18, -34, 1], [34, -16], [70, -8], [82, 8], [80, 18, 1], [-30, 18, 1], [-34, -6]]); fill(g, c); g.save(); g.clip(); brush(g, [[-30, 0], [80, 12]], 24, dk(c), { pow: 0.2 }); g.restore(); RR(g, -34, 10, 118, 13, 6); fill(g, '#fff6e2'); for (let i = 0; i < 3; i++) brush(g, [[12 + i * 14, -26 + i * 8], [26 + i * 13, -30 + i * 9]], 5, '#fff6e2'); g.restore(); }

  function shoeFront(g, x, y, s, c, up = 0) { g.save(); g.translate(x, y); g.scale(s, s); smooth(g, up ? [[-36, -40, 1], [36, -40, 1], [46, -4], [41, 34], [0, 50], [-41, 34], [-46, -4]] : [[-30, -30, 1], [30, -30, 1], [40, 4], [36, 34], [0, 46], [-36, 34], [-40, 4]]); fill(g, c); if (up) { smooth(g, [[-25, -10], [0, -15], [25, -10], [32, 10], [27, 31], [0, 40], [-27, 31], [-32, 10]]); fill(g, '#d9c295'); for (let i = 0; i < 4; i++) brush(g, [[-21, -1 + i * 10], [0, 4 + i * 10], [21, -1 + i * 10]], 6, '#a2814f', { pow: 0.2 }); } else { brush(g, [[-32, 26], [0, 40], [32, 26]], 13, '#fff6e2', { pow: 0.15 }); for (let i = 0; i < 3; i++) brush(g, [[-13, -18 + i * 12], [13, -18 + i * 12]], 5, '#fff6e2'); } g.restore(); }
  // who's wearing what below the neck. hs the head's scale; sleeve 'short' leaves the forearm bare
  const FIT = {
    her: { M: WHO.HER, skin: 'tan', top: I.YEL, sleeve: 'short', leg: I.DEN, legW: [64, 56, 66], shoe: '#f6ecd6', bib: I.DEN, hs: 0.44, arm: [42, 34, 28], sh: 62, hip: 46 },
    hood: { M: WHO.HOODED, skin: 'light', top: I.PUR, leg: '#33405f', legW: [66, 54, 38], shoe: I.RED, zip: 1, hs: 0.43, arm: [52, 44, 34], sh: 76, hip: 46 },
    thief: { M: WHO.MEN.a3, skin: 'light', top: I.DEN, leg: '#33405f', legW: [66, 54, 38], shoe: I.RED, jacket: I.CRM, hs: 0.43, arm: [52, 44, 34], sh: 76, hip: 46 },
  };
  // a figure. J: hip [x,y], chest [x,y] (the collar), head [x,y,tilt], la/ra arms [shoulder, elbow, wrist] (la on OUR left), ll/rl legs
  // [hip, knee, ankle], lf/rf feet [rot, dir], lh/rh hands [pose, rot, flip], back: which limbs go behind the body. face: the head's acting
  function figure(g, fit, x, y, s, J, o = {}) {
    const F = FIT[fit], sk = SKIN[F.skin]; g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s); if (o.rot) g.rotate(o.rot);
    if (o.shadow !== false) { const w = J.shW ?? 150; g.save(); g.tex = 0; g.globalAlpha *= 0.25; ell(g, J.under ? 0 : J.hip[0] * 0.5 + w * 0.42, J.under ? 30 : 12, w * (J.under ? 0.8 : 0.98), 17); fill(g, INK); g.restore(); }
    g.ang = 1.5; const leg = (L, ft, back) => { const c = back ? dk(F.leg, 0.24) : F.leg; if (ft && ft[0] === 'front') shoeFront(g, L[2][0], L[2][1] + 14, 0.9, back ? dk(F.shoe, 0.2) : F.shoe, ft[1]); else if (ft) shoe(g, L[2][0], L[2][1] + 8, ft[0], 0.82, back ? dk(F.shoe, 0.2) : F.shoe, ft[1] ?? 1); tube(g, L[0], L[1], L[2], F.legW, c, { r: 0.34 }); if (F.bib) brush(g, [[L[2][0] - F.legW[2] / 2, L[2][1] - 12], [L[2][0] + F.legW[2] / 2, L[2][1] - 12]], 17, lt(F.leg, 0.4), { pow: 0.15 }); };
    const arm = (A, h, back) => { const c = back ? dk(F.top, 0.24) : F.top, hs = F.handS ?? 0.62, [a, b, w] = A, ang = Math.atan2(w[1] - b[1], w[0] - b[0]); g.ang = ang + 0.1; const doHand = () => { if (h) hand(g, h[0], w[0], w[1], h[1] ?? ang, hs, F.skin, h[2] ?? 1); };
      if (F.sleeve === 'short') { tube(g, a, b, w, [F.arm[0] * 0.8, F.arm[1], F.arm[2]], back ? mix(sk.a, sk.b, 0.5) : sk.a, { sh: sk.b, folds: false }); doHand(); const m = [lerp(a[0], b[0], 0.62), lerp(a[1], b[1], 0.62)], q = [lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3)]; tube(g, a, q, m, [F.arm[0] * 1.12, F.arm[0] * 1.16, F.arm[0] * 1.26], c, { folds: false }); }
      else { doHand(); tube(g, a, b, w, F.arm, c, { r: 0.26 }); brush(g, [[w[0] - Math.cos(ang) * 8 - Math.sin(ang) * F.arm[2] * 0.56, w[1] - Math.sin(ang) * 8 + Math.cos(ang) * F.arm[2] * 0.56], [w[0] - Math.cos(ang) * 8 + Math.sin(ang) * F.arm[2] * 0.56, w[1] - Math.sin(ang) * 8 - Math.cos(ang) * F.arm[2] * 0.56]], 17, dk(c, 0.2), { pow: 0.15 }); } };
    const B = J.back || [], h = J.hip, c = J.chest, S = F.sh, H = F.hip;
    if (B.includes('la')) arm(J.la, J.lh, 1); if (B.includes('ra')) arm(J.ra, J.rh, 1); if (o.behind) o.behind(g);
    if (B.includes('ll')) leg(J.ll, J.lf, 1); if (B.includes('rl')) leg(J.rl, J.rf, 1); if (!B.includes('ll') && J.ll) leg(J.ll, J.lf); if (!B.includes('rl') && J.rl) leg(J.rl, J.rf);
    // the head's neck and the hood behind, the trunk, then the head
    const head = () => PP.person(g, F.M, J.head[0], J.head[1] + (fit === 'hood' ? 0 : 13), F.hs, { noBust: true, tilt: J.head[2] ?? 0, pose: 0, ...(fit === 'hood' ? { hoodUp: true } : {}), ...(o.face || {}) });
    const tw = J.tw ?? 1, trunk = () => smooth(g, [[c[0] - S * tw, c[1] + 26], [c[0] - S * 0.5 * tw, c[1] + 2], [c[0], c[1] - 4], [c[0] + S * 0.5 * tw, c[1] + 2], [c[0] + S * tw, c[1] + 26], [lerp(c[0], h[0], 0.5) + S * 0.86 * tw, lerp(c[1], h[1], 0.5)], [h[0] + H * 1.16 * tw, h[1] + 12], [h[0] + H * 0.9 * tw, h[1] + 34], [h[0] - H * 0.9 * tw, h[1] + 34], [h[0] - H * 1.16 * tw, h[1] + 12], [lerp(c[0], h[0], 0.5) - S * 0.86 * tw, lerp(c[1], h[1], 0.5)]]);
    { const N = J.head, nx = N[0] + 4, ny = N[1] + 58, w = fit === 'her' ? 46 : 56; brush(g, [[nx, ny], [lerp(nx, c[0], 0.5) + 2, lerp(ny, c[1], 0.5)], [c[0], c[1] + 16]], w, mix(sk.a, sk.b, 0.3), { pow: 0.08 }); brush(g, [[nx + 9, ny + 6], [c[0] + 12, c[1] + 14]], w * 0.5, sk.b, { pow: 0.12 }); }
    trunk(); fill(g, F.top); g.save(); trunk(); g.clip(); brush(g, [[c[0] + S * 0.7 * tw, c[1]], [h[0] + H * 0.9 * tw, h[1] + 40]], S * 0.8, dk(F.top), { pow: 0.2 });
    if (F.jacket) { smooth(g, [[c[0] - 24, c[1] - 8, 1], [c[0] + 24, c[1] - 8, 1], [lerp(c[0], h[0], 0.6) + 24, lerp(c[1], h[1], 0.6)], [h[0] + 22, h[1] + 44, 1], [h[0] - 22, h[1] + 44, 1], [lerp(c[0], h[0], 0.6) - 24, lerp(c[1], h[1], 0.6)]]); fill(g, F.jacket); for (const q of [-1, 1]) brush(g, [[c[0] + q * 26, c[1] - 6], [c[0] + q * 40, c[1] + 44], [h[0] + q * 24, h[1] + 30]], 15, q > 0 ? dk(F.top, 0.12) : lt(F.top, 0.22), { pow: 0.2 }); }
    if (F.zip) { brush(g, [[c[0], c[1]], [h[0], h[1] + 30]], 5, I.CRM, { pow: 0.1 }); smooth(g, [[c[0] - 27, c[1] - 6, 1], [c[0] + 27, c[1] - 6, 1], [c[0] + 4, c[1] + 78, 1], [c[0] - 4, c[1] + 78, 1]]); fill(g, I.CRM); smooth(g, [[h[0] - 40, h[1] + 18], [h[0] - 26, h[1] - 44], [h[0] + 26, h[1] - 44], [h[0] + 40, h[1] + 18]]); fill(g, dk(F.top, 0.16)); for (const q of [-1, 1]) brush(g, [[c[0] + q * 17, c[1] + 4], [c[0] + q * 20, c[1] + 66]], 6, I.CRM, { pow: 0.15 }); }
    if (F.bib) { smooth(g, [[c[0] - 38 * tw, lerp(c[1], h[1], 0.36), 1], [c[0] + 38 * tw, lerp(c[1], h[1], 0.36), 1], [h[0] + H * 1.2 * tw, h[1] - 14, 1], [h[0] + H * 1.2 * tw, h[1] + 50, 1], [h[0] - H * 1.2 * tw, h[1] + 50, 1], [h[0] - H * 1.2 * tw, h[1] - 14, 1]]); fill(g, F.bib); for (const q of [-1, 1]) { brush(g, [[c[0] + q * 34 * tw, c[1] - 6], [c[0] + q * 31 * tw, lerp(c[1], h[1], 0.42)]], 16, F.bib, { pow: 0.1 }); ell(g, c[0] + q * 31 * tw, lerp(c[1], h[1], 0.41), 6, 6); fill(g, I.YEL); } brush(g, [[c[0] - 20, lerp(c[1], h[1], 0.62)], [c[0] + 20, lerp(c[1], h[1], 0.62)]], 5, dk(F.bib)); }
    g.restore(); head(); if (o.mid) o.mid(g);
    if (!B.includes('la') && J.la) arm(J.la, J.lh); if (o.between) o.between(g); if (!B.includes('ra') && J.ra) arm(J.ra, J.rh); if (o.over) o.over(g);
    g.restore();
  }

  // ------------------------------------------------------------------ poses (joints in px at s = 1; a grown-up is about 770 tall)
  const mixJ = (A, B, u) => { const f = (a, b) => (typeof a === 'number' && typeof b === 'number' ? lerp(a, b, u) : Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => f(v, b[i])) : u < 0.5 ? a : b); const O = {}; for (const k of Object.keys(A)) O[k] = B[k] === undefined ? A[k] : f(A[k], B[k]); for (const k of Object.keys(B)) if (!(k in O)) O[k] = B[k]; return O; };
  const POSE = {
    // playing: the body square to us, the guitar across it (its centre at [-26, -368], tipped up 17 degrees), the weight on one leg
    play: { hip: [6, -326], chest: [0, -548], head: [4, -662, 0.03], la: [[-60, -528], [-122, -424], [-42, -386]], lh: ['strum', 0.24, 1], ra: [[62, -528], [108, -402], [168, -384]], rh: ['fret', -1.72, 1], ll: [[-22, -308], [-34, -164], [-44, -22]], rl: [[28, -308], [46, -166], [40, -20]], lf: [0.04, -1], rf: [-0.02, 1] },
    // after: the hands still hold a guitar that isn't there
    empty: { hip: [6, -326], chest: [2, -546], head: [8, -658, -0.03], la: [[-60, -526], [-122, -424], [-44, -388]], lh: ['strum', 0.24, 1], ra: [[62, -526], [106, -410], [168, -430]], rh: ['strum', -0.5, 1], ll: [[-22, -308], [-36, -166], [-52, -22]], rl: [[28, -308], [46, -166], [48, -20]], lf: [0.04, -1], rf: [-0.02, 1] },
    // creeping up on somebody to our left: on the toes, knees bent, the trunk tipped over, both hands out
    creep: { hip: [34, -316], chest: [-34, -520], head: [-74, -628, -0.05], tw: 0.86, la: [[-84, -492], [-152, -452], [-214, -500]], lh: ['claw', -0.35 + Math.PI, -1], ra: [[-10, -500], [-86, -424], [-176, -430]], rh: ['claw', 0.1 + Math.PI, -1], ll: [[18, -300], [-48, -176], [-22, -34]], rl: [[46, -300], [70, -164], [150, -52]], lf: [0.28, -1], rf: [0.62, -1], back: ['la', 'rl'], shW: 190 },
    // the same, a moment earlier: the hands still up by the chest, fingers working
    creep0: { hip: [30, -312], chest: [-22, -522], head: [-56, -632, -0.02], tw: 0.86, la: [[-72, -494], [-122, -432], [-134, -532]], lh: ['claw', -0.5 + Math.PI, -1], ra: [[2, -502], [-40, -410], [-92, -474]], rh: ['claw', -0.3 + Math.PI, -1], ll: [[14, -296], [-44, -176], [-34, -26]], rl: [[42, -296], [78, -160], [128, -40]], lf: [0.12, -1], rf: [0.5, -1], back: ['la', 'rl'], shW: 190 },
    // running straight at us with it hugged to his chest
    run: { hip: [0, -340], chest: [4, -556], head: [2, -660, 0.05], la: [[-68, -530], [-140, -420], [-62, -386]], lh: ['mic', 0.2, 1], ra: [[74, -530], [150, -452], [112, -560]], rh: ['mic', -1.9, 1], ll: [[-24, -322], [-46, -196], [-52, -92]], rl: [[26, -322], [58, -236], [40, -108]], lf: ['front', 0], rf: ['front', 1], back: ['ll'], shW: 170, under: 1 },
    // the snatch: planted, leaning back, everything pulling
    snatch: { hip: [44, -314], chest: [26, -526], head: [16, -636, 0.12], tw: 0.9, la: [[-28, -500], [-66, -400], [-140, -462]], lh: ['grip', 3.78, -1], ra: [[70, -504], [74, -388], [-22, -424]], rh: ['grip', 3.53, -1], ll: [[24, -298], [-60, -186], [-70, -24]], rl: [[60, -298], [108, -166], [134, -20]], lf: [0.02, -1], rf: [0.02, -1], back: ['la', 'rl'], shW: 190 },
    // running flat out to our right
    dash: { hip: [0, -332], chest: [30, -546], head: [50, -652, 0.08], tw: 0.86, la: [[-26, -520], [-92, -446], [-70, -366]], lh: ['mic', 1.0, 1], ra: [[84, -520], [112, -424], [178, -474]], rh: ['mic', -0.7, 1], ll: [[-14, -312], [-58, -186], [-146, -128]], rl: [[20, -312], [94, -214], [72, -66]], lf: [1.1, 1], rf: [-0.25, 1], back: ['la', 'll'], shW: 180 },
    // out on the platform: her guitar held up by the neck, dangling; the other hand on his hip
    dangle: { hip: [0, -330], chest: [2, -548], head: [8, -660, 0.04], la: [[-62, -526], [-118, -454], [-182, -640]], lh: ['grip', -1.45, 1], ra: [[66, -526], [186, -446], [128, -352]], rh: ['grip', 3.3, -1], ll: [[-24, -308], [-40, -166], [-54, -22]], rl: [[28, -308], [48, -166], [52, -20]], lf: [0.04, -1], rf: [-0.04, 1] },
    // robbed: spun half round by the strap, arms flung after it
    robbed: { hip: [0, -326], chest: [22, -544], head: [38, -652, 0.16], la: [[-40, -522], [-92, -444], [-24, -470]], lh: ['claw', -0.4, 1], ra: [[80, -526], [150, -500], [204, -566]], rh: ['claw', -0.9, 1], ll: [[-22, -308], [-52, -172], [-70, -22]], rl: [[26, -308], [56, -180], [66, -20]], lf: [0.04, -1], rf: [-0.08, 1] },
  };

  // ------------------------------------------------------------------ you: a striped sleeve and a hand, always coming in from the frame's own corner
  const YS = SKIN.tan;
  function sleeve(g, a, b, w0, w1) { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d, P = [[a[0] + nx * w0 / 2, a[1] + ny * w0 / 2, 1], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2, 1], [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2, 1], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2, 1]]; smooth(g, P); fill(g, '#f6ecd6'); g.save(); smooth(g, P); g.clip(); for (let i = 0; i < d / 46 + 1; i++) { const u = (i + 0.7) * 46 / d, x = a[0] + dx * u, y = a[1] + dy * u, w = lerp(w0, w1, u) * 0.62; brush(g, [[x + nx * w, y + ny * w], [x + dx / d * 7, y + dy / d * 7], [x - nx * w, y - ny * w]], 19, I.NAV, { pow: 0.1 }); } const sh = ny > 0 ? 1 : -1; brush(g, [[a[0] + nx * w0 * 0.4 * sh, a[1] + ny * w0 * 0.4 * sh], [b[0] + nx * w1 * 0.4 * sh, b[1] + ny * w1 * 0.4 * sh]], w1 * 0.34, 'rgba(26,35,64,0.26)', { pow: 0.15 }); g.restore(); brush(g, [[a[0] + nx * w0 * 0.52, a[1] + ny * w0 * 0.52], [a[0] - nx * w0 * 0.52, a[1] - ny * w0 * 0.52]], 26, I.NAV, { pow: 0.12 }); }
  // your right hand, a ticket between finger and thumb. (x, y) = the thumb's tip
  function handTicket(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.rot ?? 0); g.scale(s, s); const A = YS.a, D = YS.b, L = YS.c, md = mix(A, D, 0.35);
    sleeve(g, [252, 236], [560, 660], 176, 250);
    brush(g, [[150, 60], [40, 10], [-40, -2]], 58, D, { pow: 0.2 });                                                          // the first finger, behind the card
    WD.ticket(g, -92, -34, -0.16, 1.02);
    for (const [p, w, c] of [[[[176, 176], [96, 150], [52, 112]], 60, D], [[[170, 132], [84, 104], [36, 66]], 62, md]]) brush(g, p, w, c, { pow: 0.2 });
    smooth(g, [[84, 40], [140, -8], [214, 20], [272, 96], [322, 190], [262, 288, 1], [196, 262], [130, 206], [92, 130]]); fill(g, A); g.save(); g.clip(); brush(g, [[120, 220], [220, 286], [330, 250]], 84, D, { pow: 0.3 }); g.restore();
    brush(g, [[222, 92], [150, 22], [66, -4], [-6, 0]], 66, A, { pow: 0.2, k0: 0.02, k1: 0.95 }); brush(g, [[214, 116], [140, 50], [60, 26], [0, 26]], 13, D); smooth(g, [[-30, -11], [-6, -19], [20, -13], [24, 5], [0, 14], [-26, 9]]); fill(g, '#f9d9bd'); brush(g, [[96, -20], [104, 2]], 6, D);
    for (const [a, b] of [[[70, 74], [96, 92]], [[92, 122], [118, 136]]]) brush(g, [a, b], 7, L); g.restore();
  }
  // your hand hooked round a door's edge, hauling it aside. (x, y) on the edge; f = 1 your right hand (the edge is a door on our right), -1 the left
  function handDoor(g, x, y, s, f, o = {}) {
    g.save(); g.translate(x, y); g.scale(s * f, s); const A = YS.a, D = YS.b, L = YS.c, md = mix(A, D, 0.28);
    sleeve(g, [236, 214], [512, 990], 176, 290);
    smooth(g, [[92, -112], [168, -96], [232, -20], [276, 92], [306, 208], [212, 262, 1], [150, 196], [104, 112]]); fill(g, A); g.save(); g.clip(); brush(g, [[250, -30], [300, 90], [300, 260]], 80, D, { pow: 0.25 }); g.restore();
    for (let i = 0; i < 4; i++) { const Y = -92 + i * 53, k = [0, -7, -3, 8][i]; brush(g, [[150 - i * 5, Y + 10 + i * 9], [80, Y - 6 + i * 3], [-16 + k, Y]], 57 - i * 2, i % 2 ? md : A, { pow: 0.16, k0: 0.03, k1: 0.95 }); brush(g, [[98 + i * 2, Y - 12 + i * 3], [104 + i * 2, Y + 12 + i * 3]], 7, D); }
    for (let i = 0; i < 3; i++) brush(g, [[118, -58 + i * 56], [30, -66 + i * 53]], 6.5, D); brush(g, [[190, 128], [120, 146], [70, 122]], 60, A, { pow: 0.18 }); brush(g, [[190, 152], [122, 172], [78, 148]], 9, D); g.restore();
  }
  // his hoodie with nobody in it, held up by the hood. (x, y) = your fist; sw = its swing
  function emptyHoodie(g, x, y, s, sw = 0) {
    const c = I.PUR, d = dk(c, 0.36), l = lt(c, 0.16); g.save(); g.translate(x, y); g.scale(s, s);
    { const A = YS.a, D = YS.b; g.save(); g.scale(-1, 1); sleeve(g, [196, 150], [560, 760], 170, 250); brush(g, [[16, 16], [96, 60], [206, 164]], 128, A, { pow: 0.14 }); g.restore(); brush(g, [[-20, 84], [-96, 150], [-170, 214]], 34, D, { pow: 0.2 }); }
    g.rotate(sw);
    for (const q of [-1, 1]) { const p = [[q * 176, 236], [q * 236, 420], [q * 232, 640], [q * 212, 780]]; brush(g, p, 128, q > 0 ? d : dk(c, 0.12), { pow: 0.12 }); brush(g, [[q * 158, 772], [q * 262, 770]], 40, q > 0 ? dk(d, 0.2) : d, { pow: 0.12 }); }
    const body = () => smooth(g, [[-122, 196], [-196, 238], [-206, 340], [-184, 560], [-192, 800, 1], [0, 822], [192, 800, 1], [184, 560], [206, 340], [196, 238], [122, 196]]); body(); fill(g, c); g.save(); body(); g.clip(); brush(g, [[140, 200], [170, 500], [160, 840]], 116, d, { pow: 0.2 }); brush(g, [[-130, 300], [-96, 520], [-120, 760]], 13, d); brush(g, [[60, 290], [40, 430]], 12, d); g.restore(); brush(g, [[-196, 800], [0, 820], [196, 800]], 40, d, { pow: 0.1 });
    smooth(g, [[-112, 640], [-84, 540], [84, 540], [112, 640], [104, 716, 1], [-104, 716, 1]]); fill(g, dk(c, 0.16)); brush(g, [[0, 236], [4, 820]], 8, I.CRM, { pow: 0.1 });
    smooth(g, [[-20, -26], [26, -30], [92, 26], [142, 118], [140, 216], [76, 268], [0, 286], [-76, 268], [-140, 216], [-142, 118], [-88, 26]]); fill(g, c); smooth(g, [[-4, 40], [30, 70], [52, 136], [44, 214], [2, 258], [-46, 216], [-60, 140], [-34, 72]]); fill(g, dk(c, 0.5)); brush(g, [[-2, 60], [10, 130], [-6, 236]], 22, dk(c, 0.62), { pow: 0.3 }); brush(g, [[-54, 214], [-72, 136], [-42, 62], [-4, 28], [36, 62], [64, 132], [54, 214]], 23, l, { pow: 0.15 }); brush(g, [[-104, 90], [-86, 160], [-94, 230]], 10, d, { pow: 0.3 }); brush(g, [[92, 70], [78, 150], [88, 236]], 10, d, { pow: 0.3 }); brush(g, [[74, 40], [128, 130], [118, 220]], 40, d, { pow: 0.25 }); for (const q of [-1, 1]) { brush(g, [[q * 62, 248], [q * 54, 340], [q * 60, 430]], 11, I.CRM, { pow: 0.2 }); brush(g, [[q * 60, 424], [q * 61, 450]], 15, I.YEL, { pow: 0.2 }); }
    g.rotate(-sw); g.scale(-1, 1); { const A = YS.a, D = YS.b, md = mix(A, D, 0.25); for (let i = 0; i < 4; i++) brush(g, [[-58 + i * 31, -22 + i * 5], [-50 + i * 32, 22 + i * 5], [-36 + i * 31, 44 + i * 4]], 37, i % 2 ? md : A, { pow: 0.16, k0: 0.03, k1: 0.94 }); smooth(g, [[-70, -24], [-20, -56], [56, -50], [104, 6], [96, 40], [40, 4], [-20, -8]]); fill(g, A); for (let i = 0; i < 3; i++) brush(g, [[-41 + i * 31, -14 + i * 5], [-33 + i * 31, 26 + i * 5]], 6, D); brush(g, [[96, 44], [40, 58], [-6, 50]], 42, A, { pow: 0.18 }); brush(g, [[92, 64], [40, 78], [0, 68]], 7, D); }
    g.restore();
  }

  // ------------------------------------------------------------------ the busker beside you, close to: head units, (x, y) her eyes. Her back is always to us
  // look: 'away' (at the men: the back of her bob), 'you' (over her shoulder at us; the head's acting in o.face), 'up' (in profile, her
  // head tipped back o.up radians, her mouth o.op open). strap: her torn guitar strap over the shoulder, her fist on it. a: a few degrees of turn
  const HS = SKIN.tan, HC = { c: '#1f1b2c', d: '#110e1a', m: '#2e2842', l: '#4f4570', l2: '#7d72a4' };
  function backBust(g, o = {}) {
    g.save(); g.ang = 1.35; const tw = o.tw ?? 0, T = { nw: 42, ny: 214, sw: 184, sl: 76 }, bot = o.bot ?? 1000, sh = mix(I.YEL, '#a8571a', 0.42), X = (x, y) => [x * (1 - 0.16 * tw) - tw * (18 + (y - 200) * 0.17), y];
    const body = () => smooth(g, [[-T.nw - 12, T.ny - 6, 1], [-T.nw - 44, T.ny + 16], [-T.sw * 0.76, T.ny + T.sl * 0.66], [-T.sw + 4, T.ny + T.sl + 46], [-T.sw - 10, T.ny + T.sl + 170], [-T.sw + 34, bot, 1], [T.sw - 34, bot, 1], [T.sw + 10, T.ny + T.sl + 170], [T.sw - 4, T.ny + T.sl + 46], [T.sw * 0.76, T.ny + T.sl * 0.66], [T.nw + 44, T.ny + 16], [T.nw + 12, T.ny - 6, 1]]);
    body(); fill(g, I.YEL); g.save(); body(); g.clip(); brush(g, [[T.sw * 0.8, T.ny + 30], [T.sw * 0.86, 520], [T.sw * 0.7, bot]], T.sw * 0.5, sh, { pow: 0.25 }); brush(g, [[-20, 260], [-6, 420]], 9, sh); brush(g, [[-150, 380], [-118, 470]], 9, sh);
    smooth(g, [[-26, 470, 1], [26, 470, 1], [86 + 40 * tw, 610], [136 + 110 * tw, 800], [150 + 190 * tw, bot, 1], [-150, bot, 1], [-136, 800], [-86, 610]].map(([x, y, q]) => [...X(x, y), q])); fill(g, I.DEN); for (const p of [-1, 1]) brush(g, [[p * 20, 486], [p * 78, 620], [p * 126, 800]].map(([x, y]) => X(x, y)), 6, lt(I.DEN, 0.4), { pow: 0.1 });
    for (const p of [-1, 1]) { brush(g, [[p * 112, 206], [p * 92, 330], [p * 12, 520]].map(([x, y]) => X(x, y)), 44, p > 0 ? dk(I.DEN, 0.2) : I.DEN, { pow: 0.06 }); }
    { const [a, b] = X(0, 486); RR(g, a - 34, b - 30, 68, 52, 6); fill(g, dk(I.DEN, 0.12)); }
    g.restore(); g.restore();
  }
  function palm(g, x, y, rot, s, f) { const A = HS.a, D = HS.b, md = mix(A, D, 0.25); g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * f, s); for (const [a, b, c, w, k] of [[-30, -52, -96, 25, md], [-10, -8, -114, 26, A], [12, 14, -110, 26, md], [32, 40, -86, 23, A]]) brush(g, [[a, -6], [(a + b) / 2, c * 0.55], [b, c]], w, k, { pow: 0.2, k0: 0.05, k1: 0.9 }); brush(g, [[-34, 26], [-66, 2], [-78, -34]], 26, A, { pow: 0.22 }); smooth(g, [[-42, -14], [-20, -26], [20, -26], [44, -12], [44, 24], [28, 50], [-26, 50], [-44, 26]]); fill(g, A); for (const [a, b] of [[-28, -20], [-9, -25], [12, -25], [32, -19]]) brush(g, [[a - 7, b], [a, b - 5], [a + 7, b]], 4.5, D); for (const [a, b] of [[-51, -88], [-8, -106], [26, -102], [39, -78]]) { ell(g, a, b, 6.5, 8.5); fill(g, HS.r); } g.restore(); }
  const nape = (g, dx = 0) => { brush(g, [[dx * 0.4, 100], [0, 244]], 90, HS.b, { pow: 0.08 }); brush(g, [[22 + dx * 0.3, 150], [24, 236]], 34, HS.c, { pow: 0.2 }); }, teeNeck = (g) => { smooth(g, [[-66, 210, 1], [0, 232], [66, 210, 1], [70, 236, 1], [0, 262], [-70, 236, 1]]); fill(g, '#e09a1c'); };
  function backHair(g, o = {}) {
    const S = (o.a ?? 0) * 40, { c, d, m, l } = HC;
    const H = () => smooth(g, [[S * 0.4 - 8, -238], [66 + S * 0.3, -232], [124, -200], [158, -134], [174, -46], [183, 40], [183, 104], [168, 148], [134, 171], [104, 160, 1], [78, 172], [30, 164], [14, 172, 1], [-6, 163], [-56, 171], [-84, 161, 1], [-118, 172], [-160, 154], [-183, 106], [-184, 38], [-176, -48], [-158, -136], [-124, -200], [-70 + S * 0.3, -230]]);
    H(); fill(g, c); g.save(); H(); g.clip(); g.ang = 1.45; brush(g, [[92, -250], [170, -110], [196, 40], [176, 190]], 96, d, { pow: 0.3 });
    // locks falling from the crown, each its own way, and one soft band of light across them
    for (const [x0, x1, x2, w, k] of [[-26, -104, -138, 58, '#272235'], [-6, -40, -58, 11, d], [8, 20, 24, 40, '#252033'], [24, 86, 104, 10, d]]) brush(g, [[x0 + S, -234], [x1 + S * 0.7, -96], [x2 + S * 0.4, 60], [x2 * 0.94, 182]], w, k, { pow: 0.5 });
    brush(g, [[-134 + S, -62], [-104 + S, -118], [-56 + S, -150], [2 + S, -160]], 18, l, { k0: 0.05, k1: 0.88 }); brush(g, [[-112 + S, -46], [-86 + S, -88], [-46 + S, -112]], 8, l, { k0: 0.06, k1: 0.86 });
    brush(g, [[-150, 172], [-60, 160], [40, 162], [150, 172]], 24, d, { pow: 0.25 }); g.restore();
    for (const [x, q] of [[-150, -9], [-34, 4], [60, -5], [142, 8]]) brush(g, [[x, 140], [x + q * 0.3, 170], [x + q, 190]], 6, c, { pow: 0.5, k0: 0.3, k1: 0.66 });
  }
  // her head in profile, facing right; rim = the light on her face, drawn alone over the dark when only: 'rim'
  function profile(g, o = {}) {
    const up = o.up ?? 0, op = o.op ?? 0, A = HS.a, B = HS.b, { c, d, m, l } = HC, J = op * 20, G = '#ffd45e'; g.save(); g.translate(0, 170); g.rotate(-up); g.translate(0, -170);
    if (o.only !== 'rim') {
      const F = () => smooth(g, [[-30, -100, 1], [108, -104, 1], [121, -52], [111, -20], [126, 14], [150, 42], [139, 60], [121, 65], [126, 78], [139, 90], [124, 101, 1], [133 - J * 0.2, 110 + J], [128 - J * 0.4, 126 + J], [114 - J * 0.4, 136 + J], [118 - J * 0.4, 158 + J], [96 - J * 0.4, 186 + J], [54, 184 + J * 0.8], [2, 160], [-34, 110, 1]]);
      F(); fill(g, A); g.save(); F(); g.clip(); brush(g, [[-20, 130], [60, 190 + J], [120, 176 + J]], 40, B, { pow: 0.3 }); ell(g, 62, 58, 32, 22); fill(g, HS.r); brush(g, [[132, 62], [112, 58], [104, 44]], 10, B); g.restore(); ell(g, 131, 56, 6, 4.4, -0.3); fill(g, HS.c);
      if (op > 0.04) { smooth(g, [[139, 90, 1], [118, 96], [104, 103], [118, 106 + J * 0.8], [133 - J * 0.2, 110 + J, 1]]); fill(g, '#4a1016'); smooth(g, [[137, 90, 1], [118, 95], [122, 102], [136, 98, 1]]); fill(g, '#fff6e4'); }
      smooth(g, [[127, 78, 1], [142, 88], [137, 97, 1], [116, 96], [100, 104, 1], [110, 90]]); fill(g, '#a5342f'); smooth(g, [[100, 104, 1], [116, 105 + J * 0.8], [134 - J * 0.2, 106 + J, 1], [139 - J * 0.2, 116 + J], [126 - J * 0.4, 126 + J, 1], [112, 116 + J * 0.8]]); fill(g, '#cc5a4c');
      { const E = () => smooth(g, [[58, 4, 1], [80, -20], [101, -25, 1], [105, -8], [100, 14, 1], [78, 15]]); E(); fill(g, '#fff7e8'); g.save(); E(); g.clip(); ell(g, 97, -6, 10, 17); fill(g, '#3a2214'); ell(g, 99, -6, 5.5, 9.5); fill(g, '#120a06'); ell(g, 97, -13, 3.4, 3.4); fill(g, '#ffffff'); g.restore(); const k = mix(HS.c, '#1a0d08', 0.45); brush(g, [[52, 8], [76, -19], [106, -28]], 11, k, { k0: 0.1, k1: 0.86 }); brush(g, [[100, -27], [114, -35], [124, -48]], 8, k); brush(g, [[92, -26], [102, -38], [108, -51]], 7, k); brush(g, [[64, 14], [84, 19], [100, 15]], 4.5, B); brush(g, [[50, -46], [82, -62], [114, -54]], 10, c, { pow: 0.4 }); }
      const H = () => smooth(g, [[128, -58, 1], [138, -118], [112, -190], [44, -234], [-40, -240], [-116, -208], [-164, -134], [-182, -40], [-190, 60], [-184, 140], [-172, 176, 1], [-128, 166], [-96, 174, 1], [-40, 160], [4, 164, 1], [30, 144, 1], [36, 80], [24, 14], [30, -36], [44, -68, 1], [84, -64], [96, -72, 1]]);
      H(); fill(g, c); g.save(); H(); g.clip(); brush(g, [[-60, -238], [-150, -80], [-172, 60], [-170, 190]], 92, d, { pow: 0.3 }); brush(g, [[70, -220], [20, -120], [0, 20], [6, 170]], 40, m, { pow: 0.4 }); brush(g, [[-20, -236], [-74, -110], [-88, 40], [-84, 180]], 26, m, { pow: 0.4 }); brush(g, [[120, -104], [92, -154], [40, -182], [-20, -186]], 24, l, { k0: 0.05, k1: 0.88 }); brush(g, [[104, -92], [78, -128], [36, -148]], 11, l); brush(g, [[34, 150], [28, 40], [26, -30]], 10, d, { pow: 0.3 }); g.restore();
    } else { g.tex = 0; brush(g, [[128, -62], [139, -118], [112, -190], [44, -235], [-40, -241]], 12, G, { pow: 0.5 }); brush(g, [[121, -50], [112, -20], [126, 14], [150, 42]], 9, G, { pow: 0.4 }); brush(g, [[116 - J * 0.4, 146 + J], [116 - J * 0.4, 162 + J], [98, 185 + J]], 5, G); }
    g.restore();
  }
  function girl(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(s, s); const look = o.look || 'away', LE = '#8a4630', LD = '#5c2c22', slv = mix(I.YEL, '#a8571a', 0.12), slvS = mix(I.YEL, '#a8571a', 0.42), tw = o.tw ?? (look === 'you' ? 1 : 0);
    if (o.only === 'rim') { profile(g, { up: o.up, op: o.op, only: 'rim' }); g.restore(); return; }
    const rc = o.reach ?? 0, pm = o.palms ?? 0, out = rc > 0 || pm > 0;
    if (pm > 0) for (const q of [-1, 1]) { const px = q * (q < 0 ? lerp(232, 292, pm) : 292), py = lerp(q < 0 ? 470 : 150, 26, pm) + (q > 0 ? 16 * pm : 0); tube(g, [q * 150, 320], [q * lerp(q < 0 ? 236 : 316, 300, pm), lerp(q < 0 ? 440 : 322, 300, pm)], [px, py + 60], [88, 72, 52], q > 0 ? mix(HS.a, HS.b, 0.3) : HS.a, { sh: HS.b, folds: false, r: 0.3 }); palm(g, px, py + 40, q * 0.12, 1.12, q); tube(g, [q * 142, 306], [q * lerp(q < 0 ? 172 : 190, 190, pm), lerp(q < 0 ? 372 : 314, 312, pm)], [q * lerp(q < 0 ? 206 : 236, 236, pm), lerp(q < 0 ? 440 : 318, 312, pm)], [112, 108, 102], slv, { sh: slvS, folds: false, r: 0.5 }); }
    // the far half of her right arm, up to a fist on the strap in front of her shoulder; her left arm hanging
    if (!out) { tube(g, [362, 474], [330, 338], [180, 236], [66, 58, 46], HS.b, { folds: false, r: 0.3 }); hand(g, 'grip', 186, 252, -2.3, 0.92, 'tan', 1); }
    if (pm <= 0) hand(g, 'rest', -204, 676, 1.62, 0.98, 'tan', 1); if (pm <= 0) tube(g, [-150, 330], [-212, 480], [-204, 690], [88, 70, 52], mix(HS.a, HS.b, 0.12), { sh: HS.b, folds: false });
    backBust(g, { ...o, tw }); if (look === 'up') { g.save(); g.translate(0, 170); g.rotate(-(o.up ?? 0) * 0.7); g.translate(0, -170); nape(g, 30); g.restore(); } else nape(g); teeNeck(g);
    if (pm <= 0) tube(g, [-140, 306], [-184, 384], [-206, 462], [112, 106, 102], slv, { sh: slvS, folds: false, r: 0.4 });
    // the strap: over her right shoulder, down her back, torn off where the guitar was
    if (o.strap !== false) { const w = (o.sway ?? 0) * 14, K = -26 * tw; brush(g, [[150, 224], [122, 330], [66 + w * 0.4 + K, 470], [24 + w + K * 1.6, 610]], 46, LE, { pow: 0.05 }); brush(g, [[164, 234], [138, 334], [82 + w * 0.4 + K, 476], [42 + w + K * 1.6, 604]], 11, LD, { pow: 0.08 }); for (const i of [0, 1, 2]) { const u = 0.24 + i * 0.26; ell(g, lerp(144, 26, u) + w * u + K * u * 1.5, lerp(250, 590, u), 6, 6); fill(g, '#ffd45e'); } g.save(); g.translate(K * 1.6, 0); smooth(g, [[2 + w, 596, 1], [48 + w, 612, 1], [38 + w, 648, 1], [28 + w, 628], [18 + w, 660, 1], [10 + w, 630], [-4 + w, 640, 1]]); fill(g, LD); g.restore(); }
    if (look === 'you') PP.person(g, WHO.HER, 0, o.hy ?? 0, 1.02, { noBust: true, turn: 0.42, nod: -0.06, tilt: 0.05, look: [-0.75, -0.1], ...(o.face || {}) }); else if (look === 'up') profile(g, o); else { g.save(); g.translate(0, 190); g.rotate(o.tilt ?? 0); g.translate(0, -190); backHair(g, o); g.restore(); }
    // the near half of that arm: out to the elbow
    if (!out) { tube(g, [150, 320], [246, 412], [364, 478], [90, 76, 66], HS.a, { sh: HS.b, folds: false, r: 0.4 }); tube(g, [140, 306], [194, 346], [248, 386], [114, 110, 106], slv, { sh: slvS, folds: false, r: 0.5 }); }
    if (rc > 0) { const up = o.raise ?? 0, w = [lerp(lerp(330, 560, rc), 292, up), lerp(lerp(400, 236, rc), 150, up)]; hand(g, 'claw', w[0], w[1], lerp(-0.24, -1.4, up), 1.0, 'tan', 1); tube(g, [150, 320], [lerp(lerp(250, 340, rc), 320, up), lerp(lerp(384, 322, rc), 330, up)], w, [90, 74, 52], HS.a, { sh: HS.b, folds: false, r: 0.4 }); tube(g, [140, 306], [200, 322], [lerp(248, 268, rc), lerp(386, 328, rc)], [114, 110, 104], slv, { sh: slvS, folds: false, r: 0.5 }); }
    g.restore();
  }

  // the hoodie where he dropped it: a heap on the floor. (x, y) = the ground under its middle
  function heap(g, x, y, s) { const c = I.PUR, d = dk(c, 0.36), l = lt(c, 0.16); g.save(); g.translate(x, y); g.scale(s * 1.08, s * 0.66); g.save(); g.tex = 0; g.globalAlpha *= 0.24; ell(g, 14, 10, 210, 26); fill(g, INK); g.restore(); brush(g, [[110, -30], [190, -10], [262, 2]], 54, d, { pow: 0.12 }); const B = () => smooth(g, [[-190, 6, 1], [-206, -40], [-150, -92], [-70, -84], [-10, -128], [70, -110], [120, -64], [186, -40], [196, 6, 1]]); B(); fill(g, c); g.save(); B(); g.clip(); brush(g, [[-60, 10], [-20, -60], [60, -96]], 30, d, { pow: 0.3 }); brush(g, [[80, 14], [120, -40], [170, -30]], 34, d, { pow: 0.3 }); brush(g, [[-180, -20], [-140, -70], [-80, -66]], 16, l); g.restore(); smooth(g, [[-196, -16], [-160, -74], [-96, -70], [-66, -30], [-96, 4], [-160, 8]]); fill(g, l); smooth(g, [[-176, -14], [-148, -54], [-102, -52], [-84, -26], [-106, -4], [-154, -2]]); fill(g, dk(c, 0.5)); brush(g, [[-92, -4], [-60, 14], [-20, 10]], 9, I.CRM, { pow: 0.2 }); g.restore(); }

  // her cap, off her head: right way up (tipped), or upside down with coins in it (held out)
  function cap(g, x, y, rot, s, o = {}) {
    const c = I.TEA, d = dk(c), l = lt(c, 0.35); g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    if (o.coins) { ell(g, 0, -20, 138, 40); fill(g, '#0f4f4a'); for (const [a, b, k] of [[-74, -30, 0], [70, -32, 1], [-34, -40, 1], [30, -42, 0], [0, -30, 0], [-54, -54, 0], [52, -58, 0], [-8, -62, 1], [20, -74, 0], [-28, -78, 0]]) { const m = k ? '#dfe3e8' : '#ffc22b'; ell(g, a, b + 5, 25, 14); fill(g, dk(m, 0.4)); ell(g, a, b, 25, 14); fill(g, m); ell(g, a, b, 15, 8); fill(g, dk(m, 0.16)); }
      const B = () => smooth(g, [[-138, -22, 1], [-172, 38], [-140, 108], [0, 136], [140, 108], [172, 38], [138, -22, 1], [80, 8], [0, 16], [-80, 8]]); B(); fill(g, c); g.save(); B(); g.clip(); brush(g, [[110, -10], [160, 50], [70, 130]], 80, d, { pow: 0.3 }); brush(g, [[-140, 40], [-110, 96], [-40, 118]], 13, l); g.restore();
      smooth(g, [[-140, -26, 1], [-80, 4], [0, 14], [80, 4], [140, -26, 1], [146, 16, 1], [84, 44], [0, 54], [-84, 44], [-146, 16, 1]]); fill(g, I.YEL); smooth(g, [[-104, 34, 1], [0, 50], [104, 34, 1], [92, 72], [0, 92], [-92, 72]]); fill(g, '#17203a'); brush(g, [[-70, 62], [0, 74], [66, 62]], 8, '#4a5a86'); ell(g, 0, 112, 21, 17); fill(g, I.CRM); ell(g, 0, 112, 11, 9); fill(g, I.RED); }
    else { const D = () => smooth(g, [[-126, 0, 1], [-168, -40], [-158, -104], [-90, -132], [0, -142], [90, -132], [158, -104], [168, -40], [126, 0, 1], [60, -16], [0, -20], [-60, -16]]); D(); fill(g, c); g.save(); D(); g.clip(); brush(g, [[96, -150], [150, -70], [130, 10]], 84, d, { pow: 0.3 }); brush(g, [[-130, -96], [-70, -118], [0, -126]], 13, l); g.restore(); smooth(g, [[-128, -34, 1], [0, -58], [128, -34, 1], [128, 4, 1], [0, -18], [-128, 4, 1]]); fill(g, I.YEL); smooth(g, [[-118, 2, 1], [0, -20], [118, 2, 1], [96, 28], [0, 18], [-96, 28]]); fill(g, '#17203a'); ell(g, 0, -86, 25, 25); fill(g, I.CRM); ell(g, 0, -86, 13, 13); fill(g, I.RED); }
    g.restore();
  }
  // the conductor with her handset, wherever she is: head units, (x, y) her eyes. o: op, and the head's own acting; kind (her helpful
  // face); mic (1 at her lips .. 0 lowered to her chest); tap (0..1 a finger to her temple); wave (0..1 waving people through, o.wv the swing)
  function conductor(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s); const c = lt(I.TEA, 0.1), dark = '#2b3350', { kind, mic = 1, tap = 0, wave = 0, wv = 0, thumb = 0, tip = 0, coins = 0, show = 0, legs, radio = 1, ...face } = o, m = 1 - mic, up = Math.max(tap, wave, thumb, tip, coins, show), bare = tip > 0.8 || coins > 0;
    if (legs) { for (const q of [-1, 1]) { shoe(g, q * 62 + 4, 1478, 0.02, 0.98, '#2b3350', q); tube(g, [q * 58, 1060], [q * 62, 1270], [q * 60, 1470], [118, 98, 78], q > 0 ? '#222a44' : '#2b3350', { folds: false }); } }
    const cuff = (a, b) => brush(g, [a, b], 24, I.YEL, { pow: 0.12 });
    if (up <= 0) { tube(g, [-150, 338], [-206, 560], [-150, 770], [108, 92, 66], dk(I.TEA, 0.1), { r: 0.36 }); hand(g, 'rest', -146, 772, 1.35, 1.02, 'fair', 1); cuff([-176, 742], [-116, 760]); }
    PP.person(g, bare ? WHO.BARE : kind ? WHO.KIND : WHO.COND, 0, 0, 1, { bot: legs ? 1130 : 1500, ...face });
    // her open hand, showing you something over to our left
    if (show > 0) { const E = [lerp(-206, -330, show), lerp(560, 452, show)], Wr = [lerp(-150, -352, show), lerp(770, 214, show)]; hand(g, 'rest', Wr[0], Wr[1], lerp(1.35, Math.PI + 0.42, show), 1.16, 'fair', -1); tube(g, [-146, 344], E, Wr, [112, 98, 70], lt(I.TEA, 0.04), { r: 0.3 }); const an = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), q = an + Math.PI / 2; cuff([Wr[0] + Math.cos(q) * 36 - Math.cos(an) * 10, Wr[1] + Math.sin(q) * 36 - Math.sin(an) * 10], [Wr[0] - Math.cos(q) * 36 - Math.cos(an) * 10, Wr[1] - Math.sin(q) * 36 - Math.sin(an) * 10]); }
    // a thumb at her own chest; two fingers on the peak of her cap; the cap held out
    else if (thumb > 0 || tip > 0 || coins > 0) { const E = thumb > 0 ? [-318, lerp(560, 540, thumb)] : tip > 0 ? [-318, lerp(560, 330, tip)] : [-296, 560], Wr = thumb > 0 ? [lerp(-150, -212, thumb), lerp(770, 440, thumb)] : tip > 0 ? [lerp(-150, -214, tip), lerp(770, -150 - 60 * Math.max(0, tip - 0.5) * 2, tip)] : [-330, 800], an = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]);
      if (coins > 0) { hand(g, 'rest', -196, 836, 0.7, 1.12, 'fair', -1); hand(g, 'rest', 206, 836, Math.PI - 0.7, 1.12, 'fair', 1); cap(g, 5, 830, 0, 1.36, { coins: 1 }); tube(g, [-146, 344], [-276, 600], [-206, 812], [112, 96, 70], lt(I.TEA, 0.04), { r: 0.36 }); cuff([-238, 800], [-174, 818]); tube(g, [146, 344], [280, 600], [214, 812], [108, 94, 68], dk(I.TEA, 0.08), { r: 0.36 }); cuff([182, 818], [246, 800]); for (const q of [-1, 1]) brush(g, [[q * 206, 822], [q * 186, 796], [q * 146, 800]], 30, SKIN.fair.a, { pow: 0.2 }); g.restore(); return; }
      else { if (tip > 0.8) { const c = (tip - 0.8) / 0.2; cap(g, -34 - 22 * c, -84 - 72 * c, -0.24 * c, 0.98); } tube(g, [-146, 344], E, Wr, [112, 96, 68], lt(I.TEA, 0.04), { r: 0.36 }); if (thumb > 0) fistThumb(g, Wr[0], Wr[1], -0.1, 1.34); else hand(g, 'grip', Wr[0], Wr[1], -0.5, 1.02, 'fair', 1); const q = an + Math.PI / 2; cuff([Wr[0] + Math.cos(q) * 34 - Math.cos(an) * 8, Wr[1] + Math.sin(q) * 34 - Math.sin(an) * 8], [Wr[0] - Math.cos(q) * 34 - Math.cos(an) * 8, Wr[1] - Math.sin(q) * 34 - Math.sin(an) * 8]); } }
    else if (up > 0) { const E = wave > 0 ? [-300, lerp(520, 440, wave)] : [lerp(-206, -306, tap), lerp(560, 420, tap)], Wr = wave > 0 ? [lerp(-150, -300 + wv * 60, wave), lerp(770, 196 - Math.abs(wv) * 10, wave)] : [lerp(-150, -234, tap), lerp(770, 72, tap)], an = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]);
      tube(g, [-146, 344], E, Wr, [112, 96, 68], lt(I.TEA, 0.04), { r: 0.36 }); if (wave > 0) hand(g, 'rest', Wr[0], Wr[1], an + wv * 0.5, 1.04, 'fair', -1); else hand(g, tap > 0.5 ? 'point' : 'rest', Wr[0], Wr[1], tap > 0.5 ? -0.82 : an, 1.04, 'fair', 1); const q = an + Math.PI / 2; cuff([Wr[0] + Math.cos(q) * 34 - Math.cos(an) * 6, Wr[1] + Math.sin(q) * 34 - Math.sin(an) * 6], [Wr[0] - Math.cos(q) * 34 - Math.cos(an) * 6, Wr[1] - Math.sin(q) * 34 - Math.sin(an) * 6]); }
    // the radio on her chest, its curly lead, the handset in her other hand
    const M = [lerp(56, 74, m), lerp(206, 474, m)], Wr = [lerp(114, 134, m), lerp(322, 590, m)], El = [lerp(286, 268, m), lerp(520, 640, m)]; brush(g, [[-66, 250], [6, 430], [84, 672]], 13, '#22304a', { pow: 0.08 });
    RR(g, 52, 660, 74, 104, 12); fill(g, dark); RR(g, 62, 672, 54, 30, 5); fill(g, '#8fb8c0'); { const a = [96, 660], b = [M[0] + 30, M[1] + 92], P = []; for (let i = 0; i <= 6; i++) { const u = i / 6; P.push([lerp(a[0], b[0], u) + (i % 2 ? 22 : -22) * (i && i < 6 ? 1 : 0) + 16 * m * Math.sin(u * 3.1), lerp(a[1], b[1], u) + 40 * m * Math.sin(u * 3.1)]); } brush(g, P, 10, dark, { pow: 0.05 }); }
    tube(g, [150, 344], El, [Wr[0] + 6, Wr[1] + 8], [108, 92, 68], c, { r: 0.2 }); cuff([Wr[0] - 22, Wr[1] + 20], [Wr[0] + 26, Wr[1] - 8]);
    g.save(); g.translate(M[0], M[1]); g.rotate(lerp(-0.22, -0.1, m)); RR(g, -42, -56, 84, 118, 26); fill(g, dark); RR(g, -34, -48, 68, 62, 18); fill(g, '#4a5a86'); for (let i = 0; i < 4; i++) { g.fillStyle = '#141a2c'; g.fillRect(-24, -39 + i * 13, 48, 5); } RR(g, -50, 14, 13, 34, 5); fill(g, I.RED); g.restore();
    hand(g, 'mic', Wr[0], Wr[1], -2.2, 1.04, 'fair', -1); g.restore();
  }

  // a knee for a hip and an ankle: two bones, bending forward (dir -1 = to our left)
  function knee(h, a, L1, L2, dir) { const dx = a[0] - h[0], dy = a[1] - h[1], d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 12, (L1 + L2) * 0.995), c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), an = Math.atan2(dy, dx) - dir * Math.acos(clamp(c, -1, 1)); return [h[0] + Math.cos(an) * L1, h[1] + Math.sin(an) * L1]; }
  // tiptoeing to our left: n steps from t0, each `dur` long and `len` px, one foot down while the other travels. Returns how far the body
  // has come and the pose's legs, with the feet where they stand on the ground. s = the figure's scale
  function tiptoe(J, t, t0, dur, n, len, s) {
    const k = clamp((t - t0) / dur, 0, n), i = Math.min(n - 1, Math.floor(k)), f = clamp(k - i), e = PP.mj(clamp(f * 1.12)), body = (i + (f < 1 ? PP.mj(f) * 0.6 + f * 0.4 : 1)) * len / 2, P = { back: 0, front: 0 }, mv = i % 2 ? 'front' : 'back';
    P.back = Math.ceil(i / 2) * len; P.front = Math.floor(i / 2) * len; const lift = k >= n ? 0 : Math.sin(Math.PI * clamp(f * 1.12)); P[mv] += e * len; if (k >= n) { P.back = Math.ceil(n / 2) * len; P.front = Math.floor(n / 2) * len; }
    const G = (a, w) => [a[0] + (body - P[w]) / s, a[1] - (w === mv ? 30 * lift : 0)], up = Math.sin(Math.PI * f) * 5 * (k > 0 && k < n ? 1 : 0), Q = { ...J, hip: [J.hip[0], J.hip[1] - up], chest: [J.chest[0], J.chest[1] - up * 1.3], head: [J.head[0], J.head[1] - up * 1.5, J.head[2]] };
    const a1 = G(J.ll[2], 'front'), a2 = G(J.rl[2], 'back'), h1 = [J.ll[0][0], J.ll[0][1] - up], h2 = [J.rl[0][0], J.rl[0][1] - up]; Q.ll = [h1, knee(h1, a1, 140, 143, -1), a1]; Q.rl = [h2, knee(h2, a2, 138, 140, -1), a2]; Q.lf = [J.lf[0] + (mv === 'front' ? 0.5 * lift : 0), J.lf[1]]; Q.rf = [J.rf[0] + (mv === 'back' ? 0.3 * lift : 0), J.rf[1]]; return { J: Q, gone: body };
  }

  window.BD = { tube, hand, shoe, figure, FIT, POSE, mixJ, handTicket, handDoor, emptyHoodie, heap, sleeve, conductor, cap, palm, girl, shoeFront, knee, tiptoe };
})();
