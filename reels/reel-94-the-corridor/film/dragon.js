// dragon.js — Friday. Her, in the finished costume, in profile, facing left: her face is inside the dragon's open mouth.
// The head is the beast's own (SHADOW.BST), so her outline on the wall IS the thing from her bedroom.
// Units: the beast's. (0, 0) = the root of her neck, 1 unit = 1/13 cm: she's about 1,350 tall under the hood.
(() => {
  const C = window.C, { lerp, clamp } = C, { shape } = PAPER, { T, hatch, felt } = DAD, { P2 } = PROPS, SKIN = '#a8734f', SKIN_D = '#7d4f34', D2R = Math.PI / 180;
  const B = {
    face: (j) => `M 10 -312 C -50 -316 -104 -306 -120 -284 C -128 -262 -124 -248 -130 -234 L -156 -206 C -154 -196 -142 -192 -130 -192 L -136 -181 L -124 -174 L -72 -168 L ${-104 + j * 10} ${-150 + j * 34} L ${-112 + j * 14} ${-138 + j * 36} C ${-120 + j * 16} ${-122 + j * 38} ${-108 + j * 18} ${-100 + j * 34} ${-82 + j * 10} ${-96 + j * 30} C -40 ${-92 + j * 16} 0 -110 20 -140 Z`,
    ruff: 'M 60 -170 C 10 -150 -40 -116 -92 -104 L -132 -112 L -120 -82 L -166 -78 L -138 -50 L -178 -30 L -136 -14 L -158 24 L -112 20 L -112 62 L -70 36 L -48 80 L -14 40 L 22 78 L 44 34 L 92 52 L 100 6 L 146 0 L 128 -44 L 164 -76 L 128 -100 L 150 -140 L 104 -150 Z',
    bunch: 'M 96 -210 C 150 -236 214 -206 236 -140 C 254 -76 244 10 218 92 C 212 60 206 44 198 24 C 194 62 184 96 168 128 C 166 90 160 66 152 40 C 146 60 138 74 126 86 C 126 20 122 -70 96 -130 Z',
    torso: 'M -70 10 C -140 60 -176 150 -168 270 C -160 390 -120 470 -96 560 L 118 580 C 150 470 168 370 158 250 C 150 140 126 60 84 4 Z',
    belly: 'M -104 70 C -164 140 -176 250 -160 340 C -150 420 -120 480 -100 540 L -26 548 C -50 440 -66 330 -56 220 C -50 150 -40 100 -30 60 Z',
    wing: 'M 0 0 C -60 -120 -170 -260 -330 -390 L -326 -300 L -372 -306 L -362 -214 L -430 -198 L -396 -120 L -470 -80 L -414 -30 L -462 50 L -380 70 L -390 150 C -260 150 -110 110 0 60 Z',
    shoe: 'M -96 40 C -108 4 -84 -22 -40 -28 L 30 -40 C 52 -30 58 4 54 40 Z',
  };
  const limb = (P, w) => P2((p) => {                      // shoulder → elbow → wrist (or hip → knee → ankle), cut with a bend
    const n = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(2, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
    const L = [0, 1, 2].map((i) => { const q = n(i); return [P[i][0] + q[0] * w[i], P[i][1] + q[1] * w[i]]; }), R = [0, 1, 2].map((i) => { const q = n(i); return [P[i][0] - q[0] * w[i], P[i][1] - q[1] * w[i]]; });
    p.moveTo(...L[0]); p.quadraticCurveTo(L[1][0] * 1.0, L[1][1], ...L[2]); p.lineTo(...R[2]); p.quadraticCurveTo(R[1][0], R[1][1], ...R[0]); p.closePath();
  });
  const scales = (box) => (g) => { felt(45)(g); g.fillStyle = 'rgba(150,180,110,0.16)'; for (let j = 0; j < box[3] / 34; j++) for (let i = 0; i < box[2] / 40; i++) { const x = box[0] + i * 40 + (j % 2) * 20, y = box[1] + j * 34; g.beginPath(); g.arc(x, y, 14, 0.15, 3); g.arc(x, y - 7, 14, 3, 0.15, true); g.fill(); } };
  const DEF = { roar: 1, far: [[-96, 112], [-270, 196], [-404, 62]], near: [[104, 110], [318, 96], [430, -128]], farA: -0.92, nearA: 0.34, wingF: 0.34, wingN: -0.20, wings: 1, lean: 0, head: 0 };
  /** o: { z, roar 0..1 (her mouth), far / near: [shoulder, elbow, wrist], farA / nearA (hand, rad), wings 0..1, lean, head (rad), puff } */
  function draw(S, o = {}) {
    o = { ...DEF, ...o }; const z = o.z ?? 80, m = S.mask;
    // the tail, going up behind her
    const tail = 'M 60 470 C 160 560 300 640 420 600 C 520 560 560 440 530 330 C 512 420 470 486 400 496 C 310 506 220 440 130 370 Z';
    for (const [x, y, r, k] of [[236, 498, 0.62, 1], [330, 516, 0.18, 1], [420, 490, -0.42, 0.9], [486, 426, -1.0, 0.75], [520, 350, -1.3, 0.55]]) { S.save(); S.tr(x, y); S.rot(r); S.scale(k * 1.1); S.piece(shape('M -30 10 L 2 -62 L 30 10 Z', { seed: 201 }), { fill: T.rust, z: z - 32 }); S.restore(); }
    S.piece(shape(tail, { seed: 202, step: 30 }), { fill: T.moss2, z: z - 28, deco: scales([60, 330, 520, 300]) });
    // wings: ragged canvas on ribs
    for (const [sx, sy, k, a, zz] of [[40, 96, 1.16, o.wingF, z - 44], [70, 150, 1.0, o.wingN, z - 36]]) { S.save(); S.tr(sx, sy); S.scale(-k * (0.30 + 0.95 * o.wings), 1.22 * k); S.rot(a); S.piece(shape(B.wing, { seed: 203, step: 40, jit: 1.6 }), { fill: k > 1 ? '#5f2c15' : '#8c421f', z: zz, deco: (g) => { hatch(46, 'rgba(226,160,100,0.22)', 240, [-480, -400, 500, 580], 34, 0.8, 1, 2.4)(g); g.strokeStyle = T.moss2; g.lineCap = 'round'; for (const [x, y, w] of [[-328, -384, 15], [-428, -196, 13], [-466, -76, 12], [-460, 52, 11], [-386, 146, 10]]) { g.lineWidth = w; g.beginPath(); g.moveTo(-6, 26); g.quadraticCurveTo(x * 0.5, y * 0.5 - 40, x, y); g.stroke(); } g.strokeStyle = 'rgba(228,220,200,0.62)'; g.lineWidth = 5; g.setLineDash([18, 16]); g.beginPath(); g.moveTo(-30, -20); g.quadraticCurveTo(-170, -210, -312, -352); g.stroke(); g.setLineDash([]); } }); S.restore(); }
    const arm = (P, a, zz, dark) => { S.piece(limb(P, [58, 46, 34]), { fill: dark ? T.moss2 : T.moss, z: zz, deco: scales([-520, -260, 1100, 520]) }); S.save(); S.tr(...P[2]); S.rot(a); S.scale(P[2][0] < 0 ? -0.86 : 0.86, 0.86); S.tr(0, -128); for (const q of HAND.pieces('claw', { z: zz + 6, skin: SKIN, skin2: SKIN_D, kid: true })) S.piece(q.path, q); S.restore(); S.save(); S.tr(...P[2]); S.rot(a); S.piece(P2((p) => p.roundRect(-46, -14, 92, 34, 9)), { fill: T.rust, z: zz + 17 }); S.restore(); };
    arm(o.far, o.farA, z - 12, true);
    // a lunge: front knee bent, back leg long
    const leg = (P, zz, dark, flip) => { S.piece(limb(P, [92, 66, 46]), { fill: dark ? T.moss2 : T.moss, z: zz, deco: scales([-420, 460, 900, 800]) }); S.save(); S.tr(P[2][0] - 6, P[2][1] + 26); S.scale(1.15); S.piece(shape(B.shoe, { seed: 204, step: 18 }), { fill: '#7a2c22', z: zz + 5, deco: (g) => { g.fillStyle = T.felt; g.fillRect(-120, 20, 200, 24); g.strokeStyle = T.felt; g.lineWidth = 5; for (const x of [-52, -32, -12]) { g.beginPath(); g.moveTo(x, -24); g.lineTo(x + 16, -8); g.stroke(); } } }); S.restore(); };
    leg([[70, 560], [176, 806], [232, 1030]], z - 8, true); leg([[-30, 556], [-176, 756], [-160, 1030]], z + 4, false);
    S.save(); S.rot(o.lean);
    S.piece(shape(B.torso, { seed: 205, step: 28 }), { fill: T.moss, z: z + 8, deco: scales([-190, 0, 380, 620]) });
    S.piece(shape(B.belly, { seed: 206, step: 24 }), { fill: '#a8763a', z: z + 13, deco: (g) => { g.strokeStyle = 'rgba(60,30,8,0.6)'; g.lineWidth = 7; for (let y = 100; y < 560; y += 50) { g.beginPath(); g.moveTo(-190, y + 14); g.quadraticCurveTo(-110, y + 26, -20, y - 8); g.stroke(); } g.strokeStyle = 'rgba(228,220,200,0.8)'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 34; i++) { const t = i / 33, x = lerp(-30, -30, t) - 26 * Math.sin(t * 3.1) + (i % 2) * 13, y = lerp(66, 540, t); i ? g.lineTo(x - 6, y) : g.moveTo(x - 6, y); } g.stroke(); } });
    arm(o.near, o.nearA, z + 18, false);
    S.piece(shape(B.bunch, { seed: 207, step: 18, jit: 1 }), { fill: T.hair, z: z + 26, deco: hatch(47, 'rgba(130,106,88,0.5)', 60, [90, -230, 160, 300], 50, 1.5, 0.4, 3) });
    S.piece(shape(B.ruff, { seed: 208, step: 40, jit: 1.6 }), { fill: T.hair2, z: z + 24, deco: hatch(48, 'rgba(150,120,98,0.5)', 130, [-180, -170, 350, 250], 34, 1.4, 1.4, 2.6) });
    // the head, thrown back a little when she roars
    S.save(); S.rot(o.head);
    const j = clamp(o.roar);
    S.piece(shape(B.face(j), { seed: 209, step: 12, jit: 0.4 }), { fill: SKIN, z: z + 34, deco: (g) => {
      g.fillStyle = 'rgba(70,34,20,0.35)'; g.beginPath(); g.moveTo(10, -312); g.lineTo(-30, -300); g.lineTo(-52, -200); g.lineTo(-20, -120); g.lineTo(20, -140); g.fill();
      g.fillStyle = 'rgba(150,62,44,0.40)'; g.beginPath(); g.ellipse(-66, -200, 24, 17, 0.2, 0, 7); g.fill();
      g.fillStyle = '#2c0b09'; g.beginPath(); g.moveTo(-126, -178); g.lineTo(-62, -176); g.quadraticCurveTo(-50, -160 + j * 14, -66, -146 + j * 26); g.lineTo(-106 + j * 10, -146 + j * 32); g.closePath(); g.fill(); g.fillStyle = '#8c4037'; g.beginPath(); g.ellipse(-80, -144 + j * 26, 20, 7, 0.1, 0, 7); g.fill(); g.fillStyle = '#e4dcc8'; g.fillRect(-122, -179, 15, 9); g.fillRect(-102, -178, 13, 8);
      // an eye that means it, half under the hood
      g.fillStyle = '#ded3bd'; g.beginPath(); g.moveTo(-112, -242); g.quadraticCurveTo(-98, -262, -74, -252); g.quadraticCurveTo(-86, -234, -112, -242); g.fill(); g.fillStyle = '#170d09'; g.beginPath(); g.arc(-100, -248, 8, 0, 7); g.fill(); g.fillStyle = '#efe6d4'; g.beginPath(); g.arc(-103, -251, 2.4, 0, 7); g.fill(); g.strokeStyle = '#1f1210'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-114, -246); g.quadraticCurveTo(-98, -266, -72, -254); g.stroke(); g.lineWidth = 11; g.strokeStyle = T.hair; g.beginPath(); g.moveTo(-122, -262); g.lineTo(-74, -284); g.stroke();
    } });
    const horn = (d, sd, zz) => S.piece(shape(d, { seed: sd, step: 15 }), { fill: T.bone, z: zz, deco: (g) => { g.strokeStyle = 'rgba(70,50,24,0.6)'; g.lineWidth = 6; for (let y = -400; y > -700; y -= 24) { g.beginPath(); g.moveTo(-60, y + 26); g.quadraticCurveTo(110, y - 6, 330, y - 60); g.stroke(); } } });
    horn(SHADOW.BST.hornFar, 53, z + 28); horn(SHADOW.BST.hornNear, 54, z + 48);
    // the hood: the beast's skull, open where her face is
    S.piece(shape('M 150 -40 L 176 -96 L 152 -120 L 200 -168 L 158 -190 L 212 -244 L 160 -262 L 204 -322 L 146 -322 L 160 -372 L 112 -372 L 112 -424 L 74 -392 L 58 -446 L 26 -402 L 2 -444 L -24 -398 C -70 -400 -112 -388 -150 -386 C -186 -396 -222 -388 -240 -362 C -250 -344 -246 -328 -234 -320 L -96 -300 C -40 -300 -8 -286 2 -250 C 14 -200 2 -150 -20 -120 L -30 -60 L 40 -20 Z', { seed: 210, step: 16, jit: 0.6 }), { fill: T.moss3, z: z + 42, deco: (g) => { scales([-240, -440, 460, 420])(g); g.fillStyle = 'rgba(10,20,4,0.35)'; g.beginPath(); g.moveTo(-234, -322); g.lineTo(-96, -302); g.quadraticCurveTo(-8, -300, 4, -240); g.lineTo(-10, -270); g.quadraticCurveTo(-60, -322, -234, -340); g.fill(); g.strokeStyle = 'rgba(228,220,200,0.85)'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 24; i++) { const t = i / 23, x = lerp(24, 6, t) + 26 * Math.sin(t * 3.1) + (i % 2) * 14, y = lerp(-300, -90, t); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#10180a'; g.beginPath(); g.ellipse(-222, -358, 9, 13, 0.7, 0, 7); g.fill(); } });
    for (const [x, y, k] of [[132, -400, 1], [76, -420, 1], [18, -422, 0.95], [178, -346, 0.9], [196, -276, 0.85]]) { S.save(); S.tr(x, y + 14); S.rot((x - 40) / 210); S.scale(k); S.piece(shape('M -20 10 L 0 -48 L 20 10 Z', { seed: 211 }), { fill: T.rust, z: z + 40 }); S.restore(); }
    for (let i = 0; i < 8; i++) { S.save(); S.tr(-226 + i * 18, -320 + i * 2.6); S.piece(shape(`M -9 -4 L 9 -4 L 0 ${30 - i} Z`, { seed: 212 + i, jit: 0.8 }), { fill: T.felt, z: z + 38 }); S.restore(); }
    if (!m) S.piece(shape(SHADOW.BST.slit, { seed: 56, step: 8, jit: 0.3 }), { fill: '#0b0905', z: z + 36 });
    else if (o.eye) { S.a.save(); S.a.globalCompositeOperation = 'destination-out'; S.a.translate(-64, -356); S.a.rotate(0.16); S.a.scale(1.15, 1.2 * o.eye); S.a.translate(64, 356); S.a.fill(shape(SHADOW.BST.slit, { seed: 56, step: 8, jit: 0.3 })); S.a.restore(); }
    S.restore(); S.restore();
  }
  // ------------------------------------------------------------------ close to: her own face in the dragon's mouth, both bunches out
  // Units: her face is 164 wide, (0, 0) = between her eyes. The hood is the beast's head at 1.15
  const G1 = '#3b5327', G2 = '#2c4019', G3 = '#455f2f', OCH = '#80582a';
  const K = {
    // a round, seven-year-old's face
    face: 'M -88 -14 C -92 -70 -56 -114 0 -116 C 56 -114 92 -70 88 -14 C 90 22 80 52 56 74 C 36 92 18 98 0 98 C -18 98 -36 92 -56 74 C -80 52 -90 22 -88 -14 Z',
    fringe: 'M -92 -10 L -96 -74 L -62 -120 L 0 -134 L 62 -120 L 96 -74 L 92 -10 L 80 -36 L 62 -70 L 44 -48 L 24 -82 L 0 -60 L -22 -84 L -42 -50 L -62 -72 L -80 -36 Z',
    jaw: 'M -196 74 L -176 60 L -120 92 L -60 112 L 0 118 L 60 112 L 104 88 L 128 60 L 142 96 L 120 150 L 62 184 L 0 196 L -74 184 L -140 150 Z',
    // a bunch, from the bobble at her temple: up a little, over, and down past her shoulder
    bunch: 'M 0 0 C -26 -30 -74 -34 -100 -4 C -128 34 -132 96 -122 156 L -112 196 L -100 172 L -92 214 L -76 184 L -60 222 L -48 180 L -30 200 L -28 150 C -22 104 -14 56 0 0 Z',
    chest: 'M -92 168 L -190 206 L -214 300 L -206 470 L -190 820 L 190 820 L 206 470 L 214 300 L 190 206 L 92 168 Z',
    belly: 'M -86 236 L 0 220 L 86 236 L 104 380 L 96 560 L 84 820 L -84 820 L -96 560 L -104 380 Z',
    wing: 'M -120 250 C -200 90 -330 -120 -500 -260 L -494 -168 L -546 -176 L -530 -76 L -604 -60 L -560 24 L -630 74 L -566 122 L -600 210 L -510 226 C -390 300 -230 310 -120 300 Z',
  };
  const plane = (g, col, pts) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  // the hood, in profile, facing left. In the beast's units, round the root of the neck
  function hoodSide(S, z) {
    const T = { ...DAD.T, moss: G1, moss2: G2, moss3: G3 };
    const horn = (d, sd, zz) => S.piece(shape(d, { seed: sd, step: 15 }), { fill: T.bone, z: zz, deco: (g) => { g.strokeStyle = 'rgba(70,50,24,0.62)'; g.lineWidth = 4.4; for (let y = -390; y > -720; y -= 17) { g.beginPath(); g.moveTo(-60, y + 26); g.quadraticCurveTo(110, y - 6, 330, y - 60); g.stroke(); } g.fillStyle = 'rgba(60,40,16,0.26)'; g.fillRect(60, -760, 300, 180); } });
      horn(SHADOW.BST.hornFar, 53, z + 30); for (const [x, y, k] of [[132, -400, 1], [76, -420, 1], [18, -422, 0.95], [178, -346, 0.9], [196, -276, 0.85]]) { S.save(); S.tr(x, y + 14); S.rot((x - 40) / 210); S.scale(k); S.piece(shape('M -20 10 L 0 -48 L 20 10 Z', { seed: 211 }), { fill: T.rust, z: z + 34 }); S.restore(); }
      for (let i = 0; i < 9; i++) { S.save(); S.tr(-228 + i * 19, -322 + i * 2.4); S.piece(shape(`M -9 -4 L 9 -4 L 0 ${29 - i} Z`, { seed: 212 + i, jit: 0.8 }), { fill: T.felt, z: z + 35 }); S.restore(); }
      S.piece(shape('M 60 -30 L 150 -40 L 176 -96 L 152 -120 L 200 -168 L 158 -190 L 212 -244 L 160 -262 L 204 -322 L 146 -322 L 160 -372 L 112 -372 L 112 -424 L 74 -392 L 58 -446 L 26 -402 L 2 -444 L -24 -398 C -70 -400 -112 -388 -150 -386 C -186 -396 -222 -388 -240 -362 C -250 -344 -246 -328 -234 -320 L -96 -300 C -40 -302 -6 -286 6 -250 C 20 -200 16 -150 6 -112 Z', { seed: 210, step: 16, jit: 0.6 }), { fill: T.moss3, z: z + 40, deco: (g) => { scales([-240, -440, 460, 420])(g); g.fillStyle = 'rgba(10,20,4,0.34)'; g.beginPath(); g.moveTo(-234, -322); g.lineTo(-96, -302); g.quadraticCurveTo(-8, -300, 8, -240); g.lineTo(-10, -270); g.quadraticCurveTo(-60, -322, -234, -342); g.fill(); g.strokeStyle = 'rgba(228,220,200,0.9)'; g.lineWidth = 4.4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 26; i++) { const t = i / 25, x = lerp(30, 30, t) + 14 * Math.sin(t * 3.1) + (i % 2) * 14, y = lerp(-296, -84, t); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#10180a'; g.beginPath(); g.ellipse(-222, -358, 9, 13, 0.7, 0, 7); g.fill(); g.strokeStyle = 'rgba(10,20,4,0.6)'; g.lineWidth = 5; g.lineCap = 'round'; for (const [a, b, c, d] of [[-196, -384, -188, -350], [-168, -386, -160, -346], [-140, -386, -132, -344]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 14, (b + d) / 2, c, d); g.stroke(); } } });
      S.piece(shape(SHADOW.BST.slit, { seed: 56, step: 8, jit: 0.3 }), { fill: '#0b0905', z: z + 36 }); horn(SHADOW.BST.hornNear, 54, z + 46);
  }
  /** o: { z, roar 0..1, brow 0..1, look [x, y], arms: [elbow x, y, hand x, y, hand rad] (right; mirrored), armsL, wings } */
  function bust(S, o = {}) {
    const T = { ...DAD.T, moss: G1, moss2: G2, moss3: G3 };
    const z = o.z ?? 96, j = clamp(o.roar ?? 1), lk = o.look || [0, 0], two = (f) => { f(1); S.save(); S.scale(-1, 1); f(-1); S.restore(); };
    const bend = (f) => { if (!o.bend) return f(); S.save(); S.tr(0, 610); S.rot(o.bend); S.tr(0, -610); f(); S.restore(); };
    if (o.wings !== 0) bend(() => two((d) => { S.save(); S.scale(o.wings ?? 1, 1); S.piece(shape(K.wing, { seed: 231, step: 40, jit: 1.4 }), { fill: '#6e3217', z: z - 42, deco: (g) => { hatch(49, 'rgba(226,160,100,0.20)', 260, [-640, -270, 540, 580], 34, 0.8, 1, 2.2)(g); g.strokeStyle = T.moss2; g.lineCap = 'round'; for (const [x, y, w] of [[-496, -254, 15], [-540, -168, 13], [-598, -54, 12], [-624, 78, 11], [-596, 206, 10]]) { g.lineWidth = w; g.beginPath(); g.moveTo(-124, 270); g.quadraticCurveTo((x - 124) / 2 + 20, (y + 270) / 2 - 60, x, y); g.stroke(); } g.strokeStyle = 'rgba(228,220,200,0.6)'; g.lineWidth = 4; g.setLineDash([14, 13]); g.beginPath(); g.moveTo(-150, 210); g.quadraticCurveTo(-270, -20, -478, -224); g.stroke(); g.setLineDash([]); } }); S.restore(); }));
    if (o.full) { if (o.bend) { S.save(); S.tr(120, 620); S.rot(-o.bend * 0.55); S.tr(-120, -620); }                                        // all of her: tail, two legs planted wide, red trainers
      for (const [x, y, r, k] of [[250, 640, 0.5, 1], [340, 668, 0.15, 0.95], [424, 646, -0.4, 0.85], [484, 588, -0.95, 0.72]]) { S.save(); S.tr(x, y); S.rot(r); S.scale(k * 1.05); S.piece(shape('M -30 10 L 2 -62 L 30 10 Z', { seed: 201 }), { fill: T.rust, z: z - 32 }); S.restore(); }
      S.piece(shape('M 90 560 C 180 680 320 760 430 716 C 520 676 556 560 526 456 C 506 540 466 604 398 612 C 310 620 220 560 140 480 Z', { seed: 202, step: 30 }), { fill: T.moss2, z: z - 28, deco: scales([60, 440, 520, 320]) }); if (o.bend) S.restore();
      two(() => { S.piece(limb([[84, 600], [150, 780], [142, 950]], [104, 84, 60]), { fill: T.moss, z: z - 16, deco: scales([0, 560, 280, 420]) }); S.save(); S.tr(150, 972); S.scale(-1.3, 1.3); S.piece(shape(B.shoe, { seed: 204, step: 18 }), { fill: '#8a3022', z: z - 8, deco: (g) => { g.fillStyle = T.felt; g.fillRect(-120, 20, 200, 24); } }); S.restore(); });
    }
    if (o.bend) { S.save(); S.tr(0, 610); S.rot(o.bend); S.tr(0, -610); }
    S.piece(shape(o.full ? 'M -92 168 L -190 206 L -214 300 L -204 470 L -192 640 L 0 676 L 192 640 L 204 470 L 214 300 L 190 206 L 92 168 Z' : K.chest, { seed: 232, step: 34 }), { fill: T.moss, z: z - 12, deco: scales([-230, 160, 460, 680]) });
    S.piece(shape(o.full ? 'M -86 236 L 0 220 L 86 236 L 104 380 L 92 560 L 0 610 L -92 560 L -104 380 Z' : K.belly, { seed: 233, step: 34 }), { fill: OCH, z: z - 6, deco: (g) => { g.strokeStyle = 'rgba(40,20,6,0.6)'; g.lineWidth = 6; for (let y = 262; y < 830; y += 46) { g.beginPath(); g.moveTo(-120, y); g.quadraticCurveTo(0, y + 18, 120, y); g.stroke(); } g.strokeStyle = 'rgba(228,220,200,0.85)'; g.lineWidth = 4.4; g.lineJoin = 'round'; for (const m of [-1, 1]) { g.beginPath(); for (let i = 0; i < (o.full ? 24 : 44); i++) { const y = 244 + i * 13.4, x = m * (76 + 18 * Math.sin((y - 236) / 590 * 3.1)) + (i % 2 ? 6 : -6); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } } });
    const arms = (zz) => two((d) => {
      const z = zz, A = (d < 0 && o.armsL) || o.arms || [316, 322, 330, 62, 0.10];
      S.piece(limb([[150, 236], [A[0], A[1]], [A[2], A[3]]], [58, 44, 27]), { fill: T.moss, z: z - 2, deco: scales([60, 0, 420, 420]) });
      S.save(); S.tr(A[2], A[3]); S.rot(A[4]); S.scale(o.hs ?? 0.74); S.tr(0, -138); for (const q of HAND.pieces(o.pose || 'claw', { z: z + 8, skin: SKIN, skin2: SKIN_D, kid: true })) S.piece(q.path, q); S.restore();
      S.save(); S.tr(A[2], A[3]); S.rot(A[4]); S.piece(P2((p) => p.roundRect(-37, -8, 74, 24, 7)), { fill: T.rust, z: z + 20, deco: (g) => { g.strokeStyle = 'rgba(228,220,200,0.7)'; g.lineWidth = 3; g.setLineDash([8, 7]); g.beginPath(); g.moveTo(-37, 10); g.lineTo(37, 10); g.stroke(); g.setLineDash([]); } }); S.restore();
    });
    if (!o.armsTop) arms(z);
    // her two bunches: they start at her own head, inside the hood, and come out past the dragon's cheek
    const ba = o.bunchA || [0, 0], yaw = o.yaw ?? 1, hang = -(o.bend ?? 0), bunch = (x, y, m, r, zz) => { S.save(); S.tr(x, y); S.scale(m, 1); S.rot(r + (m > 0 ? ba[0] + hang : -ba[1] - hang)); S.piece(shape(K.bunch, { seed: 234, step: 26, jit: 0.8 }), { fill: T.hair, z: zz, deco: hatch(50, 'rgba(150,122,100,0.55)', 60, [-130, -20, 130, 190], 40, 1.62, 0.35, 2.2) }); S.save(); S.tr(-6, 2); S.rot(0.3); S.scale(0.70); PROPS.bow(S, { z: zz + 6 }); S.restore(); S.restore(); };
    S.piece(shape('M -40 70 L 40 70 L 52 190 L -52 190 Z', { seed: 239 }), { fill: SKIN_D, z: z + 8 });
    for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1; S.save(); S.tr(u * 150, 176 - 26 * u * u); S.rot(u * 0.9); S.piece(shape('M -20 16 L 0 -40 L 20 16 Z', { seed: 240 + i, jit: 0.8 }), { fill: '#22330f', z: z + 12 }); S.restore(); }
    S.piece(shape('M -172 146 C -120 196 -60 214 0 216 C 60 214 120 196 172 146 L 186 190 C 130 240 60 262 0 264 C -60 262 -130 240 -186 190 Z', { seed: 241, step: 24 }), { fill: G2, z: z + 16, deco: scales([-200, 140, 400, 130]) });
    if (o.front) bunch(-84, -30, 1, 0.10, z + 21);          // from the side you only see the near one: the other would hang off her chin like a beard
    // the head and the hood tip back together, about the root of her neck
    S.save(); S.tr(0, 130); S.scale(o.face ?? 1, 1); S.rot(o.head ?? 0); S.tr(0, -130);
    if (!o.front) { S.save(); S.scale(-1.04, 1.04); KID.head(S, { z: z + 24, roar: j > 0.3 ? 1 : 0, look: o.look?.[0], lookY: o.look?.[1], brow: o.brow ?? 1, lid: o.lid, mouth: o.mouth }); S.restore(); } else {
    // her face: planes of paper, freckles, a gap in her teeth
    S.piece(shape(K.face, { seed: 250, step: 24, jit: 0.4 }), { fill: SKIN, z: z + 24, deco: (g) => {
      const soft = (x, y, a, b, c) => { const q = g.createRadialGradient(x, y, 0, x, y, a); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(x, y); g.scale(1, b / a); g.translate(-x, -y); g.fillStyle = q; g.fillRect(x - a, y - a, a * 2, a * 2); g.restore(); };
      soft(0, -10, 80, 90, 'rgba(206,154,112,0.55)'); for (const m of [-1, 1]) soft(m * 54, 26, 34, 26, 'rgba(188,70,50,0.62)'); plane(g, 'rgba(90,46,28,0.28)', [[-60, 78], [0, 100], [60, 78], [30, 96], [0, 104], [-30, 96]]);
      const b = o.brow ?? 1; for (const m of [-1, 1]) { g.save(); g.translate(m * 38, -22); g.fillStyle = '#efe5cf'; g.beginPath(); g.moveTo(-m * 24, 4 + 2 * b); g.bezierCurveTo(-m * 16, -22 + 6 * b, m * 14, -24, m * 24, -2); g.bezierCurveTo(m * 16, 20, -m * 12, 20, -m * 24, 4 + 2 * b); g.fill(); g.save(); g.clip(); g.fillStyle = '#2a160d'; g.beginPath(); g.arc(lk[0] * 7, -1 + lk[1] * 6, 13, 0, 7); g.fill(); g.fillStyle = '#0c0605'; g.beginPath(); g.arc(lk[0] * 7, -1 + lk[1] * 6, 7, 0, 7); g.fill(); g.restore(); g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(lk[0] * 7 - 4.6, -6 + lk[1] * 6, 3.8, 0, 7); g.arc(lk[0] * 7 + 4, 4 + lk[1] * 6, 1.8, 0, 7); g.fill(); g.strokeStyle = '#1f1210'; g.lineCap = 'round'; g.lineWidth = 4.2; g.beginPath(); g.moveTo(-m * 25, 4 + 2 * b); g.bezierCurveTo(-m * 16, -23 + 6 * b, m * 14, -25, m * 27, -5); g.stroke(); g.lineWidth = 6; g.strokeStyle = '#2b1a13'; g.beginPath(); g.moveTo(-m * 21, -27 + 9 * b); g.quadraticCurveTo(m * 2, -38 + 5 * b, m * 26, -33 - 2 * b); g.stroke(); g.restore(); }
      g.strokeStyle = 'rgba(110,54,32,0.85)'; g.lineWidth = 4.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9, 18); g.quadraticCurveTo(0, 26, 10, 17); g.stroke(); g.fillStyle = 'rgba(224,176,134,0.7)'; g.beginPath(); g.ellipse(-1, 9, 6, 5, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(110,56,32,0.62)'; for (const [x, y] of [[-34, 18], [-46, 24], [-26, 25], [-57, 17], [36, 19], [47, 25], [27, 26], [58, 17], [-40, 32], [42, 33]]) { g.beginPath(); g.arc(x, y, 2.1, 0, 7); g.fill(); }
      if (j > 0.05) { const h = 14 + 42 * j; plane(g, '#260907', [[-30, 38], [0, 32], [30, 38], [27, 38 + h * 0.7], [12, 38 + h], [-12, 38 + h], [-27, 38 + h * 0.7]]); g.fillStyle = '#8c4037'; g.beginPath(); g.ellipse(0, 36 + h * 0.86, 15, 7, 0, 0, 7); g.fill(); g.fillStyle = T.felt; g.fillRect(-22, 37, 11, 9); g.fillRect(-10, 35, 11, 12); g.fillRect(14, 36, 9, 9); } else { g.strokeStyle = '#4a1f16'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-18, 48); g.quadraticCurveTo(0, 52, 18, 47); g.stroke(); }
    } });
    S.piece(shape(K.fringe, { seed: 251, step: 40, jit: 0.8 }), { fill: T.hair, z: z + 28, deco: hatch(51, 'rgba(140,114,94,0.5)', 50, [-96, -130, 192, 90], 26, 1.5, 0.7, 2.2) });
    }
    if (o.front) bunch(108, 96, -1, -0.10, z + 38);
    // the hood
    S.save(); S.tr(o.front ? 80 : 14, 214); S.scale(1.15); hoodSide(S, z);
    S.restore();
    S.restore(); if (!o.front) bunch(64 * yaw, 116, yaw < 0 ? 0.94 : -0.94, 0.06, z + 44); if (o.armsTop) arms(z + 50); if (o.bend) S.restore();
  }
  // ------------------------------------------------------------------ as close as we ever get: her, face on, looking out of the dragon's mouth
  /** Units: her face is 176 wide, (0, 0) = between her eyes. o: { z, down 0..1 (how far her shoulders have dropped), nod, a (its head, rad), bunchA [left, right], face: {...GIRL.front} } */
  function face(S, o = {}) {
    const T = { ...DAD.T, moss: G1, moss2: G2, moss3: G3 }, z = o.z ?? 60, dn = 26 * (o.down ?? 0), ba = o.bunchA || [0, 0], two = (f) => { f(1); S.save(); S.scale(-1, 1); f(-1); S.restore(); };
    S.save(); S.tr(0, dn);
    two(() => { S.save(); S.rot(0.10 * (o.down ?? 0)); S.piece(shape(K.wing, { seed: 231, step: 40, jit: 1.4 }), { fill: '#7a3a1a', z: z - 40, deco: (g) => { hatch(49, 'rgba(226,160,100,0.20)', 260, [-640, -270, 540, 580], 34, 0.8, 1, 2.2)(g); g.strokeStyle = T.moss2; g.lineCap = 'round'; for (const [x, y, w] of [[-496, -254, 15], [-540, -168, 13], [-598, -54, 12]]) { g.lineWidth = w; g.beginPath(); g.moveTo(-124, 270); g.quadraticCurveTo((x - 124) / 2 + 20, (y + 270) / 2 - 60, x, y); g.stroke(); } } }); S.restore(); });
    S.piece(shape('M -100 158 C -210 176 -268 226 -290 330 L -300 760 L 300 760 L 290 330 C 268 226 210 176 100 158 Z', { seed: 581, step: 34 }), { fill: T.moss, z: z - 14, deco: scales([-310, 150, 620, 620]) });
    S.piece(shape('M -84 214 L 0 200 L 84 214 L 102 360 L 98 760 L -98 760 L -102 360 Z', { seed: 233, step: 34 }), { fill: OCH, z: z - 8, deco: (g) => { g.strokeStyle = 'rgba(40,20,6,0.6)'; g.lineWidth = 6; for (let y = 250; y < 780; y += 46) { g.beginPath(); g.moveTo(-120, y); g.quadraticCurveTo(0, y + 18, 120, y); g.stroke(); } } });
    S.restore();
    S.save(); S.tr(0, dn * 0.55 + 150); S.rot(o.a ?? 0); S.tr(0, -150);
    // the inside of its mouth, behind her; then its cheeks; and her bunches, coming out at the corners
    two((d) => { S.save(); S.tr(-118, 74); S.rot((d > 0 ? ba[0] : -ba[1]) + 0.05); S.piece(shape(K.bunch, { seed: 234, step: 22, jit: 0.8 }), { fill: T.hair, z: z + 2, deco: hatch(50, 'rgba(150,122,100,0.55)', 60, [-130, -20, 130, 190], 40, 1.62, 0.35, 2.2) }); S.save(); S.tr(-4, 2); S.rot(0.35); S.scale(0.80); PROPS.bow(S, { z: z + 30 }); S.restore(); S.restore(); });
    S.piece(shape('M -146 -30 C -152 -140 -92 -206 0 -210 C 92 -206 152 -140 146 -30 C 146 60 118 128 74 164 C 40 182 -40 182 -74 164 C -118 128 -146 60 -146 -30 Z', { seed: 582, step: 20, jit: 1 }), { fill: T.moss3, z: z + 10, deco: (g) => { scales([-160, -210, 320, 400])(g); g.strokeStyle = 'rgba(228,220,200,0.92)'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 52; i++) { const a = -Math.PI / 2 + (i / 52 - 0.5) * 5.0, r = 1 + (i % 2) * 0.085, x = Math.cos(a) * 124 * r, y = Math.sin(a) * 166 * r - 18; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
    S.piece(shape('M -108 -20 C -112 -104 -68 -156 0 -158 C 68 -156 112 -104 108 -20 C 106 56 82 112 48 134 C 24 146 -24 146 -48 134 C -82 112 -106 56 -108 -20 Z', { seed: 583, step: 18, jit: 0.6 }), { fill: '#4a1712', z: z + 6, deco: (g) => { g.strokeStyle = 'rgba(20,4,2,0.5)'; g.lineWidth = 9; g.stroke(new Path2D('M -108 -20 C -112 -104 -68 -156 0 -158 C 68 -156 112 -104 108 -20 C 106 56 82 112 48 134 C 24 146 -24 146 -48 134 C -82 112 -106 56 -108 -20 Z')); } });
    S.save(); S.tr(0, o.nod ?? 0); GIRL.front(S, { z: z + 16, body: false, bunches: false, close: true, ...(o.face || {}) }); S.restore();
    // its teeth: the bottom ones under her chin, the top ones across her fringe, and the rest of its face above that
    for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1; S.save(); S.tr(u * 74, 146 - 30 * u * u); S.rot(u * 0.55); S.piece(shape(`M -12 8 L 12 8 L 0 ${-26 + 6 * Math.abs(u)} Z`, { seed: 590 + i, jit: 0.8 }), { fill: T.felt, z: z + 32 }); S.restore(); }
    S.piece(shape('M -96 118 C -66 158 -34 170 0 171 C 34 170 66 158 96 118 L 128 134 C 96 190 46 208 0 209 C -46 208 -96 190 -128 134 Z', { seed: 584, step: 18, jit: 0.8 }), { fill: T.moss2, z: z + 34, deco: scales([-140, 110, 280, 110]) });
    S.save(); S.tr(0, 128); S.scale(1.55); DAD.hood(S, { z: z + 38 }); S.restore();
    for (let i = 0; i < 8; i++) { const u = i / 7 * 2 - 1; if (Math.abs(u) < 0.5) continue; S.save(); S.tr(u * 104, -128 + 46 * u * u); S.rot(-u * 0.7); S.piece(shape('M -13 -8 L 13 -8 L 0 26 Z', { seed: 600 + i, jit: 0.8 }), { fill: T.felt, z: z + 40 }); S.restore(); }
    S.restore();
  }
  window.DRAGON = { face, draw, bust, hoodSide, limb, scales, DEF, K };
})();
