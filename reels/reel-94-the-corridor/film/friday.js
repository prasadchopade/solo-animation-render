// friday.js — the show. What moves, and when. Times are the film's own seconds.
(() => {
  const C = window.C, { W, H, lerp, clamp } = C, { K, cam, lag, blink, jit, boil, through, over, lit, mix } = MV, FRI = {}, X = CRAYON.word;
  // her arms, right side (the left one's its mirror): [elbow x, y, hand x, y, rad]
  const DOWN = [238, 402, 262, 560, 2.72], UP = [316, 322, 330, 62, 0.10], BACK = [300, 250, 392, 120, 0.62], HIP = [262, 372, 300, 470, 2.2];

  // ------------------------------------------------------------------ the curtain; and there she is
  FRI.open = (t, g, P) => {
    const u = t - 28.8, op = (v) => K(v, [0, 0.0], [0.05, 0.0], [0.58, 1.04, 'io'], [0.8, 1, 'sine']), ln = 0.9 * (op(u - 0.09) - op(u)) * 400, k = K(u, [0.52, 0], [0.62, -0.10, 'sine'], [0.82, 1.06, 'out'], [0.98, 1, 'sine']), y = (v) => K(v, [0.52, 0], [0.62, 26, 'sine'], [0.80, -20, 'out'], [0.94, 0, 'in2']), ly = lag(y, u, { w: 14, z: 0.25 });
    const arms = mix(DOWN, UP, clamp(k, -0.1, 1.1)), br = 0.5 + 0.5 * Math.sin(u * 4), lights = K(u, [0, 0.5], [0.55, 1, 'io']);
    const paw = (p) => clamp((u - 0.98) / 0.2) * Math.sin((u - 0.98) * 9.5 + p); const o = { rim: K(u, [0.36, 0], [0.54, 1, 'lin']), from: P, curtains: { open: op(u), lag: ln, t: u }, y: 1096 + y(u) * 0.8, s: 0.40 * (1 + 0.012 * br), girl: { arms: [arms[0], arms[1], arms[2] - 10 * paw(0), arms[3] + 34 * paw(0), arms[4] - 0.26 * paw(0)], armsL: mix(DOWN, [300, 300, 322, 40, 0.06], clamp(k, -0.1, 1.1)).map((v, i) => v + [0, 0, -10, 34, -0.26][i] * paw(2.6)), wings: K(u, [0.5, 0.25], [0.62, 0.18], [0.84, 1.14, 'out'], [1.0, 1.0], [1.18, 0.80, 'io'], [1.34, 1.08, 'io'], [1.48, 1.0, 'sine']), roar: 0, mouth: 'hm', brow: 1, lid: 1, head: K(u, [0.52, -0.02], [0.62, -0.10], [0.84, 0.10, 'out'], [1.7, 0.06]), bunchA: [0.012 * ly, 0.012 * ly] },
      shadow: { s: 0.80 * K(u, [0.5, 0.86], [0.62, 0.84], [0.86, 1.04, 'out'], [1.0, 1.0], [1.7, 1.03]), jaw: K(u, [0.5, 0.25], [0.84, 1.0, 'out']), breathe: 0.012 * br, nod: K(u, [0.5, -0.12], [0.84, 0.05, 'out']), eye: blink(u, 1.30), arms: mix([[360, 1000, 330, 960, -0.4, 1], [800, 980, 820, 940, 0.4, -1]], [[246 + 8 * paw(2.6), 470 + 26 * paw(2.6), 262, 800, -0.16 + 0.22 * paw(2.6), 1], [872 - 8 * paw(0), 440 + 26 * paw(0), 880, 760, 0.16 - 0.22 * paw(0), -1]], clamp(k, 0, 1.06)) } };
    const c = cam(u, [0, { x: 540, y: 930, z: 1.0 }], [0.6, { x: 540, y: 930, z: 1.0 }], [1.7, { x: 540, y: 900, z: 1.13 }, 'sine']);
    P.begin(); through(P, c, () => STAGE.wide(P, o)); const L = STAGE.light({ exp: lights }); P.light(lit(L, c)); over(g, c, () => STAGE.glow(g, { ...o, from: P, hall: { phone: false } }));
    if (u < 0.92) X(g, 'FRIDAY', 540, 1410, { size: 52, w: 9.4, seed: 42, track: 0.13, align: 0.5, jig: 0.022, prog: K(u, [0, 0.72], [0.12, 1, 'lin']), boil: boil(t), halo: 9, alpha: 1 - clamp((u - 0.72) / 0.18) });
  };

  // ------------------------------------------------------------------ the biggest breath anyone's ever taken; and somebody else gets there first
  FRI.breath = (t, g, P) => {
    const u = t - 30.5, b = K(u, [0, 0], [0.10, -0.06, 'sine'], [0.86, 1, 'sine'], [0.90, 1]), grr = u - 0.90, fz = clamp(grr / 0.05), sh = grr >= 0 ? 9 * Math.exp(-grr * 2.5) : 0, flap = (v) => K(v, [0, 0], [0.9, -34, 'sine'], [0.96, 8, 'out'], [1.1, 0]);
    const arms = mix([262, 330, 286, 96, 0.12], BACK, clamp(b)), o = { y: 1206 - 26 * b, s: 1.24 * (1 + 0.055 * b), tilt: -0.02 + 0.035 * b, girl: { arms, armsL: mix([244, 336, 262, 104, 0.02], [286, 262, 372, 134, 0.55], clamp(b)), wings: 1 + 0.12 * b, roar: b > 0.12 ? 1 : 0, mouth: 'hm', brow: grr > 0.06 ? 0.0 : 1, lid: grr > 0.06 ? 1.35 : K(u, [0, 1], [0.8, 0.8]), look: grr > 0.10 ? [K(grr, [0.10, 0.3], [0.18, 0.9, 'out'], [0.36, 0.9], [0.42, -0.7, 'out']), 1.1] : [0.4, -0.2], head: 0.06 + 0.14 * b * (1 - fz) + 0.10 * fz - 0.16 * K(grr, [0.08, 0], [0.24, 1, 'io']), bunchA: [0.010 * lag(flap, u, { w: 13, z: 0.25 }), 0.010 * lag(flap, u, { w: 13, z: 0.25 })] },
      shadow: { s: 1.42 * (1 + 0.16 * b), x: 640 + 10 * b, y: 900 - 20 * b, jaw: 0.35 + 0.75 * b, breathe: 0.05 * b, nod: 0.05 - 0.10 * b, eye: 1.0 + 0.3 * b, arms: mix([[150, 780, 190, 1180, -0.16, 1], [958, 600, 1040, 1040, 0.14, -1]], [[96, 640, 150, 1080, -0.34, 1], [1000, 470, 1060, 960, 0.30, -1]], clamp(b)) } };
    const c = cam(u, [0, { x: 540, y: 960, z: 1.0 }], [0.9, { x: 536, y: 945, z: 1.09 }, 'sine'], [1.6, { x: 536, y: 960, z: 1.07 }, 'io']); c.x += sh * jit(t, 51, 25); c.y += sh * jit(t, 52, 25);
    P.begin(); through(P, c, () => STAGE.close(P, o)); P.light(lit(STAGE.lightClose({ amb: [0.085, 0.066, 0.062].map((v) => v * (1 - 0.35 * clamp(b))) }), c)); over(g, c, () => STAGE.glowClose(g, o));
    if (grr >= 0) X(g, 'GRRRRRRR', 512 + 7 * jit(t, 53, 25), 1520 + 7 * jit(t, 54, 25), { size: 138, w: 20.5, seed: 45, align: 0.5, track: 0.04, tilt: 2, passes: 2, prog: clamp(grr / 0.22), sizeOf: (i) => 0.86 + 0.04 * i, boil: Math.floor(t * 12) % 4, halo: 14 });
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
    if (fade > 0) FINALE.snore(g, { n: 6, path: [at(500, 1036), at(440, 866), at(330, 766), at(352, 476)], size: [66 * c.z, 172 * c.z], prog: s, shake: [t, 5 * q.rattle], alpha: fade });
    const w = u - 0.98; if (w > 0) { const [x, y] = at(486, 1010); FINALE.whistle(g, { x, y, prog: clamp(w / 0.66), t, size: 60, gap: 52, fade: 1 - clamp((w - 0.80) / 0.2) }); }
  };

  // ------------------------------------------------------------------ the rest of it, in one go. She lets him sleep. She lends herself his next one. And then one of them winks
  const CUP = [318, 330, 250, 168, -0.42], CUPL = [262, 402, 236, 556, 2.60];
  FRI.end = (t, g, P) => {
    const u = t - 34.1;
    // him: a long wait between two breaths, as there always is; then the next, and then the big one
    const chest = K(u, [0, 0.55], [0.5, 0.42, 'sine'], [2.72, 0.36, 'sine'], [2.98, 1.0, 'io'], [3.62, 0.25, 'sine'], [3.72, 0.22], [4.06, 1.5, 'io'], [6.25, 0.1, 'sine'], [7.1, 0.0]), jaw = K(u, [0, 0.42], [0.5, 0.34, 'sine'], [2.72, 0.34], [2.92, 1.02, 'io'], [3.56, 0.86], [3.74, 0.42, 'io'], [4.04, 1.12, 'io'], [6.2, 1.0], [6.42, 0.24, 'io']);
    const g1 = clamp((u - 2.86) / 0.06) * clamp((3.56 - u) / 0.08), g2 = clamp((u - 4.05) / 0.5) * clamp((6.24 - u) / 0.12), rat = Math.max(0.6 * g1, g2), r = rat * Math.sin(t * 74);
    // her: the air goes out of her; she turns, leans, and says it; waits; hears it; stands up; and goes for it
    const gone = K(u, [0, 0], [0.22, 0], [0.92, 1, 'io']), fc = K(u, [0, 1], [0.05, 1], [0.21, -1, 'io'], [3.30, -1], [3.46, 1, 'io']), lean = K(u, [0, 0], [0.86, 0], [1.02, -0.05, 'sine'], [1.34, 0.36, 'back'], [3.04, 0.34], [3.36, -0.04, 'io'], [3.5, 0.0, 'sine']), cup = K(u, [0.92, 0], [1.24, 1, 'io'], [3.06, 1], [3.34, 0, 'io']), up = K(u, [3.62, 0], [3.76, -0.12, 'sine'], [4.02, 1.06, 'back'], [4.2, 1, 'sine']), say = u > 1.44 && u < 1.98;
    const still = u >= 6.55, base = mix(mix(BACK, DOWN, gone), CUP, cup), baseL = mix(mix(BACK, DOWN, gone), CUPL, cup), A = up !== 0 ? mix(base, [300, 286, 304, 34, 0.14], up) : base, AL = up !== 0 ? mix(baseL, [306, 262, 330, -6, 0.10], up) : baseL, tr = g2 * 5, wob = (v) => K(v, [0, 0], [0.05, 0], [0.21, 34, 'io'], [0.86, 34], [1.34, 96, 'io'], [3.04, 94], [3.36, 0, 'io']), bl = lag(wob, u, { w: 12, z: 0.24 }) * 0.012;
    const bow = lean; const her = { x: 410 + K(u, [0, 0], [0.96, 0], [1.34, 18, 'io'], [3.04, 18], [3.36, 0, 'io']) + tr * jit(t, 61, 24), y: 860 + 8 * gone * (1 - clamp(up)), s: 0.36 * (K(u, [0, 1.06], [0.22, 1.06], [0.92, 0.985, 'io'], [3.62, 0.99], [4.0, 1.07, 'out'], [6.3, 1.09], [6.5, 1.03, 'io']) + 0.004 * r),
      girl: { bend: Math.abs(bow) > 0.001 ? 1.25 * bow : 0, pose: { from: 'claw', to: 'rest', k: 0.6 * cup }, arms: A, armsL: AL, face: Math.abs(fc) < 0.10 ? 0.10 * Math.sign(fc || 1) : fc, bunchA: [bl, bl], wings: K(u, [0, 1.12], [0.22, 1.12], [0.92, 0.52, 'io'], [3.62, 0.55], [4.02, 1.2, 'back'], [4.2, 1.08], [6.5, 1.05]) + 0.012 * r, roar: (u > 4.0 && u < 6.36) ? 1 : 0, mouth: say ? 'oh' : u > 2.94 && u < 3.7 ? 'smile' : 'hm', brow: K(u, [0, 0.4], [0.3, -0.8, 'io'], [2.9, -0.7], [3.0, 0.1, 'out'], [3.7, 1, 'io']), look: [0.5, K(u, [0, 1], [0.3, 1.2], [3.3, 1.2], [3.5, 0, 'io'])], lid: K(u, [0, 1.3], [0.4, 1.05], [2.9, 1.05], [2.98, 1.3, 'out'], [3.6, 0.95]) * (still ? 1 : blink(u, 0.72, 2.36, 3.36)), head: K(u, [0, 0.08], [0.21, -0.10, 'io'], [1.34, -0.20, 'io'], [3.04, -0.18], [3.36, 0.04, 'io'], [4.02, 0.16, 'back'], [6.3, 0.15], [6.5, 0.08, 'io']) } };
    // the thing: whatever she does. Until the last moment
    const S1 = K(u, [0, 0.93], [0.22, 0.93], [0.92, 0.74, 'io'], [1.38, 0.80, 'io'], [3.04, 0.80], [3.5, 0.78, 'io'], [4.05, 0.92, 'back'], [6.3, 1.0, 'sine'], [6.5, 0.90, 'io']), upA = clamp(up, 0, 1.1), low = [[300, 1010, 296, 980, -0.5, 1], [800, 1000, 810, 960, 0.5, -1]], high = [[196, 556, 236, 900, -0.16, 1], [884, 560, 900, 880, 0.16, -1]], back = [[150, 610, 200, 930, -0.34, 1], [930, 560, 960, 900, 0.30, -1]];
    const shadow = { s: S1 + 0.004 * r, x: 508 + K(u, [0, 0], [0.96, 0], [1.40, -62, 'io'], [3.04, -60], [3.40, 0, 'io']), y: 786 + 40 * gone * (1 - clamp(up)) + K(u, [0.96, 0], [1.40, 214, 'back'], [3.04, 216], [3.44, 0, 'io']), face: her.girl.face, lean: 0.30 * lean, jaw: K(u, [0, 0.9], [0.22, 0.9], [0.92, 0.28, 'io'], [1.44, 0.34], [1.5, 0.62, 'out'], [2.0, 0.34, 'io'], [3.7, 0.3], [4.06, 1.15, 'back'], [6.3, 1.1], [6.5, 0.45, 'io']) + 0.03 * r, nod: K(u, [0, -0.08], [0.92, -0.02, 'io'], [1.34, -0.24, 'io'], [3.04, -0.22], [3.5, 0.0, 'io'], [4.05, 0.10, 'back'], [6.5, 0.04]), hx: K(u, [0.92, 0], [1.38, -70, 'io'], [3.04, -70], [3.4, 0, 'io']), hy: K(u, [0.92, 0], [1.38, 60, 'io'], [3.04, 60], [3.4, 0, 'io']), eye: u > 6.84 ? K(u, [6.84, 1.7], [6.92, 0, 'in2'], [7.00, 0], [7.08, 1.7, 'out']) : K(u, [0, 1.2], [0.9, 0.7], [4, 1.35, 'out'], [6.1, 1.4], [6.6, 1.7]) * (still ? 1 : blink(u, 0.72, 2.36, 3.36)), breathe: 0.004 * r + 0.02 * upA, arms: mix(mix(back, low, gone), high, upA), hs: 0.80 };
    const dad = { jaw: jaw + 0.03 * r, breath: chest, head: 0.60 + 0.010 * r + 0.04 * (chest - 0.5), bump: false };
    const c = cam(u, [0, { x: 470, y: 1010, z: 1.50 }], [0.9, { x: 484, y: 1040, z: 1.56 }, 'sine'], [1.36, { x: 520, y: 1070, z: 1.62 }, 'io'], [2.9, { x: 524, y: 1072, z: 1.68 }, 'sine'], [3.3, { x: 520, y: 1060, z: 1.60 }, 'io'], [4.25, { x: 540, y: 960, z: 1.0 }, 'io'], [6.02, { x: 536, y: 940, z: 1.03 }, 'sine'], [6.74, { x: 436, y: 664, z: 1.74 }, 'io'], [7.1, { x: 436, y: 658, z: 1.80 }, 'out2']); c.x += 7 * rat * jit(t, 62, 25); c.y += 7 * rat * jit(t, 63, 25);
    const o = { shadow, her, him: { dad }, curtains: { open: 1.12, t: g2 * 2 * Math.sin(t * 3) } };
    P.begin(); through(P, c, () => FINALE.scene(P, o)); const fl = 1 + 0.10 * g2 * jit(t, 64, 14); P.light(lit(FINALE.light({ foot: { col: [3.7, 2.85, 1.85].map((v) => v * fl) } }), c)); over(g, c, () => FINALE.glow(g, o));
    // the lamp behind its eye: you notice it when it goes out
    if (u > 5.9) { const q = shadow, n = q.nod, ex = q.x + q.face * q.s * (q.hx + Math.cos(n) * -64 + Math.sin(n) * 356), ey = q.y + q.s * (q.hy - Math.sin(n) * 64 - Math.cos(n) * 356), k = clamp((u - 5.9) / 0.5) * clamp(q.eye / 1.6), [X0, Y0] = [540 + (ex - c.x) * c.z, 960 + (ey - c.y) * c.z], R = 92 * c.z; g.save(); g.globalCompositeOperation = 'screen'; const w = g.createRadialGradient(X0, Y0, 0, X0, Y0, R); w.addColorStop(0, `rgba(255,226,150,${0.85 * k})`); w.addColorStop(0.16, `rgba(255,190,90,${0.42 * k})`); w.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = w; g.fillRect(X0 - R, Y0 - R, 2 * R, 2 * R); g.restore(); }
    const at = (x, y) => [540 + (x - c.x) * c.z, 960 + (y - c.y) * c.z];
    if (u > 1.46 && u < 2.30) { const e = u - 1.46, [x, y] = at(596 + 22 * (1 - Math.pow(1 - clamp(e / 0.8), 3)), 992 + 26 * clamp(e / 0.8)); X(g, 'roar', x, y, { size: 66, w: 11, seed: 21, tilt: 9, prog: clamp(e / 0.14), boil: boil(t), halo: 9, alpha: 1 - clamp((e - 0.62) / 0.2) }); }
    if (u > 2.88 && u < 3.86) { const e = u - 2.88; FINALE.snore(g, { n: 6, path: [at(520, 1206), at(556, 1120), at(760, 1090), at(806, 900)], size: [38 * c.z, 74 * c.z], prog: clamp(e / 0.44), shake: [t, 4 * g1], alpha: 1 - clamp((e - 0.62) / 0.26) }); }
    // the big one goes out from the bottom up, so the last of it's next to the thing's head
    if (u > 4.08 && u < 6.72) { const e = u - 4.08, off = (u - 6.06) / 0.40; FINALE.snore(g, { n: 8, path: [at(516, 1210), at(580, 1020), at(1040, 1080), at(760, 520)], size: [54 * c.z, 200 * c.z], prog: Math.pow(clamp(e / 1.25), 0.9), shake: [t, 3 + 8 * g2], drop: (i, n) => { const k = clamp((off * (n + 1.5) - i) / 1.5); return [0, -26 * k, 1 - k, 10 * k]; } }); }
    if (u > 6.40) { const [x, y] = at(500, 1268); FINALE.whistle(g, { x, y, prog: clamp((u - 6.40) / 0.7) * 0.85, t, size: 36 * c.z, gap: 31 * c.z, rise: 3, n: 6 }); }
  };
  window.FRI = FRI;
})();
