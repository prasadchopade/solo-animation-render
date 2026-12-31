// shots3.js: her, the razor, the mirror, and what happens when she isn't there.
import * as I from './ink.js'; import { CREAM, RED, BLACK, GOLD, lerp, clamp, smooth, inOut, fill, line, rect, disc, oval, poly, at, clip, bar, elbow, word, rnd, twos } from './ink.js';
import { general, head, neck, cut, comb, lather, throat, chair, empty, cape, opened, behind } from './general.js'; import { hand } from './hands.js'; import { barber, herHead, sleeve, INKS, DAY } from './her.js'; import { GUYS, waiter, egg, flat } from './shots.js'; import * as Kt from './kitchen.js';
export const S3 = {};
const ease = (t, a, d) => smooth(clamp((t - a) / d));
// a cut-throat razor: a wide bright blade goes on along +x from the hinge, with a thick black back; the long thin handle folds up from it. fold: the angle
export const razor = (g, fold = -2.25) => {
  at(g, 60, -15, fold, 1, () => { const d = 'M-14 -10Q90 -30 196 -8Q210 2 196 13Q90 -6 -14 11Z'; line(g, d, 9, BLACK, 'round', 'round'); fill(g, d, GOLD); disc(g, 172, 2, 4.5, BLACK); });
  const B = 'M100 -6Q104 -34 122 -36H300L316 -22V12Q210 20 122 16Q106 14 100 -6Z'; fill(g, 'M34 -21L66 -25L106 -25V-2L64 -5L34 -9Z', BLACK); line(g, B, 10, BLACK, 'round', 'round'); fill(g, B, CREAM); fill(g, 'M101 -14Q105 -34 122 -36H300L314 -23L310 -18Q210 -22 120 -16Z', BLACK); line(g, 'M128 -6Q220 -10 306 -7', 3.5, BLACK, 'round'); disc(g, 60, -15, 5.5, CREAM);
};

// ---------------------------------------------------------------- 12: her. We've been looking at her for half a minute
S3.her = (g, t) => {
  const T = twos(t), z = 1 + 0.028 * t; rect(g, 0, 0, 1080, 1920, RED); at(g, 540 - 480 * z, 900 - 900 * z, 0, z, () => { g.translate(-118, 0); const op = ease(t, 0.5, 0.18);
    const bl = T > 0.74 && T < 0.94 ? 1 : T > 0.68 && T < 1.0 ? 0.8 : 0.62; barber(g, 380, 1130, 2.5, false, { legs: false, face: { jaw: true, lid: bl, lookY: T > 1.0 ? 0.6 : 0, brow: 0.1 }, H: null, H2: null });
    // the razor comes open in her hand
    sleeve(g, [330, 1420], [560, 1860], 230, 200); bar(g, [560, 1860], [760, 1500], 150, 104, GOLD, true); hand(g, 'hold', 764, 1494, -1.05, 1.9, { skin: GOLD, light: CREAM, lw: 5, over: (gg) => razor(gg, 2.35) }); void op; });
};

// him in the chair, from where the mirror is. o: scale and place, foam, head, shrug
function seated(g, x, y, s, o = {}) { at(g, x, y, 0, s, () => { if (o.chair !== false) chair(g); cape(g, o.shrug || 0); if (o.open) opened(g); }); at(g, x, y - (o.shrug || 0) * 6, 0, s, () => { neck(g); if (o.neck !== false) throat(g, o.throat); fill(g, 'M-92 2Q0 40 92 2L98 46Q0 86 -98 46Z', CREAM); head(g, { lather: lather({ gone: o.gone }), ...(o.head || {}) }); }); }
const room = (g) => { rect(g, 0, 0, 1080, 1920, CREAM); for (let i = 0; i < 7; i++) { rect(g, i * 180 - 20, 0, 10, 1920, GOLD); } rect(g, 0, 1360, 1080, 30, GOLD); };

// ---------------------------------------------------------------- 13: every morning
const STROKES = [[-80, 34, -120, 44], [-34, 34, -46, 44]];
S3.razor = (g, t) => {
  const T = twos(t); room(g); const s = 2.05, x = 590, y = 1240, st = smooth(clamp((T % 1.0) / 0.56)), k = Math.min(1, Math.floor(T + 1e-6)), Q = STROKES[k], up = lerp(Q[1], Q[2], st), lift = T % 1.0 > 0.7, gone = STROKES.slice(0, k + 1).map(([a, y0, y1, w], i) => [a, y0, i < k ? y1 : up, w]);
  seated(g, x, y, s, { gone, throat: gone.map((q) => [q[0], 40]), head: { lid: I.blink(T, 0.4, 2.3), smile: 1.1, turn: 0 } });
  // her arm and the blade
  const a = -0.5, hx = x + Q[0] * s - Math.cos(a) * 330 - (lift ? 70 : 0), hy = y + up * s - Math.sin(a) * 330 + (lift ? 60 : 0), S = [-110, 1760], q = elbow(S, [hx, hy], 420, 400, 1); bar(g, q.E, q.W, 112, 78, GOLD, true); sleeve(g, S, q.E, 190, 160); const u = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]); at(g, q.E[0] + Math.cos(u) * 40, q.E[1] + Math.sin(u) * 40, u, 1, () => { rect(g, -30, -76, 60, 152, CREAM); rect(g, 28, -76, 10, 152, BLACK); });
  hand(g, 'hold', q.W[0], q.W[1], a, 1.5, { skin: GOLD, light: CREAM, lw: 5, over: razor });
};

// ---------------------------------------------------------------- 14: she leans on it
S3.lean = (g, t) => {
  const T = twos(t); room(g); const L = ease(T, 0.24, 0.3) * (1 - ease(T, 0.92, 0.1)), slip = T >= 0.92 && T < 1.5 ? ease(T, 0.92, 0.22) : 0, back = ease(T, 1.44, 0.24), wipe = T > 1.8 && T < 2.75, look = T > 2.86, tr = L > 0.5 ? Math.sin(T * 70) * 3 : 0;
  const X = 690, Y = 1120, s = 1.16; seated(g, X, Y, s, { gone: [[-52, 30, -118, 36], [-14, 30, -118, 36], [24, 30, -118, 36]], throat: [[-52, 36], [-14, 36], [24, 36]], head: { lid: 0.4, smile: 1.1, turn: 0 } });
  // her: stands, throws herself on it, slides off, stands
  const lean = lerp(0, 0.42, L) + slip * 0.62 * (1 - back), bx = lerp(250, 268, L) + slip * 176 * (1 - back), by = lerp(900, 980, L) + slip * 56 * (1 - back);
  const edge = [X - 40, Y + 6]; let W; if (slip && back < 0.5) W = [lerp(edge[0] - 150, edge[0] + 190, slip), edge[1] - 20 + slip * 30]; else if (back >= 0.5 || T > 1.5) W = wipe ? [bx + 150 + Math.sin(T * 13) * 34, by + 330] : [bx + 178, by + 250]; else W = [edge[0] - 152 + tr, edge[1] + 26];
  const inv = ([wx, wy]) => { const dx = wx - bx, dy = wy - by, c = Math.cos(-lean), q = Math.sin(-lean); return [(dx * c - dy * q) / 1.02, (dx * q + dy * c) / 1.02]; }, two = L > 0.2 || (slip && back < 0.5);
  // the foot on the arm of the chair
  if (L > 0.3) { const hip = [bx - 60 - lean * 420, by + 560], kn = [bx + 40, by + 346], ft = [486, 1486]; bar(g, hip, kn, 96, 86, CREAM, true); bar(g, hip, kn, 82, 72, BLACK, true); bar(g, kn, ft, 82, 66, BLACK, true); bar(g, kn, ft, 72, 56, CREAM, true); bar(g, [lerp(kn[0], ft[0], 0.3), lerp(kn[1], ft[1], 0.3)], [lerp(kn[0], ft[0], 0.42), lerp(kn[1], ft[1], 0.42)], 69, 67, RED); at(g, ft[0], ft[1], -0.62, 1.1, () => { fill(g, 'M-44 -46H18Q74 -34 104 4Q112 34 84 36H-44Z', BLACK); fill(g, 'M-36 -38H16Q66 -28 94 6Q98 26 80 27H-36Z', GOLD); fill(g, 'M-36 12H96Q96 27 80 27H-36Z', BLACK); }); }
  barber(g, bx, by, 1.02, false, { lean, nod: -lean * 0.6 + (look ? -0.08 : 0), la: 210, lb: 204, bend: 1, H: inv(W), a: wipe ? 0.5 : back >= 0.5 || T > 1.5 ? 0.9 : -lean - 0.06, hold: razor, H2: two ? inv([W[0] + 26, W[1] + 20]) : [70, 420], a2: two ? -lean : 1.2, grip2: 'fist', legs: L > 0.3 ? 1 : true, face: { lid: look ? 0.1 : L > 0.4 ? 0.3 : 0.62, brow: look ? 1.3 : L > 0.4 ? -0.8 : 0.1, look: look ? 1 : 0, mouth: 'flat' } });
  if (wipe) { const inn = ease(T, 1.8, 0.14), cx = bx + 128, cy = lerp(by + 520, by + 372, inn); { const S = [bx + 30, by + 96], q = elbow(S, [cx - 34, cy + 16], 210, 200, 1); bar(g, q.E, q.W, 54, 38, GOLD, true); sleeve(g, S, q.E, 76, 66); } at(g, cx, cy, 0.3, 1, () => { fill(g, 'M-86 -52Q0 -74 96 -44L112 92Q10 118 -98 84Z', BLACK); fill(g, 'M-80 -46Q0 -67 90 -38L105 86Q10 111 -91 78Z', CREAM); fill(g, 'M-87 34Q4 58 99 40L101 56Q6 76 -88 50Z', RED); fill(g, 'M-89 58Q8 84 103 64L104 74Q8 96 -90 70Z', RED); }); hand(g, 'fist', cx - 66, cy + 12, 0.1, 0.8, { skin: GOLD, light: CREAM, lw: 5 }); }
};

// ---------------------------------------------------------------- 15: what he's been looking at
const R0 = 330, MX = 420, MY = 790, PX = MX + 84, PY = 934;
// a kiss, in shaving foam, on the glass
const print = (g, x, y, s) => at(g, x, y, 0.14, s, () => { fill(g, 'M-70 2Q-46 -34 -18 -40Q-6 -42 0 -30Q6 -42 18 -40Q46 -34 70 2Q34 -8 0 -6Q-34 -8 -70 2Z', CREAM); fill(g, 'M-62 12Q-32 6 0 9Q32 6 62 12Q40 54 0 55Q-40 54 -62 12Z', CREAM); for (const [a, b, r] of [[8, 74, 9], [-14, 92, 6]]) disc(g, a, b, r, CREAM); });
// what the glass shows: the chair's always there; he comes and goes
function glass(g, fn) { g.save(); g.beginPath(); g.arc(MX, MY, R0, 0, 7); g.clip(); rect(g, 0, 0, 1080, 1920, CREAM); for (let i = 0; i < 6; i++) rect(g, 70 + i * 140, 0, 8, 1920, GOLD); at(g, MX, 1064, 0, 0.98, () => chair(g)); fn(); g.restore(); }
const kissed = (g) => { g.save(); g.beginPath(); g.arc(MX, MY, R0 - 18, 0, 7); g.clip(); print(g, PX, PY, 1.0); g.restore(); };
const wallM = (g) => { rect(g, 0, 0, 1080, 1920, RED); I.sunburst(g, MX, MY, R0, GOLD, { n: 24, w: 50, long: 3.2, short: 1.46 }); };
const rim = (g) => { g.strokeStyle = GOLD; g.lineWidth = 28; g.beginPath(); g.arc(MX, MY, R0 + 2, 0, 7); g.stroke(); g.strokeStyle = BLACK; g.lineWidth = 6; g.beginPath(); g.arc(MX, MY, R0 - 15, 0, 7); g.stroke(); g.save(); g.beginPath(); g.arc(MX, MY, R0 - 18, 0, 7); g.clip(); poly(g, [[MX - 290, 690], [MX - 120, 440], [MX - 94, 440], [MX - 264, 690]], CREAM); poly(g, [[MX - 278, 766], [MX - 240, 710], [MX - 230, 710], [MX - 268, 766]], CREAM); g.restore(); };
// a shelf under it, with his things
const shelf = (g) => { rect(g, 40, 1262, 760, 26, BLACK); for (const [x, w, h, c, d] of [[70, 52, 116, BLACK, CREAM], [140, 42, 80, CREAM, GOLD], [690, 56, 96, GOLD, BLACK], [758, 34, 132, BLACK, GOLD]]) { rect(g, x, 1262 - h, w, h, c); rect(g, x + w * 0.62, 1262 - h, w * 0.38, h, c === BLACK ? GOLD : BLACK); rect(g, x + w * 0.25, 1262 - h - 20, w * 0.5, 20, d); } };
const ROW = [[-52, 30, -118, 36], [-14, 30, -118, 36], [24, 30, -118, 36]];
// he looks. The razor goes up out of the way. He leans in with his head on one side, like in a film, and she waits, and he's in no hurry
S3.mirror = (g, t) => {
  const T = twos(t), inn = ease(T, 1.02, 0.2) * (1 - ease(T, 2.96, 0.2)), up = T > 0.8 ? 1 : 0, saw = T > 3.44, kiss = T > 1.12 && T < 3.0 ? 1 : 0, back = T >= 3.0 ? ease(T, 3.0, 0.2) : 0, tilt = 0.17 * inn - 0.09 * back; wallM(g); shelf(g);
  glass(g, () => { at(g, lerp(lerp(MX, MX - 92, back), PX - 8, inn), lerp(1064, 1030, inn), tilt, lerp(0.98, 1.36, inn), () => seated(g, 0, 0, 1, { chair: false, gone: ROW, head: { lid: kiss ? 0.96 : 0.4, kiss, smile: 1.3, lookX: back * 1.0, turn: back * 0.5 } }));
    // the blade, on his cheek, in the glass
    if (!up && T < 1) { const c = Math.sin(T * 7) * 12; bar(g, [MX + 400, 1240], [MX + 268, 1096 + c], 90, 58, GOLD); hand(g, 'hold', MX + 270, 1092 + c, 0.55, [-0.74, 0.74], { skin: GOLD, light: CREAM, lw: 4, over: razor }); } });
  if (T > 2.9) kissed(g); rim(g);
  const bl = T > 2.16 && T < 2.34 ? 1 : T > 2.08 && T < 2.42 ? 0.84 : 0.6, her = () => barber(g, 906, 1150, 1.24, true, { legs: true, la: 216, lb: 208, H: up ? [150, 66] : [236, 150 + Math.sin(T * 7) * 10], a: up ? -1.62 : -0.3, hold: up ? razor : null, grip: up ? 'hold' : 'fist', H2: null, nod: up ? -0.05 : 0.05, face: saw ? { lid: 0.12, look: 1, lookY: 0, brow: 1.2 } : { lid: bl, look: 0.6, lookY: up ? -0.35 : 0.3, brow: 0.1 } });
  if (!up) her(); at(g, lerp(lerp(MX - 30, MX - 84, back), PX - 8, inn), lerp(1790, 1380, inn), 0, lerp(1.36, 1.1, inn), () => { cape(g); at(g, 0, 0, tilt, 1, () => behind(g)); fill(g, 'M-92 2Q0 40 92 2L98 46Q0 86 -98 46Z', CREAM); }); if (up) her();
};

// ---------------------------------------------------------------- 16: her own kitchen, and a telephone
S3.sick = (g, t, o = {}) => {
  const T = twos(t), K = Kt.K, CL = o.click ?? 2.5, TR = 0.42, tr = T - TR, h = ease(T, CL - 0.36, 0.34), hung = T >= CL; rect(g, 0, 0, 1080, 1920, K.wall); poly(g, [[60, 330], [620, 200], [620, 1010], [60, 1140]], K.sun); rect(g, 0, 1640, 1080, 280, K.white); rect(g, 0, 1640, 1080, 16, K.deep); for (let i = 0; i < 8; i++) rect(g, i * 150 - 20, 1656, 6, 264, K.whiteD);
  Kt.calendar(g, 330, 610, 1.62); Kt.phone(g, 300, 1240, 1.3, { hung }); if (tr < 0.95) { const u = Math.max(0, tr); g.save(); if (tr > 0) { g.translate(330 + 190 - u * 260, 610 - 270 + u * u * 3400); g.rotate(u * 1.7 + 0.04); g.translate(-520, -340); } Kt.calendar(g, 330, 610, 1.62, { day: 'MONDAY', n: '13', k: 0, under: false, page: true }); g.restore(); }
  const bx = 796, by = 1090, s = 1.36, ear = [bx - 30, by - 132], cradle = [300, 1240 - 120], hx = lerp(ear[0], cradle[0] + 30, h), hy = lerp(ear[1], cradle[1], h) - Math.sin(h * Math.PI) * 60, a = lerp(-0.56, 0, h);
  // the cord
  if (!hung) { const x0 = hx + Math.cos(a + 1.57) * 10, y0 = hy + 60; g.strokeStyle = K.yellowD; g.lineWidth = 9; g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, cx = lerp(x0, 330, u) + Math.sin(u * 60) * 13, cy = lerp(y0, 1380, u) + Math.sin(u * Math.PI) * 170 + Math.cos(u * 60) * 13; i ? g.lineTo(cx, cy) : g.moveTo(cx, cy); } g.stroke(); }
  else { g.strokeStyle = K.yellowD; g.lineWidth = 9; g.beginPath(); for (let i = 0; i <= 50; i++) { const u = i / 50, cx = lerp(236, 348, u) + Math.sin(u * 56) * 11, cy = 1384 + Math.sin(u * Math.PI) * 128 + Math.cos(u * 56) * 11; i ? g.lineTo(cx, cy) : g.moveTo(cx, cy); } g.stroke(); }
  // the other arm has just torn off Monday
  { const r = ease(T, TR + 0.1, 0.34), A = [bx - 30, by + 116], H = [lerp(tr > 0 ? 540 + Math.min(1, tr / 0.1) * 40 : 524, bx - 60, r), lerp(tr > 0 ? 850 + Math.min(1, tr / 0.1) * 90 : 850, by + 560, r)]; if (r < 0.34) { const q = elbow(A, H, 300, 290, 1); bar(g, A, q.E, 128, 108, K.whiteD, true); bar(g, q.E, q.W, 104, 78, K.whiteD, true); const u = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]); hand(g, 'pinch', q.W[0] + Math.cos(u) * 8, q.W[1] + Math.sin(u) * 8, u, [0.95, -0.95], { skin: DAY.skin, light: DAY.light, line: DAY.line, lw: 5 }); } }
  // her, in her bathrobe
  at(g, bx, by, 0, [-s, s], () => { fill(g, 'M-70 20Q-30 -14 26 0Q70 16 80 100L96 360L120 900H-140L-104 120Q-104 50 -70 20Z', K.white); fill(g, 'M-70 20Q-104 50 -104 120L-140 900H-70L-56 130Z', K.whiteD); rect(g, -108, 352, 210, 30, K.deep); fill(g, 'M20 366L44 500L18 506L0 372Z', K.deep); at(g, 4, -4, 0, 1, () => herHead(g, DAY, { lid: hung ? 0.7 : 0.5, lookY: 0.2, look: 0.4 })); fill(g, 'M-58 24L-46 -26Q0 0 26 -20L46 40L20 210L2 200L16 80Z', K.whiteD); fill(g, 'M26 -20L58 30L34 220L16 214L30 60Z', K.white); });
  const S = [bx + 14, by + 130], W = [hx - 34, hy + (hung ? 40 : 60)], q = elbow(S, hung ? [lerp(W[0], bx - 120, ease(T, CL + 0.1, 0.3)), lerp(W[1], by + 470, ease(T, CL + 0.1, 0.3))] : W, 300, 290, h > 0.3 ? -1 : -1); bar(g, S, q.E, 144, 120, K.white, true); bar(g, q.E, q.W, 118, 86, K.white, true); const u = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]); at(g, q.W[0], q.W[1], u, 1, () => rect(g, -22, -50, 34, 100, K.whiteD)); if (!hung) Kt.handset(g, hx, hy, a, 1.3); hand(g, 'fist', q.W[0] + Math.cos(u) * 12, q.W[1] + Math.sin(u) * 12, u, [1.0, -1.0], { skin: DAY.skin, light: DAY.light, line: DAY.line, lw: 5 });
};

// ---------------------------------------------------------------- 17: nobody comes
const brush = (g) => { rect(g, 20, -26, 92, 26, BLACK); fill(g, 'M108 -44H122V18H108Z', GOLD); fill(g, 'M120 -48Q170 -58 190 -34Q214 -14 192 8Q176 34 120 24Z', BLACK); fill(g, 'M120 -42Q166 -51 184 -30Q204 -12 186 4Q170 27 120 18Z', CREAM); };
const three = (g, o = {}) => { const e = o.egg || {}, bg = o.others || {}; waiter(g, 'buttons', 168, 800, 0.84, false, { H: null, H2: null, face: { lid: 0.45, look: 0.4, ...bg } }); waiter(g, 'lather', 52, 960, 0.86, false, { H: [142, 160], a: -0.8, grip: 'hold', over: brush, face: { lid: 0.5, look: 0.4, ...bg } });
  waiter(g, 'egg', 962, 840, 0.98, true, { H: [122, 218], a: -0.1, grip: 'open', nod: e.nod || 0, face: { lid: 0.3, brow: 0.3, ...e.face }, over: null }); at(g, 786, 1046, 0, 0.92, () => egg(g, 0, 0, false, 0)); };
// his own hand, the colour of his own face, and for the first time there's something in it. S: his shoulder, if we can see it; e: his elbow
const ownHand = (g, x, y, a, s, ex, ey, S, bare) => { const u = Math.atan2(y - ey, x - ex), w = 118 * s / 1.1, W = [x - Math.cos(u) * 30 * s, y - Math.sin(u) * 30 * s];
  if (S) { bar(g, S, [ex, ey], w * 1.5, w * 1.34, BLACK, true); bar(g, S, [ex, ey], w * 1.36, w * 1.2, RED, true); }
  bar(g, [ex, ey], W, w * 1.34, w, BLACK, !!S); bar(g, [ex, ey], W, w * 1.2, w * 0.86, RED, !!S); at(g, x - Math.cos(u) * 34 * s, y - Math.sin(u) * 34 * s, u, 1, () => { rect(g, -30 * s, -58 * s, 46 * s, 116 * s, GOLD); rect(g, -6 * s, -58 * s, 6 * s, 116 * s, BLACK); }); hand(g, bare ? 'open' : 'hold', x, y, a, [-s, s], { skin: GOLD, light: CREAM, lw: 5, over: bare ? null : razor }); };
// the tray, on a stand in front of him. In his own space, so that it's in the same place in every picture
const tray = (g, x, y, s, full) => at(g, x, y, 0, s, () => { rect(g, -9, 270, 20, 900, GOLD); rect(g, 5, 270, 6, 900, BLACK); fill(g, 'M-216 186H221L259 267H-253Z', CREAM); fill(g, 'M-216 186H221L226 198H-221Z', GOLD); rect(g, -262, 264, 530, 19, GOLD); if (full) at(g, -60, 246, 0, 0.96, () => razor(g, -2.86)); });
S3.alone = (g, t) => {
  const T = twos(t); room(g); const E = T > 2.75 ? { face: { lid: 0.62, lookY: 1, look: 0.2, brow: 0.8 }, nod: 0.16 } : { face: { lid: 0.1, look: 0.7, brow: 0.6 } }; three(g, { egg: E });
  const door = ease(T, 0.24, 0.12) * (1 - ease(T, 0.78, 0.12)), down = ease(T, 0.92, 0.1) * (1 - ease(T, 1.22, 0.1)), eg = ease(T, 1.34, 0.12) * (1 - ease(T, 3.45, 0.12)), sh = ease(T, 3.56, 0.12) * (1 - ease(T, 3.82, 0.1)), reach = ease(T, 3.84, 0.16), pick = ease(T, 4.06, 0.2), g1 = ease(T, 4.4, 0.12) * (1 - ease(T, 4.68, 0.12)), g2 = ease(T, 4.72, 0.14), wink = T > 5.1 && T < 5.3 ? 1 : 0, put = ease(T, 5.36, 0.16);
  seated(g, 500, 1230, 1.16, { shrug: sh, open: reach > 0, head: { lid: wink ? 0.45 : I.blink(T, 0.36, 2.55), lookX: -door + eg * 1.1, lookY: down * 1.4, turn: -door * 0.9 + eg * 0.9 - g1 * 1.2 + g2 * 0.7, browR: 0.5 + sh * 0.8 + eg * 0.5, browL: sh * 0.9 + door * 0.3, smile: 1 - door * 0.9 - eg * 0.7 - down * 0.8 - sh * 0.6 + g2 * 0.4, wink } });
  // the tray, and his hand: out from under the cape, down to the razor, and up with it
  tray(g, 500, 1230, 1.16, reach < 0.5 && pick < 0.1); if (reach > 0) { const px = lerp(lerp(760, 560, reach), lerp(706, 684, put), pick), py = lerp(lerp(1640, 1500, reach), lerp(1306, 1266, put), pick); ownHand(g, px, py, lerp(-0.12, lerp(0.4, 0.08, put), pick), 1.0, lerp(930, lerp(962, 972, put), pick), lerp(1720, 1640, pick), [862, 1420], reach < 0.5); }
};
S3.ask = (g, t) => {
  const T = twos(t), dn = T >= 0.60, both = T >= 1.42; room(g);
  seated(g, 236, 1300, 1.5, { head: { turn: 1, lookX: both ? 0.7 : 1.15, lookY: both ? 1.2 : 0, lid: both ? 0.42 : 0.3, browL: 0.8, browR: 1.3, smile: 0.1 } }); tray(g, 236, 1300, 1.5, true);

  waiter(g, 'egg', 900, 1010, 1.74, true, { H: [118, 250], a: -0.1, grip: 'open', nod: dn ? 0.2 : -0.02, face: { lid: dn ? 0.5 : 0.04, look: dn ? 0.4 : 0.8, lookY: dn ? 1 : 0, brow: dn ? 0.5 : 1.5, mouth: 'flat' } }); at(g, 594, 1398, 0, 1.3, () => egg(g, 0, 0, false, 0));
};
S3.nick = (g, t) => {
  const T = twos(t); room(g); const go = ease(t, 0.0, 0.42), dn = ease(T, 0.86, 0.12) * (1 - ease(T, 1.24, 0.1)), us = ease(T, 1.24, 0.1), y1 = lerp(34, -20, go), s = 2.05, X = 505, Y = 1250;
  seated(g, X, Y, s, { open: true, gone: [[52, 40, y1, 40]], throat: [[52, 38]], head: { turn: 0.7 - us * 0.5, lid: lerp(0.34, -0.05, us), lookY: dn * 1.6, lookX: -dn * 0.2, browL: us * 1.8 + dn * 0.6, browR: 0.5 + us * 1.5 + dn * 0.6, smile: T < 0.62 ? 1.2 : 0, oh: us } });
  tray(g, X, Y, s, false);
  // one drop
  if (t > 0.56) { const u = t - 0.56, y = Y + (-20 + Math.min(44, u * 44)) * s, x = X + 40 * s, r = 21 * ease(t, 0.56, 0.2); if (u > 0.2) line(g, `M${x} ${Y - 20 * s}V${y}`, 11, RED, 'round'); fill(g, `M${x} ${y - r * 2.1}Q${x + r * 1.3} ${y - r * 0.3} ${x + r} ${y + r * 0.4}A${r} ${r} 0 1 1 ${x - r} ${y + r * 0.4}Q${x - r * 1.3} ${y - r * 0.3} ${x} ${y - r * 2.1}Z`, RED); }
  const off = ease(T, 0.62, 0.2); ownHand(g, X + (52 + 158) * s + off * 52, Y + (y1 + 26) * s + off * 210, 0.08 + off * 0.5, 1.6, 1060, 2080);
};
// ---------------------------------------------------------------- 19: over he goes
S3.plank = (g, t) => {
  const f = clamp((t - 0.2) / 0.62), fall = f * f * f * 1.7, jolt = t > 0.82 && t < 0.98 ? 9 : 0; wallM(g); shelf(g); g.save(); g.translate(0, jolt);
  glass(g, () => { at(g, MX - 104, 1500, -fall, 1, () => { if (f < 1) at(g, 0, -436, 0, 0.98, () => seated(g, 0, 0, 1, { chair: false, gone: [[52, 40, -20, 40]], head: { lid: -0.05, browL: 1.8, browR: 2, smile: 0, oh: 1, over: (gg) => { line(gg, 'M42 -20V4', 6, RED, 'round'); fill(gg, 'M42 -4Q58 16 50 26A11 11 0 0 1 34 26Q26 16 42 -4Z', RED); } } })); }); });
  kissed(g); rim(g); g.restore();
  if (f < 1) at(g, MX - 96, 2300, -fall, 1, () => at(g, 0, -500, 0, 1.34, () => { cape(g); behind(g, GOLD); fill(g, 'M-92 2Q0 40 92 2L98 46Q0 86 -98 46Z', CREAM); }));
};
const peeled = (g, bit) => { const E = 'M-54 -34Q-52 -130 0 -138Q52 -130 54 -34Q48 24 0 26Q-48 24 -54 -34Z'; g.save(); if (bit) for (const [x, y, r] of [[-34, -124, 27], [2, -130, 32], [38, -120, 28]]) { const p = new Path2D(); p.rect(-300, -300, 600, 600); p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2); g.clip(p, 'evenodd'); } fill(g, E, CREAM); clip(g, E, () => { fill(g, 'M10 -144Q34 -84 14 30H70V-144Z', GOLD); line(g, E, 6, GOLD); if (bit) { disc(g, 0, -84, 37, BLACK); disc(g, 0, -84, 31, GOLD); } }); g.restore(); };
S3.eats = (g, t) => {
  const T = twos(t), own = T > 0.5, up = ease(T, 0.86, 0.16), bit = T > 1.06, ch = bit ? Math.sin((T - 1.06) * 15) : 0; room(g);
  // the empty chair, and the other two, looking at the floor
  at(g, 520, 1480, 0, 1.12, () => empty(g)); waiter(g, 'buttons', 170, 820, 1.02, false, { H: null, H2: null, nod: 0.2, face: { lid: 0.3, lookY: 1, brow: 1.3 } }); waiter(g, 'lather', 40, 1010, 1.04, false, { H: [142, 160], a: -0.8, grip: 'hold', over: brush, nod: 0.2, face: { lid: 0.3, lookY: 1, brow: 1.3 } });
  const dn = bit ? ease(T, 1.14, 0.12) : 0, W = up > 0 ? [lerp(600, 646, up) - dn * 34, lerp(1360, 1062, up) + dn * 58] : null;
  waiter(g, 'egg', 870, 990, 1.74, true, { H: [116, 236], a: -0.1, grip: 'open', H2: W ? [(870 - W[0]) / 1.74, (W[1] - 990) / 1.74] : null, a2: lerp(-1.5, -1.92, up) + dn * 0.2, grip2: 'hold', nod: own ? 0.18 * (1 - up) + ch * 0.02 : 0.12, over2: (gg) => at(gg, 78, 2, Math.PI / 2, [-0.94, 0.94], () => peeled(gg, bit)),
    face: { mouth: bit ? 'flat' : up > 0.3 ? 'open' : 'flat', lid: bit ? 0.55 + 0.25 * Math.max(0, ch) : own ? 0.5 : 0.2, look: own ? 0.3 : 0.9, lookY: own ? 1 : 0.6, brow: own ? 0.7 : 1.4 } });
  at(g, 566, 1374, 0, 1.28, () => { if (!up) egg(g, 0, 0, false, 0); else { fill(g, 'M-58 -62H58Q54 0 16 6V20H46V36H-46V20H-16V6Q-54 0 -58 -62Z', BLACK); rect(g, -40, -48, 8, 26, CREAM); oval(g, 0, -62, 58, 13, GOLD); } });
};
// ---------------------------------------------------------------- 20: her day off
S3.end = (g, t) => {
  const T = twos(t), drop = clamp((t - 0.95) / 0.5), pull = ease(t, 3.06, 0.34), foot = ease(T, 2.74, 0.22) * (1 - ease(T, 3.52, 0.24)), up = ease(T, 3.84, 0.2), bit = T > 4.3, ch = T - 4.3, chew = bit && ch < 1.0 ? Math.abs(Math.sin(ch * 9)) : 0;
  Kt.room(g, { shut: pull, city: { drop, sag: ease(t, 0.45, 0.3), day: drop > 0.45, hats: t - 1.5, home: t - 1.25 } }); Kt.calendar(g, 828, 474, 0.9);
  Kt.feetUp(g, T, { knife: T < 2.6 ? Math.sin(T * 6.4) : 0, butter: clamp(0.35 + T * 0.14, 0, 0.85), foot, pull: ease(T, 3.06, 0.34), bite: up, bitten: bit, face: bit ? { mouth: 'chew', chew, lid: ch > 1.1 ? 0.86 : 0.7 } : T > 4.08 ? { mouth: 'open', lid: 0.6 } : {} }); Kt.table(g);
};
