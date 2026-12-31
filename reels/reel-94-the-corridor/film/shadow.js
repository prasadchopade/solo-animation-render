// shadow.js — the backlit world: black cut paper against an orange paper screen. Her bedroom, seen from the door.
//   SHADOW.room(g, { mon, girl, light, ... })
// Two blacks: the puppets in the room are solid and razor-sharp; the thing's shadow lies ON the wall behind them, a warm
// brown-black whose edge goes soft the further it is from the lamp.
(() => {
  const C = window.C, { W, H, clamp, lerp } = C, { shape, mk, stock, TILE } = PAPER;
  const INK = '#070302', CAST = '#1c0904';

  // ------------------------------------------------------------------ the screen
  // the corridor's light on the wall: a door's shape, hot in the middle, burning out to brown
  let WALL = null;
  function wall() {
    if (WALL) return WALL;
    const c = mk(W, H), g = c.getContext('2d');
    g.fillStyle = '#2a0d04'; g.fillRect(0, 0, W, H);
    // the lit patch, a leaning door: soft at the sides
    const lit = mk(W, H), l = lit.getContext('2d');
    const rg = l.createRadialGradient(560, 760, 60, 560, 800, 1050);
    rg.addColorStop(0, '#ffdc8c'); rg.addColorStop(0.30, '#ffb84b'); rg.addColorStop(0.60, '#fb9325'); rg.addColorStop(0.86, '#dc6814'); rg.addColorStop(1, '#ae460c');
    l.filter = 'blur(16px)'; l.fillStyle = rg;
    l.beginPath(); l.moveTo(18, -60); l.lineTo(1058, -60); l.lineTo(1078, 1990); l.lineTo(0, 1990); l.closePath(); l.fill(); l.filter = 'none';
    g.drawImage(lit, 0, 0);
    // wallpaper: a faint printed stripe and sprig, seen through the light
    g.globalAlpha = 0.10; g.strokeStyle = '#6b2404'; g.lineWidth = 5;
    for (let x = 78; x < W; x += 116) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    g.globalAlpha = 0.13; g.fillStyle = '#7a2a05';
    for (let j = 0, y = 60; y < H; y += 150, j++) for (let x = 20 + (j % 2) * 58; x < W; x += 116) {
      g.save(); g.translate(x, y); for (let k = 0; k < 5; k++) { g.rotate(Math.PI * 2 / 5); g.beginPath(); g.ellipse(0, -13, 5, 11, 0, 0, 7); g.fill(); } g.restore();
    }
    // the paper itself: tooth and fibre with the lamp behind it
    g.globalAlpha = 0.5; g.globalCompositeOperation = 'soft-light'; g.fillStyle = g.createPattern(stock().tint, 'repeat'); g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.18; g.globalCompositeOperation = 'multiply'; g.save(); g.scale(1.9, 1.9); g.fillStyle = g.createPattern(stock().tint, 'repeat'); g.fillRect(0, 0, W, H); g.restore();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    return (WALL = c);
  }

  // a hair bow, as a hole in the light
  function bow(q, x, y, a, k) { const B = PROPS.BOW; q.save(); q.translate(x, y); q.rotate(a); q.scale(k, k); for (const m of [-1, 1]) { q.save(); q.scale(m, 1); q.fill(shape(B.t, { seed: 141, step: 20, jit: 0.4 })); q.fill(shape(B.l, { seed: 142, step: 12, jit: 0.4 })); q.restore(); } q.beginPath(); q.ellipse(0, 0, 9, 10, 0, 0, 7); q.fill(); q.restore(); }
  // hers: thin paper, so the lamp comes through it
  function thinBow(g, x, y, a, k) { const B = PROPS.BOW; g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.lineJoin = 'round'; g.strokeStyle = INK; for (const n of ['t', 'l']) for (const m of [-1, 1]) { const p = shape(B[n], n === 't' ? { seed: 141, step: 20, jit: 0.4 } : { seed: 142, step: 12, jit: 0.4 }); g.save(); g.scale(m, 1); g.fillStyle = n === 't' ? '#c98f58' : '#edc189'; g.fill(p); g.lineWidth = 5; g.stroke(p); g.restore(); } g.fillStyle = '#edc189'; g.beginPath(); g.ellipse(0, 0, 9, 10, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); g.restore(); }
  // ------------------------------------------------------------------ the thing, as its shadow falls: hood, horns, beard, shoulders
  // drawn around (0,0) = the bottom of its neck; about 900 wide at the shoulders when s = 1
  const M = {
    hornR: 'M 40 -412 C 78 -470 150 -478 196 -540 C 226 -582 232 -640 206 -700 C 268 -648 290 -566 256 -494 C 226 -430 160 -392 96 -366 Z',
    hornL: 'M -40 -412 C -78 -470 -150 -478 -196 -540 C -226 -582 -232 -640 -206 -700 C -268 -648 -290 -566 -256 -494 C -226 -430 -160 -392 -96 -366 Z',
    // the little hood with its row of spikes, and the ragged head under it
    hood: 'M -118 -300 C -128 -372 -96 -430 -44 -446 L -26 -486 L -8 -450 L 4 -500 L 16 -450 L 30 -484 L 46 -444 C 98 -428 128 -372 118 -300 C 60 -270 -60 -270 -118 -300 Z',
    head: 'M 0 -420 L 62 -412 L 118 -384 L 150 -322 L 196 -330 L 168 -286 L 214 -276 L 172 -236 L 222 -212 L 172 -184 L 212 -146 L 162 -130 L 192 -84 L 144 -82 L 160 -28 L 116 -44 L 112 20 L 78 -14 L 58 52 L 28 0 L 6 66 L -32 9 L -52 45 L -82 -21 L -106 29 L -120 -51 L -154 -35 L -148 -73 L -186 -91 L -166 -137 L -206 -137 L -176 -191 L -216 -219 L -176 -227 L -208 -283 L -172 -293 L -190 -321 L -154 -329 L -112 -391 L -66 -403 Z',
    body: 'M -70 -120 C -150 -210 -300 -240 -412 -136 C -492 -58 -520 110 -532 330 C -540 500 -544 660 -546 840 L -322 840 C -322 712 -326 604 -314 490 C -302 366 -262 276 -198 232 C -126 188 -60 176 0 176 C 60 176 126 188 198 232 C 262 276 302 366 314 490 C 326 604 322 712 322 840 L 546 840 C 544 660 542 500 536 340 C 526 140 502 -20 424 -98 C 320 -192 160 -186 70 -120 Z',
    eyeL: 'M -96 -322 C -76 -350 -40 -346 -26 -316 C -46 -304 -76 -304 -96 -322 Z',
    eyeR: 'M 96 -322 C 76 -350 40 -346 26 -316 C 46 -304 76 -304 96 -322 Z',
  };
  /** o: { x, y, s, turn -1..1 (head turned), nod (px), breathe (scale), eyes 0..1 (how open the slits are), eyeOnly 'L'|'R'|null, blur } */
  function thing(g, o = {}) {
    const t = mk(W, H), q = t.getContext('2d'), s = o.s ?? 1, turn = o.turn ?? 0, br = o.breathe ?? 0;
    q.translate(o.x ?? 560, o.y ?? 860); q.scale(s, s); q.fillStyle = CAST;
    q.save(); q.scale(1 + br * 0.5, 1 + br); q.fill(shape(M.body, { seed: 3, step: 26 })); q.restore();
    q.save(); q.translate(turn * 46, (o.nod ?? 0) - br * 150); q.rotate(turn * 0.10 + (o.tilt ?? 0));
    q.fill(shape(M.head, { seed: 5, step: 18 }));
    q.save(); q.translate(turn * 30, 0); q.scale(1 - Math.abs(turn) * 0.12, 1);
    q.fill(shape(M.hornL, { seed: 7, step: 16 })); q.fill(shape(M.hornR, { seed: 8, step: 16 })); q.fill(shape(M.hood, { seed: 9, step: 16 }));
    if ((o.eyes ?? 0) > 0.01) {                       // lamplight through the hood's eyeholes
      q.globalCompositeOperation = 'destination-out';
      for (const k of ['eyeL', 'eyeR']) { if (o.eyeOnly && !k.endsWith(o.eyeOnly)) continue; q.save(); q.translate(0, -326); q.scale(1, clamp(o.eyes)); q.translate(0, 326); q.fill(shape(M[k], { seed: 11, step: 9, jit: 0.4 })); q.restore(); }
      q.globalCompositeOperation = 'source-over';
    }
    q.restore(); q.restore();
    g.save(); g.filter = `blur(${o.blur ?? 2.2}px)`; g.globalAlpha = o.alpha ?? 0.965; g.drawImage(t, 0, 0); g.filter = 'none'; g.restore();
  }

  // ------------------------------------------------------------------ the beast, in profile, facing left
  // The hood's snout hangs over his forehead like an upper jaw and his beard sticks out under it like a lower one: the open
  // mouth is his own face. (0, 0) = the root of his neck; the head is about 420 long.
  const BST = {
    hornNear: 'M 20 -396 C 34 -470 84 -532 158 -560 C 214 -582 250 -628 250 -700 C 298 -632 290 -546 222 -500 C 168 -464 128 -436 108 -384 Z',
    hornFar: 'M -34 -398 C -36 -470 -4 -542 58 -588 C 100 -618 120 -664 110 -722 C 158 -666 154 -594 108 -548 C 62 -502 34 -456 30 -394 Z',
    // the back of the head, the hood's crest, the snout, and its row of felt teeth
    upper: 'M 150 -40 L 176 -96 L 152 -120 L 200 -168 L 158 -190 L 212 -244 L 160 -262 L 204 -322 L 146 -322 L 160 -372 L 112 -372 L 112 -424 L 74 -392 L 58 -446 L 26 -402 L 2 -444 L -24 -398 C -70 -400 -112 -388 -150 -386 C -186 -396 -222 -388 -240 -362 C -250 -344 -246 -328 -234 -320 L -222 -286 L -206 -318 L -190 -284 L -174 -314 L -158 -280 L -142 -310 L -126 -280 L -110 -306 L -96 -284 L -84 -300 C -74 -270 -76 -252 -92 -236 C -112 -224 -122 -210 -112 -200 L -84 -192 L -60 -160 L -40 -40 Z',
    // the beard: the lower jaw. It drops when he snores
    jaw: 'M -24 -206 C -50 -202 -78 -194 -98 -180 L -110 -204 L -126 -172 L -142 -198 L -154 -162 L -172 -186 L -180 -150 L -210 -152 L -192 -128 L -226 -108 L -190 -94 L -212 -56 L -170 -62 L -180 -12 L -140 -32 L -134 24 L -98 -10 L -78 46 L -50 4 L -20 40 L 10 -20 L 40 -120 Z',
    slit: 'M -92 -352 C -76 -368 -48 -368 -34 -354 C -50 -346 -74 -344 -92 -352 Z',
    // hunched over a table on his elbows: the hump of his back, one arm down in front, light under his chest
    body: 'M -52 -60 C -26 -140 50 -204 134 -220 C 150 -246 176 -280 226 -308 C 206 -270 198 -246 200 -226 L 244 -224 C 264 -254 302 -290 360 -308 C 332 -268 316 -236 312 -206 L 354 -186 C 384 -208 426 -230 484 -232 C 448 -204 426 -174 418 -146 L 454 -110 C 488 -122 532 -128 584 -114 C 544 -98 518 -74 506 -44 L 528 10 C 562 8 606 18 646 42 C 606 46 578 62 562 90 L 580 180 C 616 190 654 214 682 250 C 644 242 614 250 594 276 L 640 1400 L 110 1400 C 128 1180 146 960 130 780 C 116 640 34 560 -14 450 C -50 360 -64 240 -62 140 C -60 70 -66 10 -52 -60 Z',
  };
  /** o: { x, y, s, hx, hy (the head moves), nod (rad), jaw 0..1, eye 0..1, breathe, blur, alpha, flip } */
  function beast(g, o = {}) {
    const t = mk(W, H), q = t.getContext('2d'), s = o.s ?? 0.9, br = o.breathe ?? 0; q.fillStyle = CAST;
    q.translate(o.x ?? 540, o.y ?? 640); q.scale(s * (o.flip ? -1 : 1) * (o.face ?? 1), s);
    q.save(); q.translate(0, 300); q.scale(1 + br * 0.4, 1 + br); q.translate(0, -300); q.fill(shape(BST.body, { seed: 51, step: 28, jit: 0.9 })); q.restore();
    q.save(); q.lineCap = 'round'; q.strokeStyle = CAST; q.lineWidth = 170; q.beginPath(); q.moveTo(70, 60); q.lineTo(70 + (o.hx ?? 0) * 0.7, -70 + (o.hy ?? 0) * 0.8); q.stroke(); q.restore();       // its neck, however far it's put its head out
    q.save(); q.translate((o.hx ?? 0), (o.hy ?? 0) - br * 90); q.rotate(o.nod ?? 0);
    q.save(); q.translate(-10, -150); q.rotate(-(o.jaw ?? 0) * 0.30); q.translate(10, 150); q.fill(shape(BST.jaw, { seed: 52, step: 16, jit: 0.6 })); if (o.bow) bow(q, -176, 2, 0.30, 0.86); q.restore();        // (look at its beard)
    q.fill(shape(BST.hornFar, { seed: 53, step: 15 })); q.fill(shape(BST.hornNear, { seed: 54, step: 15 })); q.fill(shape(BST.upper, { seed: 55, step: 14, jit: 0.5 }));
    if ((o.eye ?? 0) > 0.02 || o.wink) {                    // the lamp behind its eye. wink 0..1: the brow comes down on it, and what's left is a curl of light
      const e = clamp(o.eye ?? 0, 0, 2), w = clamp(o.wink ?? 0), k = o.eyeS ?? 1; q.save(); q.translate(-64, -356); q.rotate(0.16); q.scale(k, k); q.lineCap = 'round'; q.globalCompositeOperation = 'destination-out'; q.strokeStyle = '#000';
      if (w < 0.72) { q.save(); q.scale(1 + 0.12 * Math.max(0, e - 1), e * (1 - 0.92 * w)); q.translate(64, 356); q.fill(shape(BST.slit, { seed: 56, step: 8, jit: 0.3 })); q.restore(); q.globalCompositeOperation = 'source-over'; if (w > 0) { q.save(); q.beginPath(); q.moveTo(-40, -14 + 14 * w); q.lineTo(40, -14 + 3 * w); q.lineTo(34, -19); q.quadraticCurveTo(0, -24, -36, -18); q.closePath(); q.fill(); q.restore(); } }
      else { q.lineWidth = 7.5; q.stroke(new Path2D('M -30 0 Q -2 19 29 -3')); q.lineWidth = 4.4; q.stroke(new Path2D('M 36 -9 L 47 -15 M 37 0 L 50 1')); }
      q.restore();
    }
    q.restore();
    g.save(); g.globalAlpha = o.alpha ?? 0.97; g.filter = `blur(${o.blur ?? 3}px)`; g.drawImage(t, 0, 0); g.restore();
  }

  /** o: { k 0..1 (how far they've opened), swing (rad: the lamp's moving), x, y } */
  function wings(g, o = {}) {
    const t = mk(W, H), q = t.getContext('2d'), k = o.k ?? 1; q.fillStyle = CAST; q.translate(o.x ?? 560, o.y ?? 1240); q.rotate(o.swing ?? 0);
    const wing = shape('M 0 120 C -40 -160 -120 -520 -210 -1010 C -260 -960 -330 -900 -420 -880 C -430 -790 -480 -700 -570 -640 C -560 -530 -600 -430 -690 -350 C -660 -240 -690 -120 -760 -20 C -690 60 -640 200 -640 420 L 0 420 Z', { seed: 61, step: 40, jit: 1.4 });
    for (const m of [1, -1]) { q.save(); q.scale(m * lerp(0.60, 1.02, k), lerp(0.50, 1.06, k)); q.rotate(lerp(0.12, 0, k)); q.fill(wing); q.save(); q.globalCompositeOperation = 'destination-out'; q.globalAlpha = 0.30; q.lineCap = 'round'; q.strokeStyle = '#000'; for (const [x, y, w] of [[-206, -960, 9], [-414, -850, 8], [-560, -620, 8], [-676, -340, 7], [-740, -20, 7]]) { q.lineWidth = w; q.beginPath(); q.moveTo(-30, 60); q.quadraticCurveTo(x * 0.42, y * 0.55 - 40, x, y); q.stroke(); } q.restore(); q.restore(); }
    q.save(); q.translate(0, -470); q.scale(0.62, 0.62); q.fill(shape(M.head, { seed: 5, step: 18 })); for (const d of ['hornL', 'hornR', 'hood']) q.fill(shape(M[d], { seed: 7, step: 16 })); q.fillRect(-150, -60, 300, 1300); q.restore();
    g.save(); g.globalAlpha = 0.965; g.filter = 'blur(4px)'; g.drawImage(t, 0, 0); g.restore();
  }
  // his hand on the wall: claws, and the needle a yard long. (x, y) = where the needle's held
  /** o: { x, y, s, rot, pose, flip, needle (its length, px), na (its angle, rad, 0 = down), blur } */
  function claw(g, o = {}) {
    const t = mk(W, H), q = t.getContext('2d'), s = o.s ?? 2.4, p = HAND.pinch(o.pose || 'needle'), f = o.flip ? -1 : 1; q.fillStyle = CAST; q.strokeStyle = CAST;
    q.translate(o.x ?? 600, o.y ?? 760); q.save(); q.rotate(o.rot ?? 0); q.scale(f * s, s); q.translate(-p[0], -p[1]);
    q.beginPath(); q.moveTo(-58, 140); q.bezierCurveTo(-70, 260, -120, 420, -150, 900); q.lineTo(190, 900); q.bezierCurveTo(120, 420, 76, 260, 62, 140); q.closePath(); q.fill();
    for (const k of HAND.outline(o.pose || 'needle')) q.fill(k); q.restore();
    if (o.needle !== 0) { const L = o.needle ?? 620; q.save(); q.rotate(o.na ?? 0.12); q.beginPath(); q.moveTo(-12, -150); q.quadraticCurveTo(0, -178, 12, -150); q.lineTo(10, L * 0.6); q.lineTo(0, L); q.lineTo(-10, L * 0.6); q.closePath(); q.fill(); q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.ellipse(0, -132, 2.6, 13, 0, 0, 7); q.fill(); q.restore(); }
    g.save(); g.filter = `blur(${o.blur ?? 3}px)`; g.globalAlpha = o.alpha ?? 0.965; g.drawImage(t, 0, 0); g.restore();
  }

  // ------------------------------------------------------------------ the bed and the girl, solid black, light through the cuts
  const B = {
    head: 'M 226 1330 C 226 1282 300 1256 420 1246 C 500 1240 620 1240 700 1246 C 820 1256 894 1282 894 1330 L 894 1600 L 226 1600 Z',
    post: 'M -26 0 L -26 -120 C -40 -126 -40 -142 -24 -146 C -44 -160 -44 -196 -20 -208 C -12 -214 -5 -232 0 -252 C 5 -232 12 -214 20 -208 C 44 -196 44 -160 24 -146 C 40 -142 40 -126 26 -120 L 26 0 Z',
    pillow: 'M 352 1330 C 342 1270 384 1240 444 1238 C 520 1232 600 1232 676 1238 C 736 1240 778 1270 768 1330 C 760 1400 690 1420 560 1420 C 430 1420 360 1400 352 1330 Z',
    blanket: 'M 60 1600 C 120 1530 220 1490 300 1440 C 352 1404 396 1330 430 1262 C 452 1226 506 1216 556 1218 C 610 1216 664 1226 688 1262 C 726 1326 770 1398 826 1436 C 908 1486 1006 1528 1058 1600 C 1086 1700 1100 1820 1106 1960 L 10 1960 C 16 1820 32 1700 60 1600 Z',
  };
  const GIRL = {
    // a small child's face: round, all cheek, hardly any chin. Hair parted in the middle, two bunches tied high and hanging
    face: 'M -68 -20 C -74 -80 -42 -118 0 -120 C 42 -118 74 -80 68 -20 C 80 4 76 40 52 60 C 34 74 16 78 0 78 C -16 78 -34 74 -52 60 C -76 40 -80 4 -68 -20 Z',
    hair: 'M -78 14 C -98 -70 -70 -140 0 -146 C 70 -140 98 -70 78 14 L 66 -6 C 64 -34 54 -60 34 -84 C 22 -72 8 -78 2 -92 C -4 -76 -20 -70 -34 -82 C -54 -58 -64 -34 -66 -6 Z',
    bunchL: 'M -66 -66 C -92 -98 -132 -94 -148 -58 C -162 -22 -160 34 -150 82 L -140 62 L -132 98 L -120 66 L -108 92 L -100 58 L -90 70 C -88 34 -82 -18 -66 -66 Z',
    bunchR: 'M 66 -66 C 92 -98 132 -94 148 -58 C 162 -22 160 34 150 82 L 140 62 L 132 98 L 120 66 L 108 92 L 100 58 L 90 70 C 88 34 82 -18 66 -66 Z',
    body: 'M -112 260 C -120 176 -98 118 -40 96 L -22 74 L 22 74 L 40 96 C 98 118 120 176 112 260 Z',
    star: 'M 0 -16 L 4.6 -5 L 16 -4.6 L 7 3 L 10 14.5 L 0 8 L -10 14.5 L -7 3 L -16 -4.6 L -4.6 -5 Z',
  };
  // Skin is thin paper: the lamp shines through it, so her face is the palest thing in the room and every feature on it is
  // black. Hair, cloth and wood are thick card. (Dad stays solid until somebody puts a light on him.)
  const THIN = ['#dda468', '#d09459', '#b97b47'];
  const thin = (g, path, cx, cy, r) => { const q = g.createRadialGradient(cx, cy - r * 0.2, r * 0.1, cx, cy, r); q.addColorStop(0, THIN[0]); q.addColorStop(0.6, THIN[1]); q.addColorStop(1, THIN[2]); g.save(); g.globalCompositeOperation = 'source-over'; g.fillStyle = q; g.fill(path); g.restore(); };
  /** o: { x, y, s, look [x,y] -1..1, open 0..1.3, brow -1..1 (worried..cross), mouth: null|'o'|'roar'|'smug'|'puff', tilt, body } */
  function girl(q, o = {}) {
    const t = mk(W, H), g = t.getContext('2d'); g.save(); g.translate(o.x ?? 560, o.y ?? 1150); g.scale(o.s ?? 1, o.s ?? 1); g.fillStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
    if (o.body !== false) g.fill(shape(GIRL.body, { seed: 21 }));
    g.rotate(o.tilt ?? 0);
    const ln = (d, w, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(new Path2D(d)); };
    const bun = (m, f) => { const a = (o.bunch || [0, 0])[m > 0 ? 1 : 0]; g.save(); g.translate(m * 78, -78); g.rotate(a); g.translate(-m * 78, 78); f(); g.restore(); }; for (const m of [-1, 1]) bun(m, () => g.fill(shape(GIRL[m < 0 ? 'bunchL' : 'bunchR'], { seed: 28, step: 10, jit: 0.5 })));
    thin(g, shape('M -20 66 L 20 66 L 26 122 L -26 122 Z', { seed: 29 }), 0, 60, 90); ln('M -20 74 Q 0 96 20 74', 3);
    const F = shape(GIRL.face, { seed: 26, step: 10, jit: 0.5 }); thin(g, F, 0, -10, 104); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(F); g.fillStyle = INK; g.fill(shape(GIRL.hair, { seed: 26, step: 10, jit: 0.5 }));
    g.globalCompositeOperation = 'destination-out'; ln('M 1 -141 C -2 -124 -2 -108 2 -94', 2.4); for (const m of [-1, 1]) { ln(`M ${m * 84} -92 Q ${m * 66} -78 ${m * 70} -52`, 6); for (const [x, y, a, b] of [[10, -132, 40, -112], [6, -112, 36, -92], [4, -96, 30, -78]]) ln(`M ${m * x} ${y} Q ${m * (a + 8)} ${b - 6} ${m * 68} ${-78 + (y + 112) * 0.2}`, 2); }
    for (const m of [-1, 1]) bun(m, () => { ln(`M ${m * 92} -76 C ${m * 132} -76 ${m * 146} -30 ${m * 142} 44`, 2.4); ln(`M ${m * 86} -62 C ${m * 116} -56 ${m * 124} -14 ${m * 118} 44`, 2.4); }); g.globalCompositeOperation = 'source-over';
    for (const m of [-1, 1]) thinBow(g, m * 88, -78, m * 0.62 + 0.35 * (o.bunch || [0, 0])[m > 0 ? 1 : 0], 0.72);
    g.fillStyle = 'rgba(96,46,18,0.62)'; for (const m of [-1, 1]) for (const [x, y] of [[26, 13], [36, 17], [45, 12], [32, 23], [42, 24]]) { g.beginPath(); g.arc(m * x, y, 2, 0, 7); g.fill(); }
    const op = o.open ?? 1, lk = o.look || [0, 0], br = o.brow ?? -1;
    for (const m of [-1, 1]) {
      const ex = m * 30, ey = -5, h = 16 * op;
      if (op < 0.06) { ln(`M ${ex - 14} ${ey} Q ${ex} ${ey + 7} ${ex + 14} ${ey}`, 3.6); ln(`M ${ex + m * 10} ${ey + 4} l ${m * 6} 4`, 2.4); }
      else { const e = new Path2D(`M ${ex - 18} ${ey + 1} C ${ex - 11} ${ey - h * 1.25} ${ex + 11} ${ey - h * 1.25} ${ex + 18} ${ey + 1} C ${ex + 10} ${ey + h * 0.85} ${ex - 10} ${ey + h * 0.85} ${ex - 18} ${ey + 1} Z`); g.fillStyle = '#fff6df'; g.fill(e); g.save(); g.clip(e); g.fillStyle = INK; g.beginPath(); g.arc(ex + lk[0] * 7, ey - 1 + lk[1] * h * 0.6, 9.4, 0, 7); g.fill(); g.restore(); g.fillStyle = '#fff6df'; g.beginPath(); g.arc(ex + lk[0] * 7 - 3, ey - 4.6 + lk[1] * h * 0.6, 2.5, 0, 7); g.fill();
        ln(`M ${ex - 19} ${ey + 2} C ${ex - 11} ${ey - h * 1.35} ${ex + 11} ${ey - h * 1.35} ${ex + 19} ${ey + 1}`, 3.8); }
      { const up = (o.raise ?? 0) * (m > 0 ? 1 : 0); ln(`M ${ex - m * 14} ${ey - 25 + 7 * br - 9 * up} Q ${ex + m * 2} ${ey - 32 - 19 * up} ${ex + m * 18} ${ey - 25 - 5 * br - 7 * up}`, 5.4); }
    }
    if (o.nose !== false) { ln('M -5 20 Q 1 25 7 19', 2.8); }
    if (o.mouth === 'o') { g.fillStyle = INK; g.beginPath(); g.ellipse(1, 46, 8, 10, 0, 0, 7); g.fill(); }
    else if (o.mouth === 'roar') { g.fillStyle = INK; g.fill(new Path2D('M -18 38 C -8 32 10 32 20 38 C 19 58 10 68 1 68 C -9 68 -17 58 -18 38 Z')); g.fillStyle = THIN[0]; g.fillRect(-9, 36, 8, 6); g.fillRect(6, 36, 7, 5); }
    else if (o.mouth === 'smug') ln('M -14 46 Q 4 56 19 41', 3.6); else if (o.mouth === 'puff') { ln('M -5 46 Q 1 49 7 46', 3.4); ln('M -44 34 Q -50 44 -40 52', 2.4); ln('M 44 34 Q 50 44 40 52', 2.4); }
    else if (o.nose !== false) ln('M -9 47 Q 1 43 11 47', 3.2);
    if (o.helmet) { g.globalCompositeOperation = 'source-over'; g.save(); g.translate(0, -60); g.fillStyle = INK; const pot = shape('M -112 -14 C -110 -88 -62 -130 0 -132 C 62 -130 110 -88 112 -14 Z', { seed: 62, step: 14, jit: 0.4 }), rim = shape('M -126 -20 L 126 -20 L 122 4 L -122 4 Z', { seed: 63, jit: 0.4 }); g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 7; g.stroke(pot); g.stroke(rim); g.restore(); g.fill(pot); g.fill(rim); g.lineWidth = 9; g.strokeStyle = INK; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * 136, -8, 17, 10, 0, 0, 7); g.stroke(); }
      g.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 4; j++) { const y = -40 - j * 24, n = 9 - j * 2, w = 90 - j * j * 7; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; g.beginPath(); g.ellipse(Math.sin(u * 1.35) / Math.sin(1.35) * w, y - 3 * (1 - u * u), 5 * (1 - 0.4 * u * u), 5.2, 0, 0, 7); g.fill(); } } g.restore(); }
    g.restore(); if (o.arms) { g.save(); g.translate(o.x ?? 560, o.y ?? 1150); g.scale(o.s ?? 1, o.s ?? 1); g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [m, A] of [[-1, o.arms[0]], [1, o.arms[1]]]) { if (!A) continue; const d = new Path2D(); d.moveTo(m * 78, 178); d.quadraticCurveTo(A[0], A[1], A[2], A[3]); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 54; g.stroke(d); g.globalCompositeOperation = 'source-over'; g.strokeStyle = INK; g.lineWidth = 46; g.stroke(d);
        g.save(); g.translate(A[2], A[3]); g.rotate(A[4] ?? 0); if (A[4] != null) { g.fillStyle = INK; g.fill(shape('M -7 40 L 7 40 L 6 -140 L -6 -140 Z', { seed: 462, jit: 0.4 })); g.beginPath(); g.ellipse(0, -176, 27, 42, 0, 0, 7); g.fill(); } g.fillStyle = THIN[1]; g.lineWidth = 3.2; for (let k = 0; k < 4; k++) { const p = new Path2D(); p.roundRect(-17, -24 + k * 12, 33, 12.4, 6.2); g.fill(p); g.stroke(p); } g.restore(); } g.restore(); }
    q.drawImage(t, 0, 0);
  }
  // the light bleeding round every black edge, as it does with a lamp behind the paper
  function bleed(g, src, a = 0.5) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.filter = 'blur(9px)'; g.drawImage(src, 0, 0); g.restore(); }

  function bedBack(g, o = {}) {
    g.fillStyle = INK; g.fill(shape(B.head, { seed: 31, step: 22 }));
    for (const x of [246, 874]) { g.save(); g.translate(x, 1420); g.fill(shape(B.post, { seed: 32, step: 10 })); g.restore(); }
    for (const x of [400, 720]) { g.save(); g.translate(x, 1300); g.scale(0.6, 0.6); g.fill(shape(B.post, { seed: 33, step: 10 })); g.restore(); }
    // a moon and two hearts cut out of the headboard
    g.save(); g.globalCompositeOperation = 'destination-out'; g.restore();
  }
  let QUILT = null;
  // A patchwork quilt, seen from the foot of the bed. Every patch is cut through with a different small pattern, so the light
  // makes it a paler black than the bed, and you can see where it lies. (Somebody in this house used to sew.)
  function quilt() {
    if (QUILT) return QUILT; const c = mk(W, H), q = c.getContext('2d'), edge = shape(B.blanket, { seed: 41, step: 26 }); q.fillStyle = INK; q.fill(edge); q.fillRect(-20, 1900, W + 40, 100);
    q.save(); q.clip(edge); q.globalCompositeOperation = 'destination-out'; q.lineCap = 'round';
    // (u, v) on the quilt → the picture: rows get taller and patches wider towards us, and it swells over her knees
    const Y = (v) => 1300 + 660 * Math.pow(v, 1.32), X = (u, v) => 558 + u * lerp(92, 640, Math.pow(clamp(v * 1.12), 0.62)) + 14 * Math.sin(v * 7 + u * 2), ROW = 7, COL = 7, r = C.mulberry32(71);
    const at = (u, v) => [X(u, v), Y(v) + 20 * u * u * (1 - v) - 16 * Math.exp(-Math.pow((Math.abs(u) - 0.36) / 0.2, 2)) * Math.sin(Math.PI * clamp(v * 1.5))];
    const star = new Path2D(GIRL.star);
    for (let j = 0; j < ROW; j++) for (let i = 0; i < COL; i++) {
      const kind = Math.floor(r() * 6), v0 = j / ROW, v1 = (j + 1) / ROW, u0 = -1 + 2 * i / COL, u1 = -1 + 2 * (i + 1) / COL, uv = (a, b) => at(lerp(u0, u1, a), lerp(v0, v1, b)), k = lerp(0.45, 1.25, (j + 0.5) / ROW);
      const P = (a, b, f) => { const [x, y] = uv(a, b); q.save(); q.translate(x, y); q.scale(k, k * 0.74); f(); q.restore(); };
      const dot = (rad) => () => { q.beginPath(); q.arc(0, 0, rad, 0, 7); q.fill(); };
      if (kind === 0) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) P(0.17 + a * 0.22, 0.17 + b * 0.22, dot(3.6));
      if (kind === 1) { P(0.5, 0.5, () => { q.scale(1.75, 1.75); q.fill(star); }); for (const [a, b] of [[0.18, 0.2], [0.82, 0.2], [0.18, 0.8], [0.82, 0.8]]) P(a, b, dot(3.4)); }
      if (kind === 2) for (let a = 0; a < 5; a++) { const p = uv(0.16 + a * 0.17, 0.14), z = uv(0.16 + a * 0.17, 0.86); q.lineWidth = 3.4 * k; q.beginPath(); q.moveTo(...p); q.lineTo(...z); q.stroke(); }
      if (kind === 3) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) P(0.2 + a * 0.3, 0.2 + b * 0.3, () => { q.beginPath(); q.moveTo(0, -9); q.lineTo(7, 0); q.lineTo(0, 9); q.lineTo(-7, 0); q.closePath(); q.fill(); });
      if (kind === 4) for (let b = 0; b < 4; b++) { q.lineWidth = 3 * k; q.beginPath(); for (let a = 0; a <= 8; a++) { const p = uv(0.12 + a * 0.095, 0.2 + b * 0.2 + (a % 2 ? 0.06 : -0.06)); a ? q.lineTo(...p) : q.moveTo(...p); } q.stroke(); }
      if (kind === 5) P(0.5, 0.5, () => { for (let n = 0; n < 6; n++) { q.save(); q.rotate(n * Math.PI / 3); q.beginPath(); q.ellipse(0, -15, 5, 11, 0, 0, 7); q.fill(); q.restore(); } q.beginPath(); q.arc(0, 0, 4, 0, 7); q.fill(); });
    }
    // the seams, in running stitch, and the hem along the top
    q.lineWidth = 2.6; q.setLineDash([9, 8]); for (let j = 1; j < ROW; j++) { q.beginPath(); for (let a = 0; a <= 30; a++) { const p = at(-1 + 2 * a / 30, j / ROW); a ? q.lineTo(...p) : q.moveTo(...p); } q.stroke(); } for (let i = 1; i < COL; i++) { q.beginPath(); for (let a = 0; a <= 24; a++) { const p = at(-1 + 2 * i / COL, a / 24); a ? q.lineTo(...p) : q.moveTo(...p); } q.stroke(); }
    q.setLineDash([]); q.lineWidth = 3.4; q.stroke(new Path2D('M 462 1286 C 500 1262 614 1262 654 1286 M 76 1612 C 140 1546 236 1506 314 1456 C 368 1418 410 1350 444 1284 M 1042 1612 C 976 1544 892 1502 814 1452 C 760 1414 712 1346 676 1284'));
    q.restore(); return (QUILT = c);
  }
  function blanket(q, o = {}) {
    const up = o.up ?? 0; q.save(); q.translate(0, -up); q.fillStyle = INK; if (up) q.fillRect(-20, 1900, W + 40, 1400);
    q.save(); q.globalCompositeOperation = 'destination-out'; const m = shape(B.blanket, { seed: 41, step: 26 }); q.fill(m); q.restore(); q.drawImage(quilt(), 0, 0);
    // the top of it turned over: plain lining, one layer thick, so the lamp comes through it
    const hem = shape('M 398 1318 C 420 1268 442 1236 474 1222 C 524 1208 592 1208 642 1222 C 676 1236 698 1268 720 1318 C 690 1300 666 1292 636 1288 C 584 1282 532 1282 482 1288 C 452 1292 428 1300 398 1318 Z', { seed: 42, step: 16, jit: 0.6 }), hg = q.createLinearGradient(0, 1206, 0, 1318); hg.addColorStop(0, '#6e3010'); hg.addColorStop(1, '#3a1606'); q.fillStyle = hg; q.fill(hem); q.strokeStyle = INK; q.lineWidth = 5; q.stroke(hem); q.save(); q.lineWidth = 2.6; q.setLineDash([10, 8]); q.stroke(new Path2D('M 420 1296 C 440 1284 462 1278 486 1275 C 534 1269 584 1269 632 1275 C 658 1278 680 1286 698 1296')); q.setLineDash([]); q.clip(hem); q.fillStyle = 'rgba(255,176,90,0.50)'; for (let j = 0; j < 4; j++) for (let i = 0; i < 15; i++) { const u = (i + (j % 2) * 0.5) / 14 * 2 - 1; q.beginPath(); q.arc(558 + u * (118 + j * 18), 1232 + j * 19 + 14 * u * u, 2.7, 0, 7); q.fill(); } q.restore();
    if (o.label) { q.fillStyle = INK; q.beginPath(); q.roundRect(560 - o.label / 2 - 34, 1340, o.label + 68, o.labelH ?? 154, 12); q.fill(); }      // a plain patch to write the day on
    q.restore();
  }
  // the foot of the bed, near us: a rail and two posts, and her feet making a hill behind it
  function foot(q, o = {}) {
    q.save(); q.fillStyle = INK; q.globalCompositeOperation = 'destination-out'; q.lineWidth = 9; q.strokeStyle = '#000'; const rail = shape('M -30 1640 C 120 1596 320 1580 540 1580 C 760 1580 960 1596 1110 1640 L 1110 1990 L -30 1990 Z', { seed: 35, step: 26 }); q.stroke(rail); q.globalCompositeOperation = 'source-over'; q.fill(rail);
    for (const x of [52, 1028]) { q.save(); q.translate(x, 1700); q.scale(1.9, 1.9); q.globalCompositeOperation = 'destination-out'; const p = shape(B.post, { seed: 36, step: 10 }); q.lineWidth = 5; q.stroke(p); q.globalCompositeOperation = 'source-over'; q.fill(p); q.restore(); }
    q.globalCompositeOperation = 'destination-out'; q.lineWidth = 2.6; q.lineCap = 'round'; for (const d of ['M 130 1650 C 300 1618 420 1610 540 1610 C 660 1610 780 1618 950 1650', 'M 130 1700 C 300 1668 420 1660 540 1660 C 660 1660 780 1668 950 1700']) q.stroke(new Path2D(d)); for (let i = 0; i < 9; i++) { const x = 190 + i * 87.5, y = 1652 - 22 * Math.sin((i + 0.5) / 9 * 3.14); q.beginPath(); q.moveTo(x, y + 8); q.lineTo(x + 9, y + 21); q.lineTo(x, y + 34); q.lineTo(x - 9, y + 21); q.closePath(); q.fill(); } q.restore();
  }
  function hands(q, o = {}) {
    q.save(); q.translate(0, -(o.up ?? 0)); q.lineJoin = 'round'; q.lineCap = 'round';
    for (const m of [-1, 1]) for (let k = 0; k < 4; k++) {
      const x = 558 + m * (66 + k * 13.2), y = 1240 + [6, 0, 1, 8][k], a = m * (0.10 + k * 0.10), p = new Path2D('M -5.6 16 C -6.8 0 -6.4 -14 -5.2 -19 C -3.6 -24 3.6 -24 5.2 -19 C 6.4 -14 6.8 0 5.6 16 Z');
      q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = THIN[1]; q.fill(p); q.strokeStyle = INK; q.lineWidth = 2.8; q.stroke(p); q.restore();
    }
    q.restore();
  }
  // the edge of her door on one side and its frame on the other, close to us and out of focus
  function door(g, o = {}) {
    g.save(); g.filter = 'blur(5px)'; g.fillStyle = '#050201';
    g.beginPath(); g.moveTo(-40, -40); g.lineTo(8, -40); g.lineTo(16, 1960); g.lineTo(-40, 1960); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(1120, -40); g.lineTo(1068, -40); g.lineTo(1060, 1960); g.lineTo(1120, 1960); g.closePath(); g.fill();
    g.filter = 'none';
    const v = g.createRadialGradient(540, 860, 520, 540, 900, 1240); v.addColorStop(0, 'rgba(20,4,0,0)'); v.addColorStop(1, 'rgba(12,3,0,0.36)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    g.restore();
  }
  function room(g, o = {}) {
    const L = mk(W, H), l = L.getContext('2d');           // everything that glows
    l.drawImage(wall(), 0, 0); if (o.lamp) { const [dx, dim] = o.lamp, q = l.createRadialGradient(560 + dx, 720, 120, 560 + dx, 760, 1250); const c = (v) => `rgb(${Math.round(255 * v)},${Math.round(255 * Math.pow(v, 1.5))},${Math.round(255 * Math.pow(v, 2.2))})`, e = Math.min(0.88, Math.abs(dx) / 330); q.addColorStop(0, c(1 - dim)); q.addColorStop(0.36, c((1 - dim) * (1 - 0.40 * e))); q.addColorStop(0.75, c((1 - dim) * (1 - 0.9 * e))); q.addColorStop(1, c((1 - dim) * (1 - e))); l.save(); l.globalCompositeOperation = 'multiply'; l.fillStyle = q; l.fillRect(0, 0, W, H); l.restore(); } if (o.thing) thing(l, o.thing); if (o.beast) beast(l, o.beast); if (o.claw) claw(l, o.claw); if (o.wings) wings(l, o.wings);
    g.drawImage(L, 0, 0);
    const P = mk(W, H), p = P.getContext('2d');           // everything that's cut from black
    bedBack(p, o); p.fillStyle = INK; p.fill(shape(B.pillow, { seed: 34, step: 20 }));
    if (o.girl !== null) girl(p, o.girl || {}); blanket(p, o.blanket || {}); if (o.hands !== false) hands(p, o.blanket || {}); if (o.foot !== false) foot(p);
    g.drawImage(P, 0, 0);
    l.drawImage(P, 0, 0); bleed(g, L, o.bleed ?? 0.30); if (o.door !== false) door(g, o.door || {});           // blurred with the black in place, so it only creeps round the edges
  }

  // she's gone under, and she's taken the picture with her: the quilt comes up over everything, and all there is of her is two bunches
  function cover(g, k, o = {}) {
    if (k <= 0) return; const t = mk(W, H), q = t.getContext('2d'), sx = lerp(1, 2.1, k), sy = lerp(1, 1.46, k), top = 1960 + (1218 - 1960) * sy, x = 558 + (o.dx ?? 0), pop = o.pop ?? 1;
    q.fillStyle = INK; if (pop > 0) for (const m of [-1, 1]) { q.save(); q.translate(x + m * 74, top + 26 + (1 - pop) * 330); q.scale(-m * 1.35, -1.45); q.rotate((o.a || [0, 0])[m > 0 ? 1 : 0] * m - 0.10); q.translate(66, 66); q.fill(shape(GIRL.bunchL, { seed: 28, step: 10, jit: 0.5 })); q.restore(); thinBow(q, x + m * 84, top - 30 + (1 - pop) * 330, m * 0.5 + (o.a || [0, 0])[m > 0 ? 1 : 0] * m * 0.5, 1.15); }
    q.save(); q.translate(x, 1960); q.scale(sx, sy); q.translate(-558, -1960); q.fillStyle = INK; const m = shape(B.blanket, { seed: 41, step: 26 }); q.save(); q.globalCompositeOperation = 'destination-out'; q.fill(m); q.restore(); q.drawImage(quilt(), 0, 0); q.restore(); g.drawImage(t, 0, 0);
  }

  // its jaws, shutting on the picture: teeth along the top, teeth along the bottom, and then nothing but black. k 0 (out of sight) .. 1 (shut)
  function jaws(g, k, o = {}) {
    if (k <= 0) return; const r = C.mulberry32(91), n = 5, w = (W + 120) / n, t = mk(W, H), q = t.getContext('2d'), rim = mk(W, H), e = rim.getContext('2d'); q.fillStyle = INK; e.lineJoin = 'round';
    for (const m of [1, -1]) {                             // the top jaw, then the bottom one, whose teeth fit between its
      const gum = m > 0 ? lerp(-420, 880, k) : lerp(H + 420, 900, k), bow = (x) => m * -120 * (1 - k) * Math.sin(Math.PI * clamp(x / W)), p = new Path2D(); p.moveTo(-60, m > 0 ? -60 : H + 60); p.lineTo(-60, gum + bow(-60));
      for (let i = 0; i < n + 1; i++) { const x0 = -60 + i * w - (m > 0 ? 0 : w / 2), L = (300 + 70 * r()) * m, c = (r() - 0.5) * 40; p.quadraticCurveTo(x0 + w * 0.34, gum + bow(x0) + L * 0.35, x0 + w * 0.5 + c, gum + bow(x0 + w / 2) + L); p.quadraticCurveTo(x0 + w * 0.70, gum + bow(x0 + w) + L * 0.35, x0 + w, gum + bow(x0 + w)); }
      p.lineTo(W + 200, m > 0 ? -60 : H + 60); p.closePath(); q.fill(p); e.strokeStyle = '#ffb14a'; e.lineWidth = 9; e.stroke(p); e.strokeStyle = '#ffe0a0'; e.lineWidth = 4; e.stroke(p);
    }
    // the light catches the edges of them: black teeth in front of a black bed
    const b = lerp(5, 1.5, k); g.save(); g.globalAlpha = 0.9 * clamp((1.02 - k) * 6); g.filter = `blur(${b}px)`; g.drawImage(rim, 0, 0); g.globalAlpha = 1; g.drawImage(t, 0, 0); g.restore();
  }
  // the first line, scratched on the thing's own back. o.prog, o.boil as in CRAYON.word
  function title(g, o = {}) {
    const at = o.at || ((x, y) => [x, y]), k = o.k ?? 1, w = (a, x, y, p) => { const [X, Y] = at(x - 8, y); CRAYON.word(g, a, X, Y, { ...p, size: p.size * k, w: p.w * k, align: 0.5, boil: o.boil ?? 0, alpha: o.alpha ?? 1 }); };
    w('ON MONDAY', 764, 712, { size: 48, w: 10, seed: 8, track: 0.11, jig: 0.022 }); w('IT GREW', 762, 800, { size: 58, w: 11.2, seed: 3, track: 0.13, jig: 0.022 }); w('TEETH', 764, 922, { size: 94, w: 16, seed: 14, track: 0.06, sizeOf: (i) => 0.90 + 0.05 * i, passes: 2, jig: 0.018 });
  }
  // the day, in her crayon, on the blanket
  // laid out like the first line: the day small, the word big. No word, and the big line's left empty
  const card = (g, d, w, o = {}) => { CRAYON.word(g, d, 560, 1410, { size: 46, w: 8.4, seed: d.length * 7, track: 0.13, align: 0.5, jig: 0.022, ...(o.day || {}) }); if (w) CRAYON.word(g, w, 560, 1518, { size: 92, w: 15.5, seed: w.length * 11 + 3, track: 0.07, align: 0.5, passes: 2, jig: 0.018, sizeOf: (i) => 0.92 + 0.04 * i, ...(o.word || {}) }); };
  window.SHADOW = { cover, B, bow, thinBow, wings, jaws, thin, THIN, title, card, room, beast, BST, thing, claw, girl, wall, INK, CAST };
})();
