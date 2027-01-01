// nurses.js: ours and theirs. Face space: 0,0 is half-way between the eyes; a face is about 270 wide and 400 high.
// o: turn -1..1 (which way the face is turned), dx, dy (where the eyes look, -1..1), lid 0..1 (how heavy the lids are), brow -1..1,
// puff 0..1 (cheeks full of air), mouth 'flat' | 'dry' | 'blow', older
import { C, ink, thru as T, oval, draw, stroke, flat, at, lerp, clamp, morph, within, family, hairs, poly, limb, box } from './line.js';
const F = 3.2, HAIR = ink('#3b2a2c'), HAIR2 = ink('#6a5050'), LIP = ink('#a85b48'), BLOND = ink('#e9dfc4'), LENS = ink('#dff1f8');

// the head swells at the cheeks when she's holding her breath
const H0 = [[0, -196], [84, -180], [130, -120], [140, -44], [136, 20], [130, 84], [108, 142], [70, 186], [30, 206], [0, 209], [-30, 206], [-70, 186], [-108, 142], [-130, 84], [-136, 20], [-140, -44], [-130, -120], [-84, -180]];
const H1 = [[0, -196], [84, -180], [130, -120], [140, -44], [142, 20], [166, 84], [158, 146], [92, 186], [32, 204], [0, 207], [-32, 204], [-92, 186], [-158, 146], [-166, 84], [-142, 20], [-140, -44], [-130, -120], [-84, -180]];
function eye(g, s, o) {
  const x = s * 64 + (o.turn ?? 0) * 15, lid = clamp(o.lid ?? 0.3), w = 1 - 0.1 * Math.max(0, (o.turn ?? 0) * s);
  at(g, x, 0, 0, [s * w, 1], () => {
    const top = T([[-34, 6], [-16, lerp(-16, 12, lid)], [6, lerp(-20, 11, lid)], [26, lerp(-11, 10, lid)], [40, 2]]), low = T([[40, 2], [24, 15], [2, 19], [-20, 15], [-34, 6]]), sh = [{ p: [...top[0].p, ...low[0].p], z: true }];
    if (lid < 0.95) { flat(g, sh, C.WHITE); within(g, sh, () => { const ix = 3 + s * (o.dx ?? 0) * 17, iy = (o.dy ?? 0) * 9; flat(g, oval(ix, iy, 17), ink('#5a3a22')); stroke(g, oval(ix, iy, 17), F); flat(g, oval(ix, iy, 8), C.INK); flat(g, oval(ix - s * 6, iy - 6, 4), C.WHITE); }); stroke(g, low); }
    stroke(g, top, 6.5); hairs(g, top, 5, 9, (u) => -1.5 + 1.1 * u, { seed: 4 + s, w: 3, wild: 0.1 });
    stroke(g, T([[-36, -4], [-14, lerp(-28, -6, lid)], [8, lerp(-32, -8, lid)], [32, lerp(-22, -4, lid)]])); stroke(g, T([[-30, 26], [-4, 34], [26, 26]]), F); stroke(g, T([[-20, 38], [0, 43], [20, 37]]), F);
  });
}
export function ours(g, o = {}) {
  const t = o.turn ?? 0, k = (x, d = 1) => x + t * 15 * d, puff = o.puff ?? 0, br = o.brow ?? 0, skin = C.HER, skin2 = C.HER2, head = T(H0.map((p, i) => [lerp(p[0], H1[i][0], puff), lerp(p[1], H1[i][1], puff)]), true);
  // the bun, and the pen through it
  at(g, 14 - t * 26, -222, -0.5, 1, () => { draw(g, box(-118, -7, 240, 14), C.YELLOW); draw(g, poly([[-118, -7], [-140, 0], [-118, 7]]), C.WHITE); draw(g, box(106, -7, 16, 14), C.PINK); });
  draw(g, T([[-52, -196], [-58, -240], [-26, -278], [22, -284], [66, -260], [78, -220], [62, -186]].map(([x, y]) => [x - t * 24, y]), true), HAIR); for (const P of [[[-34, -214], [-14, -254], [26, -262]], [[-12, -206], [10, -236], [48, -238]], [[-44, -226], [-40, -246], [-28, -260]]]) stroke(g, T(P.map(([x, y]) => [x - t * 24, y])), F, HAIR2);
  // hair behind, ears
  draw(g, T([[-148, 20, 1], [-156, -60], [-142, -150], [-84, -212], [0, -228], [84, -212], [142, -150], [156, -60], [148, 20, 1]], true), HAIR);
  for (const s of [-1, 1]) { const e = 1 - Math.max(0, t * s) * 0.6; if (e > 0.2) at(g, s * 138, 20, 0, [s * e, 1], () => { draw(g, T([[-8, -36, 1], [10, -44], [26, -30], [26, 4], [14, 34], [-4, 40, 1]], true), skin); stroke(g, T([[2, -24], [14, -26], [14, 2], [4, 14]]), F); draw(g, oval(10, 42, 6), C.WHITE, { w: F }); }); }
  draw(g, head, skin);
  // hairline, parted a little to one side and pulled back hard
  draw(g, T([[-141, 6, 1], [-132, -58], [-104, -104], [-50, -132], [k(-22), -138, 1], [26, -130], [84, -112], [122, -68], [141, 6, 1], [152, -60], [138, -146], [84, -206], [0, -222], [-84, -206], [-138, -146], [-152, -60]], true), HAIR);
  { const bx = 10 - t * 20; for (const [x, y] of [[-134, -44], [-120, -76], [-96, -104], [-66, -122], [-34, -134], [-6, -136], [24, -132], [56, -122], [88, -106], [112, -82], [130, -50]]) { const q = [lerp(x, bx, 0.42), lerp(y, -222, 0.58)], e = [lerp(x, bx, 0.72), lerp(y, -222, 0.9)]; stroke(g, T([[x * 1.02, y - 6], q, e]), F, HAIR2); } }
  if (o.older || o.mid) draw(g, T([[k(-22), -138, 1], [-44, -170], [-30, -216, 1], [2, -222], [-8, -180], [k(-6), -138, 1]], true), C.GREY, { w: F }); if (o.older) { draw(g, T([[62, -122, 1], [92, -158], [74, -208, 1], [92, -202], [112, -152], [84, -112, 1]], true), C.GREY, { w: F }); }
  stroke(g, T([[-128, -40], [-150, 10], [-138, 62], [-148, 96]]), F); stroke(g, T([[126, -46], [146, -4], [136, 40]]), F);
  // what the nights have done
  if (o.older || br > 0.5) stroke(g, T([[k(-46), -98], [k(0), -104], [k(48), -98]]), F); if (br > 0.2) stroke(g, T([[k(-38), -84], [k(6), -90], [k(60), -84]]), F);
  eye(g, -1, o); eye(g, 1, o);
  for (const s of [-1, 1]) { const b = s > 0 ? br : Math.min(br, 0.15); at(g, s * 64 + t * 17, -42 - b * 16, 0, [s, 1], () => draw(g, T([[-42, 10, 1], [-34, -4], [6, -14], [46, -2, 1], [8, 0], [-34, 14, 1]], true), HAIR, { w: F })); }
  // nose, freckles, mouth
  stroke(g, T([[k(-10, 1.3), -8], [k(-14, 1.6), 34], [k(-28, 1.7), 62], [k(-24, 1.7), 80], [k(-8, 1.7), 78], [k(2, 1.8), 86], [k(14, 1.7), 78], [k(28, 1.7), 80], [k(31, 1.7), 62]])); stroke(g, T([[k(-17, 1.7), 72], [k(-11, 1.7), 69]]), F); stroke(g, T([[k(16, 1.7), 69], [k(22, 1.7), 72]]), F);
  if (puff < 0.3 && (o.older || o.mid)) { stroke(g, T([[k(-40), 78], [k(-56), 104], [k(-58), 128]]), F); stroke(g, T([[k(44), 78], [k(60), 104], [k(62), 128]]), F); }
  const m = puff > 0.5 ? 'puff' : (o.mouth || 'flat');
  if (m === 'flat') { stroke(g, T([[k(-38), 132], [k(-12), 128], [k(4), 130], [k(20), 128], [k(42), 130]])); stroke(g, T([[k(-20), 148], [k(4), 153], [k(28), 148]]), F); stroke(g, T([[k(-44), 128], [k(-48), 136]]), F); }
  if (m === 'dry') { stroke(g, T([[k(-38), 134], [k(-12), 129], [k(4), 130], [k(24), 125], [k(46), 117]])); stroke(g, T([[k(-20), 149], [k(4), 153], [k(28), 147]]), F); stroke(g, T([[k(50), 108], [k(56), 118], [k(52), 128]]), F); }
  if (m === 'puff' || m === 'blow') { const r = m === 'blow' ? 1 : 0.62; draw(g, oval(k(2), 132, 17 * r + 4, 15 * r), m === 'blow' ? C.INK : LIP); stroke(g, T([[k(-24), 118], [k(-29), 132], [k(-23), 146]]), F); stroke(g, T([[k(28), 118], [k(33), 132], [k(27), 146]]), F); if (puff > 0.5) for (const s of [-1, 1]) { stroke(g, T([[s * 92, 72], [s * 108, 92], [s * 108, 118]]), F); stroke(g, T([[s * 124, 74], [s * 138, 96], [s * 138, 122]]), F); } }
  stroke(g, T([[k(-16), 176], [k(2), 172], [k(22), 176]]), F);
}
// theirs: about sixty, a white-blond bob cut with a ruler, and glasses like two portholes
export function theirs(g, o = {}) {
  const t = o.turn ?? 0, k = (x, d = 1) => x + t * 15 * d, puff = o.puff ?? 0, skin = C.THEM, hair = o.older ? C.WHITE : BLOND, head = T(H0.map((p, i) => [lerp(p[0], H1[i][0], puff) * 0.96, lerp(p[1], H1[i][1], puff)]), true);
  draw(g, T([[-168, 96, 1], [-178, -20], [-162, -140], [-96, -220], [0, -240], [96, -220], [162, -140], [178, -20], [168, 96, 1], [120, 104], [-120, 104]], true), hair);
  draw(g, head, skin);
  for (const s of [-1, 1]) { draw(g, T([[s * 112, -96, 1], [s * 128, -40], [s * 122, 30], [s * 126, 92, 1], [s * 170, 92, 1], [s * 178, -20], [s * 162, -130, 1]], true), hair); stroke(g, T([[s * 140, -70], [s * 148, 0], [s * 142, 80]]), F); stroke(g, T([[s * 156, -60], [s * 162, 0], [s * 156, 84]]), F); }
  draw(g, T([[-136, -60, 1], [-134, -74], [k(-60), -82], [k(0), -84], [k(60), -82], [134, -74], [136, -60, 1], [162, -130], [96, -218], [0, -236], [-96, -218], [-162, -130]], true), hair); for (let i = 0; i < 15; i++) { const x = -112 + i * 16; stroke(g, T([[x * 0.5, -222 + Math.abs(x) * 0.12], [x * 0.9, -160], [k(x), -86]]), F); }
  // glasses
  const gx = 68; for (const s of [-1, 1]) { const x = k(s * gx, 1.2), w = 1 - 0.08 * Math.max(0, t * s); at(g, x, 4, 0, [w, 1], () => { flat(g, oval(0, 0, 60), LENS); const lid = clamp(o.lid ?? 0.2), d = [s * 0 + (o.dx ?? 0) * 20, (o.dy ?? 0) * 14]; const top = T([[-36, 6], [-18, lerp(-22, 10, lid)], [4, lerp(-27, 9, lid)], [24, lerp(-18, 9, lid)], [38, 4]]), low = T([[38, 4], [20, 20], [0, 25], [-20, 20], [-36, 6]]), sh = [{ p: [...top[0].p, ...low[0].p], z: true }]; if (lid < 0.95) { flat(g, sh, C.WHITE); within(g, sh, () => { flat(g, oval(d[0], d[1], 17), ink('#7fa9c4')); stroke(g, oval(d[0], d[1], 17), F); flat(g, oval(d[0], d[1], 8), C.INK); flat(g, oval(d[0] - 6, d[1] - 6, 4), C.WHITE); }); stroke(g, low); } stroke(g, top, 6); stroke(g, T([[-34, -12], [0, lerp(-40, -14, lid)], [34, -12]]), F); stroke(g, T([[-26, 32], [0, 39], [26, 32]]), F); stroke(g, oval(0, 0, 60), 13, C.INK); stroke(g, oval(0, 0, 60), 5, C.ORANGE); stroke(g, T([[30, -38], [42, -26]]), 4, C.WHITE); }); }
  stroke(g, T([[k(-10, 1.2), 0], [k(0, 1.2), -8], [k(10, 1.2), 0]]), 12, C.INK); stroke(g, T([[k(-10, 1.2), 0], [k(0, 1.2), -8], [k(10, 1.2), 0]]), 4.5, C.ORANGE);
  stroke(g, T([[k(-12, 1.6), 40], [k(-24, 1.7), 66], [k(-18, 1.7), 82], [k(0, 1.8), 88], [k(18, 1.7), 82], [k(25, 1.7), 66]])); stroke(g, T([[k(-46), 86], [k(-58), 112], [k(-54), 136]]), F); stroke(g, T([[k(48), 86], [k(60), 112], [k(56), 136]]), F);
  for (let i = 0; i < 4; i++) stroke(g, poly([[k(-22 + i * 15), 110], [k(-21 + i * 14), 120]], false), 2.6);
  if (puff > 0.5 || o.mouth === 'blow') { const r = o.mouth === 'blow' ? 1 : 0.62; draw(g, oval(k(0), 134, 17 * r + 4, 15 * r), o.mouth === 'blow' ? C.INK : LIP); if (puff > 0.5) for (const s of [-1, 1]) { stroke(g, T([[s * 88, 82], [s * 104, 98], [s * 106, 122]]), F); stroke(g, T([[s * 120, 80], [s * 134, 98], [s * 134, 122]]), F); } } else { stroke(g, T([[k(-34), 136], [k(-10), 131], [k(10), 131], [k(36), 136]])); stroke(g, T([[k(-16), 150], [k(0), 154], [k(18), 150]]), F); }
  stroke(g, T([[k(-16), 178], [k(0), 174], [k(18), 178]]), F);
}
// from a long way off, side on: 100 is a metre, 0 is the ground. f: 1 faces right. us: ours or theirs
export function small(g, x, f, w, us) { const a = us ? C.HERS : C.THEIRN, b = us ? C.HERS2 : C.THEIRN2, sk = us ? C.HER : C.THEM, h = us ? HAIR : BLOND; at(g, x, 0, 0, [f, 1], () => {
  draw(g, T([[-11, -78, 1], [-9, -4, 1], [-12, 0, 1], [8, 0, 1], [4, -6, 1], [10, -78, 1]], true), b, { w }); draw(g, T([[-14, -66, 1], [-16, -104], [-13, -132], [-4, -138, 1], [6, -138, 1], [13, -128], [13, -66, 1]], true), a, { w });
  limb(g, [[-2, -128], [4, -106], [18, -98]], [8, 7, 6], sk, { w: w * 0.9 }); draw(g, T([[14, -112, 1], [30, -116, 1], [32, -92, 1], [16, -88, 1]], true), us ? C.WHITE : ink('#e9cf9a'), { w: w * 0.9 });
  draw(g, T([[-5, -140, 1], [-6, -150], [-2, -164], [8, -165], [12, -154, 1], [15, -149, 1], [11, -146], [10, -139, 1]], true), sk, { w }); if (us) { draw(g, T([[-7, -142, 1], [-11, -156], [-4, -168], [6, -168], [11, -160, 1], [2, -158], [-1, -142, 1]], true), h, { w }); draw(g, oval(-9, -169, 6, 5.5), h, { w }); } else { draw(g, T([[-8, -136, 1], [-12, -154], [-4, -170], [8, -170], [13, -160, 1], [3, -158], [2, -136, 1]], true), h, { w }); stroke(g, oval(9, -152, 3.6), w * 1.1, ink('#d8703a')); }
}); }
// the back of her head, near us: who somebody's looking at
export function back(g) {
  draw(g, T([[-58, 236, 1], [-150, 268], [-226, 330], [-262, 470], [-270, 1200, 1], [270, 1200, 1], [262, 470], [226, 330], [150, 268], [58, 236, 1]], true), C.HERS); draw(g, T([[-52, 130, 1], [-50, 214], [-76, 262], [0, 300], [76, 262], [50, 214], [52, 130, 1]], true), C.HER); stroke(g, T([[-20, 214], [-16, 262]]), F); stroke(g, T([[20, 214], [16, 262]]), F);
  for (const s of [-1, 1]) draw(g, T([[s * 130, -18, 1], [s * 156, -30], [s * 164, 4], [s * 150, 48], [s * 130, 54, 1]], true), C.HER);
  draw(g, T([[0, -214], [84, -202], [136, -146], [150, -56], [144, 34], [116, 112], [62, 160], [0, 172], [-62, 160], [-116, 112], [-144, 34], [-150, -56], [-136, -146], [-84, -202]], true), HAIR); for (const x of [-112, -74, -36, 0, 36, 74, 112]) stroke(g, T([[x * 0.9, 130 - Math.abs(x) * 0.5], [x * 0.96, 0], [x * 0.3, -176]]), F, HAIR2);
  at(g, 6, -236, -0.5, 1, () => { draw(g, box(-118, -7, 240, 14), C.YELLOW); draw(g, poly([[-118, -7], [-140, 0], [-118, 7]]), C.WHITE); draw(g, box(106, -7, 16, 14), C.PINK); }); draw(g, oval(0, -238, 74, 58), HAIR); for (const P of [[[-44, -222], [-16, -262], [34, -264]], [[-30, -204], [6, -234], [54, -232]]]) stroke(g, T(P), F, HAIR2);
}
