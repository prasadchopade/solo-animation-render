// film/people.js: your friend (a jointed rig, side-on, facing right), your own POV arms, the rescuers and the cameo.
// Rig rule: shoulder → elbow → wrist and hip → knee → ankle by two-bone IK (lengths fixed, so no limb ever stretches);
// one hand drawn whole in a few poses; hair one solid shape locked to the head.
(() => {
  const { clamp, lerp, span, TAU, E, key, rng, polar, ang, dist, add, sub, mul, mixp, ik, rrect, circle, ellipse, blob, curve, tube, hand, txt } = window.L;

  const SKIN = '#C98C5F', SKIN_D = '#A8704A', SKIN_F = '#B47A51', SKIN_L = '#DCA273';
  const HAIR = '#2A1C14', SHIRT = '#1DA59B', SHIRT_D = '#178A82', SHORTS = '#CDB27C', SHORTS_D = '#B0955F';
  const SHOE = '#E8352B', SHOE_D = '#B9231B', SOLE = '#F5F2EA', LACE = '#FFFFFF', SOCK = '#E3E6EA';
  const LINE = '#7A4A2C', LINE_D = '#5A341F', SHIRT_L = '#0E6A63', SHORTS_L = '#7E6A3E';
  const YOU = { skin: '#F2C19A', shade: '#C98F66', sleeve: '#5B47B5', sleeveD: '#45358E', cuff: '#3D2F80' };
  const LEN = { torso: 235, ua: 128, fa: 122, th: 178, sh: 168, neck: 30, hr: 70 };

  // ---------------------------------------------------------------- the friend's skeleton from a pose
  // pose: hx, hy (pelvis), tilt (torso lean from vertical, + = forward/right), nAnkle/fAnkle [x,y], nKnee/fKnee (bend
  // sign), nFootA/fFootA (toe direction, rad), nHand/fHand [x,y] wrist targets, nElbow/fElbow (bend sign), headTilt,
  // breathe (0..1), and the face (expr).
  function joints(p) {
    const hip = [p.hx, p.hy], up = [Math.sin(p.tilt), -Math.cos(p.tilt)], fw = [Math.cos(p.tilt), Math.sin(p.tilt)];
    const at = (f, u) => add(hip, add(mul(fw, f), mul(up, u)));
    const neck = at(4, LEN.torso);
    const nSh = at(6, LEN.torso - 28), fSh = at(-12, LEN.torso - 20);
    const nHip = at(10, 4), fHip = at(-8, -2);
    const headC = add(neck, add(mul(up, LEN.neck + LEN.hr * 0.74), mul(fw, 16)));
    const nLeg = ik(nHip, p.nAnkle, LEN.th, LEN.sh, p.nKnee ?? -1);
    const fLeg = ik(fHip, p.fAnkle, LEN.th, LEN.sh, p.fKnee ?? -1);
    const nArm = ik(nSh, p.nHand, LEN.ua, LEN.fa, p.nElbow ?? 1);
    const fArm = ik(fSh, p.fHand, LEN.ua, LEN.fa, p.fElbow ?? 1);
    return { hip, up, fw, at, neck, nSh, fSh, nHip, fHip, headC, nLeg, fLeg, nArm, fArm };
  }

  // ---------------------------------------------------------------- shoes (side view; ankle at 0,0, toe along +x)
  // state: { bow: 1 tied → 0 undone, slack: 0 laced → 1 loose, swell: 0 → 1 (the what-if), off: 0 on → 1 slid off }
  function shoe(g, s = 1, st = {}) {
    const sw = st.swell || 0, slack = st.slack || 0, bow = st.bow ?? 1;
    g.save(); g.scale(s, s);
    // sole
    g.fillStyle = SOLE; rrect(g, -34, 8, 160, 20, 10); g.fill(); g.strokeStyle = '#B8B1A2'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = '#D9D3C6'; g.fillRect(-26, 22, 146, 4);
    // upper: heel, collar round the ankle, the instep, the toe box (it bulges as the foot swells)
    const b = 1 + sw * 0.14;
    g.fillStyle = SHOE;
    blob(g, [[-32, 10], [-36, -22 * b], [-26, -50 * b], [4, -54 * b], [22, -48 * b], [58, -30 * b], [96, -22 * b], [122, -12 * b], [128, 6], [60, 12]]);
    g.fill(); g.strokeStyle = '#7E1510'; g.lineWidth = 3; g.stroke();
    g.fillStyle = SHOE_D; blob(g, [[-32, 10], [-35, -18], [-28, -40], [-14, -40], [-18, -10], [-10, 10]]); g.fill();   // heel counter
    g.fillStyle = '#FFFFFF'; rrect(g, 70, -14 * b, 44, 7, 3.5); g.fill();                                              // a white stripe
    const eye = (i) => [18 + i * 15, -46 * b + i * 4.4 * b];
    const k = clamp(sw / 1.6);                                     // the what-if's swelling, 0..1
    if (k > 0.01) {
      // the tongue pushed up along the instep, bulging between the laces
      g.fillStyle = '#F45B4F';
      blob(g, [[12, -46 * b], [30, -50 * b - 7 * k], [52, -42 * b - 8 * k], [76, -32 * b - 6 * k], [90, -26 * b], [76, -24 * b], [40, -36 * b], [14, -40 * b]]);
      g.fill(); g.strokeStyle = '#7E1510'; g.lineWidth = 2.5; g.stroke();
      // the ankle's skin puffing out over the collar, wider than the opening it's caught in
      g.fillStyle = SKIN; ellipse(g, -6, -60 * b - 7 * k, 30 + 13 * k, 8 + 15 * k, -0.06); g.fill();
      g.strokeStyle = LINE; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = SKIN_L; ellipse(g, -12, -66 * b - 11 * k, 14 + 7 * k, 3 + 5 * k, -0.06); g.fill();        // its highlight
      g.fillStyle = 'rgba(120,60,35,0.45)'; ellipse(g, -6, -53 * b, 28 + 12 * k, 3 + 4 * k, -0.06); g.fill();   // the crease where the rim bites
    }
    // the collar's padded rim (it bites in as the foot swells)
    g.strokeStyle = k > 0.01 ? '#8E1A14' : SHOE_D; g.lineWidth = 7 + 4 * k; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-28, -48 * b); g.quadraticCurveTo(-6, -58 * b + 4 * k, 20, -50 * b); g.stroke();
    // laces: crosses along the instep from the collar to the toe box; taut ones pull straight and thin, slack ones sag
    g.strokeStyle = LACE; g.lineCap = 'round';
    g.lineWidth = lerp(5.2, 2.4, k);
    for (let i = 0; i < 5; i++) {
      const [x, y] = eye(i), sag = slack * (6 + i * 2) - k * 3;
      g.beginPath(); g.moveTo(x - 7, y - 5); g.quadraticCurveTo(x, y + sag, x + 7, y + 5); g.stroke();
      g.beginPath(); g.moveTo(x - 7, y + 5); g.quadraticCurveTo(x, y + sag * 0.5 - 2, x + 7, y - 5); g.stroke();
    }
    // the bow at the top eyelet: two loops and two ends (untying: the loops shrink to loose ends)
    const [bx, by] = eye(0);
    if (bow > 0.02) {
      g.lineWidth = 4.6;
      for (const sgn of [-1, 1]) {
        g.beginPath(); g.ellipse(bx + sgn * 12 * bow, by - 9 * bow, 12 * bow, 6.5 * bow, sgn * 0.5, 0, TAU); g.stroke();
      }
      circle(g, bx, by - 2, 4.5); g.fillStyle = LACE; g.fill();
    }
    g.lineWidth = 4.2;
    g.beginPath(); g.moveTo(bx, by - 2); g.quadraticCurveTo(bx - 10 - (1 - bow) * 6, by + 14 + (1 - bow) * 18, bx - 16 - (1 - bow) * 10, by + 24 + (1 - bow) * 22); g.stroke();
    g.beginPath(); g.moveTo(bx, by - 2); g.quadraticCurveTo(bx + 8 + (1 - bow) * 10, by + 12 + (1 - bow) * 16, bx + 14 + (1 - bow) * 18, by + 22 + (1 - bow) * 18); g.stroke();
    // squeeze lines where the collar and laces cut in (the what-if only)
    if (sw > 0.05) {
      g.strokeStyle = `rgba(214,40,40,${clamp(sw * 1.4)})`; g.lineWidth = 3.4;
      for (const [x, y, a] of [[-36, -66, -0.3], [-20, -72, 0], [2, -72, 0.2], [26, -66, 0.4]]) {
        g.beginPath(); g.moveTo(x, y * (1 + sw * 0.06)); g.lineTo(x + Math.cos(a - 1.6) * 14, y * (1 + sw * 0.06) + Math.sin(a - 1.6) * 14); g.stroke();
      }
    }
    g.restore();
  }
  // a socked foot (no-show sock: light grey over the foot), side view, ankle at 0,0
  function foot(g, s = 1, swell = 0) {
    g.save(); g.scale(s, s);
    const b = 1 + swell * 0.18;
    g.fillStyle = SOCK;
    blob(g, [[-26, 4], [-30, -22 * b], [-18, -40 * b], [8, -40 * b], [40, -24 * b], [86, -16 * b], [112, -8 * b], [118, 6], [60, 14], [0, 14]]);
    g.fill();
    g.strokeStyle = '#C4C9CF'; g.lineWidth = 3; g.beginPath(); g.moveTo(96, -10); g.lineTo(100, 8); g.moveTo(104, -8); g.lineTo(108, 8); g.stroke();
    g.restore();
  }

  function slipperFoot(g, s = 1, puff = 1) {
    g.save(); g.scale(s, s);
    const b = 1 + 0.22 * puff;
    // the swollen foot (skin), then the bandage round the ankle, then the slipper over the front of the foot
    g.fillStyle = SKIN; blob(g, [[-30, 6], [-36, -26 * b], [-22, -52 * b], [10, -50 * b], [46, -30 * b], [96, -22 * b], [132, -8 * b], [138, 8], [60, 16], [0, 16]]);
    g.fill(); g.strokeStyle = LINE; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#F6F6F3'; blob(g, [[-38, -10], [-40, -58 * b], [-10, -70 * b], [24, -64 * b], [30, -16], [0, -4]]); g.fill();
    g.strokeStyle = '#D5D5CF'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-36, -18 - i * 12 * b); g.lineTo(26, -26 - i * 10 * b); g.stroke(); }
    g.fillStyle = '#7DB7D6'; rrect(g, -40, 12, 186, 14, 7); g.fill();                        // the sandal's sole
    g.fillStyle = '#9FD0EA'; rrect(g, 56, -34 * b, 30, 40 * b, 10); g.fill();                     // its strap over the instep
    g.restore();
  }

  // ---------------------------------------------------------------- the friend's head (3/4, facing right-front)
  // expr: { brow (-1 frown … +1 worried), eye (0 shut … 1 open … 1.3 wide), squeeze (0..1: eyes screwed shut in pain),
  //         open (mouth 0..1), wide (0..1), round (0..1), smile (-1..1), teeth (0..1), look [dx, dy] }
  function head(g, c, tilt, x, s = 1) {
    g.save(); g.translate(c[0], c[1]); g.rotate(tilt); g.scale(s * LEN.hr / 70, s * LEN.hr / 70);
    // neck
    g.fillStyle = SKIN_D; rrect(g, -30, 40, 44, 60, 16); g.fill();
    // ear (behind the hair line on the near side)
    g.fillStyle = SKIN; ellipse(g, -30, 8, 12, 17); g.fill(); g.fillStyle = SKIN_D; ellipse(g, -30, 9, 6, 10); g.fill();
    // the head
    g.fillStyle = SKIN;
    blob(g, [[-56, -6], [-50, -46], [-20, -68], [22, -66], [50, -44], [60, -14], [62, 16], [56, 40], [38, 60], [12, 68], [-16, 58], [-40, 36]]);
    g.fill(); g.strokeStyle = LINE; g.lineWidth = 3; g.stroke();
    // jaw shade on the far side of the face's turn
    g.fillStyle = 'rgba(150,95,60,0.22)'; blob(g, [[-40, 30], [-20, 56], [8, 66], [-6, 40], [-30, 20]]); g.fill();
    // hair: one solid shape locked to the head, curls round its edge
    g.fillStyle = HAIR;
    blob(g, [[-62, -2], [-60, -50], [-28, -80], [18, -82], [50, -60], [58, -38], [40, -44], [18, -50], [-4, -46], [-24, -38], [-36, -18], [-42, 8], [-56, 14]]);
    g.fill();
    for (const [cx, cy, r] of [[-58, -20, 13], [-56, -44, 14], [-38, -66, 14], [-12, -78, 14], [16, -78, 13], [40, -64, 12], [52, -46, 10], [-60, 4, 10]]) { circle(g, cx, cy, r); g.fill(); }
    // brows
    const br = x.brow || 0;
    g.strokeStyle = HAIR; g.lineWidth = 7.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-8, -24 + br * 3); g.lineTo(22, -30 - br * 7); g.stroke();      // near brow: inner end (22) rises when worried
    g.beginPath(); g.moveTo(38, -30 - br * 7); g.lineTo(58, -26 + br * 2); g.stroke();
    // eyes
    const lk = x.look || [0, 0], sq = x.squeeze || 0, op = clamp((x.eye ?? 1) * (1 - sq), 0, 1.35);
    for (const [ex, sc] of [[6, 1], [46, 0.86]]) {
      if (op < 0.22) {
        g.strokeStyle = '#2B1A12'; g.lineWidth = 4.5;
        g.beginPath(); g.moveTo(ex - 11 * sc, -8 + sq * 2); g.quadraticCurveTo(ex, -8 - 6 * sq + (x.smile > 0.4 ? -6 : 3), ex + 11 * sc, -8 + sq * 2); g.stroke();
      } else {
        g.fillStyle = '#FFFFFF'; ellipse(g, ex, -8, 11 * sc, 8.5 * op * sc); g.fill();
        g.save(); ellipse(g, ex, -8, 11 * sc, 8.5 * op * sc); g.clip();
        g.fillStyle = '#3A2216'; circle(g, ex + 2 + lk[0] * 4, -8 + lk[1] * 3, 6.6 * sc); g.fill();
        g.fillStyle = '#120A06'; circle(g, ex + 2 + lk[0] * 4, -8 + lk[1] * 3, 3.2 * sc); g.fill();
        g.fillStyle = '#FFFFFF'; circle(g, ex + 4 + lk[0] * 4, -11 + lk[1] * 3, 1.8 * sc); g.fill();
        g.restore();
        g.strokeStyle = '#2B1A12'; g.lineWidth = 3; g.beginPath(); g.ellipse(ex, -8, 11 * sc, 8.5 * op * sc, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      }
    }
    // nose
    g.fillStyle = SKIN_F; blob(g, [[50, -4], [66, 14], [62, 22], [50, 22]]); g.fill();
    // mouth: corners, an upper and a lower lip; open shows the dark inside, teeth a band
    const op2 = clamp(x.open || 0), wd = x.wide ?? 0.5, rd = x.round || 0, sm = x.smile || 0;
    const mx = 34, my = 42, hw = lerp(11, 19, wd) * (1 - rd * 0.35);
    const yl = my - sm * 4, yr = my - sm * 5;
    const top = my - 2 - op2 * 4 - sm * 1.5, bot = my + 2 + op2 * lerp(14, 18, rd) + Math.max(0, sm) * 5;
    g.fillStyle = op2 > 0.05 || sm > 0.3 ? '#5A2222' : 'rgba(0,0,0,0)';
    g.beginPath(); g.moveTo(mx - hw, yl); g.quadraticCurveTo(mx, top - (rd * 3), mx + hw, yr); g.quadraticCurveTo(mx, bot, mx - hw, yl); g.closePath();
    if (op2 > 0.05 || sm > 0.3) {
      g.fill();
      if ((x.teeth || 0) > 0.05) { g.save(); g.clip(); g.fillStyle = '#F7F1E6'; g.fillRect(mx - hw, top - 4, hw * 2, 6 + 6 * x.teeth); g.restore(); }
    }
    g.strokeStyle = '#7A3A2A'; g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(mx - hw, yl); g.quadraticCurveTo(mx, top - (rd * 3), mx + hw, yr); g.stroke();
    if (op2 > 0.05 || sm > 0.3) { g.beginPath(); g.moveTo(mx - hw, yl); g.quadraticCurveTo(mx, bot, mx + hw, yr); g.stroke(); }
    g.restore();
  }

  // ---------------------------------------------------------------- the friend, whole
  // o: { bite: true, nShoe: shoe state, nShoeOff: 0..1, scale }
  function friend(g, t, p, o = {}) {
    const J = joints(p);
    const arm = (sh, A, handPose, far, handA) => {
      const sk = far ? SKIN_D : SKIN, ln = far ? LINE_D : LINE;
      // the whole arm as one outlined shape (no seam at the elbow), the short sleeve over its top, the hand at the wrist
      tube(g, [sh, A.mid, A.end], [far ? 46 : 50, 42, 34], sk, { line: ln, lw: 3 });
      tube(g, [mixp(sh, A.mid, -0.1), mixp(sh, A.mid, 0.45)], [far ? 64 : 68, far ? 60 : 64], far ? SHIRT_D : SHIRT, { line: SHIRT_L, lw: 3 });
      const a = handA ?? ang(A.mid, A.end);
      hand(g, A.end, a, handPose === 'wrap' ? 100 : 86, handPose || 'open', sk, ln, far ? -1 : 1);
    };
    const leg = (hp, Lg, footA, far, shoeState) => {
      const sk = far ? SKIN_D : SKIN, ln = far ? LINE_D : LINE;
      // thigh-to-ankle as one outlined shape, then the shorts over the thigh
      tube(g, [mixp(hp, Lg.mid, 0.55), Lg.mid, mixp(Lg.mid, Lg.end, 0.55), Lg.end], [58, 54, 46, 36], sk, { line: ln, lw: 3 });
      tube(g, [mixp(hp, Lg.mid, -0.08), mixp(hp, Lg.mid, 0.4), mixp(hp, Lg.mid, 0.74)], [82, 78, 74], far ? SHORTS_D : SHORTS, { line: SHORTS_L, lw: 3 });
      // the shoe at the ankle (or the socked foot once it's off)
      g.save(); g.translate(Lg.end[0], Lg.end[1] + 4); g.rotate(footA);
      if (far && p.fFlip) g.scale(-1, 1);                        // a foot pointing back (kneeling): the shoe mirrored, never upside down
      if (!far && o.slipper) slipperFoot(g, 0.86, 1);
      else if (!far && o.shoeOff != null && o.shoeOff > 0) {
        foot(g, 0.86);
        if (o.shoeOff < 1) { g.translate(o.shoeOff * 230, -o.shoeOff * 20); g.rotate(o.shoeOff * 0.25); shoe(g, 0.86, shoeState); }
      } else shoe(g, 0.86, shoeState || {});
      g.restore();
      if (!far && o.bite) bite(g, Lg);
    };
    // far arm, far leg, torso, near leg, head, near arm
    if (!p.farArmFront && !o.noFarArm) arm(J.fSh, J.fArm, p.fHandPose, true, p.fHandA);
    if (!o.noFarLeg) leg(J.fHip, J.fLeg, p.fFootA ?? 0, true);
    torso(g, J, p);
    leg(J.nHip, J.nLeg, p.nFootA ?? 0, false, o.nShoe);
    if (p.farArmFront) arm(J.fSh, J.fArm, p.fHandPose, true, p.fHandA);
    head(g, J.headC, (p.tilt * 0.35) + (p.headTilt || 0), p.expr || {}, 1);
    arm(J.nSh, J.nArm, p.nHandPose, false, p.nHandA);
    return J;
  }
  function torso(g, J, p) {
    const b = 1 + 0.012 * (p.breathe || 0);
    const at = (f, u) => J.at(f * b, u);
    g.fillStyle = SHIRT;
    blob(g, [at(-56, -6), at(-62, 90), at(-56, 170), at(-36, 226), at(8, 238), at(46, 214), at(60, 160), at(60, 96), at(52, 30), at(48, -8)]);
    g.fill(); g.strokeStyle = SHIRT_L; g.lineWidth = 3; g.stroke();
    g.fillStyle = SHIRT_D; blob(g, [at(-56, -6), at(-62, 90), at(-56, 170), at(-40, 210), at(-30, 120), at(-34, 20)]); g.fill();
    // the neckline
    g.fillStyle = SKIN_D; ellipse(g, ...at(4, 234), 22, 9, J.up[0]); g.fill();
    // shorts over the hips
    g.fillStyle = SHORTS; blob(g, [at(-56, 10), at(-58, -30), at(0, -44), at(52, -30), at(54, 10), at(0, 16)]); g.fill(); g.strokeStyle = SHORTS_L; g.lineWidth = 3; g.stroke();
  }
  // the two small marks on the near ankle, just above the shoe's collar (small and clean: no blood, no wound)
  function bite(g, Lg) {
    const a = ang(Lg.end, Lg.mid), perp = a + Math.PI / 2;
    const base = polar(Lg.end, a, 64);                         // on the skin, above the shoe's collar
    for (const k of [-1, 1]) {
      const p = polar(base, perp, k * 8);
      g.fillStyle = 'rgba(230,110,110,0.5)'; circle(g, p[0], p[1], 8.5); g.fill();
      g.fillStyle = '#8E1B1B'; circle(g, p[0], p[1], 4); g.fill();
    }
  }

  // ---------------------------------------------------------------- speech: mouth shapes timed to the words
  // 3–4 shapes (rest, open, wide, round), a beat per syllable inside each word, lips meeting on m/p/b
  function speech(t, words) {
    for (const w of words) {
      if (t < w.t0 - 0.02 || t > w.t1 + 0.02) continue;
      const v = (w.w.toLowerCase().match(/[aeiouy]+/g) || ['a']).length, u = clamp((t - w.t0) / Math.max(0.05, w.t1 - w.t0));
      const ph = u * v, k = ph - Math.floor(ph), open = Math.sin(Math.PI * k);
      const lw = w.w.toLowerCase();
      const round = /w|oo|o/.test(lw) ? 0.8 : 0, wide = /e|i/.test(lw) ? 0.9 : 0.5;
      const closeLips = /^[mpb]/.test(lw) && k < 0.25 ? 0.15 : 1;
      return { open: 0.25 + 0.6 * open * closeLips, wide, round };
    }
    return null;
  }

  // ---------------------------------------------------------------- your own arms (POV): forearms in from the bottom corners
  // side: 'R' or 'L'. wrist target in screen px; pose of the hand; o.s scales the hand (near = big). The shoulder sits
  // below the frame, the elbow by IK (fixed lengths), the sleeve covers the forearm to a cuff, the hand comes out of it.
  function povArm(g, side, wrist, pose, o = {}) {
    const R = side === 'R';
    const sh = o.sh || (R ? [1150, 2150] : [-70, 2150]);
    const A = ik(sh, wrist, o.la || 640, o.lb || 520, o.bend ?? (R ? 1 : -1));
    const hs = o.s || 200, a = o.handA ?? ang(A.mid, A.end), w0 = o.w0 || 190;
    const cuff = polar(A.end, ang(A.mid, A.end) + Math.PI, hs * 0.1);
    // the whole sleeve: upper arm from below the frame, the elbow, the forearm to the cuff (one smooth shape, no seam),
    // wide where it's near the lens and narrowing to the cuff, so the forearm reads as reaching away from you
    tube(g, [sh, A.mid, mixp(A.mid, cuff, 0.5), cuff], [w0 * 1.9, w0 * 1.35, w0 * 0.9, hs * 0.6], YOU.sleeve, { line: YOU.cuff, lw: 4 });
    tube(g, [mixp(A.mid, cuff, 0.3), cuff], [w0 * 0.55, hs * 0.4], YOU.sleeveD);
    // the cuff band
    g.save(); g.translate(cuff[0], cuff[1]); g.rotate(a); g.fillStyle = YOU.cuff; rrect(g, -hs * 0.1, -hs * 0.33, hs * 0.16, hs * 0.66, hs * 0.07); g.fill(); g.restore();
    hand(g, polar(cuff, a, hs * 0.04), a, hs, pose, YOU.skin, YOU.shade, o.thumb ?? (R ? -1 : 1));
    return A;
  }
  // your phone, held in your right hand: the screen faces you
  function phone(g, c, a, s, label, t) {
    g.save(); g.translate(c[0], c[1]); g.rotate(a); g.scale(s, s);
    g.fillStyle = '#16181E'; rrect(g, -110, -210, 220, 420, 34); g.fill();
    const sg = g.createLinearGradient(0, -190, 0, 190); sg.addColorStop(0, '#2B3A55'); sg.addColorStop(1, '#162238');
    g.fillStyle = sg; rrect(g, -98, -194, 196, 388, 24); g.fill();
    // the call: a contact circle, CALLING…, a pulsing ring, the red button
    g.fillStyle = '#8FA3C8'; circle(g, 0, -90, 46); g.fill();
    g.fillStyle = '#2B3A55'; circle(g, 0, -104, 17); g.fill(); ellipse(g, 0, -64, 30, 18); g.fill();
    const pulse = (t * 1.2) % 1;
    g.strokeStyle = `rgba(143,163,200,${0.6 * (1 - pulse)})`; g.lineWidth = 4; circle(g, 0, -90, 46 + pulse * 30); g.stroke();
    g.fillStyle = '#FFFFFF'; g.font = '700 34px Bahn'; g.fontStretch = 'semi-condensed'; g.textAlign = 'center';
    g.fillText(label, 0, 6);
    g.fillStyle = '#E84545'; circle(g, 0, 132, 30); g.fill();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 132); g.lineTo(14, 132); g.stroke();
    g.restore();
  }

  // ---------------------------------------------------------------- rescuers (side view, walking right, carrying a stretcher)
  // phase drives the walk; one rescuer at each end. The body bobs on the stance leg; feet stay on the ground line.
  function walker(g, hipX, groundY, phase, o = {}) {
    const TH = 150, SH = 146, s = o.s || 1;
    g.save(); g.translate(hipX, groundY); g.scale(s, s);
    const bob = -Math.abs(Math.sin(phase * TAU)) * 6;
    const hip = [0, -(TH + SH) + 8 + bob];
    const legAt = (ph) => {
      // a step: the foot slides back on the ground in stance, lifts and swings forward in swing
      const u = ((ph % 1) + 1) % 1;
      if (u < 0.6) { const k = u / 0.6; return [lerp(60, -60, k), 0]; }
      const k = (u - 0.6) / 0.4; return [lerp(-60, 60, E.sine(k)), -Math.sin(Math.PI * k) * 34];
    };
    const legs = [[phase + 0.5, true], [phase, false]].map(([ph, far]) => {
      const ft = legAt(ph), L = ik(hip, ft, TH, SH, -1);  // knee forward (+x)
      return { L, far, ft };
    });
    const trousers = o.trousers || '#2B3550', boot = '#3A2A1E';
    for (const { L, far } of legs.filter((x) => x.far)) drawLegW(L, far);
    const chest = [hip[0] + 6, hip[1] - 250];
    // body
    g.fillStyle = o.jacket || '#F26A1B';
    blob(g, [[hip[0] - 44, hip[1] + 14], [hip[0] - 50, hip[1] - 120], [chest[0] - 46, chest[1] + 10], [chest[0] - 10, chest[1] - 10], [chest[0] + 40, chest[1] + 6], [hip[0] + 46, hip[1] - 120], [hip[0] + 42, hip[1] + 14]]);
    g.fill();
    g.fillStyle = '#D8DDE2'; g.fillRect(hip[0] - 49, hip[1] - 70, 95, 14); g.fillRect(hip[0] - 47, hip[1] - 150, 92, 14);   // reflective bands
    // head and helmet
    const hc = [chest[0] + 8, chest[1] - 58], sk = o.skin || '#B97A50';
    g.fillStyle = '#2B1D15'; ellipse(g, hc[0] - 26, hc[1] + 10, 18, 22); g.fill();                         // hair at the nape
    g.fillStyle = sk; circle(g, hc[0], hc[1], 40); g.fill(); g.strokeStyle = '#7A4A2C'; g.lineWidth = 3; g.stroke();
    g.fillStyle = sk; blob(g, [[hc[0] + 34, hc[1] - 4], [hc[0] + 50, hc[1] + 10], [hc[0] + 36, hc[1] + 16]]); g.fill();   // the nose
    g.fillStyle = '#9A6040'; ellipse(g, hc[0] - 8, hc[1] + 6, 8, 11); g.fill();                             // the ear
    g.fillStyle = '#1E140E'; circle(g, hc[0] + 24, hc[1] - 2, 4.5); g.fill();                               // the eye
    g.strokeStyle = '#1E140E'; g.lineWidth = 4; g.beginPath(); g.moveTo(hc[0] + 16, hc[1] - 14); g.lineTo(hc[0] + 32, hc[1] - 15); g.stroke();
    g.fillStyle = '#F4F4F2'; g.beginPath(); g.arc(hc[0], hc[1] - 6, 44, Math.PI, 0); g.closePath(); g.fill();
    g.fillStyle = '#E23B2E'; g.fillRect(hc[0] - 44, hc[1] - 8, 88, 8);
    g.fillStyle = '#F4F4F2'; rrect(g, hc[0] + 24, hc[1] - 12, 34, 9, 4); g.fill();                         // the helmet's peak
    for (const { L, far } of legs.filter((x) => !x.far)) drawLegW(L, far);
    // the arm to the stretcher handle (o.grip: where the hand holds, in this walker's own frame)
    if (o.grip) {
      const sh = [chest[0] + 4, chest[1] + 30], A = ik(sh, [o.grip[0] / s, (o.grip[1] - groundY) / s], 120, 118, o.elbow ?? 1);
      tube(g, [sh, A.mid, A.end], [50, 44, 38], o.jacket || '#F26A1B', { line: '#B44A10', lw: 3 });
      g.fillStyle = '#3B4048'; circle(g, A.end[0], A.end[1], 22); g.fill();
    }
    g.restore();
    function drawLegW(L, far) {
      tube(g, [hip, L.mid, L.end], [62, 54, 46], far ? '#232B44' : trousers);
      g.fillStyle = far ? '#2C2017' : boot; rrect(g, L.end[0] - 22, L.end[1] - 16, 70, 30, 12); g.fill();
    }
    return { hip, chest, s };
  }

  // ---------------------------------------------------------------- the season's thief, tiny (the cameo)
  function cameo(g, x, y, s, t) {
    g.save(); g.translate(x, y); g.scale(s, s); g.filter = 'blur(1.2px)';
    g.fillStyle = '#2E2A28'; g.fillRect(-9, -40, 7, 40); g.fillRect(2, -40, 7, 40);       // legs
    g.fillStyle = '#6B4A2E'; rrect(g, -14, -92, 28, 56, 8); g.fill();                       // brown coat
    g.fillStyle = '#B98A62'; circle(g, 0, -104, 12); g.fill();                              // head
    g.fillStyle = '#7A1F2B'; g.beginPath(); g.arc(0, -108, 12.5, Math.PI, 0); g.fill(); g.fillRect(-2, -110, 20, 5);   // maroon cap and brim
    g.fillStyle = '#6B4A2E'; g.fillRect(-18, -84, 6, 34);                                     // an arm at his side, walking
    g.restore();
  }

  window.PE = { LEN, SKIN, SKIN_D, SHIRT, SHORTS, SHOE, SHOE_D, SOLE, LACE, SOCK, YOU, LINE, joints, friend, head, shoe, foot, slipperFoot, bite, speech, povArm, phone, walker, cameo };
})();
