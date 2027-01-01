// magnus.js: theirs. A giant, ginger, trained since he was six. He's alive, so he's redrawn all the time, and every day he's a
// bit worse. Face space: 0,0 is half-way between his eyes; his face is about 650 wide and 950 high.
import { C, ink, gaps, thru as T, oval, draw, stroke, flat, at, lerp, clamp, morph, within, family, hairs, rnd, poly, pen } from './line.js';
const FINE = 3.2, PALE = ink('#b9cf9a'), VEIN = ink('#d8392b'), WET = ink('#f2b8ae'), GREYHAIR = ink('#c9ccd0'), DEAD = ink('#dcc9b4'), DEAD2 = ink('#c2ab94');

const HEAD = T([[4, -372], [120, -366], [222, -338], [286, -270], [310, -160], [306, -40], [318, 60], [334, 180], [344, 300], [334, 400], [286, 474], [196, 516], [84, 548], [2, 552], [-80, 548], [-194, 518], [-286, 476], [-336, 402], [-346, 300], [-336, 180], [-320, 60], [-308, -40], [-312, -160], [-288, -270], [-222, -340], [-116, -367]], true);
const NECK = T([[-322, 330, 1], [-352, 470], [-420, 620, 1], [420, 620, 1], [352, 470], [322, 330, 1]], true);
const HAIR = T([[-322, -120, 1], [-334, -230], [-322, -330], [-286, -404, 1], [-180, -424], [0, -430], [182, -424], [288, -402, 1], [322, -330], [334, -230], [320, -120, 1], [306, -200], [288, -268], [240, -306], [120, -316], [0, -310], [-120, -318], [-240, -306], [-290, -266], [-308, -200]], true);
const HAIRLINE = (o) => (o.grey ? C.INK : ink('#8a6654'));
const TOPO = [[66, 22], [100, -18], [152, -34], [204, -22], [236, 14]], TOPC = [[66, 24], [100, 44], [152, 54], [204, 46], [236, 18]], LOW = [[236, 14], [206, 40], [154, 52], [102, 44], [66, 22]];

// one eye. lid 0 open .. 1 shut; red 0..1; look: dx, dy of the iris; near: how many more lines
export function eye(g, s, o = {}) {
  const lid = clamp(Math.max(o.lid ?? 0, 0.2)), red = o.red ?? 0, near = o.near ?? 0, ginger = o.grey ? GREYHAIR : C.BROW, skin = o.dead ? DEAD : C.MAG;
  at(g, 0, 0, 0, [s, 1], () => {
    const top = TOPO.map((p, i) => [lerp(p[0], TOPC[i][0], lid), lerp(p[1], TOPC[i][1], lid)]), topL = T(top), lowL = T(LOW), shape = [{ p: [...topL[0].p, ...lowL[0].p], z: true }];
    if (lid < 0.985) {
      flat(g, shape, C.WHITE);
      within(g, shape, () => {
        // the wet pink at the corner, and the veins
        draw(g, oval(70, 24, 15, 12), WET, { w: 2.6 });
        const nv = Math.round(red * (9 + near * 12)); for (let i = 0; i < nv; i++) { const left = i % 2, x0 = left ? 74 : 232, y0 = 16 + (rnd(i * 3.1) - 0.5) * 34, len = 34 + rnd(i * 1.7) * 34, P = []; for (let k = 0; k <= 6; k++) P.push([x0 + (left ? 1 : -1) * len * k / 6, y0 + (rnd(i * 9 + k) - 0.5) * 11 + (k / 6) * (rnd(i + 50) - 0.5) * 26]); stroke(g, T(P), 2.2 + red * 0.8, VEIN); const q = P[3]; stroke(g, T([q, [q[0] + (left ? 9 : -9), q[1] + 7], [q[0] + (left ? 19 : -19), q[1] + 9 + rnd(i) * 6]]), 2, VEIN); }
        const ix = 152 + (o.dx ?? 0) * s, iy = 8 + (o.dy ?? 0);
        draw(g, oval(ix, iy, 40), PALE, { w: 4 });
        const n = 34 + near * 40; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd(i) * 0.08, r0 = 20 + rnd(i + 40) * 6, r1 = 30 + rnd(i + 80) * 8; stroke(g, poly([[ix + Math.cos(a) * r0, iy + Math.sin(a) * r0], [ix + Math.cos(a) * r1, iy + Math.sin(a) * r1]], false), 2); }
        flat(g, oval(ix, iy, o.pupil ?? 14), C.INK); if (!o.dead) flat(g, oval(ix - s * 15, iy - 15, 8), C.WHITE);
        if (o.wet) { const w = o.wet; flat(g, [{ p: [...T([[236, 14], [206, 40 - 9 * w], [154, 52 - 11 * w], [102, 44 - 9 * w], [66, 22]])[0].p, ...T([[66, 22], [102, 44], [154, 52], [206, 40], [236, 14]])[0].p], z: true }], ink('#cfe9f6')); stroke(g, T([[236, 14], [206, 40 - 9 * w], [154, 52 - 11 * w], [102, 44 - 9 * w], [66, 22]]), 2.4); }
      });
      stroke(g, lowL); hairs(g, T([[110, 46], [160, 52], [222, 30]]), 7 + near * 6, 9, (u) => 1.9 - 0.9 * u, { seed: 9 + s, w: FINE, wild: 0.25, line: C.INK });
    }
    stroke(g, topL); if (lid > 0.9) stroke(g, T(TOPC), 5);
    // lashes swing down with the lid
    const la = lerp(0, 2.5, lid); hairs(g, topL, 11 + near * 8, (u) => 12 + 6 * u, (u) => lerp(-2.05 + 1.1 * u, 1.95 - 1.0 * u, clamp(la / 2.5)), { seed: 5 + s, w: 3.2, wild: 0.07, curl: 0.3, bias: 0, line: C.INK });
    // the fold above, and the lid's own creases as it comes down
    const f = lerp(0, 22, lid); stroke(g, T([[54, 2 + f * 0.4], [92, -44 + f], [152, -60 + f], [212, -46 + f], [252, 0 + f * 0.4]])); if (lid > 0.35) family(g, T([[88, lerp(-30, 2, lid)], [152, lerp(-46, -6, lid)], [216, lerp(-32, 2, lid)]]), T([[86, lerp(-26, 30, lid)], [152, lerp(-42, 38, lid)], [218, lerp(-28, 30, lid)]]), 3, { seed: 3, trim: 0.25, w: 2.6 });
  });
}

// o: lid, red, wet, tear 0..1 (how far down the near cheek), sweat [[x, y, size], ...], vein 0..1, strain 0..1, grey, dead, dx, dy, near
export function head(g, o = {}) {
  const st = o.strain ?? 0, skin = o.dead ? DEAD : C.MAG, skin2 = o.dead ? DEAD2 : C.MAG2, ginger = o.grey ? GREYHAIR : C.BROW;
  for (const s of [-1, 1]) at(g, 0, 0, 0, [s, 1], () => { draw(g, T([[280, -62, 1], [318, -72], [344, -84], [370, -64], [377, -10], [364, 60], [346, 116], [312, 130], [280, 126, 1]], true), skin); stroke(g, T([[326, -44], [350, -58], [360, -20], [350, 40]])); stroke(g, T([[326, 30], [342, 14], [340, 56], [330, 84]])); stroke(g, T([[346, -8], [338, 10]]), FINE); });
  flat(g, HEAD, skin); stroke(g, gaps(HEAD, (x, y) => Math.abs(x) > 300 && y > -56 && y < 112));
  // the meat of his jaw, his temples, and a life of not blinking round the eyes
  for (const s of [-1, 1]) at(g, 0, 0, 0, [s, 1], () => { family(g, T([[262, 210], [282, 290], [270, 376]]), T([[322, 200], [330, 300], [312, 390]]), 4, { seed: 14 + s, trim: 0.3, gap: 0.4 }); if (!o.plain) family(g, T([[246, -210], [262, -150], [256, -92]]), T([[290, -216], [298, -150], [290, -88]]), 3, { seed: 24 + s, trim: 0.3 }); family(g, T([[196, 470], [244, 440], [284, 400]]), T([[206, 500], [262, 470], [312, 424]]), 3, { seed: 34 + s, trim: 0.3 }); family(g, T([[62, -34], [78, -8], [70, 20]]), T([[44, -30], [56, 0], [50, 40]]), 2, { seed: 44 + s, trim: 0.2 }); });
  draw(g, HAIR, ginger); family(g, T([[-280, -396], [-140, -414], [0, -420], [140, -414], [280, -394]]), T([[-284, -282], [-140, -322], [0, -318], [140, -322], [284, -282]]), 0); for (let i = 0; i < 58; i++) { const x = -286 + i * 10.1 + rnd(i) * 6, e = Math.abs(x) / 290, y0 = -416 + e * e * 20 + rnd(i * 3) * 24, L = 30 + rnd(i * 7) * 40; stroke(g, poly([[x, y0], [x + (x > 0 ? 5 : -5) * e, y0 + L]], false), FINE, HAIRLINE(o)); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const y = -330 + i * 22; stroke(g, poly([[s * (326 - (i < 2 ? 14 : 0)), y], [s * (308 - i * 0.5), y + 20]], false), FINE, HAIRLINE(o)); }
  // forehead: two long creases, and the vein
  stroke(g, T([[-190, -208 - st * 8], [-90, -222 - st * 10], [4, -216 - st * 10], [100, -224 - st * 10], [192, -208 - st * 8]])); stroke(g, T([[-140, -250], [-40, -258], [70, -254], [150, -258]]));
  if (st > 0.3) stroke(g, T([[-210, -178], [-100, -190], [0, -182], [104, -190], [206, -178]]));
  if (o.vein) { const v = o.vein; stroke(g, T([[214, -296], [196, -262], [214, -232], [190, -198], [204, -168]].map(([x, y]) => [x, lerp(-232, y, v)]))); stroke(g, T([[232, -290], [216, -262], [233, -230], [208, -196], [220, -166]].map(([x, y]) => [x, lerp(-232, y, v)]))); if (v > 0.6) { stroke(g, T([[214, -232], [176, -246], [158, -236]])); stroke(g, T([[224, -226], [252, -216], [262, -196]])); } }
  for (const s of [-1, 1]) at(g, 0, 0, 0, [s, 1], () => {
    // bags (they come with the days), the cheekbone, the fold past his mouth, the jaw
    stroke(g, T([[74, 72], [150, 92], [228, 64]])); if (st > 0.15) family(g, T([[82, 78], [150, 98], [222, 72]]), T([[96, 78 + 50 * st], [152, 96 + 54 * st], [206, 76 + 50 * st]]), 1 + Math.round(st * 4), { seed: 4 + s, trim: 0.2 });
    for (let i = 0; i < 6; i++) { const a = -0.6 + i * 0.26, r0 = 16 + rnd(i + s) * 9, r1 = 36 + rnd(i * 3 + s + 5) * 20 + st * 14; stroke(g, T([[240 + Math.cos(a) * r0, 12 + Math.sin(a) * r0], [240 + Math.cos(a + 0.04) * r1, 12 + Math.sin(a + 0.04) * r1]]), FINE); }
    stroke(g, T([[96, 214], [136, 262], [158, 320], [150, 380]])); stroke(g, T([[262, 96], [226, 176], [214, 250]]));
    if (st > 0.4) family(g, T([[120, 214], [168, 270], [186, 330]]), T([[146, 200], [204, 262], [220, 330]]), 2, { seed: 8 + s, trim: 0.25 });
  });
  eye(g, -1, { ...o, lid: Math.max(o.lid ?? 0, 0.24) }); eye(g, 1, { ...o, lid: o.lidR ?? o.lid });
  // brows: dark, heavy, one tuft over the other
  for (const s of [-1, 1]) at(g, 0, -st * 10, 0, [s, 1], () => { for (let i = 0; i < 30; i++) { const u = 1 - i / 29, r = (q) => rnd(i * 4.7 + q + s * 13), x = 34 + u * 226, y = -66 - 13 * Math.sin(u * 2.7) + (r(1) - 0.5) * 16 + (1 - u) * (10 - st * 8), a = -0.72 + u * 0.84 + (r(2) - 0.5) * 0.42, L = 50 + r(3) * 24, w = 9 + r(4) * 5; at(g, x, y, a, 1, () => { draw(g, T([[-8, -w * 0.5, 1], [L * 0.45, -w * 0.9], [L, -5, 1], [L * 0.5, w * 0.6], [-5, w, 1]], true), ginger, { w: 2.8 }); if (i % 2) stroke(g, T([[6, 0], [L * 0.6, -3]]), 2.2, HAIRLINE(o)); }); } });
  // the nose, broken once
  const nz = (o.nostril ?? 0) * 8;
  stroke(g, T([[-34, -52], [-38, 10], [-26, 62], [-44, 118], [-52, 152], [-88, 172 - nz], [-102 - nz, 206], [-86, 236], [-46, 228], [-20, 246], [4, 250], [28, 246], [52, 228], [90, 236], [104 + nz, 204], [88, 172 - nz], [54, 154], [44, 122], [34, 84]])); stroke(g, T([[32, 44], [36, 8], [32, -40]])); stroke(g, T([[-26, 62], [4, 70], [30, 58]]), FINE); stroke(g, T([[-66, 212 - nz], [-48, 200 - nz], [-34, 210]])); stroke(g, T([[36, 210], [50, 200 - nz], [68, 212 - nz]])); stroke(g, T([[-26, -40], [2, -48], [28, -40]]), FINE);
  // mouth: shut
  const m = o.mouth ?? 0; stroke(g, T([[-132, 348 + m * 20], [-112, 338 + m * 10], [-50, 334 - m * 6], [2, 330 - m * 10], [54, 334 - m * 6], [114, 338 + m * 10], [134, 348 + m * 20]])); stroke(g, T([[-52, 376], [2, 384], [56, 376]])); stroke(g, T([[-20, 262], [-18, 304]])); stroke(g, T([[22, 262], [20, 304]])); if (st > 0.5) { stroke(g, T([[-146, 340], [-160, 362], [-156, 386]]), FINE); stroke(g, T([[148, 340], [162, 362], [158, 386]]), FINE); }
  stroke(g, T([[-70, 436], [-30, 424], [2, 430], [34, 424], [72, 436]])); stroke(g, T([[2, 452], [-4, 486], [4, 520]]));
  // stubble: none on Monday
  const nb = Math.round((o.beard ?? 0) * 190); for (let i = 0; i < nb; i++) { const a = rnd(i * 1.9) * Math.PI * 2, r = Math.sqrt(rnd(i * 3.3)), x = Math.cos(a) * r * 290, y = 400 + Math.sin(a) * r * 142; if (Math.abs(y - 340) < 24 && Math.abs(x) < 140) continue; if (y < 320 && Math.abs(x) < 190) continue; stroke(g, poly([[x, y], [x + 2, y + 9]], false), 2.6, o.grey ? C.GREY2 : C.BROW); }
  for (const [x, y, k] of o.sweat || []) drop(g, x, y, k);
  if (o.tear) { const u = o.tear, x = 150 + 6 * Math.sin(u * 6), y = lerp(70, 540, u); const P = T([[150, 56], [154, 140], [146, 240], [156, 350], [148, 460], [152, 540]].filter(([, yy]) => yy < y).concat([[x, y]])); stroke(g, P, 11, C.INK); stroke(g, P, 5.5, ink('#cfe9f6')); drop(g, x, y, 1.5); }
}
export function drop(g, x, y, k = 1, c = ink('#cfe9f6')) { at(g, x, y, 0, k, () => { draw(g, T([[0, -22, 1], [9, -2], [11, 10], [0, 20], [-11, 10], [-9, -2]], true), c, { w: 3.6 }); stroke(g, T([[-4, 6], [-3, 12]]), 2.4, C.WHITE); }); }

// his collar and his shoulders: a wall. Drawn before the head (behind) and after it (the front of the collar)
export function bodyBack(g, o = {}) { draw(g, T([[-980, 980, 1], [-900, 760], [-640, 610], [-380, 540, 1], [380, 540, 1], [640, 610], [900, 760], [980, 980, 1], [980, 1500, 1], [-980, 1500, 1]], true), C.THEIRS); }
export function collar(g, o = {}) {
  const F = T([[-392, 436, 1], [-340, 500], [-200, 556], [0, 574], [200, 556], [340, 500], [392, 436, 1], [438, 660, 1], [250, 738], [0, 762], [-250, 738], [-438, 660, 1]], true); draw(g, F, C.THEIRS);
  stroke(g, T([[-400, 472], [-344, 530], [-202, 588], [0, 606], [202, 588], [344, 530], [400, 472]])); stroke(g, T([[-2, 574], [0, 762]])); for (const x of [-46, 46]) { draw(g, oval(x, 682, 19), C.WHITE); flat(g, oval(x - 6, 682, 2.8), C.INK); flat(g, oval(x + 6, 682, 2.8), C.INK); }
  stroke(g, T([[0, 760], [6, 1000], [0, 1500]])); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { draw(g, oval(s * (170 + i * 6), 850 + i * 170, 32), C.WHITE); for (const q of [-9, 9]) flat(g, oval(s * (170 + i * 6) + q, 850 + i * 170, 4), C.INK); }
  stroke(g, T([[-438, 660], [-500, 800], [-520, 1000]])); stroke(g, T([[438, 660], [500, 800], [520, 1000]])); for (const s of [-1, 1]) { stroke(g, T([[s * 700, 800], [s * 640, 900], [s * 660, 1040]])); stroke(g, T([[s * 560, 660], [s * 600, 700]]), FINE); }
}
export function magnus(g, o = {}) { bodyBack(g, o); const sk = o.dead ? DEAD : C.MAG; draw(g, NECK, sk); for (const s of [-1, 1]) { stroke(g, T([[s * 300, 470], [s * 250, 540], [s * 190, 600]])); stroke(g, T([[s * 345, 450], [s * 330, 540], [s * 300, 600]]), FINE); } head(g, o); collar(g, o); }

// from behind, sitting: a coat, a neck, and a haircut with ears. His face space; grey, because it's eleven years on
export function fromBehind(g) {
  const sk = DEAD; draw(g, T([[-980, 980, 1], [-900, 740], [-640, 590], [-380, 520, 1], [380, 520, 1], [640, 590], [900, 740], [980, 980, 1], [980, 2200, 1], [-980, 2200, 1]], true), C.THEIRS); stroke(g, T([[0, 700], [-6, 1200], [0, 2200]])); for (const s of [-1, 1]) { stroke(g, T([[s * 420, 660], [s * 500, 820], [s * 520, 1100]])); stroke(g, T([[s * 700, 790], [s * 650, 900], [s * 668, 1060]])); stroke(g, T([[s * 150, 820], [s * 210, 1000], [s * 190, 1300]]), FINE); }
  for (const s of [-1, 1]) { draw(g, T([[s * 280, -62, 1], [s * 318, -72], [s * 344, -84], [s * 370, -64], [s * 377, -10], [s * 364, 60], [s * 346, 116], [s * 312, 130], [s * 280, 126, 1]], true), sk); stroke(g, T([[s * 350, -56], [s * 360, -10], [s * 348, 50], [s * 334, 92]]), FINE); }
  draw(g, NECK, sk); draw(g, HEAD, sk); for (const y of [452, 486, 518]) stroke(g, T([[-190, y - 8], [0, y + 6], [190, y - 8]]), y === 486 ? 5 : FINE);
  draw(g, T([[-322, -330, 1], [-334, -230], [-328, -100], [-322, 60], [-306, 200], [-250, 330], [-140, 400], [0, 416], [140, 400], [250, 330], [306, 200], [322, 60], [328, -100], [334, -230], [322, -330, 1], [286, -404, 1], [180, -424], [0, -430], [-180, -424], [-286, -404, 1]], true), GREYHAIR);
  for (let i = 0; i < 90; i++) { const x = (rnd(i * 1.7) - 0.5) * 590, y = -400 + rnd(i * 2.9) * 720, e = Math.hypot(x / 320, (y + 20) / 400); if (e > 0.94) continue; stroke(g, poly([[x, y], [x + x * 0.02, y + 26 + rnd(i) * 26]], false), FINE); }
  stroke(g, T([[30, -196], [6, -214], [-22, -196], [-20, -164], [14, -148], [48, -168], [52, -212], [16, -246], [-44, -238]]), FINE);
  draw(g, T([[-392, 436, 1], [-250, 500], [0, 524], [250, 500], [392, 436, 1], [438, 690, 1], [250, 742], [0, 758], [-250, 742], [-438, 690, 1]], true), C.THEIRS); stroke(g, T([[-400, 472], [-250, 536], [0, 560], [250, 536], [400, 472]]));
}
