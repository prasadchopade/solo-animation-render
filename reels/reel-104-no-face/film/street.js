// street.js: three streets of front doors, one above the other on a hill, and one whole day going over them. The picture is
// drawn twice, in the sun and out of it; the mask says which: every hood, lamp post and tree throws its own shadow on the
// wall behind it, and they all swing round together as the sun goes across. Picture pixels; one metre is about 106 of them.
import { shape, poly, oval, inside, cut, at, L2 } from './flat.js';

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), rgb = (v) => `rgb(${v.map((q) => Math.round(cl(q, 0, 255))).join(',')})`;
const key = (u, K) => { if (u <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (u < K[i][0]) { const t = (u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1].map((v, j) => v + (K[i][1][j] - v) * t); } return K[K.length - 1][1]; };
// the day. u: 0 early morning, 0.5 noon, 0.85 the sun low on the other side, 1 just after it has gone
export function day(u) {
  const az = (-64 + 134 * cl(u / 0.95)) * Math.PI / 180, el = (15 + 47 * Math.sin(Math.PI * cl(u / 0.98)) ** 1.2) * Math.PI / 180;
  return { u, sx: -Math.tan(az), sy: Math.tan(el) / Math.cos(az) * 0.9,                       // where the shadow of a point one unit in front of a wall falls on it
    L: key(u, [[0, [1.06, 0.95, 0.74]], [0.25, [1.08, 1.02, 0.92]], [0.6, [1.08, 1.02, 0.90]], [0.82, [1.14, 0.84, 0.56]], [1, [1.10, 0.70, 0.50]]]), S: key(u, [[0, [0.50, 0.58, 0.74]], [0.5, [0.56, 0.66, 0.80]], [0.82, [0.52, 0.46, 0.66]], [1, [0.40, 0.36, 0.56]]]),
    top: key(u, [[0, [142, 186, 204]], [0.4, [92, 160, 204]], [0.78, [128, 124, 176]], [1, [70, 58, 110]]]), low: key(u, [[0, [248, 222, 172]], [0.4, [206, 230, 234]], [0.78, [246, 178, 112]], [1, [206, 122, 128]]]),
    dusk: 1920 - 1900 * cl((u - 0.80) / 0.17), night: cl((u - 0.86) / 0.12) };
}

const W = '#efe6d2';
// houses, left to right, bottom street first. y: the pavement; top: the eaves
export const STREETS = [
  { y: 1690, eave: 392, houses: [{ x0: -30, x1: 372, col: '#c98654', door: 236, dc: '#2a5f7c', win: [[52, 150, 92, 118]], hood: 1 }, { x0: 372, x1: 728, col: '#e2d3ae', door: 470, dc: '#9a3527', win: [[590, 150, 92, 118]], hood: 1, up: -26 }, { x0: 728, x1: 1110, col: '#8fa39a', door: 936, dc: '#cf982a', win: [[772, 150, 92, 118]], hood: 1, up: 12 }] },
  { y: 1196, eave: 372, houses: [{ x0: -30, x1: 330, col: '#ddd6c2', door: 196, dc: '#a24230', win: [[40, 146, 84, 112]], hood: 1, up: 10 }, { x0: 330, x1: 706, col: '#6d8ba0', door: 556, dc: '#e6ddc8', win: [[384, 146, 84, 112]], hood: 1, up: -18 }, { x0: 706, x1: 1110, col: '#c08a72', door: 846, dc: '#2c5245', win: [[966, 146, 84, 112]], hood: 1 }] },
  { y: 716, eave: 350, houses: [{ x0: -30, x1: 360, col: '#c2a55c', door: 236, dc: '#43385a', win: [[54, 140, 82, 106]], hood: 1, up: -12 }, { x0: 360, x1: 740, col: '#e0d6bd', door: 480, dc: '#2c6f6c', win: [[608, 140, 82, 106]], hood: 1, up: 14 }, { x0: 740, x1: 1110, col: '#a86450', door: 908, dc: '#cdbb8c', win: [[776, 140, 82, 106]], hood: 1, up: -8 }] },
];
export const DOORS = STREETS.flatMap((s, r) => s.houses.map((h) => ({ x: h.door, y: s.y, r })));
const DW = 52, DH = 218, POSTS = [[330, 1690, 250, 250], [830, 1196, 240, 236], [150, 716, 236, 230]], TREES = [[694, 1690, 210, 1.05], [48, 1196, 200, 0.92], [676, 716, 190, 0.84]];     // [x, street, how far in front of the wall, height or size]
const GY = 0.24;                                                                                                                                          // the street seen from across it: this much of its depth shows

const crown = (g, x, y, k, t) => { const w = Math.sin(t * 1.3 + x) * 3 * k; const P = (u, v) => [x + u * k + w * (1 - v / 60), y + v * k]; shape(g, [P(-52, 26), P(-88, 10), P(-104, -26), P(-84, -58), P(-92, -88), P(-58, -116), P(-34, -106), P(-14, -146), P(26, -152), P(46, -118), P(78, -112), P(98, -78), P(84, -46), P(104, -18), P(82, 14), P(48, 10), P(22, 32), P(-8, 14)], g.fillStyle); };

// lit: the picture in the sun, or in the shade. open: how far each door stands open; who: draws somebody in a doorway
export function street(g, lit, D, o = {}) {
  const M = lit ? D.L : D.S, c = (h, k = 1) => rgb(hx(h).map((v, i) => v * M[i] * k)), t = o.t || 0, sky = g.createLinearGradient(0, 0, 0, 560); sky.addColorStop(0, rgb(D.top)); sky.addColorStop(1, rgb(D.low)); g.fillStyle = sky; g.fillRect(0, 0, 1080, 700);
  shape(g, [[-20, 330], [120, 262], [300, 292], [470, 214], [640, 250], [820, 176], [1100, 244], [1100, 520, 1], [-20, 520, 1]], c('#8fa58e', 0.95));                      // the top of the hill
  for (const [x, y] of [[180, 268], [560, 222], [900, 196]]) { shape(g, [[x - 10, y + 40], [x - 26, y - 20], [x, y - 74], [x + 26, y - 20], [x + 10, y + 40]], c('#54705a')); }
  for (let r = 2; r >= 0; r--) { const s = STREETS[r], Y = s.y;
    for (const h of s.houses) { const e = Y - s.eave + (h.up || 0), w = h.x1 - h.x0;
      poly(g, [[h.x0 - 6, e], [h.x0 + 30, e - 74], [h.x1 - 30, e - 74], [h.x1 + 6, e]], c('#a5543c')); for (let i = 1; i < 6; i++) { const u = i / 6; cut(g, [[h.x0 - 6 + 36 * (1 - u) * 0 + w * u, e - 2], [h.x0 + 30 + (w - 60) * u, e - 72]], 3, c('#7a3a2c'), { a: 1, b: 1 }); } poly(g, [[h.x0 + w * 0.66, e - 60], [h.x0 + w * 0.66 + 44, e - 60], [h.x0 + w * 0.66 + 44, e - 124], [h.x0 + w * 0.66, e - 124]], c('#8f5a48')); poly(g, [[h.x0 + w * 0.66 - 6, e - 124], [h.x0 + w * 0.66 + 50, e - 124], [h.x0 + w * 0.66 + 50, e - 134], [h.x0 + w * 0.66 - 6, e - 134]], c(W));
      g.fillStyle = c(h.col); g.fillRect(h.x0, e, w, Y - e); g.fillStyle = c(h.col, 0.80); g.fillRect(h.x0, Y - 34, w, 34); g.fillStyle = c(W); g.fillRect(h.x0 - 8, e - 8, w + 16, 12); g.fillStyle = c(h.col, 0.7); g.fillRect(h.x1 - 5, e, 5, Y - e);
      for (const [wx, wy, ww, wh] of h.win) { const y0 = Y - 34 - wy - wh + 20, on = cl(D.night * 2.2 - ((wx * 7) % 10) / 9); g.fillStyle = c(W); g.fillRect(wx - 9, y0 - 9, ww + 18, wh + 18); g.fillStyle = on > 0 ? rgb(L3(hx('#3b5566').map((v, i) => v * M[i]), [255, 206, 122], on)) : c('#46647a', 0.95); g.fillRect(wx, y0, ww, wh); if (!on) shape(g, [[wx, y0, 1], [wx + ww * 0.7, y0, 1], [wx + ww * 0.2, y0 + wh, 1], [wx, y0 + wh, 1]], c('#6f93a6', 0.95)); g.fillStyle = c(W); g.fillRect(wx + ww / 2 - 3, y0, 6, wh); g.fillRect(wx, y0 + wh * 0.45, ww, 6); g.fillRect(wx - 16, y0 + wh + 8, ww + 32, 10); if (wx % 3) shape(g, [[wx - 6, y0 + wh + 8, 1], [wx - 2, y0 + wh - 12], [wx + ww * 0.16, y0 + wh - 24], [wx + ww * 0.30, y0 + wh - 8], [wx + ww * 0.48, y0 + wh - 28], [wx + ww * 0.62, y0 + wh - 10], [wx + ww * 0.80, y0 + wh - 20], [wx + ww + 4, y0 + wh - 6], [wx + ww + 6, y0 + wh + 8, 1]], c('#4b6f4c')); }
      door(g, h, Y, c, o, D, DOORS.findIndex((d) => d.x === h.door && d.y === Y), lit); }
    // the pavement, the street and the wall that holds the hill up
    g.fillStyle = c('#c9c0ae'); g.fillRect(0, Y, 1080, 30); g.fillStyle = c('#8b8d90'); g.fillRect(0, Y + 30, 1080, 40); g.fillStyle = c('#b7a88c'); g.fillRect(0, Y + 70, 1080, r === 0 ? 300 : 54); g.fillStyle = c('#dccfb0'); g.fillRect(0, Y + 64, 1080, 10); if (r === 0) for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { g.fillStyle = c((i * 5 + j * 3) % 4 ? '#ad9d80' : '#bfb196'); g.fillRect(i * 134 - (j % 2) * 60, Y + 82 + j * 40, 126, 33); }
    for (const [x, y, d, h] of POSTS) if (y === Y) { const by = Y + d * GY; g.fillStyle = c('#2b3a3f'); g.fillRect(x - 4, by - h, 8, h); g.fillRect(x - 9, by - 26, 18, 26); shape(g, [[x - 18, by - h - 30, 1], [x + 18, by - h - 30, 1], [x + 12, by - h + 2, 1], [x - 12, by - h + 2, 1]], D.night > 0.2 ? '#ffdf9a' : c('#dfe6dc')); shape(g, [[x - 24, by - h - 30, 1], [x, by - h - 50], [x + 24, by - h - 30, 1]], c('#2b3a3f')); }
    for (const [x, y, d, k] of TREES) if (y === Y) { const by = Y + d * GY; shape(g, [[x - 9 * k, by, 1], [x - 6 * k, by - 90 * k], [x - 10 * k, by - 170 * k, 1], [x + 10 * k, by - 170 * k, 1], [x + 7 * k, by - 90 * k], [x + 10 * k, by, 1]], c('#6a4a35')); g.fillStyle = c('#456848'); crown(g, x, by - 196 * k, k, t); g.fillStyle = c('#66885a'); crown(g, x - 16 * k, by - 222 * k, k * 0.58, t); cut(g, [[x, by - 150 * k], [x - 12 * k, by - 190 * k], [x - 40 * k, by - 226 * k]], 7 * k, c('#5a3f2e'), { a: 1, b: 0 }); cut(g, [[x, by - 160 * k], [x + 14 * k, by - 206 * k], [x + 34 * k, by - 236 * k]], 6 * k, c('#5a3f2e'), { a: 1, b: 0 }); }
    if (o.walker && o.walker.r === r) o.walker.draw(g, c, lit);
  }
}
const L3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function door(g, h, Y, c, o, D, n, lit) {
  const x = h.door, op = cl(o.open?.[n] || 0); g.fillStyle = c(W); g.fillRect(x - DW - 11, Y - DH - 11, DW * 2 + 22, DH + 11); g.save(); g.beginPath(); g.rect(x - DW, Y - DH, DW * 2, DH); g.clip(); g.fillStyle = c('#4a2f2a', 0.9); g.fillRect(x - DW, Y - DH, DW * 2, DH); if (op > 0.02) { const wm = rgb(L3(hx('#8a4a34').map((v, i) => v * D.S[i] * 1.15), [214, 140, 74], 0.25 + 0.6 * D.night)); g.fillStyle = wm; g.fillRect(x - DW + 14, Y - DH, DW * 2 - 28, DH - 16); if (o.who) o.who(g, n, x, Y, lit); }
  const w = DW * 2 * Math.cos(op * 1.35), k = 0.10 * op; if (op < 0.99) { const P = [[x + DW - w, Y - DH + DH * k, 1], [x + DW, Y - DH, 1], [x + DW, Y, 1], [x + DW - w, Y - DH * k * 0.25, 1]]; poly(g, P, c(h.dc, 1 - 0.25 * op)); const pn = (u0, v0, u1, v1) => { const q = (u, v) => { const X = x + DW - w * (1 - u), s = k * (1 - u); return [X, Y - DH + DH * (v * (1 - s * 1.2) + s)]; }; poly(g, [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)], c(h.dc, 0.78)); }; pn(0.16, 0.08, 0.84, 0.44); pn(0.16, 0.54, 0.84, 0.92); if (op < 0.6) oval(g, x + DW - w * 0.90, Y - DH * 0.47, 5, 5, c('#e3c062')); } g.restore();
  g.fillStyle = c('#d8cdb6'); g.fillRect(x - DW - 18, Y - 10, DW * 2 + 36, 12); if (h.hood) { g.fillStyle = c(h.dc, 0.92); poly(g, [[x - DW - 26, Y - DH - 14], [x + DW + 26, Y - DH - 14], [x + DW + 16, Y - DH - 34], [x - DW - 16, Y - DH - 34]], c(h.dc, 0.92)); g.fillStyle = c(W); g.fillRect(x - DW - 26, Y - DH - 16, DW * 2 + 52, 7); }
}

// what's in shadow. white: sun
export function shade(g, D, o = {}) {
  const { sx, sy } = D, t = o.t || 0; g.fillStyle = '#fff'; g.fillRect(0, 0, 1080, 1920); g.fillStyle = '#000'; const B = '#000';
  for (const s of STREETS) { const Y = s.y; g.save(); g.beginPath(); g.rect(0, Y - s.eave - 130, 1080, s.eave + 130 + 70); g.clip();
    for (const h of s.houses) { const e = Y - s.eave + (h.up || 0); g.save(); g.beginPath(); g.rect(h.x0, e, h.x1 - h.x0, Y - e); g.clip();
      const d = 44; poly(g, [[h.x0 - 600, e - 2], [h.x1 + 600, e - 2], [h.x1 + 600, e + d * sy], [h.x0 - 600, e + d * sy]], B);                                             // the eaves
      const x = h.door, a = [x - DW - 26, Y - DH - 14], b = [x + DW + 26, Y - DH - 14], q = 58; poly(g, [a, b, [b[0] + q * sx, b[1] + q * sy], [a[0] + q * sx, a[1] + q * sy]], B); poly(g, [a, [a[0] + q * sx, a[1] + q * sy], [b[0] + q * sx, b[1] + q * sy], b], B);                    // the hood over the door
      for (const [wx, wy, ww, wh] of h.win) { const y0 = Y - 34 - wy - wh + 20, z = 24; poly(g, [[wx - 16, y0 + wh + 18], [wx + ww + 16, y0 + wh + 18], [wx + ww + 16 + z * sx, y0 + wh + 18 + z * sy], [wx - 16 + z * sx, y0 + wh + 18 + z * sy]], B); g.fillRect(wx, y0, ww, Math.min(wh, 16 * sy)); if (sx > 0) g.fillRect(wx, y0, Math.min(ww, 14 * sx), wh); else g.fillRect(wx + ww + Math.max(-ww, 14 * sx), y0, Math.min(ww, -14 * sx), wh); }
      if (sx > 0) g.fillRect(x - DW, Y - DH, Math.min(40, 14 * sx), DH); else g.fillRect(x + DW + Math.max(-40, 14 * sx), Y - DH, Math.min(40, -14 * sx), DH); g.restore(); }
    // things that stand in the street: along the ground to the foot of the wall, then up it
    const up = (x, dd, draw) => { g.save(); g.beginPath(); g.rect(0, Y - s.eave - 20, 1080, s.eave + 20); g.clip(); g.translate(dd * sx, dd * sy); draw(); g.restore(); };
    for (const [x, y, d, h] of POSTS) if (y === Y) { up(x, d, () => { g.fillRect(x - 5, Y - h, 10, h + 400); shape(g, [[x - 24, Y - h - 30, 1], [x, Y - h - 50], [x + 24, Y - h - 30, 1], [x + 12, Y - h + 2, 1], [x - 12, Y - h + 2, 1]], B); }); poly(g, [[x - 6, Y + d * GY], [x + 6, Y + d * GY], [x + 6 + d * sx, Y], [x - 6 + d * sx, Y]], B); }
    for (const [x, y, d, k] of TREES) if (y === Y) { up(x, d, () => { g.fillRect(x - 9 * k, Y - 180 * k, 18 * k, 600); g.fillStyle = B; crown(g, x, Y - 196 * k, k, t); }); poly(g, [[x - 10 * k, Y + d * GY], [x + 10 * k, Y + d * GY], [x + 10 * k + d * sx, Y], [x - 10 * k + d * sx, Y]], B); }
    if (o.walker && STREETS[o.walker.r] === s) { const w = o.walker, d = w.d ?? 70; up(w.x, d, () => { g.translate(0, d * GY * 0); w.sil(g, Y); }); poly(g, [[w.x - 16, Y + d * GY], [w.x + 16, Y + d * GY], [w.x + 16 + d * sx, Y], [w.x - 16 + d * sx, Y]], B); }
    g.restore(); g.fillStyle = '#000'; g.fillRect(0, Y + 74, 1080, 30 * Math.min(1, sy)); }
  // and when the sun goes down behind the hill across the valley, its shadow climbs the street
  if (D.dusk < 1920) shape(g, [[-20, D.dusk + 50], [180, D.dusk + 10], [420, D.dusk + 46], [700, D.dusk], [900, D.dusk + 30], [1100, D.dusk + 6], [1100, 1960, 1], [-20, 1960, 1]], '#000');
  void at; void inside; void L2;
}
