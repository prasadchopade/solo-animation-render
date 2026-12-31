// Reel 92 · The Yellow House — the place, in world px (1 = one screen px at the opening camera): a tall yellow house after snow, its
// inside (hall, two flights of stairs, a landing, the old man's room), the street, the police car, and your own window sill.
// The house is drawn inside-out: rooms, then whoever is indoors, then the front wall with its holes, then frames and snow, then the
// street. wall: 1 = the wall as you see it from across the street, 0 = glass.
(() => {
  const { clamp, lerp, mulberry32 } = C;
  const { TAU, sstep, mj, R, ell, lg, rg, poly, blob, line, ink, pen, txt, tc, mkTone } = window.D;
  // ------------------------------------------------------------------ the measures
  const F0 = 1500, F1 = 1190, F2 = 880, TOP = 590, X0 = 130, X1 = 950;             // floors, the ceiling, the house's sides
  const DOOR = { x: 236, y: 1226, w: 190, h: 274 };
  const WT = { x: 186, y: 610, w: 256, h: 194 }, W2 = { x: 592, y: 772, w: 262, h: 276 }, W1 = { x: 592, y: 1084, w: 262, h: 276 };
  const N = 15, RUN = 340 / N, RISE = 310 / N;                                     // 15 steps a flight
  // the tread of step i (0..N-1): flight A climbs left to right from the hall, flight B right to left to the landing
  const stepA = (i) => [560 + (i + 0.5) * RUN, F0 - (i + 1) * RISE], stepB = (i) => [900 - (i + 0.5) * RUN, F1 - (i + 1) * RISE];
  const YEL = '#ffc93a', YELD = '#eead22';

  // ------------------------------------------------------------------ the light. window.MOOD 'low' (the film): the end of a winter's day, the sun low behind the
  // houses. Their fronts are in cool shade, the lamps are on behind the windows, and where they reach the wall it's still yellow
  const LOW = () => window.MOOD === 'low';
  const TONES = {
    shade: mkTone({ '#ffc93a': '#8b95c2', '#fffaf0': '#d3ddfa', '#ffffff': '#d2ddfb', '#2f9c8f': '#3a6f93', '#e24d3e': '#cf4438', '#b83a30': '#8d2f35', '#51608a': '#3b4882', '#c9503f': '#a4504c', '#b9c4dc': '#8d9bcb', '#2fae9f': '#4a86a6', '#ff8a75': '#a57aa0', '#4c5a80': '#3a4680', '#5b4a72': '#463f7a', '#8fc3dd': '#86aee0', 'rgba(225,243,255,0.95)': 'rgba(222,233,255,0.95)' }, (r, g, b) => [r * 0.60 + 8, g * 0.62 + 12, b * 0.78 + 34]),
    snow: mkTone({ '#f4f8ff': '#b9caf6', '#c9d5ec': '#93a5d9', '#8f97b4': '#6a7ab4', '#eef4ff': '#b4c6f4', '#ffffff': '#dbe5fd' }, (r, g, b) => [r * 0.70 + 6, g * 0.76 + 8, b * 0.90 + 20]),
    out: mkTone({}, (r, g, b) => [r * 0.95, g * 0.95 + 1, b * 0.98 + 5]),                      // people and the car, out in the shade
    rim: mkTone({}, () => [255, 216, 138]),                                                         // one colour: a man's shape, to be drawn behind him as the lamp's light on his edges
    near: mkTone({ '#b9774a': '#7d5350', '#d89a66': '#c39a8c' }, (r, g, b) => [r * 0.80 + 2, g * 0.76 + 6, b * 0.86 + 20]),                    // your side of the street: your sill, your hand
  };
  const light = (name) => window.D.tone(LOW() && name ? TONES[name] : null);
  const glow = (g, x, y, rx, ry, a, col = '255,196,92') => { g.save(); g.globalCompositeOperation = 'screen'; g.translate(x, y); g.scale(1, ry / rx); g.fillStyle = rg(g, 0, 0, 0, rx, [0, `rgba(${col},${a})`], [0.45, `rgba(${col},${a * 0.45})`], [1, `rgba(${col},0)`]); g.fillRect(-rx, -rx, 2 * rx, 2 * rx); g.restore(); };

  // ------------------------------------------------------------------ sky, neighbours
  function sky(g, tw, o = {}) {
    g.fillStyle = LOW() ? lg(g, 0, -100, 0, 1000, [0, '#1763b6'], [0.34, '#2f8bd8'], [0.62, '#8fc6ec'], [0.80, '#ffe2bd'], [1, '#ffcf98']) : lg(g, 0, -200, 0, 1300, [0, '#3fb0ee'], [0.55, '#8fd6f8'], [1, '#d9f2fd']); g.fillRect(-900, -900, 2900, 3000);
    if (LOW()) { g.fillStyle = rg(g, 1060, 720, 0, 760, [0, 'rgba(255,252,236,1)'], [0.12, 'rgba(255,244,208,0.98)'], [0.36, 'rgba(255,226,170,0.62)'], [0.68, 'rgba(255,214,160,0.22)'], [1, 'rgba(255,214,150,0)']); g.fillRect(-900, -900, 2900, 3000); }
    g.save(); g.beginPath(); g.rect(-900, -900, 2900, 3000); ink(g, 'rgba(0,0,0,0)', { ts: 2.6, td: 0.10, tl: LOW() ? 0.10 : 0.55 }); g.restore();
    const dr = (o.cloud ?? tw * 5);
    for (const [x, y, s] of [[60, 240, 1.0], [760, 150, 1.25], [1180, 330, 0.8], [-320, 120, 1.1]]) {
      g.save(); g.translate(x + dr * s, y); g.scale(s, s);
      blob(g, [[-150, 30], [-120, -14], [-62, -20], [-30, -58], [36, -62], [70, -22], [128, -18], [152, 28], [0, 44]], 0.7); ink(g, LOW() ? '#fff3e2' : '#ffffff', { ts: 1.8, td: 0.12 }); if (LOW()) { g.fillStyle = lg(g, 0, -50, 0, 44, [0.35, 'rgba(150,170,226,0)'], [1, 'rgba(150,170,226,0.75)']); g.fill(); } g.restore();
    }
  }
  function snowCap(g, x, y, w, h, seed = 1, o = {}) {           // a lumpy strip of snow lying on an edge; y = the edge
    const r = mulberry32(seed), n = Math.max(3, Math.round(w / 46)), top = [], bot = [];
    for (let i = 0; i <= n; i++) { top.push([x + (i / n) * w, y - h * (0.72 + r() * 0.42) * (i === 0 || i === n ? 0.45 : 1)]); bot.unshift([x + (i / n) * w, y + h * (0.10 + r() * (o.drip ?? 0.34))]); }
    blob(g, [...top, ...bot], 0.6); ink(g, '#ffffff', { ts: 1.6, td: 0.10, tl: 0 }); if (LOW() && o.sun) { g.fillStyle = lg(g, 0, y - h * 1.1, 0, y - h * 0.25, [0, 'rgba(255,236,204,1)'], [0.45, 'rgba(255,226,186,0.85)'], [1, 'rgba(255,214,170,0)']); g.fill(); }
    g.save(); blob(g, [...top, ...bot], 0.6); g.clip(); g.fillStyle = 'rgba(120,150,215,0.22)'; g.fillRect(x - 20, y - h * 0.12, w + 40, h); g.restore();
  }
  function neighbours(g) {
    const house = (x, w, top, col, colD, roof, seed) => {
      poly(g, [[x - 26, top + 8], [x + w + 26, top + 8], [x + w - 40, top - 128], [x + 40, top - 128]]); ink(g, roof, { ts: 1.6 }); snowCap(g, x - 20, top - 96, w + 40, 74, seed, { drip: 1.3, sun: 1 });
      g.beginPath(); g.rect(x, top, w, F0 - top + 4); ink(g, col, { ts: 1.8 });
      g.fillStyle = colD; g.globalAlpha *= 0.35; g.fillRect(x, top, w, 26); g.globalAlpha /= 0.35;
      for (let j = 0; j < 2; j++) for (let i = 0; i < Math.round(w / 170); i++) { const wx = x + 38 + i * 170, wy = top + 74 + j * 226; R(g, wx - 11, wy - 11, 114, 150, 4); ink(g, '#fffaf0', { ts: 1 }); g.beginPath(); g.rect(wx, wy, 92, 128); ink(g, '#8fc3dd', { ts: 1 }); g.fillStyle = '#fffaf0'; g.fillRect(wx + 42, wy, 8, 128); g.fillRect(wx, wy + 56, 92, 8); snowCap(g, wx - 18, wy + 142, 128, 20, seed + 7 + i + j * 5); }
    };
    house(-440, 560, 930, '#2fae9f', '#17786d', '#4c5a80', 21); house(960, 560, 852, '#ff8a75', '#d85a47', '#5b4a72', 33);
  }

  // ------------------------------------------------------------------ inside
  function paper(g, x, y, w, h, col, dot, seed) {               // a papered wall
    g.beginPath(); g.rect(x, y, w, h); ink(g, col, { ts: 1.4, td: 0.5, tl: 0.5 });
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = dot; if (LOW()) g.globalAlpha *= 0.4;
    for (let j = 0; j * 26 < h + 26; j++) for (let i = 0; i * 34 < w + 34; i++) { const px = x + 14 + i * 34 + (j % 2) * 17, py = y + 12 + j * 26; g.beginPath(); g.moveTo(px, py - 4.5); g.lineTo(px + 3.6, py); g.lineTo(px, py + 4.5); g.lineTo(px - 3.6, py); g.fill(); }
    g.restore();
  }
  function flight(g, A) {                                       // one flight in section: treads, risers, the boards under them
    const st = A ? stepA : stepB, dir = A ? 1 : -1, x0 = A ? 560 : 900, y0 = A ? F0 : F1;
    const P0 = [[x0, y0 + (A ? 0 : 26)]]; for (let i = 0; i < N; i++) { const y = y0 - (i + 1) * RISE; P0.push([x0 + dir * i * RUN, y], [x0 + dir * (i + 1) * RUN, y]); }
    const xe = x0 + dir * N * RUN, ye = y0 - N * RISE; P0.push([xe, ye + 40], [x0 + dir * RUN * 1.6, y0 + (A ? 0 : 26)]);
    poly(g, P0); ink(g, '#b0713f', { ts: 1.1 });
    for (let i = 0; i < N; i++) { const [cx, y] = st(i); g.fillStyle = '#d79a5f'; g.fillRect(cx - RUN / 2 - (A ? 3 : 0), y, RUN + 3, 5); g.fillStyle = 'rgba(70,36,20,0.28)'; g.fillRect(A ? cx - RUN / 2 - 1 : cx + RUN / 2 - 1, y + 5, 2.4, RISE - 4); }
  }
  function rail(g, A) {                                         // the near side's banister, in front of whoever is on the stairs
    const st = A ? stepA : stepB;
    for (let i = 0; i < (A ? N : N - 2); i += 2) { const [x, y] = st(i); R(g, x - 2.6, y - 88, 5.2, 90, 2); g.fillStyle = '#fff6e4'; g.fill(); g.fillStyle = 'rgba(90,60,60,0.25)'; g.fillRect(x + 1.2, y - 86, 1.4, 87); }
    const a = st(0), b = A ? st(N - 1) : st(N - 2), e = A ? 1 : -1;
    pen(g, '#7b4526', 10); g.beginPath(); g.moveTo(a[0] - e * 14, a[1] - 78); g.lineTo(b[0] + e * 10, b[1] - 97); g.stroke(); pen(g, 'rgba(255,210,160,0.35)', 2.4); g.beginPath(); g.moveTo(a[0] - e * 12, a[1] - 81); g.lineTo(b[0] + e * 8, b[1] - 100); g.stroke();
    for (const [x, y] of [[a[0] - e * 16, A ? F0 : F1], A ? [b[0] + e * 14, F1] : [b[0] + e * 10, F2 + RISE]]) { R(g, x - 6, y - 104, 12, 104, 3); ink(g, '#8d5230', { ts: 0.6 }); ell(g, x, y - 108, 9, 9); ink(g, '#a5653c', { ts: 0.6 }); }
  }
  function rooms(g, o = {}) {
    // the stairwell and the hall share one paper; the old man's room is green; a bedroom under it
    const lw = LOW(), lit = o.lit ?? 1, mixc = (a, b) => `rgb(${a.map((x, i) => Math.round(lerp(x, b[i], lit))).join(',')})`, stair = lw ? mixc([196, 142, 96], [255, 210, 122]) : '#fbe3bd';
    paper(g, X0, F1, X1 - X0, F0 - F1, stair, 'rgba(222,150,84,0.30)'); paper(g, 505, TOP, X1 - 505, F1 - TOP, stair, 'rgba(222,150,84,0.30)');
    paper(g, X0, F2, 375, F1 - F2, lw ? '#8fa3d2' : '#cfe0f4', 'rgba(110,140,200,0.28)'); paper(g, X0, TOP, 375, F2 - TOP, lw ? '#a9cc8c' : '#9fd0a8', 'rgba(50,120,90,0.28)');
    if (lw) {                                                    // the lamps: one over the stairs, one on the wall below, one in his room
      g.save(); g.beginPath(); g.rect(X0, TOP, X1 - X0, F0 - TOP); g.clip();
      for (const [x, y, r, a] of [[806, 800, 330, 0.95 * lerp(0.35, 1, lit)], [636, 1140, 300, 0.85 * lerp(0.25, 1, lit)], [322, 646, 200, 0.95]]) { g.fillStyle = rg(g, x, y, 0, r, [0, `rgba(255,247,214,${a})`], [0.35, `rgba(255,240,186,${a * 0.62})`], [1, 'rgba(255,226,140,0)']); g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      g.restore();
      for (const [x, y, k] of [[806, 792, 1], [322, 637, 0.76]]) { pen(g, '#6b4a33', 2.4); g.beginPath(); g.moveTo(x, TOP); g.lineTo(x, y - 22 * k); g.stroke(); poly(g, [[x - 9 * k, y - 24 * k], [x + 9 * k, y - 24 * k], [x + 22 * k, y], [x - 22 * k, y]]); ink(g, '#ff9f43', { ts: 0.6 }); ell(g, x, y + 2 * k, 11 * k, 7 * k); g.fillStyle = '#fffbe6'; g.fill(); }
      if ((o.wall ?? 1) > 0.5) {                                 // seen through the front door: the hall going back, its floor and its far wall
        const D0 = DOOR; g.beginPath(); g.rect(D0.x, D0.y, D0.w, D0.h); ink(g, '#8a4e2c', { ts: 0.8 }); g.fillStyle = lg(g, D0.x, 0, D0.x + D0.w, 0, [0, 'rgba(60,24,30,0.55)'], [0.5, 'rgba(60,24,30,0)'], [1, 'rgba(60,24,30,0.45)']); g.fill();
        poly(g, [[D0.x, D0.y + D0.h], [D0.x + D0.w, D0.y + D0.h], [D0.x + D0.w - 42, D0.y + 226], [D0.x + 42, D0.y + 226]]); ink(g, '#c07a45', { ts: 0.8 });
        g.beginPath(); g.rect(D0.x + 42, D0.y + 30, D0.w - 84, 196); ink(g, '#ffd98e', { ts: 0.8 }); g.fillStyle = lg(g, 0, D0.y + 30, 0, D0.y + 226, [0, 'rgba(255,248,214,0.75)'], [1, 'rgba(222,140,60,0.30)']); g.fill();
      }
    }
    // the hall: a mat, hooks with a scarf
    R(g, 268, F0 - 7, 170, 8, 3); ink(g, '#a5463f', { ts: 0.8 }); g.fillStyle = '#7b4526'; g.fillRect(452, 1306, 84, 9); for (let i = 0; i < 3; i++) { ell(g, 466 + i * 28, 1318, 4, 6); g.fillStyle = '#5a3018'; g.fill(); } blob(g, [[461, 1318], [474, 1320], [478, 1400], [458, 1402]], 0.4); ink(g, '#e2574a', { ts: 0.6 });
    // the bedroom: a bed and a picture
    R(g, 170, 1118, 250, 58, 12); ink(g, '#e9785f', { ts: 1 }); R(g, 158, 1070, 20, 120, 5); ink(g, '#8d5230', { ts: 0.8 }); R(g, 186, 1092, 74, 36, 14); ink(g, '#ffffff', { ts: 0.8 }); R(g, 250, 948, 104, 74, 4); ink(g, '#f6cf6a', { ts: 0.8 }); g.beginPath(); g.rect(260, 958, 84, 54); ink(g, '#5fa9c9', { ts: 0.8 });
    // his room: a shelf of books, a lamp, an armchair, a rug
    R(g, 382, 640, 92, 8, 2); ink(g, '#8d5230', { ts: 0.7 }); const bk = ['#e2574a', '#2f6bdc', '#f6cf6a', '#7b4f9e', '#2fae9f', '#e9785f', '#fffaf0']; for (let i = 0; i < 7; i++) { const h = 30 + (i * 13) % 14; g.beginPath(); g.rect(388 + i * 12, 640 - h, 10, h); ink(g, bk[i], { ts: 0.5 }); }
    R(g, 146, F2 - 8, 300, 9, 4); ink(g, '#c9503f', { ts: 0.8 });
    // floors
    for (const y of [F1, F2]) { g.beginPath(); g.rect(X0, y, y === F2 ? 460 : 430, 16); ink(g, '#8d5230', { ts: 0.9 }); }
    g.beginPath(); g.rect(888, F1, X1 - 888, 16); ink(g, '#8d5230', { ts: 0.9 });
    g.beginPath(); g.rect(X0, F0 - 1, X1 - X0, 18); ink(g, '#8d5230', { ts: 0.9 });
    // the wall between his room and the landing, cut through, with its doorway
    g.beginPath(); g.rect(498, TOP, 14, 62); ink(g, '#fffaf0', { ts: 0.8 }); pen(g, 'rgba(110,90,120,0.35)', 2.4); g.stroke(); R(g, 494, 648, 22, 7, 2); ink(g, '#8d5230', { ts: 0.6 });
    flight(g, true); flight(g, false);
  }

  // the top window's curtains: k 0 = tied back at both sides, 1 = the right one drawn across
  function curtain(g, k) {
    const c = '#e2574a', cD = '#b83a30', y0 = WT.y - 6, y1 = WT.y + WT.h + 10, L0 = WT.x - 6, R0 = WT.x + WT.w + 6;
    const cloth = (x0, x1, side) => {
      const w = x1 - x0, n = Math.max(3, Math.round(w / 15)); if (w < 2) return;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); if (side > 0) g.lineTo(x1, y1); else { g.quadraticCurveTo(x1 + 2, (y0 + y1) / 2, x1 - 2, y1); } g.lineTo(x0, y1); if (side > 0) g.quadraticCurveTo(x0 - 3, (y0 + y1) / 2, x0, y0); g.closePath(); ink(g, c, { ts: 0.8 });
      pen(g, cD, 2.6); for (let i = 1; i < n; i++) { const x = x0 + (i / n) * w; g.globalAlpha *= 0.6; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 3 * (i % 2 ? 1 : -1), (y0 + y1) / 2, x, y1); g.stroke(); g.globalAlpha /= 0.6; }
    };
    cloth(L0, L0 + 26, -1); cloth(lerp(R0 - 26, L0 + 20, k), R0, 1);
    g.fillStyle = '#8d5230'; g.fillRect(L0 - 6, y0 - 3, R0 - L0 + 12, 6);
  }
  // the window seat the cat sits on: under the window, so it stands between us and whoever is in the room
  function bench(g) {
    const y = WT.y + WT.h; g.beginPath(); g.rect(178, y + 2, 218, F2 - y - 2); ink(g, '#a5653c', { ts: 0.9 }); pen(g, 'rgba(70,36,20,0.40)', 3); for (const x of [192, 294]) g.strokeRect(x, y + 18, 88, 46); R(g, 170, y - 4, 234, 12, 4); ink(g, '#d79a5f', { ts: 0.8 });
  }
  // the inner door of his room, hung on the wall by the landing: a 0 = shut (a slab, edge on, a knob on each side), 1 = thrown open into the room
  function innerDoor(g, a) {
    if (a < 0.13) { for (const k of [-1, 1]) { ell(g, 505 + k * 9, 774, 4, 4.4); g.fillStyle = '#f0c64f'; g.fill(); } g.beginPath(); g.rect(499.5, 655, 11, F2 - 655); ink(g, '#c67a3e', { ts: 0.7 }); pen(g, 'rgba(90,44,16,0.65)', 2.4); g.stroke(); return; }
    const w = 94 * a, x = 505 - w; poly(g, [[505, 652], [x, 652 + a * 9], [x, F2 + a * 5], [505, F2]]); ink(g, '#d8894a', { ts: 0.9 }); pen(g, 'rgba(110,56,20,0.55)', 2.6); g.stroke();
    if (a > 0.4) { for (const y of [676, 782]) { poly(g, [[505 - w * 0.16, y], [505 - w * 0.84, y + a * 6], [505 - w * 0.84, y + 78 + a * 2], [505 - w * 0.16, y + 78]]); g.stroke(); } ell(g, 505 - w * 0.90, 774, 3.6, 4.4); g.fillStyle = '#f0c64f'; g.fill(); }
  }

  // ------------------------------------------------------------------ the front
  // o: { wall 0..1, door 0..1 (forced open), porch 0..1 (its snow has fallen) }
  function front(g, o = {}) {
    const wall = o.wall ?? 1, holes = [WT, W1, W2, DOOR];
    const path = () => { g.beginPath(); g.rect(X0, TOP - 4, X1 - X0, F0 - TOP + 8); for (const h of holes) { g.rect(h.x, h.y, h.w, h.h); } };
    if (wall > 0.01) {
      g.save(); g.globalAlpha *= wall; path(); ink(g, YEL, { ts: 2.1, rule: 'evenodd', td: 0.55 });
      g.save(); path(); g.clip('evenodd');
      if (LOW()) { g.fillStyle = lg(g, 0, TOP, 0, F0, [0, 'rgba(255,190,120,0.10)'], [0.4, 'rgba(90,70,150,0.12)'], [1, 'rgba(60,50,140,0.34)']); g.fillRect(X0, TOP - 4, X1 - X0, F0 - TOP + 8); g.fillStyle = lg(g, X1 - 26, 0, X1, 0, [0, 'rgba(255,226,176,0)'], [0.6, 'rgba(255,226,176,0.55)'], [1, 'rgba(255,240,208,0.95)']); g.fillRect(X1 - 26, TOP - 4, 26, F0 - TOP + 8); }
      else { g.fillStyle = 'rgba(226,132,20,0.20)'; g.fillRect(X0, TOP, 34, 1000); g.fillStyle = 'rgba(255,240,170,0.28)'; g.fillRect(X1 - 60, TOP, 60, 1000); }
      // a few bricks showing, and the line of each floor
      const r = mulberry32(5); g.fillStyle = LOW() ? 'rgba(120,70,60,0.12)' : 'rgba(214,132,22,0.38)';
      for (let i = 0; i < 30; i++) { const bx = X0 + 20 + r() * (X1 - X0 - 80), by = TOP + 30 + Math.floor(r() * 50) * 18; R(g, bx, by, 30 + r() * 10, 12, 2); g.fill(); if (r() > 0.5) { R(g, bx + 20, by + 17, 30, 12, 2); g.fill(); } }
      g.fillStyle = LOW() ? 'rgba(90,60,90,0.20)' : 'rgba(214,132,22,0.30)'; for (const y of [F1 + 4, F2 + 4]) g.fillRect(X0, y, X1 - X0, 7);
      if (LOW()) {
        const warm = (x, y, rx, ry, a) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); g.fillStyle = rg(g, 0, 0, 0, rx, [0, `rgba(255,205,78,${a})`], [0.40, `rgba(252,186,74,${a * 0.86})`], [0.68, `rgba(226,146,96,${a * 0.42})`], [0.86, `rgba(190,122,130,${a * 0.14})`], [1, 'rgba(170,120,150,0)']); g.fillRect(-rx, -rx, 2 * rx, 2 * rx); g.restore(); };
        const lt = lerp(0.45, 1, o.lit ?? 1); warm(W2.x + W2.w / 2, W2.y + W2.h / 2 - 6, 262, 262, 0.92 * lt); warm(W1.x + W1.w / 2, W1.y + W1.h / 2 + 8, 262, 258, 0.92 * lt); warm(WT.x + WT.w / 2, WT.y + WT.h / 2, 236, 190, 0.85); warm(372, 1296, 300, 310, 1);
      }
      g.restore();
      // the shuttered window on the first floor
      R(g, 206, 926, 250, 156, 4); ink(g, '#fffaf0', { ts: 1 }); for (const [sx, k] of [[218, 0], [336, 1]]) { g.beginPath(); g.rect(sx, 938, 108, 132); ink(g, '#2f9c8f', { ts: 1 }); pen(g, 'rgba(10,60,58,0.45)', 3); for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(sx + 10, 950 + i * 14); g.lineTo(sx + 98, 950 + i * 14); g.stroke(); } }
      snowCap(g, 196, 1090, 270, 26, 12);
      g.restore();
    }
    if (wall < 0.99) {                                           // the glass: the house's outline and the sheen of a pane
      g.save(); g.globalAlpha *= 1 - wall; g.fillStyle = LOW() ? 'rgba(200,232,255,0.03)' : 'rgba(200,232,255,0.10)'; path(); g.fill('evenodd');
      pen(g, 'rgba(255,255,255,0.85)', 5); R(g, X0, TOP, X1 - X0, F0 - TOP, 2); g.stroke();
      g.save(); g.beginPath(); g.rect(X0, TOP, X1 - X0, F0 - TOP); g.clip(); g.fillStyle = LOW() ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.10)'; poly(g, [[X0 + 60, F0], [X0 + 190, F0], [X0 + 640, TOP], [X0 + 510, TOP]]); g.fill(); poly(g, [[X0 + 240, F0], [X0 + 280, F0], [X0 + 730, TOP], [X0 + 690, TOP]]); g.fill(); g.restore();
      g.restore();
    }
    // the roof with its snow, the chimney
    R(g, 792, 470, 82, 110, 4); ink(g, '#c9503f', { ts: 1.1 }); snowCap(g, 782, 474, 102, 26, 3, { sun: 1 });
    poly(g, [[X0 - 34, TOP + 6], [X1 + 34, TOP + 6], [X1 - 30, TOP - 62], [X0 + 30, TOP - 62]]); ink(g, '#51608a', { ts: 1.5 });
    g.save(); g.beginPath(); g.rect(-900, -900, 2900, 3400); g.rect(WT.x - 17, WT.y - 17, WT.w + 34, WT.h + 34); g.clip('evenodd'); snowCap(g, X0 - 44, TOP - 22, X1 - X0 + 88, 66, 8, { drip: 0.7, sun: 1 }); g.restore();             // not inside his window
    // window frames, bars, a sheen on the panes, snow on the sills
    const pane = (w, vs, hs, seed) => {
      g.save(); g.beginPath(); g.rect(w.x, w.y, w.w, w.h); g.clip(); g.fillStyle = LOW() ? 'rgba(255,220,140,0.06)' : 'rgba(214,240,255,0.10)'; g.fillRect(w.x, w.y, w.w, w.h); g.fillStyle = LOW() ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.14)'; poly(g, [[w.x + w.w * 0.62, w.y], [w.x + w.w * 0.76, w.y], [w.x + w.w * 0.40, w.y + w.h], [w.x + w.w * 0.26, w.y + w.h]]); g.fill(); g.restore();
      for (const v of vs) { g.beginPath(); g.rect(w.x + w.w * v - 4.5, w.y, 9, w.h); ink(g, '#fffaf0', { ts: 0.8 }); g.fillStyle = 'rgba(120,120,160,0.25)'; g.fillRect(w.x + w.w * v + 2.5, w.y, 2, w.h); }
      for (const h of hs) { g.beginPath(); g.rect(w.x, w.y + w.h * h - 4.5, w.w, 9); ink(g, '#fffaf0', { ts: 0.8 }); g.fillStyle = 'rgba(120,120,160,0.25)'; g.fillRect(w.x, w.y + w.h * h + 2.5, w.w, 2); }
      g.beginPath(); g.rect(w.x - 17, w.y - 17, w.w + 34, w.h + 34); g.rect(w.x, w.y, w.w, w.h); ink(g, '#fffaf0', { ts: 1, rule: 'evenodd' });
      if (LOW()) { g.strokeStyle = 'rgba(255,214,128,0.95)'; g.lineWidth = 4; g.strokeRect(w.x - 1, w.y - 1, w.w + 2, w.h + 2); } else { pen(g, 'rgba(110,90,120,0.28)', 3); g.strokeRect(w.x, w.y, w.w, w.h); }
      R(g, w.x - 30, w.y + w.h + 14, w.w + 60, 17, 4); ink(g, '#fffaf0', { ts: 1 }); snowCap(g, w.x - 32, w.y + w.h + 16, w.w + 64, 24, seed);
    };
    if (wall > 0.01) { g.save(); g.globalAlpha *= wall; pane(W1, [0.30, 0.80], [0.5], 41); pane(W2, [0.23, 0.77], [0.5], 42); if (!o.noTop) pane(WT, [0.745], [], 43); g.restore(); }
    // the icicles hang from the roof's edge, in front of the window's frame
    pen(g, 'rgba(225,243,255,0.95)', 7); const ri = mulberry32(9); for (let i = 0; i < 17; i++) { const ix = X0 - 20 + i * 52 + ri() * 22, il = 10 + ri() * 24; g.beginPath(); g.moveTo(ix, TOP + 4); g.lineTo(ix + 1, TOP + 4 + il); g.stroke(); }

    // the front door: closed, or hanging open on the dark hall with its jamb split
    const dk = o.door ?? 0, D0 = DOOR;
    if (dk > 0 && wall > 0.01) { g.save(); g.globalAlpha *= wall; g.fillStyle = LOW() ? 'rgba(70,24,30,0.14)' : 'rgba(46,16,40,0.46)'; g.fillRect(D0.x, D0.y, D0.w, D0.h); g.restore(); }
    if (dk < 1) { g.save(); g.translate(D0.x + (o.rattle ?? 0), 0); g.scale(1 - dk * 0.86, 1); g.beginPath(); g.rect(0, D0.y, D0.w, D0.h); ink(g, '#e24d3e', { ts: 1.1 }); pen(g, 'rgba(120,20,20,0.40)', 4); g.strokeRect(26, D0.y + 106, 138, 60); g.strokeRect(26, D0.y + 186, 138, 62); R(g, 42, D0.y + 26, 106, 58, 6); ink(g, '#8fc3dd', { ts: 0.8 }); g.stroke(); ell(g, 170, D0.y + 150, 7, 7); ink(g, '#f0c64f', { tx: 0 }); g.restore(); }
    else { g.beginPath(); g.rect(D0.x, D0.y, 25, D0.h); ink(g, '#b83a30', { ts: 1.1 }); }
    g.beginPath(); g.rect(D0.x - 16, D0.y - 16, D0.w + 32, D0.h + 16); g.rect(D0.x, D0.y, D0.w, D0.h); ink(g, '#fffaf0', { ts: 1, rule: 'evenodd' });
    if (dk > 0.02) { for (const [x, y, a, l] of [[429, 1360, -0.5, 34], [431, 1378, 0.3, 28], [427, 1392, 0.9, 24], [433, 1368, -0.1, 22]]) { g.save(); g.translate(x, y); g.rotate(a); poly(g, [[0, -5], [l, 0], [0, 5]]); ink(g, '#c98a4c', { tx: 0 }); g.restore(); } g.fillStyle = '#8d5230'; R(g, 425, 1350, 7, 52, 2); g.fill(); }
    // the porch: a little roof on brackets; its snow drops at the crack
    poly(g, [[200, 1210], [462, 1210], [442, 1170], [220, 1170]]); ink(g, '#51608a', { ts: 1 }); g.fillStyle = 'rgba(20,24,60,0.25)'; g.fillRect(D0.x - 16, 1210, D0.w + 32, 9);
    const ps = o.porch ?? 0; if (ps < 1) snowCap(g, 194, 1184, 274, 42 * (1 - ps), 17, { drip: 0.4 });
    R(g, D0.x - 26, F0 - 2, D0.w + 52, 20, 4); ink(g, '#b9c4dc', { ts: 1 });
    if (LOW()) { poly(g, [[320, 1210], [342, 1210], [346, 1232], [316, 1232]]); g.fillStyle = '#fff0b4'; g.fill(); g.strokeStyle = '#4a3a52'; g.lineWidth = 3; g.stroke(); }                              // the porch lamp
  }
  // the long blue shadow of somebody standing on the snow at (x, y): it falls toward us, away from the lit house, to the left (the sun's low on the right)
  function longShadow(g, x, y, w, len, a = 1) { if (!LOW() || a <= 0) return; if (a < 1) { g.save(); g.globalAlpha *= a; longShadow(g, x, y, w, len); g.restore(); return; } g.fillStyle = lg(g, x, y, x - len * 0.62, y + len, [0, 'rgba(58,78,164,0.50)'], [1, 'rgba(58,78,164,0.10)']); blob(g, [[x - w, y - 3], [x + w, y - 3], [x + w * 0.9 - len * 0.55, y + len * 0.86], [x - w * 0.2 - len * 0.62, y + len], [x - w * 1.3 - len * 0.58, y + len * 0.90]], 0.5); g.fill(); }
  // the porch lamp's light on whoever is at the door
  function porchLight(g, a = 1) { if (!LOW() || a <= 0) return; g.save(); g.globalAlpha *= a; g.globalCompositeOperation = 'soft-light'; g.translate(360, 1290); g.fillStyle = rg(g, 0, 0, 0, 290, [0, 'rgba(255,214,140,0.85)'], [0.5, 'rgba(255,206,130,0.45)'], [1, 'rgba(255,200,120,0)']); g.fillRect(-290, -290, 580, 580); g.restore(); }

  // ------------------------------------------------------------------ the street
  function print(g, x, y, rot, boot, a = 1) {                    // one footprint in snow, seen from above at a slant
    g.save(); g.translate(x, y); g.scale(1, 0.52); g.rotate(rot); g.globalAlpha *= a; g.fillStyle = 'rgba(96,126,192,0.62)';
    if (boot) { R(g, -15, -8, 20, 16, 7); g.fill(); R(g, 8, -6, 11, 12, 4); g.fill(); g.fillStyle = 'rgba(240,246,255,0.75)'; for (let i = 0; i < 3; i++) g.fillRect(-11 + i * 5.4, -7, 2, 14); }
    else { blob(g, [[-14, -6], [2, -8], [17, -4], [18, 4], [2, 8], [-14, 6]], 0.7); g.fill(); }
    g.restore();
  }
  function ground(g, tw, o = {}) {
    g.beginPath(); g.rect(-900, F0 - 2, 2900, 130); ink(g, '#f4f8ff', { ts: 2, td: 0.16, tl: 0 });
    g.fillStyle = 'rgba(120,150,215,0.26)'; g.fillRect(X0, F0 + 14, X1 - X0, 13); blob(g, [[-900, 1516], [-300, 1508], [120, 1520], [130, 1540], [-900, 1552]], 0.5); g.fill(); blob(g, [[952, 1512], [1400, 1506], [2000, 1512], [2000, 1544], [952, 1536]], 0.5); g.fill();
    if (LOW()) {
      g.save(); g.beginPath(); g.rect(-900, F0 + 8, 2900, 118); g.clip();
      const dr = o.door ?? 1;                                     // shut, only the porch lamp's soft pool; forced open, the hall's light falls out across the snow
      g.save(); g.translate(350, 1530); g.scale(1, 0.34); g.fillStyle = rg(g, 0, 0, 0, 230, [0, 'rgba(255,240,200,0.72)'], [0.5, 'rgba(255,236,196,0.34)'], [1, 'rgba(255,232,190,0)']); g.fillRect(-230, -230, 460, 460); g.restore();
      if (dr > 0.01) { g.fillStyle = `rgba(255,242,206,${0.86 * dr})`; poly(g, [[232, 1508], [232 + 198 * dr, 1508], [230 + 262 * dr, 1628], [170, 1628]]); g.fill(); }
      g.fillStyle = 'rgba(255,243,212,0.66)'; for (const [a, b] of [[594, 652], [662, 788], [798, 852]]) { poly(g, [[a, 1516], [b, 1516], [b + (b - 723) * 0.35, 1596], [a + (a - 723) * 0.35, 1596]]); g.fill(); }
      g.restore();
    }
    // the burglar's boot prints: along the pavement and up to the door (there on frame 0)
    for (let i = 0; i < 15; i++) print(g, 1080 - i * 44, 1568 - i * 2.1 + (i % 2) * 15, 0, true);                // toes to the door: that's the way he went
    if (o.prints) for (const [x, y, rot, boot] of o.prints) print(g, x, y, rot, boot);
    // the kerb, the road with its tyre tracks, the near bank
    g.beginPath(); g.rect(-900, 1626, 2900, 20); ink(g, '#c9d5ec', { ts: 1.2 }); g.beginPath(); g.rect(-900, 1644, 2900, 240); ink(g, '#8f97b4', { ts: 2 }); g.beginPath(); g.rect(-900, 1876, 2900, 900); ink(g, '#eef4ff', { ts: 2, td: 0.16, tl: 0 });
    g.save(); g.beginPath(); g.rect(-900, 1644, 2900, 240); g.clip(); for (const [y, h, a] of [[1652, 16, 0.75], [1704, 26, 0.55], [1770, 18, 0.5], [1822, 40, 0.8]]) { blob(g, [[-900, y], [-300, y + 6], [300, y - 2], [900, y + 5], [2000, y], [2000, y + h], [900, y + h - 5], [300, y + h + 3], [-900, y + h]], 0.6); g.fillStyle = LOW() ? `rgba(255,238,216,${Math.min(1, a * 1.22)})` : `rgba(244,248,255,${a})`; g.fill(); } g.restore();
    if (LOW()) {                                                  // the sun, low between the houses: long warm bands, and between them long blue shadows
      g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,214,150,0.95)'; for (const [a, b] of [[1010, 1120], [1190, 1215], [1290, 1420], [-250, -120]]) { poly(g, [[a, 1626], [b, 1626], [b - 760, 2400], [a - 760, 2400]]); g.fill(); } g.restore();
    }
  }
  // a slipper lying in the snow: a checked cover over the toes, the heel end open on its fluffy inside
  function slipper(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.18);
    g.fillStyle = 'rgba(96,126,192,0.42)'; ell(g, 6, 21, 80, 17); g.fill();
    blob(g, [[-72, 4], [-56, -19], [0, -25], [50, -22], [74, 0], [56, 22], [0, 27], [-54, 23]], 0.7); ink(g, '#b98a62', { ts: 0.6 });                                    // the sole
    blob(g, [[-64, 2], [-50, -14], [-8, -19], [16, -18], [18, 17], [-8, 20], [-48, 17]], 0.7); ink(g, '#fff1da', { ts: 0.6 }); g.fillStyle = 'rgba(120,70,40,0.22)'; ell(g, -20, 5, 34, 9); g.fill();
    const top = [[-2, -20], [16, -44], [50, -38], [76, -8], [68, 14], [34, 24], [4, 22], [10, 2]]; blob(g, top, 0.7); ink(g, '#8a4640', { ts: 0.6 });                    // the cover
    g.save(); blob(g, top, 0.7); g.clip(); pen(g, 'rgba(244,206,168,0.60)', 3.4); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(14 + i * 15, -48); g.lineTo(6 + i * 15, 28); g.stroke(); } for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-6, -30 + i * 16); g.quadraticCurveTo(40, -34 + i * 17, 84, -14 + i * 14); g.stroke(); } g.restore();
    for (let i = 0; i < 7; i++) { const u = i / 6; ell(g, lerp(0, 6, Math.sin(u * Math.PI)) + (u < 0.5 ? lerp(3, 9, u * 2) : lerp(9, 2, u * 2 - 1)), lerp(-26, 21, u), 9, 7.5); ink(g, '#fff1da', { tx: 0 }); }                   // its woolly edge
    g.restore();
  }
  // the police car, side on, facing left. (x, y): its middle on the road. o: { t, seat(g) draws who's in the back, brake, bob }
  function car(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y + (o.bob ?? 0)); g.scale(s, s);
    g.fillStyle = 'rgba(50,60,110,0.35)'; ell(g, 0, 4, 330, 18); g.fill();
    const cabin = [[-150, -128], [-96, -214, 0], [-40, -226], [96, -226], [150, -212], [214, -128, 1], [-150, -128, 1]];
    blob(g, cabin, 0.5); ink(g, '#f3f6fb', { ts: 1.2 });
    const glassR = () => { g.beginPath(); g.moveTo(44, -208); g.lineTo(100, -208); g.quadraticCurveTo(132, -206, 146, -190); g.lineTo(184, -134); g.lineTo(44, -134); g.closePath(); }, glassL = () => { g.beginPath(); g.moveTo(-122, -134); g.lineTo(-82, -198); g.quadraticCurveTo(-74, -208, -58, -208); g.lineTo(26, -208); g.lineTo(26, -134); g.closePath(); };
    for (const [G, back] of [[glassL, 0], [glassR, 1]]) { G(); g.fillStyle = '#3c4c66'; g.fill(); g.save(); G(); g.clip(); if (back && o.seat) o.seat(g); if (!back && o.driver) o.driver(g); g.fillStyle = 'rgba(190,226,250,0.20)'; g.fillRect(-160, -220, 380, 100); g.fillStyle = 'rgba(255,255,255,0.20)'; poly(g, back ? [[70, -215], [92, -215], [56, -130], [34, -130]] : [[-70, -215], [-40, -215], [-86, -130], [-116, -130]]); g.fill(); g.restore(); }
    blob(g, [[-320, -34, 1], [-322, -84], [-300, -112], [-150, -132], [214, -132], [312, -116], [324, -70], [320, -34, 1]], 0.45); ink(g, '#f8fafe', { ts: 1.2 });
    g.save(); blob(g, [[-320, -34, 1], [-322, -84], [-300, -112], [-150, -132], [214, -132], [312, -116], [324, -70], [320, -34, 1]], 0.45); g.clip();
    for (let i = 0; i < 22; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#2b57b8' : '#ffd23f'; g.fillRect(-330 + i * 30, -104 + j * 19, 30, 19); }
    g.fillStyle = 'rgba(60,70,120,0.18)'; g.fillRect(-340, -50, 680, 30); g.restore();
    if (o.name !== false) { R(g, -72, -66, 150, 34, 5); g.fillStyle = '#f8fafe'; g.fill(); }             // name: false where the frame would cut the word (its last three letters are a word of their own)
    if (o.name !== false) txt(g, 'POLICE', 3, -38, 40, '#22386e', { align: 'center', kind: 'semi', bg: true });
    pen(g, 'rgba(60,70,110,0.45)', 3); g.beginPath(); g.moveTo(35, -208); g.lineTo(35, -36); g.moveTo(-132, -130); g.lineTo(-128, -40); g.moveTo(196, -130); g.lineTo(176, -40); g.stroke();
    ell(g, -306, -92, 13, 17); ink(g, '#fff3c4', { tx: 0 }); R(g, 306, -106, 14, 30, 4); ink(g, '#e2352b', { tx: 0 });
    for (const wx of [-206, 204]) { ell(g, wx, -30, 50, 50); ink(g, '#23252e', { ts: 0.8 }); ell(g, wx, -30, 27, 27); ink(g, '#c5ccd8', { ts: 0.7 }); pen(g, '#7f8896', 5); for (let i = 0; i < 5; i++) { const a = (o.roll ?? 0) + i * TAU / 5; g.beginPath(); g.moveTo(wx, -30); g.lineTo(wx + Math.cos(a) * 24, -30 + Math.sin(a) * 24); g.stroke(); } }
    const on = Math.floor((o.t ?? 0) * 5) % 2;
    R(g, -40, -246, 120, 22, 9); ink(g, '#dfe5ee', { tx: 0 }); for (const k of [0, 1]) { R(g, k ? 24 : -36, -250, 52, 24, 9); g.fillStyle = on === k ? '#5fa8ff' : '#2350ad'; g.fill(); if (on === k) { ell(g, k ? 50 : -10, -240, 62, 34); g.fillStyle = rg(g, k ? 50 : -10, -240, 0, 62, [0, 'rgba(120,190,255,0.55)'], [1, 'rgba(120,190,255,0)']); g.fill(); } }
    g.restore();
  }
  // your side of the street: the sill of your window, a mug on it (screen px, not world)
  function sill(g, dy = 0) {
    g.save(); g.translate(0, dy);
    g.fillStyle = 'rgba(40,30,70,0.18)'; g.fillRect(0, 1716, 1080, 16);
    g.beginPath(); g.rect(-20, 1728, 1120, 220); ink(g, '#b9774a', { ts: 2 }); g.beginPath(); g.rect(-20, 1728, 1120, 24); ink(g, '#d89a66', { ts: 2 });
    g.restore();
  }

  window.L = { LOW, light, porchLight, longShadow, curtain, innerDoor, bench, F0, F1, F2, TOP, X0, X1, DOOR, WT, W1, W2, N, RUN, RISE, stepA, stepB, sky, neighbours, rooms, front, flight, rail, ground, print, slipper, car, sill, snowCap, paper };
})();
