// frame.js: the two cameras. His: from the other chair, and his face is always in the same place on the page, the same size.
// Theirs: the same camera, turned round.
import { C, ink, thru as T, draw, stroke, flat, at, wash, lerp, clamp, W, H, redraw, alive, box, seg, rnd, oval, poly } from './line.js';
import * as Wd from './world.js'; import * as K from './cast.js'; import * as N from './nurses.js'; import * as L from './letters.js'; import * as M from './magnus.js';
export const HIM = { x: 540, y: 880, s: 1.12 };               // where his face is, in every picture that has it
export const CAM = { hy: 1292, f: 2200, h: 0.86 };
export const HER = { x: 832, y: 486, s: 0.76 };               // her face, standing at his side
export const inHim = (g, fn) => at(g, HIM.x, HIM.y, 0, HIM.s, () => fn(g));
// an army doesn't change from one picture to the next, so it's drawn once and kept
const kept = new Map();
export function keep(g, key, fn) { let c = kept.get(key); const m = g.getTransform(), k = Math.hypot(m.a, m.b); const id = key + '|' + k.toFixed(3); c = kept.get(id); if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(W * k); c.height = Math.ceil(H * k); const q = c.getContext('2d'); q.scale(k, k); fn(q, k); kept.set(id, c); } g.drawImage(c, 0, 0, W, H); }
import { page } from './line.js';
export const still = (g, key, fn) => keep(g, key, (q) => { const m = g.getTransform(); page(q); fn(q); g.setTransform(m); page2(g, m); });
// put the page's own transform back after drawing on another canvas
function page2(g, m) { const s = g.getTransform(); g.setTransform(m.a, m.b, m.c, m.d, m.e, m.f); page(g); g.setTransform(s); }

export const BACK = { day: 'day', night: 'night', dawn: 'dawn' };
export function desert(g, light, side, o = {}) {
  wash(g, Wd.LIGHT[light].sky); still(g, `desert-${light}-${side}-${o.key || ''}`, (q) => { Wd.salt(q, CAM, light, { size: 1.6, seed: side === 'ours' ? 0 : 5 }); if (!o.empty) Wd.army(q, CAM, side === 'ours' ? Wd.ours : Wd.theirs, { x0: -9, x1: 9, z0: o.z0 ?? 14, z1: 46, dx: side === 'ours' ? 0.95 : 0.8, loose: side === 'ours' ? 0.7 : 0, dz: side === 'ours' ? 1.5 : 1.25, seed: side === 'ours' ? 0 : 9, scared: o.scared }); });
}
// her, whole. p: the pose: { face: {...}, L, R: arms, before, after: things drawn behind and in front of her body }
export function her(g, t, p = {}) {
  at(g, (p.x ?? HER.x), (p.y ?? HER.y), p.a ?? 0, p.s ?? HER.s, () => redraw(alive(t, 1), () => { const c = C.OURS, c2 = C.OURS2, sl = p.parka ? ink('#e3a52f') : c; p.behind && p.behind(g); if (p.L && p.L.under) K.arm(g, p.L, sl, C.HER); K.scrubs(g, c, c2, C.HER); if (p.parka) K.parka(g, ink('#e3a52f')); if (!p.noscope) K.scope(g, p.scope); if (p.L && !p.L.under) K.arm(g, p.L, sl, C.HER); p.mid && p.mid(g); if (p.R) K.arm(g, p.R, sl, C.HER); p.front && p.front(g); N.ours(g, p.face); p.over && p.over(g); }, 0.8));
}
// the ways she stands. L is the arm on our left
export const POSE = {
  idle: (o = {}) => ({ face: { lid: 0.34, ...o.face }, L: { S: [-172, 330], E: [-236, 600], W: [-190, 820] }, R: { S: [172, 330], E: [258, 590], W: [140, 742], hand: { kind: 'flat', a: 2.72, flip: 1, s: 0.8 } }, mid: (g) => K.clipboard(g, 60, 690, -0.1, 1.05, { back: 1 }) }),
  // winding up to hit a crow with a thermos
  raise: (o = {}) => ({ face: { lid: 0.06, dx: -0.95, dy: -0.25, turn: -0.5, brow: 0.5, ...o.face }, L: { S: [-172, 330], E: [-240, 590], W: [-130, 760] }, R: { S: [176, 330], E: [276, 484], W: [206, 244], hand: { kind: 'grip', a: -2.25, flip: 1, s: 0.84, over: (q) => K.thermos(q, 88, -62, 0, 1.12) } } }),
};
