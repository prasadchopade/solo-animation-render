// side.js: everybody else in his country, seen from the side. Head space: 0,0 is where the neck meets the collar at the front of
// the throat; the face looks along +x; a head is 240 high. Each person is one outline, one hair shape, and what the face does.
import { CREAM, RED, BLACK, GOLD, fill, line, rect, disc, oval, poly, at, clip, path } from './ink.js';
import { cut } from './general.js';
// outlines run from the front of the neck, round the face, to the nape
export const FACES = {
  kid: { d: 'M8 20L10 -34Q48 -34 60 -54Q62 -64 56 -74L66 -82L58 -90L66 -99L60 -110L76 -114Q87 -121 80 -133L68 -146Q80 -184 64 -222Q36 -264 -20 -262Q-84 -248 -90 -180Q-88 -124 -56 -98L-46 20Z', eye: [42, -146], mouth: [62, -90], ear: [-16, -132] },
  man: { d: 'M14 20L20 -34L58 -40Q72 -44 72 -60L66 -74L76 -84L68 -92L78 -102L70 -114L95 -125Q100 -133 93 -140L76 -172L82 -186L70 -226Q36 -262 -20 -254Q-74 -238 -80 -176Q-80 -130 -64 -100L-62 20Z', eye: [50, -164], mouth: [70, -92], ear: [-14, -142] },
  thin: { d: 'M14 20L16 -40L58 -34Q74 -36 74 -52L66 -72L76 -82L68 -90L76 -100L68 -113L87 -117Q97 -123 89 -134L73 -158L79 -192L66 -236Q34 -264 -14 -256Q-64 -240 -68 -180Q-66 -130 -54 -100L-52 20Z', eye: [48, -168], mouth: [70, -90], ear: [-12, -146] },
  egg: { d: 'M18 20L26 -22Q58 -20 70 -46Q74 -58 66 -72L76 -82L68 -90L78 -100L72 -112Q104 -112 104 -132Q102 -146 82 -146L72 -166Q76 -214 40 -250Q4 -280 -36 -256Q-84 -224 -86 -150Q-84 -90 -66 -60L-62 20Z', eye: [48, -158], mouth: [70, -90], ear: [-16, -138] },
  old: { d: 'M8 20L6 -30L30 -34Q70 -28 78 -50Q82 -64 66 -74L62 -82L70 -92L62 -104L64 -113L88 -113Q102 -118 97 -131L79 -156L76 -172L83 -187L68 -222Q34 -254 -18 -248Q-70 -232 -76 -174Q-76 -130 -62 -104L-60 20Z', eye: [48, -160], mouth: [64, -82], ear: [-12, -138] },
  broad: { d: 'M16 20L20 -30L54 -36Q76 -42 75 -58L66 -70L84 -80L73 -90L86 -101L71 -113L84 -115Q99 -121 91 -137L72 -156L80 -184L68 -230Q34 -264 -22 -256Q-78 -240 -84 -176Q-84 -128 -66 -98L-62 20Z', eye: [48, -162], mouth: [74, -91], ear: [-14, -142] },
  woman: { d: 'M10 20L12 -40L52 -44Q66 -48 66 -62L60 -76L72 -86L64 -93L73 -102L64 -115L80 -119Q94 -127 87 -139L70 -160L74 -184L62 -228Q34 -256 -18 -248Q-68 -232 -74 -174Q-74 -130 -58 -100L-54 20Z', eye: [46, -160], mouth: [66, -93], ear: [-12, -140] },
};
// o: face, hair(g), lid 0..1, brow -1..1 (down..up), mouth 'flat'|'blow'|'frown'|'open'|'smile', look -1..1, shade: the colour behind the jaw, light: the lit front, moustache
export function side(g, o = {}) {
  const F = FACES[o.face || 'man'], skin = o.skin || GOLD, light = o.light === undefined ? CREAM : o.light, shade = o.shade === undefined ? RED : o.shade, k = o.line || BLACK;
  fill(g, F.d, skin);
  clip(g, F.d, () => { if (light) poly(g, [[34, -270], [130, -270], [130, -108], [60, -112], [44, -88], [54, -36], [30, -36], [26, -96], [44, -150], [36, -200]], light); if (shade) poly(g, [[-90, -96], [-40, -92], [-8, -50], [44, -34], [70, -40], [40, -14], [-6, -8], [-44, -44]], shade); if (light) line(g, F.d, 9, skin, 'butt', 'round'); });
  // ear, eye, brow, mouth
  const [ex, ey] = F.eye, [mx, my] = F.mouth, [ax, ay] = F.ear, lid = o.lid ?? 0.25, br = o.brow ?? 0;
  fill(g, `M${ax - 16} ${ay - 22}Q${ax + 14} ${ay - 34} ${ax + 16} ${ay - 8}Q${ax + 14} ${ay + 18} ${ax - 6} ${ay + 26}Q${ax - 16} ${ay + 6} ${ax - 16} ${ay - 22}Z`, skin); cut(g, [ax + 8, ay - 18, ax - 12, ay - 12, ax - 2, ay + 14], 5, k);
  const E = `M${ex - 20} ${ey + 2}Q${ex - 4} ${ey - 16} ${ex + 14} ${ey - 10}L${ex + 16} ${ey + 8}Q${ex - 4} ${ey + 12} ${ex - 20} ${ey + 2}Z`;
  if (lid < 0.95) { fill(g, E, CREAM); clip(g, E, () => { oval(g, ex + 7 + (o.look ?? 0) * 5, ey - 1 + (o.lookY ?? 0) * 5, 8.5, 11, k); rect(g, ex - 24, ey - 24, 48, 10 + 24 * lid, light || skin); }); }
  const ly = ey - 14 + 24 * lid; cut(g, [ex - 24, ey + 2, ex - 4, ly - 4, ex + 18, ly + 4], 7, k, 0.6, 0.2, 0.4);
  if (o.brow !== null) cut(g, [ex - 22, ey - 26 - br * 6, ex, ey - 40 - br * 12, ex + 26, ey - 26 - br * 8], o.browW ?? 11, o.browC || k, 0.5, 0.3, 0.2);
  const M = o.mouth || 'flat';
  if (M === 'blow') { disc(g, mx - 2, my, 7, k); cut(g, [mx - 22, my - 26, mx - 34, my, mx - 20, my + 24], 5, k); }
  else if (M === 'open') { fill(g, `M${mx + 6} ${my - 10}L${mx - 26} ${my + 2}L${mx + 2} ${my + 20}Z`, k); }
  else cut(g, [mx + 4, my + (M === 'frown' ? 1 : 0), mx - 12, my + (M === 'smile' ? 6 : M === 'frown' ? -4 : 1), mx - 32, my + (M === 'smile' ? -8 : M === 'frown' ? 9 : 2)], 6, k, 0.3, 0.6, 0);
  o.moustache && o.moustache(g, mx, my); o.hair && o.hair(g);
  if (o.glasses) { g.strokeStyle = o.glasses; g.lineWidth = 7; g.beginPath(); g.ellipse(ex + 12, ey + 2, 25, 24, 0, 0, 7); g.stroke(); line(g, `M${ex - 14} ${ey - 2}L${ax + 6} ${ay - 14}`, 6, o.glasses); }
}
