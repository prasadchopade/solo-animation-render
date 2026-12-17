// Reel 84 · Your Pan's on Fire — drawing: the kitchen, the pan, the fire, the props, the type.
// Every function is a pure function of its arguments (the render contract: any frame, any order). No state between frames.
(() => {
  const C = window.C;
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, x) => a + (b - a) * x;
  const inv = (a, b, x) => clamp((x - a) / (b - a));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const E = {
    lin: (x) => clamp(x),
    io: (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
    out: (x) => 1 - Math.pow(1 - clamp(x), 3),
    in: (x) => Math.pow(clamp(x), 3),
    out2: (x) => 1 - Math.pow(1 - clamp(x), 2),
    in2: (x) => Math.pow(clamp(x), 2),
    expoOut: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x))),
    back: (x) => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    sine: (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x)),
  };
  // key poses: keys = [[t, value, ease?], ...]; the ease names how the segment ENDING at that key moves. Holds are repeated values.
  function key(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i];
      if (t <= t1) {
        const [t0, v0] = keys[i - 1];
        const u = (E[e || 'io'])((t - t0) / Math.max(1e-6, t1 - t0));
        if (typeof v0 === 'number') return lerp(v0, v1, u);
        const o = {}; for (const k of Object.keys(v0)) o[k] = lerp(v0[k], v1[k] ?? v0[k], u); return o;
      }
    }
    return keys[keys.length - 1][1];
  }
  const NS = {};
  const nz = (seed) => NS[seed] || (NS[seed] = C.noise1(seed));      // smooth seeded noise in [-1, 1]
  const rnd = (seed) => C.mulberry32(seed);

  // ------------------------------------------------------------------ colour
  function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(a, b, k) { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; }
  function rgba(c, a) { const A = hex(c); return `rgba(${A[0]},${A[1]},${A[2]},${a})`; }
  const PAL = {
    ceil: '#fff4e2', wall: '#fbeed6', wallShade: '#f1dcbb', cab: '#6fc3b0', cabD: '#4fa08e', cabL: '#93d6c6',
    tile: '#e6f4ee', grout: '#cfe3da', counter: '#f5ecdd', counterEdge: '#dccaae', counterD: '#c9b28f',
    island: '#f7f0e4', islandEdge: '#e2d2b8', islandFront: '#3c7a6e', steel: '#cfd6dc', steelD: '#9aa5ae', steelL: '#eef2f5',
    grate: '#2b2f35', pan: '#2b2c31', panL: '#4a4c54', oil: '#f2b430', oilD: '#d58a17', sky: '#8ad0f6', skyL: '#d9f2ff',
    leaf: '#59b66a', leafD: '#3f9152', trunk: '#8a5a3c', frame: '#ffffff', navy: '#1b2233', ink: '#1b2233',
    fireR: '#ff4b1f', fireO: '#ff8a1c', fireY: '#ffd23a', fireW: '#fff4bf', water: '#3aa7f0', waterL: '#9fdcff',
    green: '#2fbf71', red: '#ff3d2e', flour: '#d8b57c', flourD: '#b8945d',
  };

  // ------------------------------------------------------------------ primitives
  function ell(g, x, y, rx, ry, a0 = 0, a1 = TAU, ccw = false) { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, a0, a1, ccw); }
  function rr(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function poly(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
  function lg(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) gr.addColorStop(o, c); return gr; }
  function rg(g, x, y, r0, r1, stops) { const gr = g.createRadialGradient(x, y, r0, x, y, r1); for (const [o, c] of stops) gr.addColorStop(o, c); return gr; }

  // ------------------------------------------------------------------ the kitchen, seen from your place at the island
  // L: { t (for the leaves), sun 0..1, glow 0..1 (firelight), alarm 0..1 (red blink), streetT (the cameo's clock) }
  const OFF = 190;                                   // the far wall sits under the line on frame 0
  function kitchenBack(g, L = {}) {
    // ceiling
    g.fillStyle = lg(g, 0, -400, 0, 240 + OFF, [[0, '#fff9ee'], [1, PAL.ceil]]); g.fillRect(-600, -900, 2300, 1140 + OFF);
    // the smoke alarm on the ceiling
    smokeAlarm(g, ALARM.x, ALARM.y, 1, L.alarm || 0, L.t || 0);
    g.save(); g.translate(0, OFF);
    g.fillStyle = '#f3e3c8'; g.fillRect(-600, 226, 2300, 12);          // crown moulding
    g.fillStyle = '#e9d5b4'; g.fillRect(-600, 238, 2300, 4);
    // far wall
    g.fillStyle = PAL.wall; g.fillRect(-600, 242, 2300, 700);
    // upper cabinets (left)
    const cx0 = -600, cx1 = 548, cy0 = 262, cy1 = 598;
    g.fillStyle = PAL.cabD; g.fillRect(cx0, cy0, cx1 - cx0, cy1 - cy0);
    const doors = [[-600, -220], [-212, 160], [168, 548]];
    for (const [a, b] of doors) {
      rr(g, a + 8, cy0 + 8, b - a - 16, cy1 - cy0 - 16, 10); g.fillStyle = PAL.cab; g.fill();
      rr(g, a + 34, cy0 + 34, b - a - 68, cy1 - cy0 - 68, 8); g.fillStyle = PAL.cabL; g.fill();
      rr(g, a + 40, cy0 + 40, b - a - 80, cy1 - cy0 - 80, 6); g.fillStyle = PAL.cab; g.fill();
      g.fillStyle = '#e9eef0'; rr(g, b - 34, cy1 - 96, 10, 56, 5); g.fill();
    }
    g.fillStyle = 'rgba(80,60,30,0.10)'; g.fillRect(cx0, cy1, cx1 - cx0, 26);            // shadow under the cabinets
    // window over the sink (right)
    windowView(g, 596, 296, 420, 430, L);
    // backsplash tiles
    const by0 = 726, by1 = 884;
    g.fillStyle = PAL.tile; g.fillRect(-600, by0, 2300, by1 - by0);
    g.strokeStyle = PAL.grout; g.lineWidth = 3;
    for (let y = by0, row = 0; y < by1; y += 40, row++) {
      g.beginPath(); g.moveTo(-600, y); g.lineTo(1700, y); g.stroke();
      for (let x = -600 + (row % 2) * 45; x < 1700; x += 90) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, Math.min(by1, y + 40)); g.stroke(); }
    }
    // sunlight on the wall (a soft beam from the window)
    g.save(); g.globalCompositeOperation = 'soft-light';
    g.fillStyle = 'rgba(255,240,190,0.55)'; poly(g, [[596, 300], [1016, 300], [700, 900], [180, 900]]); g.fill();
    g.restore();
    // far counter, its sink and tap
    g.fillStyle = PAL.counter; g.fillRect(-600, 884, 2300, 40);
    g.fillStyle = PAL.counterEdge; g.fillRect(-600, 924, 2300, 16);
    g.fillStyle = PAL.cabD; g.fillRect(-600, 940, 2300, 320);
    for (let x = -600; x < 1700; x += 230) { rr(g, x + 8, 950, 214, 300, 8); g.fillStyle = PAL.cab; g.fill(); }
    // the sink basin and tap
    rr(g, 760, 888, 230, 22, 8); g.fillStyle = '#b9c3cb'; g.fill();
    rr(g, 770, 892, 210, 12, 6); g.fillStyle = '#7f8b95'; g.fill();
    g.restore();
  }
  const ALARM = { x: 640, y: 236 };
  function tap(g, run = 0, t = 0, run2 = null) {
    // a gooseneck tap at the back of the sink; run 0..1 = the stream
    g.save(); g.translate(0, OFF);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#aab6c0'; g.lineWidth = 16;
    g.beginPath(); g.moveTo(940, 892); g.lineTo(940, 720); g.quadraticCurveTo(940, 682, 902, 682); g.lineTo(872, 682); g.lineTo(864, 700); g.stroke();
    g.strokeStyle = '#e8eef2'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(935, 885); g.lineTo(935, 722); g.quadraticCurveTo(935, 690, 902, 690); g.stroke();
    g.fillStyle = '#aab6c0'; rr(g, 952, 846, 30, 12, 6); g.fill();
    if (run > 0.01) {
      const wob = nz(311)(t * 14) * 1.2;
      g.fillStyle = rgba(PAL.waterL, 0.85 * run);
      g.beginPath(); g.moveTo(858 + wob, 702); g.lineTo(870 + wob, 702); g.lineTo(869, (run2 ?? 760)); g.lineTo(859, (run2 ?? 760)); g.closePath(); g.fill();
    }
    g.restore();
  }
  function windowView(g, x, y, w, h, L) {
    const t = L.t || 0;
    // the frame
    g.fillStyle = PAL.frame; rr(g, x - 16, y - 16, w + 32, h + 32, 6); g.fill();
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = lg(g, 0, y, 0, y + h, [[0, '#6cc2f3'], [0.7, PAL.skyL], [1, '#f2fbff']]); g.fillRect(x, y, w, h);
    // sun glow, top right
    g.fillStyle = rg(g, x + w - 40, y + 30, 10, 260, [[0, 'rgba(255,252,220,1)'], [0.18, 'rgba(255,247,200,0.85)'], [1, 'rgba(255,247,200,0)']]); g.fillRect(x, y, w, h);
    // far trees and a garden wall
    const sway = nz(77)(t * 0.6) * 3;
    g.fillStyle = '#9fd49b'; for (const [cx, cy, r] of [[x + 40, y + h - 150, 90], [x + 150, y + h - 120, 70], [x + w - 30, y + h - 130, 80]]) { ell(g, cx + sway * 0.5, cy, r, r * 0.9); g.fill(); }
    g.fillStyle = PAL.trunk; g.fillRect(x + 58, y + h - 120, 16, 120);
    g.fillStyle = PAL.leaf; for (const [cx, cy, r] of [[x + 66, y + h - 210, 78], [x + 20, y + h - 160, 60], [x + 120, y + h - 170, 62]]) { ell(g, cx + sway, cy, r, r * 0.92); g.fill(); }
    g.fillStyle = PAL.leafD; ell(g, x + 90 + sway, y + h - 150, 40, 30); g.fill();
    // the pavement beyond the garden wall: the street the cameo walks along
    g.fillStyle = '#dfe7ea'; g.fillRect(x, y + h - 62, w, 62);
    if (L.street) L.street(g, x, y, w, h);
    g.fillStyle = '#e7b48d'; g.fillRect(x, y + h - 40, w, 40);                       // garden wall (brick)
    g.strokeStyle = 'rgba(150,90,60,0.35)'; g.lineWidth = 2;
    for (let yy = y + h - 40; yy < y + h; yy += 13) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
    g.restore();
    // mullions
    g.fillStyle = PAL.frame; g.fillRect(x + w / 2 - 7, y, 14, h); g.fillRect(x, y + h * 0.42 - 6, w, 12);
    // the sill
    g.fillStyle = '#fffdf8'; g.fillRect(x - 30, y + h + 12, w + 60, 14);
  }
  function smokeAlarm(g, x, y, s = 1, blink = 0, t = 0) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(120,90,50,0.12)'; ell(g, 0, 8, 46, 12); g.fill();
    g.fillStyle = '#ffffff'; ell(g, 0, 0, 44, 16); g.fill();
    g.fillStyle = '#eef0f2'; ell(g, 0, 4, 44, 12, 0, Math.PI); g.fill();
    g.fillStyle = '#dfe3e6'; ell(g, 0, -2, 28, 8); g.fill();
    g.strokeStyle = '#c9ced3'; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 9 - 4, -4); g.lineTo(i * 9 + 4, -4); g.stroke(); }
    const on = blink > 0 ? (Math.floor(t * 4) % 2 === 0 ? 1 : 0.25) * blink : 0;
    g.fillStyle = on > 0.3 ? '#ff2a1a' : '#b3261e'; ell(g, 30, 4, 5, 3); g.fill();
    if (on > 0.3) { g.fillStyle = rg(g, 30, 4, 1, 36, [[0, 'rgba(255,60,40,0.9)'], [1, 'rgba(255,60,40,0)']]); ell(g, 30, 4, 36, 36); g.fill(); }
    if (blink > 0) {
      // the beeps, drawn as rings spreading under it
      for (let k = 0; k < 3; k++) {
        const u = ((t * 2.2 + k / 3) % 1);
        g.strokeStyle = `rgba(255,70,50,${0.85 * (1 - u) * blink})`; g.lineWidth = 7 * (1 - u) + 2; g.lineCap = 'round';
        for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(0, 10, 60 + u * 120, 26 + u * 60, 0, sd > 0 ? 0.15 : Math.PI - 1.0, sd > 0 ? 1.0 : Math.PI - 0.15); g.stroke(); }
      }
    }
    g.restore();
  }

  // ------------------------------------------------------------------ the island: the cooktop, knobs, the pan
  const ISL = { y0: 1118, y1: 1770 };
  const PANP = { x: 520, y: 1336, rx: 188, ry: 74 };            // the pan's rim on the front-left burner
  const LIDHOME = { x: 196, y: 1350, rx: 176, ry: 69 };         // the lid on the counter, left of the pan, at the pan's depth
  const KNOB = { x: 470, y: 1452 };                             // the pan's burner knob, on the cooktop's front strip (above 1536 with a hand on it)
  function island(g, L = {}) {
    // the island top, receding from your hands to the far side
    g.fillStyle = lg(g, 0, ISL.y0, 0, ISL.y1, [[0, '#efe5d3'], [1, PAL.island]]);
    poly(g, [[-200, ISL.y0], [1280, ISL.y0], [1400, ISL.y1], [-320, ISL.y1]]); g.fill();
    g.fillStyle = PAL.islandEdge; poly(g, [[-200, ISL.y0 - 10], [1280, ISL.y0 - 10], [1280, ISL.y0], [-200, ISL.y0]]); g.fill();
    // the near edge and the island's front
    g.fillStyle = PAL.counterD; poly(g, [[-320, ISL.y1], [1400, ISL.y1], [1400, ISL.y1 + 26], [-320, ISL.y1 + 26]]); g.fill();
    g.fillStyle = PAL.islandFront; g.fillRect(-320, ISL.y1 + 26, 1800, 600);
    // the cooktop (steel) with its front strip of knobs
    const ck = [[300, 1150], [900, 1150], [950, 1494], [260, 1494]];
    g.fillStyle = lg(g, 0, 1150, 0, 1494, [[0, '#c3cbd2'], [1, '#dbe2e7']]); poly(g, ck); g.fill();
    g.strokeStyle = '#a7b1ba'; g.lineWidth = 4; poly(g, ck); g.stroke();
    g.fillStyle = '#b7c0c8'; poly(g, [[270, 1420], [940, 1420], [950, 1494], [260, 1494]]); g.fill();
    // the back burner's grate (empty)
    grate(g, 720, 1205, 120, 44, 0);
    // knobs (front strip): the pan's burner is the second
    for (const [i, kx] of [[0, 340], [1, KNOB.x], [2, 640], [3, 800]].map((v) => v)) knob(g, kx, KNOB.y, i === 1 ? (L.knob || 0) : 0);
  }
  function knob(g, x, y, turn = 0) {
    g.fillStyle = 'rgba(40,40,50,0.25)'; ell(g, x + 3, y + 8, 30, 12); g.fill();
    g.fillStyle = '#2a2d33'; ell(g, x, y + 4, 30, 12); g.fill();
    g.fillStyle = '#3a3e46'; ell(g, x, y, 30, 12); g.fill();
    // the pointer: at 'high' it points left; turned off (turn = 1) it points up (to the back)
    const a = lerp(-150, -90, turn) * DEG;
    g.strokeStyle = '#eef2f5'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 24, y + Math.sin(a) * 10); g.stroke();
    g.fillStyle = '#4b505a'; rr(g, x - 7 + Math.cos(a) * 2, y - 14, 14, 20, 5); g.fill();
  }
  function grate(g, x, y, rx, ry, burner = 0, t = 0) {
    g.fillStyle = '#9aa3ab'; ell(g, x, y + 4, rx * 0.5, ry * 0.5); g.fill();
    g.fillStyle = '#5b636b'; ell(g, x, y, rx * 0.32, ry * 0.32); g.fill();
    if (burner > 0.01) burnerFlame(g, x, y, rx * 0.36, ry * 0.36, burner, t);
    g.strokeStyle = PAL.grate; g.lineWidth = 9; g.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.moveTo(x + Math.cos(a) * rx * 0.25, y + Math.sin(a) * ry * 0.25); g.lineTo(x + Math.cos(a) * rx, y + Math.sin(a) * ry); g.stroke(); }
    ell(g, x, y, rx * 0.98, ry * 0.98); g.lineWidth = 8; g.stroke();
  }
  function burnerFlame(g, x, y, rx, ry, k, t) {
    // a ring of small blue gas flames
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU, fx = x + Math.cos(a) * rx, fy = y + Math.sin(a) * ry;
      const h = (10 + 4 * nz(500 + i)(t * 8)) * k;
      g.fillStyle = 'rgba(70,140,255,0.85)'; g.beginPath(); g.moveTo(fx - 5, fy); g.quadraticCurveTo(fx, fy - h * 1.6, fx + 5, fy); g.fill();
      g.fillStyle = 'rgba(190,225,255,0.9)'; g.beginPath(); g.moveTo(fx - 2.5, fy); g.quadraticCurveTo(fx, fy - h * 0.8, fx + 2.5, fy); g.fill();
    }
  }
  // the frying pan: P = { x, y, rx, ry } rim; o: { oil 0..1, heatGlow 0..1, burner 0..1, t, handle: true }
  function panBack(g, P, o = {}) {
    // the burner and grate under it
    grate(g, P.x, P.y + 34, P.rx * 0.9, P.ry * 0.9, o.burner ?? 1, o.t || 0);
    // the pan body: the rim ellipse and the wall below it at the front
    const wall = 46;
    g.fillStyle = PAL.pan; ell(g, P.x, P.y + wall, P.rx * 0.9, P.ry * 0.86, 0, Math.PI); g.lineTo(P.x - P.rx, P.y); ell(g, P.x, P.y, P.rx, P.ry, Math.PI, 0, true); g.fill();
    g.beginPath(); g.moveTo(P.x - P.rx, P.y); g.lineTo(P.x - P.rx * 0.9, P.y + wall); g.ellipse(P.x, P.y + wall, P.rx * 0.9, P.ry * 0.86, 0, Math.PI, 0, true); g.lineTo(P.x + P.rx, P.y); g.ellipse(P.x, P.y, P.rx, P.ry, 0, 0, Math.PI); g.closePath();
    g.fillStyle = lg(g, P.x - P.rx, 0, P.x + P.rx, 0, [[0, '#1f2024'], [0.35, '#4b4d55'], [0.6, '#2b2c31'], [1, '#18191c']]); g.fill();
    // the handle (to the right)
    if (o.handle !== false) {
      g.fillStyle = '#1c1d21'; poly(g, [[P.x + P.rx - 16, P.y + 4], [P.x + P.rx + 196, P.y + 38], [P.x + P.rx + 204, P.y + 60], [P.x + P.rx - 10, P.y + 30]]); g.fill();
      g.fillStyle = '#3b3d44'; poly(g, [[P.x + P.rx - 12, P.y + 6], [P.x + P.rx + 196, P.y + 38], [P.x + P.rx + 198, P.y + 44], [P.x + P.rx - 12, P.y + 14]]); g.fill();
    }
    // inside: the far inner wall, then the oil
    g.fillStyle = '#3c3e45'; ell(g, P.x, P.y, P.rx, P.ry); g.fill();
    g.fillStyle = '#2b2d33'; ell(g, P.x, P.y + 6, P.rx * 0.94, P.ry * 0.86); g.fill();
    const oil = o.oil ?? 1;
    if (oil > 0) {
      g.fillStyle = lg(g, 0, P.y - P.ry * 0.6, 0, P.y + P.ry, [[0, '#ffcf55'], [0.6, PAL.oil], [1, PAL.oilD]]);
      ell(g, P.x, P.y + 10, P.rx * 0.9, P.ry * 0.78); g.fill();
      // shimmer
      g.strokeStyle = 'rgba(255,245,200,0.6)'; g.lineWidth = 3;
      for (let i = 0; i < 3; i++) { const k = nz(610 + i)((o.t || 0) * 2) * 0.1; ell(g, P.x - 30 + i * 40, P.y + 6 + i * 8, P.rx * (0.4 - i * 0.08 + k), P.ry * 0.2, Math.PI * 1.1, Math.PI * 1.7); g.stroke(); }
    }
  }
  function panRimFront(g, P) {
    // the near rim, drawn over the fire's base
    g.strokeStyle = '#4e5058'; g.lineWidth = 7; ell(g, P.x, P.y, P.rx, P.ry, 0, Math.PI); g.stroke();
    g.strokeStyle = '#7c7f88'; g.lineWidth = 2.5; ell(g, P.x, P.y - 2, P.rx - 2, P.ry - 2, 0.15, Math.PI - 0.15); g.stroke();
  }

  // ------------------------------------------------------------------ fire
  // flames standing on an ellipse base (the oil): F = { x, y, rx, ry, h (height px), t, k 0..1 (size), seed, lean px }
  function flames(g, F) {
    // an irregular fire: tongues of different heights and widths, set by seed, leaning and curling on their own clocks
    const k = F.k ?? 1; if (k <= 0.001) return;
    const n = F.n || 8, t = F.t || 0, H = F.h * k, sd = F.seed || 0;
    const R0 = rnd(2000 + sd);
    const tongues = [];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n + (R0() - 0.5) * 0.08, side = (u - 0.5) * 2;
      const bx = F.x + side * F.rx * 0.84, by = F.y + (R0() - 0.5) * F.ry * 0.5;
      const centre = Math.pow(1 - Math.abs(side) * 0.62, 1.2) * (0.62 + R0() * 0.45);
      const flick = nz(1000 + i + sd)(t * 3.3), flick2 = nz(1300 + i + sd)(t * 7.1);
      const h = H * centre * (0.74 + 0.2 * flick + 0.1 * flick2);
      const w = F.rx * (0.26 + R0() * 0.16) * Math.sqrt(k);
      const sway = (nz(1600 + i + sd)(t * 2.4) * 0.34 + side * 0.22) * h * 0.55 + (F.lean || 0) * h / Math.max(1, F.h);
      const skew = (R0() - 0.5) * 0.5, curl = nz(1900 + i + sd)(t * 1.7) * 0.5;
      tongues.push({ bx, by, h, w, sway, skew, curl });
    }
    tongues.sort((a, b) => a.h - b.h);
    const layer = (scale, col, wk) => {
      g.fillStyle = col;
      for (const T of tongues) {
        const h = T.h * scale, w = T.w * wk * (0.5 + 0.5 * scale), sx = T.sway * scale, top = { x: T.bx + sx, y: T.by - h };
        g.beginPath();
        g.moveTo(T.bx - w, T.by);
        g.bezierCurveTo(T.bx - w * (1.2 + T.skew), T.by - h * 0.4, top.x - w * (0.7 - T.curl * 0.4), T.by - h * (0.74 + T.curl * 0.08), top.x, top.y);
        g.bezierCurveTo(top.x + w * (0.45 + T.curl * 0.3), T.by - h * (0.62 - T.curl * 0.06), T.bx + w * (1.2 - T.skew), T.by - h * 0.32, T.bx + w, T.by);
        g.closePath(); g.fill();
      }
      ell(g, F.x, F.y - F.ry * 0.12, F.rx * 0.8 * Math.min(1, 0.5 + scale * 0.5), F.ry * 0.34 * Math.min(1, 0.5 + scale * 0.5)); g.fill();
    };
    // a hot haze behind the fire
    g.fillStyle = rg(g, F.x, F.y - H * 0.4, 0, Math.max(F.rx, H) * 0.9, [[0, `rgba(255,170,60,${0.35 * k})`], [1, 'rgba(255,140,40,0)']]);
    ell(g, F.x, F.y - H * 0.4, Math.max(F.rx, H) * 0.9, Math.max(F.rx, H) * 0.9); g.fill();
    layer(1.0, PAL.fireR, 1.0);
    layer(0.8, PAL.fireO, 0.9);
    layer(0.58, PAL.fireY, 0.78);
    layer(0.32, PAL.fireW, 0.6);
    // licks that break off the top and rise
    for (let j = 0; j < 7; j++) {
      const r = rnd(4000 + j + sd * 7); const ph = r(), sp = 0.55 + r() * 0.5, x0 = (r() - 0.5) * F.rx * 1.1;
      const u = ((t * sp + ph) % 1);
      const lx = F.x + x0 + nz(4100 + j)(t * 2) * 30 * u, ly = F.y - H * (0.6 + 0.55 * u), sz = (1 - u) * F.rx * 0.12 * k;
      if (sz < 1) continue;
      g.fillStyle = u < 0.45 ? PAL.fireO : PAL.fireR;
      g.beginPath(); g.moveTo(lx - sz, ly); g.quadraticCurveTo(lx + sz * 0.6, ly - sz * 3.4, lx + sz, ly); g.arc(lx, ly, sz, 0, Math.PI); g.fill();
    }
  }
  // warm light the fire throws on everything (call after the scene, before the fire)
  function fireGlow(g, x, y, r, a) {
    if (a <= 0) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    g.fillStyle = rg(g, x, y, 0, r, [[0, `rgba(255,150,60,${0.35 * a})`], [0.45, `rgba(255,120,40,${0.14 * a})`], [1, 'rgba(255,100,30,0)']]);
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
  }
  // embers: specks rising off the fire; frozen when t is held
  function embers(g, x, y, w, h, t, k = 1, n = 26) {
    for (let i = 0; i < n; i++) {
      const r = rnd(7000 + i); const ph = r(), sp = 0.35 + r() * 0.5, xs = (r() - 0.5) * w;
      const u = (t * sp * 0.6 + ph) % 1;
      const ex = x + xs + nz(7100 + i)(t * 1.3 + i) * 40 * u, ey = y - u * h;
      const a = (1 - u) * k; if (a <= 0.02) continue;
      g.fillStyle = `rgba(255,${190 - 80 * u},60,${a})`; ell(g, ex, ey, 3.2 * (1 - u * 0.5), 3.2 * (1 - u * 0.5)); g.fill();
    }
  }

  // ------------------------------------------------------------------ props
  function lid(g, L) {
    // L = { x, y, rx, ry, tilt (deg, around the view axis), lift px (the knob side up), steam 0..1 }
    g.save(); g.translate(L.x, L.y); g.rotate((L.tilt || 0) * DEG);
    const rx = L.rx, ry = L.ry, dome = ry * 0.55;
    if (L.shadow !== false) { g.fillStyle = 'rgba(60,50,40,0.22)'; ell(g, 6, 14, rx * 1.02, ry * 0.95); g.fill(); }
    // rim band
    g.fillStyle = '#8f9aa4'; ell(g, 0, 4, rx, ry); g.fill();
    // the dome
    g.fillStyle = lg(g, -rx, -dome, rx, ry, [[0, '#f6f8fa'], [0.35, '#d6dde3'], [0.7, '#b4bec7'], [1, '#8e99a3']]);
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, Math.PI, 0); g.ellipse(0, 0, rx, ry + dome * 0.2, 0, 0, Math.PI); g.fill();
    g.fillStyle = lg(g, -rx * 0.6, -dome - ry * 0.6, rx * 0.5, ry * 0.3, [[0, '#ffffff'], [1, 'rgba(210,218,225,0)']]);
    ell(g, -rx * 0.12, -dome * 0.35, rx * 0.72, ry * 0.62 + dome * 0.2); g.fill();
    g.strokeStyle = 'rgba(90,100,110,0.55)'; g.lineWidth = 3; ell(g, 0, 0, rx, ry); g.stroke();
    // the knob
    g.fillStyle = '#16181c'; rr(g, -26, -dome - 30, 52, 30, 12); g.fill();
    g.fillStyle = '#34373f'; rr(g, -22, -dome - 30, 44, 12, 6); g.fill();
    g.fillStyle = '#16181c'; g.fillRect(-9, -dome - 6, 18, 12);
    g.restore();
  }
  function flourBag(g, x, y, s = 1, o = {}) {
    // standing paper bag, bottom centre (x, y); o.tip 0..1 tips it over, o.label
    g.save(); g.translate(x, y); g.rotate((o.tip || 0) * -100 * DEG); g.scale(s, s);
    g.fillStyle = 'rgba(70,50,30,0.2)'; ell(g, 6, 2, 92, 16); g.fill();
    g.fillStyle = PAL.flour; poly(g, [[-80, 0], [80, 0], [74, -196], [-74, -196]]); g.fill();
    g.fillStyle = PAL.flourD; poly(g, [[40, 0], [80, 0], [74, -196], [36, -196]]); g.fill();
    // the rolled top
    g.fillStyle = '#e6c993'; rr(g, -78, -230, 156, 40, 8); g.fill();
    g.fillStyle = '#cfae76'; g.fillRect(-78, -202, 156, 8);
    // label: a wheat ear and the word
    g.fillStyle = '#fbf3e2'; rr(g, -60, -168, 104, 120, 10); g.fill();
    g.strokeStyle = '#c98b2a'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-8, -66); g.lineTo(-8, -142); g.stroke();
    g.fillStyle = '#e0a53a'; for (let i = 0; i < 5; i++) { for (const sd of [-1, 1]) { ell(g, -8 + sd * 10, -136 + i * 14, 9, 5); g.fill(); } }
    g.fillStyle = '#8a5b1c'; g.font = '700 22px Bahn'; g.fontStretch = 'condensed'; g.textAlign = 'center'; g.fillText('FLOUR', -8, -50);
    g.restore();
  }
  // the jug: J = { x, y (the handle grip), s, rot (deg), fill 0..1, slosh (-1..1), bulge 0..1 (water swelling at the lip) }
  // Drawn in jug units: the body is 120 wide, 200 tall; the handle on its right; the spout at its top-left.
  function jug(g, J) {
    g.save(); g.translate(J.x, J.y); g.rotate((J.rot || 0) * DEG); g.scale(J.s || 1, J.s || 1);
    g.translate(-70, 0);   // the grip point is the handle's middle
    const body = () => { g.beginPath(); g.moveTo(-60, -100); g.lineTo(-74, -118); g.lineTo(-48, -112); g.lineTo(58, -108); g.lineTo(52, 92); g.quadraticCurveTo(50, 104, 38, 104); g.lineTo(-38, 104); g.quadraticCurveTo(-50, 104, -52, 92); g.closePath(); };
    // the water inside: a level surface that tilts against the jug's own rotation
    const fill = J.fill ?? 0.8, lvl = lerp(100, -96, fill), tiltBack = -(J.rot || 0) * DEG * 0.9 + (J.slosh || 0) * 0.25;
    g.save(); body(); g.clip();
    g.save(); g.translate(0, lvl); g.rotate(tiltBack);
    g.fillStyle = rgba(PAL.water, 0.82); g.fillRect(-300, 0, 600, 400);
    g.fillStyle = rgba('#ffffff', 0.55); g.fillRect(-300, 0, 600, 5);
    g.restore();
    g.restore();
    // glass body (clear, light blue)
    body(); g.fillStyle = 'rgba(200,235,255,0.28)'; g.fill();
    g.strokeStyle = 'rgba(120,170,205,0.95)'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-36, -84); g.lineTo(-40, 72); g.stroke();
    // handle
    g.strokeStyle = 'rgba(120,170,205,0.95)'; g.lineWidth = 14;
    g.beginPath(); g.moveTo(56, -86); g.bezierCurveTo(104, -86, 112, 40, 54, 52); g.stroke();
    g.strokeStyle = 'rgba(225,245,255,0.9)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(58, -80); g.bezierCurveTo(98, -80, 104, 30, 58, 44); g.stroke();
    // water swelling out of the spout (frozen at the lip, or pouring)
    const b = J.bulge || 0;
    if (b > 0.01) {
      // a glassy tongue of water swelling out of the spout (frozen at the lip)
      g.fillStyle = rgba(PAL.water, 0.92);
      g.beginPath(); g.moveTo(-76, -120); g.bezierCurveTo(-110 - 40 * b, -136 - 14 * b, -150 - 70 * b, -104 - 20 * b, -150 - 66 * b, -60 + 6 * b);
      g.bezierCurveTo(-150 - 60 * b, -24 + 18 * b, -128 - 40 * b, -40, -112 - 20 * b, -66);
      g.bezierCurveTo(-96, -86, -74, -96, -54, -104); g.closePath(); g.fill();
      ell(g, -150 - 62 * b, -40 + 18 * b, 12 * b + 3, 15 * b + 3); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.75)'; ell(g, -110 - 40 * b, -118 - 10 * b, 16 + 8 * b, 5); g.fill();
    }
    g.restore();
  }
  // where the spout is, in canvas coordinates, for a jug J (for drops leaving it)
  function spoutAt(J) {
    const s = J.s || 1, a = (J.rot || 0) * DEG;
    const lx = (-70 - 74) * s, ly = -118 * s;
    return { x: J.x + lx * Math.cos(a) - ly * Math.sin(a), y: J.y + lx * Math.sin(a) + ly * Math.cos(a) };
  }
  function towel(g, x, y, s, a, wave = 0) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    g.fillStyle = '#f7f7f2';
    g.beginPath(); g.moveTo(0, -10); g.bezierCurveTo(60, -20 + wave * 30, 120, 10 - wave * 40, 180, -8 + wave * 50);
    g.lineTo(176, 60 + wave * 40); g.bezierCurveTo(120, 74 - wave * 30, 60, 50 + wave * 20, 0, 54); g.closePath(); g.fill();
    g.strokeStyle = '#e2483d'; g.lineWidth = 8;
    for (const k of [0.25, 0.42]) { g.beginPath(); g.moveTo(0, -10 + 64 * k); g.bezierCurveTo(60, -20 + 64 * k + wave * 25, 120, 10 + 60 * k - wave * 35, 178, -8 + 66 * k + wave * 46); g.stroke(); }
    g.restore();
  }

  // ------------------------------------------------------------------ type
  function txt(g, s, x, y, size, o = {}) {
    g.font = `${o.weight || 700} ${size}px Bahn`; g.fontStretch = o.stretch || 'condensed';
    g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'alphabetic';
    if (o.track) g.letterSpacing = `${o.track}px`;
    if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.stroke; g.strokeStyle = o.strokeColor || PAL.navy; g.strokeText(s, x, y); }
    if (o.shadow) { g.save(); g.fillStyle = o.shadow; g.fillText(s, x + (o.sx ?? 0), y + (o.sy ?? 8)); g.restore(); }
    g.fillStyle = o.color || '#fff'; g.fillText(s, x, y);
    if (o.track) g.letterSpacing = '0px';
  }
  function measure(g, s, size, o = {}) { g.font = `${o.weight || 700} ${size}px Bahn`; g.fontStretch = o.stretch || 'condensed'; return g.measureText(s).width; }
  // a chip on an object: { x, y (the point it marks), label, dy (the chip above it), pop 0..1, state: 0 plain | 1 right | -1 wrong, k (appear 0..1) }
  function chip(g, c) {
    const k = c.k ?? 1; if (k <= 0.001) return;
    const size = c.size || 64, w = measure(g, c.label, size) + 64 + (c.state ? 58 : 0), h = size * 1.18;
    // the chip stays inside the safe area (x 20..950); its pointer still marks the thing
    const cx = clamp(c.x, w / 2 + 24, 942 - w / 2), cy = c.y - (c.dy ?? 90), px = clamp(c.x - cx, -w / 2 + 30, w / 2 - 30);
    g.save(); g.translate(cx, cy); const s = (0.6 + 0.4 * E.back(k)) * (1 + 0.14 * (c.pop || 0)); g.scale(s, s); g.globalAlpha *= clamp(k * 3);
    // pointer
    g.fillStyle = c.state === 1 ? PAL.green : '#ffffff';
    if (!c.noPointer) { poly(g, [[px - 16, h / 2 - 4], [px + 16, h / 2 - 4], [px, h / 2 + 22]]); g.fill(); }
    g.fillStyle = 'rgba(20,24,36,0.28)'; rr(g, -w / 2 + 4, -h / 2 + 8, w, h, h / 2); g.fill();
    g.fillStyle = c.state === 1 ? PAL.green : '#ffffff'; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill();
    g.strokeStyle = PAL.navy; g.lineWidth = 5; rr(g, -w / 2, -h / 2, w, h, h / 2); g.stroke();
    const tx = c.state ? -26 : 0;
    txt(g, c.label, tx, size * 0.36, size, { color: c.state === 1 ? '#ffffff' : PAL.navy });
    if (c.state === 1) {      // a tick
      g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round';
      const ix = w / 2 - 50; g.beginPath(); g.moveTo(ix - 14, 0); g.lineTo(ix - 2, 13); g.lineTo(ix + 20, -14); g.stroke();
    }
    if (c.state === -1) {     // a cross, and the word struck through
      g.strokeStyle = PAL.red; g.lineWidth = 9; g.lineCap = 'round';
      const ix = w / 2 - 50; g.beginPath(); g.moveTo(ix - 14, -14); g.lineTo(ix + 14, 14); g.moveTo(ix + 14, -14); g.lineTo(ix - 14, 14); g.stroke();
      const sw = measure(g, c.label, size) * (c.strike ?? 1);
      g.lineWidth = 8; g.beginPath(); g.moveTo(tx - measure(g, c.label, size) / 2 - 6, -size * 0.02); g.lineTo(tx - measure(g, c.label, size) / 2 - 6 + sw + 12, -size * 0.02); g.stroke();
    }
    g.restore();
  }
  // the countdown: a stopwatch whose dial empties (u 0 full → 1 empty)
  function stopwatch(g, x, y, r, u, k = 1) {
    if (k <= 0.001) return;
    g.save(); g.translate(x, y); g.scale(0.7 + 0.3 * E.back(k), 0.7 + 0.3 * E.back(k));
    g.fillStyle = 'rgba(20,24,36,0.3)'; ell(g, 4, 8, r + 12, r + 12); g.fill();
    g.fillStyle = PAL.navy; rr(g, -16, -r - 34, 32, 24, 6); g.fill(); rr(g, -26, -r - 42, 52, 14, 6); g.fill();
    g.save(); g.rotate(40 * DEG); rr(g, -8, -r - 26, 16, 18, 4); g.fill(); g.restore();
    g.fillStyle = '#ffffff'; ell(g, 0, 0, r + 10, r + 10); g.fill();
    g.strokeStyle = PAL.navy; g.lineWidth = 7; ell(g, 0, 0, r + 10, r + 10); g.stroke();
    const left = clamp(1 - u);
    if (left > 0.001) {
      g.fillStyle = left < 0.34 ? PAL.red : '#ff8a1c';
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + left * TAU); g.closePath(); g.fill();
    }
    // the hand
    const a = -Math.PI / 2 + left * TAU;
    g.strokeStyle = PAL.navy; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92); g.stroke();
    g.fillStyle = PAL.navy; ell(g, 0, 0, 8, 8); g.fill();
    g.restore();
  }
  // a white plate with dark words (labels: IF HE THROWS IT…)
  function plate(g, s, x, y, size, k = 1, o = {}) {
    if (k <= 0.001) return;
    const w = measure(g, s, size) + 70, h = size * 1.25;
    g.save(); g.translate(x, y); g.rotate((o.rot || 0) * DEG); g.globalAlpha *= clamp(k * 2.5);
    const sc = 0.8 + 0.2 * E.back(k); g.scale(sc, sc);
    g.fillStyle = 'rgba(20,24,36,0.3)'; rr(g, -w / 2 + 6, -h / 2 + 8, w, h, 12); g.fill();
    g.fillStyle = o.bg || '#ffffff'; rr(g, -w / 2, -h / 2, w, h, 12); g.fill();
    txt(g, s, 0, size * 0.36, size, { color: o.color || PAL.navy });
    g.restore();
  }

  window.D = {
    TAU, DEG, clamp, lerp, inv, smooth, E, key, nz, rnd, mix, rgba, PAL, ell, rr, poly, lg, rg,
    kitchenBack, tap, windowView, smokeAlarm, island, knob, grate, burnerFlame, panBack, panRimFront, flames, fireGlow, embers,
    lid, flourBag, jug, spoutAt, towel, txt, measure, chip, stopwatch, plate, PANP, LIDHOME, KNOB, ISL, OFF, ALARM,
  };
})();
