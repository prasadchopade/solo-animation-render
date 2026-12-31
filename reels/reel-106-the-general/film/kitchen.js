// kitchen.js: her kitchen, on an ordinary morning. The same hard shapes as his country, at eye level, in ordinary colours: the same cream
// paper and the same black ink, printed in blue and yellow instead of red and gold. Shadows here are blue. His country is still what's outside the window.
import * as I from './ink.js'; import { CREAM, RED, BLACK, GOLD, clamp, lerp, fill, line, rect, disc, oval, poly, at, clip, bar, elbow, word } from './ink.js';
import { cut } from './general.js'; import { person, horse, MOMS } from './folk.js'; import { hand } from './hands.js'; import { herHead, DAY } from './her.js';
export const K = Object.fromEntries(Object.entries({ wall: '#5b97b8', deep: '#2d6485', navy: BLACK, white: '#f6ecd4', whiteD: '#a8c8d2', yellow: '#efb431', yellowD: '#c8861c', green: '#2f7f5f', greenD: '#1d5743', wood: '#c9854a', woodD: '#8f5530', crust: '#a4602c', bread: '#e9b56c', butter: '#fbdf63', sun: '#f4dc93', sky: '#bfe0ea', cloud: '#f6ecd4', stone: '#e6dcc4', stoneD: '#c3b594', far: '#8fb0c0' }).map(([k, v]) => [k, v === BLACK ? v : I.ink(v)]));
// the city a long way off. drop 0..1: his red sky is a cloth, and it comes down. day: the buildings are back in daylight
export function city(g, x, y, w, h, o = {}) {
  const d = o.drop ?? 0, day = o.day ?? (d > 0.5), s = w / 640, H = h / s, b = H - 120; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(s, s);
  rect(g, 0, 0, 640, H, K.sky); for (const [cx, cy, k] of [[150, 210, 1], [470, 380, 0.8]]) at(g, cx, cy, 0, k, () => { for (const [u, v, r] of [[-70, 0, 34], [-24, -22, 50], [38, -10, 42], [84, 4, 28]]) disc(g, u, v, r, K.cloud); rect(g, -96, 2, 200, 32, K.cloud); });
  if (d < 1) { const Y = (d * d) * (H + 60), Z = Y + (o.sag ?? 0) * 210 * (1 - d); fill(g, `M-10 ${Z - 20}Q300 ${lerp(Z, Y, 0.9) + (o.sag ?? 0) * 60 * (1 - d)} 650 ${Y - 20 + 14 * Math.sin(d * 9)}V${H + 200}H-10Z`, RED); if (d > 0 || o.sag > 0) { for (let i = 0; i < 7; i++) { const y = lerp(Z, Y, i / 6) + 30; cut(g, [40 + i * 96, y, 60 + i * 96 + d * 40, y + 160, 30 + i * 96, y + 420], 12, BLACK, 0.2); } } }
  // the towers, and his palace: a comb standing on its teeth, with his hair on top
  const bl = day ? K.far : BLACK, pal = day ? K.stone : BLACK, col = day ? K.stoneD : GOLD, win = day ? K.white : GOLD, fl = day && d >= 1 ? K.white : GOLD;
  for (const [bx, bw, bh] of [[-10, 110, 250], [92, 76, 330], [470, 86, 300], [548, 110, 230]]) { rect(g, bx, b - bh, bw, bh + 200, bl); for (let i = 0; i < 3; i++) for (let j = 0; j < Math.floor(bh / 52); j++) if ((i * 3 + j * 5 + bx) % 4) rect(g, bx + 14 + i * (bw - 26) / 2.7, b - bh + 22 + j * 50, 11, 22, win); }
  rect(g, 162, b - 268, 316, 92, pal); for (let i = 0; i < 9; i++) rect(g, 162 + i * 35.6, b - 180, 31, 380, pal); rect(g, 162, b - 196, 316, 8, col); disc(g, 320, b - 232, 22, col); disc(g, 320, b - 232, 14, pal);
  fill(g, `M170 ${b - 266}Q150 ${b - 360} 214 ${b - 404}Q300 ${b - 452} 420 ${b - 432}Q520 ${b - 410} 506 ${b - 340}Q498 ${b - 300} 452 ${b - 266}Z`, pal); for (const q of [[206, -280, 200, -350, 262, -412], [262, -280, 268, -350, 346, -424], [324, -280, 342, -350, 430, -414]]) cut(g, [q[0], b + q[1], q[2], b + q[3], q[4], b + q[5]], 9, col, 0.4);
  if (!o.noflags) for (const [fx, fy, fw] of [[128, b - 404, 66], [510, b - 374, 66]]) { rect(g, fx - 5, fy - 4, 5, 110, bl); rect(g, fx, fy, fw, fw * 0.26, fl); for (let i = 0; i < 5; i++) rect(g, fx + i * fw / 4.7, fy + fw * 0.25, fw / 8, fw * 0.4, fl); }
  // everybody's mom, and a horse, going home
  if (o.home > 0) { rect(g, 0, b + 14, 640, 200, day ? K.stoneD : BLACK); const h = I.twos(o.home), x0 = 20 + h * 172; MOMS.forEach((m, i) => { person(g, x0 - i * 82, b - 88, 0.128, false, { ...m, bag: null, step: Math.sin(h * 13 + i * 1.7) * 100, stand: true, hem: 620, legs: BLACK, shoe: BLACK }, () => { rect(g, 40, 430, 150, 130, m.bag); line(g, 'M70 436Q115 340 160 436', 22, m.bag); }); }); horse(g, x0 - 3 * 82 - 74, b - 84 - Math.abs(Math.sin(h * 9)) * 4, 0.13, true, { nod: Math.sin(h * 9) * 0.06 }); }
  // a crowd a long way down, and everything it's wearing on its heads
  if (o.hats > 0) for (let i = 0; i < 20; i++) { const u = o.hats - (i * 0.173 % 0.42) - 0.05, life = 1.05 + (i % 5) * 0.09, n = Math.floor(u / life), v = u - n * life; if (u < 0 || (n > 0 && i % 3 === 0) || o.hats - v > 2.1) continue; const h = 330 + (i * 97 % 330), x0 = (i * 137) % 640 + n * 31, y0 = H + 20 - h * 4 * (v / life) * (1 - v / life), c = [K.yellow, K.navy, K.white, K.green, K.deep][i % 5]; at(g, x0 + (i % 2 ? 1 : -1) * v * 40, y0, (i % 2 ? 1 : -1) * v * 4, 1.7, () => { rect(g, -26, -4, 52, 9, c); fill(g, i % 2 ? 'M-15 -4V-28H15V-4Z' : 'M-17 -4Q-17 -26 0 -26Q17 -26 17 -4Z', c); if (i % 5 !== 1) rect(g, i % 2 ? -15 : -17, -11, i % 2 ? 30 : 34, 6, K.navy); }); }
  g.restore();
}
// one day of a tear-off calendar, with her own pencil on it
export function calendar(g, x, y, s, o = {}) { at(g, x, y, o.a ?? 0, s, () => { if (!o.page) rect(g, -118, -164, 250, 346, K.deep); rect(g, -130, -176, 250, 346, K.white); rect(g, -130, -176, 250, 62, K.navy); for (const q of [-80, -4, 72]) rect(g, q - 5, -192, 10, 24, K.whiteD); word(g, o.day || 'TUESDAY', -5, -159, 34, K.white, { align: 'c' }); word(g, o.n || '14', -5, -92, 124, K.navy, { align: 'c', gap: 9 }); if ((o.k ?? 1) > 0) pencil(g, 'SICK', -98, 64, 56, K.navy, o.k ?? 1, 5.6); if (o.under !== false) line(g, 'M-100 152Q-20 142 92 150', 6, K.navy, 'round'); }); }
// her own handwriting: single strokes, never the poster letters
const HW = { S: [20, [[17, 3], [9, 0], [2, 5], [8, 11], [16, 16], [11, 23], [1, 20]]], I: [8, [[5, 0], [3, 23]]], C: [20, [[18, 4], [9, 0], [2, 9], [4, 20], [11, 23], [19, 19]]], K: [20, [[3, 0], [2, 23], null, [18, 1], [3, 13], [19, 23]]] };
export function pencil(g, s, x, y, h, c, k = 1, w = 4) { g.save(); g.translate(x, y); g.scale(h / 23, h / 23); g.strokeStyle = c; g.lineWidth = w * 23 / h * 1.6; g.lineCap = 'round'; g.lineJoin = 'round'; let q = k * s.length; for (const ch of s) { const G = HW[ch]; if (q > 0) { const P = G[1], n = Math.ceil(clamp(q) * P.length); g.beginPath(); let pen = false; for (let i = 0; i < n; i++) { if (!P[i]) { pen = false; continue; } if (pen) g.lineTo(...P[i]); else g.moveTo(...P[i]); pen = true; } g.stroke(); } q--; g.translate(G[0] + 4, 0); } g.restore(); }
export const handset = (g, x, y, a, s) => at(g, x, y, a, s, () => { fill(g, 'M-92 -14Q-92 -36 -66 -36H66Q92 -36 92 -14V18H48V-4H-48V18H-92Z', K.yellow); rect(g, -92, 6, 44, 18, K.yellowD); rect(g, 48, 6, 44, 18, K.yellowD); });
export function phone(g, x, y, s, o = {}) { at(g, x, y, 0, s, () => { fill(g, 'M-56 -60H74V120H-46Z', K.deep); fill(g, 'M-66 -70H66V110H-66Z', K.yellow); fill(g, 'M24 -70H66V110H24Z', K.yellowD); disc(g, 0, 30, 44, K.white); for (let i = 0; i < 9; i++) disc(g, Math.cos(i * 0.62 - 0.6) * 30, 30 + Math.sin(i * 0.62 - 0.6) * 30, 6, K.navy); disc(g, 0, 30, 13, K.navy); rect(g, -44, -84, 14, 20, K.navy); rect(g, 30, -84, 14, 20, K.navy); if (o.hung !== false) handset(g, 0, -92, 0, 1); }); }
const toast = (g, x, y, a, s, o = {}) => at(g, x, y, a, s, () => { if (o.bite) for (const [bx, by, r] of [[60, -56, 25], [70, -22, 23], [38, -78, 22]]) { const p = new Path2D(); p.rect(-200, -200, 400, 400); p.moveTo(bx + r, by); p.arc(bx, by, r, 0, Math.PI * 2); g.clip(p, 'evenodd'); } const B = 'M-52 46V-22Q-66 -30 -62 -48Q-54 -66 0 -66Q54 -66 62 -48Q66 -30 52 -22V46Z'; fill(g, B, K.crust); at(g, 0, -7, 0, 0.83, () => fill(g, B, K.bread)); clip(g, B, () => { const w = lerp(-46, 50, o.butter ?? 0.6); fill(g, `M-42 -42L${w - 12} -46L${w} -30L${w - 8} -6L${w + 2} 18L${w - 14} 34L-38 32Z`, K.butter); }); });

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
  at(g, 176, 1594, 0, 1.12, () => { fill(g, 'M-96 0V-84Q-96 -116 -62 -116H62Q96 -116 96 -84V0Z', K.green); fill(g, 'M40 -116H62Q96 -116 96 -84V0H52Z', K.greenD); rect(g, -66, -122, 118, 10, K.navy); rect(g, 96, -76, 16, 22, K.navy); });
  at(g, 452, 1594, 0, 1.12, () => { rect(g, -82, -14, 164, 14, K.white); rect(g, 30, -14, 52, 14, K.whiteD); rect(g, -52, -46, 96, 32, K.butter); fill(g, 'M20 -46H44V-14H20Z', K.yellow); });
  at(g, 640, 1594, 0, 1.12, () => { fill(g, 'M-40 -84H40V-10Q40 0 28 0H-28Q-40 0 -40 -10Z', K.white); fill(g, 'M12 -84H40V-10Q40 0 28 0H12Z', K.whiteD); line(g, 'M40 -66Q72 -64 70 -42Q68 -20 40 -22', 12, K.whiteD); });
}
function leaf(g, u) { const W = lerp(-52, WW / 2 - 10, u), p = lerp(62, 0, u), q = (a, v) => [WX + W * a, lerp(WY - p * a, WY + WH + p * a, v)], Q = (a, b, c, d, col) => poly(g, [q(a, b), q(c, b), q(c, d), q(a, d)], col), e = lerp(0.42, 0.09, clamp(u * 1.6)); if (u < 0.99 && Math.abs(W) > 4) Q(0, 0, 1, 1, u < 0.2 ? K.whiteD : 'rgba(251,246,232,0.28)'); Q(0, 0, 1, 0.03, K.white); Q(0, 0.97, 1, 1, K.white); Q(0, 0.36, 1, 0.377, K.white); Q(0, 0, e, 1, K.white); Q(1 - e, 0, 1, 1, K.white); Q(1 - e, 0, 1 - e * 0.8, 1, K.whiteD); disc(g, ...q(1 - e / 2, 0.52), 9, K.navy); }
// her, in the chair, with her feet up. o.foot 0..1: the near foot hooks the window and pulls it shut; o.knife -1..1; o.bite 0..1
export function feetUp(g, t, o = {}) {
  g.save(); g.translate(-46, 0);
  const f = o.foot ?? 0, lift = o.bite ?? 0;
  // the armchair: its back, behind her
  fill(g, 'M968 1010Q972 884 1050 872H1120V1720H946L956 1300Z', K.yellowD); fill(g, 'M996 1020Q1004 916 1064 906H1120V1500H984Z', K.yellow);
  const shin = (kn, an, near) => { const a = Math.atan2(an[1] - kn[1], an[0] - kn[0]), L = Math.hypot(an[0] - kn[0], an[1] - kn[1]), sk = near ? DAY.skin : DAY.shade, li = near ? DAY.light : DAY.skin; at(g, kn[0], kn[1], a, [1, 1], () => { g.save(); g.scale(L / 360, 1);
      fill(g, 'M-60 60Q10 84 70 78Q150 84 214 58Q290 34 338 25Q362 24 362 0Q362 -22 338 -23Q250 -34 160 -46Q70 -66 20 -70Q-30 -74 -60 -58Z', sk); fill(g, 'M-60 60Q10 84 70 78Q150 84 214 58Q290 34 338 25L340 8Q270 16 200 34Q120 52 60 46Q0 46 -60 24Z', li); cut(g, [6, -50, 30, -34, 26, -6], 5, sk === DAY.skin ? DAY.shade : DAY.line, 0.4); g.restore();
      at(g, L, 0, -a + (near ? lerp(0.05, 0.4, f) : 0.12), 1, () => { fill(g, 'M20 -26Q44 -18 42 14Q38 40 10 42L-30 36L-26 -30Z', sk); fill(g, 'M42 14Q38 40 10 42L-30 36L-29 18Q10 26 42 14Z', li); fill(g, 'M10 46L-34 40Q-60 24 -70 -30Q-80 -96 -66 -124Q-44 -150 -18 -126Q4 -96 2 -48Q2 -10 -18 20Z', near ? K.green : K.greenD); fill(g, 'M10 46L-34 40Q-60 24 -70 -30Q-80 -96 -66 -124Q-58 -134 -48 -137Q-60 -90 -52 -36Q-44 14 -16 24Z', near ? K.greenD : K.navy); }); }); };
  // far leg, then her, then the near leg, then the arm of the chair in front of her hip
  shin([560, 1272], [214, 1246], false); fill(g, 'M548 1206Q520 1270 552 1352L760 1476L960 1500V1330L760 1256Z', K.whiteD);
  const pl = o.pull ?? 0, kn = [lerp(560, lerp(500, 706, pl), f), lerp(1300, lerp(1190, 1100, pl), f)], an = [lerp(196, lerp(132, 392, pl), f), lerp(1262, lerp(1126, 1150, pl), f)], tx = lerp(676, 770, lift), ty = lerp(1150, 956, lift);
  // from her shoulders to her waist, lying back
  fill(g, 'M930 1034Q980 1012 1026 1044Q1062 1090 1056 1190L1040 1330L1030 1480H880L872 1330Q884 1286 878 1230Q866 1120 930 1034Z', K.white); fill(g, 'M1026 1044Q1062 1090 1056 1190L1040 1330L1030 1480H968L976 1300L1002 1170Z', K.whiteD);
  // her lap: a thigh of bathrobe, from the hip to the knee
  shin(kn, an, true);
  fill(g, `M990 1484L884 1344L760 1268L${kn[0] + 46} ${kn[1] - 78}Q${kn[0] - 14} ${kn[1] - 74} ${kn[0] - 24} ${kn[1] - 2}Q${kn[0] - 24} ${kn[1] + 74} ${kn[0] + 34} ${kn[1] + 88}L760 1470L880 1520Z`, K.white); fill(g, `M${kn[0] - 12} ${kn[1] + 50}Q${kn[0] + 4} ${kn[1] + 82} ${kn[0] + 34} ${kn[1] + 88}L760 1470L880 1520L990 1484L900 1430L760 1384L${kn[0] + 60} ${kn[1] + 44}Z`, K.whiteD); cut(g, [884, 1344, 906, 1390, 960, 1420], 9, K.whiteD, 0.2, 1, 0);
  // the belt, and its ends
  fill(g, 'M874 1276L1046 1302L1040 1336L872 1308Z', K.wall); fill(g, 'M892 1282L860 1296L836 1372L860 1378L884 1314L904 1390L926 1384L914 1300Z', K.wall); cut(g, [892, 1284, 900, 1300, 910, 1306], 5, K.deep);
  // the seat, and the arm of the chair, with a round end
  fill(g, 'M716 1470Q716 1446 742 1444H830V1560H742Q716 1556 716 1530Z', K.yellowD); fill(g, 'M800 1340H1120V1720H792Z', K.yellow); fill(g, 'M800 1340H1120V1372H800Z', K.butter); disc(g, 806, 1388, 52, K.yellowD); disc(g, 806, 1388, 36, K.yellow); disc(g, 806, 1388, 8, K.yellowD);
  // far arm, with the toast
  { const S = [936, 1110], q = elbow(S, [tx + 74, ty + 42], 196, 180, -1); bar(g, S, q.E, 92, 82, K.whiteD, true); bar(g, q.E, q.W, 82, 62, K.whiteD, true); toast(g, tx, ty, lerp(-0.16, 0.12, lift), 1.22, { butter: o.butter ?? 0.6, bite: o.bitten }); hand(g, 'hold', tx + 86, ty + 48, Math.PI + 0.5, [0.62, -0.62], { skin: DAY.skin, light: DAY.light, line: DAY.line, lw: 4.5 }); }
  // head back against the chair, collar
  at(g, 966, 1032, o.nod ?? -0.05, [-0.96, 0.96], () => herHead(g, DAY, { lid: 0.7, lookY: 0.5, fine: false, ...(o.face || {}) }));
  fill(g, 'M886 1078L932 1004L1026 1012L1046 1056L962 1140L894 1268L876 1220Z', K.white); fill(g, 'M932 1004L1026 1012L1046 1056L962 1140L944 1100Z', K.whiteD);
  // near arm with the knife
  { const kv = o.knife ?? 0, kx = tx + 26 + kv * 34, ky = ty - 28 + kv * 8, S = [1022, 1126], W = lift > 0.02 ? [lerp(kx + 128, 812, lift), lerp(ky + 60, 1312, lift)] : [kx + 128, ky + 60], q = elbow(S, W, 226, 214, -1), an2 = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]); bar(g, S, q.E, 116, 98, K.white, true); bar(g, q.E, q.W, 98, 72, K.white, true); fill(g, `M${S[0] + 58} ${S[1]}L${q.E[0] + 50} ${q.E[1] + 8}Q${q.E[0] + 20} ${q.E[1] + 52} ${q.E[0] - 20} ${q.E[1] + 48}L${q.E[0] + 10} ${q.E[1]}L${S[0] + 26} ${S[1]}Z`, K.whiteD); at(g, q.W[0], q.W[1], an2, 1, () => { rect(g, -18, -41, 30, 82, K.whiteD); });
    hand(g, 'hold', q.W[0] + Math.cos(an2) * 10, q.W[1] + Math.sin(an2) * 10, lift > 0.5 ? 2.5 : Math.PI + 0.42, [0.74, -0.74], { skin: DAY.skin, line: DAY.line, light: DAY.light, lw: 4.5, over: () => { rect(g, 40, -25, 74, 15, K.navy); fill(g, 'M110 -28H222Q246 -26 240 -8H110Z', K.whiteD); if (lift < 0.5) fill(g, 'M176 -8H236Q232 10 206 6Q184 12 176 -8Z', K.butter); } }); }
  g.restore();
}

export { leaf, toast };
