// Reel 68, The Toast. A wedding at night in cut paper, seen through your camera: you're the photographer.
// Every shot is a pure function of t (seek-safe); the clock comes from the placed voice (film/words.js), so the picture
// follows the takes. Sides are the SCREEN's: the uncle faces us, so HIS right is the screen's LEFT (his flat mouth
// corner, his weak arm, the hand that drops the glass); his left hand (screen right) does the thumbs-up, the table, the wave.
(() => {
  const { scene, canvas, clamp, lerp, W, H } = C;
  const K = window.KIT, U = window.UI, P = window.PAPER, PE = window.PEOPLE, S = window.SETS, CA = PE.CAST;
  const { ramp, sm, mj, settle, keys } = P;
  C.fonts = ['700 condensed 100px Bahn', '700 40px Mono', '400 30px Mono'];

  // ---------------------------------------------------------------- the clock, from the placed voice
  const ps = (id) => K.pStart(id), pe = (id) => K.pEnd(id), wt = (id, i) => K.wordT(id, i);
  const nw = (id) => K.words(id).length;
  const T = {};
  T.n02 = ps('n02'); T.u01 = ps('u01'); T.u01e = pe('u01'); T.g01 = ps('g01'); T.n04 = ps('n04'); T.n04e = pe('n04');
  T.n05 = ps('n05'); T.n06 = ps('n06'); T.n07 = ps('n07'); T.n08 = ps('n08'); T.n09a = ps('n09a'); T.n09b = ps('n09b');
  T.n09be = pe('n09b'); T.n10 = ps('n10'); T.n11 = ps('n11'); T.n12 = ps('n12'); T.end = C.bt('end');
  T.lapse = T.n02 - 0.15;                         // the photo gives way to the night
  T.faces = T.lapse + 0.9;                        // three faces, a second each
  T.tap = T.u01 - 1.35;                           // the fork on the glass, then he stands
  T.slip = T.u01e + 0.12;                         // his fingers go slack
  T.smash = T.slip + 0.42;                        // the glass hits the floor
  T.laugh = T.smash + 0.38;                       // a beat of silence, then the room
  T.pick = T.n04 - 0.1;
  T.twist = T.n05 - 0.05;
  T.room = T.n06 - 0.1;
  T.chair = T.n07 - 0.05;
  T.check = T.n08 - 0.1;
  T.taxi = T.n09a - 0.1;
  T.tail = T.n10 - 0.1;
  T.flick = T.n11 - 0.2;
  T.first = T.n12 - 0.1;
  window.T68 = T;

  // ---------------------------------------------------------------- helpers
  let OX = 0;                                            // a whole-frame shift (the flick back slides photos)
  function camAt(g, cx, cy, s) { g.setTransform(s, 0, 0, s, W / 2 - s * cx + OX, H / 2 - s * cy); }
  // a speaking mouth: open on each word of a placed line
  function talk(t, pid, amt = 0.7) {
    for (const w of K.words(pid)) if (t >= w.t0 && t < w.t1) {
      const u = (t - w.t0) / (w.t1 - w.t0), syl = Math.max(1, Math.round((w.t1 - w.t0) / 0.18));
      return amt * Math.abs(Math.sin(u * Math.PI * syl)) * (0.6 + 0.4 * Math.sin(u * 7));
    }
    return 0;
  }
  // the uncle's face: his left side (screen right) smiles fully; his right side (screen left) doesn't lift.
  // drop: 0 at 7:02 (small, findable), 1 by the toast (plain)
  function uncleFace(smile, drop, x = {}) {
    return {
      mouthR: smile, mouthL: lerp(0.04, -0.25, drop) * Math.max(0.2, smile),
      cheekR: smile * 0.95, cheekL: smile * lerp(0.14, 0.0, drop),
      eyesR: 1 - 0.24 * smile, eyesL: lerp(1.0, 0.84, drop),
      browL: -0.1 * drop, browR: 0.15 * smile, teeth: smile > 0.5, ...x,
    };
  }
  const HANKY = (h) => { P.blob(h, 26, 2, 26, 21, 0.5, 7, 0.16); P.paint(h, '#fbf6ec', { lift: 2.5, edge: 0.5 }); P.blob(h, 34, -8, 12, 9, 0.2, 8, 0.2); P.paint(h, '#f1e9dd', { lift: 1, edge: 0.3 }); };
  const flashK = (t, t0) => (t >= t0 ? Math.exp(-(t - t0) * 16) : 0);
  // the shutter's afterglow on frame 0: warm light at the frame's edges only, the middle untouched
  function edgeGlow(g, k) {
    if (k < 0.02) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const gr = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.75);
    gr.addColorStop(0, 'rgba(255, 246, 230, 0)'); gr.addColorStop(1, `rgba(255, 246, 230, ${0.45 * k})`);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  function flash(g, k) { if (k < 0.01) return; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255, 252, 244, ${0.85 * k})`; g.fillRect(0, 0, W, H); }
  function softly(g, px, fn) { g.save(); g.filter = `blur(${px}px)`; fn(); g.restore(); }
  // built once, used every frame: static layers as bitmaps (deterministic: their content never depends on t)
  const CACHE = {};
  function cached(key, w, h, draw) {
    if (!CACHE[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); CACHE[key] = c; }
    return CACHE[key];
  }
  // a soft layer: drawn sharp into a scratch canvas, then blurred onto the frame in one pass
  let SCR = null;
  function soft(g, px, fn) {
    if (!SCR) { SCR = document.createElement('canvas'); SCR.width = W; SCR.height = H; }
    const x = SCR.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    x.setTransform(g.getTransform()); fn(x);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${px}px)`; g.drawImage(SCR, 0, 0); g.restore();
  }
  // the hall, sharp or blurred, lit or dim: world x -260..1340, y 0..1920, drawn at camera scale 1
  function hallImg(blur = 0, lit = 1) {
    return cached(`hall-${blur}-${lit}`, 1600, 1920, (x) => {
      x.setTransform(1, 0, 0, 1, 260, 0);
      const draw = (y) => hall(y, 3.0, { warm: lit ? 0.5 : 0, on: lit });
      if (!blur) { draw(x); if (!lit) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = 'rgba(6, 6, 22, 0.45)'; x.fillRect(0, 0, 1600, 1920); } return; }
      const c = document.createElement('canvas'); c.width = 1600; c.height = 1920; const y = c.getContext('2d');
      y.setTransform(1, 0, 0, 1, 260, 0); draw(y);
      x.setTransform(1, 0, 0, 1, 0, 0); x.filter = `blur(${blur}px)`; x.drawImage(c, 0, 0);
    });
  }
  function hallBG(g, blur = 0, lit = 1, a = 1) {           // at the current camera transform
    g.save(); g.globalAlpha *= a; g.drawImage(hallImg(blur, lit), -260, 0); g.restore();
  }
  // the first photo, pre-rendered at 2.7x so the last push-in stays sharp
  const PK = 2.7;
  function photoImg() {
    return cached('photo', Math.round(W * PK), Math.round(H * PK), (x) => { x.setTransform(PK, 0, 0, PK, 0, 0); photo(x, 0); });
  }
  function photoBG(g) { g.save(); g.drawImage(photoImg(), 0, 0, W, H); g.restore(); }
  function stamp(t) {                                    // the camera's clock: 7:02 → 10:41 during the lapse
    if (t < T.lapse) return '7:02 PM';
    const u = sm(t, T.lapse, T.lapse + 0.85), m = Math.round(lerp(7 * 60 + 2, 10 * 60 + 41, u));
    return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} PM`;
  }

  // ---------------------------------------------------------------- the first photo (frame 0, and the last picture)
  const PHOTO = {
    back: [['cousin', 160, 800, 1.5], ['bride', 390, 790, 1.5], ['groom', 622, 784, 1.52], ['mum', 852, 800, 1.5]],
    grandpa: [300, 1350, 1.85], uncle: [640, 1205, 2.1],
  };
  function photo(g, t, o = {}) {
    const k = o.live ?? 0;                                   // 0: the still; >0: the people breathe (the lapse)
    S.wall(g, -200, -200, 1480, 2400);
    S.flowerWall(g, -40, 250, 1160, 1500, 7);
    S.lights(g, t, -40, 290, 1120, 300, 60, 22, 3, { r: 6 });
    // back row: everyone grinning for the camera
    for (const [who, x, y, s] of PHOTO.back) {
      const L = P.life(t * k, CA[who].seed);
      PE.draw(g, CA[who], x, y + L.breath * 2 * k, s, { face: { mouthL: 0.85, mouthR: 0.85, cheekL: 0.8, cheekR: 0.8, teeth: true, open: 0.12, eyes: 0.82 },
        L: { x: -70, y: 210, pose: 'fist', out: -1 }, R: { x: 70, y: 210, pose: 'fist', out: 1 } });
    }
    // the uncle, leaning in at the front: a thumbs-up with his LEFT hand (screen right); his right arm behind Grandpa
    const [ux, uy, us] = PHOTO.uncle;
    PE.draw(g, CA.uncle, ux, uy, us, { lean: -0.03, head: { tilt: -0.04 }, face: uncleFace(1, 0, { open: 0.25 }),
      L: null, R: { x: 60, y: 118, pose: 'thumb', out: 1, size: 1.2 } });
    // Grandpa, seated in front, beaming
    const [gx, gy, gs] = PHOTO.grandpa;
    PE.draw(g, CA.grandpa, gx, gy, gs, { face: { mouthL: 0.7, mouthR: 0.7, cheekL: 0.7, cheekR: 0.7, teeth: true, open: 0.1, eyes: 0.75 },
      L: { x: -40, y: 230, pose: 'fist', out: -1 }, R: { x: 50, y: 230, pose: 'fist', out: 1 } });
  }

  // ---------------------------------------------------------------- the hall behind people, at night
  function hall(g, t, o = {}) {
    S.wall(g, -400, -400, 1900, 2800, o.warm ?? 0.5);
    S.drapes(g, -300, 1400, 250, 90, 3);
    S.lights(g, t, -300, 300, 600, 330, 90, 14, 5, { r: 5, on: o.on });
    S.lights(g, t, 480, 340, 1400, 300, 100, 14, 6, { r: 5, on: o.on });
    S.lights(g, t, -300, 520, 1400, 540, 160, 26, 7, { r: 4.5, on: o.on });
    for (const x of [-120, 140, 400, 660, 920, 1180]) S.garland(g, x, 300, 300 + (x % 3) * 40, 9 + x, 1);
    // the floor and far tables
    g.fillStyle = '#4b3548'; g.fillRect(-400, 1180, 1900, 1400);
    for (const [x, y, w] of [[60, 1160, 300], [540, 1140, 280], [990, 1160, 300]]) S.table(g, x, y, w, 30 + x, true);
  }
  // guests in the background: soft, dim, small, at their tables (no lookalikes near anyone who matters)
  function crowd(g, t, o = {}) {
    const people = o.people || [['aunty', 120, 1020, 0.6], ['boy1', 330, 1000, 0.58], ['aunty2', 760, 1010, 0.6], ['boy2', 960, 1000, 0.58]];
    for (const [who, x, y, s] of people) {
      const L = P.life(t, CA[who].seed), laugh = o.laugh ? clamp(o.laugh) : 0;
      PE.draw(g, CA[who], x, y + L.breath * 3 - laugh * 6 * Math.abs(Math.sin(t * 9 + x)), s, {
        head: { tilt: L.sway * 0.06 - laugh * 0.12 }, face: { mouthL: 0.3 + 0.6 * laugh, mouthR: 0.3 + 0.6 * laugh, open: laugh * 0.7, teeth: laugh > 0.3, cheekL: laugh, cheekR: laugh, eyes: 1 - 0.5 * laugh } });
    }
  }

  // the floor under the tables: a patterned carpet, the cloth's edge at the top
  function floor(g) {
    g.fillStyle = '#3d2a3f'; g.fillRect(-200, -200, 1500, 2400);
    g.strokeStyle = 'rgba(230, 190, 140, 0.10)'; g.lineWidth = 6;
    for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(i * 140, 0); g.lineTo(i * 140 + 900, 1920); g.stroke(); g.beginPath(); g.moveTo(i * 140 + 900, 0); g.lineTo(i * 140, 1920); g.stroke(); }
    const gr = g.createRadialGradient(540, 1200, 50, 540, 1200, 900); gr.addColorStop(0, 'rgba(255, 200, 140, 0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)');
    g.fillStyle = gr; g.fillRect(-200, -200, 1500, 2400);
    g.beginPath(); g.moveTo(-100, 0); g.lineTo(1180, 0); g.lineTo(1180, 380); g.quadraticCurveTo(540, 470, -100, 380); g.closePath();
    P.paint(g, '#ebe3d6', { lift: 8, edge: 0.5, seed: 15 });
  }
  // a guest laughing hard: head back, eyes shut, mouth wide, a bounce; o: { point (at the uncle), belly, clap }
  function laughing(g, t, who, x, y, s, k, o = {}) {
    const ph = CA[who].seed, b = Math.abs(Math.sin(t * 8 + ph)) * k;
    const R = o.point ? { x: (540 - x) / s * 0.35 + 60, y: -40, pose: 'point', out: 1, a: x < 540 ? -0.2 : Math.PI + 0.2 }
      : o.belly ? { x: 40, y: 170, pose: 'open', out: 1, a: Math.PI * 0.9 } : o.clap ? { x: 30 + 14 * Math.sin(t * 14), y: 40, pose: 'open', out: 1, a: -2.4 } : undefined;
    const L = o.clap ? { x: -30 - 14 * Math.sin(t * 14), y: 40, pose: 'open', out: -1, a: -0.7 } : o.belly ? { x: -40, y: 180, pose: 'open', out: -1, a: 0.2 } : undefined;
    PE.draw(g, CA[who], x, y - 10 * b, s, { lean: (x < 540 ? -0.05 : 0.05) * k, head: { tilt: -0.2 * k + 0.05 * Math.sin(t * 8 + ph), dy: -4 * b },
      face: { mouthL: 0.3 + 0.7 * k, mouthR: 0.3 + 0.7 * k, open: 0.15 + 0.6 * k * (0.7 + 0.3 * Math.sin(t * 11 + ph)), teeth: true, cheekL: k, cheekR: k, eyes: 1 - 0.75 * k, browL: 0.3 * k, browR: 0.3 * k },
      L, R });
  }

  // ---------------------------------------------------------------- shots
  // S1 (and S13): the first photo, in your camera's screen; a slow push in at the end
  function shotPhoto(g, t, push = 0) {
    const ux = PHOTO.uncle[0], uy = PHOTO.uncle[1] + (-70 + 36) * PHOTO.uncle[2];
    const s = lerp(1, 2.7, push), cx = lerp(540, ux - 8 - 50, push), cy = lerp(960, uy - 40 - 22, push);   // aimed left of and above his face: the thumbs-up leaves the frame whole, never one lone digit
    camAt(g, cx, cy, s);
    photoBG(g);
    g.setTransform(1, 0, 0, 1, 0, 0);
    S.lcd(g, { stamp: '7:02 PM' });
  }
  // the end: the check's SMILE ring closes round his mouth in the first photo, on "smile", and rides the push-in
  function smileRing(g, t, push) {
    const w = wt('n12', 5), k = ramp(t, w - 0.12, w + 0.35); if (k <= 0) return;
    const ux = PHOTO.uncle[0], uy = PHOTO.uncle[1] + (-70 + 36) * PHOTO.uncle[2];
    const s = lerp(1, 2.7, push), cx = lerp(540, ux - 8 - 50, push), cy = lerp(960, uy - 40 - 22, push);
    const x = W / 2 + s * (ux - 26 - cx), y = H / 2 + s * (uy + 4 - cy), r = 64 * s;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.lineCap = 'round';
    const a1 = -Math.PI / 2 + Math.PI * 2 * sm(k, 0, 1);
    g.strokeStyle = 'rgba(25, 18, 40, 0.55)'; g.lineWidth = 16; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, a1); g.stroke();
    g.strokeStyle = 'rgba(255, 240, 200, 0.95)'; g.lineWidth = 9; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, a1); g.stroke();
    g.restore();
  }
  // S2: the night runs on; then three faces through your lens, a second each
  function shotNight(g, t) {
    const lapse = ramp(t, T.lapse, T.lapse + 0.85);
    if (t < T.faces) {
      // the hall, wide, the lights coming up; dancers moving fast; far back at the buffet, small and soft, the thief
      camAt(g, 540, 960, 1);
      hallBG(g, 0, 0); hallBG(g, 0, 1, lapse);                                 // the lights come up
      soft(g, 2.5, (g) => {
        PE.draw(g, CA.thief, 830, 1060, 0.34, { face: { mouthL: 0.3, mouthR: 0.3 }, L: { x: -40, y: 150, pose: 'fist' }, R: { x: 70, y: 120, pose: 'open' } });
        g.fillStyle = '#eee4d6'; g.fillRect(760, 1110, 160, 14);                 // the buffet's edge, his plate
      });
      const dt = t * 9;
      for (let i = 0; i < 5; i++) {                                              // dancers whirling (the time-lapse)
        const who = ['partner', 'cousin', 'boy1', 'aunty', 'boy2'][i];
        PE.draw(g, CA[who], 220 + i * 150 + 30 * Math.sin(dt + i * 2), 1290 + 10 * Math.sin(dt * 2 + i), 0.55, {
          lean: 0.15 * Math.sin(dt + i), head: { tilt: 0.1 * Math.sin(dt * 1.3 + i) }, face: { mouthL: 0.7, mouthR: 0.7, open: 0.4, teeth: true, cheekL: 0.7, cheekR: 0.7 },
          L: { x: -90 - 40 * Math.sin(dt + i), y: -60 + 40 * Math.cos(dt + i), pose: 'open' }, R: { x: 90 + 40 * Math.sin(dt + i), y: -60 - 40 * Math.cos(dt + i), pose: 'open' } });
      }
      g.setTransform(1, 0, 0, 1, 0, 0); S.lcd(g, { stamp: stamp(t) });
      // the photo gives way: a quick wipe from the still to the live room
      if (t < T.lapse + 0.25) { const u = sm(t, T.lapse, T.lapse + 0.25); g.save(); g.beginPath(); g.rect(W * u, 0, W, H); g.clip(); camAt(g, 540, 960, 1); photoBG(g); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); S.lcd(g, { stamp: '7:02 PM' }); }
      return;
    }
    const per = (T.tap - T.faces) / 3, i = Math.min(2, Math.floor((t - T.faces) / per)), lt = t - (T.faces + i * per), whip = 1 - sm(lt, 0, 0.18);
    camAt(g, 540 + 120 * whip, 960, 1);
    hallBG(g, 7);
    if (i === 0) {                                     // Grandpa nodding off: his head drops, jerks up, drops again
      const cyc = (lt * 1.25) % 1, nod = cyc < 0.7 ? sm(cyc, 0, 0.7) * 0.9 : 0.9 * (1 - sm(cyc, 0.7, 0.8));
      PE.draw(g, CA.grandpa, 540, 1180, 2.4, { head: { nod }, face: { mouthL: 0.05, mouthR: 0.05, open: 0.15 * nod, eyes: 1 - nod },
        L: { x: -60, y: 260, pose: 'fist' }, R: { x: 60, y: 260, pose: 'fist' } });
    } else if (i === 1) {                              // the bride's mum crying, dabbing both eyes with a hanky
      const dab = 0.5 + 0.5 * Math.sin(lt * 7);
      PE.draw(g, CA.mum, 540, 1180, 2.4, { head: { tilt: 0.05 }, face: { mouthL: 0.3, mouthR: 0.3, browL: 0.5, browR: 0.5, tears: 1, eyes: 0.55 },
        Rfront: true, R: { x: 16 + 3 * dab, y: -24 + 4 * dab, pose: 'fist', out: 1, a: -Math.PI / 2 - 0.55, holdFront: HANKY },
        L: { x: -70, y: 240, pose: 'fist' } });
    } else {                                           // the cousin gripping a chair back, swaying
      const sw = Math.sin(lt * 4.2) * 0.07;
      S.chair(g, 250, 1830, 2.0, 12);                    // the chair's back beside her; her hand grips its top
      PE.draw(g, CA.cousin, 600, 1170, 2.3, { lean: sw, head: { tilt: sw * 1.5 }, face: { mouthL: 0.15, mouthR: 0.15, open: 0.25, eyes: 0.7, lookX: Math.sin(lt * 3) },
        L: { x: (250 - 600) / 2.3, y: (1830 - 330 - 1170) / 2.3 - 10 * sw, pose: 'flat', out: -1, a: 0.2 }, R: { x: 110, y: 230, pose: 'fist', out: 1 } });
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    S.lcd(g, { stamp: '10:41 PM', box: [360, 790, 360, 420], boxA: sm(lt, 0.05, 0.25) });
  }
  // the uncle at his table, medium shot through your lens. o: { up (0 seated → 1 standing), glassUp, talk, laugh,
  // slack (0..1 fingers open), glassGone, sway, tableHand }
  function uncleAtTable(g, t, o) {
    const X = 540, Y = lerp(1250, 1130, o.up ?? 1), s = 2.0;
    const L0 = P.life(t, 11), sway = o.sway ?? 0;
    const lean = 0.05 * Math.sin(t * 2.6) * sway - 0.02;
    // his right arm (screen left): the glass raised to the toast
    const gu = o.glassUp ?? 1, hx = lerp(-120, -150, gu), hy = lerp(150, -40, gu);
    const HA = -Math.PI / 2 - 0.25;                     // the glass hand's angle; the glass itself stays upright
    const glassFn = o.glassGone ? null : (h) => { h.save(); h.rotate(-HA); S.glass(h, 4, 44 + 46 * (o.slide || 0), 0.95, { rot: -0.25 * (o.slide || 0) }); h.restore(); };
    const right = { x: hx, y: hy, pose: (o.slack ?? 0) > 0 ? 'slack' : 'fist', k: o.slack, out: -1, a: HA, hold: glassFn };
    // his left hand (screen right): a fork tapping the glass (o.fork 0..1), then down by his side, or flat on the table
    const fk = o.fork || 0, tapK = Math.abs(Math.sin(fk * Math.PI * 3));
    const left = fk > 0 && fk < 1 ? { x: hx + 70 - 14 * tapK, y: hy + 10, pose: 'fist', out: 1, a: Math.PI + 0.3,
        holdFront: (h) => { h.save(); h.rotate(-(Math.PI + 0.3)); h.strokeStyle = '#d6dbe2'; h.lineWidth = 5; h.lineCap = 'round'; h.beginPath(); h.moveTo(0, 0); h.lineTo(-46, -8); h.stroke(); h.restore(); } }
      : o.tableHand ? { x: 150, y: 240, pose: 'flat', out: 1, a: 0.1 } : { x: 120, y: 120, pose: 'fist', out: 1 };
    const laugh = o.laugh ?? 0;
    PE.draw(g, CA.uncle, X, Y + L0.breath * 3 - laugh * 8 * Math.abs(Math.sin(t * 8)), s, {
      lean, head: { tilt: -0.05 + 0.08 * Math.sin(t * 2.2) * sway - 0.1 * laugh },
      face: uncleFace(lerp(0.75, 1, laugh), 1, { open: Math.max(o.talk || 0, laugh * 0.6), eyesL: 0.8 - 0.15 * sway, eyesR: 0.74 - 0.12 * sway }),
      L: right, R: left });
    S.table(g, 540, 1560, 980, 33, false);
    S.jug(g, 230, 1560, 1.1);
  }
  // S3: the fork on the glass, he stands, the toast
  function shotToast(g, t) {
    camAt(g, 540, 960, 1);
    hallBG(g, 6); soft(g, 5, (g) => crowd(g, t));
    const up = sm(t, T.tap + 0.7, T.tap + 1.3);
    uncleAtTable(g, t, { up, glassUp: sm(t, T.tap + 0.9, T.tap + 1.5), talk: talk(t, 'u01', 0.75), sway: sm(t, T.u01, T.u01 + 0.6),
      laugh: 0.6 * sm(t, T.u01e - 0.1, T.u01e + 0.2), fork: ramp(t, T.tap, T.tap + 0.7) });
    g.setTransform(1, 0, 0, 1, 0, 0);
    S.lcd(g, { stamp: '10:41 PM', box: [360, 770, 360, 440], boxA: 1 });
  }
  // S4: the glass slips from slack fingers and falls; the floor: it shatters; a beat of silence; the room roars
  function shotSmash(g, t) {
    if (t < T.smash - 0.1) {
      camAt(g, 540, 960, 1);
      hallBG(g, 6); soft(g, 5, (g) => crowd(g, t));
      const sl = sm(t, T.slip, T.slip + 0.2), gone = t > T.slip + 0.2;
      uncleAtTable(g, t, { up: 1, glassUp: 1, slack: sl, glassGone: gone, sway: 1, laugh: 0.3 * (1 - sl), slide: sm(t, T.slip + 0.05, T.slip + 0.2) });
      if (gone) {                                       // the glass falls past the table's edge
        const ft = t - (T.slip + 0.2), gx = 540 - 150 * 2 + 8 - 30 * ft, gy = 1130 - 80 + 52 + 2600 * ft * ft;
        S.glass(g, gx, gy, 1.9, { rot: -ft * 3.0 });
      }
      g.setTransform(1, 0, 0, 1, 0, 0); S.lcd(g, { stamp: '10:41 PM' });
      return;
    }
    if (t < T.laugh) {                                  // the floor: the glass drops in and shatters; the room holds its breath
      camAt(g, 540, 960, 1);
      floor(g);
      if (t < T.smash) { const ft = (t - (T.smash - 0.1)) / 0.1; S.glass(g, 520, lerp(700, 1180, ft * ft), 2.2, { rot: -0.5 - ft * 0.4 }); }
      else S.shards(g, 540, 1200, clamp((t - T.smash) / 0.12), 2.6);
      g.setTransform(1, 0, 0, 1, 0, 0); S.lcd(g, { stamp: '10:41 PM' });
      return;
    }
    // the room laughing; the uncle in the middle laughs too, his left hand on the table, his right hanging
    const lk = sm(t, T.laugh, T.laugh + 0.2);
    camAt(g, 540, 960, 1);
    hallBG(g, 4);
    laughing(g, t, 'boy1', 250, 1000, 1.0, lk, { point: true });
    laughing(g, t, 'boy2', 765, 990, 1.0, lk, {});
    laughing(g, t, 'aunty', 120, 1150, 1.25, lk, { belly: true });
    laughing(g, t, 'aunty2', 858, 1160, 1.25, lk, { clap: true });          // her face inside x 950
    PE.draw(g, CA.uncle, 540, 1180 - 6 * Math.abs(Math.sin(t * 8)), 1.55, { lean: 0.04 * Math.sin(t * 3), head: { tilt: -0.14 },
      face: uncleFace(1, 1, { open: 0.5 + 0.2 * Math.abs(Math.sin(t * 9)), eyesR: 0.35, eyesL: 0.7 }),
      L: { x: -92, y: 250, pose: 'slack', k: 1, out: -1 }, R: { x: 175, y: 250, pose: 'flat', out: 1, a: 0.2 } });
    S.table(g, 560, 1520, 1300, 33, false);                                  // wide enough to hide both women's hems
    S.jug(g, 300, 1520, 0.9);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const wq = wt('g01', 1);                                                  // the guest's shout, as a quote, on "drunk"
    S.tag(g, '"UNCLE\'S DRUNK AGAIN!"', 540, 470, 70, { k: sm(t, wq - 0.1, wq + 0.3), seed: 81, rot: -0.02, bg: '#fdf0c4' });
    S.lcd(g, { stamp: '10:41 PM' });
  }
  const CELLS = [['grandpa', 'GRANDPA', 88, 330], ['mum', "BRIDE'S MUM", 522, 330], ['cousin', 'COUSIN', 88, 900], ['uncle', 'UNCLE', 522, 900]];
  const CW = 410, CH = 540;
  // a print: a rectangle whose edges wobble a hair, like a photo cut by hand
  function printPath(g, x, y, w, h, seed) {
    const r = C.mulberry32(seed * 13 + 1), j = () => (r() - 0.5) * 3;
    g.beginPath(); g.moveTo(x + j(), y + j()); g.lineTo(x + w + j(), y + j()); g.lineTo(x + w + j(), y + h + j()); g.lineTo(x + j(), y + h + j()); g.closePath();
  }
  function cellFace(g, t, who, cx, cy, k = 1) {
    const s = 2.4, x = cx + CW / 2, y = cy + CH * 0.87;
    if (who === 'grandpa') { const cyc = (t * 1.25) % 1, nod = cyc < 0.7 ? sm(cyc, 0, 0.7) * 0.8 : 0.8 * (1 - sm(cyc, 0.7, 0.8)); PE.draw(g, CA.grandpa, x, y, s, { head: { nod }, face: { mouthL: 0.05, mouthR: 0.05, eyes: 1 - nod }, L: null, R: null }); }
    if (who === 'mum') { const d = 0.5 + 0.5 * Math.sin(t * 7); PE.draw(g, CA.mum, x, y, s, { face: { mouthL: 0.3, mouthR: 0.3, browL: 0.5, browR: 0.5, tears: 1, eyes: 0.55 }, L: null, Rfront: true, R: { x: 16 + 3 * d, y: -24 + 4 * d, pose: 'fist', out: 1, a: -Math.PI / 2 - 0.55, holdFront: HANKY } }); }
    if (who === 'cousin') { const sw = Math.sin(t * 4.2) * 0.07; PE.draw(g, CA.cousin, x, y, s, { lean: sw, head: { tilt: sw * 1.5 }, face: { mouthL: 0.15, mouthR: 0.15, open: 0.25, eyes: 0.7, lookX: Math.sin(t * 3) }, L: null, R: null }); }
    if (who === 'uncle') PE.draw(g, CA.uncle, x, y, s * 0.95, { head: { tilt: -0.08 }, face: uncleFace(1, 1, { open: 0.5 + 0.15 * Math.sin(t * 15) }), L: null, R: null });
  }
  function grid(g, t, o = {}) {
    const fall = o.fall || 0;
    CELLS.forEach(([who, label, cx, cy], i) => {
      const gone = who === 'uncle' ? 0 : fall, dy = 1400 * gone * gone, rot = (i % 2 ? 0.4 : -0.4) * gone;
      if (gone >= 1) return;
      g.save(); g.translate(cx + CW / 2, cy + CH / 2 + dy); g.rotate(rot); g.translate(-(cx + CW / 2), -(cy + CH / 2));
      printPath(g, cx, cy, CW, CH, 80 + i); P.paint(g, '#fbf6ec', { lift: 6, edge: 0.6 });
      g.save(); g.beginPath(); g.rect(cx + 14, cy + 14, CW - 28, CH - 28); g.clip();
      g.fillStyle = '#2b2b5a'; g.fillRect(cx, cy, CW, CH);
      S.lights(g, t, cx - 20, cy + 60, cx + CW + 20, cy + 70, 40, 7, 40 + i, { r: 4 });
      cellFace(g, t, who, cx, cy);
      g.restore();
      S.tag(g, label, cx + CW / 2, cy + CH - 8, 54, { seed: 90 + i, rot: (i % 2 ? 0.02 : -0.02) });
      g.restore();
    });
  }
  function bulbRing(g, t, o = {}) {
    // 26 bulbs round the grid; they go out one by one from the question to the answer (the last at the twist)
    const x0 = 66, y0 = 304, x1 = 954, y1 = 1474, n = 26, per = 2 * (x1 - x0 + y1 - y0);
    const left = o.left ?? 1;
    for (let i = 0; i < n; i++) {
      let d = (i / n) * per, x, y;
      if (d < x1 - x0) { x = x0 + d; y = y0; } else if ((d -= x1 - x0) < y1 - y0) { x = x1; y = y0 + d; } else if ((d -= y1 - y0) < x1 - x0) { x = x1 - d; y = y1; } else { d -= x1 - x0; x = x0; y = y1 - d; }
      const lit = i / n < left ? 1 : 0;
      g.fillStyle = lit ? '#fff0cc' : '#5b4c44'; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
      if (lit) P.glow(g, x, y, 60, 'rgba(255, 196, 120, 0.45)', 1);
    }
  }
  function shotPick(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#191a3a'; g.fillRect(0, 0, W, H);
    grid(g, t);
    const left = 1 - ramp(t, T.n04, T.twist);
    bulbRing(g, t, { left });
  }
  // S6: the twist: the others fall away; then the room: whisky waved off, the lemonade jug, NOT A DROP
  function shotTwist(g, t) {
    const u = sm(t, T.twist, T.twist + 0.55);
    if (t < T.twist + 0.9) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#191a3a'; g.fillRect(0, 0, W, H);
      const grow = sm(t, T.twist + 0.35, T.twist + 0.9), cx = 522, cy = 900;
      g.save(); g.translate(lerp(0, 540 - (cx + CW / 2), grow), lerp(0, 960 - (cy + CH / 2), grow));
      const sc = lerp(1, 1.6, grow); g.translate(cx + CW / 2, cy + CH / 2); g.scale(sc, sc); g.translate(-(cx + CW / 2), -(cy + CH / 2));
      grid(g, t, { fall: u });
      g.restore();
      return;
    }
    camAt(g, 600, 960, 1);                                                    // 60 px right: the waiter's face inside x 950
    hallBG(g, 5); soft(g, 4, (g) => crowd(g, t, { laugh: 1 }));
    // the waiter comes in from the screen's right with a tray of whisky; the uncle's raised hand and his shaking head say no
    const t0 = T.twist + 0.9, wv = sm(t, t0, t0 + 0.55);
    const wave = Math.sin((t - t0) * 11) * sm(t, t0 + 0.45, t0 + 0.65) * (1 - sm(t, t0 + 1.35, t0 + 1.55));
    const wx = lerp(1320, 900, wv), wy = 1080;
    PE.draw(g, CA.waiter, wx, wy, 1.55, { face: { mouthL: 0.25, mouthR: 0.25, browL: 0.35, browR: 0.35 },
      L: { x: -118, y: -26, pose: 'flat', out: -1, a: -0.15 }, R: { x: 60, y: 230, pose: 'fist' } });
    S.tray(g, wx - 205, wy - 52, 1.45);
    PE.draw(g, CA.uncle, 450, 1150, 1.75, { head: { tilt: -0.06 + 0.04 * wave }, face: uncleFace(1, 1, { open: 0.45, browR: 0.3 }),
      L: { x: -90, y: 250, pose: 'slack', k: 1, out: -1 },
      Rfront: true,                                                           // "no thanks": his hand raised flat in front of his own chest (the waiter is too close for an arm held out)
      R: { x: 45 + 8 * wave, y: 45, pose: 'open', out: 1, a: -1.57 + 0.12 * wave } });
    S.table(g, 470, 1560, 1400, 33, false);                                   // wide enough to run off both edges
    S.jug(g, 250, 1560, 1.35);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const wd = wt('n05', Math.min(nw('n05') - 3, 8));
    S.tag(g, 'NOT A DROP', 540, 420, 96, { k: sm(t, wd - 0.15, wd + 0.25), seed: 71 });
  }
  // S7: the room laughing: Grandpa awake, the bride's mum through happy tears, the cousin twirled away
  function shotRoom(g, t) {
    const lt = t - T.room;
    camAt(g, 540, 1150, 1.2);
    g.fillStyle = '#4b3548'; g.fillRect(-400, 1700, 2200, 900);              // the floor runs on past the hall picture's foot
    hallBG(g, 4);
    laughing(g, t, 'grandpa', 265, 1120, 1.75, 1, { belly: true });           // where the 40 px reframe leaves his face whole
    PE.draw(g, CA.mum, 560, 1150, 1.8, { head: { tilt: 0.1 }, face: { mouthL: 1, mouthR: 1, cheekL: 1, cheekR: 1, open: 0.45 + 0.15 * Math.sin(t * 13), teeth: true, tears: 0.9, eyes: 0.35, browL: 0.4, browR: 0.4 },
      Rfront: true, R: { x: 22, y: -22, pose: 'fist', out: 1, a: -Math.PI / 2 - 0.55, holdFront: HANKY }, L: { x: -60, y: 240 } });
    // the cousin twirling on her own, one hand up over her head, laughing: dizzy because she's been spinning
    const sp = lt * 6.5, c = Math.cos(sp), cx2 = 750 - 12 * c;
    PE.draw(g, CA.cousin, cx2, 1230, 1.3, { lean: 0.16 * Math.sin(sp), head: { tilt: 0.2 * Math.sin(sp + 0.5) },
      face: { mouthL: 1, mouthR: 1, open: 0.5, teeth: true, cheekL: 1, cheekR: 1, eyes: 0.45 },
      L: { x: -40, y: 170, pose: 'open', out: -1, a: 0.3 }, R: { x: 30 + 10 * Math.sin(sp), y: -175, pose: 'open', out: 1, a: -1.7 } });
    S.table(g, 540, 1600, 1500, 44, false);                                  // a table in front: no hem floats over bare floor
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  // S8: he goes to sit, the chair isn't where he thinks, he lurches toward his weak side and catches himself on the
  // table with his left hand (screen right); his right arm hangs
  function shotChair(g, t) {
    const lt = t - T.chair;
    camAt(g, 540, 960, 1);
    hallBG(g, 6); soft(g, 5, (g) => crowd(g, t, { laugh: 0.6 }));
    const sh = K.kick(t, T.chair + 1.18, 14); g.translate(sh.x, sh.y);
    S.chair(g, 330, 1560, 1.9, 13);                     // the chair beside him: he aims for it and misses
    const down = sm(lt, 0.25, 0.95), drop = sm(lt, 0.9, 1.18), catchK = settle(t, T.chair + 1.15, 0.5, 1.3);
    const X = 600 - 120 * drop, Y = 1060 + 110 * down + 230 * drop - 70 * clamp(catchK) * drop;
    S.table(g, 900, 1500, 460, 34, false);
    PE.draw(g, CA.uncle, X, Y, 1.85, { lean: -0.28 * drop + 0.14 * catchK * drop, head: { tilt: 0.2 * drop - 0.08 * catchK }, legs: { aL: 0.12 * down + 0.2 * drop, aR: -0.08 * down },
      face: uncleFace(0.55, 1, { open: 0.25 + 0.2 * drop, eyesL: 0.9, eyesR: 0.75, browR: 0.45 * drop, browL: 0.1 }),
      L: { x: -64, y: 252, pose: 'slack', k: 1, out: -1 },
      R: { x: lerp(120, (900 - 170 - X) / 1.85, sm(lt, 0.85, 1.15)), y: lerp(210, (1470 - Y) / 1.85, sm(lt, 0.85, 1.15)), pose: 'flat', out: 1, a: 0.1 } });
    g.setTransform(1, 0, 0, 1, 0, 0); S.lcd(g, { stamp: '10:44 PM' });
  }
  function ringAt(g, x, y, r, k, label, lx, ly) {
    if (k <= 0) return;
    g.save(); g.lineCap = 'round';
    const a1 = -Math.PI / 2 + Math.PI * 2 * sm(k, 0, 1);
    g.strokeStyle = 'rgba(25, 18, 40, 0.55)'; g.lineWidth = 16;                   // a dark edge, so the ring reads on a pale sleeve too
    g.beginPath(); g.arc(x, y, r, -Math.PI / 2, a1); g.stroke();
    g.strokeStyle = 'rgba(255, 240, 200, 0.95)'; g.lineWidth = 9;
    g.beginPath(); g.arc(x, y, r, -Math.PI / 2, a1); g.stroke();
    g.restore();
    S.tag(g, label, lx, ly, 70, { k: clamp(k * 1.4), seed: 77 + label.length });
  }
  function shotCheck(g, t) {
    camAt(g, 540, 960, 1);
    hallBG(g, 7); soft(g, 6, (g) => crowd(g, t, { laugh: 0.4 }));
    const X = 540, Y = 1190, s = 2.2;
    const tryArms = sm(t, wt('n08', 7) - 0.1, wt('n08', 9) + 0.2);      // "lift both arms": the left goes up, the right barely
    PE.draw(g, CA.uncle, X, Y, s, { head: { tilt: 0.06 }, face: uncleFace(0.85, 1, { open: talk(t, 'n08', 0) + (t > wt('n08', 11) ? 0.25 * Math.abs(Math.sin(t * 9)) : 0), eyesR: 0.86 }),
      L: { x: lerp(-80, -110, tryArms), y: lerp(250, 200, tryArms), pose: 'slack', k: 1, out: -1 },
      R: { x: lerp(140, 138, tryArms), y: lerp(220, -150, tryArms), pose: 'open', out: 1, a: lerp(0.4, -1.6, tryArms) } });
    g.setTransform(1, 0, 0, 1, 0, 0);
    const mx = X + (-0.0) * s, my = Y + (-82 + 12 + 36) * s;
    ringAt(g, mx - 30, my, 112, ramp(t, wt('n08', 6) - 0.12, wt('n08', 6) + 0.35), 'SMILE', 300, 560);
    ringAt(g, 200, 1384, 72, ramp(t, wt('n08', 9) - 0.12, wt('n08', 9) + 0.35), 'ARMS', 350, 1282);   // the upper arm and elbow that won't lift (measured: shoulder ~(270, 1350), elbow ~(125, 1465))
    ringAt(g, mx - 30, my + 6, 150, ramp(t, wt('n08', 13) - 0.12, wt('n08', 13) + 0.35), 'SPEECH', 760, 560);
    S.lcd(g, { stamp: '10:44 PM' });
  }
  // S10: outside: two cousins steer him to a taxi; he waves with his left hand; the door shuts
  function shotTaxi(g, t) {
    const lt = t - T.taxi;
    camAt(g, 520, 1240, 1.18);
    S.nightSky(g, -200, -200, 1500, 2400);
    S.gate(g, t, 120, 1400, 1.15);
    S.road(g, -300, 1400, 1700, 900);
    const walk = sm(t, T.taxi, T.n09b + 0.6), door = 1 - sm(t, T.n09be - 0.45, T.n09be);
    S.taxi(g, 820, 1610, 1.05, { door: Math.max(door, 0.0) });
    // he goes round his cousin to the taxi's back door, off the frame's right edge, still waving; the cousins stay
    const go = sm(t, T.n09be - 2.0, T.n09be - 0.5);
    const uw = lerp(200, 560, walk), ux = uw + 600 * go;
    const stepW = Math.sin(lt * 7) * (1 - walk) * 0.32, stepU = Math.sin(lt * 7) * Math.min(1, (1 - walk) + Math.sin(Math.PI * go)) * 0.32;
    const waveUp = sm(go, 0.25, 0.6);
    PE.draw(g, CA.boy1, uw - 165, 1090, 1.0, { legs: { aL: stepW, aR: -stepW }, face: { mouthL: 0.35 + 0.05 * waveUp, mouthR: 0.35 + 0.05 * waveUp },
      R: { x: 150 + 18 * Math.sin(lt * 9) * waveUp, y: lerp(70, -70, waveUp), pose: waveUp > 0.5 ? 'wave' : 'open', out: 1, a: -1.4 * waveUp } });   // a wave that waves
    if (go < 1) PE.draw(g, CA.uncle, ux, 1060, 1.05, { lean: 0.06 * Math.sin(lt * 3), head: { tilt: 0.06 * Math.sin(lt * 2) }, legs: { aL: -stepU, aR: stepU },
      face: uncleFace(0.8, 1, { open: 0.3 }), L: { x: -70, y: 252, pose: 'slack', k: 1, out: -1 }, R: { x: 160 + 22 * Math.sin(lt * 9), y: -130, pose: 'wave', out: 1, a: -1.5 } });
    PE.draw(g, CA.boy2, uw + 165, 1100, 1.0, { legs: { aL: stepW, aR: -stepW }, face: { mouthL: 0.35, mouthR: 0.35 },
      L: { x: lerp(-150, -70, go), y: lerp(70, 210, go), pose: 'open', out: -1 } });
    // the one action the film teaches, for the eyes too (the user, 10 Dec, on HQ's call): on "ambulance", in the sky above the gate
    g.setTransform(1, 0, 0, 1, 0, 0);
    const wa = wt('n09b', 4);
    S.tag(g, 'NOT AN AMBULANCE', 600, 361, 74, { k: sm(t, wa - 0.15, wa + 0.25), seed: 64, rot: -0.02 });   // its drop-in stays inside y 269 too
  }
  // S11: the taxi's tail lights shrink down the dark road; the wedding glows behind you
  function shotTail(g, t) {
    const lt = t - T.tail, u = clamp(lt / Math.max(1, T.flick - T.tail));
    g.setTransform(1, 0, 0, 1, 0, 0);
    const HZ = 900;                                     // the horizon
    S.nightSky(g, 0, 0, W, HZ + 20);
    g.fillStyle = '#141626'; g.fillRect(0, HZ, W, H - HZ);                      // the dark fields either side
    for (let i = 0; i < 26; i++) { const r = C.mulberry32(300 + i), x = r() * W, y = HZ + 8 + r() * 30; g.fillStyle = 'rgba(30, 34, 54, 1)'; g.beginPath(); g.ellipse(x, y, 40 + r() * 70, 10 + r() * 12, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#262833'; g.beginPath(); g.moveTo(520, HZ); g.lineTo(560, HZ); g.lineTo(1500, H); g.lineTo(-420, H); g.closePath(); g.fill();   // the road
    g.fillStyle = 'rgba(240, 230, 200, 0.4)';
    for (let k = 0; k < 9; k++) { const v = Math.pow((k + 0.5) / 9, 2), y = lerp(HZ + 4, H, v), w = lerp(2, 26, v), h = lerp(3, 80, v); g.fillRect(540 - w / 2, y, w, h); }
    for (let k = 0; k < 6; k++) {                       // street lamps on the left, receding
      const v = Math.pow((k + 0.3) / 6, 1.8), x = lerp(500, -60, v), y = lerp(HZ, H + 200, v), hgt = lerp(18, 700, v);
      g.strokeStyle = '#3a3d4c'; g.lineWidth = lerp(1.5, 14, v); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - hgt); g.stroke();
      P.glow(g, x + lerp(2, 30, v), y - hgt, lerp(20, 260, v), 'rgba(255, 214, 150, 0.35)', 1);
    }
    // the taxi from behind, smaller and smaller toward the horizon
    const d = Math.pow(u, 0.65), s = lerp(1.0, 0.04, d), y = lerp(1560, HZ + 4, d);
    g.save(); g.translate(540, y); g.scale(s, s);
    // the back of a black-and-yellow taxi: the yellow cab sits on the black body (one car, not a halo over it)
    g.beginPath(); g.moveTo(-205, -150); g.lineTo(-150, -292); g.quadraticCurveTo(0, -306, 150, -292); g.lineTo(205, -150); g.closePath();
    P.paint(g, '#f2c230', { lift: 3, edge: 0.4, seed: 92 });
    g.beginPath(); g.moveTo(-160, -168); g.lineTo(-122, -270); g.quadraticCurveTo(0, -280, 122, -270); g.lineTo(160, -168); g.closePath();
    g.fillStyle = '#4b5570'; g.fill();
    g.fillStyle = '#16161b'; g.beginPath(); g.arc(-62, -204, 30, 0, Math.PI * 2); g.fill();          // him, slumped in the back on the left
    g.beginPath(); g.ellipse(-52, -170, 64, 22, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.arc(70, -226, 22, 0, Math.PI * 2); g.fill();                                     // the driver, upright on the right
    g.beginPath(); g.ellipse(70, -176, 46, 26, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.moveTo(-262, -150); g.lineTo(262, -150); g.quadraticCurveTo(272, -150, 270, -120); g.lineTo(262, -16); g.quadraticCurveTo(258, 0, 238, 0);
    g.lineTo(-238, 0); g.quadraticCurveTo(-258, 0, -262, -16); g.lineTo(-270, -120); g.quadraticCurveTo(-272, -150, -262, -150); g.closePath();
    P.paint(g, '#1f1f24', { lift: 4, edge: 0.3, seed: 91 });
    for (const sx of [-196, 196]) { g.fillStyle = '#ff3b30'; g.fillRect(sx - 30, -118, 60, 34); }
    g.restore();
    for (const sx of [-196, 196]) P.glow(g, 540 + sx * s, y - 101 * s, lerp(170, 30, d), 'rgba(255, 50, 40, 0.8)', 1);
    // the warm glow of the wedding behind you, at the bottom of the frame
    const gr = g.createLinearGradient(0, H, 0, H - 520); gr.addColorStop(0, 'rgba(255, 180, 110, 0.4)'); gr.addColorStop(1, 'rgba(255, 180, 110, 0)');
    g.fillStyle = gr; g.fillRect(0, H - 520, W, 520);
    // the number, for the eyes too (Saver 2006: 1.9 million a minute; the voice says "nearly two million"): on "two"
    const w2 = wt('n10', 8);
    S.tag(g, '1.9 MILLION BRAIN CELLS', 540, 430, 64, { k: sm(t, w2 - 0.15, w2 + 0.25), seed: 52, rot: -0.02, bg: '#ffe8ea', color: '#9c1730' });
    S.tag(g, 'EVERY MINUTE', 520, 522, 64, { k: sm(t, w2 + 0.25, w2 + 0.65), seed: 53, rot: 0.015 });
  }
  function photoDance(g, t) {
    camAt(g, 540, 960, 1); hallBG(g, 3);
    // 9:30: he leans on a cousin, who holds him up (the cousin's arm behind his back) and waves his free hand; both on their feet
    PE.draw(g, CA.boy2, 700, 1120, 1.6, { legs: { aL: 0.08, aR: -0.08 }, face: { mouthL: 0.8, mouthR: 0.8, teeth: true, open: 0.2, cheekL: 0.7, cheekR: 0.7 },
      L: { x: -231, y: 88, pose: 'open', out: -1 }, R: { x: 112, y: -118, pose: 'open', out: 1, a: -1.4 } });
    PE.draw(g, CA.uncle, 380, 1150, 1.7, { lean: 0.12, legs: { aL: 0.1, aR: -0.06 }, face: uncleFace(0.9, 0.6, { open: 0.3 }),
      L: { x: -80, y: 250, pose: 'fist', out: -1 } });
  }
  function photoDinner(g, t) {
    camAt(g, 540, 960, 1); hallBG(g, 3);
    PE.draw(g, CA.aunty, 800, 1130, 1.5, { face: { mouthL: 0.6, mouthR: 0.6, open: 0.2, cheekL: 0.5, cheekR: 0.5 } });
    PE.draw(g, CA.uncle, 400, 1120, 1.7, { face: uncleFace(0.7, 0.35, { open: 0.15 }), Rfront: true,
      L: { x: -110, y: 250, pose: 'flat', out: -1, a: 0.3 }, R: { x: 32, y: -16, pose: 'fist', out: 1, a: -2.2, holdFront: (h) => { h.fillStyle = '#e8c98a'; P.blob(h, 26, 0, 22, 16, 0.3, 5, 0.1); h.fill(); } } });
    S.table(g, 540, 1480, 1000, 35, false);
    g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(380, 1460, 150, 24, 0, 0, Math.PI * 2); g.fill();
  }
  function photoToast(g, t) { camAt(g, 540, 960, 1); hallBG(g, 6); soft(g, 5, (g) => crowd(g, 10.7)); uncleAtTable(g, 10.7, { up: 1, glassUp: 1, talk: 0.3, sway: 0.5 }); }
  // S12: your thumb flicks the camera back through the night
  function shotFlick(g, t) {
    const seq = [[photoToast, '10:41 PM'], [photoDance, '9:30 PM'], [photoDinner, '8:15 PM'], [(g2) => { camAt(g2, 540, 960, 1); photoBG(g2); }, '7:02 PM']];
    const dur = Math.max(2.4, T.first - T.flick), per = dur / 4.2;
    const x = (t - T.flick) / per, i = Math.min(3, Math.floor(x)), f = x - i, slide = i < 3 ? sm(f, 0.62, 0.98) : 0;
    // the current photo slides off to the right as the one before it comes in from the left
    OX = W * slide; seq[i][0](g, 7.0);
    if (slide > 0 && i < 3) { OX = -W + W * slide; seq[i + 1][0](g, 7.0); }
    OX = 0; g.setTransform(1, 0, 0, 1, 0, 0);
    S.lcd(g, { stamp: seq[slide > 0.5 && i < 3 ? i + 1 : i][1] });
  }

  // ---------------------------------------------------------------- the film
  scene({
    name: 'toast', from: 'hook', to: 'end',
    build(root, St) { St.g = canvas(root); },
    run(t, b, St) {
      const g = St.g; K.clear(g);
      if (t < T.lapse) { shotPhoto(g, t, 0); edgeGlow(g, Math.exp(-t * 9)); }
      else if (t < T.tap) shotNight(g, t);
      else if (t < T.slip) shotToast(g, t);
      else if (t < T.pick) shotSmash(g, t);
      else if (t < T.twist) shotPick(g, t);
      else if (t < T.room) shotTwist(g, t);
      else if (t < T.chair) shotRoom(g, t);
      else if (t < T.check) shotChair(g, t);
      else if (t < T.taxi) shotCheck(g, t);
      else if (t < T.tail) shotTaxi(g, t);
      else if (t < T.flick) shotTail(g, t);
      else if (t < T.first) shotFlick(g, t);
      else { const push = sm(t, T.first + 0.2, T.first + 3.2); shotPhoto(g, t, push); smileRing(g, t, push); }
      // frame 0's line: on the first photo only
      if (t < T.lapse) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        S.tag(g, 'SOMEONE HERE IS', 520, 340, 86, { seed: 41, rot: -0.025 });
        S.tag(g, 'HAVING A STROKE', 540, 448, 86, { seed: 43, rot: 0.015, bg: '#ffe8ea', color: '#9c1730' });
      }
    },
  });

  U.endcard();
  U.grain(0.07);
  C.start();
})();
