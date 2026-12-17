// world.js — reel 88's park: the sky, the storm, the hills, the lawn, the tree, the shelter, the road, the bus and the two
// cars, drawn in world coordinates (1080 × 1920 at the wide's camera). Pure functions of t, seeded noise only.
(() => {
  const TAU = Math.PI * 2;
  const W = 1080, H = 1920;
  const HZ = 640;                                     // the horizon
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const rng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // ---------------------------------------------------------------- small drawing helpers
  function rr(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); }
  function poly(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
  function fillPoly(g, pts, c) { poly(g, pts); g.fillStyle = c; g.fill(); }
  // a smooth closed shape through points (Catmull-Rom as béziers)
  function smooth(g, pts) {
    const n = pts.length; g.beginPath();
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      if (i === 0) g.moveTo(p1[0], p1[1]);
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    g.closePath();
  }

  // ---------------------------------------------------------------- the sky and the sun
  function sky(g) {
    const gr = g.createLinearGradient(0, 0, 0, HZ);
    gr.addColorStop(0, '#1580e6'); gr.addColorStop(0.55, '#3fa8f2'); gr.addColorStop(1, '#9fd9ff');
    g.fillStyle = gr; g.fillRect(-600, -600, W + 1200, HZ + 600);
    // the sun, high on the left (behind the top of the frame), and its warmth on the sky
    const sx = 150, sy = 120;
    const glow = g.createRadialGradient(sx, sy, 10, sx, sy, 420);
    glow.addColorStop(0, 'rgba(255,248,210,0.95)'); glow.addColorStop(0.18, 'rgba(255,240,180,0.55)'); glow.addColorStop(1, 'rgba(255,240,180,0)');
    g.fillStyle = glow; g.fillRect(-600, -600, W + 1200, HZ + 600);
    ell(g, sx, sy, 70, 70); g.fillStyle = '#fff6c9'; g.fill();
    // two small fair-weather clouds on the sunny side
    cloudlet(g, 470, 610, 1.0); cloudlet(g, 120, 640, 0.75);
  }
  function cloudlet(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(255,255,255,0.92)';
    [[-60, 8, 34], [-22, -10, 44], [22, -4, 38], [58, 10, 28], [0, 14, 40]].forEach(([dx, dy, r]) => { ell(g, dx, dy, r, r * 0.8); g.fill(); });
    g.fillStyle = 'rgba(190,220,245,0.6)'; rr(g, -92, 14, 180, 22, 11); g.fill();
    g.restore();
  }

  // ---------------------------------------------------------------- the storm (right of the horizon)
  // flick(t): the storm's inner flicker, 0..1 (bright for a frame or two, seeded times)
  const FLICKS = [0.0, 1.35, 2.9, 4.1, 6.45, 6.62, 7.8, 9.05, 13.4, 16.2, 19.7, 23.1, 26.0, 33.5, 37.2, 40.1];
  function flick(t) {
    let v = 0;
    for (const f of FLICKS) { const d = t - f; if (d >= 0 && d < 0.3) v = Math.max(v, d < 0.07 ? 1 : 1 - (d - 0.07) / 0.23); }
    return v;
  }
  const STORM_PUFFS = (() => {
    const r = rng(8801), P = [];
    // the tower: puffs climbing from the base to the anvil
    for (let i = 0; i < 28; i++) {
      const k = i / 27;
      P.push({ x: lerp(560, 1060, r()) + (k < 0.5 ? 0 : 40), y: lerp(540, 300, k) + (r() - 0.5) * 40, r: lerp(70, 112, r()) * (1 - 0.25 * k) });
    }
    // the anvil: a long flat shelf leaning out over the park
    for (let i = 0; i < 16; i++) P.push({ x: lerp(480, 1140, i / 15), y: 262 + (r() - 0.5) * 26, r: lerp(46, 70, r()) });
    // the base: a dark ragged floor
    for (let i = 0; i < 12; i++) P.push({ x: lerp(520, 1120, i / 11), y: 556 + (r() - 0.5) * 20, r: lerp(50, 72, r()) });
    return P;
  })();
  function storm(g, t, o = {}) {
    const fl = o.flick ?? flick(t);
    g.save();
    // the rain shafts under the base, to the horizon
    const rg = g.createLinearGradient(0, 550, 0, HZ + 10);
    rg.addColorStop(0, 'rgba(48,54,82,0.9)'); rg.addColorStop(1, 'rgba(96,104,134,0.45)');
    g.fillStyle = rg;
    poly(g, [[548, 548], [1130, 548], [1130, HZ + 8], [600, HZ + 8], [575, 600]]); g.fill();
    g.strokeStyle = 'rgba(150,160,190,0.25)'; g.lineWidth = 3;
    for (let i = 0; i < 26; i++) { const x = 580 + i * 22; g.beginPath(); g.moveTo(x, 560); g.lineTo(x - 24, HZ + 4); g.stroke(); }
    // the cloud: a dark body, a thin sunlit rim on the left, flicker inside
    const body = fl > 0 ? `rgb(${Math.round(lerp(40, 96, fl))},${Math.round(lerp(45, 102, fl))},${Math.round(lerp(70, 140, fl))})` : '#2c3150';
    g.fillStyle = '#69709a';
    for (const p of STORM_PUFFS) { ell(g, p.x - p.r * 0.06, p.y - p.r * 0.05, p.r, p.r * 0.88); g.fill(); }
    g.fillStyle = body;
    for (const p of STORM_PUFFS) { ell(g, p.x + p.r * 0.03, p.y + p.r * 0.03, p.r * 0.97, p.r * 0.86); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.05)';
    for (const p of STORM_PUFFS) if (p.y < 380) { ell(g, p.x - p.r * 0.2, p.y - p.r * 0.2, p.r * 0.6, p.r * 0.5); g.fill(); }
    // the underside, darker
    g.fillStyle = 'rgba(18,20,34,0.55)';
    for (const p of STORM_PUFFS) if (p.y > 500) { ell(g, p.x, p.y + 12, p.r * 0.9, p.r * 0.5); g.fill(); }
    g.restore();
  }
  // a jagged bolt from (x0,y0) to (x1,y1): an array of points (seeded, stable for its seed)
  function boltPath(x0, y0, x1, y1, seed, n = 12, jag = 0.22) {
    const r = rng(seed), pts = [[x0, y0]], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    for (let i = 1; i < n; i++) {
      const k = i / n, off = (r() - 0.5) * 2 * jag * L / n * 2.2;
      pts.push([x0 + dx * k + nx * off, y0 + dy * k + ny * off]);
    }
    pts.push([x1, y1]);
    return pts;
  }
  // draw a bolt: glow, then core; k = 0..1 how much of it has grown (from the top), a = brightness
  function bolt(g, pts, k = 1, a = 1, w = 7) {
    if (a <= 0 || k <= 0) return;
    const n = pts.length - 1, m = k * n, full = Math.floor(m);
    const path = () => {
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i <= Math.min(full, n); i++) g.lineTo(pts[i][0], pts[i][1]);
      if (full < n) { const f = m - full, A = pts[full], B = pts[full + 1]; g.lineTo(lerp(A[0], B[0], f), lerp(A[1], B[1], f)); }
    };
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.globalAlpha *= a;
    path(); g.strokeStyle = 'rgba(140,190,255,0.35)'; g.lineWidth = w * 5; g.stroke();
    path(); g.strokeStyle = 'rgba(255,245,180,0.75)'; g.lineWidth = w * 2.2; g.stroke();
    path(); g.strokeStyle = '#ffffff'; g.lineWidth = w; g.stroke();
    g.restore();
  }

  // ---------------------------------------------------------------- the hills, the road, the lawn
  function land(g, t) {
    // far hills over the rain's foot
    g.fillStyle = '#86c48f';
    smooth(g, [[-200, HZ + 30], [-60, 608], [160, 598], [360, 616], [560, 600], [760, 612], [960, 596], [1280, 616], [1280, HZ + 60], [-200, HZ + 60]]); g.fill();
    g.fillStyle = '#5fae72';
    for (let i = 0; i < 26; i++) { const x = -40 + i * 46, y = 620 + 6 * Math.sin(i * 1.7); ell(g, x, y, 22, 16); g.fill(); }
    // the back road, where the bus runs
    g.fillStyle = '#9aa1ab'; g.fillRect(-200, 660, W + 400, 30);
    g.fillStyle = '#c9ced5'; for (let i = 0; i < 20; i++) g.fillRect(-180 + i * 80, 673, 40, 4);
    g.fillStyle = '#78b85f'; g.fillRect(-200, 690, W + 400, 6);
    // the lawn
    const lg = g.createLinearGradient(0, 694, 0, H);
    lg.addColorStop(0, '#86d36a'); lg.addColorStop(0.45, '#6cc757'); lg.addColorStop(1, '#55b647');
    g.fillStyle = lg; g.fillRect(-400, 694, W + 800, H - 694 + 400);
    // mowing stripes, wider as they come near
    g.save(); g.globalAlpha = 0.12; g.fillStyle = '#ffffff';
    let y = 706, w = 18;
    for (let i = 0; i < 18 && y < H; i++) { if (i % 2) g.fillRect(-400, y, W + 800, w); y += w; w *= 1.16; }
    g.restore();
    // the rise the tree stands on
    g.fillStyle = '#7fd062'; ell(g, 180, 955, 320, 92); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)'; ell(g, 130, 930, 210, 50); g.fill();
  }

  // the path from the bottom into the park, and the parking strip along the front
  function pathAndParking(g) {
    g.fillStyle = '#ecdcae';
    poly(g, [[436, 1240], [560, 1240], [600, 1022], [586, 1012], [552, 1012], [544, 1022]]); g.fill();
    g.fillStyle = '#d8c48f';
    poly(g, [[436, 1240], [452, 1240], [548, 1022], [544, 1022]]); g.fill();
    // the kerb and the parking strip
    g.fillStyle = '#e9e5dc'; g.fillRect(-200, 1232, W + 400, 14);
    const pg = g.createLinearGradient(0, 1246, 0, 1560);
    pg.addColorStop(0, '#8e949e'); pg.addColorStop(1, '#7c838e');
    g.fillStyle = pg; g.fillRect(-200, 1246, W + 400, 330);
    // bay lines
    g.fillStyle = 'rgba(255,255,255,0.55)';
    [30, 500, 1000].forEach((x) => { poly(g, [[x, 1252], [x + 8, 1252], [x - 2, 1556], [x - 10, 1556]]); g.fill(); });
    // the far kerb (in the caption band) and grass below
    g.fillStyle = '#e9e5dc'; g.fillRect(-200, 1568, W + 400, 14);
    g.fillStyle = '#55b647'; g.fillRect(-400, 1582, W + 800, 600);
    // flowers along the front
    const r = rng(4410);
    for (let i = 0; i < 60; i++) {
      const x = r() * (W + 200) - 100, yy = 1600 + r() * 280, c = ['#ffffff', '#ffe066', '#ff8fb1'][i % 3];
      g.fillStyle = c; ell(g, x, yy, 7, 5); g.fill();
    }
  }

  // ---------------------------------------------------------------- the lone tree
  const TREE = { x: 176, y: 936 };                     // the trunk's foot
  const CROWN = (() => {
    const r = rng(1201), P = [];
    for (let i = 0; i < 22; i++) {
      const a = r() * TAU, d = Math.sqrt(r());
      P.push({ x: TREE.x + Math.cos(a) * 160 * d, y: TREE.y - 256 + Math.sin(a) * 110 * d, r: lerp(56, 82, r()) });
    }
    return P;
  })();
  function tree(g, t, o = {}) {
    const sway = o.sway ?? 0;                          // wind: the crown leans, 0..1
    const tx = TREE.x, ty = TREE.y;
    g.save();
    // shadow
    g.fillStyle = 'rgba(30,80,30,0.25)'; ell(g, tx + 60, ty + 8, 150, 26); g.fill();
    // trunk and roots
    g.fillStyle = '#7a4f2c';
    poly(g, [[tx - 34, ty], [tx - 58, ty + 6], [tx - 24, ty - 8], [tx - 18, ty - 170], [tx - 44, ty - 216], [tx - 6, ty - 190],
      [tx + 4, ty - 232], [tx + 16, ty - 188], [tx + 50, ty - 216], [tx + 24, ty - 166], [tx + 26, ty - 8], [tx + 60, ty + 6], [tx + 34, ty]]);
    g.fill();
    g.fillStyle = '#5f3c20'; poly(g, [[tx + 8, ty - 4], [tx + 26, ty - 8], [tx + 24, ty - 166], [tx + 10, ty - 170]]); g.fill();
    // the crown, three tones, leaning with the wind
    const lean = (p) => [p.x + sway * 18 * ((TREE.y - p.y) / 260), p.y];
    g.fillStyle = '#2b7f38';
    for (const p of CROWN) { const [x, y] = lean(p); ell(g, x + 6, y + 8, p.r, p.r * 0.86); g.fill(); }
    g.fillStyle = '#3f9e45';
    for (const p of CROWN) { const [x, y] = lean(p); ell(g, x, y, p.r * 0.9, p.r * 0.78); g.fill(); }
    g.fillStyle = '#63bd58';
    for (const p of CROWN) { const [x, y] = lean(p); if (p.x < TREE.x + 40) { ell(g, x - p.r * 0.25, y - p.r * 0.3, p.r * 0.45, p.r * 0.36); g.fill(); } }
    g.restore();
  }
  const TREE_TOP = { x: TREE.x - 10, y: TREE.y - 360 };

  // ---------------------------------------------------------------- the shelter: a roof on four posts, open all round
  const SH = { x0: 452, x1: 770, yb: 1010, yr: 786 };   // front posts' feet at yb, the roof's eave at yr
  function shelterBack(g) {
    const { x0, x1, yb, yr } = SH;
    g.save();
    g.fillStyle = 'rgba(40,90,40,0.22)'; ell(g, (x0 + x1) / 2 + 20, yb + 6, 170, 24); g.fill();
    // back posts (shorter, set in)
    g.fillStyle = '#8f5a2e';
    g.fillRect(x0 + 38, yr - 6, 14, yb - yr - 44); g.fillRect(x1 - 52, yr - 6, 14, yb - yr - 44);
    g.fillStyle = '#a8693a'; rr(g, x0 + 56, yb - 74, x1 - x0 - 112, 18, 4); g.fill();               // the back bench
    g.restore();
  }
  function shelterFront(g) {
    const { x0, x1, yb, yr } = SH;
    g.save();
    g.fillStyle = '#c98a4f'; rr(g, x0 + 40, yb - 112, x1 - x0 - 80, 26, 5); g.fill();               // the table's top
    g.fillStyle = '#9b5f31'; g.fillRect(x0 + 66, yb - 88, 14, 56); g.fillRect(x1 - 80, yb - 88, 14, 56);
    g.fillStyle = '#b47a3f'; rr(g, x0 + 30, yb - 46, x1 - x0 - 60, 16, 4); g.fill();                 // the front bench
    // front posts
    g.fillStyle = '#a0662f'; g.fillRect(x0, yr, 18, yb - yr); g.fillRect(x1 - 18, yr, 18, yb - yr);
    g.fillStyle = '#7d4c22'; g.fillRect(x0 + 12, yr, 6, yb - yr); g.fillRect(x1 - 6, yr, 6, yb - yr);
    // the roof: a gable seen from the front and a little above
    g.fillStyle = '#c4452f'; poly(g, [[x0 - 44, yr + 6], [x1 + 44, yr + 6], [x1 - 12, yr - 84], [x0 + 12, yr - 84]]); g.fill();
    g.fillStyle = '#e05a3e'; poly(g, [[x0 - 40, yr + 6], [x1 + 40, yr + 6], [x1 + 24, yr - 10], [x0 - 24, yr - 10]]); g.fill();
    g.fillStyle = '#9b3424'; g.fillRect(x0 - 42, yr + 4, x1 - x0 + 84, 10);
    // shingle lines
    g.strokeStyle = 'rgba(120,30,20,0.35)'; g.lineWidth = 3;
    for (let i = 1; i < 5; i++) { const y = yr - 10 - i * 15, k = i / 5; g.beginPath(); g.moveTo(x0 - 24 + 34 * k, y); g.lineTo(x1 + 24 - 34 * k, y); g.stroke(); }
    g.restore();
  }

  // ---------------------------------------------------------------- the bus (the cameo rides it) on the back road
  function bus(g, x, o = {}) {
    const y = 678, L = 150, Hh = 44;
    g.save(); g.translate(x, y);
    g.fillStyle = '#f2b632'; rr(g, -L / 2, -Hh, L, Hh, 8); g.fill();
    g.fillStyle = '#d99a1e'; g.fillRect(-L / 2, -10, L, 8);
    g.fillStyle = '#bfe3f2'; for (let i = 0; i < 6; i++) { rr(g, -L / 2 + 10 + i * 22, -Hh + 8, 17, 14, 3); g.fill(); }
    // the man with the mole at the fourth window: maroon cap, a glass of chai
    if (o.cameo) {
      const wx = -L / 2 + 10 + 3 * 22 + 8, wy = -Hh + 17;
      g.fillStyle = '#c89a76'; ell(g, wx, wy + 1, 4.2, 4.6); g.fill();
      g.fillStyle = '#7a1f2b'; rr(g, wx - 5, wy - 6, 10, 5, 2); g.fill(); g.fillRect(wx - 1, wy - 3, 8, 2);
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(wx + 4, wy + 2, 3, 4);
    }
    g.fillStyle = '#2a2a2e'; ell(g, -L / 2 + 28, 0, 9, 9); g.fill(); ell(g, L / 2 - 28, 0, 9, 9); g.fill();
    g.restore();
  }

  window.WD = { W, H, HZ, TAU, clamp, lerp, rng, rr, ell, poly, fillPoly, smooth, sky, cloudlet, storm, flick, boltPath, bolt,
    land, pathAndParking, tree, TREE, TREE_TOP, CROWN, shelterBack, shelterFront, SH, bus };
})();
