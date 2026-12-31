// general.js: the general. One head, seen from the front and a little from below, used in every picture of him. He always
// faces us: everybody else in his country is drawn from the side. His hair is one shape and never moves.
// Head space: 0,0 is the bottom of the neck's front, y goes up as minus. The face is 240 wide.
import { CREAM, RED, BLACK, GOLD, clamp, lerp, fill, line, rect, disc, oval, poly, at, clip, both, bar, elbow, path } from './ink.js';

// a tapered cut along a curve: [x0,y0, cx,cy, x1,y1], w: its widest
export function cut(g, q, w, c, pk = 0.45, e0 = 0, e1 = 0) { const N = 16, A = [], B = []; for (let i = 0; i <= N; i++) { const t = i / N, a = 1 - t, x = a * a * q[0] + 2 * a * t * q[2] + t * t * q[4], y = a * a * q[1] + 2 * a * t * q[3] + t * t * q[5], dx = 2 * a * (q[2] - q[0]) + 2 * t * (q[4] - q[2]), dy = 2 * a * (q[3] - q[1]) + 2 * t * (q[5] - q[3]), d = Math.hypot(dx, dy) || 1, r = w / 2 * (t < pk ? e0 + (1 - e0) * Math.sin(t / pk * Math.PI / 2) : e1 + (1 - e1) * Math.cos((t - pk) / (1 - pk) * Math.PI / 2)); A.push([x - dy / d * r, y + dx / d * r]); B.push([x + dy / d * r, y - dx / d * r]); } poly(g, [...A, ...B.reverse()], c); }

const FACE = 'M-108 -336L-110 -300L-118 -196C-120 -152 -116 -112 -106 -76L-62 -16Q-53 -4 -38 -4H38Q53 -4 62 -16L106 -76C116 -112 120 -152 118 -196L110 -300L108 -336Z';
const HAIR = 'M-119 -176L-132 -262C-146 -342 -134 -414 -74 -462C-6 -516 116 -520 170 -452C204 -408 192 -352 146 -330C158 -296 140 -224 122 -176L108 -196L104 -262C98 -286 84 -300 62 -306C16 -318 -38 -314 -78 -298C-96 -290 -104 -276 -106 -256L-108 -196Z';
// o: turn -1..1 (which way the face is turned), lid 0 open .. 1 shut, browL/browR, lookX/lookY -1..1, smile -1..1, open 0..1 (mouth), kiss 0..1, lather: a function drawn on the face
export function head(g, o = {}) {
  const tn = o.turn ?? 0, F = (x, k = 1) => x + tn * 16 * k, lid = o.lid ?? 0.35, lx = (o.lookX ?? 0) * 11, ly = (o.lookY ?? 0) * 7, sm = o.smile ?? 1, open = o.open ?? 0, kiss = o.kiss ?? 0;
  // ears
  fill(g, 'M-112 -222L-134 -232L-140 -196L-126 -158L-112 -160Z', GOLD); fill(g, 'M112 -222L134 -232L140 -196L126 -158L112 -160Z', RED);
  // the face: gold, light on the left of it, red on the far side
  fill(g, FACE, GOLD);
  clip(g, FACE, () => {
    if (!o.plain) poly(g, [[-140, -350], [F(8), -350], [F(4), -250], [F(-6), -160], [F(-34), -122], [F(-52), -70], [F(-14), -40], [F(-10), 10], [-140, 10]], CREAM);
    if (!o.plain) poly(g, [[-122, -168], [F(-66), -128], [F(-76), -66], [-74, -20], [-130, -70]], GOLD);                    // the hollow of his cheek
    poly(g, [[140, -350], [F(92), -350], [F(74), -214], [F(88), -150], [F(60), -84], [F(48), -30], [F(30), 10], [140, 10]], RED);
  });
  o.lather && o.lather(g, F);
  // nose: a ridge in the light, its far side in red, a cut underneath
  poly(g, [[F(-8, 1.3), -238], [F(12, 1.3), -238], [F(16, 1.6), -150], [F(36, 1.5), -124], [F(28, 1.5), -112], [F(2, 1.5), -104], [F(-22, 1.5), -112], [F(-28, 1.5), -122], [F(-10, 1.6), -142]], CREAM);
  poly(g, [[F(8, 1.3), -244], [F(16, 1.6), -150], [F(36, 1.5), -124], [F(29, 1.5), -111], [F(4, 1.5), -103], [F(8, 1.6), -132], [F(2, 1.6), -156]], RED);
  poly(g, [[F(-22, 1.5), -112], [F(2, 1.5), -103], [F(27, 1.5), -111], [F(2, 1.5), -98]], BLACK);
  // eyes
  for (const s of [-1, 1]) {
    const lid = o.wink && s > 0 ? 1 : (o.lid ?? 0.35), x = F(s * 50), y = -208, br = (s < 0 ? o.browL : o.browR) ?? (s < 0 ? 0 : 0.5);
    g.save(); g.translate(x, y); g.scale(s, 1);
    const E = `M-30 4Q-14 -20 8 -18Q26 -14 34 2Q20 16 0 16Q-18 14 -30 4Z`;
    fill(g, E, CREAM); clip(g, E, () => { disc(g, s * lx, -2 + ly, 14.5, BLACK); disc(g, s * (lx - 5), -8 + ly, 3.6, CREAM); fill(g, `M-40 -40H50V${lerp(-17, 14, lid)}Q4 ${lerp(-25, 10, lid)} -40 ${lerp(-6, 14, lid)}Z`, s < 0 ? GOLD : RED); });
    cut(g, [-34, 6, 2, lerp(-34, 12, lid), 40, lerp(-2, 6, lid)], 9.5, BLACK, 0.6, 0.2, 0.25); cut(g, [-24, 14, 2, 22, 28, 9], 3.6, BLACK);
    cut(g, [-30, -14, 0, -36, 36, -14], 3, BLACK);
    cut(g, [-34, -34 - br * 6, 4, -66 - br * 16, 46, -34 - br * 4], 13, BLACK, 0.35, 0.35, 0);
    g.restore();
  }
  // mouth
  if (o.oh > 0.02) { const k = o.oh; oval(g, F(2, 1.3), -68, 15 + 3 * k, 8 + 15 * k, RED); oval(g, F(2, 1.3), -68, 10 + 2 * k, 4 + 13 * k, BLACK); }
  else if (kiss > 0.02) { oval(g, F(2, 1.3), -70, 19 - 5 * kiss, 15, RED); oval(g, F(2, 1.3), -70, 6, 4.5, BLACK); cut(g, [F(-30, 1.3), -86, F(-24, 1.3), -70, F(-28, 1.3), -52], 4, BLACK); cut(g, [F(34, 1.3), -86, F(28, 1.3), -70, F(32, 1.3), -52], 4, BLACK); }
  else {
    const a = F(-40, 1.2), b = F(46, 1.2), yl = -70 - sm * 3, yr = -72 - sm * 11, m = F(2, 1.3);
    if (open > 0.02) poly(g, [[a + 6, yl], [m, -72 - 4 * open], [b - 6, yr], [m + 16, -66 + 24 * open], [m - 14, -66 + 24 * open]], BLACK);
    fill(g, `M${a + 12} ${-66 + 14 * open}Q${m} ${-44 + 24 * open} ${b - 12} ${-70 + 12 * open}Q${m} ${-62 + 22 * open} ${a + 12} ${-66 + 14 * open}Z`, RED);
    cut(g, [a, yl, m - 4, -62 + sm * 2, b, yr], 8, BLACK, 0.5, 0.15, 0.3); cut(g, [b - 2, yr - 9, b + 6, yr, b + 1, yr + 9], 4, BLACK);
  }
  cut(g, [F(-14), -34, F(2), -28, F(18), -35], 4, BLACK); cut(g, [F(2, 0.9), -26, F(4, 0.9), -16, F(2, 0.9), -5], 5, BLACK, 0.7);
  if (o.hair !== false) hair(g, tn, o.rim);
  o.over && o.over(g, F);
}
// one lock of it, out of place. k: how far down it's fallen
export const lock = (g, k) => { if (k > 0.03) cut(g, [30, -326, 40 + 74 * k, -318 + 62 * k, 8 + 6 * k, -322 + 98 * k], 24, BLACK, 0.3, 0.9, 0.05); };
// his face, as a frying pan remembers it: lines only, on 0,0
export function dent(g, s, c, w = 9) { at(g, -14 * s, 262 * s, 0, s, () => { line(g, HAIR, w / s, c, 'round', 'round'); line(g, 'M-110 -300L-118 -196C-120 -152 -116 -112 -106 -76L-62 -16Q-53 -4 -38 -4H38Q53 -4 62 -16L106 -76C116 -112 120 -152 118 -196L112 -262', w / s, c, 'round', 'round'); for (const k of [-1, 1]) { line(g, `M${k * 18} -262Q${k * 50} -290 ${k * 92} -262`, w * 1.3 / s, c, 'round'); line(g, `M${k * 26} -206Q${k * 50} -226 ${k * 80} -206`, w / s, c, 'round'); } line(g, 'M-6 -236L-10 -142L-30 -118Q4 -96 34 -118', w / s, c, 'round', 'round'); line(g, 'M-40 -66Q0 -50 46 -78', w * 1.2 / s, c, 'round'); for (const q of [[-54, -310, -40, -398, 38, -462], [-14, -318, 4, -400, 84, -462], [28, -318, 46, -396, 124, -446]]) line(g, `M${q[0]} ${q[1]}Q${q[2]} ${q[3]} ${q[4]} ${q[5]}`, w * 0.8 / s, c, 'round'); }); }
export function hair(g, tn = 0, rim = null) {
  g.save(); g.transform(1, 0, tn * 0.02, 1, tn * 4, 0); if (rim) line(g, HAIR, 11, rim, 'round', 'round'); fill(g, HAIR, BLACK);
  clip(g, HAIR, () => { for (const q of [[-92, -300, -84, -400, -6, -452], [-54, -310, -40, -398, 38, -462], [-14, -318, 4, -400, 84, -462], [28, -318, 46, -396, 124, -446], [74, -312, 92, -374, 152, -410]]) cut(g, q, 9, CREAM, 0.4, 0, 0); cut(g, [-126, -250, -132, -330, -88, -404], 5, CREAM); });
  g.restore();
}
export const neck = (g) => { fill(g, 'M-78 -60L-84 60H84L78 -60Z', GOLD); fill(g, 'M-78 -40L-70 -26L-34 6H40L78 -26V60H-84L-80 0Z', RED); };

// his emblem
export function comb(g, x, y, w, c, o = {}) { const h = w * (o.h ?? 0.5), n = o.n ?? 9, sp = h * 0.36, tw = w / (n + (n - 1) * 0.62), a = o.a ?? 0; at(g, x, y, a, 1, () => { rect(g, -w / 2, -h / 2, w, sp, c); for (let i = 0; i < n; i++) { const k = i === 0 || i === n - 1 ? 1.35 : 1; rect(g, -w / 2 + i * tw * 1.62 - (i === n - 1 ? tw * 0.35 : 0), -h / 2 + sp - 0.5, tw * k, h - sp, c); } }); }
// one medal: ribbon and metal. kind 0..5
export function medal(g, x, y, k, s = 1) { at(g, x, y, 0, s, () => { const R = [[CREAM, BLACK], [BLACK, GOLD], [GOLD, BLACK], [CREAM, GOLD], [BLACK, CREAM], [GOLD, CREAM]][k % 6]; rect(g, -17, 0, 34, 30, R[0]); rect(g, -5, 0, 10, 30, R[1]); if (k % 3 === 0) { disc(g, 0, 50, 21, GOLD); disc(g, 0, 50, 12, BLACK); } else if (k % 3 === 1) { poly(g, [[-20, 32], [20, 32], [12, 72], [-12, 72]], GOLD); comb(g, 0, 50, 22, BLACK, { n: 5, h: 0.6 }); } else { poly(g, [[0, 28], [21, 50], [0, 72], [-21, 50]], GOLD); disc(g, 0, 50, 7, BLACK); } }); }
function epaulette(g, s) { g.save(); g.scale(s, 1); at(g, 300, 96, 0.12, 1, () => { for (let i = 0; i < 9; i++) rect(g, -80 + i * 20, 14, 13, 74, GOLD); fill(g, 'M-104 -22H76Q100 -22 100 4V22H-104Z', GOLD); rect(g, -104, 2, 204, 7, BLACK); comb(g, 20, -10, 60, BLACK, { n: 7, h: 0.3 }); }); g.restore(); }
// the body from the collar down to the belt: 0,0 is where the neck meets the collar
export function chest(g, o = {}) {
  fill(g, 'M-88 30L-296 84C-342 98 -356 150 -346 214L-236 676H236L346 214C356 150 342 98 296 84L88 30Z', RED);
  fill(g, 'M346 214L236 676H160L262 300L304 87C344 98 356 150 346 214Z', BLACK);                                                    // his far side
  if (o.sash !== false) { fill(g, 'M-262 74L-168 50L236 610V676H196Z', CREAM); fill(g, 'M-168 50L-146 45L236 580V610Z', GOLD); }
  for (const x of [-46, 46]) for (let i = 0; i < 6; i++) disc(g, x, 128 + i * 94, 13, GOLD), disc(g, x, 128 + i * 94, 5, BLACK);
  const M = [[118, 150, 0], [170, 146, 1], [222, 144, 2], [118, 240, 3], [170, 236, 4], [222, 234, 5], [160, 326, 0], [212, 324, 1], [196, 412, 2], [-122, 300, 1], [-174, 300, 0], [-226, 296, 4], [-126, 392, 5], [-178, 390, 3], [-134, 482, 2], [-186, 478, 1]];
  if (o.medals !== false) M.forEach(([x, y, k]) => medal(g, x, y, k, 0.96));
  both(g, () => epaulette(g, 1));
  collar(g); rect(g, -238, 650, 476, 46, BLACK); rect(g, -44, 640, 88, 66, GOLD); comb(g, 0, 673, 54, BLACK, { n: 6, h: 0.7 });
}
export const collar = (g) => { fill(g, 'M-90 -34L-98 62L0 84L98 62L90 -34L0 -12Z', BLACK); comb(g, -50, 26, 46, GOLD, { n: 6, h: 0.62, a: 0.12 }); comb(g, 50, 26, 46, GOLD, { n: 6, h: 0.62, a: -0.12 }); };
// all of him, walking towards us or standing. x, y: where the neck meets the collar. o.walk: a phase in steps (0.. ), or null;
// o.arms 'behind' (his hands behind his back) | 'down' | false; o.head: options for his head
export function general(g, x, y, s, o = {}) {
  const w = o.walk, on = w != null, ph = on ? w * Math.PI : 0, bob = on ? -Math.abs(Math.sin(ph)) * 12 : 0, sway = on ? Math.sin(ph) * 0.012 : 0;
  at(g, x, y + bob * s, sway, s, () => {
    if (o.legs !== false) legs(g, on ? ph : null, o.legC);
    if (o.arms === 'behind') both(g, (_, k) => { fill(g, 'M270 90L346 122C382 146 398 220 410 330Q418 398 388 436L262 566L206 520L318 392L296 250Z', k > 0 ? BLACK : RED); if (k < 0) { cut(g, [398, 396, 356, 380, 322, 392], 7, BLACK, 0.2, 1, 0); cut(g, [404, 420, 372, 416, 344, 430], 5, BLACK, 0.2, 1, 0); } });
    fill(g, 'M-240 640L-286 860Q-140 900 -14 868L0 700L14 868Q140 900 286 860L240 640Z', RED); fill(g, 'M150 890Q230 878 286 860L240 640H170Z', BLACK);
    chest(g, o); neck(g); collar(g);
    at(g, 0, 0, on ? -sway * 1.2 : 0, 1, () => head(g, o.head || {}));
  });
}
function legs(g, ph, dark = GOLD) { for (const k of [-1, 1]) { const up = ph == null ? 0 : Math.max(0, Math.sin(ph + (k > 0 ? 0 : Math.PI))), f = 1 + up * 0.10, y = -up * 120, c = k > 0 ? dark : CREAM; g.save(); g.scale(k, 1); fill(g, `M10 700L212 700L${196 + up * 10} ${1090 + y * 0.7}L${40} ${1090 + y * 0.7}Z`, c); poly(g, [[180, 700], [206, 700], [192 + up * 10, 1090 + y * 0.7], [170 + up * 8, 1090 + y * 0.7]], k > 0 && dark === GOLD ? BLACK : GOLD); at(g, 116, 1090 + y * 0.7, 0, f, () => { fill(g, `M-86 -26H86L72 330L96 400Q92 424 60 424H-60Q-92 424 -96 400L-72 330Z`, BLACK); poly(g, [[-62, 6], [-42, 6], [-40, 320], [-54, 320]], CREAM); fill(g, 'M-70 352Q0 330 70 352L78 392H-78Z', k > 0 ? GOLD : CREAM); fill(g, 'M-62 362Q0 344 62 362L68 384H-68Z', BLACK); }); g.restore(); } }

// shaving foam: one white shape with a wavy edge. o.gone: stripes already shaved, [x, from y, to y, width]; o.neck: foam on his throat too
const FOAM = 'M-122 -200Q-108 -172 -92 -160Q-78 -134 -52 -122Q-36 -102 -12 -98Q4 -92 22 -98Q42 -102 58 -122Q80 -134 96 -160Q110 -172 123 -200Q138 -156 124 -114Q128 -72 102 -50Q94 -12 62 -2Q44 22 14 14Q-10 28 -36 12Q-66 12 -78 -16Q-106 -28 -110 -62Q-130 -92 -124 -128Q-136 -160 -122 -200Z';
export const lather = (o = {}) => (g, F) => { const tn = F(0); g.save(); g.translate(tn * 0.7, 0); line(g, FOAM, 13, GOLD, 'round', 'round'); fill(g, FOAM, CREAM); clip(g, FOAM, () => { fill(g, 'M140 -210L84 -150Q112 -96 86 -44Q60 0 20 24L150 40Z', GOLD); for (const q of [[-104, -130, -92, -146, -80, -130], [-98, -86, -84, -100, -72, -84], [-60, -96, -48, -108, -36, -96], [-70, -40, -56, -54, -42, -38], [-22, -14, -8, -26, 6, -12], [40, -20, 52, -32, 62, -18], [44, -94, 58, -106, 70, -92]]) cut(g, q, 5, GOLD); }); for (const [x, a, b, w] of o.gone || []) { clip(g, FOAM, () => { g.fillStyle = GOLD; g.beginPath(); g.roundRect(x - w / 2, Math.min(a, b), w, Math.abs(b - a), 8); g.fill(); }); } g.restore(); };
export const throat = (g, gone = []) => { fill(g, 'M-80 -20Q-96 16 -74 46Q-40 66 -4 56Q36 68 72 46Q94 16 80 -20Z', CREAM); for (const [x, w] of gone) { g.fillStyle = GOLD; g.fillRect(x - w / 2, -24, w, 74); } };
// the chair he's shaved in, and the cape that goes round him. 0,0 is his neck; shrug lifts his shoulders
export function chair(g) { fill(g, 'M-226 640V-330Q-226 -540 0 -548Q226 -540 226 -330V640Z', GOLD); fill(g, 'M-200 640V-322Q-200 -514 0 -522Q200 -514 200 -322V640Z', RED); for (const [x, y] of [[-150, -330], [-120, -440], [0, -490], [-160, -200], [150, -330], [120, -440], [160, -200]]) disc(g, x, y, 9, GOLD); }
// with nobody in it: a seat, and two arms
export function empty(g) { chair(g); fill(g, 'M-206 250H206L250 330H-250Z', GOLD); rect(g, -250, 326, 500, 26, BLACK); rect(g, -232, 352, 464, 400, GOLD); rect(g, -206, 372, 412, 400, RED); for (const k of [-1, 1]) { g.save(); g.scale(k, 1); fill(g, 'M190 90H262Q292 92 292 122V150H190Z', GOLD); rect(g, 206, 146, 62, 200, BLACK); g.restore(); } }
export function cape(g, up = 0) { const y = -up * 34; fill(g, `M-90 14Q-250 ${40 + y} -330 ${130 + y}Q-390 ${210 + y} -410 420L-470 1100H470L410 420Q390 ${210 + y} 330 ${130 + y}Q250 ${40 + y} 90 14Z`, BLACK); for (const k of [-4, -3, -2, -1, 0, 1, 2, 3, 4]) line(g, `M${k * 18} 70Q${k * 70} ${150 + y * Math.abs(k) / 4} ${k * 96} 1100`, 6, CREAM); fill(g, 'M-92 2Q0 40 92 2L98 46Q0 86 -98 46Z', CREAM); disc(g, 0, 58, 11, GOLD); }
// the same cape, thrown back off one shoulder to get at a razor: his own coat, his own medals. Then his arm goes on top
export function opened(g) { fill(g, 'M64 44L296 84C342 98 356 150 346 214L322 640L250 1100H150L64 120Z', RED); fill(g, 'M64 44L92 50Q120 300 236 1100H150L64 120Z', BLACK); line(g, 'M92 50Q124 330 240 1100', 8, CREAM); for (const [x, y, k] of [[150, 152, 0], [202, 148, 1], [168, 246, 3], [220, 242, 4]]) medal(g, x, y, k, 0.96); at(g, 0, 0, 0, 1, () => epaulette(g, 1)); fill(g, 'M-92 2Q0 40 92 2L98 46Q0 86 -98 46Z', CREAM); disc(g, 0, 58, 11, GOLD); }
// the back of his head: we're standing behind him
export function behind(g, rim = null) { const B = 'M-124 -170C-150 -260 -150 -392 -78 -452C-14 -510 104 -516 158 -450C190 -408 184 -356 150 -330C152 -270 140 -210 124 -170C112 -110 92 -78 60 -60H-60C-92 -78 -112 -110 -124 -170Z'; if (rim) line(g, B, 12, rim, 'round', 'round'); fill(g, 'M-72 -60L-80 60H80L72 -60Z', GOLD); fill(g, 'M-118 -236L-140 -240L-142 -196L-124 -166ZM118 -236L140 -240L142 -196L124 -166Z', GOLD); fill(g, 'M-124 -170C-150 -260 -150 -392 -78 -452C-14 -510 104 -516 158 -450C190 -408 184 -356 150 -330C152 -270 140 -210 124 -170C112 -110 92 -78 60 -60H-60C-92 -78 -112 -110 -124 -170Z', BLACK); for (const q of [[-92, -200, -112, -330, -40, -440], [-50, -150, -78, -320, 10, -462], [0, -120, -30, -310, 66, -466], [46, -140, 28, -300, 116, -440], [88, -190, 84, -300, 150, -396]]) cut(g, q, 9, CREAM, 0.5); }
