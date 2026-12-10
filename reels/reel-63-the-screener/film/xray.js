// xray.js: the X-ray screen's world (reel 63). Every item is drawn in image coordinates (screen px at zoom 1) onto a white
// field with 'multiply', so overlaps darken as in a dual-energy image: organic orange, mixed green, metal blue, dense near
// black. Pure drawing: no state, no randomness except seeded tables made once at load.
(() => {
  const TAU = Math.PI * 2;
  const M = {
    o1: '#fdecd6', o2: '#f9d2a4', o3: '#f0ae6a', o4: '#d88a43', o5: '#a15e27',
    g1: '#e8f5de', g2: '#c9e9b4', g3: '#9ad38f', g4: '#64ab6c', g5: '#3f7b50',
    b1: '#e1e9fb', b2: '#b6caf3', b3: '#829fe3', b4: '#4d69c8', b5: '#2a3f94', k: '#141a36',
  };
  const R = (seed) => C.mulberry32(seed);

  // ------------------------------------------------------------------ primitives (paths in the current transform)
  function rr(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
  function poly(pts, close = true) { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (close) p.closePath(); return p; }
  // a smooth closed shape through points (Catmull-Rom → Bézier)
  function smooth(pts, close = true) {
    const p = new Path2D(), n = pts.length, P = (i) => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    p.moveTo(...P(0));
    for (let i = 0; i < (close ? n : n - 1); i++) {
      const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
      p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    if (close) p.closePath();
    return p;
  }
  const fill = (g, p, c) => { g.fillStyle = c; g.fill(p); };
  const line = (g, p, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(p); };
  function seg(pts) { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; }
  // a cable along a smooth path: insulation (organic) over a metal core
  function cable(g, pts, w = 8, ins = M.o2, core = M.b3) {
    const p = smooth(pts, false);
    line(g, p, ins, w); line(g, p, core, Math.max(1.5, w * 0.34));
  }
  // a rod or tube between two points, thicker in the middle of its width (lighter rim, darker core)
  function rod(g, x0, y0, x1, y1, w, rim, core) {
    line(g, seg([[x0, y0], [x1, y1]]), rim, w);
    if (core) line(g, seg([[x0, y0], [x1, y1]]), core, w * 0.45);
  }
  // a gradient across an axis: the material is thicker in the middle
  function band(g, x0, y0, x1, y1, edge, mid) {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, edge); gr.addColorStop(0.5, mid); gr.addColorStop(1, edge);
    return gr;
  }
  function coil(g, x0, x1, cy, h, n, col, w) {
    g.strokeStyle = col; g.lineWidth = w;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * (i / n);
      g.beginPath(); g.ellipse(x, cy, Math.max(2, (x1 - x0) / n * 0.55), h / 2, 0, 0, TAU); g.stroke();
    }
  }
  function screws(g, pts, r = 4, c = M.b4) { g.fillStyle = c; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }

  // ------------------------------------------------------------------ bags and everyday things
  // a soft bag from above: fabric edge, seams, a zip along one side with its pulls, D-rings and feet
  function bag(g, w, h, o = {}) {
    const x0 = -w / 2, y0 = -h / 2, r = o.r ?? 56;
    const shell = rr(x0, y0, w, h, r);
    fill(g, shell, M.o1);
    line(g, shell, M.o2, 7);
    line(g, rr(x0 + 16, y0 + 16, w - 32, h - 32, r - 14), M.o2, 2.5);
    const zy = o.zipY ?? y0 + 30;                                  // the zip: teeth as a fine metal dash
    g.setLineDash([3, 3]); line(g, seg([[x0 + 70, zy], [x0 + w - 70, zy]]), M.b3, 5); g.setLineDash([]);
    const zp = o.pull ?? 0.62;
    for (const dx of [0, 26]) { const px = x0 + 70 + (w - 140) * zp + dx; fill(g, rr(px - 5, zy - 6, 10, 26, 4), M.b4); }
    for (const sx of [-1, 1]) {                                     // D-rings at the ends, straps running in
      g.lineWidth = 6; g.strokeStyle = M.b3; g.beginPath(); g.ellipse(sx * (w / 2 - 8), 0, 9, 16, 0, 0, TAU); g.stroke();
      fill(g, rr(sx > 0 ? w / 2 - 70 : -w / 2 + 10, -14, 60, 28, 6), M.o2);
    }
    for (const [fx, fy] of [[x0 + 44, y0 + h - 22], [x0 + w - 44, y0 + h - 22], [x0 + 44, y0 + 22], [x0 + w - 44, y0 + 22]]) screws(g, [[fx, fy]], 6, M.b3);
  }
  // folded clothes: a soft slab with folds, a collar and buttons for a shirt, a zip and rivets for jeans
  function garment(g, x, y, w, h, rot, kind = 'shirt', seed = 1) {
    const r = R(seed);
    g.save(); g.translate(x, y); g.rotate(rot);
    const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([a, b]) => [a + (r() - 0.5) * 10, b + (r() - 0.5) * 10]);
    const body = smooth([pts[0], [0, -h / 2 - 4], pts[1], [w / 2 + 3, 0], pts[2], [0, h / 2 + 4], pts[3], [-w / 2 - 3, 0]]);
    fill(g, body, kind === 'jeans' ? M.o2 : M.o1);
    line(g, body, M.o2, 3);
    g.strokeStyle = M.o2; g.lineWidth = 3;
    for (let i = 1; i <= 3; i++) {                                 // folds
      const yy = -h / 2 + (h * i) / 4 + (r() - 0.5) * 12;
      g.beginPath(); g.moveTo(-w / 2 + 10, yy); g.quadraticCurveTo(0, yy + (r() - 0.5) * 18, w / 2 - 10, yy + (r() - 0.5) * 8); g.stroke();
    }
    if (kind === 'shirt') {
      line(g, smooth([[-30, -h / 2 + 6], [0, -h / 2 + 30], [30, -h / 2 + 6]], false), M.o3, 4);
      screws(g, [0, 1, 2, 3].map((i) => [0, -h / 2 + 46 + i * (h - 70) / 4]), 3.5, M.b2);
    } else if (kind === 'jeans') {
      fill(g, rr(-w / 2 + 14, -10, w - 28, 22, 6), M.o2);
      rod(g, w * 0.12, -h / 2 + 18, w * 0.12, -h / 2 + 60, 5, M.b3);
      screws(g, [[-w * 0.28, -h / 2 + 22], [w * 0.36, -h / 2 + 22], [w * 0.36, -h / 2 + 46]], 4, M.b4);
      fill(g, rr(w * 0.08, -h / 2 + 6, 30, 16, 4), M.b4);
    } else if (kind === 'knit') {
      g.setLineDash([2, 5]); line(g, rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 18), M.o3, 3); g.setLineDash([]);
    }
    g.restore();
  }
  function laptop(g, x, y, w, h, rot = 0) {
    g.save(); g.translate(x, y); g.rotate(rot);
    const body = rr(-w / 2, -h / 2, w, h, 14);
    fill(g, body, M.g2); line(g, body, M.g3, 4);
    fill(g, rr(-w / 2 + 14, -h / 2 + 14, w - 28, h * 0.52, 8), M.g1);            // the board
    for (let i = 0; i < 6; i++) fill(g, rr(-w / 2 + 18 + i * (w - 36) / 6, h / 2 - 70, (w - 36) / 6 - 8, 54, 8), M.g3);   // battery cells
    fill(g, rr(-w / 2 + 30, -h / 2 + 26, w * 0.22, h * 0.2, 4), M.b2);           // chips
    fill(g, rr(-w / 2 + 30 + w * 0.26, -h / 2 + 30, w * 0.12, h * 0.12, 3), M.b3);
    fill(g, rr(w * 0.1, -h / 2 + 24, w * 0.3, h * 0.08, 3), M.b2);
    g.lineWidth = 3; g.strokeStyle = M.b2; g.beginPath(); g.arc(w * 0.28, -h * 0.05, h * 0.13, 0, TAU); g.stroke();   // fan
    for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU; rod(g, w * 0.28, -h * 0.05, w * 0.28 + Math.cos(a) * h * 0.12, -h * 0.05 + Math.sin(a) * h * 0.12, 2.5, M.b2); }
    cable(g, [[-w * 0.1, -h * 0.08], [w * 0.05, -h * 0.14], [w * 0.2, -h * 0.07]], 7, M.b2, M.b3);           // a heat pipe
    rod(g, -w / 2 + 10, -h / 2 + 4, w / 2 - 10, -h / 2 + 4, 8, M.b2, M.b3);      // the hinge
    screws(g, [[-w / 2 + 12, h / 2 - 12], [w / 2 - 12, h / 2 - 12], [-w / 2 + 12, -h / 2 + 14], [w / 2 - 12, -h / 2 + 14], [0, h / 2 - 12], [0, -h / 2 + 14]], 4.5);
    g.restore();
  }
  function charger(g, x, y, rot, cablePts) {
    g.save(); g.translate(x, y); g.rotate(rot);
    fill(g, rr(-40, -26, 80, 52, 10), M.g2); fill(g, rr(-20, -16, 34, 32, 4), M.b4); coil(g, -16, 10, 0, 26, 5, M.b3, 2.5);
    rod(g, 40, -8, 54, -8, 6, M.b4); rod(g, 40, 8, 54, 8, 6, M.b4);
    g.restore();
    if (cablePts) cable(g, cablePts, 7, M.o2, M.b3);
  }
  function bottle(g, x, y, w, h, rot = 0, fillK = 0.7) {
    g.save(); g.translate(x, y); g.rotate(rot);
    const body = smooth([[-w / 2, -h / 2 + 22], [-w / 2 + 4, h / 2 - 6], [0, h / 2], [w / 2 - 4, h / 2 - 6], [w / 2, -h / 2 + 22], [w * 0.22, -h / 2 + 10], [-w * 0.22, -h / 2 + 10]]);
    fill(g, body, M.o1);
    g.save(); g.clip(body); fill(g, rr(-w, -h / 2 + h * (1 - fillK), w * 2, h, 0), M.o3); g.restore();
    line(g, body, M.o2, 3);
    fill(g, rr(-w * 0.24, -h / 2 - 4, w * 0.48, 18, 4), M.g3);
    g.restore();
  }
  function toothbrush(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    fill(g, rr(-70, -6, 140, 12, 6), M.o2); fill(g, rr(46, -9, 26, 18, 4), M.o3);
    g.restore();
  }
  function phone(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    fill(g, rr(-36, -74, 72, 148, 12), M.g2); fill(g, rr(-28, -40, 56, 80, 6), M.g3); fill(g, rr(-20, -64, 26, 22, 6), M.b3);
    screws(g, [[-8, -53]], 6, M.b4);
    g.restore();
  }
  function shoe(g, x, y, rot, sx = 1) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, 1);
    const sole = smooth([[-110, -10], [-90, -38], [10, -42], [100, -30], [118, 0], [100, 30], [10, 40], [-90, 34]]);
    fill(g, sole, M.o2); line(g, sole, M.o4, 9);
    for (let i = 0; i < 5; i++) screws(g, [[-40 + i * 22, -14], [-40 + i * 22, 14]], 4, M.b3);
    g.restore();
  }
  function book(g, x, y, w, h, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    fill(g, rr(-w / 2, -h / 2, w, h, 4), M.o2); fill(g, rr(-w / 2 + 8, -h / 2 + 6, w - 16, h - 12, 2), M.o3);
    line(g, seg([[-w / 2 + 6, -h / 2], [-w / 2 + 6, h / 2]]), M.o4, 4);
    g.restore();
  }
  function duck(g, x, y, s = 1, rot = 0) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    const b = smooth([[-58, 10], [-50, -20], [-10, -20], [6, -48], [34, -58], [58, -42], [74, -36], [56, -26], [40, -14], [56, 6], [40, 34], [-30, 36]]);
    fill(g, b, M.o2); line(g, b, M.o3, 4);
    screws(g, [[38, -44]], 4, M.o4);
    g.restore();
  }
  function kettle(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    const b = smooth([[-80, 70], [-86, -30], [-60, -70], [50, -70], [74, -30], [70, 70]]);
    fill(g, b, M.o2); line(g, b, M.o3, 5);
    fill(g, rr(-76, 52, 144, 22, 6), M.b4); coil(g, -60, 50, 62, 12, 10, M.b5, 2);   // the element
    line(g, smooth([[70, -40], [120, -30], [124, 40], [72, 50]], false), M.o3, 16);    // the handle
    fill(g, poly([[-84, -40], [-132, -62], [-130, -50], [-86, -16]]), M.o3);          // the spout
    g.restore();
  }
  function thermos(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    const b = rr(-150, -40, 300, 80, 30);
    g.fillStyle = band(g, 0, -40, 0, 40, M.b2, M.b3); g.fill(b); line(g, b, M.b4, 6);
    line(g, rr(-138, -30, 276, 60, 24), M.b3, 3);
    fill(g, rr(150, -34, 46, 68, 10), M.o3);
    g.restore();
  }
  function robot(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    fill(g, rr(-40, -96, 80, 64, 12), M.o3); screws(g, [[-16, -66], [16, -66]], 8, M.b3);   // head, eyes
    rod(g, 0, -96, 0, -120, 5, M.b3); screws(g, [[0, -124]], 7, M.b4);                     // antenna
    fill(g, rr(-56, -28, 112, 96, 14), M.o2); fill(g, rr(-26, -6, 52, 40, 6), M.b4);        // body, battery
    rod(g, -56, -10, -92, 30, 16, M.o3); rod(g, 56, -10, 92, 30, 16, M.o3);
    rod(g, -30, 68, -34, 116, 18, M.o3); rod(g, 30, 68, 34, 116, 18, M.o3);
    screws(g, [[-56, -10], [56, -10], [-30, 68], [30, 68]], 6, M.b3);
    g.restore();
  }
  function umbrella(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    fill(g, smooth([[-200, 0], [-150, -22], [120, -26], [170, -8], [170, 8], [120, 26], [-150, 22]]), M.o1);
    for (let i = 0; i < 6; i++) rod(g, -190, -2 + i * 0.8, 160, -18 + i * 7, 3, M.b3);
    rod(g, -230, 0, 190, 0, 7, M.b3, M.b4);
    line(g, smooth([[190, 0], [230, -4], [244, 22], [226, 40]], false), M.o3, 12);
    g.restore();
  }
  function headphones(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    line(g, smooth([[-70, 30], [-64, -30], [0, -66], [64, -30], [70, 30]], false), M.b3, 9);
    for (const sx of [-1, 1]) { fill(g, rr(sx * 70 - 26, 18, 52, 64, 20), M.o3); fill(g, rr(sx * 70 - 12, 34, 24, 30, 8), M.b4); }
    g.restore();
  }
  function scissors(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    fill(g, poly([[0, -4], [120, -10], [124, -4], [0, 6]]), M.b4); fill(g, poly([[0, 4], [118, 14], [120, 6], [0, -4]]), M.b4);
    for (const s of [-1, 1]) { g.lineWidth = 9; g.strokeStyle = M.o3; g.beginPath(); g.ellipse(-30, s * 22, 22, 15, 0, 0, TAU); g.stroke(); }
    screws(g, [[4, 0]], 5, M.b5);
    g.restore();
  }

  // ------------------------------------------------------------------ the three gun shapes that aren't guns
  function waterPistol(g, x, y, s, rot) {                         // a chunky toy: a round tank of water on top, a pump under the barrel
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    const body = smooth([[-150, -20], [-150, 16], [-40, 20], [-20, 34], [-10, 120], [36, 126], [50, 26], [110, 20], [130, -6], [120, -26], [-60, -30]]);
    fill(g, body, M.o3); line(g, body, M.o4, 5);
    g.lineWidth = 0; const tank = smooth([[-70, -24], [-74, -84], [-20, -112], [50, -100], [72, -60], [60, -26]]);
    fill(g, tank, M.o1); g.save(); g.clip(tank); fill(g, rr(-120, -78, 240, 80, 0), M.o3); g.restore(); line(g, tank, M.o3, 4);
    fill(g, rr(-140, 28, 90, 26, 10), M.o4);                       // the pump
    line(g, smooth([[-4, 30], [-18, 58], [6, 84]], false), M.o4, 8);   // the trigger
    fill(g, rr(-170, -12, 24, 22, 6), M.o4);                       // the nozzle
    g.restore();
  }
  function glueGun(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    const body = smooth([[-120, -30], [70, -36], [96, -20], [94, 22], [40, 30], [44, 140], [0, 146], [-12, 36], [-110, 26]]);
    fill(g, body, M.o2); line(g, body, M.o3, 5);
    fill(g, rr(-110, -14, 120, 26, 8), M.b2);                       // the heating chamber
    fill(g, poly([[-150, -6], [-112, -12], [-112, 8], [-150, 2]]), M.b4);   // the metal nozzle
    screws(g, [[-154, -2]], 5, M.b5);
    fill(g, rr(20, -12, 170, 22, 10), M.o3);                        // a glue stick, fed in at the back
    line(g, smooth([[-6, 40], [-24, 70], [-6, 100]], false), M.o3, 9);   // the trigger
    cable(g, [[22, 146], [30, 200], [120, 210], [200, 190]], 7, M.o2, M.b3);
    g.restore();
  }
  function straightener(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    fill(g, rr(-170, -34, 300, 30, 14), M.o2); fill(g, rr(-170, 4, 300, 30, 14), M.o2);
    fill(g, rr(-160, -26, 120, 16, 4), M.b3); fill(g, rr(-160, 10, 120, 16, 4), M.b3);
    screws(g, [[118, 0]], 10, M.b4);
    cable(g, [[130, 0], [180, 10], [230, 60], [210, 110]], 7, M.o2, M.b3);
    g.restore();
  }

  // ------------------------------------------------------------------ the hairdryer and the pistol (local: facing left, origin at the rear of the barrel's axis)
  const DRYER = {
    rear: smooth([[-96, -52], [-40, -58], [-6, -42], [4, 0], [-6, 42], [-40, 58], [-96, 52]]),
    barrel: rr(-262, -43, 180, 86, 14),
    nozzle: poly([[-252, -41], [-330, -25], [-338, -19], [-338, 19], [-330, 25], [-252, 41]]),
    handle: smooth([[-184, 34], [-110, 34], [-96, 110], [-82, 188], [-98, 206], [-128, 210], [-146, 200], [-164, 120]]),
  };
  // its outline, one closed shape, for the white line at the end
  DRYER.out = smooth([[-338, -19], [-330, -26], [-252, -43], [-96, -46], [-40, -58], [-6, -42], [4, 0], [-6, 42], [-40, 58], [-100, 46],
    [-96, 110], [-82, 188], [-98, 206], [-128, 210], [-146, 200], [-164, 120], [-184, 44], [-252, 43], [-330, 26], [-338, 19]]);
  function hairdryer(g) {
    g.fillStyle = band(g, 0, -58, 0, 58, M.o2, M.o3); g.fill(DRYER.rear);
    g.fillStyle = band(g, 0, -43, 0, 43, M.o2, M.o3); g.fill(DRYER.barrel);
    g.fillStyle = band(g, 0, -40, 0, 40, M.o1, M.o2); g.fill(DRYER.nozzle);
    g.fillStyle = band(g, -184, 0, -90, 0, M.o2, M.o3); g.fill(DRYER.handle);
    line(g, DRYER.barrel, M.o4, 5); line(g, DRYER.nozzle, M.o4, 5); line(g, DRYER.handle, M.o4, 5); line(g, DRYER.rear, M.o4, 5);
    fill(g, rr(-250, -6, 128, 12, 3), M.g3);                       // the element's mica card
    coil(g, -248, -128, 0, 68, 15, M.b4, 3.6);                     // the heating coil
    coil(g, -244, -132, 0, 42, 15, M.b3, 2.4);
    fill(g, rr(-124, -32, 54, 64, 8), M.b4);                       // the motor
    g.strokeStyle = M.b5; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-120 + i * 8.5, -28); g.lineTo(-120 + i * 8.5, 28); g.stroke(); }
    rod(g, -72, 0, -40, 0, 7, M.b4);                               // the shaft
    g.lineWidth = 3.5; g.strokeStyle = M.b3; g.beginPath(); g.ellipse(-36, 0, 13, 48, 0, 0, TAU); g.stroke();   // the fan, nearly edge-on
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; g.beginPath(); g.moveTo(-36, 0); g.quadraticCurveTo(-36 + Math.cos(a) * 14, Math.sin(a) * 30, -36 + Math.cos(a + 0.5) * 11, Math.sin(a + 0.5) * 46); g.stroke(); }
    g.strokeStyle = M.o4; g.lineWidth = 3;                         // the intake grille
    for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(-8 + Math.abs(i) * 1.2, i * 9); g.lineTo(0 - Math.abs(i) * 0.4, i * 9); g.stroke(); }
    fill(g, rr(-162, 56, 32, 38, 6), M.b4); screws(g, [[-152, 66], [-140, 66]], 3.5, M.b5);   // the switch
    line(g, seg([[-150, 94], [-128, 196]]), M.b3, 3); line(g, seg([[-138, 94], [-116, 194]]), M.b3, 3);   // its wires
    fill(g, poly([[-134, 204], [-104, 202], [-104, 236], [-122, 238]]), M.o3);   // the strain relief
  }
  // the cord, wound in loose loops round the handle and trailing off: it hides the pistol's trigger guard
  function dryerCord(g, at) {
    g.save(); g.translate(at.x, at.y); g.rotate(at.r);
    const loops = [[-150, 62, 66, 30, -0.5], [-140, 74, 62, 34, -0.35], [-156, 56, 58, 26, -0.62], [-132, 82, 56, 30, -0.2]];
    for (const [x, y, rx, ry, r] of loops) {
      g.lineWidth = 9; g.strokeStyle = M.o2; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, TAU); g.stroke();
      g.lineWidth = 3.2; g.strokeStyle = M.b3; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, TAU); g.stroke();
    }
    g.restore();
  }
  const PISTOL = {
    slide: poly([[-200, 5], [-196, 0], [-2, 0], [2, 5], [2, 38], [-200, 38]]),
    frame: poly([[-194, 38], [-58, 38], [-58, 55], [-150, 55], [-188, 50]]),
    grip: poly([[-82, 52], [-6, 38], [6, 33], [9, 42], [34, 164], [30, 177], [-28, 184], [-36, 176]]),
    mag: poly([[-66, 57], [-14, 49], [20, 164], [-26, 171]]),
  };
  PISTOL.out = poly([[-200, 5], [-196, 0], [-2, 0], [2, 5], [6, 33], [9, 42], [34, 164],
    [30, 177], [-28, 184], [-36, 176], [-70, 62], [-86, 56], [-90, 70], [-98, 96], [-120, 100], [-144, 92], [-152, 72], [-150, 55], [-188, 50], [-200, 38]]);
  function pistol(g) {
    fill(g, PISTOL.grip, M.b3); fill(g, PISTOL.frame, M.b3);
    g.fillStyle = band(g, 0, 0, 0, 38, M.b3, M.b4); g.fill(PISTOL.slide);
    fill(g, PISTOL.mag, M.b4);
    g.save(); g.translate(-22, 66); g.rotate(0.29);                 // the rounds, stacked in the magazine
    for (let i = 0; i < 5; i++) fill(g, rr(-20 + (i % 2) * 5, i * 13, 34, 9, 4.5), M.b4);
    g.restore();
    fill(g, rr(-198, 14, 140, 11, 3), M.b4);                       // the barrel inside the slide
    g.lineWidth = 7; g.strokeStyle = M.b4;                          // the trigger guard
    g.beginPath(); g.moveTo(-150, 52); g.quadraticCurveTo(-152, 98, -116, 97); g.quadraticCurveTo(-92, 96, -86, 56); g.stroke();
    line(g, smooth([[-114, 56], [-106, 70], [-112, 84]], false), M.b4, 5);   // the trigger
  }

  // ------------------------------------------------------------------ the 02:04 bag: its parts, in bag coordinates
  // The hairdryer lies across the pistol: the pistol's slide inside the barrel, its trigger guard under the hairdryer's
  // handle, its grip hanging just behind that handle. At a glance one gun shape; looked at, two handles.
  const DRY_AT = { x: 116, y: -46, r: 0.0 }, GUN_AT = { x: 32, y: -58, r: 0.0 };
  const MAIN = { w: 760, h: 400 };
  function mainBase(g) {
    bag(g, MAIN.w, MAIN.h, { pull: 0.7 });
    garment(g, -232, -92, 250, 150, -0.05, 'shirt', 3);
    garment(g, -250, 86, 230, 160, 0.04, 'jeans', 5);
    garment(g, -150, 10, 210, 140, 0.1, 'knit', 7);
    laptop(g, 236, -62, 236, 168, 0.04);
    charger(g, 300, 128, -0.1, [[350, 124], [372, 150], [330, 176], [210, 170], [170, 150]]);
    bottle(g, 160, 120, 56, 118, -1.2, 0.72);
    toothbrush(g, 40, 160, 0.06);
    g.save(); g.translate(GUN_AT.x, GUN_AT.y); g.rotate(GUN_AT.r); pistol(g); g.restore();
  }
  function mainDryer(g) {
    g.save(); g.translate(DRY_AT.x, DRY_AT.y); g.rotate(DRY_AT.r); hairdryer(g); g.restore();
    dryerCord(g, DRY_AT);
    cable(g, [[DRY_AT.x - 113, DRY_AT.y + 234], [DRY_AT.x - 110, DRY_AT.y + 262], [DRY_AT.x - 40, DRY_AT.y + 268], [110, 200], [150, 184]], 9, M.o2, M.b3);
  }
  // the outlines' paths in bag coordinates
  function placed(path, at) { const p = new Path2D(); p.addPath(path, new DOMMatrix().translate(at.x, at.y).rotate(at.r * 180 / Math.PI)); return p; }
  const MAIN_DRYER_OUT = placed(DRYER.out, DRY_AT), MAIN_GUN_OUT = placed(PISTOL.out, GUN_AT);
  // landmarks in bag coordinates (for the zoom, the tag, the eye-dots and the ring)
  const pt = (at, x, y) => [at.x + x * Math.cos(at.r) - y * Math.sin(at.r), at.y + x * Math.sin(at.r) + y * Math.cos(at.r)];
  const MARK = {
    coil: pt(DRY_AT, -190, 0), fan: pt(DRY_AT, -36, 0), nozzle: pt(DRY_AT, -300, 0), motor: pt(DRY_AT, -98, 0),
    handle: pt(DRY_AT, -140, 120), switch: pt(DRY_AT, -144, 76), grip: pt(GUN_AT, -4, 120), gun: pt(GUN_AT, -86, 76),
    laptop: [236, -62], shirt: [-232, -92], jeans: [-250, 86], bottle: [160, 120],
  };

  // ------------------------------------------------------------------ the night's other bags, one a second (bag coordinates; w = how far apart)
  const NIGHT = [
    { id: 'shoes', draw(g) { bag(g, 700, 380, { pull: 0.3 }); shoe(g, -180, -70, 0.1); shoe(g, -170, 50, -0.06); book(g, 90, -60, 200, 140, 0.08); book(g, 110, -44, 190, 132, -0.05); kettle(g, 220, 70, 0.1); garment(g, 10, 110, 200, 110, 0.05, 'shirt', 11); } },
    { id: 'toy', decoy: 1, draw(g) { bag(g, 640, 360, { pull: 0.5 }); garment(g, -150, -60, 220, 140, 0.06, 'knit', 13); garment(g, -170, 80, 200, 130, -0.04, 'shirt', 17); waterPistol(g, 70, -6, 1.15, -0.08); duck(g, 220, 100, 0.9, 0.2); book(g, 220, -110, 120, 90, 0.1); } },
    { id: 'bottles', draw(g) { bag(g, 720, 390, { pull: 0.8 }); laptop(g, -170, -40, 250, 180, -0.05); for (let i = 0; i < 4; i++) bottle(g, 80 + i * 60, -60 + (i % 2) * 16, 48, 120, 0.05 * (i - 1.5), 0.5 + 0.1 * i); phone(g, 120, 110, 1.4); headphones(g, 260, 90, 0.3); } },
    { id: 'glue', decoy: 2, draw(g) { bag(g, 660, 380, { pull: 0.2 }); garment(g, -180, 40, 220, 200, 0.05, 'jeans', 19); glueGun(g, 20, -40, 1.0, 0.06); for (let i = 0; i < 3; i++) fill(g, rr(150, -120 + i * 30, 140, 20, 10), M.o3); scissors(g, 160, 110, -0.3); } },
    { id: 'robot', draw(g) { bag(g, 700, 390, { pull: 0.45 }); thermos(g, -100, -90, 0.04); robot(g, 170, 20, 1.15, 0.12); garment(g, -140, 90, 240, 140, -0.05, 'knit', 23); } },
    { id: 'straightener', decoy: 3, draw(g) { bag(g, 720, 380, { pull: 0.6 }); garment(g, -60, 0, 300, 220, 0.03, 'shirt', 29); straightener(g, -30, -60, 0.05); bottle(g, 230, 80, 50, 110, 0.2, 0.6); bottle(g, 290, 60, 44, 96, -0.1, 0.4); toothbrush(g, 180, -110, -0.2); } },
    { id: 'umbrella', draw(g) { bag(g, 700, 370, { pull: 0.35 }); umbrella(g, 0, -80, 0.02); garment(g, -160, 70, 220, 150, 0.04, 'jeans', 31); book(g, 150, 70, 170, 120, -0.08); duck(g, 280, -90, 0.6, -0.2); } },
  ];

  window.XR = {
    M, rr, poly, smooth, fill, line, seg, cable, rod, coil, screws, band,
    bag, garment, laptop, charger, bottle, toothbrush, phone, shoe, book, duck, kettle, thermos, robot, umbrella, headphones, scissors,
    waterPistol, glueGun, straightener, hairdryer, pistol, DRYER, PISTOL,
    MAIN, mainBase, mainDryer, MAIN_DRYER_OUT, MAIN_GUN_OUT, MARK, DRY_AT, GUN_AT, NIGHT,
  };
})();
