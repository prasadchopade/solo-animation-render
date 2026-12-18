// room.js: the sunny living room, drawn in screen space at frame 0's camera (1080 x 1920).
// Every function is a pure function of its arguments (t in seconds). No state between frames.
(() => {
  const C = window.C;
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2;

  // ------------------------------------------------------------------ palette (bright, warm, saturated)
  const P = {
    wall: '#a6e8cf', wallLo: '#93dcc0', wallHi: '#bdf0dc', trim: '#fbf8f1', trimSh: '#dcd6c8',
    floor: '#eeb36c', floorDk: '#dc9c55', floorLn: 'rgba(160,96,40,0.22)', sun: 'rgba(255,246,196,0.55)',
    rugO: '#ff8a3d', rugM: '#ffd34d', rugI: '#ffe07a', rugLine: '#fff3c4',
    wood: '#c98a4b', woodDk: '#a66c34', woodLt: '#e0a866',
    sky: '#8fd8ff', skyLo: '#c3ecff', tree: '#59c051', treeDk: '#3f9e3d', cloud: '#ffffff',
    curtain: '#ff9fb3', curtainDk: '#ef7f98',
    tv: '#262a35', tvSc: '#7fd0ff', ink: '#1f2733',
    gate: '#ffffff', gateSh: '#cfd6dc', metal: '#c9d1d8',
    cab: '#7fc3ff', cabDk: '#62a9ea', top: '#f4efe6', board: '#e3b077',
    dog: '#f4b45e', dogDk: '#d98f3b', dogLt: '#ffd391', bed: '#3e6fa8', bedIn: '#5d8fc9',
    plant: '#46b05a', pot: '#ff7a59', mug: '#ffffff', mugBand: '#ff5a5f', tea: '#a3622a',
  };

  // ------------------------------------------------------------------ helpers
  function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
  function ell(g, cx, cy, rx, ry, rot = 0) { g.beginPath(); g.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); }
  function poly(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
  function fill(g, c) { g.fillStyle = c; g.fill(); }
  // a soft contact shadow
  function shadow(g, cx, cy, rx, ry, a = 0.22) {
    g.save();
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
    gr.addColorStop(0, `rgba(90,50,20,${a})`); gr.addColorStop(1, 'rgba(90,50,20,0)');
    g.fillStyle = gr; g.translate(0, 0); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fill();
    g.restore();
  }
  // a sun glint: a four-point star whose size and alpha pulse on its own clock (period, phase); every shiny thing gets one
  function glint(g, x, y, size, t, period, phase) {
    const u = ((t / period + phase) % 1 + 1) % 1;
    const a = Math.pow(Math.max(0, Math.sin(Math.PI * clamp(u / 0.22))), 1.5);   // on for 22 % of the period
    if (a < 0.02) return;
    const s = size * (0.55 + 0.45 * a);
    g.save(); g.translate(x, y); g.globalAlpha *= a;
    g.fillStyle = '#ffffff';
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * TAU, rad = i % 2 === 0 ? s : s * 0.18;
      g.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    g.closePath(); g.fill();
    g.beginPath(); g.arc(0, 0, s * 0.22, 0, TAU); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ layout (screen px at frame 0)
  const L = {
    floorY: 1010, vp: [540, 560],
    win: { x: 440, y: 560, w: 280, h: 320 },
    tv: { x: 776, y: 600, w: 166, h: 96 },
    shelf: { x: 186, y: 668, w: 196 },
    socket: { x: 360, y: 942 },
    gate: { x0: 50, x1: 304, top: 936, bot: 1246 },
    bed: { cx: 690, cy: 1052, rx: 134, ry: 46 },
    counter: { x: 812, top: 896, bot: 1300 },
    rug: { cx: 530, cy: 1335, rx: 345, ry: 128 },
    remote: { x: 700, y: 1330, rot: -0.12 },
    batt: { x: 604, y: 1340 },
  };

  // ------------------------------------------------------------------ the back wall, window, curtains
  function wall(g) {
    const gr = g.createLinearGradient(0, 120, 0, L.floorY);
    gr.addColorStop(0, P.wallHi); gr.addColorStop(0.55, P.wall); gr.addColorStop(1, P.wallLo);
    g.fillStyle = gr; g.fillRect(-400, -200, 1880, L.floorY + 200);
    // crown moulding
    g.fillStyle = P.trim; g.fillRect(-400, 150, 1880, 16);
    g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(-400, 166, 1880, 6);
  }
  function windowView(g, t) {
    const { x, y, w, h } = L.win;
    // light spilling round the window on the wall
    g.save();
    const halo = g.createRadialGradient(x + w / 2, y + h / 2, 40, x + w / 2, y + h / 2, 360);
    halo.addColorStop(0, 'rgba(255,252,220,0.55)'); halo.addColorStop(1, 'rgba(255,252,220,0)');
    g.fillStyle = halo; g.fillRect(x - 360, y - 360, w + 720, h + 720);
    g.restore();
    // frame
    rr(g, x - 16, y - 16, w + 32, h + 32, 6); fill(g, P.trim);
    // sky
    g.save(); rr(g, x, y, w, h, 2); g.clip();
    const sky = g.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, P.sky); sky.addColorStop(1, P.skyLo);
    g.fillStyle = sky; g.fillRect(x, y, w, h);
    // the sun's glare in the top-left corner of the glass
    const sg = g.createRadialGradient(x + 30, y + 26, 4, x + 30, y + 26, 150);
    sg.addColorStop(0, 'rgba(255,255,235,1)'); sg.addColorStop(0.25, 'rgba(255,250,210,0.75)'); sg.addColorStop(1, 'rgba(255,250,210,0)');
    g.fillStyle = sg; g.fillRect(x, y, w, h);
    // clouds drift very slowly (a pure function of t)
    const cx = x + 190 + ((t * 4) % 120);
    g.fillStyle = P.cloud;
    for (const [dx, dy, r] of [[0, 0, 18], [20, -8, 22], [42, 0, 17], [20, 6, 16]]) { g.beginPath(); g.arc(cx + dx, y + 70 + dy, r, 0, TAU); g.fill(); }
    // garden: a hedge and a round tree
    g.fillStyle = P.treeDk; g.beginPath(); g.ellipse(x + w * 0.72, y + h - 40, 120, 70, 0, 0, TAU); g.fill();
    g.fillStyle = P.tree; g.beginPath(); g.ellipse(x + w * 0.70, y + h - 70, 86, 78, 0, 0, TAU); g.fill();
    g.fillStyle = '#7a5230'; g.fillRect(x + w * 0.70 - 7, y + h - 20, 14, 30);
    g.fillStyle = P.treeDk; g.fillRect(x, y + h - 26, w, 26);
    g.fillStyle = '#6fd060'; g.fillRect(x, y + h - 30, w, 6);
    g.restore();
    // mullions
    g.fillStyle = P.trim; g.fillRect(x + w / 2 - 7, y, 14, h); g.fillRect(x, y + h * 0.46 - 6, w, 12);
    // sill
    rr(g, x - 30, y + h + 10, w + 60, 18, 4); fill(g, P.trim);
    g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(x - 26, y + h + 28, w + 52, 6);
  }
  function curtains(g) {
    const { x, y, w } = L.win;
    // the rod
    g.fillStyle = P.woodDk; rr(g, x - 70, y - 44, w + 140, 10, 5); g.fill();
    for (const side of [-1, 1]) {
      const cx = side < 0 ? x - 34 : x + w + 34, top = y - 40, bot = 980;
      // gathered fabric: a band with three soft folds
      g.save();
      const w0 = 62;
      g.beginPath();
      g.moveTo(cx - w0 / 2, top);
      g.lineTo(cx + w0 / 2, top);
      g.quadraticCurveTo(cx + w0 / 2 + 8 * side, (top + bot) / 2, cx + w0 / 2 + 4, bot);
      g.lineTo(cx - w0 / 2 - 4, bot);
      g.quadraticCurveTo(cx - w0 / 2 - 8 * side, (top + bot) / 2, cx - w0 / 2, top);
      g.closePath();
      g.fillStyle = P.curtain; g.fill();
      g.clip();
      g.fillStyle = P.curtainDk;
      for (const k of [-0.24, 0.12, 0.38]) { g.fillRect(cx + k * w0 - 4, top, 8, bot - top); }
      g.restore();
      // tie-back loop, no cord
      g.fillStyle = P.curtainDk; rr(g, cx - w0 / 2 - 4, 800, w0 + 8, 12, 6); g.fill();
    }
  }

  // ------------------------------------------------------------------ TV on the wall (no stand to tip)
  function tv(g, t, show) {
    const { x, y, w, h } = L.tv;
    g.fillStyle = 'rgba(0,0,0,0.12)'; rr(g, x + 6, y + 8, w, h, 6); g.fill();
    rr(g, x - 6, y - 6, w + 12, h + 12, 8); fill(g, P.tv);
    g.save(); rr(g, x, y, w, h, 3); g.clip();
    // a plain kids' cartoon: sky, a hill, a smiling sun, and a bouncing ball (or, in the last shot, the little thief)
    g.fillStyle = '#9fe0ff'; g.fillRect(x, y, w, h);
    g.fillStyle = '#7ad36b'; g.beginPath(); g.ellipse(x + w * 0.5, y + h + 30, w * 0.8, 60, 0, 0, TAU); g.fill();
    // the sun
    const sx = show === 'thief' ? x + w - 30 : x + 30, sy = y + 26;
    g.fillStyle = '#ffd84d'; g.beginPath(); g.arc(sx, sy, 13, 0, TAU); g.fill();
    g.strokeStyle = '#ffd84d'; g.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.6; g.beginPath(); g.moveTo(sx + Math.cos(a) * 17, sy + Math.sin(a) * 17); g.lineTo(sx + Math.cos(a) * 23, sy + Math.sin(a) * 23); g.stroke(); }
    g.fillStyle = P.ink; g.beginPath(); g.arc(sx - 4, sy - 2, 1.6, 0, TAU); g.arc(sx + 4, sy - 2, 1.6, 0, TAU); g.fill();
    g.strokeStyle = P.ink; g.lineWidth = 1.5; g.beginPath(); g.arc(sx, sy + 2, 4.5, 0.2, Math.PI - 0.2); g.stroke();
    if (show === 'thief') thiefCartoon(g, x, y, w, h, t);
    else {
      // a bouncing ball, |sin| hops across and back on its own clock
      const u = (t / 2.4) % 2, fx = u < 1 ? u : 2 - u;
      const bx = x + 50 + fx * (w - 80), hop = Math.abs(Math.sin(t * Math.PI / 0.6));
      const by = y + h - 24 - hop * 34, sq = 1 - 0.18 * Math.pow(1 - hop, 6);
      g.fillStyle = '#ff5a5f'; g.beginPath(); g.ellipse(bx, by + 10 * (1 - sq), 11 / sq, 11 * sq, 0, 0, TAU); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(bx - 3, by - 3, 3, 2, -0.5, 0, TAU); g.fill();
    }
    g.restore();
    // a soft screen sheen
    g.save(); g.globalAlpha *= 0.18; g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(x + w * 0.55, y); g.lineTo(x + w * 0.75, y); g.lineTo(x + w * 0.45, y + h); g.lineTo(x + w * 0.25, y + h); g.closePath(); g.fill();
    g.restore();
  }
  // the season's thief as a TV cartoon (the last shot only): a little round man in a maroon cap with a brim, waving
  function thiefCartoon(g, x, y, w, h, t) {
    const cx = x + w * 0.27, gy = y + h - 12;                       // the TV's left side: inside the safe line in the last shot
    const wave = Math.sin(t * 7) * 0.5;
    g.fillStyle = '#4a5fa8'; rr(g, cx - 9, gy - 26, 18, 20, 5); g.fill();                 // coat
    g.fillStyle = '#2a2f3a'; g.fillRect(cx - 7, gy - 8, 5, 8); g.fillRect(cx + 2, gy - 8, 5, 8); // legs
    g.fillStyle = '#c88d5e'; g.beginPath(); g.arc(cx, gy - 34, 9, 0, TAU); g.fill();       // face
    g.fillStyle = '#3a1e14'; g.beginPath(); g.arc(cx + 3.4, gy - 31, 1.3, 0, TAU); g.fill(); // the mole: his left cheek (our right)
    g.fillStyle = '#1f2733'; g.beginPath(); g.arc(cx - 3, gy - 35, 1.2, 0, TAU); g.arc(cx + 3, gy - 35, 1.2, 0, TAU); g.fill();
    g.fillStyle = '#8a1c2b'; g.beginPath(); g.arc(cx, gy - 38, 9.5, Math.PI, TAU); g.fill();   // the maroon cap
    g.fillRect(cx - 2, gy - 39, 15, 3);                                                         // its brim
    g.save(); g.translate(cx + 9, gy - 22); g.rotate(-1.2 + wave); g.fillStyle = '#4a5fa8'; rr(g, 0, -3, 14, 6, 3); g.fill();
    g.fillStyle = '#c88d5e'; g.beginPath(); g.arc(15, 0, 3.5, 0, TAU); g.fill(); g.restore();
  }

  // ------------------------------------------------------------------ the high shelf: tea, a family photo, a plant
  function shelf(g, t, extra) {
    const { x, y, w } = L.shelf;
    // brackets
    g.fillStyle = P.woodDk;
    for (const bx of [x + 26, x + w - 34]) { poly(g, [[bx, y + 12], [bx + 8, y + 12], [bx + 8, y + 46], [bx, y + 22]]); g.fill(); }
    // board
    g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(x + 6, y + 14, w, 10);
    rr(g, x, y, w, 15, 3); fill(g, P.wood);
    g.fillStyle = P.woodLt; g.fillRect(x, y, w, 4);
    // the family photo (frame + three faces, simply)
    const px = x + 14, py = y - 62;
    rr(g, px, py, 50, 62, 3); fill(g, '#ffffff');
    rr(g, px + 6, py + 6, 38, 44, 2); fill(g, '#ffe3a8');
    for (const [fx, fy, r, c] of [[px + 16, py + 28, 7, '#c98e62'], [px + 34, py + 26, 8, '#9a6a45'], [px + 25, py + 38, 6, '#c98e62']]) { g.fillStyle = c; g.beginPath(); g.arc(fx, fy, r, 0, TAU); g.fill(); }
    // the plant
    const qx = x + 84;
    g.fillStyle = P.plant;
    for (const [a, l] of [[-1.9, 34], [-1.55, 42], [-1.2, 34], [-2.3, 26], [-0.8, 26]]) {
      g.save(); g.translate(qx + 16, y - 26); g.rotate(a + Math.PI / 2); g.beginPath(); g.ellipse(0, -l / 2, 7, l / 2, 0, 0, TAU); g.fill(); g.restore();
    }
    poly(g, [[qx, y - 30], [qx + 32, y - 30], [qx + 28, y], [qx + 4, y]]); fill(g, P.pot);
    // the mug of tea, steaming (handle turned to the wall)
    const mx = x + 140, my = y - 40;
    rr(g, mx, my, 36, 40, 6); fill(g, P.mug);
    g.fillStyle = P.mugBand; g.fillRect(mx, my + 14, 36, 8);
    g.fillStyle = P.tea; g.beginPath(); g.ellipse(mx + 18, my + 3, 15, 4, 0, 0, TAU); g.fill();
    g.strokeStyle = P.mug; g.lineWidth = 6; g.beginPath(); g.arc(mx + 38, my + 18, 9, -1.2, 1.2); g.stroke();
    steam(g, mx + 18, my - 4, t);
    if (extra) extra(g, x, y, w);
  }
  function steam(g, x, y, t) {
    g.save(); g.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const u = ((t * 0.55 + k / 3) % 1), a = Math.sin(Math.PI * u) * 0.75;
      g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 5 - 2 * u;
      g.beginPath();
      for (let s = 0; s <= 10; s++) {
        const v = s / 10, yy = y - 8 - u * 46 - v * 22, xx = x + (k - 1) * 9 + Math.sin(v * 5 + t * 2.2 + k) * 5;
        s ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
      }
      g.stroke();
    }
    g.restore();
  }

  // ------------------------------------------------------------------ socket with a safety cover
  function socket(g) {
    const { x, y } = L.socket;
    rr(g, x - 24, y - 26, 48, 52, 6); fill(g, '#ffffff');
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; g.stroke();
    // the cover: a bright plastic plate over the holes, with a tab
    rr(g, x - 15, y - 15, 30, 30, 9); fill(g, '#ffb020');
    rr(g, x - 6, y - 4, 12, 8, 3); fill(g, '#ffd36a');
  }

  // ------------------------------------------------------------------ skirting + floor + sun patches
  function floor(g) {
    const y0 = L.floorY;
    const gr = g.createLinearGradient(0, y0, 0, 1920);
    gr.addColorStop(0, P.floorDk); gr.addColorStop(0.35, P.floor); gr.addColorStop(1, '#f6c07a');
    g.fillStyle = gr; g.fillRect(-400, y0, 1880, 1300);
    // planks: lines toward the vanishing point
    g.save(); g.beginPath(); g.rect(-400, y0, 1880, 1300); g.clip();
    g.strokeStyle = P.floorLn; g.lineWidth = 2;
    const [vx, vy] = L.vp;
    for (let i = -14; i <= 14; i++) {
      const xb = 540 + i * 74;             // where the line meets the wall's foot
      const dx = xb - vx, dy = y0 - vy;
      g.beginPath(); g.moveTo(xb, y0); g.lineTo(xb + dx * 2.4, y0 + dy * 2.4); g.stroke();
    }
    // plank ends, staggered rows that widen toward us
    let yy = y0 + 22, k = 0;
    while (yy < 2000) {
      const gap = 22 + (yy - y0) * 0.09;
      for (let i = -14; i <= 14; i++) {
        if ((i + k) % 3) continue;
        const xb = 540 + (i + 0.5) * 74, f = (yy - vy) / (y0 - vy);
        const xx = vx + (xb - vx) * f, half = 37 * f;
        g.beginPath(); g.moveTo(xx - half * 0.0, yy); g.lineTo(xx + half * 0.0 + 0.01, yy); g.stroke();
        g.beginPath(); g.moveTo(xx - 2, yy); g.lineTo(xx + 2, yy); g.stroke();
      }
      yy += gap; k++;
    }
    g.restore();
    // skirting
    g.fillStyle = P.trim; g.fillRect(-400, y0 - 22, 1880, 24);
    g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(-400, y0 + 2, 1880, 8);
  }
  // the sun through the window, laid on the floor and the rug (drawn over them, under the people)
  function sunPatches(g, a = 1) {
    const { x, w } = L.win, y0 = L.floorY;
    g.save(); g.globalAlpha *= a;
    g.globalCompositeOperation = 'soft-light';
    const pts = [[x + 10, y0], [x + w - 10, y0], [x + w + 470, 1960], [x + 430, 1960]];
    poly(g, pts); g.fillStyle = 'rgba(255,250,210,0.95)'; g.fill();
    g.globalCompositeOperation = 'source-over';
    poly(g, pts); g.fillStyle = 'rgba(255,246,200,0.22)'; g.fill();
    // the mullion's shadow across the patch
    g.fillStyle = 'rgba(160,100,40,0.10)';
    poly(g, [[x + w / 2 - 7, y0], [x + w / 2 + 7, y0], [x + w / 2 + 7 + 470, 1960], [x + w / 2 - 7 + 470, 1960]]); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ the stairs and the gate (shut, latched)
  function stairs(g) {
    // steps rising up and away to the left, behind the gate
    const n = 7;
    for (let i = n - 1; i >= 0; i--) {
      const x0 = -60 - i * 26, x1 = 300 - i * 34, yTop = 1096 - i * 78, h = 78;
      // tread (top face)
      poly(g, [[x0 + 14, yTop - 16], [x1 + 10, yTop - 16], [x1, yTop], [x0, yTop]]); fill(g, P.woodLt);
      // riser (front face)
      g.fillStyle = i === 0 ? '#fbf6ec' : '#f3ede1'; g.fillRect(x0, yTop, x1 - x0, h);
      g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(x0, yTop, x1 - x0, 6);
    }
    // the side panel facing us on the right of the flight
    poly(g, [[300, 1096], [300, 1246], [262, 1246], [94, 556], [96, 536]]); fill(g, '#eae2d2');
    // handrail and balusters
    g.strokeStyle = '#ffffff'; g.lineCap = 'round';
    for (let i = 0; i <= 8; i++) {
      const bx = 296 - i * 30, by = 1060 - i * 74;
      g.lineWidth = 7; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, by - 120); g.stroke();
    }
    g.lineWidth = 14; g.strokeStyle = P.wood; g.beginPath(); g.moveTo(322, 920); g.lineTo(40, 230); g.stroke();
    g.lineWidth = 4; g.strokeStyle = P.woodLt; g.beginPath(); g.moveTo(318, 914); g.lineTo(37, 226); g.stroke();
    // newel post
    rr(g, 304, 900, 34, 356, 4); fill(g, '#ffffff');
    rr(g, 300, 886, 42, 22, 5); fill(g, P.wood);
  }
  // the gate: a white panel of bars between two posts; dx shakes the panel (the rattle), latched to the newel
  function gate(g, t, dx = 0, rot = 0) {
    const { x0, x1, top, bot } = L.gate;
    shadow(g, (x0 + x1) / 2, bot + 6, (x1 - x0) * 0.6, 14, 0.18);
    // the far post at the wall
    rr(g, x0 - 12, top - 14, 22, bot - top + 18, 6); fill(g, P.gate);
    // the panel (it slides and swings on its far hinge when she yanks it)
    g.save(); g.translate(dx, 0); g.translate(x0, bot); g.rotate(rot); g.translate(-x0, -bot);
    const px0 = x0 + 10, px1 = x1 - 8;
    rr(g, px0, top, px1 - px0, 16, 8); fill(g, P.gate);
    rr(g, px0, bot - 22, px1 - px0, 16, 8); fill(g, P.gate);
    for (let bx = px0 + 16; bx < px1 - 6; bx += 24) { rr(g, bx - 4, top + 8, 8, bot - top - 22, 4); fill(g, P.gate); }
    // shading on the rails
    g.fillStyle = P.gateSh; g.fillRect(px0 + 4, top + 12, px1 - px0 - 8, 3); g.fillRect(px0 + 4, bot - 10, px1 - px0 - 8, 3);
    // the latch (metal), shut
    rr(g, px1 - 16, top + 52, 26, 30, 6); fill(g, P.metal);
    rr(g, px1 - 10, top + 58, 14, 18, 4); fill(g, '#eef2f5');
    g.restore();
  }
  const latchPos = (dx = 0) => [L.gate.x1 - 3 + dx, L.gate.top + 60];

  // ------------------------------------------------------------------ the kitchen counter and the knife (at the back, high)
  function counter(g, t) {
    const { x, top, bot } = L.counter;
    // cabinets
    rr(g, x, top + 18, 1080 - x + 60, bot - top - 18, 4); fill(g, P.cab);
    g.fillStyle = P.cabDk;
    for (const dx of [12, 132]) { rr(g, x + dx, top + 44, 108, bot - top - 72, 6); g.strokeStyle = P.cabDk; g.lineWidth = 4; g.stroke(); }
    for (const dx of [104, 144]) { rr(g, x + dx, top + 120, 8, 36, 4); fill(g, '#f0f4f8'); }
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, bot - 16, 1080 - x + 60, 16);
    // worktop (seen a little from above: its top surface shows)
    poly(g, [[x - 6, top + 4], [1140, top + 4], [1140, top + 22], [x - 10, top + 22]]); fill(g, '#ffffff');
    poly(g, [[x + 10, top - 40], [1140, top - 40], [1140, top + 4], [x - 6, top + 4]]); fill(g, P.top);
    // chopping board at the back, a big knife on it (all of it inside the safe line, x <= 950), the veg beyond
    poly(g, [[x + 6, top - 34], [x + 150, top - 34], [x + 156, top - 12], [x - 2, top - 12]]); fill(g, P.board);
    g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(x - 2, top - 12, 158, 4);
    rr(g, x + 10, top - 34, 44, 15, 6); fill(g, '#2f2420');
    g.fillStyle = '#c9d1d8'; g.beginPath(); g.arc(x + 22, top - 26.5, 2.2, 0, TAU); g.arc(x + 42, top - 26.5, 2.2, 0, TAU); g.fill();
    g.fillStyle = '#e8edf2';
    g.beginPath(); g.moveTo(x + 52, top - 34); g.lineTo(x + 134, top - 24); g.quadraticCurveTo(x + 96, top - 15, x + 52, top - 18); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(x + 58, top - 31, 62, 3);
    // a carrot and a tomato beyond it, so the worktop reads as a kitchen
    g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(x + 168, top - 30); g.lineTo(x + 212, top - 22); g.lineTo(x + 168, top - 16); g.closePath(); g.fill();
    g.fillStyle = '#46b05a'; g.beginPath(); g.ellipse(x + 164, top - 26, 6, 4, 0.5, 0, TAU); g.fill();
    g.fillStyle = '#ff4d4d'; g.beginPath(); g.arc(x + 230, top - 20, 13, 0, TAU); g.fill();
  }
  const knifePos = () => [L.counter.x + 100, L.counter.top - 27];

  // ------------------------------------------------------------------ the dog: big, golden, curled up asleep in its bed
  function dog(g, t) {
    const { cx, cy, rx, ry } = L.bed;
    shadow(g, cx, cy + ry * 0.7, rx * 1.05, 18, 0.2);
    ell(g, cx, cy, rx, ry); fill(g, P.bed);
    ell(g, cx, cy - 6, rx - 16, ry - 13); fill(g, P.bedIn);
    // breathing: a slow rise of the flank (snore period 2.6 s)
    const br = 0.5 - 0.5 * Math.cos(t * TAU / 2.6);
    const bx = cx + 10, by = cy - 30;
    // back legs tucked (behind the body)
    g.fillStyle = P.dogDk; g.beginPath(); g.ellipse(bx + 62, by + 22, 30, 16, -0.2, 0, TAU); g.fill();
    // the body, lying on its side, back toward us
    g.fillStyle = P.dog; g.beginPath(); g.ellipse(bx, by - br * 2, 88, 40 + br * 3, -0.04, 0, TAU); g.fill();
    g.fillStyle = P.dogLt; g.beginPath(); g.ellipse(bx - 6, by + 18 - br, 62, 14, -0.04, 0, TAU); g.fill();
    // the tail curled round the front
    g.strokeStyle = P.dog; g.lineCap = 'round'; g.lineWidth = 16;
    g.beginPath(); g.moveTo(bx + 80, by + 10); g.quadraticCurveTo(bx + 70, by + 44, bx + 10, by + 42); g.stroke();
    // front paws stretched out under the chin
    g.lineWidth = 14; g.strokeStyle = P.dogLt;
    g.beginPath(); g.moveTo(bx - 60, by + 22); g.lineTo(bx - 104, by + 30); g.stroke();
    // the head resting on the bed's rim, eyes shut
    const hx = bx - 92, hy = by + 2;
    g.fillStyle = P.dog; g.beginPath(); g.ellipse(hx, hy, 34, 28, -0.15, 0, TAU); g.fill();
    g.fillStyle = P.dogLt; g.beginPath(); g.ellipse(hx - 26, hy + 10, 22, 15, -0.1, 0, TAU); g.fill();       // muzzle
    g.fillStyle = P.ink; g.beginPath(); g.ellipse(hx - 46, hy + 6, 8, 6, 0, 0, TAU); g.fill();               // nose
    g.fillStyle = P.dogDk; g.beginPath(); g.ellipse(hx + 14, hy + 8, 14, 24, 0.35, 0, TAU); g.fill();         // the ear, flopped
    g.strokeStyle = P.ink; g.lineWidth = 3.5; g.lineCap = 'round';
    g.beginPath(); g.arc(hx - 10, hy - 6, 7, 0.25, Math.PI - 0.25); g.stroke();                               // a closed eye
    // collar and tag (the tag glints like everything shiny)
    g.strokeStyle = '#e8463c'; g.lineWidth = 7; g.beginPath(); g.arc(hx + 6, hy + 2, 30, -0.7, 0.9); g.stroke();
    g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(hx + 30, hy + 24, 6, 0, TAU); g.fill();
    // snore: a little "z" drifting up now and then
    const zu = ((t / 2.6) + 0.35) % 1;
    if (zu < 0.6) {
      const a = Math.sin(Math.PI * zu / 0.6);
      g.save(); g.globalAlpha *= a * 0.9; g.fillStyle = '#ffffff'; g.font = '700 30px Bahn';
      g.fillText('z', hx - 20 + zu * 24, hy - 40 - zu * 44); g.restore();
    }
    return { tag: [hx + 30, hy + 24] };
  }

  // ------------------------------------------------------------------ the rug and her toys
  function rug(g) {
    const { cx, cy, rx, ry } = L.rug;
    shadow(g, cx, cy + 8, rx * 1.02, ry * 0.9, 0.16);
    ell(g, cx, cy, rx, ry); fill(g, P.rugO);
    ell(g, cx, cy, rx - 22, ry - 9); fill(g, P.rugM);
    g.strokeStyle = P.rugLine; g.lineWidth = 5;
    ell(g, cx, cy, rx - 46, ry - 18); g.stroke();
    ell(g, cx, cy, rx - 150, ry - 58); fill(g, P.rugI);
    ell(g, cx, cy, rx - 150, ry - 58); g.strokeStyle = P.rugO; g.lineWidth = 6; g.stroke();
  }
  // a big soft block with a letter on it
  function block(g, x, y, s, col, letter, rot = 0) {
    g.save(); g.translate(x, y); g.rotate(rot);
    const h = s * 0.28;
    poly(g, [[-s / 2, -s / 2], [s / 2, -s / 2], [s / 2 + h * 0.5, -s / 2 - h], [-s / 2 + h * 0.5, -s / 2 - h]]); fill(g, shade(col, 1.15));
    poly(g, [[s / 2, -s / 2], [s / 2 + h * 0.5, -s / 2 - h], [s / 2 + h * 0.5, s / 2 - h], [s / 2, s / 2]]); fill(g, shade(col, 0.82));
    rr(g, -s / 2, -s / 2, s, s, s * 0.14); fill(g, col);
    g.fillStyle = '#ffffff'; g.font = `700 ${Math.round(s * 0.62)}px Bahn`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(letter, 0, s * 0.04);
    g.restore();
  }
  function ball(g, x, y, r) {
    shadow(g, x, y + r * 0.9, r * 1.1, r * 0.3, 0.25);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    g.fillStyle = '#ffffff'; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.fillStyle = '#3d8bff'; g.beginPath(); g.ellipse(x - r * 0.55, y, r * 0.45, r * 1.1, 0.25, 0, TAU); g.fill();
    g.fillStyle = '#ff5a5f'; g.beginPath(); g.ellipse(x + r * 0.4, y, r * 0.4, r * 1.1, 0.25, 0, TAU); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.arc(x + r * 0.3, y + r * 0.35, r, 0, TAU); g.fill();
    g.restore();
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.45, r * 0.22, r * 0.12, -0.5, 0, TAU); g.fill();
  }
  function stacker(g, x, y) {
    shadow(g, x, y + 4, 44, 10, 0.25);
    const cols = ['#ff5a5f', '#ffb020', '#3fc06a', '#3d8bff'];
    cols.forEach((c, i) => { ell(g, x, y - i * 14, 40 - i * 7, 11 - i * 1.4); fill(g, shade(c, 0.85)); ell(g, x, y - i * 14 - 4, 40 - i * 7, 11 - i * 1.4); fill(g, c); });
    rr(g, x - 5, y - 74, 10, 40, 5); fill(g, '#f7e1a6');
    g.fillStyle = '#ff5a5f'; g.beginPath(); g.arc(x, y - 78, 9, 0, TAU); g.fill();
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.max(0, Math.min(255, Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k)));
    return `rgb(${f(r)},${f(gg)},${f(b)})`;
  }

  // ------------------------------------------------------------------ the little remote (face up, its battery tray slid out) and the battery
  // o.tray: 0 = shut, 1 = slid out; o.batt: the battery sits in the tray; o.tape: 0..1, a strip of tape wrapped over the tray end
  function remote(g, x = L.remote.x, y = L.remote.y, rot = L.remote.rot, o = {}) {
    const tray = o.tray ?? 1;
    g.save(); g.translate(x, y); g.rotate(rot);
    shadow(g, 4, 12, 78, 15, 0.25);
    // the tray, slid out of the back end (drawn under the body)
    const tx = 64 + 20 * tray;
    rr(g, tx - 26, -12, 30, 24, 4); fill(g, '#22262e');
    g.fillStyle = '#0f1115'; g.beginPath(); g.arc(tx - 11, 0, 9, 0, TAU); g.fill();
    g.fillStyle = '#9aa3ad'; g.fillRect(tx - 13, -7, 4, 4);
    if (o.batt) { g.fillStyle = '#d5dbe1'; g.beginPath(); g.arc(tx - 11, 0, 8, 0, TAU); g.fill(); g.strokeStyle = '#8a939c'; g.lineWidth = 1.2; g.stroke(); }
    // body
    rr(g, -66, -19, 132, 38, 17); fill(g, '#2e333d');
    rr(g, -63, -19, 126, 30, 14); fill(g, '#3d4350');
    // IR tip
    rr(g, -66, -9, 8, 18, 4); fill(g, '#6b1d2e');
    // buttons: red power, a white ring with its middle, small rows, a coloured row
    g.fillStyle = '#ff4b4b'; g.beginPath(); g.arc(-44, -4, 5.5, 0, TAU); g.fill();
    g.strokeStyle = '#eef1f4'; g.lineWidth = 4.5; g.beginPath(); g.arc(-18, -4, 10, 0, TAU); g.stroke();
    g.fillStyle = '#eef1f4'; g.beginPath(); g.arc(-18, -4, 4, 0, TAU); g.fill();
    g.fillStyle = '#9aa3ad';
    for (const bx of [6, 18, 30]) for (const by of [-10, 2]) { rr(g, bx - 4, by - 3, 8, 6, 3); g.fill(); }
    const cols = ['#ff5a5f', '#3fc06a', '#ffd34d', '#3d8bff'];
    cols.forEach((c, i) => { g.fillStyle = c; rr(g, 40 + i * 0, -12 + i * 6, 10, 4, 2); g.fill(); });
    if (o.tape) {
      g.save(); g.globalAlpha *= clamp(o.tape * 3);
      const w = 40 * clamp(o.tape * 1.2);
      g.fillStyle = 'rgba(240,246,250,0.95)'; rr(g, 46, -23, w, 46, 3); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(48, -20, Math.max(0, w - 6), 4);
      g.strokeStyle = 'rgba(160,175,185,0.6)'; g.lineWidth = 1.5; g.strokeRect(46, -23, w, 46);
      g.restore();
    }
    g.restore();
  }
  // the coin cell: a flat silver disc seen a little from above, its rim and the + mark (40 px across at s = 1)
  function battery(g, x = L.batt.x, y = L.batt.y, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s);
    shadow(g, 0, 7, 24, 8, 0.32);
    g.fillStyle = '#7d8690'; g.beginPath(); g.ellipse(0, 4, 20, 10, 0, 0, TAU); g.fill();       // the edge
    const gr = g.createLinearGradient(-20, -10, 20, 10);
    gr.addColorStop(0, '#f7f9fb'); gr.addColorStop(0.45, '#c2cad2'); gr.addColorStop(1, '#e9edf1');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 20, 10, 0, 0, TAU); g.fill();
    g.strokeStyle = '#7c858f'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 0, 14.5, 7, 0, 0, TAU); g.stroke();
    g.strokeStyle = '#5f6870'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 0); g.moveTo(0, -2.6); g.lineTo(0, 2.6); g.stroke();
    g.restore();
  }

  window.ROOM = { P, L, rr, ell, poly, fill, shadow, glint, shade, wall, windowView, curtains, tv, shelf, steam, socket, floor, sunPatches,
    stairs, gate, latchPos, counter, knifePos, dog, rug, block, ball, stacker, remote, battery, thiefCartoon };
})();
