// her.js: the barber. One head, always from the side, in two sets of colours: his four inks at the palace, her own at home.
import { CREAM, RED, BLACK, GOLD, clamp, lerp, fill, line, rect, disc, oval, poly, at, clip, bar, elbow } from './ink.js';
import { cut } from './general.js'; import { hand } from './hands.js';
export const INKS = { skin: GOLD, light: CREAM, shade: BLACK, hair: BLACK, streak: CREAM, line: BLACK, white: CREAM, iris: BLACK, lip: RED, comb: CREAM, ring: CREAM };
export const DAY = { skin: '#c78a5c', light: '#ecbd90', shade: '#8f5538', hair: '#2f2733', streak: '#ddd8dc', line: '#40252a', white: '#fdf8ee', iris: '#40252a', lip: '#a9553f', comb: '#e6b84f', ring: '#e6b84f' };
const D = 'M14 30L18 -36L56 -40Q74 -44 75 -60Q74 -70 67 -77L77 -86L70 -93L79 -103L70 -116L101 -125Q108 -131 103 -140L88 -160L80 -178L84 -194L73 -232Q40 -262 -16 -254Q-72 -238 -78 -178Q-78 -130 -60 -100L-56 30Z';
const HAIR = 'M80 -212Q64 -252 18 -264Q-46 -276 -86 -228Q-104 -186 -84 -138Q-76 -116 -60 -100L-42 -122Q-36 -152 -10 -168Q26 -184 62 -190Q80 -198 80 -212Z';
// lid 0 open .. 1 shut; look -1 back .. 1 forward; lookY -1 up .. 1 down; brow -1..1; mouth 'flat' | 'chew' (o.chew 0..1) | 'open'
export function herHead(g, P, o = {}) {
  const lid = o.lid ?? 0.5, br = o.brow ?? 0.1;
  oval(g, -82, -262, 50, 45, P.hair); cut(g, [-118, -270, -96, -304, -52, -286], 6, P.streak); cut(g, [-124, -250, -92, -232, -56, -240], 5, P.streak);
  // the comb she keeps in it
  if (o.comb !== false) at(g, -96, -300, -0.5, 1, () => { rect(g, -40, -14, 84, 13, P.comb); for (let i = 0; i < 8; i++) rect(g, -40 + i * 11.3, -2, 5.4, 26, P.comb); });
  fill(g, D, P.skin);
  clip(g, D, () => { poly(g, [[34, -280], [130, -280], [130, -112], [62, -114], [48, -92], [58, -56], [50, -30], [34, -30], [28, -92], [46, -150], [40, -200]], P.light); poly(g, [[-100, 40], [-100, -90], [-44, -98], [-14, -56], [40, -36], [60, -26], [30, 40]], P.shade); });
  // ear and earring
  fill(g, 'M-32 -166Q0 -176 0 -148Q-2 -120 -22 -114Q-34 -134 -32 -166Z', P.skin); cut(g, [-6, -158, -26, -152, -16, -124], 5, P.line); g.strokeStyle = P.ring; g.lineWidth = 4; g.beginPath(); g.arc(-20, -100, 9, 0, 6.3); g.stroke();
  // eye: a heavy lid, a bag under it, two lines at the corner
  const E = 'M26 -160Q42 -178 66 -172L70 -152Q46 -146 26 -160Z', y = lerp(-178, -151, lid);
  fill(g, E, P.white); clip(g, E, () => { oval(g, 57 + (o.look ?? 0) * 6, -161 + (o.lookY ?? 0) * 5, 9, 11.5, P.iris); poly(g, [[20, -190], [80, -190], [80, y - 3], [20, y + 4]], P.light); });
  cut(g, [22, -159, 42, y - 7, 74, y + 1], 7.5, P.line, 0.6, 0.2, 0.5); const fine = o.fine !== false; if (fine) { cut(g, [32, -146, 50, -137, 68, -144], 3.4, P.line); cut(g, [24, -188, 46, -200, 74, -190], 3, P.line);
    cut(g, [6, -166, 14, -162, 20, -160], 3, P.line); cut(g, [6, -152, 14, -154, 20, -156], 3, P.line); }
  cut(g, [22, -204 - br * 6, 48, -222 - br * 14, 80, -204 - br * 6], 10, P.hair === '#1b1614' ? P.line : P.hair, 0.5, 0.35, 0.3);
  // mouth
  if (fine) cut(g, [62, -112, 46, -104, 46, -82], 3.6, P.line);
  if (o.mouth === 'chew') { const c = o.chew ?? 0; cut(g, [78, -92, 66, -90 + c * 3, 54, -92], 5, P.line, 0.3, 0.6, 0); disc(g, 50, -78 + c * 3, 8, P.light); }
  else if (o.mouth === 'open') { fill(g, 'M82 -106L52 -92L80 -74Z', P.line); }
  else { fill(g, 'M79 -103Q66 -102 58 -94L70 -92L77 -86Q66 -82 58 -91Z', P.lip); cut(g, [78, -94, 64, -94, 48, -90], 5, P.line, 0.3, 0.6, 0); }
  fill(g, HAIR, P.hair); clip(g, HAIR, () => { cut(g, [82, -206, 24, -262, -90, -236], 20, P.streak, 0.35); cut(g, [58, -194, 0, -216, -84, -200], 4, P.streak); });
  cut(g, [-56, -104, -40, -84, -46, -66], 4, P.hair);
}
