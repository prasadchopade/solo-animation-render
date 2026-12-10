// draw67.js: reel 67's own drawings. The look, "night shift": a cool blue-black ink line that boils a little (stepped
// ten times a second, seeded, so any frame paints the same), flat colour with one hard light from a lamp over each
// table, the room falling into a cool dark round it, and only two bright colours that carry the story: the yellow of
// the property slips and the blue of the pen. Every function is a pure function of its arguments (the seek(t)
// contract): nothing is kept between frames.
//
// Copied from reel 64's draw64.js (tag source/reel-64-who-started-it), by the functions the brief names: ink (with the
// path helpers it needs), limb, hand, headFront, headSide, and what they call (boil, jit, blob, union, shade, glow,
// mixHex, capsule, ik, headPts, eyeShape). Changed here: the ink's colour. Everything after "reel 67's own" is new.
(() => {
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2;
  const INK = '#1a1d24';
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


  // ================================================================== reel 67's own
  const PAL = {
    wall: '#5b6b63', wallD: '#3d4a44', wallL: '#71837a', base: '#323b37',
    dark: '#0f1316', table: '#7f888e', tableD: '#5f676d', tableL: '#aab2b7', tableEdge: '#4a5258',
    yellow: '#f3cf3c', yellowD: '#d2aa1e', yellowL: '#fde47a', yellowInk: '#3a3326',
    paper: '#eef1ee', paperD: '#cbd1cd', paperInk: '#2a2f35',
    blue: '#2759d8', blueD: '#183c9c', blueL: '#5a86f0',
    shirt: '#bcd0e4', shirtD: '#91a9c4', shirtL: '#dae7f3', tie: '#273149', tieD: '#1a2133',
    shield: '#dcb850', shieldD: '#a88a2e', belt: '#2a2522',
    you: '#2b3a5c', youD: '#1d2842', youL: '#3d5080',
    fr: '#6a4c93', frD: '#4c3470', frL: '#8a6ab3',
    door: '#7d8a90', doorD: '#5b676d', doorL: '#9aa6ab', lamp: '#fff2d2',
  };
  const DET = { seed: 41, skin: '#c38c64', skinD: '#9c6a48', skinL: '#dcab84', hair: '#57524e', hairL: '#9c9893', iris: '#3a2617',
    brow: 16, ew: 31, eh: 14, ir: 11, mw: 42, jaw: 1.08, cheek: 1.02, crown: 0.97, noseW: 34, ey: -12, browY: 40, lip: true };
  const FR = { seed: 53, skin: '#93603f', skinD: '#714529', skinL: '#ad7a55', hair: '#16110e', iris: '#2b1a10',
    brow: 12, ew: 35, eh: 21, ir: 14, mw: 40, jaw: 0.96, cheek: 0.98, crown: 1.0, noseW: 30, ey: -14, lip: true };
  const YOU = { skin: '#b57d57', skinD: '#8f5c3d', skinL: '#cf9a74' };

  // ---- hair: the detective's, salt and pepper, short, receding at the temples; a neat grey moustache
  DET.hairBehind = (g, L, yaw, lw, seed) => {
    const s = Math.sin(yaw);
    blob(g, jit([[-158, -40], [-160, -150], [-110, -214], [0, -232], [110, -214], [160, -150], [158, -40], [150, 30], [-150, 30]], seed + 3).map(([x, y]) => [x + s * 16, y]));
    fillInk(g, L.hair, lw);
  };
  DET.hairFront = (g, L, yaw, lw, seed) => {
    const s = Math.sin(yaw), sh = s * 22;
    // the top: a short crop that stops high on the forehead, with two receding bays at the temples
    const pts = jit([[-152, -60], [-158, -150], [-120, -212], [-30, -236], [60, -232], [128, -204], [158, -146], [152, -62], [132, -118], [96, -150],
      [56, -168], [20, -160], [-20, -170], [-64, -164], [-104, -146], [-134, -112]], seed + 7);
    blob(g, pts.map(([x, y]) => [x * (x * s < 0 ? 1 - 0.2 * Math.abs(s) : 1) + sh * (y < -150 ? 0.5 : 1), y])); fillInk(g, L.hair, lw);
    // grey at the temples and a few light strokes through the top
    g.save(); blob(g, pts.map(([x, y]) => [x * (x * s < 0 ? 1 - 0.2 * Math.abs(s) : 1) + sh * (y < -150 ? 0.5 : 1), y])); g.clip();
    for (const k of [-1, 1]) { ell(g, k * 150 + sh, -90, 46, 80); g.fillStyle = L.hairL; g.globalAlpha = 0.75; g.fill(); g.globalAlpha = 1; }
    g.strokeStyle = L.hairL; g.lineWidth = lw * 0.55; g.lineCap = 'round';
    for (const [x0, y0, x1, y1] of [[-90, -196, -40, -176], [-10, -216, 44, -196], [64, -206, 108, -178]]) { g.beginPath(); g.moveTo(x0 + sh * 0.5, y0); g.quadraticCurveTo((x0 + x1) / 2 + sh * 0.5, y0 - 12, x1 + sh * 0.5, y1); g.stroke(); }
    g.restore();
  };
  DET.beard = (g, L, yaw, lw) => {                      // the moustache: grey, neat, over the lip
    const s = Math.sin(yaw), mx = yx(0, yaw) + s * 16, my = (L.mouthY ?? 118) - 22;
    blob(g, [[mx - 62, my + 18], [mx - 46, my - 4], [mx - 10, my - 10], [mx, my - 4], [mx + 10, my - 10], [mx + 46, my - 4], [mx + 62, my + 18], [mx + 30, my + 10], [mx, my + 14], [mx - 30, my + 10]]);
    fillInk(g, '#77716b', lw * 0.6);
    g.strokeStyle = '#a19b95'; g.lineWidth = lw * 0.4; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(mx + k * 14, my - 2); g.lineTo(mx + k * 40, my + 6); g.stroke(); }
  };
  // ---- hair: your friend's, a cloud of tight black curls
  function curlRing(cx, cy, rx, ry, n, amp, seed, a0 = 0, a1 = TAU) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, bump = (i % 2 ? 1 : 0.55) * amp * (0.8 + 0.4 * h3(seed, i, 1));
      pts.push([cx + Math.cos(a) * (rx + bump), cy + Math.sin(a) * (ry + bump)]);
    }
    return pts;
  }
  FR.hairBehind = (g, L, yaw, lw, seed) => {
    const s = Math.sin(yaw);
    blob(g, jit(curlRing(s * 18, -96, 176, 150, 26, 16, seed), seed + 1)); fillInk(g, L.hair, lw);
  };
  FR.hairFront = (g, L, yaw, lw, seed) => {
    const s = Math.sin(yaw), sh = s * 26;
    const top = jit(curlRing(sh, -150, 168, 92, 22, 14, seed + 2, Math.PI * 0.98, Math.PI * 2.02), seed + 3);
    top.push([150 + sh, -110], [100 + sh, -138], [40 + sh, -128], [-20 + sh, -140], [-80 + sh, -126], [-140 + sh, -104]);
    blob(g, top); fillInk(g, L.hair, lw);
    g.strokeStyle = '#3a2e27'; g.lineWidth = lw * 0.5; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const x = -120 + i * 30 + sh, y = -200 + (i % 3) * 22; g.beginPath(); g.arc(x, y, 9, 0.4, 2.6); g.stroke(); }
  };

  // ---- torsos (front). Units: the head centre at (0, 0) for scale 1, as headFront; shoulders about y 280
  function shirtFront(g, o = {}) {                        // the detective: a pale blue shirt, collar open, a loosened navy tie
    const lw = o.lw ?? 6, sh = o.sh ?? 0, seed = 91, w = o.w ?? 1;
    const body = jit([[-92 + sh, 236], [-250 * w + sh * 0.6, 300], [-318 * w + sh * 0.4, 420], [-336 * w, 1100], [336 * w, 1100], [318 * w + sh * 0.4, 420], [250 * w + sh * 0.6, 300], [92 + sh, 236], [0 + sh, 262]], seed);
    blob(g, body, true, 0.3); fillInk(g, PAL.shirt, lw);
    shade(g, () => blob(g, body, true, 0.3), () => { g.beginPath(); g.rect(-420, 200, 210 + sh * 0.4, 960); }, PAL.shirtD);
    shade(g, () => blob(g, body, true, 0.3), () => { blob(g, [[120 + sh * 0.5, 300], [250 + sh * 0.5, 350], [280 + sh * 0.4, 520], [190 + sh * 0.4, 420]]); }, PAL.shirtL, 0.8);
    // the placket and its buttons
    line(g, [[10 + sh, 300], [16 + sh * 0.8, 1100]], lw * 0.5, PAL.shirtD);
    for (let i = 0; i < 4; i++) { ell(g, 28 + sh * 0.85, 470 + i * 150, 6, 6); g.fillStyle = '#f4f7fa'; g.fill(); ink(g, lw * 0.35, PAL.shirtD); }
    // the collar, open, and the tie pulled loose
    const tx = 6 + sh, kn = [[tx - 26, 300], [tx + 26, 300], [tx + 20, 352], [tx - 20, 352]];
    blob(g, jit([[tx - 22, 350], [tx + 22, 350], [tx + 46, 620], [tx, 700], [tx - 46, 620]], seed + 4), true, 0.3); fillInk(g, PAL.tie, lw * 0.8);
    shade(g, () => blob(g, [[tx - 22, 350], [tx + 22, 350], [tx + 46, 620], [tx, 700], [tx - 46, 620]], true, 0.3), () => { g.beginPath(); g.rect(tx - 60, 340, 52, 400); }, PAL.tieD);
    poly(g, kn); fillInk(g, PAL.tie, lw * 0.8);
    for (const k of [-1, 1]) { blob(g, jit([[tx + k * 10, 290], [tx + k * 92, 236], [tx + k * 150, 286], [tx + k * 70, 380]], seed + 8 + k)); fillInk(g, PAL.shirtL, lw * 0.8); }
    if (o.belt) {                                         // his belt and the gold shield clipped to it (made up: no department, no words)
      const by = o.belt;
      rr(g, -330 * w, by, 660 * w, 46, 6); fillInk(g, PAL.belt, lw * 0.7);
      const sx = 170 + sh * 0.3, sy = by - 30;
      blob(g, [[sx, sy], [sx + 40, sy + 16], [sx + 44, sy + 62], [sx, sy + 96], [sx - 44, sy + 62], [sx - 40, sy + 16]], true, 0.35); fillInk(g, PAL.shield, lw * 0.7);
      ell(g, sx, sy + 48, 16, 16); fillInk(g, PAL.shieldD, lw * 0.4);
      glow(g, sx - 12, sy + 26, 30, 'rgba(255,250,220,A)', 0.55);
    }
  }
  function hoodieFront(g, P, o = {}) {                   // a hoodie from the front: your friend (orange), or you
    const lw = o.lw ?? 6, sh = o.sh ?? 0, seed = 95;
    const body = jit([[-96 + sh, 232], [-252 + sh * 0.6, 300], [-320 + sh * 0.4, 430], [-330, 1100], [330, 1100], [320 + sh * 0.4, 430], [252 + sh * 0.6, 300], [96 + sh, 232], [0 + sh, 256]], seed);
    blob(g, body, true, 0.3); fillInk(g, P.c, lw);
    shade(g, () => blob(g, body, true, 0.3), () => { g.beginPath(); g.rect(-420, 200, 205 + sh * 0.4, 960); }, P.d);
    shade(g, () => blob(g, body, true, 0.3), () => { blob(g, [[130 + sh * 0.5, 300], [256 + sh * 0.5, 350], [282 + sh * 0.4, 520], [196 + sh * 0.4, 420]]); }, P.l, 0.8);
    // the hood lying round the neck, and its two strings
    blob(g, jit([[-150 + sh, 236], [-92 + sh, 206], [92 + sh, 206], [150 + sh, 236], [118 + sh, 300], [0 + sh, 318], [-118 + sh, 300]], seed + 2)); fillInk(g, P.d, lw);
    for (const k of [-1, 1]) line(g, [[k * 30 + sh, 300], [k * 36 + sh, 420]], lw * 0.7, '#f1ece2');
    // the front pocket
    curve(g, [[-170 + sh * 0.3, 760], [-90 + sh * 0.3, 700], [90 + sh * 0.3, 700], [170 + sh * 0.3, 760]], lw * 0.6, P.d);
  }

  // ---- an arm, shoulder to hand: two-bone IK, one smooth shape (no seam at the elbow), a sleeve, then the hand
  // A: { sh: [x, y], to: [x, y] the wrist, upper, fore, bend ±1, sleeve: colour, sleeveD, cuff: 0..1 (how far down the
  // forearm the sleeve runs: 1 = to the wrist; a rolled sleeve stops just past the elbow), skin, skinD, pose, ang (the
  // hand's angle; default along the forearm), w (widths), side (the thumb's side) }
  function arm(g, A, lw = 6) {
    const { e, w } = A.el ? { e: A.el, w: A.to } : ik(A.sh, A.to, A.upper, A.fore, A.bend ?? 1);
    const W0 = A.w0 ?? 50, W1 = A.w1 ?? 40, W2 = A.w2 ?? 28;
    const fa = Math.atan2(w[1] - e[1], w[0] - e[0]);
    const cuff = A.cuff ?? 1;
    const c = [e[0] + (w[0] - e[0]) * cuff, e[1] + (w[1] - e[1]) * cuff];
    // the skin of the forearm first (under a rolled sleeve), then the sleeve over it
    if (cuff < 0.98) { limb(g, e, [(e[0] + w[0]) / 2, (e[1] + w[1]) / 2], w, W1 * 0.8, (W1 + W2) * 0.42, W2 * 0.95, A.skin, lw, A.skinD); }
    const sl = cuff >= 0.98 ? w : c;
    limb(g, A.sh, e, sl, W0, W1, cuff >= 0.98 ? W2 * 1.15 : W1 * 0.95, A.sleeve, lw, A.sleeveD);
    if (cuff < 0.98) {                                   // the roll of the sleeve: a band across the forearm
      g.save(); g.translate(sl[0], sl[1]); g.rotate(fa); blob(g, [[-16, -W1 * 1.02], [10, -W1 * 1.08], [16, 0], [10, W1 * 1.08], [-16, W1 * 1.02], [-10, 0]], true, 0.5); fillInk(g, A.sleeveL || A.sleeve, lw * 0.8); g.restore();
    }
    hand(g, w[0], w[1], A.ang ?? fa, A.skin, A.skinD, A.pose || 'relax', { s: A.hs ?? 1, side: A.side ?? 1, lw });
    if (cuff >= 0.98) {                                   // a cuff over the wrist
      g.save(); g.translate(w[0], w[1]); g.rotate(fa); rr(g, -26, -W2 * 1.2, 24, W2 * 2.4, 10); fillInk(g, A.sleeveD, lw * 0.7); g.restore();
    }
    return { e, w };
  }

  // ---- paper, drawn in sheet units with the origin at the top left. The yellow property receipt is a half sheet
  // (600 x 460): PROPERTY RECEIPT, three items, a signature line, the signature the biggest thing on it. The white
  // statement form is a full sheet (600 x 780) with empty ruled lines.
  const SW = 600, RH = 460, FH = 780;
  function sheetBase(g, w, h, col, colD, lw, seed = 501) {
    const pts = jit([[0, 0], [w, 0], [w, h], [0, h]], seed, 0.6);
    poly(g, pts); g.fillStyle = col; g.fill();
    g.save(); poly(g, pts); g.clip(); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0.10)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore();
    poly(g, pts); ink(g, lw * 0.7, colD);
  }
  // o.sig: 0..1 of the signature written; o.who: 'friend' | 'you'
  function receipt(g, o = {}) {
    // the print is a form's, thin and grey: findable by anyone who looks, never the loudest mark on the slip. The
    // signature, big, blue and heavy, is (HQ, 10 Dec: "make the sheet findable, not loud, until the reveal").
    const lw = o.lw ?? 6, who = o.who || 'friend', grey = '#766f5e';
    sheetBase(g, SW, RH, o.col || PAL.yellow, o.colD || PAL.yellowD, lw, who === 'friend' ? 501 : 503);
    g.fillStyle = grey; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    g.font = '600 36px Bahn'; g.fontStretch = 'condensed';
    g.fillText('PROPERTY RECEIPT', 34, 56);
    g.fillRect(34, 68, 532, 2);
    g.font = '400 27px Mono'; g.fontStretch = 'normal';
    const items = who === 'friend' ? ['1 PHONE (GREEN)', '1 WALLET', 'KEYS (4)'] : ['1 PHONE (BLACK)', '1 WALLET', 'KEYS (2)'];
    items.forEach((s, i) => g.fillText(s, 34, 110 + i * 36));
    g.fillRect(34, 410, 532, 3);
    g.font = '400 20px Mono'; g.fillText('SIGNATURE', 34, 440);
    if ((o.sig ?? 1) > 0) signature(g, who, o.sig ?? 1, 70, 404, lw);
  }
  function form(g, o = {}) {
    const lw = o.lw ?? 6;
    sheetBase(g, SW, FH, PAL.paper, PAL.paperD, lw, 507);
    g.fillStyle = PAL.paperInk; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    g.font = '700 58px Bahn'; g.fontStretch = 'condensed'; g.fillText('STATEMENT', 34, 82); g.fillRect(34, 100, 532, 4);
    g.globalAlpha = 0.35; for (let i = 0; i < 9; i++) g.fillRect(34, 170 + i * 54, 532, 2); g.globalAlpha = 1;
    g.fillRect(34, 700, 532, 3); g.font = '700 22px Mono'; g.fontStretch = 'normal'; g.fillText('SIGNATURE', 34, 734);
    if ((o.sig ?? 0) > 0) signature(g, 'you', o.sig, 70, 694, lw);
  }
  // a signature as a path written up to p (0..1): your friend's is big and loopy (the biggest thing on his receipt);
  // yours is smaller and sharp, with a dot
  function sigPts(who) {
    const pts = [];
    if (who === 'friend') {                               // a prolate cycloid (loops), rising, then a flourish back under
      const n = 4, a = 17, b = 52;
      for (let i = 0; i <= 200; i++) { const th = (i / 200) * n * TAU; pts.push([a * th - b * Math.sin(th) + 20, -(b - b * Math.cos(th)) * 1.15 - i * 0.25]); }
      const [lx, ly] = pts[pts.length - 1];
      for (let i = 1; i <= 50; i++) { const u = i / 50; pts.push([lx + 20 * Math.sin(u * 3) - u * (lx - 10), ly + 70 * u + 8 * Math.sin(u * 5)]); }
    } else {
      pts.push([6, -8], [16, -104], [30, -10]);           // a sharp capital
      for (let i = 0; i <= 90; i++) { const th = (i / 90) * 3 * TAU; pts.push([46 + i * 3.1, -22 - 30 * Math.abs(Math.sin(th))]); }
      pts.push([330, -8], [356, -64]);
      pts.push(['dot', 384, -90]);
    }
    return pts;
  }
  function signature(g, who, p, x, y, lw = 6) {
    const pts = sigPts(who), dot = pts[pts.length - 1][0] === 'dot' ? pts.pop() : null;
    const n = Math.max(2, Math.floor(pts.length * clamp(p)));
    g.save(); g.translate(x, y);
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.strokeStyle = PAL.blueD; g.lineWidth = who === 'friend' ? 12 : 8; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke();
    if (dot && p >= 0.999) { ell(g, dot[1], dot[2], 7, 7); g.fillStyle = PAL.blueD; g.fill(); }
    g.restore();
  }
  // the point the pen is at, writing a signature at p (sheet units, for a hand that holds the pen)
  function sigTip(who, p, x, y) {
    const pts = sigPts(who); if (pts[pts.length - 1][0] === 'dot') pts.pop();
    const i = Math.min(pts.length - 1, Math.max(0, Math.floor(pts.length * clamp(p)) - 1));
    return [x + pts[i][0], y + pts[i][1]];
  }
  // draw a sheet with an affine pose: centre (x, y), scale s, rotation r, foreshortening fy (1 = flat to the lens)
  function sheetAt(g, x, y, s, r, fy, h, draw, shadow = 0.28) {
    g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s * fy); g.translate(-SW / 2, -h / 2);
    if (shadow > 0) { g.save(); g.translate(10, 16); g.globalAlpha *= shadow; rr(g, 0, 0, SW, h, 4); g.fillStyle = '#000'; g.fill(); g.restore(); }
    draw(g); g.restore();
  }
  // the pen: a blue ballpoint, its tip at (x, y), pointing along ang
  function pen(g, x, y, ang, s = 1, lw = 6) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
    g.save(); g.translate(8, 14); g.globalAlpha *= 0.3; rr(g, 0, -12, 300, 24, 12); g.fillStyle = '#000'; g.fill(); g.restore();
    blob(g, [[0, 0], [30, -10], [30, 10]]); fillInk(g, '#c9cdd1', lw * 0.6);
    rr(g, 28, -13, 250, 26, 12); fillInk(g, PAL.blue, lw * 0.7);
    rr(g, 40, -9, 200, 5, 3); g.fillStyle = PAL.blueL; g.fill();
    rr(g, 200, -18, 70, 8, 4); fillInk(g, '#d7dbe0', lw * 0.4);                     // the clip
    g.restore();
  }

  // ---- the interview room, from your chair: the back wall (door, flag, clock), the lamp, the table
  function roomBack(g, o = {}) {
    const lw = o.lw ?? 6, door = o.door ?? 0, dx = o.doorX ?? 760;
    g.fillStyle = PAL.wall; g.fillRect(-200, -200, 1480, 2400);
    // a rail at chair height and the skirting, behind the table
    g.fillStyle = PAL.wallD; g.fillRect(-200, 980, 1480, 16);
    // the door (steel, a wired window), open by `door` 0..1 onto the corridor's light
    const dw = 210, dh = 660, dy = 380;
    if (o.showDoor !== false) {
      rr(g, dx - 14, dy - 14, dw + 28, dh + 28, 4); fillInk(g, PAL.doorD, lw);                   // the frame
      if (door > 0) {
        g.fillStyle = '#f4ead0'; g.fillRect(dx, dy, dw, dh);                                        // the corridor's light
        if (o.corridor) o.corridor(g, dx, dy, dw, dh);
        const vis = dw * (1 - door);                                                                // the door swings in, seen edge-on
        rr(g, dx, dy, vis, dh, 2); fillInk(g, PAL.door, lw * 0.8);
      } else {
        rr(g, dx, dy, dw, dh, 2); fillInk(g, PAL.door, lw * 0.8);
        rr(g, dx + 50, dy + 70, 110, 150, 2); fillInk(g, '#2c363b', lw * 0.6);                    // the window, dark
        g.save(); rr(g, dx + 50, dy + 70, 110, 150, 2); g.clip(); g.strokeStyle = 'rgba(200,210,215,0.35)'; g.lineWidth = 2;
        for (let i = -6; i < 10; i++) { g.beginPath(); g.moveTo(dx + 50 + i * 22, dy + 70); g.lineTo(dx + 50 + i * 22 + 150, dy + 220); g.stroke(); g.beginPath(); g.moveTo(dx + 50 + i * 22, dy + 220); g.lineTo(dx + 50 + i * 22 + 150, dy + 70); g.stroke(); }
        g.restore();
        ell(g, dx + dw - 30, dy + 360, 12, 12); fillInk(g, '#c9cdd1', lw * 0.5);                 // the handle
      }
    }
    if (o.flag !== false) {                              // a small flag on a short pole (stripes and a blue corner)
      const fx = o.flagX ?? 150, fy = o.flagY ?? 360;
      line(g, [[fx - 8, fy - 10], [fx - 8, fy + 200]], lw * 0.9, '#a58a4a');
      g.save(); g.translate(fx, fy);
      const fp = jit([[0, 0], [150, 6], [150, 100], [0, 96]], 77, 0.6);
      poly(g, fp); g.fillStyle = '#e9e4da'; g.fill();
      g.save(); poly(g, fp); g.clip(); g.fillStyle = '#b8343a'; for (let i = 0; i < 7; i++) g.fillRect(0, i * 14.5, 160, 7.3); g.fillStyle = '#2b3d73'; g.fillRect(0, 0, 66, 52);
      g.fillStyle = '#e9e4da'; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { ell(g, 9 + i * 16, 10 + j * 16, 2.6, 2.6); g.fill(); } g.restore();
      poly(g, fp); ink(g, lw * 0.6); g.restore();
    }
    if (o.clock !== false) {                             // the wall clock; its second hand ticks on whole seconds
      const cx = o.clockX ?? 640, cy = o.clockY ?? 330, t = o.t ?? 0;
      ell(g, cx, cy, 44, 44); fillInk(g, '#f2f0ea', lw * 0.8);
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(g, [[cx + Math.cos(a) * 34, cy + Math.sin(a) * 34], [cx + Math.cos(a) * 40, cy + Math.sin(a) * 40]], 3); }
      const sec = Math.floor(t) + 27, mn = 46 + sec / 60, hr = 11 + mn / 60;
      line(g, [[cx, cy], [cx + Math.sin(hr / 12 * TAU) * 20, cy - Math.cos(hr / 12 * TAU) * 20]], 6);
      line(g, [[cx, cy], [cx + Math.sin(mn / 60 * TAU) * 30, cy - Math.cos(mn / 60 * TAU) * 30]], 4);
      line(g, [[cx, cy], [cx + Math.sin(sec / 60 * TAU) * 34, cy - Math.cos(sec / 60 * TAU) * 34]], 2, '#b8343a');
    }
  }
  function lamp(g, x, y, lw = 6) {                       // a conical shade on a cord, its bulb glowing
    line(g, [[x, -200], [x, y - 40]], lw * 0.7);
    blob(g, [[x - 30, y - 44], [x + 30, y - 44], [x + 120, y + 30], [x - 120, y + 30]], true, 0.2); fillInk(g, '#39434a', lw);
    ell(g, x, y + 30, 120, 16); fillInk(g, '#fff6dc', lw * 0.6);
    glow(g, x, y + 40, 220, 'rgba(255,246,214,A)', 0.55);
  }
  // the steel table in perspective: far edge at y0 (x from a0 to a1), near edge at y1 (x from b0 to b1)
  function table(g, o = {}) {
    const lw = o.lw ?? 6, y0 = o.y0 ?? 1060, y1 = o.y1 ?? 1800, a0 = o.a0 ?? 120, a1 = o.a1 ?? 960, b0 = o.b0 ?? -160, b1 = o.b1 ?? 1240;
    const top = [[a0, y0], [a1, y0], [b1, y1], [b0, y1]];
    poly(g, top); fillInk(g, PAL.table, lw);
    // the lamp's pool on the steel, and a brushed sheen
    g.save(); poly(g, top); g.clip();
    const lx = o.lightX ?? 540, ly = o.lightY ?? (y0 + 160);
    const gr = g.createRadialGradient(lx, ly, 40, lx, ly, 700); gr.addColorStop(0, 'rgba(255,246,222,0.42)'); gr.addColorStop(0.45, 'rgba(255,246,222,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.32)');
    g.fillStyle = gr; g.fillRect(-300, y0 - 10, 1700, y1 - y0 + 20);
    g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 3; for (let i = 0; i < 18; i++) { const yy = y0 + 20 + i * 40; g.beginPath(); g.moveTo(-200, yy); g.lineTo(1300, yy + 6); g.stroke(); }
    g.restore();
    // the far edge's lip
    poly(g, [[a0, y0], [a1, y0], [a1, y0 + 14], [a0, y0 + 14]]); fillInk(g, PAL.tableEdge, lw * 0.6);
  }
  // the room's dark: a vignette round the lamp's light
  function vignette(g, x = 540, y = 900, r0 = 380, r1 = 1250, a = 0.78) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const gr = g.createRadialGradient(x, y, r0, x, y, r1); gr.addColorStop(0, 'rgba(10,13,16,0)'); gr.addColorStop(1, `rgba(10,13,16,${a})`);
    g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); g.restore();
  }
  // the finish: a cool cast in the shadows, the lamp's warmth on top, a paper tooth
  let TOOTH = null;
  function tooth() {
    if (TOOTH) return TOOTH;
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d'), im = x.createImageData(512, 512), r = C.mulberry32(6767);
    for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
      const v = 236 + (r() - 0.5) * 22; const k = (j * 512 + i) * 4; im.data[k] = v; im.data[k + 1] = v + 2; im.data[k + 2] = v + 4; im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); TOOTH = c; return c;
  }
  function finish(g, o = {}) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'soft-light';
    const lg = g.createLinearGradient(540, 200, 540, 1900); lg.addColorStop(0, `rgba(255,224,170,${o.warm ?? 0.30})`); lg.addColorStop(1, `rgba(60,100,130,${o.cool ?? 0.40})`);
    g.fillStyle = lg; g.fillRect(0, 0, 1080, 1920);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = o.paper ?? 0.5;
    g.fillStyle = g.createPattern(tooth(), 'repeat'); g.fillRect(0, 0, 1080, 1920);
    g.restore();
  }

  // ---- the season's thief, small and soft on a corridor bench: maroon cap (the brim showing), the mole, a paper cup
  function moleGuy(g, x, y, s, lw = 6) {
    g.save(); g.translate(x, y); g.scale(s, s);
    rr(g, -150, 40, 300, 30, 6); fillInk(g, '#6b5a48', lw);                                 // the bench
    for (const k of [-1, 1]) line(g, [[k * 120, 70], [k * 120, 150]], lw);
    blob(g, [[-70, -150], [70, -150], [90, 60], [-90, 60]], true, 0.3); fillInk(g, '#4c5560', lw);   // his jacket
    ell(g, 0, -230, 70, 80); fillInk(g, '#b47c55', lw);                                        // his head
    blob(g, [[-74, -250], [-60, -320], [0, -334], [60, -320], [74, -250]], true, 0.35); fillInk(g, '#7a1f2b', lw);   // the maroon cap
    blob(g, [[-10, -262], [120, -258], [126, -242], [-6, -246]], true, 0.3); fillInk(g, '#5e1621', lw);              // its brim, to the right
    ell(g, 34, -206, 7, 7); g.fillStyle = '#3a1f12'; g.fill();                                // the mole, left cheek (screen right)
    rr(g, -110, -70, 40, 56, 6); fillInk(g, '#efe9dc', lw * 0.7);                              // a paper cup
    g.restore();
  }

  Object.assign(window.D67 = {}, {
    PAL, DET, FR, YOU, INK, TAU, sstep, boil, boilState, boilRestore, jit, h3, ell, rr, poly, blob, ink, fillInk, shade, line, curve, union, mixHex, glow,
    ik, limb, capsule, hand, headFront, headSide, shirtFront, hoodieFront, arm, receipt, form, signature, sigTip, sheetAt, SW, RH, FH, pen,
    roomBack, lamp, table, vignette, finish, moleGuy, sigPts,
  });
})();
