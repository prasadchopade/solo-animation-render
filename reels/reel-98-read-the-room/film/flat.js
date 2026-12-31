// flat.js — her flat, in metres, seen by the film's camera: the living room, the hall, the balcony door, the lamp.
// x right, y up, z away from the sofa. Three tones of lamplight and no gradients: amber where it falls, burnt near it, black where it doesn't.
(() => {
  const C = window.C, I = window.INK, P = I.PAL, { poly3, trace3, brush, lerp, clamp } = I;
  const Z = 3.7, HALL = [-0.74, 0.48], TOP = 2.04, CEIL = 2.55, A = [-0.9, Z], B = [-1.72, 2.3], LAMP = [1.3, 1.8, 3.3], DOOR = 8.4, CRACK = [0.3, 0.345];

  // the front door at the end of the hall, shut but for a crack: a thread of light down its open side, and a hair of it along the top and
  // under the bottom, so that it's a door and nothing else. feet: somebody's standing in it. k: how bright
  function doorLight(g, V, o = {}) {
    const k = o.k ?? 1, z = DOOR, x0 = -0.5, x1 = CRACK[1], w = o.w ?? 0.045, top = 2.02, hot = I.mix('#020308', P.hot, k), warm = I.mix('#020308', P.amber, 0.85 * k), q = (a, b, c, d, col) => poly3(g, V, [[a, c, z], [b, c, z], [b, d, z], [a, d, z]], col);
    for (const [z0, z1, m] of [[DOOR, 7.7, 0.26], [7.7, 6.8, 0.16], [6.8, 5.6, 0.09], [5.6, 4.4, 0.045]]) { const c = I.mix('#020308', '#8f4218', m * k), f = I.mix('#020308', '#b06a26', m * k); for (const X of HALL) poly3(g, V, [[X, 0, z0], [X, 0, z1], [X, 2.36, z1], [X, 2.36, z0]], c); poly3(g, V, [[HALL[0], 0, z0], [HALL[1], 0, z0], [HALL[1], 0, z1], [HALL[0], 0, z1]], f); }
    q(HALL[0], HALL[1], 0, 2.36, I.mix('#020308', '#3d1a0e', 0.42 * k)); q(x0, x1 - w, 0.03, top, I.mix('#020308', '#2b1c13', k)); q(x1 - w - 0.115, x1 - w - 0.045, 0.92, 1.14, I.mix('#020308', '#a86f2a', 0.8 * k)); q(x1 - w - 0.17, x1 - w - 0.06, 1.05, 1.085, I.mix('#020308', '#d99a3e', 0.8 * k)); if (o.key !== undefined) { const p = V.P(x1 - w - 0.08, 0.97, z), r = V.f / (z - V.c.z) * 0.012; I.oval(g, p[0], p[1], r, r * 1.5, o.key > 0 ? '#120a06' : '#fff0cc'); }                              // its face, just there; its handle
    q(x0, x1, top, top + 0.022, warm); q(x1 - w, x1, 0, top + 0.022, hot);
    const gaps = o.feet ? [[x0, -0.27], [-0.13, -0.03], [0.11, x1]] : [[x0, x1]]; for (const [a, b] of gaps) { q(a, b, 0, 0.032, hot); poly3(g, V, [[a, 0, z], [b, 0, z], [b + 0.02, 0, z - 0.75], [a - 0.02, 0, z - 0.75]], I.mix('#020308', P.burnt, 0.75 * k)); }
  }
  // the hall with the front door open: walls, floor and ceiling in hard steps of light, whoever's outside, the door, whoever's inside
  function hallOpen(g, V, o) {
    const W = (x0, x1, y0, y1, z = Z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
    const op = o.op, lit = o.lit ?? 1, hinge = -0.52, x1 = CRACK[1], LEAF = x1 - 0.045 - hinge, th = op * 1.25, x0 = hinge + LEAF * Math.cos(th), hot = I.mix('#020308', P.hot, lit), warm = I.mix('#020308', P.amber, 0.8 * lit);
      const st = [[DOOR, 7.5, 0.62], [7.5, 6.5, 0.4], [6.5, 5.3, 0.22], [5.3, 4.2, 0.1]];
      for (const [z0, z1, m] of st) { const w = I.mix('#020308', '#8f4218', m * op * lit), f = I.mix('#020308', '#c97a2c', m * op * lit), y = 2.36; poly3(g, V, [[HALL[0], 0, z0], [HALL[0], 0, z1], [HALL[0], y, z1], [HALL[0], y, z0]], w); poly3(g, V, [[HALL[1], 0, z0], [HALL[1], 0, z1], [HALL[1], y, z1], [HALL[1], y, z0]], w); poly3(g, V, [[HALL[0], 0, z0], [HALL[1], 0, z0], [HALL[1], 0, z1], [HALL[0], 0, z1]], f); }
      poly3(g, V, [[HALL[0], 0, DOOR], [HALL[1], 0, DOOR], [HALL[1], 2.36, DOOR], [HALL[0], 2.36, DOOR]], I.mix('#020308', '#3d1a0e', 0.8 * op * lit));
      poly3(g, V, [[x0, 0, DOOR], [x1, 0, DOOR], [x1 + 0.12, 0, 5.2], [x0 - 0.42 * op, 0, 5.2]], I.mix('#020308', P.amber, 0.55 * lit));
      poly3(g, V, W(x0, x1, 0, 2.02, DOOR), hot); if (o.outside) o.outside(g);                         // whoever's out there is behind the door
      { const hx = hinge + LEAF * Math.cos(th), hz = DOOR - LEAF * Math.sin(th); poly3(g, V, [[hinge, 0, DOOR], [hx, 0, hz], [hx, 2.02, hz], [hinge, 2.02, DOOR]], I.mix('#020308', '#16294a', 0.75 * lit)); { const m = (k, y) => [lerp(hinge, hx, k), y, lerp(DOOR, hz, k)]; poly3(g, V, [m(0.8, 0.9), m(0.95, 0.9), m(0.95, 1.16), m(0.8, 1.16)], '#c99a55'); poly3(g, V, [m(0.6, 1.07), m(0.88, 1.07), m(0.88, 1.12), m(0.6, 1.12)], P.hot); } poly3(g, V, [[hx - 0.012, 0, hz], [hx + 0.03, 0, hz + 0.02], [hx + 0.03, 2.02, hz + 0.02], [hx - 0.012, 2.02, hz]], warm); }
    if (o.inHall) o.inHall(g);
  }
  const bay = (u, y) => [lerp(A[0], B[0], u), y, lerp(A[1], B[1], u)];       // the slanting wall with the balcony door
  function rainOn(g, V, t, quad, n, seed, col, w) {                          // streaks falling behind the glass, clipped to it
    g.save(); g.beginPath(); if (!trace3(g, V, quad)) { g.restore(); return; } g.clip();
    const r = C.mulberry32(seed), xs = quad.map((q) => V.P(...q)), x0 = Math.min(...xs.map((q) => q[0])), x1 = Math.max(...xs.map((q) => q[0])), y0 = Math.min(...xs.map((q) => q[1])), y1 = Math.max(...xs.map((q) => q[1])), H = y1 - y0 + 160;
    for (let i = 0; i < n; i++) {
      const x = lerp(x0 - 20, x1 + 40, r()), len = 34 + 60 * r(), sp = 900 + 500 * r(), y = y0 - 100 + ((r() * H + t * sp) % H);
      brush(g, [[x, y], [x - len * 0.06, y + len * 0.5], [x - len * 0.13, y + len]], w * (0.6 + 0.7 * r()), col, { a: 0, b: 0.5, m: 3 });
    }
    g.restore();
  }
  function living(g, V, o = {}) {
    const t = o.t || 0, lit = o.lit ?? 1, W = (x0, x1, y0, y1, z = Z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
    g.fillStyle = P.ink; g.fillRect(0, 0, C.W, C.H);
    const L = V.P(...LAMP), k = V.f / LAMP[2];
    if (lit) {
      // the back wall right of the hall: a big burnt disc round the lamp, and the two hard shapes the shade cuts in it
      g.save(); g.beginPath(); trace3(g, V, W(A[0], 4, 0, o.ceil || 5)); g.clip();
      const c = V.P(LAMP[0], LAMP[1], Z), kw = V.f / Z;
      const pr = (o.pool ?? 1.18) * kw; I.oval(g, c[0], c[1], pr, pr, P.burnt);
      const hyp = (tan, s) => { const q = []; for (let i = -40; i <= 40; i++) { const dx = i * 0.05, r = Math.hypot(dx, Z - LAMP[2]); q.push(V.P(LAMP[0] + dx, LAMP[1] + s * r / tan, Z)); } return q; };
      const up = hyp(0.62, 1), dn = hyp(1.5, -1);
      if (o.up !== false) { g.save(); g.beginPath(); g.arc(c[0], c[1], pr, 0, I.TAU); g.clip(); I.flat(g, [...up, [c[0] + 4000, -400], [c[0] - 4000, -400]], P.amber); g.restore(); }
      g.beginPath(); trace3(g, V, W(HALL[1] + 0.03, 4, 0, 5)); g.clip(); I.flat(g, [...dn, [c[0] + 4000, 3000], [c[0] - 4000, 3000]], P.amber);
      g.restore();
      // the lamp reaches a little way into the hall, on its left wall
      g.save(); g.beginPath(); trace3(g, V, [[HALL[0], 0, Z], [HALL[0], 0, Z + 0.62], [HALL[0], TOP, Z + 0.24], [HALL[0], TOP, Z]]); g.fillStyle = '#5a2712'; g.fill(); g.restore();
    }
    poly3(g, V, W(HALL[0], HALL[1], 0, TOP), P.ink); if (lit) poly3(g, V, [[HALL[0], 0, Z], [HALL[0], 0, Z + 0.62], [HALL[0], TOP, Z + 0.24], [HALL[0], TOP, Z]], '#5a2712');
    // the hall: a black mouth, its frame, and at the far end a thread of light under the front door, with two feet standing in it
    if (lit) { poly3(g, V, W(HALL[1], HALL[1] + 0.05, 0, TOP + 0.05, Z - 0.01), P.hot); poly3(g, V, W(HALL[0] - 0.05, HALL[0], 0, TOP + 0.05, Z - 0.01), '#6b3517'); poly3(g, V, W(HALL[0] - 0.05, HALL[1] + 0.05, TOP, TOP + 0.05, Z - 0.01), '#a85a22'); }
    if (o.open > 0.02) { g.save(); g.beginPath(); trace3(g, V, W(HALL[0], HALL[1], 0, TOP)); g.clip(); hallOpen(g, V, { op: o.open, outside: o.outside, inHall: o.inHall }); g.restore(); }
    else if (o.crack) { g.save(); g.beginPath(); trace3(g, V, W(HALL[0], HALL[1], 0, TOP)); g.clip(); doorLight(g, V, { k: o.crack, feet: o.feet }); if (o.inHall) o.inHall(g); g.restore(); }
    // the tall window: the night, the rain, the frame, the curtain
    const D0 = 0.09, D1 = 0.9, gap = 0.3, y1 = 2.18, bq = (u0, u1, ya, yb) => [bay(u0, ya), bay(u1, ya), bay(u1, yb), bay(u0, yb)];
    poly3(g, V, bq(D0, D1, 0.02, y1), P.blue);
    poly3(g, V, bq(D0, D1, 0.02, 0.95), '#1b3658');                         // roofs across the street
    for (const [u, y, w, h] of [[0.2, 0.66, 0.018, 0.06], [0.245, 0.66, 0.018, 0.06], [0.35, 0.78, 0.018, 0.06], [0.31, 0.5, 0.02, 0.06]]) poly3(g, V, bq(u, u + w, y, y + h), P.amber);
    rainOn(g, V, t, bq(D0, D1, 0.02, y1), 30, 11, P.blue3, 3.2);
    const fr = '#0b1220';
    for (const [u0, u1] of [[D0 - 0.03, D0], [D0 + gap, D0 + gap + 0.055], [D1, D1 + 0.04]]) poly3(g, V, bq(u0, u1, 0, y1 + 0.05), fr);
    poly3(g, V, bq(D0 - 0.03, D1 + 0.04, y1, y1 + 0.06), fr);
    if (o.curtain !== false) {                                               // the curtain, hanging, barely moving
      const s = (k2) => Math.sin(t * 1.9 + k2), cu = [], N = 12, base = bay(D0 + 0.05, 0);
      for (let i = 0; i <= N; i++) { const v = i / N, y = lerp(y1 - 0.02, 0.25, v), sw = v * v * (0.05 + 0.014 * s(-v * 2.6)); cu.push(V.P(base[0] + 0.05 + sw, y, base[2] - 0.05 - sw * 0.8)); }
      const cl = []; for (let i = N; i >= 0; i--) { const v = i / N, y = lerp(y1 - 0.02, 0.25, v), sw = v * v * (0.02 + 0.014 * s(-v * 2.2 - 0.7)); cl.push(V.P(base[0] - 0.1 + sw, y, base[2] - 0.14 - sw * 0.6)); }
      I.shape(g, [...cu.map((p, i) => (i === 0 || i === N ? [p[0], p[1], 1] : p)), ...cl.map((p, i) => (i === 0 || i === N ? [p[0], p[1], 1] : p))], P.blue2);
      const f = (q) => cu.map((p, i) => [lerp(cl[N - i][0], p[0], q), lerp(cl[N - i][1], p[1], q)]);
      brush(g, f(0.3), 7, '#3a679a', { a: 0.6, b: 1 }); brush(g, f(0.72), 6, '#3a679a', { a: 0.6, b: 1 }); brush(g, f(0.94), 5, P.blue3, { a: 0.6, b: 1 });
    }
    if (lit && o.lamp !== false) {                                           // the lamp itself
      const pole = V.P(LAMP[0], 0, LAMP[2]); I.flat(g, [[L[0] - 5, L[1]], [L[0] + 5, L[1]], [pole[0] + 5, pole[1]], [pole[0] - 5, pole[1]]], P.ink);
      const a = 0.155 * k, b = 0.27 * k, h = 0.19 * k;
      I.flat(g, [[L[0] - a, L[1] - h], [L[0] + a, L[1] - h], [L[0] + b, L[1] + h], [L[0] - b, L[1] + h]], P.hot);
      I.flat(g, [[L[0] - a, L[1] - h], [L[0] - a * 0.35, L[1] - h], [L[0] - b * 0.45, L[1] + h], [L[0] - b, L[1] + h]], '#e0862a');
      I.oval(g, L[0], L[1] + h, b, b * 0.16, '#fff0cc');
    }
  }
  // the same room with the light off, from anywhere in it. Nothing's lit but the window, and the thread of light at the end of the hall.
  // o: { t, see: 0 black … 1 what eyes get used to, open: 0 a crack … 1 the front door open, crack: its width when shut (m), sofa: false where it's drawn by hand, outside: fn(g) drawn beyond the door, inHall: fn(g) drawn on this side of it }
  // how much of the room she can make out: up to 1 it comes up out of black; over 1 her eyes are used to it, and all of it is a little lighter than he is
  const tone = (see) => (h) => (see <= 1 ? I.mix('#04060b', h, see) : I.mix(h, '#5f8cc0', (see - 1) * 0.36));
  function dark(g, V, o = {}) {
    const t = o.t || 0, see = o.see ?? 1, VOID = '#04060b', c = tone(see), op = o.open || 0, W = (x0, x1, y0, y1, z = Z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
    const K = -2.1, R = 2.5;
    g.fillStyle = VOID; g.fillRect(0, 0, C.W, C.H);
    poly3(g, V, [[B[0], 0, K], [R, 0, K], [R, 0, Z], [A[0], 0, Z], [B[0], 0, B[1]]], c('#0b1524'));
    poly3(g, V, [[B[0], CEIL, K], [R, CEIL, K], [R, CEIL, Z], [A[0], CEIL, Z], [B[0], CEIL, B[1]]], c('#060a12'));
    poly3(g, V, [[B[0], 0, K], [R, 0, K], [R, CEIL, K], [B[0], CEIL, K]], c('#0f1b30')); poly3(g, V, [[B[0], 0, B[1]], [B[0], 0, K], [B[0], CEIL, K], [B[0], CEIL, B[1]]], c('#0f1b30')); poly3(g, V, [[R, 0, Z], [R, 0, K], [R, CEIL, K], [R, CEIL, Z]], c('#111f37'));
    poly3(g, V, [bay(0, 0), bay(1, 0), bay(1, CEIL), bay(0, CEIL)], c('#111f37')); poly3(g, V, W(A[0], R, 0, CEIL), c('#152642'));
    // floorboards, running towards the hall
    for (const x of [-1.4, -1.0, -0.6, -0.2, 0.2, 0.6, 1.0, 1.4, 1.8]) poly3(g, V, [[x, 0, K], [x + 0.012, 0, K], [x + 0.012, 0, Z], [x, 0, Z]], c('#060b15'));
    // the hall: its mouth, its frame, its far end
    poly3(g, V, W(HALL[0] - 0.05, HALL[1] + 0.05, 0, TOP + 0.05, Z - 0.005), c('#24406b')); poly3(g, V, W(HALL[0], HALL[1], 0, TOP), '#020308');
    g.save(); if (V.c.z < Z - 0.06) { g.beginPath(); trace3(g, V, W(HALL[0], HALL[1], 0, TOP)); g.clip(); } else { g.fillStyle = '#020308'; g.fillRect(0, 0, C.W, C.H); }      // from inside the hall there's nothing to look through
    const cw = o.crack ?? (CRACK[1] - CRACK[0]), lit = o.light ?? 1;
    if (lit > 0) {
      if (op <= 0.02) { doorLight(g, V, { k: lit, w: cw, key: o.key }); if (o.inHall) o.inHall(g); g.restore(); }
      else {
        hallOpen(g, V, { ...o, op, lit }); g.restore(); }
    } else { if (o.inHall) o.inHall(g); g.restore(); }
    if (V.c.z >= Z - 0.06) return;
    // the window: all the light there is, and two people still up across the street
    const D0 = 0.09, D1 = 0.9, gap = 0.3, y1 = 2.18, bq = (u0, u1, ya, yb) => [bay(u0, ya), bay(u1, ya), bay(u1, yb), bay(u0, yb)];
    poly3(g, V, [[A[0] + 0.02, 0, 3.4], [B[0] + 0.1, 0, 2.3], [B[0] + 0.9, 0, 1.2], [A[0] + 0.62, 0, 2.6]], c('#0c172a'));                                                               // its pale patch on the floor
    poly3(g, V, bq(D0, D1, 0.02, y1), c('#27507f')); poly3(g, V, bq(D0, D1, 0.02, 0.95), c('#152b47'));
    for (const [u, y, w, h] of [[0.2, 0.66, 0.018, 0.06], [0.245, 0.66, 0.018, 0.06], [0.35, 0.78, 0.018, 0.06], [0.31, 0.5, 0.02, 0.06]]) poly3(g, V, bq(u, u + w, y, y + h), c('#8a5a22'));
    if (see > 0.05) rainOn(g, V, t, bq(D0, D1, 0.02, y1), 26, 11, c('#4a76a8'), 2.6);
    for (const [u0, u1] of [[D0 - 0.03, D0], [D0 + gap, D0 + gap + 0.055], [D1, D1 + 0.04]]) poly3(g, V, bq(u0, u1, 0, y1 + 0.05), c('#060b15')); poly3(g, V, bq(D0 - 0.03, D1 + 0.04, y1, y1 + 0.06), c('#060b15'));
    poly3(g, V, [bay(0.07, 0.24), bay(0.27, 0.24), bay(0.245, y1), bay(0.07, y1)], c('#2b4d78')); for (const u of [0.12, 0.185, 0.235]) poly3(g, V, [bay(u, 0.24), bay(u + 0.012, 0.24), bay(u + 0.008, y1), bay(u - 0.004, y1)], c('#1d3556'));
    // the lamp, off
    const L = V.eye(...LAMP); if (L[2] > 0.3) { const p = V.P(...LAMP), k = V.f / L[2], a = 0.155 * k, b = 0.27 * k, h = 0.19 * k, f = V.P(LAMP[0], 0, LAMP[2]), q = c('#070c17'); I.flat(g, [[p[0] - 4, p[1]], [p[0] + 4, p[1]], [f[0] + 4, f[1]], [f[0] - 4, f[1]]], q); I.flat(g, [[p[0] - a, p[1] - h], [p[0] + a, p[1] - h], [p[0] + b, p[1] + h], [p[0] - b, p[1] + h]], q); }
    // the sofa, from in front of it
    if (o.sofa !== false) {
      const z = 1.95, S = [[-0.68, 0], [-0.69, 0.5], [-0.64, 0.6], [-0.54, 0.62], [-0.49, 0.78], [-0.34, 0.86], [0.1, 0.87], [0.46, 0.84], [0.82, 0.87], [1.5, 0.85], [1.66, 0.76], [1.72, 0.6], [1.86, 0.6], [1.93, 0.5], [1.92, 0]], q = S.map(([x, y], i) => { const p = V.P(x, y, z); return i === 0 || i === S.length - 1 ? [p[0], p[1], 1] : [p[0], p[1]]; });
      if (o.behindSofa) o.behindSofa(g);
      if (V.eye(-0.69, 0.5, z)[2] > 0.3 && V.eye(1.93, 0.5, z)[2] > 0.3) { I.shape(g, q, c('#060a14')); I.brush(g, q.slice(1, 7), 5, c('#284a75'), { a: 0, b: 0 }); const b = [[0.16, 0.3, 1], [0.24, 0.5], [0.46, 0.66], [0.72, 0.62], [0.95, 0.5], [1.05, 0.3, 1]].map(([x, y, k]) => { const p = V.P(x, y, z - 0.3); return [p[0], p[1], k]; }); I.shape(g, b, c('#111f37')); }
    }
  }
  // the kitchen counter with her cup on it, the red lamp over it, and the cat, where they were when she put the light out
  function kitchen(g, V, o = {}) {
    const see = o.see ?? 1, c = tone(see), X0 = -0.98, X1 = -1.62, z0 = -2.05, z1 = -0.12, T = 0.92;
    if (V.eye(X0, T, -1)[2] < 0.25) return;
    poly3(g, V, [[X1, 0, z1], [X0, 0, z1], [X0, T, z1], [X1, T, z1]], c('#0a1322')); poly3(g, V, [[X0, 0, z0], [X0, 0, z1], [X0, T, z1], [X0, T, z0]], c('#0c1729'));
    poly3(g, V, [[X0 + 0.04, T, z0], [X0 + 0.04, T, z1 + 0.04], [X1, T, z1 + 0.04], [X1, T, z0]], c('#294a77')); poly3(g, V, [[X0 + 0.04, T - 0.045, z0], [X0 + 0.04, T - 0.045, z1 + 0.04], [X0 + 0.04, T, z1 + 0.04], [X0 + 0.04, T, z0]], c('#5f8fc2'));
    const at = (x, y, z, fn) => { const e = V.eye(x, y, z); if (e[2] < 0.25) return; const p = V.flatOf(e), k = V.f / e[2]; g.save(); g.translate(p[0], p[1]); g.scale(k, k); fn(); g.restore(); };
    at(-1.2, T, -1.55, () => { g.strokeStyle = c('#234876'); g.lineWidth = 0.016; g.beginPath(); g.arc(0.055, -0.05, 0.026, -1.5, 1.5); g.stroke(); I.flat(g, [[-0.045, 0], [0.045, 0], [0.05, -0.1], [-0.05, -0.1]], c('#2f5c94')); I.oval(g, 0, -0.1, 0.05, 0.011, c('#7fa8d6')); });
    at(-1.24, T, -0.5, () => { I.tint(g, (h) => { h.save(); h.scale(0.0033, 0.0033); window.OTHERS.catSit(h, { turn: 1, alert: 1, lid: 0.02, side: 1, tail: 0.5 }); h.restore(); }, '#0a1322', 0.66); g.save(); g.scale(0.0033, 0.0033); if (!o.blink) for (const ex of [4.4, 20.6]) { I.oval(g, ex, -84, 5.2, 5.8, '#f6c445'); I.oval(g, ex + 1.8, -84, 3.2, 5, '#05070d'); } g.restore(); });
    // the kettle
    at(-1.2, T, -1.12, () => { g.strokeStyle = c('#1c2a44'); g.lineWidth = 0.018; g.beginPath(); g.arc(0, -0.2, 0.07, Math.PI, 0); g.stroke(); I.shape(g, [[-0.1, 0, 1], [-0.115, -0.1], [-0.07, -0.19], [0, -0.21], [0.07, -0.19], [0.115, -0.1], [0.1, 0, 1]], c('#3a4c6e')); I.shape(g, [[0.1, -0.1], [0.15, -0.16], [0.18, -0.17, 1], [0.17, -0.14, 1], [0.11, -0.05]], c('#4d638a')); I.brush(g, [[-0.07, -0.17], [-0.1, -0.09], [-0.09, -0.01]], 0.012, c('#8fb0d2'), { a: 0, b: 0 }); });
    // the lamp over it, off, and still red
    at(-1.24, 1.62, -1.05, () => { g.fillStyle = c('#8a5a2a'); g.fillRect(-0.004, -1.4, 0.008, 1.2); I.shape(g, [[-0.2, 0, 1], [-0.155, -0.16], [-0.06, -0.235], [0.06, -0.235], [0.155, -0.16], [0.2, 0, 1]], c('#7d1b17')); I.brush(g, [[0.075, -0.225], [0.155, -0.15], [0.19, -0.01]], 0.022, c('#d13a24'), { a: 0, b: 0 }); I.oval(g, 0, 0, 0.2, 0.03, c('#3a0d10')); });
  }
  // the little table by the kitchen: what his knee finds. j: 0..1 how high everything on it has jumped
  const TABLE = [1.86, 0.92];
  function table(g, V, see = 1, j = 0) {
    const c = tone(see), [X, Q] = TABLE, ring = (y, r) => { const q = []; for (let i = 0; i < 24; i++) q.push([X + Math.cos(i / 24 * I.TAU) * r, y, Q + Math.sin(i / 24 * I.TAU) * r]); return q; };
    poly3(g, V, [[X - 0.035, 0, Q], [X + 0.035, 0, Q], [X + 0.035, 0.72, Q], [X - 0.035, 0.72, Q]], c('#04070e')); poly3(g, V, ring(0.7, 0.46), c('#04070e')); poly3(g, V, ring(0.735, 0.46), c('#23406a'));
    const k = V.f / V.eye(X, 0.74, Q)[2], put = (dx, dz, w, h, tilt, col) => { const p = V.P(X + dx, 0.74, Q + dz); g.save(); g.translate(p[0], p[1] - j * 26 * (0.6 + w * 3)); g.rotate(tilt * j); I.flat(g, [[-w * k, 0], [w * k, 0], [w * k * 0.9, -h * k], [-w * k * 0.9, -h * k]], c(col)); I.oval(g, 0, -h * k, w * k * 0.9, w * k * 0.25, c('#5f8fc2')); g.restore(); };
    put(-0.2, 0.05, 0.04, 0.1, -0.5, '#0a1322'); put(0.02, 0.12, 0.035, 0.24, 0.35, '#0a1322'); put(-0.04, -0.12, 0.1, 0.03, 0.2, '#0f1d33');
  }
  window.FLAT = { living, dark, doorLight, kitchen, table, TABLE, bay, rainOn, HALL, Z, LAMP, TOP, DOOR, CRACK, CEIL };
})();
