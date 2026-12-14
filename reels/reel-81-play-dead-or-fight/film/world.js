// world.js — the places: the sunny mountain trail (frame 0, the charge, the twist, the wide end), drawn in true
// perspective from the same camera as the bears. Pure functions of their arguments; seeded noise only.
(() => {
  const { V, proj, mulberry } = { ...window.R3, mulberry: window.C.mulberry32 };
  const PI = Math.PI;

  // the trail's centre line wanders a little as it climbs away from you
  const trailX = (z) => 0.35 * Math.sin(-z * 0.045 + 0.4) - 0.35 * Math.sin(0.4) + 0.012 * Math.max(0, -z - 14) * 0.8;
  const trailW = (z) => 0.78 + 0.0015 * -z;

  const PAL = {
    skyTop: '#5fb7f0', skyMid: '#97d3f7', skyLow: '#d4effb',
    mtnFar: '#9db7d9', mtnFar2: '#8aa6cf', mtnSnow: '#f4f8fc', mtnShade: '#7d95bf',
    forestFar: '#5f9a7a', forestFar2: '#4f8a6e',
    meadowFar: '#bfe08a', meadowMid: '#9fd35a', meadowNear: '#7fbf3e',
    trail: '#ddb787', trailEdge: '#c49a68', trailDark: '#b98d5e',
    pine: '#2f7a4a', pineLit: '#45995c', pineDark: '#1f5c38', trunk: '#6b4a32',
  };

  function sky(g, cam, o = {}) {
    // horizon line on screen from the camera's pitch: a far point straight ahead
    const hz = proj(cam, V.add(cam.pos, [0, 0, -1e5])).y;
    const gr = g.createLinearGradient(0, hz - 1400, 0, hz);
    gr.addColorStop(0, PAL.skyTop); gr.addColorStop(0.55, PAL.skyMid); gr.addColorStop(1, PAL.skyLow);
    g.fillStyle = gr; g.fillRect(-200, -400, 1480, 2720);
    // the sun, high on the left: a warm glow
    const sx = o.sunX ?? 140, sy = o.sunY ?? (hz - 980);
    const sg = g.createRadialGradient(sx, sy, 10, sx, sy, 520);
    sg.addColorStop(0, 'rgba(255,253,235,0.95)'); sg.addColorStop(0.12, 'rgba(255,248,210,0.65)'); sg.addColorStop(0.45, 'rgba(255,245,210,0.12)'); sg.addColorStop(1, 'rgba(255,245,210,0)');
    g.fillStyle = sg; g.fillRect(-200, -400, 1480, 2720);
    // two flat clouds
    cloud(g, (o.cloudX ?? 760) + (o.t || 0) * 3, hz - 1120, 1.0);
    cloud(g, (o.cloudX2 ?? 250) + (o.t || 0) * 2, hz - 640, 0.7);
    return hz;
  }
  function cloud(g, x, y, k) {
    g.save(); g.fillStyle = 'rgba(255,255,255,0.92)';
    g.beginPath();
    g.ellipse(x, y, 120 * k, 34 * k, 0, 0, 2 * PI); g.ellipse(x - 70 * k, y + 8 * k, 70 * k, 26 * k, 0, 0, 2 * PI);
    g.ellipse(x + 40 * k, y - 22 * k, 70 * k, 40 * k, 0, 0, 2 * PI); g.ellipse(x + 95 * k, y + 6 * k, 60 * k, 24 * k, 0, 0, 2 * PI);
    g.fill(); g.restore();
  }

  // far mountains: points at 3–5 km, so they turn with the camera and never with its position
  const RIDGES = [
    { z: -5200, col: PAL.mtnFar2, pts: [[-6000, 0], [-3800, 620], [-2600, 380], [-1500, 880], [-300, 540], [900, 1040], [2100, 620], [3300, 900], [5000, 420], [7000, 0]] },
    { z: -3600, col: PAL.mtnFar, pts: [[-6000, 0], [-4300, 300], [-2800, 640], [-1700, 1220], [-950, 800], [-200, 1420], [650, 930], [1700, 1180], [2900, 560], [4300, 760], [6000, 0]] },
  ];
  function mountains(g, cam) {
    for (const R of RIDGES) {
      const P = R.pts.map(([x, y]) => proj(cam, [cam.pos[0] + x, y - 80, cam.pos[2] + R.z]));
      g.beginPath(); g.moveTo(P[0].x, P[0].y + 400);
      for (const q of P) g.lineTo(q.x, q.y);
      g.lineTo(P[P.length - 1].x, P[P.length - 1].y + 400); g.closePath();
      g.fillStyle = R.col; g.fill();
    }
    // snow on the tall peaks of the near ridge
    const R = RIDGES[1];
    for (const i of [3, 5, 7]) {
      const [x, y] = R.pts[i], a = R.pts[i - 1], b = R.pts[i + 1];
      const k = 0.3;
      const tip = proj(cam, [cam.pos[0] + x, y - 80, cam.pos[2] + R.z]);
      const l = proj(cam, [cam.pos[0] + x + (a[0] - x) * k, y + (a[1] - y) * k - 80, cam.pos[2] + R.z]);
      const r = proj(cam, [cam.pos[0] + x + (b[0] - x) * k, y + (b[1] - y) * k - 80, cam.pos[2] + R.z]);
      g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(tip.x, tip.y); g.lineTo(r.x, r.y);
      // a jagged snow line
      const n = 5;
      for (let j = n; j >= 0; j--) { const u = j / n; g.lineTo(l.x + (r.x - l.x) * u, l.y + (r.y - l.y) * u + (j % 2 ? 10 : -4)); }
      g.closePath(); g.fillStyle = PAL.mtnSnow; g.fill();
      // its shaded half
      g.beginPath(); g.moveTo(tip.x, tip.y); g.lineTo(r.x, r.y); g.lineTo(tip.x + (r.x - tip.x) * 0.35, r.y + 6); g.closePath();
      g.fillStyle = 'rgba(160,180,215,0.55)'; g.fill();
    }
  }

  // the ground: everything below the horizon, lighter toward it (screen space, so any camera yaw works)
  function meadow(g, cam) {
    const fwd = M3.ap(M3T(cam.R), [0, 0, -1]);                 // the camera's forward direction in the world
    const flat = Math.hypot(fwd[0], fwd[2]) || 1;
    const far = proj(cam, V.add(cam.pos, [fwd[0] / flat * 5e4, -cam.pos[1], fwd[2] / flat * 5e4]));
    const hz = far.y;
    const gr = g.createLinearGradient(0, hz, 0, hz + 1400);
    gr.addColorStop(0, PAL.meadowFar); gr.addColorStop(0.12, PAL.meadowMid); gr.addColorStop(1, PAL.meadowNear);
    g.fillStyle = gr; g.fillRect(-400, hz, 1880, 4000);
  }
  // transpose of a rotation (its inverse)
  function M3T(m) { return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]; }
  const M3 = window.R3.M;

  // a band of far forest along the meadow's back edge
  function farForest(g, cam, z = -60, seed = 4) {
    const r = mulberry(seed);
    g.fillStyle = PAL.forestFar;
    const base = [];
    for (let x = -140; x <= 140; x += 1.6) {
      const h = 7 + r() * 7, zz = z - r() * 10;
      const a = proj(cam, [x, 0, zz]), b = proj(cam, [x, h, zz]);
      base.push([a, b, h]);
    }
    g.beginPath();
    const first = base[0][0];
    g.moveTo(first.x, first.y + 20);
    for (const [a, b] of base) { const w = (b.k * 1.6) * 0.7; g.lineTo(a.x - w, a.y); g.lineTo(b.x, b.y); g.lineTo(a.x + w, a.y); }
    const last = base[base.length - 1][0];
    g.lineTo(last.x, last.y + 20); g.closePath(); g.fill();
  }

  // a stylised pine: stacked tiers, sunlit on the left
  function pine(g, cam, x, z, h, o = {}) {
    const a = proj(cam, [x, 0, z]), b = proj(cam, [x, h, z]);
    if (a.behind) return;
    const k = a.k, w = h * 0.22 * k * (o.wide || 1);
    const tiers = o.tiers || 5, H = a.y - b.y;
    const fade = o.fade || 0;
    const col = (c) => (fade ? R3.mix(c, '#a9d3c4', fade) : c);
    // trunk
    g.fillStyle = col(PAL.trunk);
    g.fillRect(a.x - w * 0.08, a.y - H * 0.16, w * 0.16, H * 0.18);
    for (let i = 0; i < tiers; i++) {
      const u0 = 0.12 + (i / tiers) * 0.8, u1 = u0 + 0.36;
      const yb = a.y - H * u0, yt = a.y - H * Math.min(1, u1);
      const ww = w * (1 - i / (tiers + 0.6));
      g.beginPath(); g.moveTo(a.x - ww, yb); g.lineTo(a.x, yt); g.lineTo(a.x + ww, yb); g.quadraticCurveTo(a.x, yb + ww * 0.14, a.x - ww, yb);
      g.fillStyle = col(PAL.pine); g.fill();
      // the sunlit left half
      g.beginPath(); g.moveTo(a.x - ww, yb); g.lineTo(a.x, yt); g.lineTo(a.x - ww * 0.05, yb + ww * 0.07); g.closePath();
      g.fillStyle = col(PAL.pineLit); g.fill();
    }
  }

  // the trail: a tan ribbon from your feet to the far meadow
  function trail(g, cam, zNear = -1.0, zFar = -140) {
    const L = [], Rr = [];
    for (let z = zNear; z >= zFar; z -= z > -12 ? 0.5 : 3) {
      const cx = trailX(z), w = trailW(z);
      L.push(proj(cam, [cx - w, 0.003, z])); Rr.push(proj(cam, [cx + w, 0.003, z]));
    }
    g.beginPath(); g.moveTo(L[0].x, L[0].y);
    L.forEach((p) => g.lineTo(p.x, p.y)); for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(Rr[i].x, Rr[i].y);
    g.closePath();
    const gr = g.createLinearGradient(0, L[L.length - 1].y, 0, L[0].y);
    gr.addColorStop(0, '#e9cfa6'); gr.addColorStop(1, PAL.trail);
    g.fillStyle = gr; g.fill();
    // worn darker centre and pebbles
    const r = mulberry(17);
    for (let i = 0; i < 160; i++) {
      const z = -1.5 - Math.pow(r(), 1.7) * 40, x = trailX(z) + (r() * 2 - 1) * trailW(z) * 0.85, s = 0.025 + r() * 0.035;
      const p = proj(cam, [x, 0.004, z]);
      if (p.behind) continue;
      g.beginPath(); g.ellipse(p.x, p.y, s * p.k, s * p.k * 0.45, 0, 0, 2 * PI);
      g.fillStyle = r() < 0.5 ? PAL.trailEdge : '#efd9b6'; g.fill();
    }
    // grass tufts along both edges
    for (let i = 0; i < 120; i++) {
      const z = -1.4 - Math.pow(r(), 1.6) * 35, side = r() < 0.5 ? -1 : 1, x = trailX(z) + side * (trailW(z) + (r() - 0.3) * 0.12);
      tuft(g, cam, x, z, 0.1 + r() * 0.08, r);
    }
  }
  function tuft(g, cam, x, z, h, r) {
    const a = proj(cam, [x, 0, z]);
    if (a.behind) return;
    const k = a.k, n = 4;
    g.strokeStyle = r() < 0.5 ? '#5ea52f' : '#6fb83a'; g.lineWidth = Math.max(1, 0.012 * k); g.lineCap = 'round';
    for (let j = 0; j < n; j++) {
      const dx = (j - (n - 1) / 2) * 0.02 * k, lean = (j - (n - 1) / 2) * 0.03 * k;
      g.beginPath(); g.moveTo(a.x + dx, a.y); g.quadraticCurveTo(a.x + dx + lean * 0.4, a.y - h * k * 0.6, a.x + dx + lean, a.y - h * k); g.stroke();
    }
  }
  // wildflowers scattered over the meadow (not on the trail)
  function flowers(g, cam, seed = 9, n = 420, zMax = 40) {
    const r = mulberry(seed), cols = ['#ffd23f', '#f4f1ff', '#b07cf2', '#ff7aa8', '#ffe27a'];
    for (let i = 0; i < n; i++) {
      const z = -1.6 - Math.pow(r(), 1.5) * zMax, x = (r() * 2 - 1) * (2 + -z * 0.6);
      const c = cols[Math.floor(r() * cols.length)], s = 0.022 + r() * 0.02;
      if (Math.abs(x - trailX(z)) < trailW(z) + 0.1) continue;
      const p = proj(cam, [x, 0.05, z]);
      if (p.behind || p.y > 2100) continue;
      const rr = Math.max(1.2, s * p.k);
      g.fillStyle = c; g.beginPath(); g.arc(p.x, p.y, rr, 0, 2 * PI); g.fill();
    }
  }

  // the whole trail view, back to front, minus the bear (the caller draws it between `back` and `front`)
  const TREES = (() => {
    const r = mulberry(31), out = [];
    // left and right stands, thinning toward the clearing ahead
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1; const z = -4 - Math.pow(r(), 1.2) * 38; const x = side * (3.6 + r() * 6 + Math.max(0, -z - 10) * 0.15); out.push({ x, z, h: 9 + r() * 9, wide: 0.9 + r() * 0.3 }); }
    // the treeline across the back of the meadow
    for (let i = 0; i < 34; i++) { const x = -60 + i * 3.7 + r() * 2; const z = -46 - r() * 8; out.push({ x, z, h: 12 + r() * 8, wide: 1, fade: 0.25 }); }
    return out.sort((a, b) => a.z - b.z);
  })();
  function trailBack(g, cam, o = {}) {
    sky(g, cam, o);
    mountains(g, cam);
    meadow(g, cam);
    farForest(g, cam, -110, 4);
    const zmax = o.treeZ ?? -20;
    for (const T of TREES) if (T.z < zmax && !(o.skip && o.skip(T))) pine(g, cam, T.x, T.z, T.h, { wide: T.wide, fade: T.fade });
    trail(g, cam);
    flowers(g, cam);
  }
  function trailFront(g, cam) {
    for (const T of TREES) if (T.z >= -20) pine(g, cam, T.x, T.z, T.h, { wide: T.wide });
  }

  window.WORLD = { PAL, sky, mountains, meadow, farForest, pine, trail, flowers, tuft, trailBack, trailFront, trailX, trailW, TREES };
})();
