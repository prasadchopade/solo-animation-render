// Reel 71, The Pillar. One canvas; every shot is a pure function of t (seek(t) contract). The clock comes from the placed
// narration (window.WORDS), so the picture follows the voice. Right-hand drive, traffic on the left (docs/research.md).
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, E = C.ease;
  const { W3, IN, PEOPLE } = window;
  const D2R = Math.PI / 180;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn'];

  // ---------------------------------------------------------------- the clock (from the narration)
  const PH = {};
  for (const w of window.WORDS || []) { const p = (PH[w.p] = PH[w.p] || { s: w.t0, e: w.t1, w: [] }); p.e = Math.max(p.e, w.t1); p.w.push(w); }
  const ps = (id) => PH[id].s, pe = (id) => PH[id].e;
  const wt = (id, i) => PH[id].w[Math.max(0, Math.min(PH[id].w.length - 1, i))].t0;
  const END = C.bt('end');
  const T = {
    pick: pe('n04'), n05: ps('n05'),
    rw0: ps('n06b') - 0.58, go: ps('n06b'),
    fr0: ps('n07') - 0.25, fr1: ps('n07') + 1.55,                  // the rewind to the first frame, under "But he was there the whole time."
    push0: ps('n07b'), lean0: wt('n07b', 9) - 0.3, lean1: wt('n07b', 9) + 0.5,
    x0: ps('n08') - 0.3, x1: ps('n09') - 0.3,
    rp0: ps('n09') - 0.3, lurch: pe('n09') + 0.15, rp1: pe('n09') + 0.42,
    visor: wt('n10', 3) - 0.2, knock1: pe('n10') + 0.35, knock2: pe('n10') + 0.62,
  };
  // the bike keeps its own clock so he reaches the bend on "rides" (it changes his speed by a few per cent, unseen)
  const KB = W3.BIKE_T_BEND / (wt('n06', 3) + 0.05);
  const bikeLane = (tw) => { const q = W3.SB.at(W3.bikeS(tw * KB)); return { x: q.x, y: q.y, hd: q.hd }; };
  const TW_RW = 18.9 / KB;                                        // world time the quick rewind starts from (he's gone past)
  const TW_GO = (W3.BIKE_T_BEND - 0.06) / KB;                     // and goes back to: he's 11 m out, behind your pillar
  const TW_FIRST = 1.05;                                          // "the very first second": the crossing car has just gone
  const bikeDist = (tw) => 12 + W3.BIKE_V * (W3.BIKE_T_BEND - tw * KB);   // how far he is from your eyes along his lane
  const bikeOnScreen = (tw, z = 0.92) => W3.cam({ x: 0, y: 0, z: 1.2, yaw: 6 }).P(bikeLane(tw).x, bikeLane(tw).y, z) || [800, 718];

  // ---------------------------------------------------------------- your mum, over time
  const mumBlink = (t) => [2.3, 6.9, 10.2, 13.0, 16.4].reduce((m, b) => Math.max(m, Math.exp(-(((t - b) / 0.05) ** 2))), 0);
  function mumAt(t) {
    // turn: 90 ahead, 150 out of her window (left), 25 to you
    const keys = [[0, 92], [3.4, 92], [3.9, 150], [5.5, 140], [5.9, 28], [7.6, 30], [8.4, 92], [11.4, 92], [12.0, 35], [12.95, 40], [13.45, 90]];
    let turn = keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [a, va] = keys[i], [b, vb] = keys[i + 1];
      if (t >= a && t <= b) turn = lerp(va, vb, E.inOut(clamp((t - a) / (b - a))));
      if (t > b) turn = vb;
    }
    const m = PH.m01; let talk = 0;
    if (m && t >= m.s && t <= m.e) talk = 0.5 + 0.5 * Math.sin((t - m.s) * 26);
    const lean = 18 * E.inOut(clamp((t - 3.6) / 0.5)) * (1 - E.inOut(clamp((t - 5.6) / 0.4)));
    return { turn, talk, lean, blink: mumBlink(t) };
  }

  // ---------------------------------------------------------------- the waiting view, and everything that shares it
  // o: {tw (world), car {x, y, yaw}, head {yaw, lean}, bike (state) | null, xray 0..1, mum {...}, upset 0..1, blink, shake {x, y}, zoom {s, x, y}}
  const HEAD0 = 6;                                                // you look a little to the right, where the traffic comes from
  function pov(g, o) {
    const car = o.car || { x: 0, y: 0, yaw: 0 }, head = o.head || {};
    const yaw = car.yaw + (head.yaw || 0) + HEAD0;
    const lean = head.lean || 1, fwd = (lean - 1) * 0.7;                    // a lean of 1.14 moves your eyes about 10 cm forward
    const ex = car.x + Math.sin(yaw * D2R) * fwd, ey = car.y + Math.cos(yaw * D2R) * fwd;
    const Kc = W3.cam({ x: ex, y: ey, z: 1.2, yaw });
    const M = IN.mapper({ yaw: (head.yaw || 0) + HEAD0, lean, dx: o.shake ? o.shake.x : 0, dy: o.shake ? o.shake.y : 0 });
    g.save();
    if (o.zoom) { g.translate(o.zoom.ax ?? o.zoom.x, o.zoom.ay ?? o.zoom.y); g.scale(o.zoom.s, o.zoom.s); g.translate(-o.zoom.x, -o.zoom.y); }
    if (o.shake) g.translate(o.shake.x, o.shake.y);
    // the world, through the glass
    g.save(); IN.glassPath(g, M, { withPillar: (o.xray || 0) > 0 }); g.clip();
    const wo = { tw: o.tw, hero: o.bike || null, glow: o.glow, noBoost: o.noBoost, boostMix: o.boostMix, thief: o.noThief ? null : (gg, KK, at) => PEOPLE.thief(gg, KK, at, o.tw) };
    W3.paint(g, Kc, wo);
    g.restore();
    if (o.shake) g.translate(-o.shake.x, -o.shake.y);
    // the car around you
    IN.roof(g, M);
    IN.pillar(g, M, { xray: o.xray || 0 });
    IN.body(g, M, { blink: o.blink });
    IN.mirror(g, M, { upset: o.upset || 0 });
    // your mum, anchored by her direction from your eye (she leaves the frame when you turn your head away); your
    // wheel and hands are nearer than her lap and her hand on the dashboard, so they're drawn over both
    const ma = M(-18.6, -3.2), mp = { x: ma[0], y: ma[1] + Math.sin((o.t ?? 0) * 1.7) * 1.0, s: lean, t: o.t ?? 0, ...(o.mum || {}) };
    const hands = o.hands || {};
    if (ma[0] > -400) { PEOPLE.mum(g, mp); PEOPLE.mumGrip(g, mp); }
    IN.wheel(g, M, { lean, turn: o.steer || 0, L: hands.L, R: hands.R });
    g.restore();
    const z = o.zoom, Z = (x, y) => (z ? [(z.ax ?? z.x) + (x - z.x) * z.s, (z.ay ?? z.y) + (y - z.y) * z.s] : [x, y]);
    if (wo.heroOut && wo.heroOut.lamp) {
      const L = wo.heroOut.lamp, P0 = wo.heroOut.P0, k = wo.heroOut.k;
      const a = Z(P0[0] - 0.55 * k, P0[1] - 1.8 * k), c = Z(P0[0] + 0.55 * k, P0[1]);
      if (c[0] - a[0] > 6) box('the bike', a[0], a[1], c[0], c[1]);
      const l = Z(L[0], L[1]); box('his light', l[0] - 3, l[1] - 3, l[0] + 3, l[1] + 3);
    }
    if (ma[0] > -400) { const sc = lean, a = Z(ma[0] - 110 * sc, ma[1] - 130 * sc), c = Z(ma[0] + 125 * sc, ma[1] + 120 * sc); if (c[0] > 0) box("your mum's face", a[0], a[1], c[0], c[1]); }
    return { Kc, M, lamp: wo.heroOut ? wo.heroOut.lamp : null };
  }

  // ---------------------------------------------------------------- text (key words only)
  function words(g, t) {
    const items = [];
    const n1 = PH.n01;
    if (t < n1.e + 0.45) items.push({ lines: [['SAY GO', 150], ["WHEN IT'S SAFE", 82]], a: 1 - clamp((t - (n1.e + 0.15)) / 0.3), y: 470, x: 545 });
    if (t >= wt('n04', 1) - 0.08 && t < T.n05 + 0.05) {
      const out = 1 - clamp((t - (T.n05 - 0.2)) / 0.25);
      items.push({ pair: true, a: out, tgo: wt('n04', 1) - 0.08, twait: wt('n04', 3) - 0.08, t, y: 600 });
    }
    // the two outcomes, in the pick's own plates: WAIT while he rides past, GO while you pull out into him
    const w0 = ps('n06'), w1 = T.rw0 + 0.05, g0 = T.go + 0.02, g1 = T.go + 2.3;
    if (t >= w0 - 0.1 && t < w1) items.push({ lines: [['WAIT', 110]], a: clamp((t - (w0 - 0.1)) / 0.15) * (1 - clamp((t - (w1 - 0.18)) / 0.18)), y: 600, x: 540 });
    if (t >= g0 && t < g1) items.push({ lines: [['GO', 110]], a: clamp((t - g0) / 0.12) * (1 - clamp((t - (g1 - 0.25)) / 0.25)), y: 600, x: 540 });
    for (const it of items) {
      if (it.a <= 0) continue;
      g.save(); g.globalAlpha = it.a; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      if (it.pair) {
        // the two plates side by side, measured so they never overlap: a 30 px gap, centred on the windscreen
        const size = 108, gap = 30, pad = size * 0.36;
        g.font = `700 ${size}px Bahn`; g.fontStretch = 'condensed';
        const w1 = g.measureText('GO?').width + pad, w2 = g.measureText('WAIT?').width + pad, x0 = 545 - (w1 + gap + w2) / 2;
        for (const [word, x, t0] of [['GO?', x0 + w1 / 2, it.tgo], ['WAIT?', x0 + w1 + gap + w2 / 2, it.twait]]) {
          const p = clamp((it.t - t0) / 0.18); if (p <= 0) continue;
          g.save(); g.globalAlpha *= p; g.translate(x, it.y + 26 * (1 - E.out(p)));
          tag(g, word, size); g.restore();
        }
      } else {
        let y = it.y;
        for (const [txt, size] of it.lines) { g.save(); g.translate(it.x ?? 560, y); tag(g, txt, size); g.restore(); y += size * 0.98; }
      }
      g.restore();
    }
  }
  // dark condensed type on a soft pale plate: legible on sky and on road
  function tag(g, txt, size) {
    g.font = `700 ${size}px Bahn`; g.fontStretch = 'condensed';
    const w = g.measureText(txt).width, ph = size * 0.92;
    { const a = xf(g, -w / 2 - size * 0.18, -ph * 0.86), b = xf(g, w / 2 + size * 0.18, ph * 0.16); box('text ' + txt, a[0], a[1], b[0], b[1]); }
    g.fillStyle = 'rgba(247,243,234,0.86)'; IN.rr(g, -w / 2 - size * 0.18, -ph * 0.86, w + size * 0.36, ph * 1.02, size * 0.14); g.fill();
    g.fillStyle = '#14202c'; g.fillText(txt, 0, 0);
  }

  // ---------------------------------------------------------------- the go branch: you pull out, he brakes
  function goState(u) {
    // you: forward 2 m and a 12° turn to the right, then a hard stop when he fills the glass
    const m = E.inOut(clamp((u - 0.08) / 1.15));
    const s = 2.0 * m, yaw = 12 * m;
    const car = { x: s * Math.sin(yaw * 0.5 * D2R), y: s * Math.cos(yaw * 0.5 * D2R), yaw };
    // him: steady at 8.3 m/s, then the brakes (7.6 m/s²) from u = 0.3; he swerves a little to his left as he stops
    const r0 = 11.2, v = 8.3, a = 7.6, tb = 0.3, ts = tb + v / a;
    const r = u < tb ? r0 - v * u : u < ts ? r0 - v * tb - (v * (u - tb) - 0.5 * a * (u - tb) ** 2) : r0 - v * tb - (v * v) / (2 * a);
    const sw = 0.45 * E.inOut(clamp((u - tb) / (ts - tb)));
    const x = W3.U[0] * r + W3.WNW[0] * sw, y = W3.U[1] * r + W3.WNW[1] * sw;
    const dive = u > tb && u < ts ? 0.05 : 0;
    const stoppie = Math.exp(-(((u - ts) / 0.13) ** 2)) * 0.16;
    const idle = u > ts + 0.4 ? Math.sin((u - ts) * 7.5) * 0.012 : 0;          // both engines idling: a small slow shake
    return { car, bike: { x: x + idle * 0.3, y, hd: (W3.BRG + 180) * D2R, pitch: dive + stoppie + idle * 0.4 }, ts };
  }

  // you and your mum in the go branch, as a function of u (seconds since "Now go."): the wheel turns a little, she braces a
  // hand on the dashboard and gasps, then breathes; the rewind runs the same poses backwards (no snap)
  function goPose(u) {
    const brace = E.inOut(clamp((u - 0.8) / 0.3));
    const slide = E.inOut(clamp((u - 0.02) / 0.26)), pull = E.inOut(clamp((u - 0.3) / 0.5));
    const steer = 90 * pull;                                       // the wheel, a quarter turn clockwise
    const R = slide < 1 ? -60 * slide : -60 + 90 * pull;          // right hand: three o'clock → one (sliding), then pulls to four
    const L = 180 + 45 * pull;                                     // left hand: slides up the rim from nine to half past ten
    const hands = { L, R };
    const after = clamp((u - 1.6) / 2.0);
    const breath = 0.5 + 0.5 * Math.sin(u * 5.2);
    return { steer, hands, mum: { turn: 88 - 38 * brace, brace, brows: brace, talk: brace * (0.85 - 0.5 * after) * (0.7 + 0.3 * breath), flinch: brace * 0.5, shiver: brace * (1 - after * 0.6) } };
  }

  // ---------------------------------------------------------------- his view (the rider), and your car from outside
  // your car, seen from the road: white body, glass, both windscreen pillars, your mum through the glass, and you behind your pillar
  function yourCar(g, Kc, pose) {
    const yawR = pose.yaw * D2R, s = Math.sin(yawR), c = Math.cos(yawR);
    // your eye sits 0.37 m right of the car's centre line and 0.25 m behind its middle (right-hand drive)
    const ox = pose.x - (0.37 * c - 0.25 * s), oy = pose.y - (-0.37 * s - 0.25 * c);
    const L = (lx, ly, lz) => [ox + lx * c + ly * s, oy - lx * s + ly * c, lz];
    const W = '#eeece6', GL = 'rgba(46,62,78,0.5)', PIL = '#e4e2dc';
    // the body (the same shape as every car in the film), without its greenhouse: that's drawn by hand below
    const body = W3.carFaces({ x: ox, y: oy, hd: yawR, col: W }).filter((f) => f.col !== '#5b6e80' && !(f.k === 'e1' && f.p[0][2] > 1.3));
    W3.paintFaces(g, Kc, body.filter((f) => f.p.every((q) => q[2] < 0.95)));
    // the people inside: you (driver, right) and your mum (left)
    // a face looking out through the windscreen at him: shoulders, head, hair, eyes (and her glasses, her bun)
    const headAt = (lx, ly, lz, who) => {
      const P = Kc.P(...L(lx, ly, lz)); if (!P) return;
      const r = (0.1 * Kc.f) / P[2], mum = who === 'mum';
      g.fillStyle = mum ? '#5e3f86' : '#a9bfd8'; g.beginPath(); g.ellipse(P[0], P[1] + r * 2.5, r * 2.0, r * 1.5, 0, 0, Math.PI * 2); g.fill();
      if (mum) { g.fillStyle = '#868a92'; g.beginPath(); g.ellipse(P[0] - r * 1.3, P[1] + r * 2.4, r * 0.8, r * 1.3, 0.3, 0, Math.PI * 2); g.fill(); }
      if (mum) { g.fillStyle = '#a9a49c'; g.beginPath(); g.ellipse(P[0] + r * 0.95, P[1] + r * 0.25, r * 0.45, r * 0.42, 0, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = mum ? '#a8714f' : '#9b6a4c'; g.beginPath(); g.ellipse(P[0], P[1], r, r * 1.18, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = mum ? '#cfcbc4' : '#1f1915'; g.beginPath(); g.ellipse(P[0], P[1] - r * 0.5, r * 1.04, r * 0.72, 0, Math.PI, 0); g.fill();
      for (const sd of [-1, 1]) {
        g.fillStyle = '#f2ece2'; g.beginPath(); g.ellipse(P[0] + sd * r * 0.38, P[1] - r * 0.05, r * 0.2, r * 0.11, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#231915'; g.beginPath(); g.arc(P[0] + sd * r * 0.38 - (mum ? r * 0.1 : 0), P[1] - r * 0.05, r * 0.09, 0, Math.PI * 2); g.fill();   // she looks at you, not at him
        if (mum) { g.strokeStyle = '#3a2f2a'; g.lineWidth = Math.max(1, r * 0.06); g.beginPath(); g.arc(P[0] + sd * r * 0.38, P[1] - r * 0.05, r * 0.27, 0, Math.PI * 2); g.stroke(); }
      }
      g.fillStyle = '#6e3b2e'; g.beginPath(); g.ellipse(P[0], P[1] + r * 0.55, r * 0.3, r * 0.07, 0, 0, Math.PI * 2); g.fill();
    };
    // only through the glass: the windscreen and your side window
    g.save(); g.beginPath();
    for (const quad of [[L(-0.7, 0.78, 0.96), L(0.7, 0.78, 0.96), L(0.63, -0.18, 1.47), L(-0.63, -0.18, 1.47)],
      [L(0.7, 0.78, 0.96), L(0.74, -1.3, 0.96), L(0.66, -1.2, 1.44), L(0.63, -0.18, 1.47)]]) {
      const ps2 = quad.map((q) => Kc.P(...q)); if (ps2.some((q) => !q)) continue;
      ps2.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath();
    }
    g.clip();
    headAt(-0.37, -0.2, 1.17, 'mum');                           // your mum
    headAt(0.37, -0.25, 1.2, 'you');                            // you
    g.restore();
    // the cabin: windscreen glass, side glass, roof, and the pillars (yours on the right, on the line between your eyes)
    const ws = [L(-0.7, 0.78, 0.96), L(0.7, 0.78, 0.96), L(0.63, -0.18, 1.47), L(-0.63, -0.18, 1.47)];
    W3.poly(g, Kc, ws, GL);
    W3.poly(g, Kc, [L(0.7, 0.78, 0.96), L(0.74, -1.3, 0.96), L(0.66, -1.2, 1.44), L(0.63, -0.18, 1.47)], GL);
    W3.poly(g, Kc, [L(-0.63, -0.18, 1.47), L(0.63, -0.18, 1.47), L(0.6, -1.25, 1.47), L(-0.6, -1.25, 1.47)], W);
    for (const sd of [-1, 1]) {
      const w = 0.075;
      W3.poly(g, Kc, [L(sd * 0.7 - w, 0.78, 0.96), L(sd * 0.7 + w, 0.78, 0.96), L(sd * 0.63 + w, -0.18, 1.48), L(sd * 0.63 - w, -0.18, 1.48)], PIL);
    }
    W3.poly(g, Kc, [L(0.66, -0.55, 0.96), L(0.76, -0.55, 0.96), L(0.7, -0.6, 1.45), L(0.6, -0.6, 1.45)], PIL);   // the door pillar
    // headlights
    for (const sd of [-1, 1]) W3.poly(g, Kc, [L(sd * 0.55 - 0.16, 1.98, 0.72), L(sd * 0.55 + 0.16, 1.98, 0.72), L(sd * 0.55 + 0.16, 1.98, 0.82), L(sd * 0.55 - 0.16, 1.98, 0.82)], '#f6f1de');
    // your right indicator, blinking amber at the front corner
    if (pose.blink) W3.poly(g, Kc, [L(0.78, 1.9, 0.7), L(0.86, 1.6, 0.7), L(0.86, 1.6, 0.8), L(0.78, 1.9, 0.8)], '#ffb23a');
  }
  // his helmet's edge, his handlebars, his gloves, his mirrors and a speedometer at 30 (he wasn't speeding)
  function riderOverlay(g, o) {
    const dip = o.dip || 0;
    g.save(); g.translate(0, dip * 60);
    g.fillStyle = '#17181b'; IN.rr(g, 40, 1500, 1000, 70, 30); g.fill();                     // the bar
    for (const sd of [-1, 1]) {
      const x = 540 + sd * 400;
      g.fillStyle = '#1d1e21'; IN.rr(g, x - 110, 1440, 220, 170, 70); g.fill();                // gloves on the grips
      g.fillStyle = '#2a2b2f'; for (let i = 0; i < 3; i++) IN.rr(g, x - 95 + i * 62, 1420, 54, 70, 26), g.fill();
      g.fillStyle = '#1b1c1f'; g.fillRect(x + sd * 40 - 8, 1240, 16, 210);                       // mirror stalks
      g.fillStyle = '#2a2d32'; IN.rr(g, x + sd * 40 - 90, 1180, 180, 110, 40); g.fill();
      g.fillStyle = '#7f95a7'; IN.rr(g, x + sd * 40 - 76, 1192, 152, 86, 32); g.fill();
    }
    // the speedometer: a plain dial, needle at the low third
    g.fillStyle = '#202125'; g.beginPath(); g.arc(540, 1420, 120, Math.PI, 0); g.fill();
    g.strokeStyle = '#e8e4da'; g.lineWidth = 5; g.beginPath(); g.arc(540, 1420, 98, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    const a = Math.PI * (1.05 + 0.27 * (o.speed ?? 1));
    g.strokeStyle = '#ff6a3d'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(540, 1420); g.lineTo(540 + Math.cos(a) * 86, 1420 + Math.sin(a) * 86); g.stroke();
    g.restore();
    // the helmet's opening: a soft dark edge all round, wider at the top
    g.fillStyle = 'rgb(12,14,18)';
    g.beginPath(); g.rect(-50, -50, 1180, 2020);
    { const x = 30, y = 290, w = 1020, h = 1280, r = 240; g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    g.fill('evenodd');
    g.fillStyle = 'rgba(40,60,80,0.10)'; g.fillRect(0, 0, 1080, 1920);                           // the visor's tint
  }
  function riderView(g, t) {
    // his distance from your eyes along his lane: from 40 m down to 15 m, then your car lurches and he brakes
    const u = (t - T.rp0) / (T.lurch - T.rp0);
    const r = lerp(34, 13, clamp(u));
    const ul = Math.max(0, t - T.lurch);
    const braking = clamp(ul / 0.25);
    const rr2 = r - (ul > 0 ? Math.min(3.4, 8.3 * ul - 0.5 * 7.6 * ul * ul) : 0);
    const px = W3.U[0] * rr2, py = W3.U[1] * rr2;
    const push = E.inOut(clamp((t - (T.rp0 + 1.6)) / 1.5));
    const fz = lerp(980, 10500, push);
    const Kc = W3.cam({ x: px, y: py, z: 1.3, yaw: W3.BRG + 180, pitch: lerp(-2, -0.4, push) - 4 * braking * Math.exp(-ul * 2), f: fz, px: 540, py: lerp(800, 760, push) });
    // your car: still, then out across his lane
    const go = E.inOut(clamp(ul / 0.9));
    const pose = { x: 0.2 * go, y: 1.9 * go, yaw: 11 * go, blink: Math.floor(t * 1.6) % 2 === 0 };
    W3.paint(g, Kc, { tw: 9 + (t - T.rp0) });
    yourCar(g, Kc, pose);
    const sh = ul > 0 ? K.kick(t, T.lurch + 0.1, 12) : { x: 0, y: 0 };
    g.save(); g.translate(sh.x, sh.y);
    riderOverlay(g, { dip: braking * 0.6, speed: 1 - 0.8 * clamp(ul / 1.1) });
    g.restore();
  }

  // ---------------------------------------------------------------- the ending: your side window, his face
  function windowView(g, t) {
    const end = goState(2.0);
    const head = { yaw: 52 };
    const yaw = end.car.yaw + head.yaw;
    const Kc = W3.cam({ x: end.car.x, y: end.car.y, z: 1.2, yaw });
    const M = IN.mapper({ yaw: head.yaw });
    const j1 = K.kick(t, T.knock1, 3.2), j2 = K.kick(t, T.knock2, 3.2);
    g.save(); g.translate(830 + j1.x + j2.x, 956 + j1.y + j2.y); g.scale(2.4, 2.4); g.translate(-560, -720);    // you look closer: the window fills the frame
    g.save(); IN.glassPath(g, M); g.clip();
    W3.paint(g, Kc, { tw: 17 });
    // him, right at the glass
    const v = E.inOut(clamp((t - T.visor) / 0.7));
    const k1 = Math.exp(-(((t - T.knock1) / 0.07) ** 2)), k2 = Math.exp(-(((t - T.knock2) / 0.07) ** 2));
    const knock = E.inOut(clamp((t - (T.knock1 - 0.55)) / 0.4)) * (1 - E.inOut(clamp((t - (T.knock2 + 0.35)) / 0.4)));
    { const a = xf(g, 446 - 123, 700 - 137), c = xf(g, 446 + 123, 700 + 137); box("his helmet and face", a[0], a[1], c[0], c[1]); }
    const blinkE = Math.max(Math.exp(-(((t - (T.visor + 1.1)) / 0.05) ** 2)), Math.exp(-(((t - (T.knock2 + 0.7)) / 0.05) ** 2)));
    const smile = E.inOut(clamp((t - (T.knock2 + 0.2)) / 0.5));
    PEOPLE.riderFace(g, { x: 446, y: 700, s: 0.6, visor: v, breath: 1 - 0.5 * v, t, knock, tap: Math.max(k1, k2), eyes: -0.35 * v, brows: 0.6 * v, relief: v, blink: blinkE, smile });
    // his open palm, up from below the sill (inside the glass, so never over your door), patting the glass by your pillar
    if (knock > 0.01) {
      const backOut = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
      const up = clamp((t - (T.knock1 - 0.55)) / 0.42), down = E.inOut(clamp((t - (T.knock2 + 0.35)) / 0.4));
      const rise = (up < 1 ? backOut(up) : 1) * (1 - down);
      const pat = [T.knock1, T.knock2].reduce((acc, kt) => acc - 0.04 * Math.exp(-(((t - (kt - 0.09)) / 0.04) ** 2)) + 0.1 * Math.exp(-(((t - kt) / 0.05) ** 2)), 0);
      const s0 = 0.6, tp = pat / 0.1, hx = 446 + s0 * -170, hy = 700 + s0 * (560 - 380 * rise);
      PEOPLE.palmPat(g, hx, hy, s0 * 1.05, tp);
      { const a = xf(g, hx - 60 * s0, hy - 95 * s0), c = xf(g, hx + 60 * s0, hy + 60 * s0); box('his hand', a[0], a[1], c[0], c[1]); }
      for (const [kt] of [[T.knock1], [T.knock2]]) {
        const q = (t - kt) / 0.32; if (q < 0 || q > 1) continue;
        g.save(); g.globalAlpha = 0.6 * (1 - q); g.strokeStyle = '#f5f8fa'; g.lineWidth = 1.6;
        g.beginPath(); g.ellipse(hx, hy - 20 * s0, (40 + 60 * q) * s0, (34 + 50 * q) * s0, 0, 0, Math.PI * 2); g.stroke(); g.restore();
      }
    }
    // the glass between you: a faint sheen across the window
    g.save(); g.globalAlpha = 0.1; g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(380, 470); g.lineTo(470, 470); g.lineTo(330, 920); g.lineTo(240, 920); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(500, 470); g.lineTo(525, 470); g.lineTo(385, 920); g.lineTo(360, 920); g.closePath(); g.fill(); g.restore();
    g.restore();
    IN.roof(g, M); IN.pillar(g, M, {}); IN.body(g, M, {}); IN.wheel(g, M, {});
    g.restore();
  }

  // ---------------------------------------------------------------- the safe-area probe (tools/safe_scan.mjs reads window.BOUNDS)
  const box = (what, x0, y0, x1, y1) => { (window.BOUNDS = window.BOUNDS || []).push({ what, x0, y0, x1, y1 }); };
  const xf = (g, x, y) => { const m = g.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };

  // ---------------------------------------------------------------- the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      window.BOUNDS = [];
      const g = S.g; K.clear(g);
      g.fillStyle = '#0d0f12'; g.fillRect(0, 0, C.W, C.H);
      const blink = Math.floor(t / 0.62) % 2 === 0;
      const mum = mumAt(t);
      // the man behind: hands up with his long horn (after your mum's line), and again with the two short ones in the pick
      const h1 = pe('m01'), h2 = T.pick + 0.5;
      const upset = E.inOut(clamp((t - (h1 - 0.1)) / 0.3)) * (1 - E.inOut(clamp((t - (h1 + 2.6)) / 0.5))) + E.inOut(clamp((t - (h2 - 0.1)) / 0.25)) * (1 - E.inOut(clamp((t - (h2 + 0.9)) / 0.4)));
      // small, eased head movements while you wait: a glance left with your mum, back, a glance right
      const glance = -3 * E.inOut(clamp((t - 3.8) / 0.5)) * (1 - E.inOut(clamp((t - 5.8) / 0.5))) + 4 * E.inOut(clamp((t - 9.0) / 0.5)) * (1 - E.inOut(clamp((t - 10.6) / 0.5)));

      if (t < T.rw0) {
        // waiting (and, after the pick, waiting on: he rides past your bumper)
        const tw = t;
        const flinch = Math.exp(-(((t - (wt('n06', 5))) / 0.3) ** 2));
        pov(g, { tw, bike: bikeLane(tw), blink, mum: { ...mum, flinch, brows: flinch }, upset, head: { yaw: glance }, t });
      } else if (t < T.go) {
        // a quick rewind, back to the moment before he reached the bend
        const p = E.inOut(clamp((t - T.rw0) / (T.go - T.rw0)));
        const tw = lerp(TW_RW, TW_GO, p);
        pov(g, { tw, bike: bikeLane(tw), blink, mum: { turn: 90 }, t });
        rewindTint(g, 1 - Math.abs(p - 0.5) * 2);
      } else if (t < T.fr0) {
        // you go
        const u = t - T.go, st = goState(u);
        const shake = K.kick(t, T.go + 1.12, 9);
        const gs = goPose(u);
        pov(g, { tw: TW_GO + u, car: st.car, bike: st.bike, blink, steer: gs.steer, hands: gs.hands, mum: gs.mum, shake, upset: 0, t });
      } else if (t < T.push0) {
        // everything rewinds to the first frame
        const p = E.inOut(clamp((t - T.fr0) / (T.fr1 - T.fr0)));
        const uEnd = T.fr0 - T.go;
        const u = lerp(uEnd, 0, clamp(p * 3));
        const st = goState(u);
        const tw = p < 0.34 ? TW_GO + u : lerp(TW_GO, TW_FIRST, clamp((p - 0.34) / 0.66));
        const bike = p < 0.34 ? st.bike : bikeLane(tw);
        const gp = goPose(u);
        const back = E.inOut(clamp((p - 0.34) / 0.4));
        const mumBack = p < 0.34 ? gp.mum : { turn: lerp(goPose(0).mum.turn, 92, back), brace: 0, brows: 0, talk: 0 };
        pov(g, { tw, car: p < 0.34 ? st.car : undefined, bike, blink: Math.floor(t / 0.2) % 2 === 0, steer: p < 0.34 ? gp.steer : 0,
          hands: p < 0.34 ? gp.hands : undefined, mum: mumBack, upset: 0, head: { yaw: 0 }, t });
        rewindTint(g, Math.sin(Math.PI * p));
      } else if (t < T.x0) {
        // the first frame again: a slow push in on your pillar's edge, then you lean forward and he's there
        // the push: three times closer on the spot where his light is, brought to the middle of the frame
        const pz = E.inOut(clamp((t - T.push0) / Math.max(0.5, T.lean0 - T.push0)));
        const k = pz, LP = bikeOnScreen(TW_FIRST, 0.88);
        const zs = lerp(1, 3.6, k);
        const lean = 1 + 0.15 * E.inOut(clamp((t - T.lean0) / (T.lean1 - T.lean0)));
        pov(g, { tw: TW_FIRST, bike: bikeLane(TW_FIRST), blink: false, mum: mumAt(TW_FIRST), head: { yaw: 0, lean }, t,
          zoom: { s: zs, x: LP[0], y: LP[1], ax: lerp(LP[0], 560, k), ay: lerp(LP[1], 860, k) } });
      } else if (t < T.rp0) {
        // the pillar turns see-through: the first fifteen seconds again, fast; he holds one spot and grows
        const p = clamp((t - T.x0) / (T.x1 - T.x0));
        const r0 = bikeDist(TW_FIRST), r1 = 13, rr = 1 / (1 / r0 + p * (1 / r1 - 1 / r0));
        const tw = (W3.BIKE_T_BEND - (rr - 12) / W3.BIKE_V) / KB;
        const zin = E.inOut(clamp((t - T.x0) / 0.7));
        const bl = bikeOnScreen(tw, 0.95), LP = bikeOnScreen(TW_FIRST, 0.88);
        const RX = lerp(LP[0], bl[0], zin), RY = lerp(LP[1], bl[1], zin), zs = lerp(3.6, 1.7, zin), ax = lerp(560, 640, zin), ay = lerp(860, 800, zin);
        const lean = 1 + 0.15 * (1 - E.inOut(clamp((t - T.x0) / 0.5)));
        const out = pov(g, { tw, bike: bikeLane(tw), boostMix: zin, blink: false, mum: mumAt(TW_FIRST), xray: E.inOut(clamp(p * 5)), noThief: false, t,
          head: { yaw: 0, lean }, zoom: { s: zs, x: RX, y: RY, ax, ay } });
        // a ring pinned where he is, as big as he'll get: he never leaves it, he only grows to fill it
        const a = E.inOut(clamp((p - 0.08) * 6));
        const cx = ax, cy = ay - 4, rr0 = 96;
        g.save(); g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = 4;
        g.beginPath(); g.arc(cx, cy, rr0, 0, Math.PI * 2); g.stroke(); g.restore();
        if (a > 0.02) box('the ring', cx - rr0 - 2, cy - rr0 - 2, cx + rr0 + 2, cy + rr0 + 2);
      } else if (t < T.rp1) {
        riderView(g, t);
      } else {
        windowView(g, t);
      }
      words(g, t);
    },
  });
  // a rewind reads as a rewind: a cool wash and two thin scan lines (no flicker)
  function rewindTint(g, a) {
    if (a <= 0.01) return;
    g.save(); g.globalAlpha = 0.22 * a; g.fillStyle = '#9fb8d6'; g.fillRect(0, 0, C.W, C.H);
    g.globalAlpha = 0.5 * a; g.fillStyle = '#f2f0ea'; g.fillRect(0, 610, C.W, 3); g.fillRect(0, 1210, C.W, 3);
    // the rewind sign: two triangles pointing back, on a dark round plate
    g.globalAlpha = Math.min(1, a * 1.6);
    g.fillStyle = 'rgba(20,32,44,0.78)'; g.beginPath(); g.arc(540, 470, 78, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f7f3ea';
    for (const dx of [-30, 18]) { g.beginPath(); g.moveTo(540 + dx - 26, 470); g.lineTo(540 + dx + 22, 470 - 32); g.lineTo(540 + dx + 22, 470 + 32); g.closePath(); g.fill(); }
    g.restore();
    box('the rewind sign', 462, 392, 618, 548);
  }

  U.endcard();
  C.start();
})();
