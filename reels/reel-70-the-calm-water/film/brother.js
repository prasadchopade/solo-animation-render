// film/brother.js: your little brother, close, from behind (frame 0 and the opening shot), and your hand holding his.
// BRO.draw(g, o): o.x, o.y the centre of his head on screen, o.u px per unit (1 unit = his head's radius, about 10 cm);
//   o.look 0..1: his head turns over his left shoulder toward you (his face shows on the screen's left)
//   o.point 0..1: his left arm comes up and points at o.at = [x, y] (screen);  o.pull [x, y]: where his right hand is held
//   o.mouth 0..1, o.brow -1..1 (worried .. surprised), o.lean (rad), o.bob (px, a little bounce)
// Drawn with smooth Béziers and one ink line, flat colour with one light from the left (shade on his right side).
(() => {
  const { clamp, lerp } = C;
  const F = window.FIG, INK = F.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const SKIN = '#b9804f', SKIN_SH = '#a36d42', HAIR = '#1b1410', TEE = '#ffc83d', TEE_SH = '#f0ae2a', SHORTS = '#2c3e6b';
  const YOU = '#a46c45', YOU_SLEEVE = '#2f9c8f', YOU_SH = '#277f75';

  const path = (g, pts) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); };
  // a smooth closed shape through points (Catmull-Rom → Bézier)
  function smooth(g, pts, closed = true) {
    const n = pts.length, P = (i) => pts[(i + n) % n];
    g.beginPath(); g.moveTo(...P(0));
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = closed ? P(i - 1) : pts[Math.max(0, i - 1)], p1 = P(i), p2 = P(i + 1), p3 = closed ? P(i + 2) : pts[Math.min(n - 1, i + 2)];
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    if (closed) g.closePath();
  }
  function fillStroke(g, fill, lw) { g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); }

  // an arm as one tapered shape from the shoulder through the elbow to the wrist (the sleeve drawn over its top)
  function arm(g, S, E, Wr, w0, w1, color, lw) {
    const seg = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d]; };
    const n1 = seg(S, E), n2 = seg(E, Wr), nE = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2], wE = (w0 + w1) / 2;
    const L = [[S[0] + n1[0] * w0, S[1] + n1[1] * w0], [E[0] + nE[0] * wE, E[1] + nE[1] * wE], [Wr[0] + n2[0] * w1, Wr[1] + n2[1] * w1]];
    const R = [[Wr[0] - n2[0] * w1, Wr[1] - n2[1] * w1], [E[0] - nE[0] * wE, E[1] - nE[1] * wE], [S[0] - n1[0] * w0, S[1] - n1[1] * w0]];
    smooth(g, [...L, ...R]); fillStroke(g, color, lw);
  }
  // a small hand: a rounded palm, a thumb, and (pointing) one finger out along the forearm
  function hand(g, W, dir, size, color, lw, pointing = 0, thumbSide = 1) {
    const ca = cos(dir), sa = sin(dir), T = (u, v) => [W[0] + ca * u * size - sa * v * size, W[1] + sa * u * size + ca * v * size];
    if (pointing > 0.01) {                                                        // the index finger
      smooth(g, [T(0.5, -0.22), T(0.5 + 0.95 * pointing, -0.2), T(0.58 + 0.98 * pointing, -0.05), T(0.5 + 0.92 * pointing, 0.08), T(0.5, 0.06)]);
      fillStroke(g, color, lw);
    }
    smooth(g, [T(-0.1, -0.5), T(0.45, -0.52), T(0.75, -0.2), T(0.72, 0.3), T(0.35, 0.55), T(-0.1, 0.45)]); fillStroke(g, color, lw);
    smooth(g, [T(0.05, 0.3 * thumbSide), T(0.4, 0.62 * thumbSide), T(0.55, 0.5 * thumbSide), T(0.25, 0.22 * thumbSide)]); fillStroke(g, color, lw);
  }

  function draw(g, o) {
    const u = o.u, lw = o.lw ?? 5, look = clamp(o.look || 0), lean = o.lean || 0;
    const hx = o.x, hy = o.y + (o.bob || 0);
    const X = (a) => hx + a * u, Y = (b) => hy + b * u;
    const rot = (px, py, a, cx, cy) => [cx + (px - cx) * cos(a) - (py - cy) * sin(a), cy + (px - cx) * sin(a) + (py - cy) * cos(a)];
    // the trunk pivots about his hips (well below the frame) by lean
    const hip = [X(0), Y(6.6)], L = (a, b) => rot(X(a), Y(b), lean, ...hip);
    // ---- shoulders and the arms behind the trunk: his right arm (screen right) reaches back to your hand
    const shR = L(1.35, 1.75), shL = L(-1.35, 1.75);
    const pull = o.pull || [X(3.2), Y(4.6)];
    const elR = [lerp(shR[0], pull[0], 0.55) + u * 0.55, lerp(shR[1], pull[1], 0.45) + u * 0.1];
    arm(g, shR, elR, pull, 0.42 * u, 0.33 * u, SKIN_SH, lw);
    // ---- the trunk: a T-shirt, the shaded side on his right (screen right)
    const tee = [L(-0.55, 1.05), L(0.55, 1.05), L(1.25, 1.45), L(1.55, 2.3), L(1.45, 5.0), L(1.3, 7.2), L(-1.3, 7.2), L(-1.45, 5.0), L(-1.55, 2.3), L(-1.25, 1.45)];
    smooth(g, tee); fillStroke(g, TEE, lw);
    g.save(); smooth(g, tee); g.clip();
    smooth(g, [L(0.75, 0.8), L(2, 1.2), L(2, 8), L(0.95, 8), L(1.1, 4.2)]); g.fillStyle = TEE_SH; g.fill();
    g.restore();
    smooth(g, tee); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    // his right sleeve (over the reaching arm)
    const sR = [L(0.95, 1.35), L(1.75, 1.6), [lerp(shR[0], elR[0], 0.42) + u * 0.35, lerp(shR[1], elR[1], 0.42) + u * 0.15], [lerp(shR[0], elR[0], 0.42) - u * 0.25, lerp(shR[1], elR[1], 0.42) + u * 0.55], L(1.2, 2.5)];
    smooth(g, sR); fillStroke(g, TEE_SH, lw);
    // ---- the neck
    smooth(g, [L(-0.38, 0.55), L(0.38, 0.55), L(0.46, 1.28), L(-0.46, 1.28)]); fillStroke(g, SKIN_SH, lw);
    // ---- his left arm (screen left): down by his side, or up and pointing at o.at
    const pk = clamp(o.point || 0), at = o.at || [X(-6), Y(-8)];
    const rest = [X(-2.05), Y(4.9)], dirTo = Math.atan2(at[1] - shL[1], at[0] - shL[0]);
    const reach = 4.0 * u, wristP = [shL[0] + cos(dirTo) * reach, shL[1] + sin(dirTo) * reach];
    const wrist = [lerp(rest[0], wristP[0], pk), lerp(rest[1], wristP[1], pk)];
    const elbowRest = [X(-1.95), Y(3.35)], elbowP = [lerp(shL[0], wristP[0], 0.5) - sin(dirTo) * 0.35 * u, lerp(shL[1], wristP[1], 0.5) + cos(dirTo) * 0.35 * u];
    const elbow = [lerp(elbowRest[0], elbowP[0], pk), lerp(elbowRest[1], elbowP[1], pk)];
    arm(g, shL, elbow, wrist, 0.42 * u, 0.33 * u, SKIN, lw);
    const sL = [L(-0.95, 1.35), L(-1.75, 1.6), [lerp(shL[0], elbow[0], 0.42) - u * 0.35 * (1 - pk) - u * 0.1, lerp(shL[1], elbow[1], 0.42) + u * 0.12], [lerp(shL[0], elbow[0], 0.42) + u * 0.32, lerp(shL[1], elbow[1], 0.42) + u * 0.5 * (1 - pk) + u * 0.25 * pk], L(-1.2, 2.5)];
    smooth(g, sL); fillStroke(g, TEE, lw);
    const wdir = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]);
    hand(g, wrist, wdir, 0.62 * u, SKIN, lw, pk, pk > 0.5 ? -1 : 1);
    // ---- the head: hair from behind; turning over his left shoulder, his cheek, eye and nose come round on the left
    const hcx = X(-0.12 * look), hcy = Y(0);
    // ears: the left one goes behind the cheek as he turns
    const earL = [X(-1.0 + 0.55 * look), Y(0.12)], earR = [X(1.0 - 0.12 * look), Y(0.12)];
    g.beginPath(); g.ellipse(earR[0], earR[1], 0.24 * u, 0.32 * u, 0.15, 0, TAU); fillStroke(g, SKIN_SH, lw);
    if (look < 0.55) { g.beginPath(); g.ellipse(earL[0], earL[1], 0.24 * u, 0.32 * u, -0.15, 0, TAU); fillStroke(g, SKIN, lw); }
    // the head's outline: as he turns, his cheek and jaw push out on the left
    const head = [[X(0.98), Y(-0.15)], [X(0.85), Y(0.65)], [X(0.4), Y(1.02)], [X(-0.35 - 0.25 * look), Y(1.02 - 0.02 * look)],
      [X(-0.88 - 0.3 * look), Y(0.62 - 0.05 * look)], [X(-1.0 - 0.18 * look), Y(-0.05)], [X(-0.82), Y(-0.75)], [X(-0.3), Y(-1.08)], [X(0.38), Y(-1.06)], [X(0.85), Y(-0.7)]];
    smooth(g, head); fillStroke(g, SKIN, lw);
    // the face, coming round on the left
    g.save(); smooth(g, head); g.clip();
    if (look > 0.25) {
      const k = clamp((look - 0.25) / 0.5);
      g.globalAlpha = k;
      const ex = X(-0.72 - 0.25 * look), ey = Y(0.02);
      g.beginPath(); g.ellipse(ex, ey, 0.12 * u, 0.17 * u, -0.1, 0, TAU); g.fillStyle = INK; g.fill();
      g.beginPath(); g.ellipse(ex - 0.03 * u, ey - 0.06 * u, 0.045 * u, 0.045 * u, 0, 0, TAU); g.fillStyle = '#fff'; g.fill();
      const brow = o.brow || 0;
      g.beginPath(); g.moveTo(ex - 0.2 * u, ey - (0.33 + 0.08 * Math.max(0, brow)) * u + (brow < 0 ? -0.06 * u : 0)); g.lineTo(ex + 0.18 * u, ey - (0.31 + 0.08 * Math.max(0, brow)) * u - (brow < 0 ? 0.05 * u : 0));
      g.lineWidth = 0.09 * u; g.lineCap = 'round'; g.strokeStyle = HAIR; g.stroke();
      // a rosy cheek, the mouth (open while he talks)
      g.beginPath(); g.ellipse(X(-0.55 - 0.3 * look), Y(0.42), 0.2 * u, 0.13 * u, 0, 0, TAU); g.fillStyle = 'rgba(214,96,80,0.35)'; g.fill();
      const m = clamp(o.mouth || 0), mx = X(-0.88 - 0.22 * look), my = Y(0.62);
      if (m > 0.1) { g.beginPath(); g.ellipse(mx, my, (0.1 + 0.05 * m) * u, (0.05 + 0.13 * m) * u, 0, 0, TAU); g.fillStyle = '#5a2626'; g.fill(); }
      else { g.beginPath(); g.moveTo(mx - 0.12 * u, my); g.quadraticCurveTo(mx, my + 0.05 * u, mx + 0.1 * u, my - 0.01 * u); g.lineWidth = 0.06 * u; g.strokeStyle = INK; g.stroke(); }
      g.globalAlpha = 1;
    }
    // hair: a cap of hair that slides right as he turns, the nape showing below it
    const hl = (a, b) => [X(a + 0.62 * look * (b < 0.5 ? 1 : 0.75)), Y(b)];
    smooth(g, [hl(1.15, -0.2), hl(0.95, 0.42), hl(0.55, 0.56), hl(0.15, 0.48), hl(-0.25, 0.58), hl(-0.7 + 0.1 * look, 0.38), hl(-1.12 + 0.35 * look, -0.05 + 0.25 * look), hl(-0.95 + 0.3 * look, -0.85), hl(-0.35, -1.2), hl(0.45, -1.18), hl(0.98, -0.8)]);
    g.fillStyle = HAIR; g.fill();
    g.restore();
    smooth(g, head); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    if (look > 0.25) {                                                              // the nose tip past the outline
      g.save(); g.globalAlpha = clamp((look - 0.25) / 0.5);
      smooth(g, [[X(-1.08 - 0.2 * look), Y(0.1)], [X(-1.26 - 0.2 * look), Y(0.34)], [X(-1.06 - 0.2 * look), Y(0.4)]], false);
      g.fillStyle = SKIN; g.fill(); g.lineWidth = lw * 0.8; g.strokeStyle = INK; g.stroke(); g.restore();
    }
    // the tuft that never lies down
    g.beginPath(); g.moveTo(X(0.05 + 0.45 * look), Y(-1.05)); g.bezierCurveTo(X(0.0 + 0.45 * look), Y(-1.55), X(0.55 + 0.45 * look), Y(-1.65), X(0.62 + 0.45 * look), Y(-1.32));
    g.lineWidth = 0.17 * u; g.lineCap = 'round'; g.strokeStyle = HAIR; g.stroke();
  }

  // your forearm from the bottom-right corner, your hand round his
  function yourHand(g, o) {
    const u = o.u, lw = o.lw ?? 5, Wr = o.at;
    const S = [Wr[0] + 5.2 * u, Wr[1] + 4.6 * u], E = [Wr[0] + 2.6 * u, Wr[1] + 2.0 * u];
    arm(g, S, E, Wr, 0.75 * u, 0.55 * u, YOU, lw);
    // your sleeve, rolled to the elbow
    const sv = [[S[0] + 0.95 * u, S[1] - 0.7 * u], [E[0] + 0.85 * u, E[1] - 0.55 * u], [E[0] - 0.55 * u, E[1] + 0.75 * u], [S[0] - 0.75 * u, S[1] + 0.95 * u]];
    smooth(g, sv); fillStroke(g, YOU_SLEEVE, lw);
    // your hand closed round his (his fingers show between yours)
    const d = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), ca = cos(d), sa = sin(d), T = (a, b) => [Wr[0] + ca * a * u - sa * b * u, Wr[1] + sa * a * u + ca * b * u];
    smooth(g, [T(-0.2, -0.62), T(0.75, -0.7), T(1.25, -0.25), T(1.2, 0.45), T(0.55, 0.78), T(-0.25, 0.6)]); fillStroke(g, YOU, lw);
    g.beginPath(); for (const k of [0.25, 0.6]) { g.moveTo(...T(0.85, -0.55 + k)); g.lineTo(...T(1.18, -0.5 + k)); }
    g.lineWidth = lw * 0.7; g.strokeStyle = INK; g.stroke();
  }

  window.BRO = { draw, yourHand, smooth, fillStroke, arm, hand };
})();
