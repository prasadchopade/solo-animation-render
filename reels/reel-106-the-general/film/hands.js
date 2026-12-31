// hands.js: a small set of hands, used everywhere. The wrist is 0,0 and the hand points along +x; it's about 170 long, for a
// head 240 high. Fingers are capsules with a joint; the dark cuts between them only show inside the hand.
import { CREAM, RED, BLACK, GOLD, TAU, at } from './ink.js';
const cap = (p, a, b, ra, rb = ra) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), h = Math.PI / 2; p.moveTo(a[0] + Math.cos(an + h) * ra, a[1] + Math.sin(an + h) * ra); p.arc(a[0], a[1], ra, an + h, an + h + Math.PI); p.lineTo(b[0] + Math.cos(an - h) * rb, b[1] + Math.sin(an - h) * rb); p.arc(b[0], b[1], rb, an - h, an + h); p.closePath(); };
const finger = (F) => { const p = new Path2D(), r = F.r; for (let i = 0; i < F.p.length - 1; i++) cap(p, F.p[i], F.p[i + 1], r * (1 - 0.06 * i), r * (1 - 0.06 * (i + 1))); return p; };
// fingers are drawn in order, the last on top. palm: a closed outline
export const HANDS = {
  // holding something thin that points on along +x (a comb, a razor, a pen, a spoon, a knife): thumb on top
  hold: { palm: 'M-6 -30L34 -38Q64 -38 76 -22L84 14Q80 42 52 46L22 42Q4 36 -6 26Z', f: [{ p: [[40, 34], [72, 46], [62, 26]], r: 14 }, { p: [[52, 24], [92, 36], [84, 14]], r: 14.5 }, { p: [[56, 6], [104, 20], [100, 0]], r: 15 }, { p: [[52, -14], [104, -2], [124, -6]], r: 15 }, { p: [[14, -18], [58, -34], [112, -20]], r: 16 }] },
  // a fist round a thick handle that runs across it (a pan, an axe, the arm of a chair)
  fist: { palm: 'M-6 -32L30 -40Q74 -44 88 -20L90 26Q80 48 46 46L14 40Q0 36 -6 28Z', f: [{ p: [[84, 34], [54, 36]], r: 14 }, { p: [[92, 12], [54, 14]], r: 15 }, { p: [[94, -12], [54, -10]], r: 15.5 }, { p: [[86, -34], [50, -32]], r: 15 }, { p: [[14, -26], [44, -14], [62, 4]], r: 15 }] },
  // finger and thumb closed on something small: the tips meet at 138,-4
  pinch: { palm: 'M-6 -28L34 -36Q66 -36 78 -16L78 22Q66 42 40 42L10 36Q-2 32 -6 24Z', f: [{ p: [[56, 30], [96, 48], [120, 38]], r: 12 }, { p: [[64, 18], [108, 34], [134, 20]], r: 13 }, { p: [[66, 2], [114, 14], [136, 2]], r: 13.5 }, { p: [[64, -20], [112, -36], [140, -10]], r: 14 }, { p: [[18, -8], [66, 0], [132, 4]], r: 14.5 }] },
  // open, a little curled: resting, waiting, taking
  open: { palm: 'M-6 -30L34 -38Q74 -40 88 -22L90 22Q78 44 44 42L10 36Q-2 32 -6 26Z', f: [{ p: [[78, 28], [116, 38], [142, 32]], r: 12.5 }, { p: [[84, 12], [130, 18], [160, 12]], r: 13.5 }, { p: [[86, -6], [136, -6], [168, -10]], r: 14 }, { p: [[80, -24], [128, -30], [160, -34]], r: 14 }, { p: [[14, -14], [48, -48], [84, -62]], r: 15 }] },
  // flat against something, seen from its side: the fingers go up
  press: { palm: 'M-6 -28L28 -36L52 -40L62 8Q56 40 30 42L8 36Q-2 32 -6 24Z', f: [{ p: [[40, 26], [58, 44], [60, 66]], r: 13 }, { p: [[38, -24], [54, -64], [58, -104]], r: 13 }, { p: [[46, -20], [60, -62], [64, -112]], r: 13.5 }, { p: [[52, -18], [66, -58], [69, -100]], r: 13.5 }] },
};
// o: skin, line, light (a colour on the upper edges, or null), over: drawn between the fingers and the thumb (what it's holding)
export function hand(g, kind, x, y, a = 0, s = 1, o = {}) {
  const H = HANDS[kind], skin = o.skin || GOLD, dark = o.line || BLACK, lw = o.lw ?? 5; const [sx, sy] = Array.isArray(s) ? s : [s, s];
  at(g, x, y, a, [sx, sy], () => {
    const palm = new Path2D(H.palm), all = new Path2D(H.palm), F = H.f.map((q) => ({ p: finger(q), q })); F.forEach((f) => all.addPath(f.p));
    const n = F.length, thumb = kind === 'press' ? -1 : n - 1;
    const body = (from, to, withPalm) => { g.save(); g.clip(all); if (withPalm) { g.fillStyle = skin; g.fill(palm); if (o.light) { g.save(); g.clip(palm); g.fillStyle = o.light; g.fillRect(-20, -60, 140, 34); g.restore(); } } for (let i = from; i < to; i++) { g.strokeStyle = dark; g.lineWidth = lw * 2; g.stroke(F[i].p); g.fillStyle = skin; g.fill(F[i].p); if (o.light) { g.save(); g.clip(F[i].p); g.strokeStyle = o.light; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); F[i].q.p.forEach(([u, v], j) => (j ? g.lineTo(u, v - F[i].q.r * 0.72) : g.moveTo(u, v - F[i].q.r * 0.72))); g.stroke(); g.restore(); } } g.restore(); };
    g.fillStyle = skin; g.fill(all);
    if (thumb < 0) body(0, n, true); else { body(0, thumb, true); o.over && o.over(g); body(thumb, n, false); }
  });
}
