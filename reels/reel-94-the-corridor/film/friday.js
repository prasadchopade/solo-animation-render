// friday.js — the show. What moves, and when. Times are the film's own seconds.
(() => {
  const C = window.C, { W, H, lerp, clamp } = C, { K, cam, lag, blink, jit, boil, through, over, lit, mix } = MV, FRI = {}, X = (...a) => CRAYON.word(...a);
  // her arms, right side (the left one's its mirror): [elbow x, y, hand x, y, rad]
  const DOWN = [238, 402, 262, 560, 2.72], UP = [316, 322, 330, 62, 0.10], BACK = [300, 250, 392, 120, 0.62], HIP = [262, 372, 300, 470, 2.2];

  // ------------------------------------------------------------------ the curtain; and there she is
  FRI.open = (t, g, P) => {
    const u = t - 28.8, op = (v) => K(v, [0, 0.0], [0.20, 0.0], [0.64, 1.04, 'io'], [0.84, 1, 'sine']), ln = 0.9 * (op(u - 0.09) - op(u)) * 400, k = K(u, [0.52, 0], [0.62, -0.10, 'sine'], [0.82, 1.06, 'out'], [0.98, 1, 'sine']), y = (v) => K(v, [0.52, 0], [0.62, 26, 'sine'], [0.80, -20, 'out'], [0.94, 0, 'in2']), ly = lag(y, u, { w: 14, z: 0.25 });
    const arms = mix(DOWN, UP, clamp(k, -0.1, 1.1)), br = 0.5 + 0.5 * Math.sin(u * 4), lights = K(u, [0, 0.5], [0.55, 1, 'io']);
    const paw = (p) => clamp((u - 0.98) / 0.2) * Math.sin((u - 0.98) * 9.5 + p); const o = { rim: K(u, [0.36, 0], [0.54, 1, 'lin']), from: P, curtains: { open: op(u), lag: ln, t: u }, y: 1096 + y(u) * 0.8, s: 0.40 * (1 + 0.012 * br), girl: { arms: [arms[0], arms[1], arms[2] - 10 * paw(0), arms[3] + 34 * paw(0), arms[4] - 0.26 * paw(0)], armsL: mix(DOWN, [300, 300, 322, 40, 0.06], clamp(k, -0.1, 1.1)).map((v, i) => v + [0, 0, -10, 34, -0.26][i] * paw(2.6)), wings: K(u, [0.5, 0.25], [0.62, 0.18], [0.84, 1.14, 'out'], [1.0, 1.0], [1.18, 0.80, 'io'], [1.34, 1.08, 'io'], [1.48, 1.0, 'sine']), roar: 0, mouth: 'hm', brow: 1, lid: 1, head: K(u, [0.52, -0.02], [0.62, -0.10], [0.84, 0.10, 'out'], [1.7, 0.06]), bunchA: [0.012 * ly, 0.012 * ly] },
      shadow: { bx: 560, s: 0.80 * K(u, [0.5, 0.86], [0.62, 0.84], [0.86, 1.04, 'out'], [1.0, 1.0], [1.7, 1.03]), jaw: K(u, [0.5, 0.25], [0.84, 1.0, 'out']), breathe: 0.012 * br, nod: K(u, [0.5, -0.12], [0.84, 0.05, 'out']), eye: blink(u, 1.30), arms: mix([[300, 1230, 330, 1010, -3.30, 1], [860, 1230, 830, 1010, 3.30, -1]], [[246 + 8 * paw(2.6), 470 + 26 * paw(2.6), 262, 800, -0.16 + 0.22 * paw(2.6), 1], [872 - 8 * paw(0), 440 + 26 * paw(0), 880, 760, 0.16 - 0.22 * paw(0), -1]], clamp(k, 0, 1.06)) } };
    const c = cam(u, [0, { x: 540, y: 930, z: 1.0 }], [0.6, { x: 540, y: 930, z: 1.0 }], [1.7, { x: 540, y: 900, z: 1.13 }, 'sine']);
    P.begin(); through(P, c, () => STAGE.wide(P, o)); const L = STAGE.light({ exp: lights }); P.light(lit(L, c)); over(g, c, () => STAGE.glow(g, { ...o, from: P, hall: { phone: false } }));
    // the day's on the curtain, so it goes with it: half to each side
    const part = 398 * op(u - 0.03); if (part < 380) for (const [w, m] of [['FRI', -1], ['DAY', 1]]) X(g, w, 540 + m * (12 + part), 1010, { size: 118, w: 19, seed: m > 0 ? 42 : 47, track: 0.12, align: m < 0 ? 1 : 0, jig: 0.02, passes: 2, prog: K(u - (m > 0 ? 0.03 : 0), [0, 0.8], [0.05, 1, 'lin']), boil: boil(t), halo: 10, alpha: 1 - clamp((part - 110) / 120) });
  };

  // ------------------------------------------------------------------ the biggest breath anyone's ever taken; and somebody else gets there first
  FRI.breath = (t, g, P) => {
    const u = t - 30.5, b = K(u, [0, 0], [0.10, -0.06, 'sine'], [0.86, 1, 'sine'], [0.90, 1]), grr = u - 0.90, fz = clamp(grr / 0.05), sh = grr >= 0 ? 9 * Math.exp(-grr * 2.5) : 0, flap = (v) => K(v, [0, 0], [0.9, -34, 'sine'], [0.96, 8, 'out'], [1.1, 0]);
    const arms = mix([262, 330, 286, 96, 0.12], BACK, clamp(b)), hi = 88, o = { y: 1206 - hi - 26 * b, s: 1.24 * (1 + 0.055 * b), tilt: -0.02 + 0.035 * b, girl: { arms, armsL: mix([244, 336, 262, 104, 0.02], [286, 262, 372, 134, 0.55], clamp(b)), wings: 1 + 0.12 * b, roar: b > 0.12 ? 1 : 0, mouth: 'hm', brow: grr > 0.06 ? 0.0 : 1, lid: grr > 0.06 ? 1.35 : K(u, [0, 1], [0.8, 0.8]), look: grr > 0.10 ? [K(grr, [0.10, 0.3], [0.18, 0.9, 'out'], [0.36, 0.9], [0.42, -0.7, 'out']), 1.1] : [0.4, -0.2], head: 0.06 + 0.14 * b * (1 - fz) + 0.10 * fz - 0.16 * K(grr, [0.08, 0], [0.24, 1, 'io']), bunchA: [0.010 * lag(flap, u, { w: 13, z: 0.25 }), 0.010 * lag(flap, u, { w: 13, z: 0.25 })] },
      shadow: { s: 1.42 * (1 + 0.16 * b), x: 640 + 10 * b, y: 900 - hi - 20 * b, jaw: 0.35 + 0.75 * b, breathe: 0.05 * b, nod: 0.05 - 0.10 * b, eye: 1.0 + 0.3 * b, arms: mix([[150, 780, 190, 1180, -0.16, 1], [958, 600, 1040, 1040, 0.14, -1]], [[96, 640, 150, 1080, -0.34, 1], [1000, 470, 1060, 960, 0.30, -1]], clamp(b)).map(([hx, hy, ex, ey, r, f]) => [hx, hy - hi, ex, ey - hi, r, f]) } };
    const c = cam(u, [0, { x: 540, y: 960, z: 1.0 }], [0.9, { x: 536, y: 945, z: 1.09 }, 'sine'], [1.6, { x: 536, y: 960, z: 1.07 }, 'io']); c.x += sh * jit(t, 51, 25); c.y += sh * jit(t, 52, 25);
    P.begin(); through(P, c, () => STAGE.close(P, o)); P.light(lit(STAGE.lightClose({ amb: [0.085, 0.066, 0.062].map((v) => v * (1 - 0.35 * clamp(b))) }), c)); over(g, c, () => STAGE.glowClose(g, o));
    if (grr >= 0) X(g, 'GRRRRRRR', 512 + 7 * jit(t, 53, 25), K(grr, [0, 1790], [0.17, 1488, 'out'], [0.24, 1500, 'sine']) + 7 * jit(t, 54, 25), { size: 138, w: 20.5, seed: 45, align: 0.5, track: 0.04, tilt: 2, passes: 2, prog: clamp(grr / 0.22), sizeOf: (i) => 0.86 + 0.04 * i, boil: Math.floor(t * 12) % 4, halo: 14 });
  };

  // ------------------------------------------------------------------ the front row. All week it's been half a snore
  const SN = (u) => ({ // one breath of his, from its start: in, the growl, and then the whistle
    chest: K(u, [0, 1], [0.86, 0.30, 'sine'], [1.70, 0, 'sine'], [2.0, 0.55, 'sine']), jaw: K(u, [0, 1.0], [0.10, 1.08, 'out'], [0.82, 0.90], [0.98, 0.26, 'io'], [1.66, 0.22], [1.95, 0.8, 'io']), rattle: clamp((0.86 - u) / 0.08) });
  FRI.row = (t, g, P) => {
    const u = t - 32.1, q = SN(u), r = q.rattle * Math.sin(t * 74), turn = K(u, [0, 0.05], [0.62, 1, 'sine']), c = cam(u, [0, { x: 540, y: 930, z: 1.0 }], [0.7, { x: 540, y: 940, z: 1.03 }, 'sine'], [2.0, { x: 532, y: 980, z: 1.14 }, 'sine']); c.x += 3 * q.rattle * jit(t, 55, 24); c.y += 3 * q.rattle * jit(t, 56, 24);
    const o = { t, turn, dad: { jaw: q.jaw + 0.03 * r, breath: q.chest, head: 0.60 + 0.012 * r - 0.05 * (1 - q.chest), bump: true } };
    P.begin(); through(P, c, () => FRONTROW.scene(P, o)); P.light(lit(FRONTROW.light(), c));
    const s = clamp(u / 0.55), fade = 1 - clamp((u - 0.80) / 0.22); over(g, c, () => FRONTROW.glow(g, o));
    // the letters are drawn on the picture, so they go where the camera goes by hand
    const at = (x, y) => [540 + (x - c.x) * c.z, 960 + (y - c.y) * c.z];
    if (fade > 0) FINALE.snore(g, { n: 6, path: [at(462, 1020), at(506, 884), at(640, 694), at(836, 520)], size: [70 * c.z, 176 * c.z], prog: s, shake: [t, 5 * q.rattle], alpha: fade });
    const w = u - 0.98; if (w > 0) { const [x, y] = at(486, 1010); FINALE.whistle(g, { x, y, prog: clamp(w / 0.66), t, size: 60, gap: 52, fade: 1 - clamp((w - 0.80) / 0.2) }); }
  };

  // ------------------------------------------------------------------ and she sees him. From where he's sitting: her face, and her eyes coming down to him, and the breath going
  FRI.sees = (t, g, P) => {
    const gone = K(t, [0, 0], [0.36, 0], [0.86, 1, 'io']), sh = (v) => K(v, [0, 0], [0.36, 0], [0.80, 30, 'io'], [1.0, 26, 'sine']), sw = lag(sh, t, { w: 12, z: 0.24 }) * 0.016;
    const o = { down: K(t, [0, -0.35], [0.34, -0.42, 'sine'], [0.84, 1.08, 'io'], [1.0, 1, 'sine']), nod: K(t, [0, -6], [0.16, -6], [0.32, 5, 'io'], [0.9, 9]), a: K(t, [0, 0.02], [0.4, 0.0], [0.95, -0.060, 'io']), bunchA: [sw, -sw],
      face: { puff: 1 - K(t, [0, 0], [0.38, 0], [0.70, 1, 'out2']), look: K(t, [0, [0.95, 0.15]], [0.11, [0.95, 0.15]], [0.27, [0.10, 1.20], 'io'], [1.1, [0.06, 1.15]]), open: K(t, [0, 1.35], [0.12, 1.30], [0.28, 0.98, 'io'], [0.46, 1.12, 'out'], [1.1, 0.96]) * blink(t, 0.62), brow: K(t, [0, 0.1], [0.14, 0.1], [0.36, -0.9, 'io'], [1.1, -0.75]), mouth: t < 0.38 ? 'shut' : t < 0.80 ? 'o' : 'soft', oh: K(t, [0.38, 0.5], [0.46, 1, 'out'], [0.66, 0.9], [0.80, 0.35, 'io']), tilt: K(t, [0, 0], [0.80, 0], [1.05, 0.045, 'io']) } };
    const c = cam(t, [0, { x: 540, y: 960, z: 1.0 }], [1.1, { x: 540, y: 968, z: 1.06 }, 'sine']);
    P.begin(); through(P, c, () => { STAGE.wall(P); STAGE.thing(P, { front: true, x: 640, y: 1010 + 40 * gone, s: 2.05 - 0.20 * gone, blur: 13, arms: [], fill: false }); P.save(); P.tr(528, 892); P.scale(3.02); DRAGON.face(P, o); P.restore(); });
    P.light(lit({ torch: { x: 470, y: 2350, z: 620, reach: 1500, r: 60, col: [5.4, 4.3, 3.0] }, lamp: { x: 250, y: 300, z: 900, reach: 1500, r: 120, col: [1.25, 1.02, 0.80] }, amb: [0.100, 0.080, 0.078], exp: 1, tooth: 0.8, ao: 0.62, cast: 90 }, c));
    g.save(); g.globalCompositeOperation = 'screen'; const h = g.createLinearGradient(0, 1920, 0, 1000); h.addColorStop(0, 'rgba(255,176,84,0.50)'); h.addColorStop(0.45, 'rgba(255,150,60,0.10)'); h.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = h; g.fillRect(0, 960, W, 960);
    const r = C.mulberry32(63); for (let i = 0; i < 80; i++) { const x0 = r() * W, y0 = 500 + r() * 1400, k = 1.4 + 5 * r() * r() * r(), bl = K(t, [0.38, 0], [0.8, 1, 'out2']) * Math.exp(-Math.pow((x0 - 540) / 240, 2)) * (y0 > 1040 ? 1 : 0); g.fillStyle = `rgba(255,218,156,${(0.10 + 0.32 * r()) * (y0 - 300) / 1500})`; g.beginPath(); g.arc(x0 + 7 * Math.sin(t * 1.3 + i) + bl * 90 * (x0 < 540 ? -1 : 1), y0 - 16 * t + bl * 130, k, 0, 7); g.fill(); } g.restore();
    const v = g.createRadialGradient(530, 900, 520, 540, 940, 1220); v.addColorStop(0, 'rgba(10,2,0,0)'); v.addColorStop(1, 'rgba(6,1,0,0.76)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  };

  // ------------------------------------------------------------------ the rest of it, in one go. She lets him sleep. She lends herself his next one. And then one of them winks
  const CUP = [322, 352, 262, 236, -0.50], CUPL = [262, 402, 236, 556, 2.60];
  FRI.end = (u, g, P) => {
    const t = u + 34.1;
    // him: a long wait between two breaths, as there always is; then the next, and then the big one
    const chest = K(u, [0, 0.40], [1.48, 0.36, 'sine'], [1.74, 1.0, 'io'], [2.38, 0.25, 'sine'], [2.48, 0.22], [2.84, 1.5, 'io'], [4.62, 0.1, 'sine'], [5.6, 0.0]), jaw = K(u, [0, 0.34], [1.48, 0.34], [1.70, 1.02, 'io'], [2.32, 0.86], [2.50, 0.42, 'io'], [2.82, 1.12, 'io'], [4.56, 1.0], [4.80, 0.24, 'io']);
    const g1 = clamp((u - 1.66) / 0.06) * clamp((2.34 - u) / 0.08), g2 = clamp((u - 2.83) / 0.4) * clamp((4.62 - u) / 0.12), rat = Math.max(0.6 * g1, g2), r = rat * Math.sin(t * 74);
    // her: she leans over and says it; waits; hears it; stands up; and goes for it
    const fc = K(u, [2.06, -1], [2.26, 1, 'sine']), lean = K(u, [0, 0], [0.10, -0.04, 'sine'], [0.48, 0.35, 'iob'], [1.82, 0.335], [2.14, -0.04, 'io'], [2.28, 0, 'sine']), cup = K(u, [0.08, 0], [0.42, 1, 'io'], [1.84, 1], [2.12, 0, 'io']), up = K(u, [2.40, 0], [2.54, -0.12, 'sine'], [2.88, 1.0, 'iob']), say = u > 0.52 && u < 1.06;
    const still = u >= 4.98, base = mix(DOWN, CUP, cup), baseL = mix(DOWN, CUPL, cup), A = up !== 0 ? mix(base, [300, 286, 304, 34, 0.14], up) : base, AL = up !== 0 ? mix(baseL, [306, 262, 330, -6, 0.10], up) : baseL, tr = g2 * 5, wob = (v) => K(v, [0.10, 0], [0.48, 62, 'io'], [1.82, 60], [2.14, 0, 'io'], [2.26, -30, 'sine'], [2.5, -30]), bl = lag(wob, u, { w: 12, z: 0.24 }) * 0.012;
    const her = { x: 410 + K(u, [0.10, 0], [0.48, 18, 'io'], [1.82, 18], [2.14, 0, 'io']) + tr * jit(t, 61, 24), y: 860 + 8 * (1 - clamp(up)), s: 0.36 * (K(u, [0, 0.985], [2.40, 0.99], [2.80, 1.07, 'out'], [4.66, 1.09], [4.86, 1.03, 'io']) + 0.004 * r),
      girl: { bend: Math.abs(lean) > 0.001 ? 1.25 * lean : 0, pose: { from: 'claw', to: 'rest', k: 0.6 * cup }, arms: A, armsL: AL, face: Math.sign(fc || 1) * Math.max(0.52, Math.abs(fc)), yaw: fc, bunchA: [bl, bl], wings: K(u, [0, 0.52], [2.40, 0.55], [2.86, 1.15, 'iob'], [4.86, 1.05]) + 0.012 * r, roar: (u > 2.80 && u < 4.74) ? 1 : 0, mouth: say ? 'oh' : u > 1.74 && u < 2.5 ? 'smile' : 'hm', brow: K(u, [0, -0.8], [1.70, -0.7], [1.80, 0.1, 'out'], [2.5, 1, 'io']), look: [0.5, K(u, [0, 1.2], [2.08, 1.2], [2.28, 0, 'io'])], lid: K(u, [0, 1.05], [1.68, 1.05], [1.76, 1.3, 'out'], [2.4, 0.95]) * (still ? 1 : blink(u, 1.42, 2.16)), head: K(u, [0, -0.10], [0.48, -0.20, 'io'], [1.82, -0.18], [2.14, 0.04, 'io'], [2.86, 0.16, 'iob'], [4.66, 0.15], [4.86, 0.08, 'io']) } };
    // the thing: whatever she does. Until the last moment
    const upA = clamp(up, 0, 1.1), low = [[270, 1240, 300, 1020, -3.30, 1], [830, 1240, 800, 1020, 3.30, -1]], high = [[196, 556, 236, 900, -0.16, 1], [884, 560, 900, 880, 0.16, -1]], wink = K(u, [5.10, 0], [5.17, 1, 'in2'], [5.39, 1], [5.46, 0, 'out2']);
    const shadow = { s: K(u, [0, 0.76], [0.10, 0.76], [0.50, 1.02, 'io'], [1.82, 1.02], [2.28, 0.80, 'io'], [2.84, 0.92, 'iob'], [4.62, 1.0, 'sine'], [4.86, 0.90, 'io']) + 0.004 * r, x: 508 + K(u, [0.10, 0], [0.50, -10, 'io'], [1.82, -8], [2.18, 0, 'io']), y: 826 - 40 * clamp(up) + K(u, [0.10, 0], [0.50, 128, 'iob'], [1.82, 130], [2.24, 0, 'io']), face: her.girl.face, lean: 0.30 * lean, jaw: K(u, [0, 0.28], [0.5, 0.34], [0.56, 0.62, 'out'], [1.06, 0.34, 'io'], [2.5, 0.3], [2.86, 1.15, 'iob'], [4.62, 1.1], [4.86, 0.45, 'io']) + 0.03 * r, nod: K(u, [0, -0.02], [0.50, -0.20, 'iob'], [1.82, -0.18], [2.28, 0.0, 'io'], [2.86, 0.10, 'iob'], [4.86, 0.04]) - 0.05 * wink, hx: K(u, [0.10, 0], [0.50, -40, 'io'], [1.82, -40], [2.2, 0, 'io']), hy: K(u, [0.10, 0], [0.50, 40, 'io'], [1.82, 40], [2.2, 0, 'io']) + 8 * wink,
      eye: K(u, [0, 0.8], [2.8, 1.35, 'out'], [4.4, 1.5], [4.8, 1.75, 'io']) * (still ? 1 : blink(u, 1.42, 2.16)), eyeS: K(u, [3.4, 1], [4.8, 1.5, 'sine']), wink, breathe: 0.004 * r + 0.02 * upA, arms: mix(low, high, upA), hs: 0.80 };
    const dad = { jaw: jaw + 0.03 * r, breath: chest, head: 0.60 + 0.010 * r + 0.04 * (chest - 0.5), bump: true };
    // the camera never leaves either of them: his face stays in it to the end
    const c = cam(u, [0, { x: 500, y: 1052, z: 1.56 }], [0.5, { x: 522, y: 1070, z: 1.62 }, 'io'], [1.72, { x: 526, y: 1072, z: 1.69 }, 'sine'], [2.10, { x: 520, y: 1060, z: 1.60 }, 'sine'], [3.0, { x: 540, y: 960, z: 1.0 }, 'io'], [4.34, { x: 538, y: 950, z: 1.02 }, 'sine'], [5.10, { x: 520, y: 906, z: 1.22 }, 'sine'], [5.6, { x: 519, y: 904, z: 1.235 }, 'sine']); c.x += 7 * rat * jit(t, 62, 25); c.y += 7 * rat * jit(t, 63, 25);
    const o = { shadow, her, him: { dad }, curtains: { open: 1.12, t: g2 * 2 * Math.sin(t * 3) } };
    P.begin(); through(P, c, () => FINALE.scene(P, o)); const fl = 1 + 0.10 * g2 * jit(t, 64, 14); P.light(lit(FINALE.light({ foot: { col: [3.7, 2.85, 1.85].map((v) => v * fl) } }), c)); over(g, c, () => FINALE.glow(g, o));
    // the lamp behind its eye: you notice it when it goes out
    if (u > 4.3) { const q = shadow, n = q.nod, ex = q.x + q.face * q.s * (q.hx + Math.cos(n) * -64 + Math.sin(n) * 356), ey = q.y + q.s * (q.hy - Math.sin(n) * 64 - Math.cos(n) * 356), k = clamp((u - 4.3) / 0.5) * (1 - 0.88 * wink), [X0, Y0] = [540 + (ex - c.x) * c.z, 960 + (ey - c.y) * c.z], R = 104 * c.z; g.save(); g.globalCompositeOperation = 'screen'; const w = g.createRadialGradient(X0, Y0, 0, X0, Y0, R); w.addColorStop(0, `rgba(255,226,150,${0.85 * k})`); w.addColorStop(0.16, `rgba(255,190,90,${0.42 * k})`); w.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = w; g.fillRect(X0 - R, Y0 - R, 2 * R, 2 * R); g.restore(); }
    const at = (x, y) => [540 + (x - c.x) * c.z, 960 + (y - c.y) * c.z];
    if (u > 0.54 && u < 1.42) { const e = u - 0.54, [x, y] = at(596 + 14 * (1 - Math.pow(1 - clamp(e / 0.8), 3)), 890 + 10 * clamp(e / 0.8)); X(g, 'roar', x, y, { size: 104, w: 15.5, seed: 21, tilt: 7, prog: clamp(e / 0.14), boil: boil(t), halo: 8, alpha: 1 - clamp((e - 0.70) / 0.18) }); }
    if (u > 1.68 && u < 2.62) { const e = u - 1.68; FINALE.snore(g, { n: 6, path: [at(520, 1206), at(556, 1120), at(690, 1096), at(716, 904)], size: [38 * c.z, 70 * c.z], prog: clamp(e / 0.40), shake: [t, 4 * g1], alpha: 1 - clamp((e - 0.60) / 0.24) }); }
    // the big one goes out from the bottom up, so the last of it's next to the thing's head
    if (u > 2.86 && u < 4.86) { const e = u - 2.86, off = (u - 4.32) / 0.38; FINALE.snore(g, { n: 8, path: [at(516, 1210), at(580, 1020), at(1010, 1080), at(724, 520)], size: [54 * c.z, 200 * c.z], prog: Math.pow(clamp(e / 0.75), 0.9), shake: [t, 3 + 8 * g2], drop: (i, n) => { const k = clamp((off * (n + 1.5) - i) / 1.5); return [0, -26 * k, 1 - k, 10 * k]; } }); }
  };
  window.FRI = FRI;
})();
