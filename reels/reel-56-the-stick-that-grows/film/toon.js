// toon.js: reel 56's way of drawing people and props in 2D, for the trial's new look (brief, point 5): clean dark
// outlines, flat colour plus one soft shade, no white border, no grain. Every shape is a Path2D, painted once onto a
// canvas: its flat colour, then a soft crescent of its shade on the side away from the light (upper left), then its
// ink line. The film stands the canvases in the lit 3D sets as cards (as reel 55 did with its paper cut-outs).
// Everything here is drawn in code; no image goes in.

export const TAU = Math.PI * 2;
export const INK = '#2a1c18';                 // warm near-black: the outline of everything
export const LW = 7;                          // outline width on the canvas (a 1000 px figure seen ~500 px tall: ~3.5 px)

export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const P = (fn) => { const p = new Path2D(); fn(p); return p; };

// ------------------------------------------------------------------ shapes (Path2D)
export const ellP = (x, y, rx, ry, rot = 0) => P((p) => p.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU));
export const rrP = (x, y, w, h, r) => P((p) => p.roundRect(x, y, w, h, r));
export const polyP = (pts) => P((p) => { p.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) p.lineTo(q[0], q[1]); p.closePath(); });
// a smooth closed shape through the points (quadratic midpoints)
export const blobP = (pts) => P((p) => {
  const n = pts.length, m = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const s = m(n - 1); p.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const e = m(i); p.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); }
  p.closePath();
});
// an open smooth line through the points (for brows, mouths, folds)
export const curveP = (pts) => P((p) => {
  p.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 2) { p.lineTo(pts[1][0], pts[1][1]); return; }
  for (let i = 1; i < pts.length - 1; i++) {
    const e = i === pts.length - 2 ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    p.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]);
  }
});
// a limb: one smooth tapered shape from a (width wa) through b (wb) to c (wc), rounded at both ends
export const limbP = (a, b, c, wa, wb, wc) => {
  const n = 20, at = (u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]; };
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = at(u), q = at(Math.min(1, u + 0.01)), r0 = at(Math.max(0, u - 0.01));
    let dx = q[0] - r0[0], dy = q[1] - r0[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = (u < 0.5 ? wa + (wb - wa) * u * 2 : wb + (wc - wb) * (u - 0.5) * 2) / 2;
    L.push([p[0] - dy * w, p[1] + dx * w]); R.push([p[0] + dy * w, p[1] - dx * w]);
  }
  return P((p) => {
    p.moveTo(L[0][0], L[0][1]);
    for (const q of L.slice(1)) p.lineTo(q[0], q[1]);
    const e = at(1), ang1 = Math.atan2(R[n][1] - e[1], R[n][0] - e[0]);
    p.arc(e[0], e[1], wc / 2, ang1 + Math.PI, ang1, true);
    for (const q of R.slice().reverse()) p.lineTo(q[0], q[1]);
    const s = at(0), ang0 = Math.atan2(L[0][1] - s[1], L[0][0] - s[0]);
    p.arc(s[0], s[1], wa / 2, ang0 + Math.PI, ang0, true);
    p.closePath();
  });
};

// ------------------------------------------------------------------ painting
// fill, then the soft shade (the part of the shape left uncovered when the shape slides toward the light), then ink
export function paint(g, path, fill, o = {}) {
  g.save();
  g.fillStyle = fill; g.fill(path);
  if (o.shade) {
    g.save(); g.clip(path);
    const k = o.k ?? 14, [lx, ly] = o.light ?? [-0.75, -0.66];
    g.filter = `blur(${o.soft ?? 4}px)`;
    const inv = new Path2D(); inv.rect(-4000, -4000, 8000, 8000);
    inv.addPath(path, new DOMMatrix().translate(lx * k, ly * k));
    g.fillStyle = o.shade; g.fill(inv, 'evenodd');
    g.restore();
  }
  if (o.ink !== 0) { g.lineWidth = o.ink ?? LW; g.strokeStyle = o.inkCol ?? INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(path); }
  g.restore();
}
export function ink(g, path, w = LW, col = INK) { g.save(); g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(path); g.restore(); }
export function fillOnly(g, path, col) { g.save(); g.fillStyle = col; g.fill(path); g.restore(); }

// the whole figure's outer edge, a touch heavier than the inner lines (the reference's look): the figure's own alpha,
// grown by r in ink, drawn under it
export function silhouette(src, r = 3) {
  const w = src.width, h = src.height, s = cv(w, h), gs = s.getContext('2d');
  for (let k = 0; k < 24; k++) { const an = k / 24 * TAU; gs.drawImage(src, Math.cos(an) * r, Math.sin(an) * r); }
  gs.globalCompositeOperation = 'source-in'; gs.fillStyle = INK; gs.fillRect(0, 0, w, h);
  gs.globalCompositeOperation = 'source-over'; gs.drawImage(src, 0, 0);
  return s;
}
// draw a figure on its own canvas and give it the outer edge
export function figure(w, h, draw, r = 3) { const c = cv(w, h); draw(c.getContext('2d'), w, h); return silhouette(c, r); }
export function mirror(src) { const c = cv(src.width, src.height), g = c.getContext('2d'); g.translate(src.width, 0); g.scale(-1, 1); g.drawImage(src, 0, 0); return c; }

// ------------------------------------------------------------------ faces: big eyes and strong brows carry the feeling
// eye: centre, radii, where the pupil looks ([-1..1, -1..1]), how open (1 open, 0.5 lidded, 0 shut), pupil size
export function eye(g, x, y, rx, ry, o = {}) {
  const look = o.look ?? [0, 0], open = o.open ?? 1, pr = o.pupil ?? 0.52, skin = o.lid ?? '#c98d62';
  if (open <= 0.06) {                                              // shut: one curved lash line
    ink(g, curveP([[x - rx, y + ry * 0.1], [x, y + ry * (o.happy ? -0.55 : 0.5)], [x + rx, y + ry * 0.1]]), LW * 1.15);
    return;
  }
  const white = ellP(x, y, rx, ry);
  fillOnly(g, white, '#fffaf2');
  g.save(); g.clip(white);
  const px = x + look[0] * rx * 0.42, py = y + look[1] * ry * 0.4;
  fillOnly(g, ellP(px, py, rx * pr, ry * pr * 1.06), o.iris ?? '#2b1a14');
  fillOnly(g, ellP(px - rx * pr * 0.35, py - ry * pr * 0.42, rx * pr * 0.3, rx * pr * 0.3), 'rgba(255,255,255,0.92)');
  if (open < 1) {                                                  // the upper lid comes down (lidded, sleepy, smug)
    const top = y - ry + 2 * ry * (1 - open);
    fillOnly(g, P((p) => { p.rect(x - rx - 4, y - ry - 4, rx * 2 + 8, top - (y - ry) + 4); }), skin);
    ink(g, curveP([[x - rx, top + ry * 0.12], [x, top - ry * 0.08], [x + rx, top + ry * 0.12]]), LW * 1.1);
  }
  if (o.lower) fillOnly(g, P((p) => p.rect(x - rx - 4, y + ry * (1 - o.lower * 2), rx * 2 + 8, ry * 2)), skin);   // a squint from below
  g.restore();
  ink(g, white, LW * 0.95);
}
export const brow = (g, pts, w = 15, col = INK) => ink(g, curveP(pts), w, col);
export const tear = (g, x, y, s = 1) => paint(g, P((p) => { p.moveTo(x, y - 18 * s); p.quadraticCurveTo(x + 12 * s, y + 4 * s, x, y + 12 * s); p.quadraticCurveTo(x - 12 * s, y + 4 * s, x, y - 18 * s); }), '#a9dcf2', { ink: LW * 0.7 });
export const sweat = (g, x, y, s = 1) => paint(g, P((p) => { p.moveTo(x, y - 24 * s); p.quadraticCurveTo(x + 15 * s, y + 3 * s, x, y + 13 * s); p.quadraticCurveTo(x - 15 * s, y + 3 * s, x, y - 24 * s); }), '#bfe6f6', { ink: LW * 0.7 });

// ------------------------------------------------------------------ seeded random (pure: same seed, same drawing)
export function rng(seed) { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
