// him.js: our man's face. There is one drawing of it, made once, and every picture in the film puts that same drawing down.
// Nothing here takes an argument that could change it: no lids, no mouth, no time.
// Face space: 0,0 is half-way between his eyes; the face is about 320 wide and 600 high.
import { C, ink, thru, oval, draw, stroke, flat, at, redraw, family, hairs, rnd } from './line.js';
const ICE = ink('#a9ccd8'), FINE = 3.2, T = thru;

const HEAD = T([[6, -250], [70, -240], [124, -206], [152, -146], [160, -76], [153, -10], [163, 52], [160, 134], [151, 208], [141, 268], [112, 318], [60, 342], [4, 347], [-50, 344], [-104, 326], [-142, 276], [-154, 208], [-161, 134], [-162, 54], [-154, -8], [-161, -80], [-150, -152], [-118, -210], [-62, -242]], true);
const EARR = T([[152, -30], [178, -58], [205, -46], [215, 2], [208, 62], [199, 118], [193, 166], [173, 176], [154, 146]], false);
const EARL = T([[-152, -32], [-182, -62], [-210, -48], [-219, 4], [-211, 66], [-202, 124], [-195, 174], [-174, 184], [-152, 150]], false);
const SIDER = T([[142, -160, 1], [170, -152], [186, -118], [191, -80], [183, -46], [166, -30], [146, -40, 1]], true);
const SIDEL = T([[-142, -164, 1], [-172, -156], [-189, -120], [-194, -80], [-186, -46], [-168, -30], [-146, -40, 1]], true);
const EYE = T([[28, 9, 1], [44, -13], [74, -22], [106, -16], [126, 7, 1], [106, 24], [76, 30], [46, 23]], true);
const LIDTOP = T([[28, 9], [44, -13], [74, -22], [106, -16], [126, 7]]), LIDLOW = T([[28, 9], [46, 23], [76, 30], [106, 24], [126, 7]]);
const BROW = T([[12, -50, 1], [18, -74], [50, -86], [96, -88], [140, -80], [168, -62, 1], [140, -50], [92, -54], [48, -52]], true);

function eye(g, s) {
  at(g, 0, 0, 0, [s, 1], () => {
    flat(g, EYE, C.WHITE);
    g.save(); g.beginPath(); for (const [i, [x, y]] of EYE[0].p.entries()) i ? g.lineTo(x, y) : g.moveTo(x, y); g.closePath(); g.clip();
    draw(g, oval(77, 2, 28.5), ICE, { w: 4 });
    for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2 + rnd(i) * 0.1, r0 = 15 + rnd(i + 40) * 3, r1 = 20 + rnd(i + 80) * 5; stroke(g, [{ p: [[77 + Math.cos(a) * r0, 2 + Math.sin(a) * r0], [77 + Math.cos(a) * r1, 2 + Math.sin(a) * r1]], z: false }], 2); }
    flat(g, oval(77, 2, 11), C.INK);
    g.restore(); stroke(g, EYE);
    hairs(g, LIDTOP, 13, (u) => 9 + 5 * u, (u) => -2.1 + 1.25 * u, { seed: 5 + s, w: 3, wild: 0.2, curl: 0.3, bias: 0 });
    hairs(g, LIDLOW, 9, 7, (u) => 2.0 - 1.1 * u, { seed: 9 + s, w: 2.6, wild: 0.3 });
    stroke(g, T([[28, 9], [22, 14], [18, 20]]), FINE); stroke(g, T([[33, 6], [37, 10], [35, 15]]), 2.6);
  });
}

// the drawing itself
export function face(g) {
  redraw(4.2, () => {
    // ears, and the hair in them
    draw(g, EARL, C.HIM); draw(g, EARR, C.HIM);
    for (const s of [-1, 1]) at(g, 0, 0, 0, [s, 1], () => {
      stroke(g, T([[161, -14], [182, -40], [199, -26], [200, 18], [193, 64], [186, 104]])); stroke(g, T([[165, 34], [181, 20], [185, 48], [176, 86], [168, 104]]));
      stroke(g, T([[178, 130], [184, 148], [178, 162]]), FINE); stroke(g, T([[172, 118], [176, 128]]), FINE); for (const [x, y, a, L] of [[168, 44, 0.9, 20], [167, 54, 1.1, 24], [166, 64, 1.35, 22]]) stroke(g, T([[x, y], [x + Math.cos(a) * L * 0.6 + 4, y + Math.sin(a) * L * 0.5], [x + Math.cos(a) * L, y + Math.sin(a) * L]]), 2.6);
    });
    draw(g, SIDEL, C.WHITE); draw(g, SIDER, C.WHITE);
    family(g, T([[-148, -154], [-162, -100], [-152, -50]]), T([[-170, -148], [-187, -98], [-178, -42]]), 5, { seed: 3, trim: 0.25 }); family(g, T([[148, -152], [161, -100], [152, -50]]), T([[167, -146], [184, -98], [176, -42]]), 5, { seed: 8, trim: 0.25 });
    draw(g, HEAD, C.HIM);
    // spots
    for (const [x, y, a, b, r] of [[-62, -206, 17, 11, -0.3], [-96, -184, 8, 6, 0], [-34, -222, 6, 5, 0], [78, -196, 12, 8, 0.3], [102, -174, 5, 4, 0], [128, 92, 10, 7, 0.3], [-126, 118, 7, 9, 0]]) flat(g, oval(x, y, a, b, r), C.HIM2);
    // forehead
    family(g, T([[-122, -112], [-62, -124], [0, -118], [64, -126], [124, -112]]), T([[-84, -176], [-38, -186], [6, -181], [54, -187], [88, -176]]), 4, { seed: 23, trim: 0.3, gap: 0.45, w: 4 });
    family(g, T([[-104, -100], [-60, -106], [-22, -102]]), T([[-112, -112], [-62, -118], [-16, -112]]), 2, { seed: 4, trim: 0.3 }); family(g, T([[24, -102], [66, -107], [108, -100]]), T([[14, -112], [64, -119], [116, -112]]), 2, { seed: 6, trim: 0.3 });
    for (const s of [-1, 1]) at(g, 0, 0, 0, [s, 1], () => {
      // the lid's fold, and the skin that hangs over its corner
      stroke(g, T([[22, -4], [42, -32], [76, -40], [110, -33], [136, -6]])); stroke(g, T([[34, -36], [70, -48], [112, -42], [142, -22]]), FINE);
      // bags
      family(g, T([[32, 32], [52, 42], [78, 46], [106, 40], [126, 24]]), T([[46, 70], [62, 80], [84, 82], [106, 74], [120, 62]]), 5, { seed: 20 + s, trim: 0.16, gap: 0.3 });
      // crow's feet
      for (let i = 0; i < 8; i++) { const a = -0.72 + i * 0.235, r0 = 9 + rnd(i + s) * 7, r1 = 22 + rnd(i * 3 + s + 5) * 13; stroke(g, T([[130 + Math.cos(a) * r0, 6 + Math.sin(a) * r0], [130 + Math.cos(a + 0.07) * (r0 + r1) / 2, 6 + Math.sin(a + 0.07) * (r0 + r1) / 2], [130 + Math.cos(a + 0.05) * r1, 6 + Math.sin(a + 0.05) * r1]]), FINE); }
      // from his nose down past his mouth, and the long folds of his cheeks
      stroke(g, T([[58, 128], [80, 158], [92, 200], [90, 246], [78, 276]])); family(g, T([[72, 132], [92, 166], [101, 206], [98, 250]]), T([[90, 128], [108, 170], [114, 212], [108, 262]]), 3, { seed: 31 + s, trim: 0.3, gap: 0.4 });
      family(g, T([[128, 96], [120, 150], [122, 206], [128, 252]]), T([[152, 104], [146, 160], [144, 214], [140, 258]]), 4, { seed: 41 + s, trim: 0.34, gap: 0.5 });
      family(g, T([[70, 300], [92, 290], [112, 272]]), T([[72, 322], [100, 310], [122, 288]]), 3, { seed: 51 + s, trim: 0.3 });
      family(g, T([[22, 52], [30, 80], [30, 102]]), T([[34, 62], [44, 86], [48, 108]]), 2, { seed: 61 + s, trim: 0.2 });
    });
    // the top of his nose
    stroke(g, T([[-20, -28], [0, -33], [21, -28]]), FINE); stroke(g, T([[-14, -17], [1, -21], [17, -17]]), FINE);
    eye(g, -1); eye(g, 1);
    // brows: white tufts, one over another, from the temple in
    for (const s of [-1, 1]) at(g, 0, 0, 0, [s, 1], () => {
      for (let i = 0; i < 17; i++) { const u = 1 - i / 16, r = (q) => rnd(i * 5.3 + q + s * 17), x = 16 + u * 132, y = -66 - 10 * Math.sin(u * 2.6) + (r(1) - 0.5) * 9, a = -1.12 + u * 1.12 + (r(2) - 0.5) * 0.42, L = 34 + u * 12 + r(3) * 12, w = 10 + r(4) * 4; at(g, x, y, a, 1, () => { draw(g, T([[-6, -w * 0.55, 1], [L * 0.45, -w], [L, -w * 0.2 - 3, 1], [L * 0.5, w * 0.7], [-4, w, 1]], true), C.WHITE, { w: FINE }); stroke(g, T([[4, 0], [L * 0.4, -2], [L * 0.66, -2]]), 2.4); }); }
    });
    // nose: one line, long
    stroke(g, T([[-16, -34], [-18, 20], [-22, 76], [-28, 108], [-48, 122], [-56, 143], [-45, 163], [-23, 157], [-10, 168], [3, 171], [15, 168], [27, 157], [47, 163], [59, 142], [51, 121], [32, 108], [27, 88]]));
    stroke(g, T([[-36, 148], [-28, 141], [-19, 146]]), FINE); stroke(g, T([[22, 146], [31, 141], [39, 148]]), FINE); hairs(g, T([[-32, 156], [-22, 156]]), 3, 8, () => 1.4, { seed: 2, w: 2.4 }); hairs(g, T([[24, 156], [34, 156]]), 3, 8, () => 1.5, { seed: 7, w: 2.4 });
    for (const [x, y] of [[-12, 130], [2, 140], [14, 128], [-4, 120], [22, 136], [-20, 138], [8, 152]]) flat(g, oval(x, y, 1.7), C.INK);
    // mouth: level
    stroke(g, T([[-66, 236], [-58, 231], [-30, 230], [2, 228], [32, 230], [60, 231], [68, 236]])); stroke(g, T([[-30, 256], [2, 260], [34, 256]]));
    for (let i = 0; i < 9; i++) { const x = -38 + i * 9.6, h = 5 + rnd(i + 9) * 6; stroke(g, [{ p: [[x, 226 - h * 0.3], [x + (x > 0 ? 1 : -1), 226 - h - 3]], z: false }], 2.6); }
    for (let i = 0; i < 6; i++) { const x = -24 + i * 10; stroke(g, [{ p: [[x, 237], [x, 242 + rnd(i) * 5]], z: false }], 2.4); }
    stroke(g, T([[-9, 182], [-8, 208]])); stroke(g, T([[13, 182], [12, 208]]));
    stroke(g, T([[-76, 240], [-82, 254]]), FINE); stroke(g, T([[78, 240], [84, 254]]), FINE);
    family(g, T([[-34, 284], [0, 276], [36, 284]]), T([[-30, 302], [1, 296], [32, 302]]), 2, { seed: 9, trim: 0.2, w: 4 }); stroke(g, T([[1, 312], [3, 330]]), FINE);
    // the ones he missed shaving
    for (let i = 0; i < 46; i++) { const x = (rnd(i * 2.1) - 0.5) * 210, y = 268 + rnd(i * 3.7) * 62; if (Math.abs(x) < 40 && y < 312) continue; if (Math.hypot(x / 125, (y - 240) / 100) > 1) continue; stroke(g, [{ p: [[x, y], [x + 1.5, y + 5]], z: false }], 2.4, C.GREY2); }
  });
}
