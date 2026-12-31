// her.js: the woman, drawn. The same head whether there's a face on it or not. Her own units: at the mirror one unit is one
// pixel; everywhere else she's drawn at the size the room makes her.
import { shape, poly, oval, inside, cut, at, bend, limb, fam, palette, mixc, L2, rot2 } from './flat.js';

export const HER = {
  skin: fam('#f6bd92', '#bf7450', '#8a4a34', '#ffdcb4'), hair: fam('#6b4230', '#38211a', '#23130f', '#8f5c3e'),
  pj: fam('#f4eedb', '#8fb0ab', '#51777a', '#fffaea'), str: fam('#4a86a6', '#2c566b', '#1d3c4c', '#5b9abb'), cord: fam('#fffdf2', '#c9dcd6', '#8fb0ab'),
  coat: fam('#3f5d94', '#233657', '#16233b', '#5676ad'), scarf: fam('#e2402c', '#99261f', '#661614', '#ff6a4a'), hat: fam('#5d7c84', '#34494f', '#223237', '#7a9aa0'), boot: fam('#5a3a2c', '#2f1f1a', '#1c1210'),
};
// the same skin as the sculpted figure once the room has lit it
export const HANDS = { skin: fam('#dca47b', '#a86f5a', '#6d4336', '#ecbd95'), cord: HER.cord };
export const VEIL = '#8296ac';                                       // striped cloth in shade: laid over both colours at once

// ------------------------------------------------------------------ the head from the front. Origin: the middle of the face; 107 across to the cheek, 160 down to the chin
export const FACE = [[0, 162], [36, 156], [68, 126], [90, 78], [104, 16], [106, -44], [98, -100], [70, -140], [0, -156], [-70, -140], [-98, -100], [-106, -44], [-104, 16], [-90, 78], [-68, 126], [-36, 156]];
const EDGE = (s) => [[(30) * s, -190], [44 * s, -120], [52 * s, -40], [50 * s, 30], [40 * s, 92], [22 * s, 142], [6 * s, 190]];
export function hairBack(g, c, o = {}) {
  const w = o.swing || 0; shape(g, [[-6, -206], [-72, -198], [-122, -160], [-146, -98], [-153, -20], [-160 + w * 0.4, 56], [-166 + w * 0.8, 128], [-160 + w, 176, 1], [-138 + w, 190], [-126 + w, 214, 1], ...(o.open ? [[-102, 190], [-92, 140], [-70, 100], [70, 100], [92, 140], [98 + w, 194]] : [[-100, 196], [-60, 186], [60, 186], [96 + w, 200]]), [118 + w, 222, 1], [136 + w, 190], [164 + w, 184, 1], [164 + w * 0.8, 126], [157 + w * 0.4, 44], [149, -40], [138, -112], [106, -172], [50, -204]], c.hair.b);
  inside(g, [[60, 40, 1], [180, -40, 1], [190, 230, 1], [40, 230, 1]], () => shape(g, [[96, -20], [157 + w * 0.4, 44], [164 + w * 0.8, 126], [164 + w, 184, 1], [136 + w, 190], [118 + w, 222, 1], [84 + w, 150]], c.hair.c));
}
export function hairFront(g, c, o = {}) {
  const w = o.swing || 0, m = o.mess ?? 1;
  const left = [[-30, -190, 1], [-60, -156], [-90, -108], [-103, -50], [-108, 12], [-116 + w * 0.5, 82], [-112 + w * 0.9, 140], [-122 + w, 210, 1], [-140 + w, 186], [-162 + w, 178, 1], [-164 + w * 0.8, 120], [-158 + w * 0.4, 48], [-151, -40], [-136, -122], [-98, -182], [-52, -204]];
  const right = [[-30, -190, 1], [20, -170], [62, -134], [90, -84], [104, -16], [111 + w * 0.5, 58], [108 + w * 0.9, 130], [116 + w, 218, 1], [138 + w, 188], [164 + w, 184, 1], [163 + w * 0.8, 122], [157 + w * 0.4, 42], [150, -50], [135, -132], [96, -184], [44, -207], [2, -205]];
  shape(g, right, c.hair.b); shape(g, left, c.hair.a);
  inside(g, left, () => { shape(g, [[-30, -190, 1], [-74, -162], [-112, -104], [-130, -36], [-135, 40], [-134 + w * 0.6, 110], [-126 + w, 214, 1], [-88 + w, 220, 1], [-90, 60], [-84, -60], [-50, -140]], c.hair.b); cut(g, [[-72, -192], [-118, -140], [-142, -70], [-149, 14]], 13, c.hair.h, { a: 0, b: 0, peak: 0.5 }); cut(g, [[-122, 20], [-140, 90], [-150 + w, 160]], 7, c.hair.b, { a: 0, b: 0.3 }); });
  inside(g, right, () => { shape(g, [[-16, -202, 1], [40, -192], [92, -152], [120, -98], [130, -30], [110, -84], [74, -134], [26, -172]], c.hair.a); cut(g, [[112, -40], [131, 40], [130 + w * 0.6, 120], [120 + w, 200]], 9, c.hair.c, { a: 0, b: 0.2 }); });
  if (m) {                                                                                     // slept on: a tuft that stands up, two locks that have come loose
    shape(g, [[8, -200, 1], [22, -224], [44, -244, 1], [42, -222], [62, -232, 1], [60, -212], [74, -196, 1]], c.hair.b); cut(g, [[24, -206], [34, -224], [44, -242]], 7, c.hair.a, { a: 1, b: 0, peak: 0.1 });
    cut(g, [[-28, -184], [-6, -138], [6, -96], [2, -58]], 9 * m, c.hair.b, { a: 1, b: 0, peak: 0.12 }); cut(g, [[-26, -188], [14, -150], [38, -112], [46, -78]], 6 * m, c.hair.a, { a: 1, b: 0, peak: 0.12 });
    for (const [x, y, a, l, k] of [[-108, -168, -2.7, 26, 7], [102, -176, -0.5, 28, 7], [-158, 60, 2.8, 24, 7], [160, 70, 0.4, 26, 7]]) cut(g, [[x, y], [x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6], [x + Math.cos(a + 0.4) * l, y + Math.sin(a + 0.4) * l]], k, x < 0 ? c.hair.a : c.hair.b, { a: 1, b: 0, peak: 0.05 });
  }
}
// blank: skin, one edge of light, nothing else
export function blankHead(g, c, o = {}) {
  const sun = o.sun ?? 1; hairBack(g, c, { ...o, open: 1 });
  shape(g, FACE, c.skin.b); inside(g, FACE, () => { shape(g, [...EDGE(sun).map((p) => p), [-200 * sun, 200, 1], [-200 * sun, -200, 1]], c.skin.a); if (o.life !== 0) { shape(g, [[-112, 6], [-84, 2], [-46, 26], [-22, 62], [-30, 82], [-58, 84], [-92, 64]], mixc(c.skin.a, '#d9765c', 0.17)); inside(g, [...EDGE(sun), [200 * sun, 200, 1], [200 * sun, -200, 1]], () => shape(g, [[112, 6], [86, 2], [56, 26], [36, 60], [50, 80], [80, 74], [104, 48]], mixc(c.skin.b, '#a8503c', 0.16))); }
    shape(g, [[-100, -64], [-86, -112], [-58, -132], [-70, -66], [-76, 16], [-66, 88], [-50, 126], [-72, 110], [-92, 62], [-102, 6]], c.skin.h); at(g, [11, 10], 0, 1, () => shape(g, [[-24, -188, 1], [-58, -152], [-88, -104], [-102, -50], [-107, 12], [-112, 82], [-108, 146], [-100, 204, 1], [-190, 200, 1], [-190, -200, 1]], c.skin.b)); at(g, [4, 12], 0, 1, () => shape(g, [[-24, -188, 1], [22, -164], [66, -124], [93, -72], [104, -10], [109, 62], [180, 60, 1], [180, -240, 1], [-24, -240, 1]], c.skin.b)); });
  if (o.life !== 0) { cut(g, [[-88, -58], [-74, -14], [-70, 28], [-80, 70]], 5, mixc(c.skin.a, '#a9573f', 0.55), { a: 0, b: 0 }); cut(g, [[-70, -40], [-60, -6], [-60, 22]], 3.6, mixc(c.skin.a, '#a9573f', 0.45), { a: 0, b: 0 }); cut(g, [[-96, 4], [-78, 10], [-64, 8]], 3, mixc(c.skin.a, '#a9573f', 0.4), { a: 0, b: 0 }); oval(g, 52, 66, 4.6, 4.6, c.skin.c); cut(g, [[-26, 146], [2, 151], [30, 145]], 4.5, mixc(c.skin.a, c.skin.b, 0.8), { a: 0, b: 0 }); }
  hairFront(g, c, o);
}

// ------------------------------------------------------------------ hands. Origin: the wrist; they point up; one unit is one pixel at the mirror
// round the toothbrush: the backs of four fingers, the thumb lying along the handle. The brush goes off to the right
export function gripHand(g, c, fn) {
  const s = c.skin;
  shape(g, [[-34, 18, 1], [-44, -14], [-58, -52], [-60, -84], [-50, -112], [-30, -124], [-8, -130], [16, -130], [38, -124], [52, -108], [56, -82], [52, -58], [44, -34], [34, -8], [32, 18, 1]], s.b);                                 // the palm, in shade behind the fingers
  if (fn) fn();                                                                                                                                                                                                                       // the handle goes in here
  const thumb = [[32, -54], [43, -80], [51, -108], [64, -130], [80, -147], [92, -146], [94, -133], [84, -112], [74, -88], [64, -62], [48, -40]]; shape(g, thumb, s.a); inside(g, thumb, () => shape(g, [[52, -34], [66, -66], [75, -94], [88, -120], [97, -140], [122, -120], [80, -20]], s.b)); shape(g, [[75, -136], [83, -144], [90, -142], [90, -134], [83, -128], [77, -129]], s.h);
  const F = [[-60, -98, 25], [-34, -112, 27], [-6, -118, 28], [23, -112, 28]];                                                                                                                                                           // little finger … first finger
  F.forEach(([x, y, w], i) => { const h = [54, 62, 64, 58][i], P = [[x, y + 12], [x + 5, y - 2], [x + w * 0.5, y - 8], [x + w - 5, y - 2], [x + w, y + 12], [x + w + 1, y + h * 0.62], [x + w - 5, y + h], [x + w * 0.5, y + h + 6], [x + 5, y + h], [x - 1, y + h * 0.62]]; shape(g, P, s.a); inside(g, P, () => { shape(g, [[x + w * 0.62, y - 20, 1], [x + w * 0.74, y + h * 0.4], [x + w * 0.60, y + h * 0.72], [x + w * 0.2, y + h * 0.86], [x - 6, y + h, 1], [x + w + 12, y + h + 20, 1], [x + w + 12, y - 20, 1]], s.b); }); cut(g, [[x + w, y + 4], [x + w + 1, y + h * 0.5], [x + w - 3, y + h * 0.95]], 4.4, s.c, { a: 0.4, b: 0.2 }); });
}
// flat against a cheek: a long open hand seen from the back. m: -1 for the other one
export function cheekHand(g, c, o = {}) {
  const s = c.skin, sp = o.spread ?? 1, lit = o.lit ?? 1, W = 25, m = o.m ?? 1, X = (P) => P.map(([x, y, z]) => [x * m, y, ...(z ? [1] : [])]);                // m -1: the thumb on the other side, the light where it was
  const palm = X([[-34, 20, 1], [-44, -30], [-52, -76], [-48, -112], [46, -116], [50, -78], [40, -30], [32, 20, 1]]);
  const th = [[36, -30], [58, -58], [72, -88], [78, -112], [70, -122], [58, -112], [46, -92], [34, -74]]; shape(g, X(th), s.b);
  const fing = [[-38, -100, -0.20 * sp, 78, 0], [-14, -110, -0.07 * sp, 98, 1], [11, -112, 0.03 * sp, 104, 2], [35, -106, 0.14 * sp, 92, 3]];
  for (const [x, y, a, h, i] of fing) at(g, [x * m, y], a * m, 1, () => { const P = [[-W / 2, 20, 1], [-W / 2 - 1, -h * 0.5], [-W / 2 + 2, -h * 0.9], [0, -h - 4], [W / 2 - 2, -h * 0.9], [W / 2 + 1, -h * 0.5], [W / 2, 20, 1]]; shape(g, P, lit ? s.a : s.b); inside(g, P, () => { if (lit) shape(g, [[W * 0.16, -h - 20, 1], [W * 0.2, -h * 0.4], [W * 0.1, 30, 1], [W, 30, 1], [W, -h - 20, 1]], s.b); }); shape(g, [[-6, -h + 16], [-5, -h + 5], [0, -h + 1], [5, -h + 5], [6, -h + 16], [0, -h + 19]], lit ? s.h : s.a); void i; });
  shape(g, palm, lit ? s.a : s.b); inside(g, palm, () => { if (lit) shape(g, [[14, -130, 1], [22, -80], [10, -30], [6, 30, 1], [70, 30, 1], [70, -130, 1]], s.b); for (const [x, y] of [[-25, -106], [-1, -111], [24, -110]]) cut(g, [[x, y - 6], [x + 0.5, y + 14], [x + 1, y + 32]], 4, s.c, { a: 0.8, b: 0 }); });
}

// ------------------------------------------------------------------ at the mirror. Everything in picture pixels
// a: { stroke -1..1 the brush, hands 0..1 up to her cheeks, tilt, nod, turn, lean, shrug, breath, paste, drip, swing }
export function atMirror(g, lit, a = {}) {
  const c = palette(HER, lit), st = a.stroke || 0, h = a.hands || 0, br = a.breath || 0, sh = a.shrug || 0, ln = a.lean || 0, X = 540 + (a.x || 0), Z = 1 + 0.05 * ln, N = [X, 1238 + 30 * ln - 4 * br], C = [X + 40 * (a.tilt || 0) + 2.5 * st, 990 + 26 * ln + (a.nod || 0) * 14 - 3 * br], tl = (a.tilt || 0) * 0.22 + st * 0.012, shy = -34 * sh - 5 * br;
  const SL = [N[0] - 226, N[1] + 96 + shy], SR = [N[0] + 226, N[1] + 96 + shy];
  // the body: shoulders that slope, a V neck, stripes that follow it
  const T = [[N[0] - 62, N[1] - 34, 1], [N[0] - 118, N[1] + 6 + shy * 0.4], [N[0] - 196, N[1] + 36 + shy * 0.9], [N[0] - 252, N[1] + 78 + shy], [N[0] - 246, N[1] + 210], [N[0] - 214, N[1] + 330], [N[0] - 212, N[1] + 560, 1], [N[0] + 212, N[1] + 560, 1], [N[0] + 214, N[1] + 330], [N[0] + 246, N[1] + 210], [N[0] + 252, N[1] + 78 + shy], [N[0] + 196, N[1] + 36 + shy * 0.9], [N[0] + 118, N[1] + 6 + shy * 0.4], [N[0] + 62, N[1] - 34, 1], [N[0] + 6, N[1] + 178, 1]];
  // neck and the skin in the V
  const nk = [[N[0] - 50, C[1] + 96], [N[0] - 54, N[1] - 50], [N[0] - 78, N[1] - 14], [N[0] - 72, N[1] + 10, 1], [N[0] + 6, N[1] + 196, 1], [N[0] + 78, N[1] + 10, 1], [N[0] + 78, N[1] - 14], [N[0] + 54, N[1] - 50], [N[0] + 50, C[1] + 96]];
  const neck = () => { shape(g, nk, c.skin.b); inside(g, nk, () => { shape(g, [[N[0] - 90, N[1] - 34], [N[0] - 40, N[1] - 22], [N[0] - 16, N[1] + 26], [N[0] - 6, N[1] + 100], [N[0] + 6, N[1] + 200, 1], [N[0] - 100, N[1] + 200, 1]], c.skin.a); cut(g, [[N[0] - 52, N[1] + 6], [N[0] - 24, N[1] + 16], [N[0] - 2, N[1] + 30]], 7, c.skin.c, { a: 0, b: 0.3, peak: 0.7 }); cut(g, [[N[0] + 56, N[1] + 2], [N[0] + 30, N[1] + 14], [N[0] + 12, N[1] + 30]], 7, c.skin.c, { a: 0, b: 0.3, peak: 0.7 }); }); };
  const torso = () => { shape(g, T, c.pj.a, 0.8); inside(g, T, () => { for (let i = -11; i <= 11; i++) { const x = N[0] + 6 + i * 25 + 12, q = i / 11; g.beginPath(); trace2(g, [[x - 5 - q * 16, N[1] - 60], [x - 5, N[1] + 150], [x - 5 - q * 5, N[1] + 580]], [[x + 5 - q * 16, N[1] - 60], [x + 5, N[1] + 150], [x + 5 - q * 5, N[1] + 580]]); g.fillStyle = c.str.a; g.fill(); }
      g.globalCompositeOperation = 'multiply'; const V = lit ? VEIL : '#c3ced4';
      shape(g, [[N[0] + 40, N[1] - 60, 1], [N[0] + 62, N[1] + 90], [N[0] + 34, N[1] + 210], [N[0] + 52, N[1] + 360], [N[0] + 30, N[1] + 580, 1], [N[0] + 330, N[1] + 580, 1], [N[0] + 330, N[1] - 60, 1]], V);
      if (h < 0.5 && lit) shape(g, [[N[0] - 250, N[1] + 190], [N[0] - 120, N[1] + 96], [N[0] - 30, N[1] + 60, 1], [N[0] + 10, N[1] + 180], [N[0] - 60, N[1] + 300], [N[0] - 170, N[1] + 420], [N[0] - 260, N[1] + 470]], V);      // the arm's own shadow across her
      g.globalCompositeOperation = 'source-over'; }, 0.8);
    for (const q of [-1, 1]) cut(g, [[N[0] + q * 63, N[1] - 38], [N[0] + 6 + q * 33, N[1] + 72], [N[0] + 6 + q * 1, N[1] + 182]], 9, q < 0 ? c.cord.a : c.cord.b, { a: 1, b: 1 }); cut(g, [[N[0] + 6, N[1] + 178], [N[0] + 7, N[1] + 380], [N[0] + 5, N[1] + 570]], 7, c.cord.b, { a: 1, b: 1 }); for (const y of [226, 330, 434]) { oval(g, N[0] + 24, N[1] + y, 11, 11, c.pj.c); oval(g, N[0] + 22, N[1] + y - 2, 10, 10, c.cord.a); } };
  const sleeveO = { stripes: 5, stripe: c.str, sw: 0.40, veil: lit ? VEIL : '#c3ced4', cutc: c.pj.c, folds: 2 };
  g.save(); if (ln) { g.translate(540, 1240); g.scale(Z, Z); g.translate(-540, -1240); }
  at(g, C, tl, 1, () => hairBack(g, c, a)); neck(); torso();
  // the arm that isn't brushing
  const wr = L2([N[0] + 214, N[1] + 610], [C[0] + 120, C[1] + 178 - 16 * (a.up || 0)], h), A2 = { E: L2([N[0] + 296, N[1] + 372], [N[0] + 306 + 8 * (a.up || 0), N[1] + 330], h), W: wr };
  limb(g, SR, A2.E, A2.W, [112, 96, 104, 70], c.pj, { ...sleeveO, sun: -1, edge: 0.30 });
  at(g, C, tl, 1, () => blankHead(g, c, a));
  // the paste: a smear where a mouth would be
  const M = [C[0] + 8 + 20 * st - 96 * tl, C[1] + 92 + 2 * Math.cos(st * 3)];
  if ((a.paste ?? 1) > 0) { const k = a.paste ?? 1, w = c.cord; shape(g, [[M[0] - 36 * k, C[1] + 88], [M[0] - 14, C[1] + 80], [C[0] + 18, C[1] + 83], [C[0] + 44 * k, C[1] + 80], [C[0] + 50 * k, C[1] + 92], [C[0] + 26, C[1] + 103], [C[0] + 20, C[1] + 112 + 14 * (a.drip || 0)], [C[0] + 13, C[1] + 116 + 15 * (a.drip || 0)], [C[0] + 8, C[1] + 105], [M[0] - 18, C[1] + 101]], lit ? '#fffef6' : w.b); }
  const wl0 = [M[0] - 172, M[1] + 116 - 4 * st], wl = L2(wl0, [C[0] - 120, C[1] + 180 - 12 * (a.up || 0)], h), A1 = { E: L2([N[0] - 298 + 3 * st, N[1] + 322 - 3 * st], [N[0] - 306 - 8 * (a.up || 0), N[1] + 330], h), W: wl };
  limb(g, SL, A1.E, A1.W, [112, 98, 108, 70], c.pj, { ...sleeveO, sun: -1, edge: 0.30 });
  if (h < 0.5) at(g, [wl[0] + 4, wl[1] - 2], 0.42, 1.0, () => gripHand(g, c, () => { at(g, [0, 0], -0.42, 1, () => { const dx = M[0] - wl[0] - 4, dy = M[1] - wl[1] + 2, an = Math.atan2(dy + 62, dx + 18); at(g, [-18, -62], an, 1, () => { const L = Math.hypot(dx + 18, dy + 62); poly(g, [[-74, -5], [L - 34, -6], [L + 22, -7], [L + 22, 6], [L - 34, 5], [-74, 5]], lit ? '#f2c230' : '#a07c1c'); poly(g, [[-74, 1], [L + 22, 1], [L + 22, 6], [-74, 5]], lit ? '#c4921a' : '#7a5c14'); }); }); }));
  else at(g, [A1.W[0] + 2, A1.W[1]], 0.10, 1.0, () => cheekHand(g, c, { lit: 1, spread: 1 + 0.25 * (a.up || 0) }));
  if (h >= 0.5) at(g, [A2.W[0] - 2, A2.W[1]], -0.10, [-1.0, 1.0], () => cheekHand(g, c, { lit: 0, spread: 1 + 0.25 * (a.up || 0) }));
  g.restore();
}
const trace2 = (g, A, B) => { g.moveTo(...A[0]); g.quadraticCurveTo(...A[1], ...A[2]); g.lineTo(...B[2]); g.quadraticCurveTo(...B[1], ...B[0]); g.closePath(); };

// her hands and what's in them, laid over the figure. w: where the wrist is, m: where a mouth would be (picture pixels), k: size
export function brushing(g, lit, o) {
  const c = palette(HANDS, lit), { w, m, k = 1 } = o, dr = o.drip || 0, st = o.stroke || 0, P = (o.paste ?? 1);
  if (P > 0) at(g, [m[0] - 20 * k * st, m[1]], 0, k, () => shape(g, [[-34 * P, 4], [-12, -7], [12, -5], [38 * P, -8], [46 * P, 4], [22, 13], [16, 22 + 16 * dr], [9, 26 + 18 * dr], [4, 15], [-18, 11]], lit ? '#fffdf4' : '#d5dfda'));
  at(g, w, 0.40, k, () => gripHand(g, c, () => at(g, [0, 0], -0.40, 1, () => { const dx = (m[0] - w[0]) / k, dy = (m[1] - w[1]) / k, q = rot2([-16, -66], 0.40), an = Math.atan2(dy - q[1], dx - q[0]); at(g, q, an, 1, () => { const L = Math.hypot(dy - q[1], dx - q[0]); shape(g, [[-74, -5, 1], [L - 62, -5.5], [L - 40, -4], [L - 26, -8.5], [L + 22, -9], [L + 30, -3], [L + 28, 6], [L + 20, 8.5], [L - 26, 8], [L - 40, 4], [L - 62, 5], [-74, 5, 1]], lit ? '#f4c430' : '#a8821e'); shape(g, [[-74, 1, 1], [L - 62, 1], [L - 40, 1], [L - 24, 2], [L + 29, 2, 1], [L + 20, 8.5], [L - 26, 8], [L - 40, 4], [L - 62, 5], [-74, 5, 1]], lit ? '#cb981c' : '#7d5f15'); for (let i = 0; i < 5; i++) poly(g, [[L - 20 + i * 9, 7], [L - 13 + i * 9, 7], [L - 13.5 + i * 9, 17], [L - 19.5 + i * 9, 17]], lit ? '#fbfaf0' : '#c9d0cb'); }); })));
}
export function onCheeks(g, lit, o) { const c = palette(HANDS, lit); at(g, o.l, 0.10 + (o.tl || 0), o.k || 1, () => cheekHand(g, c, { lit: 1, spread: o.spread })); at(g, o.r, -0.10 + (o.tr || 0), [-(o.k || 1), o.k || 1], () => cheekHand(g, c, { lit: 0, spread: o.spread })); }
