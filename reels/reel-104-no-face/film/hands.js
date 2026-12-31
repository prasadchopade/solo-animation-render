// hands.js: hands drawn for one moment each, laid over a figure where its wrists are. Picture pixels.
import { shape, inside, cut, at, fam, palette } from './flat.js';

export const HIS = { skin: fam('#d8a37c', '#a06b56', '#6b4335', '#e6b48d'), paper: fam('#fffdf0', '#b9b09a', '#8a826e') };

// four fingers laid over the edge of a sheet, the back of the hand behind them. Local: x runs along the fingers, the
// origin is the wrist; up: -1 if the thumb's side is up in the picture
function overEdge(g, s, o = {}) {
  const h = 15.5, L = [50, 57, 55, 44], x0 = 40;
  const back = o.short ? [[18, -14], [22, -26], [34, -32], [50, -32], [60, -20], [60, 24], [48, 33], [32, 32], [20, 20], [16, 2]] : [[-16, -21, 1], [6, -25], [30, -31], [50, -32], [60, -20], [60, 24], [48, 33], [26, 29], [4, 22], [-16, 19, 1]]; shape(g, back, s.a); inside(g, back, () => { shape(g, [[-20, 8, 1], [10, 10], [34, 16], [62, 12], [70, 50, 1], [-20, 50, 1]], s.b); cut(g, [[40, -24], [47, -15], [44, -6]], 3.2, s.b, { a: 0.4, b: 0 }); cut(g, [[40, -8], [47, 1], [44, 9]], 3.2, s.b, { a: 0.4, b: 0 }); });
  for (let i = 3; i >= 0; i--) { const y = -31 + i * h, l = L[i], d = (o.drop ?? 5) + i * 1.1, F = [[x0 - 6, y, 1], [x0 + 16, y - 2.5], [x0 + l * 0.62, y - 0.5 + d * 0.35], [x0 + l * 0.94, y + 2 + d], [x0 + l, y + h * 0.56 + d], [x0 + l * 0.92, y + h * 0.98 + d], [x0 + l * 0.58, y + h + d * 0.4], [x0 + 14, y + h + 1], [x0 - 6, y + h, 1]];
    shape(g, F, s.a); inside(g, F, () => shape(g, [[x0 - 10, y + h * 0.60, 1], [x0 + 20, y + h * 0.56], [x0 + l * 0.62, y + h * 0.62 + d * 0.4], [x0 + l + 8, y + h * 0.66 + d, 1], [x0 + l + 8, y + h * 2 + d, 1], [x0 - 10, y + h * 2, 1]], s.b));
    if (i < 3) cut(g, [[x0 + 2, y + h], [x0 + l * 0.5, y + h + d * 0.36], [x0 + l * 0.9, y + h + d]], 3.0, s.c, { a: 0.5, b: 0.1 }); shape(g, [[x0 + l - 11, y + h * 0.24 + d], [x0 + l - 3, y + h * 0.34 + d], [x0 + l - 3, y + h * 0.62 + d], [x0 + l - 11, y + h * 0.58 + d]], s.h); }
}
// an ear, seen from the side. Origin: the middle of it; 100 units tall
function ear(g, s, base) {
  const E = [[-8, 44], [-24, 20], [-30, -12], [-22, -40], [0, -52], [24, -42], [32, -14], [24, 14], [10, 28], [6, 44]]; shape(g, E, s.b); inside(g, E, () => shape(g, [[34, -30, 1], [20, 20], [4, 50, 1], [50, 60, 1], [60, -40, 1]], s.c));
  cut(g, [[-12, 14], [-16, -14], [-6, -34], [12, -34], [20, -16]], 8, s.c, { a: 0.2, b: 0.2, peak: 0.6 }); cut(g, [[-6, 20], [6, 6], [4, -10], [-4, -14]], 9, s.c, { a: 0.1, b: 0.5, peak: 0.6 });
}
// his two hands on an open newspaper, and the ear his mask hangs from. p: { n, f: [wrist, the edge he holds] near and far, ear, jaw }
export function paperHands(g, lit, p, o = {}) {
  const c = palette(HIS, lit);
  at(g, [p.f[1][0] - 40, p.f[1][1] + 4], -0.06, [1.05, 1.05], () => overEdge(g, c.skin, { drop: 4, short: 1 }));
  at(g, [p.n[1][0] + 90, p.n[1][1] - 8], -0.02, [-1.30, 1.30], () => overEdge(g, c.skin, { drop: 6 }));
  at(g, p.ear, 0.16, 0.74, () => ear(g, c.skin)); cut(g, [[p.ear[0] - 16, p.ear[1] - 26], [p.ear[0] - 25, p.ear[1] + 6], [p.jaw[0], p.jaw[1]]], 4.5, '#a9c6cb', { a: 1, b: 1 });
}
