// Reel 67 The Deal: the picture. One canvas per shot; every shot is a pure function of t (seek(t) contract), timed
// to the placed narration (film/words.js). The drawings are in draw67.js. The shots, in order (docs/shotlist.md):
//   1 frame 0: the detective slides your friend's yellow slip across (D1, D2)
//   2 the deli's camera (N1, first half), then the front desk: the yellow slips signed (N1, second half)
//   3 the white form and the pen; he sits back (D3, D4)   4 the pick (N2 and its hold)
//   5 he lifts the slip: PROPERTY RECEIPT (D5, N3, N4)      6 at the door (N5)   7 your friend, alone (N6)
//   8 his door opens (N7)   9 the same words (D6), an insert   10 closer: he reads your folded slip (N8); the camera pulls
//     back to the whole table and his hand goes to the pen (N9, N10)
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, D = window.D67;
  const { PAL, DET, FR, YOU } = D;
  C.fonts = ['700 condensed 68px Bahn', '700 46px Mono', '700 22px Mono', '600 semi-condensed 64px Bahn'];

  // ------------------------------------------------------------------ time
  const Wd = (p) => K.words(p);
  const t0 = (p) => K.pStart(p), t1 = (p) => K.pEnd(p);
  const wt = (p, i) => Wd(p)[Math.min(i, Wd(p).length - 1)].t0;
  const we = (p, i) => Wd(p)[Math.min(i, Wd(p).length - 1)].t1;
  const mj = (u) => { u = clamp(u); return u * u * u * (10 - 15 * u + 6 * u * u); };          // minimum jerk
  const tw = (t, a, b) => mj((t - a) / Math.max(1e-3, b - a));
  const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  // keyed values: [[time, value], ...], minimum-jerk between keys; values are numbers or [x, y]
  function keyed(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const u = tw(t, keys[i - 1][0], keys[i][0]), a = keys[i - 1][1], b = keys[i][1];
        return Array.isArray(a) ? lerp2(a, b, u) : lerp(a, b, u);
      }
    }
    return keys[keys.length - 1][1];
  }
  // the detective's mouth: open only inside his own words (never under the narrator's)
  const DLINES = ['d01', 'd02', 'd03', 'd04', 'd05', 'd06'];
  function talk(t) {
    for (const p of DLINES) {
      if (!Wd(p).length || t < t0(p) - 0.02 || t > t1(p) + 0.02) continue;
      for (const w of Wd(p)) if (t >= w.t0 - 0.02 && t <= w.t1) {
        const u = (t - w.t0) / Math.max(0.05, w.t1 - w.t0);
        return 0.18 + 0.34 * Math.abs(Math.sin(u * Math.PI * Math.max(1, Math.round((w.t1 - w.t0) / 0.14))));
      }
    }
    return 0;
  }
  const blinkAt = (t, list) => { let b = 0; for (const x of list) { const d = Math.abs(t - x); if (d < 0.09) b = Math.max(b, 1 - d / 0.09); } return b; };
  const breathe = (t, f = 0.23, ph = 0) => Math.sin((t * f + ph) * Math.PI * 2);

  // ------------------------------------------------------------------ the shots' edges, from the words
  const T = {};
  T.s2a = t0('n01') - 0.06;
  T.s2b = wt('n01', 7) - 0.05;                               // "…and they booked you anyway."
  T.s3 = t0('d03') - 0.25;
  T.s4 = t0('n02') - 0.08;
  T.s5 = t0('d05') - 0.15;
  T.s6 = t0('n05') - 0.1;
  T.s7 = t0('n06') - 0.1;
  T.s8 = t0('n07') - 0.1;
  T.s9 = t0('d06') - 0.35;
  T.s10 = t0('n08') - 0.05;
  T.s11 = t0('n09') - 0.1;
  T.end = C.bt('end');
  const B = (s) => s / 0.5;                                  // seconds → beats (120 bpm)
  function shot(name, a, b, draw) {
    scene({ name, from: B(a), to: B(b), build(root, S) { S.g = canvas(root); }, run(t, b2, S) { const g = S.g; K.clear(g); D.boil(t); draw(g, t); } });
  }

  // ------------------------------------------------------------------ captions (quotes and key words only, drawn on the canvas)
  function caption(g, lines, a, y = 300, size = 66, o = {}) {
    if (a <= 0.001) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a);
    g.font = `700 ${size}px Bahn`; g.fontStretch = 'condensed'; g.textAlign = o.align || 'center'; g.textBaseline = 'top';
    lines.forEach((s, i) => {
      const x = o.x ?? 525, yy = y + i * size * 1.02;
      if (window.__CAPLOG) { const w = g.measureText(s).width, al = o.align || 'center', x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; window.__CAPLOG.push({ s, x0: Math.round(x0), x1: Math.round(x0 + w), y0: Math.round(yy), y1: Math.round(yy + size) }); }
      g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(8,10,13,0.92)'; g.strokeText(s, x, yy);
      g.fillStyle = o.col || '#f6f2ea'; g.fillText(s, x, yy);
    });
    g.restore();
  }
  const capA = (t, a, b) => clamp((t - a) / 0.12) * (1 - clamp((t - b) / 0.18));

  // ------------------------------------------------------------------ the detective at your table (POV)
  // P: cx, cy (head centre), s (scale), yaw, look, blink, mouth, raise, smile, lean (moves the shoulders), arms: 'table' | 'fold'
  function detBody(g, P) {
    g.save(); g.translate(P.cx, P.cy); g.scale(P.s, P.s);
    g.save(); g.translate(0, -34); D.shirtFront(g, { sh: (P.yaw || 0) * 40, belt: P.belt, w: 1.06 }); g.restore();
    D.headFront(g, DET, { yaw: P.yaw || 0, look: P.look || [0, 0.08], blink: P.blink || 0, squint: P.squint ?? 0.32, mouth: { open: P.mouth || 0, smile: P.smile || 0 }, raise: P.raise || 0 });
    g.restore();
  }
  const SLV = { sleeve: PAL.shirt, sleeveD: PAL.shirtD, sleeveL: PAL.shirtL, skin: DET.skin, skinD: DET.skinD };
  function detArm(g, P, side, to, o = {}) {                  // side -1: his right arm (screen left); +1: his left (screen right)
    const s = P.s, sh = [P.cx + side * 236 * s + (P.yaw || 0) * 30 * s, P.cy + 290 * s];
    return D.arm(g, Object.assign({ sh, to, upper: 270 * s, fore: 255 * s, bend: side, cuff: 0.3, w0: 54 * s, w1: 44 * s, w2: 31 * s, hs: 1.2 * s, side: side > 0 ? 1 : -1, pose: 'palm' }, SLV, o));
  }
  function foldedArms(g, P) {                                // arms folded across the chest: each forearm level, the far one first
    const s = P.s, cx = P.cx, cy = P.cy;
    for (const side of [1, -1]) {
      const sh = [cx + side * 236 * s, cy + 300 * s];
      D.arm(g, Object.assign({ sh, to: [cx - side * 140 * s, cy + 455 * s + (side > 0 ? 16 : 0) * s], el: [cx + side * 250 * s, cy + 540 * s], upper: 300 * s, fore: 270 * s, bend: side, cuff: 0.32, w0: 60 * s, w1: 50 * s, w2: 36 * s, hs: 1.15 * s, side: side, pose: 'fist', ang: side > 0 ? Math.PI * 0.98 : 0.04 }, SLV));
    }
  }
  function foldPose(P, side) {
    const s = P.s;
    return { to: [P.cx - side * 140 * s, P.cy + 455 * s + (side > 0 ? 16 : 0) * s], el: [P.cx + side * 250 * s, P.cy + 540 * s], ang: side > 0 ? Math.PI * 0.98 : 0.04, pose: 'fist' };
  }
  function detArmBlend(g, P, side, A, u) {                    // A: the table pose; u = 1 is folded
    const F = foldPose(P, side), k = mj(u);
    return detArm(g, P, side, lerp2(A.to, F.to, k), { el: lerp2(A.el, F.el, k), ang: lerp(A.ang, F.ang, k), pose: k > 0.55 ? 'fist' : (A.pose || 'palm'), hs: 1.2 * P.s - 0.05 * k });
  }
  // your own hands at the table's near edge, from below the frame (navy sleeves)
  function yourHands(g, t, o = {}) {
    const L = o.L || [200, 1700], R = o.R || [880, 1700], k = o.s ?? 1;
    const YS = { sleeve: PAL.you, sleeveD: PAL.youD, skin: YOU.skin, skinD: YOU.skinD };
    D.arm(g, Object.assign({ sh: [L[0] - 180 * k, 2250], to: L, upper: 380 * k, fore: 360 * k, bend: -1, cuff: 1, w0: 84 * k, w1: 70 * k, w2: 50 * k, hs: 1.6 * k, pose: o.poseL || 'relax', side: -1, ang: o.angL ?? -1.25 }, YS));
    D.arm(g, Object.assign({ sh: [R[0] + 180 * k, 2250], to: R, upper: 380 * k, fore: 360 * k, bend: 1, cuff: 1, w0: 84 * k, w1: 70 * k, w2: 50 * k, hs: 1.6 * k, pose: o.poseR || 'relax', side: 1, ang: o.angR ?? -1.9 }, YS));
  }
  const friendSlip = (g) => D.receipt(g, { who: 'friend', sig: 1 });
  // a point on a sheet drawn by sheetAt (sheet units u, v) in screen space
  const sheetPt = (sx, sy, ss, sr, sfy, h, u, v) => {
    const x = (u - D.SW / 2) * ss, y = (v - h / 2) * ss * sfy;
    return [sx + x * Math.cos(sr) - y * Math.sin(sr), sy + x * Math.sin(sr) + y * Math.cos(sr)];
  };
  // in your friend's room: your own yellow slip from the front desk, folded so only its foot shows (the line, your
  // signature, SIGNATURE), as his fingers hid PROPERTY from you on frame 0. Yellow, like every receipt in the film: two
  // fresh reviews read a grey or pale sheet as your signed statement, which is false for everyone who said nothing.
  const FOLD_H = 200;
  const yourSheetFolded = (g) => {
    D.poly(g, D.jit([[0, 0], [D.SW, 0], [D.SW, FOLD_H], [0, FOLD_H]], 509, 0.6)); g.fillStyle = PAL.yellow; g.fill(); D.ink(g, 4, '#5d5640');
    g.fillStyle = 'rgba(110,80,10,0.28)'; g.fillRect(4, 4, D.SW - 8, 16);                   // the fold along its top: the rest is folded under
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(4, 20, D.SW - 8, 3);
    g.fillStyle = '#766f5e'; g.fillRect(34, 140, 532, 3);
    g.font = '400 20px Mono'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillText('SIGNATURE', 34, 170);
    D.signature(g, 'you', 1, 70, 134);
  };
  const FR_PEN = [900, 1420, -2.75];                        // the pen on your friend's table, there from his first shot

  // ================================================================== 1 · frame 0: "Your friend just signed this."
  shot('s1', 0, T.s2a, (g, t) => {
    const dr = K.drift(t, 4), push = 1 + 0.035 * tw(t, 0, T.s2a);
    K.cam(g, { s: push, x: dr.x, y: dr.y, oy: 900 });
    D.roomBack(g, { door: 0, doorX: 800, flagX: 110, flagY: 520, clock: true, clockX: 300, clockY: 430, t });
    D.lamp(g, 540, 160);
    const br = breathe(t);
    // he leans in; on "He says the robbery was your idea" his eyes drop to the slip and come back to you
    const look = t < t0('d02') + 0.25 ? [0, 0.1] : t < wt('d02', 3) ? [0.1, 0.6] : [0, 0.08];
    const P = { cx: 540, cy: 620 + br * 3, s: 0.98, yaw: -0.04, look, blink: blinkAt(t, [1.45, 4.6]), squint: 0.32, mouth: talk(t), smile: 0.25, raise: 0.1 };
    detBody(g, P);
    D.table(g, { y0: 1075, lightX: 520, lightY: 1250 });
    // the slip slides in (already moving on frame 0) and settles
    const slide = tw(t, -0.55, 0.5);
    const sx = 572, sy = lerp(1228, 1300, slide), sr = lerp(-0.1, -0.045, slide);
    D.sheetAt(g, sx, sy, 0.98, sr, 0.86, D.RH, friendSlip);
    // his right hand slides the slip in by its top left, his fingers lying across "PROPERTY"; then it lets go and rests
    // beside it. His left reaches to the slip's corner with two fingers, then taps the signature.
    const hold = sheetPt(sx, sy, 0.98, sr, 0.86, D.RH, -6, 52), off = tw(t, 1.45, 2.15);
    detArm(g, P, -1, lerp2(hold, [214 + br * 2, 1296], off), { el: lerp2([166, 1096], [196, 1112], off), ang: lerp(sr - 0.04, 1.3, off), pose: 'palm', hs: lerp(1.22, 1.18, off) });
    const tapT = [wt('d02', 3) - 0.05, we('d02', 5) - 0.2];                 // on "robbery" and "idea"
    const tapIn = tw(t, t0('d02') - 0.1, t0('d02') + 0.45);
    let tap = 0; for (const x of tapT) { const d = t - x; if (d > 0 && d < 0.3) tap = Math.max(tap, Math.sin(d / 0.3 * Math.PI)); }
    const corner = [sx + 236, sy - 176], sig = [sx + 262, sy + 26 - tap * 24];
    detArm(g, P, 1, lerp2(corner, sig, tapIn), { el: lerp2([892, 1100], [920, 1140], tapIn), pose: tapIn > 0.5 ? 'point' : 'palm', ang: lerp(2.3, 2.6, tapIn) });
    D.vignette(g, 540, 1000, 420, 1200, 0.72);
    D.finish(g);
    caption(g, ['“YOUR FRIEND JUST SIGNED THIS.”'], capA(t, -1, t1('d01') + 0.15), 282, 64);
    caption(g, ['“HE SAYS THE ROBBERY WAS YOUR IDEA.”'], capA(t, t0('d02') - 0.05, t1('d02') + 0.3), 282, 56);
  });

  // ================================================================== 2a · the deli's camera: "You two only walked past that shop,"
  function walker(g, x, y, s, ph, P, o = {}) {              // a figure seen from a high camera, walking to screen right
    g.save(); g.translate(x, y); g.scale(s, s);
    const sw = Math.sin(ph), bob = Math.abs(Math.cos(ph)) * 10;
    for (const [k, a] of [[-1, sw], [1, -sw]]) {               // the legs: hip, knee, foot
      const hip = [k * 22, -230], knee = [k * 20 + a * 40, -126], foot = [k * 16 + a * 78, -12 + Math.max(0, -a) * 12];
      D.limb(g, hip, knee, foot, 30, 25, 20, P.legs, 5, P.legsD);
      D.ell(g, foot[0] + 16, foot[1], 30, 14); D.fillInk(g, '#20262a', 4);
    }
    const body = D.jit([[-66, -430 - bob], [66, -430 - bob], [78, -214], [-74, -214]], 31);
    D.blob(g, body, true, 0.3); D.fillInk(g, P.body, 5);
    for (const k of [-1, 1]) {                                // the arms swing against the legs; one goes round the other's shoulder
      const a = -k * sw * 0.5, shp = [k * 62, -410 - bob];
      const hd = o.hug && k > 0 ? [k * 120, -440 - bob] : [k * 74 + a * 70, -228 - bob];
      const el = o.hug && k > 0 ? [k * 100, -360 - bob] : [k * 78 + a * 40, -318 - bob];
      D.limb(g, shp, el, hd, 25, 21, 17, P.body, 5, P.bodyD);
      D.ell(g, hd[0], hd[1] + 6, 17, 17); D.fillInk(g, P.skin, 4);
    }
    const ht = o.turn || 0, hx = 6 + ht * 10, hy = -490 - bob;    // the head, turned toward the other one, laughing
    if (P.curls) { const pts = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * (0.95 + 1.1 * i / 18), r = 64 + (i % 2 ? 14 : 4); pts.push([hx + Math.cos(a) * r, hy - 6 + Math.sin(a) * r * 0.95]); } D.blob(g, pts, true, 0.5); D.fillInk(g, P.hair, 5); }
    D.ell(g, hx, hy, 56, 62); D.fillInk(g, P.skin, 5);
    if (P.curls) { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + 0.84 * i / 6); D.ell(g, hx + Math.cos(a) * 50, hy - 8 + Math.sin(a) * 54, 15, 13); D.fillInk(g, P.hair, 3); } }
    else { g.save(); D.ell(g, hx, hy, 56, 62); g.clip(); D.ell(g, hx - 4, hy - 52, 66, 34); g.fillStyle = P.hair; g.fill(); g.restore(); D.ell(g, hx, hy, 56, 62); D.ink(g, 5); }
    const fx = hx + ht * 26;
    for (const k of [-1, 1]) { g.beginPath(); g.arc(fx + k * 18, hy - 4, 7, Math.PI * 1.1, Math.PI * 1.9); D.ink(g, 4); }   // eyes shut with laughing
    D.blob(g, [[fx - 18, hy + 22], [fx + 18, hy + 22], [fx + 10, hy + 22 + 14 * (o.laugh || 0.5)], [fx - 10, hy + 22 + 14 * (o.laugh || 0.5)]], true, 0.6); g.fillStyle = '#3a1418'; g.fill(); D.ink(g, 3);
    g.restore();
  }
  shot('s2a', T.s2a, T.s2b, (g, t) => {
    const u = (t - T.s2a) / (T.s2b - T.s2a);
    K.cam(g, { s: 1 + 0.03 * u });
    // the street at night through the deli's security camera, drawn in colour and then turned grey-green
    g.fillStyle = '#4b4e52'; g.fillRect(0, 0, 1080, 1920);                                           // the facade
    D.rr(g, 40, 380, 760, 760, 6); D.fillInk(g, '#f6e9c4', 6);                                       // the lit window
    g.save(); D.rr(g, 40, 380, 760, 760, 6); g.clip();
    for (let r = 0; r < 5; r++) { g.fillStyle = '#8b8f93'; g.fillRect(40, 520 + r * 140, 760, 10); for (let c = 0; c < 9; c++) { D.rr(g, 60 + c * 82, 440 + r * 140, 64, 80, 6); g.fillStyle = ['#c0613a', '#3f7a4c', '#d3b24a', '#5a6fa8', '#a0463f'][(r * 3 + c) % 5]; g.fill(); } }
    g.restore();
    D.rr(g, 830, 380, 240, 760, 4); D.fillInk(g, '#33383d', 6);                                      // the door
    D.rr(g, 40, 300, 760, 64, 6); D.fillInk(g, '#1f2428', 5);                                        // the sign
    g.fillStyle = '#f4ead2'; g.font = '700 46px Bahn'; g.fontStretch = 'condensed'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('CORNER DELI · OPEN LATE', 420, 334);
    g.fillStyle = '#7d8186'; g.fillRect(0, 1140, 1080, 420);                                         // the pavement
    g.fillStyle = '#a8acb0'; g.fillRect(0, 1560, 1080, 18); g.fillStyle = '#2d3135'; g.fillRect(0, 1578, 1080, 400);   // the kerb, the road
    // the two of you, left to right, laughing; he throws an arm round your shoulder
    const x = lerp(120, 640, u), ph = (t - T.s2a) * 7.2;
    const hug = clamp((u - 0.35) / 0.2);
    walker(g, x - 110, 1490, 0.9, ph + 0.7, { body: PAL.you, bodyD: PAL.youD, legs: '#3b4048', legsD: '#2b2f35', skin: YOU.skin, hair: '#1b1512' }, { turn: 0.55, laugh: 0.6 });
    walker(g, x + 90 - hug * 30, 1520, 0.92, ph, { body: PAL.fr, bodyD: PAL.frD, legs: '#40464e', legsD: '#2e3238', skin: FR.skin, hair: '#120d0b', curls: true }, { turn: -0.7, laugh: 1 });
    // the camera's look: grey-green, scanlines, noise, a dark rim, CAM 2 and the red dot
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.globalAlpha = 0.85; g.fillRect(0, 0, 1080, 1920);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; g.fillStyle = '#a3baa9'; g.fillRect(0, 0, 1080, 1920);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(0,0,0,0.14)'; for (let y = 0; y < 1920; y += 6) g.fillRect(0, y, 1080, 2);
    const r = C.mulberry32(9000 + Math.floor(t * 15));
    g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 900; i++) g.fillRect(r() * 1080, r() * 1920, 3, 3);
    g.restore();
    D.vignette(g, 540, 1000, 420, 1200, 0.8);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = 'rgba(230,240,232,0.9)'; g.font = '700 40px Mono'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('CAM 2', 90, 1470);
    if (Math.floor(t * 2) % 2 === 0) { D.ell(g, 900, 1492, 14, 14); g.fillStyle = '#e0342e'; g.fill(); }
    g.restore();
  });

  // ================================================================== 2b · the front desk: "…and they booked you anyway."
  function deskTop(g, t, P) {                                 // the counter from above: two bags, two yellow slips, two hands signing
    g.fillStyle = '#b9bcb5'; g.fillRect(-200, -200, 1480, 2400);
    g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 3; for (let y = 0; y < 1920; y += 60) { g.beginPath(); g.moveTo(-200, y); g.lineTo(1300, y + 4); g.stroke(); }
    // the two clear bags with what was in your pockets
    const bag = (x, y, items) => {
      D.rr(g, x - 190, y - 130, 380, 280, 30); g.fillStyle = 'rgba(235,242,246,0.45)'; g.fill(); D.ink(g, 4, 'rgba(40,50,60,0.7)');
      items(); D.rr(g, x - 190, y - 130, 380, 280, 30); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 150, y - 100); g.lineTo(x - 70, y - 110); g.stroke();
    };
    bag(300, 420, () => {
      D.rr(g, 170, 330, 120, 210, 18); D.fillInk(g, '#202428', 5);                             // your phone, black
      D.rr(g, 318, 334, 130, 88, 12); D.fillInk(g, '#3b2f28', 5);                              // your wallet
      D.ell(g, 380, 470, 34, 34); D.ink(g, 6, '#7a7f86'); for (let i = 0; i < 2; i++) { D.rr(g, 396 + i * 6, 476 + i * 12, 58, 18, 6); D.fillInk(g, '#a9aeb4', 4); }   // two keys on a ring
    });
    bag(780, 420, () => {
      D.rr(g, 640, 330, 120, 210, 18); D.fillInk(g, '#3e8d58', 5);                             // his phone in its green case, cracked
      D.line(g, [[660, 360], [700, 420], [690, 470], [730, 520]], 3, '#e8f2ea');
      D.rr(g, 790, 340, 140, 100, 12); D.fillInk(g, '#6b4a33', 5);                             // his wallet
      D.ell(g, 850, 500, 34, 34); D.ink(g, 6, '#7a7f86'); for (let i = 0; i < 4; i++) { D.rr(g, 866 + i * 6, 506 + i * 10, 56, 16, 6); D.fillInk(g, '#a9aeb4', 3); }
    });
    // the two slips, yours on the left and his on the right, each being signed
    const yourP = P.you, hisP = P.his;
    D.sheetAt(g, 300, 980, 0.62, -0.03, 1, D.RH, (gg) => D.receipt(gg, { who: 'you', sig: yourP }), 0.2);
    D.sheetAt(g, 780, 990, 0.62, 0.025, 1, D.RH, (gg) => D.receipt(gg, { who: 'friend', sig: hisP }), 0.2);
    // the writing hands: the pen's tip rides the end of each signature
    const tipOf = (cx, cy, s, r, who, p) => {
      const [lx, ly] = D.sigTip(who, Math.max(0.01, p), 70, 404);
      const x = (lx - D.SW / 2) * s, y = (ly - D.RH / 2) * s;
      return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)];
    };
    const yt = tipOf(300, 980, 0.62, -0.03, 'you', yourP), ht = tipOf(780, 990, 0.62, 0.025, 'friend', hisP);
    const writingHand = (tip, sleeve, sleeveD, skin, skinD, side) => {
      const a = 1.02, dx = Math.cos(a), dy = Math.sin(a), hs = 0.95;
      D.pen(g, tip[0], tip[1], a, 0.62);
      const wr = [tip[0] + dx * (72 + 104 * hs), tip[1] + dy * (72 + 104 * hs)];
      D.arm(g, { sh: [wr[0] + 120 + side * 40, 2150], to: wr, el: [wr[0] + 70 + side * 30, wr[1] + 330], cuff: 1, w0: 70, w1: 58, w2: 40, hs, pose: 'hold', side: 1, ang: a + Math.PI, sleeve, sleeveD, skin, skinD });
    };
    writingHand(yt, PAL.you, PAL.youD, YOU.skin, YOU.skinD, -1);
    writingHand(ht, PAL.fr, PAL.frD, FR.skin, FR.skinD, 1);
  }
  shot('s2b', T.s2b, T.s3, (g, t) => {
    const u = (t - T.s2b) / (T.s3 - T.s2b);
    K.cam(g, { s: 1.0 + 0.025 * u, x: -80, oy: 900 });                    // 80 px left and a gentler push: your friend's signing hand
                                                                          // stays inside x 950, the bags' top edge below 269
    deskTop(g, t, { you: tw(t, T.s2b + 0.05, T.s2b + 1.6), his: tw(t, T.s2b + 0.15, T.s3 - 0.15) });
    D.vignette(g, 540, 820, 420, 1250, 0.6);
    D.finish(g, { warm: 0.2, cool: 0.3 });
  });

  // ================================================================== 3 · the deal: "Sign against him… Stay quiet…"
  const FORM_AT = [470, 1300], PEN_AT = [560, 1345];
  function roomPOV(g, t, P) {                               // the room, the detective, the table and what's on it
    D.roomBack(g, { door: 0, doorX: 800, flagX: 110, flagY: 520, clock: P.clock ?? true, clockX: 300, clockY: 430, t });
    D.lamp(g, 540, 160);
    detBody(g, P);
    D.table(g, { y0: 1075, lightX: 520, lightY: 1250 });
  }
  shot('s3', T.s3, T.s4, (g, t) => {
    const dr = K.drift(t, 4);
    K.cam(g, { s: 1.0, x: dr.x, y: dr.y, oy: 900 });
    const back = tw(t, t0('d04') - 0.1, t0('d04') + 0.9);                 // "Stay quiet": he sits back and folds his arms
    const br = breathe(t);
    const P = { cx: 540, cy: lerp(620, 570, back) + br * 3, s: lerp(0.98, 0.9, back), yaw: lerp(-0.04, 0.03, back), look: [0, 0.08], blink: blinkAt(t, [t0('d03') + 1.6]), mouth: talk(t), smile: lerp(0.2, 0.35, back), raise: 0.1 };
    roomPOV(g, t, P);
    // your friend's slip moves to the right edge; the white form comes in front of you, and the pen onto it
    D.sheetAt(g, lerp(520, 900, tw(t, T.s3, T.s3 + 0.5)), lerp(1300, 1270, tw(t, T.s3, T.s3 + 0.5)), 1.0, lerp(-0.045, 0.12, tw(t, T.s3, T.s3 + 0.5)), 0.86, D.RH, friendSlip);
    const fIn = tw(t, t0('d03') - 0.05, t0('d03') + 0.7);
    D.sheetAt(g, lerp(470, FORM_AT[0], fIn), lerp(1110, FORM_AT[1], fIn), 0.9, -0.02, 0.7, D.FH, (gg) => D.form(gg));
    const pIn = tw(t, wt('d03', 4), wt('d03', 4) + 0.5);
    if (pIn > 0) D.pen(g, lerp(700, PEN_AT[0], pIn), lerp(1180, PEN_AT[1], pIn), lerp(-0.5, -0.32, pIn), 1.0);
    const slideL = fIn * (1 - tw(t, t0('d03') + 0.8, t0('d03') + 1.4));
    const penR = pIn > 0 && pIn < 1 ? Math.sin(pIn * Math.PI) : 0;
    detArmBlend(g, P, -1, { to: lerp2([300, 1150], [392, 1120], slideL), el: [200, 1104], ang: 1.4, pose: 'palm' }, back);
    detArmBlend(g, P, 1, { to: lerp2([780, 1160], [PEN_AT[0] + 150, PEN_AT[1] - 70], penR), el: [884, 1106], ang: lerp(2.0, 2.4, penR), pose: penR > 0.3 ? 'hold' : 'palm' }, back);
    D.vignette(g, 540, 1000, 420, 1200, 0.72);
    D.finish(g);
  });

  // ================================================================== 4 · the pick: "Do you sign?" and the hold
  shot('s4', T.s4, T.s5, (g, t) => {
    const u = (t - T.s4) / (T.s5 - T.s4);
    const dr = K.drift(t, 3);
    const cs = 1.05 + 0.05 * mj(u), cx0 = dr.x - 20, cy0 = dr.y - 30;
    K.cam(g, { s: cs, x: cx0, y: cy0, ox: 520, oy: 620 });              // the push centres on his face: his hair stays below 269
    const br = breathe(t);
    const P = { cx: 540, cy: 570 + br * 3, s: 0.9, yaw: 0.03, look: [0, 0.06], blink: Math.max(0.15, blinkAt(t, [T.s4 + 1.2])), mouth: 0, smile: 0.35, raise: 0.55 * tw(t, T.s4, T.s4 + 0.6) };
    roomPOV(g, t, P);
    // your friend's slip at the right edge, out of the light and out of focus
    g.save(); g.filter = 'blur(7px) brightness(0.62)';
    D.sheetAt(g, 900, 1270, 1.0, 0.12, 0.86, D.RH, friendSlip);
    g.restore();
    D.sheetAt(g, FORM_AT[0], FORM_AT[1], 0.9, -0.02, 0.7, D.FH, (gg) => D.form(gg));
    D.pen(g, PEN_AT[0], PEN_AT[1], -0.32, 1.0);
    detArmBlend(g, P, -1, { to: [300, 1150], el: [200, 1104], ang: 1.4 }, 1);
    detArmBlend(g, P, 1, { to: [780, 1160], el: [884, 1106], ang: 2.0 }, 1);
    D.vignette(g, 520, 1050, 380, 1150, 0.78);
    D.finish(g);
    // a ring round the pen runs out over the hold
    const hold0 = t1('n02'), hold1 = t0('d05') - 0.1, left = 1 - clamp((t - hold0) / (hold1 - hold0));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const pc = [520 + cs * (PEN_AT[0] + 120 - 520) + cx0, 620 + cs * (PEN_AT[1] - 40 - 620) + cy0];   // the ring stays round the pen as the camera pushes in
    g.globalAlpha = clamp((t - T.s4) / 0.2);
    g.beginPath(); g.arc(pc[0], pc[1], 170, 0, Math.PI * 2); g.strokeStyle = 'rgba(8,10,13,0.5)'; g.lineWidth = 16; g.stroke();
    g.beginPath(); g.arc(pc[0], pc[1], 170, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); g.strokeStyle = '#f6f2ea'; g.lineWidth = 9; g.lineCap = 'round'; g.stroke();
    g.restore();
    const ca = capA(t, wt('n02', 2) - 0.05, T.s5 - 0.1);
    caption(g, ['SIGN'], ca, 1438, 88, { align: 'left', x: 100 });
    caption(g, ['SAY NOTHING'], ca, 1438, 88, { align: 'right', x: 945 });
  });

  // ================================================================== 5 · "Take your time." · "But look at what your friend signed."
  shot('s5', T.s5, T.s6, (g, t) => {
    const stand = tw(t, T.s5 + 0.1, T.s5 + 1.0);
    const lift = tw(t, t0('n03') - 0.2, t0('n03') + 0.9);                // the slip comes up and turns to you
    const zoom = tw(t, t0('n03') + 0.75, t0('n03') + 1.7);              // in on the print: its words as big as the reveal needs
    const close = tw(t, t0('n04') - 0.1, t0('n04') + 1.2);               // then a little further on the list
    const dr = K.drift(t, 3);
    K.cam(g, { s: 1.0 + 0.04 * stand, x: dr.x, y: dr.y + 60 * stand, oy: 900 });
    const br = breathe(t);
    const P = { cx: 540, cy: lerp(570, 456, stand) + br * 3, s: lerp(0.9, 0.86, stand), yaw: 0.03, look: [0.25 * stand, 0.3 * stand], blink: 0, mouth: talk(t), smile: 0.35, raise: 0.2, belt: 1080 };
    roomPOV(g, t, P);
    // until he lifts it, your friend's slip stays as the pick left it: under the form's edge, out of focus (as in s4)
    const lift0 = lift < 0.02;
    if (lift0) { g.save(); g.filter = 'blur(7px) brightness(0.62)'; D.sheetAt(g, 900, 1270, 1.0, 0.12, 0.86, D.RH, friendSlip); g.restore(); }
    D.sheetAt(g, FORM_AT[0], FORM_AT[1], 0.9, -0.02, 0.7, D.FH, (gg) => D.form(gg));
    D.pen(g, PEN_AT[0], PEN_AT[1], -0.32, 1.0);
    // his hand reaches the slip at the edge and carries it up toward the lens
    const reach = tw(t, T.s5 + 0.3, T.s5 + 0.9);
    const ss = lerp(1.0, 1.55, lift) * lerp(1, 1.32, zoom) * lerp(1, 1.1, close), sr = lerp(0.12, 0, lift), sfy = lerp(0.86, 1, lift);
    // the push in keeps the list's left edge on screen: the sheet's text margin (34 units) lands at x 110
    // the print's left margin (34 units) lands at x 110, its middle (v 100) at y 680: at the closest (ss 2.25, through this
    // shot's camera) the signature's line and its SIGNATURE label stay above 1536 (three fresh reviews found them in the caption
    // zone at y 860 and ss 2.76); his eyes still show over the slip
    const sx = lerp(lerp(900, 540, lift), 110 + (D.SW / 2 - 34) * ss, zoom), sy = lerp(1270, 860, lift);
    const sy2 = lerp(sy, 680 + (D.RH / 2 - 100) * ss, zoom);
    const unfold = 1 - tw(t, T.s5, T.s5 + 0.55);
    detArmBlend(g, P, -1, { to: [300, 1150], el: [196, lerp(1104, 1060, stand)], ang: 1.4 }, unfold);
    if (lift0) detArmBlend(g, P, 1, { to: lerp2([780, 1160], [905, 1160], reach), el: [888, lerp(1106, 1060, stand)], ang: 2.0, pose: reach > 0.6 ? 'hold' : 'palm' }, unfold);
    if (!lift0) {                                             // it comes up off the table, into the light and into focus
      const foc = clamp(lift / 0.3);
      g.save(); if (foc < 1) g.filter = `blur(${(7 * (1 - foc)).toFixed(2)}px) brightness(${(0.62 + 0.38 * foc).toFixed(3)})`;
      D.sheetAt(g, sx, sy2, ss, sr, sfy, D.RH, friendSlip, 0.35 * (1 - lift) + 0.15);
      g.restore();
    }
    if (lift >= 0.02) {                                       // his hand holds the slip's top right corner; his forearm comes from behind its edge
      const cy2 = sy2, corner = [sx + (D.SW / 2) * ss * 0.92, cy2 - (D.RH / 2) * ss * sfy + 20];
      const hk = lerp(1.25, 1.6, zoom);
      D.limb(g, [corner[0] + 260, corner[1] + 200], [corner[0] + 150, corner[1] + 90], [corner[0] + 60, corner[1] + 20], 44 * hk, 38 * hk, 30 * hk, DET.skin, 6, DET.skinD);
      D.hand(g, corner[0] + 60, corner[1] + 20, -2.5, DET.skin, DET.skinD, 'hold', { s: hk, side: -1 });
    }
    D.vignette(g, 540, 950, 460, 1250, 0.66);
    D.finish(g);
    // the flash of the front desk on "phone": his hand signing that same slip
    const f0 = t1('n04') + 0.05, fl = clamp((t - f0) / 0.12) * (1 - clamp((t - (f0 + 0.62)) / 0.15));   // after the list is named, in the pause
    if (fl > 0.001) {
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = fl;
      g.translate(540, 960); g.scale(1.45, 1.45); g.translate(-780, -990);
      deskTop(g, t, { you: 1, his: tw(t, f0 - 0.1, f0 + 0.6) });
      g.restore();
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = fl * 0.5; D.vignette(g, 540, 960, 300, 900, 0.9); g.restore();
    }
  });

  // ================================================================== 6 · at the door: "There was no confession, and in America, police are allowed to lie like that."
  function detStanding(g, x, y, s, P) {                     // the detective at the door, his back to you, looking back over his shoulder
    g.save(); g.translate(x, y); g.scale(s, s);
    const body = D.jit([[-90, 236], [-250, 300], [-300, 440], [-280, 1500], [280, 1500], [300, 440], [250, 300], [90, 236]], 97);
    D.blob(g, body, true, 0.3); D.fillInk(g, PAL.shirt, 6);
    D.shade(g, () => D.blob(g, body, true, 0.3), () => { g.beginPath(); g.rect(-420, 200, 220, 1400); }, PAL.shirtD);
    // trousers below the belt and the gap between his legs (a fresh review saw a legless capsule)
    g.save(); D.blob(g, body, true, 0.3); g.clip(); g.fillStyle = '#3a404b'; g.fillRect(-420, 1030, 840, 600);
    g.strokeStyle = '#23272e'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 1110); g.lineTo(0, 1520); g.stroke(); g.restore();
    D.blob(g, body, true, 0.3); D.ink(g, 6);
    D.curve(g, [[-240, 330], [-100, 380], [100, 380], [240, 330]], 4, PAL.shirtD);
    D.rr(g, -290, 1000, 580, 50, 6); D.fillInk(g, PAL.belt, 4);
    // his loosened tie and open collar, as when he sits (shirtFront's)
    const tx = 6;
    D.blob(g, D.jit([[tx - 22, 350], [tx + 22, 350], [tx + 46, 620], [tx, 700], [tx - 46, 620]], 95), true, 0.3); D.fillInk(g, PAL.tie, 5);
    D.poly(g, [[tx - 26, 300], [tx + 26, 300], [tx + 20, 352], [tx - 20, 352]]); D.fillInk(g, PAL.tie, 5);
    for (const k of [-1, 1]) { D.blob(g, D.jit([[tx + k * 10, 290], [tx + k * 92, 236], [tx + k * 150, 286], [tx + k * 70, 380]], 99 + k)); D.fillInk(g, PAL.shirtL, 5); }
    // his other arm, hanging at his side
    D.arm(g, Object.assign({ sh: [-250, 320], to: [-300, 900], upper: 320, fore: 300, bend: -1, cuff: 0.32, w0: 60, w1: 50, w2: 36, hs: 1.2, pose: P.holdLeft ? 'hold' : 'relax', side: -1, ang: 1.54 }, SLV));
    // his arm down at his side, with what he carries: your friend's slip out of your room, your folded sheet into his
    D.arm(g, Object.assign({ sh: [250, 320], to: [300, 900], upper: 320, fore: 300, bend: 1, cuff: 0.32, w0: 60, w1: 50, w2: 36, hs: 1.2, pose: P.hold && !P.holdLeft ? 'hold' : 'relax', ang: 1.6 }, SLV));
    if (P.hold === 'slip') D.sheetAt(g, 330, 1040, 0.5, 0.3, 1, D.RH, friendSlip, 0);
    if (P.hold === 'folded') D.sheetAt(g, P.holdLeft ? -330 : 330, 960, 0.5, P.holdLeft ? -0.3 : 0.3, 1, FOLD_H, yourSheetFolded, 0);
    D.headFront(g, DET, { yaw: P.yaw, look: P.look, blink: P.blink || 0, mouth: { open: 0, smile: P.smile }, raise: 0.2 });
    g.restore();
  }
  shot('s6', T.s6, T.s8, (g, t) => {                         // through "So if you read it, you knew they had nothing": your room, the blank form
    const dr = K.drift(t, 3), push = 0.03 * tw(t, T.s6, T.s7) + 0.11 * mj(tw(t, T.s7 - 0.3, T.s8));
    K.cam(g, { s: 1.0 + push, x: dr.x - 70, y: dr.y, oy: 1610 });    // your room as in the other shots, the view turned 70 px to the door; then in on
                                                                         // the blank form (centred low, so its signature line stays above 1536)
    const shut = tw(t, wt('n05', 5) - 0.1, wt('n05', 5) + 0.7);         // the door shuts on "…police…"
    const out = mj(tw(t, wt('n05', 4) - 0.6, wt('n05', 4) + 0.1));       // he steps back first
    // the detective just past the door, looking back at you, smiling; he steps back into the corridor and the door shuts in
    // front of him. Drawn in the doorway (clipped to it), so the door covers him and his face never leaves the safe area
    // (he used to walk off past the frame's right edge: his face crossed x 950).
    D.roomBack(g, { door: 1 - shut, doorX: 800, flagX: 110, flagY: 520, clock: true, clockX: 300, clockY: 430, t,     // on screen the door is at 730: the slip in his hand clears x 950
      corridor: (gg, dx, dy, dw, dh) => {
        gg.fillStyle = '#e9dfc2'; gg.fillRect(dx, dy, dw, dh); gg.fillStyle = 'rgba(120,110,90,0.35)'; gg.fillRect(dx, dy + dh * 0.72, dw, dh * 0.28);
        gg.save(); gg.beginPath(); gg.rect(dx, dy, dw, dh); gg.clip();
        detStanding(gg, lerp(905, 912, out), lerp(540, 505, out), lerp(0.42, 0.34, out), { yaw: -0.45, look: [-0.5, 0.05], smile: 0.6, blink: blinkAt(t, [T.s6 + 1.0]), hold: 'slip' });
        gg.restore();
      } });
    D.lamp(g, 540, 160);
    D.table(g, { y0: 1075, lightX: 520, lightY: 1250 });
    D.sheetAt(g, FORM_AT[0], FORM_AT[1], 0.9, -0.02, 0.7, D.FH, (gg) => D.form(gg));
    D.pen(g, PEN_AT[0], PEN_AT[1], -0.32, 1.0);
    D.vignette(g, 540, 1000, 440, 1250, 0.7);
    D.finish(g);
    caption(g, ['IN AMERICA, POLICE ARE', 'ALLOWED TO LIE LIKE THAT'], capA(t, wt('n05', 5) - 0.05, t1('n05') + 0.35), 300, 50, { x: 560 });   // the voice's words: where, and how (not everywhere, not about everything)
  });

  // ================================================================== 7 · "So if you read it, you knew they had nothing."

  // ================================================================== 8 · your friend's room: "But if you signed, you just handed them a friend who never said a word."
  function friendAt(g, t, P) {                              // your friend at his table under its lamp, from across it
    g.save(); g.translate(P.cx, P.cy); g.scale(P.s, P.s);
    D.hoodieFront(g, { c: PAL.fr, d: PAL.frD, l: PAL.frL }, { sh: (P.yaw || 0) * 40 });
    D.headFront(g, FR, { yaw: P.yaw || 0, look: P.look || [0, 0.2], blink: P.blink || 0, mouth: { open: 0, smile: P.smile ?? -0.25 }, pain: P.pain ?? 0.35 });
    g.restore();
  }
  function friendRoom(g, t, P) {
    D.roomBack(g, { door: P.door || 0, doorX: 90, flagX: 800, flagY: 470, clock: false, t,
      corridor: (gg, dx, dy, dw, dh) => {
        gg.fillStyle = '#e8dcbc'; gg.fillRect(dx, dy, dw, dh);
        gg.fillStyle = 'rgba(110,100,80,0.4)'; gg.fillRect(dx, dy + dh * 0.7, dw, dh * 0.3);
        if (P.cameo) { gg.save(); gg.filter = 'blur(2.5px)'; gg.globalAlpha = 0.85; D.moleGuy(gg, dx + dw * 0.55, dy + dh * 0.74, 0.22); gg.restore(); }
      } });
    D.lamp(g, 600, 250);
    friendAt(g, t, P);
    if (P.beforeTable) P.beforeTable(g);                      // whoever stands behind the table (the detective at the door)
    D.table(g, { y0: 1080, y1: P.tableY1 || 1820, a0: 160, a1: 1000, b0: -120, b1: 1260, lightX: 600, lightY: 1260 });   // the insert runs it to the frame's foot
  }
  const FS = { sleeve: PAL.fr, sleeveD: PAL.frD, skin: FR.skin, skinD: FR.skinD };
  const FR_HANDS = (g, P, open = 0) => {                     // his forearms on the table, hands clasped in front of him
    const s = P.s, L = [P.cx - 200 * s, P.cy + 300 * s], R = [P.cx + 200 * s, P.cy + 300 * s];
    D.arm(g, Object.assign({ sh: L, el: [P.cx - 250 * s, 1150], to: [lerp(P.cx - 60, P.cx - 150, open), 1262], w0: 50 * s, w1: 44 * s, w2: 32 * s, cuff: 1, hs: 1.1 * s, pose: 'grip', side: -1, ang: 0.15 }, FS));
    D.arm(g, Object.assign({ sh: R, el: [P.cx + 250 * s, 1150], to: [lerp(P.cx + 50, P.cx + 150, open), 1262], w0: 50 * s, w1: 44 * s, w2: 32 * s, cuff: 1, hs: 1.1 * s, pose: 'relax', side: 1, ang: Math.PI - 0.15 }, FS));
  };
  shot('s8', T.s8, T.s9, (g, t) => {                         // from "But if you signed": your friend, who never said a word
    const u = (t - T.s8) / (T.s9 - T.s8);
    K.cam(g, { s: 1.0 + 0.05 * u });
    const open = tw(t, wt('n07', 4) - 0.2, wt('n07', 4) + 0.7);         // the door opens on "…you just handed…"
    const look = tw(t, wt('n07', 4), wt('n07', 4) + 0.5);
    const come = tw(t, wt('n07', 9), T.s9 + 0.2);                        // the detective comes through the door, with your folded slip
    const hear = tw(t, t0('n07') - 0.45, t0('n07') + 0.35);              // steps in the corridor (cues.py): he looks up at his door before it opens
    const lk = Math.max(0.5 * hear, look);
    const fid = (1 - hear) * 0.06 * (1 + Math.sin(2 * Math.PI * 0.45 * (t - T.s7)));   // while he waits, his hands worry at each other
    const FP = { cx: 620, cy: 730 + breathe(t, 0.3) * 3, s: 0.86, yaw: lerp(0.0, -0.22, lk), look: [lerp(0, -0.7, lk), lerp(0.35, 0, lk)], blink: blinkAt(t, [T.s7 + 1.3, T.s8 + 0.9]), door: open, cameo: open > 0.2,
      beforeTable: (gg) => {
        if (open > 0.6 && come > 0) {
          gg.save(); gg.beginPath(); gg.rect(90, 380, 210, 660); gg.clip();   // the doorway
          detStanding(gg, lerp(-20, 215, come), 560, 0.42, { yaw: 0.25, look: [0.5, 0.1], smile: 0.3, hold: 'folded', holdLeft: true });
          gg.restore();
        }
      } };
    friendRoom(g, t, FP);
    D.pen(g, FR_PEN[0], FR_PEN[1], FR_PEN[2], 1.0);
    FR_HANDS(g, FP, fid);
    D.vignette(g, 600, 950, 420, 1250, 0.7);
    D.finish(g);
  });

  // ================================================================== 9 · "Your friend just signed this." (the same words, to him)
  shot('s9', T.s9, T.s10, (g, t) => {
    const dr = K.drift(t, 3);
    K.cam(g, { s: 1.5, x: dr.x - 100, y: dr.y - 712, ox: 600, oy: 1330 });   // an insert of his table: his arms, the slip coming to his hands (his face wholly above the frame)
    const slide = tw(t, T.s9 + 0.1, t0('d06') + 0.6);
    const FP = { cx: 620, cy: 730, s: 0.86, yaw: -0.08, look: [lerp(-0.3, 0, slide), lerp(-0.2, 0.45, slide)], door: 0, cameo: false, pain: 0.55, tableY1: 2600 };   // the door shut behind him
    friendRoom(g, t, FP);
    D.sheetAt(g, lerp(380, 600, slide), lerp(1600, 1330, slide), 0.95, Math.PI + 0.04, 0.8, FOLD_H, yourSheetFolded);
    D.pen(g, FR_PEN[0], FR_PEN[1], FR_PEN[2], 1.0);
    // his arm slides it, from the camera's side
    FR_HANDS(g, FP, clamp(slide * 1.4));
    // his arm comes straight up from the camera's side (he stands at the near edge), fingertips on the slip's near edge, pushing
    // it across; then he takes it back before the cut (in the next shot that end of the slip is in view)
    const sxs = lerp(380, 600, slide), sys = lerp(1600, 1330, slide), away = mj(tw(t, T.s10 - 0.75, T.s10 - 0.12));
    const wr = [sxs - 120, sys + 130 + 760 * away];
    D.arm(g, Object.assign({ sh: [wr[0] + 80, wr[1] + 900], el: [wr[0] + 30, wr[1] + 380], to: wr, w0: 62, w1: 52, w2: 38, cuff: 0.3, hs: 1.25, pose: 'palm', side: -1, ang: -1.57 }, SLV));
    D.vignette(g, 600, 1250, 460, 1250, 0.6);
    D.finish(g);
    caption(g, ['“YOUR FRIEND JUST', 'SIGNED THIS.”'], capA(t, t0('d06') - 0.05, t1('d06') + 0.25), 860, 72);   // under the slip it means
  });

  // ================================================================== 10 · "And it's true. Whatever you picked, you signed something tonight."
  shot('s10', T.s10, T.end, (g, t) => {
    // closer on your friend reading your folded slip; on "Now it's his turn" the camera pulls back to the whole table and his
    // hand goes to the pen (one shot: as two, the close and the wide on the same axis made a jump cut)
    const u = clamp((t - T.s10) / (T.s11 - T.s10)), back = mj(tw(t, T.s11 - 0.15, T.s11 + 0.85)), dr = K.drift(t, 2.5);
    K.cam(g, { s: lerp(1.24 + 0.06 * u, 1.06 + 0.04 * tw(t, T.s11, T.end), back), x: lerp(-60, dr.x, back), y: lerp(-20, dr.y, back), ox: 600, oy: lerp(1150, 1000, back) });
    const reach = tw(t, t0('n09') + 0.4, t1('n10'));                     // his hand to the pen, stopping over it on the dare's last word
    const FP = { cx: 620, cy: lerp(730, 760, back) + breathe(t, 0.3) * 3, s: lerp(0.86, 0.9, back), yaw: lerp(-0.05, 0.04, back), look: [lerp(0, 0.05, back), lerp(0.7, 0.75, back)], blink: blinkAt(t, [T.s10 + 1.4, T.s11 + 1.7]), door: 0, pain: lerp(0.6, 0.45, back) };
    friendRoom(g, t, FP);
    D.sheetAt(g, 600, 1330, 0.95, Math.PI + 0.04, 0.8, FOLD_H, yourSheetFolded);
    D.pen(g, FR_PEN[0], FR_PEN[1], FR_PEN[2], 1.0);
    const s = FP.s;
    D.arm(g, Object.assign({ sh: [FP.cx - 200 * s, FP.cy + 300 * s], el: [FP.cx - 250 * s, 1150], to: [FP.cx - 150, 1262], w0: 50 * s, w1: 44 * s, w2: 32 * s, cuff: 1, hs: 1.1 * s, pose: 'grip', side: -1, ang: 0.15 }, FS));
    // his right hand lifts off the table and travels to stop just over the pen, curled to take it
    const hp = lerp2([FP.cx + 150, 1262], [880, 1185], reach), lift = 46 * Math.sin(reach * Math.PI);
    D.arm(g, Object.assign({ sh: [FP.cx + 200 * s, FP.cy + 300 * s], el: lerp2([FP.cx + 250 * s, 1150], [FP.cx + 330 * s, 1150], reach), to: [hp[0], hp[1] - lift], w0: 50 * s, w1: 44 * s, w2: 32 * s, cuff: 1, hs: 1.1 * s, pose: reach > 0.75 ? 'hold' : 'relax', side: 1, ang: lerp(Math.PI - 0.15, 2.3, reach) }, FS));
    D.vignette(g, lerp(600, 620, back), lerp(1100, 1050, back), lerp(400, 380, back), lerp(1050, 1150, back), lerp(0.74, 0.78, back));
    D.finish(g);
    // the flash: your own hand at the front desk, signing your slip
    const ts = wt('n08', 6) - 0.05;                                      // "…you signed something…"
    const fl = clamp((t - ts) / 0.12) * (1 - clamp((t - (ts + 0.85)) / 0.15));
    if (fl > 0.001) {
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = fl;
      g.translate(540, 960); g.scale(1.45, 1.45); g.translate(-300, -990);
      deskTop(g, t, { you: tw(t, ts, ts + 0.75), his: 1 });
      g.restore();
    }
    // the dare, in the voice's words, for anyone watching muted
    caption(g, ['TRY THIS ON YOUR FRIEND.'], capA(t, wt('n10', 0) - 0.05, T.end - 0.35), 292, 64);
    caption(g, ['DON’T MENTION THE PAPER.'], capA(t, wt('n10', 5) - 0.05, T.end - 0.35), 362, 64);
  });

  U.endcard();
  U.grain(0.06);
  C.start();
})();
