// kid.js: the toddler. A profile rig (crawl, kneel at the gate, sit, reach up) and a front rig (sitting, faces).
// Local frame: origin at the hip joint, +x = the way she faces, y down (screen). Drawn with translate(hip) scale(dir*s, s).
// Limbs never stretch: arms are two-bone IK with a fixed bend side; legs are angles with knee flexion kept in [0, 2.6].
// Every function is pure: a pose in, a drawing out.
(() => {
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, x) => a + (b - a) * x;
  const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);

  const K = { LT: 66, NECK: 10, RH: 40, LU: 30, LF: 27, LTH: 34, LS: 30, FOOT: 21, KR: 9 };
  const COL = {
    skin: '#c98e62', skinDk: '#b27a50', skinLt: '#dcA479', blush: 'rgba(255,110,120,0.45)',
    hair: '#3a2419', tie: '#ff4f7b', romper: '#f0507a', romperDk: '#d63c66', romperLt: '#ff7a9a', collar: '#ffffff',
    ink: '#1f1a1c', eyeHi: '#ffffff', mouth: '#7a2533', tongue: '#ff8a9a', sole: '#e7b08c',
  };

  // ------------------------------------------------------------------ geometry
  const dir = (a) => [Math.cos(a), Math.sin(a)];
  const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
  // two-bone IK: root r, target t, lengths a (upper) b (lower), bend +1/-1 (which side of r→t the middle joint goes)
  function ik(r, t, a, b, bend = 1) {
    let dx = t[0] - r[0], dy = t[1] - r[1], d = Math.hypot(dx, dy) || 1e-6;
    const dmax = a + b - 0.6, dmin = Math.abs(a - b) + 2;
    const dc = clamp(d, dmin, dmax);
    const ux = dx / d, uy = dy / d;
    const tt = [r[0] + ux * dc, r[1] + uy * dc];                 // a target out of reach is pulled in: the arm never stretches
    const x = (a * a - b * b + dc * dc) / (2 * dc), h = Math.sqrt(Math.max(0, a * a - x * x));
    const nx = -uy * bend, ny = ux * bend;
    const mid = [r[0] + ux * x + nx * h, r[1] + uy * x + ny * h];
    return { mid, end: tt };
  }
  // a tapered limb segment: the hull of two circles
  function seg(g, a, b, ra, rb, col) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6;
    const ang = Math.atan2(dy, dx), k = Math.asin(clamp((ra - rb) / d, -1, 1));
    g.fillStyle = col; g.beginPath();
    g.arc(a[0], a[1], ra, ang + Math.PI / 2 + k, ang - Math.PI / 2 - k + TAU, false);
    g.arc(b[0], b[1], rb, ang - Math.PI / 2 - k, ang + Math.PI / 2 + k, false);
    g.closePath(); g.fill();
  }
  function circ(g, p, r, col) { g.fillStyle = col; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill(); }
  function elli(g, p, rx, ry, rot, col) { g.fillStyle = col; g.beginPath(); g.ellipse(p[0], p[1], Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); g.fill(); }

  // ------------------------------------------------------------------ hands (one cartoon hand; a few fixed poses, swapped whole)
  // at wrist w, pointing along angle a; side +1 near / -1 far (the far hand is a shade darker)
  function hand(g, w, a, pose, col) {
    g.save(); g.translate(w[0], w[1]); g.rotate(a);
    if (pose === 'flat') {
      elli(g, [9, 2], 12, 6.5, 0, col);
      for (const [x, y] of [[19, 0], [19, 4], [18, 7]]) elli(g, [x, y], 4.5, 2.6, 0, col);
      elli(g, [6, -4], 4.5, 3, -0.6, col);
    } else if (pose === 'open') {
      elli(g, [8, 0], 10, 9, 0, col);
      for (const [fa, fl] of [[-0.55, 11], [-0.18, 13], [0.18, 13], [0.5, 11]]) {
        const p = [8 + Math.cos(fa) * 8, Math.sin(fa) * 8], q = [p[0] + Math.cos(fa) * fl * 0.7, p[1] + Math.sin(fa) * fl * 0.7];
        seg(g, p, q, 3.6, 3.1, col);
      }
      seg(g, [4, -6], [9, -14], 4, 3.4, col);
    } else if (pose === 'grip') {
      elli(g, [9, 0], 10, 9, 0, col);
      g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 1.6;
      for (const y of [-3, 1, 5]) { g.beginPath(); g.moveTo(13, y); g.lineTo(18, y); g.stroke(); }
      elli(g, [5, -7], 4.2, 3.4, -0.7, col);
    } else {   // fist
      circ(g, [9, 0], 10, col);
      g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(9, 0, 6, -0.9, 0.9); g.stroke();
      elli(g, [6, -7], 4.2, 3.2, -0.6, col);
    }
    g.restore();
  }

  // ------------------------------------------------------------------ the profile rig
  // P: { torsoA, headA, nh:[x,y], fh:[x,y], nHand, fHand, nLeg:{k,s,f}, fLeg:{k,s,f}, mouth, blink, block:{x,y,r}|null }
  function profileJoints(P) {
    const H = [0, 0];
    const S = add(H, dir(P.torsoA), K.LT);
    const N = add(S, dir(P.torsoA), K.NECK * 0.6);
    const up = [Math.sin(P.headA), -Math.cos(P.headA)], fw = [Math.cos(P.headA), Math.sin(P.headA)];
    const Cn = add(add(N, up, 27), fw, 12);
    const legs = {};
    for (const side of ['n', 'f']) {
      const L = P[side + 'Leg'], sOff = side === 'n' ? [3, 4] : [-3, -2];
      const hip = add(H, sOff);
      const knee = add(hip, dir(L.k), K.LTH);
      const sa = L.k + clamp(L.s - L.k, 0, 2.85);                 // knee flexion kept in [0, 2.85] rad
      const ankle = add(knee, dir(sa), K.LS);
      legs[side] = { hip, knee, ankle, f: L.f };
    }
    const arms = {};
    for (const side of ['n', 'f']) {
      const sh = add(S, side === 'n' ? [2, 3] : [-2, -3]);
      const r = ik(sh, P[side + 'h'], K.LU, K.LF + 6, 1);
      arms[side] = { sh, el: r.mid, wr: add(r.mid, norm(sub(r.end, r.mid)), K.LF), tip: r.end };
    }
    return { H, S, N, C: Cn, up, fw, legs, arms };
  }
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const norm = (v) => { const d = Math.hypot(v[0], v[1]) || 1e-6; return [v[0] / d, v[1] / d]; };

  function drawLeg(g, L, far) {
    const sk = far ? COL.skinDk : COL.skin;
    seg(g, L.hip, L.knee, 15, 12, far ? COL.romperDk : COL.romper);         // romper leg (short)
    const mid = [lerp(L.hip[0], L.knee[0], 0.55), lerp(L.hip[1], L.knee[1], 0.55)];
    seg(g, mid, L.knee, 11.5, 11, sk);
    seg(g, L.knee, L.ankle, 10.5, 8, sk);
    const toe = add(L.ankle, dir(L.f), K.FOOT);
    seg(g, L.ankle, toe, 8, 6.5, sk);
  }
  function drawArm(g, A, far, pose) {
    const sk = far ? COL.skinDk : COL.skin;
    seg(g, A.sh, A.el, 9.5, 8.5, sk);
    seg(g, A.sh, add(A.sh, norm(sub(A.el, A.sh)), 13), 11, 10, far ? COL.romperDk : COL.romper);   // the sleeve
    seg(g, A.el, A.wr, 8.5, 7.2, sk);
    const a = pose === 'flat' ? 0 : Math.atan2(A.wr[1] - A.el[1], A.wr[0] - A.el[0]);
    hand(g, A.wr, a, pose, sk);
  }
  function drawTorso(g, J, P) {
    // body: a soft pear from the hip (nappy-round bottom) to the chest; the belly bulges to the body's front
    seg(g, J.H, J.S, 31, 22, COL.romper);
    const d = dir(P.torsoA), front = [-d[1], d[0]];
    elli(g, add(add(J.H, d, K.LT * 0.42), front, 8), 30, 26, P.torsoA, COL.romper);
    elli(g, add(J.S, d, -4), 7, 17, P.torsoA, COL.collar);
  }
  function drawHeadProfile(g, J, P) {
    const { C, up, fw } = J;
    const at = (a, b) => [C[0] + fw[0] * a + up[0] * b, C[1] + fw[1] * a + up[1] * b];
    // neck
    seg(g, J.S, at(-4, -26), 12, 12, COL.skinDk);
    // hair behind (the back of the head) and the top-knot with its tie
    circ(g, at(-6, 4), K.RH + 2, COL.hair);
    // cranium + cheek
    circ(g, C, K.RH, COL.skin);
    elli(g, at(14, -14), 26, 22, Math.atan2(fw[1], fw[0]), COL.skin);
    // hair cap over the top and back, a soft fringe line on the forehead
    g.save(); g.beginPath(); g.arc(C[0], C[1], K.RH + 1.5, 0, TAU); g.clip();
    g.fillStyle = COL.hair; g.beginPath();
    const a0 = Math.atan2(up[1], up[0]);
    g.moveTo(...at(-60, -10)); g.lineTo(...at(-60, 60)); g.lineTo(...at(30, 60));
    g.quadraticCurveTo(...at(22, 26), ...at(10, 22)); g.quadraticCurveTo(...at(-12, 18), ...at(-26, -6));
    g.closePath(); g.fill(); void a0;
    g.restore();
    // the top-knot sprout and its pink tie
    const tk = at(-6, K.RH + 4);
    circ(g, at(-6, K.RH + 13), 9, COL.hair);
    elli(g, tk, 8, 5, Math.atan2(fw[1], fw[0]), COL.tie);
    // ear
    elli(g, at(-8, -2), 8, 10, Math.atan2(fw[1], fw[0]), COL.skinDk);
    elli(g, at(-8, -2), 4.5, 6, Math.atan2(fw[1], fw[0]), COL.skin);
    // blush
    elli(g, at(18, -10), 9, 6, 0, COL.blush);
    // eye (a blink closes it to a line)
    const E = at(22, 2);
    if (P.blink > 0.5) {
      g.strokeStyle = COL.ink; g.lineWidth = 2.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(...at(18, 1)); g.quadraticCurveTo(...at(22, -2), ...at(27, 1)); g.stroke();
    } else {
      elli(g, E, 4.6, 6.2, 0, COL.ink);
      circ(g, add(E, [1.4, -2]), 1.7, COL.eyeHi);
    }
    // brow
    g.strokeStyle = COL.hair; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(...at(16, 12 + (P.brow || 0))); g.quadraticCurveTo(...at(22, 15 + (P.brow || 0)), ...at(29, 12 + (P.brow || 0))); g.stroke();
    // nose
    elli(g, at(39, -6), 4, 3.4, 0, COL.skinDk);
    // mouth
    const M = at(33, -18);
    if (P.mouth === 'o') elli(g, M, 3.6, 4.6, 0, COL.mouth);
    else if (P.mouth === 'open') { elli(g, M, 5, 6.5, 0, COL.mouth); elli(g, add(M, [0, 3]), 3, 2.4, 0, COL.tongue); }
    else { g.strokeStyle = COL.mouth; g.lineWidth = 2.4; g.beginPath(); g.moveTo(...at(29, -17)); g.quadraticCurveTo(...at(33, -19), ...at(36, -17)); g.stroke(); }
  }
  function drawProfile(g, P, hip, dirX, s) {
    const J = profileJoints(P);
    g.save(); g.translate(hip[0], hip[1]); g.scale(dirX * s, s);
    // contact shadow under her
    g.save(); g.globalAlpha *= 0.22; elli(g, [P.shadowX ?? 18, P.groundY ?? 30], 70, 11, 0, '#7a4a20'); g.restore();
    drawLeg(g, J.legs.f, true);
    drawArm(g, J.arms.f, true, P.fHand || 'open');
    drawTorso(g, J, P);
    if (P.block && P.drawBlock) { g.save(); g.translate(P.block.x, P.block.y); g.rotate(P.block.r || 0); P.drawBlock(g); g.restore(); }
    drawLeg(g, J.legs.n, false);
    if (P.frontHead) { g.save(); g.translate(J.C[0], J.C[1] + 4); g.scale(Math.sign(1), 1); frontHead(g, { face: P.fface || 'neutral', blink: P.blink, lookUp: P.lookUp || 0 }); g.restore(); }
    else drawHeadProfile(g, J, P);
    drawArm(g, J.arms.n, false, P.nHand || 'open');
    g.restore();
    return J;
  }

  // ------------------------------------------------------------------ profile poses (local units)
  const LEG_SIT = { k: 0.12, s: 0.5, f: -1.15 }, LEG_SIT_F = { k: 0.04, s: 0.42, f: -1.2 };
  const LEG_KNEEL = { k: Math.PI / 2 - 0.05, s: Math.PI, f: Math.PI + 0.25 };
  const POSES = {
    // sitting, holding a big block up in front of her chest, both hands on it
    sitHold: { torsoA: -Math.PI / 2 + 0.1, headA: -0.12, nh: [58, -36], fh: [56, -42], nHand: 'grip', fHand: 'grip', nLeg: LEG_SIT, fLeg: LEG_SIT_F, mouth: 'closed', blink: 0, hipY: -22, block: { x: 72, y: -44, r: 0.05 } },
    // knees up, feet tucked back, leaning forward with her hands going down to the floor
    tuck: { torsoA: -Math.PI / 2 + 0.55, headA: -0.15, nh: [64, 18], fh: [56, 16], nHand: 'flat', fHand: 'flat', nLeg: { k: -0.55, s: 1.95, f: 2.3 }, fLeg: { k: -0.45, s: 2.05, f: 2.4 }, mouth: 'closed', blink: 0, hipY: -24 },
    // tall-kneeling, both hands on the gate's bars at shoulder height
    kneelGrip: { torsoA: -Math.PI / 2 + 0.08, headA: -0.06, nh: [60, -42], fh: [56, -48], nHand: 'grip', fHand: 'grip', nLeg: LEG_KNEEL, fLeg: { ...LEG_KNEEL, k: LEG_KNEEL.k + 0.08 }, mouth: 'closed', blink: 0, hipY: -43 },
    // sitting, hands resting on her legs
    sitRest: { torsoA: -Math.PI / 2 + 0.06, headA: -0.1, nh: [38, -12], fh: [32, -10], nHand: 'fist', fHand: 'fist', nLeg: LEG_SIT, fLeg: LEG_SIT_F, mouth: 'closed', blink: 0, hipY: -22 },
    // sitting, looking up at the shelf, the near arm stretched up and forward (the hand opens and closes: set by the caller),
    // the far arm up behind it
    sitReach: { torsoA: -Math.PI / 2 - 0.04, headA: -0.55, nh: [56, -122], fh: [44, -126], nHand: 'open', fHand: 'open', nLeg: LEG_SIT, fLeg: LEG_SIT_F, mouth: 'o', blink: 0, hipY: -22, brow: 3 },
  };
  function mix(A, B, u) {
    const o = {};
    for (const k of Object.keys(A)) {
      const a = A[k], b = B[k] ?? a;
      if (typeof a === 'number') o[k] = lerp(a, b, u);
      else if (Array.isArray(a)) o[k] = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
      else if (a && typeof a === 'object' && 'k' in a) o[k] = { k: lerp(a.k, b.k, u), s: lerp(a.s, b.s, u), f: lerp(a.f, b.f, u) };
      else o[k] = u < 0.5 ? a : b;
    }
    for (const k of Object.keys(B)) if (!(k in o)) o[k] = B[k];
    return o;
  }

  // ------------------------------------------------------------------ the crawl: hands and knees planted in the world, phase from distance
  // d: forward distance travelled (local units, >= 0). Returns a pose relative to the hip at that distance.
  const STRIDE = 52;
  function crawlPose(d) {
    const ph = d / STRIDE;
    const P = { torsoA: -0.2, headA: -0.12, nHand: 'flat', fHand: 'flat', mouth: 'closed', blink: 0, hipY: -44 };
    const limb = (off, reach, isHand) => {
      const p = ph - off, k = Math.floor(p), f = p - k;
      const land = (n) => STRIDE * (n + off + 0.45) + reach;        // where cycle n's contact lands (in d units)
      let x, lift = 0;
      if (f < 0.45) { const u = ease(f / 0.45); x = lerp(land(k - 1), land(k), u); lift = Math.sin(Math.PI * u) * (isHand ? 11 : 6); }
      else x = land(k);
      return { x: x - d, lift };
    };
    const hn = limb(0, 70, true), kf = limb(0, 8, false), hf = limb(0.5, 64, true), kn = limb(0.5, 8, false);
    // the hip bobs a little with each knee's swing; the torso rocks with the hands
    const bob = (kn.lift + kf.lift) * 0.35;
    P.hipY = -44 - bob;
    P.torsoA = -0.2 + (hn.lift - hf.lift) * 0.004;
    const gy = 44 + bob;                                            // the floor, below the hip, in local units
    P.nh = [hn.x, gy - 2 - hn.lift];
    P.fh = [hf.x, gy - 4 - hf.lift];
    const kneeLeg = (kk, lift) => {
      const kx = kk.x, ky = gy - K.KR - lift;
      const k = Math.atan2(ky, kx);
      return { k, s: Math.PI + 0.06 + lift * 0.03, f: Math.PI - 0.35 };
    };
    P.nLeg = kneeLeg(kn, kn.lift);
    P.fLeg = kneeLeg(kf, kf.lift);
    P.groundY = gy; P.shadowX = 30;
    return P;
  }

  // ------------------------------------------------------------------ the front rig (sitting, facing us)
  // F: { lean, headTilt, nh:[x,y], fh:[x,y] (local, x right on screen), hands, face, blink, bounce }
  function drawFront(g, F, hip, s) {
    g.save(); g.translate(hip[0], hip[1] + (F.bounce || 0)); g.scale(s, s);
    const lean = F.lean || 0;
    // shadow
    g.save(); g.globalAlpha *= 0.22; elli(g, [0, 26], 84, 14, 0, '#7a4a20'); g.restore();
    // legs, sitting with knees apart, feet toward us
    const dg = F.dangle || 0;                                          // 0 sitting, knees out; 1 lifted, legs hanging
    for (const sx of [-1, 1]) {
      const hp = [sx * 16, -6], kn = [sx * lerp(46, 22, dg), lerp(10, 40, dg)], an = [sx * lerp(34, 20, dg), lerp(30, 72, dg)];
      seg(g, hp, kn, 17, 14, COL.romper);
      seg(g, [lerp(sx * 36, sx * 20, dg), lerp(6, 28, dg)], kn, 12.5, 12, COL.skin);
      seg(g, kn, an, 11.5, 10, COL.skin);
      if (dg < 0.5) { elli(g, [sx * 30, 34], 11, 13, sx * 0.25, COL.skin); elli(g, [sx * 30, 36], 7, 9, sx * 0.25, COL.sole); }   // a foot, sole toward us
      else elli(g, [an[0] + sx * 2, an[1] + 12], 10, 14, sx * 0.15, COL.skin);   // a foot hanging, toes down
    }
    // torso
    const Sy = -66, sx0 = Math.sin(lean) * 66;
    seg(g, [0, -4], [sx0, Sy], 34, 25, COL.romper);
    elli(g, [sx0 * 0.4, -24], 34, 30, 0, COL.romper);
    elli(g, [sx0, Sy + 4], 18, 7, 0, COL.collar);
    // arms (IK from each shoulder; elbows bend outward and down)
    const SH = { l: [sx0 - 25, Sy + 6], r: [sx0 + 25, Sy + 6] };
    const arm = (sh, tgt, bend, pose, far) => {
      const r = ik(sh, tgt, K.LU + 4, K.LF + 9, bend);
      const wr = add(r.mid, norm(sub(r.end, r.mid)), K.LF + 3);
      seg(g, sh, r.mid, 9.5, 8.5, far ? COL.skinDk : COL.skin);
      seg(g, sh, add(sh, norm(sub(r.mid, sh)), 13), 12, 11, COL.romper);
      seg(g, r.mid, wr, 8.5, 7.2, far ? COL.skinDk : COL.skin);
      const a = Math.atan2(wr[1] - r.mid[1], wr[0] - r.mid[0]);
      hand(g, wr, a, pose, far ? COL.skinDk : COL.skin);
      return wr;
    };
    const behind = F.armsBehindHead;
    if (!behind) { /* arms drawn after the head when they come in front of it */ }
    // head
    const tilt = F.headTilt || 0;
    const Cn = [sx0 + Math.sin(tilt) * 34, Sy - 40];
    g.save(); g.translate(Cn[0], Cn[1]); g.rotate(tilt);
    frontHead(g, F);
    g.restore();
    // arms over the body (both reach forward/up in front)
    const pose = F.hands || ['open', 'open'];
    F.wl = arm(SH.l, F.lh || [sx0 - 44, 0], 1, pose[0], false);
    F.wr = arm(SH.r, F.rh || [sx0 + 44, 0], -1, pose[1], false);
    if (F.held) F.held(g, F);
    g.restore();
  }
  function frontHead(g, F) {
    seg(g, [0, 30], [0, 18], 12, 12, COL.skinDk);
    circ(g, [0, -2], K.RH + 2, COL.hair);
    elli(g, [-38, 4], 8, 10, 0, COL.skinDk); elli(g, [38, 4], 8, 10, 0, COL.skinDk);
    circ(g, [0, 2], K.RH, COL.skin);
    elli(g, [0, 16], 30, 22, 0, COL.skin);
    g.save(); g.beginPath(); g.arc(0, 2, K.RH + 1, 0, TAU); g.clip();
    g.fillStyle = COL.hair; g.beginPath();
    g.moveTo(-50, -50); g.lineTo(50, -50); g.lineTo(46, -8); g.quadraticCurveTo(26, -20, 6, -14); g.quadraticCurveTo(-18, -22, -46, -6); g.closePath(); g.fill();
    g.restore();
    circ(g, [0, -48], 9, COL.hair); elli(g, [0, -40], 9, 5, 0, COL.tie);
    g.save(); g.translate(0, -(F.lookUp || 0) * 12); face(g, F.face || 'neutral', F.blink || 0); g.restore();
  }
  function face(g, e, blink) {
    const eyeY = 2, ex = 15;
    // cheeks
    elli(g, [-22, 18], 9, 6, 0, COL.blush); elli(g, [22, 18], 9, 6, 0, COL.blush);
    g.strokeStyle = COL.ink; g.lineCap = 'round';
    if (e === 'grin') {
      g.lineWidth = 3.6;
      for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * ex, eyeY + 3, 6, Math.PI + 0.35, TAU - 0.35); g.stroke(); }
      g.fillStyle = COL.mouth; g.beginPath(); g.moveTo(-14, 16); g.quadraticCurveTo(0, 18, 14, 16); g.quadraticCurveTo(10, 34, 0, 34); g.quadraticCurveTo(-10, 34, -14, 16); g.fill();
      elli(g, [0, 29], 6, 3.5, 0, COL.tongue);
      g.lineWidth = 2.6; g.strokeStyle = COL.hair;
      for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 8, -9); g.quadraticCurveTo(sx * 15, -13, sx * 22, -10); g.stroke(); }
      return;
    }
    // eyes
    for (const sx of [-1, 1]) {
      if (blink > 0.5) { g.lineWidth = 3; g.beginPath(); g.moveTo(sx * ex - 6, eyeY); g.quadraticCurveTo(sx * ex, eyeY + 3, sx * ex + 6, eyeY); g.stroke(); }
      else { elli(g, [sx * ex, eyeY], 5.2, 7, 0, COL.ink); circ(g, [sx * ex + 1.6, eyeY - 2.4], 1.9, COL.eyeHi); }
    }
    // brows
    g.lineWidth = 2.6; g.strokeStyle = COL.hair;
    if (e === 'pout') {
      for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 8, -12); g.quadraticCurveTo(sx * 14, -11, sx * 21, -7); g.stroke(); }
    } else {
      for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 9, -10); g.quadraticCurveTo(sx * 15, -13, sx * 22, -10); g.stroke(); }
    }
    // nose
    elli(g, [0, 10], 3.4, 2.6, 0, COL.skinDk);
    // mouth
    if (e === 'pout') {
      g.strokeStyle = COL.mouth; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-8, 24); g.quadraticCurveTo(0, 19, 8, 24); g.stroke();
      elli(g, [0, 25], 6, 3.4, 0, '#c4566a');                       // the lower lip, pushed out
    } else if (e === 'o') {
      elli(g, [0, 23], 4.2, 5.4, 0, COL.mouth);
    } else if (e === 'smile') {
      g.strokeStyle = COL.mouth; g.lineWidth = 2.8; g.beginPath(); g.moveTo(-9, 19); g.quadraticCurveTo(0, 27, 9, 19); g.stroke();
    } else {
      g.strokeStyle = COL.mouth; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-5, 22); g.quadraticCurveTo(0, 24, 5, 22); g.stroke();
    }
  }

  window.KID = { K, COL, POSES, mix, ease, easeOut, crawlPose, STRIDE, drawProfile, drawFront, profileJoints, hand, seg, circ, elli, ik };
})();
