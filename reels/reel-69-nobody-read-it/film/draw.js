// draw.js — reel 69's drawing kit. Every function is a pure function of its arguments (no state between frames).
// The look: a clean, warm modern office in flat 2D with soft shading, in a palette of our own (Claude is named in the
// film, so nothing here uses Anthropic's cream and terracotta). The AI is our own character: a blinking text cursor
// with two round eyes, the same one on every screen. People's messages are small matte paper bubbles; the AI's are big
// glossy balloons.
(() => {
  const C = window.C;
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2;

  const PAL = {
    ink: '#1f2433', ink2: '#5b6274', ink3: '#9aa1b2',
    wall: '#d4e3d8', wall2: '#c6d8e6', floor: '#e3e7ee', floor2: '#d5dbe5',
    light: '#fff1bf', sun: '#ffe08a',
    desk: '#f7f6f2', deskEdge: '#d9dde6', leg: '#aab3c3',
    screen: '#fdfdff', screenEdge: '#e8eaf2', ui: '#eef0f7', uiInk: '#2a3042',
    phone: '#1c202b', caseYou: '#ff7d6b', caseHim: '#5d7a99',
    paper: '#fbf6ea', paperEdge: '#e3d9c2', paperInk: '#3a3326',
    balloonA: '#ffb3d1', balloonB: '#c8b2ff', balloonC: '#9fd2ff', balloonRim: '#b98be8',
    tag: '#fff6d6', tagEdge: '#e9d48f',
    cursor: '#262b40', eye: '#ffffff', pupil: '#141824',
    sticky: '#ffe066', stickyEdge: '#e6c440', red: '#e5484d', marker: 'rgba(255, 224, 102, 0.85)',
    skinYou: '#a8714f', skinYou2: '#8f5d40', sleeveYou: '#e0a93a', sleeveYou2: '#c98f25',
    skinHim: '#9b6747', skinHim2: '#7f5236', shirtHim: '#a9c7e8', shirtHim2: '#8eb0d6', hairHim: '#2b2522', hairGrey: '#8c8683',
    book: '#ff7d6b', bookD: '#e0614f', train: '#3d6fd8',
  };

  // ------------------------------------------------------------------ geometry
  function rr(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  const ease = {
    io: (x) => (x = clamp(x), x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    out: (x) => 1 - Math.pow(1 - clamp(x), 3),
    in: (x) => Math.pow(clamp(x), 3),
    back: (x) => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    // minimum-jerk position profile (arcs that start and stop softly)
    mj: (x) => { x = clamp(x); return x * x * x * (10 - 15 * x + 6 * x * x); },
  };
  // a damped spring from 0 to 1 that starts at t0 (overshoot = playful settle)
  function spring(t, t0, k = 1, zeta = 0.45) {
    const u = t - t0; if (u <= 0) return 0;
    const w = 14 * k, wd = w * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w * u) * (Math.cos(wd * u) + (zeta * w / wd) * Math.sin(wd * u));
  }
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  // safe-zone scan (tools/safe_scan.mjs): with window.SAFE_SCAN on, key elements record their on-screen boxes per frame
  function mark(g, x, y, w, h, label) {
    if (!window.SAFE_SCAN) return;
    const m = g.getTransform(), pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    (window.__boxes = window.__boxes || []).push([label, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), g.globalAlpha]);
  }

  // ------------------------------------------------------------------ type
  function setFont(g, size, weight = 400, stretch = 'normal') {
    g.font = `${weight} ${size}px Bahn`; g.fontStretch = stretch; g.textBaseline = 'alphabetic';
  }
  // word-wrap text into lines that fit maxW at the current font
  function wrap(g, text, maxW) {
    const out = []; let cur = '';
    for (const w of text.split(/\s+/)) {
      const tryL = cur ? cur + ' ' + w : w;
      if (g.measureText(tryL).width <= maxW || !cur) cur = tryL; else { out.push(cur); cur = w; }
    }
    if (cur) out.push(cur);
    return out;
  }
  // a laid-out paragraph: [{line, x, y, words:[{w, x, y, wd}]}] at the given font; used for confetti that settles
  function layout(g, paras, x, y, maxW, lh) {
    const words = [], lines = [];
    let yy = y;
    for (const p of paras) {
      if (p === '') { yy += lh * 0.55; continue; }
      for (const ln of wrap(g, p, maxW)) {
        let xx = x; const ws = ln.split(' ');
        lines.push({ text: ln, x, y: yy });
        for (const w of ws) { const wd = g.measureText(w).width; words.push({ w, x: xx, y: yy, wd }); xx += wd + g.measureText(' ').width; }
        yy += lh;
      }
    }
    return { words, lines, bottom: yy };
  }

  // ------------------------------------------------------------------ the AI: a blinking text cursor with eyes
  // o: { h: height, look: [dx, dy] (-1..1), blink: 0..1 (1 = eyes shut, bar dim), squash: -1..1 (+ = tall), lean: rad,
  //      mouth: 0 none | 0..1 smile→open, arms: {l:[x,y], r:[x,y]} hand positions relative to the cursor's centre (or null),
  //      glow: 0..1, alpha }
  function cursor(g, x, y, o = {}) {
    const h = o.h || 120, sq = o.squash || 0, blink = clamp(o.blink || 0), a = o.alpha ?? 1;
    if (a <= 0.003) return;
    const sh = h * (1 + 0.18 * sq), sw = h * 0.15 * (1 - 0.25 * sq);
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(o.lean || 0);
    if (o.glow) {
      const gr = g.createRadialGradient(0, -sh * 0.1, sh * 0.05, 0, -sh * 0.1, sh * 0.9);
      gr.addColorStop(0, `rgba(200, 178, 255, ${0.45 * o.glow})`); gr.addColorStop(1, 'rgba(200, 178, 255, 0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, -sh * 0.1, sh * 0.9, 0, TAU); g.fill();
    }
    // arms behind the body
    const arm = (hx, hy, side) => {
      // a tapered arm on a soft curve, ending in a round mitten hand
      const sx = side * sw * 0.42, sy = -sh * 0.04;
      const mx = (sx + hx) / 2 + side * h * 0.1, my = (sy + hy) / 2 + h * 0.07;
      g.fillStyle = PAL.cursor; g.strokeStyle = PAL.cursor; g.lineCap = 'round';
      const N = 10;
      for (let i = 0; i < N; i++) {
        const u0 = i / N, u1 = (i + 1) / N, q = (u) => [(1 - u) * (1 - u) * sx + 2 * u * (1 - u) * mx + u * u * hx, (1 - u) * (1 - u) * sy + 2 * u * (1 - u) * my + u * u * hy];
        const [x0, y0] = q(u0), [x1, y1] = q(u1);
        g.lineWidth = h * lerp(0.075, 0.05, u0); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      }
      g.beginPath(); g.ellipse(hx, hy, h * 0.068, h * 0.06, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(hx - h * 0.02, hy - h * 0.02, h * 0.022, 0, TAU); g.fill();
    };
    if (o.arms && o.arms.l) arm(o.arms.l[0], o.arms.l[1], -1);
    if (o.arms && o.arms.r) arm(o.arms.r[0], o.arms.r[1], 1);
    if (!o.noMark) mark(g, -Math.max(sw / 2, h * 0.2), -sh / 2 - h * 0.02, Math.max(sw, h * 0.4), sh + h * 0.04, 'claude');
    // the bar (dims when it blinks, like a cursor)
    g.fillStyle = PAL.cursor; g.globalAlpha *= 1 - 0.78 * blink;
    rr(g, -sw / 2, -sh / 2, sw, sh, sw / 2); g.fill();
    g.globalAlpha /= (1 - 0.78 * blink) || 1;
    // eyes, stuck on near the top
    const er = h * 0.105, ey = -sh * 0.5 + h * 0.17, ex = h * 0.085;
    const lx = clamp((o.look || [0, 0])[0], -1, 1), ly = clamp((o.look || [0, 0])[1], -1, 1);
    for (const s of [-1, 1]) {
      const cx = s * ex;
      g.fillStyle = PAL.eye; g.strokeStyle = PAL.cursor; g.lineWidth = h * 0.022;
      if (blink > 0.55) {
        g.beginPath(); g.moveTo(cx - er * 0.8, ey + er * 0.1); g.quadraticCurveTo(cx, ey + er * 0.55, cx + er * 0.8, ey + er * 0.1); g.stroke();
      } else {
        const sy = 1 - blink * 1.4;
        g.beginPath(); g.ellipse(cx, ey, er, er * Math.max(0.12, sy), 0, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = PAL.pupil; g.beginPath(); g.ellipse(cx + lx * er * 0.42, ey + ly * er * 0.42 * sy, er * 0.48, er * 0.48 * Math.max(0.12, sy), 0, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(cx + lx * er * 0.42 - er * 0.18, ey + ly * er * 0.3 - er * 0.18, er * 0.14, 0, TAU); g.fill();
      }
    }
    // mouth: a small light curve on the bar
    if (o.mouth) {
      const m = clamp(o.mouth), my = ey + er * 1.55;
      g.fillStyle = '#ffd6e5'; g.strokeStyle = '#ffd6e5'; g.lineWidth = h * 0.02; g.lineCap = 'round';
      if (m < 0.35) { g.beginPath(); g.moveTo(-sw * 0.32, my); g.quadraticCurveTo(0, my + h * 0.035, sw * 0.32, my); g.stroke(); }
      else { g.beginPath(); g.ellipse(0, my + h * 0.01, sw * 0.3, h * 0.035 * m, 0, 0, TAU); g.fill(); }
    }
    g.restore();
  }

  // ------------------------------------------------------------------ balloons and bubbles
  // a glossy AI balloon: a speech balloon that is also a party balloon, its tail ending in a knot. s = inflation (1 full).
  // text: paragraphs printed inside (clipped to the balloon); o: { rx, ry, wob (0..1), seed, alpha, knotAt: 'bl'|'br', fs }
  function balloon(g, x, y, s, o = {}) {
    if (s <= 0.003) return null;
    const rx = (o.rx || 300) * s, ry = (o.ry || 360) * s, a = o.alpha ?? 1, t = o.t || 0;
    const wob = o.wob ?? 0.4, sd = o.seed || 1;
    const wx = 1 + 0.012 * wob * Math.sin(t * 5.1 + sd), wy = 1 + 0.012 * wob * Math.sin(t * 4.3 + sd * 2);
    const RX = rx * wx, RY = ry * wy;
    const kf = o.kx ?? (o.knotAt === 'br' ? 0.62 : -0.62), side = Math.sign(kf) || -1;
    const kx = x + kf * RX * 0.68, ky = y + RY * 0.93;            // where the tail leaves the body
    const tx = x + kf * RX, ty = y + RY * 1.16;                   // the knot
    g.save(); g.globalAlpha *= a;
    if (o.text) mark(g, x - RX, y - RY, 2 * RX, 2 * RY, 'balloon');
    // soft shadow
    g.fillStyle = 'rgba(40, 30, 80, 0.12)'; g.beginPath(); g.ellipse(x + 10 * s, y + RY * 0.12 + 16 * s, RX * 0.98, RY * 0.98, 0, 0, TAU); g.fill();
    // body + tail
    const gr = g.createLinearGradient(x - RX, y - RY, x + RX, y + RY);
    gr.addColorStop(0, PAL.balloonA); gr.addColorStop(0.55, PAL.balloonB); gr.addColorStop(1, PAL.balloonC);
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(x, y, RX, RY, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(kx - side * RX * 0.16, ky - RY * 0.06); g.quadraticCurveTo(kx + side * RX * 0.05, ty - RY * 0.05, tx, ty);
    g.quadraticCurveTo(kx + side * RX * 0.2, ky + RY * 0.02, kx + side * RX * 0.18, ky - RY * 0.1); g.closePath(); g.fill();
    // knot
    g.fillStyle = PAL.balloonRim; g.beginPath(); g.ellipse(tx, ty + 6 * s, 13 * s, 9 * s, 0, 0, TAU); g.fill();
    // rim
    g.strokeStyle = 'rgba(150, 110, 220, 0.55)'; g.lineWidth = Math.max(1.5, 4 * s);
    g.beginPath(); g.ellipse(x, y, RX, RY, 0, 0, TAU); g.stroke();
    // printed text, clipped to the body
    if (o.text && s > 0.25) {
      g.save(); g.beginPath(); g.ellipse(x, y, RX * 0.9, RY * 0.9, 0, 0, TAU); g.clip();
      const fs = (o.fs || 26) * s;
      setFont(g, fs, 600); g.fillStyle = 'rgba(48, 30, 90, 0.82)'; g.textAlign = 'center';
      const maxW = RX * 1.24, lh = fs * 1.28;
      const lines = []; for (const p of o.text) { if (!p) { lines.push(''); continue; } lines.push(...wrap(g, p, maxW)); }
      let yy = y - (lines.length * lh) / 2 + fs * 0.8;
      // each line centred, so the short top and bottom lines sit inside the oval (no clipped first letters)
      for (const ln of lines) { if (ln) g.fillText(ln, x, yy); yy += ln ? lh : lh * 0.5; }
      g.textAlign = 'left';
      g.restore();
    }
    // gloss highlights
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath(); g.ellipse(x - RX * 0.45, y - RY * 0.52, RX * 0.2, RY * 0.11, -0.6, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.ellipse(x - RX * 0.66, y - RY * 0.28, RX * 0.06, RY * 0.06, 0, 0, TAU); g.fill();
    g.restore();
    return { knot: [tx, ty + 6 * s], rx: RX, ry: RY };
  }

  // a person's message: a small matte paper bubble with a slightly hand-made outline and a short tail
  function paperBubble(g, x, y, w, h, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0.003) return;
    const sd = o.seed || 3, side = o.tail === 'l' ? -1 : 1;
    g.save(); g.globalAlpha *= a; g.translate(x, y); if (o.r) g.rotate(o.r); if (o.s != null) g.scale(o.s, o.s);
    mark(g, -w / 2, -h / 2, w, h, 'message');
    g.fillStyle = 'rgba(60, 50, 30, 0.10)'; rr(g, -w / 2 + 6, -h / 2 + 9, w, h, 26); g.fill();
    // wobbly outline: a rounded rect with seeded bumps
    const pts = [], N = 40, r = 26;
    for (let i = 0; i < N; i++) {
      const u = i / N, per = 2 * (w + h);
      let d = u * per, px, py;
      if (d < w) { px = -w / 2 + d; py = -h / 2; } else if ((d -= w) < h) { px = w / 2; py = -h / 2 + d; }
      else if ((d -= h) < w) { px = w / 2 - d; py = h / 2; } else { d -= w; px = -w / 2; py = h / 2 - d; }
      const n = Math.sin(i * 1.7 + sd) * 1.6 + Math.sin(i * 3.1 + sd * 2) * 1.0;
      pts.push([px + (px > 0 ? -1 : 1) * Math.min(r * 0.25, 0) + n * Math.sign(px || 1) * 0.3, py + n * 0.4]);
    }
    g.fillStyle = PAL.paper; g.strokeStyle = PAL.paperEdge; g.lineWidth = 3;
    rr(g, -w / 2, -h / 2, w, h, r); g.fill(); g.stroke();
    // tail
    g.beginPath(); g.moveTo(side * (w / 2 - 50), h / 2 - 2); g.lineTo(side * (w / 2 - 14), h / 2 + 30); g.lineTo(side * (w / 2 - 22), h / 2 - 2); g.closePath();
    g.fillStyle = PAL.paper; g.fill(); g.stroke();
    g.fillStyle = PAL.paper; g.fillRect(side > 0 ? w / 2 - 52 : -w / 2 + 20, h / 2 - 6, 34, 6);
    if (o.text) {
      const fs = o.fs || 28; setFont(g, fs, 400); g.fillStyle = PAL.paperInk; g.textAlign = 'left';
      const lines = []; for (const p of o.text) lines.push(...wrap(g, p, w - 44));
      let yy = -h / 2 + 22 + fs;
      lines.forEach((ln, i) => {
        if (o.hi && o.hi.test(ln)) { const wd = g.measureText(ln).width; g.fillStyle = o.hiCol || PAL.marker; g.fillRect(-w / 2 + 20, yy - fs * 0.85, wd + 4, fs * 1.08); g.fillStyle = PAL.paperInk; }
        g.fillText(ln, -w / 2 + 22, yy); yy += fs * 1.25;
      });
    }
    g.restore();
  }

  // a summary tag: a small glossy label with a hole and a string (what the AI hands you)
  function tag(g, x, y, text, o = {}) {
    const a = o.alpha ?? 1, s = o.s ?? 1; if (a <= 0.003 || s <= 0.003) return;
    const fs = o.fs || 30;
    setFont(g, fs, 600);
    const lines = o.maxW ? wrap(g, text, o.maxW) : [text];
    const tw = Math.max(...lines.map((l) => g.measureText(l).width));
    const w = tw + 70, h = lines.length * fs * 1.22 + 34;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(o.r || 0); g.scale(s, s);
    mark(g, -w / 2, -h / 2, w, h, 'tag');
    g.fillStyle = 'rgba(40,30,80,0.12)'; rr(g, -w / 2 + 5, -h / 2 + 8, w, h, 16); g.fill();
    const gr = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    gr.addColorStop(0, '#fff9e3'); gr.addColorStop(1, '#ffeab8');
    g.fillStyle = gr; g.strokeStyle = PAL.tagEdge; g.lineWidth = 3;
    // a tag shape: the left end cut to a point
    const L = -w / 2;
    g.beginPath(); g.moveTo(L + 24, -h / 2); g.lineTo(w / 2 - 14, -h / 2); g.arcTo(w / 2, -h / 2, w / 2, -h / 2 + 14, 14);
    g.lineTo(w / 2, h / 2 - 14); g.arcTo(w / 2, h / 2, w / 2 - 14, h / 2, 14); g.lineTo(L + 24, h / 2); g.lineTo(L, 0); g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.strokeStyle = PAL.tagEdge; g.beginPath(); g.arc(L + 22, 0, 7, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = PAL.uiInk; g.textAlign = 'left';
    lines.forEach((ln, i) => g.fillText(ln, L + 44, -h / 2 + 17 + fs * 0.92 + i * fs * 1.22));
    g.restore();
    return { w: w * s, h: h * s };
  }

  // ------------------------------------------------------------------ the phone
  // a phone seen face-on. o: { w, h, r (rotation), case: colour, screen: fn(g, sx, sy, sw, sh) }
  // the screen callback draws in ABSOLUTE coordinates (rotated with the phone about its centre), clipped to the glass
  function phone(g, cx, cy, o = {}) {
    const w = o.w || 500, h = o.h || 1000, bz = o.bezel ?? 18, r = o.r || 0;
    g.save(); g.translate(cx, cy); g.rotate(r);
    if (o.case) {
      g.fillStyle = o.case; rr(g, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 70); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.18)'; rr(g, -w / 2 - 12, -h / 2 - 12, 10, h + 24, 5); g.fill();
    }
    g.fillStyle = PAL.phone; rr(g, -w / 2, -h / 2, w, h, 60); g.fill();
    const sx = -w / 2 + bz, sy = -h / 2 + bz, sw = w - 2 * bz, sh = h - 2 * bz;
    if (!o.noMark) mark(g, sx, sy, sw, sh, 'screen');
    g.save(); rr(g, sx, sy, sw, sh, 46); g.clip();
    g.fillStyle = o.screenFill || PAL.screen; g.fillRect(sx, sy, sw, sh);
    if (o.screen) { g.save(); g.translate(-cx, -cy); o.screen(g, sx + cx, sy + cy, sw, sh); g.restore(); }
    g.restore();
    g.fillStyle = '#0d0f15'; rr(g, -56, -h / 2 + bz + 12, 112, 30, 15); g.fill();     // the camera island
    g.restore();
  }
  // the mail app's header (our own design, no real app look)
  function mailHeader(g, sx, sy, sw, o = {}) {
    setFont(g, 22, 600); g.fillStyle = PAL.ink2; g.textAlign = 'left'; g.fillText(o.clock || '4:52', sx + 40, sy + 50);
    g.textAlign = 'right'; g.fillText('▮▮▮', sx + sw - 40, sy + 50); g.textAlign = 'left';
    const ay = sy + 112;
    g.fillStyle = o.avatar || '#7d8fd6'; g.beginPath(); g.arc(sx + 62, ay, 30, 0, TAU); g.fill();
    setFont(g, 30, 600); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(o.initial || 'S', sx + 62, ay + 11);
    g.textAlign = 'left'; setFont(g, 32, 600); g.fillStyle = PAL.uiInk; g.fillText(o.name || 'Sam', sx + 108, ay - 4);
    setFont(g, 24, 400); g.fillStyle = PAL.ink2; g.fillText(o.subject || 'Re: Leave request', sx + 108, ay + 28);
    g.strokeStyle = PAL.screenEdge; g.lineWidth = 2; g.beginPath(); g.moveTo(sx + 24, ay + 56); g.lineTo(sx + sw - 24, ay + 56); g.stroke();
    return ay + 56;
  }
  // the "Summarise with Claude" button, with the cursor's own little bar as its icon
  function summariseButton(g, cx, cy, o = {}) {
    const a = o.alpha ?? 1, press = o.press || 0; if (a <= 0.003) return;
    const label = o.label || 'Summarise with Claude';
    setFont(g, 26, 600); const tw = g.measureText(label).width, w = tw + 92, h = 60;
    g.save(); g.globalAlpha *= a; g.translate(cx, cy); g.scale(1 - 0.06 * press, 1 - 0.06 * press);
    mark(g, -w / 2, -h / 2, w, h, 'button');
    g.fillStyle = press ? '#ddd3ff' : '#ece6ff'; g.strokeStyle = '#c8b8ff'; g.lineWidth = 2.5;
    rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); g.stroke();
    g.fillStyle = PAL.cursor; rr(g, -w / 2 + 30, -15, 6, 30, 3); g.fill();
    g.fillStyle = PAL.uiInk; g.textAlign = 'left'; g.fillText(label, -w / 2 + 52, 9);
    g.restore();
    return { w, h };
  }
  // a notification from the train app: the last seat
  function trainBanner(g, cx, cy, w, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0.003) return;
    const h = 108, pulse = o.pulse || 0;
    g.save(); g.globalAlpha *= a; g.translate(cx, cy);
    mark(g, -w / 2, -h / 2, w, h, 'banner');
    g.fillStyle = 'rgba(20,24,40,0.18)'; rr(g, -w / 2 + 4, -h / 2 + 8, w, h, 26); g.fill();
    g.fillStyle = '#ffffff'; g.strokeStyle = '#dfe3ee'; g.lineWidth = 2; rr(g, -w / 2, -h / 2, w, h, 26); g.fill(); g.stroke();
    // a small train icon
    g.fillStyle = PAL.train; rr(g, -w / 2 + 24, -26, 44, 44, 10); g.fill();
    g.fillStyle = '#fff'; rr(g, -w / 2 + 32, -18, 28, 14, 3); g.fill();
    g.beginPath(); g.arc(-w / 2 + 37, 9, 4, 0, TAU); g.arc(-w / 2 + 55, 9, 4, 0, TAU); g.fill();
    setFont(g, 27, 600); g.fillStyle = PAL.uiInk; g.textAlign = 'left'; g.fillText('1 seat left · 11 Dec', -w / 2 + 84, -6);
    setFont(g, 21, 400); g.fillStyle = PAL.ink2; g.fillText('Last train home tonight', -w / 2 + 84, 24);
    const bw = 112, bh = 52, bx = w / 2 - bw / 2 - 18, k = 1 + 0.06 * pulse;
    g.save(); g.translate(bx, 0); g.scale(k, k);
    g.fillStyle = PAL.book; rr(g, -bw / 2, -bh / 2, bw, bh, bh / 2); g.fill();
    setFont(g, 25, 700); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('BOOK', 0, 9);
    g.restore();
    g.restore();
  }
  // the sticky note on the back of your phone, peeking out
  function sticky(g, x, y, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0.003) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(o.r ?? -0.12);
    const w = 200, h = 150;
    mark(g, -w / 2, -h / 2, w, h, 'sticky');
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(-w / 2 + 5, -h / 2 + 7, w, h);
    g.fillStyle = PAL.sticky; g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(-w / 2, -h / 2, w, 24);
    setFont(g, 46, 700, 'condensed'); g.fillStyle = '#3a2f10'; g.textAlign = 'center';
    g.fillText('14 DEC', 0, -6);
    setFont(g, 30, 700, 'condensed'); g.fillText('WEDDING ♥', 0, 40);
    if (o.ring) {   // a red pen ring round the date
      const k = clamp(o.ring);
      g.strokeStyle = PAL.red; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.ellipse(0, -22, 84, 40, -0.05, -Math.PI * 0.55, -Math.PI * 0.55 + TAU * 1.08 * k); g.stroke();
    }
    g.restore();
  }

  // ------------------------------------------------------------------ hands (POV, holding the phone from below)
  // behind(): the fingers curled round the phone's back (their tips peek past its sides), the palms and the sleeves;
  // thumbs(): the two thumbs in front of the glass. Phone rect: centre (cx, cy), w × h.
  const SK = { base: '#a8714f', dark: '#8a5a3d', light: '#b9835f', nail: '#dcae90', line: 'rgba(90, 50, 30, 0.35)' };
  function handsBehind(g, cx, cy, w, h) {
    const L = cx - w / 2 - 12, R = cx + w / 2 + 12, B = cy + h / 2;
    for (const side of [-1, 1]) {
      const edge = side < 0 ? L : R;
      // sleeve and wrist, rising from the bottom corner
      g.save();
      g.fillStyle = PAL.sleeveYou;
      g.beginPath(); g.moveTo(edge - side * 200, 1990); g.quadraticCurveTo(edge - side * 150, B + 140, edge + side * 10, B + 40);
      g.lineTo(edge + side * 170, B + 120); g.quadraticCurveTo(edge + side * 140, 1700, edge + side * 120, 1990); g.closePath(); g.fill();
      g.strokeStyle = PAL.sleeveYou2; g.lineWidth = 10; g.beginPath(); g.moveTo(edge - side * 150, B + 170); g.lineTo(edge + side * 150, B + 200); g.stroke();
      // the palm under the phone's lower corner
      g.fillStyle = SK.base;
      g.beginPath(); g.moveTo(edge - side * 70, B + 160); g.quadraticCurveTo(edge - side * 95, B - 40, edge - side * 30, B - 200);
      g.lineTo(edge + side * 150, B - 160); g.quadraticCurveTo(edge + side * 170, B + 40, edge + side * 120, B + 150); g.closePath(); g.fill();
      // four fingertips peeking past the side, stacked up the phone's edge: one skin, soft shading, a crease each
      for (let i = 0; i < 4; i++) {
        const fy = B - 250 - i * 64, len = 50 - i * 4, fh = 54 - i * 3;
        const x0 = side < 0 ? edge - len : edge - 30;
        const gr = g.createLinearGradient(0, fy - fh / 2, 0, fy + fh / 2);
        gr.addColorStop(0, SK.light); gr.addColorStop(0.55, SK.base); gr.addColorStop(1, SK.dark);
        g.fillStyle = gr; rr(g, x0, fy - fh / 2, len + 30, fh, fh / 2); g.fill();
        g.strokeStyle = SK.line; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(edge - side * len * 0.62, fy - fh * 0.28); g.quadraticCurveTo(edge - side * len * 0.7, fy, edge - side * len * 0.62, fy + fh * 0.28); g.stroke();
      }
      g.restore();
    }
  }
  // tap: [x, y, k] the right thumb's reach toward a point (k 0 → 1)
  function thumbs(g, cx, cy, w, h, o = {}) {
    const L = cx - w / 2 - 12, R = cx + w / 2 + 12, B = cy + h / 2, tap = o.tap || [0, 0, 0];
    const thumb = (bx, by, tx, ty, side) => {
      g.strokeStyle = SK.base; g.lineCap = 'round'; g.lineWidth = 64;
      const mx = (bx + tx) / 2 - side * 26, my = (by + ty) / 2 + 22;
      g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mx, my, tx, ty); g.stroke();
      g.strokeStyle = SK.light; g.lineWidth = 20; g.globalAlpha = 0.5;
      g.beginPath(); g.moveTo(bx + side * 10, by - 8); g.quadraticCurveTo(mx + side * 8, my - 12, tx + side * 4, ty + 6); g.stroke(); g.globalAlpha = 1;
      const a = Math.atan2(ty - my, tx - mx);
      g.save(); g.translate(tx, ty); g.rotate(a + Math.PI / 2);
      g.fillStyle = SK.nail; g.beginPath(); g.ellipse(0, 4, 15, 19, 0, 0, TAU); g.fill();
      g.restore();
    };
    // the left thumb rests on the glass's lower-left corner
    thumb(L + 20, B + 70, L + 80, B - 150, -1);
    const k = ease.mj(tap[2]);
    thumb(R - 20, B + 70, lerp(R - 82, tap[0], k), lerp(B - 150, tap[1], k), 1);
  }
  // how visible a key element may be at its on-screen place: 1 inside the safe lines (top 269, bottom 1536, right 950),
  // fading over the last 24 px before one, so it is gone by the line
  function safeFade(g, x, y, w, h) {
    const m = g.getTransform(), pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f]);
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const out = Math.max(0, 293 - Math.min(...ys)) + Math.max(0, Math.max(...ys) - 1512) + Math.max(0, Math.max(...xs) - 926);
    return clamp(1 - out / 24);                       // gone by the time it reaches the line
  }
  window.D = { PAL, rr, ease, spring, prog, mark, safeFade, setFont, wrap, layout, cursor, balloon, paperBubble, tag, phone, mailHeader,
    summariseButton, trainBanner, sticky, handsBehind, thumbs, TAU };
})();
