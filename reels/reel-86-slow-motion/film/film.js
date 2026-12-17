// Reel 86 Slow Motion: the film. One canvas scene, a pure function of t. Every shot time comes from film/timing.js
// (written by place_vo.py from the placed words). Every frame is sealed in g.save()/g.restore().
// Safe zones: top >= 269, right <= 950, bottom <= 1536. Overlays (text, rings, tags) are skipped when ?nooverlay is set,
// so tools/safe_scan.mjs can find every overlay pixel.
(() => {
  const { scene, canvas } = C;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn', '600 semi-condensed 64px Bahn', '700 30px Mono'];   // loaded before frame 0
  const { clamp, lerp, mix, kf, hold, ease, rot, add, capsule, ell, poly, rrect, hex, person, head, hand, joints } = window.W86;
  const { clip, anchors, stampAt, F, poseY, poseB } = window.CLIP;
  const T = window.T86, S = T.shots, L = T.lines;
  const NO_OVERLAYS = new URLSearchParams(location.search).has('nooverlay') || window.NO_OVERLAYS;
  const FPS = 30;
  const fq = (t) => Math.round(t * FPS) / FPS;                 // a time on the frame grid
  const fr = (n) => n / FPS;

  // ---------------------------------------------------------------- the safe-zone hook (tools/safe_scan.mjs)
  window.SAFE_HITS = window.SAFE_HITS || [];
  let SAFE_G = null;                       // the context whose transform the boxes are in (set by each drawing helper)
  function safe(label, x0, y0, x1, y1) {
    if (!window.SAFE_ON) return;
    if (SAFE_G) {
      const m = SAFE_G.getTransform();
      const pts = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
      x0 = Math.min(...pts.map((p) => p[0])); x1 = Math.max(...pts.map((p) => p[0])); y0 = Math.min(...pts.map((p) => p[1])); y1 = Math.max(...pts.map((p) => p[1]));
    }
    const top = y0 < 269, bot = y1 > 1536, right = x1 > 950;
    if (top || bot || right) window.SAFE_HITS.push({ s: label, top: top ? Math.round(y0) : '-', bot: bot ? Math.round(y1) : '-', right: right ? Math.round(x1) : '-' });
  }
  function textBox(g, s, x, y, extra = 0) {
    const m = g.measureText(s), w = m.width;
    const x0 = g.textAlign === 'center' ? x - w / 2 : g.textAlign === 'right' ? x - w : x;
    return [x0 - extra, y - (m.actualBoundingBoxAscent || 0) - extra, x0 + w + extra, y + (m.actualBoundingBoxDescent || 0) + extra];
  }
  // ---------------------------------------------------------------- type
  const FONT = (size, w = 700, stretch = 'condensed') => `${w} ${stretch} ${size}px Bahn`;
  function text(g, s, x, y, o = {}) {
    if (NO_OVERLAYS && !o.world) return;
    SAFE_G = g; g.save();
    g.font = o.font || FONT(o.size || 80);
    g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
    if (o.alpha != null) g.globalAlpha *= o.alpha;
    if (o.stroke !== false) {
      g.lineJoin = 'round'; g.miterLimit = 2;
      g.strokeStyle = o.strokeCol || '#0f1b2d'; g.lineWidth = o.sw || Math.max(6, (o.size || 80) * 0.14); g.strokeText(s, x, y);
    }
    g.fillStyle = o.col || '#ffffff'; g.fillText(s, x, y);
    safe(`text "${s}"`, ...textBox(g, s, x, y, o.stroke !== false ? (o.sw || Math.max(6, (o.size || 80) * 0.14)) / 2 : 0));
    g.restore();
  }
  function pill(g, s, cx, cy, o = {}) {        // a label on a solid pill
    if (NO_OVERLAYS) return;
    SAFE_G = g; g.save();
    if (o.alpha != null) g.globalAlpha *= o.alpha;
    g.font = o.font || FONT(o.size || 44, 700, 'semi-condensed');
    const w = g.measureText(s).width + (o.padX || 30) * 2, h = (o.size || 44) * 1.35;
    rrect(g, cx - w / 2, cy - h / 2, w, h, h / 2); g.fillStyle = o.bg || '#e2553f'; g.fill();
    if (o.border) { g.lineWidth = 4; g.strokeStyle = o.border; g.stroke(); }
    g.fillStyle = o.col || '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(s, cx, cy + (o.size || 44) * 0.04);
    safe(`pill "${s}"`, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
    g.restore();
    return { w, h };
  }
  function mono(g, s, x, y, size, col, align = 'left', alpha = 1) {
    if (NO_OVERLAYS) return;
    SAFE_G = g; g.save(); g.globalAlpha *= alpha; g.font = `700 ${size}px Mono`; g.textAlign = align; g.textBaseline = 'alphabetic';
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(10,16,26,0.75)'; g.lineWidth = Math.max(3, size * 0.16); g.strokeText(s, x, y);
    g.fillStyle = col; g.fillText(s, x, y); safe(`mono "${s}"`, ...textBox(g, s, x, y, Math.max(3, size * 0.16) / 2)); g.restore();
  }

  // ---------------------------------------------------------------- the CCTV picture in a view
  // view: { x, y, w, h } on screen; src: { cx, cy, s } = world point at the view's centre and its scale
  function clipView(g, tc, v, src) {
    g.save();
    g.beginPath(); g.rect(v.x, v.y, v.w, v.h); g.clip();
    g.translate(v.x + v.w / 2, v.y + v.h / 2); g.scale(src.s, src.s); g.translate(-src.cx, -src.cy);
    clip(g, tc);
    g.restore();
  }
  const toView = (p, v, src) => ({ x: v.x + v.w / 2 + (p.x - src.cx) * src.s, y: v.y + v.h / 2 + (p.y - src.cy) * src.s });
  function stampText(tc) {
    const s = stampAt(tc), whole = Math.floor(s), cs = Math.floor((s - whole) * 100 + 1e-6);
    return `14:32:${String(whole).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  }
  // the camera's own frame: corner brackets, REC, the clock (all inside the safe area)
  function osd(g, tc, box, o = {}) {
    if (NO_OVERLAYS) return;
    const { x, y, w, h } = box, L = Math.min(70, w * 0.12);
    SAFE_G = g; g.save(); g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = o.lw || 5; g.lineCap = 'square';
    const c = (px, py, dx, dy) => { g.beginPath(); g.moveTo(px + dx * L, py); g.lineTo(px, py); g.lineTo(px, py + dy * L); g.stroke(); };
    c(x, y, 1, 1); c(x + w, y, -1, 1); c(x, y + h, 1, -1); c(x + w, y + h, -1, -1);
    safe('osd brackets', x - 3, y - 3, x + w + 3, y + h + 3);
    const sz = o.size || 34, blink = Math.floor((o.t ?? 0) * 2) % 2 === 0;
    if (o.rec !== false) {
      mono(g, o.label || 'REC  CAM 4', x + w - 26, y + h - 26 - sz * 1.4, sz, '#ffffff', 'right');
      g.save(); g.font = `700 ${sz}px Mono`; const lw = g.measureText(o.label || 'REC  CAM 4').width; g.restore();
      if (blink) ell(g, x + w - 26 - lw - sz * 0.55, y + h - 26 - sz * 1.4 - sz * 0.32, sz * 0.3, sz * 0.3, '#ff3b30');
    }
    mono(g, stampText(tc), x + w - 26, y + h - 26, sz, '#ffffff', 'right');
    g.restore();
  }

  // ---------------------------------------------------------------- a stopwatch dial (its hand runs clockwise)
  function stopwatch(g, cx, cy, r, frac, o = {}) {
    if (NO_OVERLAYS) return;
    SAFE_G = g; g.save();
    if (o.alpha != null) g.globalAlpha *= o.alpha;
    // crown and side button
    g.fillStyle = o.rim || '#26324a';
    rrect(g, cx - r * 0.16, cy - r * 1.3, r * 0.32, r * 0.24, r * 0.06); g.fill();
    rrect(g, cx - r * 0.07, cy - r * 1.12, r * 0.14, r * 0.16, 0); g.fill();
    g.save(); g.translate(cx, cy); g.rotate(0.75); rrect(g, -r * 0.07, -r * 1.16, r * 0.14, r * 0.2, r * 0.04); g.fill(); g.restore();
    ell(g, cx, cy, r * 1.06, r * 1.06, o.rim || '#26324a');
    ell(g, cx, cy, r * 0.94, r * 0.94, o.face || '#fbf8f1');
    // the elapsed part, filled clockwise from 12
    if (frac > 0) {
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r * 0.86, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, frac)); g.closePath();
      g.fillStyle = o.fill || 'rgba(226,85,63,0.85)'; g.fill();
    }
    // ticks
    g.strokeStyle = '#26324a'; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.lineWidth = i % 3 ? r * 0.03 : r * 0.06; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); g.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); g.stroke(); }
    // the hand
    const a = -Math.PI / 2 + Math.PI * 2 * Math.min(1, frac);
    g.lineWidth = r * 0.07; g.strokeStyle = '#1b1e24';
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82); g.stroke();
    ell(g, cx, cy, r * 0.09, r * 0.09, '#1b1e24');
    safe('stopwatch', cx - r * 1.06, cy - r * 1.3, cx + r * 1.06, cy + r * 1.06);
    g.restore();
  }

  // a marker ring drawn by the prosecutor on her frozen frame, and her line to the train's light
  function markRing(g, p, r, k = 1, col = '#ff3b30') {
    if (NO_OVERLAYS || k <= 0) return;
    SAFE_G = g; g.save(); g.strokeStyle = col; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.ellipse(p.x, p.y, r, r * 0.82, -0.2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); g.stroke();
    safe('ring', p.x - r - 5, p.y - r - 5, p.x + r + 5, p.y + r + 5);
    g.restore();
  }
  function markLine(g, p, q, k = 1, col = '#ff3b30') {
    if (NO_OVERLAYS || k <= 0) return;
    g.save(); g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round'; g.setLineDash([22, 16]);
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(lerp(p.x, q.x, k), lerp(p.y, q.y, k)); g.stroke(); g.restore();
    if (k >= 1) { g.save(); g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.arc(q.x, q.y, 22, 0, Math.PI * 2); g.stroke(); g.restore(); }
  }

  function tagNum(g, s, x, y, bg, col = '#ffffff') { pill(g, s, Math.min(x, 950 - 150), y, { size: 46, bg, col }); }

  // ---------------------------------------------------------------- the courtroom (seen from the jury box)
  const TV = { x: 120, y: 330, w: 840, h: 473 };                 // the screen's glass (16:9)
  const TVSRC = { cx: 540, cy: 902, s: TV.w / 1080 };             // the TV shows the world from x 0–1080, y 602–1202
  const PRO = { skin: '#e0b08a', top: '#263a63', pants: '#263a63', shoes: '#1d1f24', hair: 'bob', hairCol: '#2a1f1a', sleeve: 'long', collar: false };
  // her mouth: 3–4 shapes stepped through each placed word of her lines
  function mouthAt(t, ids) {
    for (const id of ids) {
      const ln = L[id]; if (!ln || t < ln.start - 0.02 || t > ln.end + 0.02) continue;
      for (const w of ln.words) {
        if (t >= w.t0 && t <= w.t1) {
          const syl = Math.max(1, Math.round(w.w.replace(/[^a-z]/gi, '').length / 3));
          const k = Math.floor(((t - w.t0) / Math.max(0.05, w.t1 - w.t0)) * syl * 2);
          return ['open', 'wide', 'o', 'open'][(k + w.w.length) % 4] === 'wide' && k % 2 ? 'closed' : ['open', 'wide', 'o', 'open'][(k + w.w.length) % 4];
        }
      }
      return 'closed';
    }
    return 'closed';
  }
  function courtroom(g, t, tvTc, o = {}) {
    // wall: warm wood panels
    g.fillStyle = '#c99862'; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#b8864f'; for (let x = -40; x < 1120; x += 180) g.fillRect(x, 0, 8, 1920);
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, 0, 1080, 260);
    g.fillStyle = '#a5743f'; g.fillRect(0, 1040, 1080, 22);
    // the TV, on the wall
    g.fillStyle = '#16191f'; rrect(g, TV.x - 16, TV.y - 16, TV.w + 32, TV.h + 32, 14); g.fill();
    g.save(); g.beginPath(); g.rect(TV.x, TV.y, TV.w, TV.h); g.clip();
    clipView(g, tvTc, TV, TVSRC);
    g.restore();
    if (o.onTV) o.onTV(g);
    // the defence table and the young man, head down, on the right
    const yb = 1180;
    const Yb = { x: 800, y: yb + 270, h: 470, dir: -1, skin: '#cf9a70', top: '#17a39d', pants: '#2f3e5c', shoes: '#f4f4f4', hair: 'short', hairCol: '#1d1714', hoodie: true, sleeve: 'long',
      lean: -0.06, hipY: 0, head: { tilt: o.yTilt ?? 0.32, gaze: o.yGaze || { x: -0.3, y: 0.9 }, mouth: 'closed', brows: 'worry', blink: o.yBlink },
      arms: { f: { x: 690, y: yb - 6 }, b: { x: 770, y: yb - 2 } }, hands: { f: 'open', b: 'open' }, noShadow: true };
    person(g, Yb);
    g.fillStyle = '#7a4f2a'; rrect(g, 560, yb, 520, 34, 6); g.fill();
    g.fillStyle = '#69421f'; g.fillRect(580, yb + 34, 480, 300);
    g.fillStyle = '#f7f4ec'; g.save(); g.translate(640, yb + 6); g.rotate(-0.05); g.fillRect(0, 0, 90, 14); g.restore();
    // the prosecutor, on the left, remote held up to the TV
    const px = 250, py = 1420, ph = 560;
    const raise = o.remoteUp ?? 1;
    const P = { x: px, y: py, h: ph, dir: 1, ...PRO, lean: 0.02,
      arms: { f: { x: px + 150 + 40 * raise, y: py - 0.62 * ph - 120 * raise }, b: { x: px - 30, y: py - 0.5 * ph } },
      hands: { f: 'fist', b: 'open' }, head: { gaze: o.proGaze || { x: 0.7, y: -0.4 }, mouth: mouthAt(t, ['p01', 'p02', 'p03']), brows: 'neutral', tilt: -0.05 } };
    const J = person(g, P);
    // the remote in her fist
    g.save(); g.translate(J.wrF.x, J.wrF.y); g.rotate(-0.9); rrect(g, 4, -10, 64, 20, 8); g.fillStyle = '#1d1f24'; g.fill(); ell(g, 58, 0, 4, 4, '#ff3b30'); g.restore();
    if (o.tag) pill(g, 'THE PROSECUTOR', J.hd.x + 20, J.hd.y - 112, { size: 36, bg: '#263a63' });
    // the jury box rail in front of us, and two jurors' heads from behind
    g.fillStyle = '#8a5a2b'; g.fillRect(0, 1500, 1080, 420); g.fillStyle = '#a06a35'; g.fillRect(0, 1484, 1080, 30);
    g.fillStyle = '#764b22'; for (let x = 30; x < 1080; x += 120) g.fillRect(x, 1514, 14, 406);
    const back = (x, y, r, hairCol, top) => {
      g.beginPath(); g.ellipse(x, y + 2.4 * r, 2.3 * r, 1.6 * r, 0, Math.PI, Math.PI * 2); g.fillStyle = top; g.fill();
      capsule(g, { x, y: y + 0.6 * r }, { x, y: y + 1.5 * r }, 0.7 * r, 0.8 * r, '#b98a66');
      ell(g, x - 0.98 * r, y + 0.05 * r, 0.16 * r, 0.26 * r, '#b98a66'); ell(g, x + 0.98 * r, y + 0.05 * r, 0.16 * r, 0.26 * r, '#b98a66');
      ell(g, x, y - 0.05 * r, r, 1.08 * r, hairCol);
    };

    return { pro: J };
  }

  // ---------------------------------------------------------------- jurors, lit by the screen
  function jurors(g, t, flick) {
    g.fillStyle = '#3a2c2a'; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#4a3632'; for (let x = 0; x < 1080; x += 160) g.fillRect(x, 0, 6, 1920);
    const glow = 0.8 + 0.2 * flick;
    // three jurors in a row along the box, nearest at the bottom right, all looking left at the screen we can't see
    const J3 = [
      { cx: 300, cy: 700, r: 105, skin: '#e3b894', hair: 'grey', hairCol: '#c2bdb6', top: '#7d5a8c', brows: 'neutral' },
      { cx: 570, cy: 960, r: 130, skin: '#a86f48', hair: 'short', hairCol: '#18120f', top: '#3d6f5c', brows: 'worry' },
      { cx: 770, cy: 1290, r: 165, skin: '#d9a57b', hair: 'bob', hairCol: '#5a3a24', top: '#a64b3c', brows: 'neutral' },
    ];
    J3.forEach((j, i) => {
      // shoulders and chest, then the head (a three-quarter view toward the screen, on the left)
      const sh = { x: j.cx + 0.2 * j.r, y: j.cy + 1.35 * j.r };
      rrect(g, sh.x - 2.1 * j.r, sh.y, 4.2 * j.r, 1700 - sh.y, 0.9 * j.r); g.fillStyle = j.top; g.fill();       // shoulders down to the rail
      capsule(g, { x: j.cx + 0.1 * j.r, y: j.cy + 0.7 * j.r }, { x: j.cx + 0.15 * j.r, y: j.cy + 1.4 * j.r }, 0.62 * j.r, 0.7 * j.r, hex(j.skin, -0.08));
      const blink = ((t + i * 0.9) % 3.7) < 0.12;
      head(g, { x: j.cx, y: j.cy }, j.r, { dir: -1, skin: j.skin, hair: j.hair, hairCol: j.hairCol, gaze: { x: -1, y: -0.1 }, mouth: 'closed', brows: j.brows, blink });
    });
    // the screen's cold light from the left, flickering with the slowed clip
    g.save(); g.globalCompositeOperation = 'soft-light';
    const gr = g.createLinearGradient(0, 0, 1080, 0); gr.addColorStop(0, `rgba(150,200,255,${0.85 * glow})`); gr.addColorStop(1, 'rgba(150,200,255,0.15)');
    g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); g.restore();
    g.fillStyle = '#7a4f2a'; g.fillRect(0, 1560, 1080, 360); g.fillStyle = '#8a5a2b'; g.fillRect(0, 1540, 1080, 30);
  }

  // ---------------------------------------------------------------- his face at the defence table
  function faceClose(g, t, k0) {
    g.fillStyle = '#c99862'; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#b8864f'; for (let x = -40; x < 1120; x += 180) g.fillRect(x, 0, 8, 1920);
    // soft, out of focus wall; the young man big in frame
    const up = ease.io(clamp((t - k0 - 0.35) / 0.55));
    const tilt = lerp(0.34, -0.02, up);
    const P = { x: 700, y: 2860, h: 2400, dir: -1, skin: '#cf9a70', top: '#17a39d', pants: '#2f3e5c', shoes: '#f4f4f4', hair: 'short', hairCol: '#1d1714', hoodie: true, sleeve: 'long',
      lean: 0, head: { tilt, gaze: up > 0.6 ? { x: 0.25, y: 0.05 } : { x: -0.2, y: 0.9 }, mouth: 'closed', brows: 'worry', blink: Math.abs(t - k0 - 1.6) < 0.06 },
      arms: { f: { x: 520, y: 1700 }, b: { x: 740, y: 1710 } }, hands: { f: 'open', b: 'open' }, noShadow: true };
    person(g, P);
    g.fillStyle = '#7a4f2a'; g.fillRect(0, 1720, 1080, 60); g.fillStyle = '#69421f'; g.fillRect(0, 1780, 1080, 200);
  }

  // ---------------------------------------------------------------- his eyes, at real speed (24 frames)
  function pov(g, tc) {
    const look = kf(tc, [[-1, 0], [F(6), 0], [F(8), 1, 'o'], [F(12), 1], [F(16), 0.2, 'io'], [9, 0.2]]);
    g.save(); g.translate(40 * look, 90 * look);           // the glance turns the view toward the train, up the track
    const gr = g.createLinearGradient(0, -200, 0, 1000); gr.addColorStop(0, '#3ea8ee'); gr.addColorStop(1, '#bfe6fb'); g.fillStyle = gr; g.fillRect(-100, -200, 1300, 1260);
    g.fillStyle = '#7cc46b'; g.fillRect(-100, 960, 700, 100);
    g.fillStyle = '#8b7865'; g.beginPath(); g.moveTo(330, 1000); g.lineTo(-100, 1010); g.lineTo(-100, 1520); g.closePath(); g.fill();
    g.fillStyle = '#e7dcc7'; g.beginPath(); g.moveTo(330, 1000); g.lineTo(1300, 980); g.lineTo(1300, 2300); g.lineTo(-100, 2300); g.lineTo(-100, 1500); g.closePath(); g.fill();
    g.fillStyle = '#f6f1e6'; g.beginPath(); g.moveTo(330, 1000); g.lineTo(-100, 1500); g.lineTo(-100, 1570); g.lineTo(352, 1004); g.closePath(); g.fill();
    // the train, coming, its lights low on the left
    const tr = { x: 170, y: 930 };
    g.fillStyle = '#ffcf2e'; rrect(g, tr.x - 80, tr.y - 120, 160, 150, 12); g.fill();
    g.fillStyle = '#2b3b55'; rrect(g, tr.x - 62, tr.y - 104, 124, 52, 8); g.fill();
    g.fillStyle = '#e2553f'; g.fillRect(tr.x - 80, tr.y - 36, 160, 14);
    for (const sx of [-44, 44]) { const lg = g.createRadialGradient(tr.x + sx, tr.y + 4, 0, tr.x + sx, tr.y + 4, 46); lg.addColorStop(0, 'rgba(255,250,210,0.95)'); lg.addColorStop(1, 'rgba(255,250,210,0)'); g.fillStyle = lg; g.beginPath(); g.arc(tr.x + sx, tr.y + 4, 46, 0, Math.PI * 2); g.fill(); ell(g, tr.x + sx, tr.y + 4, 9, 9, '#fffbe6'); }
    g.restore();
    // him: big, then shoved back and gone (back and down, to the left)
    const back = ease.i(clamp((tc - F(10)) / F(14)));
    const sc = lerp(1, 0.3, back), dx = lerp(0, -560, back), dy = lerp(0, 760, Math.pow(back, 1.5)), rr = lerp(0, -0.95, back);
    if (back < 1) {
      g.save(); g.translate(560 + dx, 1500 + dy); g.rotate(rr); g.scale(sc, sc); g.translate(-560, -1500);
      const B = { x: 560, y: 2900, h: 2300, dir: 1, skin: '#b98257', top: '#f8f6f1', pants: '#646c78', shoes: '#4f3524', hair: 'bald', hairCol: '#2a201a', beard: '#2a201a', collar: true, stain: true, sleeve: 'short', build: 1.2,
        head: { gaze: { x: 0.15, y: 0 }, mouth: tc < F(10) ? (Math.floor((tc + 1) * 9) % 2 ? 'shout' : 'open') : 'o', brows: tc < F(10) ? 'angry' : 'shock', dir: -1 }, noShadow: true, lean: 0.04,
        arms: { f: { x: 860, y: 2050 }, b: { x: 260, y: 2050 } } };
      person(g, B);
      g.restore();
    }
    // his own hands and sleeves, up from the bottom from f3, palms on the man's chest at f10, pushing to f13
    const rise = ease.o(clamp((tc - F(3)) / F(7)));
    const push = ease.o(clamp((tc - F(10)) / F(3)));
    const settle = ease.io(clamp((tc - F(17)) / F(7)));
    for (const sgn of [-1, 1]) {
      const base = { x: 540 + sgn * 470, y: 2100 };
      const tip = { x: 560 + sgn * lerp(300, 150, rise), y: lerp(2060, 1450, rise) - 110 * push + 260 * settle };
      capsule(g, base, tip, 230, 160, '#17a39d');
      const a = Math.atan2(tip.y - base.y, tip.x - base.x);
      capsule(g, add(tip, rot({ x: -34, y: 0 }, a)), add(tip, rot({ x: 4, y: 0 }, a)), 170, 164, hex('#17a39d', -0.24));
      povHand(g, tip, a, 200, sgn, rise);
    }
  }
  // the back of his own hand, as he sees it: palm toward the man, fingers spreading up as the hand comes up to push
  function povHand(g, w, a, s, sgn, open) {
    const skin = '#cf9a70', line = hex(skin, -0.3);
    g.save(); g.translate(w.x, w.y);
    const up = lerp(a, -Math.PI / 2 + sgn * 0.12, ease.io(clamp(open)));     // the hand turns from the arm's line to upright
    g.rotate(up + Math.PI / 2);
    g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = Math.max(2, 0.03 * s); g.strokeStyle = line; g.fillStyle = skin;
    // back of the hand
    g.beginPath(); g.moveTo(-0.36 * s, 0.1 * s); g.lineTo(-0.38 * s, -0.42 * s); g.quadraticCurveTo(0, -0.52 * s, 0.38 * s, -0.42 * s); g.lineTo(0.36 * s, 0.1 * s); g.quadraticCurveTo(0, 0.24 * s, -0.36 * s, 0.1 * s); g.closePath(); g.fill(); g.stroke();
    // four fingers
    const spread = 0.05 * open;
    [[-0.27, 0.56], [-0.09, 0.64], [0.09, 0.62], [0.26, 0.52]].forEach(([fx, len], i) => {
      const ang = (i - 1.5) * spread;
      const b0 = { x: fx * s, y: -0.4 * s }, b1 = { x: fx * s + Math.sin(ang) * len * s, y: -0.4 * s - Math.cos(ang) * len * s };
      capsule(g, b0, b1, 0.17 * s, 0.15 * s, skin, line, Math.max(2, 0.03 * s));
      g.beginPath(); g.moveTo(b1.x - 0.05 * s, b1.y + 0.1 * s); g.quadraticCurveTo(b1.x, b1.y + 0.06 * s, b1.x + 0.05 * s, b1.y + 0.1 * s); g.stroke();   // a nail
    });
    // the thumb, on the inner side (toward the middle of the picture)
    const tx = -sgn * 0.36 * s;
    capsule(g, { x: tx, y: -0.1 * s }, { x: tx - sgn * 0.2 * s, y: -0.42 * s }, 0.18 * s, 0.15 * s, skin, line, Math.max(2, 0.03 * s));
    g.restore();
  }

  // ---------------------------------------------------------------- the shots
  const ZOOM = { cx: 520, cy: 850, s: 1.8 };          // the frozen frame, close on both men (the train's light at its left edge)
  const CLUE = { cx: 620, cy: 860, s: 2.7 };          // closer on him: eyes and hands
  const SPLIT_SRC = { cx: 520, cy: 1000, s: 1.05 };   // each half of the split screen
  const FRAME8 = 8 / 30;

  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S_) { S_.g = canvas(root); },
    run(t, b, S_) {
      const g = S_.g;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
      t = fq(t);
      if (t < S.court) shotPlatform(g, t);
      else if (t < S.pick) shotCourt(g, t);
      else if (t < S.twist) shotPick(g, t);
      else if (t < S.rings) shotSplit(g, t);
      else if (t < S.clue) shotRings(g, t);
      else if (t < S.what) shotClue(g, t);
      else if (t < S.jury) shotWhat(g, t);
      else if (t < S.face) shotJury(g, t);
      else if (t < S.pov) shotFace(g, t);
      else shotPov(g, t);
      g.restore();
    },
  });

  // 1 · frame 0: the platform, the line, the man on trial; the clip at real speed (the fair showing), unlabelled
  function shotPlatform(g, t) {
    const tc = fq(t - S.step);
    clip(g, tc);
    const box = { x: 90, y: 280, w: 850, h: 1250 };
    osd(g, tc, box, { t, label: 'REC  CAM 4' });
    const titleOut = S.step - 0.2;
    if (t >= L.n02.start - 0.05 && t < S.court) {
      text(g, 'HE SAYS IT WAS', 515, 390, { size: 92, align: 'center', sw: 16 });
      text(g, 'AN ACCIDENT.', 515, 490, { size: 92, align: 'center', col: '#ffcf2e', sw: 16 });
    }
    if (t < titleOut) {
      text(g, "YOU'RE ON", 515, 430, { size: 150, align: 'center', sw: 20 });
      text(g, 'THE JURY.', 515, 578, { size: 150, align: 'center', col: '#ffcf2e', sw: 20 });
      text(g, 'DID HE MEAN TO?', 515, 668, { size: 66, align: 'center', sw: 12 });
      const a = anchors(tc);
      markRing(g, { x: a.head.x + 4, y: a.head.y + 70 }, 118, 1, '#ffcf2e');
      pill(g, 'ON TRIAL', Math.min(a.head.x + 150, 950 - 132), a.head.y - 40, { size: 40, bg: '#e2553f' });
    }
  }

  // 2 · the courtroom: her replay at a quarter speed (each frame held four times), her freeze on the glance
  function replayTc(t) {
    if (t < S.replay) return -0.2;
    if (t < S.freeze) return Math.min(FRAME8, -0.2 + Math.floor((t - S.replay) * FPS / 4) / FPS);
    if (t < S.resume) return FRAME8;
    return Math.min(0.8 + 0.3, FRAME8 + Math.floor((t - S.resume) * FPS / 4) / FPS);
  }
  function shotCourt(g, t) {
    const tvTc = replayTc(t);
    // a slow push in on the TV while she plays it
    const z = 1 + 0.26 * ease.io(clamp((t - S.court - 0.4) / (S.freeze - S.court - 0.4)));
    g.save(); g.translate(540, 566); g.scale(z, z); g.translate(-540, -566);
    const frozen = t >= S.freeze && t < S.resume;
    courtroom(g, t, tvTc, {
      remoteUp: t < S.replay - 0.25 ? ease.io(clamp((t - S.court) / 0.25)) : 1, tag: true,
      onTV: (gg) => {
        if (t >= S.replay) pill(gg, 'SLOWED ×4', TV.x + 150, TV.y + 50, { size: 40, bg: '#e2553f' });
        mono(gg, stampText(tvTc), TV.x + TV.w - 110, TV.y + TV.h - 22, 26, '#ffffff', 'right');
        if (frozen) {
          const a = anchors(FRAME8), eyes = toView(a.eyes, TV, TVSRC), light = toView(a.light, TV, TVSRC);
          const k = clamp((t - S.freeze - 0.08) / 0.12), k2 = clamp((t - S.freeze - 0.3) / 0.4);
          markRing(gg, eyes, 34, k); markLine(gg, eyes, light, k2);
          pill(gg, '❚❚', TV.x + 300, TV.y + 50, { size: 34, bg: 'rgba(15,27,45,0.85)', padX: 18 });
        }
      },
    });
    g.restore();
  }

  // 3 · the vote, over her frozen frame (her ring still on his eyes; his hands up and unmarked)
  function shotPick(g, t) {
    g.fillStyle = '#0f1b2d'; g.fillRect(0, 0, 1080, 1920);
    const v = { x: 0, y: 470, w: 1080, h: 800 };
    clipView(g, FRAME8, v, ZOOM);
    const a = anchors(FRAME8);
    markRing(g, toView(a.eyes, v, ZOOM), 54, 1); markLine(g, toView(a.eyes, v, ZOOM), toView(a.light, v, ZOOM), 1);
    pill(g, 'SLOWED ×4', 200, v.y + 60, { size: 40, bg: '#e2553f' });
    mono(g, stampText(FRAME8), 940, v.y + v.h - 26, 32, '#ffffff', 'right');
    text(g, 'DID HE MEAN TO PUSH', 90, 360, { size: 84, col: '#ffffff', sw: 14 });
    text(g, 'HIM ONTO THE TRACKS?', 90, 448, { size: 84, col: '#ffcf2e', sw: 14 });
    const k = clamp((t - S.ringStart) / 4);
    stopwatch(g, 850, 1400, 84, k, { fill: 'rgba(255,207,46,0.95)' });
    const btn = (s, cx, cy) => pill(g, s, cx, cy, { size: 66, bg: '#ffffff', col: '#0f1b2d', border: '#0f1b2d', padX: 40 });
    btn('YES, HE MEANT IT', 370, 1335); btn("NO, HE DIDN'T", 370, 1470);
  }

  // 4 · the twist: the same second at both speeds, one stopwatch
  function shotSplit(g, t) {
    g.fillStyle = '#0f1b2d'; g.fillRect(0, 0, 1080, 1920);
    const u = t - S.splitGo;
    const tcReal = Math.min(0.8, Math.max(0, fq(u)));
    const tcSlow = Math.min(0.8, Math.max(0, Math.floor(u * FPS / 4) / FPS));
    const L1 = { x: 80, y: 470, w: 425, h: 820 }, R1 = { x: 525, y: 470, w: 425, h: 820 };
    clipView(g, tcReal, L1, SPLIT_SRC); clipView(g, tcSlow, R1, SPLIT_SRC);
    g.save(); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.strokeRect(L1.x, L1.y, L1.w, L1.h); g.strokeRect(R1.x, R1.y, R1.w, R1.h); g.restore();
    text(g, 'REAL SPEED', L1.x + L1.w / 2, 430, { size: 72, align: 'center', col: '#ffffff', sw: 12 });
    text(g, 'SLOWED ×4', R1.x + R1.w / 2, 430, { size: 72, align: 'center', col: '#ffcf2e', sw: 12 });
    mono(g, stampText(tcReal), L1.x + L1.w - 14, L1.y + L1.h - 16, 26, '#ffffff', 'right');
    mono(g, stampText(tcSlow), R1.x + R1.w - 14, R1.y + R1.h - 16, 26, '#ffffff', 'right');
    // the one stopwatch, on real time: it runs 0.00 → 0.80 and stops
    const sec = tcReal;
    stopwatch(g, 300, 1420, 78, sec / 4, { fill: 'rgba(226,85,63,0.9)' });
    text(g, `${sec.toFixed(2)} s`, 410, 1450, { size: 84, col: '#ffffff', sw: 14 });
  }

  // 5 · your four seconds and his less than one
  function shotRings(g, t) {
    // the split screen, frozen where it ended and dimmed, with your four seconds and his less than one over it
    g.fillStyle = '#0f1b2d'; g.fillRect(0, 0, 1080, 1920);
    const L1 = { x: 80, y: 470, w: 425, h: 820 }, R1 = { x: 525, y: 470, w: 425, h: 820 };
    clipView(g, 0.8, L1, SPLIT_SRC); clipView(g, 0.8, R1, SPLIT_SRC);
    g.fillStyle = 'rgba(15,27,45,0.72)'; g.fillRect(0, 0, 1080, 1920);
    const k1 = ease.o(clamp((t - L.n05.start) / 0.9));
    const k2 = ease.o(clamp((t - L.n06.start) / 0.25)) * 0.8 / 4;
    stopwatch(g, 300, 860, 170, 1 * k1, { fill: 'rgba(255,207,46,0.95)' });
    text(g, 'YOU', 300, 1160, { size: 96, align: 'center', col: '#ffffff' });
    text(g, '4 SECONDS', 300, 1250, { size: 70, align: 'center', col: '#ffcf2e' });
    if (t >= L.n06.start - 0.05) {
      stopwatch(g, 730, 860, 170, k2, { fill: 'rgba(226,85,63,0.95)' });
      text(g, 'HIM', 730, 1160, { size: 96, align: 'center', col: '#ffffff' });
      text(g, 'LESS THAN 1', 730, 1250, { size: 70, align: 'center', col: '#ff8a76' });
    }
  }

  // 6 · the clue: his hands moved first (her ring slides off his eyes to his hands; the frames step back)
  function clueFrame(t) {
    // during n07: frame 8 (hers). From n08: step back to frame 3, then forward one frame at a time to frame 9
    const s0 = L.n08.start - 0.1;
    if (t < s0) return 8;
    const seq = [8, 6, 4, 3, 3, 4, 5, 6, 7, 8, 9, 9, 9];
    const i = Math.min(seq.length - 1, Math.floor((t - s0) / 0.24));
    return seq[i];
  }
  function shotClue(g, t) {
    g.fillStyle = '#0f1b2d'; g.fillRect(0, 0, 1080, 1920);
    const f = clueFrame(t), tc = f / 30;
    const v = { x: 0, y: 420, w: 1080, h: 900 };
    clipView(g, tc, v, CLUE);
    const a = anchors(tc), a8 = anchors(FRAME8);
    const slide = ease.io(clamp((t - L.n07.words[2].t0) / 0.6));        // on "at his hands"
    const ringAt = mix(toView(a8.eyes, v, CLUE), toView(a.hands, v, CLUE), slide);
    if (t < L.n08.start - 0.1) markRing(g, ringAt, lerp(70, 130, slide), 1);
    else {
      const hp = toView(a.hands, v, CLUE), ep = toView(a.eyes, v, CLUE);
      const chest = toView({ x: a.head.x + 4, y: a.head.y + 98 }, v, CLUE);
      if (f >= 3) { markRing(g, hp, 130, 1, '#ff3b30'); tagNum(g, 'FIRST: HANDS', chest.x + 10, chest.y, '#ff3b30'); }
      if (f >= 7) { markRing(g, ep, 64, 1, '#ffcf2e'); tagNum(g, 'THEN: EYES', ep.x + 20, ep.y - 108, '#ffcf2e', '#0f1b2d'); }
    }
    const back = t >= L.n08.start - 0.1 && Math.floor((t - (L.n08.start - 0.1)) / 0.24) >= 1 && Math.floor((t - (L.n08.start - 0.1)) / 0.24) <= 3;
    mono(g, `${back ? '◀◀ ' : ''}FRAME ${f}`, 110, v.y + 66, 52, '#ffffff');
    mono(g, stampText(tc), 930, v.y + v.h - 26, 34, '#ffffff', 'right');
    if (t >= L.n08.start + 0.3) text(g, 'HIS HANDS MOVED FIRST.', 515, 1430, { size: 86, align: 'center', col: '#ffffff', sw: 14 });
  }

  // 7 · what slow motion does: it shows what happened, and it gives him time he never had
  function shotWhat(g, t) {
    g.fillStyle = '#0f1b2d'; g.fillRect(0, 0, 1080, 1920);
    const v = { x: 0, y: 420, w: 1080, h: 900 };
    if (t < L.n10.start - 0.15) {
      // the frames, one by one: what slowing it down is good for
      const f = 3 + Math.floor((t - S.what) / 0.25) % 7;
      clipView(g, f / 30, v, CLUE);
      mono(g, `FRAME ${f}`, 110, v.y + 66, 52, '#ffffff');
      text(g, 'SLOW MOTION SHOWS', 515, 1410, { size: 74, align: 'center', col: '#ffffff', sw: 12 });
      text(g, 'WHAT HAPPENED.', 515, 1490, { size: 74, align: 'center', col: '#ffffff', sw: 12 });
    } else {
      // the slowed glance crawling; a clock sweeps through the seconds the replay gave him; on "He didn't." it's gone
      const didnt = L.n10.words.find((w) => /didn/i.test(w.w));
      const gone = t >= (didnt ? didnt.t0 : L.n10.end);
      const u = t - (L.n10.start - 0.15);
      const tc = gone ? Math.min(0.8, FRAME8 + fq(t - didnt.t0)) : Math.min(0.8, 0.1 + Math.floor(u * FPS / 4) / FPS);
      clipView(g, tc, v, ZOOM);
      if (!gone) {
        pill(g, 'SLOWED ×4', 200, v.y + 60, { size: 40, bg: '#e2553f' });
        stopwatch(g, 830, v.y + 170, 110, (u % 3.2) / 3.2 * 0.8, { fill: 'rgba(255,207,46,0.9)', alpha: 0.95 });
        text(g, 'TIME HE NEVER HAD', 515, 1430, { size: 84, align: 'center', col: '#ffcf2e', sw: 14 });
        mono(g, 'Slowed, more viewers judge the same act deliberate', 515, 1482, 28, '#c9d3e0', 'center');
        mono(g, 'Caruso, Burns & Converse, PNAS 2016', 515, 1516, 28, '#c9d3e0', 'center');
      } else {
        pill(g, 'REAL SPEED', 200, v.y + 60, { size: 40, bg: '#ffffff', col: '#0f1b2d' });
        text(g, "HE DIDN'T.", 515, 1450, { size: 110, align: 'center', col: '#ffffff', sw: 16 });
      }
    }
  }

  // 8 · and juries still watch it slowed down
  function shotJury(g, t) {
    const flick = 0.5 + 0.5 * Math.sin(Math.floor(t * 7.5) * 2.1);
    const z = 1 + 0.06 * ease.io(clamp((t - S.jury) / (S.face - S.jury)));
    g.save(); g.translate(540, 1100); g.scale(z, z); g.translate(-540, -1100);
    jurors(g, t, flick);
    g.restore();
    text(g, 'JURIES STILL WATCH IT', 515, 380, { size: 84, align: 'center', sw: 14 });
    text(g, 'SLOWED DOWN.', 515, 470, { size: 84, align: 'center', col: '#ffcf2e', sw: 14 });
  }

  // 9 · him, looking up at the jury box: at you
  function shotFace(g, t) {
    const z = 1 + 0.07 * ease.io(clamp((t - S.face) / (S.pov - S.face)));
    g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900); faceClose(g, t, S.face); g.restore();
  }

  // 10 · his eyes at real speed, then a hard cut to the card
  function shotPov(g, t) {
    const tc = fq(t - S.pov);
    pov(g, tc);
    stopwatch(g, 830, 400, 84, Math.min(0.8, Math.max(0, tc)) / 4, { fill: 'rgba(226,85,63,0.92)' });
    mono(g, `${Math.min(0.8, Math.max(0, tc)).toFixed(2)} s`, 830, 560, 52, '#ffffff', 'center');
  }

  window.UI.endcard();
  C.start();
})();
