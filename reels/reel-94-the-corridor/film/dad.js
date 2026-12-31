// dad.js — the giant in coloured paper, from the front. Built like a cut-paper portrait: a dark sheet, then lighter planes
// for the bones, so his face is modelled by the paper and not by a cartoon. Units: his face is 224 wide; (0,0) = the tip of
// his nose. Everything on him is muted; the only bright things in the film are the plasters.
(() => {
  const C = window.C, { shape } = PAPER, { lerp, mulberry32 } = C;
  const T = { deep: '#5c3524', dark: '#764830', mid: '#8f5c3d', light: '#a8734f', high: '#bb8761', hair: '#1f1613', hair2: '#33241d', hair3: '#4b362a', grey: '#6b5a4c',
    moss: '#3f5a2c', moss2: '#2c4220', moss3: '#56743b', rust: '#9c4a22', rust2: '#7a3719', bone: '#c4b08a', bone2: '#8f7a55', felt: '#e4dcc8', stripe: '#3f4c59', shirt: '#837f74', shirt2: '#6f6c63' };
  const flip = (S, f) => { S.save(); S.scale(-1, 1); f(); S.restore(); }, both = (S, f) => { f(1); flip(S, () => f(-1)); };
  const X = {
    skull: 'M -112 -92 L -104 -150 L -70 -186 L 0 -198 L 70 -186 L 104 -150 L 112 -92 L 110 -6 L 98 52 L 62 110 L 0 132 L -62 110 L -98 52 L -110 -6 Z',
    brow: 'M -88 -116 L -50 -136 L 0 -128 L 50 -136 L 88 -116 L 78 -84 L 34 -80 L 0 -92 L -34 -80 L -78 -84 Z',
    socket: 'M 14 -70 L 52 -82 L 94 -64 L 92 -34 L 58 -18 L 24 -28 Z',
    cheek: 'M 30 2 L 62 -14 L 96 -24 L 100 14 L 78 38 L 44 28 Z',
    ridge: 'M -11 -84 L 11 -84 L 15 -34 L 27 -4 L 22 14 L 0 20 L -22 14 L -27 -4 L -15 -34 Z',
    side: 'M 11 -80 L 15 -34 L 27 -4 L 40 6 L 30 20 L 18 12 L 6 -30 Z',
    ear: 'M 108 -70 L 128 -86 L 146 -70 L 144 -28 L 126 2 L 110 -6 Z',
    beard: 'M -116 -34 L -100 -22 L -92 24 L -58 34 L -30 26 L 0 32 L 30 26 L 58 34 L 92 24 L 100 -22 L 116 -34 L 138 -8 L 120 12 L 150 40 L 124 52 L 146 92 L 114 94 L 128 138 L 92 132 L 94 178 L 60 162 L 48 214 L 20 178 L -4 228 L -26 180 L -52 210 L -60 164 L -94 180 L -92 134 L -128 140 L -114 96 L -148 90 L -122 54 L -152 38 L -120 14 L -140 -10 Z',
    tuft1: 'M -86 60 L -58 78 L -66 118 L -38 104 L -34 156 L -8 118 L 8 172 L 22 116 L 46 150 L 50 100 L 74 114 L 64 74 L 88 58 L 44 66 L 0 74 L -44 66 Z',
    tuft2: 'M -46 88 L -20 98 L -16 136 L 2 104 L 18 140 L 24 98 L 48 86 L 0 92 Z',
    tash: 'M 0 26 L 30 20 L 66 30 L 98 26 L 82 50 L 46 58 L 16 46 L 0 40 L -16 46 L -46 58 L -82 50 L -98 26 L -66 30 L -30 20 Z',
    hair: 'M -122 -70 L -134 -120 L -118 -170 L -92 -206 L -70 -198 L -48 -226 L -22 -208 L 4 -232 L 24 -208 L 52 -224 L 70 -198 L 96 -204 L 120 -168 L 134 -118 L 122 -70 L 106 -96 L 98 -138 L 66 -152 L 40 -140 L 12 -156 L -16 -142 L -44 -156 L -74 -146 L -100 -132 L -106 -94 Z',
    eye: 'M -24 2 C -14 -15 12 -16 25 0 C 14 13 -12 14 -24 2 Z',
    lid: 'M -29 3 C -18 -21 14 -23 30 0 L 25 0 C 12 -16 -14 -15 -24 3 Z',
    bag: 'M -26 10 C -10 22 14 22 28 6 L 24 18 C 10 32 -10 32 -24 20 Z',
    eb: 'M -34 8 L -20 -9 L 10 -14 L 40 -3 L 30 5 L 8 -2 L -14 2 Z',
    // the hood: far too small, so it perches. Its horns are the full size: they're for a stage
    cap: 'M -92 -172 L -96 -214 L -74 -252 L -36 -272 L 0 -276 L 36 -272 L 74 -252 L 96 -214 L 92 -172 C 60 -190 -60 -190 -92 -172 Z',
    snout: 'M -44 -212 L -62 -236 L -44 -260 L -18 -258 L 0 -268 L 18 -258 L 44 -260 L 62 -236 L 44 -212 L 42 -180 L 24 -160 L 0 -154 L -24 -160 L -42 -180 Z',
    tooth: 'M -8 0 L 8 0 L 0 19 Z', spike: 'M -15 6 L 0 -44 L 15 6 Z',
    horn: 'M 40 -258 C 62 -306 98 -334 110 -388 C 118 -430 108 -470 84 -512 C 138 -474 166 -410 150 -346 C 138 -292 112 -250 80 -222 Z',
    slit: 'M -20 3 C -10 -9 10 -10 22 2 C 8 8 -8 9 -20 3 Z',
  };
  // pencil strokes on the paper: hair, wool, wood
  const hatch = (seed, col, n, b, len, ang, wob = 0.5, lw = 1.8) => (g) => { const r = mulberry32(seed); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = b[0] + r() * b[2], y = b[1] + r() * b[3], a = ang + (r() - 0.5) * wob, L = len * (0.5 + r()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } };
  const felt = (seed) => (g) => { const r = mulberry32(seed); for (let i = 0; i < 520; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(150,180,110,0.16)' : 'rgba(10,24,6,0.20)'; g.lineWidth = 1.5; const x = -640 + r() * 1280, y = -300 + r() * 1100, a = r() * 7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8 * Math.cos(a), y + 8 * Math.sin(a), x + 13 * Math.cos(a + 0.9), y + 13 * Math.sin(a + 0.9)); g.stroke(); } };

  /** o: { z, mouth 'o'|'shut'|'snore', look, wide 0..1 (eyes), brow -1..1, hood, bump } */
  function head(S, o = {}) {
    const z = o.z ?? 120, lk = o.look || [0, 0], w = o.wide ?? 1, br = o.brow ?? 1, tn = o.turn ?? 0, at = (k, f) => { S.save(); S.tr(tn * k, 0); f(); S.restore(); };      // turn: -1 (towards the left of the picture) .. 1: whatever's nearer us goes further
    at(-9, () => both(S, () => S.piece(shape(X.ear, { seed: 1, step: 30, jit: 0.5 }), { fill: T.dark, z: z - 5, deco: (g) => { g.fillStyle = 'rgba(40,18,10,0.45)'; g.beginPath(); g.moveTo(116, -58); g.lineTo(134, -64); g.lineTo(132, -30); g.lineTo(118, -14); g.closePath(); g.fill(); } })));
    S.piece(shape(X.skull, { seed: 2, step: 30, jit: 0.5 }), { fill: T.mid, z });
    at(9, () => S.piece(shape(X.brow, { seed: 3, step: 30, jit: 0.5 }), { fill: T.light, z: z + 1, deco: (g) => { g.strokeStyle = 'rgba(70,36,20,0.55)'; g.lineWidth = 2.6; g.lineCap = 'round'; for (const y of [-122, -110]) { g.beginPath(); g.moveTo(-46, y + 2); g.quadraticCurveTo(-20, y - 7 * br, 0, y); g.quadraticCurveTo(20, y - 7 * br, 46, y + 2); g.stroke(); } } }));
    at(12, () => both(S, () => { S.piece(shape(X.socket, { seed: 4, step: 30, jit: 0.5 }), { fill: T.deep, z: z + 1 }); S.piece(shape(X.cheek, { seed: 5, step: 30, jit: 0.5 }), { fill: T.light, z: z + 2, deco: (g) => { g.fillStyle = 'rgba(150,60,40,0.28)'; g.fillRect(20, -30, 90, 80); } }); }));
    at(14, () => both(S, (sd) => {
      S.save(); S.tr(54, -46);
      S.piece(shape(X.bag, { seed: 6, step: 14, jit: 0.3 }), { fill: '#4f2c22', z: z + 2 });
      S.save(); S.scale(1, lerp(0.45, 1.12, w)); S.piece(shape(X.eye, { seed: 7, step: 9, jit: 0.2 }), { fill: '#d8cdb8', z: z + 2, deco: (g) => { g.save(); g.scale(1, 1 / lerp(0.45, 1.12, w)); g.fillStyle = 'rgba(130,40,30,0.30)'; g.fillRect(-26, -2, 9, 12); g.fillRect(17, -4, 9, 12); g.fillStyle = '#1a100c'; g.beginPath(); g.arc(1 + lk[0] * 9 * sd, -1 + lk[1] * 8, 7.6, 0, 7); g.fill(); g.fillStyle = '#efe6d4'; g.beginPath(); g.arc(1 + lk[0] * 9 * sd - 2.6 * sd, -3.6 + lk[1] * 8, 2.1, 0, 7); g.fill(); g.restore(); } });
      S.piece(shape(X.lid, { seed: 8, step: 9, jit: 0.2 }), { fill: '#3a2018', z: z + 4 }); S.restore();
      S.save(); S.tr(2, -30 - 9 * Math.max(0, br)); S.rot(lerp(-0.18, 0.34, (br + 1) / 2)); S.piece(shape(X.eb, { seed: 9, step: 16, jit: 0.8 }), { fill: T.hair, z: z + 6 }); S.restore();
      S.restore();
    }));
    at(25, () => { S.piece(shape(X.ridge, { seed: 10, step: 20, jit: 0.4 }), { fill: T.high, z: z + 9 }); S.piece(shape(X.side, { seed: 11, step: 20, jit: 0.4 }), { fill: T.dark, z: z + 10 });
    S.save(); S.scale(-1, 1); S.piece(shape('M 22 -2 L 38 4 L 30 18 L 16 14 Z', { seed: 12, jit: 0.4 }), { fill: T.mid, z: z + 10 }); S.restore(); });
    at(8, () => S.piece(shape(X.beard, { seed: 13, step: 60, jit: 1.2 }), { fill: T.hair, z: z + 6, deco: hatch(21, 'rgba(120,96,78,0.42)', 170, [-150, 0, 300, 230], 26, 1.57) }));
    S.save(); S.tr(tn * 18, 0); if (o.mouth !== 'shut') { const m = o.mouth === 'snore' ? [34, 32, 84] : [16, 21, 76], p = new Path2D(), q = new Path2D(); p.ellipse(0, m[2], m[0] + 6, m[1] + 6, 0, 0, 7); q.ellipse(0, m[2], m[0], m[1], 0, 0, 7); S.piece(q, { fill: '#120605', z: z + 2, deco: (g) => { g.fillStyle = '#c9bca2'; g.fillRect(-m[0] * 0.62, m[2] - m[1] * 1.02, m[0] * 1.24, m[1] * 0.42); g.fillStyle = '#7d3a30'; g.beginPath(); g.ellipse(0, m[2] + m[1] * 0.86, m[0] * 0.72, m[1] * 0.42, 0, 0, 7); g.fill(); } }); S.piece(new Path2D(`M ${-m[0] * 0.9} ${m[2] + m[1] * 0.72} Q 0 ${m[2] + m[1] * 1.5} ${m[0] * 0.9} ${m[2] + m[1] * 0.72} Q 0 ${m[2] + m[1] * 1.12} ${-m[0] * 0.9} ${m[2] + m[1] * 0.72} Z`), { fill: '#83453a', z: z + 12 }); }
    S.save(); if (o.mouth !== 'shut') S.tr(0, o.mouth === 'snore' ? 52 : 30); S.piece(shape(X.tuft1, { seed: 14, step: 60, jit: 1 }), { fill: T.hair2, z: z + 10, deco: hatch(22, 'rgba(150,120,98,0.40)', 60, [-90, 50, 180, 130], 22, 1.57) }); S.piece(shape(X.tuft2, { seed: 15, step: 60, jit: 1 }), { fill: T.hair3, z: z + 13, deco: hatch(23, 'rgba(180,160,140,0.38)', 26, [-50, 80, 100, 60], 18, 1.57) }); S.restore();
    { const y = o.mouth === 'snore' ? 246 : 224; S.piece(shape(`M -20 ${y - 8} L 20 ${y - 8} L 28 ${y + 44} L 12 ${y + 30} L 2 ${y + 58} L -12 ${y + 32} L -28 ${y + 46} Z`, { seed: 18, step: 30, jit: 0.8 }), { fill: T.hair2, z: z + 9, deco: hatch(26, 'rgba(150,120,98,0.45)', 14, [-28, y, 56, 50], 18, 1.57) }); S.save(); S.tr(0, y - 2); S.rot(-0.10 + (o.bowA ?? 0)); S.scale(1.06); PROPS.bow(S, { z: z + 24 }); S.restore(); }      // one of her bows, in his beard: she did that
    S.restore(); at(21, () => S.piece(shape(X.tash, { seed: 16, step: 40, jit: 0.9 }), { fill: T.hair2, z: z + 13, deco: hatch(24, 'rgba(150,120,98,0.42)', 54, [-96, 20, 192, 40], 18, 0.4, 2.2) }));
    at(4, () => S.piece(shape(X.hair, { seed: 17, step: 60, jit: 1 }), { fill: T.hair, z: z + 9, deco: hatch(25, 'rgba(120,96,78,0.42)', 80, [-130, -230, 260, 140], 26, -1.3) }));
    if (o.bump) { S.save(); S.tr(70 + tn * 11, -120); S.piece(new Path2D('M -23 9 C -25 -9 -11 -23 3 -22 C 18 -21 26 -7 22 9 C 9 16 -11 16 -23 9 Z'), { fill: '#9c4136', z: z + 12, deco: (g) => { g.fillStyle = 'rgba(214,150,120,0.35)'; g.beginPath(); g.ellipse(-4, -9, 10, 7, -0.4, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,14,14,0.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, 1); g.lineTo(6, -4); g.stroke(); } }); S.save(); S.rot(-0.5); S.piece(PROPS.rect(-26, -9.5, 52, 19, 9), { fill: '#d98a12', z: z + 13, deco: (g) => { g.fillStyle = 'rgba(255,248,232,0.85)'; g.fillRect(-7, -8.5, 14, 17); g.fillStyle = 'rgba(90,50,0,0.35)'; for (const x of [-18, -13, 13, 18]) for (const y of [-4, 4]) { g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill(); } } }); S.restore(); S.restore(); }
    if (o.hood !== false) { S.save(); S.tr(tn * 6, -190 + (o.hoodY ?? 0)); S.rot(o.hoodA ?? 0); S.tr(0, 190); hood(S, { z: z + 18 }); S.restore(); }
  }
  function hood(S, o = {}) {
    const z = o.z ?? 140;
    both(S, () => S.piece(shape(X.horn, { seed: 31, step: 14, jit: 0.5 }), { fill: T.bone, z: z + 2, deco: (g) => { g.strokeStyle = 'rgba(70,50,24,0.62)'; g.lineWidth = 3.6; for (let k = 0; k < 13; k++) { const t = k / 12, x = lerp(58, 150, Math.sin(t * 1.9) * 0.9), y = lerp(-238, -500, t); g.beginPath(); g.moveTo(x - 34, y - 18); g.quadraticCurveTo(x, y - 6, x + 34, y + 12); g.stroke(); } g.fillStyle = 'rgba(60,40,16,0.34)'; g.beginPath(); g.moveTo(80, -222); g.bezierCurveTo(112, -250, 138, -292, 150, -346); g.bezierCurveTo(166, -410, 138, -474, 84, -512); g.bezierCurveTo(128, -466, 146, -408, 130, -346); g.bezierCurveTo(118, -300, 100, -258, 80, -222); g.fill(); } }));
    for (const [x, y, k] of [[-30, -262, 0.82], [30, -262, 0.82], [0, -268, 1]]) { S.save(); S.tr(x, y); S.scale(k); S.piece(shape(X.spike, { seed: 32, step: 40 }), { fill: T.rust, z: z + 1 }); S.restore(); }
    S.piece(shape(X.cap, { seed: 33, step: 26, jit: 0.8 }), { fill: T.moss, z: z + 5, deco: (g) => { felt(41)(g); g.strokeStyle = 'rgba(228,220,200,0.85)'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); const r = mulberry32(9); for (let i = 0; i < 25; i++) { const x = -88 + i * 7.3, y = -194 - 8 * Math.sin(i / 24 * 3.14) - (i % 2) * 11 + (r() - 0.5) * 6; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
    for (let k = -2; k <= 2; k++) { S.save(); S.tr(k * 16, -166 + Math.abs(k) * -7); S.scale(1.15); S.piece(shape(X.tooth, { seed: 34 + k, jit: 0.6 }), { fill: T.felt, z: z + 9 }); S.restore(); }
    S.piece(shape(X.snout, { seed: 37, step: 26, jit: 0.8 }), { fill: T.moss3, z: z + 14, deco: (g) => { felt(42)(g); g.fillStyle = '#141d0d'; for (const x of [-18, 18]) { g.beginPath(); g.ellipse(x, -188, 6, 9, x > 0 ? 0.6 : -0.6, 0, 7); g.fill(); } g.strokeStyle = 'rgba(14,26,8,0.6)'; g.lineWidth = 4; g.lineCap = 'round'; for (const y of [-248, -234, -220]) { g.beginPath(); g.moveTo(-20, y + 6); g.quadraticCurveTo(0, y - 5, 20, y + 6); g.stroke(); } } });
    both(S, () => { S.save(); S.tr(64, -228); S.rot(-0.42); S.piece(shape(X.slit, { seed: 38, step: 9, jit: 0.3 }), { fill: '#0c0a06', z: z + 3 }); S.restore(); });
  }

  // ------------------------------------------------------------------ the rest of him, bent over the machine on his forearms
  // The outline is the shadow's: a hump of shoulders, two arms like pillars, and a pool of light left between them
  const BODY = {
    torso: 'M -70 60 L -150 40 C -270 20 -372 52 -434 150 C -486 236 -512 370 -520 560 L -524 760 L 524 760 L 520 560 C 512 370 486 236 434 150 C 372 52 270 20 150 40 L 70 60 Z',
    vest: 'M -92 70 C -84 170 -50 260 0 270 C 50 260 84 170 92 70 L 60 50 L -60 50 Z',
    lapel: 'M -98 34 L -150 40 L -118 176 L -20 318 L -8 292 L -70 170 Z',
    arm: 'M -434 150 C -500 230 -528 380 -536 560 L -530 756 L -300 760 C -286 640 -290 470 -300 340 C -316 230 -360 130 -434 150 Z',
    fore: 'M -532 640 C -540 720 -500 780 -430 782 C -350 780 -270 752 -206 716 L -178 640 C -240 620 -330 590 -400 580 C -470 574 -524 590 -532 640 Z',
    wing: 'M -230 200 C -330 90 -420 -70 -462 -270 L -500 -196 L -520 -214 L -548 -110 L -580 -112 L -588 0 L -624 22 L -612 120 L -644 170 L -612 220 L -622 300 L -560 330 C -440 340 -320 300 -230 270 Z',
  };
  const stripes = (tilt = 0, off = 0) => (g) => { g.save(); g.rotate(tilt); g.fillStyle = T.stripe; for (let x = -700 + off; x < 700; x += 47) g.fillRect(x, -400, 15, 1500); g.restore(); g.fillStyle = 'rgba(20,20,26,0.16)'; const r = mulberry32(6); for (let i = 0; i < 26; i++) { const x = -520 + r() * 1040, y = 40 + r() * 700; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40 - r() * 80, y + 50, x + 60 - r() * 120, y + 110 + r() * 70); g.lineTo(x + 70 - r() * 120, y + 104 + r() * 60); g.quadraticCurveTo(x + 50 - r() * 80, y + 40, x, y); g.fill(); } };
  /** S at the tip of his nose. o: { z, wings, cloth (heaps of green felt over his hands), ...head } */
  function sitting(S, o = {}) {
    const z = o.z ?? 60;
    if (o.wings !== false) both(S, () => { S.save(); S.tr(-230, 270); S.rot(o.wingA ?? 0); S.tr(230, -270); S.piece(shape(BODY.wing, { seed: 51, step: 40, jit: 1.2 }), { fill: T.rust2, z: z - 34, deco: (g) => { hatch(26, 'rgba(220,150,90,0.18)', 220, [-660, -280, 440, 640], 30, 0.9, 1)(g); g.strokeStyle = T.moss2; g.lineCap = 'round'; for (const [x, y, w] of [[-462, -266, 12], [-580, -108, 10], [-640, 170, 9], [-560, 326, 8]]) { g.lineWidth = w; g.beginPath(); g.moveTo(-226, 236); g.quadraticCurveTo((x - 226) / 2 - 10, (y + 236) / 2 - 44, x, y); g.stroke(); } g.strokeStyle = 'rgba(228,220,200,0.6)'; g.lineWidth = 3; g.setLineDash([11, 10]); g.beginPath(); g.moveTo(-246, 196); g.quadraticCurveTo(-380, 20, -454, -232); g.stroke(); g.setLineDash([]); } }); S.restore(); });
    S.save(); S.tr(0, 18); S.scale(1, o.squash ?? 0.62);
    const hair = (seed, b, n = 120) => hatch(seed, 'rgba(24,14,8,0.50)', n, b, 17, 1.2, 1.5, 1.7);
    S.piece(shape(BODY.torso, { seed: 52, step: 34, jit: 1 }), { fill: T.mid, z: z - 14, deco: (g) => { g.fillStyle = T.light; g.beginPath(); g.moveTo(-150, 44); g.lineTo(-330, 60); g.lineTo(-400, 130); g.lineTo(-250, 150); g.closePath(); g.moveTo(150, 44); g.lineTo(330, 60); g.lineTo(400, 130); g.lineTo(250, 150); g.closePath(); g.fill(); g.fillStyle = 'rgba(40,18,10,0.42)'; g.beginPath(); g.moveTo(-96, 60); g.lineTo(0, 210); g.lineTo(96, 60); g.closePath(); g.fill(); hair(27, [-90, 60, 180, 190], 150)(g); } });
    const TEE = '#2b333b', TEE2 = '#232a31', wear = (g) => { hatch(31, 'rgba(210,216,222,0.10)', 260, [-540, 20, 1080, 780], 22, 1.5, 0.4, 1.6)(g); };
    S.piece(shape('M -250 40 L -108 34 C -92 118 -52 164 0 168 C 52 164 92 118 108 34 L 250 40 C 330 90 372 200 384 380 L 396 790 L -396 790 L -384 380 C -372 200 -330 90 -250 40 Z', { seed: 53, step: 26, jit: 1 }), { fill: TEE, z: z - 8, deco: (g) => { wear(g); g.strokeStyle = 'rgba(16,20,24,0.55)'; g.lineWidth = 10; g.beginPath(); g.moveTo(-118, 38); g.bezierCurveTo(-100, 130, -56, 182, 0, 186); g.bezierCurveTo(56, 182, 100, 130, 118, 38); g.stroke(); g.fillStyle = 'rgba(12,16,20,0.26)'; for (const L of [[[-210, 420], [-150, 470], [-190, 700], [-250, 640]], [[90, 360], [170, 440], [130, 640], [70, 560]], [[240, 520], [290, 560], [262, 780], [214, 780]]]) { g.beginPath(); L.forEach(([x, y], q) => (q ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); } } });
    both(S, () => S.piece(shape(BODY.arm, { seed: 55, step: 30, jit: 1 }), { fill: T.mid, z: z + 4, deco: (g) => { g.fillStyle = T.light; g.beginPath(); g.moveTo(-434, 156); g.lineTo(-500, 250); g.lineTo(-520, 420); g.lineTo(-440, 470); g.lineTo(-390, 330); g.closePath(); g.fill(); g.fillStyle = T.dark; g.beginPath(); g.moveTo(-330, 230); g.lineTo(-292, 360); g.lineTo(-296, 640); g.lineTo(-352, 600); g.lineTo(-372, 400); g.closePath(); g.fill(); hair(28, [-520, 420, 230, 300], 70)(g); } }));
    both(S, () => S.piece(shape('M -226 40 C -330 40 -436 88 -494 196 C -514 236 -526 276 -534 322 L -306 362 C -286 260 -262 160 -226 40 Z', { seed: 57, step: 26, jit: 1 }), { fill: TEE2, z: z + 12, deco: (g) => { wear(g); g.strokeStyle = 'rgba(16,20,24,0.55)'; g.lineWidth = 9; g.beginPath(); g.moveTo(-534, 300); g.lineTo(-306, 340); g.stroke(); g.fillStyle = 'rgba(170,180,190,0.10)'; g.beginPath(); g.moveTo(-440, 120); g.lineTo(-508, 240); g.lineTo(-470, 300); g.lineTo(-400, 180); g.fill(); } }));
    both(S, (sd) => { const ab = (sd > 0 ? o.backL : o.backR) ?? o.back ?? 0; if (ab >= 0.94 || (o.up || '').includes(sd > 0 ? 'L' : 'R')) return; S.save(); S.tr(-500, 0); S.scale(1 - 0.86 * ab, 1); S.tr(500, 0); S.piece(shape('M -540 610 C -552 706 -512 786 -432 790 C -330 792 -216 742 -120 690 L -104 588 C -190 576 -300 560 -392 548 C -470 540 -530 556 -540 610 Z', { seed: 56, step: 26, jit: 1 }), { fill: T.light, z: ab > 0.4 ? z + 2 : z + 22, deco: (g) => { g.fillStyle = T.high; g.beginPath(); g.moveTo(-500, 580); g.lineTo(-380, 556); g.lineTo(-190, 586); g.lineTo(-130, 612); g.lineTo(-330, 640); g.closePath(); g.fill(); g.fillStyle = 'rgba(70,34,18,0.45)'; g.beginPath(); g.moveTo(-520, 720); g.lineTo(-330, 720); g.lineTo(-130, 664); g.lineTo(-120, 700); g.lineTo(-330, 800); g.lineTo(-480, 800); g.closePath(); g.fill(); hatch(29, 'rgba(24,14,8,0.55)', 190, [-520, 560, 400, 200], 24, 0.5, 0.9, 1.9)(g); } }); S.restore(); });
    S.restore();
    S.save(); S.tr(o.hx ?? 0, (o.hy ?? 0) + 150); S.rot(o.headA ?? 0); S.tr(0, -150); head(S, { ...o, z: z + 44 }); S.restore();
  }
  // a forearm that's off the table: from his elbow to wherever his hand's gone. In his own units. A: [elbow x, y, hand x, y, hand's rad, pose, flip]
  function fore(S, A, z, part) {
    const [ex, ey, hx, hy, r, pose, f] = A, d = Math.hypot(hx - ex, hy - ey) || 1, nx = -(hy - ey) / d, ny = (hx - ex) / d, P = (w0, w1) => { const p = new Path2D(); p.moveTo(ex + nx * w0, ey + ny * w0); p.quadraticCurveTo((ex + hx) / 2 + nx * w0 * 1.02, (ey + hy) / 2 + ny * w0 * 1.02, hx + nx * w1, hy + ny * w1); p.lineTo(hx - nx * w1, hy - ny * w1); p.quadraticCurveTo((ex + hx) / 2 - nx * w0 * 1.02, (ey + hy) / 2 - ny * w0 * 1.02, ex - nx * w0, ey - ny * w0); p.arc(ex, ey, w0, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true); p.closePath(); return p; };
    if (part !== 'hand') S.piece(P(66, 36), { fill: T.light, z, deco: (g) => { g.save(); g.fillStyle = 'rgba(70,34,18,0.40)'; g.translate(-nx * 30, -ny * 30); g.fill(P(40, 20)); g.restore(); hatch(29, 'rgba(24,14,8,0.55)', 150, [Math.min(ex, hx) - 60, Math.min(ey, hy) - 60, Math.abs(ex - hx) + 120, Math.abs(ey - hy) + 120], 24, Math.atan2(hy - ey, hx - ex), 0.9, 1.9)(g); } });
    if (part === 'arm') return; S.save(); S.tr(hx, hy); S.rot(r); S.scale((f ? -1 : 1) * 0.60, 0.60); S.tr(0, -134); for (const q of HAND.pieces(pose || 'rest', { z: z + 8, skin: T.light, skin2: T.mid })) S.piece(q.path, q); S.restore();
  }
  window.DAD = { fore, T, sitting, head, hood, hatch, felt, both, flip, BODY };
})();
