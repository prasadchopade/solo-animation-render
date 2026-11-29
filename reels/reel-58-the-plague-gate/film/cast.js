// cast.js: reel 58's people, drawn in code. Our own designs (HQ's brief, 29 Nov: "clean dark outlines, flat colour plus
// one soft shade, no white die-cut border, no grain; a big head, about a third of the height; a clear silhouette and a
// costume that says who they are; big eyes and strong eyebrows carry one feeling per face per line").
// Each figure is two drawings: a BODY (the costume and the pose, from the neck down) and a HEAD (face, hair and hat), so a
// face changes by swapping the head alone, a pose by swapping the body alone, and close-ups get a sharp head. The film
// stands both in the lit set as flat cards (film.js). Drawings are painted once; nothing inside a drawing animates.
// The light comes from the left: every shape is its flat colour, with its one soft shade on the right.
// Everyone here is invented: no real person, no real coat of arms (the city's arms, a white tower on blue, are ours).

const TAU = Math.PI * 2;
export const INK = '#2a2130';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ------------------------------------------------------------------ the toolkit: outlined shapes with one soft shade
// path(g) builds a path; fill() paints it flat, shades it on the side away from the light, and outlines it.
// o.shade: the shade colour (null for none); o.sx: where across the shape the shade begins (0 left .. 1 right);
// o.lw: the outline width (0 for none); o.dir: the shade's direction (radians; 0 = to the right, -PI/2 = up).
function fill(g, path, col, a = {}, b = {}) {
  // fill(g, path, col, opts) or fill(g, path, col, shade, opts): the shade may come as its own argument
  const o = (a === null || typeof a === 'string') ? { ...b, shade: a } : (a || {});
  const rule = o.rule || 'nonzero';
  g.save();
  g.beginPath(); path(g);
  if (!o.shade) { g.fillStyle = col; g.fill(rule); }
  else {
    // the one soft shade: a crescent on the side away from the light (lower right), following the shape's own edge. The
    // whole shape goes down in the shade colour, then the shape again in its own colour, shifted toward the light and
    // softened, covers all but that crescent. Its size follows the shape (o.sx: 0.4 thin .. 0.8 broad; default 0.6)
    g.clip(rule);
    g.fillStyle = o.shade; g.fill(rule);
    const b = o.box || [0, 0, g.canvas.width, g.canvas.height], size = Math.min(b[2] - b[0], b[3] - b[1]);
    const d = Math.max(4, size * 0.16 * ((o.sx ?? 0.6) / 0.6)), ang = (o.dir ?? 0.35) + Math.PI;
    g.translate(Math.cos(ang) * d, Math.sin(ang) * d);
    g.filter = `blur(${Math.max(1.5, d * 0.3).toFixed(1)}px)`;
    g.beginPath(); path(g); g.fillStyle = col; g.fill(rule);
  }
  g.restore();
  if ((o.lw ?? 1) > 0) { g.save(); g.beginPath(); path(g); g.lineWidth = o.lw ?? LW; g.strokeStyle = o.ink || INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); g.restore(); }
}
let LW = 7;                                                   // the outline width of the drawing being painted (set per canvas)
// a smooth closed shape through points (quadratic midpoints): bodies, hair, cloaks
const blobP = (pts) => (g) => {
  const n = pts.length, m = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const s = m(n - 1); g.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(i); g.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); } g.closePath();
};
const polyP = (pts) => (g) => { g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); };
const ellP = (x, y, rx, ry, rot = 0) => (g) => { g.ellipse(x, y, rx, ry, rot, 0, TAU); };
const rrP = (x, y, w, h, r) => (g) => { g.roundRect(x, y, w, h, r); };
const bbox = (pts, pad = 0) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a - pad, b - pad, c + pad, d + pad]; };
const blob = (g, pts, col, shade, o = {}) => fill(g, blobP(pts), col, { shade, box: bbox(pts), ...o });
const poly = (g, pts, col, shade, o = {}) => fill(g, polyP(pts), col, { shade, box: bbox(pts), ...o });
const ell = (g, x, y, rx, ry, col, shade, o = {}) => fill(g, ellP(x, y, rx, ry, o.rot || 0), col, { shade, box: [x - rx, y - ry, x + rx, y + ry], ...o });
const rr = (g, x, y, w, h, r, col, shade, o = {}) => fill(g, rrP(x, y, w, h, r), col, { shade, box: [x, y, x + w, y + h], ...o });
// a stroke (seams, creases, mouths, brows drawn as lines)
function line(g, pts, w, col = INK, cap = 'round') {
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) { if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.lineTo(p[0], p[1]); }
  g.stroke(); g.restore();
}
// a limb: one tapered shape from a start through a bend to an end (no sausage segments); outlined, shaded along its length
function limb(g, a, b, c, w0, w1, w2, col, shade) {
  const at = (u) => { const k = 1 - u; return [k * k * a[0] + 2 * k * u * b[0] + u * u * c[0], k * k * a[1] + 2 * k * u * b[1] + u * u * c[1]]; };
  const L = [], R = [], n = 20;
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = at(u), q = at(Math.min(1, u + 0.01)), r0 = at(Math.max(0, u - 0.01));
    let dx = q[0] - r0[0], dy = q[1] - r0[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const r = (u < 0.5 ? w0 + (w1 - w0) * u * 2 : w1 + (w2 - w1) * (u - 0.5) * 2) / 2;
    L.push([p[0] - dy * r, p[1] + dx * r]); R.push([p[0] + dy * r, p[1] - dx * r]);
  }
  const pts = [...L, ...R.reverse()], box = bbox(pts, Math.max(w0, w2) / 2);
  // three parts (the tapered body and a round cap at each end), outlined as one: every part's outline is stroked wide
  // first, then every part is filled over it, so only the outer edge of the union keeps its line
  const parts = [(p) => { p.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) p.lineTo(q[0], q[1]); p.closePath(); },
    ellP(a[0], a[1], w0 / 2, w0 / 2), ellP(c[0], c[1], w2 / 2, w2 / 2)];
  g.save(); g.lineWidth = LW * 2; g.strokeStyle = INK; g.lineJoin = 'round';
  for (const p of parts) { g.beginPath(); p(g); g.stroke(); }
  g.restore();
  for (const p of parts) fill(g, p, col, { shade, box, sx: 0.6, lw: 0 });
}

// ------------------------------------------------------------------ faces
// eyes: big whites, a coloured iris, a dark pupil and one catchlight; lids cut them for moods. e = { x, y, r (radius),
// look: [-1..1, -1..1], lid: 0 open .. 1 shut (upper), low: lower lid raise (squint/smile), iris colour, pupil size }
function eye(g, x, y, r, o = {}) {
  const look = o.look || [0, 0], lid = o.lid ?? 0, low = o.low ?? 0, rx = r * (o.wide ?? 0.86), ry = r;
  const shape = ellP(x, y, rx, ry);
  g.save(); g.beginPath(); shape(g); g.fillStyle = '#fffdf6'; g.fill(); g.clip();
  const ix = x + look[0] * rx * 0.42, iy = y + look[1] * ry * 0.38, ir = r * (o.iris ?? 0.56);
  g.fillStyle = o.irisCol || '#5b3a22'; g.beginPath(); g.ellipse(ix, iy, ir * 0.92, ir, 0, 0, TAU); g.fill();
  g.fillStyle = '#1b1420'; g.beginPath(); g.ellipse(ix, iy, ir * (o.pupil ?? 0.55) * 0.92, ir * (o.pupil ?? 0.55), 0, 0, TAU); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ix - ir * 0.36, iy - ir * 0.4, ir * 0.26, ir * 0.26, 0, 0, TAU); g.fill();
  // the lids: skin-coloured bands that close from above and below, with an ink line on their edge
  if (lid > 0) { g.fillStyle = o.skin; g.fillRect(x - rx - 4, y - ry - 4, rx * 2 + 8, (ry * 2 + 4) * lid); }
  if (low > 0) { g.fillStyle = o.skin; g.fillRect(x - rx - 4, y + ry - (ry * 2) * low, rx * 2 + 8, ry * 2 * low + 4); }
  g.restore();
  g.save(); g.lineWidth = LW * 0.9; g.strokeStyle = INK; g.beginPath(); shape(g); g.stroke(); g.restore();
  if (lid > 0.02) line(g, [[x - rx * 1.02, y - ry + ry * 2 * lid], [x + rx * 1.02, y - ry + ry * 2 * lid]], LW * 1.1);
  if (low > 0.02) line(g, [[x - rx * 0.95, y + ry - ry * 2 * low], [x, y + ry - ry * 2 * low - r * 0.12, x + rx * 0.95, y + ry - ry * 2 * low]], LW * 0.9);
}
// a brow: a thick tapered stroke from (x0,y0) to (x1,y1), bowed by b (negative = arched up)
function brow(g, x0, y0, x1, y1, w, col, b = -0.15) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0), ny = x1 - x0, cx = mx + nx * b, cy = my + ny * b;
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ox = (-(y1 - y0) / L) * w / 2, oy = ((x1 - x0) / L) * w / 2;
  fill(g, (p) => { p.moveTo(x0 - ox * 0.5, y0 - oy * 0.5); p.quadraticCurveTo(cx - ox, cy - oy, x1, y1); p.quadraticCurveTo(cx + ox, cy + oy, x0 + ox * 0.5, y0 + oy * 0.5); p.closePath(); }, col, { lw: LW * 0.6, ink: col });
}

// ------------------------------------------------------------------ canvases
// Body canvases are BW x BH; head canvases HW x HW. Sizes in metres for the film: a figure ~1.75 m tall, head ~0.6 m.
export const BW = 900, BH = 1500, HW = 640, BODY_DY = 300;   // bodies are drawn 300 px down their canvas: room above for spears and staffs
// a drawing: { c: canvas, ax: anchor x (0..1, the figure's centre line), ay: anchor y (0..1, the feet for a body, the neck
// for a head) }. The neck point on each body is NECK (canvas px), where the head's own neck anchor goes.
const NECK = [450, 300];
function canvasFor(w, h, lw, draw, dy = 0) { const c = cv(w, h), g = c.getContext('2d'); LW = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.translate(0, dy); draw(g, w, h); return c; }
// a body: drawn in the same coordinates as before (neck at NECK, feet at y 1150), shifted BODY_DY down its taller canvas
const bodyCanvas = (draw) => canvasFor(BW, BH, 8, draw, BODY_DY);

// skin tones and hair (each figure its own)
const SK = {
  guard: ['#c98f5e', '#a8714a'], beggar: ['#e3b18c', '#c48e6c'], pilgrim: ['#a8714c', '#8a5a3a'], merchant: ['#f0bb98', '#d6977a'],
  mother: ['#dba57c', '#bd8862'], soldier: ['#7a4b30', '#5f3823'], tailor: ['#e4ab84', '#c58c67'], baby: ['#efc3a0', '#d8a582'],
};

// ================================================================== the GUARD (you)
// A young city guard: a kettle hat (an iron dome with a wide brim), dark curls, thick brows; a mustard quilted coat under
// a blue tabard with the city's white tower; red hose, brown boots; a spear. Faces: 'wary', 'stern', 'shock' (the peak),
// 'sorry', 'resolve'. Poses: 'stand' (spear upright), 'point' (sending someone back), 'bar' (spear across the way), 'back'.
export function guardHead(face = 'wary') {
  return { c: canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.guard, hair = '#35221a', hx = 320, hy = 370, back = face === 'back';
    // ears, then the face: a soft rounded square, a strong jaw (from behind: the same shape in his hair, and his neck)
    ell(g, hx - 168, hy + 20, 34, 46, s, sd, { sx: 0.4 }); ell(g, hx + 168, hy + 20, 34, 46, s, sd, { sx: 0.3 });
    if (back) rr(g, hx - 70, hy + 120, 140, 110, 30, s, sd);
    blob(g, [[hx - 165, hy - 120], [hx + 165, hy - 120], [hx + 175, hy + 60], [hx + 120, hy + 190], [hx - 120, hy + 190], [hx - 175, hy + 60]], back ? hair : s, back ? '#241610' : sd, { sx: 0.72 });
    // curls under the brim
    for (const [x, y, r] of [[-150, -70, 40], [-110, -100, 42], [150, -70, 40], [112, -100, 42], [-168, -20, 30], [168, -20, 30]]) ell(g, hx + x, hy + y, r, r * 0.9, hair, '#241610', { sx: 0.6 });
    // the kettle hat: brim, then dome, a rivet band
    blob(g, [[hx - 250, hy - 108], [hx, hy - 150], [hx + 250, hy - 108], [hx + 236, hy - 78], [hx, hy - 104], [hx - 236, hy - 78]], '#aeb8c2', '#7e8995', { sx: 0.62 });
    blob(g, [[hx - 170, hy - 120], [hx - 150, hy - 250], [hx, hy - 300], [hx + 150, hy - 250], [hx + 170, hy - 120], [hx, hy - 135]], '#bcc6cf', '#8a96a2', { sx: 0.62 });
    line(g, [[hx - 165, hy - 150], [hx, hy - 168, hx + 165, hy - 150]], 7, '#6f7a86');
    for (const x of [-120, -60, 0, 60, 120]) ell(g, hx + x, hy - 152 - (x === 0 ? 12 : Math.abs(x) < 100 ? 9 : 3), 7, 7, '#e8eef3', null, { lw: 3 });
    ell(g, hx - 70, hy - 236, 30, 14, 'rgba(255,255,255,0.55)', null, { lw: 0, rot: -0.5 });          // the dome's gleam
    if (back) { for (const [x, y] of [[-90, 60], [-20, 90], [60, 70], [110, 20], [-120, 0], [0, 20]]) line(g, [[hx + x, hy + y], [hx + x + 26, hy + y + 30, hx + x + 4, hy + y + 52]], 6, '#241610'); return; }
    // the face
    const E = (o) => { eye(g, hx - 72, hy + 12, 57, { skin: s, irisCol: '#6b4423', ...o }); eye(g, hx + 72, hy + 12, 57, { skin: s, irisCol: '#6b4423', ...o }); };
    const B = (l, r, b = -0.12) => { brow(g, hx - 128, hy - 50 + l[0], hx - 30, hy - 50 + l[1], 32, hair, b); brow(g, hx + 30, hy - 50 + r[1], hx + 128, hy - 50 + r[0], 32, hair, -b); };
    line(g, [[hx - 2, hy + 58], [hx + 26, hy + 96, hx - 6, hy + 102]], 7);                              // the nose
    if (face === 'wary') {                                                                               // one brow up: sizing them up
      E({ look: [0.25, 0.05], lid: 0.3 }); B([10, 22], [-18, -4], -0.1);
      line(g, [[hx - 34, hy + 140], [hx + 10, hy + 136, hx + 40, hy + 128]], 8);
    } else if (face === 'stern') {                                                                       // decided: brows down hard
      E({ look: [0.1, 0.1], lid: 0.38 }); B([-6, 26], [-6, 26], 0.05);
      line(g, [[hx - 40, hy + 140], [hx + 40, hy + 140]], 9);
    } else if (face === 'shock') {                                                                       // the peak: eyes wide, tiny pupils, brows up, jaw dropped
      E({ look: [0, 0], iris: 0.42, pupil: 0.5, wide: 0.94 }); B([-40, -30], [-40, -30], -0.2);
      ell(g, hx, hy + 150, 30, 38, '#5a1f24', null, {}); ell(g, hx, hy + 166, 18, 12, '#d76a6e', null, { lw: 0 });
    } else if (face === 'sorry') {                                                                       // brows up in the middle: it was the wrong pick
      E({ look: [0, 0.35], lid: 0.32 }); B([16, -14], [16, -14], 0.12);
      line(g, [[hx - 34, hy + 146], [hx, hy + 132, hx + 34, hy + 146]], 8);
    } else {                                                                                             // 'resolve': calm, a firm small smile
      E({ look: [0, 0.05], lid: 0.22 }); B([0, 10], [0, 10], -0.05);
      line(g, [[hx - 40, hy + 134], [hx, hy + 152, hx + 40, hy + 134]], 8);
    }
  }), ax: 0.5, ay: 0.87 };
}
export function guardBody(pose = 'stand') {
  return { c: bodyCanvas((g) => {
    const coat = '#d9a233', coatD = '#b17f22', tab = '#2f5fae', tabD = '#244a8a', hose = '#8e2f2f', hoseD = '#6e2222', boot = '#6b4226', bootD = '#4f2f1a', [s, sd] = SK.guard;
    const spear = (x0, y0, x1, y1) => {
      line(g, [[x0, y0], [x1, y1]], 30, INK); line(g, [[x0, y0], [x1, y1]], 18, '#9a6a3c');
      const a = Math.atan2(y1 - y0, x1 - x0), ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
      poly(g, [[x1, y1], [x1 + ux * 40 + nx * 34, y1 + uy * 40 + ny * 34], [x1 + ux * 150, y1 + uy * 150], [x1 + ux * 40 - nx * 34, y1 + uy * 40 - ny * 34]], '#c7d0d8', '#8f9aa6', { sx: 0.5 });
    };
    if (pose === 'back') {                                                                               // seen from behind: for over-the-shoulder shots
      spear(690, 1150, 690, -125);
      limb(g, [380, 860], [370, 1000], [372, 1120], 120, 104, 96, hose, hoseD); limb(g, [520, 860], [530, 1000], [528, 1120], 120, 104, 96, hose, hoseD);
      rr(g, 300, 1100, 150, 70, 30, boot, bootD); rr(g, 452, 1100, 150, 70, 30, boot, bootD);
      blob(g, [[300, 330], [450, 300], [600, 330], [640, 520], [620, 900], [280, 900], [260, 520]], coat, coatD, { sx: 0.7 });
      blob(g, [[330, 330], [450, 316], [570, 330], [590, 560], [570, 880], [330, 880], [310, 560]], tab, tabD, { sx: 0.7 });
      limb(g, [300, 360], [250, 600], [270, 800], 110, 92, 80, coat, coatD); limb(g, [600, 360], [660, 560], [690, 640], 110, 92, 80, coat, coatD);
      ell(g, 690, 640, 46, 42, s, sd); ell(g, 270, 800, 44, 40, s, sd);
      return;
    }
    // legs and boots
    const lx = pose === 'bar' ? [360, 540] : [380, 520];
    limb(g, [lx[0] + 20, 860], [lx[0] - 6, 1000], [lx[0], 1110], 120, 104, 96, hose, hoseD);
    limb(g, [lx[1] - 20, 860], [lx[1] + 6, 1000], [lx[1], 1110], 120, 104, 96, hose, hoseD);
    rr(g, lx[0] - 90, 1090, 160, 76, 34, boot, bootD); rr(g, lx[1] - 70, 1090, 160, 76, 34, boot, bootD);
    // the quilted coat (gambeson) and the tabard over it
    blob(g, [[290, 340], [450, 300], [610, 340], [650, 560], [640, 900], [260, 900], [250, 560]], coat, coatD, { sx: 0.66 });
    for (const x of [300, 330, 570, 600]) line(g, [[x, 600], [x, 880]], 5, coatD);
    blob(g, [[340, 320], [450, 350], [560, 320], [580, 560], [570, 890], [330, 890], [320, 560]], tab, tabD, { sx: 0.66 });
    // the city's arms: a white tower on blue
    poly(g, [[410, 520], [410, 660], [490, 660], [490, 520], [478, 520], [478, 540], [462, 540], [462, 520], [438, 520], [438, 540], [422, 540], [422, 520]], '#f4efe2', '#d8d0c0', { lw: 5 });
    rr(g, 440, 610, 20, 50, 10, '#244a8a', null, { lw: 4 });
    rr(g, 300, 760, 300, 40, 12, '#5a3a22', '#43291a', { lw: 6 }); rr(g, 430, 754, 44, 52, 8, '#d9b040', '#b08a28', { lw: 5 });  // the belt
    ell(g, 450, 316, 70, 36, sd, null, { lw: 6 });                                                       // the neck's base
    // arms and the spear, by pose
    if (pose === 'stand' || pose === 'standlow') {
      spear(690, 1150, 690, pose === 'standlow' ? 330 : -125);         // standlow: the spear grounded lower, for his close-up (its tip stays under the top safe line)
      limb(g, [300, 370], [240, 600], [280, 800], 112, 94, 82, coat, coatD); ell(g, 284, 804, 46, 42, s, sd);
      limb(g, [600, 370], [690, 520], [690, 620], 112, 94, 82, coat, coatD); ell(g, 690, 630, 48, 44, s, sd);
    } else if (pose === 'point') {                                                                       // one arm out, sending someone back
      spear(250, 1150, 250, -125);
      limb(g, [300, 370], [250, 520], [250, 620], 112, 94, 82, coat, coatD); ell(g, 250, 630, 48, 44, s, sd);
      limb(g, [600, 370], [720, 420], [850, 380], 112, 94, 82, coat, coatD);
      blob(g, [[850, 352], [890, 350], [896, 372], [860, 400], [836, 396]], s, sd); rr(g, 860, 356, 64, 22, 11, s, sd, { lw: 6 }); // the pointing finger
    } else if (pose === 'hammer') {                                                                      // a hammer up, nailing the notice to the gate
      spear(250, 1150, 250, -125);
      limb(g, [300, 370], [250, 520], [250, 620], 112, 94, 82, coat, coatD); ell(g, 250, 630, 48, 44, s, sd);
      limb(g, [600, 370], [740, 300], [720, 120], 112, 94, 82, coat, coatD); ell(g, 720, 110, 48, 44, s, sd);
      line(g, [[720, 120], [790, -40]], 26, INK); line(g, [[720, 120], [790, -40]], 14, '#9a6a3c');
      rr(g, 740, -90, 120, 60, 10, '#5e646b', '#454a50', { rot: 0 });
    } else if (pose === 'bar') {                                                                         // the spear held across: no one passes
      spear(60, 640, 830, 600);
      limb(g, [300, 370], [220, 520], [250, 630], 112, 94, 82, coat, coatD); ell(g, 252, 632, 48, 44, s, sd);
      limb(g, [600, 370], [690, 500], [650, 612], 112, 94, 82, coat, coatD); ell(g, 650, 614, 48, 44, s, sd);
    }
  }), ax: 0.5, ay: 1.0, neck: NECK };
}

// ================================================================== the five travellers
// 1 THE BEGGAR: old and thin, a grey fringe and stubble, a red nose (a cold), a patched brown hooded cloak, bare feet, a
// wooden bowl. Faces: 'cough' (the pick), 'sad' (sent back), 'snug' (by his fire: only a cold). Poses: 'cough', 'walk', 'sit'.
export function beggarHead(face = 'cough') {
  return { c: canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.beggar, grey = '#c9c6c2', greyD = '#a19d98', hx = 320, hy = 360, hood = '#8a6a48', hoodD = '#6c5136';
    // the hood behind, the long thin face, the fringe
    blob(g, [[hx - 205, hy + 170], [hx - 225, hy - 70], [hx - 150, hy - 215], [hx - 30, hy - 310], [hx + 110, hy - 240], [hx + 225, hy - 70], [hx + 205, hy + 170], [hx, hy + 215]], hood, hoodD, { sx: 0.66 });   // the hood, peaked
    blob(g, [[hx - 140, hy - 140], [hx + 140, hy - 140], [hx + 150, hy + 40], [hx + 70, hy + 230], [hx - 70, hy + 230], [hx - 150, hy + 40]], s, sd, { sx: 0.72 });
    blob(g, [[hx - 150, hy - 20], [hx - 160, hy - 120], [hx - 110, hy - 100], [hx - 120, hy - 30]], grey, greyD);
    blob(g, [[hx + 150, hy - 20], [hx + 160, hy - 120], [hx + 110, hy - 100], [hx + 120, hy - 30]], grey, greyD);
    // stubble: grey dots on the jaw
    for (let i = 0; i < 46; i++) { const a = Math.PI * (0.12 + 0.76 * (i / 46)), r = 120 + (i % 3) * 14; ell(g, hx + Math.cos(a) * r * 0.75, hy + 70 + Math.sin(a) * r * 0.9, 3.2, 3.2, '#8f8a86', null, { lw: 0 }); }
    ell(g, hx, hy + 70, 30, 26, '#e0645c', '#c24c46', { sx: 0.6 });                                    // the red nose: a cold
    const E = (o) => { eye(g, hx - 62, hy - 10, 48, { skin: s, irisCol: '#5b6d7a', ...o }); eye(g, hx + 62, hy - 10, 48, { skin: s, irisCol: '#5b6d7a', ...o }); };
    const B = (l, r, b = -0.1) => { brow(g, hx - 112, hy - 66 + l[0], hx - 26, hy - 66 + l[1], 25, grey, b); brow(g, hx + 26, hy - 66 + r[1], hx + 112, hy - 66 + r[0], 25, grey, -b); };
    if (face === 'cough') {                                                                              // eyes squeezed shut, cheeks puffed
      line(g, [[hx - 96, hy - 14], [hx - 60, hy + 2], [hx - 28, hy - 14]], 9); line(g, [[hx + 28, hy - 14], [hx + 60, hy + 2], [hx + 96, hy - 14]], 9);
      B([-6, 14], [-6, 14], 0.1);
      ell(g, hx, hy + 150, 34, 26, '#5a1f24');
      for (const [x, y, r] of [[-150, 130, 16], [-178, 104, 11], [-196, 76, 7]]) ell(g, hx + x, hy + y, r, r, 'rgba(255,255,255,0.85)', null, { lw: 4 });   // the cough's puffs
    } else if (face === 'sneeze') {                                                                     // eyes squeezed, a rag at his red nose: only a cold
      line(g, [[hx - 96, hy - 20], [hx - 60, hy - 4], [hx - 28, hy - 20]], 9); line(g, [[hx + 28, hy - 20], [hx + 60, hy - 4], [hx + 96, hy - 20]], 9);
      B([-14, 10], [-14, 10], 0.14);
      for (const k of [-1, 1]) line(g, [[hx + k * 20, hy + 30], [hx + k * 34, hy + 18]], 5);              // a wrinkled nose
      blob(g, [[hx - 70, hy + 60], [hx + 60, hy + 40], [hx + 110, hy + 110], [hx + 40, hy + 170], [hx - 80, hy + 150]], '#e8e1cf', '#c9c0a8', { sx: 0.5 });   // the rag
      ell(g, hx + 96, hy + 150, 46, 40, s, sd); line(g, [[hx + 78, hy + 130], [hx + 112, hy + 124]], 5);   // his hand holding it
      for (const [x, y, r] of [[150, -40, 9], [176, -70, 7], [198, -96, 5]]) ell(g, hx + x, hy + y, r, r, 'rgba(255,255,255,0.9)', null, { lw: 4 });   // the sneeze
    } else if (face === 'sad') {
      E({ look: [-0.2, 0.5], lid: 0.42 }); B([22, -8], [22, -8], 0.12);
      line(g, [[hx - 32, hy + 158], [hx, hy + 142, hx + 32, hy + 158]], 8);
    } else {                                                                                             // 'snug': warm by the fire, eyes half shut, a little smile
      E({ look: [0.1, 0.2], lid: 0.55 }); B([6, 0], [6, 0], -0.1);
      line(g, [[hx - 30, hy + 146], [hx, hy + 162, hx + 30, hy + 146]], 8);
    }
  }), ax: 0.5, ay: 0.9 };
}
export function beggarBody(pose = 'cough') {
  return { c: bodyCanvas((g) => {
    const cl = '#8a6a48', clD = '#6c5136', patch = '#a88a62', [s, sd] = SK.beggar;
    const cloak = (pts) => { blob(g, pts, cl, clD, { sx: 0.66 }); };
    if (pose === 'rag') {                                                                                // his arm up to his face (the hand and rag are on the head)
      limb(g, [400, 900], [390, 1010], [392, 1110], 70, 60, 56, s, sd); limb(g, [500, 900], [512, 1010], [510, 1110], 70, 60, 56, s, sd);
      ell(g, 372, 1124, 54, 28, s, sd); ell(g, 530, 1124, 54, 28, s, sd);
      cloak([[300, 340], [450, 300], [600, 340], [660, 640], [690, 940], [640, 910], [600, 960], [540, 920], [470, 970], [410, 920], [340, 970], [280, 920], [220, 950], [250, 640]]);
      rr(g, 300, 560, 110, 90, 20, patch, clD, { lw: 5 }); line(g, [[310, 570], [400, 640]], 3, '#5a4330'); line(g, [[400, 570], [310, 640]], 3, '#5a4330');
      ell(g, 450, 316, 64, 30, sd, null, { lw: 6 });
      limb(g, [330, 380], [300, 560], [400, 640], 92, 78, 68, cl, clD); ell(g, 404, 646, 44, 40, s, sd);
      limb(g, [590, 380], [700, 420], [560, 300], 92, 78, 68, cl, clD);
      return;
    }
    if (pose === 'sit') {                                                                                // sitting by a fire, hugging his knees
      cloak([[300, 340], [450, 300], [600, 340], [700, 760], [720, 1120], [180, 1120], [200, 760]]);
      rr(g, 380, 560, 120, 80, 24, patch, clD, { lw: 5 }); line(g, [[390, 570], [490, 630]], 3, '#5a4330');
      ell(g, 330, 1110, 64, 36, s, sd); ell(g, 570, 1110, 64, 36, s, sd);
      limb(g, [320, 420], [360, 700], [460, 820], 100, 84, 72, cl, clD); limb(g, [580, 420], [560, 700], [470, 820], 100, 84, 72, cl, clD);
      ell(g, 452, 828, 44, 38, s, sd); ell(g, 488, 822, 44, 38, s, sd);
      return;
    }
    const lean = pose === 'cough' ? 30 : 0;
    // thin legs, bare feet
    limb(g, [400, 900], [390, 1010], [392, 1110], 70, 60, 56, s, sd); limb(g, [500, 900], [512, 1010], [510, 1110], 70, 60, 56, s, sd);
    ell(g, 372, 1124, 54, 28, s, sd); ell(g, 530, 1124, 54, 28, s, sd);
    // the cloak: ragged hem
    cloak([[300 + lean, 340], [450 + lean, 300], [600 + lean, 340], [660, 640], [690, 940], [640, 910], [600, 960], [540, 920], [470, 970], [410, 920], [340, 970], [280, 920], [220, 950], [250, 640]]);
    rr(g, 300, 560, 110, 90, 20, patch, clD, { lw: 5 }); line(g, [[310, 570], [400, 640]], 3, '#5a4330'); line(g, [[400, 570], [310, 640]], 3, '#5a4330');
    rr(g, 520, 720, 96, 76, 20, '#7a6a52', clD, { lw: 5 });
    line(g, [[450 + lean, 360], [450, 900]], 5, clD);
    ell(g, 450 + lean, 316, 64, 30, sd, null, { lw: 6 });
    if (pose === 'cough') {                                                                              // a fist up at his mouth (the head sits over it), the bowl in the other hand
      limb(g, [330 + lean, 380], [300, 560], [400, 420], 92, 78, 68, cl, clD); ell(g, 410, 410, 46, 42, s, sd);
      limb(g, [590 + lean, 380], [660, 560], [640, 680], 92, 78, 68, cl, clD);
      ell(g, 640, 700, 86, 34, '#a47448', '#7f5634'); ell(g, 640, 690, 70, 18, '#5e3d22', null, { lw: 4 });   // the bowl
    } else {                                                                                             // 'walk': head down, bowl to his chest
      limb(g, [320, 380], [300, 560], [400, 600], 92, 78, 68, cl, clD); limb(g, [580, 380], [610, 560], [500, 600], 92, 78, 68, cl, clD);
      ell(g, 450, 610, 86, 34, '#a47448', '#7f5634'); ell(g, 450, 600, 70, 18, '#5e3d22', null, { lw: 4 });
    }
  }), ax: 0.5, ay: 1.0, neck: NECK };
}

// 2 THE PILGRIM: a woman with a wide felt hat and a scallop shell on it, a grey-blue cloak, a staff with a gourd; flushed
// and sweating with fever. Faces: 'fever' (the pick), 'tired', 'calm'. Pose: 'stand'.
export function pilgrimHead(face = 'fever') {
  return { c: canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.pilgrim, hair = '#2a1a14', hx = 320, hy = 380, felt = '#4f6b4a', feltD = '#3c5238';
    blob(g, [[hx - 150, hy - 60], [hx - 170, hy + 140], [hx - 110, hy + 200], [hx + 110, hy + 200], [hx + 170, hy + 140], [hx + 150, hy - 60]], hair, '#1c110c');   // hair down her back
    blob(g, [[hx - 140, hy - 110], [hx + 140, hy - 110], [hx + 150, hy + 60], [hx + 80, hy + 200], [hx - 80, hy + 200], [hx - 150, hy + 60]], s, sd, { sx: 0.72 });
    const off = face === 'hatoff';
    if (off) {
      // the sunburn: red below the hat's line, a pale band where the brim shaded her forehead; her hair on top
      g.save(); g.beginPath(); blobP([[hx - 140, hy - 110], [hx + 140, hy - 110], [hx + 150, hy + 60], [hx + 80, hy + 200], [hx - 80, hy + 200], [hx - 150, hy + 60]])(g); g.clip();
      g.fillStyle = 'rgba(214,74,52,0.55)'; g.fillRect(hx - 160, hy - 40, 320, 260);
      g.fillStyle = '#c9946a'; g.fillRect(hx - 160, hy - 130, 320, 90);
      line(g, [[hx - 150, hy - 40], [hx + 150, hy - 40]], 4, 'rgba(120,40,30,0.5)');
      g.restore();
      blob(g, [[hx - 150, hy - 60], [hx - 120, hy - 170], [hx, hy - 200], [hx + 120, hy - 170], [hx + 150, hy - 60], [hx + 60, hy - 120], [hx - 60, hy - 120]], hair, '#1c110c');
      // the hat, lifted high in her hand
      g.save(); g.translate(hx + 60, hy - 250); g.rotate(-0.25);
      blob(g, [[-200, 20], [0, -30], [200, 20], [186, 50], [0, 14], [-186, 50]], felt, feltD, { sx: 0.62 });
      blob(g, [[-110, 0], [-96, -100], [0, -126], [96, -100], [110, 0], [0, -14]], felt, feltD, { sx: 0.62 });
      g.restore();
      ell(g, hx + 200, hy - 210, 34, 30, s, sd);
    } else {
    // the fever: big flushed cheeks, a sweat drop
    ell(g, hx - 92, hy + 70, 44, 30, 'rgba(226,72,72,0.55)', null, { lw: 0 }); ell(g, hx + 92, hy + 70, 44, 30, 'rgba(226,72,72,0.55)', null, { lw: 0 });
    // the wide hat, brim turned up at the front, the scallop shell
    blob(g, [[hx - 290, hy - 70], [hx, hy - 130], [hx + 290, hy - 70], [hx + 270, hy - 30], [hx, hy - 76], [hx - 270, hy - 30]], felt, feltD, { sx: 0.62 });
    blob(g, [[hx - 150, hy - 96], [hx - 130, hy - 230], [hx, hy - 268], [hx + 130, hy - 230], [hx + 150, hy - 96], [hx, hy - 116]], felt, feltD, { sx: 0.62 });
    }
    const shell = (x, y, r) => { fill(g, (p) => { p.moveTo(x, y + r * 0.7); p.lineTo(x - r, y - r * 0.2); p.quadraticCurveTo(x, y - r * 1.35, x + r, y - r * 0.2); p.closePath(); }, '#f3e7d0', '#d9c6a4', { box: [x - r, y - r, x + r, y + r] });
      for (const k of [-0.6, -0.2, 0.2, 0.6]) line(g, [[x, y + r * 0.6], [x + k * r, y - r * 0.55]], 4, '#b59b74'); };
    if (!off) shell(hx, hy - 150, 46);
    const E = (o) => { eye(g, hx - 64, hy + 10, 50, { skin: s, irisCol: '#3d2a1c', ...o }); eye(g, hx + 64, hy + 10, 50, { skin: s, irisCol: '#3d2a1c', ...o }); };
    const B = (l, r, b = -0.12) => { brow(g, hx - 112, hy - 44 + l[0], hx - 26, hy - 44 + l[1], 25, hair, b); brow(g, hx + 26, hy - 44 + r[1], hx + 112, hy - 44 + r[0], 25, hair, -b); };
    line(g, [[hx - 8, hy + 50], [hx + 12, hy + 84, hx - 6, hy + 92]], 6);
    if (face === 'fever') {                                                                              // heavy lids, worried brows, a sweat drop
      E({ look: [0, 0.2], lid: 0.48 }); B([18, -10], [18, -10], 0.12);
      line(g, [[hx - 28, hy + 140], [hx, hy + 130, hx + 28, hy + 142]], 8);
      fill(g, (p) => { p.moveTo(hx + 150, hy - 50); p.quadraticCurveTo(hx + 178, hy + 2, hx + 150, hy + 14); p.quadraticCurveTo(hx + 122, hy + 2, hx + 150, hy - 50); p.closePath(); }, '#bfe6f6', null, { lw: 5 });
    } else if (off) {                                                                                    // a sheepish grin: only the sun
      E({ look: [0.2, -0.1], lid: 0.2 }); B([-6, -10], [-6, -10], -0.16);
      fill(g, (p) => { p.moveTo(hx - 40, hy + 124); p.quadraticCurveTo(hx, hy + 168, hx + 40, hy + 124); p.closePath(); }, '#5a1f24', null, {});
      ell(g, hx, hy + 132, 22, 7, '#fffaf0', null, { lw: 0 });
    } else if (face === 'tired') {
      E({ look: [0, 0.3], lid: 0.55 }); B([10, 0], [10, 0], 0.05);
      line(g, [[hx - 26, hy + 140], [hx + 26, hy + 140]], 8);
    } else {
      E({ look: [0, 0.1], lid: 0.3 }); B([0, 4], [0, 4], -0.1);
      line(g, [[hx - 30, hy + 134], [hx, hy + 150, hx + 30, hy + 134]], 8);
    }
  }), ax: 0.5, ay: 0.86 };
}
export function pilgrimBody(pose = 'stand') {
  return { c: bodyCanvas((g) => {
    const cl = '#6d7fa3', clD = '#55658a', [s, sd] = SK.pilgrim;
    line(g, [[700, 1160], [700, -60]], 30, INK); line(g, [[700, 1160], [700, -60]], 18, '#8a6238');   // the staff
    ell(g, 708, 300, 40, 56, '#d9a253', '#b07f34'); ell(g, 708, 236, 20, 18, '#d9a253', '#b07f34');   // the gourd
    rr(g, 340, 1080, 110, 70, 28, '#5a3d25', '#432c1a'); rr(g, 460, 1080, 110, 70, 28, '#5a3d25', '#432c1a');
    blob(g, [[290, 330], [450, 300], [610, 330], [660, 700], [690, 1100], [210, 1100], [240, 700]], cl, clD, { sx: 0.66 });   // the long cloak
    blob(g, [[300, 330], [450, 300], [600, 330], [640, 520], [450, 560], [260, 520]], '#7d8fb3', '#6273a0', { sx: 0.66 });   // its shoulder cape
    line(g, [[260, 470], [640, 760]], 14, '#6a4a2c'); rr(g, 560, 700, 130, 110, 20, '#8a6238', '#6a4a2c');                    // the satchel and its strap
    ell(g, 450, 316, 64, 30, sd, null, { lw: 6 });
    limb(g, [600, 400], [700, 520], [690, 600], 96, 82, 70, cl, clD); ell(g, 694, 610, 44, 40, s, sd);                        // her hand on the staff
    if (pose === 'hatup') limb(g, [600, 380], [680, 200], [640, 60], 96, 82, 70, cl, clD);                                  // her arm up, the hat in her hand (on the head)
    else { limb(g, [300, 400], [260, 600], [380, 620], 96, 82, 70, cl, clD); ell(g, 392, 620, 42, 38, s, sd); }                // hugging herself: the chills
  }), ax: 0.5, ay: 1.0, neck: NECK };
}

// 3 THE MERCHANT: round and pleased with himself, a red bulky hat with a tail, an auburn beard, a teal gown with fur trim,
// a gold chain and a fat purse. Faces: 'jolly', 'smug', 'oops'. Poses: 'stand', 'scratch' (stooping to his ankle: the clue).
export function merchantHead(face = 'jolly') {
  return { c: canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.merchant, beard = '#8a3d1f', beardD = '#6c2e16', hat = '#b02a3a', hatD = '#8a1f2c', hx = 320, hy = 380;
    blob(g, [[hx - 175, hy - 100], [hx + 175, hy - 100], [hx + 185, hy + 80], [hx + 110, hy + 200], [hx - 110, hy + 200], [hx - 185, hy + 80]], s, sd, { sx: 0.72 });
    blob(g, [[hx - 170, hy + 40], [hx - 120, hy + 200], [hx, hy + 260], [hx + 120, hy + 200], [hx + 170, hy + 40], [hx + 110, hy + 120], [hx, hy + 150], [hx - 110, hy + 120]], beard, beardD, { sx: 0.6 });   // the beard
    ell(g, hx - 98, hy + 60, 40, 28, 'rgba(232,100,100,0.45)', null, { lw: 0 }); ell(g, hx + 98, hy + 60, 40, 28, 'rgba(232,100,100,0.45)', null, { lw: 0 });   // rosy: the picture of health
    // the hat: a big padded roll with its tail falling to one side
    blob(g, [[hx + 150, hy - 140], [hx + 260, hy - 60], [hx + 280, hy + 120], [hx + 240, hy + 130], [hx + 210, hy - 40], [hx + 120, hy - 110]], hat, hatD, { sx: 0.5 });
    blob(g, [[hx - 210, hy - 110], [hx - 190, hy - 230], [hx, hy - 290], [hx + 190, hy - 230], [hx + 210, hy - 110], [hx, hy - 76]], hat, hatD, { sx: 0.62 });
    line(g, [[hx - 190, hy - 150], [hx, hy - 120, hx + 190, hy - 150]], 6, hatD);
    const E = (o) => { eye(g, hx - 66, hy - 4, 48, { skin: s, irisCol: '#3f6b46', ...o }); eye(g, hx + 66, hy - 4, 48, { skin: s, irisCol: '#3f6b46', ...o }); };
    const E0 = () => eye(g, hx + 66, hy - 4, 48, { skin: s, irisCol: '#3f6b46', look: [-0.2, 0], lid: 0.45 });   // one eye open, the other squeezed
    const B = (l, r, b = -0.15) => { brow(g, hx - 116, hy - 62 + l[0], hx - 30, hy - 62 + l[1], 28, beard, b); brow(g, hx + 30, hy - 62 + r[1], hx + 116, hy - 62 + r[0], 28, beard, -b); };
    ell(g, hx, hy + 58, 30, 24, s, sd);                                                                  // a round nose
    if (face === 'jolly') {                                                                              // eyes shut in a grin
      line(g, [[hx - 100, hy], [hx - 66, hy - 26, hx - 32, hy]], 9); line(g, [[hx + 32, hy], [hx + 66, hy - 26, hx + 100, hy]], 9);
      B([-10, -16], [-10, -16], -0.2);
      fill(g, (p) => { p.moveTo(hx - 56, hy + 112); p.quadraticCurveTo(hx, hy + 176, hx + 56, hy + 112); p.closePath(); }, '#5a1f24', null, {});
      ell(g, hx, hy + 128, 26, 9, '#fffaf0', null, { lw: 0 });
    } else if (face === 'smug') {
      E({ look: [0.3, 0], lid: 0.42 }); B([0, -8], [-14, -4], -0.12);
      line(g, [[hx - 40, hy + 124], [hx + 10, hy + 140, hx + 50, hy + 112]], 8);
    } else if (face === 'mop') {                                                                         // puffing from the hill, mopping his brow
      line(g, [[hx - 100, hy - 6], [hx - 66, hy + 6, hx - 32, hy - 6]], 8); E0();
      B([-4, 6], [-4, 6], 0.05);
      ell(g, hx - 120, hy + 60, 30, 24, s, sd); ell(g, hx + 120, hy + 60, 30, 24, s, sd);                   // cheeks puffed
      ell(g, hx, hy + 130, 30, 16, '#5a1f24');
      for (const [x, y, r] of [[-200, -80, 14], [-226, -30, 11], [200, 10, 12], [226, 60, 9]]) fill(g, (q) => { q.moveTo(hx + x, hy + y - r * 1.6); q.quadraticCurveTo(hx + x + r, hy + y, hx + x, hy + y + r); q.quadraticCurveTo(hx + x - r, hy + y, hx + x, hy + y - r * 1.6); q.closePath(); }, '#bfe6f6', null, { lw: 4 });   // sweat
      blob(g, [[hx - 10, hy - 150], [hx + 150, hy - 120], [hx + 170, hy - 60], [hx + 30, hy - 70], [hx - 30, hy - 110]], '#f3ead2', '#d6cba8', { sx: 0.5 });   // the cloth on his brow
      ell(g, hx + 180, hy - 90, 44, 40, s, sd);
    } else if (face === 'sweaty') {                                                                      // in the queue: hot, uneasy, dripping (his sign, like the others')
      E({ look: [0.12, 0.06], lid: 0.38 }); B([-8, 4], [-8, 4], 0.1);
      line(g, [[hx - 44, hy + 128], [hx - 14, hy + 120, hx + 14, hy + 128], [hx + 30, hy + 134, hx + 46, hy + 126]], 8);   // an uneasy mouth
      for (const [x, y, r] of [[-150, -70, 26], [-176, -6, 21], [-56, -92, 17], [150, -62, 24], [172, 8, 19]]) fill(g, (q) => { q.moveTo(hx + x, hy + y - r * 1.6); q.quadraticCurveTo(hx + x + r, hy + y, hx + x, hy + y + r); q.quadraticCurveTo(hx + x - r, hy + y, hx + x, hy + y - r * 1.6); q.closePath(); }, '#bfe6f6', null, { lw: 4 });   // sweat
    } else {                                                                                             // 'oops'
      E({ look: [-0.4, 0.3], lid: 0.1, iris: 0.48 }); B([-24, -18], [-24, -18], -0.18);
      ell(g, hx, hy + 128, 18, 20, '#5a1f24');
    }
  }), ax: 0.5, ay: 0.86 };
}
export function merchantBody(pose = 'stand') {
  return { c: bodyCanvas((g) => {
    const gown = '#1f7a73', gownD = '#165c57', fur = '#efe2c8', furD = '#cdbb98', [s, sd] = SK.merchant;
    rr(g, 330, 1080, 120, 72, 30, '#3b2a1e', '#2a1d14'); rr(g, 450, 1080, 120, 72, 30, '#3b2a1e', '#2a1d14');
    // the round gown, fur at the hem and the cuffs
    blob(g, [[290, 340], [450, 300], [610, 340], [720, 640], [700, 1060], [200, 1060], [180, 640]], gown, gownD, { sx: 0.68 });
    rr(g, 190, 1010, 520, 70, 34, fur, furD);
    blob(g, [[330, 330], [450, 380], [570, 330], [560, 420], [450, 460], [340, 420]], fur, furD);           // the fur collar
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + 0.7 * i / 8); ell(g, 450 - Math.cos(a) * 130, 420 + Math.sin(a) * 150, 14, 12, '#e7b93c', '#c2922a', { lw: 4 }); }   // the gold chain
    rr(g, 380, 760, 140, 26, 12, '#6b3a22', '#4e2a18', { lw: 6 });
    blob(g, [[560, 770], [640, 780], [660, 880], [600, 910], [540, 880]], '#8a5a2c', '#6a4220');            // the fat purse
    ell(g, 450, 316, 64, 30, sd, null, { lw: 6 });
    if (pose === 'mop') {                                                                                // one arm up to his brow (the hand and cloth are on the head)
      limb(g, [290, 380], [210, 560], [360, 660], 110, 94, 80, gown, gownD); rr(g, 330, 630, 70, 60, 20, fur, furD); ell(g, 400, 664, 44, 40, s, sd);
      limb(g, [610, 380], [740, 300], [640, 180], 110, 94, 80, gown, gownD); rr(g, 600, 200, 90, 40, 18, fur, furD);
    } else if (pose === 'scratch' || pose === 'scratch2') {                                              // stooped, one hand down at his ankle; two drawings, swapped, so it scratches
      const two = pose === 'scratch2', dx = two ? 14 : 0, dy = two ? 36 : 0;
      limb(g, [290, 380], [200, 700], [300 + dx, 1040 + dy], 110, 94, 80, gown, gownD); rr(g, 262 + dx, 990 + dy, 80, 44, 18, fur, furD); ell(g, 300 + dx, 1050 + dy, 44, 40, s, sd);   // his sleeve's fur cuff, then the hand
      for (const [x0, y0, x1, y1] of [[246, 1022], [238, 1052], [246, 1082]].map(([x, y], i) => two ? [x + 114 + dx, y + dy, x + 164 + dx, y + dy + (i - 1) * 26] : [x, y, x - 50, y + (i - 1) * 26])) line(g, [[x0, y0], [x1, y1]], 9);   // the scratching: action lines out from the hand, on alternate sides
      limb(g, [610, 380], [700, 560], [640, 700], 110, 94, 80, gown, gownD); rr(g, 590, 680, 110, 40, 18, fur, furD); ell(g, 640, 730, 44, 40, s, sd);
    } else {                                                                                             // a hand on his belly, the other on his hip
      limb(g, [290, 380], [210, 560], [360, 660], 110, 94, 80, gown, gownD); rr(g, 330, 630, 70, 60, 20, fur, furD); ell(g, 400, 664, 44, 40, s, sd);
      limb(g, [610, 380], [720, 520], [650, 640], 110, 94, 80, gown, gownD); rr(g, 600, 610, 100, 40, 18, fur, furD); ell(g, 640, 656, 44, 40, s, sd);
    }
  }), ax: 0.5, ay: 1.0, neck: NECK };
}

// 4 THE MOTHER: a cream headscarf, a rust dress with an apron, a baby in a pale blue swaddle crying. Faces: 'worried',
// 'calm'. The baby's face: 'cry' or 'sleep'.
export function motherHead(face = 'worried') {
  return { c: canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.mother, scarf = '#f1e6cf', scarfD = '#d6c6a6', hair = '#4a2a1a', hx = 320, hy = 380;
    blob(g, [[hx - 200, hy + 180], [hx - 210, hy - 60], [hx - 120, hy - 240], [hx + 120, hy - 240], [hx + 210, hy - 60], [hx + 200, hy + 180], [hx, hy + 230]], scarf, scarfD, { sx: 0.66 });
    blob(g, [[hx - 140, hy - 100], [hx + 140, hy - 100], [hx + 150, hy + 60], [hx + 80, hy + 196], [hx - 80, hy + 196], [hx - 150, hy + 60]], s, sd, { sx: 0.72 });
    blob(g, [[hx - 140, hy - 70], [hx - 100, hy - 140], [hx + 100, hy - 140], [hx + 140, hy - 70], [hx + 40, hy - 100], [hx - 40, hy - 100]], hair, '#33190f');
    line(g, [[hx - 200, hy - 60], [hx - 120, hy - 190, hx, hy - 210]], 5, scarfD);
    const E = (o) => { eye(g, hx - 62, hy + 10, 50, { skin: s, irisCol: '#4f6a3a', ...o }); eye(g, hx + 62, hy + 10, 50, { skin: s, irisCol: '#4f6a3a', ...o }); };
    const B = (l, r, b = -0.12) => { brow(g, hx - 110, hy - 46 + l[0], hx - 26, hy - 46 + l[1], 22, hair, b); brow(g, hx + 26, hy - 46 + r[1], hx + 110, hy - 46 + r[0], 22, hair, -b); };
    line(g, [[hx - 6, hy + 52], [hx + 12, hy + 82, hx - 6, hy + 88]], 6);
    if (face === 'worried') { E({ look: [0.3, 0.45], lid: 0.25 }); B([20, -12], [20, -12], 0.12); line(g, [[hx - 26, hy + 140], [hx, hy + 130, hx + 26, hy + 142]], 7); }
    else { E({ look: [0, 0.1], lid: 0.3 }); B([0, 4], [0, 4], -0.1); line(g, [[hx - 28, hy + 132], [hx, hy + 148, hx + 28, hy + 132]], 7); }
  }), ax: 0.5, ay: 0.88 };
}
export function motherBody(baby = 'cry') {
  return { c: bodyCanvas((g) => {
    const dress = '#b5512f', dressD = '#923f22', apron = '#efe4cc', apronD = '#d3c3a2', [s, sd] = SK.mother, [bs, bsd] = SK.baby;
    rr(g, 340, 1080, 110, 70, 28, '#4a3424', '#35241a'); rr(g, 460, 1080, 110, 70, 28, '#4a3424', '#35241a');
    blob(g, [[300, 340], [450, 300], [600, 340], [640, 700], [690, 1100], [210, 1100], [260, 700]], dress, dressD, { sx: 0.68 });
    poly(g, [[352, 700], [548, 700], [566, 1040], [334, 1040]], apron, apronD, { sx: 0.5 }); rr(g, 320, 684, 260, 30, 12, apronD, null, { lw: 6 });   // the apron and its waistband
    ell(g, 450, 316, 60, 28, sd, null, { lw: 6 });
    // the baby in her arms: a pale blue swaddle, a round face
    limb(g, [600, 380], [660, 560], [420, 600], 96, 82, 70, dress, dressD);
    blob(g, [[300, 470], [430, 420], [600, 470], [640, 560], [560, 660], [360, 660], [280, 580]], '#a9c9e6', '#86abd0', { sx: 0.6 });
    ell(g, 380, 520, 74, 70, bs, bsd, { sx: 0.7 });
    ell(g, 380, 470, 70, 30, '#a9c9e6', null, { lw: 6 });                                                // the swaddle's hood edge
    if (baby === 'cry') {
      line(g, [[340, 512], [356, 520], [372, 510]], 6); line(g, [[390, 510], [406, 520], [422, 512]], 6);
      ell(g, 382, 556, 22, 18, '#5a1f24'); ell(g, 340, 540, 12, 8, 'rgba(226,90,90,0.5)', null, { lw: 0 }); ell(g, 424, 540, 12, 8, 'rgba(226,90,90,0.5)', null, { lw: 0 });
      line(g, [[300, 470], [282, 452]], 5); line(g, [[296, 500], [272, 494]], 5);                         // the wail's little marks
    } else if (baby === 'crust') {                                                                       // laughing, gumming a crust of bread: only teething
      line(g, [[338, 516], [356, 504, 372, 516]], 6); line(g, [[390, 516], [406, 504, 422, 516]], 6);
      fill(g, (p) => { p.moveTo(356, 546); p.quadraticCurveTo(382, 590, 410, 546); p.closePath(); }, '#5a1f24', null, {});
      rr(g, 396, 540, 70, 34, 14, '#d9a253', '#b07f34', { rot: 0 }); ell(g, 470, 566, 22, 20, SK.baby[0], SK.baby[1]);   // the crust, his little fist
      ell(g, 334, 540, 12, 8, 'rgba(226,90,90,0.5)', null, { lw: 0 }); ell(g, 428, 540, 12, 8, 'rgba(226,90,90,0.5)', null, { lw: 0 });
    } else { line(g, [[340, 518], [356, 526, 372, 518]], 5); line(g, [[390, 518], [406, 526, 422, 518]], 5); line(g, [[372, 556], [382, 562, 392, 556]], 5); }
    limb(g, [300, 380], [250, 560], [300, 630], 96, 82, 70, dress, dressD); ell(g, 320, 630, 42, 38, s, sd);
    ell(g, 440, 600, 42, 38, s, sd);
  }), ax: 0.5, ay: 1.0, neck: NECK };
}

// 5 THE SOLDIER: home from a war: a dented iron cap over a padded coif, dark skin, a scar and stubble, a faded red padded
// jack, his arm in a white sling, a crutch, a sack. Faces: 'weary', 'calm'.
export function soldierHead(face = 'weary') {
  return { c: canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.soldier, coif = '#cfc3a6', coifD = '#ada183', hx = 320, hy = 380;
    blob(g, [[hx - 190, hy + 160], [hx - 200, hy - 60], [hx - 120, hy - 200], [hx + 120, hy - 200], [hx + 200, hy - 60], [hx + 190, hy + 160], [hx, hy + 200]], coif, coifD, { sx: 0.66 });
    for (let k = -3; k <= 3; k++) line(g, [[hx + k * 50, hy - 160], [hx + k * 56, hy + 150]], 4, coifD);   // the coif's quilting
    blob(g, [[hx - 150, hy - 110], [hx + 150, hy - 110], [hx + 160, hy + 40], [hx + 110, hy + 190], [hx - 110, hy + 190], [hx - 160, hy + 40]], s, sd, { sx: 0.72 });
    // the dented cap
    fill(g, (p) => { p.moveTo(hx - 190, hy - 100); p.quadraticCurveTo(hx - 180, hy - 300, hx, hy - 300); p.quadraticCurveTo(hx + 60, hy - 296, hx + 80, hy - 270); p.quadraticCurveTo(hx + 100, hy - 240, hx + 130, hy - 258); p.quadraticCurveTo(hx + 190, hy - 230, hx + 190, hy - 100); p.closePath(); }, '#8f9aa4', '#6b7580', { box: [hx - 190, hy - 300, hx + 190, hy - 100], sx: 0.62 });
    rr(g, hx - 196, hy - 116, 392, 30, 14, '#7a848e', '#5e6670');
    for (let i = 0; i < 40; i++) { const a = Math.PI * (0.15 + 0.7 * (i / 40)), r = 118 + (i % 3) * 12; ell(g, hx + Math.cos(a) * r * 0.8, hy + 60 + Math.sin(a) * r * 0.85, 3, 3, '#3b2418', null, { lw: 0 }); }   // stubble
    line(g, [[hx + 70, hy - 4], [hx + 120, hy + 70]], 6, '#a9735a');                                    // an old scar
    const E = (o) => { eye(g, hx - 62, hy + 2, 48, { skin: s, irisCol: '#3a2618', ...o }); eye(g, hx + 62, hy + 2, 48, { skin: s, irisCol: '#3a2618', ...o }); };
    const B = (l, r, b = -0.1) => { brow(g, hx - 112, hy - 54 + l[0], hx - 26, hy - 54 + l[1], 28, '#1e130d', b); brow(g, hx + 26, hy - 54 + r[1], hx + 112, hy - 54 + r[0], 28, '#1e130d', -b); };
    line(g, [[hx - 8, hy + 44], [hx + 14, hy + 80, hx - 8, hy + 88]], 6);
    if (face === 'sigh') {                                                                               // eyes shut, a long breath out: only tired
      line(g, [[hx - 92, hy + 4], [hx - 62, hy + 16, hx - 30, hy + 4]], 8); line(g, [[hx + 30, hy + 4], [hx + 62, hy + 16, hx + 92, hy + 4]], 8);
      B([10, 4], [10, 4], 0.04); ell(g, hx, hy + 134, 16, 14, '#3a1a14');
      for (const [x, y, r] of [[-60, 200, 12], [-96, 214, 9], [-126, 224, 6]]) ell(g, hx + x, hy + y, r, r, 'rgba(255,255,255,0.85)', null, { lw: 4 });
    } else if (face === 'weary') { E({ look: [0, 0.25], lid: 0.5 }); B([8, 8], [8, 8], 0.02); line(g, [[hx - 32, hy + 136], [hx + 32, hy + 136]], 8); }
    else { E({ look: [0, 0.1], lid: 0.34 }); B([0, 4], [0, 4], -0.08); line(g, [[hx - 30, hy + 130], [hx, hy + 144, hx + 30, hy + 130]], 8); }
  }), ax: 0.5, ay: 0.87 };
}
export function soldierBody(pose = 'stand') {
  return { c: bodyCanvas((g) => {
    const jack = '#a5463d', jackD = '#82352e', [s, sd] = SK.soldier;
    if (pose === 'sit') {                                                                                // sitting on a milestone, the crutch laid down
      line(g, [[120, 1150], [520, 1120]], 30, INK); line(g, [[120, 1150], [520, 1120]], 18, '#9a6a3c');
      rr(g, 300, 860, 300, 300, 40, '#b9b2a6', '#958d80', { sx: 0.6 });                                  // the milestone
      for (const y of [940, 1000]) line(g, [[340, y], [560, y]], 6, '#8a8276');
      limb(g, [380, 880], [300, 900], [290, 1110], 110, 96, 90, '#4f5a3a', '#3d4630'); limb(g, [520, 880], [620, 900], [630, 1110], 110, 96, 90, '#4f5a3a', '#3d4630');
      rr(g, 220, 1090, 140, 72, 30, '#3b2a1e', '#2a1d14'); rr(g, 570, 1090, 140, 72, 30, '#3b2a1e', '#2a1d14');
      blob(g, [[290, 400], [450, 360], [610, 400], [640, 640], [620, 900], [280, 900], [260, 640]], jack, jackD, { sx: 0.66 });
      for (const y of [480, 560, 640, 720, 800]) line(g, [[280, y], [620, y + 6]], 5, jackD);
      ell(g, 450, 376, 64, 30, sd, null, { lw: 6 });
      line(g, [[320, 420], [560, 660]], 28, '#f4efe2'); blob(g, [[340, 580], [560, 600], [580, 680], [360, 700]], '#f4efe2', '#d9d2c4', { sx: 0.6 }); ell(g, 560, 650, 40, 36, s, sd);
      limb(g, [300, 440], [250, 640], [330, 860], 100, 86, 74, jack, jackD); ell(g, 336, 866, 42, 38, s, sd);
      return;
    }
    line(g, [[230, 1150], [270, 430]], 30, INK); line(g, [[230, 1150], [270, 430]], 18, '#9a6a3c'); rr(g, 210, 410, 130, 40, 18, '#9a6a3c', '#76502c');   // the crutch
    limb(g, [400, 880], [396, 1000], [396, 1110], 110, 96, 90, '#4f5a3a', '#3d4630'); limb(g, [500, 880], [520, 1000], [524, 1110], 110, 96, 90, '#4f5a3a', '#3d4630');
    rr(g, 330, 1090, 140, 72, 30, '#3b2a1e', '#2a1d14'); rr(g, 470, 1090, 140, 72, 30, '#3b2a1e', '#2a1d14');
    line(g, [[512, 1030], [530, 1050]], 26, '#f4efe2'); line(g, [[506, 1000], [536, 1000]], 22, '#f4efe2');                     // a bandaged shin
    blob(g, [[290, 340], [450, 300], [610, 340], [640, 600], [620, 900], [280, 900], [260, 600]], jack, jackD, { sx: 0.66 });
    for (const y of [420, 500, 580, 660, 740, 820]) line(g, [[280, y], [620, y + 6]], 5, jackD);
    blob(g, [[560, 300], [700, 360], [720, 700], [640, 720], [620, 420]], '#c9b48c', '#a8936c');            // the sack on his back
    ell(g, 450, 316, 64, 30, sd, null, { lw: 6 });
    // the sling: his arm folded across his chest in white cloth
    line(g, [[320, 360], [560, 600]], 28, '#f4efe2'); line(g, [[320, 360], [560, 600]], 6, '#d9d2c4');
    blob(g, [[340, 520], [560, 540], [580, 620], [360, 640]], '#f4efe2', '#d9d2c4', { sx: 0.6 });
    ell(g, 560, 590, 40, 36, s, sd);
    limb(g, [300, 380], [250, 420], [270, 470], 100, 86, 74, jack, jackD); ell(g, 268, 480, 42, 38, s, sd);                      // his hand on the crutch
  }), ax: 0.5, ay: 1.0, neck: NECK };
}

// ================================================================== inside the city: THE TAILOR
// He buys the merchant's cloth. Spectacles, a bald crown with side hair, a leather apron, an ell rod. Faces: 'pleased',
// 'itch' (a flea bite). Pose: 'stand'.
export function tailorHead(face = 'pleased') {
  return { c: canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.tailor, hair = '#6a6460', hx = 320, hy = 380;
    blob(g, [[hx - 160, hy - 160], [hx, hy - 200], [hx + 160, hy - 160], [hx + 170, hy + 60], [hx + 100, hy + 200], [hx - 100, hy + 200], [hx - 170, hy + 60]], s, sd, { sx: 0.72 });
    blob(g, [[hx - 175, hy - 40], [hx - 170, hy - 130], [hx - 120, hy - 110], [hx - 130, hy - 20]], hair, '#4f4a46'); blob(g, [[hx + 175, hy - 40], [hx + 170, hy - 130], [hx + 120, hy - 110], [hx + 130, hy - 20]], hair, '#4f4a46');
    ell(g, hx - 60, hy - 150, 36, 16, 'rgba(255,255,255,0.4)', null, { lw: 0, rot: -0.3 });
    const E = (o) => { eye(g, hx - 62, hy + 6, 41, { skin: s, irisCol: '#4a5f7a', ...o }); eye(g, hx + 62, hy + 6, 41, { skin: s, irisCol: '#4a5f7a', ...o }); };
    const B = (l, r, b = -0.12) => { brow(g, hx - 108, hy - 52 + l[0], hx - 28, hy - 52 + l[1], 22, hair, b); brow(g, hx + 28, hy - 52 + r[1], hx + 108, hy - 52 + r[0], 22, hair, -b); };
    if (face === 'pleased') { E({ look: [0, 0.4], lid: 0.3 }); B([0, -6], [0, -6], -0.15); line(g, [[hx - 34, hy + 128], [hx, hy + 146, hx + 34, hy + 128]], 8); }
    else { E({ look: [0.5, 0.5], lid: 0.1, iris: 0.5 }); B([-10, 14], [14, -10], 0.05); line(g, [[hx - 30, hy + 134], [hx - 10, hy + 126], [hx + 10, hy + 136], [hx + 30, hy + 126]], 7); }
    // round spectacles: two rims and a bridge
    for (const x of [-62, 62]) { g.save(); g.lineWidth = 9; g.strokeStyle = '#3a2a1e'; g.beginPath(); g.ellipse(hx + x, hy + 6, 50, 48, 0, 0, TAU); g.stroke(); g.restore(); }
    line(g, [[hx - 14, hy], [hx + 14, hy]], 8, '#3a2a1e');
    ell(g, hx, hy + 62, 26, 22, s, sd);
  }), ax: 0.5, ay: 0.88 };
}
export function tailorBody(pose = 'stand') {
  return { c: bodyCanvas((g) => {
    const shirt = '#e9dcc0', shirtD = '#cbbb98', apron = '#8a5a34', apronD = '#6a4226', [s, sd] = SK.tailor;
    rr(g, 340, 1080, 110, 70, 28, '#3b2a1e', '#2a1d14'); rr(g, 460, 1080, 110, 70, 28, '#3b2a1e', '#2a1d14');
    limb(g, [400, 880], [398, 1000], [398, 1100], 110, 96, 90, '#5a6a8a', '#46536e'); limb(g, [500, 880], [504, 1000], [504, 1100], 110, 96, 90, '#5a6a8a', '#46536e');
    blob(g, [[290, 340], [450, 300], [610, 340], [640, 600], [620, 900], [280, 900], [260, 600]], shirt, shirtD, { sx: 0.66 });
    poly(g, [[380, 430], [520, 430], [520, 560], [566, 600], [580, 980], [320, 980], [334, 600], [380, 560]], apron, apronD, { sx: 0.5 });   // the leather apron
    ell(g, 450, 316, 64, 30, sd, null, { lw: 6 });
    if (pose === 'itch') {                                                                               // scratching one wrist with the other hand
      limb(g, [300, 380], [240, 560], [420, 560], 96, 82, 70, shirt, shirtD); limb(g, [600, 380], [660, 560], [470, 540], 96, 82, 70, shirt, shirtD);
      ell(g, 430, 560, 40, 36, s, sd); ell(g, 462, 538, 40, 36, s, sd);
      ell(g, 404, 552, 8, 8, '#d9534f', null, { lw: 3 }); ell(g, 392, 568, 7, 7, '#d9534f', null, { lw: 3 });   // the bites
    } else {
      limb(g, [300, 380], [250, 560], [300, 700], 96, 82, 70, shirt, shirtD); ell(g, 300, 710, 40, 36, s, sd);
      limb(g, [600, 380], [670, 520], [640, 640], 96, 82, 70, shirt, shirtD); ell(g, 640, 650, 40, 36, s, sd);
      line(g, [[640, 640], [700, 330]], 22, INK); line(g, [[640, 640], [700, 330]], 12, '#c79a5a');      // the ell rod
    }
  }), ax: 0.5, ay: 1.0, neck: NECK };
}

// the merchant's mule, side on, facing left: a grey-brown mule with a red blanket
export function mule() {
  const c = canvasFor(1200, 900, 8, (g) => {
    const m = '#8d7a6a', mD = '#6e5d50';
    for (const x of [300, 380, 820, 900]) { limb(g, [x, 560], [x - 6, 700], [x, 820], 60, 50, 46, m, mD); rr(g, x - 34, 806, 68, 40, 12, '#3a2c24', '#2a1f19'); }
    blob(g, [[240, 420], [520, 380], [900, 400], [980, 500], [940, 640], [600, 660], [260, 640], [200, 540]], m, mD, { sx: 0.7, dir: Math.PI / 2 });
    limb(g, [300, 470], [200, 300], [140, 220], 150, 110, 90, m, mD);
    blob(g, [[60, 200], [140, 140], [220, 180], [210, 300], [120, 330], [40, 300]], m, mD, { sx: 0.7, dir: Math.PI / 2 });
    ell(g, 70, 290, 40, 30, '#b8a898', '#9a8a7a');
    poly(g, [[150, 150], [130, 40], [180, 130]], m, mD); poly(g, [[190, 160], [210, 50], [225, 160]], m, mD);    // long ears
    eye(g, 140, 210, 20, { skin: m, look: [-0.3, 0], lid: 0.35 });
    blob(g, [[440, 400], [800, 400], [820, 600], [420, 600]], '#b8323a', '#922630', { sx: 0.6, dir: Math.PI / 2 });   // the blanket
    line(g, [[960, 470], [1040, 600], [1010, 680]], 18, mD); line(g, [[1010, 680], [1000, 720]], 26, '#4a3a30');      // the tail
  });
  return { c, ax: 0.5, ay: 0.94 };
}
// a flea, big enough to read at phone size in its close-ups: a dark brown jumping bug with long back legs
export function flea() {
  const c = canvasFor(256, 256, 5, (g) => {
    for (const [a, b, cc] of [[[130, 150], [190, 120], [222, 196]], [[120, 150], [170, 110], [196, 206]], [[110, 150], [80, 190], [60, 214]], [[120, 150], [100, 200], [104, 226]]]) line(g, [a, b, cc], 9, '#3a2418');
    blob(g, [[70, 120], [140, 80], [200, 110], [190, 160], [110, 170], [60, 150]], '#6b3f22', '#4a2a16', { sx: 0.6 });
    ell(g, 64, 128, 26, 24, '#6b3f22', '#4a2a16'); ell(g, 56, 122, 6, 6, '#fffaf0', null, { lw: 0 });
  });
  return { c, ax: 0.5, ay: 0.85 };
}

// ================================================================== props you can read (in English, our own wording)
// the decree: an old scroll with a heading, a few lines of text and a little drawing of a walled port and its island.
// lines: [[text, size, style]]; drawn on parchment with rolled ends; the drawing is ours (no borders, no real map)
export function scroll(title, lines, o = {}) {
  const sc = o.scale || 1, w = 1024, h = 1400, c = canvasFor(w * sc, h * sc, 10, (g0) => { const g = g0; g.scale(sc, sc);
    const par = '#efdcae', parD = '#d8bf86', ink = '#2a1d16', red = '#9a2a2a';
    // the sheet, its rolled ends top and bottom
    fill(g, (p) => { p.moveTo(90, 120); p.lineTo(934, 120); p.quadraticCurveTo(950, 700, 934, 1280); p.lineTo(90, 1280); p.quadraticCurveTo(74, 700, 90, 120); p.closePath(); }, par, parD, { box: [74, 120, 950, 1280], sx: 0.35 });
    for (const y of [120, 1280]) { rr(g, 50, y - 50, 924, 100, 50, '#e2c98f', '#c4a76a', { sx: 0.5, dir: Math.PI / 2 }); ell(g, 60, y, 30, 50, '#c4a76a', null); ell(g, 964, y, 30, 50, '#c4a76a', null); }
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = '800 96px Fraunces'; g.fillText(title, w / 2, 290);
    line(g, [[200, 330], [824, 330]], 5, parD);
    let y = 420;
    for (const [t, size, style] of lines) {
      if (style === 'scribble') {                                    // a line of old handwriting, as long as the text it stands for: ink, not words
        const L = t.length * size * 0.42, x0 = w / 2 - L / 2, yb = y - size * 0.28; let x = x0;
        g.save(); g.strokeStyle = ink; g.lineWidth = size * 0.085; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, yb);
        for (let k = 0; x < x0 + L - size * 0.2; k++) {
          const r = Math.sin(k * 12.9898 + t.length * 78.233) * 43758.5453, f = r - Math.floor(r), hgt = size * (0.16 + 0.34 * f);
          x += size * 0.17; g.quadraticCurveTo(x - size * 0.085, yb - hgt, x, yb);
          if (k % 6 === 5) { x += size * 0.24; g.moveTo(x, yb); }
        }
        g.stroke(); g.restore(); y += size * 1.28; continue;
      }
      g.fillStyle = style === 'red' ? red : ink; g.font = `${style === 'bold' || style === 'red' ? 700 : 500} ${size}px Fraunces`; g.fillText(t, w / 2, y); y += size * 1.28;
    }
    if (o.map) {                                                    // a little drawing: the walled port on its rock, the sea, an island
      const mx = w / 2, my = y + 150;
      ell(g, mx, my + 40, 330, 110, '#9fc6d8', null, { lw: 6 });                                          // the sea
      blob(g, [[mx - 300, my + 20], [mx - 120, my - 40], [mx + 40, my - 20], [mx + 60, my + 40], [mx - 160, my + 70], [mx - 310, my + 70]], '#c9b07a', '#a8905e');   // the shore
      rr(g, mx - 210, my - 70, 160, 70, 10, '#e6d2a4', '#c7b07c'); for (let k = 0; k < 5; k++) rr(g, mx - 205 + k * 32, my - 92, 18, 24, 3, '#e6d2a4', null, { lw: 5 });   // the walls
      poly(g, [[mx - 170, my - 70], [mx - 140, my - 120], [mx - 110, my - 70]], '#c95128', null); poly(g, [[mx - 110, my - 70], [mx - 85, my - 110], [mx - 60, my - 70]], '#c95128', null);
      ell(g, mx + 200, my + 50, 70, 30, '#c9b07a', '#a8905e');                                            // the island
      for (const [x, yy] of [[mx + 180, my + 38], [mx + 215, my + 42]]) ell(g, x, yy, 9, 9, ink, null, { lw: 0 });   // people waiting on it
      line(g, [[mx + 40, my + 40], [mx + 120, my + 50]], 5, ink); poly(g, [[mx + 70, my + 10], [mx + 70, my + 46], [mx + 100, my + 46]], '#f4efe2', null, { lw: 4 });   // a little boat
    }
    if (o.seal) { ell(g, 820, 1180, 70, 70, red, '#7a1f1f'); g.fillStyle = '#f4d9b0'; g.font = '700 54px Fraunces'; g.fillText(o.seal, 820, 1198); }
  });
  return { c, ax: 0.5, ay: 0.5 };
}


// ================================================================== background travellers in the queue at the gate
// Each its own silhouette and one prop, kept small and soft behind the five (tests desk: a crowd of copies reads as no
// effort, and a cameo beside the suspects becomes one): a farmer with a hoe, a monk with a book, a woman with a basket on
// her head, a boy with a goose.
export function extraHead(kind) {
  return { c: canvasFor(HW, HW, 9, (g) => {
    const hx = 320, hy = 380, sk = { farmer: ['#d79a6e', '#b97f56'], monk: ['#efc0a0', '#d2a284'], basket: ['#8d5b3c', '#6f452c'], boy: ['#f2c7a2', '#d6a985'] }[kind];
    const [s, sd] = sk;
    if (kind === 'basket') blob(g, [[hx - 170, hy + 170], [hx - 180, hy - 70], [hx - 100, hy - 190], [hx + 100, hy - 190], [hx + 180, hy - 70], [hx + 170, hy + 170]], '#2b1a12', '#1d110b');
    blob(g, [[hx - 140, hy - 110], [hx + 140, hy - 110], [hx + 150, hy + 60], [hx + 80, hy + 200], [hx - 80, hy + 200], [hx - 150, hy + 60]], s, sd, { sx: 0.72 });
    if (kind === 'farmer') { blob(g, [[hx - 270, hy - 60], [hx, hy - 110], [hx + 270, hy - 60], [hx + 250, hy - 30], [hx, hy - 70], [hx - 250, hy - 30]], '#e8c870', '#c9a850'); blob(g, [[hx - 130, hy - 80], [hx - 100, hy - 200], [hx + 100, hy - 200], [hx + 130, hy - 80]], '#e8c870', '#c9a850'); }
    if (kind === 'monk') { blob(g, [[hx - 150, hy - 40], [hx - 140, hy - 120], [hx - 90, hy - 140], [hx - 100, hy - 60]], '#6a4a32', '#4f3624'); blob(g, [[hx + 150, hy - 40], [hx + 140, hy - 120], [hx + 90, hy - 140], [hx + 100, hy - 60]], '#6a4a32', '#4f3624'); }
    if (kind === 'basket') { rr(g, hx - 150, hy - 300, 300, 130, 30, '#c9a05a', '#a8823f', { sx: 0.6 }); for (let x = -120; x <= 120; x += 40) line(g, [[hx + x, hy - 290], [hx + x, hy - 180]], 4, '#8a6a32'); ell(g, hx - 60, hy - 310, 40, 30, '#d9534f', '#b03a36'); ell(g, hx + 40, hy - 316, 40, 30, '#e8b84a', '#c99a30'); }
    if (kind === 'boy') blob(g, [[hx - 150, hy - 60], [hx - 110, hy - 170], [hx + 110, hy - 170], [hx + 150, hy - 60], [hx + 40, hy - 110], [hx - 40, hy - 110]], '#c98a3a', '#a86e2a');
    eye(g, hx - 60, hy + 10, 44, { skin: s, irisCol: '#4a3624', look: [0, 0.1], lid: 0.3 }); eye(g, hx + 60, hy + 10, 44, { skin: s, irisCol: '#4a3624', look: [0, 0.1], lid: 0.3 });
    brow(g, hx - 104, hy - 42, hx - 24, hy - 46, 20, '#3a2418', -0.1); brow(g, hx + 24, hy - 46, hx + 104, hy - 42, 20, '#3a2418', 0.1);
    line(g, [[hx - 26, hy + 130], [hx, hy + 140, hx + 26, hy + 130]], 7);
  }), ax: 0.5, ay: 0.87 };
}
export function extraBody(kind) {
  return { c: bodyCanvas((g) => {
    const col = { farmer: ['#7f8f4a', '#66753a'], monk: ['#6a4a32', '#4f3624'], basket: ['#3f7fa0', '#2f6584'], boy: ['#c0574a', '#9e4338'] }[kind];
    const sk = { farmer: ['#d79a6e', '#b97f56'], monk: ['#efc0a0', '#d2a284'], basket: ['#8d5b3c', '#6f452c'], boy: ['#f2c7a2', '#d6a985'] }[kind];
    const [c, cd] = col, [s, sd] = sk;
    if (kind === 'farmer') { line(g, [[700, 1150], [640, 200]], 26, INK); line(g, [[700, 1150], [640, 200]], 14, '#9a6a3c'); rr(g, 580, 170, 140, 40, 8, '#7a7f86', '#5e6268'); }
    rr(g, 340, 1080, 110, 70, 28, '#4a3424', '#35241a'); rr(g, 460, 1080, 110, 70, 28, '#4a3424', '#35241a');
    blob(g, [[300, 340], [450, 300], [600, 340], [640, 700], [660, kind === 'monk' || kind === 'basket' ? 1100 : 900], [240, kind === 'monk' || kind === 'basket' ? 1100 : 900], [260, 700]], c, cd, { sx: 0.66 });
    if (kind === 'farmer' || kind === 'boy') { limb(g, [400, 880], [396, 1000], [396, 1110], 100, 90, 84, '#5a4a3a', '#46392c'); limb(g, [500, 880], [510, 1000], [510, 1110], 100, 90, 84, '#5a4a3a', '#46392c'); }
    if (kind === 'monk') { rr(g, 330, 700, 240, 26, 12, '#e8dcc0', '#c9bb98'); rr(g, 360, 520, 180, 150, 14, '#7a2a2a', '#5a1f1f'); line(g, [[450, 530], [450, 660]], 5, '#e7b93c'); }
    if (kind === 'boy') { blob(g, [[480, 520], [640, 500], [700, 580], [640, 640], [500, 640]], '#f4f1ea', '#d9d4c6'); limb(g, [640, 520], [690, 440], [720, 380], 40, 34, 30, '#f4f1ea', '#d9d4c6'); poly(g, [[720, 360], [770, 376], [722, 392]], '#e89a3a', null); ell(g, 712, 370, 6, 6, INK, null, { lw: 0 }); }   // the goose
    ell(g, 450, 316, 64, 30, sd, null, { lw: 6 });
    limb(g, [300, 380], [250, 560], [300, 680], 96, 82, 70, c, cd); ell(g, 300, 690, 40, 36, s, sd);
    if (kind === 'basket') { limb(g, [600, 380], [700, 200], [620, 60], 96, 82, 70, c, cd); ell(g, 620, 50, 40, 36, s, sd); }
    else if (kind === 'farmer') { limb(g, [600, 380], [680, 520], [650, 600], 96, 82, 70, c, cd); ell(g, 654, 610, 40, 36, s, sd); }
    else { limb(g, [600, 380], [660, 560], [600, 640], 96, 82, 70, c, cd); ell(g, 600, 650, 40, 36, s, sd); }
  }), ax: 0.5, ay: 1.0, neck: NECK };
}
