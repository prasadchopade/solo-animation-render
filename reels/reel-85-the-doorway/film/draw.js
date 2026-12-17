// draw.js — reel 85's drawing kit: math, the quake's shake, the overlays, the people (heads, hands, two-bone limbs) and
// the props. Pure functions: nothing here keeps state between frames, no Math.random (seeded noise only).
(() => {
  const C = window.C;
  const { clamp, lerp, mulberry32 } = C;
  const TAU = Math.PI * 2;
  const D = (window.D = {});

  // ------------------------------------------------------------------ math
  const sm = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };      // minimum jerk
  const eOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const eIn = (x) => Math.pow(clamp(x), 3);
  const eBack = (x) => { x = clamp(x); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };   // overshoot, settle
  const eInOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const EASE = { mj: sm, out: eOut, in: eIn, back: eBack, io: eInOut, lin: (x) => clamp(x), hold: (x) => (x < 1 ? 0 : 1) };
  const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k));
  // keys: [[t, value, ease?, bulge?], ...] — value a number or an array; holds before the first and after the last.
  // A point pair [x, y] with a bulge travels on an arc (the bulge is the arc's height, in px, to the left of travel).
  function key(t, K) {
    if (t <= K[0][0]) return K[0][1];
    for (let i = 0; i < K.length - 1; i++) {
      const [t0, v0] = K[i], [t1, v1, e = 'mj', bulge = 0] = K[i + 1];
      if (t < t1) {
        const k = EASE[e]((t - t0) / (t1 - t0));
        const v = mix(v0, v1, k);
        if (bulge && Array.isArray(v0) && v0.length === 2) {
          const dx = v1[0] - v0[0], dy = v1[1] - v0[1], L = Math.hypot(dx, dy) || 1, s = Math.sin(Math.PI * k) * bulge;
          v[0] += (-dy / L) * s; v[1] += (dx / L) * s;
        }
        return v;
      }
    }
    return K[K.length - 1][1];
  }
  const win = (t, a, b) => t >= a && t < b;
  const ramp = (t, a, b, e = 'mj') => EASE[e]((t - a) / (b - a));
  Object.assign(D, { TAU, sm, eOut, eIn, eBack, eInOut, EASE, mix, key, win, ramp });

  // smooth seeded wobble in [-1, 1]: a sum of sines at fixed incommensurate rates (continuous in t, so any frame order paints the same)
  function wob(t, seed = 0, rate = 1) {
    const r = mulberry32(seed * 7919 + 13), p = [r() * TAU, r() * TAU, r() * TAU];
    return 0.55 * Math.sin(TAU * 2.3 * rate * t + p[0]) + 0.3 * Math.sin(TAU * 4.1 * rate * t + p[1]) + 0.15 * Math.sin(TAU * 6.7 * rate * t + p[2]);
  }
  D.wob = wob;

  // ------------------------------------------------------------------ paths and colours
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); };
  const rr = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); };
  const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  function lg(g, x0, y0, x1, y1, ...stops) { const q = g.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) q.addColorStop(o, c); return q; }
  function rg(g, x, y, r0, r1, ...stops) { const q = g.createRadialGradient(x, y, r0, x, y, r1); for (const [o, c] of stops) q.addColorStop(o, c); return q; }
  function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function shade(c, k) {            // k < 0 darker, k > 0 lighter
    const [r, g2, b] = hex(c), f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return `rgb(${f(r)},${f(g2)},${f(b)})`;
  }
  const rgba = (c, a) => { const [r, g2, b] = hex(c); return `rgba(${r},${g2},${b},${a})`; };
  Object.assign(D, { ell, rr, poly, lg, rg, shade, rgba });

  // ------------------------------------------------------------------ type (and the safe-zone scan: tools/safe_scan.mjs)
  window.SAFE_HITS = window.SAFE_HITS || [];
  const FONT = (size, w = 700) => (w === 700 ? `700 ${size}px Bahn` : `${w} ${size}px Bahn`);
  function safeCheck(g, s, x0, y0, x1, y1) {
    if (!window.SAFE_ON) return;
    const m = g.getTransform(), P = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
    const top = Math.min(...P.map((p) => p[1])), bot = Math.max(...P.map((p) => p[1])), right = Math.max(...P.map((p) => p[0]));
    if (top < 269 || bot > 1536 || right > 950) window.SAFE_HITS.push({ s, top: Math.round(top), bot: Math.round(bot), right: Math.round(right) });
  }
  // display text: Barlow Condensed Bold (font-stretch 75 %), upper case, with an ink outline and a soft drop
  function txt(g, s, x, y, size, o = {}) {
    g.save();
    g.font = `${o.weight || 700} ${o.cond === false ? '' : 'condensed '}${size}px Bahn`;
    if (o.cond !== false) g.fontStretch = 'condensed';
    g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
    const w = g.measureText(s).width, x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    safeCheck(g, s, x0, y - size * 0.78, x0 + w, y + size * 0.08);
    if (o.shadow !== false) { g.fillStyle = 'rgba(20,14,10,0.35)'; g.fillText(s, x + size * 0.035, y + size * 0.05); }
    if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.stroke; g.strokeStyle = o.strokeColor || '#1b1410'; g.strokeText(s, x, y); }
    g.fillStyle = o.color || '#fffaf0'; g.fillText(s, x, y);
    g.restore();
    return w;
  }
  function measure(g, s, size, cond = true) { g.save(); g.font = `700 ${cond ? 'condensed ' : ''}${size}px Bahn`; if (cond) g.fontStretch = 'condensed'; const w = g.measureText(s).width; g.restore(); return w; }
  Object.assign(D, { txt, measure, safeCheck, FONT });

  // a chip: white pill, ink text, a pointer toward its object (dir: 'down' | 'up' | 'left' | 'right' | null)
  function chip(g, s, x, y, o = {}) {
    const size = o.size || 54, w = measure(g, s, size) + size * 0.9, h = size * 1.18;
    const x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2, y0 = y - h / 2;
    g.save();
    if (o.pulse) { const k = 1 + 0.12 * o.pulse; g.translate(x0 + w / 2, y); g.scale(k, k); g.translate(-(x0 + w / 2), -y); }
    g.globalAlpha *= o.a ?? 1;
    // drop shadow
    rr(g, x0 + 5, y0 + 8, w, h, h / 2); g.fillStyle = 'rgba(25,18,12,0.32)'; g.fill();
    // pointer
    const pc = o.fill || '#fffaf0';
    if (o.dir) {
      g.fillStyle = pc; g.beginPath();
      const px = o.px ?? x0 + w / 2;
      if (o.dir === 'down') { g.moveTo(px - 18, y0 + h - 2); g.lineTo(px + 18, y0 + h - 2); g.lineTo(px, y0 + h + 24); }
      if (o.dir === 'up') { g.moveTo(px - 18, y0 + 2); g.lineTo(px + 18, y0 + 2); g.lineTo(px, y0 - 24); }
      if (o.dir === 'left') { g.moveTo(x0 + 2, y - 16); g.lineTo(x0 + 2, y + 16); g.lineTo(x0 - 22, y); }
      if (o.dir === 'right') { g.moveTo(x0 + w - 2, y - 16); g.lineTo(x0 + w - 2, y + 16); g.lineTo(x0 + w + 22, y); }
      g.closePath(); g.fill();
    }
    rr(g, x0, y0, w, h, h / 2); g.fillStyle = pc; g.fill();
    g.lineWidth = o.lw ?? 5; g.strokeStyle = o.edge || '#1b1410'; g.stroke();
    if (o.icon) o.icon(g, x0 + h * 0.55, y, h);
    txt(g, s, x0 + w / 2 + (o.icon ? h * 0.3 : 0), y + size * 0.36, size, { align: 'center', color: o.ink || '#1b1410', shadow: false });
    g.restore();
    return { x0, y0, w, h };
  }
  D.chip = chip;

  // the outcome card's header: the pick's name and its mark, both there on the card's first frame
  function header(g, s, ok, x, y, o = {}) {
    const size = o.size || 92, w = measure(g, s, size), mark = size * 1.05, gap = size * 0.3, tw = w + gap + mark;
    const x0 = x - tw / 2;
    g.save();
    const pad = size * 0.34;
    rr(g, x0 - pad + 6, y - size * 0.98 + 10, tw + pad * 2, size * 1.36, 26); g.fillStyle = 'rgba(25,18,12,0.35)'; g.fill();
    rr(g, x0 - pad, y - size * 0.98, tw + pad * 2, size * 1.36, 26); g.fillStyle = '#fffaf0'; g.fill();
    g.lineWidth = 7; g.strokeStyle = ok ? '#1d8a4a' : '#d8321e'; g.stroke();
    txt(g, s, x0, y, size, { color: '#1b1410', shadow: false });
    // the mark, drawn (a font's ✓/✗ glyphs vary)
    const cx = x0 + w + gap + mark / 2, cy = y - size * 0.32, r = mark * 0.46;
    ell(g, cx, cy, r, r); g.fillStyle = ok ? '#1d9a52' : '#e2341e'; g.fill();
    g.strokeStyle = '#fffaf0'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = r * 0.26; g.beginPath();
    if (ok) { g.moveTo(cx - r * 0.45, cy + r * 0.02); g.lineTo(cx - r * 0.1, cy + r * 0.38); g.lineTo(cx + r * 0.5, cy - r * 0.36); }
    else { g.moveTo(cx - r * 0.38, cy - r * 0.38); g.lineTo(cx + r * 0.38, cy + r * 0.38); g.moveTo(cx + r * 0.38, cy - r * 0.38); g.lineTo(cx - r * 0.38, cy + r * 0.38); }
    g.stroke();
    safeCheck(g, s + (ok ? ' ✓' : ' ✗'), x0 - pad, y - size * 0.98, x0 + tw + pad, y + size * 0.38);
    g.restore();
  }
  D.header = header;

  // a small label with an arrow to what it names
  function label(g, s, x, y, ax, ay, o = {}) {
    const size = o.size || 46;
    g.save(); g.globalAlpha *= o.a ?? 1;
    if (ax != null) {
      g.strokeStyle = o.color || '#fffaf0'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y + 8); g.quadraticCurveTo((x + ax) / 2 + 30, (y + ay) / 2, ax, ay); g.stroke();
      const a = Math.atan2(ay - ((y + ay) / 2), ax - ((x + ax) / 2 + 30));
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax - 26 * Math.cos(a - 0.5), ay - 26 * Math.sin(a - 0.5)); g.moveTo(ax, ay); g.lineTo(ax - 26 * Math.cos(a + 0.5), ay - 26 * Math.sin(a + 0.5)); g.stroke();
    }
    const w = measure(g, s, size) + size * 0.7, h = size * 1.2;
    const x0 = o.align === 'right' ? x - w : o.align === 'left' ? x : x - w / 2;
    rr(g, x0, y - h / 2, w, h, 12); g.fillStyle = o.bg || '#1b1410'; g.fill();
    txt(g, s, x0 + w / 2, y + size * 0.36, size, { align: 'center', color: o.color || '#fffaf0', shadow: false });
    g.restore();
  }
  D.label = label;

  // the stopwatch: the time left as a red wedge that the hand sweeps away clockwise; its last three seconds in the middle
  function stopwatch(g, x, y, r, left, total, num, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0);
    // crown and side button
    rr(g, -r * 0.16, -r * 1.3, r * 0.32, r * 0.24, 6); g.fillStyle = '#1b1410'; g.fill();
    rr(g, -r * 0.09, -r * 1.12, r * 0.18, r * 0.16, 4); g.fill();
    g.save(); g.rotate(0.72); rr(g, -r * 0.09, -r * 1.16, r * 0.18, r * 0.2, 4); g.fill(); g.restore();
    ell(g, 0, 6, r * 1.06, r * 1.06); g.fillStyle = 'rgba(25,18,12,0.32)'; g.fill();
    ell(g, 0, 0, r * 1.06, r * 1.06); g.fillStyle = '#1b1410'; g.fill();
    ell(g, 0, 0, r * 0.92, r * 0.92); g.fillStyle = '#fffaf0'; g.fill();
    const k = clamp(left / total), a0 = -Math.PI / 2, a1 = a0 + TAU * (1 - k);      // the hand has swept from 12 to a1, clockwise
    if (k > 0.001) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 0.86, a1, a0 + TAU); g.closePath(); g.fillStyle = num ? '#e2341e' : '#ff7a2f'; g.fill(); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.strokeStyle = '#1b1410'; g.lineWidth = i % 3 ? 3 : 6; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); g.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); g.stroke(); }
    g.strokeStyle = '#1b1410'; g.lineWidth = r * 0.07; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a1) * r * 0.84, Math.sin(a1) * r * 0.84); g.stroke();
    ell(g, 0, 0, r * 0.08, r * 0.08); g.fillStyle = '#1b1410'; g.fill();
    if (num) {
      const s = r * 1.15;
      g.font = `700 condensed ${s}px Bahn`; g.fontStretch = 'condensed'; g.textAlign = 'center';
      g.lineWidth = s * 0.14; g.lineJoin = 'round'; g.strokeStyle = '#1b1410'; g.strokeText(num, 0, s * 0.36);
      g.fillStyle = '#fffaf0'; g.fillText(num, 0, s * 0.36);
    }
    safeCheck(g, 'stopwatch', -r * 1.1, -r * 1.32, r * 1.1, r * 1.1);
    g.restore();
  }
  D.stopwatch = stopwatch;

  // motion marks: short comic arcs beside something shaking
  function marks(g, x, y, r, a, o = {}) {
    g.save(); g.strokeStyle = o.color || 'rgba(40,26,16,0.55)'; g.lineWidth = o.lw || 5; g.lineCap = 'round';
    for (const k of o.sides || [-1, 1]) for (let i = 0; i < (o.n || 2); i++) {
      const rr2 = r + 14 + i * 16, a0 = (k > 0 ? 0 : Math.PI) - 0.42 + (o.tilt || 0), a1 = a0 + 0.84;
      g.globalAlpha = (o.a ?? 1) * (1 - i * 0.3); g.beginPath(); g.arc(x, y, rr2, a0, a1); g.stroke();
    }
    g.restore();
  }
  D.marks = marks;

  // ------------------------------------------------------------------ the people
  // Palettes. Every person is our own drawing; skin tones sit in one band (no ladder), no saffron or green flag pairs.
  D.CH = {
    friend: { skin: '#b5784f', skinD: '#8f5737', skinH: '#cf9670', hair: '#1c120c', top: '#ffc23a', topD: '#e0a01c', topH: '#ffd76e', legs: '#2c4772', legsD: '#20355a', shoe: '#f2f2ea', shoeD: '#c9c6bb', iris: '#3a2416' },
    barista: { skin: '#cc9671', skinD: '#a8714f', skinH: '#e3b591', hair: '#2b1a12', top: '#fffaf2', topD: '#e6dfd2', topH: '#ffffff', apron: '#2f9e62', apronD: '#227a4b', legs: '#2d2b33', legsD: '#1f1d24', shoe: '#3a2e2a', shoeD: '#241c19', iris: '#3d2617', lips: '#b8545a' },
    you: { skin: '#bf8660', skinD: '#9a6442', skinH: '#d9a47e', hair: '#16100c', top: '#7056ff', topD: '#5540d6', topH: '#8f7bff', legs: '#34363d', legsD: '#24262c', shoe: '#ffffff', shoeD: '#d4d2cc', iris: '#2e1d12' },
    thief: { skin: '#b27a54', skinD: '#8a583a', skinH: '#cf9a72', hair: '#15100c', top: '#37a18a', topD: '#237a68', legs: '#3a3f4a', legsD: '#2a2e36', shoe: '#2a2220', shoeD: '#1a1514', cap: '#8e2433', capD: '#5c1520' },
  };

  // eyes and mouths (after reel 20's face rig, simplified for small faces)
  function eye(g, side, cx, cy, f, ch) {
    const w = f.ew ?? 30, h = f.eh ?? 17, look = f.look || [0, 0], state = f.eyes || 'open';
    if (state === 'closed' || state === 'laugh') {
      g.strokeStyle = ch.hair; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
      if (state === 'laugh') { g.moveTo(cx - w * 0.85, cy + 4); g.quadraticCurveTo(cx, cy - 16, cx + w * 0.85, cy + 4); }
      else { g.moveTo(cx - w * 0.85, cy); g.quadraticCurveTo(cx, cy + 10, cx + w * 0.85, cy); }
      g.stroke(); return;
    }
    const wide = state === 'wide' ? 1.32 : state === 'squint' ? 0.55 : 1;
    const up = h * 1.6 * wide, dn = h * 1.0 * Math.min(wide, 1.15);
    const shape = () => { g.beginPath(); g.moveTo(cx - w, cy + 2); g.quadraticCurveTo(cx - side * 4, cy - up, cx + w, cy + 2); g.quadraticCurveTo(cx + side * 4, cy + dn, cx - w, cy + 2); g.closePath(); };
    g.save(); shape(); g.fillStyle = '#fbf8f0'; g.fill(); shape(); g.clip();
    const ir = (f.ir ?? 13) * (state === 'wide' ? 0.92 : 1), ix = cx + look[0], iy = cy - 2 + look[1];
    ell(g, ix, iy, ir, ir); g.fillStyle = ch.iris || '#3a2416'; g.fill();
    ell(g, ix, iy, ir * 0.55, ir * 0.55); g.fillStyle = '#0a0706'; g.fill();
    ell(g, ix - ir * 0.35, iy - ir * 0.4, ir * 0.27, ir * 0.27); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fill();
    g.restore();
    g.strokeStyle = ch.hair; g.lineWidth = f.lidW ?? 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - w, cy + 2); g.quadraticCurveTo(cx - side * 4, cy - up, cx + w, cy + 2); g.stroke();
    if (f.lash) { g.lineWidth = 4; g.beginPath(); g.moveTo(cx + side * w * 0.95, cy - 2); g.lineTo(cx + side * (w + 10), cy - 10); g.stroke(); }
  }
  // mouth shapes: 'rest' | 'smile' | 'grin' | 'open' | 'shout' | 'oh' | 'grit' | 'frown' | 'mm' (and a 0–1 'open' amount for speech)
  function mouth(g, cy, f, ch, w0 = 34) {
    const m = f.mouth || 'rest', lipC = ch.lips || '#7d463b', dark = '#3b0f14';
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (m === 'rest' || m === 'smile' || m === 'frown' || m === 'mm') {
      const sm2 = m === 'smile' ? 1 : m === 'frown' ? -0.8 : 0, w = m === 'mm' ? w0 * 0.6 : w0;
      g.strokeStyle = '#4a2018'; g.lineWidth = 5; g.beginPath(); g.moveTo(-w, cy - sm2 * 8); g.quadraticCurveTo(0, cy + sm2 * 14 + 2, w, cy - sm2 * 8); g.stroke();
      return;
    }
    const sh = { open: [0.75, 0.9], shout: [1.0, 1.25], oh: [0.42, 0.62], grin: [1.05, 0.62], grit: [0.95, 0.42] }[m] || [0.8, 0.9];
    const w = w0 * sh[0] * (f.mw ?? 1), h = w0 * sh[1] * (f.mh ?? 1), top = m === 'grin' ? -h * 0.15 : -h * 0.35;
    const path = () => {
      g.beginPath();
      if (m === 'grin') { g.moveTo(-w, cy - 6); g.quadraticCurveTo(0, cy + 2, w, cy - 6); g.quadraticCurveTo(w * 0.8, cy + h * 1.2, 0, cy + h * 1.15); g.quadraticCurveTo(-w * 0.8, cy + h * 1.2, -w, cy - 6); }
      else if (m === 'grit') { g.roundRect(-w, cy - h * 0.5, w * 2, h, h * 0.4); }
      else { g.ellipse(0, cy + h * 0.15, w, h * 0.62, 0, 0, TAU); }
      g.closePath();
    };
    g.save(); path(); g.fillStyle = dark; g.fill(); path(); g.clip();
    if (m !== 'oh') { g.fillStyle = '#fbf6ea'; g.fillRect(-w, cy + top - 40, w * 2, 40 + (m === 'grit' ? h * 0.85 : h * 0.32)); }
    if (m === 'grit') { g.strokeStyle = 'rgba(60,40,30,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w, cy); g.lineTo(w, cy); g.stroke(); }
    if (m === 'shout' || m === 'open' || m === 'grin') { ell(g, 0, cy + h * 0.75, w * 0.62, h * 0.35); g.fillStyle = '#d9606e'; g.fill(); }
    g.restore();
    path(); g.strokeStyle = lipC; g.lineWidth = 4; g.stroke();
  }
  D.eye = eye; D.mouth = mouth;

  // a front head in units where the face is ~300 wide (s scales it); f: { eyes, look, brows, mouth, tilt, blush }
  function headFront(g, ch, x, y, s, f = {}, who = 'friend') {
    g.save(); g.translate(x, y); g.rotate(f.tilt || 0); g.scale(s, s * (1 - 0.06 * (f.bow || 0)));
    const fem = who === 'barista', hw = fem ? 138 : 146, chin = fem ? 178 : 188, bowY = 34 * (f.bow || 0);
    // hair behind the head: the barista's bun sits at the crown, behind
    if (fem) {
      ell(g, 18, -238, 82, 74, 0.2); g.fillStyle = shade(ch.hair, 0.06); g.fill();
      ell(g, 30, -250, 52, 40, 0.3); g.fillStyle = shade(ch.hair, 0.16); g.fill();
    }
    // ears
    for (const k of [-1, 1]) { ell(g, k * (hw + 2), -8, 20, 32, k * 0.1); g.fillStyle = ch.skin; g.fill(); ell(g, k * (hw + 4), -6, 9, 18, k * 0.1); g.fillStyle = ch.skinD; g.fill(); }
    if (fem) for (const k of [-1, 1]) { ell(g, k * (hw + 4), 22, 6, 6); g.fillStyle = '#ffd24a'; g.fill(); }   // small earrings
    const path = () => {
      g.beginPath(); g.moveTo(-hw, -30);
      g.bezierCurveTo(-hw - 4, -200, -92, -232, 0, -232); g.bezierCurveTo(92, -232, hw + 4, -200, hw, -30);
      g.bezierCurveTo(hw + 2, 60, 118, 132, 66, chin - 20); g.bezierCurveTo(44, chin - 4, 22, chin, 0, chin);
      g.bezierCurveTo(-22, chin, -44, chin - 4, -66, chin - 20); g.bezierCurveTo(-118, 132, -hw - 2, 60, -hw, -30); g.closePath();
    };
    path(); g.fillStyle = lg(g, -hw, -200, hw, 220, [0, ch.skinH], [0.5, ch.skin], [1, ch.skinD]); g.fill();
    g.save(); path(); g.clip(); g.fillStyle = rg(g, 0, -20, 130, 290, [0, 'rgba(90,45,25,0)'], [1, 'rgba(90,45,25,0.26)']); g.fillRect(-300, -300, 600, 600); g.restore();
    if (f.blush || fem) { g.fillStyle = 'rgba(230,110,110,0.22)'; ell(g, -84, 64, 30, 16); g.fill(); ell(g, 84, 64, 30, 16); g.fill(); }
    if (f.bump) { ell(g, -70, -196, 30 * f.bump, 22 * f.bump); g.fillStyle = shade(ch.skin, 0.12); g.fill(); g.strokeStyle = 'rgba(120,50,40,0.35)'; g.lineWidth = 3; g.stroke(); }
    g.save(); g.translate(0, bowY);
    // nose
    g.strokeStyle = 'rgba(90,45,25,0.3)'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-10, 14); g.quadraticCurveTo(-18, 46, -4, 52); g.stroke();
    g.fillStyle = 'rgba(90,45,25,0.2)'; ell(g, 0, 56, 22, 7); g.fill();
    // mouth
    mouth(g, 104, f, ch, fem ? 30 : 34);
    // eyes and brows
    const ex = 62, ey = -26, eo = { ew: 30, eh: 16, ir: 13, look: f.look, eyes: f.eyes, lash: fem };
    eye(g, -1, -ex, ey, eo, ch); eye(g, 1, ex, ey, eo, ch);
    const br = f.brows || 'neutral', bt = { neutral: [0, 0], up: [-16, -6], worried: [-12, 10], angry: [6, -12], laugh: [-10, 0] }[br] || [0, 0];
    g.strokeStyle = ch.hair; g.lineCap = 'round'; g.lineWidth = fem ? 8 : 11;
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * (ex - 34), ey - 40 + bt[0] + bt[1] * 0.5); g.quadraticCurveTo(k * (ex + 2), ey - 58 + bt[0], k * (ex + 36), ey - 44 + bt[0] - bt[1] * 0.5); g.stroke(); }
    g.restore();
    // hair in front (a bowed head shows more of the crown)
    if (bowY) { g.save(); g.translate(0, bowY * 0.6); }
    g.fillStyle = ch.hair;
    if (who === 'friend') {         // short wavy hair, a tuft over the brow
      g.beginPath(); g.moveTo(-hw - 6, -24); g.bezierCurveTo(-hw - 18, -150, -110, -262, -10, -262); g.bezierCurveTo(70, -272, 150, -230, hw + 8, -150);
      g.bezierCurveTo(hw + 12, -110, hw + 4, -60, hw, -26); g.bezierCurveTo(hw - 12, -96, 128, -140, 86, -150); g.bezierCurveTo(60, -124, 20, -160, -14, -150);
      g.bezierCurveTo(-36, -126, -84, -142, -98, -148); g.bezierCurveTo(-130, -120, -hw + 8, -80, -hw - 6, -24); g.closePath(); g.fill();
      g.fillStyle = shade(ch.hair, 0.15); ell(g, -40, -214, 50, 16, -0.2); g.fill();
    } else if (who === 'barista') { // a middle parting, swept up and back to the bun
      g.beginPath(); g.moveTo(-hw - 4, -10); g.bezierCurveTo(-hw - 14, -170, -96, -252, 0, -250); g.bezierCurveTo(96, -252, hw + 14, -170, hw + 4, -10);
      g.bezierCurveTo(hw - 10, -100, 108, -178, 8, -196); g.lineTo(0, -184); g.lineTo(-8, -196); g.bezierCurveTo(-108, -178, -hw + 10, -100, -hw - 4, -10); g.closePath(); g.fill();
      g.strokeStyle = shade(ch.hair, 0.2); g.lineWidth = 4; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 20, -196); g.bezierCurveTo(k * 70, -214, k * 110, -180, k * 130, -110); g.stroke(); }
    } else if (who === 'you') {     // short and neat, a side parting
      g.beginPath(); g.moveTo(-hw - 4, -30); g.bezierCurveTo(-hw - 12, -180, -90, -258, 10, -254); g.bezierCurveTo(110, -252, hw + 12, -180, hw + 4, -30);
      g.bezierCurveTo(hw - 10, -118, 120, -166, 60, -178); g.bezierCurveTo(10, -150, -60, -170, -104, -150); g.bezierCurveTo(-130, -120, -hw + 6, -80, -hw - 4, -30); g.closePath(); g.fill();
    }
    if (bowY) g.restore();
    g.restore();
  }
  D.headFront = headFront;

  // a head in profile, facing dir (+1 right, -1 left); same units as headFront
  function headSide(g, ch, x, y, s, f = {}, who = 'friend', dir = 1) {
    g.save(); g.translate(x, y); g.rotate((f.tilt || 0) * dir); g.scale(s * dir, s);
    const fem = who === 'barista';
    if (fem) { ell(g, -110, -200, 74, 68, 0.2); g.fillStyle = ch.hair; g.fill(); }
    const path = () => {
      g.beginPath(); g.moveTo(-120, -40);
      g.bezierCurveTo(-140, -190, -40, -236, 30, -230); g.bezierCurveTo(110, -222, 140, -150, 136, -70);
      g.quadraticCurveTo(138, -40, 150, -8); g.quadraticCurveTo(170, 14, 150, 26);      // the nose
      g.quadraticCurveTo(140, 40, 142, 66); g.quadraticCurveTo(146, 92, 130, 108);          // lips
      g.quadraticCurveTo(128, 146, 96, 168); g.quadraticCurveTo(40, 190, -10, 150);          // chin, jaw
      g.quadraticCurveTo(-90, 110, -120, -40); g.closePath();
    };
    path(); g.fillStyle = lg(g, -120, -200, 150, 180, [0, ch.skinH], [0.55, ch.skin], [1, ch.skinD]); g.fill();
    // ear
    ell(g, -20, -10, 24, 34, 0.1); g.fillStyle = ch.skin; g.fill(); ell(g, -18, -8, 11, 19, 0.1); g.fillStyle = ch.skinD; g.fill();
    // eye (in profile: a wedge), brow, mouth
    const st = f.eyes || 'open';
    if (st === 'closed' || st === 'laugh') { g.strokeStyle = ch.hair; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, -36); g.quadraticCurveTo(88, st === 'laugh' ? -48 : -26, 106, -38); g.stroke(); }
    else {
      const wide = st === 'wide' ? 1.3 : 1;
      g.beginPath(); g.moveTo(74, -34); g.quadraticCurveTo(96, -34 - 22 * wide, 110, -40); g.quadraticCurveTo(100, -22, 74, -34); g.closePath(); g.fillStyle = '#fbf8f0'; g.fill();
      ell(g, 98, -36, 8 * wide, 9 * wide); g.fillStyle = '#0d0907'; g.fill();
      g.strokeStyle = ch.hair; g.lineWidth = 5; g.beginPath(); g.moveTo(74, -34); g.quadraticCurveTo(96, -34 - 22 * wide, 112, -40); g.stroke();
    }
    const br = f.brows || 'neutral', by = { neutral: -72, up: -88, worried: -82, angry: -64, laugh: -82 }[br] ?? -72;
    g.strokeStyle = ch.hair; g.lineWidth = fem ? 8 : 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, by + 4); g.quadraticCurveTo(92, by - 8, 118, by + (br === 'worried' ? 8 : 0)); g.stroke();
    const m = f.mouth || 'rest';
    if (m === 'rest' || m === 'smile' || m === 'frown') { g.strokeStyle = '#4a2018'; g.lineWidth = 5; g.beginPath(); g.moveTo(112, 84 + (m === 'smile' ? -4 : 0)); g.quadraticCurveTo(126, 86, 138, m === 'smile' ? 76 : m === 'frown' ? 92 : 84); g.stroke(); }
    else { const o = { open: 22, shout: 30, oh: 14, grin: 18, grit: 12 }[m] || 20; ell(g, 128, 86, 14, o * 0.7); g.fillStyle = '#3b0f14'; g.fill(); }
    if (f.bump) { ell(g, 40, -226, 26 * f.bump, 20 * f.bump); g.fillStyle = shade(ch.skin, 0.12); g.fill(); }
    // hair
    g.fillStyle = ch.hair;
    if (who === 'friend') {
      g.beginPath(); g.moveTo(-124, -20); g.bezierCurveTo(-150, -200, -30, -268, 60, -248); g.bezierCurveTo(130, -236, 160, -180, 140, -130);
      g.bezierCurveTo(118, -150, 90, -160, 60, -150); g.bezierCurveTo(30, -168, -10, -140, -30, -150); g.bezierCurveTo(-60, -110, -70, -40, -124, -20); g.closePath(); g.fill();
    } else if (who === 'you') {
      g.beginPath(); g.moveTo(-124, -30); g.bezierCurveTo(-146, -200, -20, -262, 70, -244); g.bezierCurveTo(140, -230, 150, -170, 132, -138);
      g.bezierCurveTo(100, -162, 50, -170, 0, -156); g.bezierCurveTo(-40, -120, -70, -60, -124, -30); g.closePath(); g.fill();
    } else if (who === 'barista') {
      g.beginPath(); g.moveTo(-126, -40); g.bezierCurveTo(-146, -200, -20, -258, 70, -240); g.bezierCurveTo(140, -226, 150, -170, 128, -130);
      g.bezierCurveTo(90, -170, 20, -176, -40, -150); g.bezierCurveTo(-80, -120, -90, -70, -126, -40); g.closePath(); g.fill();
    }
    g.restore();
  }
  D.headSide = headSide;

  // ------------------------------------------------------------------ limbs: two-bone IK and a tapered, seamless limb
  // ik(a, target, l1, l2, bend): the joint between a and the end, bending to the side `bend` (+1 / -1, screen sense);
  // the end is pulled in to the limb's reach, so a limb never stretches.
  function ik(a, tgt, l1, l2, bend = 1) {
    let dx = tgt[0] - a[0], dy = tgt[1] - a[1], d = Math.hypot(dx, dy);
    const maxd = (l1 + l2) * 0.999, mind = Math.abs(l1 - l2) * 1.001 + 1e-3;
    const dd = clamp(d, mind, maxd), ux = d > 1e-6 ? dx / d : 1, uy = d > 1e-6 ? dy / d : 0;
    const c = [a[0] + ux * dd, a[1] + uy * dd];
    const cosA = clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1), A = Math.acos(cosA);
    const base = Math.atan2(uy, ux), ang = base - bend * A;
    return { b: [a[0] + Math.cos(ang) * l1, a[1] + Math.sin(ang) * l1], c };
  }
  // a tapered limb through a → b → c: widths w0 at a, w1 at b, w2 at c; drawn as one shape (no seam at the joint)
  function limb(g, a, b, c, w0, w1, w2, fill) {
    const seg = (p, q, wp, wq) => {
      const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      g.moveTo(p[0] + nx * wp / 2, p[1] + ny * wp / 2); g.lineTo(q[0] + nx * wq / 2, q[1] + ny * wq / 2);
      g.lineTo(q[0] - nx * wq / 2, q[1] - ny * wq / 2); g.lineTo(p[0] - nx * wp / 2, p[1] - ny * wp / 2); g.closePath();
    };
    // each part filled on its own: one path with opposite windings left holes (rings) at the joints
    g.fillStyle = fill;
    g.beginPath(); seg(a, b, w0, w1); g.fill();
    g.beginPath(); seg(b, c, w1, w2); g.fill();
    g.beginPath(); g.arc(a[0], a[1], w0 / 2, 0, TAU); g.fill();
    g.beginPath(); g.arc(b[0], b[1], w1 / 2, 0, TAU); g.fill();
    g.beginPath(); g.arc(c[0], c[1], w2 / 2, 0, TAU); g.fill();
  }
  // a part of a limb from a fraction u0 to u1 of its length along a → b → c (sleeves, cuffs, trouser legs)
  function along(a, b, c, u) {
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), d = u * (l1 + l2);
    if (d <= l1) { const k = d / (l1 || 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
    const k = (d - l1) / (l2 || 1); return [lerp(b[0], c[0], k), lerp(b[1], c[1], k)];
  }
  Object.assign(D, { ik, limb, along });

  // ------------------------------------------------------------------ the hand: one design, fixed poses, swapped whole
  // Drawn in a frame where the wrist is at (0, 0) and the hand points along +x; sz = the hand's length in px.
  // thumb: +1 puts the thumb on the +y side (flip for the other hand). Poses: open, fist, grip, point, phone, cup, flat.
  function hand(g, pose, x, y, ang, sz, ch, thumb = 1, o = {}) {
    g.save(); g.translate(x, y); g.rotate(ang); const k = sz / 100; g.scale(k, k * thumb);
    const skin = ch.skin, dk = ch.skinD, hi = ch.skinH;
    const fill = (c) => { g.fillStyle = c; g.fill(); };
    const finger = (x0, y0, len, w, a) => { g.save(); g.translate(x0, y0); g.rotate(a); rr(g, 0, -w / 2, len, w, w / 2); fill(skin); g.restore(); };
    if (pose === 'open' || pose === 'flat') {
      rr(g, 0, -26, 54, 52, 18); fill(skin);
      const spread = pose === 'open' ? 0.12 : 0.03;
      for (let i = 0; i < 4; i++) finger(44, -19 + i * 12.5, i === 0 || i === 3 ? 40 : 46, 12, (i - 1.5) * spread);
      finger(18, 22, 34, 14, 0.75);                                                     // thumb
      g.strokeStyle = 'rgba(90,45,25,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 14); g.quadraticCurveTo(28, 4, 44, 6); g.stroke();
    } else if (pose === 'fist') {
      rr(g, 0, -27, 62, 54, 22); fill(skin);
      for (let i = 0; i < 4; i++) { ell(g, 60, -19 + i * 12.6, 9, 7); fill(hi); }
      g.strokeStyle = 'rgba(90,45,25,0.3)'; g.lineWidth = 2.5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(44, -25 + i * 12.6); g.lineTo(68, -25 + i * 12.6); g.stroke(); }
      rr(g, 16, 12, 44, 15, 7.5); fill(dk); rr(g, 16, 10, 42, 14, 7); fill(skin);       // thumb across
    } else if (pose === 'grip') {          // curled round a bar (a table leg, a door frame) that runs across the fingers
      rr(g, 0, -26, 50, 52, 18); fill(skin);
      for (let i = 0; i < 4; i++) { g.save(); g.translate(46, -19 + i * 12.5); rr(g, -2, -6, 30, 12, 6); fill(skin); rr(g, 18, -6, 12, 12, 6); fill(dk); g.restore(); }
      rr(g, 20, 14, 34, 13, 6.5); fill(hi);                                              // thumb round the near side
    } else if (pose === 'point') {
      rr(g, 0, -27, 58, 54, 20); fill(skin);
      for (let i = 1; i < 4; i++) { ell(g, 56, -19 + i * 12.6, 8.5, 6.5); fill(hi); }
      finger(48, -20, 50, 12, 0);
      rr(g, 16, 12, 40, 14, 7); fill(dk);
    } else if (pose === 'phone') {         // holding a phone: the phone over the palm, the thumb on its face
      rr(g, 0, -26, 52, 52, 18); fill(skin);
      g.save(); g.translate(40, 0); g.rotate(-0.08); rr(g, -8, -36, 62, 92, 10); g.fillStyle = '#20242b'; g.fill(); rr(g, -4, -32, 54, 84, 7); g.fillStyle = o.screen || '#8fd0ff'; g.fill(); g.restore();
      for (let i = 0; i < 3; i++) finger(44, -20 + i * 12, 18, 11, 0.2);
      finger(18, 20, 40, 14, -0.35);
    } else if (pose === 'cup') {           // wrapped round a mug: fingers seen curling over the far side
      rr(g, 0, -26, 50, 52, 18); fill(skin);
      for (let i = 0; i < 4; i++) { rr(g, 40, -21 + i * 12, 30, 11, 5.5); fill(i % 2 ? skin : hi); }
      finger(14, 20, 36, 14, 0.25);
    }
    g.restore();
  }
  D.hand = hand;

  // an arm from a shoulder to a hand target: upper arm, forearm (two bones, never stretched), the sleeve, the hand
  // o: { len (upper arm px), fore (forearm px), w (shoulder width px), bend (+1/-1), pose, thumb, hand (hand length),
  //      sleeve: 'long' (to a cuff at the wrist) | 'short' (half the upper arm) , handAng (offset), skinArm }
  function arm(g, ch, sh, tgt, o) {
    const L1 = o.len, L2 = o.fore ?? o.len * 0.95, J = ik(sh, tgt, L1, L2, o.bend ?? 1);
    const w0 = o.w, w1 = o.w * 0.8, w2 = o.w * 0.62;
    const a = sh, b = J.b, c = J.c;
    if (o.sleeve === 'long') {
      limb(g, a, b, c, w0, w1, w2 * 1.06, ch.top);
      // the cuff
      const cu = along(a, b, c, 0.9);
      limb(g, cu, along(a, b, c, 0.95), c, w2 * 1.1, w2 * 1.1, w2 * 1.08, shade(ch.top, -0.12));
    } else {
      limb(g, a, b, c, w0 * 0.86, w1 * 0.86, w2 * 0.9, ch.skin);
      const s1 = along(a, b, c, o.sleeve === 'short' ? 0.24 : 0.0);
      limb(g, a, s1, s1, w0 * 1.06, w0 * 0.98, w0 * 0.98, ch.top);
    }
    const ang = o.handAbs != null ? o.handAbs : Math.atan2(c[1] - b[1], c[0] - b[0]) + (o.handAng || 0);   // handAbs: the hand's own angle (palms flat on a post)
    if (o.pose !== 'none') hand(g, o.pose || 'open', c[0], c[1], ang, o.hand ?? o.len * 0.62, ch, o.thumb ?? 1, o);
    return { a, b, c, ang };
  }
  // a leg from a hip to a foot target, with the shoe
  function leg(g, ch, hip, tgt, o) {
    const L1 = o.len, L2 = o.shin ?? o.len, J = ik(hip, tgt, L1, L2, o.bend ?? -1);
    const a = hip, b = J.b, c = J.c;
    limb(g, a, b, c, o.w, o.w * 0.82, o.w * 0.64, o.col || ch.legs);
    // the shoe: along the foot's direction (dir +1 toes right)
    const dir = o.dir ?? 1, sl = o.w * 1.35, sh = o.w * 0.62, ang = o.footAng ?? 0;
    g.save(); g.translate(c[0], c[1]); g.rotate(ang);
    rr(g, -sl * 0.28 * (dir > 0 ? 1 : 2.6), -sh * 0.15, sl * 1.3, sh, sh * 0.5); g.fillStyle = ch.shoe; g.fill();
    g.fillStyle = ch.shoeD; rr(g, -sl * 0.28 * (dir > 0 ? 1 : 2.6), sh * 0.55, sl * 1.3, sh * 0.3, sh * 0.15); g.fill();
    g.restore();
    return { a, b, c };
  }
  Object.assign(D, { arm, leg });

  // ------------------------------------------------------------------ props
  // a mug, side on: body w × h at (x, y) = the bottom centre; o: { col, fill (0–1 coffee), slop (−1…1), handle: ±1 }
  function mug(g, x, y, w, h, o = {}) {
    const col = o.col || '#ff6b57';
    g.save(); g.translate(x, y); g.rotate(o.rot || 0);
    const hd = o.handle ?? 1;
    g.lineWidth = w * 0.13; g.strokeStyle = shade(col, -0.18); g.beginPath(); g.ellipse(hd * w * 0.52, -h * 0.5, w * 0.2, h * 0.24, 0, -Math.PI / 2 + (hd < 0 ? Math.PI : 0), Math.PI / 2 + (hd < 0 ? Math.PI : 0), hd < 0); g.stroke();
    rr(g, -w / 2, -h, w, h, w * 0.14); g.fillStyle = lg(g, -w / 2, 0, w / 2, 0, [0, shade(col, 0.16)], [0.6, col], [1, shade(col, -0.2)]); g.fill();
    ell(g, 0, -h, w / 2, w * 0.13); g.fillStyle = shade(col, -0.25); g.fill();
    ell(g, 0, -h + w * 0.03, w * 0.43, w * 0.1); g.fillStyle = '#5a3018'; g.fill();
    if (o.slop) {               // coffee sloshing over the rim
      const s = o.slop, sx = s * w * 0.42;
      g.fillStyle = '#6a3a1c'; g.beginPath(); g.moveTo(sx - w * 0.12, -h); g.quadraticCurveTo(sx + s * w * 0.3, -h - Math.abs(s) * h * 0.55, sx + s * w * 0.32, -h - Math.abs(s) * h * 0.2);
      g.quadraticCurveTo(sx + s * w * 0.16, -h + w * 0.05, sx - w * 0.12, -h); g.fill();
      for (let i = 0; i < 3; i++) { ell(g, sx + s * (w * 0.4 + i * w * 0.14), -h - Math.abs(s) * h * (0.5 + i * 0.16), w * 0.05, w * 0.06); g.fill(); }
    }
    g.restore();
  }
  D.mug = mug;

  // the hanging lamp: a cone shade and a bulb, hanging from its cord at (x, y) (the cord's top), swung by `ang`
  function lamp(g, x, y, len, sz, ang, o = {}) {
    g.save(); g.translate(x, y); g.rotate(ang);
    if (o.cord !== false) { g.strokeStyle = '#2a2420'; g.lineWidth = Math.max(3, sz * 0.04); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.stroke(); }
    g.translate(0, len);
    drawShade(g, sz, o);
    g.restore();
  }
  function drawShade(g, sz, o = {}) {
    if (o.glow !== false) { ell(g, 0, sz * 0.62, sz * 1.3, sz * 0.9); g.fillStyle = rg(g, 0, sz * 0.6, 4, sz * 1.3, [0, 'rgba(255,240,180,0.5)'], [1, 'rgba(255,240,180,0)']); g.fill(); }
    rr(g, -sz * 0.08, -sz * 0.06, sz * 0.16, sz * 0.14, 3); g.fillStyle = '#2a2420'; g.fill();
    ell(g, 0, sz * 0.52, sz * 0.2, sz * 0.2); g.fillStyle = '#fff6c8'; g.fill();          // the bulb
    g.beginPath(); g.moveTo(-sz * 0.16, sz * 0.04); g.lineTo(sz * 0.16, sz * 0.04); g.lineTo(sz * 0.6, sz * 0.5); g.quadraticCurveTo(0, sz * 0.6, -sz * 0.6, sz * 0.5); g.closePath();
    g.fillStyle = lg(g, -sz * 0.6, 0, sz * 0.6, 0, [0, o.col2 || '#ffb21a'], [0.45, o.col || '#ffd23c'], [1, o.col2 || '#f0a010']); g.fill();
    g.strokeStyle = 'rgba(120,70,10,0.35)'; g.lineWidth = 3; g.stroke();
    ell(g, 0, sz * 0.5, sz * 0.6, sz * 0.1); g.fillStyle = 'rgba(255,248,210,0.9)'; g.fill();
  }
  D.lamp = lamp; D.drawShade = drawShade;

  // shards: n pieces thrown from (x, y) at time d (s) after the break, landing on the floor line fy
  function shards(g, x, y, d, fy, seed, o = {}) {
    if (d < 0) return;
    const r = mulberry32(seed), n = o.n || 14;
    for (let i = 0; i < n; i++) {
      const a = (o.a0 ?? -Math.PI) + r() * (o.span ?? Math.PI), v = (o.v0 ?? 300) + r() * (o.v1 ?? 700), sz = (o.s0 ?? 8) + r() * (o.s1 ?? 18), spin = (r() - 0.5) * 14;
      const vx = Math.cos(a) * v, vy = Math.sin(a) * v, gr = 2600;
      // time to land on the floor line
      const tl = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * gr * (fy - y)))) / gr, tt = Math.min(d, tl);
      const px = x + vx * tt * (d > tl ? 1 : 1), py = y + vy * tt + 0.5 * gr * tt * tt;
      const slide = d > tl ? Math.min(d - tl, 0.25) * vx * 0.6 : 0;
      g.save(); g.translate(px + slide, Math.min(py, fy)); g.rotate(spin * tt);
      g.beginPath(); g.moveTo(-sz / 2, sz / 3); g.lineTo(sz / 2, sz / 4); g.lineTo(sz * 0.1, -sz / 2); g.closePath();
      g.fillStyle = o.col || 'rgba(225,240,248,0.85)'; g.fill(); g.strokeStyle = o.edge || 'rgba(255,255,255,0.95)'; g.lineWidth = 2; g.stroke();
      g.restore();
    }
  }
  D.shards = shards;

  // an impact flash: a ring and spikes, for a few frames after t0
  function impact(g, x, y, d, sz, o = {}) {
    if (d < 0 || d > 0.32) return;
    const k = d / 0.32, a = 1 - k;
    g.save(); g.globalAlpha = a; g.strokeStyle = o.col || '#fff6d0'; g.lineCap = 'round';
    g.lineWidth = sz * 0.06 * a + 2; ell(g, x, y, sz * (0.4 + k * 0.9), sz * (0.16 + k * 0.36)); g.stroke();
    const r = mulberry32(o.seed || 3);
    for (let i = 0; i < 10; i++) { const an = -Math.PI + (i + 0.5) * (Math.PI / 10) + (r() - 0.5) * 0.2, r0 = sz * (0.35 + k * 0.5), r1 = r0 + sz * (0.25 + r() * 0.3) * a; g.beginPath(); g.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0 * 0.6); g.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1 * 0.6); g.stroke(); }
    g.restore();
  }
  D.impact = impact;

  // a dust puff
  function dust(g, x, y, d, sz, seed = 1, o = {}) {
    if (d < 0 || d > (o.life || 1.2)) return;
    const k = d / (o.life || 1.2), r = mulberry32(seed);
    for (let i = 0; i < (o.n || 7); i++) {
      const a = -Math.PI * r(), sp = sz * (0.5 + r()), rad = sz * (0.25 + r() * 0.35) * (0.5 + k);
      ell(g, x + Math.cos(a) * sp * eOut(k), y + Math.sin(a) * sp * 0.5 * eOut(k), rad, rad * 0.8);
      g.fillStyle = `rgba(${o.c || '235,220,200'},${0.55 * (1 - k)})`; g.fill();
    }
  }
  D.dust = dust;
})();
