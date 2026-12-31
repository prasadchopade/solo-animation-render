// girl.js — the girl in colour. Same bunches as her silhouette; yellow pyjamas; a colander for a helmet.
(() => {
  const C = window.C, { lerp } = C, { shape } = PAPER, { P2, rect, oval } = PROPS;
  const SKIN = '#a8734f', SKIN_D = '#855537', HAIR = '#1f1613', PJ = '#8d7d5a', PJ_D = '#776948', STEEL = '#8f979d';
  const flip = (S, f) => { S.save(); S.scale(-1, 1); f(); S.restore(); };
  const both = (S, f) => { f(1); flip(S, () => f(-1)); };
  const hairLines = (seed, n, box) => (g) => { const r = C.mulberry32(seed); g.strokeStyle = 'rgba(120,96,78,0.42)'; g.lineWidth = 2.4; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = box[0] + r() * box[2], y = box[1] + r() * box[3]; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6 * (r() - 0.5), y + 14, x + 8 * (r() - 0.5), y + 26 + r() * 18); g.stroke(); } };
  const B = {
    bunch: 'M -84 -60 C -112 -108 -166 -120 -196 -84 C -226 -40 -222 30 -206 84 C -200 108 -190 126 -180 142 C -174 122 -172 108 -166 92 C -160 112 -154 126 -144 138 C -140 112 -134 92 -130 74 C -122 86 -114 94 -106 98 C -104 60 -100 10 -84 -60 Z',
    head: 'M -92 10 C -100 -60 -70 -112 0 -116 C 70 -112 100 -60 92 10 C 88 58 52 92 0 94 C -52 92 -88 58 -92 10 Z',
    neck: 'M -30 80 L 30 80 L 34 130 L -34 130 Z',
    coat: 'M -40 112 C -112 126 -148 176 -160 260 C -176 380 -182 520 -184 700 L 184 700 C 182 520 176 380 160 260 C 148 176 112 126 40 112 Z',
    // the colander, upside down on her head
    pot: 'M -128 -44 C -124 -128 -72 -176 0 -178 C 72 -176 124 -128 128 -44 Z',
    rim: 'M -140 -52 L 140 -52 L 136 -28 L -136 -28 Z',
  };
  function colander(S, o = {}) {
    const z = o.z ?? 200;
    both(S, () => S.piece(P2((p) => { p.ellipse(-146, -42, 26, 15, 0, 0, 7); p.ellipse(-146, -42, 15, 7, 0, 0, 7); }), { fill: '#747c82', z: z - 2, rule: 'evenodd' }));
    S.piece(oval(0, -178, 34, 9), { fill: '#747c82', z: z - 1 });
    S.piece(shape(B.pot, { seed: 71, step: 14, jit: 0.5 }), { fill: STEEL, z, deco: (g) => {
      g.fillStyle = '#1a1512'; for (let j = 0; j < 5; j++) { const y = -66 - j * 22, n = 10 - j, w = 112 - j * j * 5.5; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, x = Math.sin(u * 1.35) / Math.sin(1.35) * w; g.beginPath(); g.ellipse(x, y - 4 * (1 - u * u), 5.4 * (1 - 0.45 * u * u), 5.6, 0, 0, 7); g.fill(); } }
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(-52, -118, 16, 40, 0.5, 0, 7); g.fill(); } });
    S.piece(shape(B.rim, { seed: 72, jit: 0.4 }), { fill: '#a3abb0', z: z + 5 });
  }
  function torch(S, o = {}) {          // along +x, held at (0,0)
    const z = o.z ?? 215; S.piece(rect(-78, -14, 150, 28, 6), { fill: '#8a3527', z, deco: (g) => { g.fillStyle = 'rgba(0,0,0,0.30)'; for (let x = -70; x < 60; x += 11) g.fillRect(x, -15, 4, 30); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(-78, -10, 150, 5); } }); S.piece(rect(-86, -11, 12, 22, 4), { fill: '#5a5f66', z: z + 1 });
    S.piece(shape('M 60 -15 L 78 -19 L 106 -35 L 122 -35 L 122 35 L 106 35 L 78 19 L 60 15 Z', { seed: 73, jit: 0.3 }), { fill: '#8b939a', z: z + 3, deco: (g) => { g.fillStyle = 'rgba(0,0,0,0.30)'; g.fillRect(104, -40, 4, 80); g.fillStyle = 'rgba(255,255,255,0.20)'; g.beginPath(); g.moveTo(78, -14); g.lineTo(106, -26); g.lineTo(106, -16); g.lineTo(78, -8); g.fill(); } }); S.piece(oval(123, 0, 5, 33), { fill: '#fff6dc', z: z + 4 });
  }
  function spoon(S, o = {}) { const z = o.z ?? 212; S.piece(shape('M -8 40 L 8 40 L 6 -150 L -6 -150 Z', { seed: 74, jit: 0.5 }), { fill: '#b07a43', z }); S.piece(oval(0, -186, 27, 42), { fill: '#b98349', z: z + 2, deco: (g) => { g.fillStyle = 'rgba(70,36,12,0.28)'; g.beginPath(); g.ellipse(0, -186, 18, 32, 0, 0, 7); g.fill(); } }); }
  const arm = (x0, y0, x1, y1, x2, y2, w0, w1) => P2((p) => {     // sleeve: shoulder, elbow, wrist
    const n = (ax, ay, bx, by, w) => { const d = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / d * w, (bx - ax) / d * w]; };
    const a = n(x0, y0, x1, y1, w0), b = n(x0, y0, x2, y2, (w0 + w1) / 2), c = n(x1, y1, x2, y2, w1);
    p.moveTo(x0 + a[0], y0 + a[1]); p.quadraticCurveTo(x1 + b[0], y1 + b[1], x2 + c[0], y2 + c[1]); p.lineTo(x2 - c[0], y2 - c[1]); p.quadraticCurveTo(x1 - b[0], y1 - b[1], x0 - a[0], y0 - a[1]); p.closePath();
  });
  const fist = (S, x, y, z, r = 0) => { S.save(); S.tr(x, y); S.rot(r); S.piece(P2((p) => p.roundRect(-23, -21, 46, 42, 17)), { fill: SKIN, z }); for (let k = 0; k < 4; k++) S.piece(P2((p) => p.roundRect(-24 + k * 12, -25, 13, 30, 6)), { fill: SKIN, z: z + 3 }); S.restore(); };
  const stars = (g) => { const r = C.mulberry32(8); g.fillStyle = 'rgba(226,216,190,0.42)'; const st = new Path2D('M 0 -13 L 3.8 -4 L 13 -3.8 L 5.8 2.4 L 8.2 11.8 L 0 6.6 L -8.2 11.8 L -5.8 2.4 L -13 -3.8 L -3.8 -4 Z'); for (let j = 0; j < 12; j++) for (let i = 0; i < 6; i++) { g.save(); g.translate(-190 + i * 72 + (j % 2) * 36, 140 + j * 52); g.rotate((r() - 0.5) * 0.8); g.fill(st); g.restore(); } };

  /** from behind, in the doorway: colander on, torch out in front, spoon up. (0,0) = the middle of her head. o: { z, torch: [x, y, angle], spoon: [x, y, angle] } */
  function back(S, o = {}) {
    const z = o.z ?? 200, T = o.torch || [236, 176, -0.62], K = o.spoon || [-236, 40, -0.28];
    S.piece(arm(-118, 176, -232, 210, K[0], K[1] + 14, 40, 26), { fill: PJ_D, z: z - 6, deco: stars }); S.save(); S.tr(K[0], K[1]); S.rot(K[2]); spoon(S, { z: z - 2 }); S.restore(); fist(S, K[0], K[1], z + 1, K[2]);
    S.piece(shape(B.coat, { seed: 75, step: 24 }), { fill: PJ, z, deco: (g) => { stars(g); g.fillStyle = 'rgba(30,22,10,0.34)'; for (const L of [[[-150, 240], [-96, 300], [-120, 520], [-176, 560]], [[150, 240], [104, 320], [128, 560], [178, 540]], [[-30, 200], [10, 330], [-16, 640], [-60, 640], [-34, 400]], [[50, 260], [76, 420], [58, 700], [30, 700]]]) { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); } g.fillStyle = 'rgba(255,236,190,0.16)'; g.beginPath(); g.moveTo(-40, 116); g.lineTo(-140, 190); g.lineTo(-60, 200); g.lineTo(0, 150); g.lineTo(60, 200); g.lineTo(140, 190); g.lineTo(40, 116); g.fill(); } });
    S.piece(shape('M -64 112 C -40 140 40 140 64 112 L 74 138 C 44 170 -44 170 -74 138 Z', { seed: 79, step: 14 }), { fill: PJ_D, z: z + 3 });
    S.piece(shape(B.neck, { seed: 76 }), { fill: SKIN_D, z: z + 2 });
    both(S, (sd) => { S.save(); S.tr(-92, -66); S.rot((o.bunch || [0, 0])[sd > 0 ? 0 : 1] * sd); S.tr(92, 66); S.piece(shape(B.bunch, { seed: 77, step: 11 }), { fill: HAIR, z: z + 4, deco: hairLines(5, 46, [-220, -100, 130, 210]) }); S.restore(); S.save(); S.tr(-98, -62); S.rot(0.5); S.scale(0.72); PROPS.bow(S, { z: z + 10 }); S.restore(); });
    S.piece(shape(B.head, { seed: 78, step: 13 }), { fill: HAIR, z: z + 7, deco: (g) => { hairLines(6, 70, [-90, -110, 180, 180])(g); g.strokeStyle = 'rgba(192,132,85,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -116); g.lineTo(2, 94); g.stroke(); } });
    colander(S, { z: z + 14 });
    S.piece(arm(120, 178, 196, 262, T[0] - 18, T[1] + 12, 42, 27), { fill: PJ_D, z: z + 8, deco: stars }); S.save(); S.tr(T[0], T[1]); S.rot(T[2]); torch(S, { z: z + 12 }); S.restore(); fist(S, T[0], T[1], z + 17, T[2]);
  }
  // ------------------------------------------------------------------ Friday: the dragon, from the front
  const GREEN = '#4f8f3f', GREEN_D = '#38702f', ORANGE = '#dd7a22';
  const D = {
    face: 'M -80 -14 C -84 -76 -50 -112 0 -114 C 50 -112 84 -76 80 -14 C 78 30 58 62 28 80 C 16 88 8 92 0 92 C -8 92 -16 88 -28 80 C -58 62 -78 30 -80 -14 Z',
    fringe: 'M -90 -4 C -96 -80 -56 -126 0 -128 C 56 -126 96 -80 90 -4 L 78 -22 C 74 -48 62 -66 42 -80 C 30 -68 12 -70 2 -86 C -8 -68 -26 -66 -42 -80 C -62 -64 -74 -48 -78 -22 Z',
    ring: 'M -128 -20 C -132 -110 -80 -168 0 -170 C 80 -168 132 -110 128 -20 C 126 50 92 110 40 132 L -40 132 C -92 110 -126 50 -128 -20 Z',
    wing: 'M -52 196 C -110 60 -196 -60 -300 -214 C -330 -166 -372 -124 -424 -98 C -410 -72 -404 -48 -406 -22 C -434 6 -462 44 -474 90 C -452 98 -436 112 -426 134 C -440 172 -444 214 -436 262 C -330 300 -170 300 -52 250 Z',
    suit: 'M -44 118 C -104 128 -128 160 -132 230 C -138 330 -136 400 -124 470 L -112 590 L -22 590 L -8 470 L 8 470 L 22 590 L 112 590 L 124 470 C 136 400 138 330 132 230 C 128 160 104 128 44 118 Z',
    belly: 'M -58 190 C -40 176 40 176 58 190 C 76 270 74 380 54 446 C 34 462 -34 462 -54 446 C -74 380 -76 270 -58 190 Z',
    shoe: 'M -58 30 C -64 -10 -34 -28 4 -26 C 34 -24 46 0 44 30 Z',
  };
  const MOUTH = {
    shut: (g) => { g.beginPath(); g.moveTo(-16, 50); g.quadraticCurveTo(0, 54, 16, 49); g.stroke(); },
    grin: (g) => { g.fillStyle = '#5a1712'; g.beginPath(); g.moveTo(-28, 40); g.quadraticCurveTo(0, 50, 28, 39); g.quadraticCurveTo(20, 70, 0, 71); g.quadraticCurveTo(-20, 70, -28, 40); g.fill(); g.fillStyle = '#f3ead6'; g.fillRect(-21, 43, 19, 9); g.fillRect(6, 44, 15, 8); },
    roar: (g) => { g.fillStyle = '#4a120e'; g.beginPath(); g.moveTo(-32, 36); g.quadraticCurveTo(0, 22, 32, 36); g.quadraticCurveTo(34, 80, 0, 84); g.quadraticCurveTo(-34, 80, -32, 36); g.fill(); g.fillStyle = '#c4574b'; g.beginPath(); g.ellipse(0, 74, 20, 10, 0, 0, 7); g.fill(); g.fillStyle = '#f3ead6'; g.fillRect(-19, 32, 16, 10); g.fillRect(5, 32, 14, 10); },
    puff: (g) => { g.beginPath(); g.ellipse(0, 51, 8, 6, 0, 0, 7); g.stroke(); },
  };
  /** o: { z, arms: [[elbow x, y, hand x, y, hand angle] right side], mouth, look, brow -1..1, open, wings 0..1, puff 0..1 } (0,0) = between her eyes, a little under */
  function dragon(S, o = {}) {
    const z = o.z ?? 90, lk = o.look || [0, 0], br = o.brow ?? 0.5, A = o.arms || [184, 100, 252, -84, 0.16], pf = o.puff ?? 0, wg = o.wings ?? 1;
    // tail, then wings
    if (o.tail !== false) { S.save(); for (const [x, y, r, k] of [[150, 470, 0.5, 1], [208, 512, 0.2, 0.92], [268, 526, 0, 0.84], [326, 512, -0.35, 0.74], [372, 476, -0.75, 0.62]]) { S.save(); S.tr(x, y); S.rot(r); S.scale(k); S.piece(shape('M -26 8 L 4 -52 L 26 8 Z', { seed: 91, step: 30 }), { fill: ORANGE, z: z - 40 }); S.restore(); } S.piece(shape('M 60 400 C 120 500 200 560 290 552 C 360 546 404 500 412 436 C 384 486 330 508 272 498 C 200 488 150 440 110 360 Z', { seed: 92, step: 18 }), { fill: GREEN_D, z: z - 36 }); S.restore(); }
    both(S, () => { S.save(); S.scale(0.35 + 0.65 * wg, 1); S.piece(shape(D.wing, { seed: 93, step: 20 }), { fill: ORANGE, z: z - 34, deco: (g) => { g.strokeStyle = GREEN_D; g.lineCap = 'round'; for (const [x, y, w] of [[-300, -210, 13], [-420, -96, 11], [-470, 90, 10], [-434, 258, 9]]) { g.lineWidth = w; g.beginPath(); g.moveTo(-52, 206); g.quadraticCurveTo((x - 52) / 2 - 8, (y + 206) / 2 - 40, x, y); g.stroke(); } g.strokeStyle = 'rgba(240,232,214,0.9)'; g.lineWidth = 3.6; g.setLineDash([12, 11]); g.beginPath(); g.moveTo(-64, 176); g.quadraticCurveTo(-190, -20, -292, -188); g.stroke(); g.setLineDash([]); } }); S.restore(); });
    // the suit: felt, with orange plates down the front and stitches nobody taught him
    for (const m of [-1, 1]) { S.save(); S.tr(m * 66, 604); S.scale(m, 1); S.piece(shape(D.shoe, { seed: 94, step: 12 }), { fill: '#8a3527', z: z + 4, deco: (g) => { g.fillStyle = '#ece4cf'; g.fillRect(-70, 18, 130, 14); g.strokeStyle = '#ece4cf'; g.lineWidth = 4; for (const x of [-22, -6, 10]) { g.beginPath(); g.moveTo(x, -20); g.lineTo(x + 10, -4); g.stroke(); } } }); S.restore(); }
    S.piece(shape(D.suit, { seed: 95, step: 22 }), { fill: GREEN, z, deco: (g) => { g.fillStyle = 'rgba(120,180,90,0.30)'; for (let j = 0; j < 14; j++) for (let i = 0; i < 9; i++) { const x = -150 + i * 38 + (j % 2) * 19, y = 140 + j * 34; g.beginPath(); g.arc(x, y, 10, 0.2, 2.9); g.arc(x, y - 5, 10, 2.9, 0.2, true); g.fill(); } } });
    S.piece(shape(D.belly, { seed: 96, step: 18 }), { fill: '#e79a3c', z: z + 6, deco: (g) => { g.strokeStyle = 'rgba(120,56,10,0.5)'; g.lineWidth = 5; for (let y = 226; y < 450; y += 40) { g.beginPath(); g.moveTo(-80, y); g.quadraticCurveTo(0, y + 14, 80, y); g.stroke(); } g.strokeStyle = 'rgba(240,232,214,0.95)'; g.lineWidth = 4; g.setLineDash([11, 10]); g.beginPath(); g.moveTo(-50, 198); g.bezierCurveTo(-66, 280, -64, 370, -46, 440); g.stroke(); g.beginPath(); g.moveTo(50, 198); g.bezierCurveTo(66, 280, 64, 370, 46, 440); g.stroke(); g.setLineDash([]); } });
    // arms, and ten plasters for claws
    both(S, () => {
      S.piece(arm(92, 176, A[0], A[1], A[2], A[3], 38, 26), { fill: GREEN_D, z: z + 9 });
      S.save(); S.tr(A[2], A[3]); S.rot(A[4]); S.scale(0.56); S.tr(0, -126); for (const q of HAND.pieces(o.hand || 'claw', { z: z + 16, skin: SKIN, skin2: SKIN_D, kid: true })) S.piece(q.path, q); S.restore();
      S.save(); S.tr(A[2], A[3]); S.rot(A[4]); S.piece(P2((p) => p.roundRect(-31, -8, 62, 22, 7)), { fill: ORANGE, z: z + 27 }); S.restore();
    });
    // the head: her bunches come out under the hood
    both(S, () => { S.save(); S.tr(-10, 26); S.piece(shape(B.bunch, { seed: 77, step: 11 }), { fill: HAIR, z: z + 18, deco: hairLines(5, 46, [-220, -100, 130, 210]) }); S.piece(P2((p) => p.roundRect(-112, -70, 22, 34, 8)), { fill: '#8a3527', z: z + 22 }); S.restore(); });
    S.piece(shape(D.ring, { seed: 97, step: 15 }), { fill: GREEN, z: z + 24, deco: (g) => { g.strokeStyle = 'rgba(240,232,214,0.95)'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 46; i++) { const a = -2.35 + i / 46 * 4.7 - Math.PI / 2, r = 106 + (i % 2) * 11; const x = Math.cos(a) * r * 1.02, y = Math.sin(a) * r * 1.05 - 18; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
    S.piece(shape(D.face, { seed: 98, step: 13 }), { fill: SKIN, z: z + 28, deco: (g) => {
      g.fillStyle = 'rgba(196,72,52,0.30)'; for (const x of [-50, 50]) { g.beginPath(); g.ellipse(x * (1 + pf * 0.12), 32, 19 + pf * 7, 14 + pf * 6, 0, 0, 7); g.fill(); }
      for (const m of [-1, 1]) {
        g.fillStyle = '#f0e8d6'; g.beginPath(); g.ellipse(m * 33, -10, 16.5, 17.5 * (o.open ?? 1), 0, 0, 7); g.fill(); g.save(); g.clip();
        g.fillStyle = '#2a160e'; g.beginPath(); g.arc(m * 33 + lk[0] * 7, -9 + lk[1] * 8, 9.4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(m * 33 + lk[0] * 7 - 3.4, -13 + lk[1] * 8, 2.8, 0, 7); g.fill();
        g.fillStyle = SKIN_D; g.fillRect(m * 33 - 24, -34, 48, 12 + 9 * (1 - (o.open ?? 1))); g.restore();
        g.strokeStyle = '#2a160e'; g.lineCap = 'round'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(m * 33, -10, 17, 18 * (o.open ?? 1), 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
        g.strokeStyle = HAIR; g.lineWidth = 8; g.beginPath(); g.moveTo(m * 15, -36 + 9 * br); g.quadraticCurveTo(m * 32, -46 + 2 * br, m * 53, -38 - 5 * br); g.stroke(); }
      g.strokeStyle = '#8a5230'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(-9, 17); g.quadraticCurveTo(0, 25, 10, 16); g.stroke();
      g.fillStyle = 'rgba(120,66,36,0.55)'; for (const [x, y] of [[-26, 18], [-34, 24], [-20, 26], [27, 19], [35, 24], [20, 27]]) { g.beginPath(); g.arc(x, y, 1.9, 0, 7); g.fill(); }
      g.strokeStyle = '#6a2a1c'; g.lineWidth = 4.6; MOUTH[o.mouth || 'shut'](g); } });
    S.piece(shape(D.fringe, { seed: 99, step: 14 }), { fill: HAIR, z: z + 32, deco: hairLines(7, 40, [-90, -124, 180, 90]) });
    S.save(); S.tr(0, 182); S.scale(1.16); DAD.hood(S, { z: z + 36 }); S.restore();
  }
  // ------------------------------------------------------------------ her, face on, in her pyjamas. (0, 0) = between her eyes; her face is 176 wide
  /** o: { z, turn -1..1, look [x, y], open 0..1.4, brow -1 (worried)..1 (cross), mouth: 'shut'|'o'|'grin'|'worry'|'roar', tilt, hat: 'colander'|'hood'|null, hatY, hatA, bunch [left, right] rad, body, arms: [[elbow x, y, hand x, y, rad, pose] left, right] } */
  function front(S, o = {}) {
    const K = DRAGON.K, T = DAD.T, z = o.z ?? 190, tn = o.turn ?? 0, lk = o.look || [0, 0], bn = o.bunch || [0, 0], op = o.open ?? 1, b = o.brow ?? 0;
    if (o.body !== false) { S.piece(shape(B.coat, { seed: 75, step: 24 }), { fill: PJ, z: z - 8, deco: (g) => { stars(g); g.fillStyle = 'rgba(30,22,10,0.30)'; for (const L of [[[-150, 240], [-96, 300], [-120, 520], [-176, 560]], [[150, 240], [104, 320], [128, 560], [178, 540]]]) { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); } } }); S.piece(shape('M -64 112 C -40 140 40 140 64 112 L 74 138 C 44 170 -44 170 -74 138 Z', { seed: 79, step: 14 }), { fill: PJ_D, z: z - 5 }); }
    for (const [m, A] of [[-1, o.arms?.[0]], [1, o.arms?.[1]]]) if (A) { S.piece(arm(m * 116, 178, A[0], A[1], A[2], A[3], 42, 27), { fill: PJ_D, z: z + (A[6] ?? 6), deco: stars }); S.save(); S.tr(A[2], A[3]); S.rot(A[4] ?? 0); S.scale(m * 0.60, 0.60); S.tr(0, -128); for (const q of HAND.pieces(A[5] || 'rest', { z: z + (A[6] ?? 6) + 3, skin: SKIN, skin2: SKIN_D, kid: true, bare: true })) S.piece(q.path, q); S.restore(); }
    S.save(); S.tr(0, 90); S.rot(o.tilt ?? 0); S.tr(0, -90);
    S.piece(shape('M -34 70 L 34 70 L 42 138 L -42 138 Z', { seed: 76 }), { fill: SKIN_D, z: z - 3 });
    if (o.bunches !== false) for (const m of [-1, 1]) { S.save(); S.tr(m * 86 - tn * 9, -46); S.rot(bn[m > 0 ? 1 : 0]); S.scale(m < 0 ? 1 : -1, 1); S.piece(shape(K.bunch, { seed: 234, step: 22, jit: 0.8 }), { fill: HAIR, z: z + 1, deco: DAD.hatch(50, 'rgba(150,122,100,0.50)', 60, [-130, -20, 130, 190], 40, 1.62, 0.35, 2.2) }); S.save(); S.tr(-6, 2); S.rot(0.3); S.scale(0.74); PROPS.bow(S, { z: z + 7 }); S.restore(); S.restore(); }
    const pf = o.puff ?? 0; S.save(); S.tr(0, 30); S.scale(1 + 0.045 * pf, 1 + 0.010 * pf); S.tr(0, -30); S.piece(shape(K.face, { seed: 250, step: 14, jit: 0.4 }), { fill: SKIN, z: z + 4, deco: (g) => {
      const soft = (x, y, a, c, d) => { const q = g.createRadialGradient(x, y, 0, x, y, a); q.addColorStop(0, d); q.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(x, y); g.scale(1, c / a); g.translate(-x, -y); g.fillStyle = q; g.fillRect(x - a, y - a, a * 2, a * 2); g.restore(); }; g.translate(tn * 15, 0);
      soft(0, -10, 80, 90, 'rgba(206,154,112,0.55)'); for (const m of [-1, 1]) { soft(m * 54, 26, 34, 26, 'rgba(188,70,50,0.62)'); if (pf > 0.02) soft(m * 60, 44, 30, 26, `rgba(214,150,110,${0.55 * pf})`); } if (o.close) { g.strokeStyle = 'rgba(96,46,28,0.42)'; g.lineWidth = 2.4; g.lineCap = 'round'; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * 20, -1); g.quadraticCurveTo(m * 38, 9, m * 56, -2); g.stroke(); } }
      for (const m of [-1, 1]) { const w = 1 - Math.max(0, m * tn) * 0.16; g.save(); g.translate(m * 38, -16); g.scale(w, 1); const e = Math.max(0.001, op);
        if (op < 0.08) { g.strokeStyle = '#1f1210'; g.lineCap = 'round'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(-23, 2); g.quadraticCurveTo(0, 13, 23, 2); g.stroke(); }
        else { g.fillStyle = '#efe5cf'; g.beginPath(); g.moveTo(-24, 2); g.bezierCurveTo(-16, -22 * e, 14, -24 * e, 24, -1); g.bezierCurveTo(16, 20 * Math.min(1, e), -12, 20 * Math.min(1, e), -24, 2); g.fill(); g.save(); g.clip(); g.fillStyle = '#2a160d'; g.beginPath(); g.arc(lk[0] * 9, -1 + lk[1] * 8, 12.4, 0, 7); g.fill(); g.fillStyle = '#0c0605'; g.beginPath(); g.arc(lk[0] * 9, -1 + lk[1] * 8, 6.8, 0, 7); g.fill(); g.restore(); g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(lk[0] * 9 - 4.4, -6 + lk[1] * 8, 3.6, 0, 7); g.fill(); g.strokeStyle = '#1f1210'; g.lineCap = 'round'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(-25, 2); g.bezierCurveTo(-16, -23 * e, 14, -25 * e, 26, -2); g.stroke(); if (o.close) { g.lineWidth = 2.6; for (const q of [0.55, 0.78, 0.98]) { const X = m * lerp(-25, 26, q), Y = -18 * e * Math.sin(Math.PI * Math.min(0.99, q)) + (q > 0.9 ? -1 : 0); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + m * 6, Y - 6); g.stroke(); } g.fillStyle = 'rgba(255,214,150,0.55)'; g.beginPath(); g.ellipse(lk[0] * 9 + 1, 7 + lk[1] * 7, 6, 2.6, 0, 0, 7); g.fill(); } }
        g.lineWidth = 6.4; g.strokeStyle = '#2b1a13'; g.beginPath(); g.moveTo(-m * 21, -31 - 5 * (op - 1) * 2 + 9 * b); g.quadraticCurveTo(m * 2, -41 - 6 * (op - 1) * 2 + 1 * b, m * 26, -33 - 5 * (op - 1) * 2 - 6 * b); g.stroke(); g.restore(); }
      g.translate(tn * 6, 0); g.strokeStyle = 'rgba(110,54,32,0.85)'; g.lineWidth = 4.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9, 20); g.quadraticCurveTo(0, 28, 10, 19); g.stroke(); g.fillStyle = 'rgba(224,176,134,0.7)'; g.beginPath(); g.ellipse(-1, 11, 6, 5, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(110,56,32,0.62)'; for (const [x, y] of [[-34, 20], [-46, 26], [-26, 27], [-57, 19], [36, 21], [47, 27], [27, 28], [58, 19], [-40, 34], [42, 35]]) { g.beginPath(); g.arc(x, y, 2.1, 0, 7); g.fill(); }
      const M = o.mouth || 'shut'; g.strokeStyle = '#4a1f16'; g.lineWidth = 5;
      if (M === 'grin') { g.fillStyle = '#3a0f0b'; g.beginPath(); g.moveTo(-32, 46); g.quadraticCurveTo(0, 58, 32, 45); g.quadraticCurveTo(24, 78, 0, 80); g.quadraticCurveTo(-24, 78, -32, 46); g.fill(); g.fillStyle = '#f0e6d0'; g.fillRect(-23, 50, 14, 10); g.fillRect(4, 52, 11, 10); g.fillRect(17, 50, 8, 8); }
      else if (M === 'roar') { g.fillStyle = '#260907'; g.beginPath(); g.moveTo(-31, 42); g.quadraticCurveTo(0, 32, 31, 42); g.quadraticCurveTo(30, 88, 0, 92); g.quadraticCurveTo(-30, 88, -31, 42); g.fill(); g.fillStyle = '#8c4037'; g.beginPath(); g.ellipse(0, 82, 17, 8, 0, 0, 7); g.fill(); g.fillStyle = '#e8dfca'; g.fillRect(-20, 39, 11, 10); g.fillRect(8, 38, 11, 10); }
      else if (M === 'o') { const q = o.oh ?? 1; g.fillStyle = '#3a130d'; g.beginPath(); g.ellipse(0, 57, 9 * (0.55 + 0.45 * q), 10 * q, 0, 0, 7); g.fill(); if (o.close) { g.strokeStyle = 'rgba(150,70,52,0.8)'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(0, 57, 9 * (0.55 + 0.45 * q) + 3, 10 * q + 3, 0, 0, 7); g.stroke(); } }
      else if (M === 'soft') { g.beginPath(); g.moveTo(-17, 53); g.quadraticCurveTo(0, 65, 17, 52); g.stroke(); g.lineWidth = 3; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * 19, 47); g.quadraticCurveTo(m * 23, 51, m * 20, 56); g.stroke(); } }
      else { g.beginPath(); if (M === 'worry') { g.moveTo(-17, 58); g.quadraticCurveTo(-6, 50, 2, 56); g.quadraticCurveTo(10, 61, 17, 55); } else { g.moveTo(-17, 54); g.quadraticCurveTo(0, 58, 18, 53); } g.stroke(); } } }); S.restore();
    S.save(); S.tr(tn * 5, 0); S.piece(shape(K.fringe, { seed: 251, step: 40, jit: 0.8 }), { fill: HAIR, z: z + 8, deco: DAD.hatch(51, 'rgba(140,114,94,0.5)', 50, [-96, -130, 192, 90], 26, 1.5, 0.7, 2.2) }); S.restore();
    if (o.hat) hat(S, o.hat, { z: z + 14, y: o.hatY, a: o.hatA, x: tn * 5 });
    S.restore();
  }
  // the hats that change heads: each around her own (0, 0)
  function hat(S, k, o = {}) { S.save(); S.tr(o.x ?? 0, (o.y ?? 0) - 60); S.rot(o.a ?? 0); S.tr(0, 60); if (k === 'colander') { S.tr(0, -34); S.scale(0.97); colander(S, { z: o.z }); } else { S.tr(0, 182); S.scale(1.16); DAD.hood(S, { z: o.z }); } S.restore(); }
  window.GIRL = { front, hat, dragon, back, colander, torch, spoon, fist, arm, stars, SKIN, SKIN_D, HAIR, PJ, PJ_D, both, flip };
})();
