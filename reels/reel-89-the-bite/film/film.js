// film/film.js: reel 89, The Bite. One canvas and one shot list keyed to the placed words (film/words.js), so a
// re-voice moves the picture with it. Every frame is a pure function of t, sealed in g.save()/g.restore().
(() => {
  const { scene, canvas } = C;
  const K = window.KIT, U = window.UI, L = window.L, WD = window.WD, PE = window.PE;
  const { clamp, lerp, span, TAU, E, key, rng, noise, polar, ang, dist, add, sub, mul, mixp, ik, rrect, circle, ellipse, blob, curve, tube, hand, txt, measure, boxRec, record } = L;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn'];

  const NAVY = '#14203A', YELLOW = '#FFD23F', GREEN = '#22B35E', RED = '#E8412C', GREY = '#5C6370', PAPER = '#FFF3DE';
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mixc = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };

  // ---------------------------------------------------------------- cues from the placed voice
  const P = (p) => K.pStart(p), Pe = (p) => K.pEnd(p);
  const Wt = (p, i) => { const w = K.words(p); return w[Math.min(i, w.length - 1)].t0; };
  const Q = {};
  Q.end = C.bt('end');
  Q.ans = P('n04'); Q.ring = Q.ans - 0.2;                                  // the pick: the ring runs out just before the answer
  Q.f01 = P('f01'); Q.f01e = Pe('f01');
  Q.glance0 = Wt('f01', 7) - 0.05; Q.glance1 = Pe('n03') - 0.05;             // the look down the valley (on "car") and back
  Q.chip = [Wt('n02', 2), Wt('n02', 6), Wt('n02', 10)]; Q.chipOff = Pe('n02') + 0.2;
  Q.call = Wt('n04', 4);
  Q.leg = P('n05') - 0.12; Q.legTxt = Wt('n05', 1); Q.spot = Wt('n05', 11);
  Q.walk = P('n06') - 0.15; Q.pump = Wt('n06', 2); Q.every = Wt('n06', 9);
  Q.suck = P('n07') - 0.12; Q.almost = Wt('n07', 2);
  Q.tie = P('n08') - 0.12; Q.then = Wt('n08', 9); Q.rush = Wt('n08', 13);
  Q.look = Pe('n08') + 0.25; Q.shoe = P('n09') - 0.06;
  Q.swell = P('n10') - 0.12; Q.swellW = Wt('n10', 3); Q.squeeze = Wt('n10', 9);
  Q.off = P('n11') - 0.2; Q.carry = P('n12') - 0.12; Q.carried = Wt('n12', 3);
  Q.epi = Pe('n12') + 0.25;
  window.Q89 = Q;

  // ---------------------------------------------------------------- overlay pieces
  function pop(t, t0, d = 0.28) { return E.land(span(t, t0, t0 + d)); }
  // a line of display type with a navy outline (sunny backgrounds)
  function outlined(g, s, x, y, size, col, o = {}) {
    return txt(g, s, x, y, { size, color: col, stroke: NAVY, sw: size * 0.17, shadow: 'rgba(10,25,50,0.35)', align: o.align, alpha: o.alpha, stretch: o.stretch });
  }
  // a pill: a rounded box with a label (chips, tags, captions)
  function pill(g, s, x, y, o = {}) {
    const size = o.size || 52, padX = o.padX ?? size * 0.62, h = o.h || size * 1.48, stretch = o.stretch || 'semi-condensed';
    const w = measure(g, s, size, 700, stretch) + padX * 2 + (o.icon ? size * 0.95 : 0);
    const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    g.save(); g.globalAlpha *= o.alpha ?? 1;
    const sc = o.scale ?? 1; g.translate(x0 + w / 2, y + h / 2); g.scale(sc, sc); g.translate(-(x0 + w / 2), -(y + h / 2));
    if (o.shadow !== false) { g.shadowColor = 'rgba(10,20,40,0.28)'; g.shadowBlur = 16; g.shadowOffsetY = 5; }
    g.fillStyle = o.bg || 'rgba(18,26,44,0.93)'; rrect(g, x0, y, w, h, h / 2); g.fill(); g.shadowColor = 'transparent';
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = 5; rrect(g, x0, y, w, h, h / 2); g.stroke(); }
    boxRec(g, s, x0, y, x0 + w - x0, h);
    txt(g, s, x0 + padX, y + h / 2 + size * 0.35, { size, color: o.fg || '#FFFFFF', stretch, weight: 700 });
    if (o.icon === 'x' || o.icon === 'tick') {
      const cx = x0 + w - padX * 0.55 - size * 0.42, cy = y + h / 2, r = size * 0.36;
      g.strokeStyle = o.icon === 'x' ? RED : '#FFFFFF'; g.lineWidth = size * 0.13; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath();
      if (o.icon === 'x') { g.moveTo(cx - r, cy - r); g.lineTo(cx + r, cy + r); g.moveTo(cx + r, cy - r); g.lineTo(cx - r, cy + r); }
      else { g.moveTo(cx - r, cy + 0.05 * r); g.lineTo(cx - 0.25 * r, cy + 0.75 * r); g.lineTo(cx + r, cy - 0.7 * r); }
      g.stroke();
    }
    g.restore();
    return w;
  }
  // the countdown ring: the arc that's left drains clockwise from twelve o'clock
  function ring(g, cx, cy, r, t0, t1, t, o = {}) {
    const k = span(t, t0, t1), warn = t > t1 - 3 && k < 1, w = o.w || 15;
    const beat = warn ? 1 + 0.05 * Math.max(0, Math.sin((t - (t1 - 3)) * TAU)) : 1;
    g.save(); g.translate(cx, cy); g.scale(beat, beat);
    g.lineCap = 'round';
    g.strokeStyle = NAVY; g.lineWidth = w + 10; circle(g, 0, 0, r); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = w; circle(g, 0, 0, r); g.stroke();
    if (k < 1) { g.strokeStyle = warn ? '#FF5A3C' : (o.col || YELLOW); g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2 + TAU * k, Math.PI * 1.5); g.stroke(); }
    else { const f = 1 - span(t, t1, t1 + 0.35); g.strokeStyle = `rgba(255,90,60,${f})`; g.lineWidth = w; circle(g, 0, 0, r * (1 + 0.25 * (1 - f))); g.stroke(); }
    g.restore();
    boxRec(g, 'ring', cx - r - w, cy - r - w, 2 * (r + w), 2 * (r + w));
  }
  // a header for a what-if: navy words and a red ✗ badge from the first frame
  function header(g, s, y, alpha = 1) {
    g.save(); g.globalAlpha *= alpha;
    const size = fitSize(g, s, 76, 720);
    const w = txt(g, s, 80, y, { size, color: NAVY });
    const cx = 80 + w + 22 + size * 0.36, cy = y - size * 0.36, r = size * 0.38;
    g.fillStyle = RED; circle(g, cx, cy, r + 6); g.fill();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = size * 0.11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - r * 0.5, cy - r * 0.5); g.lineTo(cx + r * 0.5, cy + r * 0.5); g.moveTo(cx + r * 0.5, cy - r * 0.5); g.lineTo(cx - r * 0.5, cy + r * 0.5); g.stroke();
    boxRec(g, s + ' ✗', 80, cy - r - 6, w + 22 + 2 * (r + 6), 2 * (r + 6));
    g.restore();
  }
  function fitSize(g, s, max, width, stretch = 'condensed') { return Math.min(max, max * width / measure(g, s, max, 700, stretch)); }
  // a caption on a yellow bar (diagrams) or white with a navy outline (the trail)
  function captionBar(g, s, y, t, t0, o = {}) {
    if (t < t0) return;
    const k = pop(t, t0, 0.3), size = fitSize(g, s, o.size || 66, 880);
    const w = measure(g, s, size, 700, 'condensed') + 44, x = 540 - w / 2;
    g.save(); g.globalAlpha *= clamp(span(t, t0, t0 + 0.12)) * (o.alpha ?? 1);
    g.translate(540, y); g.scale(lerp(0.9, 1, k), lerp(0.9, 1, k)); g.translate(-540, -y);
    g.fillStyle = o.bg || YELLOW; rrect(g, x, y - size * 0.86, w, size * 1.16, 10); g.fill();
    txt(g, s, 540, y, { size, color: o.fg || NAVY, align: 'center' });
    g.restore();
  }
  function spotTag(g, t, a = 1) {
    if (a <= 0) return;
    pill(g, 'SPOT IT?', 936, 1450, { size: 44, align: 'right', bg: 'rgba(18,26,44,0.92)', fg: YELLOW, alpha: a, h: 68 });
  }

  // ---------------------------------------------------------------- the trail: camera, his poses, your arms
  const CAM0 = { s: 1.08, cx: 520, cy: 990 }, CAMG = { s: 1.42, cx: 452, cy: 900 }, CAMD = { s: 1.38, cx: 502, cy: 930 };
  const trailCam = (t) => key(t, [[0, CAM0], [Q.f01 - 1.15, CAM0], [Q.f01 - 0.3, CAMG, E.io], [Q.ans + 0.15, CAMG], [Q.ans + 1.15, CAMD, E.io]]);
  const toWorld = (cm, p) => [(p[0] - 540) / cm.s + cm.cx, (p[1] - 960) / cm.s + cm.cy];
  const toScreen = (cm, p) => [(p[0] - cm.cx) * cm.s + 540, (p[1] - cm.cy) * cm.s + 960];
  const DRIFT_X = noise(5), DRIFT_Y = noise(9);

  const EX = {
    pain: { brow: 0.95, eye: 0.35, squeeze: 0.8, open: 0.3, wide: 1, round: 0, smile: -0.7, teeth: 1, look: [0.2, 0.3] },
    panic: { brow: 1, eye: 1.18, squeeze: 0, open: 0.22, wide: 0.7, round: 0.1, smile: -0.6, teeth: 0.4, look: [-0.5, -0.35] },
    strain: { brow: 0.8, eye: 0.75, squeeze: 0.3, open: 0.2, wide: 1, round: 0, smile: -0.7, teeth: 1, look: [-0.4, -0.3] },
    worried: { brow: 0.6, eye: 1, squeeze: 0, open: 0, wide: 0.45, round: 0, smile: -0.25, teeth: 0, look: [-0.5, -0.2] },
  };
  // key poses (world px). clutch: sat down hard, near knee up, both hands round the shin above the shoe; look: his face
  // up to you; crouch: pulled up on your arm, both feet planted; sit: back down, the bitten leg out flat, the other bent.
  const PO = {
    clutch: { hx: 330, hy: 1120, tilt: 0.3, nAnkle: [560, 1124], nKnee: -1, nFootA: 0.04, fAnkle: [606, 1152], fKnee: -1, fFootA: 0.02,
      nHand: [542, 1088], nElbow: 1, fHand: [526, 1072], fElbow: 1, headTilt: 0.16, expr: EX.pain },
    look: { hx: 330, hy: 1120, tilt: 0.24, nAnkle: [560, 1124], nKnee: -1, nFootA: 0.04, fAnkle: [606, 1152], fKnee: -1, fFootA: 0.02,
      nHand: [542, 1088], nElbow: 1, fHand: [526, 1072], fElbow: 1, headTilt: -0.1, expr: EX.panic },
    crouch: { hx: 432, hy: 968, tilt: 0.3, nAnkle: [560, 1124], nKnee: -1, nFootA: 0.04, fAnkle: [392, 1150], fKnee: -1, fFootA: 0, fFlip: 1,
      nHand: [542, 1088], nElbow: 1, fHand: [470, 1140], fElbow: 1, headTilt: -0.18, expr: EX.strain },
    sit: { hx: 330, hy: 1122, tilt: 0.04, nAnkle: [676, 1140], nKnee: -1, nFootA: -0.04, fAnkle: [470, 1150], fKnee: -1, fFootA: 0.0,
      nHand: [404, 1136], nElbow: 1, fHand: [252, 1132], fElbow: 1, headTilt: 0.04, expr: EX.worried },
  };
  // your right forearm (screen px): reaches to steady him, he wraps his hand over it and pulls, then it goes for the phone
  const R_OFF = [1200, 2000], R_REACH = [742, 990], R_PULL = [712, 948];
  const rightWrist = (t) => key(t, [[0, R_OFF], [Q.f01 - 1.0, R_OFF], [Q.f01 - 0.5, R_REACH, E.out], [Q.f01 - 0.15, [752, 1004], E.io],
    [Q.f01 + 0.8, R_PULL, E.io], [Q.ans + 0.05, R_PULL]]);
  const RIGHT = { sh: [1180, 1900], la: 640, lb: 520, bend: 1 };
  function forearm(t) {           // your right forearm: elbow and wrist (screen)
    const w = rightWrist(t), A = ik(RIGHT.sh, w, RIGHT.la, RIGHT.lb, RIGHT.bend); return A;
  }
  function friendPose(t, cm) {
    const breathe = Math.sin(t * TAU / 3.4) * 0.5 + 0.5;
    let p = key(t, [[0, PO.clutch], [1.0, PO.clutch], [1.5, PO.look, E.io], [Q.f01 - 0.3, PO.look], [Q.f01 - 0.08, { ...PO.look, tilt: 0.3, hx: 326 }, E.io],
      [Q.f01 + 0.85, PO.crouch, E.anti], [Q.ans + 0.3, PO.crouch], [Q.ans + 1.2, PO.sit, E.io]]);
    p = { ...p, breathe };
    // the near hand: on his shin, then over your forearm (a real grip), then down to the ground beside him
    const A = forearm(t), a = ang(A.mid, A.end);
    const C = toWorld(cm, polar(A.end, a + Math.PI, 70));          // a point on your sleeve, behind your hand
    const J0 = PE.joints(p), dir = ang(J0.nSh, C);
    const W = polar(C, dir + Math.PI, 34);                         // his wrist just short of it: the hand wraps over your forearm
    const reachK = E.io(span(t, Q.f01 - 0.66, Q.f01 - 0.3)), letGo = E.io(span(t, Q.ans + 0.02, Q.ans + 0.6));
    let nH = mixp(p.nHand, W, reachK); if (letGo > 0) nH = mixp(W, PO.sit.nHand, letGo);
    p.nHand = nH;
    const gripping = t >= Q.f01 - 0.3 && t < Q.ans + 0.06;
    p.nHandPose = t < Q.f01 - 0.66 ? 'grip' : gripping ? 'wrap' : 'open';
    p.nHandA = gripping ? dir + 0.15 : undefined;
    p.fHandPose = t < Q.f01 - 0.1 ? 'grip' : 'open';
    // the far foot flips to point back as he goes onto that knee (a whole-shoe swap, mid-move)
    p.fFlip = t > Q.f01 + 0.2 && t < Q.ans + 0.75 ? 1 : 0;
    // blinks
    const blinkAt = [2.9, 4.6, Q.ans + 1.7, Q.ans + 3.9];
    if (blinkAt.some((b) => t > b && t < b + 0.12)) p.expr = { ...p.expr, eye: 0.05, squeeze: 0 };
    // speech: mouth shapes on his words
    const sp = PE.speech(t, K.words('f01'));
    if (sp) p.expr = { ...p.expr, open: sp.open, wide: sp.wide, round: sp.round, teeth: 0.3, smile: -0.3 };
    return p;
  }
  // your phone in your right hand: the screen toward you, the thumb on its near edge, fingertips round its far edge
  function phoneInHand(g, c, a, t) {
    const S = PE.YOU, rot = (p) => [c[0] + p[0] * Math.cos(a) - p[1] * Math.sin(a), c[1] + p[0] * Math.sin(a) + p[1] * Math.cos(a)];
    const wrist = rot([70, 300]);
    tube(g, [add(wrist, [330, 1000]), add(wrist, [150, 460]), wrist], [300, 220, 128], S.sleeve, { line: S.cuff, lw: 4 });
    // the heel of the hand behind the phone's lower half
    g.fillStyle = S.skin; g.strokeStyle = S.shade; g.lineWidth = 4;
    g.save(); g.translate(c[0], c[1]); g.rotate(a);
    rrect(g, -20, 120, 150, 150, 60); g.fill(); g.stroke();
    g.restore();
    PE.phone(g, c, a, 1.0, 'CALLING…', t);
    g.save(); g.translate(c[0], c[1]); g.rotate(a); g.fillStyle = S.skin; g.strokeStyle = S.shade; g.lineWidth = 4;
    for (const [y, l] of [[-30, 40], [20, 44], [70, 42], [118, 36]]) { rrect(g, 84, y, l, 34, 17); g.fill(); g.stroke(); }   // fingertips round the far edge
    g.save(); g.translate(-104, 150); g.rotate(-1.45); rrect(g, -18, -20, 104, 40, 20); g.fill(); g.stroke(); g.restore();  // the thumb up the near edge, clear of the red button
    g.restore();
  }
  // the countdown: a stopwatch whose hand sweeps clockwise and eats the time that's left
  function stopwatch(g, cx, cy, r, t0, t1, t) {
    const k = span(t, t0, t1), warn = t > t1 - 3 && k < 1, done = k >= 1;
    const beat = warn ? 1 + 0.06 * Math.max(0, Math.sin((t - (t1 - 3)) * TAU)) : 1;
    g.save(); g.translate(cx, cy); g.scale(beat, beat);
    g.fillStyle = NAVY; rrect(g, -14, -r - 30, 28, 22, 6); g.fill(); rrect(g, -24, -r - 40, 48, 14, 7); g.fill();   // the crown
    g.save(); g.rotate(0.75); rrect(g, -8, -r - 20, 16, 16, 4); g.fill(); g.restore();
    g.fillStyle = NAVY; circle(g, 0, 0, r + 9); g.fill();
    g.fillStyle = done ? '#FF5A3C' : '#FFFFFF'; circle(g, 0, 0, r); g.fill();
    if (!done) {
      g.fillStyle = warn ? '#FF6B47' : YELLOW;
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r - 7, -Math.PI / 2 + TAU * k, Math.PI * 1.5); g.closePath(); g.fill();
      const ha = -Math.PI / 2 + TAU * k;
      g.strokeStyle = NAVY; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ha) * (r - 6), Math.sin(ha) * (r - 6)); g.stroke();
      g.fillStyle = NAVY; circle(g, 0, 0, 8); g.fill();
    }
    g.restore();
    boxRec(g, 'stopwatch', cx - r - 9, cy - r - 40, 2 * (r + 9), 2 * r + 49);
  }

  function trailShot(g, t) {
    const cm = trailCam(t);
    const dx = DRIFT_X(t * 0.3) * 4, dy = DRIFT_Y(t * 0.3 + 4) * 3;
    const pan = 1080 * (E.io(span(t, Q.glance0, Q.glance0 + 0.42)) - E.io(span(t, Q.glance1, Q.glance1 + 0.42)));
    // the trail and him
    g.save(); g.translate(-pan + dx, dy);
    g.save(); g.transform(cm.s, 0, 0, cm.s, 540 - cm.cx * cm.s, 960 - cm.cy * cm.s);
    WD.trailBack(g, t);
    if (t < 3.6) WD.snake(g, t);
    WD.trailFront(g, t);
    const pose = friendPose(t, cm);
    // your forearm goes under his grip: drawn before him while he holds it, after him otherwise
    const holding = t >= Q.f01 - 0.3 && t < Q.ans + 0.06;
    g.restore();
    g.save(); g.transform(cm.s, 0, 0, cm.s, 540 - cm.cx * cm.s, 960 - cm.cy * cm.s);
    const J0 = PE.joints(pose);
    g.restore();
    // the answer: as he lets go, the same hand moves onto his upper arm and eases him down, then leaves for the phone
    const on = toScreen(cm, mixp(J0.nSh, J0.nArm.mid, 0.55));
    let rw = rightWrist(t), rp = t < Q.f01 - 0.5 ? 'reach' : 'open', ra = t < Q.f01 - 0.5 ? undefined : -2.35, drop = 0;
    if (t > Q.ans + 0.05) {
      const toArm = E.io(span(t, Q.ans + 0.05, Q.ans + 0.4));
      drop = E.in(span(t, Q.ans + 0.85, Q.ans + 1.1)) * 1300;
      rw = mixp(R_PULL, on, toArm); ra = lerp(-2.35, -2.55, toArm);
    }
    const drawRight = () => { if (drop < 1290 && rw[1] < 1980) PE.povArm(g, 'R', add(rw, [0, drop]), rp, { s: 205, ...RIGHT, sh: add(RIGHT.sh, [0, drop]), la: 670, handA: ra }); };
    if (holding) drawRight();
    g.save(); g.transform(cm.s, 0, 0, cm.s, 540 - cm.cx * cm.s, 960 - cm.cy * cm.s);
    const J = PE.friend(g, t, pose, { bite: true });
    g.restore();
    if (!holding) drawRight();
    if (t > Q.ans) {
      const pk = E.out(span(t, Q.ans + 0.95, Q.ans + 1.3));
      if (pk > 0) phoneInHand(g, [lerp(900, 750, pk), lerp(2350, 1010, pk)], lerp(0.25, -0.1, pk), t);
    }
    g.restore();
    // the valley glance
    if (pan > 1) {
      g.save(); g.translate(1080 - pan + dx, dy); WD.valley(g, t);
      const lk = span(t, Q.glance0 + 0.35, Q.glance0 + 0.6) * (1 - span(t, Q.glance1 - 0.12, Q.glance1 + 0.02));
      if (lk > 0) {
        g.save(); g.globalAlpha *= lk;
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.setLineDash([14, 12]);
        g.beginPath(); g.moveTo(800, 1140); g.lineTo(700, 1030); g.stroke(); g.setLineDash([]);
        outlined(g, 'THE CAR:', 300, 920, 76, '#FFFFFF');
        outlined(g, 'A HALF-HOUR WALK', 300, 1006, 84, YELLOW);
        g.restore();
      }
      g.restore();
    }
    return { cm, J };
  }

  // the trail's overlays: the line, the chips, the stopwatch, his bubble, the answer
  function trailOverlay(g, t, J, cm) {
    // the line, until he starts to speak
    const tOut = E.io(span(t, Q.f01 - 0.3, Q.f01 + 0.05));
    if (tOut < 1) {
      g.save(); g.globalAlpha *= 1 - tOut;
      const s1 = fitSize(g, 'YOUR FRIEND', 104, 520), s2 = fitSize(g, 'JUST GOT BITTEN.', 128, 700);
      outlined(g, 'YOUR FRIEND', 80, 392, s1, '#FFFFFF');
      outlined(g, 'JUST GOT BITTEN.', 80, 392 + s2 * 0.98, s2, YELLOW);
      outlined(g, 'WHAT DO YOU DO?', 80, 392 + s2 * 0.98 + 82, 66, '#FFFFFF');
      g.restore();
    }
    // the stopwatch: 0 → the pick
    if (t < Q.ring + 0.45) stopwatch(g, 862, 380, 58, 0, Q.ring, t);
    // the chips
    const out = E.io(span(t, Q.leg - 0.4, Q.leg - 0.08));
    if (out < 1) {
      const labels = ['SUCK OUT THE VENOM', 'KEEP HIM STILL', 'TIE IT TIGHT'];
      for (let i = 0; i < 3; i++) {
        const y = 1262 + i * 90, ans = t >= Q.ans, right = i === 1;
        const lit = !ans && t >= Q.chip[i] - 0.06 && t < (i < 2 ? Q.chip[i + 1] - 0.06 : Q.chipOff);
        const k = ans ? E.out(span(t, Q.ans, Q.ans + 0.22)) : 0;
        let bg = 'rgba(18,26,44,0.93)', fg = '#FFFFFF', icon = null, sc = 1;
        if (lit) { bg = YELLOW; fg = NAVY; sc = 1 + 0.06 * (1 - span(t, Q.chip[i] - 0.06, Q.chip[i] + 0.25)); }
        if (ans) { bg = right ? mixc('#121A2C', GREEN, k) : mixc('#121A2C', GREY, k); icon = right ? 'tick' : 'x'; sc = right ? 1 + 0.07 * Math.sin(Math.PI * span(t, Q.ans, Q.ans + 0.35)) : 1; }
        pill(g, labels[i], 80, y, { size: 50, h: 76, bg, fg, icon, scale: sc, alpha: (1 - out) * (ans && !right ? lerp(1, 0.8, k) : 1) });
      }
    }
    // his bubble: each line on its own first word, the tail to his mouth
    const ws = K.words('f01');
    if (t >= Math.max(ws[0].t0 - 0.05, Q.f01 + 0.07) && t < Q.glance0 + 0.15) {
      const hc = toScreen(cm, J.headC), mouth = toScreen(cm, add(J.headC, [30, 40])), a = 1 - span(t, Q.glance0 - 0.12, Q.glance0 + 0.12);
      const l2 = t >= ws[3].t0 - 0.05;
      const bw = 590, bh = l2 ? 176 : 98, bx = 80, by = 300;
      g.save(); g.globalAlpha *= a;
      g.shadowColor = 'rgba(10,20,40,0.25)'; g.shadowBlur = 14; g.shadowOffsetY = 4;
      g.fillStyle = '#FFFFFF'; rrect(g, bx, by, bw, bh, 30); g.fill();
      const tx = bx + bw - 150, tip = polar(mouth, ang(mouth, [tx + 32, by + bh]), 95);   // the tail ends short of his face
      g.beginPath(); g.moveTo(tx, by + bh - 4); g.lineTo(tip[0], tip[1]); g.lineTo(tx + 64, by + bh - 4); g.closePath(); g.fill();
      g.shadowColor = 'transparent';
      boxRec(g, 'bubble', bx, by, bw, bh);
      txt(g, 'HELP ME UP.', bx + 34, by + 74, { size: 58, color: NAVY });
      if (l2) txt(g, "I'LL WALK TO THE CAR.", bx + 34, by + 150, { size: 58, color: NAVY });
      g.restore();
    }
    // the answer's second half
    if (t >= Q.call) {
      const a = 1 - span(t, Q.leg - 0.4, Q.leg - 0.08);
      g.save(); g.globalAlpha *= a;
      const k = pop(t, Q.call);
      g.translate(80, 392); g.scale(lerp(0.92, 1, k), lerp(0.92, 1, k)); g.translate(-80, -392);
      outlined(g, 'CALL FOR HELP', 80, 392, 104, '#FFFFFF');
      g.restore();
    }
  }

  // ---------------------------------------------------------------- the leg (his lower leg, flat on the trail)
  const CAML = { s: 2.6, cx: 655, cy: 1100 };
  function legShot(g, t, o = {}) {
    const cm = CAML, dx = DRIFT_X(t * 0.25) * 3, dy = DRIFT_Y(t * 0.25 + 2) * 2;
    g.save(); g.translate(dx, dy); g.transform(cm.s, 0, 0, cm.s, 540 - cm.cx * cm.s, 960 - cm.cy * cm.s);
    WD.trailBack(g, t);
    const p = { ...PO.sit, breathe: Math.sin(t * TAU / 3.4) * 0.5 + 0.5, nHandPose: 'open', fHandPose: 'open' };
    const J = PE.friend(g, t, p, { bite: true, noFarLeg: true, noFarArm: true });
    g.restore();
    return { J, cm, dx, dy };
  }
  function shoeCenter(J, cm, dx, dy) {
    const a = J.nLeg.end, s = toScreen(cm, [a[0] + 52, a[1] - 4]);
    return [s[0] + dx, s[1] + dy];
  }

  // ---------------------------------------------------------------- the what-ifs (diagrams: clean, clinical, no gore)
  function paper(g) {
    g.fillStyle = PAPER; g.fillRect(0, 0, 1080, 1920);
    const rg = g.createRadialGradient(540, 960, 260, 540, 960, 1150);
    rg.addColorStop(0, 'rgba(255,255,255,0.6)'); rg.addColorStop(1, 'rgba(220,190,150,0.35)');
    g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
    g.strokeStyle = 'rgba(180,150,110,0.12)'; g.lineWidth = 2;
    for (let x = 60; x < 1080; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1920); g.stroke(); }
    for (let y = 40; y < 1920; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
  }
  const SK = PE.SKIN, SKD = PE.SKIN_D;
  // a lower leg seen side-on, from the shorts down, for the diagrams: returns its joints
  function diagramLeg(g, hip, knee, ankle, footA, o = {}) {
    const calf = o.calf || 0;
    // the calf on the back of the shin, then the leg over it (one outlined shape), then the shorts at the top
    const ca = ang(knee, ankle), back = ca + Math.PI / 2 * (o.backSign || 1);
    const cc = polar(mixp(knee, ankle, 0.3), back, 26 + calf * 14);
    g.fillStyle = SK; ellipse(g, cc[0], cc[1], 96, 44 + calf * 14, ca); g.fill(); g.strokeStyle = PE.LINE; g.lineWidth = 4; g.stroke();
    tube(g, [hip, knee, mixp(knee, ankle, 0.5), ankle], [118, 104, 92, 66], SK, { line: PE.LINE, lw: 4 });
    g.fillStyle = SK; ellipse(g, cc[0] - Math.cos(back) * 10, cc[1] - Math.sin(back) * 10, 84, 36 + calf * 12, ca); g.fill();
    tube(g, [polar(hip, ang(hip, knee) + Math.PI, 30), mixp(hip, knee, 0.25)], [148, 140], PE.SHORTS, { line: '#7E6A3E', lw: 4 });
    // the shoe
    g.save(); g.translate(ankle[0], ankle[1] + 6); g.rotate(footA); PE.shoe(g, 1.55, o.shoe || {}); g.restore();
    return { hip, knee, ankle, ca };
  }
  // a channel point: f in [0, 1] runs ankle → knee, (1, 2] knee → hip; off ∈ [-1, 1] across the limb
  function along(Lg, f, off, w) {
    const [a, b] = f <= 1 ? [Lg.ankle, Lg.knee] : [Lg.knee, Lg.hip];
    const k = f <= 1 ? f : f - 1, p = mixp(a, b, k), ax = ang(a, b) + Math.PI / 2;
    return polar(p, ax, off * w);
  }
  function channels(g, Lg) {
    g.strokeStyle = 'rgba(255,244,196,0.95)'; g.lineWidth = 7; g.lineCap = 'round';
    for (const off of [-0.55, 0, 0.55]) {
      g.beginPath();
      for (let i = 0; i <= 40; i++) { const p = along(Lg, 0.05 + i * 1.75 / 40, off, i < 20 ? 30 : 38); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }
      g.stroke();
    }
  }
  function speck(g, p, r = 9) {
    g.fillStyle = '#1F6B1A'; circle(g, p[0], p[1], r + 2.5); g.fill();
    g.fillStyle = '#5BE04A'; circle(g, p[0], p[1], r); g.fill();
  }
  const SPECKS = (() => { const r = rng(31); return Array.from({ length: 12 }, () => [0.06 + r() * 0.14, r() * 2 - 1, r()]); })();

  // IF HE WALKS TO THE CAR: the leg steps in place; each push-off squeezes the calf and the specks jump up the channels
  function walkShot(g, t) {
    paper(g);
    const T = 1.0, t0 = Q.pump - 0.25, u = Math.max(0, t - t0) / T, ph = u % 1, n = Math.floor(u);
    const hip = [470, 560 - Math.abs(Math.sin(Math.PI * ph)) * 10];
    const foot = ph < 0.6 ? [lerp(700, 330, ph / 0.6), 1200] : [lerp(330, 700, E.sine((ph - 0.6) / 0.4)), 1200 - Math.sin(Math.PI * (ph - 0.6) / 0.4) * 70];
    const pushK = Math.max(0, Math.sin(Math.PI * clamp((ph - 0.32) / 0.3)));
    const footA = ph < 0.6 ? -0.42 * Math.max(0, (ph - 0.38) / 0.22) * (ph > 0.38 ? 1 : 0) : lerp(-0.2, 0.1, (ph - 0.6) / 0.4);
    const legIK = ik(hip, [foot[0] - 40, foot[1] - 70], 330, 330, -1);
    const knee = legIK.mid, ankle = legIK.end;
    g.save();
    // the ground: dashes slide back under the planted foot, so the leg reads as walking
    const slide = (n + Math.min(ph, 0.6) / 0.6) * 370;
    g.strokeStyle = 'rgba(120,90,60,0.45)'; g.lineWidth = 7; g.lineCap = 'round';
    for (let i = -1; i < 9; i++) { const x = 140 + ((i * 110 - slide) % 880 + 880) % 880; g.beginPath(); g.moveTo(x, 1236); g.lineTo(Math.min(x + 60, 940), 1236); g.stroke(); }
    const Lg = diagramLeg(g, hip, knee, ankle, footA, { calf: pushK });
    // the cut-away: a lighter inside, the channels and the specks
    g.globalAlpha = 0.55; tube(g, [mixp(hip, knee, 0.25), knee, ankle], [62, 54, 34], '#FBE3CF'); g.globalAlpha = 1;
    channels(g, Lg);
    // the bite (two marks) at the ankle
    for (const k of [-1, 1]) { const p = along(Lg, 0.09, k * 0.32, 30); g.fillStyle = '#8E1B1B'; circle(g, p[0], p[1], 6); g.fill(); }
    // the specks: every push-off moves them a step up
    let climbed = 0; for (let i = 0; i <= n + 1; i++) climbed += E.out(span(t, t0 + i * T + 0.45, t0 + i * T + 0.72));
    for (const [f0, off, j] of SPECKS) speck(g, along(Lg, Math.min(2.2, f0 + climbed * 0.3 * (0.85 + j * 0.3)), off * 0.6, 30), 10);
    // arrows on the calf as it squeezes
    if (pushK > 0.2) {
      const c = polar(mixp(knee, ankle, 0.32), Lg.ca + Math.PI / 2, 70);
      g.strokeStyle = `rgba(232,65,44,${pushK})`; g.lineWidth = 8; g.lineCap = 'round';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(c[0] + s * 40, c[1] + 40); g.lineTo(c[0] + s * 12, c[1] + 12); g.stroke(); }
    }
    g.restore();
    header(g, 'IF HE WALKS TO THE CAR', 380);
    captionBar(g, 'EVERY STEP PUMPS IT UP', 1380, t, Q.every - 0.1);
  }

  // IF YOU SUCK IT: a slice through the skin at the bite; almost nothing comes up, germs go in
  const BLOBS = (() => { const r = rng(17); return Array.from({ length: 30 }, () => [lerp(330, 760, r()), lerp(790, 1110, Math.pow(r(), 0.8)), 14 + r() * 22]); })();
  const GERMS = (() => { const r = rng(23); return Array.from({ length: 9 }, () => [r() * 2 - 1, r(), r()]); })();
  function suckShot(g, t) {
    paper(g);
    const X0 = 150, X1 = 930, Y0 = 660, Y1 = 1200;
    g.save();
    rrect(g, X0, Y0, X1 - X0, Y1 - Y0, 26); g.clip();
    g.fillStyle = '#D9675B'; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);                       // muscle
    g.strokeStyle = 'rgba(160,60,50,0.5)'; g.lineWidth = 4;
    for (let y = 930; y < Y1; y += 34) { g.beginPath(); g.moveTo(X0, y); g.bezierCurveTo(400, y - 12, 700, y + 12, X1, y); g.stroke(); }
    g.fillStyle = '#F7D98F'; g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X1, Y0);           // fat
    for (let x = X1; x >= X0; x -= 30) g.lineTo(x, 905 + Math.sin(x * 0.03) * 12); g.closePath(); g.fill();
    g.fillStyle = SK; g.fillRect(X0, Y0, X1 - X0, 64);                                     // skin
    g.fillStyle = SKD; g.fillRect(X0, Y0 + 56, X1 - X0, 8);
    // the venom, spread deep (it's already in the tissue, not sitting in the holes)
    for (const [x, y, r] of BLOBS) { g.fillStyle = 'rgba(80,205,60,0.6)'; circle(g, x, y, r); g.fill(); }
    // two punctures
    for (const x of [500, 580]) { g.fillStyle = '#5A1414'; g.beginPath(); g.moveTo(x - 7, Y0); g.lineTo(x + 7, Y0); g.lineTo(x + 2, Y0 + 110); g.lineTo(x - 2, Y0 + 110); g.closePath(); g.fill(); }
    g.restore();
    g.strokeStyle = 'rgba(90,70,50,0.5)'; g.lineWidth = 4; rrect(g, X0, Y0, X1 - X0, Y1 - Y0, 26); g.stroke();
    // the suction above the skin: a clear cup and an arrow pulling up
    const k = span(t, Q.suck + 0.2, Q.suck + 1.6);
    g.fillStyle = 'rgba(200,225,240,0.55)'; g.strokeStyle = '#7A93A8'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(420, Y0 + 2); g.bezierCurveTo(420, 470, 660, 470, 660, Y0 + 2); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = NAVY; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(540, 520); g.lineTo(540, 440); g.moveTo(510, 470); g.lineTo(540, 440); g.lineTo(570, 470); g.stroke();
    // one tiny drop comes up
    speck(g, [540, lerp(Y0 + 30, 560, E.io(k))], 7);
    // germs drift in through the holes
    const gk = span(t, Q.almost + 0.3, Q.almost + 1.6);
    for (const [ox, d, j] of GERMS) {
      const kk = clamp(gk * 1.4 - d * 0.4), x = lerp(540 + ox * 120, ox < 0 ? 500 : 580, kk), y = lerp(560 + j * 60, Y0 + 90 + j * 40, kk);
      if (gk <= 0) continue;
      g.fillStyle = '#7B4FC8'; circle(g, x, y, 9); g.fill();
      g.strokeStyle = '#7B4FC8'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 2; g.beginPath(); g.moveTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.lineTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15); g.stroke(); }
    }
    header(g, 'IF YOU SUCK IT', 380);
    captionBar(g, 'ALMOST NONE COMES OUT', 1340, t, Q.almost - 0.1);
    captionBar(g, 'GERMS GO IN', 1440, t, Q.almost + 0.2, { size: 60 });
  }

  // IF YOU TIE IT: the cord starves the leg below it; untied, the venom rushes in at once
  function tieShot(g, t) {
    paper(g);
    const hip = [450, 560], knee = [560, 880], ankle = [520, 1170];
    g.save();
    g.strokeStyle = 'rgba(120,90,60,0.4)'; g.lineWidth = 6; g.beginPath(); g.moveTo(140, 1236); g.lineTo(940, 1236); g.stroke();
    const grey = E.io(span(t, Q.tie + 0.3, Q.tie + 1.6));
    const Lg = diagramLeg(g, hip, knee, ankle, 0.0, {});
    const cordF = 0.72, cord = along(Lg, cordF, 0, 0), ca = Lg.ca;
    // the leg below the cord greys (no wound: just colour)
    g.save(); g.beginPath();
    const perp = ca + Math.PI / 2;
    const c1 = polar(cord, perp, 140), c2 = polar(cord, perp + Math.PI, 140);
    g.moveTo(c1[0], c1[1]); g.lineTo(c2[0], c2[1]); g.lineTo(c2[0] - 40, 1300); g.lineTo(c1[0] + 300, 1300); g.closePath(); g.clip();
    g.globalAlpha = grey * 0.78; tube(g, [mixp(knee, ankle, 0.2), ankle], [104, 66], '#7F8C9C');
    g.globalAlpha = grey * 0.5; g.save(); g.translate(ankle[0], ankle[1] + 6); PE.shoe(g, 1.55, {}); g.restore();
    g.restore();
    g.globalAlpha = 0.5; tube(g, [mixp(hip, knee, 0.25), knee, ankle], [62, 54, 34], '#FBE3CF'); g.globalAlpha = 1;
    channels(g, Lg);
    // the cord, until it's untied: the hand's pull loosens it, and it drops once the hand lets go
    const pull = E.io(span(t, Q.then - 0.05, Q.then + 0.45)), untie = pull, fall = E.in(span(t, Q.then + 0.48, Q.then + 0.9));
    if (fall < 1) {
      g.save(); g.translate(cord[0] + fall * 30, cord[1] + E.in(fall) * 260); g.rotate(ca - Math.PI / 2 + fall * 0.6);
      g.globalAlpha = 1 - fall * 0.6;
      g.fillStyle = '#8A5A2B'; rrect(g, -70 - untie * 14, -13, 140 + untie * 28, 26, 13); g.fill();
      g.strokeStyle = '#5E3B19'; g.lineWidth = 3; for (let x = -60; x < 70; x += 16) { g.beginPath(); g.moveTo(x, -12); g.lineTo(x + 10, 12); g.stroke(); }
      g.fillStyle = '#7A4E24'; circle(g, 74 + untie * 16, 0, 18); g.fill();                    // the knot
      g.strokeStyle = '#8A5A2B'; g.lineWidth = 12; g.lineCap = 'round';
      g.beginPath(); g.moveTo(88 + untie * 16, 4); g.quadraticCurveTo(120, 40 + untie * 30, 110 + untie * 40, 80 + untie * 40); g.stroke();
      g.restore();
    }
    // the specks: pressed below the cord, then rushing up when it comes off
    const rush = span(t, Q.rush - 0.05, Q.rush + 0.7);
    for (const [f0, off, j] of SPECKS) {
      const fBelow = lerp(0.32, cordF - 0.05, (f0 - 0.06) / 0.14);
      const f = fBelow + E.in(clamp(rush * 1.3 - j * 0.3)) * (2.3 - fBelow);
      const p = along(Lg, Math.min(2.25, f), off * 0.6, 30);
      if (rush > 0.05 && f > cordF) {
        const tail = along(Lg, Math.max(cordF, f - 0.18), off * 0.6, 30);
        g.strokeStyle = 'rgba(91,224,74,0.55)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(tail[0], tail[1]); g.lineTo(p[0], p[1]); g.stroke();
      }
      speck(g, p, 10);
    }
    // your hand comes in, pinches the cord's loose end and pulls it out of the knot (key poses: reach, pinch, pull, let go)
    const knot = polar(cord, ca - Math.PI / 2, 74), start = polar(knot, 0, 120);
    const hk = key(t, [[0, [1180, 760]], [Q.then - 0.45, [1180, 760]], [Q.then - 0.05, start, E.out], [Q.then + 0.45, [900, 650], E.io], [Q.then + 1.0, [1220, 600], E.in]]);
    if (hk[0] < 1170) {
      const a = ang([1400, 980], hk), tipP = polar(hk, a, 175 * 0.78);
      // while held, the cord's end runs from the knot to the pinch
      if (t > Q.then - 0.05 && t < Q.then + 0.48) {
        g.strokeStyle = '#8A5A2B'; g.lineWidth = 12; g.lineCap = 'round';
        g.beginPath(); g.moveTo(knot[0], knot[1]); g.quadraticCurveTo((knot[0] + tipP[0]) / 2, Math.max(knot[1], tipP[1]) + 30 * (1 - pull), tipP[0], tipP[1]); g.stroke();
      }
      tube(g, [[1500, 1040], [1300, 900], polar(hk, a + Math.PI, 40)], [190, 170, 120], PE.YOU.sleeve);
      hand(g, hk, a, 175, t < Q.then - 0.05 ? 'open' : t < Q.then + 0.48 ? 'pinch' : 'open', PE.YOU.skin, PE.YOU.shade, -1);
    }
    g.restore();
    header(g, 'IF YOU TIE IT', 380);
    if (t < Q.rush - 0.05) captionBar(g, 'CAN COST THE LEG', 1380, t, Q.tie + 0.9);
    else captionBar(g, 'UNTIED, IT RUSHES IN', 1380, t, Q.rush - 0.05);
  }

  // ---------------------------------------------------------------- IF IT STAYS ON: the foot swells inside the laced shoe
  function swellShot(g, t) {
    paper(g);
    const sw = E.io(span(t, Q.swellW - 0.2, Q.squeeze + 0.5));
    const ankle = [400, 1080], knee = [428, 660], sc = 3.0;
    g.strokeStyle = 'rgba(120,90,60,0.4)'; g.lineWidth = 6; g.beginPath(); g.moveTo(140, 1186); g.lineTo(940, 1186); g.stroke();
    // the shin from just below the knee (shorts above, cut by the frame of the diagram), puffing above the collar as it swells
    tube(g, [knee, mixp(knee, ankle, 0.55), mixp(knee, ankle, 0.85), ankle], [176, 168 + sw * 24, 150 + sw * 90, 128 + sw * 110], PE.SKIN, { line: PE.LINE, lw: 5 });
    tube(g, [[436, 560], [432, 630]], [214, 206], PE.SHORTS, { line: '#7E6A3E', lw: 5 });
    for (const k of [-1, 1]) { g.fillStyle = 'rgba(230,110,110,0.45)'; circle(g, 392 + k * 20, 880, 15); g.fill(); g.fillStyle = '#8E1B1B'; circle(g, 392 + k * 20, 880, 6.5); g.fill(); }
    g.save(); g.translate(ankle[0], ankle[1] + 16); PE.shoe(g, sc, { swell: sw * 1.6 }); g.restore();
    header(g, 'IF IT STAYS ON', 380);
    captionBar(g, 'THE FOOT CAN SWELL FAST', 1380, t, Q.swellW - 0.1);
  }

  // ---------------------------------------------------------------- TAKE IT OFF NOW: your hands, his leg still
  function offShot(g, t) {
    const dx = DRIFT_X(t * 0.25 + 3) * 3;
    g.save(); g.translate(dx, 0);
    g.fillStyle = '#E3B878'; g.fillRect(-20, 0, 1120, 1920);
    const r = rng(41); for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? 'rgba(190,140,80,0.35)' : 'rgba(170,120,70,0.3)'; ellipse(g, r() * 1080, r() * 1920, 6 + r() * 14, 4 + r() * 8); g.fill(); }
    const ankle = [430, 1230], sc = 2.8;
    // his leg, lying still along the trail (the knee and shorts off to the left)
    tube(g, [[-160, 1105], [150, 1160], ankle], [200, 186, 128], PE.SKIN, { line: PE.LINE, lw: 5 });
    tube(g, [[-320, 1072], [-130, 1100]], [250, 236], PE.SHORTS, { line: '#7E6A3E', lw: 5 });
    for (const k of [-1, 1]) { g.fillStyle = 'rgba(230,110,110,0.45)'; circle(g, 360 + k * 15, 1170, 14); g.fill(); g.fillStyle = '#8E1B1B'; circle(g, 360 + k * 15, 1170, 6.5); g.fill(); }
    // the shoe: the bow pulled, the laces loosened, then eased off toward you
    const t0 = Q.off + 0.12;
    const bow = 1 - E.io(span(t, t0 + 0.15, t0 + 0.45)), slack = E.io(span(t, t0 + 0.45, t0 + 0.75)), off = E.io(span(t, t0 + 0.8, t0 + 1.35));
    g.save(); g.translate(ankle[0], ankle[1] + 10);
    PE.foot(g, sc);
    g.translate(off * 110, off * 200); g.rotate(off * 0.12);                      // off toward you and down, inside x 950
    PE.shoe(g, sc, { bow, slack });
    g.restore();
    // your left hand steadies his heel; your right pulls the bow, loosens the laces, then draws the shoe off toward you
    const heel = [ankle[0] - 62 + off * 110, ankle[1] + 40 + off * 200];
    const lw = key(t, [[0, [-150, 2150]], [Q.off - 0.08, [-150, 2150]], [t0 + 0.2, [ankle[0] - 120, ankle[1] + 70], E.out], [t0 + 0.8, [ankle[0] - 120, ankle[1] + 70]], [t0 + 1.35, add(heel, [-40, 40]), E.io]]);
    PE.povArm(g, 'L', lw, 'grip', { s: 230, sh: [0, 2100], la: 640, lb: 520, bend: -1, handA: -0.35 });
    const bowP = [ankle[0] + 18 * sc, ankle[1] - 46 * sc];
    const rw = key(t, [[0, [1250, 2150]], [Q.off - 0.08, [1250, 2150]], [t0 + 0.1, add(bowP, [70, 70]), E.out], [t0 + 0.4, add(bowP, [210, -30]), E.anti],
      [t0 + 0.55, add(bowP, [100, 50]), E.io], [t0 + 0.72, add(bowP, [150, -10]), E.io], [t0 + 0.82, [ankle[0] + 260, ankle[1] + 10], E.io], [t0 + 1.35, [ankle[0] + 370, ankle[1] + 210], E.io]]);
    PE.povArm(g, 'R', rw, t < t0 + 0.8 ? 'pinch' : 'grip', { s: 230, sh: [1080, 2120], la: 680, lb: 560, bend: 1, handA: t < t0 + 0.8 ? -2.3 : -2.7 });
    g.restore();
    if (t > Q.off + 0.1) {
      const k = pop(t, Q.off + 0.1);
      g.save(); g.translate(80, 400); g.scale(lerp(0.92, 1, k), lerp(0.92, 1, k)); g.translate(-80, -400);
      outlined(g, 'TAKE IT OFF NOW', 80, 400, 108, '#FFFFFF');
      g.restore();
    }
  }

  // ---------------------------------------------------------------- CARRIED, NOT WALKED: the stretcher going down
  function sideSlope(g, t, u) {
    WD.sky(g, 820);
    WD.cloud(g, 700, 360, 0.8);
    WD.ridge(g, 760, [[16, 0.004, 1.2 + u * 0.002], [8, 0.012, 3]], WD.COL.far);
    WD.ridge(g, 860, [[22, 0.003, 0.4 + u * 0.004]], WD.COL.farD);
    // the far switchback below us, with the cameo on it (tiny and soft)
    g.fillStyle = WD.COL.mid; g.fillRect(-100, 900, 1300, 1100);
    g.strokeStyle = WD.COL.dirtL; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-60, 1000); g.bezierCurveTo(300, 980, 650, 1020, 1140, 990); g.stroke();
    PE.cameo(g, 150 - u * 18, 996, 0.5, t);
    // our trail (we walk along it, so the ground slides by)
    g.fillStyle = WD.COL.meadow; g.fillRect(-100, 1060, 1300, 900);
    g.fillStyle = WD.COL.dirt; g.fillRect(-100, 1380, 1300, 300);
    g.fillStyle = WD.COL.dirtD; g.fillRect(-100, 1376, 1300, 8);
    const r = rng(13);
    for (let i = 0; i < 26; i++) { const x0 = r() * 1400, y = 1400 + r() * 260, x = ((x0 - u * 330) % 1400 + 1400) % 1400 - 160; g.fillStyle = r() < 0.5 ? WD.COL.pebble : '#B8884F'; ellipse(g, x, y, 6 + r() * 8, 4 + r() * 4); g.fill(); }
    for (let i = 0; i < 16; i++) { const x0 = r() * 1400, x = ((x0 - u * 330) % 1400 + 1400) % 1400 - 160; WD.grassTuft(g, x, 1376, 1.5, Math.sin(t * 1.5 + i) * 0.7, i % 2 ? WD.COL.grass : WD.COL.grassL); }
  }
  function carryShot(g, t) {
    const u = t - Q.carry, ph = u * 1.05;
    sideSlope(g, t, u);
    const ground = 1490, S = 1.1;
    const bob = Math.sin(ph * TAU * 2) * 4;
    const yb = 1140 + bob;
    PE.walker(g, 220, ground, ph + 0.5, { s: S, grip: [300 - 220, yb + 14], elbow: 1 });
    g.fillStyle = '#5F6A75'; g.fillRect(290, yb + 8, 480, 13);
    g.fillStyle = '#E8542A'; rrect(g, 320, yb - 26, 420, 38, 15); g.fill(); g.strokeStyle = '#B23C1A'; g.lineWidth = 3; g.stroke();
    // him, lying on his back, head to the back, the bitten foot (shoe off) nearest the front
    const lying = { hx: 540, hy: yb - 52, tilt: -Math.PI / 2, nAnkle: [880, yb - 60], nKnee: -1, nFootA: -1.35, fAnkle: [876, yb - 68], fKnee: -1, fFootA: -1.35,
      nHand: [580, yb - 34], nElbow: -1, fHand: [580, yb - 44], fElbow: -1, headTilt: -1.0, breathe: Math.sin(t * 2) * 0.5 + 0.5,
      expr: { brow: 0.3, eye: 0.95, squeeze: 0, open: 0, wide: 0.5, smile: 0.15, teeth: 0, look: [0.4, 0.4] }, nHandPose: 'open', fHandPose: 'open' };
    g.save(); g.translate(540, yb - 52); g.scale(0.62, 0.62); g.translate(-540, -(yb - 52));
    PE.friend(g, t, lying, { shoeOff: 1 });
    g.restore();
    PE.walker(g, 820, ground, ph, { s: S, grip: [760 - 820, yb + 14], elbow: 1 });
    // your hand, carrying his red shoe by its heel (a step's sway)
    const sw = Math.sin(ph * TAU) * 14;
    const wr = [560 + sw, 1470 + Math.abs(Math.sin(ph * TAU)) * 8];
    g.save(); g.translate(wr[0] - 64, wr[1] + 12); g.rotate(-0.12 + sw * 0.004); PE.shoe(g, 1.55, { bow: 0, slack: 1 }); g.restore();
    PE.povArm(g, 'R', wr, 'grip', { s: 210, sh: [1150, 2250], la: 640, lb: 520, bend: 1, handA: -2.6 });
    if (t > Q.carried - 0.05) {
      const k = pop(t, Q.carried - 0.05);
      g.save(); g.translate(80, 400); g.scale(lerp(0.92, 1, k), lerp(0.92, 1, k)); g.translate(-80, -400);
      outlined(g, 'CARRIED, NOT WALKED', 80, 400, 100, '#FFFFFF');
      g.restore();
    }
  }

  // ---------------------------------------------------------------- 3 DAYS LATER
  // A: he walks out of the hospital doors in profile, smiling, one foot in a slipper, the other shoe in his hand.
  // B: close on that foot: he sets the shoe down beside it, and it's plainly too small for it now.
  function walkOutPose(u, x0, ground) {
    const T = 1.15, v = 150 / (0.6 * T), stop = 1.25;
    const uu = Math.min(u, stop), hipX = x0 + v * uu;
    const settle = E.io(span(u, stop - 0.05, stop + 0.3));
    const legAt = (phase) => {
      const k = ((phase % 1) + 1) % 1;
      if (k < 0.6) return [lerp(75, -75, k / 0.6), 0];
      const q = (k - 0.6) / 0.4; return [lerp(-75, 75, E.sine(q)), -Math.sin(Math.PI * q) * 40];
    };
    const ph = uu / T;
    let nF = legAt(ph), fF = legAt(ph + 0.5);
    nF = mixp(nF, [24, 0], settle); fF = mixp(fF, [-30, 0], settle);
    const bob = -Math.abs(Math.sin(ph * Math.PI * 2)) * 8 * (1 - settle);
    const hip = [hipX, ground - 338 + bob];
    const swing = Math.sin(ph * TAU) * 40 * (1 - settle);
    return { hx: hip[0], hy: hip[1], tilt: 0.04, nAnkle: [hipX + nF[0], ground + nF[1] - 8], nKnee: -1, nFootA: 0, fAnkle: [hipX + fF[0], ground + fF[1] - 8], fKnee: -1, fFootA: 0,
      nHand: [hipX + 150, hip[1] - 120 + Math.sin(ph * TAU * 2) * 6], nElbow: 1, fHand: [hipX - 20 + swing, hip[1] + 205], fElbow: 1, headTilt: -0.08, breathe: 0.5,
      expr: { brow: -0.1, eye: 0.25, squeeze: 0, open: 0.4, wide: 1, round: 0, smile: 1, teeth: 1, look: [-0.5, 0] }, nHandPose: 'grip', fHandPose: 'open' };
  }
  function epilogue(g, t) {
    const u = t - Q.epi, B = 1.55;
    if (u < B) {
      WD.hospital(g, t, span(u, -0.2, 0.25));
      const ground = 1460, p = walkOutPose(u, 250, ground);
      g.save(); g.translate(300, ground); g.scale(1.3, 1.3); g.translate(-300, -ground);
      const J = PE.friend(g, t, p, { slipper: true });
      // the other shoe, carried by its collar in his near hand
      g.save(); g.translate(J.nArm.end[0] + 26, J.nArm.end[1] + 10); g.rotate(-0.5); PE.shoe(g, 0.86, { bow: 0, slack: 1 }); g.restore();
      hand(g, J.nArm.end, ang(J.nArm.mid, J.nArm.end), 86, 'grip', PE.SKIN, PE.LINE, 1);
      g.restore();
    } else {
      // close on the bandaged foot in its slipper; his hand sets the red shoe down beside it
      g.fillStyle = '#D7CFC1'; g.fillRect(0, 0, 1080, 1920);
      g.strokeStyle = 'rgba(150,140,125,0.35)'; g.lineWidth = 4;
      for (const y of [520, 900, 1330]) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
      for (const x of [180, 600, 1000]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 60, 1920); g.stroke(); }
      const k = E.land(span(u, B + 0.05, B + 0.5));
      g.save(); g.translate(270, 1250); g.scale(3.2, 3.2);
      tube(g, [[-8, -480], [-3, -150], [0, -12]], [66, 60, 52], PE.SKIN, { line: PE.LINE, lw: 2 });
      PE.slipperFoot(g, 1, 1.7);
      g.restore();
      // the shoe set down beside it: its sole on the ground, plainly too small for that foot now
      const sp = [680, lerp(860, 1290, k)];                                         // its toe stays inside x 950
      g.save(); g.translate(sp[0], sp[1]); PE.shoe(g, 1.9, { bow: 0, slack: 1 }); g.restore();
      // his hand, in from the top with its teal sleeve, lets go once the shoe is down
      const hy = lerp(sp[1] - 130, sp[1] - 260, E.io(span(u, B + 0.75, B + 1.2)));
      const hw = [sp[0] + 10, hy];
      tube(g, [[1110, -140], [hw[0] + 170, hw[1] - 330], hw], [124, 110, 92], PE.SKIN, { line: PE.LINE, lw: 5 });
      tube(g, [[1180, -260], [1100, -60]], [230, 210], PE.SHIRT, { line: '#0E6A63', lw: 5 });
      hand(g, hw, ang([hw[0] + 170, hw[1] - 330], hw), 140, u < B + 0.75 ? 'grip' : 'open', PE.SKIN, PE.LINE, 1);
    }
    // the time label
    const a = clamp(span(u, 0.05, 0.25)) * (1 - span(u, B - 0.2, B));
    if (a > 0) pill(g, '3 DAYS LATER', 80, 400, { size: 52, h: 80, bg: 'rgba(18,26,44,0.9)', fg: '#FFFFFF', alpha: a });
  }

  // ---------------------------------------------------------------- the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; K.clear(g);
      g.save();
      if (t < Q.leg) {
        const { cm, J } = trailShot(g, t);
        trailOverlay(g, t, J, cm);
      } else if (t < Q.walk) {
        legShot(g, t);
        const a = span(t, Q.legTxt - 0.08, Q.legTxt + 0.12);
        if (a > 0) {
          g.save(); g.globalAlpha *= a;
          outlined(g, 'ONE MORE THING ON THAT LEG', 80, 392, fitSize(g, 'ONE MORE THING ON THAT LEG', 84, 800), '#FFFFFF');
          outlined(g, 'WILL MAKE IT WORSE.', 80, 480, fitSize(g, 'WILL MAKE IT WORSE.', 84, 800), YELLOW);
          g.restore();
        }
        if (t > Q.spot - 0.08) pill(g, 'SPOT IT?', 80, 540, { size: 64, h: 98, bg: YELLOW, fg: NAVY, scale: lerp(0.85, 1, pop(t, Q.spot - 0.08)) });
      } else if (t < Q.suck) { walkShot(g, t); spotTag(g, t); }
      else if (t < Q.tie) { suckShot(g, t); spotTag(g, t); }
      else if (t < Q.look) { tieShot(g, t); spotTag(g, t); }
      else if (t < Q.swell) {
        const { J, cm, dx, dy } = legShot(g, t);
        if (t < Q.shoe) {
          pill(g, 'SPOT IT?', 80, 330, { size: 64, h: 98, bg: YELLOW, fg: NAVY });
          stopwatch(g, 866, 392, 50, Q.look, Q.shoe, t);
        } else {
          const c = shoeCenter(J, cm, dx, dy), k = E.out(span(t, Q.shoe, Q.shoe + 0.45));
          g.save(); g.strokeStyle = YELLOW; g.lineWidth = 14; g.lineCap = 'round';
          g.beginPath(); g.ellipse(c[0] - 40, c[1] - 10, 230, 150, -0.08, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); g.restore();
          outlined(g, 'HIS SHOE', 80, 420, 120, YELLOW, { alpha: span(t, Q.shoe, Q.shoe + 0.15) });
        }
      }
      else if (t < Q.off) swellShot(g, t);
      else if (t < Q.carry) offShot(g, t);
      else if (t < Q.epi) carryShot(g, t);
      else epilogue(g, t);
      g.restore();
    },
  });

  // every reel ends with the Root Cause end card ('end' → 'done', 3.0 s, engine/endcard)
  U.endcard();
  C.start();
})();
