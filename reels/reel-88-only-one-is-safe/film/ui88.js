// ui88.js — reel 88's words and marks: the paper strip, the stopwatch, the number tags, speech bubbles, labels, the dotted
// outlines where people stood, and the green tick. Drawn on the screen (after the camera), so their sizes hold.
(() => {
  const { TAU, clamp, lerp, rr, ell, poly } = window.WD;
  const INK = '#151a24';
  const DISP = (px) => `700 condensed ${px}px Bahn`;  // Barlow Condensed Bold (film/index.html's 'Bahn' at 75 % stretch)
  const SEMI = (px) => `700 semi-condensed ${px}px Bahn`;

  // a white paper strip with a dark line of type; returns its box. o: { x, y, size, rot, pad }
  function strip(g, text, o) {
    const size = o.size || 104, pad = o.pad ?? 0.22 * size;
    g.save(); g.font = DISP(size); g.textBaseline = 'alphabetic';
    const w = g.measureText(text).width, h = size * 0.98;
    g.translate(o.x, o.y); g.rotate(o.rot || 0);
    if (o.scaleY != null) g.scale(1, o.scaleY);
    g.fillStyle = 'rgba(0,0,0,0.22)'; rr(g, 6, 8, w + pad * 2, h + pad * 0.9, 6); g.fill();
    g.fillStyle = o.bg || '#ffffff'; rr(g, 0, 0, w + pad * 2, h + pad * 0.9, 6); g.fill();
    g.fillStyle = o.color || INK; g.fillText(text, pad, h * 0.86 + pad * 0.25);
    g.restore();
    return { x: o.x, y: o.y, w: w + pad * 2, h: h + pad * 0.9 };
  }
  function measure(g, text, size, font = DISP) { g.save(); g.font = font(size); const w = g.measureText(text).width; g.restore(); return w; }

  // the stopwatch: k = 1 full → 0 empty, the wedge draining clockwise with its hand; pulse = a thump scale
  function stopwatch(g, x, y, R, k, o = {}) {
    g.save(); g.translate(x, y); const s = 1 + (o.pulse || 0) * 0.08; g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,0.25)'; ell(g, 5, 7, R + 8, R + 8); g.fill();
    // the crown and the side button
    g.fillStyle = '#ffffff'; rr(g, -11, -R - 22, 22, 16, 4); g.fill(); rr(g, -16, -R - 28, 32, 9, 4); g.fill();
    g.save(); g.rotate(0.78); rr(g, -6, -R - 14, 12, 12, 3); g.fill(); g.restore();
    g.fillStyle = INK; ell(g, 0, 0, R + 8, R + 8); g.fill();
    g.fillStyle = '#ffffff'; ell(g, 0, 0, R, R); g.fill();
    // the time left: the wedge from the hand clockwise round to twelve
    const a0 = -Math.PI / 2 + (1 - k) * TAU;
    if (k > 0.001) {
      g.fillStyle = o.color || (k < 0.3 ? '#ff4d3a' : '#ffc928');
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R - 6, a0, -Math.PI / 2 + TAU, false); g.closePath(); g.fill();
    }
    // ticks
    g.strokeStyle = INK; g.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.beginPath(); g.moveTo(Math.cos(a) * (R - 4), Math.sin(a) * (R - 4)); g.lineTo(Math.cos(a) * (R - 12), Math.sin(a) * (R - 12)); g.stroke(); }
    // the hand
    g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * (R - 10), Math.sin(a0) * (R - 10)); g.stroke();
    g.fillStyle = INK; ell(g, 0, 0, 7, 7); g.fill();
    g.restore();
  }

  // a number tag: a white disc with its number; o.tick: 0..1 a green tick lands on it
  function tag(g, x, y, n, o = {}) {
    const r = o.r || 34, s = o.s ?? 1;
    if (s <= 0.01) return;
    g.save(); g.translate(x, y); g.scale(s, s);
    if (o.alpha != null) g.globalAlpha *= o.alpha;
    g.fillStyle = 'rgba(0,0,0,0.25)'; ell(g, 3, 4, r, r); g.fill();
    g.fillStyle = o.bg || '#ffffff'; ell(g, 0, 0, r, r); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; ell(g, 0, 0, r - 2, r - 2); g.stroke();
    g.fillStyle = INK; g.font = DISP(r * 1.42); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, r * 0.08);
    const tk = o.tick || 0;
    if (tk > 0) {
      const ts = 0.6 + 0.4 * Math.min(1, tk * 1.4) + (tk < 1 ? Math.sin(tk * Math.PI) * 0.15 : 0);
      g.save(); g.translate(r * 0.72, -r * 0.62); g.scale(ts, ts);
      g.fillStyle = '#21b35a'; ell(g, 0, 0, r * 0.56, r * 0.56); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = r * 0.14; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(-r * 0.24, 0); g.lineTo(-r * 0.06, r * 0.2); g.lineTo(r * 0.28, -r * 0.2); g.stroke();
      g.restore();
    }
    g.restore();
  }

  // a speech bubble: a rounded box with a tail to (tx, ty); text in upper case, wrapped to maxW. k = 0..1 pop-in.
  function bubble(g, text, x, y, tx, ty, o = {}) {
    const k = o.k ?? 1; if (k <= 0) return null;
    const size = o.size || 46, maxW = o.maxW || 520, pad = 22;
    g.save(); g.font = DISP(size);
    const words = text.split(' '), lines = []; let cur = '';
    for (const w of words) { const tryL = cur ? cur + ' ' + w : w; if (g.measureText(tryL).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tryL; }
    if (cur) lines.push(cur);
    const bw = Math.max(...lines.map((l) => g.measureText(l).width)) + pad * 2, bh = lines.length * size * 1.02 + pad * 1.3;
    const bx = x - bw / 2, by = y - bh / 2;
    const s = k < 1 ? 0.6 + 0.4 * k + Math.sin(k * Math.PI) * 0.12 : 1;
    g.translate(x, y); g.scale(s, s); g.translate(-x, -y);
    g.globalAlpha *= clamp(k * 3);
    // the tail
    const cx = clamp(tx, bx + 30, bx + bw - 30), cy = ty < by ? by : by + bh;
    g.fillStyle = 'rgba(0,0,0,0.2)'; rr(g, bx + 5, by + 6, bw, bh, 22); g.fill();
    g.fillStyle = o.bg || '#ffffff';
    g.beginPath(); g.moveTo(cx - 18, cy); g.lineTo(tx, ty); g.lineTo(cx + 18, cy); g.closePath(); g.fill();
    rr(g, bx, by, bw, bh, 22); g.fill();
    g.fillStyle = o.color || INK; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    lines.forEach((l, i) => g.fillText(l, x, by + pad * 0.62 + size * 0.86 + i * size * 1.02));
    g.restore();
    return { x: bx, y: by, w: bw, h: bh };
  }

  // a label chip: yellow with dark type, a leader line to (lx, ly) if given
  function label(g, text, x, y, o = {}) {
    const k = o.k ?? 1; if (k <= 0) return null;
    const size = o.size || 44, pad = 16;
    g.save(); g.font = DISP(size);
    const w = g.measureText(text).width + pad * 2, h = size * 1.05 + 10;
    const bx = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x, by = y - h / 2;
    g.globalAlpha *= clamp(k * 4);
    if (o.lx != null) {
      g.strokeStyle = o.line || '#ffe45c'; g.lineWidth = 5; g.lineCap = 'round';
      const ax = clamp(o.lx, bx, bx + w), ay = o.ly < by ? by : o.ly > by + h ? by + h : by + h / 2;
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(o.lx, o.ly); g.stroke();
      g.fillStyle = o.line || '#ffe45c'; ell(g, o.lx, o.ly, 7, 7); g.fill();
    }
    g.fillStyle = 'rgba(0,0,0,0.25)'; rr(g, bx + 4, by + 5, w, h, 10); g.fill();
    g.fillStyle = o.bg || '#ffe45c'; rr(g, bx, by, w, h, 10); g.fill();
    g.fillStyle = o.color || INK; g.textBaseline = 'middle'; g.fillText(text, bx + pad, by + h / 2 + size * 0.05);
    g.restore();
    return { x: bx, y: by, w, h };
  }

  // a dotted outline of a person where they stood (standing, sitting or crouched), in world units; hot = 0..1 lit red
  function ghostOutline(g, x, y, u, kind, o = {}) {
    const a = o.a ?? 1; if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.lineWidth = 3.2 * (o.lw || 1); g.setLineDash([7, 7]); g.lineCap = 'round';
    const hot = o.hot || 0;
    g.strokeStyle = hot > 0 ? `rgb(255,${Math.round(lerp(255, 80, hot))},${Math.round(lerp(255, 60, hot))})` : 'rgba(255,255,255,0.95)';
    if (hot > 0) { g.shadowColor = 'rgba(255,90,60,0.9)'; g.shadowBlur = 18 * hot; }
    g.beginPath();
    if (kind === 'stand') {
      g.ellipse(x, y - 80 * u, 8.4 * u, 9.4 * u, 0, 0, TAU);
      g.moveTo(x - 12 * u, y - 64 * u); g.lineTo(x + 12 * u, y - 64 * u); g.lineTo(x + 10 * u, y - 34 * u); g.lineTo(x + 6 * u, y + 8 * u);
      g.moveTo(x - 12 * u, y - 64 * u); g.lineTo(x - 10 * u, y - 34 * u); g.lineTo(x - 6 * u, y + 8 * u);
      g.moveTo(x - 4 * u, y - 34 * u); g.lineTo(x - 4 * u, y + 8 * u); g.moveTo(x + 4 * u, y - 34 * u); g.lineTo(x + 4 * u, y + 8 * u);
    } else if (kind === 'sit') {
      g.ellipse(x, y - 50 * u, 8.4 * u, 9.4 * u, 0, 0, TAU);
      g.moveTo(x - 12 * u, y - 34 * u); g.lineTo(x + 12 * u, y - 34 * u); g.lineTo(x + 10 * u, y - 4 * u); g.lineTo(x - 10 * u, y - 4 * u); g.closePath();
    } else if (kind === 'crouch') {
      g.ellipse(x, y - 34 * u, 8.0 * u, 8.8 * u, 0, 0, TAU);
      g.moveTo(x - 13 * u, y - 26 * u); g.quadraticCurveTo(x - 17 * u, y - 4 * u, x - 6 * u, y); g.lineTo(x + 6 * u, y); g.quadraticCurveTo(x + 17 * u, y - 4 * u, x + 13 * u, y - 26 * u);
    }
    g.stroke(); g.restore();
  }

  window.UI88 = { INK, DISP, SEMI, strip, measure, stopwatch, tag, bubble, label, ghostOutline };
})();
