// shots1.js: the pictures. Each is a function of its own time in seconds
import { C, ink, limb, pose, thru as T, draw, stroke, flat, at, wash, lerp, clamp, W, H, redraw, alive, box, seg, rnd, oval, poly, within, page, smooth, ramp, out3, in2, inOut, twos, TAU } from './line.js';
import * as Wd from './world.js'; import * as K from './cast.js'; import * as N from './nurses.js'; import * as L from './letters.js'; import * as M from './magnus.js'; import { face } from './him.js';
import * as X from './extras.js';
import { HIM, CAM, HER, inHim, desert, her, POSE, still } from './frame.js'; import { general } from './shots3.js';
export const S1 = {};
const panel = (g, x, y, w, h, fn) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); fn(g); g.restore(); stroke(g, box(x, y, w, h), 7); };

// ---------------------------------------------------------------- frame 0: a page with two pictures on it
// his lids: they shake, they start to come down, and he hauls them back. Never shut: that would be the end of the film
const fight = (t) => { const q = Math.floor(t * 15 + 1e-4) / 15, shake = 0.06 * Math.abs(Math.sin(q * 25.5)); return pose(q, [[0, { l: 0.10 }], [0.95, { l: 0.44 }, 0.95], [1.1, { l: 0 }, 0.1], [1.3, { l: 0.08 }, 0.2], [1.67, { l: 0.24 }, 0.37]]).l + shake; };
export const PAGE = { X: 24, y1: 24, h1: 634, yt: 696, y3: 986 };
S1.page = (g, t) => {
  wash(g, C.PAPER); const { X, y1, h1, yt, y3 } = PAGE, WW = W - 2 * X, h3 = H - 24 - y3;
  panel(g, X, y1, WW, h1, () => { wash(g, C.SKY); redraw(alive(t, 2), () => at(g, 540, 432, 0, 2.06, () => M.magnus(g, { near: 0.5, plain: 1, lid: fight(t), red: 1, wet: 0.7, strain: 0.9, vein: 1, pupil: 11, sweat: [[-226, lerp(-196, 196, in2(ramp(t, -0.5, 1.14))), 1.6], [206, lerp(-204, 60, in2(ramp(t, 0.1, 1.67))), 1.4]] })), 0.8); });
  panel(g, X, y3, WW, h3, () => { wash(g, C.HIM); at(g, 540, y3 + 420, 0, 2.96, () => face(g)); });
  L.title(g, 'FIRST TO BLINK', 508, yt, 112, { align: 'c' }); L.title(g, 'LOSES THE WAR', 508, yt + 140, 112, { align: 'c' });
};
// the two of them at the table, from a long way off. z: how many metres away
export function tiny(g, cam, t, z, o = {}) {
  const [x, y, k] = Wd.on(cam, 0, z), s = k / 100, w = k > 70 ? 4 : k > 40 ? 3.2 : 2.2; at(g, x, y, 0, s, () => {
    if (o.nurses !== false) { N.small(g, -226, 1, w, 0); N.small(g, 212, -1, w, 1); }
    // the table and the chairs: a metre is 100
    for (const q of [-1, 1]) { draw(g, box(q * 90 - 4, -46, 8, 46), C.WOOD2, { w }); draw(g, box(q * 124 - 4, -104, 8, 104), C.WOOD2, { w }); draw(g, box(Math.min(q * 86, q * 128), -52, 42, 8), C.WOOD, { w }); } draw(g, box(q0(-1) - 2, -100, 4, 30), C.WOOD, { w, line: null });
    for (const q of [-1, 1]) draw(g, box(q * 36 - 4, -72, 8, 72), C.WOOD2, { w }); draw(g, box(-52, -80, 104, 9), C.WOOD, { w });
    if (o.left !== false) {
    // theirs: he fills the chair and a good deal of the air over it
    const br = o.still ? 0 : Math.sin(t * 2.1) * 1.2; draw(g, T([[-64, -66, 1], [-46, -70], [-36, -54], [-40, -10, 1], [-18, 0, 1], [-62, 0, 1], [-64, -36, 1]], true), C.DARK, { w });
    draw(g, T([[-130, -52, 1], [-152, -110], [-154, -170], [-128, -212 - br, 1], [-88, -214 - br, 1], [-66, -184], [-62, -120], [-58, -78, 1], [-42, -74], [-40, -48], [-62, -42], [-120, -42, 1]], true), C.THEIRS, { w });
    draw(g, T([[-118, -208 - br, 1], [-122, -232], [-120, -266], [-100, -280], [-78, -272], [-74, -256, 1], [-71, -246], [-64, -236, 1], [-72, -228, 1], [-70, -220], [-76, -208], [-86, -204 - br, 1]], true), C.MAG, { w }); draw(g, T([[-123, -240, 1], [-126, -274], [-102, -288], [-78, -280], [-74, -264, 1], [-104, -266, 1], [-110, -240, 1]], true), C.BROW, { w }); stroke(g, seg(-86, -260, -74, -257), w * 1.3); flat(g, oval(-82, -251, 2.6), C.INK); stroke(g, seg(-82, -222, -73, -221), w * 0.8); stroke(g, T([[-104, -250], [-98, -246], [-102, -238]]), w * 0.7);
    limb(g, [[-110, -190 - br], [-92, -130], [-40, -92]], [38, 32, 20], C.THEIRS, { w }); draw(g, oval(-33, -88, 11, 9), C.MAG, { w });
    }
    // ours: his feet don't reach
    const sw = o.still ? 0 : Math.sin(t * 5) * 4; draw(g, T([[78, -56, 1], [66, -54], [64, -26, 1], [52 + sw, -20, 1], [52 + sw, -13, 1], [76 + sw * 0.5, -13, 1], [82, -46, 1]], true), C.DARK, { w });
    draw(g, T([[122, -54, 1], [130, -84], [118, -112, 1], [96, -110, 1], [84, -88], [84, -68, 1], [68, -64], [66, -48, 1], [122, -46, 1]], true), ink('#94405a'), { w }); draw(g, T([[126, -58, 1], [136, -90], [120, -116, 1], [106, -113, 1], [112, -88], [110, -46, 1], [126, -46, 1]], true), ink('#43283a'), { w }); flat(g, box(116, -102, 9, 10), ink('#cf9a3c')); flat(g, box(118, -84, 9, 10), ink('#4c8583')); flat(g, box(116, -66, 9, 10), ink('#c06a4a'));
    if (o.tuck) { const B = T([[132, -54, 1], [138, -88], [122, -116, 1], [96, -112, 1], [80, -90], [70, -62], [66, -46, 1], [132, -44, 1]], true); draw(g, B, ink('#43283a'), { w }); for (const [x, y, i] of [[104, -98, 0], [120, -96, 1], [92, -82, 2], [108, -80, 3], [124, -78, 0], [84, -64, 1], [100, -62, 2], [116, -60, 0], [129, -62, 3]]) flat(g, box(x - 4, y - 4, 8, 8), [ink('#cf9a3c'), ink('#4c8583'), ink('#c06a4a'), ink('#e8e2cf')][i]); } else { limb(g, [[104, -98], [82, -84], [46, -86]], [18, 15, 10], ink('#94405a'), { w }); draw(g, oval(42, -86, 6, 5), C.HIM, { w }); }
    draw(g, T([[118, -110, 1], [126, -124], [126, -148], [112, -160], [98, -156], [93, -142, 1], [84, -133, 1], [91, -127], [93, -113, 1]], true), C.HIM, { w }); draw(g, T([[126, -146, 1], [132, -132], [124, -118, 1], [116, -126], [117, -140, 1]], true), C.WHITE, { w }); stroke(g, seg(92, -145, 102, -147), w * 1.5, C.WHITE); stroke(g, seg(93, -144, 101, -146), w * 0.6); flat(g, oval(100, -139, 2.2), C.INK);
    draw(g, T([[2, -92, 1], [6, -81, 1], [26, -81, 1], [30, -92, 1]], true), C.WHITE, { w }); flat(g, oval(16, -92, 12, 3), C.SOUP);
    if (o.crow) { const K = ink('#20202b'); for (const q of [106, 113]) stroke(g, seg(q, -172, q, -159), w * 0.8); draw(g, T([[97, -188, 1], [104, -196], [114, -190], [124, -176], [138, -168, 1], [120, -166], [106, -168], [98, -178]], true), K, { w }); draw(g, oval(99, -195, 8.5, 8), K, { w }); draw(g, poly([[92, -198], [80, -192], [92, -190]]), ink('#4a4f5c'), { w: w * 0.8 }); flat(g, oval(97, -197, 1.9), C.WHITE); }
  });
}
const q0 = (q) => q * 124;

// ---------------------------------------------------------------- the office. He likes the windows open
const WALL = ink('#2f7c82'), WALL2 = ink('#25666b'), OUT = ink('#cfe4f1'), NAVY = ink('#33415f'), BROWN = ink('#6b4a35');
function window_(g, x, y, w, h, t, s) {
  draw(g, box(x - 18, y - 18, w + 36, h + 36), C.PAPER); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); wash(g, OUT, x, y, w, h); for (let i = 0; i < 5; i++) { const q = x - 40 + i * 110 + (s > 0 ? 30 : 0), hh = 190 + rnd(i * 3 + x) * 150; draw(g, box(q, y + h - hh, 104, hh + 20), [ink('#8c7aa8'), ink('#c98d77'), ink('#7f93b5')][i % 3]); draw(g, poly([[q - 8, y + h - hh], [q + 52, y + h - hh - 64], [q + 112, y + h - hh]]), C.WHITE); for (let k = 0; k < 3; k++) draw(g, box(q + 18 + (k % 2) * 42, y + h - hh + 36 + Math.floor(k / 2) * 56, 24, 32), C.YELLOW, { w: 2.6 }); } X.flakes(g, t, 60, { wind: s }); g.restore(); stroke(g, box(x, y, w, h));
  // the two halves of it, swung wide open into the room, and the curtain going with the wind
  for (const q of [-1, 1]) { const hx = q < 0 ? x : x + w, d = q * 92; draw(g, poly([[hx, y - 2], [hx + d, y - 40], [hx + d, y + h + 48], [hx, y + h + 2]]), C.PAPER); draw(g, poly([[hx + d * 0.16, y + 16], [hx + d * 0.84, y - 10], [hx + d * 0.84, y + h * 0.46], [hx + d * 0.16, y + h * 0.46]]), ink('#e8f3f9'), { w: 3.2 }); draw(g, poly([[hx + d * 0.16, y + h * 0.51], [hx + d * 0.84, y + h * 0.515], [hx + d * 0.84, y + h + 18], [hx + d * 0.16, y + h - 14]]), ink('#e8f3f9'), { w: 3.2 }); }
  const sill = y + h + 16; draw(g, box(x - 34, sill, w + 68, 26), C.PAPER); X.snow(g, [[x - 30, sill + 4], [x + w * 0.3, sill + 2], [x + w * 0.7, sill + 4], [x + w + 30, sill + 4]], 34, { n: 7, seed: x });
}
function paper(g, x, y, a, s) { at(g, x, y, a, s, () => { draw(g, T([[-50, -66, 1], [0, -58], [50, -70, 1], [56, 60, 1], [4, 70], [-46, 62, 1]], true), C.PAPER); for (let i = 0; i < 5; i++) stroke(g, T([[-34, -40 + i * 20], [0, -36 + i * 20], [20 + rnd(i) * 18, -41 + i * 20]]), 3, ink('#8c93a0')); }); }
S1.office = (g, t) => {
  wash(g, WALL); for (let i = 0; i < 12; i++) stroke(g, seg(i * 98 + 2, 0, i * 98 + 2, 1400), 3.2, WALL2); window_(g, 46, 236, 250, 640, t, 1); window_(g, 724, 236, 250, 640, t, -1); draw(g, box(-20, 1110, 1120, 30), C.WOOD2); wash(g, ink('#25666b'), 0, 1140, 1080, 800); stroke(g, seg(0, 1140, 1080, 1140));
  // two of them, standing, with their papers. Everybody in this room has breath but one
  redraw(alive(t, 5), () => { const sh = Math.sin(Math.floor(t * 15) * 2.2) * 3; at(g, 330 + sh, 578, 0.02, 0.6, () => X.cold(g, { hat: 'wool', hatC: ink('#d9a441'), hair: C.DARK, scarf: C.WHITE, coat: ink('#7a4b3a'), skin: C.HER2, woman: 1, dx: 0.7, nose: ink('#bd7a58'), cheek: ink('#8a4c33') })); });
  redraw(alive(t, 4), () => { const sh = Math.sin(Math.floor(t * 15) * 2.5 + 1) * 3; at(g, 132 + sh, 800, -0.05, 0.84, () => { general(g, t, { dx: 0.9, dy: 0.1, lid: 0.26 }); const B = T([[-160, 0], [-154, -124], [-84, -212], [0, -230], [84, -212], [154, -124], [160, 0]]); stroke(g, B, 20, C.INK); stroke(g, B, 10, ink('#c3cdd4')); for (const s of [-1, 1]) { const P = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = i % 2 ? 1 : 0.84; P.push([s * 162 + Math.cos(a) * 42 * r, 14 + Math.sin(a) * 60 * r]); } draw(g, T(P, true), C.PINK); } }); const w = Math.sin(t * 9) * 0.05; paper(g, 184, 1106, 0.1 + w, 1.2); limb(g, [[-220, 1404], [-60, 1350], [128, 1250]], [166, 148, 114], C.OURS, { tip: 'flat' }); X.mitten(g, 176, 1190, 0.62 + w, 0.94, C.PLUM); });
  { const u = (t * 0.5 + 0.34) % 1; if (u < 0.72) K.puff(g, 316 - u * 64, 664 - u * 52, 30 * out3(u * 2.2) * (1 - in2((u - 0.5) / 0.22)), { seed: 2 }); } // the one in the yellow hat, away from him
  her(g, t, { face: { lid: 0.36, dx: 0 }, L: null, R: { S: [190, 336], E: [286, 628], W: [70, 760], long: 1, hand: { kind: 'flat', a: 2.8, flip: 1 } }, mid: (q) => K.clipboard(q, 6, 690, -0.1, 1.24), parka: 1, noscope: 1 });
  inHim(g, () => K.him(g, { t, tuck: 1, nohair: 1 })); inHim(g, () => { draw(g, T([[-108, -214, 1], [-112, -258], [-74, -288], [-44, -330], [6, -338], [44, -300], [92, -280], [118, -232], [112, -206, 1], [86, -222], [60, -208], [28, -234], [-6, -222], [-38, -238], [-72, -220]], true), C.WHITE); for (const s of [-1, 1]) { draw(g, T([[s * 150, -62, 1], [s * 158, -84], [s * 184, -92], [s * 210, -74], [s * 224, -40, 1], [s * 206, -52], [s * 186, -44], [s * 168, -56]], true), C.WHITE); draw(g, T([[s * 212, 166, 1], [s * 216, 146], [s * 240, 136], [s * 264, 148], [s * 266, 168, 1], [s * 240, 158]], true), C.WHITE); } for (const [x, y] of [[-60, -274], [2, -300], [64, -262]]) stroke(g, T([[x - 13, y], [x, y + 7], [x + 15, y]]), 3, ink('#9fb9cc')); X.snow(g, [[-330, 530], [-268, 462], [-196, 428], [-122, 402]], 46, { n: 6, seed: 8, hang: 6 }); X.snow(g, [[122, 400], [196, 428], [268, 462], [330, 530]], 46, { n: 6, seed: 2, hang: 6 }); });
  // the desk, and what it says on it
  draw(g, T([[40, 1470, 1], [1040, 1470, 1], [1130, 1640, 1], [-50, 1640, 1]], true), C.WOOD); draw(g, box(-50, 1640, 1200, 400), C.WOOD2); K.bowl(g, 176, 1560, 0.92, { soup: true, skin: 1 }); X.snow(g, [[104, 1506], [176, 1514], [248, 1506]], 44, { n: 5, seed: 6 }); paper(g, 880, 1556, 1.3, 0.9);
  at(g, 540, 1456, 0, 1, () => { draw(g, T([[-236, -74, 1], [236, -74, 1], [258, 76, 1], [-258, 76, 1]], true), ink('#e9d9a8')); L.word(g, 'DENNIS', 0, -62, 66, { w: 9.5, align: 'c' }); L.word(g, 'IN CHARGE', 0, 16, 46, { w: 6.6, align: 'c', gap: 18 }); });
  for (const [x, y, r, s, p, d] of [[150, 912, 40, 1, 0, -84], [884, 590, 32, 3, 0.67, 74]]) { const u = (t * 0.5 + p) % 1; if (u < 0.72) K.puff(g, x + u * d, y + 12 - u * 26, r * out3(u * 2.2) * (1 - in2((u - 0.5) / 0.22)), { seed: s }); }
  X.flakes(g, t + 3, 110, { wind: 0.6, where: (x, y) => y > 230 && y < 1500 && (x < 300 || x > 800 || y < 540) });
};
