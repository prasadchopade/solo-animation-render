// kitchen.js: her kitchen. The only place in the film with ordinary colours, at eye level, on an ordinary morning.
import * as I from './ink.js'; import { CREAM, RED, BLACK, GOLD, clamp, lerp, fill, line, rect, disc, oval, poly, at, clip, bar, elbow, smooth, inOut } from './ink.js';
import { cut } from './general.js'; import { hand } from './hands.js'; import { herHead, DAY } from './her.js';
export const K = { wall: '#b9d6d0', wallLit: '#d9e9dc', tile: '#eef2ea', grout: '#c4d5cf', white: '#fbfaf3', shade: '#cfdcd8', floor: '#8b9aa8', floorB: '#7c8b9a', wood: '#c58b50', woodD: '#94602f', robe: '#6c8cb4', robeL: '#94b2d0', robeD: '#486690', pj: '#f1d88c', pjD: '#d4ae56', slip: '#3e7c78', slipD: '#2a5a58', leaf: '#4f8f5b', leafD: '#37693f', pot: '#d98a4e', butter: '#f7d95c', crust: '#a5662f', bread: '#e3b06a', metal: '#cfd6da', metalD: '#96a2aa', ink: '#33303c', sky: '#a9d3ea', skyL: '#d8ecf2', far: '#8fa8bd', mid: '#d9d2c3', midD: '#b3aa9c' };
// the city a long way off. k: how much of the red has gone, 0..3 (the sky, then the buildings, then the flags)
export function city(g, x, y, w, h, k) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); const s = w / 560; g.scale(s, s); const H = h / s, b = H - 60;
  const sky = k >= 1 ? K.sky : RED, bl = k >= 2 ? K.far : BLACK, pal = k >= 2 ? K.mid : BLACK, win = k >= 2 ? K.midD : GOLD, flag = k >= 3 ? K.white : RED;
  rect(g, 0, 0, 560, H, sky); if (k < 1) I.sunburst(g, 300, b - 250, 92, GOLD, { n: 36, w: 18, long: 5, short: 3, ring: 9 }); else { for (const [cx, cy, r] of [[120, 150, 34], [160, 138, 44], [206, 152, 32], [420, 250, 26], [452, 242, 34], [488, 254, 24]]) disc(g, cx, cy, r, K.skyL); rect(g, 100, 152, 130, 32, K.skyL); rect(g, 404, 254, 100, 24, K.skyL); }
  for (const [bx, bw, bh] of [[-10, 90, 170], [70, 60, 236], [400, 74, 214], [462, 110, 160], [120, 70, 150]]) { rect(g, bx, b - bh, bw, bh + 90, bl); for (let i = 0; i < 3; i++) for (let j = 0; j < Math.floor(bh / 44); j++) rect(g, bx + 12 + i * (bw - 24) / 2.6, b - bh + 16 + j * 40, 9, 16, k >= 2 ? K.skyL : GOLD); }
  // the palace, with its columns
  rect(g, 178, b - 190, 236, 280, pal); poly(g, [[166, b - 190], [296, b - 262], [426, b - 190]], pal); for (let i = 0; i < 8; i++) rect(g, 192 + i * 27.5, b - 170, 13, 190, win); rect(g, 288, b - 330, 6, 80, pal);
  for (const [fx, fy, fw] of [[294, b - 330, 62], [84, b - 214, 40], [420, b - 190, 40]]) { rect(g, fx, fy, fw, 16, flag); for (let i = 0; i < 5; i++) rect(g, fx + i * fw / 4.6, fy + 15, fw / 9, 26, flag); }
  g.restore();
}
export function calendar(g, x, y, s, o = {}) { at(g, x, y, 0, s, () => { rect(g, -100, -120, 200, 250, K.white); rect(g, -100, -120, 200, 46, K.robe); for (const q of [-60, 0, 60]) disc(g, q, -120, 7, K.ink); for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const cx = -83 + c * 33, cy = -52 + r * 37; if (r > 2) continue; if (r * 6 + c < 18) line(g, `M${cx - 8} ${cy - 8}L${cx + 8} ${cy + 8}`, 4, K.metalD, 'round'); } line(g, 'M-86 52H86V114H-86Z', 5, K.metalD); if (o.k ?? 1) pencil(g, 'SICK', -62, 62, 42, K.ink, o.k ?? 1); }); }
// her own handwriting: single strokes, never the poster letters
const HW = { S: [18, [[16, 3], [8, 0], [2, 5], [8, 11], [15, 16], [10, 23], [1, 20]]], I: [6, [[4, 0], [3, 23]]], C: [18, [[17, 4], [9, 0], [2, 9], [4, 20], [11, 23], [18, 19]]], K: [19, [[3, 0], [2, 23], null, [17, 1], [3, 13], [18, 23]]] };
export function pencil(g, s, x, y, h, c, k = 1) { g.save(); g.translate(x, y); g.scale(h / 23, h / 23); g.strokeStyle = c; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round'; let q = k * s.length; for (const ch of s) { const G = HW[ch]; if (q > 0) { const P = G[1], n = Math.ceil(clamp(q) * P.length); g.beginPath(); let pen = false; for (let i = 0; i < n; i++) { if (!P[i]) { pen = false; continue; } if (pen) g.lineTo(...P[i]); else g.moveTo(...P[i]); pen = true; } g.stroke(); } q--; g.translate(G[0] + 5, 0); } g.restore(); }
export function phone(g, x, y, s, o = {}) { at(g, x, y, 0, s, () => { fill(g, 'M-52 -70H52Q62 -70 62 -58V74Q62 86 50 86H-50Q-62 86 -62 74V-58Q-62 -70 -52 -70Z', K.pot); fill(g, 'M20 -70H52Q62 -70 62 -58V74Q62 86 50 86H20Z', '#b96f38'); disc(g, 0, 20, 38, K.white); for (let i = 0; i < 9; i++) disc(g, Math.cos(i * 0.62 - 0.6) * 25, 20 + Math.sin(i * 0.62 - 0.6) * 25, 5, K.ink); disc(g, 0, 20, 10, K.pot); if (o.hung !== false) handset(g, 0, -62, 0, 1); }); }
export const handset = (g, x, y, a, s) => at(g, x, y, a, s, () => { fill(g, 'M-84 -16Q-84 -34 -62 -34H62Q84 -34 84 -16V14H46V-6H-46V14H-84Z', K.pot); fill(g, 'M-84 4H-46V20H-84ZM46 4H84V20H46Z', '#b96f38'); });
const leafPane = (g, X, Y, W, H, side, persp = 0) => { const q = (u, v) => [X + W * u, lerp(Y - persp * u * side, Y + H + persp * u * side, v)]; };
// the room. o.k: how much red has gone from the city; o.shut 0..1: the open half of the window
const WX = 66, WY = 316, WW = 574, WH = 846, SILL = WY + WH + 14;
export function room(g, o = {}) {
  rect(g, 0, 0, 1080, 1920, K.wall);
  poly(g, [[690, 0], [1080, 0], [1080, 700], [690, 1040]], K.wallLit);                                                // the sun on the wall
  // white tiles below, a rail, the floor
  rect(g, 0, 1250, 1080, 500, K.tile); for (let r = 0; r < 5; r++) { rect(g, 0, 1250 + r * 104, 1080, 5, K.grout); for (let c = 0; c < 9; c++) rect(g, 30 + c * 132 + (r % 2) * 66, 1250 + r * 104, 5, 104, K.grout); } rect(g, 0, 1232, 1080, 24, K.white); rect(g, 0, 1252, 1080, 6, K.metalD);
  rect(g, 0, 1744, 1080, 180, K.floor); poly(g, [[0, 1744], [1080, 1744], [1080, 1762], [0, 1762]], K.floorB);
  // the window
  rect(g, WX - 34, WY - 34, WW + 68, WH + 48, K.white); rect(g, WX - 34, WY - 34, WW + 68, 10, K.shade);
  city(g, WX, WY, WW, WH, o.k ?? 0);
  const mid = WX + WW / 2, bars = (x, w) => { rect(g, x, WY, w, 20, K.white); rect(g, x, WY + WH - 20, w, 20, K.white); rect(g, x, WY + WH * 0.42, w, 13, K.white); };
  rect(g, WX, WY, 20, WH, K.white); rect(g, mid - 22, WY, 24, WH, K.white); bars(WX, WW / 2); rect(g, mid - 4, WY, 6, WH, K.shade);
  const sh = o.shut ?? 0, hinge = WX + WW, wA = lerp(-86, WW / 2 - 4, sh), x = hinge - wA, pp = lerp(56, 0, sh);          // the half that opens: from beside the frame to shut
  { const q = (u, v) => [hinge - wA * u, lerp(WY - pp * u, WY + WH + pp * u, v)], Q = (a, b, c, d, col) => poly(g, [q(a, b), q(c, b), q(c, d), q(a, d)], col); const e = sh > 0.5 ? 0.075 : 0.2; if (sh < 0.99) Q(0, 0, 1, 1, sh > 0.4 ? 'rgba(216,236,242,0.35)' : K.skyL); Q(0, 0, 1, 0.028, K.white); Q(0, 0.972, 1, 1, K.white); Q(0, 0.42, 1, 0.438, K.white); Q(0, 0, e, 1, K.white); Q(1 - e, 0, 1, 1, K.white); Q(1 - e, 0, 1 - e * 0.7, 1, K.shade); disc(g, ...q(1 - e / 2, 0.52), 9, K.metalD); }
  rect(g, WX - 60, SILL - 14, WW + 120, 34, K.white); rect(g, WX - 60, SILL + 20, WW + 120, 10, K.metalD);
  // a radiator under it
  for (let i = 0; i < 9; i++) { fill(g, `M${92 + i * 58} 1326Q${92 + i * 58} 1304 ${114 + i * 58} 1304Q${136 + i * 58} 1304 ${136 + i * 58} 1326V1670H${92 + i * 58}Z`, K.white); rect(g, 124 + i * 58, 1320, 12, 350, K.shade); } rect(g, 80, 1356, 540, 18, K.white); rect(g, 80, 1616, 540, 18, K.white); rect(g, 80, 1372, 540, 5, K.shade); rect(g, 80, 1632, 540, 5, K.shade);
  // a plant on the sill
  if (o.plant !== false) at(g, 132, SILL - 14, 0, 1, () => { for (const [a, l] of [[-0.9, 120], [-0.45, 164], [0, 186], [0.42, 150], [0.85, 112]]) at(g, 0, -60, a, 1, () => fill(g, `M0 0Q-26 ${-l * 0.5} 0 ${-l}Q26 ${-l * 0.5} 0 0Z`, a > 0.2 ? K.leafD : K.leaf)); fill(g, 'M-44 -74H44L34 0H-34Z', K.pot); fill(g, 'M10 -74H44L34 0H6Z', '#b96f38'); });
}
const toast = (g, x, y, a, s, o = {}) => at(g, x, y, a, s, () => { const B = 'M-52 46V-22Q-66 -30 -62 -48Q-54 -66 0 -66Q54 -66 62 -48Q66 -30 52 -22V46Z'; fill(g, B, K.crust); at(g, 0, -7, 0, 0.82, () => fill(g, B, K.bread)); clip(g, B, () => { const w = lerp(-46, 52, o.butter ?? 0.6); fill(g, `M-44 -44Q${w * 0.4 - 8} -58 ${w} -40L${w - 6} -8L${w + 2} 22L${w - 14} 36L-40 32Z`, K.butter); }); if (o.bite) for (const [bx, by, r] of [[56, -52, 22], [66, -24, 22], [44, -74, 20]]) disc(g, bx, by, r, o.bite); });
// her, in the chair, with her feet up. o.foot 0..1: the near foot goes out and pushes the window; o.knife -1..1; o.bite: the toast goes up to her mouth 0..1
export function feetUp(g, t, o = {}) {
  const hip = [908, 1386], sh = [948, 1040], hd = [914, 1000];
  // the chair
  rect(g, 1000, 1040, 26, 704, K.woodD); rect(g, 1024, 1000, 24, 744, K.wood); for (const y of [1060, 1140, 1220]) rect(g, 990, y, 56, 30, K.wood);
  rect(g, 800, 1424, 240, 34, K.wood); rect(g, 800, 1452, 240, 10, K.woodD); rect(g, 812, 1458, 26, 286, K.wood); rect(g, 832, 1458, 8, 286, K.woodD);
  const leg = (ank, near) => { const q = elbow([hip[0] - 30, hip[1] - 6], ank, 318, 306, 1), k = near ? [K.robe, K.robeD, K.pj, K.pjD, K.slip, K.slipD] : [K.robeD, K.robeD, K.pjD, K.pjD, K.slipD, K.slipD]; bar(g, q.E, ank, 84, 58, k[2], true); if (near) { const d = [ank[0] - q.E[0], ank[1] - q.E[1]], l = Math.hypot(...d), n = [-d[1] / l, d[0] / l]; poly(g, [[q.E[0] - n[0] * 6, q.E[1] - n[1] * 6], [ank[0] - n[0] * 6, ank[1] - n[1] * 6], [ank[0] - n[0] * 29, ank[1] - n[1] * 29], [q.E[0] - n[0] * 42, q.E[1] - n[1] * 42]], k[3]); } bar(g, [hip[0] - 20, hip[1]], q.E, 148, 104, k[0], true); 
    const a = near ? (o.foot ?? 0) * -0.5 : 0; at(g, ank[0], ank[1], a, 1, () => { rect(g, -20, -30, 34, 40, near ? DAY.skin : DAY.shade); fill(g, 'M22 24Q30 -6 8 -18L-6 -66Q-14 -110 -40 -108Q-66 -102 -58 -50L-40 14Q-30 34 0 34Q18 34 22 24Z', k[4]); fill(g, 'M22 24Q30 -6 8 -18L4 -30L-12 -14L-26 26Q-14 34 0 34Q18 34 22 24Z', k[5]); }); };
  const f = o.foot ?? 0; leg([356, 1128], false); 
  // robe: her back against the chair
  fill(g, `M${sh[0] - 66} ${sh[1] - 6}Q${sh[0] - 20} ${sh[1] - 56} ${sh[0] + 36} ${sh[1] - 26}Q${sh[0] + 74} ${sh[1] + 20} ${sh[0] + 62} ${sh[1] + 170}L${hip[0] + 92} ${hip[1] + 40}Q${hip[0] + 10} ${hip[1] + 78} ${hip[0] - 90} ${hip[1] + 44}L${sh[0] - 104} ${sh[1] + 190}Q${sh[0] - 104} ${sh[1] + 50} ${sh[0] - 66} ${sh[1] - 6}Z`, K.robe);
  fill(g, `M${sh[0] + 36} ${sh[1] - 26}Q${sh[0] + 74} ${sh[1] + 20} ${sh[0] + 62} ${sh[1] + 170}L${hip[0] + 92} ${hip[1] + 40}Q${hip[0] + 60} ${hip[1] + 62} ${hip[0] + 30} ${hip[1] + 60}L${sh[0] + 14} ${sh[1] + 150}Z`, K.robeD);
  leg([lerp(404, 452, f), lerp(1138, 960, f)], true);
  // the far arm holds the toast, the near one the knife
  const lift = o.bite ?? 0, tx = lerp(716, 792, lift), ty = lerp(1118, 948, lift);
  { const q = elbow([sh[0] - 40, sh[1] + 34], [tx + 62, ty + 26], 172, 168, -1); bar(g, [sh[0] - 40, sh[1] + 34], q.E, 84, 72, K.robeD, true); bar(g, q.E, q.W, 72, 54, K.robeD, true); toast(g, tx, ty, lerp(-0.24, -0.5, lift), 1.05, { butter: o.butter ?? 0.6, bite: o.bitten ? K.wallLit : null }); hand(g, 'pinch', q.W[0] + 12, q.W[1] + 6, Math.atan2(ty + 22 - q.W[1], tx + 34 - q.W[0]), [0.5, -0.5], { skin: DAY.skin, line: DAY.line, lw: 4 }); }
  // neck, collar, head
  at(g, hd[0], hd[1], o.nod ?? 0.04, [-0.8, 0.8], () => { herHead(g, DAY, { lid: 0.66, lookY: 0.5, fine: false, ...(o.face || {}) }); }); fill(g, `M${sh[0] - 72} ${sh[1] + 4}L${sh[0] - 46} ${sh[1] - 44}L${sh[0] + 30} ${sh[1] - 30}L${sh[0] + 6} ${sh[1] + 26}L${sh[0] - 82} ${sh[1] + 120}Z`, K.robeL);
  { const kx = tx + (o.knife ?? 0) * 34 + 22, ky = ty - 16 + (o.knife ?? 0) * -8, S = [sh[0] + 6, sh[1] + 40], W = lift > 0.02 ? [lerp(kx + 96, 760, lift), lerp(ky + 34, 1240, lift)] : [kx + 96, ky + 34], q = elbow(S, W, 184, 172, -1); bar(g, S, q.E, 96, 80, K.robe, true); bar(g, q.E, q.W, 80, 58, K.robe, true); const u = [q.W[0] - q.E[0], q.W[1] - q.E[1]], an = Math.atan2(u[1], u[0]); at(g, q.W[0], q.W[1], an, 1, () => { rect(g, -14, -33, 26, 66, K.robeL); }); hand(g, 'hold', q.W[0] + Math.cos(an) * 8, q.W[1] + Math.sin(an) * 8, lift > 0.5 ? 2.7 : Math.PI + 0.36, [0.52, -0.52], { skin: DAY.skin, line: DAY.line, light: DAY.light, lw: 4, over: () => { rect(g, 40, -26, 84, 14, K.metalD); fill(g, 'M120 -30H250Q274 -28 268 -12H120Z', K.metal); if (lift < 0.5) fill(g, 'M196 -12H262Q258 4 230 0Q206 0 196 -12Z', K.butter); } }); }
}
