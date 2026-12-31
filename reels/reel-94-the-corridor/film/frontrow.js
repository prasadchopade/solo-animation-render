// frontrow.js — where the growl's coming from. The front row, from the stage: him, asleep on a chair made for somebody of six, in
// a colander, with a wooden spoon at the ready. It's dark. All there is of anybody else is the whites of their eyes, and they're all on him.
(() => {
  const C = window.C, { W, H, lerp, clamp, mulberry32 } = C, { shape } = PAPER, { P2, rect, oval } = PROPS;
  const P = (S, d, seed, fill, z, o = {}) => S.piece(typeof d === 'string' ? shape(d, { seed, step: o.step ?? 16, jit: o.jit ?? 0.6 }) : d, { fill, z, deco: o.deco, rule: o.rule });
  // who's there: [x, y, size, hair]. Nearest last
  const ROW = [[196, 396, 0.60, 1], [606, 372, 0.56, 3], [960, 380, 0.62, 2], [1010, 560, 0.70, 0], [70, 560, 0.76, 2], [340, 560, 0.74, 0], [210, 716, 0.86, 1], [-260, 930, 1.02, 3], [1010, 1000, 1.02, 2]], SUN = [404, 400, 0.46];
  const HEAD = ['M -84 16 C -98 -46 -72 -104 0 -108 C 72 -104 98 -46 84 16 C 76 64 44 96 0 98 C -44 96 -76 64 -84 16 Z', 'M -78 10 C -88 -50 -58 -92 -24 -98 C -34 -132 -14 -154 8 -152 C 36 -150 46 -124 32 -98 C 64 -90 88 -48 78 10 C 74 60 42 92 0 94 C -42 92 -74 60 -78 10 Z', 'M -92 40 C -112 -20 -96 -96 -58 -112 C -20 -130 24 -128 58 -110 C 98 -94 112 -18 92 40 C 96 90 80 120 70 130 L -70 130 C -80 120 -96 90 -92 40 Z', 'M -80 20 C -92 -40 -78 -86 -40 -100 L -30 -128 L -8 -106 L 16 -134 L 30 -104 L 58 -116 L 62 -80 C 86 -50 88 -20 80 20 C 72 64 42 94 0 96 C -42 94 -72 64 -80 20 Z'];
  // how far each one's turned towards him, 0..1: they don't all go at once
  const turned = (o, i) => { const k = clamp(((o.turn ?? 1) * 1.7) - ((i * 7) % 10) * 0.07); return k * k * (3 - 2 * k); };
  const him = (S, o = {}) => { S.save(); S.tr(o.x ?? 430, o.y ?? 1580); S.scale(o.s ?? 1.46); MAN.asleep(S, { z: 150, jaw: 1, breath: 1, ...(o.dad || {}) }); S.restore(); };
  /** o: { turn 0..1, dad: {...}, t } */
  function scene(S, o = {}) {
    P(S, rect(-80, -80, W + 160, H + 160), 0, '#161a24', 0);
    { const [x, y, k] = SUN;              // a sunflower
      S.save(); S.tr(x + 16 * turned(o, 3), y); S.scale(k); for (let i = 0; i < 12; i++) { S.save(); S.rot(i * Math.PI / 6 + 0.1); P(S, 'M -26 -96 L 0 -172 L 26 -96 Z', 720 + i, '#b87c1a', 14 + (i % 2)); S.restore(); } P(S, oval(0, 0, 112), 0, '#c48c24', 18); P(S, oval(0, 4, 74, 78), 0, '#b98a66', 22); P(S, 'M -96 96 C -130 150 -140 260 -144 620 L 144 620 C 140 260 130 150 96 96 C 50 124 -50 124 -96 96 Z', 733, '#1a2c16', 12); S.restore(); }
    ROW.forEach(([x, y, k, h], i) => { const t = turned(o, i), dir = x < 560 ? 1 : -1; S.save(); S.tr(x + dir * 14 * t, y); S.scale(k); S.rot(dir * 0.06 * t); P(S, 'M -44 60 C -120 92 -196 118 -226 210 L -240 900 L 240 900 L 226 210 C 196 118 120 92 44 60 Z', 103, ['#1a2430', '#2a1a20', '#1c281f', '#28211a'][i % 4], 20 + i * 4); P(S, HEAD[h], 740 + i, ['#4a352a', '#5a3f2c', '#7a5834', '#3a2e30'][i % 4], 24 + i * 4); const SK = ['#b08260', '#6f4a33', '#c69a78', '#93694a', '#5f4029'][i % 5]; P(S, 'M -60 -24 C -64 -52 -36 -66 0 -66 C 36 -66 64 -52 60 -24 C 72 26 56 82 0 106 C -56 82 -72 26 -60 -24 Z', 760 + i, SK, 27 + i * 4, { step: 14, jit: 0.4, deco: (g) => { g.fillStyle = 'rgba(40,16,8,0.35)'; g.beginPath(); g.ellipse(dir * 10 * t, 26, 7, 5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(50,20,12,0.75)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-13 + dir * 10 * t, 50); g.quadraticCurveTo(dir * 10 * t, 47, 13 + dir * 10 * t, 50); g.stroke(); } }); S.restore(); });
    him(S, o);
  }
  const light = (o = {}) => ({ torch: { x: 300, y: 560, z: 760, reach: 1500, r: 90, col: [4.6, 3.45, 2.1], aim: [500, 1290, 520, 300], ...(o.stage || {}) }, lamp: { x: 900, y: 1000, z: 500, reach: 700, r: 120, col: [0.10, 0.12, 0.20] }, amb: o.amb || [0.060, 0.066, 0.100], exp: 1, tooth: 0.8, ao: 0.62, cast: 110 });
  function eyes(g, x, y, k, t, dir, blink) {                // two whites and where they're looking
    g.save(); g.translate(x + dir * 14 * t, y); g.rotate(dir * 0.06 * t); g.scale(k, k); const sh = dir * 20 * t; for (const m of [-1, 1]) { const w = m * dir > 0 ? 1 - 0.34 * t : 1; g.fillStyle = '#eef0ea'; g.beginPath(); g.ellipse(m * 30 + sh, 0, 17 * w, 18 * (1 - blink) + 1.5, 0, 0, 7); g.fill(); if (blink < 0.6) { g.fillStyle = '#05060a'; g.beginPath(); g.ellipse(m * 30 + sh + dir * 9 * t * w, 7 * t, 7.4 * w, 8, 0, 0, 7); g.fill(); } } g.restore();
  }
  function glow(g, o = {}) {
    const m = PAPER.mask((M) => him(M, o)), e = PAPER.mk(), q = e.getContext('2d'), T = o.t ?? 0;
    ROW.forEach(([x, y, k], i) => eyes(q, x, y - 8 * k, k * 1.05, turned(o, i), x < 560 ? 1 : -1, Math.max(0, 1 - Math.abs(((T * 0.9 + i * 0.37) % 2.6) - 0.12) / 0.07))); eyes(q, SUN[0], SUN[1], SUN[2] * 1.05, turned(o, 3), 1, 0);
    q.globalCompositeOperation = 'destination-out'; q.drawImage(m, 0, 0); g.save(); g.globalAlpha = 0.80; g.drawImage(e, 0, 0); g.restore();
    PAPER.rim(g, m, { dy: 6, dx: 6, a: 0.50, col: 'rgb(255,204,132)', blur: 1.2 });
    const v = g.createRadialGradient(520, 1180, 620, 540, 1080, 1300); v.addColorStop(0, 'rgba(4,4,10,0)'); v.addColorStop(1, 'rgba(3,3,9,0.70)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    if (o.snore) FINALE.snore(g, { n: 6, path: [[500, 1030], [440, 860], [330, 760], [352, 470]], size: [66, 170], ...o.snore }); if (o.whistle) FINALE.whistle(g, { x: 486, y: 1010, ...o.whistle });
  }
  window.FRONTROW = { scene, light, glow };
})();
