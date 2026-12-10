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

  // ------------------------------------------------------------------ 1. your brother, looking up at you
  function brother(g, t, S) {
    const pid = 'b01', t0 = at0(pid), p = clamp((t - t0) / Math.max(0.5, K.pEnd(pid) - t0));
    // the sand at your feet, the water's edge behind him, seen from above
    g.fillStyle = '#e9c993'; g.fillRect(0, 0, C.W, C.H);
    const sw = (x) => 520 + 40 * sin(x * 0.006 + t * 0.9) + 18 * sin(x * 0.017 - t * 1.4);
    g.beginPath(); g.moveTo(-10, -10); g.lineTo(C.W + 10, -10); for (let x = C.W + 10; x >= -10; x -= 20) g.lineTo(x, sw(x)); g.closePath(); g.fillStyle = '#7fd3c3'; g.fill();
    g.beginPath(); for (let x = -10; x <= C.W + 10; x += 20) (x < 0 ? g.moveTo(x, sw(x)) : g.lineTo(x, sw(x))); g.lineWidth = 14; g.strokeStyle = '#fbfffd'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(120 + k * 170, sw(120 + k * 170) - 70 - 25 * (k % 2), 60, 14, 0, 0, TAU); g.fill(); }
    // a wave crashes behind him as he starts: he flinches
    const flinch = Math.exp(-((t - t0 + 0.15) ** 2) / 0.02);
    const u = 96, cx = 560 + 10 * sin(t * 3), cy = 1010 - 14 * flinch, lw = 6;
    // his shoulders and T-shirt
    smooth(g, [[cx - 260, 1560], [cx - 210, 1330], [cx - 90, 1250], [cx + 90, 1250], [cx + 210, 1330], [cx + 260, 1560], [cx + 240, 2000], [cx - 240, 2000]]);
    fillStroke(g, '#ffc83d', lw);
    smooth(g, [[cx - 70, 1250], [cx + 70, 1250], [cx + 40, 1300], [cx - 40, 1300]]); fillStroke(g, '#a36d42', lw);
    // his pointing arm, up and away to the sea (off the top right), coming up as he asks
    const pk = ramp(t, wt0(pid, 4) - 0.25, wt0(pid, 4) + 0.15);
    const shL = [cx + 200, 1330], el = [lerp(cx + 300, cx + 330, pk), lerp(1460, 1120, pk)], wr = [lerp(cx + 300, cx + 420, pk), lerp(1560, 880, pk)];
    arm(g, shL, el, wr, 44, 34, '#b9804f', lw);
    smooth(g, [[cx + 140, 1290], [cx + 255, 1320], [lerp(cx + 290, cx + 300, pk), lerp(1420, 1260, pk)], [lerp(cx + 215, cx + 255, pk), lerp(1440, 1290, pk)]]); fillStroke(g, '#ffc83d', lw);
    hand(g, wr, Math.atan2(wr[1] - el[1], wr[0] - el[0]), 62, '#b9804f', lw, pk, -1);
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
    const lift = ramp(t, t0 + 0.25, t0 + 1.0), slide = 160 * ramp(t, t0 + 0.35, t0 + dur) + 60 * Math.max(0, t - t0 - 0.35) ** 1.4;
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
    const t0 = S.c2, dur = S.whistle - S.c2;
    const flowX = (tt) => (tt - t0) * 150;
    const horizonY = 700, surfY = 1010;
    waterSplit(g, t, flowX, horizonY, surfY);
    // the beach ahead of them on the left, and the mum at the water's edge, the same size the whole time
    g.fillStyle = '#f2d5a1'; g.beginPath(); g.moveTo(-10, horizonY + 90); g.lineTo(330, horizonY + 90); g.lineTo(260, horizonY + 150); g.lineTo(-10, horizonY + 150); g.closePath(); g.fill();
    g.save(); g.lineWidth = 3; F.draw(g, 150, horizonY + 120, 60, 'mum', { facing: 'front', hands: { l: [-0.45, 1.75 + 0.1 * sin(t * 7)], r: [0.45, 1.75 + 0.1 * sin(t * 7 + 1)] }, lw: 2.5 }); g.restore();
    // the dad: horizontal, head up, arms stroking (slower and slower), the boy holding on round his neck
    const tired = ramp(t, t0 + 1, t0 + dur), rate = lerp(5.2, 2.6, tired), ph = (t - t0) * rate;
    const bob = 10 * sin(ph * 2), bx = 560, by = surfY + 30 + bob;
    const lw = 6, skin = '#87573a', skinSh = '#744a31';
    g.save(); g.translate(bx, by); g.rotate(-0.12);
    // legs kicking behind him, under the water
    for (const [sgn, o2] of [[-1, 0], [1, 1.7]]) arm(g, [120, 60], [300, 80 + 30 * sin(ph * 3 + o2)], [470, 90 + 60 * sin(ph * 3 + o2 + 0.6)], 46, 34, sgn < 0 ? '#6c747f' : '#7d8590', lw);
    // his white T-shirt body
    smooth(g, [[-160, -40], [150, -10], [170, 90], [-120, 90]]); fillStroke(g, '#f3efe6', lw);
    // the boy on his back: arms round his neck, face scared, the ball squeezed between them
    F.ball(g, 70, -150, 70, 0.4, lw);
    smooth(g, [[-30, -170], [120, -160], [150, -60], [0, -50]]); fillStroke(g, '#8fd0f0', lw);
    arm(g, [10, -150], [-80, -110], [-150, -80], 30, 24, '#9a6643', lw);
    F.head(g, 70, -260, 70, F.CAST.boy, { facing: 'front', look: -0.45, mouth: 0.4, brow: -1, features: 1 }, lw);
    // his arms: the near one sweeps over the water, the far one under it
    const sw = (ph2) => [-160 + 150 * cos(ph2), -40 - 130 * sin(ph2)];
    const a1 = sw(ph * Math.PI), a2 = sw(ph * Math.PI + Math.PI);
    arm(g, [-120, -20], [(-120 + a2[0]) / 2 - 20, (-20 + a2[1]) / 2 + 20], a2, 40, 32, skinSh, lw);
    arm(g, [-110, -40], [(-110 + a1[0]) / 2 - 20, (-40 + a1[1]) / 2 - 20], a1, 42, 34, skin, lw);
    // his head, up, facing the beach (left), gasping
    F.head(g, -210, -110, 92, F.CAST.dad, { facing: 'front', look: -0.85, mouth: 0.35 + 0.45 * Math.abs(sin(ph * Math.PI)), brow: -1, features: 1 }, lw);
    g.restore();
    // splashes where his hands come down
    const sp = Math.max(0, sin(ph * Math.PI)), sx = bx - 300;
    g.fillStyle = '#fbfffd'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(sx + k * 30 - 45, surfY - 18 * sp - 8 * k * sp, 14 * sp + 3, 9 * sp + 2, 0, 0, TAU); g.fill(); }
    g.save(); g.fillStyle = 'rgba(76,183,179,0.3)'; g.fillRect(0, surfY + 8, C.W, C.H - surfY); g.restore();
    surface(g, t, surfY, flowX);
  }

  window.CU = { brother, boy, dad };
})();
