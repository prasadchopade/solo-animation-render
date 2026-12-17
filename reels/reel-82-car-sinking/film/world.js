// world.js: the lake on a sunny afternoon. The sky, the far bank (with the season's thief tiny on a bench), the lake's
// surface with its ripples and glints, the water seen from below, splashes and bubbles, and the car from outside:
// side-on (for the cutaways and the wide shot), with its windows, its people as silhouettes, and the push of the lake.
(() => {
  const C = window.C, D = window.D82;
  const { key, mj, span, rr, poly, ell, limb, mixc, rgb, mix, TAU } = D;
  const clamp = C.clamp, lerp = C.lerp;
  const N1 = C.noise1(101), N2 = C.noise1(202), N3 = C.noise1(303);

  const PAL = {
    sky0: '#2f9fe8', sky1: '#7fd0f7', sky2: '#c9efff', sun: '#fffbe0',
    hill: '#5aa65a', hillD: '#3f8a4b', tree: '#2f7d45', treeL: '#4fa35a', treeD: '#23603a', trunk: '#6b4a32',
    water0: '#7fd3ea', water1: '#2aa7c9', water2: '#147fb0', water3: '#0a5a8a', deep: '#063e66', deeper: '#03243f',
    glint: '#ffffff', foam: '#eaf8ff',
    car: '#e2432f', carD: '#b8301f', carL: '#f2735f', trim: '#2a2c33', glass: '#9fd6ee', glassD: '#5aa9cc', tyre: '#1f2126', rim: '#c9ced6',
    grass: '#7cc455', grassD: '#5fa840', mud: '#a88a5c', road: '#8d8f94',
  };

  // ---------------------------------------------------------------- sky and far bank
  function sky(g, y0, y1) {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, PAL.sky0); gr.addColorStop(0.65, PAL.sky1); gr.addColorStop(1, PAL.sky2);
    g.fillStyle = gr; g.fillRect(-400, y0, 1880, y1 - y0);
    // the sun's glow, high on the left
    const sg = g.createRadialGradient(160, y0 + 120, 10, 160, y0 + 120, 520);
    sg.addColorStop(0, 'rgba(255,251,224,0.95)'); sg.addColorStop(0.12, 'rgba(255,248,210,0.55)'); sg.addColorStop(1, 'rgba(255,248,210,0)');
    g.fillStyle = sg; g.fillRect(-400, y0, 1880, y1 - y0);
    // two soft clouds
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy, s] of [[760, y0 + 170, 1], [330, y0 + 330, 0.7]]) {
      ell(g, cx, cy, 120 * s, 40 * s); g.fill(); ell(g, cx - 80 * s, cy + 12 * s, 80 * s, 30 * s); g.fill(); ell(g, cx + 90 * s, cy + 14 * s, 90 * s, 28 * s); g.fill();
    }
  }
  // the far bank: low hills, a line of trees, and (o.thief) the season's thief, tiny on a bench facing away from the lake
  function farBank(g, hy, o = {}) {
    const s = o.s ?? 1;
    g.fillStyle = PAL.hillD; g.beginPath(); g.moveTo(-400, hy);
    for (let x = -400; x <= 1480; x += 40) g.lineTo(x, hy - (34 + 22 * Math.sin(x * 0.006 + 1) + 12 * Math.sin(x * 0.017)) * s);
    g.lineTo(1480, hy + 4); g.lineTo(-400, hy + 4); g.closePath(); g.fill();
    // trees: round crowns in three greens, seeded
    const r = C.mulberry32(7);
    for (let i = 0; i < 46; i++) {
      const x = -380 + i * 42 + r() * 20, h = (26 + r() * 30) * s, w = (18 + r() * 14) * s;
      g.fillStyle = i % 3 === 0 ? PAL.treeD : i % 3 === 1 ? PAL.tree : PAL.treeL;
      ell(g, x, hy - h * 0.55 - 10 * s, w, h * 0.55); g.fill();
    }
    // the grass lip at the water
    g.fillStyle = PAL.grassD; g.fillRect(-400, hy - 4 * s, 1880, 7 * s);
    if (o.thief) thiefTiny(g, o.thief[0], hy - 3 * s, 0.55 * s * (o.thief[1] || 1));
  }
  // the season's thief, tiny (about 40 px tall at s 1), sitting on a bench with his back to the lake: maroon cap with
  // its brim, brown jacket, a glass of chai in his hand. Soft: he is background.
  function thiefTiny(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#6b4a32'; g.fillRect(-26, -20, 52, 6); g.fillRect(-22, -14, 5, 14); g.fillRect(17, -14, 5, 14);   // bench
    g.fillStyle = '#7a5236'; rr(g, -11, -52, 22, 34, 8); g.fill();                                                    // jacket, from behind
    g.fillStyle = '#8a5a3c'; ell(g, 0, -60, 9, 9); g.fill();                                                           // head (the back of it)
    g.fillStyle = '#7c1f2c'; ell(g, 0, -65, 10, 6); g.fill(); g.fillRect(-12, -64, 24, 3);                             // maroon cap and brim
    g.fillStyle = '#f3e7cf'; g.fillRect(9, -40, 5, 7);                                                                 // the chai glass at his side
    g.restore();
  }

  // ---------------------------------------------------------------- the lake's surface, seen from above the water
  // from the horizon hy down to y1, with drifting ripple strokes and sun glints (all from t: no state)
  function lake(g, hy, y1, t, o = {}) {
    const gr = g.createLinearGradient(0, hy, 0, y1);
    gr.addColorStop(0, PAL.water0); gr.addColorStop(0.25, PAL.water1); gr.addColorStop(1, o.near || PAL.water2);
    g.fillStyle = gr; g.fillRect(-400, hy, 1880, y1 - hy);
    // ripples: short light strokes that get longer and wider apart towards the viewer
    const r = C.mulberry32(31);
    g.lineCap = 'round';
    for (let i = 0; i < 90; i++) {
      const v = r(), yy = hy + Math.pow(v, 1.7) * (y1 - hy), k = (yy - hy) / Math.max(1, y1 - hy);
      const x = ((r() * 1700 + t * (8 + 30 * k) * (r() < 0.5 ? 1 : -1)) % 1700 + 1700) % 1700 - 300;
      const len = 14 + 120 * k, a = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * 2.1 + i));
      g.strokeStyle = `rgba(234,248,255,${a})`; g.lineWidth = 2 + 4 * k;
      g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + len / 2, yy - 3 - 4 * k, x + len, yy); g.stroke();
    }
    // sun glints near the horizon, on the left under the sun
    for (let i = 0; i < 26; i++) {
      const x = 60 + r() * 420, yy = hy + 6 + Math.pow(r(), 2) * (y1 - hy) * 0.45, ph = r() * 6;
      const a = Math.max(0, Math.sin(t * 3.3 + ph)); if (a < 0.2) continue;
      g.fillStyle = `rgba(255,255,255,${a * 0.9})`; ell(g, x, yy, 6 + 8 * a, 1.6 + a); g.fill();
    }
  }
  // a wavy waterline from x0 to x1 at y (amplitude amp), as a path along the top of a fill down to yb
  function wavePath(g, x0, x1, y, yb, t, amp = 6, k = 0.02, spd = 1.6) {
    g.beginPath(); g.moveTo(x0, yb);
    for (let x = x0; x <= x1; x += 12) g.lineTo(x, y + Math.sin(x * k + t * spd) * amp + Math.sin(x * k * 2.3 - t * spd * 1.3) * amp * 0.4);
    g.lineTo(x1, yb); g.closePath();
  }
  // water seen from below the surface: a gradient into the deep, soft light shafts, drifting specks
  function underwater(g, y0, y1, t, o = {}) {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, o.top || '#2fa9c8'); gr.addColorStop(0.35, PAL.water3); gr.addColorStop(1, o.bottom || PAL.deeper);
    g.fillStyle = gr; g.fillRect(-400, y0, 1880, y1 - y0);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const x = 80 + i * 190 + N1(t * 0.3 + i * 3) * 40;
      const lg = g.createLinearGradient(0, y0, 0, y0 + (y1 - y0) * 0.7);
      lg.addColorStop(0, 'rgba(160,230,255,0.16)'); lg.addColorStop(1, 'rgba(160,230,255,0)');
      g.fillStyle = lg; poly(g, [[x - 30, y0], [x + 40, y0], [x + 140, y0 + (y1 - y0) * 0.7], [x + 20, y0 + (y1 - y0) * 0.7]]); g.fill();
    }
    g.restore();
    const r = C.mulberry32(55);
    g.fillStyle = 'rgba(210,240,255,0.35)';
    for (let i = 0; i < 40; i++) { const x = r() * 1080, yy = y0 + ((r() * (y1 - y0) - t * 12 * (0.5 + r())) % (y1 - y0) + (y1 - y0)) % (y1 - y0); ell(g, x, yy, 2, 2); g.fill(); }
  }
  // rising bubbles from (x, y): n of them, seeded, rising at speed v px/s over a column of height h
  function bubbles(g, x, y, t, n = 8, h = 300, v = 120, seed = 1, sz = 1) {
    const r = C.mulberry32(seed);
    for (let i = 0; i < n; i++) {
      const ph = r(), rad = (3 + r() * 7) * sz, wob = r() * 6;
      const u = ((t * v / h + ph) % 1 + 1) % 1, yy = y - u * h, xx = x + Math.sin(t * 4 + wob) * 6 + (r() - 0.5) * 40;
      g.strokeStyle = `rgba(235,250,255,${0.75 * (1 - u)})`; g.lineWidth = 2;
      ell(g, xx, yy, rad, rad); g.stroke();
      g.fillStyle = `rgba(255,255,255,${0.5 * (1 - u)})`; ell(g, xx - rad * 0.35, yy - rad * 0.35, rad * 0.28, rad * 0.28); g.fill();
    }
  }
  // a splash: a crown of droplets that rises and falls over 0.6 s from t0
  function splash(g, x, y, t, t0, s = 1, seed = 3) {
    const u = (t - t0) / 0.6; if (u < 0 || u > 1) return;
    const r = C.mulberry32(seed);
    g.fillStyle = `rgba(240,252,255,${0.95 * (1 - u)})`;
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI * (0.12 + 0.76 * r()), v = (180 + r() * 260) * s;
      const xx = x + Math.cos(a) * v * u * 0.9, yy = y + Math.sin(a) * v * u + 520 * s * u * u;
      ell(g, xx, yy, (5 + r() * 6) * s * (1 - u * 0.5), (7 + r() * 8) * s * (1 - u * 0.5)); g.fill();
    }
    g.strokeStyle = `rgba(240,252,255,${0.8 * (1 - u)})`; g.lineWidth = 5 * s;
    ell(g, x, y, (40 + 120 * u) * s, (8 + 18 * u) * s); g.stroke();
  }

  // ---------------------------------------------------------------- the car, side-on (its left side: the driver's)
  // Local units: px at s = 1, the car 900 long (4 m: 225 px a metre), nose to the LEFT, y up is negative, origin at the
  // middle of the sills. o: { pitch (deg, + = nose down), win (front window open 0..1), winR (rear), people: fn(g) drawn
  // inside the cabin, door (front door open angle 0..1), lights (0..1 headlight glow), under: water level y (local) for
  // shading what's under the surface }.
  const BELT = -185, ROOF = -322;
  const CAR = {
    body: [[-450, -66], [-452, -128], [-438, -152], [-262, -186], [-112, -318], [236, -326], [420, -206], [452, -150], [452, -66]],
    frontWin: [[-226, BELT - 6], [-106, -300], [20, -306], [20, BELT - 6]],
    rearWin: [[40, BELT - 6], [40, -306], [220, -308], [372, BELT - 6]],
    frontDoor: [[-262, BELT + 2], [24, BELT + 2], [24, -72], [-250, -72]],
    wheels: [[-292, -64], [282, -64]],
  };
  function carSide(g, x, y, s, t, o = {}) {
    g.save(); g.translate(x, y); g.rotate(-(o.pitch || 0) * Math.PI / 180); g.scale(s, s);
    const tint = o.tint || 0;
    const col = (c) => (tint ? mixc(c, '#7f97a6', tint * 0.55) : c);
    // wheels and arches
    for (const [wx, wy] of CAR.wheels) { g.fillStyle = '#141519'; ell(g, wx, wy - 6, 86, 80); g.fill(); g.fillStyle = col(PAL.tyre); ell(g, wx, wy, 70, 70); g.fill(); g.fillStyle = col(PAL.rim); ell(g, wx, wy, 36, 36); g.fill(); }
    // body
    poly(g, CAR.body); g.fillStyle = col(PAL.car); g.fill();
    g.save(); poly(g, CAR.body); g.clip();
    g.fillStyle = col(PAL.carD); g.fillRect(-470, -110, 940, 60);                         // the lower body in shade
    g.fillStyle = col(PAL.carL); poly(g, [[-262, -186], [-112, -318], [-100, -318], [-250, -186]]); g.fill();
    g.restore();
    // windows: the cabin behind them, then the glass
    const cab = (pts, open) => {
      g.save(); poly(g, pts); g.clip();
      g.fillStyle = col('#3a3d47'); g.fillRect(-470, -340, 940, 200);                      // the cabin's shadow
      if (o.people) o.people(g, s);
      // the glass, lowered by `open` (it slides down into the door: its top edge drops)
      const top = Math.min(...pts.map((p) => p[1])), bot = BELT - 6, drop = (bot - top) * (open || 0);
      g.globalAlpha = 0.62; g.fillStyle = col(PAL.glass); g.fillRect(-470, top + drop, 940, bot - top);
      g.globalAlpha = 0.5; g.fillStyle = '#ffffff';
      poly(g, [[-150, top + drop], [-90, top + drop], [-170, bot], [-230, bot]]); g.fill();
      g.restore();
    };
    cab(CAR.frontWin, o.win); cab(CAR.rearWin, o.winR);
    // pillars and the window frames
    g.strokeStyle = col(PAL.trim); g.lineWidth = 10; g.lineJoin = 'round';
    poly(g, CAR.frontWin); g.stroke(); poly(g, CAR.rearWin); g.stroke();
    g.fillStyle = col(PAL.trim); g.fillRect(20, -306, 20, 120);
    // door seams, handle, mirror
    g.strokeStyle = col('#9e2618'); g.lineWidth = 4;
    g.beginPath(); g.moveTo(-262, -186); g.lineTo(-250, -72); g.moveTo(24, -186); g.lineTo(24, -72); g.moveTo(372, -190); g.lineTo(372, -74); g.stroke();
    g.fillStyle = col('#c9ced6'); rr(g, -46, -166, 48, 12, 6); g.fill(); rr(g, 290, -166, 48, 12, 6); g.fill();
    g.fillStyle = col(PAL.car); poly(g, [[-232, -196], [-286, -214], [-292, -178], [-236, -184]]); g.fill();
    // lights: the headlight at the nose, the taillight at the back
    g.fillStyle = col('#f7f2d2'); poly(g, [[-450, -136], [-418, -150], [-404, -128], [-446, -118]]); g.fill();
    g.fillStyle = col('#c41d1d'); poly(g, [[452, -150], [430, -190], [420, -150], [440, -124]]); g.fill();
    g.restore();
  }
  // the lake's push on the door: arrows pointing in, longer the deeper (pressure = ρgh), from the waterline wy (local)
  // down to the door's bottom; drawn in the car's frame so they ride with it. u: 0..1 grows them in.
  function pushArrows(g, x, y, s, pitch, wy, u, col = '#ffd23f') {
    g.save(); g.translate(x, y); g.rotate(-pitch * Math.PI / 180); g.scale(s, s);
    const x0 = -250, x1 = 16, bot = -78;
    for (let yy = Math.max(wy + 14, -180); yy <= bot; yy += 26) {
      const depth = yy - wy, len = (16 + depth * 0.85) * u;
      if (len < 4) continue;
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 7; g.lineCap = 'round';
      for (const ax of [x0 + 40, (x0 + x1) / 2, x1 - 40]) {
        g.beginPath(); g.moveTo(ax - 0, yy); g.lineTo(ax, yy); g.stroke();
        // arrows come from outside (the viewer's side) towards the door: drawn as chevrons pressing into it
        const L = len * 0.5;
        g.beginPath(); g.moveTo(ax - L, yy - L * 0.5); g.lineTo(ax, yy); g.lineTo(ax - L, yy + L * 0.5); g.stroke();
      }
    }
    g.restore();
  }

  window.W82 = { PAL, sky, farBank, thiefTiny, lake, wavePath, underwater, bubbles, splash, carSide, pushArrows, CAR, BELT, ROOF, N1, N2, N3 };
})();
