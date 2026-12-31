// search.js — they've gone up to find it, and there it is, on her bedroom wall, where it always was. Frame 0 again, from the same
// spot, in colour, with the bed empty and her standing at the foot of it in the hood. She lifts a hand. It lifts a claw.
// The light's the torch: Dad's behind her, in the corner, holding it.
(() => {
  const C = window.C, { W, H, lerp, clamp, mulberry32 } = C, { shape } = PAPER, { P2, rect, oval } = PROPS, HT = DAD.hatch;
  const P = (S, d, seed, fill, z, o = {}) => S.piece(typeof d === 'string' ? shape(d, { seed, step: o.step ?? 20, jit: o.jit ?? 0.7 }) : d, { fill, z, deco: o.deco, rule: o.rule });
  function wall(S) {                                         // the same paper as in the dark: a stripe and a sprig
    P(S, rect(-20, -20, W + 40, H + 40), 0, '#c9a86a', 0, { deco: (g) => { g.fillStyle = 'rgba(150,98,40,0.30)'; for (let x = 78; x < W; x += 116) g.fillRect(x - 3, -20, 6, H + 40); g.fillStyle = 'rgba(140,72,34,0.55)'; for (let j = 0, y = 60; y < H; y += 150, j++) for (let x = 20 + (j % 2) * 58; x < W + 20; x += 116) { g.save(); g.translate(x, y); for (let k = 0; k < 5; k++) { g.rotate(Math.PI * 2 / 5); g.beginPath(); g.ellipse(0, -13, 5.4, 11, 0, 0, 7); g.fill(); } g.restore(); } } });
  }
  // the quilt, and at last the colours of it
  const CLOTH = ['#a8483a', '#c98a3c', '#3f6d7a', '#d8c9a4', '#5d7a4a', '#7a4a6a', '#c46a4a', '#4a5a86'];
  function bed(S, o = {}) {
    const B = SHADOW.B, WD = '#6a3f24', grain = (g) => { const r = mulberry32(9); g.strokeStyle = 'rgba(40,18,6,0.35)'; g.lineWidth = 3; for (let k = 0; k < 40; k++) { const x = 200 + r() * 700, y = 1220 + r() * 380; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 50, y - 5, x + 110, y + 6, x + 190, y); g.stroke(); } };
    P(S, B.head, 31, WD, 24, { step: 22, deco: grain }); for (const x of [246, 874]) { S.save(); S.tr(x, 1420); P(S, B.post, 32, '#7a4a2c', 34, { step: 10 }); S.restore(); } for (const x of [400, 720]) { S.save(); S.tr(x, 1300); S.scale(0.6); P(S, B.post, 33, '#7a4a2c', 28, { step: 10 }); S.restore(); }
    P(S, B.pillow, 34, '#e4dac2', 40, { step: 20, deco: (g) => { g.strokeStyle = 'rgba(90,70,50,0.35)'; g.lineWidth = 5; for (const d of ['M 470 1290 Q 540 1320 640 1286', 'M 500 1340 Q 570 1350 620 1330']) g.stroke(new Path2D(d)); } });
    const Y = (v) => 1300 + 660 * Math.pow(v, 1.32), X = (u, v) => 558 + u * lerp(92, 640, Math.pow(clamp(v * 1.12), 0.62)) + 14 * Math.sin(v * 7 + u * 2), at = (u, v) => [X(u, v), Y(v) + 20 * u * u * (1 - v)], N = 7;
    P(S, B.blanket, 41, '#8a5a3a', 58, { step: 26, deco: (g) => { const r = mulberry32(71); let last = -1; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const kind = Math.floor(r() * 6), u0 = -1.02 + 2.04 * i / N, u1 = -1.02 + 2.04 * (i + 1) / N, v0 = j / N, v1 = (j + 1) / N, uv = (a, b) => at(lerp(u0, u1, a), lerp(v0, v1, b)); let c = (kind + i * 3 + j * 5) % CLOTH.length; if (c === last) c = (c + 1) % CLOTH.length; last = c;
        g.fillStyle = CLOTH[c]; g.beginPath(); for (const [a, b] of [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5]]) { const p = uv(a, b); a || b ? g.lineTo(...p) : g.moveTo(...p); } g.closePath(); g.fill(); g.strokeStyle = CLOTH[c]; g.lineWidth = 2; g.stroke();
        g.fillStyle = g.strokeStyle = c === 3 ? 'rgba(140,72,50,0.65)' : 'rgba(255,240,210,0.55)'; const k = lerp(0.5, 1.3, (j + 0.5) / N);
        if (kind < 2) for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) { const p = uv(0.17 + a * 0.22, 0.2 + b * 0.3); g.beginPath(); g.ellipse(p[0], p[1], 4 * k, 3 * k, 0, 0, 7); g.fill(); }
        else if (kind < 4) for (let a = 0; a < 5; a++) { g.lineWidth = 4 * k; g.beginPath(); g.moveTo(...uv(0.14 + a * 0.18, 0.06)); g.lineTo(...uv(0.14 + a * 0.18, 0.94)); g.stroke(); }
        else { const p = uv(0.5, 0.5); g.save(); g.translate(...p); g.scale(k * 1.5, k * 1.1); for (let n = 0; n < 6; n++) { g.rotate(Math.PI / 3); g.beginPath(); g.ellipse(0, -13, 5, 10, 0, 0, 7); g.fill(); } g.restore(); } }
      g.strokeStyle = 'rgba(250,240,220,0.65)'; g.lineWidth = 3; g.setLineDash([10, 8]); for (let j = 1; j < N; j++) { g.beginPath(); for (let a = 0; a <= 30; a++) { const p = at(-1 + 2 * a / 30, j / N); a ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); } for (let i = 1; i < N; i++) { g.beginPath(); for (let a = 0; a <= 24; a++) { const p = at(-1.02 + 2.04 * i / N, a / 24); a ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); } g.setLineDash([]); } });
    P(S, 'M -30 1640 C 120 1596 320 1580 540 1580 C 760 1580 960 1596 1110 1640 L 1110 1990 L -30 1990 Z', 35, WD, 84, { step: 26, deco: grain }); for (const x of [52, 1028]) { S.save(); S.tr(x, 1700); S.scale(1.9); P(S, B.post, 36, '#7a4a2c', 92, { step: 10 }); S.restore(); }
  }
  // her, from behind: the hood, its horns, the spikes going down her back and away along the tail; a spoon in one hand, the other going up
  function her(S, o = {}) {
    if (o.face) { S.save(); S.tr(o.x ?? 560, o.y ?? 1440); S.scale(o.s ?? 0.92); GIRL.front(S, { z: 120, hat: 'hood', hatY: -58, brow: -0.2, open: 1.05, mouth: 'grin', ...o.face }); S.restore(); return; }
    const T = DAD.T, z = 120, k = o.hand ?? 1, G1 = '#3b5327', G3 = '#4a6a34', PJ = GIRL.PJ, PJ_D = GIRL.PJ_D; S.save(); S.tr(o.x ?? 560, o.y ?? 1440); S.scale(o.s ?? 0.92); S.rot(o.tilt ?? 0);
    const limb = GIRL.arm, both = GIRL.both;
    S.save(); S.scale(-1, 1);                                // the hand that goes up is on the claw's side
    S.piece(limb(-112, 190, -210, 260, -196, 380, 42, 26), { fill: PJ_D, z: z - 6, deco: GIRL.stars }); S.save(); S.tr(-196, 392); S.rot(-0.5); GIRL.spoon(S, { z: z - 2 }); S.restore(); GIRL.fist(S, -196, 392, z + 2, -0.5);
    const hy = lerp(330, 8, k), hx = lerp(210, 258, k); S.piece(limb(112, 186, lerp(200, 236, k), lerp(270, 196, k), hx - 6, hy + 26, 42, 26), { fill: PJ_D, z: z - 6, deco: GIRL.stars }); S.save(); S.tr(hx, hy + 16); S.rot(0.12 + (o.wave ?? 0)); S.scale(0.52); S.tr(0, -128); for (const q of HAND.pieces(o.pose || 'claw', { z: z + 4, skin: GIRL.SKIN, skin2: GIRL.SKIN_D, kid: true, bare: true })) S.piece(q.path, q); S.restore(); S.restore();
    P(S, 'M -40 112 C -112 126 -148 176 -160 260 C -176 380 -182 520 -184 700 L 184 700 C 182 520 176 380 160 260 C 148 176 112 126 40 112 Z', 75, PJ, z, { step: 24, deco: (g) => { GIRL.stars(g); g.fillStyle = 'rgba(30,22,10,0.30)'; for (const L of [[[-150, 240], [-96, 300], [-120, 520], [-176, 560]], [[150, 240], [104, 320], [128, 560], [178, 540]]]) { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); } } });
    const th = o.thin ?? 1; S.save(); S.scale(th, 1); both(S, (sd) => { S.save(); S.tr(-88, 44); S.rot((o.bunch || [0, 0])[sd > 0 ? 0 : 1] * sd); S.tr(88, -44); P(S, 'M -84 40 C -112 20 -150 30 -166 70 C -180 120 -176 190 -164 250 L -152 220 L -142 262 L -128 224 L -114 256 L -106 214 L -96 230 C -92 170 -86 110 -84 40 Z', 77, T.hair, z + 6, { step: 14, deco: HT(50, 'rgba(150,122,100,0.45)', 50, [-180, 30, 100, 230], 36, 1.6, 0.35, 2.2) }); S.restore(); });
    // the hood from the back, and the strip of spikes that's all the dragon she's got on so far
    both(S, () => P(S, 'M 62 -108 C 96 -190 156 -236 172 -320 C 182 -376 172 -420 146 -462 C 214 -420 250 -340 226 -262 C 206 -196 160 -138 112 -82 Z', 531, T.bone, z + 10, { step: 14, deco: (g) => { g.strokeStyle = 'rgba(70,50,24,0.55)'; g.lineWidth = 5; for (let y = -100; y > -450; y -= 20) { g.beginPath(); g.moveTo(40, y - 14); g.quadraticCurveTo(140, y - 4, 260, y + 22); g.stroke(); } } }));
    P(S, 'M -128 70 C -146 -20 -128 -106 -62 -142 C -24 -160 24 -160 62 -142 C 128 -106 146 -20 128 70 C 92 104 40 116 0 116 C -40 116 -92 104 -128 70 Z', 532, G3, z + 16, { step: 18, deco: (g) => { DAD.felt(47)(g); g.fillStyle = 'rgba(150,190,110,0.22)'; for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) { const x = -140 + i * 40 + (j % 2) * 20, y = -140 + j * 32; g.beginPath(); g.arc(x, y, 13, 0.15, 3); g.arc(x, y - 7, 13, 3, 0.15, true); g.fill(); } g.strokeStyle = 'rgba(228,220,200,0.9)'; g.lineWidth = 5; g.lineJoin = 'round'; for (const m of [-1, 1]) { g.beginPath(); for (let i = 0; i < 22; i++) { const y = -140 + i * 12, x = m * (46 + 26 * Math.sin((y + 150) / 260 * 3)) + (i % 2 ? 7 : -7); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } } });
    S.restore(); P(S, 'M -34 100 L 34 100 L 46 300 L 38 700 L -38 700 L -46 300 Z', 533, G1, z + 12, { step: 30, deco: DAD.felt(48) }); for (let i = 0; i < 9; i++) { S.save(); S.tr(0, -112 + i * 84); S.scale((1.05 - Math.abs(i - 3) * 0.05) * (i < 3 ? th : 1), 1.05 - Math.abs(i - 3) * 0.05); P(S, 'M -30 18 L 0 -52 L 30 18 L 0 28 Z', 534 + i, T.rust, z + 22 + (i % 2), { step: 30, jit: 1 }); S.restore(); }
    S.restore();
  }
  // him, in the corner, nearer us than she is: the back of a colander, a lot of hair, two shoulders. o: { x, y, s, a }
  function him(S, o = {}) {
    const T = DAD.T, z = 190; S.save(); S.tr(o.x ?? 1000, o.y ?? 1560); S.scale(o.s ?? 1.62); S.rot(o.a ?? 0);
    P(S, 'M -70 120 C -170 142 -236 196 -262 300 L -276 640 L 276 640 L 262 300 C 236 196 170 142 70 120 Z', 541, '#39434c', z, { step: 30, deco: HT(60, 'rgba(210,216,222,0.12)', 200, [-270, 120, 540, 500], 22, 1.3, 0.5, 1.8) });
    P(S, 'M -104 -44 C -128 10 -132 66 -120 112 L -100 92 L -96 150 L -70 116 L -56 172 L -28 126 L -8 178 L 18 128 L 42 170 L 62 118 L 90 148 L 98 92 L 120 110 C 132 66 128 10 104 -44 Z', 542, T.hair, z + 14, { step: 16, jit: 1, deco: HT(61, 'rgba(130,106,88,0.50)', 120, [-130, -40, 260, 220], 34, 1.57, 0.4, 2.2) });
    for (const m of [-1, 1]) P(S, `M ${m * 112} 6 C ${m * 142} -8 ${m * 150} 26 ${m * 136} 52 C ${m * 128} 64 ${m * 116} 58 ${m * 112} 48 Z`, 543, T.mid, z + 10, { step: 10, jit: 0.4 });
    GIRL.colander(S, { z: z + 24 }); S.restore();
  }
  /** o: { hand 0..1 (how far up it is), tilt, thing: {...}, her: {...}, him: {...} | null } */
  function scene(S, o = {}) {
    const k = o.hand ?? 1; wall(S); STAGE.thing(S, { x: 620, y: 690, s: 0.94, blur: 5, jaw: 0.5, nod: (o.tilt ?? 0) - 0.06, arms: [[lerp(250, 176, k), lerp(1010, 560, k), lerp(300, 236, k), lerp(1080, 930, k), -0.16, 1]], hs: 0.92, by: 1080, bx: 690, fill: false, ...(o.thing || {}) }); bed(S); her(S, { hand: k, tilt: (o.tilt ?? 0) * 0.8, ...(o.her || {}) }); if (o.him) him(S, o.him);
  }
  const light = (o = {}) => ({ torch: { x: 520, y: 1560, z: 900, reach: 1250, r: 40, col: [4.6, 4.1, 3.2], aim: [520, 830, 560, 330], ...(o.torch || {}) }, lamp: { x: 60, y: 300, z: 700, reach: 700, r: 120, col: [0.10, 0.16, 0.30] }, amb: o.amb || [0.055, 0.070, 0.105], exp: 1, tooth: 0.8, ao: 0.62, cast: 60 });
  function glow(g, o = {}) {
    PAPER.rim(g, PAPER.mask((M) => her(M, { hand: o.hand ?? 1, tilt: (o.tilt ?? 0) * 0.8, ...(o.her || {}) })), { dy: 5, dx: 0, a: 0.40, col: 'rgb(255,226,170)' });
    g.save(); g.globalCompositeOperation = 'screen'; const q = g.createRadialGradient(520, 800, 60, 520, 830, 760); q.addColorStop(0, 'rgba(255,220,150,0.20)'); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); const r = mulberry32(59); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,238,204,${0.10 + 0.30 * r()})`; g.beginPath(); g.arc(120 + r() * 840, 260 + r() * 1100, 1 + 2.4 * r() * r(), 0, 7); g.fill(); } g.restore();
    const v = g.createRadialGradient(520, 860, 420, 540, 960, 1180); v.addColorStop(0, 'rgba(2,4,10,0)'); v.addColorStop(1, 'rgba(1,2,8,0.72)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  }
  window.SEARCH = { scene, light, glow };
})();
