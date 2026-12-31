// nights.js — her bedroom, five times: what moves, and when. Times are the film's own seconds.
(() => {
  const C = window.C, { W, H, lerp, clamp } = C, { K, lag, blink, jit, swing, boil } = MV, P = HAND.POSE;
  // what her bunches do when her head's been moved: x(t), y(t) → [left, right] rad
  const bun = (t, x, y, k = 1) => { const sx = -lag(x, t, { w: 13, z: 0.22 }) * 0.011 * k, up = -lag(y, t, { w: 14, z: 0.24 }) * 0.011 * k; return [clamp(sx + up, -0.5, 1.7), clamp(sx - up, -1.7, 0.5)]; };
  const NIGHT = {};

  // ------------------------------------------------------------------ MONDAY. It's breathing. It shuts its eye, and turns, and looks at her. Then its mouth
  NIGHT.monday = (t, g) => {
    if (t >= 1.60) { g.fillStyle = '#050201'; g.fillRect(0, 0, W, H); return; }
    const s = K(t, [0, 0.90], [0.36, 0.893, 'sine'], [0.73, 0.965, 'iob'], [1.02, 0.955, 'sine'], [1.17, 0.905, 'io'], [1.52, 2.5, 'in2']), x = K(t, [0, 620], [0.36, 634, 'sine'], [0.73, 610, 'iob'], [1.02, 613, 'sine'], [1.17, 662, 'io'], [1.52, 770, 'in2']), y = K(t, [0, 640], [0.36, 626, 'sine'], [0.73, 676, 'iob'], [1.02, 672, 'sine'], [1.17, 628, 'io'], [1.52, 1290, 'in2']);
    const throat = 0.050 * jit(t, 3, 20), at = (a, b) => [Math.min(x, 619) + (a - 620) * s / 0.90, y + (b - 640) * s / 0.90], gy = (u) => K(u, [0, 1166], [0.52, 1166], [0.78, 1182, 'back'], [1.16, 1184], [1.42, 1190, 'io'], [1.6, 1194]);
    SHADOW.room(g, {
      beast: { x, y, s, breathe: 0.040 * (0.5 - 0.5 * Math.cos(t * 6.4)) * (1 - clamp((t - 1) * 6)), blur: K(t, [0, 3], [1.16, 3], [1.5, 12, 'in2']),
        eye: K(t, [0, 0.55], [0.24, 0.55], [0.33, 0.0, 'in2'], [0.46, 0.0], [0.60, 1.6, 'out'], [0.8, 1.3, 'sine'], [1.2, 1.5]), nod: K(t, [0, -0.10], [0.36, -0.01, 'sine'], [0.73, -0.45, 'iob'], [1.02, -0.40, 'sine'], [1.18, 0.05, 'io'], [1.44, 0.14, 'out']), hx: K(t, [0, 0], [0.36, 26, 'sine'], [0.73, -92, 'iob'], [1.02, -84, 'sine'], [1.18, 46, 'io'], [1.44, -20, 'out']), hy: K(t, [0, 0], [0.36, -20, 'sine'], [0.73, 96, 'iob'], [1.02, 88, 'sine'], [1.18, -44, 'io'], [1.44, 0, 'out']),
        jaw: K(t, [0, 0.40], [0.36, 0.22, 'sine'], [0.68, 0.70, 'out'], [1.02, 0.58, 'sine'], [1.16, 0.08, 'io'], [1.42, 2.3, 'out']) + throat },
      blanket: { up: K(t, [0, 0], [0.52, 0], [0.80, 18, 'back'], [1.2, 20], [1.44, 26, 'io'], [1.6, 28]) + 1.4 * jit(t, 5, 16) * clamp(t * 3) }, lamp: [0, K(t, [1.16, 0], [1.5, 0.35])],
      girl: { y: gy(t), s: 1.02, x: 560 + 1.2 * jit(t, 6, 15), look: K(t, [0, [-0.75, -0.8]], [0.5, [-0.75, -0.8]], [0.62, [-0.85, -0.55]], [1.16, [-0.8, -0.7]], [1.4, [-0.5, -1]]), open: K(t, [0, 1.12], [0.5, 1.12], [0.62, 1.3, 'out'], [1.15, 1.22], [1.3, 1.5, 'out']), brow: -1, nose: false, bunch: bun(t, () => 560, gy) } });
    const a = K(t, [1.18, 1], [1.30, 0, 'lin']); if (a > 0) SHADOW.title(g, { at, k: s / 0.90, boil: boil(t), alpha: a });
    SHADOW.jaws(g, K(t, [1.18, 0], [1.40, 0.50, 'out'], [1.53, 0.42, 'sine'], [1.60, 1, 'in2']));
  };

  // ------------------------------------------------------------------ TUESDAY. A hand that isn't one, feeling about for something. It finds it
  const feel = (t, k, spread, curl) => P.claw.map((f, i) => ({ ...f, a: f.a * (1 + 0.24 * spread) + k * 7 * Math.sin(t * 10 - i * 1.05), b: [f.b[0] * (1 + curl) + k * 9 * Math.sin(t * 10 - i * 1.05 - 0.9), f.b[1] * (1 + curl) + k * 8 * Math.sin(t * 10 - i * 1.05 - 1.6)] }));
  NIGHT.tuesday = (t, g) => {
    const u = t - 3.1, x = (v) => K(v, [0, 652], [0.42, 556, 'out'], [0.74, 462, 'io'], [1.00, 604, 'io'], [1.09, 612, 'sine'], [1.27, 566, 'in2']), y = (v) => K(v, [0, 360], [0.42, 610, 'out'], [0.74, 700, 'io'], [1.00, 640, 'io'], [1.10, 520, 'sine'], [1.27, 1100, 'in2']);
    const k = K(u, [0, 1], [0.92, 1], [1.07, 0.1]), gy = (v) => K(v, [0, 1166], [0.5, 1172], [1.09, 1184], [1.25, 1290, 'io']);
    SHADOW.room(g, { claw: { x: x(u) + 5 * Math.sin(u * 19), y: y(u) + 6 * Math.sin(u * 14 + 1), s: K(u, [0, 1.80], [0.42, 2.0, 'out'], [1.08, 1.96], [1.27, 2.9, 'in2']), rot: -2.62 + K(u, [0, 0.10], [0.42, 0, 'out'], [0.74, 0.12], [1.02, -0.10], [1.32, 0.02]) - 0.10 * clamp(lag(x, u, { w: 11 }) / 60, -1, 1), pose: feel(u, k, K(u, [0, 0.35], [0.92, 0.3], [1.09, 1.1, 'out'], [1.18, 1.0], [1.28, -0.5, 'in2']), K(u, [0.92, 0], [1.09, -0.75, 'out'], [1.18, -0.5], [1.28, 1.2, 'in2'])), needle: 0, blur: K(u, [0, 3], [1.10, 3], [1.28, 10, 'in2']) },
      blanket: { label: CRAYON.measure('CLAWS', 98), labelH: 196, up: K(u, [0, 0], [1.10, 6], [1.26, 60, 'io']) + 1.4 * jit(t, 5, 16) }, girl: { y: gy(u), x: 560 + 1.2 * jit(t, 6, 15), s: 1.02, look: [clamp((x(u) - 560) / 130, -1, 1), K(u, [0, -1], [1.0, -0.75], [1.2, -1])], open: K(u, [0, 1.25], [1.08, 1.2], [1.15, 1.5], [1.22, 0.03, 'in2']) , brow: -1, nose: false, bunch: bun(u, () => 560, gy) } });
    if (u < 1.2) SHADOW.card(g, 'TUESDAY', 'CLAWS', { day: { prog: K(u, [0, 0.72], [0.12, 1, 'lin']), boil: boil(t) }, word: { prog: K(u, [0.10, 0], [0.36, 1, 'lin']), boil: boil(t) } });
  };

  // ------------------------------------------------------------------ WEDNESDAY. Nothing. So she has a go at it herself
  NIGHT.wednesday = (t, g) => {
    const u = t - 5.2, gy = (v) => K(v, [0, 1166], [0.44, 1166], [0.52, 1174, 'sine'], [0.72, 1034, 'back'], [0.80, 1022, 'sine'], [0.90, 1046, 'out'], [1.30, 1040, 'sine'], [1.42, 1054, 'sine'], [1.52, 1040, 'sine'], [1.62, 1052, 'sine'], [1.72, 1040, 'sine'], [2.46, 1040], [2.52, 1024, 'out'], [2.70, 1030], [2.76, 1012, 'sine'], [2.93, 1420, 'in2']), gx = (v) => K(v, [0, 560], [0.72, 560], [0.90, 546, 'out'], [1.3, 552], [1.7, 560]);
    const up = K(u, [1.74, 0], [1.92, 0.125, 'out'], [2.08, 0.13], [2.44, 1.03, 'io'], [2.52, 1.0, 'sine'], [3.05, 1.06]), roar = u > 0.86 && u < 1.24, low = u < 0.5 || u > 2.8;
    const grr = u - 2.5, blown = clamp(grr / 0.1) * (1 - clamp((grr - 0.42) / 0.1)), sh = blown * 7;
    const B = bun(u, gx, gy), dark = K(u, [2.02, 0], [2.42, 0.12], [2.85, 0.15], [3.05, 0.62, 'io']);
    SHADOW.room(g, { ...(up > 0 ? { thing: { x: 560 + sh * jit(t, 8, 26), y: 1946 - 916 * up, s: K(u, [2.42, 0.98], [2.6, 1.05, 'out'], [2.85, 1.08], [3.16, 2.3, 'in2']), eyes: K(u, [2.34, 0], [2.44, 0.9, 'out'], [2.5, 0.7], [2.6, 1, 'out']), breathe: K(u, [2.42, 0], [2.5, 0.05], [3, 0.0]), blur: K(u, [2.85, 3], [3.16, 14]) } } : {}),
      hands: low && u < 2, lamp: [0, dark], blanket: { hem: false, up: low ? 1.2 * jit(t, 5, 12) : 0, label: CRAYON.measure('CLAWS', 98), labelH: 196 }, foot: true,
      girl: { x: gx(u) + sh * 0.8 * jit(t, 9, 24), y: gy(u), s: K(u, [0.72, 1.02], [0.90, 1.12, 'out'], [1.26, 1.10], [1.5, 1.02]), tilt: K(u, [0.7, 0], [0.90, 0.05, 'out'], [1.28, 0.02], [1.5, -0.04], [2.4, -0.03], [2.5, 0]),
        look: K(u, [0, [-0.2, 0]], [0.06, [-0.95, -0.1], 'out'], [0.24, [-0.95, -0.1]], [0.30, [0.95, -0.1], 'out'], [0.46, [0.95, -0.1]], [0.56, [0, 0.1]], [1.2, [0, 0.1]], [1.26, [0.8, -0.1], 'out'], [1.34, [0.8, -0.1]], [2.44, [0, 0]], [2.52, [0, -1], 'out']),
        open: u < 1.36 ? K(u, [0, 1.05], [0.72, 1.05], [0.82, 0.75], [0.9, 1.15, 'out'], [1.28, 1.05], [1.36, 0.04]) * (u > 0.4 && u < 0.7 ? blink(u, 0.58) : 1) : u < 2.42 ? 0.04 : K(u, [2.42, 0.04], [2.5, 1.45, 'out'], [2.74, 1.4], [2.82, 0.03]), brow: K(u, [0, -0.6], [0.55, -0.4], [0.74, 0.7], [1.28, 0.5], [1.4, 0.1], [2.42, 0.1], [2.5, -1, 'out']), raise: K(u, [1.36, 0], [1.50, 1, 'back'], [2.40, 1], [2.46, 0]), nose: !low,
        mouth: low && u < 2 ? null : u < 0.86 ? 'puff' : roar ? 'roar' : u < 1.34 ? 'o' : u < 2.44 ? 'smug' : 'o', bunch: [B[0] + 0.75 * blown * (0.8 + 0.3 * jit(t, 10, 22)), B[1] - 0.75 * blown * (0.8 + 0.3 * jit(t, 11, 22))] } });
    if (u < 2.8) SHADOW.card(g, 'WEDNESDAY', '', { day: { prog: K(u, [0, 0.72], [0.12, 1, 'lin']), boil: boil(t) } });
    // hers comes out, and drops, and lands in the blank
    if (u > 0.88 && u < 1.80) { const v = u - 0.88, d = clamp(v / 0.24), y = lerp(1112, 1500, d * d) - 26 * Math.max(0, Math.sin(Math.PI * clamp((v - 0.24) / 0.16))), k = lerp(0.62, 1, clamp(v / 0.2)), sq = v > 0.24 && v < 0.30 ? 0.9 : 1, w = CRAYON.measure('roar', 100); CRAYON.word(g, 'roar', lerp(590, 560, d) - w * k / 2, y, { size: 100 * k * sq, w: 15 * k, seed: 21, tilt: lerp(-16, -3, d) + 5 * Math.sin(v * 34) * Math.exp(-Math.max(0, v - 0.24) * 14) * (v > 0.24 ? 1 : 0), prog: clamp(v / 0.10 + 0.25), boil: boil(t), alpha: 1 - clamp((v - 0.80) / 0.12) }); }
    if (grr >= 0) CRAYON.word(g, 'GRRRRRRRR', 528 + 6 * jit(t, 12, 24), 672 + 6 * jit(t, 13, 24), { size: 122, w: 19, seed: 44, align: 0.5, track: 0.05, tilt: -4, passes: 2, prog: clamp(grr / 0.20), sizeOf: (i) => 0.84 + 0.045 * i, boil: Math.floor(t * 12) % 4, alpha: 1 - clamp((grr - 0.52) / 0.14) });
    SHADOW.cover(g, K(u, [2.80, 0], [3.06, 1, 'io'], [3.3, 1.02]), { pop: K(u, [2.97, 0], [3.12, 1, 'back']), dx: 2 * jit(t, 14, 17), a: [0.12 * jit(t, 15, 13), 0.12 * jit(t, 16, 13)] });
  };

  // ------------------------------------------------------------------ THURSDAY. She's standing up for it this time. So is it
  NIGHT.thursday = (t, g) => {
    const u = t - 11.3, aa = (v) => swing(v, 0.90, 0.46, 1.75, 1.15), a = aa(u), hit = clamp((u - 0.88) / 0.05) * Math.exp(-Math.max(0, u - 0.9) * 5);
    const k = K(u, [0, 0.02], [0.24, 0.02], [0.30, -0.02, 'sine'], [0.64, 1.03, 'iob'], [0.90, 1.07, 'sine'], [1.5, 0.96]), gone = u >= 1.5, gy = (v) => K(v, [0, 1000], [0.10, 1016, 'sine'], [0.26, 1006, 'sine'], [0.62, 1016], [0.90, 1016], [0.98, 990, 'out'], [1.2, 1022, 'io'], [1.30, 1006, 'sine'], [1.50, 1470, 'in2']), gx = (v) => 560 - 150 * aa(v), B = bun(u, gx, gy, 0.7);
    SHADOW.room(g, { wings: { k, swing: a * 0.42 + 0.014 * Math.sin(u * 5), x: 560 + a * 420, y: K(u, [0.3, 1240], [0.9, 1218, 'out'], [0.97, 1262, 'out'], [1.2, 1240]) }, lamp: [-a * 1150, 0.28 * Math.abs(a) + 0.35 * hit * (0.5 + 0.5 * jit(t, 17, 30))], hands: false,
      girl: gone ? null : { x: gx(u), y: gy(u), s: 1.02, tilt: -a * 0.35, look: [clamp(K(u, [0, 0], [0.9, 0]) + a * 4, -1, 1), K(u, [0, -0.75], [0.3, -0.8], [0.6, -1], [1.5, -0.8])], open: K(u, [0, 1.0], [0.28, 1.0], [0.5, 1.3, 'out'], [1.5, 1.25]), brow: K(u, [0, 0.8], [0.30, 0.8], [0.5, -0.6]), mouth: u < 0.36 ? 'shut' : u < 0.92 ? null : 'o', helmet: true, bunch: B, arms: [[-150, 236, K(u, [0, -158], [0.96, -158], [1.04, -128, 'out']), K(u, [0, 150], [0.9, 158], [1.04, -40, 'out'])], [K(u, [0, 168], [0.9, 176]), 214, K(u, [0, 172], [0.9, 180]), K(u, [0, 74], [0.4, 60], [0.9, 80], [1.0, 50]), 0.20 - a * 0.8]] },
      blanket: gone ? { hem: false } : { label: CRAYON.measure('CLAWS', 98), labelH: 196 } });
    if (u < 0.86) SHADOW.card(g, 'THURSDAY', 'WINGS', { day: { prog: K(u, [0, 0.72], [0.12, 1, 'lin']), boil: boil(t) }, word: { prog: K(u, [0.30, 0], [0.52, 1, 'lin']), boil: boil(t) } });
    if (u >= 0.90 && u < 1.50) { const v = u - 0.90, j = Math.exp(-v * 4) * 12; CRAYON.word(g, 'OOOOOWWW', 492 + a * 50 + j * 0.6 * jit(t, 18, 26), 560 + j * jit(t, 19, 26), { size: 122, w: 18, seed: 31, align: 0.5, track: 0.04, tilt: -5 + a * 22, passes: 2, prog: clamp(v / 0.22), sizeOf: (i) => 0.72 + 0.075 * i, dyOf: (i) => 0.05 * Math.sin(i * 1.3 + t * 16) * Math.exp(-v * 2), boil: boil(t), alpha: 1 - clamp((v - 0.46) / 0.13) }); }
  };
  // ------------------------------------------------------------------ THE STAIRS. Ten of them. With every one, it gets smaller and she gets bigger
  const S = STAIRS, sx = (m) => S.X0 + (m + 0.45) * S.SW, sy = (m) => S.UP + Math.max(0, m) * S.SH, Z = 0.46;
  const Q = (t) => K(t, [13.1, 0.30], [13.42, 1, 'lin'], [13.78, 2, 'lin'], [14.08, 3, 'lin'], [14.36, 4, 'lin'], [14.62, 5, 'lin'], [14.87, 6, 'lin'], [15.12, 7, 'lin'], [15.38, 8, 'lin'], [15.70, 8.999, 'lin']);
  // hip to ankle, two bones, the knee always forward. → the leg KID.walk draws: [hip, a point that bends it through the knee, ankle]
  const bone = (H, A, a = 116, b = 112) => { const dx = A[0] - H[0], dy = A[1] - H[1], d = Math.min(Math.hypot(dx, dy), a + b - 0.5), c = (a * a + d * d - b * b) / (2 * d), h = Math.sqrt(Math.max(0, a * a - c * c)), ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy), k = [H[0] + ux * c + uy * h, H[1] + uy * c - ux * h]; return [...H, 2 * k[0] - (H[0] + A[0]) / 2, 2 * k[1] - (H[1] + A[1]) / 2, ...A]; };
  const down = (q) => { const n = Math.floor(q), u = q - n; return sy(n) + S.SH * MV.E.io(clamp((u - 0.26) / 0.56)) + 9 * Math.sin(Math.PI * clamp((u - 0.74) / 0.26)) + 7 * Math.sin(Math.PI * clamp(u / 0.30)); };
  NIGHT.stairs = (t, g) => {
    const q = Q(t), n = Math.floor(q), u = q - n, still = clamp((t - 15.70) / 0.06), creep = 1 - clamp((q - 4) / 4), Y = (v) => down(Q(v)) - 590 * Z + 10 * creep, y = Y(t), x = sx(q) - 8 + 4 * creep;
    const swing = K(u, [0, [sx(n - 1), sy(n - 1)]], [0.34, [sx(n) - 4, sy(n - 1) - 12], 'io'], [0.82, [sx(n + 1), sy(n + 1)], 'io']), plant = [sx(n), sy(n)], loc = (p) => [(p[0] - x) / Z, (p[1] - y) / Z - 34];
    const A = bone([-20, 352], loc(n % 2 ? swing : plant)), B = bone([-34, 352], loc(n % 2 ? plant : swing)), k = 0.03 + 0.85 * (n + MV.E.io(clamp((u - 0.28) / 0.50))) / 9, ly = lag(Y, t, { w: 15, z: 0.25 });
    const sew = 1 - clamp((t - 15.72) / 0.08), hum = sew * Math.sin(t * 58), look = K(t, [15.74, 0], [15.98, 1, 'back']), hold = K(t, [16.24, 0], [16.46, 1, 'io']);
    STAIRS.scene(g, { k, foot: [x + 8, down(q)], stair: q, lamp: 0.05 * sew * (0.5 + 0.5 * hum) + 0.02 * jit(t, 20, 9), door: 0,
      cam: { x: K(t, [13.1, 540], [15.7, 566, 'sine'], [16.5, 640, 'io']), y: K(t, [13.1, 948], [15.7, 1010, 'sine'], [16.5, 1110, 'io']), z: K(t, [13.1, 1.0], [15.7, 1.06, 'sine'], [16.5, 1.30, 'io']) },
      beast: { nod: lerp(-0.13 + 0.022 * hum + 0.03 * Math.sin(t * 5.2) * sew, 0.13, look), hy: lerp(16 + 5 * hum, -34, look), hx: lerp(-20, 14, look), jaw: lerp(0.42 + 0.05 * hum, 0.62, look), eye: lerp(0.5, 1.35, look) * (t > 15.8 ? 1 : 1), breathe: 0.02 * Math.sin(t * 5) * sew }, clawA: 0.05 * Math.sin(t * 9) * sew + 0.02 * hum, pose: feel(t, 0.7 * sew, 0.1, 0),
      kid: { x, y: y - 4 * hold, legs: [A, B], spoonA: K(t, [13.1, 0.16], [14.6, 0.34], [15.40, 0.24], [15.74, 0.06, 'out'], [16.24, 0.08], [16.46, -0.22, 'io']) - 0.008 * ly, handY: clamp(ly * 0.5, -16, 16) - 14 * hold, far: [20, 300, 84, 262],
        head: { look: K(t, [13.1, 0.5], [15.7, 0.7]), lookY: K(t, [13.1, 0.55], [15.6, 0.35], [15.72, 0.7, 'out'], [15.96, 0.7], [16.04, 0.0, 'out']), lid: K(t, [15.68, 1.05], [15.74, 1.35, 'out'], [16.2, 1.25], [16.4, 0.9]), brow: K(t, [13.1, -0.7], [14.4, 0.1], [15.6, 0.8], [15.74, -0.8, 'out'], [16.1, -0.5], [16.36, 1, 'io']), mouth: 'shut', bunch: clamp(-ly * 0.020, -0.4, 0.9), tilt: 0.03 * Math.sin(q * Math.PI) * (1 - still) - 0.06 * hold } } });
    if (t >= 15.70 && t < 16.22) { const e = t - 15.70; CRAYON.word(g, 'creak', 318 + 2 * jit(t, 23, 14), 1478 - 16 * (1 - Math.pow(1 - clamp(e / 0.4), 2)), { size: 92 * K(e, [0, 0.7], [0.07, 1.1, 'out'], [0.14, 1]), w: 14.5, seed: 33, tilt: -7, halo: 8, prog: clamp(e / 0.12 + 0.2), boil: boil(t), alpha: 1 - clamp((e - 0.36) / 0.15) }); }
  };
  window.NIGHT = NIGHT;
})();
