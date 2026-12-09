// Reel 62 · Who's Choking?: the family, cut in the print's style. A person is drawn in head units (the head is 100 wide,
// its centre the origin) and placed by (x, y, s): s = the head's width on screen / 100. Faces turn a little (turn -1..1),
// tip back (pitch), and carry the reel's expressions: a cough, a laugh, sleep, a tight smile, talk. Arms are one bent
// limb each, shoulder to wrist (no seam at the elbow), and hands have fingers.
(() => {
  const { PAL, H32, cutPath, cutPoly, block, stroke, gouge } = window.PR;
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const SKIN = { base: '#c98d62', dark: '#a56b45', lite: '#e0aa80' };

  // ---------------------------------------------------------------- heads
  // E: { turn, pitch, tilt, eyes: open 0..1 | 'shut' | 'smile', look: [dx, dy], wide, brow: raise, knit, mouth: { open, wide, smile, kind },
  //      flush 0..1, sil (silhouette: ink only) }
  function headShape(g, P) {
    const tw = P.turn || 0, jaw = P.jaw ?? 1;
    const pts = [[0, -64], [33, -58], [50, -30], [51, 4], [44, 34], [26 * jaw, 56], [0, 63], [-26 * jaw, 56], [-44, 34], [-51, 4], [-50, -30], [-33, -58]];
    const q = pts.map(([x, y]) => [x * (x * tw > 0 ? 1 - Math.abs(tw) * 0.12 : 1) + tw * 4, y]);
    return () => cutPath(g, q, 1.2, P.seed || 1);
  }
  function eye(g, x, y, E, side, P) {
    const sq = 1 - Math.abs(P.turn || 0) * (side * (P.turn || 0) < 0 ? 0.35 : 0) ;
    const w = 15 * sq, kind = E.eyes;
    g.save(); g.translate(x, y);
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'shut' || kind === 'squeeze') {                       // closed: a lid line (squeezed: a tight chevron)
      g.beginPath();
      if (kind === 'squeeze') { g.moveTo(-w, -4); g.lineTo(w * 0.15, 3); g.lineTo(w, -3); }
      else { g.moveTo(-w, -1); g.quadraticCurveTo(0, 7, w, -1); }
      g.strokeStyle = PAL.ink; g.lineWidth = 5; g.stroke();
      if (kind === 'shut') { g.beginPath(); g.moveTo(-w * 0.9, 1); g.lineTo(-w * 1.15, 4); g.lineWidth = 2.5; g.stroke(); }
    } else if (kind === 'smile') {                                       // laughing: upside-down crescents
      g.beginPath(); g.moveTo(-w, 3); g.quadraticCurveTo(0, -10, w, 3); g.strokeStyle = PAL.ink; g.lineWidth = 5.5; g.stroke();
    } else {
      const open = clamp(typeof kind === 'number' ? kind : 1), wide = E.wide || 0, h = (8 + 4 * wide) * open + 0.5;
      const [lx, ly] = E.look || [0, 0];
      g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(0, -h * 1.5, w, 0); g.quadraticCurveTo(0, h * 1.15, -w, 0); g.closePath();
      g.fillStyle = '#fbf6ea'; g.fill();
      g.save(); g.clip();
      g.beginPath(); g.arc(lx * 5 + (P.turn || 0) * 3, ly * 3 + 0.5, 6.8 - wide * 1.2, 0, TAU); g.fillStyle = PAL.ink; g.fill();
      g.beginPath(); g.arc(lx * 5 + (P.turn || 0) * 3 - 2, ly * 3 - 2, 1.9, 0, TAU); g.fillStyle = '#fbf6ea'; g.fill();
      g.restore();
      g.beginPath(); g.moveTo(-w - 1, 0.5); g.quadraticCurveTo(0, -h * 1.5 - 1, w + 1, 0.5);
      g.strokeStyle = PAL.ink; g.lineWidth = 4.5; g.stroke();                                              // the upper lid
      g.beginPath(); g.moveTo(-w * 0.6, h * 0.9); g.quadraticCurveTo(0, h * 1.25, w * 0.6, h * 0.9); g.lineWidth = 1.8; g.stroke();
    }
    g.restore();
  }
  function brow(g, x, y, E, side, col) {
    const r = E.brow || 0, k = E.knit || 0;
    g.save(); g.translate(x, y - 15 - r * 7);
    g.rotate(side * (-0.12 + k * 0.32 - r * 0.08));
    g.beginPath(); g.moveTo(-15, 2); g.quadraticCurveTo(0, -5 - r * 3, 15, 1);
    g.strokeStyle = col || PAL.ink; g.lineWidth = E.browW || 6; g.lineCap = 'round'; g.stroke();
    g.restore();
  }
  function mouth(g, x, y, M) {
    const open = clamp(M.open || 0), wide = M.wide ?? 0.5, sm = M.smile || 0, kind = M.kind || 'talk';
    g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineJoin = 'round';
    const w = 11 + wide * 11;
    if (kind === 'tight') {                                              // pressed lips, the corners pulled: a smile that isn't
      g.beginPath(); g.moveTo(-w, -1 - sm * 3); g.quadraticCurveTo(0, 2 + sm * 2, w, -1 - sm * 3);
      g.strokeStyle = PAL.ink; g.lineWidth = 4.5; g.stroke();
      g.beginPath(); g.moveTo(-w - 2, -3 - sm * 3); g.lineTo(-w + 1, 1 - sm * 2); g.moveTo(w + 2, -3 - sm * 3); g.lineTo(w - 1, 1 - sm * 2);
      g.lineWidth = 2.5; g.stroke();
    } else if (open < 0.06) {
      g.beginPath(); g.moveTo(-w, -sm * 4); g.quadraticCurveTo(0, sm * 7, w, -sm * 4);
      g.strokeStyle = PAL.ink; g.lineWidth = 4.5; g.stroke();
    } else {
      const h = 4 + open * (kind === 'o' ? 22 : 18), ww = kind === 'o' ? w * (0.75 - open * 0.15) : w;
      g.beginPath();
      g.moveTo(-ww, -sm * 5);
      g.quadraticCurveTo(0, -h * 0.35 + sm * 2, ww, -sm * 5);
      g.quadraticCurveTo(ww * 0.6, h * (kind === 'laugh' ? 1.1 : 0.9), 0, h);
      g.quadraticCurveTo(-ww * 0.6, h * (kind === 'laugh' ? 1.1 : 0.9), -ww, -sm * 5);
      g.closePath();
      g.fillStyle = '#4a1a1a'; g.fill();
      g.save(); g.clip();
      if (kind === 'laugh' || (kind === 'talk' && open > 0.35)) { g.fillStyle = '#fbf6ea'; g.fillRect(-ww, -h * 0.4 - 2, ww * 2, 6); }  // teeth
      g.beginPath(); g.ellipse(0, h * 0.95, ww * 0.55, h * 0.35, 0, 0, TAU); g.fillStyle = PAL.redL; g.fill();           // tongue
      g.restore();
      g.strokeStyle = PAL.ink; g.lineWidth = 4.5; g.stroke();
    }
    g.restore();
  }
  // the head and face. P.hair(g, P, layer) draws the character's hair: 'back' (behind the head) and 'front'.
  function head(g, P, E) {
    const sil = E.sil, tw = E.turn || 0, pitch = E.pitch || 0, skin = P.skin || SKIN;
    g.save(); g.rotate(E.tilt || 0);
    P.hair && P.hair(g, P, 'back', E);
    // ears
    for (const sd of [-1, 1]) {
      if (sd * tw < -0.5) continue;
      const ex = sd * (50 - (sd * tw > 0 ? 0 : Math.abs(tw) * 6)) + tw * 4;
      block(g, () => cutPath(g, [[ex, -12 + pitch * 6], [ex + sd * 11, -6 + pitch * 6], [ex + sd * 10, 12 + pitch * 6], [ex, 16 + pitch * 6]], 0.8, 40 + sd),
        sil ? PAL.ink : skin.base, { lw: 4 });
    }
    const hp = headShape(g, { turn: tw, jaw: P.jaw, seed: P.seed });
    block(g, hp, sil ? PAL.ink : skin.base, { lw: 5.5 });
    if (!sil) {
      // a carved shadow down the far side of the face
      g.save(); hp(); g.clip();
      g.globalAlpha = 0.85;
      cutPath(g, [[52, -60], [52, 64], [38 - tw * 8, 64], [46 - tw * 10, 20], [42 - tw * 6, -40]], 1, 77);
      g.fillStyle = skin.dark; g.fill();
      if (pitch > 0.2) {                                  // tipped back: the underside of the jaw shows
        g.beginPath(); g.ellipse(0, 70, 46, 22 * pitch, 0, 0, TAU); g.fillStyle = skin.dark; g.fill();
      }
      g.restore();
      // flush: red pooled in the cheeks, then spreading
      const fl = E.flush || 0;
      if (fl > 0.01) {
        g.save(); hp(); g.clip();
        g.globalAlpha = clamp(fl) * 0.55; g.fillStyle = PAL.red;
        g.beginPath(); g.ellipse(-26 + tw * 10, 22, 15, 10, 0, 0, TAU); g.ellipse(26 + tw * 10, 22, 15, 10, 0, 0, TAU); g.fill();
        g.globalAlpha = clamp(fl - 0.35) * 0.5; g.fillRect(-60, -70, 120, 140);
        g.restore();
      }
      const fy = -pitch * 14, fx = tw * 16;
      // nose: a cut line and a nostril
      g.lineCap = 'round'; g.strokeStyle = PAL.ink;
      g.beginPath(); g.moveTo(fx + 2, 0 + fy); g.quadraticCurveTo(fx + 9 + tw * 6, 16 + fy, fx + 1, 22 + fy); g.lineWidth = 4; g.stroke();
      if (pitch > 0.25) { g.fillStyle = PAL.ink; g.beginPath(); g.ellipse(fx - 5, 21 + fy, 3.5, 2.2, 0, 0, TAU); g.ellipse(fx + 7, 21 + fy, 3.5, 2.2, 0, 0, TAU); g.fill(); }
      P.under && P.under(g, P, E, fx, fy);                     // a beard, lines of age: drawn under the eyes and mouth
      for (const sd of [-1, 1]) eye(g, fx + sd * 21, -8 + fy, E, sd, { turn: tw });
      for (const sd of [-1, 1]) brow(g, fx + sd * 21, -10 + fy, { ...E, browW: P.browW }, sd, P.browCol);
      mouth(g, fx * 0.9, 36 + fy * 0.6, E.mouth || {});
      P.over && P.over(g, P, E, fx, fy);                       // a moustache
    }
    P.hair && P.hair(g, P, 'front', E);
    if ((E.back || 0) > 0.01 && P.backHair) {             // turned away: the back of the head comes over the face
      g.save(); g.globalAlpha = Math.min(1, E.back * 1.6); P.backHair(g, P, E); g.restore();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- hands
  // a hand at the wrist, pointing along angle a (radians); kind: 'fist' 'open' 'flat' 'point' 'one' 'hold' 'cup'; side -1/1 (thumb side)
  function hand(g, x, y, a, kind, side, P, o = {}) {
    const skin = (P.skin || SKIN), sil = o.sil, fill = sil ? PAL.ink : skin.base;
    g.save(); g.translate(x, y); g.rotate(a - Math.PI / 2);      // local: fingers along +y, thumb at side * -x
    const sc = o.s || 1; g.scale(sc * side, sc);
    const fing = (fx, len, curl, w = 11) => {                    // one finger from the knuckle line
      const ex = fx + curl * 4, ey = 40 + len * (1 - curl * 0.75);
      g.beginPath(); g.moveTo(fx, 34); g.lineTo(ex, ey);
      g.lineCap = 'round'; g.strokeStyle = PAL.ink; g.lineWidth = w + 6; g.stroke();
      g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    };
    const palm = () => cutPath(g, [[-17, 0], [17, 0], [21, 18], [19, 40], [-19, 40], [-21, 18]], 0.8, 91);
    if (kind === 'fist' || kind === 'hold' || kind === 'point' || kind === 'one') {
      if (o.held) o.held(g);                                     // a thing in the fist, under the fingers
      block(g, () => cutPath(g, [[-17, 0], [17, 0], [24, 22], [21, 46], [-19, 48], [-23, 22]], 0.8, 92), fill, { lw: 4.5, misreg: false });
      if (!sil) {
        g.strokeStyle = PAL.ink; g.lineWidth = 2.5; g.lineCap = 'round';
        for (const k of [-10, 0, 10]) { g.beginPath(); g.moveTo(k, 30); g.lineTo(k + 1, 46); g.stroke(); }
      }
      if (kind === 'point' || kind === 'one') fing(-12, 44, 0, 12);
      // the thumb, across the front
      g.beginPath(); g.moveTo(-20, 12); g.quadraticCurveTo(-10, 30, 4, 30); g.lineCap = 'round';
      g.strokeStyle = PAL.ink; g.lineWidth = 17; g.stroke(); g.strokeStyle = fill; g.lineWidth = 11; g.stroke();
    } else {
      const curl = kind === 'open' ? 0 : kind === 'cup' ? 0.55 : 0.12;
      block(g, palm, fill, { lw: 4.5, misreg: false });
      const spread = kind === 'open' ? 1 : 0.3;
      fing(-13 - spread * 3, 24, curl); fing(-4 - spread, 30, curl); fing(5 + spread, 28, curl); fing(13 + spread * 3, 21, curl, 10);
      g.beginPath(); g.moveTo(-18, 10); g.quadraticCurveTo(-30 - spread * 6, 22, -30 - spread * 8, 36);
      g.lineCap = 'round'; g.strokeStyle = PAL.ink; g.lineWidth = 17; g.stroke(); g.strokeStyle = fill; g.lineWidth = 11; g.stroke();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- arms: shoulder → elbow → wrist, one limb under one sleeve
  // two-bone IK: the elbow bends to `bend` side (+1: the elbow goes clockwise of the line shoulder→wrist on screen)
  function ik(sx, sy, tx, ty, L1, L2, bend) {
    let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
    const dmax = (L1 + L2) * 0.985, dmin = Math.abs(L1 - L2) + 1;
    if (d > dmax) { tx = sx + dx / d * dmax; ty = sy + dy / d * dmax; d = dmax; }
    if (d < dmin) d = dmin;
    const a = Math.atan2(ty - sy, tx - sx), c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const b = a + bend * Math.acos(c);
    return { ex: sx + Math.cos(b) * L1, ey: sy + Math.sin(b) * L1, wx: tx, wy: ty, fa: Math.atan2(ty - (sy + Math.sin(b) * L1), tx - (sx + Math.cos(b) * L1)) };
  }
  // A: { sx, sy, tx, ty, bend, L1, L2, w, hand, ha (extra hand angle), held, cuff }
  function arm(g, A, P, o = {}) {
    const J = ik(A.sx, A.sy, A.tx, A.ty, A.L1 || 120, A.L2 || 112, A.bend ?? 1);
    const sil = o.sil, w = A.w || 40, col = sil ? PAL.ink : (A.col || P.sleeve || PAL.blue);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const lim = () => { g.beginPath(); g.moveTo(A.sx, A.sy); g.quadraticCurveTo(J.ex + (J.ex - (A.sx + J.wx) / 2) * 0.12, J.ey + (J.ey - (A.sy + J.wy) / 2) * 0.12, J.wx, J.wy); };
    lim(); g.strokeStyle = PAL.ink; g.lineWidth = w + 10; g.stroke();
    lim(); g.strokeStyle = col; g.lineWidth = w; g.stroke();
    if (!sil && A.fold !== false) {                              // a fold cut at the elbow, inside the sleeve
      const nx = Math.cos(J.fa + 1.57), ny = Math.sin(J.fa + 1.57);
      stroke(g, J.ex - nx * w * 0.28, J.ey - ny * w * 0.28, J.ex + nx * w * 0.05 + Math.cos(J.fa) * 16, J.ey + ny * w * 0.05 + Math.sin(J.fa) * 16, 4, PAL.ink);
    }
    if (A.cuff !== false && !sil) {                              // the cuff
      const cx = J.wx - Math.cos(J.fa) * 8, cy = J.wy - Math.sin(J.fa) * 8;
      g.beginPath(); g.moveTo(cx - Math.cos(J.fa + 1.57) * w * 0.55, cy - Math.sin(J.fa + 1.57) * w * 0.55);
      g.lineTo(cx + Math.cos(J.fa + 1.57) * w * 0.55, cy + Math.sin(J.fa + 1.57) * w * 0.55);
      g.strokeStyle = PAL.ink; g.lineWidth = 4; g.stroke();
    }
    if (A.hand !== 'none') hand(g, J.wx, J.wy, A.habs ?? (J.fa + (A.ha || 0)), A.hand || 'flat', A.side || 1, P, { sil, held: A.held, s: A.hs || 1 });
    return J;
  }

  // ---------------------------------------------------------------- torsos
  // a seated torso from the neck down to y = bottom (head units), shoulders `sw` wide, leaning by `lean` (radians), breathing `br` 0..1
  function torso(g, P, T, o = {}) {
    const sw = T.sw || 220, bot = T.bot || 330, br = T.br || 0, sh = T.shrug || 0;
    const sil = o.sil, col = sil ? PAL.ink : (P.shirt || PAL.blue);
    const ny = 58, top = 92 - br * 4 - sh * 14;
    // the neck
    block(g, () => cutPath(g, [[-20, 40], [20, 40], [22, ny + 40], [-22, ny + 40]], 0.8, 30), sil ? PAL.ink : (P.skin || SKIN).dark, { lw: 4.5 });
    const pts = [[-sw * 0.5, top + 34], [-sw * 0.42, top + 6], [-sw * 0.16, top - 6], [0, top - 2], [sw * 0.16, top - 6], [sw * 0.42, top + 6], [sw * 0.5, top + 34],
                 [sw * 0.52 + br * 3, bot * 0.6], [sw * 0.5, bot], [-sw * 0.5, bot], [-sw * 0.52 - br * 3, bot * 0.6]];
    const tp = () => cutPath(g, pts, 1.4, P.seed + 50);
    block(g, tp, col, { lw: 5.5 });
    if (!sil) {
      P.shirtFx && P.shirtFx(g, P, T, tp);
      // the collar / neckline
      P.collar ? P.collar(g, P, T, top) : (() => {
        g.beginPath(); g.moveTo(-28, top - 4); g.quadraticCurveTo(0, top + 26, 28, top - 4);
        g.strokeStyle = PAL.ink; g.lineWidth = 5; g.stroke();
      })();
    }
    return { top, sw };
  }

  window.PPL = { SKIN, head, hand, arm, ik, torso, eye, mouth, brow };
})();
