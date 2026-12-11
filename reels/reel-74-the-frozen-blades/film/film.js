// Reel 74 · The Frozen Blades. One canvas, every shot a pure function of t (seek(t) contract), keyed to the placed
// narration's word times (film/words.js). No timers, no Math.random, every drawing sealed in save()/restore().
//
// The trick is exact at 30 fps: the saw is 60 teeth at 3,000 rpm (50 turns a second), so between two frames it turns
// 5/3 of a turn, a whole number of teeth: every frame shows the same blade. The story's tube light (100 flashes a second)
// catches it the same way (half a turn, 30 teeth). The phone's helicopter is five blades at 6 turns a second: one blade
// spacing a frame. What eyes see under steady light (the daylight blade) is drawn as a blur, never left to the frame rate.
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, D = window.D, P = D.P;
  const TAU = Math.PI * 2;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '400 30px Mono'];

  // ------------------------------------------------------------------ the clock: everything keys from the words
  const st = (p) => K.pStart(p), en = (p) => K.pEnd(p), wt = (p, i) => K.wordT(p, Math.min(i, K.words(p).length - 1));
  const T = {};
  T.ring0 = en('n01') + 0.05; T.ring1 = st('n02') - 0.05;
  T.reach0 = 1.9; T.grab = st('u01') - 0.16;                 // his hand closes on your wrist just before "Stop!"
  T.face0 = st('u01') - 0.04; T.face1 = en('u01') + 0.12;    // cut to his face for the shout
  T.fz = en('u01') + 0.12;                                   // click: straight from his shout to the frozen moment
  T.push1 = st('n04') - 0.15;                                // push in on the inch, then tilt up to the light
  T.phone0 = st('n05') - 0.3;                                // the helicopter on a phone
  T.strip0 = st('n06') - 0.15;                               // the phone's video breaks into a strip
  T.flick0 = st('n06b') - 0.2;                               // the light's flashes on the blade
  T.teeth0 = st('n07') - 0.25;                               // four teeth, close, flash after flash
  T.eye0 = st('n08') - 0.25;                                 // the viewfinder
  T.uf = en('n08') + 0.42;                                   // click: time runs again
  T.slap = T.uf + 0.5;                                       // his hand on the stop button
  T.win = T.slap + 0.6;                                      // the window pushed open at its seam ("Daylight" follows)
  T.end = C.bt('end');
  const RPS = 50;                                            // the saw: 3,000 rpm

  // the saw's turns since 0, with the coast-down after the stop button (a heavy blade runs on for seconds)
  const COAST = 7.0, PW = 1.2;                              // it stops on "you knew", the dust still flying as she says it
  function sawTurns(t) {
    if (t <= T.slap) return RPS * t;
    const u = Math.min(1, (t - T.slap) / COAST);
    return RPS * T.slap + RPS * COAST * (1 - Math.pow(1 - u, PW + 1)) / (PW + 1);
  }
  const sawRps = (t) => (t <= T.slap ? RPS : RPS * Math.pow(Math.max(0, 1 - (t - T.slap) / COAST), PW));
  const sawAngle = (t) => -TAU * (sawTurns(t) % 1);           // the top of the blade runs left: smaller angles

  // ------------------------------------------------------------------ text helpers (canvas, kinetic)
  // pop: a label that pops in at t0 (a little overshoot), leaves at t1 (lifts and fades)
  function pop(g, t, str, x, y, t0, t1, o = {}) {
    if (t < t0 - 0.02 || (t1 != null && t > t1 + 0.25)) return;
    const pin = D.back(clamp((t - t0) / 0.32), 1.6), pout = t1 == null ? 0 : D.eIn(clamp((t - t1) / 0.22));
    const a = clamp((t - t0) / 0.08) * (1 - pout);
    if (a <= 0.003) return;
    g.save(); g.globalAlpha = a;
    const sc = lerp(0.82, 1, pin);
    g.translate(x, y - 40 * pout); g.scale(sc, sc);
    D.label(g, str, 0, 0, { size: o.size || 110, color: o.color || P.ink, align: o.align || 'left', plate: o.plate, shadow: o.shadow ?? 'rgba(0,0,0,0.55)', shadowBlur: o.shadowBlur ?? 26 });
    g.restore();
  }
  // a line of words, each in on its own word time (words: [[str, t0, colour?], ...])
  function wordsIn(g, t, words, x, y, size, t1, o = {}) {
    let cx = x;
    const gap = size * 0.26;
    const widths = words.map(([s]) => D.measure(g, s, size));
    const total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
    if (o.align === 'center') cx = x - total / 2;
    words.forEach(([s, t0, col], i) => { pop(g, t, s, cx, y, t0, t1, { size, color: col }); cx += widths[i] + gap; });
  }
  // a frame, sealed
  const seal = (g, f) => { g.save(); f(); g.restore(); };

  // ------------------------------------------------------------------ the POV set at the saw
  // o: { t (scene time: dust, glows), a (blade angle), smear, swoosh, win (window open), beamOpen, settle, dust {..},
  //      you (wrist), youS (shoulder), youK (lift scale), youSh (shadow offset), youPose, youDir, hideYou,
  //      unc: { S, T, pose, dir } or { S, clamp, alpha }, ct (the clamp's time), pressed }
  function povSet(g, o) {
    const t = o.t;
    if (o.onlyUnc) return uncArm(o).draw(g);
    D.room(g, { t, day: 0, open: 0 });
    D.windowLeft(g, { open: o.win || 0, t, day: o.day || 0, heli: o.winHeli });
    D.station(g, STN[0], STN[1], o.pressed || 0);
    D.tube(g, 560, 290, 560, { on: o.light ?? 1 });
    D.table(g, { day: 0 });
    D.plank(g, { x: 140, y: 812, w: 300, h: 34 });
    // the blade: crisp under the tube light; inside the sunbeam, what an eye sees in steady light (a blur). The crisp
    // blade is drawn only outside the beam, so no teeth show through the blur.
    const beam = (o.beamOpen || 0) > 0.001 ? D.beamPoly(o.beamOpen) : null;
    const beamPath = () => { g.moveTo(beam[0][0], beam[0][1]); for (let i = 1; i < beam.length; i++) g.lineTo(beam[i][0], beam[i][1]); g.closePath(); };
    if (beam) {
      g.save(); g.beginPath(); g.rect(-400, -400, 1880, 2720); beamPath(); g.clip('evenodd'); D.blade(g, { a: o.a, smear: 0 }); g.restore();
      g.save(); g.beginPath(); beamPath(); g.clip(); D.blade(g, { a: o.a, smear: o.smear || 0, day: 1, swoosh: o.swoosh }); g.restore();
    } else D.blade(g, { a: o.a, smear: 0 });
    D.dust(g, t, o.dust || { amt: 1 });
    if (beam) D.beam(g, o.beamOpen, t, { settle: o.settle ?? 1 });
    // the arms, each with a soft shadow below it (the tube light is high, behind the saw): over the blade the shadow
    // falls well below the hand, so a hand reads as above the teeth, never on them
    const you = o.hideYou ? null : youArm(o), unc = o.unc ? uncArm(o) : null;
    if (you) shadow(g, (s) => D.arm(s, you), ...(o.youSh || [10, 28]));
    if (unc) shadow(g, (s) => unc.draw(s), 14, 44);
    if (you) D.arm(g, you);
    if (unc) unc.draw(g);
  }
  // a soft shadow: the drawing in black, blurred, offset (drawn whole on its own canvas first, so overlaps don't darken)
  let SHC = null;
  function shadow(g, draw, dx, dy, a = 0.3, blur = 10) {
    const W = g.canvas.width, H = g.canvas.height;
    if (!SHC || SHC.width !== W || SHC.height !== H) { SHC = document.createElement('canvas'); SHC.width = W; SHC.height = H; }
    const s = SHC.getContext('2d'), m = g.getTransform();
    s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, W, H);
    s.setTransform(m); s.translate(dx, dy); draw(s);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.filter = `brightness(0) blur(${(blur * Math.hypot(m.a, m.b)).toFixed(2)}px)`; g.drawImage(SHC, 0, 0); g.restore();
  }
  function youArm(o) {
    const k = o.youK || 1;
    return { S: o.youS || YOU_S0, T: o.you || YOU_REST, a: YOU_A, b: YOU_B, bend: 1, w: 185 * k, sleeve: P.you, sleeveLo: P.youLo, cuff: 0.66, pose: o.youPose || 'reach', s: 112 * k, handDir: o.youDir };
  }
  // his arm: from the left, his shoulder off the frame. Clamping, his hand is drawn round your forearm (gripOver).
  function uncArm(o) {
    const u = o.unc, S = u.S || UNC_SG, al = u.alpha ?? 1;
    if (u.clamp) {
      const c = clampAt(o.ct);
      return { draw: (g) => { g.save(); g.globalAlpha *= al; D.arm(g, { S, T: c.wj, a: UNC_A, b: UNC_B, bend: 1, w: 160, sleeve: P.unc, sleeveLo: P.uncLo, check: P.uncLine, cuff: 0.6, noHand: true }); D.gripOver(g, c.at, c.F, AW, GS, { from: 1 }); g.restore(); } };
    }
    return { draw: (g) => D.arm(g, { S, T: u.T, a: UNC_A, b: UNC_B, bend: u.bend ?? 1, w: 160, sleeve: P.unc, sleeveLo: P.uncLo, check: P.uncLine, cuff: 0.6, pose: u.pose || 'grip', s: 104, handDir: u.dir }) };
  }

  // ------------------------------------------------------------------ the arms
  // Your right arm comes from below the frame, bottom right; your shoulder leans in as you reach. At rest your hand
  // hovers over the table's near side. On "Too late" it lifts, swings out round the blade's end (turned up, lifted: a
  // little bigger, its shadow far below) and over the top, then creeps on toward the wood; your eyes follow it (the view
  // pans right and back). His hand catches your wrist there, both hands clear of the teeth. No hand ever crosses or
  // touches the teeth (checked frame by frame against the blade's outline). When time runs again your hand is pulled back
  // out of the frame.
  const YOU_REST = [860, 1330], YOU_OVER = [780, 740], YOU_G = [600, 640], YOU_OUT = [1330, 2230];
  const YOU_PATH = [[1000, 1345], [1080, 1350], [1120, 1200], [1125, 1030], [1060, 840], [910, 755]];   // round the blade's end
  const YOU_S0 = [1150, 2150], YOU_S1 = [1100, 1890], YOU_A = 760, YOU_B = 640, REACH = 0.7, PULL = 0.42, PANX = 252;
  const UNC_SG = [-170, 420], UNC_SR = [-200, 600], UNC_A = 440, UNC_B = 400;   // his shoulder: leaning in to grab; turned to the wall
  // a smooth path through points (Catmull-Rom), u 0..1
  function crom(P, u) {
    const n = P.length - 1, x = Math.min(u * n, n - 1e-9), i = Math.floor(x), f = x - i;
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)];
    return [0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * f * f * f));
  }
  // the view follows your hand out to the right as it lifts, and back as it creeps over the top
  const panX = (t) => PANX * D.sm(st('n02') - 0.1, st('n02') + 0.4, t) * (1 - D.sm(st('n02') + REACH, T.grab - 0.6, t));
  const bez = (p0, p1, p2, p3, u) => { const v = 1 - u; return [0, 1].map((i) => v * v * v * p0[i] + 3 * v * v * u * p1[i] + 3 * v * u * u * p2[i] + u * u * u * p3[i]); };
  const reachK = (t) => clamp((t - st('n02')) / REACH);
  const pullK = (t) => (t <= T.uf ? 0 : D.eOut((t - T.uf - 0.02) / PULL));
  function youShoulder(t) {
    const k = D.mj(reachK(t)) * (1 - pullK(t));
    return [lerp(YOU_S0[0], YOU_S1[0], k), lerp(YOU_S0[1], YOU_S1[1], k)];
  }
  // how far your hand is lifted (0..1): it rises to go over the blade's end, and again as it's pulled away
  const youLift = (t) => Math.max(Math.sin(Math.PI * reachK(t)), t > T.uf ? Math.sin(Math.PI * clamp((t - T.uf - 0.02) / PULL)) : 0);
  // its shadow's offset: close under the hovering hand at rest, far below it over the blade
  function youShadow(t) {
    const over = D.sm(st('n02') + 0.1, st('n02') + 0.5, t) * (1 - pullK(t));
    const h = Math.max(0.12 + 0.43 * over, youLift(t));
    return [8 + 12 * h, 22 + 50 * h];
  }
  function youWrist(t) {
    const r0 = st('n02'), rest = (tt) => [YOU_REST[0], YOU_REST[1] + 5 * Math.sin(tt * 2.1)];
    if (t < r0) return rest(t);
    if (t < r0 + REACH) return crom([rest(r0), ...YOU_PATH, YOU_OVER], D.mj(reachK(t)));
    if (t < T.grab) { const u = D.eIO((t - r0 - REACH) / (T.grab - r0 - REACH)); return [lerp(YOU_OVER[0], YOU_G[0], u), lerp(YOU_OVER[1], YOU_G[1], u)]; }
    // his grab yanks it up and back a little (away from the teeth), settling
    const u = clamp(D.back((t - T.grab - 0.03) / 0.3, 1.2), 0, 1.2);
    return [YOU_G[0] + 34 * u, YOU_G[1] - 22 * u];
  }
  // where his hand clamps: a point on your forearm just behind the wrist, and his wrist on his side of it (gripOver's own geometry)
  const GS = 100, AW = 94;
  function clampAt(t) {
    const J = D.ik(youShoulder(t), youWrist(t), YOU_A, YOU_B, 1), w = J.W, F = Math.atan2(w[1] - J.E[1], w[0] - J.E[0]);
    const at = [w[0] - Math.cos(F) * 55, w[1] - Math.sin(F) * 55];
    const ux = Math.cos(F), uy = Math.sin(F), half = AW / 2 / GS;
    return { at, F, wj: [at[0] + uy * (half + 0.95) * GS, at[1] - ux * (half + 0.95) * GS] };
  }
  function uncleHand(t) {
    // from off the left edge, landing exactly where the clamp will be drawn
    const end = clampAt(T.grab).wj, k = D.eOut((t - (T.grab - 0.36)) / 0.36);
    return [lerp(-260, end[0], k), lerp(470, end[1], k)];
  }
  // your hand bends toward the wood as it reaches (within a wrist's range); rising past the blade's end it turns up
  function youDir(t) {
    const w = youWrist(t), e = D.ik(youShoulder(t), w, YOU_A, YOU_B, 1).E, fore = Math.atan2(w[1] - e[1], w[0] - e[0]);
    const k = D.sm(st('n02') + 0.3, st('n02') + 1.2, t), d = fore + (-2.62 - fore) * 0.55 * k;
    const u = reachK(t), up = D.sm(0.18, 0.42, u) * (1 - D.sm(0.72, 0.95, u));
    return d + 0.85 * up * (-Math.PI / 2 - d);
  }
  function uncShoulder(t) {
    const k = t <= T.uf + 0.06 ? 0 : D.mj((t - T.uf - 0.06) / (T.slap - T.uf - 0.06));
    return [lerp(UNC_SG[0], UNC_SR[0], k), lerp(UNC_SG[1], UNC_SR[1], k)];
  }

  // ------------------------------------------------------------------ shots
  // 1 · frame 0 to the grab: the test, the reach (POV at the saw)
  function shotSaw(g, t) {
    const base = { t, ct: t, a: sawAngle(t), you: youWrist(t), youS: youShoulder(t), youK: 1 + 0.12 * youLift(t), youSh: youShadow(t), youPose: 'reach', youDir: youDir(t) };
    seal(g, () => {
      K.cam(g, { s: 1 + 0.04 * D.sm(st('n02') + REACH, T.grab, t), ox: 560, oy: 1000, x: -panX(t) });   // a slow push in as your hand creeps on
      const grabbing = t >= T.grab - 0.36;
      // his hand: open as it comes in, the grip from the frame it lands (a two-frame crossfade)
      const xf = clamp((t - T.grab + 1 / 30) / (2 / 30)), open = { S: UNC_SG, T: uncleHand(t), pose: 'flat', dir: 0.2 };
      if (grabbing && xf > 0 && xf < 1) {
        povSet(g, { ...base, unc: open });
        povSet(g, { ...base, unc: { S: UNC_SG, clamp: true, alpha: xf }, onlyUnc: true });
      } else povSet(g, { ...base, unc: grabbing ? (xf >= 1 ? { S: UNC_SG, clamp: true } : open) : null });
    });
    // the question and the pick
    pop(g, t, 'IS IT RUNNING?', 80, 470, -1, T.ring1 + 0.12, { size: 132 });
    const c0 = wt('n01', 8);                                 // "running": the chips arrive with the words
    chips(g, t, c0, T.ring1 + 0.12);
  }
  function chips(g, t, t0, t1) {
    const items = [['RUNNING', 80], ['OFF', 420]];
    items.forEach(([s, x], i) => {
      const a0 = t0 + i * 0.22;
      if (t < a0 - 0.02 || t > t1 + 0.25) return;
      const pin = D.back(clamp((t - a0) / 0.3), 1.7), pout = D.eIn(clamp((t - t1) / 0.22));
      seal(g, () => {
        g.globalAlpha = clamp((t - a0) / 0.08) * (1 - pout);
        const sc = lerp(0.7, 1, pin); g.translate(x, 560); g.scale(sc, sc);
        const w = D.measure(g, s, 72) + 70;
        g.fillStyle = 'rgba(8,26,33,0.72)'; D.rrect(g, 0, -64, w, 88, 44); g.fill();
        g.strokeStyle = P.ink; g.lineWidth = 5; D.rrect(g, 0, -64, w, 88, 44); g.stroke();
        D.label(g, s, 35, 0, { size: 72 });
      });
    });
    // the ring: it runs out while you answer
    if (t >= T.ring0 - 0.1 && t <= t1 + 0.25) {
      const k = clamp((t - T.ring0) / (T.ring1 - T.ring0)), a = 1 - D.eIn(clamp((t - t1) / 0.22));
      seal(g, () => {
        g.globalAlpha = a * clamp((t - T.ring0 + 0.1) / 0.1);
        g.translate(800, 538);
        g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.stroke();
        g.strokeStyle = P.accent; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 44, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); g.stroke();
      });
    }
  }

  // 2 · his face: "Stop! It's on!"
  function shotFace(g, t) {
    seal(g, () => {
      // dark wall, the tube light behind him
      g.fillStyle = P.wall; g.fillRect(0, 0, 1080, 1920);
      D.tube(g, 640, 420, 620, { on: 1 });
      const ws = K.words('u01');
      // mouth: 'Stop' → oh then shut (p), "It's" → ee, "on" → ah; held shut between words
      let m = 0;
      const at = (i) => ws[Math.min(i, ws.length - 1)];
      const w0 = at(0), w1 = at(1), w2 = at(2);
      if (t >= w0.t0 && t < w0.t1 - 0.06) m = 1; else if (t >= w1.t0 && t < w1.t1) m = 3; else if (t >= w2.t0 && t < w2.t1 + 0.08) m = 2;
      const lean = D.back(clamp((t - T.face0) / 0.25), 1.3);        // a quick lean in, settling
      D.uncleHead(g, { x: 470 + 26 * lean, y: 1280, s: 1.55, mouth: m, eyes: 1, brow: 1, tilt: 0.04 - 0.03 * lean });
      // the room's cold light on his shoulders
      const vg = g.createLinearGradient(0, 0, 0, 1920); vg.addColorStop(0, 'rgba(8,26,33,0)'); vg.addColorStop(1, 'rgba(8,26,33,0.5)');
      g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
    });
    const ws = K.words('u01');
    wordsIn(g, t, [['STOP!', ws[0].t0 - 0.05, P.danger], ["IT'S", ws[Math.min(1, ws.length - 1)].t0 - 0.05], ['ON!', ws[Math.min(2, ws.length - 1)].t0 - 0.05, P.danger]], 540, 1480, 150, null, { align: 'center' });
  }

  // the frozen moment, rendered once into its own canvas (it is the same picture every frame)
  let FROZEN = null;
  function frozen() {
    if (FROZEN) return FROZEN;
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
    const g = c.getContext('2d');
    const t = T.fz, tc = T.grab + 0.04;
    povSet(g, { t, ct: tc, a: sawAngle(t), you: youWrist(tc), youS: youShoulder(tc), youSh: youShadow(tc), youPose: 'reach', youDir: youDir(tc), unc: { S: UNC_SG, clamp: true } });
    FROZEN = c; return c;
  }
  // the photo: the frozen picture with a white border, a little faded; cam: { s, x, y } inside it
  function photo(g, cam, o = {}) {
    seal(g, () => {
      g.fillStyle = '#05121a'; g.fillRect(0, 0, 1080, 1920);
      const s = cam.s || 1;
      g.translate(540 + (cam.x || 0), 960 + (cam.y || 0)); g.rotate(cam.r || 0); g.scale(s, s); g.translate(-540, -960);
      const b = o.border ?? 1;
      if (b > 0.001) { g.fillStyle = P.paper; g.fillRect(-26 * b, -26 * b, 1080 + 52 * b, 1920 + 52 * b); }
      g.filter = `saturate(${o.sat ?? 0.55}) brightness(${o.bright ?? 0.96})`;
      g.drawImage(frozen(), 0, 0);
      g.filter = 'none';
      if (o.dark) { g.fillStyle = `rgba(3,12,16,${o.dark})`; g.fillRect(0, 0, 1080, 1920); }
    });
  }

  // 3 · the freeze: click, the photo, a push in on the inch, then up to the light
  const INCH = [585, 820];                                   // the gap between the hands and the teeth
  function shotFreeze(g, t) {
    const k1 = D.eIO((t - T.fz - 0.1) / (T.push1 - T.fz)), k2 = D.eIO((t - T.push1) / 1.2);
    // inside the photo: from the whole frame to the gap between your fingers and the teeth, then up to the tube light
    const s = lerp(0.9, 1.55, k1) * lerp(1, 0.92, k2);
    const x = lerp(0, (540 - INCH[0]) * 1.55, k1), y = lerp(0, (960 - INCH[1]) * 1.55, k1) + lerp(0, 216, k2);
    photo(g, { s, x: x + lerp(0, 40, k2), y, r: lerp(-0.025, 0, k1) }, { border: 1 - D.ss(k2 * 1.6) });      // inside the photo, its edge falls away
    // the flash of the click
    const fl = clamp(1 - (t - T.fz) / 0.18);
    if (fl > 0) { g.fillStyle = `rgba(255,255,255,${0.95 * fl})`; g.fillRect(0, 0, 1080, 1920); }
    // the helicopter drowned it out: two sound lines, the saw's thin whine under the helicopter's roar
    soundLines(g, t, st('n03'), en('n03') + 0.15);
    wordsIn(g, t, [['WHY', wt('n04', 1) - 0.05], ['DID', wt('n04', 2)], ['IT', wt('n04', 3)]], 540, 1330, 140, T.phone0 + 0.05, { align: 'center' });
    wordsIn(g, t, [['LOOK', wt('n04', 4)], ['STILL?', wt('n04', 5), P.accent]], 540, 1480, 140, T.phone0 + 0.05, { align: 'center' });
  }
  function soundLines(g, t, t0, t1) {
    if (t < t0 - 0.1 || t > t1 + 0.3) return;
    const a = clamp((t - t0 + 0.1) / 0.2) * (1 - clamp((t - t1) / 0.3));
    seal(g, () => {
      g.globalAlpha = a;
      g.translate(0, -60);                                    // low, over the empty table: the hands and the gap stay clear
      g.fillStyle = 'rgba(5,18,26,0.78)'; D.rrect(g, 80, 1230, 870, 290, 30); g.fill();
      // the saw: a thin fast whine
      g.strokeStyle = P.cold; g.lineWidth = 4; g.beginPath();
      for (let x = 0; x <= 700; x += 4) { const y = 1300 + 10 * Math.sin(x * 0.42 + t * 40); x === 0 ? g.moveTo(220 + x, y) : g.lineTo(220 + x, y); }
      g.stroke();
      // the helicopter: a big slow roar that swallows it
      const grow = D.eOut((t - t0) / 0.9);
      g.strokeStyle = P.accent; g.lineWidth = 10; g.beginPath();
      for (let x = 0; x <= 700; x += 6) { const y = 1410 + grow * 70 * Math.sin(x * 0.045 - t * 9) * (0.7 + 0.3 * Math.sin(x * 0.013 + t * 3)); x === 0 ? g.moveTo(220 + x, y) : g.lineTo(220 + x, y); }
      g.stroke();
      D.label(g, 'SAW', 110, 1314, { size: 40, color: P.cold });
      D.label(g, 'HELICOPTER', 110, 1500, { size: 40, color: P.accent });
    });
  }

  // 4 · the helicopter on a phone: its rotor slows, and locks still while it climbs
  const ROT = 6;                                   // rotor turns a second: one blade spacing (1/5 turn) per frame at 30 fps
  function rotorTurns(t) {
    // a little over the locking speed at first, easing down onto it: the blades seem to slow, then lock
    const d = 1.15, k = 2.4, u = Math.max(0, t - T.phone0);
    return (ROT * t + (d / k) * (1 - Math.exp(-k * u))) % 1;
  }
  function phoneScreen(g, x, y, w, h, t) {
    const climb = D.eIO((t - T.phone0) / 4.5);
    const sky = g.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, '#79c9ec'); sky.addColorStop(1, '#cdefff');
    g.fillStyle = sky; g.fillRect(x, y, w, h);
    const gy = y + h * 0.74 + 140 * climb;                     // the ground sinks as it climbs
    g.fillStyle = P.tree; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(x + i * 100 + 20, gy - 20, 70, 30, 0, 0, TAU); g.fill(); }
    g.fillStyle = P.field; g.fillRect(x, gy, w, h); g.fillStyle = P.fieldLo; g.fillRect(x, gy + 90, w, h);
    // the crowd at the field's edge: scarves out in the downwash; one maroon cap held on (the season's thief, tiny)
    const flap = Math.sin(t * 22);
    const crowd = [[0.12, '#7d5aa6', 'scarf'], [0.2, '#c0584a', null], [0.3, '#3d8a8f', 'scarf'], [0.62, '#d0a43c', 'scarf'], [0.71, '#5a6b7a', null], [0.8, '#8a4f7d', 'scarf']];
    crowd.forEach(([u, col, sc], i) => D.villager(g, x + w * u, gy + 40, 0.9, { body: col, scarf: sc ? '#f0e6d6' : null, flap: flap * (i % 2 ? 1 : -1), hair: true }));
    D.villager(g, x + w * 0.9, gy + 44, 0.78, { body: '#6d6a63', cap: true });
    D.helicopter(g, x + w * 0.52, y + h * 0.44 - 170 * climb, 1.22, { rotor: rotorTurns(t), tilt: -0.03 });
    // dust rings on the grass under it
    g.strokeStyle = 'rgba(255,240,200,0.35)'; g.lineWidth = 6;
    for (let i = 0; i < 3; i++) { const r = ((t * 140 + i * 90) % 270); g.beginPath(); g.ellipse(x + w * 0.5, gy + 30, r * 1.8, r * 0.3, 0, 0, TAU); g.stroke(); }
    // a recording dot and timer, our own
    g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(x + 60, y + 90, 12, 0, TAU); g.fill();
    D.label(g, '00:0' + Math.floor(clamp(t - T.phone0 + 3, 0, 9)), x + 84, y + 104, { size: 38, fam: 'Mono', weight: 400, stretch: 'normal' });
  }
  function shotPhone(g, t) {
    const inK = D.back((t - T.phone0) / 0.45, 1.2);
    // the photo slides out left as the phone slides in from the right
    if (t < T.phone0 + 0.45) seal(g, () => { g.translate(-1100 * D.eIn((t - T.phone0) / 0.45), 0); photo(g, { s: 0.92 * 1.0, x: 40, y: 640 }); });
    seal(g, () => {
      g.translate(1100 * (1 - clamp(inK, 0, 1.1)), 0); g.rotate(0.04 * (1 - clamp(inK, 0, 1)));
      D.phone(g, 250, 330, 580, 1050, (gg, x, y, w, h) => phoneScreen(gg, x, y, w, h, t));
    });
    pop(g, t, 'THE SAME TRICK', 540, 1490, wt('n05', 1), T.strip0 + 0.1, { size: 104, align: 'center', color: P.accent });
  }

  // 5 · "a phone video is just still pictures": the video breaks into a big film roll running up the frame,
  //     frame after frame the same helicopter (a touch higher each time), its blades in the same place in every one
  function shotStrip(g, t) {
    const k = D.eIO((t - T.strip0) / 0.6);
    // the phone shrinks away as its picture becomes the roll's first frame
    seal(g, () => { g.globalAlpha = 1 - k; g.translate(540, 900); g.scale(1 - 0.25 * k, 1 - 0.25 * k); g.translate(-540, -900); D.phone(g, 250, 330, 580, 1050, (gg, x, y, w, h) => phoneScreen(gg, x, y, w, h, T.strip0)); });
    const FW = 780, FH = 560, GAP = 34, X = 150, PITCH = FH + GAP;
    const run = (t - T.strip0) * 330;                                  // the roll runs up
    seal(g, () => {
      g.globalAlpha = k;
      // the roll's base and its sprocket holes, full height
      g.fillStyle = '#14171a'; g.fillRect(X - 70, -20, FW + 140, 1960);
      g.fillStyle = '#e9e2d3';
      const hp = 46, off = (run % hp + hp) % hp;
      for (let y = -hp; y < 1980; y += hp) { D.rrect(g, X - 52, y - off, 30, 22, 5); g.fill(); D.rrect(g, X + FW + 22, y - off, 30, 22, 5); g.fill(); }
      const first = Math.floor((run - 200) / PITCH) - 1;
      for (let i = first; i < first + 6; i++) {
        const y = 200 + i * PITCH - run;
        if (y > 1960 || y + FH < -40) continue;
        g.save(); g.beginPath(); g.rect(X, y, FW, FH); g.clip();
        g.translate(X, y); g.scale(FW / 580, FW / 580); g.translate(-250, -330 - 210);
        phoneScreen(g, 250, 330, 580, 1050, T.phone0 + 2.6 + Math.max(0, i) / 30);   // every frame: the rotor in the same place
        g.restore();
        // the frame's number on the roll's edge, like film stock
        D.label(g, String(((i % 30) + 30) % 30 + 1).padStart(2, '0'), X + FW - 62, y + FH - 16, { size: 30, fam: 'Mono', weight: 400, stretch: 'normal', color: '#ffffff', plate: 'rgba(10,14,16,0.6)' });
      }
    });
    // a dark band behind the words
    if (t > wt('n06', 4) - 0.2) { const a = clamp((t - wt('n06', 4) + 0.2) / 0.2); g.fillStyle = `rgba(4,10,13,${0.78 * a})`; g.fillRect(0, 1180, 1080, 330); }
    pop(g, t, '30 PICTURES', 80, 1310, wt('n06', 4), T.flick0 + 0.15, { size: 140, color: P.ink });
    pop(g, t, 'A SECOND', 80, 1440, wt('n06', 5) + 0.05, T.flick0 + 0.15, { size: 140, color: P.accent });
  }

  // 6 · the light's flashes: in the dark, the blade turns; each flash catches it with its teeth in the same place
  const FLASH = 0.62;                                          // the flicker, slowed down: one flash every 0.62 s on screen
  function shotFlicker(g, t) {
    const u = t - T.flick0;
    const ph = (u % FLASH) / FLASH, flash = D.sm(0, 0.03, ph) * (1 - D.sm(0.3, 0.38, ph));
    // slowed down: between flashes the blade turns exactly one tooth
    const a0 = sawAngle(T.fz), a = a0 - TAU / 60 * (u / FLASH);
    seal(g, () => {
      K.cam(g, { s: 1.12, ox: 560, oy: 900 });
      D.room(g, { t: T.fz, day: 0, open: 0 });
      D.windowLeft(g, { open: 0, t: T.fz });
      D.station(g, STN[0], STN[1], 0);
      D.tube(g, 560, 300, 520, { on: flash });
      D.table(g, {});
      D.plank(g, { x: 120, y: 868, w: 300, h: 40 });
      // in a flash: the blade, crisp, teeth back in place; between flashes the room goes dark and only a faint
      // ghost of the blade turns
      g.globalAlpha = flash; D.blade(g, { a: Math.round((a - a0) / (TAU / 60)) * (TAU / 60) + a0, lit: 1 }); g.globalAlpha = 1;
      g.fillStyle = `rgba(3,12,16,${0.9 * (1 - flash)})`; g.fillRect(-200, -200, 1480, 2320);
      D.tube(g, 560, 300, 520, { on: flash });
      g.globalAlpha = 0.14 * (1 - flash); D.blade(g, { a, lit: 1 }); g.globalAlpha = 1;
    });
    pop(g, t, 'THE LIGHT FLICKERS', 80, 1300, wt('n06b', 5), T.teeth0 + 0.1, { size: 112 });
    pop(g, t, '100 TIMES A SECOND', 80, 1420, wt('n06b', 7), T.teeth0 + 0.1, { size: 112, color: P.accent });
    pop(g, t, 'TOO FAST TO NOTICE', 80, 1510, wt('n06b', 9), T.teeth0 + 0.1, { size: 64, color: P.cold });
  }

  // 7 · four teeth, close: in the dark the blade slides one tooth along; each flash lights the whole frame and shows the
  //     same picture, while the ring rides the tooth it started on. Three hops, then it holds and keeps flashing.
  function shotTeeth(g, t) {
    const u = t - T.teeth0, CYC = 1.35, HOPS = 2;                    // two hops across three teeth, then it holds and keeps flashing
    const n0 = Math.floor(u / CYC), n = Math.min(HOPS, n0), hold = n0 >= HOPS;
    const ph = hold ? 0.95 : (u % CYC) / CYC, hph = (u % CYC) / CYC;
    const flash = hold ? Math.exp(-((hph + 0.4) % 1) * 5) : ph > 0.6 ? Math.exp(-(ph - 0.6) * 6) : (n === 0 && ph < 0.12 ? 1 - ph / 0.12 : 0);
    const slide = hold ? 0 : D.eIO(clamp((ph - 0.05) / 0.5));
    const shift = n + slide;
    const lit = 0.14 + 0.86 * clamp(flash);
    let tip = null;
    seal(g, () => {
      // the room behind: deep teal in the dark, cold white in a flash
      const bg = g.createLinearGradient(0, 0, 0, 1920);
      bg.addColorStop(0, D.mix('#041a24', '#d8fff4', clamp(flash))); bg.addColorStop(1, D.mix('#02101a', '#5fd8bd', clamp(flash)));
      g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
      tip = D.teethClose(g, { shift, lit, mark: 1, y: 900 });
      // each flash throws a bright sheen across the steel
      if (flash > 0.02) {
        g.save(); g.globalCompositeOperation = 'lighter';
        const sh = g.createLinearGradient(160, 1200, 760, 1900);
        sh.addColorStop(0.3, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, `rgba(255,255,255,${0.35 * flash})`); sh.addColorStop(0.7, 'rgba(255,255,255,0)');
        g.fillStyle = sh; g.fillRect(0, 1180, 1080, 740); g.restore();
      }
      // the flash itself: the whole frame goes cold white for a beat
      if (flash > 0.02) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(160,255,225,${0.3 * flash})`; g.fillRect(0, 0, 1080, 1920); g.globalCompositeOperation = 'source-over'; }
      if (tip) {
        g.strokeStyle = P.accent; g.lineWidth = 13; g.beginPath(); g.arc(tip[0], tip[1], 96, 0, TAU); g.stroke();
        if (!hold && ph > 0.05 && ph < 0.58) {
          const kk = Math.sin(Math.PI * clamp((ph - 0.05) / 0.53));
          const x0 = tip[0] + 300 * slide, x1 = x0 - 300;
          g.globalAlpha = 0.95 * kk; g.strokeStyle = P.accent; g.setLineDash([18, 16]); g.lineWidth = 8;
          g.beginPath(); g.moveTo(x0, tip[1] - 150); g.quadraticCurveTo((x0 + x1) / 2, tip[1] - 290, x1, tip[1] - 150); g.stroke();
          g.setLineDash([]); g.globalAlpha = 1;
        }
      }
    });
    pop(g, t, 'ONE TOOTH ALONG', 540, 420, wt('n07', 7) - 0.05, wt('n07', 12), { size: 110, align: 'center', color: P.accent });
    pop(g, t, 'SAME PICTURE', 540, 1460, wt('n07', 11), T.eye0 + 0.1, { size: 160, align: 'center' });
  }

  // 8 · "That light turned your eyes into a camera": the viewfinder closes round the frozen picture
  function shotEye(g, t) {
    const k = D.back((t - T.eye0) / 0.5, 1.1);
    photo(g, { s: 0.94, y: 0, x: 0 }, { sat: 0.7, bright: 0.98, border: 0 });
    // the tube light still pulsing, slowed
    const ph = ((t - T.eye0) % 0.5) / 0.5, fl = Math.exp(-ph * 8);
    g.fillStyle = `rgba(200,255,240,${0.1 * fl})`; g.fillRect(0, 0, 1080, 1920);
    // corner brackets
    seal(g, () => {
      g.strokeStyle = P.ink; g.lineWidth = 12; g.lineCap = 'round';
      const inset = lerp(-80, 130, clamp(k, 0, 1.1)), L = 120, x0 = inset, y0 = 300 + inset * 0.5, x1 = 1080 - inset, y1 = 1540 - inset * 0.5;
      for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
        g.beginPath(); g.moveTo(x, y + sy * L); g.lineTo(x, y); g.lineTo(x + sx * L, y); g.stroke();
      }
    });
    pop(g, t, 'YOUR EYES', 540, 860, wt('n08', 3) - 0.05, T.uf - 0.1, { size: 170, align: 'center' });
    pop(g, t, 'BECOME A CAMERA', 540, 1020, wt('n08', 5) - 0.05, T.uf - 0.1, { size: 118, align: 'center', color: P.accent });
    pop(g, t, 'the stroboscopic effect', 540, 1140, wt('n08', 5) + 0.15, T.uf - 0.1, { size: 58, align: 'center', color: P.cold });
  }

  // 9 · click, time runs again: he slaps the saw's stop button on the wall and pushes the window open at its seam; the
  //     sunbeam sweeps in, and where it lands the "still" blade melts into a blur. It slows into teeth, and stops.
  //     His hand goes round by the wall the whole way, never over the blade; yours is pulled back out of the frame.
  const STN = [72, 690], SEAM = [(D.WIN.x0 + D.WIN.x1) / 2, 560];
  const HIT = [STN[0] + 40, STN[1] + 63], PUSH = [SEAM[0] - 40, SEAM[1] + 70];   // his wrist: palm on the red button; at the seam
  function uncleReveal(t) {
    const S = uncShoulder(t), fromW = clampAt(T.grab + 0.04).wj, rel = T.uf + 0.06;
    if (t < rel) return { S, clamp: true };          // still holding your wrist as time runs again
    if (t < T.slap) { const u = D.mj((t - rel) / (T.slap - rel)); return { S, T: [lerp(fromW[0], HIT[0], u), lerp(fromW[1], HIT[1], u) - 70 * Math.sin(Math.PI * u)], pose: 'flat', dir: lerp(-0.68, -2.35, u) }; }
    if (t < T.slap + 0.2) { const k = Math.sin(Math.PI * (t - T.slap) / 0.2); return { S, T: [HIT[0] - 7 * k, HIT[1] - 9 * k], pose: 'flat', dir: -2.35 }; }
    if (t < T.win) { const u = D.mj((t - T.slap - 0.2) / (T.win - T.slap - 0.2)); return { S, T: [lerp(HIT[0], PUSH[0], u), lerp(HIT[1], PUSH[1], u) + 40 * Math.sin(Math.PI * u)], pose: 'flat', dir: lerp(-2.35, -1.25, u) }; }
    const u = D.back((t - T.win) / 0.35, 1.2);                             // the push: a short shove that settles
    return { S, T: [PUSH[0] + 16 * u, PUSH[1] - 22 * u], pose: 'flat', dir: -1.25 };
  }
  // as time runs again your hand is pulled back: up off his grip, then down past the blade's end and out of the frame
  // (fast, mostly under the click's white flash)
  function pullBack(t) { return bez(youWrist(T.grab + 0.04), [880, 700], [1010, 1150], YOU_OUT, pullK(t)); }
  function shotReveal(g, t) {
    const live = clamp((t - T.uf) / 0.25);
    const winOpen = clamp((t - T.win - 0.05) / 1.7);                    // the leaves swing open slowly, the beam widening
    const rps = sawRps(t), sp = rps / RPS, smear = TAU * rps * 0.045;   // what an eye sees in steady light: ~45 ms of turning
    const swoosh = 1.1 * (sawTurns(t) / RPS);                           // the drawn spin arcs: a stylised 1.1 turns a second, slowing with the blade
    const tc = T.grab + 0.04, w = pullBack(t), S = youShoulder(t), pk = pullK(t);
    // your hand keeps its bend off the forearm as it's pulled away, easing straight
    const fore = (Sh, W) => { const e = D.ik(Sh, W, YOU_A, YOU_B, 1).E; return Math.atan2(W[1] - e[1], W[0] - e[0]); };
    const dir = fore(S, w) + (youDir(tc) - fore(youShoulder(tc), youWrist(tc))) * (1 - pk);
    seal(g, () => {
      K.cam(g, { s: lerp(1.0, 1.05, D.eIO((t - T.uf) / 6)), ox: 520, oy: 1000 });
      povSet(g, { t, ct: tc, a: sawAngle(t), smear, swoosh, win: winOpen, beamOpen: winOpen,
        you: w, youS: S, youK: 1 + 0.12 * youLift(t), youSh: youShadow(t), youPose: 'reach', youDir: dir, hideYou: pk >= 0.985,
        pressed: t >= T.slap && t < T.slap + 0.25 ? 1 : 0, unc: uncleReveal(t),
        dust: { amt: clamp(Math.pow(sp, 0.35) * 1.25), day: winOpen, size: 1.25, speed: lerp(0.55, 1, sp) },
        settle: 1 - clamp((t - T.slap) / COAST) * 0.7, winHeli: { x: 300, y: 470, s: 0.13 } });
    });
    if (live < 1) { g.fillStyle = `rgba(255,255,255,${0.9 * (1 - live)})`; g.fillRect(0, 0, 1080, 1920); }
    pop(g, t, "DAYLIGHT DOESN'T", 80, 1300, wt('n09', 0) - 0.05, wt('n09', 4) - 0.1, { size: 116 });
    pop(g, t, 'FLICKER', 80, 1420, wt('n09', 2), wt('n09', 4) - 0.1, { size: 116, color: P.accent });
    pop(g, t, 'SPINNING', 80, 1300, wt('n09', 7) - 0.05, st('n10') - 0.1, { size: 150, color: P.accent });
    pop(g, t, 'FLAT OUT', 80, 1440, wt('n09', 8), st('n10') - 0.1, { size: 150 });
    // the last line, for muted viewers too: it sends you back to frame 0
    wordsIn(g, t, [['CAUGHT', wt('n10', 2) - 0.05], ['THE', wt('n10', 3)], ['DUST?', wt('n10', 4), P.accent]], 80, 1330, 120, null);
    wordsIn(g, t, [['YOU', wt('n10', 8) - 0.05], ['KNEW.', wt('n10', 9)]], 80, 1460, 120, null);
  }

  // ------------------------------------------------------------------ the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; K.clear(g);
      if (t < T.face0) shotSaw(g, t);
      else if (t < T.fz) shotFace(g, t);
      else if (t < T.phone0) shotFreeze(g, t);
      else if (t < T.strip0) shotPhone(g, t);
      else if (t < T.flick0) shotStrip(g, t);
      else if (t < T.teeth0) shotFlicker(g, t);
      else if (t < T.eye0) shotTeeth(g, t);
      else if (t < T.uf) shotEye(g, t);
      else shotReveal(g, t);
    },
  });

  // every reel ends with the Root Cause end card ('end' → 'done', 3.0 s, engine/endcard)
  U.endcard();
  C.start();
})();
