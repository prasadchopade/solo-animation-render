// film/people.js: the cast of reel 68, cut paper, seen from the front (a little turn allowed).
// draw(g, who, x, y, s, pose): x, y = the base of the neck on the canvas; s = scale (1: the head is 120 px wide).
// Sides are the SCREEN's: L = screen left. The uncle faces us, so HIS right is the screen's LEFT: his flat mouth corner,
// his weak arm and the glass that slips are all L. Pure functions of their arguments: no state between frames.
(() => {
  const P = window.PAPER, { clamp, lerp } = C;
  const TAU = Math.PI * 2;

  // ---------------------------------------------------------------- the cast (colours: no saffron with green;
  // skins within one natural range and never ordered fair to dark across a line-up)
  const CAST = {
    uncle:   { skin: '#a8714c', hair: 'bald', hairC: '#2b2624', grey: '#8d8780', tache: 'big', build: 1.28, belly: 1.22,
               cloth: '#f1e7d3', vest: '#2f4f9e', vestTrim: '#e2c46a', seed: 11 },
    grandpa: { skin: '#b5825e', hair: 'white', hairC: '#eeebe6', tache: 'white', build: 1.0, belly: 1.0,
               cloth: '#8fb4d8', shawl: '#b9b4ad', seed: 23 },
    mum:     { skin: '#aa7453', hair: 'tied', hairC: '#231c1b', grey: '#6f6763', build: 1.0, belly: 1.06,
               sari: '#c0275f', sariTrim: '#e8c25a', blouse: '#8e1c49', seed: 31 },
    cousin:  { skin: '#bf8c69', hair: 'braid', hairC: '#1f1817', build: 0.88, belly: 0.92,
               sari: '#9a83d6', sariTrim: '#f2d98a', blouse: '#7b62bd', seed: 47 },
    bride:   { skin: '#b37b58', hair: 'veil', hairC: '#1d1615', build: 0.9, belly: 0.92,
               sari: '#b8202a', sariTrim: '#e9c25e', blouse: '#8f1620', veil: '#cf2b35', seed: 53 },
    groom:   { skin: '#9c6747', hair: 'neat', hairC: '#1e1918', build: 1.02, belly: 0.98,
               cloth: '#efe3cb', coatTrim: '#d9b866', stole: '#e7a6b2', seed: 61 },
    aunty:   { skin: '#a46e4e', hair: 'tied', hairC: '#262020', build: 1.04, belly: 1.08,
               sari: '#4f68bd', sariTrim: '#e7c768', blouse: '#3b4f99', seed: 71 },
    aunty2:  { skin: '#b07b5a', hair: 'tied', hairC: '#2a2221', grey: '#77706b', build: 1.1, belly: 1.14,
               sari: '#e3a3b8', sariTrim: '#cfa24a', blouse: '#c97b95', seed: 79 },
    waiter:  { skin: '#a5734f', hair: 'neat', hairC: '#1f1a19', build: 0.96, belly: 0.95,
               cloth: '#f4f1ea', tie: '#1a1a1f', seed: 83 },
    boy1:    { skin: '#ad7754', hair: 'neat', hairC: '#1d1817', build: 0.95, belly: 0.94, cloth: '#2a2b33', pants: '#3a3f4c', seed: 89 },
    boy2:    { skin: '#b9845f', hair: 'neat', hairC: '#231d1b', build: 0.95, belly: 0.94, cloth: '#8a8f99', pants: '#2f3e5e', seed: 97 },
    partner: { skin: '#a06c4b', hair: 'neat', hairC: '#1f1a19', build: 0.96, belly: 0.94, cloth: '#5a4a8c', seed: 101 },
    thief:   { skin: '#aa7453', hair: 'cap', hairC: '#231d1b', cap: '#7a1f2b', build: 0.95, belly: 0.95, cloth: '#7f8a96',
               mole: true, stubble: true, seed: 109 },
  };

  const shade = (hex, k) => {          // k < 0 darker, k > 0 lighter
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return `rgb(${f(r)},${f(gg)},${f(b)})`;
  };

  // ---------------------------------------------------------------- arm: shoulder → elbow → hand (2-bone IK, smooth sleeve)
  function ik(sx, sy, hx, hy, L1, L2, out) {          // out: +1 elbow bends to the screen right of the line, -1 left
    let dx = hx - sx, dy = hy - sy; let d = Math.hypot(dx, dy);
    const maxd = (L1 + L2) * 0.999; if (d > maxd) { hx = sx + dx / d * maxd; hy = sy + dy / d * maxd; dx = hx - sx; dy = hy - sy; d = maxd; }
    const a = Math.atan2(dy, dx), cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const ang = a - out * Math.acos(cosA);
    return { ex: sx + Math.cos(ang) * L1, ey: sy + Math.sin(ang) * L1, hx, hy };
  }

  // a hand at (x, y) pointing along angle a (radians; 0 = to the screen right), in arm units
  function hand(g, who, x, y, a, poseName = 'fist', o = {}) {
    const skin = who.skin, sd = (o.seed || who.seed) * 3 + 1;
    g.save(); g.translate(x, y); g.rotate(a);
    const S = o.size || 1; g.scale(S, S);
    const mirror = o.mirror ? -1 : 1;                    // thumb on the other side
    g.scale(1, mirror);
    if (poseName === 'open' || poseName === 'wave' || poseName === 'flat') {
      // palm and four fingers fanned a little
      const fan = poseName === 'wave' ? 0.22 : poseName === 'flat' ? 0.05 : 0.12;
      for (let i = 0; i < 4; i++) {
        const fa = (i - 1.5) * fan, L = [30, 34, 33, 27][i];
        const bx = 16, by = (i - 1.5) * 9.5;
        P.limb(g, bx, by, bx + Math.cos(fa) * L, by + Math.sin(fa) * L, 5.6, 4.8, sd + i, 0.04); P.paint(g, skin, { lift: 1.5, edge: 0.3 });
      }
      P.blob(g, 6, 0, 22, 21, 0, sd, 0.04); P.paint(g, skin, { lift: 2, edge: 0.3 });
      P.limb(g, -2, 14, 16, 30, 6.2, 5.2, sd + 9, 0.04); P.paint(g, skin, { lift: 1.5, edge: 0.3 });     // thumb
    } else if (poseName === 'thumb') {
      // a thumbs-up seen from the front, upright on the screen whatever the forearm does: curled fingers stacked
      // toward us, the thumb straight up
      g.scale(1, mirror); g.rotate(-a + (o.tilt || 0));
      P.blob(g, 0, 4, 22, 24, 0, sd, 0.04); P.paint(g, skin, { lift: 2, edge: 0.3 });
      for (let i = 0; i < 4; i++) { P.blob(g, -6 + 4, -8 + i * 10.5, 17, 6.4, 0, sd + i, 0.05); P.paint(g, shade(skin, -0.05), { lift: 1.2, edge: 0.3 }); }
      P.limb(g, 8, -14, 12, -48, 7.4, 6.6, sd + 9, 0.04); P.paint(g, skin, { lift: 2.4, edge: 0.45 });   // the thumb, up
      g.strokeStyle = shade(skin, -0.3); g.lineWidth = 1.6; g.beginPath(); g.moveTo(9, -40); g.lineTo(15, -40); g.stroke();
    } else if (poseName === 'point') {
      P.blob(g, 6, 2, 21, 19, 0, sd, 0.04); P.paint(g, skin, { lift: 2, edge: 0.3 });
      P.limb(g, 16, -10, 50, -12, 5.6, 4.8, sd + 1, 0.04); P.paint(g, skin, { lift: 1.5, edge: 0.3 });
      for (let i = 1; i < 4; i++) { P.blob(g, 22, -6 + i * 8, 7, 5, 0, sd + i, 0.05); P.paint(g, shade(skin, -0.05), { lift: 1, edge: 0.2 }); }
      P.limb(g, 0, 12, 14, 20, 6, 5, sd + 9, 0.04); P.paint(g, skin, { lift: 1.5, edge: 0.3 });
    } else if (poseName === 'slack') {
      // fingers falling open: the grip has gone (o.k 0 = holding, 1 = open)
      const k = o.k ?? 1;
      for (let i = 0; i < 4; i++) {
        const fa = lerp(1.3, 0.25, k) + (i - 1.5) * 0.08, L = [24, 27, 26, 21][i];
        const bx = 18, by = (i - 1.5) * 8.5;
        P.limb(g, bx, by, bx + Math.cos(fa) * L, by + Math.sin(fa) * L, 5.4, 4.6, sd + i, 0.04); P.paint(g, skin, { lift: 1.4, edge: 0.3 });
      }
      P.blob(g, 6, 0, 21, 20, 0, sd, 0.04); P.paint(g, skin, { lift: 2, edge: 0.3 });
      P.limb(g, -2, 12, lerp(18, 8, k), lerp(22, 30, k), 6, 5, sd + 9, 0.04); P.paint(g, skin, { lift: 1.4, edge: 0.3 });
    } else {                                              // fist / hold: knuckles toward a, the thumb wrapped over
      P.blob(g, 8, 0, 22, 20, 0, sd, 0.04); P.paint(g, skin, { lift: 2, edge: 0.3 });
      for (let i = 0; i < 4; i++) { P.blob(g, 24, -12 + i * 8.2, 7.4, 5.4, 0, sd + i, 0.05); P.paint(g, shade(skin, -0.04), { lift: 1, edge: 0.22 }); }
      P.limb(g, 0, -14, 22, -16, 6.4, 5.6, sd + 9, 0.04); P.paint(g, skin, { lift: 1.6, edge: 0.35 });
    }
    g.restore();
  }

  // ---------------------------------------------------------------- the face
  // f: { eyes 0..1 (L, R overrides eyesL, eyesR), lookX, lookY, browL, browR (-1..1, up), mouthL, mouthR (-1..1, the
  //      corners' lift), open 0..1, teeth (bool), cheekL, cheekR (0..1), tears 0..1, turn -1..1 }
  function face(g, who, f, t) {
    const sk = who.skin, dark = shade(sk, -0.28), turn = f.turn || 0, ox = turn * 14;
    // cheeks (raised by a smile; the droop side stays down)
    for (const side of [-1, 1]) {
      const c = side < 0 ? (f.cheekL ?? 0) : (f.cheekR ?? 0);
      P.blob(g, ox + side * 34, 20 - 7 * c, 15 + 4 * c, 10 + 2 * c, 0, who.seed + side + 5, 0.05);
      P.paint(g, 'rgba(214, 96, 92, 0.30)', { shadow: false, tex: 0, edge: 0 });
    }
    // eyes: white, iris, pupil, a light; lids close from the top; a smile pushes the lower lid up (a crinkle)
    for (const side of [-1, 1]) {
      const open = clamp(side < 0 ? (f.eyesL ?? f.eyes ?? 1) : (f.eyesR ?? f.eyes ?? 1));
      const crink = clamp(side < 0 ? (f.cheekL ?? 0) : (f.cheekR ?? 0));
      const ex = ox + side * 23 + (side * turn > 0 ? -2 : 0), ey = -8;
      const rx = 12.5 * (1 - 0.12 * Math.abs(turn) * (side * turn < 0 ? 1 : 0)), ry = 9.5;
      g.save();
      P.blob(g, ex, ey, rx, ry, 0, who.seed + side, 0.03); g.save(); g.clip();
      g.fillStyle = '#fbf6ec'; g.fillRect(ex - 20, ey - 20, 40, 40);
      const ix = ex + (f.lookX || 0) * 4.5, iy = ey + (f.lookY || 0) * 3.5;
      g.fillStyle = '#3a2a22'; g.beginPath(); g.arc(ix, iy, 7.2, 0, TAU); g.fill();
      g.fillStyle = '#120d0c'; g.beginPath(); g.arc(ix, iy, 3.9, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(ix - 2.4, iy - 2.6, 2.1, 0, TAU); g.fill();
      // the upper lid comes down as the eye closes
      const lid = lerp(ry + 2, -ry - 3, open);
      g.fillStyle = sk; g.beginPath(); g.moveTo(ex - 20, ey - 22); g.lineTo(ex + 20, ey - 22); g.lineTo(ex + 20, ey + lid - 6);
      g.quadraticCurveTo(ex, ey + lid + 4, ex - 20, ey + lid - 6); g.closePath(); g.fill();
      // the lower lid rises with a real smile
      const low = lerp(ry + 4, ry * 0.15, crink * 0.75);
      g.beginPath(); g.moveTo(ex - 20, ey + 22); g.lineTo(ex + 20, ey + 22); g.lineTo(ex + 20, ey + low + 3);
      g.quadraticCurveTo(ex, ey + low - 5, ex - 20, ey + low + 3); g.closePath(); g.fill();
      g.restore();
      // the lid line
      g.strokeStyle = dark; g.lineWidth = 2.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(ex - rx, ey + Math.max(-ry, lid - 4) * 0.4); g.quadraticCurveTo(ex, ey + Math.max(-ry - 4, lid - 6), ex + rx, ey + Math.max(-ry, lid - 4) * 0.4); g.stroke();
      if (crink > 0.25) {                                   // smile crinkles at the outer corner
        g.lineWidth = 1.6; g.strokeStyle = shade(sk, -0.2);
        for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(ex + side * (rx + 2), ey + 2 + k * 5); g.lineTo(ex + side * (rx + 9), ey - 1 + k * 8); g.stroke(); }
      }
      g.restore();
      // tears
      if ((f.tears || 0) > 0.02) {
        const k = f.tears;
        g.fillStyle = `rgba(200, 232, 255, ${0.85 * k})`;
        P.blob(g, ex + side * 4, ey + 16 + 10 * k, 3.4, 5 + 3 * k, 0, who.seed + 40 + side, 0.05); g.fill();
        g.strokeStyle = `rgba(220, 240, 255, ${0.7 * k})`; g.lineWidth = 2;
        g.beginPath(); g.moveTo(ex + side * 4, ey + 9); g.lineTo(ex + side * 4, ey + 14 + 10 * k); g.stroke();
      }
    }
    // brows
    for (const side of [-1, 1]) {
      const lift = side < 0 ? (f.browL ?? f.brows ?? 0) : (f.browR ?? f.brows ?? 0);
      const bx = ox + side * 23, by = -29 - 6 * lift;
      const thick = who.tache === 'big' ? 7.5 : who.tache === 'white' ? 6.5 : 5.2;
      const col = who.tache === 'white' ? '#f2efe9' : (who.hairC || '#221c1b');
      P.strip(g, [[bx - side * 13, by + 3 + side * 0], [bx, by - 2 - 2 * lift], [bx + side * 13, by + 2 - 3 * lift * 0.5]], thick, who.seed + side + 20, 0.12, 0);
      P.paint(g, col, { lift: 1, edge: 0.15, tex: 0.3 });
    }
    // nose
    P.blob(g, ox + 2, 10, 9, 13, 0.1, who.seed + 7, 0.05); P.paint(g, shade(sk, -0.1), { lift: 1.2, edge: 0.3 });
    P.blob(g, ox - 3, 13, 5, 6, 0, who.seed + 8, 0.05); P.paint(g, shade(sk, 0.08), { shadow: false, tex: 0, edge: 0 });
    // the mouth: two corners that lift on their own (mouthL, mouthR: screen sides)
    const mL = f.mouthL ?? 0, mR = f.mouthR ?? 0, op = clamp(f.open || 0);
    const w = 23 + 4 * Math.max(0, (mL + mR) / 2), my = 36;
    const lx = ox - w - 2 * Math.max(0, mL), rx = ox + w + 2 * Math.max(0, mR);
    const ly = my - 10 * mL, ry = my - 10 * mR;
    const top = my - 2 - 3 * Math.max(0, (mL + mR) / 2), bot = my + 6 + 14 * op + 6 * Math.max(0, (mL + mR) / 2) * (0.4 + op);
    // smile lines: deep on a lifted side, absent on a flat one
    for (const [side, m] of [[-1, mL], [1, mR]]) {
      if (m > 0.2) {
        g.strokeStyle = shade(sk, -0.18); g.lineWidth = 2.2; g.lineCap = 'round';
        const cx = side < 0 ? lx : rx, cy = side < 0 ? ly : ry;
        g.beginPath(); g.moveTo(ox + side * 15, 18); g.quadraticCurveTo(ox + side * 30, 24, cx + side * 6, cy + 2); g.stroke();
      }
    }
    // the lower lip sags on a side whose corner is flat or down
    const sagL = clamp(-mL) * 4 + (mL < 0.2 ? 3 : 0), sagR = clamp(-mR) * 4 + (mR < 0.2 ? 3 : 0);
    const M = new Path2D();
    M.moveTo(lx, ly);
    M.bezierCurveTo(lerp(lx, ox, 0.5), top + (ly - my) * 0.3, lerp(ox, rx, 0.5), top + (ry - my) * 0.3, rx, ry);
    M.bezierCurveTo(lerp(ox, rx, 0.55), bot + sagR, lerp(lx, ox, 0.45), bot + sagL, lx, ly);
    M.closePath();
    if (op > 0.05 || f.teeth) {
      g.fillStyle = '#4b1f22'; g.fill(M);
      g.save(); g.clip(M);
      if (f.teeth !== false) {                              // the upper teeth follow the top lip
        const T = new Path2D(); T.moveTo(lx - 2, ly - 2);
        T.bezierCurveTo(lerp(lx, ox, 0.5), top - 4 + (ly - my) * 0.3, lerp(ox, rx, 0.5), top - 4 + (ry - my) * 0.3, rx + 2, ry - 2);
        T.lineTo(rx + 2, ry + 7); T.bezierCurveTo(lerp(ox, rx, 0.5), top + 9 + (ry - my) * 0.3, lerp(lx, ox, 0.5), top + 9 + (ly - my) * 0.3, lx - 2, ly + 7);
        T.closePath(); g.fillStyle = '#fbf7ef'; g.fill(T);
      }
      g.fillStyle = '#b8474f'; g.beginPath(); g.ellipse(ox + (mR - mL) * 4, bot - 1, (rx - lx) * 0.26, 5 + 5 * op, 0, 0, TAU); g.fill();
      g.restore();
      g.strokeStyle = shade(sk, -0.42); g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(M);
    } else {
      g.strokeStyle = shade(sk, -0.45); g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(lx, ly); g.bezierCurveTo(lerp(lx, ox, 0.5), top + 4 + (ly - my) * 0.2, lerp(ox, rx, 0.5), top + 4 + (ry - my) * 0.2, rx, ry); g.stroke();
    }
    // moustaches follow the corners (the droop side hangs lower)
    if (who.tache) {                                         // a full moustache, two lobes that follow their own corner
      const col = who.tache === 'white' ? '#f1eee8' : '#2a2422';
      const th = who.tache === 'big' ? 17 : 14;
      for (const [side, cx, cy] of [[-1, lx, ly], [1, rx, ry]]) {
        const tip = [cx + side * 7, cy + 2], mid = [lerp(ox, cx, 0.55), top - 9 + (cy - my) * 0.35], root = [ox + side * 2, top - 12];
        g.beginPath(); g.moveTo(root[0], root[1] - th * 0.55);
        g.quadraticCurveTo(mid[0], mid[1] - th * 0.75, tip[0], tip[1] - th * 0.2);
        g.quadraticCurveTo(tip[0] + side * 2, tip[1] + 3, tip[0] - side * 4, tip[1] + 2);
        g.quadraticCurveTo(mid[0], mid[1] + th * 0.35, root[0], root[1] + th * 0.35);
        g.closePath(); P.paint(g, col, { lift: 1.6, edge: 0.25, tex: 0.4 });
        if (who.tache === 'big') {                           // grey in it
          g.strokeStyle = 'rgba(170,162,156,0.6)'; g.lineWidth = 2;
          for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(lerp(root[0], tip[0], 0.2 + k * 0.22), lerp(root[1], tip[1], 0.2 + k * 0.22) - 6); g.lineTo(lerp(root[0], tip[0], 0.3 + k * 0.22), lerp(root[1], tip[1], 0.3 + k * 0.22) + 1); g.stroke(); }
        }
      }
    }
    if (who.stubble) {
      g.fillStyle = 'rgba(40, 30, 28, 0.16)'; P.blob(g, ox, 44, 46, 26, 0, who.seed + 50, 0.05); g.fill();
    }
    if (who.mole) {                                          // the season's thief: his LEFT cheek = the screen's right
      g.fillStyle = '#2a1a16'; g.beginPath(); g.arc(ox + 33, 20, 3.6, 0, TAU); g.fill();
    }
  }

  // ---------------------------------------------------------------- hair (behind and in front of the head)
  function hairBack(g, who) {
    const h = who.hair, c = who.hairC;
    if (h === 'tied') { P.blob(g, 0, -86, 66, 70, 0, who.seed + 60, 0.04); P.paint(g, c, { lift: 2, edge: 0.2 }); P.blob(g, 52, -60, 18, 16, 0, who.seed + 61, 0.06); P.paint(g, c, { lift: 2, edge: 0.2 }); }
    if (h === 'braid') { P.blob(g, 0, -86, 66, 72, 0, who.seed + 60, 0.04); P.paint(g, c, { lift: 2, edge: 0.2 }); }
    if (h === 'veil') {                                      // the dupatta over her head and down her shoulders
      P.blob(g, 0, -70, 86, 96, 0, who.seed + 62, 0.05); P.paint(g, who.veil, { lift: 3, edge: 0.4, seed: 5 });
    }
  }
  function hairFront(g, who, t) {
    const h = who.hair, c = who.hairC;
    if (h === 'bald') {
      // a shiny crown; a band of dark-and-grey hair hugging the head from the temple to behind the ear
      g.fillStyle = 'rgba(255, 238, 214, 0.22)'; P.blob(g, -16, -128, 22, 12, -0.3, who.seed + 63, 0.05); g.fill();
      for (const side of [-1, 1]) {
        g.beginPath(); g.moveTo(side * 47, -122); g.quadraticCurveTo(side * 66, -110, side * 66, -80);
        g.quadraticCurveTo(side * 66, -60, side * 60, -52); g.quadraticCurveTo(side * 54, -74, side * 50, -92); g.quadraticCurveTo(side * 48, -108, side * 44, -118); g.closePath();
        P.paint(g, c, { lift: 1.2, edge: 0.15 });
        g.strokeStyle = who.grey; g.lineWidth = 2.2; g.lineCap = 'round';
        for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(side * (52 + k * 4), -112 + k * 12); g.lineTo(side * (58 + k * 3), -100 + k * 12); g.stroke(); }
      }
    } else if (h === 'white') {
      // swept-back white hair with a wavy hairline and side volume (never a smooth dome: a white crown reads as a cap)
      g.beginPath(); g.moveTo(-63, -86); g.quadraticCurveTo(-70, -128, -44, -148);
      for (let i = 0; i <= 6; i++) { const x = lerp(-44, 44, i / 6), y = -150 - 10 * Math.sin((i / 6) * Math.PI) + (i % 2 ? 7 : -2); g.lineTo(x, y); }
      g.quadraticCurveTo(70, -128, 63, -86); g.quadraticCurveTo(58, -114, 40, -122);
      for (let i = 0; i <= 5; i++) { const x = lerp(40, -40, i / 5), y = -128 + (i % 2 ? 6 : -3); g.lineTo(x, y); }
      g.quadraticCurveTo(-58, -114, -63, -86); g.closePath(); P.paint(g, c, { lift: 2, edge: 0.3 });
      g.strokeStyle = 'rgba(150, 145, 140, 0.55)'; g.lineWidth = 2; g.lineCap = 'round';
      for (let i = 0; i < 6; i++) { const x = -40 + i * 16; g.beginPath(); g.moveTo(x, -132); g.quadraticCurveTo(x + 6, -144, x + 2, -152); g.stroke(); }
    } else if (h === 'tied' || h === 'braid') {
      // hair parted in the middle, over the top of the head
      g.beginPath(); g.moveTo(-62, -84); g.quadraticCurveTo(-60, -150, 0, -154); g.quadraticCurveTo(60, -150, 62, -84);
      g.quadraticCurveTo(46, -126, 4, -128); g.lineTo(-4, -128); g.quadraticCurveTo(-46, -126, -62, -84); g.closePath();
      P.paint(g, c, { lift: 2, edge: 0.2 });
      if (who.grey) { g.strokeStyle = who.grey; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, -150); g.quadraticCurveTo(-30, -140, -50, -112); g.stroke(); }
      if (h === 'braid') {                                  // a braid over her shoulder (the screen's left)
        const pts = []; for (let i = 0; i <= 8; i++) pts.push([-58 + Math.sin(i * 0.9) * 3 - i * 2, -70 + i * 26]);
        P.strip(g, pts, 22, who.seed + 67, 0.1, 0.4); P.paint(g, c, { lift: 3, edge: 0.3 });
        for (let i = 1; i < 8; i++) { g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; g.beginPath(); g.moveTo(pts[i][0] - 9, pts[i][1] - 6); g.lineTo(pts[i][0] + 8, pts[i][1] + 4); g.stroke(); }
      }
    } else if (h === 'veil') {
      g.beginPath(); g.moveTo(-60, -86); g.quadraticCurveTo(-58, -148, 0, -152); g.quadraticCurveTo(58, -148, 60, -86);
      g.quadraticCurveTo(44, -124, 0, -126); g.quadraticCurveTo(-44, -124, -60, -86); g.closePath(); P.paint(g, c, { lift: 2, edge: 0.2 });
      // the veil's gold edge framing the face
      g.strokeStyle = who.sariTrim; g.lineWidth = 7; g.beginPath(); g.moveTo(-74, -20); g.quadraticCurveTo(-70, -166, 0, -170); g.quadraticCurveTo(70, -166, 74, -20); g.stroke();
    } else if (h === 'neat') {
      g.beginPath(); g.moveTo(-61, -88); g.quadraticCurveTo(-62, -150, 0, -156); g.quadraticCurveTo(62, -150, 61, -88);
      g.quadraticCurveTo(52, -128, 16, -132); g.quadraticCurveTo(-30, -136, -61, -88); g.closePath(); P.paint(g, c, { lift: 2, edge: 0.2 });
    } else if (h === 'cap') {                                // the maroon cap, its brim always visible
      g.beginPath(); g.moveTo(-64, -104); g.quadraticCurveTo(-60, -166, 0, -168); g.quadraticCurveTo(60, -166, 64, -104); g.closePath();
      P.paint(g, who.cap, { lift: 2, edge: 0.35 });
      P.blob(g, 14, -102, 70, 13, 0.04, who.seed + 68, 0.04); P.paint(g, shade(who.cap, -0.2), { lift: 3, edge: 0.35 });
    }
  }

  // ---------------------------------------------------------------- the body
  function torso(g, who, p) {
    const b = who.build || 1, bel = who.belly || 1, sw = 92 * b, ww = 84 * b * bel;
    const pts = [[-sw * 0.55, 6], [-sw, 30], [-ww * 1.02, 160], [-ww * 0.96, 300], [ww * 0.96, 300], [ww * 1.02, 160], [sw, 30], [sw * 0.55, 6]];
    const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.bezierCurveTo(-sw * 0.85, 6, -sw * 1.02, 14, pts[1][0], pts[1][1]);
      g.bezierCurveTo(-sw * 1.06, 80, -ww * 1.08, 120, pts[2][0], pts[2][1]); g.bezierCurveTo(-ww * 1.02, 220, -ww, 260, pts[3][0], pts[3][1]);
      g.lineTo(pts[4][0], pts[4][1]); g.bezierCurveTo(ww, 260, ww * 1.02, 220, pts[5][0], pts[5][1]);
      g.bezierCurveTo(ww * 1.08, 120, sw * 1.06, 80, pts[6][0], pts[6][1]); g.bezierCurveTo(sw * 1.02, 14, sw * 0.85, 6, pts[7][0], pts[7][1]); g.closePath(); };
    if (who.sari) {
      path(); P.paint(g, who.blouse, { lift: 3, edge: 0.35, seed: who.seed });
      // the sari's pleated front and the pallu over the left shoulder (screen right), with its border
      g.save(); path(); g.clip();
      g.beginPath(); g.moveTo(-ww * 1.2, 150); g.lineTo(ww * 1.2, 120); g.lineTo(ww * 1.2, 320); g.lineTo(-ww * 1.2, 320); g.closePath(); P.paint(g, who.sari, { lift: 2, edge: 0.3, seed: who.seed + 1 });
      g.beginPath(); g.moveTo(sw * 0.2, -4); g.lineTo(sw * 1.1, 10); g.lineTo(-ww * 0.6, 240); g.lineTo(-ww * 1.3, 200); g.closePath(); P.paint(g, who.sari, { lift: 4, edge: 0.4, seed: who.seed + 2 });
      g.strokeStyle = who.sariTrim; g.lineWidth = 9; g.beginPath(); g.moveTo(sw * 1.1, 14); g.lineTo(-ww * 0.6, 246); g.stroke();
      g.lineWidth = 3; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(sw * 0.22, 0); g.lineTo(-ww * 1.28, 204); g.stroke(); g.globalAlpha = 1;
      g.restore();
    } else if (who.vest) {
      path(); P.paint(g, who.cloth, { lift: 3, edge: 0.35, seed: who.seed });
      // the waistcoat: two panels with a V between them, a little trim, buttons
      for (const side of [-1, 1]) {
        g.beginPath(); g.moveTo(side * 14, 26); g.lineTo(side * sw * 0.62, 6); g.bezierCurveTo(side * sw * 0.95, 12, side * sw * 1.04, 60, side * ww * 1.02, 160);
        g.lineTo(side * ww * 0.98, 300); g.lineTo(side * 8, 300); g.lineTo(side * 8, 130); g.closePath();
        P.paint(g, who.vest, { lift: 3, edge: 0.4, seed: who.seed + 3 + side });
        g.strokeStyle = who.vestTrim; g.lineWidth = 3; g.beginPath(); g.moveTo(side * 14, 26); g.lineTo(side * 8, 130); g.lineTo(side * 8, 300); g.stroke();
      }
      for (let i = 0; i < 4; i++) { g.fillStyle = who.vestTrim; g.beginPath(); g.arc(-10, 150 + i * 36, 4.2, 0, TAU); g.fill(); }
      // the kurta's collar in the V
      P.strip(g, [[-20, 8], [0, 14], [20, 8]], 12, who.seed + 9, 0.08); P.paint(g, shade(who.cloth, -0.06), { lift: 1.5, edge: 0.3 });
    } else {
      path(); P.paint(g, who.cloth, { lift: 3, edge: 0.35, seed: who.seed });
      if (who.shawl) {                                      // grandpa's shawl round his shoulders
        g.save(); path(); g.clip();
        g.beginPath(); g.moveTo(-sw * 1.2, 20); g.quadraticCurveTo(0, 90, sw * 1.2, 20); g.lineTo(sw * 1.2, -10); g.lineTo(-sw * 1.2, -10); g.closePath(); P.paint(g, who.shawl, { lift: 3, edge: 0.4, seed: 4 });
        for (const side of [-1, 1]) { g.beginPath(); g.moveTo(side * sw * 0.9, 20); g.lineTo(side * sw * 0.5, 30); g.lineTo(side * ww * 0.55, 300); g.lineTo(side * ww * 1.1, 300); g.closePath(); P.paint(g, who.shawl, { lift: 3, edge: 0.35, seed: 6 }); }
        g.restore();
      }
      if (who.coatTrim) {                                   // the groom's sherwani: a placket, buttons, a stole
        g.strokeStyle = who.coatTrim; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 14); g.lineTo(0, 300); g.stroke();
        for (let i = 0; i < 5; i++) { g.fillStyle = who.coatTrim; g.beginPath(); g.arc(0, 40 + i * 44, 4, 0, TAU); g.fill(); }
        P.strip(g, [[sw * 0.7, 6], [sw * 0.5, 80], [sw * 0.25, 170], [sw * 0.15, 300]], 30, who.seed + 11, 0.12); P.paint(g, who.stole, { lift: 4, edge: 0.4 });
      }
      if (who.tie) {                                        // the waiter's bow tie and jacket edge
        g.fillStyle = who.tie; g.beginPath(); g.moveTo(0, 18); g.lineTo(-18, 8); g.lineTo(-18, 30); g.closePath(); g.moveTo(0, 18); g.lineTo(18, 8); g.lineTo(18, 30); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-6, 30); g.lineTo(-30, 300); g.moveTo(6, 30); g.lineTo(30, 300); g.stroke();
      } else if (!who.vest && !who.sari && !who.coatTrim) {  // a kurta's placket and buttons
        g.strokeStyle = shade(who.cloth, -0.12); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 14); g.lineTo(0, 120); g.stroke();
        for (let i = 0; i < 3; i++) { g.fillStyle = shade(who.cloth, -0.25); g.beginPath(); g.arc(4, 34 + i * 30, 3.2, 0, TAU); g.fill(); }
      }
    }
  }

  // one arm: shoulder at (side * sw, 32); A: { x, y (the hand, body units), pose, out (elbow side), a (hand angle; null:
  // along the forearm), size, mirror, k, hold (a function drawing what the hand holds, in hand space, before the hand) }
  function arm(g, who, side, A) {
    const b = who.build || 1, sw = 90 * b;
    const sx = side * (sw - 6), sy = 34;
    const L1 = 116 * Math.sqrt(b), L2 = 106 * Math.sqrt(b);
    const J = ik(sx, sy, A.x, A.y, L1, L2, A.out ?? side);
    const sleeveC = who.sari ? who.blouse : who.vest ? who.cloth : who.cloth;
    const w0 = 41 * Math.sqrt(b), w1 = who.sari ? 24 : 28;
    // a real elbow, rounded: straight upper arm, a bend, straight forearm
    const cx = J.ex, cy = J.ey;
    if (who.sari) {                                         // a bare arm below a short sleeve
      P.tube2(g, sx, sy, cx, cy, J.hx, J.hy, 30, 23); P.paint(g, who.skin, { lift: 3, edge: 0.35 });
      P.tube2(g, sx, sy, lerp(sx, cx, 0.5), lerp(sy, cy, 0.5), lerp(sx, cx, 0.62), lerp(sy, cy, 0.62), w0 * 0.92, 36); P.paint(g, sleeveC, { lift: 3, edge: 0.35, seed: who.seed });
    } else {
      P.tube2(g, sx, sy, cx, cy, J.hx, J.hy, w0, w1); P.paint(g, sleeveC, { lift: 3, edge: 0.35, seed: who.seed + 5 });
      g.strokeStyle = shade(sleeveC, -0.12); g.lineWidth = 2.4; g.beginPath();                    // the cuff
      const ang = Math.atan2(J.hy - J.ey, J.hx - J.ex), nx = -Math.sin(ang), ny = Math.cos(ang), cxp = lerp(J.ex, J.hx, 0.9), cyp = lerp(J.ey, J.hy, 0.9);
      g.moveTo(cxp + nx * w1 * 0.5, cyp + ny * w1 * 0.5); g.lineTo(cxp - nx * w1 * 0.5, cyp - ny * w1 * 0.5); g.stroke();
    }
    const ha = A.a ?? Math.atan2(J.hy - J.ey, J.hx - J.ex);
    if (A.hold) { g.save(); g.translate(J.hx, J.hy); g.rotate(ha); A.hold(g); g.restore(); }
    hand(g, who, J.hx, J.hy, ha, A.pose || 'fist', { size: A.size || 1.12, mirror: A.mirror ?? (side < 0), k: A.k, seed: who.seed + (side < 0 ? 0 : 7) });
    if (A.holdFront) { g.save(); g.translate(J.hx, J.hy); g.rotate(ha); A.holdFront(g); g.restore(); }
    return J;
  }

  // ---------------------------------------------------------------- the whole person
  // pose: { lean (rad), dx, dy (body shift, px), head: { dx, dy, tilt, nod 0..1 }, face: {...}, L, R (arms, or null to
  //         hang), Lfront, Rfront (draw that arm over the face), soft (0..1: out of focus) }
  function draw(g, who, x, y, s, pose = {}) {
    g.save();
    g.translate(x + (pose.dx || 0) * s, y + (pose.dy || 0) * s); g.scale(s, s); g.rotate(pose.lean || 0);
    if (pose.alpha != null) g.globalAlpha *= pose.alpha;
    const hang = (side) => ({ x: side * (who.build || 1) * 100, y: 250, pose: 'fist', out: side, a: Math.PI / 2 + side * 0.15 });
    const L = pose.L === undefined ? hang(-1) : pose.L, R = pose.R === undefined ? hang(1) : pose.R;
    const H = pose.head || {};
    if (pose.legs) {                                         // full figure: two legs under the hem, shoes; a: swing angles
      const lg = pose.legs, hipY = 270, len = 230, pc = who.pants || '#efe8da', sh = '#2b2422';
      for (const [side, a] of [[-1, lg.aL || 0], [1, lg.aR || 0]]) {
        const hx = side * 34 * (who.build || 1), kx = hx + Math.sin(a) * len * 0.5, ky = hipY + Math.cos(a) * len * 0.5;
        const fx = kx + Math.sin(a * (lg.knee ?? 0.6)) * len * 0.5, fy = ky + Math.cos(a * (lg.knee ?? 0.6)) * len * 0.5;
        P.tube2(g, hx, hipY, kx, ky, fx, fy, 44, 36); P.paint(g, pc, { lift: 3, edge: 0.3 });
        P.blob(g, fx + side * 8 - 6, fy + 10, 30, 13, 0, who.seed + 90 + side, 0.05); P.paint(g, sh, { lift: 3, edge: 0.3 });
      }
    }
    // the neck goes behind the collar
    P.tube(g, 0, 18, 0, 4, (H.dx || 0) * 0.4, -14 + (H.dy || 0) * 0.3, 46, 44); P.paint(g, shade(who.skin, -0.08), { lift: 1.5, edge: 0.2 });
    torso(g, who, pose);
    if (L && !pose.Lfront) arm(g, who, -1, L);
    if (R && !pose.Rfront) arm(g, who, 1, R);
    g.save();
    const nod = H.nod || 0;
    g.translate((H.dx || 0), (H.dy || 0) + 26 * nod + 12); g.rotate((H.tilt || 0) + 0.18 * nod);   // (+12: a short neck)
    hairBack(g, who);                                       // moves with the head
    g.translate(0, -82); g.scale(1, 1 - 0.07 * nod);
    // ears, then the head
    for (const side of [-1, 1]) { P.blob(g, side * 59, 2, 9, 15, 0, who.seed + 70 + side, 0.06); P.paint(g, shade(who.skin, -0.06), { lift: 1.5, edge: 0.3 }); }
    const jaw = who.build > 1.15 ? 1.08 : 1;
    P.blob(g, 0, 0, 60 * jaw, 70, 0, who.seed + 72, 0.035); P.paint(g, who.skin, { lift: 3, edge: 0.4, seed: who.seed + 3 });
    if (who.build > 1.15) { P.blob(g, 0, 50, 46, 22, 0, who.seed + 74, 0.04); P.paint(g, shade(who.skin, -0.04), { shadow: false, edge: 0, tex: 0.3 }); }   // a double chin
    g.translate(0, 0);
    face(g, who, { ...(pose.face || {}), eyes: (pose.face?.eyes ?? 1) * (1 - 0.85 * nod) }, 0);
    g.translate(0, 82);
    hairFront(g, who);
    g.restore();
    if (L && pose.Lfront) arm(g, who, -1, L);
    if (R && pose.Rfront) arm(g, who, 1, R);
    g.restore();
  }

  window.PEOPLE = { CAST, draw, hand, face, shade };
})();
