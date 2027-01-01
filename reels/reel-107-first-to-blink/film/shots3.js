// shots3.js: his side of the table, Monday to Friday. His face is always at the same place on the page; everything else moves
import { C, ink, thru as T, draw, stroke, flat, at, wash, lerp, clamp, W, H, redraw, alive, box, seg, rnd, oval, poly, within, page, smooth, ramp, out3, in2, in3, inOut, twos, TAU, limb, pose, along } from './line.js';
import * as Wd from './world.js'; import * as K from './cast.js'; import * as N from './nurses.js'; import * as L from './letters.js'; import * as M from './magnus.js'; import * as X from './extras.js'; import { face } from './him.js'; import { hand } from './hands.js';
import { HIM, CAM, HER, inHim, desert, her, POSE, still } from './frame.js'; import { magnusFrame } from './shots2.js';
export const S3 = {};
const F = 3.2, NAIL = ink('#e2ab8c');
// the chart in the corner
export const day = (g, d, text, upto = 1) => L.chart(g, 64, 288, 0, [[d, text || '', upto]], { h: 74 });
// night is one flat blue laid over everything that's been drawn so far. Not over his face
const MOONLIGHT = ink('#aebaf0');
export function dark(g) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = MOONLIGHT; g.fillRect(-50, -50, W + 100, H + 100); g.restore(); }
// him and everything round him. o: light, tuck, her (a pose, or null), bowls [[x, y, s, opts]], back, between (over his chest and under his chin), front, dx
export function frame(g, t, o = {}) {
  const night = o.light === 'night'; desert(g, o.light || 'day', 'ours', { t, key: o.key, empty: o.empty }); o.back && o.back(g); if (o.her !== null) her(g, t, o.her || POSE.idle());
  const put = (fn) => at(g, HIM.x + (o.hx ?? 0), HIM.y + (o.hy ?? 0), 0, HIM.s * (o.hs ?? 1), () => fn(g));
  if (!o.nochair) put(() => K.chair(g)); o.beside && o.beside(g); put(() => { K.body(g, { tuck: o.tuck ?? 0, nochair: 1 }); }); o.between && o.between(g); put(() => { if (!o.nohair) K.hair(g, t, { lean: o.wind ?? 0.25 }); if (!night) face(g); });
  o.mid && o.mid(g); if (o.table !== false) { K.table(g); for (const b of o.bowls || [[300, 1584, 1.1, { spoon: 1, steam: t }]]) K.bowl(g, ...b); }
  o.front && o.front(g); if (night) { dark(g); put(() => face(g)); o.glow && o.glow(g); } o.over && o.over(g);
}

// ---------------------------------------------------------------- "Ours was Dennis"
// the camera's been looking at a giant. It turns round, and there's nobody there
export const INTRO = { tilt: 0.95, chart: 1.5, up: 2.6, sip: 3.4, down: 3.75, diet: 3.3, her: 3.62 };
function spoonful(g, t, q, part) { // his right arm. The elbow stays where it is, under the edge of the table
  const k = pose(t, [[0, { u: 0 }], [q.up + 0.34, { u: 1 }, 0.34], [q.down + 0.32, { u: 0 }, 0.32]]).u, a = lerp(0.95, -0.60, k), dip = t < q.up && t > q.up - 0.3 ? Math.sin((t - q.up + 0.3) / 0.3 * Math.PI) * 14 : 0, tip = [lerp(306, 536, k), lerp(1520, 1158, k) + dip], W0 = [tip[0] - Math.cos(a) * 232, tip[1] - Math.sin(a) * 232], E0 = [128, 1640], M0 = [lerp(E0[0], W0[0], 0.5) - 14, lerp(E0[1], W0[1], 0.5)];
  if (part === 'sleeve') return limb(g, [E0, M0, [lerp(E0[0], W0[0], 0.94), lerp(E0[1], W0[1], 0.94)]], [116, 106, 88], ink('#94405a'), { tip: 'flat' }); hand(g, 'pinch', W0[0], W0[1], a, 0.86, { skin: C.HIM, nail: null, flip: 0, over: (g) => { const S = T([[96, 8], [150, -2], [208, -4], [232, -2]]); stroke(g, S, 17, C.INK); stroke(g, S, 8, ink('#c3cdd4')); draw(g, oval(256, 0, 30, 19), ink('#c3cdd4')); if (k > 0.02 && t < q.sip + 0.1) flat(g, oval(256, 1, 21, 11), C.SOUP); } });
}
S3.intro = (g, t, q = INTRO) => {
  const dy = pose(t, [[0, { y: 640 }], [q.tilt + 0.34, { y: -16 }, 0.34], [q.tilt + 0.5, { y: 0 }, 0.14]]).y, up = pose(t, [[0, { y: 640 }], [q.her + 0.2, { y: -14 }, 0.2], [q.her + 0.32, { y: 0 }, 0.1]]).y;
  wash(g, Wd.LIGHT.day.sky); g.save(); g.translate(0, dy); frame(g, t, { her: t > q.her - 0.02 ? { ...POSE.idle({ face: { lid: 0.36 } }), y: HER.y + up } : null, bowls: [[300, 1584, 1.1, { steam: t }]], between: (g) => spoonful(g, t, q, 'sleeve'), over: (g) => spoonful(g, t, q, 'hand') }); g.restore();
  if (t > q.chart) { const u = out3((t - q.chart) / 0.2), two = t > q.diet; L.chart(g, lerp(-720, 64, u), 288, L.chartW([['PATIENT', 'Dennis, 93']], 56), two ? [['PATIENT', 'Dennis, 93'], ['DIET', 'Soup', clamp((t - q.diet) / 0.3)]] : [['PATIENT', 'Dennis, 93']], { h: 56 }); }
};
// ---------------------------------------------------------------- Monday
const breath = (g, x, y, t, p0, r, dx, dy, o = {}) => { const u = ((t - p0) / 1.25) % 1; if (t < p0 || u > 0.86) return; K.puff(g, x + dx * out3(u * 1.4), y + dy * u, r * out3(u * 2.6) * (1 - in2((u - 0.56) / 0.3)), o); };
// Magnus, at night: two big ones, out of his nose
S3.monMag = (g, t) => { magnusFrame(g, t, { night: 1, lid: 0.22, nurse: { up: 0.4, face: { dy: 0.8, lid: 0.5 } } }); dark(g); breath(g, 640, 1196, t, 0.02, 92, 232, 30, { seed: 4 }); day(g, 'MON'); };
S3.monNight = (g, t) => frame(g, t, { light: 'night', back: (g) => { Wd.stars(g, 1180, 110, 3); Wd.moon(g, 190, 590 - t * 30, 70); }, her: POSE.idle({ face: { lid: 0.5 } }), glow: (g) => { breath(g, 604, 1100, t, 0.06, 30, 84, 10, { seed: 2 }); breath(g, 846, 604, t, 0.2, 36, 70, -6, { seed: 5 }); }, over: (g) => day(g, 'MON') });
S3.monDay = (g, t) => { frame(g, t, { her: POSE.idle(), bowls: [[300, 1590, 1.0, { soup: false }], [300, 1548, 1.0, { soup: false }], [770, 1588, 0.0001, {}]] }); day(g, 'MON', '2 soups.', clamp((t - 0.1) / 0.45)); };
// ---------------------------------------------------------------- Tuesday, about four o'clock
// listening: she leans in beside his ear; her arm comes over his shoulder with the disc
const SPOT = (t, q) => pose(t, [[0, { x: 0, y: 0 }], [q.b, { x: 66, y: -34 }, 0.14], [q.c, { x: 12, y: 32 }, 0.14]]);
export const LISTEN = { x: 812, y: 660, a: -0.1, noscope: 1, face: { lid: 0.44, dx: -0.55, dy: 0.5, turn: -0.35, brow: 0.35 }, L: { S: [-190, 334], E: [-262, 630], W: [-150, 860] }, R: { S: [190, 334], E: [270, 600], W: [196, 838] } };
const tubes = (g, x, y, d = { x: 0, y: 0 }) => { for (const P of [[[706, 700], [694, 860], [760, 1120], [716 + d.x * 0.6, 1290 + d.y * 0.6], [640 + d.x, 1352 + d.y], [x + 10, y + 4]], [[900, 680], [936, 860], [900, 1110], [800 + d.x * 0.5, 1262 + d.y * 0.5], [690 + d.x, 1340 + d.y], [x + 10, y + 4]]]) { stroke(g, T(P), 13, C.INK); stroke(g, T(P), 6.5, ink('#3b3f47')); } };
S3.tue = (g, t, q = { b: 0.62, c: 1.52, last: 1.88, watch: 2.2 }) => {
  const d = SPOT(t, q);
  const w = smooth((t - q.watch) / 0.2), p = { ...LISTEN, face: { ...LISTEN.face, dx: lerp(-0.55, 0.9, w), dy: lerp(0.5, 0.9, w), brow: lerp(0.35, 0, w), turn: lerp(-0.35, 0.3, w) }, R: w > 0.02 ? { S: [190, 334], E: [lerp(270, 300, w), lerp(600, 560, w)], W: [lerp(196, 70, w), lerp(838, 400, w)], hand: { kind: 'grip', a: lerp(1.9, 2.7, w), flip: 1, s: 0.95 }, watch: 1 } : LISTEN.R };
  frame(g, t, { wind: t < q.last ? 0.25 : 0.02, t, her: { ...p, over: (g) => { if (w > 0.5) K.watch(g, 118, 424, 2.7); } }, bowls: [[300, 1584, 1.1, { spoon: 1, steam: t }]],
    between: (g) => { tubes(g, 500 + d.x, 1424 + d.y, d); redraw(alive(t, 1), () => { limb(g, [[730, 1090], [744 + d.x * 0.2, 1210], [706 + d.x * 0.7, 1298 + d.y * 0.6], [640 + d.x, 1356 + d.y]], [60, 58, 50, 38], C.HER, { tip: 'none' }); hand(g, 'pinch', 640 + d.x, 1356 + d.y, 2.66, 0.86, { nail: NAIL, over: (g) => 0 }); }); K.disc(g, 504 + d.x, 1420 + d.y, 1.05); } }); day(g, 'TUE');
};
// ---------------------------------------------------------------- she tucks it in
// she's right behind him now, over his head, with a hand over each of his shoulders
export const TUCK = { a: 0.28, b: 0.95, pat: 1.62 };
S3.tuck = (g, t, q = TUCK) => {
  const k1 = smooth((t - q.a) / 0.26), k2 = smooth((t - q.b) / 0.26), pat = t > q.pat && t < q.pat + 0.3 ? Math.sin((t - q.pat) / 0.3 * Math.PI) : 0, l = pose(t, [[0, { x: 352, y: 1330 }], [q.a, { x: 356, y: 1322 }, 0.1], [q.a + 0.26, { x: 462, y: 1398 }, 0.26], [q.b - 0.1, { x: 356, y: 1356 }, 0.24]]), r = pose(t, [[0, { x: 724, y: 1330 }], [q.b, { x: 724, y: 1322 }, 0.1], [q.b + 0.26, { x: 612, y: 1390 }, 0.26], [q.pat, { x: 664, y: 1352 }, 0.22]]), ry = r.y - (t > q.pat - 0.02 ? 26 * (1 - Math.abs(Math.cos(clamp((t - q.pat) / 0.3) * Math.PI))) : 0) + pat * 30;
  frame(g, t, { nohair: 1, tuck: 0.5 * k1 + 0.5 * k2, her: { x: 540, y: 436, s: 0.8, face: { lid: 0.62, dy: 1, dx: k2 > 0.02 && k2 < 1 ? 0.3 : k1 > 0.02 && k1 < 1 ? -0.3 : 0 }, L: { S: [-210, 330], E: [-392, 560], W: [-400, 800] }, R: { S: [210, 330], E: [392, 560], W: [400, 800] } },
    between: (g) => redraw(alive(t, 1), () => { limb(g, [[224, 880], [216, 1070], [lerp(256, l.x, 0.4), lerp(1190, l.y, 0.6)], [l.x, l.y]], [60, 58, 52, 40], C.HER, { tip: 'none' }); hand(g, 'flat', l.x, l.y, 0.72, 0.84, { nail: NAIL, flip: 0 }); limb(g, [[856, 880], [864, 1070], [lerp(824, r.x, 0.4), lerp(1190, ry, 0.6)], [r.x, ry]], [60, 58, 52, 40], C.HER, { tip: 'none' }); hand(g, 'flat', r.x, ry, Math.PI - 0.72, 0.84, { nail: NAIL, flip: 1 }); }) }); day(g, 'TUE');
};
// ---------------------------------------------------------------- Wednesday. An enormous general
export function general(g, t, o = {}) {
  const c = C.OURS, sk = ink('#e9b79c'), hair = ink('#d9d4c8'), c2 = C.OURS2;
  draw(g, T([[-90, 190, 1], [-250, 250], [-372, 360], [-420, 620], [-430, 1500, 1], [430, 1500, 1], [420, 620], [372, 360], [250, 250], [90, 190, 1]], true), c); stroke(g, T([[0, 340], [8, 1500]])); for (const s of [-1, 1]) { draw(g, T([[s * 66, 210, 1], [s * 176, 260, 1], [s * 150, 470, 1], [s * 8, 640, 1], [s * 20, 330]], true), c2); for (let i = 0; i < 4; i++) { draw(g, oval(s * 128, 720 + i * 150, 24), ink('#e5dcb8')); } draw(g, T([[s * 236, 246, 1], [s * 330, 300], [s * 392, 372, 1], [s * 300, 384], [s * 214, 320, 1]], true), c2); stroke(g, T([[s * 268, 430], [s * 300, 700], [s * 290, 1100]]), F); }
  draw(g, T([[-112, 120, 1], [-130, 210], [-60, 268], [0, 280], [60, 268], [130, 210], [112, 120, 1]], true), sk); stroke(g, T([[-90, 196], [0, 232], [90, 196]]), F); stroke(g, T([[-70, 226], [0, 254], [70, 226]]), F);
  for (const s of [-1, 1]) { draw(g, T([[s * 130, -36, 1], [s * 156, -46], [s * 176, -24], [s * 172, 30], [s * 150, 56], [s * 128, 50, 1]], true), sk); stroke(g, T([[s * 146, -24], [s * 162, -14], [s * 152, 30]]), F); }
  const HD = T([[0, -206], [90, -190], [146, -116], [150, -10], [162, 70], [146, 146], [92, 190], [0, 204], [-92, 190], [-146, 146], [-162, 70], [-150, -10], [-146, -116], [-90, -190]], true); flat(g, HD, sk); stroke(g, HD); for (const s of [-1, 1]) { draw(g, T([[s * 140, -130, 1], [s * 160, -90], [s * 158, -36, 1], [s * 146, -46, 1], [s * 142, -90]], true), hair); stroke(g, T([[s * 150, -104], [s * 152, -60]]), F); }
  stroke(g, T([[-70, -118], [0, -128], [72, -118]])); stroke(g, T([[-50, -146], [4, -154], [56, -146]]), F); const d = o.dx ?? 0; for (const s of [-1, 1]) { draw(g, T([[s * 24, -52, 1], [s * 52, -74], [s * 108, -52, 1], [s * 60, -48]], true), hair, { w: F }); stroke(g, T([[s * 126, 40], [s * 120, 90]]), F); }
  X.eyes(g, 62, { dx: d, dy: o.dy ?? 0, lid: o.lid ?? 0.3 }); draw(g, T([[-16, 8], [-24, 44], [-50, 70], [-44, 100], [0, 112], [44, 100], [50, 70], [24, 44], [16, 8]]), ink('#dd957b')); stroke(g, T([[-26, 92], [-16, 86]]), F); stroke(g, T([[16, 86], [26, 92]]), F);
  draw(g, T([[0, 112, 1], [-60, 104], [-126, 128], [-170, 196, 1], [-96, 178], [0, 158, 1], [96, 178], [170, 196, 1], [126, 128], [60, 104]], true), hair); for (let i = -6; i <= 6; i++) if (i) stroke(g, T([[i * 10, 118], [i * 17, 142], [i * 21, 166]]), F);
}
S3.wed = (g, t, q = { ask: 0.75, say: 1.75 }) => {
  const e = pose(t, [[0, { x: -420, a: 0 }], [0.42, { x: 150, a: 0.05 }, 0.42], [q.ask, { x: 186, a: 0.2 }, 0.22]]);
  frame(g, t, { tuck: 1, bowls: [[300, 1584, 1.1, { skin: 1, spoon: 1 }]], her: POSE.idle({ face: { lid: 0.56, dy: 0.95, dx: -0.2 } }), back: (g) => redraw(alive(t, 9), () => at(g, e.x, 790, e.a, 0.9, () => general(g, t, { dx: 1, dy: -0.3 }))),
    over: (g) => { day(g, 'WED'); if (t > q.ask) L.balloon(g, ['HOW IS HE?'], 300, 512, 58, [236, 632]); if (t > q.say) L.balloon(g, ['NO CHANGE.'], 586, 352, 64, [748, 592]); } });
};

// ---------------------------------------------------------------- the night she does his breathing for him
export const NIGHT = { see: 1.35, left: 1.85, right: 2.15, duck: 2.45, p1: 2.95, p2: 4.05 };
// a breath that isn't his: small, round, and from beside his mouth
export const fake = (g, t, t0, x, y, s = 1) => { const u = (t - t0) / 0.95; if (u < 0 || u > 1) return; K.puff(g, x - 108 * out3(u * 1.3) * s, y - 26 * u * s, 44 * s * out3(u * 3.4) * (1 - in2((u - 0.62) / 0.36)), { seed: 9 }); };
// an army breathing: in and out, all together
const crowdBreath = (g, t, t0) => { const u = ((t - t0) / 1.25) % 1; if (t < t0 || u > 0.8) return; for (let i = 0; i < 26; i++) { const x = 14 + i * 42 + (rnd(i) - 0.5) * 18, r = (9 + rnd(i * 3) * 6) * out3(u * 3) * (1 - in2((u - 0.5) / 0.3)); K.puff(g, x + u * 18, 1176 + (rnd(i * 7) - 0.5) * 30 - u * 16, r, { seed: i, w: 3.4 }); } };
S3.night = (g, t, q = NIGHT) => {
  const f = pose(t, [[0, { dx: 0, dy: 0.2, turn: 0, lid: 0.45, brow: 0 }], [q.see, { dx: -0.8, dy: 0.9, turn: -0.6, lid: 0.3, brow: 0.2 }, 0.16], [q.left, { dx: -1, dy: 0, turn: -0.9, lid: 0.15, brow: 0.5 }, 0.12], [q.right, { dx: 1, dy: 0, turn: 0.9, lid: 0.15, brow: 0.5 }, 0.14]]), d = pose(t, [[0, { y: 0, x: 0 }], [q.duck + 0.3, { y: 700, x: -60 }, 0.3]]), down = t > q.duck + 0.3;
  frame(g, t, { light: 'night', tuck: 1, bowls: [[300, 1584, 1.1, { skin: 1, spoon: 1 }]], back: (g) => { Wd.stars(g, 1180, 110, 3); Wd.moon(g, 190, 560, 70); crowdBreath(g, t, 0.05); }, her: down ? null : { ...POSE.idle({ face: f }), y: HER.y + d.y, x: HER.x + d.x },
    beside: (g) => { if (!down) return; const puffing = t < q.p1 || (t > q.p1 + 0.5 && t < q.p2); // she's behind his shoulder now: a bun, a brow, and a cheek
      her(g, t, { x: 806, y: 1096 + (puffing ? -8 : 6), s: 0.8, noscope: 1, face: { puff: puffing ? 1 : 0, mouth: puffing ? 'flat' : 'blow', lid: 0.12, dx: -0.7, turn: -0.5 }, L: { S: [-190, 334], E: [-262, 630], W: [-150, 860] }, R: { S: [190, 334], E: [262, 630], W: [150, 860] } }); },
    glow: (g) => { if (t < q.duck) breath(g, 852, 604, t, 0.1, 38, 70, -6, { seed: 5 }); fake(g, t, q.p1, 704, 1160); fake(g, t, q.p2, 704, 1160); } });
  day(g, 'WED');
};
// caught, with her cheeks full
S3.caught = (g, t, q = { puff: 99 }) => { const full = t < q.puff; frame(g, t, { light: 'night', tuck: 1, bowls: [[300, 1584, 1.1, { skin: 1, spoon: 1 }]], her: null, back: (g) => { Wd.stars(g, 1180, 110, 3); Wd.moon(g, 190, 560, 70); crowdBreath(g, t + 0.5, 0); }, beside: (g) => her(g, 0, { x: 806, y: 1088, s: 0.8, noscope: 1, face: { puff: full ? 1 : 0, mouth: full ? 'flat' : 'blow', lid: 0.02, brow: 0.9, dx: 0 }, L: { S: [-190, 334], E: [-262, 630], W: [-150, 860] }, R: { S: [190, 334], E: [262, 630], W: [150, 860] } }), glow: (g) => { if (!full) fake(g, t, q.puff, 704, 1160); } }); day(g, 'WED'); };

// ---------------------------------------------------------------- Thursday. A crow
// wings out 0..1: 1 is flying, 0 is folded. Its own space, like K.crow
function wings(g, k, flap) { if (k < 0.03) return; const KK = ink('#20202b'), L2 = ink('#56618a'); for (const s of [-1, 1]) at(g, s * 52, -176, s * (0.1 - flap * 0.75), [s * k, 1], () => { draw(g, T([[0, -12, 1], [90, -54], [200, -66], [306, -30, 1], [286, 4, 1], [306, 30, 1], [262, 34, 1], [270, 66, 1], [214, 58, 1], [208, 92, 1], [150, 70, 1], [126, 98, 1], [70, 64], [0, 44, 1]], true), KK); for (let i = 0; i < 4; i++) stroke(g, T([[60 + i * 44, -16], [110 + i * 44, 8], [150 + i * 38, 40 - i * 6]]), 2.6, L2); }); }
export const CROW = { land: 0.36, look: 0.72, k1: 1.5, k2: 1.8 };
S3.crow = (g, t, q = CROW) => {
  const c = pose(t, [[0, { y: -760, w: 1 }], [q.land, { y: 0, w: 1 }, 0.42], [q.land + 0.2, { y: 0, w: 0 }, 0.16]]), flap = c.w > 0.5 ? Math.sin(t * 26) : 0.3, hd = pose(t, [[0, { a: 0, turn: 0 }], [q.look, { a: -0.42, turn: -1 }, 0.14], [q.look + 0.42, { a: 0.3, turn: 0.8 }, 0.12], [q.k1 - 0.16, { a: 0, turn: 0 }, 0.12]]), hit = (a) => t < a - 0.07 || t > a + 0.16 ? 0 : t < a ? (t - a + 0.07) / 0.07 : t < a + 0.05 ? 1 : 1 - (t - a - 0.05) / 0.11, pk = Math.max(hit(q.k1), hit(q.k2)), jolt = pk > 0.96 ? 1 : 0;
  // she watches it; it knocks; she looks straight at the other side, to see who saw
  const look = pose(t, [[0, { dx: 0, dy: 0.4, turn: 0, brow: 0, lid: 0.4 }], [q.land + 0.06, { dx: -0.95, dy: -0.35, turn: -0.5, brow: 0.8, lid: 0.04 }, 0.1], [q.k1 + 0.08, { dx: -0.95, dy: 0.3, turn: -0.5, brow: 1, lid: 0 }, 0.08], [q.k2 + 0.14, { dx: 0, dy: 0, turn: 0, brow: 1, lid: 0 }, 0.1]]);
  frame(g, t, { tuck: 1, nohair: t > q.land - 0.02, bowls: [[300, 1584, 1.1, { skin: 1, spoon: 1 }]], her: POSE.idle({ face: { ...look, mouth: t > q.k1 ? 'blow' : 'flat' } }), over: (g) => { redraw(alive(t, 3), () => at(g, 542, 612 + c.y, 0, [0.94 * (1 + 0.05 * pk), 0.94 * (1 - 0.06 * pk)], () => { wings(g, c.w, flap); K.crow(g, { turn: hd.turn, tilt: hd.a, peck: pk }); }));
    if (jolt) for (const [a, l] of [[-2.5, 1], [-0.64, 1], [-2.95, 0.8], [-0.2, 0.8]]) stroke(g, seg(542 + Math.cos(a) * 120, 596 + Math.sin(a) * 50, 542 + Math.cos(a) * (120 + 54 * l), 596 + Math.sin(a) * (50 + 30 * l)), 6); day(g, 'THU'); } });
};
// ---------------------------------------------------------------- Friday. He starts to fall over
// the one time his face moves: the same drawing, coming closer. Nothing else in the picture gets any bigger
export const LEAN = { go: 0.35, see: 0.95, to: 2.3 };
S3.lean = (g, t, q = LEAN) => {
  const u = in2((t - q.go) / (q.to - q.go)), hs = 1 + 0.66 * u, hy = 250 * u, hx = -10 * u, saw = t > q.see, f = pose(t, [[0, { dx: 0, dy: 0.3, lid: 0.45, brow: 0, turn: 0 }], [q.see, { dx: -0.7, dy: 0.8, lid: 0, brow: 1, turn: -0.4 }, 0.1]]), slide = in2((t - q.go - 1.2) / 0.5);
  const BASE0 = g.getTransform(); desert(g, 'day', 'ours', { t }); her(g, t, { ...POSE.idle({ face: f }), x: HER.x + (saw ? 10 : 0) }); at(g, HIM.x, HIM.y, 0, HIM.s, () => K.chair(g));
  const put = (fn) => at(g, HIM.x + hx, HIM.y + hy, 0, HIM.s * hs, () => fn(g)), put2 = (fn) => at(g, HIM.x + hx * 0.4, HIM.y + 74 * u, 0, HIM.s * (1 + 0.20 * u), () => fn(g)); put2((g) => K.body(g, { tuck: 1, nochair: 1 })); K.table(g); K.bowl(g, 300 - 150 * slide, 1584 + 6 * slide, 1.1, { skin: 1, spoon: 1 });
  // the blanket's on the table now, as far as the edge of it
  if (u > 0.01) { const e = lerp(1496, 1588, smooth(u * 2.6)), side = lerp(1496, 1560, smooth(u * 2.6)), edge = T([[150, 1496], [300, lerp(1496, side, 0.8)], [540, e], [780, lerp(1496, side, 0.8)], [930, 1496]]); g.save(); g.beginPath(); edge[0].p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(1120, 1496); g.lineTo(1120, -50); g.lineTo(-40, -50); g.lineTo(-40, 1496); g.closePath(); g.clip(); put2((g) => K.body(g, { tuck: 1, nochair: 1 })); g.restore(); stroke(g, edge, 6); }
  put((g) => { K.hair(g, t, { lean: 0.25 + u * 1.4 }); face(g); }); day(g, 'FRI');
};
// his face, and nothing else, still coming
S3.closer = (g, t) => { const s = lerp(3.0, 4.3, smooth(t / 1.2)); wash(g, C.SKY); at(g, 540, lerp(940, 1000, t), 0, s, () => face(g)); };
