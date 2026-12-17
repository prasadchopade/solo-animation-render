// cars.js — the two cars, side-on, both facing left (a left-hand-drive driver sits on the near side). Each car is drawn in
// layers so a person can sit inside: back(g) → the people → front(g, o). Local coordinates: x from the nose (−) to the tail
// (+), y up from the ground (negative). Pure functions; o carries every animated value.
(() => {
  const { TAU, clamp, lerp, rr, ell, poly, rng } = window.WD;

  // ---------------------------------------------------------------- shapes
  const HB = {                                       // the red hatchback (number 4)
    L: 410, wf: [-130, -46], wr: [124, -46], wR: 46,
    body: [[-205, -28], [-204, -70], [-196, -92], [-112, -106], [-50, -178], [118, -182], [150, -170], [196, -118], [205, -70], [205, -30]],
    glass1: [[-94, -112], [-50, -168], [12, -170], [12, -112]],                // the front door's window
    glass2: [[26, -112], [26, -171], [106, -173], [106, -112]],                // the back door's window
    glass3: [[120, -114], [120, -164], [138, -162], [176, -118]],              // the rear quarter
    screen: [[-110, -110], [-56, -172], [-50, -168], [-96, -110]],             // the windscreen's edge, seen side-on
    belt: -110, doorF: [-98, 20], doorR: [20, 118],
    shell: [[-200, -74], [-112, -106], [-50, -178], [118, -182], [196, -118], [205, -70]],   // the metal round the cabin
  };
  const CV = {                                       // the sky-blue convertible (number 5)
    L: 400, wf: [-124, -42], wr: [120, -42], wR: 42,
    body: [[-200, -24], [-198, -62], [-188, -80], [-44, -94], [-8, -98], [126, -98], [194, -86], [200, -60], [200, -26]],
    glass1: [[-2, -100], [-2, -138], [56, -142], [60, -100]],
    screen: [[-46, -96], [-10, -146], [-4, -146], [-38, -96]],
    belt: -100, door: [-40, 66],
  };
  // the soft top's outline (the fabric), with the wind's flutter on its crown: fl = 0..1
  function topPts(fl, t) {
    const P = [];
    const A = [-8, -144], B = [130, -100];
    for (let i = 0; i <= 16; i++) {
      const k = i / 16, x = lerp(-8, 108, k);
      const crown = -150 - 10 * Math.sin(Math.PI * k);
      const sag = (i % 5 === 0 ? 0 : 1.8 * Math.sin(Math.PI * ((i % 5) / 5)));      // sags between the bows
      const wob = fl * 2.6 * Math.sin(t * 13 + i * 1.3) * Math.sin(Math.PI * k);
      P.push([x, crown + sag + wob]);
    }
    P.push([124, -118], B, [60, -100], [56, -142], [-2, -138], A);           // the side window stays open below the cloth
    return P;
  }

  function wheel(g, x, y, R, o = {}) {
    const flat = o.flat || 0;                         // 0..1 burst: the tyre slumps and tears, the rim drops
    g.save(); g.translate(x, y);
    const drop = flat * R * 0.34;
    g.fillStyle = '#1f1f23';
    g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * TAU, c = Math.cos(a), sn = Math.sin(a);
      let r = R, px = c * r, py = sn * r;
      if (sn > 0) { py = sn * r * (1 - flat * 0.55) + drop * 0.25; px = c * r * (1 + flat * 0.32 * sn); }   // the bottom squashed flat and bulging
      else py = sn * r * (1 - flat * 0.1) + drop;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath(); g.fill();
    if (flat > 0.4) {                                  // tears in the sidewall, a shred of tread hanging
      g.strokeStyle = 'rgba(160,160,170,0.8)'; g.lineWidth = 2.2;
      [[-0.6, 0.55], [0.2, 0.72], [0.7, 0.4]].forEach(([a0, rr0]) => { const a = a0 * Math.PI + 0.2; g.beginPath(); g.moveTo(Math.cos(a) * R * rr0, Math.sin(a) * R * rr0 + drop * 0.5);
        g.lineTo(Math.cos(a + 0.25) * R * (rr0 + 0.2), Math.sin(a + 0.25) * R * (rr0 + 0.2) + drop * 0.5); g.lineTo(Math.cos(a + 0.1) * R * (rr0 + 0.32), Math.sin(a + 0.1) * R * (rr0 + 0.32) + drop * 0.5); g.stroke(); });
      g.fillStyle = '#1f1f23'; poly(g, [[R * 0.5, R * 0.36], [R * 1.5, R * 0.52], [R * 1.42, R * 0.66], [R * 0.6, R * 0.56]]); g.fill();
      poly(g, [[-R * 0.4, R * 0.42], [-R * 1.3, R * 0.6], [-R * 1.22, R * 0.68], [-R * 0.36, R * 0.56]]); g.fill();
    }
    g.fillStyle = '#3a3a40'; ell(g, 0, drop, R * 0.62, R * 0.62); g.fill();
    g.fillStyle = '#c7ccd4'; ell(g, 0, drop, R * 0.44, R * 0.44); g.fill();
    g.fillStyle = '#9aa0a9'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3; ell(g, Math.cos(a) * R * 0.25, drop + Math.sin(a) * R * 0.25, R * 0.07, R * 0.07); g.fill(); }
    g.restore();
  }

  // ---------------------------------------------------------------- the hatchback
  function hbBack(g, o = {}) {
    g.save(); place(g, o);
    // the cabin's inside: dark seat backs and the far side
    g.fillStyle = '#3c3236'; poly(g, HB.glass1); g.fill(); poly(g, HB.glass2); g.fill(); poly(g, HB.glass3); g.fill();
    if (o.doorOpen > 0) {                              // the open doorway: the cabin's dark inside and the back seat
      g.fillStyle = '#2b2226'; poly(g, [[HB.doorR[0], -171], [HB.doorR[1], -173], [HB.doorR[1], -40], [HB.doorR[0], -40]]); g.fill();
      g.fillStyle = '#5b4a4e'; rr(g, 64, -150, 46, 74, 10); g.fill(); rr(g, 30, -80, 86, 26, 8); g.fill();
    }
    g.fillStyle = '#5b4a4e';
    rr(g, -10, -164, 30, 60, 10); g.fill();                                     // the driver's seat back
    rr(g, 86, -160, 26, 52, 10); g.fill();                                      // the back seat
    g.restore();
  }
  function hbFront(g, o = {}) {
    const fl = o.flat || 0, sag = fl * 7;                                       // the rear sits down on a burst tyre
    const xr = o.xray || 0, base = g.globalAlpha;
    g.save(); place(g, o);
    // shadow
    g.fillStyle = 'rgba(20,24,30,0.28)'; ell(g, 0, 2, 222, 16); g.fill();
    g.save();
    g.translate(0, sag * 0.5); g.rotate(sag * 0.0006);
    // glass over whoever sits inside: a pale tint and a sky streak (the x-ray fades it)
    g.globalAlpha = base * (1 - xr * 0.85);
    g.fillStyle = 'rgba(190,232,250,0.28)'; poly(g, HB.glass1); g.fill(); poly(g, HB.glass2); g.fill(); poly(g, HB.glass3); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)';
    poly(g, [[-70, -112], [-34, -166], [-16, -166], [-52, -112]]); g.fill();
    poly(g, [[44, -112], [62, -170], [74, -170], [56, -112]]); g.fill();
    if (o.steam) { g.fillStyle = `rgba(236,242,246,${0.55 * o.steam})`; poly(g, HB.glass1); g.fill(); poly(g, HB.glass2); g.fill(); poly(g, HB.glass3); g.fill(); }
    // the body, painted as panels round the glass
    paintHBBody(g, o);
    g.restore();
    // wheels (the rear one bursts)
    g.globalAlpha = base * (1 - xr * 0.6);
    wheel(g, HB.wf[0], HB.wf[1], HB.wR);
    wheel(g, HB.wr[0], HB.wr[1] + sag * 0.3, HB.wR, { flat: fl });
    g.restore();
  }
  // the painted body as separate panels around the glass, so the windows stay clear
  function paintHBBody(g, o) {
    const red = '#e43d34', dark = '#b52a24', hi = '#ff6a5e';
    const door = o.doorOpen || 0;                     // the back door swung open (0..1): its panel narrows toward the hinge
    g.save();
    if (door > 0) {                                   // leave the doorway clear (whoever is climbing in shows through it)
      g.beginPath(); g.rect(-400, -400, 800, 600); g.rect(HB.doorR[0], -173, HB.doorR[1] - HB.doorR[0], 133); g.clip('evenodd');
    }
    g.fillStyle = red;
    // lower body below the belt line
    poly(g, [[-205, -30], [-204, -70], [-196, -92], [-112, -106], [-96, -112], [196, -118], [205, -70], [205, -30]]); g.fill();
    // the roof and pillars, in body colour (the metal over her head)
    poly(g, [[-112, -106], [-50, -178], [118, -182], [150, -170], [196, -118], [176, -118], [138, -162], [120, -164], [120, -114], [106, -112], [106, -173],
      [26, -171], [26, -112], [12, -112], [12, -170], [-50, -168], [-94, -112]]); g.fill();
    // a highlight along the roof and the shoulder, a darker sill
    g.fillStyle = hi; poly(g, [[-50, -178], [118, -182], [116, -176], [-46, -173]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.22)'; poly(g, [[-196, -92], [-112, -106], [196, -118], [196, -110], [-196, -84]]); g.fill();
    g.fillStyle = dark; poly(g, [[-205, -44], [205, -44], [205, -30], [-205, -30]]); g.fill();
    // wheel arches
    g.fillStyle = '#2a1a1c'; ell(g, HB.wf[0], HB.wf[1], HB.wR + 8, HB.wR + 8); g.fill(); ell(g, HB.wr[0], HB.wr[1], HB.wR + 8, HB.wR + 8); g.fill();
    // door lines, handles, mirror, lights
    g.strokeStyle = dark; g.lineWidth = 2.5;
    [HB.doorF[0], HB.doorF[1], HB.doorR[1]].forEach((x) => { g.beginPath(); g.moveTo(x, -112); g.lineTo(x, -40); g.stroke(); });
    g.fillStyle = dark; rr(g, -14, -100, 22, 6, 3); g.fill(); rr(g, 86, -100, 22, 6, 3); g.fill();
    g.fillStyle = red; poly(g, [[-98, -120], [-118, -126], [-120, -112], [-100, -108]]); g.fill();
    g.fillStyle = '#fff3c4'; rr(g, -206, -84, 20, 16, 5); g.fill();
    g.fillStyle = '#ff9d2e'; rr(g, 196, -110, 10, 22, 4); g.fill();
    g.restore();
    // the back door swung open toward us: a panel hinged at its front edge
    if (door > 0) {
      const x0 = HB.doorR[0], x1 = HB.doorR[1], k = 1 - door * 0.7;
      const xe = x0 + (x1 - x0) * k, bulge = door * 26;
      g.fillStyle = dark; poly(g, [[x0, -171], [xe, -175 - bulge * 0.4], [xe, -38 + bulge * 0.3], [x0, -40]]); g.fill();
      g.fillStyle = 'rgba(190,232,250,0.5)'; poly(g, [[x0 + 4, -168], [xe - 4, -170 - bulge * 0.4], [xe - 4, -114], [x0 + 4, -112]]); g.fill();
    }
  }
  // the current over the shell: k = 0..1 grows from the roof outward, then down to the rear tyre and into the ground
  function hbCurrent(g, o) {
    const k = o.k || 0, a = o.a ?? 1;
    if (k <= 0 || a <= 0) return;
    const base0 = g.globalAlpha;
    g.save(); place(g, o); g.lineCap = 'round'; g.lineJoin = 'round';
    const hit = [36, -182];
    const runs = [
      [hit, [118, -182], [150, -170], [196, -118], [205, -70], [190, -44], [HB.wr[0] + 30, -40], [HB.wr[0] + 4, -4], [HB.wr[0], 6]],
      [hit, [-50, -178], [-112, -106], [-196, -92], [-204, -60], [HB.wf[0] - 20, -42]],
      [hit, [26, -171], [20, -112], [20, -40]],
    ];
    const W0 = o.w || 6;
    runs.forEach((pts, j) => {
      const kk = clamp(k * (j === 0 ? 1 : 1.25) - j * 0.05);
      if (kk <= 0) return;
      const seg = [], n = pts.length - 1, m = kk * n, f = Math.floor(m);
      for (let i = 0; i <= Math.min(f, n); i++) seg.push(pts[i]);
      if (f < n) { const A = pts[f], B = pts[f + 1], u = m - f; seg.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u)]); }
      const path = () => { g.beginPath(); seg.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
      g.globalAlpha = base0 * a * (j === 0 ? 1 : 0.8);
      path(); g.strokeStyle = 'rgba(140,200,255,0.4)'; g.lineWidth = W0 * 4; g.stroke();
      path(); g.strokeStyle = 'rgba(255,240,150,0.9)'; g.lineWidth = W0 * 1.8; g.stroke();
      path(); g.strokeStyle = '#ffffff'; g.lineWidth = W0 * 0.8; g.stroke();
    });
    g.restore();
  }
  // the see-through diagram: the metal shell glowing as a cage, the body faint (her car), or open on top (his)
  function hbCage(g, o) {
    const a = o.a || 0; if (a <= 0) return;
    g.save(); place(g, o); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha *= a;
    const cage = [[-204, -40], [-200, -74], [-112, -106], [-50, -178], [118, -182], [196, -118], [205, -70], [205, -40], [-204, -40]];
    const path = () => { g.beginPath(); cage.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    path(); g.strokeStyle = 'rgba(120,200,255,0.45)'; g.lineWidth = 26; g.stroke();
    path(); g.strokeStyle = '#ffe45c'; g.lineWidth = 9; g.stroke();
    [[20, -171, 20, -40], [-112, -106, -96, -40], [118, -182, 120, -40]].forEach(([x0, y0, x1, y1]) => {
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = '#ffe45c'; g.lineWidth = 6; g.stroke();
    });
    g.restore();
  }

  // ---------------------------------------------------------------- the convertible
  function cvBack(g, o = {}) {
    g.save(); place(g, o);
    g.fillStyle = '#2f2a30'; poly(g, CV.glass1); g.fill();
    g.fillStyle = '#4a3f45'; rr(g, 44, -140, 24, 46, 9); g.fill();             // his seat back
    g.restore();
  }
  function cvFront(g, o = {}, t = 0) {
    const xr = o.xray || 0, fl = o.flutter ?? 0.6, base = g.globalAlpha;
    g.save(); place(g, o);
    g.fillStyle = 'rgba(20,24,30,0.28)'; ell(g, 0, 2, 214, 15); g.fill();
    g.globalAlpha = base * (1 - xr * 0.85);
    // glass
    g.fillStyle = 'rgba(190,232,250,0.28)'; poly(g, CV.glass1); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; poly(g, [[14, -100], [26, -140], [36, -140], [24, -100]]); g.fill();
    // the body
    const blue = '#4fb0e6', dark = '#2f86bb', hi = '#8fd2f5';
    g.fillStyle = blue;
    poly(g, [[-200, -24], [-198, -62], [-188, -80], [-44, -94], [-8, -98], [-2, -100], [60, -100], [126, -98], [194, -86], [200, -60], [200, -26]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.25)'; poly(g, [[-188, -80], [-44, -94], [126, -98], [194, -86], [194, -80], [-188, -72]]); g.fill();
    g.fillStyle = dark; poly(g, [[-200, -40], [200, -40], [200, -26], [-200, -26]]); g.fill();
    g.fillStyle = '#1e2a33'; ell(g, CV.wf[0], CV.wf[1], CV.wR + 8, CV.wR + 8); g.fill(); ell(g, CV.wr[0], CV.wr[1], CV.wR + 8, CV.wR + 8); g.fill();
    g.strokeStyle = dark; g.lineWidth = 2.5; [CV.door[0], CV.door[1]].forEach((x) => { g.beginPath(); g.moveTo(x, -98); g.lineTo(x, -38); g.stroke(); });
    g.fillStyle = dark; rr(g, 30, -88, 22, 6, 3); g.fill();
    g.fillStyle = '#d5dbe2'; poly(g, [[-46, -96], [-10, -148], [-4, -148], [-36, -96]]); g.fill();          // the windscreen frame (chrome)
    g.fillStyle = '#fff3c4'; rr(g, -201, -74, 18, 14, 5); g.fill();
    g.fillStyle = '#ff9d2e'; rr(g, 192, -82, 9, 18, 4); g.fill();
    g.fillStyle = '#d5dbe2'; g.fillRect(-200, -46, 400, 4);                      // a chrome strip
    const door = o.doorOpen || 0;                     // his door swung open toward us
    if (door > 0) {
      const x0 = CV.door[0], x1 = CV.door[1], k = 1 - door * 0.7;
      g.fillStyle = '#2b2a2e'; poly(g, [[x0, -98], [x1, -100], [x1, -38], [x0, -38]]); g.fill();
      g.fillStyle = '#4a3f45'; rr(g, 30, -96, 34, 50, 8); g.fill();
      const xe = x0 + (x1 - x0) * k, bulge = door * 22;
      g.fillStyle = dark; poly(g, [[x0, -98], [xe, -100 - bulge * 0.4], [xe, -36 + bulge * 0.3], [x0, -38]]); g.fill();
    }
    // the soft top: black cloth, bows, sag, stitching, a plastic back window
    const TP = topPts(fl, t);
    g.fillStyle = '#26262c'; poly(g, TP); g.fill();
    // the bows under the cloth, raised ridges catching the light, and the sag between them
    [[14, -152], [44, -159], [74, -158], [102, -150]].forEach(([x, y]) => {
      g.fillStyle = '#4b4b56'; rr(g, x - 4, y + 1, 8, -y - 143, 3); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.28)'; rr(g, x - 3, y + 2, 2.5, -y - 146, 1.2); g.fill();
    });
    g.fillStyle = 'rgba(0,0,0,0.25)';
    [[29, -156], [59, -159], [88, -155]].forEach(([x, y]) => { ell(g, x, y + 3, 10, 2.2); g.fill(); });
    g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 1.8; g.setLineDash([5, 5]);
    g.beginPath(); TP.slice(0, 17).forEach(([x, y], i) => (i ? g.lineTo(x, y + 4) : g.moveTo(x, y + 4))); g.stroke();
    g.beginPath(); g.moveTo(-2, -134); g.lineTo(56, -138); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#b9d0da'; poly(g, [[90, -136], [112, -122], [118, -108], [92, -112]]); g.fill();             // the plastic back window
    g.fillStyle = 'rgba(255,255,255,0.45)'; poly(g, [[94, -132], [102, -126], [96, -114], [92, -116]]); g.fill();
    g.globalAlpha = base * (1 - xr * 0.6);
    wheel(g, CV.wf[0], CV.wf[1], CV.wR); wheel(g, CV.wr[0], CV.wr[1], CV.wR);
    g.restore();
  }
  // his car's diagram: the metal glows round the lower body only; over his head the cage is open, the cloth dashed
  function cvCage(g, o, t = 0) {
    const a = o.a || 0; if (a <= 0) return;
    g.save(); place(g, o); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha *= a;
    const low = [[-6, -146], [-44, -94], [-188, -80], [-198, -62], [-200, -40], [200, -40], [200, -60], [194, -86], [126, -98]];
    const path = () => { g.beginPath(); low.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
    path(); g.strokeStyle = 'rgba(120,200,255,0.45)'; g.lineWidth = 26; g.stroke();
    path(); g.strokeStyle = '#ffe45c'; g.lineWidth = 9; g.stroke();
    // the cloth over his head: no metal, so no glow; tinted red with a heavy dashed red edge
    const TPall = topPts(0.6, t), TP = TPall.slice(0, 17);
    g.fillStyle = 'rgba(255,80,60,0.38)'; poly(g, TPall); g.fill();
    g.beginPath(); TP.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.strokeStyle = '#ff4a3a'; g.lineWidth = 8; g.setLineDash([14, 10]); g.stroke(); g.setLineDash([]);
    [[-6, -146], [126, -98]].forEach(([x, y]) => { g.fillStyle = '#ffe45c'; ell(g, x, y, 8, 8); g.fill(); });   // where the metal stops
    g.restore();
  }

  // a car's local frame in the world: o.x, o.y the ground point under its middle, o.s its scale (1 at the wide)
  function place(g, o) { g.translate(o.x || 0, o.y || 0); const s = o.s || 1; g.scale(s, s); }
  // a local point to world
  const toWorld = (o, x, y) => [(o.x || 0) + x * (o.s || 1), (o.y || 0) + y * (o.s || 1)];

  // smoke from the burst tyre: wisps rising and spreading, born over [t0, t0 + 3]
  function smoke(g, x, y, t, t0, s = 1) {
    const age = t - t0; if (age < 0 || age > 12) return;
    g.save();
    for (let i = 0; i < 40; i++) {
      const b = i * 0.24, a = age - b; if (a < 0 || a > 2.6) continue;
      const r = rng(900 + i), k = a / 2.6;
      const px = x + (r() - 0.5) * 30 * s + 40 * s * k * (r() - 0.2), py = y - (20 + 150 * k) * s, rad = (10 + 34 * k) * s;
      g.fillStyle = `rgba(90,94,104,${(i < 14 ? 0.42 : 0.22) * (1 - k)})`; ell(g, px, py, rad, rad * 0.85); g.fill();
    }
    g.restore();
  }

  window.CARS = { HB, CV, hbBack, hbFront, hbCurrent, hbCage, cvBack, cvFront, cvCage, wheel, smoke, toWorld, place };
})();
