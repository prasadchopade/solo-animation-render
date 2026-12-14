// film/film.js — reel 80, Who's Freezing to Death? One canvas, one shot at a time, every shot a pure function of t.
// The clock is the placed voice (film/words.js): every beat starts and ends on its line's words, so a re-voice re-times
// the picture by itself. The search runs on world time, which the ring freezes, the umbles replay and the last shot
// restarts. People: film/people.js; places and props: film/world.js; you, through your own eyes: film/pov.js.
// Safe zones: key content inside x 80–950, y 269–1536.
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, PP = window.PEOPLE, WD = window.WORLD, PV = window.POV;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn'];
  const TAU = Math.PI * 2, PI = Math.PI;

  // ---------------------------------------------------------------- the voice's clock
  const W = (pid) => K.words(pid);
  const ph = (pid) => W(pid)[0].t0;
  const pe = (pid) => W(pid)[W(pid).length - 1].t1;
  const clean = (w) => w.toLowerCase().replace(/[^a-z']/g, '');
  function at(pid, word, k = 0) { let n = 0; for (const w of W(pid)) if (clean(w.w) === word && n++ === k) return w.t0; throw new Error(`no "${word}" in ${pid}`); }
  // a speaking mouth: open on each word's syllables, closed between words (three shapes and closed, never in-between)
  function mouth(t, pid) {
    for (const w of W(pid)) {
      if (t < w.t0 - 0.02 || t > w.t1) continue;
      const d = w.t1 - w.t0, n = Math.max(1, Math.round(d / 0.17)), u = (t - w.t0) / d * n, f = u - Math.floor(u);
      return Math.sin(PI * clamp(f * 1.35)) * (0.55 + 0.45 * ((Math.floor(u) * 7 + w.w.length) % 3) / 2);
    }
    return 0;
  }
  const mouthShape = (o) => (o < 0.15 ? 'closed' : o < 0.55 ? 'small' : 'wide');

  // ---------------------------------------------------------------- motion: key poses with minimum-jerk eases, holds, settles
  const mj = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
  const ease = (a, b, t) => mj((t - a) / (b - a));
  const win = (t, a0, a1, b0, b1) => ease(a0, a1, t) * (1 - ease(b0, b1, t));
  // keys: [[t, value(, dur)], ...]: holds between keys, a minimum-jerk move into each key over dur before it
  function key(t, keys, dur = 0.45) {
    let v = keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [tk, vk] = keys[i], d = keys[i][2] ?? dur, u = ease(tk - d, tk, t);
      if (u <= 0) break;
      v = Array.isArray(v) ? v.map((x, j) => lerp(x, vk[j], u)) : lerp(v, vk, u);
    }
    return v;
  }
  // which of a list of [t, value] holds is current (for poses that are swapped whole, never blended)
  function step(t, list) { let v = list[0][1]; for (const [tk, vk] of list) if (t >= tk) v = vk; return v; }
  const settle = (t, t0, amp, f = 3.2, damp = 7) => (t < t0 ? 0 : amp * Math.sin(TAU * f * (t - t0)) * Math.exp(-damp * (t - t0)));
  function blink(t, seed) {
    const r = C.mulberry32(seed); let x = r() * 2;
    while (x < t + 1) { if (t >= x && t < x + 0.1) return 1 - Math.sin(PI * (t - x) / 0.1); x += 2.4 + r() * 2.6; }
    return 1;
  }
  // a shiver: a fresh offset every frame (30 fps), so it reads as shaking at any speed; amp in px
  const hsh = WD.hash;
  const shiver = (t, seed, amp) => { const f = Math.floor(t * 30 + 1e-6); return [(hsh(f * 1.7 + seed) - 0.5) * 2 * amp, (hsh(f * 2.3 + seed * 3) - 0.5) * 1.4 * amp]; };

  // ---------------------------------------------------------------- the story's times (from the voice)
  const T = {};
  T.ten = at('n01', 'ten'); T.ring0 = T.ten; T.ring1 = T.ten + 10;
  const TM = window.TIMING;                                         // your murmur's slots (place_vo.py): never voiced
  T.l01 = ph('l01'); T.a01 = ph('a01'); T.m01 = ph('m01'); T.y01 = TM.y01[0]; T.y01e = TM.y01[1]; T.j01 = ph('j01');
  T.stumble = pe('a01') + 0.05;                                     // your view sways once, small
  // the cup: your hand reaches it in Max's hand, takes it (he lets go and sits back), carries it toward you, and your
  // fingers don't hold: it tips out of YOUR hand in front of you, with Max's hand already back in his lap (a drop near
  // his hand would read as his fumble: the checklists, 34 and 42)
  T.reach0 = pe('m01') + 0.03; T.touch = T.reach0 + 0.42; T.take = T.touch + 0.1; T.carry1 = T.take + 0.3;
  T.tip = T.take + 0.36; T.land = T.tip + 0.42;                     // a fall you can see (final 1's review)
  T.back0 = T.tip + 0.04; T.back1 = T.back0 + 0.55;                  // your hand drops back as the cup tips, so the fall is seen
  // Jo jogs up the trail from frame 0, stops, unzips, shrugs it off, ties it round her waist, then says she's roasting
  T.joTied = ph('j01') - 0.15; T.joShrug = T.joTied - 0.45; T.joUnzip = T.joShrug - 0.3; T.joStop = T.joUnzip - 0.25; T.jo0 = 0;
  T.mxOffer = T.m01 - 0.45; T.mxPour2 = 1e9;
  T.n02 = ph('n02'); T.five = at('n02', 'five'); T.n03 = ph('n03');
  T.shiv = at('n04', 'shivering'); T.yours = at('n04', 'yours');
  T.n05 = ph('n05'); T.y01r = TM.y01r[0]; T.y01re = TM.y01r[1]; T.r2 = T.y01r - 0.2; T.r1 = T.r2 - 0.9; T.r3 = T.y01re + 0.2; T.r3e = ph('n06') - 0.2;
  T.n06 = ph('n06'); T.n07 = ph('n07'); T.l02 = ph('l02'); T.n08 = ph('n08');
  const has = (pid) => W(pid).length > 0;
  T.you = at('n03', 'you'); T.umbles = at('n05', 'umbles'); T.taking = at('n06', 'taking'); T.nobody = at('n06', "nobody's");
  T.n06b = has('n06b') ? ph('n06b') : null; T.but = has('n06b') ? at('n06b', 'but') : null; T.n06be = has('n06b') ? pe('n06b') : null;
  T.wrap = at('n08', 'wrap');
  T.wide0 = at('n08', 'help') - 0.08; T.last0 = ph('n09') - 0.9; T.end = C.bt('end');   // the wide shot comes on "help comes"
  window.T80 = T;

  // ---------------------------------------------------------------- the layout of the ridge (frame 0)
  const HZ = 760;                                                    // the horizon (the far ridge's foot)
  const POS = {
    ava: { X: 168, Y: 1100, s: 312 },
    max: { X: 330, Y: 1338, s: 352 },
    leo: { X: 655, Y: 1112, s: 326 },
    jo: { X: 818, Y: 1102, s: 306 },
  };
  const SIGN = { x: 540, y: 1040, s: 262 };
  const GLOVES = [[770, 1300, 96, -0.35], [852, 1326, 96, 0.25]];
  const TAG5 = [540, 1346];
  const ZIP = { cx: 540, top: 1372, y0: 1388 };
  const CUP_AT = [528, 1226];                                        // where the cup changes hands
  const CARRY = [612, 1270], SPILL = [690, 1346];                     // where your hand brings it, where it lands
  const CUP_OFF = [62, 78];                                          // your wrist, from the cup in your fingers
  const JO_FAR = { X: 840, Y: 985, s: 222 };                         // Jo coming up the trail at frame 0, near enough to count

  // ---------------------------------------------------------------- the four friends, as functions of world time
  function avaPose(wt, look2 = 0) {
    const talk = mouth(wt, 'a01');
    const laugh = win(wt, T.a01 + 0.4, T.a01 + 0.65, pe('a01') + 1.0, pe('a01') + 1.5);
    const pointK = win(wt, T.a01 - 0.55, T.a01 - 0.2, pe('a01') - 0.05, pe('a01') + 0.3);   // points at her frozen brows as she says it
    const cross = win(wt, T.a01 - 0.5, T.a01 - 0.25, T.a01 + 0.5, T.a01 + 0.75);              // cross-eyed at them, then laughing
    const toJo = ease(T.joStop - 0.6, T.joStop, wt);
    const bounce = laugh * Math.abs(Math.sin(TAU * 2.6 * wt)) * 0.012;
    const c = PP.CAST.ava, B = PP.body(c, {});
    const brow = [B.headU + 0.24, B.headV + 0.07];
    const pose = {
      look: lerp(0.12, 0.45, toJo) * (1 - look2) + look2 * 0.15, tilt: -0.1 * laugh, nod: -0.35 * laugh + 0.05,
      eyes: blink(wt, 11) * (1 - 0.6 * laugh), squint: 0.55 * laugh, gaze: lerp(0, 0.4, toJo) * (1 - look2), gazeY: -1 * cross,
      cross, brow: 0.4 * cross + 0.2 * laugh, frost: 1, dip: bounce,
      mouth: talk > 0.05 ? talk : laugh > 0.4 ? 0.7 : cross > 0.5 ? 0.3 : 0, shape: talk > 0.05 ? undefined : laugh > 0.4 ? 'grin' : cross > 0.5 ? 'o' : 'closed', smile: 0.6,
      hands: {
        r: pointK > 0.5 ? brow : ['belly', 0.02, -0.02],
        l: laugh > 0.3 ? ['belly', -0.04, 0.02] : [-0.18, 0.86],
      },
      hz: { r: pointK > 0.5 ? 0.1 : 0.1, l: 0.1 }, hp: { r: pointK > 0.5 ? 'point' : 'open', l: 'open' }, ha: pointK > 0.5 ? { r: PI - 0.25 } : undefined,
    };
    return pose;
  }

  function maxPose(wt) {
    const c = PP.CAST.max, B = PP.body(c, { sit: 0.47 }), s = POS.max.s;
    // thermos hand (screen left) and cup hand (screen right), keyed
    const lap = [-0.06, 0.62], chestL = [-0.1, 0.95], pourL = [0.24, 0.94];   // the pour out to his side, over the snow, at chest height
    const cupLap = [0.12, 0.66], cupPour = [0.34, 0.6], cupMouth = [B.headU + 0.07, B.headV - 0.165];   // at his mouth, not his eye
    const offer = [(CUP_AT[0] - 14 - POS.max.X) / s, (POS.max.Y - CUP_AT[1] - 30) / s];
    const L = key(wt, [[0, lap], [1.0, chestL, 0.5], [1.5, pourL, 0.4], [2.9, chestL, 0.4], [3.6, lap, 0.5],
      [T.mxPour2, pourL, 0.5], [T.mxPour2 + 1.3, lap, 0.5]]);
    const R = key(wt, [[0, cupLap], [1.4, cupPour, 0.45], [2.9, cupPour], [3.5, cupMouth, 0.5], [4.6, cupMouth], [5.2, cupLap, 0.5],
      [T.mxOffer, offer, 0.5], [T.take, offer], [T.take + 0.5, cupLap, 0.5], [T.mxPour2, cupPour, 0.5], [T.mxPour2 + 1.3, cupLap, 0.5]]);
    const sip = win(wt, 3.4, 3.6, 4.6, 4.8);
    const talk = mouth(wt, 'm01');
    const surprised = win(wt, T.land - 0.1, T.land + 0.15, T.land + 1.1, T.land + 1.5);
    return {
      sit: 0.47, feet: { l: [-0.2, 0], r: [0.17, 0] },
      look: lerp(0.18, 0.05, ease(T.mxOffer - 0.5, T.mxOffer, wt)), nod: 0.25 * surprised + 0.1 * sip, tilt: -0.1 * sip,
      eyes: blink(wt, 23) * (1 - 0.7 * sip), gazeY: 0.6 * surprised, brow: surprised * 1 + (talk > 0.05 ? 0.3 : 0),
      mouth: talk > 0.05 ? talk : surprised > 0.4 ? 0.3 : 0, shape: talk > 0.05 ? undefined : surprised > 0.4 ? 'o' : 'closed', smile: 0.4,
      hands: { l: L, r: R }, hz: { l: 0.14, r: 0.18 }, hp: { l: 'fist', r: 'fist' },
      _cup: wt < T.take, _thermosTilt: Math.max(win(wt, 1.2, 1.5, 2.6, 2.9), win(wt, T.mxPour2 - 0.2, T.mxPour2 + 0.1, T.mxPour2 + 1.0, T.mxPour2 + 1.3)),
      _sip: sip,
    };
  }

  function leoPose(wt, speakPid = 'l01') {
    const talk = mouth(wt, speakPid);
    const hop = Math.sin(TAU * 1.55 * wt);
    return {
      look: 0.05, nod: 0.12, tilt: 0.04 * Math.sin(TAU * 0.6 * wt),
      eyes: blink(wt, 37) * 0.85, squint: 0.25, brow: -0.6,
      mouth: talk > 0.05 ? talk : 0.4, shape: talk > 0.05 ? undefined : 'chatter', gap: 0.5 + 0.5 * Math.sin(TAU * 9 * wt),
      flush: 0.35,
      hands: { l: ['chest', 0.13, 0.02], r: ['chest', -0.13, -0.04] }, hz: { l: 0.16, r: 0.2 }, hp: { l: 'fist', r: 'fist' },
      feet: { l: [-0.09, 0.055 * Math.max(0, hop)], r: [0.09, 0.055 * Math.max(0, -hop)] },
      dip: 0.02 * Math.abs(hop),
    };
  }

  function joPose(wt) {
    const c = PP.CAST.jo;
    const jogU = (() => { const u = clamp((wt - T.jo0) / (T.joStop - T.jo0)); return u < 0.75 ? u * 0.9 : 0.675 + (1 - Math.pow(1 - (u - 0.75) / 0.25, 2)) * 0.325; })();   // steady up the trail, easing into her mark
    const jogging = wt < T.joStop + 0.1;
    const ph2 = TAU * 2.4 * wt;
    const swing = Math.sin(ph2);
    const pant = Math.sin(TAU * 1.7 * wt);
    const open = ease(T.joUnzip, T.joUnzip + 0.22, wt);
    const shrug = wt >= T.joShrug && wt < T.joTied, offHeld = wt >= T.joTied - 0.13 && wt < T.joTied;   // the jacket off and held behind her for four frames (final 5's check)
    const tied = wt >= T.joTied;
    const talk = mouth(wt, 'j01');
    const fan = tied && wt < T.j01 + 0.9 ? 1 : 0;
    let hands, hz = { l: 0.1, r: 0.1 }, behind = null, hp = { l: 'fist', r: 'fist' };
    if (jogging) { hands = { l: [-0.19, 0.98 + 0.1 * swing], r: [0.19, 0.98 - 0.1 * swing] }; hz = { l: 0.1 + 0.08 * swing, r: 0.1 - 0.08 * swing }; }
    else if (wt < T.joUnzip + 0.25) { hands = { l: [-0.16, 0.78], r: [0.02, key(wt, [[0, 1.3], [T.joUnzip + 0.22, 0.88, 0.22]])] }; hp = { l: 'open', r: 'fist' }; }
    else if (shrug) { hands = { l: [-0.17, 0.92], r: [0.17, 0.92] }; behind = { l: 1, r: 1 }; hp = { l: 'fist', r: 'fist' }; }
    else if (fan > 0) {
      // fanning her face with a flat hand beside her cheek, the "phew" of someone hot from the climb (final 2's review:
      // a wipe across her brow hid her face while she spoke); then the hand eases back down to her waist
      const B = PP.body(c, {}), f = Math.sin(TAU * 3.2 * wt), down = ease(T.j01 + 0.55, T.j01 + 0.9, wt);
      const cheek = [B.headU + 0.23 + 0.03 * f, B.headV - 0.03 + 0.012 * f], waist = [B.A.belly[0] + 0.03, B.A.belly[1] - 0.07];
      hands = { l: ['belly', -0.02, -0.06], r: [lerp(cheek[0], waist[0], down), lerp(cheek[1], waist[1], down)] }; hz = { l: 0.12, r: 0.22 }; hp = { l: 'fist', r: down < 0.5 ? 'flat' : 'fist' };
    } else { hands = { l: ['belly', -0.03, -0.07], r: ['belly', 0.03, -0.07] }; hp = { l: 'fist', r: 'fist' }; }
    return {
      _X: lerp(JO_FAR.X, POS.jo.X, jogU), _Y: lerp(JO_FAR.Y, POS.jo.Y, jogU), _s: lerp(JO_FAR.s, POS.jo.s, jogU),
      look: jogging ? -0.25 : -0.12, nod: jogging ? 0.05 : -0.05 * Math.abs(pant), tilt: jogging ? 0.04 * swing : 0,
      eyes: blink(wt, 53), brow: 0.25, flush: 1, sweat: 0.85,
      mouth: talk > 0.05 ? talk : tied ? 0.6 : 0.35 + 0.15 * pant, shape: talk > 0.05 ? undefined : tied ? 'grin' : 'small', smile: 0.7,
      open, tied, behind, hands, hz, hp, lean: jogging ? -0.06 : 0, jacketOff: offHeld ? 1 : undefined, _bundle: offHeld,
      feet: jogging ? { l: [-0.09 + 0.1 * swing, 0.09 * Math.max(0, swing)], r: [0.09 - 0.1 * swing, 0.09 * Math.max(0, -swing)] } : { l: [-0.09, 0], r: [0.09, 0] },
      dip: jogging ? 0.03 * Math.abs(swing) : 0.006 * pant,
    };
  }

  // ---------------------------------------------------------------- you: the zip, the hands (world time)
  // the right hand paws at the zip's tab, pinches, tugs, slips, paws again: fixed poses swapped whole, positions eased
  function youPose(wt) {
    const PER = 1.45;                                                 // one paw-pinch-tug-slip cycle
    const busy = (wt >= T.reach0 - 0.1 && wt < T.back1 + 0.2);
    const cyc = ((wt + 0.3) % PER) / PER, nCyc = Math.floor((wt + 0.3) / PER);
    // the slider creeps down a little with each tug that holds (every other one), never far
    const holds = Math.min(nCyc, 8) * 0.5 + (cyc > 0.62 && nCyc % 2 === 0 ? 0.5 : 0);
    const zy = ZIP.y0 + holds * 6.5;
    let pose = 'paw', wx = 0, wy = 0, swing = 0;
    if (cyc < 0.3) { pose = 'paw'; wy = -10 * Math.sin(PI * cyc / 0.3); }
    else if (cyc < 0.62) { pose = 'pinch'; wy = 10 * mj((cyc - 0.3) / 0.32); }
    else if (cyc < 0.82) { pose = 'slip'; wy = 10 + 4 * mj((cyc - 0.62) / 0.2); swing = 0.35 * Math.sin(TAU * 2.2 * (cyc - 0.62) * PER) * Math.exp(-4 * (cyc - 0.62) * PER); }
    else { pose = 'paw'; wy = 14 * (1 - mj((cyc - 0.82) / 0.18)); }
    // the right wrist sits below and right of the tab: the hand points up and left at it
    let R = [ZIP.cx + 92 + wx, zy + 66 + wy], rPose = pose, rAng = null;
    if (busy) {
      const out = ease(T.reach0, T.touch, wt), carry = ease(T.take, T.carry1, wt), back = ease(T.back0, T.back1, wt);
      const reachPt = [CUP_AT[0] + CUP_OFF[0], CUP_AT[1] + CUP_OFF[1]], carryPt = [CARRY[0] + CUP_OFF[0], CARRY[1] + CUP_OFF[1]];
      const held = [lerp(reachPt[0], carryPt[0], carry), lerp(reachPt[1], carryPt[1], carry)];
      R = [lerp(lerp(R[0], held[0], out), R[0], back), lerp(lerp(R[1], held[1], out), R[1], back)];
      rPose = wt < T.touch - 0.1 ? 'reach' : wt < T.tip ? 'hold' : wt < T.back0 + 0.35 ? 'limp' : 'paw';
    }
    let L = [ZIP.cx - 110, ZIP.top + 78 + 4 * Math.sin(TAU * 0.4 * wt)], lPose = 'grip';
    const jerk = win(wt, T.stumble, T.stumble + 0.12, T.stumble + 0.35, T.stumble + 0.7);
    if (jerk > 0 && !busy) { R = [R[0] + 10 * jerk, R[1] - 22 * jerk]; L = [L[0] - 12 * jerk, L[1] - 18 * jerk]; if (jerk > 0.3) { rPose = 'slip'; lPose = 'limp'; } }
    return { zy, R, rPose, L, lPose, swing, holds };
  }

  // the cup: in Max's hand, then held out, then in your fingers for a moment, then tipping into the snow
  function cupState(wt, maxHand) {
    if (wt < T.touch) return maxHand ? { x: maxHand[0] + 8, y: maxHand[1] - 26, ang: 0, fill: 1 } : null;
    if (wt < T.tip) { const c = ease(T.take, T.carry1, wt); return { x: lerp(CUP_AT[0], CARRY[0], c), y: lerp(CUP_AT[1], CARRY[1], c), ang: -0.06 * c, fill: 1, inHand: 1 }; }
    if (wt < T.land) {
      const u = (wt - T.tip) / (T.land - T.tip);
      return { x: lerp(CARRY[0], SPILL[0], u), y: lerp(CARRY[1], SPILL[1] - 14, u * u) - 34 * Math.sin(PI * Math.min(1, u * 1.4)), ang: -0.06 + 1.85 * mj(u), fill: 1 - u };
    }
    return { x: SPILL[0], y: SPILL[1] - 14, ang: 1.8, fill: 0, down: wt - T.land };
  }

  // ---------------------------------------------------------------- type: the frame-0 label, the ring, the tags
  // a box for tools/safe_scan.mjs, in screen pixels: the corners go through the canvas's current transform
  const probeBox = (kind, x0, y0, x1, y1, g) => {
    if (!window.PROBE) return;
    if (!g) { window.PROBE.push({ kind, x0, y0, x1, y1 }); return; }
    const m = g.getTransform(), pts = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => m.transformPoint(new DOMPoint(x, y)));
    window.PROBE.push({ kind, x0: Math.min(...pts.map((q) => q.x)), x1: Math.max(...pts.map((q) => q.x)), y0: Math.min(...pts.map((q) => q.y)), y1: Math.max(...pts.map((q) => q.y)) });
  };
  function label(g, lines, x, y, size, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(o.dx || 0, o.dy || 0);
    g.font = `700 condensed ${size}px Bahn`; g.textBaseline = 'alphabetic';
    const lh = size * 0.98, w = Math.max(...lines.map((l) => g.measureText(l).width)), pad = size * 0.22;
    if (o.right != null) x = o.right - pad - w;
    const bx = x - pad, by = y - size * 0.86 - pad * 0.7, bw = w + 2 * pad, bh = lines.length * lh + pad * 0.9;
    probeBox('label', bx, by, bx + bw, by + bh, g);
    g.save(); g.translate(bx + bw / 2, by + bh / 2); g.rotate(o.rot ?? -0.012); g.translate(-(bx + bw / 2), -(by + bh / 2));
    g.fillStyle = 'rgba(20,30,60,0.22)'; g.beginPath(); g.roundRect(bx + 7, by + 9, bw, bh, 10); g.fill();
    g.fillStyle = o.bg || '#fbfaf6'; g.beginPath(); g.roundRect(bx, by, bw, bh, 10); g.fill();
    g.fillStyle = o.col || '#161a26';
    lines.forEach((ln, i) => g.fillText(ln, x, y + i * lh));
    g.restore(); g.restore();
  }
  // the ring: white, a red arc that runs out over ten seconds (no digits: a count beside numbered people reads as an answer)
  function ring(g, t, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0) return;
    const cx = 860, cy = 378, R = 56;
    const u = clamp((t - T.ring0) / (T.ring1 - T.ring0)), left = 1 - u;
    const half = win(t, T.ring0 + 4.9, T.ring0 + 5.0, T.ring0 + 5.05, T.ring0 + 5.3);
    const late = t > T.ring1 - 1.6 && t < T.ring1;
    const [jx, jy] = late ? shiver(t, 5, 3) : [0, 0];
    g.save(); g.globalAlpha *= a; g.translate(cx + jx + (o.dx || 0), cy + jy + (o.dy || 0)); g.scale(1 + 0.08 * half, 1 + 0.08 * half);
    probeBox('ring', -R - 6, -R - 30, R + 6, R + 6, g);
    // the crown and its button, so it reads as a stopwatch at a glance
    g.fillStyle = '#161a26'; g.beginPath(); g.roundRect(-9, -R - 16, 18, 14, 3); g.fill();
    g.beginPath(); g.roundRect(-17, -R - 27, 34, 12, 5); g.fill();
    g.fillStyle = 'rgba(20,30,60,0.22)'; g.beginPath(); g.arc(5, 7, R, 0, TAU); g.fill();
    g.fillStyle = '#fbfaf6'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
    g.lineWidth = 4; g.strokeStyle = '#161a26'; g.stroke();
    // the time left: a thick band round the face, running out clockwise from twelve
    if (left > 0.001) {
      g.strokeStyle = late ? '#e8322a' : '#f07a2c'; g.lineWidth = 15; g.lineCap = 'butt';
      g.beginPath(); g.arc(0, 0, R - 14, -PI / 2, -PI / 2 + TAU * left); g.stroke();
    }
    // four ticks and the hand
    g.strokeStyle = '#161a26'; g.lineWidth = 3; g.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const an = k * PI / 2; g.beginPath(); g.moveTo(Math.cos(an) * (R - 26), Math.sin(an) * (R - 26)); g.lineTo(Math.cos(an) * (R - 31), Math.sin(an) * (R - 31)); g.stroke(); }
    const ha = -PI / 2 + TAU * u;
    g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ha) * (R - 24), Math.sin(ha) * (R - 24)); g.stroke();
    g.fillStyle = '#161a26'; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill();
    g.restore();
  }
  function tag(g, n, x, y, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0) return;
    const r = 31;
    g.save(); g.globalAlpha *= a; g.translate(x + (o.dx || 0), y + (o.dy || 0)); g.rotate(o.rot || 0);
    probeBox(n === 5 ? 'tag5' : 'tag', -r - 3, -r - 3, r + 3, r + 3, g);
    g.fillStyle = 'rgba(20,30,60,0.25)'; g.beginPath(); g.arc(3, 5, r, 0, TAU); g.fill();
    g.fillStyle = '#fbfaf6'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = '#161a26'; g.stroke();
    g.fillStyle = '#161a26'; g.font = '700 condensed 46px Bahn'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 3);
    g.restore();
  }
  // a piece of paper lifted off: it rises, tips and fades (k 0..1)
  const lift = (k) => ({ dy: -260 * mj(k), dx: 40 * mj(k), alpha: 1 - mj(clamp(k * 1.4)), rot: 0.25 * mj(k) });

  // ---------------------------------------------------------------- the ridge through your eyes, at world time wt
  // o: { tags: 0..1 visible, tag5: 0..1, label: 0..1, ringOn: 0..1, t: film time for the ring, lifted: k for the tags 1–4,
  //      labelLift: k, lookT: seconds since the four began to turn to you (after the twist), sway: 0..1 your stumble,
  //      speech: show the friends' bubbles, mumble: your bubble, you: 0 to leave your body out, open/zy/R/rPose: you }
  // The friends' speech is written by each speaker while they say it (final 1's review: on mute, only your line was
  // written, which pointed at you; and nobody could tell which mouth said which line).
  const SPEECH = [
    // each the nearest spot to the mouth that clears every face, tag, chip, the stopwatch, the gloves, your hands, Max's
    // cup hands and any hand at a face, over the whole line (review/place_bubbles.mjs; the old spots hid tags 1 and 3 and
    // half of Leo's face)
    { pid: 'l01', who: 'leo', dx: -180, dy: 0 },
    { pid: 'a01', who: 'ava', dx: 0, dy: 85 },
    { pid: 'j01', who: 'jo', dx: 0, dy: 200, lines: ['Whoo,', "I'm roasting!"] },
    { pid: 'm01', who: 'max', dx: 0, dy: 95 },
  ];
  // draw A at weight wa and B at 1 - wa, added offscreen so what they share stays solid (a true cross-dissolve)
  const OFF = [];
  function dissolve(g, wa, drawA, drawB) {
    const W0 = g.canvas.width, H0 = g.canvas.height;
    while (OFF.length < 3) OFF.push(document.createElement('canvas'));
    const ctx = OFF.map((c) => { if (c.width !== W0 || c.height !== H0) { c.width = W0; c.height = H0; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W0, H0); return x; });
    const m = g.getTransform();
    ctx[0].setTransform(m); drawA(ctx[0]);
    ctx[1].setTransform(m); const res = drawB(ctx[1]);
    ctx[2].globalCompositeOperation = 'lighter';
    ctx[2].globalAlpha = wa; ctx[2].drawImage(OFF[0], 0, 0);
    ctx[2].globalAlpha = 1 - wa; ctx[2].drawImage(OFF[1], 0, 0);
    ctx[2].globalAlpha = 1; ctx[2].globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(OFF[2], 0, 0); g.restore();
    return res;
  }
  // a white wash over the whole frame (a quick dip between shots)
  function whiteDip(g, a) {
    a = clamp(a); if (a <= 0) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
  }
  // draw something at alpha a over what's there, rendered whole offscreen first (so its own layers don't show through)
  function overlay(g, a, draw) {
    const W0 = g.canvas.width, H0 = g.canvas.height;
    while (OFF.length < 3) OFF.push(document.createElement('canvas'));
    const c = OFF[0]; if (c.width !== W0 || c.height !== H0) { c.width = W0; c.height = H0; }
    const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W0, H0); x.setTransform(g.getTransform()); draw(x);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(c, 0, 0); g.restore();
  }
  function ridge(g, wt, o = {}) {
    const lookT = o.lookT;
    const lk = (delay) => (lookT == null ? 0 : mj(clamp((lookT - delay) / 0.6)));
    const look = { ava: lk(0.1), max: lk(0.45), leo: lk(0.8), jo: lk(1.15) };      // one by one (final 1's review), all done by 1.75 s (final 2's)
    const sw = o.sway || 0;
    // the world: your stumble drops it a little and tilts it; your hands and the words on screen stay where they are
    g.save();
    if (sw) { g.translate(540, 1000); g.rotate(-0.04 * sw); g.translate(-540, -1000); g.translate(-28 * sw, 0); }   // tilt and lurch, not lift: a lift carried tag 3 under the line
    WD.sky(g, -60, HZ + 40);
    WD.sun(g, 150, 250, 46, wt);
    WD.mountains(g, HZ);
    WD.snowfield(g, HZ, wt);
    WD.trail(g, HZ);
    WD.sparkles(g, wt, [60, HZ + 30, 1020, 1300], 30, 7);
    const out = {};
    const drawJo = () => {
      const p = joPose(wt), c = PP.CAST.jo, l2 = look.jo;
      if (o.calm) { p.hands = { l: [-0.19, 0.9], r: [0.19, 0.9] }; p.hp = { l: 'fist', r: 'fist' }; }   // the STUMBLES freeze: her hands down, not at her mouth
      if (l2) { p.look = lerp(p.look, -0.35, l2); p.gaze = -0.3 * l2; p.brow = lerp(p.brow, -0.6, l2); p.smile = lerp(0.7, -0.2, l2); p.shape = l2 > 0.4 ? 'closed' : p.shape; p.mouth = l2 > 0.4 ? 0 : p.mouth; p.hands = l2 > 0.4 ? { l: ['belly', -0.03, -0.07], r: ['belly', 0.03, -0.07] } : p.hands; }
      // her pose swaps whole as your view jolts (final 4's review: a cross-dissolve showed four arms, a ghost); for four
      // frames between, the jacket is off and held behind her, its puffy ends showing at her hips
      if (p._bundle) for (const sd of [-1, 1]) { const X = p._X, Y = p._Y - p.dip * p._s, s2 = p._s;
        PP.rounded(g, [[X + sd * 0.12 * s2, Y - 1.02 * s2], [X + sd * 0.27 * s2, Y - 0.98 * s2], [X + sd * 0.29 * s2, Y - 0.58 * s2], [X + sd * 0.13 * s2, Y - 0.62 * s2]], c.top, PP.lwFor(s2)); }
      out.jo = PP.draw(g, p._X, p._Y - p.dip * p._s, p._s, c, p);
      breathe(g, out.jo, wt, wt < T.joStop + 2 ? 0.8 : 2.2, 0.3, 24, -1, 0.9);
    };
    const joFar = joPose(wt)._s < 205;
    if (joFar) drawJo();
    WD.sign(g, SIGN.x, SIGN.y, SIGN.s);
    {
      const p = avaPose(wt), c = PP.CAST.ava, l2 = look.ava;
      if (o.calm) { p.hands = { l: [-0.18, 0.86], r: [0.18, 0.86] }; p.cross = 0; p.mouth = 0; p.shape = 'closed'; p.squint = 0; }   // still, so STUMBLES isn't read as hers
      if (l2) { p.look = lerp(p.look, 0.08, l2); p.gaze = lerp(p.gaze || 0, 0.15, l2); p.brow = lerp(p.brow, -0.5, l2); p.mouth = lerp(p.mouth, 0, l2); p.shape = l2 > 0.5 ? 'closed' : p.shape; p.smile = lerp(0.6, -0.3, l2); p.hands = l2 > 0.5 ? { l: [-0.18, 0.86], r: [0.18, 0.86] } : p.hands; p.squint = lerp(p.squint, 0, l2); p.cross = 0; p.gazeY = 0; }
      out.ava = PP.draw(g, POS.ava.X, POS.ava.Y, POS.ava.s, c, p);
      breathe(g, out.ava, wt, 2.9, 0.4, 26, 1, 0.75);
    }
    if (!o.noLeo) {
      const p = leoPose(wt), c = PP.CAST.leo, [jx, jy] = shiver(wt, 3, 3.2), l2 = look.leo;
      if (l2) { p.look = lerp(p.look, -0.1, l2); p.brow = lerp(p.brow, -0.95, l2); }
      if (o.calm) p.eyes = 1;                                              // the STUMBLES freeze: eyes open, not a grimacing blink (final 6's check)
      g.save(); g.translate(jx, jy);
      out.leo = PP.draw(g, POS.leo.X, POS.leo.Y - p.dip * POS.leo.s, POS.leo.s, c, p);
      g.restore();
      breathe(g, out.leo, wt, 1.6, 0.1, 22, -1, 0.85);
    }
    if (!joFar) drawJo();
    {
      const p = maxPose(wt), c = PP.CAST.max, l2 = look.max;
      if (l2) { p.look = lerp(p.look, 0.0, l2); p.brow = lerp(p.brow, -0.6, l2); p.gazeY = 0; p.nod = lerp(p.nod, 0, l2); p.mouth = l2 > 0.4 ? 0 : p.mouth; p.shape = l2 > 0.4 ? 'closed' : p.shape; }
      WD.rock(g, 288, 1334, 286, 186);
      out.max = PP.draw(g, POS.max.X, POS.max.Y, POS.max.s, c, p);
      const aL = out.max.arms.l, aR = out.max.arms.r;
      if (aL) {
        // the pour: the thermos tips toward the cup with its mouth above it, and the tea runs in (final 2's review: tipped
        // away from the cup, it read as Max drinking from the thermos)
        // his hand grips the flask's middle and is drawn over it (final 5's check: the flask hid the hand that held it)
        const tl = p._thermosTilt, ang = -0.15 + 2.45 * tl, tx = aL.W[0] + lerp(6, 0, tl), ty = aL.W[1] - lerp(40, 4, tl);   // mouth down over the cup (final 4's review: flat across his collar it read as a scarf)
        WD.thermos(g, tx, ty, 96, ang, 0);
        PP.hand(g, aL.W[0], aL.W[1], aL.ang, 0.033 * c.h * POS.max.s * 1.1, 'fist', -1, c.glove, PP.lwFor(POS.max.s));   // always over the flask (final 6's check)
        const run = clamp((tl - 0.6) / 0.3);
        if (run > 0 && aR) {
          const m = [tx + 51 * Math.sin(ang), ty - 51 * Math.cos(ang)], cupTop = [aR.W[0] + 8, aR.W[1] - 48];
          g.save(); g.globalAlpha *= run; g.strokeStyle = '#7a4524'; g.lineWidth = 11; g.lineCap = 'round';
          g.beginPath(); g.moveTo(m[0], m[1]); g.quadraticCurveTo(m[0] + 8, (m[1] + cupTop[1]) / 2, cupTop[0], cupTop[1]); g.stroke(); g.restore();
        }
      }
      out.maxHandR = aR ? aR.W : null;
      if (!p._sip) breathe(g, out.max, wt, 3.1, 0.7, 26, 1, 0.8);
    }
    // the gloves on the snow; the spilt tea and the cup, left lying where it fell
    for (const [x, y, len, a] of GLOVES) WD.glove(g, x, y, len, a);
    const cs = cupState(wt, out.maxHandR);
    if (cs && cs.down != null) WD.spill(g, cs.x - 4, cs.y + 26, 66, cs.down, wt);
    if (cs && !cs.inHand) WD.cup(g, cs.x, cs.y, 44, cs.ang, wt, cs.fill, cs.down != null ? 0 : cs.fill);
    // the friends' tags ride with their heads
    const tg = o.tags ?? 1, lkk = o.lifted || 0;
    if (tg > 0) {
      const L = lift(lkk);
      const spot = (who, n, dx = 46, dy = -78) => { const h = out[who]; if (h) tag(g, n, h.head[0] + dx, h.head[1] + dy, { alpha: tg * L.alpha, dx: L.dx, dy: L.dy, rot: L.rot }); };
      spot('ava', 1); spot('max', 2); spot('leo', 3, 42); if (out.jo) spot('jo', 4, 30);
    }
    if (o.speech) for (const sp of SPEECH) {
      const h = out[sp.who]; if (!h || !has(sp.pid)) continue;
      const a = win(wt, ph(sp.pid) - 0.1, ph(sp.pid) + 0.02, pe(sp.pid) + 0.05, pe(sp.pid) + 0.2);   // gone before the next
      if (a > 0) speech(g, W(sp.pid).map((w) => w.w).join(' '), h.head[0] + sp.dx, h.head[1] + sp.dy, a, h.head[0], h.head[1] + h.r * 0.5, sp.lines);
    }
    g.restore();
    // you
    if (o.you !== 0) out.you = drawYou(g, o.youWt ?? wt, o);
    if (cs && cs.inHand && o.you !== 0) WD.cup(g, cs.x, cs.y, 44, cs.ang, wt, cs.fill, cs.fill);
    if ((o.tag5 ?? 1) > 0) tag(g, 5, TAG5[0], TAG5[1], { alpha: o.tag5 ?? 1 });
    // your "I'm fine..." in the search: a bubble from you (bottom centre), a wordless murmur under it (fx.py)
    if (o.mumble) murmur(g, "I'm fine...", wt - T.y01, win(wt, T.y01 - 0.05, T.y01 + 0.1, T.y01e + 0.05, T.y01e + 0.3), 576);   // clear of the gloves (final 6's check)
    if ((o.label ?? 1) > 0) { const L = lift(o.labelLift || 0); label(g, ['ONE OF YOU IS', 'FREEZING TO DEATH.'], 104, 372, 84, { alpha: (o.label ?? 1) * L.alpha, dx: L.dx, dy: L.dy }); }
    if ((o.ringOn ?? 1) > 0) { const L = lift(o.labelLift || 0); ring(g, o.t ?? wt, { alpha: (o.ringOn ?? 1) * L.alpha, dx: L.dx, dy: L.dy }); }
    return out;
  }

  // breath: one small cloud per breath from a person's mouth (period, phase, size, drift side, the part of a breath it shows)
  function breathe(g, d, wt, per, phase, size, dir, len) {
    if (!d) return;
    const k = (((wt + phase * per) % per) / per) / len;
    const sc = d.r / 40;
    WD.breath(g, d.head[0] + dir * d.r * 0.62, d.head[1] + d.r * 0.82, k, size * sc, dir);
  }

  // your arms in your own view: the shoulders sit below the frame's corners and each forearm points from its wrist back
  // toward its shoulder, so it always comes in diagonally from below; the elbow is below the frame. FORE is the forearm's
  // length on screen; past the elbow the upper arm continues off the frame toward the shoulder.
  const ARM = { l: [-330, 2380], r: [1410, 2380], FORE: 640 };
  function povArm(S, Wr) {
    const dx = S[0] - Wr[0], dy = S[1] - Wr[1], d = Math.hypot(dx, dy) || 1;
    const E = [Wr[0] + dx / d * ARM.FORE, Wr[1] + dy / d * ARM.FORE];
    return { S: [E[0] + dx / d * 400, E[1] + dy / d * 400], E, W: Wr };
  }
  // your body: the bib, the slider, the two arms and hands; your own breath, small and slow, rising from below
  function drawYou(g, wt, o = {}) {
    const y = youPose(wt);
    const open = o.open || 0, zy = o.zy ?? y.zy;
    WD.breath(g, 548, 1378, ((wt + 1.3) % 4.2) / 4.2 / 0.6, 20, 1);
    PV.bib(g, { cx: ZIP.cx, top: ZIP.top, zy, open });
    if (open < 0.5) PV.slider(g, ZIP.cx, zy, y.swing);
    // the left arm: from below left, the hand gripping the jacket's left edge
    const LA = povArm(ARM.l, o.L || y.L);
    const lAng = PV.sleeve(g, LA, 170, 140, 104, PV.RED, PV.REDD);
    PV.hand(g, LA.W[0], LA.W[1], o.lAng ?? lAng, 46, 'l', o.lPose || y.lPose, 0.62);
    // the right arm: from below right, the hand at the zip (or reaching for the cup)
    const RA = povArm(ARM.r, o.R || y.R);
    const rAng = PV.sleeve(g, RA, 170, 140, 104, PV.RED, PV.REDD);
    PV.hand(g, RA.W[0], RA.W[1], o.rAng ?? rAng, 48, 'r', o.rPose || y.rPose, 0.62);
    return { R: RA.W, L: LA.W };
  }

  // ---------------------------------------------------------------- the shots after the twist
  // Leo, close, shaking: a warm glow pulses in his arms and chest (shivering makes heat)
  function shotLeoGlow(g, t) {
    const u = t - T.shiv;
    WD.sky(g, 0, 1300); WD.mountains(g, 1180); WD.snowfield(g, 1180, t);
    const p = leoPose(T.ring1 + u, 'none'), c = PP.CAST.leo, [jx, jy] = shiver(t, 9, 7);
    p.hands = { l: ['chest', -0.04, 0.0], r: ['chest', 0.04, -0.02] }; p.hz = { l: 0.2, r: 0.2 };   // fists together at his chest, not crossed (final 2's review)
    const s = 1120, X = 540 + jx, Y = 2520 + jy - 40 * mj(clamp(u / 1.5));
    const pulse = 0.6 + 0.4 * Math.sin(TAU * 2.4 * t);
    // the warmth behind him first, so it glows round his outline
    const gb = g.createRadialGradient(X, Y - 1.2 * s, 0, X, Y - 1.2 * s, 0.75 * s);
    gb.addColorStop(0, `rgba(255,170,80,${0.55 * pulse})`); gb.addColorStop(1, 'rgba(255,170,80,0)');
    g.fillStyle = gb; g.beginPath(); g.arc(X, Y - 1.2 * s, 0.75 * s, 0, TAU); g.fill();
    const d = PP.draw(g, X, Y - p.dip * s * 0.3, s, c, p);
    // the glow inside his arms and chest: warm light breathing in time with the shivering
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [dx, dy, r] of [[0, 1.18, 0.3], [-0.16, 1.2, 0.17], [0.16, 1.2, 0.17], [-0.25, 1.32, 0.13], [0.25, 1.32, 0.13]]) {
      const gx = X + dx * s, gy = Y - dy * s, gr = g.createRadialGradient(gx, gy, 0, gx, gy, r * s);
      gr.addColorStop(0, `rgba(255,140,50,${0.7 * pulse})`); gr.addColorStop(1, 'rgba(255,110,30,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, r * s, 0, TAU); g.fill();
    }
    g.restore();
    // his navy gloves again, over the light (lit, they turned brown, the colour of his skin, and read as bare hands)
    // his forearms and cuffs solid in front of the light (final 3's review: lit, they read as outlines and see-through discs)
    { const H = c.h, lwL = PP.lwFor(s), w1 = 0.074 * H * s * (c.puffer ? 1.1 : 1), w2 = 0.062 * H * s;
      for (const side of ['l', 'r']) { const a = d.arms[side]; if (!a) continue;
        PP.limb(g, a.E, a.E, a.W, w1, w1, w2, c.top, lwL);
        const cu = [a.W[0] - Math.cos(a.ang) * w2 * 0.35, a.W[1] - Math.sin(a.ang) * w2 * 0.35];
        PP.blob(g, cu[0], cu[1], w2 * 0.56, w2 * 0.56, c.topD || c.top, lwL * 0.8);
        PP.hand(g, a.W[0], a.W[1], a.ang, 0.033 * H * s * 1.1, 'fist', side === 'l' ? -1 : 1, c.glove, lwL); } }
    // heat shimmer rising off his shoulders
    g.save(); g.strokeStyle = `rgba(255,170,90,${0.7 * pulse})`; g.lineWidth = 8; g.lineCap = 'round';
    for (const sx of [-0.32, -0.16, 0.16, 0.32]) {
      const bx = X + sx * s, by = Y - 1.46 * s;
      g.beginPath(); g.moveTo(bx, by); for (let k = 1; k <= 6; k++) g.lineTo(bx + Math.sin(t * 7 + k + sx * 9) * 12, by - k * 26); g.stroke();
    }
    g.restore();
    breathe(g, d, t, 1.6, 0.1, 30, -1, 0.85);
  }
  // your hands, close: still, pale, no glow; the gloves on the snow beside them, the frozen ridge and the friends behind
  // (final 1's review: an empty half-frame, the friends vanishing, the right glove at x 996), with a slow push
  function shotStill(g, t, o = {}) {
    const push = o.t0 != null ? mj(clamp((t - o.t0) / 4)) : 0;
    // close on your hands, the gloves and the cup in the snow, the friends from the knees down: the gap between Max's face
    // (it ends at 936) and his hands (from 1086) sits at the frame's top edge, so no face or hand is cut by the top band
    // (final 2's review); the gloves' far edge (910) is pinned at x 944
    const sc = 1.8 + 0.06 * push;
    g.save(); g.translate(944, 269); g.scale(sc, sc); g.translate(-910, -1086);
    ridge(g, T.ring1, { tags: 0, tag5: 0, label: 0, ringOn: 0, zy: o.zy, open: o.open || 0, R: o.R, rPose: o.rPose });
    g.restore();
  }

  // Jo, close: red-faced and sweating from the climb, her jacket round her waist, heat coming off her (n06b's first half)
  function shotJoHot(g, t) {
    const u = t - T.n06b;
    WD.sky(g, 0, 1300); WD.sun(g, 150, 300, 48, t); WD.mountains(g, 950); WD.snowfield(g, 950, t);   // the sun top left, as in every other shot
    // the season's thief, once: tiny and soft on the far snow, shading his eyes, nowhere near Jo (final 5's check: in the
    // wide shot he stood just above Ava)
    g.save(); g.filter = 'blur(1.2px)';
    PP.draw(g, 128, 1012, 50, PP.CAST.thief, { look: 0.3, hands: { r: ['earR', 0.02, 0.12], l: [-0.16, 0.85] }, hz: { r: 0.15 }, hp: { r: 'flat', l: 'open' }, lw: 1.2 });
    g.restore();
    const c = PP.CAST.jo, s = 980, X = 560, Y = 2150 - 30 * mj(clamp(u / 2));   // her hands and the tied jacket above y 1536
    const pant = Math.sin(TAU * 1.6 * t);
    const d = PP.draw(g, X, Y + 6 * pant, s, c, { tied: 1, flush: 1, sweat: 1, look: -0.08, eyes: blink(t, 61), squint: 0.25, brow: 0.3,
      mouth: 0.6, shape: 'grin', smile: 0.8, hands: { l: ['belly', -0.065, -0.045], r: ['belly', 0.06, -0.08] }, dip: 0.004 * pant });   // two gloves, one over the other
    // heat shimmer off her head and shoulders
    g.save(); g.strokeStyle = 'rgba(255,170,110,0.6)'; g.lineWidth = 7; g.lineCap = 'round';
    for (const sx of [-0.18, -0.06, 0.06, 0.18]) {
      const bx = d.head[0] + sx * s * 0.8, by = d.head[1] - d.r * 1.25;
      g.beginPath(); g.moveTo(bx, by); for (let k = 1; k <= 5; k++) g.lineTo(bx + Math.sin(t * 7 + k + sx * 9) * 10, by - k * 22); g.stroke();
    }
    g.restore();
    breathe(g, d, t, 0.8, 0.3, 34, -1, 0.9);
  }

  // the umbles' word over a replay
  function umbleWord(g, word, k) {
    // top left, where the opening's line sat: on the right it covered Leo's face in the replays' zooms
    label(g, [word], 104, 380, 96, { alpha: clamp(k * 6), bg: '#161a26', col: '#fbfaf6', rot: -0.02 });
  }
  // a speech bubble by a speaker: the same words the voice says, in a dark bubble with a tail toward their mouth
  function speech(g, text, cx, cy, a, tx, ty, lines) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.font = '600 semi-condensed 46px Bahn'; g.textBaseline = 'middle'; g.textAlign = 'center';
    const Ls = lines || [text], LH = 50;                                 // a long line can sit on two (Jo's, beside her)
    const w = Math.max(...Ls.map((q) => g.measureText(q).width)) + 40, h = 64 + LH * (Ls.length - 1); cx = clamp(cx, 84 + w / 2, 946 - w / 2); cy = Math.max(cy, 274 + h / 2);
    const x0 = cx - w / 2, y0 = cy - h / 2;
    probeBox('speech', x0, y0, x0 + w, y0 + h, g);
    g.fillStyle = 'rgba(22,26,38,0.86)'; g.beginPath(); g.roundRect(x0, y0, w, h, 32); g.fill();
    const bx = clamp(tx, x0 + 30, x0 + w - 30), by = ty < cy ? y0 + 4 : y0 + h - 4;
    g.beginPath(); g.moveTo(bx - 14, by); g.lineTo(lerp(bx, tx, 0.6), lerp(by, ty, 0.6)); g.lineTo(bx + 14, by); g.closePath(); g.fill();
    g.fillStyle = '#fbfaf6'; Ls.forEach((q, i) => g.fillText(q, cx, cy + 2 + (i - (Ls.length - 1) / 2) * LH));
    g.restore();
  }
  // your murmur, written where you are: a dark bubble just above your collar, its tail down at you, the letters a little
  // slurred (HQ: "you" never has a voice that picks a gender; a wordless murmur plays under it, fx.py)
  function murmur(g, text, k, a, cx = 640, cy = 1236) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.font = '600 semi-condensed 56px Bahn'; g.textBaseline = 'middle';
    const tw = g.measureText(text).width, w = tw + 52, h = 78, x0 = cx - w / 2, y0 = cy - h / 2;
    probeBox('murmur', x0, y0, x0 + w, y0 + h + 34, g);
    g.fillStyle = 'rgba(22,26,38,0.86)';
    g.beginPath(); g.roundRect(x0, y0, w, h, 39); g.fill();
    g.beginPath(); g.moveTo(cx - 64, y0 + h - 4); g.lineTo(cx - 98, y0 + h + 34); g.lineTo(cx - 28, y0 + h - 4); g.closePath(); g.fill();   // the tail, down toward you
    let x = cx - tw / 2;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i], cw = g.measureText(ch).width, wob = Math.sin(k * 5 + i * 1.3) * 4;
      g.fillStyle = '#fbfaf6'; g.save(); g.translate(x, cy + 2 + wob); g.rotate(Math.sin(i * 2.1 + k * 3) * 0.06); g.fillText(ch, 0, 0); g.restore();
      x += cw;
    }
    g.restore();
  }

  // the wide shot from behind and above: five huddled on the ridge, the helicopter coming
  function shotWide(g, t) {
    const u = t - T.wide0;
    WD.sky(g, 0, 900); WD.sun(g, 160, 330, 40, t);
    WD.mountains(g, 900);
    WD.snowfield(g, 900, t);
    g.fillStyle = '#e3ebfa'; g.beginPath(); g.moveTo(-50, 1560); g.quadraticCurveTo(420, 1160, 1130, 1230); g.lineTo(1130, 1960); g.lineTo(-50, 1960); g.fill();
    // the helicopter, coming in over the peaks toward them
    const hk = mj(clamp(u / 2.0));
    WD.helicopter(g, lerp(850, 600, hk), lerp(470, 600, hk), lerp(110, 140, hk), t);
    // the five from behind as help comes (final 4's review: the four stood turned away from you, Jo's jacket read as a
    // backpack and the red hat came from nowhere): Max and Jo stand at your sides with a gloved hand on each of your
    // shoulders, Ava waves the helicopter in, Leo hugs himself; you sit on Max's pack inside Jo's jacket, its hood up
    const S = 310, X0 = 515, Y0 = 1560, [jx, jy] = shiver(t, 77, 2.5), hp = { l: 'fist', r: 'fist' }, wave = Math.sin(TAU * 1.6 * t);
    const crown = (d, col, band, bob) => {               // a knitted hat seen from behind: the crown over the hair, a band, a bobble
      const [hx, hy] = d.head, hr = d.r, lw = Math.max(1.5, hr * 0.06);
      g.save(); g.beginPath(); g.arc(hx, hy, hr, 0, TAU); g.clip();
      g.fillStyle = col; g.fillRect(hx - hr * 1.2, hy - hr * 1.2, hr * 2.4, hr * 1.1); g.fillStyle = band; g.fillRect(hx - hr * 1.2, hy - hr * 0.28, hr * 2.4, hr * 0.3);
      g.restore(); g.beginPath(); g.arc(hx, hy, hr, PI * 1.02, PI * 1.98); g.lineWidth = lw; g.strokeStyle = PP.INK; g.stroke();
      if (bob) PP.blob(g, hx, hy - hr * 1.02, hr * 0.3, hr * 0.26, bob, lw);
    };
    const ava = PP.draw(g, 150, 1432, 268, PP.CAST.ava, { back: 1, hands: { l: [-0.21, 0.9], r: [0.3 + 0.05 * wave, 1.92] }, hp: { l: 'fist', r: 'open' } });
    crown(ava, '#f1ebe0', '#d6cdbd', '#e2453c');
    PP.draw(g, 856 + jx, 1434 + jy, 276, PP.CAST.leo, { back: 1, hands: { l: [-0.2, 0.92], r: [0.2, 0.92] }, hp });   // arms down his sides (final 5's check: from behind he had none)
    const yh = PP.draw(g, X0, Y0 - 26, S, PP.CAST.you, { back: 1, sit: 0.4, hands: { l: [-0.1, 0.6], r: [0.1, 0.6] }, behind: { l: 1, r: 1 }, noHand: { l: 1, r: 1 } });
    // Max's pack under you: its back panel, a flap and two straps, from your seat to the snow
    { const pw = 0.26 * S, top = Y0 - 26 - 0.47 * S, bot = Y0 + 4;
      PP.rounded(g, [[X0 - pw, top], [X0 + pw, top], [X0 + pw * 1.04, bot], [X0 - pw * 1.04, bot]], '#3f5d3a', 2.5);
      PP.rounded(g, [[X0 - pw * 0.9, top + 4], [X0 + pw * 0.9, top + 4], [X0 + pw * 0.82, top + 0.36 * (bot - top)], [X0 - pw * 0.82, top + 0.36 * (bot - top)]], '#557a4e', 2);
      for (const sx of [-0.45, 0.45]) { g.fillStyle = '#1d2230'; g.fillRect(X0 + sx * pw - 7, top + 0.3 * (bot - top), 14, 0.62 * (bot - top)); } }
    // Jo's jacket round you, seen from behind: the empty sleeves hanging at your sides, its back over your shoulders,
    // quilted, and its hood up over your head
    { const jc = PP.CAST.jo, [hx, hy] = yh.head, hr = yh.r, top = hy + hr * 0.95, bot = hy + hr * 0.95 + 0.42 * S, w0 = 0.29 * S, w1 = 0.33 * S, lw = 2.5;
      for (const sd of [-1, 1]) PP.rounded(g, [[hx + sd * (w0 - 6), top + 10], [hx + sd * (w0 + 30), top + 30], [hx + sd * (w1 + 34), bot + 34], [hx + sd * (w1 - 8), bot + 30]], jc.top, lw);
      PP.rounded(g, [[hx - w0, top], [hx + w0, top], [hx + w1, bot], [hx - w1, bot]], jc.top, lw);
      g.save(); g.beginPath(); g.moveTo(hx - w0, top); g.lineTo(hx + w0, top); g.lineTo(hx + w1, bot); g.lineTo(hx - w1, bot); g.closePath(); g.clip();
      g.strokeStyle = jc.topD; g.lineWidth = 3; for (let k = 1; k <= 3; k++) { const yy = top + k * (bot - top) / 4; g.beginPath(); g.moveTo(hx - w1, yy); g.quadraticCurveTo(hx, yy + 8, hx + w1, yy); g.stroke(); }
      g.restore();
      PP.blob(g, hx, hy + hr * 0.08, hr * 1.18, hr * 1.14, jc.top, lw);                   // the hood
      g.beginPath(); g.moveTo(hx, hy - hr * 1.0); g.lineTo(hx, hy + hr * 1.1); g.strokeStyle = jc.topD; g.lineWidth = 3; g.stroke(); }
    // Max and Jo at your sides, a hand on each of your shoulders (their arms over the jacket)
    const shL = [yh.head[0] - 0.21 * S, yh.head[1] + yh.r * 1.25], shR = [yh.head[0] + 0.21 * S, yh.head[1] + yh.r * 1.25];
    const M = { X: 312, Y: 1548, s: 300 }, J = { X: 718, Y: 1552, s: 286 };
    const md = PP.draw(g, M.X, M.Y, M.s, PP.CAST.max, { back: 1, hands: { l: [-0.21, 0.9], r: [(shL[0] - M.X) / M.s, (M.Y - shL[1]) / M.s] }, hp });
    crown(md, '#26324f', '#1b2440', null);
    PP.draw(g, J.X, J.Y, J.s, PP.CAST.jo, { back: 1, jacketOff: 1, hands: { l: [(shR[0] - J.X) / J.s, (J.Y - shR[1]) / J.s], r: [0.21, 0.9] }, hp });
  }

  // the rescue, through your eyes: you're sat down on Max's pack; Jo's jacket comes round your shoulders, Max closes your
  // hands round a warm cup, Ava calls for help, Leo (still shaking) stays close and keeps you talking
  function shotRescue(g, t) {
    const u = t - T.n08;
    const drop = 1;                                                      // already seated: the white dip marks the jump (final 6's check)
    g.save(); g.translate(0, -260 * drop);
    WD.sky(g, 0, HZ + 40); WD.sun(g, 150, 250, 46, t); WD.mountains(g, HZ); WD.snowfield(g, HZ, t); WD.trail(g, HZ);
    WD.sign(g, SIGN.x, SIGN.y, SIGN.s);
    g.restore();
    const talk = (pid) => mouth(t, pid);
    // Ava kneeling on the left, calling for help
    PP.draw(g, 175, 1330, 400, PP.CAST.ava, { sit: 0.3, sitFloor: 1, look: 0.3, gaze: 0.3, brow: -0.6, frost: 0.8, phoneEar: 'l', phoneCol: '#4fc3f7', phoneBig: 1.5, hands: { l: ['earL', 0.01, -0.01], r: [0.12, 0.62] }, eyes: blink(t, 71), mouth: 0.2 + 0.25 * Math.abs(Math.sin(TAU * 2.3 * t)), shape: 'small' });
    // Jo, behind them, leaning in: her arms out to the jacket she's put round you
    PP.draw(g, 712, 1235, 330, PP.CAST.jo, { sit: 0.3, sitFloor: 1, jacketOff: 1, look: -0.2, gaze: -0.3, gazeY: 0.5, brow: -0.6, flush: 0.5, eyes: blink(t, 77), hands: { l: [-0.4, 0.55], r: [0.25, 0.55] }, hz: { l: 0.4, r: 0.4 } });
    // Leo kneeling on the right, still shaking, talking to you
    const [jx, jy] = shiver(t, 41, 3.2);
    PP.draw(g, 842 + jx, 1365 + jy, 400, PP.CAST.leo, { sit: 0.3, sitFloor: 1, look: -0.35, gaze: -0.4, brow: -0.7, eyes: blink(t, 75), hands: { l: ['chest', 0.13, 0.02], r: ['chest', -0.13, -0.04] }, hz: { l: 0.16, r: 0.2 }, hp: { l: 'fist', r: 'fist' }, mouth: u > 2.35 ? 0.25 + 0.3 * Math.abs(Math.sin(TAU * 2.8 * t)) : 0.4, shape: u > 2.35 ? 'small' : 'chatter', gap: 0.5 + 0.5 * Math.sin(TAU * 9 * t), flush: 0.35 });
    // Max crouched in front, his gloved hands closing yours round the warm cup
    const cupIn = mj(clamp((u - 1.3) / 0.6));
    const reachK = cupIn;
    const mx = PP.draw(g, 540, 1560, 470, PP.CAST.max, { sit: 0.32, sitFloor: 1, look: 0, brow: -0.5, nod: 0.25, gazeY: 0.5, eyes: blink(t, 79),
      hands: { l: [-0.17, lerp(0.62, 0.56, reachK)], r: [0.17, lerp(0.62, 0.56, reachK)] }, hz: { l: 0.4, r: 0.4 }, noHand: { l: 1, r: 1 } });   // his fists hold the cup from the first frame (final 6's check: it floated between them)
    // you: the open jacket, Jo's purple jacket wrapping round your shoulders from both sides
    const wrap = mj(clamp((u - 0.4) / 0.8));
    PV.bib(g, { cx: ZIP.cx, top: ZIP.top + 30, zy: 1900, open: 1 });
    if (wrap > 0) for (const sd of [-1, 1]) {
      // Jo's puffer draped over your shoulders: it comes down over each shoulder and hangs open at the front
      const top = ZIP.top + 30, ox = sd * 420 * (1 - wrap), oy = -260 * (1 - wrap);
      const pts = [[540 + sd * 165, top - 18], [540 + sd * 300, top - 40], [540 + sd * 800, top + 360], [540 + sd * 800, 1960], [540 + sd * 445, 1960], [540 + sd * 340, top + 250], [540 + sd * 215, top + 50]].map(([x, y]) => [x + ox, y + oy]);
      PP.rounded(g, pts, PP.CAST.jo.top, 3.2);
      g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
      g.strokeStyle = PP.CAST.jo.topD; g.lineWidth = 3.5;
      for (let k = 0; k < 6; k++) { const yy = top + 40 + k * 110 + oy; g.beginPath(); g.moveTo(540 + sd * 200 + ox, yy); g.quadraticCurveTo(540 + sd * 480 + ox, yy + 40, 540 + sd * 820 + ox, yy + 300); g.stroke(); }
      g.restore();
    }
    const y = youPose(T.ring1);
    const R0 = [620, 1432], L0 = [440, 1424];                     // your hands, resting on your open jacket, before the cup
    const R = [lerp(R0[0], 610, cupIn), lerp(R0[1], 1336, cupIn)], L = [lerp(L0[0], 472, cupIn), lerp(L0[1], 1342, cupIn)];
    const LA = povArm(ARM.l, L), RA = povArm(ARM.r, R);
    PV.sleeve(g, LA, 170, 140, 104, PV.RED, PV.REDD); PV.sleeve(g, RA, 170, 140, 104, PV.RED, PV.REDD);
    { const ml = mx.arms.l, mr = mx.arms.r, mid = ml && mr ? [(ml.W[0] + mr.W[0]) / 2, (ml.W[1] + mr.W[1]) / 2 - 8] : [541, 1284];
      WD.cup(g, lerp(mid[0], 541, cupIn), lerp(mid[1], 1284, cupIn), 72, 0, t, 1, 1); }   // in his hands from the start (final 5's check: it popped in)
    PV.hand(g, LA.W[0], LA.W[1], -0.55, 44, 'l', cupIn > 0.5 ? 'hold' : 'limp', 0.5);
    PV.hand(g, RA.W[0], RA.W[1], PI + 0.55, 46, 'r', cupIn > 0.5 ? 'hold' : 'limp', 0.5);
    // Max's gloved hands on the ends of his own arms, closing over yours (drawn last: they're on top)
    { const mc = PP.CAST.max, mg = mc.glove, H = mc.h, s5 = 470, lw5 = PP.lwFor(s5), w1 = 0.074 * H * s5 * 1.1, w2 = 0.062 * H * s5;
      for (const [a, side] of [[mx.arms.l, -1], [mx.arms.r, 1]]) {
        if (!a) continue;
        PP.limb(g, a.E, a.E, a.W, w1, w1, w2, mc.top, lw5);                                   // his forearm, over your sleeve
        const cu = [a.W[0] - Math.cos(a.ang) * w2 * 0.35, a.W[1] - Math.sin(a.ang) * w2 * 0.35];
        PP.blob(g, cu[0], cu[1], w2 * 0.56, w2 * 0.56, mc.topD, lw5 * 0.8);                     // his cuff
        PP.hand(g, a.W[0], a.W[1], a.ang, 54, 'fist', side, mg, 3);
      } }
    // the one thing the film teaches, on screen while it's said (checklist 68)
    const chipA = win(t, T.wrap - 0.1, T.wrap + 0.1, pe('n08') + 0.1, pe('n08') + 0.35);
    if (chipA > 0) label(g, ['WRAP THEM UP.', 'CALL FOR HELP.'], 104, 372, 74, { alpha: chipA, bg: '#161a26', col: '#fbfaf6', rot: -0.015 });
  }

  // Leo comes right up to you and looks at your face
  function shotLeoClose(g, t) {
    const u = t - (T.l02 - 0.55);
    // the ridge as it was, the others still looking at you, the cup and your gloves on the snow; Leo steps in front
    // (final 2's review: the close emptied the ridge, against "your gloves were on the snow the whole time")
    ridge(g, T.ring1, { tags: 0, tag5: 0, label: 0, ringOn: 0, lookT: 9, open: 1, zy: 1640, noLeo: 1, you: 0 });
    const come = mj(clamp(u / 0.7));
    const p = leoPose(t, 'l02'), [jx, jy] = shiver(t, 3, 3.5);
    p.look = 0; p.brow = -1; p.eyes = blink(t, 91); p.gazeY = 0.25;
    if (come < 1) { const st = Math.sin(PI * 2 * come); p.feet = { l: [-0.09, 0.08 * Math.max(0, st)], r: [0.09, 0.08 * Math.max(0, -st)] }; }   // two steps (final 5's check: he glided)
    p.hands = { l: ['chest', 0.13, 0.02], r: ['chest', -0.13, -0.04] };
    const bob = come < 1 ? -16 * Math.abs(Math.sin(PI * 2 * come)) : 0;   // two steps, not a glide (final 4's review)
    const s = lerp(POS.leo.s, 900, come), X = lerp(POS.leo.X, 560, come) + jx, Y = lerp(POS.leo.Y, 2400, come) + jy + bob * (s / POS.leo.s);
    const dl = PP.draw(g, X, Y, s, PP.CAST.leo, p);
    drawYou(g, T.ring1, { zy: 1900, open: 1 });
    // his line in a bubble, like every friend's (final 3's review): above his head, clear of the faces behind
    const la = win(t, T.l02 + 0.02, T.l02 + 0.12, pe('l02') + 0.05, pe('l02') + 0.2);   // on his first word, once he has stepped up
    if (la > 0) speech(g, W('l02').map((w) => w.w).join(' '), 560, 700, la, dl.head[0], dl.head[1] - dl.r * 0.2);
  }

  // ---------------------------------------------------------------- the film: one canvas
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; K.clear(g);
      g.save();
      if (t < T.ring1) {
        // the search: the world runs; your view dips once (the world drops and tilts; your hands and the words stay)
        const sw = win(t, T.stumble, T.stumble + 0.25, T.stumble + 0.45, T.stumble + 0.9);
        ridge(g, t, { t, mumble: 1, speech: 1, sway: sw });
      } else if (t < T.shiv) {
        // the freeze, then the answer: the other tags lift away; on "It's you." the view comes down to your hands and gloves
        const k5 = ease(T.five - 0.1, T.five + 0.5, t), push = ease(T.n03 - 0.15, T.n03 + 0.75, t);
        g.save(); g.translate(800, lerp(1420, 1335, push)); g.scale(1 + 0.2 * push, 1 + 0.2 * push); g.translate(-800, -1420);   // gentler: every face stays below 269 (final 2's review)
        ridge(g, T.ring1, { t: T.ring1, lifted: k5, labelLift: ease(T.n02 - 0.2, T.n02 + 0.6, t) });
        g.restore();
        const ya = ease(T.you - 0.06, T.you + 0.06, t);                 // the twist, written (final 1's review: muted, it had no words)
        // just above your hands once the view settles: the one spot no face, hand, tag or glove crosses through the push
        // (review/place_label.mjs; at the top left it covered Max's face)
        if (ya > 0) label(g, ["IT'S YOU."], 416, 987, 132, { alpha: ya, col: '#d42a22' });
      } else if (t < T.yours) {
        shotLeoGlow(g, t);
      } else if (t < T.r1) {
        if (t < T.n05 - 0.1) shotStill(g, t, { t0: T.yours });
        else {
          const push = mj(clamp((t - T.n05) / 3));
          g.save(); g.translate(540, 1500); g.scale(1 + 0.05 * push, 1 + 0.05 * push); g.translate(-540, -1500);
          ridge(g, T.ring1, { tags: 0, tag5: 0, label: 0, ringOn: 0 });
          g.restore();
          if (t > T.umbles - 0.08) umbleWord(g, 'THE UMBLES', t - T.umbles + 0.08);   // on the word (final 1's review)
        }
      } else if (t < T.r3e) {
        // the three replays: STUMBLES, MUMBLES, FUMBLES
        let wt, word;
        if (t < T.r2) { wt = T.stumble - 0.2 + (t - T.r1); word = 'STUMBLES'; }
        else if (t < T.r3) { wt = T.land + 0.02 + (t - T.r2); word = 'MUMBLES'; }   // after the cup has landed: its fall belongs to FUMBLES (final 5's check)
        else { wt = T.touch - 0.05 + (t - T.r3); word = 'FUMBLES'; }   // through the landing (final 2's review)
        const sw = word === 'STUMBLES' ? win(wt, T.stumble, T.stumble + 0.25, T.stumble + 0.45, T.stumble + 0.9) : 0;
        g.save();
        if (word === 'FUMBLES') { g.translate(790, 1296); g.scale(1.28, 1.28); g.translate(-790, -1330); }   // Leo's face below 269, your dropping hand above 1536
        if (word === 'MUMBLES') { g.translate(500, 1255); g.scale(1.16, 1.16); g.translate(-540, -1300); }
        // STUMBLES: the friends hold still (paused just before Jo unzips), so the one thing moving is your stumble (final 3's
        // review: in the replay, Jo's jacket and her bubble took the eye, and STUMBLES read as hers)
        if (word === 'STUMBLES') ridge(g, T.joUnzip - 0.1, { tags: 0, tag5: 0, label: 0, ringOn: 0, sway: 1.6 * sw, youWt: wt, calm: 1 });   // the dip shown larger in the replay (final 4's review)
        else ridge(g, wt, { tags: 0, tag5: 0, label: 0, ringOn: 0, sway: sw });
        g.restore();
        const t0 = word === 'STUMBLES' ? T.r1 : word === 'MUMBLES' ? T.r2 : T.r3;
        // a replay looks like one (final 2's review: muted, the cut back in time read as a mistake): a cool tint over
        // the picture, and a rewind smear of white streaks for its first four frames; the words stay crisp on top
        g.save(); g.fillStyle = 'rgba(58, 82, 150, 0.17)'; g.fillRect(0, 0, 1080, 1920);
        const sm = 1 - clamp((t - t0) / 0.14);
        if (sm > 0) {
          g.globalAlpha = 0.7 * sm; g.fillStyle = '#ffffff';
          for (let k = 0; k < 18; k++) { const yy = (k * 397 + Math.round(t0 * 100) * 131) % 1920, hh = 3 + (k * 7) % 10; g.fillRect(0, yy, 1080, hh); }
        }
        g.restore();
        umbleWord(g, word, t - t0);
        if (word === 'MUMBLES') murmur(g, "I'm fine...", t - t0, win(t, T.y01r - 0.05, T.y01r + 0.1, T.y01re + 0.1, T.y01re + 0.3), 558);
      } else if (t < T.nobody - 0.1) {
        // undressing: on "taking", your hand pinches the zip and pulls it all the way down; the jacket falls open
        const pull = ease(T.taking - 0.15, T.taking + 0.85, t), fall = ease(T.taking + 0.75, T.taking + 1.5, t);
        const y = youPose(T.ring1), zy = lerp(y.zy, 1578, pull);         // far enough to read as all the way; the hand stays above 1536
        const R = pull > 0.001 ? [ZIP.cx + 92, zy + 66] : y.R;
        shotStill(g, t, { t0: T.r3e, zy, open: fall, R, rPose: pull > 0.02 && pull < 0.98 ? 'pinch' : pull >= 0.98 ? 'limp' : y.rPose });
      } else if (t < (T.n06b ?? T.n07) - 0.1 - (T.n06b == null ? 0.1 : 0)) {
        // "...and nobody's sure why": the frozen ridge again, your jacket open
        const push = mj(clamp((t - T.nobody) / 3));
        g.save(); g.translate(540, 1500); g.scale(1 + 0.04 * push, 1 + 0.04 * push); g.translate(-540, -1500);
        ridge(g, T.ring1, { tags: 0, tag5: 0, label: 0, ringOn: 0, open: 1, zy: 1640 });
        g.restore();
      } else if (T.n06b != null && t < T.but - 0.05) {
        shotJoHot(g, t);                                                   // "Jo's hot from the climb,"
      } else if (T.n06b != null && t < T.n07 - 0.2) {
        shotStill(g, t, { t0: T.but, zy: 1640, open: 1 });                // "but you feel warm because you're freezing."
      } else if (t < T.l02 - 0.55) {
        // the four look at you, one by one
        ridge(g, T.ring1, { tags: 0, tag5: 0, label: 0, ringOn: 0, lookT: t - T.n07, open: 1, zy: 1640 });
      } else if (t < T.n08) {
        shotLeoClose(g, t);
        whiteDip(g, (t - (T.n08 - 0.07)) / 0.07);                         // a quick white dip into the rescue: time passes
      } else if (t < T.wide0) {
        shotRescue(g, t);
        whiteDip(g, 1 - (t - T.n08) / 0.1);                                // (final 3's review: a jump cut; final 5's: a dissolve ghosted bodies)
      } else if (t < T.last0 + 0.35) {
        shotWide(g, t);
        whiteDip(g, (t - (T.last0 + 0.28)) / 0.07);
      } else {
        // the last picture: out of a white dip, frame 0, the first seconds again
        const wt = Math.max(0, t - (T.last0 + 0.6));
        ridge(g, wt, { t: T.ring0 });
        // a ring drawn round the gloves as the line names them, in the stopwatch's orange (white was lost on the snow)
        const draw = ease(at('n09', 'gloves') - 0.05, at('n09', 'gloves') + 0.55, t);
        if (draw > 0) {
          g.save(); g.strokeStyle = '#f07a2c'; g.lineWidth = 11; g.lineCap = 'round'; g.shadowColor = 'rgba(20,30,60,0.35)'; g.shadowBlur = 6;
          g.beginPath(); g.ellipse(812, 1313, 112, 62, -0.08, -2.2, -2.2 + TAU * 1.04 * draw); g.stroke(); g.restore();
          probeBox('glove-ring', 700, 1251, 924, 1375);
        }
        whiteDip(g, 1 - (t - (T.last0 + 0.35)) / 0.1);   // out of the white dip (final 4's review: sliding off took faces under the buttons; final 5's: a dissolve ghosted bodies)
      }
      g.restore();
    },
  });

  U.endcard();
  C.start();
})();
