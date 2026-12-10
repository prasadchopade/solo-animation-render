// Reel 70 · The Calm Water. One beach, one camera (film/world.js), and three close shots at water level and on you.
// Every moment is keyed to the narration's words (film/words.js), so a re-voice moves the picture with it.
// A pure function of t: no state between frames; every frame sealed in g.save()/g.restore().
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, Wd = window.WORLD, F = window.FIG, BRO = window.BRO, CU = window.CU;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn'];
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;

  // ------------------------------------------------------------------ time
  const at = (p) => K.pStart(p), en = (p) => K.pEnd(p), wt = (p, i) => K.wordT(p, i);
  const mj = (x) => { x = clamp(x); return x * x * x * (10 - 15 * x + 6 * x * x); };          // minimum jerk 0→1
  const ramp = (t, a, b) => mj((t - a) / Math.max(1e-6, b - a));
  // keys: [[t, value], ...] → the value at t, minimum-jerk between keys (held before the first and after the last)
  function key(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
      const [t0, a] = keys[i - 1], [t1, b] = keys[i], k = mj((t - t0) / (t1 - t0));
      return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k);
    }
    return keys[keys.length - 1][1];
  }
  const springTo = (t, t0, a, b, preset = 'default') => lerp(a, b, window.Motion.step(t - t0, preset));   // ease out, a small overshoot, settle
  const bump = (t, t0, d) => { const u = (t - t0) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2; };
  // a hand going from a to b on an arc (the control point lifted by `lift` metres), eased
  const arc = (a, b, k, lift = 0.25) => { const c = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + lift], u = mj(k);
    return [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]]; };
  // the shot clock: every cut, from the words
  const T = {};
  function times() {
    if (T.ok) return T;
    T.b01 = at('b01') - 0.12;                         // close on your brother as he speaks
    T.back = en('b01') + 0.15;                        // back to the beach
    T.throw = at('n02') + 0.45;                       // the dad throws as the voice names the family (seen in the push-in)
    T.fam0 = at('n02') - 0.25;                        // in on the family ("A family's already in there")
    T.fam1 = wt('n02', 5) - 0.1;                      // and back out on "So, where"
    T.ring0 = wt('n02', 5);                           // "So, where…" the ring starts
    T.ring1 = en('n02') + 1.15;                       // …and runs out
    T.push0 = wt('n03', 8) - 0.15;                    // push in toward 2 once he's been held through "one more second"
    T.slide = wt('n03', 9) - 0.25;                    // the ball starts to slide on "watch"
    T.move = at('n04');                               // the numbers move with the water
    T.label = wt('n05', 2) - 0.05;                    // RIP CURRENT on "rip current"
    T.c1 = at('n06') - 0.45;                          // close: the boy lifted (the cut and its sound in the gap before the line)
    T.c2 = en('n06') + 0.15;                          // side: the dad reaches his son…
    T.c2b = wt('n07', 7) - 0.1;                       // …and swims for the beach and gets nowhere
    T.whistle = en('n08') + 0.25;                     // the whistle, back to the beach
    T.ride = at('n09');
    T.side = at('n10') + 0.4;                         // sideways…
    T.wave = wt('n10', 8) - 0.15;                     // …"and the waves bring all three in"
    T.sand = at('n11') - 0.15;                        // eye level on the sand
    T.rise = en('n11') + 0.1;                         // the camera rises to the opening view
    T.end = C.bt('end');
    T.ok = true;
    return T;
  }

  // ------------------------------------------------------------------ cameras
  const CAM = {
    wide: Wd.camera({ x: 0, y: -12, z: 12, f: 1000, hz: 250 }),
    push: Wd.camera({ x: 0.2, y: -7, z: 9, f: 950, hz: 250 }),
    family: Wd.camera({ x: 0.35, y: -5.6, z: 6.6, f: 1000, hz: 250 }),
    run: Wd.camera({ x: -1.6, y: -9.5, z: 8, f: 900, hz: 250 }),
    ride: Wd.camera({ x: 0.6, y: -2, z: 8, f: 950, hz: 250 }),
    ashore: Wd.camera({ x: 3.4, y: -5.5, z: 10, f: 950, hz: 250 }),
    sand: Wd.camera({ x: -1.8, y: -4.4, z: 1.3, f: 950, hz: 640 }),
  };
  function camAt(t) {
    const S = times();
    if (t < S.push0) {                                                            // in on the family as the voice names them, out for the pick
      const k = ramp(t, S.fam0, S.fam0 + 0.85) * (1 - ramp(t, S.fam1, S.fam1 + 0.9));
      return Wd.camLerp(CAM.wide, CAM.family, k);
    }
    if (t < S.c1) return Wd.camLerp(CAM.wide, CAM.push, ramp(t, S.push0, S.push0 + 3.2));
    if (t < S.sand) {
      if (t < S.ride - 0.3) return CAM.run;
      // follow the board: the camera sits behind it and above, looking out (where it is, averaged over the half second
      // around now, so the camera stays smooth without lagging: a lag let the wave bring them in under the caption)
      const at3 = (tt) => { const o = cast(tt).guard; return [o.x ?? 0, o.y ?? 0]; };
      let fx = 0, fy = 0; for (const d of [-0.225, -0.075, 0.075, 0.225]) { const [x, y] = at3(t - d); fx += x / 4; fy += y / 4; }
      const follow = Wd.camera({ x: fx, y: fy - 7.0, z: 7.0, f: 980, hz: 250 });
      return Wd.camLerp(CAM.run, follow, ramp(t, S.ride - 0.3, S.ride + 0.9));
    }
    if (t < S.rise) return CAM.sand;
    return Wd.camLerp(CAM.sand, CAM.wide, ramp(t, S.rise, S.rise + 2.6));
  }

  // ------------------------------------------------------------------ where everyone is (world metres), a pure function of t
  const NUM0 = [[-5, 8.5], [0, 8.5], [5, 8.5]];
  const CHAIR = [-4.25, -2.6], MOUTH = [-0.9, -0.2];
  function cast(t) {
    const S = times(), o = {};
    // the ball: in the dad's hand, thrown into 2; it creeps out from the moment it lands, faster from "watch"; the boy grabs it
    // as he's carried; he lets go of it as the lifeguard lifts him onto her board, and it goes on out alone
    const ballFloat = [0.15, 4.4], land = S.throw + 0.7;
    const ballY = (tt) => ballFloat[1] + 0.12 * Math.max(0, Math.min(tt, S.slide) - land) + 0.45 * Math.max(0, tt - S.slide);
    const grabbed = S.c1 + 0.9, freed = at('n10') - 0.35;                    // = reach: the moment she takes him
    // the boy: on the wet sand at the start; he wades in after the ball and keeps after it as it goes out, deeper and deeper
    const boyAt = (tt) => {
      if (tt < S.throw + 0.25) return -0.35;
      const chase = Math.min(ballY(tt) - 1.15, -0.35 + 0.75 * (tt - (S.throw + 0.25)));     // wading pace, never past the ball
      return Math.max(-0.35, chase);
    };
    const carried = (tt) => boyAt(S.c1) + 1.25 * Math.max(0, tt - S.c1) + 0.05 * Math.max(0, tt - S.c1) ** 2;
    const grab = S.c2b - 0.2;                                                   // his dad has him by "and swims"
    const pairY = (tt) => carried(grab) + 0.32 * Math.max(0, tt - grab);
    const reach = at('n10') - 0.35;
    o.reach = reach;
    // the board from the pickup on: sideways across the channel (to the right), then a wave brings it in
    const boardAt = (tt) => {
      const sideK = ramp(tt, S.side, S.wave), inK = ramp(tt, S.wave, S.sand + 0.2);
      return { x: lerp(-0.3, 5.4, sideK), y: lerp(pairY(reach), pairY(reach) - 0.4, sideK) - (pairY(reach) - 2.2) * inK,
        a: lerp(Math.PI / 2, 0.08, sideK) + lerp(0, -Math.PI / 2 + 0.08, inK), surf: inK };
    };
    const onBoard = (b, u, v) => [b.x + Math.cos(b.a) * u - Math.sin(b.a) * v, b.y + Math.sin(b.a) * u + Math.cos(b.a) * v];   // a point on it
    if (t < S.throw) o.ball = { held: 'dad' };
    else if (t < land) { const k = (t - S.throw) / 0.7; o.ball = { x: lerp(1.42, ballFloat[0], k), y: lerp(0.35, ballFloat[1], k), z: 1.5 * (1 - k) + 2.4 * k * (1 - k) * 2, air: 1 }; }
    else if (t < grabbed) o.ball = { x: ballFloat[0] + 0.2 * sin(t * 0.7) * clamp((ballY(t) - 4.4) / 3), y: ballY(t) };
    else if (t < freed) o.ball = { held: 'boy' };
    else {                                                                     // from beside his dad's shoulder it floats off, out and away
      const x0 = 0.4 + 0.36, y0 = pairY(reach), dt = t - freed, y = y0 + 1.0 * dt + 0.012 * dt * dt;
      o.ball = { x: lerp(x0, Wd.chX(y), ramp(t, freed + 0.3, freed + 4.0)), y, z: lerp(-0.19, 0, ramp(t, freed, freed + 0.4)) };
    }
    const by0 = boyAt(t);
    o.boy = { x: 0.4, y: by0, wade: clamp(by0 / 4.2) * 0.72 };
    // the dad: by the water with the ball; (off screen, in the close shots) he swims out and grabs his son
    o.dad = { x: 1.3, y: 0.35, wade: 0.12 };
    if (t >= S.c1) {
      o.boy = { x: 0.3, y: carried(t), swim: 1 };
      if (t < grab) o.dad = { x: lerp(1.3, 0.4, ramp(t, S.c2 - 0.6, grab)), y: lerp(0.35, carried(grab), ramp(t, S.c2 - 0.6, grab)), swim: ramp(t, S.c2, S.c2 + 0.4) };
      else { o.dad = { x: 0.4, y: pairY(t), swim: 1, carry: 1 }; o.boy = null; }
    }
    // the lifeguard: on her chair; the whistle; down, running with her board, onto it in the channel, out to them
    o.guard = { chair: true };
    if (t >= S.whistle - 0.1) {
      const down = S.whistle + 0.5, wet = S.ride - 0.05;
      if (t < down) {                                                            // a hop off the chair: up a little, out, down; land on bent knees
        const u = clamp((t - (S.whistle - 0.1)) / (down - (S.whistle - 0.1)));
        o.guard = { x: CHAIR[0] + 0.1 + 0.55 * u, y: CHAIR[1] - 0.45 * u, z: Math.max(0, 2.0 * (1 - u * u) + 0.35 * Math.sin(Math.PI * u)), jump: u };
      }
      else if (t < wet) { const k = ramp(t, down, wet); o.guard = { x: lerp(CHAIR[0] + 0.65, MOUTH[0], k), y: lerp(CHAIR[1] - 0.45, MOUTH[1], k), run: t * 9 }; }
      else if (t < reach) { const k = clamp((t - wet) / (reach - wet)), kk = k * k * (3 - 2 * k) * 0.35 + k * 0.65; o.guard = { x: lerp(MOUTH[0], 0.4 - 0.7, kk), y: lerp(0.4, pairY(reach), kk), board: Math.PI / 2, paddle: t * 3.2, glide: 1 }; }
      else {
        // n10: the boy onto the board, the dad holding its side; sideways out of the channel (to the right), then a wave
        // brings them in. Her strokes run on from the glide (the same phase, quicker after the pickup)
        const b = boardAt(t), dr = t - reach;
        o.guard = { x: b.x, y: b.y, board: b.a, paddle: 3.2 * reach + 3.2 * dr + 2.3 * Math.max(0, dr - 0.4), rider: ramp(t, reach, reach + 0.5), surf: b.surf };
        const [dx, dy] = onBoard(b, 0, -0.7);                                       // the dad stays at the board's side as it turns
        o.dad = { x: dx, y: dy, swim: 1, hold: 1 };
        o.riderFrom = [0.4 + 0.16, pairY(reach)];                                   // where the boy was, on his dad's back
        o.boardAt = [b.x, b.y];
      }
    }
    o.guardChairDone = t >= S.whistle - 0.1;
    // the mum: ankle deep at the water's edge (inside the caption line through the push-in); once he's carried, further in
    o.mum = { x: -2.3, y: -0.2 };
    if (t >= S.c1) o.mum = { x: lerp(-2.3, -2.9, ramp(t, S.c1, S.c1 + 1)), y: lerp(-0.2, 0.05, ramp(t, S.c1, S.c1 + 1)), call: 1 };
    return o;
  }
  // runs: feet and hands on a cycle (phase ph); dir +1 running to the screen's right
  function runPose(ph, dir, H = 1.7, k = 1) {
    const st = 0.32 * H * 0.6 * k, lift = 0.12 * H * k;
    return { facing: dir > 0 ? 'right' : 'left', lean: dir * 0.12 * k,
      feet: { l: [dir * st * sin(ph), lift * Math.max(0, cos(ph))], r: [dir * st * sin(ph + Math.PI), lift * Math.max(0, cos(ph + Math.PI))] },
      hands: { l: [-dir * 0.2 * H * sin(ph) * k, 0.5 * H], r: [-dir * 0.2 * H * sin(ph + Math.PI) * k, 0.5 * H] } };
  }

  // ------------------------------------------------------------------ pieces of the picture
  function chair(g, cam, x, y) {
    const [ax, ay] = Wd.P(cam, x, y), s = Wd.scaleAt(cam, y), lw = F.lwFor(s) * 0.9;
    const top = ay - 2.0 * s, wood = '#f4efe4';
    for (const d of [-1, 1]) F.shape(g, [[ax + d * 0.55 * s, ay], [ax + d * 0.42 * s, ay], [ax + d * 0.28 * s, top], [ax + d * 0.36 * s, top]], wood, lw);
    F.shape(g, [[ax - 0.5 * s, ay - 0.9 * s], [ax + 0.5 * s, ay - 0.9 * s], [ax + 0.48 * s, ay - 0.98 * s], [ax - 0.48 * s, ay - 0.98 * s]], wood, lw);
    F.shape(g, [[ax - 0.5 * s, top], [ax + 0.5 * s, top], [ax + 0.45 * s, top - 0.12 * s], [ax - 0.45 * s, top - 0.12 * s]], wood, lw);
    F.shape(g, [[ax - 0.42 * s, top - 0.12 * s], [ax + 0.42 * s, top - 0.12 * s], [ax + 0.36 * s, top - 0.75 * s], [ax - 0.36 * s, top - 0.75 * s]], '#e23a2b', lw);
    return [ax, top - 0.1 * s, s];
  }
  // her rescue board seen side on (standing, or carried under her arm): 2.3 m long, rounded; centre (cx, cy), angle a, scale sc
  function boardShape(g, cx, cy, a, sc) {
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, hl = 1.15 * sc, hw = 0.16 * sc;
    F.rounded(g, [[cx - ux * hl - vx * hw, cy - uy * hl - vy * hw], [cx + ux * hl - vx * hw, cy + uy * hl - vy * hw],
      [cx + ux * hl + vx * hw, cy + uy * hl + vy * hw], [cx - ux * hl + vx * hw, cy - uy * hl + vy * hw]], '#e5402f', F.lwFor(sc));
  }
  function person(g, cam, who, x, y, pose = {}) {
    const depth = pose.wade || 0, [X, Y] = Wd.P(cam, x, y, -depth), s = Wd.scaleAt(cam, y);
    return F.draw(g, X, Y, s, who, { facing: 'back', ...pose, wade: depth });
  }
  function ballAt(g, cam, b, t) {
    const [X, Y] = Wd.P(cam, b.x, b.y, (b.z || 0) + 0.25), s = Wd.scaleAt(cam, b.y);
    if (!b.air) Wd.ripples(g, cam, b.x, b.y, t, 0.38, 1.3, 7, 0.9);
    F.ball(g, X, Y, Math.max(11, 0.27 * s), t * (b.air ? 6 : 0.6), Math.max(2, F.lwFor(s) * 0.8));
  }
  function numbers(g, cam, t) {
    const S = times(), mv = ramp(t, S.move, S.move + 3.0), fade = 1 - ramp(t, S.label + 1.6, S.label + 2.4);
    if (fade <= 0) return;
    const ringK = t < S.ring0 ? -1 : clamp((t - S.ring0) / (S.ring1 - S.ring0));
    NUM0.forEach(([x0, y0], i) => {
      const dy = i === 1 ? 9 * mv + 2.2 * Math.max(0, t - S.move - 3) : -2.1 * mv, dx = i === 1 ? 0.2 * mv : (i === 0 ? 0.35 : -0.35) * mv;
      const y = y0 + dy, x = x0 + dx, [px, py] = Wd.P(cam, x, y, 0.15 * sin(t * 1.6 + i)), r = 34 * clamp(Wd.scaleAt(cam, y) / 40, 0.75, 1.5);
      g.save(); g.globalAlpha = fade;
      g.beginPath(); g.arc(px, py - r * 0.3, r, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
      g.lineWidth = 5; g.strokeStyle = F.INK; g.stroke();
      if (ringK >= 0 && ringK < 1) {                                              // the ring runs out round each number
        g.beginPath(); g.arc(px, py - r * 0.3, r + 9, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - ringK)); g.lineWidth = 8; g.lineCap = 'round'; g.strokeStyle = '#ffe27a'; g.stroke();
      }
      K.font(g, r * 1.5, 700, 'condensed'); g.fillStyle = F.INK; g.textAlign = 'center'; g.fillText(String(i + 1), px, py - r * 0.3 + r * 0.52);
      g.restore();
    });
  }
  function title(g, t) {
    const S = times(), o = 1 - ramp(t, S.ring1 + 0.1, S.ring1 + 0.5);
    if (o <= 0) return;
    g.save(); g.globalAlpha = o; g.textAlign = 'center'; g.lineJoin = 'round';
    K.font(g, 104, 700, 'condensed');
    g.lineWidth = 13; g.strokeStyle = F.INK; g.strokeText('WHERE DOES HE SWIM?', 515, 392); g.fillStyle = '#ffffff'; g.fillText('WHERE DOES HE SWIM?', 515, 392);
    K.font(g, 44, 700, 'semi-condensed');
    g.lineWidth = 9; g.strokeText('ONE OF THESE CARRIES HIM OUT TO SEA', 515, 456); g.fillStyle = '#ffe27a'; g.fillText('ONE OF THESE CARRIES HIM OUT TO SEA', 515, 456);
    g.restore();
  }
  function label(g, cam, t) {
    const S = times(), k = ramp(t, S.label, S.label + 0.35) * (1 - ramp(t, S.c1 - 0.3, S.c1));
    if (k <= 0) return;
    const [px, py] = Wd.P(cam, Wd.chX(16), 16);
    g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.lineJoin = 'round';
    K.font(g, 84, 700, 'condensed');
    g.lineWidth = 12; g.strokeStyle = F.INK; g.strokeText('RIP CURRENT', px, py - 30 + 20 * (1 - k)); g.fillStyle = '#ffffff'; g.fillText('RIP CURRENT', px, py - 30 + 20 * (1 - k));
    g.restore();
  }

  // ------------------------------------------------------------------ swimmers and the board, seen from the camera's height
  // a swimmer: head and shoulders out of the water, arms coming over in turn, white water round them
  function swimmer(g, cam, who, x, y, t, o = {}) {
    const s = Wd.scaleAt(cam, y), [X, Y] = Wd.P(cam, x, y), c = F.CAST[who], lw = F.lwFor(s) * 0.9, ph = o.ph ?? t * 5.2;
    Wd.ripples(g, cam, x, y, t, c.kid ? 0.3 : 0.38, 0.8, who.length + 3, 0.5);
    const shY = Y - 0.06 * s, r = (c.kid ? 0.105 : 0.12) * s;
    for (const sg of [-1, 1]) {                                                     // arms: one over the water while the other pulls under it
      if (o.noArms === sg) continue;
      const a = ph + (sg > 0 ? Math.PI : 0), up = Math.max(0, sin(a)), reach = cos(a);
      const hx = X + sg * (0.22 + 0.12 * up) * s, hy = shY - (0.08 + 0.38 * up) * s - 0.18 * reach * s;
      if (up > 0.05) F.limb(g, [[X + sg * 0.17 * s, shY], [X + sg * 0.3 * s, shY - 0.22 * up * s], [hx, hy]], 0.075 * s, 0.06 * s, c.skin, lw);
      if (up < 0.15) { g.fillStyle = 'rgba(251,255,253,0.9)'; g.beginPath(); g.ellipse(X + sg * 0.32 * s, shY + 0.02 * s, 0.14 * s, 0.05 * s, 0, 0, TAU); g.fill(); }
    }
    F.blob(g, X, shY, 0.22 * s, 0.09 * s, c.top, lw);
    F.head(g, X, shY - r * 0.95, r, c, { facing: o.face ? 'front' : 'back', look: o.look || 0, mouth: o.mouth || 0, brow: -1 }, lw);
    return [X, shY - r];
  }
  // the lifeguard's board on the water (a long red shape, foreshortened by the camera), and her lying on it, paddling
  function board(g, cam, x, y, ang, t, o = {}) {
    const ca = cos(ang), sa = sin(ang), W = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v];
    const pts = [];
    for (let k = 0; k <= 28; k++) { const a = k / 28 * TAU, u = cos(a) * 1.3, v = sin(a) * 0.3 * (1 - 0.35 * Math.max(0, cos(a)) ** 3); pts.push(Wd.P(cam, ...W(u, v), 0.04)); }
    const s = Wd.scaleAt(cam, y), lw = F.lwFor(s) * 0.9;
    Wd.ripples(g, cam, x, y, t, 0.35, 0.7, 11, 0.32);
    F.shape(g, pts, '#e5402f', lw);
    const stripe = []; for (let k = 0; k <= 10; k++) { const u = lerp(-1.1, 1.1, k / 10); stripe.push(Wd.P(cam, ...W(u, 0), 0.06)); }
    g.beginPath(); stripe.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.lineWidth = Math.max(1.5, 0.05 * s); g.strokeStyle = '#ffffff'; g.stroke();
    // her: legs behind, the red top, her head at the front, arms paddling at the sides; once the boy is on, he lies on
    // the back half, over her legs, holding on
    const P3 = (u, v, z = 0.18) => Wd.P(cam, ...W(u, v), z);
    const legs = [P3(-1.15, 0), P3(-0.05, 0)];
    g.lineCap = 'round'; g.lineWidth = 0.16 * s + 2 * lw; g.strokeStyle = F.INK; g.beginPath(); g.moveTo(...legs[0]); g.lineTo(...legs[1]); g.stroke(); g.lineWidth = 0.16 * s; g.strokeStyle = F.CAST.guard.skin; g.stroke();
    if (o.rider >= 1) {
      const [bx, by] = Wd.P(cam, ...W(-0.55, 0), 0.25), r = 0.1 * s;
      F.blob(g, bx, by + r * 0.6, 0.2 * s, 0.1 * s, F.CAST.boy.top, lw);
      F.head(g, bx, by - r * 0.2, r, F.CAST.boy, { facing: 'back' }, lw);
    }
    const body = [P3(-0.2, -0.16), P3(0.55, -0.2), P3(0.62, 0.2), P3(-0.2, 0.16)];
    F.rounded(g, body, '#e23a2b', lw);
    const ph = o.paddle ?? t * 5;
    for (const sg of [-1, 1]) {
      const a = ph + (sg > 0 ? Math.PI : 0), sw = sin(a);
      const sh = P3(0.5, sg * 0.18), hd = P3(0.5 + 0.55 * sw, sg * (0.42 + 0.1 * cos(a)), 0.1 + 0.25 * Math.max(0, -cos(a)));
      F.limb(g, [sh, [(sh[0] + hd[0]) / 2, (sh[1] + hd[1]) / 2 - 0.05 * s], hd], 0.07 * s, 0.055 * s, F.CAST.guard.skin, lw);
      if (cos(a) > 0.6) { g.fillStyle = 'rgba(251,255,253,0.85)'; g.beginPath(); g.ellipse(hd[0], hd[1] + 0.03 * s, 0.12 * s, 0.05 * s, 0, 0, TAU); g.fill(); }
    }
    const [hx, hy] = P3(0.78, 0, 0.3);
    F.head(g, hx, hy, 0.115 * s, F.CAST.guard, { facing: 'back' }, lw);
    if (o.surf > 0.02) {                                                              // the white water carrying them in: a foam band behind them
      const k = Math.sin(Math.PI * clamp(o.surf * 1.05)), front = [], back = [];
      for (let q = 0; q <= 20; q++) {
        const xx = x - 2.6 + 5.2 * q / 20, edge = Math.max(0, 1 - Math.abs(q - 10) / 11);
        front.push(Wd.P(cam, xx, y + 0.75 + 0.12 * sin(xx * 3.1 + t * 3)));
        back.push(Wd.P(cam, xx, y + 0.75 + (0.6 + 1.1 * edge * (0.75 + 0.25 * sin(xx * 2.3 + t * 2))) * k));
      }
      F.shape(g, front.concat(back.reverse()), '#fbfffd', 0);
    }
  }
  function umbrella(g, cam, x, y, col) {
    const [X, Y] = Wd.P(cam, x, y), s = Wd.scaleAt(cam, y), lw = F.lwFor(s) * 0.85, top = Y - 2.1 * s;
    g.beginPath(); g.moveTo(X, Y); g.lineTo(X, top); g.lineWidth = Math.max(2, 0.05 * s); g.strokeStyle = F.INK; g.stroke();
    const pts = []; for (let k = 0; k <= 16; k++) { const a = Math.PI + Math.PI * k / 16; pts.push([X + cos(a) * 1.05 * s, top - sin(a) * -0.42 * s * (1 - 0.1 * (k % 2))]); }
    F.shape(g, [...pts, [X + 1.05 * s, top + 0.12 * s], [X - 1.05 * s, top + 0.12 * s]], col, lw);
  }

  // ------------------------------------------------------------------ the beach shot (everything seen through the world camera)
  function beach(g, t) {
    const S = times(), cam = camAt(t), o = cast(t);
    const opts = { feedK: 0.15 + 0.85 * ramp(t, S.move, S.move + 1.5) * (1 - ramp(t, S.c1 - 0.5, S.c1)) };
    Wd.paint(g, cam, t, opts);
    const items = [];
    const end = t >= S.sand;
    // the chair (and her on it until the whistle)
    items.push({ y: CHAIR[1], d: () => {
      const [cx, cy, s] = chair(g, cam, ...CHAIR);
      if (t < S.whistle + 0.5) {                                                   // her board, standing against the chair until she grabs it
        const [bx, by] = Wd.P(cam, CHAIR[0] + 0.62, CHAIR[1] - 0.15), bs = Wd.scaleAt(cam, CHAIR[1] - 0.15);
        boardShape(g, bx + 0.13 * bs, by - 1.15 * bs, -Math.PI / 2, bs);
      }
      if (!o.guardChairDone) F.draw(g, cx, cy + 0.62 * s, s, 'guard', { facing: 'back', feet: { l: [-0.16, 0.25], r: [0.16, 0.25] }, hands: { l: [-0.2, 0.5], r: [0.2, 0.5] }, bend: { l: -1, r: 1 }, look: springTo(t, S.slide + 0.6, 0, 0.5) });
    } });
    // the season's thief, hidden once: the last shot only, alone far to the left, ankle deep in the wash at 1 with his chai,
    // far from the channel (out beyond the chair, so he never seems to stand on it; outside the eye-level shot)
    if (end) {
      const TH = [-5.8, 1.4], wd = 0.15;
      items.push({ y: TH[1], d: () => {
        const [X, Y] = Wd.P(cam, TH[0], TH[1], -wd), s = Wd.scaleAt(cam, TH[1]), sip = ramp(t, S.rise + 1.0, S.rise + 1.5) * (1 - ramp(t, S.rise + 2.1, S.rise + 2.6));
        F.draw(g, X, Y, s, 'thief', { facing: 'front', look: 0.3, bend: { l: -1, r: -1 }, wade: wd, hands: { l: [-0.3, 0.8], r: [lerp(0.22, 0.12, sip), lerp(1.12, 1.42, sip)] } });
        const [cx2, cy2] = [X + lerp(0.22, 0.12, sip) * s, Y - lerp(1.12, 1.42, sip) * s];
        F.shape(g, [[cx2 - 0.06 * s, cy2 - 0.14 * s], [cx2 + 0.06 * s, cy2 - 0.14 * s], [cx2 + 0.045 * s, cy2 + 0.02 * s], [cx2 - 0.045 * s, cy2 + 0.02 * s]], '#f6f1e6', F.lwFor(s) * 0.7);
      } });
    }
    // the mum
    items.push({ y: o.mum.y, d: () => {
      if (end) return;
      const fear = clamp(window.Motion.step(t - (S.label - 0.2), 'default'), 0, 1.03);
      const pose = o.mum.call ? { hands: { l: [-0.12, 1.42], r: [0.32, 1.25] } } : { hands: { l: [lerp(-0.3, -0.08, fear), lerp(0.72, 1.4, fear)], r: [lerp(0.3, 0.08, fear), lerp(0.72, 1.4, fear)] } };
      // seen from behind, her arms are in front of her: drawn behind her body, so hands at her face hide behind her head
      pose.armsBehind = 1; pose.wade = clamp((o.mum.y - Wd.shoreY(o.mum.x)) * 0.12, 0, 0.25);
      person(g, cam, 'mum', o.mum.x, o.mum.y, pose);
    } });
    // the dad
    const dadHold = o.ball.held === 'dad';
    const dadHand = () => {                                                       // his right hand, metres from his feet
      const chest = [0.3, 1.15], top = [0.48, 1.95], out = [0.12, 1.45], rest = [0.27, 0.95];
      if (t < S.throw - 0.45) return chest;
      if (t < S.throw - 0.08) return arc(chest, top, (t - (S.throw - 0.45)) / 0.37, 0.15);            // the wind-up
      if (t < S.throw + 0.16) return arc(top, out, (t - (S.throw - 0.08)) / 0.24, 0.12);              // the throw
      return [springTo(t, S.throw + 0.16, out[0], rest[0]), springTo(t, S.throw + 0.16, out[1], rest[1])];   // follow through, settle
    };
    items.push({ y: o.dad.y, d: () => {
      if (end) return;
      if (o.dad.swim > 0.5) {
        // holding the board, his near arm stays on it under the water (it is under the water as he takes hold) and his
        // strokes run on in the same phase
        const ph = o.dad.hold ? 2.8 * o.reach + 3.4 * (t - o.reach) : t * (o.dad.carry ? lerp(5.2, 2.8, ramp(t, S.c2, S.whistle)) : 6);
        const [X, Y] = swimmer(g, cam, 'dad', o.dad.x, o.dad.y, t, { ph, noArms: o.dad.hold ? -1 : 0 });
        if (o.dad.carry) {
          const s = Wd.scaleAt(cam, o.dad.y);
          if (o.ball.held === 'boy') F.ball(g, X + 0.36 * s, Y + 0.12 * s, 0.27 * s, t * 0.4, F.lwFor(s) * 0.8);
          F.head(g, X + 0.16 * s, Y + 0.02 * s, 0.1 * s, F.CAST.boy, { facing: 'back' }, F.lwFor(s) * 0.9);
        }
        return;
      }
      const call = window.Motion.step(t - (S.label - 0.5), 'default');          // his left hand to his mouth, calling his son, held
      const lh = [lerp(-0.32, -0.16, call), lerp(0.85, 1.56, call)];
      person(g, cam, 'dad', o.dad.x, o.dad.y, { wade: o.dad.wade, look: -0.15 * clamp(call), hands: { l: lh, r: dadHand() }, armsBehind: 1 });   // seen from behind: arms in front of him
    } });
    // the boy
    if (o.boy) items.push({ y: o.boy.y, d: () => {
      if (o.boy.swim) {
        const [X, Y] = swimmer(g, cam, 'boy', o.boy.x, o.boy.y, t, { ph: t * 7, face: 0, noArms: o.ball.held === 'boy' ? 1 : 0 });
        if (o.ball.held === 'boy') { const s = Wd.scaleAt(cam, o.boy.y); F.ball(g, X + 0.22 * s, Y + 0.12 * s, 0.27 * s, t * 0.5, F.lwFor(s) * 0.8); }
      }
      else person(g, cam, 'boy', o.boy.x, o.boy.y, { wade: o.boy.wade, hands: { l: [-0.3, 0.8], r: [0.3, 0.86] } });
    } });
    // the lifeguard, once she's off the chair
    if (o.guardChairDone && !end) items.push({ y: o.guard.y ?? 0, d: () => {
      const gd = o.guard;
      if (gd.jump != null) {
        const [X, Y] = Wd.P(cam, gd.x, gd.y, gd.z), s = Wd.scaleAt(cam, gd.y), land = clamp((gd.jump - 0.8) / 0.2);
        F.draw(g, X, Y, s, 'guard', { facing: 'right', lean: 0.15, feet: { l: [-0.1, 0.15 * (1 - land) + 0.02], r: [0.18, 0.25 * (1 - land) + 0.02] }, hands: { l: [-0.35, 1.35 - 0.4 * land], r: [0.35, 1.4 - 0.4 * land] } });
        return;
      }
      if (gd.run != null) {
        // past the water's edge her legs go under and her feet throw up spray
        const wd = clamp((gd.y - Wd.shoreY(gd.x)) * 0.3, 0, 0.32);
        const [X, Y] = Wd.P(cam, gd.x, gd.y, -wd), s = Wd.scaleAt(cam, gd.y);
        const pose = runPose(gd.run, 1, 1.68); pose.wade = wd;
        pose.hands.r = [0.25, 0.97]; pose.behind = { r: 1 };                       // the far arm holds the board, behind her; the near arm swings
        // her board: the one standing against the chair, swung down under her arm as she lands (the same board, the same
        // size), her near hand on its top edge; its nose lifts toward the sea as she reaches the water
        const down = S.whistle + 0.5, k = mj(clamp((t - down) / 0.22)), wet = S.ride - 0.05;
        const [lx, ly] = Wd.P(cam, CHAIR[0] + 0.62, CHAIR[1] - 0.15), ls = Wd.scaleAt(cam, CHAIR[1] - 0.15);
        const a = lerp(-Math.PI / 2, -0.12, k) - 0.9 * ramp(t, wet - 0.35, wet);
        boardShape(g, lerp(lx + 0.13 * ls, X + 0.12 * s, k), lerp(ly - 1.15 * ls, Y - 0.82 * s, k), a, lerp(ls, s, k));
        F.draw(g, X, Y, s, 'guard', pose);
        if (wd > 0.02) {
          const [wx, wy] = Wd.P(cam, gd.x, gd.y, 0), k2 = clamp(wd / 0.12);
          g.save(); g.fillStyle = '#fbfffd';
          for (let q = 0; q < 6; q++) {
            const a2 = q / 6 * TAU + gd.run * 0.5, r2 = (0.22 + 0.08 * sin(gd.run * 2 + q)) * s;
            g.globalAlpha = 0.85 * k2; g.beginPath();
            g.ellipse(wx + cos(a2) * r2, wy + sin(a2) * r2 * 0.35 - 0.08 * s * Math.abs(sin(gd.run + q)), 0.09 * s, 0.045 * s, 0, 0, TAU); g.fill();
          }
          g.restore();
        }
        return;
      }
      board(g, cam, gd.x, gd.y, gd.board, t, { paddle: gd.paddle, rider: gd.rider, surf: gd.surf });
      if (gd.rider != null && gd.rider < 1 && o.riderFrom) {                       // the boy goes from his dad's back onto the board
        const ca = Math.cos(gd.board), sa = Math.sin(gd.board), to = [gd.x - ca * 0.55, gd.y - sa * 0.55], k = mj(gd.rider);
        const x = lerp(o.riderFrom[0], to[0], k), y = lerp(o.riderFrom[1], to[1], k), s = Wd.scaleAt(cam, y), [X, Y] = Wd.P(cam, x, y, lerp(0.16, 0.25, k) + 0.15 * Math.sin(Math.PI * k));
        F.blob(g, X, Y + 0.08 * s, 0.2 * s, 0.1 * s, F.CAST.boy.top, F.lwFor(s) * 0.9);
        F.head(g, X, Y - 0.02 * s, 0.1 * s, F.CAST.boy, { facing: 'back' }, F.lwFor(s) * 0.9);
        if (o.ball.held === 'boy') F.ball(g, X + 0.25 * s, Y + 0.05 * s, 0.27 * s, t * 0.4, F.lwFor(s) * 0.8);
      }
      const dive = (t - (S.ride - 0.05)) / 0.45;                                   // the moment she lands on it: spray, then gone
      if (dive > 0 && dive < 1) {
        const [X, Y] = Wd.P(cam, gd.x, gd.y), s = Wd.scaleAt(cam, gd.y);
        g.save(); g.fillStyle = '#fbfffd'; g.globalAlpha = 1 - dive;
        for (let q = 0; q < 9; q++) { const a = q / 9 * TAU + 0.4, r = (0.5 + 1.1 * dive) * s; g.beginPath(); g.ellipse(X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.45 - 0.3 * s * Math.sin(Math.PI * dive), (0.22 - 0.12 * dive) * s, (0.14 - 0.08 * dive) * s, 0, 0, TAU); g.fill(); }
        g.beginPath(); g.ellipse(X, Y, (0.9 - 0.4 * dive) * s, (0.32 - 0.12 * dive) * s, 0, 0, TAU); g.globalAlpha = 0.85 * (1 - dive); g.fill();
        g.restore();
      }
      if (gd.rider >= 1 && o.ball.held === 'boy') {                               // on the board, the ball where he brought it (one ball)
        const ca = Math.cos(gd.board), sa = Math.sin(gd.board), bxw = gd.x - 0.55 * ca + 0.25 * sa, byw = gd.y - 0.55 * sa - 0.25 * ca;
        const s = Wd.scaleAt(cam, byw), [X, Y] = Wd.P(cam, bxw, byw, 0.2); F.ball(g, X, Y, 0.27 * s, t * 0.4, F.lwFor(s) * 0.8);
      }
    } });
    if (!o.ball.held) items.push({ y: o.ball.y, d: () => ballAt(g, cam, o.ball, t) });
    // the ending: the family and the lifeguard on the sand
    if (end) {
      const MUM = [-1.9, -2.2], DAD = [-2.7, -1.8], GUARD = [-0.9, -0.6];
      items.push({ y: DAD[1], d: () => {                                           // the dad, sitting on the sand, spent, arms round his knees
        const [X, Y] = Wd.P(cam, ...DAD), s = Wd.scaleAt(cam, DAD[1]);
        F.draw(g, X, Y + 0.62 * s, s, 'dad', { facing: 'back', hands: { l: [-0.2, 1.0], r: [0.2, 1.0] }, armsBehind: 1, wade: 0.62, ring: false });
      } });
      items.push({ y: GUARD[1], d: () => {                                         // the lifeguard just behind them, her board upright beside her
        const [X, Y] = Wd.P(cam, ...GUARD), s = Wd.scaleAt(cam, GUARD[1]);
        F.rounded(g, [[X + 0.3 * s, Y - 2.4 * s], [X + 0.62 * s, Y - 2.4 * s], [X + 0.62 * s, Y - 0.04 * s], [X + 0.3 * s, Y - 0.04 * s]], '#e5402f', F.lwFor(s));
        F.draw(g, X, Y, s, 'guard', { facing: 'back', hands: { l: [-0.28, 0.75], r: [0.3, 1.15] } });
      } });
      items.push({ y: MUM[1], d: () => {                                           // the mum, kneeling, her son held tight, his face over her shoulder
        const [X, Y] = Wd.P(cam, ...MUM), s = Wd.scaleAt(cam, MUM[1]), lw = F.lwFor(s);
        const breathe = 0.01 * sin(TAU * t / 3.0);
        F.rounded(g, [[X - 0.36 * s, Y - 0.3 * s], [X + 0.38 * s, Y - 0.3 * s], [X + 0.46 * s, Y + 0.02 * s], [X - 0.44 * s, Y + 0.02 * s]], F.CAST.mum.top, lw);
        for (const q of [-1, 1]) F.blob(g, X + q * 0.17 * s, Y - 0.02 * s, 0.07 * s, 0.045 * s, '#c79068', lw);
        F.head(g, X - 0.2 * s, Y - (0.8 + breathe) * s, 0.112 * s, F.CAST.boy, { facing: 'front', look: 0.1, brow: -1, features: 1, mouth: 0 }, lw);
        F.draw(g, X + 0.02 * s, Y + 0.58 * s, s, 'mum', { facing: 'back', hands: { l: [-0.05, 1.12], r: [0.12, 1.12] }, armsBehind: 1, wade: 0.58, ring: false, lean: 0.04 });
        F.blob(g, X - 0.005 * s, Y - 0.9 * s, 0.075 * s, 0.05 * s, F.CAST.boy.skin, lw);   // his two hands, clasped at the back of her neck
      } });
    }
    items.sort((a, b) => b.y - a.y).forEach((it) => { g.save(); it.d(); g.restore(); });
    if (o.ball.held === 'dad') {
      const hnd = dadHand(), [X, Y] = Wd.P(cam, o.dad.x + hnd[0], o.dad.y, -o.dad.wade + hnd[1] + 0.2), s = Wd.scaleAt(cam, o.dad.y);
      F.ball(g, X, Y, 0.27 * s, 0, F.lwFor(s) * 0.8);
    }
    if (!(window.HIDE || []).includes('text')) { numbers(g, cam, t); label(g, cam, t); }
  }

  // ------------------------------------------------------------------ the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); window.FILM_CANVAS = S.g.canvas; },
    run(t, b, Sc) {
      const S = times(), g = Sc.g, hide = (k) => (window.HIDE || []).includes(k);
      K.clear(g); g.save();
      if (t >= S.b01 && t < S.back) CU.brother(g, t, S);
      else if (t >= S.c1 && t < S.c2) CU.boy(g, t, S);
      else if (t >= S.c2 && t < S.whistle) CU.dad(g, t, S);
      else {
        beach(g, t);
        const back = t >= S.rise ? ramp(t, S.rise + 1.2, S.rise + 2.6) : 0;
        if ((t < S.push0 + 0.6 || back > 0) && !hide('bro')) {                   // you and your brother at the top of the steps
          const away = t < S.rise ? ramp(t, S.push0, S.push0 + 0.6) : 1 - back;
          const u = 66, hx = 772, hy = 1238 + 780 * away, hand = [hx + 1.95 * u, hy + 3.55 * u];   // his hand in yours, inside the safe area
          // already pointing as we cut back from his close-up (the same point, seen from behind); down once the ring runs out
          const pointing = t >= S.back && t < S.rise ? 1 - ramp(t, S.ring1, S.ring1 + 0.6) : 0;
          const still = t >= S.rise;                                              // at the end he doesn't pull: he stands close and watches
          const tug = (t0) => 0.045 * bump(t, t0 - 0.2, 0.22) - 0.11 * bump(t, t0, 0.5);   // a lean back, then the pull
          const away2 = t >= S.fam0 && t < S.push0 ? ramp(t, S.fam0, S.fam0 + 0.6) * (1 - ramp(t, S.fam1 + 0.3, S.fam1 + 0.9)) : 0;
          BRO.draw(g, { x: hx, y: hy + 950 * away2, u, point: pointing, at: Wd.P(CAM.wide, 0, 6), pull: still ? [hand[0] - 0.35 * u, hand[1] - 0.2 * u] : [hand[0], hand[1] + 950 * away2],
            lean: still ? 0.03 : -0.05 + tug(1.0) + tug(3.1), bob: 1.5 * sin(TAU * t / 3.2) });
          BRO.yourHand(g, { u, at: still ? [hand[0] - 0.35 * u, hand[1] - 0.2 * u] : [hand[0], hand[1] + 950 * away2] });
        }
        if (!hide('text')) title(g, t);
      }
      g.restore();
    },
  });

  U.endcard();
  C.start();
})();
