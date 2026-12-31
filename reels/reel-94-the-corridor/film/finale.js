// finale.js — the last picture. Him at the bottom, asleep on a child's chair. Her over him, on the stage. On the wall behind them the
// thing from the first night, the same size, and his snore going up over its back, where the first line was scratched.
(() => {
  const C = window.C, { W, H, lerp, clamp } = C, { shape, mk } = PAPER, { P2, rect } = PROPS;
  const LIP = 1226;
  const her = (S, o = {}) => { S.save(); S.tr(o.x ?? 410, (o.y ?? 860) + 355); S.rot(o.lean ?? 0); S.tr(0, -355); S.scale(o.s ?? 0.36); DRAGON.bust(S, { z: 96, full: true, arms: [300, 286, 304, 34, 0.14], armsL: [306, 262, 330, -6, 0.10], head: 0.10, ...(o.girl || {}) }); S.restore(); };
  const him = (S, o = {}) => { S.save(); S.tr(o.x ?? 466, o.y ?? 1716); S.scale(o.s ?? 1.12); MAN.asleep(S, { z: 176, jaw: 0.85, breath: 0.6, bump: false, ...(o.dad || {}) }); S.restore(); };
  function front(S) {                                       // the front of the stage, and the hall's floor
    S.piece(rect(-20, LIP - 58, W + 40, 60), { fill: '#6d4327', z: 34, deco: (g) => { g.strokeStyle = 'rgba(40,18,6,0.55)'; g.lineWidth = 4; for (let i = -9; i < 20; i++) { g.beginPath(); g.moveTo(540 + (i - 5) * 96, LIP - 58); g.lineTo(540 + (i - 5) * 112, LIP + 4); g.stroke(); } } });
    S.piece(rect(-20, LIP, W + 40, 720), { fill: '#3a2417', z: 100, deco: (g) => { g.fillStyle = 'rgba(0,0,0,0.38)'; for (let i = 0; i < 12; i++) g.fillRect(-14 + i * 98, LIP, 5, 720); g.fillStyle = 'rgba(255,190,120,0.06)'; for (let i = 0; i < 12; i++) g.fillRect(-9 + i * 98, LIP, 30, 720); } });
    S.piece(rect(-20, LIP - 6, W + 40, 22), { fill: '#7d5030', z: 112 });
    for (let i = 0; i < 7; i++) { S.save(); S.tr(96 + i * 148, LIP + 4); S.scale(0.86); S.piece(P2((p) => { p.moveTo(-34, 10); p.quadraticCurveTo(-34, -30, 0, -32); p.quadraticCurveTo(34, -30, 34, 10); p.closePath(); }), { fill: '#9a7226', z: 126 }); S.restore(); }
  }
  /** o: { shadow: {...}, her: {...}, him: {...} | null, curtains } */
  function scene(S, o = {}) {
    STAGE.wall(S); STAGE.thing(S, { x: 508, y: 786, s: 0.86, blur: 3, jaw: 1, arms: [[196, 556, 236, 900, -0.16, 1], [884, 560, 900, 880, 0.16, -1]], hs: 0.80, by: 1060, fill: false, ...(o.shadow || {}) });
    front(S); her(S, o.her); STAGE.curtains(S, { open: 1.12, ...(o.curtains || {}) }); if (o.him !== null) him(S, o.him);
  }
  const light = (o = {}) => ({ torch: { x: 500, y: LIP - 4, z: 300, reach: 760, r: 46, col: [3.7, 2.85, 1.85], ...(o.foot || {}) }, lamp: { x: 320, y: 700, z: 900, reach: 1000, r: 90, col: [0.95, 0.80, 0.66], ...(o.spot || {}) }, amb: o.amb || [0.070, 0.058, 0.066], exp: 1, tooth: 0.8, ao: 0.62, cast: 46 });
  function glow(g, o = {}) {
    PAPER.rim(g, PAPER.mask((M) => her(M, o.her)), { dy: -4, dx: 2, a: 0.44, col: 'rgb(255,206,140)' });
    const m = o.him === null ? null : PAPER.mask((M) => him(M, o.him));
    const c = mk(), q = c.getContext('2d');                // the footlights and their haze: behind him
    const h = q.createLinearGradient(0, LIP + 130, 0, 640); h.addColorStop(0, 'rgba(255,170,80,0)'); h.addColorStop(0.17, 'rgba(255,170,80,0.34)'); h.addColorStop(0.5, 'rgba(255,150,60,0.10)'); h.addColorStop(1, 'rgba(255,140,50,0)'); q.fillStyle = h; q.fillRect(0, 600, W, LIP - 460);
    for (let i = 1; i < 6; i++) { const x = 96 + i * 148, y = LIP - 12, r = 128, k = q.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, 'rgba(255,226,160,0.90)'); k.addColorStop(0.26, 'rgba(255,190,96,0.30)'); k.addColorStop(1, 'rgba(255,170,70,0)'); q.fillStyle = k; q.fillRect(x - r, y - r, 2 * r, 2 * r); }
    const r = C.mulberry32(57); for (let i = 0; i < 110; i++) { const x = 120 + r() * 840, y = 560 + r() * 700, k = 1 + 2.8 * r() * r(); q.fillStyle = `rgba(255,214,150,${(0.08 + 0.36 * r()) * (y - 480) / 800})`; q.beginPath(); q.arc(x, y, k, 0, 7); q.fill(); }
    if (m) { q.globalCompositeOperation = 'destination-out'; q.drawImage(m, 0, 0); }
    g.save(); g.globalCompositeOperation = 'screen'; g.drawImage(c, 0, 0); g.restore();
    if (m) { PAPER.rim(g, m, { dy: 7, dx: 0, a: 0.72, col: 'rgb(255,190,112)', blur: 1.2 }); PAPER.rim(g, m, { dy: 2, dx: 5, a: 0.28, col: 'rgb(255,180,100)', blur: 1.2 }); }
    // the rows behind him, close to us and out of focus
    const hm = PAPER.mask((M) => { for (const [x, y, k, d] of [[-6, 1690, 1.5, 'M -92 30 C -112 -30 -96 -96 -58 -110 C -30 -132 34 -128 58 -108 C 98 -92 108 -28 90 30 C 80 76 46 100 0 102 C -46 100 -80 76 -92 30 Z'], [1082, 1730, 1.4, 'M -74 10 C -84 -50 -56 -92 -24 -98 C -34 -128 -14 -150 8 -148 C 34 -146 44 -122 32 -98 C 62 -90 84 -48 74 10 C 72 60 40 90 0 92 C -40 90 -72 60 -74 10 Z']]) { M.save(); M.tr(x, y); M.scale(k); M.piece(shape(d, { seed: 102, step: 12, jit: 0.8 })); M.piece(shape('M -44 60 C -120 92 -196 118 -226 210 L -240 460 L 240 460 L 226 210 C 196 118 120 92 44 60 Z', { seed: 103 })); M.restore(); } }, '#050302');
    g.save(); g.filter = 'blur(4px)'; g.drawImage(hm, 0, 0); g.restore(); PAPER.rim(g, hm, { dy: 5, a: 0.30, col: 'rgb(255,170,90)', blur: 3 });
    const v = g.createRadialGradient(540, 900, 500, 540, 960, 1160); v.addColorStop(0, 'rgba(10,2,0,0)'); v.addColorStop(1, 'rgba(6,1,0,0.80)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    if (o.snore) snore(g, o.snore);
  }
  // his snore: from his mouth, small, up past her and over the back of the thing. o: { prog 0..1, n, seed }
  function snore(g, o = {}) {
    const n = o.n ?? 8, P = o.path || [[516, 1210], [580, 1020], [1040, 1080], [760, 520]], at = (t) => { const m = 1 - t; return [0, 1].map((k) => m * m * m * P[0][k] + 3 * m * m * t * P[1][k] + 3 * m * t * t * P[2][k] + t * t * t * P[3][k]); };
    const [k0, k1] = o.size || [54, 200], size = (i) => lerp(k0, k1, Math.pow(i / (n - 1), 1.35)), gap = [0]; for (let i = 1; i < n; i++) gap.push(gap[i - 1] + (size(i - 1) + size(i)) / 2);      // each letter clear of the last one
    const L = [[0, 0]]; let len = 0, q = at(0); for (let k = 1; k <= 200; k++) { const p = at(k / 200); len += Math.hypot(p[0] - q[0], p[1] - q[1]); L.push([len, k / 200]); q = p; }
    const [T, sk] = o.shake || [0, 0]; for (let i = 0; i < n; i++) { const a = clamp((o.prog ?? 1) * n - i); if (a <= 0) break; const d = gap[i] / gap[n - 1] * len, t = L.find((v) => v[0] >= d - 0.01)[1], [x0, y0] = at(t), k = size(i), u = i / (n - 1), dr = (o.drop || (() => [0, 0, 1]))(i, n), x = x0 + sk * MV.jit(T, 70 + i, 22) + dr[0], y = y0 + sk * MV.jit(T, 90 + i, 22) + dr[1]; if (dr[2] <= 0) continue; CRAYON.word(g, i ? 'R' : 'G', x, y + k * 0.4, { alpha: (o.alpha ?? 1) * dr[2], boil: Math.floor(T * 10) % 4, size: k, w: Math.max(5, k * 0.135), seed: 60 + i * 7, align: 0.5, tilt: lerp(14, -10, u) + (i % 2 ? 4 : -4) + (dr[3] ?? 0), prog: a, passes: 2, halo: 8, jig: 0.02, bare: 0.45 }); }
  }
  // and the other half of it: a small whistle. The letters come out between his lips one at a time and push the first ones along,
  // so it reads the right way round however far it's got. o: { x, y, prog 0..1, n, t, size, gap }
  function whistle(g, o = {}) {
    const n = o.n ?? 7, W0 = 'fweeeeeee', out = (o.prog ?? 1) * n, gap = o.gap ?? 45; for (let i = 0; i < n; i++) { const d = out - i; if (d <= 0) break; const x = o.x - 14 - d * gap, y = o.y - 10 - d * (o.rise ?? 15) - 17 * Math.sin(d * 1.1 + (o.t ?? 0) * 5), k = (o.size ?? 54) * (0.86 + 0.14 * Math.min(1, d)); CRAYON.word(g, W0[i], x, y + k * 0.7, { size: k * 1.5, w: k * 0.17, seed: 90 + i * 5, align: 0.5, tilt: 15 * Math.cos(d * 1.1 + (o.t ?? 0) * 5), prog: clamp(d * 2.2), halo: 7, bare: 0.4, alpha: clamp((o.fade ?? 1)) }); }
  }
  window.FINALE = { whistle, scene, light, glow, snore, her, him };
})();
