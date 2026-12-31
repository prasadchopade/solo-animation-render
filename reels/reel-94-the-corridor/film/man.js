// man.js — Dad from the side, for both worlds. He faces left. (0, 0) = the middle of his skull; his face is about 170 from
// hairline to moustache. The beard is the beast's own lower jaw, so the outline is still the thing on her wall.
(() => {
  const C = window.C, { clamp, lerp } = C, { shape } = PAPER, INK = '#0a0604';
  const M = {
    // bed hair: slept flat at the back, standing up on top
    hair: 'M -74 -84 C -92 -100 -98 -124 -88 -142 L -74 -132 C -80 -156 -66 -176 -46 -182 L -40 -166 C -32 -194 -4 -206 20 -198 L 16 -180 C 40 -204 78 -202 98 -174 L 82 -168 C 110 -160 128 -132 126 -102 L 112 -106 C 130 -80 132 -46 119 -20 C 126 8 118 44 100 68 C 88 96 60 112 30 112 L -10 60 L -60 20 Z',
    neck: 'M -44 60 L 80 40 L 100 130 L 128 206 L -30 226 Z',
    skin: 'M -82 -92 C -96 -84 -105 -68 -107 -52 L -113 -38 C -110 -28 -105 -20 -101 -14 C -104 -2 -114 10 -123 20 C -137 28 -143 42 -135 54 C -127 65 -112 66 -104 60 C -86 53 -62 58 -44 62 C -18 64 2 54 14 32 L 14 -8 C 12 -38 0 -62 -14 -80 L -36 -70 L -56 -90 Z',
    beard: 'M 42 26 C 20 42 -6 56 -30 60 C -58 60 -88 70 -110 84 L -136 80 L -130 100 L -158 110 L -140 126 L -164 148 L -138 156 L -152 186 L -120 184 L -124 216 L -92 204 L -82 234 L -56 212 L -36 238 L -16 208 L 12 216 L 24 184 L 52 176 L 56 140 L 86 110 L 80 58 Z',
    tuft: 'M -26 92 L -80 108 L -106 134 L -90 146 L -110 176 L -78 182 L -62 206 L -42 184 L -16 196 L -2 160 L 24 142 L 18 104 Z',
    ear: 'M 17 -16 C 32 -43 63 -31 57 0 C 53 24 40 39 28 33 C 20 25 15 6 17 -16 Z',
    tash: 'M -112 62 C -88 44 -58 50 -30 64 L -48 78 L -62 98 L -84 92 L -104 108 L -112 92 L -148 102 L -134 84 L -156 76 L -130 70 Z',
  };
  /** thin paper face, everything else black. Draws at the current transform. o: { lid, look, lookY, brow -1..1, jaw 0..1, neck } */
  function thin(q, o = {}) {
    q.save(); q.lineCap = 'round'; q.lineJoin = 'round'; q.fillStyle = INK; q.strokeStyle = INK;
    const ln = (d, w) => { q.strokeStyle = INK; q.lineWidth = w; q.stroke(new Path2D(d)); }, cut = (d, w) => { q.save(); q.globalCompositeOperation = 'destination-out'; q.lineWidth = w; q.stroke(new Path2D(d)); q.restore(); };
    if (o.neck !== false) q.fill(shape(M.neck, { seed: 420 })); q.fill(shape(M.hair, { seed: 421, step: 60, jit: 1 }));
    q.save(); q.translate(-4, 114); q.rotate(-(o.jaw ?? 0) * 0.34); q.translate(4 + 6, -114 + 264); q.fill(shape(SHADOW.BST.jaw, { seed: 52, step: 16, jit: 0.6 })); q.restore();
    const F = shape(M.skin, { seed: 422, step: 9, jit: 0.3 }), E = shape(M.ear, { seed: 423, step: 9, jit: 0.3 }); SHADOW.thin(q, F, -62, -4, 104); SHADOW.thin(q, E, 36, 0, 42); q.lineWidth = 4.4; q.strokeStyle = INK; q.stroke(F); q.lineWidth = 3.8; q.stroke(E); ln('M 27 -6 C 33 -22 48 -14 44 4 C 42 14 34 14 33 22', 2.8);
    q.fillStyle = INK; q.fill(shape(M.tash, { seed: 424, step: 40, jit: 0.8 }));
    const k = o.lid ?? 0, b = o.brow ?? 0;
    if (k < 0.08) { ln('M -100 -8 Q -80 5 -56 -5', 4.6); ln('M -92 9 Q -76 18 -56 11', 2.5); ln('M -86 19 Q -74 25 -60 21', 1.9); }
    else { q.save(); q.translate(-79, -10); const e = new Path2D(`M -23 4 C -14 ${-17 * k} 8 ${-17 * k} 22 ${-3 * k} C 10 ${12 * k} -10 ${13 * k} -23 4 Z`); q.fillStyle = '#fff6df'; q.fill(e); q.save(); q.clip(e); q.fillStyle = INK; q.beginPath(); q.arc(-5 + (o.look ?? -0.3) * 9, -2 + (o.lookY ?? 0) * 9, 7, 0, 7); q.fill(); q.restore(); ln(`M -26 5 C -15 ${-20 * k} 9 ${-20 * k} 25 ${-3 * k}`, 4.4); q.restore(); ln('M -92 12 Q -76 21 -56 13', 2.5); }
    ln(`M -114 ${-40 - b * 13} C -98 ${-54 - b * 14} -74 ${-52 - b * 14} -48 ${-40 - b * 9}`, 13); ln('M -129 58 Q -118 48 -108 56', 2.8); ln('M -40 -34 Q -26 -10 -34 16', 2);
    q.restore();
  }
  // ------------------------------------------------------------------ in colour
  /** his head, facing left. o: { z, jaw 0..1 (how far it's dropped), lid, bump } */
  function head(S, o = {}) {
    const T = { ...DAD.T, ...(o.T || {}) }, h = DAD.hatch, z = o.z ?? 130, j = o.jaw ?? 0;
    S.piece(shape(M.neck, { seed: 420 }), { keep: o.keep, fill: T.dark, z: z - 8 });
    S.piece(shape(M.hair, { seed: 421, step: 60, jit: 1 }), { fill: T.hair, z: z - 2, deco: h(61, 'rgba(120,96,78,0.45)', 130, [-100, -210, 240, 340], 30, -1.2, 0.9, 2) });
    const A = j * 0.86, ca = Math.cos(A), sa = Math.sin(A), low = (x, y) => [-4 + (x + 4) * ca + (y - 66) * sa, 66 - (x + 4) * sa + (y - 66) * ca], pt = (x, y) => low(x, y).map((v) => v.toFixed(1)).join(' ');     // low: a point on his jaw, once it's dropped
    const jj = Math.max(0, Math.min(1, (j - 0.30) / 0.45)), fr = (v) => v * (0.62 + 0.38 * jj); if (j > 0.02) S.piece(new Path2D(`M 6 56 L -40 58 L ${fr(-126)} 82 L ${fr(-122)} 104 L ${pt(fr(-112), 92)} L ${pt(-60, 96)} L ${pt(0, 90)} Z`), { fill: '#120303', z: z + 1, deco: (g) => { const [tx, ty] = low(-58, 78); g.fillStyle = '#8a3b33'; g.beginPath(); g.ellipse(tx, ty, 44, 15, -A * 0.9 + 0.1, 0, 7); g.fill(); g.fillStyle = '#d3c7ad'; g.beginPath(); g.moveTo(fr(-118), 88); g.lineTo(-46, 68); g.lineTo(-44, 84); g.lineTo(fr(-114), 105); g.closePath(); g.fill(); g.strokeStyle = 'rgba(18,3,3,0.6)'; g.lineWidth = 2.4; for (const x of [-100, -82, -64]) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x + 3, 106); g.stroke(); } } });
    S.piece(shape(M.skin, { seed: 422, step: 9, jit: 0.3 }), { keep: o.keep, fill: T.mid, z: z + 4, deco: (g) => { const P = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
      P(T.light, [-90, -96], [-120, -40], [-70, -46], [-34, -52], [-22, -84], [-56, -96]); P(T.deep, [-104, -22], [-60, -34], [-46, -14], [-60, 6], [-96, 2]); P(T.light, [-60, 22], [-20, -6], [14, 8], [8, 44], [-40, 60], [-76, 46]); P(T.high, [-108, -26], [-98, -8], [-112, 16], [-128, 60], [-160, 60], [-146, 30]); P(T.dark, [-98, -4], [-84, 30], [-96, 58], [-128, 60], [-112, 18]);
      g.fillStyle = 'rgba(150,60,40,0.30)'; g.beginPath(); g.ellipse(-36, 30, 30, 18, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(150,60,40,0.35)'; g.beginPath(); g.ellipse(-140, 46, 14, 16, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(50,22,12,0.7)'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-128, 58); g.quadraticCurveTo(-117, 47, -107, 56); g.stroke(); g.lineWidth = 2.6; for (const y of [-74, -63]) { g.beginPath(); g.moveTo(-104, y + 6); g.quadraticCurveTo(-76, y - 4, -46, y + 2); g.stroke(); } } });
    // the eye: shut, or as open as he can get it; the bag under it
    const lid = o.lid ?? 0, up = o.brow ?? 0;
    if (lid > 0.08) { S.piece(new Path2D(`M -103 -8 C -92 ${-10 - 20 * lid} -66 ${-10 - 20 * lid} -53 -8 C -66 4 -90 5 -103 -8 Z`), { fill: '#ddd2bc', z: z + 5, deco: (g) => { g.fillStyle = '#1a100c'; g.beginPath(); g.arc(-83 + (o.look ?? -0.3) * 9, -9 + (o.lookY ?? 0) * 7, 8.4, 0, 7); g.fill(); g.fillStyle = '#efe6d4'; g.beginPath(); g.arc(-86 + (o.look ?? -0.3) * 9, -12 + (o.lookY ?? 0) * 7, 2.3, 0, 7); g.fill(); } }); S.piece(new Path2D(`M -107 -7 C -96 -31 -62 -31 -49 -7 C -62 ${-10 - 17 * lid} -92 ${-10 - 17 * lid} -107 -7 Z`), { keep: o.keep, fill: T.light, z: z + 6, deco: (g) => { g.strokeStyle = '#25120c'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-104, -8); g.bezierCurveTo(-92, -11 - 18 * lid, -64, -11 - 18 * lid, -52, -7); g.stroke(); } }); }
    else S.piece(shape('M -104 -10 C -92 -26 -66 -26 -52 -8 C -66 4 -92 4 -104 -10 Z', { seed: 425, step: 9, jit: 0.3 }), { keep: o.keep, fill: T.light, z: z + 6, deco: (g) => { g.strokeStyle = '#25120c'; g.lineWidth = 5.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-103, -8); g.quadraticCurveTo(-80, 5, -53, -6); g.stroke(); } });
    S.piece(shape('M -98 6 C -84 18 -64 18 -50 6 L -54 18 C -68 28 -84 28 -94 18 Z', { seed: 426, step: 10, jit: 0.3 }), { fill: '#4f2c22', z: z + 5 });
    S.piece(shape(M.ear, { seed: 423, step: 9, jit: 0.3 }), { keep: o.keep, fill: T.light, z: z + 8, deco: (g) => { g.fillStyle = 'rgba(50,22,12,0.5)'; g.beginPath(); g.moveTo(26, -8); g.lineTo(46, -16); g.lineTo(46, 6); g.lineTo(34, 20); g.closePath(); g.fill(); } });
    S.save(); S.tr(-80, -52 - 14 * up); S.rot(0.16 * up); S.piece(shape('M -38 12 L -24 -10 L 2 -14 L 36 0 L 26 10 L -4 4 L -26 16 Z', { seed: 427, step: 16, jit: 0.8 }), { fill: T.hair, z: z + 8 }); S.restore();
    S.save(); S.tr(-4, 66); S.rot(-A); S.scale(o.beard ?? 1); S.tr(4, -66); if (j > 0.02) S.piece(shape('M -6 60 C -44 60 -84 70 -108 86 L -104 104 C -78 90 -42 80 -6 82 Z', { seed: 429, step: 14, jit: 0.4 }), { fill: '#8a4a3c', z: z + 12 });
    S.piece(shape(M.beard, { seed: 430, step: 30, jit: 0.8 }), { fill: '#3b291f', z: z + 9, deco: h(62, 'rgba(150,118,94,0.50)', 150, [-170, 50, 260, 200], 28, 2.0, 0.9, 2) }); S.piece(shape('M -122 208 L -78 200 L -72 258 L -90 246 L -98 276 L -110 248 L -130 262 Z', { seed: 431, step: 30, jit: 0.8 }), { fill: '#3b291f', z: z + 10, deco: h(68, 'rgba(150,118,94,0.5)', 14, [-112, 196, 60, 60], 20, 1.7, 0.4, 2) });
    if (o.bow !== null) { S.save(); S.tr(-100, 206); S.rot(0.42 + (o.bowA ?? 0)); S.scale(1.0); PROPS.bow(S, { z: z + 22, col: o.bow, dark: o.bowDark }); S.restore(); }      // one of her bows, in his beard: she did that
    S.piece(shape(M.tuft, { seed: 428, step: 40, jit: 1 }), { fill: T.hair3, z: z + 13, deco: h(63, 'rgba(170,138,112,0.45)', 60, [-116, 90, 150, 120], 24, 2.0, 0.8, 2) }); S.restore();
    S.piece(shape(M.tash, { seed: 424, step: 40, jit: 0.8 }), { fill: T.hair3, z: z + 15, deco: h(64, 'rgba(150,120,98,0.45)', 40, [-150, 50, 120, 50], 20, 0.3, 0.6, 2.2) });
    if (o.bump) { S.save(); S.tr(-70, -98); S.rot(-0.3); S.piece(new Path2D('M -24 9 C -26 -9 -12 -24 3 -23 C 18 -22 27 -7 23 9 C 9 16 -11 16 -24 9 Z'), { fill: '#9c4136', z: z + 9, deco: (g) => { g.fillStyle = 'rgba(214,150,120,0.35)'; g.beginPath(); g.ellipse(-4, -9, 10, 7, -0.4, 0, 7); g.fill(); } }); S.save(); S.rot(-0.55); S.piece(PROPS.rect(-26, -9.5, 52, 19, 9), { fill: '#d98a12', z: z + 10, deco: (g) => { g.fillStyle = 'rgba(255,248,232,0.85)'; g.fillRect(-7, -8.5, 14, 17); g.fillStyle = 'rgba(90,50,0,0.35)'; for (const x of [-18, -13, 13, 18]) for (const y of [-4, 4]) { g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill(); } } }); S.restore(); S.restore(); }
  }
  // ------------------------------------------------------------------ Friday, the front row: a giant asleep on a child's chair
  const L = {
    torso: 'M -74 14 C -140 -46 -124 -176 -26 -238 C 34 -274 112 -300 176 -280 C 226 -238 214 -150 182 -60 C 170 -8 154 18 122 24 Z',
    seat: 'M -92 20 L 156 12 L 162 40 L -88 48 Z', back: 'M 136 16 L 166 12 L 206 -150 L 174 -162 Z',
    slip: 'M -98 34 C -108 0 -74 -16 -34 -16 L 40 -16 C 54 0 54 22 52 34 Z',
  };
  const limb = (P, w) => { const p = new Path2D(), n = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(2, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }, Q = [0, 1, 2].map((i) => { const q = n(i); return [[P[i][0] + q[0] * w[i], P[i][1] + q[1] * w[i]], [P[i][0] - q[0] * w[i], P[i][1] - q[1] * w[i]]]; }); p.moveTo(...Q[0][0]); p.quadraticCurveTo(...Q[1][0], ...Q[2][0]); p.lineTo(...Q[2][1]); p.quadraticCurveTo(...Q[1][1], ...Q[0][1]); p.closePath(); return p; };
  const pj = (g) => { g.fillStyle = '#54647a'; g.save(); g.rotate(-1.05); for (let x = -900; x < 900; x += 34) g.fillRect(-900, x, 1800, 11); g.restore(); };
  /** (0, 0) = his hip; facing left. o: { z, jaw, breath 0..1 (his chest), head (rad), spoon } */
  function asleep(S, o = {}) {
    const T = DAD.T, h = DAD.hatch, z = o.z ?? 150, br = o.breath ?? 0.5, R = HAND, PJ = '#8f8b7f', PJD = '#6f6c62', col = HAND.PLASTER;
    // the chair: made for somebody of six
    for (const [a, b, c, d] of [[-70, 44, -96, 212], [130, 38, 168, 212], [-40, 44, -30, 212], [100, 38, 96, 212]]) S.piece(limb([[a, b], [(a + c) / 2, (b + d) / 2], [c, d]], [8, 8, 7]), { fill: '#4d5259', z: z - 40 });
    S.piece(shape(L.back, { seed: 451, step: 40 }), { fill: '#7a2c22', z: z - 26 }); S.piece(shape(L.seat, { seed: 452, step: 50 }), { fill: '#8a3527', z: z - 12 });
    // the far leg, the far arm with the spoon
    S.piece(PROPS.leg([30, -62], [-176, -122], [-196, 164], [50, 58, 38], 0.30).path, { fill: PJD, z: z - 24, deco: (g) => { g.save(); g.globalAlpha = 0.6; pj(g); g.restore(); } });
    S.save(); S.tr(-196, 182); S.piece(shape(L.slip, { seed: 453, step: 16 }), { fill: '#3a2a22', z: z - 22 }); S.restore();
    if (o.spoon !== false) { S.piece(limb([[-20, -180], [-110, -168], [-182, -222]], [34, 32, 27]), { fill: T.dark, z: z - 9, deco: h(67, 'rgba(24,14,8,0.5)', 50, [-190, -260, 190, 130], 18, 3.4, 0.9, 1.8) }); S.save(); S.tr(-196, -236); S.rot(-0.10); GIRL.spoon(S, { z: z - 14 }); S.piece(new Path2D('M -22 -30 C -30 0 -28 40 -14 46 L 30 44 C 42 20 40 -16 28 -34 Z'), { fill: T.dark, z: z - 8 }); for (let k = 0; k < 4; k++) { const y = -31 + k * 19, p = new Path2D(), q = new Path2D(); p.roundRect(-34, y, 58 - Math.abs(k - 1.2) * 5, 19, 9.5); S.piece(p, { fill: k % 2 ? T.light : T.mid, z: z - 5 + k }); q.roundRect(-30, y - 1, 21, 21, 6); S.piece(q, { fill: col[1 + k], z: z - 3 + k, deco: (g) => { g.fillStyle = 'rgba(255,248,232,0.75)'; g.fillRect(-25, y + 4, 11, 11); } }); } S.restore(); }
    // the near leg: his knee's as high as his chest
    S.piece(PROPS.leg([40, -52], [-208, -104], [-226, 170], [58, 64, 42], 0.30).path, { fill: PJ, z: z - 4, deco: (g) => { pj(g); g.fillStyle = 'rgba(20,16,12,0.28)'; g.beginPath(); g.moveTo(-60, -70); g.lineTo(-180, -90); g.lineTo(-170, 160); g.lineTo(-120, 0); g.closePath(); g.fill(); } });
    S.save(); S.tr(-222, 190); S.scale(1.06); S.piece(shape(L.slip, { seed: 454, step: 16 }), { fill: '#4a342a', z: z + 2, deco: (g) => { g.strokeStyle = 'rgba(200,180,150,0.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-90, 22); g.lineTo(50, 22); g.stroke(); } }); S.restore();
    // his chest, going up and down
    S.save(); S.tr(60, 10); S.scale(1 + 0.03 * br, 1 + 0.06 * br); S.tr(-60, -10); S.piece(shape(L.torso, { seed: 455, step: 30, jit: 1 }), { fill: '#2b333b', z: z + 6, deco: (g) => { h(65, 'rgba(210,216,222,0.10)', 200, [-150, -300, 380, 330], 22, 1.2, 0.5, 1.6)(g); g.fillStyle = 'rgba(190,200,210,0.10)'; g.beginPath(); g.moveTo(-110, -120); g.quadraticCurveTo(-60, -230, 60, -262); g.lineTo(60, -210); g.quadraticCurveTo(-40, -180, -80, -90); g.closePath(); g.fill(); g.fillStyle = 'rgba(10,14,18,0.34)'; for (const P of [[[-60, 0], [40, -30], [120, -10], [100, 30], [-60, 26]], [[120, -230], [150, -120], [120, -20], [180, -40], [212, -180]]]) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); } } }); S.restore();
    // his head, over the back of the chair
    S.save(); S.tr(206, -366 - 5 * br); S.rot(o.head ?? 0.60); S.scale(0.98); head(S, { z: z + 10, jaw: o.jaw ?? 0.8, bump: o.bump, beard: 0.80, bow: null }); if (o.colander !== false) { S.save(); S.tr(14, -64); S.rot(0.16); S.scale(1.06); GIRL.colander(S, { z: z + 40 }); S.restore(); } S.restore();
    // the near arm, bare from the sleeve, and his hand asleep on his chest: all five plasters
    const E = [196, -40], WR = [96, -112 - 12 * br]; S.piece(limb([[176, -206], E, WR], [44, 40, 32]), { fill: T.light, z: z + 16, deco: (g) => { g.fillStyle = 'rgba(70,34,18,0.45)'; g.beginPath(); g.moveTo(200, -200); g.lineTo(176, -40); g.lineTo(80, -110); g.lineTo(60, -90); g.lineTo(150, 20); g.lineTo(250, -60); g.closePath(); g.fill(); h(66, 'rgba(24,14,8,0.55)', 120, [50, -190, 160, 170], 20, 2.9, 0.9, 1.8)(g); } });
    S.piece(shape('M 96 -262 C 150 -300 214 -276 214 -214 C 212 -170 196 -132 176 -112 L 84 -146 C 82 -190 84 -230 96 -262 Z', { seed: 456, step: 26, jit: 1 }), { fill: '#232a31', z: z + 22, deco: (g) => { g.strokeStyle = 'rgba(12,16,20,0.6)'; g.lineWidth = 7; g.beginPath(); g.moveTo(80, -162); g.lineTo(178, -126); g.stroke(); } });
    S.save(); S.tr(WR[0] + 4, WR[1] + 4); S.rot(-1.56); S.scale(-0.54, 0.54); S.tr(0, -134); for (const q of R.pieces('rest', { z: z + 24, skin: T.light, skin2: T.mid })) S.piece(q.path, q); S.restore();
    S.save(); S.tr(60, -262 - 8 * br); S.rot(0.55); S.scale(0.80); PROPS.bow(S, { z: z + 48 }); S.restore();
  }
  /** his fist, round something that runs up and down through (0, 0): thumb at the top, a plaster on the end of every finger. o: { z, s, flip } */
  function fist(S, o = {}) {
    const T = DAD.T, z = o.z ?? 100, col = HAND.PLASTER, s = o.s ?? 1, R = (x, y, w, h, r) => PROPS.rect(x, y, w, h, r), pad = (x, y, w, h) => (g) => { g.fillStyle = 'rgba(255,250,238,0.90)'; g.fillRect(x, y, w, h); }; S.save(); S.scale((o.flip ? -1 : 1) * s, s);
    S.piece(shape('M -26 -36 C -36 -4 -32 42 -16 52 L 38 50 C 52 22 50 -20 34 -42 Z', { seed: 591, step: 10, jit: 0.3 }), { fill: T.mid, z });
    for (let k = 0; k < 4; k++) { const y = -37 + k * 22, w = 64 - Math.abs(k - 1.2) * 6; S.piece(R(-38, y, w, 21.5, 10.5), { fill: k % 2 ? T.mid : T.light, z: z + 4 + k }); S.piece(R(-40, y - 1, 27, 23.5, 9), { fill: col[1 + k], z: z + 8 + k, deco: pad(-34, y + 5, 13, 12) }); }
    S.save(); S.rot(-0.16); S.piece(R(-11, -78, 25, 54, 12), { fill: T.light, z: z + 12 }); S.piece(R(-13, -82, 29, 30, 11), { fill: col[0], z: z + 15, deco: pad(-6, -75, 15, 14) }); S.restore(); S.restore();
  }
  window.MAN = { M, thin, head, asleep, fist };
})();
