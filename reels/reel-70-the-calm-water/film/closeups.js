// film/closeups.js: the three close shots. CU.brother: his face looking up at you as he asks. CU.boy: the family's boy,
// half above and half below the water, lifted off the sand and carried out with the ball. CU.dad: his dad swimming for
// the beach with the boy on his back, and the beach never getting closer. Pure functions of t.
(() => {
  const { clamp, lerp } = C;
  const K = window.KIT, F = window.FIG, BRO = window.BRO, INK = F.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const { smooth, fillStroke, arm, hand } = BRO;
  const mj = (x) => { x = clamp(x); return x * x * x * (10 - 15 * x + 6 * x * x); };
  const ramp = (t, a, b) => mj((t - a) / Math.max(1e-6, b - a));
  const HAIR = '#1b1410';
  // the mouth follows the words: open on each word, closing between them (from film/words.js)
  function talk(t, pid) {
    let m = 0;
    for (const w of K.words(pid)) {
      if (t < w.t0 - 0.03 || t > w.t1 + 0.03) continue;
      const u = (t - w.t0) / Math.max(0.06, w.t1 - w.t0);
      m = Math.max(m, sin(Math.PI * clamp(u)) * (0.55 + 0.45 * Math.abs(sin(w.t0 * 7.3))));
    }
    return m;
  }
  function eye(g, x, y, rx, ry, lookX, lookY, lw, lid = 0) {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = '#fffdf8'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.clip();
    g.beginPath(); g.ellipse(x + lookX * rx * 0.45, y + lookY * ry * 0.4, rx * 0.62, ry * 0.62, 0, 0, TAU); g.fillStyle = '#2a1a12'; g.fill();
    g.beginPath(); g.ellipse(x + lookX * rx * 0.45 + rx * 0.2, y + lookY * ry * 0.4 - ry * 0.22, rx * 0.2, rx * 0.2, 0, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
    if (lid > 0) { g.fillStyle = '#b9804f'; g.fillRect(x - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 2.4 * lid * 0.5); }
    g.restore();
  }


  // a head in profile: dir -1 faces the screen's left, +1 the right; o.mouth 0..1, o.brow -1 worried; hair short, a moustache for the dad
  function profile(g, hx, hy, R, dir, skin, o = {}, lw = 6) {
    const X = (a) => hx + dir * a * R, Y = (b) => hy + b * R;
    g.beginPath(); g.ellipse(X(-0.08), Y(0.1), R * 0.18, R * 0.25, 0, 0, TAU); fillStroke(g, o.skinSh || skin, lw);
    const pts = [[X(-0.9), Y(-0.2)], [X(-0.55), Y(-0.95)], [X(0.35), Y(-1.02)], [X(0.88), Y(-0.55)], [X(0.98), Y(-0.05)], [X(1.17), Y(0.2)], [X(0.96), Y(0.36)],
      [X(0.98 + 0.05 * (o.mouth || 0)), Y(0.52 + 0.08 * (o.mouth || 0))], [X(0.9), Y(0.72 + 0.1 * (o.mouth || 0))], [X(0.55), Y(0.95)], [X(-0.15), Y(0.95)], [X(-0.75), Y(0.55)]];
    smooth(g, pts); fillStroke(g, skin, lw);
    g.save(); smooth(g, pts); g.clip();
    smooth(g, [[X(-1.1), Y(0.55)], [X(-1.0), Y(-1.2)], [X(0.9), Y(-1.2)], [X(0.82), Y(-0.6)], [X(0.25), Y(-0.66)], [X(-0.12), Y(-0.36)], [X(-0.42), Y(0.15)], [X(-0.62), Y(0.55)]]);
    g.fillStyle = HAIR; g.fill(); g.restore();
    smooth(g, pts); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    eye(g, X(0.56), Y(-0.1), R * 0.12, R * 0.17, dir * 0.7, -0.1, lw * 0.7);
    g.beginPath(); g.moveTo(X(0.4), Y(-0.38 - (o.brow < 0 ? 0 : 0.05))); g.lineTo(X(0.72), Y(-0.42 + (o.brow < 0 ? -0.08 : 0))); g.lineWidth = R * 0.1; g.lineCap = 'round'; g.strokeStyle = HAIR; g.stroke();
    if (o.moustache) { smooth(g, [[X(0.72), Y(0.4)], [X(1.02), Y(0.4)], [X(0.98), Y(0.5)], [X(0.7), Y(0.48)]]); g.fillStyle = HAIR; g.fill(); }
    const m = clamp(o.mouth || 0);
    if (m > 0.08) { g.beginPath(); g.ellipse(X(0.86), Y(0.6 + 0.05 * m), R * 0.07, R * (0.05 + 0.1 * m), 0, 0, TAU); g.fillStyle = '#5a2626'; g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke(); }
  }

  // ------------------------------------------------------------------ 1. your brother, looking up at you
  function brother(g, t, S) {
    const pid = 'b01', t0 = at0(pid), p = clamp((t - t0) / Math.max(0.5, K.pEnd(pid) - t0));
    // the sand at your feet, the water's edge behind him, seen from above
    g.fillStyle = '#e9c993'; g.fillRect(0, 0, C.W, C.H);
    const sw = (x) => 520 + 40 * sin(x * 0.006 + t * 0.9) + 18 * sin(x * 0.017 - t * 1.4);
    g.beginPath(); g.moveTo(-10, -10); g.lineTo(C.W + 10, -10); for (let x = C.W + 10; x >= -10; x -= 20) g.lineTo(x, sw(x)); g.closePath(); g.fillStyle = '#7fd3c3'; g.fill();
    g.beginPath(); for (let x = -10; x <= C.W + 10; x += 20) (x < 0 ? g.moveTo(x, sw(x)) : g.lineTo(x, sw(x))); g.lineWidth = 14; g.strokeStyle = '#fbfffd'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(120 + k * 170, sw(120 + k * 170) - 70 - 25 * (k % 2), 60, 14, 0, 0, TAU); g.fill(); }
    // a wave crashes behind him as he starts: its white water surges up the sand, and he flinches
    const flinch = Math.exp(-((t - t0 + 0.15) ** 2) / 0.02);
    const surge = (() => { const u = t - (t0 - 0.3); return u <= 0 ? 0 : u < 0.45 ? Math.sin((u / 0.45) * Math.PI / 2) : Math.exp(-(u - 0.45) * 1.4); })();
    if (surge > 0.01) {
      const edge = (x) => 470 + 300 * surge + 22 * sin(x * 0.013 + 1.1) + 12 * sin(x * 0.031 + t * 2);
      g.beginPath(); g.moveTo(-10, -10); g.lineTo(C.W + 10, -10); for (let x = C.W + 10; x >= -10; x -= 16) g.lineTo(x, edge(x)); g.closePath();
      g.fillStyle = `rgba(251,255,253,${0.92 * clamp(surge * 1.3)})`; g.fill();
      g.fillStyle = 'rgba(255,255,255,0.9)'; for (let k = 0; k < 7; k++) { const x = 80 + k * 150; g.beginPath(); g.ellipse(x, edge(x) - 10, 50, 13, 0, 0, TAU); g.fill(); }
    }
    const u = 96, cx = 470, cy = 1010 - 14 * flinch + 2 * sin(TAU * t / 3.2), lw = 6;          // still, but for a breath
    // his other arm, reaching down to your hand below the frame
    arm(g, [cx - 205, 1340], [cx - 275, 1640], [cx - 235, 1960], 46, 38, '#a36d42', lw);
    // his shoulders and T-shirt
    smooth(g, [[cx - 260, 1560], [cx - 210, 1330], [cx - 90, 1250], [cx + 90, 1250], [cx + 210, 1330], [cx + 260, 1560], [cx + 240, 2000], [cx - 240, 2000]]);
    fillStroke(g, '#ffc83d', lw);
    smooth(g, [[cx - 70, 1250], [cx + 70, 1250], [cx + 40, 1300], [cx - 40, 1300]]); fillStroke(g, '#a36d42', lw);
    smooth(g, [[cx - 62, cy + 120], [cx + 62, cy + 120], [cx + 66, 1268], [cx - 66, 1268]]); fillStroke(g, '#a36d42', lw);   // his neck, so the head sits on it
    // the sleeve on the arm that hangs down
    smooth(g, [[cx - 150, 1290], [cx - 262, 1330], [cx - 300, 1440], [cx - 205, 1460]]); fillStroke(g, '#ffc83d', lw);
    // his pointing arm, up and out over his shoulder to the sea, coming up as he asks. Two bones of one length, solved in
    // depth: the hand travels on an arc from his side, forward and up past his shoulder, to point; the elbow drops back
    // and out, so the bones foreshorten as the hand comes forward instead of stretching
    const pk = clamp(window.Motion.step(t - (wt0(pid, 4) - 0.3), 'default'), 0, 1.04);     // up, a touch past, settle
    const shL = [cx + 200, 1330], LB = 203;
    const P0 = [cx + 306, 1692, 0], P1 = [cx + 370, 1180, 110], P2 = [cx + 397, 976, 40];
    const bz = (a, b, c, k) => (1 - k) * (1 - k) * a + 2 * (1 - k) * k * b + k * k * c;
    let D = [0, 1, 2].map((i) => bz(P0[i], P1[i], P2[i], pk) - (i < 2 ? shL[i] : 0)), dd = Math.hypot(D[0], D[1], D[2]);
    if (dd > 2 * LB * 0.995) { const q0 = 2 * LB * 0.995 / dd; D = D.map((x) => x * q0); dd = 2 * LB * 0.995; }
    const nD = D.map((x) => x / dd), rr = Math.sqrt(Math.max(0, LB * LB - dd * dd / 4)), mc = [shL[0] + D[0] / 2, shL[1] + D[1] / 2, D[2] / 2];
    let pq = [shL[0] + 80 - mc[0], shL[1] + 200 - mc[1], -150 - mc[2]];
    const pqn = pq[0] * nD[0] + pq[1] * nD[1] + pq[2] * nD[2];
    pq = pq.map((x, i) => x - pqn * nD[i]);
    const pql = Math.hypot(pq[0], pq[1], pq[2]) || 1;
    const el = [mc[0] + rr * pq[0] / pql, mc[1] + rr * pq[1] / pql], wr = [shL[0] + D[0], shL[1] + D[1]];
    arm(g, shL, el, wr, 44, 34, '#b9804f', lw);
    { const a = Math.atan2(el[1] - shL[1], el[0] - shL[0]), nx = -Math.sin(a), ny = Math.cos(a), e0 = [shL[0] + Math.cos(a) * 105, shL[1] + Math.sin(a) * 105], b0 = [shL[0] - Math.cos(a) * 40, shL[1] - Math.sin(a) * 40];
      smooth(g, [[b0[0] + nx * 62, b0[1] + ny * 62], [e0[0] + nx * 54, e0[1] + ny * 54], [e0[0] - nx * 54, e0[1] - ny * 54], [b0[0] - nx * 62, b0[1] - ny * 62]]); fillStroke(g, '#ffc83d', lw); }
    hand(g, wr, Math.atan2(wr[1] - el[1], wr[0] - el[0]), 62, '#b9804f', lw, pk > 0.5 ? 1 : 0, -1);
    // his head, tipped back to look up at you: a bigger forehead, a smaller chin
    const hx = cx, hy = cy, R = 2.35 * u;
    for (const sgn of [-1, 1]) { g.beginPath(); g.ellipse(hx + sgn * R * 0.97, hy + R * 0.12, R * 0.17, R * 0.24, 0, 0, TAU); fillStroke(g, '#a36d42', lw); }
    const headPts = [[hx, hy - R * 1.05], [hx + R * 0.72, hy - R * 0.82], [hx + R * 0.98, hy - R * 0.12], [hx + R * 0.86, hy + R * 0.5], [hx + R * 0.42, hy + R * 0.88], [hx, hy + R * 0.96], [hx - R * 0.42, hy + R * 0.88], [hx - R * 0.86, hy + R * 0.5], [hx - R * 0.98, hy - R * 0.12], [hx - R * 0.72, hy - R * 0.82]];
    smooth(g, headPts); fillStroke(g, '#b9804f', lw);
    // hair: a thick fringe, and the tuft
    g.save(); smooth(g, headPts); g.clip();
    smooth(g, [[hx - R * 1.1, hy - R * 0.2], [hx - R * 0.8, hy - R * 0.55], [hx - R * 0.45, hy - R * 0.42], [hx - R * 0.1, hy - R * 0.55], [hx + R * 0.3, hy - R * 0.44], [hx + R * 0.7, hy - R * 0.58], [hx + R * 1.1, hy - R * 0.25], [hx + R * 1.1, hy - R * 1.3], [hx - R * 1.1, hy - R * 1.3]]);
    g.fillStyle = HAIR; g.fill();
    g.restore();
    smooth(g, headPts); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(hx + R * 0.1, hy - R * 1.02); g.bezierCurveTo(hx + R * 0.05, hy - R * 1.4, hx + R * 0.5, hy - R * 1.5, hx + R * 0.55, hy - R * 1.2); g.lineWidth = 22; g.lineCap = 'round'; g.strokeStyle = HAIR; g.stroke();
    // the face: scared of the waves, then hopeful as he asks
    const hope = ramp(t, wt0(pid, 4) - 0.1, wt0(pid, 4) + 0.3), blink = Math.exp(-((t - t0 - 1.45) ** 2) / 0.003);
    const ey = hy - R * 0.08, lookY = -0.55 + 0.2 * hope, lookX = lerp(-0.35, 0.25, hope);
    for (const sgn of [-1, 1]) eye(g, hx + sgn * R * 0.38, ey, R * 0.2, R * 0.24, lookX, lookY, lw * 0.8, blink);
    // brows: worried (inner ends up), then lifted
    for (const sgn of [-1, 1]) {
      const bx = hx + sgn * R * 0.38, by = ey - R * 0.38 - 10 * hope, inner = lerp(-20, -4, hope);
      g.beginPath(); g.moveTo(bx - sgn * R * 0.18, by + inner); g.quadraticCurveTo(bx, by - 6, bx + sgn * R * 0.2, by + 8); g.lineWidth = 14; g.lineCap = 'round'; g.strokeStyle = HAIR; g.stroke();
    }
    g.beginPath(); g.moveTo(hx - 6, hy + R * 0.2); g.quadraticCurveTo(hx + 10, hy + R * 0.3, hx - 4, hy + R * 0.34); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    for (const sgn of [-1, 1]) { g.beginPath(); g.ellipse(hx + sgn * R * 0.6, hy + R * 0.32, R * 0.16, R * 0.09, 0, 0, TAU); g.fillStyle = 'rgba(214,96,80,0.35)'; g.fill(); }
    const m = talk(t, pid), mx = hx, my = hy + R * 0.58;
    if (m > 0.05) { g.beginPath(); g.ellipse(mx, my, R * (0.14 + 0.05 * m), R * (0.04 + 0.16 * m), 0, 0, TAU); g.fillStyle = '#5a2626'; g.fill(); g.lineWidth = lw * 0.8; g.strokeStyle = INK; g.stroke(); }
    else { g.beginPath(); g.moveTo(mx - R * 0.14, my + 4); g.quadraticCurveTo(mx, my - 6 + 14 * hope, mx + R * 0.14, my + 4); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }
  }
  const at0 = (pid) => K.pStart(pid), wt0 = (pid, i) => K.wordT(pid, i);

  // ------------------------------------------------------------------ 2. the boy lifted off the sand, half above and half below the water
  function waterSplit(g, t, flowX, horizonY, surfY) {
    // sky and far sea above the surface line; under it, clear green water to a sandy bottom; bits streaming out to sea
    const sky = g.createLinearGradient(0, 0, 0, horizonY); sky.addColorStop(0, '#bfe2e9'); sky.addColorStop(1, '#fbe6c8');
    g.fillStyle = sky; g.fillRect(0, 0, C.W, horizonY);
    g.fillStyle = '#3aa3b4'; g.fillRect(0, horizonY, C.W, surfY - horizonY);
    const uw = g.createLinearGradient(0, surfY, 0, C.H); uw.addColorStop(0, '#4cb7b3'); uw.addColorStop(1, '#2f8e9c');
    g.fillStyle = uw; g.fillRect(0, surfY, C.W, C.H - surfY);
    for (let k = 0; k < 40; k++) {                                                // suspended bits, all moving out to sea (right)
      const r = C.mulberry32(k * 17 + 3), y = surfY + 40 + r() * (C.H - surfY - 80), sp = 120 + r() * 160, x = ((r() * 1400 + flowX(t) * sp / 140) % 1300) - 110;
      g.fillStyle = `rgba(230,250,245,${0.25 + 0.35 * r()})`; g.beginPath(); g.ellipse(x, y, 4 + 7 * r(), 3 + 3 * r(), 0, 0, TAU); g.fill();
    }
  }
  function surface(g, t, surfY, flowX) {
    // the water's surface seen edge-on: a bright line with small waves travelling out
    g.beginPath(); for (let x = -10; x <= C.W + 10; x += 10) { const y = surfY + 7 * sin(x * 0.018 - flowX(t) * 0.02) + 4 * sin(x * 0.041 + t * 2); x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.lineWidth = 10; g.strokeStyle = 'rgba(251,255,253,0.95)'; g.stroke();
  }
  function boy(g, t, S) {
    const pid = 'n06', t0 = S.c1, dur = S.c2 - S.c1, p = clamp((t - t0) / dur);
    const flowX = (tt) => (tt - t0) * 170;                                         // the current, out to sea, to the right
    const horizonY = 640, surfY = 1060;
    waterSplit(g, t, flowX, horizonY, surfY);
    // the far beach on the left, small, and a breaking line out to sea on the right
    g.fillStyle = '#f2d5a1'; g.beginPath(); g.moveTo(-10, horizonY + 120); g.lineTo(250 - 60 * p, horizonY + 120); g.lineTo(180 - 60 * p, horizonY + 170); g.lineTo(-10, horizonY + 170); g.closePath(); g.fill();
    // the sandy bottom sloping down to the right (deeper out to sea)
    g.beginPath(); g.moveTo(-10, 1640); g.bezierCurveTo(300, 1660, 700, 1760, C.W + 10, 1880); g.lineTo(C.W + 10, C.H + 10); g.lineTo(-10, C.H + 10); g.closePath(); g.fillStyle = '#d6b783'; g.fill();
    // the boy: he grabs the ball, his feet leave the sand, and he slides right and up a little, tipping back
    const lift = ramp(t, t0 + 0.25, t0 + 1.0), slide = Math.min(170, 120 * ramp(t, t0 + 0.35, t0 + dur) + 40 * Math.max(0, t - t0 - 0.35) ** 1.4);   // the ball stays inside the safe line
    const bx = 470 + slide, by = 1080 - 70 * lift, tilt = -0.2 * lift;
    g.save(); g.translate(bx, by); g.rotate(tilt);
    const lw = 6, skin = '#9a6643', skinSh = '#855636';
    // legs under the water, kicking for a sand that isn't there
    const kick = sin(t * 9) * 0.25 * lift;
    for (const [sgn, ph] of [[-1, 0], [1, 1.6]]) {
      const hip = [sgn * 40, 260], knee = [sgn * 50 + 40 * sin(t * 8 + ph) * lift, 430 - 40 * lift], foot = [sgn * 40 + 70 * lift + 30 * sin(t * 8 + ph + 0.8) * lift, 600 - 120 * lift + 30 * kick];
      arm(g, hip, knee, foot, 40, 30, sgn < 0 ? skinSh : skin, lw);
    }
    smooth(g, [[-95, 200], [95, 200], [100, 330], [-100, 330]]); fillStroke(g, '#47505e', lw);
    // his vest
    smooth(g, [[-90, -90], [90, -90], [110, 60], [100, 230], [-100, 230], [-110, 60]]); fillStroke(g, '#8fd0f0', lw);
    // arms round the ball, out in front (to the right)
    const ballX = lerp(250, 130, ramp(t, t0, t0 + 0.6)), ballY = lerp(-30, 10, ramp(t, t0, t0 + 0.6));
    arm(g, [-70, -60], [60, 40], [ballX - 70, ballY + 60], 34, 28, skinSh, lw);
    F.ball(g, ballX, ballY, 92, t * 0.8, lw);
    arm(g, [70, -60], [170, 20], [ballX + 10, ballY - 70], 34, 28, skin, lw);
    hand(g, [ballX + 10, ballY - 70], -1.2, 40, skin, lw, 0, 1);
    // his head, in profile looking right (out to sea), scared
    const hx = 30, hy = -200, R = 105;
    g.beginPath(); g.ellipse(hx - R * 0.05, hy + R * 0.1, R * 0.18, R * 0.25, 0, 0, TAU); fillStroke(g, skinSh, lw);
    const prof = [[hx - R * 0.9, hy - R * 0.2], [hx - R * 0.55, hy - R * 0.95], [hx + R * 0.35, hy - R * 1.02], [hx + R * 0.88, hy - R * 0.55], [hx + R * 0.98, hy - R * 0.05], [hx + R * 1.16, hy + R * 0.2], [hx + R * 0.95, hy + R * 0.38], [hx + R * 0.92, hy + R * 0.62], [hx + R * 0.55, hy + R * 0.92], [hx - R * 0.15, hy + R * 0.95], [hx - R * 0.75, hy + R * 0.55]];
    smooth(g, prof); fillStroke(g, skin, lw);
    g.save(); smooth(g, prof); g.clip();
    smooth(g, [[hx - R * 1.1, hy + R * 0.6], [hx - R * 1.0, hy - R * 1.2], [hx + R * 0.9, hy - R * 1.2], [hx + R * 0.85, hy - R * 0.55], [hx + R * 0.3, hy - R * 0.62], [hx - R * 0.15, hy - R * 0.3], [hx - R * 0.45, hy + R * 0.2], [hx - R * 0.6, hy + R * 0.6]]);
    g.fillStyle = HAIR; g.fill(); g.restore();
    smooth(g, prof); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    eye(g, hx + R * 0.58, hy - R * 0.08, R * 0.13, R * 0.2, 0.6, -0.1, lw * 0.7);
    g.beginPath(); g.moveTo(hx + R * 0.42, hy - R * 0.42); g.lineTo(hx + R * 0.72, hy - R * 0.48); g.lineWidth = 11; g.lineCap = 'round'; g.strokeStyle = HAIR; g.stroke();
    g.beginPath(); g.ellipse(hx + R * 0.84, hy + R * 0.58, R * 0.1, R * 0.14, 0, 0, TAU); g.fillStyle = '#5a2626'; g.fill(); g.lineWidth = lw * 0.7; g.strokeStyle = INK; g.stroke();
    g.restore();
    // the water's surface over him (his body below it is seen through the water)
    g.save(); g.fillStyle = 'rgba(76,183,179,0.35)'; g.fillRect(0, surfY + 8, C.W, C.H - surfY); g.restore();
    surface(g, t, surfY, flowX);
  }

  // ------------------------------------------------------------------ 3. the dad swims for the beach with the boy on his back, and goes nowhere
  function dad(g, t, S) {
    if (t < S.c2b) return reach(g, t, S);
    const t0 = S.c2b, dur = S.whistle - S.c2b;
    const flowX = (tt) => (tt - t0) * 150;
    const horizonY = 600, surfY = 1020;
    waterSplit(g, t, flowX, horizonY, surfY);
    // the beach ahead of them on the left, and the mum at the water's edge with her arms up: the same size the whole time
    g.fillStyle = '#f2d5a1'; g.beginPath(); g.moveTo(-10, horizonY + 70); g.lineTo(330, horizonY + 70); g.lineTo(270, horizonY + 120); g.lineTo(-10, horizonY + 120); g.closePath(); g.fill();
    F.draw(g, 175, horizonY + 104, 62, 'mum', { facing: 'front', hands: { l: [-0.42, 1.75 + 0.1 * sin(t * 4.5)], r: [0.42, 1.75 + 0.1 * sin(t * 4.5 + 1.3)] }, lw: 2.4 });
    // strokes per second fall from 0.95 to 0.5 as he tires; the phase is the integral of that rate, so the arm never stalls
    const r0 = 0.95, r1 = 0.5, ta = t0 + 0.8, L = Math.max(0.5, dur - 0.8), Fi = (x) => x ** 4 * (2.5 - 3 * x + x * x);
    const xx = clamp((t - ta) / L);
    const ph = TAU * (0.35 + r0 * (t - t0) - (r0 - r1) * (L * Fi(xx) + Math.max(0, t - ta - L)));
    const bob = 9 * sin(ph * 2), bx = 600, by = surfY + bob, lw = 6;
    const back = 1.12 - 0.26 * mj((t - t0) / dur);                                // a slow pull back over the whole shot
    g.save(); g.translate(bx, surfY); g.scale(back, back); g.translate(-bx, -surfY);
    const skin = '#87573a', skinSh = '#744a31', wet = '#cfd9dc';
    // under the water: his body and kicking legs, the boy's legs
    g.save(); g.globalAlpha = 0.55;
    arm(g, [bx + 40, by + 70], [bx + 260, by + 110 + 25 * sin(ph * 3)], [bx + 440, by + 120 + 45 * sin(ph * 3 + 0.6)], 50, 36, '#7d8590', lw);
    arm(g, [bx + 40, by + 90], [bx + 250, by + 150 + 25 * sin(ph * 3 + 2)], [bx + 430, by + 170 + 45 * sin(ph * 3 + 2.6)], 50, 36, '#6c747f', lw);
    smooth(g, [[bx - 140, by + 10], [bx + 80, by + 20], [bx + 90, by + 120], [bx - 120, by + 110]]); fillStroke(g, wet, lw);
    arm(g, [bx + 150, by + 10], [bx + 270, by + 60], [bx + 370, by + 40], 34, 26, '#9a6643', lw);
    g.restore();
    // his arm: out of the water behind him, over his head, in toward the beach (drawn behind his head, so it never crosses his face);
    // then the pull under the water, seen through it
    const cyc = ((ph / TAU) % 1 + 1) % 1, sh = [bx - 100, by - 30];
    const qb = (a, b, c, u) => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];
    let entry = 0;
    if (cyc < 0.48) {
      const u = mj(cyc / 0.48), hnd = qb([bx + 10, by + 5], [bx - 150, by - 640], [bx - 470, by + 6], u);
      const elb = [lerp(sh[0], hnd[0], 0.5) + 40, Math.min(sh[1], hnd[1]) - 40 * Math.sin(Math.PI * u) + 20];
      arm(g, sh, elb, hnd, 40, 32, skinSh, lw); hand(g, hnd, Math.atan2(hnd[1] - elb[1], hnd[0] - elb[0]), 46, skinSh, lw, 0, 1);
      entry = Math.exp(-((cyc - 0.46) ** 2) / 0.002);
    } else {
      const u = (cyc - 0.48) / 0.52, hnd = [lerp(bx - 440, bx - 10, u), by + 70 + 30 * sin(Math.PI * u)];
      g.save(); g.globalAlpha = 0.5; arm(g, sh, [(sh[0] + hnd[0]) / 2, by + 60], hnd, 40, 32, skinSh, lw); g.restore();
    }
    // the boy on his back, holding on round his neck, the ball squeezed under one arm, looking at us, scared
    F.ball(g, bx + 175, by - 60, 74, 0.4 + 0.1 * sin(t * 2), lw);
    smooth(g, [[bx + 30, by - 120], [bx + 160, by - 130], [bx + 170, by - 10], [bx + 30, by - 5]]); fillStroke(g, '#8fd0f0', lw);
    F.head(g, bx + 95, by - 205, 72, F.CAST.boy, { facing: 'front', look: -0.25, mouth: 0.35, brow: -1, features: 1 }, lw);
    arm(g, [bx + 50, by - 110], [bx - 30, by - 95], [bx - 95, by - 70], 28, 22, '#9a6643', lw);
    // his wet shirt: just the top of his back and a collar above the water, the cloth dark with water
    smooth(g, [[bx - 140, by - 22], [bx - 60, by - 44], [bx + 70, by - 40], [bx + 90, by + 8], [bx - 130, by + 10]]); fillStroke(g, wet, lw);
    g.beginPath(); g.moveTo(bx - 128, by - 20); g.quadraticCurveTo(bx - 104, by - 2, bx - 80, by - 26); g.lineWidth = lw * 0.8; g.strokeStyle = 'rgba(29,44,55,0.55)'; g.stroke();
    // his head, in profile to the beach (left), gasping on every stroke
    const gasp = 0.3 + 0.7 * Math.max(0, sin(ph + 0.6));
    profile(g, bx - 200, by - 95 + 6 * sin(ph), 84, -1, skin, { mouth: gasp, brow: -1, moustache: 1, skinSh }, lw);
    // a splash where his hand goes in
    g.fillStyle = '#fbfffd'; for (let k = 0; k < 5; k++) { const sp = entry; g.beginPath(); g.ellipse(bx - 500 + k * 24, surfY - 20 * sp - 10 * (k % 2) * sp, 12 * sp + 2, 8 * sp + 1.5, 0, 0, TAU); g.fill(); }
    g.restore();
    g.save(); g.fillStyle = 'rgba(76,183,179,0.25)'; g.fillRect(0, surfY + 8, C.W, C.H - surfY); g.restore();
    surface(g, t, surfY, flowX);
    // foam bits on the surface streaming past them, out to sea (right): the water is moving, they aren't
    g.fillStyle = 'rgba(251,255,253,0.9)';
    for (let k = 0; k < 9; k++) { const r = C.mulberry32(k * 5 + 1), x = ((r() * 1200 + (t - t0) * (190 + 40 * r())) % 1250) - 80, y = surfY - 4 + 8 * r(); g.beginPath(); g.ellipse(x, y, 16 + 14 * r(), 5, 0, 0, TAU); g.fill(); }
  }

  // "His dad goes straight in, grabs him": close on the boy, out of his depth with the ball; his dad swims in from the left and takes hold
  function reach(g, t, S) {
    const t0 = S.c2, t1 = S.c2b, k = clamp((t - t0) / (t1 - t0));
    const flowX = (tt) => (tt - t0) * 170;
    const horizonY = 560, surfY = 1060;
    waterSplit(g, t, flowX, horizonY, surfY);
    g.fillStyle = '#f2d5a1'; g.beginPath(); g.moveTo(-10, horizonY + 60); g.lineTo(260, horizonY + 60); g.lineTo(210, horizonY + 100); g.lineTo(-10, horizonY + 100); g.closePath(); g.fill();
    const lw = 6, bob = 8 * sin(t * 3.1);
    // the boy, drifting right with the ball, looking back for his dad
    const kx = 700 + 40 * k, ky = surfY + bob;
    g.save(); g.globalAlpha = 0.5; arm(g, [kx - 20, ky + 60], [kx + 10, ky + 200], [kx - 30, ky + 330], 34, 28, '#855636', lw); arm(g, [kx + 30, ky + 60], [kx + 70, ky + 190], [kx + 50, ky + 320], 34, 28, '#855636', lw); g.restore();
    smooth(g, [[kx - 80, ky - 70], [kx + 80, ky - 75], [kx + 90, ky + 30], [kx - 85, ky + 30]]); fillStroke(g, '#8fd0f0', lw);
    F.ball(g, kx + 95, ky - 40, 82, 0.6 + 0.2 * sin(t), lw);
    arm(g, [kx + 40, ky - 50], [kx + 110, ky - 10], [kx + 150, ky - 60], 28, 22, '#9a6643', lw);
    profile(g, kx - 10, ky - 160, 82, -1, '#9a6643', { mouth: 0.55, brow: -1, skinSh: '#855636' }, lw);
    // his dad: in from the left, swimming hard toward him, then a hand on his shoulder
    const dk = mj(clamp(k / 0.85)), dx = lerp(-220, kx - 330, dk), dy = surfY + 6 * sin(t * 6);
    const sw = TAU * (t - t0) * 1.5, skin = '#87573a', skinSh = '#744a31';
    smooth(g, [[dx - 120, dy - 20], [dx + 40, dy - 38], [dx + 130, dy - 26], [dx + 120, dy + 10], [dx - 110, dy + 10]]); fillStroke(g, '#cfd9dc', lw);
    const grabK = clamp((k - 0.8) / 0.2);
    if (grabK <= 0) {                                                           // stroking toward his son (the near arm over the water)
      const u = ((sw / TAU) % 1 + 1) % 1, up = Math.sin(Math.PI * Math.min(1, u / 0.55));
      const hnd = u < 0.55 ? [dx + 40 + 220 * (u / 0.55), dy - 40 - 230 * up] : [dx + 240 - 260 * ((u - 0.55) / 0.45), dy + 60];
      if (u < 0.55) { arm(g, [dx + 60, dy - 26], [dx + 120 + 40 * up, dy - 120 * up - 20], hnd, 40, 32, skin, lw); hand(g, hnd, -0.4, 44, skin, lw, 0, 1); }
    } else {                                                                    // his hand on the boy's shoulder
      const tgt = [kx - 60, ky - 80], hnd = [lerp(dx + 220, tgt[0], mj(grabK)), lerp(dy - 60, tgt[1], mj(grabK))];
      arm(g, [dx + 60, dy - 26], [(dx + 60 + hnd[0]) / 2, Math.min(dy - 26, hnd[1]) - 50], hnd, 40, 32, skin, lw); hand(g, hnd, 0.3, 46, skin, lw, 0, 1);
    }
    profile(g, dx + 40, dy - 100, 86, 1, skin, { mouth: 0.6, brow: -1, moustache: 1, skinSh }, lw);
    g.save(); g.fillStyle = 'rgba(76,183,179,0.25)'; g.fillRect(0, surfY + 8, C.W, C.H - surfY); g.restore();
    surface(g, t, surfY, flowX);
    g.fillStyle = 'rgba(251,255,253,0.9)';
    for (let q = 0; q < 6; q++) { g.beginPath(); g.ellipse(dx - 60 + q * 30, surfY - 10 - 12 * Math.abs(sin(sw + q)), 14, 6, 0, 0, TAU); g.fill(); }
  }

  window.CU = { brother, boy, dad };
})();
