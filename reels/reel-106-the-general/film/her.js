// her.js: the barber. One head, always from the side, in two sets of colours: his four inks at the palace, her own at home.
import { ink, CREAM, RED, BLACK, GOLD, clamp, lerp, fill, line, rect, disc, oval, poly, at, clip, bar, elbow } from './ink.js';
import { cut } from './general.js'; import { hand } from './hands.js';
export const INKS = { skin: GOLD, light: CREAM, shade: RED, hair: BLACK, streak: CREAM, line: BLACK, white: CREAM, iris: BLACK, lip: RED, comb: CREAM, ring: CREAM };
export const DAY = Object.fromEntries(Object.entries({ skin: '#d79a63', light: '#f0c794', shade: '#a9683f', hair: '#1b1614', streak: '#f6ecd4', line: '#2a1a16', white: '#fbf5e4', iris: '#1b1614', lip: '#cf4a33', comb: '#f6ecd4', ring: '#f6ecd4' }).map(([k, v]) => [k, ink(v)]));
const D = 'M14 30L18 -36L56 -40Q74 -44 75 -60Q74 -70 67 -77L77 -86L70 -93L79 -103L70 -116L97 -124Q103 -131 98 -140L86 -160L80 -178L84 -194L73 -232Q40 -262 -16 -254Q-72 -238 -78 -178Q-78 -130 -60 -100L-56 30Z';
const HAIR = 'M80 -212Q64 -252 18 -264Q-46 -276 -86 -228Q-104 -186 -84 -138Q-76 -116 -60 -100L-42 -122Q-36 -152 -10 -168Q26 -184 62 -190Q80 -198 80 -212Z';
// lid 0 open .. 1 shut; look -1 back .. 1 forward; lookY -1 up .. 1 down; brow -1..1; mouth 'flat' | 'chew' (o.chew 0..1) | 'open'
export function herHead(g, P, o = {}) {
  const lid = o.lid ?? 0.5, br = o.brow ?? 0.1;
  if (o.rim) { g.strokeStyle = o.rim; g.lineWidth = 10; g.beginPath(); g.ellipse(-82, -262, 50, 45, 0, 0, 6.3); g.stroke(); line(g, HAIR, 10, o.rim, 'round', 'round'); }
  oval(g, -82, -262, 50, 45, P.hair); cut(g, [-118, -270, -96, -304, -52, -286], 6, P.streak); cut(g, [-124, -250, -92, -232, -56, -240], 5, P.streak);
  // the comb she keeps in it
  if (o.comb !== false) at(g, -96, -300, -0.5, 1, () => { rect(g, -40, -14, 84, 13, P.comb); for (let i = 0; i < 8; i++) rect(g, -40 + i * 11.3, -2, 5.4, 26, P.comb); });
  fill(g, D, P.skin);
  clip(g, D, () => { poly(g, [[34, -280], [130, -280], [130, -112], [62, -114], [48, -92], [58, -56], [50, -30], [34, -30], [28, -92], [46, -150], [40, -200]], P.light); if (!o.jaw) poly(g, [[-90, -100], [-44, -98], [-12, -54], [40, -36], [72, -42], [40, -12], [-8, -6], [-46, -46]], P.shade); line(g, D, 9, P.skin, 'butt', 'round'); });
  if (o.jaw) { cut(g, [-46, -100, -36, -74, -10, -52], 6, P.line, 0.6, 0.1, 0.9); cut(g, [-12, -53, 14, -40, 50, -37], 6, P.line, 0.2, 0.9, 0.1); }
  // ear and earring
  fill(g, 'M-32 -166Q0 -176 0 -148Q-2 -120 -22 -114Q-34 -134 -32 -166Z', P.skin); cut(g, [-6, -158, -26, -152, -16, -124], 5, P.line); g.strokeStyle = P.ring; g.lineWidth = 4; g.beginPath(); g.arc(-20, -100, 9, 0, 6.3); g.stroke();
  // eye: a heavy lid, a bag under it, two lines at the corner
  const E = 'M26 -160Q42 -178 66 -172L70 -152Q46 -146 26 -160Z', y = lerp(-178, -151, lid);
  fill(g, E, P.white); clip(g, E, () => { oval(g, 57 + (o.look ?? 0) * 6, -161 + (o.lookY ?? 0) * 5, 9, 11.5, P.iris); poly(g, [[20, -190], [80, -190], [80, y - 3], [20, y + 4]], P.light); });
  cut(g, [22, -159, 42, y - 7, 74, y + 1], 7.5, P.line, 0.6, 0.2, 0.5); const fine = o.fine !== false; if (fine) { cut(g, [34, -144, 50, -136, 66, -143], 3.6, P.shade); cut(g, [24, -188, 46, -200, 74, -190], 3, P.line);
    cut(g, [4, -168, 12, -163, 19, -160], 3.4, P.shade); cut(g, [4, -150, 12, -153, 19, -156], 3.4, P.shade); }
  cut(g, [22, -204 - br * 6, 48, -222 - br * 14, 80, -204 - br * 6], 10, P.line, 0.5, 0.35, 0.3);
  // mouth
  if (fine) cut(g, [56, -112, 45, -104, 44, -88], 3.6, P.shade);
  if (o.mouth === 'chew') { const c = o.chew ?? 0; cut(g, [78, -92, 66, -90 + c * 3, 54, -92], 5, P.line, 0.3, 0.6, 0); disc(g, 50, -78 + c * 3, 8, P.light); }
  else if (o.mouth === 'open') { fill(g, 'M82 -106L52 -92L80 -74Z', P.line); }
  else { fill(g, 'M79 -103Q66 -102 58 -94L70 -92L77 -86Q66 -82 58 -91Z', P.lip); cut(g, [78, -94, 64, -94, 48, -90], 5, P.line, 0.3, 0.6, 0); }
  fill(g, HAIR, P.hair); clip(g, HAIR, () => { cut(g, [82, -206, 24, -262, -90, -236], 20, P.streak, 0.35); cut(g, [58, -194, 0, -216, -84, -200], 4, P.streak); });
  cut(g, [-56, -104, -40, -84, -46, -66], 4, P.hair);
}
// a sleeve striped like a barber's pole: it shows against cream, black, red and gold alike
export function sleeve(g, a, b, wa, wb, c1 = CREAM, c2 = RED) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]); at(g, a[0], a[1], an, 1, () => { const p = new Path2D(); p.arc(0, 0, wa / 2, Math.PI / 2, Math.PI * 1.5); p.lineTo(L, -wb / 2); p.arc(L, 0, wb / 2, -Math.PI / 2, Math.PI / 2); p.closePath(); fill(g, p, c1); g.save(); g.clip(p); for (let i = -3; i < L / 44 + 3; i++) poly(g, [[i * 44, -wa], [i * 44 + 20, -wa], [i * 44 + 20 + 50, wa], [i * 44 + 50, wa]], c2); line(g, p, wa > 120 ? 14 : 9, c2); g.restore(); }); }
// her at work, from the side, facing +x: a cream smock with striped sleeves rolled up, a black apron, scissors in the pocket. 0,0 is
// the base of her neck. H: where her near hand is, H2 the far one (behind her); hold, hold2: what's in it; la, lb: how long her arms are
export function barber(g, x, y, s, flip, o = {}) {
  at(g, x, y, o.lean || 0, [flip ? -s : s, s], () => {
    const arm = (H, far, a, holdFn, grip) => { if (!H) return; const S = [far ? 30 : 0, far ? 80 : 88], q = elbow(S, H, o.la ?? 200, o.lb ?? 196, o.bend ?? 1), u = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]); bar(g, q.E, q.W, 54, 38, GOLD, true); sleeve(g, S, q.E, far ? 74 : 84, far ? 64 : 72); at(g, q.E[0] + Math.cos(u) * 22, q.E[1] + Math.sin(u) * 22, u, 1, () => { rect(g, -14, -36, 30, 72, CREAM); rect(g, 14, -36, 6, 72, BLACK); }); hand(g, grip || 'hold', q.W[0], q.W[1], a ?? u, [0.78, (o.palm ?? 1) * 0.78], { skin: GOLD, light: CREAM, lw: 5, over: holdFn }); };
    arm(o.H2, true, o.a2, o.hold2, o.grip2);
    if (o.legs !== false) { bar(g, [-34, 520], [-40, 860], 64, 52, BLACK); if (o.legs !== 1) bar(g, [26, 520], [28, 860], 64, 52, BLACK); for (const q of o.legs === 1 ? [-40] : [-40, 28]) fill(g, `M${q - 28} 850H${q + 26}Q${q + 70} 862 ${q + 80} 896H${q - 30}Z`, BLACK); }
    { const M = 'M-58 14Q-28 -14 22 0Q60 14 68 86L80 320L92 640H-104L-86 110Q-84 40 -58 14Z'; fill(g, M, CREAM); clip(g, M, () => line(g, M, 9, GOLD, 'butt', 'round')); } fill(g, 'M-58 14Q-84 40 -86 110L-104 640H-66L-54 120Z', GOLD); fill(g, 'M70 176L80 320L92 640H-20L-26 176Z', BLACK); fill(g, 'M22 0L66 180H50L6 6Z', BLACK); if (o.belt !== false) rect(g, -92, 296, 176, 18, BLACK); rect(g, 6, 380, 66, 78, GOLD); line(g, 'M28 384V340M46 384V344', 7, CREAM); for (const q of [26, 48]) { g.strokeStyle = CREAM; g.lineWidth = 6; g.beginPath(); g.arc(q, 330, 11, 0, 6.3); g.stroke(); }
    at(g, 4, -4, o.nod || 0, 1, () => herHead(g, INKS, { fine: s > 1.5, comb: o.comb, rim: o.rim, ...(o.face || {}) }));
    fill(g, 'M-50 10L-44 -24Q-8 -4 22 -20L32 10Q0 30 -50 10Z', CREAM);
    arm(o.H, false, o.a, o.hold, o.grip);
  });
}
// a comb in her hand: call it as `hold`
export const holdComb = (g) => { rect(g, 40, -26, 176, 20, CREAM); for (let i = 0; i < 11; i++) rect(g, 92 + i * 11.4, -8, 6.4, 44, CREAM); };
