// Every shot and how long it runs (seconds), the moments the picture and the sound share (offsets inside a shot), and when each line is said.
const SHOTS = [
  ['first', 4.05], ['shake', 1.2, { streetBell: 0.56 }], ['scatter', 2.65, { words2: 1.36 }], ['yard', 2.0, { nest: 1.62 }], ['date', 2.2, { spoon: 1.73 }],
  ['foot', 1.65, { kick: 0.72 }], ['press', 1.5, { press: 0.7 }], ['back', 2.85, { bump: 1.98 }], ['number', 1.5, { bell: 0.62 }], ['turn', 1.1],
  ['old', 2.0], ['suit', 1.35], ['cour', 1.45], ['girl', 1.85], ['him', 2.2],
  ['out1', 1.6], ['palm', 3.35, { grab: 1.72 }], ['out2', 1.55], ['show', 1.55, { up: 0.25, out: 1.0 }],
  ['fist', 1.4], ['n17', 0.45], ['wall', 1.3, { slam: 0.4 }], ['small', 0.7], ['shoes', 0.8], ['shove', 0.6, { shove: 0.14 }], ['n14', 0.45], ['strong', 2.05], ['slack', 2.4, { limp: 0.55 }], ['eleven', 1.45],
  ['floor', 2.05, { drop: 0.6, slide: 0.72, stop: 1.7 }], ['ask', 2.3], ['puff', 2.75, { p1: 1.2, p2: 2.05 }], ['ours', 1.35], ['open', 4.15, { doors: 0.25 }], ['shut', 1.7, { bell2: 0.62 }], ['up', 2.5], ['again', 3.0, { words3: 1.75 }],
];
// line -> [shot, seconds into it]. The takes are placed by place_vo.py; the counting goes with her hands (film/said.js)
export const LINES = {
  n01: ['first', 0.1], n02: ['shake', 0.84], n03: ['yard', 0.2], n04: ['date', 0.12], n05: ['foot', 0.1], n06: ['press', 1.5], h01: ['back', 2.14],
  n07: ['old', 0.08], n08: ['suit', 0.14], n09: ['cour', 0.12], n10: ['girl', 0.1], n11: ['him', 0.16], s01: ['out1', 0.12], n12a: ['palm', 0.16], n12b: ['palm', 1.98], s02: ['out2', 0.12], n14: ['show', 0.17],
  n15: ['strong', 0.55], n16: ['eleven', 0.12], g01: ['ask', 0.8], n17: ['up', 0.42], n18: ['again', 0.2],
};
const fr = (x) => Math.round(x * 30) / 30;
export const CUTS = [], MARK = {}, SAY = {};
let T = 0; for (const [n, d, m] of SHOTS) { CUTS.push([n, fr(T)]); for (const k in m || {}) MARK[k] = +(fr(T) + m[k]).toFixed(4); T += d; }
export const END = fr(T);
for (const k in LINES) SAY[k] = +(CUTS.find((c) => c[0] === LINES[k][0])[1] + LINES[k][1]).toFixed(4);
// she counts as she pushes: one number to a push, 112 a minute. It starts before the doors open. Her hands go on after the last number: they don't stop for the bell
export const COUNT = { t0: +(CUTS.find((c) => c[0] === 'ours')[1] + 0.6).toFixed(4), step: 8 / 15, n: 10 };
for (let i = 0; i < COUNT.n; i++) SAY['k' + String(i + 1).padStart(2, '0')] = +(COUNT.t0 + i * COUNT.step).toFixed(4);
// how far down her hands are at time T: 0 up, 1 down
export const push = (T) => { const u = (T - COUNT.t0 + 0.06) / COUNT.step; if (u < 0) return 0; const f = u - Math.floor(u), s = (a, b) => { const t = Math.min(1, Math.max(0, (f - a) / (b - a))); return t * t * (3 - 2 * t); }; return f < 0.32 ? s(0, 0.27) : 1 - s(0.36, 0.86); };
