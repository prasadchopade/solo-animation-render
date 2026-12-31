// stage.js — Friday. The school stage: red curtains, a wall painted orange, footlights, and the backs of everybody's heads.
(() => {
  const C = window.C, { W, H, lerp } = C, { shape, mk } = PAPER, { P2, rect, oval } = PROPS;
  // her shadow: her own outline, thrown up the wall by the footlights until the head is where the beast's head was, at its size
  function shadow(S, o = {}) {
    const c = PAPER.mask((M) => { M.tr(o.x ?? 556, o.y ?? 716); M.scale(o.s ?? 0.80); DRAGON.draw(M, { eye: o.eye ?? 1, ...(o.pose || {}) }); }, '#200a04');
    S.a.save(); S.a.globalAlpha = o.alpha ?? 0.95; S.a.filter = `blur(${o.blur ?? 3}px)`; S.a.drawImage(c, 0, 0); S.a.restore();
  }
  function wall(S) {
    S.piece(rect(-20, -20, W + 40, H + 40), { fill: '#e07d1c', z: 0, deco: (g) => { const q = g.createRadialGradient(540, 900, 60, 540, 900, 1000); q.addColorStop(0, '#d9822c'); q.addColorStop(0.45, '#c2611a'); q.addColorStop(1, '#75300b'); g.fillStyle = q; g.fillRect(-20, -20, W + 40, H + 40);
      g.globalAlpha = 0.22; g.fillStyle = '#8c3a08'; g.beginPath(); g.moveTo(-20, 1440); g.lineTo(-20, 1260); g.lineTo(130, 1130); g.lineTo(250, 1240); g.lineTo(360, 1170); g.lineTo(520, 1330); g.lineTo(700, 1210); g.lineTo(830, 1280); g.lineTo(960, 1120); g.lineTo(1110, 1260); g.lineTo(1110, 1440); g.closePath(); g.fill(); g.globalAlpha = 1; } });
  }
  // curtains: folded strips of red paper, one over the next, so the footlights draw the folds
  function curtains(S, o = {}) {
    const k = o.open ?? 1, r = C.mulberry32(31), tone = ['#4d0f0e', '#651613', '#560f10', '#6e1a16'];
    for (const m of [-1, 1]) {
      S.save(); S.tr(m < 0 ? 0 : W, 0); S.scale(-m, 1); const w = lerp(566, 168, k), n = 8, fw = (w + 40) / n;
      for (let i = n - 1; i >= 0; i--) {                               // from the middle of the stage outwards
        const x = -40 + i * fw, hang = (y) => (o.lag ?? 0) * Math.pow(Math.max(0, y) / 1470, 1.6), sway = (y) => 7 * Math.sin(y / 260 + i * 1.7 + (o.t ?? 0) * 3) + (i === n - 1 ? -20 * Math.sin(y / 1470 * 1.4) : 0) + hang(y), hi = i % 2;
        S.piece(P2((p) => { p.moveTo(x - 8, -30); for (let y = -30; y <= 1500; y += 90) p.lineTo(x + fw + 12 + sway(y) + (r() - 0.5) * 3, y); p.lineTo(x + fw + 6 + sway(1500), 1494 + (hi ? 8 : -4)); for (let y = 1500; y >= -30; y -= 90) p.lineTo(x - 14 + hang(y), y === 1500 ? 1494 + (hi ? 8 : -4) : y); p.closePath(); }), { fill: tone[i % 4], z: 146 + (hi ? 26 : 0) + i, deco: (g) => { const q = g.createLinearGradient(x, 0, x + fw, 0); q.addColorStop(0, 'rgba(20,0,0,0.45)'); q.addColorStop(0.5, 'rgba(255,130,96,0.10)'); q.addColorStop(1, 'rgba(20,0,0,0.30)'); g.fillStyle = q; g.fillRect(x - 200, -30, fw + 400, 1560); g.fillStyle = '#8a6322'; g.fillRect(x - 200, 1462, fw + 400, 13); } });
      }
      S.restore();
    }
    for (let i = 0; i < 6; i++) S.piece(P2((p) => { const x = i * 190 - 34; p.moveTo(x, -30); p.lineTo(x + 198, -30); p.lineTo(x + 198, 84); p.quadraticCurveTo(x + 99, 184, x, 84); p.closePath(); }), { fill: tone[i % 2 ? 1 : 0], z: 190 + (i % 2) * 12, deco: (g) => { const x = i * 190 - 34; g.strokeStyle = 'rgba(20,0,0,0.35)'; g.lineWidth = 9; for (let q = 1; q < 5; q++) { g.beginPath(); g.moveTo(x + q * 40, -30); g.quadraticCurveTo(x + 99 + (q - 2.5) * 30, 60, x + 99 + (q - 2.5) * 40, 150); g.stroke(); } g.strokeStyle = '#8a6322'; g.lineWidth = 12; g.beginPath(); g.moveTo(x, 80); g.quadraticCurveTo(x + 99, 178, x + 198, 80); g.stroke(); } });
  }
  function floor(S, y = 1452) {
    S.piece(rect(-20, y, W + 40, 128), { fill: '#6d4327', z: 34, deco: (g) => { g.strokeStyle = 'rgba(40,18,6,0.55)'; g.lineWidth = 4; for (let i = -9; i < 20; i++) { g.beginPath(); g.moveTo(540 + (i - 5) * 82, y); g.lineTo(540 + (i - 5) * 118, y + 130); g.stroke(); } } });
    S.piece(rect(-20, y + 126, W + 40, 500), { fill: '#2a1810', z: 118, deco: (g) => { g.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 0; i < 12; i++) g.fillRect(-20 + i * 96, y + 126, 5, 500); } });
    for (let i = 0; i < 7; i++) { S.save(); S.tr(96 + i * 148, y + 132); S.piece(P2((p) => { p.moveTo(-34, 10); p.quadraticCurveTo(-34, -30, 0, -32); p.quadraticCurveTo(34, -30, 34, 10); p.closePath(); }), { fill: '#9a7226', z: 132 }); S.restore(); }
  }
  // the hall in the dark, from the second row: heads and shoulders close to us, out of focus. Drawn over the lit stage
  const HEADS = [[92, 1758, 1.22, 'M -92 30 C -112 -30 -96 -96 -58 -110 C -30 -132 34 -128 58 -108 C 98 -92 108 -28 90 30 C 80 76 46 100 0 102 C -46 100 -80 76 -92 30 Z'], [352, 1812, 1.05, 'M -74 10 C -84 -50 -56 -92 -24 -98 C -34 -128 -14 -150 8 -148 C 34 -146 44 -122 32 -98 C 62 -90 84 -48 74 10 C 72 60 40 90 0 92 C -40 90 -72 60 -74 10 Z'], [706, 1800, 1.10, 'M -80 0 C -92 -70 -50 -108 -4 -108 C 52 -108 90 -66 80 0 C 96 40 92 96 74 130 L -74 130 C -92 96 -96 40 -80 0 Z'], [1000, 1770, 1.18, 'M -84 16 C -98 -46 -72 -104 0 -108 C 72 -104 98 -46 84 16 C 76 64 44 96 0 98 C -44 96 -76 64 -84 16 Z']];
  function hall(g, o = {}) {
    const m = PAPER.mask((M) => { for (const [x, y, k, d] of o.heads || HEADS) { M.save(); M.tr(x, y); M.scale(k); M.piece(shape(d, { seed: 102, step: 12, jit: 0.8 })); M.piece(shape('M -44 60 C -120 92 -196 118 -226 210 L -240 460 L 240 460 L 226 210 C 196 118 120 92 44 60 Z', { seed: 103 })); M.restore(); } if (o.phone !== false) M.piece(P2((p) => { p.roundRect(196, 1560, 166, 100, 11); p.roundRect(182, 1640, 40, 74, 16); p.roundRect(336, 1640, 40, 74, 16); p.moveTo(186, 1700); p.lineTo(224, 1700); p.lineTo(300, 1900); p.lineTo(220, 1900); p.closePath(); p.moveTo(336, 1700); p.lineTo(374, 1700); p.lineTo(420, 1900); p.lineTo(330, 1900); p.closePath(); })); }, '#050302');
    g.save(); g.filter = 'blur(3.5px)'; g.drawImage(m, 0, 0); g.restore(); PAPER.rim(g, m, { dy: 5, a: 0.34, col: 'rgb(255,170,90)', blur: 3 });
    if (o.phone !== false) {                             // somebody's filming: the picture again, very small
      const c = o.from.small(40, 700, 1000, 562, 146, 82); g.save(); g.beginPath(); g.roundRect(206, 1569, 146, 82, 4); g.clip(); g.filter = 'brightness(1.5)'; g.drawImage(c, 206, 1569); g.restore(); g.fillStyle = '#d8332a'; g.beginPath(); g.arc(340, 1580, 4, 0, 7); g.fill(); }
  }
  const her = (S, o = {}) => { S.save(); S.tr(o.x ?? 544, o.y ?? 1096); S.scale(o.s ?? 0.40); DRAGON.bust(S, { z: 90, full: true, ...(o.girl || {}) }); S.restore(); };
  /** Friday, from the middle of the hall */
  function wide(S, o = {}) {
    wall(S); thing(S, { x: 556, y: 690, s: 0.80, blur: 3, arms: [[246, 470, 262, 800, -0.16, 1], [872, 440, 880, 760, 0.16, -1]], hs: 0.74, by: 980, ...(o.shadow || {}) }); floor(S);
    her(S, o);
    curtains(S, o.curtains);
  }
  const light = (o = {}) => ({ torch: { x: 470, y: 1600, z: 330, reach: 900, r: 44, col: [3.0, 2.35, 1.55], ...(o.foot || {}) }, lamp: { x: 640, y: 1590, z: 700, reach: 1100, r: 80, col: [1.15, 0.92, 0.66], ...(o.spot || {}) }, amb: o.amb || [0.075, 0.058, 0.055], exp: o.exp ?? 1, tooth: 0.8, ao: 0.62, cast: 46 });      // her big shadow is drawn; these are only the paper's own
  // over the lit paper: the footlights' haze, the dust, the light on her edges, then the hall
  function glow(g, o = {}) {
    if (o.rim !== 0) PAPER.rim(g, PAPER.mask((M) => her(M, o)), { dy: -4, dx: 2, a: 0.42 * (o.rim ?? 1), col: 'rgb(255,206,140)' });
    g.save(); g.globalCompositeOperation = 'screen';
    const h = g.createLinearGradient(0, 1590, 0, 760); h.addColorStop(0, 'rgba(255,170,80,0.34)'); h.addColorStop(0.4, 'rgba(255,150,60,0.10)'); h.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = h; g.fillRect(0, 700, W, 900);
    for (let i = 0; i < 7; i++) { const x = 96 + i * 148, y = 1556, r = 120, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,222,150,0.85)'); q.addColorStop(0.28, 'rgba(255,190,96,0.28)'); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    const r = C.mulberry32(55); for (let i = 0; i < 90; i++) { const x = 150 + r() * 780, y = 700 + r() * 860, k = 1 + 2.6 * r() * r(); g.fillStyle = `rgba(255,214,150,${(0.08 + 0.34 * r()) * (y - 640) / 900})`; g.beginPath(); g.arc(x, y, k, 0, 7); g.fill(); }
    g.restore();
    const v = g.createRadialGradient(540, 960, 460, 540, 980, 1120); v.addColorStop(0, 'rgba(10,2,0,0)'); v.addColorStop(1, 'rgba(6,1,0,0.78)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    if (o.hall !== null) hall(g, { from: o.from, ...(o.hall || {}) });
  }
  // ------------------------------------------------------------------ close: her from the waist up, and the thing over her
  function thing(S, o = {}) {
    const c = mk(), q = c.getContext('2d'), s = o.s ?? 1.42, x = o.x ?? 640, y = o.y ?? 900, u = o.up ?? 1; if (o.lean) { q.translate(x, 1240); q.rotate(o.lean); q.translate(-x, -1240); }
    if (o.front) SHADOW.thing(q, { x: x + 30, y: y + 250 * s, s: s * 1.05, eyes: 1, blur: 0.01, alpha: 1, tilt: o.tilt ?? 0 }); else SHADOW.beast(q, { bow: true, x, y, s, eye: o.eye ?? 1, jaw: o.jaw ?? 1, blur: 0.01, alpha: 1, nod: o.nod ?? 0.05, breathe: o.breathe ?? 0, hx: o.hx ?? 0, hy: o.hy ?? 0, face: o.face ?? 1, wink: o.wink, eyeS: o.eyeS });
    q.fillStyle = '#1c0904'; if (o.fill !== false && !o.hs) q.fillRect(0, 1180, W, 760);           // close to, there's no pool of light: her shadow goes all the way down
    for (const [hx, hy, ex, ey, r, f] of o.arms || [[150, 780, 190, 1180, -0.16, 1], [958, 600, 1040, 1040, 0.14, -1]]) { const bx = hx < 540 ? (o.bx ?? 400) : 860, by = o.by ?? 1250, hs = o.hs ?? 1.22; q.beginPath(); q.moveTo(bx, by - 90); const sd = hx < 540 ? 1 : -1, w = sd * 57 * hs, wy = hy + 14; if (hy < ey) { q.quadraticCurveTo(ex + 40 * sd, ey - 40, hx + w, wy); q.lineTo(hx - w, wy); q.quadraticCurveTo(ex - 70 * sd, ey + 40, bx, by + 120); } else { q.quadraticCurveTo(ex - 60 * sd, ey - 70, hx - w, wy); q.lineTo(hx + w, wy); q.quadraticCurveTo(ex + 40 * sd, ey + 60, bx, by + 120); } q.closePath(); q.fill(); q.save(); q.translate(hx, hy + 20); q.rotate(r); q.scale(-f * hs, hs); q.translate(0, -146); for (const p of HAND.outline(o.pose || 'claw')) q.fill(p); q.restore(); }
    S.a.save(); S.a.globalAlpha = 0.95; S.a.filter = `blur(${o.blur ?? 4}px)`; const k = mk(), kk = k.getContext('2d'); kk.drawImage(c, 0, 0); kk.globalCompositeOperation = 'source-in'; kk.fillStyle = '#200a04'; kk.fillRect(0, 0, W, H); S.a.drawImage(k, 0, 0); S.a.restore();
  }
  const herClose = (S, o = {}) => { S.save(); S.tr(o.x ?? 506, o.y ?? 1206); S.scale(o.s ?? 1.24); S.rot(o.tilt ?? -0.02); DRAGON.bust(S, { z: 100, arms: [262, 330, 286, 96, 0.12], armsL: [244, 336, 262, 104, 0.02], head: 0.06, ...(o.girl || {}) }); S.restore(); };
  function close(S, o = {}) { wall(S); thing(S, o.shadow); herClose(S, o); }
  const lightClose = (o = {}) => ({ torch: { x: 400, y: 1980, z: 400, reach: 1250, r: 50, col: [6.4, 5.2, 3.6], aim: [500, 1230, 420, 420], ...(o.foot || {}) }, lamp: { x: 760, y: 1700, z: 900, reach: 1300, r: 90, col: [1.35, 1.12, 0.84], ...(o.spot || {}) }, amb: o.amb || [0.085, 0.066, 0.062], exp: 1, tooth: 0.8, ao: 0.62, cast: 60 });
  function glowClose(g, o = {}) {
    PAPER.rim(g, PAPER.mask((M) => herClose(M, o)), { dy: -5, dx: 3, a: 0.40, col: 'rgb(255,206,140)' });
    g.save(); g.globalCompositeOperation = 'screen'; const h = g.createLinearGradient(0, 1920, 0, 900); h.addColorStop(0, 'rgba(255,176,84,0.55)'); h.addColorStop(0.4, 'rgba(255,150,60,0.14)'); h.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = h; g.fillRect(0, 860, W, 1060);
    const r = C.mulberry32(56); for (let i = 0; i < 110; i++) { const x = r() * W, y = 700 + r() * 1200, k = 1.2 + 4.2 * r() * r() * r(); g.fillStyle = `rgba(255,214,150,${(0.10 + 0.34 * r()) * (y - 560) / 1300})`; g.beginPath(); g.arc(x, y, k, 0, 7); g.fill(); } g.restore();
    // the edges of the curtains, near us and soft
    g.save(); g.filter = 'blur(7px)'; for (const m of [-1, 1]) { g.save(); g.translate(m < 0 ? 0 : W, 0); g.scale(-m, 1); for (let i = 0; i < 3; i++) { g.fillStyle = ['#2a0706', '#3c0d0b', '#200504'][i]; g.beginPath(); g.moveTo(-30, -30); g.lineTo(92 - i * 34, -30); for (let y = 0; y <= 1950; y += 130) g.lineTo(84 - i * 34 + 9 * Math.sin(y / 240 + i * 2), y); g.lineTo(-30, 1950); g.closePath(); g.fill(); } g.restore(); } g.restore();
    const v = g.createRadialGradient(540, 1060, 520, 540, 1060, 1240); v.addColorStop(0, 'rgba(10,2,0,0)'); v.addColorStop(1, 'rgba(6,1,0,0.74)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  }
  window.STAGE = { thing, close, lightClose, glowClose, wall, shadow, curtains, floor, hall, her, wide, light, glow };
})();
