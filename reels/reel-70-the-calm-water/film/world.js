// film/world.js: reel 70's beach and sea, seen through one perspective camera.
// World units are metres: x along the shore (+ right), y out to sea from the mean waterline (+ seaward), z up.
// The camera looks straight out to sea, level, with a shifted lens (vertical lines stay vertical):
//   sx = cx + f·(x − cam.x)/(y − cam.y)      sy = hz + f·(cam.z − z)/(y − cam.y)
// so one camera can sit on the sand at eye height or high above the steps, push in, and rise, and the same sea
// reads from every height. WORLD.paint(g, cam, t, o) paints sky, sea and sand for time t: a pure function of its
// arguments; nothing is kept between frames.
// From reel 48's beach.js only four ideas are reused, rewritten for this camera: wave (a sine of time), crestY (where a
// crest is at time t), ripples (thin rings round something in the water) and depthAt (how deep the water is).
(() => {
  const { clamp, lerp, mulberry32 } = C;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, exp = Math.exp;

  // ------------------------------------------------------------------ palette: flat colour, one low sun from the left
  const COL = {
    skyTop: '#bfe2e9', skyLow: '#fbe6c8', sunGlow: 'rgba(255,242,210,0.6)',
    haze: '#a7d6d6', far: '#3a98b1', deep: '#2b8aa9',
    surf: '#5cc6ba', bar: '#73d2c2', shallow: '#93dccb',
    chan: '#3b95a9', chanMid: '#338ca3', plume: '#4f9c9f',
    swell: 'rgba(255,255,255,0.20)', foam: '#fbfffd',
    sand: '#f2d5a1', sandWet: '#dcb67f', sandShade: '#d0a86f', ink: '#1d2c37',
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };

  // ------------------------------------------------------------------ camera
  const camera = (o) => ({ x: 0, y: -16.5, z: 20.2, f: 760, cx: 540, hz: 250, ...o });
  function P(cam, X, Y, Z = 0) {
    const d = Math.max(0.05, Y - cam.y);
    return [cam.cx + cam.f * (X - cam.x) / d, cam.hz + cam.f * (cam.z - Z) / d];
  }
  const scaleAt = (cam, Y) => cam.f / Math.max(0.05, Y - cam.y);                    // px per metre at depth Y
  const groundY = (cam, sy) => cam.y + cam.f * cam.z / Math.max(0.01, sy - cam.hz);    // the ground's y under screen row sy
  const xRange = (cam, Y, m = 1.2) => { const h = (C.W / 2) * Math.max(0.5, Y - cam.y) / cam.f * m; return [cam.x - h, cam.x + h]; };
  const camLerp = (a, b, k) => { const o = {}; for (const key of Object.keys(a)) o[key] = lerp(a[key], b[key], k); return o; };

  // ------------------------------------------------------------------ the shape of the beach
  const CH = { x: 0 };                                                                    // the rip channel's middle
  const shoreY = (x) => -1.4 * exp(-(((x - CH.x) / 8) ** 2)) + 0.3 * sin(x * 0.11 + 0.7);   // a shallow bay at the rip
  const barY = (x) => 24 + 1.2 * sin(x * 0.09 + 1.1) + 0.7 * sin(x * 0.23 + 0.3);          // where the waves break
  function halfW(y) {                                                                      // the channel's half-width
    if (y < 1) return 2.5;
    if (y < 24) return lerp(2.5, 3.7, (y - 1) / 23);
    return 3.7 + 6 * clamp((y - 24) / 22) ** 0.8;                                           // the rip's head spreads
  }
  const chX = (y) => CH.x + 0.45 * sin(y * 0.16 + 0.8);                                     // the channel wanders a little
  function inCh(x, y) {                                                                    // 1 in the channel, 0 outside, soft edge
    const w = halfW(y), d = Math.abs(x - chX(y));
    return clamp((w - d) / 1.8 + 0.5);
  }
  // how deep the water is (0 at the waterline): the inner terrace, the trough, the bar, the deep beyond; the channel stays deep
  function depthAt(x, y) {
    const s = shoreY(x);
    if (y <= s) return 0;
    const u = y - s, b = barY(x) - s;
    const d = u < b * 0.45 ? lerp(0, 1.4, u / (b * 0.45)) : u < b ? lerp(1.4, 0.9, (u - b * 0.45) / (b * 0.55)) : 0.9 + (u - b) * 0.08;
    return lerp(d, Math.max(d, 1.6 + u * 0.03), inCh(x, y));
  }

  // ------------------------------------------------------------------ the waves
  const wave = (t, T, ph = 0) => sin(TAU * (t / T + ph));                                   // a sine of time
  const SWELL = { T: 4.6, y0: 58, vOut: 5.2, vIn: 3.3, ph: 0.35 };
  // crestY(i, x, t): wave i's crest at time t: { y, ab } where ab is its age since breaking (negative while it's a swell),
  // and `landed` (seconds since it reached the sand) once it has run up the beach; null before it exists
  function crestY(i, x, t) {
    const age = t - (i + SWELL.ph) * SWELL.T;
    if (age < 0) return null;
    const bar = barY(x), a1 = (SWELL.y0 - bar) / SWELL.vOut;
    if (age < a1) return { y: SWELL.y0 - SWELL.vOut * age, ab: age - a1 };
    const ab = age - a1, s = shoreY(x);
    const y = bar - SWELL.vIn * ab * (1 - 0.15 * clamp(ab / 8));
    if (y > s) return { y, ab };
    const tLand = solveLand(bar - s);
    return { y: s, ab, landed: ab - tLand };
  }
  function solveLand(dist) {                       // the age at which the bore has run `dist` metres (bisection on the slowing bore)
    let lo = 0, hi = 30;
    for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2, d = SWELL.vIn * m * (1 - 0.15 * clamp(m / 8)); if (d < dist) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  const waveIdx = (t) => { const hi = Math.floor(t / SWELL.T - SWELL.ph); return [hi - 5, hi + 1]; };
  const height = (i) => 0.8 + 0.4 * mulberry32(i * 7 + 3)();                               // some waves bigger than others

  // how far the water runs up the sand (landward, metres): each wave that lands pushes it up, then it drains away
  function runup1(x, t) {
    let R = 0.3 + 0.12 * wave(t, 3.1, x * 0.02);
    const [lo, hi] = waveIdx(t), quiet = 1 - 0.5 * exp(-(((x - CH.x) / 4.5) ** 2));       // less run-up where the channel meets the sand
    for (let i = lo; i <= hi; i++) {
      const c = crestY(i, x, t);
      if (!c || c.landed == null || c.landed < 0) continue;
      const k = c.landed, h = height(i) * quiet;
      R = Math.max(R, h * 2.0 * (k < 0.9 ? Math.sin((k / 0.9) * Math.PI / 2) : exp(-(k - 0.9) * 0.85)));
    }
    return R;
  }
  // smoothed along the shore, so the water's edge is a curve and never a row of teeth
  const runup = (x, t) => 0.2 * runup1(x - 1.6, t) + 0.6 * runup1(x, t) + 0.2 * runup1(x + 1.6, t);
  const edgeY = (x, t) => shoreY(x) - runup(x, t);

  // ------------------------------------------------------------------ drawing helpers
  function pathOf(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); }
  function band(g, cam, x0, x1, yA, yB, n = 64) {               // the world band between yA(x) and yB(x) over [x0, x1], projected
    const top = [], bot = [];
    for (let k = 0; k <= n; k++) { const x = lerp(x0, x1, k / n); top.push(P(cam, x, yA(x))); bot.push(P(cam, x, yB(x))); }
    pathOf(g, top.concat(bot.reverse())); g.closePath();
  }
  // a frayed edge: a few incommensurate sines, so no two stretches look alike and nothing repeats in the frame
  const fray = (x, s) => 0.45 * sin(x * 1.13 + s) + 0.3 * sin(x * 2.71 + s * 1.7) + 0.18 * sin(x * 5.3 + s * 0.6);

  // ------------------------------------------------------------------ sky, far sea
  function sky(g, cam) {
    if (cam.hz <= 0) return;
    const gr = g.createLinearGradient(0, cam.hz - 560, 0, cam.hz);
    gr.addColorStop(0, COL.skyTop); gr.addColorStop(1, COL.skyLow);
    g.fillStyle = gr; g.fillRect(-50, -50, C.W + 100, cam.hz + 52);
    const sx = cam.cx - 0.7 * cam.f, sg = g.createRadialGradient(sx, cam.hz - 30, 10, sx, cam.hz - 30, 640);
    sg.addColorStop(0, COL.sunGlow); sg.addColorStop(1, 'rgba(255,242,210,0)');
    g.fillStyle = sg; g.fillRect(-50, -50, C.W + 100, cam.hz + 52);
  }
  function seaBase(g, cam) {
    const yBar = P(cam, 0, 30)[1];
    const gr = g.createLinearGradient(0, cam.hz, 0, Math.max(cam.hz + 4, yBar));
    gr.addColorStop(0, COL.haze); gr.addColorStop(0.22, COL.far); gr.addColorStop(1, COL.deep);
    g.fillStyle = gr; g.fillRect(-50, cam.hz, C.W + 100, C.H - cam.hz + 50);
  }

  // ------------------------------------------------------------------ the surf zone and the channel through it
  function surfZone(g, cam, t, o) {
    const [x0, x1] = xRange(cam, 30);
    band(g, cam, x0, x1, (x) => edgeY(x, t) - 0.3, (x) => barY(x) + 2.6, 120); g.fillStyle = COL.surf; g.fill();
    band(g, cam, x0, x1, (x) => barY(x) - 1.8, (x) => barY(x) + 2.6, 120); g.fillStyle = COL.bar; g.fill();
    band(g, cam, x0, x1, (x) => edgeY(x, t) - 0.3, (x) => shoreY(x) + 2.6 + 0.4 * sin(x * 0.4), 120); g.fillStyle = COL.shallow; g.fill();
    channel(g, cam, t, o);
  }
  function chanPoly(cam, k, y1 = 46) {                // the channel's outline at k × its width, from the sand out to y1
    const L = [], R = [];
    for (let y = -2.5; y <= y1; y += 0.7) {
      const w = halfW(y) * k * (y > 30 ? 1 - 0.3 * clamp((y - 36) / 10) : 1), c = chX(y);
      L.push(P(cam, c - w, y)); R.push(P(cam, c + w, y));
    }
    return L.concat(R.reverse());
  }
  function channel(g, cam, t, o) {
    const k = o.chanK ?? 1, s30 = scaleAt(cam, 20);
    g.save();
    g.globalAlpha = k;
    // soft-edged, so it reads as water and not as a road: the channel, then a darker middle, both blurred
    g.filter = `blur(${Math.max(2, 0.55 * s30).toFixed(1)}px)`;
    pathOf(g, chanPoly(cam, 1.05)); g.closePath(); g.fillStyle = COL.chan; g.fill();
    g.filter = `blur(${Math.max(3, 0.9 * s30).toFixed(1)}px)`;
    pathOf(g, chanPoly(cam, 0.5, 36)); g.closePath(); g.fillStyle = COL.chanMid; g.fill();
    // its head beyond the bar: a murky plume, softer still
    const head = [];
    for (let a = 0; a <= 28; a++) {
      const u = a / 28, ang = Math.PI * u, rx = 9 + 1.1 * sin(u * 9 + 0.4), ry = 8 + 1.4 * sin(u * 7 + 1);
      head.push(P(cam, chX(35) - cos(ang) * rx, 33 + sin(ang) * ry));
    }
    const s0 = P(cam, chX(26) - 3.9, 26), s1 = P(cam, chX(26) + 3.9, 26);
    g.filter = `blur(${Math.max(2, 0.6 * scaleAt(cam, 36)).toFixed(1)}px)`;
    pathOf(g, [s0, ...head, s1]); g.closePath(); g.fillStyle = COL.plume; g.globalAlpha = 0.55 * k; g.fill();
    g.filter = 'none';
    g.restore();
  }

  // the swell beyond the bar, and the crest that rolls through the channel without breaking: thin pale lines
  function swells(g, cam, t) {
    const [lo, hi] = waveIdx(t), [x0, x1] = xRange(cam, 50);
    g.save(); g.strokeStyle = COL.swell; g.lineCap = 'round';
    for (let i = lo; i <= hi; i++) {
      let run = [];
      const flush = () => { if (run.length > 1) { pathOf(g, run); g.stroke(); } run = []; };
      for (let k = 0; k <= 80; k++) {
        const x = lerp(x0, x1, k / 80), c = crestY(i, x, t);
        if (!c || c.landed != null || (c.ab >= 0 && inCh(x, c.y) < 0.55)) { flush(); continue; }
        run.push(P(cam, x, c.y + 0.35 * sin(x * 0.2 + i)));
      }
      g.lineWidth = Math.max(1.5, 0.18 * scaleAt(cam, 30));
      flush();
    }
    g.restore();
  }

  // the white water: every wave breaks on the bar (never over the channel), rolls in as a white band with a wake of lace,
  // and runs up the sand. Outside the channel the whole surf zone is busy with it; the channel stays clear.
  function foam(g, cam, t, o) {
    const [lo, hi] = waveIdx(t), [x0, x1] = xRange(cam, 26), n = 170;
    for (let i = lo; i <= hi; i++) {
      const hgt = height(i);
      for (const layer of ['wake', 'band']) {
        const front = [], back = [];
        const flush = () => {
          if (front.length > 1) { pathOf(g, front.concat(back.reverse())); g.closePath(); g.fill(); }
          front.length = 0; back.length = 0;
        };
        g.fillStyle = COL.foam;
        g.globalAlpha = layer === 'band' ? 1 : 0.5;
        g.filter = layer === 'band' ? 'none' : `blur(${Math.max(1.5, 0.22 * scaleAt(cam, 12)).toFixed(1)}px)`;
        for (let k = 0; k <= n; k++) {
          const x = lerp(x0, x1, k / n), c = crestY(i, x, t);
          if (!c || c.ab < 0) { flush(); continue; }
          const ch = inCh(x, c.y), taper = (1 - ch) ** 1.5;
          if (taper < 0.05) { flush(); continue; }
          const ab = c.ab, land = c.landed != null ? exp(-Math.max(0, c.landed) * 1.5) : 1, near = clamp(0.4 + (c.y - shoreY(x)) / 7);
          let w = layer === 'band'
            ? hgt * (0.9 + 1.9 * (1 - exp(-ab * 2.4))) * exp(-ab * 0.045) * taper * near * land
            : hgt * (2.4 + 6.5 * (1 - exp(-ab * 0.9))) * exp(-ab * 0.05) * taper * land;
          if (w < 0.1) { flush(); continue; }
          const sc = 0.5 + 0.32 * sin(x * 0.95 + i * 1.7) + 0.18 * sin(x * 2.3 + i * 2.6);            // a soft, rolling back edge
          front.push(P(cam, x, c.y + 0.1 * sin(x * 1.4 + i)));
          back.push(P(cam, x, c.y + w * (layer === 'band' ? 0.72 + 0.5 * sc : 0.86 + 0.28 * sc)));
        }
        flush();
      }
      g.filter = 'none';
      // lace left behind: rounded islands of foam that shrink as the wave moves on
      const rr = mulberry32(i * 31 + 9);
      g.fillStyle = COL.foam;
      for (let b = 0; b < 34; b++) {
        const x = lerp(x0, x1, rr()), back2 = 2.5 + rr() * 7, sz0 = 0.35 + rr() * 0.7, c = crestY(i, x, t);
        if (!c || c.ab < 0.3) continue;
        const y = c.y + back2 * hgt, ch = inCh(x, y);
        if (ch > 0.35 || y < shoreY(x) + 0.5) continue;
        const sz = sz0 * exp(-c.ab * 0.16) * (1 - ch * 2.5);
        if (sz < 0.12) continue;
        const [px, py] = P(cam, x, y), s = scaleAt(cam, y), flat = clamp(cam.z / Math.max(1, y - cam.y)) * 0.8 + 0.2;
        g.globalAlpha = 0.8; g.beginPath(); g.ellipse(px, py, sz * s * 1.6, sz * s * flat, 0, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    }
  }

  // the clue: foam and bits drifting steadily out through the gap, and (when asked for) the water sliding along the sand into it
  function ripPath(k, s) {
    const r = mulberry32(k * 97 + 11), side = r() < 0.5 ? -1 : 1, feeder = r() < 0.4, lane = (r() - 0.5) * 1.2;
    if (feeder) {
      const x0 = CH.x + side * (8 + r() * 7), y0 = 1.8 + r() * 3.2, along = Math.abs(x0 - CH.x) - 2.2;
      if (s < along) return [x0 - side * s, y0 + 0.4 * sin(s * 0.35 + k)];
      s -= along;
      if (s < 5) { const a = (s / 5) * Math.PI / 2; return [CH.x + side * 2.2 * cos(a), y0 + 2.2 * sin(a)]; }
      s -= 5;
      const y = y0 + 2.2 + s;
      return [chX(y) + side * 0.4 * halfW(y) * 0.4 + lane * halfW(y) * 0.3, y];
    }
    const y = -0.5 + r() * 3 + s;
    return [chX(y) + lane * halfW(y) * 0.55 + 0.35 * sin(y * 0.3 + k), y];
  }
  const isFeeder = (k) => { const r = mulberry32(k * 97 + 11); r(); return r() < 0.4; };
  function ripFoam(g, cam, t, o) {
    const N = 26, feedK = o.feedK ?? 0, k0 = o.ripK ?? 1, Lp = 50;
    g.save(); g.fillStyle = COL.foam;
    for (let k = 0; k < N; k++) {
      const fd = isFeeder(k), r = mulberry32(k * 13 + 5), v = (0.85 + r() * 0.35) * (o.ripSpeed ?? 1);
      const nb = 2 + Math.floor(r() * 4), gap = 0.6 + r() * 0.5, sz = 0.13 + r() * 0.15;
      const s = ((r() * Lp + v * t) % Lp + Lp) % Lp;
      const a = clamp(s / 3) * clamp((Lp - s) / 12) * (fd ? feedK : 1) * k0;
      if (a < 0.03) continue;
      for (let q = 0; q < nb; q++) {                                                 // a little chain of foam bits, the lead one biggest
        const sq = s - q * gap; if (sq < 0) break;
        const [x, y] = ripPath(k, sq), sc = scaleAt(cam, y), flat = clamp(cam.z / Math.max(1, y - cam.y)) * 0.8 + 0.2;
        const rad = sz * (1 - q * 0.15) * (1 + 0.2 * sin(t * 1.3 + k + q)) * (0.75 + 0.5 * clamp(y / 24));
        g.globalAlpha = a * (0.95 - q * 0.1);
        g.beginPath(); g.ellipse(...P(cam, x, y), Math.max(1.2, rad * sc * 1.5), Math.max(0.9, rad * sc * flat), 0.2 * sin(k + q), 0, TAU); g.fill();
      }
    }
    g.restore();
  }

  // ------------------------------------------------------------------ the sand
  function sand(g, cam, t, o) {
    const [x0, x1] = xRange(cam, 0, 1.5), yNear = Math.max(cam.y + 0.3, groundY(cam, C.H + 80));
    band(g, cam, x0, x1, (x) => shoreY(x) - 1.9 + 0.15 * sin(x * 0.5), (x) => edgeY(x, t), 120); g.fillStyle = COL.sandWet; g.fill();
    band(g, cam, x0, x1, () => yNear, (x) => shoreY(x) - 1.9 + 0.15 * sin(x * 0.5), 120); g.fillStyle = COL.sand; g.fill();
    // the swash's foam line at the water's edge
    g.save(); g.strokeStyle = COL.foam; g.lineCap = 'round'; g.lineJoin = 'round';
    const pts = [];
    for (let k = 0; k <= 120; k++) { const x = lerp(x0, x1, k / 120); pts.push(P(cam, x, edgeY(x, t) + 0.12)); }
    g.lineWidth = Math.max(2, 0.3 * scaleAt(cam, 0)); g.globalAlpha = 0.95; pathOf(g, pts); g.stroke();
    g.restore();
  }

  // ripples: thin rings round something in the water, growing and fading
  function ripples(g, cam, x, y, t, r = 0.6, period = 1.4, seed = 1, k = 1) {
    const s = scaleAt(cam, y), [px, py] = P(cam, x, y), flat = clamp(cam.z / Math.max(1, y - cam.y)) * 0.85 + 0.12;
    g.save(); g.strokeStyle = COL.foam; g.lineWidth = Math.max(1.3, 0.07 * s);
    for (let q = 0; q < 2; q++) {
      const u = ((t / period + q * 0.5 + (seed % 7) * 0.13) % 1 + 1) % 1, a = (1 - u) * 0.6 * k;
      if (a < 0.03) continue;
      g.globalAlpha = a; g.beginPath(); g.ellipse(px, py, r * s * (1 + u * 1.2), r * s * (1 + u * 1.2) * flat, 0, 0, TAU); g.stroke();
    }
    g.restore();
  }

  function paint(g, cam, t, o = {}) {
    sky(g, cam); seaBase(g, cam); surfZone(g, cam, t, o); swells(g, cam, t); ripFoam(g, cam, t, o); foam(g, cam, t, o); sand(g, cam, t, o);
  }

  window.WORLD = { COL, camera, camLerp, P, scaleAt, groundY, xRange, shoreY, barY, halfW, chX, inCh, depthAt, crestY, edgeY, runup, wave,
    ripples, paint, pathOf, band, mix, CH, SWELL, fray };
})();
