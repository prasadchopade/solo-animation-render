// days.js — the mornings after: what moves, and when. Times are the film's own seconds.
(() => {
  const C = window.C, { W, H, lerp, clamp } = C, { K, cam, lag, blink, jit, boil } = MV, DAY = {};
  const show = (P, g, o) => { P.begin(); MORNING.scene(P, o); P.light(MORNING.light(o)); MORNING.glow(g, o); };
  // the box, his hand on it and what's coming out, shaken all together
  const pour = (t, o = {}) => { const w = Math.sin(t * 15.5) * (o.k ?? 1), dx = o.dx ?? 0, dy = o.dy ?? 0, a = o.a ?? 0; return { near: [930, 826, 986 + dx * 0.5, 1064 + dy * 0.6 + 3 * w, 806 + dx + 3 * w, 962 + dy + 8 * w, -1.63 + a + 0.045 * w], box: [696 + dx + 4 * w, 936 + dy + 9 * w, -2.04 + a + 0.055 * w] }; };

  // ------------------------------------------------------------------ TUESDAY. One plaster. She sees it, and he doesn't see anything: he's pouring in his sleep
  DAY.one = (t, g, P) => {
    const nod = (v) => K(v, [1.8, -0.06], [2.3, -0.10, 'sine'], [2.78, 0.17, 'io'], [2.96, 0.15, 'sine'], [3.1, 0.06, 'sine']), hx = (v) => K(v, [1.8, 176], [2.5, 176], [2.72, 180, 'sine'], [3.1, 178]), q = pour(t);
    show(P, g, { t, cam: cam(t, [1.8, { x: 676, y: 1046, z: 3.05 }], [1.94, { x: 675, y: 1044, z: 2.99 }, 'sine'], [2.72, { x: 528, y: 985, z: 1.17 }, 'sine'], [3.1, { x: 530, y: 990, z: 1.12 }, 'out2']), bowl: 392, mug: 654, inBowl: Math.round(K(t, [1.8, 8], [3.1, 34, 'lin'])), ...q, nearOn: [0], nearHand: { neat: true }, fall: [538 + (q.box[0] - 696), 1036, 398, 1172],
      man: { nod: nod(t), lid: 0, jaw: K(t, [1.8, 0.10], [2.34, 0.12], [2.74, 0.96, 'io'], [2.94, 0.86, 'sine'], [3.1, 0.40, 'io']), brow: K(t, [1.8, 0.4], [2.4, 0.4], [2.74, 1.1, 'io'], [3.1, 0.7]), breathe: K(t, [1.8, 0], [2.4, 0.2], [2.8, 1.6, 'io'], [3.1, 0.4]), bowA: -1.2 * lag(nod, t, { w: 15, z: 0.25 }) + 0.05 * Math.sin(t * 15.5) },
      girl: { x: hx(t), look: 0.78, lookY: K(t, [1.8, -0.55], [2.74, -0.55], [2.80, -0.95, 'out'], [2.98, -0.95], [3.04, -0.5, 'out']), lid: 1.28 * blink(t, 2.52), brow: -1, tilt: K(t, [1.8, 0], [2.4, 0], [2.7, -0.07, 'io'], [3.1, -0.05]), mouth: 'oh', bunch: 0.03 * Math.sin(t * 2.4), arm: [336, 1268, 292, K(t, [1.8, 1206], [2.5, 1206], [2.7, 1200, 'io'])] } });
  };

  // ------------------------------------------------------------------ WEDNESDAY. Three. His head goes down, and down, and up again
  DAY.two = (t, g, P) => {
    const nod = (v) => K(v, [4.4, -0.16], [4.90, -0.47, 'in2'], [4.985, 0.02, 'out'], [5.10, -0.08, 'sine'], [5.2, -0.13]), d = (v) => K(v, [4.4, 0], [4.90, 1, 'in2'], [4.985, -0.3, 'out'], [5.2, 0]), k = d(t), q = pour(t, { k: 0.8, dx: 30 * k, dy: 44 * k, a: 0.10 * k });
    show(P, g, { t, cam: { x: 532, y: K(t, [4.4, 992], [4.90, 997], [4.985, 984, 'out'], [5.2, 990]), z: K(t, [4.4, 1.12], [5.2, 1.155, 'lin']) }, bowl: 392, mug: 654, inBowl: 14, ...q, nearOn: [0, 2, 3], nearHand: { neat: true }, fall: [548 + (q.box[0] - 696), 1044 + 40 * k, 524, 1262], heap: [522, Math.round(K(t, [4.4, 14], [5.2, 40, 'lin'])), 74, K(t, [4.4, 30], [5.2, 54, 'lin'])],
      man: { nod: nod(t), lid: K(t, [4.96, 0], [5.0, 0.55, 'out'], [5.12, 0.2], [5.2, 0]), look: -0.6, lookY: 0.4, brow: K(t, [4.4, 0.5], [4.9, 0.2], [4.99, 1.4, 'out'], [5.2, 0.8]), jaw: K(t, [4.9, 0], [5.0, 0.16, 'out'], [5.2, 0.02]), bowA: -1.0 * lag(nod, t, { w: 15, z: 0.25 }) },
      girl: { look: 0.75, lookY: K(t, [4.4, 0.45], [4.62, 0.45], [4.68, -0.35, 'out'], [4.94, 0.05], [5.0, -0.95, 'out']), lid: 1.26 * blink(t, 4.63), brow: -1, tilt: K(t, [4.4, 0.03], [4.7, -0.05, 'io'], [4.96, -0.02], [5.03, -0.10, 'out']), mouth: 'worry', bunch: 0.03 * Math.sin(t * 2.4) + K(t, [4.96, 0], [5.03, 0.14, 'out'], [5.2, 0]), arm: [336, 1268, 292, 1206] } });
  };

  // ------------------------------------------------------------------ THURSDAY. He's landed. Nine; and one bare
  const breath = (t) => K(t, [8.5, 0.0], [8.60, 0.0], [8.88, 1, 'sine'], [9.18, 0.05, 'sine'], [9.5, 1, 'sine'], [10.2, 0.1, 'sine'], [10.48, 1, 'sine'], [10.8, 0, 'sine']);
  DAY.three = (t, g, P) => {
    const v = t - 8.5, thud = 20 * Math.exp(-v * 11) * Math.cos(v * 46), r = clamp((t - 8.56) / 0.42), x = lerp(626, 342, 1 - Math.pow(1 - r, 1.7));
    show(P, g, { t, cam: { x: 526, y: 1178 + thud, z: K(t, [8.5, 1.24], [9.2, 1.30, 'out2']) }, mug: null, bowl: 346, box: [402, 1674, 1.62], boxZ: 78, slump: { breathe: breath(t), up: K(t, [8.5, 0], [8.535, 26, 'out'], [8.60, 0, 'in2']), head: -0.20 + K(t, [8.5, 0.05], [8.6, 0, 'out']), farOn: [0, 1, 2, 3], roll: [x, -(626 - x) / 14, K(t, [9.0, 0], [9.06, -0.25], [9.13, 1, 'in2'])] },
      girl: { look: 0.8, lookY: K(t, [8.5, 0.1], [8.72, 0.1], [8.78, 0.75, 'out'], [9.05, 0.75], [9.1, 0.1, 'out']), lid: K(t, [8.5, 1.5], [8.66, 1.2]) * blink(t, 8.75), brow: -1, mouth: K(t, [8.5, 0], [8.7, 1, 'hold']) ? 'worry' : 'oh', tilt: K(t, [8.5, -0.10], [8.7, 0.02, 'io']), bunch: K(t, [8.5, 0.3], [8.62, -0.08], [8.8, 0]), arm: K(t, [8.5, [336, 1268, 306, 1190]], [8.78, [330, 1270, 300, 1200]], [9.2, [310, 1300, 330, 1236], 'io']) } });
  };
  // what she thinks has been biting him
  DAY.drawing = (t, g, P) => {
    const c = K(t, [9.2, [-84, 156]], [9.30, [-116, 112], 'io'], [9.52, [-116, 112]], [9.68, [70, 340], 'io'], [9.9, [240, 560]]), rub = t > 9.29 && t < 9.53 ? 1 : 0, dot = t > 9.38 ? 10 : 9;
    P.begin(); MORNING.insert(P, { s: K(t, [9.2, 1.50], [10.2, 1.58, 'sine']), y: K(t, [9.2, 896], [10.2, 892]), rot: -0.03 + 0.006 * Math.sin(t * 38) * rub, dots: dot, growl: 1, crayon: [c[0] + rub * 6 * Math.sin(t * 40), c[1] + rub * 5 * Math.cos(t * 33), -0.62 + rub * 0.06 * Math.sin(t * 40), '#8a24bc'] }); const L = MORNING.light({ exp: 1.3 }); P.light({ ...L, torch: { ...L.torch, x: 340, y: 500, z: 900, reach: 1500 } }); MORNING.glow(g, { t, snow: 0 });
  };
  // the last one
  DAY.plaster = (t, g, P) => {
    const on = K(t, [10.2, 0], [10.38, 1, 'io']), press = Math.max(K(t, [10.44, 0], [10.48, 1, 'out'], [10.54, 0]), K(t, [10.57, 0], [10.61, 1, 'out'], [10.67, 0])), h = [lerp(322, 376, on), lerp(1092, 1184, on) - 18 * (1 - press) * clamp((t - 10.38) / 0.04) + 4 * press];
    show(P, g, { t, cam: { x: 414, y: 1172 - 3 * press, z: K(t, [10.2, 1.98], [10.7, 2.08, 'out2']) }, mug: null, bowl: null, slump: { breathe: breath(t), farOn: [0, 1, 2, 3, 4], lift: [4, lerp(152, 0, on), lerp(-88, 0, on), lerp(0.5, 0, on)] },
      girl: { look: 0.85, lookY: 0.55, lid: 0.85, brow: -0.6, tilt: 0.12 + 0.02 * press, mouth: 'worry', arm: [250, 1300, h[0], h[1]], armZ: 170 } });
  };
  // right
  DAY.colander = (t, g, P) => {
    const y = (v) => K(v, [10.7, 1010], [10.86, 772, 'back'], [11.02, 780, 'sine'], [11.08, 796, 'out'], [11.16, 782, 'sine'], [11.3, 780]), Y = y(t), X = K(t, [10.7, 196], [10.9, 214, 'out'], [11.05, 206, 'io']), k = K(t, [10.83, 0], [11.06, 1, 'sine']), hook = [298, 743, 1.6, 0.8], on = [X + 4, Y - 20, -0.06 + 0.10 * Math.sin((t - 11.06) * 40) * Math.exp(-Math.max(0, t - 11.06) * 16) * (t > 11.06 ? 1 : 0), 0.92];
    const pot = [0, 1, 2, 3].map((i) => lerp(hook[i], on[i], k)); pot[1] -= 150 * Math.sin(Math.PI * k); const hand = k < 1 ? [pot[0] + 24, pot[1] + 70 * (1 - k) - 20] : K(t, [11.06, [X + 118, Y - 52]], [11.10, [X + 122, Y - 50]], [11.24, [X + 78, Y + 330], 'io']);
    show(P, g, { t, cam: cam(t, [10.7, { x: 330, y: 846, z: 1.72 }], [11.06, { x: 304, y: 800, z: 1.86 }, 'io'], [11.3, { x: 290, y: 788, z: 1.98 }, 'out2']), colander: false, mug: null, bowl: null, pot, slump: { breathe: breath(t) },
      girl: { x: X, y: Y, stand: true, look: K(t, [10.7, 0.8], [11.06, 0.6], [11.14, 0.75]), lookY: K(t, [10.7, -0.5], [10.95, -0.6], [11.08, 0]), lid: K(t, [10.7, 1.1], [11.0, 1.0], [11.05, 0.1], [11.12, 0.86, 'out']), brow: K(t, [10.7, 0.2], [11.02, 0.3], [11.12, 1, 'out']), mouth: 'hm', tilt: K(t, [10.7, -0.12], [11.02, -0.05], [11.10, 0.05, 'out'], [11.3, 0.03]), bunch: clamp(-lag(y, t, { w: 14, z: 0.25 }) * 0.012, -0.6, 1.2), arm: [K(t, [10.88, X + 60], [11.06, X + 96, 'io'], [11.24, X + 30, 'io']), K(t, [10.88, Y + 190], [11.06, Y + 150, 'io'], [11.24, Y + 262, 'io']), ...hand], armZ: 176 } });
  };
  window.DAY = DAY;
})();
