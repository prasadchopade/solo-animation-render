// props.js — the kitchen's things, cut from coloured paper. Each draws itself on a PAPER stage S around its own (0, 0).
(() => {
  const C = window.C, { shape } = PAPER, { mulberry32 } = C;
  const P2 = (f) => { const p = new Path2D(); f(p); return p; };
  const rect = (x, y, w, h, r = 0) => P2((p) => (r ? p.roundRect(x, y, w, h, r) : p.rect(x, y, w, h)));
  const oval = (x, y, a, b = a, r = 0) => P2((p) => p.ellipse(x, y, a, b, r, 0, 7));

  /** A leg with a knee in it: two straight bones, and the cloth only turns the corner where they meet. h, k, a: hip, knee, ankle;
   *  w: half its width at each. → { path, line(u): a stripe down it, u half-widths off the middle } */
  function leg(h, k, a, w, soft = 0.30) {
    const D = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, L = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], d1 = D(h, k), d2 = D(k, a), r = soft * Math.min(d1, d2), A = L(k, h, r / d1), B = L(k, a, r / d2), C1 = [];
    for (let i = 0; i < 8; i++) C1.push([...L(h, A, i / 8), i / 8 * (1 - r / d1)]);
    for (let i = 0; i <= 12; i++) { const t = i / 12, p = L(A, k, t), q = L(k, B, t); C1.push([...L(p, q, t), t < 0.5 ? 1 - (1 - 2 * t) * r / d1 : 1 + (2 * t - 1) * r / d2]); }
    for (let i = 1; i <= 8; i++) C1.push([...L(B, a, i / 8), 1 + r / d2 + i / 8 * (1 - r / d2)]);
    const N = C1.map((_, i) => { const p = C1[Math.max(0, i - 1)], q = C1[Math.min(C1.length - 1, i + 1)], d = D(p, q); return [-(q[1] - p[1]) / d, (q[0] - p[0]) / d]; }), W = C1.map(([, , t]) => (t < 1 ? w[0] + (w[1] - w[0]) * t : w[1] + (w[2] - w[1]) * (t - 1)));
    const side = (u) => C1.map(([x, y], i) => [x + N[i][0] * W[i] * u, y + N[i][1] * W[i] * u]);
    return { path: P2((p) => { [...side(1), ...side(-1).reverse()].forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); p.closePath(); }), line: (u) => P2((p) => side(u).forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q)))) };
  }

  // neat handwriting: her pen, not a crayon. One steady line, evenly spaced
  const NEAT = { M: [0.82, [[0.06, 1], [0.12, 0.04], [0.40, 0.72], [0.70, 0.04], [0.77, 1]]], O: [0.80, null], S: [0.60, 's'], "'": [0.20, [[0.12, 0], [0.07, 0.26]]] };
  function neat(g, s, x, y, h, col = '#22305c', w = h * 0.105) {
    g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const ch of s) {
      const [adv, P] = NEAT[ch]; g.beginPath();
      if (ch === 'O') g.ellipse(x + 0.38 * h, y - h * 0.5, h * 0.33, h * 0.48, 0.05, 0, 7);
      else if (P === 's') { g.moveTo(x + 0.47 * h, y - 0.86 * h); g.bezierCurveTo(x + 0.32 * h, y - 1.08 * h, x + 0.02 * h, y - 0.98 * h, x + 0.07 * h, y - 0.72 * h); g.bezierCurveTo(x + 0.12 * h, y - 0.48 * h, x + 0.52 * h, y - 0.54 * h, x + 0.50 * h, y - 0.24 * h); g.bezierCurveTo(x + 0.48 * h, y + 0.06 * h, x + 0.12 * h, y + 0.04 * h, x + 0.03 * h, y - 0.15 * h); }
      else P.forEach(([a, b], i) => (i ? g.lineTo(x + a * h, y - h + b * h) : g.moveTo(x + a * h, y - h + b * h)));
      g.stroke(); x += (adv + 0.12) * h;
    }
    g.restore();
  }
  const neatW = (s, h) => [...s].reduce((a, c) => a + (NEAT[c][0] + 0.12) * h, -0.12 * h);

  /** the old machine. (0,0) = the middle of its foot on the table; about 330 wide, 235 high. o: { z, needle 0..1 (down), wheel (rad), tape } */
  function machine(S, o = {}) {
    const z = o.z ?? 150, BLK = '#202329', GOLD = '#a8843c', nd = (o.needle ?? 0.3) * 16;
    S.piece(shape('M -164 -46 L 164 -46 L 172 0 L -172 0 Z', { seed: 61, jit: 0.5 }), { fill: '#5d3a20', z: z - 6, deco: (g) => { g.strokeStyle = 'rgba(50,24,8,0.4)'; g.lineWidth = 3; for (const y of [-36, -24, -11]) { g.beginPath(); g.moveTo(-170, y); g.bezierCurveTo(-60, y - 5, 40, y + 6, 172, y - 2); g.stroke(); } } });
    S.piece(rect(-156, -60, 312, 18, 5), { fill: '#2b2f37', z: z - 2 });
    // the wheel, behind the pillar's edge
    S.save(); S.tr(150, -138); S.rot(o.wheel ?? 0.4); S.piece(oval(0, 0, 44), { fill: '#33383f', z: z - 3, deco: (g) => { g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.stroke(); g.lineWidth = 9; g.strokeStyle = '#4b525b'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k * 2.094) * 32, Math.sin(k * 2.094) * 32); g.stroke(); } } }); S.piece(oval(0, 0, 11), { fill: GOLD, z: z + 2 }); S.restore();
    // the body: one casting, pillar, arm and head
    S.piece(shape('M 132 -56 C 136 -92 138 -128 128 -170 C 120 -204 88 -212 48 -208 C -4 -202 -46 -196 -80 -204 C -112 -212 -138 -204 -140 -178 C -142 -146 -140 -120 -134 -100 L -84 -100 C -82 -116 -82 -134 -78 -146 C -40 -150 10 -150 36 -144 C 58 -136 60 -104 48 -56 Z', { seed: 62, step: 13, jit: 0.5 }), { fill: BLK, z: z + 4, deco: (g) => {
      g.strokeStyle = GOLD; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-124, -186); g.bezierCurveTo(-60, -192, 0, -190, 60, -196); g.bezierCurveTo(104, -198, 116, -180, 120, -140); g.lineTo(120, -74); g.stroke();
      g.lineWidth = 2.6; for (const [x, y, k] of [[-30, -172, 1], [14, -172, -1], [90, -118, 1]]) { g.beginPath(); g.moveTo(x - 20, y); g.bezierCurveTo(x - 10, y - 14 * k, x + 8, y - 14 * k, x + 8, y); g.bezierCurveTo(x + 8, y + 9 * k, x - 4, y + 8 * k, x - 3, y - 2 * k); g.stroke(); }
      g.fillStyle = GOLD; for (const [x, y] of [[-52, -170], [36, -168], [92, -150], [92, -86]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } } });
    S.piece(oval(-112, -152, 13), { fill: '#d9d3c4', z: z + 9 }); S.piece(oval(-112, -152, 5), { fill: '#6b6f76', z: z + 11 });
    S.piece(rect(-116, -104 + nd, 8, 40), { fill: '#c9ccd0', z: z + 3 }); S.piece(shape(`M -128 ${-72} L -96 ${-72} L -92 -62 L -132 -62 Z`, { seed: 63, jit: 0.2 }), { fill: '#a9adb3', z: z + 6 });
    // a reel of thread on top
    S.piece(rect(38, -244, 30, 38, 3), { fill: '#4f8f3f', z: z + 1, deco: (g) => { g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; for (let y = -240; y < -206; y += 5) { g.beginPath(); g.moveTo(36, y); g.lineTo(70, y + 2); g.stroke(); } } });
    S.piece(rect(33, -250, 40, 8, 3), { fill: '#8f6c42', z: z + 3 }); S.piece(rect(33, -210, 40, 7, 3), { fill: '#8f6c42', z: z + 3 });
    if (o.curl) { S.save(); S.tr(-52, -24); S.rot(-0.018); S.scale(1.36); tape(S, { z: z + 1, curl: o.curl }); S.restore(); }
    else if (o.tape !== false) { const h = 21, w = neatW("MOM'S", h); S.save(); S.tr(-52, -24); S.rot(-0.018); S.scale(1.36); S.piece(shape('M -62 -17 L -58 -13 L -62 -8 L -57 -3 L -62 3 L -58 8 L -62 15 L 60 16 L 63 9 L 59 4 L 63 -2 L 59 -8 L 63 -13 L 60 -17 Z', { seed: 64, step: 40, jit: 0.4 }), { fill: '#e2d8be', z: z + 1, deco: (g) => neat(g, "MOM'S", -w / 2, h / 2, h) }); S.restore(); }
  }
  function tape(S, o = {}) {
    const z = o.z ?? 151, k = o.curl ?? 0, h = 21, w = neatW("MOM'S", h), a = [-62 + 40 * k, -17], b = [-62, -17 + 31 * k], tip = [-62 + 34 * k, -17 + 41 * k];
    S.piece(P2((p) => { p.moveTo(...a); p.lineTo(60, -17); for (const [x, y] of [[63, -13], [59, -8], [63, -2], [59, 4], [63, 9], [60, 16], [-62, 15], [-58, 8], [-62, 3]]) p.lineTo(x, y); if (k < 0.4) { p.lineTo(-57, -3); if (k < 0.2) p.lineTo(-62, -8); } p.lineTo(...b); p.closePath(); }), { fill: '#e2d8be', z, deco: (g) => neat(g, "MOM'S", -w / 2, h / 2, h) });
    if (k > 0.03) S.piece(P2((p) => { p.moveTo(...a); p.quadraticCurveTo((a[0] + tip[0]) / 2 + 5 * k, (a[1] + tip[1]) / 2 - 3 * k, ...tip); p.quadraticCurveTo((b[0] + tip[0]) / 2 + 1, (b[1] + tip[1]) / 2 + 5 * k, ...b); p.closePath(); }), { fill: '#a8946a', z: z + 14 * k + 2, deco: (g) => { const q = g.createLinearGradient(a[0], a[1], tip[0], tip[1]); q.addColorStop(0, 'rgba(255,250,230,0.55)'); q.addColorStop(1, 'rgba(90,70,40,0.35)'); g.fillStyle = q; g.fillRect(-70, -24, 60, 60); } });
  }
  function mug(S, o = {}) {
    const z = o.z ?? 150, col = o.col || '#d8d2c4';
    S.piece(P2((p) => { p.ellipse(41 * (o.flip ? -1 : 1), -44, 24, 27, 0, 0, 7); p.ellipse(41 * (o.flip ? -1 : 1), -44, 13, 16, 0, 0, 7); }), { fill: col, z: z - 3, rule: 'evenodd' });
    S.piece(shape('M -38 -86 L 38 -86 L 35 0 L -35 0 Z', { seed: 65, jit: 0.4 }), { fill: col, z, deco: (g) => { if (o.word) { g.fillStyle = o.ink || '#7a2f22'; g.font = '700 condensed 40px Bahn'; g.textAlign = 'center'; g.fillText(o.word, 0, o.heart ? -40 : -28); } if (o.heart) { g.save(); g.translate(0, o.word ? -19 : -42); g.scale(o.word ? 0.62 : 1.25, o.word ? 0.62 : 1.25); g.fillStyle = o.ink || '#7a2f22'; g.fill(new Path2D('M 0 14 C -18 2 -17 -13 -7 -13 C -3 -13 0 -10 0 -7 C 0 -10 3 -13 7 -13 C 17 -13 18 2 0 14 Z')); g.restore(); } g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(-40, -86, 14, 90); } });
    S.piece(oval(0, -86, 38, 9), { fill: '#f0eadc', z: z + 2 }); S.piece(oval(0, -85, 31, 6), { fill: '#3a2013', z: z + 1 });
  }
  function spool(S, col, o = {}) { const z = o.z ?? 150; S.piece(rect(-15, -44, 30, 40, 2), { fill: col, z, deco: (g) => { g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 2; for (let y = -42; y < 0; y += 5) { g.beginPath(); g.moveTo(-18, y); g.lineTo(18, y + 2); g.stroke(); } } }); for (const y of [-50, -7]) S.piece(rect(-21, y, 42, 8, 3), { fill: '#8f6c42', z: z + 3 }); }
  function phone(S, o = {}) {           // leaning on the sugar bowl, a lesson paused on it
    const z = o.z ?? 155; if (o.bowl !== false) {
    S.piece(shape('M -46 0 C -62 -34 -52 -70 0 -72 C 52 -70 62 -34 46 0 Z', { seed: 66, step: 12, jit: 0.4 }), { fill: '#8f7f60', z: z - 14 }); S.piece(oval(0, -72, 40, 9), { fill: '#b3a686', z: z - 12 }); }
    S.save(); S.tr(4, -4); S.rot(o.a ?? -0.10); S.piece(rect(-40, -146, 80, 146, 10), { fill: '#15171b', z });
    S.piece(rect(-34, -136, 68, 126, 4), { fill: '#c9d3dc', z: z + 1, deco: (g) => { g.fillStyle = '#1d6a72'; g.fillRect(-34, -136, 68, 58); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-9, -120); g.lineTo(15, -107); g.lineTo(-9, -94); g.closePath(); g.fill(); g.fillStyle = '#17202b'; g.textAlign = 'center'; [['SEWING', 23], ['FOR', 15], ['BEGINNERS', 16.4]].forEach(([w, z], i) => { g.font = `700 condensed ${z}px Bahn`; g.fillText(w, 0, [-56, -39, -21][i]); }); } }); S.restore();
  }
  function scissors(S, o = {}) { const z = o.z ?? 150;
    for (const m of [1, -1]) { S.save(); S.rot(0.13 * m); S.piece(shape('M -5 -4 L 96 -9 L 108 0 L -5 6 Z', { seed: 67 + m, jit: 0.2 }), { fill: '#b9bfc6', z: z + m }); S.piece(P2((p) => { p.ellipse(-34, 5 * m, 27, 16, 0.16 * m, 0, 7); p.ellipse(-34, 5 * m, 16, 8, 0.16 * m, 0, 7); }), { fill: '#b23a2a', z: z + 3 + m, rule: 'evenodd' }); S.restore(); } S.piece(oval(0, 0, 5), { fill: '#6b7078', z: z + 8 }); }
  function lamp(S, o = {}) {            // (0,0) = where its wire leaves the ceiling; o.a: the swing, rad; o.len
    const z = o.z ?? 170, L = o.len ?? 360; S.save(); S.rot(o.a ?? 0);
    S.piece(rect(-3, -60, 6, L), { fill: '#1b1512', flat: true }); S.tr(0, L - 60);
    S.piece(oval(0, 52, 30, 30), { fill: '#fff3d0', flat: true });
    S.piece(shape('M -20 -34 L 20 -34 C 30 -10 84 4 116 48 L -116 48 C -84 4 -30 -10 -20 -34 Z', { seed: 69, step: 14, jit: 0.4 }), { fill: '#7d3526', flat: true, deco: (g) => { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(-120, 34, 240, 20); g.fillStyle = 'rgba(255,190,150,0.16)'; g.beginPath(); g.moveTo(-14, -30); g.quadraticCurveTo(-50, 0, -92, 34); g.lineTo(-62, 34); g.quadraticCurveTo(-30, 2, -4, -30); g.fill(); } }); S.restore();
  }
    /** a hair bow. Hers, and the one she's put in his beard. (0, 0) = the knot; about 96 wide */
  const BOW = { l: 'M 2 0 C -12 -26 -40 -34 -48 -12 C -52 4 -46 22 -34 22 C -20 20 -8 10 2 0 Z', t: 'M -2 2 L -26 38 L -12 36 L -6 48 L 6 6 Z' };
  function bow(S, o = {}) { const z = o.z ?? 200, col = o.col || '#c23a28', dk = o.dark || '#8f2618'; for (const m of [-1, 1]) { S.save(); S.scale(m, 1); S.piece(shape(BOW.t, { seed: 141, step: 20, jit: 0.4 }), { fill: dk, z: z - 3 }); S.piece(shape(BOW.l, { seed: 142, step: 12, jit: 0.4 }), { fill: col, z, deco: (g) => { g.fillStyle = 'rgba(0,0,0,0.24)'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-18, -12, -34, -10); g.quadraticCurveTo(-18, 2, 0, 0); g.fill(); } }); S.restore(); } S.piece(oval(0, 0, 9, 10), { fill: col, z: z + 4 }); }
  window.PROPS = { leg, tape, bow, BOW, rect, oval, P2, machine, mug, spool, phone, scissors, lamp, neat, neatW };
})();
