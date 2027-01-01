// shots4.js: the chart, the two armies, the step back, and everything after Friday
import { C, ink, gaps, thru as T, draw, stroke, flat, at, wash, lerp, clamp, W, H, redraw, alive, box, seg, rnd, oval, poly, within, page, smooth, ramp, out3, in2, in3, inOut, twos, TAU, limb, pose, along, elbow } from './line.js';
import * as Wd from './world.js'; import * as K from './cast.js'; import * as N from './nurses.js'; import * as L from './letters.js'; import * as M from './magnus.js'; import * as X from './extras.js'; import { face } from './him.js'; import { hand } from './hands.js';
import { HIM, CAM, HER, inHim, desert, her, POSE, still } from './frame.js'; import { magnusFrame, theirNurse, bigEye, MAG } from './shots2.js'; import { frame, day, dark, fake } from './shots3.js'; import { tiny } from './shots1.js';
export const S4 = {}; const TINY = tiny;
const F = 3.2, NAIL = ink('#e2ab8c'), PENCIL = ink('#3a3a40');

// ---------------------------------------------------------------- the chart, as close as she sees it
const ROWS = [['MON', '2 soups.'], ['TUE', 'Died, 3:58.'], ['WED', ''], ['THU', ''], ['FRI', '']], RH = 104, X0 = 372, rowY = (i) => 640 + i * 232;
// where the pencil is when this much of a line's been written
const nib = (text, upto) => X0 + L.wide(text, RH) * upto;
export function sheet(g, tue, rub, o = {}) {
  wash(g, C.WOOD); draw(g, T([[46, 196, 1], [1040, 184, 1], [1052, 2000, 1], [34, 2000, 1]], true), C.PAPER);
  draw(g, T([[330, 120, 1], [352, 62], [728, 62], [750, 120, 1], [750, 232, 1], [330, 232, 1]], true), ink('#c3cdd4')); draw(g, oval(540, 112, 24), C.WOOD);
  L.word(g, 'PATIENT', 100, 338, 68, { w: 9, c: C.THEIRS2, wob: 0.3 }); L.word(g, 'Dennis, 93', 440, 330, 80, { w: 8.5, c: PENCIL }); stroke(g, seg(80, 480, 1010, 474), 4, ink('#9cc3dd'));
  ROWS.forEach(([d, tx], i) => { const y = rowY(i); stroke(g, seg(80, y + 158, 1010, y + 154), 3.2, ink('#9cc3dd')); L.word(g, d, 100, y + 12, 84, { w: 11, c: C.THEIRS2, wob: 0.3 }); const u = i === 0 ? 1 : i === 1 ? tue : 0; if (!tx || !u) return; if (i === 1 && rub > 0) { const w = L.wide(tx, RH), cut = X0 - 10 + (w + 30) * clamp(rub); g.save(); g.beginPath(); g.rect(cut, y - 40, 1200, 260); g.clip(); L.word(g, tx, X0, y, RH, { w: 10, c: PENCIL, seed: 7 }); g.restore(); g.save(); g.beginPath(); g.rect(0, y - 40, cut, 260); g.clip(); L.word(g, tx, X0, y, RH, { w: 5, c: ink('#dedace'), seed: 7 }); g.restore(); } else L.word(g, tx, X0, y, RH, { w: 10, c: PENCIL, upto: u, seed: 2 + i * 5 }); });
}
// a pencil in her hand. x, y is the end that's touching the paper; rubber: that end's the rubber
function pencilHand(g, t, x, y, rubber) {
  redraw(alive(t, 1), () => at(g, x, y, 0, 1, () => {
    const a = -0.92; at(g, 0, 0, a, 1, () => { if (rubber) { draw(g, box(4, -17, 40, 34), C.PINK); draw(g, box(44, -18, 26, 36), ink('#c3cdd4')); draw(g, box(70, -17, 430, 34), C.YELLOW); stroke(g, seg(70, -5, 500, -5), F, ink('#b98a1c')); } else { draw(g, poly([[0, 0], [62, -17], [62, 17]]), ink('#eed9b0')); flat(g, poly([[0, 0], [20, -6], [20, 6]]), C.INK); draw(g, box(62, -17, 440, 34), C.YELLOW); stroke(g, seg(62, -5, 502, -5), F, ink('#b98a1c')); } });
    // the hand that's got it: heel on the paper to the right, finger and thumb on the pencil
    at(g, -44, -138, 0, 1, () => {
    limb(g, [[900, 1100], [660, 600], [500, 330]], [250, 220, 168], C.HER, { tip: 'none' });
    limb(g, [[420, 300], [330, 330], [262, 300], [240, 240]], [104, 96, 86, 74], C.HER); limb(g, [[440, 220], [330, 262], [236, 246], [196, 178]], [108, 100, 88, 74], C.HER);
    draw(g, T([[360, 380, 1], [330, 300], [360, 196], [430, 130], [520, 150], [600, 270], [640, 420, 1], [560, 560, 1]], true), C.HER, { line: null }); stroke(g, T([[330, 306], [352, 200], [428, 132], [520, 150], [600, 268]]));
    limb(g, [[440, 176], [356, 74], [250, 20], [166, -62]], [112, 102, 88, 72], C.HER); draw(g, T([[160, -96, 1], [196, -70], [190, -40], [154, -30, 1], [140, -66]], true), NAIL, { w: F });
    limb(g, [[470, 260], [352, 200], [246, 128], [168, 30]], [112, 100, 90, 76], C.HER); draw(g, T([[152, -6, 1], [192, 10], [194, 44], [160, 62, 1], [142, 26]], true), NAIL, { w: F }); stroke(g, T([[300, 132], [318, 156], [312, 186]]), F); stroke(g, T([[290, 30], [306, 52], [300, 78]]), F);
    });
  }));
}
S4.write = (g, t, q = { a: 0.12, b: 0.98 }) => { const u = ramp(t, q.a, q.b), tx = ROWS[1][1], jx = Math.sin(t * 38) * 9 * (u > 0 && u < 1 ? 1 : 0), jy = Math.cos(t * 31) * 22 * (u > 0 && u < 1 ? 1 : 0); sheet(g, u, 0); pencilHand(g, t, nib(tx, u) + jx + 10, rowY(1) + 62 + jy, false); };
S4.rub = (g, t, q = { a: 0.24, b: 1.0, blow: 1.3 }) => {
  const u = ramp(t, q.a, q.b), sc = u > 0 && u < 1 ? Math.sin(t * 46) * 34 : 0, off = smooth((t - q.b - 0.04) / 0.2), tx = ROWS[1][1]; sheet(g, 1, u);
  const gone = ramp(t, q.blow, q.blow + 0.3); for (let i = 0; i < 26; i++) { const born = q.a + (i / 26) * (q.b - q.a); if (t < born) continue; const x = X0 + rnd(i) * L.wide(tx, RH) * 0.96, y = rowY(1) + 104 + rnd(i * 3) * 34, k = out3(gone) * (500 + rnd(i * 7) * 700); if (gone < 1) at(g, x + k, y - k * 0.34 * rnd(i * 5), i + gone * 9, 1, () => flat(g, T([[-9, -4], [2, -6], [9, 1], [1, 6], [-7, 4]], true), ink('#d98d92'))); }
  if (t > q.blow) { const v = (t - q.blow) / 0.7; if (v < 1) { K.puff(g, 250 + 420 * out3(v), rowY(1) + 110 - v * 40, 96 * out3(v * 3) * (1 - in2((v - 0.5) / 0.5)), { seed: 3 }); K.puff(g, 190 + 620 * out3(v), rowY(1) + 70 - v * 70, 60 * out3(v * 3) * (1 - in2((v - 0.5) / 0.5)), { seed: 6 }); } }
  pencilHand(g, t, X0 + 40 + L.wide(tx, RH) * u + sc + off * 330, rowY(1) + 66 + off * 300, true);
};

// ---------------------------------------------------------------- what she's got behind her, and what they've got
S4.oursNear = (g, t) => {
  desert(g, 'day', 'ours', { key: 'near', z0: 20 }); const w = pose(t, [[0, { a: -0.5 }], [0.24, { a: 0.35 }, 0.14], [0.4, { a: -0.35 }, 0.14], [0.56, { a: 0.35 }, 0.14], [0.72, { a: -0.3 }, 0.14], [0.88, { a: 0.3 }, 0.14]]).a;
  redraw(alive(t, 11), () => at(g, 120, 720, -0.2, 1.06, () => X.private_(g, { asleep: 1, mouth: 'open', skin: C.THEM, scarf: ink('#4f8a8b'), hatC: ink('#c9a54e') }))); redraw(alive(t, 13), () => at(g, 1000, 700, 0.06, 0.96, () => X.private_(g, { hatDown: 1, skin: C.HER2, scarf: ink('#d9a441'), hatC: C.OURS2 })));
  redraw(alive(t, 12), () => { at(g, 486, 900, 0.03, 1.36, () => X.private_(g, { fat: 1.36, tash: 1, hair: ink('#6b4a35'), skin: ink('#edc0a4'), mouth: 'flat', hatC: C.OURS2, dx: 0.1 })); // and he's seen her looking
    const S = [800, 1290], P = [918 + w * 46, 900 - Math.abs(w) * 20], J = elbow(S, P, 300, 290, -1), a = -2.5 + w * 0.5; limb(g, [S, [lerp(S[0], J.E[0], 0.6), lerp(S[1], J.E[1], 0.6)], J.E, [lerp(J.E[0], J.W[0], 0.6), lerp(J.E[1], J.W[1], 0.6)], J.W], [190, 176, 156, 132, 112], C.OURS, { tip: 'flat' }); hand(g, 'grip', J.W[0], J.W[1], a, 1.34, { skin: ink('#edc0a4'), nail: null, flip: 1, over: (g) => { stroke(g, seg(86, 96, 86, -210), 24, C.INK); stroke(g, seg(86, 96, 86, -210), 13, ink('#c3cdd4')); draw(g, oval(86, -256, 38, 56), ink('#c3cdd4')); stroke(g, T([[72, -284], [66, -256], [72, -230]]), F); } }); });
};
S4.theirsNear = (g, t) => { desert(g, 'day', 'theirs', { key: 'near', z0: 12 }); for (const [x, y, s] of [[-40, 690, 0.84], [250, 690, 0.84], [540, 690, 0.84], [830, 690, 0.84], [1120, 690, 0.84], [105, 860, 1.14], [540, 860, 1.14], [975, 860, 1.14]]) redraw(alive(t, 14), () => at(g, x, y, 0, s, () => X.private_(g, { side: 'theirs', skin: [C.THEM, C.HER, C.HIM, C.HER2][Math.round(x * 0.013 + s) & 3], lid: 0.12 })), 0.8); };

// ---------------------------------------------------------------- an army takes one step back
S4.step = (g, t, q = { go: 1.05 }) => {
  const u = clamp((t - q.go) / 0.16), hop = Math.sin(u * Math.PI) * 26, z = lerp(6.6, 8.6, smooth(u)), sh = [Math.sin(Math.floor(t * 30) * 2.7) * 3.4, Math.cos(Math.floor(t * 30) * 3.9) * 2];
  wash(g, Wd.LIGHT.day.sky); still(g, 'step-salt', (q) => Wd.salt(q, CAM, 'day', { size: 1.6, seed: 5 }));
  const draw_ = (q) => Wd.army(q, CAM, Wd.theirs, { x0: -6, x1: 6, z0: z, z1: z + 16, dx: 0.78, dz: 1.15, seed: 9, scared: 1 }); g.save(); g.translate(0, -hop); if (u <= 0) still(g, 'step-a', draw_); else if (u >= 1) still(g, 'step-b', draw_); else draw_(g); g.restore();
  if (u > 0.3 && t < q.go + 0.6) { const v = (t - q.go - 0.05) / 0.55; for (let i = 0; i < 12; i++) { const x = 30 + i * 92, [, y] = Wd.on(CAM, 0, 8.6); K.puff(g, x, y - 4 - v * 20, (20 + rnd(i) * 14) * out3(v * 2.4) * (1 - in2((v - 0.4) / 0.6)), { seed: i, c: C.SALT, w: 3.4 }); } }
  at(g, 0, 0, 0, 1, () => theirNurse(g, t, { x: 800, y: 1010, s: 0.56, up: 0.5, face: { dx: t > q.go + 0.34 ? 1 : 0, lid: 0.15, dy: 0 } }));
  redraw(alive(t, 2), () => at(g, 500 + sh[0], 1000 + sh[1], 0, 0.72, () => M.magnus(g, { lid: 0.1, red: 0.75, strain: 0.8, beard: 0.7, vein: 1, nostril: Math.abs(Math.sin(t * 9)), mouth: 0.4, dx: t > q.go + 0.4 && t < q.go + 0.9 ? 22 : 0, sweat: [[-190, lerp(-260, 60, ramp(t, 0, 2.2)), 1.7], [150, lerp(-200, 260, ramp(t, 0.5, 2.4)), 1.4], [60, -250, 1.2]] })), 0.9); day(g, 'THU');
};
// his eye, on Friday
S4.eyeWet = (g, t) => bigEye(g, t, { lid: 0.1 + 0.06 * Math.abs(Math.sin(Math.floor(t * 15) * 1.9)), red: 1, wet: clamp(0.5 + t * 0.5), strain: 1, beard: 1, vein: 1, pupil: lerp(14, 10, ramp(t, 0, 1)) });
S4.blink = (g, t, q = { shut: 0.62 }) => { const u = ramp(t, q.shut, q.shut + 0.2), v = t > q.shut + 0.66 ? ramp(t, q.shut + 0.66, q.shut + 0.9) : 0; bigEye(g, t, { lid: lerp(0.14 + 0.07 * Math.abs(Math.sin(Math.floor(t * 30) * 2.1)) * (1 - u), 1, inOut(u)) * (1 - 0.0 * v), red: 1, wet: 1, strain: 1, beard: 1, vein: 1, pupil: 10 }); if (u > 0.9) { const d = ramp(t, q.shut + 0.18, q.shut + 1.2); M.drop(g, 560 + 14 * d, 1130 + 640 * in2(d), 3.4); } };

// ---------------------------------------------------------------- hats
// n hats going up and coming down. Each its own way
function hats(g, t, n, o = {}) { for (let i = 0; i < n; i++) { const t0 = rnd(i * 1.7) * 0.5, u = (t - t0) / (1.5 + rnd(i * 3.1) * 0.7); if (u < 0) continue; const v = (u % 1.0), x = rnd(i * 5.3) * 1180 - 50 + (rnd(i * 2.9) - 0.5) * 220 * v, top = 250 + rnd(i * 7.7) * 760, y = 1330 - top * 4 * v * (1 - v) * 1.18, k = 0.34 + rnd(i * 4.1) * 0.4; if (o.where && !o.where(x, y)) continue; at(g, x, y, (i % 2 ? 1 : -1) * v * 7 + i, k, () => { const c = [C.OURS2, ink('#c9a54e'), C.OURS, C.DARK][i % 4]; if (i % 3) { draw(g, T([[-70, 30, 1], [-72, -30], [-38, -72], [0, -82], [38, -72], [72, -30], [70, 30, 1]], true), c, { w: 4 }); draw(g, box(-76, 12, 152, 30), c, { w: 4 }); } else { draw(g, T([[-56, 10, 1], [-50, -50], [0, -66], [50, -50], [56, 10, 1]], true), c, { w: 4 }); draw(g, T([[-112, 14, 1], [0, -8], [112, 14, 1], [0, 34]], true), c, { w: 4 }); } }); } }
// our army with its arms up
const cheer = (g, t) => { for (let r = 1; r >= 0; r--) for (let i = 0; i < 9; i++) { const x = 20 + i * 132 + r * 66 + (rnd(i + r * 9) - 0.5) * 30, j = Math.abs(Math.sin(t * 9 + i * 1.7 + r)) * 34, k = r ? 1.15 : 1.6, y = (r ? 1330 : 1440) - j, c = C.OURS, sk = [C.THEM, C.HER, C.HIM, C.HER2, C.MAG][(i * 3 + r) % 5]; at(g, x, y, (rnd(i * 3 + r) - 0.5) * 0.16, k, () => { for (const q of [-1, 1]) { limb(g, [[q * 20, -128], [q * 34, -168], [q * (30 + 8 * Math.sin(t * 9 + i)), -206]], [17, 15, 12], c, { w: 3.4 }); draw(g, oval(q * (30 + 8 * Math.sin(t * 9 + i)), -212, 7), sk, { w: 3.2 }); } Wd.ours(g, { seed: rnd(i * 2.2 + r * 5), eyes: 1, near: 0, w: 3.4 }); }); } };
// ---------------------------------------------------------------- the roar. She's got him by the cardigan
export const UP = { back: 0.28, um: 0.72, lift: 1.5, gone: 2.0 };
S4.up = (g, t, q = UP) => {
  const u = 1 - inOut((t - 0.02) / q.back), lift = in2((t - q.lift) / (q.gone - q.lift)) * -2050 - 900 * ramp(t, q.gone, q.gone + 0.3), hs = 1 + 0.5 * u, f = pose(t, [[0, { dx: -0.6, dy: 0.8, lid: 0, brow: 1, turn: -0.4, m: 0 }], [q.um, { dx: 0, dy: 0, lid: 0.16, brow: 0.7, turn: 0, m: 0 }, 0.16], [q.lift + 0.2, { dx: -0.7, dy: -0.7, lid: 0, brow: 1, turn: -0.4, m: 1 }, 0.12], [q.gone + 0.2, { dx: -0.4, dy: -1, lid: 0, brow: 1, turn: -0.3, m: 1 }, 0.12], [q.gone + 0.5, { dx: 0, dy: 0, lid: 0.4, brow: 0.2, turn: 0, m: 0 }, 0.14]]), fin = smooth((t - q.um + 0.1) / 0.16);
  wash(g, Wd.LIGHT.day.sky); still(g, 'up-salt', (g) => Wd.salt(g, CAM, 'day', { size: 1.6 })); hats(g, t, 26, { where: (x, y) => y < 1250 }); cheer(g, t);
  her(g, t, { face: { ...f, mouth: f.m > 0.5 ? 'blow' : 'flat' }, L: { S: [-190, 334], E: [-262, 630], W: [-190, 880] }, R: { S: [186, 340], E: [lerp(286, 300, fin), lerp(628, 470, fin)], W: [lerp(150, 236, fin), lerp(800, 190, fin)], hand: fin > 0.4 ? { kind: 'point', a: -1.6, flip: 1 } : { kind: 'flat', a: 2.78, flip: 1 } } });
  if (t > q.um && t < q.gone + 0.42) L.balloon(g, ['UM.'], 470, 420, 84, [742, 540]);
  g.save(); g.translate(0, lift); const put = (fn) => at(g, HIM.x - 8 * u, HIM.y + 190 * u, 0, HIM.s * hs, () => fn(g)); at(g, HIM.x, HIM.y, 0, HIM.s, () => { K.chair(g); if (t > q.lift) { for (const s of [-1, 1]) { draw(g, T([[s * 20, 860, 1], [s * 26, 1120, 1], [s * 120, 1120, 1], [s * 130, 860, 1]], true), C.DARK); draw(g, T([[s * 14, 1110, 1], [s * 20, 1160], [s * 74, 1184], [s * 136, 1160, 1], [s * 124, 1106, 1]], true), C.WOOD2); } draw(g, box(-262, 780, 524, 40), C.WOOD); for (const s of [-1, 1]) draw(g, box(s * 230 - 18, 820, 36, 420), C.WOOD); } });
  put((g) => K.body(g, { tuck: 1, nochair: 1 })); if (t < q.lift) { limb(g, [[700, 930], [742, 1120], [690, 1276 + 40 * u]], [62, 58, 48], C.HER, { tip: 'none' }); } if (t < q.lift + 0.1) { at(g, 0, in2((t - q.lift + 0.1) / 0.2) * 600, 0, 1, () => { K.table(g); K.bowl(g, 300, 1584, 1.1, { skin: 1 }); }); } put((g) => { K.hair(g, t, { lean: 0.4 }); face(g); }); g.restore();
  // four hands from underneath
  if (t > q.lift - 0.3) { const r = pose(t, [[q.lift - 0.3, { y: 900 }], [q.lift, { y: 0 }, 0.26]]).y; if (t < q.gone) for (const [x, k] of [[250, 1], [830, -1]]) { limb(g, [[x - k * 70, 2000 + r + lift], [x - k * 40, 1840 + r + lift], [x, 1700 + r + lift]], [130, 118, 100], C.OURS, { tip: 'flat' }); hand(g, 'grip', x, 1700 + r + lift, -1.57, 1.3, { skin: k > 0 ? C.HIM : C.HER2, nail: null, flip: k < 0 ? 1 : 0 }); } }
};

// ---------------------------------------------------------------- by Christmas
const DUSK = ink('#2b2f63'), TREE = ink('#2f6b4f'), TREE2 = ink('#245640'), BULB = [ink('#e0543c'), C.YELLOW, ink('#5fb4e5'), ink('#f2f0e6'), ink('#d77bb0')];
function xmas(g, lit, t) { draw(g, box(486, 1250, 108, 200), C.WOOD2); for (let i = 5; i >= 0; i--) { const y = 330 + i * 168, w = 150 + i * 92, n = 5 + i, P = [[540 - w * 0.34, y - 90, 1]], top = y - 130; P[0] = [540, top - 40, 1]; for (let k = 0; k <= n; k++) { const u = k / n; P.push([540 + w - 2 * w * u, y + 92 + Math.sin(u * Math.PI) * 34, 1]); if (k < n) P.push([540 + w - 2 * w * (u + 0.5 / n), y + 60 + Math.sin(u * Math.PI) * 34]); } draw(g, T(P, true), i % 2 ? TREE2 : TREE); }
  for (let i = 0; i < 62; i++) { const r = Math.floor(rnd(i * 1.9) * 6), y = 300 + r * 168 + rnd(i * 3.3) * 110, w = (60 + r * 92 + (y - 300 - r * 168) * 0.7) * (rnd(i * 7.1) * 2 - 1), on = lit && (Math.floor(t * 3 + i * 0.7) % 4 !== 0); draw(g, oval(540 + w, y, 15), lit ? (on ? BULB[i % 5] : ink('#8d7f5a')) : ink('#56706a'), { w: 3.4 }); if (on) for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.78; stroke(g, seg(540 + w + Math.cos(a) * 22, y + Math.sin(a) * 22, 540 + w + Math.cos(a) * 31, y + Math.sin(a) * 31), 3.2, BULB[i % 5]); } }
  const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 27 : 62; st.push([540 + Math.cos(a) * r, 150 + Math.sin(a) * r]); } draw(g, poly(st), lit ? C.YELLOW : ink('#8d7f5a')); }
export const TREEQ = { up: 0.25, top: 1.15, hit: 1.4 };
S4.tree = (g, t, q = TREEQ) => {
  const lit = t > q.hit; wash(g, DUSK); for (let i = 0; i < 7; i++) { const x = -60 + i * 190 + rnd(i) * 30, h = 330 + rnd(i * 3) * 240; draw(g, box(x, 1280 - h, 170, h + 20), ink(['#4a4377', '#3c3a6c', '#574a80'][i % 3])); draw(g, poly([[x - 12, 1280 - h], [x + 85, 1280 - h - 86], [x + 182, 1280 - h]]), C.WHITE); for (let k = 0; k < 6; k++) draw(g, box(x + 26 + (k % 2) * 76, 1320 - h + Math.floor(k / 2) * 88, 38, 50), rnd(i * 7 + k) > 0.4 ? C.YELLOW : ink('#2b2f63'), { w: 3.2 }); }
  flat(g, box(-20, 1280, 1120, 700), C.WHITE); stroke(g, seg(-20, 1280, 1100, 1280)); xmas(g, lit, t);
  at(g, HIM.x, HIM.y, 0, HIM.s, () => { K.chair(g); K.body(g, { tuck: 1, nochair: 1 }); });
  // his right arm. It goes up as if somebody were pushing it
  const A = pose(t, [[0, { x: 150, y: 1560 }], [q.up, { x: 150, y: 1560 }, 0.1], [q.top, { x: 168, y: 1010 }, q.top - q.up], [q.hit, { x: 196, y: 1348 }, 0.12], [q.hit + 0.12, { x: 196, y: 1338 }, 0.1]]), wob = t > q.up && t < q.top ? Math.sin(t * 23) * 7 : 0;
  draw(g, T([[96, 1500, 1], [110, 1424, 1], [290, 1424, 1], [304, 1500, 1], [312, 1960, 1], [88, 1960, 1]], true), ink('#c9a54e')); draw(g, oval(200, 1424, 96, 26), ink('#e0c27a')); const pr = lit ? 14 : 0; draw(g, T([[140, 1420, 1], [142, 1380 + pr], [200, 1362 + pr], [258, 1380 + pr], [260, 1420, 1], [200, 1438]], true), C.RED);
  const S = [352, 1400], P = [A.x + wob, A.y], J = elbow(S, P, 260, 250, 1); limb(g, [S, [lerp(S[0], J.E[0], 0.55), lerp(S[1], J.E[1], 0.55)], J.E, [lerp(J.E[0], J.W[0], 0.55), lerp(J.E[1], J.W[1], 0.55)], J.W], [112, 106, 98, 88, 78], ink('#94405a'), { tip: 'flat' }); hand(g, 'flat', J.W[0], J.W[1], t < q.hit - 0.1 ? Math.atan2(J.W[1] - J.E[1], J.W[0] - J.E[0]) : lerp(-2.0, 0.5, ramp(t, q.hit - 0.1, q.hit)), 0.9, { skin: C.HIM, nail: null, flip: t > q.hit - 0.04 ? 0 : 1 });
  inHim(g, () => { face(g); }); at(g, HIM.x, HIM.y, 0, HIM.s, () => { draw(g, T([[-150, -150, 1], [-128, -226], [-20, -262], [108, -236], [150, -158, 1], [10, -198]], true), C.RED); draw(g, T([[-166, -138, 1], [-160, -176, 1], [0, -216], [156, -182, 1], [164, -146, 1], [0, -180]], true), C.WHITE); draw(g, T([[92, -236, 1], [170, -236], [214, -172], [222, -120, 1], [196, -128, 1], [160, -186], [112, -206, 1]], true), C.RED); draw(g, oval(210, -104, 24), C.WHITE); });
  for (let i = 0; i < 9; i++) { const x = 20 + i * 134, y = 1790 - (lit ? Math.abs(Math.sin(t * 9 + i * 1.3)) * 46 : 0) + (i % 2) * 40, c = [C.OURS, ink('#7a4b3a'), ink('#33415f'), ink('#94405a')][i % 4]; if (lit) for (const s of [-1, 1]) limb(g, [[x + s * 46, y + 110], [x + s * 70, y + 10], [x + s * 62, y - 76]], [40, 36, 30], c); draw(g, T([[x - 90, y + 230, 1], [x - 84, y + 120], [x - 40, y + 74], [x + 40, y + 74], [x + 84, y + 120], [x + 90, y + 230, 1]], true), c); draw(g, oval(x, y + 20, 48, 56), [C.DARK, C.GREY, C.WOOD2, ink('#c9a54e')][i % 4]); draw(g, T([[x - 54, y + 8, 1], [x - 46, y - 48], [x, y - 66], [x + 46, y - 48], [x + 54, y + 8, 1]], true), [ink('#d9a441'), C.PLUM, ink('#4f8a8b'), C.OURS2][i % 4]); }
  X.flakes(g, t, 120, { wind: 0.3, where: (x, y) => !(x > 330 && x < 750 && y > 600 && y < 1290) });
};

// ---------------------------------------------------------------- and from behind
// the back of his head, his chair, the crowd's side of the tree, and her, on her break
function backOfHim(g) { // his face space, seen from behind: a skull that runs down into a neck, and not much hair
  for (const s of [-1, 1]) { draw(g, T([[s * 140, -60, 1], [s * 178, -62], [s * 210, -48], [s * 218, 4], [s * 210, 66], [s * 201, 124], [s * 194, 160], [s * 174, 168], [s * 140, 140, 1]], true), C.HIM); stroke(g, T([[s * 196, -30], [s * 204, 20], [s * 194, 84], [s * 184, 126]]), F); }
  const SK = T([[-118, 470, 1], [-106, 390], [-104, 318], [-122, 256], [-148, 186], [-162, 110], [-166, 30], [-162, -60], [-150, -152], [-118, -210], [-62, -242], [6, -250], [70, -240], [124, -206], [152, -146], [162, -60], [166, 30], [162, 110], [148, 186], [122, 256], [104, 318], [106, 390], [118, 470, 1]]); flat(g, SK, C.HIM); stroke(g, SK);
  for (const [y, w, b] of [[262, 84, 15], [300, 78, 14], [338, 74, 12]]) stroke(g, T([[-w, y - 5], [-w * 0.4, y + b * 0.7], [0, y + b], [w * 0.4, y + b * 0.7], [w, y - 5]]), F); for (const s of [-1, 1]) stroke(g, T([[s * 46, 372], [s * 40, 430]]), F);
  draw(g, T([[-165, 20, 1], [-166, 90], [-152, 162], [-138, 186, 1], [-120, 168], [-104, 194, 1], [-84, 176], [-60, 204, 1], [-36, 184], [-12, 210, 1], [14, 186], [40, 206, 1], [62, 180], [88, 198, 1], [104, 172], [126, 190, 1], [152, 160], [166, 90], [165, 20, 1]], true), C.WHITE); for (let i = -6; i <= 6; i++) stroke(g, T([[i * 24, 92], [i * 23, 128], [i * 21, 166 - Math.abs(i) * 2]]), 2.8);
  draw(g, T([[-182, 40, 1], [-184, -90], [-140, -214], [-10, -268], [128, -222], [180, -92], [182, 40, 1], [0, 66]], true), C.RED); stroke(g, T([[-60, -250], [-84, -140], [-82, 20]]), F); stroke(g, T([[70, -244], [96, -130], [92, 24]]), F); draw(g, T([[-196, 92, 1], [-194, 30, 1], [0, 52], [194, 30, 1], [196, 92, 1], [0, 116]], true), C.WHITE); for (let i = -5; i <= 5; i++) stroke(g, T([[i * 34 - 8, 82 - Math.abs(i) * 3], [i * 34, 90 - Math.abs(i) * 3], [i * 34 + 8, 82 - Math.abs(i) * 3]]), F, ink('#b9c2c8'));
  draw(g, T([[-120, -232, 1], [-206, -210], [-246, -126], [-250, -36, 1], [-222, -42, 1], [-196, -126], [-150, -172, 1]], true), C.RED); draw(g, oval(-236, -20, 25), C.WHITE);
}
export const BROOM = { say: 0.5 };
S4.broom = (g, t, q = BROOM) => {
  wash(g, DUSK); X.flakes(g, t + 2, 60, { wind: -0.3, where: (x, y) => y < 900 }); for (let i = 0; i < 7; i++) { const x = -60 + i * 190, h = 240 + rnd(i * 5) * 190; draw(g, box(x, 900 - h, 170, h + 20), ink(['#4a4377', '#3c3a6c', '#574a80'][i % 3])); draw(g, poly([[x - 12, 900 - h], [x + 85, 900 - h - 70], [x + 182, 900 - h]]), C.WHITE); for (let k = 0; k < 4; k++) draw(g, box(x + 26 + (k % 2) * 76, 940 - h + Math.floor(k / 2) * 80, 36, 46), rnd(i * 7 + k) > 0.4 ? C.YELLOW : ink('#2b2f63'), { w: 3.2 }); }
  // all the people who've come to see him, looking this way
  flat(g, box(-20, 890, 1120, 300), C.WHITE); for (let r = 0; r < 3; r++) for (let i = 0; i < 15 - r * 2; i++) { const k = 0.3 + r * 0.09, x = -10 + i * (80 + r * 14) + (r % 2) * 34, y = 962 + r * 62 - Math.abs(Math.sin(t * 8 + i * 1.3 + r)) * 16; at(g, x, y, 0, k, () => X.private_(g, { skin: [C.THEM, C.HER, C.HIM, C.HER2, C.MAG][(i * 2 + r) % 5], scarf: [ink('#4f8a8b'), ink('#d9a441'), C.WHITE][i % 3], hatC: [C.OURS2, ink('#c9a54e'), ink('#4f8a8b')][(i + r) % 3], mouth: 'grin' })); }
  at(g, 548, 1092 - Math.abs(Math.sin(t * 5)) * 8, 0, 0.5, () => X.regular(g));
  // the stage, and a curtain hung across behind him
  draw(g, box(-20, 1150, 1120, 800), C.WOOD); for (let i = 0; i < 6; i++) stroke(g, seg(-20, 1230 + i * 120, 1100, 1230 + i * 120), F, C.WOOD2);
  const up = 1180 + Math.sin(t * 2.6) * 8; at(g, 330, 850, 0, 0.94, () => { backOfHim(g); draw(g, T([[-110, 392, 1], [-220, 424], [-322, 508], [-384, 690], [-404, 1000, 1], [404, 1000, 1], [384, 690], [322, 508], [220, 424], [110, 390, 1], [0, 420]], true), WOOL2); K.crochetBack(g); });
  // the chair's on our side of him
  at(g, 330, 850, 0, 0.94, () => { for (const x of [-196, -118, -40, 40, 118, 196]) draw(g, box(x - 11, 420, 22, 460), C.WOOD); draw(g, T([[-250, 380, 1], [-120, 366], [0, 362], [120, 366], [250, 380, 1], [254, 448, 1], [0, 430], [-254, 448, 1]], true), C.WOOD); for (const s of [-1, 1]) { draw(g, box(s * 240 - 16, 356, 32, 900), C.WOOD); draw(g, oval(s * 240, 350, 20), C.WOOD); } draw(g, box(-262, 860, 524, 40), C.WOOD); });
  // his sleeve, going up, and what's up it
  const wv = Math.sin(t * 2.6) * 10; limb(g, [[560, 1290], [650, 1160], [672, 1010 + wv], [650, 860 + wv]], [116, 112, 104, 92], ink('#94405a'), { tip: 'flat' }); hand(g, 'palm', 650, 850 + wv, -1.68, 0.92, { skin: C.HIM, nail: null, flip: 1 });
  // her: on a crate, with a sandwich
  const ch = (Math.floor(t * 5.5) % 2) * 0.5; draw(g, box(770, 1500, 330, 420), C.WOOD2); stroke(g, seg(770, 1590, 1100, 1590), F); stroke(g, seg(770, 1690, 1100, 1690), F);
  her(g, t, { x: 892, y: 812, s: 0.84, parka: 1, noscope: 1, face: { lid: 0.52, dx: -0.7, dy: 0.1, turn: -0.5, puff: 0.2 + ch * 0.35, mouth: 'flat' }, L: { S: [-190, 340], E: [-250, 620], W: [-170, 760], long: 1 }, R: { S: [190, 340], E: [270, 560], W: [132, 330], long: 1, hand: { kind: 'pinch', a: -2.5, flip: 1, s: 0.96, over: (q) => { at(q, 150, -20, 0.5, 1, () => { draw(g, T([[-70, 30, 1], [0, -74, 1], [78, 30, 1], [60, 44], [-54, 44]], true), ink('#e9c893')); stroke(g, T([[-62, 30], [0, 22], [72, 30]]), 9, ink('#7fa04a')); stroke(g, T([[-62, 38], [0, 32], [72, 38]]), 6, ink('#d8607a')); }); } } } });
  // the broom: up his sleeve at one end, and the other end's only a broom
  const B0 = [668, 1090 + wv], B1 = [742, 1620 + wv * 0.5], dir = Math.atan2(B1[1] - B0[1], B1[0] - B0[0]); stroke(g, seg(...B0, ...B1), 34, C.INK); stroke(g, seg(...B0, ...B1), 23, ink('#e2c49a')); draw(g, T([[606, 1160 + wv, 1], [640, 1128 + wv], [700, 1108 + wv], [738, 1120 + wv, 1], [736, 1158 + wv], [672, 1186 + wv], [618, 1188 + wv]], true), ink('#94405a')); stroke(g, T([[622, 1172 + wv], [676, 1166 + wv], [726, 1142 + wv]]), F);
  at(g, B1[0], B1[1], dir - Math.PI / 2, 1, () => { draw(g, box(-38, -14, 76, 46), C.RED); draw(g, T([[-52, 32, 1], [52, 32, 1], [112, 250, 1], [-112, 250, 1]], true), C.YELLOW); for (let i = 0; i < 8; i++) stroke(g, seg(-40 + i * 11.4, 44, -88 + i * 25, 238), F, ink('#b98a1c')); stroke(g, T([[-62, 74], [0, 82], [62, 74]]), 9, C.RED); });
  { const P = [lerp(B0[0], B1[0], 0.62), lerp(B0[1], B1[1], 0.62)]; limb(g, [[682 + 30, 1340], [726, 1396], [P[0] + 62, P[1] + 8]], [70, 66, 58], ink('#e3a52f'), { tip: 'flat' }); hand(g, 'grip', P[0] + 76, P[1] + 8, Math.PI + 0.1, 0.84, { skin: C.HER, nail: NAIL, flip: 1, over: (q) => { stroke(q, seg(84, -74, 84, 74), 34, C.INK); stroke(q, seg(84, -80, 84, 80), 23, ink('#e2c49a')); } }); }
  // her hand's round the handle, in front of it
  if (t > q.say) L.balloon(g, ['SORRY, DENNIS.'], 500, 372, 72, [800, 660]);
};
const WOOL2 = ink('#43283a');

// ---------------------------------------------------------------- the eleventh annual war
const older = { older: 1 };
// sitting down at last: a camping chair, and something hot
const campChair = (g) => { for (const x of [-250, 236]) { stroke(g, seg(x, 250, x + 10, 1500), 26, C.INK); stroke(g, seg(x, 250, x + 10, 1500), 15, ink('#c3cdd4')); } draw(g, T([[-262, 262, 1], [0, 300], [248, 262, 1], [256, 820, 1], [-268, 820, 1]], true), ink('#4c8583')); for (const s of [-1, 1]) draw(g, T([[s * 236, 560, 1], [s * 330, 590, 1], [s * 334, 640, 1], [s * 236, 622, 1]], true), C.DARK); };
const mug = (g, x, y, s) => at(g, x, y, 0, s, () => { stroke(g, T([[44, -34], [84, -26], [80, 26], [42, 34]]), 21, C.INK); stroke(g, T([[44, -34], [84, -26], [80, 26], [42, 34]]), 11, ink('#94405a')); draw(g, T([[-50, -60, 1], [-46, 60, 1], [46, 60, 1], [50, -60, 1]], true), ink('#94405a')); draw(g, oval(0, -60, 50, 13), ink('#5a3a22')); });
const SIT = (o) => ({ x: 884, y: 742, s: 0.8, parka: 1, noscope: 1, behind: campChair, face: { ...older, ...o }, L: { S: [-190, 340], E: [-236, 620], W: [-64, 690], long: 1, hand: { kind: 'grip', a: -0.2, flip: 0, s: 0.96 } }, R: { S: [190, 340], E: [262, 620], W: [104, 700], long: 1, hand: { kind: 'grip', a: 3.3, flip: 1, s: 0.96 } }, mid: (g) => mug(g, 24, 640, 1.2) });
export const ANNUAL = { card: 0.3 };
const anyone = (g, tape) => { draw(g, T([[-196, -84, 1], [196, -88, 1], [192, 92, 1], [-192, 96, 1]], true), C.PAPER); if (tape) for (const q of [-1, 1]) draw(g, T([[q * 176 - 34, -104, 1], [q * 176 + 34, -96, 1], [q * 176 + 32, -66, 1], [q * 176 - 36, -74, 1]], true), ink('#efe3c2'), { w: F }); L.word(g, 'Anyone?', 0, -40, 74, { w: 9, c: PENCIL, align: 'c', seed: 3 }); };
export function chairBack(g, x, y, s) { at(g, x, y, 0, s, () => { for (const u of [-210, 210]) { draw(g, box(u - 24, -40, 48, 900), C.WOOD); draw(g, oval(u, -52, 30), C.WOOD); } for (const u of [-120, -40, 40, 120]) draw(g, box(u - 13, 90, 26, 600), C.WOOD); draw(g, T([[-236, 0, 1], [-110, -18], [0, -24], [110, -18], [236, 0, 1], [240, 104, 1], [0, 78], [-240, 104, 1]], true), C.WOOD); stroke(g, T([[-214, 26], [0, 4], [214, 26]]), F, C.WOOD2); }); }
const banner = (g, t) => { for (const x of [52, 1012]) { draw(g, box(x - 11, 246, 22, 1150), C.WOOD2); draw(g, oval(x, 238, 19), C.YELLOW); } const wv = (x) => Math.sin(x * 0.008 + t * 3) * 9, P = []; for (let i = 0; i <= 10; i++) P.push([62 + i * 94, 262 + wv(i * 94), i === 0 || i === 10 ? 1 : 0]); for (let i = 10; i >= 0; i--) P.push([62 + i * 94, 404 + wv(i * 94 + 60), i === 0 || i === 10 ? 1 : 0]); draw(g, T(P, true), ink('#94405a')); L.word(g, '11TH ANNUAL WAR', 506, 296 + wv(480), 78, { w: 10.5, c: C.PAPER, align: 'c', sx: 0.92 }); };
S4.annual = (g, t, q = { sip: 1.9, sit: 5.2 }) => {
  const cam = CAM, sat = t > q.sit, drop = pose(t, [[0, { y: -2300 }], [q.sit, { y: 26 }, 0.3], [q.sit + 0.1, { y: -10 }, 0.08], [q.sit + 0.2, { y: 0 }, 0.08]]).y, rock = sat ? Math.sin((t - q.sit) * 17) * 0.03 * Math.exp(-(t - q.sit) * 5) : 0, shake = sat ? Math.sin((t - q.sit) * 60) * 9 * Math.exp(-(t - q.sit) * 9) : 0;
  wash(g, Wd.LIGHT.dawn.sky); g.save(); g.translate(0, shake); draw(g, oval(210, 1240, 120), ink('#f6e3a1')); still(g, 'dawn', (q) => Wd.salt(q, cam, 'dawn', { size: 1.6 })); banner(g, t);
  const f = pose(t, [[0, { lid: 0.46, dx: 0, dy: 0.1, brow: 0 }], [q.sip, { lid: 0.5, dx: -0.5, dy: 0.5, brow: 0 }, 0.2], [q.sip + 0.9, { lid: 0.46, dx: 0, dy: 0.1, brow: 0 }, 0.2], [q.sit - 0.12, { lid: 0.1, dx: -0.7, dy: -0.9, brow: 0.9 }, 0.12], [q.sit + 0.16, { lid: 0.2, dx: -0.8, dy: -0.1, brow: 0.7 }, 0.14]]);
  her(g, t, SIT(f)); at(g, HIM.x, HIM.y, 0, HIM.s, () => { K.chair(g); K.body(g, { tuck: 1, nochair: 1 }); K.hair(g, t); face(g); }); K.table(g); K.bowl(g, 300, 1584, 1.1, { soup: false });
  // somebody very large sits down between him and us
  if (drop > -2200) at(g, 452, 900 + drop, rock, 0.8, () => redraw(2.1, () => M.fromBehind(g), 0.8));
  const fall = sat ? t - q.sit - 0.06 : -1, cardOff = fall > 0; chairBack(g, 560 + rock * 300, 1420, 1.16); if (!sat) X.snow(g, [[330, 1396], [440, 1388], [560, 1392], [690, 1388], [790, 1396]], 46, { n: 8, seed: 3, hang: 8 }); if (!cardOff) at(g, 560 + rock * 300, 1452, -0.03, 1.1, () => anyone(g, 1));
  if (cardOff) { const u = fall / 0.62; if (u < 1) at(g, 560 + 130 * Math.sin(u * 5) * u, 1452 + 900 * in2(u), -0.03 + Math.sin(u * 8) * 0.34, 1.1, () => anyone(g, 0)); for (let i = 0; i < 9; i++) { const v = fall / (0.5 + rnd(i) * 0.4); if (v < 1) K.puff(g, 330 + i * 58 + (rnd(i * 3) - 0.5) * 200 * v, 1390 - 150 * v + 260 * v * v, 26 * (1 - v) + 6, { seed: i, c: C.WHITE, w: 3 }); } }
  { const u = (t * 0.55) % 1; if (u < 0.7 && !sat) K.puff(g, 940 + u * 66, 856 - u * 24, 32 * out3(u * 2.2) * (1 - in2((u - 0.48) / 0.22)), { seed: 5 }); } g.restore();
};
// Magnus again. He's much better now
const DEADM = { dead: 1, grey: 1, lid: 0.24, beard: 0, strain: 0.18, pupil: 16 };
export const puffsBy = (g, t, t0, x, y, k) => fake(g, t, t0, x, y, k);
S4.again = (g, t, q = { p1: 1.1, p2: 1.95 }) => {
  wash(g, Wd.LIGHT.dawn.sky); still(g, 'dawn2', (q) => Wd.salt(q, CAM, 'dawn', { size: 1.6, seed: 5 })); at(g, MAG.x, MAG.y, 0, MAG.s, () => redraw(2.1, () => M.magnus(g, DEADM), 0.8)); fake(g, t, q.p1, 842, 1230, 1.5); fake(g, t, q.p2, 842, 1230, 1.5);
};
// she leans, to see round him
export const PEEK = { lean: 0.15, done: 0.62 };
const crouching = (g, t, x, o = {}) => at(g, x, 1010 + (o.y ?? 0), 0.05, 0.98, () => redraw(alive(t, 7), () => { K.scrubs(g, C.THEIRN, C.THEIRN2, C.THEM); N.theirs(g, { older: 1, lid: 0, ...o.face }); }));
S4.peek = (g, t, q = PEEK) => {
  const u = inOut((t - q.lean) / (q.done - q.lean)); wash(g, Wd.LIGHT.dawn.sky); still(g, 'dawn2', (q) => Wd.salt(q, CAM, 'dawn', { size: 1.6, seed: 5 })); crouching(g, t, lerp(700, 800, u), { face: { puff: 1, lid: lerp(0.2, 0, u), dx: lerp(-0.6, 0, u) } });
  at(g, lerp(MAG.x, 196, u), MAG.y, lerp(0, -0.02, u), MAG.s, () => redraw(2.1, () => M.magnus(g, DEADM), 0.8));
};
S4.mine = (g, t, q = { say: 0.15 }) => { wash(g, Wd.LIGHT.dawn.sky); still(g, 'dawn', (q) => Wd.salt(q, CAM, 'dawn', { size: 1.6 })); her(g, t, SIT({ lid: 0.5, mouth: 'flat', dx: 0 })); at(g, HIM.x, HIM.y, 0, HIM.s, () => { K.chair(g); K.body(g, { tuck: 1, nochair: 1 }); K.hair(g, t); face(g); }); K.table(g); K.bowl(g, 300, 1584, 1.1, { soup: false }); if (t > q.say) L.balloon(g, ['NOT MY PATIENT.'], 470, 430, 76, [812, 700]); };
S4.last = (g, t, q = { puff: 0.3 }) => {
  const b = t > q.puff; wash(g, Wd.LIGHT.dawn.sky); still(g, 'dawn2', (q) => Wd.salt(q, CAM, 'dawn', { size: 1.6, seed: 5 })); crouching(g, t, 800, { y: b ? 10 : 0, face: b ? { puff: 0, mouth: 'blow', lid: 0.45, dx: 0 } : { puff: 1, lid: 0, dx: 0 } }); at(g, 196, MAG.y, -0.02, MAG.s, () => redraw(2.1, () => M.magnus(g, DEADM), 0.8)); if (b) fake(g, t, q.puff, 742, 1150, 1.7);
};

// ---------------------------------------------------------------- from a very long way off: two armies, and two people at a kitchen table
S4.far = (g, t) => { const cam = { hy: 940, f: 1500, h: 3.1 }; wash(g, C.SKY); still(g, 'far', (q) => { wash(q, C.SKY); Wd.sun(q, 800, 470, 62); Wd.salt(q, cam, 'day', { size: 1.8 }); Wd.facing(q, cam, 1, { gap: 4.4, open: 0.06, z0: 17, z1: 190, dz: 2.5, dx: 1.15, n: 60 }); Wd.facing(q, cam, -1, { gap: 4.4, open: 0.06, z0: 17, z1: 190, dz: 2.5, dx: 1.15, n: 60 }); }); TINY(g, cam, t, 15.5); };
// the whole army, from a long way off. go: when they step
S4.stepFar = (g, t, q = { go: 0.42 }) => {
  const cam = { hy: 900, f: 1500, h: 2.5, x: -2.5 }, u = clamp((t - q.go) / 0.2), hop = Math.sin(u * Math.PI), b = smooth(u) * 2.1, them = (q) => Wd.facing(q, cam, 1, { gap: 3.1, open: 0.05, back: b, z0: 14, z1: 150, dz: 2.3, dx: 1.1, n: 50 }); wash(g, C.SKY); still(g, 'stepfar', (q) => { wash(q, C.SKY); Wd.salt(q, cam, 'day', { size: 1.8 }); Wd.facing(q, cam, -1, { gap: 3.1, open: 0.05, z0: 14, z1: 150, dz: 2.3, dx: 1.1, n: 50 }); });
  g.save(); g.translate(0, -hop * 11); if (u <= 0) still(g, 'stepfar-a', them); else if (u >= 1) still(g, 'stepfar-b', them); else them(g); g.restore();
  if (u > 0.5) { const v = (t - q.go - 0.1) / 0.6; if (v < 1) for (let i = 0; i < 26; i++) { const z = 14 + (i % 7) * 2.3, [x, y, k] = Wd.on(cam, -(5.2 + 0.05 * (z - 14) + Math.floor(i / 7) * 1.1), z); K.puff(g, x, y - 4 - v * 12, k * 0.2 * out3(v * 2.6) * (1 - in2((v - 0.3) / 0.7)), { seed: i, c: C.SALT, w: 2.4, line: ink('#b9b19a') }); } }
  TINY(g, cam, t, 13.2); day(g, 'THU');
};
// January. Nobody else has come
S4.alone = (g, t) => {
  const cam = { hy: 900, f: 1500, h: 2.9 }; wash(g, Wd.LIGHT.dawn.sky); draw(g, oval(250, 850, 96), ink('#f6e3a1')); still(g, 'alone', (q) => Wd.salt(q, cam, 'dawn', { size: 1.8 }));
  const [x, y, k] = Wd.on(cam, 0, 17), s = k / 100; // the banner, on its two poles, and her, in her chair
  at(g, x, y, 0, s, () => { for (const q of [-330, 400]) { draw(g, box(q - 5, -430, 10, 430), C.WOOD2, { w: 3.4 }); draw(g, oval(q, -434, 9), C.YELLOW, { w: 3.4 }); } const P = [], wv = (u) => Math.sin(u * 7 + t * 3) * 5; for (let i = 0; i <= 12; i++) P.push([-325 + i * 60, -418 + wv(i / 12), i % 12 ? 0 : 1]); for (let i = 12; i >= 0; i--) P.push([-325 + i * 60, -338 + wv(i / 12 + 0.1), i % 12 ? 0 : 1]); draw(g, T(P, true), ink('#94405a'), { w: 3.6 }); });
  L.word(g, '11TH ANNUAL WAR', x + 35 * s, y - 402 * s, 46 * s, { w: 6, c: C.PAPER, align: 'c' });
  at(g, x, y, 0, s, () => { const w = 3.4; for (const q of [176, 246]) { stroke(g, seg(q, -100, q + 3, 0), w * 2.6, C.INK); stroke(g, seg(q, -100, q + 3, 0), w * 0.9, ink('#c3cdd4')); } draw(g, T([[166, -112, 1], [172, -46, 1], [250, -46, 1], [256, -112, 1]], true), ink('#4c8583'), { w }); draw(g, T([[176, -50, 1], [160, -48], [158, -8, 1], [146, 0, 1], [176, 0, 1], [184, -40, 1]], true), C.HERS2, { w }); draw(g, T([[240, -50, 1], [248, -90], [234, -122, 1], [200, -122, 1], [184, -96], [180, -44, 1]], true), ink('#e3a52f'), { w }); draw(g, T([[200, -120, 1], [194, -132], [192, -148], [202, -164], [222, -166], [234, -152], [232, -130], [224, -120, 1]], true), C.HER, { w }); draw(g, T([[194, -150, 1], [200, -170], [222, -176], [240, -160], [240, -134], [230, -128, 1], [228, -152, 1], [206, -158, 1]], true), ink('#3b2a2c'), { w }); draw(g, oval(240, -172, 11), ink('#3b2a2c'), { w }); flat(g, oval(200, -146, 2.2), C.INK); });
  TINY(g, cam, t, 17, { left: false });
  const u = (t * 0.6) % 1; if (u < 0.7) K.puff(g, x + 176 * s - u * 26, y - 140 * s - u * 10, 13 * out3(u * 2.2) * (1 - in2((u - 0.48) / 0.22)), { seed: 5, w: 2.4 });
};
