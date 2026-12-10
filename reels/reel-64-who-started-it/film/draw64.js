// draw64.js: reel 64's own drawings. The look, "marker and gouache": a warm brown ink line that boils a little (stepped
// ten times a second, seeded, so any frame paints the same), flat gouache colour with one shadow and one light per
// surface, a paper tooth over all of it, and depth by focus: what the phone isn't looking at goes soft. The phones'
// screens and their interface are the one clean, digital thing. Every function is a pure function of its arguments
// (the seek(t) contract): nothing is kept between frames.
(() => {
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2;
  const INK = '#2a1f1a';
  const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

  // ------------------------------------------------------------------ the boil
  const BO = { f: 0, amp: 1 };
  function boil(t, amp = 1) { BO.f = Math.floor(t * 10 + 1e-6); BO.amp = amp; }
  const boilState = () => ({ f: BO.f, amp: BO.amp });
  function boilRestore(st) { BO.f = st.f; BO.amp = st.amp; }
  function h3(a, b, c) {
    let x = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177)) | 0;
    x = Math.imul(x ^ (x >>> 13), 1103515245); x ^= x >>> 16;
    return ((x >>> 0) % 100003) / 100003;
  }
  function jit(pts, seed, amp = 1) {
    const A = BO.amp * amp; if (!A) return pts;
    return pts.map(([x, y], i) => [x + (h3(seed, BO.f, i * 2) - 0.5) * 2.4 * A, y + (h3(seed, BO.f, i * 2 + 1) - 0.5) * 2.4 * A]);
  }

  // ------------------------------------------------------------------ paths and ink
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); };
  const rr = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  function poly(g, pts, close = true) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (close) g.closePath(); }
  function blob(g, pts, close = true, k = 0.5) {
    const n = pts.length; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    const P = (i) => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (close ? n : n - 1); i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 3, p1[1] + (p2[1] - p0[1]) * k / 3, p2[0] - (p3[0] - p1[0]) * k / 3, p2[1] - (p3[1] - p1[1]) * k / 3, p2[0], p2[1]);
    }
    if (close) g.closePath();
  }
  function ink(g, lw = 5, col = INK) { g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  function fillInk(g, c, lw = 5) { g.fillStyle = c; g.fill(); if (lw > 0) ink(g, lw); }
  function shade(g, formPath, shadowPath, c, a = 1) { g.save(); formPath(); g.clip(); shadowPath(); g.globalAlpha *= a; g.fillStyle = c; g.fill(); g.restore(); }
  function line(g, pts, lw = 4, col = INK) { poly(g, pts, false); ink(g, lw, col); }
  function curve(g, pts, lw = 4, col = INK) { blob(g, pts, false); ink(g, lw, col); }
  // one outline round several shapes: every shape's stroke at twice the width, then every fill over them
  function union(g, paths, fill, lw) {
    for (const p of paths) { p(); g.strokeStyle = INK; g.lineWidth = lw * 2; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
    for (const p of paths) { p(); g.fillStyle = fill; g.fill(); }
  }
  function mixHex(a, b, k) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), Bc = p(b);
    return '#' + A.map((v, i) => Math.round(lerp(v, Bc[i], k)).toString(16).padStart(2, '0')).join('');
  }
  // a soft round light or shadow (no hard edge)
  function glow(g, x, y, r, col, a) {
    if (a <= 0.005) return;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a.toFixed(3))); gr.addColorStop(1, col.replace('A', '0'));
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }

  // ------------------------------------------------------------------ two-bone IK
  function ik(s, t, a, b, bend = 1) {
    const dx = t[0] - s[0], dy = t[1] - s[1], d = Math.max(1, Math.min(Math.hypot(dx, dy), a + b - 0.01)), ang = Math.atan2(dy, dx);
    const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), A = Math.acos(ca) * bend;
    const e = [s[0] + Math.cos(ang - A) * a, s[1] + Math.sin(ang - A) * a];
    const w = [s[0] + Math.cos(ang) * d, s[1] + Math.sin(ang) * d];
    return { e, w };
  }
  // a limb as one smooth tapered shape through three joints (no seam at the elbow)
  function limbPath(g, p0, p1, p2, w0, w1, w2) {
    const n = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
    const n0 = n(p0, p1), n2 = n(p1, p2), n1 = [(n0[0] + n2[0]) / 2, (n0[1] + n2[1]) / 2];
    const L1 = Math.hypot(n1[0], n1[1]) || 1; n1[0] /= L1; n1[1] /= L1;
    const side = (k) => [[p0[0] + n0[0] * w0 * k, p0[1] + n0[1] * w0 * k], [p1[0] + n1[0] * w1 * k, p1[1] + n1[1] * w1 * k], [p2[0] + n2[0] * w2 * k, p2[1] + n2[1] * w2 * k]];
    const L = side(1), R = side(-1);
    const a2 = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]), a0 = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    g.beginPath(); g.moveTo(L[0][0], L[0][1]);
    g.quadraticCurveTo(L[1][0], L[1][1], (L[1][0] + L[2][0]) / 2, (L[1][1] + L[2][1]) / 2); g.lineTo(L[2][0], L[2][1]);
    g.arc(p2[0], p2[1], w2, a2 + Math.PI / 2, a2 - Math.PI / 2, true);
    g.lineTo(R[2][0], R[2][1]); g.quadraticCurveTo(R[1][0], R[1][1], (R[1][0] + R[0][0]) / 2, (R[1][1] + R[0][1]) / 2); g.lineTo(R[0][0], R[0][1]);
    g.arc(p0[0], p0[1], w0, a0 - Math.PI / 2, a0 + Math.PI / 2, true);
    g.closePath();
  }

  function capsule(g, a, b, wa, wb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), nx = -dy / L, ny = dx / L;
    g.beginPath(); g.moveTo(a[0] + nx * wa, a[1] + ny * wa); g.lineTo(b[0] + nx * wb, b[1] + ny * wb);
    g.arc(b[0], b[1], wb, ang + Math.PI / 2, ang - Math.PI / 2, true);
    g.lineTo(a[0] - nx * wa, a[1] - ny * wa); g.arc(a[0], a[1], wa, ang - Math.PI / 2, ang + Math.PI / 2, true); g.closePath();
  }
  function limb(g, p0, p1, p2, w0, w1, w2, fill, lw, shadow) {
    const parts = [() => capsule(g, p0, p1, w0, w1), () => capsule(g, p1, p2, w1, w2)];
    union(g, parts, fill, lw);
    if (shadow) {
      for (const [a, b, wa, wb] of [[p0, p1, w0, w1], [p1, p2, w1, w2]]) {
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L;
        if (nx - ny > 0) { nx = -nx; ny = -ny; }                      // the side away from the light (upper right)
        g.save(); capsule(g, a, b, wa, wb); g.clip();
        capsule(g, [a[0] + nx * wa * 0.95, a[1] + ny * wa * 0.95], [b[0] + nx * wb * 0.95, b[1] + ny * wb * 0.95], wa * 0.6, wb * 0.6);
        g.fillStyle = shadow; g.fill(); g.restore();
      }
    }
  }

  // ------------------------------------------------------------------ hands
  // A hand in its own units: the wrist at (0, 0), pointing along +x, about 130 long; the back of the hand toward us and
  // the thumb on the -y side (o.side = -1 flips it). One outline round palm, fingers and thumb. Poses: relax, fist,
  // point, open, palm (a flat push, fingers together), hold (round an edge), grip (round a wrist).
  function hand(g, x, y, ang, skin, skinD, pose = 'relax', o = {}) {
    const s = o.s ?? 1, side = o.side ?? 1, lw = (o.lw ?? 5) / s;
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s * side);
    const parts = [], lines = [];
    const B = (pts, k) => () => blob(g, pts, true, k ?? 0.5);
    parts.push(B([[-6, -26], [34, -32], [70, -28], [80, -4], [74, 26], [38, 32], [-6, 26], [-12, 0]]));             // the palm
    if (pose === 'fist') {
      parts.push(B([[52, -32], [92, -30], [104, -8], [102, 20], [86, 34], [52, 32]]));
      parts.push(B([[24, -26], [52, -40], [76, -36], [78, -22], [52, -14], [30, -12]]));                         // the thumb across
      for (const k of [-12, 4, 18]) lines.push([[88, k], [100, k + 4]]);
    } else if (pose === 'point') {
      parts.push(B([[52, -14], [88, -12], [98, 4], [94, 26], [80, 32], [52, 30]]));
      parts.push(B([[60, -30], [128, -30], [146, -24], [148, -12], [130, -8], [60, -10]], 0.35));                // the index, out
      parts.push(B([[18, -24], [44, -42], [62, -40], [60, -28], [36, -16]]));
      for (const k of [6, 20]) lines.push([[84, k], [96, k + 3]]);
    } else if (pose === 'open') {
      const fs = [[-0.32, 58], [-0.1, 66], [0.1, 62], [0.3, 52]];
      fs.forEach(([a, L], i) => { const y0 = -22 + i * 14; parts.push(() => { g.save(); g.translate(70, y0); g.rotate(a); blob(g, [[-6, -8], [L, -8], [L + 9, 0], [L, 8], [-6, 8]], true, 0.4); g.restore(); }); });
      parts.push(B([[10, -24], [28, -56], [44, -66], [52, -56], [38, -22]]));
    } else if (pose === 'palm') {
      parts.push(B([[60, -32], [128, -30], [140, -18], [140, 18], [126, 30], [60, 30]], 0.4));                    // fingers together
      parts.push(B([[14, -26], [36, -54], [54, -60], [58, -48], [40, -22]]));
      for (const k of [-15, 0, 15]) lines.push([[86, k], [132, k]]);
    } else if (pose === 'hold') {
      parts.push(B([[56, -10], [96, -6], [108, 10], [100, 30], [56, 32]]));
      parts.push(B([[24, -26], [64, -44], [88, -42], [86, -30], [52, -18]]));
      for (const k of [6, 18]) lines.push([[78, k], [100, k + 2]]);
    } else if (pose === 'grip') {
      parts.push(B([[54, -28], [92, -34], [108, -14], [102, 14], [80, 30], [54, 30]]));
      parts.push(B([[20, -24], [50, -46], [76, -50], [80, -38], [50, -18]]));
      for (const k of [-12, 4, 18]) lines.push([[80, k], [100, k + 1]]);
    } else {                                                                     // relax: loosely curled
      parts.push(B([[54, -30], [96, -26], [112, -6], [108, 18], [90, 32], [54, 30]]));
      parts.push(B([[18, -24], [48, -44], [66, -42], [62, -28], [36, -16]]));
      for (const k of [-10, 6, 20]) lines.push([[82, k], [104, k + 3]]);
    }
    union(g, parts, skin, lw);
    if (skinD) { g.save(); parts[0](); g.clip(); ell(g, 30, 34, 70, 20); g.fillStyle = skinD; g.globalAlpha *= 0.4; g.fill(); g.restore(); }
    for (const l of lines) { g.beginPath(); g.moveTo(l[0][0], l[0][1]); g.lineTo(l[1][0], l[1][1]); ink(g, lw * 0.55); }
    g.restore();
  }

  // ------------------------------------------------------------------ the front head
  // Units: about 300 wide, crown at y -218, chin at 204, centred on (0, 0). Features sit on a cylinder of radius R and
  // turn with yaw (-0.75..0.75; + turns the face toward screen right). L: the look. o: the moment:
  //   look [x, y]  blink  squint  anger (brows down and in, creases)  raise -1..1  pain (brows up in the middle)
  //   flush 0..1 (the face reddens: cheeks, nose, ears, forehead)  mouth { open, wide, round, teeth, smile -1..1 }
  const R = 150;
  const yx = (a, yaw, r = R) => r * Math.sin(a + yaw);
  const yc = (a, yaw) => Math.cos(a + yaw);
  function headPts(L, yaw) {
    const s = Math.sin(yaw), jw = L.jaw ?? 1, ck = L.cheek ?? 1, cw = L.crown ?? 1;
    const pts = [[0, -218], [96 * cw, -204], [142 * cw, -134], [150 * ck, -36], [146 * ck, 44], [126 * jw, 124], [84 * jw, 178], [0, 206], [-84 * jw, 178], [-126 * jw, 124], [-146 * ck, 44], [-150 * ck, -36], [-142 * cw, -134], [-96 * cw, -204]];
    return pts.map(([x, y]) => { const F = y < -110 ? 6 : y < 60 ? 18 : 28, far = x * s < 0 ? 1 - 0.24 * Math.abs(s) : 1 + 0.05 * Math.abs(s); return [x * far + s * F, y]; });
  }
  function eyeShape(g, x, y, w, h, close) {
    const up = h * (1 - close), dn = h * 0.72 * (1 - close * 0.9);
    g.beginPath(); g.moveTo(x - w, y + 3); g.bezierCurveTo(x - w * 0.55, y - up * 1.35, x + w * 0.55, y - up * 1.35, x + w, y + 3);
    g.bezierCurveTo(x + w * 0.55, y + dn * 1.25, x - w * 0.55, y + dn * 1.25, x - w, y + 3); g.closePath();
  }
  function headFront(g, L, o = {}) {
    const yaw = clamp(o.yaw ?? 0, -0.75, 0.75), s = Math.sin(yaw), lw = o.lw ?? 6;
    const look = o.look || [0, 0], blink = clamp(o.blink ?? 0), squint = clamp(o.squint ?? 0), anger = clamp(o.anger ?? 0), pain = clamp(o.pain ?? 0);
    const Mo = Object.assign({ open: 0, wide: 0, round: 0, teeth: 0, smile: 0 }, o.mouth || {});
    const flush = clamp(o.flush ?? 0), hurt = clamp(o.hurt ?? 0);
    const seed = L.seed ?? 7;
    if (L.hairBehind) L.hairBehind(g, L, yaw, lw, seed);
    // the neck (behind)
    const nk = [[-68 + s * 30, 110], [68 + s * 30, 110], [80 + s * 20, 330], [-80 + s * 20, 330]];
    poly(g, nk); fillInk(g, L.skin, lw);
    shade(g, () => poly(g, nk), () => { g.beginPath(); g.rect(-110, 110, 320, 110); }, L.skinD);
    // ears
    for (const k of [-1, 1]) {
      const a = k * 1.52, c = yc(a, yaw); if (c < -0.35) continue;
      const ex = yx(a, yaw, 147) + s * 8, sc = 0.45 + 0.55 * Math.abs(Math.sin(a + yaw));
      g.save(); g.translate(ex, 8); g.scale(sc, 1);
      blob(g, jit([[0, -44], [k * 30, -50], [k * 40, -10], [k * 24, 36], [k * 2, 46], [-k * 6, 20]], seed + 3 + k)); fillInk(g, L.skin, lw * 0.9);
      g.beginPath(); g.moveTo(k * 6, -28); g.bezierCurveTo(k * 26, -30, k * 26, 10, k * 8, 22); ink(g, lw * 0.6, L.skinD);
      if (flush > 0) { g.save(); blob(g, [[0, -44], [k * 30, -50], [k * 40, -10], [k * 24, 36], [k * 2, 46], [-k * 6, 20]]); g.clip(); glow(g, k * 16, 0, 46, 'rgba(214,64,50,A)', 0.55 * flush); g.restore(); }
      if (L.stud && k === 1) { ell(g, k * 10, 36, 7, 7); fillInk(g, '#e8d6a0', lw * 0.5); }
      g.restore();
    }
    // the face
    const hp = jit(headPts(L, yaw), seed);
    blob(g, hp); fillInk(g, L.skin, lw);
    shade(g, () => blob(g, hp), () => { const sx = -150 * 1.3 + 70 * s; g.beginPath(); g.ellipse(sx, 40, 100, 300, 0, 0, TAU); }, L.skinD);
    shade(g, () => blob(g, hp), () => { g.beginPath(); g.ellipse(40 + 60 * s, -150, 90, 50, -0.3, 0, TAU); }, L.skinL || mixHex(L.skin, '#ffffff', 0.18), 0.55);
    // the flush: the whole face warms, the cheeks and nose most
    if (flush > 0) {
      g.save(); blob(g, hp); g.clip();
      g.fillStyle = `rgba(200,58,42,${0.16 * flush})`; g.fillRect(-200, -260, 400, 480);
      for (const k of [-1, 1]) { const c = yc(k * 0.62, yaw); if (c > 0) glow(g, yx(k * 0.62, yaw), 66, 70 * c + 10, 'rgba(214,56,44,A)', 0.42 * flush); }
      glow(g, yx(0, yaw) + s * 26, 50, 44, 'rgba(214,56,44,A)', 0.4 * flush);
      glow(g, yx(0, yaw), -130, 120, 'rgba(214,56,44,A)', 0.18 * flush);
      g.restore();
    }
    // creases: anger draws two lines between the brows; pain lifts lines across the forehead
    if (anger > 0.25) { for (const k of [-1, 1]) { g.beginPath(); g.moveTo(yx(0, yaw) + k * 8, -78); g.quadraticCurveTo(yx(0, yaw) + k * 16, -62, yx(0, yaw) + k * 12, -44); ink(g, lw * 0.6 * anger, L.skinD); } }
    if (pain > 0.3 || (o.raise ?? 0) > 0.5) { for (const k of [0, 1]) { g.beginPath(); g.moveTo(yx(-0.35, yaw), -126 - k * 18); g.quadraticCurveTo(yx(0, yaw), -136 - k * 18, yx(0.35, yaw), -126 - k * 18); ink(g, lw * 0.5, L.skinD); } }
    // eyes and brows
    for (const k of [-1, 1]) {
      const a = k * 0.43, c = yc(a, yaw); if (c <= 0.08) continue;
      if (hurt > 0.5) {                                   // hurt: squeezed shut as > <, crow's feet, brows knitted (not a squint: that read as laughing)
        const ex = yx(a, yaw), ew = (L.ew ?? 33) * c, ey = L.ey ?? -16, eh = (L.eh ?? 18);
        g.beginPath(); g.moveTo(ex + k * ew * 0.95, ey - eh * 0.85); g.lineTo(ex - k * ew * 0.7, ey + 2); g.lineTo(ex + k * ew * 0.95, ey + eh * 0.85); ink(g, lw * 1.35);
        for (const d of [-1, 1]) { g.beginPath(); g.moveTo(ex + k * (ew + 10), ey + d * 6); g.lineTo(ex + k * (ew + 26), ey + d * 16); ink(g, lw * 0.5, L.skinD); }
        const by = ey - (L.browY ?? 44), bw = ew * 1.2, xi = ex - k * bw * 0.92, xo = ex + k * bw;
        g.beginPath(); g.moveTo(xi, by + 26); g.quadraticCurveTo(ex - k * bw * 0.1, by - 6, xo, by - 2);
        g.strokeStyle = L.hair || INK; g.lineWidth = L.brow ?? 13; g.lineCap = 'round'; g.stroke();
        continue;
      }
      const ex = yx(a, yaw), ew = (L.ew ?? 33) * c, eh = (L.eh ?? 18) * (1 - 0.4 * squint - 0.22 * anger + 0.15 * pain * (1 - squint)), ey = L.ey ?? -16;
      const close = Math.max(blink, squint * 0.62);
      eyeShape(g, ex, ey, ew, eh, close); g.fillStyle = '#fbf6ea'; g.fill();
      g.save(); eyeShape(g, ex, ey, ew, eh, close); g.clip();
      const ir = L.ir ?? 13, ix = ex + look[0] * ew * 0.55 + s * ew * 0.3, iy = ey + 2 + look[1] * eh * 0.5;
      ell(g, ix, iy, ir * Math.max(0.6, c), ir); g.fillStyle = L.iris || '#3b2315'; g.fill();
      ell(g, ix, iy, ir * 0.5 * Math.max(0.6, c), ir * 0.5); g.fillStyle = '#120c08'; g.fill();
      ell(g, ix - ir * 0.3, iy - ir * 0.36, ir * 0.24, ir * 0.24); g.fillStyle = '#fff'; g.fill();
      g.restore();
      eyeShape(g, ex, ey, ew, eh, close); ink(g, lw * 0.6);
      const up = eh * (1 - close);
      g.beginPath(); g.moveTo(ex - ew - 4, ey + 4); g.bezierCurveTo(ex - ew * 0.55, ey - up * 1.36, ex + ew * 0.55, ey - up * 1.36, ex + ew + 4, ey + 4); ink(g, lw * 1.45);
      if (L.lash) { g.beginPath(); g.moveTo(ex + k * ew * 0.95, ey + 1); g.lineTo(ex + k * (ew + 12), ey - 10); ink(g, lw * 0.9); }
      if (close > 0.9) { g.beginPath(); g.moveTo(ex - ew, ey + 3); g.quadraticCurveTo(ex, ey + 12, ex + ew, ey + 3); ink(g, lw * 1.3); }
      if (squint > 0.3 || pain > 0.3) { g.beginPath(); g.moveTo(ex - ew * 0.7, ey + eh * 0.9 + 8); g.quadraticCurveTo(ex, ey + eh * 1.25 + 10, ex + ew * 0.7, ey + eh * 0.9 + 8); ink(g, lw * 0.5, L.skinD); }
      // the brow: anger pulls the inner end down hard; pain lifts it
      const by = ey - (L.browY ?? 44) - (o.raise ?? 0) * 14, inner = anger * 34 - pain * 26, outer = -anger * 8 + pain * 10;
      const bw = ew * 1.2, bth = L.brow ?? 13;
      const xi = ex - k * bw * 0.92, xo = ex + k * bw;
      g.beginPath(); g.moveTo(xi, by + inner); g.quadraticCurveTo(ex - k * bw * 0.1, by - 14 - bth * 0.2 + inner * 0.25 - pain * 6, xo, by + 2 + outer);
      g.strokeStyle = L.hair || INK; g.lineWidth = bth; g.lineCap = 'round'; g.stroke();
    }
    // the nose
    {
      const nx = yx(0, yaw) + s * 34, ny = 46, nw = (L.noseW ?? 30) * (0.7 + 0.3 * Math.cos(yaw)), dir = s >= 0 ? 1 : -1, flare = anger * 6;
      g.beginPath(); g.moveTo(nx - dir * 4 - s * 10, -24); g.bezierCurveTo(nx + dir * 2, 0, nx + dir * nw * 0.9, 18, nx + dir * nw * 0.5, ny + 8); ink(g, lw * 0.8);
      blob(g, [[nx - nw - flare, ny + 2], [nx - nw * 0.4, ny + 18], [nx + nw * 0.4, ny + 18], [nx + nw + flare, ny + 2]], false); ink(g, lw * 0.75);
      ell(g, nx - nw * 0.42, ny + 8, 6 + flare * 0.4, 4); g.fillStyle = INK; g.fill();
      if (Math.cos(yaw) > 0.4) { ell(g, nx + nw * 0.42, ny + 8, 6 + flare * 0.4, 4); g.fill(); }
      if (anger > 0.4) { for (const k of [-1, 1]) { g.beginPath(); g.moveTo(nx + k * (nw + 8), ny + 4); g.quadraticCurveTo(nx + k * (nw + 26), ny + 40, nx + k * (nw + 22), ny + 66); ink(g, lw * 0.5 * anger, L.skinD); } }
    }
    // the mouth
    {
      const mx = yx(0, yaw) + s * 16, my = L.mouthY ?? 118, mc = 0.6 + 0.4 * Math.cos(yaw);
      g.save(); g.translate(mx, my); g.scale(mc, 1);
      const mw = (L.mw ?? 44) * (1 + 0.4 * Mo.wide - 0.45 * Mo.round) + Mo.smile * 8;
      if (Mo.open < 0.05) {
        g.beginPath(); g.moveTo(-mw, -Mo.smile * 10 + anger * 6); g.quadraticCurveTo(0, 4 + Mo.smile * 16 - anger * 12, mw, -Mo.smile * 10 + anger * 6); ink(g, lw * 1.05);
        if (L.lip) { g.beginPath(); g.moveTo(-mw * 0.45, 18); g.quadraticCurveTo(0, 25, mw * 0.45, 18); ink(g, lw * 0.6, L.skinD); }
      } else if (hurt > 0.3) {                            // a grimace: the corners pulled down, both rows of teeth clenched
        const cw = mw * 1.06, cy = 16 * hurt, top = 6 + 16 * Mo.open, bot = 14 + 34 * Mo.open;
        const shape = () => { g.beginPath(); g.moveTo(-cw, cy); g.bezierCurveTo(-cw * 0.6, -top, cw * 0.6, -top, cw, cy); g.bezierCurveTo(cw * 0.62, bot + cy * 0.4, -cw * 0.62, bot + cy * 0.4, -cw, cy); g.closePath(); };
        shape(); g.fillStyle = '#4a1517'; g.fill();
        const gap = Math.max(0, (Mo.open - 0.2) * 40);                                   // open ("Hey!"), a dark gap between the rows; shut, clenched
        g.save(); shape(); g.clip(); g.fillStyle = '#f7f1e3'; g.fillRect(-cw, -top - 4, cw * 2, top + 10 - gap * 0.5); g.fillRect(-cw, 6 + gap * 0.5, cw * 2, bot);
        g.strokeStyle = 'rgba(60,30,20,0.5)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-cw, 6); g.lineTo(cw, 6); g.stroke(); g.restore();
        shape(); ink(g, lw);
      } else {
        const top = (8 + 30 * Mo.open) * (1 + 0.25 * Mo.round), bot = (12 + 70 * Mo.open) * (1 - 0.15 * Mo.wide);
        const cr = 0.75 - 0.25 * Mo.round;
        const shape = () => { g.beginPath(); g.moveTo(-mw, 0); g.bezierCurveTo(-mw * cr, -top, mw * cr, -top, mw, 0); g.bezierCurveTo(mw * 0.8, bot, -mw * 0.8, bot, -mw, 0); g.closePath(); };
        shape(); g.fillStyle = '#4a1517'; g.fill();
        g.save(); shape(); g.clip();
        ell(g, 0, bot * 0.9, mw * 0.62, bot * 0.36); g.fillStyle = '#c9545c'; g.fill();
        if (Mo.teeth > 0) { g.fillStyle = '#f7f1e3'; rr(g, -mw * 0.75, -top - 6, mw * 1.5, 10 + 14 * Mo.teeth, 4); g.fill(); if (Mo.teeth > 0.55) { rr(g, -mw * 0.6, bot - 8 - 10 * Mo.teeth, mw * 1.2, 16, 4); g.fill(); } }
        g.restore();
        shape(); ink(g, lw);
      }
      g.restore();
    }
    if (L.beard) L.beard(g, L, yaw, lw, o);
    if (L.mole) { const c = yc(L.mole[0], yaw); if (c > 0.1) { ell(g, yx(L.mole[0], yaw), L.mole[1], 9 * c, 9); g.fillStyle = '#3a1f12'; g.fill(); } }
    if (L.hairFront) L.hairFront(g, L, yaw, lw, seed);
    if (L.cap) L.cap(g, L, yaw, lw, seed);
  }

  // ------------------------------------------------------------------ the back of a head (no face)
  function headBack(g, L, o = {}) {
    const lw = o.lw ?? 6, seed = (L.seed ?? 7) + 40;
    const nk = [[-78, 100], [78, 100], [96, 340], [-96, 340]];
    poly(g, nk); fillInk(g, L.skin, lw);
    shade(g, () => poly(g, nk), () => { g.beginPath(); g.rect(-120, 100, 100, 260); }, L.skinD);
    g.beginPath(); g.moveTo(-30, 200); g.quadraticCurveTo(0, 214, 30, 200); ink(g, lw * 0.55, L.skinD);       // the crease at the nape
    for (const k of [-1, 1]) {                                                                                  // the ears, from behind
      g.save(); g.translate(k * 144, -4);
      const ep = jit([[0, -42], [k * 34, -48], [k * 46, -10], [k * 30, 34], [k * 6, 44], [-k * 4, 10]], seed + k);
      blob(g, ep); fillInk(g, L.skin, lw * 0.9);
      g.beginPath(); g.moveTo(k * 8, -28); g.quadraticCurveTo(k * 34, -6, k * 12, 28); ink(g, lw * 0.6, L.skinD);
      g.restore();
    }
    const hp = jit([[0, -222], [100, -206], [148, -130], [154, -26], [142, 64], [108, 132], [56, 160], [0, 166], [-56, 160], [-108, 132], [-142, 64], [-154, -26], [-148, -130], [-100, -206]], seed);
    blob(g, hp); fillInk(g, L.skin, lw);
    if (L.hairBack) L.hairBack(g, L, lw, seed, o);
  }

  // ------------------------------------------------------------------ the profile head, facing screen right
  function headSide(g, L, o = {}) {
    const lw = o.lw ?? 6, seed = (L.seed ?? 7) + 80, dir = o.dir ?? 1, wince = clamp(o.wince ?? 0), open = clamp(o.open ?? 0), anger = clamp(o.anger ?? 0);
    g.save(); g.scale(dir, 1); g.rotate(o.tilt ?? 0);
    if (L.hairSideBehind) L.hairSideBehind(g, L, lw, seed);
    poly(g, [[-80, 100], [60, 120], [70, 340], [-100, 340]]); fillInk(g, L.skin, lw);                 // the neck
    const pts = [[-40, -222], [60, -206], [118, -152], [140, -74], [134, -42], [152, -6], [176, 34], [148, 52], [152, 80], [140, 98], [148, 120 + open * 26], [136, 152 + open * 26], [118, 186 + open * 18], [60, 206], [0, 196], [-84, 164], [-152, 86], [-186, -20], [-166, -132], [-110, -200]];
    const hp = jit(pts, seed);
    blob(g, hp, true, 0.45); fillInk(g, L.skin, lw);
    shade(g, () => blob(g, hp, true, 0.45), () => { g.beginPath(); g.ellipse(-150, 120, 120, 160, 0, 0, TAU); }, L.skinD, L.sideShade ?? 1);   // L.sideShade: lighter on a clean jaw
    if (o.flush) { g.save(); blob(g, hp, true, 0.45); g.clip(); glow(g, 70, 60, 90, 'rgba(214,56,44,A)', 0.4 * o.flush); g.restore(); }
    if (open > 0.05) { blob(g, [[152, 96], [114, 100 + open * 8], [150, 124 + open * 26]], true); g.fillStyle = '#4a1517'; g.fill(); ink(g, lw * 0.7); }
    else { g.beginPath(); g.moveTo(148, 102); g.quadraticCurveTo(128, 104 + wince * 6 - anger * 4, 112, 100 + wince * 10 + anger * 6); ink(g, lw * 0.9); }
    const ey = L.ey ?? -16, close = Math.max(o.blink ?? 0, wince * 0.85);
    g.save(); g.translate(96, ey);
    blob(g, [[-16, 0], [8, -13 * (1 - close)], [26, -2], [8, 9 * (1 - close)]]); g.fillStyle = '#fbf6ea'; g.fill();
    if (close < 0.8) { ell(g, 12 + (o.look ?? 0) * 3, 0, 6, 8 * (1 - close)); g.fillStyle = L.iris || '#2e1b11'; g.fill(); }
    g.beginPath(); g.moveTo(-18, 2); g.quadraticCurveTo(6, -18 * (1 - close) - 2, 28, -2); ink(g, lw * 1.2);
    if (L.lash) { g.beginPath(); g.moveTo(26, -3); g.lineTo(38, -12); ink(g, lw * 0.8); }
    g.restore();
    g.beginPath(); g.moveTo(64, ey - 48 + wince * 8); g.quadraticCurveTo(100, ey - 60 + anger * 4, 134, ey - 44 + anger * 16 - wince * 6);
    g.strokeStyle = L.hair || INK; g.lineWidth = (L.brow ?? 13) * 0.9; g.lineCap = 'round'; g.stroke();
    g.beginPath(); g.moveTo(150, 40); g.quadraticCurveTo(140, 48, 150, 52); ink(g, lw * 0.6);
    g.save(); g.translate(-34, 6);
    blob(g, jit([[0, -44], [28, -46], [36, -6], [20, 36], [0, 42], [-6, 0]], seed + 5)); fillInk(g, L.skin, lw * 0.9);
    g.beginPath(); g.moveTo(6, -26); g.bezierCurveTo(24, -24, 24, 10, 8, 20); ink(g, lw * 0.6, L.skinD);
    if (L.stud) { ell(g, 10, 38, 6, 6); fillInk(g, '#e8d6a0', lw * 0.5); }
    g.restore();
    if (L.beardSide) L.beardSide(g, L, lw, seed);
    if (L.mole && L.moleSide) { ell(g, L.moleSide[0], L.moleSide[1], 8, 8); g.fillStyle = '#3a1f12'; g.fill(); }
    if (L.hairSide) L.hairSide(g, L, lw, seed);
    if (L.capSide) L.capSide(g, L, lw, seed);
    g.restore();
  }

  // ------------------------------------------------------------------ hair, beards and caps
  function hairWavy(col, colD) {                     // short dark wavy hair, a side part: the man in yellow
    return {
      hairFront(g, L, yaw, lw, seed) {
        const s = Math.sin(yaw), sh = s * 24;
        const pts = jit([[-156, -24], [-162, -120], [-126, -206], [-50, -246], [40, -250], [118, -222], [162, -142], [158, -34], [140, -74], [126, -128], [78, -146], [28, -136], [-22, -150], [-82, -136], [-128, -108], [-146, -62]], seed + 11);
        blob(g, pts.map(([x, y]) => [x * (x * s < 0 ? 1 - 0.2 * Math.abs(s) : 1) + sh * (y < -150 ? 0.4 : 1), y])); fillInk(g, col, lw);
        g.strokeStyle = colD; g.lineWidth = lw * 0.7; g.lineCap = 'round';
        for (const [x0, y0, x1, y1] of [[-92, -198, -42, -168], [-22, -226, 38, -186], [52, -220, 102, -178], [-128, -158, -98, -128]]) { g.beginPath(); g.moveTo(x0 + sh * 0.5, y0); g.quadraticCurveTo((x0 + x1) / 2 + sh * 0.5, y0 - 14, x1 + sh * 0.5, y1); g.stroke(); }
      },
      hairBack(g, L, lw, seed) {
        blob(g, jit([[-160, -20], [-164, -130], [-112, -214], [0, -240], [112, -214], [164, -130], [160, -20], [134, 40], [80, 64], [0, 70], [-80, 64], [-134, 40]], seed + 13)); fillInk(g, col, lw);
      },
      hairSide(g, L, lw, seed) {
        blob(g, jit([[-170, -40], [-176, -140], [-120, -212], [-30, -246], [70, -230], [128, -170], [138, -118], [100, -134], [40, -130], [-10, -100], [-40, -40], [-90, 20], [-150, 30]], seed + 12)); fillInk(g, col, lw);
      },
    };
  }
  function hairFade(col, colD) {                     // short neat hair, a clean fade at the nape: the man in blue
    return {
      hairBack(g, L, lw, seed) {
        // the crop follows the skull; the fade is a soft band to the skin; a few strokes for the grain of the hair
        const top = jit([[-156, -10], [-160, -128], [-110, -212], [0, -236], [110, -212], [160, -128], [156, -10], [128, 30], [72, 52], [0, 58], [-72, 52], [-128, 30]], seed + 21);
        blob(g, top); fillInk(g, col, lw);
        g.save(); g.globalAlpha *= 0.55; blob(g, [[-128, 30], [-72, 52], [0, 58], [72, 52], [128, 30], [116, 92], [0, 116], [-116, 92]]); g.fillStyle = mixHex(col, L.skin, 0.5); g.fill(); g.restore();
        g.strokeStyle = colD; g.lineWidth = lw * 0.55; g.lineCap = 'round';
        for (const [x0, y0, x1, y1] of [[-70, -196, -36, -130], [10, -216, 24, -140], [80, -190, 96, -120], [-124, -130, -110, -50], [126, -130, 118, -50]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 12, (y0 + y1) / 2, x1, y1); g.stroke(); }
        // a sheen of light on the crown
        g.save(); blob(g, top); g.clip(); glow(g, 70, -160, 130, 'rgba(255,236,210,A)', 0.26);
        g.strokeStyle = 'rgba(255,236,210,0.22)'; g.lineWidth = lw * 0.6; for (const [x0, y0, x1, y1] of [[30, -200, 70, -150], [90, -170, 116, -110], [-20, -210, 0, -150]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
        g.restore();
        // (no beard edges behind the ears: two dark ovals there read as earbuds at phone size)
      },
      hairFront(g, L, yaw, lw, seed) {
        const s = Math.sin(yaw), sh = s * 24;
        const pts = jit([[-154, -42], [-160, -132], [-118, -210], [-30, -238], [60, -236], [124, -206], [160, -130], [154, -42], [136, -96], [98, -138], [40, -148], [-20, -146], [-88, -138], [-136, -100]], seed + 22);
        blob(g, pts.map(([x, y]) => [x * (x * s < 0 ? 1 - 0.2 * Math.abs(s) : 1) + sh * (y < -150 ? 0.4 : 1), y])); fillInk(g, col, lw);
      },
      hairSide(g, L, lw, seed) {
        blob(g, jit([[-172, -30], [-178, -140], [-118, -214], [-20, -244], [80, -224], [130, -164], [134, -126], [90, -138], [30, -132], [-20, -96], [-40, -30], [-100, 40], [-160, 30]], seed + 23)); fillInk(g, col, lw);
      },
    };
  }
  function beardNeat(col) {                            // a neat short beard and moustache: the man in blue
    return {
      beardCol: col,
      beard(g, L, yaw, lw) {
        const s = Math.sin(yaw), sh = s * 22;
        blob(g, [[-136 + sh * 0.5, 36], [-124 + sh, 128], [-80 + sh, 184], [0 + sh, 210], [80 + sh, 184], [124 + sh, 128], [136 + sh * 0.5, 36], [106 + sh, 86], [62 + sh, 148], [0 + sh, 158], [-62 + sh, 148], [-106 + sh, 86]]);
        g.fillStyle = col; g.fill(); ink(g, lw * 0.6);
        blob(g, [[-58 + sh, 96], [0 + sh, 84], [58 + sh, 96], [42 + sh, 106], [0 + sh, 100], [-42 + sh, 106]]); g.fillStyle = col; g.fill();
      },
      beardSide(g, L, lw) {
        blob(g, [[-60, 60], [40, 72], [110, 108], [142, 130], [130, 168], [100, 198], [40, 208], [-40, 180], [-90, 120]]); g.fillStyle = col; g.fill(); ink(g, lw * 0.6);
      },
    };
  }
  // a plain police peaked cap: a crown that flares to a flat top, a dark band, a black peak. No badge, no chequers.
  function peakedCap(colTop, colBand, colPeak) {
    return {
      cap(g, L, yaw, lw, seed) {
        const s = Math.sin(yaw), sh = s * 30;
        const crown = jit([[-150, -150], [-196, -232], [-150, -272], [0, -286], [150, -272], [196, -232], [150, -150]], seed + 31).map(([x, y]) => [x + sh, y]);
        blob(g, crown, true, 0.35); fillInk(g, colTop, lw);
        shade(g, () => blob(g, crown, true, 0.35), () => { g.beginPath(); g.rect(-220 + sh, -230, 440, 120); }, mixHex(colTop, '#000000', 0.2));
        rr(g, -154 + sh, -182, 308, 46, 10); fillInk(g, colBand, lw);
        blob(g, [[-150 + sh * 1.2, -140], [150 + sh * 1.2, -140], [176 + sh * 1.4, -112], [60 + sh * 1.4, -94], [-60 + sh * 1.4, -94], [-176 + sh * 1.4, -112]], true, 0.4); fillInk(g, colPeak, lw);
        g.save(); g.globalAlpha *= 0.5; blob(g, [[-110 + sh * 1.3, -132], [110 + sh * 1.3, -132], [90 + sh * 1.3, -118], [-90 + sh * 1.3, -118]]); g.fillStyle = '#5a6068'; g.fill(); g.restore();
      },
      capSide(g, L, lw, seed) {
        const crown = jit([[-170, -150], [-176, -232], [-80, -282], [100, -282], [176, -238], [150, -150]], seed + 33);
        blob(g, crown, true, 0.35); fillInk(g, colTop, lw);
        rr(g, -168, -182, 316, 46, 10); fillInk(g, colBand, lw);
        blob(g, [[120, -150], [214, -128], [200, -104], [110, -118]], true, 0.4); fillInk(g, colPeak, lw);
        blob(g, [[-150, -150], [-160, -40], [-120, 40], [-150, -10]], true); g.fillStyle = L.hair; g.fill();
      },
    };
  }

  // ------------------------------------------------------------------ the cast
  const SKIN = {
    yellow: { skin: '#b9794f', skinD: '#955839', skinL: '#d39a70' },
    blue: { skin: '#a96f4b', skinD: '#85523a', skinL: '#c48e68' },
    officer: { skin: '#94603f', skinD: '#73462e', skinL: '#b07c58' },
    her: { skin: '#c68b62', skinD: '#a26b48', skinL: '#dba67e' },
    you: { skin: '#b98260', skinD: '#966244', skinL: '#d29d7a' },
  };
  const YELLOW = Object.assign({ seed: 11, hair: '#211814', iris: '#3a2416', brow: 15, ew: 33, eh: 18, ir: 12, mw: 46, jaw: 1.06, noseW: 32, lip: true }, SKIN.yellow, hairWavy('#211814', '#4a3a30'),
    { coat: '#f2b632', coatD: '#c98a1c', coatL: '#fbd774', tee: '#2f3438' });
  const BLUE = Object.assign({ seed: 23, hair: '#17120f', iris: '#2c1a10', brow: 13, ew: 31, eh: 17, ir: 12, mw: 40, jaw: 1.0, cheek: 0.98 }, SKIN.blue, hairFade('#17120f', '#3b302a'), beardNeat('#241a14'),
    { coat: '#2f5fd0', coatD: '#223f93', coatL: '#5e86ea', rib: '#1f3a85' });
  const OFFICER = Object.assign({ seed: 37, hair: '#15100d', iris: '#2a180e', brow: 9, ew: 32, eh: 19, ir: 12, mw: 36, jaw: 0.9, cheek: 0.95, crown: 0.98, lash: true, stud: true, lip: true, noseW: 26 }, SKIN.officer,
    peakedCap('#30353b', '#1b1e22', '#0f1113'), { coat: '#3d4248', coatD: '#2b2f34', coatL: '#59616a' });
  OFFICER.sideShade = 0.3;                                          // her jaw in profile: a full shadow read as a bruise
  OFFICER.hairSideBehind = (g, L, lw) => { ell(g, -188, 64, 76, 68); fillInk(g, L.hair, lw); };   // her bun, low at the back, in profile
  OFFICER.hairFront = (g, L, yaw, lw, seed) => {                     // hair drawn back under the cap, a little at the temples
    const s = Math.sin(yaw);
    blob(g, jit([[-150, -40], [-148, -130], [-96, -168], [96, -168], [148, -130], [150, -40], [132, -100], [70, -128], [0, -134], [-70, -128], [-132, -100]], seed + 34).map(([x, y]) => [x + s * 20, y])); fillInk(g, L.hair, lw);
  };
  OFFICER.hairBehind = (g, L, yaw, lw, seed) => {                    // the bun, low at the back
    const s = Math.sin(yaw);
    ell(g, -s * 150 + (s >= 0 ? -60 : 60), 70, 80, 70); fillInk(g, L.hair, lw);
  };

  // ------------------------------------------------------------------ busts (head and shoulders), front and back
  // Units: the head centre at (0, 0), the shoulders about y 300; drawn down to y 1200 (crop with the frame).
  function jacketFront(g, P, o = {}) {
    const lw = o.lw ?? 6, seed = (P.seed ?? 7) + 60, s = o.yaw ? Math.sin(o.yaw) : 0, sh = s * 40, hunch = o.hunch ?? 0;
    const body = jit([[-80 + sh, 250], [-232 + sh * 0.6, 312 + hunch * 20], [-296 + sh * 0.4, 430], [-304 + sh * 0.3, 1220], [304 + sh * 0.3, 1220], [296 + sh * 0.4, 430], [232 + sh * 0.6, 312 + hunch * 20], [80 + sh, 250], [0 + sh, 296]], seed);
    blob(g, body, true, 0.3); fillInk(g, P.coat, lw);
    shade(g, () => blob(g, body, true, 0.3), () => { g.beginPath(); g.rect(-420, 200, 200 + sh * 0.5, 1100); g.rect(-420, 860, 900, 400); }, P.coatD);
    shade(g, () => blob(g, body, true, 0.3), () => { blob(g, [[140 + sh * 0.5, 320], [250 + sh * 0.5, 370], [270 + sh * 0.4, 560], [200 + sh * 0.4, 440]]); }, P.coatL, 0.85);
    if (P.tee) { blob(g, [[-72 + sh, 262], [72 + sh, 262], [42 + sh, 390], [-42 + sh, 390]]); fillInk(g, P.tee, lw * 0.8); }
    line(g, [[0 + sh, 300], [6 + sh * 0.8, 1220]], lw * 0.7);
    if (P.hood) { blob(g, jit([[-150 + sh, 240], [-90 + sh, 214], [90 + sh, 214], [150 + sh, 240], [110 + sh, 290], [-110 + sh, 290]], seed + 2)); fillInk(g, P.coatD, lw); }
    if (P.collar) { for (const k of [-1, 1]) { blob(g, [[k * 16 + sh, 284], [k * 96 + sh, 236], [k * 150 + sh, 300], [k * 66 + sh, 390]]); fillInk(g, P.collar, lw * 0.8); } }
    if (P.toggles) { for (let i = 0; i < 3; i++) { rr(g, 22 + sh, 470 + i * 170, 34, 12, 5); fillInk(g, P.coatD, lw * 0.5); } }
    if (P.radio) { rr(g, -236 + sh * 0.6, 340, 58, 100, 12); fillInk(g, '#16181b', lw * 0.8); line(g, [[-216 + sh * 0.6, 340], [-216 + sh * 0.6, 296]], lw * 0.9); ell(g, -207 + sh * 0.6, 420, 10, 10); g.fillStyle = '#3a3f45'; g.fill(); }
  }
  function jacketBack(g, P, o = {}) {
    const lw = o.lw ?? 6, seed = (P.seed ?? 7) + 70, hunch = o.hunch ?? 0;
    const Ls = o.leftShoulder ?? 0, Rs = o.rightShoulder ?? 0;
    const body = jit([[-98, 244], [-252, 310 + Ls * 30], [-322, 424 + Ls * 40], [-334, 1240], [334, 1240], [322, 424 + Rs * 40], [252, 310 + Rs * 30], [98, 244], [0, 232 - hunch * 10]], seed);
    blob(g, body, true, 0.3); fillInk(g, P.coat, lw);
    shade(g, () => blob(g, body, true, 0.3), () => { g.beginPath(); g.rect(-440, 200, 210, 1100); }, P.coatD);
    shade(g, () => blob(g, body, true, 0.3), () => { blob(g, [[150, 300 + Rs * 30], [262, 340 + Rs * 32], [296, 480 + Rs * 40], [220, 410 + Rs * 30]]); }, P.coatL, 0.8);
    curve(g, [[-252, 330 + Ls * 30], [-120, 384], [120, 384], [252, 330 + Rs * 30]], lw * 0.6, P.coatD);        // the yoke seam
    line(g, [[0, 390], [0, 1240]], lw * 0.5, P.coatD);                                                          // the centre seam
    blob(g, jit([[-106, 236], [0, 222 - hunch * 10], [106, 236], [98, 292], [0, 280], [-98, 292]], seed + 1)); fillInk(g, P.rib || P.coatD, lw);
    g.strokeStyle = mixHex(P.rib || P.coatD, '#000000', 0.25); g.lineWidth = lw * 0.5; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 26, 240 - hunch * 6); g.lineTo(i * 24, 284); g.stroke(); }
  }

  // ------------------------------------------------------------------ a full figure from the side (facing screen right)
  // Units: the hip at (0, 0); the head about y -800; the feet near y +760. q: the pose.
  //   q.lean (rad, + forward), q.head {...headSide}, q.armN / q.armF {hand: [x, y], bend: ±1, pose}, q.legN / q.legF
  //   {foot: [x, y], bend}, q.dir (1 right, -1 left), q.prop(g, handPos, ang) for something in the near hand
  function figureSide(g, P, q = {}) {
    const lw = q.lw ?? 7, dir = q.dir ?? 1, lean = q.lean ?? 0;
    g.save(); g.scale(dir, 1);
    const torso = 540;
    const chest = [Math.sin(lean) * torso, -Math.cos(lean) * torso];
    const neck = [chest[0] + Math.sin(lean) * 80, chest[1] - Math.cos(lean) * 80];
    const shoulder = [chest[0] - 16, chest[1] + 44];
    const hipN = [18, 0], hipF = [-18, -4];
    const legs = (L, hip, near) => {
      const foot = L.foot || [near ? 40 : -40, 760];
      const { e: knee, w: ankle } = ik(hip, foot, 400, 380, L.bend ?? -1);
      const pc = near ? P.pants : mixHex(P.pants, '#000000', 0.2);
      limb(g, hip, knee, ankle, 80, 64, 52, pc, lw, mixHex(pc, '#000000', 0.22));
      const sh = near ? P.shoe : mixHex(P.shoe, '#000000', 0.25), fa = L.footAng ?? 0;
      g.save(); g.translate(ankle[0], ankle[1]); g.rotate(fa);
      blob(g, [[-50, -18], [64, -22], [104, 4], [98, 34], [-54, 34]]); fillInk(g, sh, lw);
      g.restore();
    };
    const armShape = (A, near) => {
      const hnd = A.hand || [shoulder[0] + 30, shoulder[1] + 480];
      let { e, w } = ik(shoulder, hnd, 280, 260, A.bend ?? 1);
      if (A.elbow) { e = A.elbow; w = hnd; }
      const ang = Math.atan2(w[1] - e[1], w[0] - e[0]);
      const cuff = [w[0] - Math.cos(ang) * 26, w[1] - Math.sin(ang) * 26];
      return { e, w, ang, cuff, pose: A.pose || 'relax' };
    };
    // far arm and far leg, behind the body
    const fa = armShape(q.armF || {}, false);
    hand(g, fa.w[0], fa.w[1], fa.ang, P.skinD, null, fa.pose, { s: 0.95, side: -1, lw: lw * 0.85 });
    limb(g, shoulder, fa.e, fa.cuff, 74, 64, 56, P.coatD, lw);
    legs(q.legF || {}, hipF, false);
    // the body: a jacket from the hips to the shoulders
    const body = jit([[-80, 50], [86, 50], [chest[0] + 132, chest[1] + 150], [chest[0] + 112, chest[1] - 30], [neck[0] + 36, neck[1] + 26], [neck[0] - 70, neck[1] + 36], [chest[0] - 148, chest[1] + 40], [-118, -110]], (P.seed ?? 7) + 90);
    blob(g, body, true, 0.4); fillInk(g, P.coat, lw);
    shade(g, () => blob(g, body, true, 0.4), () => { g.beginPath(); g.ellipse(chest[0] - 170, chest[1] + 270, 100, 380, lean, 0, TAU); }, P.coatD);
    shade(g, () => blob(g, body, true, 0.4), () => { g.beginPath(); g.ellipse(chest[0] + 120, chest[1] + 80, 50, 140, lean, 0, TAU); }, P.coatL || mixHex(P.coat, '#ffffff', 0.25), 0.7);
    legs(q.legN || {}, hipN, true);
    // the head
    const hd = q.head || {};
    g.save(); g.translate(neck[0] + 26, neck[1] - 178); g.rotate(hd.tilt ?? 0); g.scale(0.9, 0.9);
    headSide(g, P, Object.assign({}, hd, { lw: lw / 0.9, tilt: 0 }));
    g.restore();
    // the near arm over the body
    const na = armShape(q.armN || {}, true);
    limb(g, shoulder, na.e, na.cuff, 78, 68, 58, P.coat, lw, P.coatD);
    hand(g, na.w[0], na.w[1], na.ang, P.skin, P.skinD, na.pose, { s: 0.95, side: 1, lw: lw * 0.85 });
    if (q.prop) q.prop(g, na.w, na.ang);
    g.restore();
    return { shoulder, elbowN: na.e, handN: na.w, neck, chest };
  }

  // ------------------------------------------------------------------ the phones' interface
  // Your phone: recording. A red pill with a dot that blinks once a second, the timer, the stop button.
  function recUI(g, t, o = {}) {
    const sec = Math.max(0, o.sec ?? t), rec = o.rec ?? true;
    const mm = String(Math.floor(sec / 60)).padStart(2, '0'), ss = String(Math.floor(sec % 60)).padStart(2, '0');
    g.save();
    const x = o.x ?? 92, y = o.y ?? 296;
    rr(g, x, y, 218, 62, 31); g.fillStyle = rec ? 'rgba(214,40,40,0.92)' : 'rgba(20,20,22,0.6)'; g.fill();
    if (rec ? (sec % 1) < 0.62 : true) { ell(g, x + 34, y + 31, 10, 10); g.fillStyle = rec ? '#fff' : '#ff4a3d'; g.fill(); }
    g.font = '600 40px Mono'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(`${mm}:${ss}`, x + 58, y + 33);
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 4; rr(g, 846, y + 14, 66, 34, 9); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(914, y + 24, 6, 14); g.fillRect(852, y + 20, 42, 22);
    const by = o.by ?? 1440;
    if (o.button !== false) {
      ell(g, 540, by, 58, 58); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 8; g.stroke();
      if (rec) { rr(g, 518, by - 22, 44, 44, 10); g.fillStyle = '#e1392e'; g.fill(); } else { ell(g, 540, by, 45, 45); g.fillStyle = '#e1392e'; g.fill(); }
    }
    g.restore();
  }
  function faceBox(g, cx, cy, size, a = 1, col = '#ffd23a') {
    if (a <= 0.01) return;
    g.save(); g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'square';
    const h = size / 2, k = size * 0.22;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(cx + sx * h, cy + sy * (h - k)); g.lineTo(cx + sx * h, cy + sy * h); g.lineTo(cx + sx * (h - k), cy + sy * h); g.stroke(); }
    g.restore();
  }
  function herUI(g, t, o = {}) {
    const sec = Math.max(0, o.sec ?? t);
    const mm = String(Math.floor(sec / 60)).padStart(2, '0'), ss = String(Math.floor(sec % 60)).padStart(2, '0');
    g.save();
    const cx = o.cx ?? 540, y = o.y ?? 296, w = o.w ?? 196;
    rr(g, cx - w / 2, y, w, 56, 28); g.fillStyle = 'rgba(28,28,30,0.62)'; g.fill();
    if ((sec % 1) < 0.62) { ell(g, cx - w / 2 + 30, y + 28, 10, 10); g.fillStyle = '#ff453a'; g.fill(); }
    g.font = '600 36px Mono'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(`${mm}:${ss}`, cx - w / 2 + 52, y + 30);
    g.restore();
  }

  // ------------------------------------------------------------------ the city bus, side on, facing screen left (after reel 60's `bus`)
  const BUS = { top: '#efe9db', band: '#2f8f83', bandD: '#246f66', stripe: '#d9542f', glass: '#9cc9d6', glassD: '#6ea2b3', tyre: '#211a16', hub: '#bfc3c6' };
  function bus(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const body = () => { g.beginPath(); g.moveTo(60, -640); g.lineTo(1780, -640); g.quadraticCurveTo(1800, -640, 1800, -610); g.lineTo(1800, -20); g.quadraticCurveTo(1800, 0, 1780, 0); g.lineTo(30, 0); g.quadraticCurveTo(0, 0, 4, -30); g.lineTo(20, -560); g.quadraticCurveTo(26, -640, 60, -640); g.closePath(); };
    body(); fillInk(g, BUS.top, 7);
    g.save(); body(); g.clip(); g.fillStyle = BUS.band; g.fillRect(-10, -250, 1830, 260); g.fillStyle = BUS.stripe; g.fillRect(-10, -284, 1830, 30); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(-10, -40, 1830, 50); g.restore();
    body(); ink(g, 7);
    g.beginPath(); g.moveTo(26, -560); g.lineTo(150, -560); g.lineTo(150, -300); g.lineTo(14, -300); g.closePath(); fillInk(g, BUS.glass, 6);
    rr(g, 40, -620, 300, 48, 8); fillInk(g, '#161412', 5);
    g.font = '700 44px Bahn'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#ffb21e'; g.fillText('CENTRAL', 70, -580);
    const wins = [];
    for (let i = 0; i < 7; i++) { const wx = 360 + i * 196; if (wx > 1100 && wx < 1340) continue; wins.push(wx); }
    for (const wx of wins) { rr(g, wx, -560, 170, 230, 12); fillInk(g, BUS.glass, 6); }
    if (o.faces) {
      g.save(); g.beginPath(); for (const wx of wins) g.roundRect(wx + 4, -556, 162, 222, 10); g.clip();
      for (const f of o.faces) { g.save(); g.translate(f.x, -400); f.draw(g); g.restore(); }
      g.restore();
    }
    for (const wx of wins) { g.save(); rr(g, wx, -560, 170, 230, 12); g.clip(); g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.moveTo(wx + 20, -560); g.lineTo(wx + 70, -560); g.lineTo(wx + 10, -380); g.lineTo(wx - 40, -380); g.closePath(); g.fill(); g.restore(); rr(g, wx, -560, 170, 230, 12); ink(g, 6); }
    const dx = 172, dw = 156, open = clamp(o.doors ?? 0);
    rr(g, dx, -560, dw, 548, 8); fillInk(g, '#3d4a55', 6);
    for (const k of [0, 1]) { const pw = (dw / 2) * (1 - 0.78 * open), px = k === 0 ? dx : dx + dw - pw; rr(g, px, -556, pw, 540, 6); g.fillStyle = 'rgba(156,201,214,0.6)'; g.fill(); ink(g, 5); }
    for (const wx of [400, 1540]) { ell(g, wx, 10, 96, 96); fillInk(g, BUS.tyre, 6); ell(g, wx, 10, 46, 46); fillInk(g, BUS.hub, 5); }
    g.restore();
  }
  function passengerBust(L, shirt, o = {}) {
    return (g) => {
      g.save(); g.scale(o.s ?? 0.34, o.s ?? 0.34);
      blob(g, [[-300, 900], [-280, 420], [-200, 300], [-90, 260], [90, 260], [200, 300], [280, 420], [300, 900]]); fillInk(g, shirt, 8);
      headFront(g, L, { yaw: o.yaw ?? 0, look: o.look || [0, 0], lw: 9, mouth: o.mouth });
      if (o.extra) o.extra(g);
      g.restore();
    };
  }

  // ------------------------------------------------------------------ a police car, side on, facing screen right
  function policeCar(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const body = () => { g.beginPath(); g.moveTo(20, -150); g.lineTo(40, -260); g.lineTo(360, -270); g.lineTo(520, -420); g.lineTo(1010, -420); g.lineTo(1180, -270); g.lineTo(1440, -250); g.quadraticCurveTo(1500, -240, 1500, -160); g.lineTo(1490, -40); g.lineTo(30, -40); g.closePath(); };
    body(); fillInk(g, '#ebe9e4', 7);
    g.save(); body(); g.clip(); g.fillStyle = '#2b3440'; g.fillRect(0, -200, 1600, 80); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, -90, 1600, 60); g.restore();
    body(); ink(g, 7);
    const rearW = () => { g.beginPath(); g.moveTo(560, -380); g.lineTo(860, -380); g.lineTo(860, -214); g.lineTo(520, -214); g.closePath(); };
    const frontW = () => { g.beginPath(); g.moveTo(900, -380); g.lineTo(1000, -380); g.lineTo(1140, -250); g.lineTo(900, -250); g.closePath(); };
    rearW(); fillInk(g, '#5f7783', 6); frontW(); fillInk(g, '#7a92a0', 6);
    if (o.rear) { g.save(); rearW(); g.clip(); o.rear(g); g.restore(); }
    if (o.front) { g.save(); frontW(); g.clip(); o.front(g); g.restore(); frontW(); ink(g, 6); }   // the driver
    g.save(); rearW(); g.clip(); g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.moveTo(610, -380); g.lineTo(670, -380); g.lineTo(570, -214); g.lineTo(510, -214); g.closePath(); g.fill(); g.restore();
    rearW(); ink(g, 6);
    line(g, [[880, -420], [880, -60]], 5); line(g, [[520, -270], [520, -60]], 5);
    for (const wx of [300, 1200]) { ell(g, wx, -40, 110, 110); fillInk(g, '#211a16', 7); ell(g, wx, -40, 54, 54); fillInk(g, '#c4c7ca', 6); }
    rr(g, 620, -470, 300, 50, 14); fillInk(g, '#1d2024', 6);
    const ph = o.light ?? 0, on1 = (ph % 1) < 0.5;
    rr(g, 632, -462, 130, 34, 10); g.fillStyle = on1 ? '#3d7dff' : '#1f3570'; g.fill();
    rr(g, 778, -462, 130, 34, 10); g.fillStyle = on1 ? '#7a1f1f' : '#ff3b30'; g.fill();
    if (o.glow) { g.save(); g.globalCompositeOperation = 'lighter'; const gx = on1 ? 697 : 843, gr = g.createRadialGradient(gx, -445, 10, gx, -445, 300); gr.addColorStop(0, on1 ? 'rgba(80,140,255,0.5)' : 'rgba(255,70,60,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(gx - 300, -745, 600, 600); g.restore(); }
    g.restore();
  }

  // ------------------------------------------------------------------ handcuffs on two wrists (front)
  function cuffs(g, x, y, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s);
    for (let i = 0; i < 3; i++) { ell(g, -30 + i * 30, -4 + (i === 1 ? 8 : 0), 15, 10); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.strokeStyle = '#c3c9ce'; g.lineWidth = 5; g.stroke(); }
    for (const k of [-1, 1]) {
      g.save(); g.translate(k * 82, 0);
      g.beginPath(); g.ellipse(0, 0, 60, 34, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = 24; g.stroke();
      g.beginPath(); g.ellipse(0, 0, 60, 34, 0, 0, TAU); g.strokeStyle = '#b8bec4'; g.lineWidth = 14; g.stroke();
      g.beginPath(); g.ellipse(0, 0, 60, 34, 0, Math.PI * 1.1, Math.PI * 1.6); g.strokeStyle = '#f2f5f7'; g.lineWidth = 4; g.stroke();
      rr(g, -k * 26 - 16, -48, 32, 30, 6); fillInk(g, '#9ea5ab', 5);
      g.restore();
    }
    g.restore();
  }

  // ------------------------------------------------------------------ the finish: paper tooth and the light
  let PAPER = null;
  function paper() {
    if (PAPER) return PAPER;
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d'), im = x.createImageData(512, 512), r = C.mulberry32(6464);
    // low-frequency mottling (gouache) plus fine tooth, as a multiply layer near white
    const blobs = Array.from({ length: 70 }, () => [r() * 512, r() * 512, 30 + r() * 90, r()]);
    for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
      let m = 0;
      for (const [bx, by, br, bv] of blobs) { const dx = Math.min(Math.abs(i - bx), 512 - Math.abs(i - bx)), dy = Math.min(Math.abs(j - by), 512 - Math.abs(j - by)); const d = (dx * dx + dy * dy) / (br * br); if (d < 1) m += (1 - d) * (bv - 0.5); }
      const v = 238 + m * 14 + (r() - 0.5) * 16;
      const k = (j * 512 + i) * 4; im.data[k] = v + 4; im.data[k + 1] = v; im.data[k + 2] = v - 8; im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); PAPER = c; return c;
  }
  function finish(g, o = {}) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    // the light: warm from the upper right, cool in the lower left
    g.globalCompositeOperation = 'soft-light';
    const lg = g.createLinearGradient(1080, 200, 0, 1900); lg.addColorStop(0, `rgba(255,214,160,${o.warm ?? 0.38})`); lg.addColorStop(1, `rgba(90,120,170,${o.cool ?? 0.32})`);
    g.fillStyle = lg; g.fillRect(0, 0, 1080, 1920);
    // the paper's tooth
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = o.paper ?? 0.55;
    g.fillStyle = g.createPattern(paper(), 'repeat'); g.fillRect(0, 0, 1080, 1920);
    g.restore();
  }

  window.D64 = {
    INK, TAU, sstep, boil, boilState, boilRestore, jit, h3, ell, rr, poly, blob, ink, fillInk, shade, line, curve, union, mixHex, glow, ik, limbPath, capsule, limb, hand,
    headFront, headBack, headSide, jacketFront, jacketBack, figureSide, recUI, faceBox, herUI, bus, passengerBust, policeCar, cuffs, finish,
    YELLOW, BLUE, OFFICER, SKIN, hairWavy, hairFade, beardNeat, peakedCap,
  };
})();
