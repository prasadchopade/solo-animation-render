// nightface.js: three in the morning, seen by the thing on the ceiling. It's the woman from the mirror: the same outline, the
// same hair, the same pyjamas (her.js, mirror.js), only this time there's somebody in there. She hasn't slept for three nights.
// A warm light from her open door on our right, the window on our left. Picture pixels.
import { shape, poly, oval, inside, cut, at, L2, mixc, fam, palette } from './flat.js';
import { eye, mouth } from './faces.js';
import { finger } from './medic.js';
import { FACE, hairBack, hairFront } from './her.js';
import { sleeve } from './mirror.js';

const N = { lit: '#e0a477', hi: '#f4c391', shade: '#a86f59', deep: '#64393a', line: '#24161b', white: '#f1e4d2', whiteS: '#b7a39b', iris: '#5b4326', pupil: '#140d10', glint: '#fff6e2', lipU: '#a85550', lipL: '#c97866', inside: '#3a1419', teeth: '#e6d6c2', tongue: '#9a4a4a', hairD: '#2f1c18' };
const SK = { a: N.lit, b: N.shade, c: N.deep, h: N.hi };                                                      // her hands: the one skin, in its two tones
const PJ = palette({ hair: fam('#6e4531', '#40281f', '#2a1814', '#936043'), pj: fam('#e6cda2', '#9b93a0', '#6d6679', '#f3dfba'), str: fam('#5b7191', '#3b4a6b', '#28324c'), cord: fam('#f3e2c0', '#a9a3b4', '#7d7890') }, 1);
const PJS = palette({ pj: fam('#a39cab', '#6f6a86', '#4a4662', '#b9b1bd'), str: fam('#43506f', '#2d3652', '#1d2439'), cord: fam('#b9b2bf', '#8a859d', '#5d5873') }, 1);

// a as in faces.js, plus squint 0..1 (the lower lids come up), flare (nostrils), red 0..1 the lamp on the alarm
const HK = 1.66, HY = -42, F = FACE.map(([x, y]) => [x * HK, y * HK + HY]);
function face(g, a) {
  const c = N; at(g, [540, 1000], (a.tilt || 0) * 0.07, 1.10, () => { g.translate(-540, -1000); g.translate(540 + (a.x || 0), 892 + (a.y || 0) + (a.nod || 0) * 12);
    at(g, [0, HY], 0, HK, () => hairBack(g, PJ, { open: 1 }));
    for (const P of [[[-60, -352], [-96, -404], [-146, -416]], [[40, -372], [58, -424], [112, -440]], [[196, -290], [258, -316], [304, -292]], [[-226, -214], [-282, -240], [-326, -214]], [[254, 60], [300, 76], [316, 116]], [[-256, 40], [-304, 60], [-318, 104]]]) cut(g, P, 17, P[0][0] < 0 ? PJ.hair.a : PJ.hair.b, { a: 1, b: 0, peak: 0.08 });
    // her neck, going down into the collar
    shape(g, F, c.lit); inside(g, F, () => {
      shape(g, [[-60, -330, 1], [-44, -230], [-58, -150], [-30, -104], [-52, -44], [-34, 8], [-58, 64], [-34, 116], [-42, 160], [-18, 240, 1], [-240, 240, 1], [-240, -330, 1]], c.shade);                       // the side away from the door
      shape(g, [[168, -10], [132, 4], [86, 30], [66, 60], [84, 88], [126, 78], [164, 40]], mixc(c.lit, '#db6455', 0.20)); shape(g, [[-168, -6], [-128, 8], [-88, 36], [-72, 64], [-92, 90], [-130, 78], [-166, 40]], mixc(c.shade, '#a8433f', 0.18));      // warm cheeks
      const s = a.squint || 0; shape(g, [[126, -34], [84, -8 + 6 * s], [42, -16 + 4 * s], [32, -34], [54, -28], [92, -28]], mixc(c.lit, '#8c4a5c', 0.30)); shape(g, [[-126, -32], [-84, -6 + 6 * s], [-42, -14 + 4 * s], [-32, -32], [-54, -26], [-92, -26]], mixc(c.shade, '#4a2438', 0.32));                 // no sleep
      const k = a.knit || 0; if (k > 0.3) for (const [q, x] of [[-1, -11], [1, 10]]) cut(g, [[x, -132], [x - q * 3, -114], [x + q * 1, -96]], 8 * Math.min(1.1, k), q > 0 ? c.shade : c.deep, { a: 0.1, b: 0.2 }); });
    // a small nose
    const fl = 1 + 0.14 * (a.flare || 0); shape(g, [[14, -70], [-4, -72], [-20, -30], [-30 * fl, 18], [-24 * fl, 36], [-4, 44], [18, 40], [30 * fl, 26], [22, 4], [16, -24]], c.lit); shape(g, [[-2, -76], [-18, -74], [-26, -30], [-42, 22], [-52, 48], [-34, 50], [-24, 38], [-6, 43], [-10, 16], [-6, -20]], c.shade); shape(g, [[29 * fl, 29], [15, 39], [-4, 43], [-27 * fl, 36], [-15, 52], [8, 52]], c.deep); shape(g, [[9, -38], [2, -40], [-2, 4], [2, 21], [11, 17]], c.hi);
    eye(g, c, { x: 78, y: -62, w: 96, s: 1, h: 0.46, lash: 0.15, iris: 0.245 }, a); eye(g, { ...c, white: '#d8c6b8', whiteS: '#95808a' }, { x: -78, y: -62, w: 96, s: -1, h: 0.46, lash: 0.15, iris: 0.245 }, a);
    if (a.squint > 0.2 && (a.lid ?? 1) > 0.2) for (const q of [-1, 1]) cut(g, [[q * 40, -42], [q * 80, -34 - 8 * a.squint], [q * 118, -46]], 8 * a.squint, q > 0 ? mixc(c.lit, c.shade, 0.6) : mixc(c.shade, c.deep, 0.4), { a: 0.1, b: 0.1 });
    if ((a.smile || 0) > 0.25) for (const q of [-1, 1]) cut(g, [[q * 138, -60], [q * 156, -58]], 4 * a.smile, q > 0 ? c.shade : c.deep, { a: 0.7, b: 0 });
    const kn = a.knit || 0, up = -26 * (a.up || 0), w = a.worry || 0; for (const q of [-1, 1]) cut(g, [[q * (27 - 8 * kn), -112 + up * 0.7 + 26 * kn - 16 * w], [q * 66, -134 + up + 8 * kn - 2 * w], [q * 108, -140 + up - 6 * kn], [q * 142, -118 + up * 0.8 - 4 * kn]], 21, c.hairD, { a: 0.78, b: 0.08, peak: 0.34, n: 8 });
    { const z = a.smile || 0, m = 5 * z + 4 * (a.sneer || 0); if (m > 0.6) { cut(g, [[48, 54], [66 + 4 * z, 80], [72 + 8 * z, 108 - 6 * z]], m, c.shade, { a: 0.1, b: 0 }); cut(g, [[-48, 54], [-66 - 4 * z, 80], [-72 - 8 * z, 108 - 6 * z]], m, c.deep, { a: 0.1, b: 0 }); } }
    mouth(g, c, { x: 0, y: 122, w: 58, top: 0.26, bot: 0.38 }, a); if ((a.frown || 0) > 0.05) for (const q of [-1, 1]) cut(g, [[q * 54, 121], [q * 65, 129 + 6 * a.frown]], 6 * a.frown, q > 0 ? c.shade : c.deep, { a: 0.8, b: 0 }); oval(g, 88, 82, 5.6, 5.6, c.deep);
    at(g, [0, HY], 0, HK, () => hairFront(g, PJ, { mess: 1 }));
    if (a.red > 0.01) { g.globalAlpha = 0.40 * a.red; shape(g, F, '#ff2a12'); g.globalAlpha = 1; } });
}
// a hand coming up at us. p the middle of the palm, r its turn, k its size, side: +1 the thumb's on our right. curl 0..1 the fingers close
function bigHand(g, h, p, r, k, side, curl = 0) { at(g, p, r, [k * side, k], () => { const q = curl; const nail = q > 0.5 ? 1 : 0; finger(g, h, [46, 10], [84, -24 - 8 * q], [96 - 40 * q, -72 - 6 * q], 31, 25, { gap: 0, nail }); const PM = [[-34, 66], [-50, 26], [-50, -34], [-24, -54], [20, -56], [46, -40], [54, 8], [36, 62], [2, 74]]; shape(g, PM, h.a); inside(g, PM, () => { shape(g, [[-60, -60, 1], [-22, -30], [-30, 20], [-14, 96, 1], [-90, 96, 1]], h.b); cut(g, [[34, 4], [14, 18], [2, 50]], 5, h.b, { a: 0.1, b: 0.1 }); });
  for (const [x, l, a0, w] of [[-37, 78, -0.20, 26], [-12, 98, -0.06, 29], [14, 100, 0.06, 29], [37, 86, 0.20, 27]]) { const s = Math.sin(a0), c = Math.cos(a0), m = l * (1 - 0.35 * q), J = [x + s * m * 0.52, -44 - c * m * 0.52], Z = [x + s * m * (1 - 0.4 * q) + 8 * q, -44 - c * m * (1 - 0.35 * q)]; finger(g, h, [x, -42], J, Z, w, w * 0.84, { gap: 0, nail }); } }); }
// the cover, seen from inside: it has come away into her hand. on 0.6 .. 0
const LIDAT = (on) => ({ x: L2([842, 440], [540, 880], on), s: 0.36 + 1.02 * on, sq: 0.62 + 0.38 * on });
function cover(g, on, turn) { const { x, s, sq } = LIDAT(on); at(g, x, turn, [s, s * sq], () => { oval(g, 0, 0, 760, 760, '#d3c2a4'); oval(g, 26, 22, 690, 690, '#97887c'); oval(g, 0, 0, 640, 640, '#645961'); for (let i = 0; i < 12; i++) at(g, [0, 0], i / 12 * Math.PI * 2, 1, () => shape(g, [[-26, -560], [0, -580], [26, -560], [30, -330], [0, -306], [-30, -330]], '#2e252e')); }); }

// a: the face, and { cover 0.6..0, turn, body (shoulders, + is up), hl: [x, y, turn, size] the hand on our left, el: [x, y] its elbow, curl, grab 0..1 the battery }
export function above(g, a) {
  const c = N, sh = -34 * (a.body || 0) - 5 * (a.breath || 0), on = a.cover ?? 0;
  // the floor a long way down, and her door's light across it
  g.fillStyle = '#2a1b27'; g.fillRect(0, 0, 1080, 1920); for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#37212c' : '#3b242c'; g.fillRect(i * 118 - 40, 0, 112, 1920); } poly(g, [[1090, 40], [690, 380], [750, 1560], [1090, 1820]], '#6e3727'); poly(g, [[1090, 330], [850, 520], [884, 1330], [1090, 1480]], '#98502f'); for (let i = 0; i < 4; i++) { g.fillStyle = '#371c22'; g.fillRect(670 + i * 118, 0, 5, 1920); }
  // her: shoulders, stripes, the open collar
  const S1 = [540 - 214, 1236 + sh], S2 = [540 + 214, 1236 + sh], B = [[540 - 84, 1110 + sh * 0.6], [540 - 168, 1134 + sh], [540 - 246, 1186 + sh], [540 - 262, 1300 + sh * 0.5], [540 - 236, 1480], [540 - 206, 1700], [540 - 190, 1940, 1], [540 + 190, 1940, 1], [540 + 206, 1700], [540 + 236, 1480], [540 + 262, 1300 + sh * 0.5], [540 + 246, 1186 + sh], [540 + 168, 1134 + sh], [540 + 84, 1110 + sh * 0.6]];
  shape(g, B, PJ.pj.a); inside(g, B, () => { for (let i = -6; i <= 6; i++) { if (!i) continue; const q = i / 6; shape(g, [[540 + q * 262 - 12, 1080, 1], [540 + q * 262 + 12, 1080, 1], [540 + q * 224 + 10, 1520], [540 + q * 176 + 9, 1950, 1], [540 + q * 176 - 9, 1950, 1], [540 + q * 224 - 10, 1520]], PJ.str.a); } g.globalCompositeOperation = 'multiply'; shape(g, [[200, 1080, 1], [500, 1080, 1], [470, 1300], [512, 1480], [476, 1680], [500, 1950, 1], [200, 1950, 1]], '#837d9c'); g.globalCompositeOperation = 'source-over'; cut(g, [[540, 1330], [545, 1600], [541, 1940]], 9, PJ.cord.a, { a: 1, b: 1 }); for (const y of [1430, 1580, 1730]) { oval(g, 563, y + 2, 12, 11, PJ.pj.c); oval(g, 562, y, 11, 10, PJ.cord.a); } for (const q of [-1, 1]) cut(g, [[540 + q * 250, 1410], [540 + q * 170, 1442], [540 + q * 96, 1428]], 8, PJ.pj.c, { a: 0.8, b: 0, peak: 0.1 }); });
  shape(g, [[540 - 96, 1010, 1], [540 + 96, 1010, 1], [540 + 92, 1120], [540 + 70, 1220], [540, 1336, 1], [540 - 70, 1220], [540 - 92, 1120]], c.shade); shape(g, [[540 - 96, 1010, 1], [540 + 96, 1010, 1], [540 + 92, 1096], [540, 1150], [540 - 92, 1096]], mixc(c.shade, c.deep, 0.55)); shape(g, [[540 + 24, 1140], [540 + 90, 1104], [540 + 90, 1140], [540 + 68, 1220], [540 + 2, 1332, 1], [540 + 30, 1220]], c.lit);
  for (const q of [-1, 1]) { const L = [[540 + q * 82, 1092 + sh * 0.6], [540 + q * 168, 1128 + sh], [540 + q * 172, 1196 + sh, 1], [540 + q * 128, 1206 + sh * 0.6], [540 + q * 140, 1234, 1], [540 + q * 66, 1296], [540, 1342, 1], [540 + q * 46, 1220]]; shape(g, L, q > 0 ? PJ.pj.h : PJS.pj.h); cut(g, [L[2], L[3], L[4], L[5], L[6]].map(([x, y]) => [x, y]), 6, q > 0 ? PJ.cord.a : PJS.cord.b, { a: 1, b: 1 }); }
  face(g, a);
  // the hand with the cover in it: behind the cover, all but the thumb
  const { x: lx, s, sq } = LIDAT(on), hr = [lx[0] + 46, lx[1] + 760 * s * sq * 0.93 + 58], EL = [Math.min(985, hr[0] + 62), L2([0, hr[1]], [0, S2[1]], 0.60)[1]], W2 = [hr[0] + 4, hr[1] + 104];
  sleeve(g, S2, EL, W2, [156, 146, 122], PJ, { lit: 1, light: [[-0.25, 1], [-0.25, 1]] }); at(g, hr, 0.04, 1.28, () => { shape(g, [[-40, 90, 1], [-52, 28], [-46, -30], [-14, -56], [30, -50], [54, -4], [50, 46], [40, 90, 1]], SK.a); shape(g, [[-52, -20], [-20, -4], [-30, 40], [-18, 90, 1], [-44, 90, 1], [-54, 28]], SK.b); }); cover(g, on, a.turn || 0); at(g, hr, 0.04, 1.28, () => finger(g, SK, [-26, 14], [-22, -46], [2, -92], 37, 31, { gap: 0 }));
  // the other arm, all the way from her shoulder
  const hl = a.hl || [160, 700, -0.2, 1.3], el = a.el || [112, 1010], kk = hl[3], W0 = [hl[0] - Math.sin(hl[2]) * 48 * kk, hl[1] + Math.cos(hl[2]) * 48 * kk], dE = [el[0] - W0[0], el[1] - W0[1]], dl = Math.hypot(...dE) || 1, W1 = [W0[0] + dE[0] / dl * 6 * kk, W0[1] + dE[1] / dl * 6 * kk];
  bigHand(g, SK, [hl[0], hl[1]], hl[2], kk, 1, a.curl || 0); sleeve(g, S1, el, W1, [156, 150, Math.max(104, 96 * kk)], PJS, { lit: 1, dim: 1, light: [[-1, 0.25], [-1, 0.25]] });
  if (a.grab > 0) at(g, [hl[0], hl[1]], hl[2], kk, () => { at(g, [30, -112], 0.10, 1, () => { poly(g, [[-36, -58], [32, -64], [38, 36], [-30, 42]], '#d8982f'); poly(g, [[-36, -58], [32, -64], [34, -30], [-34, -24]], '#2d2833'); poly(g, [[-28, -80], [-11, -81], [-10, -60], [-27, -59]], '#ddd4ca'); poly(g, [[6, -84], [25, -85], [26, -64], [7, -63]], '#ddd4ca'); }); finger(g, SK, [50, 2], [78, -52], [44, -92], 32, 26, { gap: 0 }); finger(g, SK, [-34, -40], [-46, -92], [-6, -112], 28, 24, { gap: 0 }); });
  if (a.red > 0.01) { g.globalAlpha = 0.20 * a.red; g.fillStyle = '#ff2a12'; g.fillRect(0, 0, 1080, 1920); g.globalAlpha = 1; }
}
