// stairs.js — the house, cut open. At the bottom a door with the light coming out of it; up the stairs, her door, her bed, her wall.
// One tall picture that shows how a lamp in the kitchen puts a thing on a bedroom wall. She comes down towards it.
(() => {
  const C = window.C, { W, H, lerp, clamp } = C, { shape, mk } = PAPER, INK = '#070302', CAST = '#1c0904';
  const UP = 930, DOWN = 1690, X0 = 352, X1 = 812, N = 10, SW = (X1 - X0) / N, SH = (DOWN - UP) / N;          // the landing, the ground floor, the stairs between them
  const DOOR = [902, 1290, 118, DOWN - 1290];                                                               // the kitchen's
  let WALL = null;
  // the stair wall, lit from the door at the bottom: hottest there, and dying away up the stairs
  function wall() {
    if (WALL) return WALL; const c = mk(), g = c.getContext('2d'); g.fillStyle = '#4a1805'; g.fillRect(0, 0, W, H);
    const q = g.createRadialGradient(960, 1450, 40, 900, 1340, 1600); q.addColorStop(0, '#fff2bd'); q.addColorStop(0.10, '#ffe092'); q.addColorStop(0.30, '#ffbb4e'); q.addColorStop(0.58, '#f38c22'); q.addColorStop(0.82, '#b9530f'); q.addColorStop(1, '#5e2106'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.10; g.strokeStyle = '#6b2404'; g.lineWidth = 4; for (let x = 78; x < W; x += 92) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.globalAlpha = 0.12; g.fillStyle = '#7a2a05'; for (let j = 0, y = 40; y < H; y += 118, j++) for (let x = 32 + (j % 2) * 46; x < W; x += 92) { g.save(); g.translate(x, y); g.scale(0.78, 0.78); for (let k = 0; k < 5; k++) { g.rotate(Math.PI * 2 / 5); g.beginPath(); g.ellipse(0, -13, 5, 11, 0, 0, 7); g.fill(); } g.restore(); }
    const S = PAPER.stock(); g.globalAlpha = 0.5; g.globalCompositeOperation = 'soft-light'; g.fillStyle = g.createPattern(S.tint, 'repeat'); g.fillRect(0, 0, W, H); g.globalAlpha = 0.16; g.globalCompositeOperation = 'multiply'; g.save(); g.scale(1.9, 1.9); g.fillStyle = g.createPattern(S.tint, 'repeat'); g.fillRect(0, 0, W, H); g.restore();
    return (WALL = c);
  }
  // the light itself, in the air: a wedge from the door up to her wall
  function beam(g) {
    g.save(); g.globalCompositeOperation = 'screen'; g.filter = 'blur(18px)'; const q = g.createLinearGradient(960, 1450, 180, 560); q.addColorStop(0, 'rgba(255,232,170,0.55)'); q.addColorStop(0.4, 'rgba(255,190,96,0.20)'); q.addColorStop(1, 'rgba(255,150,50,0.10)'); g.fillStyle = q; g.beginPath(); g.moveTo(1010, 1290); g.lineTo(1010, 1610); g.lineTo(80, 890); g.lineTo(80, 300); g.lineTo(520, 300); g.closePath(); g.fill(); g.restore();
  }
  // the building, in black card: floors, walls, the stairs, the banister
  function house(q) {
    q.fillStyle = INK; const b = (d, sd) => q.fill(shape(d, { seed: sd, step: 50, jit: 1.1 }));
    b(`M -20 -20 L 1100 -20 L 1100 84 L -20 84 Z`, 501); b('M -30 60 L 44 60 L 44 1940 L -30 1940 Z', 502); b('M 1040 60 L 1110 60 L 1110 1940 L 1040 1940 Z', 503);
    b(`M 20 ${UP} L ${X0 + 2} ${UP} L ${X0 + 2} ${UP + 40} L 20 ${UP + 40} Z`, 504); b(`M -20 ${DOWN} L 1100 ${DOWN} L 1100 1960 L -20 1960 Z`, 505);
    // the stairs, and what's under them
    let d = `M ${X0} ${UP}`; for (let i = 0; i < N; i++) d += ` L ${X0 + (i + 1) * SW + 7} ${UP + i * SH} L ${X0 + (i + 1) * SW} ${UP + (i + 1) * SH}`; d += ` L ${X1} ${DOWN + 6} L ${X0 - 330} ${DOWN + 6} L ${X0 - 330} ${UP + 30} Z`; q.fill(shape(d, { seed: 508, step: 60, jit: 0.8 }));
    // the kitchen's wall and its door, not quite shut
    b(`M ${DOOR[0] - 22} ${UP - 60} L ${DOOR[0]} ${UP - 60} L ${DOOR[0]} ${DOOR[1]} L ${DOOR[0] - 22} ${DOOR[1]} Z`, 509); b(`M ${DOOR[0] - 22} ${UP - 60} L 1060 ${UP - 60} L 1060 ${UP - 28} L ${DOOR[0] - 22} ${UP - 28} Z`, 510); b(`M ${DOOR[0] - 22} ${DOOR[1] - 24} L 1060 ${DOOR[1] - 24} L 1060 ${DOOR[1]} L ${DOOR[0] - 22} ${DOOR[1]} Z`, 511); q.fillStyle = INK; q.fillRect(DOOR[0], UP - 40, 160, DOOR[1] - UP + 30);
  }
  function banister(q) {
    q.strokeStyle = INK; q.lineCap = 'round'; for (let i = 0; i < N * 2; i++) { const x = X0 + (i + 0.5) * SW / 2, y = UP + Math.floor(i / 2 + 0.0) * SH + 2, top = UP - 128 + (x - X0) * SH / SW; q.lineWidth = 6; q.beginPath(); q.moveTo(x, y); q.lineTo(x, top); q.stroke(); }
    q.lineWidth = 17; q.beginPath(); q.moveTo(X0 - 26, UP - 132); q.lineTo(X0 + 4, UP - 130); q.lineTo(X1 + 8, DOWN - 124); q.stroke(); q.fillStyle = INK; for (const [x, y] of [[X0 - 18, UP], [X1 + 14, DOWN]]) { q.fillRect(x - 10, y - 170, 20, 176); q.beginPath(); q.arc(x, y - 182, 17, 0, 7); q.fill(); }
  }
  // her bed's end, and the quilt she isn't under any more
  function bed(q) {
    q.save(); q.fillStyle = INK; q.translate(0, UP); q.fill(shape('M 52 0 L 52 -150 L 74 -150 L 74 -92 L 232 -84 L 232 -116 L 250 -116 L 250 0 Z', { seed: 512, step: 40 })); for (const [x, y] of [[63, -160], [241, -126]]) { q.beginPath(); q.arc(x, y, 14, 0, 7); q.fill(); } q.fill(shape('M 70 -96 C 100 -124 130 -96 160 -104 C 190 -112 214 -92 238 -70 L 262 -8 L 66 -8 Z', { seed: 513, step: 18 }));
    q.globalCompositeOperation = 'destination-out'; q.lineWidth = 2.4; q.setLineDash([7, 6]); for (const d of ['M 80 -66 C 130 -84 190 -78 246 -52', 'M 76 -36 C 130 -50 200 -48 254 -26', 'M 120 -96 L 112 -10', 'M 166 -100 L 170 -10', 'M 208 -88 L 220 -12']) q.stroke(new Path2D(d)); q.setLineDash([]); q.restore();
  }
  /** o: { k 0..1 (how far down she's come: it's what the lamp makes of it), kid: { x, y, legs, spoonA, head }, beast: { nod, eye, jaw, hx, hy }, claw 0..1, door 0..1 (how far it's open), lamp (a flicker), foot: [x, y] the stair she's standing on, cam: { x, y, z } } */
  function scene(g, o = {}) {
    const k = o.k ?? 0.45, L = mk(), l = L.getContext('2d'), c = { x: 540, y: 960, z: 1, ...(o.cam || {}) }, view = (q) => { q.translate(540, 960); q.scale(c.z, c.z); q.translate(-c.x, -c.y); };
    l.save(); view(l); l.drawImage(wall(), 0, 0); beam(l); l.restore(); if (o.lamp) { l.save(); l.globalCompositeOperation = 'multiply'; const v = Math.round(255 * (1 - o.lamp)); l.fillStyle = `rgb(${v},${Math.round(v * (1 - o.lamp * 0.3))},${Math.round(v * (1 - o.lamp * 0.6))})`; l.fillRect(0, 0, W, H); l.restore(); }
    // its shadow, thrown up the wall: the nearer she gets to the lamp the smaller it is, and the bigger hers
    const c0 = mk(), sh = c0.getContext('2d'), arm = o.claw ?? clamp(1 - (k - 0.03) / 0.30), kk = Math.pow(clamp(k / 0.88), 0.78); sh.save(); view(sh); SHADOW.beast(sh, { x: lerp(655, 822, kk), y: lerp(790, 838, kk), s: lerp(1.08, 0.37, kk), eye: 1, jaw: 0.5, nod: -0.06, blur: 0.01, alpha: 1, ...(o.beast || {}) });
    { const bs = lerp(1.08, 0.37, kk), by = lerp(790, 838, kk), end = (DOWN + 20 - by) / bs; sh.save(); sh.translate(lerp(655, 822, kk), by); sh.scale(bs, bs); sh.fillStyle = CAST; sh.beginPath(); sh.moveTo(112, 1340); sh.lineTo(640, 1340); sh.lineTo(660, end); sh.lineTo(96, end); sh.closePath(); sh.fill(); sh.restore(); }      // all the way down to the floor
    if (arm > 0.02) { sh.fillStyle = CAST; const x = lerp(520, lerp(290, 470, k), arm), y = lerp(960, lerp(600, 800, k), arm), z = lerp(0.96, 0.6, k); sh.save(); sh.translate(x, y); sh.rotate(-1.12 + (o.clawA ?? 0)); sh.scale(z, z); sh.beginPath(); sh.moveTo(-46, 130); sh.bezierCurveTo(-60, 300, 40, 420, 120, 560); sh.lineTo(260, 480); sh.bezierCurveTo(150, 360, 60, 280, 50, 130); sh.closePath(); sh.fill(); for (const p of HAND.outline(o.pose || 'claw')) sh.fill(p); sh.restore(); } sh.restore();
    l.save(); l.globalAlpha = 0.93; l.filter = `blur(${lerp(6, 3, k)}px)`; l.drawImage(c0, 0, 0); l.restore();
    const st = o.stair ?? 3, hx = X0 + (st + 0.45) * SW, hy = UP + st * SH, s = 0.46, kid = { x: hx - 6, y: hy - 590 * s, s, head: { look: 0.6, lookY: 0.15, lid: 1.15, brow: 0.2, mouth: 'shut' }, ...(o.kid || {}) }, ft = o.foot || [hx, hy];
    { const cc = mk(), q = cc.getContext('2d'), hs = lerp(1.0, 3.5, k); q.save(); view(q); q.translate(ft[0], ft[1]); q.scale(hs, hs); q.translate(-ft[0] - lerp(30, 104, k), -ft[1] + 6); KID.walk(q, { ...kid, solid: true }); q.restore(); q.globalCompositeOperation = 'source-in'; q.fillStyle = CAST; q.fillRect(0, 0, W, H); l.save(); l.globalAlpha = 0.93 * clamp((k - 0.035) / 0.05); l.filter = 'blur(5px)'; l.drawImage(cc, 0, 0); l.restore(); }
    g.drawImage(L, 0, 0);
    const P = mk(), p = P.getContext('2d'), lay = (f) => { const cv = mk(), q = cv.getContext('2d'); q.save(); view(q); f(q); q.restore(); p.drawImage(cv, 0, 0); }; lay(house); lay((q) => bed(q)); lay((q) => KID.walk(q, kid)); lay(banister); g.drawImage(P, 0, 0);
    // the door: the one thing in the house that's awake
    g.save(); view(g); const D = DOOR, wd = lerp(74, 116, o.door ?? 0), dg = g.createLinearGradient(D[0], 0, D[0] + D[2], 0); dg.addColorStop(0, '#fff7d6'); dg.addColorStop(1, '#ffd98a'); g.fillStyle = dg; g.shadowColor = `rgba(255,214,130,${1 - (o.lamp ?? 0)})`; g.shadowBlur = 60 * c.z; g.fillRect(D[0] + 2, D[1], wd, D[3]); g.shadowBlur = 0; g.fillStyle = INK; g.fillRect(D[0] + wd, D[1], 154 - wd, D[3]); if (wd < 100) { g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(D[0] + wd + 18, D[1] + 190, 5, 0, 7); g.fill(); } g.restore();
    p.save(); view(p); p.fillStyle = INK; p.fillRect(D[0] + wd - 4, D[1] - 4, 170, D[3] + 8); p.restore(); l.drawImage(P, 0, 0); g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.30; g.filter = 'blur(10px)'; g.drawImage(L, 0, 0); g.restore();
    const v = g.createRadialGradient(620, 1000, 560, 560, 960, 1240); v.addColorStop(0, 'rgba(20,4,0,0)'); v.addColorStop(1, 'rgba(12,3,0,0.52)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  }
  window.STAIRS = { scene, UP, SW, SH, X0, N };
})();
