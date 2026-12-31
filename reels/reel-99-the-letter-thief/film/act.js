// act.js: how people move. Everything is a function of time or distance; nothing remembers the frame before.
import { clamp, lerp, smooth, ramp } from './kit3.js';

export const TAU = Math.PI * 2;
/** eased 0 → 1 between a and b; k: 'io' both ends, 'o' arrives softly, 'i' leaves softly */
export const ez = (t, a, b, k = 'io') => { const x = clamp((t - a) / (b - a)); return k === 'o' ? 1 - (1 - x) ** 3 : k === 'i' ? x ** 3 : k === 'l' ? x : x * x * x * (x * (x * 6 - 15) + 10); };
/** a spring let go at t0: 0 → 1, overshooting a little */
export const spring = (t, t0, f = 3, d = 5) => { const x = t - t0; if (x <= 0) return 0; return 1 - Math.exp(-d * x) * (Math.cos(TAU * f * x) + (d / (TAU * f)) * Math.sin(TAU * f * x)); };
export const mix3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
/** a value through keys [[t, v], …], eased between them; v can be a number or an array */
export const keys = (t, K, k = 'io') => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = ez(t, K[i - 1][0], K[i][0], K[i][2] || k), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? mix3(a, b, u) : lerp(a, b, u); } return K[K.length - 1][1]; };
/** the legs of a walk or a run, in the person's own space. d: distance gone (m); L: metres per full stride (two steps); run: 0 walk … 1 run */
export function legs(d, L, o = {}) {
  const run = o.run ?? 0, st = lerp(0.60, 0.36, run), lift = o.lift ?? lerp(0.07, 0.16, run), w = o.w ?? 0.07, foot = (ph, s) => { ph = ((ph % 1) + 1) % 1; let z, y = 0, pit = 0; if (ph < st) z = L * st * (0.5 - ph / st); else { const u = (ph - st) / (1 - st), e = u * u * (3 - 2 * u); z = L * st * (-0.5 + e); y = lift * Math.sin(Math.PI * u) * (1 + 0.5 * run * (1 - u)); pit = Math.sin(TAU * u) * (0.5 + 0.4 * run); } return { to: [s * w, y, z], dir: [s * 0.10, -pit, 1] }; };
  const p = d / L; return { footL: foot(p, 1), footR: foot(p + 0.5, -1), bob: (Math.cos(TAU * 2 * p + 0.6) * 0.5 - 0.5) * (o.bob ?? lerp(0.030, 0.055, run)), sway: Math.sin(TAU * p + 0.4), p };
}
export { clamp, lerp, smooth, ramp };
