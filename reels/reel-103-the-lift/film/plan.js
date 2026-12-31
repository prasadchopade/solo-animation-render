// Every shot and how long it runs (seconds), the moments the picture and the sound share (offsets inside a shot), and when each line is said.
const SHOTS = [
  ['first', 4.05], ['shake', 1.2, { streetBell: 0.56 }], ['scatter', 2.65, { words2: 1.36 }], ['yard', 2.0, { nest: 1.62 }], ['date', 2.2, { spoon: 1.73 }],
  ['foot', 1.65, { kick: 0.72 }], ['press', 1.2, { press: 0.55 }], ['back', 3.25, { bump: 2.36 }], ['number', 1.5, { bell: 0.62 }], ['turn', 1.1],
  ['old', 2.0], ['suit', 1.35], ['cour', 1.45], ['girl', 1.85], ['him', 1.7],
  ['out1', 1.6], ['palm', 3.35, { grab: 1.72 }], ['out2', 1.55], ['show', 1.55, { up: 0.25, out: 1.0 }],
  ['fist', 1.4], ['n17', 0.45], ['wall', 1.3, { slam: 0.4 }], ['small', 0.7], ['shoes', 0.8], ['shove', 0.6, { shove: 0.14 }], ['n14', 0.45], ['strong', 2.05], ['slack', 2.4, { limp: 0.55 }], ['eleven', 1.45],
  ['floor', 2.05, { drop: 0.6, slide: 0.72, stop: 1.7 }], ['ask', 2.3], ['puff', 2.75, { p1: 1.2, p2: 2.05 }], ['ours', 1.35], ['open', 3.65, { doors: 0.1 }], ['shut', 1.7, { bell2: 0.62 }], ['up', 2.9, { look: 1.62 }], ['again', 3.0, { words3: 1.75 }],
];
// line -> [shot, seconds into it]. The takes are placed by place_vo.py
export const LINES = {
  n01: ['first', 0.1], n02: ['shake', 0.84], n03: ['yard', 0.2], n04: ['date', 0.12], n05: ['foot', 0.1], n06: ['back', 0.14], h01: ['back', 2.64],
  n07: ['old', 0.08], n08: ['suit', 0.14], n09: ['cour', 0.12], n10: ['girl', 0.1], n11: ['him', 0.16], s01: ['out1', 0.17], n12a: ['palm', 0.16], n12b: ['palm', 1.98], s02: ['out2', 0.12], n14: ['show', 0.17],
  n15: ['strong', 0.55], n16: ['eleven', 0.12], g01: ['ask', 0.8], c02: ['open', 0.35], g02: ['up', 0.42], n19: ['again', 0.42],
};
const fr = (x) => Math.round(x * 30) / 30;
export const CUTS = [], MARK = {}, SAY = {};
let T = 0; for (const [n, d, m] of SHOTS) { CUTS.push([n, fr(T)]); for (const k in m || {}) MARK[k] = +(fr(T) + m[k]).toFixed(4); T += d; }
export const END = fr(T);
for (const k in LINES) SAY[k] = +(CUTS.find((c) => c[0] === LINES[k][0])[1] + LINES[k][1]).toFixed(4);
// she counts as she pushes, a number to a push, 120 a minute: we join her at nine. Her hands go on after the last number: they don't stop for the bell
export const COUNT = { t0: SAY.c02, step: 0.5 };
// how far down her hands are at time T: 0 up, 1 down
export const push = (T) => { const u = (T - COUNT.t0 + 0.06) / COUNT.step, f = u - Math.floor(u), s = (a, b) => { const t = Math.min(1, Math.max(0, (f - a) / (b - a))); return t * t * (3 - 2 * t); }; return f < 0.32 ? s(0, 0.27) : 1 - s(0.36, 0.86); };
// his breath, on one clock for the picture and the sound. How long one breath takes at time T (seconds): it gets quicker floor by floor, and at MARK.limp it stops
const PER = [[0, 1.2], [4.05, 1.2], [12, 1.55], [17, 1.45], [20, 1.25], [27, 1.05], [31, 0.92], [36, 0.82], [38, 0.7], [42.5, 0.7], [44.2, 0.85], [46, 1.05]], AGAIN = CUTS.find((c) => c[0] === 'again')[1];
const per = (T) => { let i = 0; while (i < PER.length - 2 && T > PER[i + 1][0]) i++; const [a, u] = PER[i], [b, v] = PER[i + 1]; return u + (v - u) * Math.min(1, Math.max(0, (T - a) / (b - a))); }, PH = [0.21]; for (let i = 0; i < 48 * 60; i++) PH.push(PH[i] + 1 / 60 / per(i / 60));
const phase = (T) => { const x = Math.max(0, T) * 60, i = Math.min(PH.length - 2, Math.floor(x)); return PH[i] + (PH[i + 1] - PH[i]) * (x - i); };
export const IN = 0.3;     // this much of a breath is the breath in
// 0 empty, 1 full. The last picture is the first one again, breath and all
export const air = (T0) => { let T = T0 >= AGAIN - 1e-6 ? T0 - AGAIN : T0; if (T > MARK.limp) return 0.12; const u = phase(T) % 1, s = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; return u < IN ? s(0, IN, u) : 1 - s(IN, 1, u); };
// every breath as [in from, out from, until], for the sound
export const BREATHS = []; { let n = Math.floor(phase(0)); const at = (p) => { let a = 0, b = 47.9; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; phase(m) < p ? (a = m) : (b = m); } return a; }; for (let i = n; ; i++) { const a = i <= phase(0) ? -(phase(0) - i) * per(0) : at(i), b = i + IN <= phase(0) ? -(phase(0) - i - IN) * per(0) : at(i + IN), c = at(i + 1); if (a > MARK.limp) break; BREATHS.push([a, b, Math.min(c, MARK.limp)].map((v) => +v.toFixed(4))); if (c >= MARK.limp) break; } }
