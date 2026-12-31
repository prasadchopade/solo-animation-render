// climb.js — back up the stairs to look for it. Her in front, in the hood, spoon at the ready; and three stairs behind, on tiptoe, in the
// colander, holding the end of the tail like a bride's: him. The staircase from before, from the same side, with the light on.
// World units are px at zoom 1: stair i's top is at (-(i + 0.5) * SW, -i * SH), so up is to the left.
(() => {
  const C = window.C, { W, H, lerp, clamp, mulberry32 } = C, { shape } = PAPER, { P2, rect, oval } = PROPS, SW = 122, SH = 104, Z = 0.72, D2 = Math.PI / 180;
  const sx = (i) => -(i + 0.5) * SW, sy = (i) => -i * SH;
  const P = (S, d, seed, fill, z, o = {}) => S.piece(typeof d === 'string' ? shape(d, { seed, step: o.step ?? 20, jit: o.jit ?? 0.7 }) : d, { fill, z, deco: o.deco, rule: o.rule });
  function wall(S, c) {
    const x0 = c.x - 760 / c.z, x1 = c.x + 760 / c.z, y0 = c.y - 1120 / c.z, y1 = c.y + 1120 / c.z;
    P(S, rect(x0, y0, x1 - x0, y1 - y0), 0, '#c9a86a', 0, { deco: (g) => { g.fillStyle = 'rgba(150,98,40,0.30)'; for (let x = Math.floor(x0 / 116) * 116; x < x1; x += 116) g.fillRect(x - 3, y0, 6, y1 - y0); g.fillStyle = 'rgba(140,72,34,0.55)'; for (let j = Math.floor(y0 / 150); j * 150 < y1; j++) for (let i = Math.floor(x0 / 116); i * 116 < x1; i++) { g.save(); g.translate(i * 116 + 58, j * 150 + (Math.abs(i) % 2) * 75); for (let k = 0; k < 5; k++) { g.rotate(Math.PI * 2 / 5); g.beginPath(); g.ellipse(0, -13, 5.4, 11, 0, 0, 7); g.fill(); } g.restore(); } } });
    // a rail on the wall, going up with them
    const i0 = Math.floor(-x1 / SW) - 1, i1 = Math.ceil(-x0 / SW) + 1, R = 560; P(S, P2((p) => { p.moveTo(sx(i0), sy(i0) - R - 14); p.lineTo(sx(i1), sy(i1) - R - 14); p.lineTo(sx(i1), sy(i1) - R + 14); p.lineTo(sx(i0), sy(i0) - R + 14); p.closePath(); }), 0, '#6a3f24', 26); for (let i = i0; i <= i1; i += 2) { P(S, rect(sx(i) - 7, sy(i) - R, 14, 44, 5), 0, '#4c2c18', 18); }
    // the stairs: boards underneath, a nosing on every one, and a runner down the middle of them
    let d = [[sx(i0) + SW / 2, y1 + 200], [sx(i0) + SW / 2, sy(i0)]]; for (let i = i0; i <= i1; i++) d.push([sx(i) - SW / 2, sy(i)], [sx(i) - SW / 2, sy(i + 1)]); d.push([x0 - 200, sy(i1 + 1)], [x0 - 200, y1 + 200]);
    P(S, P2((p) => { d.forEach((q, k) => (k ? p.lineTo(...q) : p.moveTo(...q))); p.closePath(); }), 0, '#5d3820', 44, { deco: (g) => { g.strokeStyle = 'rgba(30,12,2,0.35)'; g.lineWidth = 5; for (let x = Math.floor(x0 / 74) * 74; x < x1; x += 74) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); } } });
    P(S, P2((p) => { const a = i0, b = i1; p.moveTo(sx(a) + SW / 2, sy(a) + 96); p.lineTo(sx(b) - SW / 2, sy(b + 1) + 96); p.lineTo(sx(b) - SW / 2, sy(b + 1) + 124); p.lineTo(sx(a) + SW / 2, sy(a) + 124); p.closePath(); }), 0, '#7a4a2a', 52);
    for (let i = i0; i <= i1; i++) { P(S, rect(sx(i) - SW / 2 - 10, sy(i) - 2, SW + 16, 17, 6), 0, '#96602f', 66); P(S, rect(sx(i) - SW / 2 + 2, sy(i + 1) + 14, 13, SH - 14), 0, '#8c2f26', 60); P(S, rect(sx(i) - SW / 2 + 2, sy(i) - 8, SW, 9), 0, '#a43a2d', 68); }
  }
  // hip to ankle, two bones, the knee always forward (f: which way forward is). → [hip, knee, ankle]
  const bone = (Hp, A, a, b, f = 1) => { const dx = A[0] - Hp[0], dy = A[1] - Hp[1], L = Math.hypot(dx, dy), d = Math.min(L, a + b - 0.5), c = (a * a + d * d - b * b) / (2 * d), h = Math.sqrt(Math.max(0, a * a - c * c)) * f, ux = dx / L, uy = dy / L, k = [Hp[0] + ux * c + uy * h, Hp[1] + uy * c - ux * h]; return [Hp, k, A]; };
  // One stair, on tiptoe, by somebody who doesn't want to. f 0..1: sink back; put a foot out over the next stair; touch it, take it away, touch it again;
  // and only then go up on to it, on their toes, a bit too high, and come down. The foot that's been left behind hangs in the air, and that's where they freeze
  function gait(n, f, amp = 1) {
    const { K } = MV, X = sx(n), Y = sy(n), X1 = sx(n + 1), Y1 = sy(n + 1), left = [sx(n - 1) - 26, sy(n - 1) - 62];
    return { n, f, x: K(f, [0, X], [0.24, X + 13 * amp, 'sine'], [0.52, X + 9 * amp], [0.80, X1 - 5, 'io'], [1, X1, 'sine']), y: K(f, [0, Y], [0.24, Y + 30 * amp, 'sine'], [0.36, Y + 36 * amp, 'sine'], [0.52, Y + 25 * amp, 'sine'], [0.81, Y1 - 27 * amp, 'io'], [1, Y1, 'sine']),
      stand: K(f, [0, [X, Y]], [0.64, [X, Y]], [1, [X - 26, Y - 62], 'io']), out: K(f, [0, left], [0.26, [X1 + 36, Y1 - 62], 'io'], [0.36, [X1 + 22, Y1 - 2], 'in2'], [0.46, [X1 + 20, Y1 - 40], 'out2'], [0.57, [X1, Y1], 'in2'], [1, [X1, Y1]]),
      heelS: K(f, [0, 0.45], [0.30, 0.25], [0.64, 0.9, 'io'], [1, 0.7]), heelO: K(f, [0, 0.7], [0.26, 0.55], [0.36, 1, 'in2'], [0.46, 0.6], [0.58, 0.5], [0.80, 1, 'io'], [1, 0.45, 'sine']), lean: K(f, [0, 0], [0.24, 0.05, 'sine'], [0.36, -0.03, 'sine'], [0.52, 0.03], [0.70, -0.09, 'io'], [1, 0, 'sine']) };
  }
  // steps: [[when it starts, how long it takes], ...]. Between two of them they stand there, one foot in the air
  const walk = (v, L, n0, amp) => { let n = n0; for (const [a, d] of L) { if (v < a) break; if (v < a + d) return gait(n, (v - a) / d, amp); n++; } return gait(n, 0, amp); };
  /** o: { w: walk(...), lift (px: a bob), look, lookY, lid, brow, spoon (rad), tilt, bunch } → her head's middle */
  const girlAt = (o) => [o.w.x - 6, o.w.y - 700 * Z + (o.lift ?? 0)];
  function girl(S, o = {}) {
    const [X, Y] = girlAt(o), K = KID.K, M = MORNING, w = o.w, loc = (p) => [(X - p[0]) / Z + 58, (p[1] - Y) / Z], z = 104, hip = [-22, 372], T = DAD.T, SK = GIRL.SKIN, st = GIRL.stars, stars = (g) => { g.save(); g.scale(0.9, 0.9); st(g); g.restore(); };
    S.save(); S.tr(X, Y); S.scale(-Z, Z);
    const leg = (p, hl, zz, dark) => { const toe = loc(p), a = 0.95 * hl, A = [toe[0] - 58 * Math.cos(a) + 34 * Math.sin(a), toe[1] - 58 * Math.sin(a) - 34 * Math.cos(a)], L = bone(hip, A, 176, 174); S.save(); S.tr(A[0], A[1]); S.rot(a); P(S, 'M -20 0 L 18 -4 C 24 8 48 12 58 22 C 60 32 52 34 42 34 L -16 34 C -26 28 -24 12 -20 0 Z', 464, SK, zz, { step: 12, jit: 0.4 }); S.restore(); P(S, PROPS.leg(...L, [54, 43, 30], 0.36).path, 0, dark ? GIRL.PJ_D : GIRL.PJ, zz + 1, { deco: stars }); };
    const nearOut = w.n % 2 === 0, FN = nearOut ? [w.out, w.heelO] : [w.stand, w.heelS], FF = nearOut ? [w.stand, w.heelS] : [w.out, w.heelO];
    leg(...FF, z - 10, true); S.save(); S.tr(hip[0], hip[1]); S.rot(-w.lean); S.tr(-hip[0], -hip[1]);
    P(S, M.limb([[-6, 176], [74, 236], [104, 316]], [34, 30, 24]), 0, GIRL.PJ_D, z - 6, { deco: stars }); S.save(); S.tr(108, 330); GIRL.fist(S, 0, 0, z - 5, 0.6); S.restore();
    S.restore(); leg(...FN, z + 4, false); S.save(); S.tr(hip[0], hip[1]); S.rot(-w.lean); S.tr(-hip[0], -hip[1]);
    P(S, K.top, 401, GIRL.PJ, z + 8, { step: 20, deco: (g) => { stars(g); g.fillStyle = 'rgba(30,22,10,0.28)'; g.beginPath(); g.moveTo(-94, 150); g.lineTo(-40, 230); g.lineTo(-52, 410); g.lineTo(-110, 410); g.closePath(); g.fill(); } });
    // the spikes down her back
    for (let i = 0; i < 4; i++) { S.save(); S.tr(-74 - i * 7, 150 + i * 74); S.rot(-1.40); S.scale(0.92); P(S, 'M -30 14 L 2 -50 L 30 14 Z', 534 + i, T.rust, z + 6, { step: 30, jit: 1 }); S.restore(); } P(S, 'M -44 104 C -84 130 -96 240 -100 410 L -60 412 C -58 280 -46 190 -14 116 Z', 533, '#3b5327', z + 11, { step: 24, deco: DAD.felt(48) });
    S.save(); S.tr(4, 90); S.rot(-(o.tilt ?? 0)); S.tr(-4, -90);
    KID.head(S, { z: z + 18, skin: SK, roar: 0, look: o.look ?? 0.6, lookY: o.lookY ?? 0, lid: o.lid ?? 1.15, brow: o.brow ?? 0.2, mouth: o.mouth || 'hm' });
    S.save(); S.scale(-1 / 1.04, 1 / 1.04); S.tr(14, 214); S.scale(1.15); DRAGON.hoodSide(S, z + 2); S.restore();
    S.save(); S.tr(-62, 44); S.rot(-(o.bunch ?? 0)); P(S, 'M 6 -30 C -22 -44 -62 -30 -78 14 C -92 56 -88 100 -78 140 L -69 120 L -62 156 L -50 124 L -38 150 L -30 116 L -20 132 C -16 98 -4 56 18 18 Z', 404, T.hair, z + 50, { step: 13, deco: DAD.hatch(50, 'rgba(150,122,100,0.45)', 40, [-96, -40, 120, 190], 36, 1.62, 0.35, 2.2) }); S.save(); S.tr(0, -14); S.rot(0.9); S.scale(0.70); PROPS.bow(S, { z: z + 56 }); S.restore(); S.restore();
    S.restore();
    const h = o.hand || [146, 176]; P(S, M.limb([[-24, 176], [70, 278], h], [36, 32, 25]), 0, GIRL.PJ, z + 54, { deco: stars }); S.save(); S.tr(h[0] + 10, h[1] - 10); S.rot(o.spoon ?? 0.30); GIRL.spoon(S, { z: z + 56 }); S.restore(); GIRL.fist(S, h[0] + 10, h[1] - 10, z + 58, o.spoon ?? 0.30);
    S.restore(); S.restore();
  }
  // the tail, from the small of her back to his finger and thumb: [x, y] points it goes through
  function tail(S, Q, z = 96) {
    const n = Q.length - 1, at = (t) => { const u = Math.min(0.9999, Math.max(0, t)) * n, i = Math.floor(u), f = u - i, a = Q[Math.max(0, i - 1)], b = Q[i], c = Q[i + 1], d = Q[Math.min(n, i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); }, ang = (t) => { const p = at(t - 0.01), q = at(t + 0.01); return Math.atan2(q[1] - p[1], q[0] - p[0]); };
    for (let i = 0; i < 11; i++) { const t = 0.04 + i * 0.088, p = at(t), a = ang(t), w = lerp(34, 11, t); S.save(); S.tr(p[0] + Math.sin(a) * w * 0.8, p[1] - Math.cos(a) * w * 0.8); S.rot(a); S.scale(lerp(0.95, 0.42, t)); P(S, 'M -30 12 L 4 -54 L 30 12 Z', 86, DAD.T.rust, z - 2, { step: 30 }); S.restore(); }
    P(S, P2((p) => { const L = [], R = []; for (let i = 0; i <= 44; i++) { const t = i / 44, q = at(t), a = ang(t), w = lerp(34, 9, t); L.push([q[0] - Math.sin(a) * w, q[1] + Math.cos(a) * w]); R.push([q[0] + Math.sin(a) * w, q[1] - Math.cos(a) * w]); } [...L, ...R.reverse()].forEach((v, i) => (i ? p.lineTo(v[0], v[1]) : p.moveTo(v[0], v[1]))); p.closePath(); }), 0, '#3f5a2c', z, { deco: (g) => { g.strokeStyle = 'rgba(240,232,214,0.9)'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 60; i++) { const q = at(i / 60), a = ang(i / 60), k = (i % 2 ? 1 : -1) * lerp(8, 3, i / 60); i ? g.lineTo(q[0] - Math.sin(a) * k, q[1] + Math.cos(a) * k) : g.moveTo(...q); } g.stroke(); } });
  }
  /** o: { q, lift, nod, look, lookY, lid, brow, hold: [x, y] his finger and thumb, torch: [x, y, rad] in his own units } → his throat */
  const dadAt = (o) => [o.w.x + 6, o.w.y - 988 * Z + (o.lift ?? 0)];
  function dad(S, o = {}) {
    const [X, Y] = dadAt(o), M = MORNING, w = o.w, loc = (p) => [(p[0] - X) / Z - 62, (p[1] - Y) / Z], z = 88, hip = [30, 480], T = M.T, lean = (o.hunch ?? -0.10) + w.lean;
    const leg = (p, hl, zz, dark) => { const toe = loc(p), h = -0.25 - 0.62 * hl, an = [66, -66], L = bone(hip, [toe[0] + an[0] * Math.cos(h) - an[1] * Math.sin(h), toe[1] + an[0] * Math.sin(h) + an[1] * Math.cos(h)], 292, 288, -1); const G = PROPS.leg(...L, [104, 74, 48], 0.26); P(S, G.path, 0, dark ? '#6f6c62' : '#8f8b7f', zz, { deco: (g) => { g.save(); g.strokeStyle = '#54647a'; g.globalAlpha = 0.85; g.lineWidth = 13; g.lineJoin = 'round'; for (const u of [-0.70, -0.24, 0.22, 0.68]) g.stroke(G.line(u)); g.restore(); } }); S.save(); S.tr(toe[0], toe[1]); S.rot(h); S.tr(66, -56); P(S, 'M -92 52 C -104 16 -66 0 -26 2 L 58 -4 C 76 14 76 40 74 54 Z', 603, dark ? '#4a3022' : '#6a4532', zz + 4, { step: 16, deco: (g) => { g.strokeStyle = 'rgba(220,196,160,0.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-84, 40); g.lineTo(66, 36); g.stroke(); } }); S.restore(); };
    const nearOut = w.n % 2 === 0, FN = nearOut ? [w.out, w.heelO] : [w.stand, w.heelS], FF = nearOut ? [w.stand, w.heelS] : [w.out, w.heelO], up = (f) => { S.save(); S.tr(hip[0], hip[1]); S.rot(lean); S.tr(-hip[0], -hip[1]); f(); S.restore(); };
    S.save(); S.tr(X, Y); S.scale(Z);
    leg(...FF, z - 22, true);
    const HD = [(o.hold[0] - X) / Z, (o.hold[1] - Y) / Z]; M.arm(S, [-20, 110, -120, 330, HD[0] + 34, HD[1] + 34, 0], { hand: false, z: z - 14 }); S.save(); S.tr(...HD); S.rot(o.holdA ?? -0.9); MAN.fist(S, { z: z + 12, s: 1.42, flip: true }); S.restore();
    leg(...FN, z + 4, false);
    up(() => P(S, M.D.tee, 606, '#39434c', z + 12, { step: 30, jit: 1, deco: (g) => { M.cloth([-140, -60, 380, 600], 260)(g); g.fillStyle = 'rgba(8,12,16,0.30)'; g.beginPath(); g.moveTo(160, 40); g.lineTo(230, 200); g.lineTo(210, 520); g.lineTo(110, 520); g.lineTo(150, 300); g.closePath(); g.fill(); } }));
    up(() => { S.save(); S.tr(16, -10 + (o.sink ?? 0)); S.rot(o.nod ?? -0.12); S.scale(0.90); S.tr(-16, -206); MAN.head(S, { z: z + 26, jaw: o.jaw ?? 0.05, lid: o.lid ?? 1, look: o.look ?? -0.6, lookY: o.lookY ?? 0.1, brow: o.brow ?? 1, bump: true, beard: 0.92, bowA: o.bowA ?? 0, bow: '#c23a28', bowDark: '#8f2618' }); S.save(); S.tr(14, -92); S.rot(0.10 + (o.hat ?? 0)); S.scale(1.06); GIRL.colander(S, { z: z + 60 }); S.restore(); S.restore(); });
    const Q = o.torch || [-196, 196, 3.30]; S.save(); S.tr(Q[0], Q[1]); S.rot(Q[2]); S.scale(1.5); GIRL.torch(S, { z: z + 62 }); S.restore(); M.arm(S, [44, 110, -10, 336, Q[0] + 26, Q[1] + 58, 0], { hand: false, z: z + 60 }); S.save(); S.tr(Q[0] - 14, Q[1]); S.rot(Q[2] + Math.PI / 2 - Math.PI * 2); MAN.fist(S, { z: z + 74, s: 1.42, flip: true }); S.restore();
    S.restore();
  }
  const lens = (o) => { const [X, Y] = dadAt(o), Q = o.torch || [-196, 196, 3.30]; return [X + (Q[0] + Math.cos(Q[2]) * 142) * Z, Y + (Q[1] + Math.sin(Q[2]) * 142) * Z]; };
  /** o: { cam, girl: {...}, dad: {...}, sway (px, how far the tail's middle hangs) } */
  function scene(S, o) {
    const c = o.cam, G = girlAt(o.girl), hold = o.dad.hold, a = [G[0] + 64, G[1] + 268], m = [(a[0] + hold[0]) / 2, (a[1] + hold[1]) / 2 + 74 + (o.sway ?? 0)]; MV.through(S, c, () => { wall(S, c); tail(S, [a, [lerp(a[0], m[0], 0.5) + 6, lerp(a[1], m[1], 0.62) + 8], m, [lerp(m[0], hold[0], 0.55), lerp(m[1], hold[1], 0.42)], hold, [hold[0] + 26, hold[1] + 40]], 96); dad(S, o.dad); girl(S, o.girl); });
  }
  const light = (o) => { const [x, y] = lens(o.dad), G = girlAt(o.girl); return MV.lit({ torch: { x: x + 30, y: y + 20, z: 330, reach: 1000, r: 34, col: [5.6, 5.0, 3.9], aim: [G[0] - 40, G[1] + 150, 470, 330] }, lamp: { x: o.dad.w.x + 420, y: o.dad.w.y - 120, z: 620, reach: 760, r: 90, col: [0.95, 0.56, 0.24] }, amb: [0.082, 0.104, 0.150], exp: 1, tooth: 0.8, ao: 0.6, cast: 150 }, o.cam); };
  function glow(g, o, t = 0) {
    const [x, y] = lens(o.dad), G = girlAt(o.girl); MV.over(g, o.cam, () => { g.save(); g.globalCompositeOperation = 'screen'; const tx = G[0] - 260, ty = G[1] + 90, q = g.createLinearGradient(x, y, tx, ty); q.addColorStop(0, 'rgba(255,240,205,0.42)'); q.addColorStop(0.4, 'rgba(255,238,200,0.16)'); q.addColorStop(1, 'rgba(255,236,196,0)'); g.filter = 'blur(12px)'; g.fillStyle = q; g.beginPath(); g.moveTo(x, y - 18); g.lineTo(tx, ty - 330); g.lineTo(tx, ty + 330); g.lineTo(x, y + 18); g.closePath(); g.fill(); g.filter = 'none'; const k = g.createRadialGradient(x, y, 0, x, y, 110); k.addColorStop(0, 'rgba(255,242,210,0.85)'); k.addColorStop(0.35, 'rgba(255,240,205,0.28)'); k.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = k; g.fillRect(x - 110, y - 110, 220, 220);
      const r = mulberry32(62); for (let i = 0; i < 50; i++) { const u = 0.08 + 0.8 * r(), v = (r() - 0.5) * 560 * u; g.fillStyle = `rgba(255,244,216,${0.12 + 0.30 * r()})`; g.beginPath(); g.arc(lerp(x, tx, u) + 6 * Math.sin(t + i), lerp(y, ty, u) + v, 1.1 + 2.4 * r() * r(), 0, 7); g.fill(); } g.restore(); });
    const v = g.createRadialGradient(520, 900, 480, 540, 960, 1200); v.addColorStop(0, 'rgba(2,4,10,0)'); v.addColorStop(1, 'rgba(1,2,8,0.74)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  }
  window.CLIMB = { scene, light, glow, girlAt, dadAt, lens, walk, sx, sy, Z };
})();
