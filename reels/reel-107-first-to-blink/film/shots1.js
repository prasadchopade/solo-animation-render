// shots1.js: the pictures. Each is a function of its own time in seconds
import { C, ink, thru as T, draw, stroke, flat, at, wash, lerp, clamp, W, H, redraw, alive, box, seg, rnd, oval, poly, within, page, smooth, ramp, out3, in2, inOut, twos, TAU } from './line.js';
import * as Wd from './world.js'; import * as K from './cast.js'; import * as N from './nurses.js'; import * as L from './letters.js'; import * as M from './magnus.js'; import { face } from './him.js';
import * as X from './extras.js';
import { HIM, CAM, HER, inHim, desert, her, POSE, still } from './frame.js';
export const S1 = {};
const panel = (g, x, y, w, h, fn) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); fn(g); g.restore(); stroke(g, box(x, y, w, h), 7); };

// ---------------------------------------------------------------- frame 0: a page with three pictures on it
S1.page = (g, t) => {
  wash(g, C.PAPER); const X = 22, WW = W - 44, y1 = 22, h1 = 612, y2 = y1 + h1 + 20, h2 = 500, y3 = y2 + h2 + 20, h3 = H - 22 - y3;
  panel(g, X, y1, WW, h1, () => { wash(g, C.SKY); redraw(alive(t, 2), () => at(g, 540, 428, 0, 2.02, () => M.magnus(g, { dx: 0, near: 0.35 })), 0.8); });
  panel(g, X, y2, WW, h2, () => { const cam = { hy: y2 + 262, f: 1500, h: 6.2 }; wash(g, C.SKY); still(g, 'page-mid', (q) => { q.save(); q.beginPath(); q.rect(X, y2, WW, h2); q.clip(); wash(q, C.SKY); Wd.salt(q, cam, 'day', { size: 3, bottom: y2 + h2 + 4 }); Wd.army(q, cam, Wd.theirs, { x0: -70, x1: -7, z0: 39, z1: 190 }); Wd.army(q, cam, Wd.ours, { x0: 7, x1: 70, z0: 39, z1: 190, loose: 0.6, dxm: 0 }); q.restore(); }); tiny(g, cam, t, 41); });
  panel(g, X, y3, WW, h3, () => { wash(g, C.SKY); at(g, 540, y3 + 286, 0, 2.86, () => face(g)); });
  L.big(g, 'FIRST TO BLINK', 510, y2 - 30, 114, C.WHITE, { align: 'c', sx: 0.84, gap: 13, fat: 0.17 }); L.big(g, 'LOSES THE WAR', 510, y2 + 116, 114, C.YELLOW, { align: 'c', sx: 0.84, gap: 13, fat: 0.17 });
};
// the two of them at the table, from a long way off. z: how many metres away
export function tiny(g, cam, t, z, o = {}) {
  const [x, y, k] = Wd.on(cam, 0, z), w = k > 60 ? 3.2 : 2.4, s = k / 100; at(g, x, y, 0, s, () => {
    // table and chairs: a metre is 100
    for (const q of [-1, 1]) { draw(g, box(q * 92 - 4, -46, 8, 46), C.WOOD2, { w }); draw(g, box(q * 122 - 4, -100, 8, 100), C.WOOD2, { w }); draw(g, box(Math.min(q * 86, q * 126), -52, 40, 8), C.WOOD, { w }); }
    for (const q of [-1, 1]) draw(g, box(q * 34 - 4, -72, 8, 72), C.WOOD2, { w }); draw(g, box(-50, -80, 100, 9), C.WOOD, { w });
    // theirs: he fills the chair and a good deal of the air over it
    draw(g, T([[-128, -56, 1], [-150, -120], [-142, -190], [-112, -212, 1], [-84, -206, 1], [-66, -170], [-70, -90], [-58, -74, 1], [-44, -66], [-44, -44], [-62, -40], [-120, -42, 1]], true), C.THEIRS, { w }); draw(g, T([[-62, -62, 1], [-44, -66], [-36, -52], [-38, -6, 1], [-20, 0, 1], [-58, 0, 1], [-60, -40, 1]], true), C.DARK, { w }); draw(g, T([[-112, -206, 1], [-118, -232], [-114, -262], [-84, -266], [-76, -252, 1], [-74, -232], [-68, -226, 1], [-76, -216], [-84, -202, 1]], true), C.MAG, { w }); draw(g, T([[-119, -236, 1], [-120, -268], [-96, -276], [-76, -268], [-76, -256, 1], [-104, -256, 1], [-108, -236, 1]], true), C.GINGER, { w }); flat(g, oval(-84, -243, 2.6), C.INK);
    // ours: his feet don't reach
    draw(g, T([[120, -54, 1], [126, -84], [114, -108, 1], [94, -106, 1], [84, -84], [86, -66, 1], [70, -62], [68, -46, 1], [120, -46, 1]], true), C.PLUM, { w }); draw(g, T([[74, -58, 1], [66, -52], [66, -20, 1], [54, -16, 1], [54, -10, 1], [76, -10, 1], [78, -46, 1]], true), C.DARK, { w }); draw(g, T([[114, -106, 1], [122, -118], [122, -140], [106, -150], [94, -144], [90, -132, 1], [84, -126, 1], [90, -120], [92, -108, 1]], true), C.HIM, { w }); draw(g, T([[122, -138, 1], [126, -126], [118, -116, 1], [114, -128, 1]], true), C.WHITE, { w }); flat(g, oval(98, -131, 2.2), C.INK); draw(g, oval(12, -84, 12, 5), C.WHITE, { w });
  });
}

// ---------------------------------------------------------------- Thursday: a crow
S1.crow = (g, t) => {
  desert(g, 'day', 'ours'); her(g, t, { ...POSE.raise(), behind: () => 0 }); inHim(g, () => K.him(g, { t, tuck: 1 })); K.table(g); K.bowl(g, 300, 1584, 1.1, { skin: 1, spoon: 1 });
  redraw(alive(t, 3), () => at(g, 542, 612, 0, 0.94, () => K.crow(g))); L.chart(g, 64, 288, 236, [['THU', '']], { h: 78 });
};

// ---------------------------------------------------------------- the office. He likes the windows open
const WALL = ink('#2f7c82'), WALL2 = ink('#25666b'), OUT = ink('#cfe4f1'), NAVY = ink('#33415f'), BROWN = ink('#6b4a35');
function window_(g, x, y, w, h, t, s) {
  draw(g, box(x - 18, y - 18, w + 36, h + 36), C.PAPER); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); wash(g, OUT, x, y, w, h); for (let i = 0; i < 5; i++) { const q = x - 40 + i * 110 + (s > 0 ? 30 : 0), hh = 190 + rnd(i * 3 + x) * 150; draw(g, box(q, y + h - hh, 104, hh + 20), [ink('#8c7aa8'), ink('#c98d77'), ink('#7f93b5')][i % 3]); draw(g, poly([[q - 8, y + h - hh], [q + 52, y + h - hh - 64], [q + 112, y + h - hh]]), C.WHITE); for (let k = 0; k < 3; k++) draw(g, box(q + 18 + (k % 2) * 42, y + h - hh + 36 + Math.floor(k / 2) * 56, 24, 32), C.YELLOW, { w: 2.6 }); } X.flakes(g, t, 26, { wind: s }); g.restore(); stroke(g, box(x, y, w, h));
  // the two halves of it, swung wide open into the room, and the curtain going with the wind
  for (const q of [-1, 1]) { const hx = q < 0 ? x : x + w, d = q * 92; draw(g, poly([[hx, y - 2], [hx + d, y + 44], [hx + d, y + h + 52], [hx, y + h + 2]]), C.PAPER); draw(g, poly([[hx + d * 0.16, y + 26], [hx + d * 0.84, y + 60], [hx + d * 0.84, y + h * 0.48], [hx + d * 0.16, y + h * 0.46]]), ink('#e8f3f9'), { w: 3.2 }); draw(g, poly([[hx + d * 0.16, y + h * 0.51], [hx + d * 0.84, y + h * 0.53], [hx + d * 0.84, y + h + 22], [hx + d * 0.16, y + h - 14]]), ink('#e8f3f9'), { w: 3.2 }); }
  const sill = y + h + 16; draw(g, box(x - 34, sill, w + 68, 26), C.PAPER); X.snow(g, [[x - 30, sill + 4], [x + w * 0.3, sill + 2], [x + w * 0.7, sill + 4], [x + w + 30, sill + 4]], 34, { n: 7, seed: x });
}
function curtain(g, x, y, w, h, t, dir) { const P = [], n = 6; const f = (u, q) => Math.sin(u * 5 - t * 7 + q) * 30 * u; P.push([x, y, 1]); for (let i = 1; i <= n; i++) P.push([x + dir * w * i / n, y + 30 + i * 11 + f(i / n, 0)]); P[P.length - 1].push(1); for (let i = n; i >= 0; i--) P.push([x + dir * w * (i / n) * 0.94, y + h * (0.5 + 0.5 * (1 - i / n) ** 0.7) + f(i / n, 1.4) + 60 * (i / n)]); draw(g, T(P, true), C.PAPER); for (let k = 1; k < 5; k++) { const Q = []; for (let i = 0; i <= n; i++) Q.push([x + dir * w * (i / n) * 0.97, lerp(y + 30 * (i > 0 ? 1 : 0) + i * 11 + f(i / n, 0), y + h * (0.5 + 0.5 * (1 - i / n) ** 0.7) + f(i / n, 1.4) + 60 * (i / n), k / 5)]); stroke(g, T(Q), 3.2, ink('#b9b4a6')); } }
function paper(g, x, y, a, s) { at(g, x, y, a, s, () => { draw(g, T([[-50, -66, 1], [0, -58], [50, -70, 1], [56, 60, 1], [4, 70], [-46, 62, 1]], true), C.PAPER); for (let i = 0; i < 5; i++) stroke(g, T([[-34, -40 + i * 20], [0, -36 + i * 20], [20 + rnd(i) * 18, -41 + i * 20]]), 3, ink('#8c93a0')); }); }
S1.office = (g, t) => {
  wash(g, WALL); for (let i = 0; i < 12; i++) stroke(g, seg(i * 98 + 2, 0, i * 98 + 2, 1400), 3.2, WALL2); window_(g, 46, 236, 250, 640, t, 1); window_(g, 724, 236, 250, 640, t, -1); draw(g, box(-20, 1110, 1120, 30), C.WOOD2); wash(g, ink('#25666b'), 0, 1140, 1080, 800); stroke(g, seg(0, 1140, 1080, 1140));
  curtain(g, 318, 226, 190, 560, t, 1); 
  // two of them, standing, with their papers
  redraw(alive(t, 5), () => { const sh = Math.sin(Math.floor(t * 15) * 2.2) * 3; at(g, 322 + sh, 596, 0.02, 0.62, () => X.cold(g, { hat: 'wool', hatC: C.YELLOW, hair: C.DARK, scarf: C.WHITE, coat: BROWN, skin: C.HER2, woman: 1, dx: 0.7 })); });
  redraw(alive(t, 4), () => { const sh = Math.sin(Math.floor(t * 15) * 2.5 + 1) * 3; at(g, 122 + sh, 760, -0.03, 0.74, () => { X.cold(g, { hat: 'muffs', hair: C.GREY, tash: 1, coat: NAVY, scarf: C.YELLOW, dx: 0.9 }); }); paper(g, 168, 1096, 0.12 + Math.sin(t * 9) * 0.05, 1.15); });
  her(g, t, { face: { lid: 0.36, dx: 0 }, L: { S: [-172, 330], E: [-240, 590], W: [-130, 760], long: 1 }, R: { S: [176, 334], E: [250, 640], W: [86, 604], long: 1, hand: { kind: 'grip', a: 3.1, flip: 1, s: 0.8, over: (q) => K.thermos(q, 88, 0, 0.08, 0.9) } }, parka: 1, noscope: 1 });
  inHim(g, () => K.him(g, { t, tuck: 1, wind: 0.55 })); inHim(g, () => { draw(g, T([[-128, -196, 1], [-130, -236], [-96, -282], [-40, -306], [18, -302], [66, -292], [112, -250], [130, -196, 1], [104, -206], [78, -192], [44, -214], [10, -204], [-26, -218], [-58, -200], [-92, -210]], true), C.WHITE); for (const [x, y] of [[-70, -262], [6, -276], [66, -248], [-20, -236]]) stroke(g, T([[x - 13, y], [x, y + 7], [x + 15, y]]), 3, ink('#9fb9cc')); X.snow(g, [[-330, 530], [-268, 462], [-196, 428], [-122, 402]], 46, { n: 6, seed: 8, hang: 6 }); X.snow(g, [[122, 400], [196, 428], [268, 462], [330, 530]], 46, { n: 6, seed: 2, hang: 6 }); });
  // the desk, and what it says on it
  draw(g, T([[40, 1470, 1], [1040, 1470, 1], [1130, 1640, 1], [-50, 1640, 1]], true), C.WOOD); draw(g, box(-50, 1640, 1200, 400), C.WOOD2); K.bowl(g, 176, 1560, 0.92, { soup: true, skin: 1 }); X.snow(g, [[104, 1506], [176, 1514], [248, 1506]], 44, { n: 5, seed: 6 }); paper(g, 880, 1556, 1.3, 0.9);
  at(g, 540, 1544, 0, 1, () => { draw(g, T([[-236, -66, 1], [236, -66, 1], [262, 70, 1], [-262, 70, 1]], true), C.YELLOW); L.word(g, 'THE BOSS', 0, -42, 84, { w: 11, align: 'c' }); });
  for (const [x, y, r, s, p] of [[176, 912, 44, 1, 0], [366, 716, 34, 2, 0.4], [752, 640, 30, 3, 0.7]]) { const u = (t * 0.5 + p) % 1; if (u < 0.7) K.puff(g, x + u * 60, y - u * 40, r * out3(u * 2) * (1 - in2((u - 0.45) / 0.25)), { seed: s }); }
  redraw(alive(t, 6), () => { at(g, 120, 1742, 0, 0.98, () => X.behind(g, { hat: 'wool', hatC: C.PLUM, scarf: C.WHITE, coat: ink('#5b4a6e'), snow: 1 })); at(g, 968, 1752, 0, 1.0, () => X.behind(g, { bald: 1, hat: 'muffs', hatC: ink('#e27d60'), scarf: C.YELLOW, coat: NAVY })); });
  X.flakes(g, t + 3, 34, { wind: 0.6, where: (x, y) => x < 300 || x > 800 || y < 540 });
};
