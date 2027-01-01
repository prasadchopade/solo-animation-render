// him.js: our man's face. There is one drawing of it, made once, and every picture in the film puts that same drawing down.
// Nothing here takes an argument that could change it: no lids, no mouth, no time.
// Face space: 0,0 is half-way between his eyes; the face is about 320 wide and 600 high.
import { C, ink, thru, oval, draw, stroke, flat, at, redraw, family, hairs, rnd, gaps } from './line.js';
const ICE = ink('#a9ccd8'), FINE = 3.2, T = thru;

const HEAD = T([[6, -250], [70, -240], [124, -206], [152, -146], [160, -76], [153, -10], [163, 52], [160, 134], [151, 208], [141, 268], [112, 318], [60, 342], [4, 347], [-50, 344], [-104, 326], [-142, 276], [-154, 208], [-161, 134], [-162, 54], [-154, -8], [-161, -80], [-150, -152], [-118, -210], [-62, -242]], true);
const EARR = T([[140, -70, 1], [150, -52], [178, -58], [205, -46], [215, 2], [208, 62], [199, 118], [193, 166], [173, 176], [154, 146]], false);
const EARL = T([[-140, -72, 1], [-150, -54], [-182, -62], [-210, -48], [-219, 4], [-211, 66], [-202, 124], [-195, 174], [-174, 184], [-152, 150]], false);
const SIDER = T([[132, -190, 1], [166, -182], [192, -150], [204, -104], [199, -62], [184, -34, 1], [176, -46, 1], [170, -30, 1], [162, -52, 1], [154, -42, 1], [150, -84], [144, -124], [132, -160, 1], [138, -172, 1]], true);
const SIDEL = T([[-132, -194, 1], [-168, -186], [-195, -152], [-207, -104], [-202, -62], [-187, -34, 1], [-178, -47, 1], [-171, -30, 1], [-163, -53, 1], [-154, -42, 1], [-151, -84], [-145, -126], [-132, -162, 1], [-139, -175, 1]], true);
// his eyes: open, and in no hurry. The lids cut into the iris, and the two aren't the same: the left one sits a little lower
const LIDS = { 1: [[[30, 9], [44, -9], [74, -17], [106, -12], [126, 7]], [[126, 7], [106, 22], [76, 27], [46, 21], [30, 9]]], [-1]: [[[29, 11], [43, -8], [73, -15], [105, -9], [127, 10]], [[127, 10], [105, 24], [74, 29], [45, 23], [29, 11]]] };
function eye(g, s) {
  const [up, lo] = LIDS[s], top = T(up), low = T(lo), sh = [{ p: [...top[0].p, ...low[0].p], z: true }], cy = s > 0 ? 3 : 5;
  at(g, 0, 0, 0, [s, 1], () => {
    flat(g, sh, C.WHITE); g.save(); g.beginPath(); for (const [i, [x, y]] of sh[0].p.entries()) i ? g.lineTo(x, y) : g.moveTo(x, y); g.closePath(); g.clip();
    draw(g, oval(77, cy, 28), ICE, { w: 4 });
    for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2 + rnd(i + s) * 0.14, r0 = 14 + rnd(i + 40 + s) * 4, r1 = 19 + rnd(i + 80 + s) * 6; stroke(g, [{ p: [[77 + Math.cos(a) * r0, cy + Math.sin(a) * r0], [77 + Math.cos(a) * r1, cy + Math.sin(a) * r1]], z: false }], 2); }
    flat(g, oval(34, 11, 8, 6), ink('#f0b3a8')); flat(g, oval(77, cy, 11), C.INK); flat(g, oval(77 - s * 10, cy - 11, 4.6), C.WHITE);
    g.restore(); stroke(g, low); stroke(g, top, 6);
    // a few short lashes, at the outer half, where they'd be
    for (const [u, L] of s > 0 ? [[0.46, 7], [0.58, 9], [0.7, 10], [0.82, 9], [0.93, 7]] : [[0.5, 8], [0.63, 9], [0.76, 10], [0.9, 8]]) { const k = Math.floor(u * (top[0].p.length - 1)), [x, y] = top[0].p[k], a = -1.25 + u * 0.75; stroke(g, T([[x, y], [x + Math.cos(a) * L * 0.6, y + Math.sin(a) * L * 0.5], [x + Math.cos(a) * L, y + Math.sin(a) * L]]), 2.6); }
    stroke(g, T([[30, 9], [24, 14], [20, 20]]), FINE); stroke(g, T([[35, 7], [39, 11], [37, 16]]), 2.6);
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
    flat(g, HEAD, C.HIM); stroke(g, gaps(HEAD, (x, y) => Math.abs(x) > 146 && y > -46 && y < 146));
    draw(g, SIDEL, C.WHITE); draw(g, SIDER, C.WHITE);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const u = i / 8, x0 = 138 + u * 46, y0 = -184 + u * 26 + rnd(i + s) * 10, x1 = 152 + u * 44, L = 0.5 + rnd(i * 3 + s) * 0.45; stroke(g, T([[s * x0, y0], [s * (x0 + 10 + u * 6), y0 + 50 * L], [s * (x1 + 2), y0 + 128 * L]]), 2.8); }
    // spots
    for (const [x, y, a, b, r] of [[-62, -206, 17, 11, -0.3], [-96, -184, 8, 6, 0], [-34, -222, 6, 5, 0], [78, -196, 12, 8, 0.3], [102, -174, 5, 4, 0]]) flat(g, oval(x, y, a, b, r), C.HIM2);
    // forehead
    family(g, T([[-122, -112], [-62, -124], [0, -118], [64, -126], [124, -112]]), T([[-84, -176], [-38, -186], [6, -181], [54, -187], [88, -176]]), 4, { seed: 23, trim: 0.3, gap: 0.45, w: 4 });
    family(g, T([[-104, -100], [-60, -106], [-22, -102]]), T([[-112, -112], [-62, -118], [-16, -112]]), 2, { seed: 4, trim: 0.3 }); family(g, T([[24, -102], [66, -107], [108, -100]]), T([[14, -112], [64, -119], [116, -112]]), 2, { seed: 6, trim: 0.3 });
    for (const s of [-1, 1]) at(g, 0, 0, 0, [s, 1], () => {
      // the lid's fold, and the skin that hangs over its corner
      stroke(g, T([[22, -4], [42, -32], [76, -40], [110, -33], [136, -6]])); stroke(g, T([[34, -36], [70, -48], [112, -42], [142, -22]]), FINE);
      // bags
      if (s > 0) { stroke(g, T([[34, 34], [56, 44], [82, 46], [108, 38]]), 4); stroke(g, T([[44, 52], [70, 61], [104, 54]]), FINE); stroke(g, T([[60, 74], [82, 78], [98, 73]]), FINE); } else { stroke(g, T([[36, 37], [60, 48], [84, 49], [112, 40]]), 4); stroke(g, T([[50, 57], [66, 62], [80, 62]]), FINE); stroke(g, T([[88, 61], [104, 57]]), FINE); stroke(g, T([[52, 76], [78, 82], [102, 75]]), FINE); }
      // crow's feet
      for (const [a, r0, r1] of s > 0 ? [[-0.5, 10, 20], [-0.16, 8, 23], [0.2, 9, 21], [0.62, 11, 27], [1.0, 14, 25]] : [[-0.36, 9, 21], [0.02, 8, 22], [0.42, 10, 24], [0.86, 12, 27]]) stroke(g, T([[131 + Math.cos(a) * r0, 9 + Math.sin(a) * r0], [131 + Math.cos(a + 0.1) * (r0 + r1) / 2, 9 + Math.sin(a + 0.1) * (r0 + r1) / 2], [131 + Math.cos(a + 0.06) * r1, 9 + Math.sin(a + 0.06) * r1]]), FINE);
      // from his nose down past his mouth, and the long folds of his cheeks
      stroke(g, T([[58, 128], [80, 158], [92, 200], [90, 246], [78, 276]])); stroke(g, T(s > 0 ? [[88, 136], [106, 176], [112, 220], [106, 262]] : [[92, 148], [108, 190], [111, 232]]), FINE); stroke(g, T(s > 0 ? [[108, 128], [124, 168], [128, 206]] : [[104, 120], [122, 156], [130, 200], [127, 232]]), FINE);
      stroke(g, T(s > 0 ? [[134, 98], [128, 140], [131, 184]] : [[140, 112], [134, 158], [137, 210]]), FINE); stroke(g, T(s > 0 ? [[146, 166], [143, 214], [137, 250]] : [[126, 244], [122, 262]]), FINE);
      stroke(g, T([[72, 304], [94, 295], [112, 280]]), FINE); stroke(g, T(s > 0 ? [[80, 320], [104, 309], [120, 294]] : [[86, 318], [102, 310]]), FINE);
      stroke(g, T([[22, 52], [31, 80], [31, 102]]), FINE);
    });
    // the top of his nose
    stroke(g, T([[-20, -28], [0, -33], [21, -28]]), FINE); stroke(g, T([[-14, -17], [1, -21], [17, -17]]), FINE);
    eye(g, -1); eye(g, 1);
    // brows: white tufts, one over another, from the temple in
    for (const s of [-1, 1]) at(g, 0, 0, 0, [s, 1], () => {
      for (let i = 0; i < 27; i++) { const u = 1 - i / 26, r = (q) => rnd(i * 5.3 + q + s * 17), x = 15 + u * 108, y = -64 - 11 * Math.sin(u * 2.5) + (r(1) - 0.5) * 13, a = -1.2 + u * 1.2 + (r(2) - 0.5) * 0.5, L = 32 + u * 9 + r(3) * 15, w = 6.4 + r(4) * 3.4; at(g, x, y, a, 1, () => { draw(g, T([[-6, -w * 0.5, 1], [L * 0.4, -w * 0.9], [L, -w * 0.3 - 4, 1], [L * 0.5, w * 0.55], [-4, w, 1]], true), C.WHITE, { w: 2.8 }); if (i % 2) stroke(g, T([[6, 0], [L * 0.42, -2], [L * 0.72, -3]]), 2); }); }
    });
    // nose: one line, long
    stroke(g, T([[-17, -30], [-19, 20], [-23, 76], [-29, 108], [-48, 122], [-56, 143], [-45, 163], [-23, 157], [-10, 168], [3, 171], [15, 168], [27, 157], [47, 163], [59, 142], [51, 121], [32, 108], [26, 78], [23, 52]])); stroke(g, T([[21, 20], [19, -8], [19, -26]]));
    stroke(g, T([[-36, 148], [-28, 141], [-19, 146]]), FINE); stroke(g, T([[22, 146], [31, 141], [39, 148]]), FINE); hairs(g, T([[-32, 156], [-22, 156]]), 3, 8, () => 1.4, { seed: 2, w: 2.4 }); hairs(g, T([[24, 156], [34, 156]]), 3, 8, () => 1.5, { seed: 7, w: 2.4 });
    // mouth: level
    stroke(g, T([[-66, 236], [-58, 231], [-30, 230], [2, 228], [32, 230], [60, 231], [68, 236]])); stroke(g, T([[-30, 256], [2, 260], [34, 256]]));
    stroke(g, T([[-8, 190], [-7, 206]]), FINE); stroke(g, T([[12, 190], [11, 206]]), FINE);
    stroke(g, T([[-76, 240], [-82, 254]]), FINE); stroke(g, T([[78, 240], [84, 254]]), FINE);
    family(g, T([[-34, 284], [0, 276], [36, 284]]), T([[-30, 302], [1, 296], [32, 302]]), 2, { seed: 9, trim: 0.2, w: 4 }); stroke(g, T([[1, 312], [3, 330]]), FINE);
  });
}
