// Reel 87 The Crush — the film. Every frame is a pure function of t (seek(t)); every shot is sealed in save()/restore().
// The clock comes from the placed narration (window.WORDS): each shot starts from a line's first word.
// Overlay text goes through txt(), which reports any line that crosses the safe zones (269 / 950 / 1536) to tools/safe_scan.mjs.
(() => {
  const { scene, canvas, clamp, mulberry32 } = C;
  const K = window.KIT, U = window.UI;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn'];
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const NAVY = '#0b1d3a', RED = '#e5383b', GREEN = '#2bb24c', YEL = '#ffd60a';

  // ------------------------------------------------------------------ easing
  const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const win = (t, a, b) => sm((t - a) / (b - a));
  const eo = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const eio = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const backOut = (x, s = 1.7) => { x = clamp(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
  const bump = (u, w) => Math.exp(-(u / w) * (u / w));
  const mix = (a, b, k) => a + (b - a) * k;
  // a key pose with anticipation, an eased move and an overshoot that settles: 0 before t0, 1 after t0 + d
  const pose = (t, t0, d = 0.45) => {
    if (t <= t0) return 0;
    const u = (t - t0) / d;
    return u < 0.18 ? -0.06 * Math.sin((u / 0.18) * Math.PI) : backOut((u - 0.18) / 0.82, 1.3);
  };
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return `rgb(${f(c[0])},${f(c[1])},${f(c[2])})`;
  }

  // ------------------------------------------------------------------ the clock, from the placed words
  const WS = (pid) => K.words(pid);
  const A = (pid) => (WS(pid)[0] || { t0: 0 }).t0;
  const Z = (pid) => { const w = WS(pid); return w.length ? w[w.length - 1].t1 : 0; };
  const norm = (s) => s.toLowerCase().replace(/[^a-z']/g, '');
  const WT = (pid, word, nth = 0) => { let n = 0; for (const x of WS(pid)) if (norm(x.w) === word && n++ === nth) return x.t0; return A(pid); };
  const END = C.bt('end');
  const T = {};
  T.wave = Z('n02') + 0.6;                    // the stopwatch runs out and the wave hits: the pick
  T.strip = A('n03') - 0.3;                   // the three outcomes
  T.xray = A('n04') - 0.2;                    // most people who die suffocate
  T.push = A('n05') - 0.2;                    // what if: push against it
  T.phone = A('n06') - 0.2;                   // what if: grab your phone
  T.guard = A('n07') - 0.15;                  // your arms come up
  T.pocket = WT('n07', 'to') - 0.12;          // the see-through pocket
  T.girl = Z('n07') + 0.12;                   // she copies your guard
  T.look = T.girl + 1.4;                      // your phone's light among the feet
  T.top = A('n08') - 0.35;                    // from above: the diagonal steps
  T.grass = END - 2.8;                        // out on the grass
  window.SHOTS = T;

  // ------------------------------------------------------------------ text (overlays report safe-zone crossings)
  window.SAFE_HITS = [];
  function txt(g, s, x, y, size, fill, o = {}) {
    K.font(g, size, o.weight || 700, o.stretch || 'condensed');
    g.textAlign = o.align || 'left'; g.lineJoin = 'round';
    if (window.SAFE_ON && !o.inPicture && g.globalAlpha > 0.02) {
      const m = g.measureText(s), w = m.width, x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, pad = (o.lw || size * 0.16) / 2;
      const T0 = g.getTransform(), top = y - size * 0.74 - pad, bot = y + pad, x1 = x0 + w + pad;
      const ty = (yy) => T0.d * yy + T0.f, tx = (xx) => T0.a * xx + T0.e;
      if (ty(top) < 269 || ty(bot) > 1536 || tx(x1) > 950 || tx(x0 - pad) < 0) window.SAFE_HITS.push({ s, top: Math.round(ty(top)), bot: Math.round(ty(bot)), right: Math.round(tx(x1)) });
    }
    if (o.stroke !== false) { g.strokeStyle = o.strokeCol || NAVY; g.lineWidth = o.lw || size * 0.16; g.strokeText(s, x, y); }
    g.fillStyle = fill; g.fillText(s, x, y);
    return g.measureText(s).width;
  }
  const tw = (g, s, size, weight = 700, stretch = 'condensed') => { K.font(g, size, weight, stretch); return g.measureText(s).width; };
  // a word that pops in on its spoken time (scale overshoot, opacity in 3 frames)
  function popIn(t, t0) { const p = clamp((t - t0) / 0.1); const s = t < t0 ? 0 : backOut((t - t0) / 0.32, 2.2); return { a: p, s }; }

  // ------------------------------------------------------------------ geometry helpers
  function limb(g, x0, y0, x1, y1, w0, w1, fill, stroke, lw = 3) {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
    g.beginPath();
    g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2);
    g.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
    g.arc(x1, y1, w1 / 2, a + Math.PI / 2, a - Math.PI / 2, true);
    g.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2);
    g.arc(x0, y0, w0 / 2, a - Math.PI / 2, a + Math.PI / 2, true);
    g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  }
  function ell(g, x, y, rx, ry, fill, stroke, lw = 2, rot = 0) {
    g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  }
  // two-bone solve: shoulder/hip (ax, ay) to a target, the middle joint on the side of the pole point; never stretches
  function ikp(ax, ay, tx, ty, L1, L2, px, py) {
    let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || 1e-6; const mx = (L1 + L2) * 0.9995, mn = Math.abs(L1 - L2) + 1e-4;
    if (d > mx) { tx = ax + dx / d * mx; ty = ay + dy / d * mx; dx = tx - ax; dy = ty - ay; d = mx; }
    if (d < mn) { tx = ax + dx / d * mn; ty = ay + dy / d * mn; dx = tx - ax; dy = ty - ay; d = mn; }
    const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), b = Math.atan2(dy, dx);
    const e1 = [ax + Math.cos(b + a) * L1, ay + Math.sin(b + a) * L1], e2 = [ax + Math.cos(b - a) * L1, ay + Math.sin(b - a) * L1];
    const d1 = Math.hypot(e1[0] - px, e1[1] - py), d2 = Math.hypot(e2[0] - px, e2[1] - py);
    return { e: d1 < d2 ? e1 : e2, w: [tx, ty] };
  }
  function arrow(g, x0, y0, x1, y1, w, fill, head = 2.2) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), hl = Math.min(L * 0.5, w * head);
    g.save(); g.translate(x0, y0); g.rotate(a);
    g.beginPath(); g.moveTo(0, -w / 2); g.lineTo(L - hl, -w / 2); g.lineTo(L - hl, -w * 1.1); g.lineTo(L, 0); g.lineTo(L - hl, w * 1.1); g.lineTo(L - hl, w / 2); g.lineTo(0, w / 2); g.closePath();
    g.fillStyle = fill; g.fill(); g.strokeStyle = NAVY; g.lineWidth = Math.max(3, w * 0.12); g.lineJoin = 'round'; g.stroke();
    g.restore();
  }

  // ------------------------------------------------------------------ the people (each reel designs its own)
  const SKIN = ['#f3cfac', '#e8b48a', '#d39a6a', '#b97b4f', '#97603a', '#6f4528', '#f6dcc4', '#c88a5e'];
  const HAIR = ['#2a1c14', '#17110e', '#4d3220', '#7b4f27', '#c99c55', '#3a281c', '#0f0d0c', '#8a3b1f'];
  const SHIRT = ['#e63946', '#2f7dd1', '#f4a261', '#2a9d8f', '#ffb703', '#06d6a0', '#ef476f', '#118ab2', '#fb5607', '#ff5d8f', '#3a86ff',
    '#e9c46a', '#f1f5f9', '#1f3b4d', '#90be6d', '#f94144', '#577590', '#43aa8b', '#ff9f1c', '#9bd1e5', '#f28482', '#84a59d'];
  const PANTS = ['#2b2d42', '#1d3557', '#3d405b', '#5c4d3c', '#22223b', '#4a4e69', '#6b705c', '#14213d', '#5a6f8a'];
  const R = mulberry32(8711);
  const rr = (a = 0, b = 1) => a + (b - a) * R();
  const pk = (arr) => arr[Math.floor(R() * arr.length) % arr.length];
  function mkP(x, z, o = {}) {
    const hr = R();
    return Object.assign({
      x, z, h: rr(1.58, 1.86), skin: pk(SKIN), hair: pk(HAIR), style: Math.floor(R() * 6) % 6, shirt: pk(SHIRT), pants: pk(PANTS),
      build: rr(0.92, 1.12), hat: hr < 0.08 ? 'cap' : hr < 0.12 ? 'bucket' : null,
      hatCol: pk(['#1d3557', '#f1f5f9', '#161616', '#e63946', '#2a9d8f', '#ff9f1c', '#3a86ff']), ph: rr(0, TAU), seed: Math.floor(R() * 1e6),
    }, o);
  }
  const GIRL = mkP(-0.37, 0.93, { h: 1.64, skin: '#c88a5e', hair: '#241812', style: 2, shirt: '#4cc9f0', pants: '#1d3557', build: 0.94, hat: 'bucket', hatCol: YEL, girl: true });
  const MAN = mkP(0.33, 0.9, { h: 1.84, skin: '#e8b48a', hair: '#4d3220', style: 0, shirt: '#2a6f6a', pants: '#3d405b', build: 1.16, hat: null, man: true });
  const CROWD = [GIRL, MAN, mkP(-1.05, 1.02, { hat: null }), mkP(1.08, 1.0, { hat: null, style: 1 })];
  for (let z = 1.4; z < 33; z += 0.42 + z * 0.075) {
    const half = 0.56 * z + 1.1, off = rr(-0.25, 0.25);
    for (let x = -half + off; x <= half; x += 0.5 * rr(0.86, 1.16)) CROWD.push(mkP(x + rr(-0.07, 0.07), z + rr(-0.09, 0.09)));
  }
  CROWD.sort((a, b) => b.z - a.z);

  // ------------------------------------------------------------------ the POV camera (pinhole; the look-down is a tilt of the horizon)
  const camPOV = () => ({ cx: 0, yh: 780, f: 1000, eye: 1.86, dz: 0 });
  function P3(cs, x, z, y) { const zz = Math.max(0.25, z + cs.dz), k = cs.f / zz; return [540 + (x - cs.cx) * k, cs.yh + (cs.eye - y) * k, k]; }

  function skyAndStage(g, cs, t) {
    const hy = cs.yh;
    const sk = g.createLinearGradient(0, hy - 1400, 0, hy);
    sk.addColorStop(0, '#2f8fe0'); sk.addColorStop(0.65, '#7cc6f2'); sk.addColorStop(1, '#d7f0fb');
    g.fillStyle = sk; g.fillRect(-200, -400, 1480, hy + 400);
    // sun and a couple of soft clouds (top left, out of the text's way)
    const sx = 150, sy = hy - 690;
    const sg = g.createRadialGradient(sx, sy, 10, sx, sy, 260); sg.addColorStop(0, 'rgba(255,250,220,0.95)'); sg.addColorStop(0.25, 'rgba(255,240,190,0.45)'); sg.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = sg; g.fillRect(sx - 260, sy - 260, 520, 520);
    ell(g, sx, sy, 46, 46, '#fff8d6');
    for (const [cx, cy, s] of [[930, hy - 610, 1], [700, hy - 520, 0.7]]) {
      g.fillStyle = 'rgba(255,255,255,0.85)';
      for (const [dx, dy, r] of [[0, 0, 38], [40, -14, 44], [86, 0, 34], [44, 12, 36]]) { g.beginPath(); g.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU); g.fill(); }
    }
    // the stage, 30 m ahead
    const z = 30, L = P3(cs, -9.5, z, 0), Rr = P3(cs, 9.5, z, 0), roof = P3(cs, 0, z, 9.6)[1], deck = P3(cs, 0, z, 1.7)[1];
    const k = L[2];
    g.fillStyle = '#3b3f4a'; g.fillRect(L[0] - 1.6 * k, roof - 0.6 * k, (Rr[0] - L[0]) + 3.2 * k, 0.7 * k);          // truss
    g.fillStyle = '#23262d'; g.fillRect(L[0] - 1.6 * k, roof, 0.45 * k, deck - roof); g.fillRect(Rr[0] + 1.15 * k, roof, 0.45 * k, deck - roof);
    // the screen: warm colour bars that drift with the music
    const sx0 = P3(cs, -6, z, 0)[0], sx1 = P3(cs, 6, z, 0)[0], sy0 = P3(cs, 0, z, 8.6)[1], sy1 = P3(cs, 0, z, 2.4)[1];
    const scr = g.createLinearGradient(sx0, sy0, sx1, sy1);
    scr.addColorStop(0, '#ff4d8d'); scr.addColorStop(0.5, '#ffb347'); scr.addColorStop(1, '#7b5cff');
    g.fillStyle = scr; g.fillRect(sx0, sy0, sx1 - sx0, sy1 - sy0);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 6; i++) { const u = ((i / 6 + t * 0.12) % 1); g.fillRect(sx0 + u * (sx1 - sx0), sy0, (sx1 - sx0) * 0.05, sy1 - sy0); }
    g.fillStyle = '#1b1d22'; g.fillRect(L[0], deck, Rr[0] - L[0], 2 * k);                                            // deck front
    // speaker stacks either side
    for (const sxm of [-8.3, 8.3]) { const a = P3(cs, sxm - 0.9, z - 1, 0), b = P3(cs, sxm + 0.9, z - 1, 6.8); g.fillStyle = '#16181c'; g.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); }
    // lights on the truss
    for (let i = 0; i < 9; i++) { const lx = mix(L[0], Rr[0], (i + 0.5) / 9); ell(g, lx, roof + 0.3 * k, 0.22 * k, 0.22 * k, i % 2 ? '#fff3b0' : '#ffd0f0'); }
  }
  function groundPOV(g, cs) {
    const hy = cs.yh;
    const gr = g.createLinearGradient(0, hy, 0, hy + 2600);
    gr.addColorStop(0, '#9ccf86'); gr.addColorStop(0.15, '#6fb35d'); gr.addColorStop(1, '#4b8f40');
    g.fillStyle = gr; g.fillRect(-200, hy, 1480, 4000);
    // trampled patches near the camera, seeded and fixed to the ground
    const r = mulberry32(55);
    for (let i = 0; i < 70; i++) {
      const x = r() * 6 - 3, z = 0.7 + r() * 5, [sx, sy, k] = P3(cs, x, z, 0);
      if (sy < hy || sy > 2300) continue;
      ell(g, sx, sy, (0.25 + r() * 0.3) * k, (0.06 + r() * 0.06) * k, r() < 0.5 ? 'rgba(120,96,58,0.25)' : 'rgba(40,90,40,0.25)');
    }
  }

  // back of the head + body, from behind. lean (m) tips the upper body forward (+z); dx shifts sideways
  function hairBack(g, cx, cy, rx, ry, p, k) {
    const hc = p.hair, ol = 'rgba(14,18,34,0.55)', lw = Math.max(1, 0.006 * k);
    if (p.style === 1) {                                     // long hair down the back
      g.beginPath(); g.moveTo(cx - rx * 1.05, cy); g.quadraticCurveTo(cx - rx * 1.15, cy + ry * 2.3, cx - rx * 0.7, cy + ry * 2.6);
      g.lineTo(cx + rx * 0.7, cy + ry * 2.6); g.quadraticCurveTo(cx + rx * 1.15, cy + ry * 2.3, cx + rx * 1.05, cy); g.closePath();
      g.fillStyle = hc; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
    }
    if (p.style === 2 && !p.hat) {                           // ponytail
      g.beginPath(); g.moveTo(cx - rx * 0.28, cy + ry * 0.2); g.quadraticCurveTo(cx - rx * 0.5, cy + ry * 1.6, cx, cy + ry * 2.0);
      g.quadraticCurveTo(cx + rx * 0.5, cy + ry * 1.6, cx + rx * 0.28, cy + ry * 0.2); g.closePath(); g.fillStyle = hc; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
    }
    // the cap of hair over the skull (leaves the nape for short styles)
    const cover = p.style === 5 ? 0.55 : p.style === 0 ? 0.72 : 0.95;
    g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.clip();
    g.fillStyle = p.style === 5 ? shade(hc, 0.25) : hc;
    g.fillRect(cx - rx * 1.2, cy - ry * 1.2, rx * 2.4, ry * (1.2 + cover * 1.6));
    if (p.style === 4) { g.fillStyle = shade(hc, 0.15); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; ell(g, cx + Math.cos(a) * rx * 0.55, cy - ry * 0.2 + Math.sin(a) * ry * 0.45, rx * 0.28, ry * 0.24, null); g.fill(); } }
    g.restore();
    if (p.style === 4) for (let i = 0; i < 11; i++) { const a = Math.PI + (i / 10) * Math.PI; ell(g, cx + Math.cos(a) * rx * 1.02, cy + Math.sin(a) * ry * 1.0, rx * 0.26, ry * 0.22, hc); }
    if (p.style === 3 && !p.hat) ell(g, cx, cy - ry * 0.95, rx * 0.42, ry * 0.36, hc, ol, lw);   // bun
    ell(g, cx, cy, rx, ry, null, ol, lw);
    if (p.hat === 'cap') {
      g.save(); g.beginPath(); g.ellipse(cx, cy, rx * 1.04, ry * 1.04, 0, 0, TAU); g.clip();
      g.fillStyle = p.hatCol; g.fillRect(cx - rx * 1.2, cy - ry * 1.2, rx * 2.4, ry * 0.95);
      g.fillStyle = shade(p.hatCol, -0.35); g.fillRect(cx - rx * 0.22, cy - ry * 0.28, rx * 0.44, ry * 0.08);   // the back strap
      g.restore(); ell(g, cx, cy - ry * 0.98, rx * 0.12, ry * 0.08, shade(p.hatCol, -0.2));
    } else if (p.hat === 'bucket') {
      if (p.style === 2) {                                   // the ponytail out under the brim
        g.beginPath(); g.moveTo(cx - rx * 0.26, cy + ry * 0.05); g.quadraticCurveTo(cx - rx * 0.5, cy + ry * 0.95, cx - rx * 0.06, cy + ry * 1.3);
        g.quadraticCurveTo(cx + rx * 0.42, cy + ry * 0.9, cx + rx * 0.26, cy + ry * 0.05); g.closePath(); g.fillStyle = hc; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
      }
      g.beginPath(); g.moveTo(cx - rx * 0.84, cy - ry * 0.4); g.quadraticCurveTo(cx - rx * 0.86, cy - ry * 1.16, cx, cy - ry * 1.12);
      g.quadraticCurveTo(cx + rx * 0.86, cy - ry * 1.16, cx + rx * 0.84, cy - ry * 0.4); g.closePath(); g.fillStyle = p.hatCol; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
      g.beginPath(); g.moveTo(cx - rx * 0.86, cy - ry * 0.44); g.lineTo(cx + rx * 0.86, cy - ry * 0.44);
      g.quadraticCurveTo(cx + rx * 1.2, cy - ry * 0.22, cx + rx * 1.42, cy + ry * 0.02); g.quadraticCurveTo(cx, cy + ry * 0.3, cx - rx * 1.42, cy + ry * 0.02);
      g.quadraticCurveTo(cx - rx * 1.2, cy - ry * 0.22, cx - rx * 0.86, cy - ry * 0.44); g.closePath();
      g.fillStyle = shade(p.hatCol, -0.1); g.fill(); g.stroke();
      g.strokeStyle = shade(p.hatCol, -0.38); g.lineWidth = Math.max(1, ry * 0.09); g.beginPath(); g.moveTo(cx - rx * 0.85, cy - ry * 0.5); g.quadraticCurveTo(cx, cy - ry * 0.58, cx + rx * 0.85, cy - ry * 0.5); g.stroke();
      g.strokeStyle = shade(p.hatCol, -0.22); g.lineWidth = Math.max(1, ry * 0.03); g.setLineDash([ry * 0.08, ry * 0.07]);
      g.beginPath(); g.moveTo(cx - rx * 1.25, cy - ry * 0.04); g.quadraticCurveTo(cx, cy + ry * 0.2, cx + rx * 1.25, cy - ry * 0.04); g.stroke(); g.setLineDash([]);
    }
  }
  let NUDGE = 0;   // metres the man's inner shoe has slid towards the phone (the opening shot only)
  function drawBack(g, cs, p, lean = 0, dx = 0, sway = 0) {
    const x = p.x + dx, z = p.z, h = p.h;
    const F = P3(cs, x, z, 0); if (F[2] < 3) return;
    const Hh = P3(cs, x + sway * 0.4, z + lean * 0.35, h * 0.53);
    const S = P3(cs, x + sway * 0.8, z + lean * 0.85, h * 0.83);
    const Hd = P3(cs, x + sway, z + lean, h - 0.125);
    if (Hd[0] < -420 || Hd[0] > 1500 || Hd[1] > 2500 || F[1] < -300) return;
    const k = S[2], ol = 'rgba(14,18,34,0.55)', lw = Math.max(1, 0.006 * k);
    const sw = 0.235 * p.build * k, hw = 0.17 * p.build * Hh[2];
    if (k < 46) {                                               // far: shoulders and a head
      g.fillStyle = p.shirt; g.beginPath(); g.moveTo(S[0] - sw, S[1] + 0.05 * k); g.quadraticCurveTo(S[0] - sw, S[1] - 0.02 * k, S[0], S[1] - 0.03 * k);
      g.quadraticCurveTo(S[0] + sw, S[1] - 0.02 * k, S[0] + sw, S[1] + 0.05 * k); g.lineTo(S[0] + sw, S[1] + 0.6 * k); g.lineTo(S[0] - sw, S[1] + 0.6 * k); g.closePath(); g.fill();
      ell(g, Hd[0], Hd[1], 0.085 * Hd[2], 0.1 * Hd[2], p.skin);
      hairBack(g, Hd[0], Hd[1], 0.085 * Hd[2], 0.1 * Hd[2], { ...p, style: p.style === 1 ? 0 : p.style }, Hd[2]);
      return;
    }
    // legs: trousers and shoes
    for (const s of [-1, 1]) {
      const Fs = p.man && s < 0 && NUDGE ? P3(cs, x - NUDGE, z + 0.25 * NUDGE, 0) : F;
      const fx = Fs[0] + s * 0.11 * Fs[2], hx = Hh[0] + s * 0.085 * Hh[2];
      limb(g, hx, Hh[1], fx, Fs[1] - 0.05 * Fs[2], 0.15 * Hh[2], 0.11 * Fs[2], p.pants, ol, lw);
      ell(g, fx, Fs[1] - 0.02 * Fs[2], 0.07 * Fs[2], 0.045 * Fs[2], '#1c1c22', ol, lw);
    }
    // arms hang straight at the sides: one line from shoulder to wrist, the sleeve over its top, a fixed relaxed hand
    for (const s of [-1, 1]) {
      const sx = S[0] + s * sw * 0.9, sy = S[1] + 0.05 * k;
      const wx = Hh[0] + s * (hw + 0.065 * Hh[2]), wy = Hh[1] + 0.05 * Hh[2];
      const ex = mix(sx, wx, 0.46), ey = mix(sy, wy, 0.46);
      limb(g, sx, sy, wx, wy, 0.08 * k, 0.062 * Hh[2], p.skin, ol, lw);
      limb(g, sx, sy, ex, ey, 0.112 * k, 0.098 * mix(k, Hh[2], 0.46), p.shirt, ol, lw);
      const hr = 0.05 * Hh[2];
      g.save(); g.translate(wx, wy + hr * 0.7);
      rr2(g, -hr * 0.78, -hr * 0.9, hr * 1.56, hr * 1.9, hr * 0.62); g.fillStyle = p.skin; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
      g.strokeStyle = shade(p.skin, -0.28); g.lineWidth = Math.max(1, lw * 0.8); g.beginPath(); g.moveTo(-hr * 0.5, hr * 0.15); g.lineTo(hr * 0.5, hr * 0.15); g.stroke();
      ell(g, -s * hr * 0.62, -hr * 0.1, hr * 0.32, hr * 0.5, shade(p.skin, -0.06), ol, Math.max(1, lw * 0.8));
      g.restore();
    }
    // torso
    g.beginPath();
    g.moveTo(Hh[0] - hw, Hh[1] + 0.04 * Hh[2]);
    g.lineTo(S[0] - sw, S[1] + 0.09 * k);
    g.quadraticCurveTo(S[0] - sw, S[1] - 0.01 * k, S[0] - sw * 0.55, S[1] - 0.025 * k);
    g.quadraticCurveTo(S[0] - sw * 0.2, S[1] - 0.04 * k, S[0] - sw * 0.16, S[1] - 0.07 * k);
    g.lineTo(S[0] + sw * 0.16, S[1] - 0.07 * k);
    g.quadraticCurveTo(S[0] + sw * 0.2, S[1] - 0.04 * k, S[0] + sw * 0.55, S[1] - 0.025 * k);
    g.quadraticCurveTo(S[0] + sw, S[1] - 0.01 * k, S[0] + sw, S[1] + 0.09 * k);
    g.lineTo(Hh[0] + hw, Hh[1] + 0.04 * Hh[2]); g.closePath();
    g.fillStyle = p.shirt; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
    g.save(); g.clip(); g.fillStyle = 'rgba(10,20,40,0.12)'; g.fillRect(S[0] + sw * 0.35, S[1] - 0.1 * k, sw, Hh[1] - S[1] + 0.3 * k); g.restore();
    // neck, ears, head
    const rx = 0.094 * Hd[2], ry = 0.112 * Hd[2];
    limb(g, S[0], S[1] - 0.03 * k, Hd[0], Hd[1] + ry * 0.55, 0.08 * k, 0.075 * Hd[2], p.skin);
    ell(g, Hd[0] - rx * 0.98, Hd[1] + ry * 0.08, rx * 0.2, ry * 0.26, shade(p.skin, -0.08), ol, lw);
    ell(g, Hd[0] + rx * 0.98, Hd[1] + ry * 0.08, rx * 0.2, ry * 0.26, shade(p.skin, -0.08), ol, lw);
    ell(g, Hd[0], Hd[1], rx, ry, p.skin);
    hairBack(g, Hd[0], Hd[1], rx, ry, p, Hd[2]);
  }

  // the crowd's motion through the opening shot: the surge rolling forward, the lull with its gap, the tightening, the wave
  function crowdS1(p, t) {
    const z = p.z;
    let lean = 0.24 * bump(t - (-0.15 + z * 0.16), 0.55) - 0.05 * bump(t - (0.75 + z * 0.16), 0.45);
    lean += 0.07 * win(t, 6.6, T.wave - 0.3) + 0.3 * bump(t - (T.wave + 0.05 + z * 0.07), 0.32) * (t > T.wave - 0.4 ? 1 : 0);
    lean += 0.012 * Math.sin(t * 1.7 + p.ph);
    let dx = 0;
    const gap = win(t, 3.7, 4.7) * (1 - win(t, 6.7, 7.9));
    if (z > 1.25 && z < 4.8) {                                // the gaps that open ahead in the lull
      const line = 0.08 + 0.12 * (z - 1.3), d = p.x - line;
      if (Math.abs(d) < 1.1) dx += Math.sign(d || 1) * 0.13 * gap * (1 - Math.abs(d) / 1.1);
    }
    if (p.girl) dx += -0.06 * gap + 0.06 * win(t, 7.0, T.wave);
    if (p.man) dx += 0.07 * gap - 0.05 * win(t, 7.0, T.wave);
    const sway = 0.03 * Math.sin(t * 1.1 + p.ph) * (1 - win(t, 7, 8));
    return { lean, dx, sway };
  }
  function crowdPressed(p, t) {
    const lean = 0.07 + 0.03 * Math.sin(t * 1.3 + p.ph * 0.3 + p.z * 0.6);
    const dx = (p.girl ? 0.05 : p.man ? -0.05 : 0);
    return { lean, dx, sway: 0.02 * Math.sin(t * 0.9 + p.ph) };
  }
  function drawCrowd(g, cs, t, fn, skip = null) {
    for (const p of CROWD) { if (skip && skip(p)) continue; const s = fn(p, t); drawBack(g, cs, p, s.lean, s.dx, s.sway); }
  }

  // ------------------------------------------------------------------ hands (one cartoon hand, fixed poses, swapped whole)
  // drawn along the forearm's direction a (radians), at the wrist (x, y), size u (px ≈ palm length)
  function hand(g, x, y, a, u, posename, skin, side = 1) {
    const ol = 'rgba(30,20,20,0.7)';
    g.save(); g.translate(x, y); g.rotate(a);
    if (posename === 'fist') {                    // the back of a fist, knuckles forward
      g.beginPath(); g.moveTo(-u * 0.05, -u * 0.42); g.lineTo(u * 0.62, -u * 0.46); g.quadraticCurveTo(u * 0.86, -u * 0.44, u * 0.86, -u * 0.2);
      g.lineTo(u * 0.86, u * 0.26); g.quadraticCurveTo(u * 0.86, u * 0.46, u * 0.62, u * 0.46); g.lineTo(-u * 0.05, u * 0.42); g.closePath();
      g.fillStyle = skin; g.fill(); g.strokeStyle = ol; g.lineWidth = Math.max(2, u * 0.05); g.stroke();
      g.strokeStyle = shade(skin, -0.25); g.lineWidth = Math.max(1.5, u * 0.035);
      for (let i = 0; i < 3; i++) { const yy = -u * 0.46 + (i + 1) * u * 0.23; g.beginPath(); g.moveTo(u * 0.66, yy); g.lineTo(u * 0.84, yy); g.stroke(); }
      // the thumb wrapped along the side
      limb(g, u * 0.12, side * u * 0.36, u * 0.56, side * u * 0.5, u * 0.22, u * 0.2, shade(skin, -0.06), ol, Math.max(1.5, u * 0.04));
    } else {                                      // open: palm and four spread fingers (the hand that dropped the phone)
      const fl = [[-0.38, 0.95], [-0.12, 1.08], [0.13, 1.05], [0.36, 0.88]];
      for (const [o, l] of fl) { const ang = o * 0.55; limb(g, u * 0.5, o * u * 0.62, u * 0.5 + Math.cos(ang) * u * l * 0.62, o * u * 0.62 + Math.sin(ang) * u * l * 0.62, u * 0.2, u * 0.17, skin, ol, Math.max(1.5, u * 0.04)); }
      ell(g, u * 0.28, 0, u * 0.38, u * 0.42, skin, ol, Math.max(2, u * 0.05));
      limb(g, u * 0.1, side * u * 0.3, u * 0.38, side * u * 0.78, u * 0.22, u * 0.18, skin, ol, Math.max(1.5, u * 0.04));
    }
    g.restore();
  }
  // your arm in POV: shoulder below the frame, two bones, a short purple sleeve, a fixed hand pose
  const YOU_SLEEVE = '#7b2cbf', YOU_SKIN = '#c98c62';
  function povArm(g, sx, sy, wx, wy, side, posename, pole = null, L1 = 560, L2 = 470) {
    const s = ikp(sx, sy, wx, wy, L1, L2, pole ? pole[0] : sx + side * 260, pole ? pole[1] : sy - 120);
    const [ex, ey] = s.e, [wx2, wy2] = s.w;
    const ol = 'rgba(30,20,40,0.65)';
    limb(g, ex, ey, wx2, wy2, 128, 104, YOU_SKIN, ol, 4);
    limb(g, sx, sy, ex, ey, 190, 150, YOU_SLEEVE, ol, 4);
    // the sleeve's hem stops above the elbow
    const hx = mix(sx, ex, 0.72), hy = mix(sy, ey, 0.72);
    limb(g, hx, hy, mix(sx, ex, 0.8), mix(sy, ey, 0.8), 168, 160, shade(YOU_SLEEVE, -0.2));
    limb(g, mix(sx, ex, 0.8), mix(sy, ey, 0.8), ex, ey, 150, 132, YOU_SKIN, ol, 3);
    hand(g, wx2, wy2, Math.atan2(wy2 - ey, wx2 - ex), 150, posename, YOU_SKIN, -side);
    return { e: [ex, ey], w: [wx2, wy2] };
  }

  // ------------------------------------------------------------------ the phone
  function phoneScreen(g, w, h, glow = 1) {
    K.rrect && 0;
    g.fillStyle = '#16171b'; rr2(g, -w / 2, -h / 2, w, h, w * 0.16); g.fill();
    const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, '#dff3ff'); gr.addColorStop(1, '#8fd3ff');
    g.fillStyle = gr; rr2(g, -w * 0.42, -h * 0.44, w * 0.84, h * 0.88, w * 0.1); g.fill();
    g.fillStyle = 'rgba(255,80,100,0.9)'; ell(g, 0, -h * 0.3, w * 0.09, w * 0.09, 'rgba(255,80,100,0.85)');
    if (glow > 0) { const r = Math.max(w, h) * 1.4; const gg = g.createRadialGradient(0, 0, w * 0.2, 0, 0, r); gg.addColorStop(0, `rgba(190,235,255,${0.45 * glow})`); gg.addColorStop(1, 'rgba(190,235,255,0)'); g.fillStyle = gg; g.fillRect(-r, -r, 2 * r, 2 * r); }
  }
  function rr2(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  // the phone on the ground in POV (lying flat: foreshortened), from where it landed to where the foot nudged it
  const phoneAt = (t) => { const k = eio((t - 2.05) / 0.35); return { x: mix(0.12, 0.02, k), z: mix(1.02, 1.16, k), r: mix(-18, 10, k) }; };
  function phoneGround(g, cs, t, glow = 1) {
    const q = phoneAt(t), [x, y, k] = P3(cs, q.x, q.z, 0.01);
    g.save(); g.translate(x, y); g.scale(1, 0.46); g.rotate(q.r * DEG); phoneScreen(g, 0.11 * k, 0.21 * k, glow * 1.4); g.restore();
  }

  // ------------------------------------------------------------------ overlays: the line, the chips, the stopwatch
  function headline(g, a) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a;
    txt(g, 'THE CROWD', 80, 425, 156, '#ffffff', { lw: 26 });
    txt(g, 'JUST SURGED.', 80, 572, 156, YEL, { lw: 26 });
    g.restore();
  }
  const CHIPS = ['PUSH AGAINST IT', 'GRAB YOUR PHONE', 'LET IT CARRY YOU'];
  function chip(g, label, x, y, st = {}) {
    const size = 50, w = tw(g, label, size) + 64, h = 78, s = st.s ?? 1;
    g.save(); g.globalAlpha *= st.a ?? 1; g.translate(x, y + h / 2); g.scale(s, s); g.translate(0, -h / 2);
    g.fillStyle = 'rgba(11,29,58,0.35)'; rr2(g, 4, 7, w, h, h / 2); g.fill();
    const bg = st.state === 'yes' ? GREEN : st.state === 'no' ? '#5b6270' : st.hot ? YEL : '#ffffff';
    g.fillStyle = bg; rr2(g, 0, 0, w, h, h / 2); g.fill(); g.strokeStyle = NAVY; g.lineWidth = 5; g.stroke();
    txt(g, label, 32, h / 2 + size * 0.36, size, st.state === 'yes' || st.state === 'no' ? '#fff' : NAVY, { stroke: false });
    g.restore();
    return w;
  }
  function stopwatch(g, cx, cy, r, frac, flash = 0) {
    g.save();
    g.fillStyle = NAVY; rr2(g, cx - r * 0.16, cy - r * 1.32, r * 0.32, r * 0.3, 4); g.fill();          // the crown
    g.fillRect(cx - r * 0.07, cy - r * 1.06, r * 0.14, r * 0.12);
    ell(g, cx, cy, r * 1.08, r * 1.08, NAVY);
    ell(g, cx, cy, r * 0.94, r * 0.94, flash > 0 ? `rgb(255,${Math.round(255 - 120 * flash)},${Math.round(255 - 140 * flash)})` : '#ffffff');
    const a0 = -Math.PI / 2, ah = a0 + TAU * (1 - frac);
    if (frac > 0.001) { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r * 0.82, ah, a0 + TAU); g.closePath(); g.fillStyle = 'rgba(229,56,59,0.9)'; g.fill(); }
    g.strokeStyle = NAVY; g.lineWidth = 4;
    for (let i = 0; i < 12; i++) { const a = a0 + i * TAU / 12; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8); g.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92); g.stroke(); }
    g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ah) * r * 0.8, cy + Math.sin(ah) * r * 0.8); g.stroke();
    ell(g, cx, cy, r * 0.11, r * 0.11, NAVY);
    g.restore();
  }

  // ------------------------------------------------------------------ side-view people (the diagrams)
  // q: hip [x,y] m, torsoA (deg, + leans the way it faces), headA, footF/footB ankles [x,y], handF/handB wrists [x,y], hands 'fist'|'open'
  const STAND = { hip: [0, 0.94], torsoA: 0, headA: 0, footF: [0.1, 0], footB: [-0.08, 0], handF: [0.06, 0.92], handB: [-0.04, 0.92] };
  function lerpPose(a, b, k) {
    const o = {};
    for (const key of Object.keys(a)) o[key] = Array.isArray(a[key]) ? [mix(a[key][0], b[key][0], k), mix(a[key][1], b[key][1], k)] : typeof a[key] === 'number' ? mix(a[key], b[key], k) : (k < 0.5 ? a[key] : b[key]);
    return o;
  }
  function drawSide(g, X, Y, s, P, q, dir = 1, o = {}) {
    const M = (x, y) => [X + dir * x * s, Y - y * s];
    const ta = q.torsoA * DEG, hip = q.hip;
    const sh = [hip[0] + Math.sin(ta) * 0.48, hip[1] + Math.cos(ta) * 0.48];
    const nk = [hip[0] + Math.sin(ta) * 0.54, hip[1] + Math.cos(ta) * 0.54];
    const ha = (q.torsoA + (q.headA || 0)) * DEG;
    const hd = [nk[0] + Math.sin(ha) * 0.16, nk[1] + Math.cos(ha) * 0.16];
    const ol = o.outline || 'rgba(14,18,34,0.75)', lw = Math.max(2, s * 0.012), b = P.build || 1;
    const leg = (foot) => ikp(hip[0], hip[1], foot[0], foot[1] + 0.07, 0.46, 0.45, hip[0] + 1.2, hip[1] - 0.4);
    const arm = (wr) => ikp(sh[0], sh[1], wr[0], wr[1], 0.3, 0.28, sh[0] - 0.35, sh[1] - 0.7);
    const LB = leg(q.footB), LF = leg(q.footF), AB = arm(q.handB), AF = arm(q.handF);
    const drawLeg = (L, dark) => {
      const pc = dark ? shade(P.pants, -0.22) : P.pants;
      const [hx, hy] = M(hip[0], hip[1]), [kx, ky] = M(L.e[0], L.e[1]), [ax, ay] = M(L.w[0], L.w[1]);
      limb(g, hx, hy, kx, ky, 0.15 * s, 0.12 * s, pc, ol, lw); limb(g, kx, ky, ax, ay, 0.12 * s, 0.095 * s, pc, ol, lw);
      const [tx, ty] = M(L.w[0] + 0.12, L.w[1] - 0.05); limb(g, ax - dir * 0.02 * s, ay + 0.02 * s, tx, ty, 0.09 * s, 0.075 * s, dark ? '#101014' : '#1e1e24', ol, lw);
    };
    const drawArm = (Ar, dark) => {
      const sc = dark ? shade(P.shirt, -0.22) : P.shirt, kc = dark ? shade(P.skin, -0.18) : P.skin;
      const [sx, sy] = M(sh[0], sh[1]), [ex, ey] = M(Ar.e[0], Ar.e[1]), [wx, wy] = M(Ar.w[0], Ar.w[1]);
      limb(g, ex, ey, wx, wy, 0.085 * s, 0.07 * s, kc, ol, lw);
      limb(g, sx, sy, mix(sx, ex, 0.62), mix(sy, ey, 0.62), 0.12 * s, 0.11 * s, sc, ol, lw);
      limb(g, mix(sx, ex, 0.6), mix(sy, ey, 0.6), ex, ey, 0.09 * s, 0.085 * s, kc, ol, lw);
      if ((q.hands || 'fist') === 'open') { ell(g, wx, wy, 0.06 * s, 0.045 * s, kc, ol, lw, Math.atan2(wy - ey, wx - ex)); limb(g, wx, wy, wx + Math.cos(Math.atan2(wy - ey, wx - ex)) * 0.09 * s, wy + Math.sin(Math.atan2(wy - ey, wx - ex)) * 0.09 * s, 0.05 * s, 0.045 * s, kc, ol, lw); }
      else ell(g, wx, wy, 0.055 * s, 0.055 * s, kc, ol, lw);
    };
    drawLeg(LB, true); drawArm(AB, true);
    // torso
    const tH = M(hip[0], hip[1]), tS = M(sh[0], sh[1]);
    const depth = 0.27 * b * (o.squeeze ?? 1);
    if (o.xray) {
      g.save(); g.globalAlpha *= 0.55; limb(g, tH[0], tH[1], tS[0], tS[1], depth * s, depth * 1.08 * s, P.shirt, ol, lw); g.restore();
      o.xray(M, hip, sh, ta, depth);
      limb(g, tH[0], tH[1], tS[0], tS[1], depth * s, depth * 1.08 * s, null, ol, lw * 1.4);
    } else limb(g, tH[0], tH[1], tS[0], tS[1], depth * s, depth * 1.08 * s, P.shirt, ol, lw);
    drawLeg(LF, false);
    // neck and head
    const [nx, ny] = M(nk[0], nk[1]), [hx, hy] = M(hd[0], hd[1]);
    limb(g, tS[0], tS[1], nx, ny, 0.09 * s, 0.08 * s, P.skin, ol, lw);
    ell(g, hx, hy, 0.105 * s, 0.112 * s, P.skin, ol, lw);
    // hair on the back half of the skull, a nose, an eye, an ear
    g.save(); g.beginPath(); g.ellipse(hx, hy, 0.105 * s, 0.112 * s, 0, 0, TAU); g.clip();
    g.fillStyle = P.hair; g.beginPath(); g.ellipse(hx - dir * 0.03 * s, hy - 0.035 * s, 0.11 * s, 0.09 * s, -dir * 0.3, 0, TAU); g.fill();
    g.fillRect(dir > 0 ? hx - 0.14 * s : hx + 0.02 * s, hy - 0.12 * s, 0.12 * s, 0.17 * s); g.restore();
    if (P.hat === 'bucket') {
      ell(g, hx, hy - 0.05 * s, 0.17 * s, 0.04 * s, shade(P.hatCol, -0.12), ol, lw);
      g.beginPath(); g.moveTo(hx - 0.1 * s, hy - 0.06 * s); g.quadraticCurveTo(hx, hy - 0.2 * s, hx + 0.1 * s, hy - 0.06 * s); g.closePath(); g.fillStyle = P.hatCol; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
    }
    ell(g, hx + dir * 0.06 * s, hy - 0.01 * s, 0.014 * s, 0.018 * s, '#14121a');
    g.beginPath(); g.moveTo(hx + dir * 0.1 * s, hy - 0.005 * s); g.lineTo(hx + dir * 0.125 * s, hy + 0.03 * s); g.lineTo(hx + dir * 0.1 * s, hy + 0.035 * s); g.fillStyle = P.skin; g.fill(); g.strokeStyle = ol; g.lineWidth = lw * 0.8; g.stroke();
    if (o.mouth === 'o') ell(g, hx + dir * 0.085 * s, hy + 0.06 * s, 0.016 * s, 0.02 * s, '#5a1a1a');
    else { g.beginPath(); g.moveTo(hx + dir * 0.07 * s, hy + 0.062 * s); g.lineTo(hx + dir * 0.098 * s, hy + 0.058 * s); g.strokeStyle = '#5a1a1a'; g.lineWidth = lw; g.stroke(); }
    ell(g, hx - dir * 0.005 * s, hy + 0.005 * s, 0.022 * s, 0.03 * s, shade(P.skin, -0.12), ol, lw * 0.8);
    drawArm(AF, false);
    if (o.tag) youTag(g, hx, hy - 0.13 * s - (P.hat ? 0.06 * s : 0), Math.max(34, s * 0.09));
    return { hip: M(hip[0], hip[1]), head: [hx, hy], sh: tS };
  }
  function youTag(g, x, y, size) {
    // a pin: the label, a stem, a dot on whoever it marks (y is the dot)
    const w = tw(g, 'YOU', size) + size * 0.7, h = size * 1.15, top = y - size * 0.9 - h;
    g.strokeStyle = NAVY; g.lineWidth = 4; g.beginPath(); g.moveTo(x, top + h); g.lineTo(x, y); g.stroke();
    ell(g, x, y, size * 0.13, size * 0.13, YEL, NAVY, 3);
    g.fillStyle = YEL; rr2(g, x - w / 2, top, w, h, h * 0.3); g.fill(); g.strokeStyle = NAVY; g.lineWidth = 4; g.stroke();
    txt(g, 'YOU', x, top + h * 0.78, size, NAVY, { align: 'center', stroke: false, inPicture: true });
  }
  const YOU = { skin: YOU_SKIN, hair: '#2a1c14', shirt: YOU_SLEEVE, pants: '#2b2d42', build: 1 };

  // poses (facing right unless drawn with dir -1)
  const Q = {
    stand: STAND,
    push: { hip: [0, 0.9], torsoA: 24, headA: -6, footF: [0.32, 0], footB: [-0.42, 0], handF: [0.5, 1.28], handB: [0.46, 1.22] },
    bend: { hip: [0, 0.74], torsoA: 78, headA: 10, footF: [0.18, 0], footB: [-0.22, 0], handF: [0.66, 0.06], handB: [0.4, 0.3], hands: 'open' },
    bendDeep: { hip: [0.05, 0.66], torsoA: 86, headA: 14, footF: [0.26, 0], footB: [-0.2, 0], handF: [0.84, 0.04], handB: [0.5, 0.22], hands: 'open' },
    step: { hip: [0.04, 0.92], torsoA: 6, headA: 0, footF: [0.3, 0], footB: [-0.2, 0.02], handF: [0.16, 1.36], handB: [0.12, 1.34] },
    guard: { hip: [0, 0.94], torsoA: 4, headA: 0, footF: [0.12, 0], footB: [-0.12, 0], handF: [0.16, 1.37], handB: [0.12, 1.35] },
    lean: { hip: [0.03, 0.93], torsoA: 12, headA: -4, footF: [0.18, 0], footB: [-0.14, 0], handF: [0.16, 0.95], handB: [0.06, 0.95] },
    tip: { hip: [0.12, 0.86], torsoA: 42, headA: 6, footF: [0.3, 0], footB: [-0.2, 0.05], handF: [0.6, 0.85], handB: [0.52, 0.95], hands: 'open' },
  };

  // ------------------------------------------------------------------ the see-through chest
  function ribsAndLungs(breath, squeeze, tint = '#ff6f91') {
    return (M, hip, sh, ta, depth) => {
      const g = g0, s = Math.abs(M(1, 0)[0] - M(0, 0)[0]);
      const [hx, hy] = M(hip[0], hip[1]), [sx2, sy2] = M(sh[0], sh[1]);
      // the x-ray panel: the torso's own outline, filled dark
      limb(g, hx, hy, sx2, sy2, depth * s * 0.96, depth * 1.04 * s, 'rgba(18,34,64,0.9)');
      const c = [mix(hip[0], sh[0], 0.66), mix(hip[1], sh[1], 0.66)], [cx, cy] = M(c[0], c[1]);
      const w = depth * 0.34 * s * (0.72 + 0.28 * breath), h = 0.19 * s;
      ell(g, cx - w * 0.2, cy, w, h, tint, 'rgba(255,255,255,0.7)', 2.5);
      ell(g, cx + w * 0.42, cy + h * 0.06, w * 0.78, h * 0.9, shade(tint, -0.1), 'rgba(255,255,255,0.7)', 2.5);
      g.strokeStyle = 'rgba(255,255,255,0.96)'; g.lineWidth = Math.max(4, s * 0.014); g.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const yy = cy - h * 0.95 + i * h * 0.39, half = depth * 0.47 * s * (0.95 - i * 0.03) * (0.84 + 0.16 * breath);
        g.beginPath(); g.moveTo(cx - half, yy - h * 0.02); g.quadraticCurveTo(cx, yy + h * 0.17, cx + half, yy - h * 0.06); g.stroke();
      }
      g.lineWidth = Math.max(5, s * 0.018); g.beginPath(); g.moveTo(cx - depth * 0.44 * s, cy - h * 1.15); g.lineTo(cx - depth * 0.44 * s, cy + h * 1.3); g.stroke();   // the spine side
      void squeeze;
    };
  }
  let g0 = null;   // the canvas the x-ray callback draws on (set before drawSide is called with o.xray)

  // ------------------------------------------------------------------ the shots
  function shotPOV(g, t) {
    const cs = camPOV();
    // look down at the phone (1.0–1.6 s), hold, look back up (2.9–3.6 s)
    const look = win(t, 1.0, 1.6) * (1 - win(t, 2.9, 3.6));
    cs.yh = 780 - 1330 * eio(look);
    // the wave: you're shoved a step, the view tips
    const hit = clamp((t - T.wave) / 0.18);
    cs.dz = -0.34 * eo(hit);
    const kk = K.kick(t, T.wave, 34);
    g.save();
    g.translate(540 + kk.x, 960 + kk.y); g.rotate(-3.5 * DEG * eo(hit)); g.scale(1 + 0.05 * eo(hit), 1 + 0.05 * eo(hit)); g.translate(-540, -960);
    skyAndStage(g, cs, t); groundPOV(g, cs);
    phoneGround(g, cs, t, 1);
    NUDGE = 0.17 * Math.sin(Math.PI * clamp((t - 1.92) / 0.6));
    drawCrowd(g, cs, t, crowdS1);
    NUDGE = 0;
    // the nudge: the man's inner shoe slides over the phone's old spot (drawn again on top while it moves)
    // your right hand, open, the phone tumbling out of it (frame 0), then the arm drops away
    const drop = eio((t - 0.35) / 0.7);
    if (t < 1.2) {
      const wx = mix(850, 960, drop), wy = mix(1300, 2450, drop);
      nearArm(g, mix(990, 1080, drop), mix(1640, 2600, drop), wx, wy, 1, 'open', 215);
    }
    if (t < 0.8) {
      const u = t + 0.1, px = 650 - 60 * u, py = 1300 + 2500 * u * u, r = (-38 - 380 * u) * DEG;
      if (t < 0.45) { g.save(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 7; g.lineCap = 'round';
        for (const dx of [-42, 0, 42]) { g.beginPath(); g.moveTo(px + dx + 8, py - 190 - Math.abs(dx) * 0.4); g.lineTo(px + dx + 4, py - 118 - Math.abs(dx) * 0.4); g.stroke(); } g.restore(); }
      g.save(); g.translate(px, py); g.rotate(r); phoneScreen(g, 116, 228, 0.6); g.restore();
    }
    g.restore();
    if (t >= T.wave && t < T.wave + 0.07) { g.fillStyle = 'rgba(255,255,255,0.32)'; g.fillRect(0, 0, 1080, 1920); }
    // overlays (fixed to the screen)
    headline(g, 1);
    const frac = clamp(1 - t / T.wave);
    stopwatch(g, 848, 378, 66, frac, t > T.wave ? clamp(1 - (t - T.wave) / 0.5) : 0);
    const named = [WT('n02', 'push'), WT('n02', 'grab'), WT('n02', 'let')];
    CHIPS.forEach((c, i) => {
      const hot = t >= named[i] - 0.05 && t < (named[i + 1] ?? Z('n02') + 0.25) - 0.05;
      chip(g, c, 80, 1238 + i * 94, { hot, s: hot ? 1.05 : 1 });
    });
  }

  function shotStrips(g, t) {
    g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 1080, 1920);
    // faint crowd texture behind, so it stays the same place
    g.fillStyle = '#e7e2d6'; for (let i = 0; i < 40; i++) { const r = mulberry32(300 + i); ell(g, r() * 1080, r() * 1920, 40 + r() * 60, 40 + r() * 60, '#ebe6db'); }
    const tl = WT('n03', 'let');
    const rows = [
      { label: 'PUSH AGAINST IT', ok: false, q: Q.push, dir: -1 },
      { label: 'GRAB YOUR PHONE', ok: false, q: Q.bend, dir: 1 },
      { label: 'LET IT CARRY YOU', ok: true, q: Q.step, dir: 1 },
    ];
    rows.forEach((row, i) => {
      const y0 = 360 + i * 352, appear = clamp((t - (T.strip + i * 0.06)) / 0.12);
      g.save(); g.globalAlpha = appear;
      const judged = t >= tl - 0.05;
      const col = !judged ? '#ffffff' : row.ok ? '#dff5e3' : '#f6dcdc';
      g.fillStyle = 'rgba(11,29,58,0.18)'; rr2(g, 86, y0 + 8, 860, 312, 28); g.fill();
      g.fillStyle = col; rr2(g, 80, y0, 860, 312, 28); g.fill(); g.strokeStyle = NAVY; g.lineWidth = 5; g.stroke();
      // the figure
      g.save(); rr2(g, 92, y0 + 12, 300, 288, 20); g.clip();
      g.fillStyle = '#cfe8f7'; g.fillRect(92, y0 + 12, 300, 288);
      g.fillStyle = '#7fbf6a'; g.fillRect(92, y0 + 262, 300, 40);
      if (i === 0) { drawSide(g, 152, y0 + 270, 150, { ...SIDEPPL[2] }, { ...Q.lean, torsoA: 18, handF: [0.06, 0.9], handB: [0.0, 0.9] }, 1); }
      drawSide(g, i === 0 ? 262 : 220, y0 + 270, 150, YOU, row.q, row.dir, {});
      if (i === 1) { g.save(); g.translate(330, y0 + 266); g.scale(1, 0.5); phoneScreen(g, 26, 50, 0.8); g.restore(); }
      if (i === 2) { g.save(); g.strokeStyle = GREEN; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(140, y0 + 276); g.lineTo(262, y0 + 276); g.quadraticCurveTo(318, y0 + 276, 334, y0 + 292); g.stroke(); arrow(g, 326, y0 + 284, 352, y0 + 302, 10, GREEN, 2.2); g.restore(); }
      g.restore();
      txt(g, row.label, 486, y0 + 178, 58, NAVY, { stroke: false });
      if (judged) {
        const p = popIn(t, tl + (row.ok ? 0.22 : 0));
        g.save(); g.globalAlpha *= p.a; g.translate(440, y0 + 156); g.scale(p.s, p.s);
        ell(g, 0, 0, 40, 40, row.ok ? GREEN : RED, NAVY, 5);
        g.strokeStyle = '#fff'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath();
        if (row.ok) { g.moveTo(-17, 2); g.lineTo(-4, 15); g.lineTo(19, -13); } else { g.moveTo(-13, -13); g.lineTo(13, 13); g.moveTo(13, -13); g.lineTo(-13, 13); }
        g.stroke(); g.restore();
      }
      g.restore();
    });
  }
  const SIDEPPL = [
    { skin: '#e8b48a', hair: '#4d3220', shirt: '#e63946', pants: '#22223b', build: 1.05 },
    { skin: '#97603a', hair: '#17110e', shirt: '#2f7dd1', pants: '#3d405b', build: 1 },
    { skin: '#f3cfac', hair: '#c99c55', shirt: '#2a9d8f', pants: '#14213d', build: 1.1 },
    { skin: '#b97b4f', hair: '#2a1c14', shirt: '#ff9f1c', pants: '#4a4e69', build: 0.95 },
    { skin: '#d39a6a', hair: '#7b4f27', shirt: '#ef476f', pants: '#2b2d42', build: 1 },
    { skin: '#6f4528', hair: '#0f0d0c', shirt: '#06d6a0', pants: '#1d3557', build: 1.08 },
    { skin: '#f6dcc4', hair: '#8a3b1f', shirt: '#577590', pants: '#5c4d3c', build: 0.97 },
    { skin: '#c88a5e', hair: '#3a281c', shirt: '#ffb703', pants: '#22223b', build: 1.02 },
  ];

  function shotXray(g, t, you = false) {
    g.fillStyle = '#e9f3f8'; g.fillRect(0, 0, 1080, 1920);
    g.strokeStyle = 'rgba(80,140,180,0.16)'; g.lineWidth = 2;
    for (let x = 0; x <= 1080; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1920); g.stroke(); }
    for (let y = 0; y <= 1920; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
    const t0 = you ? T.pocket : T.xray, u = t - t0;
    const s = 440, Y = 1400;
    g.fillStyle = '#9fb7c4'; g.fillRect(60, Y, 960, 8);
    const breath = you ? 0.5 + 0.5 * Math.sin(u * 3.6) : 0.12 + 0.06 * Math.sin(u * 9);
    const press = you ? 0 : 1;
    const behind = { ...SIDEPPL[0], build: 1.08 }, front = { ...SIDEPPL[1], build: 1.05 };
    const mid = you ? YOU : { skin: '#c88a5e', hair: '#2a1c14', shirt: '#9aa7b4', pants: '#4a4e69', build: 1 };
    const gapX = you ? 0.13 : 0;
    g0 = g;
    const PRESS = { hip: [0, 0.975], torsoA: 5, headA: 0, footF: [0.06, 0], footB: [-0.05, 0], handF: [0.03, 0.88], handB: [-0.03, 0.88] };
    drawSide(g, 428 - gapX * s, Y, s, behind, { ...PRESS, torsoA: 11, handF: [0.24, 1.0], handB: [0.2, 1.04] }, 1);
    drawSide(g, 545, Y, s, mid, you ? { ...Q.guard, hip: [0, 0.975], footF: [0.06, 0], footB: [-0.05, 0] } : PRESS, 1, { xray: ribsAndLungs(breath, press), squeeze: you ? 1 : 0.78, mouth: you ? null : 'o' });
    drawSide(g, 662 + gapX * s, Y, s, front, { ...PRESS, torsoA: 3 }, 1);
    // the pressure, front and back
    if (!you) {
      const a = clamp(u / 0.3), pulse = 1 + 0.06 * Math.sin(u * 6);
      g.save(); g.globalAlpha = a;
      arrow(g, 90, 1015, 90 + 170 * pulse, 1015, 30, RED); arrow(g, 935, 1015, 935 - 170 * pulse, 1015, 30, RED);
      g.restore();
      const p1 = popIn(t, WT('n04', 'suffocate') - 0.05), p2 = popIn(t, WT('n04', 'standing') - 0.05);
      g.save(); g.globalAlpha = clamp(u / 0.2);
      txt(g, 'MOST CRUSH DEATHS:', 80, 380, 74, NAVY, { stroke: false });
      g.restore();
      if (p1.a > 0) { g.save(); g.globalAlpha = p1.a; g.translate(80, 520); g.scale(p1.s, p1.s); txt(g, 'SUFFOCATION', 0, 0, 148, RED, { lw: 18, strokeCol: '#ffffff' }); g.restore(); }
      if (p2.a > 0) { g.save(); g.globalAlpha = p2.a; g.translate(540, 1500); g.scale(p2.s, p2.s); txt(g, 'MANY DIE STANDING UP', 0, 0, 84, NAVY, { align: 'center', lw: 14, strokeCol: '#ffffff' }); g.restore(); }
    } else {
      // your forearms hold a pocket: the gap in front of your chest, and room for your ribs
      const a = clamp(u / 0.25);
      g.save(); g.globalAlpha = a * (0.5 + 0.3 * Math.sin(u * 3.6));
      ell(g, 640, 860, 70, 150, 'rgba(120,200,255,0.35)', 'rgba(40,120,200,0.8)', 4);
      g.restore();
      const p = popIn(t, WT('n07', 'room') - 0.05);
      if (p.a > 0) { g.save(); g.globalAlpha = p.a; g.translate(515, 410); g.scale(p.s, p.s); txt(g, 'ROOM TO BREATHE', 0, 0, 104, GREEN, { align: 'center', lw: 17, strokeCol: '#ffffff' }); g.restore(); }
      g.save(); g.globalAlpha = clamp(u / 0.2); youTag(g, 545 + 0.02 * s, Y - 1.93 * s, 46); g.restore();
    }
  }

  function shotPush(g, t) {
    const u = t - T.push;
    g.fillStyle = '#cfe8f7'; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#7fbf6a'; g.fillRect(0, 1330, 1080, 600);
    const s = 285, Y = 1340, step = 128, X0 = 40;
    // the crowd lurches towards the front (right) in pulses; you're turned round pushing back, and carried anyway
    const PER = 1.25, k = Math.floor(u / PER), f = u / PER - k, lurch = eio(clamp((f - 0.08) / 0.32));
    const carried = 28 * (Math.min(k, 3) + (k < 3 ? lurch : 0));
    const lean = 12 + 9 * (k < 4 ? lurch * (1 - win(f, 0.55, 1.0)) : 0);
    for (let i = 0; i < 7; i++) {
      if (i === 2) continue;
      const q = i === 1 ? { ...Q.lean, torsoA: lean + 5, handF: [0.05, 0.88], handB: [-0.01, 0.88] } : { ...Q.lean, torsoA: lean };
      drawSide(g, X0 + i * step + carried, Y, s, SIDEPPL[(i + 1) % SIDEPPL.length], q, 1);
    }
    const me = drawSide(g, X0 + 2 * step + 30 + carried, Y, s, YOU, Q.push, -1, { mouth: 'o' });
    youTag(g, me.head[0], me.head[1] - 0.14 * s, 40);
    // the crowd's force: its arrow presses on a steel bar, and the bar bends on "steel"
    const bendT = WT('n05', 'steel') - 0.15, bk = eio((t - bendT) / 0.75), bend = 40 * bk;
    const bx = 846, by0 = 500, by1 = 722;
    g.save(); g.globalAlpha = clamp(u / 0.25);
    arrow(g, 90, 611, 812 + bend, 611, 92, 'rgba(229,56,59,0.95)', 1.3);
    txt(g, 'THE CROWD', 230, 639, 76, '#ffffff', { stroke: false, inPicture: true });
    g.lineCap = 'round';
    g.strokeStyle = '#4f5b66'; g.lineWidth = 38; g.beginPath(); g.moveTo(bx, by0); g.quadraticCurveTo(bx + bend * 2, (by0 + by1) / 2, bx, by1); g.stroke();
    g.strokeStyle = '#c5ced6'; g.lineWidth = 11; g.beginPath(); g.moveTo(bx - 9, by0 + 6); g.quadraticCurveTo(bx - 9 + bend * 2, (by0 + by1) / 2, bx - 9, by1 - 6); g.stroke();
    if (bk > 0.3) { g.strokeStyle = 'rgba(229,56,59,0.95)'; g.lineWidth = 7; for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(bx + bend + 28, 611 + d * 40); g.lineTo(bx + bend + 50, 611 + d * 62); g.stroke(); } }
    g.restore();
    whatIf(g, t, T.push, 'YOU PUSH AGAINST IT');
    const p = popIn(t, WT('n05', 'steel') - 0.05);
    if (p.a > 0) { g.save(); g.globalAlpha = p.a; g.translate(515, 1500); g.scale(p.s, p.s); txt(g, 'CROWDS CAN BEND STEEL', 0, 0, 80, '#ffffff', { align: 'center', lw: 15 }); g.restore(); }
  }
  function whatIf(g, t, t0, line) {
    // the label is there from the shot's first frame, ✗ included
    g.save();
    g.fillStyle = 'rgba(11,29,58,0.92)'; rr2(g, 64, 292, 872, 196, 26); g.fill();
    txt(g, 'WHAT IF…', 100, 368, 64, YEL, { stroke: false });
    txt(g, line, 100, 456, 78, '#ffffff', { stroke: false });
    ell(g, 868, 390, 44, 44, RED, '#fff', 5);
    g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(852, 374); g.lineTo(884, 406); g.moveTo(884, 374); g.lineTo(852, 406); g.stroke();
    g.restore();
    void t; void t0;
  }

  function shotPhone(g, t) {
    const u = t - T.phone;
    const kickT = WT('n06', 'phone') + 0.05, tipT = WT('n06', 'end') - 0.25, freezeT = Z('n06') + 0.02;   // the freeze lands in the gap after the line
    const tf = Math.min(t, freezeT);                     // the picture freezes before anyone lands
    g.fillStyle = '#cfe8f7'; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#7fbf6a'; g.fillRect(0, 1330, 1080, 600);
    const s = 330, Y = 1340;
    // the person in front (legs and body), the phone between their feet, kicked further on
    const kick = eio((tf - kickT) / 0.3);
    const front = { ...SIDEPPL[5] };
    const fq = { ...Q.lean, torsoA: 10, footB: [mix(-0.18, 0.02, Math.sin(Math.PI * clamp((tf - kickT) / 0.35))), 0.0 + 0.06 * Math.sin(Math.PI * clamp((tf - kickT) / 0.35))] };
    drawSide(g, 690, Y, s, front, fq, 1);
    const phx = mix(720, 840, kick), phr = mix(-8, 26, kick);
    g.save(); g.translate(phx, Y - 6); g.rotate(phr * DEG); g.scale(1, 0.45); phoneScreen(g, 44, 88, 0.9); g.restore();
    // you, bent double, reaching deeper as it slides away
    const reach = eio((tf - (kickT + 0.15)) / 0.5);
    drawSide(g, 420, Y, s, YOU, lerpPose(Q.bend, Q.bendDeep, reach), 1, { tag: false });
    // the person behind you tips over your back
    const tip = eio((tf - tipT) / 1.25) * 0.62;
    const behind = { ...SIDEPPL[3] };
    g.save();
    const piv = [190, Y];
    g.translate(piv[0], piv[1]); g.rotate(tip * 26 * DEG); g.translate(-piv[0], -piv[1]);
    drawSide(g, 190, Y, s, behind, lerpPose(Q.lean, Q.tip, tip), 1, { mouth: tip > 0.2 ? 'o' : null });
    g.restore();
    if (tip > 0.15) { g.save(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 7; g.lineCap = 'round';
      for (const [dx, dy] of [[0, 0], [40, 30], [-40, 26]]) { g.beginPath(); g.moveTo(300 + dx, 760 + dy); g.lineTo(250 + dx, 700 + dy); g.stroke(); } g.restore(); }
    if (t >= freezeT) { g.save(); g.fillStyle = `rgba(255,255,255,${0.5 * clamp(1 - (t - freezeT) / 0.12)})`; g.fillRect(0, 0, 1080, 1920); g.fillStyle = 'rgba(60,70,90,0.18)'; g.fillRect(0, 0, 1080, 1920); g.restore(); }
    youTagAt(g, 420, Y, s, lerpPose(Q.bend, Q.bendDeep, reach));
    whatIf(g, t, T.phone, 'YOU GRAB YOUR PHONE');
    void u;
  }
  function youTagAt(g, X, Y, s, q) { const ta = q.torsoA * DEG; const bx = X + (q.hip[0] + Math.sin(ta) * 0.25) * s, by = Y - (q.hip[1] + Math.cos(ta) * 0.25) * s - 0.16 * s; youTag(g, bx, by, 44); }

  // a fist close to your eyes: the back of the hand, four knuckles along the top, the thumb wrapped on the inner side
  function nearFist(g, x, y, w, a, side) {
    const h = w * 0.8, ol = 'rgba(30,20,40,0.78)', lw = Math.max(3, w * 0.024);
    g.save(); g.translate(x, y); g.rotate(a);
    rr2(g, -w / 2, -h / 2, w, h, w * 0.27); g.fillStyle = YOU_SKIN; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
    for (let i = 0; i < 4; i++) ell(g, -w * 0.33 + i * w * 0.22, -h * 0.36, w * 0.115, h * 0.11, shade(YOU_SKIN, 0.08), ol, lw * 0.75);
    g.strokeStyle = shade(YOU_SKIN, -0.3); g.lineWidth = lw * 0.8;
    for (let i = 1; i < 4; i++) { const cx = -w * 0.44 + i * w * 0.22; g.beginPath(); g.moveTo(cx, -h * 0.24); g.lineTo(cx, -h * 0.02); g.stroke(); }
    limb(g, -side * w * 0.44, h * 0.14, side * w * 0.06, h * 0.02, w * 0.24, w * 0.21, shade(YOU_SKIN, -0.05), ol, lw * 0.8);
    g.fillStyle = 'rgba(60,20,20,0.12)'; rr2(g, side * w * 0.1, -h * 0.46, w * 0.38, h * 0.92, w * 0.2); g.fill();
    g.restore();
  }
  // your arm from your own eyes: the purple sleeve at the frame's edge, a short foreshortened forearm, the hand near and big
  function nearArm(g, ex, ey, wx, wy, side, handPose, u = 250) {
    const ol = 'rgba(30,20,40,0.7)', a = Math.atan2(wy - ey, wx - ex);
    const sx = ex + side * 120, sy = ey + 330;
    limb(g, sx, sy, ex, ey, 250, 215, YOU_SLEEVE, ol, 4);
    limb(g, mix(sx, ex, 0.82), mix(sy, ey, 0.82), mix(sx, ex, 0.93), mix(sy, ey, 0.93), 228, 220, shade(YOU_SLEEVE, -0.22));
    limb(g, ex, ey, wx, wy, 178, 150, YOU_SKIN, ol, 4);
    if (handPose === 'fist') nearFist(g, wx + Math.cos(a) * u * 0.32, wy + Math.sin(a) * u * 0.32, u, a + Math.PI / 2, side);
    else hand(g, wx, wy, a, u, 'open', YOU_SKIN, -side);
  }
  // your guard in POV: two arms from below the frame, elbows down and in, fists by the collarbones
  function curlArm(g, sx, sy, ex, ey, wx, wy, side, posename) {
    const ol = 'rgba(30,20,40,0.65)';
    limb(g, ex, ey, wx, wy, 128, 104, YOU_SKIN, ol, 4);
    limb(g, sx, sy, ex, ey, 190, 150, YOU_SLEEVE, ol, 4);
    limb(g, mix(sx, ex, 0.72), mix(sy, ey, 0.72), mix(sx, ex, 0.8), mix(sy, ey, 0.8), 168, 160, shade(YOU_SLEEVE, -0.2));
    limb(g, mix(sx, ex, 0.8), mix(sy, ey, 0.8), ex, ey, 150, 132, YOU_SKIN, ol, 3);
    hand(g, wx, wy, Math.atan2(wy - ey, wx - ex), 150, posename, YOU_SKIN, -side);
  }
  function guardArms(g, t, t0, breath = 0) {
    // the elbows sit at the frame's bottom corners; the fists come up close, big, in the lower third, angled in
    const k = pose(t, t0, 0.5), b = 5 * Math.sin(breath), lift = 640 * (1 - k);
    nearArm(g, 172, 1872 + lift * 0.3, 326, 1490 + lift + b, -1, 'fist', 262);
    nearArm(g, 908, 1872 + lift * 0.3, 756, 1485 + lift + b, 1, 'fist', 262);
    return {};
  }
  function shotGuard(g, t) {
    const cs = camPOV(); cs.dz = -0.18;
    const kk = { x: 3 * Math.sin(t * 2.1), y: 3 * Math.sin(t * 1.7) };
    g.save(); g.translate(kk.x, kk.y);
    skyAndStage(g, cs, t); groundPOV(g, cs);
    drawCrowd(g, cs, t, crowdPressed);
    guardArms(g, t, WT('n07', 'arms') - 0.3, t * 3.2);
    g.restore();
    const p = popIn(t, WT('n07', 'arms') - 0.05), p2 = popIn(t, WT('n07', 'boxer') - 0.05);
    if (p.a > 0) { g.save(); g.globalAlpha = p.a; g.translate(80, 470); g.scale(p.s, p.s); txt(g, 'ARMS UP', 0, 0, 150, '#ffffff', { lw: 24 }); g.restore(); }
    if (p2.a > 0) { g.save(); g.globalAlpha = p2.a; g.translate(80, 598); g.scale(p2.s, p2.s); txt(g, 'LIKE A BOXER', 0, 0, 104, YEL, { lw: 20 }); g.restore(); }
  }

  // the girl in the yellow hat, turned towards you (three-quarter front): she gasps, sees your guard, copies it, breathes, laughs
  function girlFront(g, X, Y, s, st) {
    // X, Y: the point between her feet; s: px per metre. st: { arms 0 (pressed down) → 1 (guard), mouth 'o'|'shut'|'laugh', look -1..1, breath, blink }
    const P = GIRL, ol = 'rgba(30,20,30,0.75)', lw = Math.max(2.5, s * 0.006);
    const M = (x, y) => [X + x * s, Y - y * s];
    const br = st.breath || 0;
    const shL = [-0.17, 1.37 + 0.01 * br], shR = [0.15, 1.36 + 0.01 * br];
    // torso (three-quarter: the far side narrower)
    const [a0x, a0y] = M(-0.2, 1.4 + 0.01 * br), [a1x, a1y] = M(0.17, 1.39 + 0.01 * br), [b1x, b1y] = M(0.14, 0.86), [b0x, b0y] = M(-0.17, 0.86);
    // legs (below the frame in most framings)
    for (const x of [-0.09, 0.07]) { const [hx, hy] = M(x, 0.88), [fx, fy] = M(x * 1.1, 0.02); limb(g, hx, hy, fx, fy, 0.15 * s, 0.11 * s, P.pants, ol, lw); }
    g.beginPath(); g.moveTo(a0x, a0y); g.quadraticCurveTo(mix(a0x, a1x, 0.5), a0y - 0.04 * s, a1x, a1y); g.lineTo(b1x, b1y); g.lineTo(b0x, b0y); g.closePath();
    g.fillStyle = P.shirt; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
    g.save(); g.clip(); g.fillStyle = 'rgba(10,40,70,0.12)'; g.fillRect(mix(a0x, a1x, 0.62), a0y - 20, s, s); g.restore();
    // neck and head (turned towards the camera's right: towards you)
    const [nx, ny] = M(-0.01, 1.42 + 0.01 * br), [hx, hy] = M(0.0, 1.55 + 0.01 * br);
    limb(g, nx, ny + 0.02 * s, nx + 0.005 * s, ny - 0.06 * s, 0.085 * s, 0.08 * s, shade(P.skin, -0.06), ol, lw);
    // ponytail behind, over her far shoulder
    g.beginPath(); g.moveTo(hx - 0.07 * s, hy - 0.02 * s); g.quadraticCurveTo(hx - 0.17 * s, hy + 0.1 * s, hx - 0.13 * s, hy + 0.2 * s); g.quadraticCurveTo(hx - 0.08 * s, hy + 0.12 * s, hx - 0.03 * s, hy + 0.02 * s); g.closePath();
    g.fillStyle = P.hair; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
    ell(g, hx, hy, 0.088 * s, 0.108 * s, P.skin, ol, lw);
    ell(g, hx - 0.082 * s, hy + 0.01 * s, 0.016 * s, 0.026 * s, shade(P.skin, -0.1), ol, lw * 0.8);               // her far ear
    // hair framing the face under the hat
    g.save(); g.beginPath(); g.ellipse(hx, hy, 0.088 * s, 0.108 * s, 0, 0, TAU); g.clip();
    g.fillStyle = P.hair; g.beginPath(); g.moveTo(hx - 0.1 * s, hy - 0.11 * s); g.lineTo(hx + 0.1 * s, hy - 0.11 * s); g.lineTo(hx + 0.1 * s, hy - 0.05 * s);
    g.quadraticCurveTo(hx + 0.02 * s, hy - 0.06 * s, hx - 0.04 * s, hy - 0.02 * s); g.lineTo(hx - 0.1 * s, hy + 0.06 * s); g.closePath(); g.fill(); g.restore();
    // face: two eyes (the near one larger), brows, nose, mouth
    const lk = (st.look || 0) * 0.008 * s, blink = st.blink || 0;
    for (const [ex, r] of [[0.03, 1], [-0.035, 0.85]]) {
      const [cx, cy] = [hx + ex * s, hy + 0.005 * s];
      if (blink > 0.5) { g.strokeStyle = '#2a1a1a'; g.lineWidth = lw; g.beginPath(); g.moveTo(cx - 0.012 * s * r, cy); g.lineTo(cx + 0.012 * s * r, cy); g.stroke(); }
      else { ell(g, cx, cy, 0.014 * s * r, 0.017 * s * r, '#ffffff', ol, lw * 0.6); ell(g, cx + lk, cy + (st.lookDown || 0) * 0.006 * s, 0.008 * s * r, 0.01 * s * r, '#2a1a14'); }
      g.strokeStyle = P.hair; g.lineWidth = Math.max(2.5, 0.008 * s); g.beginPath();
      const raise = st.mouth === 'o' ? 0.01 * s : 0;
      g.moveTo(cx - 0.016 * s * r, cy - 0.027 * s - raise); g.quadraticCurveTo(cx, cy - 0.034 * s - raise, cx + 0.016 * s * r, cy - 0.025 * s - raise); g.stroke();
    }
    g.strokeStyle = shade(P.skin, -0.3); g.lineWidth = lw * 0.9; g.beginPath(); g.moveTo(hx + 0.008 * s, hy + 0.01 * s); g.lineTo(hx + 0.014 * s, hy + 0.04 * s); g.lineTo(hx + 0.002 * s, hy + 0.044 * s); g.stroke();
    const [mx2, my2] = [hx + 0.004 * s, hy + 0.07 * s];
    if (st.mouth === 'o') ell(g, mx2, my2, 0.013 * s, 0.017 * s, '#5a1820', ol, lw * 0.6);
    else if (st.mouth === 'laugh') { g.beginPath(); g.moveTo(mx2 - 0.026 * s, my2 - 0.008 * s); g.quadraticCurveTo(mx2, my2 + 0.034 * s, mx2 + 0.026 * s, my2 - 0.008 * s); g.closePath(); g.fillStyle = '#5a1820'; g.fill(); g.strokeStyle = ol; g.lineWidth = lw * 0.6; g.stroke(); g.fillStyle = '#fff'; g.fillRect(mx2 - 0.018 * s, my2 - 0.006 * s, 0.036 * s, 0.008 * s); }
    else { g.strokeStyle = '#6a2a2a'; g.lineWidth = lw; g.beginPath(); g.moveTo(mx2 - 0.014 * s, my2); g.quadraticCurveTo(mx2, my2 + 0.004 * s, mx2 + 0.014 * s, my2 - 0.002 * s); g.stroke(); }
    // the yellow bucket hat
    g.beginPath(); g.moveTo(hx - 0.088 * s, hy - 0.085 * s); g.quadraticCurveTo(hx - 0.092 * s, hy - 0.19 * s, hx, hy - 0.186 * s); g.quadraticCurveTo(hx + 0.092 * s, hy - 0.19 * s, hx + 0.088 * s, hy - 0.085 * s); g.closePath();
    g.fillStyle = YEL; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(hx - 0.09 * s, hy - 0.09 * s); g.lineTo(hx + 0.09 * s, hy - 0.09 * s);
    g.quadraticCurveTo(hx + 0.13 * s, hy - 0.07 * s, hx + 0.152 * s, hy - 0.035 * s); g.quadraticCurveTo(hx, hy - 0.005 * s, hx - 0.152 * s, hy - 0.035 * s);
    g.quadraticCurveTo(hx - 0.13 * s, hy - 0.07 * s, hx - 0.09 * s, hy - 0.09 * s); g.closePath();
    g.fillStyle = shade(YEL, -0.1); g.fill(); g.stroke();
    g.strokeStyle = shade(YEL, -0.4); g.lineWidth = Math.max(2, 0.01 * s); g.beginPath(); g.moveTo(hx - 0.088 * s, hy - 0.1 * s); g.quadraticCurveTo(hx, hy - 0.11 * s, hx + 0.088 * s, hy - 0.1 * s); g.stroke();
    // arms: the upper arm hangs to an elbow at her side; the forearm swings up around it, pressed down (0) → the guard (1)
    const k = st.arms || 0;
    for (const [sh, side] of [[shL, -1], [shR, 1]]) {
      const kk = clamp(k), chest = side > 0 ? (st.chest || 0) : 0;
      const E = [sh[0] + side * (0.035 - 0.015 * kk) - 0.04 * chest, sh[1] - 0.285 + 0.02 * kk + 0.06 * chest];
      const phi = (-90 + 172 * k) * DEG, L2 = 0.27;
      let W = [E[0] - side * (0.07 * kk) , E[1] + L2 * Math.sin(phi)];
      if (chest) W = [mix(W[0], -0.02, chest), mix(W[1], 1.19, chest)];
      const fore = Math.abs(Math.sin(phi));                    // pointing at you mid-swing: the forearm shortens, the fist grows
      const [sx, sy] = M(sh[0], sh[1]), [ex, ey] = M(E[0], E[1]), [wx, wy] = M(W[0], W[1]);
      limb(g, sx, sy, mix(sx, ex, 0.55), mix(sy, ey, 0.55), 0.105 * s, 0.095 * s, P.shirt, ol, lw);
      limb(g, mix(sx, ex, 0.53), mix(sy, ey, 0.53), ex, ey, 0.08 * s, 0.075 * s, P.skin, ol, lw);
      limb(g, ex, ey, wx, wy, 0.075 * s, 0.068 * s, P.skin, ol, lw);
      const fs = 1 + 0.25 * (1 - fore);
      if (k > 0.35 && !chest) {                         // a fist seen from the front: four knuckles, the thumb across
        const fw = 0.08 * s * fs, fh = 0.075 * s * fs;
        rr2(g, wx - fw / 2, wy - fh * 0.66, fw, fh, 0.025 * s); g.fillStyle = P.skin; g.fill(); g.strokeStyle = ol; g.lineWidth = lw; g.stroke();
        g.strokeStyle = shade(P.skin, -0.3); g.lineWidth = lw * 0.6; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(wx - fw / 2 + i * fw / 4, wy - fh * 0.66); g.lineTo(wx - fw / 2 + i * fw / 4, wy - fh * 0.4); g.stroke(); }
        limb(g, wx - side * 0.03 * s * fs, wy - 0.005 * s, wx + side * 0.012 * s * fs, wy - 0.012 * s, 0.025 * s, 0.022 * s, shade(P.skin, -0.06), ol, lw * 0.6);
      } else if (chest) ell(g, wx, wy, 0.05 * s, 0.04 * s, P.skin, ol, lw);       // an open hand flat on her chest
      else ell(g, wx, wy + 0.02 * s, 0.035 * s, 0.05 * s, P.skin, ol, lw);
    }
  }
  function shotGirl(g, t) {
    const u = t - T.girl;
    const cs = camPOV(); cs.dz = -0.15; cs.cx = -0.35;
    skyAndStage(g, cs, t); groundPOV(g, cs);
    drawCrowd(g, cs, t, crowdPressed, (p) => p.girl || (p.z < 1.0 && p.x < -0.2));
    const arms = pose(u, 0.5, 0.5);
    const look = u < 0.25 ? 0 : 1;
    girlFront(g, 300, 2560, 1000, { arms, mouth: u < 0.95 ? 'o' : 'shut', look: look * 0.6, lookDown: u > 0.25 && u < 0.6 ? 1 : 0, breath: Math.sin(Math.max(0, u - 0.95) * 4) * (u > 0.95 ? 1 : 0), blink: Math.abs(u - 1.15) < 0.05 ? 1 : 0 });
    // your guard at the bottom right: what she copies
    g.save(); g.translate(360, 520); g.scale(0.64, 0.64); guardArms(g, 100, 0, t * 3.2); g.restore();
  }

  // ------------------------------------------------------------------ from above
  // from above: metres from the frame's top-left at 150 px a metre; the crowd's left edge at 1.0 m, the stage beyond the top
  const TK = 150, TOPP = [];
  {
    const r = mulberry32(4242);
    for (let j = 0; j < 26; j++) for (let i = 0; i < 13; i++) {
      const x = 1.32 + i * 0.5 + (j % 2) * 0.25 + (r() - 0.5) * 0.16, y = 1.45 + j * 0.47 + (r() - 0.5) * 0.14;
      TOPP.push({ x, y, skin: SKIN[Math.floor(r() * SKIN.length)], hair: HAIR[Math.floor(r() * HAIR.length)], shirt: SHIRT[Math.floor(r() * SHIRT.length)],
        hat: r() < 0.08 ? 'cap' : null, hatCol: ['#1d3557', '#f1f5f9', '#e63946'][Math.floor(r() * 3)], build: 0.92 + r() * 0.2, ph: r() * TAU, rot: (r() - 0.5) * 0.5 });
    }
  }
  function drawTop(g, x, y, k, p, o = {}) {
    const ol = 'rgba(14,18,34,0.6)';
    g.save(); g.translate(x, y); g.rotate(p.rot || 0);
    ell(g, -0.235 * k * p.build, 0.03 * k, 0.06 * k, 0.075 * k, p.skin, ol, 1.5);
    ell(g, 0.235 * k * p.build, 0.03 * k, 0.06 * k, 0.075 * k, p.skin, ol, 1.5);
    ell(g, 0, 0.03 * k, 0.225 * k * p.build, 0.125 * k, p.shirt, ol, 2);
    if (o.bucket) { ell(g, 0, -0.01 * k, 0.17 * k, 0.165 * k, shade(YEL, -0.12), ol, 2); ell(g, 0, -0.01 * k, 0.11 * k, 0.105 * k, YEL, ol, 2); g.restore(); return; }
    ell(g, 0, -0.01 * k, 0.1 * k, 0.11 * k, p.hair, ol, 1.8);
    if (p.hat === 'cap') { ell(g, 0, -0.015 * k, 0.095 * k, 0.1 * k, p.hatCol); g.fillStyle = shade(p.hatCol, -0.3); g.fillRect(-0.065 * k, -0.16 * k, 0.13 * k, 0.055 * k); }
    g.restore();
  }
  // a wave starts at the back every 1.45 s and runs towards the stage at 6 m a second
  const WAVE_P = 1.25, WAVE_V = 6, WAVE_Y0 = 14;
  const waveAt = (y, tt) => { let d = 0; for (let n = -2; n < 8; n++) d += bump(tt - n * WAVE_P - (WAVE_Y0 - y) / WAVE_V, 0.26); return d; };
  function shotTop(g, t) {
    const u = t - T.top, k = TK;
    g.fillStyle = '#63ad55'; g.fillRect(0, 0, 1080, 1920);
    // trampled grass under the crowd
    g.fillStyle = '#5a9a4c'; g.fillRect(1.0 * k, 160, 1080, 1920);
    g.fillStyle = '#3c4048'; g.fillRect(0, 0, 1080, 150); g.fillStyle = '#8a96a3'; g.fillRect(0, 150, 1080, 14);
    for (let i = 0; i < 9; i++) ell(g, 80 + i * 120, 104, 16, 16, i % 2 ? '#fff3b0' : '#ffb3e6');
    // the waves as bands of shadow running up the crowd
    for (let n = -2; n < 8; n++) {
      const yw = (WAVE_Y0 - (u - n * WAVE_P) * WAVE_V) * k;
      if (yw < 0 || yw > 2100) continue;
      const gr = g.createLinearGradient(0, yw - 90, 0, yw + 90); gr.addColorStop(0, 'rgba(10,30,60,0)'); gr.addColorStop(0.5, 'rgba(10,30,60,0.2)'); gr.addColorStop(1, 'rgba(10,30,60,0)');
      g.fillStyle = gr; g.fillRect(1.0 * k, yw - 90, 1080, 180);
    }
    // you and her: one diagonal step in each lull (the step lands as the band has passed you)
    let yx = 4.27, yy = 7.2;
    for (let i = 0; i < 4; i++) {
      const tw0 = i * WAVE_P + (WAVE_Y0 - yy) / WAVE_V + 0.42;             // just after the band passes
      const p = eio((u - tw0) / 0.5);
      yx -= 0.84 * p; yy -= 0.3 * p;
    }
    const carried = 0.32 * waveAt(yy, u);
    const ux = yx, uy = yy - carried;
    // the phone's light where you stood
    const pg = g.createRadialGradient(4.27 * k, 7.38 * k, 2, 4.27 * k, 7.38 * k, 70); pg.addColorStop(0, 'rgba(200,240,255,0.95)'); pg.addColorStop(1, 'rgba(200,240,255,0)');
    // everyone else, carried a step by each wave; a little room opens round the two of you as you pass
    const others = [];
    for (const p of TOPP) {
      const dy = -0.32 * waveAt(p.y, u) + 0.02 * Math.sin(u * 2 + p.ph);
      let px = p.x, py = p.y + dy;
      for (const [cx, cy] of [[ux, uy], [ux - 0.52, uy + 0.04]]) { const dd = Math.hypot(px - cx, py - cy); if (dd < 0.5) { const a = Math.atan2(py - cy, px - cx); px += Math.cos(a) * (0.5 - dd); py += Math.sin(a) * (0.5 - dd); } }
      others.push([px, py, p]);
    }
    others.sort((a, b) => a[1] - b[1]);
    for (const [px, py, p] of others) if (Math.hypot(px - 4.27, py - 7.38) > 0.2) drawTop(g, px * k, py * k, k, p);
    g.fillStyle = pg; g.fillRect(4.27 * k - 70, 7.38 * k - 70, 140, 140);
    g.save(); g.translate(4.27 * k, 7.38 * k); g.rotate(0.4); phoneScreen(g, 18, 34, 0.4); g.restore();
    // the path, from where you stood to the edge
    const showPath = clamp((t - WT('n08', 'diagonally')) / 0.3);
    if (showPath > 0) {
      g.save(); g.globalAlpha = showPath * 0.95; g.setLineDash([24, 18]); g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.lineCap = 'round';
      g.beginPath(); g.moveTo(4.27 * k, 7.2 * k); g.lineTo(1.25 * k, 6.1 * k); g.stroke(); g.setLineDash([]);
      arrow(g, 1.7 * k, 6.27 * k, 0.75 * k, 5.92 * k, 18, '#ffffff', 2.1); g.restore();
    }
    drawTop(g, (ux - 0.52) * k, (uy + 0.04) * k, k, { ...GIRL, build: 0.94, rot: -0.2 }, { bucket: true });
    drawTop(g, ux * k, uy * k, k, { ...YOU, rot: -0.25 });
    g.save(); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.arc(ux * k, uy * k, 0.36 * k, 0, TAU); g.stroke(); g.restore();
    youTag(g, ux * k + 0.08 * k, (uy - 0.42) * k, 44);
    // the words
    const a1 = clamp((t - (A('n08') - 0.05)) / 0.12), p2 = popIn(t, WT('n08', 'step') - 0.05);
    g.save(); g.globalAlpha = a1; g.fillStyle = 'rgba(11,29,58,0.92)'; rr2(g, 64, 1318, 880, 204, 26); g.fill(); g.restore();
    g.save(); g.globalAlpha = a1; txt(g, 'WHEN IT EASES:', 100, 1400, 66, YEL, { stroke: false }); g.restore();
    if (p2.a > 0) { g.save(); g.globalAlpha = p2.a; txt(g, 'STEP DIAGONALLY TO THE EDGE', 100, 1488, 70, '#ffffff', { stroke: false }); g.restore(); }
  }
  function shotLook(g, t) {
    // the push eases; you look down at your phone's light among the feet; LEAVE IT.; you turn away from it
    const u = t - T.look, dur = T.top - T.look, cs = camPOV();
    const down = eio(clamp(u / 0.35)), away = eio(clamp((u - (dur - 0.42)) / 0.36));
    cs.yh = 780 - 1330 * down + 900 * away;
    cs.cx = -0.9 * away;
    skyAndStage(g, cs, t); groundPOV(g, cs);
    phoneGround(g, cs, 9, 1);
    drawCrowd(g, cs, t, (p, tt) => ({ lean: 0.02, dx: 0, sway: 0.02 * Math.sin(tt + p.ph) }), (p) => p.girl);
    g.save(); g.translate(0, 640 * down); guardArms(g, 100, 0, t * 3.2); g.restore();      // your guard relaxes, out of view
    const p = popIn(t, T.look + 0.38);
    if (p.a > 0) { g.save(); g.globalAlpha = p.a * clamp(1 - away * 2.5); g.translate(540, 1330); g.scale(p.s, p.s); txt(g, 'LEAVE IT.', 0, 0, 120, YEL, { align: 'center', lw: 20 }); g.restore(); }
  }
  function shotGrass(g, t) {
    const u = t - T.grass, cs = camPOV();
    cs.yh = 860 - 40 * Math.sin(Math.min(1, u / 1.2) * Math.PI) * 0.7;   // the breath lifts the view
    const sk = g.createLinearGradient(0, 0, 0, cs.yh);
    sk.addColorStop(0, '#2f8fe0'); sk.addColorStop(1, '#d7f0fb'); g.fillStyle = sk; g.fillRect(0, 0, 1080, cs.yh);
    const sg = g.createRadialGradient(240, 360, 10, 240, 360, 340); sg.addColorStop(0, 'rgba(255,250,220,0.95)'); sg.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = sg; g.fillRect(0, 0, 700, 800);
    ell(g, 240, 360, 52, 52, '#fff8d6');
    const gr = g.createLinearGradient(0, cs.yh, 0, 1920); gr.addColorStop(0, '#a6d98e'); gr.addColorStop(1, '#4f9a44'); g.fillStyle = gr; g.fillRect(0, cs.yh, 1080, 1920);
    // the crowd's edge, off to the right and behind
    for (const p of CROWD) { if (p.z > 20 || p.z < 2.6 || p.x < -0.25) continue; drawBack(g, { ...cs, cx: 0.05 }, p, 0.04, 0, 0.02 * Math.sin(t + p.ph)); }
    // her: out, getting her breath back, laughing
    const laugh = u > 0.6;
    girlFront(g, 330, 2470, 980, { arms: Math.max(0, 1 - eio(u / 0.6)), chest: pose(u, 0.75, 0.5), mouth: laugh ? 'laugh' : 'o', look: 0.7, breath: Math.sin(u * 4.5), blink: laugh && Math.abs(u - 1.6) < 0.05 ? 1 : 0 });
    const low = eio(clamp((u - 0.15) / 0.8));
    nearArm(g, 908, 1872 + 300 * low, 756, 1485 + 520 * low + 5 * Math.sin(t * 3.2), 1, 'fist', 262);
  }

  // ------------------------------------------------------------------ one scene, the shots in order
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; K.clear(g); g0 = g;
      g.save();
      if (t < T.strip) shotPOV(g, t);
      else if (t < T.xray) shotStrips(g, t);
      else if (t < T.push) shotXray(g, t, false);
      else if (t < T.phone) shotPush(g, t);
      else if (t < T.guard) shotPhone(g, t);
      else if (t < T.pocket) shotGuard(g, t);
      else if (t < T.girl) shotXray(g, t, true);
      else if (t < T.look) shotGirl(g, t);
      else if (t < T.top) shotLook(g, t);
      else if (t < T.grass) shotTop(g, t);
      else shotGrass(g, t);
      g.restore();
    },
  });

  U.endcard();
  C.start();
})();
