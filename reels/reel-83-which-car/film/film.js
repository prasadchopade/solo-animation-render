// Reel 83 · Which Car Has the Baby? A sunny car park, six numbered cars, ten seconds: one has a baby asleep inside. The loud signs
// are the wrong cars (a BABY ON BOARD minivan, a teddy in a child seat, a sunshade, a man napping with the engine on); Mia is in
// number four, her seat facing backwards, and the only place her face shows is the little mirror on the headrest. Her dad is at
// his desk across the car park, sure she's at daycare: her mother usually drops her off, so his brain drove him straight to work,
// and she slept behind him where he couldn't see her either (Diamond 2019; Kids and Car Safety; McLaren 2005: docs/research.md).
// One world per place, drawn on the film's clock; every shot is a camera on it. Pure function of t. 30 fps, no motion blur.
(() => {
  const { W, H, clamp, lerp } = C;
  const K = window.KIT, D = window.D, CR = window.CARS, P = window.PPL, PL = window.PL;
  const { words, tb, clear } = K;
  const { sstep, mj, key, jolt, R, ell, lg, rg, poly, txt, TAU } = D;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn', '600 semi-condensed 64px Bahn', '700 30px Mono'];
  const NAVY = '#13213a', SUN = '#ffd23f', RED = '#e2301a', CREAM = '#fbf7ec';

  // ------------------------------------------------------------------ the clock, from the placed voice
  const at = (p) => words(p)[0].t0;
  const en = (p) => { const w = words(p); return w[w.length - 1].t1; };
  const wi = (p, i) => words(p)[Math.min(i, words(p).length - 1)].t0;
  let T = null;
  function times() {
    if (T) return T;
    T = {};
    T.ring0 = wi('n01', 2);                          // the ring starts on "ten"
    T.ring1 = T.ring0 + 10;
    T.freeze = T.ring1;
    T.elim = T.freeze + 0.6;                         // WHICH CAR?, then the wrong ones, one by one
    T.elimStep = 0.7;
    T.answer = T.elim + T.elimStep * 5;              // the push into number four
    T.call = en('n02') + 0.05;
    T.rise = at('n03') - 0.12;
    T.sure = wi('n03', 10) - 0.06;                   // "sure": the thought bubble
    T.map = at('n04') - 0.12;
    T.drive = at('n05') - 0.12;
    T.either = wi('n05', 10) - 0.1;                  // "couldn't": what his mirror shows
    T.park = en('n05') + 0.05;
    T.ringing = at('c01') - 0.62;                    // the phone lights up on his desk
    T.c01b = wi('c01', 5) - 0.04;                    // "Is Mia coming in today?"
    T.dadLine = at('c02') - 0.1;
    T.c02b = wi('c02', 3) - 0.04;                    // "I dropped her off."
    T.look = en('c02') + 0.05;
    T.rescue = at('n06') - 0.28;
    T.hold = wi('n06', 4) - 0.1;                     // "and she's going to be okay": the close hold
    T.morning = at('n07') - 0.15;
    T.walk = en('n07') + 0.12;
    T.end = tb('end');
    return T;
  }

  // ------------------------------------------------------------------ helpers
  function cam(g, s, fx, fy, tx = 540, ty = 960) { g.setTransform(s, 0, 0, s, tx - s * fx, ty - s * fy); }
  const toScreen = (s, fx, fy, tx, ty, x, y) => [tx + s * (x - fx), ty + s * (y - fy)];
  // the stopwatch: a white dial with a crown, a red wedge running down, ticks (a full ring alone read as a record button, reel 80)
  function stopwatch(g, x, y, r, k) {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(19,33,58,0.3)'; ell(g, 3, 6, r + 8, r + 8); g.fill();
    g.fillStyle = NAVY; R(g, -14, -r - 30, 28, 22, 6); g.fill(); R(g, -6, -r - 14, 12, 12, 3); g.fill();
    g.save(); g.rotate(0.75); R(g, -8, -r - 18, 16, 14, 4); g.fill(); g.restore();
    g.fillStyle = '#ffffff'; ell(g, 0, 0, r + 8, r + 8); g.fill(); g.strokeStyle = NAVY; g.lineWidth = 7; g.stroke();
    if (k > 0) { g.fillStyle = RED; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r - 4, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.closePath(); g.fill(); }
    g.strokeStyle = NAVY; g.lineWidth = 3.5; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10; g.beginPath(); g.moveTo(Math.cos(a) * (r - 2), Math.sin(a) * (r - 2)); g.lineTo(Math.cos(a) * (r + 5), Math.sin(a) * (r + 5)); g.stroke(); }
    g.fillStyle = NAVY; ell(g, 0, 0, 7, 7); g.fill();
    g.restore();
  }
  function title(g, l1, l2, o = {}) {
    const a = o.a ?? 1, size = o.size ?? 100;
    txt(g, l1, 72, 392, size, '#ffffff', { stroke: NAVY, sw: 0.16, shadow: 'rgba(19,33,58,0.35)', sy: 7, a, fit: 720 });
    if (l2) txt(g, l2, 72, 392 + size * 0.92, size, SUN, { stroke: NAVY, sw: 0.16, shadow: 'rgba(19,33,58,0.35)', sy: 7, a, fit: 720 });
  }
  // a line typed in on its first spoken word and held (each sentence its own line, so nothing shows before it's said)
  function said(g, t, t0, s, x, y, size, color = NAVY, o = {}) {
    if (t < t0) return;
    const u = clamp((t - t0) / 0.16);
    txt(g, s, x, y + (1 - mj(u)) * 10, size, color, { align: 'center', kind: o.kind || 'semi', a: (o.a ?? 1) * sstep(0, 1, u), fit: o.fit });
  }
  const whiteDip = (g, t, t0, d = 0.1) => { const k = 1 - Math.abs(clamp((t - t0) / d, -1, 1)); if (k > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,255,255,${k})`; g.fillRect(0, 0, W, H); } };

  // ------------------------------------------------------------------ the car park at film time t (frame 0's world)
  function lot(g, t, o = {}) {
    CR.backdrop(g);
    CR.ground(g);
    const pramX = lerp(-160, 1240, clamp((t - 1.6) / 7.4));
    for (const n of [1, 2, 3, 4, 5, 6]) {
      if (o.only && !o.only.includes(n)) continue;
      const grey = o.grey ? o.grey(n) : 0;
      const oc = { tw: t, grey };
      if (n === 1) oc.blink = sstep(5.5, 5.56, t) * (1 - sstep(5.72, 5.8, t)) + sstep(5.92, 5.98, t) * (1 - sstep(6.14, 6.22, t));
      if (n === 5) { oc.rumble = Math.sin(t * TAU * 7) * 0.7; oc.nod = sstep(7.0, 7.4, t); oc.awake = o.napAwake ?? 0; }
      if (n === 4) { oc.flush = o.flush ?? 0.6; oc.sweat = o.sweat ?? false; oc.miaMode = o.miaMode; }
      CR.drawCar(g, n, oc);
      if (n === 6 && o.pram !== false && t > 1.5 && t < 9.2) pramMum(g, pramX, 1534, 0.92, t);
    }
    CR.shimmer(g, t, o.shimmer ?? 1);
    if (o.tags !== false) for (const n of [1, 2, 3, 4, 5, 6]) { if (o.only && !o.only.includes(n)) continue; const [x, y] = CR.tagAt(n); CR.tag(g, x, y, n, { grey: o.grey ? o.grey(n) : 0, lit: o.lit ? o.lit(n) : 0 }); }
  }
  // a mum walking, side-on, pushing a pram along the front of the bottom row (its baby crying for a stretch)
  function pramMum(g, x, y, s, t) {
    const L = D.PEOPLE.mum;
    g.save(); g.translate(x, y); g.scale(s, s);
    const ph = t * 1.7, st = Math.sin(ph * TAU), bob = Math.abs(Math.cos(ph * TAU)) * 3;
    g.fillStyle = 'rgba(28,36,56,0.25)'; ell(g, 60, 2, 150, 12); g.fill();
    const px = 120;
    g.fillStyle = '#1b1d23'; ell(g, px - 50, -16, 16, 16); g.fill(); ell(g, px + 50, -16, 16, 16); g.fill();
    g.strokeStyle = '#3a3f48'; g.lineWidth = 6; g.beginPath(); g.moveTo(px - 50, -16); g.lineTo(px, -70); g.lineTo(px + 50, -16); g.moveTo(px - 66, -150 - bob); g.lineTo(px - 40, -80); g.stroke();
    g.fillStyle = '#3f7fd0'; R(g, px - 66, -118, 132, 56, 22); g.fill();
    g.fillStyle = '#2e63ad'; g.beginPath(); g.moveTo(px + 66, -90); g.quadraticCurveTo(px + 70, -164, px + 4, -164); g.lineTo(px - 10, -110); g.closePath(); g.fill();
    const hip = [-6, -96 - bob];
    for (const k of [1, -1]) {
      const sw = st * k, foot = [hip[0] + sw * 26, -4 + Math.max(0, -sw) * 8];
      const { E } = D.elbowOf(hip, foot, 50, 48, 1);
      D.limb(g, hip, E, 24, 20, k === 1 ? '#25324f' : L.trousers); D.limb(g, E, foot, 20, 16, k === 1 ? '#25324f' : L.trousers);
      g.fillStyle = '#e9e5df'; R(g, foot[0] - 14, foot[1] - 10, 30, 12, 6); g.fill();
    }
    g.save(); g.translate(0, -bob); g.rotate(0.08);
    g.fillStyle = lg(g, 0, -170, 0, -90, [0, L.top], [1, L.topD]); R(g, -24, -172, 52, 84, 20); g.fill();
    g.restore();
    D.arm(g, [10, -160 - bob], [px - 66, -150 - bob], { a: 40, b: 38, side: 1, w: 16, sleeve: L.top, sleeveD: L.topD, skin: L.skin, skinD: L.skinD, pose: 'grip', hs: 0.5, rot: -0.3 });
    g.save(); g.translate(14, -196 - bob); g.scale(0.16, 0.16);
    g.fillStyle = L.skin; ell(g, 0, 0, 150, 170); g.fill();
    g.fillStyle = L.hair; g.beginPath(); g.moveTo(-150, -10); g.bezierCurveTo(-150, -200, 120, -210, 150, -40); g.bezierCurveTo(90, -90, 0, -100, -40, -60); g.closePath(); g.fill();
    ell(g, -150, 40, 60, 60); g.fill();
    g.restore();
    g.restore();
  }

  // ------------------------------------------------------------------ 1 · the search and the freeze
  const SEARCH_CAM = (t) => 1 + mj(clamp(t / times().ring1)) * 0.045;
  function shotSearch(g, t) {
    const TT = times();
    cam(g, SEARCH_CAM(t), 540, 1000, 540, 1000);
    lot(g, Math.min(t, TT.freeze));
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (t < TT.freeze) title(g, 'ONE OF THESE CARS', 'HAS A BABY INSIDE.');
    else title(g, 'WHICH CAR?', null, { a: sstep(TT.freeze, TT.freeze + 0.12, t), size: 130 });
    stopwatch(g, 872, 382, 54, t < TT.ring0 ? 1 : 1 - clamp((t - TT.ring0) / 10));
  }

  // ------------------------------------------------------------------ 2 · the wrong ones, each with its reason (no voice)
  const ELIM = [1, 2, 3, 5, 6];
  function elimBubble(g, n, k, cx, cy, r) {
    // k: 0..1 pop; drawn in screen space; contents in a local frame of radius 1 (r px)
    g.save(); g.translate(cx, cy); const sc = 0.6 + 0.4 * mj(k) + 0.06 * Math.sin(k * Math.PI); g.scale(sc, sc); g.globalAlpha *= sstep(0, 0.4, k);
    g.fillStyle = 'rgba(19,33,58,0.3)'; ell(g, 6, 10, r + 10, r + 10); g.fill();
    g.fillStyle = '#ffffff'; ell(g, 0, 0, r + 10, r + 10); g.fill();
    g.save(); ell(g, 0, 0, r, r); g.clip();
    g.fillStyle = '#3b4a5a'; g.fillRect(-r, -r, 2 * r, 2 * r);
    if (n === 1) {                                                   // the minivan's child seat, from above: empty, a toy giraffe on it
      g.fillStyle = '#4b596b'; g.fillRect(-r, -r, 2 * r, 2 * r);
      g.fillStyle = '#d6393a'; R(g, -84, -110, 168, 230, 60); g.fill(); g.fillStyle = '#a82a2b'; R(g, -58, -80, 116, 176, 42); g.fill();
      g.strokeStyle = '#1b1d23'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-40, -70); g.lineTo(-60, 40); g.moveTo(40, -70); g.lineTo(64, 34); g.stroke();
      g.fillStyle = '#c9ced6'; R(g, -20, 34, 40, 26, 8); g.fill();
      g.fillStyle = '#f4b630'; R(g, -10, -40, 26, 70, 10); g.fill(); ell(g, 22, -48, 30, 18); g.fill();
      g.fillStyle = '#8a5a20'; for (const [px, py] of [[0, -20], [8, 0], [-2, 14]]) { ell(g, px, py, 6, 6); g.fill(); }
    } else if (n === 2) {                                            // through the yellow car's side window: nobody
      g.fillStyle = '#ffc928'; g.fillRect(-r, -r, 2 * r, 2 * r);
      g.fillStyle = '#3b4a5a'; poly(g, [[-120, 70], [-80, -70], [120, -70], [120, 70]]); g.fill();
      g.fillStyle = '#cfe6f4'; g.fillRect(-120, -70, 240, 22);
      g.fillStyle = '#56667a'; R(g, -60, -40, 46, 110, 14); g.fill(); R(g, 40, -40, 46, 110, 14); g.fill();
      g.fillStyle = '#b3bac5'; g.fillRect(100, -70, 20, 140);
      g.fillStyle = 'rgba(255,255,255,0.18)'; poly(g, [[-60, -70], [-20, -70], [-80, 70], [-120, 70]]); g.fill();
    } else if (n === 3) {                                            // the teddy, close: button eyes and round ears
      g.fillStyle = '#a82a2b'; g.fillRect(-r, -r, 2 * r, 2 * r);
      CR.teddy(g, 0, 26, 3.5);
    } else if (n === 5) {                                            // the man, awake, the air vent blowing; he waves
      g.fillStyle = '#4b596b'; g.fillRect(-r, -r, 2 * r, 2 * r);
      const L = D.PEOPLE.napper;
      g.fillStyle = L.shirt; R(g, -120, 70, 240, 140, 60); g.fill();
      g.save(); g.translate(0, -10); g.scale(0.46, 0.46); D.headFront(g, { ...L, brow: 12, ew: 40, eh: 22 }, { op: 0, close: 0, smile: 0.7, look: [0, 4] });
      g.fillStyle = L.cap; g.beginPath(); g.moveTo(-190, -150); g.bezierCurveTo(-200, -300, 200, -300, 190, -150); g.closePath(); g.fill(); g.restore();
      D.hand(g, 'open', 96, 60, 2.6, -1.4, { skin: L.skin, skinD: L.skinD, flip: -1 });
      g.strokeStyle = 'rgba(200,235,255,0.8)'; g.lineWidth = 6; g.lineCap = 'round';
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-140, -60 + i * 26); g.quadraticCurveTo(-110, -70 + i * 26, -84, -56 + i * 26); g.stroke(); }
    } else if (n === 6) {                                            // the white car, close: empty seats and the jacket
      g.fillStyle = '#4b596b'; g.fillRect(-r, -r, 2 * r, 2 * r);
      g.fillStyle = '#56667a'; R(g, -110, -90, 90, 200, 24); g.fill(); R(g, 20, -90, 90, 200, 24); g.fill();
      g.fillStyle = '#2a3a5c'; g.beginPath(); g.moveTo(-116, -40); g.quadraticCurveTo(-66, -60, -16, -40); g.lineTo(-20, 70); g.quadraticCurveTo(-66, 86, -112, 70); g.closePath(); g.fill();
    }
    g.restore();
    g.strokeStyle = NAVY; g.lineWidth = 6; ell(g, 0, 0, r, r); g.stroke();
    g.restore();
  }
  function shotElim(g, t) {
    const TT = times(), sc = SEARCH_CAM(TT.freeze);
    const idx = Math.floor((t - TT.elim) / TT.elimStep);
    const greyOf = (n) => { const i = ELIM.indexOf(n); if (i < 0) return 0; return sstep(TT.elim + i * TT.elimStep + 0.18, TT.elim + i * TT.elimStep + 0.34, t); };
    cam(g, sc, 540, 1000, 540, 1000);
    lot(g, TT.freeze, { grey: greyOf });
    g.setTransform(1, 0, 0, 1, 0, 0);
    title(g, 'WHICH CAR?', null, { size: 130 });
    stopwatch(g, 872, 382, 54, 0);
    // the bubble for the current one, beside its car (left-column cars get theirs to the right, and back)
    if (idx >= 0 && idx < ELIM.length) {
      const n = ELIM[idx], u = (t - TT.elim - idx * TT.elimStep) / TT.elimStep;
      const k = sstep(0, 0.28, u) * (1 - sstep(0.86, 1, u));
      const [bx, by] = CR.BAY[n], [sx, sy] = toScreen(sc, 540, 1000, 540, 1000, bx, by - 190);
      const cx = n % 2 ? sx + 250 : sx - 250, cy = clamp(sy - 40, 700, 1250);
      // a pointer from the bubble to the car
      g.save(); g.globalAlpha *= sstep(0, 0.4, k); g.fillStyle = '#ffffff'; g.strokeStyle = NAVY; g.lineWidth = 6;
      const dx = sx - cx, dy = sy - cy, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
      poly(g, [[cx + uy * 40, cy - ux * 40], [sx - ux * 40, sy - uy * 40], [cx - uy * 40, cy + ux * 40]]); g.fill(); g.stroke(); g.restore();
      elimBubble(g, n, k, cx, cy, 170);
      const LAB = { 1: 'EMPTY SEAT', 2: 'NOBODY', 3: 'A TEDDY', 5: 'JUST NAPPING', 6: 'EMPTY' }[n];
      txt(g, LAB, cx, cy + 240, 56, '#ffffff', { align: 'center', a: sstep(0.2, 0.6, k) * (1 - sstep(0.86, 1, u)), stroke: NAVY, sw: 0.2 });
    }
  }

  // ------------------------------------------------------------------ 3 · the answer: into number four's mirror
  const MIRROR = [740, 1182 + (-316 + 0.245 * 180) * 1.03];
  function shotAnswer(g, t) {
    const TT = times(), u = mj(clamp((t - TT.answer) / 1.35));
    const s0 = SEARCH_CAM(TT.freeze), s = s0 * Math.pow(8.4 / s0, u);
    const fx = lerp(540, MIRROR[0], sstep(0, 0.7, u)), fy = lerp(1000, MIRROR[1], sstep(0, 0.7, u));
    const drift = Math.sin(t * 0.9) * 2;
    cam(g, s, fx, fy + drift * (1 - u * 0.5), 540, lerp(1000, 960, u));
    lot(g, TT.freeze, { grey: (n) => (n === 4 ? 0 : 1), lit: (n) => (n === 4 ? sstep(TT.answer, TT.answer + 0.2, t) : 0), flush: 1, sweat: true });
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (u < 0.5) title(g, 'WHICH CAR?', null, { size: 130, a: 1 - sstep(0.05, 0.3, u) });
  }

  // ------------------------------------------------------------------ 4 · your call
  function shotCall(g, t) {
    const TT = times(), u = t - TT.call;
    cam(g, 2.2, 740, 980, 540, 900);
    lot(g, TT.freeze, { grey: () => 0, flush: 1, sweat: true, tags: false });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 0, W, H);
    PL.phonePOV(g, 520, lerp(1300, 1120, mj(clamp(u / 0.3))), 0.95, { tw: u });
  }

  // ------------------------------------------------------------------ 5 · up to his window, then his desk
  const OFFICE_WIN = [280, 196];
  function thought(g, t, t0) {
    if (t < t0) return;
    const k = mj(clamp((t - t0) / 0.3));
    g.save(); g.globalAlpha *= sstep(0, 0.5, k);
    for (const [x, y, r] of [[600, 610, 16], [640, 560, 24]]) { ell(g, x, y, r * k, r * k); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = 'rgba(19,33,58,0.6)'; g.lineWidth = 4; g.stroke(); }
    g.translate(700, 440); g.scale(0.62 + 0.24 * k, 0.62 + 0.24 * k);
    g.fillStyle = '#ffffff'; g.strokeStyle = 'rgba(19,33,58,0.7)'; g.lineWidth = 6;
    const cloud = () => { g.beginPath(); for (const [x, y, r] of [[-120, 10, 80], [-40, -60, 90], [70, -50, 90], [130, 20, 80], [40, 70, 90], [-70, 70, 80]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } };
    cloud(); g.fill(); cloud(); g.stroke(); cloud(); g.fill();
    // Mia at daycare: a sunny wall, blocks, her beaming
    g.save(); cloud(); g.clip();
    g.fillStyle = '#ffe9a8'; g.fillRect(-220, -160, 440, 320);
    g.fillStyle = '#8fd16a'; g.fillRect(-220, 70, 440, 100);
    for (const [x, y, c] of [[70, 60, '#e8463a'], [116, 60, '#2f6fd6'], [92, 16, '#ffd23f'], [-120, 66, '#22a873']]) { g.fillStyle = c; R(g, x - 22, y - 22, 44, 44, 6); g.fill(); }
    g.save(); g.translate(-30, -6); g.scale(0.42, 0.42); D.babyFace(g, { mode: 'beam' }); g.restore();
    g.restore();
    g.restore();
  }
  function shotRise(g, t) {
    const TT = times(), u = t - TT.rise;
    if (u < 0.72) {
      // from her car up across the car park to his window (frame 0's world), the camera rising and closing in
      const k = mj(clamp(u / 0.72)), s = 1.7 * Math.pow(7 / 1.7, k * k);
      cam(g, s, lerp(740, OFFICE_WIN[0], k), lerp(900, OFFICE_WIN[1], k), 540, 960);
      lot(g, TT.freeze, { flush: 1, sweat: true, tags: false });
      g.fillStyle = 'rgba(255,231,168,0.9)'; g.fillRect(OFFICE_WIN[0] - 28, OFFICE_WIN[1] - 26, 56, 52);
      g.fillStyle = 'rgba(40,60,90,0.7)'; ell(g, OFFICE_WIN[0], OFFICE_WIN[1] + 4, 9, 10); g.fill(); g.fillRect(OFFICE_WIN[0] - 12, OFFICE_WIN[1] + 12, 24, 14);
      whiteDip(g, t, TT.rise + 0.72, 0.08);
      return;
    }
    // his desk: he's typing, her photo beside him
    const v = u - 0.72;
    cam(g, 1.18, 540, 1000, 540, 1040 - mj(clamp(v / 2.5)) * 30);
    PL.deskScene(g, { tw: t, typing: 1, turn: -0.15, look: [-8, 10], smile: 0.15 });
    g.setTransform(1, 0, 0, 1, 0, 0);
    thought(g, t, TT.sure);
    whiteDip(g, t, TT.rise + 0.72, 0.08);
  }

  // ------------------------------------------------------------------ 6 · the map of his morning
  function shotMap(g, t) {
    const TT = times(), u = t - TT.map;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const passed = sstep(1.9, 2.3, u);
    PL.mapScene(g, { build: clamp(u / 0.8), car: sstep(0.9, 3.7, u) * 0.999, plan: 1 - 0.6 * passed + 0.15 * Math.sin(u * 8) * (1 - passed) });
    txt(g, 'TODAY’S PLAN', 660, 1462, 58, '#b07a00', { align: 'center', a: sstep(0.55, 0.85, u) * (1 - 0.35 * passed), stroke: '#ffffff', sw: 0.2 });
    txt(g, 'EVERY DAY', 330, 650, 58, '#3b4352', { align: 'center', a: sstep(0.35, 0.65, u), stroke: '#ffffff', sw: 0.2 });
  }

  // ------------------------------------------------------------------ 7 · the drive
  function roadside(g, x0) {
    g.fillStyle = lg(g, 0, 0, 0, 1100, [0, '#7cc8ff'], [1, '#d6f0ff']); g.fillRect(-100, 0, 1300, 1100);
    // buildings and trees going by (parallax)
    for (let i = -2; i < 9; i++) {
      const x = ((i * 300 - x0 * 0.35) % 2700 + 2700) % 2700 - 400, h = 260 + (i * 97 % 3) * 90;
      g.fillStyle = ['#f3d9b1', '#e8c7c0', '#cfe0ea'][((i % 3) + 3) % 3]; g.fillRect(x, 1000 - h, 220, h);
      g.fillStyle = 'rgba(120,160,200,0.5)'; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g.fillRect(x + 24 + c * 66, 1000 - h + 30 + r * 76, 40, 44);
    }
    for (let i = -2; i < 12; i++) { const x = ((i * 230 - x0 * 0.7) % 2760 + 2760) % 2760 - 400; g.fillStyle = '#6b4a2e'; g.fillRect(x - 8, 930, 16, 110); g.fillStyle = '#4ea53a'; ell(g, x, 900, 70, 66); g.fill(); g.fillStyle = '#6cc24a'; ell(g, x - 20, 880, 44, 40); g.fill(); }
    g.fillStyle = '#d9d6cf'; g.fillRect(-100, 1040, 1300, 40);
    g.fillStyle = '#7d8189'; g.fillRect(-100, 1080, 1300, 900);
    g.fillStyle = '#ffffff'; for (let i = -2; i < 12; i++) { const x = ((i * 220 - x0) % 2640 + 2640) % 2640 - 400; g.fillRect(x, 1440, 110, 14); }
  }
  function shotDrive(g, t) {
    const TT = times(), u = t - TT.drive;
    g.setTransform(1, 0, 0, 1, 0, 0);
    roadside(g, u * 700);
    const bounce = Math.sin(u * 13) * 1.5;
    PL.carSide(g, 560, 1420, 1.85, { wheelTurn: u * 14, bounce, inside: (gg) => PL.driveInside(gg, { tw: t, miaMode: 'sleep' }) });
    // what his rear-view mirror shows: the back of her seat, nothing else
    const k = mj(clamp((t - TT.either) / 0.3));
    if (k > 0) {
      g.save(); g.globalAlpha *= k;
      // a dotted sight line from his eye to the mirror
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 6; g.setLineDash([4, 14]); g.lineCap = 'round';
      g.beginPath(); g.moveTo(560 + 1.85 * 70, 1420 + 1.85 * -238); g.lineTo(640, 760); g.stroke(); g.setLineDash([]);
      g.translate(600, 620); g.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
      g.fillStyle = '#1b1d23'; R(g, -230, -110, 460, 220, 60); g.fill();
      g.save(); R(g, -214, -94, 428, 188, 48); g.clip();
      g.fillStyle = '#cfe6f4'; g.fillRect(-220, -100, 440, 60);                                  // the back window
      g.fillStyle = '#4b596b'; g.fillRect(-220, -40, 440, 140);                                  // the back seat
      g.fillStyle = '#7d8794'; R(g, -80, -50, 160, 150, 40); g.fill();                          // her seat's grey back
      g.fillStyle = '#2aa79b'; g.beginPath(); g.moveTo(-86, -40); g.quadraticCurveTo(0, -72, 86, -40); g.lineTo(80, -26); g.quadraticCurveTo(0, -56, -80, -26); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.16)'; poly(g, [[-200, -94], [-150, -94], [-210, 94], [-214, 94]]); g.fill();
      g.restore();
      g.restore();
    }
  }

  // ------------------------------------------------------------------ 8 · 8:45 to 9:15, the car in the sun
  function shotPark(g, t) {
    const TT = times(), u = t - TT.park, k = clamp((u - 0.35) / 1.4);
    cam(g, 1.75, 740, 1000, 540, 1040);
    lot(g, 3 + u * 0.5, { flush: lerp(0.3, 1, k), sweat: k > 0.6, tags: false, pram: false, shimmer: 1 + 2 * k, miaMode: 'sleep', grey: (n) => (n === 4 ? 0 : 1) });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = `rgba(255,236,180,${0.14 * k})`; g.fillRect(0, 0, W, H);
    // one panel, its pointer on car 4's roof: the clock, the thermometer and what it reads inside
    const a = sstep(0, 0.25, u);
    g.save(); g.globalAlpha *= a;
    D.bubble(g, 540, 500, 780, 380, [540, 770], { lw: 7 });
    PL.clockText(g, [8, 45], [9, 15], k, 330, 520, 100);
    txt(g, 'HE PARKED', 330, 400, 38, '#4b5566', { align: 'center', kind: 'semi', a: 1 - sstep(0.6, 0.8, k) });
    txt(g, 'NOW', 330, 400, 38, RED, { align: 'center', kind: 'semi', a: sstep(0.6, 0.8, k) });
    PL.thermometer(g, 590, 590, 220, lerp(0.22, 0.86, mj(k)));
    const c = Math.round(lerp(22, 40, mj(k))), f = Math.round(c * 9 / 5 + 32);
    txt(g, 'INSIDE THE CAR', 795, 400, 34, NAVY, { align: 'center', kind: 'semi' });
    txt(g, `${c}°C`, 795, 506, 100, RED, { align: 'center' });
    txt(g, `${f}°F`, 795, 600, 80, RED, { align: 'center' });
    g.restore();
  }

  // ------------------------------------------------------------------ 9 · daycare calls; "She's with you. I dropped her off."
  function shotDesk(g, t) {
    const TT = times(), u = t - TT.ringing;
    const pick = key(t, [[TT.ringing + 0.35, 0], [at('c01') - 0.05, 1]]);
    const glance = key(t, [[en('c02') - 0.35, 0], [en('c02') + 0.05, 1]]);
    cam(g, 1.42, 520, 860, 540, 900);
    PL.deskScene(g, { tw: t, typing: 1 - sstep(0, 0.3, u), phone: pick, lit: pick < 0.25 ? 1 : 0, turn: lerp(lerp(-0.15, 0.1, sstep(0, 0.3, u)), 0.55, glance),
      look: pick < 0.3 ? [10, 16] : [lerp(0, 12, glance), 0], smile: t > TT.dadLine ? 0.55 : 0.2, op: talk(t, 'c02', 0.3), brows: 0 });
    g.setTransform(1, 0, 0, 1, 0, 0);
    // her words, from the phone at his ear; his, from him
    if (t >= at('c01') - 0.02 && t < TT.dadLine + 0.1) {
      D.bubble(g, 590, 420, 560, 210, [600, 600]);
      said(g, t, at('c01'), "Hi, it's Jo from daycare.", 590, 400, 50);
      said(g, t, TT.c01b, 'Is Mia coming in today?', 590, 470, 50);
      txt(g, 'DAYCARE', 590, 342, 30, '#2e9e5b', { align: 'center', kind: 'mono' });
    }
    if (t >= TT.dadLine) {
      D.bubble(g, 420, 440, 640, 210, [470, 580]);
      said(g, t, at('c02'), "She's with you.", 420, 420, 62);
      said(g, t, TT.c02b, 'I dropped her off.', 420, 494, 62);
    }
  }
  // a mouth that moves while a line is spoken (open on the words, closed in between)
  function talk(t, p, amt) {
    if (!words(p).length || t < at(p) || t > en(p)) return 0;
    for (const w of words(p)) if (t >= w.t0 && t <= w.t1) { const v = (t - w.t0) / Math.max(0.05, w.t1 - w.t0); return amt * Math.sin(Math.PI * v); }
    return 0;
  }

  // ------------------------------------------------------------------ 10 · the window: a fire engine by his car. His face. He runs.
  // what he sees from his window: the car park from three floors up, his green car, a fire engine beside it, its lights going
  function lookDown(g, t, k) {
    g.fillStyle = '#b9b8b4'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f4f4f0'; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) g.fillRect(60 + c * 200, 300 + r * 360, 8, 240);
    const cols = ['#e8463a', '#ffc928', '#2f6fd6', '#6b7380', '#f1f2f4', '#8e6bd6', '#2f6fd6', '#ffc928'];
    const roof = (x, y, c, w = 150, h = 250) => { g.fillStyle = 'rgba(28,36,56,0.25)'; R(g, x - w / 2 + 12, y - h / 2 + 14, w, h, 40); g.fill(); g.fillStyle = c; R(g, x - w / 2, y - h / 2, w, h, 40); g.fill();
      g.fillStyle = '#3b4a5a'; R(g, x - w / 2 + 18, y - h / 2 + 36, w - 36, 46, 14); g.fill(); R(g, x - w / 2 + 22, y + h / 2 - 70, w - 44, 36, 12); g.fill(); };
    let i = 0; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const x = 160 + c * 200, y = 420 + r * 360; if ((r + c) % 3 === 2) continue; if (Math.abs(x - 470) < 200 && Math.abs(y - 900) < 300) continue; if (Math.abs(x - 735) < 170 && Math.abs(y - 946) < 350) continue; roof(x, y, cols[i++ % cols.length]); }
    // his car, its back door open, and people round it
    roof(470, 900, PL.GREEN, 170, 280);
    g.fillStyle = PL.GREEND; g.save(); g.translate(392, 930); g.rotate(-0.9); R(g, -9, 0, 18, 110, 6); g.fill(); g.restore();
    for (const [px, py] of [[340, 880], [330, 990], [580, 1080], [310, 1080], [420, 1110]]) { g.fillStyle = '#1d2b44'; ell(g, px, py, 28, 24); g.fill(); g.fillStyle = '#3a2a1f'; ell(g, px, py - 4, 15, 15); g.fill(); }
    // the fire engine, long and red, beside it
    g.fillStyle = 'rgba(28,36,56,0.25)'; R(g, 652, 680, 190, 560, 28); g.fill();
    g.fillStyle = '#d8262a'; R(g, 640, 666, 190, 560, 28); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(729, 730, 12, 450);
    g.fillStyle = '#9aa3b2'; R(g, 664, 770, 142, 350, 12); g.fill(); g.fillStyle = '#7a828e'; for (let j = 0; j < 10; j++) g.fillRect(664, 790 + j * 34, 142, 8);
    const fl = Math.floor(t * 6) % 2;
    for (const [lx, on] of [[684, fl], [786, 1 - fl]]) { g.fillStyle = on ? '#ff2a2a' : '#ffffff'; R(g, lx - 24, 676, 48, 24, 8); g.fill();
      if (on) { g.save(); g.globalAlpha *= 0.45; ell(g, lx, 688, 140, 100); g.fillStyle = rg(g, lx, 688, 0, 140, [0, 'rgba(255,60,60,1)'], [1, 'rgba(255,60,60,0)']); g.fill(); g.restore(); } }
    // the window's bars and frame over it all
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 70, H); g.fillRect(W - 70, 0, 70, H); g.fillRect(0, 0, W, 90); g.fillRect(0, H - 90, W, 90); g.fillRect(W / 2 - 10, 0, 20, H);
    g.fillStyle = 'rgba(190,228,255,0.12)'; g.fillRect(0, 0, W, H);
  }
  function shotLook(g, t) {
    const TT = times(), u = t - TT.look;
    if (u < 0.62) {
      const k = mj(clamp(u / 0.62));
      g.setTransform(1, 0, 0, 1, 0, 0);
      cam(g, lerp(1.1, 1.0, k), 540, 960, 540, 960);
      lookDown(g, t, k);
      return;
    }
    const v = u - 0.62;
    const rise = sstep(0.36, 0.72, v);
    cam(g, 1.6, 470 + v * 40, 780, 540, 960);
    PL.deskScene(g, { tw: t, phone: lerp(1, 0.6, rise), turn: lerp(0.4, 0.1, sstep(0, 0.2, v)), look: [0, 0], smile: 0, worry: true, brows: 0.9, op: 0.08 + 0.12 * sstep(0.1, 0.3, v), rise, engine: true });
  }

  // ------------------------------------------------------------------ 11 · she's out in time
  function rescueSet(g, t) {
    g.fillStyle = lg(g, 0, 0, 0, 1100, [0, '#7cc8ff'], [1, '#d6f0ff']); g.fillRect(-200, -200, 1500, 1300);
    g.fillStyle = '#e8edf2'; g.fillRect(-200, 120, 760, 980);                                   // the office wall, left
    g.fillStyle = '#86bce3'; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) g.fillRect(-150 + c * 230, 180 + r * 200, 170, 140);
    g.fillStyle = '#b9b8b4'; g.fillRect(-200, 1080, 1500, 900);
    g.fillStyle = 'rgba(28,36,56,0.18)'; ell(g, 260, 1200, 360, 70); g.fill();                  // the shade of a tree
    g.fillStyle = '#6b4a2e'; g.fillRect(240, 520, 30, 600); g.fillStyle = '#4ea53a'; ell(g, 250, 470, 260, 170); g.fill(); g.fillStyle = '#6cc24a'; ell(g, 200, 430, 170, 110); g.fill();
    PL.fireEngine(g, 980, 1080, 0.85, { tw: t });
    PL.carSide(g, 760, 1180, 0.9, { door: 1, doorway: (gg) => { gg.fillStyle = '#7d8794'; R(gg, -120, -150, 80, 70, 20); gg.fill(); } });
  }
  function shotRescue(g, t) {
    const TT = times(), u = t - TT.rescue;
    if (t < TT.hold) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      cam(g, 1, 540, 960, 540, 960);
      rescueSet(g, t);
      P.firefighter(g, 300, 1330, 1.25, { tw: t, cry: 0.75 + 0.25 * Math.abs(Math.sin(t * 5)) });
      // her dad, running in from the right; the run eases into a stop
      const runEnd = TT.hold - TT.rescue - 0.15, k = clamp(u / runEnd), x = lerp(1180, 560, 1 - Math.pow(1 - k, 1.6));
      const p = u * 1.55;
      P.sideBody(g, x, 1350, 1.1, { dir: -1, mode: 'run', p, blend: 1 - sstep(0.75, 1, k), lean: 0.05, far: k > 0.85 ? { T: [-60, 20], pose: 'open', rot: Math.PI - 0.4 } : undefined, near: k > 0.85 ? { T: [-80, 10], pose: 'open', rot: Math.PI - 0.5 } : undefined, brow: 1, op: 0.15 });
      return;
    }
    // close: he holds her against his chest, her crying settling, his hand on her back
    const v = t - TT.hold;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = lg(g, 0, 0, 0, 1920, [0, '#9fd6ff'], [0.6, '#e8edf2'], [1, '#d9d4cb']); g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(78,165,58,0.4)'; ell(g, 160, 380, 300, 200); g.fill();
    P.dadHolding(g, 560, 1260 - mj(clamp(v / 0.6)) * 20, 1.55, { tw: t, relief: 1, close: 1, smile: sstep(0.6, 1.2, v) * 0.4, miaMode: v < 0.7 ? 'cry' : 'calm', cry: lerp(0.5, 0.1, sstep(0, 0.7, v)) });
  }

  // ------------------------------------------------------------------ 12 · the next morning: his bag on the back seat, beside her
  function homeSet(g) {
    g.fillStyle = lg(g, 0, 0, 0, 1000, [0, '#ffd59a'], [1, '#ffeacc']); g.fillRect(-200, -200, 1500, 1300);
    g.fillStyle = '#f3e2c7'; g.fillRect(-200, 380, 1500, 720);                                  // the house front
    g.fillStyle = '#c86b4a'; poly(g, [[-200, 400], [540, 200], [1300, 400]]); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(620, 560, 360, 420); g.fillStyle = '#e1e5ea'; for (let i = 0; i < 6; i++) g.fillRect(620, 580 + i * 66, 360, 8);   // the garage door
    g.fillStyle = '#86bce3'; g.fillRect(80, 560, 200, 170); g.fillStyle = '#ffffff'; g.fillRect(172, 560, 14, 170); g.fillRect(80, 638, 200, 12);
    g.fillStyle = '#6cc24a'; g.fillRect(-200, 1000, 1500, 100); g.fillStyle = '#c9c4ba'; g.fillRect(-200, 1100, 1500, 900);
  }
  function shotMorning(g, t) {
    const TT = times(), u = t - TT.morning;
    g.setTransform(1, 0, 0, 1, 0, 0);
    homeSet(g);
    const place = key(u, [[0, 0], [0.9, 1], [1.5, 1], [1.9, 0.6]]), shut = sstep(1.95, 2.3, u);
    const door = 1 - shut;
    cam(g, 1.35, 560, 1180, 540, 1060);
    PL.carSide(g, 470, 1380, 1.25, { door, doorway: (gg) => {
      PL.miaSide(gg, -80, -110, 1.0, { mode: 'beam', tw: t });
      if (place > 0.35) { gg.fillStyle = '#8a5a2e'; R(gg, -150, -112, 62, 50, 8); gg.fill(); gg.strokeStyle = '#6b3f1f'; gg.lineWidth = 5; gg.beginPath(); gg.moveTo(-140, -112); gg.quadraticCurveTo(-120, -140, -98, -112); gg.stroke(); }
    } });
    // him at the open door, his near arm putting the bag in beside her, then closing the door
    const reach = place, bx = 470 + 1.25 * -60;
    P.sideBody(g, 560 + 1.25 * 40, 1400, 1.25, { dir: -1, mode: 'stand', lean: 0.18 * reach + 0.05 * shut,
      near: { T: [lerp(-30, -120, reach) + lerp(0, 30, shut), lerp(70, 10, reach)], pose: 'grip', rot: Math.PI - 0.3 },
      far: { T: [-20, 84], pose: 'flat' }, smile: 0.5 });
    if (reach < 0.35) { const [hx, hy] = [560 + 1.25 * 40 + 1.25 * (lerp(-30, -120, reach) + 4), 1400 + 1.25 * (-142 - 76 + lerp(70, 10, reach))]; g.fillStyle = '#8a5a2e'; R(g, hx - 40, hy, 78, 62, 10); g.fill(); }
  }

  // ------------------------------------------------------------------ 13 · the last walk: he needs his bag, so he opens that door
  function workSet(g) {
    g.fillStyle = lg(g, 0, 0, 0, 1000, [0, '#7cc8ff'], [1, '#d6f0ff']); g.fillRect(-200, -200, 1500, 1300);
    g.fillStyle = '#e8edf2'; g.fillRect(-200, 200, 1500, 900);
    g.fillStyle = '#86bce3'; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) g.fillRect(-150 + c * 220, 260 + r * 220, 170, 150);
    g.fillStyle = '#b9b8b4'; g.fillRect(-200, 1100, 1500, 900);
    g.fillStyle = '#f4f4f0'; for (let i = 0; i < 6; i++) g.fillRect(-100 + i * 260, 1480, 140, 10);
  }
  function shotWalk(g, t) {
    const TT = times(), u = t - TT.walk;
    const tAway = 1.0, tFeel = tAway + 0.72, tTurn = tFeel + 0.26;
    if (u < tTurn + 0.06) {
      const s = 1.12, speed = P.perCycle('walk') * s;                         // one cycle a second: the planted foot never slides
      const x0 = 470, xStop = x0 + speed * tAway;
      cam(g, 1.5, lerp(560, xStop - 60, sstep(0, tAway, u)), 1170, 540, 1060);
      workSet(g);
      PL.carSide(g, 300, 1400, 1.05, {});
      if (u < tAway) { P.sideBody(g, x0 + speed * u, 1420, s, { dir: 1, mode: 'walk', p: u, smile: 0.2 }); return; }
      if (u < tFeel) {
        // he stops; his hand goes to his chest where the bag's strap always crosses it, then down to his hip: two pats, head down
        const v = u - tAway, up = sstep(0.04, 0.2, v), down = sstep(0.28, 0.4, v), back = sstep(0.62, 0.72, v);
        const pat = down * Math.max(0, Math.sin((v - 0.4) * TAU * 3.4)) * 9 * (v < 0.62 ? 1 : 0);
        const T0 = [4, 86], T1 = [-20, 30], T2 = [-10, 66 - pat];
        const Tg = down > 0 ? [lerp(T1[0], T2[0], down), lerp(T1[1], T2[1], down)] : [lerp(T0[0], T1[0], up), lerp(T0[1], T1[1], up)];
        P.sideBody(g, xStop, 1420, s, { dir: 1, mode: 'walk', p: tAway, blend: 1 - sstep(0, 0.16, v), headTilt: 0.32 * sstep(0.1, 0.3, v) * (1 - back), lookX: 8, brow: 0.6 * up,
          near: { T: [lerp(Tg[0], T0[0], back), lerp(Tg[1], T0[1], back)], pose: up > 0.5 && down < 0.5 ? 'grip' : 'flat', rot: up > 0.5 && down < 0.5 ? -Math.PI / 2 - 0.3 : undefined } });
        return;
      }
      // the turn: a front view, held (swapped whole, no cross-fade), his face to the car, then the cut
      P.frontStand(g, xStop, 1420, s, { turn: -0.6 });
      return;
    }
    // inside the car: the back door swings open on Mia beaming at him, his bag beside her, his hand reaching in
    const v = u - tTurn - 0.06, op = mj(clamp(v / 0.3));
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#3b4a5a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#cfe6f4'; g.fillRect(0, 260, W, 180);
    g.fillStyle = '#4b596b'; g.fillRect(0, 440, W, 1100);
    g.fillStyle = '#8a5a2e'; R(g, 640, 930, 300, 240, 26); g.fill(); g.strokeStyle = '#6b3f1f'; g.lineWidth = 16; g.beginPath(); g.moveTo(680, 930); g.quadraticCurveTo(790, 780, 900, 930); g.stroke();
    g.fillStyle = '#7d8794'; R(g, 130, 620, 520, 640, 120); g.fill();
    g.fillStyle = '#2aa79b'; g.beginPath(); g.moveTo(110, 700); g.quadraticCurveTo(390, 520, 670, 700); g.lineTo(650, 760); g.quadraticCurveTo(390, 600, 130, 760); g.closePath(); g.fill();
    g.fillStyle = D.PEOPLE.mia.suit; R(g, 230, 1000, 320, 220, 90); g.fill();
    g.save(); g.translate(390, 880 + Math.sin(v * 9) * 4 * op); g.rotate(-0.06); g.scale(0.95, 0.95); D.babyFace(g, { mode: op > 0.4 ? 'beam' : 'calm' }); g.restore();
    // daylight from the opening door
    g.fillStyle = `rgba(255,244,214,${0.35 * (1 - op)})`; g.fillRect(0, 0, W, H);
    const L = D.PEOPLE.dad, reach = mj(clamp((v - 0.2) / 0.5));
    if (v > 0.2) D.arm(g, [1180, 1500], [lerp(1100, 660, reach), lerp(1420, 1140, reach)], { a: 330, b: 300, side: -1, w: 110, sleeve: L.shirt, sleeveD: L.shirtD, skin: L.skin, skinD: L.skinD, pose: 'open', rot: Math.PI + 0.6, hs: 4.2 });
    // the door frame, swinging out of the way
    g.fillStyle = 'rgba(22,128,85,1)'; g.fillRect(0, 0, 70, H); g.fillRect(lerp(80, 1010, op), 0, 1080 - lerp(80, 1010, op), H);
  }

  // ------------------------------------------------------------------ the film
  C.scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = C.canvas(root); },
    run(t, b, S) {
      const g = S.g, TT = times();
      clear(g);
      g.save();
      if (t < TT.elim) shotSearch(g, t);
      else if (t < TT.answer) shotElim(g, t);
      else if (t < TT.call) shotAnswer(g, t);
      else if (t < TT.rise) shotCall(g, t);
      else if (t < TT.map) shotRise(g, t);
      else if (t < TT.drive) shotMap(g, t);
      else if (t < TT.park) shotDrive(g, t);
      else if (t < TT.ringing) shotPark(g, t);
      else if (t < TT.look) shotDesk(g, t);
      else if (t < TT.rescue) shotLook(g, t);
      else if (t < TT.morning) shotRescue(g, t);
      else if (t < TT.walk) shotMorning(g, t);
      else shotWalk(g, t);
      g.restore();
    },
  });

  UI.endcard();
  C.start();
})();
