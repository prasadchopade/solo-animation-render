// kitchen.js: her kitchen, on an ordinary morning. The same hard shapes as his country, at eye level, in ordinary colours: the same cream
// paper and the same black ink, printed in blue and yellow instead of red and gold. Shadows here are blue. His country is still what's outside the window.
import * as I from './ink.js'; import { CREAM, RED, BLACK, GOLD, clamp, lerp, fill, line, rect, disc, oval, poly, at, clip, bar, elbow, word } from './ink.js';
import { cut } from './general.js'; import { hand } from './hands.js'; import { herHead, DAY } from './her.js';
export const K = Object.fromEntries(Object.entries({ wall: '#5b97b8', deep: '#2d6485', navy: BLACK, white: '#f6ecd4', whiteD: '#a8c8d2', yellow: '#efb431', yellowD: '#c8861c', green: '#2f7f5f', greenD: '#1d5743', wood: '#c9854a', woodD: '#8f5530', crust: '#a4602c', bread: '#e9b56c', butter: '#fbdf63', sun: '#f4dc93', sky: '#bfe0ea', cloud: '#f6ecd4', stone: '#e6dcc4', stoneD: '#c3b594', far: '#8fb0c0' }).map(([k, v]) => [k, v === BLACK ? v : I.ink(v)]));
// the city a long way off. drop 0..1: his red sky is a cloth, and it comes down. day: the buildings are back in daylight
export function city(g, x, y, w, h, o = {}) {
  const d = o.drop ?? 0, day = o.day ?? (d > 0.5), s = w / 640, H = h / s, b = H - 120; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(s, s);
  rect(g, 0, 0, 640, H, K.sky); for (const [cx, cy, k] of [[150, 210, 1], [470, 380, 0.8]]) at(g, cx, cy, 0, k, () => { for (const [u, v, r] of [[-70, 0, 34], [-24, -22, 50], [38, -10, 42], [84, 4, 28]]) disc(g, u, v, r, K.cloud); rect(g, -96, 2, 200, 32, K.cloud); });
  if (d < 1) { const Y = (d * d) * (H + 60); fill(g, `M-10 ${Y - 20}L650 ${Y + 14 * Math.sin(d * 9)}V${H + 200}H-10Z`, RED); if (d > 0) { for (let i = 0; i < 7; i++) cut(g, [40 + i * 96, Y, 60 + i * 96 + d * 40, Y + 160, 30 + i * 96, Y + 420], 12, BLACK, 0.2); } }
  const bl = day ? K.far : BLACK, pal = day ? K.stone : BLACK, col = day ? K.stoneD : GOLD, win = day ? K.white : GOLD, fl = GOLD;
  for (const [bx, bw, bh] of [[-10, 110, 250], [92, 76, 330], [470, 86, 300], [548, 110, 230]]) { rect(g, bx, b - bh, bw, bh + 200, bl); for (let i = 0; i < 3; i++) for (let j = 0; j < Math.floor(bh / 52); j++) if ((i * 3 + j * 5 + bx) % 4) rect(g, bx + 14 + i * (bw - 26) / 2.7, b - bh + 22 + j * 50, 11, 22, win); }
  rect(g, 176, b - 260, 288, 460, pal); poly(g, [[158, b - 260], [320, b - 356], [482, b - 260]], pal); rect(g, 158, b - 262, 324, 14, col); for (let i = 0; i < 8; i++) rect(g, 192 + i * 34, b - 230, 17, 260, col); rect(g, 158, b + 30, 324, 16, col); 
  if (!o.noflags) for (const [fx, fy, fw] of [[236, b - 420, 84], [128, b - 390, 60], [510, b - 356, 60]]) { rect(g, fx - 5, fy - 4, 5, 110, pal); I.rect(g, fx, fy, fw, fw * 0.26, day && d >= 1 ? K.white : fl); for (let i = 0; i < 5; i++) rect(g, fx + i * fw / 4.7, fy + fw * 0.25, fw / 8, fw * 0.4, day && d >= 1 ? K.white : fl); }
  g.restore();
}
// one day of a tear-off calendar, with her own pencil on it
export function calendar(g, x, y, s, o = {}) { at(g, x, y, o.a ?? 0, s, () => { if (!o.page) rect(g, -118, -164, 250, 346, K.deep); rect(g, -130, -176, 250, 346, K.white); rect(g, -130, -176, 250, 62, K.navy); for (const q of [-80, -4, 72]) rect(g, q - 5, -192, 10, 24, K.whiteD); word(g, o.day || 'TUESDAY', -5, -159, 34, K.white, { align: 'c' }); word(g, o.n || '14', -5, -92, 124, K.navy, { align: 'c', gap: 9 }); if ((o.k ?? 1) > 0) pencil(g, 'SICK', -98, 64, 56, K.navy, o.k ?? 1, 5.6); if (o.under !== false) line(g, 'M-100 152Q-20 142 92 150', 6, K.navy, 'round'); }); }
// her own handwriting: single strokes, never the poster letters
const HW = { S: [20, [[17, 3], [9, 0], [2, 5], [8, 11], [16, 16], [11, 23], [1, 20]]], I: [8, [[5, 0], [3, 23]]], C: [20, [[18, 4], [9, 0], [2, 9], [4, 20], [11, 23], [19, 19]]], K: [20, [[3, 0], [2, 23], null, [18, 1], [3, 13], [19, 23]]] };
export function pencil(g, s, x, y, h, c, k = 1, w = 4) { g.save(); g.translate(x, y); g.scale(h / 23, h / 23); g.strokeStyle = c; g.lineWidth = w * 23 / h * 1.6; g.lineCap = 'round'; g.lineJoin = 'round'; let q = k * s.length; for (const ch of s) { const G = HW[ch]; if (q > 0) { const P = G[1], n = Math.ceil(clamp(q) * P.length); g.beginPath(); let pen = false; for (let i = 0; i < n; i++) { if (!P[i]) { pen = false; continue; } if (pen) g.lineTo(...P[i]); else g.moveTo(...P[i]); pen = true; } g.stroke(); } q--; g.translate(G[0] + 4, 0); } g.restore(); }
export const handset = (g, x, y, a, s) => at(g, x, y, a, s, () => { fill(g, 'M-92 -14Q-92 -36 -66 -36H66Q92 -36 92 -14V18H48V-4H-48V18H-92Z', K.yellow); rect(g, -92, 6, 44, 18, K.yellowD); rect(g, 48, 6, 44, 18, K.yellowD); });
export function phone(g, x, y, s, o = {}) { at(g, x, y, 0, s, () => { fill(g, 'M-56 -60H74V120H-46Z', K.deep); fill(g, 'M-66 -70H66V110H-66Z', K.yellow); fill(g, 'M24 -70H66V110H24Z', K.yellowD); disc(g, 0, 30, 44, K.white); for (let i = 0; i < 9; i++) disc(g, Math.cos(i * 0.62 - 0.6) * 30, 30 + Math.sin(i * 0.62 - 0.6) * 30, 6, K.navy); disc(g, 0, 30, 13, K.navy); rect(g, -44, -84, 14, 20, K.navy); rect(g, 30, -84, 14, 20, K.navy); if (o.hung !== false) handset(g, 0, -92, 0, 1); }); }
const toast = (g, x, y, a, s, o = {}) => at(g, x, y, a, s, () => { if (o.bite) { const p = new Path2D(); p.rect(-200, -200, 400, 400); for (const [bx, by, r] of [[60, -56, 25], [70, -22, 23], [38, -78, 22]]) { p.moveTo(bx + r, by); p.arc(bx, by, r, 0, 7); } g.clip(p, 'evenodd'); } const B = 'M-52 46V-22Q-66 -30 -62 -48Q-54 -66 0 -66Q54 -66 62 -48Q66 -30 52 -22V46Z'; fill(g, B, K.crust); at(g, 0, -7, 0, 0.83, () => fill(g, B, K.bread)); clip(g, B, () => { const w = lerp(-46, 50, o.butter ?? 0.6); fill(g, `M-42 -42L${w - 12} -46L${w} -30L${w - 8} -6L${w + 2} 18L${w - 14} 34L-38 32Z`, K.butter); }); });

// ---------------------------------------------------------------- the last picture: the window, and her feet on its sill
const WX = 66, WY = 300, WW = 600, WH = 976, SILL = 1290;
export function room(g, o = {}) {
  rect(g, 0, 0, 1080, 1920, K.wall); poly(g, [[726, 250], [1080, 150], [1080, 742], [726, 842]], K.sun);
  // the window: white paint, one half fixed, the other on a hinge at the left
  rect(g, WX - 40, WY - 40, WW + 80, WH + 60, K.white); rect(g, WX + WW + 40, WY - 26, 16, WH + 46, K.deep); city(g, WX, WY, WW, WH, o.city);
  const mid = WX + WW / 2; rect(g, WX, WY, WW, 14, K.whiteD); rect(g, mid, WY, WW / 2, 26, K.white); rect(g, mid - 13, WY, 30, WH, K.white); rect(g, mid + 17, WY + 26, 7, WH, K.whiteD); rect(g, WX + WW - 24, WY, 24, WH, K.white); rect(g, mid, WY + WH * 0.36, WW / 2, 16, K.white); rect(g, mid + 17, WY + WH * 0.36 + 16, WW / 2 - 40, 6, K.whiteD);
  leaf(g, o.shut ?? 0);
  rect(g, 0, SILL, 716, 44, K.white); rect(g, 0, SILL + 44, 716, 16, K.deep);
}
// the end of the table, between us and her, with the breakfast things on it
export function table(g) { rect(g, 0, 1590, 1080, 340, K.wood); rect(g, 0, 1590, 1080, 16, K.white); rect(g, 0, 1606, 1080, 10, K.woodD); poly(g, [[0, 1700], [1080, 1660], [1080, 1920], [0, 1920]], K.woodD);
  at(g, 176, 1594, 0, 1.12, () => { fill(g, 'M-96 0V-84Q-96 -116 -62 -116H62Q96 -116 96 -84V0Z', K.yellow); fill(g, 'M40 -116H62Q96 -116 96 -84V0H52Z', K.yellowD); rect(g, -66, -122, 118, 10, K.navy); rect(g, 96, -76, 16, 22, K.navy); });
  at(g, 452, 1594, 0, 1.12, () => { rect(g, -82, -14, 164, 14, K.white); rect(g, 30, -14, 52, 14, K.whiteD); rect(g, -52, -46, 96, 32, K.butter); fill(g, 'M20 -46H44V-14H20Z', K.yellow); });
  at(g, 640, 1594, 0, 1.12, () => { fill(g, 'M-40 -84H40V-10Q40 0 28 0H-28Q-40 0 -40 -10Z', K.white); fill(g, 'M12 -84H40V-10Q40 0 28 0H12Z', K.whiteD); line(g, 'M40 -66Q72 -64 70 -42Q68 -20 40 -22', 12, K.whiteD); });
}
function leaf(g, u) { const W = lerp(-52, WW / 2 - 10, u), p = lerp(62, 0, u), q = (a, v) => [WX + W * a, lerp(WY - p * a, WY + WH + p * a, v)], Q = (a, b, c, d, col) => poly(g, [q(a, b), q(c, b), q(c, d), q(a, d)], col), e = lerp(0.42, 0.09, clamp(u * 1.6)); if (u < 0.99 && Math.abs(W) > 4) Q(0, 0, 1, 1, u < 0.2 ? K.whiteD : 'rgba(251,246,232,0.28)'); Q(0, 0, 1, 0.03, K.white); Q(0, 0.97, 1, 1, K.white); Q(0, 0.36, 1, 0.377, K.white); Q(0, 0, e, 1, K.white); Q(1 - e, 0, 1, 1, K.white); Q(1 - e, 0, 1 - e * 0.8, 1, K.whiteD); disc(g, ...q(1 - e / 2, 0.52), 9, K.navy); }
// her, in the chair, with her feet up. o.foot 0..1: the near foot hooks the window and pulls it shut; o.knife -1..1; o.bite 0..1
export function feetUp(g, t, o = {}) {
  const f = o.foot ?? 0, lift = o.bite ?? 0;
  // the chair
  poly(g, [[1010, 1090], [1050, 1090], [1066, 1920], [1024, 1920]], K.wood); for (const y of [1130, 1226, 1322]) poly(g, [[1000, y], [1080, y - 6], [1080, y + 34], [1002, y + 38]], K.woodD); 
  const shin = (kn, an, near) => { const a = Math.atan2(an[1] - kn[1], an[0] - kn[0]), L = Math.hypot(an[0] - kn[0], an[1] - kn[1]), sk = near ? DAY.skin : DAY.shade, li = near ? DAY.light : DAY.skin; at(g, kn[0], kn[1], a, [1, 1], () => { g.save(); g.scale(L / 360, 1);
      fill(g, 'M-60 60Q10 84 70 78Q150 84 214 58Q290 34 338 25Q362 24 362 0Q362 -22 338 -23Q250 -34 160 -46Q70 -66 20 -70Q-30 -74 -60 -58Z', sk); fill(g, 'M-60 60Q10 84 70 78Q150 84 214 58Q290 34 338 25L340 8Q270 16 200 34Q120 52 60 46Q0 46 -60 24Z', li); cut(g, [6, -50, 30, -34, 26, -6], 5, sk === DAY.skin ? DAY.shade : DAY.line, 0.4); g.restore();
      at(g, L, 0, -a + (near ? lerp(0.05, 0.4, f) : 0.12), 1, () => { fill(g, 'M20 -26Q44 -18 42 14Q38 40 10 42L-30 36L-26 -30Z', sk); fill(g, 'M42 14Q38 40 10 42L-30 36L-29 18Q10 26 42 14Z', li); fill(g, 'M10 46L-34 40Q-60 24 -70 -30Q-80 -96 -66 -124Q-44 -150 -18 -126Q4 -96 2 -48Q2 -10 -18 20Z', near ? K.yellow : K.yellowD); fill(g, 'M10 46L-34 40Q-60 24 -70 -30Q-80 -96 -66 -124Q-58 -134 -48 -137Q-60 -90 -52 -36Q-44 14 -16 24Z', near ? K.yellowD : K.woodD); }); }); };
  // far leg, then the robe, then the near leg
  shin([560, 1262], [214, 1246], false);
  const kn = [lerp(566, 590, f), lerp(1290, 1180, f)], an = [lerp(196, 300, f), lerp(1262, 1130, f)];
  fill(g, `M1052 1096Q1072 1130 1064 1240L1060 1640H900L${kn[0] + 40} ${kn[1] + 92}Q${kn[0] - 20} ${kn[1] + 70} ${kn[0] - 18} ${kn[1] - 2}Q${kn[0] - 6} ${kn[1] - 72} ${kn[0] + 60} ${kn[1] - 76}L820 1236L880 1100Q900 1034 960 1030Q1030 1036 1052 1096Z`, K.white);
  fill(g, `M1052 1096Q1072 1130 1064 1240L1060 1640H900L${kn[0] + 40} ${kn[1] + 92}Q${kn[0] + 6} ${kn[1] + 84} ${kn[0] - 8} ${kn[1] + 54}L860 1420L964 1392L1010 1200Z`, K.whiteD);
  shin(kn, an, true); fill(g, `M${kn[0] + 60} ${kn[1] - 76}Q${kn[0] - 6} ${kn[1] - 72} ${kn[0] - 18} ${kn[1] - 2}Q${kn[0] - 20} ${kn[1] + 70} ${kn[0] + 40} ${kn[1] + 92}L${kn[0] + 90} ${kn[1] + 60}L${kn[0] + 100} ${kn[1] - 60}Z`, K.white); fill(g, `M${kn[0] - 8} ${kn[1] + 54}Q${kn[0] + 6} ${kn[1] + 84} ${kn[0] + 40} ${kn[1] + 92}L${kn[0] + 90} ${kn[1] + 70}L${kn[0] + 70} ${kn[1] + 40}Z`, K.whiteD);
  // belt, far arm with the toast
  line(g, 'M846 1330Q940 1372 1050 1352', 20, K.wall); const tx = lerp(640, 742, lift), ty = lerp(1166, 960, lift);
  { const S = [900, 1100], q = elbow(S, [tx + 74, ty + 42], 196, 180, -1); bar(g, S, q.E, 96, 84, K.whiteD, true); bar(g, q.E, q.W, 84, 62, K.whiteD, true); toast(g, tx, ty, lerp(-0.16, 0.12, lift), 1.22, { butter: o.butter ?? 0.6, bite: o.bitten }); hand(g, 'hold', tx + 86, ty + 48, Math.PI + 0.5, [0.62, -0.62], { skin: DAY.skin, light: DAY.light, line: DAY.line, lw: 4.5 }); }
  // head, collar
  at(g, 930, 1040, o.nod ?? 0.05, [-0.96, 0.96], () => herHead(g, DAY, { lid: 0.66, lookY: 0.5, fine: false, ...(o.face || {}) }));
  fill(g, 'M846 1078L896 1010L992 1016L1012 1060L930 1150L850 1290L838 1240Z', K.white); fill(g, 'M900 1006L992 1016L1012 1060L930 1150L910 1100Z', K.whiteD);
  // near arm with the knife
  { const kv = o.knife ?? 0, kx = tx + 26 + kv * 34, ky = ty - 28 + kv * 8, S = [1000, 1112], W = lift > 0.02 ? [lerp(kx + 128, 770, lift), lerp(ky + 60, 1330, lift)] : [kx + 128, ky + 60], q = elbow(S, W, 214, 200, -1), an2 = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]); bar(g, S, q.E, 116, 98, K.white, true); bar(g, q.E, q.W, 98, 72, K.white, true); fill(g, `M${S[0] + 58} ${S[1]}L${q.E[0] + 50} ${q.E[1] + 8}Q${q.E[0] + 20} ${q.E[1] + 52} ${q.E[0] - 20} ${q.E[1] + 48}L${q.E[0] + 10} ${q.E[1]}L${S[0] + 26} ${S[1]}Z`, K.whiteD); at(g, q.W[0], q.W[1], an2, 1, () => { rect(g, -18, -41, 30, 82, K.whiteD); });
    hand(g, 'hold', q.W[0] + Math.cos(an2) * 10, q.W[1] + Math.sin(an2) * 10, lift > 0.5 ? 2.5 : Math.PI + 0.42, [0.74, -0.74], { skin: DAY.skin, line: DAY.line, light: DAY.light, lw: 4.5, over: () => { rect(g, 40, -25, 74, 15, K.navy); fill(g, 'M110 -28H222Q246 -26 240 -8H110Z', K.whiteD); if (lift < 0.5) fill(g, 'M176 -8H236Q232 10 206 6Q184 12 176 -8Z', K.butter); } }); }
}

export { leaf, toast };
