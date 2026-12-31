// kitchen.js — 3 a.m. The room, its light, and the wide shot she sees from the door.
(() => {
  const C = window.C, { W, H, lerp } = C, { shape, mk } = PAPER, { P2, rect, oval } = PROPS;
  function wall(S, o = {}) {
    S.piece(rect(-20, -20, W + 40, H + 40), { fill: '#4a605b', z: 0, deco: (g) => {
      g.globalAlpha = 0.16; g.fillStyle = '#24393a'; for (let j = 0; j < 14; j++) for (let i = 0; i < 9; i++) { const x = 60 + i * 124 + (j % 2) * 62, y = 40 + j * 88; g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(13, 0, 0, 20); g.quadraticCurveTo(-13, 0, 0, -20); g.fill(); g.restore(); }
      g.globalAlpha = 1; } });
    // the tiles behind the table
    S.piece(rect(-20, 905, W + 40, 420), { fill: '#8f8d7c', z: 4, deco: (g) => { const r = C.mulberry32(4); for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,230' : '60,70,60'},${0.05 + r() * 0.10})`; g.fillRect(-20 + i * 96, 909 + j * 84, 92, 80); } g.strokeStyle = 'rgba(70,70,58,0.55)'; g.lineWidth = 4; for (let i = 0; i < 13; i++) { g.beginPath(); g.moveTo(-22 + i * 96, 900); g.lineTo(-22 + i * 96, 1330); g.stroke(); } for (let j = 0; j < 6; j++) { g.beginPath(); g.moveTo(-20, 907 + j * 84); g.lineTo(W + 20, 907 + j * 84); g.stroke(); } } });
    S.piece(rect(-20, 892, W + 40, 18), { fill: '#583a22', z: 12 });
  }
  // what the torch throws on the wall behind him: the thing from her bedroom
  function monster(S, o = {}) {
    const t = mk(), q = t.getContext('2d'); SHADOW.thing(q, { x: o.x ?? 650, y: o.y ?? 760, s: o.s ?? 1.12, eyes: 0, blur: 7, alpha: 1, tilt: o.tilt ?? 0.05 });
    q.globalCompositeOperation = 'source-in'; q.fillStyle = '#04100f'; q.fillRect(0, 0, W, H);
    S.a.save(); S.a.globalAlpha = o.alpha ?? 0.8; S.a.drawImage(t, 0, 0); S.a.restore();
  }
  function windowAtNight(S, x, y) {
    S.save(); S.tr(x, y);
    S.piece(rect(-122, -160, 244, 330), { fill: '#98917f', z: 16 }); S.piece(rect(-100, -138, 200, 286), { fill: '#16243c', z: 4, deco: (g) => { g.fillStyle = '#e9e2c6'; g.beginPath(); g.arc(34, -66, 25, 0, 7); g.fill(); g.fillStyle = '#16243c'; g.beginPath(); g.arc(44, -73, 22, 0, 7); g.fill(); g.fillStyle = '#d8d3bd'; for (const [a, b] of [[-60, -100], [-30, -50], [-76, -20], [70, 0], [10, 20], [-50, 60]]) { g.beginPath(); g.arc(a, b, 2.4, 0, 7); g.fill(); } g.fillStyle = '#0c1626'; g.beginPath(); g.moveTo(-100, 150); g.lineTo(-100, 96); g.lineTo(-52, 60); g.lineTo(-10, 96); g.lineTo(-10, 82); g.lineTo(44, 82); g.lineTo(44, 110); g.lineTo(100, 74); g.lineTo(100, 150); g.closePath(); g.fill(); g.fillStyle = '#c98d35'; g.fillRect(8, 104, 13, 15); } });
    S.piece(rect(-7, -138, 14, 286), { fill: '#98917f', z: 18 }); S.piece(rect(-100, -8, 200, 13), { fill: '#98917f', z: 19 }); S.piece(rect(-140, 168, 280, 24), { fill: '#7f7865', z: 30 }); S.restore();
  }
  function shelf(S, x, y) {
    S.save(); S.tr(x, y); S.piece(rect(-130, 0, 260, 17), { fill: '#583a22', z: 44 });
    const jar = (dx, w, h, col, lid) => { S.piece(rect(dx - w / 2, -h, w, h, 9), { fill: col, z: 34, deco: (g) => { g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(dx - w / 2 + 7, -h + 8, 7, h - 20); } }); S.piece(rect(dx - w / 2 - 3, -h - 13, w + 6, 16, 4), { fill: lid, z: 37 }); };
    jar(-96, 50, 78, '#8b7a52', '#8c3b2c'); jar(-34, 44, 62, '#69796a', '#a39a83'); jar(26, 48, 88, '#7a4e2f', '#34505a'); S.piece(P2((p) => { p.moveTo(68, 0); p.quadraticCurveTo(66, -52, 90, -54); p.quadraticCurveTo(116, -52, 116, 0); p.closePath(); }), { fill: '#a09a88', z: 35 }); S.restore();
  }
  function clock(S, x, y) { S.save(); S.tr(x, y); S.piece(oval(0, 0, 62), { fill: '#6b2f24', z: 22 }); S.piece(oval(0, 0, 51), { fill: '#cfc6b0', z: 25, deco: (g) => { g.strokeStyle = '#2a211b'; g.lineCap = 'round'; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.lineWidth = k % 3 ? 3 : 6; g.beginPath(); g.moveTo(Math.sin(a) * 39, -Math.cos(a) * 39); g.lineTo(Math.sin(a) * 46, -Math.cos(a) * 46); g.stroke(); } g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(24, 2); g.stroke(); g.lineWidth = 4.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(9, -37); g.stroke(); g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fillStyle = '#2a211b'; g.fill(); } }); S.restore(); }
  function table(S, y = 1168) {
    S.piece(shape(`M -30 ${y} L ${W + 30} ${y} L ${W + 30} ${y + 74} L -30 ${y + 74} Z`, { seed: 81, jit: 0.4 }), { fill: '#7d5030', z: 128, deco: (g) => { const r = C.mulberry32(6); g.strokeStyle = 'rgba(62,30,10,0.32)'; g.lineWidth = 2.6; for (let k = 0; k < 15; k++) { const yy = y + 4 + r() * 66, x0 = -30 + r() * 700; g.beginPath(); g.moveTo(x0, yy); g.bezierCurveTo(x0 + 120, yy - 4, x0 + 240, yy + 5, x0 + 380, yy); g.stroke(); } } });
    S.piece(rect(-30, y + 72, W + 60, 52), { fill: '#55351d', z: 134 });
  }
  // under it: his knees, his slippers, and the tail going on and on across the floor
  function under(S, y = 1292) {
    S.piece(rect(-20, y, W + 40, 300), { fill: '#3b4a46', z: 2 }); S.piece(rect(-20, 1560, W + 40, 30), { fill: '#583a22', z: 10 });
    S.piece(rect(-20, 1588, W + 40, 360), { fill: '#8a8370', z: 6, deco: (g) => { const vx = 540, vy = 1180; g.fillStyle = '#4c342a'; let row = 0; for (let k = 0, a = 1588; a < 1940; k++) { const b = a + 34 + k * 17; for (let i = -14; i < 15; i++) if ((i + k) % 2 === 0) { const X = (u, yy) => vx + (u - 0) * 118 * (yy - vy) / 420; g.beginPath(); g.moveTo(X(i, a), a); g.lineTo(X(i + 1, a), a); g.lineTo(X(i + 1, b), b); g.lineTo(X(i, b), b); g.closePath(); g.fill(); } a = b; row++; } } });
    for (const [m, x] of [[1, 470], [-1, 668]]) { S.save(); S.tr(x, 0); S.scale(m, 1); S.piece(shape(`M -66 ${y - 10} L 60 ${y - 10} C 66 1420 54 1540 48 1650 L -60 1650 C -70 1540 -74 1420 -66 ${y - 10} Z`, { seed: 83, step: 30 }), { fill: '#9a9587', z: 78, deco: (g) => { g.fillStyle = '#59697a'; for (const a of [-52, -14, 24]) g.fillRect(a, y - 10, 15, 400); } });
      S.piece(shape('M -74 1668 C -82 1622 -50 1600 -6 1600 C 40 1600 70 1624 64 1668 C 60 1700 34 1712 -6 1712 C -44 1712 -70 1700 -74 1668 Z', { seed: 84, step: 16 }), { fill: '#5a3a2a', z: 88, deco: (g) => { g.fillStyle = 'rgba(20,10,4,0.45)'; g.beginPath(); g.ellipse(-5, 1624, 50, 22, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(210,180,140,0.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-72, 1684); g.quadraticCurveTo(-5, 1712, 62, 1684); g.stroke(); } });
      S.restore(); }
    for (const x of [18, 1010]) S.piece(shape(`M ${x} ${y - 6} L ${x + 52} ${y - 6} L ${x + 44} 1730 L ${x + 10} 1730 Z`, { seed: 85 }), { fill: '#55351d', z: 112 });
    // the tail
    const T = [[790, 1440], [806, 1560], [786, 1680], [862, 1778], [1000, 1790], [1130, 1720]], wd = [58, 56, 50, 42, 34, 26];
    for (let i = 0; i < 44; i++) { if (i % 4) continue; const t = i / 44, q = at(T, t), n = at(T, t + 0.012), a = Math.atan2(n[1] - q[1], n[0] - q[0]), w = lerp(62, 26, t); S.save(); S.tr(q[0] - Math.sin(a) * -w * 0.92, q[1] + Math.cos(a) * -w * 0.92); S.rot(a); S.scale(0.95 - 0.4 * t); S.piece(shape('M -30 8 L 4 -58 L 30 8 Z', { seed: 86, step: 30 }), { fill: '#9c4a22', z: 98 }); S.restore(); }
    S.piece(P2((p) => { const L = [], R = []; for (let i = 0; i <= 40; i++) { const t = i / 40, q = at(T, t), n = at(T, Math.min(1, t + 0.012)), m = at(T, Math.max(0, t - 0.012)), a = Math.atan2(n[1] - m[1], n[0] - m[0]), w = lerp(66, 26, t); L.push([q[0] - Math.sin(a) * w, q[1] + Math.cos(a) * w]); R.push([q[0] + Math.sin(a) * w, q[1] - Math.cos(a) * w]); } [...L, ...R.reverse()].forEach((v, i) => (i ? p.lineTo(v[0], v[1]) : p.moveTo(v[0], v[1]))); p.closePath(); }), { fill: '#3f5a2c', z: 102, deco: (g) => { g.strokeStyle = 'rgba(240,232,214,0.9)'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 62; i++) { const q = at(T, i / 62); i ? g.lineTo(q[0] + (i % 2 ? 9 : -9), q[1] + (i % 2 ? 6 : -6)) : g.moveTo(...q); } g.stroke(); } });
  }
  function at(T, t) { const n = T.length - 1, u = Math.min(0.9999, Math.max(0, t)) * n, i = Math.floor(u), f = u - i, a = T[Math.max(0, i - 1)], b = T[i], c = T[i + 1], d = T[Math.min(n, i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); }
  function scraps(S, y) { const r = C.mulberry32(12); for (const [x, c, s] of [[352, '#3f5a2c', 1], [560, '#2c4220', 0.8], [968, '#3f5a2c', 1.1], [1030, '#9c4a22', 0.8]]) { S.save(); S.tr(x, y + 34 + r() * 12); S.rot(r() * 3); S.scale(s); S.piece(shape('M -34 -10 L -8 -20 L 12 -8 L 38 -14 L 26 12 L -4 8 L -26 16 Z', { seed: 82, step: 30, jit: 1 }), { fill: c, z: 131 }); S.restore(); } }

  // the dragon itself, as far as it's got: one long strip of green felt that comes across the table, under the needle, and over
  // the edge. His hands are somewhere underneath it
  function cloth(S, y) {
    const folds = (L, w = 6) => (g) => { DAD.felt(43)(g); g.lineCap = 'round'; for (const [a, b, c, d, e, f] of L) { g.strokeStyle = 'rgba(8,18,4,0.55)'; g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); g.strokeStyle = 'rgba(160,190,110,0.28)'; g.lineWidth = w * 0.5; g.beginPath(); g.moveTo(a + 7, b); g.quadraticCurveTo(c + 7, d, e + 7, f); g.stroke(); } };
    const zig = (pts) => (g) => { g.strokeStyle = 'rgba(228,220,200,0.85)'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, yy], i) => { const k = i % 2 ? 9 : -9; i ? g.lineTo(x, yy + k) : g.moveTo(x, yy + k); }); g.stroke(); };
    for (let i = 0; i < 6; i++) { S.save(); S.tr(118 + i * 62, y - 66 - 16 * Math.sin(i * 0.8)); S.rot(-0.08 + i * 0.03); S.piece(shape('M -26 12 L 2 -50 L 28 12 Z', { seed: 88, step: 40 }), { fill: '#9c4a22', z: 141 }); S.restore(); }
    S.piece(shape(`M 60 ${y + 26} C 66 ${y - 28} 96 ${y - 62} 150 ${y - 70} C 230 ${y - 92} 330 ${y - 84} 420 ${y - 52} C 470 ${y - 34} 540 ${y - 14} 600 ${y - 6} L 604 ${y + 30} L 330 ${y + 36} C 220 ${y + 44} 120 ${y + 42} 60 ${y + 26} Z`, { seed: 87, step: 20, jit: 1 }), { fill: '#3c5528', z: 146, deco: (g) => { folds([[176, y - 68, 150, y - 20, 176, y + 34], [262, y - 84, 246, y - 20, 286, y + 34], [360, y - 72, 346, y - 14, 398, y + 30]])(g); zig(Array.from({ length: 34 }, (_, i) => [84 + i * 15.5, y + 12 - 26 * Math.sin(i / 33 * 2.4)]))(g); } });
    S.piece(shape(`M 560 ${y + 4} L 700 ${y - 10} C 800 ${y - 34} 930 ${y - 58} 996 ${y - 26} C 1030 ${y} 1024 ${y + 22} 980 ${y + 30} L 906 ${y + 38} L 560 ${y + 34} Z`, { seed: 89, step: 20, jit: 1 }), { fill: '#38502a', z: 145, deco: folds([[760, y - 24, 770, y + 4, 742, y + 32], [900, y - 48, 884, y - 6, 912, y + 34]]) });
    // over the edge, spikes and all, on its way to the floor
    for (let i = 0; i < 3; i++) { S.save(); S.tr(858, y + 62 + i * 62); S.rot(1.62); S.piece(shape('M -28 12 L 2 -52 L 28 12 Z', { seed: 90, step: 40 }), { fill: '#9c4a22', z: 148 }); S.restore(); }
    S.piece(shape(`M 706 ${y + 16} L 852 ${y + 10} C 866 ${y + 70} 852 ${y + 150} 858 ${y + 262} L 724 ${y + 262} C 716 ${y + 160} 726 ${y + 90} 706 ${y + 16} Z`, { seed: 91, step: 22, jit: 1 }), { fill: '#42602c', z: 152, deco: (g) => { folds([[746, y + 20, 764, y + 130, 750, y + 262], [812, y + 20, 798, y + 140, 818, y + 262]])(g); g.strokeStyle = 'rgba(228,220,200,0.85)'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 20; i++) g[i ? 'lineTo' : 'moveTo'](782 + (i % 2 ? 9 : -9), y + 20 + i * 13); g.stroke(); } });
  }
  // the felt, dragged over his hands, spikes and all. k 0..1 (a little more on the way over), w: px, a wriggle. Two lumps, with his knuckles
  // in them; and one little finger he's missed, out from under the hem like a toe out of a blanket. pk: how far out it is, 0..1; tw: its twitch (rad)
  function pulled(S, k, w, pk = 1, tw = 0) {
    const B = TY + 40, L = [[w, 'M 74 1244 C 78 1190 96 1128 140 1104 C 160 1090 176 1094 192 1080 C 210 1064 236 1064 252 1076 C 270 1062 300 1062 322 1080 C 356 1102 384 1168 402 1244 Z', '#456a2e', [[116, 1122, -0.40], [186, 1090, -0.10], [262, 1074, 0.10], [342, 1106, 0.52]], [[160, 1094, 136, 1168, 140, 1240], [226, 1072, 222, 1156, 206, 1240], [300, 1070, 316, 1160, 296, 1240]]],
      [-w, 'M 686 1244 C 698 1160 722 1090 768 1062 C 790 1048 820 1056 840 1072 C 858 1058 884 1062 900 1078 C 920 1086 942 1088 958 1106 C 994 1134 1006 1196 1008 1244 Z', '#3f612b', [[752, 1088, -0.46], [826, 1068, -0.08], [900, 1080, 0.12], [972, 1122, 0.42]], [[784, 1062, 768, 1160, 790, 1240], [858, 1070, 856, 1156, 872, 1240], [930, 1088, 950, 1166, 942, 1240]]]];
    if (pk > 0) { const T = DAD.T; S.save(); S.tr(300 + w, 1226); S.rot(-0.52 + tw); S.tr(0, -70 * (1 - pk)); S.piece(P2((p) => p.roundRect(-23, -40, 46, 146, 23)), { fill: T.high, z: 178, deco: (g) => { g.strokeStyle = 'rgba(70,32,14,0.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, 30); g.quadraticCurveTo(0, 36, 14, 30); g.moveTo(-14, 37); g.quadraticCurveTo(0, 43, 14, 37); g.stroke(); } });
      S.piece(P2((p) => p.roundRect(-26, 52, 52, 58, 24)), { fill: HAND.PLASTER[4], z: 182, deco: (g) => { g.fillStyle = 'rgba(255,250,238,0.94)'; g.fillRect(-14, 64, 28, 24); g.fillStyle = 'rgba(0,0,0,0.32)'; for (const x of [-13, 0, 13]) for (const y of [58, 97]) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } } }); S.restore(); }
    for (const [dx, d, fill, sp, fl] of L) { S.save(); S.tr(dx, B); S.scale(1, k); S.tr(0, -B); for (const [x, y, r] of sp) { S.save(); S.tr(x, y); S.rot(r); S.piece(shape('M -26 14 L 2 -46 L 28 14 Z', { seed: 88, step: 40 }), { fill: '#9c4a22', z: 164 }); S.restore(); }
      S.piece(shape(d, { seed: 583, step: 14, jit: 0.9 }), { fill, z: 172, deco: (g) => { DAD.felt(43)(g); g.lineCap = 'round'; for (const [a, b, c, e, f, h] of fl) { g.strokeStyle = 'rgba(8,18,4,0.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, e, f, h); g.stroke(); g.strokeStyle = 'rgba(170,205,120,0.32)'; g.lineWidth = 4; g.beginPath(); g.moveTo(a + 8, b); g.quadraticCurveTo(c + 8, e, f + 8, h); g.stroke(); } g.strokeStyle = 'rgba(228,220,200,0.88)'; g.lineWidth = 4.4; g.lineJoin = 'round'; g.beginPath(); const x0 = fl[0][0] - 60, n = 19; for (let i = 0; i < n; i++) g[i ? 'lineTo' : 'moveTo'](x0 + i * 13.4, 1222 + (i % 2 ? 8 : -8)); g.stroke(); } }); S.restore(); }
  }
  /** the wide shot. o: { dad:{…}, lampA, girl: {…}|null, needle, monster, pull (the felt over his hands), tuck } */
  const TY = 1204;
  function wide(S, o = {}) {
    wall(S); windowAtNight(S, 160, 470); shelf(S, 946, 668); clock(S, 962, 470);
    if (o.monster !== null) monster(S, o.monster);
    S.save(); S.tr(540 + (o.dx ?? 0), 752 + (o.dy ?? 0)); S.scale(0.99); DAD.sitting(S, { mouth: 'o', look: [-0.05, 0.9], wide: 1, brow: 1, bump: true, z: 58, ...(o.dad || {}) }); S.restore();
    under(S, TY + 122); table(S, TY);
    cloth(S, TY);
    if (o.hands !== null) for (const [x, y, r, f, ps] of o.hands || [[236, TY - 40, 1.72, 1], [882, TY - 42, -1.72, -1]]) { S.save(); S.tr(x, y); S.rot(r); S.scale(f * 0.60, 0.60); S.tr(0, -134); for (const q of HAND.pieces(ps || o.pose || 'rest', { z: 150, skin: DAD.T.light, skin2: DAD.T.mid })) S.piece(q.path, q); S.restore(); }
    if (o.pull > 0) pulled(S, o.pull, o.tuck ?? 0, o.peek ?? 1, o.twitch ?? 0);
    S.save(); S.tr(566, TY + 46); S.scale(1.02); PROPS.machine(S, { z: 158, needle: o.needle ?? 0.4, wheel: o.wheel ?? 0.6, curl: o.curl }); S.restore();
    if (o.phone !== false) { S.save(); S.tr(112, TY + 52); S.scale(0.92); PROPS.phone(S, { z: 186 }); S.restore(); }
    S.save(); S.tr(930, TY + 56); S.scale(1.0); PROPS.mug(S, { z: 184, col: '#2a3f47', heart: true, ink: '#cfc6b0' }); S.restore();
    S.save(); S.tr(904, -30); PROPS.lamp(S, { a: o.lampA ?? -0.16, len: 300 }); S.restore();
    if (o.girl !== null) her(S, o.girl);
  }
  const her = (S, o = {}) => { const G = { x: 306, y: 1470, s: 0.98, torch: [224, -30, -1.86], spoon: [-216, 26, -0.16], ...(o || {}) }; S.save(); S.tr(G.x, G.y); S.scale(G.s); GIRL.back(S, { z: 206, ...G }); S.restore(); };
  const light = (o = {}) => ({ torch: { x: 500, y: 1350, z: 470, reach: 980, r: 26, col: [6.2, 5.6, 4.5], aim: [545, 760, 380, 270], ...(o.torch || {}) }, lamp: { x: 950, y: 268, z: 260, reach: 330, r: 60, col: [2.6, 1.30, 0.46], ...(o.lamp || {}) }, amb: o.amb || [0.088, 0.112, 0.150], exp: o.exp ?? 1.0, tooth: 0.8, ao: 0.6, cast: 130 });
  // light that comes off things: the bulb, the torch's glass, the phone. Drawn over the lit paper
  function glow(g, o = {}) {
    g.save(); g.globalCompositeOperation = 'screen'; const G = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.35, `rgba(${c},${a * 0.34})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    // the torch's beam, seen in the dust between her hand and his face
    const B = o.beam === null ? null : o.beam || [510, 1344, 300, 560, 850, 640];
    if (B) { const [x, y, xa, ya, xb, yb] = B, q = g.createLinearGradient(x, y, (xa + xb) / 2, (ya + yb) / 2); q.addColorStop(0, 'rgba(255,240,205,0.50)'); q.addColorStop(0.40, 'rgba(255,238,200,0.22)'); q.addColorStop(1, 'rgba(255,236,196,0)'); g.filter = 'blur(12px)'; g.fillStyle = q; g.beginPath(); g.moveTo(x - 16, y + 6); g.lineTo(xa, ya); g.lineTo(xb, yb); g.lineTo(x + 18, y - 4); g.closePath(); g.fill(); g.filter = 'none';
      const r = C.mulberry32(77); for (let i = 0; i < 70; i++) { const t = 0.08 + 0.8 * r(), u = r() * 0.9 + 0.05, px = lerp(x, lerp(xa, xb, u), t), py = lerp(y, lerp(ya, yb, u), t), k = 1.1 + 2.4 * r() * r(); g.fillStyle = `rgba(255,244,216,${0.16 + 0.34 * r()})`; g.beginPath(); g.arc(px, py, k, 0, 7); g.fill(); } }
    for (const q of o.at || [[950, 246, 240, '255,180,90', 0.75], [512, 1338, 104, '255,240,205', 0.80], [250, 1180, 90, '180,205,235', 0.18]]) G(...q);
    g.restore();
    if (o.girl !== null) { const m = PAPER.mask((S) => her(S, o.girl)); PAPER.rim(g, m, { dy: 6, dx: -2, a: 0.74 }); PAPER.rim(g, m, { dx: -7, dy: 1, a: 0.46, col: 'rgb(255,214,150)' }); PAPER.rim(g, m, { dx: 5, dy: 2, a: 0.26, col: 'rgb(170,200,230)' }); }
    const v = g.createRadialGradient(545, 860, 420, 545, 940, 1180); v.addColorStop(0, 'rgba(2,5,10,0)'); v.addColorStop(1, 'rgba(1,3,8,0.56)'); g.fillStyle = v; g.fillRect(0, 0, W, H);      // the night comes in at the corners
  }
  // where the bulb is, for a swing of a
  const bulb = (a) => ({ x: 904 - Math.sin(a) * 288, y: -30 + Math.cos(a) * 288 });
  // ------------------------------------------------------------------ from his side of the table: the machine, whose it was, and her, coming up over the top of it
  /** o: { needle, wheel, rise 0..1, girl: {...} } */
  function mom(S, o = {}) {
    S.piece(rect(-60, -160, W + 120, H + 220), { fill: '#3e534f', z: 0, deco: (g) => { g.globalAlpha = 0.16; g.fillStyle = '#1c2f30'; for (let j = -1; j < 12; j++) for (let i = 0; i < 6; i++) { const x = 40 + i * 210 + (j % 2) * 105, y = 20 + j * 150; g.save(); g.translate(x, y); g.scale(1.7, 1.7); g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(13, 0, 0, 20); g.quadraticCurveTo(-13, 0, 0, -20); g.fill(); g.restore(); } g.globalAlpha = 1; } });
    // the doorway she's come in by, and the stairs beyond it: dark
    S.piece(rect(214, 150, 640, 1200, 6), { fill: '#6a4a2e', z: 14 }); S.piece(rect(254, 192, 560, 1200), { fill: '#070c14', z: 2, deco: (g) => { g.strokeStyle = 'rgba(96,124,150,0.30)'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 9; i++) { const x = 300 + i * 62, y = 1080 - i * 96; i ? g.lineTo(x, y) : g.moveTo(x, y); g.lineTo(x + 62, y); } g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(290, 920); g.lineTo(840, 70); g.stroke(); } });
    const y = lerp(1800, 856, o.rise ?? 1); S.save(); S.tr(486, y); S.scale(1.86); GIRL.front(S, { z: 70, hat: 'colander', ...(o.girl || {}) }); S.restore();
    S.piece(shape('M -30 1322 L 1110 1322 L 1110 1960 L -30 1960 Z', { seed: 571, step: 60 }), { fill: '#7d5030', z: 104, deco: (g) => { const r = C.mulberry32(6); g.strokeStyle = 'rgba(62,30,10,0.34)'; g.lineWidth = 4; for (let k = 0; k < 26; k++) { const yy = 1330 + r() * 600, x0 = -30 + r() * 700; g.beginPath(); g.moveTo(x0, yy); g.bezierCurveTo(x0 + 160, yy - 7, x0 + 320, yy + 9, x0 + 520, yy); g.stroke(); } } });
    S.piece(shape('M -30 1300 C 90 1260 190 1290 300 1276 C 380 1268 420 1300 440 1330 L 420 1424 C 300 1452 140 1430 -30 1450 Z', { seed: 572, step: 30, jit: 1.2 }), { fill: '#48692f', z: 122, deco: (g) => { DAD.felt(43)(g); g.strokeStyle = 'rgba(228,220,200,0.9)'; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 17; i++) { const x = -20 + i * 26, yy = 1372 + (i % 2 ? 14 : -14); i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); } });
    S.save(); S.tr(560, 1452 + (o.shake ?? 0)); S.scale(2.55); PROPS.machine(S, { z: 150, tape: false, needle: o.needle ?? 0.4, wheel: o.wheel ?? 0.6 }); S.tr(-52, -24); S.rot(-0.018); S.scale(1.36); PROPS.tape(S, { z: 154, curl: o.curl ?? 1 }); S.restore();
    // the lesson, leaning on the machine
    S.save(); S.tr(774, 1566); S.scale(2.60); PROPS.phone(S, { z: 176, bowl: false, a: -0.07 }); S.restore();
    // his thumb, plaster and all. (x, y) = where its tip is
    if (o.thumb) { const [x, y, r] = o.thumb, s = 1.62, T = DAD.T; S.save(); S.tr(x, y); S.rot(r); S.scale(-s, s); S.tr(140, 100); S.piece(shape('M -58 140 C -72 260 -110 420 -134 900 L 176 900 C 112 420 76 260 62 140 Z', { seed: 551, step: 40, jit: 1 }), { fill: T.light, z: 190, deco: (g) => { g.fillStyle = 'rgba(70,34,18,0.40)'; g.beginPath(); g.moveTo(30, 130); g.lineTo(80, 140); g.lineTo(200, 900); g.lineTo(80, 900); g.closePath(); g.fill(); DAD.hatch(69, 'rgba(24,14,8,0.55)', 150, [-130, 200, 290, 640], 30, 1.5, 0.9, 2.6)(g); } }); for (const q of HAND.pieces('press', { z: 196, skin: T.light, skin2: T.mid })) S.piece(q.path, q); S.restore(); }
  }
  const momLight = (o = {}) => ({ torch: { x: 520, y: 1800, z: 760, reach: 1250, r: 60, col: [3.7, 3.3, 2.6], aim: [520, 1180, 520, 420] }, lamp: { x: 900, y: 330, z: 520, reach: 620, r: 90, col: [2.0, 1.12, 0.44], ...(o.lamp || {}) }, amb: [0.080, 0.100, 0.135], exp: 1, tooth: 0.8, ao: 0.6, cast: 90 });
  // ------------------------------------------------------------------ the two of them, side by side, face on
  /** o: { dad: {...DAD.sitting, x, y}, fores: [[...DAD.fore]], girl: {...GIRL.front, x, y}, hats: [[kind, x, y, rad, scale]], lampA } */
  const DS = 1.13, GS = 1.20;
  // g: [x, y, rad, scale, k 0..1 (how far his fingers have come over)], where the colander is. The back of his hand first; then, over the crown, four fingertips
  // (the hand comes up behind it first, and only then do the fingers come over)
  function grip(S, [x, y, a, s, k], front) {
    const T = DAD.T, back = Math.min(1, k / 0.5), over = Math.max(0, (k - 0.45) / 0.55); S.save(); S.tr(x, y); S.rot(a); S.scale(s);
    if (!front) { S.save(); S.tr(0, 90 * (1 - back)); S.piece(shape('M -86 -30 C -92 -72 -76 -98 -36 -102 C 14 -106 54 -96 60 -66 L 58 -20 Z', { seed: 581, step: 14, jit: 0.6 }), { fill: T.mid, z: 150 }); S.restore(); }
    else for (let i = 0; i < 4; i++) { const cx = -66 + i * 34, top = -98 + [10, 0, 1, 11][i], L = [66, 78, 74, 60][i] * over; if (back < 1) continue; S.piece(P2((p) => p.roundRect(cx - 15, top, 30, L + 14, 15)), { fill: T.light, z: 206 + i }); S.piece(P2((p) => p.roundRect(cx - 17, top + L - 36, 34, 46, 14)), { fill: HAND.PLASTER[4 - i], z: 210 + i, deco: (g) => { g.fillStyle = 'rgba(255,250,238,0.92)'; g.fillRect(cx - 10, top + L - 26, 20, 20); g.fillStyle = 'rgba(0,0,0,0.30)'; for (const q of [-8, 0, 8]) { g.beginPath(); g.arc(cx + q, top + L + 2, 2, 0, 7); g.fill(); } } }); }
    S.restore();
  }
  function two(S, o = {}) {
    wall(S); windowAtNight(S, 118, 330); clock(S, 968, 420); if (o.monster !== null) monster(S, { x: 742, y: 820, s: 1.25, alpha: 0.55, ...(o.monster || {}) });
    const D = o.dad || {}, G = o.girl || {}; S.save(); S.tr(D.x ?? 664, D.y ?? 846); S.scale(DS); DAD.sitting(S, { mouth: 'shut', bump: true, z: 40, ...D }); if (o.behind) DAD.fore(S, o.behind, 112, 'arm'); S.restore(); const fist = (z) => { S.save(); S.tr(o.fist.x, o.fist.y); S.rot(o.fist.a); MAN.fist(S, { z, s: 1.30, flip: true }); S.restore(); }; if (o.fist && !o.fist.front) fist(114);
    for (const [sd, x, y, r, f] of [['L', 512 - 250 * (D.backL ?? 0), 1338, 1.80, 1], ['R', 1030 + 160 * (D.backR ?? 0), 1330, -1.72, -1]]) if (!(D.up || '').includes(sd) && !D.back) { S.save(); S.tr(x, y); S.rot(r); S.scale(f * 0.62, 0.62); S.tr(0, -134); for (const q of HAND.pieces('rest', { z: 104, skin: DAD.T.light, skin2: DAD.T.mid })) S.piece(q.path, q); S.restore(); }
    S.save(); S.tr(G.x ?? 262, G.y ?? 1090); S.scale(GS); GIRL.front(S, { z: 128, ...G }); S.restore();
    if (o.fores) { S.save(); S.tr(D.x ?? 664, D.y ?? 846); S.scale(DS); for (const A of o.fores) DAD.fore(S, A, A[7] ?? 146); S.restore(); }
    if (o.grip) grip(S, o.grip, false); for (const [k, x, y, a, s, zz] of o.hats || []) { S.save(); S.tr(x, y); S.rot(a); S.scale(s); if (k === 'colander') { S.tr(0, 110); GIRL.colander(S, { z: zz ?? 176 }); } else { S.tr(0, 215); DAD.hood(S, { z: zz ?? 170 }); } S.restore(); }
    if (o.grip) grip(S, o.grip, true); if (o.fist && o.fist.front) fist(206);
    table(S, 1420); S.piece(rect(-20, 1540, W + 40, 420), { fill: '#3b2415', z: 60 });
    S.save(); S.tr(0, 1424); cloth(S, 0); S.restore(); S.piece(shape('M 40 1500 C 240 1470 420 1500 640 1484 L 900 1500 C 930 1640 900 1800 930 1960 L 20 1960 C 50 1800 10 1650 40 1500 Z', { seed: 573, step: 34, jit: 1.2 }), { fill: '#42602c', z: 156, deco: (g) => { DAD.felt(44)(g); g.strokeStyle = 'rgba(8,18,4,0.5)'; g.lineWidth = 10; g.lineCap = 'round'; for (const [a, b, c, d] of [[200, 1520, 170, 1940], [420, 1510, 450, 1940], [700, 1500, 660, 1940]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 26, 1700, c, d); g.stroke(); } g.fillStyle = 'rgba(150,190,110,0.16)'; for (let j = 0; j < 12; j++) for (let i = 0; i < 22; i++) { const x = 20 + i * 46 + (j % 2) * 23, y = 1520 + j * 40; g.beginPath(); g.arc(x, y, 15, 0.15, 3); g.arc(x, y - 7, 15, 3, 0.15, true); g.fill(); } } });
    S.save(); S.tr(846, 1500); S.scale(1.06); PROPS.machine(S, { z: 170, needle: 0.6, wheel: 0.6 }); S.restore();
    S.save(); S.tr(904, -60); PROPS.lamp(S, { a: o.lampA ?? -0.1, len: 300 }); S.restore();
  }
  const twoLight = (o = {}) => { const b = bulb(o.lampA ?? -0.1); return { torch: { x: 430, y: 1720, z: 640, reach: 1250, r: 46, col: [4.4, 3.9, 3.1].map((v) => v * (o.k ?? 1)), aim: [470, 1010, 470, 380] }, lamp: { x: b.x, y: b.y - 20, z: 380, reach: 520, r: 70, col: [2.4, 1.30, 0.50] }, amb: [0.092, 0.116, 0.155], exp: 1, tooth: 0.8, ao: 0.6, cast: 110 }; };
  function twoGlow(g, o = {}) {
    const b = bulb(o.lampA ?? -0.1); g.save(); g.globalCompositeOperation = 'screen'; for (const [x, y, r, c, a] of [[b.x, b.y - 40, 240, '255,180,90', 0.75]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.35, `rgba(${c},${a * 0.34})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    const r = C.mulberry32(61); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,244,216,${0.08 + 0.24 * r()})`; g.beginPath(); g.arc(100 + r() * 860 + 8 * Math.sin((o.t ?? 0) * 0.8 + i), 380 + r() * 1000 - ((o.t ?? 0) * 10 + i * 7) % 60, 1 + 2.4 * r() * r(), 0, 7); g.fill(); } g.restore();
    const v = g.createRadialGradient(500, 960, 460, 540, 980, 1220); v.addColorStop(0, 'rgba(2,5,10,0)'); v.addColorStop(1, 'rgba(1,3,8,0.66)'); g.fillStyle = v; g.fillRect(0, 0, W, H); if (o.dark) { const d = g.createLinearGradient(0, 0, W * 0.8, 0); d.addColorStop(0, `rgba(1,3,10,${0.85 * o.dark})`); d.addColorStop(1, 'rgba(1,3,10,0)'); g.fillStyle = d; g.fillRect(0, 0, W, H); }
  }
  window.KITCHEN = { bulb, mom, momLight, two, twoLight, twoGlow, wall, monster, windowAtNight, shelf, clock, table, scraps, wide, light, glow };
})();
