// Reel 83 · Which Car Has the Baby? — the drawing kit, part 1: the canvas helpers and the people.
// Copied by name from reel 79 (tag source/reel-79-the-crash, film/draw.js), as the brief allows: sstep, mj, key, jolt, R, ell, lg,
// rg, poly, font, txt, mouth, eye, elbowOf, limb, arm, hand (reel 79's own credits: reel 20's head, eyes and mouth; arms of two
// bones solved from shoulder to wrist with a pole and a reach limit; hands are fixed poses swapped whole). New here: a front head
// that turns a little (headFront), short hair and a fire helmet drawn in the head's own frame, a profile for the dad (profileDad),
// Mia's face (babyFace), and the bodies the film needs. Our own drawings, nobody real.
// Everything is a pure function of its arguments: nothing is kept between frames.
(() => {
  const { clamp, lerp, mulberry32 } = C;
  const TAU = Math.PI * 2;
  const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const mj = (u) => { u = clamp(u); return u * u * u * (10 - 15 * u + 6 * u * u); };   // minimum jerk
  // keyed values with minimum-jerk easing between keys: keys [[t, v], ...]; v may be a number or an array
  function key(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1] = keys[i];
      if (t <= t1) {
        const [t0, v0] = keys[i - 1], u = mj((t - t0) / (t1 - t0));
        return Array.isArray(v0) ? v0.map((a, k) => lerp(a, v1[k], u)) : lerp(v0, v1, u);
      }
    }
    return keys[keys.length - 1][1];
  }
  // a damped spring after an impulse at t0 (0 before)
  const jolt = (t, t0, f = 7, d = 6) => { const x = t - t0; if (x <= 0) return 0; const ein = Math.min(1, x * 30); return ein * Math.exp(-d * x) * Math.sin(TAU * f * x * 0.5); };
  const R = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); };
  const lg = (g, x0, y0, x1, y1, ...stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const rg = (g, x, y, r0, r1, ...stops) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const poly = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };
  const font = (size, kind = 'cond') => (kind === 'cond' ? `700 condensed ${size}px Bahn` : kind === 'semi' ? `700 semi-condensed ${size}px Bahn` : kind === 'mono' ? `700 ${size}px Mono` : `600 ${size}px Bahn`);
  function txt(g, s, x, y, size, color = '#13213a', o = {}) {
    if (window.NO_KEY_TEXT && !o.bg) return;
    g.save();
    g.font = font(size, o.kind || 'cond'); g.fillStyle = color; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
    g.globalAlpha *= o.a ?? 1;
    if ('letterSpacing' in g) g.letterSpacing = (o.ls ?? 0) + 'px';
    if (o.fit) { const w = g.measureText(s).width; if (w > o.fit) { size *= o.fit / w; g.font = font(size, o.kind || 'cond'); } }
    if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = 0; y = 0; }
    if (o.shadow) { g.shadowColor = o.shadow; g.shadowBlur = o.sb ?? 0; g.shadowOffsetY = o.sy ?? 6; }
    if (o.stroke) { g.lineJoin = 'round'; g.strokeStyle = o.stroke; g.lineWidth = size * (o.sw ?? 0.14); g.strokeText(s, x, y); g.shadowColor = 'rgba(0,0,0,0)'; }
    g.fillText(s, x, y);
    g.restore();
  }

  // ------------------------------------------------------------------ the cast (skin and clothes)
  const PEOPLE = {
    dad: { skin: '#c98f63', skinD: '#a26b45', skinH: '#e2ad83', hair: '#1f140d', hairH: '#3b2819', lip: '#9c5a4a', brow: 12, ew: 44, eh: 24, iris: '#2b1a10',
      shirt: '#6fa8dc', shirtD: '#4d86bd', trousers: '#2e3a52', trousersD: '#222b3e', shoe: '#2a2220' },
    mia: { skin: '#e7b48c', skinD: '#c98d66', skinH: '#f6cfac', hair: '#2a1a12', cheek: 'rgba(236,96,96,0.34)', suit: '#ffd8e4', suitD: '#f2a9c0' },
    fire: { skin: '#8a5a3c', skinD: '#69412a', skinH: '#a8764f', hair: '#1c120c', lip: '#6b3a2c', brow: 14, ew: 42, eh: 23, iris: '#1f130c',
      coat: '#d8b04a', coatD: '#b08a2c', band: '#eef3f6', helmet: '#f2c230', helmetD: '#c99a1a', trousers: '#c9a43f' },
    napper: { skin: '#b97c55', skinD: '#93603f', skinH: '#d39670', hair: '#2b2b2b', lip: '#8a4c3e', shirt: '#e86a5a', cap: '#2f4a7a' },
    mum: { skin: '#d9a27a', skinD: '#b47c57', hair: '#3a2416', top: '#8e6bd6', topD: '#6e4fb4', trousers: '#2f3f63' },
    tod: { skin: '#e0a57f', skinD: '#bd825c', hair: '#3a2416', top: '#ffb13b', topD: '#e08f12' },
  };

  // ------------------------------------------------------------------ faces (reel 20's eye and mouth, by way of reel 79)
  function mouth(g, cy, op, o = {}) {
    const lip = o.lip || '#7d463b';
    if (op < 0.012) {
      const w = o.w0 ?? 44, sm = o.smile || 0;
      g.lineCap = 'round'; g.strokeStyle = o.line || '#3c1d18'; g.lineWidth = o.lw0 ?? 6;
      g.beginPath(); g.moveTo(-w, cy - sm * 12 + (o.frown || 0) * 6); g.quadraticCurveTo(0, cy + 3 + sm * 13 - (o.frown || 0) * 8, w, cy - sm * 12 + (o.frown || 0) * 6); g.stroke();
      return;
    }
    const w = (o.wk ?? 1) * (lerp(36, 86, sstep(0, 0.35, op)) - 12 * sstep(0.6, 1, op)), top = 3 + 60 * Math.pow(op, 1.1), bot = 3 + 110 * Math.pow(op, 1.15);
    const sm = o.smile || 0;
    const shape = () => { g.beginPath(); g.moveTo(-w, cy - sm * 10); g.bezierCurveTo(-w * 0.74, cy - top * 1.33, w * 0.74, cy - top * 1.33, w, cy - sm * 10); g.bezierCurveTo(w * 0.88, cy + bot * 1.3, -w * 0.88, cy + bot * 1.3, -w, cy - sm * 10); g.closePath(); };
    g.save(); shape(); g.fillStyle = lg(g, 0, cy - top, 0, cy + bot, [0, '#7c1d27'], [0.45, '#4a0d16'], [1, '#2a060c']); g.fill(); shape(); g.clip();
    const tongueY = cy + bot * 0.82;
    ell(g, 0, tongueY, w * 0.72, bot * 0.38); g.fillStyle = lg(g, 0, tongueY - bot * 0.4, 0, tongueY + bot * 0.4, [0, '#ea7b82'], [1, '#b13b4a']); g.fill();
    if (!o.noTeeth) { g.fillStyle = '#f7f2e4'; ell(g, 0, cy - top, w * 0.8, 24 * Math.min(1, op * 2.6)); g.fill(); }
    g.restore();
    shape(); g.strokeStyle = lip; g.lineWidth = lerp(4.5, 10, sstep(0, 0.7, op)); g.lineJoin = 'round'; g.stroke();
  }
  function eye(g, side, cx, cy, close, o = {}) {
    const w = o.ew ?? 45, h = o.eh ?? 25, look = o.look || [0, 0], lid = o.lidC || '#231510';
    if (close < 0.92) {
      const up = h * 1.75 * (1 - close), dn = h * 1.05 * (1 - close * 0.72);
      const shape = () => { g.beginPath(); g.moveTo(cx - w, cy + 3); g.quadraticCurveTo(cx - side * 6, cy - up, cx + w, cy + 3); g.quadraticCurveTo(cx + side * 6, cy + dn, cx - w, cy + 3); g.closePath(); };
      g.save(); shape(); g.fillStyle = '#fbf7ee'; g.fill(); shape(); g.clip();
      const ix = cx + look[0], iy = cy - 3 + look[1], ir = o.ir ?? 18;
      ell(g, ix, iy, ir, ir); g.fillStyle = rg(g, ix, iy, 2, ir, [0, o.iris2 || '#4f3421'], [1, o.iris || '#26170d']); g.fill();
      ell(g, ix, iy, ir * 0.52, ir * 0.52); g.fillStyle = '#060404'; g.fill();
      ell(g, ix - 6, iy - 7, 4.6, 4.6); g.fillStyle = 'rgba(255,255,255,0.92)'; g.fill();
      g.fillStyle = 'rgba(40,20,10,0.16)'; g.fillRect(cx - w, cy - up - 3, w * 2, up * 0.62);
      g.restore();
      g.strokeStyle = lid; g.lineCap = 'round'; g.lineWidth = o.lidW ?? 6.5;
      g.beginPath(); g.moveTo(cx - w, cy + 3); g.quadraticCurveTo(cx - side * 6, cy - up, cx + w, cy + 3); g.stroke();
    } else {
      g.strokeStyle = lid; g.lineWidth = (o.lidW ?? 6.5) + 1; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - w * 0.92, cy + 1); g.quadraticCurveTo(cx, cy + (o.happy ? -14 : 13), cx + w * 0.92, cy + 1); g.stroke();
    }
  }
  // an adult's head from the front, in reel 20's frame (about 372 wide, the eyes at y -28, the chin at 228). It turns a little:
  // o.turn -1 (to our left) .. 1 (to our right) slides the features across the face and drops the far ear, a three-quarter view
  // without a second drawing. o: op (mouth), close, look, smile, frown, brows, knit. L.style: 'short' hair or 'helmet'.
  function headFront(g, L, o = {}) {
    const op = o.op ?? 0, close = o.close ?? 0, hw = 176, drop = 90 * op, chin = 226 + drop, ey = -28, ex = 76, tn = o.turn ?? 0;
    const fx = tn * 46;                                   // the features' slide toward the turn
    for (const k of [-1, 1]) {                            // the ears: the far one tucks behind the cheek on a turn
      const far = k * tn > 0.15; if (far) continue;
      const ex0 = k * (hw + 1) + tn * 22;
      ell(g, ex0, -14, 24, 40, k * 0.08); g.fillStyle = L.skin; g.fill(); ell(g, ex0 + k * 2, -12, 11, 22, k * 0.08); g.fillStyle = L.skinD; g.fill();
    }
    if (o.helmet) helmetBack(g, L, o);
    const path = () => {
      g.beginPath(); g.moveTo(-hw, -40);
      g.bezierCurveTo(-hw - 4, -216, -100, -262, 0, -262); g.bezierCurveTo(100, -262, hw + 4, -216, hw, -40);
      g.bezierCurveTo(hw + 4, 58, 146 - 16 * op, 148 + 40 * op, 84 - 6 * op + fx * 0.3, 200 + 76 * op);
      g.bezierCurveTo(58 + fx * 0.4, chin - 4, 28 + fx * 0.5, chin, fx * 0.5, chin); g.bezierCurveTo(-28 + fx * 0.5, chin, -58 + fx * 0.4, chin - 4, -84 + 6 * op + fx * 0.3, 200 + 76 * op);
      g.bezierCurveTo(-146 + 16 * op, 148 + 40 * op, -hw - 4, 58, -hw, -40); g.closePath();
    };
    path(); g.fillStyle = lg(g, -hw, -200, hw, 240, [0, L.skinH], [0.45, L.skin], [1, L.skinD]); g.fill();
    g.save(); path(); g.clip();
    g.fillStyle = rg(g, fx, -40, 150, 330, [0, 'rgba(90,45,25,0)'], [1, 'rgba(90,45,25,0.26)']); g.fillRect(-300, -300, 600, 700);
    if (tn !== 0) { g.fillStyle = 'rgba(70,35,18,0.16)'; const side = tn > 0 ? -1 : 1; g.fillRect(side > 0 ? hw - 60 * Math.abs(tn) : -hw, -300, 60 * Math.abs(tn) + 4, 600); }
    if (o.flush) { g.fillStyle = `rgba(214,70,70,${0.16 * o.flush})`; ell(g, -100 + fx, 70, 52, 30); g.fill(); ell(g, 100 + fx, 70, 52, 30); g.fill(); }
    g.restore();
    g.save(); g.translate(fx, 0);
    const my = 116 + drop * 0.2;
    mouth(g, my, op, { lip: L.lip, w0: 40, frown: o.frown ?? 0, smile: o.smile ?? 0, line: '#3c1d18', lw0: 6 });
    const ny = 44;
    g.fillStyle = 'rgba(90,45,25,0.22)'; ell(g, tn * 8, ny + 15, 34, 9); g.fill();
    g.strokeStyle = 'rgba(90,45,25,0.26)'; g.lineWidth = 3.5; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 21 + tn * 6, ny - 18); g.quadraticCurveTo(k * 30 + tn * 10, ny, k * 24 + tn * 12, ny + 10); g.stroke(); }
    for (const k of [-1, 1]) { ell(g, k * 12 + tn * 10, ny + 9, 7.5, 4.4, k * 0.25); g.fillStyle = '#4a2416'; g.fill(); }
    const eo = { ew: L.ew ?? 45, eh: (L.eh ?? 25) * (o.wide ? 1.35 : 1), ir: o.wide ? 15 : 17, look: o.look, iris: L.iris, happy: o.happy };
    for (const k of [-1, 1]) { const far = k * tn < 0 ? 1 - Math.abs(tn) * 0.25 : 1; g.save(); g.translate(k * ex, ey); g.scale(far, 1); eye(g, k, 0, 0, close, eo); g.restore(); }
    const br = o.brows ?? 0;
    g.strokeStyle = L.hair; g.lineCap = 'round'; g.lineWidth = L.brow ?? 13;
    for (const k of [-1, 1]) { const kn = o.knit ? k * -8 : 0; g.beginPath(); g.moveTo(k * (ex - 46) + kn, ey - 40 - br * 14 + (o.knit ? 10 : 0)); g.quadraticCurveTo(k * (ex + 6), ey - 62 - br * 18 + (o.worry ? -k * 0 : 0), k * (ex + 50), ey - 44 - br * 10 + (o.worry ? 14 : 0)); g.stroke(); }
    g.restore();
    if (o.helmet) helmetFront(g, L, o); else hairShort(g, L, o);
  }
  // short, neat hair with a side part, in the head's own frame (it moves only with the head)
  function hairShort(g, L, o = {}) {
    const tn = o.turn ?? 0;
    g.fillStyle = L.hair;
    g.beginPath(); g.moveTo(-182, -36);
    g.bezierCurveTo(-200, -190, -120, -290, 6 + tn * 20, -292); g.bezierCurveTo(130, -292, 204, -196, 182, -36);
    g.bezierCurveTo(170, -110, 150, -150, 120, -170); g.bezierCurveTo(70, -160, 10, -176, -40 + tn * 10, -200);
    g.bezierCurveTo(-80, -176, -120, -168, -150, -150); g.bezierCurveTo(-168, -120, -176, -80, -182, -36); g.closePath(); g.fill();
    g.fillStyle = L.hairH; g.globalAlpha *= 0.6; ell(g, -60 + tn * 20, -250, 80, 18, -0.15); g.fill(); g.globalAlpha /= 0.6;
  }
  // a fire helmet (plain, no badge or lettering): dome, brim, a reflective band, its shadow on the brow
  function helmetBack(g, L) { g.fillStyle = L.helmetD; ell(g, 0, -150, 250, 70); g.fill(); }
  function helmetFront(g, L) {
    g.fillStyle = 'rgba(30,15,8,0.28)'; g.beginPath(); g.moveTo(-176, -120); g.quadraticCurveTo(0, -70, 176, -120); g.lineTo(176, -150); g.lineTo(-176, -150); g.closePath(); g.fill();
    g.fillStyle = lg(g, -220, -380, 200, -120, [0, '#ffe07a'], [0.5, L.helmet], [1, L.helmetD]);
    g.beginPath(); g.moveTo(-210, -150); g.bezierCurveTo(-230, -330, -120, -390, 0, -390); g.bezierCurveTo(120, -390, 230, -330, 210, -150); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(150,110,20,0.6)'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, -386); g.lineTo(0, -160); g.stroke();
    g.fillStyle = L.helmetD; g.beginPath(); g.moveTo(-262, -150); g.quadraticCurveTo(0, -196, 262, -150); g.quadraticCurveTo(270, -122, 240, -116); g.quadraticCurveTo(0, -150, -240, -116); g.quadraticCurveTo(-270, -122, -262, -150); g.closePath(); g.fill();
    g.fillStyle = '#eef3f6'; R(g, -200, -214, 400, 26, 10); g.fill();
  }
  // the dad in profile, facing left (o.face +1 flips it to face right): forehead, nose, lips, chin, ear, short hair. Clean-shaven.
  function profileDad(g, L, o = {}) {
    const op = o.op ?? 0, close = o.close ?? 0;
    g.fillStyle = lg(g, -180, -120, 180, 220, [0, L.skinH], [0.5, L.skin], [1, L.skinD]);
    g.beginPath();
    g.moveTo(-60, -214); g.bezierCurveTo(40, -250, 190, -210, 200, -70);
    g.bezierCurveTo(206, 20, 170, 110, 120, 150);
    g.bezierCurveTo(90, 190, 40, 226, -20, 228);
    g.bezierCurveTo(-70, 230, -104, 214, -112, 186 + op * 30);
    g.bezierCurveTo(-118, 160 + op * 30, -112, 140 + op * 26, -120, 122 + op * 16);
    g.bezierCurveTo(-126, 110 + op * 10, -114, 102, -126, 90);
    g.bezierCurveTo(-138, 78, -150, 72, -166, 54);
    g.bezierCurveTo(-180, 38, -172, 22, -152, 14);
    g.bezierCurveTo(-140, -10, -134, -44, -136, -66);
    g.bezierCurveTo(-138, -110, -120, -184, -60, -214); g.closePath(); g.fill();
    g.fillStyle = 'rgba(120,60,40,0.14)'; g.beginPath(); g.moveTo(20, 120); g.bezierCurveTo(60, 160, 100, 140, 120, 100); g.lineTo(150, 140); g.bezierCurveTo(110, 200, 40, 222, -10, 224); g.closePath(); g.fill();
    ell(g, 70, 4, 34, 50, 0.12); g.fillStyle = L.skin; g.fill(); ell(g, 72, 6, 17, 30, 0.12); g.fillStyle = L.skinD; g.fill();
    g.save(); g.translate(-86, -40);
    if (close < 0.9) { g.fillStyle = '#fbf7ee'; g.beginPath(); g.moveTo(-26, 2); g.quadraticCurveTo(-4, -20 * (1 - close), 22, 0); g.quadraticCurveTo(-4, 14 * (1 - close), -26, 2); g.fill(); ell(g, -12 + (o.lookX ?? 0), 2, 8, 10 * (1 - close)); g.fillStyle = '#2a1a10'; g.fill(); }
    g.strokeStyle = '#3a2418'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-26, 2); g.quadraticCurveTo(-4, -20 * (1 - close) - 2, 22, 0); g.stroke();
    g.strokeStyle = L.hair; g.lineWidth = 12; g.beginPath(); g.moveTo(-36, -40 - (o.brow ?? 0) * 10); g.quadraticCurveTo(-6, -54 - (o.brow ?? 0) * 12, 28, -40); g.stroke();
    g.restore();
    g.strokeStyle = '#7a3c30'; g.lineWidth = 5; g.lineCap = 'round';
    if (op > 0.05) { g.fillStyle = '#4a0d16'; g.beginPath(); g.moveTo(-124, 106); g.quadraticCurveTo(-108, 112 + op * 40, -94, 110 + op * 12); g.quadraticCurveTo(-108, 102, -124, 106); g.fill(); }
    else { const sm = o.smile ?? 0; g.beginPath(); g.moveTo(-122, 106); g.quadraticCurveTo(-110, 108 + sm * 4, -96, 104 - sm * 8); g.stroke(); }
    // short hair: over the top and cut neat above the ear and at the nape, a short sideburn
    g.fillStyle = L.hair;
    g.beginPath(); g.moveTo(-104, -150); g.bezierCurveTo(-96, -232, 40, -276, 150, -214); g.bezierCurveTo(206, -180, 220, -110, 206, -40);
    g.bezierCurveTo(198, -10, 186, 6, 168, 16); g.bezierCurveTo(156, -20, 134, -46, 100, -58); g.bezierCurveTo(70, -70, 50, -110, 28, -140);
    g.bezierCurveTo(-10, -160, -60, -158, -104, -150); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(30, -62); g.lineTo(38, -4); g.lineTo(24, -4); g.lineTo(16, -52); g.closePath(); g.fill();
    g.fillStyle = L.hairH; g.globalAlpha *= 0.55; ell(g, 30, -222, 74, 16, -0.15); g.fill(); g.globalAlpha /= 0.55;
  }

  // ------------------------------------------------------------------ Mia (eight months), from the front
  // Frame: about 300 wide, the eyes at y -10. o.mode: 'sleep' | 'cry' | 'calm' | 'beam'; o.cry 0..1 (how open), o.flush (heat), o.sweat
  function babyFace(g, o = {}) {
    const L = PEOPLE.mia, mode = o.mode || 'sleep', cry = o.cry ?? 0;
    // ears
    for (const k of [-1, 1]) { ell(g, k * 150, 6, 22, 30, k * 0.1); g.fillStyle = L.skin; g.fill(); ell(g, k * 152, 8, 10, 16, k * 0.1); g.fillStyle = L.skinD; g.fill(); }
    // the head: wide, round cheeks
    const path = () => { g.beginPath(); g.moveTo(-150, -10); g.bezierCurveTo(-154, -150, -80, -196, 0, -196); g.bezierCurveTo(80, -196, 154, -150, 150, -10);
      g.bezierCurveTo(150, 90, 100, 150, 0, 152); g.bezierCurveTo(-100, 150, -150, 90, -150, -10); g.closePath(); };
    path(); g.fillStyle = lg(g, -150, -190, 150, 150, [0, L.skinH], [0.5, L.skin], [1, L.skinD]); g.fill();
    g.save(); path(); g.clip();
    g.fillStyle = rg(g, 0, -20, 110, 230, [0, 'rgba(120,60,30,0)'], [1, 'rgba(120,60,30,0.2)']); g.fillRect(-200, -220, 400, 400);
    const fl = 0.55 + 0.45 * (o.flush ?? 0);
    g.fillStyle = `rgba(236,90,90,${0.3 * fl + (mode === 'cry' ? 0.12 : 0)})`; ell(g, -86, 52, 46, 30); g.fill(); ell(g, 86, 52, 46, 30); g.fill();
    g.restore();
    // a curl of hair on top, and wisps
    g.fillStyle = L.hair;
    g.beginPath(); g.moveTo(-60, -176); g.bezierCurveTo(-40, -214, 10, -226, 30, -200); g.bezierCurveTo(46, -180, 20, -160, 4, -176); g.bezierCurveTo(-10, -190, -30, -170, -60, -176); g.closePath(); g.fill();
    g.strokeStyle = L.hair; g.lineWidth = 7; g.lineCap = 'round';
    for (const [x0, y0, x1, y1] of [[-90, -160, -70, -186], [70, -168, 96, -180], [40, -186, 60, -206]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 8, y0 - 18, x1, y1); g.stroke(); }
    // eyes
    g.strokeStyle = '#3a2218'; g.lineCap = 'round'; g.lineWidth = 9;
    for (const k of [-1, 1]) {
      const cx = k * 58, cy = -10;
      g.beginPath();
      if (mode === 'sleep' || mode === 'calm') { g.moveTo(cx - 26, cy - 2); g.quadraticCurveTo(cx, cy + 16, cx + 26, cy - 2); }            // closed, down-curved
      else if (mode === 'cry') { g.moveTo(cx - 28, cy - 10 + k * 0); g.quadraticCurveTo(cx, cy + 10, cx + 28, cy - 10); g.moveTo(cx - 24, cy - 4); g.lineTo(cx - 30, cy - 14); }   // squeezed shut
      else { g.moveTo(cx - 26, cy + 6); g.quadraticCurveTo(cx, cy - 18, cx + 26, cy + 6); }                                                  // beaming arcs
      g.stroke();
      if (mode === 'beam') { ell(g, cx, cy - 2, 14, 14); g.fillStyle = 'rgba(0,0,0,0)'; }
    }
    if (mode === 'cry') {                              // brows up and together, tears
      g.lineWidth = 7; g.strokeStyle = 'rgba(80,40,25,0.55)';
      for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 30, -56); g.quadraticCurveTo(k * 56, -70, k * 84, -58); g.stroke(); }
      g.fillStyle = 'rgba(150,210,255,0.9)'; for (const k of [-1, 1]) { ell(g, k * 92, 20 + (o.tear ?? 0) * 30, 9, 13); g.fill(); }
    }
    // nose
    g.fillStyle = 'rgba(140,70,40,0.28)'; ell(g, 0, 34, 20, 12); g.fill();
    // mouth
    if (mode === 'cry') {
      const w = 40 + 22 * cry, h = 30 + 46 * cry;
      g.fillStyle = '#5a1420'; g.beginPath(); g.moveTo(-w, 82); g.quadraticCurveTo(0, 62, w, 82); g.quadraticCurveTo(w * 0.9, 82 + h, 0, 86 + h); g.quadraticCurveTo(-w * 0.9, 82 + h, -w, 82); g.fill();
      g.fillStyle = '#e8737c'; ell(g, 0, 78 + h * 0.85, w * 0.55, h * 0.22); g.fill();
    } else if (mode === 'beam') {
      g.fillStyle = '#7c1d27'; g.beginPath(); g.moveTo(-46, 74); g.quadraticCurveTo(0, 84, 46, 74); g.quadraticCurveTo(30, 128, 0, 130); g.quadraticCurveTo(-30, 128, -46, 74); g.fill();
      g.fillStyle = '#ea7b82'; ell(g, 0, 116, 22, 10); g.fill();
    } else if (o.dummy) {                              // a dummy: a pastel shield and ring
      g.fillStyle = '#7fc8f8'; ell(g, 0, 86, 40, 26); g.fill(); g.fillStyle = '#ffffff'; ell(g, 0, 86, 14, 12); g.fill();
      g.strokeStyle = '#7fc8f8'; g.lineWidth = 7; ell(g, 0, 112, 16, 12); g.stroke();
    } else { g.strokeStyle = '#a24a4a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-14, 84); g.quadraticCurveTo(0, 94, 14, 84); g.stroke(); }
    if (o.sweat) { g.fillStyle = 'rgba(190,230,255,0.95)'; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(108, -120); g.quadraticCurveTo(122, -96, 116, -84); g.quadraticCurveTo(106, -78, 100, -88); g.quadraticCurveTo(98, -100, 108, -120); g.fill(); g.stroke(); }
  }

  // ------------------------------------------------------------------ arms and hands (reel 79's)
  function elbowOf(S, T, a, b, side) {
    let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy) || 1e-6;
    const dmax = (a + b) * 0.97, dmin = Math.abs(a - b) + (a + b) * 0.3;
    const dd = clamp(d, dmin, dmax), ux = dx / d, uy = dy / d;
    const W = [S[0] + ux * dd, S[1] + uy * dd];
    const ca = (a * a + dd * dd - b * b) / (2 * a * dd), ang = Math.acos(clamp(ca, -1, 1));
    const base = Math.atan2(uy, ux) + side * ang;
    return { E: [S[0] + Math.cos(base) * a, S[1] + Math.sin(base) * a], W };
  }
  function limb(g, P, Q, w0, w1, col, colD) {
    const dx = Q[0] - P[0], dy = Q[1] - P[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    g.fillStyle = colD ? lg(g, P[0] + nx * w0 / 2, P[1] + ny * w0 / 2, P[0] - nx * w0 / 2, P[1] - ny * w0 / 2, [0, col], [1, colD]) : col;
    g.beginPath();
    g.moveTo(P[0] + nx * w0 / 2, P[1] + ny * w0 / 2); g.lineTo(Q[0] + nx * w1 / 2, Q[1] + ny * w1 / 2);
    g.lineTo(Q[0] - nx * w1 / 2, Q[1] - ny * w1 / 2); g.lineTo(P[0] - nx * w0 / 2, P[1] - ny * w0 / 2); g.closePath(); g.fill();
    g.beginPath(); g.arc(P[0], P[1], w0 / 2, 0, TAU); g.fill();
    g.beginPath(); g.arc(Q[0], Q[1], w1 / 2, 0, TAU); g.fill();
  }
  // one arm: sleeve over the upper arm (and the forearm if o.long), skin below, the hand pose at the wrist along the forearm
  function arm(g, S, T, o) {
    const { E, W } = o.E ? { E: o.E, W: T } : elbowOf(S, T, o.a, o.b, o.side);
    const sleeve = o.sleeve, s = o.w;
    limb(g, S, E, s * 1.05, s * 0.9, sleeve, o.sleeveD);
    if (!o.long) { const M = [lerp(S[0], E[0], 0.62), lerp(S[1], E[1], 0.62)]; limb(g, M, E, s * 0.82, s * 0.78, o.skin, o.skinD); }
    limb(g, E, W, s * 0.86, s * 0.72, o.long ? sleeve : o.skin, o.long ? o.sleeveD : o.skinD);
    if (o.long) { const C0 = [lerp(E[0], W[0], 0.88), lerp(E[1], W[1], 0.88)]; limb(g, C0, W, s * 0.7, s * 0.66, o.skin, o.skinD); }
    const ang = Math.atan2(W[1] - E[1], W[0] - E[0]);
    if (o.pose !== 'none') hand(g, o.pose, W[0], W[1], o.hs ?? s * 0.024, o.rot ?? ang, o);
    return { E, W };
  }
  // fixed hand poses, drawn whole and swapped whole (never morphed). The wrist at the origin, the hand along +x, o.flip the palm side.
  function hand(g, pose, x, y, s, rot, o = {}) {
    const sk = o.skin, skD = o.skinD, fl = o.flip ?? 1;
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s * fl);
    const palm = () => { g.fillStyle = lg(g, 0, -14, 0, 14, [0, sk], [1, skD]); };
    if (pose === 'grip') {
      palm(); R(g, -2, -15, 30, 30, 12); g.fill();
      g.fillStyle = skD; for (let i = 0; i < 4; i++) { R(g, 22, -14 + i * 7.4, 12, 7, 3.5); g.fill(); }
      g.fillStyle = sk; R(g, 6, -19, 22, 9, 4.5); g.fill();
    } else if (pose === 'open') {
      palm(); R(g, -2, -16, 30, 32, 12); g.fill();
      g.fillStyle = sk; for (let i = 0; i < 4; i++) { g.save(); g.translate(26, -12 + i * 8); g.rotate((i - 1.5) * 0.12); R(g, 0, -3.5, 26 - Math.abs(i - 1.2) * 3, 7.5, 3.75); g.fill(); g.restore(); }
      g.save(); g.translate(10, 15); g.rotate(0.9); R(g, 0, -4, 20, 8, 4); g.fill(); g.restore();
      g.fillStyle = 'rgba(90,40,20,0.18)'; ell(g, 14, 0, 9, 11); g.fill();
    } else if (pose === 'phone') {               // a phone held flat to the ear: the fingers round its back
      g.save(); g.translate(18, 0); g.rotate(-0.1);
      R(g, -6, -26, 20, 52, 4); g.fillStyle = o.case || '#2b2f38'; g.fill();
      g.restore();
      palm(); R(g, -2, -14, 28, 28, 11); g.fill();
      g.fillStyle = skD; for (let i = 0; i < 4; i++) { R(g, 20, -14 + i * 7.4, 12, 7, 3.5); g.fill(); }
    } else if (pose === 'flat') {
      palm(); R(g, -2, -13, 30, 26, 11); g.fill();
      g.fillStyle = sk; R(g, 22, -12, 22, 24, 10); g.fill();
      g.fillStyle = 'rgba(90,40,20,0.2)'; for (let i = 1; i < 4; i++) { g.fillRect(28, -12 + i * 6, 14, 1.4); }
    } else if (pose === 'spread') {              // a hand laid flat on a back: fingers spread, seen from the back of the hand
      palm(); R(g, -4, -17, 32, 34, 13); g.fill();
      g.fillStyle = sk; for (let i = 0; i < 4; i++) { g.save(); g.translate(24, -13 + i * 8.6); g.rotate((i - 1.5) * 0.16); R(g, 0, -4, 28 - Math.abs(i - 1.3) * 4, 8, 4); g.fill(); g.restore(); }
      g.save(); g.translate(6, -16); g.rotate(-0.7); R(g, 0, -4.5, 22, 9, 4.5); g.fill(); g.restore();
      g.strokeStyle = 'rgba(90,40,20,0.22)'; g.lineWidth = 1.6; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(14, -13 + i * 8.6); g.lineTo(26, -13 + i * 8.6); g.stroke(); }
    } else if (pose === 'fist') {
      palm(); R(g, -2, -14, 30, 28, 12); g.fill();
      g.fillStyle = skD; for (let i = 0; i < 4; i++) { R(g, 22, -13 + i * 6.8, 10, 6.4, 3.2); g.fill(); }
    }
    g.restore();
  }

  // ------------------------------------------------------------------ speech bubbles and small graphics
  function bubble(g, x, y, w, h, tail, o = {}) {           // a rounded bubble with a tail pointing at tail [x, y]
    g.save();
    g.fillStyle = o.fill || '#ffffff'; g.strokeStyle = o.stroke || 'rgba(19,33,58,0.85)'; g.lineWidth = o.lw ?? 6;
    const r = Math.min(34, h / 2);
    g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r);
    if (tail) {
      const bx = clamp(tail[0], x - w / 2 + r + 20, x + w / 2 - r - 20), by = tail[1] > y ? y + h / 2 : y - h / 2;
      g.moveTo(bx - 22, by); g.lineTo(tail[0], tail[1]); g.lineTo(bx + 22, by);
    }
    g.fill();
    g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.stroke();
    if (tail) { const bx = clamp(tail[0], x - w / 2 + r + 20, x + w / 2 - r - 20), by = tail[1] > y ? y + h / 2 : y - h / 2;
      g.fillStyle = o.fill || '#ffffff'; g.beginPath(); g.moveTo(bx - 24, by + (tail[1] > y ? -4 : 4)); g.lineTo(tail[0], tail[1]); g.lineTo(bx + 24, by + (tail[1] > y ? -4 : 4)); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(bx - 22, by); g.lineTo(tail[0], tail[1]); g.lineTo(bx + 22, by); g.stroke(); }
    g.restore();
  }

  window.D = { TAU, PEOPLE, sstep, mj, key, jolt, R, ell, lg, rg, poly, font, txt, mouth, eye, headFront, hairShort, profileDad, babyFace,
    elbowOf, limb, arm, hand, bubble };
})();
