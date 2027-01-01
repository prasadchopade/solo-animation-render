// shots2.js: the other side of the table, and everything from much too close
import { C, ink, thru as T, draw, stroke, flat, at, wash, lerp, clamp, W, H, redraw, alive, box, seg, rnd, oval, poly, within, page, smooth, ramp, out3, in2, in3, inOut, twos, TAU, limb, pose, move, arc } from './line.js';
import * as Wd from './world.js'; import * as K from './cast.js'; import * as N from './nurses.js'; import * as L from './letters.js'; import * as M from './magnus.js'; import * as X from './extras.js'; import { face } from './him.js'; import { hand } from './hands.js';
import { HIM, CAM, HER, inHim, desert, her, POSE, still, dark } from './frame.js';
export const S2 = {};
const F = 3.2, GLOVE = C.WHITE;
// ---------------------------------------------------------------- his camera: where Magnus is, in every picture of him
export const MAG = { x: 520, y: 866, s: 1.1 };
// their nurse, sitting behind him to our right, with her folder. up 0 (folder down on her knee) .. 1 (up over her face)
export function theirNurse(g, t, o = {}) {
  at(g, o.x ?? 944, o.y ?? 690, o.a ?? 0, o.s ?? 0.5, () => redraw(alive(t, 7), () => {
    const c = C.THEIRN, c2 = C.THEIRN2; K.scrubs(g, c, c2, C.THEM); N.theirs(g, { lid: 0.3, dy: 0.5, ...o.face }); const f = o.up ?? 0.45, fy = lerp(560, 40, f);
    if (o.folder !== false) { K.arm(g, { S: [-176, 330], E: [-270, lerp(590, 430, f)], W: [-196, fy + 96] }, c, C.THEM); K.arm(g, { S: [176, 330], E: [270, lerp(590, 430, f)], W: [196, fy + 96] }, c, C.THEM); K.folder(g, 0, fy, 0, 1, { back: 0, pen: 0.55 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = fy + 34 + i * 24; limb(g, [[s * 214, y + 4], [s * 196, y], [s * 168, y + 2]], [26, 25, 23], C.THEM); } }
  }, 0.8));
}
export function magnusFrame(g, t, o = {}) {
  desert(g, o.night ? 'night' : o.light || 'day', 'theirs', { t, z0: o.z0 ?? 11, scared: o.scared, key: o.key }); if (o.night) Wd.stars(g, 1180, 110, 8); if (o.nurse !== null) theirNurse(g, t, o.nurse || {});
  const sh = o.shake ? [Math.sin(Math.floor(t * 30) * 2.7) * o.shake, Math.cos(Math.floor(t * 30) * 3.9) * o.shake * 0.5] : [0, 0]; o.behind && o.behind(g);
  redraw(o.dead ? 2.1 : alive(t, 2), () => at(g, MAG.x + sh[0] + (o.x ?? 0), MAG.y + sh[1] + (o.y ?? 0), 0, MAG.s * (o.s ?? 1), () => M.magnus(g, o)), 0.8);
}
S2.magnus = (g, t) => { magnusFrame(g, t, { nurse: { up: 0.34, face: { dy: 0.9, lid: 0.45 } } }); age(g, 'Magnus, 45'); };
// who somebody is, and how old
export const age = (g, s, u = 1) => L.chart(g, lerp(-720, 64, u), 288, 0, [['', s]], { h: 70 });

// ---------------------------------------------------------------- half a lemon. 0,0 is the middle of its cut face, which points down; squeezed 0..1
export function lemon(g, x, y, a, s, q = 0) { at(g, x, y, a, [s * (1 + q * 0.1), s * (1 - q * 0.22)], () => { draw(g, T([[-150, 0, 1], [-148, -60], [-104, -128], [-26, -160], [0, -186, 1], [26, -160], [104, -128], [148, -60], [150, 0, 1]], true), C.LEMON); for (const [u, v] of [[-90, -70], [-40, -110], [30, -96], [84, -60], [-10, -60], [-110, -36], [50, -40], [112, -28], [-60, -34], [4, -128]]) flat(g, oval(u, v, 3.4), ink('#c9a400')); draw(g, oval(0, 0, 150, 40), C.PAPER); draw(g, oval(0, 2, 132, 32), ink('#fff3a6')); for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + 0.2; stroke(g, seg(0, 2, Math.cos(b) * 128, 2 + Math.sin(b) * 31), F, ink('#d9b92c')); } flat(g, oval(0, 2, 10, 4), C.PAPER); }); }
// a stream that's run down from there so far: its points, how much of it has come, how wide
export function juice(g, P, u, w, c = ink('#fbee8b')) { if (u <= 0) return; const q = []; const S = T(P)[0].p, n = Math.max(2, Math.round(S.length * clamp(u))); for (let i = 0; i < n; i++) q.push(S[i]); const ws = [w, w * 0.7, w * 0.8]; const k = [q[0], q[Math.floor(q.length / 2)], q[q.length - 1]]; if (q.length < 3) return; limb(g, [q[0], q[Math.floor(q.length * 0.33)], q[Math.floor(q.length * 0.66)], q[q.length - 1]], [w, w * 0.66, w * 0.6, w * 0.95], c); void ws; void k; }
// the eye that fills the picture. o: what Magnus's face takes, and dx, dy to move the page
export function bigEye(g, t, o = {}) { const s = o.s ?? 4.1; wash(g, C.MAG); at(g, W / 2 - 152 * s + (o.px ?? 0), (o.py ?? 900), 0, s, () => redraw(alive(t, 2), () => M.head(g, { near: 1, noscar: 1, ...o }), 0.9)); }
S2.lemon = (g, t0) => { const t = t0 * 1.45;
  const q = pose(t, [[0, { y: -560, a: -0.5, sq: 0 }], [0.42, { y: 0, a: -0.34, sq: 0 }, 0.3], [0.86, { y: 8, a: -0.34, sq: 1 }, 0.16], [1.7, { y: 4, a: -0.34, sq: 0.55 }, 0.3], [2.0, { y: 10, a: -0.34, sq: 1 }, 0.14]]), run = ramp(t, 0.78, 1.5), lidq = 0.13 + (t > 0.9 ? 0.05 * Math.abs(Math.sin(Math.floor(t * 15) * 2.3)) : 0);
  bigEye(g, t, { py: 1060, lid: lidq, red: 0.12 + run * 0.5, wet: run });
  // over the eyeball and down his face
  juice(g, [[548, 640], [560, 800], [546, 930], [560, 1060], [540, 1190]], ramp(t, 0.72, 1.0), 74); if (run > 0.1) { juice(g, [[546, 1160], [470, 1290], [430, 1480], [444, 1700], [420, 1960]], ramp(t, 1.0, 1.9), 46); juice(g, [[570, 1180], [650, 1300], [676, 1500], [664, 1760], [690, 1960]], ramp(t, 1.15, 2.2), 38); }
  for (let i = 0; i < 5; i++) { const u = ramp(t, 0.84 + i * 0.05, 1.2 + i * 0.06); if (u > 0 && u < 1) M.drop(g, 560 + (i - 2) * 110 * u, 700 - 190 * Math.sin(u * 3.1) + u * 330, 1.3, ink('#fbee8b')); }
  redraw(alive(t, 8), () => { at(g, 560, 520 + q.y, 0, 1, () => { at(g, 0, 0, q.a, 1, () => { lemon(g, 0, 100, 0.06, 1.5, q.sq);
    // the gloved hand over it: fingers at the back, thumb in front
    for (let i = 0; i < 4; i++) { const x = -150 + i * 88; limb(g, [[x + 90, -330], [x + 20, -250 + q.sq * 6], [x + 4, -120 + q.sq * 14], [x + 14, -18 + q.sq * 10]], [104, 100, 92, 82], GLOVE); stroke(g, T([[x - 22, -128 + q.sq * 14], [x + 4, -118 + q.sq * 14], [x + 34, -130 + q.sq * 14]]), F); }
    draw(g, T([[-120, -300, 1], [-60, -380], [120, -430], [360, -470, 1], [420, -250, 1], [300, -210], [200, -236], [60, -260]], true), GLOVE); for (let i = 0; i < 3; i++) stroke(g, T([[60 + i * 52, -400 + i * -6], [84 + i * 52, -340], [70 + i * 54, -290]]), F); draw(g, T([[350, -490, 1], [430, -512, 1], [500, -224, 1], [412, -214, 1]], true), C.THEIRS); draw(g, poly([[420, -520], [1400, -900], [1500, -420], [492, -216]]), C.THEIRS); stroke(g, T([[520, -470], [700, -520], [1000, -640]]), F); }); }); });
};

// ---------------------------------------------------------------- the folder, and two round glasses coming up over the top of it
// a folder, held up in both hands, and what it says on it. fy: how high; arm: what's on her arms
export function file(g, fy, skin, nail, arm, o = {}) { at(g, 540, fy + 330, 0, 2.2, () => {
  for (const s of [-1, 1]) { limb(g, [[s * 250, 560], [s * 262, 330], [s * 236, 96]], arm === skin ? [84, 76, 60] : [122, 112, 92], arm, { tip: 'none' }); draw(g, T([[s * 180, -2, 1], [s * 226, -2], [s * 262, 26], [s * 272, 84], [s * 264, 138], [s * 236, 170], [s * 196, 150], [s * 180, 120, 1]], true), skin); } K.folder(g, 0, 0, 0, 1, o);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const y = 24 + i * 27; limb(g, [[s * 236, y + 8], [s * 206, y], [s * 168, y + 3]], [31, 29, 26], skin); at(g, s * 172, y + 3, s > 0 ? Math.PI : 0, 1, () => draw(g, T([[2, -8, 1], [12, -8], [18, 0], [12, 8], [2, 8, 1]], true), nail, { w: 2.4 })); } flat(g, T([[s * 214, 16, 1], [s * 246, 20, 1], [s * 258, 60], [s * 256, 128, 1], [s * 214, 118, 1]], true), skin); }
}); }
// what her arms do before they get to the folder. c: sleeve, skin or a parka
const upper = (g, skin, sleeve, long) => { for (const s of [-1, 1]) { limb(g, [[540 + s * 296, 1236], [540 + s * 430, 1470], [540 + s * 566, 1800]], long ? [196, 204, 190] : [150, 146, 132], long ? sleeve : skin, { tip: 'none' }); if (!long) limb(g, [[540 + s * 268, 1226], [540 + s * 344, 1320], [540 + s * 412, 1440]], [168, 184, 200], sleeve, { tip: 'flat' }); } };
export const cloud = (g, t, x, y, k = 1) => { const u = (t * 0.62) % 1; if (u < 0.72) K.puff(g, x + u * 130 * k, y - u * 30, 62 * k * out3(u * 2.2) * (1 - in2((u - 0.48) / 0.24)), { seed: 5 }); };
S2.folder = (g, t, o = {}) => {
  desert(g, 'night', 'theirs', { key: 'folder', z0: 12 }); Wd.stars(g, 1180, 110, 9); const up = pose(t, o.K || [[0, { f: 1, dx: 0, lid: 0.3 }], [0.7, { f: 0, dx: 0, lid: 0.05 }, 0.5]]), fy = lerp(1098, 760, up.f);
  redraw(alive(t, 7), () => { at(g, 540, 690, 0, 1.55, () => { K.scrubs(g, C.THEIRN, C.THEIRN2, C.THEM); }); upper(g, C.THEM, C.THEIRN); at(g, 540, 690, 0, 1.55, () => N.theirs(g, { lid: up.lid, dx: up.dx, dy: up.dy ?? 0 })); file(g, fy, C.THEM, ink('#f8dccb'), C.THEM); });
  dark(g); if (up.f < 0.5) cloud(g, t, 640, 872, 1.1); if (o.say && t > o.say) L.balloon(g, ['NOT MY PATIENT.'], 500, 372, 82, [560, 560]);
};
// the same picture, eleven Januaries later, with the other one in it
S2.hers = (g, t, q, o = {}) => {
  const u = pose(t, [[0, { f: 0, lid: 0.4 }], [q.up, { f: 1, lid: 0.5 }, 0.3]]); wash(g, Wd.LIGHT.dawn.sky); o.sky && o.sky(g); still(g, 'dawn2', (q) => Wd.salt(q, CAM, 'dawn', { size: 1.6, seed: 5 })); o.back && o.back(g); redraw(alive(t, 1), () => { at(g, 540, 690, 0, 1.55, () => { o.chair && o.chair(g); K.scrubs(g, C.HERS, C.HERS2, C.HER); K.parka(g, ink('#e3a52f')); }); upper(g, C.HER, ink('#e3a52f'), 1); at(g, 540, 690, 0, 1.55, () => N.ours(g, { older: 1, lid: u.lid, dx: 0, dy: 0 })); file(g, lerp(1098, 760, u.f), C.HER, ink('#e2ab8c'), ink('#e3a52f'), { name: 'DENNIS', c: ink('#6a7128') }); }); if (u.f < 0.5) cloud(g, t, 640, 884, 1.1);
};
// ---------------------------------------------------------------- "since he was like six". The fish can't blink either
S2.six = (g, t, q = { turn: 0.66 }) => {
  const WALL = ink('#e4dcf0'), W2 = ink('#cfc3e2'); wash(g, WALL); for (let i = 0; i < 9; i++) stroke(g, seg(60 + i * 120, 0, 60 + i * 120, 1340), 3.2, W2);
  draw(g, T([[440, 1080, 1], [446, 1250, 1], [634, 1250, 1], [640, 1080, 1]], true), C.MAG); at(g, 540, 1000, 0, 1, () => { draw(g, T([[-96, 180, 1], [-210, 214], [-262, 290], [-276, 420, 1], [276, 420, 1], [262, 290], [210, 214], [96, 180, 1]], true), C.THEIRS); stroke(g, seg(0, 250, 0, 420)); for (const s of [-1, 1]) { draw(g, T([[s * 104, 172, 1], [s * 118, 262, 1], [s * 10, 300, 1], [s * 4, 236]], true), C.THEIRS); draw(g, oval(s * 40, 352, 11), C.WHITE, { w: 3.2 }); } });
  redraw(alive(t, 2), () => at(g, 540, 800, 0, 0.66, () => { M.head(g, { plain: 1, lid: 0.02, red: 0.06, pupil: 17, dx: 30, dy: 8 }); stroke(g, T([[-20, -424], [-34, -474], [-12, -506]]), 4); stroke(g, T([[6, -426], [10, -470], [36, -494]]), 4); }), 0.8);
  draw(g, T([[-40, 1392, 1], [1120, 1392, 1], [1120, 1470, 1], [-40, 1470, 1]], true), C.WOOD2); draw(g, T([[-40, 1330, 1], [1120, 1330, 1], [1120, 1394, 1], [-40, 1394, 1]], true), C.WOOD); flat(g, box(-40, 1470, 1160, 500), ink('#7c5230')); stroke(g, seg(-40, 1470, 1120, 1470)); for (const px of [350, 690]) { draw(g, oval(px, 1334, 62, 40), C.MAG); for (let i = -1; i <= 1; i++) stroke(g, seg(px + i * 26, 1342, px + i * 26, 1366), 3.2); }
  // a goldfish. It looks at him for as long as it can, and then it has to look at something else
  const k = smooth((t - q.turn) / 0.16), f = lerp(1, -1, k), x = 838 + Math.sin(t * 2.2) * 7 + 34 * smooth((t - q.turn - 0.1) / 0.4), y = 1196 + Math.sin(t * 3.1) * 6, FI = ink('#f08a3c');
  const bowl_ = T([[732, 1052, 1], [700, 1092], [664, 1180], [690, 1284], [760, 1334, 1], [916, 1334, 1], [986, 1284], [1012, 1180], [976, 1092], [944, 1052, 1]], true); flat(g, bowl_, ink('#eef6f8')); within(g, bowl_, (g) => { flat(g, box(640, 1096, 400, 260), ink('#bfe0ea')); flat(g, box(640, 1312, 400, 40), ink('#e2cf9f')); }); stroke(g, T([[701, 1099], [838, 1106], [975, 1099]]), 4);
  at(g, x, y, 0, [Math.abs(f) < 0.12 ? 0.12 * (f < 0 ? -1 : 1) : f, 1], () => { draw(g, T([[46, 0, 1], [102, -42], [92, 0], [102, 42, 1]], true), FI); draw(g, T([[-10, -34, 1], [18, -66], [40, -30, 1]], true), FI); draw(g, T([[-74, 6], [-58, -28], [-10, -42], [38, -26], [60, 0], [38, 26], [-10, 40], [-58, 30]], true), FI); draw(g, oval(-42, -8, 15), C.WHITE, { w: 4 }); flat(g, oval(-46, -8, 7), C.INK); stroke(g, T([[-74, 10], [-62, 14], [-54, 10]]), 4); stroke(g, T([[-12, -20], [-4, 0], [-12, 20]]), 3.2); });
  for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i * 0.27) % 1, yy = lerp(1180, 1108, u); stroke(g, oval(lerp(752, 744, u) + Math.sin(u * 9 + i) * 5, yy, 5 + i % 2 * 3), 3, ink('#7fb3c4')); } stroke(g, bowl_); stroke(g, T([[716, 1130], [700, 1180], [712, 1232]]), 6, C.WHITE);
  age(g, 'Magnus, 6');
};
export const SAW = { down: 0.55 }, NOTMINE = { up: 0.5, say: 0.5 };
S2.saw = (g, t, q = SAW) => S2.folder(g, t, { K: [[0, { f: 1, dx: 0, lid: 0.3 }], [q.down, { f: 0, dx: 0, lid: 0.04 }, 0.42]] });
S2.notmine = (g, t, q = NOTMINE) => S2.folder(g, t, { K: [[0, { f: 0, lid: 0.04 }], [q.up, { f: 1, lid: 0.5 }, 0.3]], say: q.say });
