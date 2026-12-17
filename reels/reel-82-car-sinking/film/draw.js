// draw.js: shared helpers for reel 82. Every function is a pure function of its arguments (seek(t) contract).
// Keys with minimum-jerk eases, colour mixing, rounded shapes, two-bone arms solved in the picture plane from
// shoulders below the frame (elbows out and down, never stretched), and hands drawn as fixed poses swapped whole.
(() => {
  const C = window.C;
  const clamp = C.clamp, lerp = C.lerp;
  const TAU = Math.PI * 2;

  // ---------------------------------------------------------------- time
  const mj = (x) => { x = clamp(x); return x * x * x * (10 + x * (-15 + 6 * x)); };      // minimum jerk (smootherstep)
  const io = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const out3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const in2 = (x) => clamp(x) * clamp(x);
  const span = (t, a, b) => clamp((t - a) / (b - a));
  // keys: [[t, value], ...] (numbers or arrays of numbers); eased with minimum jerk between neighbours, held outside
  function key(t, keys, e = mj) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t < keys[i][0]) {
        const [t0, v0] = keys[i - 1], [t1, v1] = keys[i], u = e((t - t0) / (t1 - t0));
        return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], u)) : lerp(v0, v1, u);
      }
    }
    return keys[keys.length - 1][1];
  }
  // which key segment a time falls in (for swapping hand poses whole at a key)
  function stepKey(t, keys) { let v = keys[0][1]; for (const [k, p] of keys) if (t >= k) v = p; return v; }

  // ---------------------------------------------------------------- colour
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mix = (a, b, u) => { const A = Array.isArray(a) ? a : hex(a), B = Array.isArray(b) ? b : hex(b); return [lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u)]; };
  const mixc = (a, b, u, al = 1) => rgb(mix(a, b, u), al);

  // ---------------------------------------------------------------- shapes
  function rr(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function poly(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
  function ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); }
  // a tapered limb between two points (a capsule whose radius goes r0 → r1)
  function limb(g, x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), n = a + Math.PI / 2;
    g.beginPath();
    g.moveTo(x0 + Math.cos(n) * r0, y0 + Math.sin(n) * r0);
    g.lineTo(x1 + Math.cos(n) * r1, y1 + Math.sin(n) * r1);
    g.arc(x1, y1, r1, n, n + Math.PI, true);
    g.lineTo(x0 - Math.cos(n) * r0, y0 - Math.sin(n) * r0);
    g.arc(x0, y0, r0, n + Math.PI, n, true);
    g.closePath();
  }

  // ---------------------------------------------------------------- arms
  // Two bones from shoulder S to hand H: upper a, forearm b. side = +1 bends the elbow clockwise of S→H (screen),
  // -1 anticlockwise. The reach is clamped short of straight, so an arm never stretches and a hand never leaves it.
  function ik(S, H, a, b, side) {
    let dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy);
    const dmax = (a + b) * 0.985, dmin = Math.abs(a - b) + 8;
    const dc = clamp(d, dmin, dmax);
    const ux = dx / (d || 1), uy = dy / (d || 1);
    const Hc = [S[0] + ux * dc, S[1] + uy * dc];
    const cosA = clamp((a * a + dc * dc - b * b) / (2 * a * dc), -1, 1), A = Math.acos(cosA);
    const base = Math.atan2(uy, ux), ang = base + side * A;
    const E = [S[0] + Math.cos(ang) * a, S[1] + Math.sin(ang) * a];
    return { S, E, H: Hc };
  }

  // ---------------------------------------------------------------- hands
  // A hand is drawn in its own frame: the wrist at (0,0), the hand pointing along +x, the palm's width along y.
  // dir: the screen angle the hand points; flip mirrors it (a left hand); s: scale. Poses are whole drawings.
  const SKIN = { base: '#b9805a', shade: '#9c6744', light: '#cf9672', nail: '#e6b79c' };
  function finger(g, x, y, len, ang, w, col) {
    const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
    limb(g, x, y, x1, y1, w, w * 0.86); g.fillStyle = col; g.fill();
    return [x1, y1];
  }
  function hand(g, pose, x, y, dir, s = 1, flip = false, skin = SKIN) {
    g.save(); g.translate(x, y); g.rotate(dir); g.scale(s, flip ? -s : s);
    const B = skin.base, D = skin.shade, L = skin.light;
    if (pose === 'grip') {
      // a fist round a rim or a bar that runs across the hand (along y): knuckles on top, fingers curled under
      rr(g, -6, -36, 74, 72, 30); g.fillStyle = B; g.fill();
      for (let i = 0; i < 4; i++) { ell(g, 66, -27 + i * 18, 14, 10); g.fillStyle = i % 2 ? L : B; g.fill(); }
      g.fillStyle = D; rr(g, 50, -38, 18, 76, 9); g.fill();                         // the curl's shadow
      limb(g, 10, -30, 52, -44, 13, 11); g.fillStyle = L; g.fill();                 // the thumb along the rim
    } else if (pose === 'press') {
      // index finger out, the others curled: pressing a switch
      rr(g, -6, -30, 66, 62, 26); g.fillStyle = B; g.fill();
      for (let i = 1; i < 4; i++) { ell(g, 58, -14 + i * 15, 12, 9); g.fillStyle = D; g.fill(); }
      finger(g, 52, -18, 58, -0.12, 11, B);
      ell(g, 108, -25, 7, 6); g.fillStyle = skin.nail; g.fill();
      limb(g, 8, -26, 40, -40, 12, 10); g.fillStyle = L; g.fill();
    } else if (pose === 'pinch') {
      // thumb pushing down on a button, fingers bent under
      rr(g, -6, -30, 64, 62, 26); g.fillStyle = B; g.fill();
      for (let i = 0; i < 4; i++) { ell(g, 60, -20 + i * 14, 11, 9); g.fillStyle = i % 2 ? D : B; g.fill(); }
      finger(g, 20, -28, 52, -0.55, 12, L);
    } else if (pose === 'open') {
      // relaxed, fingers together and slightly bent: a hand in motion between holds
      rr(g, -6, -32, 70, 64, 28); g.fillStyle = B; g.fill();
      for (let i = 0; i < 4; i++) finger(g, 58, -22 + i * 15, 40 - Math.abs(i - 1.5) * 4, 0.12 + i * 0.03, 8, i % 2 ? B : L);
      finger(g, 12, -30, 40, -0.7, 10, L);
    } else if (pose === 'grab') {
      // closed round an arm (a wrist across the hand): fingers wrap the far side, thumb the near side
      rr(g, -6, -34, 70, 68, 28); g.fillStyle = B; g.fill();
      for (let i = 0; i < 4; i++) { ell(g, 64, -24 + i * 16, 13, 10); g.fillStyle = i % 2 ? L : B; g.fill(); }
      limb(g, 8, 30, 50, 44, 12, 10); g.fillStyle = D; g.fill();
    } else if (pose === 'fist') {
      rr(g, -4, -32, 70, 64, 28); g.fillStyle = B; g.fill();
      for (let i = 0; i < 4; i++) { ell(g, 62, -22 + i * 15, 12, 9); g.fillStyle = i % 2 ? D : L; g.fill(); }
      limb(g, 16, -26, 48, -8, 12, 10); g.fillStyle = L; g.fill();
    } else if (pose === 'phone') {
      // holding a phone to the ear, seen from behind: the back of the hand, the phone's edge
      g.fillStyle = '#1d2026'; rr(g, 10, -80, 46, 160, 12); g.fill(); g.fillStyle = '#3a3f4a'; rr(g, 16, -72, 34, 144, 8); g.fill();
      rr(g, -6, -30, 64, 60, 26); g.fillStyle = B; g.fill();
      for (let i = 0; i < 4; i++) { ell(g, 54, -20 + i * 14, 10, 8); g.fillStyle = i % 2 ? D : B; g.fill(); }
    }
    g.restore();
  }
  // a hand round a steering-wheel rim, seen from the driver's seat. Local frame: x along the rim towards 12 o'clock,
  // y outward from the wheel's centre (the knuckles' side). The rim runs through (0,0). flip for the left hand.
  function wheelGrip(g, x, y, tanAng, flip, s = 1, skin = SKIN) {
    g.save(); g.translate(x, y); g.rotate(tanAng); g.scale(s, flip ? -s : s);
    const B = skin.base, Dk = skin.shade, L = skin.light;
    // the back of the hand over the rim
    rr(g, -62, -40, 118, 92, 40); g.fillStyle = B; g.fill();
    rr(g, -54, -30, 70, 40, 18); g.fillStyle = L; g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 1;
    // knuckles along the outer edge, the fingers curling over the rim and out of sight
    for (let i = 0; i < 4; i++) { const kx = -40 + i * 26; ell(g, kx, 44, 15, 13); g.fillStyle = i % 2 ? B : L; g.fill(); ell(g, kx, 58, 12, 8); g.fillStyle = Dk; g.fill(); }
    // the thumb along the inner side of the rim, pointing up it
    limb(g, -10, -34, 44, -50, 17, 14); g.fillStyle = L; g.fill();
    ell(g, 50, -52, 9, 8); g.fillStyle = skin.nail; g.fill();
    g.restore();
  }
  // a whole arm: sleeve on the upper bone, bare forearm, a cuff of shadow at the wrist, and the hand pose
  function arm(g, J, o = {}) {
    const { S, E, H } = J, skin = o.skin || SKIN;
    const ru = o.ru ?? 62, rf0 = o.rf0 ?? 50, rf1 = o.rf1 ?? 36;
    // forearm (skin), drawn first so the sleeve laps over the elbow
    limb(g, E[0], E[1], H[0], H[1], rf0, rf1); g.fillStyle = skin.base; g.fill();
    // a soft shade along the forearm's lower edge
    g.save(); limb(g, E[0], E[1], H[0], H[1], rf0, rf1); g.clip();
    const a = Math.atan2(H[1] - E[1], H[0] - E[0]), n = a + Math.PI / 2 * (o.shadeSide ?? 1);
    g.translate(Math.cos(n) * rf0 * 0.75, Math.sin(n) * rf0 * 0.75);
    limb(g, E[0], E[1], H[0], H[1], rf0 * 0.6, rf1 * 0.6); g.fillStyle = skin.shade; g.globalAlpha = 0.55; g.fill();
    g.restore();
    // upper arm: the sleeve
    if (o.sleeve !== false) { limb(g, S[0], S[1], E[0], E[1], ru, rf0 * 1.02); g.fillStyle = o.sleeveCol || '#7d4fb5'; g.fill(); }
    else { limb(g, S[0], S[1], E[0], E[1], ru * 0.85, rf0); g.fillStyle = skin.base; g.fill(); }
    // the hand, along the forearm unless told otherwise
    const dir = o.dir ?? a;
    if (o.pose !== 'none') hand(g, o.pose || 'open', H[0], H[1], dir, o.hs ?? 1, !!o.flip, skin);
  }

  window.D82 = { mj, io, out3, in2, span, key, stepKey, hex, rgb, mix, mixc, rr, poly, ell, limb, ik, hand, wheelGrip, arm, SKIN, TAU };
})();
