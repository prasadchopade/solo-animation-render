// Reel 83 · the drawing kit, part 3: bodies. A side-on body that stands, walks and runs (legs and arms are two bones each,
// solved from hip to foot and shoulder to wrist; feet are placed by the gait so a planted foot never slides; hands are fixed
// poses swapped whole; the head is the dad's profile, hair locked to it) and a body from the front (headFront) for the holds.
// Units: s = 1 is about 300 tall; (x, y) is the ground between the feet. Pure functions of their arguments.
(() => {
  const { clamp, lerp } = C;
  const { TAU, sstep, mj, R, ell, lg, rg, poly, txt, limb, arm, hand, elbowOf, headFront, profileDad, babyFace, PEOPLE } = D;

  // ------------------------------------------------------------------ gaits
  // a gait at phase p (cycles) gives each foot's offset from the hip's ground point and the arms' swing. Facing left: forward is
  // -x. Walk: 60 % stance, the hip riding on the straight stance leg (an inverted pendulum), so the knee is nearly straight at
  // heel strike and bends only a little as the foot passes under; the swing leg folds to clear the ground. Run: 36 % stance with
  // a flight, the body bobbing and leaning into it.
  const THIGH = 86, SHIN = 84, LEG = (THIGH + SHIN) * 0.985;
  const GAIT = {
    walk: { stride: 84, lift: 18, stance: 0.6, lean: 0.0, swing: 22 },
    run: { stride: 150, lift: 54, stance: 0.36, bob: 12, lean: 0.2, swing: 40 },
  };
  function footAt(G, u) {
    if (u < G.stance) { const k = u / G.stance; return [lerp(-G.stride / 2, G.stride / 2, k), 0]; }
    const k = (u - G.stance) / (1 - G.stance), e = 0.5 - 0.5 * Math.cos(Math.PI * k);
    return [lerp(G.stride / 2, -G.stride / 2, e), -Math.sin(Math.PI * k) * G.lift];
  }
  const perCycle = (mode) => GAIT[mode].stride / GAIT[mode].stance;

  // ------------------------------------------------------------------ side-on body (the dad, by default), facing left
  // o: dir (-1 left, +1 right), mode ('stand' | 'walk' | 'run'), p (phase, cycles), blend (0 stand .. 1 the gait),
  //    near/far: { T: wrist target relative to the shoulder, pose, rot, flip } to key an arm, lean, headTilt, op, smile, look, L
  function sideBody(g, x, y, s, o = {}) {
    const L = o.L || PEOPLE.dad, dir = o.dir ?? -1, mode = o.mode || 'stand', bl = o.blend ?? (mode === 'stand' ? 0 : 1);
    const G = GAIT[mode] || GAIT.walk, p = o.p ?? 0;
    g.save(); g.translate(x, y); g.scale(s * (dir > 0 ? -1 : 1), s);
    g.fillStyle = 'rgba(28,36,56,0.22)'; ell(g, 0, 2, 64, 9); g.fill();
    // the feet, then the hip's height from them
    const feet = [0, 1].map((k) => {
      const u = ((p + k * 0.5) % 1 + 1) % 1, f = footAt(G, u), st = k ? 10 : -6;
      return { x: lerp(st, f[0], bl) + 4, y: lerp(0, f[1], bl) - 4, stance: u < G.stance };
    });
    let hipY;
    if (mode === 'run') hipY = -LEG * 0.95 + bl * (G.bob * (1 - Math.abs(Math.cos(p * TAU))) - 4);
    else {
      const sf = feet.filter((f) => f.stance && f.y > -6), dx = sf.length ? Math.max(...sf.map((f) => Math.abs(f.x - 4))) : 0;
      hipY = -4 - Math.sqrt(Math.max(0, LEG * LEG - dx * dx));
    }
    const lean = (o.lean ?? 0) + bl * G.lean;
    const hip = [4, hipY];
    for (const k of [1, 0]) {
      const F = [feet[k].x, feet[k].y], col = k ? L.trousersD : L.trousers;
      const { E } = elbowOf(hip, F, THIGH, SHIN, 1);              // the knee bends forward (to -x)
      limb(g, hip, E, 32, 26, col); limb(g, E, F, 26, 20, col);
      g.fillStyle = L.shoe; R(g, F[0] - 30, F[1] - 12, 44, 15, 7); g.fill();
    }
    // the torso, from the hip
    g.save(); g.translate(hip[0], hip[1]); g.rotate(-lean);
    const sh = [2, -70], shF = [12, -73];
    const armAt = (A, side, isFar) => {
      const sw = bl * Math.sin((p + (isFar ? 0.5 : 0)) * TAU) * G.swing;
      let Tg = [sw * (isFar ? 1 : -1) * 0.9 + 4, 86];
      if (mode === 'run') Tg = [sw * (isFar ? 1 : -1) - 10, 50 - Math.abs(sw) * 0.25];
      let pose = mode === 'run' ? 'fist' : 'flat', rot, flip = 1;
      if (A) { Tg = A.T; pose = A.pose || pose; rot = A.rot; flip = A.flip ?? 1; }
      return { S: side, W: [side[0] + Tg[0], side[1] + Tg[1]], pose, rot, flip };
    };
    { const a = armAt(o.far, shF, true);
      arm(g, a.S, a.W, { a: 50, b: 46, side: mode === 'run' ? 1 : -1, w: 22, sleeve: L.shirtD, sleeveD: L.shirtD, skin: L.skinD, skinD: L.skinD, pose: a.pose, rot: a.rot, hs: 0.82, flip: a.flip }); }
    g.fillStyle = lg(g, -30, -90, 40, 0, [0, L.shirt], [1, L.shirtD]);
    g.beginPath(); g.moveTo(-24, 2); g.bezierCurveTo(-30, -36, -34, -78, -10, -90); g.lineTo(24, -90); g.bezierCurveTo(42, -78, 40, -36, 34, 2); g.closePath(); g.fill();
    g.fillStyle = L.trousers; R(g, -24, -8, 58, 16, 6); g.fill();
    g.save(); g.translate(-2, -114); g.rotate(o.headTilt ?? 0); g.scale(0.23, 0.23);
    profileDad(g, L, { op: o.op ?? 0, smile: o.smile ?? 0, lookX: o.lookX ?? 0, brow: o.brow ?? 0, close: o.close ?? 0 });
    g.restore();
    { const a = armAt(o.near, sh, false);
      arm(g, a.S, a.W, { a: 50, b: 46, side: mode === 'run' ? 1 : -1, w: 24, sleeve: L.shirt, sleeveD: L.shirtD, skin: L.skin, skinD: L.skinD, pose: a.pose, rot: a.rot, hs: 0.86, flip: a.flip }); }
    g.restore();
    g.restore();
  }
  // the dad standing, from the front: the held in-between of a turn (a pose swapped whole, never cross-faded), o.turn -1..1
  function frontStand(g, x, y, s, o = {}) {
    const L = o.L || PEOPLE.dad, tn = o.turn ?? 0;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(28,36,56,0.22)'; ell(g, 0, 2, 70, 10); g.fill();
    for (const k of [-1, 1]) { limb(g, [k * 18, -166], [k * 20, -86], 34, 30, k < 0 ? L.trousersD : L.trousers); limb(g, [k * 20, -86], [k * 20, -12], 30, 24, k < 0 ? L.trousersD : L.trousers);
      g.fillStyle = L.shoe; R(g, k * 20 - 20, -16, 40, 16, 7); g.fill(); }
    g.fillStyle = lg(g, -50, -260, 50, -150, [0, L.shirt], [1, L.shirtD]);
    g.beginPath(); g.moveTo(-40, -158); g.bezierCurveTo(-46, -200, -52, -236, -44, -250); g.lineTo(44, -250); g.bezierCurveTo(52, -236, 46, -200, 40, -158); g.closePath(); g.fill();
    g.fillStyle = L.trousers; R(g, -40, -170, 80, 16, 6); g.fill();
    for (const k of [-1, 1]) arm(g, [k * 46, -244], [k * 52, -150], { a: 50, b: 46, side: k, w: 22, sleeve: L.shirt, sleeveD: L.shirtD, skin: L.skin, skinD: L.skinD, pose: 'flat', rot: Math.PI / 2, hs: 0.8, flip: k });
    g.fillStyle = L.skinD; R(g, -12, -268, 24, 22, 8); g.fill();
    g.save(); g.translate(0, -312); g.scale(0.23, 0.23); headFront(g, L, { turn: tn, look: [tn * 10, 6], brows: 0.3 }); g.restore();
    g.restore();
  }

  // ------------------------------------------------------------------ Mia's body (a pink romper), for the holds
  // upright against a chest, seen from behind (her back to us, her head on his shoulder, her face turned to us)
  function miaUpright(g, x, y, s, o = {}) {
    const L = PEOPLE.mia;
    g.save(); g.translate(x, y); g.scale(s, s);
    // legs folded under, the romper's back
    g.fillStyle = L.suitD; ell(g, -30, 96, 40, 30); g.fill(); ell(g, 34, 100, 38, 28); g.fill();
    g.fillStyle = lg(g, 0, -60, 0, 110, [0, L.suit], [1, L.suitD]); R(g, -64, -40, 128, 150, 52); g.fill();
    // her head on his shoulder, face turned to us (three-quarter), cheek against him
    g.save(); g.translate(-18, -86); g.rotate(-0.18); g.scale(0.36, 0.36);
    babyFace(g, { mode: o.mode || 'calm', cry: o.cry ?? 0, flush: o.flush ?? 0.4, tear: o.tear ?? 0 });
    g.restore();
    g.restore();
  }
  // lying in a cradle hold, face up and crying, a wet cloth over her (the firefighter's): head to our left, feet to our right
  function miaCradled(g, x, y, s, o = {}) {
    const L = PEOPLE.mia;
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot ?? -0.12);
    g.fillStyle = L.suitD; R(g, 30, -40, 150, 80, 36); g.fill();                                  // her body, to our right
    for (const k of [-1, 1]) { const ky = k * 22; R(g, 160, ky - 16, 70, 32, 16); g.fill(); }        // her legs
    // her arms going: short limbs with fists, above the cloth
    const wv = o.wave ?? 0;
    for (const k of [0, 1]) { const ang = -1.9 + k * 0.9 + Math.sin(wv * TAU + k * 2) * 0.32, P0 = [58, -18 + k * 8], P1 = [P0[0] + Math.cos(ang) * 58, P0[1] + Math.sin(ang) * 58];
      limb(g, P0, P1, 24, 20, L.suit, L.suitD); ell(g, P1[0], P1[1], 13, 13); g.fillStyle = L.skin; g.fill(); }
    // the wet cloth across her middle and legs
    g.fillStyle = '#bfe0f5'; g.beginPath(); g.moveTo(70, -46); g.quadraticCurveTo(150, -62, 236, -36); g.lineTo(240, 38); g.quadraticCurveTo(150, 58, 66, 44); g.closePath(); g.fill();
    g.fillStyle = 'rgba(120,170,215,0.45)'; g.beginPath(); g.moveTo(110, -50); g.quadraticCurveTo(140, 0, 118, 50); g.lineTo(150, 52); g.quadraticCurveTo(168, 0, 146, -54); g.closePath(); g.fill();   // a soft fold
    g.save(); g.rotate(-0.2); g.scale(0.36, 0.36);
    babyFace(g, { mode: 'cry', cry: o.cry ?? 0.8, flush: 0.9, tear: o.tear ?? 0 });
    g.restore();
    g.restore();
  }

  // ------------------------------------------------------------------ the firefighter, from the front, Mia in a cradle hold
  function firefighter(g, x, y, s, o = {}) {
    const L = PEOPLE.fire, tw = o.tw ?? 0;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(28,36,56,0.22)'; ell(g, 0, 2, 90, 12); g.fill();
    const sway = Math.sin(tw * TAU * 0.9) * 3;                       // a gentle rock
    for (const k of [-1, 1]) { g.fillStyle = L.trousers; R(g, k * 34 - 22, -150, 44, 146, 14); g.fill(); g.fillStyle = '#1d1f25'; R(g, k * 34 - 26, -22, 54, 24, 8); g.fill();
      g.fillStyle = L.band; g.fillRect(k * 34 - 22, -70, 44, 10); }
    g.save(); g.translate(sway * 0.4, 0);
    g.fillStyle = lg(g, -80, -330, 80, -140, [0, L.coat], [1, L.coatD]);
    g.beginPath(); g.moveTo(-84, -140); g.bezierCurveTo(-96, -230, -92, -300, -60, -322); g.lineTo(60, -322); g.bezierCurveTo(92, -300, 96, -230, 84, -140); g.closePath(); g.fill();
    g.fillStyle = L.band; g.fillRect(-86, -190, 172, 12); g.fillRect(-90, -246, 180, 10);
    g.fillStyle = L.coatD; g.fillRect(-4, -322, 8, 182);
    g.save(); g.translate(0, -380); g.rotate(0.06); g.scale(0.25, 0.25);
    headFront(g, L, { helmet: true, look: [-10, 20], brows: 0.15, op: 0, smile: 0.2, turn: -0.12 });
    g.restore();
    // her right arm (our left): the upper arm down, the elbow's crook under Mia's head, the forearm running under her to her
    // bottom (hidden behind her); drawn before Mia so only the elbow shows past her head
    // the upper arm down to the elbow, whose crook takes Mia's head (behind her)
    limb(g, [-60, -300], [-104, -226], 34, 30, L.coat, L.coatD);
    miaCradled(g, -66, -250 + sway * 0.3, 0.84, { cry: o.cry, wave: tw * 1.6, tear: (tw * 0.8) % 1, rot: -0.1 });
    // the forearm running under her, seen below her body, and the hand cupping her bottom at the far end
    limb(g, [-104, -226], [70, -200], 30, 26, L.coat, L.coatD);
    limb(g, [44, -204], [78, -199], 24, 22, L.skin, L.skinD);
    hand(g, 'flat', 78, -199, 0.9, -0.55, { skin: L.skin, skinD: L.skinD, flip: 1 });
    // her left arm (our right): round the front, the hand laid on Mia's legs over the cloth
    arm(g, [62, -300], [96, -244], { a: 58, b: 54, side: 1, w: 32, sleeve: L.coat, sleeveD: L.coatD, skin: L.skin, skinD: L.skinD, pose: 'spread', rot: Math.PI + 0.25, hs: 0.95, long: true, flip: -1 });
    g.restore();
    g.restore();
  }

  // ------------------------------------------------------------------ the dad from the front (a bust), holding Mia to his chest
  // Mia upright against him, her back to us, her cheek on his right shoulder (our left) and her face turned to us; his right
  // forearm under her bottom, his left hand spread flat on her back. o: relief (a breath), close, smile, miaMode, cry
  function dadHolding(g, x, y, s, o = {}) {
    const L = PEOPLE.dad, M = PEOPLE.mia, tw = o.tw ?? 0;
    g.save(); g.translate(x, y); g.scale(s, s);
    const br = Math.sin(tw * TAU * 0.35) * 4 * (o.relief ?? 0);
    // his shoulders and shirt, his neck
    g.fillStyle = lg(g, -200, -150, 200, 200, [0, L.shirt], [1, L.shirtD]);
    g.beginPath(); g.moveTo(-250, 700); g.lineTo(-240, 300); g.bezierCurveTo(-250, 40, -210, -60, -120, -86 - br); g.lineTo(120, -86 - br); g.bezierCurveTo(210, -60, 250, 40, 240, 300); g.lineTo(250, 700); g.closePath(); g.fill();
    g.fillStyle = L.skinD; R(g, -30, -124, 70, 56, 18); g.fill();
    // his head, tipped toward her (to our left), eyes shut
    g.save(); g.translate(40, -236 - br * 0.5); g.rotate(-0.16); g.scale(0.46, 0.46);
    headFront(g, L, { close: o.close ?? 1, op: 0, smile: o.smile ?? 0.1, brows: -0.2, turn: -0.3 });
    g.restore();
    // his right upper arm (our left side), down his side to the elbow
    const SR = [-170, -40], ER = [-176, 130];
    limb(g, SR, ER, 64, 56, L.shirt, L.shirtD);
    // Mia: her back (a pink romper), her legs tucked round his front
    g.save(); g.translate(-40, 30 + br * 0.3);
    g.fillStyle = M.suitD; ell(g, -70, 150, 46, 32); g.fill(); ell(g, 80, 156, 46, 32); g.fill();
    g.fillStyle = lg(g, 0, -120, 0, 170, [0, M.suit], [1, M.suitD]); R(g, -100, -96, 200, 260, 84); g.fill();
    g.strokeStyle = 'rgba(200,120,150,0.4)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -80); g.lineTo(0, 140); g.stroke();
    // her head on his shoulder: the back and side of it to us, her face turned to us (cheek down on him)
    g.save(); g.translate(-30, -170); g.rotate(-0.42); g.scale(0.52, 0.52);
    babyFace(g, { mode: o.miaMode || 'calm', cry: o.cry ?? 0, flush: 0.5, tear: o.tear ?? 0 });
    g.restore();
    g.restore();
    // his right forearm across under her bottom, the hand cupping it on our right
    const WR = [90, 190];
    limb(g, ER, WR, 56, 48, L.skin, L.skinD);
    hand(g, 'flat', WR[0], WR[1], 2.1, -0.2, { skin: L.skin, skinD: L.skinD, flip: 1 });
    // his left arm: from his shoulder (our right) down and in, the hand spread flat on her upper back, fingers up
    const SL = [170, -40], EL = [160, 120], WL = [40, 20];
    limb(g, SL, EL, 64, 56, L.shirt, L.shirtD);
    limb(g, EL, WL, 56, 48, L.skin, L.skinD);
    hand(g, 'spread', WL[0], WL[1], 2.3, Math.atan2(WL[1] - EL[1], WL[0] - EL[0]), { skin: L.skin, skinD: L.skinD, flip: -1 });
    g.restore();
  }

  // ------------------------------------------------------------------ the dad at his desk, from the front (a bust)
  // o: typing (0..1), phone (0 on the desk .. 1 at his ear), turn (head), op, smile, close, look, worry, rise (standing up), lit (phone)
  function dadDesk(g, x, y, s, o = {}) {
    const L = PEOPLE.dad, tw = o.tw ?? 0;
    g.save(); g.translate(x, y); g.scale(s, s);
    const rise = o.rise ?? 0;
    g.translate(0, -rise * 120);
    const br = Math.sin(tw * TAU * 0.3) * 3;
    // shoulders and shirt
    g.fillStyle = lg(g, -200, -150, 200, 200, [0, L.shirt], [1, L.shirtD]);
    g.beginPath(); g.moveTo(-220, 300); g.bezierCurveTo(-232, 60, -196, -40, -110, -70 - br); g.lineTo(110, -70 - br); g.bezierCurveTo(196, -40, 232, 60, 220, 300); g.closePath(); g.fill();
    g.strokeStyle = '#2b3d5e'; g.lineWidth = 8; g.beginPath(); g.moveTo(-60, -64); g.quadraticCurveTo(-20, 80, 0, 150); g.quadraticCurveTo(20, 80, 60, -64); g.stroke();   // lanyard
    g.fillStyle = '#ffffff'; R(g, -24, 146, 48, 62, 6); g.fill(); g.fillStyle = '#6fa8dc'; g.fillRect(-18, 156, 36, 10);
    g.fillStyle = L.skinD; R(g, -36, -104, 72, 50, 18); g.fill();
    g.save(); g.translate(0, -214 - br * 0.4); g.rotate((o.tilt ?? 0)); g.scale(0.5, 0.5);
    headFront(g, L, { turn: o.turn ?? 0, op: o.op ?? 0, smile: o.smile ?? 0, close: o.close ?? 0, look: o.look || [0, 0], worry: o.worry, brows: o.brows ?? 0, wide: o.wide });
    g.restore();
    g.restore();
  }

  window.PPL = { GAIT, perCycle, sideBody, frontStand, miaUpright, miaCradled, firefighter, dadHolding, dadDesk };
})();
