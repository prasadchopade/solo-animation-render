// film/people.js: reel 70's people, flat colour with one steady ink line. All new for this reel.
// FIG.draw(g, X, Y, s, who, pose): a person standing at screen (X, Y) (the feet), s px per metre, posed by targets:
//   pose.facing 'front' | 'back' · pose.hands {l: [u, v], r: [u, v]} hand targets in metres from the feet (u right, v up)
//   pose.feet {l: [u, v], r: [u, v]} · pose.lean (rad, + leans to screen-right) · pose.look (-1..1, head turned to screen-left/right)
//   pose.mouth 0..1 · pose.brow (-1 worried .. 1 surprised) · pose.wade: water depth at the feet (m): drawn above the surface only
// Arms and legs are two bones solved to their targets (an elbow never stretches), each one smooth stroke with the sleeve over it.
// A pure function of its arguments.
(() => {
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const INK = '#1d2c37', HAIR = '#1b1410';
  const CAST = {
    bro:   { h: 1.12, kid: 1, skin: '#b9804f', top: '#ffc83d', bottom: '#2c3e6b', hair: 'cowlick', sleeve: 0.45 },
    boy:   { h: 1.22, kid: 1, skin: '#9a6643', top: '#8fd0f0', bottom: '#47505e', hair: 'short', sleeve: 0 },
    dad:   { h: 1.74, skin: '#87573a', top: '#f3efe6', bottom: '#7d8590', hair: 'short', sleeve: 0.45, long: 0.78 },
    mum:   { h: 1.6, skin: '#b47b52', top: '#8d5bb5', bottom: '#ece4d6', hair: 'braid', sleeve: 0.7, kurta: 1, scarf: '#f28fb1', long: 1 },
    guard: { h: 1.68, skin: '#c48a5b', top: '#e23a2b', bottom: '#20262e', hair: 'pony', sleeve: 0.45 },
    you:   { h: 1.62, skin: '#a46c45', top: '#2f9c8f', bottom: '#3a3f4a', hair: 'short', sleeve: 0.5 },
    thief: { h: 1.7, skin: '#a06a45', top: '#c98a3e', bottom: '#4a3d33', hair: 'cap', sleeve: 0.5, long: 1 },
    extra1:{ h: 1.66, skin: '#9d6a47', top: '#f2a65a', bottom: '#3a4a5a', hair: 'short', sleeve: 0.45, long: 1 },
    extra2:{ h: 1.58, skin: '#c08a60', top: '#5fa8d3', bottom: '#f3efe6', hair: 'bun', sleeve: 0.6, long: 1 },
    kid2:  { h: 1.1, kid: 1, skin: '#8f5f3f', top: '#f06b5c', bottom: '#2c3e6b', hair: 'short', sleeve: 0.4 },
  };
  const lwFor = (s) => clamp(s * 0.016, 1.4, 5.5);

  // two-bone reach: from shoulder (or hip) a toward target b, bones L1, L2; bend: +1 elbow to the right of a→b, -1 to the left
  function ik(ax, ay, bx, by, L1, L2, bend) {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
    const maxD = (L1 + L2) * 0.995;
    if (d > maxD) { bx = ax + dx / d * maxD; by = ay + dy / d * maxD; dx = bx - ax; dy = by - ay; d = maxD; }
    d = Math.max(d, Math.abs(L1 - L2) + 1e-3);
    const a = Math.atan2(dy, dx), c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), off = Math.acos(c) * bend;
    return { ex: ax + cos(a + off) * L1, ey: ay + sin(a + off) * L1, hx: bx, hy: by };
  }
  // a limb as two straight bones with a rounded joint (shoulder → elbow → wrist, hip → knee → ankle): it never bends
  // anywhere but the joint, and the bones keep their length (the caller solves them with ik)
  function limb(g, pts, w0, w1, color, lw) {
    const [[ax, ay], [ex, ey], [hx, hy]] = pts, wm = (w0 + w1) / 2;
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const pass of [0, 1]) {
      const segs = [[ax, ay, ex, ey, (w0 + wm) / 2], [ex, ey, hx, hy, (wm + w1) / 2]];
      for (const [x0, y0, x1, y1, w] of segs) {
        g.strokeStyle = pass ? color : INK; g.lineWidth = pass ? w : w + 2 * lw;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      }
    }
  }
  function blob(g, x, y, rx, ry, fill, lw, rot = 0) {
    g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, TAU);
    g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }
  }
  function shape(g, pts, fill, lw, close = true) {
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath();
    g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); }
  }
  function rounded(g, pts, fill, lw, r = 0.5) {   // a closed shape with its corners rounded (quadratic through each midpoint)
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    g.beginPath();
    const m0 = mid(pts[n - 1], pts[0]); g.moveTo(...m0);
    for (let i = 0; i < n; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % n]); g.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
    g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); }
  }

  // ------------------------------------------------------------------ the head
  // look: -1 (turned to screen-left) .. 0 (straight at us, or straight away for a back view) .. 1 (screen-right)
  function head(g, x, y, r, c, o, lw) {
    const back = o.facing === 'back', look = clamp(o.look || 0, -1, 1), detail = r > 9;
    // turning a back view toward us shows the face from the side it turns to; |look| past 0.35 the face is in view
    const showFace = !back || Math.abs(look) > 0.35;
    const fk = back ? clamp((Math.abs(look) - 0.35) / 0.45) : 1;              // how much face shows on a turned back view
    const side = back ? Math.sign(look || 1) : look;                          // where the face points (screen x), -1..1
    // ears (behind the head shape)
    const earX = back ? 0.95 : 0.93;
    for (const sgn of [-1, 1]) {
      const ex = x + sgn * r * earX * (1 - 0.35 * Math.abs(side) * (sgn === Math.sign(side) ? 1 : 0)) - side * r * 0.12;
      if (back && fk > 0.5 && sgn === Math.sign(side)) continue;
      blob(g, ex, y + r * 0.08, r * 0.2, r * 0.27, c.skin, lw);
    }
    // the hair at the back (a long braid or ponytail hangs behind)
    if (c.hair === 'braid' && !back) { /* drawn over the shoulder in body() */ }
    if (c.hair === 'pony') {
      const px = x - side * r * 0.95 * (back ? 0 : 1), py = y - r * 0.1;
      if (back) { shape(g, [[x - r * 0.25, y - r * 0.2], [x + r * 0.25, y - r * 0.2], [x + r * 0.18, y + r * 1.25], [x - r * 0.12, y + r * 1.3]], HAIR, lw); }
      else blob(g, px - side * r * 0.15, py + r * 0.4, r * 0.32, r * 0.55, HAIR, lw, -side * 0.4);
    }
    // the head
    blob(g, x, y, r, r * 1.04, c.skin, lw);
    // hair
    g.save(); g.beginPath(); g.ellipse(x, y, r, r * 1.04, 0, 0, TAU); g.clip();
    if (c.hair === 'cap') {
      blob(g, x, y - r * 0.38, r * 1.08, r * 0.78, '#7a1f2b', 0);
    } else if (back && fk < 0.5) {
      blob(g, x, y - r * 0.05, r * 1.12, r * 1.06, HAIR, 0);
    } else {
      const fringe = c.kid ? 0.2 : 0.3;
      g.fillStyle = HAIR; g.beginPath();
      g.ellipse(x - side * r * 0.32, y - r * (0.62 - fringe * 0.2), r * 1.15, r * (0.56 + fringe * 0.25), -side * 0.25, 0, TAU); g.fill();
      if (back) { g.beginPath(); g.ellipse(x - side * r * 0.6, y, r * 0.95, r * 1.1, 0, 0, TAU); g.fill(); }
    }
    g.restore();
    // outline over the hair
    g.beginPath(); g.ellipse(x, y, r, r * 1.04, 0, 0, TAU); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    if (c.hair === 'cowlick') { g.beginPath(); g.moveTo(x - r * 0.05, y - r * 0.98); g.quadraticCurveTo(x + r * 0.15, y - r * 1.45, x + r * 0.42, y - r * 1.18); g.lineWidth = lw * 1.8; g.strokeStyle = HAIR; g.stroke(); }
    if (c.hair === 'cap') {                                                     // the brim, wider than his head, so it reads as a cap and never a skullcap
      const bx = x + side * r * 0.35;
      g.beginPath(); g.ellipse(bx + side * r * 0.25, y - r * 0.28, r * 1.18, r * 0.24, 0, 0, TAU); g.fillStyle = '#5e1520'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    }
    if (c.hair === 'bun') blob(g, x, y - r * 1.05, r * 0.36, r * 0.3, HAIR, lw);
    if (!showFace || !detail && !(o.features)) {
      if (showFace && r > 4) {                                                  // a tiny face: two dots
        g.fillStyle = INK;
        for (const sgn of [-1, 1]) { g.beginPath(); g.arc(x + side * r * 0.35 + sgn * r * 0.32, y + r * 0.05, Math.max(0.8, r * 0.1), 0, TAU); g.fill(); }
      }
      return;
    }
    // the face, centred where it points
    const fx = x + side * r * 0.42, fy = y + r * 0.08, k = back ? fk : 1, eye = r * (c.kid ? 0.13 : 0.1);
    g.save(); g.globalAlpha = k;
    const brow = o.brow || 0;
    for (const sgn of [-1, 1]) {
      const ex = fx + sgn * r * 0.33 * (1 - 0.45 * Math.abs(side)) - side * r * 0.05;
      if (Math.abs(side) > 0.75 && sgn === -Math.sign(side)) continue;     // near profile: the far eye is hidden
      if (r > 30) {                                                         // a big face: white eyes with a dark pupil, so they read as eyes
        blob(g, ex, fy - r * 0.02, eye * 1.35, eye * 1.55, '#fffdf8', Math.max(1, lw * 0.7));
        blob(g, ex + side * eye * 0.35, fy - r * 0.02, eye * 0.75, eye * 0.9, INK, 0);
        blob(g, ex + side * eye * 0.35 + eye * 0.25, fy - r * 0.02 - eye * 0.3, eye * 0.25, eye * 0.25, '#ffffff', 0);
      } else {
        blob(g, ex, fy - r * 0.02, eye * 0.95, eye * 1.15, INK, 0);
        if (r > 18) blob(g, ex + eye * 0.3, fy - r * 0.02 - eye * 0.35, eye * 0.32, eye * 0.32, '#ffffff', 0);
      }
      // brows: up for surprise, inner ends up for worry
      g.beginPath(); const by = fy - r * (0.3 + 0.08 * Math.max(0, brow)), inner = brow < 0 ? -brow * r * 0.1 : 0;
      g.moveTo(ex - r * 0.14, by + (sgn > 0 ? inner : 0) * 0 + (sgn < 0 ? 0 : 0)); g.lineTo(ex + r * 0.14, by - (sgn < 0 ? inner : 0) + (sgn > 0 ? 0 : 0));
      if (sgn > 0) { g.moveTo(ex - r * 0.14, by - inner); g.lineTo(ex + r * 0.14, by); }
      g.lineWidth = Math.max(1.2, r * 0.07); g.strokeStyle = HAIR; g.lineCap = 'round'; g.stroke();
    }
    // nose: a small curve toward where the face points
    g.beginPath(); g.moveTo(fx + side * r * 0.08, fy + r * 0.1); g.quadraticCurveTo(fx + side * r * 0.22, fy + r * 0.24, fx + side * r * 0.04, fy + r * 0.28);
    g.lineWidth = Math.max(1, r * 0.05); g.strokeStyle = INK; g.stroke();
    // mouth: a line, or open (dark) when speaking or gasping
    const m = clamp(o.mouth || 0), mx = fx + side * r * 0.04, my = fy + r * 0.47;
    if (m > 0.08) { blob(g, mx, my, r * (0.16 + 0.06 * m), r * (0.05 + 0.16 * m), '#5a2626', Math.max(1, r * 0.05)); }
    else { g.beginPath(); g.moveTo(mx - r * 0.16, my); g.quadraticCurveTo(mx, my + r * (o.smile ?? 0.06), mx + r * 0.16, my); g.lineWidth = Math.max(1, r * 0.06); g.strokeStyle = INK; g.stroke(); }
    if (o.mole) blob(g, fx + r * 0.5, fy + r * 0.3, r * 0.06, r * 0.06, '#3a2418', 0);   // his left cheek: the screen's right when he faces us
    g.restore();
  }

  // ------------------------------------------------------------------ the body
  function draw(g, X, Y, s, who, pose = {}) {
    const c = CAST[who], H = c.h, kid = !!c.kid, lw = pose.lw ?? lwFor(s);
    const facing = pose.facing || 'front', back = facing === 'back', sideV = facing === 'left' ? -1 : facing === 'right' ? 1 : 0;
    const P = (u, v) => [X + u * s, Y - v * s];
    const lean = pose.lean || 0, r = (kid ? 0.095 : 0.07) * H;
    const hipV = (kid ? 0.47 : 0.52) * H, shV = H - 2 * r - (kid ? 0.03 : 0.05) * H;
    const shW = (kid ? 0.115 : 0.135) * H * (sideV ? 0.42 : 1), hipW = (kid ? 0.09 : 0.1) * H * (sideV ? 0.55 : 1);
    const tilt = (v) => lean * (v - hipV);                                   // the trunk leans about the hips
    const sh = { l: [-shW + tilt(shV), shV], r: [shW + tilt(shV), shV] };
    const hp = { l: [-hipW * 0.6, hipV], r: [hipW * 0.6, hipV] };
    const legL = hipV * 0.5;                                               // standing, the legs are straight; a lifted foot bends the knee
    const waterV = pose.wade || 0;                                          // the water's surface, metres above the feet
    g.save();
    if (waterV > 0) { g.beginPath(); g.rect(-5000, -5000, 10000, Y - waterV * s + 5000); g.clip(); }

    // legs (behind the trunk), feet planted where asked
    const feet = pose.feet || { l: [-hipW * 0.7, 0], r: [hipW * 0.7, 0] };
    for (const side of ['l', 'r']) {
      const [hu, hv] = hp[side], [fu, fv] = feet[side];
      const j = ik(...P(hu, hv), ...P(fu, fv), legL * s, legL * s, side === 'l' ? 1 : -1);
      const covered = c.long || c.kurta;                                     // trousers or leggings: the leg is the cloth
      const wk = covered ? 1.4 : 1;
      limb(g, [P(hu, hv), [j.ex, j.ey], [j.hx, j.hy]], (kid ? 0.085 : 0.1) * H * s * 0.62 * wk, (kid ? 0.07 : 0.075) * H * s * 0.62 * wk, covered ? c.bottom : c.skin, lw);
      blob(g, j.hx + (side === 'l' ? -1 : 1) * 0.02 * H * s, j.hy, 0.06 * H * s, 0.03 * H * s, c.skin, lw);
    }
    // shorts or trousers over the legs
    const legEnd = c.long ? hipV * (1 - c.long * 0.92) : hipV * 0.55;
    if (!c.kurta && !c.long) {
      for (const side of ['l', 'r']) {
        const [hu] = hp[side], [fu] = feet[side], ku = lerp(hu, fu, (hipV - legEnd) / hipV);
        shape(g, [P(hu - hipW * 0.55, hipV + 0.02), P(hu + hipW * 0.55, hipV + 0.02), P(ku + hipW * 0.5, legEnd), P(ku - hipW * 0.5, legEnd)], c.bottom, lw);
      }
    }
    // which arms go behind the trunk: both (armsBehind), or one (pose.behind = { l: 1 } / { r: 1 }, e.g. the far arm in profile)
    const behindOf = (side) => !!(pose.armsBehind || (pose.behind && pose.behind[side]));
    const drawArms = (sides) => {
    // arms, solved to the hands
    const hands = pose.hands || { l: [-shW - 0.06 * H, hipV - 0.04 * H], r: [shW + 0.06 * H, hipV - 0.04 * H] };
    const armL = (kid ? 0.2 : 0.18) * H;
    // a front or back view: the arm in depth. The elbow lies on the circle the two bones allow, turned toward a point
    // behind the shoulder and a little out and down; the picture shows its projection, so the bones foreshorten as the
    // hand comes near the shoulder, the elbow never points in at the spine, and it moves smoothly as the hand travels
    const ik25 = (su, sv, tu, tv, L, out) => {
      const k0 = H / 1.7;
      let dx = tu - su, dy = tv - sv, dz = 0.12 * k0, d = Math.hypot(dx, dy, dz);
      const maxD = 2 * L * 0.995;
      if (d > maxD) { const q = maxD / d; dx *= q; dy *= q; dz *= q; d = maxD; }
      const n = [dx / d, dy / d, dz / d], r = Math.sqrt(Math.max(0, L * L - d * d / 4)), c = [su + dx / 2, sv + dy / 2, dz / 2];
      let q = [su + out * 0.2 * k0 - c[0], sv - 0.45 * k0 - c[1], -0.3 * k0 - c[2]];
      const qn = q[0] * n[0] + q[1] * n[1] + q[2] * n[2];
      q = [q[0] - qn * n[0], q[1] - qn * n[1], q[2] - qn * n[2]];
      const ql = Math.hypot(q[0], q[1], q[2]) || 1;
      const [ex, ey] = P(c[0] + r * q[0] / ql, c[1] + r * q[1] / ql), [hx, hy] = P(su + dx, sv + dy);
      return { ex, ey, hx, hy };
    };
    for (const side of sides) {
      const [su, sv] = sh[side], [tu, tv] = hands[side];
      const set = pose.bend && pose.bend[side];
      const j = set == null && !sideV ? ik25(su, sv, tu, tv, armL, side === 'l' ? -1 : 1)
        : ik(...P(su, sv), ...P(tu, tv), armL * s, armL * s, set ?? (side === 'l' ? -1 : 1));
      limb(g, [P(su, sv), [j.ex, j.ey], [j.hx, j.hy]], 0.07 * H * s * (kid ? 0.95 : 0.85), 0.055 * H * s * (kid ? 0.95 : 0.85), c.skin, lw);
      if (c.sleeve) {                                                       // the sleeve over the top of the arm
        const sx = lerp(P(su, sv)[0], j.ex, c.sleeve), sy = lerp(P(su, sv)[1], j.ey, c.sleeve);
        limb(g, [P(su, sv), [lerp(P(su, sv)[0], sx, 0.5), lerp(P(su, sv)[1], sy, 0.5)], [sx, sy]], 0.095 * H * s, 0.085 * H * s, c.top, lw);
      }
      if (!(pose.hideHand && pose.hideHand[side])) blob(g, j.hx, j.hy, 0.042 * H * s * (kid ? 1.15 : 1), 0.048 * H * s * (kid ? 1.15 : 1), c.skin, lw);
      if (pose.point === side) {                                            // a pointing finger, out along the forearm
        const ang = Math.atan2(j.hy - j.ey, j.hx - j.ex), fl = 0.07 * H * s;
        g.beginPath(); g.moveTo(j.hx, j.hy); g.lineTo(j.hx + cos(ang) * fl, j.hy + sin(ang) * fl);
        g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 0.03 * H * s + 2 * lw; g.stroke();
        g.strokeStyle = c.skin; g.lineWidth = 0.03 * H * s; g.stroke();
      }
    }
    };
    drawArms(['l', 'r'].filter(behindOf));
    // the trunk: a rounded shirt from the shoulders to the hips (a kurta falls to the knees)
    const hemV = c.kurta ? hipV * 0.45 : hipV - 0.02 * H;
    rounded(g, [P(sh.l[0] - 0.02 * H, sh.l[1] + 0.01 * H), P(sh.r[0] + 0.02 * H, sh.r[1] + 0.01 * H),
      P(hipW + 0.02 * H + tilt(hemV) * 0.3 + (c.kurta ? 0.06 * H : 0), hemV), P(-hipW - 0.02 * H + tilt(hemV) * 0.3 - (c.kurta ? 0.06 * H : 0), hemV)], c.top, lw);
    if (c.scarf) {                                                           // the dupatta over one shoulder
      shape(g, [P(sh.l[0] + 0.02 * H, sh.l[1] + 0.02 * H), P(sh.l[0] + 0.12 * H, sh.l[1] + 0.03 * H), P(0.03 * H + tilt(hipV), hipV + 0.05 * H), P(-0.06 * H + tilt(hipV), hipV - 0.02 * H)], c.scarf, lw);
    }
    drawArms(['l', 'r'].filter((sd) => !behindOf(sd)));
    // the head on top
    const [hx, hy] = P(tilt(H - r) + (pose.headDx || 0), H - r);
    if (c.hair === 'braid' && !back) shape(g, [P(tilt(H - r) - r * 0.9, H - r * 1.2), P(tilt(H - r) - r * 0.4, H - r * 1.2), P(tilt(shV) - shW * 0.6, shV - 0.18 * H), P(tilt(shV) - shW * 0.95, shV - 0.16 * H)], HAIR, lw);
    if (c.hair === 'braid' && back) shape(g, [P(tilt(H) - r * 0.25, H - r), P(tilt(H) + r * 0.25, H - r), P(tilt(shV) + 0.03 * H, shV - 0.2 * H), P(tilt(shV) - 0.03 * H, shV - 0.2 * H)], HAIR, lw);
    head(g, hx, hy, r * s, c, { ...pose, facing: sideV ? 'front' : facing, look: sideV ? sideV * 0.85 : pose.look, mole: who === 'thief' && !back && sideV >= 0 }, lw);
    g.restore();
    if (waterV > 0 && pose.ring !== false) {                                // where the body meets the water: a thin pale ring
      g.save(); g.strokeStyle = 'rgba(251,255,253,0.85)'; g.lineWidth = Math.max(1.2, lw * 0.8);
      g.beginPath(); g.ellipse(X + tilt(waterV) * s, Y - waterV * s, (kid ? 0.16 : 0.2) * H * s, 0.05 * H * s, 0, 0, TAU); g.stroke(); g.restore();
    }
    return { head: [hx, hy], r: r * s };
  }

  // the family's beach ball: red and white, outlined; spin turns its stripes
  function ball(g, x, y, R, spin = 0, lw = 2) {
    R *= 1.22;
    blob(g, x, y, R, R, '#ffffff', 0);
    g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip();
    for (let k = 0; k < 3; k++) {
      const a = spin + k * TAU / 3, w = R * 0.62;
      g.beginPath(); g.ellipse(x + cos(a) * R * 0.45, y + sin(a) * R * 0.1, w * 0.55, R * 1.1, a * 0.3, 0, TAU); g.fillStyle = '#e8392d'; g.fill();
    }
    g.restore();
    g.beginPath(); g.arc(x, y, R, 0, TAU); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    blob(g, x - R * 0.35, y - R * 0.4, R * 0.22, R * 0.14, 'rgba(255,255,255,0.75)', 0, -0.6);
  }

  window.FIG = { CAST, INK, draw, ball, ik, limb, blob, shape, rounded, head, lwFor };
})();
