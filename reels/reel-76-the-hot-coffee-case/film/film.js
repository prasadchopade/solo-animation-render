// Reel 76 · The Hot Coffee Case. One film scene (every shot is a pure function of t, painted fresh each frame), then the
// Root Cause end card. Shots start just before their line (window.WORDS from the placed voice), so a re-voice moves them.
// Safe area: x 80–950, y 269–1536 (labels are clamped to x 80–950 by D.chip). Story: docs/script.md (draft 3).
(() => {
  const { scene, canvas } = C;
  const U = window.UI;
  const { P, SKIN, MODE, paint, stroke, rr, ell, poly, smooth, hull, mix, EZ, key, arcPt, blink, breath, arm, hand, head, chip, spoken, cup, steam, rand, scribble, clamp, lerp, TAU, font } = D;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '400 30px Mono', '700 30px Mono'];
  const Q = new URLSearchParams(location.search);
  const NOLABELS = Q.has('nolabels');

  // ------------------------------------------------------------------ timing from the placed voice
  const WB = {};
  for (const w of window.WORDS || []) (WB[w.p] = WB[w.p] || []).push(w);
  const T0 = (id) => WB[id][0].t0, T1 = (id) => WB[id][WB[id].length - 1].t1;
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9$]/g, '');
  const TW = (id, which) => { const ws = WB[id]; if (typeof which === 'number') return ws[Math.min(which, ws.length - 1)].t0; const i = ws.findIndex((w) => norm(w.w).startsWith(which)); return ws[i < 0 ? 0 : i].t0; };
  const TWe = (id, which) => { const ws = WB[id]; const i = typeof which === 'number' ? which : ws.findIndex((w) => norm(w.w).startsWith(which)); return ws[i < 0 ? 0 : Math.min(i, ws.length - 1)].t1; };
  const CUT = (id) => T0(id) - 0.12;
  const END = C.bt('end');

  // ------------------------------------------------------------------ labels: drawn last, never through NOLABELS (the safe-zone scan)
  const LBL = [];
  const lab = (fn) => { if (!NOLABELS) LBL.push(fn); };
  // a chip that pops in at t0 (and out at t1), anchored at x, y
  function pop(t, t0, t1, text, x, y, o = {}) {
    if (t < t0 - 0.2 || (t1 != null && t > t1 + 0.2)) return;
    const u = clamp((t - t0) / 0.28), v = t1 == null ? 0 : clamp((t - t1) / 0.16);
    if (u <= 0) return;
    const a = clamp(u * 4) * (1 - v), sc = lerp(0.86, 1, EZ.back(u)) * (1 - 0.06 * v);
    lab((g) => chip(g, text, x, y, { ...o, alpha: a, scale: sc }));
  }
  const cam = (g, cx, cy, s, dx = 0, dy = 0) => { g.translate(540 + dx, 960 + dy); g.scale(s, s); g.translate(-cx, -cy); };

  // ------------------------------------------------------------------ people: the seated upper body (three-quarter)
  // o: x, y (base of the neck), r (head radius), s (+1 faces screen right, -1 left), yaw (head), lean (radians, about the hips),
  // cloth [base, shade], under (shirt at the neck), skin, hair, head {...}, arms {near: {T, pose, bend, front}, far: {...}}
  function upper(g, o) {
    const r = o.r, s = o.s, sk = o.skin, br = o.breath || 0, lean = o.lean || 0;
    const pv = [o.x, o.y + 3.0 * r];
    const tf = () => { g.translate(pv[0], pv[1]); g.rotate(lean); g.translate(0, -3.0 * r - br); };
    // targets come in world coordinates (the caller's frame); the arm is solved in the body's own frame
    const toL = (W) => { const dx = W[0] - pv[0], dy = W[1] - pv[1], c = Math.cos(-lean), sn = Math.sin(-lean); return [dx * c - dy * sn, dx * sn + dy * c + 3.0 * r + br]; };
    const SN = [-s * 1.02 * r, 0.42 * r], SF = [s * 0.66 * r, 0.42 * r];
    const A = o.arms || {};
    const AK = o.armK || [2.25, 2.05];
    const solve = (a, S, near) => a ? arm(g, S, toL(a.T), { L1: AK[0] * r, L2: AK[1] * r, bend: a.bend ?? (near ? -s : s), col: o.cloth[near ? 0 : 1], wS: 0.36 * r, wE: 0.27 * r, wW: 0.2 * r }) : null;
    const handOf = (a, res, near) => {
      if (!a || !res || a.pose === 'hidden') return;
      const ang = a.ang != null ? a.ang - lean : res.la;
      if (a.watch) { g.save(); g.translate(res.W[0] - Math.cos(res.la) * 0.32 * r, res.W[1] - Math.sin(res.la) * 0.32 * r); g.rotate(res.la); rr(g, -0.1 * r, -0.23 * r, 0.2 * r, 0.46 * r, 0.06 * r); paint(g, '#2d2a27'); ell(g, 0, -0.02 * r, 0.13 * r, 0.13 * r); paint(g, '#e9e4da', { edge: '#2d2a27', ew: 3 }); g.restore(); }
      hand(g, res.W[0], res.W[1], ang, a.pose || 'relax', { L: 0.8 * r, skin: sk, flip: a.flip ?? (near ? s < 0 : s > 0) });
    };
    g.save(); tf();
    let rFar = null, rNear = null;
    if (A.far && !A.far.front) { rFar = solve(A.far, SF, false); handOf(A.far, rFar, false); }
    // the torso: shoulders to the waist, the far side foreshortened
    smooth(g, [[-s * 1.25 * r, 0.6 * r], [-s * 1.12 * r, 0.12 * r], [-s * 0.45 * r, -0.08 * r], [s * 0.35 * r, -0.08 * r], [s * 0.85 * r, 0.2 * r],
      [s * 0.95 * r, 1.4 * r], [s * 0.85 * r, 3.1 * r], [-s * 1.15 * r, 3.1 * r], [-s * 1.3 * r, 1.4 * r]]);
    paint(g, o.cloth[0]);
    if (!MODE.pencil) {   // the far side in shade
      g.save(); g.clip(); poly(g, [[s * 0.35 * r, -0.2 * r], [s * 1.2 * r, -0.2 * r], [s * 1.2 * r, 3.2 * r], [s * 0.45 * r, 3.2 * r]]); g.fillStyle = o.cloth[1]; g.globalAlpha = 0.55; g.fill(); g.restore();
    }
    // the neck, and the shirt at it
    rr(g, -0.27 * r + s * 0.05 * r, -0.62 * r, 0.54 * r, 0.75 * r, 0.2 * r); paint(g, sk[1]);
    if (o.under) { poly(g, [[-0.38 * r + s * 0.05 * r, -0.05 * r], [0.38 * r + s * 0.05 * r, -0.05 * r], [s * 0.05 * r, 0.75 * r]]); paint(g, o.under); }
    if (o.collar) { g.beginPath(); g.moveTo(-0.45 * r + s * 0.05 * r, -0.04 * r); g.lineTo(s * 0.05 * r, 0.95 * r); g.lineTo(0.45 * r + s * 0.05 * r, -0.04 * r); stroke(g, o.collar, 0.06 * r); }
    if (o.buttons) for (let i = 0; i < 3; i++) { ell(g, s * 0.08 * r, (1.2 + i * 0.6) * r, 0.05 * r, 0.05 * r); paint(g, o.buttons); }
    if (A.far && A.far.front) rFar = solve(A.far, SF, false);
    head(g, { x: s * 0.1 * r, y: -1.32 * r, r, yaw: o.yaw ?? s * 0.45, skin: sk, hair: o.hair, ...(o.head || {}) });
    if (A.near) rNear = solve(A.near, SN, true);
    g.restore();
    if (o.prop) o.prop(g);
    g.save(); tf();
    if (A.far && A.far.front) handOf(A.far, rFar, false);
    handOf(A.near, rNear, true);
    g.restore();
  }

  // ------------------------------------------------------------------ the courtroom, from the jury box (shots A, C, L)
  const DUST = (() => { const r = rand(7); return Array.from({ length: 22 }, () => [r() * 1080, 300 + r() * 900, 1 + r() * 2.2, r()]); })();
  function courtFromJury(g, t, o = {}) {
    // the wall and its panels
    g.fillStyle = P.wall; g.fillRect(-400, -400, 1880, 2720);
    g.fillStyle = P.wallD; g.fillRect(-400, 960, 1880, 330);
    for (let x = -360; x < 1500; x += 180) { rr(g, x + 14, 990, 152, 270, 6); paint(g, P.panel); }
    // a tall window of light on the right
    if (!MODE.pencil) { const gr = g.createLinearGradient(700, 200, 1080, 900); gr.addColorStop(0, 'rgba(255,248,230,0.55)'); gr.addColorStop(1, 'rgba(255,248,230,0)'); g.fillStyle = gr; poly(g, [[760, 150], [1000, 150], [1180, 1300], [860, 1300]]); g.fill(); }
    // the judge's bench, raised, and its empty chair
    rr(g, 460, 520, 160, 190, 26); paint(g, '#3d2a21');
    rr(g, 210, 690, 660, 34, 8); paint(g, P.woodL);
    rr(g, 225, 718, 630, 300, 6); paint(g, P.woodD);
    for (let i = 0; i < 3; i++) { rr(g, 255 + i * 205, 750, 175, 235, 6); paint(g, P.wood); }
    // the witness stand on the left
    rr(g, 60, 830, 190, 22, 6); paint(g, P.woodL); rr(g, 70, 850, 170, 190, 6); paint(g, P.woodD);
    g.beginPath(); g.moveTo(205, 830); g.lineTo(225, 770); stroke(g, '#333', 6); ell(g, 227, 762, 10, 14, 0.3); paint(g, '#333');
    // the floor
    g.fillStyle = MODE.pencil ? P.paper : '#b48a64'; g.fillRect(-400, 1290, 1880, 400);
    if (!MODE.pencil) { g.fillStyle = 'rgba(0,0,0,0.06)'; for (let x = -400; x < 1500; x += 120) g.fillRect(x, 1290, 3, 400); }
    // the evidence table and Exhibit A
    rr(g, 190, 1150, 700, 36, 8); paint(g, P.woodL);
    rr(g, 210, 1182, 660, 170, 6); paint(g, P.wood);
    rr(g, 230, 1352, 40, 120, 4); paint(g, P.woodD); rr(g, 810, 1352, 40, 120, 4); paint(g, P.woodD);
    if (o.exhibit !== false) exhibit(g, t, 540, 1152);
    // the jury box's rail in the foreground, and the papers on it
    rr(g, -60, 1430, 1200, 46, 10); paint(g, P.woodL);
    rr(g, -60, 1470, 1200, 600, 4); paint(g, P.woodD);
    for (let x = -40; x < 1140; x += 230) { rr(g, x, 1510, 200, 380, 8); paint(g, P.wood); }
    // fellow jurors at the frame's edges: a shoulder, the back of a head (no faces)
    if (o.neighbours !== false) {
      g.save(); g.translate(-40, 1160);
      ell(g, 60, 330, 210, 170); paint(g, '#5d6f63'); ell(g, 70, 120, 95, 108); paint(g, '#3b2c24'); g.restore();
      g.save(); g.translate(1100, 1200);
      ell(g, 0, 300, 200, 160); paint(g, '#7a6a8c'); ell(g, -10, 100, 90, 100); paint(g, '#9a9a98'); g.restore();
    }
    // dust in the window light
    if (!MODE.pencil) for (const [x, y, rd, ph] of DUST) { const a = 0.25 + 0.25 * Math.sin(t * 0.8 + ph * 6); ell(g, x + Math.sin(t * 0.3 + ph * 9) * 12, y - ((t * 10 + ph * 300) % 300), rd, rd); g.fillStyle = `rgba(255,250,235,${a.toFixed(3)})`; g.fill(); }
  }
  // the cup in its evidence bag, tagged EXHIBIT A (the bag's mouth folded over; the tag on a string)
  function exhibit(g, t, x, y) {
    g.save(); g.translate(x, y);
    cup(g, 0, -6, 210, {});
    rr(g, -150, -330, 300, 330, 18);
    if (!MODE.pencil) { g.fillStyle = 'rgba(235,244,248,0.28)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 4; g.stroke(); }
    else paint(g, null, { noFill: true });
    if (!MODE.pencil) { g.fillStyle = 'rgba(255,255,255,0.45)'; poly(g, [[-128, -300], [-100, -300], [-120, -40], [-140, -40]]); g.fill(); }
    rr(g, -158, -350, 316, 34, 8); paint(g, 'rgba(240,240,236,0.92)', { edge: 'rgba(255,255,255,0.9)' });
    // the tag
    g.beginPath(); g.moveTo(120, -340); g.quadraticCurveTo(170, -330, 178, -282); stroke(g, '#8a7a62', 3);
    g.save(); g.translate(130, -282); g.rotate(0.09);
    poly(g, [[0, 0], [150, 0], [168, 34], [150, 68], [0, 68]]); paint(g, '#e2c98f', { edge: '#b99f62', ew: 2 });
    ell(g, 148, 34, 7, 7); paint(g, P.paper);
    if (!MODE.pencil) { font(g, 34, 700); g.fillStyle = P.ink; g.fillText('EXHIBIT A', 12, 46); }
    g.restore();
    g.restore();
  }

  // ------------------------------------------------------------------ the two answer cards (shots C, L)
  function cards(g, t, tIn, o = {}) {
    const lab2 = [['NOT A CENT', 120], ['PAY HER', 560]];
    lab2.forEach(([txt, x], i) => {
      const u = clamp((t - tIn - i * 0.08) / 0.45); if (u <= 0) return;
      const yy = 820 + (1 - EZ.back(u)) * 220, fade = o.fade && i === 0 ? 1 - 0.65 * o.fade : 1;
      g.save(); g.globalAlpha = clamp(u * 3) * fade * (o.alpha ?? 1);
      rr(g, x, yy, 380, 250, 26); g.fillStyle = P.paper; g.fill();
      g.strokeStyle = 'rgba(35,31,28,0.15)'; g.lineWidth = 3; g.stroke();
      font(g, 84, 700); g.fillStyle = P.ink; const w = g.measureText(txt).width; g.fillText(txt, x + 190 - w / 2, yy + 155);
      g.restore();
    });
  }
  function ring(g, x, y, R, p, a = 1) {
    g.save(); g.globalAlpha = a; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, R, 0, TAU); g.strokeStyle = 'rgba(244,237,225,0.22)'; g.lineWidth = 14; g.stroke();
    if (p < 1) { g.beginPath(); g.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - p)); g.strokeStyle = P.paper; g.lineWidth = 14; g.stroke(); }
    g.restore();
  }
  function dim(g, a) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(22,19,17,${a.toFixed(3)})`; g.fillRect(0, 0, 1080, 1920); g.restore(); }

  // ------------------------------------------------------------------ the car and the drive-through (shots B, E, F)
  function driveThru(g) {
    rr(g, -200, 420, 620, 720, 10); paint(g, P.teal);
    rr(g, -200, 400, 640, 70, 10); paint(g, P.paper);
    if (!MODE.pencil) { font(g, 50, 700); g.fillStyle = P.tealD; g.fillText('DRIVE-THRU', 40, 452); }
    rr(g, 180, 640, 210, 230, 12); paint(g, '#f3ecdc');
    rr(g, 195, 655, 180, 200, 8); paint(g, MODE.pencil ? P.paper : '#9cc4cf');
    rr(g, 160, 860, 250, 26, 6); paint(g, P.paper);
    rr(g, 140, 610, 290, 40, 8); paint(g, P.tealD);
  }
  // the woman (79): white curls, round glasses, a lavender cardigan over a cream top
  const HER = { skin: SKIN.her, cloth: [P.cardigan, P.cardiganD], under: '#efe6d2', collar: '#7b6c99', buttons: '#efe6d2', hair: { style: 'curly', col: P.hairW, colD: P.hairWD, brow: '#bdb5ac' } };
  const HERHEAD = { glasses: '#4a4440', age: 1 };
  const GRANDSON = { skin: SKIN.grandson, cloth: ['#3e5a74', '#2f465b'], hair: { style: 'short', col: '#3b2a20', brow: '#3b2a20' } };
  // the jurors (shot D, K): a middle-aged woman, dark bob, navy blazer, no glasses (she must never be taken for the 79-year-old); a man in a brown jacket
  const J1 = { skin: SKIN.j1, cloth: ['#34476b', '#26354f'], under: '#f3ece0', collar: '#26354f', hair: { style: 'bob', col: '#2b1f19', brow: '#2b1f19' } };
  const J2 = { skin: SKIN.j2, cloth: ['#8a6d4a', '#6d5538'], under: '#e8dcc6', collar: '#6d5538', hair: { style: 'short', col: '#1f1a17', brow: '#1f1a17' } };
  const J3 = { skin: SKIN.j3, cloth: ['#c47a5a', '#a6614a'], under: '#f3e9da', hair: { style: 'bun', col: '#4a2f22', brow: '#4a2f22' } };

  // ------------------------------------------------------------------ the shots
  const SHOTS = [];
  const shot = (id, t0, t1, fn) => SHOTS.push({ id, t0, t1, fn });

  // A · frame 0: the view from the jury box; Exhibit A
  shot('A', 0, () => CUT('n02'), (g, t, u, d) => {
    const s = 1.0 + 0.05 * EZ.sine(clamp(t / d));
    cam(g, 540, 960 + 60 * (s - 1) / 0.05, s);
    courtFromJury(g, t);
    lab((g2) => { chip(g2, "YOU'RE ON THE JURY", 540, 300, { size: 118, align: 'c', bg: null, col: P.ink }); });
  });

  // B · the case as it sounds: pencil on paper. Hands on a steering wheel, the cup between the knees, the tip; then a lawsuit.
  // (The record in E shows the truth: the passenger seat, the car parked.)
  shot('B', () => CUT('n02'), () => CUT('n03'), (g, t, u, d, T) => {
    const tSuing = TW('n02', 'and') - 0.48, tSpill = TW('n02', 'spilled');
    MODE.pencil = true;
    g.fillStyle = P.paper; g.fillRect(-100, -100, 1300, 2200);
    g.save(); cam(g, 540, 960, 1.0 + 0.03 * u, -10 * u, 0);
    // the road going by in the window: speed lines
    rr(g, 90, 300, 900, 330, 30); paint(g, P.paper);
    g.save(); rr(g, 90, 300, 900, 330, 30); g.clip();
    for (let i = 0; i < 6; i++) { const y = 360 + i * 48, x = ((i * 173 - t * 900) % 1300 + 1300) % 1300 - 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 180 + i * 20, y); stroke(g, P.ink, 4); }
    g.restore();
    // the dashboard, and the wheel with two hands on it
    poly(g, [[40, 640], [1040, 640], [1040, 700], [40, 700]]); paint(g, P.paper);
    ell(g, 540, 820, 290, 120); paint(g, P.paper, { noFill: true, pw: 8 });
    ell(g, 540, 820, 70, 34); paint(g, P.paper);
    g.beginPath(); g.moveTo(470, 822); g.lineTo(258, 830); g.moveTo(610, 822); g.lineTo(822, 830); stroke(g, P.ink, 6);
    // the arms up to the wheel (sleeves, from out of frame), then the hands gripping its rim
    for (const [x0, x1] of [[150, 262], [930, 818]]) { hull(g, [x0, 1010], 46, [x1, 830], 34); paint(g, P.paper); }
    for (const [hx, ang, flip] of [[262, -1.15, false], [818, -1.99, true]]) hand(g, hx, 830, ang, 'grip', { L: 100, skin: SKIN.her, flip });
    // the lap: two knees under the wheel, the cup between them
    smooth(g, [[150, 1260], [450, 1150], [520, 1190], [520, 1330], [400, 1400], [150, 1420]]); paint(g, P.paper);
    smooth(g, [[930, 1260], [630, 1150], [560, 1190], [560, 1330], [680, 1400], [930, 1420]]); paint(g, P.paper);
    const tip = clamp((t - (tSpill + 0.25)) / 0.4);
    cup(g, 540, 1290, 260, { tilt: -1.0 * EZ.in(tip), lidOff: clamp(tip * 2) });
    if (tip > 0.4) {   // the splash, as pencil marks
      const k = clamp((tip - 0.4) / 0.6);
      g.beginPath(); for (let i = 0; i < 8; i++) { const a = -2.8 + i * 0.36, r0 = 70, r1 = 70 + 110 * k; g.moveTo(400 + Math.cos(a) * r0, 1210 + Math.sin(a) * r0); g.lineTo(400 + Math.cos(a) * r1, 1210 + Math.sin(a) * r1); } stroke(g, P.ink, 6);
    }
    g.restore();
    // the lawsuit page, slapped down over the scene
    const lu = clamp((t - tSuing) / 0.35);
    if (lu > 0) {
      g.save(); g.translate(540, 1000 + (1 - EZ.back(lu)) * 900); g.rotate(-0.05 + 0.03 * (1 - lu));
      rr(g, -330, -430, 660, 860, 10); paint(g, P.paper, { pw: 5 });
      MODE.pencil = false;
      font(g, 84, 700); g.fillStyle = P.graphite; g.fillText('LAWSUIT', -150, -300);
      g.strokeStyle = 'rgba(61,58,55,0.55)'; g.lineWidth = 4; g.lineCap = 'round';
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-260, -200 + i * 52); g.lineTo(260 - (i % 3) * 60, -200 + i * 52); g.stroke(); }
      const mk = clamp((t - (TW('n02', 'millions') - 0.08)) / 0.2);
      if (mk > 0) { g.save(); g.globalAlpha = mk; g.translate(0, 205); g.scale(lerp(1.25, 1, EZ.out(mk)), lerp(1.25, 1, EZ.out(mk))); font(g, 128, 700); g.fillStyle = P.graphite; g.fillText('$ MILLIONS', -238, 45); g.restore(); }
      MODE.pencil = true;
      g.restore();
    }
    MODE.pencil = false;
    pop(t, T + 0.05, tSuing + 0.1, 'SPILLED HER OWN COFFEE', 540, 300, { size: 84, align: 'c' });
  });

  // C · the pick: two cards and a ring that runs out
  shot('C', () => CUT('n03'), () => CUT('n04'), (g, t, u, d, T) => {
    cam(g, 540, 960, 1.05);
    courtFromJury(g, t);
    dim(g, 0.62);
    g.setTransform(1, 0, 0, 1, 0, 0);
    cards(g, t, T + 0.05);
    const r0 = T1('n03') + 0.05, r1 = CUT('n04') - 0.1;
    const rp = clamp((t - r0) / (r1 - r0));
    ring(g, 540, 1250, 64, rp, clamp((t - T - 0.3) / 0.3) * (1 - clamp((t - r1) / 0.1)));
    lab((g2) => { font(g2, 92, 700); g2.fillStyle = P.paper; for (const [i, s] of ['WOULD YOU GIVE', 'HER A CENT?'].entries()) { const w = g2.measureText(s).width; g2.fillText(s, 540 - w / 2, 420 + i * 100); } });
  });

  // D · her real jury, before the trial: doubt aimed at the case papers in their hands
  shot('D', () => CUT('n04'), () => CUT('n05'), (g, t, u, d, T) => {
    const tSilly = TW('n04', 'silly'), tCase = TW('n04', 'case'), tUntil = TW('n04', 'until');
    g.fillStyle = P.wallD; g.fillRect(0, 0, 1080, 1920);
    for (let x = -60; x < 1100; x += 200) { rr(g, x, 640, 170, 520, 8); paint(g, P.panel); }
    g.save(); cam(g, 560, 1000, 1.25 + 0.025 * u);
    rr(g, -60, 1060, 1200, 30, 8); paint(g, P.woodL);   // the back rail behind them
    // juror 2, further back on the left: lifts his wrist to check his watch, then lowers it
    const w = key(t, [[tCase - 0.15, 0], [tCase + 0.4, 1, 'io'], [tCase + 1.5, 1], [tCase + 2.0, 0, 'io']]);
    const wr = arcPt([400, 1200], [300, 1010], 0.18, w);
    upper(g, { ...J2, x: 360, y: 760, r: 80, s: -1, yaw: -0.45, breath: breath(t, 0.3),
      head: { look: [-0.2, lerp(0.3, 1, w)], eyes: blink(t, [T + 0.4, tCase + 2.3]), mouth: 'flat', tilt: -0.12 * w, brow: -0.2 },
      arms: { far: { T: [250, 1215], pose: 'relax', front: true }, near: { T: wr, pose: 'fist', watch: true, ang: lerp(Math.PI * 0.8, Math.PI * 1.02, w) } } });
    // juror 1, nearer on the right: reads the papers in her hands; on "silly", a sigh
    const sigh = key(t, [[tSilly - 0.25, 0], [tSilly + 0.2, 1, 'io'], [tSilly + 0.85, 0, 'io']]);
    const raise = key(t, [[T + 0.1, 0], [T + 0.55, 1, 'back']]);
    const PC = [650, 1110 + 4 * sigh], PR = -0.1;
    const edge = (dx) => [PC[0] + dx * Math.cos(PR), PC[1] + dx * Math.sin(PR)];
    upper(g, { ...J1, x: 760, y: 760 - 8 * sigh, r: 100, s: -1, yaw: -0.4, breath: breath(t, 0.6) + 5 * sigh,
      head: { look: key(t, [[tUntil - 0.05, [-0.3, 0.9]], [tUntil + 0.3, [-0.95, -0.1]]]), eyes: Math.min(blink(t, [T + 1.3, tUntil + 0.6]), 1 - 0.3 * sigh), mouth: sigh > 0.35 ? 'o' : 'tight', mo: 0.3, brow: 0.6 * raise + 0.35 * key(t, [[tUntil, 0], [tUntil + 0.3, 1]]) },
      arms: { far: { T: edge(-150), pose: 'grip', front: true, ang: -0.1 }, near: { T: edge(150), pose: 'grip', ang: Math.PI - 0.1 } },
      prop: (g2) => {
        g2.save(); g2.translate(PC[0], PC[1]); g2.rotate(PR); rr(g2, -160, -110, 320, 220, 6); paint(g2, P.letter, { edge: P.letterD });
        if (!MODE.pencil) { font(g2, 24, 700, 'Mono'); g2.fillStyle = P.ink2; g2.fillText('CASE NO. CV-93-02419', -135, -62); g2.fillStyle = 'rgba(35,31,28,0.32)'; for (let i = 0; i < 4; i++) g2.fillRect(-135, -32 + i * 30, 245 - (i % 2) * 60, 9); }
        g2.restore();
      } });
    // the front rail and the box's wall hide the rest
    rr(g, -60, 1240, 1200, 46, 10); paint(g, P.woodL);
    rr(g, -60, 1280, 1200, 700, 4); paint(g, P.woodD);
    for (let x = -40; x < 1140; x += 230) { rr(g, x, 1310, 200, 380, 8); paint(g, P.wood); }
    g.restore();
    pop(t, T + 0.2, null, 'A CASE ABOUT SPILLED COFFEE?', 540, 1400, { size: 80, align: 'c' });
  });

  // E · the record: the car from the front, parked in its bay; her grandson at the wheel, her in the passenger seat.
  // It opens as pencil and is wiped to colour.
  function carFront(g, x, y, k, inner) {
    g.save(); g.translate(x, y); g.scale(k, k);
    if (!MODE.pencil) { ell(g, 0, 8, 470, 40); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fill(); }
    for (const sx of [-1, 1]) { rr(g, sx * 400 - 55, -120, 110, 130, 30); paint(g, P.tyre); }               // the wheels' fronts
    smooth(g, [[-440, -30], [-460, -230], [-400, -300], [-300, -330], [300, -330], [400, -300], [460, -230], [440, -30]]); paint(g, P.car);
    smooth(g, [[-360, -320], [-290, -590], [290, -590], [360, -320]]); paint(g, P.carD);                  // the cabin
    poly(g, [[-322, -335], [-262, -570], [262, -570], [322, -335]]); paint(g, P.glass);                    // the windscreen
    if (inner) { g.save(); poly(g, [[-322, -335], [-262, -570], [262, -570], [322, -335]]); g.clip(); inner(g); g.restore(); }
    if (!MODE.pencil) { g.fillStyle = 'rgba(255,255,255,0.22)'; poly(g, [[150, -560], [215, -560], [110, -345], [45, -345]]); g.fill(); }
    for (const sx of [-1, 1]) {
      smooth(g, [[sx * 330, -360], [sx * 420, -380], [sx * 425, -330], [sx * 345, -325]]); paint(g, P.carD);
      rr(g, sx * 300 - 75, -250, 150, 62, 24); paint(g, '#eef0ea', { edge: P.carD, ew: 3 });
    }
    rr(g, -170, -205, 340, 70, 14); paint(g, P.carD);
    rr(g, -110, -110, 220, 58, 8); paint(g, '#f3f1ea', { edge: P.carD, ew: 3 });
    rr(g, -450, -95, 900, 50, 18); paint(g, P.carL);
    g.restore();
  }
  function sceneE(g, t, T) {
    g.fillStyle = MODE.pencil ? P.paper : P.sky; g.fillRect(-300, -300, 1700, 1500);
    if (!MODE.pencil) { g.fillStyle = P.skyL; ell(g, 860, 420, 260, 90); g.fill(); }
    g.save(); g.translate(-40, 0); driveThru(g); g.restore();
    rr(g, 620, 520, 520, 620, 10); paint(g, P.tealD);                         // the building runs on behind the car
    g.fillStyle = MODE.pencil ? P.paper : P.asphalt; g.fillRect(-300, 1120, 1700, 1700);
    if (!MODE.pencil) { g.fillStyle = P.asphaltD; g.fillRect(-300, 1120, 1700, 14); }
    for (const [x0, x1] of [[130, -40], [950, 1120]]) { poly(g, [[x0 - 8, 1160], [x0 + 8, 1160], [x1 + 30, 1700], [x1 - 30, 1700]]); paint(g, P.line); }   // the bay
    carFront(g, 540, 1540, 0.92, (g2) => {
      // inside, through the windscreen: the passenger (her) on our left, her grandson at the wheel on our right
      // seen from the front his arms reach toward us, so they're drawn foreshortened (short bones), never bent out sideways
      upper(g2, { ...GRANDSON, x: 150, y: -415, r: 58, s: -1, yaw: -0.15, armK: [0.78, 0.72], head: { eyes: blink(t, [T + 1.2]), look: [-0.2, 0.1], mouth: 'flat' },
        arms: { far: { T: [92, -342], pose: 'grip', front: true, ang: 1.9 }, near: { T: [214, -342], pose: 'grip', ang: 1.25 } } });
      if (!MODE.pencil) { g2.strokeStyle = '#2e3033'; g2.lineWidth = 12; ell(g2, 150, -352, 92, 30); g2.stroke(); } else { ell(g2, 150, -352, 92, 30); paint(g2, null, { noFill: true }); }
      upper(g2, { ...HER, x: -150, y: -405, r: 60, s: 1, yaw: 0.12, head: { ...HERHEAD, eyes: blink(t, [T + 0.55, T + 2.0]), look: [0.2, 0.3], mouth: 'flat' } });
      rr(g2, -400, -335, 800, 40, 6); paint(g2, '#3c4146');                   // the dashboard hides their laps
    });
  }
  shot('E', () => CUT('n05'), () => CUT('n06'), (g, t, u, d, T) => {
    const tGrand = TW('n05', 'grand'), tParked = TW('n05', 'parked');
    const z = key(t, [[T, 0], [T + 0.6, 0], [tGrand + 0.35, 1, 'io']]);
    const camE = (gg) => cam(gg, lerp(540, 470, z), lerp(1180, 1110, z), lerp(0.98, 1.5, z));
    const wipe = clamp((t - T) / 0.65);
    g.save(); camE(g); MODE.pencil = true; sceneE(g, t, T); MODE.pencil = false; g.restore();
    if (wipe > 0) {
      g.save(); g.beginPath(); const wx = lerp(-260, 1420, EZ.io(wipe)); g.moveTo(-10, -10); g.lineTo(wx + 150, -10); g.lineTo(wx - 150, 1930); g.lineTo(-10, 1930); g.closePath(); g.clip();
      camE(g); sceneE(g, t, T); g.restore();
    }
    pop(t, tGrand, null, '79 YEARS OLD', 540, 300, { size: 96, align: 'c' });
    pop(t, tParked, null, 'PARKED', 540, 1400, { size: 92, align: 'c', bg: P.paper, col: P.ink });
  });

  // F · the spill, close: the cup between her knees; she pulls the lid's far side toward her; it tips into her lap
  shot('F', () => CUT('n06'), () => CUT('n07'), (g, t, u, d, T) => {
    const tHot = TW('n06', 'hot'), tBurn = TW('n06', 'burn');
    // key poses: rest → reach over the lid (0.15–0.7) → grip → pull back toward her (0.78–1.1) → the cup tips (0.9–1.25) → she recoils
    const tB = tBurn;   // everything leads to the coffee landing on "burn"
    const reach = key(t, [[tB - 1.2, 0], [tB - 0.65, 1, 'io']]), pull = key(t, [[tB - 0.58, 0], [tB - 0.28, 1, 'io']]);
    const tipA = key(t, [[tB - 0.45, 0], [tB - 0.1, 1, 'in']]), spill = clamp((t - (tB - 0.12)) / 1.1), react = key(t, [[tB - 0.05, 0], [tB + 0.2, 1, 'back']]);
    g.fillStyle = '#4f5f6c'; g.fillRect(0, 0, 1080, 1920);                // the car's inside, in shade
    g.fillStyle = '#5d6e7b'; g.fillRect(0, 0, 1080, 520);
    g.save(); cam(g, 540, 960, 1.0 + 0.02 * u);
    rr(g, 70, 380, 300, 720, 70); paint(g, '#6b7480');                    // the seat's back
    rr(g, 120, 900, 640, 150, 50); paint(g, '#606a75');                   // the seat
    const cupX = 560, cupY = 905, H = 175;
    const NEAR = [[270, 880], [610, 872], [690, 895], [700, 985], [630, 1012], [270, 1020]];
    smooth(g, [[290, 838], [600, 832], [665, 852], [672, 925], [610, 948], [290, 958]]); paint(g, P.sweatD);   // the far thigh
    smooth(g, [[615, 950], [680, 950], [700, 1400], [625, 1400]]); paint(g, P.sweatD);                          // the far shin
    cup(g, cupX, cupY, H, { tilt: -1.25 * tipA, lidOff: pull * 0.95, fill: pull > 0.2 });
    smooth(g, NEAR); paint(g, P.sweat);                                                                          // the near thigh
    smooth(g, [[640, 960], [705, 960], [735, 1400], [655, 1400]]); paint(g, P.sweat);                           // the near shin
    rr(g, 630, 1390, 190, 60, 28); paint(g, '#e7e2da');                                                         // a shoe
    // the coffee: a short pour from the rim, then a wet patch spreading through the cloth toward her hip
    const a = 1.25 * tipA, rimX = cupX - Math.sin(a) * H * 0.95, rimY = cupY - Math.cos(a) * H * 0.95;
    if (tipA > 0.3 && spill < 0.6) {
      const k = clamp((tipA - 0.3) / 0.4) * (1 - clamp((spill - 0.3) / 0.3));
      g.beginPath(); g.moveTo(rimX - 6, rimY); g.quadraticCurveTo(rimX - 40, rimY + 30, rimX - 50, 885); g.lineTo(rimX - 10, 885); g.quadraticCurveTo(rimX - 6, rimY + 30, rimX + 14, rimY + 6); g.closePath();
      g.fillStyle = `rgba(91,54,29,${(0.95 * k).toFixed(3)})`; g.fill();
    }
    if (spill > 0 && !MODE.pencil) {
      g.save(); smooth(g, NEAR); g.clip();
      const k = EZ.out(spill), r = rand(5), cx = lerp(rimX - 20, 480, k * 0.55), cy = 930;
      const blob = (sc, col) => { const pts = []; for (let i = 0; i < 14; i++) { const ang = (i / 14) * TAU, j = 0.72 + 0.5 * r(); pts.push([cx + Math.cos(ang) * (30 + 190 * k) * sc * j, cy + Math.sin(ang) * (12 + 50 * k) * sc * j]); } smooth(g, pts); g.fillStyle = col; g.fill(); };
      blob(1, 'rgba(110,88,70,0.55)'); blob(0.55, 'rgba(96,72,54,0.35)');
      g.restore();
      steam(g, t + 0.4, cx, 890, 170, 0.6 * (1 - clamp((spill - 0.7) / 0.3) * 0.4));
    }
    steam(g, t, cupX - 120 * tipA, cupY - H - 20 + 120 * tipA, 130, 0.6 * (1 - spill));
    // her near (right) hand: from her thigh, up and over to the lid's far side; grips; pulls it toward her; then recoils open
    const lidFar = [cupX + 52, cupY - H - 8], rest = [430, 895], back = [430, 640];
    let hT = arcPt(rest, lidFar, -0.35, EZ.io(reach));
    if (pull > 0) hT = arcPt(lidFar, [cupX - 60, cupY - H - 70], 0.3, pull);
    if (react > 0) hT = arcPt(hT, back, 0.2, react);
    const pose = react > 0.35 ? 'open' : reach > 0.9 ? 'grip' : 'relax';
    upper(g, { ...HER, x: 330, y: 530, r: 92, s: 1, yaw: 0.45, lean: lerp(0.16, 0.0, react), breath: breath(t, 0.2), armK: [2.4, 2.2],
      head: { ...HERHEAD, look: react > 0.2 ? [0.3, 0.3] : [0.6, 1], eyes: lerp(blink(t, [tB - 1.4]), 1, react), brow: lerp(0, 1, react), mouth: react > 0.2 ? 'o' : 'flat', mo: react, tilt: -0.07 * react },
      arms: { near: { T: hT, pose, ang: pose === 'grip' ? 0.35 : undefined } } });
    g.restore();
    rr(g, -40, 1460, 1160, 500, 10); paint(g, '#3f4b55');                // the door's edge below
    pop(t, tHot, null, '82–88 °C', 940, 300, { size: 116, align: 'r', bg: P.orange, col: P.paper });
    pop(t, tBurn, null, 'BURNS SKIN IN SECONDS', 540, 1300, { size: 78, align: 'c' });
  });

  // G · the hospital: eyes closed, a blanket, a drip. No injury drawn.
  shot('G', () => CUT('n07'), () => CUT('n08'), (g, t, u, d, T) => {
    const tGraft = TW('n07', 'skin');
    g.fillStyle = P.hosp; g.fillRect(0, 0, 1080, 1920);
    rr(g, 620, 560, 340, 380, 14); paint(g, '#f1f7f5', { edge: P.hospD, ew: 6 });   // a window
    g.save(); cam(g, 540, 1000, 1.0 + 0.03 * u);
    g.beginPath(); g.moveTo(880, 640); g.lineTo(880, 1450); stroke(g, '#8e9aa0', 10);    // the drip
    rr(g, 835, 640, 90, 150, 26); paint(g, 'rgba(220,236,240,0.95)', { edge: '#a9bcc4' });
    g.beginPath(); g.moveTo(880, 790); g.quadraticCurveTo(860, 960, 720, 1060); stroke(g, 'rgba(160,180,190,0.9)', 4);
    rr(g, 60, 1080, 900, 70, 20); paint(g, '#c9d6d9'); rr(g, 70, 1140, 880, 330, 20); paint(g, '#a9babf');   // the bed
    rr(g, 90, 900, 330, 210, 60); paint(g, P.sheet);                              // the pillow
    const br = breath(t, 0.1, 5);
    head(g, { x: 270, y: 930, r: 92, yaw: 0.7, tilt: -1.25, skin: SKIN.her, hair: HER.hair, glasses: false, shut: true, mouth: 'flat', age: 1 });
    smooth(g, [[250, 1030 - br], [520, 985 - br], [900, 1000], [930, 1110], [240, 1120]]); paint(g, P.blanket);
    rr(g, 230, 990 - br, 300, 44, 20); paint(g, P.sheet);
    g.restore();
    pop(t, T + 0.1, null, 'THIRD-DEGREE BURNS', 540, 300, { size: 84, align: 'c' });
    pop(t, tGraft, null, 'SKIN GRAFTS', 540, 430, { size: 120, align: 'c', bg: P.orange });
  });

  // H, P · her family's letter (an unreadable hand), our labels on its lines; then the cheque slides in
  const LETTER = { x: 520, y: 880, w: 700, h: 820, rot: -0.03 };
  const LINE_A = 400, LINE_B = 480;       // the two request lines (the letter's frame: y from its top)
  function letter(g) {
    g.save(); g.translate(LETTER.x, LETTER.y); g.rotate(LETTER.rot); g.translate(-LETTER.w / 2, -LETTER.h / 2);
    if (!MODE.pencil) { rr(g, 10, 14, LETTER.w, LETTER.h, 6); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fill(); }
    rr(g, 0, 0, LETTER.w, LETTER.h, 6); paint(g, P.letter);
    scribble(g, 450, 640, 80, 11, { w: 3 });                          // a date
    scribble(g, 60, 250, 170, 12, { w: 3.4 });                        // a greeting
    scribble(g, 60, 600, 250, 13); scribble(g, 60, 520, 310, 14);     // a few words before the asks
    scribble(g, 60, 620, LINE_A, 21, { w: 3.8, amp: 11 });           // the first request
    scribble(g, 60, 590, LINE_B, 22, { w: 3.8, amp: 11 });           // the second request
    scribble(g, 60, 360, 600, 23, { w: 3.2 });                        // a closing
    scribble(g, 60, 300, 700, 24, { w: 4, amp: 14 });                 // a signature
    g.restore();
  }
  const toPage = (x, y) => { const c = Math.cos(LETTER.rot), s = Math.sin(LETTER.rot), X = x - LETTER.w / 2, Y = y - LETTER.h / 2; return [LETTER.x + X * c - Y * s, LETTER.y + X * s + Y * c]; };
  function table(g) {
    g.fillStyle = '#8c5f3e'; g.fillRect(-300, -300, 1700, 2600);
    if (!MODE.pencil) { g.strokeStyle = 'rgba(60,35,20,0.18)'; g.lineWidth = 3; for (let y = -300; y < 2300; y += 46) { g.beginPath(); g.moveTo(-300, y); g.bezierCurveTo(300, y + 14, 700, y - 12, 1400, y + 6); g.stroke(); } }
  }
  function underline(g, a, line, col) {   // our mark under one line of the letter
    if (a <= 0) return;
    const pA = toPage(55, line + 22), pB = toPage(55 + (line === LINE_A ? 570 : 540) * a, line + 22);
    g.save(); g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(pA[0], pA[1]); g.lineTo(pB[0], pB[1]); g.stroke(); g.restore();
  }
  shot('H', () => CUT('n08'), () => T1('n09') + 0.2, (g, t, u, d, T) => {
    const tBills = TW('n08', 'pay'), tOffer = TW('n09', 'offered'), tEight = TW('n09', 'eight');
    g.save(); cam(g, 520, 900, 1.0 + 0.02 * u);
    table(g); letter(g);
    underline(g, clamp((t - (tBills - 0.1)) / 0.35), LINE_A, P.ink);
    const cu = clamp((t - (T1('n08') - 0.08)) / 0.38);
    if (cu > 0) {   // the cheque slides in from the right and lands over the letter's foot (never over the second line)
      g.save(); g.translate(lerp(1500, 552, EZ.back(cu)), 1235); g.rotate(lerp(0.3, 0.04, EZ.out(cu)));
      if (!MODE.pencil) { rr(g, -380 + 12, -150 + 16, 760, 300, 10); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fill(); }
      rr(g, -380, -150, 760, 300, 10); paint(g, P.cheque, { edge: P.chequeD, ew: 4 });
      font(g, 26, 700, 'Mono'); g.fillStyle = '#4c6b5a'; g.fillText('PAY TO THE ORDER OF', -350, -95); g.fillText('DOLLARS', 230, 70);
      g.fillStyle = 'rgba(76,107,90,0.5)'; g.fillRect(-350, -40, 460, 3); g.fillRect(-350, 60, 560, 3);
      scribble(g, -330, 60, -52, 31, { w: 3.2 }); scribble(g, -330, 180, 48, 32, { w: 3.2 });
      rr(g, 130, -125, 225, 115, 10); paint(g, '#eef6f0', { edge: P.chequeD, ew: 3 });
      const ak = clamp((t - (tEight - 0.06)) / 0.16);
      if (ak > 0) { g.save(); g.globalAlpha = ak; g.translate(242, -68); g.scale(lerp(1.3, 1, EZ.out(ak)), lerp(1.3, 1, EZ.out(ak))); font(g, 96, 700); g.fillStyle = P.ink; g.fillText('$800', -96, 38); g.restore(); }
      g.restore();
    }
    g.restore();
    lab((g2) => {
      g2.save(); cam(g2, 520, 900, 1.0 + 0.02 * u);
      const a = clamp((t - (tBills - 0.1)) / 0.25);
      if (a > 0) { const p = toPage(340, LINE_A - 10); chip(g2, 'PAY MY MEDICAL BILLS', p[0], p[1] - 150, { size: 80, align: 'c', alpha: a, scale: lerp(0.9, 1, EZ.back(a)) }); }
      g2.restore();
    });
    pop(t, tEight + 0.1, null, 'THEIR OFFER', 540, 1400, { size: 84, align: 'c', bg: P.orange });
  });

  // I · the company's own files: a box, and 700 complaints fanned out into a wall
  const FORMS = (() => { const r = rand(41), cols = 25, rows = 28, out = []; for (let i = 0; i < 700; i++) { const c = i % cols, w = Math.floor(i / cols); out.push({ x: 110 + c * 33.6, y: 330 + w * 31.5, d: r() * 0.5 + (w / rows) * 0.9 + (c / cols) * 0.2, rot: (r() - 0.5) * 0.5 }); } return out; })();
  function formsWall(g, t, t0, o = {}) {
    for (const f of FORMS) {
      const k = clamp((t - t0 - f.d * (o.spread ?? 1)) / 0.35); if (k <= 0) continue;
      const e = EZ.out(k), x = lerp(540, f.x, e), y = lerp(1330, f.y, e);
      g.save(); g.translate(x, y); g.rotate(f.rot * (1 - e) * 3);
      if (o.person && clamp(o.person(f)) > 0.5) {   // the form has become a person: a head and shoulders
        ell(g, 15, 8, 7, 7); g.fillStyle = '#ead9c2'; g.fill(); rr(g, 4, 16, 22, 13, 7); g.fill(); g.restore(); continue;
      }
      rr(g, 0, 0, 29, 27, 2); g.fillStyle = P.letter; g.fill();
      g.fillStyle = 'rgba(35,31,28,0.4)'; g.fillRect(4, 6, 17, 2.5); g.fillRect(4, 12, 21, 2.5); g.fillRect(4, 18, 13, 2.5);
      g.fillStyle = P.orange; g.fillRect(21, 18, 5, 5);
      g.restore();
    }
  }
  shot('I', () => T1('n09') + 0.2, () => CUT('n11'), (g, t, u, d, T) => {
    const tFiles = TW('n10', 'files'), tSeven = TW('n10', 'seven');
    g.fillStyle = '#2c2622'; g.fillRect(0, 0, 1080, 1920);
    const bu = clamp((t - T) / 0.32), bo = clamp((t - (tSeven - 0.4)) / 0.4), tLand = T + 0.37;
    if (bo < 1) {
      g.save(); g.translate(540, lerp(700, 1250, EZ.in(bu)) + 700 * EZ.in(bo)); g.scale(1.35, 1.35);
      rr(g, -170, -30, 340, 220, 8); paint(g, '#b8946a', { edge: '#8f6f4a', ew: 4 }); rr(g, -180, -50, 360, 40, 6); paint(g, '#a7825a');
      font(g, 44, 700, 'Mono'); g.fillStyle = '#3a2614'; g.fillText('FILES 1982–1992', -158, 112);
      g.restore();
    }
    formsWall(g, t, tLand + 0.05);
    pop(t, tSeven, null, '700 BURN COMPLAINTS', 540, 1320, { size: 100, align: 'c', bg: P.orange });
  });

  // J · "a tiny number": the wall shrinks to a speck beside a mountain of cups
  const CUPPAT = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 72; const g = c.getContext('2d');
    g.fillStyle = '#efe9df'; g.beginPath(); g.moveTo(18, 66); g.lineTo(46, 66); g.lineTo(54, 14); g.lineTo(10, 14); g.closePath(); g.fill();
    g.fillStyle = '#c9a77f'; g.fillRect(14, 30, 36, 14); g.fillStyle = '#dcd6cc'; g.fillRect(7, 8, 50, 8);
    return c;
  })();
  // the wall of 700 forms, shrunk about its centre toward one dot (z 0 → 1)
  const WALL_C = [527, 771], DOT = { x: 236, y: 1188, k: 0.011 };
  const wallTf = (g, z) => { g.translate(lerp(WALL_C[0], DOT.x, z), lerp(WALL_C[1], DOT.y, z)); const k = lerp(1, DOT.k, z); g.scale(k, k); g.translate(-WALL_C[0], -WALL_C[1]); };
  // J · "a tiny number": the camera pulls back from the wall into a sea of cups; the 700 is one dot you have to look for
  shot('J', () => CUT('n11'), () => CUT('n12'), (g, t, u, d, T) => {
    g.fillStyle = '#2c2622'; g.fillRect(0, 0, 1080, 1920);
    const z = EZ.io(clamp((t - T) / 1.15));
    const pat = g.createPattern(CUPPAT, 'repeat'), sc = lerp(1.3, 0.4, z);
    pat.setTransform(new DOMMatrix().translate(540, 960).scale(sc).translate(-540, -960));
    g.save(); g.globalAlpha = clamp(z * 2.5); g.fillStyle = pat; g.fillRect(0, 0, 1080, 1920); g.restore();
    if (z < 0.93) { g.save(); wallTf(g, z); formsWall(g, t + 10, 0); g.restore(); }
    else {   // the wall, now a dot: orange (the forms' own mark) so a pause can find it
      g.fillStyle = P.orange; g.fillRect(DOT.x - 5, DOT.y - 5, 10, 10);
      g.beginPath(); g.arc(DOT.x, DOT.y, 22, 0, TAU); g.strokeStyle = 'rgba(244,237,225,0.9)'; g.lineWidth = 3; g.stroke();
    }
    pop(t, T + 0.85, null, '700', DOT.x + 26, DOT.y - 104, { size: 66, align: 'l', bg: P.orange });
    pop(t, T + 0.9, null, 'CUPS SERVED', 540, 760, { size: 140, align: 'c' });
  });

  // K · "each statistic is somebody": the dot opens back into the wall, and the forms become people; the juror leans in
  shot('K', () => CUT('n12'), () => T1('n12') + 0.22, (g, t, u, d, T) => {
    g.fillStyle = '#2c2622'; g.fillRect(0, 0, 1080, 1920);
    const tEach = TW('n12', 'each'), z = 1 - EZ.io(clamp((t - T) / 0.6));
    g.save(); wallTf(g, z); g.globalAlpha = 0.92;
    formsWall(g, t + 10, 0, { person: (f) => (t - (tEach - 0.2) - f.d * 0.8) / 0.2 });
    g.restore();
    const lean = key(t, [[T + 0.1, 0], [T + 0.8, 1, 'back']]);
    upper(g, { ...J1, x: 800, y: 1330, r: 140, s: -1, yaw: -0.7, lean: -0.16 * lean, breath: breath(t, 0.5),
      head: { look: [-0.7, -0.15], eyes: blink(t, [T + 1.8]), brow: -0.45 * lean, frown: true, mouth: 'tight' } });
    lab((g2) => {
      const ws = WB.n12.slice(3).map((w, i) => ({ w: ['Each', 'statistic', 'is', 'somebody', 'badly', 'burned.'][i] || w.w, t0: w.t0 }));
      const a = clamp((t - (tEach - 0.12)) / 0.12);
      rr(g2, 80, 290, 870, 330, 24); g2.fillStyle = `rgba(244,237,225,${(0.96 * a).toFixed(3)})`; g2.fill();
      spoken(g2, t, ws, 515, 400, { size: 84, width: 800, col: P.ink });
      if (a > 0) { font(g2, 40, 400, 'Mono'); g2.fillStyle = P.ink2; g2.globalAlpha = a; g2.fillText('— A JUROR, 1994', 560, 590); g2.globalAlpha = 1; }
    });
  });

  // L · the verdict: the cards come back; the jury's stamp lands on PAY HER; the figure
  shot('L', () => T1('n12') + 0.22, () => T1('n13') - 0.1, (g, t, u, d, T) => {
    const tJury = TW('n13', 'jury'), tMil = TW('n13', 'millions'), tListen = TW('n13', 'make');
    cam(g, 540, 960, 1.05);
    courtFromJury(g, t);
    dim(g, 0.7);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const go = clamp((t - (tMil - 0.25)) / 0.25);
    if (go > 0) dim(g, 0.6 * go);
    const ca = 1 - clamp(go * 2.5);
    g.save();
    cards(g, t, T - 0.4, { fade: clamp((t - (T0('n13') - 0.1)) / 0.3), alpha: ca });
    const su = clamp((t - (T0('n13') - 0.17)) / 0.2);
    if (su > 0) {
      g.save(); g.globalAlpha = clamp(su * 3) * ca; rr(g, 554, 812, 388, 262, 30); g.strokeStyle = P.orange; g.lineWidth = 10; g.stroke(); g.restore();
      g.save(); g.translate(830, 790); g.rotate(0.12); const sc = lerp(1.7, 1, EZ.out(su)); g.scale(sc, sc); g.globalAlpha = clamp(su * 3) * ca;
      rr(g, -118, -36, 236, 72, 12); g.fillStyle = P.orange; g.fill();
      font(g, 48, 700); g.fillStyle = P.paper; g.fillText("JURY'S PICK", -100, 17);
      g.restore();
    }
    g.restore();
    if (go > 0) {
      const sc = lerp(0.7, 1, EZ.back(go));
      g.save(); g.globalAlpha = clamp(go * 3); g.translate(540, 900); g.scale(sc, sc);
      font(g, 180, 700); g.fillStyle = P.orange; const w = g.measureText('$2.7 MILLION').width; g.fillText('$2.7 MILLION', -w / 2, 60);
      g.restore();
      pop(t, TW('n13', 'to') - 0.35, null, '= 2 DAYS OF COFFEE SALES', 540, 1040, { size: 80, align: 'c', bg: P.paper, col: P.ink });
    }
  });

  // M · the judge's cut, then a private settlement
  shot('M', () => T1('n13') - 0.1, () => CUT('n15'), (g, t, u, d, T) => {
    const tCut = TW('n14', 'cut'), tSettled = TW('n14', 'settled');
    g.fillStyle = '#2c2622'; g.fillRect(0, 0, 1080, 1920);
    const tStrike = T1('n13') + 0.04;
    const gv = key(t, [[tStrike - 0.3, 0], [tStrike, 1, 'in'], [tStrike + 0.5, 0.75, 'out']]);
    const hitK = clamp((t - tStrike) / 0.6);
    // the gavel swings from the end of its handle (off to the right) and brings its head down on the block
    const tSeal = TW('n14', 'and') - 0.3, gone = clamp((t - (tSeal - 0.6)) / 0.25);
    g.save(); g.globalAlpha = 1 - gone;
    rr(g, 600, 1232, 230, 48, 16); paint(g, P.woodD);                     // the sound block
    g.save(); g.translate(940, 1170); g.rotate(0.85 * (1 - gv));
    rr(g, -230, -11, 230, 22, 10); paint(g, P.woodL);                     // the handle
    rr(g, -300, -62, 84, 124, 22); paint(g, P.woodD);                     // the head, across the handle
    rr(g, -300, -62, 84, 18, 8); paint(g, P.wood); rr(g, -300, 44, 84, 18, 8); paint(g, P.wood);
    g.restore(); g.restore();
    const k = EZ.io(clamp((t - (tCut - 0.05)) / 0.5));
    g.save(); g.translate(540, 900 + (hitK > 0 && hitK < 0.2 ? Math.sin(hitK * 60) * 8 : 0));
    font(g, lerp(180, 160, k), 700);
    const a1 = 1 - clamp(k * 2), a2 = clamp(k * 2 - 1);
    if (a1 > 0) { g.globalAlpha = a1; g.fillStyle = P.orange; const s = '$2.7 MILLION', w = g.measureText(s).width; g.fillText(s, -w / 2, 60); }
    if (a2 > 0) { g.globalAlpha = a2; g.fillStyle = P.paper; const s = '$480,000', w = g.measureText(s).width; g.fillText(s, -w / 2, 60); }
    g.restore();
    pop(t, T - 1, tCut - 0.15, '= 2 DAYS OF COFFEE SALES', 540, 1040, { size: 80, align: 'c', bg: P.paper, col: P.ink });
    pop(t, tCut + 0.3, tSeal + 0.2, "THE JUDGE'S CUT", 540, 1040, { size: 72, align: 'c', bg: P.paper, col: P.ink });
    const eu = clamp((t - (tSeal - 0.55)) / 0.35), flap = clamp((t - (tSeal - 0.3)) / 0.3);
    if (eu > 0) {
      g.save(); g.translate(540, lerp(2100, 1330, EZ.back(eu)));
      rr(g, -300, -170, 600, 340, 12); paint(g, P.letter);
      poly(g, [[-300, 170], [0, 0], [300, 170]]); paint(g, P.letterD);
      g.save(); g.scale(1, lerp(-1, 1, EZ.io(flap))); poly(g, [[-300, -170], [0, 30], [300, -170]]); paint(g, mix(P.letterD, '#ffffff', 0.25)); g.restore();
      if (flap > 0.95) { ell(g, 0, 30, 34, 34); paint(g, '#9e3b2b'); }
      g.restore();
      pop(t, tSettled, null, 'SETTLED PRIVATELY', 540, 1040, { size: 80, align: 'c', bg: P.paper, col: P.ink });
    }
  });

  // N · the story that spread: 697 words squeezed into 48, and the joke on TV
  shot('N', () => CUT('n15'), () => CUT('n16'), (g, t, u, d, T) => {
    const tFew = TW('n15', 'few'), tPunch = TW('n15', 'made');
    g.fillStyle = '#d8cdbb'; g.fillRect(0, 0, 1080, 1920);
    const tLongE = TWe('n15', 'long');
    const sq = EZ.io(clamp((t - (tFew - 0.3)) / 0.8)), tv = clamp((t - (tLongE + 0.05)) / 0.45);
    g.save(); g.translate(lerp(300, 170, sq), lerp(330, 600, sq)); g.globalAlpha = 1 - clamp(tv * 1.5);
    const colH = lerp(1150, 170, sq), colW = lerp(500, 690, sq);
    rr(g, -40, -40, colW + 80, colH + 120, 6); paint(g, '#f6f1e6');
    font(g, 46, 700); g.fillStyle = P.ink;
    if (sq > 0.5) { g.globalAlpha *= clamp((sq - 0.5) * 4); font(g, 74, 700); g.fillText('WOMAN SPILLS COFFEE,', 0, 56); g.fillText('WINS MILLIONS', 0, 136); g.globalAlpha = 1 - clamp(tv * 1.5); }
    else { g.fillStyle = 'rgba(35,31,28,0.75)'; g.fillRect(0, 0, 420, 34); g.fillRect(0, 52, 300, 34); }
    const n = Math.round(lerp(30, 1, sq));
    g.fillStyle = 'rgba(35,31,28,0.4)'; for (let i = 0; i < n; i++) g.fillRect(0, lerp(130, 170, sq) + i * 32, colW - (i % 4 === 3 ? 140 : 0), 12);
    g.restore();
    pop(t, T + 0.1, tFew - 0.35, 'THE LOCAL PAPER: 697 WORDS', 940, 760, { size: 70, align: 'r' });
    pop(t, tFew + 0.3, tLongE - 0.05, 'SOME CITY PAPERS: 48 WORDS', 940, 860, { size: 72, align: 'r', bg: P.orange });
    if (tv > 0) {
      g.save(); g.translate(540, lerp(1600, 980, EZ.back(tv))); g.globalAlpha = clamp(tv * 3);
      rr(g, -430, -330, 860, 640, 40); paint(g, '#3b3530');
      rr(g, -380, -280, 680, 540, 26); paint(g, '#2a4a63');
      ell(g, 345, -150, 26, 26); paint(g, '#6b625a'); ell(g, 345, -60, 26, 26); paint(g, '#6b625a');
      g.save(); rr(g, -380, -280, 680, 540, 26); g.clip();
      g.fillStyle = '#1a2a38'; ell(g, -80, 40, 70, 82); g.fill(); g.beginPath(); g.moveTo(-250, 300); g.quadraticCurveTo(-80, 60, 90, 300); g.fill();
      rr(g, -40, 70, 14, 120, 6); g.fill(); ell(g, -33, 70, 18, 24); g.fill();
      g.save(); g.translate(130, -170); g.rotate(0.06); rr(g, -10, -10, 200, 130, 6); g.fillStyle = '#f6f1e6'; g.fill();
      font(g, 26, 700); g.fillStyle = P.ink; g.fillText('SPILLS COFFEE,', 6, 30); g.fillText('WINS MILLIONS', 6, 62); g.restore();
      g.restore();
      rr(g, -120, 310, 240, 40, 10); paint(g, '#3b3530');
      g.restore();
      [[150, 560, -0.2], [870, 600, 0.2], [190, 1420, -0.1], [850, 1400, 0.15], [520, 430, 0]].forEach(([x, y, r], i) => {
        const k = clamp((t - (tPunch + 0.1 + i * 0.16)) / 0.18); if (k <= 0) return;
        g.save(); g.translate(x, y); g.rotate(r); const sc = lerp(0.6, 1, EZ.back(k)); g.scale(sc, sc); g.globalAlpha = clamp(k * 3);
        font(g, 90, 700); g.fillStyle = P.ink; g.fillText('HA', -40, 30); g.restore();
      });
    }
  });

  // O · at home: a mug in both hands; the TV's light on her face goes off
  shot('O', () => CUT('n16'), () => CUT('n17'), (g, t, u, d, T) => {
    const tOff = TW('n16', 'said');
    g.fillStyle = '#c9b49a'; g.fillRect(0, 0, 1080, 1920);
    rr(g, 80, 620, 230, 300, 12); paint(g, '#b39b80'); rr(g, 98, 638, 194, 264, 8); paint(g, '#8fa8a0');   // a picture on the wall
    g.save(); cam(g, 540, 1000, 1.03 + 0.02 * u);
    rr(g, 230, 660, 620, 900, 120); paint(g, '#7c5e4a');                      // the armchair
    const mug = [565, 1200];
    upper(g, { ...HER, x: 540, y: 905, r: 112, s: 1, yaw: 0.25, breath: breath(t, 0.4),
      head: { ...HERHEAD, look: t > tOff ? [0.1, 1] : [0.8, 0.2], eyes: blink(t, [T + 0.5, tOff + 0.2]), mouth: 'flat', tilt: t > tOff ? 0.06 : 0 },
      arms: { far: { T: [mug[0] + 62, mug[1] - 6], pose: 'grip', front: true, ang: Math.PI - 0.15 }, near: { T: [mug[0] - 62, mug[1] - 6], pose: 'grip', ang: 0.15 } },
      prop: (g2) => { g2.save(); g2.translate(mug[0], mug[1] - 20); rr(g2, -64, -84, 128, 146, 18); paint(g2, '#d9e2e4', { edge: '#b8c4c7' }); ell(g2, 0, -84, 64, 15); paint(g2, '#5b361d'); g2.restore(); } });
    rr(g, 180, 1080, 150, 520, 60); paint(g, '#6c5040'); rr(g, 760, 1080, 150, 520, 60); paint(g, '#6c5040');   // the chair's arms
    g.restore();
    const on = 1 - clamp((t - tOff) / 0.25), fl = 0.75 + 0.25 * Math.sin(t * 17) * Math.sin(t * 5.3);
    if (on > 0) { const gr = g.createLinearGradient(1080, 900, 300, 900); gr.addColorStop(0, `rgba(127,178,217,${(0.5 * on * fl).toFixed(3)})`); gr.addColorStop(1, 'rgba(127,178,217,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); }
    lab((g2) => {
      const map = ['I', 'was', 'not', 'in', 'it', 'for', 'the', 'money.'];
      const ws = WB.n16.slice(3).map((w, i) => ({ w: map[i] || '', t0: w.t0, br: i === 4 })).filter((w) => w.w);
      const a = clamp((t - (WB.n16[3].t0 - 0.12)) / 0.12);
      rr(g2, 80, 290, 870, 300, 24); g2.fillStyle = `rgba(244,237,225,${(0.95 * a).toFixed(3)})`; g2.fill();
      spoken(g2, t, ws, 515, 400, { size: 84, width: 820, col: P.ink });
      if (a > 0) { font(g2, 38, 400, 'Mono'); g2.globalAlpha = a; g2.fillStyle = P.ink2; g2.fillText('— HER, 1995', 640, 560); g2.globalAlpha = 1; }
    });
  });

  // P · the letter again: its second line, circled
  shot('P', () => CUT('n17'), () => END, (g, t, u, d, T) => {
    const tTurn = TW('n17', 'turn'), tAlso = TW('n17', 'also');
    const z = key(t, [[T + 0.1, 0], [tAlso + 0.2, 1, 'io']]);
    const cB = toPage(330, LINE_B);
    g.save(); cam(g, lerp(520, cB[0], z), lerp(900, cB[1] + 140, z), lerp(1.0, 1.4, z));
    table(g); letter(g);
    underline(g, 1, LINE_A, 'rgba(35,31,28,0.55)');
    const cu = clamp((t - (tAlso + 0.1)) / 0.5);
    if (cu > 0) {
      g.save(); g.translate(cB[0], cB[1] - 4); g.rotate(LETTER.rot);
      g.beginPath(); for (let i = 0; i <= 60 * cu; i++) { const a = -2.6 + (i / 60) * TAU * 1.06, rx = 300 + 8 * Math.sin(i * 0.3), ry = 58; const x = Math.cos(a) * rx, y = Math.sin(a) * ry; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.strokeStyle = P.orange; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
      g.restore();
    }
    g.restore();
    pop(t, tTurn - 0.05, null, 'TURN THE HEAT DOWN', 540, 1240, { size: 100, align: 'c', bg: P.orange });
  });

  // ------------------------------------------------------------------ the film
  const val = (v) => (typeof v === 'function' ? v() : v);
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; window.KIT.clear(g);
      LBL.length = 0;
      let sh = SHOTS[0];
      for (const s of SHOTS) if (t >= val(s.t0)) sh = s;
      const t0 = val(sh.t0), t1 = val(sh.t1), d = Math.max(0.1, t1 - t0);
      g.save(); MODE.pencil = false;
      sh.fn(g, t, clamp((t - t0) / d), d, t0);
      g.restore();
      MODE.pencil = false;
      for (const f of LBL) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); f(g); g.restore(); }
    },
  });

  U.endcard();
  // no film grain: the brief's look is clean flat 2D, and per-frame grain made the H.264 final ~10x larger (121 MB at crf 18)
  C.start();
})();
