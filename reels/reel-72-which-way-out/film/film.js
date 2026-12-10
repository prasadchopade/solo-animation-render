// Reel 72 · Which Way Out? — a burning cinema, your little cousin, and the side exit nobody uses.
// Every shot is a pure function of t (seek(t) paints any frame in any order). The hall is world.js; the people, people.js
// and chars.js. Times come from the placed voice (window.WORDS) once it exists; until then, from the script's estimates.
(() => {
  const { put, scene, canvas, el, reg } = C;
  const K = window.KIT, U = window.UI, WD = window.WORLD, CR = window.CROWD, CH = window.CHARS;
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2, PI = Math.PI;
  const mj = CR.mj, ease = CR.ease;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn'];

  // ------------------------------------------------------------------ the clock: word times when the voice is placed, else estimates
  const W = (pid, i = 0, est) => { const ws = K.words(pid); return ws.length ? (i < 0 ? ws[ws.length + i].t1 : ws[Math.min(i, ws.length - 1)].t0) : est; };
  const T = {
    alarm: W('n01', -1, 3.05) + 0.06,   // after "...cousin, Pihu.": the alarm, in the gap before "Get her out."
    stand: W('n02', -1, 4.37) + 0.05,   // after "Get her out.": the room stands
    pull: W('p01', 0, 7.43) - 0.3,      // Pihu: "Mummy's out there!"
    pick: W('n04', 0, 9.14),            // "Which way out?"
    jam: W('n05', 0, 11.64) - 0.22,     // cut to the jam
    turn: W('p02', 0, 15.41) - 0.32,    // you turn to the front; Pihu: "No! Mummy's that way!"
    low: W('n07', 0, 20.54) - 0.14,     // you carry her low down the aisle
    door: W('n08', 0, 26.31) - 0.28,    // at the door: "So show them one."
    see: W('x01', 0, 29.49) - 0.85,     // the queue sees it: his back to us, then he turns: "There's a door!"
    reveal: W('n06', 0, 17.25) - 0.12,  // "But ten steps from your seat...": down the empty aisle to the door
    lane: W('m01', 0, 32.56) - 0.35,    // the lane: her mum calls, Pihu runs to her
    last: W('n09', 0, 35.64) - 0.26,    // the last picture: "That sign had been glowing..."
  };
  T.white = T.alarm + 0.18;             // the film cuts out
  T.doors = T.stand + 0.2;              // the lobby doors swing open at the back
  T.tOpen = W('n08', -1, 27.38) + 0.22; // the side door bangs open
  T.peelDelay = 1.05;                   // the queue's tail starts to turn a second after
  T.tStand = T.stand;
  const people = CR.buildCrowd(T);
  const crowdT = (t) => (t >= T.jam ? t + 30 : t);          // a cut can skip time: by the jam, everyone's had half a minute to get there
  const T2 = { ...T, tOpen: T.tOpen + 30 };                  // (the door opens on the film's clock, so on the crowd's it's 30 s later)
  const crowdAt = (p, t) => CR.where(p, crowdT(t), t >= T.jam ? T2 : T);

  // ------------------------------------------------------------------ shot 1–3: the seat (frame 0 to the pick), one camera
  function seatCam(t) {
    const push = mj((t - 0.0) / 11.5) * 0.06, d = K.drift(t, 3, 0.25);
    return WD.camera({ x: -2.85, y: 1.6, z: 6.35, yaw: 0.2, f: 720 * (1 + push), cx: 540 + d.x, cy: 1000 + d.y });
  }
  function drawSeat(g, t) {
    const c = seatCam(t), white = clamp((t - T.white) / 0.08);
    WD.frontRoom(g, c, t, { white });
    // rows A and B, far to near: the people of a row, then its seat backs (which hide their lower halves)
    for (const r of [1, 0].reverse()) {
      const inRow = people.filter((p) => p.row === r).map((p) => ({ p, w: CR.where(p, t, T) })).sort((a, b) => a.w.z - b.w.z);
      for (const { p, w } of inRow) CR.figure(g, c, p, w, { mode: 'back' });
      WD.seatRow(g, c, r, 'back');
    }
    // the smoke under the ceiling, lowering
    WD.smoke(g, c, t, lerp(8.6, 6.9, mj(t / 14)), { dist: 7.5 });
  }

  // Pihu at the seat: worried at frame 0, startled by the alarm, up and turned toward the aisle, then she takes your hand and
  // pulls, pointing the way everyone's going. Key poses with eased moves between them, and holds with only a breath and a blink.
  function pihuSeat(t) {
    const up = ease(T.stand + 0.05, T.stand + 0.75, t), turn = ease(T.stand + 0.25, T.stand + 1.0, t);
    const startle = Math.exp(-Math.pow((t - T.alarm - 0.12) / 0.16, 2));
    const reach = ease(T.pull - 0.8, T.pull - 0.3, t), pull = ease(T.pull - 0.3, T.pull + 0.15, t), point = ease(T.pull - 0.25, T.pull + 0.45, t);
    // tugs: a quick lean toward the aisle and a hold, every 0.7 s
    const tp = Math.max(0, t - T.pull - 0.2), tug = t > T.pull + 0.2 ? Math.pow(Math.max(0, Math.sin(PI * ((tp / 0.7) % 1))), 3) : 0;
    const breath = Math.sin(TAU * 0.3 * t) * 0.006;
    const blinkAt = [1.55, 3.95, 6.0, 10.3];
    const blink = Math.max(...blinkAt.map((b) => Math.exp(-Math.pow((t - b) / 0.05, 2))));
    const R = 112;
    const x = lerp(700, 660, up) + pull * 22, y = lerp(1500, 1400, up) - startle * 12;
    return { x, y, R, up, turn, startle, reach, pull, point, tug, breath, blink };
  }
  // your hand: on the armrest just below the frame; it comes up to her reaching hand, and she pulls it toward her
  function yourHand(t, P) {
    const meet = [P.x - 1.25 * P.R, P.y + 1.2 * P.R], held = [P.x - 0.72 * P.R, P.y + 0.84 * P.R];   // hands above the 1536 line
    const k1 = ease(T.pull - 0.75, T.pull - 0.3, t), k2 = P.pull;
    const rest = [480, 1760];
    return [lerp(lerp(rest[0], meet[0], k1), held[0], k2), lerp(lerp(rest[1], meet[1], k1), held[1], k2), k1];
  }
  function drawPihuSeat(g, t, P) {
    const [hx, hy] = yourHand(t, P);
    const to = (dx, dy) => [(hx - P.x) / P.R + dx, (hy - P.y) / P.R + dy];
    const blend = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    // standing, her arms hang at her sides near their full reach: aimed at hip height they had to bend out sideways, and she
    // stood hands on hips, which reads impatient, not scared (the final's review)
    const lapL = [-0.24, 1.5], lapR = [0.22, 1.56], hangL = [-0.86, 1.92], hangR = [0.88, 1.9];
    const restL = blend(lapL, hangL, P.up), restR = blend(lapR, hangR, P.up);
    const armL = { to: blend(restL, to(0.1, -0.05), P.reach), pole: 1, hand: P.reach > 0.5 ? 'grip' : 'fist', thumb: 1 };
    // the point travels on an arc: from her side, up past the front of her chest, out to the aisle (minimum-jerk between keys)
    const pk = P.point, mid = [1.0, 0.7], tip = [1.6, -0.75 + P.tug * 0.04];
    const pathTo = pk < 0.5 ? blend(restR, mid, mj(pk / 0.5)) : blend(mid, tip, mj((pk - 0.5) / 0.5));
    const armR = { to: pathTo, hint: [1.5, 1.3], hand: P.point > 0.6 ? 'point' : 'fist', thumb: -1 };
    const yaw = lerp(-0.42, 0.42, P.turn), headYaw = lerp(-0.6, 0.62, P.turn) + P.startle * 0.05;
    // her mouth open on her own words (it opened 0.35 s before her voice and shut 0.6 s before it ended): her line follows the
    // narrator's by 0.16 s, so her lips are what show it's her speaking
    const say1 = W('p01', 0, 7.43) - 0.06, say1end = W('p01', -1, 8.71) - 0.02;
    const mouth = t > say1 && t < say1end ? 'shout' : P.startle > 0.3 || (t > T.alarm && t < T.stand + 0.5) ? 'o' : 'closed';
    CH.pihu(g, {
      x: P.x + P.tug * 6, y: P.y + P.breath * P.R, R: P.R, yaw, headYaw, tilt: lerp(0.05, -0.06, P.turn) + P.pull * 0.05,
      lean: P.pull * 0.05 + P.tug * 0.03,
      look: [lerp(-0.8, 0.85, P.turn), lerp(-0.55, -0.2, P.turn) - P.startle * 0.6], blink: P.blink, brow: clamp(0.55 + P.startle + P.turn * 0.3), mouth,
      armL, armR, lightSide: -1, warm: clamp((t - T.doors) / 0.6) * 0.8, frown: true,
    });
  }
  // you, from behind: seated at the bottom left; your hand comes up into frame when Pihu takes it
  function drawYouSeat(g, t, P) {
    const up = ease(T.stand + 0.3, T.stand + 1.0, t);
    CH.youBack(g, { x: 165, y: lerp(1650, 1610, up), R: 132, turn: lerp(0.25, 0.4, up), lit: 'back' });
    const [hx, hy, k] = yourHand(t, P);
    if (k > 0.001) CH.youArm(g, { from: [330, 1990], to: [hx - 18, hy + 30], u: 40, dark: true, pose: 'open', thumb: -1 });
  }

  // ------------------------------------------------------------------ shot 4: the jam (reverse angle, over your shoulder, up the rake)
  const depth = (c, p) => c.toCam(p)[2];
  function jamCam(t) {
    const d = K.drift(t, 2.5, 0.3), u = mj((t - T.jam) / 5);
    // from the middle of the hall, standing height, square on to the two lobby doors; a slow push in
    return WD.camera({ x: 0.0, y: 4.7, z: 17.85 + 0.15 * u, yaw: PI, f: 640, cx: 540 + d.x, cy: 860 + d.y });
  }
  function backHall(g, c, t, o = {}) {
    WD.backRoom(g, c, t, { open: 1 });
    WD.aisles(g, c, 1);
    const items = [];
    for (let r = 0; r < WD.HALL.rows; r++) { const z = WD.rowZ(r) + 0.32; if (depth(c, [0, 1, z]) < 0.8) continue; items.push({ d: depth(c, [0, WD.floorY(z) + 0.7, z]), draw: () => WD.seatRow(g, c, r, 'front', { flipped: true }) }); }
    for (const p of (o.extras || [])) {
      const sz = 0.05 * Math.pow(Math.max(0, Math.sin(TAU * 0.55 * t - p.z0 * 0.35 + p.jit * 0.5)), 3);
      const w = { x: p.x0, z: p.z0 + sz, y: WD.TOPY, stand: 1, face: PI, walk: 0, moving: 0 };
      if (depth(c, [w.x, w.y + 1, w.z]) < 0.6) continue;
      items.push({ d: depth(c, [w.x, w.y + 1, w.z]), draw: () => CR.figure(g, c, p, w, { mode: 'lit', armsUp: o.armsUp, lift: Math.sin(TAU * 0.55 * t + p.jit * 3) }) });
    }
    for (const p of people) {
      const w = crowdAt(p, t); if (w.out || depth(c, [w.x, w.y + 1, w.z]) < 0.6) continue;
      items.push({ d: depth(c, [w.x, w.y + 1, w.z]), draw: () => CR.figure(g, c, p, w, { mode: 'lit', armsUp: o.armsUp, lift: Math.sin(TAU * 0.55 * t + p.jit * 3) }) });
    }
    items.sort((a, b) => b.d - a.d).forEach((i) => i.draw());
    WD.smoke(g, c, t, o.smoke ?? lerp(6.6, 6.05, mj((t - T.jam) / 6)), { dist: o.smokeDist ?? 5.2, drift: 1 });
    if (o.after) o.after(c);
  }
  // the jam's extras: the landing packed wall to wall in front of both doors (seen only in this shot; the crowd model keeps the
  // queues down the aisles for the shots that need them)
  const JAM_EXTRAS = (() => {
    const r = C.mulberry32(9917), out = [];
    for (let z = 19.38; z < 21.75; z += 0.42) for (let x = -4.3; x <= 4.3; x += 0.46) {
      if (r() < 0.08) continue;
      out.push({ id: 1000 + out.length, x0: x + (r() - 0.5) * 0.22, z0: z + (r() - 0.5) * 0.16, h: 0.93 + r() * 0.14, w: 0.92 + r() * 0.2,
        hair: Math.floor(r() * 5), tone: r(), jit: r(), kid: false, side: x < 0 ? -1 : 1, slot: [x, z] });
    }
    return out;
  })();
  function drawJam(g, t) {
    const c = jamCam(t);
    const extra = (gg, cc) => {};
    backHall(g, c, t, { smoke: lerp(6.3, 5.95, mj((t - T.jam) / 4)), smokeDist: 3.2, armsUp: (p) => p.slot && p.slot[1] > 19.3 && p.jit < 0.3, extras: JAM_EXTRAS });
  }

  // ------------------------------------------------------------------ shot 5: you turn to the front. The front rows are empty; the door nobody's using
  function frontCam(t) {
    const u = mj((t - T.turn - 1.6) / 4.2), d = K.drift(t, 2.5, 0.3);
    return WD.camera({ x: -2.85, y: 2.0, z: 6.6, yaw: 0.22 + 0.07 * u, f: 700 * (1 + 0.28 * u), cx: 540 + d.x, cy: 1010 + d.y });
  }
  function drawFront(g, t) {
    const c = frontCam(t);
    WD.frontRoom(g, c, t, { white: 1 });
    for (const r of [0, 1]) WD.seatRow(g, c, r, 'back');
    WD.smoke(g, c, t, lerp(6.6, 6.1, mj((t - T.turn) / 6)), { dist: 7.5 });
    // Pihu digs her heels in toward the back; your hand pulls her the other way, toward the side door
    const k = ease(T.turn, T.turn + 0.5, t), shout = t > T.turn + 0.25 && t < T.turn + 1.85;
    const pullL = ease(T.turn + 0.2, T.turn + 0.9, t);
    const tug = Math.pow(Math.max(0, Math.sin(PI * (((t - T.turn) / 0.75) % 1))), 3) * (1 - ease(T.low - 1.2, T.low - 0.4, t));
    const P = { x: 700 - pullL * 18, y: 1400, R: 112 };
    const hx = P.x - 1.6 * P.R - pullL * 60 - tug * 10, hy = P.y + 0.84 * P.R;
    CH.youBack(g, { x: 170, y: 1600, R: 132, turn: lerp(0.45, 0.2, k), lit: 'back' });
    CH.youArm(g, { from: [330, 1990], to: [hx - 18, hy + 30], u: 40, dark: true, pose: 'open', thumb: -1 });
    const blink = Math.exp(-Math.pow((t - (T.turn + 2.6)) / 0.05, 2));
    CH.pihu(g, {
      x: P.x, y: P.y, R: P.R, yaw: 0.45, headYaw: lerp(0.62, 0.75, k), tilt: -0.08, lean: 0.07 + tug * 0.03 - pullL * 0.03,
      look: [0.9, -0.25], blink, brow: 1, mouth: shout ? 'shout' : 'open', frown: true,
      armL: { to: [(hx - P.x) / P.R + 0.1, (hy - P.y) / P.R - 0.05], pole: 1, hand: 'grip', thumb: 1 },
      armR: { to: [1.6, -0.75], hint: [1.5, 1.3], hand: 'point', thumb: -1 }, lightSide: -1, warm: 0.8,
    });
  }

  // ------------------------------------------------------------------ shot 5b: "a door nobody's using": down the empty aisle to the green sign
  function revealCam(t) {
    const u = mj((t - T.reveal) / (T.low - T.reveal)), d = K.drift(t, 1.5, 0.3);
    return WD.camera({ x: -6.95, y: 1.95, z: 6.85, yaw: 0.02, f: lerp(900, 1250, u), cx: 540 + d.x, cy: 860 + d.y });
  }
  function drawReveal(g, t) {
    const c = revealCam(t);
    WD.frontRoom(g, c, t, { white: 1 });
    WD.aisles(g, c, 0);
    for (const r of [0, 1, 2]) WD.seatRow(g, c, r, 'back');
    WD.smoke(g, c, t, lerp(4.6, 4.3, mj((t - T.reveal) / 3)), { dist: 6.6 });
  }

  // ------------------------------------------------------------------ shot 6: down the aisle, low, against the queue (the camera backs away ahead of you)
  function youDown(t) {                                     // where you are in the aisle (world), bent low, carrying her
    const u = clamp((t - T.low) / (T.door - T.low + 0.3));
    const z = lerp(6.55, 2.35, mj(u)), steps = (6.55 - z) / 0.42;          // short, quick steps
    return { x: -6.98 + 0.04 * Math.sin(PI * steps), z, steps };
  }
  function lowCam(t) {
    const Y = youDown(t), d = K.drift(t, 1.5, 0.35);
    return WD.camera({ x: -6.98, y: WD.floorY(Y.z) + 1.12, z: Y.z - 1.45, yaw: PI, f: 880, cx: 540 + d.x, cy: 820 + d.y });
  }
  function drawLow(g, t) {
    const c = lowCam(t);
    backHall(g, c, t, { smoke: WD.floorY(youDown(t).z) + 3.0, smokeDist: 6 });
    const Y = youDown(t), fy = WD.floorY(Y.z);
    const head = c.P([Y.x, fy + 1.16, Y.z]); if (!head) return;            // crouched over her
    const R = 0.118 * head.k, bob = -Math.abs(Math.sin(PI * Y.steps)) * 0.06 * R, sway = 0.02 * Math.sin(PI * Y.steps);
    const foot = c.P([Y.x, fy, Y.z]);
    CH.carry(g, { x: head.x + 1.05 * R, y: head.y + 0.6 * R, R, bob, sway, reach: 1 - 0.3 * ease(T.door - 1.0, T.door, t), look: 0.35, lit: clamp(1.6 - Y.z / 3), ground: foot ? foot.y : null, phase: PI * Y.steps });
  }

  // ------------------------------------------------------------------ shot 7: the door, square on. Your hand on the bar; it bangs open on the night
  function doorCam(t) { const k = K.kick(t, T.tOpen, 6), d = K.drift(t, 1.2, 0.3); return WD.camera({ x: -7.18, y: 1.5, z: 2.75, yaw: 0, f: 700, cx: 540 + k.x + d.x, cy: 860 + k.y + d.y }); }
  const doorOpen = (t) => { const u = (t - T.tOpen + 0.05) / 0.4; if (u <= 0) return 0; if (u < 1) return 1.04 * mj(u); const v = t - T.tOpen - 0.35; return 1 - 0.04 * Math.exp(-v * 5) * Math.cos(v * 13); };
  function drawDoor(g, t) {
    const c = doorCam(t), open = doorOpen(t);
    WD.frontRoom(g, c, t, { white: 1, doorOpen: open });
    WD.smoke(g, c, t, 3.05, { dist: 2.45 });
    // your arm: shoulder off the frame's right edge, upper arm and forearm in the hoodie's sleeve, the elbow bending down;
    // the hand comes up onto the bar, then the push straightens the arm and throws the door open
    const bar = c.P([-7.0, 1.03, 0.27]);
    if (bar) {
      const reach = ease(T.door + 0.35, T.tOpen - 0.18, t), push = ease(T.tOpen - 0.18, T.tOpen + 0.04, t), after = ease(T.tOpen + 0.35, T.tOpen + 1.0, t);
      const S = [1190 - push * 30, 1660 - push * 40], rest = [930, 1980];
      const onBar = [bar.x + 70 - push * 55, bar.y + 4];
      // after the push the arm goes back down out of the frame (it stopped at 1060,1900 and left a fist in the corner: the
      // final's review); at 1300,2400 the hand and the elbow are both below the frame's edge
      const hand = [lerp(lerp(rest[0], onBar[0], reach), 1300, after), lerp(lerp(rest[1], onBar[1], reach), 2400, after)];
      const [E, Wr] = CH.ikHint(S, hand, 430, 400, [1150, 1950]);
      const hood = '#33468a', hoodD = '#263463';
      CH.limb(g, S, E, Wr, 150, 118, 96, hoodD);
      CH.limb(g, [lerp(S[0], E[0], 0.1), lerp(S[1], E[1], 0.1)], E, [lerp(E[0], Wr[0], 0.86), lerp(E[1], Wr[1], 0.86)], 120, 100, 84, hood);
      const ang = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]);
      g.fillStyle = hoodD; g.beginPath(); g.ellipse(Wr[0] - Math.cos(ang) * 18, Wr[1] - Math.sin(ang) * 18, 52, 44, ang, 0, TAU); g.fill();
      CH.hand(g, Wr[0], Wr[1], ang, 40, 'open', -1, '#b67b56', '#8a5639');
    }
  }

  // ------------------------------------------------------------------ shot 8: the man at the foot of the queue sees the light, turns, shouts, points
  function seeCam(t) { const d = K.drift(t, 1.5, 0.3), u = mj((t - T.see) / 3); return WD.camera({ x: -6.45, y: 1.72, z: 4.75 + 0.25 * u, yaw: PI - 0.12, f: 760, cx: 540 + d.x, cy: 860 + d.y }); }
  function drawSee(g, t) {
    const c = seeCam(t), say = W('x01', 0, 29.49);
    // the queue behind him, its backs to us, lit from our side by the night through the open door
    backHall(g, c, t, { smoke: 3.5, smokeDist: 4 });
    g.save(); g.globalAlpha = 0.12; g.fillStyle = '#a9c1ff'; g.fillRect(0, 0, C.W, C.H); g.restore();
    // him: in the near file at the foot of the queue, turning to us
    const head = ease(say - 0.5, say - 0.12, t), turn = ease(say - 0.36, say + 0.12, t), point = ease(say + 0.02, say + 0.38, t) * (1 - ease(say + 1.7, say + 2.1, t));
    const shout = t > say - 0.05 && t < say + 1.15 ? 1 : 0, step = ease(say + 1.5, say + 2.6, t);
    // drawn mirrored: the open door is behind us on the right (the queue streams out that way, past him), so he points past us
    // to our right and steps that way. Unmirrored he pointed left, at the seats (the final's review). x 580 keeps his pointing
    // hand inside the 950 line.
    const mx = 580 + step * 60;
    g.save(); g.translate(mx, 0); g.scale(-1, 1); g.translate(-mx, 0);
    CH.man(g, { x: mx, y: 1050 + step * 40, R: 92 * (1 + step * 0.25), turn, head, point, shout });
    g.restore();
  }

  // ------------------------------------------------------------------ shot 9a: the lane. Her mum calls; Pihu runs into her arms under the streetlight
  function drawLane(g, t) {
    const blend = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    const call = W('m01', 0, 32.56), run0 = call + 0.25, meet = call + 1.45;
    const d = K.drift(t, 1.5, 0.3);
    g.save(); g.translate(d.x, d.y);
    // the lane: sky, the wall across it (warm windows), the streetlight on it and its pool on the ground
    g.fillStyle = '#132552'; g.fillRect(-60, -60, C.W + 120, C.H + 120);
    g.fillStyle = '#1f346e'; g.fillRect(-60, 420, C.W + 120, 900);
    for (const [rx, ry, col] of [[560, 470, '#263b74'], [400, 330, '#2e4078'], [240, 200, '#3a467a']]) { g.fillStyle = col; g.beginPath(); g.ellipse(600, 560, rx, ry, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#ffd27a'; for (const [wx, wy] of [[110, 520], [250, 520], [880, 560]]) { g.beginPath(); g.roundRect(wx, wy, 84, 110, 6); g.fill(); }
    g.fillStyle = '#0d1433'; g.fillRect(636, 420, 10, 270); g.fillRect(560, 420, 86, 10);
    g.fillStyle = '#fff1c8'; g.beginPath(); g.ellipse(566, 438, 34, 16, 0, 0, TAU); g.fill();
    g.fillStyle = '#17244f'; g.fillRect(-60, 1300, C.W + 120, 700);
    for (const [rx, ry, col] of [[600, 170, '#26305f'], [430, 118, '#3a3d68'], [260, 72, '#56506f']]) { g.fillStyle = col; g.beginPath(); g.ellipse(630, 1365, rx, ry, 0, 0, TAU); g.fill(); }
    // the cinema's side wall on the left, its door open, people coming out of it into the lane
    g.fillStyle = '#141b3d'; g.beginPath(); g.moveTo(-60, 300); g.lineTo(150, 380); g.lineTo(150, 1330); g.lineTo(-60, 1420); g.closePath(); g.fill();
    g.fillStyle = '#3b4370'; g.beginPath(); g.moveTo(40, 760); g.lineTo(118, 790); g.lineTo(118, 1290); g.lineTo(40, 1320); g.closePath(); g.fill();
    g.fillStyle = '#1fd36c'; g.beginPath(); g.moveTo(44, 735); g.lineTo(112, 760); g.lineTo(112, 772); g.lineTo(44, 748); g.closePath(); g.fill();   // the sign's green, glimpsed through the door, edge on
    g.restore();
    // her mum: kneeling in the light, calling, arms opening; then Pihu is in them
    const open = ease(call - 0.15, call + 0.45, t), hug = ease(meet - 0.1, meet + 0.35, t), relief = ease(meet + 0.1, meet + 0.6, t);
    const pk = ease(run0, meet, t), px = lerp(330, 620, pk), pR = lerp(104, 64, mj(pk));
    const mR = 70, mx = 640, my = 1060;
    const lean = ease(meet - 0.5, meet, t) * 10;
    CH.mumFront(g, { x: mx + d.x, y: my + d.y + lean, R: mR, open, hug, relief, layer: hug > 0.05 ? 'body' : 'all', call: t > call - 0.05 && t < call + 0.8 ? 1 : 0, hugAt: [(px - mx) / mR, 2.0], look: [-0.6, 0.3] });
    // Pihu, from behind, running to her
    const runK = ease(run0 - 0.05, run0 + 0.15, t) * (1 - ease(meet - 0.25, meet, t)), ph = (t - run0) * 11;
    const py = lerp(1420, my + 1.15 * mR, mj(pk)) - Math.abs(Math.sin(ph)) * 10 * runK;   // her head inside the 1536 line from the start
    // her arms as she runs away from us: close to her sides, nearly straight on screen (the bent forearm points away from us,
    // so it's short), the one swinging back lifting a little; then up round her mum's neck. Fists at the hips with the elbows
    // flared read as hands on hips (the final's review).
    const runArm = (k, s) => ({ to: blend([k * 0.74, 1.6 - 0.16 * Math.max(0, s) * runK], [k * 1.15, -0.45], hug), hint: blend([k * 1.2, 2.3], [k * 1.7, 1.5], hug), fs: lerp(0.55, 1, hug), hand: 'fist', thumb: -k });
    CH.pihu(g, { x: px + d.x, y: py + d.y - hug * 18, R: pR, yaw: PI, headYaw: PI + hug * 0.25, lean: 0.06 * runK, lightSide: 1, legs: { phase: ph, run: runK },
      armL: runArm(-1, Math.sin(ph)), armR: runArm(1, -Math.sin(ph)) });
    // her mum's hands come round onto Pihu's back, over her
    if (hug > 0.05) CH.mumFront(g, { x: mx + d.x, y: my + d.y + lean, R: mR, open, hug, relief, layer: 'arms', hugAt: [(px - mx) / mR, 2.0] });
  }

  // ------------------------------------------------------------------ shot 9b: the last picture. The sign over the open door, the room going out under it
  function lastCam(t) { const u = mj((t - T.last) / 8), d = K.drift(t, 1.2, 0.25); return WD.camera({ x: -7.15, y: 2.3, z: 3.9 - 0.3 * u, yaw: 0, f: 780, cx: 540 + d.x, cy: 740 + d.y }); }
  function drawLast(g, t) {
    const c = lastCam(t);
    const lane = (gg, cc, tt) => {
      for (const p of people) { const w = crowdAt(p, tt); if (w.out && w.z > -4.4) CR.figure(gg, cc, p, w, { mode: 'lit', rim: '#ffd9a0' }); }
      const M = cc.P([-6.95, 0, -1.55]), Pp = cc.P([-7.1, 0, -1.42]);
      if (M) CH.mumSmall(gg, M.x, M.y, M.k, { dir: -1, kneel: 1, hug: 1 });
      if (Pp) CH.kidSmall(gg, Pp.x, Pp.y, Pp.k, { dir: 1, run: 0, hug: 1 });
    };
    WD.frontRoom(g, c, t, { white: 1, doorOpen: 1, lane });
    const items = [];
    for (const p of people) { const w = crowdAt(p, t); if (!w.out && w.z < 7) items.push({ d: depth(c, [w.x, w.y + 1, w.z]), p, w }); }
    items.filter((i) => i.d > 0.25).sort((a, b) => b.d - a.d).forEach((i) => CR.figure(g, c, i.p, i.w, { mode: 'lit', rim: '#a9c1ff' }));
    WD.smoke(g, c, t, 3.5, { dist: 3.4 });
  }

  // ------------------------------------------------------------------ the scenes
  scene({
    name: 'seat', from: 'hook', to: T.jam / 0.5,
    build(root, S) {
      S.g = canvas(root);
      S.t1 = U.line(root, 'GET HER OUT', { x: 80, y: 292, size: 150, color: '#f4f6ff' });
      S.t2 = U.line(root, 'WHICH WAY OUT?', { x: 80, y: 296, size: 138, color: '#f4f6ff' });   // 138: inside x 950 with its '?'
    },
    run(t, b, S) {
      const g = S.g; K.clear(g);
      g.save(); drawSeat(g, t); g.restore();
      const P = pihuSeat(t);
      g.save(); drawYouSeat(g, t, P); g.restore();
      g.save(); drawPihuSeat(g, t, P); g.restore();
      U.rise(t, S.t1, [-0.5, -0.45, -0.4], W('n02', -1, 4.3) + 0.35);
      U.rise(t, S.t2, [T.pick - 0.05, T.pick + 0.05, T.pick + 0.15], T.jam - 0.05);
    },
  });

  const shot = (name, from, to, draw) => scene({
    name, from: from / 0.5, to: typeof to === 'string' ? to : to / 0.5,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) { const g = S.g; K.clear(g); g.save(); draw(g, t); g.restore(); },
  });
  shot('jam', T.jam, T.turn, drawJam);
  shot('front', T.turn, T.reveal, drawFront);
  shot('reveal', T.reveal, T.low, drawReveal);
  shot('low', T.low, T.door, drawLow);
  shot('door', T.door, T.see, drawDoor);
  shot('see', T.see, T.lane, drawSee);
  shot('lane', T.lane, T.last, drawLane);
  shot('last', T.last, 'end', drawLast);

  U.endcard();
  C.start();
})();
