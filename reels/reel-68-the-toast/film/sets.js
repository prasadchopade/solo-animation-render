// film/sets.js: reel 68's places and props, cut paper at night: the reception hall (string lights, cream drapes, pink and
// white flowers: no marigold orange, no saffron with green), its tables, the flower wall of the first photo, the gate
// and the road outside, the taxi; the glasses, the lemonade jug, the whisky tray; the camera's screen and the paper tags.
(() => {
  const P = window.PAPER, PE = window.PEOPLE, { clamp, lerp, mulberry32, W, H } = C;
  const TAU = Math.PI * 2;
  const COL = {
    wall0: '#232657', wall1: '#3a2f63', floor: '#5a3f3a', drape: '#f1e4cf', drape2: '#e6c9c0', bulb: '#ffd9a0',
    pink: '#ea9bb4', rose: '#c9456f', white: '#fbf3ea', leaf: '#7c8f7a', cloth: '#f4efe6', gold: '#d8b25a',
    night: '#0f1430', road: '#2a2c36', taxiY: '#f2c230', taxiB: '#1f1f24', ink: '#1b1a2e', tag: '#fffaf0',
  };

  // ---------------------------------------------------------------- the hall
  function wall(g, x0, y0, w, h, warm = 0) {
    const gr = g.createLinearGradient(0, y0, 0, y0 + h);
    gr.addColorStop(0, COL.wall0); gr.addColorStop(0.7, COL.wall1); gr.addColorStop(1, '#4a3354');
    g.fillStyle = gr; g.fillRect(x0, y0, w, h);
    if (warm) { g.fillStyle = `rgba(255, 190, 120, ${0.08 * warm})`; g.fillRect(x0, y0, w, h); }
  }
  // a string of bulbs on a catenary from (x0, y0) to (x1, y1), sag s; bulbs glow and breathe a little
  function lights(g, t, x0, y0, x1, y1, sag, n, seed = 1, o = {}) {
    const pts = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([lerp(x0, x1, u), lerp(y0, y1, u) + sag * 4 * u * (1 - u)]); }
    g.strokeStyle = 'rgba(30, 26, 40, 0.8)'; g.lineWidth = o.wire ?? 2; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    const r = mulberry32(seed * 97 + 3), on = o.on ?? 1;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + sag * 4 * u * (1 - u) + 6;
      const tw = 0.8 + 0.2 * Math.sin(t * (1.3 + r() * 1.5) + r() * 6);
      const lit = typeof on === 'function' ? on(i, n) : on;
      const br = (o.r ?? 5) * (o.k ?? 1);
      g.fillStyle = lit > 0.5 ? '#fff0cc' : '#6b5a4a'; g.beginPath(); g.arc(x, y, br, 0, TAU); g.fill();
      if (lit > 0.01) P.glow(g, x, y, br * 7 * tw, `rgba(255, 196, 120, ${0.38 * lit})`, 1);
    }
  }
  function drapes(g, x0, x1, y, depth, seed = 3) {
    const n = Math.max(2, Math.round((x1 - x0) / 300));
    for (let i = 0; i < n; i++) {
      const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n);
      const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([lerp(a, b, u), y + depth * Math.sin(u * Math.PI)]); }
      P.strip(g, pts, 46, seed + i, 0.12, 0.5); P.paint(g, i % 2 ? COL.drape : COL.drape2, { lift: 4, edge: 0.5, seed: 12 });
      g.strokeStyle = 'rgba(150, 120, 100, 0.18)'; g.lineWidth = 2;
      for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(a + 20, y + k * 6); g.quadraticCurveTo((a + b) / 2, y + depth + k * 8, b - 20, y + k * 6); g.stroke(); }
    }
  }
  // a hanging string of paper flowers
  function garland(g, x, y, len, seed = 5, s = 1) {
    g.strokeStyle = 'rgba(40, 30, 40, 0.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + len); g.stroke();
    const r = mulberry32(seed * 31 + 7);
    for (let yy = y + 14 * s; yy < y + len; yy += 26 * s) {
      const c = r() < 0.5 ? COL.pink : r() < 0.7 ? COL.white : COL.rose;
      flower(g, x + (r() - 0.5) * 6, yy, 11 * s, c, seed + yy);
    }
  }
  function flower(g, x, y, R, c, seed) {
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU + seed * 0.3;
      P.blob(g, x + Math.cos(a) * R * 0.55, y + Math.sin(a) * R * 0.55, R * 0.52, R * 0.36, a, seed + k, 0.08);
      P.paint(g, c, { lift: 1.2, edge: 0.4, tex: 0.4 });
    }
    g.fillStyle = '#f2d27a'; g.beginPath(); g.arc(x, y, R * 0.24, 0, TAU); g.fill();
  }
  // the flower wall behind the first photo: dense rows of paper flowers, a few muted leaves
  function flowerWall(g, x0, y0, w, h, seed = 7) {
    g.fillStyle = '#7a2f4f'; g.fillRect(x0, y0, w, h);
    const r = mulberry32(seed);
    for (let y = y0 + 10; y < y0 + h; y += 44) for (let x = x0 + ((y / 44) % 2 ? 22 : 0); x < x0 + w + 30; x += 46) {
      const c = [COL.pink, COL.white, COL.rose, '#f6c6d4', COL.white][Math.floor(r() * 5)];
      if (r() < 0.12) { P.blob(g, x + 10, y + 12, 16, 7, r() * TAU, seed + x + y, 0.1); P.paint(g, COL.leaf, { lift: 1, edge: 0.2 }); }
      flower(g, x + (r() - 0.5) * 10, y + (r() - 0.5) * 10, 24 + r() * 8, c, Math.floor(x * 7 + y));
    }
  }
  // a round table seen from the front at its height: a cloth to the floor, the top as a pale band
  function table(g, x, y, w, seed = 9, items = true) {
    P.blob(g, x, y, w / 2, w * 0.09, 0, seed, 0.02); P.paint(g, COL.cloth, { lift: 3, edge: 0.6, seed: 14 });
    g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2 + 10, y + w * 0.62); g.quadraticCurveTo(x, y + w * 0.68, x + w / 2 - 10, y + w * 0.62); g.lineTo(x + w / 2, y); g.closePath();
    P.paint(g, '#ebe3d6', { lift: 3, edge: 0.4, seed: 15 });
    g.strokeStyle = 'rgba(140, 120, 110, 0.18)'; g.lineWidth = 3;
    for (let k = 1; k < 6; k++) { const xx = lerp(x - w / 2 + 14, x + w / 2 - 14, k / 6); g.beginPath(); g.moveTo(xx, y + 10); g.lineTo(xx + (k - 3) * 4, y + w * 0.6); g.stroke(); }
    if (items) { flower(g, x, y - 18, 16, COL.pink, seed + 3); flower(g, x - 18, y - 10, 12, COL.white, seed + 4); flower(g, x + 18, y - 10, 12, COL.rose, seed + 5); }
  }
  // a banquet chair with a white cover and a pink sash, seen from the front
  function chair(g, x, y, s = 1, seed = 11) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.moveTo(-48, -150); g.quadraticCurveTo(0, -176, 48, -150); g.lineTo(52, 40); g.lineTo(-52, 40); g.closePath(); P.paint(g, COL.white, { lift: 3, edge: 0.5, seed: 16 });
    P.strip(g, [[-50, -40], [0, -34], [50, -40]], 20, seed, 0.1); P.paint(g, COL.pink, { lift: 2, edge: 0.4 });
    P.blob(g, 0, -36, 16, 13, 0, seed + 1, 0.08); P.paint(g, COL.rose, { lift: 2, edge: 0.4 });
    g.restore();
  }
  // ---------------------------------------------------------------- glasses, the jug, the tray, the fork
  // a tumbler at (x, y) = the middle of its base; fill 0..1 of lemonade (pale, a lemon slice on the rim); s scale
  function glass(g, x, y, s = 1, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s);
    const hgt = 78, wb = 24, wt = 30;
    if (o.whisky) {
      g.beginPath(); g.moveTo(-wb, 0); g.lineTo(-wt, -hgt * 0.55); g.lineTo(wt, -hgt * 0.55); g.lineTo(wb, 0); g.closePath();
      g.fillStyle = 'rgba(196, 122, 40, 0.85)'; g.fill();
      for (const [ix, iy] of [[-10, -34], [8, -30]]) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(ix - 7, iy - 7, 14, 14); }
      o.lemon = false;
    } else if ((o.fill ?? 0.7) > 0) {
      const f = o.fill ?? 0.7, yy = -hgt * f;
      g.beginPath(); g.moveTo(-wb, 0); g.lineTo(lerp(-wb, -wt, f), yy); g.lineTo(lerp(wb, wt, f), yy); g.lineTo(wb, 0); g.closePath();
      g.fillStyle = 'rgba(246, 236, 170, 0.78)'; g.fill();
      g.fillStyle = 'rgba(255,255,255,0.5)'; for (const [bx, by] of [[-8, -20], [6, -34], [-2, -46], [9, -12]]) { if (-by < hgt * f) { g.beginPath(); g.arc(bx, by, 2.2, 0, TAU); g.fill(); } }
    }
    // the glass itself: a pale outline and a highlight
    g.beginPath(); g.moveTo(-wb, 0); g.lineTo(-wt, -hgt); g.lineTo(wt, -hgt); g.lineTo(wb, 0); g.closePath();
    g.fillStyle = 'rgba(220, 235, 255, 0.18)'; g.fill();
    g.strokeStyle = 'rgba(235, 245, 255, 0.85)'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-wt + 10, -hgt + 8); g.lineTo(-wb + 8, -8); g.stroke();
    if (o.lemon !== false) {                                // a lemon slice on the rim
      g.save(); g.translate(wt - 4, -hgt + 2); g.rotate(0.5);
      g.beginPath(); g.arc(0, 0, 15, Math.PI, 0); g.closePath(); g.fillStyle = '#f5d84a'; g.fill();
      g.beginPath(); g.arc(0, 0, 11, Math.PI, 0); g.closePath(); g.fillStyle = '#fbeea0'; g.fill();
      g.strokeStyle = '#f5d84a'; g.lineWidth = 1.4; for (let k = 1; k < 5; k++) { const a = Math.PI + k * Math.PI / 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); g.stroke(); }
      g.restore();
    }
    g.restore();
  }
  // the jug of lemonade, lemon slices floating
  function jug(g, x, y, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(-50, -70, -36, -130); g.lineTo(-30, -150); g.lineTo(28, -150); g.lineTo(44, -138); g.lineTo(36, -128);
    g.quadraticCurveTo(52, -70, 40, 0); g.closePath();
    g.fillStyle = 'rgba(220, 235, 255, 0.2)'; g.fill();
    g.save(); g.clip(); g.fillStyle = 'rgba(246, 236, 170, 0.82)'; g.fillRect(-60, -112, 120, 120);
    for (const [lx, ly, a] of [[-14, -96, 0.3], [12, -70, -0.5], [-6, -42, 1.1]]) {
      g.save(); g.translate(lx, ly); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 14, 12, 0, 0, TAU); g.fillStyle = '#f5d84a'; g.fill();
      g.beginPath(); g.ellipse(0, 0, 10, 8, 0, 0, TAU); g.fillStyle = '#fbeea0'; g.fill(); g.restore();
    }
    g.restore();
    g.strokeStyle = 'rgba(235, 245, 255, 0.9)'; g.lineWidth = 3.5; g.stroke();
    g.beginPath(); g.moveTo(40, -112); g.quadraticCurveTo(76, -100, 66, -56); g.quadraticCurveTo(60, -36, 42, -34); g.lineWidth = 7; g.strokeStyle = 'rgba(235,245,255,0.75)'; g.stroke();
    g.restore();
  }
  // a waiter's tray of whisky glasses (held flat on a hand)
  function tray(g, x, y, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s);
    for (const gx of [-60, -20, 20, 60]) glass(g, gx, -6, 0.62, { whisky: true });
    P.blob(g, 0, 0, 96, 10, 0, 41, 0.02); P.paint(g, '#c9ced6', { lift: 3, edge: 0.7 });
    g.restore();
  }
  // shards of a broken glass on the floor, and the spilt lemonade with its slice
  function shards(g, x, y, k, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = `rgba(246, 236, 170, ${0.6 * clamp(k * 2)})`; P.blob(g, 0, 0, 90 * clamp(k * 1.5), 16 * clamp(k * 1.5), 0, 55, 0.1); g.fill();
    const r = mulberry32(57);
    for (let i = 0; i < 9; i++) {
      const a = r() * Math.PI - Math.PI, d = (20 + r() * 80) * clamp(k * 1.6), px = Math.cos(a) * d, py = Math.sin(a) * d * 0.3;
      g.save(); g.translate(px, py - 4 * (1 - clamp(k * 3))); g.rotate(r() * TAU);
      g.beginPath(); g.moveTo(-8, -3); g.lineTo(9, -6); g.lineTo(4, 7); g.closePath(); g.fillStyle = 'rgba(225, 240, 255, 0.85)'; g.fill(); g.restore();
    }
    g.save(); g.translate(40 * clamp(k * 1.5), -2); g.rotate(0.3);
    g.beginPath(); g.arc(0, 0, 14, Math.PI, 0); g.closePath(); g.fillStyle = '#f5d84a'; g.fill(); g.restore();
    g.restore();
  }

  // ---------------------------------------------------------------- outside
  function nightSky(g, x0, y0, w, h) {
    const gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#0b1030'); gr.addColorStop(1, '#2a2350');
    g.fillStyle = gr; g.fillRect(x0, y0, w, h);
  }
  // the venue's gate: an arch of drapes and lights, the hall glowing inside
  function gate(g, t, x, y, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s);
    P.glow(g, 0, -260, 520, 'rgba(255, 190, 120, 0.35)', 1);
    for (const side of [-1, 1]) { P.blob(g, side * 250, -230, 34, 240, 0, 61 + side, 0.03); P.paint(g, COL.drape, { lift: 4, edge: 0.5, seed: 12 }); }
    P.strip(g, Array.from({ length: 21 }, (_, i) => [lerp(-284, 284, i / 20), -470 + 50 * Math.sin(i / 20 * Math.PI) * -1]), 60, 63, 0.1); P.paint(g, COL.drape2, { lift: 4, edge: 0.5 });
    lights(g, t, -280, -470, 280, -470, -90, 16, 64, { r: 6 });
    for (const side of [-1, 1]) garland(g, side * 200, -440, 330, 65 + side, 1.2);
    g.restore();
  }
  function road(g, x0, y0, w, h) {
    g.fillStyle = COL.road; g.fillRect(x0, y0, w, h);
    g.fillStyle = '#3a3c48'; g.fillRect(x0, y0, w, 14);
    g.fillStyle = 'rgba(240, 230, 200, 0.35)';
    for (let x = x0; x < x0 + w; x += 140) g.fillRect(x, y0 + h * 0.55, 70, 8);
  }
  // a black-and-yellow taxi, side view, facing the screen's left; door 0..1 open (the rear door)
  function taxi(g, x, y, s = 1, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    // body
    g.beginPath(); g.moveTo(-330, -40); g.quadraticCurveTo(-336, -110, -300, -118); g.lineTo(-200, -126); g.quadraticCurveTo(-150, -214, -60, -218);
    g.lineTo(150, -218); g.quadraticCurveTo(220, -214, 250, -128); g.lineTo(320, -118); g.quadraticCurveTo(340, -100, 336, -40); g.closePath();
    P.paint(g, COL.taxiB, { lift: 5, edge: 0.35, seed: 21 });
    g.beginPath(); g.moveTo(-150, -212); g.quadraticCurveTo(-60, -232, 150, -224); g.quadraticCurveTo(210, -220, 236, -150); g.lineTo(-176, -150); g.closePath();
    P.paint(g, COL.taxiY, { lift: 3, edge: 0.45, seed: 22 });
    // windows
    for (const [a, b] of [[-150, 30], [50, 214]]) { g.beginPath(); g.moveTo(a + 10, -200); g.lineTo(b - 14, -200); g.lineTo(b - 2, -154); g.lineTo(a - 6, -154); g.closePath(); g.fillStyle = '#4b5570'; g.fill(); }
    // wheels
    for (const wx of [-210, 210]) { P.blob(g, wx, -30, 52, 52, 0, 23 + wx, 0.02); P.paint(g, '#121216', { lift: 4, edge: 0.2 }); g.fillStyle = '#9aa0aa'; g.beginPath(); g.arc(wx, -30, 20, 0, TAU); g.fill(); }
    // lights: the head lamp at the front (screen left), the tail lamp red at the back
    g.fillStyle = '#fff2c4'; g.beginPath(); g.arc(-322, -86, 12, 0, TAU); g.fill();
    g.fillStyle = '#ff3b30'; g.fillRect(318, -96, 16, 26);
    if (o.tail) P.glow(g, 330, -84, 90 * o.tail, 'rgba(255, 50, 40, 0.8)', 1);
    // the rear door, swinging open toward us
    const d = o.door || 0;
    if (d > 0.01) {
      g.save(); g.translate(50, -60); g.scale(1 - 0.55 * d, 1);
      g.beginPath(); g.rect(0, -150, 164, 150); P.paint(g, COL.taxiB, { lift: 4 + 6 * d, edge: 0.4 }); g.restore();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- the camera's screen and the paper tags
  // your camera's back screen: a dark rounded frame, focus brackets (on a target box, or none), a timestamp
  function lcd(g, o = {}) {
    const m = o.m ?? 34, r = 46, x0 = m, y0 = m, x1 = W - m, y1 = H - m;
    g.save();
    g.beginPath(); g.rect(0, 0, W, H); g.moveTo(x0 + r, y0); g.arcTo(x1, y0, x1, y1, r); g.arcTo(x1, y1, x0, y1, r); g.arcTo(x0, y1, x0, y0, r); g.arcTo(x0, y0, x1, y0, r); g.closePath();
    g.fillStyle = '#0d0e12'; g.fill('evenodd');
    g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x1, y0, x1, y1, r); g.arcTo(x1, y1, x0, y1, r); g.arcTo(x0, y1, x0, y0, r); g.arcTo(x0, y0, x1, y0, r); g.stroke();
    if (o.box) {                                              // focus brackets
      const [bx, by, bw, bh] = o.box, L = 34, a = o.boxA ?? 1;
      g.strokeStyle = `rgba(255, 255, 255, ${0.9 * a})`; g.lineWidth = 4; g.lineCap = 'square';
      for (const [cx, cy, sx, sy] of [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]]) {
        g.beginPath(); g.moveTo(cx, cy + sy * L); g.lineTo(cx, cy); g.lineTo(cx + sx * L, cy); g.stroke();
      }
    }
    if (o.stamp) {                                            // the timestamp, inside the safe area
      g.font = '700 40px Mono'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round';
      g.lineWidth = 7; g.strokeStyle = 'rgba(14, 12, 24, 0.78)'; g.strokeText(o.stamp, 92, 1500);   // a dark edge: it reads on pale cloth
      g.fillStyle = 'rgba(255, 238, 200, 0.97)'; g.fillText(o.stamp, 92, 1500);
    }
    g.restore();
  }
  // a torn strip of white paper with words on it (centred at x, y); k 0..1 = how far it has landed (it drops in)
  function tag(g, text, x, y, size = 64, o = {}) {
    const k = o.k ?? 1; if (k <= 0) return;
    g.save();
    g.font = `700 condensed ${size}px Bahn`; const tw = g.measureText(text).width, w = tw + size * 0.9, h = size * 1.22;
    const up = 1 - P.outBack(k, 1.3);
    g.translate(x, y - 40 * up); g.rotate((o.rot ?? -0.02) + 0.06 * up);
    g.globalAlpha *= clamp(k * 4);
    const pts = []; for (let i = 0; i <= 18; i++) pts.push([lerp(-w / 2, w / 2, i / 18), 1.5 * Math.sin(i * 0.9)]);
    P.strip(g, pts, h, o.seed ?? 61, 0.05); P.paint(g, o.bg || COL.tag, { lift: 5 + 10 * up, edge: 0.6, seed: 3 });
    g.fillStyle = o.color || COL.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 0, size * 0.06);
    g.restore();
    return { w, h };
  }

  window.SETS = { COL, wall, lights, drapes, garland, flower, flowerWall, table, chair, glass, jug, tray, shards, nightSky, gate, road, taxi, lcd, tag };
})();
