// people.js — reel 88's figure rig. Every limb is two bones solved from its root (shoulder, hip) to a target (wrist,
// ankle): the bones keep their lengths (a target out of reach straightens the limb, never stretches it), and the joint
// goes to the side the pose names. Hands are whole drawings in a few fixed poses, swapped whole. Hair and beards are
// solid shapes drawn in the head's own frame, so they move with it. Pure functions; P carries the whole pose.
(() => {
  const { TAU, clamp, lerp, ell, rr, poly } = window.WD;

  // ---------------------------------------------------------------- two-bone IK
  // root (rx, ry) → target (tx, ty), bone lengths a then b; bend +1 / −1 picks the joint's side (the sign of the turn
  // from the root→target line to the root→joint line, in screen space). Returns the joint and the reached end.
  function ik2(rx, ry, tx, ty, a, b, bend) {
    const dx = tx - rx, dy = ty - ry, d = Math.hypot(dx, dy) || 1e-6;
    const dd = clamp(d, Math.abs(a - b) + 0.01, a + b - 0.01);
    const A = Math.acos(clamp((a * a + dd * dd - b * b) / (2 * a * dd), -1, 1));
    const base = Math.atan2(dy, dx), ang = base + bend * A;
    return { jx: rx + Math.cos(ang) * a, jy: ry + Math.sin(ang) * a, ex: rx + Math.cos(base) * dd, ey: ry + Math.sin(base) * dd };
  }

  // a tapered capsule from (x0,y0,r0) to (x1,y1,r1)
  function capsule(g, x0, y0, r0, x1, y1, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1e-6, nx = -dy / L, ny = dx / L;
    g.fillStyle = c;
    g.beginPath(); g.moveTo(x0 + nx * r0, y0 + ny * r0); g.lineTo(x1 + nx * r1, y1 + ny * r1); g.lineTo(x1 - nx * r1, y1 - ny * r1); g.lineTo(x0 - nx * r0, y0 - ny * r0); g.closePath(); g.fill();
    ell(g, x0, y0, r0, r0); g.fill(); ell(g, x1, y1, r1, r1); g.fill();
  }

  // ---------------------------------------------------------------- hands: whole poses, never morphed
  // drawn in the hand's frame: x along the forearm's direction from the wrist, y across; side = +1 / −1 mirrors
  // the thumb. u = the figure's unit (a hundredth of its standing height).
  function hand(g, x, y, ang, u, pose, skin, side = 1, outline = null) {
    if (pose === 'none') return;
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(u, u * side);
    if (window.UI88) window.UI88.rec(g, 'hand', -1, -3.2, 10, 6.4);
    g.fillStyle = skin;
    const ln = outline || 'rgba(0,0,0,0.18)';
    if (pose === 'fist') {
      rr(g, -0.6, -2.6, 5.2, 5.2, 2.2); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.12)'; rr(g, 2.6, -2.4, 1.2, 4.8, 0.6); g.fill(); g.fillStyle = skin;
      ell(g, 1.8, -3.0, 1.9, 1.1, 0.2); g.fill();                              // the thumb across
    } else if (pose === 'point') {
      rr(g, -0.6, -2.4, 4.8, 4.8, 2.0); g.fill();
      rr(g, 3.0, -2.5, 5.4, 1.7, 0.85); g.fill();                              // the index finger, out along the arm
      ell(g, 1.6, -2.9, 1.8, 1.0, 0.25); g.fill();
    } else if (pose === 'grip') {                                             // curled round something held at (3.6, 0)
      rr(g, -0.6, -2.7, 5.4, 5.4, 2.4); g.fill();
      ell(g, 2.4, -3.0, 1.9, 1.1, 0.3); g.fill();
    } else if (pose === 'palm') {                                             // open, fingers together, seen flat
      ell(g, 2.6, 0, 3.2, 2.7); g.fill();
      rr(g, 3.8, -2.4, 4.6, 4.8, 2.2); g.fill();
      ell(g, 1.6, -3.1, 2.4, 1.15, -0.5); g.fill();                            // the thumb
      g.strokeStyle = ln; g.lineWidth = 0.35;
      g.beginPath(); g.moveTo(5.0, -0.8); g.lineTo(8.0, -0.8); g.moveTo(5.0, 0.8); g.lineTo(8.0, 0.8); g.stroke();
    } else {                                                                  // 'open': relaxed, slightly cupped
      ell(g, 2.4, 0, 3.0, 2.6); g.fill();
      rr(g, 3.6, -2.2, 3.9, 4.4, 2.0); g.fill();
      ell(g, 1.8, -2.8, 2.0, 1.05, -0.35); g.fill();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- an arm: shoulder → elbow → wrist, sleeve over the top
  // A = { sx, sy, tx, ty, bend, pose, hang?: hand angle override, held?: fn(g, wx, wy, ang) drawn before the hand }
  function arm(g, A, u, sty) {
    const ua = 15 * u, fa = 13.5 * u;
    const q = ik2(A.sx, A.sy, A.tx, A.ty, ua, fa, A.bend);
    const fang = Math.atan2(q.ey - q.jy, q.ex - q.jx);
    const sleeve = sty.sleeve || 'short';
    capsule(g, A.sx, A.sy, 4.1 * u, q.jx, q.jy, 3.4 * u, sty.shirt);                       // the upper arm, in its sleeve
    if (sleeve === 'long') {
      capsule(g, q.jx, q.jy, 3.3 * u, q.ex, q.ey, 2.8 * u, sty.shirt);
      const cx = lerp(q.jx, q.ex, 0.86), cy = lerp(q.jy, q.ey, 0.86);
      capsule(g, cx, cy, 3.0 * u, q.ex, q.ey, 3.0 * u, sty.cuff || sty.shirtDark || sty.shirt);
    } else {
      capsule(g, q.jx, q.jy, 2.7 * u, q.ex, q.ey, 2.2 * u, sty.skin);
      const cx = lerp(A.sx, q.jx, 0.78), cy = lerp(A.sy, q.jy, 0.78);
      capsule(g, cx, cy, 3.7 * u, q.jx, q.jy, 3.5 * u, sty.shirt);                         // the sleeve's hem over the elbow
    }
    const hang = A.hang ?? fang;
    if (A.held) A.held(g, q.ex, q.ey, hang);
    hand(g, q.ex, q.ey, hang, u, A.pose || 'open', sty.skin, A.side || 1);
    return q;
  }
  // a leg: hip → knee → ankle, a shoe at the ankle pointing `foot` radians
  function leg(g, L, u, sty) {
    const th = 22 * u, sh = 21 * u;
    const q = ik2(L.hx, L.hy, L.tx, L.ty, th, sh, L.bend);
    capsule(g, L.hx, L.hy, 5.0 * u, q.jx, q.jy, 4.2 * u, sty.trousers);
    capsule(g, q.jx, q.jy, 4.0 * u, q.ex, q.ey, 3.2 * u, sty.trousers);
    if (L.front) {                                     // a shoe pointing at us: a rounded toe under the ankle
      g.fillStyle = sty.shoes || '#2b2b30'; ell(g, q.ex + (L.toe || 0) * u, q.ey + 1.6 * u, 4.4 * u, 2.6 * u); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.22)'; ell(g, q.ex + (L.toe || 0) * u - 1.2 * u, q.ey + 0.8 * u, 1.6 * u, 0.7 * u); g.fill();
      return q;
    }
    const fa = L.foot ?? 0;
    g.save(); g.translate(q.ex, q.ey); g.rotate(fa); g.fillStyle = sty.shoes || '#2b2b30';
    rr(g, -3.4 * u, -1.6 * u, 9.6 * u, 4.6 * u, 2.2 * u); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(-3.2 * u, 2.0 * u, 9.2 * u, 0.9 * u);
    g.restore();
    return q;
  }

  // ---------------------------------------------------------------- the head and face
  // H: { turn −1..1 (+ looks to screen right), tilt, look: [dx, dy] eyes −1..1, blink 0..1 (1 = shut), brow −1..1
  //      (+ raised, − knit), mouth: 'smile'|'flat'|'o'|'open'|'grin'|'gulp'|'bite'|'chew'|'shout', open 0..1, mouthK: 0..3
  //      talking shape (closed, small, mid, wide), hair, glasses, sunglasses, beard, blush }
  function head(g, x, y, u, H, sty) {
    const k = clamp(H.turn || 0, -1, 1), rx = 8.4 * u, ry = 9.4 * u;
    g.save(); g.translate(x, y); g.rotate(H.tilt || 0);
    const hc = sty.hair || '#2a1d15';
    // hair behind the head
    hairBack(g, u, k, sty);
    // ears (the near one shows more as the head turns away from it)
    g.fillStyle = sty.skinDark || sty.skin;
    if (k < 0.55) { ell(g, -rx + 0.4 * u + k * 1.2 * u, 1.2 * u, 1.9 * u * (1 - Math.max(0, k)), 2.6 * u); g.fill(); }
    if (k > -0.55) { ell(g, rx - 0.4 * u + k * 1.2 * u, 1.2 * u, 1.9 * u * (1 + Math.min(0, k)), 2.6 * u); g.fill(); }
    // the head
    g.fillStyle = sty.skin; ell(g, k * 0.6 * u, 0, rx, ry); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.07)'; ell(g, k * 0.6 * u - k * 2.6 * u + (k === 0 ? 3.4 * u : 0), 1.2 * u, rx * 0.72, ry * 0.92); g.fill();
    // the face, shifted toward where it looks
    const fx = k * 3.0 * u;
    if (sty.beard) beard(g, u, fx, sty);
    eyes(g, u, fx, k, H, sty);
    // nose
    g.fillStyle = sty.skinDark || 'rgba(0,0,0,0.15)';
    ell(g, fx + k * 1.4 * u, 2.7 * u, 1.3 * u, 1.1 * u); g.fill();
    mouth(g, u, fx, k, H, sty);
    if (H.blush) { g.fillStyle = 'rgba(240,110,110,0.22)'; ell(g, fx - 4.6 * u, 3.6 * u, 1.8 * u, 1.1 * u); g.fill(); ell(g, fx + 4.6 * u, 3.6 * u, 1.8 * u, 1.1 * u); g.fill(); }
    hairFront(g, u, k, sty);
    if (sty.glasses) glasses(g, u, fx, k, sty);
    if (window.UI88) window.UI88.rec(g, 'face', -rx, -ry - 2 * u, 2 * rx, 2 * ry + 2 * u);
    g.restore();
  }
  function eyes(g, u, fx, k, H, sty) {
    const bl = clamp(H.blink || 0), look = H.look || [0, 0];
    const ey = 0.2 * u, sep = 3.5 * u;
    [-1, 1].forEach((s) => {
      const far = (s < 0 && k > 0) || (s > 0 && k < 0);
      const sc = far ? 1 - 0.28 * Math.abs(k) : 1;
      const ex = fx + s * sep * (far ? 1 - 0.35 * Math.abs(k) : 1);
      if (sty.sunglasses) return;
      const rxE = 1.75 * u * sc, ryE = 2.15 * u * (1 - bl * 0.92);
      g.fillStyle = '#ffffff'; ell(g, ex, ey, rxE, Math.max(0.15 * u, ryE)); g.fill();
      if (bl < 0.75) {
        g.fillStyle = '#1b1414'; ell(g, ex + look[0] * 0.7 * u * sc, ey + look[1] * 0.6 * u, 1.1 * u * sc, 1.25 * u * (1 - bl)); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.9)'; ell(g, ex + look[0] * 0.7 * u * sc + 0.35 * u, ey + look[1] * 0.6 * u - 0.45 * u, 0.32 * u, 0.32 * u); g.fill();
      } else {
        g.strokeStyle = '#1b1414'; g.lineWidth = 0.55 * u; g.beginPath(); g.moveTo(ex - rxE, ey); g.quadraticCurveTo(ex, ey + 0.5 * u, ex + rxE, ey); g.stroke();
      }
      // brows
      const br = H.brow || 0, by = ey - 3.4 * u - br * 0.9 * u;
      const inner = s * -1, tiltB = (br < 0 ? -br * 0.35 : -br * 0.12) * inner;
      g.save(); g.translate(ex, by); g.rotate(tiltB);
      g.fillStyle = sty.brows || sty.hair || '#2a1d15'; rr(g, -1.9 * u * sc, -0.45 * u, 3.8 * u * sc, 0.95 * u, 0.45 * u); g.fill();
      g.restore();
    });
    if (sty.sunglasses) {
      g.fillStyle = '#16181d';
      [-1, 1].forEach((s) => {
        const far = (s < 0 && k > 0) || (s > 0 && k < 0), sc = far ? 1 - 0.28 * Math.abs(k) : 1;
        const ex = fx + s * 3.5 * u * (far ? 1 - 0.35 * Math.abs(k) : 1);
        rr(g, ex - 2.4 * u * sc, -1.6 * u, 4.8 * u * sc, 3.4 * u, 1.3 * u); g.fill();
      });
      g.fillRect(fx - 1.2 * u, -0.9 * u, 2.4 * u, 0.6 * u);
      g.fillStyle = 'rgba(150,210,255,0.45)'; rr(g, fx - 5.1 * u, -1.2 * u, 1.3 * u, 0.7 * u, 0.3 * u); g.fill(); rr(g, fx + 1.9 * u, -1.2 * u, 1.3 * u, 0.7 * u, 0.3 * u); g.fill();
      const br = H.brow || 0;
      g.fillStyle = sty.brows || sty.hair; rr(g, fx - 5.6 * u, -3.4 * u - br * 0.9 * u, 3.8 * u, 0.9 * u, 0.4 * u); g.fill(); rr(g, fx + 1.8 * u, -3.4 * u - br * 0.9 * u, 3.8 * u, 0.9 * u, 0.4 * u); g.fill();
    }
  }
  function mouth(g, u, fx, k, H, sty) {
    const mx = fx + k * 1.0 * u, my = 5.6 * u, w = 2.4 * u;
    const ink = '#3a1717', lip = sty.lip || '#b8524a';
    const shape = H.mouth || 'smile';
    g.save(); g.lineCap = 'round';
    // talking: 0 closed, 1 small, 2 mid, 3 wide (3–4 shapes timed to the voice)
    const tk = H.mouthK;
    if (tk != null && tk > 0) {
      const oh = [0, 0.9, 1.7, 2.6][tk] * u, ow = [0, 1.7, 2.1, 2.4][tk] * u;
      g.fillStyle = ink; ell(g, mx, my + oh * 0.25, ow, oh * 0.6 + 0.2 * u); g.fill();
      if (tk >= 2) { g.fillStyle = '#ffffff'; rr(g, mx - ow * 0.7, my + oh * 0.25 - oh * 0.55, ow * 1.4, 0.55 * u, 0.2 * u); g.fill(); }
      if (tk >= 2) { g.fillStyle = '#d46a6a'; ell(g, mx, my + oh * 0.55, ow * 0.6, oh * 0.18); g.fill(); }
      g.restore(); return;
    }
    if (shape === 'o') { g.fillStyle = ink; ell(g, mx, my + 0.3 * u, 1.1 * u, 1.4 * u * (0.6 + 0.4 * (H.open ?? 1))); g.fill(); }
    else if (shape === 'open' || shape === 'shout') {
      const o = H.open ?? 1;
      g.fillStyle = ink; g.beginPath(); g.moveTo(mx - w, my - 0.2 * u); g.quadraticCurveTo(mx, my - 0.6 * u, mx + w, my - 0.2 * u);
      g.quadraticCurveTo(mx, my + (1.2 + 2.6 * o) * u, mx - w, my - 0.2 * u); g.fill();
      g.fillStyle = '#ffffff'; rr(g, mx - w * 0.7, my - 0.35 * u, w * 1.4, 0.6 * u, 0.25 * u); g.fill();
    } else if (shape === 'grin') {
      g.fillStyle = ink; g.beginPath(); g.moveTo(mx - w * 1.15, my - 0.3 * u); g.quadraticCurveTo(mx, my + 2.8 * u, mx + w * 1.15, my - 0.3 * u); g.closePath(); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(mx - w * 1.0, my - 0.15 * u); g.lineTo(mx + w * 1.0, my - 0.15 * u); g.quadraticCurveTo(mx, my + 1.0 * u, mx - w * 1.0, my - 0.15 * u); g.fill();
    } else if (shape === 'flat') { g.strokeStyle = ink; g.lineWidth = 0.6 * u; g.beginPath(); g.moveTo(mx - w * 0.8, my + 0.4 * u); g.lineTo(mx + w * 0.8, my + 0.4 * u); g.stroke(); }
    else if (shape === 'gulp') {
      g.strokeStyle = ink; g.lineWidth = 0.6 * u; g.beginPath(); g.moveTo(mx - w * 0.9, my + 0.6 * u);
      g.quadraticCurveTo(mx - w * 0.45, my - 0.1 * u, mx, my + 0.6 * u); g.quadraticCurveTo(mx + w * 0.45, my + 1.3 * u, mx + w * 0.9, my + 0.6 * u); g.stroke();
    } else if (shape === 'chew') {                                            // lips pressed, cheeks working
      const c = H.open ?? 0;
      g.strokeStyle = ink; g.lineWidth = 0.6 * u; g.beginPath(); g.moveTo(mx - w * 0.7, my + 0.5 * u); g.quadraticCurveTo(mx, my + (0.9 + c * 0.6) * u, mx + w * 0.7, my + 0.5 * u); g.stroke();
      g.fillStyle = 'rgba(0,0,0,0.06)'; ell(g, mx + w * 1.5, my - 0.2 * u, 1.6 * u * (1 + c * 0.3), 1.2 * u); g.fill();
    } else if (shape === 'bite') {                                            // wide open, about to bite
      g.fillStyle = ink; ell(g, mx, my + 0.8 * u, 1.9 * u, 1.8 * u); g.fill();
      g.fillStyle = '#ffffff'; rr(g, mx - 1.5 * u, my - 0.6 * u, 3.0 * u, 0.6 * u, 0.25 * u); g.fill();
    } else {                                                                  // 'smile'
      g.strokeStyle = ink; g.lineWidth = 0.6 * u; g.beginPath(); g.moveTo(mx - w, my); g.quadraticCurveTo(mx, my + (1.6 + 0.8 * (H.open || 0)) * u, mx + w, my); g.stroke();
    }
    g.restore();
  }
  function glasses(g, u, fx, k, sty) {
    g.save(); g.strokeStyle = sty.glassesColor || '#5a3b8a'; g.lineWidth = 0.55 * u;
    [-1, 1].forEach((s) => {
      const far = (s < 0 && k > 0) || (s > 0 && k < 0), sc = far ? 1 - 0.28 * Math.abs(k) : 1;
      const ex = fx + s * 3.5 * u * (far ? 1 - 0.35 * Math.abs(k) : 1);
      ell(g, ex, 0.2 * u, 2.6 * u * sc, 2.4 * u); g.stroke();
    });
    g.beginPath(); g.moveTo(fx - 0.9 * u, 0); g.lineTo(fx + 0.9 * u, 0); g.stroke();
    g.restore();
  }
  // hair: solid shapes in the head's frame
  function hairBack(g, u, k, sty) {
    const hc = sty.hair; g.fillStyle = hc;
    if (sty.hairStyle === 'bob') { rr(g, -10.2 * u + k * 0.6 * u, -8.6 * u, 20.4 * u, 17.2 * u, 7.5 * u); g.fill(); }
    if (sty.hairStyle === 'curls') {
      [[-8.6, -2], [8.6, -2], [-7.6, 3.2], [7.6, 3.2]].forEach(([dx, dy]) => { ell(g, dx * u + k * 0.6 * u, dy * u, 3.4 * u, 3.4 * u); g.fill(); });
    }
  }
  function hairFront(g, u, k, sty) {
    const hc = sty.hair, s = sty.hairStyle || 'short', ox = k * 0.6 * u;
    g.fillStyle = hc;
    if (s === 'short') {
      g.beginPath(); g.ellipse(ox, -2.6 * u, 8.7 * u, 7.4 * u, 0, Math.PI * 1.02, Math.PI * 1.98); g.fill();
      rr(g, ox - 8.7 * u, -4.0 * u, 2.2 * u, 4.6 * u, 1.0 * u); g.fill(); rr(g, ox + 6.5 * u, -4.0 * u, 2.2 * u, 4.6 * u, 1.0 * u); g.fill();
      g.beginPath(); g.moveTo(ox - 7.6 * u, -5.2 * u); g.quadraticCurveTo(ox + k * 3 * u, -2.8 * u, ox + 7.6 * u, -5.4 * u); g.lineTo(ox + 6 * u, -8.6 * u); g.lineTo(ox - 6 * u, -8.6 * u); g.fill();
    } else if (s === 'spiky') {
      g.beginPath(); g.ellipse(ox, -2.8 * u, 8.7 * u, 7.2 * u, 0, Math.PI * 1.02, Math.PI * 1.98); g.fill();
      for (let i = -3; i <= 3; i++) poly(g, [[ox + i * 2.3 * u - 1.6 * u, -8.2 * u], [ox + i * 2.3 * u + 0.4 * u + k * u, -11.4 * u + Math.abs(i) * 0.5 * u], [ox + i * 2.3 * u + 1.8 * u, -8.0 * u]]), g.fill();
      rr(g, ox - 8.6 * u, -4.4 * u, 2.0 * u, 4.4 * u, 0.9 * u); g.fill(); rr(g, ox + 6.6 * u, -4.4 * u, 2.0 * u, 4.4 * u, 0.9 * u); g.fill();
    } else if (s === 'quiff') {
      g.beginPath(); g.ellipse(ox, -2.8 * u, 8.7 * u, 7.0 * u, 0, Math.PI * 1.02, Math.PI * 1.98); g.fill();
      g.beginPath(); g.moveTo(ox - 6.5 * u, -7.0 * u); g.quadraticCurveTo(ox - 2 * u + k * 2 * u, -14.0 * u, ox + 7.5 * u, -9.0 * u); g.quadraticCurveTo(ox + 4 * u, -6.0 * u, ox - 6.5 * u, -7.0 * u); g.fill();
      rr(g, ox - 8.6 * u, -4.4 * u, 1.8 * u, 4.0 * u, 0.9 * u); g.fill(); rr(g, ox + 6.8 * u, -4.4 * u, 1.8 * u, 4.0 * u, 0.9 * u); g.fill();
    } else if (s === 'bob') {
      g.beginPath(); g.ellipse(ox, -3.2 * u, 9.6 * u, 7.0 * u, 0, Math.PI * 1.0, Math.PI * 2.0); g.fill();
      g.beginPath(); g.moveTo(ox - 9.0 * u, -3.6 * u); g.quadraticCurveTo(ox - 2.0 * u + k * 2 * u, -1.6 * u, ox + 3.6 * u, -6.0 * u); g.lineTo(ox + 9.2 * u, -4.0 * u); g.lineTo(ox + 9.0 * u, -8.0 * u); g.lineTo(ox - 9.0 * u, -8.0 * u); g.fill();
      rr(g, ox - 10.2 * u, -4.0 * u, 2.6 * u, 11.0 * u, 1.2 * u); g.fill(); rr(g, ox + 7.6 * u, -4.0 * u, 2.6 * u, 11.0 * u, 1.2 * u); g.fill();
    } else if (s === 'curls') {
      [[-6.6, -6.6], [-2.4, -8.6], [2.4, -8.8], [6.6, -6.8], [-8.4, -3.0], [8.4, -3.0], [0, -9.4]].forEach(([dx, dy]) => { ell(g, ox + dx * u, dy * u, 3.3 * u, 3.0 * u); g.fill(); });
      g.fillStyle = 'rgba(255,255,255,0.35)'; [[-5, -8], [2.2, -10], [6.8, -7.6]].forEach(([dx, dy]) => { ell(g, ox + dx * u, dy * u, 1.2 * u, 0.8 * u); g.fill(); });
    }
  }
  function beard(g, u, fx, sty) {
    g.fillStyle = sty.beardColor || sty.hair;
    g.beginPath(); g.moveTo(fx - 7.8 * u, 1.0 * u);
    g.quadraticCurveTo(fx - 7.4 * u, 8.6 * u, fx, 9.8 * u); g.quadraticCurveTo(fx + 7.4 * u, 8.6 * u, fx + 7.8 * u, 1.0 * u);
    g.quadraticCurveTo(fx + 5.6 * u, 4.4 * u, fx, 4.4 * u); g.quadraticCurveTo(fx - 5.6 * u, 4.4 * u, fx - 7.8 * u, 1.0 * u); g.fill();
    rr(g, fx - 3.6 * u, 3.6 * u, 7.2 * u, 1.6 * u, 0.8 * u); g.fill();      // the moustache, part of the same solid shape
  }

  // ---------------------------------------------------------------- the body, seen from the front (or three-quarter)
  // P: { x, y (the hip centre), u, lean (radians, + leans to screen right), turn (body −1..1), breath 0..1,
  //      armL/armR: {tx, ty, bend, pose, held?}, legL/legR: {tx, ty, bend, foot} or null, head: H, coat?, seat? }
  function front(g, P, sty) {
    const u = P.u, lean = P.lean || 0, bk = P.breath || 0;
    const tl = 30 * u, sw = 12.2 * u, hw = 9.0 * u;
    const sx = P.x + Math.sin(lean) * tl, sy = P.y - Math.cos(lean) * tl - bk * 0.5 * u;   // the neck's base
    const turn = P.turn || 0;
    const shL = [sx - sw * (1 - 0.25 * Math.max(0, turn)) * Math.cos(lean), sy - sw * Math.sin(lean) * -1 * 0 + (lean * sw * 0.2)];
    const shR = [sx + sw * (1 - 0.25 * Math.max(0, -turn)) * Math.cos(lean), sy + (-lean * sw * 0.2)];
    const hipL = [P.x - hw * 0.55, P.y], hipR = [P.x + hw * 0.55, P.y];
    // legs behind the body
    if (P.legL) leg(g, { hx: hipL[0], hy: hipL[1], ...P.legL }, u, sty);
    if (P.legR) leg(g, { hx: hipR[0], hy: hipR[1], ...P.legR }, u, sty);
    // arms that go behind the body first
    if (P.armL && P.armL.behind) arm(g, { sx: shL[0], sy: shL[1] + 2 * u, side: -1, ...P.armL }, u, sty);
    if (P.armR && P.armR.behind) arm(g, { sx: shR[0], sy: shR[1] + 2 * u, side: 1, ...P.armR }, u, sty);
    // the torso
    torso(g, P, sty, sx, sy, sw, hw, lean, turn);
    // the head on its neck
    const nx = sx + Math.sin(lean) * 3 * u, ny = sy - 3.5 * u;
    g.fillStyle = sty.skinDark || sty.skin; rr(g, nx - 2.6 * u, ny - 1 * u, 5.2 * u, 5.4 * u, 2 * u); g.fill();
    const hx = nx + Math.sin(lean + (P.head.tiltBody || 0)) * 8.2 * u, hy = ny - 8.0 * u;
    if (!P.headAfterArms) head(g, hx, hy, u, P.head, sty);
    // arms in front
    if (P.armL && !P.armL.behind) arm(g, { sx: shL[0], sy: shL[1] + 2 * u, side: -1, ...P.armL }, u, sty);
    if (P.armR && !P.armR.behind) arm(g, { sx: shR[0], sy: shR[1] + 2 * u, side: 1, ...P.armR }, u, sty);
    if (P.headAfterArms) head(g, hx, hy, u, P.head, sty);
    return { neck: [nx, ny], head: [hx, hy], shL, shR };
  }
  function torso(g, P, sty, sx, sy, sw, hw, lean, turn) {
    const u = P.u, x = P.x, y = P.y;
    const coat = sty.coat;                     // 'rain' (a long coat), 'cardigan', 'stripes', null
    const bot = coat === 'rain' ? 12 * u : 2.5 * u;
    const pts = [[sx - sw, sy + 1.2 * u], [sx + sw, sy + 1.2 * u], [x + hw + (coat === 'rain' ? 2 * u : 0), y + bot], [x - hw - (coat === 'rain' ? 2 * u : 0), y + bot]];
    g.fillStyle = sty.shirt;
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1] + 2 * u); g.quadraticCurveTo(pts[0][0], pts[0][1] - 1 * u, pts[0][0] + 3 * u, pts[0][1] - 1.2 * u);
    g.lineTo(pts[1][0] - 3 * u, pts[1][1] - 1.2 * u); g.quadraticCurveTo(pts[1][0], pts[1][1] - 1 * u, pts[1][0], pts[1][1] + 2 * u);
    g.lineTo(pts[2][0], pts[2][1]); g.lineTo(pts[3][0], pts[3][1]); g.closePath(); g.fill();
    // shading on the side away from the sun (the sun is on the left)
    g.fillStyle = 'rgba(0,0,0,0.10)'; poly(g, [[sx + sw * 0.35, sy], [sx + sw, sy + 2 * u], [x + hw, y + bot], [x + hw * 0.3, y + bot]]); g.fill();
    if (coat === 'cardigan') {
      g.fillStyle = sty.inner || '#ffffff'; poly(g, [[sx - 2.6 * u, sy], [sx + 2.6 * u, sy], [x + 1.6 * u, y + bot], [x - 1.6 * u, y + bot]]); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.25)'; [0.35, 0.6, 0.85].forEach((kk) => { ell(g, lerp(sx - 3.0 * u, x - 2.0 * u, kk), lerp(sy, y + bot, kk), 0.55 * u, 0.55 * u); g.fill(); });
    } else if (coat === 'rain') {
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(lerp(sx, x, 0.5) - 0.4 * u, sy + 2 * u, 0.8 * u, y + bot - sy - 2 * u);
      g.fillStyle = sty.shirtDark || '#c99a00'; [0.3, 0.55, 0.8].forEach((kk) => { ell(g, lerp(sx, x, kk) + 1.5 * u, lerp(sy, y + bot, kk), 0.7 * u, 0.7 * u); g.fill(); });
      g.fillStyle = 'rgba(0,0,0,0.28)'; rr(g, x - 8.6 * u, y + 1 * u, 5.4 * u, 1.1 * u, 0.5 * u); g.fill(); rr(g, x + 3.2 * u, y + 1 * u, 5.4 * u, 1.1 * u, 0.5 * u); g.fill();
      // the hood, down, behind the collar
      g.fillStyle = sty.shirtDark || '#c99a00'; ell(g, sx, sy + 0.5 * u, 7.5 * u, 2.6 * u); g.fill();
    } else if (coat === 'stripes') {
      g.save(); poly(g, pts); g.clip();
      g.fillStyle = sty.stripe || '#ffffff'; for (let i = -3; i <= 3; i++) g.fillRect(lerp(sx, x, 0.5) + i * 5.2 * u - 1.0 * u, sy - 2 * u, 2.0 * u, y - sy + 6 * u);
      g.restore();
    }
    // collar
    g.fillStyle = sty.collar || 'rgba(0,0,0,0.18)';
    g.beginPath(); g.moveTo(sx - 3.4 * u, sy - 0.4 * u); g.quadraticCurveTo(sx, sy + 3.2 * u, sx + 3.4 * u, sy - 0.4 * u); g.lineTo(sx + 2.2 * u, sy - 0.8 * u); g.quadraticCurveTo(sx, sy + 1.6 * u, sx - 2.2 * u, sy - 0.8 * u); g.fill();
  }

  // ---------------------------------------------------------------- the body in profile, for the run (facing dir = ±1)
  // R: { x, y (hip), u, dir, lean, phase (0..1 of a stride), armSwing 0..1, carry?: fn, head: H }
  function side(g, R, sty) {
    const u = R.u, d = R.dir, lean = R.lean || 0.18;
    const ph = R.phase * TAU;
    const tl = 30 * u;
    const nx = R.x + d * Math.sin(lean) * tl, ny = R.y - Math.cos(lean) * tl;
    const legT = (p) => {                       // the ankle's target over a stride: a planted back-sweep and a lifted swing
      const s = Math.sin(p), c = Math.cos(p);
      const fwd = d * 16 * u * c, up = Math.max(0, -s) * 9 * u;
      return { tx: R.x + fwd, ty: R.y + 41 * u - up - (c > 0.6 ? 0 : 0), foot: d > 0 ? -0.1 : Math.PI + 0.1 };
    };
    const far = { ...legT(ph + Math.PI), bend: -d }, near = { ...legT(ph), bend: -d };
    const armT = (p) => ({ tx: nx + d * 10 * u * Math.cos(p + Math.PI) * (R.armSwing ?? 1), ty: ny + 22 * u + 4 * u * Math.sin(p), bend: d, pose: 'fist' });
    // far limbs, darker
    const dk = { ...sty, shirt: sty.shirtDark || sty.shirt, trousers: sty.trousersDark || sty.trousers, skin: sty.skinDark || sty.skin };
    arm(g, { sx: nx, sy: ny + 2 * u, ...armT(ph), side: d }, u, dk);
    leg(g, { hx: R.x, hy: R.y, ...far, foot: far.foot }, u, dk);
    // the torso in profile
    g.fillStyle = sty.shirt;
    g.save(); g.translate(R.x, R.y); g.rotate(d * lean);
    rr(g, -7.5 * u, -tl - 1 * u, 15 * u, tl + (sty.coat === 'rain' ? 12 * u : 3 * u), 6 * u); g.fill();
    if (sty.coat === 'stripes') {                     // his shirt keeps its stripes side-on
      g.save(); rr(g, -7.5 * u, -tl - 1 * u, 15 * u, tl + 3 * u, 6 * u); g.clip();
      g.fillStyle = sty.stripe || '#ffffff'; for (let i = -2; i <= 2; i++) g.fillRect(i * 3.6 * u - 0.8 * u, -tl - 2 * u, 1.6 * u, tl + 6 * u);
      g.restore();
    }
    if (R.carry) R.carry(g, u, d);
    g.restore();
    leg(g, { hx: R.x, hy: R.y, ...near, foot: near.foot }, u, sty);
    // the head, turned toward the run
    head(g, nx + d * 2.2 * u, ny - 10.5 * u, u, { ...R.head, turn: d * 0.85 }, sty);
    arm(g, { sx: nx, sy: ny + 2 * u, ...armT(ph + Math.PI), side: d }, u, sty);
  }

  window.PPL = { ik2, capsule, hand, arm, leg, head, front, side, torso };
})();
