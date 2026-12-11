// draw.js — reel 78's own drawings: the game-show stage, its doors, the chance light, the goat, the host, your hand,
// the car, the 1990 letters and the magazine page. Every function is a pure function of its arguments (seek(t) contract):
// no state kept between frames, seeded noise only. Coordinates are the stage's 1080 × 1920 frame at camera scale 1.
(() => {
  const C = window.C, K = window.KIT;
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2;

  // ------------------------------------------------------------------ palette: a night game show, bold and warm
  const P = {
    wallTop: '#170733', wallBot: '#2b0e57', wall2: '#3a1470',
    floor: '#12062a', floorHi: '#3b1a74',
    gold: '#ffc63a', goldD: '#c98a12', goldL: '#ffe7a0', bulb: '#fff6cf',
    door: '#e3263f', doorD: '#a8122b', doorL: '#ff5a6e', doorPanel: '#c91a35',
    num: '#ffffff', ink: '#160a2b',
    pink: '#ff3d8b', cyan: '#3fe3ff', light: '#ffd76a', lightHi: '#fff8dc',
    goat: '#f4efe4', goatSh: '#d8cfbe', goatDk: '#a89c87', horn: '#c9a36b', hornD: '#8f6b3a', goatEye: '#f2b233', muzzle: '#d9b8b0',
    skin: '#b97a50', skinSh: '#985c37', skinL: '#d39a70', hair: '#1a1012',
    jacket: '#6b2bd9', jacketD: '#4b1aa3', jacketL: '#8d55f0', shirt: '#f6f3ee', tie: '#14101c', trouser: '#221338', shoe: '#0e0a14',
    you: '#a66a45', youSh: '#87512f', cuff: '#2f6fd6', cuffD: '#1f4fa3',
    car: '#18c3b8', carD: '#0e8c84', carL: '#7ff0e6', chrome: '#e9eef2', bow: '#ff2f5d',
    paper: '#f4eedf', paperD: '#d9cfb8', paperInk: '#1d1a17', airRed: '#d8343f', airBlue: '#2a59c9',
  };

  const rr = K.rrect;
  const ease = { inOut: C.ease.inOut, out: C.ease.out };
  // minimum-jerk 0 → 1 (Flash & Hogan): the profile of a reaching hand
  const mj = (x) => { x = clamp(x); return x * x * x * (10 - 15 * x + 6 * x * x); };
  // a value keyed at times: keys [[t, v], ...], minimum-jerk between keys (pure function of t)
  function key(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1] = keys[i], [t0, v0] = keys[i - 1];
      if (t <= t1) return lerp(v0, v1, mj((t - t0) / Math.max(1e-6, t1 - t0)));
    }
    return keys[keys.length - 1][1];
  }
  // overshoot-and-settle 0 → 1 (a door slam, a pop): a damped spring released at t0
  const settle = (t, t0, dur = 0.5, over = 0.12) => {
    const u = (t - t0) / dur; if (u <= 0) return 0; if (u >= 1.6) return 1;
    return 1 - Math.exp(-5.2 * u) * Math.cos(7.5 * u) * (1 - over * 0) ;
  };

  // ------------------------------------------------------------------ the stage behind the doors
  // o: { t, bulbs (0..1 chase on), beams (0..1), floorY }
  function stageBack(g, o = {}) {
    const t = o.t || 0, fy = o.floorY ?? 1150;
    // wall
    const wg = g.createLinearGradient(0, 0, 0, fy);
    wg.addColorStop(0, P.wallTop); wg.addColorStop(1, P.wallBot);
    g.fillStyle = wg; g.fillRect(-1400, -1400, 1080 + 2800, fy + 1400);
    // tall pleated panels (a curtain wall), dark seams
    g.save(); g.globalAlpha *= 0.5;
    for (let x = -1400; x < 2500; x += 90) {
      const pg = g.createLinearGradient(x, 0, x + 90, 0);
      pg.addColorStop(0, 'rgba(10,3,25,0.55)'); pg.addColorStop(0.45, 'rgba(90,40,160,0.18)'); pg.addColorStop(1, 'rgba(10,3,25,0.55)');
      g.fillStyle = pg; g.fillRect(x, -1400, 90, fy + 1400);
    }
    g.restore();
    // the marquee arch over the doors: a gold band of bulbs
    g.save();
    const AX = o.archX ?? 540, AY = o.archY ?? 930, AR = o.archR ?? 600;
    g.strokeStyle = P.goldD; g.lineWidth = 26; g.beginPath(); g.arc(AX, AY, AR, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.strokeStyle = P.gold; g.lineWidth = 14; g.beginPath(); g.arc(AX, AY, AR, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    const nb = 31;
    for (let i = 0; i < nb; i++) {
      const a = Math.PI * 1.08 + (Math.PI * 0.84) * i / (nb - 1), x = AX + Math.cos(a) * AR, y = AY + Math.sin(a) * AR;
      const on = (o.bulbs ?? 1) * (0.55 + 0.45 * ((Math.floor(t * 6) + i) % 3 === 0 ? 1 : 0.35));
      bulb(g, x, y, 9, on);
    }
    g.restore();
    // floor: glossy, with a faint grid of boards
    const fg = g.createLinearGradient(0, fy, 0, fy + 800);
    fg.addColorStop(0, P.floorHi); fg.addColorStop(0.08, '#24104a'); fg.addColorStop(1, P.floor);
    g.fillStyle = fg; g.fillRect(-1400, fy, 1080 + 2800, 2000);
    g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 2;
    for (let i = -14; i <= 26; i++) { g.beginPath(); g.moveTo(540 + i * 80, fy); g.lineTo(540 + i * 260, fy + 1400); g.stroke(); }
    // spotlight beams from above (additive)
    const bm = o.beams ?? 1;
    if (bm > 0.01) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const [x0, x1, col, ph] of [[-60, 330, P.pink, 0], [1140, 760, P.cyan, 1.7], [540, 540, '#ffe9a8', 3.1]]) {
        const sw = Math.sin(t * 0.6 + ph) * 40;
        const bg = g.createLinearGradient(0, -200, 0, fy);
        bg.addColorStop(0, hexA(col, 0.22 * bm)); bg.addColorStop(1, hexA(col, 0));
        g.fillStyle = bg; g.beginPath();
        g.moveTo(x0 - 30, -200); g.lineTo(x0 + 30, -200); g.lineTo(x1 + sw + 190, fy); g.lineTo(x1 + sw - 190, fy); g.closePath(); g.fill();
      }
      g.restore();
    }
  }
  function bulb(g, x, y, r, on) {
    g.save();
    if (on > 0.05) {
      g.globalCompositeOperation = 'lighter';
      const rg = g.createRadialGradient(x, y, 0, x, y, r * 3.2);
      rg.addColorStop(0, hexA('#fff0b0', 0.55 * on)); rg.addColorStop(1, 'rgba(255,200,80,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r * 3.2, 0, TAU); g.fill();
      g.globalCompositeOperation = 'source-over';
    }
    g.fillStyle = on > 0.5 ? P.bulb : mix('#7a5a20', P.bulb, on);
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ a door
  // (x, y) top-left of the opening, w × h. o: { num, open 0..1 (swing toward us on the left hinge), inside(g, x, y, w, h)
  //   draws what's behind, picked 0..1 (gold chase), glow 0..1 (the chance light inside the frame), bulbs, t, small }
  function door(g, x, y, w, h, o = {}) {
    const t = o.t || 0, open = clamp(o.open || 0), fr = o.small ? Math.max(6, w * 0.07) : Math.max(10, w * 0.075);
    // frame (gold, with a dark inner lip)
    g.save();
    rr(g, x - fr, y - fr, w + fr * 2, h + fr * 1.2, fr * 0.8); g.fillStyle = P.goldD; g.fill();
    rr(g, x - fr * 0.7, y - fr * 0.7, w + fr * 1.4, h + fr * 0.85, fr * 0.6); g.fillStyle = P.gold; g.fill();
    // the opening: dark recess with a spot from above, and what's inside
    g.fillStyle = o.small ? '#3a2a4a' : '#0b0418'; g.fillRect(x, y, w, h);
    if (open > 0.001) {
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      const sg = g.createRadialGradient(x + w * 0.5, y + h * 0.15, 4, x + w * 0.5, y + h * 0.55, h * 0.75);
      sg.addColorStop(0, 'rgba(255,235,190,0.55)'); sg.addColorStop(1, 'rgba(255,235,190,0)');
      g.fillStyle = sg; g.fillRect(x, y, w, h);
      if (o.inside) o.inside(g, x, y, w, h);
      g.restore();
    }
    // the chance light, inside the frame (behind the panel while it's shut it shows as a rim and a glow on the wall)
    if (o.glow > 0.001) glowAt(g, x + w / 2, y + h / 2, w, h, o.glow, t);
    // the panel, swinging toward us on its left hinge
    const th = open * 1.5, cw = Math.cos(th), sw = Math.sin(th);
    const fx = x + w * cw, k = 1 + 0.16 * sw;                       // the free edge comes toward us: taller
    const yT = y - h * (k - 1) * 0.5, yB = y + h + h * (k - 1) * 0.5;
    if (cw > -0.98) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(fx, yT); g.lineTo(fx, yB); g.lineTo(x, y + h); g.closePath();
      const pg = g.createLinearGradient(x, 0, Math.max(x + 1, fx), 0);
      const shade = 1 - 0.45 * sw;
      pg.addColorStop(0, mix(P.doorD, P.door, shade)); pg.addColorStop(1, mix(P.doorD, P.doorL, shade * 0.9));
      g.fillStyle = pg; g.fill();
      // raised panels and the number, mapped onto the swinging panel (affine approximation)
      if (cw > 0.08) {
        g.save();
        g.transform(cw, (yT - y) / w, 0, 1 + (k - 1) * 0.5, x, y);
        g.globalAlpha *= clamp(cw * 3);
        g.strokeStyle = 'rgba(80,0,20,0.55)'; g.lineWidth = Math.max(2, w * 0.018);
        rr(g, w * 0.12, h * 0.08, w * 0.76, h * 0.36, w * 0.05); g.stroke();
        rr(g, w * 0.12, h * 0.52, w * 0.76, h * 0.38, w * 0.05); g.stroke();
        if (o.num != null) {
          const fs = o.numSize || w * 0.62;
          g.font = `700 ${fs}px Fredoka, Bahn`; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.lineJoin = 'round'; g.lineWidth = fs * 0.14; g.strokeStyle = P.goldD; g.strokeText(String(o.num), w / 2, h * 0.27);
          g.fillStyle = P.num; g.fillText(String(o.num), w / 2, h * 0.27);
        }
        // knob
        g.fillStyle = P.gold; g.beginPath(); g.arc(w * 0.86, h * 0.56, Math.max(3, w * 0.035), 0, TAU); g.fill();
        g.restore();
      }
      // a highlight down the free edge
      g.strokeStyle = `rgba(255,190,200,${0.35 * cw})`; g.lineWidth = Math.max(2, w * 0.02);
      g.beginPath(); g.moveTo(fx - 3, yT + 6); g.lineTo(fx - 3, yB - 6); g.stroke();
    }
    // bulbs round the frame (chase when picked)
    if (!o.small) {
      const per = 7, pk = o.picked || 0;
      const pts = [];
      for (let i = 0; i <= per; i++) pts.push([x - fr * 0.35, y + h * i / per]);
      for (let i = 1; i < per - 2; i++) pts.push([x + w * i / (per - 2), y - fr * 0.35]);
      for (let i = 0; i <= per; i++) pts.push([x + w + fr * 0.35, y + h * i / per]);
      pts.forEach(([bx, by], i) => {
        const chase = pk > 0.01 ? ((Math.floor(t * 10) + i) % 3 === 0 ? 1 : 0.45) : 0.35;
        bulb(g, bx, by, fr * 0.28, lerp(0.35, chase, pk) + 0.1 * (o.bulbs ?? 1));
      });
    }
    // the chance light seen from outside a shut door: it leaks round the panel's edges and glows on the wall
    if (o.glow > 0.001) {
      const a = o.glow * (1 - open * 0.7);
      g.save(); g.globalCompositeOperation = 'lighter';
      const R = h * (0.42 + 0.22 * Math.sqrt(o.glow));                      // the light stays on its own door: tall, not wide
      g.save(); g.translate(x + w / 2, y + h / 2); g.scale(0.5, 1);
      const hg = g.createRadialGradient(0, 0, h * 0.3, 0, 0, R);
      hg.addColorStop(0, hexA(P.light, 0.0)); hg.addColorStop(0.45, hexA(P.light, 0.5 * a)); hg.addColorStop(1, 'rgba(255,190,60,0)');
      g.fillStyle = hg; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore();
      g.strokeStyle = hexA(P.lightHi, clamp(0.9 * a)); g.lineWidth = Math.max(2, fr * 0.45 * (0.4 + a));
      g.shadowColor = hexA(P.light, clamp(a)); g.shadowBlur = fr * 2.4 * a;
      rr(g, x + 1, y + 1, w - 2, h - 2, 2); g.stroke();
      g.restore();
    }
    // picked: a gold halo on the frame
    if (o.picked > 0.01) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.strokeStyle = hexA(P.goldL, 0.55 * o.picked); g.lineWidth = fr * 0.9;
      rr(g, x - fr * 1.4, y - fr * 1.4, w + fr * 2.8, h + fr * 2.2, fr); g.stroke();
      g.restore();
    }
    g.restore();
  }

  // the chance light: a warm pool whose size and brightness carry the amount (0..1 = none..a whole car's worth)
  function glowAt(g, cx, cy, w, h, a, t) {
    // tall, not wide: the light stays on its own door and doesn't spill onto the next one
    g.save(); g.globalCompositeOperation = 'lighter';
    g.translate(cx, cy); g.scale(0.55, 1);
    const R = h * (0.42 + 0.3 * Math.sqrt(a));
    const rg = g.createRadialGradient(0, 0, 2, 0, 0, R);
    rg.addColorStop(0, hexA(P.lightHi, clamp(0.9 * a + 0.05)));
    rg.addColorStop(0.35, hexA(P.light, clamp(0.55 * a)));
    rg.addColorStop(1, 'rgba(255,190,60,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ the goat (the star): front view, head big
  // (x, y) = the ground between its front hooves; s = scale (1 → about 300 px tall to the horn tips).
  // o: { chew 0..1 (jaw open), look -1..1 (eyes left/right), blink 0..1, ear -1..1 (droop..perk), tilt (rad),
  //   brow 0..1 (indignant), bleat 0..1 (mouth open wide), headDrop 0..1 (head down to the floor), letter fn(g) in mouth }
  // The beard, horns and ears are parts of the head: drawn inside the head's transform, they turn and move with it.
  function goat(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const drop = clamp(o.headDrop || 0);
    // shadow
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(50, 4, 150, 18, 0, 0, TAU); g.fill();
    // a three-quarter view: the barrel runs back to the right behind the chest
    const bodyG = g.createLinearGradient(-60, -190, 160, -80);
    bodyG.addColorStop(0, P.goat); bodyG.addColorStop(1, P.goatSh);
    // far legs (darker), then the barrel, then the near legs
    legs(g, [[-28, -96, 1, P.goatDk], [128, -104, 0.84, P.goatDk]], o.walk);
    g.fillStyle = P.goatSh; g.beginPath(); g.ellipse(82, -140, 104, 58, -0.04, 0, TAU); g.fill();
    // the tail: a short upturned tuft at the back
    g.fillStyle = P.goatSh; g.beginPath(); g.moveTo(176, -168); g.quadraticCurveTo(196, -196, 190, -214); g.quadraticCurveTo(178, -190, 166, -176); g.closePath(); g.fill();
    legs(g, [[14, -100, 1, P.goatSh], [96, -106, 0.88, P.goatSh]], o.walk, 0.5);
    // chest
    g.fillStyle = bodyG; g.beginPath(); g.ellipse(-6, -138, 64, 62, 0, 0, TAU); g.fill();
    // neck up to the head (or down, eating)
    const hx = lerp(-8, -30, drop), hy = lerp(-246, -70, drop), hs = lerp(1, 0.94, drop);
    g.fillStyle = P.goat;
    g.beginPath(); g.moveTo(-44, -160); g.quadraticCurveTo(hx - 34, (hy - 160) / 2 - 10, hx - 32, hy + 30);
    g.lineTo(hx + 30, hy + 30); g.quadraticCurveTo(hx + 34, (hy - 160) / 2 - 10, 34, -170); g.closePath(); g.fill();
    // head
    g.save(); g.translate(hx, hy); g.rotate((o.tilt || 0) + drop * 0.18); g.scale(hs, hs);
    goatHead(g, o);
    g.restore();
    g.restore();
  }
  // legs: [[x of the hoof, top y, scale, colour], ...]. walk = phase in cycles (undefined: standing); off = phase offset.
  // Each leg is two straight bones (upper, lower) that bend at the knee by a fixed amount while lifted: no bending noodles.
  function goatHeadOnly(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = P.goat;
    const nx = o.neckX ?? 160, ny = o.neckY ?? -420;
    // a goat's neck is thick: as wide as the head at the jaw, wider where it leaves the frame
    g.beginPath(); g.moveTo(-46, 30); g.quadraticCurveTo(nx * 0.15 - 60, ny * 0.45, nx - 110, ny); g.lineTo(nx + 120, ny);
    g.quadraticCurveTo(nx * 0.6 + 70, ny * 0.35, 46, 10); g.closePath(); g.fill();
    g.fillStyle = 'rgba(168,156,135,0.22)'; g.beginPath(); g.moveTo(10, 30); g.quadraticCurveTo(nx * 0.5, ny * 0.4, nx + 120, ny); g.lineTo(nx + 60, ny); g.quadraticCurveTo(nx * 0.35, ny * 0.45, -10, 40); g.closePath(); g.fill();
    g.rotate(o.tilt || 0);
    goatHead(g, o);
    g.restore();
  }
  function legs(g, list, walk, off = 0) {
    for (const [lx, top, k, col] of list) {
      let lift = 0, swing = 0;
      if (walk != null) {
        const ph = ((walk + off + (lx > 60 ? 0.5 : 0)) % 1 + 1) % 1;
        lift = ph < 0.5 ? Math.sin(ph / 0.5 * Math.PI) : 0;            // swing phase: the hoof lifts and travels
        swing = ph < 0.5 ? (ph / 0.5 - 0.5) * 2 : (1 - (ph - 0.5) / 0.5 - 0.5) * 2;
      }
      const hoofX = lx + swing * 16 * k, hoofY = -lift * 16 * k, kneeY = lerp(top, hoofY, 0.52), kneeX = lerp(lx, hoofX, 0.5) - lift * 8 * k;
      g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 22 * k;
      g.beginPath(); g.moveTo(lx, top); g.lineTo(kneeX, kneeY); g.lineTo(hoofX, hoofY - 10 * k); g.stroke();
      g.fillStyle = '#3a2f28'; rr(g, hoofX - 12 * k, hoofY - 16 * k, 24 * k, 16 * k, 5 * k); g.fill();
    }
  }
  function goatHead(g, o) {
    const chew = clamp(o.chew || 0), blink = clamp(o.blink || 0), look = clamp(o.look || 0, -1, 1), ear = clamp(o.ear || 0, -1, 1);
    const brow = clamp(o.brow || 0), bleat = clamp(o.bleat || 0);
    // ears: long, sideways, rotate at the root (part of the head)
    for (const sd of [-1, 1]) {
      g.save(); g.translate(sd * 46, -18); g.rotate(sd * (0.25 - ear * 0.35));
      g.fillStyle = P.goatSh; g.beginPath(); g.ellipse(sd * 38, 6, 40, 15, sd * 0.12, 0, TAU); g.fill();
      g.fillStyle = '#e8b9ad'; g.beginPath(); g.ellipse(sd * 40, 7, 27, 8, sd * 0.12, 0, TAU); g.fill();
      g.restore();
    }
    // horns: two short curved horns, swept back
    for (const sd of [-1, 1]) {
      g.save(); g.translate(sd * 22, -58);
      const hg = g.createLinearGradient(0, 0, sd * 26, -48); hg.addColorStop(0, P.hornD); hg.addColorStop(1, P.horn);
      g.fillStyle = hg; g.beginPath(); g.moveTo(-sd * 9, 4); g.quadraticCurveTo(sd * 4, -38, sd * 30, -52);
      g.quadraticCurveTo(sd * 12, -30, sd * 12, 6); g.closePath(); g.fill();
      g.restore();
    }
    // face: a long, soft wedge, wide at the eyes, narrowing to the muzzle
    const fg = g.createLinearGradient(0, -70, 0, 110); fg.addColorStop(0, P.goat); fg.addColorStop(1, '#e9e2d4');
    g.fillStyle = fg;
    g.beginPath(); g.moveTo(-50, -48); g.quadraticCurveTo(-58, 10, -36, 62); g.quadraticCurveTo(-30, 104, 0, 108);
    g.quadraticCurveTo(30, 104, 36, 62); g.quadraticCurveTo(58, 10, 50, -48); g.quadraticCurveTo(0, -78, -50, -48); g.closePath(); g.fill();
    // a darker blaze down the nose
    g.fillStyle = 'rgba(168,156,135,0.28)'; g.beginPath(); g.ellipse(0, 30, 12, 46, 0, 0, TAU); g.fill();
    // eyes: amber with horizontal bar pupils; lids for blink and for the indignant look
    for (const sd of [-1, 1]) {
      const ex = sd * 31, ey = -6;
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ex, ey, 17, 15, 0, 0, TAU); g.fill();
      g.fillStyle = P.goatEye; g.beginPath(); g.ellipse(ex + look * 4, ey, 14, 13, 0, 0, TAU); g.fill();
      g.fillStyle = '#1a1208'; rr(g, ex + look * 5 - 9, ey - 3.5, 18, 7, 3.5); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(ex + look * 4 - 5, ey - 6, 3.2, 0, TAU); g.fill();
      // upper lid: comes down for a blink, and slants in for the indignant look (a fixed shape, never a wobble)
      const lid = Math.max(blink, brow * 0.42);
      if (lid > 0.01) {
        g.fillStyle = P.goat;
        g.beginPath();
        const inner = ey - 16 + 30 * lid + brow * 6 * 1, outer = ey - 16 + 30 * lid - brow * 4;
        g.moveTo(ex - 19, ey - 18); g.lineTo(ex + 19, ey - 18);
        g.lineTo(ex + 19, sd > 0 ? outer : inner); g.lineTo(ex - 19, sd > 0 ? inner : outer); g.closePath(); g.fill();
        g.strokeStyle = P.goatDk; g.lineWidth = 2.5; g.beginPath();
        g.moveTo(ex - 18, sd > 0 ? inner : outer); g.lineTo(ex + 18, sd > 0 ? outer : inner); g.stroke();
      }
      g.strokeStyle = P.goatDk; g.lineWidth = 2; g.beginPath(); g.ellipse(ex, ey, 17, 15, 0, 0, TAU); g.stroke();
    }
    // muzzle: nose and nostrils
    g.fillStyle = P.muzzle; g.beginPath(); g.ellipse(0, 78, 26, 20, 0, 0, TAU); g.fill();
    g.fillStyle = '#5a3b36';
    for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 9, 74, 4.5, 3, sd * 0.5, 0, TAU); g.fill(); }
    // mouth: a jaw that drops for chewing (side to side a touch) and opens wide for a bleat
    const open = Math.max(chew * 0.35, bleat);
    const jx = Math.sin((o.chewPhase || 0) * TAU) * 4 * chew;
    g.fillStyle = '#4a2a2a';
    g.beginPath(); g.moveTo(-14 + jx, 92); g.quadraticCurveTo(jx, 92 + 4 + open * 26, 14 + jx, 92); g.closePath(); g.fill();
    // a held thing in the mouth (the letter, at the end)
    if (o.inMouth) { g.save(); g.translate(jx, 96 + open * 8); o.inMouth(g); g.restore(); }
    // lower lip / chin
    g.fillStyle = P.goat; g.beginPath(); g.ellipse(jx, 99 + open * 22, 16, 7, 0, 0, TAU); g.fill();
    // the beard: a solid tuft hanging from the chin, part of the head (it moves only with the jaw)
    g.save(); g.translate(jx * 0.6, 104 + open * 22);
    g.fillStyle = P.goatSh;
    g.beginPath(); g.moveTo(-12, -4); g.quadraticCurveTo(-14, 26, -3, 50); g.lineTo(0, 44); g.lineTo(4, 52);
    g.quadraticCurveTo(14, 24, 12, -4); g.closePath(); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ arms: two bones that never stretch
  // shoulder S, target wrist T, bone lengths a (upper) and b (fore), bend +1/-1 (which side the elbow goes).
  // The target is pulled in to 98 % of full reach, and never closer than 35 % of it (no folded V at the shoulder).
  function ik(S, T, a, b, bend = 1) {
    let dx = T.x - S.x, dy = T.y - S.y, d = Math.hypot(dx, dy);
    const dmax = (a + b) * 0.98, dmin = Math.abs(a - b) + (a + b) * 0.35;
    const dc = clamp(d, dmin, dmax);
    if (d < 1e-6) { dx = 0; dy = 1; d = 1; }
    const ux = dx / d, uy = dy / d, W = { x: S.x + ux * dc, y: S.y + uy * dc };
    const cosA = clamp((a * a + dc * dc - b * b) / (2 * a * dc), -1, 1), A0 = Math.acos(cosA);
    const elbow = (A) => { const ex = Math.cos(A) * ux - Math.sin(A) * uy, ey = Math.sin(A) * ux + Math.cos(A) * uy; return { x: S.x + ex * a, y: S.y + ey * a }; };
    // bend: +1/-1 forces a side; 0 (auto) puts the elbow down and outward, as a relaxed arm carries it
    let E;
    if (bend === 0 || bend === 'auto') {
      const e1 = elbow(A0), e2 = elbow(-A0), out = Math.sign(S.x) || 1;
      const score = (e) => (e.y - S.y) + 0.6 * out * (e.x - S.x);
      E = score(e1) >= score(e2) ? e1 : e2;
    } else E = elbow(A0 * bend);
    return { E, W };
  }
  // a tapered limb segment (a sleeve) from p to q, widths w0 → w1, round ends
  function limb(g, p, q, w0, w1, col) {
    const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    g.fillStyle = col; g.beginPath();
    g.moveTo(p.x + nx * w0 / 2, p.y + ny * w0 / 2); g.lineTo(q.x + nx * w1 / 2, q.y + ny * w1 / 2);
    g.arc(q.x, q.y, w1 / 2, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, false);
    g.lineTo(p.x - nx * w0 / 2, p.y - ny * w0 / 2);
    g.arc(p.x, p.y, w0 / 2, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, false);
    g.closePath(); g.fill();
  }

  // ------------------------------------------------------------------ one cartoon hand, four fixed poses
  // Drawn at the wrist (0,0) pointing along +x, size = palm length. side = +1 for a right hand as the viewer sees its
  // back, -1 mirrored. Poses: 'open' (flat, fingers together, thumb out), 'point' (index out, the rest curled, thumb
  // tucked), 'fist', 'grip' (round a handle or a microphone, knuckles to us). Poses swap whole; fingers never bend in between.
  function hand(g, pose, size, col, colSh, side = 1) {
    const s = size;
    g.save(); g.scale(1, side);
    g.fillStyle = col; g.strokeStyle = colSh; g.lineWidth = Math.max(1.5, s * 0.045); g.lineJoin = 'round';
    const palm = () => { rr(g, -s * 0.06, -s * 0.34, s * 0.74, s * 0.68, s * 0.24); g.fill(); g.stroke(); };
    const finger = (y, len, w) => { rr(g, s * 0.52, y - w / 2, len, w, w / 2); g.fill(); g.stroke(); };
    const knuckle = (y) => { g.beginPath(); g.ellipse(s * 0.66, y, s * 0.13, s * 0.095, 0, 0, TAU); g.fill(); g.stroke(); };
    const thumb = (ang, len) => { g.save(); g.translate(s * 0.14, -s * 0.30); g.rotate(ang); rr(g, 0, -s * 0.085, len, s * 0.17, s * 0.085); g.fill(); g.stroke(); g.restore(); };
    if (pose === 'open') {
      thumb(-0.7, s * 0.46);
      for (const [y, l] of [[-0.24, 0.44], [-0.08, 0.5], [0.08, 0.48], [0.23, 0.38]]) finger(y * s, l * s, s * 0.165);
      palm();
    } else if (pose === 'point') {
      finger(-0.21 * s, 0.6 * s, s * 0.17);                                    // the index, straight out
      palm();
      for (const y of [-0.03, 0.12, 0.26]) knuckle(y * s);                     // the other three, curled
      thumb(0.32, s * 0.38);                                                   // tucked along the curled fingers
    } else {                                                                   // 'fist' and 'grip'
      palm();
      for (const y of [-0.23, -0.08, 0.07, 0.22]) knuckle(y * s);
      thumb(pose === 'grip' ? 0.6 : 0.4, s * 0.4);
    }
    g.restore();
  }

  // ------------------------------------------------------------------ the host
  // (x, y) = between his feet on the floor; s scale (1 → ~470 px tall). o: { t, lArm:{x,y} target for HIS left hand (screen
  // right), rArm (screen left), lPose, rPose ('open'|'point'|'grip'|'fist'), mic (true: the mic in his left hand),
  // mouth 0..3 (closed smile, small, open, wide), brows -1..1, look {x,y} -1..1, blink 0..1, wink 0..1, turn -1..1 (his
  // body angle: <0 toward screen left), lean (rad) }
  function host(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const t = o.t || 0, turn = clamp(o.turn || 0, -1, 1), breath = Math.sin(t * 1.6) * 1.2;
    // shadow
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(0, 2, 70, 12, 0, 0, TAU); g.fill();
    // legs: straight, slightly apart (trousers), shoes
    for (const sd of [-1, 1]) {
      const hx = sd * 20 + turn * 4;
      limb(g, { x: hx, y: -228 }, { x: sd * 24, y: -14 }, 40, 32, P.trouser);
      g.fillStyle = P.shoe; g.beginPath(); g.ellipse(sd * 26 + turn * 6, -6, 26, 11, 0, 0, TAU); g.fill();
    }
    g.save(); g.rotate(o.lean || 0);
    // torso: jacket (sparkles seeded, fixed to the jacket), shirt, bow tie
    const SH = { l: { x: 44 + turn * 6, y: -384 + breath }, r: { x: -44 + turn * 6, y: -384 + breath } };
    const jg = g.createLinearGradient(-60, -400, 60, -220); jg.addColorStop(0, P.jacketL); jg.addColorStop(1, P.jacketD);
    g.fillStyle = jg; g.beginPath();
    g.moveTo(-46 + turn * 6, -404 + breath); g.quadraticCurveTo(0, -416 + breath, 46 + turn * 6, -404 + breath);
    g.quadraticCurveTo(60 + turn * 6, -400 + breath, 58, -370 + breath);
    g.lineTo(54, -226); g.quadraticCurveTo(0, -214, -54, -226); g.lineTo(-58, -370 + breath);
    g.quadraticCurveTo(-60 + turn * 6, -400 + breath, -46 + turn * 6, -404 + breath); g.closePath(); g.fill();
    // round shoulder caps, so the sleeve leaves the jacket in one smooth line
    for (const sx of [-44, 44]) { g.beginPath(); g.arc(sx + turn * 6, -386 + breath, 19, 0, TAU); g.fill(); }
    const rnd = C.mulberry32(78);
    g.fillStyle = 'rgba(255,240,200,0.75)';
    const a0 = g.globalAlpha;                    // the sparkles twinkle inside whatever fade he is drawn with
    for (let i = 0; i < 46; i++) { const px = -50 + rnd() * 100, py = -390 + rnd() * 160, tw = 0.4 + 0.6 * Math.max(0, Math.sin(t * 3 + i)); g.globalAlpha = a0 * tw; g.beginPath(); g.arc(px + turn * 4, py + breath, 1.8, 0, TAU); g.fill(); }
    g.globalAlpha = a0;
    // shirt front and lapels
    g.fillStyle = P.shirt; g.beginPath(); g.moveTo(-16 + turn * 8, -396 + breath); g.lineTo(16 + turn * 8, -396 + breath); g.lineTo(6 + turn * 6, -300); g.lineTo(-6 + turn * 6, -300); g.closePath(); g.fill();
    g.fillStyle = P.jacketD;
    g.beginPath(); g.moveTo(-18 + turn * 8, -396 + breath); g.lineTo(-4 + turn * 6, -298); g.lineTo(-30 + turn * 6, -330); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(18 + turn * 8, -396 + breath); g.lineTo(4 + turn * 6, -298); g.lineTo(30 + turn * 6, -330); g.closePath(); g.fill();
    // bow tie
    g.fillStyle = P.tie; const bx = turn * 8, by = -388 + breath;
    g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - 18, by - 9); g.lineTo(bx - 18, by + 9); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + 18, by - 9); g.lineTo(bx + 18, by + 9); g.closePath(); g.fill();
    g.beginPath(); g.arc(bx, by, 4.5, 0, TAU); g.fill();
    // neck and head
    g.fillStyle = P.skinSh; rr(g, -13 + turn * 8, -428 + breath, 26, 34, 8); g.fill();
    hostHead(g, turn * 12, -468 + breath, { ...o, hturn: o.headTurn ?? turn });
    // arms last, so a gesture can cross the body. Upper 78, fore 74, shoulders inside the jacket's corners.
    // A target is a point relative to the feet; the solver keeps the hand most of an arm's length from its shoulder.
    for (const sd of ['r', 'l']) {
      const S = SH[sd], tgt = o[sd + 'Arm'] || { x: S.x + (sd === 'l' ? 18 : -18), y: S.y + 146 };
      const fore = clamp(o[sd + 'Fore'] ?? 1, 0.5, 1);                     // < 1: the forearm points toward us, drawn shorter
      const { E, W } = ik(S, tgt, 78, 74 * fore, o[sd + 'Bend'] ?? 0);
      const col = sd === 'l' ? P.jacket : P.jacketL;
      limb(g, S, E, 36, 30, col);
      limb(g, E, W, 30, 24, col);
      const fx = W.x - E.x, fy = W.y - E.y, fl = Math.hypot(fx, fy) || 1;
      g.fillStyle = P.shirt; g.beginPath(); g.arc(W.x - fx / fl * 3, W.y - fy / fl * 3, 12.5, 0, TAU); g.fill();
      g.save(); g.translate(W.x, W.y);
      const ang = o[sd + 'Ang'] != null ? o[sd + 'Ang'] : Math.atan2(fy, fx);
      g.rotate(ang);
      const pose = o[sd + 'Pose'] || 'open';
      if (sd === 'l' && o.mic) { g.save(); g.translate(30, 0); g.rotate(-ang); mic(g); g.restore(); }   // upright, behind the fingers
      hand(g, pose, 44, P.skin, P.skinSh, sd === 'l' ? -1 : 1);
      g.restore();
    }
    g.restore();
    g.restore();
  }
  function mic(g) {
    g.fillStyle = '#16131c'; rr(g, -7, -30, 14, 62, 6); g.fill();
    const mg = g.createRadialGradient(-5, -44, 2, 0, -40, 18); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, '#7d8792');
    g.fillStyle = mg; g.beginPath(); g.arc(0, -42, 15, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.5; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(-12, -42 + i * 6); g.lineTo(12, -42 + i * 6); g.stroke(); }
  }
  function hostHead(g, hx, hy, o) {
    g.save(); g.translate(hx, hy);
    const ht = clamp(o.hturn || 0, -1, 1), fx = ht * 13;          // three-quarter turn: features slide, face narrows
    const lk = o.look || { x: 0, y: 0 }, blink = clamp(o.blink || 0), wink = clamp(o.wink || 0), brows = o.brows || 0;
    // ears
    g.fillStyle = P.skinSh; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 44 - fx * 0.5 * (sd === Math.sign(ht) ? 1.6 : 0.4), 6, 9 * (1 - 0.35 * Math.max(0, sd * ht)), 14, 0, 0, TAU); g.fill(); }
    // face
    const fg = g.createLinearGradient(0, -50, 0, 60); fg.addColorStop(0, P.skinL); fg.addColorStop(1, P.skin);
    g.fillStyle = fg; g.beginPath(); g.ellipse(0, 4, 44 - Math.abs(ht) * 3, 54, 0, 0, TAU); g.fill();
    // hair: one solid shape, a high quiff, locked to the head
    g.fillStyle = P.hair; g.beginPath();
    g.moveTo(-46, 0); g.quadraticCurveTo(-50, -46, -20, -62); g.quadraticCurveTo(8, -86, 40, -66);
    g.quadraticCurveTo(54, -50, 46, -2); g.quadraticCurveTo(40, -36, 18, -40); g.quadraticCurveTo(-14, -44, -34, -30);
    g.quadraticCurveTo(-42, -18, -46, 0); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(6, -64, 20, 6, -0.3, 0, TAU); g.fill();
    // eyes
    for (const sd of [-1, 1]) {
      const ex = sd * 17 * (1 - 0.18 * Math.abs(ht)) + fx, ey = -2, shut = sd === 1 ? Math.max(blink, wink) : blink;
      if (shut > 0.6) { g.strokeStyle = P.hair; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - 8, ey + 1); g.quadraticCurveTo(ex, ey + 5, ex + 8, ey + 1); g.stroke(); }
      else {
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, 9, 10 * (1 - shut), 0, 0, TAU); g.fill();
        g.fillStyle = '#20140f'; g.beginPath(); g.arc(ex + lk.x * 3.5, ey + lk.y * 3, 5, 0, TAU); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lk.x * 3.5 - 1.6, ey + lk.y * 3 - 2, 1.6, 0, TAU); g.fill();
      }
      // brows: a fixed shape lifted or lowered as a whole
      g.strokeStyle = P.hair; g.lineWidth = 5; g.lineCap = 'round';
      const by = ey - 16 - brows * 6;
      g.beginPath(); g.moveTo(ex - 10, by + (sd * brows > 0 ? 0 : 2)); g.quadraticCurveTo(ex, by - 4, ex + 10, by + (sd * brows > 0 ? 2 : 0)); g.stroke();
    }
    // nose
    g.strokeStyle = P.skinSh; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(1 + fx * 1.2, 6); g.quadraticCurveTo(6 + fx * 1.4, 18, -1 + fx * 1.2, 21); g.stroke();
    g.translate(fx, 0);
    // mouth: four shapes (0 closed grin, 1 small open, 2 open, 3 wide); a swap, never a melt
    const m = Math.round(clamp(o.mouth || 0, 0, 3));
    g.fillStyle = '#5a1f1f';
    if (m === 0) { g.strokeStyle = '#5a1f1f'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-17, 30); g.quadraticCurveTo(0, 42, 17, 30); g.stroke(); }
    else {
      const w = [0, 11, 15, 19][m], h = [0, 6, 11, 16][m];
      g.beginPath(); g.ellipse(0, 33, w, h, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.fillRect(-w * 0.7, 33 - h + 1, w * 1.4, Math.min(5, h * 0.4));
    }
    g.restore();
  }

  // ------------------------------------------------------------------ your hand (POV): a right forearm from the bottom edge
  // tip = where the fingertip lands (screen px); from = where the forearm enters (below the frame); pose 'point' | 'open'.
  function youHand(g, from, tip, pose = 'point', size = 120) {
    // from: only its direction is used; the forearm runs 3.2 palm-lengths back from the wrist, off the frame's edge
    const dx = tip.x - from.x, dy = tip.y - from.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const reach = pose === 'point' ? size * 1.12 : size * 1.0;                // wrist to fingertip
    const Wr = { x: tip.x - ux * reach, y: tip.y - uy * reach };
    const L = Math.max(size * 3.2, uy < -0.05 ? (2000 - Wr.y) / -uy : size * 3.2);  // the hand points up: the forearm runs back down off the frame
    const El = { x: Wr.x - ux * L, y: Wr.y - uy * L };
    limb(g, El, Wr, size * 0.78, size * 0.6, P.you);
    const c1 = { x: lerp(El.x, Wr.x, 0.42), y: lerp(El.y, Wr.y, 0.42) };
    limb(g, El, c1, size * 0.92, size * 0.84, P.cuff);
    g.strokeStyle = P.cuffD; g.lineWidth = size * 0.06; g.lineCap = 'round';
    const nx = -uy, ny = ux; g.beginPath(); g.moveTo(c1.x + nx * size * 0.42, c1.y + ny * size * 0.42); g.lineTo(c1.x - nx * size * 0.42, c1.y - ny * size * 0.42); g.stroke();
    g.save(); g.translate(Wr.x, Wr.y); g.rotate(Math.atan2(uy, ux));
    hand(g, pose, size, P.you, P.youSh, 1);
    g.restore();
  }

  // ------------------------------------------------------------------ the car: a round, shiny cartoon car, three-quarter front,
  // a big red bow on the roof. (x, y) = ground at its centre, s scale (1 → ~360 px wide). No make, no badge.
  function car(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(0, 0, 190, 22, 0, 0, TAU); g.fill();
    // wheels
    g.fillStyle = '#15121c';
    for (const wx of [-118, 118]) { g.beginPath(); g.ellipse(wx, -34, 34, 36, 0, 0, TAU); g.fill(); g.fillStyle = '#c9ced6'; g.beginPath(); g.ellipse(wx, -34, 15, 16, 0, 0, TAU); g.fill(); g.fillStyle = '#15121c'; }
    // body
    const bg = g.createLinearGradient(0, -190, 0, -20); bg.addColorStop(0, P.carL); bg.addColorStop(0.45, P.car); bg.addColorStop(1, P.carD);
    g.fillStyle = bg; g.beginPath();
    g.moveTo(-178, -46); g.quadraticCurveTo(-186, -104, -150, -116); g.lineTo(-96, -124);
    g.quadraticCurveTo(-70, -196, 0, -200); g.quadraticCurveTo(70, -196, 96, -124); g.lineTo(150, -116);
    g.quadraticCurveTo(186, -104, 178, -46); g.quadraticCurveTo(0, -30, -178, -46); g.closePath(); g.fill();
    // windscreen
    const wg = g.createLinearGradient(0, -190, 0, -124); wg.addColorStop(0, '#d9f6ff'); wg.addColorStop(1, '#5aa7c2');
    g.fillStyle = wg; g.beginPath(); g.moveTo(-80, -126); g.quadraticCurveTo(-58, -184, 0, -186); g.quadraticCurveTo(58, -184, 80, -126); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.moveTo(-50, -132); g.lineTo(-20, -178); g.lineTo(-4, -178); g.lineTo(-34, -132); g.closePath(); g.fill();
    // headlights and grille
    for (const sd of [-1, 1]) { g.fillStyle = '#fff8dc'; g.beginPath(); g.ellipse(sd * 124, -88, 26, 18, 0, 0, TAU); g.fill(); g.strokeStyle = P.chrome; g.lineWidth = 5; g.stroke(); }
    g.fillStyle = '#1d3a44'; rr(g, -56, -84, 112, 30, 12); g.fill(); g.strokeStyle = P.chrome; g.lineWidth = 5; rr(g, -56, -84, 112, 30, 12); g.stroke();
    g.fillStyle = P.chrome; rr(g, -176, -52, 352, 12, 6); g.fill();
    // a shine along the bonnet
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-60, -112, 70, 8, -0.1, 0, TAU); g.fill();
    // the bow
    if (o.bow !== false) {
      g.save(); g.translate(0, -204);
      g.fillStyle = P.bow;
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * 60, -56, sd * 74, -10); g.quadraticCurveTo(sd * 50, 14, 0, 0); g.closePath(); g.fill(); }
      g.fillStyle = '#c4123e'; g.beginPath(); g.ellipse(0, -2, 15, 13, 0, 0, TAU); g.fill();
      g.fillStyle = P.bow; rr(g, -150, -6, 300, 14, 7); g.globalAlpha = 0.0; g.fill(); g.globalAlpha = 1;
      g.restore();
      g.fillStyle = P.bow; rr(g, -8, -200, 16, 170, 6); g.fill();     // the ribbon down the bonnet
    }
    g.restore();
  }

  // ------------------------------------------------------------------ letters: an envelope (airmail border), and a letter page
  // envelope at (x, y) centre, w wide, rot (rad), o: { phd true → "Ph.D." under the scrawled name, seed }
  function envelope(g, x, y, w, rot, o = {}) {
    const h = w * 0.62;
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,0.18)'; rr(g, -w / 2 + 4, -h / 2 + 6, w, h, 4); g.fill();
    g.fillStyle = P.paper; rr(g, -w / 2, -h / 2, w, h, 4); g.fill();
    // airmail stripes
    g.save(); rr(g, -w / 2, -h / 2, w, h, 4); g.clip();
    const st = w * 0.06;
    for (let i = -20; i < 40; i++) {
      g.fillStyle = i % 2 ? P.airRed : P.airBlue;
      g.beginPath(); const sx = -w / 2 + i * st;
      g.moveTo(sx, -h / 2); g.lineTo(sx + st, -h / 2); g.lineTo(sx + st - h, h / 2); g.lineTo(sx - h, h / 2); g.closePath();
      g.fill();
    }
    g.fillStyle = P.paper; g.fillRect(-w / 2 + st * 0.8, -h / 2 + st * 0.8, w - st * 1.6, h - st * 1.6);
    g.restore();
    // stamp and a scrawled address (illegible lines, seeded)
    g.fillStyle = '#e6a23c'; g.fillRect(w * 0.26, -h * 0.34, w * 0.16, w * 0.18);
    g.strokeStyle = 'rgba(29,26,23,0.65)'; g.lineWidth = Math.max(1, w * 0.012); g.lineCap = 'round';
    const r = C.mulberry32(o.seed || 1);
    for (let k = 0; k < 3; k++) {
      g.beginPath(); let px = -w * 0.18; const py = -h * 0.02 + k * h * 0.16; g.moveTo(px, py);
      while (px < w * 0.24) { px += w * 0.03; g.lineTo(px, py + (r() - 0.5) * h * 0.06); }
      g.stroke();
    }
    if (o.phd) {
      g.fillStyle = '#7a1e2a'; g.font = `700 ${w * 0.11}px Fraunces, serif`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      g.fillText('Ph.D.', -w * 0.4, -h * 0.18);
    }
    g.restore();
  }

  // ------------------------------------------------------------------ a tiny goat head (for the hundred doors' insides)
  function goatTiny(g, cx, cy, r, look = 0) {
    g.save(); g.translate(cx, cy);
    g.fillStyle = P.goatSh; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * r * 0.95, -r * 0.1, r * 0.55, r * 0.22, sd * 0.25, 0, TAU); g.fill(); }
    g.fillStyle = P.horn; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * r * 0.3, -r * 0.7); g.lineTo(sd * r * 0.75, -r * 1.35); g.lineTo(sd * r * 0.55, -r * 0.6); g.closePath(); g.fill(); }
    g.fillStyle = P.goat; g.beginPath(); g.ellipse(0, 0, r * 0.72, r * 0.95, 0, 0, TAU); g.fill();
    g.fillStyle = P.muzzle; g.beginPath(); g.ellipse(0, r * 0.55, r * 0.4, r * 0.3, 0, 0, TAU); g.fill();
    for (const sd of [-1, 1]) {                                     // amber eyes with a bar each: a goat, not a skull
      g.fillStyle = P.goatEye; g.beginPath(); g.ellipse(sd * r * 0.38, -r * 0.12, r * 0.2, r * 0.17, 0, 0, TAU); g.fill();
      g.fillStyle = '#1a1208'; g.fillRect(sd * r * 0.38 - r * 0.13 + look * r * 0.06, -r * 0.16, r * 0.26, r * 0.07);
    }
    g.fillStyle = P.goatSh; g.beginPath(); g.moveTo(-r * 0.15, r * 0.82); g.lineTo(0, r * 1.25); g.lineTo(r * 0.15, r * 0.82); g.closePath(); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ angry hand-printed capitals (our own strokes, no font)
  // Each glyph: polylines in a box 1 wide, 1.3 tall (y down). A pen with a seeded wobble; reveal 0..1 draws the strokes in order.
  const GL = {
    Y: [[[0, 0], [0.5, 0.62]], [[1, 0], [0.5, 0.62], [0.5, 1.3]]],
    O: [[[0.5, 0], [0.12, 0.2], [0, 0.65], [0.12, 1.1], [0.5, 1.3], [0.88, 1.1], [1, 0.65], [0.88, 0.2], [0.5, 0], [0.4, 0.05]]],
    U: [[[0, 0], [0, 0.95], [0.2, 1.25], [0.5, 1.3], [0.8, 1.25], [1, 0.95], [1, 0]]],
    A: [[[0, 1.3], [0.5, 0], [1, 1.3]], [[0.2, 0.82], [0.8, 0.82]]],
    R: [[[0, 1.3], [0, 0], [0.7, 0.02], [0.95, 0.2], [0.95, 0.45], [0.7, 0.62], [0, 0.62]], [[0.45, 0.62], [1, 1.3]]],
    E: [[[1, 0], [0, 0], [0, 1.3], [1, 1.3]], [[0, 0.64], [0.75, 0.64]]],
    T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1.3]]],
    H: [[[0, 0], [0, 1.3]], [[1, 0], [1, 1.3]], [[0, 0.64], [1, 0.64]]],
    G: [[[0.95, 0.22], [0.7, 0.02], [0.4, 0], [0.12, 0.2], [0, 0.65], [0.12, 1.1], [0.45, 1.3], [0.8, 1.22], [1, 0.95], [1, 0.72], [0.55, 0.72]]],
    '!': [[[0.5, 0], [0.5, 0.9]], [[0.5, 1.18], [0.5, 1.3]]],
    '.': [[[0.45, 1.2], [0.55, 1.3]]],
  };
  // text e.g. 'YOU ARE THE GOAT!'; (x, y) top-left; h cap height; reveal: one number, or one per glyph
  function scrawl(g, text, x, y, h, col, reveal = 1, seed = 7, widthK = 0.62) {
    const r = C.mulberry32(seed), w = h * widthK, gap = h * 0.22, lw = h * 0.13;
    g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
    let cx = x, idx = 0;
    for (const ch of text) {
      if (ch === ' ') { cx += w * 0.7; continue; }
      const strokes = GL[ch]; if (!strokes) { cx += w + gap; continue; }
      const rv = Array.isArray(reveal) ? (reveal[idx] ?? 0) : reveal; idx++;
      const tilt = (r() - 0.5) * 0.12, dy = (r() - 0.5) * h * 0.08, sx = (r() - 0.5) * 0.08 + 1, cw = ch === '!' || ch === '.' ? w * 0.3 : w;
      // every jitter is drawn from the seed whatever the reveal, so a glyph never changes shape as it's written
      const all = strokes.map((pl) => pl.map(([px, py]) => [px * cw * sx + (r() - 0.5) * lw * 0.3, py * h / 1.3 + (r() - 0.5) * lw * 0.3]));
      if (rv > 0.001) {
        g.save(); g.translate(cx, y + dy); g.rotate(tilt);
        const upTo = rv * all.length;
        all.forEach((pts, si) => {
          const f = clamp(upTo - si); if (f <= 0) return;
          g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
          const n = pts.length - 1, upto = f * n;
          for (let k = 1; k <= n; k++) {
            const kf = clamp(upto - (k - 1)); if (kf <= 0) break;
            g.lineTo(lerp(pts[k - 1][0], pts[k][0], kf), lerp(pts[k - 1][1], pts[k][1], kf));
          }
          g.stroke();
        });
        g.restore();
      }
      cx += cw + gap;
    }
    g.restore();
    return cx - x;
  }

  // ------------------------------------------------------------------ helpers
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${clamp(a).toFixed(3)})`;
  }
  function mix(a, b, k) { return K.mixHex(a, b, k); }

  window.D = { P, key, mj, settle, stageBack, door, glowAt, bulb, goat, goatHeadOnly, goatTiny, host, hand, youHand, ik, limb, car, envelope, scrawl, hexA, mix, TAU };
})();
