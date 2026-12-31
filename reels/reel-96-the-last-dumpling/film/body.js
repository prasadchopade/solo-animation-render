// body.js — whole men in action, posed by angles so an arm is always the same length.
// Angles in degrees: 0 = right, 90 = down. A pose:
//   { at: [x, y] (the hips), s, dir: 1 faces right / -1 left, spine: -90 upright, head: tilt, armN: [upper, lower], armF, legN: [thigh, shin, foot], legF,
//     handN / handF: { k: 'fist' | 'open' | 'card' | 'sticks' | 'none', a: angle }, tail: [dx, dy] (cardigan or apron in the wind), e: the face }
// N = the arm or leg on our side of him, F = the far one.
(() => {
  const I = window.INKS, M = window.MEN, { brush, pen, ln, shape, poly, mass, drag, lift, wash, lerp, INK, PAPER, RED, GREY, TAU } = I;
  const D = Math.PI / 180, add = (p, a, l) => [p[0] + Math.cos(a * D) * l, p[1] + Math.sin(a * D) * l], mid = M.mid;

  // one bone of a limb, grown by g0 px: straight-sided, a little muscle, round at the joints
  function bone(g, A, B, wa, wb, g0, col, bulge = 0.07) {
    const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, L = [], R = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, w = lerp(wa, wb, t) / 2 * (1 + bulge * Math.sin(Math.PI * Math.min(1, t * 1.25))) + g0; L.push([A[0] + dx * t + nx * w, A[1] + dy * t + ny * w]); R.push([A[0] + dx * t - nx * w, A[1] + dy * t - ny * w]); }
    g.fillStyle = col; g.beginPath(); [...L, ...R.reverse()].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill();
    g.beginPath(); g.arc(A[0], A[1], wa / 2 + g0, 0, TAU); g.fill(); g.beginPath(); g.arc(B[0], B[1], wb / 2 + g0, 0, TAU); g.fill();
  }
  // shoulder-elbow-wrist or hip-knee-ankle. o.pale: outlined cloth; otherwise black with a hair of paper round it
  function limb(g, J, w, o = {}) {
    const [A, B, C] = J, lw = o.lw || 8, sd = o.seed || 1; g.save();
    if (o.pale) { for (const [p, q, u, v] of [[A, B, w[0], w[1]], [B, C, w[1], w[2]]]) bone(g, p, q, u, v, lw * 0.85, INK); g.translate(-lw * 0.1, -lw * 0.24); bone(g, A, B, w[0], w[1], -lw * 0.12, PAPER); bone(g, B, C, w[1], w[2], -lw * 0.12, PAPER); g.translate(lw * 0.1, lw * 0.24); } 
    else { if (o.halo !== 0) for (const [p, q, u, v] of [[A, B, w[0], w[1]], [B, C, w[1], w[2]]]) bone(g, p, q, u, v, o.halo || 5, PAPER); bone(g, A, B, w[0], w[1], 0, INK); bone(g, B, C, w[1], w[2], 0, INK); }
    const a1 = Math.atan2(B[1] - A[1], B[0] - A[0]), a2 = Math.atan2(C[1] - B[1], C[0] - B[0]); let t = a2 - a1; while (t > Math.PI) t -= TAU; while (t < -Math.PI) t += TAU;
    const sg = t >= 0 ? 1 : -1, bis = (a1 + Math.PI + a2 + (Math.abs(a1 + Math.PI - a2) > Math.PI ? TAU : 0)) / 2, col = o.pale ? INK : PAPER;
    if (Math.abs(t) > 0.45) {                                                       // cloth bunched inside the bend
      const nx = Math.cos(bis), ny = Math.sin(bis), sg2 = Math.sign(nx * Math.cos(a2) + ny * Math.sin(a2)) || 1, k = w[1] / 2;
      const c = [B[0] + nx * sg2 * k * 0.86, B[1] + ny * sg2 * k * 0.86];
      for (const [d, r] of [[-0.55, 0.95], [0.05, 1.15], [0.6, 0.9]]) { const a = Math.atan2(-ny * sg2, -nx * sg2) + d; const P = [c, [c[0] + Math.cos(a - 0.2) * k * r * 0.55, c[1] + Math.sin(a - 0.2) * k * r * 0.55], [c[0] + Math.cos(a) * k * r, c[1] + Math.sin(a) * k * r]]; o.pale ? ln(g, P, lw * 0.62, { p: 'in', seed: sd }) : brush(g, P.map((p, i) => [p[0], p[1], [k * 0.12, k * 0.2, k * 0.05][i]]), { col: PAPER, dry: 0.6, seed: sd + 2 }); }
    }
    if (o.pale) { const f = (p, q, wa, wb) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, s = ny > 0 ? 1 : -1; return [[p[0] + nx * wa * 0.42 * s, p[1] + ny * wa * 0.42 * s], [q[0] + nx * wb * 0.42 * s, q[1] + ny * wb * 0.42 * s], [q[0] + nx * wb * 0.1 * s, q[1] + ny * wb * 0.1 * s], [p[0] + nx * wa * 0.14 * s, p[1] + ny * wa * 0.14 * s]]; }; wash(g, f(A, B, w[0], w[1]), o.shade || 0.18, { rough: 3, seed: sd }); wash(g, f(B, C, w[1], w[2]), o.shade || 0.18, { rough: 3, seed: sd + 1 }); }
    else for (const [p, q, u, v] of [[A, B, w[0], w[1]], [B, C, w[1], w[2]]]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, s = ny > 0 ? -1 : 1; lift(g, [[lerp(p[0], q[0], 0.12) + nx * u * 0.24 * s, lerp(p[1], q[1], 0.12) + ny * u * 0.24 * s, u * 0.05], [lerp(p[0], q[0], 0.5) + nx * u * 0.26 * s, lerp(p[1], q[1], 0.5) + ny * u * 0.26 * s, u * 0.17], [lerp(p[0], q[0], 0.92) + nx * v * 0.24 * s, lerp(p[1], q[1], 0.92) + ny * v * 0.24 * s, v * 0.04]], { dry: 0.96, seed: sd + 3 }); }
    g.restore();
  }
  // an open hand, fingers spread. (x, y) the wrist, a its direction in degrees
  function open(g, x, y, s, a, o = {}) {
    g.save(); g.translate(x, y); g.rotate(a * D); if (o.flip) g.scale(1, -1); const k = s / 60; g.scale(k, k);
    M.tube(g, [[6, -10, 19], [20, -26, 16], [30, -40, 13]], { lw: 5, seed: 2 });
    for (const [b, c, l, w] of [[-13, -0.32, 44, 14], [-4, -0.08, 50, 15], [6, 0.14, 47, 14], [15, 0.4, 38, 12]]) M.tube(g, [[24, b, w], [34 + Math.cos(c) * l * 0.4, b + Math.sin(c) * l * 0.45, w], [30 + Math.cos(c) * l, b + Math.sin(c) * l, w * 0.8]], { lw: 5, seed: b + 20 });
    shape(g, [[-10, -15], [12, -20], [34, -18], [40, 0], [34, 20], [12, 22], [-10, 15]], PAPER); ln(g, [[-12, -15], [10, -20]], 5, { p: 'flat' }); ln(g, [[-12, 15], [12, 22], [32, 21]], 7, { p: 'flat' }); g.restore();
  }
  function sticks(g, x, y, a, s, o = {}) {                                         // a fist and a pair of chopsticks out of it
    g.save(); g.translate(x, y); g.rotate(a * D); if (o.flip) g.scale(1, -1); const k = s / 60; g.scale(k, k);
    const sp = o.gap ?? 0.07; for (const q of [-1, 1]) pen(g, [[-30, 4 * q, 6], [60, (4 + 60 * sp) * q, 7.5], [230, (4 + 230 * sp * 0.35) * q, 3.5]], { seed: 3 + q }); g.restore(); M.fist(g, x, y, s, a * D, { flip: o.flip });
  }
  function hand(g, h, W, dir, s, chub) {
    if (!h || h.k === 'none') return; const a = h.a ?? 0, z = (h.s || 1) * s;
    if (h.k === 'fist') M.fist(g, ...add(W, a, 14 * z), 54 * z * chub, a * D, { flip: h.flip });
    else if (h.k === 'open') open(g, ...add(W, a, 6 * z), 58 * z * chub, a, { flip: h.flip });
    else if (h.k === 'card') { const q = add(W, a, 26 * z); M.card(g, ...add(q, a, 22 * z), 82 * z, a * D, { flip: h.flip }); M.fist(g, ...add(W, a, 12 * z), 52 * z * chub, a * D, { flip: h.flip }); }
    else if (h.k === 'sticks') sticks(g, ...add(W, a, 14 * z), a, 54 * z, h);
  }
  const band = (g, C, a, w, h, lw) => {                                             // centre, limb direction, width across, height along
    const c = Math.cos(a * D), v = Math.sin(a * D), P = (u, q) => [C[0] + c * u - v * q, C[1] + v * u + c * q], R = [P(-h / 2, -w / 2), P(h / 2, -w * 0.47), P(h / 2, w * 0.47), P(-h / 2, w / 2)];
    shape(g, R.flatMap((p) => [p, p]), PAPER); ln(g, [R[0], R[1], R[2], R[3], R[0]], lw, { p: 'flat', seed: 3 }); };
  const hem = (g, C, dirA, w, s) => { const n = [Math.cos((dirA + 90) * D), Math.sin((dirA + 90) * D)]; ln(g, [[C[0] - n[0] * w / 2, C[1] - n[1] * w / 2], [C[0] + n[0] * w / 2, C[1] + n[1] * w / 2]], 6 * s, { p: 'flat' }); };

  // ---------------------------------------------------------------- the tall one: black cardigan, white shirt, pale trousers belted high
  function tall(g, P, o = {}) {
    const s = P.s || 1, d = P.dir || 1, H = P.at, sd = o.seed || 1, sp = P.spine ?? -90, U = 178 * s, L = 178 * s, hip = H, neck = add(hip, sp, 262 * s), chest = add(hip, sp, 206 * s), perp = sp + 90 * d;
    const n = (p, a, l) => add(p, a, l), shN = n(n(chest, sp, 22 * s), perp, -26 * s), shF = n(n(chest, sp, 26 * s), perp, 32 * s), hpN = n(hip, perp, -14 * s), hpF = n(hip, perp, 14 * s);
    const arm = (S, a) => { const E = n(S, a[0], 158 * s); return [S, E, n(E, a[1], 148 * s)]; }, leg = (S, a) => { const K = n(S, a[0], U); return [S, K, n(K, a[1], L)]; };
    const aN = arm(shN, P.armN || [100, 80]), aF = arm(shF, P.armF || [80, 60]), lN = leg(hpN, P.legN || [90, 90, 0]), lF = leg(hpF, P.legF || [90, 90, 0]), hd = n(neck, (P.neckA ?? sp) , 78 * s), W = [56 * s, 44 * s, 32 * s], T = P.tail || [0, 0];
    if (!o.noF) { limb(g, aF, [46 * s, 40 * s, 31 * s], { seed: sd }); hand(g, P.handF, aF[2], d, s, 1); }
    const foot = (l, a, bare) => (bare ? M.sock : M.shoe)(g, l[2], n(l[2], a ?? 0, 50 * s), { up: P.up ?? d });
    limb(g, lF, [66 * s, 52 * s, 40 * s], { pale: true, lw: 8 * s, shade: 0.34, seed: sd + 1 }); foot(lF, P.legF && P.legF[2], P.sockF);
    limb(g, lN, [74 * s, 57 * s, 43 * s], { pale: true, lw: 9 * s, seed: sd + 2 }); foot(lN, P.legN && P.legN[2], P.sockN);
    // the trunk
    const q = (u, v) => { const c = n(hip, sp, u * s); return n(c, perp, v * s); };
    const tl = (p, k) => [p[0] + T[0] * k, p[1] + T[1] * k];
    mass(g, [q(250, -14), q(236, -44), q(210, -62), q(120, -50), q(40, -52), tl(q(-16, -60), 0.8), tl(q(-34, -56), 1), tl(q(-32, -10), 0.75), tl(q(-20, 0), 0.4), q(30, 8), q(120, 14), q(214, 24), q(250, 10)], { seed: sd + 3 });
    poly(g, [q(246, 4), q(214, 10), q(120, 2), q(20, 0), q(16, 34), q(120, 44), q(206, 50), q(236, 34)], PAPER); ln(g, [q(236, 36), q(206, 51), q(120, 45), q(16, 35)], 8 * s, { p: 'flat', seed: 4 }); for (const u of [190, 150, 110, 70]) M.dot(g, ...q(u, 26), 3.2 * s);
    mass(g, [q(240, 30), q(222, 62), q(196, 66), q(150, 48), tl(q(16, 50), 0.2), tl(q(-24, 56), 0.75), tl(q(-24, 36), 0.7), q(24, 30), q(120, 40), q(204, 44)], { seed: sd + 5 }); ln(g, [q(22, -48), q(18, 0), q(16, 36)], 9 * s, { p: 'flat' });
    lift(g, [[...q(196, -34), 8 * s], [...q(110, -26), 20 * s], [...q(10, -34), 6 * s]], { dry: 0.94, seed: sd + 6 });
    M.tube(g, [[...n(neck, sp, -22 * s), 44 * s], [...n(neck, P.neckA ?? sp, 26 * s), 40 * s]], { lw: 7 * s, cap: false }); poly(g, [q(262, -22), q(240, -30), q(228, 4), q(250, 6)], PAPER); poly(g, [q(262, 22), q(240, 36), q(226, 8), q(250, 6)], PAPER); ln(g, [q(264, -24), q(238, -32), q(228, 5), q(238, 38), q(264, 24)], 6 * s, { p: 'flat' });
    if (o.mid) o.mid(g, { aN, aF, lN, lF, hd, neck, q });
    M.tallQ(g, hd[0], hd[1], 0.76 * s, { rot: (P.head || 0) * D, flip: d < 0, seed: sd, e: P.e });
    if (o.pre) o.pre(g, { aN, aF, lN, lF, hd, neck, q });
    if (o.noN) return { aN, aF, lN, lF, hd, neck, q };
    limb(g, aN, W, { seed: sd + 7 }); { const S = aN[0], C0 = q(196, -8), l = Math.hypot(C0[0] - S[0], C0[1] - S[1]) || 1, k = 46 * s; bone(g, S, [S[0] + (C0[0] - S[0]) / l * k, S[1] + (C0[1] - S[1]) / l * k], W[0] * 0.86, W[0] * 0.72, 0, INK, 0); }
    band(g, n(aN[2], P.armN ? P.armN[1] : 80, 5 * s), P.armN ? P.armN[1] : 80, 38 * s, 15 * s, 5 * s);
    hand(g, P.handN, n(aN[2], P.armN ? P.armN[1] : 80, 10 * s), d, s, 1);
    return { aN, aF, lN, lF, hd, neck, q };
  }
  // ---------------------------------------------------------------- the round one: white shirt, braces, black trousers, forearms
  function round(g, P, o = {}) {
    const s = P.s || 1, d = P.dir || 1, H = P.at, sd = o.seed || 1, sp = P.spine ?? -90, U = 122 * s, L = 124 * s, hip = H, neck = add(hip, sp, 238 * s), chest = add(hip, sp, 186 * s), perp = sp + 90 * d, n = add;
    const shN = n(n(chest, sp, 14 * s), perp, -34 * s), shF = n(n(chest, sp, 18 * s), perp, 46 * s), hpN = n(hip, perp, -30 * s), hpF = n(hip, perp, 34 * s);
    const arm = (S, a) => { const E = n(S, a[0], 128 * s); return [S, E, n(E, a[1], 122 * s)]; }, leg = (S, a) => { const K = n(S, a[0], U); return [S, K, n(K, a[1], L)]; };
    const aN = arm(shN, P.armN || [100, 80]), aF = arm(shF, P.armF || [80, 60]), lN = leg(hpN, P.legN || [90, 90, 0]), lF = leg(hpF, P.legF || [90, 90, 0]), hd = n(neck, (P.neckA ?? sp), 72 * s);
    if (!o.noF) { limb(g, aF, [64 * s, 54 * s, 40 * s], { pale: true, lw: 8 * s, shade: 0.32, seed: sd }); hand(g, P.handF, aF[2], d, s, 1.1); }
    const foot = (l, a, bare) => (bare ? M.sock : M.shoe)(g, l[2], n(l[2], a ?? 0, 48 * s), { up: P.up ?? d });
    limb(g, lF, [98 * s, 78 * s, 56 * s], { seed: sd + 1 }); foot(lF, P.legF && P.legF[2], P.sockF); limb(g, lN, [108 * s, 84 * s, 60 * s], { seed: sd + 2 }); foot(lN, P.legN && P.legN[2], P.sockN);
    const q = (u, v) => n(n(hip, sp, u * s), perp, v * s);
    mass(g, [q(26, -84), q(-30, -84), q(-46, 0), q(-30, 86), q(20, 98), q(30, 0)], { seed: sd + 3 });
    const B = [q(240, -26), q(222, -66), q(180, -88), q(90, -98), q(10, -86), q(-12, -40), q(-22, 30), q(-4, 98), q(50, 132), q(120, 128), q(190, 90), q(226, 50), q(240, 22)]; shape(g, B, PAPER);
    wash(g, [q(150, -92), q(60, -98), q(6, -84), q(-14, -20), q(-14, 60), q(20, 100), q(30, 20), q(50, -40), q(130, -66)], 0.18, { seed: sd, rough: 6 });
    ln(g, [q(236, -40), q(222, -66), q(180, -88), q(90, -98), q(10, -86)], 9 * s, { p: 'flat', seed: 2 }); ln(g, [q(228, 48), q(190, 90), q(120, 128), q(50, 132), q(0, 104)], 10 * s, { p: 'flat', seed: 3 }); ln(g, [q(4, -88), q(-14, -40), q(-22, 30), q(-2, 100)], 13 * s, { p: 'flat', seed: 4 });
    brush(g, [[...q(224, 34), 20 * s], [...q(150, 72), 22 * s], [...q(60, 84), 22 * s], [...q(-12, 62), 18 * s]], { dry: 0.15, seed: sd + 6 }); brush(g, [[...q(220, -40), 20 * s], [...q(130, -52), 22 * s], [...q(40, -46), 22 * s], [...q(-10, -40), 18 * s]], { dry: 0.15, seed: sd + 7 }); for (const u of [180, 130, 80, 30]) M.dot(g, ...q(u, 26 + 14 * Math.sin(u / 70)), 3.4 * s);
    M.tube(g, [[...n(neck, sp, -26 * s), 78 * s], [...n(neck, P.neckA ?? sp, 14 * s), 74 * s]], { lw: 7 * s, cap: false }); poly(g, [q(246, -40), q(218, -46), q(206, 8), q(232, 8)], PAPER); poly(g, [q(246, 38), q(216, 54), q(204, 10), q(232, 8)], PAPER); ln(g, [q(248, -42), q(216, -48), q(205, 9), q(214, 56), q(246, 40)], 6.5 * s, { p: 'flat' });
    if (o.mid) o.mid(g, { aN, aF, lN, lF, hd, neck, q });
    M.roundQ(g, hd[0], hd[1], 0.8 * s, { rot: (P.head || 0) * D, flip: d < 0, seed: sd, e: P.e });
    if (o.pre) o.pre(g, { aN, aF, lN, lF, hd, neck, q });
    if (o.noN) return { aN, aF, lN, lF, hd, neck, q };
    limb(g, aN, [74 * s, 60 * s, 42 * s], { pale: true, lw: 9 * s, seed: sd + 8 }); { const S = aN[0], C0 = q(150, 20), l = Math.hypot(C0[0] - S[0], C0[1] - S[1]) || 1, k = 52 * s, E = aN[1], m = Math.hypot(E[0] - S[0], E[1] - S[1]) || 1, S2 = [S[0] + (E[0] - S[0]) / m * 10 * s, S[1] + (E[1] - S[1]) / m * 10 * s]; bone(g, S2, [S[0] + (C0[0] - S[0]) / l * k, S[1] + (C0[1] - S[1]) / l * k], 56 * s, 40 * s, 0, PAPER, 0); ln(g, [[S2[0] + (C0[0] - S[0]) / l * k * 0.9, S2[1] + (C0[1] - S[1]) / l * k * 0.9 - 6 * s], [S2[0] + (C0[0] - S[0]) / l * k * 0.8 + 6 * s, S2[1] + (C0[1] - S[1]) / l * k * 0.8 + 26 * s]], 5 * s, { p: 'in' }); } { const E = aN[1], a = P.armN ? P.armN[1] : 80, c = 0; band(g, n(E, a, 26 * s), a, 70 * s, 24 * s, 7 * s); hem(g, n(E, a, 27 * s), a, 62 * s, s * 0.55); for (const [u, v] of [[60, -6], [72, 8], [84, -4], [94, 7]]) { const p = n(n(E, a, u * s), a + 90, v * s); ln(g, [p, n(p, a - 25, 12 * s)], 3 * s, { p: 'in' }); } }
    hand(g, P.handN, aN[2], d, s, 1.12);
    return { aN, aF, lN, lF, hd, neck, q };
  }
  // ---------------------------------------------------------------- the waiter, from the front. P: { at: [x, y] between his feet, s, lean, head, armL, armR: [upper, lower], legL, legR, handL, handR, sway, e }
  // L and R are the picture's left and right
  function waiter(g, P, o = {}) {
    const s = P.s || 1, sd = o.seed || 1, n = add, ft = P.at, sp = -90 + (P.lean || 0), hip = [ft[0] + (P.hx || 0), ft[1] - (P.h || 356) * s], chest = n(hip, sp, 196 * s), neck = n(hip, sp, 254 * s), hd = n(neck, sp + (P.nk || 0), 74 * s), pr = sp + 90, q = (u, v) => n(n(hip, sp, u * s), pr, v * s);
    const leg = (k, a) => { const S = q(0, 26 * k), K = n(S, a[0], 172 * s), A = n(K, a[1], 168 * s); limb(g, [S, K, A], [68 * s, 54 * s, 42 * s], { seed: sd + k }); M.shoe(g, A, n(A, a[2] ?? (k < 0 ? 160 : 20), 44 * s), { up: k }); };
    leg(-1, P.legL || [96, 90]); leg(1, P.legR || [84, 90]);
    const arm = (k, a, h) => { const S = q(204, 62 * k), E = n(S, a[0], 146 * s), W = n(E, a[1], 138 * s); limb(g, [S, E, W], [58 * s, 48 * s, 34 * s], { pale: true, lw: 8 * s, seed: sd + 5 + k, shade: k > 0 ? 0.24 : 0.16 }); band(g, n(W, a[1], 0), a[1], 42 * s, 13 * s, 5 * s); hand(g, h, n(W, a[1], 6 * s), 1, s, 1); return W; };
    const o2 = {}; if (!P.overL) o2.wL = arm(-1, P.armL || [100, 84], P.handL); if (!P.overR) o2.wR = arm(1, P.armR || [80, 96], P.handR);
    mass(g, [q(240, -34), q(216, -70), q(120, -66), q(-10, -60), q(-10, 60), q(120, 66), q(216, 70), q(240, 34)], { seed: sd });
    const sw = P.sway || 0, A = [q(178, -42), q(178, 42), q(6, 58), [q(-196, 78)[0] + sw * s, q(-196, 78)[1]], [q(-190, -72)[0] + sw * s, q(-190, -72)[1]], q(6, -58)]; poly(g, A, PAPER); poly(g, [q(236, -32), q(236, 32), q(182, 14), q(182, -14)], PAPER); for (const k of [-1, 1]) poly(g, [q(178, 42 * k), q(178, 30 * k), q(226, 38 * k), q(222, 50 * k)], PAPER);
    wash(g, [q(176, 18), A[1], A[2], A[3], [q(-194, 34)[0] + sw * s, q(-194, 34)[1]], q(0, 22)], 0.2, { seed: sd, dir: 1.5, rough: 5 }); ln(g, [A[0], A[1]], 6 * s, { p: 'flat' }); ln(g, [A[5], [lerp(A[5][0], A[4][0], 0.5) - 4 * s, lerp(A[5][1], A[4][1], 0.5)], A[4]], 8 * s, { p: 'flat', seed: 2 }); ln(g, [A[2], [lerp(A[2][0], A[3][0], 0.5) + 4 * s, lerp(A[2][1], A[3][1], 0.5)], A[3]], 9 * s, { p: 'flat', seed: 3 }); ln(g, [A[4], mid(A[4], A[3]), A[3]], 9 * s, { p: 'flat', seed: 4 });
    brush(g, [[...q(8, -62), 13 * s], [...q(3, 0), 15 * s], [...q(8, 62), 13 * s]], { dry: 0.15, seed: 5 }); for (const u of [-30, 4, 36]) ln(g, [q(-8, u), [q(-80, u * 1.2)[0] + sw * 0.4 * s, q(-80, u)[1]], [q(-150, u * 1.35)[0] + sw * 0.8 * s, q(-150, u)[1]]], 4 * s, { p: 'in', seed: u + 40 });
    M.waiterF(g, hd[0], hd[1], 0.74 * s, { rot: ((P.lean || 0) + (P.head || 0)) * D, seed: sd, e: P.e }); mass(g, [q(246, 0), q(258, -26), q(232, -30), q(240, 0), q(232, 30), q(258, 26)].flatMap((p) => [p, p]), { seed: sd, rough: 1 });
    if (P.overL) o2.wL = arm(-1, P.armL || [100, 84], P.handL); if (P.overR) o2.wR = arm(1, P.armR || [80, 96], P.handR);
    return { ...o2, hd, q, neck };
  }
  window.BODY = { bone, limb, open, sticks, tall, round, waiter, add };
})();
