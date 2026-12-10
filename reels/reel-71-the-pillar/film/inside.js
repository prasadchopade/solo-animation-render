// inside.js: your car from the driver's seat (right-hand drive): the windscreen, your pillar, the dashboard, the wheel and
// your hands, the mirror with the man behind, the side window. Everything is defined by its direction from your eye
// (az: degrees right of straight ahead, el: degrees up), so a turn of the head moves all of it exactly as it would.
// A lean forward (scale about the lens centre) moves the near interior and not the far road: that is the whole fix.
(() => {
  const { D2R, LENS } = window.W3;
  // the head: {yaw (deg, + right), pitch, lean (1 = sitting back, >1 = leaning forward), dx, dy (px shake)}
  function mapper(h = {}) {
    const yaw = (h.yaw || 0) * D2R, pit = (h.pitch || 0) * D2R, s = h.lean || 1, f = LENS.f, px = LENS.px, py = LENS.py;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
    return (az, el) => {
      const a = az * D2R, e = el * D2R;
      let x = Math.sin(a) * Math.cos(e), y = Math.cos(a) * Math.cos(e), z = Math.sin(e);
      const x1 = x * cy - y * sy, y1 = x * sy + y * cy;
      const y2 = y1 * cp + z * sp, z2 = z * cp - y1 * sp;
      const fw = Math.max(0.08, y2);
      return [px + ((f * x1) / fw - 0) * s + (h.dx || 0), py - ((f * z2) / fw) * s + (h.dy || 0)];
    };
  }
  function shape(g, M, pts, fill) {
    g.beginPath();
    pts.forEach(([a, e], i) => { const p = M(a, e); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); });
    g.closePath(); g.fillStyle = fill; g.fill();
  }
  // a densified edge between two directions (so long straight edges bend correctly when the head turns)
  function seg(a0, e0, a1, e1, n = 8) { const out = []; for (let i = 0; i <= n; i++) out.push([a0 + ((a1 - a0) * i) / n, e0 + ((e1 - e0) * i) / n]); return out; }

  const COL = {
    liner: '#bdb5a8', linerD: '#a79f92', header: '#2a292e', pillar: '#36353b', pillarIn: '#45444c', pillarEdge: '#55545d',
    dash: '#2b2a2f', dashLip: '#3a3940', cluster: '#1f1e22', bonnet: '#eceae4', bonnetD: '#d3d0c8', door: '#3a3940',
    doorIn: '#4a4950', wheel: '#1c1c20', wheelHi: '#2e2e34', skin: '#b9825e', skinD: '#9d6a4b', cuff: '#a9bfd8', glass: 'rgba(170,200,215,0.08)',
  };
  // your pillar (the right-hand windscreen pillar), in directions: left edge, right edge, bottom to top
  const PILLAR = { lb: [22.4, -30], lt: [29.2, 21.5], rb: [30.2, -30], rt: [38.6, 21.5] };
  const pillarEdgeAz = (el) => PILLAR.lb[0] + (PILLAR.lt[0] - PILLAR.lb[0]) * ((el - PILLAR.lb[1]) / (PILLAR.lt[1] - PILLAR.lb[1]));
  const pillarRightAz = (el) => PILLAR.rb[0] + (PILLAR.rt[0] - PILLAR.rb[0]) * ((el - PILLAR.rb[1]) / (PILLAR.rt[1] - PILLAR.rb[1]));
  const HEADER_EL = 21.5, DASH_EL = -27.5, BONNET_EL = -24.6;

  // the outline of the glass you see the road through (windscreen + side window), for clipping the world
  function glassPath(g, M, o = {}) {
    g.beginPath();
    const ws = [...seg(-75, DASH_EL + 0.5, PILLAR.lb[0] + 0.01, DASH_EL + 0.5), ...seg(PILLAR.lb[0], DASH_EL + 0.5, PILLAR.lt[0], HEADER_EL, 10),
      ...seg(PILLAR.lt[0], HEADER_EL, -75, HEADER_EL, 12)];
    ws.forEach(([a, e], i) => { const p = M(a, e); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); });
    g.closePath();
    // the side window: from your pillar's right edge back to the door frame, above the sill
    const sw = [...seg(pillarRightAz(-14), -14, 96, -14, 12), ...seg(96, -14, 96, 19, 4), ...seg(96, 19, PILLAR.rt[0] - 0.4, 19, 12),
      ...seg(PILLAR.rt[0] - 0.4, 19, pillarRightAz(-14), -14, 8)];
    sw.forEach(([a, e], i) => { const p = M(a, e); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); });
    g.closePath();
    if (o.withPillar) {
      const pl = [...seg(PILLAR.lb[0] - 0.3, PILLAR.lb[1], PILLAR.lt[0] - 0.3, PILLAR.lt[1], 10), ...seg(PILLAR.rt[0] + 0.3, PILLAR.rt[1], PILLAR.rb[0] + 0.3, PILLAR.rb[1], 10)];
      pl.forEach(([a, e], i) => { const p = M(a, e); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); });
      g.closePath();
    }
  }

  // the bonnet and the dashboard, the cluster and its blinking arrow, the door and the side window's frame
  function body(g, M, o = {}) {
    // bonnet: a pale band just under the windscreen
    shape(g, M, [...seg(-80, BONNET_EL - 0.6, 24, BONNET_EL - 2.2, 12), ...seg(24, DASH_EL, -80, DASH_EL, 12)], COL.bonnet);
    shape(g, M, [...seg(-80, BONNET_EL - 0.6, 24, BONNET_EL - 2.2, 12), ...seg(24, BONNET_EL - 1.2, -80, BONNET_EL + 0.4, 12)], COL.bonnetD);
    // dashboard: everything below DASH_EL
    shape(g, M, [...seg(-85, DASH_EL, 100, DASH_EL - 6, 20), [100, -85], [-85, -85]], COL.dash);
    shape(g, M, [...seg(-85, DASH_EL, 100, DASH_EL - 6, 20), ...seg(100, DASH_EL - 7.2, -85, DASH_EL - 1.4, 20)], COL.dashLip);
    // the cluster hood in front of the wheel, and the green arrow (on while o.blink)
    shape(g, M, [[-13, -31.4], [-11, -29.6], [11, -29.6], [13, -31.4], [13, -36], [-13, -36]], COL.cluster);
    const a = M(7.5, -33.2), b = M(5.4, -33.2), k = Math.abs(M(8, -33)[0] - M(5, -33)[0]) / 3;
    g.fillStyle = o.blink ? '#53e08a' : '#244a33';
    g.beginPath(); g.moveTo(a[0] + 1.2 * k, a[1]); g.lineTo(a[0] - 0.6 * k, a[1] - 1.1 * k); g.lineTo(a[0] - 0.6 * k, a[1] - 0.45 * k);
    g.lineTo(b[0], b[1] - 0.45 * k); g.lineTo(b[0], b[1] + 0.45 * k); g.lineTo(a[0] - 0.6 * k, a[1] + 0.45 * k); g.lineTo(a[0] - 0.6 * k, a[1] + 1.1 * k); g.closePath(); g.fill();
    if (o.blink) { g.fillStyle = 'rgba(83,224,138,0.22)'; const c = M(6.5, -33.2); g.beginPath(); g.arc(c[0], c[1], 2.4 * k, 0, Math.PI * 2); g.fill(); }
    // your door: below the side window, and its frame behind the glass
    shape(g, M, [...seg(pillarRightAz(-14) - 0.5, -14, 100, -14, 12), [100, -80], [pillarRightAz(-30), -80]], COL.door);
    shape(g, M, [...seg(pillarRightAz(-14) - 0.5, -14, 100, -14, 12), ...seg(100, -17.5, pillarRightAz(-17.5), -17.5, 12)], COL.doorIn);
    shape(g, M, [...seg(96, -16, 104, -16, 2), [104, 22], [96, 22]], COL.pillar);
  }
  // the roof liner, the header strip and the sun visor
  function roof(g, M) {
    shape(g, M, [...seg(-85, HEADER_EL, 104, HEADER_EL - 2, 20), [104, 80], [-85, 80]], COL.liner);
    shape(g, M, [...seg(-85, HEADER_EL, 104, HEADER_EL - 2, 20), ...seg(104, HEADER_EL + 1.6, -85, HEADER_EL + 3.4, 20)], COL.header);
    shape(g, M, [[3, HEADER_EL + 2.6], [27, HEADER_EL + 2.1], [26, HEADER_EL + 6.8], [4, HEADER_EL + 7.4]], COL.linerD);   // the visor, folded up
  }
  // your pillar: o.xray (0..1) fades it to an outline so what's behind it shows
  function pillar(g, M, o = {}) {
    const x = o.xray || 0;
    const pts = [...seg(PILLAR.lb[0], PILLAR.lb[1], PILLAR.lt[0], PILLAR.lt[1], 10), ...seg(PILLAR.rt[0], PILLAR.rt[1], PILLAR.rb[0], PILLAR.rb[1], 10)];
    g.save();
    g.globalAlpha = 1 - 0.86 * x;
    shape(g, M, pts, COL.pillar);
    // its inner face (towards you), lit from the windscreen: a narrower band on the left
    const inner = [...seg(PILLAR.lb[0], PILLAR.lb[1], PILLAR.lt[0], PILLAR.lt[1], 10),
      ...seg(PILLAR.lt[0] + 3.6, PILLAR.lt[1], PILLAR.lb[0] + 2.6, PILLAR.lb[1], 10)];
    shape(g, M, inner, COL.pillarIn);
    g.restore();
    if (x > 0) {
      g.save(); g.globalAlpha = Math.min(1, x * 1.5);
      g.strokeStyle = '#f3efe6'; g.lineWidth = 4; g.setLineDash([16, 12]);
      g.beginPath(); pts.forEach(([a, e], i) => { const p = M(a, e); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.stroke();
      g.restore();
    }
  }

  // the rear-view mirror (up and to your left: the car's centre line) and what it shows: the car behind, its driver
  // on the mirror's right (a mirror keeps your right on its right), his hands thrown up at o.upset
  function mirror(g, M, o = {}) {
    const c = M(-17.5, 17.2), r = M(-8.5, 17.2), k = (r[0] - c[0]) / 9;          // k: px per degree here
    const w = 21 * k, h = 7.4 * k, x0 = c[0] - w / 2, y0 = c[1] - h / 2;
    g.fillStyle = '#26252a'; g.fillRect(c[0] - 0.5 * k, c[1] - 9 * k, k, 6 * k);                  // stem
    g.fillStyle = '#1e1d21'; rr(g, x0 - 0.7 * k, y0 - 0.7 * k, w + 1.4 * k, h + 1.4 * k, 1.6 * k); g.fill();
    g.save(); rr(g, x0, y0, w, h, 1.1 * k); g.clip();
    g.fillStyle = '#9bb8cc'; g.fillRect(x0, y0, w, h);                                              // sky behind
    g.fillStyle = '#7c7f84'; g.fillRect(x0, y0 + h * 0.62, w, h);                                   // road behind
    // the car behind: its front, bonnet and windscreen
    const cx = c[0] + 0.4 * k, cw = 15 * k;
    g.fillStyle = '#c6c9cf'; rr(g, cx - cw / 2, y0 + h * 0.52, cw, h * 0.5, 1.2 * k); g.fill();      // bonnet and grille
    g.fillStyle = '#2e3b48'; g.beginPath(); g.moveTo(cx - cw * 0.42, y0 + h * 0.54); g.lineTo(cx - cw * 0.3, y0 + h * 0.1);
    g.lineTo(cx + cw * 0.3, y0 + h * 0.1); g.lineTo(cx + cw * 0.42, y0 + h * 0.54); g.closePath(); g.fill();
    // its driver, on the right of its windscreen: white shirt, moustache, hands up when o.upset
    const dx = cx + cw * 0.17, dy = y0 + h * 0.36, hr = 1.45 * k, up = o.upset || 0;
    g.fillStyle = '#efeee9'; g.beginPath(); g.ellipse(dx, dy + 2.6 * hr, 1.9 * hr, 1.2 * hr, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = COL.skin; g.beginPath(); g.ellipse(dx, dy, hr * 0.85, hr, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a211c'; g.beginPath(); g.ellipse(dx, dy - hr * 0.62, hr * 0.86, hr * 0.42, 0, Math.PI, 0); g.fill();
    g.fillRect(dx - hr * 0.42, dy + hr * 0.3, hr * 0.84, hr * 0.18);
    for (const sd of [-1, 1]) {                                                                   // forearms, then hands up
      const hx = dx + sd * hr * (1.5 + 0.5 * up), hy = dy + hr * (2.2 - 3.1 * up);
      g.strokeStyle = '#efeee9'; g.lineWidth = hr * 0.55; g.lineCap = 'round';
      g.beginPath(); g.moveTo(dx + sd * hr * 1.3, dy + hr * 2.4); g.lineTo(hx, hy); g.stroke();
      g.fillStyle = COL.skin; g.beginPath(); g.arc(hx, hy, hr * 0.38, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(x0 + w * 0.08, y0); g.lineTo(x0 + w * 0.22, y0); g.lineTo(x0 + w * 0.1, y0 + h); g.lineTo(x0 - w * 0.04, y0 + h); g.closePath(); g.fill();
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  // ---------------------------------------------------------------- your arms and the wheel
  // A two-bone arm: shoulder (fixed, below the frame) → elbow → wrist, with fixed lengths (no stretching) and the elbow
  // always bending outwards. Returns the elbow, or null if the wrist is out of reach (it's then clamped to full reach).
  function ik(S, W, U, F, out) {
    let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy);
    const dm = Math.min(d, U + F - 0.5), k = dm / d; dx *= k; dy *= k; d = dm;
    const a = Math.acos(Math.max(-1, Math.min(1, (U * U + d * d - F * F) / (2 * U * d))));
    const base = Math.atan2(dy, dx), ang = base + out * a;
    return { E: [S[0] + Math.cos(ang) * U, S[1] + Math.sin(ang) * U], W: [S[0] + dx, S[1] + dy] };
  }
  // a limb segment as a tapered rounded shape (a capsule that narrows), no seams at the joints
  function limb(g, A, B, wa, wb, col) {
    const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    g.fillStyle = col; g.beginPath();
    g.moveTo(A[0] + nx * wa / 2, A[1] + ny * wa / 2); g.lineTo(B[0] + nx * wb / 2, B[1] + ny * wb / 2);
    g.arc(B[0], B[1], wb / 2, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, false);
    g.lineTo(A[0] - nx * wa / 2, A[1] - ny * wa / 2);
    g.arc(A[0], A[1], wa / 2, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, false);
    g.closePath(); g.fill();
  }
  // o: {lean, turn (wheel degrees, + clockwise), L, R: hand angles on the rim in screen degrees (0 = three o'clock,
  //    90 = six, 180 = nine), hx: head yaw offset in px (unused)}. Hands default to nine and three.
  const WHEEL = { el: -45.4, az: 3.0, R: 300 };
  function wheelGeom(M, o = {}) {
    const c = M(WHEEL.az, WHEEL.el), s = o.lean || 1;
    return { cx: c[0], cy: c[1], R: WHEEL.R * s, s };
  }
  function wheel(g, M, o = {}) {
    const { cx, cy, R, s } = wheelGeom(M, o), rot = (o.turn || 0) * D2R;
    // the rim, the spokes and the hub (no badge), turning with the wheel
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.fillStyle = COL.wheel;
    for (const a of [Math.PI * 0.06, Math.PI * 0.94]) { g.save(); g.rotate(a); rr(g, 0, -R * 0.07, R * 0.96, R * 0.14, R * 0.05); g.fill(); g.restore(); }
    g.beginPath(); g.ellipse(0, R * 0.1, R * 0.34, R * 0.28, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = R * 0.15; g.strokeStyle = COL.wheel; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.stroke();
    g.lineWidth = R * 0.03; g.strokeStyle = COL.wheelHi; g.beginPath(); g.arc(0, 0, R - R * 0.05, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    g.restore();
    // the arms: shoulders below the frame, elbows out, short forearms in skin, the shirt sleeve ending at the elbow
    for (const sd of [-1, 1]) {
      const th = ((sd < 0 ? (o.L ?? 180) : (o.R ?? 0)) * D2R);
      const W = [cx + Math.cos(th) * R, cy + Math.sin(th) * R];
      // the shoulder and elbow are below the frame: what you see is the forearm coming towards you, so it widens
      const S = [cx + sd * 400 * s, cy + 1150 * s];
      const arm = ik(S, W, 640 * s, 560 * s, sd < 0 ? 1 : -1);
      limb(g, arm.E, arm.W, 210 * s, 74 * s, COL.skinD);                              // forearm (shade side)
      limb(g, [arm.E[0] - sd * 14 * s, arm.E[1]], [arm.W[0] - sd * 3 * s, arm.W[1] - 2 * s], 176 * s, 60 * s, COL.skin);
      const cu = [arm.E[0] + (arm.W[0] - arm.E[0]) * 0.06, arm.E[1] + (arm.W[1] - arm.E[1]) * 0.06];
      limb(g, arm.E, cu, 236 * s, 226 * s, COL.cuff);                                  // the sleeve, ending at the elbow
      grip(g, W, th, R, sd);
    }
  }
  // the one grip pose: the back of a hand wrapped over the rim, knuckles along its far edge, the thumb hidden under it
  function grip(g, W, th, R, sd) {
    g.save(); g.translate(W[0], W[1]); g.rotate(th + Math.PI / 2);           // x along the rim, y outwards from the hub
    g.fillStyle = COL.skin;
    rr(g, -R * 0.13, -R * 0.115, R * 0.26, R * 0.2, R * 0.08); g.fill();     // the back of the hand
    g.fillStyle = COL.skinD;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-R * 0.09 + i * R * 0.06, -R * 0.1, R * 0.034, R * 0.022, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = COL.skinD; rr(g, -R * 0.1, R * 0.05, R * 0.2, R * 0.05, R * 0.025); g.fill();   // the wrist's shade
    g.restore();
  }
  // where your left forearm is (for your mum's hand), and where the wheel is
  function leftArm(M, o = {}, k = 0.5) {
    const { cx, cy, R, s } = wheelGeom(M, o), th = (o.L ?? 180) * D2R;
    const W = [cx + Math.cos(th) * R, cy + Math.sin(th) * R], S = [cx - 400 * s, cy + 1150 * s], arm = ik(S, W, 640 * s, 560 * s, 1);
    return [arm.E[0] + (arm.W[0] - arm.E[0]) * k, arm.E[1] + (arm.W[1] - arm.E[1]) * k];
  }

  window.IN = { mapper, glassPath, body, roof, pillar, mirror, wheel, leftArm, ik, limb, wheelGeom, PILLAR, pillarEdgeAz, pillarRightAz, COL, HEADER_EL, DASH_EL, rr };
})();
