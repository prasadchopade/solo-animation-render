// chars.js — reel 72's two leads, drawn in screen space: Pihu (about six) and you (seen from behind).
// Pihu is a rig in head units (her head's radius = 1): a head that turns like a ball (features slide round it, nothing pops),
// hair and pigtails locked to it, a body that turns, and arms solved shoulder → elbow → wrist with limits: an arm never
// stretches past 98.5 % of its reach and its elbow bends one way only. Hands come from fixed poses (open, fist, point, grip).
// Pure functions of their arguments.
(() => {
  const C = window.C;
  const TAU = Math.PI * 2, PI = Math.PI;
  const clamp = C.clamp, lerp = C.lerp;

  // safe-zone probe (off unless a script sets window.PROBE = []): each hand and head drawn records its box in screen px
  function probe(g, kind, x, y, r) {
    const P = window.PROBE; if (!P) return;
    const m = g.getTransform(), pt = m.transformPoint(new DOMPoint(x, y)), k = Math.hypot(m.a, m.b);
    P.push({ kind, x0: pt.x - r * k, x1: pt.x + r * k, y0: pt.y - r * k, y1: pt.y + r * k });
  }
  const SKIN = { base: '#c4875f', shade: '#9b6447', hi: '#d99f78', blush: 'rgba(232,110,110,0.28)', lip: '#8e3f3c' };
  const P_COL = { hair: '#16111b', hairHi: '#2b2333', frock: '#ffd23e', frockShade: '#e0a91f', collar: '#f6f2e6', bobble: '#ff4d6d', eye: '#1b1214', shoe: '#c23a55' };

  // ------------------------------------------------------------------ geometry helpers
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  // an IK arm in a plane: shoulder S, wrist target T, upper a, fore b, pole +1/-1 (which way the elbow bends) → [elbow, wrist]
  function ik(S, T, a, b, pole) {
    let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy) || 1e-6;
    const dMax = (a + b) * 0.985, dMin = Math.abs(a - b) + 0.05;
    const dd = clamp(d, dMin, dMax);
    const ux = dx / d, uy = dy / d, W = [S[0] + ux * dd, S[1] + uy * dd];
    const cosA = clamp((a * a + dd * dd - b * b) / (2 * a * dd), -1, 1), A = Math.acos(cosA) * pole;
    const e = rot(ux, uy, A);
    return [[S[0] + e[0] * a, S[1] + e[1] * a], W];
  }
  // the same, but the elbow takes whichever of its two places is nearer `hint` (a point below and outside the shoulder keeps an
  // elbow natural whether the hand hangs, reaches out or goes up, with no flip between poses)
  function ikHint(S, T, a, b, hint) {
    const A = ik(S, T, a, b, 1), B = ik(S, T, a, b, -1);
    const dA = Math.hypot(A[0][0] - hint[0], A[0][1] - hint[1]), dB = Math.hypot(B[0][0] - hint[0], B[0][1] - hint[1]);
    return dA <= dB ? A : B;
  }
  // a tapered limb from p0 through p1 to p2, widths w0, w1, w2: one smooth filled shape (no seam at the joint)
  function limb(g, p0, p1, p2, w0, w1, w2, col) {
    g.fillStyle = col;
    const seg = (a, b, wa, wb) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1e-6, nx = -dy / n, ny = dx / n;
      g.beginPath();
      g.moveTo(a[0] + nx * wa / 2, a[1] + ny * wa / 2); g.lineTo(b[0] + nx * wb / 2, b[1] + ny * wb / 2);
      g.lineTo(b[0] - nx * wb / 2, b[1] - ny * wb / 2); g.lineTo(a[0] - nx * wa / 2, a[1] - ny * wa / 2); g.closePath(); g.fill();
    };
    seg(p0, p1, w0, w1); seg(p1, p2, w1, w2);
    for (const [p, w] of [[p0, w0], [p1, w1], [p2, w2]]) { g.beginPath(); g.arc(p[0], p[1], w / 2, 0, TAU); g.fill(); }
  }

  // ------------------------------------------------------------------ a cartoon hand from a fixed pose
  // at (x, y), pointing along angle `ang` (the forearm's direction), size u (its palm's radius); thumb: which side the thumb
  // sits on (+1: the hand's left as it points away along ang; -1: its right). Poses: open, fist, point, grip.
  function hand(g, x, y, ang, u, pose, thumb = 1, col = SKIN.base, shade = SKIN.shade) {
    probe(g, 'hand', x + Math.cos(ang) * u * 1.0, y + Math.sin(ang) * u * 1.0, u * 2.1);
    g.save(); g.translate(x, y); g.rotate(ang);
    g.fillStyle = col;
    if (pose === 'open') {
      g.beginPath(); g.roundRect(-0.15 * u, -0.78 * u, 1.25 * u, 1.56 * u, 0.62 * u); g.fill();           // palm
      g.beginPath(); g.roundRect(0.75 * u, -0.74 * u, 1.0 * u, 1.48 * u, 0.5 * u); g.fill();               // the four fingers, together
      g.strokeStyle = shade; g.lineWidth = 0.09 * u; g.lineCap = 'round';
      for (const k of [-0.37, 0, 0.37]) { g.beginPath(); g.moveTo(1.15 * u, k * u); g.lineTo(1.65 * u, k * u); g.stroke(); }
      g.fillStyle = col; g.beginPath(); g.ellipse(0.45 * u, thumb * 0.82 * u, 0.5 * u, 0.24 * u, thumb * 0.7, 0, TAU); g.fill();   // thumb
    } else {
      g.beginPath(); g.roundRect(-0.1 * u, -0.8 * u, 1.55 * u, 1.6 * u, 0.72 * u); g.fill();                // a fist: palm and curled fingers in one
      g.strokeStyle = shade; g.lineWidth = 0.08 * u; g.lineCap = 'round';
      g.beginPath(); g.moveTo(1.05 * u, -0.55 * u); g.quadraticCurveTo(1.3 * u, 0, 1.05 * u, 0.55 * u); g.stroke();
      if (pose === 'point') { g.fillStyle = col; g.beginPath(); g.roundRect(1.0 * u, -thumb * 0.5 * u - 0.21 * u, 1.05 * u, 0.42 * u, 0.21 * u); g.fill(); }
      g.fillStyle = col; g.beginPath(); g.ellipse(0.55 * u, thumb * 0.72 * u, 0.42 * u, 0.26 * u, thumb * 0.35, 0, TAU); g.fill();   // thumb
    }
    g.restore();
  }

  // ------------------------------------------------------------------ Pihu
  // o: { x, y: her neck's base on screen; R: px per head radius; yaw: body (0 faces us, PI shows her back); headYaw, tilt (rad),
  //      lean (rad, the whole body about the hips), look: [x, y] (-1..1), blink 0..1, brow 0..1 (worry), mouth: 'closed'|'o'|'open'|'shout'|'smile',
  //      armL / armR: { to: [x, y] (head units, from the neck), pole: ±1, hand, thumb, behind } or null (hanging),
  //      lightSide: -1|1 (where the key light comes from), warm: 0..1 (the lobby's light on her front), hideBelow: y (head units) to stop the body }
  function pihu(g, o) {
    const R = o.R, yaw = o.yaw || 0, hy = o.headYaw ?? yaw, cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    // she leans about her hips, not her neck
    g.save(); g.translate(o.x, o.y + 2.2 * R); g.rotate(o.lean || 0); g.translate(0, -2.2 * R); g.scale(R, R);
    const facing = cosY > 0;
    const shW = 0.62 * (0.62 + 0.38 * Math.abs(cosY));
    const SL = [-shW + sinY * 0.08, 0.18], SR = [shW + sinY * 0.08, 0.18];
    // arms behind the body first
    const arms = [['L', SL, o.armL], ['R', SR, o.armR]];
    const drawArm = (side, S, A) => {
      const T = A ? A.to : [S[0] + (side === 'L' ? -0.12 : 0.12), S[1] + 1.65];
      const pole = A ? A.pole : (side === 'L' ? 1 : -1);
      // fs: the forearm's length on screen (< 1 when it points toward or away from us, as when she runs away from us)
      const fb = 0.85 * ((A && A.fs) || 1);
      const [E, W] = A && A.hint ? ikHint(S, T, 0.95, fb, A.hint) : ik(S, T, 0.95, fb, pole);
      limb(g, S, E, W, 0.36, 0.3, 0.26, SKIN.base);
      // the forearm's shaded underside
      g.save(); g.globalAlpha = 0.35; limb(g, [lerp(S[0], E[0], 0.5), lerp(S[1], E[1], 0.5)], E, W, 0.0, 0.12, 0.1, SKIN.shade); g.restore();
      const ang = Math.atan2(W[1] - E[1], W[0] - E[0]);
      hand(g, W[0], W[1], ang, 0.2, A ? A.hand || 'fist' : 'open', A ? A.thumb ?? (side === 'L' ? 1 : -1) : (side === 'L' ? 1 : -1));
      // the puffed sleeve over the shoulder
      g.fillStyle = P_COL.frock; g.beginPath(); g.ellipse(S[0], S[1] + 0.06, 0.3, 0.26, Math.atan2(E[1] - S[1], E[0] - S[0]) - PI / 2, 0, TAU); g.fill();
      g.fillStyle = P_COL.frockShade; g.beginPath(); g.ellipse(S[0], S[1] + 0.16, 0.26, 0.1, Math.atan2(E[1] - S[1], E[0] - S[0]) - PI / 2, 0, PI); g.fill();
    };
    for (const [side, S, A] of arms) if (A && A.behind) drawArm(side, S, A);
    // legs (when she stands or runs in full view): hips → knees → feet; running away from us, each foot lifts behind her
    if (o.legs) {
      const L = o.legs, ground = L.ground ?? 3.55;
      for (const k of [-1, 1]) {
        const a = (L.phase || 0) + (k > 0 ? PI : 0), lift = Math.max(0, Math.sin(a)) * 0.55 * (L.run ?? 0);
        const hip = [k * 0.32, 2.25], foot = [k * (0.36 + 0.05 * Math.cos(a) * (L.run ?? 0)), ground - lift];
        // from behind, the knee bends away from us, not sideways: a straight leg on screen, a lifted foot just shortens it
        // (the sideways IK bend made her knock-kneed in the lane: the final's review)
        const [kn] = facing ? ik(hip, foot, 0.68, 0.68, k > 0 ? -1 : 1) : [[lerp(hip[0], foot[0], 0.5) + k * 0.04, lerp(hip[1], foot[1], 0.5)]];
        limb(g, hip, kn, foot, 0.36, 0.3, 0.26, SKIN.base);
        g.fillStyle = P_COL.shoe; g.beginPath(); g.ellipse(foot[0], foot[1] + 0.05, 0.22, lift > 0.15 ? 0.16 : 0.11, 0, 0, TAU); g.fill();
      }
    }
    // the frock: an A-line from the shoulders
    const hem = o.hem ?? 2.55, hw = 1.0 * (0.7 + 0.3 * Math.abs(cosY));
    g.fillStyle = P_COL.frock;
    g.beginPath(); g.moveTo(SL[0] - 0.05, SL[1] - 0.05); g.lineTo(SR[0] + 0.05, SR[1] - 0.05);
    g.quadraticCurveTo(SR[0] + 0.2, 1.2, hw + sinY * 0.1, hem); g.quadraticCurveTo(sinY * 0.1, hem + 0.12, -hw + sinY * 0.1, hem);
    g.quadraticCurveTo(SL[0] - 0.2, 1.2, SL[0] - 0.05, SL[1] - 0.05); g.closePath(); g.fill();
    // its shaded side (away from the light)
    const ls = o.lightSide ?? -1;
    g.save(); g.clip(); g.fillStyle = P_COL.frockShade; g.beginPath(); g.ellipse(-ls * 1.25, 1.4, 0.75, 1.9, 0, 0, TAU); g.fill(); g.restore();
    if (facing) { g.fillStyle = P_COL.collar; g.beginPath(); g.ellipse(-0.16 + sinY * 0.2, 0.06, 0.22, 0.13, -0.3, 0, TAU); g.ellipse(0.16 + sinY * 0.2, 0.06, 0.22, 0.13, 0.3, 0, TAU); g.fill(); }
    // the neck
    g.fillStyle = SKIN.shade; g.beginPath(); g.roundRect(-0.2 + sinY * 0.12, -0.42, 0.4, 0.5, 0.12); g.fill();
    for (const [side, S, A] of arms) if (!(A && A.behind)) drawArm(side, S, A);
    // the head
    head(g, 0 + Math.sin(hy) * 0.06, -1.18, hy, o);
    g.restore();
  }
  // Pihu's head at (hx, hy) in head units, turned yaw (0 faces us)
  function head(g, hx, hy, yaw, o) {
    probe(g, 'pihu-head', hx, hy, 1.25);
    g.save(); g.translate(hx, hy); g.rotate(o.tilt || 0);
    const X = (lon) => Math.sin(yaw + lon), V = (lon) => Math.cos(yaw + lon);   // a point round the head: x on screen, and whether it faces us
    const ls = o.lightSide ?? -1, front = Math.cos(yaw);
    // pigtails, tied just behind the ears, always drawn behind the head so they only ever show beside it
    for (const lon of [-1.75, 1.75]) {
      const x = X(lon), dir = x < 0 ? -1 : 1, vis = clamp(Math.abs(x) * 1.4 - 0.4);
      if (vis <= 0) continue;
      g.save(); g.globalAlpha = 1;
      g.fillStyle = P_COL.hair; g.beginPath(); g.ellipse(x * 1.02 + dir * 0.2 * vis, 0.5, 0.22, 0.4, dir * 0.28, 0, TAU); g.fill();
      g.fillStyle = P_COL.bobble; g.beginPath(); g.arc(x * 0.98 + dir * 0.06, 0.12, 0.13, 0, TAU); g.fill();
      g.restore();
    }
    // the hair, all round
    g.fillStyle = P_COL.hair; g.beginPath(); g.ellipse(0, -0.05, 1.08, 1.08, 0, 0, TAU); g.fill();
    if (front > -0.3) {
      g.save(); g.beginPath(); g.ellipse(0, 0, 1.0, 1.02, 0, 0, TAU); g.clip();
      const fx = X(0) * 0.42, fw = 0.88 * (0.52 + 0.48 * Math.max(0, front));
      // the face: shade, then the lit face over it a little toward the light, so a thin shaded edge is left on the far side
      g.fillStyle = SKIN.shade; g.beginPath(); g.ellipse(fx, 0.16, fw, 0.9, 0, 0, TAU); g.fill();
      g.fillStyle = SKIN.base; g.beginPath(); g.ellipse(fx + ls * 0.1, 0.14, fw * 0.97, 0.88, 0, 0, TAU); g.fill();
      if (o.warm) { g.fillStyle = `rgba(255,186,120,${0.2 * o.warm})`; g.beginPath(); g.ellipse(fx, 0.16, fw, 0.9, 0, 0, TAU); g.fill(); }
      // ears (only near the edge of the face)
      for (const lon of [-1.5, 1.5]) { const v = V(lon); if (v > -0.3 && v < 0.55) { g.fillStyle = SKIN.shade; g.beginPath(); g.ellipse(X(lon) * 0.97, 0.22, 0.13, 0.2, 0, 0, TAU); g.fill(); } }
      // cheeks
      for (const lon of [-0.72, 0.72]) { const v = V(lon); if (v > 0.15) { g.fillStyle = SKIN.blush; g.beginPath(); g.ellipse(X(lon) * 0.88, 0.5, 0.19 * v, 0.11, 0, 0, TAU); g.fill(); } }
      // eyes and brows
      const look = o.look || [0, 0], blink = clamp(o.blink || 0);
      for (const lon of [-0.42, 0.42]) {
        const v = V(lon); if (v < 0.15) continue;
        const ex = X(lon) * 0.9 + look[0] * 0.05, ey = 0.12 + look[1] * 0.04, rx = 0.12 * (0.4 + 0.6 * v), ry = 0.16 * (1 - 0.9 * blink);
        g.fillStyle = P_COL.eye; g.beginPath(); g.ellipse(ex, ey, rx, Math.max(0.014, ry), 0, 0, TAU); g.fill();
        if (blink < 0.5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - rx * 0.28 + look[0] * 0.02, ey - ry * 0.42, rx * 0.34, 0, TAU); g.fill(); }
        const w = o.brow || 0, sgn = Math.sign(lon);
        g.strokeStyle = P_COL.hair; g.lineWidth = 0.07; g.lineCap = 'round';
        g.beginPath(); g.moveTo(ex - sgn * rx * 1.3, ey - 0.27 - w * 0.08); g.quadraticCurveTo(ex, ey - 0.33 - w * 0.02, ex + sgn * rx * 1.3, ey - 0.29 + w * 0.02); g.stroke();
      }
      if (front > 0.05) { g.fillStyle = SKIN.shade; g.beginPath(); g.ellipse(X(0) * 0.98, 0.4, 0.065, 0.045, 0, 0, TAU); g.fill(); }
      const mx = X(0) * 0.93, my = 0.66, mw = 0.2 * (0.45 + 0.55 * Math.max(0, front));
      g.fillStyle = SKIN.lip; g.strokeStyle = SKIN.lip; g.lineWidth = 0.055; g.lineCap = 'round';
      switch (o.mouth || 'closed') {
        case 'o': g.beginPath(); g.ellipse(mx, my + 0.02, mw * 0.5, 0.09, 0, 0, TAU); g.fill(); break;
        case 'open': g.beginPath(); g.ellipse(mx, my + 0.03, mw * 0.78, 0.12, 0, 0, TAU); g.fill(); break;
        case 'shout': g.beginPath(); g.ellipse(mx, my + 0.05, mw * 0.95, 0.17, 0, 0, TAU); g.fill(); g.fillStyle = '#c85563'; g.beginPath(); g.ellipse(mx, my + 0.13, mw * 0.5, 0.06, 0, 0, TAU); g.fill(); break;
        case 'smile': g.beginPath(); g.arc(mx, my - 0.06, mw * 0.8, 0.25 * PI, 0.75 * PI); g.stroke(); break;
        default: g.beginPath(); g.moveTo(mx - mw * 0.55, my + 0.01); g.quadraticCurveTo(mx, my + (o.frown ? -0.035 : 0.035), mx + mw * 0.55, my + 0.01); g.stroke();
      }
      g.restore();
      // the fringe: the hair's front edge, three soft scallops across the forehead, turning with the head
      g.fillStyle = P_COL.hair; g.beginPath();
      const edge = [];
      for (let i = 0; i <= 12; i++) { const lon = -1.35 + (2.7 * i) / 12, v = V(lon); edge.push([X(lon) * 1.0, -0.2 - 0.07 * Math.cos(i * PI / 2) + (1 - Math.max(0, v)) * 0.2]); }
      g.moveTo(edge[0][0], edge[0][1]);
      for (let i = 1; i < edge.length; i++) { const [x0, y0] = edge[i - 1], [x1, y1] = edge[i]; g.quadraticCurveTo(x0, y0 + 0.04, (x0 + x1) / 2, (y0 + y1) / 2); }
      const last = edge[edge.length - 1]; g.lineTo(last[0], last[1]);
      g.lineTo(Math.sign(last[0] || 1) * 1.1, -0.3); g.lineTo(0, -1.2); g.lineTo(-Math.sign(last[0] || 1) * 1.1, -0.3); g.closePath();
      g.save(); g.beginPath(); g.ellipse(0, -0.05, 1.08, 1.08, 0, 0, TAU); g.clip(); g.beginPath();
      g.moveTo(edge[0][0], edge[0][1]);
      for (let i = 1; i < edge.length; i++) { const [x0, y0] = edge[i - 1], [x1, y1] = edge[i]; g.quadraticCurveTo(x0, y0 + 0.05, (x0 + x1) / 2, (y0 + y1) / 2); }
      g.lineTo(last[0], last[1]); g.lineTo(1.2, -1.3); g.lineTo(-1.2, -1.3); g.closePath(); g.fill();
      g.restore();
    }
    // a sheen on the hair from the key light
    g.strokeStyle = P_COL.hairHi; g.lineWidth = 0.07; g.lineCap = 'round'; g.beginPath(); g.arc(0, -0.05, 0.92, -PI / 2 + ls * 0.3 - 0.4, -PI / 2 + ls * 0.3 + 0.25); g.stroke();
    g.restore();
  }

  // ------------------------------------------------------------------ you, from behind (over your shoulder)
  // o: { x, y: the back of your neck on screen; R: px per head radius; turn: -1..1 (your head turned: + to your right);
  //      lit: 'back' (against the screen: dark, a cool rim) or 'front' (the screen behind the camera lights you); arm: { from, to } in screen px }
  const Y_COL = { hair: '#100d14', hood: '#263463', hoodShade: '#18224a', hoodLit: '#3a4c8c', skin: '#b67b56', skinShade: '#8a5639', rim: '#a9bbff' };
  function youBack(g, o) {
    const R = o.R, lit = o.lit || 'back', turn = o.turn || 0;
    g.save(); g.translate(o.x, o.y); g.scale(R, R);
    const dark = lit === 'back';
    // shoulders (a hoodie), from the neck down and out of frame
    const body = () => { g.beginPath(); g.moveTo(-0.35, -0.1); g.quadraticCurveTo(-1.9, 0.05, -2.35, 1.4); g.lineTo(-2.5, 6); g.lineTo(2.5, 6); g.lineTo(2.35, 1.4); g.quadraticCurveTo(1.9, 0.05, 0.35, -0.1); g.closePath(); };
    if (dark) { g.fillStyle = Y_COL.rim; g.save(); g.translate(0, -0.06); body(); g.fill(); g.restore(); }
    g.fillStyle = dark ? '#0d1230' : Y_COL.hood; body(); g.fill();
    if (!dark) { g.save(); body(); g.clip(); g.fillStyle = Y_COL.hoodShade; g.beginPath(); g.ellipse(1.6, 2.4, 1.2, 3, 0.2, 0, TAU); g.fill(); g.restore(); }
    // the hood, bunched at the neck
    g.fillStyle = dark ? '#0a0e26' : Y_COL.hoodShade; g.beginPath(); g.ellipse(0, 0.05, 0.85, 0.32, 0, PI, TAU); g.fill();
    // neck and head
    g.fillStyle = dark ? '#120c10' : Y_COL.skinShade; g.beginPath(); g.roundRect(-0.36, -0.75, 0.72, 0.75, 0.2); g.fill();
    const hx = turn * 0.18;
    if (dark) { g.fillStyle = Y_COL.rim; g.beginPath(); g.ellipse(hx, -1.32, 0.97, 1.08, 0, 0, TAU); g.fill(); }
    g.fillStyle = dark ? '#0c0912' : Y_COL.hair; g.beginPath(); g.ellipse(hx, -1.27, 0.95, 1.06, 0, 0, TAU); g.fill();
    // an ear on the side the head turns toward
    const ex = hx + (turn >= 0 ? 0.9 : -0.9);
    g.fillStyle = dark ? '#1a1016' : Y_COL.skinShade; g.beginPath(); g.ellipse(ex, -1.15, 0.16, 0.26, 0, 0, TAU); g.fill();
    // the cheek's edge when the head turns enough
    if (Math.abs(turn) > 0.2) { g.fillStyle = dark ? '#24161c' : Y_COL.skin; g.beginPath(); g.ellipse(hx + Math.sign(turn) * 0.82, -0.95, 0.22 * Math.abs(turn), 0.42, 0, 0, TAU); g.fill(); }
    g.restore();
  }
  // your forearm and hand reaching into frame (screen px): a hoodie sleeve from `from` to the wrist `to`, the hand beyond it
  function youArm(g, o) {
    const [x0, y0] = o.from, [x1, y1] = o.to, ang = Math.atan2(y1 - y0, x1 - x0), u = o.u;
    g.fillStyle = o.dark ? '#0d1230' : Y_COL.hood;
    limb(g, [x0, y0], [lerp(x0, x1, 0.5), lerp(y0, y1, 0.5)], [x1, y1], u * 1.7, u * 1.45, u * 1.3, g.fillStyle);
    g.fillStyle = o.dark ? '#0a0e26' : Y_COL.hoodShade; g.beginPath(); g.ellipse(x1, y1, u * 0.7, u * 0.62, ang, 0, TAU); g.fill();
    hand(g, x1 + Math.cos(ang) * u * 0.35, y1 + Math.sin(ang) * u * 0.35, ang, u * 0.62, o.pose || 'open', o.thumb ?? -1, o.dark ? '#5b3b2c' : Y_COL.skin, Y_COL.skinShade);
  }

  // ------------------------------------------------------------------ you, carrying Pihu, seen from the front (hood down, eyes on her)
  // o: { x, y: your neck's base on screen; R: px per head radius; bob (px); sway (rad); reach 0..1 (Pihu's arm back over your
  //      shoulder); look: Pihu's head turn (-1..1); lit: 0..1 how much the green sign's light falls on you (as you near it) }
  function carry(g, o) {
    const R = o.R;
    g.save(); g.translate(o.x, o.y + (o.bob || 0)); g.rotate(o.sway || 0); g.scale(R, R);
    const green = o.lit || 0;
    const hood = '#263463', hoodD = '#18224a', hoodL = '#33468a', jeans = '#1d2238', jeansD = '#161a2c';
    // your legs: hips to the floor, a stride, knees bending forward (drawn first, under the hoodie's hem)
    if (o.ground != null) {
      const gy = (o.ground - o.y - (o.bob || 0)) / R, ph = o.phase || 0;
      for (const k of [-1, 1]) {
        // a crouch: feet under the hips, short quick steps, knees bending forward (toward us), not out to the sides
        const a = ph + (k > 0 ? PI : 0), lift = Math.max(0, Math.sin(a)) * 0.45, fwd = Math.cos(a) * 0.12;
        const hip = [k * 0.62, 5.5], foot = [k * (0.62 + fwd * 0.2), gy - lift];
        // facing us, a bent knee comes toward us, not out to the side: on screen the leg stays nearly straight, its knee a
        // little out over the toes (a sideways IK bend splayed the knees into a bow-legged squat)
        const kn = [lerp(hip[0], foot[0], 0.45) + k * 0.16, lerp(5.5, foot[1], 0.45)];
        limb(g, hip, kn, foot, 1.05, 0.9, 0.72, k > 0 ? jeansD : jeans);
        g.fillStyle = '#0c0e18'; g.beginPath(); g.ellipse(foot[0], foot[1] + 0.1, 0.58, 0.28 - lift * 0.08, 0, 0, TAU); g.fill();
      }
    }
    // your body in the hoodie: broad shoulders tapering to the waist, a soft hem over the hips
    const body = () => { g.beginPath(); g.moveTo(-0.9, 0.0); g.quadraticCurveTo(-2.35, 0.15, -2.45, 1.4); g.quadraticCurveTo(-2.3, 3.4, -1.7, 4.7); g.quadraticCurveTo(-1.8, 5.5, -1.55, 5.95); g.quadraticCurveTo(0, 6.25, 1.55, 5.95); g.quadraticCurveTo(1.8, 5.5, 1.7, 4.7); g.quadraticCurveTo(2.3, 3.4, 2.45, 1.4); g.quadraticCurveTo(2.35, 0.15, 0.9, 0.0); g.closePath(); };
    g.fillStyle = hood; body(); g.fill();
    g.save(); body(); g.clip(); g.fillStyle = hoodD; g.beginPath(); g.ellipse(2.1, 3.2, 1.0, 4.0, 0, 0, TAU); g.fill(); g.fillStyle = hoodD; g.fillRect(-2.6, 5.45, 5.2, 1.2); g.restore();
    // your head, bowed toward her, the hood down as in the seat (your dark hair and ears show): lit by the screen's white
    // behind us, eyes lowered to her, brows worried, mouth closed; the exit's green along your cheek as you near it. Under a
    // raised hood, a black band for the eyes over a blank oval read as a gas mask (the final's review).
    g.save(); g.translate(-0.95, -0.42); g.rotate(0.14);
    g.fillStyle = hoodD; g.beginPath(); g.ellipse(0.05, 0.98, 1.3, 0.52, 0, PI, TAU); g.fill();               // the hood, bunched behind your neck
    g.fillStyle = Y_COL.skinShade; g.beginPath(); g.roundRect(-0.34, 0.5, 0.68, 0.6, 0.18); g.fill();          // the neck
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 0.92, 0.2, 0.15, 0.25, sx * 0.15, 0, TAU); g.fill(); }   // ears
    g.fillStyle = Y_COL.hair; g.beginPath(); g.ellipse(0, -0.06, 0.97, 1.05, 0, 0, TAU); g.fill();             // the hair over the crown (bowed: we see more of it)
    const face = () => { g.beginPath(); g.ellipse(0, 0.33, 0.8, 0.72, 0, 0, TAU); };
    g.fillStyle = Y_COL.skin; face(); g.fill();
    g.save(); face(); g.clip();
    g.fillStyle = Y_COL.skinShade; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(0.1, 1.34, 1.0, 0.42, 0, 0, TAU); g.fill(); g.globalAlpha = 1;   // the jaw's edge (a wide shade read as stubble)
    if (green > 0) { g.fillStyle = `rgba(70,235,140,${0.45 * green})`; g.beginPath(); g.ellipse(0.95, 0.3, 0.42, 0.95, 0, 0, TAU); g.fill(); }   // the exit's light, on the cheek nearer it
    g.restore();
    g.fillStyle = Y_COL.hair; g.beginPath(); g.moveTo(-0.9, 0.2); g.quadraticCurveTo(-0.86, -0.62, 0, -0.62); g.quadraticCurveTo(0.86, -0.62, 0.9, 0.2);
    g.quadraticCurveTo(0.62, -0.1, 0, -0.06); g.quadraticCurveTo(-0.62, -0.1, -0.9, 0.2); g.closePath(); g.fill();   // the hairline over the brow, one with the crown
    g.strokeStyle = Y_COL.hair; g.lineCap = 'round'; g.lineWidth = 0.07;
    for (const sx of [-1, 1]) {
      g.beginPath(); g.moveTo(sx * 0.5, 0.11); g.lineTo(sx * 0.17, 0.05); g.stroke();                          // brows, raised at the middle: worried for her
      g.fillStyle = '#1b1214'; g.beginPath(); g.ellipse(sx * 0.33, 0.27, 0.1, 0.065, 0, 0, PI); g.fill();       // eyes, lowered to her
      g.beginPath(); g.moveTo(sx * 0.46, 0.25); g.quadraticCurveTo(sx * 0.33, 0.21, sx * 0.2, 0.25); g.stroke(); // the lids
    }
    g.fillStyle = Y_COL.skinShade; g.beginPath(); g.ellipse(0.02, 0.5, 0.09, 0.06, 0, 0, TAU); g.fill();      // the nose
    g.strokeStyle = '#6e3b30'; g.lineWidth = 0.06; g.beginPath(); g.moveTo(-0.15, 0.73); g.quadraticCurveTo(0, 0.71, 0.14, 0.74); g.stroke();   // a closed mouth
    g.restore();
    // Pihu, held against your chest, her back to us: legs hanging either side of you, knees bent
    const py = 1.35;
    for (const [hx, kx, fx, fy] of [[-0.2, -0.75, -0.55, py + 3.7], [1.3, 1.85, 1.75, py + 3.6]]) {
      limb(g, [hx, py + 1.9], [kx, py + 2.55], [fx, fy], 0.4, 0.34, 0.3, SKIN.base);
      g.fillStyle = P_COL.shoe; g.beginPath(); g.ellipse(fx, fy + 0.14, 0.24, 0.17, 0, 0, TAU); g.fill();
    }
    g.fillStyle = P_COL.frock; g.beginPath(); g.moveTo(-0.3, py - 0.2); g.quadraticCurveTo(-0.72, py + 1.0, -0.62, py + 2.05); g.quadraticCurveTo(0.55, py + 2.35, 1.72, py + 2.05); g.quadraticCurveTo(1.82, py + 1.0, 1.4, py - 0.2); g.closePath(); g.fill();
    g.fillStyle = P_COL.frockShade; g.beginPath(); g.moveTo(1.4, py - 0.2); g.quadraticCurveTo(1.82, py + 1.0, 1.72, py + 2.05); g.lineTo(1.25, py + 2.1); g.quadraticCurveTo(1.45, py + 1.0, 1.1, py - 0.15); g.closePath(); g.fill();
    // your arms: your right arm up under her (its hand at her side), your left across her back (its hand between her shoulders)
    limb(g, [-2.25, 1.6], [-1.85, py + 2.6], [0.15, py + 2.3], 0.62, 0.55, 0.5, hoodL);
    hand(g, 0.3, py + 2.25, -0.2, 0.34, 'open', -1, '#b67b56', '#8a5639');
    limb(g, [2.25, 1.4], [2.05, py + 1.6], [0.95, py + 0.75], 0.6, 0.52, 0.48, hoodL);
    hand(g, 0.8, py + 0.7, PI + 0.6, 0.32, 'open', 1, '#b67b56', '#8a5639');
    // her head: the back of it, over your shoulder, turned a little toward where she's reaching
    const hx = 0.6, hy = py - 1.0, turn = o.look || 0;
    g.save(); g.translate(hx, hy); g.scale(0.92, 0.92);
    for (const sd of [-1, 1]) { g.fillStyle = P_COL.hair; g.beginPath(); g.ellipse(sd * 1.05, 0.55, 0.22, 0.42, sd * 0.3, 0, TAU); g.fill(); g.fillStyle = P_COL.bobble; g.beginPath(); g.arc(sd * 0.98, 0.15, 0.14, 0, TAU); g.fill(); }
    g.fillStyle = P_COL.hair; g.beginPath(); g.ellipse(0, 0, 1.06, 1.08, 0, 0, TAU); g.fill();
    if (Math.abs(turn) > 0.15) { g.fillStyle = SKIN.base; g.beginPath(); g.ellipse(Math.sign(turn) * 0.92, 0.25, 0.2 * Math.abs(turn), 0.42, 0, 0, TAU); g.fill(); }
    g.strokeStyle = P_COL.hairHi; g.lineWidth = 0.07; g.beginPath(); g.arc(0, -0.05, 0.9, -PI / 2 - 0.5, -PI / 2 + 0.15); g.stroke();
    g.restore();
    // her arm reaching back over your shoulder, up toward the doors she wants
    const S = [1.35, py - 0.05], reach = o.reach ?? 1;
    const T = [lerp(1.6, 2.15, reach), lerp(py + 0.9, py - 2.05, reach)];
    const [E, Wr] = ikHint(S, T, 0.95, 0.85, [2.6, py + 0.4]);
    limb(g, S, E, Wr, 0.34, 0.28, 0.25, SKIN.base);
    hand(g, Wr[0], Wr[1], Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), 0.2, 'open', -1);
    g.fillStyle = P_COL.frock; g.beginPath(); g.ellipse(S[0], S[1] + 0.05, 0.3, 0.25, Math.atan2(E[1] - S[1], E[0] - S[0]) - PI / 2, 0, TAU); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ small, far figures in profile (the lane): Pihu running, her mum
  // (x, y) = the feet on screen; s = px per metre; dir = +1 faces right. run: 0..1 how much she's running (0: standing);
  // phase: the stride's phase (radians); hug: 0..1 (arms round). Hips → knees → feet and shoulders → elbows → hands, all IK.
  function kidSmall(g, x, y, s, o = {}) {
    const dir = o.dir || 1, run = o.run ?? 0, ph = o.phase || 0, hug = o.hug || 0;
    const H = 1.12 * s, hip = [x, y - 0.5 * s - Math.abs(Math.sin(ph)) * 0.03 * s * run], lean = 0.18 * run * dir - hug * 0.1 * dir;
    const top = [hip[0] + lean * 0.5 * s, hip[1] - 0.36 * s];
    // legs: the far one first
    for (const k of [1, -1]) {
      const a = ph + (k > 0 ? PI : 0), fx = hip[0] + dir * Math.sin(a) * 0.22 * s * run, fy = y - Math.max(0, Math.cos(a)) * 0.1 * s * run;
      const [kn] = ik(hip, [fx, fy], 0.26 * s, 0.26 * s, -dir);
      limb(g, hip, kn, [fx, fy], 0.1 * s, 0.085 * s, 0.075 * s, k > 0 ? SKIN.shade : SKIN.base);
      g.fillStyle = P_COL.shoe; g.beginPath(); g.ellipse(fx + dir * 0.03 * s, fy, 0.07 * s, 0.04 * s, 0, 0, TAU); g.fill();
    }
    // the frock
    g.fillStyle = P_COL.frock; g.beginPath(); g.moveTo(top[0] - 0.1 * s, top[1]); g.lineTo(top[0] + 0.1 * s, top[1]); g.lineTo(hip[0] + 0.19 * s, hip[1] + 0.12 * s); g.lineTo(hip[0] - 0.19 * s, hip[1] + 0.12 * s); g.closePath(); g.fill();
    // arms: swinging as she runs, or out to her mum
    for (const k of [1, -1]) {
      const sh = [top[0], top[1] + 0.05 * s], a = ph + (k > 0 ? 0 : PI);
      const to = hug > 0 ? [sh[0] + dir * 0.3 * s, sh[1] - 0.02 * s * k] : [sh[0] + dir * Math.sin(a) * 0.2 * s * run, sh[1] + 0.33 * s];
      const [el, wr] = ik(sh, to, 0.17 * s, 0.16 * s, dir);
      limb(g, sh, el, wr, 0.07 * s, 0.06 * s, 0.055 * s, k > 0 ? SKIN.shade : SKIN.base);
    }
    // head, hair locked to it, a pigtail behind
    const hc = [top[0] + dir * 0.02 * s, top[1] - 0.15 * s], hr = 0.13 * s;
    g.fillStyle = P_COL.hair; g.beginPath(); g.ellipse(hc[0] - dir * 0.12 * s, hc[1] + 0.05 * s, 0.05 * s, 0.09 * s, dir * 0.4, 0, TAU); g.fill();
    g.fillStyle = P_COL.bobble; g.beginPath(); g.arc(hc[0] - dir * 0.1 * s, hc[1] - 0.01 * s, 0.03 * s, 0, TAU); g.fill();
    g.fillStyle = SKIN.base; g.beginPath(); g.arc(hc[0], hc[1], hr, 0, TAU); g.fill();
    g.fillStyle = P_COL.hair; g.beginPath(); g.arc(hc[0] - dir * 0.02 * s, hc[1] - 0.01 * s, hr * 1.02, dir > 0 ? PI * 0.55 : -PI * 0.45, dir > 0 ? PI * 1.95 : PI * 0.95); g.fill();
    return { head: hc, hr };
  }
  function mumSmall(g, x, y, s, o = {}) {
    const dir = o.dir || -1, kneel = o.kneel ?? 0, run = o.run ?? 0, ph = o.phase || 0, hug = o.hug || 0;
    const hipY = y - lerp(0.9, 0.55, kneel) * s, hip = [x, hipY - Math.abs(Math.sin(ph)) * 0.03 * s * run];
    const top = [hip[0] + dir * (0.08 + 0.12 * kneel) * s, hip[1] - 0.58 * s];
    const kurta = '#3a5fc8', kurtaD = '#2a4596', dup = '#ff6fa8', skin = '#b47a55', skinD = '#8d5a3d';
    // legs: walking, or one knee down
    for (const k of [1, -1]) {
      let fx, fy;
      if (kneel > 0.5) { fx = hip[0] + (k > 0 ? dir * 0.45 : -dir * 0.25) * s; fy = y; }
      else { const a = ph + (k > 0 ? PI : 0); fx = hip[0] + dir * Math.sin(a) * 0.3 * s * run; fy = y - Math.max(0, Math.cos(a)) * 0.12 * s * run; }
      const [kn] = ik(hip, [fx, fy], 0.46 * s, 0.46 * s, -dir);
      limb(g, hip, kn, [fx, fy], 0.15 * s, 0.12 * s, 0.1 * s, k > 0 ? kurtaD : kurta);
    }
    // the kurta and the dupatta over one shoulder
    g.fillStyle = kurta; g.beginPath(); g.moveTo(top[0] - 0.15 * s, top[1]); g.lineTo(top[0] + 0.15 * s, top[1]); g.lineTo(hip[0] + 0.22 * s, hip[1] + 0.25 * s); g.lineTo(hip[0] - 0.22 * s, hip[1] + 0.25 * s); g.closePath(); g.fill();
    g.fillStyle = dup; g.beginPath(); g.moveTo(top[0] - dir * 0.16 * s, top[1] - 0.02 * s); g.quadraticCurveTo(top[0] - dir * 0.3 * s, top[1] + 0.4 * s, top[0] - dir * 0.24 * s, hip[1] + 0.1 * s); g.lineTo(top[0] - dir * 0.08 * s, hip[1] - 0.05 * s); g.quadraticCurveTo(top[0] - dir * 0.05 * s, top[1] + 0.3 * s, top[0] + dir * 0.06 * s, top[1]); g.closePath(); g.fill();
    // arms: open as she kneels, then round Pihu
    for (const k of [1, -1]) {
      const sh = [top[0], top[1] + 0.07 * s];
      const open = [sh[0] + dir * 0.42 * s, sh[1] + (k > 0 ? -0.08 : 0.12) * s], round = [sh[0] + dir * 0.3 * s, sh[1] + 0.2 * s];
      const to = kneel > 0.2 ? [lerp(open[0], round[0], hug), lerp(open[1], round[1], hug)] : [sh[0] + dir * Math.sin(ph + (k > 0 ? 0 : PI)) * 0.25 * s * run, sh[1] + 0.5 * s];
      const [el, wr] = ik(sh, to, 0.3 * s, 0.28 * s, dir);
      limb(g, sh, el, wr, 0.1 * s, 0.085 * s, 0.075 * s, k > 0 ? skinD : skin);
    }
    // head: hair in a bun, locked to it
    const hc = [top[0] + dir * 0.04 * s, top[1] - 0.17 * s], hr = 0.12 * s;
    g.fillStyle = skin; g.beginPath(); g.arc(hc[0], hc[1], hr, 0, TAU); g.fill();
    g.fillStyle = '#1a1216'; g.beginPath(); g.arc(hc[0] - dir * 0.02 * s, hc[1] - 0.01 * s, hr * 1.03, dir > 0 ? PI * 0.6 : -PI * 0.4, dir > 0 ? PI * 1.95 : PI * 0.95); g.fill();
    g.beginPath(); g.arc(hc[0] - dir * 0.13 * s, hc[1] - 0.02 * s, 0.065 * s, 0, TAU); g.fill();
    return { head: hc };
  }
  // an arm drawn over a crowd figure (screen px): shoulder → wrist on IK with the elbow bending down, sleeve, a pointing hand
  function pointArm(g, sh, to, len, col, skin = '#a87452') {
    const [el, wr] = ik(sh, to, len * 0.52, len * 0.48, 1);
    limb(g, sh, el, wr, len * 0.2, len * 0.17, len * 0.14, col);
    hand(g, wr[0], wr[1], Math.atan2(wr[1] - el[1], wr[0] - el[0]), len * 0.085, 'point', 1, skin, '#7a5038');
    return wr;
  }

  // ------------------------------------------------------------------ Pihu's mum, kneeling, facing us (the lane)
  // o: { x, y: her neck's base on screen; R: px per head radius; open 0..1 (arms out), hug 0..1 (arms round a child at hugAt
  //      [x, y] in head units), relief 0..1 (eyes close, the worry goes), blink, look: [x, y] }
  const M_COL = { skin: '#b47a55', skinD: '#8d5a3d', hair: '#1a1216', kurta: '#3a5fc8', kurtaD: '#2a4596', dup: '#ff6fa8', dupD: '#d94f8a', lip: '#7e3a3a' };
  function mumFront(g, o) {
    const R = o.R, open = o.open ?? 1, hug = o.hug || 0, rel = o.relief || 0, layer = o.layer || 'all';
    g.save(); g.translate(o.x, o.y); g.scale(R, R);
    if (layer !== 'arms') {
    // the kurta (kneeling: the body's bulk widens toward the knees), the dupatta across it
    g.fillStyle = M_COL.kurta; g.beginPath(); g.moveTo(-1.05, 0.1); g.lineTo(1.05, 0.1); g.quadraticCurveTo(1.4, 1.5, 1.55, 3.6); g.lineTo(-1.55, 3.6); g.quadraticCurveTo(-1.4, 1.5, -1.05, 0.1); g.closePath(); g.fill();
    g.fillStyle = M_COL.kurtaD; g.beginPath(); g.ellipse(1.15, 2.2, 0.45, 1.6, 0, 0, TAU); g.fill();
    g.fillStyle = M_COL.dup; g.beginPath(); g.moveTo(-1.05, 0.05); g.quadraticCurveTo(0.1, 1.2, 1.25, 2.6); g.lineTo(1.4, 2.0); g.quadraticCurveTo(0.4, 0.8, -0.55, -0.05); g.closePath(); g.fill();
    // the neck, the head (hair parted, a bun behind), the face
    g.fillStyle = M_COL.skinD; g.beginPath(); g.roundRect(-0.22, -0.45, 0.44, 0.55, 0.14); g.fill();
    g.save(); g.translate(0, -1.2); probe(g, 'mum-head', 0, 0, 1.3);
    g.fillStyle = M_COL.hair; g.beginPath(); g.arc(0.95, -0.3, 0.42, 0, TAU); g.fill();               // the bun, behind
    g.beginPath(); g.ellipse(0, -0.05, 1.02, 1.1, 0, 0, TAU); g.fill();
    g.fillStyle = M_COL.skin; g.beginPath(); g.ellipse(0, 0.15, 0.82, 0.92, 0, 0, TAU); g.fill();
    g.fillStyle = M_COL.hair; g.beginPath(); g.moveTo(-0.95, 0.0); g.quadraticCurveTo(-0.85, -0.85, 0, -0.68); g.quadraticCurveTo(0.85, -0.85, 0.95, 0.0); g.quadraticCurveTo(0.7, -0.5, 0, -0.5); g.quadraticCurveTo(-0.7, -0.5, -0.95, 0.0); g.closePath(); g.fill();   // the parting
    g.fillStyle = '#c8304e'; g.beginPath(); g.arc(0, -0.28, 0.055, 0, TAU); g.fill();                    // a bindi
    const blink = clamp(Math.max(o.blink || 0, rel));
    for (const sx of [-0.34, 0.34]) {
      const lx = (o.look || [0, 0])[0] * 0.04, ly = (o.look || [0, 0])[1] * 0.03;
      if (blink > 0.6) { g.strokeStyle = '#1b1214'; g.lineWidth = 0.06; g.lineCap = 'round'; g.beginPath(); g.arc(sx, 0.08, 0.11, 0.15 * PI, 0.85 * PI); g.stroke(); }
      else { g.fillStyle = '#1b1214'; g.beginPath(); g.ellipse(sx + lx, 0.08 + ly, 0.1, 0.13 * (1 - blink), 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx + lx - 0.03, 0.03 + ly, 0.035, 0, TAU); g.fill(); }
      g.strokeStyle = M_COL.hair; g.lineWidth = 0.065; g.lineCap = 'round';
      const lift = 0.06 * (1 - rel);
      g.beginPath(); g.moveTo(sx - 0.15, -0.14 - (sx < 0 ? 0 : lift)); g.quadraticCurveTo(sx, -0.2 - lift, sx + 0.15, -0.14 - (sx < 0 ? lift : 0)); g.stroke();
    }
    g.fillStyle = M_COL.skinD; g.beginPath(); g.ellipse(0, 0.36, 0.07, 0.05, 0, 0, TAU); g.fill();
    g.fillStyle = M_COL.lip; g.strokeStyle = M_COL.lip; g.lineWidth = 0.05;
    if (rel > 0.5) { g.beginPath(); g.arc(0, 0.5, 0.18, 0.18 * PI, 0.82 * PI); g.stroke(); }                 // relief: a smile
    else { g.beginPath(); g.ellipse(0, 0.58, 0.1, 0.07 + 0.05 * (o.call || 0), 0, 0, TAU); g.fill(); }        // calling her name
    g.fillStyle = '#e8c35a'; for (const sx of [-0.83, 0.83]) { g.beginPath(); g.arc(sx, 0.38, 0.05, 0, TAU); g.fill(); }   // earrings
    g.restore();
    }
    // arms: her hands together at her chest while she calls; then open, reaching out low toward Pihu with a gentle bend (bent
    // 90° with the forearms level, they read as a shrug); then round her (the hands end on her back). The rest used to be
    // hands at the hips, elbows out: akimbo, a scolding pose (the final's review).
    if (layer !== 'body') for (const k of [-1, 1]) {
      const S = [k * 1.0, 0.3];
      const rest = [k * 0.26, 1.2], wide = [k * 2.85, 1.65], round = o.hugAt ? [o.hugAt[0] + k * 0.5, o.hugAt[1]] : [k * 0.6, 1.4];
      const T = [lerp(lerp(rest[0], wide[0], open), round[0], hug), lerp(lerp(rest[1], wide[1], open), round[1], hug)];
      const [E, Wr] = ikHint(S, T, 1.25, 1.15, [k * 2.2, 2.6]);
      limb(g, S, E, Wr, 0.44, 0.36, 0.32, M_COL.skin);
      g.fillStyle = M_COL.kurta; g.beginPath(); g.ellipse(S[0], S[1] + 0.25, 0.42, 0.5, Math.atan2(E[1] - S[1], E[0] - S[0]) - PI / 2, 0, TAU); g.fill();
      hand(g, Wr[0], Wr[1], Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), 0.26, 'open', k > 0 ? -1 : 1, M_COL.skin, M_COL.skinD);
    }
    g.restore();
  }

  // ------------------------------------------------------------------ the man at the foot of the queue (shot 8), waist up
  // o: { x, y: his neck's base; R: px per head radius; turn 0..1 (0: his back to us, 1: three-quarter toward us), head 0..1
  //      (his head leads the turn), point 0..1 (his right arm up, pointing down past us to our left), shout 0..1 }
  const MAN = { skin: '#a8714b', skinD: '#7f5134', hair: '#15100c', shirt: '#4f6fa8', shirtD: '#3a548a', shirtL: '#7f9ad0' };
  function man(g, o) {
    const R = o.R, turn = clamp(o.turn || 0), hd = clamp(o.head ?? turn);
    g.save(); g.translate(o.x, o.y); g.scale(R, R);
    const yawB = lerp(PI, PI + 0.85 * PI, turn) % TAU, yawH = PI + hd * 0.9 * PI;   // body and head: from his back to three-quarter
    const cosB = Math.cos(yawB), sw = 1.55 * (0.62 + 0.38 * Math.abs(cosB));
    // the shirt: shoulders to the waist (below the frame), lit from our side by the open door
    // trousers to the bottom of the frame, then the shirt over them
    g.fillStyle = '#262a3a'; g.beginPath(); g.moveTo(-sw * 0.9, 4.2); g.lineTo(sw * 0.9, 4.2); g.lineTo(sw * 0.82, 14); g.lineTo(-sw * 0.82, 14); g.closePath(); g.fill();
    g.fillStyle = '#1a1d2a'; g.fillRect(-0.08, 4.6, 0.16, 9.4);
    g.fillStyle = MAN.shirtD; g.beginPath(); g.moveTo(-sw, 0.55); g.quadraticCurveTo(-sw * 0.95, -0.05, -0.4, -0.12); g.lineTo(0.4, -0.12); g.quadraticCurveTo(sw * 0.95, -0.05, sw, 0.55); g.lineTo(sw * 0.98, 4.6); g.quadraticCurveTo(0, 4.85, -sw * 0.98, 4.6); g.closePath(); g.fill();
    g.fillStyle = MAN.shirt; g.beginPath(); g.moveTo(-sw * 0.9, 0.6); g.quadraticCurveTo(-sw * 0.85, 0.05, -0.35, -0.05); g.lineTo(0.35, -0.05); g.quadraticCurveTo(sw * 0.4, 0.05, sw * 0.3, 0.6); g.lineTo(sw * 0.3, 4.7); g.quadraticCurveTo(-sw * 0.3, 4.8, -sw * 0.9, 4.55); g.closePath(); g.fill();
    if (Math.cos(yawB) > 0.1) { g.fillStyle = MAN.shirtL; g.beginPath(); g.moveTo(-0.32, -0.08); g.lineTo(0, 0.45); g.lineTo(0.32, -0.08); g.lineTo(0.2, -0.12); g.lineTo(0, 0.2); g.lineTo(-0.2, -0.12); g.closePath(); g.fill(); }   // the collar
    // the neck and head (a ball: the face slides round as he turns, the hair stays on it)
    g.fillStyle = MAN.skinD; g.beginPath(); g.roundRect(-0.3, -0.55, 0.6, 0.6, 0.16); g.fill();
    g.save(); g.translate(0, -1.25); probe(g, 'man-head', 0, 0, 1.1);
    const X = (lon) => Math.sin(yawH + lon), V = (lon) => Math.cos(yawH + lon);
    g.fillStyle = MAN.hair; g.beginPath(); g.ellipse(0, -0.08, 1.0, 1.06, 0, 0, TAU); g.fill();
    const front = Math.cos(yawH);
    if (front > -0.3) {
      g.save(); g.beginPath(); g.ellipse(0, 0, 0.96, 1.02, 0, 0, TAU); g.clip();
      g.fillStyle = MAN.skin; g.beginPath(); g.ellipse(X(0) * 0.45, 0.2, 0.86 * (0.5 + 0.5 * Math.max(0, front)), 0.9, 0, 0, TAU); g.fill();
      for (const lon of [-0.42, 0.42]) {
        const v = V(lon); if (v < 0.15) continue;
        const ex = X(lon) * 0.88, ey = 0.1;
        g.fillStyle = '#1b1214'; g.beginPath(); g.ellipse(ex, ey, 0.09 * (0.4 + 0.6 * v), 0.11, 0, 0, TAU); g.fill();
        g.strokeStyle = MAN.hair; g.lineWidth = 0.08; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - 0.15, ey - 0.24 - 0.05 * (o.shout || 0)); g.lineTo(ex + 0.15, ey - 0.22 - 0.05 * (o.shout || 0)); g.stroke();
      }
      if (front > 0.05) { g.fillStyle = MAN.skinD; g.beginPath(); g.ellipse(X(0) * 1.0, 0.42, 0.08, 0.06, 0, 0, TAU); g.fill(); }
      const sh = clamp(o.shout || 0);
      g.fillStyle = '#5b2a2a'; g.beginPath(); g.ellipse(X(0) * 0.9, 0.68, 0.16 * (0.5 + 0.5 * Math.max(0, front)), 0.04 + 0.13 * sh, 0, 0, TAU); g.fill();
      g.restore();
      g.fillStyle = MAN.hair; g.beginPath(); g.ellipse(0, -0.55, 1.0, 0.5, 0, PI, TAU); g.fill();
      g.beginPath(); g.moveTo(X(-1.3) * 0.98, -0.2); g.quadraticCurveTo(X(0) * 0.6, -0.62, X(1.3) * 0.98, -0.2); g.lineTo(X(1.3), -0.6); g.lineTo(X(-1.3), -0.6); g.closePath(); g.fill();
    }
    for (const lon of [-1.5, 1.5]) { const v = V(lon); if (v > -0.4 && v < 0.6) { g.fillStyle = MAN.skinD; g.beginPath(); g.ellipse(X(lon) * 0.96, 0.18, 0.13, 0.22, 0, 0, TAU); g.fill(); } }
    g.restore();
    // his right arm (on our left as he faces us): up, pointing down past us to our left, at most an arm's length out
    const pt = clamp(o.point || 0);
    if (pt > 0.01) {
      const S = [-sw * 0.85, 0.35], T = [lerp(-sw * 0.9, -3.0, pt), lerp(2.6, 1.3, pt)];
      const [E, Wr] = ik(S, T, 1.55, 1.4, -1);
      limb(g, S, E, Wr, 0.62, 0.52, 0.42, MAN.shirt);
      hand(g, Wr[0], Wr[1], Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), 0.3, 'point', 1, MAN.skin, MAN.skinD);
    }
    g.restore();
  }

  window.CHARS = { pihu, youBack, youArm, hand, ik, limb, SKIN, P_COL, Y_COL, carry, kidSmall, mumSmall, pointArm, mumFront, man, ikHint };
})();
