// kid.js — her, from the side. Seven: a big round head on a short neck, a low eye, a button nose, a full cheek, and two
// bunches that hang. One set of outlines for both worlds, so she's the same girl at breakfast, in the corridor and on stage.
// She faces right. (0, 0) = the middle of her head, which is about 230 tall with its hair.
(() => {
  const C = window.C, { W, H, clamp, lerp } = C, { shape, mk } = PAPER, INK = '#0a0604';
  const K = {
    face: 'M -26 84 C -40 60 -44 20 -40 -20 C -34 -86 20 -112 56 -98 C 78 -88 90 -60 90 -34 C 90 -18 86 -7 86 2 C 91 10 101 17 105 26 C 107 33 100 38 92 39 C 96 44 98 49 95 53 C 91 57 91 57 91 58 C 96 61 96 67 91 71 C 89 74 90 78 89 83 C 85 95 70 101 56 99 C 28 98 -6 96 -26 84 Z',
    // mouth wide open: the jaw drops and swings back
    faceOpen: 'M -26 84 C -40 60 -44 20 -40 -20 C -34 -86 20 -112 56 -98 C 78 -88 90 -60 90 -34 C 90 -18 86 -7 86 2 C 91 10 101 17 105 26 C 107 33 100 38 92 39 C 96 43 99 47 97 51 L 60 58 L 66 92 L 84 104 C 88 109 86 116 82 121 C 76 132 60 134 46 128 C 20 118 -8 104 -26 84 Z',
    hair: 'M 70 -99 C 50 -84 34 -62 27 -32 L 22 2 L 14 24 L 6 4 C -2 -8 -14 -8 -20 6 C -26 24 -20 42 -10 52 C -24 66 -40 76 -56 74 C -96 44 -114 -8 -106 -56 C -96 -112 -46 -138 6 -134 C 36 -132 60 -120 70 -99 Z',
    // a bunch: gathered in a bobble behind her ear, then it just hangs
    bunch: 'M -56 -30 C -88 -52 -130 -38 -146 6 C -160 48 -156 92 -146 132 L -137 112 L -130 148 L -118 116 L -106 142 L -98 108 L -88 124 C -84 90 -72 48 -50 10 Z',
    bobble: 'M -70 -34 C -60 -42 -46 -36 -44 -22 L -40 6 C -42 18 -56 20 -62 12 Z',
    neck: 'M -16 74 L 34 88 L 30 120 L -24 120 Z',
    // pyjamas, sitting
    top: 'M -28 102 C -62 112 -84 152 -92 214 C -100 290 -100 350 -94 404 L 56 404 C 60 340 58 270 54 214 C 52 166 46 126 32 104 C 14 114 -14 114 -28 102 Z',
    legs: 'M -92 378 L 74 372 C 104 374 118 392 118 420 L 110 556 L 62 556 L 60 452 L -60 458 C -84 452 -94 420 -92 378 Z',
    foot: 'M 64 548 L 108 548 L 110 570 C 122 574 140 578 144 590 C 146 600 138 604 126 604 L 72 604 C 62 600 62 580 64 548 Z',
  };
  const star = 'M 0 -16 L 4.6 -5 L 16 -4.6 L 7 3 L 10 14.5 L 0 8 L -10 14.5 L -7 3 L -16 -4.6 L -4.6 -5 Z';
  /** In black card, her skin thin enough for the light to come through.
   *  o: { x, y, s, tilt (her head), look, lookY -1..1, lid 0..1.2, brow -1 (worried)..1 (cross), mouth: 'shut'|'hm'|'smile'|'open', arm: [elbow x, y, hand x, y] in the picture, seat, swing (rad, her shins), helmet } */
  function side(q, o = {}) {
    const s = o.s ?? 1, X = o.x ?? 170, Y = o.y ?? 1080, thin = SHADOW.thin; q.save(); q.translate(X, Y); q.scale(s, s); q.lineCap = 'round'; q.lineJoin = 'round'; q.fillStyle = INK;
    const ln = (d, w) => { q.strokeStyle = INK; q.lineWidth = w; q.stroke(new Path2D(d)); }, cut = (d, w) => { if (o.solid) return; q.save(); q.globalCompositeOperation = 'destination-out'; q.lineWidth = w; q.strokeStyle = '#000'; q.stroke(new Path2D(d)); q.restore(); };
    if (o.seat !== false) { q.fill(shape(K.legs, { seed: 402, step: 22 })); q.save(); q.translate(86, 452); q.rotate(o.swing ?? 0); q.translate(-86, -452); q.fill(shape(K.foot, { seed: 403, step: 14 })); q.restore(); }
    if (o.body !== false) q.fill(shape(K.top, { seed: 401, step: 20 }));
    q.save(); q.globalCompositeOperation = 'destination-out'; q.lineWidth = 3; q.stroke(new Path2D('M 62 556 L 112 556')); const st = new Path2D(star); if (o.body !== false) for (const [x, y, r, k] of [[-52, 196, 0.2, 0.62], [-14, 236, 0.7, 0.62], [-62, 268, 0.4, 0.62], [-22, 316, 0, 0.62], [30, 352, 0.5, 0.62], [-66, 352, 0.9, 0.62], [22, 420, 0.2, 0.6], [92, 440, 0.6, 0.6], [84, 510, 0.1, 0.6]]) { q.save(); q.translate(x, y); q.rotate(r); q.scale(k, k); q.fill(st); q.restore(); } q.restore();
    q.save(); q.translate(4, 90); q.rotate(o.tilt ?? 0); q.translate(-4, -90);
    const far = shape(K.bunch, { seed: 404, step: 13, jit: 0.6 }), hang = (f) => { q.save(); q.translate(-58, -20); q.rotate(o.bunch ?? 0); q.translate(58, 20); f(); q.restore(); }; q.save(); q.translate(-20, -8); q.scale(0.94, 0.94); hang(() => q.fill(far)); q.restore();
    const N = shape(K.neck, { seed: 405 }); thin(q, N, 6, 90, 60); q.lineWidth = 4; q.strokeStyle = INK; q.stroke(N);
    const open = o.mouth === 'open', F = shape(open ? K.faceOpen : K.face, { seed: 406, step: 8, jit: 0.3 }); thin(q, F, 44, 0, 128); q.save(); q.clip(F); const bl = q.createRadialGradient(56, 48, 0, 56, 48, 34); bl.addColorStop(0, 'rgba(196,84,40,0.50)'); bl.addColorStop(1, 'rgba(196,84,40,0)'); q.fillStyle = bl; q.fillRect(16, 8, 80, 80); q.restore(); q.lineWidth = 4.6; q.strokeStyle = INK; q.stroke(F);
    if (open) { q.fillStyle = INK; q.fill(new Path2D('M 97 51 L 58 57 C 52 66 56 86 66 93 L 85 104 C 80 88 84 68 97 51 Z')); }
    q.fillStyle = INK; q.fill(shape(K.hair, { seed: 407, step: 11, jit: 0.5 }));
    // her ear, the bobble, and the comb's lines running back to it
    const E = new Path2D('M -20 4 C -22 -12 4 -16 6 4 C 8 18 0 34 -8 34 C -16 32 -18 18 -20 4 Z'); thin(q, E, -8, 8, 34); q.lineWidth = 3.6; q.stroke(E); ln('M -12 6 C -10 -2 0 -2 0 8 C 0 14 -6 16 -7 22', 2.6);
    for (const [d, w] of [['M 60 -112 C 20 -112 -26 -84 -50 -34', 2.6], ['M 22 -122 C -22 -116 -56 -84 -66 -42', 2.4], ['M -24 -122 C -56 -108 -82 -78 -86 -44', 2.4], ['M -44 62 C -60 46 -66 30 -62 18', 2.2]]) cut(d, w);
    hang(() => { q.fillStyle = INK; if (!o.solid) { q.save(); q.globalCompositeOperation = 'destination-out'; q.lineWidth = 9; q.stroke(shape(K.bunch, { seed: 404, step: 13, jit: 0.6 })); q.restore(); } q.fill(far);
    for (const d of ['M -84 -22 C -116 0 -130 50 -128 104', 'M -72 -8 C -98 18 -106 62 -108 102', 'M -104 -30 C -134 -2 -146 40 -144 84']) cut(d, 2.3); });
    if (o.solid) { q.fillStyle = INK; SHADOW.bow(q, -62, -20, 1.2, 0.74); } else { SHADOW.thinBow(q, -62, -20, 1.2, 0.74); q.fillStyle = 'rgba(96,46,18,0.62)'; for (const [x, y] of [[62, 26], [52, 31], [71, 31], [44, 25], [58, 38]]) { q.beginPath(); q.arc(x, y, 2, 0, 7); q.fill(); } }
    // one eye, low on her face; a bit of brow under the fringe
    const k = o.lid ?? 1;
    if (k < 0.08) ln('M 57 6 Q 70 13 83 6', 3.8);
    else { const e = new Path2D(`M 55 6 C 58 ${5 - 21 * k} 76 ${2 - 21 * k} 85 1 C 82 ${1 + 13 * k} 66 ${7 + 12 * k} 55 6 Z`); q.fillStyle = '#fff6df'; q.fill(e); q.save(); q.clip(e); q.fillStyle = INK; q.beginPath(); q.ellipse(72 + (o.look ?? 0.3) * 6, 1 + (o.lookY ?? 0) * 7, 7, 8.6, 0, 0, 7); q.fill(); q.fillStyle = '#fff6df'; q.beginPath(); q.arc(69.6 + (o.look ?? 0.3) * 6, -2.4 + (o.lookY ?? 0) * 7, 2.1, 0, 7); q.fill(); q.restore(); ln(`M 53 6 C 57 ${4 - 22 * k} 76 ${1 - 22 * k} 87 1`, 4.2); }
    const b = o.brow ?? 0; ln(`M 56 ${-20 + b * -3 + (k > 1 ? -4 : 0)} Q 70 ${-27 - (k > 1 ? 5 : 0)} 86 ${-20 + b * 6 - (k > 1 ? 4 : 0)}`, 5);
    if (!open) ln({ hm: 'M 91 58 Q 82 57 76 60', smile: 'M 91 57 Q 80 63 71 54', shut: 'M 91 58 Q 83 60 75 58' }[o.mouth || 'shut'], 3.4);
    ln('M 97 34 Q 92 31 89 35', 2.2);
    if (o.helmet) o.helmet(q); q.restore(); q.restore();
    if (o.arm) arm(q, o, X, Y, s);
  }
  // ------------------------------------------------------------------ on her feet: pyjamas, a colander, a spoon up, a torch out
  const colander = (q) => { q.save(); q.translate(-4, -58); q.rotate(-0.10); q.fillStyle = INK; q.fill(shape('M -118 -8 C -116 -92 -66 -136 2 -138 C 70 -136 118 -92 120 -8 Z', { seed: 460, step: 14, jit: 0.4 })); q.fill(shape('M -134 -14 L 136 -14 L 132 8 L -130 8 Z', { seed: 461, jit: 0.4 })); for (const m of [-1, 1]) { q.lineWidth = 9; q.strokeStyle = INK; q.beginPath(); q.ellipse(m * 142, -3, 17, 10, 0, 0, 7); q.stroke(); }
    q.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 4; j++) { const y = -34 - j * 25, n = 9 - j * 2, w = 96 - j * j * 7; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; q.beginPath(); q.ellipse(Math.sin(u * 1.35) / Math.sin(1.35) * w, y - 3 * (1 - u * u), 5.4 * (1 - 0.4 * u * u), 5.6, 0, 0, 7); q.fill(); } } q.lineWidth = 2.6; q.beginPath(); q.moveTo(-126, -4); q.lineTo(126, -4); q.stroke(); q.restore(); };
  const spoon = (q, x, y, a, s = 1) => { q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s); q.fillStyle = INK; q.fill(shape('M -7 40 L 7 40 L 6 -140 L -6 -140 Z', { seed: 462, jit: 0.4 })); q.beginPath(); q.ellipse(0, -176, 27, 42, 0, 0, 7); q.fill(); q.restore(); };
  const torch = (q, x, y, a, s = 1) => { q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s); q.fillStyle = INK; q.fill(shape('M -70 -13 L 62 -13 L 96 -30 L 112 -30 L 112 30 L 96 30 L 62 13 L -70 13 Z', { seed: 463, jit: 0.3 })); q.restore(); };
  // a leg: [hip x, y, knee x, y, ankle x, y], then a bare foot
  const leg = (q, L, w = [46, 40, 30]) => { q.save(); q.strokeStyle = INK; q.lineCap = 'round'; q.lineJoin = 'round'; const n = 14; for (let i = 0; i < n; i++) { const f = (t) => { const m = 1 - t; return [m * m * L[0] + 2 * m * t * L[2] + t * t * L[4], m * m * L[1] + 2 * m * t * L[3] + t * t * L[5]]; }, a = f(i / n), b = f((i + 1) / n); q.lineWidth = lerp(w[0], w[2], i / n) * 1.5; q.beginPath(); q.moveTo(...a); q.lineTo(...b); q.stroke(); } q.translate(L[4], L[5]); q.fillStyle = INK; q.fill(shape('M -16 0 L 18 -4 C 22 10 44 14 52 24 C 54 32 48 34 40 34 L -14 34 C -22 28 -20 12 -16 0 Z', { seed: 464, step: 12, jit: 0.4 })); q.restore(); };
  /** o: { x, y (the middle of her head), s, step 0..1 (through one stair), spoonA, torchA, head: {...} } */
  function walk(q, o = {}) {
    const s = o.s ?? 1, X = o.x ?? 300, Y = o.y ?? 900, u = o.step ?? 0.3; q.save(); q.translate(X, Y); q.scale(s, s);
    const F = o.legs || [[-20, 356, 60, 440, 40, 556], [-40, 356, -50, 460, -92, 520]];
    leg(q, F[1]); q.save(); q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 44; q.beginPath(); { const A = o.far || [-112, 226, -92, 316]; q.moveTo(-34, 176); q.quadraticCurveTo(...A.slice(0, 4)); q.stroke(); if (A[4] != null) torch(q, A[2], A[3], A[4], 0.96); } q.restore();                                                    // the far arm, held stiff
    leg(q, F[0]); q.fillStyle = INK; q.fill(shape('M -30 102 C -66 112 -90 154 -98 220 C -106 290 -104 340 -100 392 L 46 396 C 52 330 56 270 50 214 C 48 166 44 126 32 104 Z', { seed: 465, step: 20 }));
    q.save(); q.globalCompositeOperation = 'destination-out'; const st = new Path2D(star); for (const [x, y, r] of [[-56, 200, 0.2], [-14, 244, 0.7], [-66, 280, 0.4], [-20, 326, 0], [-70, 356, 0.9], [22, 362, 0.3]]) { q.save(); q.translate(x, y); q.rotate(r); q.scale(0.62, 0.62); q.fill(st); q.restore(); } q.restore();
    q.restore(); side(q, { x: X, y: Y, s, seat: false, body: false, helmet: colander, solid: o.solid, ...(o.head || {}) });
    q.save(); q.translate(X, Y); q.scale(s, s); q.lineCap = 'round'; const hy = o.handY ?? 0, d = new Path2D(); d.moveTo(-20, 176); d.quadraticCurveTo(34, 270 + hy * 0.4, 116, 204 + hy); if (!o.solid) { q.globalCompositeOperation = 'destination-out'; q.lineWidth = 54; q.stroke(d); } q.globalCompositeOperation = 'source-over'; q.strokeStyle = INK; q.lineWidth = 46; q.stroke(d); spoon(q, 128, 184 + hy, o.spoonA ?? 0.42, 1.12); q.translate(128, 184 + hy); q.rotate(o.spoonA ?? 0.42); q.fillStyle = SHADOW.THIN[1]; q.lineWidth = 3.2; for (let k = 0; k < 4; k++) { const p = new Path2D(); p.roundRect(-17, -24 + k * 12, 33, 12.4, 6.2); q.fill(p); q.stroke(p); } q.restore();
  }
  // the arm nearest us, with its light edge cut so it shows against her own front
  function arm(q, o, X, Y, s) {
    const A = o.arm, sx = X - 22 * s, sy = Y + 172 * s, d = new Path2D(); d.moveTo(sx, sy); d.quadraticCurveTo(A[0], A[1], A[2], A[3]);
    q.save(); q.lineCap = 'round'; q.globalCompositeOperation = 'destination-out'; q.lineWidth = 56 * s; q.stroke(d); q.globalCompositeOperation = 'source-over'; q.strokeStyle = INK; q.lineWidth = 48 * s; q.stroke(d);
    const a = Math.atan2(A[3] - A[1], A[2] - A[0]); q.translate(A[2], A[3]); q.rotate(a); q.scale(s, s); q.lineJoin = 'round';
    for (let k = 3; k >= 0; k--) { const p = new Path2D(); p.roundRect(-4, -8, 42 - Math.abs(k - 1.4) * 5, 15, 7.5); q.save(); q.translate(16, -17 + k * 11.5); q.rotate((k - 1.5) * 0.10); q.fillStyle = SHADOW.THIN[1]; q.fill(p); q.strokeStyle = INK; q.lineWidth = 3.2; q.stroke(p); q.restore(); }
    q.restore();
  }
  // ------------------------------------------------------------------ in colour, the same head: planes of paper, freckles, a gap in her teeth
  // the roar: the jaw as far down as it goes
  const ROAR = 'M -26 84 C -40 60 -44 20 -40 -20 C -34 -86 20 -112 56 -98 C 78 -88 90 -60 90 -34 C 90 -18 86 -7 86 2 C 91 9 100 15 104 23 C 106 30 99 35 91 36 C 96 40 99 44 97 48 L 62 52 L 56 84 L 74 116 L 86 121 C 90 128 86 138 79 143 C 68 152 50 152 36 144 C 12 130 -10 108 -26 84 Z';
  /** o: { z, roar 0|1, look, lookY, lid, brow -1..1, mouth } facing right; the bunches are the hood's business */
  function head(S, o = {}) {
    const T = DAD.T, z = o.z ?? 120, SK = o.skin || '#a8734f', SD = '#7d4f34', roar = o.roar ?? 1, soft = (g, x, y, a, b, c) => { const q = g.createRadialGradient(x, y, 0, x, y, a); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(x, y); g.scale(1, b / a); g.translate(-x, -y); g.fillStyle = q; g.fillRect(x - a, y - a, a * 2, a * 2); g.restore(); };
    S.piece(shape(roar ? ROAR : K.face, { seed: 440, step: 9, jit: 0.3 }), { keep: o.keep, fill: SK, z, deco: (g) => {
      soft(g, 60, -30, 70, 80, 'rgba(210,158,116,0.60)'); soft(g, 46, 40, 34, 28, 'rgba(188,70,50,0.55)');
      g.fillStyle = 'rgba(74,36,22,0.40)'; g.beginPath(); g.moveTo(-40, 30); g.lineTo(-6, 44); g.lineTo(16, 92); g.lineTo(40, roar ? 130 : 92); g.lineTo(60, 160); g.lineTo(-60, 160); g.closePath(); g.fill();                       // under her jaw
      g.strokeStyle = 'rgba(92,44,26,0.75)'; g.lineCap = 'round'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(96, 33); g.quadraticCurveTo(90, 27, 87, 33); g.stroke();
      g.fillStyle = 'rgba(224,176,134,0.8)'; g.beginPath(); g.ellipse(97, 22, 5, 4, 0.5, 0, 7); g.fill();
      g.fillStyle = 'rgba(104,52,30,0.65)'; for (const [x, y] of [[62, 26], [52, 31], [71, 31], [44, 25], [58, 38], [34, 33]]) { g.beginPath(); g.arc(x, y, 2.1, 0, 7); g.fill(); }
      if (roar) { g.fillStyle = '#240806'; g.beginPath(); g.moveTo(104, 47); g.lineTo(63, 50); g.bezierCurveTo(50, 64, 52, 96, 72, 118); g.lineTo(92, 124); g.closePath(); g.fill(); g.fillStyle = '#8c4037'; g.beginPath(); g.ellipse(70, 104, 20, 10, 0.85, 0, 7); g.fill(); g.fillStyle = '#e8dfca'; g.fillRect(87, 45, 9, 12); g.fillRect(66, 48, 8, 9); g.beginPath(); g.moveTo(78, 118); g.lineTo(75, 107); g.lineTo(83, 106); g.lineTo(86, 119); g.fill(); g.strokeStyle = 'rgba(92,40,28,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(60, 50); g.quadraticCurveTo(46, 66, 54, 92); g.stroke(); }
      else if (o.mouth === 'oh') { g.fillStyle = '#4a1f16'; g.beginPath(); g.ellipse(88, 58, 9, 6.5, 0.1, 0, 7); g.fill(); }
      else { g.strokeStyle = '#4a1f16'; g.lineWidth = 4.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(92, 58); if (o.mouth === 'worry') g.bezierCurveTo(86, 53, 82, 60, 76, 63); else g.quadraticCurveTo(82, o.mouth === 'smile' ? 65 : 59, 72, o.mouth === 'smile' ? 55 : 59); g.stroke(); }
      const k = o.lid ?? 1, b = o.brow ?? 1;
      if (k < 0.08) { g.strokeStyle = '#1f1210'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(54, 6); g.quadraticCurveTo(70, 15, 84, 6); g.stroke(); }
      else { const w = b < 0, e = new Path2D(w ? `M 52 7 C 55 ${2 - 9 * k} 66 ${2 - 23 * k} 80 ${2 - 19 * k} C 88 ${-2 - 8 * k} 90 4 85 ${6 + 5 * k} C 76 ${8 + 11 * k} 60 ${8 + 9 * k} 52 7 Z` : `M 52 6 C 56 ${4 - 21 * k + 5 * b} 76 ${1 - 21 * k} 87 0 C 84 ${1 + 14 * k} 66 ${8 + 13 * k} 52 6 Z`); g.fillStyle = '#efe5cf'; g.fill(e); g.save(); g.clip(e); g.fillStyle = '#2a160d'; g.beginPath(); g.ellipse(73 + (o.look ?? 0.3) * 6, 1 + (o.lookY ?? 0) * 7, 8.6, 10.4, 0, 0, 7); g.fill(); g.fillStyle = '#0c0605'; g.beginPath(); g.ellipse(74 + (o.look ?? 0.3) * 6, 1 + (o.lookY ?? 0) * 7, 4.6, 6, 0, 0, 7); g.fill(); g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(70 + (o.look ?? 0.3) * 6, -4 + (o.lookY ?? 0) * 7, 2.9, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#1f1210'; g.lineWidth = 5; g.beginPath(); if (w) { g.moveTo(49, 8); g.bezierCurveTo(54, 1 - 10 * k, 66, 1 - 25 * k, 83, 1 - 20 * k); } else { g.moveTo(50, 6); g.bezierCurveTo(55, 3 - 22 * k + 5 * b, 76, -22 * k, 89, -1); } g.stroke(); }
      g.strokeStyle = T.hair; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); if (b < 0) { g.moveTo(46, -26); g.quadraticCurveTo(62, -34 + 4 * b, 84, -36 + 14 * b); } else { g.moveTo(52, -24 - 5 * b); g.quadraticCurveTo(70, -30 - 1 * b, 88, -20 + 7 * b); } g.stroke();
    } });
    S.piece(shape('M 70 -99 C 48 -84 34 -62 28 -32 L 24 4 L 14 40 L 6 92 L -20 100 C -40 60 -48 0 -40 -50 C -24 -112 30 -134 58 -114 Z', { seed: 441, step: 22, jit: 0.6 }), { fill: T.hair, z: z + 5, deco: DAD.hatch(52, 'rgba(140,114,94,0.38)', 46, [-50, -130, 120, 190], 30, 2.3, 0.6, 2.2) });
    S.piece(shape('M 62 -108 C 78 -102 88 -90 90 -76 C 80 -88 70 -92 58 -96 Z', { seed: 442, step: 10, jit: 0.3 }), { fill: T.hair, z: z + 6 });                   // one bit that's got away
  }
  window.KID = { side, walk, head, colander, K };
})();
