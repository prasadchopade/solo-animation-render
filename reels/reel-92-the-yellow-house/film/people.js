// Reel 92 · The Yellow House — the people: the burglar and the old man, who match only at a glance (a grey woolly hat / grey hair,
// a blue zip jacket / a blue cardigan, dark jeans / dark cords, boots / slippers, gloves / bare hands). Look twice and they're
// different men: the burglar is younger, square-jawed, dark-browed, with a broken nose and a short dark moustache. Then the officer and the cat. Each is drawn in his own units (a man is about 1000 tall, y down, the ground at 0). Limbs are one shape
// (draw.js limb); hands are whole poses, swapped and never morphed; hair, hat and moustache are drawn in the head's own frame.
(() => {
  const { clamp, lerp } = C;
  const { TAU, sstep, mj, R, ell, lg, rg, poly, blob, line, ink, pen, limb, tube, bend, joint } = window.D;
  const SK = '#e6aa80', SKD = '#c98a61', SKH = '#f3c29c';
  const BLUE = '#2f6bdc', BLUED = '#2150b0', BLUEDD = '#1a3f8d', GREY = '#8e98a5', GREYD = '#707a88', GREYH = '#aeb7c2';
  const TRO = '#3b4152', TROD = '#2d3242';
  // two blues: his cardigan is a warm royal blue, the burglar's jacket a darker, colder one. Side by side anyone sees it; seconds apart, nobody would swear to it
  // c: the cloth, o: its other arm from the front, d: the trim and the far arm, dd: the far cuff
  const ROYAL = { c: BLUE, o: '#2b62cb', d: BLUED, dd: BLUEDD }, NAVYISH = { c: '#244c91', o: '#204483', d: '#193768', dd: '#132a51' };
  const LOOK = {
    burglar: { blue: NAVYISH, id: 'burglar', hat: true, jacket: true, boots: true, skin: SK, skinD: SKD, glove: '#2f323d', gloveD: '#20232c' },
    old: { blue: ROYAL, id: 'old', hat: false, jacket: false, boots: false, skin: SK, skinD: SKD, glove: null },
    cop: { id: 'cop', skin: '#a86f4a', skinD: '#87543a', glove: '#23262f', gloveD: '#171a21' },
  };
  const BONE = { thigh: 206, shin: 194, upper: 138, fore: 130, ankle: 44 };

  // ------------------------------------------------------------------ shoes and hands
  function shoe(g, L, x, y, rot, far) {                 // side view, toe to +x, origin at the ankle; the sole is 44 below
    g.save(); g.translate(x, y); g.rotate(rot);
    if (L.boots) {
      blob(g, [[-31, -40, 1], [31, -40, 1], [33, 0], [64, 8], [80, 28], [78, 40, 1], [-34, 40, 1], [-37, 4]], 0.55); ink(g, far ? '#1a1b22' : '#26272f', { ts: 0.8 });
      R(g, -38, 32, 120, 13, 5); ink(g, far ? '#2f3038' : '#4b4d57', { tx: 0 });
      pen(g, '#c9a24a', 4); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(8, -26 + i * 12); g.lineTo(28, -22 + i * 12); g.stroke(); }
    } else {
      blob(g, [[-25, -40, 1], [23, -40, 1], [27, 12, 1], [-29, 12, 1]], 0.4); ink(g, far ? '#4a4152' : '#5a5064', { ts: 0.6 });                     // a dark sock
      blob(g, [[-36, 6], [4, 0], [38, 6], [74, 18], [80, 38, 1], [-35, 42, 1]], 0.6); ink(g, far ? '#6c3834' : '#8a4640', { ts: 0.6 });              // a soft slipper, no heel
      pen(g, 'rgba(236,190,150,0.42)', 3); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-14 + i * 22, 10 + i * 3); g.lineTo(-20 + i * 22, 38); g.stroke(); } g.beginPath(); g.moveTo(-30, 25); g.lineTo(74, 29); g.stroke();
      blob(g, [[-39, -4], [-10, -9], [24, -6], [32, 6], [6, 11], [-36, 13]], 0.7); ink(g, far ? '#b9ab97' : '#d9ccb6', { ts: 0.6 });                  // its woolly rim
    }
    g.restore();
  }
  // a hand; the wrist at the origin, the hand along +x; fl flips the thumb's side
  function hand(g, L, x, y, rot, pose = 'loose', o = {}) {
    const far = o.far, c = L.glove ? (far ? L.gloveD : L.glove) : (far ? L.skinD : L.skin), d = L.glove ? L.gloveD : L.skinD, T = { ts: 0.6 };
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(o.s ?? 1, (o.s ?? 1) * (o.fl ?? 1));
    if (pose === 'grip') {                               // closed round a bar, a rail, a mug's side: the knuckles' row, the thumb over
      blob(g, [[-10, -21], [22, -25], [46, -16], [49, 14], [28, 25], [-10, 20]], 0.7); ink(g, c, T);
      pen(g, d, 4); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(33, -12 + i * 12); g.lineTo(47, -10 + i * 11); g.stroke(); }
      blob(g, [[4, -23], [30, -32], [41, -22], [20, -13]], 0.7); ink(g, c, T);
    } else if (pose === 'point') {                       // the index out from the thumb's side, the rest curled
      R(g, 26, -23, 54, 16, 8); ink(g, c, T);
      blob(g, [[-10, -19], [22, -24], [43, -12], [45, 12], [26, 23], [-10, 19]], 0.7); ink(g, c, T);
      pen(g, d, 4); for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(30, -1 + i * 11); g.lineTo(44, 0 + i * 10); g.stroke(); }
      blob(g, [[2, -20], [26, -30], [34, -21], [16, -10]], 0.7); ink(g, c, T);
    } else if (pose === 'open') {                        // the palm to us, fingers together at their roots and a little spread
      for (let i = 0; i < 4; i++) { g.save(); g.translate(22, -19 + i * 12.6); g.rotate((i - 1.5) * 0.11); R(g, 0, -6.5, 44 - Math.abs(i - 1.3) * 6, 13, 6.5); ink(g, c, T); g.restore(); }
      g.save(); g.translate(4, -18); g.rotate(-0.95); R(g, 0, -7, 36, 14, 7); ink(g, c, T); g.restore();
      blob(g, [[-10, -20], [20, -26], [34, -12], [34, 14], [20, 27], [-10, 20]], 0.7); ink(g, c, T);
      if (!L.glove) { g.fillStyle = 'rgba(190,110,78,0.22)'; ell(g, 12, 2, 15, 16); g.fill(); }
    } else if (pose === 'flat') { handBack(g, L, 1.02);          // laid flat on his own chest: we see its back
    } else {                                             // loose: a soft curl
      blob(g, [[-10, -18], [18, -22], [44, -15], [58, 0], [50, 13], [24, 20], [-10, 17]], 0.7); ink(g, c, T);
      pen(g, d, 3.5); g.beginPath(); g.moveTo(26, -5); g.quadraticCurveTo(42, -3, 52, 3); g.stroke();
      blob(g, [[2, -19], [24, -29], [33, -21], [16, -10]], 0.7); ink(g, c, T);
    }
    g.restore();
  }

  // the back of a hand, close up: the wrist at the origin, the fingers along +x and a little curled, the thumb on the -y side
  function handBack(g, L, s) {
    const c = L.skin; g.save(); g.scale(s, s);
    for (let i = 3; i >= 0; i--) { g.save(); g.translate(40, -20 + i * 13.4); g.rotate(0.04 + i * 0.05); const w = 13.6, l = [38, 43, 40, 32][i]; R(g, -4, -w / 2, l, w, w / 2); ink(g, i % 2 ? '#dc9f76' : c, { ts: 0.6 }); pen(g, 'rgba(150,84,54,0.55)', 1.5); g.stroke(); g.beginPath(); g.moveTo(l * 0.46, -3.4); g.quadraticCurveTo(l * 0.52, 0, l * 0.46, 3.4); g.stroke(); g.restore(); }
    blob(g, [[-14, -21], [18, -27], [42, -24], [49, 0], [44, 27], [16, 28], [-14, 21]], 0.7); ink(g, c, { ts: 0.6 });
    pen(g, 'rgba(150,84,54,0.35)', 1.5); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(40, -17 + i * 12.6); g.quadraticCurveTo(28, -14 + i * 10, 14, -9 + i * 7); g.stroke(); }
    g.save(); g.translate(8, -20); g.rotate(-0.42); R(g, 0, -7.5, 42, 15, 7.5); ink(g, c, { ts: 0.6 }); pen(g, 'rgba(150,84,54,0.45)', 1.5); g.beginPath(); g.moveTo(8, 7.4); g.lineTo(38, 7.4); g.stroke(); g.beginPath(); g.moveTo(24, -3.6); g.quadraticCurveTo(26.4, 0, 24, 3.6); g.stroke(); g.restore();
    g.restore();
  }

  // ------------------------------------------------------------------ heads. Radius about 100; origin at the skull's centre
  const HATS = [[84, -56], [70, -114], [16, -148], [-52, -138], [-104, -86], [-114, -20], [-60, -10], [20, -34]];
  const HAIR = [[82, -54], [74, -110], [20, -146], [-52, -138], [-106, -84], [-116, -10], [-100, 38], [-62, 42], [-46, 0], [-28, -26], [10, -40], [46, -62]];
  const HEADS = {};                                      // where each head was last drawn: [its middle, its top], screen px, for a label that follows it
  const seen = (g, L, x0, y0, x1, y1) => { const M = g.getTransform(), q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([a, b]) => M.transformPoint(new DOMPoint(a, b))), X = q.map((p) => p.x), Y = q.map((p) => p.y); HEADS[L.id] = [(Math.min(...X) + Math.max(...X)) / 2, Math.min(...Y)]; if (window.FACES) window.FACES.push({ id: L.id, x0: Math.round(Math.min(...X)), x1: Math.round(Math.max(...X)), y0: Math.round(Math.min(...Y)), y1: Math.round(Math.max(...Y)) }); };
  function headSide(g, L, o = {}) {                      // facing +x
    seen(g, L, -112, -146, 124, 118); if (L.hat) return burglarSide(g, L, o);
    const op = o.op ?? 0, lk = o.look ?? 0, close = o.close ?? 0;
    const face = [[-20, -112], [48, -92], [78, -46], [80, -18], [124, 14], [114, 35], [90, 38], [96, 54], [88, 66 + op * 8], [92, 80 + op * 14], [72, 106 + op * 14], [16, 116 + op * 8], [-48, 84], [-98, 20], [-92, -60]];
    blob(g, face, 0.62); ink(g, SK, { ts: 0.9 });
    g.save(); blob(g, face, 0.62); g.clip();
    ell(g, -40, 96, 130, 46, -0.25); g.fillStyle = 'rgba(160,84,48,0.20)'; g.fill();
    ell(g, 58, 40, 26, 18); g.fillStyle = 'rgba(224,96,72,0.26)'; g.fill();                                          // a cold cheek
    g.restore();
    ell(g, -22, 14, 21, 30, 0.12); ink(g, SK, { ts: 0.9 }); ell(g, -20, 16, 10, 17, 0.12); ink(g, SKD, { tx: 0 });
    if (close < 0.8) { ell(g, 54, -14, 14, 13 * (1 - close)); g.fillStyle = '#fffaf0'; g.fill(); ell(g, 59 + lk, -13, 6.6, 8 * (1 - close)); g.fillStyle = '#1c1720'; g.fill(); }
    else { pen(g, '#3a2430', 5); g.beginPath(); g.moveTo(42, -12); g.lineTo(68, -11); g.stroke(); }
    pen(g, GREYD, 13); g.beginPath(); g.moveTo(36, -31 - (o.brow ?? 0) * 8); g.quadraticCurveTo(58, -38 - (o.brow ?? 0) * 10, 77, -26 - (o.brow ?? 0) * 6); g.stroke();
    if (op > 0.05) { blob(g, [[64, 68], [93, 64], [89, 76 + op * 12], [68, 76 + op * 8]], 0.6); g.fillStyle = '#4a141c'; g.fill(); }
    { blob(g, [[98, 34], [109, 48], [101, 64], [74, 68], [48, 72], [36, 65], [55, 54], [74, 40]], 0.65); ink(g, '#77808c', { ts: 0.6 }); pen(g, 'rgba(226,232,240,0.38)', 3); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(92 - i * 12, 43 + i * 4); g.lineTo(94 - i * 14, 62 + i); g.stroke(); } }
    blob(g, HAIR, 0.62); ink(g, GREY, { ts: 0.7 });
    g.save(); blob(g, HAIR, 0.62); g.clip();
    pen(g, 'rgba(230,236,243,0.55)', 5); for (const [x0, y0, x1, y1, x2, y2] of [[70, -74, 20, -126, -60, -106], [60, -62, 6, -104, -84, -62], [40, -60, -20, -84, -98, -22], [6, -48, -50, -52, -98, 14], [-24, -30, -60, -20, -82, 34]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); }
    pen(g, 'rgba(70,80,96,0.42)', 5); for (const [x0, y0, x1, y1, x2, y2] of [[76, -62, 14, -114, -72, -84], [50, -64, -8, -94, -96, -40], [20, -52, -40, -64, -100, -2]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); }
    g.restore();
  }
  // ------------------------------------------------------------------ the burglar's own face: younger, a heavy square jaw, a broken nose, thick dark
  // brows, a short dark moustache over stubble, dark sideburns under the hat. Only the hat is grey
  const DARK = '#2a232d', DARKH = 'rgba(120,104,120,0.55)';
  function burglarSide(g, L, o) {                        // facing +x
    const op = o.op ?? 0, lk = o.look ?? 0, close = o.close ?? 0, br = o.brow ?? 0;
    const face = [[-20, -112], [48, -92], [84, -52], [91, -32], [83, -14], [99, 1], [108, 8], [116, 24], [108, 36], [91, 39], [96, 53], [89, 64 + op * 8], [99, 79 + op * 13], [108, 97 + op * 14], [94, 117 + op * 14], [44, 124 + op * 8], [-32, 106], [-92, 42], [-96, -40]];
    blob(g, face, 0.55); ink(g, SK, { ts: 0.9 });
    g.save(); blob(g, face, 0.55); g.clip();
    ell(g, -40, 104, 130, 46, -0.25); g.fillStyle = 'rgba(160,84,48,0.22)'; g.fill();
    blob(g, [[104, 40], [98, 58], [112, 84], [112, 124], [60, 138], [-14, 132], [-62, 84], [-52, 10], [-24, 8], [-14, 56], [44, 58], [76, 42]], 0.6); g.fillStyle = 'rgba(44,50,78,0.36)'; g.fill();              // stubble, from the lip to the ear
    g.restore();
    blob(g, [[-46, -24], [-22, -26], [-20, 14], [-28, 40], [-44, 30]], 0.5); ink(g, DARK, { ts: 0.5 });                                                                                                         // a sideburn
    blob(g, [[-52, 10], [-24, 4], [-18, 26], [-32, 42], [-50, 34]], 0.7); ink(g, SK, { ts: 0.9 }); ell(g, -34, 23, 8, 11, 0.1); ink(g, SKD, { tx: 0 });
    if (close < 0.8) { ell(g, 58, -11, 14, (9 + 4 * Math.max(0, br)) * (1 - close)); g.fillStyle = '#fffaf0'; g.fill(); ell(g, 63 + lk, -10, 6.4, 7.6 * (1 - close)); g.fillStyle = '#1c1720'; g.fill(); pen(g, SKD, 5); g.beginPath(); g.moveTo(44, -15); g.quadraticCurveTo(58, -23 - 4 * Math.max(0, br), 73, -14); g.stroke(); }
    else { pen(g, '#3a2430', 5); g.beginPath(); g.moveTo(44, -9); g.lineTo(72, -8); g.stroke(); }
    pen(g, DARK, 19); g.beginPath(); g.moveTo(34, -33 - br * 7); g.quadraticCurveTo(60, -37 - br * 9, 85, -25 - br * 5); g.stroke();
    if (op > 0.05) { blob(g, [[66, 68], [94, 65], [91, 77 + op * 12], [70, 77 + op * 8]], 0.6); g.fillStyle = '#4a141c'; g.fill(); } else { pen(g, '#5d2c2c', 5); g.beginPath(); g.moveTo(66, 73); g.lineTo(92, 71); g.stroke(); }
    blob(g, [[100, 38], [107, 49], [98, 60], [76, 62], [60, 65], [57, 56], [78, 43]], 0.65); ink(g, DARK, { ts: 0.5 });
    blob(g, HATS, 0.62); ink(g, GREY, { ts: 0.7 });
    g.save(); blob(g, HATS, 0.62); g.clip(); pen(g, 'rgba(70,80,96,0.42)', 5);
    for (let i = 0; i < 9; i++) { const u = i / 8; g.beginPath(); g.moveTo(-8 + (u - 0.5) * 60, -152); g.quadraticCurveTo(lerp(-120, 90, u), -110, lerp(-116, 92, u), -30); g.stroke(); }
    g.restore();
    blob(g, [[90, -62], [92, -34], [30, -12], [-60, 14], [-117, 12], [-121, -24], [-64, -26], [20, -48]], 0.5); ink(g, GREYD, { ts: 0.7 });       // the turned-up brim
    pen(g, 'rgba(210,218,228,0.45)', 4); for (let i = 0; i < 11; i++) { const u = i / 10, x = lerp(-108, 84, u), y = lerp(-6, -50, u); g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 3, y + 14); g.stroke(); }
  }
  // you, as he sees you: a bright window across the street, and somebody in it holding up a phone
  function you(g, x, y, s, a) {
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= a;
    R(g, -4.6, -5.4, 9.2, 10.2, 0.8); g.fillStyle = '#fdf6e3'; g.fill(); R(g, -3.9, -4.7, 7.8, 8.8, 0.4); g.fillStyle = '#9fd3ee'; g.fill();
    ell(g, -0.6, -0.55, 1.55, 1.8); g.fillStyle = '#4a2f2a'; g.fill(); blob(g, [[-3.6, 4.1, 1], [-3.2, 2.1], [-0.6, 1.2], [2.0, 2.1], [2.5, 4.1, 1]], 0.6); g.fillStyle = '#7b4f9e'; g.fill();              // your head, your purple jumper
    pen(g, '#7b4f9e', 1.25); g.beginPath(); g.moveTo(1.9, 3.0); g.lineTo(2.7, 0.9); g.stroke(); R(g, 2.0, -1.5, 1.35, 2.3, 0.3); g.fillStyle = '#1c6f66'; g.fill(); R(g, 2.2, -1.25, 0.95, 1.7, 0.2); g.fillStyle = '#d8fff4'; g.fill();   // the phone at your ear, lit
    g.fillStyle = '#fdf6e3'; g.fillRect(-4.4, -3.35, 8.8, 0.45); R(g, -5.1, 4.3, 10.2, 1.1, 0.3); g.fill();                                                                                                   // the bar, the sill
    g.restore();
  }
  function eyeF(g, k, x, y, o) {                         // one eye from the front; look in px; lid 0 open .. 1 shut
    const lid = o.close ?? 0, w = o.ew ?? 18, h = (o.eh ?? 17) * (1 - lid);
    if (lid > 0.85) { pen(g, '#2a1c24', 6); g.beginPath(); g.moveTo(x - w, y + 2); g.quadraticCurveTo(x, y + 10, x + w, y + 2); g.stroke(); return; }
    g.save(); ell(g, x, y, w, h); g.fillStyle = '#fffaf0'; g.fill(); ell(g, x, y, w, h); g.clip();
    const lx = x + (o.look?.[0] ?? 0), ly = y + (o.look?.[1] ?? 0);
    if (!o.iris) { ell(g, lx, ly, o.pupil ?? 9.5, o.pupil ?? 9.5); g.fillStyle = '#1c1720'; g.fill(); ell(g, lx - 3, ly - 3.5, 2.8, 2.8); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill(); }
    else {
      ell(g, x, y - h * 1.15, w * 1.2, h * 0.9); g.fillStyle = 'rgba(70,40,60,0.28)'; g.fill();                                              // the lid's shadow on the white
      ell(g, lx, ly, 11.4, 11.4); g.fillStyle = '#2a1712'; g.fill(); ell(g, lx, ly, 10.6, 10.6); g.fillStyle = '#6a4228'; g.fill();
      pen(g, 'rgba(214,150,92,0.55)', 0.7); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + (i % 3) * 0.05; g.beginPath(); g.moveTo(lx + Math.cos(a) * 6.6, ly + Math.sin(a) * 6.6); g.lineTo(lx + Math.cos(a) * (9.2 + (i % 2)), ly + Math.sin(a) * (9.2 + (i % 2))); g.stroke(); }
      const pr = lerp(6.9, 9.5, o.mirror ?? 0); ell(g, lx, ly, pr, pr); g.fillStyle = '#120d12'; g.fill();                                              // his pupils widen as he sees you
      if (o.mirror > 0) { g.save(); ell(g, lx, ly, 10.3, 10.3); g.clip(); you(g, lx, ly - 0.1, lerp(1, 1.62, o.mirror), clamp(o.mirror * 2)); g.restore(); } else { ell(g, lx - 3, ly - 3.5, 2.6, 2.6); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill(); }
      ell(g, lx + 4.6, ly + 5.0, 1.5, 1.1, -0.6); g.fillStyle = `rgba(255,255,255,${0.45 * (1 - (o.mirror ?? 0))})`; g.fill();
    }
    if (o.heavy) { g.fillStyle = o.lidC; g.fillRect(x - w - 2, y - h - 2, 2 * w + 4, h * 2 * o.heavy); }
    g.restore();
    pen(g, '#2a1c24', 4.5); g.beginPath(); g.ellipse(x, y, w, h, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
  }
  // o also takes: iris (0..1: a brown iris and a pupil, for the last close-up) and mirror (0..1: what he's looking at, in his eyes: you, at your window, with your phone)
  function burglarFront(g, L, o) {
    const op = o.op ?? 0, tn = (o.turn ?? 0) * 20, br = o.brow ?? 0, mx = tn * 0.9;
    for (const k of [-1, 1]) { ell(g, k * 96 + tn * 0.2, 8, 17, 25, k * 0.1); ink(g, SK, { ts: 0.9 }); ell(g, k * 97 + tn * 0.2, 10, 8, 13, k * 0.1); ink(g, SKD, { tx: 0 }); }
    const face = [[-92, -30], [-84, -100], [0, -128], [84, -100], [92, -30], [93, 34], [86, 82 + op * 6], [54, 119 + op * 13], [0, 127 + op * 15], [-54, 119 + op * 13], [-86, 82 + op * 6], [-93, 34]];
    blob(g, face, 0.52); ink(g, SK, { ts: 0.9 });
    g.save(); blob(g, face, 0.52); g.clip();
    ell(g, 0, 140, 124, 44); g.fillStyle = 'rgba(160,84,48,0.20)'; g.fill();
    blob(g, [[-98, 16], [-70, 40], [-36, 47], [0, 38], [36, 47], [70, 40], [98, 16], [96, 104], [0, 156], [-96, 104]], 0.6); g.fillStyle = 'rgba(44,50,78,0.36)'; g.fill();                                   // stubble
    for (const k of [-1, 1]) { blob(g, [[k * 98, -50], [k * 85, -48], [k * 84, -24], [k * 90, -12], [k * 98, -10]], 0.5); ink(g, DARK, { ts: 0.5 }); }                                                               // sideburns
    for (const k of [-1, 1]) { pen(g, 'rgba(120,62,44,0.40)', 4.5); g.beginPath(); g.moveTo(k * 24 + tn, 17); g.quadraticCurveTo(k * 42 + tn, 26, k * 60 + tn, 14); g.stroke(); }                                   // tired under the eyes
    g.restore();
    pen(g, 'rgba(110,54,40,0.45)', 4.5); g.beginPath(); g.moveTo(mx, 108 + op * 13); g.lineTo(mx + 1, 119 + op * 13); g.stroke();                                                                                 // a cleft in the chin
    if (op > 0.05) { blob(g, [[mx - 28, 74], [mx, 71], [mx + 28, 74], [mx + 21, 80 + op * 22], [mx, 83 + op * 27], [mx - 21, 80 + op * 22]], 0.7); g.fillStyle = '#4a141c'; g.fill(); }
    else { pen(g, '#5d2c2c', 6.5); g.beginPath(); g.moveTo(mx - 31, 84); g.quadraticCurveTo(mx, 78, mx + 31, 84); g.stroke(); }
    for (const k of [-1, 1]) {
      eyeF(g, k, k * 39 + tn, -4, { close: o.close, look: o.look, heavy: o.heavy, lidC: SKD, ew: 19.5, eh: 13.5, iris: o.iris, mirror: o.mirror });
      const y = (d) => d - br * 9, dn = br < 0 ? -br * 8 : 0;                                                                                                                                                 // thick, straight, low; they meet when he frowns
      blob(g, [[k * 11 + tn, y(-31) + dn], [k * 34 + tn, y(-43) + dn * 0.4], [k * 66 + tn, y(-42)], [k * 75 + tn, y(-30)], [k * 46 + tn, y(-27) + dn * 0.3], [k * 13 + tn, y(-15) + dn]], 0.62); ink(g, DARK, { ts: 0.5 });
      pen(g, DARKH, 1.5); for (let i = 0; i < 9; i++) { const u = i / 8, x = k * lerp(16, 69, u) + tn, y0 = y(lerp(-19, -31, u)) + dn * (1 - u); g.beginPath(); g.moveTo(x, y0); g.lineTo(x + k * 5, y0 - lerp(11, 9, u)); g.stroke(); }
    }
    blob(g, [[tn - 11, -14], [tn - 5, 6], [tn - 25, 27], [tn - 23, 43], [tn - 2, 50], [tn + 22, 45], [tn + 29, 29], [tn + 16, 8], [tn + 8, -14]], 0.66); ink(g, '#d99a70', { ts: 0.8 });                             // broad, and broken once
    pen(g, 'rgba(130,70,48,0.42)', 3.4); g.beginPath(); g.moveTo(tn - 6, 4); g.quadraticCurveTo(tn + 4, 8, tn + 12, 3); g.stroke(); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(tn + 2 + k * 9, 43); g.quadraticCurveTo(tn + 2 + k * 15, 38, tn + 2 + k * 18, 42); g.stroke(); }
    blob(g, [[mx, 50], [mx + 22, 51], [mx + 40, 60], [mx + 39, 69], [mx + 20, 68], [mx, 65], [mx - 20, 68], [mx - 39, 69], [mx - 40, 60], [mx - 22, 51]], 0.6); ink(g, DARK, { ts: 0.5 });
    pen(g, DARKH, 2); for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(mx + k * (5 + i * 7), 54 + i * 1.4); g.lineTo(mx + k * (7 + i * 7.6), 64 + i * 0.8); g.stroke(); }
    const dome = [[-104, -40], [-98, -104], [-52, -146], [0, -156], [52, -146], [98, -104], [104, -40], [0, -30]];
    blob(g, dome, 0.6); ink(g, GREY, { ts: 0.7 });
    g.save(); blob(g, dome, 0.6); g.clip(); pen(g, 'rgba(70,80,96,0.42)', 5); for (let i = 0; i < 11; i++) { const u = i / 10 * 2 - 1; g.beginPath(); g.moveTo(u * 24, -158); g.quadraticCurveTo(u * 112, -112, u * 104, -30); g.stroke(); } g.restore();
    blob(g, [[-111, -64], [0, -80], [111, -64], [112, -34], [0, -48], [-112, -34]], 0.5); ink(g, GREYD, { ts: 0.7 });
    pen(g, 'rgba(210,218,228,0.45)', 4); for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1, y = -50 - 14 * (1 - u * u); g.beginPath(); g.moveTo(u * 102, y - 14); g.lineTo(u * 102, y + 15); g.stroke(); }
  }
  function headFront(g, L, o = {}) {                     // facing us; o: op, close, look [x, y], brow (-1 frown .. 1 raised), turn (-1..1: the features slide), plead (1: shouting for help)
    const pl = o.plead ?? 0, op = o.op ?? 0, tn = (o.turn ?? 0) * 20, sk = L.skin, skD = L.skinD, br = o.brow ?? 0;
    const cop = L.id === 'cop', chin = 116 + op * (16 + 20 * pl); seen(g, L, -112, cop ? -186 : -156, 112, 122); if (L.hat) return burglarFront(g, L, o);
    if (cop) { blob(g, [[-96, -30], [-108, 30], [-88, 84], [-40, 96], [40, 96], [88, 84], [108, 30], [96, -30]], 0.7); ink(g, '#2a1a16', { ts: 0.8 }); }          // her hair, gathered low behind
    for (const k of [-1, 1]) { ell(g, k * 97 + tn * 0.2, 10, 19, 27, k * 0.1); ink(g, sk, { ts: 0.9 }); ell(g, k * 98 + tn * 0.2, 12, 9, 15, k * 0.1); ink(g, skD, { tx: 0 }); }
    const face = [[-94, -30], [-84, -100], [0, -128], [84, -100], [94, -30], [87, 40], [56, 96 + op * 8], [0, chin], [-56, 96 + op * 8], [-87, 40]];
    blob(g, face, 0.62); ink(g, sk, { ts: 0.9 });
    g.save(); blob(g, face, 0.62); g.clip();
    ell(g, 0, 128, 120, 44); g.fillStyle = cop ? 'rgba(70,30,20,0.20)' : 'rgba(160,84,48,0.20)'; g.fill();
    for (const k of [-1, 1]) { ell(g, k * 58 + tn, 40, 24, 16); g.fillStyle = cop ? 'rgba(200,80,60,0.20)' : `rgba(224,96,72,${0.26 * (1 - pl)})`; g.fill(); }
    g.restore();
    // the mouth
    const mx = tn * 0.9;
    if (pl > 0) {                                                    // tall, wider at the bottom, its corners pulled down; no teeth, and the lines that go with it
      pen(g, 'rgba(120,62,44,0.42)', 5); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(mx + k * 24, 40); g.quadraticCurveTo(mx + k * 50, 60, mx + k * 45, 88 + op * 12); g.stroke(); }
      blob(g, [[mx, 58], [mx + 17, 62], [mx + 27, 82 + op * 9], [mx + 32, 95 + op * 21], [mx + 15, 97 + op * 24], [mx, 95 + op * 24], [mx - 15, 97 + op * 24], [mx - 32, 95 + op * 21], [mx - 27, 82 + op * 9], [mx - 17, 62]], 0.55); g.fillStyle = '#3d1018'; g.fill();
      g.save(); g.clip(); ell(g, mx, 108 + op * 24, 22, 15); g.fillStyle = '#b04b50'; g.fill(); g.restore();
    } else if (op > 0.05) { blob(g, [[mx - 26, 66], [mx, 62], [mx + 26, 66], [mx + 20, 72 + op * 24], [mx, 76 + op * 30], [mx - 20, 72 + op * 24]], 0.7); g.fillStyle = '#4a141c'; g.fill(); if (op > 0.3) { R(g, mx - 16, 65, 32, 7, 3); g.fillStyle = '#fbf4e6'; g.fill(); } }
    else if (L.id !== 'old') { pen(g, cop ? '#6b3128' : '#5d2c2c', 6); g.beginPath(); const sm = o.smile ?? 0, my = 70; g.moveTo(mx - 25, my - sm * 6); g.quadraticCurveTo(mx, my + sm * 9, mx + 25, my - sm * 6); g.stroke(); }
    // the eyes and brows
    for (const k of [-1, 1]) {
      eyeF(g, k, k * 39 + tn, -10, { close: o.close, look: o.look, heavy: o.heavy, lidC: skD, eh: pl > 0 ? 18.5 : undefined, ew: pl > 0 ? 19 : undefined, pupil: pl > 0 ? 7.6 : undefined });
      pen(g, L.id === 'old' ? GREYD : cop ? '#2a1a16' : '#2c2430', L.id === 'old' ? 15 : 13); g.beginPath();
      if (pl > 0) {                                                   // the lids slope down and away, the brows climb to the middle
        g.save(); g.beginPath(); g.ellipse(k * 39 + tn, -10, 19.5, 18.5, 0, 0, TAU); g.clip(); poly(g, [[k * 26 + tn, -34], [k * 62 + tn, -34], [k * 62 + tn, -8], [k * 40 + tn, -25]]); g.fillStyle = skD; g.fill(); g.restore();
        pen(g, '#2a1c24', 5); g.beginPath(); g.moveTo(k * 22 + tn, -22); g.quadraticCurveTo(k * 40 + tn, -32, k * 59 + tn, -8); g.stroke(); pen(g, 'rgba(120,62,44,0.40)', 4); g.beginPath(); g.moveTo(k * 26 + tn, 15); g.quadraticCurveTo(k * 41 + tn, 22, k * 56 + tn, 11); g.stroke();
        pen(g, GREYD, 15); g.beginPath(); g.moveTo(k * 11 + tn, -62); g.quadraticCurveTo(k * 36 + tn, -52, k * 66 + tn, -27); g.stroke(); continue;
      }
      const by = 0;
      const sd = o.sad ?? 0; g.moveTo(k * 14 + tn, -36 + by - br * 10 + (br < 0 ? -br * 9 : 0) - sd * 10); g.quadraticCurveTo(k * 38 + tn, -46 + by - br * 10 - sd * 1, k * 64 + tn, -37 + by - br * 6 + sd * 10); g.stroke();       // sad: the inner ends up, the outer ends down
    }
    // the nose
    blob(g, [[tn - 9, -16], [tn - 20, 24], [tn - 15, 41], [tn, 46], [tn + 15, 41], [tn + 20, 24], [tn + 9, -16]], 0.7); ink(g, cop ? '#9a6341' : '#dd9c70', { ts: 0.8 });
    if (L.id === 'old') {
      blob(g, [[mx, 44], [mx + 26, 46], [mx + 56, 62], [mx + 60, 74], [mx + 30, 72], [mx, 64], [mx - 30, 72], [mx - 60, 74], [mx - 56, 62], [mx - 26, 46]], 0.65); ink(g, '#77808c', { ts: 0.6 });
      pen(g, 'rgba(226,232,240,0.38)', 3); for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(mx + k * (8 + i * 11), 50 + i * 2); g.lineTo(mx + k * (12 + i * 13), 64 + i * 2); g.stroke(); }
    }
    // on top
    if (L.id === 'old') {
      const hair = [[-108, 20], [-114, -52], [-92, -118], [-40, -152], [24, -152], [84, -124], [112, -58], [108, 20], [94, 6], [88, -46], [56, -76], [-8, -72], [-62, -84], [-88, -46], [-94, 6]];
      blob(g, hair, 0.6); ink(g, GREY, { ts: 0.7 });
      g.save(); blob(g, hair, 0.6); g.clip(); pen(g, 'rgba(230,236,243,0.55)', 5);
      for (const [x0, y0, x1, y1, x2, y2] of [[-60, -86, -10, -128, 76, -110], [-58, -96, 10, -146, 90, -84], [-20, -78, 40, -104, 98, -48], [-66, -88, -96, -90, -104, -30], [-70, -100, -110, -96, -108, 0]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); }
      pen(g, 'rgba(70,80,96,0.42)', 5); for (const [x0, y0, x1, y1, x2, y2] of [[-56, -92, 0, -136, 84, -98], [-40, -80, 30, -112, 96, -62], [-66, -94, -104, -94, -106, -16]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); }
      g.restore();
    } else if (cop) {
      g.fillStyle = 'rgba(40,16,10,0.28)'; g.beginPath(); g.moveTo(-90, -62); g.quadraticCurveTo(0, -34, 90, -62); g.lineTo(90, -84); g.lineTo(-90, -84); g.closePath(); g.fill();
      blob(g, [[-104, -78], [-122, -142], [-64, -178], [0, -186], [64, -178], [122, -142], [104, -78], [0, -96]], 0.55); ink(g, '#25395f', { ts: 0.8 });
      blob(g, [[-104, -92], [0, -112], [104, -92], [102, -64], [0, -84], [-102, -64]], 0.5); ink(g, '#16233f', { ts: 0.7 });
      blob(g, [[-96, -68], [0, -86], [96, -68], [74, -46], [0, -56], [-74, -46]], 0.55); ink(g, '#0f1626', { ts: 0.7 });
      ell(g, 0, -134, 17, 20); ink(g, '#e9c65a', { tx: 0 }); ell(g, 0, -134, 9, 11); ink(g, '#c39a34', { tx: 0 });
    }
  }

  // ------------------------------------------------------------------ clothes shared by the views
  function buttons(g, xs) { for (const [x, y] of xs) { ell(g, x, y, 7, 7); ink(g, '#cdbb92', { tx: 0 }); } }
  function cuff(g, L, W, an, w, far) {
    g.save(); g.translate(W[0], W[1]); g.rotate(an);
    R(g, L.jacket ? -20 : -30, -w / 2 - 3, L.jacket ? 24 : 34, w + 6, 9); ink(g, L.id === 'cop' ? '#1a2747' : far ? L.blue.dd : L.blue.d, { ts: 0.7 });
    if (!L.jacket && L.id === 'old') { pen(g, 'rgba(140,180,255,0.45)', 3); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-25 + i * 8, -w / 2); g.lineTo(-25 + i * 8, w / 2); g.stroke(); } }
    g.restore();
  }

  // ------------------------------------------------------------------ the whole man in side view, facing +x
  // p: { hip: [x, y], lean, near: { foot: [x, y], rot }, far: {...}, hN: { at: [x, y], pose, rot, side }, hF: {...}, head: {...}, front(g, up) }
  // Feet are ankles (the sole 44 below). front() draws a prop between the body and the near arm.
  function manSide(g, L, p) {
    const hip = p.hip, le = p.lean ?? 0.06, ca = Math.cos(le), sa = Math.sin(le);
    const up = (x, y) => [hip[0] + x * ca - y * sa, hip[1] + x * sa + y * ca];
    const leg = (F, far) => {
      const H = [hip[0] + (far ? 8 : -6), hip[1] - 10], q = joint(H, F.foot, BONE.thigh, BONE.shin, -1);
      tube(g, bend(H, q.E, q.W, 0.6), 112, 82, L.boots ? 58 : 64); ink(g, far ? TROD : TRO, { ts: 0.9 });
      if (!L.boots) { pen(g, 'rgba(150,160,185,0.18)', 3); for (const k of [-18, 0, 18]) { g.beginPath(); g.moveTo(H[0] + k, H[1] + 40); g.quadraticCurveTo(q.E[0] + k * 0.7, q.E[1], q.W[0] + k * 0.7, q.W[1] - 26); g.stroke(); } }
      shoe(g, L, q.W[0], q.W[1], F.rot ?? 0, far);
    };
    const arm = (h, far) => {
      const S = up(far ? 16 : -2, -236), q = joint(S, h.at, BONE.upper, BONE.fore, h.side ?? 1);
      tube(g, bend(S, q.E, q.W, 0.6), 76, 62, 50); ink(g, far ? L.blue.d : L.blue.c, { ts: 0.9 });
      const an = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]);
      if (!L.jacket && !far) { g.save(); g.translate(q.E[0], q.E[1]); g.rotate(an * 0.5 + 0.6); ell(g, 0, 0, 19, 27); ink(g, '#7d5a40', { ts: 0.6 }); g.restore(); }             // an elbow patch
      if (h.prop) { g.save(); g.translate(q.W[0], q.W[1]); h.prop(g, an); g.restore(); }
      if (h.pose !== 'none') hand(g, L, q.W[0], q.W[1], h.rot ?? an, h.pose, { far, fl: h.fl });
      cuff(g, L, q.W, an, 50, far);
      return q;
    };
    if (p.hF && !p.hF.over) arm(p.hF, true);
    leg(p.far, true);
    ell(g, hip[0] + 2, hip[1] + 6, 74, 66); ink(g, TRO, { ts: 0.9 });                       // the seat, under the hem
    leg(p.near, false);
    g.save(); g.translate(hip[0], hip[1]); g.rotate(le);
    blob(g, [[-40, -330], [34, -330], [44, -270], [-52, -270]], 0.4); ink(g, SKD, { ts: 0.9 });     // the neck
    const body = [[36, -290], [74, -228], [86, -124], [84, 40, 1], [-80, 40, 1], [-78, -96], [-72, -216], [-32, -290]];
    blob(g, body, 0.6); ink(g, L.blue.c, { ts: 0.9 });
    g.save(); blob(g, body, 0.6); g.clip();
    g.fillStyle = 'rgba(16,30,90,0.18)'; blob(g, [[-92, -310], [-34, -292], [-44, -116], [-30, 52], [-100, 52]], 0.6); g.fill();
    if (L.jacket) {
      g.fillStyle = L.blue.d; g.fillRect(-90, 14, 190, 30);
      pen(g, '#c8d4ea', 4); line(g, [[52, -290], [82, -212], [92, -112], [90, 44]]); g.stroke();
      pen(g, 'rgba(18,40,110,0.55)', 5); g.beginPath(); g.moveTo(42, -58); g.lineTo(60, -6); g.stroke();
      pen(g, 'rgba(18,40,110,0.35)', 4); g.beginPath(); g.moveTo(-76, -186); g.quadraticCurveTo(0, -174, 80, -190); g.stroke();
    } else {
      R(g, -92, 2, 190, 42, 0); ink(g, BLUED, { ts: 0.7 }); pen(g, 'rgba(140,180,255,0.35)', 3); for (let i = 0; i < 17; i++) { g.beginPath(); g.moveTo(-84 + i * 10.5, 4); g.lineTo(-84 + i * 10.5, 38); g.stroke(); }
      pen(g, BLUED, 12); line(g, [[42, -290], [72, -216], [84, -120], [80, 42]]); g.stroke();
      buttons(g, [[64, -222], [76, -172], [81, -122], [81, -72], [79, -22]]);
      R(g, 0, -66, 60, 54, 8); ink(g, '#2a60c9', { ts: 0.7 }); pen(g, 'rgba(18,40,110,0.4)', 4); g.beginPath(); g.moveTo(0, -62); g.lineTo(60, -62); g.stroke();
    }
    g.restore(); g.restore();
    const N = up(6, -312), hd = p.head || {};
    g.save(); g.translate(N[0], N[1]); g.rotate(le * 0.4 + (hd.rot ?? 0)); g.translate(10, -94); headSide(g, L, hd); g.restore();
    g.save(); g.translate(hip[0], hip[1]); g.rotate(le);
    if (L.jacket) { blob(g, [[46, -322], [62, -280], [10, -258], [-52, -274], [-50, -320], [0, -302]], 0.6); ink(g, L.blue.d, { ts: 0.7 }); }
    else { blob(g, [[42, -308], [54, -290], [30, -280], [-38, -288], [-40, -312], [0, -300]], 0.6); ink(g, '#a9bcdc', { ts: 0.7 }); blob(g, [[60, -290], [48, -254], [-42, -268], [-48, -298], [0, -280]], 0.6); ink(g, BLUED, { ts: 0.7 }); }
    g.restore();
    if (p.hF && p.hF.over) arm(p.hF, true);
    if (p.front) p.front(g, up);
    if (p.hN) arm(p.hN, false);
  }

  // ------------------------------------------------------------------ a man (or the officer) from the front, to the knees
  // origin: between the shoulders at the neck's foot; the hem is 330 below. o: { aL, aR: { at: [x, y], pose, rot, side, over }, head: {...}, legs, lift: [left, right] }
  function manFront(g, L, o = {}) {
    const cop = L.id === 'cop', col = cop ? '#25395f' : L.blue.c;
    const arm = (h, k) => {                             // k: -1 the arm on our left, +1 on our right
      const S = [k * 92, 34], q = joint(S, h.at, BONE.upper * 0.98, BONE.fore * 0.98, h.side ?? -k);
      tube(g, bend(S, q.E, q.W, h.k ?? 0.6), 80, 66, 52); ink(g, k < 0 ? col : (cop ? '#213357' : L.blue.o), { ts: 0.9 });
      if (h.k) { const a0 = Math.atan2(S[1] - q.E[1], S[0] - q.E[0]), a1 = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]), m = Math.atan2(Math.sin(a0) + Math.sin(a1), Math.cos(a0) + Math.cos(a1)); pen(g, 'rgba(18,40,110,0.45)', 4); for (const r of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(q.E[0] + Math.cos(m) * 24, q.E[1] + Math.sin(m) * 24); g.lineTo(q.E[0] + Math.cos(m + r) * 4, q.E[1] + Math.sin(m + r) * 4); g.stroke(); } }          // the sleeve creased at the elbow
      const an = Math.atan2(q.W[1] - q.E[1], q.W[0] - q.E[0]);
      if (h.pose !== 'none') hand(g, L, q.W[0], q.W[1], h.rot ?? an, h.pose, { fl: h.fl ?? k, s: h.s });
      cuff(g, L, q.W, an, 52, false);
      return q;
    };
    if (o.legs) for (const k of [-1, 1]) {                                    // standing legs and shoes seen from the front (the ground at +712)
      const fx = k * (o.stance ?? 52), lf = o.lift ? o.lift[k < 0 ? 0 : 1] : 0; g.save(); if (lf) g.translate(0, -lf);        // lift: a foot off the ground, walking toward us
      if (L.id === 'old') { R(g, fx - 25, 640, 50, 40, 8); ink(g, '#5a5064', { ts: 0.6 }); blob(g, [[fx - 34, 672], [fx, 662], [fx + 34, 672], [fx + 38, 704], [fx, 714], [fx - 38, 704]], 0.7); ink(g, '#8a4640', { ts: 0.6 }); pen(g, 'rgba(236,190,150,0.42)', 3); for (const u of [-14, 6]) { g.beginPath(); g.moveTo(fx + u, 672); g.lineTo(fx + u, 710); g.stroke(); } g.beginPath(); g.moveTo(fx - 34, 692); g.lineTo(fx + 34, 692); g.stroke(); blob(g, [[fx - 36, 662], [fx, 654], [fx + 36, 662], [fx + 32, 676], [fx, 680], [fx - 32, 676]], 0.7); ink(g, '#d9ccb6', { ts: 0.6 }); }
      else { blob(g, [[fx - 32, 646], [fx + 32, 646], [fx + 40, 700], [fx, 714], [fx - 40, 700]], 0.6); ink(g, '#26272f', { ts: 0.6 }); }
      tube(g, [[k * 48, 300 + lf], [k * 50, 480], [fx, 656]], 112, 86, 68); ink(g, cop ? '#1b2540' : TRO, { ts: 0.9 }); g.restore();
    }
    for (const [h, k] of [[o.aL, -1], [o.aR, 1]]) if (h && h.under) arm(h, k);
    R(g, -40, -46, 80, 90, 20); ink(g, L.skinD, { ts: 0.9 });
    const body = [[-44, -4], [-104, 14], [-128, 60], [-116, 190], [-114, 336, 1], [114, 336, 1], [116, 190], [128, 60], [104, 14], [44, -4], [0, 8]];
    blob(g, body, 0.55); ink(g, col, { ts: 0.9 });
    g.save(); blob(g, body, 0.55); g.clip();
    g.fillStyle = 'rgba(16,26,80,0.16)'; blob(g, [[60, 0], [140, 20], [140, 340], [84, 340], [96, 180]], 0.6); g.fill();
    if (cop) {
      const vest = [[-92, 0, 1], [-40, 0, 1], [0, 128, 1], [40, 0, 1], [92, 0, 1], [104, 90], [112, 344, 1], [-112, 344, 1], [-104, 90]];                  // the hi-vis vest
      blob(g, vest, 0.4); ink(g, '#d7ee3a', { ts: 0.9 }); g.save(); blob(g, vest, 0.4); g.clip();
      for (const k of [-1, 1]) { g.fillStyle = '#e3e9ee'; g.fillRect(k * 72 - 10, -10, 20, 360); } g.fillRect(-120, 214, 240, 26); pen(g, 'rgba(110,130,10,0.6)', 4); g.beginPath(); g.moveTo(0, 126); g.lineTo(0, 344); g.stroke(); g.restore();
    } else if (L.jacket) {
      g.fillStyle = L.blue.d; g.fillRect(-120, 306, 240, 40); pen(g, '#c8d4ea', 5); g.beginPath(); g.moveTo(0, 6); g.lineTo(0, 340); g.stroke();
      pen(g, 'rgba(18,40,110,0.5)', 5); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 78, 196); g.lineTo(k * 56, 256); g.stroke(); }
      pen(g, 'rgba(18,40,110,0.32)', 4); g.beginPath(); g.moveTo(-124, 92); g.quadraticCurveTo(0, 106, 124, 92); g.stroke();
    } else {
      blob(g, [[-40, -6, 1], [0, 92, 1], [40, -6, 1], [0, -20]], 0.5); ink(g, '#a9bcdc', { ts: 0.8 });                                         // his shirt in the cardigan's V
      pen(g, BLUED, 20); g.beginPath(); g.moveTo(-48, -6); g.lineTo(0, 98); g.lineTo(48, -6); g.stroke(); pen(g, BLUED, 22); g.beginPath(); g.moveTo(2, 94); g.lineTo(2, 340); g.stroke();
      buttons(g, [[2, 120], [2, 174], [2, 228], [2, 282]]);
      R(g, -120, 300, 240, 42, 0); ink(g, BLUED, { ts: 0.7 }); pen(g, 'rgba(140,180,255,0.35)', 3); for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(-112 + i * 10.6, 304); g.lineTo(-112 + i * 10.6, 336); g.stroke(); }
      for (const k of [-1, 1]) { R(g, k * 64 - 28, 226, 56, 52, 8); ink(g, '#2a60c9', { ts: 0.7 }); }
    }
    g.restore();
    for (const [h, k] of [[o.aL, -1], [o.aR, 1]]) if (h && !h.over && !h.under) arm(h, k);
    const hd = o.head || {};
    g.save(); g.translate(hd.x ?? 0, -122 + (hd.y ?? 0)); g.rotate(hd.rot ?? 0); headFront(g, L, hd); g.restore();
    if (L.jacket) { blob(g, [[-52, -24], [-40, 22], [0, 34], [40, 22], [52, -24], [30, 0], [0, 8], [-30, 0]], 0.6); ink(g, L.blue.d, { ts: 0.7 }); }
    else if (cop) { blob(g, [[-50, -20], [-38, 18], [0, 28], [38, 18], [50, -20], [28, 0], [0, 6], [-28, 0]], 0.6); ink(g, '#1a2747', { ts: 0.7 }); }
    if (o.front) o.front(g);
    for (const [h, k] of [[o.aL, -1], [o.aR, 1]]) if (h && h.over) arm(h, k);
  }

  // ------------------------------------------------------------------ the cat: ginger, sitting; origin at its base, about 230 tall
  // o: { look: -1..1 (its head turns to our left / right), pup: [x, y], blink, ear (0 calm .. 1 pricked back), tail (radians), t }
  function cat(g, o = {}) {
    const c = '#f08a2c', cD = '#cf6a18', cH = '#ffe3bd', lk = o.look ?? 0, tl = o.tail ?? 0;
    pen(g, c, 25); line(g, [[62, -22], [112, -6 + tl * 8], [126 + tl * 10, 44], [104 + tl * 26, 86]]); g.stroke(); pen(g, cD, 25); g.setLineDash([12, 22]); g.lineCap = 'butt'; line(g, [[92, -14], [120, 10 + tl * 6], [124 + tl * 14, 54], [104 + tl * 26, 86]]); g.stroke(); g.setLineDash([]); g.lineCap = 'round';
    blob(g, [[-46, 0, 1], [-66, -44], [-52, -112], [-22, -148], [26, -148], [56, -108], [72, -40], [54, 0, 1]], 0.6); ink(g, c, { ts: 0.7 });
    blob(g, [[-24, -120], [22, -120], [28, -50], [0, -20], [-26, -50]], 0.6); ink(g, cH, { ts: 0.7 });
    pen(g, cD, 9); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(62 - i * 2, -52 - i * 24); g.quadraticCurveTo(44, -56 - i * 24, 34, -46 - i * 24); g.stroke(); }
    for (const k of [-1, 1]) { R(g, k * 21 - 15, -34, 30, 36, 13); ink(g, k < 0 ? c : '#ec8526', { ts: 0.7 }); }
    g.save(); g.translate(2 + lk * 12, -170);
    for (const k of [-1, 1]) { blob(g, [[k * 22, -36], [k * (52 + (o.ear ?? 0) * 10), -84 + (o.ear ?? 0) * 16, 1], [k * 62, -20]], 0.3); ink(g, c, { ts: 0.7 }); blob(g, [[k * 34, -40], [k * (51 + (o.ear ?? 0) * 8), -70 + (o.ear ?? 0) * 12, 1], [k * 55, -28]], 0.3); ink(g, '#f7b58c', { tx: 0 }); }
    ell(g, 0, 0, 66, 54); ink(g, c, { ts: 0.7 });
    pen(g, cD, 8); for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(k * 15 + lk * 10, -52 + Math.abs(k) * 4); g.lineTo(k * 12 + lk * 12, -32); g.stroke(); }
    ell(g, lk * 22, 24, 34, 24); ink(g, cH, { ts: 0.7 });
    for (const k of [-1, 1]) {
      const ex = k * 27 + lk * 22, bl = o.blink ?? 0;
      if (bl > 0.8) { pen(g, '#4a2a18', 5); g.beginPath(); g.moveTo(ex - 12, -4); g.quadraticCurveTo(ex, 4, ex + 12, -4); g.stroke(); }
      else { ell(g, ex, -4, 14, 14 * (1 - bl)); g.fillStyle = '#d9ea6a'; g.fill(); ell(g, ex + (o.pup?.[0] ?? lk * 4), -4 + (o.pup?.[1] ?? 0), 5.6, 11.5 * (1 - bl)); g.fillStyle = '#17131c'; g.fill(); }
    }
    blob(g, [[lk * 24 - 7, 12], [lk * 24 + 7, 12], [lk * 24, 20]], 0.4); ink(g, '#c0505a', { tx: 0 });
    pen(g, '#7a3c1c', 3.5); g.beginPath(); g.moveTo(lk * 24, 20); g.lineTo(lk * 24, 27); g.moveTo(lk * 24 - 10, 32); g.quadraticCurveTo(lk * 24 - 2, 34, lk * 24, 27); g.quadraticCurveTo(lk * 24 + 2, 34, lk * 24 + 10, 32); g.stroke();
    pen(g, 'rgba(255,250,240,0.85)', 2.6); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(lk * 24 + k * 22, 20 + i * 6); g.lineTo(lk * 24 + k * 66, 12 + i * 11); g.stroke(); }
    g.restore();
  }

  window.P = { HEADS, LOOK, BONE, shoe, hand, handBack, headSide, headFront, manSide, manFront, cat, COL: { SK, SKD, BLUE, BLUED, GREY, GREYD, GREYH, TRO, TROD } };
})();
