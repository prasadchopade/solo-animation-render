// hands.js: a small set of hands, used everywhere. Cut in planes like the faces: one block, a thumb, and a few dark slits between
// the fingers. The wrist is 0,0 and the hand points along +x; it's about 170 long open and 105 closed, for a head 240 high.
import { CREAM, BLACK, GOLD, at, fill, line } from './ink.js';
const slits = (g, L, c, w) => { for (const [a, b, x, y] of L) line(g, `M${a} ${b}L${x} ${y}`, w, c, 'round'); };
const thumb = (g, d, P, w, light) => { line(g, d, w * 2, P.line, 'butt', 'round'); fill(g, d, P.skin); if (light && P.light) fill(g, light, P.light); };
export const HANDS = {
  // holding something thin that points on along +x (a comb, a razor, a pen, a knife): the thumb's on top of it
  hold: { block: 'M-6 -26L28 -37Q58 -42 84 -30Q104 -18 106 2Q104 26 84 40Q58 50 28 43L-6 28Z', light: 'M-6 -26L28 -37Q58 -42 84 -30Q100 -20 105 -6L70 -18L28 -20L-6 -10Z', slits: [[62, 4, 104, 5], [58, 19, 98, 22], [56, 33, 82, 38]], thumb: 'M8 -20L42 -33L82 -31Q108 -26 110 -15Q106 -5 84 -9L48 -9L18 4Z', tlight: 'M8 -20L42 -33L82 -31Q100 -28 106 -21L48 -22L12 -10Z' },
  // a fist round a handle that runs across it (a pan, an axe, a bag)
  fist: { block: 'M-6 -29L22 -42Q58 -50 84 -38Q100 -26 100 -4Q100 22 88 36Q66 50 20 43L-6 28Z', light: 'M-6 -29L22 -42Q58 -50 84 -38Q94 -30 98 -18L30 -24L-6 -12Z', slits: [[56, -20, 98, -21], [58, -1, 100, -1], [56, 18, 95, 19]], thumb: 'M10 -8L34 -20Q56 -18 68 0Q72 14 60 17Q46 14 36 6L16 16Z', tlight: null },
  // finger and thumb closed on something small: the tips meet at 138, 0
  pinch: { block: 'M-6 -26L28 -36L70 -34L92 -14Q100 12 88 32Q66 46 28 42L-6 27Z', light: 'M-6 -26L28 -36L70 -34L84 -22L28 -20L-6 -10Z', slits: [[62, 12, 94, 13], [60, 27, 86, 30]], index: 'M58 -34L104 -37Q122 -34 144 -6L134 4L102 -16L66 -12Z', thumb: 'M16 -4L58 -8L132 -4Q146 2 134 10L82 17L24 15Z', tlight: 'M16 -4L58 -8L132 -4L128 1L58 1L20 4Z' },
  // open, a little curled: resting, waiting, taking
  open: { block: 'M-6 -26L28 -37L72 -36L140 -32Q168 -26 166 -16L152 4Q148 16 126 26L80 36L28 42L-6 27Z', light: 'M-6 -26L28 -37L72 -36L140 -32Q160 -28 164 -20L72 -22L-6 -10Z', slits: [[84, -12, 162, -12], [84, 4, 148, 6], [82, 19, 126, 22]], thumb: 'M12 -22L38 -54L74 -68Q92 -66 84 -54L58 -38L40 -14Z', tlight: null },
  // flat against something, seen from its side: the fingers go up
  press: { block: 'M-6 -26L24 -34L38 -60L44 -108Q52 -120 62 -108L68 -40Q70 -6 58 16Q40 40 20 40L-6 26Z', light: null, slits: [[53, -100, 53, -38]], thumb: 'M22 12L44 28Q56 44 50 62Q40 66 32 50L12 30Z', tlight: null },
};
// o: skin, line, light (a colour on the upper planes, or null), over: what it's holding, drawn between the fingers and the thumb
export function hand(g, kind, x, y, a = 0, s = 1, o = {}) {
  const H = HANDS[kind], P = { skin: o.skin || GOLD, line: o.line || BLACK, light: o.light || null }, w = o.lw ?? 5; const [sx, sy] = Array.isArray(s) ? s : [s, s];
  at(g, x, y, a, [sx, sy], () => {
    fill(g, H.block, P.skin); if (P.light && H.light) fill(g, H.light, P.light); slits(g, H.slits, P.line, w);
    if (H.index) { line(g, H.index, w, P.line, 'butt', 'round'); fill(g, H.index, P.skin); if (P.light) fill(g, 'M58 -34L104 -37Q122 -34 140 -11L104 -28L62 -25Z', P.light); }
    o.over && o.over(g);
    if (H.thumb) thumb(g, H.thumb, P, w * 0.8, H.tlight);
  });
}
