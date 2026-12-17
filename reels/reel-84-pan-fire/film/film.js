// Reel 84 · Your Pan's on Fire. One canvas, a pure function of t (render contract): every frame sealed in g.save()/g.restore().
// The picture's clock comes from the placed words (film/words.js), so a re-voiced line moves its pictures with it.
(() => {
  const { scene, canvas } = C;
  const K = window.KIT, U = window.UI, D = window.D, R = window.RIG;
  const { clamp, lerp, inv, smooth, E, key, PAL, nz, rnd, ell, rr, poly, lg, rg, rgba, DEG, TAU } = D;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn'];

  // ================================================================ the clock, from the voice
  const WB = {};
  for (const w of window.WORDS || []) (WB[w.p] = WB[w.p] || []).push(w);
  const has = (p) => !!WB[p];
  const P0 = (p) => WB[p][0].t0, P1 = (p) => WB[p][WB[p].length - 1].t1;
  const WT = (p, i) => WB[p][Math.min(i, WB[p].length - 1)].t0;
  const WI = (p, word) => { const L = WB[p]; const i = L.findIndex((w) => w.w.toLowerCase().replace(/[^a-z']/g, '') === word); return L[i < 0 ? 0 : i].t0; };

  const T = {};
  T.end = C.bt('end');
  T.turn0 = P0('f01') - 0.2;                 // the friend spins from the sink
  T.turn1 = T.turn0 + 0.4;
  T.step0 = P1('f01') - 0.05;                // he steps in
  T.step1 = P1('n03') - 0.5;
  T.stop = P1('n03') + 0.3;                  // the ring runs out, your hand, STOP!, the freeze
  T.back1 = T.stop - 0.2;                    // the top of his backswing
  T.wi0 = P0('n04') - 0.3;                   // the water's what-if: the push-in (after the frozen silence)
  T.xs0 = P0('n04') + 0.5;                   //   the cross-section
  T.sink1 = P1('n04');                       //   the drops reach the bottom
  T.flash = WI('n05', 'flashes');            //   steam
  T.count0 = WI('n05', 'seventeen') - 0.1;   //   ×1 → ×1,700
  T.count1 = P1('n05') - 0.15;
  T.erupt = P0('n06') - 0.05;                //   it throws the oil up
  T.fb0 = WI('n06', 'burning') - 0.08;       //   the fireball, side-on
  T.fbHit = WI('n06', 'fireball') - 0.05;    //   it reaches the ceiling
  T.rew0 = P1('n06') + 0.42;                 //   rewind
  T.rew1 = P1('n06') + 0.92;
  T.ans0 = P0('n07') - 0.3;                  // the answer
  T.lidTick = P0('n07') - 0.02;              //   LID ✓ on the line's first word, with its chime
  T.escape = WI('n07', 'while');
  T.fl0 = P0('n08') - 0.15;                  // flour's what-if
  T.flBoom = WI('n08', 'explode') - 0.12;
  T.flRew0 = P1('n08') + 0.35;
  T.flRew1 = P1('n08') + 0.72;
  T.swing = P0('n09');                       // "And he's still swinging."
  T.unf = P1('n09') + 0.12;                  // time runs again
  T.knob0 = WI('n10', 'turn') - 0.38;        // your hand to the knob
  T.knob1 = WI('n10', 'off') + 0.12;
  T.xl0 = T.knob1 + 0.22;                    // the cutaway under the lid, once the flame is seen going out
  T.xl1 = Math.min(P1('n10') + 0.5, P0('f02') - 0.1);
  T.reach = Math.max(P0('f02') - 0.35, T.xl1 + 0.04);   // "Is it out?" he reaches
  T.catch = P0('n11') - 0.08;                // your hand on his wrist
  T.release = WI('n11', 'cold') + 0.1;
  T.gag = P1('n11') + 0.35;                  // the smoke alarm
  // the world's own clock: running, held through the freeze, then running again with one slow-motion beat in the race
  const SLOW0 = 0.55, SLOW1 = 1.8, SLOWK = 0.3;
  function raceE(t) {                         // world seconds since the unfreeze
    const u = Math.max(0, t - T.unf);
    if (u < SLOW0) return u;
    if (u < SLOW1) return SLOW0 + (u - SLOW0) * SLOWK;
    return SLOW0 + (SLOW1 - SLOW0) * SLOWK + (u - SLOW1);
  }
  const worldT = (t) => (t < T.stop ? t : t < T.unf ? T.stop : T.stop + raceE(t));
  window.T84 = T;

  // ================================================================ the scene
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; K.clear(g);
      g.save();
      if (t >= T.wi0 && t < T.rew1) whatIfWater(g, t);
      else if (t >= T.fl0 && t < T.flRew1) whatIfFlour(g, t);
      else if (t >= T.xl0 && t < T.xl1) cutLid(g, t);
      else pov(g, t);
      g.restore();
    },
  });

  // ================================================================ the world in POV
  const SINK = { x: 752, y: 1024, s: 0.82 };     // the friend's hip at the sink
  const NEAR = { x: 818, y: 1262, s: 1.3 };     // beside the island, close
  function friendState(t) {
    const w = worldT(t), frozen = t >= T.stop && t < T.unf;
    // ---- position and scale
    let pos = key(w, [[0, { ...SINK }], [T.step0, { ...SINK }], [T.step1, { ...NEAR }, 'io']]);
    // two steps: a bob on each foot fall
    const sp = inv(T.step0, T.step1, w), bob = Math.abs(Math.sin(sp * Math.PI * 2)) * -16 * pos.s * (sp > 0 && sp < 1 ? 1 : 0);
    let turn = key(w, [[0, 0], [T.turn0, 0], [T.turn1, 1, 'io']]);
    let lean = key(w, [[0, 0], [T.turn0 - 0.18, 2, 'out'], [T.turn0, -3, 'io'], [T.turn1, 0, 'out'], [T.step1, -2], [T.back1, 7, 'io'], [T.stop, -3, 'in']]);
    let jug = null, armN = null, armF = null, head = { yaw: -0.55, tilt: 0, look: { x: -0.6, y: 0.2 } }, expr = { brow: 0.9, eyes: 1, mouth: 'o' };
    const s = pos.s, X = pos.x, Y = pos.y + bob;
    // ---- the jug's path (grip point = the handle's middle); rot in degrees, + tips the spout down toward the pan
    const chest = { x: X - 26 * s, y: Y - 168 * s }, tapPt = { x: 846, y: 994 };
    let J;
    if (w < T.turn0 - 0.2) J = { x: tapPt.x + nz(91)(w * 3) * 1.5, y: tapPt.y + nz(92)(w * 2.5) * 1.5, rot: 0, mirror: true };
    else if (w < T.turn0) J = { x: tapPt.x, y: lerp(tapPt.y, tapPt.y - 16, E.out(inv(T.turn0 - 0.2, T.turn0, w))), rot: lerp(0, -6, inv(T.turn0 - 0.2, T.turn0, w)), mirror: true };
    else if (w < T.turn1) {
      const u = E.io(inv(T.turn0, T.turn1, w));
      J = { x: lerp(tapPt.x, chest.x, u), y: lerp(tapPt.y - 16, chest.y, u) - Math.sin(u * Math.PI) * 18, rot: lerp(-6, 4, u), mirror: u < 0.5 };
    } else if (w < T.step1) J = { x: chest.x, y: chest.y + Math.sin(w * 9) * 3, rot: 4 + Math.sin(w * 7) * 2, mirror: false };
    else if (w < T.back1) { const u = E.io(inv(T.step1, T.back1, w)); J = { x: lerp(chest.x, X + 118 * s, u), y: lerp(chest.y, Y - 292 * s, u), rot: lerp(4, -40, u), mirror: false }; }
    else { const u = E.in2(inv(T.back1, T.stop, w)); J = { x: lerp(X + 118 * s, X - 34 * s, u), y: lerp(Y - 292 * s, Y - 208 * s, u), rot: lerp(-40, 34, u), mirror: false }; }
    J.s = s * 0.95; J.fill = 0.82; J.bulge = 0;
    if (w > T.stop - 0.1 && w <= T.stop + 0.001) J.bulge = 1.0 * inv(T.stop - 0.1, T.stop, w);
    // ---- after the unfreeze: the swing stops dead, the water sloshes on, he watches, puts it down
    let e = 0;
    if (t >= T.unf) {
      e = raceE(t);
      const stopJ = { x: X - 34 * s, y: Y - 208 * s };
      const hold = { x: X + 6 * s, y: Y - 150 * s };
      const down = { x: 968, y: 1216 };                     // set down on the island's right end
      const tDown0 = T.knob0 - T.unf - 0.2, tDown1 = tDown0 + 0.55;
      if (e < 0.22) { const u = E.out(e / 0.22); J = { x: lerp(stopJ.x, stopJ.x - 10 * s, u), y: lerp(stopJ.y, stopJ.y + 8 * s, u), rot: lerp(34, 40, u) - Math.sin(u * Math.PI) * 6, s: s * 0.95 }; }
      else if (e < 0.9) { const u = E.io((e - 0.22) / 0.68); J = { x: lerp(stopJ.x - 10 * s, hold.x, u), y: lerp(stopJ.y + 8 * s, hold.y, u), rot: lerp(40, 6, u), s: s * 0.95 }; }
      else J = { x: hold.x, y: hold.y + Math.sin(e * 2) * 2, rot: 6, s: s * 0.95 };
      const eD = raceE(Math.min(t, T.reach)) ;
      if (t > T.unf + 0.01 && e >= tDown0) { const u = E.io((e - tDown0) / (tDown1 - tDown0)); J = { x: lerp(J.x, down.x, u), y: lerp(J.y, down.y, u), rot: lerp(J.rot, 0, u), s: lerp(J.s, s * 0.95, u) }; }
      J.fill = 0.74; J.bulge = 0; J.mirror = false;
      J.slosh = e < 0.9 ? Math.sin(e * 18) * (1 - e / 0.9) : 0;
      J.down = e >= tDown1;
    }
    // ---- the arms: near = his left (screen right) on the handle; far = his right (screen left) under the base
    const body = jugPt(J, -46, -6);
    const handle = { x: J.x, y: J.y };
    const sideView = turn < 0.34;
    armN = { hand: handle, pole: { x: X + 170 * s, y: Y + 80 * s }, pose: 'grip', mirror: -1, ang: (J.rot - 90) * DEG };
    armF = sideView ? { show: false } : { hand: { x: body.x - 30 * s, y: body.y + 4 * s }, pole: { x: X - 170 * s, y: Y + 80 * s }, pose: 'grip', mirror: 1, ang: (J.rot + 2) * DEG };
    if (sideView) armN = { hand: { x: handle.x - 4, y: handle.y + 4 }, pole: { x: X + 30 * s, y: Y + 80 * s }, pose: 'grip', mirror: -1, ang: -80 * DEG };
    if (J.down) {                                   // the jug is on the counter: his hands come off it
      armF = { hand: { x: X - 100 * s, y: Y - 20 * s }, pole: { x: X - 190 * s, y: Y + 60 * s }, pose: 'relax', mirror: 1, ang: 100 * DEG };
      armN = { hand: { x: X + 120 * s, y: Y - 20 * s }, pole: { x: X + 190 * s, y: Y + 60 * s }, pose: 'relax', mirror: -1, ang: 80 * DEG };
    }
    // ---- the head and face
    if (w < T.turn0) { head = { yaw: -0.62, tilt: -4, look: { x: -0.8, y: 0.3 } }; expr = { brow: 0.9, eyes: 1, mouth: 'o' }; }
    else if (w < T.step1) { head = { yaw: lerp(-0.62, -0.18, E.io(inv(T.turn0, T.turn1, w))), tilt: 0, look: { x: -0.5, y: 0.4 } }; expr = { brow: -0.2, eyes: 1, mouth: w >= P0('f01') - 0.05 && w < P1('f01') - 0.1 ? 'shout' : 'grin' }; }
    else { head = { yaw: -0.3, tilt: lerp(0, -5, inv(T.step1, T.back1, w)), look: { x: -0.7, y: 0.8 } }; expr = { brow: -0.5, eyes: 0.9, mouth: 'grin' }; }
    if (t >= T.unf) {
      if (e < 0.25) { head = { yaw: -0.25, tilt: 3, look: { x: -0.3, y: 0.2 } }; expr = { brow: 1, eyes: 1, mouth: 'o' }; }
      else { head = { yaw: -0.32, tilt: 4, look: { x: -0.8, y: 0.9 } }; expr = { brow: 0.7, eyes: 1, mouth: e > 2.2 ? 'flat' : 'o' }; }
    }
    return { X, Y, s, turn, lean, J, armN, armF, head, expr, frozen, e };
  }
  function jugPt(J, lx, ly) {
    // a point in jug units (the body's centre at (0, 0) after the grip offset) → canvas
    const s = J.s || 1, a = (J.rot || 0) * DEG, m = J.mirror ? -1 : 1;
    const x = (lx - 70) * s * m, y = ly * s;
    return { x: J.x + x * Math.cos(a) - y * Math.sin(a), y: J.y + x * Math.sin(a) + y * Math.cos(a) };
  }
  function drawJug(g, J) {
    if (!J.mirror) { D.jug(g, J); return; }
    g.save(); g.translate(J.x, J.y); g.scale(-1, 1); D.jug(g, { ...J, x: 0, y: 0, rot: -(J.rot || 0) }); g.restore();
  }
  function spout(J) {
    const p = jugPt(J, -74, -118);
    return p;
  }

  // ---- the late beats: he reaches for the lid, your hand catches his wrist, the alarm gag
  function lateFriend(t, F) {
    if (t < T.reach) return F;
    const s = F.s;
    const lidKnob = { x: D.PANP.x, y: D.PANP.y - 64 };
    const reachK = E.io(inv(T.reach, T.reach + 0.55, t)) * (1 - E.io(inv(T.release, T.release + 0.5, t)));
    const leanTo = lerp(0, -13, reachK);
    F.lean = leanTo;
    F.armF = { hand: { x: lerp(F.X - 100 * s, lidKnob.x + 40, reachK), y: lerp(F.Y - 20 * s, lidKnob.y + 6, reachK) },
      pole: { x: F.X - 200 * s, y: F.Y + 120 * s }, pose: t > T.catch && t < T.release + 0.3 ? 'relax' : 'reach', mirror: 1, ang: lerp(100, 170, reachK) * DEG };
    F.head = { yaw: -0.35, tilt: 6, look: { x: -0.7, y: 1 } };
    F.armFLate = reachK > 0.02;
    F.expr = { brow: 0.4, eyes: 1, mouth: t >= P0('f02') && t < P1('f02') - 0.05 ? 'o' : 'flat' };
    if (t >= T.catch) { F.expr = { brow: 1, eyes: 1, mouth: t < T.release ? 'o' : 'sheep' }; F.head = { yaw: -0.12, tilt: 3, look: { x: -0.1, y: 0.2 } }; }
    if (t >= T.gag) gagFriend(t, F);
    return F;
  }
  function gagFriend(t, F) {
    const s = F.s, u = t - T.gag;
    const jugOn = { x: 968, y: 1216 };
    // the alarm goes; he jolts (0–0.25), grabs the jug on reflex (0.25–0.7), holds it up (0.7–1.4), looks at you (1.4–2.0),
    // puts it down (2.0–2.5), whips the towel off his shoulder (2.6–3.0) and fans the alarm (3.0 →)
    F.lean = key(u, [[0, 0], [0.12, 4, 'out'], [0.3, -2], [0.7, 2], [1.4, 0], [2.0, -3], [2.5, 0], [3.0, -4]]);
    F.bob = (F.bob || 0) + key(u, [[0, 0], [0.12, -22 * s, 'out'], [0.35, 0, 'io']]);
    const up = { x: F.X + 30 * s, y: F.Y - 168 * s };
    let J = { x: jugOn.x, y: jugOn.y, rot: 0, s: s * 0.95, fill: 0.74 };
    if (u > 0.25 && u < 2.5) {
      const a = E.out(inv(0.25, 0.6, u)), d = E.io(inv(2.0, 2.45, u));
      J = { x: lerp(lerp(jugOn.x, up.x, a), jugOn.x, d), y: lerp(lerp(jugOn.y, up.y, a), jugOn.y, d), rot: lerp(lerp(0, -16, a), 0, d), s: s * 0.95, fill: 0.74 };
    }
    F.J = J; F.J.held = u > 0.25 && u < 2.45;
    const handle = { x: J.x, y: J.y };
    F.armN = F.J.held ? { hand: handle, pole: { x: F.X + 170 * s, y: F.Y + 80 * s }, pose: 'grip', mirror: -1, ang: (J.rot - 90) * DEG }
      : { hand: { x: F.X + 120 * s, y: F.Y - 20 * s }, pole: { x: F.X + 190 * s, y: F.Y + 60 * s }, pose: 'relax', mirror: -1, ang: 80 * DEG };
    // the towel hand (his right, screen left): off the shoulder and up, fanning
    if (u < 2.6) F.armF = { hand: { x: F.X - 100 * s, y: F.Y - 20 * s }, pole: { x: F.X - 190 * s, y: F.Y + 60 * s }, pose: 'relax', mirror: 1, ang: 100 * DEG };
    else {
      const up2 = E.out(inv(2.6, 3.0, u)), fan = u > 3.0 ? Math.sin((u - 3.0) * 11) : 0;
      F.armF = { hand: { x: lerp(F.X - 70 * s, F.X - 190 * s + fan * 36 * s, up2), y: lerp(F.Y - 250 * s, F.Y - 520 * s + Math.abs(fan) * 10 * s, up2) },
        pole: { x: F.X - 300 * s, y: F.Y - 200 * s }, pose: 'grip', mirror: 1, ang: (-110 + fan * 16) * DEG };
      F.towelHand = true; F.fan = fan;
    }
    // face: startled → a look at the jug in his hand → a look at you → sheepish → fanning, eyes up
    if (u < 0.7) { F.head = { yaw: -0.1, tilt: -8, look: { x: -0.2, y: -1 } }; F.expr = { brow: 1, eyes: 1, mouth: 'o' }; }
    else if (u < 1.4) { F.head = { yaw: -0.05, tilt: 4, look: { x: 0.7, y: 0.2 } }; F.expr = { brow: 0.6, eyes: 1, mouth: 'flat' }; }
    else if (u < 2.5) { F.head = { yaw: 0, tilt: 2, look: { x: 0, y: 0.1 } }; F.expr = { brow: 1, eyes: 1, mouth: 'sheep' }; }
    else { F.head = { yaw: -0.15, tilt: -10, look: { x: -0.3, y: -1 } }; F.expr = { brow: 0.4, eyes: 0.8, mouth: 'grin' }; }
    F.gagU = u;
  }

  // ---- your arms
  function yourRight(t) {
    // your right arm: the spatula, the STOP palm, then out of shot; in from the bottom right corner to grip and turn the knob,
    // out again; in to catch his wrist, out again. A hand at rest is never left at the frame's edge.
    const w = worldT(t);
    const rest0 = { x: 900, y: 1650 }, up = { x: 846, y: 1300 }, away = { x: 1040, y: 2330 };
    if (t < T.stop) {
      const a = E.in2(inv(T.stop - 0.3, T.stop - 0.16, w)), s2 = E.back(inv(T.stop - 0.16, T.stop, w));
      const hand = { x: lerp(rest0.x + nz(41)(w) * 4, up.x, s2), y: lerp(rest0.y + nz(42)(w * 1.3) * 4 + a * 22, up.y, s2) };
      const stopPose = w > T.stop - 0.1;
      return { side: 'R', hand, pose: stopPose ? 'stop' : 'grip', ang: stopPose ? -80 * DEG : lerp(-128, -110, s2) * DEG, spatula: !stopPose, handScale: stopPose ? 1.45 : 1 };
    }
    if (t < T.unf) return { side: 'R', hand: up, pose: 'stop', ang: -80 * DEG, handScale: 1.45 };
    const e = raceE(t);
    // the STOP palm holds until the lid lands, then the arm drops out of shot
    if (e < 1.15) return { side: 'R', hand: up, pose: 'stop', ang: -80 * DEG, handScale: 1.45 };
    const kp = { x: D.KNOB.x + 6, y: D.KNOB.y - 4 };          // the knob's centre, the fist over it
    if (t < T.knob0 - 0.55) {
      const u = E.in2(clamp((e - 1.15) / 0.5));
      if (u >= 1) return null;
      return { side: 'R', hand: { x: lerp(up.x, away.x, u), y: lerp(up.y, away.y, u) }, pose: 'stop', ang: lerp(-80, -110, u) * DEG, handScale: 1.45 };
    }
    // reach the knob, grip it, turn it a quarter to OFF (the click), let go, and out
    if (t < T.knob1 + 0.75) {
      const go = E.io(inv(T.knob0 - 0.55, T.knob0, t)), turn = E.io(inv(T.knob0 + 0.06, T.knob1, t)), back = E.io(inv(T.knob1 + 0.2, T.knob1 + 0.75, t));
      // the fist turns about the knob's centre: the wrist sits a fist's length back along the hand's angle
      const ang = (-112 + turn * -46 * (1 - back)) * DEG, KC = { x: D.KNOB.x, y: D.KNOB.y - 2 };
      const onKnob = { x: KC.x - Math.cos(ang) * 54, y: KC.y - Math.sin(ang) * 54 };
      const H = { x: lerp(lerp(away.x, onKnob.x, go), away.x, back), y: lerp(lerp(away.y, onKnob.y, go), away.y, back) };
      const gripping = go > 0.92 && back < 0.08;
      return { side: 'R', hand: H, pose: gripping ? 'grip' : 'reach', ang, knobTurn: turn };
    }
    // catch his wrist, hold it, let go, and out
    if (t > T.catch - 0.36 && t < T.release + 0.85) {
      const F = lateFriend(t, friendState(t));
      const wristP = F.wrist || { x: 610, y: 1230 };
      const go = E.out(inv(T.catch - 0.36, T.catch, t)), back = E.io(inv(T.release + 0.25, T.release + 0.85, t));
      const H = { x: lerp(lerp(away.x, wristP.x + 26, go), away.x, back), y: lerp(lerp(away.y, wristP.y + 24, go), away.y, back) };
      const pose = go > 0.85 && back < 0.25 ? (t > T.catch ? 'grip' : 'cup') : 'reach';
      return { side: 'R', hand: H, pose, ang: lerp(-112, -150, go) * DEG };
    }
    return null;
  }
  function yourLeft(t) {
    if (t < T.unf) return null;
    const e = raceE(t);
    const lidK = lidState(t);
    // the mitt: in from the bottom left, onto the lid's knob, slides it, lets go, out
    const startP = { x: 40, y: 2330 };
    const kn = { x: lidK.x - 6, y: lidK.y - lidK.ry * 0.55 - 26 };
    let p;
    if (e < 0.5) p = { x: lerp(startP.x, D.LIDHOME.x - 6, E.out(e / 0.5)), y: lerp(startP.y, D.LIDHOME.y - D.LIDHOME.ry * 0.55 - 26, E.out(e / 0.5)) };
    else if (e < 1.35) p = kn;
    else { const u = E.io((e - 1.35) / 0.5); p = { x: lerp(kn.x, 40, u), y: lerp(kn.y, 2330, u) }; }
    if (e > 1.85) return null;
    return { side: 'L', hand: { x: p.x - 40, y: p.y + 44 }, pose: 'mitt', ang: -50 * DEG, size: 0.95, cuff: 0.7 };
  }
  // the lid: on the counter, then slid across onto the pan (race), and later the gag's world keeps it on
  function lidState(t) {
    const L = { ...D.LIDHOME };
    if (t < T.unf) return L;
    const e = raceE(t);
    const on = { x: D.PANP.x + 2, y: D.PANP.y - 2, rx: D.PANP.rx * 1.02, ry: D.PANP.ry * 1.02 };
    if (e < 0.55) return L;
    const u = E.io(inv(0.55, 0.92, e));
    const lift = Math.sin(u * Math.PI) * 26;
    return { x: lerp(L.x, on.x, u), y: lerp(L.y, on.y, u) - lift, rx: lerp(L.rx, on.rx, u), ry: lerp(L.ry, on.ry, u), tilt: Math.sin(u * Math.PI) * -4, on: u >= 1, u };
  }

  // ---- the POV camera: s about (ox, oy), then a shift
  function povCam(t) {
    let c = { s: 1, ox: 540, oy: 960, x: 0, y: 0, r: 0 };
    const d = K.drift(t, 5, 0.4);
    c.x += d.x; c.y += d.y;
    // the freeze: a hard little punch-in on the hit
    if (t >= T.stop && t < T.wi0) { const k = E.out(inv(T.stop, T.stop + 0.12, t)); c.s = 1 + 0.035 * k; c.ox = 760; c.oy = 1100; c.x = 0; c.y = 0; }
    // the water's what-if starts by pushing in on the jug's lip
    // the answer: back from the rewind, then toward the lid
    if (t >= T.rew1 && t < T.fl0) {
      const k = E.io(inv(T.ans0 - 0.05, T.ans0 + 0.35, t));
      c.s = lerp(1.03, 1.07, k); c.ox = lerp(760, 420, k); c.oy = lerp(1100, 1250, k); c.x = 0; c.y = 0;
    }
    if (t >= T.flRew1 && t < T.unf) {
      const k = E.io(inv(T.flRew1, T.flRew1 + 0.5, t));
      c.s = lerp(1.07, 1.1, k); c.ox = lerp(420, 760, k); c.oy = lerp(1250, 1060, k); c.x = 0; c.y = 0;
    }
    if (t >= T.unf && t < T.gag) {
      const k = E.io(inv(T.unf, T.unf + 0.5, t));
      c.s = lerp(1.1, 1.0, k); c.ox = 760; c.oy = lerp(1060, 1100, k);
      c.x = d.x * k; c.y = d.y * k;
      // the catch: a small lean in
      const k2 = E.io(inv(T.reach, T.catch, t)) * (1 - E.io(inv(T.release, T.release + 0.6, t)));
      c.s += 0.05 * k2; c.ox = lerp(c.ox, 600, k2); c.oy = lerp(c.oy, 1250, k2);
    }
    if (t >= T.gag) {
      // tilt up to take in the ceiling's alarm
      const k = E.io(inv(T.gag + 0.05, T.gag + 0.7, t));
      c.s = lerp(1.0, 1.08, k); c.ox = 740; c.oy = 500; c.y = lerp(0, 185, k) + d.y; c.x = d.x;
    }
    return c;
  }
  function applyCam(g, c) {
    g.translate(c.ox + c.x, c.oy + c.y); g.rotate((c.r || 0) * DEG); g.scale(c.s, c.s); g.translate(-c.ox, -c.oy);
  }

  function pov(g, t, o = {}) {
    const noOv = !!o.noOverlay;
    const w = worldT(t), frozen = t >= T.stop && t < T.unf;
    const c = o.cam || povCam(t);
    g.save(); applyCam(g, c);
    const F = lateFriend(t, friendState(t));
    const lidS = lidState(t);
    const knobTurn = E.io(inv(T.knob0 + 0.06, T.knob1, t));
    const burner = 1 - E.in2(inv(T.knob1 - 0.12, T.knob1 + 0.02, t));      // the gas goes out with the click at the end of the turn
    // ---- the fire's size: full until the lid lands; under the lid it's hidden
    const e = t >= T.unf ? raceE(t) : 0;
    const lidOn = t >= T.unf && e >= 0.92;
    const fireK = lidOn ? 0 : 1;
    const alarm = t >= T.gag ? 1 : 0;
    // ---- back to front
    D.kitchenBack(g, { t: w, alarm, street: (gg, x, y, ww, hh) => cameo(gg, t, x, y, ww, hh) });
    const tapRun = t < T.turn0 ? 1 : 1 - inv(T.turn0, T.turn0 + 0.15, w);
    D.tap(g, frozen ? (t < T.stop ? tapRun : 0) : tapRun, w, F.J && w < T.turn0 ? 860 : 860);
    drawFriend(g, t, F);
    D.island(g, { knob: knobTurn });
    D.flourBag(g, 126, 1176, 0.92);
    D.panBack(g, D.PANP, { t: w, burner });
    burnerFront(g, D.PANP, burner, w);
    if (!lidOn) D.fireGlow(g, D.PANP.x, D.PANP.y - 220, 760, fireK);
    if (fireK > 0) {
      D.flames(g, { x: D.PANP.x, y: D.PANP.y + 6, rx: D.PANP.rx * 0.86, ry: D.PANP.ry * 0.7, h: 520, t: w, n: 9 });
      D.embers(g, D.PANP.x, D.PANP.y - 220, 340, 640, w, 1);
    }
    D.panRimFront(g, D.PANP);
    // the lid (at home, sliding, or on) and the flames squeezed out at its rim
    if (lidOn) rimLicks(g, t, e);
    D.lid(g, { ...lidS, shadow: !lidS.u || lidS.u < 0.95 });
    // his arm reaching over the counter to the lid
    if (F.armFLate && F.sh) R.friendArm(g, { ...F.armF, S: F.sh.far }, F.s);
    // the race's drops, and their hiss on the lid
    if (t >= T.unf) raceDrops(g, t, F);
    // jug on the counter in front of the island's edge (once set down), drawn over the island
    if (F.J && (F.J.down || (t >= T.gag && !F.J.held))) drawJug(g, F.J);
    // your arms
    const L = yourLeft(t); if (L) R.yourArm(g, L);
    const Rr = yourRight(t);
    if (Rr) { const Kr = R.yourArm(g, Rr); if (Rr.spatula) spatula(g, Kr.H, Rr.ang); }
    if (t >= T.stop - 0.1 && t < T.wi0) fallingSpatula(g, t);
    if (t >= T.unf && t < T.unf + 1.2) fallenSpatula(g, t);
    g.restore();
    // ---- the freeze's look: colour drained a little, a cool cast, the hit's ring
    if (frozen) freezeLook(g, o.freezeT ?? t);
    // ---- type and marks
    if (!noOv) overlays(g, t, c, F);
  }
  function drawFriend(g, t, F) {
    const s = F.s;
    F.sh = null;
    const towelOnShoulder = !(F.towelHand);
    F.sh = R.friend(g, {
      x: F.X, y: F.Y, s, turn: F.turn, lean: F.lean, bob: F.bob || 0, head: F.head, expr: F.expr,
      armF: F.armF, armN: F.armN, armFLate: F.armFLate,
      mid: (gg, sh) => {
        // the tea towel over his left shoulder (a plant for the last picture)
        if (towelOnShoulder) {
          const p = sh.near; gg.save(); gg.translate(p.x - 6 * s, p.y - 14 * s); gg.rotate((F.turn > 0.5 ? 78 : 70) * DEG);
          gg.fillStyle = '#f7f7f2'; rr(gg, -10 * s, -22 * s, 150 * s, 44 * s, 8 * s); gg.fill();
          gg.fillStyle = '#e2483d'; gg.fillRect(20 * s, -22 * s, 8 * s, 44 * s); gg.fillRect(36 * s, -22 * s, 8 * s, 44 * s); gg.restore();
        }
        // the jug in his hands sits in front of his body, under his near hand
        if (F.J && !F.J.down && !(t >= T.gag && !F.J.held)) drawJug(gg, F.J);
      },
      front: (gg, sh) => {
        if (F.towelHand) {
          // the towel in his raised hand, flapping
          const A = F.armF; D.towel(gg, A.hand.x, A.hand.y, s * 0.9, (-150 + (F.fan || 0) * 25) * DEG, F.fan || 0);
        }
      },
    });
    // where his reaching wrist is (your hand catches it)
    F.wrist = F.armF && F.armF.hand ? { x: F.armF.hand.x + 30, y: F.armF.hand.y - 10 } : null;
  }
  function burnerFront(g, P, k, t) {
    // the gas ring's flames, seen licking round the front of the pan's base
    if (k <= 0.01) return;
    const y0 = P.y + 52;
    for (let i = 0; i < 13; i++) {
      const u = (i + 0.5) / 13, a = Math.PI * (0.08 + 0.84 * u), x = P.x + Math.cos(a) * P.rx * 0.86, y = y0 + Math.sin(a) * P.ry * 0.55;
      const h = (16 + 6 * nz(9600 + i)(t * 9)) * k;
      g.fillStyle = 'rgba(60,130,255,0.92)'; g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x + 2, y - h * 1.6, x + 9, y); g.fill();
      g.fillStyle = 'rgba(200,230,255,0.95)'; g.beginPath(); g.moveTo(x - 4, y); g.quadraticCurveTo(x + 1, y - h * 0.8, x + 4, y); g.fill();
    }
  }
  function spatula(g, H, ang) {
    g.save(); g.translate(H.x, H.y); g.rotate(ang);
    g.fillStyle = '#c98f52'; rr(g, 20, -12, 240, 24, 10); g.fill();
    g.fillStyle = '#b37a40'; rr(g, 20, 2, 240, 8, 4); g.fill();
    g.fillStyle = '#d9a466'; rr(g, 250, -34, 110, 68, 16); g.fill();
    g.restore();
  }
  function fallingSpatula(g, t) {
    // dropped as the hand flies up: it falls and turns; at the freeze it hangs in the air
    const w = Math.min(t, T.stop), u = Math.max(0, w - (T.stop - 0.1));
    const x = 820 - u * 120, y = 1500 + u * u * 2400, a = -1.95 + u * 9;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = '#c98f52'; rr(g, -120, -12, 240, 24, 10); g.fill(); g.fillStyle = '#d9a466'; rr(g, 110, -34, 110, 68, 16); g.fill();
    g.restore();
  }
  function fallenSpatula(g, t) {
    const u = t - T.unf; if (u > 0.4) return;
    const x = 820 - (0.1 + u) * 120, y = 1500 + (0.1 + u) * (0.1 + u) * 2400, a = -1.95 + (0.1 + u) * 9;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#c98f52'; rr(g, -120, -12, 240, 24, 10); g.fill(); g.fillStyle = '#d9a466'; rr(g, 110, -34, 110, 68, 16); g.fill(); g.restore();
  }
  function rimLicks(g, t, e) {
    const k = 1 - E.out(inv(0.92, 1.45, e)); if (k <= 0) return;
    for (const sd of [-1, 1]) {
      const x = D.PANP.x + sd * D.PANP.rx * 0.98, y = D.PANP.y - 4;
      for (let i = 0; i < 3; i++) {
        const h = (60 + 30 * nz(900 + i + (sd > 0 ? 9 : 0))(t * 7)) * k, wv = 20 * k;
        g.fillStyle = i === 0 ? PAL.fireR : i === 1 ? PAL.fireO : PAL.fireY;
        const sc = 1 - i * 0.3;
        g.beginPath(); g.moveTo(x - wv * sc, y); g.quadraticCurveTo(x + sd * h * 0.6 * sc, y - h * 0.5 * sc, x + sd * h * 0.9 * sc, y - h * sc); g.quadraticCurveTo(x + sd * h * 0.3 * sc, y - h * 0.2 * sc, x + wv * sc, y); g.fill();
      }
    }
  }
  function raceDrops(g, t, F) {
    const e = raceE(t);
    const F0 = friendState(T.unf + 0.001); const sp = spout(F0.J);    // where the slosh leaves the lip as his swing stops
    const n = 5;
    for (let i = 0; i < n; i++) {
      const r = rnd(8800 + i); const t0 = 0.1 + i * 0.035;
      const hit = { x: D.PANP.x - 60 + i * 34 + r() * 20, y: D.PANP.y - 66 - r() * 10 };
      const dur = 0.86 - t0 + r() * 0.08;
      const u = (e - t0) / dur;
      if (u < 0) continue;
      if (u <= 1) {
        const x = lerp(sp.x, hit.x, u), y = lerp(sp.y, hit.y, u) - Math.sin(u * Math.PI) * 70 * (1 - u * 0.3);
        g.fillStyle = rgba(PAL.water, 0.95); ell(g, x, y, 10 + r() * 4, 13 + r() * 4); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.8)'; ell(g, x - 3, y - 4, 3, 4); g.fill();
      } else {
        // the hiss: a splash and a puff of steam off the hot lid
        const v = (e - (t0 + dur)) / 0.7; if (v > 1) continue;
        g.strokeStyle = rgba(PAL.waterL, 0.8 * (1 - v)); g.lineWidth = 4; ell(g, hit.x, hit.y, 16 + 30 * v, 6 + 10 * v); g.stroke();
        for (let k = 0; k < 4; k++) {
          const px = hit.x + (k - 1.5) * 14 + nz(8900 + i * 4 + k)(e * 3) * 10, py = hit.y - 20 - v * (60 + k * 18);
          g.fillStyle = `rgba(255,255,255,${0.75 * (1 - v)})`; ell(g, px, py, 12 + v * 20, 10 + v * 16); g.fill();
        }
      }
    }
  }
  function freezeLook(g, t) {
    g.save();
    g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${0.55})`; g.fillRect(0, 0, 1080, 1920);
    g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(120,170,255,0.35)'; g.fillRect(0, 0, 1080, 1920);
    g.restore();
    // the hit: a white ring from your hand
    const u = inv(T.stop, T.stop + 0.45, t);
    if (u > 0 && u < 1) { g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - u)})`; g.lineWidth = 18 * (1 - u) + 2; ell(g, 846, 1180, 80 + u * 900, 80 + u * 900); g.stroke(); }
    if (t >= T.stop && t < T.stop + 0.07) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(0, 0, 1080, 1920); }
  }
  function cameo(g, t, x, y, w, h) {
    // the man in the maroon cap walks the pavement beyond the garden wall, right to left, small, early in the last picture
    // (left of the friend's head, gone before the towel goes up); he stops to sniff the air, then walks on out of the window
    if (t < T.gag + 0.3) return;
    const u = t - (T.gag + 0.3);
    if (u > 3.0) return;
    const px = x + key(u, [[0, 118], [0.9, 74, 'lin'], [1.7, 74], [2.7, -30, 'lin']]);
    const walking = u < 0.9 || u > 1.7;
    const py = y + h - 46 + (walking ? Math.abs(Math.sin(u * 7)) * -2 : 0);
    const sniff = u > 0.95 && u < 1.65 ? 1 : 0;
    g.save(); g.translate(px, py); g.scale(-1.3, 1.3);                                   // facing left
    g.fillStyle = '#7a6a52'; rr(g, -11, -6, 22, 30, 6); g.fill();                       // brown shirt
    g.fillStyle = '#a8704f'; ell(g, 0, -18 - sniff * 2, 9, 10); g.fill();                 // head (tilts up to sniff)
    g.fillStyle = '#7b1e2b'; ell(g, 0, -24 - sniff * 2, 10, 6); g.fill(); g.fillRect(-1, -26 - sniff * 2, 14, 4); // maroon cap, its brim forward
    g.fillStyle = '#3b2418'; ell(g, -4, -15 - sniff * 2, 1.4, 1.4); g.fill();             // the mole
    g.fillStyle = '#ffffff'; rr(g, 9, 0, 6, 8, 2); g.fill();                              // paper cup
    g.restore();
  }

  // ================================================================ type, chips, the ring
  function overlays(g, t, c, F) {
    // the line and the clock, from frame 0 to the freeze
    const head = 1 - E.in2(inv(T.stop - 0.04, T.stop + 0.16, t));
    if (head > 0 && t < T.wi0) {
      g.save(); g.globalAlpha = head;
      D.txt(g, 'YOUR PAN IS', 470, 400, 118, { stroke: 22, color: '#ffffff', shadow: 'rgba(20,24,36,0.35)', sy: 10 });
      D.txt(g, 'ON FIRE.', 470, 588, 196, { stroke: 26, color: '#ffd23a', shadow: 'rgba(20,24,36,0.35)', sy: 12 });
      D.stopwatch(g, 872, 412, 62, clamp(t / (T.stop - 0.02)), 1);
      g.restore();
    }
    // the chips on the three things, through the pick
    const wpt = (x, y) => ({ x: c.ox + c.x + (x - c.ox) * c.s, y: c.oy + c.y + (y - c.oy) * c.s });   // world → screen
    const popAt = (tw) => { const u = (t - tw) / 0.3; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
    const chipsOn = t < T.stop + 0.5 ? 1 : t < T.rew1 ? 0 : t < T.flRew1 + 0.2 ? 1 : 1 - inv(T.swing, T.swing + 0.3, t);
    if (chipsOn > 0 && (t < T.wi0 || t >= T.rew1) && t < T.unf) {
      const ans = t >= T.lidTick - 0.05;
      const wrong = (tt) => (t >= tt ? -1 : 0);
      g.save(); g.globalAlpha = chipsOn * (t < T.stop + 0.5 ? 1 - inv(T.stop + 0.25, T.stop + 0.5, t) : 1);
      const fl = wpt(126, 972), li = wpt(D.LIDHOME.x, D.LIDHOME.y - 70);
      const jb = F && F.J ? jugPt(F.J, 0, 10) : { x: 846, y: 1000 }; const jp = wpt(jb.x, jb.y);
      D.chip(g, { x: jp.x, y: jp.y, label: 'WATER', dy: 0, k: 1, pop: popAt(WI('n02', 'water')), state: ans ? wrong(T.lidTick + 0.25) : 0, size: 58, noPointer: true });
      D.chip(g, { x: fl.x, y: fl.y, label: 'FLOUR', dy: 40, k: 1, pop: popAt(WI('n02', 'flour')), state: ans ? wrong(T.lidTick + 0.4) : 0, size: 64 });
      D.chip(g, { x: li.x, y: li.y, label: 'LID', dy: 60, k: 1, pop: popAt(WI('n02', 'lid')) + (ans ? popAt(T.lidTick) * 1.4 : 0), state: ans ? 1 : 0, size: ans ? 80 : 64 });
      g.restore();
      // the condition, small, under the tick
      const ek = E.out(inv(T.escape, T.escape + 0.3, t)) * (1 - inv(T.swing, T.swing + 0.3, t));
      if (ek > 0) {
        D.plate(g, 'BIGGER THAN THE PAN?', 330, 1452, 44, ek, { bg: PAL.navy, color: '#ffffff' });
        D.plate(g, 'GET OUT. SHUT THE DOOR.', 330, 1512, 44, ek, { bg: PAL.navy, color: '#ffd23a' });
      }
    }
    // STOP!
    if (t >= T.stop - 0.04 && t < T.wi0 + 0.2) {
      const k = E.back(inv(T.stop - 0.04, T.stop + 0.12, t)), out = inv(T.wi0 - 0.1, T.wi0 + 0.2, t);
      g.save(); g.globalAlpha = 1 - out; g.translate(420, 780); g.rotate(-6 * DEG); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
      D.txt(g, 'STOP!', 0, 0, 230, { stroke: 30, color: '#ff3d2e', strokeColor: '#ffffff', shadow: 'rgba(20,24,36,0.35)', sy: 12 });
      g.restore();
    }
  }

  // ================================================================ the water's what-if
  function whatIfWater(g, t) {
    // 1. push in on the frozen jug, the water leaving its lip in slow motion (T.wi0 → T.xs0)
    if (t < T.xs0) {
      const k = E.io(inv(T.wi0, T.xs0, t));
      const F0 = lateFriend(T.stop, friendState(T.stop));
      const sp0 = spout(F0.J);
      pov(g, T.stop + 0.001, { noOverlay: true, freezeT: T.stop + 1, cam: { s: lerp(1.04, 1.75, k), ox: lerp(760, (sp0.x + D.PANP.x) / 2, k), oy: lerp(1100, (sp0.y + D.PANP.y) / 2 - 40, k), x: 0, y: 0 } });
      // the water: a glassy tongue from the lip, arcing down toward the pan (drawn in the same camera)
      const cam = { s: lerp(1.04, 1.75, k), ox: lerp(760, (sp0.x + D.PANP.x) / 2, k), oy: lerp(1100, (sp0.y + D.PANP.y) / 2 - 40, k) };
      g.save(); applyCam(g, { ...cam, x: 0, y: 0 });
      waterTongue(g, sp0, { x: D.PANP.x + 30, y: D.PANP.y - 20 }, E.in2(inv(T.wi0 + 0.15, T.xs0 + 0.05, t)), t);
      g.restore();
      whatIfTint(g, t);
      label(g, t, 'IF HE THROWS IT…', T.wi0 + 0.05);
      return;
    }
    // 2. the cross-section: drops sink, flash to steam, ×1,700, the oil thrown up (T.xs0 → T.fb0)
    if (t < T.fb0) { crossSection(g, t); whatIfTint(g, t, 0.5); label(g, t, 'IF HE THROWS IT…', T.wi0); counter(g, t); return; }
    // 3. the fireball, side-on, to the ceiling, then 4. the rewind
    if (t < T.rew0) { sideKitchen(g, t, { fireball: inv(T.fb0, T.fbHit + 0.9, t) }); whatIfTint(g, t, 0.5); label(g, t, 'IF HE THROWS IT…', T.wi0); return; }
    const r = inv(T.rew0, T.rew1, t);
    sideKitchen(g, t, { fireball: (1 - E.io(r)) * inv(T.fb0, T.fbHit + 0.9, T.rew0) });
    rewindLook(g, t, r);
  }
  function waterTongue(g, A, B, u, t) {
    if (u <= 0) return;
    // a ribbon of water from the spout, arcing, breaking into drops near its front
    const N = 26, pts = [];
    for (let i = 0; i <= N; i++) {
      const v = (i / N) * u;
      const x = lerp(A.x, B.x, v), y = lerp(A.y, B.y, v) - Math.sin(v * Math.PI) * 60 + v * v * 40;
      pts.push({ x, y, w: lerp(16, 9, v) });
    }
    g.fillStyle = rgba(PAL.water, 0.88);
    g.beginPath(); g.moveTo(pts[0].x, pts[0].y - pts[0].w);
    for (const p of pts.slice(0, Math.floor(N * 0.8))) g.lineTo(p.x, p.y - p.w);
    for (const p of pts.slice(0, Math.floor(N * 0.8)).reverse()) g.lineTo(p.x, p.y + p.w);
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.65)';
    g.beginPath(); for (const p of pts.slice(1, Math.floor(N * 0.7))) { g.moveTo(p.x, p.y - p.w * 0.5); g.arc(p.x, p.y - p.w * 0.5, 2.2, 0, TAU); } g.fill();
    // the front breaks into drops
    for (let i = 0; i < 7; i++) {
      const r = rnd(9100 + i), v = clamp(u - r() * 0.15);
      const x = lerp(A.x, B.x, v) + (r() - 0.5) * 30, y = lerp(A.y, B.y, v) - Math.sin(v * Math.PI) * 60 + v * v * 40 + (r() - 0.5) * 30;
      g.fillStyle = rgba(PAL.water, 0.92); ell(g, x, y, 7 + r() * 5, 8 + r() * 6); g.fill();
    }
  }
  function whatIfTint(g, t, k = 1) {
    // imagined: a pale, cool edge (the frozen moment's look carried into the what-if)
    g.save();
    g.fillStyle = rg(g, 540, 960, 520, 1200, [[0, 'rgba(210,230,255,0)'], [1, `rgba(210,230,255,${0.45 * k})`]]); g.fillRect(0, 0, 1080, 1920);
    g.restore();
  }
  function label(g, t, s, t0) {
    const k = E.out(inv(t0, t0 + 0.25, t));
    D.plate(g, s, 540, 330, 66, k, { rot: -1.5 });
  }
  function rewindLook(g, t, r) {
    g.save();
    g.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 14; i++) { const y = ((i * 151 + t * 2400) % 1920); g.fillRect(0, y, 1080, 6 + (i % 3) * 4); }
    // ◀◀
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.translate(540, 960);
    const sz = 70;
    for (const dx of [-sz * 0.5, sz * 0.5]) { g.beginPath(); g.moveTo(dx + sz * 0.5, -sz * 0.6); g.lineTo(dx - sz * 0.5, 0); g.lineTo(dx + sz * 0.5, sz * 0.6); g.closePath(); g.fill(); }
    g.restore();
  }

  // ---- the cross-section of the pan: cut in half, seen side-on (a sloped frying pan, its oil drawn deep enough to see into)
  const XS = { x: 540, rim: 1190, oilTop: 1268, bottom: 1488, wL: 120, wR: 960 };
  const wallX = (y, sd) => { const u = clamp((y - XS.rim) / (XS.bottom - XS.rim)); return sd < 0 ? lerp(XS.wL, XS.wL + 70, u) : lerp(XS.wR, XS.wR - 70, u); };
  function crossSection(g, t, o = {}) {
    g.fillStyle = lg(g, 0, 0, 0, 1920, [[0, '#fff3dc'], [1, '#ffe2bd']]); g.fillRect(0, 0, 1080, 1920);
    g.strokeStyle = 'rgba(200,170,130,0.16)'; g.lineWidth = 3;
    for (let y = 120; y < 1920; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
    const lidOn = !!o.lid, wt = o.worldT ?? T.stop;
    // the burner
    const burner = o.burner ?? 1, by = XS.bottom + 74;
    if (burner > 0) for (let i = 0; i < 9; i++) {
      const x = XS.x - 280 + i * 70, h = (36 + 10 * nz(9300 + i)(t * 7)) * burner;
      g.fillStyle = 'rgba(70,140,255,0.9)'; g.beginPath(); g.moveTo(x - 15, by); g.quadraticCurveTo(x, by - h * 1.5, x + 15, by); g.fill();
      g.fillStyle = 'rgba(200,230,255,0.95)'; g.beginPath(); g.moveTo(x - 6, by); g.quadraticCurveTo(x, by - h * 0.7, x + 6, by); g.fill();
    }
    g.fillStyle = '#5b636b'; rr(g, XS.x - 340, by - 2, 680, 24, 8); g.fill();
    g.fillStyle = '#3f464d'; rr(g, XS.x - 300, by + 22, 600, 70, 10); g.fill();
    const erupt = inv(T.erupt, T.fb0, t);
    // the steam under the oil lifts it
    const R0 = steamR(t), bulge = Math.max(0, R0 - (XS.bottom - XS.oilTop) * 0.55) * 0.9 * (1 - erupt);
    const oilTop = XS.oilTop;
    g.save(); g.beginPath(); g.moveTo(wallX(XS.rim, -1), XS.rim - 400); g.lineTo(wallX(XS.rim, 1), XS.rim - 400); g.lineTo(wallX(XS.bottom, 1), XS.bottom); g.lineTo(wallX(XS.bottom, -1), XS.bottom); g.closePath(); g.clip();
    g.fillStyle = lg(g, 0, oilTop - 60, 0, XS.bottom, [[0, '#ffd15a'], [1, '#e2901a']]);
    g.beginPath(); g.moveTo(wallX(XS.bottom, -1), XS.bottom); g.lineTo(wallX(oilTop, -1) - 10, oilTop);
    for (let i = 0; i <= 48; i++) {
      const x = lerp(wallX(oilTop, -1), wallX(oilTop, 1), i / 48), d = Math.exp(-Math.pow((x - XS.x) / 170, 2));
      g.lineTo(x, oilTop - bulge * d + Math.sin(i * 0.9 + t * 6) * 4 * (1 - erupt));
    }
    g.lineTo(wallX(oilTop, 1) + 10, oilTop); g.lineTo(wallX(XS.bottom, 1), XS.bottom); g.closePath(); g.fill();
    // a few rising heat shimmers in the oil
    g.strokeStyle = 'rgba(255,240,190,0.5)'; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const x = 240 + i * 120, y = XS.bottom - 30 - ((t * 60 + i * 37) % 160); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 10, x, y - 20); g.stroke(); }
    if (!lidOn) { steamPuffs(g, t); drops(g, t, 'under'); }
    g.restore();
    // the pan: sloped walls and a thick base, cut (the cut face hatched); the hot base glows
    g.fillStyle = lg(g, 0, XS.bottom, 0, XS.bottom + 30, [[0, '#ff7a2a'], [1, '#6e2610']]); poly(g, [[wallX(XS.bottom, -1) + 6, XS.bottom], [wallX(XS.bottom, 1) - 6, XS.bottom], [wallX(XS.bottom, 1) - 2, XS.bottom + 30], [wallX(XS.bottom, -1) + 2, XS.bottom + 30]]); g.fill();
    g.fillStyle = 'rgba(255,150,70,0.4)'; poly(g, [[wallX(XS.bottom, -1) + 10, XS.bottom - 12], [wallX(XS.bottom, 1) - 10, XS.bottom - 12], [wallX(XS.bottom, 1) - 8, XS.bottom], [wallX(XS.bottom, -1) + 8, XS.bottom]]); g.fill();
    g.fillStyle = '#2b2c31';
    for (const sd of [-1, 1]) {
      const x0 = wallX(XS.rim, sd), x1 = wallX(XS.bottom, sd);
      poly(g, [[x0 - sd * 6, XS.rim], [x0 + sd * 22, XS.rim], [x1 + sd * 18, XS.bottom + 30], [x1 - sd * 14, XS.bottom + 30]]); g.fill();
    }
    g.fillStyle = '#1c1d21'; poly(g, [[wallX(XS.rim, 1) + 16, XS.rim + 8], [1120, XS.rim + 60], [1120, XS.rim + 84], [wallX(XS.rim, 1) + 12, XS.rim + 34]]); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 3;
    for (let x = wallX(XS.bottom, -1) + 10; x < wallX(XS.bottom, 1) - 10; x += 18) { g.beginPath(); g.moveTo(x, XS.bottom + 28); g.lineTo(x + 10, XS.bottom + 14); g.stroke(); }
    // flames on the oil, before the eruption
    if (!lidOn && erupt < 1) D.flames(g, { x: XS.x, y: oilTop - bulge * 0.6, rx: 360, ry: 36, h: 480 * (1 - erupt * 0.7), t: wt + (t - T.xs0) * 0.25, n: 9, seed: 3 });
    if (lidOn) lidSection(g, t, o);
    if (!lidOn) { drops(g, t, 'over'); oilSpray(g, t); }
  }
  // the drops: in from the top, through the flames, into the oil, down to the bottom
  const DROPS = [0, 1, 2, 3].map((i) => { const r = rnd(9500 + i); return { x: 330 + i * 140 + (r() - 0.5) * 40, d: r() * 0.22 + i * 0.05, sz: 20 + r() * 4, hero: i === 1 }; });
  function dropPos(d, t) {
    const tIn = T.xs0 - 0.05, tOil = T.xs0 + 0.55, tBot = T.sink1 - 0.1;
    const sz = d.hero ? 26 : d.sz;
    if (t < tIn + d.d) return null;
    let y;
    if (t < tOil + d.d) y = lerp(520, XS.oilTop - 4, E.in2(inv(tIn + d.d, tOil + d.d, t)));
    else y = lerp(XS.oilTop + 14, XS.bottom - sz - 4, E.out(inv(tOil + d.d, tBot + d.d * 0.4, t)));
    return { x: d.x + Math.sin(t * 3 + d.x) * 3, y, sz, under: t >= tOil + d.d };
  }
  function drops(g, t, pass) {
    for (const d of DROPS) {
      const tf = T.flash + d.d * 0.25;
      if (t > tf + 0.05) continue;                      // it has flashed to steam
      const P = dropPos(d, t); if (!P) continue;
      if ((pass === 'under') !== P.under) continue;
      const { x, y, sz } = P;
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, y - sz * 1.62); g.quadraticCurveTo(x + sz * 1.22, y - sz * 0.1, x, y + sz * 1.08); g.quadraticCurveTo(x - sz * 1.22, y - sz * 0.1, x, y - sz * 1.62); g.fill();
      g.fillStyle = PAL.water; g.beginPath(); g.moveTo(x, y - sz * 1.5); g.quadraticCurveTo(x + sz * 1.1, y - sz * 0.1, x, y + sz); g.quadraticCurveTo(x - sz * 1.1, y - sz * 0.1, x, y - sz * 1.5); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)'; ell(g, x - sz * 0.32, y - sz * 0.3, sz * 0.24, sz * 0.32); g.fill();
    }
  }
  // the hero drop's steam: 1,700 drop-sized puffs (counted on screen); the others make smaller clouds
  const PUFFS = (() => { const r = rnd(12345), a = []; for (let i = 0; i < 1700; i++) { const ang = Math.PI + r() * Math.PI, rad = Math.sqrt(r()); a.push({ ang, rad, sz: 0.75 + r() * 0.5 }); } return a; })();
  const steamR = (t) => lerp(26, 250, E.out(inv(T.flash, T.count1, t)));
  function steamPuffs(g, t) {
    if (t < T.flash) return;
    const hero = DROPS.find((d) => d.hero), cx = hero.x, cy = XS.bottom - 10;
    const n = t < T.count0 ? Math.round(lerp(1, 30, inv(T.flash, T.count0, t))) : Math.round(lerp(30, 1700, E.in2(inv(T.count0, T.count1, t))));
    const R0 = steamR(t), rise = inv(T.erupt, T.fb0, t) * 700;
    for (let i = 0; i < n; i++) {
      const p = PUFFS[i], r2 = R0 * p.rad;
      const x = cx + Math.cos(p.ang) * r2 * 1.25, y = cy + Math.sin(p.ang) * r2 - rise * (0.6 + p.rad * 0.8);
      g.fillStyle = 'rgba(255,255,255,0.95)'; ell(g, x, y, 8 * p.sz, 8 * p.sz); g.fill();
    }
    for (const d of DROPS) {
      if (d.hero) continue; const tf = T.flash + d.d * 0.25; if (t < tf) continue;
      const k = E.out(inv(tf, tf + 1.3, t)), r3 = 110 * k;
      for (let i = 0; i < 110; i++) { const p = PUFFS[(i * 13 + (d.x | 0)) % 1700]; g.fillStyle = 'rgba(255,255,255,0.88)'; ell(g, d.x + Math.cos(p.ang) * r3 * p.rad * 1.2, XS.bottom - 10 + Math.sin(p.ang) * r3 * p.rad - rise * 0.7, 6.5 * p.sz, 6.5 * p.sz); g.fill(); }
    }
  }
  function counter(g, t) {
    if (t < T.count0 - 0.3) return;
    const n = t < T.count0 ? 1 : Math.round(lerp(1, 1700, E.in2(inv(T.count0, T.count1, t))));
    const k = E.out(inv(T.count0 - 0.3, T.count0, t)) * (1 - E.in2(inv(T.erupt - 0.05, T.erupt + 0.25, t)));
    if (k <= 0) return;
    g.save(); g.globalAlpha = k;
    D.txt(g, '×' + n.toLocaleString('en-US'), 540, 560, 230, { stroke: 28, color: '#ffffff', shadow: 'rgba(20,24,36,0.3)', sy: 12 });
    g.restore();
  }
  // the oil, thrown up by the steam: droplets that catch fire as they rise
  const SPRAY = (() => { const r = rnd(4242), a = []; for (let i = 0; i < 170; i++) a.push({ x: (r() - 0.5) * 2, vy: 0.55 + r() * 0.6, vx: (r() - 0.5) * 0.9, sz: 7 + r() * 13, ign: 0.08 + r() * 0.3 }); return a; })();
  function oilSpray(g, t) {
    const u = inv(T.erupt, T.fb0 + 0.1, t); if (u <= 0) return;
    for (const sp of SPRAY) {
      const x = XS.x + sp.x * 240 + sp.vx * 620 * u, y = XS.oilTop - 20 - sp.vy * 1300 * u + 280 * u * u;
      if (u > sp.ign) {
        const k = clamp((u - sp.ign) * 4);
        g.fillStyle = PAL.fireR; g.beginPath(); g.moveTo(x - sp.sz * (1 + k), y); g.quadraticCurveTo(x, y + sp.sz * 5 * k, x + sp.sz * (1 + k), y); g.fill();
        g.fillStyle = k < 0.5 ? PAL.fireY : PAL.fireO; ell(g, x, y, sp.sz * (1 + k), sp.sz * (1 + k)); g.fill();
      } else { g.fillStyle = '#ffc94a'; ell(g, x, y, sp.sz * 0.8, sp.sz * 0.8); g.fill(); }
    }
    g.fillStyle = rg(g, XS.x, XS.oilTop - 60, 10, 560 * u, [[0, `rgba(255,250,220,${0.9 * (1 - u * 0.5)})`], [1, 'rgba(255,200,80,0)']]); g.fillRect(0, 0, 1080, 1920);
  }
  function lidSection(g, t, o) {
    // the lid on: the last flames curl down under it and die (cutaway)
    const k = 1 - E.io(inv(T.xl0 + 0.1, T.xl1 - 0.4, t));
    g.fillStyle = '#c3ccd4'; g.beginPath(); g.moveTo(XS.wL - 24, XS.rim - 4); g.quadraticCurveTo(XS.x, XS.rim - 200, XS.wR + 24, XS.rim - 4); g.lineTo(XS.wR + 24, XS.rim + 8); g.quadraticCurveTo(XS.x, XS.rim - 182, XS.wL - 24, XS.rim + 8); g.fill();
    g.fillStyle = '#16181c'; rr(g, XS.x - 40, XS.rim - 246, 80, 44, 14); g.fill();
    if (k > 0.01) {
      g.save(); g.beginPath(); g.moveTo(XS.wL, XS.oilTop + 4); g.quadraticCurveTo(XS.x, XS.rim - 186, XS.wR, XS.oilTop + 4); g.closePath(); g.clip();
      D.flames(g, { x: XS.x, y: XS.oilTop, rx: 340, ry: 30, h: 170 * k, t: t * 0.8, n: 9, seed: 5, k: Math.max(0.05, k) });
      g.restore();
    }
    // the air under it running out
    const a = 1 - inv(T.xl0, T.xl1 - 0.5, t);
    for (let i = 0; i < 10; i++) { const r = rnd(9900 + i); if (r() > a) continue; g.fillStyle = 'rgba(120,180,255,0.8)'; ell(g, XS.wL + 80 + r() * 680, XS.oilTop - 30 - r() * 90, 8, 8); g.fill(); }
  }
  function cutLid(g, t) {
    crossSection(g, t, { lid: true, burner: 1 - E.io(inv(T.knob0 + 0.05, T.knob1, t)) });
    const k = E.out(inv(T.xl0, T.xl0 + 0.25, t));
    D.plate(g, 'NO AIR', 540, 820, 80, k * (1 - inv(T.xl1 - 0.25, T.xl1, t)));
  }

  // ---- the kitchen side-on: the island, the pan, the cupboards, the ceiling (no people)
  const PANY = 1318;
  function sideKitchen(g, t, o = {}) {
    g.fillStyle = lg(g, 0, 0, 0, 1920, [[0, '#fff6e6'], [1, '#fbe6c6']]); g.fillRect(0, 0, 1080, 1920);
    // the ceiling, its alarm and a light
    g.fillStyle = '#fff1dc'; g.fillRect(0, 0, 1080, 300); g.fillStyle = '#ead6b6'; g.fillRect(0, 300, 1080, 14);
    D.smokeAlarm(g, 760, 336, 1.2, 0, t);
    g.strokeStyle = '#c9b494'; g.lineWidth = 6; g.beginPath(); g.moveTo(300, 314); g.lineTo(300, 470); g.stroke();
    g.fillStyle = '#f6c94a'; g.beginPath(); g.moveTo(240, 520); g.lineTo(360, 520); g.lineTo(330, 470); g.lineTo(270, 470); g.closePath(); g.fill();
    // the wall behind: cupboards (left), a sunny window (right), the tiles
    g.fillStyle = PAL.cabD; g.fillRect(-20, 600, 400, 340); g.fillStyle = PAL.cab; rr(g, -10, 612, 180, 316, 10); g.fill(); rr(g, 186, 612, 180, 316, 10); g.fill();
    g.fillStyle = '#ffffff'; rr(g, 640, 600, 320, 340, 6); g.fill();
    g.fillStyle = lg(g, 0, 616, 0, 924, [[0, '#7cc8f2'], [1, '#e4f6ff']]); g.fillRect(656, 616, 288, 308);
    g.fillStyle = '#ffffff'; g.fillRect(794, 616, 12, 308); g.fillRect(656, 760, 288, 10);
    g.fillStyle = PAL.tile; g.fillRect(0, 960, 1080, 380);
    g.strokeStyle = PAL.grout; g.lineWidth = 3; for (let y = 960; y < 1340; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
    // the island, side-on, with drawers
    g.fillStyle = PAL.islandFront; g.fillRect(100, 1400, 880, 560);
    g.fillStyle = PAL.island; g.fillRect(70, 1360, 940, 48); g.fillStyle = PAL.counterD; g.fillRect(70, 1406, 940, 10);
    for (const [y, h] of [[1440, 140], [1600, 140], [1760, 200]]) for (const x of [130, 560]) {
      rr(g, x, y, 390, h - 18, 10); g.fillStyle = '#4b8c80'; g.fill();
      g.fillStyle = '#e9eef0'; rr(g, x + 150, y + 24, 90, 12, 6); g.fill();
    }
    // the pan on its burner
    g.fillStyle = '#5b636b'; g.fillRect(400, PANY + 18, 280, 24);
    g.fillStyle = '#2b2c31'; poly(g, [[350, PANY - 50], [730, PANY - 50], [706, PANY + 18], [374, PANY + 18]]); g.fill();
    g.fillStyle = '#1c1d21'; poly(g, [[728, PANY - 40], [930, PANY - 6], [926, PANY + 12], [716, PANY - 18]]); g.fill();
    // the fireball: up from the pan, onto the ceiling, rolling along it
    const f = o.fireball ?? 0;
    if (f > 0) fireball(g, t, f);
    else D.flames(g, { x: 540, y: PANY - 46, rx: 170, ry: 16, h: 280, t: T.stop, n: 7 });
  }
  const FB = (() => { const r = rnd(5151), a = []; for (let i = 0; i < 130; i++) a.push({ a: r(), b: r(), c: r(), d: r() }); return a; })();
  function fireball(g, t, f) {
    // f 0..1: the column rises (0–0.45), hits the ceiling and spreads (0.45–1)
    const rise = E.out(clamp(f / 0.45)), spread = E.out(clamp((f - 0.4) / 0.6));
    const base = PANY - 50, top = lerp(base, 330, rise), ceil = 330;
    const layers = [['rgba(90,60,50,0.5)', 1.25], [PAL.fireR, 1.0], [PAL.fireO, 0.78], [PAL.fireY, 0.56], [PAL.fireW, 0.32]];
    for (const [col, sc] of layers) {
      g.fillStyle = col;
      for (const p of FB) {
        let x, y, r;
        if (p.a < 0.55) { const h = p.b; x = 540 + (p.c - 0.5) * lerp(170, 360, h) * (0.6 + rise * 0.6); y = lerp(base, top, h); r = lerp(70, 150, h) * (0.4 + rise * 0.8); }
        else { const s2 = (p.b - 0.5) * 2; x = 540 + s2 * lerp(80, 740, spread); y = ceil + 40 + p.c * 130 * spread + Math.abs(s2) * 30; r = lerp(60, 160, p.d) * spread; }
        x += nz(5200 + (p.a * 100 | 0))(t * 2) * 14; y += nz(5300 + (p.b * 100 | 0))(t * 2) * 10;
        if (r * sc < 1) continue;
        ell(g, x, y, r * sc, r * sc * 0.9); g.fill();
      }
    }
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg(g, 540, lerp(base, 500, rise), 50, 1150, [[0, 'rgba(255,160,60,0.45)'], [1, 'rgba(255,120,40,0)']]); g.fillRect(0, 0, 1080, 1920); g.restore();
  }

  // ================================================================ flour's what-if, side-on
  function whatIfFlour(g, t) {
    const boom = inv(T.flBoom, T.flBoom + 0.55, t);
    if (t < T.flRew0) {
      sideKitchen(g, t, { fireball: 0 });
      // the bag tipping in from the top left, its flour billowing over the flames
      const tip = E.out(inv(T.fl0, T.fl0 + 0.45, t));
      g.save(); g.translate(lerp(150, 340, tip), lerp(860, 1060, tip)); g.rotate(lerp(-30, -125, tip) * DEG); D.flourBag(g, 0, 0, 1.2); g.restore();
      const cloud = E.out(inv(T.fl0 + 0.3, T.flBoom, t));
      for (let i = 0; i < 70; i++) {
        const r = rnd(6600 + i), a = r() * TAU, rad = Math.sqrt(r()) * lerp(40, 320, cloud);
        const x = 480 + Math.cos(a) * rad * 1.2 + nz(6700 + i)(t) * 20, y = 1150 + Math.sin(a) * rad * 0.7 - cloud * 90;
        const ign = boom > r() * 0.5;
        g.fillStyle = ign ? (r() < 0.5 ? PAL.fireY : PAL.fireO) : 'rgba(255,253,246,0.95)';
        ell(g, x, y, (26 + r() * 30) * (0.5 + cloud * 0.7) * (1 + boom * 0.8), (24 + r() * 26) * (0.5 + cloud * 0.7) * (1 + boom * 0.8)); g.fill();
      }
      if (boom > 0) { g.fillStyle = `rgba(255,250,225,${0.75 * (1 - boom)})`; g.fillRect(0, 0, 1080, 1920); }
      whatIfTint(g, t, 0.5);
      label(g, t, 'IF YOU USE FLOUR…', T.fl0);
      return;
    }
    const r = inv(T.flRew0, T.flRew1, t);
    sideKitchen(g, t, { fireball: (1 - E.io(r)) * 0.4 });
    rewindLook(g, t, r);
  }

  U.endcard();
  C.start();
})();
