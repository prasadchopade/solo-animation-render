// body.js: whole people and whole animals. Same cut-paper light as fig.js: one lamp on the left, every form in two tones.
(() => {
  const P = window.PAINT, { mix } = P, { N, sh, curve, poly, head, bust, arm, HAIRC } = window.FIG, NT = window.NIGHT, { INK } = NT, { lerp, clamp, mulberry32 } = window.C;
  const path = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };

  // ------------------------------------------------------------------ who's who. The same four things all film: his ears, his shoes; her glasses, her scarf
  const HIM = { hair: 'side', hairC: 'dark', skin: N.skinA, ears: 2.5, nose: 2, mouth: 'flat', eyes: 'open', w: 39, h: 70, collar: true, top: '#33454f', brow: 2, knit: -.4 };
  const HER = { hair: 'bun', hairC: 'dark', skin: N.skinB, glasses: true, eyes: 'open', mouth: 'flat', ears: .7, w: 40, h: 66, jaw: .68, top: '#22323c', brow: 3, knit: -.3 };

  // a shoe from the front: two-tone, his only vanity. (0, 0) is the ground under it
  function shoeF(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
    if (o.two) { g.fillStyle = N.cream; curve(g, [[-21, -8], [-20, -30], [-12, -46], [12, -46], [20, -30], [22, -8], [14, 2], [-14, 2]]); g.fill(); g.fillStyle = N.slate; g.save(); curve(g, [[-21, -8], [-20, -30], [-12, -46], [12, -46], [20, -30], [22, -8], [14, 2], [-14, 2]]); g.clip(); g.fillRect(6, -50, 30, 60); g.restore(); g.fillStyle = INK; curve(g, [[-23, -7], [-19, -22], [0, -27], [19, -22], [24, -7], [15, 3], [-15, 3]]); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; for (const yy of [-34, -41]) { g.beginPath(); g.moveTo(-9, yy); g.lineTo(9, yy - 1); g.stroke(); } g.strokeStyle = N.slate; g.lineWidth = 3; g.beginPath(); g.moveTo(-15, -12); g.quadraticCurveTo(-10, -20, 0, -21); g.stroke(); }
    else { g.fillStyle = o.col || INK; curve(g, [[-21, -7], [-17, -30], [-13, -50], [13, -50], [17, -30], [22, -7], [13, 3], [-13, 3]]); g.fill(); g.strokeStyle = '#4e616b'; g.lineWidth = 3; g.beginPath(); g.moveTo(-16, -10); g.quadraticCurveTo(-13, -26, -11, -42); g.stroke(); }
    g.restore();
  }
  // a shoe from the side, toe to the right. (0, 0) is the ankle's ground point; r tips it about the toe or heel
  function shoeS(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.rotate((o.r || 0) * Math.PI / 180); g.scale(s * (o.dir || 1), s);
    const up = () => curve(g, [[-26, -4], [-28, -34], [-22, -52], [10, -52], [18, -36], [48, -26], [70, -14], [70, -3]]);
    if (o.two) { up(); g.fillStyle = N.cream; g.fill(); g.save(); up(); g.clip(); g.fillStyle = INK; curve(g, [[40, -40], [50, -18], [44, 6], [90, 6], [90, -40]]); g.fill(); curve(g, [[-40, -60], [-12, -40], [-8, -14], [-14, 6], [-40, 6]]); g.fill(); g.fillStyle = N.slate; g.fillRect(-40, -8, 130, 12); g.restore(); g.fillStyle = INK; path(g, [[-29, -5], [72, -5], [70, 3], [-6, 3], [-8, 8], [-29, 8]]); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; for (const [a, b] of [[12, -44], [20, -38], [28, -33]]) { g.beginPath(); g.moveTo(a - 6, b + 8); g.lineTo(a + 3, b - 2); g.stroke(); } }
    else { // her boot: laced to the shin, a small heel
      const bt = () => curve(g, [[-24, -2], [-27, -34], [-22, -104], [16, -104], [16, -44], [46, -28], [68, -14], [68, -2]]); bt(); g.fillStyle = o.col || INK; g.fill(); g.save(); bt(); g.clip(); g.fillStyle = o.lit || '#3c505b'; curve(g, [[-40, -110], [-14, -104], [-16, -40], [-20, 0], [-44, 0]]); g.fill(); g.restore(); g.fillStyle = INK; path(g, [[-27, -4], [70, -4], [68, 4], [-4, 4], [-8, 14], [-26, 14]]); g.fill(); }
    g.restore();
  }

  // ------------------------------------------------------------------ somebody sitting, square on. (0, 0) is the middle of the seat's front edge. Heads are 455 above it at s = 1
  // o: who 'him' | 'her' | 'gran' | 'grandpa' · x y s · face {..head overrides} · lean (px at the shoulders) · armL/armR: { h: [x, y], e: [x, y], hand, r, col } drawn after the body · before(g) behind the torso
  function sit(g, o) {
    const her = o.who === 'her' || o.who === 'gran', F = { ...(her ? HER : HIM), ...(o.face || {}) }, top = F.top, L = o.lean || 0, trS = o.trS || (her ? '#141f27' : '#1a262e'), trL = o.trL || (her ? '#3a4f5a' : '#41555f');
    g.save(); g.translate(o.x, o.y); g.scale(o.s ?? 1, o.s ?? 1); g.lineJoin = 'round'; g.lineCap = 'round';
    if (o.before) o.before(g);
    // standing: two straight legs under the jacket's hem
    if (o.stand) { const f = o.stand === true ? {} : o.stand; for (const k of [1, -1]) { const q = (k < 0 ? f.l : f.r) || {}, x0 = k * 34, x1 = q.x ?? k * 40, y1 = 452 + (q.y || 0), kx = (x0 + x1) / 2 + (q.k || 0), ky = 210 + (q.y || 0) * .4; g.fillStyle = k < 0 ? trL : trS; const z = her ? .56 : 1; path(g, [[x0 - 40 * z, -120], [x0 + 40 * z, -120], [kx + 31 * z, ky], [x1 + 24 * z, y1 - 54], [x1 - 24 * z, y1 - 54], [kx - 31 * z, ky]]); g.fill(); g.fillStyle = o.trS || mix(trS, N.night, .2); path(g, [[x0 + 4 * z, -120], [x0 + 40 * z, -120], [kx + 31 * z, ky], [x1 + 24 * z, y1 - 54], [x1 + 6 * z, y1 - 54], [kx + 4 * z, ky]]); g.fill(); if (her) { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? INK : k < 0 ? N.cream : N.slate; g.fillRect(x1 - 15.5, y1 - 146 + i * 10, 31, 10.5); } g.fillStyle = INK; g.fillRect(x1 - 15, y1 - 96, 30, 62); if (k < 0) { g.fillStyle = '#4e616b'; g.fillRect(x1 - 15, y1 - 96, 7, 58); } } if (!her) { g.fillStyle = k < 0 ? N.pale : N.slate; g.fillRect(x1 - 13, y1 - 56, 26, 16); } shoeF(g, x1, y1, her ? 1.02 : 1.12, { two: o.two ?? !her, flip: k > 0 }); } }
    if (o.stand && her) { g.fillStyle = sh(top, .5); path(g, [[-86, -110], [86, -110], [112, 170], [0, 186], [-112, 170]]); g.fill(); g.fillStyle = mix(top, N.slate, .2); path(g, [[-86, -110], [-26, -110], [-40, 182], [-112, 170]]); g.fill(); }
    if (!o.stand) {
    // shins and shoes
    const kn = o.knees ?? (her ? 30 : 62), ft = o.feet ?? (her ? 24 : 58);
    for (const k of [1, -1]) { const x0 = k * kn, x1 = k * ft, w0 = her ? 20 : 25, w1 = her ? 16 : 23, y1 = her ? 200 : 214; g.fillStyle = k < 0 ? mix(trL, N.night, .3) : trS; path(g, [[x0 - w0, 20], [x0 + w0, 20], [x1 + w1, y1], [x1 - w1, y1]]); g.fill(); g.fillStyle = mix(trS, N.night, .25); path(g, [[x0 + 4, 20], [x0 + w0, 20], [x1 + w1, y1], [x1 + 7, y1]]); g.fill();
      if (!her) { g.fillStyle = k < 0 ? N.pale : N.slate; g.fillRect(x1 - 13, 213, 26, 14); } shoeF(g, x1, 268, her ? 1.02 : 1.1, { two: !her, flip: k > 0 }); }
    if (her) for (const k of [1, -1]) { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? INK : k < 0 ? N.cream : N.slate; g.fillRect(k * ft - 15.5, 136 + i * 10, 31, 10.5); } g.fillStyle = INK; g.fillRect(k * ft - 15, 176, 30, 60); if (k < 0) { g.fillStyle = '#4e616b'; g.fillRect(-ft - 15, 176, 7, 56); } }
    // the lap: a lit top, and the drop at the knees
    const topL = mix(top, N.slate, .42), topS = mix(top, N.slate, .14);
    if (her) { g.fillStyle = sh(top, .5); path(g, [[-92, 8], [92, 8], [84, 126], [0, 138], [-84, 126]]); g.fill(); g.fillStyle = mix(top, N.night, .1); path(g, [[-92, 8], [-30, 8], [-26, 134], [-84, 126]]); g.fill();
      const lp = () => { g.beginPath(); g.moveTo(-76, -84); g.lineTo(76, -84); g.quadraticCurveTo(96, -40, 96, 4); g.quadraticCurveTo(60, 22, 6, 12); g.quadraticCurveTo(-50, 24, -96, 6); g.quadraticCurveTo(-96, -40, -76, -84); g.closePath(); }; lp(); g.fillStyle = topS; g.fill(); g.save(); lp(); g.clip(); g.fillStyle = topL; path(g, [[-120, -90], [-14, -90], [-8, 30], [-120, 30]]); g.fill(); g.restore(); }
    else for (const k of [1, -1]) { const th = () => { g.beginPath(); g.moveTo(k * 4, -78); g.lineTo(k * 86, -78); g.quadraticCurveTo(k * 98, -30, k * 94, 12); g.quadraticCurveTo(k * 88, 36, k * 62, 36); g.quadraticCurveTo(k * 36, 36, k * 30, 12); g.quadraticCurveTo(k * 20, -30, k * 4, -60); g.closePath(); }; th(); g.fillStyle = k < 0 ? trL : mix(trS, N.slate, .16); g.fill(); g.save(); th(); g.clip(); g.fillStyle = k < 0 ? trS : mix(trS, N.night, .2); if (k < 0) path(g, [[-44, -90], [20, -90], [20, 50], [-40, 50]]); else path(g, [[70, -90], [120, -90], [120, 50], [76, 50]]); g.fill(); g.restore(); }
    }
    // the trunk leans from the seat; the head goes with it
    g.save(); g.transform(1, 0, -L / 330, 1, 0, 0); bust(g, { ...F, x: 0, y: -455, r: (F.r || 0), bh: o.stand ? (her ? 380 : 470) : her ? 380 : 392, sw: F.sw ?? (her ? 80 : 94) });
    if (her) { NT.stripes(g, [[-50, -378], [-34, -352], [0, -342], [36, -352], [52, -380]], 40, 7, { dark: .6 }); if (o.tail !== false) NT.stripes(g, [[24, -350], [30, -300], [25, -246], [30, -190]], 36, 7, { dark: -1 }); g.fillStyle = N.pale; for (const y of [-250, -180, -110]) { g.beginPath(); g.arc(-14, y, 7.5, 0, 7); g.fill(); } g.strokeStyle = mix(top, N.slate, .4); g.lineWidth = 2.6; g.beginPath(); g.moveTo(6, -320); g.quadraticCurveTo(2, -180, 8, -50); g.stroke(); }
    else { // jacket lapels and a thin tie
      g.fillStyle = N.cream; path(g, [[-24, -374], [0, -342], [26, -374], [14, -268], [-10, -268]]); g.fill(); g.fillStyle = N.slate; path(g, [[4, -346], [26, -374], [14, -268], [2, -268]]); g.fill(); g.fillStyle = INK; path(g, [[-6, -345], [8, -345], [11, -270], [1, -256], [-9, -270]]); g.fill(); g.fillStyle = mix(top, N.slate, .34); path(g, [[-30, -376], [-50, -340], [-34, -322], [-42, -312], [0, -236], [-2, -262]]); g.fill(); g.fillStyle = sh(top, .3); path(g, [[30, -376], [50, -340], [36, -322], [44, -312], [2, -236], [6, -262]]); g.fill(); g.fillStyle = INK; for (const y of [-206, -150]) { g.beginPath(); g.arc(6, y, 6, 0, 7); g.fill(); } }
    g.restore();
    const sx = her ? 66 : 80, S = (k) => [k * sx + L * .98, -318];
    for (const k of [1, -1]) { const a = k < 0 ? o.armL : o.armR; if (!a) continue; const col = a.col || (k < 0 ? mix(top, N.slate, .3) : mix(top, N.slate, .1)); arm(g, S(k), a.e, a.h, [54, 47, 37], col, { dark: .5, flip: a.flip }); if (a.cuff !== false && !her) { const d = Math.atan2(a.h[1] - a.e[1], a.h[0] - a.e[0]); g.save(); g.translate(a.h[0], a.h[1]); g.rotate(d); g.fillStyle = N.cream; g.fillRect(-2, -16, 9, 32); g.restore(); }
      const sk = k < 0 ? F.skin : mix(F.skin, N.night, .14), H = a.hand || 'fist', hx = a.hx ?? 0, hy = a.hy ?? 0; if (H === 'fist') NT.fist(g, a.h[0] + hx, a.h[1] + hy, 1.02, a.r || 0, sk, { flip: a.hflip }); else if (H === 'point') pointHand(g, a.h[0] + hx, a.h[1] + hy, 1.05, a.r || 0, sk, { flip: a.hflip }); else if (H === 'rest') restHand(g, a.h[0] + hx, a.h[1] + hy, 1.02, a.r || 0, sk, { flip: a.hflip }); else if (H === 'flat') NT.flatHand(g, a.h[0], a.h[1], .9, a.r || 0, sk, { flip: a.hflip }); }
    if (o.after) o.after(g);
    g.restore();
  }

  // a hand pointing to the right; (0, 0) is the wrist
  function pointHand(g, x, y, s, r, skin, o = {}) {
    g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180); g.scale(s, o.flip ? -s : s); const D = sh(skin, .5); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = skin; g.lineWidth = 12; g.beginPath(); g.moveTo(34, -11); g.lineTo(70, -13); g.stroke();                                  // the finger
    g.fillStyle = skin; curve(g, [[-4, -14], [20, -20], [42, -16], [48, 0], [44, 17], [24, 21], [-2, 14]]); g.fill(); g.fillStyle = D; curve(g, [[8, 14], [44, 4], [45, 17], [24, 22], [2, 16]]); g.fill();
    g.strokeStyle = D; g.lineWidth = 2.2; for (const d of [-2, 7]) { g.beginPath(); g.moveTo(26, d); g.lineTo(46, d); g.stroke(); } g.beginPath(); g.moveTo(34, -5); g.lineTo(68, -7.5); g.stroke();
    g.strokeStyle = skin; g.lineWidth = 11; g.beginPath(); g.moveTo(12, -10); g.quadraticCurveTo(26, -8, 33, 2); g.stroke(); g.strokeStyle = D; g.lineWidth = 1.8; g.beginPath(); g.moveTo(16, -3); g.quadraticCurveTo(26, -1, 31, 7); g.stroke();
    g.restore();
  }
  // a hand cupped beside a mouth: its near edge lies on the cheek, the fingers lean in over it, the thumb is under the jaw. Drawn in the head's units, the head at (0, 0)
  function cupHand(g, skin, o = {}) {
    const D = sh(skin, .46), M = mix(skin, N.night, .2), k = o.k || 0; g.save(); g.translate(6 + k * 3, 24 + k * -2); g.scale(.86, .86); g.rotate((o.r || 0) * Math.PI / 180); g.lineCap = 'round'; g.lineJoin = 'round';
    g.fillStyle = D; curve(g, [[23, 62], [10, 66], [4, 74], [12, 82], [34, 84], [48, 76], [40, 62]]); g.fill();                                  // the thumb, under the chin
    g.fillStyle = M; curve(g, [[40, -22], [50, -26], [60, -14], [70, 14], [74, 46], [70, 82], [46, 92], [38, 60]]); g.fill();                      // the back of the hand, turned away
    for (const [x0, y0, x1, y1, c, w] of [[62, 40, 52, -18, D, 11], [54, 42, 44, -25, M, 12], [45, 44, 35, -27, skin, 12.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + 3, (y0 + y1) / 2, x1, y1); g.stroke(); }
    g.fillStyle = skin; curve(g, [[26, -24], [35, -30], [40, -22], [43, 10], [52, 44], [56, 74], [46, 90], [32, 82], [25, 58], [22, 30], [23, 0]]); g.fill();      // the near edge: the finger that touches her face
    g.strokeStyle = D; g.lineWidth = 2; g.beginPath(); g.moveTo(40, -18); g.quadraticCurveTo(45, 12, 51, 40); g.stroke(); g.beginPath(); g.moveTo(24, 26); g.quadraticCurveTo(30, 29, 38, 27); g.stroke(); g.beginPath(); g.moveTo(23, 4); g.quadraticCurveTo(29, 6, 36, 4); g.stroke();
    g.restore();
  }
  // a hand lying on something, back up, fingers to the right; (0, 0) is the wrist
  function restHand(g, x, y, s, r, skin, o = {}) {
    g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180); g.scale(o.flip ? -s : s, s); const D = sh(skin, .5); g.lineCap = 'round';
    for (const [a, l] of [[-10, 60], [-1, 66], [8, 62], [16, 50]]) { g.strokeStyle = a > 10 ? D : skin; g.lineWidth = 10; g.beginPath(); g.moveTo(26, a * .8); g.lineTo(l, a + 3); g.stroke(); }
    g.fillStyle = skin; curve(g, [[-4, -13], [22, -17], [38, -14], [42, 6], [34, 18], [8, 18], [-4, 13]]); g.fill(); g.fillStyle = D; curve(g, [[2, 12], [36, 8], [36, 19], [8, 19]]); g.fill(); g.strokeStyle = D; g.lineWidth = 1.8; for (const a of [-5.5, 3.5, 12]) { g.beginPath(); g.moveTo(34, a * .9); g.lineTo(56, a + 3); g.stroke(); } g.restore();
  }

  // ------------------------------------------------------------------ a head from the side, facing right (dir -1: left). Same size as fig.js heads
  function prof(g, o) {
    const { skin = N.skinB, shade = 0, eyes = 'open', mouth = 'flat', nose = 1, ears = 1, lit = 'front' } = o, L = mix(skin, '#171a1f', shade * .72), S = mix(mix(skin, '#241f1f', .6), N.night, shade * .5), hc0 = HAIRC[o.hairC] || o.hairC || HAIRC.ink, hc = mix(hc0, N.night, .1 + shade * .5), hl = mix(mix(hc0, N.cream, .24), N.night, shade * .7), ink = '#120f10', n = nose;
    g.save(); g.translate(o.x || 0, o.y || 0); g.scale((o.dir || 1) * (o.s ?? 1), o.s ?? 1); g.rotate((o.r || 0) * Math.PI / 180); g.lineCap = 'round'; g.lineJoin = 'round';
    if (o.neck !== false) { g.fillStyle = S; path(g, [[-36, 20], [18, 44], [20, 112], [-44, 112]]); g.fill(); if (lit === 'front') { g.fillStyle = L; path(g, [[6, 58], [18, 48], [20, 112], [8, 112]]); g.fill(); } else { g.fillStyle = L; path(g, [[-36, 40], [-22, 44], [-26, 112], [-44, 112]]); g.fill(); } }
    if (o.hair === 'bun') { g.fillStyle = hc; g.beginPath(); g.ellipse(-52, -62, 25, 23, .3, 0, 7); g.fill(); g.strokeStyle = hl; g.lineWidth = 2; g.beginPath(); g.ellipse(-52, -62, 16, 13, .3, .4, 3.4); g.stroke(); }
    const f = () => { g.beginPath(); g.moveTo(2, -68); g.quadraticCurveTo(34, -64, 41, -36); g.lineTo(43, -22); g.quadraticCurveTo(38, -14, 41, -8); g.lineTo(50 + 13 * n, 13 + 3 * n); g.quadraticCurveTo(50 + 12 * n, 21 + 3 * n, 43, 21 + 2 * n); g.lineTo(46, 31 + n); if (mouth === 'o' || mouth === 'talk') { g.lineTo(34, 35 + n); g.lineTo(44, 42 + n); } else { g.lineTo(39, 36 + n); } g.quadraticCurveTo(47, 42 + n, 40, 48 + n); g.quadraticCurveTo(46, 60, 32, 66); g.quadraticCurveTo(16, 70, 0, 56); g.quadraticCurveTo(-18, 46, -26, 28); g.lineTo(-46, 20); g.quadraticCurveTo(-60, -10, -46, -42); g.quadraticCurveTo(-30, -68, 2, -68); g.closePath(); };
    f(); g.fillStyle = lit === 'front' ? S : L; g.fill(); g.save(); f(); g.clip(); g.fillStyle = lit === 'front' ? L : S; g.beginPath(); g.moveTo(14, -80); g.quadraticCurveTo(20, -30, 12, -10); g.lineTo(16, 20); g.lineTo(4, 34); g.lineTo(12, 80); g.lineTo(120, 80); g.lineTo(120, -80); g.closePath(); g.fill(); g.restore();
    // eye, brow, mouth
    const ey = -9, ex = 27; if (eyes === 'shut') { g.strokeStyle = ink; g.lineWidth = 3.4; g.beginPath(); g.moveTo(ex - 9, ey); g.quadraticCurveTo(ex, ey + 6, ex + 9, ey + 1); g.stroke(); } else { g.fillStyle = N.cream; g.beginPath(); g.moveTo(ex - 10, ey + 2); g.quadraticCurveTo(ex + 2, ey - 9, ex + 10, ey - 5); g.quadraticCurveTo(ex + 11, ey + 3, ex + 7, ey + 7); g.quadraticCurveTo(ex - 3, ey + 7, ex - 10, ey + 2); g.fill(); g.save(); g.clip(); g.fillStyle = ink; g.beginPath(); g.ellipse(ex + 5 + (o.look ? o.look[0] * 3 : 0), ey + (o.look ? o.look[1] * 3 : 0), 4, 6, 0, 0, 7); g.fill(); g.restore(); g.strokeStyle = ink; g.lineWidth = 3.8; g.beginPath(); g.moveTo(ex - 11, ey + 1); g.quadraticCurveTo(ex + 1, ey - (eyes === 'lid' ? 5 : 10), ex + 11, ey - 5); g.stroke(); }
    g.fillStyle = hc; path(g, [[ex - 12, ey - 17 - (o.brow || 0)], [ex + 13, ey - 21 - (o.brow || 0)], [ex + 13, ey - 16 - (o.brow || 0)], [ex - 12, ey - 11 - (o.brow || 0)]]); g.fill();
    g.strokeStyle = ink; g.lineWidth = 3.2; g.beginPath(); if (mouth === 'flat') { g.moveTo(40, 36 + n); g.lineTo(25, 37 + n); } else if (mouth === 'smile') { g.moveTo(41, 35 + n); g.quadraticCurveTo(30, 41 + n, 21, 33 + n); } else { g.moveTo(35, 36 + n); g.lineTo(24, 38 + n); } g.stroke();
    // hair
    const H = { side: [[40, -40], [44, -66], [22, -84], [-14, -86], [-46, -68], [-61, -34], [-56, 8], [-44, 26], [-36, 8], [-30, -14], [-18, -26], [-4, -24], [4, -40], [22, -50]], bun: [[38, -46], [24, -72], [-8, -80], [-40, -70], [-58, -38], [-56, -4], [-42, 18], [-32, 10], [-26, -14], [-16, -24], [2, -30], [20, -52]] }[o.hair]; if (H) { curve(g, H); g.fillStyle = hc; g.fill(); g.save(); curve(g, H); g.clip(); g.fillStyle = hl; if (lit === 'front') curve(g, [[44, -44], [34, -74], [10, -92], [-4, -84], [16, -70], [28, -50]]); else curve(g, [[-62, 0], [-66, -46], [-40, -80], [-26, -78], [-48, -44], [-50, 4]]); g.fill(); g.restore(); }
    // ear, over the hair: a rim, and the hollow inside it
    { const rx = 7 + ears * 6.2, ry = 13 + ears * 7.2, ex2 = -13 - ears * 2.4; g.fillStyle = L; g.beginPath(); g.ellipse(ex2, -1, rx, ry, -.2, 0, 7); g.fill(); g.fillStyle = S; g.beginPath(); g.moveTo(ex2 + rx * .5, -ry * .1); g.quadraticCurveTo(ex2 + rx * .3, -ry * .72, ex2 - rx * .32, -ry * .5); g.quadraticCurveTo(ex2 - rx * .62, 0, ex2 - rx * .1, ry * .5); g.quadraticCurveTo(ex2 - rx * .1, ry * .05, ex2 + rx * .5, -ry * .1); g.closePath(); g.fill(); }
    if (o.glasses) { g.strokeStyle = ink; g.lineWidth = 3.8; g.beginPath(); g.ellipse(30, -8, 12, 15, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(18, -10); g.lineTo(-10, -8); g.stroke(); }
    g.restore();
  }

  // ------------------------------------------------------------------ the goose, all of it. Side on, facing right; (0, 0) is the ground between its feet; about 330 tall at s = 1
  // o: x y s dir · neck: head's offset from the breast [x, y] · look: beak's tilt (deg) · beak 0..1 · run (phase 0..1, or null) · wing 0..1 (how open) · dark (in the shade) · sleep
  function goose(g, o) {
    const L = o.col || (o.dark ? '#74868d' : N.cream), S = o.colS || (o.dark ? '#3d4f58' : '#97a29f'), D = mix(S, N.night, .4), bk = o.dark ? '#4b5a60' : '#6d7a7e', run = o.run != null, ph = (o.run || 0) * Math.PI * 2;
    g.save(); g.translate(o.x, o.y); g.rotate((o.r || 0) * Math.PI / 180); g.scale((o.dir || 1) * (o.s ?? 1), o.s ?? 1); g.lineJoin = 'round'; g.lineCap = 'round';
    const by = o.sleep ? -58 : -104 - (run ? 12 * Math.abs(Math.sin(ph)) : 0), tip = run ? -8 : 0;
    // legs
    if (!o.sleep) for (const k of [1, 0]) { const a = run ? Math.sin(ph + k * Math.PI) : 0, hx = -6 + k * 16, fx = run ? hx + a * 46 : hx + 4, fy = run ? -Math.max(0, Math.cos(ph + k * Math.PI)) * 30 : 0; g.strokeStyle = k ? mix(bk, N.night, .35) : bk; g.lineWidth = 9; g.beginPath(); g.moveTo(hx, by + 44); g.quadraticCurveTo(hx + a * 10 - 6, (by + 44 + fy) / 2, fx, fy - 6); g.stroke(); g.fillStyle = k ? mix(bk, N.night, .35) : bk; path(g, [[fx - 8, fy - 8], [fx + 34, fy - 1], [fx + 30, fy + 3], [fx - 8, fy + 3]]); g.fill(); }
    g.save(); g.translate(0, by); g.rotate(tip * Math.PI / 180);
    const body = () => curve(g, [[-128, -44], [-92, -34], [-40, -50], [24, -50], [66, -26], [74, 10], [44, 46], [-20, 56], [-76, 36], [-108, -6]]); body(); g.fillStyle = L; g.fill(); g.save(); body(); g.clip(); g.fillStyle = S; curve(g, [[-140, 0], [-60, 20], [20, 14], [90, -10], [90, 80], [-140, 80]]); g.fill(); g.restore();
    // the neck: an S from the breast to the head
    const nk = o.neck || [34, -190], hx = 48 + nk[0], hy = -14 + nk[1], n = 14, A = [], B = [], c1 = [84 + (run ? 40 : 0), -78 + (run ? 20 : 0)], c2 = o.sleep ? [90, -60] : [hx - 40 - (run ? 30 : 0), hy + 70 - (run ? 56 : 0)], q = (t, i) => { const u = 1 - t, p0 = [46, -8][i], p3 = [hx, hy][i]; return u * u * u * p0 + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * p3; };
    if (!o.sleep) { for (let i = 0; i <= n; i++) { const t = i / n, x = q(t, 0), y = q(t, 1), dx = q(Math.min(1, t + .03), 0) - q(Math.max(0, t - .03), 0), dy = q(Math.min(1, t + .03), 1) - q(Math.max(0, t - .03), 1), l = Math.hypot(dx, dy) || 1, w = lerp(36, 13.5, Math.pow(t, .55)); A.push([x + dy / l * w, y - dx / l * w]); B.push([x - dy / l * w, y + dx / l * w]); }
      g.fillStyle = L; g.beginPath(); A.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); [...B].reverse().forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); g.fillStyle = S; g.beginPath(); B.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); [...B].reverse().forEach((p, i) => { const a = A[n - i]; g.lineTo(lerp(p[0], a[0], .34), lerp(p[1], a[1], .34)); }); g.closePath(); g.fill();
      g.save(); g.translate(hx, hy); g.rotate((o.look || 0) * Math.PI / 180); const j = (o.beak || 0) * 18; g.fillStyle = bk; path(g, [[16, -7], [58, 2 - j * .5], [54, 7 - j * .4], [18, 9]]); g.fill(); if (j > 1) { g.fillStyle = mix(bk, N.night, .3); path(g, [[16, 5], [50, 8 + j], [44, 12 + j], [12, 13]]); g.fill(); } g.fillStyle = L; curve(g, [[-19, 2], [-14, -17], [6, -22], [22, -9], [22, 6], [8, 15], [-10, 16]]); g.fill(); g.fillStyle = S; curve(g, [[-16, 6], [4, 6], [22, 2], [20, 9], [8, 16], [-10, 17]]); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(7, -6, 4.4, 0, 7); g.fill(); g.restore(); }
    else { g.fillStyle = L; curve(g, [[30, -44], [44, -70], [22, -86], [-6, -76], [-14, -48], [4, -38]]); g.fill(); g.fillStyle = S; curve(g, [[30, -44], [40, -60], [16, -58], [-12, -50], [4, -36]]); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(8, -70); g.quadraticCurveTo(15, -66, 22, -70); g.stroke(); }
    // a wing
    const wo = o.wing || 0; g.save(); g.translate(10, -34); g.rotate(wo * .95); const wg = () => curve(g, [[22, -6], [20, 22], [-20, 44 - wo * 16], [-84 - wo * 40, 34 - wo * 30], [-126 - wo * 46, 0 - wo * 30], [-70, -8 - wo * 16], [-20, -18]]); wg(); g.fillStyle = mix(L, S, .22); g.fill(); g.strokeStyle = D; g.lineWidth = 3; wg(); g.stroke(); g.lineWidth = 2.4; for (const k of [.25, .5, .75]) { g.beginPath(); g.moveTo(lerp(0, -60, k), 26 - k * 6); g.lineTo(lerp(-50, -118 - wo * 40, k), lerp(34, 6, k) - wo * 26); g.stroke(); } g.restore();
    g.restore(); g.restore();
  }

  // ------------------------------------------------------------------ the cat, held up by the armpits: as long as cats are. (0, 0) is between his front legs
  function catHang(g, o = {}) {
    const { shade = 0, sway = 0, len = 1 } = o, L = mix(mix(N.cat, N.catD, .12), N.night, shade), S = mix(N.catD, N.night, .12 + shade * .8), D = mix(N.catDD, N.night, .1 + shade * .7), H = 430 * len, X = (y) => sway * Math.pow(clamp(y / H), 1.4);
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = D; g.lineWidth = 15; g.beginPath(); g.moveTo(X(H) + 14, H - 10); g.bezierCurveTo(X(H) + 40, H + 70, X(H) + 96 + sway * .3, H + 110, X(H) + 84 + sway * .5, H + 168); g.stroke();
    const r = mulberry32(12), side = (k) => { const p = []; for (let i = 0; i <= 12; i++) { const u = i / 12, y = u * H, w = lerp(44, 60, Math.sin(Math.min(1, u * 1.05) * 2.6)) + (u > .72 ? (u - .72) * 60 : 0); p.push([X(y) + k * w, y]); if (i < 12 && i > 1) p.push([X(y + H / 26) + k * (w + 9 + r() * 7), y + H / 22]); } return p; }, R = side(1), Lf = side(-1);
    const body = () => { g.beginPath(); g.moveTo(-40, -30); g.lineTo(40, -30); R.forEach((p) => g.lineTo(...p)); g.quadraticCurveTo(X(H) + 40, H + 22, X(H), H + 6); g.quadraticCurveTo(X(H) - 40, H + 22, Lf[Lf.length - 1][0], H); [...Lf].reverse().forEach((p) => g.lineTo(...p)); g.closePath(); };
    // hind legs, hanging, toes in
    for (const k of [1, -1]) { const c = k < 0 ? L : S; g.fillStyle = c; curve(g, [[X(H) + k * 20, H - 60], [X(H) + k * 78, H - 50], [X(H) + k * 76, H + 34], [X(H) + k * 50, H + 96], [X(H) + k * 46, H + 134], [X(H) + k * 22, H + 134], [X(H) + k * 24, H + 70]]); g.fill(); g.fillStyle = k < 0 ? mix(N.cream, N.night, shade) : mix('#8d7f72', N.night, shade); g.beginPath(); g.ellipse(X(H) + k * 33, H + 130, 17, 13, 0, 0, 7); g.fill(); }
    body(); g.fillStyle = L; g.fill(); g.save(); body(); g.clip(); g.fillStyle = S; g.beginPath(); g.moveTo(10, -40); for (let i = 0; i <= 8; i++) { const y = i / 8 * H; g.lineTo(X(y) + 14 + Math.sin(i * 1.9) * 8, y); } g.lineTo(200, H + 40); g.lineTo(200, -40); g.fill(); for (let i = 0; i < 6; i++) { const y = 60 + i * H * .15; g.fillStyle = S; path(g, [[X(y) - 80, y - 8], [X(y) - 24, y - 2], [X(y) - 80, y + 10]]); g.fill(); g.fillStyle = D; path(g, [[X(y) + 90, y - 8], [X(y) + 30, y - 2], [X(y) + 90, y + 10]]); g.fill(); }
    g.fillStyle = mix(N.cream, N.night, shade); curve(g, [[-16, -30], [14, -30], [24, H * .3], [X(H * .7) + 16, H * .72], [X(H * .8) - 4, H * .86], [X(H * .7) - 20, H * .7], [-24, H * .3]]); g.fill(); g.fillStyle = mix('#8d7f72', N.night, shade); curve(g, [[8, -30], [16, -30], [25, H * .3], [X(H * .7) + 17, H * .72], [X(H * .8) - 2, H * .86], [X(H * .7) + 4, H * .6], [10, H * .3]]); g.fill(); g.restore();
    // front legs, out over her hands
    for (const k of [1, -1]) { const c = k < 0 ? L : S; g.strokeStyle = c; g.lineWidth = 32; g.beginPath(); g.moveTo(k * 30, 6); g.quadraticCurveTo(k * 78, 8, k * 112, 40); g.stroke(); g.fillStyle = k < 0 ? mix(N.cream, N.night, shade) : mix('#8d7f72', N.night, shade); g.beginPath(); g.ellipse(k * 116, 46, 18, 16, k * .6, 0, 7); g.fill(); g.strokeStyle = k < 0 ? S : D; g.lineWidth = 5; for (const u of [54, 76]) { g.beginPath(); g.moveTo(k * u, -6 + (u - 54) * .4); g.lineTo(k * (u - 5), 12 + (u - 54) * .4); g.stroke(); } }
    g.translate(0, -88); g.rotate(o.tilt || 0); NT.catHead(g, o); g.restore();
  }

  window.BODY = { HIM, HER, sit, shoeF, shoeS, cupHand, pointHand, restHand, prof, goose, catHang, path };
})();
