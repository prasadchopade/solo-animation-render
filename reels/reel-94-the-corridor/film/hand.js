// hand.js — his hands. One pair of paper hands for the whole film: on the wall they're claws, in the light they're a big
// tired man's fingers with a plaster on every tip, each one badly wrapped so its two ends stick together past the
// fingertip in a point. The outline never changes; only the light does.
//   HAND.pieces(pose) → [{ path, fill, z, deco }]  back to front, in hand units (the palm is about 200 wide)
//   HAND.outline(pose) → [Path2D] the same pieces, for the shadow
(() => {
  const C = window.C, { lerp, mulberry32 } = C, D = Math.PI / 180;
  const PLASTER = ['#e4483f', '#f0a92c', '#3f9bd1', '#4fae62', '#b565c4'];            // thumb to little finger
  const SKIN = '#b9794e', SKIN2 = '#a96a42';

  // a finger: three bones from the knuckle, a tapering paper tube round them. a: degrees, 0 = up, + = clockwise
  function bones(f) {
    let x = f.x, y = f.y, a = f.a; const P = [[x, y]], A = [];
    for (let i = 0; i < f.l.length; i++) { a += i ? f.b[i - 1] : 0; A.push(a); x += Math.sin(a * D) * f.l[i]; y -= Math.cos(a * D) * f.l[i]; P.push([x, y]); }
    return { P, A };
  }
  function tube(P, w, r, jit = 0.8) {                   // P: joints; w: half widths at each joint; a round tip
    const L = [], R = [], n = P.length;
    for (let i = 0; i < n; i++) {
      const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
      const knob = i > 0 && i < n - 1 ? 1.07 : 1;        // the joints are a touch wider: he has big knuckles
      L.push([P[i][0] + nx * w[i] * knob, P[i][1] + ny * w[i] * knob]); R.push([P[i][0] - nx * w[i] * knob, P[i][1] - ny * w[i] * knob]);
    }
    const s = new Path2D(), J = () => (r() - 0.5) * 2 * jit;
    const mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    s.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < n; i++) { const m = mid(L[i - 1], L[i], 0.5); s.lineTo(m[0] + J(), m[1] + J()); s.lineTo(L[i][0] + J(), L[i][1] + J()); }
    const T = P[n - 1], Q = P[n - 2], a0 = Math.atan2(T[1] - Q[1], T[0] - Q[0]), wr = w[n - 1];
    for (let k = 1; k < 8; k++) { const a = a0 + Math.PI / 2 - Math.PI * k / 8; s.lineTo(T[0] + Math.cos(a) * wr + J() * 0.6, T[1] + Math.sin(a) * wr + J() * 0.6); }
    for (let i = n - 1; i >= 0; i--) { s.lineTo(R[i][0] + J(), R[i][1] + J()); if (i) { const m = mid(R[i - 1], R[i], 0.5); s.lineTo(m[0] + J(), m[1] + J()); } }
    s.closePath(); return s;
  }
  // the plaster: a strip wrapped over the fingertip lengthways. You see its rounded end and its pad on the front of the finger,
  // and past the tip the two sticky ends have met and stand up in a point
  // neat: day one, stuck on properly, lying along the finger with both ends round
  function wrap(P, w, k, r, neat, talon) {
    const n = P.length, T = P[n - 1], Q = P[n - 2], a = Math.atan2(T[1] - Q[1], T[0] - Q[0]), ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const wr = w[n - 1] + (neat ? 9 : 7), back = (neat ? 100 : 84) + r() * 6, tip = neat ? 12 : 37 + r() * 9, h = k === 0 ? -1 : 1, at = (u, v) => [T[0] + ux * u + nx * v * h, T[1] + uy * u + ny * v * h];      // h: which way the point hooks
    const strip = new Path2D(), L = (p) => strip.lineTo(p[0], p[1]), Cv = (a1, b1, c1) => strip.bezierCurveTo(a1[0], a1[1], b1[0], b1[1], c1[0], c1[1]);
    const s0 = at(-back + 14, -wr); strip.moveTo(s0[0], s0[1]); Cv(at(-back - 5, -wr), at(-back - 5, wr), at(-back + 14, wr)); L(at(-6, wr + 1));
    if (talon) { const t = [70, 104, 116, 106, 88][k]; Cv(at(26, wr * 0.96), at(t * 0.62, wr * 0.30), at(t, -wr * 0.95)); Cv(at(t * 0.60, -wr * 0.62), at(24, -wr * 1.06), at(-6, -wr - 1)); } else if (neat) Cv(at(tip + 2, wr), at(tip + 2, -wr), at(-6, -wr - 1)); else { Cv(at(14, wr), at(30, wr * 0.52), at(tip, -wr * 0.30)); L(at(tip - 5, -wr * 0.66)); Cv(at(tip - 20, -wr * 0.92), at(16, -wr * 1.02), at(-6, -wr - 1)); } strip.closePath();
    const p0 = neat ? 0.68 : 0.66, p1 = neat ? 0.26 : 0.20, pad = new Path2D(), q = [at(-back * p0, -wr * 0.76), at(-back * p0, wr * 0.76), at(-back * p1, wr * 0.76), at(-back * p1, -wr * 0.76)]; q.forEach((p, i) => (i ? pad.lineTo(p[0], p[1]) : pad.moveTo(p[0], p[1]))); pad.closePath();
    const dots = []; for (const v of [-0.5, 0, 0.5]) { for (const u of [-back * 0.93, -back * 0.80]) dots.push(at(u, v * wr)); for (const u of neat ? [-back * 0.15, -back * 0.04] : [-back * 0.08, 5]) dots.push(at(u, v * wr * 0.95)); }
    return { strip, pad, fold: neat ? null : [at(12, wr * 0.30), at(tip - 9, -wr * 0.44)], dots, spot: [at(-back * (p0 + p1) / 2, 0), a, wr] };
  }

  // poses, in hand units: a right hand seen from the back, wrist at the bottom (0, 150). Thumb first.
  const F = (x, y, a, l, b, w) => ({ x, y, a, l, b, w });
  const POSE = {
    // reaching: every finger spread and hooked
    claw: [F(-84, 62, -66, [58, 52, 34], [22, 26], [27, 24, 21, 17]), F(-66, -34, -24, [76, 54, 38], [14, 22], [25, 23, 20, 16]), F(-20, -54, -6, [84, 60, 42], [4, 12], [26, 24, 21, 17]),
      F(28, -48, 12, [78, 56, 40], [-6, -14], [25, 23, 20, 16]), F(72, -18, 34, [60, 44, 34], [-14, -24], [22, 20, 18, 14])],
    // the needle: thumb and first finger meet, the others stand off
    needle: [F(-78, 58, -40, [60, 52, 36], [26, 30], [27, 24, 21, 17]), F(-62, -34, -34, [74, 54, 38], [34, 42], [25, 23, 20, 16]), F(-18, -54, -2, [84, 60, 42], [8, 14], [26, 24, 21, 17]),
      F(30, -48, 16, [78, 56, 40], [-4, -10], [25, 23, 20, 16]), F(74, -16, 38, [60, 44, 34], [-10, -20], [22, 20, 18, 14])],
    // round a jug, seen from outside: the four fingers lie across it, close together, and the thumb's up on the rim
    hold: [F(-78, 40, -34, [54, 44, 30], [16, 14], [27, 24, 21, 17]), F(-62, -34, -16, [74, 54, 36], [6, 12], [25, 23, 20, 16]), F(-19, -52, -5, [84, 60, 40], [4, 10], [26, 24, 21, 17]),
      F(27, -46, 5, [78, 56, 38], [2, 6], [25, 23, 20, 16]), F(69, -16, 15, [60, 44, 32], [0, 2], [22, 20, 18, 14])],
    // me?
    point: [F(-66, 40, -14, [50, 34, 20], [40, 30], [27, 24, 21, 17]), F(-62, -34, -8, [76, 56, 38], [4, 4], [25, 23, 20, 16]), F(-19, -50, 2, [58, 26, 16], [10, 10], [26, 25, 23, 20]),
      F(27, -46, 8, [52, 24, 14], [8, 8], [25, 24, 22, 19]), F(68, -16, 16, [42, 20, 12], [6, 6], [22, 21, 19, 17])],
    // a thumb, pressing something down
    press: [F(-66, 40, -30, [66, 58, 36], [0, -4], [28, 25, 22, 18]), F(-60, -30, -6, [50, 24, 14], [8, 8], [26, 25, 23, 20]), F(-19, -50, 0, [52, 24, 14], [6, 6], [26, 25, 23, 20]),
      F(27, -46, 6, [48, 22, 12], [6, 6], [25, 24, 22, 19]), F(68, -16, 14, [38, 18, 10], [6, 6], [22, 21, 19, 17])],
    // flat on a table, or on a knee
    rest: [F(-82, 60, -58, [56, 48, 34], [20, 14], [27, 24, 21, 17]), F(-62, -34, -12, [74, 54, 38], [4, 4], [25, 23, 20, 16]), F(-19, -54, -3, [84, 60, 42], [1, 2], [26, 24, 21, 17]),
      F(27, -48, 6, [78, 56, 40], [-1, -2], [25, 23, 20, 16]), F(69, -18, 18, [60, 44, 34], [-4, -5], [22, 20, 18, 14])],
  };
  const PALM = PAPER.shape('M -92 78 C -108 30 -104 -20 -84 -44 C -58 -66 30 -72 84 -38 C 102 -14 100 44 84 84 C 74 112 66 132 62 158 L -58 158 C -62 128 -78 104 -92 78 Z', { seed: 71, step: 14 });
  const KIDPALM = PAPER.shape('M -72 70 C -84 26 -82 -14 -66 -34 C -46 -50 26 -54 66 -30 C 80 -10 78 36 66 70 C 56 96 46 118 44 158 L -40 158 C -42 122 -58 98 -72 70 Z', { seed: 72, step: 12, jit: 0.4 });
  const blend = (A, B, k) => A.map((f, i) => { const h = B[i], m = (u, v) => lerp(u, v, k); return { x: m(f.x, h.x), y: m(f.y, h.y), a: m(f.a, h.a), l: f.l, b: f.b.map((q, j) => m(q, h.b[j])), w: f.w }; });
  const pose = (p) => (typeof p === 'string' ? POSE[p] : Array.isArray(p) ? p : blend(POSE[p.from], POSE[p.to], p.k));

  /** pieces, back to front. o: { z (height of the palm), skin, bare (no plasters), order } */
  function pieces(p, o = {}) {
    const kid = o.kid, fs = kid ? pose(p).map((f) => ({ ...f, x: f.x * 0.80, y: f.y * 0.86 + 4, l: f.l.map((q) => q * 0.84), w: f.w.map((q) => q * 0.80) })) : pose(p), z = o.z ?? 60, out = [], skin = o.skin || SKIN;
    const finger = (i) => {
      const f = fs[i], { P } = bones(f), r = mulberry32(200 + i * 17), zf = z + (i ? 4 + i : 10);
      out.push({ path: tube(P, f.w, r), fill: i ? skin : (o.skin2 || SKIN2), z: zf, deco: (g) => { if (kid) return;          // two creases at each knuckle
        g.strokeStyle = 'rgba(70,32,14,0.42)'; g.lineWidth = 3; g.lineCap = 'round';
        for (let k = 1; k < P.length - 1; k++) { const a = Math.atan2(P[k + 1][1] - P[k - 1][1], P[k + 1][0] - P[k - 1][0]), nx = -Math.sin(a), ny = Math.cos(a), w = f.w[k] * 0.5;
          for (const d of [-4, 4]) { const cx = P[k][0] + Math.cos(a) * d, cy = P[k][1] + Math.sin(a) * d; g.beginPath(); g.moveTo(cx - nx * w, cy - ny * w); g.quadraticCurveTo(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx + nx * w, cy + ny * w); g.stroke(); } }
      } });
      if (o.bare) return;
      const W = wrap(P, f.w, i, r, o.neat, o.talon), col = PLASTER[i];
      out.push({ path: W.strip, fill: col, z: zf + 3, deco: (g) => {
        g.fillStyle = 'rgba(255,250,238,0.94)'; g.fill(W.pad); g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 1.6; g.stroke(W.pad);
        const [[sx, sy], sa, sw] = W.spot; g.save(); g.translate(sx, sy); g.rotate(sa + Math.PI / 2); g.strokeStyle = 'rgba(120,90,60,0.28)'; g.lineWidth = 1.3; for (let q = -2; q <= 2; q++) { g.beginPath(); g.moveTo(q * sw * 0.27, -sw * 0.75); g.lineTo(q * sw * 0.27, sw * 0.75); g.moveTo(-sw * 0.68, q * sw * 0.29); g.lineTo(sw * 0.68, q * sw * 0.29); g.stroke(); } g.restore();
        g.strokeStyle = 'rgba(0,0,0,0.30)'; g.lineWidth = 2.4; g.lineCap = 'round'; if (W.fold) { g.beginPath(); g.moveTo(...W.fold[0]); g.lineTo(...W.fold[1]); g.stroke(); }
        g.fillStyle = 'rgba(0,0,0,0.34)'; for (const d of W.dots) { g.beginPath(); g.arc(d[0], d[1], 2.7, 0, 7); g.fill(); }
      } });
    };
    finger(4); finger(3); finger(2); finger(1);
    out.push({ path: kid ? KIDPALM : PALM, fill: skin, z: z + 9, deco: (g) => { if (kid) { g.strokeStyle = 'rgba(120,60,34,0.35)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-58, 20); g.quadraticCurveTo(-10, -14, 62, 2); g.stroke(); g.beginPath(); g.moveTo(-60, 40); g.quadraticCurveTo(-6, 30, 26, 96); g.stroke(); return; }                              // tendons, a little hair
      g.strokeStyle = 'rgba(70,32,14,0.20)'; g.lineWidth = 6; g.lineCap = 'round';
      for (const [x, y] of [[-52, -30], [-16, -44], [24, -40], [62, -18]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x * 0.6, 30, x * 0.32, 100); g.stroke(); }
      const r = mulberry32(5); g.strokeStyle = 'rgba(40,20,10,0.35)'; g.lineWidth = 1.8; for (let k = 0; k < 26; k++) { const x = -40 + r() * 90, y = 40 + r() * 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5 + r() * 6, y + 12 + r() * 8); g.stroke(); }
    } });
    finger(0);
    // one across the back of his hand, one round a knuckle. (They're flat: the shadow never shows them)
    if (o.extra) for (const [x, y, a, L, c] of [[14, 34, 0.42, 104, 1], [-22, -96, 1.5, 62, 4], [66, 96, -0.5, 78, 2]]) { const ca = Math.cos(a), sa = Math.sin(a), at = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca], w = 17, p = new Path2D(), pad = new Path2D(), M = (q, u, v, f) => q[f](...at(u, v)); M(p, -L / 2 + 13, -w, 'moveTo'); M(p, L / 2 - 13, -w, 'lineTo'); p.quadraticCurveTo(...at(L / 2 + 6, -w), ...at(L / 2 + 4, 0)); p.quadraticCurveTo(...at(L / 2 + 6, w), ...at(L / 2 - 13, w)); M(p, -L / 2 + 13, w, 'lineTo'); p.quadraticCurveTo(...at(-L / 2 - 6, w), ...at(-L / 2 - 4, 0)); p.quadraticCurveTo(...at(-L / 2 - 6, -w), ...at(-L / 2 + 13, -w)); p.closePath(); [[-15, -12], [15, -12], [15, 12], [-15, 12]].forEach(([u, v], i) => M(pad, u, v, i ? 'lineTo' : 'moveTo')); pad.closePath();
      out.push({ path: p, fill: PLASTER[c], z: z + 13, deco: (g) => { g.fillStyle = 'rgba(255,250,238,0.94)'; g.fill(pad); g.fillStyle = 'rgba(0,0,0,0.34)'; for (const m of [-1, 1]) for (const u of [0.62, 0.84]) for (const v of [-8, 0, 8]) { const d = at(m * L / 2 * u, v); g.beginPath(); g.arc(d[0], d[1], 2.5, 0, 7); g.fill(); } } }); }
    return out;
  }
  const outline = (p, o) => pieces(p, { talon: true, ...(o || {}) }).map((q) => q.path);           // the shadow of it
  // where the thumb and first finger meet (the needle's hold), in hand units
  function pinch(p) { const fs = pose(p), a = bones(fs[0]).P, b = bones(fs[1]).P, s = a[a.length - 1], t = b[b.length - 1]; return [(s[0] + t[0]) / 2, (s[1] + t[1]) / 2]; }

  window.HAND = { pieces, outline, pinch, POSE, PLASTER, SKIN };
})();
