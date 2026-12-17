// Reel 84 — the people: the friend (a waist-up rig with two-bone arms, fixed hand poses swapped whole, hair locked to the head)
// and your two forearms in POV. Pure functions of their arguments.
(() => {
  const D = window.D;
  const { TAU, DEG, clamp, lerp, ell, rr, poly, lg, rg, rgba, mix } = D;

  // ------------------------------------------------------------------ two-bone IK (2D), with the elbow on the pole's side
  // S shoulder, H hand target, a upper length, b forearm length, pole: a point the elbow bends toward.
  // The reach never stretches: a target out of reach is pulled in along the line (keyed arms that never stretch).
  function ik2(S, H, a, b, pole, minBend = 8) {
    let dx = H.x - S.x, dy = H.y - S.y, d = Math.hypot(dx, dy);
    const maxR = (a + b) * Math.cos(minBend * DEG / 2) , minR = Math.abs(a - b) + 1;
    const dd = clamp(d, minR, maxR);
    if (d < 1e-6) { dx = 1; dy = 0; d = 1; }
    const ux = dx / d, uy = dy / d;
    const Hc = { x: S.x + ux * dd, y: S.y + uy * dd };
    const ca = clamp((a * a + dd * dd - b * b) / (2 * a * dd), -1, 1), ang = Math.acos(ca);
    // two solutions: rotate the S→H direction by ±ang; pick the one nearer the pole
    const c = Math.cos(ang), s = Math.sin(ang);
    const e1 = { x: S.x + a * (ux * c - uy * s), y: S.y + a * (ux * s + uy * c) };
    const e2 = { x: S.x + a * (ux * c + uy * s), y: S.y + a * (-ux * s + uy * c) };
    const E = Math.hypot(e1.x - pole.x, e1.y - pole.y) < Math.hypot(e2.x - pole.x, e2.y - pole.y) ? e1 : e2;
    return { S, E, H: Hc };
  }

  // a tapered limb S→E→H as one smooth outline (no seam at the elbow): widths at shoulder, elbow, wrist
  function limb(g, S, Ep, H, w0, w1, w2, col) {
    const n1 = norm(S, Ep), n2 = norm(Ep, H), ne = normAvg(n1, n2);
    const L = [[S.x + n1.x * w0, S.y + n1.y * w0], [Ep.x + ne.x * w1, Ep.y + ne.y * w1], [H.x + n2.x * w2, H.y + n2.y * w2]];
    const R = [[S.x - n1.x * w0, S.y - n1.y * w0], [Ep.x - ne.x * w1, Ep.y - ne.y * w1], [H.x - n2.x * w2, H.y - n2.y * w2]];
    g.fillStyle = col; g.beginPath();
    g.moveTo(L[0][0], L[0][1]); g.quadraticCurveTo(L[1][0], L[1][1], (L[1][0] + L[2][0]) / 2, (L[1][1] + L[2][1]) / 2); g.lineTo(L[2][0], L[2][1]);
    g.arc(H.x, H.y, w2, Math.atan2(n2.y, n2.x), Math.atan2(-n2.y, -n2.x), false);
    g.lineTo(R[2][0], R[2][1]); g.lineTo((R[1][0] + R[2][0]) / 2, (R[1][1] + R[2][1]) / 2); g.quadraticCurveTo(R[1][0], R[1][1], R[0][0], R[0][1]);
    g.arc(S.x, S.y, w0, Math.atan2(-n1.y, -n1.x), Math.atan2(n1.y, n1.x), false);
    g.closePath(); g.fill();
    // the elbow's own round, so a sharp bend stays solid
    g.beginPath(); g.arc(Ep.x, Ep.y, w1 * 0.98, 0, TAU); g.fill();
  }
  function seg(g, A, B, w0, w1, col) {         // one tapered segment
    const n = norm(A, B); g.fillStyle = col; g.beginPath();
    g.moveTo(A.x + n.x * w0, A.y + n.y * w0); g.lineTo(B.x + n.x * w1, B.y + n.y * w1);
    g.arc(B.x, B.y, w1, Math.atan2(n.y, n.x), Math.atan2(-n.y, -n.x), false);
    g.lineTo(A.x - n.x * w0, A.y - n.y * w0); g.arc(A.x, A.y, w0, Math.atan2(-n.y, -n.x), Math.atan2(n.y, n.x), false); g.closePath(); g.fill();
  }
  const norm = (A, B) => { const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1; return { x: -dy / d, y: dx / d }; };
  const normAvg = (a, b) => { const x = a.x + b.x, y = a.y + b.y, d = Math.hypot(x, y) || 1; return { x: x / d, y: y / d }; };
  const at = (A, B, u) => ({ x: lerp(A.x, B.x, u), y: lerp(A.y, B.y, u) });

  // ------------------------------------------------------------------ hands: fixed poses, drawn whole (never blended)
  // Hand units: the wrist at (0, 0), the fingers toward +x, the back of the hand toward the viewer, the thumb on the -y side
  // (mirror -1 puts it on +y). Clean flat shapes: capsules with a thin darker edge where fingers overlap. A change of pose is a
  // swap on one frame, never an in-between.
  const POSE = {
    stop:  { fingers: [[0, 64, -9], [0, 70, -3], [0, 66, 3], [0, 54, 9]], thumb: [-48, 44], fist: false },
    open:  { fingers: [[0, 62, -7], [0, 68, -2], [0, 64, 3], [0, 52, 8]], thumb: [-40, 42], fist: false },
    reach: { fingers: [[0.2, 60, -5], [0.25, 66, -1], [0.3, 62, 3], [0.35, 50, 7]], thumb: [-32, 40], fist: false },
    relax: { fingers: [[0.45, 58, -3], [0.5, 64, 0], [0.55, 60, 3], [0.6, 48, 6]], thumb: [-22, 38], fist: false },
    cup:   { fingers: [[0.7, 60, -2], [0.72, 66, 0], [0.75, 62, 2], [0.78, 50, 4]], thumb: [-44, 40], fist: false },
    grip:  { fingers: [[1, 60, 0], [1, 66, 0], [1, 62, 0], [1, 50, 0]], thumb: [-10, 38], fist: true },
    pinch: { fingers: [[0.55, 60, -4], [1, 66, 0], [1, 62, 0], [1, 50, 0]], thumb: [-20, 40], fist: false },
    flat:  { fingers: [[0, 62, -2], [0, 68, -1], [0, 64, 1], [0, 52, 2]], thumb: [-16, 40], fist: false },
  };
  function cap(g, A, B, w, col, edge) {
    g.lineCap = 'round';
    if (edge) { g.strokeStyle = edge; g.lineWidth = w * 2 + 3.5; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke(); }
    g.strokeStyle = col; g.lineWidth = w * 2; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
  }
  function hand(g, x, y, ang, size, pose, o = {}) {
    const P = POSE[pose] || POSE.relax, m = o.mirror || 1, skin = o.skin || '#e0a982';
    const edge = mix(skin, '#5b2c17', 0.42), shade = mix(skin, '#5b2c17', 0.18);
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(size / 100, (size / 100) * m);
    const ys = [-21, -7, 7, 20], ws = [8.6, 9.2, 8.8, 7.6];
    // the far fingers first (little, ring), so nearer ones overlap them
    const order = m > 0 ? [3, 2, 1, 0] : [3, 2, 1, 0];
    if (P.fist) {
      // a fist: the palm, then four folded fingers as a row of knuckle stubs, then the thumb across them
      g.fillStyle = edge; rr(g, -6, -30, 80, 60, 22); g.fill();
      g.fillStyle = skin; rr(g, -4, -28, 76, 56, 20); g.fill();
      for (const i of order) cap(g, { x: 56, y: ys[i] * 1.05 }, { x: 70, y: ys[i] * 1.05 }, ws[i] + 1, skin, edge);
      g.fillStyle = shade; rr(g, 54, -26, 10, 52, 5); g.fill();
      cap(g, { x: 14, y: -26 }, { x: 52, y: -12 }, 10, skin, edge);
    } else {
      // palm (back of the hand)
      g.fillStyle = edge; g.beginPath(); g.moveTo(-6, -25); g.quadraticCurveTo(30, -35, 62, -29); g.quadraticCurveTo(72, 0, 62, 29); g.quadraticCurveTo(30, 34, -6, 24); g.closePath(); g.fill();
      g.fillStyle = skin; g.beginPath(); g.moveTo(-4, -23); g.quadraticCurveTo(30, -33, 61, -27); g.quadraticCurveTo(70, 0, 61, 27); g.quadraticCurveTo(30, 32, -4, 22); g.closePath(); g.fill();
      for (const i of order) {
        const [curl, len, spr] = P.fingers[i];
        const base = { x: 58, y: ys[i] };
        const a = spr * DEG, L1 = len * 0.52, L2 = len * 0.48;
        // curled fingers fold toward the palm: foreshortened, the tip turned down (+y side of the hand is "down" for m = 1)
        const k1 = { x: base.x + Math.cos(a) * L1 * (1 - curl * 0.55), y: base.y + Math.sin(a) * L1 * (1 - curl * 0.55) };
        const a2 = a + curl * 1.6;
        const tip = { x: k1.x + Math.cos(a2) * L2 * (1 - curl * 0.5), y: k1.y + Math.sin(a2) * L2 * (1 - curl * 0.5) * 0.6 };
        cap(g, base, k1, ws[i], skin, edge); cap(g, k1, tip, ws[i] * 0.92, skin, null);
        g.fillStyle = skin; ell(g, k1.x, k1.y, ws[i] * 0.98, ws[i] * 0.98); g.fill();
      }
      g.strokeStyle = shade; g.lineWidth = 2.2; g.beginPath(); g.moveTo(48, -22); g.quadraticCurveTo(56, 0, 48, 20); g.stroke();
      // thumb
      const ta = P.thumb[0] * DEG, tl = P.thumb[1];
      const t0 = { x: 10, y: -20 }, t1 = { x: t0.x + Math.cos(ta) * tl * 0.55, y: t0.y + Math.sin(ta) * tl * 0.55 };
      const t2 = { x: t1.x + Math.cos(ta + 0.25) * tl * 0.5, y: t1.y + Math.sin(ta + 0.25) * tl * 0.5 };
      cap(g, t0, t1, 10.5, skin, edge); cap(g, t1, t2, 9.2, skin, edge); cap(g, t0, t1, 10.5, skin, null);
    }
    g.restore();
  }
  function mitt(g, x, y, ang, size, o = {}) {
    // an oven mitt, cuff at (0,0), pointing +x
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(size / 100, (size / 100) * (o.mirror || 1));
    g.fillStyle = '#e8473a';
    g.beginPath(); g.moveTo(-30, -34); g.lineTo(40, -40); g.bezierCurveTo(96, -46, 120, -12, 112, 14); g.bezierCurveTo(104, 40, 70, 44, 40, 38); g.lineTo(-30, 36); g.closePath(); g.fill();
    // thumb
    g.beginPath(); g.moveTo(28, -36); g.bezierCurveTo(40, -74, 74, -78, 78, -56); g.bezierCurveTo(80, -42, 62, -34, 50, -38); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(140,30,20,0.35)'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-10 + i * 22, -38); g.lineTo(-14 + i * 24, 36); g.stroke(); }
    g.fillStyle = '#f4f1ea'; rr(g, -46, -40, 30, 80, 10); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ the friend
  // F: { x, y (hip centre at the counter line), s, turn (0 side-on facing right .. 1 facing you), lean (deg), bob px,
  //      head: { yaw -1..1 (-1 looks to screen-left), tilt deg, look {x,y} pupils -1..1 }, expr: { brow, eyes 0..1 open, mouth },
  //      armN/armF (the near/far arm, or L/R in front view): { hand {x,y}, pole {x,y}, pose, ang (hand angle, rad), show },
  //      jug: callback drawn between the far arm and the body, or in front }
  const SK = { skin: '#a8694a', skinD: '#8a5236', skinL: '#bf8463', hair: '#1d1a1c', hairL: '#33302f', shirt: '#3d6be0', shirtD: '#2f54b8', shirtL: '#5a85ee' };
  function friendArm(g, A, s, front) {
    if (!A || A.show === false) return null;
    const S = A.S, a = 136 * s, b = 126 * s;
    const R = ik2(S, A.hand, a, b, A.pole || { x: S.x + 200 * s, y: S.y + 200 * s });
    // the sleeve: the top of the upper arm in the shirt's blue, the rest skin
    limb(g, R.S, R.E, R.H, 24 * s, 19 * s, 15 * s, SK.skin);
    const sl = at(R.S, R.E, 0.48);
    g.lineCap = 'round'; g.strokeStyle = SK.shirtD; g.lineWidth = 66 * s; g.beginPath(); g.moveTo(R.S.x, R.S.y); g.lineTo(sl.x, sl.y); g.stroke();
    g.strokeStyle = A.shirt || SK.shirt; g.lineWidth = 60 * s; g.beginPath(); g.moveTo(R.S.x, R.S.y); g.lineTo(sl.x, sl.y); g.stroke();
    const ha = A.ang ?? Math.atan2(R.H.y - R.E.y, R.H.x - R.E.x);
    hand(g, R.H.x, R.H.y, ha, 74 * s, A.pose || 'relax', { mirror: A.mirror || 1, skin: SK.skin });
    return R;
  }
  function friendHead(g, x, y, s, H = {}, X = {}) {
    const yaw = clamp(H.yaw ?? 0, -1, 1), tilt = (H.tilt || 0) * DEG;
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
    const W = 74, Hh = 92, fx = yaw * 26;           // features slide across the face as it turns
    // back hair mass (locked to the head)
    g.fillStyle = SK.hair; ell(g, -fx * 0.4, -26, W * 1.06, Hh * 0.86); g.fill();
    // ears
    g.fillStyle = SK.skinD;
    if (yaw < 0.75) { ell(g, W * 0.97 - fx * 0.15, 4, 13, 20); g.fill(); }
    if (yaw > -0.75) { ell(g, -W * 0.97 - fx * 0.15, 4, 13, 20); g.fill(); }
    // face
    g.fillStyle = SK.skin; ell(g, fx * 0.12, 6, W * (1 - Math.abs(yaw) * 0.06), Hh); g.fill();
    g.fillStyle = rgba('#6b3a22', 0.16); ell(g, fx * 0.12 + (yaw > 0 ? -W * 0.55 : W * 0.55), 14, W * 0.42, Hh * 0.9); g.fill();
    // curly hair on top (circles fixed in head space)
    g.fillStyle = SK.hair;
    const curls = [[-60, -62, 26], [-34, -84, 28], [-4, -92, 30], [28, -86, 28], [54, -66, 26], [70, -36, 20], [-74, -34, 20], [-46, -60, 22], [14, -68, 24]];
    for (const [cx, cy, r] of curls) { ell(g, cx - fx * 0.3, cy, r, r); g.fill(); }
    g.fillStyle = SK.hairL; for (const [cx, cy, r] of curls.slice(0, 6)) { ell(g, cx - fx * 0.3 - r * 0.25, cy - r * 0.3, r * 0.35, r * 0.3); g.fill(); }
    // brows, eyes, nose, mouth
    const eo = clamp(X.eyes ?? 1), brow = X.brow || 0, lx = (H.look?.x ?? 0) * 6, ly = (H.look?.y ?? 0) * 5;
    for (const sd of [-1, 1]) {
      const ex = fx + sd * 28 * (1 - Math.abs(yaw) * 0.25) + (sd === Math.sign(yaw) ? yaw * 6 : 0), ey = -6;
      if (Math.abs(yaw) > 0.7 && sd === -Math.sign(yaw)) continue;            // the far eye hides past three-quarter
      g.fillStyle = '#ffffff'; ell(g, ex, ey, 15, 13 * eo + 1); g.fill();
      g.fillStyle = '#2a1a14'; ell(g, ex + lx, ey + ly * eo, 8, Math.min(8, 13 * eo + 0.5)); g.fill();
      g.fillStyle = '#ffffff'; ell(g, ex + lx + 3, ey + ly * eo - 3, 2.6, 2.6 * eo); g.fill();
      // brow: brow > 0 raised (alarm), < 0 knitted
      g.strokeStyle = SK.hair; g.lineWidth = 8; g.lineCap = 'round';
      const by = ey - 26 - brow * 8, inner = sd * -1 * brow * 5;
      g.beginPath(); g.moveTo(ex - 14, by + 3 + (sd < 0 ? 0 : inner)); g.lineTo(ex + 14, by + 3 + (sd < 0 ? inner : 0)); g.stroke();
    }
    g.fillStyle = SK.skinD; g.beginPath(); g.moveTo(fx * 1.25 - 4, 2); g.quadraticCurveTo(fx * 1.35 + 14, 30, fx * 1.25, 34); g.quadraticCurveTo(fx * 1.25 - 10, 34, fx * 1.25 - 12, 28); g.fill();
    mouth(g, fx * 1.1, 58, X.mouth || 'flat');
    g.restore();
  }
  function mouth(g, x, y, m) {
    g.save(); g.translate(x, y);
    const dark = '#5a1f1a', tongue = '#e06a5e', teeth = '#ffffff';
    if (m === 'flat') { g.strokeStyle = dark; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-16, 0); g.lineTo(16, 0); g.stroke(); }
    else if (m === 'smile') { g.strokeStyle = dark; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, -4); g.quadraticCurveTo(0, 14, 20, -4); g.stroke(); }
    else if (m === 'grin') { g.fillStyle = dark; g.beginPath(); g.moveTo(-26, -6); g.quadraticCurveTo(0, 30, 26, -6); g.closePath(); g.fill(); g.fillStyle = teeth; g.fillRect(-20, -6, 40, 8); }
    else if (m === 'shout') { g.fillStyle = dark; ell(g, 0, 6, 20, 18); g.fill(); g.fillStyle = tongue; ell(g, 0, 16, 12, 7); g.fill(); g.fillStyle = teeth; g.fillRect(-14, -11, 28, 6); }
    else if (m === 'o') { g.fillStyle = dark; ell(g, 0, 4, 10, 13); g.fill(); }
    else if (m === 'gulp') { g.strokeStyle = dark; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-7, -5, 0, 2); g.quadraticCurveTo(7, 9, 14, 2); g.stroke(); }
    else if (m === 'sheep') { g.strokeStyle = dark; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-18, 4); g.quadraticCurveTo(-4, -4, 6, 2); g.quadraticCurveTo(12, 6, 18, -2); g.stroke(); }
    g.restore();
  }
  // the torso, as a shirt: turn 0 side-on (facing right) .. 1 front. Swapped whole at 0.5 with a held side-front in-between.
  function friendTorso(g, x, y, s, turn) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const view = turn < 0.34 ? 'side' : turn < 0.66 ? 'three' : 'front';
    const w = view === 'side' ? 96 : view === 'three' ? 124 : 140;
    // legs (jeans), down past the island's edge
    g.fillStyle = '#2f3f5e';
    if (view === 'side') { poly(g, [[-70, 0], [64, 0], [70, 420], [-40, 420]]); g.fill(); g.fillStyle = '#26344f'; poly(g, [[-70, 0], [-8, 0], [-14, 420], [-40, 420]]); g.fill(); }
    else { poly(g, [[-w + 16, 0], [w - 16, 0], [w - 20, 420], [8, 420], [0, 60], [-8, 420], [-w + 20, 420]]); g.fill(); g.fillStyle = '#26344f'; poly(g, [[-2, 50], [2, 50], [6, 420], [-6, 420]]); g.fill(); }
    // neck
    g.fillStyle = SK.skinD; rr(g, -26 + (view === 'side' ? 10 : 0), -330, 52, 70, 18); g.fill();
    // shirt body
    g.fillStyle = SK.shirt;
    g.beginPath(); g.moveTo(-w, -262); g.quadraticCurveTo(-w - 8, -250, -w + 4, -160); g.lineTo(-w + 14, 10); g.lineTo(w - 14, 10); g.lineTo(w - 4, -160); g.quadraticCurveTo(w + 8, -250, w, -262);
    g.quadraticCurveTo(w * 0.5, -292, 0, -290); g.quadraticCurveTo(-w * 0.5, -292, -w, -262); g.closePath(); g.fill();
    // shading side, and the collar
    g.fillStyle = SK.shirtD;
    if (view === 'side') { poly(g, [[-w, -262], [-w * 0.2, -280], [-w * 0.3, 10], [-w + 14, 10], [-w + 4, -160]]); g.fill(); }
    else { poly(g, [[w * 0.55, -276], [w, -262], [w - 4, -160], [w - 14, 10], [w * 0.62, 10]]); g.fill(); }
    if (view !== 'side') { g.fillStyle = SK.skinD; ell(g, view === 'three' ? 8 : 0, -282, 30, 14, 0, Math.PI); g.fill(); g.strokeStyle = SK.shirtL; g.lineWidth = 7; ell(g, view === 'three' ? 8 : 0, -282, 33, 17, 0.1, Math.PI - 0.1); g.stroke(); }
    else { g.strokeStyle = SK.shirtL; g.lineWidth = 7; g.beginPath(); g.moveTo(10, -290); g.quadraticCurveTo(40, -272, 60, -284); g.stroke(); }
    g.restore();
    // shoulder points (canvas space) for the arms
    if (view === 'side') return { near: { x: x + 6 * s, y: y - 250 * s }, far: { x: x + 28 * s, y: y - 258 * s }, neck: { x: x + 10 * s, y: y - 300 * s }, view };
    if (view === 'three') return { near: { x: x + 104 * s, y: y - 246 * s }, far: { x: x - 92 * s, y: y - 250 * s }, neck: { x: x + 8 * s, y: y - 300 * s }, view };
    return { near: { x: x + 120 * s, y: y - 246 * s }, far: { x: x - 120 * s, y: y - 246 * s }, neck: { x, y: y - 300 * s }, view };
  }
  function friend(g, F) {
    // arms and props are solved in world space; only the torso and head are drawn in the lean's rotated frame
    const s = F.s, x = F.x, y = F.y + (F.bob || 0), L = (F.lean || 0) * DEG;
    const rot = (P) => ({ x: x + (P.x - x) * Math.cos(L) - (P.y - y) * Math.sin(L), y: y + (P.x - x) * Math.sin(L) + (P.y - y) * Math.cos(L) });
    const sh0 = friendTorsoPoints(x, y, s, F.turn);
    const sh = { near: rot(sh0.near), far: rot(sh0.far), neck: rot(sh0.neck), view: sh0.view };
    if (F.drawFar) F.drawFar(g, sh);
    if (F.armF && !F.armFLate) friendArm(g, { ...F.armF, S: sh.far }, s);
    if (F.behind) F.behind(g, sh);
    g.save(); g.translate(x, y); g.rotate(L); g.translate(-x, -y);
    friendTorso(g, x, y, s, F.turn);
    g.restore();
    const hx = sh.neck.x + (F.head?.dx || 0) * s, hy = sh.neck.y - 92 * s + (F.head?.dy || 0) * s;
    friendHead(g, hx, hy, s, { ...(F.head || {}), tilt: (F.head?.tilt || 0) + (F.lean || 0) * 0.6 }, F.expr || {});
    if (F.mid) F.mid(g, sh);
    if (F.armN && !F.armNLate) friendArm(g, { ...F.armN, S: sh.near }, s);
    if (F.front) F.front(g, sh);
    return sh;
  }
  function friendTorsoPoints(x, y, s, turn) {
    const view = turn < 0.34 ? 'side' : turn < 0.66 ? 'three' : 'front';
    if (view === 'side') return { near: { x: x + 6 * s, y: y - 250 * s }, far: { x: x + 28 * s, y: y - 258 * s }, neck: { x: x + 10 * s, y: y - 300 * s }, view };
    if (view === 'three') return { near: { x: x + 104 * s, y: y - 246 * s }, far: { x: x - 92 * s, y: y - 250 * s }, neck: { x: x + 8 * s, y: y - 300 * s }, view };
    return { near: { x: x + 120 * s, y: y - 246 * s }, far: { x: x - 120 * s, y: y - 246 * s }, neck: { x, y: y - 300 * s }, view };
  }

  // ------------------------------------------------------------------ your forearms (POV), from the bottom corners
  // A: { side: 'R'|'L', hand {x,y}, pose (hand pose name, or 'mitt'), ang (hand angle, rad), size, sleeve colour, elbowOut px }
  const YOU = { skin: '#e3a985', sleeve: '#5e8a4a', sleeveD: '#4b7239', cuff: '#4b7239' };
  function yourArm(g, A) {
    // your arm in POV: two bones from a shoulder well below the frame's corner, the elbow held below/beside that corner,
    // so the forearm always comes in from a bottom corner, sleeved to the wrist (no hand without its arm)
    const R = A.side === 'R';
    const S = R ? { x: 1260, y: 2720 } : { x: -180, y: 2720 };
    const a = 900, b = 780;
    const pole = R ? { x: 1520, y: 2250 } : { x: -60, y: 2900 };              // the left elbow below the bottom-left corner
    const K = ik2(S, A.hand, a, b, A.pole || pole, 4);
    const w = A.size || 1;
    limb(g, K.S, K.E, K.H, 120 * w, 96 * w, 60 * w, YOU.skin);
    // the long sleeve covers the arm to just short of the wrist
    const cuffAt = at(K.E, K.H, A.cuff ?? 0.9);
    limb(g, K.S, K.E, cuffAt, 134 * w, 108 * w, 76 * w, YOU.sleeve);
    g.fillStyle = YOU.sleeveD; ell(g, cuffAt.x, cuffAt.y, 76 * w, 76 * w); g.fill();
    g.fillStyle = YOU.sleeve; ell(g, cuffAt.x - 4, cuffAt.y - 4, 68 * w, 68 * w); g.fill();
    // a fold line or two in the sleeve
    g.strokeStyle = YOU.sleeveD; g.lineWidth = 6; g.lineCap = 'round';
    for (const u of [0.45, 0.65]) { const P = at(K.E, cuffAt, u), n = { x: -(cuffAt.y - K.E.y), y: cuffAt.x - K.E.x }, d = Math.hypot(n.x, n.y) || 1;
      g.beginPath(); g.moveTo(P.x + n.x / d * 50 * w, P.y + n.y / d * 50 * w); g.quadraticCurveTo(P.x + 14, P.y + 10, P.x - n.x / d * 30 * w, P.y - n.y / d * 30 * w); g.stroke(); }
    const ha = A.ang ?? Math.atan2(K.H.y - K.E.y, K.H.x - K.E.x);
    if (A.pose === 'mitt') mitt(g, K.H.x, K.H.y, ha, 210 * w, { mirror: R ? 1 : -1 });
    else if (A.pose) hand(g, K.H.x, K.H.y, ha, 160 * w * (A.handScale || 1), A.pose, { mirror: A.mirror ?? (R ? 1 : -1), skin: YOU.skin });
    return K;
  }

  window.RIG = { ik2, limb, seg, hand, mitt, friend, friendHead, friendTorso, friendArm, friendTorsoPoints, yourArm, POSE, SK, YOU };
})();
