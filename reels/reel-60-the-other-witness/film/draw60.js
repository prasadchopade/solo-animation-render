// draw60.js: reel 60's own drawings. Ligne claire in bright daylight: an even black ink line, flat colour, one flat
// shadow tone per surface, no gradients on people. Every function is a pure function of its arguments (seek(t) contract).
//
// Mask mode, for tools/safecheck.mjs: when window.__SAFE is set and D60.MASK.on, every fill and stroke inside
// D60.feat(g, name, fn) is painted in that feature's flat colour and everything outside a feature in black, so the
// checker can measure each feature's rendered pixels (what hides it still hides it).
(() => {
  const { clamp, lerp, mulberry32 } = C;
  const TAU = Math.PI * 2;
  const INK = '#1d1915';
  const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

  // ------------------------------------------------------------------ mask mode
  const MASK = { on: false, cur: null, colors: {}, list: [] };
  function maskColor(name) {
    if (!(name in MASK.colors)) {
      // well-spaced flat colours (a 6x6x6 cube, 40 apart on every channel), never black
      const i = MASK.list.length + 1; MASK.list.push(name);
      const r = 50 + 40 * (i % 6), gg = 50 + 40 * (Math.floor(i / 6) % 6), b = 50 + 40 * (Math.floor(i / 36) % 6);
      MASK.colors[name] = `rgb(${r},${gg},${b})`;
    }
    return MASK.colors[name];
  }
  const fs = (g, c) => { g.fillStyle = MASK.on ? (MASK.cur ? maskColor(MASK.cur) : '#000') : c; };
  const ss = (g, c) => { g.strokeStyle = MASK.on ? (MASK.cur ? maskColor(MASK.cur) : '#000') : c; };
  function feat(g, name, fn) {
    if (!MASK.on) return fn();
    const prev = MASK.cur; MASK.cur = name;
    if (window.__SAFE_BOX) window.__SAFE_BOX(name);
    try { return fn(); } finally { MASK.cur = prev; }
  }
  // alpha that fades a feature: in mask mode a feature is either there or not (no blended mask colours)
  const ga = (g, a) => { g.globalAlpha *= MASK.on ? (a > 0.05 ? 1 : 0) : a; };
  // a background canvas: black in mask mode (it is never a feature)
  const bg = (g, c, x = 0, y = 0) => { if (MASK.on) { g.save(); g.fillStyle = '#000'; g.fillRect(x, y, c.width, c.height); g.restore(); } else g.drawImage(c, x, y); };
  // a translucent fill in normal mode (shadows, glass) is skipped in mask mode unless it belongs to a feature
  const soft = (g, c) => { if (MASK.on && !MASK.cur) return false; fs(g, c); return true; };

  // ------------------------------------------------------------------ paths
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); };
  const rr = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  function poly(g, pts, close = true) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (close) g.closePath(); }
  // a smooth closed shape through points (Catmull-Rom as Béziers)
  function blob(g, pts, close = true, k = 0.5) {
    const n = pts.length; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    const P = (i) => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (close ? n : n - 1); i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 3, p1[1] + (p2[1] - p0[1]) * k / 3, p2[0] - (p3[0] - p1[0]) * k / 3, p2[1] - (p3[1] - p1[1]) * k / 3, p2[0], p2[1]);
    }
    if (close) g.closePath();
  }
  // fill the current path, then ink it
  function fillInk(g, c, lw = 5) { fs(g, c); g.fill(); ink(g, lw); }
  function ink(g, lw = 5) { ss(g, INK); g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  // a flat shadow shape clipped to a form: path(form) then path(shadow)
  function shade(g, formPath, shadowPath, c) {
    g.save(); formPath(); g.clip(); shadowPath(); if (soft(g, c)) g.fill(); g.restore();
  }

  // ------------------------------------------------------------------ the head rig
  // A head in its own units (about 370 wide, chin near y 240, crown at -262), turned by yaw (0 faces the lens, +PI/2
  // looks to screen right, PI shows the back). Features sit on a cylinder: x = R sin(a + yaw), seen while cos(a + yaw) > 0.
  // L: the look. L.shape = { crown, cheek, jaw, chin, chinY } (1 = average), L.nose = 'straight'|'round'|'hook'|'button'|
  // 'wide', L.ew/eh/ir/ey eyes, L.brow (thickness) browY browTilt monoBrow, L.mw mouth, L.lip (a lower-lip line), L.crease.
  // o: yaw, look [x,y] (-1..1), blink (0..1), open (mouth 0..1), smile (-1..1), brow (raise -1..1), frown (0..1).
  const R = 176;
  const yawX = (a, yaw, r = R) => r * Math.sin(a + yaw);
  const yawC = (a, yaw) => Math.cos(a + yaw);
  const SH = (L) => Object.assign({ crown: 1, cheek: 1, jaw: 1, chin: 1, chinY: 0 }, L.shape || {});
  function headPts(L, yaw) {
    const q = SH(L), s = Math.sin(yaw), CW = 184 * q.crown, KW = 190 * q.cheek, JW = 142 * q.jaw, CH = 70 * q.chin, cy = q.chinY;
    const pts = [[0, -264], [CW * 0.8, -236], [CW, -124], [KW, -8], [KW * 0.95, 76], [JW, 166], [CH, 224 + cy], [0, 242 + cy], [-CH, 224 + cy], [-JW, 166], [-KW * 0.95, 76], [-KW, -8], [-CW, -124], [-CW * 0.8, -236]];
    // turn: the front of the face (lower down) swings further than the skull, and the far side narrows
    return pts.map(([x, y]) => { const F = y < -120 ? 8 : y < 60 ? 20 : 30, far = x * s < 0 ? 1 - 0.22 * Math.abs(s) : 1 + 0.04 * Math.abs(s); return [x * far + s * F, y]; });
  }
  const headPath = (g, L, yaw) => blob(g, headPts(L, yaw));
  function eyeShape(g, x, y, w, h, close) {
    const up = h * (1 - close), dn = h * 0.78 * (1 - close * 0.85);
    g.beginPath(); g.moveTo(x - w, y + 2); g.bezierCurveTo(x - w * 0.6, y - up * 1.35, x + w * 0.6, y - up * 1.35, x + w, y + 2);
    g.bezierCurveTo(x + w * 0.6, y + dn * 1.2, x - w * 0.6, y + dn * 1.2, x - w, y + 2); g.closePath();
  }
  function nose(g, L, yaw, lw) {
    const s = Math.sin(yaw), c = Math.cos(yaw), kind = L.nose || 'straight';
    const nx = yawX(0, yaw) + s * (L.noseOut ?? 28), ny = L.noseY ?? 48, nw = (L.noseW ?? 26) * (0.65 + 0.35 * c), dir = s >= 0 ? 1 : -1;
    g.save(); g.translate(nx, ny);
    // the bridge: a line down the near side of the nose, curling into the tip
    const top = kind === 'button' ? -26 : -52, tipX = s * 16 + (kind === 'hook' ? dir * 8 : 0), tipY = kind === 'hook' ? 8 : 4;
    g.beginPath(); g.moveTo(s * 6 - dir * 6, top);
    if (kind === 'round' || kind === 'wide' || kind === 'button') g.bezierCurveTo(s * 10 - dir * 4, top * 0.5, tipX + dir * nw * 0.9, -8, tipX + dir * nw * 0.55, tipY + 6);
    else g.bezierCurveTo(s * 10 - dir * 2, top * 0.45, tipX + dir * nw * 0.7, -12, tipX + dir * nw * 0.35, tipY + 8);
    ink(g, lw * 0.85);
    // the nostril wings and the base
    const wide = kind === 'wide' ? 1.3 : kind === 'button' ? 0.8 : 1;
    g.beginPath(); g.moveTo(tipX - nw * wide * 0.9, tipY + 2); g.quadraticCurveTo(tipX - nw * wide * 0.7, tipY + 16, tipX - nw * 0.25, tipY + 12); ink(g, lw * 0.75);
    if (c > 0.35) { g.beginPath(); g.moveTo(tipX + nw * wide * 0.9, tipY + 2); g.quadraticCurveTo(tipX + nw * wide * 0.7, tipY + 16, tipX + nw * 0.25, tipY + 12); ink(g, lw * 0.75); }
    ell(g, tipX - nw * 0.42, tipY + 8, 5.5 * (0.6 + 0.4 * c), 3.6); fs(g, INK); g.fill();
    if (c > 0.3) { ell(g, tipX + nw * 0.42, tipY + 8, 5.5 * c, 3.6); fs(g, INK); g.fill(); }
    g.restore();
  }
  function head(g, L, o = {}) {
    const yaw = o.yaw ?? 0, look = o.look || [0, 0], blink = o.blink ?? 0, open = o.open ?? 0, smile = o.smile ?? 0;
    const brow = o.brow ?? 0, frown = o.frown ?? 0, lw = 5.5 / (o.inkScale ?? 1);
    const back = Math.cos(yaw) < -0.05;                                   // more back than face
    const q = SH(L), KW = 190 * q.cheek;
    // ears (behind the head when on the far side)
    const ear = (k, behind) => {
      const a = k * 1.5, c = yawC(a, yaw);
      if ((c < 0) !== behind) return;
      const x = yawX(a, yaw, KW * 1.0) + Math.sin(yaw) * 10, sc = 0.5 + 0.5 * Math.abs(Math.sin(a + yaw)), es = L.ear ?? 1;
      g.save(); g.translate(x, -2); g.scale(sc * es, es);
      g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(k * 40, -52, k * 36, 20, k * 6, 44); g.bezierCurveTo(-k * 8, 50, -k * 12, 30, -k * 6, 10); g.closePath(); fillInk(g, L.skin, lw);
      if (c > -0.25) { g.beginPath(); g.moveTo(k * 4, -30); g.bezierCurveTo(k * 26, -30, k * 22, 10, k * 4, 22); ss(g, L.skinD); g.lineWidth = lw * 0.9; g.stroke(); }
      // his left ear (screen right when he faces us): a gold hoop through the lobe, big enough to read on a phone
      if (L.earring && k === 1 && !o.blank) feat(g, 'hoop', () => { const hr = 18; g.beginPath(); g.arc(k * 2, 54, hr, 0, TAU); ss(g, INK); g.lineWidth = 14; g.stroke(); g.beginPath(); g.arc(k * 2, 54, hr, 0, TAU); ss(g, '#f5c430'); g.lineWidth = 8; g.stroke(); g.beginPath(); g.arc(k * 2, 54, hr, 3.6, 4.6); ss(g, '#fff6cf'); g.lineWidth = 3.5; g.stroke(); });
      g.restore();
    };
    ear(-1, true); ear(1, true);
    if (L.hairBack) L.hairBack(g, L, yaw, lw, back);
    // the face
    headPath(g, L, yaw); fillInk(g, L.skin, lw);
    shade(g, () => headPath(g, L, yaw), () => { const sx = -KW * 1.34 + 60 * Math.sin(yaw); g.beginPath(); g.ellipse(sx, 30, KW * 0.6, 340, 0, 0, TAU); }, L.skinD);
    if (!back && !o.blank) {
      const fade = clamp(Math.cos(yaw) * 3);                                  // features fade out as the face turns away
      g.save(); g.globalAlpha *= fade;
      if (L.beard) L.beard(g, L, yaw, lw);
      // eyes
      for (const k of [-1, 1]) {
        const a = k * 0.4, c = yawC(a, yaw); if (c <= 0.05) continue;
        const ex = yawX(a, yaw), ew = (L.ew ?? 40) * c, eh = L.eh ?? 24, ey = L.ey ?? -14;
        eyeShape(g, ex, ey, ew, eh, blink); fs(g, '#fffdf6'); g.fill();
        g.save(); eyeShape(g, ex, ey, ew, eh, blink); g.clip();
        const ir = (L.ir ?? 17), ix = ex + look[0] * ew * 0.5 + Math.sin(yaw) * ew * 0.25, iy = ey + 2 + look[1] * eh * 0.45;
        ell(g, ix, iy, ir * Math.max(0.55, c), ir); fs(g, L.iris || '#3a2416'); g.fill();
        ell(g, ix, iy, ir * 0.52 * Math.max(0.55, c), ir * 0.52); fs(g, '#0d0a08'); g.fill();
        ell(g, ix - ir * 0.32, iy - ir * 0.38, ir * 0.25, ir * 0.25); fs(g, '#ffffff'); g.fill();
        g.restore();
        // the lower lid thin, the upper lid heavy
        eyeShape(g, ex, ey, ew, eh, blink); ink(g, lw * 0.8);
        const up = eh * (1 - blink);
        g.beginPath(); g.moveTo(ex - ew - 3, ey + 3); g.bezierCurveTo(ex - ew * 0.6, ey - up * 1.36, ex + ew * 0.6, ey - up * 1.36, ex + ew + 3, ey + 3); ink(g, lw * 1.45);
        if (L.crease && blink < 0.5) { g.beginPath(); g.moveTo(ex - ew * 0.7, ey - up * 0.9 - 6); g.quadraticCurveTo(ex, ey - up * 1.55 - 6, ex + ew * 0.75, ey - up * 0.95 - 4); ss(g, L.skinD); g.lineWidth = lw * 0.8; g.stroke(); }
        if (blink > 0.85) { g.beginPath(); g.moveTo(ex - ew, ey + 2); g.quadraticCurveTo(ex, ey + 12, ex + ew, ey + 2); ink(g, lw * 1.2); }
        if (L.lash) { g.beginPath(); g.moveTo(ex + k * ew * 0.96, ey - 1); g.lineTo(ex + k * (ew + 11), ey - 12); ink(g, lw * 0.9); }
        // the brow
        const by = ey - (L.browY ?? 50) - brow * 12, bt = (L.browTilt ?? 0) * k + frown * 9;
        const bw = ew * 1.1, bth = L.brow ?? 12;
        g.save(); g.translate(ex, by);
        g.beginPath(); g.moveTo(-bw, 6 + (k < 0 ? -bt : bt) * 0.5); g.quadraticCurveTo(0, -10 - bth * 0.3, bw, 6 + (k > 0 ? -bt : bt) * 0.5);
        ss(g, L.hair || INK); g.lineWidth = bth; g.lineCap = 'round'; g.stroke();
        g.restore();
      }
      if (L.monoBrow) {                                                          // the two brows run into one over the nose
        const c1 = yawC(-0.4, yaw), c2 = yawC(0.4, yaw);
        if (c1 > 0.05 && c2 > 0.05) {
          const by = (L.ey ?? -14) - (L.browY ?? 50) + 4 - brow * 12, x1 = yawX(-0.4, yaw) + (L.ew ?? 40) * c1 * 1.05, x2 = yawX(0.4, yaw) - (L.ew ?? 40) * c2 * 1.05;
          g.beginPath(); g.moveTo(x1, by); g.quadraticCurveTo((x1 + x2) / 2, by + 8, x2, by); ss(g, L.hair); g.lineWidth = (L.brow ?? 12) * 0.62; g.lineCap = 'round'; g.stroke();
        }
      }
      nose(g, L, yaw, lw);
      // the mouth
      const mx = yawX(0, yaw) + Math.sin(yaw) * 14, my = L.mouthY ?? 122, mc = yawC(0, yaw);
      g.save(); g.translate(mx, my); g.scale(0.55 + 0.45 * mc, 1);
      const mw = (L.mw ?? 46) * (1 - 0.25 * open) + smile * 8;
      if (open < 0.04) {
        g.beginPath(); g.moveTo(-mw, -smile * 10 + frown * 6); g.quadraticCurveTo(0, 8 + smile * 16 - frown * 12, mw, -smile * 10 + frown * 6); ink(g, lw * 1.05);
        if (L.lip) { g.beginPath(); g.moveTo(-mw * 0.45, 20 + smile * 4); g.quadraticCurveTo(0, 28 + smile * 6, mw * 0.45, 20 + smile * 4); ss(g, L.skinD); g.lineWidth = lw * 0.9; g.stroke(); }
      } else {
        const top = 10 + 30 * open, bot = 16 + 70 * open;
        const shape = () => { g.beginPath(); g.moveTo(-mw, 0); g.bezierCurveTo(-mw * 0.7, -top, mw * 0.7, -top, mw, 0); g.bezierCurveTo(mw * 0.75, bot, -mw * 0.75, bot, -mw, 0); g.closePath(); };
        shape(); fs(g, '#5a1a1c'); g.fill();
        g.save(); shape(); g.clip(); ell(g, 0, bot * 0.8, mw * 0.6, bot * 0.35); fs(g, '#d9646a'); g.fill(); rr(g, -mw * 0.6, -top - 4, mw * 1.2, 10 + 6 * open, 4); fs(g, '#fffdf6'); g.fill(); g.restore();
        shape(); ink(g, lw);
      }
      g.restore();
      if (L.must) L.must(g, L, yaw, lw, mx, my);
      if (L.mole) { const a = L.mole[0], c = yawC(a, yaw); if (c > 0.1) { ell(g, yawX(a, yaw), L.mole[1], 7 * c, 7); fs(g, '#3a1f12'); g.fill(); } }
      if (L.marks) L.marks(g, L, yaw, lw);
      g.restore();
    }
    if (L.hairFront) L.hairFront(g, L, yaw, lw, back);
    ear(-1, false); ear(1, false);
    if (L.hat) L.hat(g, L, yaw, lw, back, o);
    if (L.glasses && !back) L.glasses(g, L, yaw, lw);
  }

  // ------------------------------------------------------------------ hair and hats
  // a hair mass over the crown down to a hairline (shifted by yaw); the back view runs it down to the nape
  function hairCap(opts) {
    return (g, L, yaw, lw, back) => {
      const q = SH(L), w = 184 * q.crown + (opts.puff ?? 10), sh = Math.sin(yaw) * 26, top = -264 - (opts.height ?? 26);
      const line = opts.line ?? -150, side = opts.side ?? -40;
      const pts = [[-w - 6, side], [-w - 10, -150], [-w * 0.8, -240], [-w * 0.3 + sh * 0.4, top - 4], [w * 0.3 + sh * 0.4, top - 4], [w * 0.8, -240], [w + 10, -150], [w + 6, side]];
      const front = back ? (opts.curls ? [[w * 0.86, 60], [w * 0.5, 170], [-w * 0.5, 170], [-w * 0.86, 60]] : [[w * 0.9, -40], [w * 0.4, 40], [-w * 0.4, 40], [-w * 0.9, -40]]) : (opts.hairline ? opts.hairline(w, sh, line) : [[w - 30, side - 20], [w * 0.62 + sh, line + 20], [w * 0.2 + sh, line], [-w * 0.2 + sh, line + 6], [-w * 0.62 + sh, line + 26], [-w + 30, side - 20]]);
      if (opts.curls) {
        // curls: a mass of small round tufts; only the outside of the mass is inked
        const r = mulberry32(opts.curls), tufts = [];
        for (let i = 0; i < 26; i++) { const u = i / 25, ang = Math.PI * (1.02 + 0.96 * u); tufts.push([Math.cos(ang) * (w + 4) + sh * 0.4, -150 + Math.sin(ang) * ((-150 - top) + 6), 26 + r() * 10]); }
        if (!back) for (let i = 0; i < 9; i++) { const u = i / 8; tufts.push([lerp(-w * 0.78, w * 0.78, u) + sh, line + 12 + (r() - 0.5) * 16, 22 + r() * 8]); }
        else for (let row = 0; row < 7; row++) for (let i = 0; i < 7; i++) { const u = i / 6, sq = row < 4 ? 1 - row * 0.06 : 0.82 - (row - 4) * 0.12; tufts.push([lerp(-w * 0.88, w * 0.88, u) * sq + sh * 0.3, -120 + row * 46, 28 + r() * 8]); }
        for (const [x, y, rad] of tufts) { ell(g, x, y, rad, rad); ink(g, lw * 2); }
        blob(g, [...pts, ...front]); fs(g, L.hair); g.fill();
        for (const [x, y, rad] of tufts) { ell(g, x, y, rad, rad); fs(g, L.hair); g.fill(); }
        if (!MASK.on) { ss(g, 'rgba(255,255,255,0.16)'); g.lineWidth = lw * 0.6; for (let i = 0; i < 14; i++) { const x = (r() - 0.5) * w * 1.4 + sh * 0.5, y = top + 40 + r() * 70; g.beginPath(); g.arc(x, y, 9 + r() * 6, 3.6, 5.6); g.stroke(); } }
        return;
      }
      blob(g, [...pts, ...front]); fillInk(g, L.hair, lw);
      if (opts.part && !back && !MASK.on) { g.beginPath(); g.moveTo(opts.part * w + sh, line - 6); g.quadraticCurveTo(opts.part * w * 0.9 + sh * 0.6, -230, opts.part * w * 0.6 + sh * 0.3, top + 6); ss(g, 'rgba(255,255,255,0.35)'); g.lineWidth = lw * 0.8; g.stroke(); }
      if (opts.combed && !MASK.on) { ss(g, 'rgba(255,255,255,0.2)'); g.lineWidth = lw * 0.6; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * w * 0.22 + sh, line - 4); g.quadraticCurveTo(i * w * 0.24 + sh * 0.7, -230, i * w * 0.16 + sh * 0.4, top + 10); g.stroke(); } }
      if (opts.waves && !MASK.on) { ss(g, 'rgba(255,255,255,0.2)'); g.lineWidth = lw * 0.7; for (let i = 0; i < 4; i++) { const y = top + 30 + i * 26; g.beginPath(); g.moveTo(-w * 0.6 + sh * 0.4, y + 14); g.bezierCurveTo(-w * 0.2, y - 10, w * 0.1, y + 26, w * 0.6 + sh * 0.4, y); g.stroke(); } }
      if (opts.stubble && !MASK.on) { const r = mulberry32(opts.stubble); g.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 60; i++) { ell(g, (r() - 0.5) * w * 1.6 + sh, top + 30 + r() * 100, 2, 2); g.fill(); } }
    };
  }
  // the yellow beanie: a knit dome, a folded cuff with ribs, a small pom
  const BEANIE = { body: '#ffcc1a', shade: '#e2a50b', cuff: '#ffd94d', rib: '#c98d07' };
  function beanie(g, L, yaw, lw, back, o = {}) {
    const w = 184 * SH(L).crown + 18, sh = Math.sin(yaw) * 20;
    feat(g, o.featHat || 'beanie', () => {
      // the dome
      const dome = () => blob(g, [[-w, -96], [-w * 0.98, -190], [-w * 0.7, -282], [sh * 0.5, -318], [w * 0.7, -282], [w * 0.98, -190], [w, -96]], false);
      dome(); g.closePath(); fillInk(g, BEANIE.body, lw);
      shade(g, () => { dome(); g.closePath(); }, () => { ell(g, -w * 1.1 + sh, -180, w * 0.55, 220); }, BEANIE.shade);
      // knit lines on the dome, following its curve
      ss(g, BEANIE.rib); g.lineWidth = lw * 0.55;
      for (let i = -3; i <= 3; i++) { const u = i / 4, x = u * w * 0.85 + sh * (1 - Math.abs(u)); g.beginPath(); g.moveTo(x, -120); g.quadraticCurveTo(x * 0.9, -220, x * 0.45 + sh * 0.4, -300); g.stroke(); }
      // the pom
      ell(g, sh * 0.6, -322, 34, 26); fillInk(g, BEANIE.cuff, lw);
      // the cuff, a band round the brow
      const cuff = () => { g.beginPath(); g.moveTo(-w - 8, -150); g.quadraticCurveTo(sh, -176, w + 8, -150); g.lineTo(w + 6, -78); g.quadraticCurveTo(sh, -100, -w - 6, -78); g.closePath(); };
      cuff(); fillInk(g, BEANIE.cuff, lw);
      g.save(); cuff(); g.clip(); ss(g, BEANIE.rib); g.lineWidth = lw * 0.6;
      for (let i = -10; i <= 10; i++) { const x = i * w * 0.1 + sh * (1 - Math.abs(i) / 10); g.beginPath(); g.moveTo(x, -180); g.lineTo(x * 1.02, -70); g.stroke(); }
      g.restore(); cuff(); ink(g, lw);
    });
  }

  // ------------------------------------------------------------------ the cast
  const SKIN = { a: ['#c58a5e', '#a06a44'], b: ['#b87c52', '#94603d'], c: ['#cf9a6c', '#ab7650'], d: ['#a9714a', '#875536'] };
  // moustaches and beards, drawn on the face's centre line (mx, my: the mouth)
  const mustache = (kind) => (g, L, yaw, lw, mx, my) => {
    const c = 0.55 + 0.45 * Math.cos(yaw), w = (kind === 'thick' ? 64 : 54) * c, th = kind === 'thick' ? 26 : 11;
    g.save(); g.translate(mx, my - 22);
    g.beginPath(); g.moveTo(0, -6); g.bezierCurveTo(-w * 0.4, -14, -w * 0.9, -6, -w, th * 0.5 + 8);
    g.bezierCurveTo(-w * 0.7, th * 0.2 + 2, -w * 0.3, th - 2, 0, th * 0.55); g.bezierCurveTo(w * 0.3, th - 2, w * 0.7, th * 0.2 + 2, w, th * 0.5 + 8);
    g.bezierCurveTo(w * 0.9, -6, w * 0.4, -14, 0, -6); g.closePath(); fillInk(g, L.hair, lw * 0.7);
    g.restore();
  };
  const shortBeard = (g, L, yaw, lw) => {
    const w = 190 * SH(L).cheek, sh = Math.sin(yaw) * 10;
    g.save(); headPath(g, L, yaw); g.clip();
    g.beginPath(); g.moveTo(-w - 10, 40); g.bezierCurveTo(-w * 0.9, 120, -w * 0.5, 120, -60 + sh, 150); g.quadraticCurveTo(sh, 136, 60 + sh, 150);
    g.bezierCurveTo(w * 0.5, 120, w * 0.9, 120, w + 10, 40); g.lineTo(w + 20, 300); g.lineTo(-w - 20, 300); g.closePath(); fs(g, L.hair); g.fill();
    g.restore();
  };
  const roundGlasses = (g, L, yaw, lw) => {
    for (const k of [-1, 1]) { const c = yawC(k * 0.4, yaw); if (c <= 0.05) continue; ell(g, yawX(k * 0.4, yaw), (L.ey ?? -14) + 2, 52 * c, 46); ink(g, lw * 1.1); }
    const a = yawX(-0.4, yaw) + 52 * yawC(-0.4, yaw), b = yawX(0.4, yaw) - 52 * yawC(0.4, yaw); g.beginPath(); g.moveTo(a, -18); g.quadraticCurveTo((a + b) / 2, -30, b, -18); ink(g, lw);
  };
  // the hair shapes of the cast
  const curlyCrop = (seed) => hairCap({ height: 34, puff: 4, line: -170, side: -78, curls: seed });
  const sidePart = hairCap({ height: 22, puff: 6, line: -150, side: -60, part: -0.45, hairline: (w, sh, line) => [[w - 26, -80], [w * 0.5 + sh, line + 4], [w * 0.1 + sh, line - 24], [-w * 0.3 + sh, line - 8], [-w * 0.7 + sh, line + 50], [-w + 26, -60]] });
  const wavy = hairCap({ height: 50, puff: 24, line: -146, side: -16, waves: true, hairline: (w, sh, line) => [[w - 6, -24], [w * 0.7 + sh, line + 14], [w * 0.35 + sh, line + 38], [sh, line + 8], [-w * 0.35 + sh, line + 38], [-w * 0.7 + sh, line + 14], [-w + 6, -24]] });
  const buzz = hairCap({ height: 6, puff: 2, line: -186, side: -96, stubble: 7 });
  const slick = hairCap({ height: 40, puff: 10, line: -190, side: -74, combed: true, hairline: (w, sh, line) => [[w - 30, -96], [w * 0.4 + sh, line], [-w * 0.4 + sh, line], [-w + 30, -96]] });
  // her hair: parted in the middle, smooth over the ears, gathered in a low bun at the nape (seen from behind)
  const herHair = (g, L, yaw, lw, back) => {
    const q = SH(L), w = 184 * q.crown + 12, s = Math.sin(yaw), c = Math.cos(yaw), sh = s * 26;
    if (c < 0.35) {
      // from behind (or nearly): the whole head of hair, the parting gone, the bun low at the nape
      blob(g, [[-w - 4, 40], [-w - 10, -150], [-w * 0.8, -244], [sh * 0.3, -294], [w * 0.8, -244], [w + 10, -150], [w + 4, 40], [w * 0.5, 150], [-w * 0.5, 150]]); fillInk(g, L.hair, lw);
      if (!MASK.on) { ss(g, 'rgba(255,255,255,0.18)'); g.lineWidth = lw * 0.6; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 30 + sh * 0.3, -286); g.quadraticCurveTo(i * 50, -100, i * 14 - s * 40, 130); g.stroke(); } }
      const bx = -s * 120, by = 150, bw = 92 * (0.5 + 0.5 * Math.abs(c));
      if (c < 0.2) { ell(g, bx, by, bw, 74); fillInk(g, L.hair, lw); if (!MASK.on) { ss(g, 'rgba(255,255,255,0.2)'); g.lineWidth = lw * 0.6; g.beginPath(); g.arc(bx, by, 46, 3.6, 5.8); g.stroke(); } }
      return;
    }
    // from the front: a centre parting, hair smooth down over the tops of the ears
    const part = sh * 0.6;
    blob(g, [[-w - 4, 10], [-w - 10, -150], [-w * 0.8, -244], [part, -290], [w * 0.8, -244], [w + 10, -150], [w + 4, 10], [w * 0.86, -40], [w * 0.7 + sh, -150], [w * 0.34 + sh, -196], [part, -206], [-w * 0.34 + sh, -196], [-w * 0.7 + sh, -150], [-w * 0.86, -40]]); fillInk(g, L.hair, lw);
    if (!MASK.on) { g.beginPath(); g.moveTo(part, -206); g.lineTo(part * 0.6, -288); ss(g, 'rgba(255,255,255,0.4)'); g.lineWidth = lw * 0.8; g.stroke(); }
    if (c < 0.98) { const bx = -s * 200, by = 120; ell(g, bx, by, 70, 60); fillInk(g, L.hair, lw); }   // the bun shows past her neck as she turns
  };
  // the yellow beanie's owner shows a little hair at the temples and over the ears
  const youHair = (g, L, yaw, lw, back) => {
    if (back) return;
    const sh = Math.sin(yaw) * 24, w = 186 * SH(L).cheek;
    for (const k of [-1, 1]) { const c = yawC(k * 1.2, yaw); if (c < -0.1) continue; const x = yawX(k * 1.25, yaw, w); blob(g, [[x - k * 6, -112], [x + k * 22, -100], [x + k * 18, -30], [x + k * 2, 10], [x - k * 14, -40]]); fillInk(g, L.hair, lw * 0.8); }
    for (const [x, y, r] of [[-96, -88, 0.5], [-52, -84, -0.2], [104, -88, -0.6]]) { g.save(); g.translate(x + sh, y); g.rotate(r); g.beginPath(); g.moveTo(-18, -14); g.quadraticCurveTo(4, 12, 20, 34); g.quadraticCurveTo(-2, 6, -18, -14); fillInk(g, L.hair, lw * 0.8); g.restore(); }
  };
  const CAST = {
    // you: a round, soft face, wide eyes, a little dark hair under the beanie, no facial hair
    you: { skin: SKIN.c[0], skinD: SKIN.c[1], hair: '#231a14', shape: { crown: 0.98, cheek: 0.98, jaw: 1.1, chin: 1.15, chinY: -4 }, nose: 'button', noseW: 24,
      ew: 50, eh: 31, ir: 21, brow: 13, browY: 54, browTilt: -3, mw: 38, lash: true, lip: true, hairFront: youHair, hat: beanie },
    // the thief: a narrow face and a pointed chin, short curls, a thin moustache, heavy brows that meet, a long straight
    // nose, a gold hoop in his left ear
    thief: { skin: SKIN.b[0], skinD: SKIN.b[1], hair: '#17110d', shape: { crown: 0.95, cheek: 0.93, jaw: 0.86, chin: 0.78, chinY: 10 }, nose: 'straight', noseW: 24,
      ew: 42, eh: 22, ir: 17, brow: 19, browY: 44, browTilt: 4, monoBrow: true, mw: 42, earring: true, hairFront: curlyCrop(11), must: mustache('thin') },
    // your lineup. 5 is nearly him (curls, the moustache, the brows that meet, a narrow chin) but has no hoop and a rounder
    // nose; 3 has his brows and moustache with straight parted hair; 1 his curls, clean-shaven; 4 curls under glasses
    // and a thick moustache; 6 a beard
    f1: { skin: SKIN.a[0], skinD: SKIN.a[1], hair: '#1a130e', shape: { crown: 1.02, cheek: 1.05, jaw: 1.12, chin: 1.2, chinY: -6 }, nose: 'round', noseW: 28,
      ew: 44, eh: 25, ir: 18, brow: 10, browY: 50, mw: 44, lip: true, hairFront: curlyCrop(21) },
    f3: { skin: SKIN.c[0], skinD: SKIN.c[1], hair: '#15100c', shape: { crown: 0.98, cheek: 0.97, jaw: 1.0, chin: 0.95, chinY: 4 }, nose: 'hook', noseW: 26,
      ew: 40, eh: 22, ir: 16, brow: 18, browY: 44, browTilt: 3, mw: 46, crease: true, hairFront: sidePart, must: mustache('thin') },
    f4: { skin: SKIN.b[0], skinD: SKIN.b[1], hair: '#1c1510', shape: { crown: 1.04, cheek: 1.06, jaw: 1.2, chin: 1.25, chinY: -2 }, nose: 'wide', noseW: 30,
      ew: 38, eh: 22, ir: 16, brow: 14, browY: 50, mw: 46, hairFront: curlyCrop(31), must: mustache('thick'), glasses: roundGlasses },
    f5: { skin: SKIN.a[0], skinD: SKIN.a[1], hair: '#17110d', shape: { crown: 0.96, cheek: 0.95, jaw: 0.9, chin: 0.82, chinY: 8 }, nose: 'round', noseW: 27,
      ew: 42, eh: 22, ir: 17, brow: 19, browY: 44, browTilt: 4, monoBrow: true, mw: 42, hairFront: curlyCrop(41), must: mustache('thin') },
    f6: { skin: SKIN.d[0], skinD: SKIN.d[1], hair: '#1a1410', shape: { crown: 1.0, cheek: 1.02, jaw: 1.1, chin: 1.1, chinY: 6 }, nose: 'straight', noseW: 26,
      ew: 44, eh: 24, ir: 17, brow: 13, browY: 48, mw: 42, crease: true, hairFront: wavy, beard: shortBeard, must: mustache('thin') },
    // her: about forty, a strong face, a centre parting and a low bun
    her: { skin: SKIN.a[0], skinD: SKIN.a[1], hair: '#1a1410', shape: { crown: 0.96, cheek: 0.97, jaw: 0.98, chin: 0.92, chinY: 2 }, nose: 'round', noseW: 25,
      ew: 46, eh: 27, ir: 19, brow: 12, browY: 52, browTilt: 2, mw: 40, lash: true, lip: true, crease: true, hairFront: herHair },
    // her lineup: you at four among five other young people in their twenties, none in a hat
    h1: { skin: SKIN.a[0], skinD: SKIN.a[1], hair: '#1b1410', shape: { crown: 1.0, cheek: 1.0, jaw: 1.05, chin: 1.0 }, nose: 'straight', ew: 44, eh: 25, ir: 18, brow: 12, browY: 50, mw: 42, lip: true, hairFront: sidePart },
    h2: { skin: SKIN.d[0], skinD: SKIN.d[1], hair: '#120e0b', shape: { crown: 0.96, cheek: 0.95, jaw: 0.95, chin: 0.9, chinY: 4 }, nose: 'button', ew: 46, eh: 28, ir: 19, brow: 10, browY: 54, mw: 36, lash: true, lip: true, hairFront: wavy },
    h3: { skin: SKIN.b[0], skinD: SKIN.b[1], hair: '#16110d', shape: { crown: 1.03, cheek: 1.04, jaw: 1.22, chin: 1.2, chinY: -4 }, nose: 'wide', ew: 40, eh: 23, ir: 17, brow: 16, browY: 46, mw: 46, hairFront: buzz },
    h5: { skin: SKIN.c[0], skinD: SKIN.c[1], hair: '#1d1612', shape: { crown: 0.98, cheek: 0.97, jaw: 0.95, chin: 0.9, chinY: 8 }, nose: 'hook', ew: 42, eh: 24, ir: 17, brow: 13, browY: 50, mw: 40, crease: true, hairFront: slick, glasses: roundGlasses },
    h6: { skin: SKIN.a[0], skinD: SKIN.a[1], hair: '#1a130f', shape: { crown: 1.0, cheek: 1.0, jaw: 1.0, chin: 1.05, chinY: 0 }, nose: 'round', ew: 46, eh: 27, ir: 19, brow: 11, browY: 52, mw: 38, lash: true, lip: true, hairFront: curlyCrop(61) },
  };


  // ------------------------------------------------------------------ her, standing (head units: the head is 370 wide)
  // o.yaw turns her (PI: her back to us, 0: facing us); o.bag: the bag on her left shoulder (1) or gone (0);
  // o.grab 0..1: her hand flies up to the shoulder where the bag was; o.look, o.open, o.brow, o.frown for the face
  const KURTA = { body: '#7b55c7', shade: '#5f3fa4', print: '#e6dcff', salwar: '#f1ede4', dupatta: '#f6c64a', dupattaD: '#d9a52c' };
  const BAG = { body: '#e0337a', shade: '#b51f5f', strap: '#8e1748', clasp: '#f2c230' };
  function bagShape(g, x, y, s = 1, rot = 0) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    feat(g, 'bag', () => {
      const b = () => { g.beginPath(); g.moveTo(-96, -60); g.quadraticCurveTo(0, -78, 96, -60); g.lineTo(108, 70); g.quadraticCurveTo(0, 92, -108, 70); g.closePath(); };
      b(); fillInk(g, BAG.body, 6); shade(g, b, () => ell(g, 120, 20, 60, 120), BAG.shade);
      g.beginPath(); g.moveTo(-100, -22); g.quadraticCurveTo(0, -4, 100, -22); ink(g, 5);
      rr(g, -16, -24, 32, 26, 6); fillInk(g, BAG.clasp, 4);
    });
    g.restore();
  }
  // her, standing, in head units (the head 370 wide, its centre at 0,0; the feet near y 1900). yaw: PI shows her back,
  // turning through 3PI/2 (she looks to screen left) to 2PI (she faces you). o: bag (1 on her left shoulder, 0 gone),
  // grab 0..1 (her left hand flies to the empty shoulder), point (0..1, her right hand points at o.pointAt, a body-unit
  // target), breath (a phase), look/open/brow/frown/blink for the face, legs (false hides them)
  function her(g, x, y, s, o = {}) {
    const yaw = o.yaw ?? Math.PI, c = Math.cos(yaw), sn = Math.sin(yaw), front = c > 0, wf = 0.74 + 0.26 * Math.abs(c);
    const L = CAST.her, br = Math.sin((o.breath ?? 0) * TAU) * 6;
    g.save(); g.translate(x, y); g.scale(s, s);
    // which screen side is her left: from behind, screen left; from the front, screen right
    const LS = front ? 1 : -1;
    const sh = (k) => [k * 268 * wf, 372 + br];                         // k = +1 her left, -1 her right (in her terms)
    const sx = (k) => k * LS;                                            // her side k on screen: -1 left, +1 right
    // legs and feet (the salwar, then sandals)
    if (o.legs !== false) for (const k of [-1, 1]) {
      const lx = sx(k) * 78 * wf;
      g.beginPath(); g.moveTo(lx - 60, 1250); g.lineTo(lx - 50, 1830); g.lineTo(lx + 50, 1830); g.lineTo(lx + 64, 1250); g.closePath(); fillInk(g, KURTA.salwar, 6);
      rr(g, lx - 66, 1820, 132, 54, 24); fillInk(g, '#6a4630', 6);
    }
    // the far arm, behind the body (her right from behind is screen right; her left from the front is screen right)
    const armOf = (k) => {
      const S0 = [sx(k) * 268 * wf, 372 + br];
      let T = [sx(k) * 300 * wf, 960 + br];
      if (k === 1 && (o.grab ?? 0) > 0) { const q = o.grab; T = [lerp(T[0], sx(1) * 150 * wf, q), lerp(T[1], 400, q)]; }
      if (k === -1 && (o.point ?? 0) > 0) { const q = o.point, P = o.pointAt || [sx(-1) * 700, 300]; T = [lerp(T[0], P[0], q), lerp(T[1], P[1], q)]; }
      const bend = sx(k) * (k === 1 && (o.grab ?? 0) > 0.3 ? 1 : -1);
      const pose = k === -1 && (o.point ?? 0) > 0.5 ? 'point' : 'open';
      arm(g, S0, T, { a: 300, b: 290, bend, sleeve: KURTA.body, skin: L.skin, cuff: 0.55, pose, side: sx(k) });
    };
    // mid-turn, the arm on the far side goes behind the body (facing screen right her right side is near, and left her left)
    const turning = Math.abs(c) < 0.75, farK = sn > 0 ? 1 : -1;
    feat(g, 'her body', () => {
      if (turning) armOf(farK);
      // the kurta: sloping shoulders, a waist, flaring to the knees
      const body = () => { g.beginPath(); g.moveTo(-320 * wf, 1290); g.bezierCurveTo(-300 * wf, 1050, -230 * wf, 900, -230 * wf, 760); g.bezierCurveTo(-240 * wf, 560, -300 * wf, 420, -268 * wf, 352 + br);
        g.bezierCurveTo(-220 * wf, 300 + br, -140 * wf, 282 + br, -80 * wf, 278 + br); g.lineTo(80 * wf, 278 + br); g.bezierCurveTo(140 * wf, 282 + br, 220 * wf, 300 + br, 268 * wf, 352 + br);
        g.bezierCurveTo(300 * wf, 420, 240 * wf, 560, 230 * wf, 760); g.bezierCurveTo(230 * wf, 900, 300 * wf, 1050, 320 * wf, 1290); g.closePath(); };
      body(); fillInk(g, KURTA.body, 6); shade(g, body, () => ell(g, -430 * wf + sn * 120, 800, 220, 760), KURTA.shade);
      if (!MASK.on) { const r = mulberry32(7); g.fillStyle = KURTA.print; for (let i = 0; i < 52; i++) { const px = (r() - 0.5) * 480 * wf, py = 330 + r() * 940; g.save(); body(); g.clip(); ell(g, px, py, 7, 7); g.fill(); g.restore(); } }
      if (front) { g.beginPath(); g.moveTo(-76 * wf, 280 + br); g.quadraticCurveTo(0, 400 + br, 76 * wf, 280 + br); fs(g, L.skin); g.fill(); ink(g, 5); }
      // the dupatta over her left shoulder, falling in front (from the front) or down her back (from behind)
      const d = sx(1);
      g.beginPath(); g.moveTo(d * 120 * wf, 282 + br); g.bezierCurveTo(d * 250 * wf, 300, d * 300 * wf, 640, d * 262 * wf, 1150); g.lineTo(d * 150 * wf, 1170); g.bezierCurveTo(d * 190 * wf, 760, d * 170 * wf, 440, d * 50 * wf, 296 + br); g.closePath(); fillInk(g, KURTA.dupatta, 5);
    });
    // the neck and the head
    g.beginPath(); g.moveTo(-62, 120); g.lineTo(-68, 300 + br); g.quadraticCurveTo(0, 326 + br, 68, 300 + br); g.lineTo(62, 120); g.closePath(); fillInk(g, L.skin, 6);
    feat(g, 'her head', () => head(g, L, { yaw, look: o.look, open: o.open, brow: o.brow, frown: o.frown, blink: o.blink, smile: o.smile }));
    // the bag on her left shoulder, hanging at her hip
    if ((o.bag ?? 1) > 0) {
      const bx = sx(1) * 300 * wf, by = 900 + br;
      g.beginPath(); g.moveTo(sx(1) * 170 * wf, 300 + br); g.quadraticCurveTo(sx(1) * 330 * wf, 560, bx, by - 70); ss(g, BAG.strap); g.lineWidth = 18; g.lineCap = 'round'; g.stroke();
      bagShape(g, bx, by, 1.0, sx(1) * 0.04);
    }
    // the near arm(s), in front of the body
    feat(g, 'her body', () => { if (turning) armOf(-farK); else { armOf(1); armOf(-1); } });
    g.restore();
  }

  // ------------------------------------------------------------------ arms and hands
  // two-bone IK: from the shoulder s to the target t with bone lengths a, b; bend +1 or -1 picks the elbow's side
  function ik(s, t, a, b, bend = 1) {
    const dx = t[0] - s[0], dy = t[1] - s[1], d = Math.min(Math.hypot(dx, dy), a + b - 0.01), ang = Math.atan2(dy, dx);
    const c = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), off = Math.acos(c) * bend;
    const e = [s[0] + Math.cos(ang - off) * a, s[1] + Math.sin(ang - off) * a];
    const k = Math.hypot(dx, dy) > a + b ? (a + b - 0.01) / Math.hypot(dx, dy) : 1;
    return { e, w: [s[0] + dx * k, s[1] + dy * k] };
  }
  // a limb from p to q, wa wide at p and wb at q, rounded at both ends, filled and inked
  function limb(g, p, q, wa, wb, c, lw = 6) {
    const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
    g.beginPath();
    g.moveTo(p[0] + nx * wa / 2, p[1] + ny * wa / 2); g.lineTo(q[0] + nx * wb / 2, q[1] + ny * wb / 2);
    g.arc(q[0], q[1], wb / 2, ang + Math.PI / 2, ang - Math.PI / 2, true);
    g.lineTo(p[0] - nx * wa / 2, p[1] - ny * wa / 2);
    g.arc(p[0], p[1], wa / 2, ang - Math.PI / 2, ang + Math.PI / 2, true);
    g.closePath(); fillInk(g, c, lw);
  }
  // a hand at w pointing along angle a (radians). pose: 'open' (fingers together, a little spread), 'point' (index out,
  // the others curled, the thumb tucked on the index's side), 'grip' (a closed fist round a strap), 'cup' (round a cup)
  function hand(g, w, a, skin, pose = 'open', o = {}) {
    const sz = o.size ?? 1, side = o.side ?? 1;                    // side: +1 right hand seen from the back of the hand
    g.save(); g.translate(w[0], w[1]); g.rotate(a); g.scale(sz, sz * side);
    const lw = 5 / sz;
    if (pose === 'point') {
      blob(g, [[-6, -30], [40, -34], [62, -16], [60, 22], [34, 34], [-4, 30]]); fillInk(g, skin, lw);
      // the index finger, straight out
      g.beginPath(); g.moveTo(48, -30); g.lineTo(118, -26); g.quadraticCurveTo(132, -18, 118, -10); g.lineTo(52, -8); fillInk(g, skin, lw);
      // curled fingers' knuckles
      for (let i = 0; i < 3; i++) { ell(g, 62, -2 + i * 13, 13, 8); fillInk(g, skin, lw * 0.8); }
      // the thumb along the index's side
      g.beginPath(); g.moveTo(20, -30); g.quadraticCurveTo(56, -50, 78, -38); g.quadraticCurveTo(60, -30, 28, -20); fillInk(g, skin, lw);
    } else if (pose === 'grip') {
      blob(g, [[-6, -32], [36, -36], [64, -18], [66, 22], [36, 36], [-4, 30]]); fillInk(g, skin, lw);
      for (let i = 0; i < 4; i++) { ell(g, 62, -22 + i * 14, 11, 8); fillInk(g, skin, lw * 0.8); }
      g.beginPath(); g.moveTo(18, -32); g.quadraticCurveTo(48, -54, 62, -34); ink(g, lw);
    } else {
      // open: palm and four fingers together, the thumb out to one side
      blob(g, [[-6, -30], [44, -34], [66, -20], [70, 22], [44, 34], [-4, 30]]); fillInk(g, skin, lw);
      g.beginPath(); g.moveTo(60, -30); g.lineTo(122, -28); g.quadraticCurveTo(136, -6, 122, 20); g.lineTo(62, 26); g.closePath(); fillInk(g, skin, lw);
      for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(74, -30 + i * 14); g.lineTo(124, -28 + i * 12); ink(g, lw * 0.6); }
      g.beginPath(); g.moveTo(16, -30); g.quadraticCurveTo(46, -64, 76, -58); g.quadraticCurveTo(64, -40, 34, -22); fillInk(g, skin, lw);
    }
    g.restore();
  }
  // an arm: shoulder s, hand target t, bones a b, bend, sleeve colour, the sleeve ending part-way down the forearm
  function arm(g, s, t, o) {
    const { e, w } = ik(s, t, o.a ?? 230, o.b ?? 220, o.bend ?? 1);
    const cuff = [lerp(e[0], w[0], o.cuff ?? 0.75), lerp(e[1], w[1], o.cuff ?? 0.75)];
    limb(g, e, w, 64, 54, o.skin);                                                   // the forearm's skin
    limb(g, s, e, 96, 78, o.sleeve); limb(g, e, cuff, 80, 72, o.sleeve);             // the sleeve over it
    hand(g, w, Math.atan2(w[1] - e[1], w[0] - e[0]) + (o.twist || 0), o.skin, o.pose || 'open', { side: o.side ?? 1, size: o.handSize ?? 1 });
    return { e, w };
  }

  // ------------------------------------------------------------------ the city bus, side on, facing screen left
  // Units: the body runs x 0 (its nose) to 1800 (its tail), y -640 (roof) to 0 (the skirt); wheels below. o.doors 0..1
  // (the rear door folds open), o.faces: [{ x, L, look, bag }] passengers drawn in the windows (x along the bus).
  const BUS = { top: '#f3eee1', band: '#1f80b4', bandD: '#17648f', stripe: '#e2412f', glass: '#8fc6dc', glassD: '#5f9db7', tyre: '#1d1915', hub: '#b9bdc2' };
  function bus(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    feat(g, 'bus', () => {
      // the body
      const body = () => { g.beginPath(); g.moveTo(60, -640); g.lineTo(1780, -640); g.quadraticCurveTo(1800, -640, 1800, -610); g.lineTo(1800, -20); g.quadraticCurveTo(1800, 0, 1780, 0); g.lineTo(30, 0); g.quadraticCurveTo(0, 0, 4, -30); g.lineTo(20, -560); g.quadraticCurveTo(26, -640, 60, -640); g.closePath(); };
      body(); fillInk(g, BUS.top, 7);
      g.save(); body(); g.clip();
      fs(g, BUS.band); g.fillRect(-10, -250, 1830, 260);
      fs(g, BUS.stripe); g.fillRect(-10, -284, 1830, 30);
      if (soft(g, 'rgba(0,0,0,0.12)')) g.fillRect(-10, -40, 1830, 50);
      g.restore();
      body(); ink(g, 7);
      // the windscreen and the route sign over it
      g.beginPath(); g.moveTo(26, -560); g.lineTo(150, -560); g.lineTo(150, -300); g.lineTo(14, -300); g.closePath(); fillInk(g, BUS.glass, 6);
      rr(g, 40, -620, 300, 48, 8); fillInk(g, '#161412', 5);
      g.font = '700 condensed 44px Bahn'; g.textAlign = 'left'; fs(g, '#ffb21e'); g.fillText('20  STATION', 56, -580);
      // the side windows
      for (let i = 0; i < 7; i++) {
        const wx = 330 + i * 196; if (wx > 1100 && wx < 1340) continue;
        rr(g, wx, -560, 170, 230, 12); fillInk(g, BUS.glass, 6);
        g.save(); rr(g, wx, -560, 170, 230, 12); g.clip(); if (soft(g, 'rgba(255,255,255,0.35)')) { g.beginPath(); g.moveTo(wx + 20, -560); g.lineTo(wx + 70, -560); g.lineTo(wx + 10, -380); g.lineTo(wx - 40, -380); g.closePath(); g.fill(); } g.restore();
      }
    });
    // a passenger: a bust in the bus, clipped to the windows (or to the doorway), each its own feature
    const passenger = (p, clipDoor) => {
      g.save(); g.beginPath();
      if (clipDoor) g.roundRect(1134, -556, 192, 540, 6);
      else for (let i = 0; i < 7; i++) { const wx = 330 + i * 196; if (wx > 1100 && wx < 1340) continue; g.roundRect(wx + 4, -556, 162, 222, 10); }
      g.clip();
      g.translate(p.x, clipDoor ? -330 : -400); g.scale(clipDoor ? 0.46 : 0.34, clipDoor ? 0.46 : 0.34);
      feat(g, p.feat || 'passenger', () => {
        g.beginPath(); g.moveTo(-300, 900); g.lineTo(-280, 420); g.bezierCurveTo(-270, 320, -200, 282, -100, 262); g.lineTo(100, 262); g.bezierCurveTo(200, 282, 270, 320, 280, 420); g.lineTo(300, 900); g.closePath(); fillInk(g, p.shirt || '#5a6f8a', 7);
        head(g, p.L, { yaw: p.yaw ?? 0, look: p.look || [0, 0], smile: p.smile || 0, inkScale: 0.8 });
        if (p.bag) bagShape(g, 80, 560, 1.1, -0.1);
      });
      g.restore();
    };
    for (const p of o.faces || []) if (p.clip !== 'door') passenger(p, false);
    feat(g, 'bus', () => {
      // the rear door: its dark doorway, anyone standing in it, then two glazed panels folding back
      const dx = 1130, dw = 200, open = clamp(o.doors ?? 0);
      rr(g, dx, -560, dw, 548, 8); fillInk(g, '#3d4a55', 6);
      if (open > 0.02) { g.beginPath(); for (let k = 0; k < 4; k++) { g.moveTo(dx + 20, -300 + k * 70); g.lineTo(dx + dw - 20, -300 + k * 70); } ss(g, '#6e7c88'); g.lineWidth = 6; g.stroke(); }
    });
    for (const p of o.faces || []) if (p.clip === 'door') passenger(p, true);
    feat(g, 'bus', () => {
      const dx = 1130, dw = 200, open = clamp(o.doors ?? 0);
      for (const k of [0, 1]) {
        const pw = (dw / 2) * (1 - 0.78 * open), px = k === 0 ? dx : dx + dw - pw;
        rr(g, px, -556, pw, 540, 6); ink(g, 5);
        rr(g, px + pw * 0.15, -520, pw * 0.7, 240, 6); if (soft(g, 'rgba(143,198,220,0.35)')) g.fill(); ink(g, 4);
        rr(g, px + pw * 0.15, -250, pw * 0.7, 210, 6); fs(g, BUS.glassD); g.fill(); ink(g, 4);
      }
      // wheels
      for (const wx of [380, 1540]) { ell(g, wx, 10, 96, 96); fillInk(g, BUS.tyre, 6); ell(g, wx, 10, 46, 46); fillInk(g, BUS.hub, 5); }
    });
    g.restore();
  }

  // a mugshot: a grey tee from the chest up in front of a height chart, the number on a black tile (lineups)
  function mugshot(g, L, x, y, w, h, n, o = {}) {
    g.save();
    feat(g, `card ${n} frame`, () => { rr(g, x, y, w, h, 10); fs(g, '#eef0ea'); g.fill(); });    // the card itself, measured too
    g.save(); rr(g, x, y, w, h, 10); g.clip();
    ss(g, 'rgba(29,25,21,0.28)'); g.lineWidth = 3; for (let k = 1; k < 8; k++) { const yy = y + k * h / 8; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
    const s = o.s ?? (w / 470), cx = x + w / 2 + (o.dx || 0), cy = y + h * 0.47 + (o.dy || 0);
    g.translate(cx, cy); g.scale(s, s);
    const tee = () => { g.beginPath(); g.moveTo(-360, 700); g.lineTo(-340, 420); g.bezierCurveTo(-330, 320, -220, 282, -100, 262); g.lineTo(100, 262); g.bezierCurveTo(220, 282, 330, 320, 340, 420); g.lineTo(360, 700); g.closePath(); };
    tee(); fillInk(g, o.tee || '#8d9298', 6);
    g.beginPath(); g.moveTo(-74, 150); g.lineTo(-80, 290); g.quadraticCurveTo(0, 330, 80, 290); g.lineTo(74, 150); g.closePath(); fillInk(g, L.skin, 6);
    g.beginPath(); g.moveTo(-100, 262); g.quadraticCurveTo(0, 340, 100, 262); ink(g, 6);
    feat(g, o.feat || 'face', () => head(g, L, { look: o.look || [0, 0], blink: o.blink || 0, open: o.open || 0, frown: o.frown ?? 0.15, brow: o.brow || 0, yaw: o.yaw || 0 }));
    g.restore();
    feat(g, `card ${n} frame`, () => { rr(g, x, y, w, h, 10); ink(g, 6); });
    // the number on its black tile
    feat(g, `number ${n}`, () => { rr(g, x + 14, y + h - 96, 82, 82, 10); fs(g, '#1d1915'); g.fill(); g.font = '700 condensed 70px Bahn'; g.textAlign = 'center'; fs(g, '#fffaf0'); g.fillText(String(n), x + 55, y + h - 30); });
    g.restore();
  }

  window.D60 = { INK, TAU, MASK, maskColor, fs, ss, feat, soft, ga, bg, ell, rr, poly, blob, fillInk, ink, shade, head, hairCap, beanie, BEANIE, CAST, SKIN, sstep, mugshot, her, bagShape, KURTA, BAG, bus, BUS, ik, limb, hand, arm };
})();
