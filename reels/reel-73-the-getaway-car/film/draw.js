// Reel 73 · The Getaway Car: the people (window.DRAW). film.js times and stages them.
// Copied by name from reel 52 (tag source/reel-52-the-missing-word, film/draw.js), as the Tests checklist names them: the
// canvas helpers (sstep, R, ell, lg, rg, hex, mix, rgba, capsule), mouth, eye, head, headSide, FING, POSE, LINE, hand, arm,
// coBust and coSide. fitElbow is reel 49's (tag source/reel-49-the-con, film/film.js) and life() reel 42's (tag
// source/reel-42-what-did-he-take, film/film.js). New here: two hair styles in head() ('messy', the owner's pillow hair, and
// the cyclist's 'helmet', both solid shapes in the head's own frame), the cast (MEN), the officer's and the owner's busts,
// the cyclist, the keyed arm (keyArm) and the hand-pose switch (poseAt). Our own drawings, nobody real.
// Every function draws from its arguments alone: nothing is kept between frames.
(() => {
  const { W, H, clamp, lerp, mulberry32 } = C;
  const TAU = Math.PI * 2, PI = Math.PI;

  // ------------------------------------------------------------------ the cast (all new: reel 73)
  const MEN = {
    // the officer: thirties, hair in a low bun under a dark beret, khaki uniform
    of: { skin: '#9e6c4a', skinD: '#77492f', skinH: '#bd8b66', hair: '#15100d', style: 'bun', hat: 'beret', brow: 12, browTilt: 4, jaw: 0.93, ew: 44, eh: 24, lash: true, lip: '#7e3d36', khaki: '#c2a46e', khakiD: '#93784a' },
    // the brown car's owner: forties, clean-shaven, hair squashed by the pillow, a faded green T-shirt
    ow: { skin: '#b07a53', skinD: '#87573a', skinH: '#cc9670', hair: '#1a1411', style: 'messy', brow: 15, browTilt: 6, jaw: 1.0, ew: 42, eh: 22, lip: '#86493c', shirt: '#5f8a6a' },
    // the delivery cyclist: twenties, a blue helmet, an orange-red jacket
    cy: { skin: '#94613f', skinD: '#6e4429', skinH: '#b47b55', hair: '#120d0a', style: 'none', hat: 'helmet', helmet: '#2f6db3', brow: 13, browTilt: 5, jaw: 0.95, ew: 42, eh: 22, lip: '#7a4135', jacket: '#d4552b' },
    // the season's thief (a cameo): his maroon cap and the mole on his left cheek (screen right), no beard (reel 49 on)
    thief: { skin: '#b27a54', skinD: '#8a583a', skinH: '#cf9a72', hair: '#15100c', hat: 'cap', must: 'thin', brow: 15, browTilt: 8, jaw: 0.98, ew: 43, eh: 22, mole: [84, 62], shirt: '#2f8f7a' },
  };
  MEN.sk = MEN.of;                                   // the copied hand() and arm() default to MEN.sk's skin
  const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

  const R = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); };
  const lg = (g, x0, y0, x1, y1, ...stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const rg = (g, x, y, r0, r1, ...stops) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const mix = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, '0')).join(''); };
  const rgba = (c, a) => { const [r, gg, b] = hex(c); return `rgba(${r},${gg},${b},${a})`; };
  const capsule = (g, p, q, r0, r1) => { const an = Math.atan2(q[1] - p[1], q[0] - p[0]); g.beginPath(); g.arc(p[0], p[1], r0, an + PI / 2, an - PI / 2); g.arc(q[0], q[1], r1, an - PI / 2, an + PI / 2); g.closePath(); };

  function mouth(g, cy, op, o = {}) {
    const lip = o.lip || '#7d463b';
    if (op < 0.012) {
      const w = o.w0 ?? 44, sm = o.smile || 0;
      g.lineCap = 'round'; g.strokeStyle = o.line || '#3c1d18'; g.lineWidth = o.lw0 ?? 6;
      g.beginPath(); g.moveTo(-w, cy - sm * 12 + (o.frown || 0) * 6); g.quadraticCurveTo(0, cy + 3 + sm * 13 - (o.frown || 0) * 8, w, cy - sm * 12 + (o.frown || 0) * 6); g.stroke();
      return;
    }
    const w = (lerp(36, 92, sstep(0, 0.35, op)) - 13 * sstep(0.6, 1, op)) * (o.narrow ?? 1), top = 3 + 70 * Math.pow(op, 1.1), bot = 3 + 128 * Math.pow(op, 1.15);
    const shape = () => { g.beginPath(); g.moveTo(-w, cy); g.bezierCurveTo(-w * 0.74, cy - top * 1.33, w * 0.74, cy - top * 1.33, w, cy); g.bezierCurveTo(w * 0.88, cy + bot * 1.3, -w * 0.88, cy + bot * 1.3, -w, cy); g.closePath(); };
    g.save(); shape(); g.fillStyle = lg(g, 0, cy - top, 0, cy + bot, [0, '#7c1d27'], [0.45, '#4a0d16'], [1, '#2a060c']); g.fill(); shape(); g.clip();
    const tongueY = cy + bot * 0.82, trx = w * 0.72, try_ = bot * 0.38;
    ell(g, 0, tongueY, trx, try_); g.fillStyle = lg(g, 0, tongueY - try_, 0, tongueY + try_, [0, '#ea7b82'], [1, '#b13b4a']); g.fill();
    const tb1 = Math.min(1, op * 2.6), hT = 26 * tb1, cyT = cy - top;
    g.fillStyle = '#f7f2e4'; ell(g, 0, cyT, w * 0.8, hT); g.fill();
    g.restore();
    shape(); g.strokeStyle = lip; g.lineWidth = lerp(4.5, 11, sstep(0, 0.7, op)); g.lineJoin = 'round'; g.stroke();
  }
  function eye(g, side, cx, cy, close, o = {}) {
    const w = (o.ew ?? 45) * (o.sx ?? 1), h = o.eh ?? 25, look = o.look || [0, 0], lid = o.lidC || '#231510';
    if (close < 0.92) {
      const up = h * 1.75 * (1 - close), dn = h * 1.05 * (1 - close * 0.72);
      const shape = () => { g.beginPath(); g.moveTo(cx - w, cy + 3); g.quadraticCurveTo(cx - side * 6, cy - up, cx + w, cy + 3); g.quadraticCurveTo(cx + side * 6, cy + dn, cx - w, cy + 3); g.closePath(); };
      g.save(); shape(); g.fillStyle = '#fbf7ee'; g.fill(); shape(); g.clip();
      const ix = cx + look[0] * (o.sx ?? 1), iy = cy - 3 + look[1], ir = o.ir ?? 18;
      ell(g, ix, iy, ir * (o.sx ?? 1), ir); g.fillStyle = rg(g, ix, iy, 2, ir, [0, o.iris2 || '#4f3421'], [1, o.iris || '#26170d']); g.fill();
      ell(g, ix, iy, ir * 0.52 * (o.sx ?? 1), ir * 0.52); g.fillStyle = '#060404'; g.fill();
      ell(g, ix - 6, iy - 7, 4.6, 4.6); g.fillStyle = 'rgba(255,255,255,0.92)'; g.fill();
      g.fillStyle = 'rgba(40,20,10,0.16)'; g.fillRect(cx - w, cy - up - 3, w * 2, up * 0.62);
      g.restore();
      g.strokeStyle = lid; g.lineCap = 'round'; g.lineWidth = o.lidW ?? 6.5;
      g.beginPath(); g.moveTo(cx - w, cy + 3); g.quadraticCurveTo(cx - side * 6, cy - up, cx + w, cy + 3); g.stroke();
      if (o.lash) { g.lineWidth = 3.5; for (const u of [0.2, 0.42, 0.64]) { const px = cx - w + 2 * w * (side > 0 ? u + 0.15 : 1 - u - 0.15), py = cy + 3 - up * 0.9 * Math.sin(PI * (side > 0 ? u + 0.15 : 1 - u - 0.15)); g.beginPath(); g.moveTo(px, py); g.lineTo(px + side * 9, py - 9); g.stroke(); } }
      g.strokeStyle = 'rgba(40,20,10,0.32)'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(cx - w * 0.82, cy + 4); g.quadraticCurveTo(cx + side * 6, cy + dn, cx + w * 0.82, cy + 4); g.stroke();
    } else {
      g.strokeStyle = lid; g.lineWidth = (o.lidW ?? 6.5) + 1; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - w * 0.92, cy + 1); g.quadraticCurveTo(cx, cy + 13, cx + w * 0.92, cy + 1); g.stroke();
    }
  }

  function head(g, L, o = {}) {
    const op = o.op ?? 0, close = o.close ?? 0, hw = 186 * L.jaw, drop = 104 * op, chin = 232 + drop, ey = -28, ex = 80;
    const yw = clamp(o.yaw ?? 0, -1, 1), fx = yw * 54;
    // the bun at the nape, behind everything, showing on the side the face turns away from
    if (L.style === 'bun') { const bx = -yw * hw * 0.92; g.fillStyle = L.hair; ell(g, bx, 10, 92, 84); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 6; ell(g, bx - 10, 0, 58, 50); g.stroke(); }
    // ears: the one on the side the face turns towards slides in behind the cheek
    for (const k of [-1, 1]) { const vis = 1 - clamp(k * yw * 1.6); if (vis < 0.05) continue; g.save(); g.globalAlpha *= vis; ell(g, k * (hw + 1) - fx * 0.25, -18, 25, 42, k * 0.08); g.fillStyle = L.skin; g.fill(); ell(g, k * (hw + 3) - fx * 0.25, -16, 12, 24, k * 0.08); g.fillStyle = L.skinD; g.fill(); if (L.stud) { g.fillStyle = L.stud; ell(g, k * (hw + 4) - fx * 0.25, 22, 8, 8); g.fill(); } g.restore(); }
    const path = () => {
      g.beginPath(); g.moveTo(-hw, -40);
      g.bezierCurveTo(-hw - 4, -216, -100, -266, 0, -266); g.bezierCurveTo(100, -266, hw + 4, -216, hw, -40);
      g.bezierCurveTo(hw + 4, 58, 152 - 16 * op + fx * 0.2, 150 + 44 * op, 88 - 6 * op + fx * 0.3, 205 + 82 * op);
      g.bezierCurveTo(60 + fx * 0.4, chin - 4, 28 + fx * 0.4, chin, fx * 0.4, chin); g.bezierCurveTo(-28 + fx * 0.4, chin, -60 + fx * 0.4, chin - 4, -88 + 6 * op + fx * 0.3, 205 + 82 * op);
      g.bezierCurveTo(-152 + 16 * op + fx * 0.2, 150 + 44 * op, -hw - 4, 58, -hw, -40); g.closePath();
    };
    path(); g.fillStyle = lg(g, -hw, -200, hw, 240, [0, L.skinH], [0.45, L.skin], [1, L.skinD]); g.fill();
    g.save(); path(); g.clip();
    g.fillStyle = rg(g, fx * 0.5, -40, 150, 330, [0, 'rgba(90,45,25,0)'], [1, 'rgba(90,45,25,0.3)']); g.fillRect(-300, -300, 600, 700);
    if (Math.abs(yw) > 0.02) { g.fillStyle = `rgba(90,45,25,${0.16 * Math.abs(yw)})`; g.fillRect(yw > 0 ? -hw - 10 : hw * 0.45, -300, hw * 0.6, 700); }   // the far cheek in shade
    g.restore();
    g.save(); g.translate(fx, 0);
    const sxN = 1 - 0.32 * Math.max(0, yw), sxF = 1 - 0.32 * Math.max(0, -yw);   // the eye on the turning side narrows
    const my = 118 + drop * 0.2;
    mouth(g, my, op, { lip: L.lip || '#83503f', w0: 44, frown: o.frown ?? 0, smile: o.smile ?? 0, narrow: o.narrow ?? 1 });
    if (L.must) {
      const big = L.must === 'thick', th = big ? 26 : 13, w = big ? 70 : 52;
      g.fillStyle = L.hair; g.beginPath(); g.moveTo(0, 72); g.bezierCurveTo(-18, 64, -w * 0.72, 68, -w, my - 10 + (big ? 6 : 0)); g.bezierCurveTo(-w * 0.7, 74 + th, -24, 76 + th, 0, 84 + th * 0.3); g.bezierCurveTo(24, 76 + th, w * 0.7, 74 + th, w, my - 10 + (big ? 6 : 0)); g.bezierCurveTo(w * 0.72, 68, 18, 64, 0, 72); g.closePath(); g.fill();
      if (big) { g.strokeStyle = 'rgba(255,255,255,0.1)'; g.lineWidth = 3; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 12, 80); g.quadraticCurveTo(k * 40, 84, k * 60, 106); g.stroke(); } }
    }
    const ny = 44;
    g.fillStyle = 'rgba(90,45,25,0.22)'; ell(g, 0, ny + 15, 36, 9); g.fill();
    g.strokeStyle = 'rgba(90,45,25,0.26)'; g.lineWidth = 3.5; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 22 + yw * 6, ny - 18); g.quadraticCurveTo(k * 31 + yw * 8, ny, k * 25 + yw * 8, ny + 10); g.stroke(); }
    for (const k of [-1, 1]) { ell(g, k * 13 + yw * 6, ny + 9, 8, 4.6, k * 0.25); g.fillStyle = '#4a2416'; g.fill(); }
    g.fillStyle = 'rgba(255,240,226,0.1)'; ell(g, -5 + yw * 8, ny - 8, 10, 15); g.fill();
    if (L.mole) { g.fillStyle = '#2a1710'; ell(g, L.mole[0], L.mole[1], 9.5, 9); g.fill(); }
    const eo = { ew: L.ew, eh: L.eh, ir: 17, look: o.look, lash: L.lash, lidW: L.lash ? 7.5 : 6.5 };
    eye(g, -1, -ex * (1 - 0.1 * Math.max(0, yw)), ey, close, { ...eo, sx: sxF }); eye(g, 1, ex * (1 - 0.1 * Math.max(0, -yw)), ey, close, { ...eo, sx: sxN });
    const bu = o.browUp || 0, bi = o.browIn || 0, b1 = o.browOne || 0;      // browOne: his eyebrow, the right one (screen right) alone
    g.strokeStyle = L.hair; g.lineCap = 'round'; g.lineWidth = L.brow;
    for (const k of [-1, 1]) { const u1 = bu + (k > 0 ? b1 : 0); g.beginPath(); g.moveTo(k * (ex - 48), ey - 40 + L.browTilt - 22 * u1 - 16 * bi); g.quadraticCurveTo(k * (ex + 6), ey - 60 - 26 * u1 - (k > 0 ? 18 * b1 : 0), k * (ex + 54), ey - 40 - L.browTilt * 0.3 - 18 * u1 + 10 * bi); g.stroke(); }
    if (L.bindi) { g.fillStyle = L.bindi; ell(g, 0, ey - 64 - 10 * bu, 10, 10); g.fill(); }
    g.restore();
    // hair and hats, over the head
    g.fillStyle = L.hair;
    const hh = hw + 6;
    if (L.style === 'bun') {                                // centre-parted, smoothed back over the ears to the bun
      const px = fx * 0.55;
      g.beginPath(); g.moveTo(-hh - 4, 10); g.bezierCurveTo(-hh - 12, -240, -90, -292, px, -286); g.bezierCurveTo(90, -292, hh + 12, -240, hh + 4, 10);
      g.bezierCurveTo(hh - 8, -60, hh - 20, -150, 90 + px * 0.5, -196); g.quadraticCurveTo(px + 20, -214, px, -232); g.quadraticCurveTo(px - 20, -214, -90 + px * 0.5, -196); g.bezierCurveTo(-hh + 20, -150, -hh + 8, -60, -hh - 4, 10); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.1)'; g.lineWidth = 5; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(px + k * 14, -270); g.bezierCurveTo(px + k * 90, -262, k * (hh - 10), -200, k * (hh - 4), -90); g.stroke(); }
      g.strokeStyle = mix(L.skin, '#3a1d10', 0.25); g.lineWidth = 4; g.beginPath(); g.moveTo(px, -286); g.lineTo(px, -232); g.stroke();   // the parting
    }
    if (L.style === 'messy') {                              // short hair, flattened on one side by the pillow, two tufts standing up: one solid shape
      const px = fx * 0.4;
      g.beginPath(); g.moveTo(-hh + 2, -40); g.bezierCurveTo(-hh - 10, -230, -110, -300, px - 10, -296);
      g.bezierCurveTo(px + 30, -320, px + 70, -330, px + 96, -318); g.bezierCurveTo(px + 82, -306, px + 70, -300, px + 66, -290);   // a tuft up and right
      g.bezierCurveTo(px + 120, -296, px + 150, -312, px + 176, -300); g.bezierCurveTo(px + 160, -290, px + 150, -278, px + 148, -266);   // a second
      g.bezierCurveTo(hh, -240, hh + 6, -150, hh - 2, -60); g.bezierCurveTo(hh - 26, -150, 120, -196, px, -200);
      g.bezierCurveTo(-110, -196, -hh + 36, -170, -hh + 2, -40); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 5; g.beginPath(); g.moveTo(px - 60, -268); g.quadraticCurveTo(px + 20, -286, px + 80, -270); g.stroke();
    }
    if (L.hat === 'helmet') {                               // a cycling helmet, knocked crooked by o.knock (radians), its strap under the chin
      const kn = o.knock || 0;
      g.save(); g.rotate(kn); g.translate(fx * 0.3, -14);
      g.beginPath(); g.moveTo(-hw - 18, -110); g.bezierCurveTo(-hw - 26, -300, -110, -360, 0, -360); g.bezierCurveTo(110, -360, hw + 26, -300, hw + 18, -110);
      g.quadraticCurveTo(0, -150, -hw - 18, -110); g.closePath(); g.fillStyle = L.helmet || '#2f6db3'; g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 6; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(k * 40, -352); g.quadraticCurveTo(k * 90, -260, k * 120, -150); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,0.35)'; for (const k of [-1, 1]) { R(g, k * 60 - 18, -330, 36, 70, 14); g.fill(); }        // vents
      g.restore();
      g.strokeStyle = '#1b1b1b'; g.lineWidth = 7; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * (hw + 4), -60); g.lineTo(k * (hw + 2), 10); g.stroke(); }   // the straps at the ears only
    }
    if (L.hat === 'cap') { for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * (hw + 2), -130); g.bezierCurveTo(k * (hw + 10), -80, k * (hw + 4), -40, k * (hw - 6), -10); g.lineTo(k * (hw - 34), -40); g.bezierCurveTo(k * (hw - 30), -80, k * (hw - 26), -110, k * (hw - 20), -130); g.closePath(); g.fill(); } }
    if (L.style === 'buzz' && L.hat !== 'beret') { g.globalAlpha = 0.82; g.beginPath(); g.moveTo(-hh + 6, -70); g.bezierCurveTo(-hh, -250, -80, -278, 0, -278); g.bezierCurveTo(80, -278, hh, -250, hh - 6, -70); g.bezierCurveTo(hh - 30, -150, 120, -190, 0, -196); g.bezierCurveTo(-120, -190, -hh + 30, -150, -hh + 6, -70); g.fill(); g.globalAlpha = 1; }
    if (L.hat === 'cap') {                                  // the maroon cap from the front: the crown, the seams, the brim curving out over the brow
      const cx = fx * 0.35, lift = 34 * (o.browUp || 0) + 22 * (o.browOne || 0);
      g.save(); g.translate(cx, -lift);
      g.fillStyle = 'rgba(40,10,6,0.3)'; g.beginPath(); g.moveTo(-hw * 0.95, -120); g.quadraticCurveTo(0, -70, hw * 0.95, -120); g.lineTo(hw * 0.95, -138); g.lineTo(-hw * 0.95, -138); g.closePath(); g.fill();   // the brim's shadow on the brow
      g.beginPath(); g.moveTo(-hw - 8, -130); g.bezierCurveTo(-hw - 14, -300, -110, -350, 0, -350); g.bezierCurveTo(110, -350, hw + 14, -300, hw + 8, -130); g.quadraticCurveTo(0, -162, -hw - 8, -130); g.closePath();
      g.fillStyle = lg(g, -hw, -350, hw, -130, [0, '#a32a3a'], [0.55, '#8e2433'], [1, '#5c1520']); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 4; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(0, -350); g.quadraticCurveTo(k * 70, -280, k * 120, -150); g.stroke(); }
      g.fillStyle = '#5c1520'; ell(g, 0, -348, 14, 8); g.fill();
      g.beginPath(); g.moveTo(-hw * 0.92, -146); g.bezierCurveTo(-hw * 0.7, -92 - 4, hw * 0.7, -92 - 4, hw * 0.92, -146); g.bezierCurveTo(hw * 0.6, -128, -hw * 0.6, -128, -hw * 0.92, -146); g.closePath();
      g.fillStyle = '#4a111b'; g.fill(); g.strokeStyle = 'rgba(255,190,190,0.28)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-hw * 0.9, -144); g.bezierCurveTo(-hw * 0.6, -100, hw * 0.6, -100, hw * 0.9, -144); g.stroke();
      g.restore();
    }
    if (L.hat === 'beret') {                                // a dark beret pulled down to one side over the buzz cut
      const cx = fx * 0.3;
      g.globalAlpha = 0.85; g.beginPath(); g.moveTo(-hh + 6, -70); g.bezierCurveTo(-hh, -200, -80, -230, 0, -230); g.bezierCurveTo(80, -230, hh, -200, hh - 6, -70); g.bezierCurveTo(hh - 30, -150, 120, -180, 0, -186); g.bezierCurveTo(-120, -180, -hh + 30, -150, -hh + 6, -70); g.fill(); g.globalAlpha = 1;
      g.save(); g.translate(cx, 0);
      ell(g, -24, -250, hw * 1.12, 82, -0.1); g.fillStyle = lg(g, -hw, -320, hw, -180, [0, '#3a3633'], [1, '#1f1c1a']); g.fill();
      g.fillStyle = '#26221f'; g.beginPath(); g.moveTo(-hw - 2, -190); g.quadraticCurveTo(0, -222, hw + 2, -196); g.lineTo(hw, -170); g.quadraticCurveTo(0, -198, -hw, -166); g.closePath(); g.fill();   // the band
      g.fillStyle = '#c9a443'; ell(g, -hw * 0.45, -196, 16, 18); g.fill(); g.fillStyle = 'rgba(255,255,255,0.4)'; ell(g, -hw * 0.45 - 4, -202, 5, 6); g.fill();   // a plain brass button (no insignia)
      g.restore();
    }
    if (L.hat === 'band') {                                 // a checked cloth tied round the head, the knot over the right ear
      const cx = fx * 0.3;
      g.save(); g.translate(cx, 0);
      g.beginPath(); g.moveTo(-hw - 6, -150); g.quadraticCurveTo(0, -196, hw + 6, -150); g.lineTo(hw + 4, -96); g.quadraticCurveTo(0, -140, -hw - 4, -96); g.closePath();
      g.fillStyle = '#e8e2d6'; g.fill(); g.save(); g.clip();
      g.strokeStyle = 'rgba(196,40,48,0.75)'; g.lineWidth = 10; for (let x = -hw; x < hw + 20; x += 34) { g.beginPath(); g.moveTo(x, -210); g.lineTo(x, -80); g.stroke(); } for (const y of [-160, -126]) { g.beginPath(); g.moveTo(-hw - 10, y + 10); g.quadraticCurveTo(0, y - 28, hw + 10, y + 10); g.stroke(); }
      g.restore();
      g.fillStyle = '#e8e2d6'; ell(g, hw + 14, -118, 26, 20, 0.4); g.fill(); g.strokeStyle = 'rgba(196,40,48,0.7)'; g.lineWidth = 6; g.stroke();
      g.restore();
    }
  }

  function headSide(g, L, o = {}) {
    const sm = o.smile ?? 0.3, bu = o.browUp ?? 0, close = o.close ?? 0, look = o.look ?? 0, lookY = o.lookY ?? 0, op = o.op ?? 0;
    g.fillStyle = L.hair; g.beginPath(); g.moveTo(150, -120); g.bezierCurveTo(205, -90, 210, 10, 170, 70); g.lineTo(110, 40); g.lineTo(96, -120); g.closePath(); g.fill();
    const jd = 26 * op;                                    // the jaw drops as he talks
    const face = () => {
      g.beginPath();
      g.moveTo(160, -40);
      g.bezierCurveTo(170, -190, 60, -262, -40, -258);
      g.bezierCurveTo(-120, -254, -168, -190, -170, -110);
      g.bezierCurveTo(-171, -86, -180, -60, -176, -40);
      g.bezierCurveTo(-176, -20, -198, 18, -214, 48);
      g.bezierCurveTo(-222, 62, -206, 74, -186, 72);
      g.bezierCurveTo(-180, 82, -172, 92, -176, 104);
      g.bezierCurveTo(-178, 116, -170, 128 + jd, -170, 136 + jd);
      g.bezierCurveTo(-176, 150 + jd, -166, 170 + jd, -160, 186 + jd);
      g.bezierCurveTo(-158, 214 + jd, -140, 236 + jd, -104, 238 + jd);
      g.bezierCurveTo(-40, 238 + jd, 40, 200, 92, 140);
      g.bezierCurveTo(130, 96, 150, 40, 160, -40);
      g.closePath();
    };
    face(); g.fillStyle = lg(g, -200, -200, 160, 220, [0, L.skinH], [0.5, L.skin], [1, L.skinD]); g.fill();
    g.save(); face(); g.clip();
    g.fillStyle = rg(g, -60, -30, 120, 300, [0, 'rgba(90,45,25,0)'], [1, 'rgba(90,45,25,0.28)']); g.fillRect(-300, -300, 600, 600);
    g.restore();
    ell(g, 70, -10, 30, 50, 0.12); g.fillStyle = L.skin; g.fill(); ell(g, 72, -8, 15, 30, 0.12); g.fillStyle = L.skinD; g.fill();
    g.fillStyle = 'rgba(60,30,18,0.55)'; ell(g, -184, 62, 11, 6, 0.3); g.fill();
    g.strokeStyle = 'rgba(90,45,25,0.35)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-170, 44); g.quadraticCurveTo(-150, 80, -150, 112); g.stroke();
    if (L.must === 'thick') { g.fillStyle = L.hair; g.beginPath(); g.moveTo(-190, 80); g.bezierCurveTo(-170, 70, -130, 74, -108, 104); g.bezierCurveTo(-118, 122, -150, 118, -170, 108); g.bezierCurveTo(-184, 104, -196, 96, -190, 80); g.closePath(); g.fill(); }
    else if (L.must) { g.fillStyle = L.hair; g.beginPath(); g.moveTo(-180, 84); g.quadraticCurveTo(-158, 80, -132, 98); g.quadraticCurveTo(-150, 100, -178, 96); g.closePath(); g.fill(); }
    if (op > 0.05) { g.fillStyle = '#3a0c12'; g.beginPath(); g.moveTo(-176, 122); g.quadraticCurveTo(-150, 124, -136, 120); g.quadraticCurveTo(-150, 126 + jd, -172, 130 + jd); g.closePath(); g.fill(); }
    else { g.strokeStyle = '#3c1d18'; g.lineWidth = 6; g.beginPath(); g.moveTo(-174, 122); g.quadraticCurveTo(-150, 126 + 4 * sm, -130 + 4 * sm, 118 - 16 * sm); g.stroke(); }
    if (L.mole) { g.fillStyle = '#2a1710'; ell(g, -96, 92, 10, 9.5); g.fill(); }
    const ex = -118, ey = -36;
    if (close < 0.9) {
      const opn = (1 - close) * (1 + 0.7 * bu);
      const shape = () => { g.beginPath(); g.moveTo(ex - 34, ey + 2); g.quadraticCurveTo(ex - 10, ey - 24 * opn, ex + 22, ey - 6 * opn); g.quadraticCurveTo(ex + 4, ey + 14 * opn, ex - 34, ey + 2); g.closePath(); };
      g.save(); shape(); g.fillStyle = '#fbf7ee'; g.fill(); shape(); g.clip();
      ell(g, ex - 18 + look * 6, ey - 2 + lookY * 5, 13, 15); g.fillStyle = '#26170d'; g.fill(); ell(g, ex - 18 + look * 6, ey - 2 + lookY * 5, 7, 8); g.fillStyle = '#060404'; g.fill();
      ell(g, ex - 22 + look * 6, ey - 8 + lookY * 5, 3.6, 3.6); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill();
      g.restore();
      g.strokeStyle = '#231510'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - 34, ey + 2); g.quadraticCurveTo(ex - 10, ey - 24 * opn, ex + 22, ey - 6 * opn); g.stroke();
    } else { g.strokeStyle = '#231510'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - 32, ey); g.quadraticCurveTo(ex - 8, ey + 10, ex + 20, ey - 2); g.stroke(); }
    g.strokeStyle = L.hair; g.lineWidth = L.brow; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ex - 40, ey - 40 - 64 * bu); g.quadraticCurveTo(ex - 6, ey - 62 - 92 * bu, ex + 34, ey - 50 - 40 * bu); g.stroke();
    if (L.hat === 'cap') {                                   // reel 49's cap: crown, seam, the brim's shadow, the brim forward
      g.save(); g.translate(5 * bu, -50 * bu); g.rotate(-0.06 * bu);
      g.fillStyle = 'rgba(40,10,6,0.32)'; g.beginPath(); g.moveTo(-176, -96); g.quadraticCurveTo(-60, -70, 140, -110); g.lineTo(140, -140); g.lineTo(-176, -130); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-178, -118); g.bezierCurveTo(-182, -250, -70, -318, 10, -316); g.bezierCurveTo(120, -314, 196, -250, 186, -120); g.quadraticCurveTo(10, -150, -178, -118); g.closePath();
      g.fillStyle = lg(g, -180, -316, 190, -120, [0, '#a32a3a'], [0.55, '#8e2433'], [1, '#5c1520']); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 4; g.beginPath(); g.moveTo(10, -316); g.quadraticCurveTo(-30, -230, -60, -132); g.stroke();
      g.fillStyle = '#5c1520'; ell(g, 20, -310, 14, 8); g.fill();
      g.beginPath(); g.moveTo(-170, -128); g.bezierCurveTo(-230, -132, -300, -118, -318, -100); g.bezierCurveTo(-306, -88, -240, -92, -168, -104); g.closePath(); g.fillStyle = '#4a111b'; g.fill();
      g.strokeStyle = 'rgba(255,190,190,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-178, -124); g.bezierCurveTo(-236, -128, -296, -116, -314, -102); g.stroke();
      g.restore();
    } else if (L.hat === 'beret') {
      g.fillStyle = L.hair; g.beginPath(); g.moveTo(-170, -120); g.bezierCurveTo(-160, -220, -40, -262, 40, -256); g.bezierCurveTo(130, -248, 176, -170, 168, -70); g.lineTo(130, -90); g.bezierCurveTo(120, -160, 40, -200, -40, -200); g.bezierCurveTo(-110, -198, -150, -160, -170, -120); g.closePath(); g.fill();
      ell(g, 10, -238, 210, 70, 0.16); g.fillStyle = lg(g, -200, -300, 200, -180, [0, '#3a3633'], [1, '#1f1c1a']); g.fill();
      g.fillStyle = '#26221f'; g.beginPath(); g.moveTo(-168, -170); g.quadraticCurveTo(0, -206, 170, -150); g.lineTo(166, -124); g.quadraticCurveTo(0, -180, -166, -146); g.closePath(); g.fill();
      g.fillStyle = '#c9a443'; ell(g, -110, -172, 15, 17); g.fill();
    } else if (L.hat === 'band') {
      g.fillStyle = L.hair; g.beginPath(); g.moveTo(-170, -120); g.bezierCurveTo(-160, -220, -40, -262, 40, -256); g.bezierCurveTo(130, -248, 176, -170, 168, -70); g.lineTo(130, -90); g.bezierCurveTo(120, -160, 40, -200, -40, -200); g.bezierCurveTo(-110, -198, -150, -160, -170, -120); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-176, -150); g.quadraticCurveTo(0, -190, 176, -120); g.lineTo(172, -74); g.quadraticCurveTo(0, -140, -176, -100); g.closePath(); g.fillStyle = '#e8e2d6'; g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(196,40,48,0.75)'; g.lineWidth = 10; for (let x = -180; x < 200; x += 34) { g.beginPath(); g.moveTo(x, -220); g.lineTo(x, -60); g.stroke(); } g.restore();
      g.fillStyle = '#e8e2d6'; ell(g, 182, -92, 30, 22, 0.5); g.fill(); g.strokeStyle = 'rgba(196,40,48,0.7)'; g.lineWidth = 6; g.stroke();
    }
  }

  const FING = [[0.5, -0.128, 0.4, 0.108], [0.52, -0.042, 0.44, 0.112], [0.51, 0.044, 0.41, 0.106], [0.47, 0.124, 0.32, 0.094]];   // base x, base y, length, width: index … little
  const CURL = 0.36;
  const POSE = {
    flat: { f: [[1, -0.07], [1, -0.02], [1, 0.03], [1, 0.08]], th: [-0.55, 1] },
    rest: { f: [[0.8, -0.04], [0.78, 0], [0.76, 0.04], [0.74, 0.08]], th: [-0.5, 0.9] },
    point: { f: [[1.02, -0.03], [0.4, 0.02], [0.38, 0.05], [0.36, 0.08]], th: [-0.32, 0.78] },
    pinch: { f: [[0.72, 0.16], [0.56, 0.07], [0.5, 0.08], [0.45, 0.1]], th: [0.06, 0.92] },
    fist: { f: [[0.36, 0.01], [0.36, 0.01], [0.35, 0.03], [0.34, 0.05]], th: [-0.28, 0.72] },
    open: { f: [[1, -0.24], [1, -0.08], [1, 0.07], [1, 0.22]], th: [-1.0, 1] },
    hold: { f: [[0.86, 0.02], [0.86, 0.04], [0.8, 0.06], [0.72, 0.09]], th: [0.62, 1.0] },
    c0: { f: [[CURL, 0.01], [CURL, 0.01], [0.35, 0.03], [0.34, 0.05]], th: [0.05, 0.62] },
    c1: { f: [[1.02, -0.05], [CURL, 0.02], [0.35, 0.04], [0.34, 0.06]], th: [0.05, 0.62] },
    c2: { f: [[1.02, -0.1], [1.02, 0.0], [0.35, 0.04], [0.34, 0.06]], th: [0.05, 0.62] },
    c3: { f: [[1.02, -0.14], [1.02, -0.04], [1, 0.06], [0.34, 0.07]], th: [0.05, 0.62] },
    c4: { f: [[1.02, -0.18], [1.02, -0.06], [1, 0.06], [0.98, 0.18]], th: [0.1, 0.62] },
    c5: { f: [[1.02, -0.2], [1.02, -0.07], [1, 0.07], [0.98, 0.2]], th: [-1.0, 1] },
    pen: { f: [[0.7, 0.12], [0.62, 0.1], [0.46, 0.09], [0.42, 0.1]], th: [0.18, 0.95] },
    grip: { f: [[0.7, 0.3], [0.7, 0.3], [0.66, 0.3], [0.6, 0.3]], th: [0.5, 0.8] },
  };
  const LINE = (skin) => mix(skin, '#2a1208', 0.5);
  function hand(g, x, y, ang, s, pose, o = {}) {
    const P = typeof pose === 'object' ? pose : POSE[pose] || POSE.rest, skin = o.skin || MEN.sk.skin, line = LINE(skin), lw = 0.024;
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(s * (o.fs ?? 1), o.left ? -s : s); g.lineJoin = 'round'; g.lineCap = 'round';
    const tone = (k) => mix(skin, k > 0 ? '#ffe6cc' : '#3a1d10', Math.abs(k));
    const pill = (x0, y0, a, len, w0, w1, col) => {
      const c = Math.cos(a), sn = Math.sin(a), nx = -sn, ny = c, x1 = x0 + c * len, y1 = y0 + sn * len;
      g.beginPath(); g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); g.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
      g.arc(x1, y1, w1 / 2, a + PI / 2, a - PI / 2, true); g.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); g.closePath();
      g.fillStyle = col; g.fill(); g.strokeStyle = line; g.lineWidth = lw; g.stroke();
    };
    const thumb = () => { const [a, fr] = P.th, L = 0.3 * fr; pill(0.12, -0.12, a, L, 0.13, 0.1, tone(-0.04)); };
    if (o.part === 'over') { g.beginPath(); g.ellipse(0.13, -0.1, 0.12, 0.075, 0.3, 0, TAU); g.fillStyle = tone(-0.02); g.fill(); g.strokeStyle = line; g.lineWidth = lw; g.stroke(); thumb(); g.restore(); return; }
    if (o.part !== 'under' && !o.thumbOver) thumb();
    g.beginPath(); g.moveTo(-0.02, -0.15); g.bezierCurveTo(0.16, -0.19, 0.38, -0.2, 0.52, -0.17); g.quadraticCurveTo(0.57, 0, 0.5, 0.17); g.bezierCurveTo(0.36, 0.19, 0.16, 0.17, -0.02, 0.14); g.closePath();
    g.fillStyle = lg(g, 0, -0.2, 0.5, 0.2, [0, tone(0.05)], [1, tone(-0.05)]); g.fill(); g.strokeStyle = line; g.lineWidth = lw; g.stroke();
    for (let i = 3; i >= 0; i--) { const [bx, by, L, wd] = FING[i], [fr, a] = P.f[i]; pill(bx - 0.03, by, a, L * fr, wd, wd * (fr < 0.6 ? 0.98 : 0.86), tone(0.02 - 0.02 * i)); }
    if (o.thumbOver) thumb();
    if (o.bangle) { for (let k = 0; k < 3; k++) { g.strokeStyle = k % 2 ? '#e0457b' : '#e8b632'; g.lineWidth = 0.035; g.beginPath(); g.ellipse(-0.06 - k * 0.045, 0, 0.03, 0.2, 0, 0, TAU); g.stroke(); } }
    g.restore();
  }
  // an arm, keyed: shoulder S, elbow E, wrist Wr (reel 49's arm, with the sleeve's colour and length from the caller)
  function arm(g, S, E, Wr, o = {}) {
    const sk = o.skin || MEN.sk.skin, line = LINE(sk);
    const sides = (p, q, r0, r1, col, from = 0.28) => {
      const an = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(an), ny = Math.cos(an), p0 = [lerp(p[0], q[0], from), lerp(p[1], q[1], from)], rr = lerp(r0, r1, from);
      g.strokeStyle = col; g.lineWidth = 3; g.lineCap = 'round';
      for (const k of [-1, 1]) { g.beginPath(); g.moveTo(p0[0] + nx * rr * k, p0[1] + ny * rr * k); g.lineTo(q[0] + nx * r1 * k, q[1] + ny * r1 * k); g.stroke(); }
    };
    const w0 = o.w0 ?? 40, w1 = o.w1 ?? 36, w2 = o.w2 ?? 27;
    capsule(g, E, Wr, w1 * 0.92, w2); g.fillStyle = lg(g, E[0], E[1], Wr[0], Wr[1], [0, mix(sk, '#3a1d10', 0.1)], [1, sk]); g.fill(); g.strokeStyle = line; g.lineWidth = 3; g.stroke();
    if (o.long) {                                           // a full sleeve to the wrist (the constable's khaki), rolled once
      const sl = o.sleeve, C2 = [lerp(E[0], Wr[0], 0.72), lerp(E[1], Wr[1], 0.72)];
      capsule(g, S, E, w0 + 4, w1 + 6); g.fillStyle = lg(g, S[0], S[1], E[0], E[1], [0, mix(sl, '#ffffff', 0.12)], [1, sl]); g.fill(); sides(S, E, w0 + 4, w1 + 6, 'rgba(60,45,20,0.45)', 0.3);
      capsule(g, E, C2, w1 + 6, w2 + 10); g.fillStyle = sl; g.fill(); sides(E, C2, w1 + 6, w2 + 10, 'rgba(60,45,20,0.45)', 0);
      capsule(g, C2, C2, w2 + 12, w2 + 12); g.fillStyle = mix(sl, '#000000', 0.12); g.fill();
      return;
    }
    const cut = o.short ? 0.5 : 0.6, C2 = [lerp(S[0], E[0], cut), lerp(S[1], E[1], cut)];
    if (o.short) { capsule(g, C2, E, w1 * 1.02, w1 * 0.95); g.fillStyle = mix(sk, '#3a1d10', 0.06); g.fill(); sides(C2, E, w1 * 1.02, w1 * 0.95, line, 0); }
    const sl = o.sleeve || '#ece7d9', slEdge = 'rgba(40,30,30,0.4)';
    capsule(g, S, E, w0 * 0.85, w1); g.fillStyle = mix(sk, '#3a1d10', 0.06); g.fill(); sides(S, E, w0 * 0.85, w1, line, cut);
    capsule(g, S, C2, w0 + 4, w1 + 7); g.fillStyle = lg(g, S[0], S[1], C2[0], C2[1], [0, mix(sl, '#ffffff', 0.15)], [1, sl]); g.fill();
    sides(S, C2, w0 + 4, w1 + 7, slEdge);
    const an = Math.atan2(E[1] - S[1], E[0] - S[0]), nx = -Math.sin(an), ny = Math.cos(an), rc = w1 + 7;
    g.strokeStyle = o.edge || slEdge; g.lineWidth = o.edge ? 8 : 3; g.beginPath(); g.moveTo(C2[0] + nx * rc, C2[1] + ny * rc); g.quadraticCurveTo(C2[0] + Math.cos(an) * 10, C2[1] + Math.sin(an) * 10, C2[0] - nx * rc, C2[1] - ny * rc); g.stroke();
    if (o.foreFront) { capsule(g, E, Wr, w1 * 0.92, w2); g.fillStyle = lg(g, E[0], E[1], Wr[0], Wr[1], [0, mix(sk, '#3a1d10', 0.1)], [1, sk]); g.fill(); g.strokeStyle = line; g.lineWidth = 3; g.stroke(); }   // a forearm raised in front of the body: over the sleeve
  }

  function coBust(g, x, y, s, f, o = {}) {
    const L = MEN.co;
    g.save(); g.translate(x + (o.dx || 0), y + (o.dy || 0)); g.rotate(o.lean || 0); g.scale(s, s);
    const by = 230;
    g.fillStyle = lg(g, -330, by, 330, by + 700, [0, mix(L.khaki, '#ffffff', 0.08)], [1, L.khakiD]);
    g.beginPath(); g.moveTo(-350, by + 1500); g.lineTo(-350, by + 320); g.bezierCurveTo(-346, by + 200, -240, by + 140, -92, by + 114); g.lineTo(92, by + 114); g.bezierCurveTo(240, by + 140, 346, by + 200, 350, by + 320); g.lineTo(350, by + 1500); g.closePath(); g.fill();
    g.fillStyle = mix(L.khaki, '#000000', 0.12); for (const k of [-1, 1]) { R(g, k * 300 - 50, by + 150, 100, 36, 8); g.fill(); }
    g.strokeStyle = 'rgba(80,60,30,0.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, by + 150); g.lineTo(0, by + 1500); g.stroke();
    for (let i = 0; i < 5; i++) { g.fillStyle = '#c9a443'; ell(g, 0, by + 210 + i * 130, 11, 11); g.fill(); }
    for (const k of [-1, 1]) { g.fillStyle = mix(L.khaki, '#000000', 0.06); R(g, k * 170 - 80, by + 300, 160, 150, 10); g.fill(); g.strokeStyle = 'rgba(80,60,30,0.45)'; g.lineWidth = 4; g.stroke(); g.fillStyle = mix(L.khaki, '#000000', 0.15); R(g, k * 170 - 84, by + 286, 168, 44, 8); g.fill(); }
    g.strokeStyle = '#d9d2c0'; g.lineWidth = 7; g.beginPath(); g.moveTo(-300, by + 170); g.quadraticCurveTo(-250, by + 300, -170, by + 320); g.stroke();   // the whistle's cord
    const nw = 78; g.fillStyle = lg(g, -80, 0, 80, 0, [0, L.skinD], [0.55, L.skin], [1, L.skinD]);
    g.beginPath(); g.moveTo(-nw, 150); g.lineTo(-nw - 10, by + 120); g.quadraticCurveTo(0, by + 196, nw + 10, by + 120); g.lineTo(nw, 150); g.closePath(); g.fill();
    g.fillStyle = mix(L.khaki, '#ffffff', 0.12); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 20, by + 150); g.lineTo(k * 120, by + 112); g.lineTo(k * 92, by + 210); g.closePath(); g.fill(); }   // the collar
    g.rotate(f.tilt || 0);
    head(g, L, f);
    g.restore();
  }
  function coSide(g, x, y, s, f, o = {}) {
    const L = MEN.co;
    g.save(); g.translate(x + (o.dx || 0), y + (o.dy || 0)); g.rotate(o.lean || 0); g.scale(-s * (o.face === 'left' ? -1 : 1), s);
    g.fillStyle = lg(g, -160, 300, 420, 1500, [0, mix(L.khaki, '#ffffff', 0.08)], [0.5, L.khaki], [1, L.khakiD]);
    g.beginPath(); g.moveTo(-60, 250); g.bezierCurveTo(40, 200, 220, 210, 320, 300); g.bezierCurveTo(420, 420, 450, 900, 460, 2300); g.lineTo(-60, 2300); g.bezierCurveTo(-110, 1400, -170, 600, -60, 250); g.closePath(); g.fill();
    g.fillStyle = mix(L.khaki, '#000000', 0.06); R(g, -40, 420, 150, 150, 10); g.fill(); g.strokeStyle = 'rgba(80,60,30,0.45)'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#c9a443'; for (let i = 0; i < 4; i++) { ell(g, -70, 380 + i * 140, 10, 10); g.fill(); }
    g.fillStyle = lg(g, -70, 0, 110, 0, [0, L.skin], [1, L.skinD]); g.beginPath(); g.moveTo(-60, 150); g.lineTo(-70, 290); g.quadraticCurveTo(40, 320, 130, 280); g.lineTo(110, 110); g.closePath(); g.fill();
    g.fillStyle = mix(L.khaki, '#ffffff', 0.1); g.beginPath(); g.moveTo(-84, 270); g.quadraticCurveTo(30, 330, 150, 262); g.lineTo(158, 296); g.quadraticCurveTo(30, 366, -92, 304); g.closePath(); g.fill();
    g.save(); g.rotate(f.tilt || 0); headSide(g, L, f); g.restore();
    g.restore();
  }
  // ------------------------------------------------------------------ busts (the film keys the arms)
  // the officer facing us: coBust's khaki shirt (no whistle cord), her head with its bun and beret
  function ofBust(g, x, y, s, f, o = {}) {
    const L = MEN.of;
    g.save(); g.translate(x + (o.dx || 0), y + (o.dy || 0)); g.rotate(o.lean || 0); g.scale(s, s);
    const by = 230;
    g.fillStyle = lg(g, -330, by, 330, by + 700, [0, mix(L.khaki, '#ffffff', 0.08)], [1, L.khakiD]);
    g.beginPath(); g.moveTo(-326, by + 3200); g.lineTo(-322, by + 320); g.bezierCurveTo(-318, by + 200, -226, by + 140, -86, by + 114); g.lineTo(86, by + 114); g.bezierCurveTo(226, by + 140, 318, by + 200, 322, by + 320); g.lineTo(326, by + 3200); g.closePath(); g.fill();
    g.fillStyle = mix(L.khaki, '#000000', 0.12); for (const k of [-1, 1]) { R(g, k * 246 - 46, by + 152, 92, 34, 8); g.fill(); }   // the shoulder tabs, on the shoulder
    g.strokeStyle = 'rgba(80,60,30,0.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, by + 150); g.lineTo(0, by + 3200); g.stroke();
    for (let i = 0; i < 7; i++) { g.fillStyle = '#c9a443'; ell(g, 0, by + 210 + i * 130, 10, 10); g.fill(); }
    g.fillStyle = mix(L.khakiD, '#000000', 0.12); g.fillRect(-326, by + 1130, 652, 2200);                     // her trousers, below the belt
    g.fillStyle = '#3a2a1c'; g.fillRect(-326, by + 1090, 652, 58); g.fillStyle = '#c9a443'; R(g, -34, by + 1084, 68, 70, 8); g.fill();   // the belt and its buckle
    for (const k of [-1, 1]) { g.fillStyle = mix(L.khaki, '#000000', 0.06); R(g, k * 160 - 72, by + 300, 144, 136, 10); g.fill(); g.strokeStyle = 'rgba(80,60,30,0.45)'; g.lineWidth = 4; g.stroke(); g.fillStyle = mix(L.khaki, '#000000', 0.15); R(g, k * 160 - 76, by + 286, 152, 40, 8); g.fill(); }
    g.fillStyle = '#20232a'; R(g, 92, by + 250, 132, 30, 6); g.fill();                     // a plain name plate, no words
    const nw = 70; g.fillStyle = lg(g, -80, 0, 80, 0, [0, L.skinD], [0.55, L.skin], [1, L.skinD]);
    g.beginPath(); g.moveTo(-nw, 150); g.lineTo(-nw - 10, by + 120); g.quadraticCurveTo(0, by + 196, nw + 10, by + 120); g.lineTo(nw, 150); g.closePath(); g.fill();
    g.fillStyle = mix(L.khaki, '#ffffff', 0.12); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 20, by + 150); g.lineTo(k * 116, by + 112); g.lineTo(k * 90, by + 206); g.closePath(); g.fill(); }
    g.rotate(f.tilt || 0);
    head(g, L, f);
    g.restore();
  }
  // the owner facing us, in his T-shirt
  function owBust(g, x, y, s, f, o = {}) {
    const L = MEN.ow;
    g.save(); g.translate(x + (o.dx || 0), y + (o.dy || 0)); g.rotate(o.lean || 0); g.scale(s, s);
    const by = 230;
    // trousers from the hip down (the T-shirt hangs over the waistband)
    g.fillStyle = lg(g, -300, by + 1100, 300, by + 1900, [0, '#46505f'], [1, '#2f3642']); R(g, -318, by + 1080, 636, 2200, 40); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, by + 1240); g.lineTo(0, by + 3200); g.stroke();
    g.fillStyle = lg(g, -330, by, 330, by + 700, [0, mix(L.shirt, '#ffffff', 0.1)], [1, mix(L.shirt, '#000000', 0.22)]);
    g.beginPath(); g.moveTo(-336, by + 1190); g.lineTo(-338, by + 330); g.bezierCurveTo(-334, by + 206, -232, by + 140, -96, by + 116); g.lineTo(96, by + 116); g.bezierCurveTo(232, by + 140, 334, by + 206, 338, by + 330); g.lineTo(336, by + 1190); g.quadraticCurveTo(0, by + 1222, -336, by + 1190); g.closePath(); g.fill();
    const nw = 74; g.fillStyle = lg(g, -80, 0, 80, 0, [0, L.skinD], [0.55, L.skin], [1, L.skinD]);
    g.beginPath(); g.moveTo(-nw, 150); g.lineTo(-nw - 10, by + 120); g.quadraticCurveTo(0, by + 200, nw + 10, by + 120); g.lineTo(nw, 150); g.closePath(); g.fill();
    g.strokeStyle = mix(L.shirt, '#000000', 0.28); g.lineWidth = 16; g.beginPath(); g.moveTo(-96, by + 118); g.quadraticCurveTo(0, by + 214, 96, by + 118); g.stroke();   // the crew neck
    g.rotate(f.tilt || 0);
    head(g, L, f);
    g.restore();
  }
  // the cyclist facing us, sitting up in the road: his jacket's shoulders and zip, his head (helmet knocked by f.knock)
  function cyBust(g, x, y, s, f, o = {}) {
    const L = MEN.cy;
    g.save(); g.translate(x + (o.dx || 0), y + (o.dy || 0)); g.rotate(o.lean || 0); g.scale(s, s);
    const by = 230;
    g.fillStyle = lg(g, -340, by, 340, by + 700, [0, mix(L.jacket, '#ffffff', 0.1)], [1, mix(L.jacket, '#000000', 0.25)]);
    g.beginPath(); g.moveTo(-350, by + 1500); g.lineTo(-352, by + 330); g.bezierCurveTo(-348, by + 200, -240, by + 136, -100, by + 108); g.lineTo(100, by + 108); g.bezierCurveTo(240, by + 136, 348, by + 200, 352, by + 330); g.lineTo(350, by + 1500); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.75)'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 352, by + 520); g.lineTo(k * 300, by + 520); g.lineTo(k * 300, by + 560); g.lineTo(k * 352, by + 560); g.closePath(); g.fill(); }   // reflective bands
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, by + 120); g.lineTo(0, by + 1500); g.stroke();   // the zip
    // the neck, from under the jaw into the collar (the collar covers its foot)
    const nw = 72; g.fillStyle = lg(g, -80, 0, 80, 0, [0, L.skinD], [0.55, L.skin], [1, L.skinD]);
    g.beginPath(); g.moveTo(-nw, 150); g.lineTo(-nw - 8, by + 120); g.quadraticCurveTo(0, by + 150, nw + 8, by + 120); g.lineTo(nw, 150); g.closePath(); g.fill();
    g.fillStyle = mix(L.jacket, '#000000', 0.18); g.beginPath(); g.moveTo(-110, by + 100); g.quadraticCurveTo(0, by + 60, 110, by + 100); g.lineTo(96, by + 170); g.quadraticCurveTo(0, by + 140, -96, by + 170); g.closePath(); g.fill();   // the collar
    g.rotate(f.tilt || 0); g.translate(0, 40);          // the head sits down on the neck (a short neck above the collar)
    head(g, L, f);
    if (f.scrape) {             // a graze on his cheek from the road: a soft raw patch and two scuffs, no blood
      g.save(); g.translate((f.yaw || 0) * 54 - 112, 64);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 40); gr.addColorStop(0, 'rgba(128,40,28,0.5)'); gr.addColorStop(1, 'rgba(128,40,28,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 40, 26, -0.3, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(110,34,24,0.5)'; g.lineCap = 'round'; g.lineWidth = 5;
      for (const [x0, y0, x1, y1] of [[-18, -4, 16, -12], [-14, 10, 18, 2]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
      g.restore();
    }
    g.restore();
  }


  /** an arm of two bones: the upper arm (shoulder S to elbow) and the forearm (elbow to wrist), each `L` px long and straight,
   *  with a real elbow between them (rounded on the outside, creased on the inside) and joint limits: the wrist can't be
   *  pulled past the arm's reach (the bones never stretch), and the elbow never bends past 145° nor backwards (it bends to
   *  the side `pole`, +1 or -1, which the caller picks for the arm's side). One outline, so no seam at the elbow.
   *  o.sleeve (colour), o.long (sleeve to the wrist) or o.cut (how far down the upper arm a short sleeve reaches, 0..1);
   *  widths o.w0 (shoulder), o.w1 (elbow), o.w2 (wrist), in px. Returns { E, Wr, ang } (the wrist actually reached, and the
   *  forearm's direction for the hand). */
  function armBones(g, S, Wt, L, pole, o = {}) {
    const sk = o.skin, line = LINE(sk), w0 = o.w0 ?? 40, w1 = o.w1 ?? 33, w2 = o.w2 ?? 25;
    // joint limits: the reach (no stretch) and the tightest bend (the wrist no nearer the shoulder than 2L·sin(17.5°))
    let dx = Wt[0] - S[0], dy = Wt[1] - S[1], d = Math.hypot(dx, dy) || 1;
    const dMax = 2 * L * 0.985, dMin = 2 * L * Math.sin(17.5 * PI / 180);
    const dc = clamp(d, dMin, dMax), Wr = [S[0] + dx / d * dc, S[1] + dy / d * dc];
    const a = Math.atan2(dy, dx), h = Math.sqrt(Math.max(0, L * L - (dc / 2) ** 2));
    const E = [S[0] + Math.cos(a) * dc / 2 - Math.sin(a) * h * pole, S[1] + Math.sin(a) * dc / 2 + Math.cos(a) * h * pole];
    const nrm = (x, y) => { const q = Math.hypot(x, y) || 1; return [x / q, y / q]; };
    const d1 = nrm(E[0] - S[0], E[1] - S[1]), d2 = nrm(Wr[0] - E[0], Wr[1] - E[1]);
    const n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]];
    const turn = d1[0] * d2[1] - d1[1] * d2[0];                 // > 0: the +n side is the inside of the bend
    const ang = (v) => Math.atan2(v[1], v[0]);
    // the inside corner: where the two inner edges meet (a crease); the outside: an arc round the elbow
    const meet = (P1, u1, P2, u2) => { const den = u1[0] * u2[1] - u1[1] * u2[0]; if (Math.abs(den) < 1e-6) return [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2]; const tt = ((P2[0] - P1[0]) * u2[1] - (P2[1] - P1[1]) * u2[0]) / den; return [P1[0] + u1[0] * tt, P1[1] + u1[1] * tt]; };
    const shape = (W0 = w0, W1 = w1, W2 = w2) => {
      const sgn = turn > 0 ? 1 : -1;                              // which offset side is inside
      const inA = [S[0] + n1[0] * W0 * sgn, S[1] + n1[1] * W0 * sgn], inE1 = [E[0] + n1[0] * W1 * sgn, E[1] + n1[1] * W1 * sgn];
      const inE2 = [E[0] + n2[0] * W1 * sgn, E[1] + n2[1] * W1 * sgn], inB = [Wr[0] + n2[0] * W2 * sgn, Wr[1] + n2[1] * W2 * sgn];
      const crease = meet(inA, d1, inE2, d2);
      const outA = [S[0] - n1[0] * W0 * sgn, S[1] - n1[1] * W0 * sgn], outE1 = [E[0] - n1[0] * W1 * sgn, E[1] - n1[1] * W1 * sgn];
      const outE2 = [E[0] - n2[0] * W1 * sgn, E[1] - n2[1] * W1 * sgn], outB = [Wr[0] - n2[0] * W2 * sgn, Wr[1] - n2[1] * W2 * sgn];
      g.beginPath();
      g.moveTo(...inA); g.lineTo(...crease); g.lineTo(...inB);
      g.arc(Wr[0], Wr[1], W2, ang([n2[0] * sgn, n2[1] * sgn]), ang([-n2[0] * sgn, -n2[1] * sgn]), sgn > 0);   // round the wrist end
      g.lineTo(...outE2);
      g.arc(E[0], E[1], W1, ang([-n2[0] * sgn, -n2[1] * sgn]), ang([-n1[0] * sgn, -n1[1] * sgn]), sgn > 0);   // the elbow's outside
      g.lineTo(...outA);
      g.arc(S[0], S[1], W0, ang([-n1[0] * sgn, -n1[1] * sgn]), ang([n1[0] * sgn, n1[1] * sgn]), sgn > 0);     // round the shoulder
      g.closePath();
      return crease;
    };
    if (o.long) {
      const cr = shape(w0 + 3, w1 + 4, w2 + 6);
      g.fillStyle = mix(o.sleeve, '#000000', 0.04); g.fill(); g.strokeStyle = 'rgba(60,45,20,0.42)'; g.lineWidth = 3; g.stroke();
      // the upper arm a shade lighter than the forearm: the two bones read apart
      g.save(); shape(w0 + 3, w1 + 4, w2 + 6); g.clip();
      g.beginPath(); g.moveTo(S[0] + n1[0] * 400 - d1[0] * 400, S[1] + n1[1] * 400 - d1[1] * 400); g.lineTo(S[0] - n1[0] * 400 - d1[0] * 400, S[1] - n1[1] * 400 - d1[1] * 400);
      g.lineTo(E[0] - n1[0] * 400, E[1] - n1[1] * 400); g.lineTo(E[0] + n1[0] * 400, E[1] + n1[1] * 400); g.closePath(); g.fillStyle = mix(o.sleeve, '#ffffff', 0.1); g.fill();
      g.restore();
      g.strokeStyle = 'rgba(60,45,20,0.4)'; g.lineWidth = 4; g.lineCap = 'round';                    // the fold at the crease
      g.beginPath(); g.moveTo(cr[0] - d1[0] * w1 * 0.7, cr[1] - d1[1] * w1 * 0.7); g.lineTo(cr[0], cr[1]); g.lineTo(cr[0] + d2[0] * w1 * 0.7, cr[1] + d2[1] * w1 * 0.7); g.stroke();
      const cx = Wr[0] - d2[0] * w2 * 0.45, cy = Wr[1] - d2[1] * w2 * 0.45;                         // the cuff
      g.fillStyle = mix(o.sleeve, '#000000', 0.16); g.beginPath(); g.ellipse(cx, cy, w2 * 0.42, w2 + 7, ang(d2), 0, TAU); g.fill();
      return { E, Wr, ang: ang(d2) };
    }
    shape(); g.fillStyle = sk; g.fill(); g.strokeStyle = line; g.lineWidth = 3; g.stroke();
    // the short sleeve over the upper arm: the same outline clipped above `cut` along the upper arm, a little wider
    const cut = o.cut ?? 0.55, C2 = [lerp(S[0], E[0], cut), lerp(S[1], E[1], cut)];
    g.save();
    g.beginPath(); g.moveTo(C2[0] + n1[0] * 400, C2[1] + n1[1] * 400); g.lineTo(C2[0] - n1[0] * 400, C2[1] - n1[1] * 400);
    g.lineTo(C2[0] - n1[0] * 400 - d1[0] * 800, C2[1] - n1[1] * 400 - d1[1] * 800); g.lineTo(C2[0] + n1[0] * 400 - d1[0] * 800, C2[1] + n1[1] * 400 - d1[1] * 800); g.closePath(); g.clip();
    shape(w0 + 5, w1 + 5, w2 + 5); g.fillStyle = o.sleeve; g.fill();
    g.restore();
    g.strokeStyle = 'rgba(30,25,20,0.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(C2[0] + n1[0] * (w0 + 4), C2[1] + n1[1] * (w0 + 4)); g.lineTo(C2[0] - n1[0] * (w0 + 4), C2[1] - n1[1] * (w0 + 4)); g.stroke();
    return { E, Wr, ang: ang(d2) };
  }

  // ------------------------------------------------------------------ arms that never stretch, and the breath between moves
  function fitElbow(S, E, Wr, L) {                     // reel 49: pull the elbow in until neither segment is longer than L
    let e = [E[0], E[1]];
    for (let k = 0; k < 4; k++) for (const P of [S, Wr]) { const dx = e[0] - P[0], dy = e[1] - P[1], d = Math.hypot(dx, dy); if (d > L) e = [P[0] + (dx / d) * L, P[1] + (dy / d) * L]; }
    return e;
  }
  // the elbow for a shoulder and a wrist: two segments of length L, bent to the side of `pole` (+1 / -1)
  function elbowFor(S, Wr, L, pole = 1) {
    const dx = Wr[0] - S[0], dy = Wr[1] - S[1], d = Math.min(Math.hypot(dx, dy), 2 * L - 0.5), a = Math.atan2(dy, dx), h = Math.sqrt(Math.max(0, L * L - (d / 2) ** 2));
    const mx = S[0] + Math.cos(a) * d / 2, my = S[1] + Math.sin(a) * d / 2;
    return [mx - Math.sin(a) * h * pole, my + Math.cos(a) * h * pole];
  }
  function life(seed, t, k = 1, per = 0) {             // reel 42: breath, weight shifts, a drifting look; small
    const s = (hz, ph) => Math.sin(TAU * ((per ? Math.round(hz * per) / per : hz) * t + ph));
    const b = s(0.26, seed * 0.37), w1 = s(0.09, seed * 0.71), w2 = s(0.14, seed * 0.29 + 0.2), h1 = s(0.19, seed * 0.53), h2 = s(0.31, seed * 0.17 + 0.4);
    return { shrug: 0.009 * b * k, lean: (0.011 * b + 0.015 * w1) * k, twist: 0.04 * w2 * k, headYaw: (0.045 * h1 + 0.02 * h2) * k, headPitch: (0.024 * h2 - 0.014 * b) * k, headTilt: 0.028 * w1 * k };
  }
  // minimum-jerk ease (no dead stops: a move's speed rises and falls smoothly), with an optional overshoot that settles
  const mj = (u) => { u = clamp(u); return u * u * u * (10 - 15 * u + 6 * u * u); };
  /** a hand moved through key poses on arcs: keys [[t, x, y, ang, pose], ...]; between keys the wrist travels on an arc that
   *  bulges by `arc` (fraction of the distance, to the side of the move), with minimum-jerk timing and a small overshoot
   *  that settles; the hand's pose changes over two frames at a key, never in between. */
  function keyArm(t, keys, o = {}) {
    let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
    const k0 = keys[i], k1 = keys[Math.min(i + 1, keys.length - 1)];
    if (k1 === k0 || t <= k0[0]) return { x: k0[1], y: k0[2], a: k0[3], pose: k0[4] };
    const dur = (k1[5] ?? (k1[0] - k0[0])), u = clamp((t - k0[0]) / dur), e = mj(u);
    const over = (o.over ?? 0.05) * Math.sin(PI * clamp((u - 0.55) / 0.45)) * (u > 0.55 ? 1 : 0);
    const dx = k1[1] - k0[1], dy = k1[2] - k0[2], bul = (o.arc ?? 0.12) * Math.sin(PI * e);
    const x = k0[1] + dx * (e + over) - dy * bul, y = k0[2] + dy * (e + over) + dx * bul;
    const a = k0[3] + (k1[3] - k0[3]) * (e + over * 0.5);
    // the hand's pose changes over two frames (1/15 s) halfway through the move: never a morph, never a pop
    const tm = k0[0] + dur * 0.5, mixv = clamp((t - tm) / (2 / 30) + 0.5);
    return { x, y, a, pose: mixv < 0.5 ? k0[4] : k1[4], from: k0[4], to: k1[4], mix: k0[4] === k1[4] ? 1 : mixv };
  }
  /** a hand at a keyArm result: both poses drawn while it changes (over two frames), otherwise the one pose */
  function handK(g, x, y, ang, s, H, o = {}) {
    if (H.mix == null || H.mix >= 1 || H.from === H.to) { hand(g, x, y, ang, s, H.to ?? H.pose, o); return; }
    if (H.mix <= 0) { hand(g, x, y, ang, s, H.from, o); return; }
    g.save(); g.globalAlpha *= 1 - H.mix; hand(g, x, y, ang, s, H.from, o); g.restore();
    g.save(); g.globalAlpha *= H.mix; hand(g, x, y, ang, s, H.to, o); g.restore();
  }


  // ------------------------------------------------------------------ the cyclist on his bike, side on, riding to screen right
  // (x, y): the ground under the bike's middle; s px per metre. P: { ph: pedal phase (turns), lean, bikeRot, bikeDX, bikeDY,
  // rider: null (riding) or a key pose of the fall { x, y, rot, hip, knee, sh, el, head } in metres/radians, relative to the
  // ground under the bike's middle }. A plain bicycle with a delivery box on its rack, no words on it.
  const BIKE = { wb: 1.06, r: 0.34, seat: [-0.18, 0.92], bar: [0.38, 1.02], bb: [0, 0.3], crank: 0.17 };
  function bicycle(g, s, o = {}) {
    const k = (v) => v * s, r = k(BIKE.r), wb = k(BIKE.wb), rw = [-wb / 2, -r], fw = [wb / 2, -r];
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const w of [rw, fw]) {
      if (o.bent && w === rw) { g.save(); g.translate(...w); g.scale(0.62, 1); g.translate(-w[0], -w[1]); }
      g.strokeStyle = '#17181a'; g.lineWidth = k(0.055); g.beginPath(); g.arc(w[0], w[1], r, 0, TAU); g.stroke();
      g.strokeStyle = '#9aa0a5'; g.lineWidth = k(0.012); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + (o.spin || 0); g.beginPath(); g.moveTo(w[0], w[1]); g.lineTo(w[0] + Math.cos(a) * r * 0.92, w[1] + Math.sin(a) * r * 0.92); g.stroke(); }
      if (o.bent && w === rw) g.restore();
    }
    const bb = [k(BIKE.bb[0]), -k(BIKE.bb[1])], st = [k(BIKE.seat[0]) + k(0.04), -k(0.82)], hd = [k(0.34), -k(0.86)];
    g.strokeStyle = o.frame || '#2b2f33'; g.lineWidth = k(0.04);
    g.beginPath(); g.moveTo(rw[0], rw[1]); g.lineTo(bb[0], bb[1]); g.lineTo(st[0], st[1]); g.lineTo(rw[0], rw[1]); g.moveTo(st[0], st[1]); g.lineTo(hd[0], hd[1]); g.lineTo(bb[0], bb[1]); g.moveTo(hd[0], hd[1]); g.lineTo(fw[0], fw[1]); g.stroke();
    g.beginPath(); g.moveTo(st[0], st[1]); g.lineTo(k(BIKE.seat[0]), -k(BIKE.seat[1])); g.moveTo(hd[0], hd[1]); g.lineTo(k(BIKE.bar[0]), -k(BIKE.bar[1])); g.stroke();
    g.strokeStyle = '#141414'; g.lineWidth = k(0.05); g.beginPath(); g.moveTo(k(BIKE.seat[0]) - k(0.1), -k(BIKE.seat[1])); g.lineTo(k(BIKE.seat[0]) + k(0.08), -k(BIKE.seat[1])); g.stroke();   // the saddle
    g.beginPath(); g.moveTo(k(BIKE.bar[0]), -k(BIKE.bar[1])); g.lineTo(k(BIKE.bar[0]) + k(0.07), -k(BIKE.bar[1]) + k(0.02)); g.stroke();
    // the rack and the delivery box over the back wheel
    g.fillStyle = o.box || '#2f8a5c'; R(g, rw[0] - k(0.24), -k(1.12), k(0.46), k(0.4), k(0.03)); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(rw[0] - k(0.24), -k(0.79), k(0.46), k(0.07));
    // the cranks and pedals
    const ph = (o.ph || 0) * TAU;
    for (const sg of [1, -1]) { const a = ph + (sg < 0 ? PI : 0), px = bb[0] + Math.cos(a) * k(BIKE.crank), py = bb[1] + Math.sin(a) * k(BIKE.crank); g.strokeStyle = '#3a3d40'; g.lineWidth = k(0.025); g.beginPath(); g.moveTo(bb[0], bb[1]); g.lineTo(px, py); g.stroke(); g.strokeStyle = '#111'; g.lineWidth = k(0.03); g.beginPath(); g.moveTo(px - k(0.05), py); g.lineTo(px + k(0.05), py); g.stroke(); }
    return { pedal: (sg) => { const a = ph + (sg < 0 ? PI : 0); return [bb[0] + Math.cos(a) * k(BIKE.crank), bb[1] + Math.sin(a) * k(BIKE.crank)]; }, seat: [k(BIKE.seat[0]), -k(BIKE.seat[1])], bar: [k(BIKE.bar[0]) + k(0.04), -k(BIKE.bar[1])] };
  }
  // two-bone IK in 2D: the middle joint for a root A, an end B, bone lengths l1, l2, bent to the side `bend` (+1 / -1)
  function ik2(A, B, l1, l2, bend) {
    const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1e-3), a = Math.atan2(dy, dx);
    const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), t = Math.acos(c) * bend;
    return [A[0] + Math.cos(a + t) * l1, A[1] + Math.sin(a + t) * l1];
  }
  const limb = (g, A, B, w0, w1, col) => { capsule(g, A, B, w0, w1); g.fillStyle = col; g.fill(); };
  /** the rider: riding (pedalling, hands on the bar) or in a fall's key pose. Drawn far limbs first, then the near ones. */
  function cyclist(g, x, y, s, P = {}) {
    const L = MEN.cy, k = (v) => v * s;
    g.save(); g.translate(x + k(P.bikeDX || 0), y + k(P.bikeDY || 0)); g.rotate(P.bikeRot || 0); g.scale(1, 1 - 0.72 * (P.lie || 0));
    const bk = bicycle(g, s, { ph: P.ph, spin: P.spin, bent: P.bent });
    g.restore();
    const ride = !P.fall;
    g.save(); g.translate(x, y);
    // body frame: the hip, the torso's angle (forward lean while riding), the head on the neck
    const hip = ride ? [bk.seat[0] + (P.bikeDX || 0) * s, bk.seat[1] - k(0.04) + (P.bikeDY || 0) * s] : [k(P.fall.x), -k(P.fall.y)];
    const ta = ride ? -0.62 + (P.lean || 0) : P.fall.rot;                                 // torso angle from vertical (rad, + leans back)
    const up = [Math.sin(ta), -Math.cos(ta)], shoulder = [hip[0] + up[0] * k(0.55) + k(0.04), hip[1] + up[1] * k(0.55)];
    const neck = [hip[0] + up[0] * k(0.64), hip[1] + up[1] * k(0.64)], headC = [neck[0] + up[0] * k(0.14) + k(0.03), neck[1] + up[1] * k(0.14)];
    const jeans = '#2b3442', jeansD = '#1f2631', jk = L.jacket, jkD = mix(L.jacket, '#000000', 0.28), skin = L.skin;
    // legs (far first): riding = feet on the pedals by IK; falling = keyed angles
    const legs = [-1, 1].map((sg) => {
      const H = [hip[0], hip[1]];
      let F, K;
      if (ride) { F = bk.pedal(sg).map((v, i) => v + (i ? (P.bikeDY || 0) * s : (P.bikeDX || 0) * s)); K = ik2(H, F, k(0.45), k(0.45), -1); }
      else { const fa = P.fall.hip[sg > 0 ? 1 : 0] + ta, ka = P.fall.knee[sg > 0 ? 1 : 0]; K = [H[0] + Math.sin(fa) * k(0.45), H[1] + Math.cos(fa) * k(0.45)]; F = [K[0] + Math.sin(fa - ka) * k(0.45), K[1] + Math.cos(fa - ka) * k(0.45)]; }
      return { sg, H, K, F };
    });
    for (const Lg of legs.filter((l) => l.sg < 0)) { limb(g, Lg.H, Lg.K, k(0.1), k(0.085), jeansD); limb(g, Lg.K, Lg.F, k(0.085), k(0.066), jeansD); g.fillStyle = '#111'; ell(g, Lg.F[0] + k(0.05), Lg.F[1] + k(0.02), k(0.1), k(0.045)); g.fill(); }
    // far arm
    const arms = [-1, 1].map((sg) => {
      const S = [shoulder[0] - sg * k(0.03), shoulder[1]];
      let Wr, E;
      if (ride) { Wr = [bk.bar[0] + (P.bikeDX || 0) * s, bk.bar[1] + (P.bikeDY || 0) * s]; E = ik2(S, Wr, k(0.3), k(0.28), 1); }
      else { const sa = P.fall.sh[sg > 0 ? 1 : 0] + ta, ea = P.fall.el[sg > 0 ? 1 : 0]; E = [S[0] + Math.sin(sa) * k(0.3), S[1] + Math.cos(sa) * k(0.3)]; Wr = [E[0] + Math.sin(sa + ea) * k(0.28), E[1] + Math.cos(sa + ea) * k(0.28)]; }
      return { sg, S, E, Wr };
    });
    const drawArm = (A) => { limb(g, A.S, A.E, k(0.085), k(0.072), A.sg < 0 ? jkD : jk); limb(g, A.E, A.Wr, k(0.072), k(0.06), A.sg < 0 ? jkD : jk); g.fillStyle = A.sg < 0 ? mix(skin, '#000000', 0.2) : skin; ell(g, A.Wr[0], A.Wr[1], k(0.068), k(0.062)); g.fill(); };
    drawArm(arms[0]);
    // torso: a tapered jacket from hip to shoulder, the delivery bag strap
    const perp = [-up[1], up[0]];
    const mid = [(hip[0] + shoulder[0]) / 2, (hip[1] + shoulder[1]) / 2];             // a body, not a box: the chest and back bulge
    g.fillStyle = jk; g.beginPath();
    g.moveTo(hip[0] - perp[0] * k(0.15), hip[1] - perp[1] * k(0.15)); g.quadraticCurveTo(mid[0] - perp[0] * k(0.215), mid[1] - perp[1] * k(0.215), shoulder[0] - perp[0] * k(0.16), shoulder[1] - perp[1] * k(0.16));
    g.quadraticCurveTo(neck[0] + up[0] * k(0.07), neck[1] + up[1] * k(0.07), shoulder[0] + perp[0] * k(0.16), shoulder[1] + perp[1] * k(0.16));
    g.quadraticCurveTo(mid[0] + perp[0] * k(0.215), mid[1] + perp[1] * k(0.215), hip[0] + perp[0] * k(0.15), hip[1] + perp[1] * k(0.15)); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.7)'; const bandY = 0.32; g.beginPath(); g.moveTo(hip[0] - perp[0] * k(0.152) + up[0] * k(bandY), hip[1] - perp[1] * k(0.152) + up[1] * k(bandY)); g.lineTo(hip[0] + perp[0] * k(0.152) + up[0] * k(bandY), hip[1] + perp[1] * k(0.152) + up[1] * k(bandY)); g.lineTo(hip[0] + perp[0] * k(0.152) + up[0] * k(bandY + 0.05), hip[1] + perp[1] * k(0.152) + up[1] * k(bandY + 0.05)); g.lineTo(hip[0] - perp[0] * k(0.152) + up[0] * k(bandY + 0.05), hip[1] - perp[1] * k(0.152) + up[1] * k(bandY + 0.05)); g.closePath(); g.fill();
    // near leg over the torso's base
    for (const Lg of legs.filter((l) => l.sg > 0)) { limb(g, Lg.H, Lg.K, k(0.105), k(0.09), jeans); limb(g, Lg.K, Lg.F, k(0.09), k(0.07), jeans); g.fillStyle = '#151515'; ell(g, Lg.F[0] + k(0.05), Lg.F[1] + k(0.02), k(0.105), k(0.048)); g.fill(); }
    // the head: skin, the helmet (a rounded shell with a peak), facing the way he rides
    g.save(); g.translate(headC[0], headC[1]); g.rotate(ta * 0.5 + (P.headRot || 0));
    g.fillStyle = skin; ell(g, 0, 0, k(0.1), k(0.12)); g.fill();
    g.fillStyle = mix(skin, '#000000', 0.25); ell(g, k(0.085), k(0.01), k(0.02), k(0.03)); g.fill();      // the nose's side
    g.fillStyle = L.helmet; g.beginPath(); g.ellipse(-k(0.01), -k(0.05), k(0.125), k(0.1), 0, PI * 1.02, TAU * 0.99); g.quadraticCurveTo(k(0.16), -k(0.02), k(0.12), -k(0.04)); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-k(0.06), -k(0.13), k(0.03), k(0.06)); g.fillRect(k(0.01), -k(0.14), k(0.03), k(0.06));
    g.restore();
    drawArm(arms[1]);
    g.restore();
  }

  window.DRAW = { TAU, PI, sstep, R, ell, lg, rg, hex, mix, rgba, capsule, mouth, eye, MEN, head, headSide, FING, POSE, LINE, hand, arm,
    coBust, coSide, ofBust, owBust, cyBust, armBones, fitElbow, elbowFor, life, mj, keyArm, handK, bicycle, cyclist, ik2 };
})();
