// What's drawn on a face: eyes, lids, brows, lips, lines. Drawn with a brush in the head's own centimetres and laid on the sculpt
// from the front. Red = ink, green = the whites (they stay pale in shadow), blue = a wash that pulls a lit patch down to the middle tone.
const { sin, cos, abs, min, max, PI, sqrt } = Math;
export const FBOX = [-8, -13, 8, 9];                                // the part of the head the drawing covers
const INK = '#ff0000', WHITE = '#00ff00', GREY = '#00a000', WASH = '#0000ff', CLEAR = '#000000';

// a brush stroke through points [x, y, width]: a smooth outline, thick and thin
export function brush(g, pts, col = INK) {
  const P = []; const n = pts.length;
  for (let i = 0; i < n - 1; i++) { const a = pts[max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[min(n - 1, i + 2)];
    for (let k = 0; k < 10; k++) { const t = k / 10, t2 = t * t, t3 = t2 * t; P.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } }
  P.push(pts[n - 1]);
  const L = [], R = [];
  P.forEach((p, i) => { const q = P[min(i + 1, P.length - 1)], o = P[max(i - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = sqrt(dx * dx + dy * dy) || 1, w = max(p[2], 0) / 2; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
  g.fillStyle = col; g.beginPath(); L.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); R.reverse().forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); g.fill();
}
const lens = (x0, x1, y0, y1, up, lo, pu = 0.42, pl = 0.55) => {   // an eye's opening: two curves between the corners, peaks where they belong
  const top = [], bot = []; const N = 26;
  for (let i = 0; i <= N; i++) { const t = i / N, x = x0 + (x1 - x0) * t, b = y0 + (y1 - y0) * t;
    const f = (p) => { const q = t < p ? t / p : (1 - t) / (1 - p); return sin(q * PI / 2) ** 0.86; };
    top.push([x, b + up * f(pu)]); bot.push([x, b - lo * f(pl)]); }
  return { top, bot };
};
const poly = (g, a, col) => { g.fillStyle = col; g.beginPath(); a.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };

export const FACE = {
  // the opening: how wide, how high above and below, how the corners tilt
  eyeX: 3.2, eyeY: 0, eyeW: 2.95, up: 0.62, lo: 0.42, tilt: 0.12, iris: 0.6, pupil: 0.27, lash: 0.2, lashL: 0.07, crease: 0.5, creaseW: 0.07, lower: 0.05,
  brow: { y: 1.55, in: 1.35, out: 5.1, w: 0.62, arch: 0.4, drop: 0.55, tail: 0.12, hair: 1 },
  mouth: { y: -6.95, w: 2.35, line: 0.13, dip: 0.1, corner: -0.12, lipU: 0, lipL: 0, shade: 0.5 },
  lines: [], wash: [], keep: [[[-2.0, -4.0], [2.0, -4.0], [2.6, -5.4], [2.7, -7.4], [1.6, -8.9], [-1.6, -8.9], [-2.7, -7.4], [-2.6, -5.4]]],
};
// s: { look: [x, y] in -1..1, lid: 1 open 0 shut (over 1 is wide), low: the lower lid's lift, frown: brows down and together, raise: brows up, worry: inner ends up, open: jaw in cm, teeth }
export function drawFace(g, F0, s = {}) {
  const F = { ...FACE, ...F0, brow: { ...FACE.brow, ...(F0.brow || {}) }, mouth: { ...FACE.mouth, ...(F0.mouth || {}) } };
  const W = g.canvas.width, H = g.canvas.height, [x0, y0, x1, y1] = FBOX;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = CLEAR; g.fillRect(0, 0, W, H);
  g.setTransform(W / (x1 - x0), 0, 0, -H / (y1 - y0), -x0 * W / (x1 - x0), y1 * H / (y1 - y0));
  g.lineJoin = g.lineCap = 'round';
  const look = s.look || [0, 0], lid = s.lid ?? 1, low = s.low ?? 0, fr = s.frown ?? 0, ra = s.raise ?? 0, wo = s.worry ?? 0, op = s.open ?? 0;
  if (F.keep && s.keep !== 0) for (const p of F.keep) poly(g, p, '#003c00');                                 // never darker than the middle tone here
  for (const w of F.wash) { g.globalAlpha = w.a ?? 1; brush(g, w.p, WASH); g.globalAlpha = 1; }
  for (const sd of [-1, 1]) {
    g.save(); g.scale(sd, 1);                                         // draw one side in its own mirror: inner corner towards the nose
    const xi = F.eyeX - F.eyeW * 0.5, xo = F.eyeX + F.eyeW * 0.5, L = s.lids ? s.lids[sd < 0 ? 0 : 1] : lid;
    const up = F.up * (0.16 + 0.84 * L) * (L > 1 ? 1 + (L - 1) * 0.25 : 1), lo = F.lo * (0.85 + 0.15 * min(L, 1)) * (1 - low * 0.75);
    const yi = F.eyeY - F.tilt * 0.5, yo = F.eyeY + F.tilt * 0.5, E = lens(xi, xo, yi, yo, L > 0.04 ? up : -lo * 0.75, lo);
    if (L > 0.04) {
      const eye = [...E.top, ...E.bot.slice().reverse()];
      poly(g, eye, WHITE);
      g.save(); g.beginPath(); eye.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip();
      brush(g, E.top.map((p, i) => [p[0], p[1] - 0.06, 0.34]), GREY);                        // the lid's shadow on the eyeball
      const ix = F.eyeX + look[0] * sd * 0.72, iy = F.eyeY + 0.08 + look[1] * 0.5;
      g.fillStyle = INK; g.beginPath(); g.arc(ix, iy, F.iris, 0, 7); g.fill();
      g.fillStyle = '#2a4400'; g.beginPath(); g.arc(ix, iy - 0.05, F.iris * 0.74, 0, 7); g.fill();
      g.fillStyle = INK; g.beginPath(); g.arc(ix, iy, F.pupil, 0, 7); g.fill();
      g.fillStyle = WHITE; g.beginPath(); g.arc(ix + 0.2 * sd + 0.02, iy + 0.24, 0.12, 0, 7); g.fill();
      g.restore();
      if (F.wet) brush(g, E.bot.map((p, i) => [p[0], p[1] + 0.05, 0.05]), WHITE);
    }
    const k = E.top.length - 1, T = E.top;
    brush(g, [[T[0][0] - 0.16, T[0][1] - 0.1, 0.02], [T[3][0], T[3][1], F.lash * 0.55], [T[10][0], T[10][1] + 0.02, F.lash], [T[18][0], T[18][1] + 0.02, F.lash * 1.15], [T[k - 2][0], T[k - 2][1] + 0.03, F.lash * 1.1], [T[k][0] + 0.32, T[k][1] - 0.02 + (F.flick || 0), 0.03]]);
    const B = E.bot; brush(g, [[B[6][0], B[6][1], 0.01], [B[13][0], B[13][1], F.lower], [B[20][0], B[20][1], F.lashL], [B[k][0] + 0.12, B[k][1], 0.04]]);
    if (F.creaseW) { const c = F.crease * (0.6 + 0.4 * min(L, 1.2)); brush(g, [[T[2][0], T[2][1] + c * 0.55, 0.01], [T[9][0], T[9][1] + c, F.creaseW], [T[17][0], T[17][1] + c * 0.95, F.creaseW], [T[k][0] + 0.25, T[k][1] + c * 0.35, 0.02]]); }
    // the brow: a mass with a hairy upper edge
    const b = F.brow, bi = b.in - fr * 0.25, byi = b.y - fr * 0.55 + ra * 0.55 + wo * 0.6, bym = b.y + b.arch - fr * 0.28 + ra * 0.75, byo = b.y - b.drop + ra * 0.45 - wo * 0.2;
    const mid = b.in + (b.out - b.in) * 0.58, q = [[bi, byi, b.w * 0.62], [bi + (mid - bi) * 0.45, (byi + bym) / 2 + 0.06, b.w], [mid, bym, b.w * 0.82], [mid + (b.out - mid) * 0.55, (bym + byo) / 2 + 0.08, b.w * 0.5], [b.out, byo, b.tail]];
    brush(g, q);
    if (b.hair) for (let i = 0; i < 26; i++) { const t = i / 26, j = min(3, Math.floor(t * 4)), f = t * 4 - j, A = q[j], Z = q[j + 1], x = A[0] + (Z[0] - A[0]) * f, y = A[1] + (Z[1] - A[1]) * f, w = A[2] + (Z[2] - A[2]) * f, r = sin(i * 12.9898) * 43758.5453, rr = r - Math.floor(r);
      brush(g, [[x - 0.05, y - w * 0.2, 0.09], [x + 0.14 + rr * 0.14, y + w * (0.42 + rr * 0.26) * (1 - t * 0.5), 0.015]].map((p) => p), INK); }
    g.restore();
  }
  // sweat: a few drops, always in the same places
  if (s.sweat > 1) for (const [x, y, r] of [[-3.4, 4.7, 0.34], [2.2, 5.6, 0.3], [4.6, 3.3, 0.36], [-5.3, 1.9, 0.32], [5.7, -1.9, 0.3], [-5.6, -3.2, 0.34]]) { g.fillStyle = INK; g.beginPath(); g.moveTo(x, y + r * 3.1); g.quadraticCurveTo(x + r * 1.5, y + r * 0.6, x + r, y - r * 0.4); g.arc(x, y - r * 0.3, r * 1.04, 0, PI, true); g.quadraticCurveTo(x - r * 1.5, y + r * 0.6, x, y + r * 3.1); g.fill(); g.fillStyle = WHITE; g.beginPath(); g.ellipse(x - r * 0.12, y - r * 0.05, r * 0.62, r * 0.95, 0, 0, 7); g.fill(); }
  // the mouth: lips as one shape each, then the line between them (or the dark between them)
  const m = F.mouth, my = m.y, w = m.w * (1 - (s.purse ?? 0) * 0.3) * (1 + (s.stretch ?? 0) * 0.14), co = m.corner + (s.corner ?? 0), lc = m.dark ? '#7a0000' : WASH;
  if (m.lipU) { const u = m.lipU; poly(g, [[-w, my + co * 0.8], [-w * 0.6, my + u * 0.55], [-0.62, my + u], [-0.18, my + u * 0.92], [0, my + u * 0.78], [0.18, my + u * 0.92], [0.62, my + u], [w * 0.6, my + u * 0.55], [w, my + co * 0.8], [w * 0.4, my - 0.02], [-w * 0.4, my - 0.02]], lc); }
  if (m.lipL) { const l = m.lipL; brush(g, [[-w * 0.8, my - l * 0.32 - op * 0.55 + co * 0.4, 0.05], [-w * 0.42, my - l * 0.5 - op, l * 0.8], [0, my - l * 0.52 - op, l * 0.98], [w * 0.42, my - l * 0.5 - op, l * 0.8], [w * 0.8, my - l * 0.32 - op * 0.55 + co * 0.4, 0.05]], lc); }
  if (op > 0.12) {
    const N = 24, A = [], Z = [], gp = s.gape ?? 0, wo = w * (0.88 + 0.34 * gp); for (let i = 0; i <= N; i++) { const t = i / N * 2 - 1, f = gp ? max(0, 1 - abs(t) ** 2.8) ** 0.62 : sqrt(max(0, 1 - t * t)); A.push([t * wo, my + (0.08 + 0.42 * gp) * f + co * t * t]); Z.push([t * wo * (1 - 0.16 * gp), my - op * f * 1.02 + co * t * t]); }     // gape: not an O but a mouth pulled wide
    const all = [...A, ...Z.slice().reverse()]; poly(g, all, INK);
    if (s.teeth !== 0 && op > 0.3) { g.save(); g.beginPath(); all.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip(); g.fillStyle = GREY; if (gp) { g.fillStyle = WHITE; g.beginPath(); g.moveTo(-wo * 0.72, my + 0.6); g.lineTo(wo * 0.72, my + 0.6); g.lineTo(wo * 0.6, my - 0.02); g.quadraticCurveTo(0, my - 0.18, -wo * 0.6, my - 0.02); g.fill(); } else g.fillRect(-w * 0.6, my - 0.26, w * 1.2, 0.5); g.restore(); }
  } else {
    brush(g, [[-w - 0.1, my + co - 0.04, 0.03], [-w * 0.72, my + co * 0.55, m.line], [-w * 0.3, my + m.dip * 0.6, m.line * 0.9], [0, my - m.dip * 0.3, m.line * 1.25], [w * 0.3, my + m.dip * 0.6, m.line * 0.9], [w * 0.72, my + co * 0.55, m.line], [w + 0.1, my + co - 0.04, 0.03]]);
  }
  if (m.shade) brush(g, [[-w * 0.4, my - 1.32 - op, 0.02], [0, my - 1.46 - op, m.shade * 0.36], [w * 0.4, my - 1.32 - op, 0.02]]);
  // nostrils, and whatever else belongs to this one
  for (const sd of [-1, 1]) brush(g, [[sd * 0.3, F.nosY ?? -4.5, 0.03], [sd * 0.62, (F.nosY ?? -4.5) - 0.02, 0.24], [sd * 1.0, (F.nosY ?? -4.5) + 0.08, 0.04]]);
  for (const l of F.lines) { for (const sd of l.m === 0 ? [1] : [-1, 1]) brush(g, l.p.map(([x, y, wd]) => [x * sd, y, wd * (l.k ?? 1)]), l.c === 'w' ? WASH : l.c === 'p' ? WHITE : l.c === 'g' ? GREY : l.c === 'b' ? '#940000' : INK); }
  if (F.extra) F.extra(g, s, { brush, poly, INK, WHITE, GREY, WASH });
  g.setTransform(1, 0, 0, 1, 0, 0);
}
export const faceCanvas = (k = 80) => { const c = document.createElement('canvas'); c.width = Math.round((FBOX[2] - FBOX[0]) * k); c.height = Math.round((FBOX[3] - FBOX[1]) * k); return c; };
