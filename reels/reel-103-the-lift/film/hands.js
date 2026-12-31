// hands.js: the film's hands, and the thing in one of them. Each is drawn at the size it has when a palm is 300 across.
import { K, W, P1, P2, P3, P4, R, R2, B, B1, shape, poly, oval, inside, flat, cut, at, finger, tube } from './ink.js';
// ---- the thing. Lying along x: the end of a can on the left, a short pipe turning up on the right. dark: nobody can tell yet
export function thing(g, dark = 1) {
  const b = dark ? B : B1, s = dark ? '#0d2038' : '#235f9e';
  flat(g, [[-242, -30], [-236, -36], [-180, -38, 1], [-180, 26, 1], [-236, 24], [-242, 18]], dark ? P4 : P1, 7, () => { shape(g, [[-280, 2, 1], [-170, 2, 1], [-170, 40, 1], [-280, 40, 1]], K); });
  flat(g, [[-196, -50, 1], [150, -52], [178, -62], [204, -108, 1], [276, -78, 1], [250, -16], [226, 20], [180, 36], [-196, 38, 1]], b, 7, () => { shape(g, [[-200, 0, 1], [170, 0], [212, -20], [246, -90, 1], [300, -90, 1], [260, 60, 1], [-200, 60, 1]], s); cut(g, [[-170, -34], [0, -36], [140, -38]], 7, dark ? '#4d86c0' : '#bfe0ff', { a: 1, b: 0 }); });
  flat(g, [[198, -110], [242, -106], [282, -80], [270, -64], [228, -78], [196, -96]], K, 7);
}
// ---- his right fist from the front, round the thing. The arm goes down from it
export function fist(g, o = {}) {
  thing(g, o.dark ?? 1);
  flat(g, [[-150, 10], [-156, 90], [-132, 164], [-112, 270, 1], [112, 270, 1], [140, 176], [178, 96], [176, 0]], W, 7, () => { shape(g, [[196, -20, 1], [118, 70], [70, 110], [84, 180], [60, 290, 1], [260, 290, 1]], K); cut(g, [[-126, 74], [-76, 124], [0, 134]], 12, K, { a: 0, b: 0.3 }); cut(g, [[-60, 200], [-50, 240], [-54, 280]], 9, K, { a: 0, b: 0.5 }); });
  for (const [x, y, w, h] of [[-116, -92, 66, 124], [-46, -126, 74, 166], [32, -138, 78, 180], [108, -114, 72, 150]]) { const r = w / 2; flat(g, [[x - r, y + 30], [x - r + 9, y + 8], [x, y], [x + r - 9, y + 8], [x + r, y + 30], [x + r + 3, y + h * 0.52], [x + r - 3, y + h - 24], [x + r - 16, y + h - 4], [x, y + h], [x - r + 16, y + h - 4], [x - r + 3, y + h - 24], [x - r - 3, y + h * 0.52]], W, 7, () => { shape(g, [[x + r * 0.42, y - 20, 1], [x + r * 0.62, y + h * 0.36], [x + r * 0.34, y + h * 0.52], [x + r * 0.5, y + h * 0.8], [x + r * 0.1, y + h + 20, 1], [x + w, y + h + 20, 1], [x + w, y - 20, 1]], K); cut(g, [[x - r * 0.9, y + h * 0.44], [x - r * 0.1, y + h * 0.5], [x + r * 0.7, y + h * 0.46]], 8, K, { a: 0.2, b: 0.4 }); }); }
  finger(g, [176, 104], [118, 48], [2, 34], 84, 62, { dark: -1, shade: 0.34, nail: P1, line: 7 });
}
// ---- one of our hands, clamped round a thick sleeve from the side: the wrist is [0, 0], the fingers go to the right
export function grab(g, o = {}) {
  const c = o.close ?? 0;
  for (const [ax, ay, jx, jy, zx, zy, a, b] of [[170, -72, 262, -90, 350 - c, -58, 46, 37], [190, -24, 296, -36, 394 - c, 0, 51, 40], [190, 28, 298, 26, 392 - c, 56, 51, 41], [172, 78, 272, 88, 356 - c, 112, 47, 38]]) finger(g, [ax, ay], [jx, jy], [zx, zy], a, b, { dark: 1, shade: 0.30, line: 6 });
  flat(g, [[-70, -56, 1], [20, -74], [104, -96], [166, -98], [206, -62], [218, 0], [212, 62], [176, 106], [110, 112], [24, 84], [-70, 64, 1]], W, 0, () => { shape(g, [[-80, 34, 1], [40, 44], [120, 74], [190, 78], [230, 60, 1], [230, 140, 1], [-80, 140, 1]], K); for (const [x, y] of [[182, -48], [198, 2], [190, 52]]) cut(g, [[x - 62, y - 3], [x - 20, y - 2], [x + 14, y + 6]], 8, K, { a: 0, b: 0.7, peak: 0.85 }); });
  cut(g, [[-70, -56], [20, -74], [104, -96], [150, -99]], 7, K, { a: 1, b: 0.6 }); cut(g, [[-70, 64], [24, 84], [110, 112], [164, 110]], 7, K, { a: 1, b: 0.6 });
}
// ---- a red sleeve: from far (off the picture) to the wrist
export function redArm(g, S, w, o = {}) {
  const P = tube(g, S, w, R, 7, { dark: (u) => (o.side ?? 1) * (0.30 + 0.10 * Math.sin(u * 7)), side: o.side ?? 1 }, (P, strip) => { for (const [u, v0, v1, k] of o.folds || [[0.34, 0.3, -0.7, 22], [0.52, 0.3, -0.55, 18], [0.86, 0.4, -0.75, 16]]) cut(g, [P(u, v0 * (o.side ?? 1)), P(u - 0.05, (v0 + v1) / 2 * (o.side ?? 1)), P(u - 0.02, v1 * (o.side ?? 1))], k, K, { a: 1, b: 0, peak: 0.05 }); });
  cut(g, [P(0.985, -1.04), P(1, 0), P(0.985, 1.04)], 16, K, { a: 1, b: 1 }); return P;
}
// ---- his quilted sleeve: black, with a rim of steel on every fold
export function quilt(g, S, w, n, o = {}) {
  const side = o.side ?? 1; return tube(g, S, w, o.fill || P4, o.line ?? 6, { bulge: (u) => 0.93 + 0.09 * Math.abs(Math.sin(u * n * Math.PI)) }, (P) => { for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, d = b - a; shape(g, [P(a + d * 0.04, -side * 1.3), P(a + d * 0.10, -side * 0.30), P(a + d * 0.42, -side * (0.02 + 0.1 * (i % 2))), P(a + d * 0.86, -side * 0.42), P(a + d * 0.98, -side * 1.3)], K); shape(g, [P(a + d * 0.16, side * 0.94), P(a + d * 0.5, side * 1.0), P(a + d * 0.84, side * 0.94), P(a + d * 0.74, side * 0.70), P(a + d * 0.5, side * 0.58), P(a + d * 0.28, side * 0.70)], o.rim || P3); cut(g, [P(a, side * 1.05), P(a + d * 0.08, side * 0.2), P(a, -side * 1.0)], o.seam ?? 16, K, { a: 1, b: 0.6, peak: 0.1 }); } });
}
// the ribbed end of it
export function rib(g, A, Z, w, o = {}) { tube(g, [A, [(A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2], Z], [w * 1.04, w * 0.96, w], K, 0, {}, (P) => { for (let i = -6; i <= 6; i++) cut(g, [P(0.06, i / 6.6), P(0.5, i / 6.6), P(0.94, i / 6.6)], 8, i < 1 ? P2 : P3, { a: 0.8, b: 0.8 }); }); cut(g, [[A[0] - (Z[1] - A[1]) / Math.hypot(Z[0] - A[0], Z[1] - A[1]) * w * 0.5, A[1] + (Z[0] - A[0]) / Math.hypot(Z[0] - A[0], Z[1] - A[1]) * w * 0.5], A, [A[0] + (Z[1] - A[1]) / Math.hypot(Z[0] - A[0], Z[1] - A[1]) * w * 0.5, A[1] - (Z[0] - A[0]) / Math.hypot(Z[0] - A[0], Z[1] - A[1]) * w * 0.5]], 12, K, { a: 1, b: 1 }); }
// ---- one of our hands from behind, holding down a thick arm: the wrist is [0, 0], the fingers go up and over it. m: -1 the left one
export function over(g, o = {}) {
  finger(g, [-70, -64], [-124, -108], [-166, -176], 58, 44, { dark: 1, shade: 0.2, line: 7, joint: 0 });
  for (const [x, y, a, w, l] of [[70, -166, 0.13, 45, 84], [26, -186, 0.05, 49, 104], [-22, -188, -0.04, 50, 108], [-68, -168, -0.14, 47, 92]]) at(g, [x, y], a, 1, () => { const r = w / 2; flat(g, [[-r, 40, 1], [-r - 1, -l * 0.5], [-r + 3, -l + 8], [-r * 0.5, -l - 5], [r * 0.4, -l - 6], [r - 2, -l + 6], [r + 1, -l * 0.5], [r, 40, 1]], W, 7, () => { shape(g, [[r * 0.35, -l - 30, 1], [r * 0.5, -l * 0.5], [r * 0.2, 0], [r * 0.4, 50, 1], [r * 3, 50, 1], [r * 3, -l - 30, 1]], K); cut(g, [[-r * 0.8, -l + 26], [-r * 0.1, -l + 18], [r * 0.5, -l + 28]], 7, K, { a: 0.1, b: 0.3 }); }); });
  flat(g, [[-60, 70, 1], [-70, 0], [-88, -84], [-96, -150], [-66, -184], [-22, -198], [28, -196], [76, -176], [94, -130], [84, -60], [66, 10], [62, 70, 1]], W, 0, () => { shape(g, [[44, -210, 1], [52, -130], [34, -60], [26, 0], [30, 90, 1], [140, 90, 1], [140, -210, 1]], K); for (const [x, y, k] of [[-68, -160, 1], [-24, -176, 1], [22, -172, 1]]) cut(g, [[x + 2, y], [x + 8, y + 44], [x + 4, y + 88]], 8, K, { a: 0.8, b: 0, peak: 0.12 }); });
  cut(g, [[-60, 70], [-70, 0], [-88, -84], [-98, -150]], 8, K, { a: 1, b: 0.5 }); cut(g, [[62, 70], [66, 10], [84, -60], [96, -130]], 8, K, { a: 1, b: 0.5 });
}
// ---- his hand with nothing left in it, hanging from the wrist: the wrist is [0, 0], the fingers go down
export function limp(g, o = {}) {
  if (o.thing) at(g, [-60, 236], -0.42, 0.74, () => thing(g, 1));
  finger(g, [92, 74], [146, 156], [150, 246], 66, 52, { dark: -1, shade: 0.30, nail: P1, line: 7 });
  for (const [ax, ay, jx, jy, zx, zy, a, b] of [[-74, 196, -112, 286, -96, 372, 56, 42], [-30, 214, -54, 326, -26, 424, 62, 46], [20, 216, 12, 334, 44, 432, 63, 47], [66, 200, 74, 304, 100, 392, 60, 45]]) finger(g, [ax, ay], [jx, jy], [zx, zy], a, b, { dark: -1, shade: 0.24, nail: P1, line: 7 });
  flat(g, [[-70, -60, 1], [-78, 10], [-104, 90], [-112, 170], [-92, 224], [-40, 240], [30, 242], [84, 226], [112, 176], [110, 110], [92, 40], [78, -10], [74, -60, 1]], W, 0, () => { shape(g, [[34, -80, 1], [44, 10], [64, 80], [52, 150], [70, 200], [60, 260, 1], [180, 260, 1], [180, -80, 1]], K); for (const [x, y] of [[-70, 176], [-26, 190], [22, 192]]) cut(g, [[x + 6, y - 96], [x, y - 44], [x - 4, y + 6]], 9, K, { a: 0, b: 0.8, peak: 0.85 }); });
  cut(g, [[-70, -60], [-78, 10], [-104, 90], [-114, 170], [-104, 206]], 8, K, { a: 1, b: 0.6 }); cut(g, [[74, -60], [78, -10], [92, 40], [100, 74]], 8, K, { a: 1, b: 0.6 });
}
