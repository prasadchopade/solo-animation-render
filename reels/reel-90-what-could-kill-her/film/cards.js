// cards.js: the labels, the what-if diagram, the stopwatch, the honey card, the hospital sign, and your POV hands.
// Pure functions of their arguments.
(() => {
  const C = window.C, R = window.ROOM, KD = window.KID;
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2;
  const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const INK = '#1b2430', RED = '#e8382b';

  // ------------------------------------------------------------------ the safe zones (top 269, right 950, bottom 1536), checked by tools/safe_scan.mjs
  window.SAFE_HITS = window.SAFE_HITS || [];
  function safe(g, name, x0, y0, x1, y1) {
    if (!window.SAFE_ON) return;
    const m = g.getTransform();
    const xs = [], ys = [];
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f); }
    const top = Math.min(...ys), bot = Math.max(...ys), right = Math.max(...xs), left = Math.min(...xs);
    if (top < 269 || bot > 1536 || right > 950 || left < 40) window.SAFE_HITS.push({ s: name, top: Math.round(top), bot: Math.round(bot), right: Math.round(right), left: Math.round(left) });
  }

  // ------------------------------------------------------------------ text helpers
  function font(g, size, w = 700, stretch = 'condensed') { g.font = `${w} ${stretch} ${size}px Bahn`; }
  // a white label with dark text; a = 0..1 (pops in over its first 0.12 s, set by the caller)
  function label(g, lines, x, y, o = {}) {
    const size = o.size || 64, pad = o.pad ?? 18, lh = size * 1.02, a = o.a ?? 1;
    if (a <= 0.001) return null;
    g.save(); g.globalAlpha *= clamp(a * 3);
    const s = lerp(0.86, 1, easeOut(a));
    let w = 0;
    lines.forEach((ln) => { font(g, ln.size || size, ln.w || 700, ln.stretch || 'condensed'); w = Math.max(w, g.measureText(ln.t).width); });
    const h = lines.reduce((acc, ln) => acc + (ln.size || size) * 1.02, 0) + pad * 1.3;
    const bw = w + pad * 2;
    const ax = o.align === 'center' ? x - bw / 2 : o.align === 'right' ? x - bw : x;
    g.translate(ax + bw / 2, y + h / 2); g.scale(s, s); g.translate(-(ax + bw / 2), -(y + h / 2));
    safe(g, lines.map((l) => l.t).join(' / '), ax, y, ax + bw, y + h);
    g.fillStyle = 'rgba(0,0,0,0.16)'; R.rr(g, ax + 5, y + 7, bw, h, 14); g.fill();
    g.fillStyle = o.bg || '#ffffff'; R.rr(g, ax, y, bw, h, 14); g.fill();
    let yy = y + pad * 0.55;
    lines.forEach((ln) => {
      const sz = ln.size || size; font(g, sz, ln.w || 700, ln.stretch || 'condensed');
      g.fillStyle = ln.c || INK; g.textBaseline = 'top'; g.textAlign = 'left';
      g.fillText(ln.t, ax + pad, yy + sz * 0.06);
      yy += sz * 1.02;
    });
    g.restore();
    return { x: ax, y, w: bw, h };
  }
  // a header strip across the top (what-if headers): full width, on its first frame at full strength
  function header(g, text, y = 300, o = {}) {
    g.save();
    font(g, o.size || 66);
    const w = g.measureText(text).width + 52;
    const x = o.x ?? 60;
    safe(g, text, x, y, x + w, y + (o.size || 66) * 1.1 + 18);
    g.fillStyle = o.bg || '#203a66'; R.rr(g, x, y, w, (o.size || 66) * 1.1 + 18, 14); g.fill();
    g.fillStyle = '#ffffff'; g.textBaseline = 'top'; g.fillText(text, x + 26, y + 12);
    g.restore();
  }

  // ------------------------------------------------------------------ the stopwatch (its hand runs clockwise)
  function stopwatch(g, cx, cy, r, u, o = {}) {
    g.save();
    safe(g, 'stopwatch', cx - r - 6, cy - r - r * 0.38, cx + r + 6, cy + r + 6);
    g.fillStyle = INK; R.rr(g, cx - r * 0.2, cy - r - r * 0.38, r * 0.4, r * 0.28, 4); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.arc(cx + 5, cy + 7, r + 6, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, r + 6, 0, TAU); g.fill();
    if (o.fillTo) {   // a sector that grows clockwise (elapsed time)
      g.fillStyle = o.fillCol || RED; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r - 4, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(u)); g.closePath(); g.fill();
    } else if (u < 1) {   // what's left shrinks clockwise
      g.fillStyle = RED; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r - 4, -Math.PI / 2 + u * TAU, -Math.PI / 2 + TAU); g.closePath(); g.fill();
    }
    g.strokeStyle = INK; g.lineWidth = Math.max(4, r * 0.1); g.beginPath(); g.arc(cx, cy, r + 3, 0, TAU); g.stroke();
    // ticks
    g.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2)); g.lineTo(cx + Math.cos(a) * (r - 9), cy + Math.sin(a) * (r - 9)); g.stroke(); }
    const a = -Math.PI / 2 + (o.handTurns ?? u) * TAU;
    g.lineWidth = Math.max(4, r * 0.09); g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12)); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(cx, cy, Math.max(5, r * 0.1), 0, TAU); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ the throat diagram: a faceless child's head and chest in profile
  // u: 0..1 how far the disc has slid; burn: 0..1 the burn's size; honey: 0..1 honey coating; spark: time for the sparks
  function diagram(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    // card
    g.fillStyle = 'rgba(0,0,0,0.12)'; R.rr(g, -276, -330, 560, 680, 34); g.fill();
    g.fillStyle = '#eef6ff'; R.rr(g, -280, -336, 560, 680, 34); g.fill();
    // the silhouette (no face): a toddler's round head, a small nose and chin, a short neck, the shoulders
    g.fillStyle = '#cfe2f6';
    g.beginPath();
    g.moveTo(-170, 344); g.lineTo(-170, 200);
    g.bezierCurveTo(-170, 150, -120, 120, -110, 80);
    g.bezierCurveTo(-150, 40, -175, -40, -170, -110);
    g.bezierCurveTo(-160, -250, -20, -300, 70, -250);
    g.bezierCurveTo(130, -215, 150, -160, 138, -112);
    g.bezierCurveTo(158, -100, 160, -80, 140, -72);
    g.bezierCurveTo(146, -60, 140, -50, 132, -46);
    g.bezierCurveTo(140, -36, 134, -26, 124, -22);
    g.bezierCurveTo(124, -4, 106, 8, 84, 10);
    g.bezierCurveTo(72, 30, 66, 60, 68, 104);
    g.bezierCurveTo(130, 120, 200, 150, 226, 230);
    g.lineTo(226, 344); g.closePath(); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.stroke();
    // the food pipe: from the back of the mouth down the neck into the chest
    const path = [[96, -40], [56, -30], [24, 0], [10, 50], [8, 110], [10, 180], [14, 260], [16, 334]];
    g.strokeStyle = '#f39ab0'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 40;
    g.beginPath(); path.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
    g.strokeStyle = '#ffc2d0'; g.lineWidth = 22;
    g.beginPath(); path.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
    // the burn: a red-orange ring on the pipe's wall round the disc's resting place
    const rest = [9, 146];
    if ((o.burn || 0) > 0) {
      const b = clamp(o.burn);
      const gr = g.createRadialGradient(rest[0], rest[1], 6, rest[0], rest[1], 30 + 46 * b);
      gr.addColorStop(0, `rgba(226,46,30,${0.85 * b + 0.1})`); gr.addColorStop(0.6, `rgba(255,110,40,${0.55 * b})`); gr.addColorStop(1, 'rgba(255,110,40,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(rest[0], rest[1], 30 + 30 * b, 30 + 52 * b, 0, 0, TAU); g.fill();
    }
    // the disc, sliding down the pipe then stuck (seen edge-on, a little tilted)
    const u = clamp(o.u ?? 1);
    let p = rest;
    if (u < 1) {
      const kk = ease(u) * 4.4, i = Math.min(4, Math.floor(kk)), f = kk - i;
      const a0 = path[i], a1 = path[i + 1];
      p = [lerp(a0[0], a1[0], f), lerp(a0[1], a1[1], f)];
      if (ease(u) > 0.98) p = rest;
    }
    if (o.disc !== false) {
      g.save(); g.translate(p[0], p[1]); g.rotate(-0.25);
      g.fillStyle = '#7d8690'; R.rr(g, -24, -6, 48, 13, 6); g.fill();
      g.fillStyle = '#e8edf2'; R.rr(g, -24, -8, 48, 10, 5); g.fill();
      g.restore();
      // sparks at its edges (the current), on their own clock
      if ((o.spark ?? -1) >= 0 && u >= 1) {
        g.save(); g.strokeStyle = '#fff6a0'; g.lineWidth = 4; g.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const ph = (o.spark * 2.2 + i * 0.27) % 1, ang = i * 1.7 + 0.4, rr0 = 26 + ph * 18;
          if (ph > 0.6) continue;
          const sx = rest[0] + Math.cos(ang) * rr0, sy = rest[1] + Math.sin(ang) * rr0 * 0.7;
          g.globalAlpha = 1 - ph / 0.6;
          g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 6, sy - 5); g.lineTo(sx + 2, sy - 9); g.lineTo(sx + 9, sy - 14); g.stroke();
        }
        g.restore();
      }
      // honey: a golden coat round the disc
      if ((o.honey || 0) > 0) {
        g.save(); g.globalAlpha *= clamp(o.honey);
        g.fillStyle = 'rgba(255,186,40,0.85)'; g.beginPath(); g.ellipse(rest[0], rest[1] - 2, 36, 22, -0.25, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,230,140,0.8)'; g.beginPath(); g.ellipse(rest[0] - 8, rest[1] - 8, 12, 5, -0.25, 0, TAU); g.fill();
        g.restore();
      }
    }
    // the label for the pipe
    if (o.throatLabel) {
      g.save(); g.globalAlpha *= clamp(o.throatLabel);
      font(g, 46); g.fillStyle = INK; g.textBaseline = 'middle'; g.fillText('THROAT', -150, 150); safe(g, 'THROAT', -150, 125, -30, 175);
      g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-22, 150); g.lineTo(-14, 150); g.stroke();
      g.restore();
    }
    g.restore();
  }

  // ------------------------------------------------------------------ a honey jar and a teaspoon
  function honeyJar(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.ellipse(6, 118, 110, 18, 0, 0, TAU); g.fill();
    // jar
    g.fillStyle = '#ffb627'; R.rr(g, -96, -80, 192, 196, 46); g.fill();
    g.fillStyle = '#ffd15c'; R.rr(g, -76, -64, 40, 150, 20); g.fill();
    // lid
    g.fillStyle = '#c9772a'; R.rr(g, -80, -116, 160, 44, 12); g.fill();
    g.fillStyle = '#e08f3a'; R.rr(g, -80, -116, 160, 14, 8); g.fill();
    // label
    g.fillStyle = '#fff6dd'; R.rr(g, -70, -16, 140, 66, 14); g.fill();
    font(g, 46); g.fillStyle = '#9a5a1a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HONEY', 0, 18);
    g.restore();
  }
  function teaspoon(g, x, y, s, rot, full = 1) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.fillStyle = '#d9e0e6'; R.rr(g, 0, -7, 150, 14, 7); g.fill();
    g.fillStyle = '#eef2f5'; g.beginPath(); g.ellipse(-26, 0, 34, 22, 0, 0, TAU); g.fill();
    if (full > 0) { g.fillStyle = `rgba(255,176,30,${0.9 * full})`; g.beginPath(); g.ellipse(-26, 0, 26, 15, 0, 0, TAU); g.fill(); }
    g.restore();
  }

  // ------------------------------------------------------------------ the hospital: a building front with its sign
  function hospital(g, x, y, s, t) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#e9f3fb'; R.rr(g, -300, -260, 600, 520, 18); g.fill();
    g.fillStyle = '#cfe3f3';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { R.rr(g, -250 + c * 130, -200 + r * 110, 90, 70, 8); g.fill(); }
    // the doors
    g.fillStyle = '#8fd0ff'; R.rr(g, -90, 130, 180, 130, 6); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(-3, 130, 6, 130);
    // the sign: an H in a blue square, and the word
    g.fillStyle = '#1f6fd1'; R.rr(g, -270, -330, 120, 120, 14); g.fill();
    font(g, 104); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', -210, -266);
    g.fillStyle = '#ffffff'; R.rr(g, -130, -320, 400, 100, 14); g.fill();
    font(g, 86); g.fillStyle = '#1f6fd1'; g.fillText('HOSPITAL', 70, -266);
    g.restore();
  }

  // ------------------------------------------------------------------ your hand (POV): a forearm in a navy sleeve coming in from a frame corner
  // wr: the wrist (world px); from: where the sleeve leaves the frame; pose: 'open' | 'pinch' | 'hold' | 'flat'; s: scale
  const YOU = { skin: '#e2ae84', skinDk: '#c9946a', sleeve: '#2c3f8f', cuff: '#3a52b0', nail: '#f3d2bd' };
  function yourHand(g, wr, from, pose, s = 1, o = {}) {
    const dx = wr[0] - from[0], dy = wr[1] - from[1], d = Math.hypot(dx, dy) || 1;
    const ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
    const a = Math.atan2(uy, ux);
    // forearm: wide at the frame edge (near the lens), narrower at the wrist (foreshortened)
    const wNear = 92 * s, wWrist = 40 * s;
    const cuffAt = [wr[0] - ux * 26 * s, wr[1] - uy * 26 * s];
    g.save();
    g.fillStyle = YOU.skin;
    g.beginPath();
    g.moveTo(cuffAt[0] + nx * wWrist * 0.52, cuffAt[1] + ny * wWrist * 0.52);
    g.lineTo(wr[0] + nx * wWrist * 0.48, wr[1] + ny * wWrist * 0.48);
    g.lineTo(wr[0] - nx * wWrist * 0.48, wr[1] - ny * wWrist * 0.48);
    g.lineTo(cuffAt[0] - nx * wWrist * 0.52, cuffAt[1] - ny * wWrist * 0.52);
    g.closePath(); g.fill();
    // sleeve
    g.fillStyle = YOU.sleeve; g.beginPath();
    g.moveTo(from[0] + nx * wNear, from[1] + ny * wNear);
    g.lineTo(cuffAt[0] + nx * wWrist * 0.6, cuffAt[1] + ny * wWrist * 0.6);
    g.lineTo(cuffAt[0] - nx * wWrist * 0.6, cuffAt[1] - ny * wWrist * 0.6);
    g.lineTo(from[0] - nx * wNear, from[1] - ny * wNear);
    g.closePath(); g.fill();
    g.strokeStyle = YOU.cuff; g.lineWidth = 9 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cuffAt[0] + nx * wWrist * 0.6, cuffAt[1] + ny * wWrist * 0.6); g.lineTo(cuffAt[0] - nx * wWrist * 0.6, cuffAt[1] - ny * wWrist * 0.6); g.stroke();
    // the hand, a right hand seen from above (back of the hand), thumb on the left side of the direction of travel
    g.translate(wr[0], wr[1]); g.rotate(a); g.scale(s, s);
    const sk = YOU.skin;
    const finger = (bx, by, ang, len, wd) => { KD.seg(g, [bx, by], [bx + Math.cos(ang) * len, by + Math.sin(ang) * len], wd, wd * 0.85, sk); };
    if (pose === 'pinch' || pose === 'hold') {
      KD.elli(g, [22, 0], 26, 22, 0, sk);
      // curled fingers (knuckles)
      for (const yy of [-12, -2, 8, 16]) KD.elli(g, [44, yy], 9, 6, 0, YOU.skinDk);
      for (const yy of [-12, -2, 8, 16]) KD.elli(g, [42, yy - 1], 8, 5, 0, sk);
      finger(20, -20, -0.15, 26, 8);                    // thumb, round to the fingertips
      if (o.holding) o.holding(g);
    } else if (pose === 'flat') {
      KD.elli(g, [24, 0], 28, 23, 0, sk);
      for (const [yy, l] of [[-15, 34], [-5, 40], [5, 38], [15, 30]]) finger(44, yy, 0.02 * yy, l, 7.5);
      finger(16, -22, -0.7, 26, 8);
    } else {   // open, reaching
      KD.elli(g, [22, 0], 26, 22, 0, sk);
      for (const [yy, ang, l] of [[-15, -0.25, 30], [-5, -0.08, 36], [5, 0.06, 34], [15, 0.2, 27]]) finger(42, yy, ang, l, 7.5);
      finger(14, -22, -0.9, 28, 8.5);
    }
    g.restore();
  }

  // your whole arm, foreshortened: the shoulder beyond a bottom corner, the elbow bent out to the side, the forearm up to her
  // side, your hand under her arm (thumb over her chest, fingers round her back). side: -1 your left arm, +1 your right.
  function yourArm(g, sh, el, wr, side, o = {}) {
    const w0 = o.w0 ?? 160, w1 = o.w1 ?? 70, w2 = o.w2 ?? 30;
    const band = (a, b, ra, rb, col) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
      g.fillStyle = col; g.beginPath();
      g.moveTo(a[0] + nx * ra, a[1] + ny * ra); g.lineTo(b[0] + nx * rb, b[1] + ny * rb);
      g.lineTo(b[0] - nx * rb, b[1] - ny * rb); g.lineTo(a[0] - nx * ra, a[1] - ny * ra); g.closePath(); g.fill();
    };
    g.save();
    const fx = wr[0] - el[0], fy = wr[1] - el[1], fd = Math.hypot(fx, fy) || 1, ux = fx / fd, uy = fy / fd;
    const cuff = [wr[0] - ux * 34, wr[1] - uy * 34];
    // the forearm first (it rises from behind the elbow's bulk), with a lit top edge for its roundness
    band(el, cuff, w1 * 0.95, w2 + 4, YOU.sleeve);
    const nx = -uy, ny = ux, lit = -side;                                   // the edge toward the window is lit
    g.strokeStyle = 'rgba(120,150,230,0.55)'; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(el[0] + nx * lit * w1 * 0.7 + ux * 40, el[1] + ny * lit * w1 * 0.7 + uy * 40); g.lineTo(cuff[0] + nx * lit * (w2 + 1), cuff[1] + ny * lit * (w2 + 1)); g.stroke();
    // the upper arm, nearest the lens: wide, a shade darker, coming in from beyond the frame's side
    band(sh, el, w0, w1, '#28397f');
    g.fillStyle = '#28397f'; g.beginPath(); g.arc(el[0], el[1], w1 * 0.96, 0, TAU); g.fill();
    // the fold inside the elbow
    g.strokeStyle = 'rgba(8,14,40,0.45)'; g.lineWidth = 7;
    g.beginPath(); g.arc(el[0], el[1], w1 * 0.62, Math.atan2(uy, ux) + (side < 0 ? 0.5 : -2.3), Math.atan2(uy, ux) + (side < 0 ? 1.9 : -0.9)); g.stroke();
    // cuff and wrist
    band([cuff[0] - ux * 4, cuff[1] - uy * 4], [cuff[0] + ux * 8, cuff[1] + uy * 8], w2 + 8, w2 + 8, YOU.cuff);
    band(cuff, wr, w2 * 0.78, w2 * 0.74, YOU.skin);
    // the hand under her arm: the palm on her side, the thumb toward her middle, the fingers round her back
    g.translate(wr[0], wr[1]); g.rotate(Math.atan2(uy, ux));
    KD.elli(g, [26, 0], 30, 26, 0, YOU.skin);
    KD.elli(g, [44, -side * 4], 14, 20, 0, YOU.skinDk);
    KD.seg(g, [16, side * 20], [38, side * 30], 10, 8.5, YOU.skin);
    g.restore();
  }

  window.CARDS = { yourArm, safe, font, label, header, stopwatch, diagram, honeyJar, teaspoon, hospital, yourHand, YOU, INK, RED, ease, easeOut };
})();
