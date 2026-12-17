// Reel 85 · The Doorway. A sunny café, an earthquake, three picks. Every shot is a pure function of t (seek-safe):
// no timers, no Math.random, nothing kept between frames. The clock comes from the placed voice (film/words.js).
(() => {
  const { put, scene, canvas, clamp, lerp, mulberry32 } = C;
  const K = window.KIT, U = window.UI, D = window.D;
  const { key, sm, eOut, eIn, ramp, ell, rr, poly, lg, rg, shade, txt, chip, header, label, stopwatch, marks, CH, headFront, headSide, arm, leg, hand, limb, ik, mug, lamp, drawShade, shards, impact, dust, wob, TAU } = D;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn'];
  const W = 1080, H = 1920;

  // ------------------------------------------------------------------ the clock, from the placed words
  const WS = window.WORDS || [];
  const ps = (p, d) => { const w = WS.filter((x) => x.p === p); return w.length ? w[0].t0 : d; };
  const pe = (p, d) => { const w = WS.filter((x) => x.p === p); return w.length ? w[w.length - 1].t1 : d; };
  const wt = (p, word, d, n = 0) => { const w = WS.filter((x) => x.p === p && x.w.toLowerCase().replace(/[^a-z'-]/g, '') === word); return w[n] ? w[n].t0 : d; };
  const T = {};
  T.run = wt('n01', 'run', 0.81); T.door = wt('n01', 'doorway', 1.9); T.table = wt('n01', 'table', 2.75);
  T.b0 = ps('b01', 4.22); T.b1 = pe('b01', 6.3);
  T.n02 = ps('n02', 7.21);
  T.pick = 9.6;                          // the stopwatch runs out
  T.big = 9.68;                          // the strong shaking
  T.out1 = 10.0; T.out2 = 13.3; T.out3 = 16.1;
  T.hits = wt('n05', 'hits', 18.0); T.crash = wt('n05', 'the', 17.61, 1) - 0.09; T.snap = T.crash - 0.42;   // the hit in the pause after "table,", then "the lamp hits wood" 
  T.slide = 19.6; T.stop = 22.7;
  T.after = 25.15; T.under = 25.62; T.afterEnd = 28.5; T.laugh = 29.0;
  T.chat = 31.2; T.selfie = 37.9; T.flash = ps('n09', 38.43) - 0.2; T.chat2 = 39.3; T.drop = wt('n09', 'new', 39.78) - 0.12;   // the shutter in the gap before the line
  T.heart = 41.0; T.end = C.bt('end');
  const thisW = WS.filter((x) => x.p === 'n08' && /^this/i.test(x.w))[0];
  T.tap = (thisW ? thisW.t1 : 34.1) + 0.02; T.open = T.tap + 0.16; T.close = pe('n08', 37.65) - 0.2;      // the tap in the pause after "like this:" 
  window.T85 = T;

  // the quake's strength: moderate to the pick, strong to the stop, quiet, then the aftershock
  function amp(t) {
    if (t < T.pick) return 1.0;
    if (t < T.stop - 0.4) return lerp(1.0, 2.4, ramp(t, T.pick, T.big + 0.12, 'out'));
    if (t < T.stop) return lerp(2.4, 0, ramp(t, T.stop - 0.4, T.stop, 'mj'));
    if (t < T.after) return 0;
    if (t < T.afterEnd) return 1.35 * ramp(t, T.after, T.after + 0.35, 'out') * (1 - ramp(t, T.afterEnd - 1.1, T.afterEnd, 'mj'));
    return 0;
  }
  const quake = (t, seed, k = 1) => amp(t) * k * wob(t, seed);
  T.amp = amp;

  // ------------------------------------------------------------------ people (front and side), built from draw.js
  // units: a head is ~420 tall and ~300 wide at s = 1; a standing person is ~1750 tall
  const SH = 170;                                             // half the shoulder width (front)
  // where figFront puts the chest, the shoulders and the head's centre (callers aim hands at the head with it)
  function skel(P) {
    const s = P.s, lean = P.lean || 0, tilt = P.tilt || 0;
    const chest = [P.x + Math.sin(lean) * 500 * s, P.y - Math.cos(lean) * 500 * s];
    const shL = [chest[0] - SH * s * Math.cos(lean), chest[1] - SH * s * Math.sin(lean) + 30 * s], shR = [chest[0] + SH * s * Math.cos(lean), chest[1] + SH * s * Math.sin(lean) + 30 * s];
    const neck = [chest[0] + Math.sin(lean) * 40 * s, chest[1] - 40 * s];
    const hc = [neck[0] + Math.sin(lean + tilt) * 210 * s + (P.headDx || 0) * s, neck[1] - 200 * s + (P.headDy || 0) * s];
    return { chest, shL, shR, neck, hc };
  }
  // a front-facing person. P: { x, y (the pelvis), s, ch, who, lean, face, armL/armR: { to, pose, bend, thumb }, legL/legR: { to },
  // seated / crouch, torsoOnly, apron }
  function figFront(g, P) {
    const { ch, who, s } = P;
    const lean = P.lean || 0, tilt = P.tilt || 0;
    const pel = [P.x, P.y], { chest, shL, shR, neck, hc } = skel(P);
    const hipL = [pel[0] - 95 * s, pel[1]], hipR = [pel[0] + 95 * s, pel[1]];
    const legO = { len: 410 * s * (P.legScale || 1), shin: 390 * s * (P.legScale || 1), w: 150 * s };
    // legs
    const frontLeg = (hip, to, side) => {      // a front-view leg: straight on screen with a slight outward bow at the knee
      const d = Math.hypot(to[0] - hip[0], to[1] - hip[1]), L = legO.len + legO.shin, reach = Math.min(d, L * 0.999);
      const ux = (to[0] - hip[0]) / (d || 1), uy = (to[1] - hip[1]) / (d || 1), foot = [hip[0] + ux * reach, hip[1] + uy * reach];
      const bow = Math.sqrt(Math.max(0, (L / 2) ** 2 - (reach / 2) ** 2)) * 0.25;
      const knee = [(hip[0] + foot[0]) / 2 + side * bow, (hip[1] + foot[1]) / 2];
      limb(g, hip, knee, foot, legO.w, legO.w * 0.82, legO.w * 0.64, ch.legs);
      g.save(); g.translate(foot[0], foot[1]); rr(g, -legO.w * 0.62 + side * legO.w * 0.18, -legO.w * 0.2, legO.w * 1.24, legO.w * 0.6, legO.w * 0.3); g.fillStyle = ch.shoe; g.fill(); g.restore();
    };
    if (P.legL) frontLeg(hipL, P.legL.to, -1);
    if (P.legR) frontLeg(hipR, P.legR.to, 1);
    if (P.lowerBody) { rr(g, pel[0] - 150 * s, pel[1] - 20 * s, 300 * s, H, 40 * s); g.fillStyle = shade(ch.top, -0.12); g.fill(); }
    // arms behind the body (when asked)
    const armO = (A, side) => ({ len: 300 * s, fore: 285 * s, w: 104 * s, hand: 190 * s, sleeve: who === 'barista' ? 'short' : 'long', bend: A.bend ?? side, pose: A.pose || 'open', thumb: A.thumb ?? -side, handAng: A.handAng || 0, screen: A.screen });
    const back = [];
    if (P.armL && P.armL.behind) back.push(() => arm(g, ch, shL, P.armL.to, armO(P.armL, -1)));
    if (P.armR && P.armR.behind) back.push(() => arm(g, ch, shR, P.armR.to, armO(P.armR, 1)));
    back.forEach((f) => f());
    // torso
    g.save();
    const tw = SH * s + 18 * s, hw = 150 * s;
    g.beginPath();
    g.moveTo(shL[0] - 18 * s, shL[1] - 10 * s);
    g.quadraticCurveTo(chest[0], chest[1] - 40 * s, shR[0] + 18 * s, shR[1] - 10 * s);
    g.quadraticCurveTo(shR[0] + 30 * s, lerp(shR[1], pel[1], 0.5), pel[0] + hw, pel[1] + 30 * s);
    g.lineTo(pel[0] - hw, pel[1] + 30 * s);
    g.quadraticCurveTo(shL[0] - 30 * s, lerp(shL[1], pel[1], 0.5), shL[0] - 18 * s, shL[1] - 10 * s);
    g.closePath();
    g.fillStyle = lg(g, chest[0] - tw, 0, chest[0] + tw, 0, [0, shade(ch.top, -0.08)], [0.5, ch.top], [1, shade(ch.top, -0.16)]); g.fill();
    if (who === 'barista') {        // the apron: a bib and straps
      g.beginPath(); g.moveTo(chest[0] - 92 * s, chest[1] + 40 * s); g.lineTo(chest[0] + 92 * s, chest[1] + 40 * s);
      g.lineTo(pel[0] + 128 * s, pel[1] + 30 * s); g.lineTo(pel[0] - 128 * s, pel[1] + 30 * s); g.closePath(); g.fillStyle = ch.apron; g.fill();
      g.strokeStyle = ch.apron; g.lineWidth = 16 * s; g.beginPath(); g.moveTo(chest[0] - 86 * s, chest[1] + 44 * s); g.lineTo(chest[0] - 60 * s, chest[1] - 24 * s); g.moveTo(chest[0] + 86 * s, chest[1] + 44 * s); g.lineTo(chest[0] + 60 * s, chest[1] - 24 * s); g.stroke();
      rr(g, chest[0] - 60 * s, pel[1] - 150 * s, 120 * s, 70 * s, 10 * s); g.fillStyle = ch.apronD; g.fill();       // the pocket
    }
    if (who === 'friend' || who === 'you') {   // a hoodie's pocket and strings
      rr(g, pel[0] - 110 * s, pel[1] - 170 * s, 220 * s, 110 * s, 24 * s); g.fillStyle = shade(ch.top, -0.1); g.fill();
      g.strokeStyle = ch.topH || shade(ch.top, 0.3); g.lineWidth = 8 * s; g.lineCap = 'round';
      g.beginPath(); g.moveTo(chest[0] - 34 * s, chest[1] - 10 * s); g.lineTo(chest[0] - 40 * s, chest[1] + 110 * s); g.moveTo(chest[0] + 34 * s, chest[1] - 10 * s); g.lineTo(chest[0] + 40 * s, chest[1] + 110 * s); g.stroke();
    }
    g.restore();
    // neck + head
    if (P.armL && P.armL.mid) arm(g, ch, shL, P.armL.to, armO(P.armL, -1));
    if (P.armR && P.armR.mid) arm(g, ch, shR, P.armR.to, armO(P.armR, 1));
    rr(g, neck[0] - 56 * s, neck[1] - 70 * s, 112 * s, 110 * s, 30 * s); g.fillStyle = ch.skinD; g.fill();
    if (who === 'friend' || who === 'you') { g.beginPath(); g.ellipse(neck[0], neck[1] + 24 * s, 150 * s, 46 * s, 0, Math.PI, TAU); g.fillStyle = shade(ch.top, -0.18); g.fill(); }
    headFront(g, ch, hc[0], hc[1], s, { ...(P.face || {}), tilt: lean + tilt }, who);
    // arms in front
    const out = {};
    if (P.armL && !P.armL.behind && !P.armL.mid) out.L = arm(g, ch, shL, P.armL.to, armO(P.armL, -1));
    if (P.armR && !P.armR.behind && !P.armR.mid) out.R = arm(g, ch, shR, P.armR.to, armO(P.armR, 1));
    out.head = hc; out.shL = shL; out.shR = shR; out.chest = chest;
    return out;
  }

  // a side-on person facing dir (+1 right). P: { x, y (the pelvis), s, ch, who, dir, lean (rad, + forward), face,
  // armF / armB: { to, pose, bend }, legF / legB: { to, bend } }
  function figSide(g, P) {
    const { ch, who, s } = P, dir = P.dir || 1;
    const lean = P.lean || 0;
    const pel = [P.x, P.y];
    const sho = [P.x + dir * Math.sin(lean) * 500 * s, P.y - Math.cos(lean) * 500 * s];
    const legO = { len: 410 * s, shin: 390 * s, w: 150 * s, dir };
    const armO = (A, back) => ({ len: 300 * s, fore: 285 * s, w: 100 * s, hand: 185 * s, sleeve: who === 'barista' ? 'short' : 'long', bend: A.bend ?? -dir, pose: A.pose || 'fist', thumb: A.thumb ?? (back ? dir : -dir), handAng: A.handAng || 0 });
    const shB = [sho[0] - dir * 14 * s, sho[1] + 6 * s], shF = [sho[0] + dir * 10 * s, sho[1] + 10 * s];
    // the far arm and leg, a shade darker
    const chB = { ...ch, top: shade(ch.top, -0.14), legs: shade(ch.legs, -0.14), skin: shade(ch.skin, -0.1) };
    if (P.armB) arm(g, chB, shB, P.armB.to, armO(P.armB, true));
    if (P.legB) leg(g, chB, [pel[0] - dir * 10 * s, pel[1]], P.legB.to, { ...legO, bend: P.legB.bend ?? dir, footAng: P.legB.footAng || 0 });
    // torso: a bean from the shoulder to the hips
    const ang = Math.atan2(sho[1] - pel[1], sho[0] - pel[0]), L = Math.hypot(sho[0] - pel[0], sho[1] - pel[1]);
    g.save(); g.translate(pel[0], pel[1]); g.rotate(ang);
    g.beginPath(); g.moveTo(-10 * s, -130 * s * dir); g.quadraticCurveTo(L * 0.5, -170 * s * dir, L + 30 * s, -110 * s * dir);
    g.quadraticCurveTo(L + 80 * s, 0, L + 30 * s, 110 * s * dir); g.quadraticCurveTo(L * 0.5, 150 * s * dir, -10 * s, 140 * s * dir);
    g.quadraticCurveTo(-60 * s, 0, -10 * s, -130 * s * dir); g.closePath();
    g.fillStyle = ch.top; g.fill();
    if (who === 'barista') { g.beginPath(); g.moveTo(L * 0.1, 130 * s * dir); g.lineTo(L * 0.85, 120 * s * dir); g.lineTo(L * 0.85, 150 * s * dir); g.lineTo(-20 * s, 160 * s * dir); g.closePath(); g.fillStyle = ch.apron; g.fill(); }
    g.restore();
    if (P.legF) leg(g, ch, [pel[0] + dir * 10 * s, pel[1]], P.legF.to, { ...legO, bend: P.legF.bend ?? dir, footAng: P.legF.footAng || 0 });
    // neck, head
    const neck = [sho[0] + dir * Math.sin(lean) * 40 * s, sho[1] - 30 * s];
    g.save(); g.translate(neck[0], neck[1]); g.rotate(dir * lean * 0.7); rr(g, -44 * s, -80 * s, 88 * s, 110 * s, 28 * s); g.fillStyle = ch.skinD; g.fill(); g.restore();
    const hc = [neck[0] + dir * (Math.sin(lean) * 160 + 30) * s + (P.headDx || 0) * s * dir, neck[1] - Math.cos(lean) * 190 * s + (P.headDy || 0) * s];
    if (who === 'friend' || who === 'you') { g.save(); g.translate(neck[0] - dir * 40 * s, neck[1] + 10 * s); g.rotate(dir * lean); ell(g, 0, 0, 90 * s, 50 * s); g.fillStyle = shade(ch.top, -0.12); g.fill(); g.restore(); }
    headSide(g, ch, hc[0], hc[1], s * 0.92, { ...(P.face || {}), tilt: (P.headTilt || 0) + lean * 0.4 }, who, dir);
    let out = { head: hc, sho, pel };
    if (P.armF) out.F = arm(g, ch, shF, P.armF.to, armO(P.armF, false));
    return out;
  }

  // a run cycle for figSide: targets relative to the pelvis and shoulder, at phase ph (radians), stride in units
  function runTargets(P, ph, k = 1) {
    const s = P.s, dir = P.dir || 1, st = 330 * s * k;
    const foot = (o) => { const a = ph + o; return [P.x + dir * Math.sin(a) * st, P.y + 770 * s - Math.max(0, Math.cos(a)) * 150 * s * k]; };
    const sho = [P.x + dir * Math.sin(P.lean || 0) * 500 * s, P.y - Math.cos(P.lean || 0) * 500 * s];
    const handT = (o) => { const a = ph + o; return [sho[0] + dir * (Math.sin(a) * 260 * k + 120) * s, sho[1] + (380 - Math.cos(a) * 80 * k) * s]; };
    return { legF: { to: foot(0) }, legB: { to: foot(Math.PI) }, armF: { to: handT(Math.PI), pose: 'fist', bend: -dir }, armB: { to: handT(0), pose: 'fist', bend: -dir } };
  }

  // the season's thief, tiny: crouched in the open, both hands holding his maroon cap on (side-ish view)
  function thiefTiny(g, x, y, s, t) {
    const ch = CH.thief;
    g.save(); g.translate(x, y); g.scale(s, s);
    const bob = Math.sin(t * 9) * 2;
    // crouched body
    ell(g, 0, 6, 60, 12); g.fillStyle = 'rgba(40,30,20,0.25)'; g.fill();
    rr(g, -40, -70 + bob, 80, 70, 30); g.fillStyle = ch.legs; g.fill();
    rr(g, -44, -150 + bob, 88, 100, 36); g.fillStyle = ch.top; g.fill();
    ell(g, 0, -190 + bob, 42, 44); g.fillStyle = ch.skin; g.fill();
    ell(g, 26, -186 + bob, 5, 5); g.fillStyle = '#2a1710'; g.fill();          // the mole, a dot at this size
    // the cap, brim forward
    g.beginPath(); g.ellipse(0, -212 + bob, 46, 30, 0, Math.PI, TAU); g.fillStyle = ch.cap; g.fill();
    rr(g, 10, -218 + bob, 62, 12, 6); g.fillStyle = ch.capD; g.fill();
    // arms up to the cap
    g.strokeStyle = ch.top; g.lineWidth = 22; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-30, -136 + bob); g.lineTo(-56, -190 + bob); g.lineTo(-30, -224 + bob); g.moveTo(30, -136 + bob); g.lineTo(52, -196 + bob); g.lineTo(28, -226 + bob); g.stroke();
    g.restore();
  }

  // ------------------------------------------------------------------ shot A: the café from your seat (0 → out1)
  const SET = {};
  const VP = [600, 820];
  const wallTop = (x) => VP[1] - 460 * (VP[0] - x) / 270, wallBot = (x) => VP[1] + 240 * (VP[0] - x) / 270;
  function buildCafe() {
    const c = document.createElement('canvas'); c.width = W + 200; c.height = H + 200;
    const g = c.getContext('2d'); g.translate(100, 100);
    // ceiling: warm wood planks
    g.fillStyle = '#9a5f36'; g.fillRect(-100, -100, W + 200, 470);
    g.strokeStyle = 'rgba(60,30,14,0.35)'; g.lineWidth = 4; for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(VP[0] + i * 40, 360); g.lineTo(VP[0] + i * 260, -100); g.stroke(); }
    g.fillStyle = '#7b4826'; g.fillRect(-100, 352, W + 200, 14);
    // back wall
    g.fillStyle = lg(g, 0, 360, 0, 1060, [0, '#ffe3b8'], [1, '#ffd29a']); g.fillRect(330, 360, W - 230, 700);
    // teal tile wainscot
    g.fillStyle = '#22a99a'; g.fillRect(330, 880, W - 230, 180);
    g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 2; for (let x = 330; x < W + 100; x += 34) { g.beginPath(); g.moveTo(x, 880); g.lineTo(x, 1060); g.stroke(); } for (let y = 880; y < 1060; y += 34) { g.beginPath(); g.moveTo(330, y); g.lineTo(W + 100, y); g.stroke(); }
    g.fillStyle = '#178a7d'; g.fillRect(330, 872, W - 230, 10);
    // shelves with jars behind the counter
    for (const sy of [520, 640]) { g.fillStyle = '#a4653a'; g.fillRect(400, sy, 360, 14); for (let i = 0; i < 7; i++) { const jx = 418 + i * 50, jh = 40 + ((i * 37) % 24); rr(g, jx, sy - jh, 34, jh, 8); g.fillStyle = ['#ff7a5c', '#ffd23c', '#7cc4ff', '#9be39d', '#ffb0c8', '#ffe8a8', '#a7a0ff'][i]; g.fill(); } }
    // a chalk menu board (drawn squiggles, no words)
    rr(g, 400, 690, 360, 150, 10); g.fillStyle = '#2b3330'; g.fill(); g.strokeStyle = '#a4653a'; g.lineWidth = 8; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(426, 722 + i * 30); for (let k = 0; k < 9; k++) g.lineTo(436 + k * 28 + (k % 2) * 6, 722 + i * 30 + ((k * 7 + i) % 3) * 3); g.stroke(); }
    // the kitchen doorway (its swing door is drawn live): the opening x 800–960, y 560–1060
    g.fillStyle = '#6b4a36'; g.fillRect(786, 546, 188, 514);
    g.fillStyle = lg(g, 0, 560, 0, 1060, [0, '#3d3a40'], [1, '#2c2a30']); g.fillRect(800, 560, 160, 500);
    // the kitchen beyond: a steel shelf with pans, tiles
    g.fillStyle = 'rgba(255,255,255,0.07)'; for (let y = 600; y < 1060; y += 40) g.fillRect(800, y, 160, 2);
    g.fillStyle = '#9aa3ad'; g.fillRect(806, 700, 148, 8);
    for (let i = 0; i < 3; i++) { ell(g, 840 + i * 44, 690, 18, 18); g.fillStyle = '#c9d0d6'; g.fill(); rr(g, 848 + i * 44, 686, 22, 6, 3); g.fillStyle = '#2a2a2e'; g.fill(); }
    counterFront(g);
    // floor (warm planks, in perspective)
    g.fillStyle = '#e0a463'; poly(g, [[330, 1060], [W + 100, 1060], [W + 100, H + 100], [-100, H + 100], [-100, wallBot(-100)]]); g.fill();
    g.strokeStyle = 'rgba(140,80,30,0.3)'; g.lineWidth = 3; for (let i = -14; i < 16; i++) { g.beginPath(); g.moveTo(VP[0] + i * 46, 1060); g.lineTo(VP[0] + i * 300, H + 100); g.stroke(); }
    // the street front (the left wall): big windows, the glass door, sunlight
    const top = (x) => wallTop(x), bot = (x) => wallBot(x);
    g.fillStyle = '#f7d7a6'; poly(g, [[-100, top(-100)], [330, 360], [330, 1060], [-100, bot(-100)]]); g.fill();
    // window panes (sky, the street across)
    const pane = (xa, xb, fa, fb) => {      // fractions of the wall's height from the floor
      const P = [[xa, bot(xa) - (bot(xa) - top(xa)) * fb], [xb, bot(xb) - (bot(xb) - top(xb)) * fb], [xb, bot(xb) - (bot(xb) - top(xb)) * fa], [xa, bot(xa) - (bot(xa) - top(xa)) * fa]];
      poly(g, P); g.fillStyle = lg(g, 0, P[0][1], 0, P[3][1], [0, '#8fd8ff'], [0.62, '#cdeeff'], [0.63, '#f6c9c0'], [1, '#e9b8ab']); g.fill();
      g.strokeStyle = '#7a4a2a'; g.lineWidth = 10; g.stroke();
      return P;
    };
    pane(-100, 60, 0.18, 0.86);
    pane(230, 322, 0.18, 0.86);
    // the glass door, x 70–210
    const D0 = 70, D1 = 210, dtop = (x) => bot(x) - (bot(x) - top(x)) * 0.64;
    poly(g, [[D0, dtop(D0)], [D1, dtop(D1)], [D1, bot(D1)], [D0, bot(D0)]]); g.fillStyle = lg(g, 0, dtop(D0), 0, bot(D0), [0, '#9fdcff'], [0.55, '#d7f2ff'], [0.56, '#cfcfc8'], [1, '#bdbdb4']); g.fill();
    g.strokeStyle = '#2f6f63'; g.lineWidth = 14; g.stroke();
    g.strokeStyle = '#c9c9c0'; g.lineWidth = 8; g.beginPath(); g.moveTo(D1 - 30, lerp(dtop(D1), bot(D1), 0.52)); g.lineTo(D1 - 30, lerp(dtop(D1), bot(D1), 0.62)); g.stroke();   // the handle
    SET.door = { D0, D1, dtop, bot };
    // sunlight through the windows: soft shafts across the floor
    g.globalCompositeOperation = 'lighter';
    for (const [a, b2] of [[-60, 40], [240, 320]]) { poly(g, [[a, bot(a) - 40], [b2, bot(b2) - 30], [b2 + 700, H + 100], [a + 500, H + 100]]); g.fillStyle = 'rgba(255,214,140,0.16)'; g.fill(); }
    g.globalCompositeOperation = 'source-over';
    // a plant in the corner
    rr(g, 300, 980, 60, 80, 8); g.fillStyle = '#e07a4a'; g.fill();
    for (let i = 0; i < 7; i++) { g.save(); g.translate(330, 980); g.rotate(-1.1 + i * 0.36); ell(g, 0, -60, 16, 60); g.fillStyle = i % 2 ? '#3aa75a' : '#2f8f4c'; g.fill(); g.restore(); }
    SET.cafe = c;
  }

  // the counter: wood top, teal front (drawn in the set, and again over the barista while she's behind it)
  function counterFront(g) {
    g.fillStyle = '#c07a42'; poly(g, [[372, 862], [784, 862], [790, 892], [366, 892]]); g.fill();
    g.fillStyle = '#1a9a8c'; g.fillRect(366, 892, 424, 196);
    g.fillStyle = 'rgba(255,255,255,0.12)'; for (let x = 380; x < 790; x += 52) g.fillRect(x, 902, 6, 176);
    // a till, cake stand on the counter
    rr(g, 690, 812, 70, 52, 8); g.fillStyle = '#3c3c44'; g.fill(); rr(g, 700, 800, 50, 18, 4); g.fillStyle = '#8fd3ff'; g.fill();
    ell(g, 450, 850, 46, 10); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.ellipse(450, 840, 40, 30, 0, Math.PI, TAU); g.fillStyle = 'rgba(220,240,255,0.7)'; g.fill(); ell(g, 450, 834, 24, 12); g.fillStyle = '#ff9db5'; g.fill();
  }

  // the table from your seat: the top from the far edge (y 1240) to the bottom of the frame
  function tableTop(g) {
    g.fillStyle = lg(g, 0, 1240, 0, H, [0, '#d99654'], [1, '#c37c3e']);
    poly(g, [[130, 1240], [950, 1240], [1240, H + 40], [-160, H + 40]]); g.fill();
    g.strokeStyle = 'rgba(120,64,24,0.22)'; g.lineWidth = 3;
    for (let i = 0; i < 9; i++) { g.beginPath(); const y0 = 1262 + i * 76 + i * i * 4; g.moveTo(-160, y0); g.bezierCurveTo(300, y0 - 12, 700, y0 + 14, 1240, y0 - 4); g.stroke(); }
    g.fillStyle = '#9a5c2c'; poly(g, [[130, 1240], [950, 1240], [954, 1254], [126, 1254]]); g.fill();      // the far edge
  }

  // your two arms, from the bottom corners, round your mug
  // your two arms, in from the bottom corners, round your mug (purple sleeves, cuffs, both hands wrapped on it)
  function yourHands(g, t, cx, cy, o = {}) {
    const ch = CH.you;
    mug(g, cx, cy + 60, 196, 184, { col: '#ff6b57', slop: o.slop || 0, handle: 1 });
    arm(g, ch, [-60, 2460], [cx - 112, cy - 6], { len: 520, fore: 500, w: 170, hand: 196, sleeve: 'long', bend: -1, pose: 'cup', thumb: 1, handAng: -0.15 });
    arm(g, ch, [1140, 2460], [cx + 112, cy - 6], { len: 520, fore: 500, w: 170, hand: 196, sleeve: 'long', bend: 1, pose: 'cup', thumb: -1, handAng: 0.15 });
  }

  function shotA(g, t) {
    if (!SET.cafe) buildCafe();
    const a = amp(t), drift = key(t, [[0, [0, 0]], [3.3, [0, 0]], [4.4, [-20, 0]], [6.2, [14, -6]], [7.0, [0, -20]], [9.6, [0, -14]]]);
    const sx = quake(t, 1) * 7 + drift[0], sy = quake(t, 2) * 5 + drift[1];
    const rot = 0.024 * Math.cos(TAU * 0.62 * t) * a + quake(t, 3) * 0.004;          // the room rocks: tilted on frame 0
    g.save(); g.translate(W / 2, H / 2); g.rotate(rot); g.translate(-W / 2 + sx, -H / 2 + sy);
    g.drawImage(SET.cafe, -100, -100);
    // jars toppling off the top shelf, dust falling from the ceiling
    for (const [jx, ph, col] of [[700, 0, '#ffb0c8'], [740, 0.9, '#a7a0ff']]) {
      const tip = Math.sin(TAU * 1.3 * t + ph) * 0.45 * a;
      g.save(); g.translate(jx, 520); g.rotate(tip); rr(g, -17, -56, 34, 56, 8); g.fillStyle = col; g.fill(); g.restore();
      marks(g, jx, 492, 30, 1, { n: 1, lw: 3, a: 0.7 });
    }
    const dr = mulberry32(17);
    for (let i = 0; i < 16; i++) {
      const x0 = 120 + dr() * 860, per = 1.4 + dr() * 1.2, ph = dr() * per, u = ((t + ph) % per) / per;
      ell(g, x0 + Math.sin(u * 7 + i) * 10, 360 + u * 760, 3 + dr() * 3, 3 + dr() * 3); g.fillStyle = `rgba(250,236,214,${0.75 * (1 - u) * Math.min(1, a)})`; g.fill();
    }
    // ---- the swing door, ajar into the kitchen behind her, rattling; then the barista in front of it
    const dsw = 0.5 + 0.12 * quake(t, 9);
    g.fillStyle = '#b97a4a'; poly(g, [[960, 560], [960 - 70 * dsw, 590], [960 - 70 * dsw, 1030], [960, 1060]]); g.fill();
    baristaA(g, t);
    // ---- the friend
    friendA(g, t);
    // ---- the lamp over your table: swung hard on frame 0, motion arcs behind it
    const ang = 0.34 * Math.cos(TAU * 0.55 * t) * (0.75 + 0.25 * a) + quake(t, 5) * 0.03 + (t > 6.4 ? 0.12 * Math.sin(TAU * 0.9 * (t - 6.4)) * ramp(t, 6.4, 6.8) : 0);
    const vel = -0.34 * TAU * 0.55 * Math.sin(TAU * 0.55 * t);
    lampTop(g, t, ang, vel);
    // ---- the table, the things on it, your hands
    tableTop(g);
    const hop = (f, h, ph = 0) => Math.max(0, Math.cos(TAU * f * t + ph)) * h * a;
    // the friend's yellow mug: up off the table on frame 0, its shadow left behind
    const yh = hop(3.1, 34);
    ell(g, 680, 1302, 46, 9); g.fillStyle = 'rgba(80,40,10,0.25)'; g.fill();
    mug(g, 680 + quake(t, 11) * 6, 1300 - yh, 92, 86, { col: '#ffc93c', handle: -1, slop: Math.cos(TAU * 3.1 * t) * 0.8 * a, rot: quake(t, 12) * 0.25 });
    if (yh > 6) { g.strokeStyle = 'rgba(60,36,18,0.55)'; g.lineWidth = 4; g.lineCap = 'round'; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(680 + k * 26, 1306 - yh * 0.25); g.lineTo(680 + k * 26, 1306 - yh * 0.25 + 18); g.stroke(); } }
    // sugar jar (glass, white cubes), walking
    const jh = hop(2.6, 20, 1.3), jx = 360 + 10 * Math.sin(t * 2.1) * a + t * 3, jy = 1320 - jh;
    g.save(); g.translate(jx, jy); g.rotate(quake(t, 13) * 0.2);
    rr(g, -36, -84, 72, 84, 14); g.fillStyle = 'rgba(220,240,255,0.75)'; g.fill(); for (let i = 0; i < 5; i++) { rr(g, -26 + (i % 3) * 18, -30 - Math.floor(i / 3) * 18, 15, 15, 3); g.fillStyle = '#fff'; g.fill(); } rr(g, -40, -96, 80, 16, 6); g.fillStyle = '#ff6b57'; g.fill();
    g.restore();
    marks(g, jx, jy - 50, 44, 1, { n: 2, lw: 4 });
    ell(g, 250, 1470, 130, 36); g.fillStyle = '#fffaf0'; g.fill(); ell(g, 250, 1462, 96, 24); g.fillStyle = '#f3ead8'; g.fill();
    g.save(); g.translate(240, 1452 - hop(2.8, 16, 0.6)); g.rotate(-0.1 + quake(t, 14) * 0.15); g.beginPath(); g.moveTo(-70, 0); g.quadraticCurveTo(0, -60, 70, 0); g.quadraticCurveTo(0, 18, -70, 0); g.fillStyle = '#e8a24c'; g.fill(); g.restore();
    blueCup(g, t, a);
    yourHands(g, t, 540 + quake(t, 7) * 6, 1690 + quake(t, 8) * 5, { slop: Math.cos(TAU * 2.4 * t) * 0.9 * Math.min(1, a) });
    g.restore();
    overlaysA(g, t);
  }

  // the lamp over your table, close: hung from the ceiling just over you, big at the top of the frame, motion arcs behind it
  function lampTop(g, t, ang, vel) {
    const px = 540, py = -420, len = 560, sz = 250;
    g.save(); g.strokeStyle = 'rgba(60,36,18,0.55)'; g.lineWidth = 8; g.lineCap = 'round';
    for (let i = 1; i <= 3; i++) { const a0 = Math.PI / 2 - ang, a1 = a0 + (vel >= 0 ? 1 : -1) * (0.06 + i * 0.06); g.globalAlpha = 0.85 - i * 0.22; g.beginPath(); g.arc(px, py, len + sz * 0.55, Math.min(a0, a1), Math.max(a0, a1)); g.stroke(); }
    g.restore();
    lamp(g, px, py, len, sz, ang);
  }

  // the blue cup at the table's right: hops toward the edge, tips off at 6.7 s and smashes below the frame
  function blueCup(g, t, a) {
    const t0 = 6.5, x0 = 150, y0 = 1380;
    if (t < t0) { mug(g, x0 - (t / t0) * 50, y0 - Math.max(0, Math.sin(TAU * 2.9 * t)) * 14, 84, 78, { col: '#3d8bff', handle: -1 }); return; }
    const d = t - t0, fall = Math.max(0, d - 0.18);
    const x = x0 - 50 - d * 150, y = y0 + 3600 * fall * fall, r = -Math.min(1.7, d * 4.5);
    if (y < 2000) mug(g, x, y, 84, 78, { col: '#3d8bff', handle: -1, rot: r });
  }

  // the barista in shot A (small, far)
  function baristaA(g, t) {
    const ch = CH.barista, s = 0.25;
    // positions: behind the counter (x 640) → the doorway (x 880); she turns to face us and braces
    const go = T.b0 - 0.75;                                   // she steps back into the doorway just before her line
    const xk = key(t, [[0, 640], [go, 640], [go + 0.6, 866, 'mj']]);
    const inDoor = ramp(t, go + 0.35, go + 0.6);
    const yk = key(t, [[0, 1040], [go + 0.6, 1056]]);
    const look = t < go ? [quake(t, 31) * 4, 0] : [0, 2];
    const talk = mouthAt(t, 'b01');
    const face = { eyes: t > go ? 'wide' : 'open', brows: t > go ? 'up' : 'worried', mouth: talk || (t > T.b1 ? 'grit' : 'rest'), look };
    // her arms: before, hands on the counter; in the doorway, up to the frame on either side
    const hx = 880;
    // she dashes from behind the counter into the doorway (steps, not a slide) and stands in it, fists at her sides.
    // (the doorway is too narrow at this size for a brace on both jambs to read: it reads as hands up; shot C shows the brace)
    const shY = yk - 500 * s + 30 * s;                                   // her shoulders' height
    const walk = clamp((t - go) / 0.6, 0, 1), ph = walk * 3 * Math.PI, sw = Math.sin(ph);
    const P = {
      x: xk + quake(t, 41) * 2, y: yk, s, ch, who: 'barista', face,
      armL: { to: [xk - 52 + 8 * sw, shY + 143], pose: 'fist', bend: -1 },
      armR: { to: [xk + 52 + 8 * sw, shY + 143], pose: 'fist', bend: 1 },
      legL: { to: [xk - 50, yk + 300 - Math.max(0, sw) * 16] }, legR: { to: [xk + 50, yk + 300 - Math.max(0, -sw) * 16] },
    };
    // the counter hides whatever of her is behind it (left of its end, below its top): she steps out from behind it
    g.save(); g.beginPath(); g.rect(-200, -200, W + 400, 862 + 200); g.rect(790, 862, W, H); g.clip();
    figFront(g, P);
    g.restore();
    counterFront(g);
    if (t > go + 0.8) marks(g, hx, yk - 420, 90, 1, { n: 2, lw: 4, a: 0.6 });
  }

  // the friend: seated across the table, then up and running for the glass door
  // the friend: seated across the table, then up and running for the glass door (he gets smaller as he goes back)
  function friendA(g, t) {
    const ch = CH.friend;
    const up = T.table + 0.2, go = up + 0.4, at = go + 1.15;
    const dr = SET.door, hx = dr.D1 - 34, hy = lerp(dr.dtop(dr.D1), dr.bot(dr.D1), 0.56);
    if (t < up) {          // seated: head and shoulders over the table's far edge, gripping his chair (hands hidden)
      const s = 0.62, x = 540 + quake(t, 21) * 5, y = 1500;
      figFront(g, { x, y, s, ch, who: 'friend', face: { eyes: 'wide', brows: 'up', mouth: 'grit', look: [quake(t, 22) * 3 - 6, -2] },
        armL: { to: [x - 230, y + 40], pose: 'grip', behind: true }, armR: { to: [x + 230, y + 40], pose: 'grip', behind: true } });
      return;
    }
    const k = ramp(t, up, go, 'out');
    if (t < go) {          // up from the chair, turning to his right (our left)
      const s = 0.62, x = 540 - 30 * k, y = 1500 - 190 * k;
      figFront(g, { x, y, s, ch, who: 'friend', lean: -0.12 * k, face: { eyes: 'wide', brows: 'up', mouth: 'shout', look: [-14 * k, 0] },
        armL: { to: [x - 200, y - 120 * k], pose: 'open', bend: -1 }, armR: { to: [x + 150, y + 60], pose: 'fist', bend: 1 } });
      return;
    }
    // running in profile toward the door, smaller as he goes back; at the door, his hand on its handle
    const u = ramp(t, go, at, 'lin'), e = sm(u);
    const s = lerp(0.6, 0.34, e), x = lerp(500, 236, e), feet = lerp(1560, dr.bot(236) + 4, e), y = feet - 770 * s;
    const P = { x, y, s, ch, who: 'friend', dir: -1, lean: 0.32, face: { eyes: 'wide', brows: 'up', mouth: 'open' } };
    Object.assign(P, runTargets(P, TAU * 1.5 * (t - go), t < at ? 1 : 0));
    if (t >= at) {          // at the door: feet planted apart, leaning in, pushing on the handle as the floor shakes
      const push = 0.5 + 0.5 * Math.sin(TAU * 1.6 * (t - at));
      P.lean = 0.22 + 0.06 * push; P.armF = { to: [hx + quake(t, 23) * 3 + 4 * push, hy], pose: 'grip', bend: 1, handAng: 1.57 }; P.armB = { to: [hx + 30, hy + 80 * s], pose: 'flat', bend: 1, handAng: 1.57 };
      P.legF = { to: [x - 140 * s, feet] }; P.legB = { to: [x + 150 * s, feet] }; P.face = { eyes: 'wide', brows: 'up', mouth: 'grit' };
    }
    figSide(g, P);
  }

  function mouthAt(t, pid) {
    const w = WS.filter((x) => x.p === pid);
    for (const x of w) if (t >= x.t0 && t < x.t1) { const ph = Math.floor(((t - x.t0) / Math.max(0.08, x.t1 - x.t0)) * 3); return ['open', 'shout', 'oh'][ph % 3]; }
    return null;
  }

  function overlaysA(g, t) {
    const jit = [quake(t, 41) * 2, quake(t, 42) * 1.5];
    g.save(); g.translate(jit[0], jit[1]);
    txt(g, 'EARTHQUAKE!', 80, 446, 156, { color: '#ff4a2a', stroke: 16, strokeColor: '#1b1410' });
    txt(g, 'WHERE DO YOU GO?', 84, 538, 70, { color: '#fffaf0', stroke: 10, strokeColor: '#1b1410' });
    g.restore();
    // the stopwatch: empties by the pick; its last three seconds in the middle
    const left = Math.max(0, T.pick - t), num = left > 0 && left <= 3 ? String(Math.ceil(left)) : null;
    stopwatch(g, 872, 512, 64, left, T.pick, num, { rot: quake(t, 43) * 0.04 });
    // the chips, pulsing as the voice names them
    const pulse = (t0) => (t >= t0 && t < t0 + 0.5 ? Math.sin(Math.PI * (t - t0) / 0.5) : 0);
    const off = [quake(t, 1) * 7, quake(t, 2) * 5];
    chip(g, 'RUN OUTSIDE', 175 + off[0], 690 + off[1], { size: 50, dir: 'down', pulse: pulse(T.run) });
    chip(g, 'THE DOORWAY', 766 + off[0], 634 + off[1], { size: 50, dir: 'down', px: 870, pulse: pulse(T.door) });
    chip(g, 'UNDER THE TABLE', 540 + off[0], 1440 + off[1], { size: 54, dir: 'down', pulse: pulse(T.table) });
    // her words, in a bubble, from her first word to the pick
    if (t >= T.b0 - 0.05 && t < T.pick + 0.3) bubble(g, ['MY GRANDMA', 'ALWAYS SAID', 'THE DOORWAY!'], 600, 760, [860, 760], clamp((t - T.b0 + 0.05) / 0.12));
  }

  function bubble(g, lines, cx, cy, tail, k = 1) {
    const size = 42, lh = size * 1.02, w = Math.max(...lines.map((l) => D.measure(g, l, size))) + 50, h = lines.length * lh + 34;
    g.save(); g.translate(cx, cy); g.scale(0.6 + 0.4 * D.eBack(k), 0.6 + 0.4 * D.eBack(k)); g.translate(-cx, -cy); g.globalAlpha *= clamp(k * 3);
    const x0 = cx - w / 2, y0 = cy - h / 2;
    g.fillStyle = 'rgba(25,18,12,0.3)'; rr(g, x0 + 5, y0 + 8, w, h, 26); g.fill();
    g.beginPath(); g.moveTo(cx + w * 0.3, cy + h * 0.1); g.lineTo(tail[0], tail[1]); g.lineTo(cx + w * 0.38, cy - h * 0.18); g.closePath(); g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = '#1b1410'; g.lineWidth = 5; g.stroke();
    rr(g, x0, y0, w, h, 26); g.fillStyle = '#fffaf0'; g.fill(); g.stroke();
    lines.forEach((l, i) => txt(g, l, cx, y0 + 26 + size * 0.74 + i * lh, size, { align: 'center', color: '#1b1410', shadow: false }));
    g.restore();
  }

  // ------------------------------------------------------------------ shot B: RUN OUTSIDE ✗ — the café front, cut away
  function shotB(g, t) {
    const d = t - T.out1;
    const jolt = d > 0.5 && d < 0.75 ? Math.sin(Math.PI * (d - 0.5) / 0.25) : 0;       // the floor jerks out from under him
    const sx = quake(t, 51) * 10 + 34 * jolt, sy = quake(t, 52) * 6 + 10 * jolt;
    // the street is on the LEFT (as in the wide, where he ran left): outside x < WO, the wall WO–WI, the café inside x > WI
    const GY = 1420, WO = 420, WI = 480;
    T.glass = wt('n03', 'glass', 11.11) - 0.08; T.signFall = wt('n03', 'signs', 11.63) - 0.4; T.signLand = T.signFall + 0.36;
    g.save(); g.translate(sx, sy);
    g.fillStyle = lg(g, 0, -40, 0, GY, [0, '#5fc2ff'], [1, '#c8ecff']); g.fillRect(-40, -40, W + 80, H + 80);
    // across the street: an open square (paving, a low wall far back), the road, then our pavement
    g.fillStyle = '#efd9bf'; g.fillRect(-40, 1080, WO + 40, 150);
    g.fillStyle = '#e3c7a6'; for (let i = 0; i < 5; i++) g.fillRect(-20 + i * 92, 1040, 70, 46);
    g.fillStyle = '#9aa5ad'; g.fillRect(-40, 1230, WO + 40, 130);
    g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) g.fillRect(20 + i * 110, 1290, 60, 8);
    g.save(); g.globalAlpha = 0.8; thiefTiny(g, 150, 1196, 0.4, t); g.restore();
    g.fillStyle = '#cfc9bd'; g.fillRect(-40, 1360, WO + 40, GY - 1360);
    g.fillStyle = '#d9d4c9'; g.fillRect(-40, GY, WO + 40, H - GY + 80);
    g.strokeStyle = 'rgba(0,0,0,0.1)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(40 + i * 90, GY); g.lineTo(i * 110, H + 40); g.stroke(); }
    // the building above the café (cream render, a window), then the café's inside, cut open
    g.fillStyle = '#f3dcc0'; g.fillRect(WO, -40, W - WO + 40, 540);
    rr(g, 680, 120, 220, 240, 10); g.fillStyle = '#9fd8ff'; g.fill(); g.strokeStyle = '#b07a52'; g.lineWidth = 12; g.stroke();
    g.fillStyle = '#7b4826'; g.fillRect(WO, 460, W - WO + 40, 40);
    g.fillStyle = lg(g, 0, 500, 0, GY, [0, '#ffe3b8'], [1, '#ffd29a']); g.fillRect(WI, 500, W - WI + 40, GY - 500);
    g.fillStyle = '#22a99a'; g.fillRect(WI, GY - 200, W - WI + 40, 200);
    g.fillStyle = '#e0a463'; g.fillRect(WI, GY, W - WI + 40, H - GY + 80);
    g.strokeStyle = 'rgba(140,80,30,0.28)'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(WI + 40 + i * 90, GY); g.lineTo(WI + 90 + i * 90, H + 40); g.stroke(); }
    g.fillStyle = '#93582a'; rr(g, 840, 1260, 220, 26, 8); g.fill(); rr(g, 868, 1286, 22, GY - 1286, 6); g.fill(); rr(g, 1006, 1286, 22, GY - 1286, 6); g.fill();
    // the front wall, cut: brick above the door, the glass band, the door's head
    g.fillStyle = '#c8623a'; g.fillRect(WO, 500, WI - WO, 60);
    if (t < T.glass) { g.fillStyle = 'rgba(160,215,240,0.95)'; g.fillRect(WO + 14, 560, WI - WO - 28, 340); }
    else { g.fillStyle = 'rgba(160,215,240,0.95)'; poly(g, [[WO + 14, 560], [WI - 14, 560], [WI - 14, 620], [WI - 30, 640], [WO + 14, 610]]); g.fill(); }
    g.fillStyle = '#7a4a2a'; g.fillRect(WO, 552, WI - WO, 12); g.fillRect(WO, 900, WI - WO, 14);
    g.fillStyle = '#c8623a'; g.fillRect(WO, 914, WI - WO, 46);
    g.fillStyle = '#bfb2a2'; g.fillRect(WO - 12, GY - 10, WI - WO + 24, 20);              // the threshold step
    // the glass door, swung out over the pavement (to the left), rattling
    const dsw = 0.55 + 0.1 * quake(t, 53);
    poly(g, [[WO, 960], [WO - 200 * dsw, 990], [WO - 200 * dsw, GY - 30], [WO, GY - 6]]); g.fillStyle = 'rgba(160,215,240,0.7)'; g.fill(); g.strokeStyle = '#2f6f63'; g.lineWidth = 12; g.stroke();
    // the sign's bracket (a plate on the wall, an arm out over the pavement), the sign on two chains until it falls
    rr(g, WO - 10, 712, 14, 60, 4); g.fillStyle = '#2a2420'; g.fill();
    g.strokeStyle = '#2a2420'; g.lineWidth = 12; g.beginPath(); g.moveTo(WO, 740); g.lineTo(WO - 330, 740); g.stroke();
    const swing = Math.sin(TAU * 1.8 * t) * 0.12 * (0.5 + 0.5 * amp(t));
    if (t < T.signFall) {
      g.lineWidth = 5; g.beginPath(); g.moveTo(WO - 300, 740); g.lineTo(WO - 300 + swing * 300, 800); g.moveTo(WO - 100, 740); g.lineTo(WO - 100 + swing * 300, 800); g.stroke();
      caféSign(g, WO - 200 + swing * 300, 880, swing * 0.4, 1.25);
    } else if (t < T.signLand) {
      const f = t - T.signFall, y = 880 + 0.5 * 4600 * f * f;
      caféSign(g, WO - 200 - 40 * f, Math.min(y, GY - 40), -f * 1.6, 1.25);
    } else caféSign(g, WO - 230, GY + 30, -0.22, 1.25, true);
    shards(g, WO - 10, 760, t - T.glass, GY + 40, 21, { n: 26, a0: Math.PI - 0.9 - 1.9 + 1.9, span: 1.9, v0: 260, v1: 640, s0: 12, s1: 24 });
    shards(g, WO - 10, 640, t - T.glass - 0.05, GY + 60, 22, { n: 14, a0: Math.PI - 0.8, span: 1.2, v0: 200, v1: 500, s0: 10, s1: 20 });
    impact(g, WO - 230, GY + 20, t - T.signLand, 330, { seed: 8 });
    dust(g, WO - 230, GY + 10, t - T.signLand, 190, 3);
    g.restore();
    friendB(g, t, sx, sy, GY, WI);
    if (d > 0.5 && d < 0.9) { g.save(); g.globalAlpha = 1 - (d - 0.5) / 0.4; g.strokeStyle = '#7a4a26'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = 640 + i * 70 + sx; g.beginPath(); g.moveTo(x, GY + 30 + sy); g.lineTo(x + 50, GY + 70 + sy); g.stroke(); } g.restore(); }
    header(g, 'RUN OUTSIDE', false, 540, 400, { size: 92 });
    if (t > T.glass + 0.1) label(g, 'FALLING GLASS', 205, 1010, null, null, { size: 46, a: clamp((t - T.glass - 0.1) / 0.15) });
  }
  function caféSign(g, x, y, r, s, broken = false) {
    g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s);
    rr(g, -110, -64, 220, 128, 18); g.fillStyle = '#2f9e8f'; g.fill(); g.strokeStyle = '#1b5f56'; g.lineWidth = 8; g.stroke();
    // a cup icon and CAFÉ
    rr(g, -86, -26, 50, 44, 8); g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = '#fffaf0'; g.lineWidth = 6; g.beginPath(); g.arc(-34, -4, 12, -1.2, 1.2); g.stroke();
    g.font = '700 condensed 64px Bahn'; g.fontStretch = 'condensed'; g.fillStyle = '#fffaf0'; g.fillText('CAFÉ', -22, 22);
    if (broken) { g.strokeStyle = '#1b1410'; g.lineWidth = 5; g.beginPath(); g.moveTo(-20, -64); g.lineTo(0, -10); g.lineTo(-30, 20); g.lineTo(-10, 64); g.stroke(); }
    g.restore();
  }
  // the friend in the cutaway: where the wide left him, at the open door (facing left, the street side); the floor jerks
  // and throws him down a step short of the threshold; he looks up and out at the crash
  function friendB(g, t, sx, sy, GY, WI) {
    const ch = CH.friend, d = t - T.out1, s = 0.44, stand = GY - 770 * s;
    const trip = 0.5, down = 0.95, x0 = 640;
    if (d < trip) {          // about to step out: leaning toward the door, a hand on its frame
      const lean = 0.18 + 0.1 * ramp(t, T.out1, T.out1 + trip);
      const P = { x: x0 + sx, y: stand + sy, s, ch, who: 'friend', dir: -1, lean, face: { eyes: 'wide', brows: 'up', mouth: 'open' },
        legF: { to: [x0 - 120 + sx, GY + sy] }, legB: { to: [x0 + 110 + sx, GY + sy] },
        armF: { to: [WI + 14 + sx, stand + 40 * s + sy], pose: 'grip', bend: 1, handAbs: Math.PI }, armB: { to: [x0 + 140 * s + sx, stand + 120 * s + sy], pose: 'fist', bend: 1 } };
      figSide(g, P); return;
    }
    const k = ramp(t, T.out1 + trip, T.out1 + down, 'in');           // thrown forward and down, arms out
    const fx = 760, hx = WI + 120;                                      // where he lands: a step short of the threshold, his head inside
    if (k < 1) {
      const P = { x: lerp(x0, fx, k) + sx, y: lerp(stand, GY - 300 * s * 0.98, k) + sy, s, ch, who: 'friend', dir: -1, lean: lerp(0.28, 1.3, k),
        face: { eyes: 'wide', brows: 'up', mouth: 'shout' },
        armF: { to: [lerp(x0 - 200 * s, hx, k) + sx, lerp(stand + 100 * s, GY - 8, k) + sy], pose: 'open', bend: 1 },
        armB: { to: [lerp(x0 + 120 * s, hx + 60, k) + sx, lerp(stand + 160 * s, GY - 6, k) + sy], pose: 'open', bend: 1 },
        legF: { to: [lerp(x0 - 120, fx + 60, k) + sx, GY + sy] }, legB: { to: [lerp(x0 + 110, fx + 280, k) + sx, lerp(GY, GY, k) + sy] } };
      figSide(g, P); return;
    }
    const settle = ramp(t, T.out1 + down, T.out1 + down + 0.2, 'back'), look = ramp(t, T.signLand - 0.05, T.signLand + 0.35);
    const P = { x: fx + sx, y: GY - 300 * s * 0.98 + 8 * (1 - settle) + sy, s, ch, who: 'friend', dir: -1, lean: 1.32, headTilt: -0.55 * look,
      face: { eyes: 'wide', brows: 'up', mouth: look > 0.5 ? 'oh' : 'grit' },
      armF: { to: [hx + sx, GY - 8 + sy], pose: 'flat', bend: 1, handAng: -1.2 }, armB: { to: [hx + 70 + sx, GY - 6 + sy], pose: 'flat', bend: 1, handAng: -1.2 },
      legF: { to: [fx + 70 + sx, GY - 12 + sy], footAng: 0.2 }, legB: { to: [fx + 300 + sx, GY - 8 + sy], footAng: 0.1 } };
    figSide(g, P);
  }

  // ------------------------------------------------------------------ shot C: THE DOORWAY ✗ — the kitchen doorway, front on
  function shotC(g, t) {
    const d = t - T.out2, ch = CH.barista;
    const sx = quake(t, 61) * 10, sy = quake(t, 62) * 6;
    const L = 250, R = 830, TOP = 470, FL = 1400;
    const hitT = 0.62, sitT = 1.1;                                   // the door hits; she's down
    g.save(); g.translate(sx, sy);
    // café wall, tiles, floor: the whole frame
    g.fillStyle = lg(g, 0, -40, 0, 1160, [0, '#ffe3b8'], [1, '#ffd29a']); g.fillRect(-40, -40, W + 80, 1200);
    g.fillStyle = '#22a99a'; g.fillRect(-40, 1160, W + 80, 240);
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2; for (let x = -40; x < W + 40; x += 40) { g.beginPath(); g.moveTo(x, 1160); g.lineTo(x, 1400); g.stroke(); }
    g.fillStyle = '#e0a463'; g.fillRect(-40, FL, W + 80, H - FL + 80);
    g.strokeStyle = 'rgba(140,80,30,0.28)'; g.lineWidth = 3; for (let i = -4; i < 16; i++) { g.beginPath(); g.moveTo(540 + i * 70, FL); g.lineTo(540 + i * 140, H + 40); g.stroke(); }
    // the frame and the kitchen beyond
    g.fillStyle = '#6b4a36'; g.fillRect(L - 34, TOP - 34, R - L + 68, FL - TOP + 34);
    g.fillStyle = lg(g, 0, TOP, 0, FL, [0, '#4b4750'], [1, '#36333c']); g.fillRect(L, TOP, R - L, FL - TOP);
    g.fillStyle = 'rgba(255,255,255,0.06)'; for (let y = TOP + 40; y < FL; y += 60) g.fillRect(L, y, R - L, 3);
    // the shelf of pans: they clatter down from just after the hit
    g.fillStyle = '#9aa3ad'; g.fillRect(L + 20, 690, R - L - 40, 12);
    for (let i = 0; i < 4; i++) {
      const fx0 = L + 90 + i * 130, fall = hitT + 0.1 + i * 0.1, dd = d - fall;
      const py = dd < 0 ? 680 + quake(t, 63 + i) * 6 : Math.min(FL - 34, 680 + 0.5 * 4200 * dd * dd), pr = dd < 0 ? quake(t, 70 + i) * 0.2 : dd * 6;
      g.save(); g.translate(fx0 + (dd > 0 ? Math.min(dd, 0.4) * 120 * (i % 2 ? 1 : -1) : 0), py); g.rotate(pr);
      ell(g, 0, 0, 44, 44); g.fillStyle = '#c9d0d6'; g.fill(); ell(g, 0, 0, 32, 32); g.fillStyle = '#aab3bb'; g.fill(); rr(g, 40, -8, 70, 16, 8); g.fillStyle = '#2a2a2e'; g.fill();
      g.restore();
    }
    // the swing door, hinged at the right jamb on the kitchen side: it swings out of the kitchen, behind her, and shoves her
    const th = d < hitT ? lerp(1.35, 0.62, ramp(t, T.out2 + 0.1, T.out2 + hitT, 'in')) : d < sitT + 0.3 ? lerp(0.62, 0.0, ramp(t, T.out2 + hitT, T.out2 + sitT + 0.3, 'out')) : Math.sin(TAU * 0.9 * (d - sitT - 0.3)) * 0.4 * Math.exp(-(d - sitT - 0.3) * 1.2);
    const dw = (R - L) * Math.cos(th), sk = 46 * Math.sin(Math.abs(th));
    g.fillStyle = lg(g, R - dw, 0, R, 0, [0, '#a86a3a'], [1, '#c98a52']); poly(g, [[R, TOP + 6], [R - dw, TOP + 6 + sk], [R - dw, FL - 4 - sk], [R, FL - 4]]); g.fill();
    g.strokeStyle = '#5c3e2c'; g.lineWidth = 8; g.stroke();
    if (dw > 90) { ell(g, R - dw * 0.5, lerp(TOP, FL, 0.32), dw * 0.2, 40); g.fillStyle = 'rgba(200,235,255,0.75)'; g.fill(); }   // the porthole
    g.restore();
    // the barista: braced in the frame; shoved forward and to our left; down on the café floor, a hand on her head
    const s = 0.5, shove = ramp(t, T.out2 + hitT, T.out2 + hitT + 0.16, 'out'), drop = ramp(t, T.out2 + hitT + 0.1, T.out2 + sitT, 'in'), land = ramp(t, T.out2 + sitT, T.out2 + sitT + 0.25, 'back');
    const rub = ramp(t, T.out2 + sitT + 0.25, T.out2 + sitT + 0.6, 'mj');
    const standY = FL - 770 * s, sitY = FL + 40;
    const bx = lerp(520, 430, shove) - 40 * drop + sx, by = lerp(lerp(standY, standY - 10, shove), sitY, drop) + sy;
    const lean = lerp(0, -0.22, shove) * (1 - drop) + 0.08 * drop;
    const P0 = { x: bx, y: by, s, lean };
    const k0 = skel(P0);
    const face = { eyes: d < hitT ? 'wide' : d < sitT + 0.3 ? 'closed' : 'open', brows: d < hitT ? 'up' : 'worried', mouth: d < hitT ? 'grit' : d < sitT + 0.3 ? 'shout' : 'oh', bump: d > hitT ? Math.min(1, (d - hitT) * 3) : 0 };
    const brace = 1 - shove;
    const P = { ...P0, ch, who: 'barista', face,
      armL: brace > 0.5 ? { to: [L + 18 + sx, 800 + sy], pose: 'flat', bend: 1, handAbs: -Math.PI / 2, thumb: -1 } : { to: drop < 1 ? [bx - 260 * s * 2, by + 40] : [bx - 230, by + 60], pose: 'open', bend: -1, handAng: 0.5 },
      armR: brace > 0.5 ? { to: [R - 18 + sx, 800 + sy], pose: 'flat', bend: -1, handAbs: -Math.PI / 2, thumb: 1 } : { to: rub > 0 ? [lerp(bx + 230, k0.hc[0] + 40 * s, rub), lerp(by + 150, k0.hc[1] - 130 * s, rub)] : [bx + 230, by + 150], pose: rub > 0.5 ? 'flat' : 'open', bend: rub > 0 ? -1 : 1, handAng: -0.6, mid: rub > 0.3 },
      legScale: lerp(1, 0.42, drop),
      legL: { to: [bx - lerp(70, 170, drop), lerp(FL, by + 300, drop) + sy * (1 - drop)] },
      legR: { to: [bx + lerp(70, 190, drop), lerp(FL, by + 320, drop) + sy * (1 - drop)] } };
    if (drop > 0.3) { ell(g, bx, FL + 70 + sy, 190, 40); g.fillStyle = `rgba(90,50,20,${0.3 * drop})`; g.fill(); }
    figFront(g, P);
    if (d > hitT) { const k = clamp((d - hitT - 0.2) / 1.2); g.save(); g.globalAlpha = 1 - k; for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; star(g, k0.hc[0] + Math.cos(a) * 110, k0.hc[1] - 250 * s + Math.sin(a) * 26, 20); } g.restore(); }
    impact(g, bx + 100, by - 560 * s, d - hitT, 170, { seed: 12 });
    header(g, 'THE DOORWAY', false, 540, 400, { size: 92 });
    T.stronger = wt('n04', 'stronger', 14.45);
    if (t > T.stronger - 0.15) label(g, 'NO STRONGER THAN THE WALL', 540, 1500, null, null, { size: 44, a: clamp((t - T.stronger + 0.15) / 0.15) });
  }

  function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); g.fillStyle = '#ffd23c'; g.fill(); g.strokeStyle = '#1b1410'; g.lineWidth = 3; g.stroke(); }

  // ------------------------------------------------------------------ shots D–F: the table, side on (the answer, hold the leg, the stop)
  const TBL = { x0: 20, x1: 920, top: 980, th: 58, floor: 1640 };        // the right leg (and your hand on it) inside x 950
  function tableSide(g, dx, crashK = 0) {
    const { x0, x1, top, th, floor } = TBL;
    const j = crashK * 12;
    // far legs (darker, a little higher), the top, the apron rail, the near legs
    g.fillStyle = '#7a4a26'; rr(g, x0 + 60 + dx, top + th, 40, floor - 40 - top - th, 6); g.fill(); rr(g, x1 - 100 + dx, top + th, 40, floor - 40 - top - th, 6); g.fill();
    g.fillStyle = lg(g, 0, top + j, 0, top + th + j, [0, '#e8aa64'], [1, '#bb7a3e']); rr(g, x0 - 40 + dx, top + j, x1 - x0 + 80, th, 12); g.fill();
    g.fillStyle = 'rgba(255,240,210,0.35)'; g.fillRect(x0 - 30 + dx, top + 6 + j, x1 - x0 + 60, 8);
    g.fillStyle = '#9a5c2c'; g.fillRect(x0 + dx, top + th + j, x1 - x0, 30);
    g.fillStyle = '#93582a'; rr(g, x0 + dx, top + th + j, 56, floor - top - th - j, 10); g.fill(); rr(g, x1 - 56 + dx, top + th + j, 56, floor - top - th - j, 10); g.fill();
  }
  function roomSide(g, t) {
    g.fillStyle = lg(g, 0, -40, 0, 1260, [0, '#ffe3b8'], [1, '#ffd29a']); g.fillRect(-60, -60, W + 120, 1320);
    // a shelf of jars and a framed picture on the wall (the upper half isn't left bare), rattling with the floor
    const a = amp(t), jig = (k) => quake(t, 120 + k) * 0.08;
    g.fillStyle = '#a4653a'; g.fillRect(560, 690, 360, 16);
    for (let i = 0; i < 6; i++) { g.save(); g.translate(590 + i * 56, 690); g.rotate(jig(i)); rr(g, -18, -60 - (i * 13) % 20, 36, 60 + (i * 13) % 20, 9); g.fillStyle = ['#ff7a5c', '#ffd23c', '#7cc4ff', '#9be39d', '#ffb0c8', '#a7a0ff'][i]; g.fill(); g.restore(); }
    g.save(); g.translate(250, 640); g.rotate(-0.06 + jig(9) * 1.5);
    rr(g, -120, -90, 240, 180, 10); g.fillStyle = '#7a4a2a'; g.fill(); rr(g, -104, -74, 208, 148, 6); g.fillStyle = '#bfe6ff'; g.fill();
    g.fillStyle = '#7fc8a0'; poly(g, [[-104, 74], [-40, -6], [10, 40], [60, -20], [104, 74]]); g.fill(); ell(g, 60, -40, 18, 18); g.fillStyle = '#ffd23c'; g.fill();
    g.restore();
    if (a > 0.2) { marks(g, 740, 640, 150, 1, { n: 1, lw: 4, a: 0.5 }); marks(g, 250, 640, 140, 1, { n: 1, lw: 4, a: 0.5 }); }
    g.fillStyle = '#22a99a'; g.fillRect(-60, 1260, W + 120, 300);
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2; for (let x = -60; x < W + 60; x += 40) { g.beginPath(); g.moveTo(x, 1260); g.lineTo(x, 1560); g.stroke(); }
    g.fillStyle = '#e0a463'; g.fillRect(-60, 1560, W + 120, H - 1560 + 80);
    g.strokeStyle = 'rgba(140,80,30,0.28)'; g.lineWidth = 3; for (let i = -3; i < 16; i++) { g.beginPath(); g.moveTo(i * 90, 1560); g.lineTo(i * 90 - 70, H + 40); g.stroke(); }
  }
  // the lamp's path: hanging and swinging, the cord snaps, it falls, it lands on the tabletop
  function lampSide(g, t, dx) {
    const px = 520, py = -140, cordLen = 760, sz = 250;
    const sw = Math.sin(TAU * 0.95 * t + 0.4) * 0.16 * (0.6 + 0.4 * amp(t));
    if (t < T.snap) { lamp(g, px, py, cordLen, sz, sw); return; }
    if (t < T.crash) {
      const f = t - T.snap, x0 = px + Math.sin(sw) * cordLen, y0 = py + Math.cos(sw) * cordLen;
      const y = y0 + 0.5 * 5200 * f * f, yEnd = TBL.top - sz * 0.6;
      g.strokeStyle = '#2a2420'; g.lineWidth = 9; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.sin(sw) * 420, py + 420); g.stroke();      // the snapped cord
      g.save(); g.translate(x0 + dx * clamp(f / 0.42), Math.min(y, yEnd)); g.rotate(sw * 0.5 + f * 0.6); drawShade(g, sz, {}); g.restore();
      return;
    }
    // on the tabletop, dented and dark
    g.save(); g.translate(560 + dx, TBL.top - sz * 0.42); g.rotate(-0.35); drawShade(g, sz, { glow: false, col: '#f0c030', col2: '#d8941a' }); g.restore();
  }
  function shotD(g, t) {
    const a = amp(t);
    const sx = quake(t, 81) * 9, sy = quake(t, 82) * 5;
    const dx = key(t, [[T.slide, 0], [T.slide + 0.9, -150, 'io'], [T.slide + 1.9, 10, 'io'], [T.slide + 2.6, -50, 'io'], [T.stop, 0, 'io']]);
    const crashD = t - T.crash, crashK = crashD > 0 && crashD < 0.12 ? 1 - crashD / 0.12 : 0;
    const kick = crashD > -0.02 && crashD < 0.5 ? 0.07 * Math.exp(-Math.max(0, crashD) * 7) * clamp((crashD + 0.02) / 0.04) : 0;   // the camera punches in on the hit
    g.save(); g.translate(560, TBL.top); g.scale(1 + kick, 1 + kick); g.translate(-560, -TBL.top);
    g.translate(sx, sy);
    roomSide(g, t);
    // the chair you left, knocked over at the right
    if (t > T.out3 + 0.15) { g.save(); g.translate(1060 + dx * 0.3, 1640); g.rotate(-1.25); rr(g, -12, -300, 24, 300, 8); g.fillStyle = '#a4653a'; g.fill(); rr(g, -12, -150, 150, 24, 8); g.fill(); g.restore(); }
    tableSide(g, dx, crashK);
    youSide(g, t, dx);
    lampSide(g, t, dx);
    if (crashD > 0) {
      shards(g, 600 + dx, TBL.top - 50, crashD, TBL.top, 31, { n: 14, a0: -2.9, span: 2.8, v0: 320, v1: 700, s0: 10, s1: 22, col: 'rgba(255,250,220,0.95)' });
      shards(g, 640 + dx, TBL.top - 60, crashD, 1640, 32, { n: 10, a0: -0.5, span: 0.5, v0: 650, v1: 900, s0: 10, s1: 20, col: 'rgba(255,250,220,0.95)' });
      shards(g, 480 + dx, TBL.top - 60, crashD, 1640, 33, { n: 10, a0: -2.7, span: 0.5, v0: 650, v1: 900, s0: 10, s1: 20, col: 'rgba(255,250,220,0.95)' });
      impact(g, 560 + dx, TBL.top - 10, crashD, 420, { seed: 5 });
    }
    g.restore();
    g.restore();
    if (t < T.stop + 0.4) { g.save(); g.globalAlpha = 1 - clamp((t - T.stop) / 0.4); header(g, 'UNDER THE TABLE', true, 540, 400, { size: 92 }); g.restore(); }
    if (t >= T.slide - 0.2 && t < T.stop + 0.6) label(g, 'HOLD THE LEG', 560, 1500, GRIP()[0] - 20 + dx + sx, GRIP()[1] - 10 + sy, { size: 50, a: clamp((t - T.slide + 0.2) / 0.15) * (1 - clamp((t - T.stop - 0.4) / 0.2)) });
  }
  // you, side on, under the table, facing right: dive in from beside it, crouch low with your head under the middle of the top,
  // your hand round the near-right leg low down (well below your face), the other arm over the back of your head
  const GRIP = () => [TBL.x1 - 74, 1468];
  function youSide(g, t, dx) {
    const ch = CH.you, s = 0.56;
    const inK = ramp(t, T.out3 - 0.05, T.out3 + 0.42, 'out');
    const relax = ramp(t, T.stop + 0.5, T.stop + 1.2) * (1 - ramp(t, T.after + 0.05, T.after + 0.3));
    const px = lerp(690, 330, inK) + dx, py = lerp(1150, 1445, inK);
    const flinch = t > T.crash - 0.04 && t < T.crash + 0.5;
    const gp = GRIP();
    const P = { x: px, y: py, s, ch, who: 'you', dir: 1, lean: lerp(0.45, 1.02, inK) - 0.2 * relax, headTilt: flinch ? 0.25 : -0.1 - 0.3 * relax,
      face: { eyes: flinch ? 'closed' : relax > 0.5 ? 'open' : 'wide', brows: relax > 0.5 ? 'up' : 'worried', mouth: flinch ? 'grit' : relax > 0.5 ? 'oh' : 'rest' },
      legB: { to: [px - 300, 1636] }, legF: { to: [px - 60, 1636] },
      armB: { to: relax > 0.5 ? [px + 150, py + 120] : [px + 330, py - 340], pose: relax > 0.5 ? 'open' : 'flat', bend: 1, handAng: relax > 0.5 ? 0 : 2.4 },
      armF: inK < 0.7 ? { to: [px + 300, py + 40], pose: 'open', bend: -1 } : { to: [gp[0] + dx, gp[1]], pose: 'grip', bend: -1, handAbs: 0.45 } };
    figSide(g, P);
  }

  // shot F (the stop): the others come over, then the aftershock sends all three under; from T.under the low front view
  function shotF(g, t) {
    shotD(g, t);
    const k = ramp(t, T.stop + 1.0, T.stop + 2.3, 'mj');
    if (t > T.stop + 0.9) {
      const s = 0.5, y = 1636 - 770 * s;
      const fP = { x: lerp(-260, 60, k), y, s, ch: CH.friend, who: 'friend', dir: 1, lean: 0.12, face: { eyes: 'open', brows: 'worried', mouth: 'oh' } };
      Object.assign(fP, runTargets(fP, TAU * 0.95 * t, k < 1 ? 0.45 : 0));
      const bP = { x: lerp(1110, 868, k), y, s, ch: CH.barista, who: 'barista', dir: -1, lean: 0.12, face: { eyes: 'open', brows: 'worried', mouth: 'rest', bump: 1 } };
      Object.assign(bP, runTargets(bP, TAU * 0.95 * t + 1, k < 1 ? 0.45 : 0));
      bP.armF = { to: [bP.x - 40 * s, y - 800 * s], pose: 'flat', bend: 1, handAng: 2.4 };          // a hand on her bump
      if (t > T.after) {           // the aftershock: the friend dives first (key-posed: knees give, then down and in); the cut lands on the squeeze
        const ant = ramp(t, T.after, T.after + 0.12, 'out'), dk = ramp(t, T.after + 0.12, T.under, 'in');
        fP.y = lerp(y + 30 * ant, 1440, dk); fP.lean = lerp(0.12 + 0.2 * ant, 1.25, dk); fP.x = lerp(60, 250, dk); fP.face = { eyes: 'wide', brows: 'up', mouth: 'grit' };
        fP.armF = { to: [lerp(fP.x + 200 * s, fP.x + 380 * s, dk), lerp(y + 300 * s, 1628, dk)], pose: 'flat', bend: -1, handAng: 0.9 };
        if (dk > 0.4) { fP.legF = { to: [fP.x - 40, 1636] }; fP.legB = { to: [fP.x - 280, 1636] }; }
        bP.face = { eyes: 'wide', brows: 'up', mouth: 'grit', bump: 1 }; bP.headTilt = -0.25 * ramp(t, T.after, T.after + 0.2);
      }
      figSide(g, fP); figSide(g, bP);
    }
    if (t > T.after - 0.05) label(g, 'AFTERSHOCK', 540, 1500, null, null, { size: 54, bg: '#d8321e', a: clamp((t - T.after + 0.05) / 0.12) });
  }

  // ------------------------------------------------------------------ shot G: three of you crouched under the table, low and front on
  const UF = { top: 700, rail: 900, floor: 1790 };
  function underFront(g, t, o = {}) {
    const sx = o.still ? 0 : quake(t, 91) * 8, sy = o.still ? 0 : quake(t, 92) * 5;
    g.save(); g.translate(sx, sy);
    // the café beyond, from floor level
    g.fillStyle = lg(g, 0, -60, 0, 1100, [0, '#ffe3b8'], [1, '#ffd29a']); g.fillRect(-60, -60, W + 120, 1200);
    g.fillStyle = '#22a99a'; g.fillRect(-60, 1100, W + 120, 360);
    g.fillStyle = '#e0a463'; g.fillRect(-60, 1460, W + 120, H - 1460 + 80);
    g.strokeStyle = 'rgba(140,80,30,0.25)'; g.lineWidth = 3; for (let i = -6; i < 18; i++) { g.beginPath(); g.moveTo(540 + i * 60, 1460); g.lineTo(540 + i * 150, H + 40); g.stroke(); }
    // the far legs, the top seen from just below (its underside), its front edge, the near legs
    g.fillStyle = '#7a4a26'; rr(g, 330, UF.rail, 44, 1620 - UF.rail, 6); g.fill(); rr(g, 580, UF.rail, 44, 1620 - UF.rail, 6); g.fill();
    g.fillStyle = '#b8763c'; g.fillRect(-60, UF.top, W + 120, UF.rail - UF.top - 34);
    g.fillStyle = 'rgba(120,64,24,0.25)'; for (let i = 0; i < 4; i++) g.fillRect(-60, UF.top + 30 + i * 36, W + 120, 3);
    g.fillStyle = '#8a5228'; g.fillRect(-60, UF.rail - 34, W + 120, 34);
    g.fillStyle = '#d9995a'; g.fillRect(-60, UF.top - 44, W + 120, 48);                       // the top's front edge
    g.fillStyle = '#93582a'; rr(g, 14, UF.rail - 10, 70, H, 10); g.fill(); rr(g, 900, UF.rail - 10, 70, H, 10); g.fill();
    if (o.lampOnTop) { g.save(); g.translate(610, UF.top - 74); g.rotate(-0.4); drawShade(g, 170, { glow: false, col: '#f0c030', col2: '#d8941a' }); g.restore(); }
    g.restore();
    return { sx, sy };
  }
  // a person crouched under the table, front on: on the haunches, knees up, back hunched, head bowed (bow 0–1)
  function crouchFront(g, P) {
    const { ch, who, s } = P, x = P.x, fy = P.y, bow = P.bow || 0;
    const hipL = [x - 92 * s, fy - 250 * s], hipR = [x + 92 * s, fy - 250 * s];
    const kneeL = [x - 122 * s, fy - 372 * s], kneeR = [x + 122 * s, fy - 372 * s];
    const footL = [x - 112 * s, fy - 26 * s], footR = [x + 112 * s, fy - 26 * s];
    const chest = [x + (P.lean || 0) * 40 * s, fy - 560 * s + 46 * s * bow];
    const shL = [chest[0] - SH * s, chest[1] + 34 * s], shR = [chest[0] + SH * s, chest[1] + 34 * s];
    const neck = [chest[0], chest[1] - 36 * s];
    const hc = [neck[0] + (P.headDx || 0) * s, neck[1] - 186 * s + 34 * s * bow];
    const armO = (A, side) => ({ len: 300 * s, fore: 285 * s, w: 104 * s, hand: 190 * s, sleeve: who === 'barista' ? 'short' : 'long', bend: A.bend ?? side, pose: A.pose || 'open', thumb: A.thumb ?? -side, handAng: A.handAng || 0, handAbs: A.handAbs, screen: A.screen });
    if (P.armL && P.armL.behind) arm(g, ch, shL, P.armL.to, armO(P.armL, -1));
    if (P.armR && P.armR.behind) arm(g, ch, shR, P.armR.to, armO(P.armR, 1));
    // an arm through given points: the upper arm hangs by the body, the forearm runs along the table leg to the hand on it
    const ptsArm = (sh, A) => {
      const [el, hd] = A.pts, w = 104 * s, sleeve = who === 'barista' ? 'short' : 'long';
      if (sleeve === 'long') { limb(g, sh, el, hd, w, w * 0.8, w * 0.66, ch.top); limb(g, D.along(sh, el, hd, 0.9), D.along(sh, el, hd, 0.95), hd, w * 0.7, w * 0.7, w * 0.68, shade(ch.top, -0.12)); }
      else { limb(g, sh, el, hd, w * 0.86, w * 0.7, w * 0.58, ch.skin); const s1 = D.along(sh, el, hd, 0.22); limb(g, sh, s1, s1, w * 1.06, w, w, ch.top); }
      hand(g, A.pose || 'grip', hd[0], hd[1], A.handAbs ?? Math.atan2(hd[1] - el[1], hd[0] - el[0]), 190 * s, ch, A.thumb ?? 1);
    };
    // the hunched back and chest, down to the haunches
    g.beginPath(); g.moveTo(shL[0] - 20 * s, shL[1] - 16 * s);
    g.quadraticCurveTo(chest[0], chest[1] - 48 * s, shR[0] + 20 * s, shR[1] - 16 * s);
    g.quadraticCurveTo(shR[0] + 34 * s, lerp(shR[1], hipR[1], 0.5), hipR[0] + 60 * s, hipR[1] + 30 * s);
    g.lineTo(hipL[0] - 60 * s, hipL[1] + 30 * s);
    g.quadraticCurveTo(shL[0] - 34 * s, lerp(shL[1], hipL[1], 0.5), shL[0] - 20 * s, shL[1] - 16 * s); g.closePath();
    g.fillStyle = lg(g, chest[0] - 200 * s, 0, chest[0] + 200 * s, 0, [0, shade(ch.top, -0.1)], [0.5, ch.top], [1, shade(ch.top, -0.18)]); g.fill();
    if (who === 'barista') { g.beginPath(); g.moveTo(chest[0] - 90 * s, chest[1] + 40 * s); g.lineTo(chest[0] + 90 * s, chest[1] + 40 * s); g.lineTo(hipR[0] + 30 * s, hipR[1] + 20 * s); g.lineTo(hipL[0] - 30 * s, hipL[1] + 20 * s); g.closePath(); g.fillStyle = ch.apron; g.fill(); }
    // the shins down to the floor, then the thighs and knees in front of the body
    for (const [k, f, side] of [[kneeL, footL, -1], [kneeR, footR, 1]]) {
      limb(g, k, [lerp(k[0], f[0], 0.5), lerp(k[1], f[1], 0.5)], f, 120 * s, 104 * s, 92 * s, shade(ch.legs, -0.12));
      g.save(); g.translate(f[0], f[1]); rr(g, -74 * s + side * 10 * s, -20 * s, 148 * s, 58 * s, 26 * s); g.fillStyle = ch.shoe; g.fill(); g.restore();
    }
    for (const [h, k] of [[hipL, kneeL], [hipR, kneeR]]) { limb(g, h, [lerp(h[0], k[0], 0.5), lerp(h[1], k[1], 0.5)], k, 150 * s, 140 * s, 132 * s, ch.legs); ell(g, k[0], k[1] - 10 * s, 70 * s, 62 * s); g.fillStyle = shade(ch.legs, 0.08); g.fill(); }
    // a cover: the hand behind the neck, the elbow forward beside the face (seen from the front: a short upper arm rising
    // beside the cheek, the hand hidden behind the head, its fingertips over the crown); drawn before the head
    const neckArm = (sh, sideArm) => {
      const el = [hc[0] + sideArm * 150 * s, hc[1] + 30 * s], w = 104 * s;
      limb(g, sh, [lerp(sh[0], el[0], 0.5), lerp(sh[1], el[1], 0.5)], el, w * (who === 'barista' ? 0.86 : 1.06), w * 0.95, w * 0.95, who === 'barista' ? ch.skin : ch.top);
      if (who === 'barista') limb(g, sh, sh, [lerp(sh[0], el[0], 0.25), lerp(sh[1], el[1], 0.25)], w * 1.08, w, w, ch.top);
      ell(g, el[0], el[1], w * 0.5, w * 0.5); g.fillStyle = shade(who === 'barista' ? ch.skin : ch.top, -0.12); g.fill();     // the elbow, pointing at us
      for (let i = 0; i < 3; i++) { rr(g, hc[0] - sideArm * (20 - i * 26) * s - 13 * s, hc[1] - 240 * s - i * 5 * s, 26 * s, 50 * s, 13 * s); g.fillStyle = ch.skin; g.fill(); }   // fingertips over the crown
    };
    if (P.armL && P.armL.neck) neckArm(shL, -1);
    if (P.armR && P.armR.neck) neckArm(shR, 1);
    if (P.armL && P.armL.mid) arm(g, ch, shL, P.armL.to, armO(P.armL, -1));
    if (P.armR && P.armR.mid) arm(g, ch, shR, P.armR.to, armO(P.armR, 1));
    rr(g, neck[0] - 54 * s, neck[1] - 62 * s, 108 * s, 100 * s, 30 * s); g.fillStyle = ch.skinD; g.fill();
    if (who === 'friend' || who === 'you') { g.beginPath(); g.ellipse(neck[0], neck[1] + 26 * s, 150 * s, 46 * s, 0, Math.PI, TAU); g.fillStyle = shade(ch.top, -0.18); g.fill(); }
    headFront(g, ch, hc[0], hc[1], s, { ...(P.face || {}), bow, tilt: P.tilt || 0 }, who);
    for (const [A, sh, sd] of [[P.armL, shL, -1], [P.armR, shR, 1]]) {
      if (!A || A.behind || A.mid || A.neck) continue;
      if (A.pts) ptsArm(sh, A); else arm(g, ch, sh, A.to, armO(A, sd));
    }
    return { hc, shL, shR, kneeL, kneeR };
  }
  const UNDER = { s: 0.78, xs: [262, 500, 742] };
  // one crouched person: a hand on the table, the other arm behind the head (or resting on a knee)
  function underPerson(g, who, x, s, f, grip, cover, o = {}) {
    const ch = CH[who], fy = UF.floor + (o.dy || 0), bow = o.bow ?? 0;
    const chestY = fy - 560 * s + 46 * s * bow, hc = [x + (o.headDx || 0) * s, chestY - 36 * s - 186 * s + 34 * s * bow];
    const side = grip[0] < x ? -1 : 1;
    const restTo = [x - side * 118 * s, fy - 340 * s];                  // the free hand resting on its own knee
    const cv = clamp(cover);
    const chY = fy - 560 * s + 46 * s * bow, shX = x + side * SH * s, shY = chY + 34 * s;
    const el = o.elbow || [shX + side * 26 * s, shY + 200 * s];                 // the upper arm hangs by the body
    const gripA = { pts: [el, grip], pose: o.gripPose || 'grip', handAbs: o.gripAbs ?? Math.PI / 2, thumb: side < 0 ? 1 : -1 };
    const coverA = cv > 0.5 ? { neck: true } : { to: restTo, pose: 'flat', bend: -side, handAbs: Math.PI / 2 - side * 0.3 };
    const Q = { x, y: fy, s, ch, who, face: f, bow, tilt: o.tilt || 0, headDx: o.headDx || 0, lean: o.lean || 0 };
    if (side < 0) { Q.armL = gripA; Q.armR = coverA; } else { Q.armR = gripA; Q.armL = coverA; }
    if (o.arms) Object.assign(Q, o.arms);
    return crouchFront(g, Q);
  }
  function shotG(g, t) {
    const { sx, sy } = underFront(g, t, { lampOnTop: true });
    const s = UNDER.s;
    const cover = ramp(t, T.under - 0.15, T.under + 0.1);        // they keep holding on through the laugh (resting hands on knees crossed the next person)
    const bow = t < T.afterEnd ? 1 : 1 - ramp(t, T.afterEnd, T.afterEnd + 0.35);
    const laughing = t > T.laugh;
    const bounce = laughing ? Math.abs(Math.sin(TAU * 2.2 * (t - T.laugh))) * 12 : 0;
    const face = (look) => laughing ? { eyes: 'laugh', brows: 'laugh', mouth: 'grin' } : t > T.afterEnd ? { eyes: 'open', brows: 'up', mouth: 'oh', look } : { eyes: 'wide', brows: 'worried', mouth: 'grit', look: [look[0] * 0.5, 6] };
    // you in the middle, a little behind (a hand up on the rail); the friend left (the near-left leg); the barista right (the near-right leg)
    // each grip like a hand on a pole at your side: the elbow down, the forearm up to the fist on the leg (above the caption line)
    const by = sy - bounce;
    underPerson(g, 'you', UNDER.xs[1] + sx, s * 0.88, face([0, -6]), [646 + sx, 1452 + by], cover, { bow, dy: by + 30, elbow: [672 + sx, 1586 + by], gripAbs: -2.35 });
    underPerson(g, 'friend', UNDER.xs[0] + sx, s, face([12, -2]), [146 + sx, 1440 + by], cover, { tilt: 0.08, bow, dy: by, elbow: [206 + sx, 1572 + by], gripAbs: -2.45 });
    underPerson(g, 'barista', UNDER.xs[2] + sx, s, { ...face([-12, -2]), bump: 1 }, [842 + sx, 1440 + by], cover, { tilt: -0.08, bow, dy: by, elbow: [800 + sx, 1572 + by], gripAbs: -0.7 });
    if (t < T.afterEnd) label(g, 'AFTERSHOCK', 540, 1500, null, null, { size: 54, bg: '#d8321e' });
  }

  // the selfie: crouched, heads up, her phone held out toward the lens at face height (no room under the top to raise it); the flash
  function selfieScene(g, t, still = false) {
    const { sx, sy } = underFront(g, t, { lampOnTop: true, still });
    const s = UNDER.s;
    const up = still ? 1 : ramp(t, T.selfie + 0.1, T.selfie + 0.45, 'back'), lean = still ? 1 : ramp(t, T.selfie + 0.25, T.selfie + 0.6);
    const smile = { eyes: 'open', brows: 'up', mouth: 'grin' };
    const knee = (x, side) => ({ to: [x + side * 120 * s, UF.floor - 420 * s], pose: 'open', bend: side });
    underPerson(g, 'you', UNDER.xs[1] + sx, s * 0.94, smile, [0, 0], 0, { headDx: 30 * lean, dy: sy - 10, arms: { armL: knee(UNDER.xs[1], -1), armR: knee(UNDER.xs[1], 1) } });
    underPerson(g, 'friend', UNDER.xs[0] + 24 * lean + sx, s, smile, [0, 0], 0, { tilt: 0.16 * lean, dy: sy, arms: { armL: knee(UNDER.xs[0], -1), armR: knee(UNDER.xs[0], 1) } });
    underPerson(g, 'barista', UNDER.xs[2] - 24 * lean + sx, s, { ...smile, bump: 1, look: still ? [0, 0] : [-4, 10] }, [0, 0], 0, { tilt: -0.16 * lean, dy: sy,
      arms: { armL: knee(UNDER.xs[2], -1), armR: still ? { to: [1110, 1150], pose: 'none', bend: 1 } : { pts: [[880, 1500], [840, 1600]], pose: 'none' } } });
    if (!still) {        // her phone at arm's length, close to the lens: its back to us, her hand round it (a selfie, not a call)
      const k = D.eOut(up), px = lerp(900, 760, k), py = lerp(1900, 1520, k);
      g.save(); g.translate(px, py); g.rotate(-0.12);
      rr(g, -120, -210, 240, 420, 34); g.fillStyle = '#23262d'; g.fill();
      rr(g, -90, -180, 80, 120, 20); g.fillStyle = '#3a3f48'; g.fill();
      for (const [cx, cy] of [[-66, -150], [-34, -150], [-50, -96]]) { ell(g, cx, cy, 15, 15); g.fillStyle = '#101216'; g.fill(); }
      ell(g, -50, -150 + 54, 7, 7); g.fillStyle = '#fff6c8'; g.fill();                                // the flash
      const ch = CH.barista;                                                                      // her fingers round the right edge, thumb on the left
      for (let i = 0; i < 3; i++) { rr(g, 96, 40 + i * 52, 56, 44, 20); g.fillStyle = ch.skin; g.fill(); }
      rr(g, -150, 120, 74, 46, 22); g.fillStyle = ch.skinD; g.fill();
      g.restore();
    }
  }
  function shotSelfie(g, t) {
    selfieScene(g, t);
    if (t > T.flash && t < T.flash + 0.3) { g.fillStyle = `rgba(255,255,255,${0.92 * (1 - (t - T.flash) / 0.3)})`; g.fillRect(0, 0, W, H); }
  }

  // ------------------------------------------------------------------ shot H: her chat with Grandma
  function oldPhoto(g, x, y, w, h) {
    g.save(); rr(g, x, y, w, h, 14); g.clip();
    g.fillStyle = lg(g, 0, y, 0, y + h, [0, '#e8d7b4'], [1, '#c9b38a']); g.fillRect(x, y, w, h);
    // rubble of mud brick, the door frame standing in the middle
    const gy = y + h * 0.78;
    g.fillStyle = '#a88a62'; g.fillRect(x, gy, w, h - (gy - y));
    const r = mulberry32(55);
    for (let i = 0; i < 46; i++) { const bx = x + r() * w, by = gy - r() * h * 0.26 * Math.sin(Math.PI * ((bx - x) / w)) - 6, bw = 26 + r() * 34; g.save(); g.translate(bx, by); g.rotate((r() - 0.5) * 1.2); rr(g, -bw / 2, -10, bw, 20, 3); g.fillStyle = ['#9c7c56', '#8c6c48', '#b0926a'][i % 3]; g.fill(); g.restore(); }
    // the frame: two posts and a lintel, empty sky through it
    const fx = x + w * 0.5, fw = w * 0.2, fh = h * 0.5;
    g.fillStyle = '#5e4630'; g.fillRect(fx - fw / 2 - 12, gy - fh, 16, fh); g.fillRect(fx + fw / 2 - 4, gy - fh, 16, fh); g.fillRect(fx - fw / 2 - 20, gy - fh - 14, fw + 40, 18);
    // a scrap of wall still on the left post
    g.fillStyle = '#a98b63'; poly(g, [[fx - fw / 2 - 12, gy - fh * 0.62], [fx - fw / 2 - 64, gy - fh * 0.3], [fx - fw / 2 - 72, gy], [fx - fw / 2 - 12, gy]]); g.fill();
    // age: vignette and specks
    g.fillStyle = rg(g, x + w / 2, y + h / 2, w * 0.2, w * 0.75, [0, 'rgba(80,50,20,0)'], [1, 'rgba(80,50,20,0.45)']); g.fillRect(x, y, w, h);
    for (let i = 0; i < 30; i++) { ell(g, x + r() * w, y + r() * h, 1.6, 1.6); g.fillStyle = 'rgba(60,40,20,0.35)'; g.fill(); }
    g.restore();
    rr(g, x, y, w, h, 14); g.strokeStyle = '#d8c9a8'; g.lineWidth = 4; g.stroke();
  }
  function selfiePhoto(g, x, y, w, h) {
    g.save(); rr(g, x, y, w, h, 14); g.clip();
    const k = w / 900; g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.translate(-540, -1040);
    selfieScene(g, T.flash, true);
    g.restore();
    rr(g, x, y, w, h, 14); g.strokeStyle = 'rgba(0,0,0,0.15)'; g.lineWidth = 3; g.stroke();
  }

  function shotH(g, t) {
    // the café, soft, behind the phone
    g.fillStyle = '#e8b98a'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 6; i++) { ell(g, 180 * i, 300 + (i % 3) * 200, 160, 120); g.fill(); }
    const px = 150, py = 230, pw = 780, ph = 1560;
    for (const k of [-1, 1]) {        // her forearms, in from the bottom corners to the phone's sides (the palms behind it)
      const ch = CH.barista; const a = k < 0 ? [-40, 2160] : [W + 40, 2160], b = k < 0 ? [px + 20, py + ph - 200] : [px + pw - 20, py + ph - 200];
      limb(g, a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)], b, 170, 150, 140, ch.skin);
      for (let i = 0; i < 3; i++) { rr(g, (k < 0 ? px - 34 : px + pw - 14), py + ph - 390 + i * 62, 48, 50, 22); g.fillStyle = ch.skin; g.fill(); }   // fingertips round the edge
    }
    // her hands at the bottom: forearms in from below, thumbs on the glass
    const bob = Math.sin(t * 1.3) * 4;
    g.save(); g.translate(0, bob);
    rr(g, px - 16, py - 16, pw + 32, ph + 32, 70); g.fillStyle = '#1b1d22'; g.fill();
    rr(g, px, py, pw, ph, 56); g.fillStyle = '#f4f1ea'; g.fill();
    // the chat header
    rr(g, px, py, pw, 170, 56); g.fillStyle = '#ffffff'; g.fill(); g.fillStyle = '#ffffff'; g.fillRect(px, py + 100, pw, 70);
    g.fillStyle = '#e8e3d8'; g.fillRect(px, py + 168, pw, 3);
    ell(g, px + 100, py + 105, 42, 42); g.fillStyle = '#c9a0c8'; g.fill();
    // grandma's avatar: white hair, glasses
    ell(g, px + 100, py + 112, 28, 30); g.fillStyle = '#d6a07e'; g.fill(); g.beginPath(); g.ellipse(px + 100, py + 96, 32, 24, 0, Math.PI, TAU); g.fillStyle = '#f2f0ec'; g.fill();
    g.strokeStyle = '#3a2a22'; g.lineWidth = 3; ell(g, px + 89, py + 112, 9, 8); g.stroke(); ell(g, px + 111, py + 112, 9, 8); g.stroke();
    txt(g, 'GRANDMA', px + 162, py + 128, 64, { color: '#1b1410', shadow: false });
    // her old message: the photo, then "The doorway!"
    const mx = px + 40, my = py + 220, mw = 520, mh = 400;
    rr(g, mx - 10, my - 10, mw + 20, mh + 110, 26); g.fillStyle = '#ffffff'; g.fill();
    oldPhoto(g, mx, my, mw, mh);
    txt(g, 'The doorway!', mx + 10, my + mh + 74, 58, { color: '#1b1410', shadow: false, cond: true });
    // her reply: the selfie drops in, then the heart
    if (t >= T.drop) {
      const k = D.eBack(clamp((t - T.drop) / 0.35)), rw = 520, rh = 400, rx = px + pw - 40 - rw, ry = py + 760 + (1 - k) * 260;
      g.save(); g.globalAlpha = clamp((t - T.drop) / 0.12);
      rr(g, rx - 10, ry - 10, rw + 20, rh + 70, 26); g.fillStyle = '#d7f5dc'; g.fill();
      selfiePhoto(g, rx, ry, rw, rh);
      if (t > T.drop + 0.4) txt(g, 'Sent', rx + rw - 80, ry + rh + 50, 40, { color: '#4a7a55', shadow: false });
      g.restore();
      if (t >= T.heart) {
        const hk = D.eBack(clamp((t - T.heart) / 0.3)), hx = rx + 40, hy = ry + rh + 20;
        g.save(); g.translate(hx, hy); g.scale(hk, hk);
        ell(g, 0, 0, 46, 46); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = '#e8e3d8'; g.lineWidth = 3; g.stroke();
        heart(g, 0, 4, 26);
        g.restore();
      }
    }
    // she taps Grandma's photo and it opens full screen, pushing in slowly on the door frame; then it closes
    const tapK = t >= T.tap && t < T.open + 0.1 ? clamp((t - T.tap) / 0.28) : 0;
    if (tapK > 0) { ell(g, mx + mw * 0.5, my + mh * 0.62, 30 + 70 * tapK, 30 + 70 * tapK); g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - tapK)})`; g.lineWidth = 8; g.stroke(); }
    const vo = t < T.open ? 0 : t < T.close ? D.eOut(clamp((t - T.open) / 0.3)) : 1 - D.eIn(clamp((t - T.close) / 0.25));
    if (vo > 0.001 && t < T.selfie) {
      g.save(); rr(g, px, py, pw, ph, 56); g.clip();
      g.fillStyle = `rgba(12,12,14,${0.96 * vo})`; g.fillRect(px, py, pw, ph);
      // the photo grows from its bubble to the screen's width
      const fw = lerp(mw, pw - 40, vo), fh = fw * (mh / mw), fx = lerp(mx, px + 20, vo), fy = lerp(my, py + (ph - fh) / 2 - 60, vo);
      const push = 1 + 0.32 * D.sm(clamp((t - T.open - 0.3) / (T.close - T.open - 0.3)));
      g.save(); rr(g, fx, fy, fw, fh, 14); g.clip();
      const cx = fx + fw * 0.5, cy = fy + fh * 0.55;
      g.translate(cx, cy); g.scale(push, push); g.translate(-cx, -cy);
      oldPhoto(g, fx, fy, fw, fh);
      g.restore();
      g.restore();
    }
    // the message box and keyboard hint at the bottom (below the safe line: nothing to read there)
    if (vo < 0.5) { rr(g, px + 30, py + ph - 150, pw - 60, 90, 45); g.fillStyle = '#ffffff'; g.fill(); }
    g.restore();
    // her thumbs on the glass at the bottom corners (the forearms come in from below, behind the phone)
    const ch = CH.barista;
    for (const k of [-1, 1]) {
      const bx = k < 0 ? px + 6 : px + pw - 6, by = py + ph - 170 + bob;
      g.save(); g.translate(bx, by); g.rotate(k * -0.62);
      rr(g, -38, -170, 76, 210, 38); g.fillStyle = lg(g, -38, 0, 38, 0, [0, ch.skinD], [0.5, ch.skin], [1, ch.skinH]); g.fill();
      rr(g, -26, -162, 52, 48, 22); g.fillStyle = '#f4dccb'; g.fill();               // the nail
      g.restore();
    }
  }
  function heart(g, x, y, r) {
    g.beginPath(); g.moveTo(x, y + r * 0.9); g.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.8, y - r * 1.2, x, y - r * 0.45); g.bezierCurveTo(x + r * 0.8, y - r * 1.2, x + r * 1.4, y - r * 0.1, x, y + r * 0.9); g.closePath();
    g.fillStyle = '#ff3b5c'; g.fill();
  }

  // ------------------------------------------------------------------ the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); buildCafe(); },
    run(t, b, S) {
      const g = S.g;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
      g.save();
      if (t < T.out1) shotA(g, t);
      else if (t < T.out2) shotB(g, t);
      else if (t < T.out3) shotC(g, t);
      else if (t < T.stop + 0.9) shotD(g, t);
      else if (t < T.under) shotF(g, t);
      else if (t < T.chat) shotG(g, t);
      else if (t < T.selfie) shotH(g, t);
      else if (t < T.chat2) shotSelfie(g, t);
      else shotH(g, t);
      g.restore();
    },
  });

  U.endcard();
  C.start();
})();
