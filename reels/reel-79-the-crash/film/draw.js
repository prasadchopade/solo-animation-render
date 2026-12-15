// Reel 79 · Which Hand? — the drawing kit: a sunny crossroads seen from your café table, two cars, three people, your hand.
// Everything is a pure function of its arguments (the world clock tw comes in from film.js). Faces follow reel 20's head
// (archive/reels-source-2026-11-04: eyes, mouth, the gradient skin); arms are two bones with an elbow, solved from shoulder
// to hand with a pole and a reach limit; hands are fixed poses swapped whole; hair is drawn in the head's own frame.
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
  // a damped spring after an impulse at t0 (0 before): amplitude 1 at the peak, settling
  const jolt = (t, t0, f = 7, d = 6) => { const x = t - t0; if (x <= 0) return 0; const ein = Math.min(1, x * 30); return ein * Math.exp(-d * x) * Math.sin(TAU * f * x * 0.5 + 0.0) * 1.0; };
  const R = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); };
  const lg = (g, x0, y0, x1, y1, ...stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const rg = (g, x, y, r0, r1, ...stops) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const poly = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };
  const font = (size, kind = 'cond') => (kind === 'cond' ? `700 condensed ${size}px Bahn` : kind === 'semi' ? `700 semi-condensed ${size}px Bahn` : kind === 'round' ? `700 ${size}px Round` : kind === 'mono' ? `700 ${size}px Mono` : `600 ${size}px Bahn`);
  function txt(g, s, x, y, size, color = '#13213a', o = {}) {
    if (window.NO_KEY_TEXT && !o.bg) return;
    g.save();
    g.font = font(size, o.kind || 'cond'); g.fillStyle = color; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
    g.globalAlpha *= o.a ?? 1;
    if ('letterSpacing' in g) g.letterSpacing = (o.ls ?? 0) + 'px';
    if (o.fit) { const w = g.measureText(s).width; if (w > o.fit) { size *= o.fit / w; g.font = font(size, o.kind || 'cond'); } }
    if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = 0; y = 0; }
    if (o.shadow) { g.shadowColor = o.shadow; g.shadowBlur = o.sb ?? 0; g.shadowOffsetY = o.sy ?? 6; }
    if (o.stroke) { g.lineJoin = 'round'; g.strokeStyle = o.stroke; g.lineWidth = size * (o.sw ?? 0.14); g.strokeText(s, x, y); g.shadowColor = 'rgba(0,0,0,0)'; }
    g.fillText(s, x, y);
    g.restore();
  }

  // ------------------------------------------------------------------ people
  const PEOPLE = {
    her: { skin: '#c68a5e', skinD: '#9b6440', skinH: '#dfa77b', hair: '#2a1a12', hairH: '#4a2e1f', lip: '#a63f4f', brow: 13, ew: 46, eh: 26, iris: '#2b1a10', top: '#18a39a', topD: '#0f7f78' },
    him: { skin: '#c99064', skinD: '#a06a45', skinH: '#dfaa80', hair: '#7a4a26', hairH: '#9a6438', lip: '#b46a5e', shirt: '#ef5a2e', shirtD: '#c2401b', jeans: '#3b5b8f', jeansD: '#2c456e' },
    cop: { skin: '#8a5a3c', skinD: '#69412a', skinH: '#a8764f', hair: '#1c120c', lip: '#6b3a2c', brow: 15, ew: 44, eh: 24, iris: '#1f130c', navy: '#22385e', navyD: '#172848', navyH: '#2f4b7a' },
  };

  function mouth(g, cy, op, o = {}) {           // reel 20's mouth: a line when shut, a shaped opening with teeth and tongue when open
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
    g.fillStyle = '#f7f2e4'; ell(g, 0, cy - top, w * 0.8, 24 * Math.min(1, op * 2.6)); g.fill();
    g.restore();
    shape(); g.strokeStyle = lip; g.lineWidth = lerp(4.5, 10, sstep(0, 0.7, op)); g.lineJoin = 'round'; g.stroke();
  }
  function eye(g, side, cx, cy, close, o = {}) {  // reel 20's eye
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
      if (o.lash) { g.lineWidth = 4; for (let i = 0; i < 3; i++) { const u = 0.62 + i * 0.16, px = cx + side * w * u, py = cy + 3 - up * (1 - u * u) * 0.9; g.beginPath(); g.moveTo(px, py); g.lineTo(px + side * 10, py - 9); g.stroke(); } }
    } else {
      g.strokeStyle = lid; g.lineWidth = (o.lidW ?? 6.5) + 1; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - w * 0.92, cy + 1); g.quadraticCurveTo(cx, cy + (o.happy ? -14 : 13), cx + w * 0.92, cy + 1); g.stroke();
    }
  }
  // a face from the front, in reel 20's frame (about 372 wide, the eyes at y -28, the chin at 232). o: op (mouth open), close, look,
  // smile, frown, brows (raise, -1..1), tilt is the caller's. L.style picks the hair and hat.
  function face(g, L, o = {}) {
    const op = o.op ?? 0, close = o.close ?? 0, hw = 182, drop = 90 * op, chin = 228 + drop, ey = -28, ex = 78;
    if (L === PEOPLE.her) hairBack(g, L, o);
    for (const k of [-1, 1]) { ell(g, k * (hw + 1), -14, 24, 40, k * 0.08); g.fillStyle = L.skin; g.fill(); ell(g, k * (hw + 3), -12, 11, 22, k * 0.08); g.fillStyle = L.skinD; g.fill(); }
    const path = () => {
      g.beginPath(); g.moveTo(-hw, -40);
      g.bezierCurveTo(-hw - 4, -216, -100, -262, 0, -262); g.bezierCurveTo(100, -262, hw + 4, -216, hw, -40);
      g.bezierCurveTo(hw + 4, 58, 148 - 16 * op, 148 + 40 * op, 86 - 6 * op, 200 + 76 * op);
      g.bezierCurveTo(58, chin - 4, 28, chin, 0, chin); g.bezierCurveTo(-28, chin, -58, chin - 4, -86 + 6 * op, 200 + 76 * op);
      g.bezierCurveTo(-148 + 16 * op, 148 + 40 * op, -hw - 4, 58, -hw, -40); g.closePath();
    };
    path(); g.fillStyle = lg(g, -hw, -200, hw, 240, [0, L.skinH], [0.45, L.skin], [1, L.skinD]); g.fill();
    g.save(); path(); g.clip();
    g.fillStyle = rg(g, 0, -40, 150, 330, [0, 'rgba(90,45,25,0)'], [1, 'rgba(90,45,25,0.26)']); g.fillRect(-300, -300, 600, 700);
    if (L.blush) { g.fillStyle = 'rgba(214,90,90,0.16)'; ell(g, -110, 70, 46, 26); g.fill(); ell(g, 110, 70, 46, 26); g.fill(); }
    g.restore();
    const my = 116 + drop * 0.2;
    mouth(g, my, op, { lip: L.lip, w0: 42, frown: o.frown ?? 0, smile: o.smile ?? 0, line: L === PEOPLE.her ? '#7a2a36' : '#3c1d18', lw0: L === PEOPLE.her ? 8 : 6 });
    if (L === PEOPLE.cop) {                         // a thick, neat moustache, drawn on the face (it moves with the head)
      g.fillStyle = L.hair; g.beginPath(); g.moveTo(0, 72); g.bezierCurveTo(-20, 64, -48, 66, -66, my - 6); g.bezierCurveTo(-50, 96, -22, 96, 0, 88); g.bezierCurveTo(22, 96, 50, 96, 66, my - 6); g.bezierCurveTo(48, 66, 20, 64, 0, 72); g.closePath(); g.fill();
    }
    const ny = 44;                                   // the nose
    g.fillStyle = 'rgba(90,45,25,0.22)'; ell(g, 0, ny + 15, 34, 9); g.fill();
    g.strokeStyle = 'rgba(90,45,25,0.26)'; g.lineWidth = 3.5; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 21, ny - 18); g.quadraticCurveTo(k * 30, ny, k * 24, ny + 10); g.stroke(); }
    for (const k of [-1, 1]) { ell(g, k * 12, ny + 9, 7.5, 4.4, k * 0.25); g.fillStyle = '#4a2416'; g.fill(); }
    const eo = { ew: L.ew ?? 45, eh: L.eh ?? 25, ir: 17, look: o.look, iris: L.iris, lash: L === PEOPLE.her, happy: o.happy };
    eye(g, -1, -ex, ey, close, eo); eye(g, 1, ex, ey, close, eo);
    const br = o.brows ?? 0;
    g.strokeStyle = L.hair; g.lineCap = 'round'; g.lineWidth = L.brow ?? 13;
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * (ex - 48), ey - 40 - br * 14 + (o.knit ? 10 : 0)); g.quadraticCurveTo(k * (ex + 6), ey - 62 - br * 18, k * (ex + 52), ey - 44 - br * 10); g.stroke(); }
    if (L === PEOPLE.her) { hairFront(g, L, o); earrings(g, o); }
    if (L === PEOPLE.cop) copCap(g, L, o);
  }
  // her hair: a big curly crown with a puff on top, all in the head's frame (it moves with the head, never on its own)
  const CURLS = (() => { const r = mulberry32(31); return Array.from({ length: 26 }, (_, i) => ({ a: -Math.PI * 0.98 + (i / 25) * Math.PI * 0.96 + (r() - 0.5) * 0.06, r: 44 + r() * 22 })); })();
  function hairBack(g, L) {
    g.fillStyle = L.hair;
    ell(g, 0, -150, 250, 190); g.fill();
    for (const c of CURLS) { ell(g, Math.cos(c.a) * 236, -120 + Math.sin(c.a) * 200, c.r, c.r); g.fill(); }
    ell(g, 0, -330, 128, 104); g.fill();                         // the puff
    for (let i = 0; i < 9; i++) { const a = -Math.PI + (i / 8) * Math.PI; ell(g, Math.cos(a) * 118, -330 + Math.sin(a) * 96, 40, 40); g.fill(); }
    g.fillStyle = L.hairH; ell(g, -40, -372, 54, 26, -0.3); g.globalAlpha *= 0.5; g.fill(); g.globalAlpha /= 0.5;
  }
  function hairFront(g, L) {
    g.fillStyle = L.hair;
    g.beginPath(); g.moveTo(-196, -40); g.bezierCurveTo(-210, -200, -110, -286, 0, -280); g.bezierCurveTo(120, -286, 212, -200, 196, -40);
    g.bezierCurveTo(176, -120, 132, -176, 70, -186); g.bezierCurveTo(30, -160, -40, -170, -70, -192); g.bezierCurveTo(-140, -170, -182, -110, -196, -40); g.closePath(); g.fill();
    for (let i = 0; i < 7; i++) { const x = -150 + i * 50; ell(g, x, -200 + Math.abs(i - 3) * 8, 30, 26); g.fill(); }
    g.fillStyle = '#ffcf3a'; R(g, -150, -250, 300, 22, 11); g.fill();               // a yellow headband
  }
  function earrings(g) {
    g.strokeStyle = '#f2c14e'; g.lineWidth = 8;
    for (const k of [-1, 1]) { ell(g, k * 192, 52, 20, 26); g.stroke(); }
  }
  function copCap(g, L) {
    // a navy police cap with a black peak and a plain gold oval badge (no real insignia), its shadow on the brow
    g.fillStyle = 'rgba(30,15,8,0.3)'; g.beginPath(); g.moveTo(-176, -110); g.quadraticCurveTo(0, -64, 176, -110); g.lineTo(176, -140); g.lineTo(-176, -140); g.closePath(); g.fill();
    g.fillStyle = lg(g, -200, -360, 200, -120, [0, L.navyH], [1, L.navyD]);
    g.beginPath(); g.moveTo(-196, -150); g.bezierCurveTo(-240, -300, -150, -360, 0, -360); g.bezierCurveTo(150, -360, 240, -300, 196, -150); g.closePath(); g.fill();
    g.fillStyle = '#101a30'; R(g, -194, -186, 388, 48, 10); g.fill();
    g.strokeStyle = '#e8c45a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-190, -176); g.lineTo(190, -176); g.stroke();
    g.fillStyle = '#121212'; g.beginPath(); g.moveTo(-190, -140); g.quadraticCurveTo(0, -176, 190, -140); g.quadraticCurveTo(210, -108, 150, -98); g.quadraticCurveTo(0, -122, -150, -98); g.quadraticCurveTo(-210, -108, -190, -140); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.14)'; ell(g, -60, -112, 70, 8, 0.05); g.fill();
    ell(g, 0, -250, 34, 42); g.fillStyle = lg(g, 0, -292, 0, -208, [0, '#ffe08a'], [1, '#c99a2c']); g.fill();
    ell(g, 0, -250, 18, 24); g.fillStyle = '#b8862a'; g.fill();
  }
  // the man, in profile, facing left (his left side to us): forehead, nose, lips, chin, his ear, short hair, sunglasses up on it
  function profile(g, L, o = {}) {
    const op = o.op ?? 0, close = o.close ?? 0;
    // the skull and face, facing left
    g.fillStyle = lg(g, -180, -120, 180, 220, [0, L.skinH], [0.5, L.skin], [1, L.skinD]);
    g.beginPath();
    g.moveTo(-60, -214); g.bezierCurveTo(40, -250, 190, -210, 200, -70);          // crown to the back of the head
    g.bezierCurveTo(206, 20, 170, 110, 120, 150);                                   // the back of the skull to the nape
    g.bezierCurveTo(90, 190, 40, 226, -20, 228);                                    // the jaw
    g.bezierCurveTo(-70, 230, -104, 214, -112, 186 + op * 30);                      // the chin
    g.bezierCurveTo(-118, 160 + op * 30, -112, 140 + op * 26, -120, 122 + op * 16); // lower lip
    g.bezierCurveTo(-126, 110 + op * 10, -114, 102, -126, 90);                      // upper lip
    g.bezierCurveTo(-138, 78, -150, 72, -166, 54);                                  // under the nose
    g.bezierCurveTo(-180, 38, -172, 22, -152, 14);                                  // the nose tip
    g.bezierCurveTo(-140, -10, -134, -44, -136, -66);                               // the bridge
    g.bezierCurveTo(-138, -110, -120, -184, -60, -214); g.closePath(); g.fill();
    g.fillStyle = 'rgba(120,60,40,0.14)'; g.beginPath(); g.moveTo(20, 120); g.bezierCurveTo(60, 160, 100, 140, 120, 100); g.lineTo(150, 140); g.bezierCurveTo(110, 200, 40, 222, -10, 224); g.closePath(); g.fill();
    // the ear
    ell(g, 70, 4, 34, 50, 0.12); g.fillStyle = L.skin; g.fill(); ell(g, 72, 6, 17, 30, 0.12); g.fillStyle = L.skinD; g.fill();
    // the eye (side) and the brow
    g.save(); g.translate(-86, -40);
    if (close < 0.9) { g.fillStyle = '#fbf7ee'; g.beginPath(); g.moveTo(-26, 2); g.quadraticCurveTo(-4, -20 * (1 - close), 22, 0); g.quadraticCurveTo(-4, 14 * (1 - close), -26, 2); g.fill(); ell(g, -12 + (o.lookX ?? 0), 2, 8, 10 * (1 - close)); g.fillStyle = '#2a1a10'; g.fill(); }
    g.strokeStyle = '#3a2418'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-26, 2); g.quadraticCurveTo(-4, -20 * (1 - close) - 2, 22, 0); g.stroke();
    g.strokeStyle = L.hair; g.lineWidth = 12; g.beginPath(); g.moveTo(-36, -40 - (o.brow ?? 0) * 10); g.quadraticCurveTo(-6, -54 - (o.brow ?? 0) * 12, 28, -40); g.stroke();
    g.restore();
    // the mouth
    g.strokeStyle = '#7a3c30'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-122, 106 + op * 14); g.lineTo(-96, 110 + op * 18); g.stroke();
    if (op > 0.05) { g.fillStyle = '#4a0d16'; g.beginPath(); g.moveTo(-124, 106); g.quadraticCurveTo(-108, 112 + op * 40, -94, 110 + op * 12); g.quadraticCurveTo(-108, 102, -124, 106); g.fill(); }
    // short hair over the top, cut short at the back (it used to reach his nape and, small in the cab, he could read as a woman),
    // a short sideburn, then a strip of skin, then a short DARK beard along his jaw and chin, and a moustache: a beard the colour of
    // his hair joined it at the ear and wrapped his face like long hair at phone size. All locked to the head
    g.fillStyle = L.hair;
    g.beginPath(); g.moveTo(-104, -156); g.bezierCurveTo(-90, -236, 40, -276, 150, -214); g.bezierCurveTo(206, -180, 222, -110, 210, -30);
    g.bezierCurveTo(204, 4, 190, 24, 172, 34); g.bezierCurveTo(158, -8, 136, -46, 100, -60); g.bezierCurveTo(60, -80, 40, -120, 20, -150);
    g.bezierCurveTo(-20, -170, -70, -164, -104, -156); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(30, -60); g.lineTo(40, 6); g.lineTo(24, 6); g.lineTo(16, -50); g.closePath(); g.fill();
    g.fillStyle = '#2e1d12';
    // the beard on his chin and the front of his jaw only, with skin behind it to his nape (a beard back to the jaw's corner read
    // as hair falling to his shoulder at phone size)
    g.beginPath(); g.moveTo(67, 200); g.quadraticCurveTo(22, 232, -20, 230);                         // the front half of the jaw
    g.bezierCurveTo(-72, 233, -108, 216, -116, 188 + op * 30);                                       // round the chin
    g.bezierCurveTo(-120, 168 + op * 30, -114, 150 + op * 26, -108, 138 + op * 20);                  // up the chin's front to under the lip
    g.bezierCurveTo(-80, 152 + op * 16, -30, 150, 10, 160); g.quadraticCurveTo(44, 170, 67, 200); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-130, 90); g.bezierCurveTo(-122, 80, -104, 82, -88, 92); g.bezierCurveTo(-100, 100, -118, 100, -130, 98); g.closePath(); g.fill();   // moustache
    g.fillStyle = L.hairH; g.globalAlpha *= 0.55; ell(g, 30, -222, 74, 16, -0.15); g.fill(); g.globalAlpha /= 0.55;
    // sunglasses pushed up on his hair
    g.fillStyle = '#16181d'; g.beginPath(); g.moveTo(-96, -198); g.quadraticCurveTo(-40, -232, 34, -222); g.lineTo(44, -198); g.quadraticCurveTo(-30, -206, -90, -180); g.closePath(); g.fill();
    g.strokeStyle = '#16181d'; g.lineWidth = 7; g.beginPath(); g.moveTo(36, -212); g.lineTo(100, -130); g.stroke();
    g.fillStyle = 'rgba(120,180,255,0.45)'; ell(g, -48, -210, 26, 7, -0.25); g.fill();
  }

  // ------------------------------------------------------------------ arms and hands
  // two bones: shoulder S to wrist target T with upper a and fore b; the elbow bends toward the pole side (+1/-1); the reach is
  // held between 30 % and 97 % of a + b, so the arm never straightens past its length or folds flat
  function elbowOf(S, T, a, b, side) {
    let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy) || 1e-6;
    const dmax = (a + b) * 0.97, dmin = Math.abs(a - b) + (a + b) * 0.3;
    const dd = clamp(d, dmin, dmax), ux = dx / d, uy = dy / d;
    const W = [S[0] + ux * dd, S[1] + uy * dd];
    const ca = (a * a + dd * dd - b * b) / (2 * a * dd), ang = Math.acos(clamp(ca, -1, 1));
    const base = Math.atan2(uy, ux) + side * ang;
    return { E: [S[0] + Math.cos(base) * a, S[1] + Math.sin(base) * a], W };
  }
  // a tapered limb from P to Q (widths w0 -> w1), shaded across
  function limb(g, P, Q, w0, w1, col, colD) {
    const dx = Q[0] - P[0], dy = Q[1] - P[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    g.fillStyle = colD ? lg(g, P[0] + nx * w0 / 2, P[1] + ny * w0 / 2, P[0] - nx * w0 / 2, P[1] - ny * w0 / 2, [0, col], [1, colD]) : col;
    g.beginPath();
    g.moveTo(P[0] + nx * w0 / 2, P[1] + ny * w0 / 2); g.lineTo(Q[0] + nx * w1 / 2, Q[1] + ny * w1 / 2);
    g.lineTo(Q[0] - nx * w1 / 2, Q[1] - ny * w1 / 2); g.lineTo(P[0] - nx * w0 / 2, P[1] - ny * w0 / 2); g.closePath(); g.fill();
    g.beginPath(); g.arc(P[0], P[1], w0 / 2, 0, TAU); g.fill();
    g.beginPath(); g.arc(Q[0], Q[1], w1 / 2, 0, TAU); g.fill();
  }
  // one arm drawn: sleeve over the upper arm (and the forearm if long), skin below, the hand pose at the wrist turned along the forearm
  function arm(g, S, T, o) {
    const { E, W } = o.E ? { E: o.E, W: T } : elbowOf(S, T, o.a, o.b, o.side);     // o.E: a keyed elbow (no solving), T the wrist
    const sleeve = o.sleeve, s = o.w;
    limb(g, S, E, s * 1.05, s * 0.9, o.long ? sleeve : sleeve, o.sleeveD);
    if (!o.long) { const M = [lerp(S[0], E[0], 0.62), lerp(S[1], E[1], 0.62)]; limb(g, M, E, s * 0.82, s * 0.78, o.skin, o.skinD); }
    limb(g, E, W, s * 0.86, s * 0.72, o.long ? sleeve : o.skin, o.long ? o.sleeveD : o.skinD);
    if (o.long) { const C0 = [lerp(E[0], W[0], 0.88), lerp(E[1], W[1], 0.88)]; limb(g, C0, W, s * 0.7, s * 0.66, o.skin, o.skinD); }
    const ang = Math.atan2(W[1] - E[1], W[0] - E[0]);
    hand(g, o.pose, W[0], W[1], o.hs ?? s * 0.024, o.rot ?? ang, o);
    return { E, W };
  }
  // fixed hand poses, drawn whole and swapped whole (never morphed). Frame: the wrist at the origin, the hand pointing along +x,
  // the palm's side given by o.flip (+1 / -1). Size 1 = a hand about 48 px long.
  function hand(g, pose, x, y, s, rot, o = {}) {
    const sk = o.skin, skD = o.skinD, fl = o.flip ?? 1;
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s * fl);
    const palm = () => { g.fillStyle = lg(g, 0, -14, 0, 14, [0, sk], [1, skD]); };
    if (pose === 'grip') {                       // closed round a wheel rim or a cup: the knuckles' row, the thumb over
      palm(); R(g, -2, -15, 30, 30, 12); g.fill();
      g.fillStyle = skD; for (let i = 0; i < 4; i++) { R(g, 22, -14 + i * 7.4, 12, 7, 3.5); g.fill(); }
      g.fillStyle = sk; R(g, 6, -19, 22, 9, 4.5); g.fill();
    } else if (pose === 'open') {                // palm out, fingers up, spread a little ("what?")
      palm(); R(g, -2, -16, 30, 32, 12); g.fill();
      g.fillStyle = sk; for (let i = 0; i < 4; i++) { g.save(); g.translate(26, -12 + i * 8); g.rotate((i - 1.5) * 0.12); R(g, 0, -3.5, 26 - Math.abs(i - 1.2) * 3, 7.5, 3.75); g.fill(); g.restore(); }
      g.save(); g.translate(10, 15); g.rotate(0.9); R(g, 0, -4, 20, 8, 4); g.fill(); g.restore();
      g.fillStyle = 'rgba(90,40,20,0.18)'; ell(g, 14, 0, 9, 11); g.fill();
    } else if (pose === 'point') {               // the index out, the rest curled, the thumb along
      palm(); R(g, -2, -14, 28, 28, 11); g.fill();
      g.fillStyle = sk; R(g, 24, -13, 34, 8, 4); g.fill();
      g.fillStyle = skD; for (let i = 1; i < 4; i++) { R(g, 22, -12 + i * 7.6, 11, 7, 3.5); g.fill(); }
      g.fillStyle = sk; g.save(); g.translate(8, -14); g.rotate(-0.25); R(g, 0, -4, 20, 8, 4); g.fill(); g.restore();
    } else if (pose === 'phone') {               // a phone held flat to the ear: the fingers round its back, the thumb at its edge
      g.save(); g.translate(18, 0); g.rotate(-0.1);
      if (o.phoneTurn) { g.translate(4, 0); g.rotate(o.phoneTurn * Math.PI / 2); g.translate(-4, 0); }   // turned along the hand, on its way into a pocket
      R(g, -6, -26, 20, 52, 4); g.fillStyle = o.case || '#e2342f'; g.fill();
      g.restore();
      palm(); R(g, -2, -14, 28, 28, 11); g.fill();
      g.fillStyle = skD; for (let i = 0; i < 4; i++) { R(g, 20, -14 + i * 7.4, 12, 7, 3.5); g.fill(); }
    } else if (pose === 'hold') {                // a phone held out in the palm, screen to us (the pick's cards, the memory)
      g.save(); g.translate(24, -2); g.rotate(-Math.PI / 2 * 0); R(g, -2, -30, 34, 60, 6); g.fillStyle = '#1b1f27'; g.fill();
      R(g, 2, -25, 26, 50, 4); g.fillStyle = o.screen || '#7fd3ff'; g.fill(); g.restore();
      palm(); R(g, -2, -14, 26, 28, 11); g.fill();
      g.fillStyle = sk; R(g, 14, 12, 28, 8, 4); g.fill(); R(g, 16, -19, 22, 8, 4); g.fill();
    } else if (pose === 'pen') {                 // writing: a pen between the thumb and the curled fingers
      g.save(); g.translate(26, 2); g.rotate(0.6); R(g, -4, -2, 46, 6, 3); g.fillStyle = '#1d3fa6'; g.fill(); g.restore();
      palm(); R(g, -2, -14, 28, 28, 11); g.fill();
      g.fillStyle = skD; for (let i = 0; i < 4; i++) { R(g, 20, -12 + i * 6.8, 11, 6.4, 3.2); g.fill(); }
      g.fillStyle = sk; R(g, 10, -18, 22, 8, 4); g.fill();
    } else if (pose === 'flat') {                // relaxed, fingers together, a little curl
      palm(); R(g, -2, -13, 30, 26, 11); g.fill();
      g.fillStyle = sk; R(g, 22, -12, 22, 24, 10); g.fill();
      g.fillStyle = 'rgba(90,40,20,0.2)'; for (let i = 1; i < 4; i++) { g.fillRect(28, -12 + i * 6, 14, 1.4); }
    }
    g.restore();
  }

  // ------------------------------------------------------------------ the woman in her yellow car, from the front
  // (x, y) = the car's bottom centre on the road, s = scale (1 = about 380 px wide). o: tw (world clock), sing, react, hands
  function herCar(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const dent = o.dent ?? 0, rock = o.rock ?? 0;
    g.rotate(rock * 0.02);
    // shadow
    g.fillStyle = 'rgba(30,40,60,0.28)'; ell(g, 0, 0, 210, 22); g.fill();
    // wheels
    g.fillStyle = '#1d1f25'; R(g, -176, -66, 58, 70, 16); g.fill(); R(g, 118, -66, 58, 70, 16); g.fill();
    // the body
    const Y = '#ffc928', YD = '#e3a40c', YH = '#ffe37a';
    g.fillStyle = lg(g, -190, -250, 190, -20, [0, YH], [0.5, Y], [1, YD]);
    g.beginPath(); g.moveTo(-190, -40); g.lineTo(-196, -150); g.quadraticCurveTo(-190, -196, -150, -204); g.lineTo(150, -204); g.quadraticCurveTo(190, -196, 196, -150);
    g.lineTo(190 - dent * 10, -40); g.quadraticCurveTo(180, -18, 150, -16); g.lineTo(-150, -16); g.quadraticCurveTo(-180, -18, -190, -40); g.closePath(); g.fill();
    // the cabin: pillars and roof
    g.fillStyle = lg(g, 0, -380, 0, -200, [0, YH], [1, Y]);
    g.beginPath(); g.moveTo(-160, -204); g.lineTo(-128, -356); g.quadraticCurveTo(-120, -376, -96, -378); g.lineTo(96, -378); g.quadraticCurveTo(120, -376, 128, -356); g.lineTo(160, -204); g.closePath(); g.fill();
    // inside the cabin (the windscreen's hole): the seat, then her, then the glass
    g.save();
    g.beginPath(); g.moveTo(-138, -212); g.lineTo(-112, -344); g.quadraticCurveTo(-106, -358, -88, -358); g.lineTo(88, -358); g.quadraticCurveTo(106, -358, 112, -344); g.lineTo(138, -212); g.closePath();
    g.fillStyle = '#3a4a5e'; g.fill(); g.clip();
    g.fillStyle = '#2b3646'; R(g, -128, -330, 110, 140, 30); g.fill(); R(g, 18, -330, 110, 140, 30); g.fill();   // two seats
    if (o.her !== false) herInside(g, o);
    // the glass: a faint sky reflection in two bands, kept clear over her face and hands
    g.fillStyle = 'rgba(200,235,255,0.12)'; g.fillRect(-150, -370, 300, 170);
    g.fillStyle = 'rgba(255,255,255,0.22)'; poly(g, [[-140, -360], [-100, -360], [-170, -210], [-200, -210]]); g.fill();
    g.restore();
    // the dashboard edge and the wiper
    g.fillStyle = YD; R(g, -150, -214, 300, 14, 6); g.fill();
    const wiper = () => { g.strokeStyle = '#1d1f25'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-110, -208); g.lineTo(-10, -222); g.stroke(); };
    if (!o.ticket) wiper();
    if (o.ticket) { g.save(); g.translate(-40, -232); g.rotate(-0.08); { const tk = o.ticket === true ? 1 : o.ticket; g.scale(tk, tk); } g.fillStyle = 'rgba(30,40,60,0.25)'; R(g, -52, -40, 108, 74, 5); g.fill(); g.fillStyle = '#fffdf2'; R(g, -56, -44, 108, 74, 5); g.fill(); g.fillStyle = '#e2301a'; g.fillRect(-56, -44, 108, 27); txt(g, 'AT FAULT', -2, -23, 22, '#ffffff', { align: 'center', kind: 'semi' }); g.fillStyle = 'rgba(30,40,60,0.5)'; for (let i = 0; i < 3; i++) g.fillRect(-44, -6 + i * 11, 80 - i * 16, 4); g.restore(); wiper(); }   // the wiper across it: tucked under, not a sticker
    // headlights, grille, bumper (dented on her left, our right)
    for (const k of [-1, 1]) { ell(g, k * 130, -112, 36, 30); g.fillStyle = '#fff6d6'; g.fill(); ell(g, k * 130, -112, 22, 18); g.fillStyle = '#ffe9a6'; g.fill(); }
    g.fillStyle = '#2b2f38'; R(g, -70, -96, 140, 34, 12); g.fill();
    g.fillStyle = '#d7dbe3';
    g.beginPath(); g.moveTo(-200, -56); g.lineTo(200 - dent * 8, -56 + dent * 4); g.lineTo(196 - dent * 8, -20 + dent * 2); g.lineTo(-196, -20); g.closePath(); g.fill(); if (dent > 0) { g.fillStyle = 'rgba(60,40,20,0.18)'; ell(g, 168, -40, 26, 14); g.fill(); }
    if (dent > 0) { g.strokeStyle = 'rgba(60,40,20,0.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(176, -150); g.quadraticCurveTo(164, -124, 180, -98); g.stroke(); }
    // her open window and the radio's notes drifting out of it (the song she's singing)
    if (o.notes) notes(g, o.notes, o.tw ?? 0);
    g.restore();
  }
  // her, behind the wheel (she sits on our right of the windscreen: a left-hand-drive car coming at us)
  function herInside(g, o) {
    const L = PEOPLE.her, tw = o.tw ?? 0;
    const hx = 52, hy = -292, hs = 0.24;
    const sway = (o.sing ?? 0) * Math.sin(tw * TAU * 1.0) * 0.05;
    const jl = o.jolt ?? 0;
    // her body and shoulders
    g.fillStyle = lg(g, 0, -262, 0, -170, [0, L.top], [1, L.topD]);
    g.beginPath(); g.moveTo(hx - 74, -170); g.bezierCurveTo(hx - 76, -232, hx - 54, -252, hx, -254); g.bezierCurveTo(hx + 54, -252, hx + 76, -232, hx + 74, -170); g.closePath(); g.fill();
    g.fillStyle = L.skinD; R(g, hx - 13, -262, 26, 16, 6); g.fill();
    // head
    g.save(); g.translate(hx + jl * 6, hy + jl * 4); g.rotate(sway + (o.shake ?? 0) * 0.12 + jl * 0.04); g.scale(hs, hs);
    face(g, L, { op: o.op ?? 0, close: o.close ?? 0, look: o.look || [0, 0], smile: o.smile ?? 0, brows: o.brows ?? 0, happy: o.happy });
    g.restore();
    // the steering wheel in front of her chest, its top above the dashboard
    const wx = hx, wy = -226;
    g.strokeStyle = '#1d1f25'; g.lineWidth = 11; ell(g, wx, wy, 66, 19); g.stroke();
    // her arms: on the wheel (10 and 2, the elbows low behind the dashboard), up and open ("what?"), or a phone at her ear (the memory)
    const up = o.handsUp ?? 0, ph = o.phoneIn ?? 0;
    for (const k of [0, 1]) {
      const side = k === 0 ? -1 : 1;
      const lift = Math.max(up, k === 0 ? ph : 0);
      const Slow = [hx + side * 64, -176], Shi = [hx + side * 50, -246];
      const S = [lerp(Slow[0], Shi[0], sstep(0, 0.6, lift)), lerp(Slow[1], Shi[1], sstep(0, 0.6, lift))];
      let T = [wx + side * 58, wy - 8], pose = 'grip', rot = side < 0 ? -1.1 : -2.05;
      if (up > 0) { T = [lerp(T[0], hx + side * 70, up), lerp(T[1], -270, up)]; if (up > 0.5) { pose = 'open'; rot = side < 0 ? -1.9 : -1.24; } }
      if (k === 0 && ph > 0) { T = [lerp(T[0], hx - 50, ph), lerp(T[1], -276, ph)]; if (ph > 0.5) { pose = 'grip'; rot = -1.45; } }
      if (k === 0 && ph > 0.5) {                  // the phone at her ear, the size of her ear and jaw, its pink case and dark glass
        const pa = sstep(0.5, 0.8, ph);
        g.save(); g.translate(hx - 48, -292); g.rotate(-0.18); g.globalAlpha *= pa; g.scale(lerp(0.6, 1, pa), lerp(0.6, 1, pa));
        R(g, -13, -27, 26, 54, 6); g.fillStyle = '#d94a8c'; g.fill(); R(g, -10, -24, 20, 48, 4); g.fillStyle = '#1b1f27'; g.fill();
        g.fillStyle = 'rgba(160,220,255,0.55)'; R(g, -8, -22, 7, 20, 3); g.fill();
        g.restore();
      }
      arm(g, S, T, { a: 36, b: 36, side: k === 0 ? -1 : 1, w: 17, sleeve: L.top, sleeveD: L.topD, skin: L.skin, skinD: L.skinD, pose, rot, hs: 0.62, flip: -side, case: '#d94a8c' });
    }
  }
  function notes(g, k, tw) {
    for (let i = 0; i < 4; i++) {
      // out of HER window (the driver's side, our right), outlined in navy so they hold over pale shopfronts at phone size
      const ph = (tw * 0.8 + i * 0.25) % 1, x = 130 + ph * 90 + Math.sin((tw + i) * 4) * 8, y = -300 - ph * 120;
      g.save(); g.globalAlpha *= k * Math.sin(ph * Math.PI); g.translate(x + 40, y + 40); g.rotate(0.2); g.scale(1.7, 1.7);
      // fade out before the safe line wherever the camera puts them (the close replay carried them to x 1060, under the buttons)
      { const m = g.getTransform(), right = m.e + 40 * Math.hypot(m.a, m.b); g.globalAlpha *= 1 - sstep(880, 940, right); }
      // filled navy heads and stems with a white edge: hollow white heads read as rings at close size
      g.fillStyle = '#1d2b44'; g.strokeStyle = '#ffffff'; g.lineWidth = 3;
      const stem = (sx, sy) => { g.beginPath(); g.rect(sx, sy, 4, 34); g.fill(); };
      ell(g, 0, 0, 11, 8, -0.4); g.stroke(); g.fill(); g.lineWidth = 2; g.strokeRect(9, -34, 4, 34); stem(9, -34); g.lineWidth = 3;
      if (i % 2) { ell(g, 22, -6, 11, 8, -0.4); g.stroke(); g.fill(); g.lineWidth = 2; g.strokeRect(31, -40, 4, 34); stem(31, -40); g.fillRect(9, -38, 26, 6); }
      g.restore();
    }
  }

  // ------------------------------------------------------------------ his blue pickup, from the side, facing left
  // (x, y) = the front bumper's bottom; s = scale (1 = about 520 long). o: tw, phoneUp (1 = at his ear), out (he's out), door
  function pickup(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const B = '#2f6fd6', BD = '#1f4fa6', BH = '#5b93ee';
    g.fillStyle = 'rgba(30,40,60,0.28)'; ell(g, 260, 2, 280, 18); g.fill();
    // the bed and body
    g.fillStyle = lg(g, 0, -190, 0, -30, [0, BH], [0.5, B], [1, BD]);
    g.beginPath(); g.moveTo(8, -40); g.lineTo(0, -120); g.quadraticCurveTo(4, -150, 40, -156); g.lineTo(170, -164); g.lineTo(196, -286); g.quadraticCurveTo(202, -300, 222, -300);
    g.lineTo(336, -300); g.quadraticCurveTo(352, -298, 356, -282); g.lineTo(364, -180); g.lineTo(530, -176); g.lineTo(536, -40); g.closePath(); g.fill();
    // the cab window, him inside it
    g.save(); g.beginPath(); g.moveTo(206, -176); g.lineTo(226, -282); g.lineTo(334, -282); g.lineTo(344, -176); g.closePath(); g.fillStyle = '#34465e'; g.fill(); g.clip();
    if (!o.out) himInside(g, o);
    g.fillStyle = 'rgba(200,235,255,0.10)'; g.fillRect(200, -290, 150, 120);
    g.restore();
    // the door seam, the handle, the mirror (dark), the bed's rail
    g.strokeStyle = 'rgba(10,30,70,0.45)'; g.lineWidth = 4; g.beginPath(); g.moveTo(196, -170); g.lineTo(196, -44); g.moveTo(350, -176); g.lineTo(352, -44); g.stroke();
    g.fillStyle = '#163a7a'; R(g, 316, -150, 26, 8, 4); g.fill();
    g.fillStyle = '#1d1f25'; R(g, 176, -214, 22, 30, 6); g.fill();
    g.fillStyle = BD; R(g, 364, -186, 172, 12, 5); g.fill();
    // wheels and arches
    for (const wx of [96, 440]) { g.fillStyle = BD; ell(g, wx, -46, 60, 58); g.fill(); g.fillStyle = '#1d1f25'; ell(g, wx, -40, 48, 48); g.fill(); g.fillStyle = '#9aa3b2'; ell(g, wx, -40, 20, 20); g.fill(); }
    // headlight and bumper (crumpled after the bump)
    const dent = o.dent ?? 0;
    g.fillStyle = '#fff6d6'; R(g, 4, -132, 22, 34, 8); g.fill();
    g.fillStyle = '#d7dbe3'; g.beginPath(); g.moveTo(-8 + dent * 10, -64); g.lineTo(90, -64); g.lineTo(90, -34); g.lineTo(-6 + dent * 8, -34); g.closePath(); g.fill();
    if (dent > 0) { g.strokeStyle = 'rgba(20,30,50,0.4)'; g.lineWidth = 4; g.beginPath(); g.moveTo(10, -62); g.lineTo(22, -50); g.lineTo(8, -40); g.stroke(); }
    // the door open (a panel swung toward us, hiding his legs as he steps out)
    if (o.door > 0) {
      const d = o.door, xr = 196 + 154 * Math.cos(d * 1.2), dy = 26 * d;
      g.fillStyle = '#22303f'; poly(g, [[198, -280], [350, -280], [352, -44], [198, -44]]); g.fill();          // the doorway
      g.fillStyle = '#3a4656'; R(g, 270, -168, 70, 90, 10); g.fill();                                           // the seat's edge
      g.fillStyle = 'rgba(52,70,94,0.95)'; poly(g, [[196, -284], [xr, -290 - dy * 0.3], [xr + 4, -176 + dy * 0.2], [196, -176]]); g.fill();
      g.fillStyle = lg(g, 196, -180, xr, -40, [0, BH], [1, BD]); poly(g, [[196, -176], [xr + 4, -176 + dy * 0.2], [xr + 6, -36 + dy], [196, -44]]); g.fill();
      g.strokeStyle = 'rgba(10,30,70,0.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(xr + 4, -290); g.lineTo(xr + 6, -36 + dy); g.stroke();
    }
    g.restore();
  }
  // him at the wheel, in profile facing left: his phone at his left ear (his near hand), his right hand on the wheel (far side)
  function himInside(g, o) {
    const L = PEOPLE.him, tw = o.tw ?? 0;
    const hx = 274, hy = -232, hs = 0.24, jl = o.jolt ?? 0;
    g.fillStyle = lg(g, 0, -200, 0, -140, [0, L.shirt], [1, L.shirtD]); R(g, 222, -206, 110, 80, 26); g.fill();
    g.strokeStyle = '#1d1f25'; g.lineWidth = 8; g.beginPath(); g.moveTo(214, -200); g.lineTo(206, -150); g.stroke();      // the wheel's rim, edge-on
    hand(g, 'grip', 214, -186, 0.6, -2.2, { skin: L.skinD, skinD: '#b07a58', flip: 1 });                                  // his right hand on the wheel (far side)
    g.save(); g.translate(hx - jl * 8, hy); g.rotate(-0.04 - jl * 0.05); g.scale(hs, hs);
    profile(g, L, { op: o.op ?? 0, close: o.close ?? 0, lookX: -4 });
    g.restore();
    // his left arm (near side): the phone at his ear
    const up = o.phoneUp ?? 1;
    const S = [290, -190];
    const T = [lerp(222, 296 - jl * 8, up), lerp(-186, -214, up)];
    arm(g, S, T, { a: 34, b: 34, side: up > 0.5 ? 1 : -1, w: 18, sleeve: L.shirt, sleeveD: L.shirtD, skin: L.skin, skinD: L.skinD, pose: up > 0.3 ? 'phone' : 'grip', rot: up > 0.3 ? -1.62 : -2.6, hs: 0.62, flip: 1, case: '#e2342f' });
  }

  // ------------------------------------------------------------------ standing people (full figures, side or front)
  // the man on his feet, side-on facing left (his left side to us). (x, y) = between his feet on the ground, s: 1 = 330 tall.
  // o: walk (phase, 0 = standing), lean, phone (0 = at his ear .. 1 = in his back pocket), point (0..1), op (talking)
  function himStanding(g, x, y, s, o = {}) {
    const L = PEOPLE.him;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(30,40,60,0.25)'; ell(g, 0, 0, 70, 10); g.fill();
    const ph = o.walk ?? 0, st = Math.sin(ph * TAU), bob = Math.abs(Math.cos(ph * TAU)) * 4 * (o.walking ?? 0);
    // legs (two bones each, the knee bends forward = left)
    const hip = [8, -150 - bob];
    for (const k of [1, -1]) {
      const sw = (o.walking ?? 0) * st * k;
      const foot = [hip[0] + sw * 34 + (k === 1 ? 16 : -12), -4 + Math.max(0, -sw) * 10];
      const { E } = elbowOf(hip, foot, 76, 74, 1);
      g.globalAlpha *= k === 1 ? 0.85 : 1;
      limb(g, hip, E, 34, 28, k === 1 ? L.jeansD : L.jeans); limb(g, E, foot, 28, 22, k === 1 ? L.jeansD : L.jeans);
      g.fillStyle = '#2a2a30'; R(g, foot[0] - 30, foot[1] - 12, 44, 16, 7); g.fill();
      g.globalAlpha /= k === 1 ? 0.85 : 1;
    }
    // the far arm (his right), mostly behind him
    const lean = o.lean ?? 0;
    const sh = [14 - lean * 10, -248 - bob], shF = [26 - lean * 10, -252 - bob];
    arm(g, shF, [shF[0] - 20, shF[1] + 78], { a: 52, b: 50, side: -1, w: 24, sleeve: L.shirtD, sleeveD: '#a2350f', skin: L.skinD, skinD: '#b07a58', pose: 'flat', hs: 0.9, flip: 1 });
    // torso (a polo shirt), turned side-on
    g.save(); g.translate(0, -bob); g.rotate(-lean * 0.08);
    g.fillStyle = lg(g, -40, -260, 40, -140, [0, L.shirt], [1, L.shirtD]);
    g.beginPath(); g.moveTo(-26, -150); g.bezierCurveTo(-36, -200, -40, -250, -10, -268); g.lineTo(30, -268); g.bezierCurveTo(52, -250, 50, -200, 40, -150); g.closePath(); g.fill();
    g.fillStyle = L.jeans; R(g, -26, -160, 66, 18, 6); g.fill();
    // the back pocket and the phone in it (o.phone > 0.8: in the pocket, its screen lit)
    g.fillStyle = L.jeansD; R(g, 22, -150, 22, 26, 4); g.fill();
    g.restore();
    if ((o.claim ?? 0) > 0) {                   // what he's telling the officer: a phone (hers: pink), in a speech bubble off his mouth
      const c = o.claim, sc = 0.6 + 0.4 * Math.min(1, c * 1.6);
      g.save(); g.translate(-96, -396 - bob); g.scale(sc, sc); g.globalAlpha *= Math.min(1, c * 3);
      g.fillStyle = '#ffffff'; g.strokeStyle = 'rgba(19,33,58,0.85)'; g.lineWidth = 5;
      g.beginPath(); g.ellipse(0, 0, 62, 50, 0, 0, TAU); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(34, 34); g.lineTo(70, 82); g.lineTo(8, 46); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(34, 36); g.lineTo(70, 82); g.lineTo(10, 48); g.stroke();
      R(g, -15, -32, 30, 60, 7); g.fillStyle = '#d94a8c'; g.fill(); R(g, -11, -27, 22, 48, 4); g.fillStyle = '#1b1f27'; g.fill();
      g.fillStyle = '#e2301a'; txt(g, '!', 34, 2, 52, '#e2301a', { align: 'center', kind: 'cond' });
      g.restore();
    }
    // head (profile)
    g.save(); g.translate(-6 - lean * 14, -300 - bob); g.rotate(-0.02 - lean * 0.06); g.scale(0.27, 0.27);
    profile(g, L, { op: o.op ?? 0, brow: o.brow ?? 0 });
    g.restore();
    // the near arm (his left): keyed poses for the elbow and the wrist, eased between (minimum jerk), the elbow kept low:
    // EAR (the phone at his ear) -> BACK (swinging down past his hip) -> POCKET -> POINT (straight out at her). On the way down the
    // phone turns along his hand, so at POCKET it sits exactly where the pocketed phone is drawn: the hand lets go and it stays put
    const phone = o.phone ?? 0, point = o.point ?? 0;
    const P = {
      // BACK kept in close (at 70 the phone swung out to x 955 on screen, past the safe line)
      ear: { E: [-18, -204], W: [2, -258] }, back: { E: [36, -210], W: [58, -176] }, pocket: { E: [48, -214], W: [39, -174] },
      lift: { E: [-4, -222], W: [-34, -230] }, point: { E: [-38, -250], W: [-92, -262] },
    };
    const mix = (A, B2, u) => ({ E: [lerp(A.E[0], B2.E[0], u), lerp(A.E[1], B2.E[1], u)], W: [lerp(A.W[0], B2.W[0], u), lerp(A.W[1], B2.W[1], u)] });
    const eb = (u) => 0.6 * u + 0.4 * mj(u);      // the phone's own key is already eased: a second full ease bunched the swing into two frames
    let J, pose, rot;
    if (point > 0) { J = point < 0.5 ? mix(P.pocket, P.lift, eb(point / 0.5)) : mix(P.lift, P.point, eb((point - 0.5) / 0.5)); pose = point > 0.35 ? 'point' : 'flat'; }
    else { J = phone < 0.5 ? mix(P.ear, P.back, eb(phone / 0.5)) : mix(P.back, P.pocket, eb((phone - 0.5) / 0.5)); pose = phone < 0.92 ? 'phone' : 'flat'; }
    const Sh = [sh[0], sh[1]], E = [J.E[0], J.E[1] - bob], Wr = [J.W[0], J.W[1] - bob];
    limb(g, Sh, E, 26 * 1.05, 26 * 0.9, L.shirt, L.shirtD);
    limb(g, [lerp(Sh[0], E[0], 0.62), lerp(Sh[1], E[1], 0.62)], E, 26 * 0.82, 26 * 0.78, L.skin, L.skinD);
    limb(g, E, Wr, 26 * 0.86, 26 * 0.72, L.skin, L.skinD);
    rot = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]);
    hand(g, pose, Wr[0], Wr[1], 0.95, rot, { skin: L.skin, skinD: L.skinD, flip: Math.cos(rot) < 0 ? -1 : 1, case: '#e2342f', phoneTurn: pose === 'phone' ? sstep(0.55, 0.9, phone) : 0 });
    if (phone >= 0.92 || point > 0) {           // the phone in his back pocket, its top out and its screen lit (over the hand that let go of it)
      g.save(); g.translate(0, -bob); g.rotate(-(o.lean ?? 0) * 0.08);          // with his torso, so the pocket and the phone stay together
      g.save(); g.translate(32, -150); g.rotate(0.12); R(g, -9, -20, 20, 34, 4); g.fillStyle = '#e2342f'; g.fill(); R(g, -6, -17, 14, 12, 2); g.fillStyle = '#9fe3ff'; g.fill(); g.restore();
      g.fillStyle = L.jeansD; R(g, 22, -150, 22, 26, 4); g.fill();               // the pocket over its lower half: in the pocket, not stuck on his hip
      g.restore();
    }
    g.restore();
  }
  // the officer standing: o.face = 0 back to us .. 1 facing us (a turn: the body narrows, the back of the head cross-fades into the face
  // from the side), o.headTurn (-1 left .. 1 right, his head alone), o.walk, o.write (pen moving), o.ticket (an arm out with the slip)
  function copStanding(g, x, y, s, o = {}) {
    const L = PEOPLE.cop;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(30,40,60,0.25)'; ell(g, 0, 0, 76, 11); g.fill();
    const f = o.face ?? 1, wide = Math.abs(f * 2 - 1);          // 1 at front or back, 0 side-on
    const ph = o.walk ?? 0, walking = o.walking ?? 0, st = Math.sin(ph * TAU), bob = Math.abs(Math.cos(ph * TAU)) * 4 * walking;
    for (const k of [-1, 1]) {                                  // legs: navy trousers, black shoes
      const sw = walking * st * k;
      const hipx = k * 18 * lerp(0.35, 1, wide), foot = [hipx + sw * 26, -4 + Math.max(0, -sw) * 8];
      limb(g, [hipx, -150 - bob], [lerp(hipx, foot[0], 0.5) + sw * 4, -76 - bob * 0.5], 34, 30, L.navyD); limb(g, [lerp(hipx, foot[0], 0.5) + sw * 4, -76 - bob * 0.5], foot, 30, 26, L.navyD);
      g.fillStyle = '#121212'; R(g, foot[0] - 20, foot[1] - 12, 40, 16, 7); g.fill();
    }
    g.save(); g.translate(0, -bob);
    const tw = lerp(0.62, 1, wide);
    g.fillStyle = lg(g, -60, -280, 60, -140, [0, L.navyH], [1, L.navy]);
    g.beginPath(); g.moveTo(-50 * tw, -146); g.bezierCurveTo(-62 * tw, -200, -64 * tw, -262, -40 * tw, -276); g.lineTo(40 * tw, -276); g.bezierCurveTo(64 * tw, -262, 62 * tw, -200, 50 * tw, -146); g.closePath(); g.fill();
    g.fillStyle = '#121212'; R(g, -52 * tw, -158, 104 * tw, 16, 5); g.fill();            // belt
    if (f > 0.5) { g.fillStyle = '#e8c45a'; ell(g, -24 * tw, -234, 9, 11); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -272); g.lineTo(0, -160); g.stroke(); }
    g.restore();
    // arms: writing on a pad held at his chest (front or back), or holding the ticket out, or hanging
    // turning, the arms and the pad squash with the body (tw) and swap whole, back to front, at side-on, where he's narrowest
    const w = o.write ?? 0, out = o.ticket ?? 0;
    const shL = [-44, -262 - bob], shR = [44, -262 - bob];
    const padP = [lerp(-10, 0, f), -200 - bob];
    g.save(); g.scale(tw, 1);
    if (f >= 0.5) {
      arm(g, shL, [padP[0] - 18, padP[1] + 12], { a: 50, b: 46, side: 1, w: 24, sleeve: L.navy, sleeveD: L.navyD, skin: L.skin, skinD: L.skinD, pose: 'flat', rot: 0.4, hs: 0.9, long: true });
      g.fillStyle = '#fffdf2'; R(g, padP[0] - 26, padP[1] - 34, 52, 64, 4); g.fill(); g.fillStyle = '#c9d3e6'; g.fillRect(padP[0] - 26, padP[1] - 34, 52, 8);
      const pen = [padP[0] + 10 + Math.sin(w * 40) * 8 * (w > 0 ? 1 : 0), padP[1] + 4 + Math.cos(w * 33) * 5 * (w > 0 ? 1 : 0)];
      // the ticket: his hand leaves the pad with the slip (the pen still in it), drops and swings out to his side, then up to her
      // windscreen, the elbow out and down all the way; back the same way. Keyed joint angles (upper arm al, forearm be, absolute),
      // eased through three key poses: WRITING (the elbow down at his side) -> OUT (hand out at shoulder height) -> REACH
      let Ea, Wa, rotH;
      if (out > 0) {
        const q = (v0, v1, v2, x) => v0 + (-3 * v0 + 4 * v1 - v2) * x + (2 * v0 - 4 * v1 + 2 * v2) * x * x;   // a smooth curve through the three
        const al = q(1.43, 0.64, -0.87, out), be = q(2.68, -0.97, -1.88, out);
        Ea = [shR[0] + 50 * Math.cos(al), shR[1] + 50 * Math.sin(al)]; Wa = [Ea[0] + 46 * Math.cos(be), Ea[1] + 46 * Math.sin(be)];
        rotH = lerp(2.6, be, sstep(0, 0.1, out));
      } else { ({ E: Ea, W: Wa } = elbowOf(shR, pen, 50, 46, -1)); rotH = 2.6; }
      arm(g, shR, Wa, { E: Ea, w: 24, sleeve: L.navy, sleeveD: L.navyD, skin: L.skin, skinD: L.skinD, pose: 'pen', rot: rotH, hs: 0.9, long: true });
      const tear = sstep(0.04, 0.22, out);                              // the slip peels off the pad as the hand leaves it
      if (tear > 0 && o.held !== false) { g.save(); g.translate(Wa[0] + 30, Wa[1] - 4); g.rotate(-0.15); g.scale(tear, tear); g.fillStyle = '#fffdf2'; R(g, -22, -16, 44, 30, 3); g.fill(); g.fillStyle = '#e2301a'; g.fillRect(-22, -16, 44, 6); g.restore(); }
    } else {
      // seen from behind: the elbows out at his sides, the pad and pen hidden in front of him
      limb(g, shL, [shL[0] - 8, shL[1] + 52], 24, 21, L.navyD); limb(g, [shL[0] - 8, shL[1] + 52], [shL[0] + 2, shL[1] + 92], 21, 18, L.navyD);
      limb(g, shR, [shR[0] + 8, shR[1] + 52], 24, 21, L.navyD); limb(g, [shR[0] + 8, shR[1] + 52], [shR[0] - 2, shR[1] + 92], 21, 18, L.navyD);
    }
    g.restore();
    // the head: the back of the head and cap, or the face; turning, it squashes to side-on width and swaps whole there
    g.save(); g.translate((o.headTurn ?? 0) * 6, -318 - bob + (o.down ? 6 : 0)); g.rotate((o.headTurn ?? 0) * 0.08); g.scale(0.22, o.down ? 0.2 : 0.22);
    const hx = lerp(0.55, 1, wide);
    if (f < 0.5) { g.save(); g.scale(hx, 1); copBack(g, L); g.restore(); }
    else { g.save(); g.translate((o.headTurn ?? 0) * 40, 0); g.scale(hx, 1); face(g, L, { op: o.op ?? 0, look: o.look || [0, 0], brows: o.brows ?? 0, close: o.down ? 0.55 : (o.close ?? 0) }); g.restore(); }
    g.restore();
    g.restore();
  }
  function copBack(g, L) {
    ell(g, 0, -30, 186, 230); g.fillStyle = L.hair; g.fill();
    for (const k of [-1, 1]) { ell(g, k * 186, -10, 24, 40); g.fillStyle = L.skinD; g.fill(); }
    g.fillStyle = L.skinD; R(g, -90, 140, 180, 90, 30); g.fill();
    g.fillStyle = lg(g, -200, -360, 200, -120, [0, L.navyH], [1, L.navyD]);
    g.beginPath(); g.moveTo(-196, -130); g.bezierCurveTo(-240, -300, -150, -360, 0, -360); g.bezierCurveTo(150, -360, 240, -300, 196, -130); g.closePath(); g.fill();
    g.fillStyle = '#101a30'; R(g, -194, -170, 388, 48, 10); g.fill();
  }

  // ------------------------------------------------------------------ the officer close up, leaning in to your table
  // (x, y) = the bridge of his nose; s: 1 = a 372-wide face. o: op (talking), lean, pad (0..1 notepad raised), look, brows
  function copBust(g, x, y, s, o = {}) {
    const L = PEOPLE.cop;
    g.save(); g.translate(x, y); g.scale(s, s);
    // shoulders and uniform
    g.fillStyle = lg(g, -500, 260, 500, 900, [0, L.navyH], [0.5, L.navy], [1, L.navyD]);
    g.beginPath(); g.moveTo(-560, 1200); g.lineTo(-560, 620); g.bezierCurveTo(-560, 380, -380, 300, -150, 280); g.lineTo(150, 280); g.bezierCurveTo(380, 300, 560, 380, 560, 620); g.lineTo(560, 1200); g.closePath(); g.fill();
    g.fillStyle = L.navyD; g.beginPath(); g.moveTo(-150, 280); g.lineTo(0, 470); g.lineTo(150, 280); g.closePath(); g.fill();
    g.fillStyle = '#e9eef6'; g.beginPath(); g.moveTo(-110, 282); g.lineTo(0, 430); g.lineTo(110, 282); g.lineTo(70, 280); g.lineTo(0, 370); g.lineTo(-70, 280); g.closePath(); g.fill();
    // the chest badge out by his arm and a plain pocket flap (a badge and a gold button either side of the close-up's caption read as
    // bullets: "•HER PHONE IN?•")
    g.fillStyle = '#e8c45a'; ell(g, -345, 520, 44, 54); g.fill(); ell(g, -345, 520, 24, 30); g.fillStyle = '#c9982c'; g.fill();
    g.fillStyle = L.navyD; R(g, 210, 450, 170, 120, 14); g.fill();
    // neck and head
    g.fillStyle = lg(g, -80, 0, 80, 0, [0, L.skinD], [0.55, L.skin], [1, L.skinD]);
    g.beginPath(); g.moveTo(-74, 150); g.lineTo(-90, 300); g.quadraticCurveTo(0, 360, 90, 300); g.lineTo(74, 150); g.closePath(); g.fill();
    g.save(); g.rotate(o.tilt ?? 0);
    face(g, L, { op: o.op ?? 0, look: o.look || [0, 0], brows: o.brows ?? 0, close: o.close ?? 0, frown: o.frown ?? 0 });
    g.restore();
    g.restore();
  }

  // ------------------------------------------------------------------ the world: sky, shops, roads, the parked car, the bus stop
  const VP = [500, 690];
  function sky(g) {
    g.fillStyle = lg(g, 0, 0, 0, 760, [0, '#3cb4f0'], [0.7, '#8fd6fb'], [1, '#c4ecff']); g.fillRect(-400, -400, 1880, 1160);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    for (const [x, y, k] of [[130, 600, 1], [820, 560, 0.8], [520, 470, 0.6]]) { ell(g, x, y, 90 * k, 34 * k); g.fill(); ell(g, x - 50 * k, y + 8, 60 * k, 26 * k); g.fill(); ell(g, x + 56 * k, y + 10, 64 * k, 24 * k); g.fill(); }
    
  }
  function shop(g, x0, x1, top, base, col, colD, sign, awn) {
    g.fillStyle = col; g.fillRect(x0, top, x1 - x0, base - top);
    g.fillStyle = colD; g.fillRect(x0, top, x1 - x0, 18);
    // upper windows
    g.fillStyle = 'rgba(255,255,255,0.85)';
    const n = Math.max(2, Math.round((x1 - x0) / 90));
    for (let i = 0; i < n; i++) { const wx = x0 + (i + 0.5) * (x1 - x0) / n; R(g, wx - 24, top + 40, 48, 62, 6); g.fill(); g.fillStyle = 'rgba(70,130,190,0.55)'; R(g, wx - 18, top + 46, 36, 50, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,0.85)'; }
    // the shopfront: an awning, a sign, a big window, a door
    const sy = base - 200;
    g.fillStyle = '#fbf7ec'; R(g, x0 + 16, sy - 58, x1 - x0 - 32, 48, 6); g.fill();
    txt(g, sign, (x0 + x1) / 2, sy - 20, 38, colD, { align: 'center', kind: 'cond', fit: x1 - x0 - 50, bg: true });
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fbf7ec' : awn; g.beginPath(); const ax = x0 + 6 + i * (x1 - x0 - 12) / 8, aw = (x1 - x0 - 12) / 8; g.moveTo(ax, sy); g.lineTo(ax + aw, sy); g.lineTo(ax + aw + 4, sy + 40); g.quadraticCurveTo(ax + aw / 2, sy + 52, ax - 4, sy + 40); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(40,60,90,0.8)'; R(g, x0 + 24, sy + 56, (x1 - x0) * 0.55, base - sy - 66, 4); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.25)'; poly(g, [[x0 + 30, sy + 60], [x0 + 70, sy + 60], [x0 + 40, base - 14], [x0 + 30, base - 14]]); g.fill();
    g.fillStyle = colD; R(g, x1 - (x1 - x0) * 0.32, sy + 70, (x1 - x0) * 0.2, base - sy - 70, 4); g.fill();
  }
  function tree(g, x, y, s) {
    g.fillStyle = '#7a5232'; g.fillRect(x - 6 * s, y - 70 * s, 12 * s, 70 * s);
    g.fillStyle = '#3fae5c'; ell(g, x, y - 100 * s, 46 * s, 44 * s); g.fill(); g.fillStyle = '#5cc876'; ell(g, x - 14 * s, y - 112 * s, 26 * s, 22 * s); g.fill();
  }
  // the man with the mole and the maroon cap: small, soft, at the bus stop far up the road, sipping from a paper cup
  function moleGuy(g, x, y, s, tw) {
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= 0.82;
    g.fillStyle = '#2f3d52'; R(g, -14, -60, 12, 60, 5); g.fill(); R(g, 2, -60, 12, 60, 5); g.fill();
    g.fillStyle = '#2f8f6e'; R(g, -20, -118, 40, 64, 14); g.fill();
    g.fillStyle = '#b27a54'; ell(g, 0, -138, 16, 19); g.fill();
    g.fillStyle = '#7c1d2c'; g.beginPath(); g.ellipse(0, -148, 17, 11, 0, Math.PI, 0); g.fill(); R(g, -26, -150, 22, 6, 3); g.fill();     // the cap, brim to the left
    g.fillStyle = '#2a1710'; ell(g, 6, -132, 2.4, 2.4); g.fill();                                                                       // the mole
    const sip = sstep(0.0, 0.4, (tw % 3.2) / 3.2) - sstep(0.55, 0.9, (tw % 3.2) / 3.2);
    g.fillStyle = '#b27a54'; R(g, 12, -108 - sip * 16, 10, 30, 5); g.fill();
    g.fillStyle = '#f3efe4'; R(g, 8, -126 - sip * 18, 14, 18, 3); g.fill();
    g.restore();
  }
  function busStop(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#2b3646'; g.fillRect(-60, -150, 6, 150); g.fillRect(54, -150, 6, 150);
    g.fillStyle = 'rgba(180,220,255,0.55)'; g.fillRect(-56, -140, 112, 110);
    g.fillStyle = '#e2301a'; R(g, -70, -170, 140, 24, 6); g.fill();
    g.fillStyle = '#2b3646'; g.fillRect(-40, -46, 80, 8);
    g.restore();
  }
  function parkedCar(g, x, y, s) {          // the car he's ticketing, side-on, grey-green (only its back half in frame)
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(30,40,60,0.25)'; ell(g, 0, 2, 240, 16); g.fill();
    g.fillStyle = lg(g, 0, -200, 0, -30, [0, '#a9c4b6'], [1, '#6f8f80']);
    g.beginPath(); g.moveTo(-230, -40); g.lineTo(-236, -120); g.lineTo(-140, -130); g.lineTo(-90, -210); g.lineTo(110, -210); g.lineTo(170, -130); g.lineTo(236, -120); g.lineTo(230, -40); g.closePath(); g.fill();
    g.fillStyle = '#34465e'; poly(g, [[-80, -196], [100, -196], [150, -134], [-126, -134]]); g.fill();
    for (const wx of [-150, 150]) { g.fillStyle = '#1d1f25'; ell(g, wx, -40, 44, 44); g.fill(); g.fillStyle = '#9aa3b2'; ell(g, wx, -40, 16, 16); g.fill(); }
    g.restore();
  }
  // the junction and everything that doesn't move. Drawn in world pixels (frame 0's camera is the identity).
  function scenery(g, tw, o = {}) {
    sky(g);
    // far up her road: the ground, small buildings and trees, the bus stop on the right sidewalk
    g.fillStyle = '#e8dcc8'; g.fillRect(-400, 690, 1880, 330);
    g.fillStyle = '#f0b9a3'; poly(g, [[282, 600], [440, 662], [440, 700], [282, 760]]); g.fill();
    g.fillStyle = '#b7d8a8'; poly(g, [[718, 600], [560, 662], [560, 700], [718, 760]]); g.fill();
    g.fillStyle = '#f0b9a3'; g.fillRect(330, 560, 120, 140); g.fillStyle = '#b7d8a8'; g.fillRect(550, 590, 120, 110);
    g.fillStyle = '#e9d9a6'; g.fillRect(440, 640, 50, 60); g.fillStyle = '#c8b6e8'; g.fillRect(510, 645, 60, 55);
    // the road up to the vanishing point, the sidewalks beside it
    g.fillStyle = '#e8dcc8'; poly(g, [[VP[0] - 14, VP[1]], [VP[0] + 14, VP[1]], [790, 1000], [210, 1000]]); g.fill();
    g.fillStyle = '#8b8f99'; poly(g, [[VP[0] - 8, VP[1]], [VP[0] + 8, VP[1]], [720, 1000], [280, 1000]]); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 6; g.setLineDash([26, 30]); g.beginPath(); g.moveTo(VP[0], VP[1] + 6); g.lineTo(500, 1000); g.stroke(); g.setLineDash([]);
    tree(g, 330, 760, 0.7); tree(g, 690, 770, 0.75); tree(g, 270, 840, 1.0);
    busStop(g, 640, 798, 0.5);
    if (o.mole) moleGuy(g, 612, 798, 0.4, tw);
    // the two blocks either side of her road, their side walls along it
    g.fillStyle = '#c76a4f'; poly(g, [[280, 600], [330, 640], [330, 900], [280, 1000]]); g.fill();
    g.fillStyle = '#6f61b8'; poly(g, [[720, 600], [670, 640], [670, 900], [720, 1000]]); g.fill();
    shop(g, -30, 140, 590, 1000, '#ff8a65', '#d9573a', 'BAKERY', '#ff6f52');
    shop(g, 140, 282, 610, 1000, '#2ec4b6', '#1a978b', 'FLOWERS', '#ff9fb6');
    shop(g, 718, 900, 600, 1000, '#9b87f5', '#6b55d6', 'BOOKS', '#ffcf3a');
    shop(g, 900, 1110, 580, 1000, '#ffcf3a', '#d79e12', 'CAFÉ', '#2ec4b6');
    // the far sidewalk, then the cross street
    g.fillStyle = '#efe4d2'; g.fillRect(-400, 1000, 1880, 34);
    g.fillStyle = '#d9ccb6'; g.fillRect(-400, 1030, 1880, 6);
    g.fillStyle = lg(g, 0, 1034, 0, 1336, [0, '#8a8e98'], [1, '#9a9ea8']); g.fillRect(-400, 1034, 1880, 302);
    // the crossing into her road, and the cross street's centre line
    g.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 6; i++) { const x = 296 + i * 74; poly(g, [[x, 1042], [x + 40, 1042], [x + 46, 1082], [x - 6, 1082]]); g.fill(); }
    g.strokeStyle = 'rgba(255,214,64,0.95)'; g.lineWidth = 8; g.setLineDash([46, 38]); g.beginPath(); g.moveTo(-400, 1188); g.lineTo(1480, 1188); g.stroke(); g.setLineDash([]);
    // the near kerb and sidewalk (your side)
    g.fillStyle = '#d6c9b2'; g.fillRect(-400, 1336, 1880, 14);
    g.fillStyle = '#efe6d6'; g.fillRect(-400, 1350, 1880, 1300);
    g.strokeStyle = 'rgba(160,140,110,0.25)'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(-60 + i * 110, 1350); g.lineTo(-90 + i * 116, 1490); g.stroke(); }
  }
  // your café table, your saucer, and your right hand round a paper cup of coffee (the arm comes in from the lower right)
  function table(g, o = {}) {
    g.fillStyle = lg(g, 0, 1450, 0, 1920, [0, '#fbfaf6'], [1, '#e6e0d4']);
    g.beginPath(); g.moveTo(-60, 1500); g.quadraticCurveTo(540, 1430, 1140, 1500); g.lineTo(1140, 1980); g.lineTo(-60, 1980); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(150,130,100,0.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-60, 1500); g.quadraticCurveTo(540, 1430, 1140, 1500); g.stroke();
    // saucer and croissant
    g.fillStyle = '#ffffff'; ell(g, 210, 1640, 140, 46); g.fill(); g.fillStyle = '#e8e4da'; ell(g, 210, 1636, 100, 30); g.fill();
    g.fillStyle = lg(g, 120, 1590, 300, 1650, [0, '#f2b25b'], [1, '#c87a2a']);
    g.beginPath(); g.moveTo(110, 1632); g.quadraticCurveTo(140, 1572, 210, 1570); g.quadraticCurveTo(280, 1572, 310, 1632); g.quadraticCurveTo(210, 1610, 110, 1632); g.fill();
    g.strokeStyle = 'rgba(150,80,20,0.5)'; g.lineWidth = 4; for (const x of [160, 210, 260]) { g.beginPath(); g.moveTo(x, 1580); g.quadraticCurveTo(x + 8, 1600, x - 2, 1624); g.stroke(); }
  }
  function coffeeHand(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.rot ?? 0); g.scale(s, s);
    const sk = '#d4a07a', skD = '#a8734f', skH = '#e7bd9a';
    // the forearm in a sleeve from the lower right
    g.fillStyle = lg(g, 100, 200, 500, 700, [0, '#5b6f9e'], [1, '#3e4f78']);
    g.beginPath(); g.moveTo(110, 150); g.bezierCurveTo(140, 110, 220, 110, 250, 150); g.lineTo(640, 640); g.lineTo(360, 820); g.closePath(); g.fill();
    // your fingers round the far side of the cup: only their tips show past its left edge
    const sl = o.slosh ?? 0;
    g.fillStyle = lg(g, -150, 0, -60, 0, [0, skD], [1, sk]);
    for (let i = 0; i < 4; i++) { R(g, -134 + i * 4, -36 + i * 40, 70, 34, 17); g.fill(); }
    // the cup: a paper cup with a lid and a sleeve (the coffee jolts at the bump: o.slosh)
    g.save(); g.translate(sl * 6, 0); g.rotate(sl * 0.03);
    g.fillStyle = lg(g, -110, 0, 110, 0, [0, '#ffffff'], [1, '#dcd6ca']);
    g.beginPath(); g.moveTo(-100, -150); g.lineTo(100, -150); g.lineTo(78, 190); g.lineTo(-78, 190); g.closePath(); g.fill();
    g.fillStyle = lg(g, -100, 0, 100, 0, [0, '#c9884d'], [1, '#9c5f2c']); poly(g, [[-92, -40], [92, -40], [84, 90], [-84, 90]]); g.fill();
    g.fillStyle = '#fbf7ec'; ell(g, -10, 26, 24, 24); g.fill(); txt(g, '♥', -10, 39, 32, '#c9884d', { align: 'center', kind: 'semi', bg: true });
    g.fillStyle = '#3d2b22'; R(g, -112, -186, 224, 40, 14); g.fill(); g.fillStyle = '#54403a'; R(g, -96, -206, 192, 26, 10); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-84, -140, 16, 90);
    g.restore();
    // the back of your hand on the cup's right, the knuckles toward the far side, the thumb across the front
    g.fillStyle = lg(g, 60, -60, 220, 160, [0, skH], [1, skD]);
    g.beginPath(); g.moveTo(70, -60); g.bezierCurveTo(130, -90, 210, -60, 222, 20); g.bezierCurveTo(232, 100, 200, 160, 140, 170); g.bezierCurveTo(100, 172, 74, 130, 70, 80); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,70,40,0.25)'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(96, -40 + i * 46); g.quadraticCurveTo(84, -26 + i * 46, 90, -8 + i * 46); g.stroke(); }
    g.save(); g.translate(118, -6); g.rotate(Math.PI + 0.18); R(g, 0, -24, 150, 48, 24); g.fillStyle = lg(g, 0, -24, 0, 24, [0, skH], [1, sk]); g.fill();
    R(g, 116, -15, 30, 30, 12); g.fillStyle = '#f2d6c0'; g.fill(); g.restore();
    g.restore();
  }

  window.D = { PEOPLE, VP, sstep, mj, key, jolt, R, ell, lg, rg, poly, txt, font, face, profile, eye, mouth, hand, arm, elbowOf, limb,
    herCar, herInside, notes, pickup, himInside, himStanding, copStanding, copBust, scenery, table, coffeeHand, moleGuy, parkedCar, tree, TAU };
})();
