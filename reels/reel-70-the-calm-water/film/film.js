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
  // the shot clock: every cut, from the words
  const T = {};
  function times() {
    if (T.ok) return T;
    T.b01 = at('b01') - 0.12;                         // close on your brother as he speaks
    T.back = en('b01') + 0.15;                        // back to the beach
    T.throw = wt('n02', 1) - 0.1;                     // the dad throws on "family's"
    T.ring0 = wt('n02', 4);                           // "So, where…" the ring starts
    T.ring1 = en('n02') + 1.15;                       // …and runs out
    T.push0 = at('n03') - 0.2;                        // push in toward 2
    T.slide = wt('n03', 9) - 0.25;                    // the ball starts to slide on "watch"
    T.move = at('n04');                               // the numbers move with the water
    T.label = wt('n05', 1) + 0.05;                    // RIP CURRENT on "rip current"
    T.c1 = at('n06') - 0.1;                           // close: the boy lifted
    T.c2 = en('n06') + 0.15;                          // side: the dad swims and gets nowhere
    T.whistle = en('n08') + 0.25;                     // the whistle, back to the beach
    T.ride = at('n09');
    T.side = at('n10') + 0.4;                         // sideways…
    T.wave = wt('n10', 6) - 0.2;                      // …"and the waves bring all three in"
    T.sand = at('n11') - 0.15;                        // eye level on the sand
    T.rise = en('n11') + 0.1;                         // the camera rises to the opening view
    T.end = C.bt('end');
    T.ok = true;
    return T;
  }

  // ------------------------------------------------------------------ cameras
  const CAM = {
    wide: Wd.camera({ x: 0, y: -12, z: 12, f: 850, hz: 250 }),
    push: Wd.camera({ x: 0.2, y: -7, z: 9, f: 950, hz: 250 }),
    rescue: Wd.camera({ x: -2.4, y: -8, z: 10.5, f: 880, hz: 250 }),
    sand: Wd.camera({ x: -5.2, y: -6.2, z: 1.45, f: 980, hz: 860 }),
  };
  function camAt(t) {
    const S = times();
    if (t < S.push0) return CAM.wide;
    if (t < S.c1) return Wd.camLerp(CAM.wide, CAM.push, ramp(t, S.push0, S.push0 + 3.2));
    if (t < S.sand) return Wd.camLerp(CAM.push, CAM.rescue, ramp(t, S.whistle - 0.2, S.whistle + 1.4));
    if (t < S.rise) return CAM.sand;
    return Wd.camLerp(CAM.sand, CAM.wide, ramp(t, S.rise, S.rise + 2.6));
  }

  // ------------------------------------------------------------------ where everyone is (world metres), a pure function of t
  const NUM0 = [[-6, 8.5], [0, 8.5], [6, 8.5]];
  const CHAIR = [-4.6, -2.6], MOUTH = [-0.9, -0.2];
  function cast(t) {
    const S = times(), o = {};
    // the ball: in the dad's hand, thrown into 2, then floating; from "watch" it slides out, steadily, and never comes back
    const ballFloat = [0.15, 4.4];
    const outAt = (tt) => tt < S.slide ? 0 : 0.5 * (tt - S.slide) + 0.07 * Math.max(0, tt - S.slide - 1.5) ** 2;
    if (t < S.throw) o.ball = { held: 'dad' };
    else if (t < S.throw + 0.7) { const k = (t - S.throw) / 0.7; o.ball = { x: lerp(2.15, ballFloat[0], k), y: lerp(0.7, ballFloat[1], k), z: 1.75 * (1 - k) + 2.4 * k * (1 - k) * 2, air: 1 }; }
    else {
      const out = outAt(t), side = t < S.side ? 0 : 0;
      o.ball = { x: ballFloat[0] + 0.2 * sin(t * 0.7) * clamp(out / 3) + side, y: ballFloat[1] + Math.min(out, 34) };
    }
    // the boy: wades in after the ball, waist-deep; lifted and carried out (with the ball) from "goes with it"
    const boyY = key(t, [[0, 0.5], [S.throw + 0.4, 0.8], [S.throw + 3.0, 3.1], [S.c1, 3.5]]);
    o.boy = { x: 0.45, y: boyY, wade: clamp(boyY / 4.2) * 0.72 };
    // the dad: by the water with the ball; on "goes straight in" he runs in after his son
    o.dad = { x: 1.95, y: 0.35, wade: 0.12 };
    // where the two of them are once he has his son: drifting out however hard he swims
    const pairY = (tt) => 9.6 + 0.32 * Math.max(0, tt - S.c2 - 1.2);
    if (t >= S.c1) {
      const carried = 3.5 + 1.75 * (t - S.c1) + 0.06 * (t - S.c1) ** 2;
      o.boy = { x: 0.3, y: Math.min(carried, 9.6), swim: 1 };
      const grab = S.c2 + 1.2;
      if (t < grab) o.dad = { x: lerp(1.95, 0.4, ramp(t, S.c2 - 0.6, grab)), y: lerp(0.35, 9.4, ramp(t, S.c2 - 0.6, grab)), swim: ramp(t, S.c2, S.c2 + 0.4) };
      else { o.dad = { x: 0.4, y: pairY(t), swim: 1, carry: 1 }; o.boy = null; }
    }
    // the lifeguard: on her chair; the whistle; down, running with her board, onto it in the channel, out to them
    o.guard = { chair: true };
    if (t >= S.whistle - 0.1) {
      const down = S.whistle + 0.35, wet = S.ride - 0.05, reach = at('n10') - 0.35;
      if (t < down) o.guard = { x: CHAIR[0] + 0.3, y: CHAIR[1] + 0.2, z: 2.0 * (1 - ramp(t, S.whistle - 0.1, down)), jump: 1 };
      else if (t < wet) { const k = ramp(t, down, wet); o.guard = { x: lerp(CHAIR[0] + 0.3, MOUTH[0], k), y: lerp(CHAIR[1] + 0.2, MOUTH[1], k), run: t * 9 }; }
      else if (t < reach) { const k = clamp((t - wet) / (reach - wet)), kk = k * k * (3 - 2 * k) * 0.35 + k * 0.65; o.guard = { x: lerp(MOUTH[0], 0.1, kk), y: lerp(0.4, pairY(reach) - 1.6, kk), board: Math.PI / 2, paddle: t * 6 }; }
      else {
        // n10: the boy onto the board, the dad on its side; sideways out of the channel (to the left), then a wave brings them in
        const sideK = ramp(t, S.side, S.wave), inK = ramp(t, S.wave, S.sand + 0.2);
        const bx = lerp(0.1, -5.6, sideK), by = lerp(pairY(reach) - 1.6, pairY(reach) - 2.2, sideK) - 8.2 * inK;
        o.guard = { x: bx, y: by, board: lerp(Math.PI / 2, Math.PI * 0.98, sideK) + lerp(0, -Math.PI * 0.45, inK), paddle: t * 5.5, rider: 1, surf: inK };
        o.dad = { x: bx + 0.45, y: by - 0.2, swim: 1, hold: 1 };
      }
    }
    o.guardChairDone = t >= S.whistle - 0.1;
    // the mum: on the wet sand; at the whistle she runs to the water's edge, then along it to meet them
    o.mum = { x: -2.4, y: -0.55 };
    if (t >= S.c1) o.mum = { x: lerp(-2.4, -1.4, ramp(t, S.c1, S.c1 + 1)), y: lerp(-0.55, 0.1, ramp(t, S.c1, S.c1 + 1)), call: 1 };
    if (t >= S.wave) o.mum = { x: lerp(-1.4, -4.6, ramp(t, S.wave, S.sand)), y: lerp(0.1, 0.0, ramp(t, S.wave, S.sand)), call: 1, run: t * 8 };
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
  function person(g, cam, who, x, y, pose = {}) {
    const depth = pose.wade || 0, [X, Y] = Wd.P(cam, x, y, -depth), s = Wd.scaleAt(cam, y);
    return F.draw(g, X, Y, s, who, { facing: 'back', ...pose, wade: depth });
  }
  function ballAt(g, cam, b, t) {
    const [X, Y] = Wd.P(cam, b.x, b.y, (b.z || 0) + 0.25), s = Wd.scaleAt(cam, b.y);
    if (!b.air) Wd.ripples(g, cam, b.x, b.y, t, 0.38, 1.3, 7, 0.9);
    F.ball(g, X, Y, 0.27 * s, t * (b.air ? 6 : 0.6), F.lwFor(s) * 0.8);
  }
  function numbers(g, cam, t) {
    const S = times(), mv = ramp(t, S.move, S.move + 3.0), fade = 1 - ramp(t, S.label + 1.6, S.label + 2.4);
    if (fade <= 0) return;
    const ringK = t < S.ring0 ? -1 : clamp((t - S.ring0) / (S.ring1 - S.ring0));
    NUM0.forEach(([x0, y0], i) => {
      const dy = i === 1 ? 9 * mv + 2.2 * Math.max(0, t - S.move - 3) : -3.2 * mv, dx = i === 1 ? 0.2 * mv : 0;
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
    K.font(g, 112, 700, 'condensed');
    g.lineWidth = 14; g.strokeStyle = F.INK; g.strokeText('WHERE DOES HE SWIM?', 515, 395); g.fillStyle = '#ffffff'; g.fillText('WHERE DOES HE SWIM?', 515, 395);
    K.font(g, 46, 700, 'semi-condensed');
    g.lineWidth = 9; g.strokeText('ONE OF THESE CARRIES HIM OUT TO SEA', 515, 462); g.fillStyle = '#ffe27a'; g.fillText('ONE OF THESE CARRIES HIM OUT TO SEA', 515, 462);
    g.restore();
  }
  function label(g, cam, t) {
    const S = times(), k = ramp(t, S.label, S.label + 0.35) * (1 - ramp(t, S.c1 - 0.3, S.c1));
    if (k <= 0) return;
    const [px, py] = Wd.P(cam, Wd.chX(9), 9);
    g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.lineJoin = 'round';
    K.font(g, 84, 700, 'condensed');
    g.lineWidth = 12; g.strokeStyle = F.INK; g.strokeText('RIP CURRENT', px, py - 30 + 20 * (1 - k)); g.fillStyle = '#ffffff'; g.fillText('RIP CURRENT', px, py - 30 + 20 * (1 - k));
    g.restore();
  }

  // ------------------------------------------------------------------ swimmers and the board, seen from the camera's height
  // a swimmer: head and shoulders out of the water, arms coming over in turn, white water round them
  function swimmer(g, cam, who, x, y, t, o = {}) {
    const s = Wd.scaleAt(cam, y), [X, Y] = Wd.P(cam, x, y), c = F.CAST[who], lw = F.lwFor(s) * 0.9, ph = o.ph ?? t * 5.2;
    Wd.ripples(g, cam, x, y, t, c.kid ? 0.42 : 0.55, 0.8, who.length + 3, 0.95);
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
    Wd.ripples(g, cam, x, y, t, 1.2, 0.7, 11, 0.9);
    F.shape(g, pts, '#e5402f', lw);
    const stripe = []; for (let k = 0; k <= 10; k++) { const u = lerp(-1.1, 1.1, k / 10); stripe.push(Wd.P(cam, ...W(u, 0), 0.06)); }
    g.beginPath(); stripe.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.lineWidth = Math.max(1.5, 0.05 * s); g.strokeStyle = '#ffffff'; g.stroke();
    if (o.rider) {                                                                   // the boy, lying on the back half, holding on
      const [bx, by] = Wd.P(cam, ...W(-0.55, 0), 0.25), r = 0.1 * s;
      F.blob(g, bx, by + r * 0.6, 0.2 * s, 0.1 * s, F.CAST.boy.top, lw);
      F.head(g, bx, by - r * 0.2, r, F.CAST.boy, { facing: 'back' }, lw);
    }
    // her: legs behind, the red top, her head at the front, arms paddling at the sides
    const P3 = (u, v, z = 0.18) => Wd.P(cam, ...W(u, v), z);
    const legs = [P3(-1.15 + (o.rider ? 0.5 : 0), 0), P3(-0.05, 0)];
    if (!o.rider) { g.lineCap = 'round'; g.lineWidth = 0.16 * s + 2 * lw; g.strokeStyle = F.INK; g.beginPath(); g.moveTo(...legs[0]); g.lineTo(...legs[1]); g.stroke(); g.lineWidth = 0.16 * s; g.strokeStyle = F.CAST.guard.skin; g.stroke(); }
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
    if (o.surf > 0.02) {                                                              // the white water carrying them in
      g.save(); g.globalAlpha = 0.85 * Math.sin(Math.PI * clamp(o.surf * 1.1));
      const fp = []; for (let k = 0; k <= 16; k++) { const xx = x - 2.4 + 4.8 * k / 16; fp.push(Wd.P(cam, xx, y + 0.9 + 0.25 * sin(xx * 3 + t * 4))); }
      for (let k = 16; k >= 0; k--) { const xx = x - 2.4 + 4.8 * k / 16; fp.push(Wd.P(cam, xx, y + 2.2 + 0.5 * sin(xx * 2.1 + t * 3))); }
      F.shape(g, fp, '#fbfffd', 0); g.restore();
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
      if (!o.guardChairDone) F.draw(g, cx, cy + 0.62 * s, s, 'guard', { facing: 'back', feet: { l: [-0.16, 0.28], r: [0.16, 0.28] }, hands: { l: [-0.24, 0.62], r: [0.24, 0.62] }, look: t > S.slide ? clamp((t - S.slide) * 0.6) * 0.5 : 0.1 * sin(t * 0.4) });
    } });
    // the season's thief, small, on the dry sand far to the right, under an umbrella, with his chai (the end only)
    if (end) {
      items.push({ y: -3.6, d: () => {
        umbrella(g, cam, 5.6, -3.6, '#f2a65a');
        const [X, Y] = Wd.P(cam, 5.6, -3.4), s = Wd.scaleAt(cam, -3.4);
        F.draw(g, X, Y + 0.42 * s, s, 'thief', { facing: 'front', look: -0.25, feet: { l: [-0.25, 0.4], r: [0.25, 0.4] }, hands: { l: [-0.28, 0.62], r: [0.12, 0.98] }, wade: 0.42, ring: false });
        F.shape(g, [[X + 0.1 * s, Y - 0.72 * s], [X + 0.2 * s, Y - 0.72 * s], [X + 0.18 * s, Y - 0.58 * s], [X + 0.12 * s, Y - 0.58 * s]], '#f6f1e6', F.lwFor(s) * 0.7);
      } });
    }
    // the mum
    items.push({ y: o.mum.y, d: () => {
      if (end) return;
      const pose = o.mum.run ? runPose(o.mum.run, -1, 1.6) : { hands: o.mum.call ? { l: [-0.12, 1.42], r: [0.32, 1.25] } : { l: [-0.3, 0.72], r: [0.3, 0.72] } };
      person(g, cam, 'mum', o.mum.x, o.mum.y, pose);
    } });
    // the dad
    const dadHold = o.ball.held === 'dad', throwK = ramp(t, S.throw - 0.35, S.throw);
    items.push({ y: o.dad.y, d: () => {
      if (end) return;
      if (o.dad.swim > 0.5) {
        const [X, Y] = swimmer(g, cam, 'dad', o.dad.x, o.dad.y, t, { ph: t * (o.dad.carry ? lerp(5.2, 2.8, ramp(t, S.c2, S.whistle)) : 6), noArms: o.dad.hold ? 1 : 0 });
        if (o.dad.carry) { const s = Wd.scaleAt(cam, o.dad.y); F.head(g, X + 0.2 * s, Y + 0.05 * s, 0.1 * s, F.CAST.boy, { facing: 'back' }, F.lwFor(s) * 0.9); }
        return;
      }
      person(g, cam, 'dad', o.dad.x, o.dad.y, { wade: o.dad.wade, hands: { l: [-0.32, 0.85], r: dadHold ? [lerp(0.35, 0.45, throwK), lerp(1.45, 1.9, throwK)] : [0.15, 1.75 - 0.6 * ramp(t, S.throw, S.throw + 0.6)] } });
    } });
    // the boy
    if (o.boy) items.push({ y: o.boy.y, d: () => {
      if (o.boy.swim) swimmer(g, cam, 'boy', o.boy.x, o.boy.y, t, { ph: t * 7, face: 0 });
      else person(g, cam, 'boy', o.boy.x, o.boy.y, { wade: o.boy.wade, hands: { l: [-0.3, 0.8], r: [0.3, 0.86] } });
    } });
    // the lifeguard, once she's off the chair
    if (o.guardChairDone && !end) items.push({ y: o.guard.y ?? 0, d: () => {
      const gd = o.guard;
      if (gd.jump) { const [X, Y] = Wd.P(cam, gd.x, gd.y, gd.z), s = Wd.scaleAt(cam, gd.y); F.draw(g, X, Y, s, 'guard', { facing: 'right', hands: { l: [-0.3, 1.3], r: [0.3, 1.3] } }); return; }
      if (gd.run != null) {
        const [X, Y] = Wd.P(cam, gd.x, gd.y), s = Wd.scaleAt(cam, gd.y);
        const pose = runPose(gd.run, 1, 1.68); pose.hands.r = [0.12, 0.85];
        // her board under her arm
        F.shape(g, [[X - 0.1 * s, Y - 1.35 * s], [X + 0.45 * s, Y - 1.25 * s], [X + 0.4 * s, Y - 0.35 * s], [X - 0.15 * s, Y - 0.4 * s]], '#e5402f', F.lwFor(s));
        F.draw(g, X, Y, s, 'guard', pose);
        return;
      }
      board(g, cam, gd.x, gd.y, gd.board, t, { paddle: gd.paddle, rider: gd.rider, surf: gd.surf });
    } });
    if (!o.ball.held) items.push({ y: o.ball.y, d: () => ballAt(g, cam, o.ball, t) });
    // the ending: the family on the sand, you and your brother in the white water at 1, other kids at 3
    if (end) {
      const ey = -1.2, ex = -5.6;
      items.push({ y: ey + 0.4, d: () => {                                         // the dad, sitting, spent
        const [X, Y] = Wd.P(cam, ex + 0.95, ey + 0.4), s = Wd.scaleAt(cam, ey + 0.4);
        F.draw(g, X, Y + 0.62 * s, s, 'dad', { facing: 'back', hands: { l: [-0.42, 0.9], r: [0.42, 0.9] }, wade: 0.62, ring: false, lean: 0.06 });
      } });
      items.push({ y: ey, d: () => {                                               // the mum, kneeling, her son in her arms over her shoulder
        const [X, Y] = Wd.P(cam, ex - 0.2, ey), s = Wd.scaleAt(cam, ey);
        F.draw(g, X + 0.12 * s, Y + 0.25 * s - 0.9 * s, s, 'boy', { facing: 'front', hands: { l: [-0.05, 0.85], r: [0.25, 0.85] }, mouth: 0, brow: -1, look: 0.2 });
        F.draw(g, X, Y + 0.45 * s, s, 'mum', { facing: 'back', hands: { l: [0.05, 1.05], r: [0.35, 1.0] }, wade: 0.45, ring: false });
      } });
      items.push({ y: ey + 0.9, d: () => {                                         // the lifeguard, standing by them, her board upright
        const [X, Y] = Wd.P(cam, ex + 2.2, ey + 0.9), s = Wd.scaleAt(cam, ey + 0.9);
        F.shape(g, [[X + 0.25 * s, Y - 2.45 * s], [X + 0.55 * s, Y - 2.45 * s], [X + 0.58 * s, Y], [X + 0.22 * s, Y]], '#e5402f', F.lwFor(s));
        F.draw(g, X, Y, s, 'guard', { facing: 'left', hands: { l: [0.3, 1.0], r: [0.34, 1.3] } });
      } });
      const splash = (who, x, y, ph) => items.push({ y, d: () => {
        const sk = sin(t * 5 + ph);
        person(g, cam, who, x, y, { facing: 'front', wade: 0.25, hands: { l: [-0.35, 0.8 + 0.25 * Math.max(0, sk)], r: [0.35, 0.8 + 0.25 * Math.max(0, -sk)] }, mouth: 0.4 + 0.3 * Math.abs(sk), look: 0.15 * sin(t + ph) });
        if (sk > 0.6) { const [X, Y] = Wd.P(cam, x, y); const s = Wd.scaleAt(cam, y); g.fillStyle = '#fbfffd'; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(X + q * 0.3 * s, Y - 0.35 * s - sk * 0.2 * s, 0.07 * s, 0.07 * s, 0, 0, TAU); g.fill(); } }
      } });
      splash('bro', -8.6, 0.55, 0);
      items.push({ y: 0.45, d: () => person(g, cam, 'you', -9.4, 0.45, { facing: 'front', wade: 0.2, hands: { l: [-0.3, 0.8], r: [0.45, 0.62] }, look: 0.3 }) });
      splash('kid2', 7.4, 0.6, 1.7);
    }
    items.sort((a, b) => b.y - a.y).forEach((it) => { g.save(); it.d(); g.restore(); });
    if (o.ball.held === 'dad') {
      const [X, Y] = Wd.P(cam, o.dad.x + lerp(0.35, 0.45, throwK), o.dad.y, -o.dad.wade + lerp(1.45, 1.9, throwK) + 0.2), s = Wd.scaleAt(cam, o.dad.y);
      F.ball(g, X, Y, 0.27 * s, 0, F.lwFor(s) * 0.8);
    }
    numbers(g, cam, t);
    label(g, cam, t);
  }

  // ------------------------------------------------------------------ the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, Sc) {
      const S = times(), g = Sc.g;
      K.clear(g); g.save();
      if (t >= S.b01 && t < S.back) CU.brother(g, t, S);
      else if (t >= S.c1 && t < S.c2) CU.boy(g, t, S);
      else if (t >= S.c2 && t < S.whistle) CU.dad(g, t, S);
      else {
        beach(g, t);
        if (t < S.push0 + 0.6) {                                                  // you and your brother at the top of the steps
          const k = ramp(t, S.push0, S.push0 + 0.6), u = 88, hx = 770, hy = 1360 + 700 * k, hand = [hx + 3.4 * u, hy + 4.4 * u];
          const pointing = t >= S.back ? ramp(t, S.back, S.back + 0.5) * (1 - ramp(t, S.ring1, S.ring1 + 0.6)) : 0;
          BRO.draw(g, { x: hx, y: hy, u, point: pointing, at: Wd.P(CAM.wide, 0, 6), pull: hand, lean: -0.05 + 0.03 * sin(t * 2.1), bob: 4 * sin(t * 4.2) });
          BRO.yourHand(g, { u, at: hand });
        }
        title(g, t);
      }
      g.restore();
    },
  });

  U.endcard();
  C.start();
})();
