// cast59.js: reel 59's people and props, drawn in code. Our own designs for this reel (CLAUDE.md: each reel designs its
// own characters). The toolkit (outlined shapes with one soft shade, limbs, eyes, brows, the body/head canvases) is
// copied by function from reel 58's cast.js; the characters, the paw and the shadow play are new.
// The trial's look (HQ's brief for 56, points 4-5): clean dark outlines, flat colour plus one soft shade, no white
// die-cut border, no grain; a big head (about a third of the height), a clear silhouette, a costume that says who they
// are; big eyes and strong brows carry one feeling per face per line.
// Each figure is two drawings: a BODY (costume and pose, neck down) and a HEAD (face, hair, hat), so a face changes by
// swapping the head alone. Drawings are painted once and cached; only the paw is redrawn as its fingers curl.
// The light comes from the left: every shape is its flat colour, with its one soft shade on the right.
// Everyone here is invented: an English cottage family around 1900, an old sailor, a factory clerk; no real person.

const TAU = Math.PI * 2;
export const INK = '#2a2130';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ------------------------------------------------------------------ the toolkit (from reel 58's cast.js)
function fill(g, path, col, a = {}, b = {}) {
  const o = (a === null || typeof a === 'string') ? { ...b, shade: a } : (a || {});
  const rule = o.rule || 'nonzero';
  g.save();
  g.beginPath(); path(g);
  if (!o.shade) { g.fillStyle = col; g.fill(rule); }
  else {
    g.clip(rule);
    g.fillStyle = o.shade; g.fill(rule);
    const bx = o.box || [0, 0, g.canvas.width, g.canvas.height], size = Math.min(bx[2] - bx[0], bx[3] - bx[1]);
    const d = Math.max(4, size * 0.16 * ((o.sx ?? 0.6) / 0.6)), ang = (o.dir ?? 0.35) + Math.PI;
    g.translate(Math.cos(ang) * d, Math.sin(ang) * d);
    g.filter = `blur(${Math.max(1.5, d * 0.3).toFixed(1)}px)`;
    g.beginPath(); path(g); g.fillStyle = col; g.fill(rule);
  }
  g.restore();
  if ((o.lw ?? 1) > 0) { g.save(); g.beginPath(); path(g); g.lineWidth = o.lw ?? LW; g.strokeStyle = o.ink || INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); g.restore(); }
}
let LW = 7;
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
function line(g, pts, w, col = INK, cap = 'round') {
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) { if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.lineTo(p[0], p[1]); }
  g.stroke(); g.restore();
}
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
  const parts = [(p) => { p.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) p.lineTo(q[0], q[1]); p.closePath(); },
    ellP(a[0], a[1], w0 / 2, w0 / 2), ellP(c[0], c[1], w2 / 2, w2 / 2)];
  g.save(); g.lineWidth = LW * 2; g.strokeStyle = INK; g.lineJoin = 'round';
  for (const p of parts) { g.beginPath(); p(g); g.stroke(); }
  g.restore();
  for (const p of parts) fill(g, p, col, { shade, box, sx: 0.6, lw: 0 });
}
function eye(g, x, y, r, o = {}) {
  const look = o.look || [0, 0], lid = o.lid ?? 0, low = o.low ?? 0, rx = r * (o.wide ?? 0.86), ry = r;
  const shape = ellP(x, y, rx, ry);
  g.save(); g.beginPath(); shape(g); g.fillStyle = '#fffdf6'; g.fill(); g.clip();
  const ix = x + look[0] * rx * 0.42, iy = y + look[1] * ry * 0.38, ir = r * (o.iris ?? 0.56);
  g.fillStyle = o.irisCol || '#5b3a22'; g.beginPath(); g.ellipse(ix, iy, ir * 0.92, ir, 0, 0, TAU); g.fill();
  g.fillStyle = '#1b1420'; g.beginPath(); g.ellipse(ix, iy, ir * (o.pupil ?? 0.55) * 0.92, ir * (o.pupil ?? 0.55), 0, 0, TAU); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ix - ir * 0.36, iy - ir * 0.4, ir * 0.26, ir * 0.26, 0, 0, TAU); g.fill();
  if (lid > 0) { g.fillStyle = o.skin; g.fillRect(x - rx - 4, y - ry - 4, rx * 2 + 8, (ry * 2 + 4) * lid); }
  if (low > 0) { g.fillStyle = o.skin; g.fillRect(x - rx - 4, y + ry - (ry * 2) * low, rx * 2 + 8, ry * 2 * low + 4); }
  g.restore();
  g.save(); g.lineWidth = LW * 0.9; g.strokeStyle = INK; g.beginPath(); shape(g); g.stroke(); g.restore();
  if (lid > 0.02) line(g, [[x - rx * 1.02, y - ry + ry * 2 * lid], [x + rx * 1.02, y - ry + ry * 2 * lid]], LW * 1.1);
  if (low > 0.02) line(g, [[x - rx * 0.95, y + ry - ry * 2 * low], [x, y + ry - ry * 2 * low - r * 0.12, x + rx * 0.95, y + ry - ry * 2 * low]], LW * 0.9);
}
function brow(g, x0, y0, x1, y1, w, col, b = -0.15) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0), ny = x1 - x0, cx = mx + nx * b, cy = my + ny * b;
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ox = (-(y1 - y0) / L) * w / 2, oy = ((x1 - x0) / L) * w / 2;
  fill(g, (p) => { p.moveTo(x0 - ox * 0.5, y0 - oy * 0.5); p.quadraticCurveTo(cx - ox, cy - oy, x1, y1); p.quadraticCurveTo(cx + ox, cy + oy, x0 + ox * 0.5, y0 + oy * 0.5); p.closePath(); }, col, { lw: LW * 0.6, ink: col });
}
// a closed eye: a happy arc (up) or a squeezed line (down)
const shutEye = (g, x, y, w, up = true, lw = 9) => line(g, [[x - w, y], [x, y + (up ? -w * 0.55 : w * 0.35), x + w, y]], lw);
const tear = (g, x, y, s = 1) => blob(g, [[x, y - 26 * s], [x + 14 * s, y + 4 * s], [x, y + 16 * s], [x - 14 * s, y + 4 * s]], '#bfe4ff', '#8cc6ee', { lw: 4 });

// ------------------------------------------------------------------ canvases (the same sizes and anchors as reel 58's,
// so a figure is ~1.86 m tall with a 0.68 m head: film.js's KB and KH)
export const BW = 900, BH = 1500, HW = 640, BODY_DY = 300;
const NECK = [450, 300];
function canvasFor(w, h, lw, draw, dy = 0) { const c = cv(w, h), g = c.getContext('2d'); LW = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.translate(0, dy); draw(g, w, h); return c; }
const bodyCanvas = (draw) => canvasFor(BW, BH, 8, draw, BODY_DY);
const CACHE = new Map();
const cached = (key, make) => { if (!CACHE.has(key)) CACHE.set(key, make()); return CACHE.get(key); };
// a body drawing; drop: how far (canvas px) its feet sit above the standing feet line (a sitting or kneeling pose), so
// the figure is lowered by that much and its feet stay on the floor
const bodyOf = (c, drop = 0) => ({ c, ax: 0.5, ay: 1.0, neck: NECK, drop });
const headOf = (c, ay = 0.87) => ({ c, ax: 0.5, ay });

// skin tones (each figure its own) and shared colours
const SK = {
  father: ['#efc09a', '#d29c78'], mother: ['#f2c7a4', '#d6a582'], tom: ['#efbd93', '#d29c74'], sailor: ['#c98a5e', '#a86c45'],
  clerk: ['#f0d6c0', '#d6b8a0'], mole: ['#c98f5e', '#a8714a'], w1: ['#8a5a3a', '#6e4429'], w2: ['#e3b18c', '#c48e6c'],
};

// a hand: a mitten shape with a thumb (x, y its centre; s its size; flip mirrors it; a fist when closed)
function hand(g, x, y, s, col, sh, o = {}) {
  const f = o.flip ? -1 : 1;
  if (o.fist) { ell(g, x, y, 46 * s, 42 * s, col, sh); for (let k = -1; k <= 1; k++) line(g, [[x - 26 * s * f + k * 2, y - 14 * s + k * 14 * s], [x + 6 * s * f, y - 10 * s + k * 14 * s]], 4 * s); return; }
  blob(g, [[x - 40 * s, y - 30 * s], [x + 36 * s, y - 34 * s], [x + 44 * s, y + 30 * s], [x, y + 50 * s], [x - 44 * s, y + 28 * s]], col, sh);
  ell(g, x + 44 * s * f, y - 6 * s, 16 * s, 26 * s, col, sh, { rot: 0.5 * f });
}

// ================================================================== THE FATHER
// A kind old man: bald on top with a white fringe, big white brows, a white walrus moustache, round spectacles, a rosy
// nose. Day: a cream collarless shirt, sleeves rolled, a brown waistcoat, grey trousers, green slippers. Night: a long
// white nightshirt. Black: the funeral coat.
const FATHER_FACES = ['smile', 'curious', 'shock', 'grief', 'dread', 'terror', 'whisper', 'hollow', 'back'];
export function fatherHead(face = 'smile') {
  return cached('fh' + face, () => headOf(canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.father, wh = '#f4f1ea', whD = '#cfc9be', hx = 320, hy = 372, back = face === 'back';
    ell(g, hx - 170, hy + 18, 34, 46, s, sd, { sx: 0.4 }); ell(g, hx + 170, hy + 18, 34, 46, s, sd, { sx: 0.3 });
    // the dome and the face in one shape
    blob(g, [[hx - 150, hy - 120], [hx - 120, hy - 225], [hx, hy - 262], [hx + 120, hy - 225], [hx + 150, hy - 120], [hx + 168, hy + 60], [hx + 112, hy + 200], [hx - 112, hy + 200], [hx - 168, hy + 60]], s, sd, { sx: 0.72 });
    if (!back) ell(g, hx - 64, hy - 196, 34, 16, 'rgba(255,255,255,0.45)', null, { lw: 0, rot: -0.4 });   // the dome's shine
    // the white fringe round the sides and back
    for (const k of [-1, 1]) blob(g, [[hx + k * 128, hy - 150], [hx + k * 182, hy - 118], [hx + k * 196, hy - 40], [hx + k * 176, hy + 10], [hx + k * 150, hy - 50], [hx + k * 140, hy - 110]], wh, whD, { sx: 0.6 });
    if (back) {                                                     // from behind: the bald crown, a horseshoe of white hair low round the back
      blob(g, [[hx - 186, hy - 30], [hx - 120, hy + 10], [hx, hy + 24], [hx + 120, hy + 10], [hx + 186, hy - 30], [hx + 170, hy + 110], [hx, hy + 170], [hx - 170, hy + 110]], wh, whD, { sx: 0.6 });
      for (const x of [-100, -40, 30, 100]) line(g, [[hx + x, hy + 40], [hx + x + 10, hy + 120]], 4, whD);
      return;
    }
    const E = (o) => { eye(g, hx - 66, hy - 4, 46, { skin: s, irisCol: '#5e7a8c', ...o }); eye(g, hx + 66, hy - 4, 46, { skin: s, irisCol: '#5e7a8c', ...o }); };
    const B = (l, r, b = -0.12) => { brow(g, hx - 124, hy - 66 + l[0], hx - 22, hy - 66 + l[1], 34, wh, b); brow(g, hx + 22, hy - 66 + r[1], hx + 124, hy - 66 + r[0], 34, wh, -b); };
    const specs = () => {                                          // round wire spectacles over the eyes
      for (const k of [-1, 1]) { g.save(); g.lineWidth = 7; g.strokeStyle = '#3a3036'; g.beginPath(); g.arc(hx + k * 66, hy - 4, 60, 0, TAU); g.stroke(); g.restore();
        ell(g, hx + k * 66 - 24, hy - 30, 12, 7, 'rgba(255,255,255,0.65)', null, { lw: 0, rot: -0.6 }); }
      line(g, [[hx - 8, hy - 10], [hx, hy - 18, hx + 8, hy - 10]], 6, '#3a3036');
    };
    const nose = () => ell(g, hx, hy + 60, 34, 30, '#ea9e86', '#cf8068', { sx: 0.6 });
    const tache = (lift = 0) => blob(g, [[hx - 118, hy + 120 - lift], [hx - 60, hy + 82], [hx, hy + 92], [hx + 60, hy + 82], [hx + 118, hy + 120 - lift], [hx + 70, hy + 132], [hx, hy + 118], [hx - 70, hy + 132]], wh, whD, { sx: 0.6 });
    if (face === 'smile') {
      shutEye(g, hx - 66, hy + 2, 34); shutEye(g, hx + 66, hy + 2, 34); B([-6, 4], [-6, 4], -0.12);
      ell(g, hx, hy + 150, 44, 22, '#6a2a2a'); ell(g, hx, hy + 160, 24, 9, '#d97a76', null, { lw: 0 });
      nose(); tache(14); specs();
      ell(g, hx - 120, hy + 70, 26, 14, 'rgba(232,120,110,0.45)', null, { lw: 0 }); ell(g, hx + 120, hy + 70, 26, 14, 'rgba(232,120,110,0.45)', null, { lw: 0 });
    } else if (face === 'curious') {
      E({ look: [0.45, 0.45], lid: 0.18 }); B([-24, -10], [6, 10], -0.14);
      line(g, [[hx - 20, hy + 150], [hx + 20, hy + 146]], 8); nose(); tache(); specs();
    } else if (face === 'shock') {
      E({ look: [0, 0], iris: 0.4, pupil: 0.45, wide: 0.95 }); B([-40, -34], [-40, -34], -0.2);
      nose(); tache(-6); ell(g, hx, hy + 158, 24, 30, '#5a1f24'); specs();
    } else if (face === 'grief') {
      E({ look: [0, 0.55], lid: 0.5 }); B([18, -14], [18, -14], 0.12);
      nose(); tache(-12); line(g, [[hx - 30, hy + 160], [hx, hy + 146, hx + 30, hy + 160]], 8); specs(); tear(g, hx + 100, hy + 60, 0.9);
    } else if (face === 'dread') {
      E({ look: [0.75, 0.1], lid: 0.08, iris: 0.48 }); B([12, -20], [12, -20], 0.16);
      nose(); tache(-8); line(g, [[hx - 34, hy + 152], [hx + 34, hy + 152]], 8); specs();
    } else if (face === 'terror') {
      E({ look: [-0.3, -0.1], iris: 0.36, pupil: 0.4, wide: 0.98 }); B([-30, -46], [-30, -46], 0.1);
      nose(); tache(-10);
      rr(g, hx - 42, hy + 136, 84, 46, 18, '#5a1f24'); line(g, [[hx - 34, hy + 150], [hx + 34, hy + 150]], 6, '#f4f1ea'); specs();
      for (const [x, y] of [[-178, -150], [190, -120]]) tear(g, hx + x, hy + y, 0.7);
    } else if (face === 'whisper') {
      shutEye(g, hx - 66, hy + 4, 34, false, 10); shutEye(g, hx + 66, hy + 4, 34, false, 10); B([4, -22], [4, -22], 0.16);
      for (const k of [-1, 1]) line(g, [[hx + k * 112, hy - 4], [hx + k * 124, hy + 8]], 5);
      nose(); tache(-4); ell(g, hx, hy + 152, 14, 12, '#5a1f24'); specs(); tear(g, hx + 186, hy - 120, 0.75);
    } else {                                                       // 'hollow': open, empty, looking at nothing
      E({ look: [0, 0.05], lid: 0.42, iris: 0.46 }); B([6, 6], [6, 6], -0.02);
      nose(); tache(-8); line(g, [[hx - 28, hy + 152], [hx + 28, hy + 152]], 7); specs();
    }
  })));
}
// outfits: shirt, waistcoat, trousers, slippers (day); a nightshirt (night); a black coat (black)
const F_DAY = { shirt: '#efe6d2', shirtD: '#d4c7ab', vest: '#7a4e2d', vestD: '#5e3a20', trou: '#55555e', trouD: '#3f3f47', shoe: '#3e5a3a', shoeD: '#2c4229' };
export function fatherBody(pose = 'stand', outfit = 'day') {
  return cached(`fb${pose}${outfit}`, () => {
    const drop = pose === 'sit' ? 244 : pose === 'kneel' || pose === 'kneelhold' ? 280 : 0;
    return bodyOf(bodyCanvas((g) => {
      const [s, sd] = SK.father, C = F_DAY, night = outfit === 'night', black = outfit === 'black';
      const top = night ? '#f4f1ea' : black ? '#2b2a30' : C.shirt, topD = night ? '#d7d1c4' : black ? '#1d1c22' : C.shirtD;
      const sleeve = night ? top : black ? top : C.shirt, sleeveD = night ? topD : black ? topD : C.shirtD;
      const legs = (y0 = 860) => {
        if (pose === 'sit') {                                      // knees forward: short thighs, shins down
          limb(g, [380, 640], [372, 720], [370, 870], 120, 106, 98, night ? s : C.trou, night ? sd : C.trouD);
          limb(g, [520, 640], [528, 720], [530, 870], 120, 106, 98, night ? s : C.trou, night ? sd : C.trouD);
          rr(g, 300, 850, 150, 64, 30, C.shoe, C.shoeD); rr(g, 452, 850, 150, 64, 30, C.shoe, C.shoeD);
          if (night) blob(g, [[260, 560], [640, 560], [660, 760], [450, 790], [240, 760]], top, topD, { sx: 0.6 });
          return;
        }
        if (pose === 'kneel' || pose === 'kneelhold') {            // on his knees: the shins under him, the soles behind
          blob(g, [[300, 760], [600, 760], [640, 850], [600, 880], [300, 880], [260, 850]], night ? top : C.trou, night ? topD : C.trouD, { sx: 0.6 });
          rr(g, 250, 830, 110, 46, 20, night ? s : C.shoe, night ? sd : C.shoeD); rr(g, 540, 830, 110, 46, 20, night ? s : C.shoe, night ? sd : C.shoeD);
          return;
        }
        const lx = [385, 515];
        limb(g, [lx[0], y0], [lx[0] - 6, 1000], [lx[0], 1110], 116, 100, 92, night ? s : C.trou, night ? sd : C.trouD);
        limb(g, [lx[1], y0], [lx[1] + 6, 1000], [lx[1], 1110], 116, 100, 92, night ? s : C.trou, night ? sd : C.trouD);
        rr(g, lx[0] - 86, 1092, 152, 66, 30, C.shoe, C.shoeD); rr(g, lx[1] - 66, 1092, 152, 66, 30, C.shoe, C.shoeD);
      };
      legs();
      // the torso
      const bottom = pose === 'sit' ? 690 : (pose === 'kneel' || pose === 'kneelhold') ? 800 : 900;
      if (night) {
        blob(g, [[296, 340], [450, 306], [604, 340], [640, 560], [670, bottom + (pose === 'stand' || pose === 'hold' || pose === 'grab' ? 140 : 0)], [230, bottom + (pose === 'stand' || pose === 'hold' || pose === 'grab' ? 140 : 0)], [260, 560]], top, topD, { sx: 0.66 });
        line(g, [[450, 330], [450, 470]], 5, topD); for (const y of [380, 430]) ell(g, 450, y, 9, 9, '#ffffff', null, { lw: 4 });
      } else {
        blob(g, [[296, 340], [450, 306], [604, 340], [640, 560], [636, bottom], [264, bottom], [260, 560]], top, topD, { sx: 0.66 });   // shirt (or the black coat)
        if (!black) {
          // the waistcoat: a V down to the waist, four brass buttons, a watch chain
          blob(g, [[300, 350], [400, 330], [450, 520], [500, 330], [600, 350], [626, 560], [622, bottom - 30], [278, bottom - 30], [274, 560]], C.vest, C.vestD, { sx: 0.66 });
          for (const y of [560, 630, 700, 770].filter((y) => y < bottom - 50)) ell(g, 450, y, 11, 11, '#d9b040', '#a8842a', { lw: 4 });
          if (bottom > 700) line(g, [[452, 640], [520, 690, 590, 652]], 5, '#d9b040');
          line(g, [[450, 520], [450, bottom - 30]], 5, C.vestD);
        } else {
          line(g, [[450, 330], [450, bottom]], 6, '#141318'); for (const y of [520, 620, 720].filter((y) => y < bottom - 30)) ell(g, 470, y, 10, 10, '#141318', null, { lw: 3 });
          blob(g, [[390, 320], [450, 300], [510, 320], [480, 440], [450, 470], [420, 440]], '#f4f1ea', '#d7d1c4', { sx: 0.5, lw: 6 });   // the white collar
          poly(g, [[436, 330], [464, 330], [470, 420], [450, 450], [430, 420]], '#141318', null, { lw: 4 });       // the black tie
        }
      }
      ell(g, 450, 312, 66, 30, sd, null, { lw: 6 });
      // arms, by pose (sleeves rolled to the elbow by day)
      const arm = (a, b, c, hands = true) => {
        if (night || black) limb(g, a, b, c, 104, 88, 78, sleeve, sleeveD);
        else { limb(g, a, b, b, 104, 96, 90, sleeve, sleeveD); limb(g, b, [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], c, 82, 74, 68, s, sd); }
        if (hands) ell(g, c[0], c[1] + 6, 44, 40, s, sd);
      };
      if (pose === 'stand' || pose === 'sit') {
        const hy = pose === 'sit' ? 640 : 790;
        arm([300, 370], [250, 560], [300, hy]); arm([600, 370], [650, 560], [600, hy]);
      } else if (pose === 'hold') {                                // his right hand up high (a fist; the paw is its own card)
        arm([300, 370], [250, 560], [300, 790]);
        arm([600, 370], [700, 250], [720, 110], false); hand(g, 720, 96, 1.05, s, sd, { fist: true });
      } else if (pose === 'reach') {                               // reaching out and down to the fire on his right (screen left)
        arm([300, 370], [180, 480], [70, 600], false); hand(g, 66, 604, 1.0, s, sd, { flip: true });
        arm([600, 370], [650, 560], [600, 790]);
      } else if (pose === 'kneel') {                               // on his knees, both hands down on the floor, groping
        arm([300, 370], [230, 560], [190, 760], false); hand(g, 186, 770, 1.0, s, sd, { flip: true });
        arm([600, 370], [680, 560], [720, 770], false); hand(g, 724, 780, 1.0, s, sd);
      } else if (pose === 'grab') {                                // both arms out, holding her back
        arm([300, 370], [180, 480], [110, 560], false); hand(g, 104, 560, 1.0, s, sd, { flip: true });
        arm([600, 370], [520, 520], [380, 540], false); hand(g, 376, 540, 1.0, s, sd, { flip: true });
      } else if (pose === 'clutch') {                              // the spent paw clutched to his chest in his right hand
        arm([300, 370], [250, 560], [300, 790]);
        arm([600, 370], [680, 560], [560, 470], false); hand(g, 556, 462, 1.0, s, sd, { fist: true });
      } else if (pose === 'kneelhold') {                           // on his knees, the paw held up in his right hand
        arm([300, 370], [230, 560], [190, 760], false); hand(g, 186, 770, 1.0, s, sd, { flip: true });
        arm([600, 370], [690, 260], [700, 140], false); hand(g, 700, 128, 1.05, s, sd, { fist: true });
      }
    }), drop);
  });
}

// ================================================================== THE MOTHER
// A round, warm old woman: grey hair under a white frilled cap, rosy cheeks. Day: a teal dress, a cream apron and a
// mustard shawl. Night: a white nightgown and the shawl. Black: mourning.
export function motherHead(face = 'laugh') {
  return cached('mh' + face, () => headOf(canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.mother, hair = '#b9b4ae', hairD = '#948f89', hx = 320, hy = 384;
    // hair behind, the face, hair over the temples, the frilled cap on top
    blob(g, [[hx - 170, hy - 60], [hx - 180, hy + 80], [hx - 140, hy + 140], [hx + 140, hy + 140], [hx + 180, hy + 80], [hx + 170, hy - 60]], hair, hairD);
    blob(g, [[hx - 150, hy - 120], [hx + 150, hy - 120], [hx + 162, hy + 60], [hx + 104, hy + 190], [hx - 104, hy + 190], [hx - 162, hy + 60]], s, sd, { sx: 0.72 });
    blob(g, [[hx - 160, hy - 10], [hx - 170, hy - 110], [hx - 60, hy - 170], [hx, hy - 120], [hx - 80, hy - 100], [hx - 130, hy - 40]], hair, hairD);
    blob(g, [[hx + 160, hy - 10], [hx + 170, hy - 110], [hx + 60, hy - 170], [hx, hy - 120], [hx + 80, hy - 100], [hx + 130, hy - 40]], hair, hairD);
    const frills = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.04 + 0.92 * i / 14), r = 196 + (i % 2) * 22; frills.push([hx + Math.cos(a) * r, hy - 120 + Math.sin(a) * r * 0.62]); }
    blob(g, [...frills, [hx + 180, hy - 96], [hx, hy - 150], [hx - 180, hy - 96]], '#fbf8f0', '#d9d2c2', { sx: 0.55 });
    line(g, [[hx - 170, hy - 106], [hx, hy - 150, hx + 170, hy - 106]], 6, '#d9d2c2');
    if (face === 'back') {                                         // from behind: her hair gathered into a bun under the cap
      blob(g, [[hx - 158, hy - 120], [hx + 158, hy - 120], [hx + 170, hy + 60], [hx + 110, hy + 190], [hx - 110, hy + 190], [hx - 170, hy + 60]], hair, hairD, { sx: 0.6 });
      for (const x of [-130, -78, -26, 26, 78, 130]) line(g, [[hx + x * 0.9, hy + 182], [hx + x * 1.05, hy + 40, hx + x * 0.3, hy - 64]], 5, hairD);   // swept up
      ell(g, hx, hy - 70, 60, 40, hair, hairD); line(g, [[hx - 34, hy - 78], [hx + 2, hy - 56, hx + 36, hy - 76]], 4, hairD);       // the bun, high, under the cap
      blob(g, [...frills, [hx + 180, hy - 96], [hx, hy - 150], [hx - 180, hy - 96]], '#fbf8f0', '#d9d2c2', { sx: 0.55 });
      return;
    }
    const E = (o) => { eye(g, hx - 62, hy + 8, 46, { skin: s, irisCol: '#4f7a56', ...o }); eye(g, hx + 62, hy + 8, 46, { skin: s, irisCol: '#4f7a56', ...o }); };
    const B = (l, r, b = -0.12) => { brow(g, hx - 112, hy - 50 + l[0], hx - 24, hy - 50 + l[1], 22, hairD, b); brow(g, hx + 24, hy - 50 + r[1], hx + 112, hy - 50 + r[0], 22, hairD, -b); };
    const cheeks = (a = 0.5) => { ell(g, hx - 112, hy + 84, 30, 18, `rgba(236,112,104,${a})`, null, { lw: 0 }); ell(g, hx + 112, hy + 84, 30, 18, `rgba(236,112,104,${a})`, null, { lw: 0 }); };
    line(g, [[hx - 4, hy + 56], [hx + 18, hy + 88, hx - 6, hy + 94]], 7);
    if (face === 'laugh') {
      shutEye(g, hx - 62, hy + 12, 32); shutEye(g, hx + 62, hy + 12, 32); B([-8, 2], [-8, 2]); cheeks(0.6);
      blob(g, [[hx - 50, hy + 128], [hx + 50, hy + 128], [hx + 30, hy + 166], [hx - 30, hy + 166]], '#6a2a2a', null);
    } else if (face === 'worry') {
      E({ look: [-0.5, 0.1], lid: 0.12 }); B([16, -10], [16, -10], 0.12); cheeks(0.3);
      line(g, [[hx - 22, hy + 146], [hx, hy + 138, hx + 22, hy + 146]], 7);
    } else if (face === 'shock') {
      E({ look: [0, 0], iris: 0.42, pupil: 0.45, wide: 0.95 }); B([-36, -30], [-36, -30], -0.2); cheeks(0.2);
      ell(g, hx, hy + 150, 26, 34, '#5a1f24');
      hand(g, hx - 150, hy + 140, 1.0, s, sd); hand(g, hx + 150, hy + 140, 1.0, s, sd, { flip: true });     // hands at her cheeks
    } else if (face === 'grief') {
      shutEye(g, hx - 62, hy + 14, 32, false, 9); shutEye(g, hx + 62, hy + 14, 32, false, 9); B([14, -16], [14, -16], 0.14);
      line(g, [[hx - 36, hy + 160], [hx - 12, hy + 146], [hx + 12, hy + 156], [hx + 36, hy + 146]], 7);
      tear(g, hx - 70, hy + 60); tear(g, hx + 74, hy + 76, 0.9);
    } else if (face === 'wild') {
      E({ look: [0.1, -0.1], iris: 0.4, pupil: 0.42, wide: 0.97 }); B([-26, -44], [-26, -44], 0.12);
      blob(g, [[hx - 54, hy + 124], [hx + 54, hy + 124], [hx + 40, hy + 186], [hx - 40, hy + 186]], '#5a1f24', null);
      line(g, [[hx - 40, hy + 132], [hx + 40, hy + 132]], 7, '#f4f1ea');
      for (const [x, y] of [[-200, 40], [190, -20], [-190, -90]]) line(g, [[hx + x, hy + y], [hx + x + (x < 0 ? -30 : 30), hy + y - 30]], 6);   // loose wisps
    } else if (face === 'hope') {
      E({ look: [0.2, -0.3], iris: 0.5, wide: 0.92 }); B([-24, -6], [-24, -6], -0.16); cheeks(0.5);
      blob(g, [[hx - 40, hy + 136], [hx + 40, hy + 136], [hx + 24, hy + 160], [hx - 24, hy + 160]], '#6a2a2a', null);
      tear(g, hx - 62, hy + 70, 0.8);
    } else if (face === 'wail') {
      shutEye(g, hx - 62, hy + 10, 32, false, 10); shutEye(g, hx + 62, hy + 10, 32, false, 10); B([20, -26], [20, -26], 0.18);
      ell(g, hx, hy + 158, 40, 42, '#5a1f24'); tear(g, hx - 80, hy + 70); tear(g, hx + 84, hy + 80, 1.1); tear(g, hx - 110, hy + 130, 0.8);
    } else {                                                       // 'calm'
      E({ look: [0, 0.1], lid: 0.3 }); B([0, 0], [0, 0]); cheeks(0.45);
      line(g, [[hx - 30, hy + 144], [hx, hy + 158, hx + 30, hy + 144]], 7);
    }
  })));
}
const M_DAY = { dress: '#2f6a6e', dressD: '#22504f', apron: '#f3ecdc', apronD: '#d8cfba', shawl: '#d9a441', shawlD: '#b5842c' };
export function motherBody(pose = 'stand', outfit = 'day') {
  return cached(`mb${pose}${outfit}`, () => {
    const drop = pose === 'sit' ? 250 : 0;
    return bodyOf(bodyCanvas((g) => {
      const [s, sd] = SK.mother, night = outfit === 'night', black = outfit === 'black';
      const dress = night ? '#f4f1ea' : black ? '#2b2a30' : M_DAY.dress, dressD = night ? '#d7d1c4' : black ? '#1d1c22' : M_DAY.dressD;
      const shawl = black ? '#3a3940' : M_DAY.shawl, shawlD = black ? '#26252b' : M_DAY.shawlD;
      const lean = pose === 'run' ? 60 : 0;
      // feet under a long skirt
      if (pose !== 'sit') { rr(g, 330, 1100, 120, 56, 26, '#4a3326', '#33231a'); rr(g, 452, 1100, 120, 56, 26, '#4a3326', '#33231a'); }
      else { rr(g, 320, 850, 120, 56, 26, '#4a3326', '#33231a'); rr(g, 460, 850, 120, 56, 26, '#4a3326', '#33231a'); }
      const hem = pose === 'sit' ? 870 : 1120;
      blob(g, [[310 + lean, 340], [450 + lean, 304], [590 + lean, 340], [640, 600], [700, hem], [200, hem], [260, 600]], dress, dressD, { sx: 0.7 });
      if (!night && !black) blob(g, [[350, 560], [550, 560], [580, hem - 60], [320, hem - 60]], M_DAY.apron, M_DAY.apronD, { sx: 0.6 });
      if (night) for (let i = 0; i < 5; i++) line(g, [[300 + i * 70, 640], [280 + i * 80, hem - 20]], 4, dressD);
      // the shawl over her shoulders, knotted at the front
      blob(g, [[280 + lean, 350], [450 + lean, 310], [620 + lean, 350], [650 + lean * 0.5, 520], [450 + lean * 0.7, 620], [250 + lean * 0.5, 520]], shawl, shawlD, { sx: 0.6 });
      for (let i = 0; i < 7; i++) line(g, [[260 + lean * 0.5 + i * 30, 520 + Math.abs(3 - i) * -10 + i * 14], [262 + lean * 0.5 + i * 30, 560 + i * 12]], 4, shawlD);
      ell(g, 450 + lean, 318, 62, 28, sd, null, { lw: 6 });
      const arm = (a, b, c) => { limb(g, a, b, c, 96, 84, 74, night ? dress : shawl, night ? dressD : shawlD); ell(g, c[0], c[1] + 4, 40, 36, s, sd); };
      if (pose === 'stand') { arm([310, 380], [300, 560], [400, 640]); arm([590, 380], [600, 560], [500, 640]); }
      else if (pose === 'sit') {                                   // knitting in her lap: two needles, a ball of wool
        arm([310, 380], [300, 520], [410, 600]); arm([590, 380], [600, 520], [490, 600]);
        line(g, [[380, 540], [520, 660]], 7, '#c9b08a'); line(g, [[520, 540], [380, 660]], 7, '#c9b08a');
        ell(g, 450, 640, 60, 34, '#c74a3a', '#a33a2c'); ell(g, 600, 760, 44, 40, '#c74a3a', '#a33a2c');
      } else if (pose === 'cry') { arm([310, 380], [280, 520], [400, 360]); arm([590, 380], [620, 520], [500, 360]); }   // hands up at her face
      else if (pose === 'run') { arm([370, 380], [250, 420], [150, 360]); arm([650, 380], [760, 360], [850, 300]); }      // arms out, running
      else if (pose === 'reach') { arm([310, 380], [300, 560], [380, 660]); arm([590, 360], [630, 120], [640, -150]); }   // one arm straight up (the top bolt)
      else if (pose === 'clasp') { arm([310, 380], [320, 560], [440, 600]); arm([590, 380], [580, 560], [460, 600]); }    // hands clasped (the grave)
      else if (pose === 'back') {                                  // from behind, in the doorway: the shawl across her back, arms at her sides
        arm([310, 380], [290, 560], [330, 760]); arm([590, 380], [610, 560], [570, 760]);
        blob(g, [[270, 350], [450, 330], [630, 350], [600, 520], [450, 700], [300, 520]], shawl, shawlD, { sx: 0.6 });
      }
    }), drop);
  });
}

// ================================================================== TOM
// Their son: about twenty, freckles, a big grin, chestnut hair under a blue flat cap; a white shirt with the sleeves
// rolled, brown braces and trousers, boots, and a long red knitted scarf (the scarf the machines catch).
export function tomHead(face = 'grin') {
  return cached('th' + face, () => headOf(canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.tom, hair = '#7a4a26', hairD = '#5e3618', cap = '#3a5a8c', capD = '#2c4570', hx = 320, hy = 384;
    ell(g, hx - 162, hy + 24, 32, 44, s, sd, { sx: 0.4 }); ell(g, hx + 162, hy + 24, 32, 44, s, sd, { sx: 0.3 });
    blob(g, [[hx - 150, hy - 110], [hx + 150, hy - 110], [hx + 158, hy + 60], [hx + 96, hy + 196], [hx - 96, hy + 196], [hx - 158, hy + 60]], s, sd, { sx: 0.72 });
    for (const [x, y, r] of [[-150, -60, 34], [-120, -96, 36], [140, -64, 34], [118, -98, 34], [-170, -10, 26], [168, -14, 24]]) ell(g, hx + x, hy + y, r, r * 0.9, hair, hairD);
    // the flat cap, tilted, its brim over his left brow
    blob(g, [[hx - 186, hy - 96], [hx - 150, hy - 200], [hx - 20, hy - 236], [hx + 140, hy - 210], [hx + 196, hy - 130], [hx + 170, hy - 90], [hx, hy - 120]], cap, capD, { sx: 0.6 });
    blob(g, [[hx - 200, hy - 96], [hx - 40, hy - 126], [hx + 120, hy - 110], [hx + 150, hy - 82], [hx - 20, hy - 70], [hx - 190, hy - 68]], capD, '#1f3354', { sx: 0.5 });
    ell(g, hx - 6, hy - 222, 14, 10, capD, null, { lw: 5 });
    // freckles
    for (const [x, y] of [[-96, 70], [-120, 84], [-80, 92], [-108, 106], [96, 70], [120, 84], [80, 92], [108, 106], [-20, 56], [20, 56]]) ell(g, hx + x, hy + y, 6, 6, '#c47a4a', null, { lw: 0 });
    line(g, [[hx - 2, hy + 50], [hx + 22, hy + 86, hx - 6, hy + 92]], 7);
    const E = (o) => { eye(g, hx - 60, hy + 6, 48, { skin: s, irisCol: '#6b4423', ...o }); eye(g, hx + 60, hy + 6, 48, { skin: s, irisCol: '#6b4423', ...o }); };
    const B = (l, r, b = -0.12) => { brow(g, hx - 112, hy - 52 + l[0], hx - 22, hy - 52 + l[1], 26, hair, b); brow(g, hx + 22, hy - 52 + r[1], hx + 112, hy - 52 + r[0], 26, hair, -b); };
    if (face === 'grin') {
      E({ look: [0.1, 0.05], lid: 0.12 }); B([-8, 0], [-8, 0]);
      blob(g, [[hx - 70, hy + 120], [hx + 70, hy + 120], [hx + 40, hy + 166], [hx - 40, hy + 166]], '#ffffff', null);
      line(g, [[hx - 70, hy + 120], [hx, hy + 128, hx + 70, hy + 120]], 7); line(g, [[hx - 70, hy + 120], [hx, hy + 172, hx + 70, hy + 120]], 8);
    } else if (face === 'laugh') {
      shutEye(g, hx - 60, hy + 10, 34); shutEye(g, hx + 60, hy + 10, 34); B([-14, -4], [-14, -4]);
      blob(g, [[hx - 64, hy + 116], [hx + 64, hy + 116], [hx + 40, hy + 182], [hx - 40, hy + 182]], '#6a2a2a', null);
      rr(g, hx - 50, hy + 118, 100, 18, 6, '#ffffff', null, { lw: 4 });
    } else {                                                       // 'wink'
      shutEye(g, hx - 60, hy + 10, 34); eye(g, hx + 60, hy + 6, 48, { skin: s, irisCol: '#6b4423', look: [-0.2, 0] }); B([-2, 8], [-22, -10]);
      line(g, [[hx - 60, hy + 130], [hx, hy + 160, hx + 66, hy + 120]], 8);
    }
  })));
}
export function tomBody(pose = 'stand') {
  return cached('tb' + pose, () => bodyOf(bodyCanvas((g) => {
    const [s, sd] = SK.tom, shirt = '#f4f1ea', shirtD = '#d7d1c4', trou = '#6b4a2e', trouD = '#4f3520', boot = '#3a2a20', bootD = '#271b14', red = '#d8443a', redD = '#b03128';
    const walk = pose === 'walk';
    const lx = walk ? [[400, 860], [330, 1000], [300, 1110], [500, 860], [560, 1000], [600, 1110]] : [[385, 860], [380, 1000], [385, 1110], [515, 860], [520, 1000], [515, 1110]];
    limb(g, lx[0], lx[1], lx[2], 112, 100, 92, trou, trouD); limb(g, lx[3], lx[4], lx[5], 112, 100, 92, trou, trouD);
    rr(g, lx[2][0] - 80, 1090, 150, 70, 30, boot, bootD); rr(g, lx[5][0] - 70, 1090, 150, 70, 30, boot, bootD);
    blob(g, [[290, 340], [450, 304], [610, 340], [640, 560], [620, 880], [280, 880], [260, 560]], shirt, shirtD, { sx: 0.66 });
    rr(g, 284, 800, 332, 90, 20, trou, trouD);                                                           // trousers up to the waist
    for (const x of [360, 540]) line(g, [[x, 340], [x + (x < 450 ? 6 : -6), 820]], 16, '#7a5232');      // braces
    ell(g, 450, 312, 62, 28, sd, null, { lw: 6 });
    // the red scarf round his neck, one long end down his front
    blob(g, [[350, 300], [450, 280], [550, 300], [560, 350], [450, 370], [340, 350]], red, redD, { sx: 0.5 });
    blob(g, [[500, 340], [560, 350], [580, 620], [520, 640]], red, redD, { sx: 0.5 });
    for (const y of [420, 500, 580]) line(g, [[512, y], [568, y + 8]], 5, redD);
    const arm = (a, b, c, h = true) => { limb(g, a, b, b, 100, 94, 88, shirt, shirtD); limb(g, b, [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], c, 80, 72, 66, s, sd); if (h) ell(g, c[0], c[1] + 6, 42, 38, s, sd); };
    if (pose === 'stand') { arm([300, 370], [260, 560], [330, 700]); arm([600, 370], [640, 560], [570, 700]); }          // thumbs in his braces
    else if (pose === 'laugh') { arm([300, 370], [230, 560], [380, 680]); arm([600, 370], [670, 560], [520, 680]); }    // hands on his belly
    else if (pose === 'wave') { arm([300, 370], [250, 560], [300, 780]); arm([600, 370], [720, 260], [760, 100], false); hand(g, 764, 90, 1.0, s, sd); }
    else if (walk) { arm([300, 370], [240, 560], [210, 740]); arm([600, 370], [680, 540], [720, 700]); }
  })));
}

// ================================================================== THE SAILOR
// An old sailor home from the sea: a navy peaked cap with an anchor badge, a full white beard, heavy brows, a weathered
// face and a red nose; a navy pea coat with brass buttons.
export function sailorHead(face = 'tale') {
  return cached('sh' + face, () => headOf(canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.sailor, wh = '#f0ede6', whD = '#cfc9be', navy = '#253a5e', navyD = '#1a2a45', hx = 320, hy = 372;
    ell(g, hx - 160, hy + 10, 32, 44, s, sd, { sx: 0.4 }); ell(g, hx + 160, hy + 10, 32, 44, s, sd, { sx: 0.3 });
    blob(g, [[hx - 146, hy - 110], [hx + 146, hy - 110], [hx + 154, hy + 40], [hx + 100, hy + 160], [hx - 100, hy + 160], [hx - 154, hy + 40]], s, sd, { sx: 0.72 });
    for (const [x, y] of [[-110, 20], [110, 20]]) line(g, [[hx + x - 26, hy + y + 40], [hx + x, hy + y + 30, hx + x + 26, hy + y + 40]], 5, sd);   // weathered lines
    // the beard: full, from ear to ear, down over his chest
    blob(g, [[hx - 160, hy + 10], [hx - 120, hy + 70], [hx - 60, hy + 90], [hx, hy + 84], [hx + 60, hy + 90], [hx + 120, hy + 70], [hx + 160, hy + 10], [hx + 176, hy + 140], [hx + 110, hy + 236], [hx, hy + 262], [hx - 110, hy + 236], [hx - 176, hy + 140]], wh, whD, { sx: 0.6 });
    for (const [x, y] of [[-90, 150], [-30, 190], [40, 170], [100, 140], [0, 230]]) line(g, [[hx + x, hy + y], [hx + x + 8, hy + y + 30]], 4, whD);
    // the peaked cap: crown, band, black peak, gold anchor badge
    blob(g, [[hx - 178, hy - 100], [hx - 160, hy - 210], [hx, hy - 246], [hx + 160, hy - 210], [hx + 178, hy - 100], [hx, hy - 120]], navy, navyD, { sx: 0.6 });
    rr(g, hx - 170, hy - 126, 340, 42, 14, '#1b2236', null, { lw: 7 });
    blob(g, [[hx - 176, hy - 88], [hx, hy - 98], [hx + 176, hy - 88], [hx + 150, hy - 56], [hx, hy - 64], [hx - 150, hy - 56]], '#151821', '#0c0e14', { sx: 0.5 });
    { const ax = hx, ay = hy - 166; line(g, [[ax, ay - 26], [ax, ay + 24]], 9, '#e0b040'); line(g, [[ax - 22, ay - 12], [ax + 22, ay - 12]], 8, '#e0b040');
      line(g, [[ax - 24, ay + 6], [ax, ay + 30, ax + 24, ay + 6]], 8, '#e0b040'); ell(g, ax, ay - 32, 8, 8, '#e0b040', null, { lw: 4 }); }
    ell(g, hx, hy + 54, 32, 28, '#d9705c', '#b8553f', { sx: 0.6 });   // the red nose
    const E = (o) => { eye(g, hx - 64, hy - 6, 42, { skin: s, irisCol: '#3f6a8a', ...o }); eye(g, hx + 64, hy - 6, 42, { skin: s, irisCol: '#3f6a8a', ...o }); };
    const B = (l, r, b = -0.1) => { brow(g, hx - 126, hy - 62 + l[0], hx - 22, hy - 62 + l[1], 40, wh, b); brow(g, hx + 22, hy - 62 + r[1], hx + 126, hy - 62 + r[0], 40, wh, -b); };
    if (face === 'tale') { E({ look: [0.5, 0.35], lid: 0.42 }); B([0, 10], [0, 10], -0.04); }
    else if (face === 'grim') { E({ look: [0, 0.05], lid: 0.36, iris: 0.5 }); B([-4, 26], [-4, 26], 0.08); line(g, [[hx - 30, hy + 112], [hx + 30, hy + 112]], 8, whD); }
    else { E({ look: [0, 0], iris: 0.42, pupil: 0.45, wide: 0.95 }); B([-30, -24], [-30, -24], -0.18); ell(g, hx, hy + 118, 22, 20, '#5a1f24'); }   // 'warn'
  })));
}
export function sailorBody(pose = 'sit') {
  return cached('sb' + pose, () => bodyOf(bodyCanvas((g) => {
    const [s, sd] = SK.sailor, coat = '#253a5e', coatD = '#1a2a45', trou = '#5f6470', trouD = '#464a54', boot = '#2a2220', bootD = '#1a1412';
    if (pose === 'sit') {
      limb(g, [380, 640], [372, 720], [370, 870], 124, 110, 100, trou, trouD); limb(g, [520, 640], [528, 720], [530, 870], 124, 110, 100, trou, trouD);
      rr(g, 296, 850, 156, 70, 30, boot, bootD); rr(g, 456, 850, 156, 70, 30, boot, bootD);
    } else {
      limb(g, [385, 860], [380, 1000], [385, 1110], 124, 110, 100, trou, trouD); limb(g, [515, 860], [520, 1000], [515, 1110], 124, 110, 100, trou, trouD);
      rr(g, 300, 1090, 160, 74, 30, boot, bootD); rr(g, 450, 1090, 160, 74, 30, boot, bootD);
    }
    const bottom = pose === 'sit' ? 700 : 900;
    blob(g, [[276, 340], [450, 296], [624, 340], [666, 560], [660, bottom], [240, bottom], [234, 560]], coat, coatD, { sx: 0.7 });
    blob(g, [[380, 320], [450, 380], [520, 320], [560, 360], [450, 470], [340, 360]], '#1d2d49', null, { lw: 6 });    // the collar
    for (const y of [480, 560, 640].filter((y) => y < bottom - 20)) for (const x of [400, 500]) ell(g, x, y, 13, 13, '#e0b040', '#b08a28', { lw: 4 });
    ell(g, 450, 312, 66, 30, sd, null, { lw: 6 });
    const arm = (a, b, c, h = true) => { limb(g, a, b, c, 116, 100, 90, coat, coatD); if (h) ell(g, c[0], c[1] + 6, 48, 44, s, sd); };
    if (pose === 'sit') { arm([290, 380], [230, 560], [350, 640]); arm([610, 380], [670, 560], [550, 640]); }        // hands on his knees
    else if (pose === 'throw') { arm([290, 380], [250, 560], [300, 800]); arm([610, 380], [740, 360], [860, 420], false); hand(g, 868, 424, 1.1, s, sd); }   // flinging it away
    else { arm([290, 380], [250, 560], [300, 800]); arm([610, 380], [650, 560], [600, 800]); }
  }), pose === 'sit' ? 244 : 0));
}

// ================================================================== THE CLERK (the man from the factory)
// Thin and pale, black hair parted and slicked, a thin moustache, sad eyes; a black frock coat, a grey waistcoat, a
// black top hat (on his head at the gate; in his hands indoors).
export function clerkHead(face = 'sorry', hat = true) {
  return cached(`ch${face}${hat}`, () => headOf(canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK.clerk, hair = '#1f1c22', hx = 320, hy = 396;
    ell(g, hx - 136, hy + 20, 28, 42, s, sd, { sx: 0.4 }); ell(g, hx + 136, hy + 20, 28, 42, s, sd, { sx: 0.3 });
    blob(g, [[hx - 124, hy - 120], [hx + 124, hy - 120], [hx + 134, hy + 70], [hx + 80, hy + 210], [hx - 80, hy + 210], [hx - 134, hy + 70]], s, sd, { sx: 0.72 });
    if (hat) {
      rr(g, hx - 120, hy - 330, 240, 230, 22, '#1d1c22', '#111015', { sx: 0.5 });
      rr(g, hx - 120, hy - 150, 240, 30, 8, '#4a4652', null, { lw: 6 });
      blob(g, [[hx - 190, hy - 104], [hx, hy - 118], [hx + 190, hy - 104], [hx + 176, hy - 82], [hx, hy - 92], [hx - 176, hy - 82]], '#1d1c22', '#111015', { sx: 0.5 });
    } else {
      blob(g, [[hx - 136, hy - 40], [hx - 130, hy - 140], [hx - 40, hy - 176], [hx + 120, hy - 156], [hx + 140, hy - 60], [hx + 100, hy - 110], [hx - 60, hy - 120]], hair, '#0f0d11', { sx: 0.6 });
      line(g, [[hx - 50, hy - 168], [hx - 40, hy - 122]], 5, '#5a5660');
    }
    const E = (o) => { eye(g, hx - 54, hy + 2, 38, { skin: s, irisCol: '#4a4a52', ...o }); eye(g, hx + 54, hy + 2, 38, { skin: s, irisCol: '#4a4a52', ...o }); };
    const B = (l, r, b) => { brow(g, hx - 98, hy - 46 + l[0], hx - 22, hy - 46 + l[1], 18, hair, b); brow(g, hx + 22, hy - 46 + r[1], hx + 98, hy - 46 + r[0], 18, hair, -b); };
    line(g, [[hx - 2, hy + 44], [hx + 16, hy + 90, hx - 8, hy + 96]], 6);
    line(g, [[hx - 50, hy + 122], [hx, hy + 112, hx + 50, hy + 122]], 8, hair);   // the thin moustache
    if (face === 'sorry') { E({ look: [0.2, 0.55], lid: 0.42 }); B([14, -10], [14, -10], 0.12); line(g, [[hx - 24, hy + 158], [hx, hy + 150, hx + 24, hy + 158]], 6); }
    else { E({ look: [0, 0.1], lid: 0.3 }); B([4, 4], [4, 4], 0); line(g, [[hx - 24, hy + 156], [hx + 24, hy + 156]], 6); }   // 'grave'
  })));
}
export function clerkBody(pose = 'hat') {
  return cached('cb' + pose, () => bodyOf(bodyCanvas((g) => {
    const [s, sd] = SK.clerk, coat = '#2a2a30', coatD = '#1c1c22', trou = '#3a3a42', trouD = '#2a2a30';
    limb(g, [400, 860], [396, 1000], [400, 1110], 96, 86, 80, trou, trouD); limb(g, [500, 860], [504, 1000], [500, 1110], 96, 86, 80, trou, trouD);
    rr(g, 324, 1092, 140, 62, 26, '#141318', null); rr(g, 446, 1092, 140, 62, 26, '#141318', null);
    blob(g, [[300, 340], [450, 304], [600, 340], [630, 560], [650, 980], [450, 940], [250, 980], [270, 560]], coat, coatD, { sx: 0.7 });   // the frock coat
    blob(g, [[400, 330], [450, 316], [500, 330], [490, 600], [410, 600]], '#6e6e78', '#55555e', { sx: 0.5, lw: 6 });
    blob(g, [[404, 306], [450, 296], [496, 306], [480, 380], [450, 400], [420, 380]], '#f4f1ea', '#d7d1c4', { sx: 0.5, lw: 6 });
    poly(g, [[440, 320], [460, 320], [466, 420], [450, 440], [434, 420]], '#141318', null, { lw: 4 });
    ell(g, 450, 312, 56, 26, sd, null, { lw: 6 });
    const arm = (a, b, c, h = true) => { limb(g, a, b, c, 96, 84, 76, coat, coatD); if (h) ell(g, c[0], c[1] + 4, 38, 34, s, sd); };
    if (pose === 'hat') {                                           // holding his top hat to his chest
      arm([310, 380], [280, 560], [390, 600]); arm([590, 380], [620, 560], [510, 600]);
      rr(g, 360, 430, 180, 170, 18, '#1d1c22', '#111015', { sx: 0.5 }); blob(g, [[330, 600], [450, 590], [570, 600], [560, 624], [450, 616], [340, 624]], '#1d1c22', null);
      ell(g, 380, 590, 38, 34, s, sd); ell(g, 520, 590, 38, 34, s, sd);
    } else if (pose === 'give') {                                   // holding out the envelope
      arm([310, 380], [280, 560], [320, 780]);
      arm([590, 380], [700, 480], [800, 470], false); hand(g, 806, 470, 0.9, s, sd);
      rr(g, 760, 380, 150, 100, 6, '#efe6cf', '#d6caa8', { lw: 6 });
    } else if (pose === 'knock') {                                  // one hand raised to the door
      arm([310, 380], [280, 560], [320, 780]);
      arm([590, 380], [700, 360], [740, 220], false); hand(g, 744, 210, 0.9, s, sd, { fist: true });
    } else {                                                        // 'stand': arms at his sides
      arm([310, 380], [280, 560], [320, 780]); arm([590, 380], [620, 560], [580, 780]);
    }
  })));
}

// ================================================================== THE MAN WITH THE MOLE (a cameo) and two workers
// Season 1's thief (CLAUDE.md, the user's call of 17 Nov), hidden once among the workers at the factory gate: a maroon
// flat cap with its brim showing, the mole on his left cheek (screen right), stubble, a grey jacket.
export function workerHead(kind = 'mole') {
  return cached('wh' + kind, () => headOf(canvasFor(HW, HW, 9, (g) => {
    const [s, sd] = SK[kind === 'mole' ? 'mole' : kind], hx = 320, hy = 384;
    const cap = kind === 'mole' ? '#7a1f2b' : kind === 'w1' ? '#5a4a3a' : '#6b6e74', capD = kind === 'mole' ? '#5a1520' : kind === 'w1' ? '#43372a' : '#50535a';
    ell(g, hx - 156, hy + 24, 30, 42, s, sd, { sx: 0.4 }); ell(g, hx + 156, hy + 24, 30, 42, s, sd, { sx: 0.3 });
    blob(g, [[hx - 146, hy - 110], [hx + 146, hy - 110], [hx + 154, hy + 60], [hx + 96, hy + 196], [hx - 96, hy + 196], [hx - 154, hy + 60]], s, sd, { sx: 0.72 });
    if (kind === 'mole') {
      for (const k of [-1, 1]) blob(g, [[hx + k * 150, hy - 40], [hx + k * 162, hy - 100], [hx + k * 120, hy - 96], [hx + k * 124, hy - 30]], '#2a1d18', '#1a120e');
      for (let i = 0; i < 40; i++) { const a = Math.PI * (0.14 + 0.72 * (i / 40)), r = 112 + (i % 3) * 12; ell(g, hx + Math.cos(a) * r * 0.8, hy + 74 + Math.sin(a) * r * 0.85, 3, 3, '#6e5a4e', null, { lw: 0 }); }
      ell(g, hx + 92, hy + 70, 13, 13, '#3a2418', null, { lw: 3 });   // the mole: his left cheek
    }
    blob(g, [[hx - 176, hy - 96], [hx - 146, hy - 196], [hx, hy - 226], [hx + 146, hy - 196], [hx + 176, hy - 96], [hx, hy - 116]], cap, capD, { sx: 0.6 });
    blob(g, [[hx - 186, hy - 96], [hx, hy - 120], [hx + 186, hy - 96], [hx + 170, hy - 66], [hx, hy - 82], [hx - 170, hy - 66]], capD, null, { sx: 0.5 });
    const E = (o) => { eye(g, hx - 58, hy + 6, 40, { skin: s, irisCol: '#4a3a2a', ...o }); eye(g, hx + 58, hy + 6, 40, { skin: s, irisCol: '#4a3a2a', ...o }); };
    E({ look: kind === 'mole' ? [0.6, 0] : [0, 0.1], lid: 0.3 });
    brow(g, hx - 104, hy - 44, hx - 22, hy - 40, 22, '#2a1d18', -0.08); brow(g, hx + 22, hy - 40, hx + 104, hy - 44, 22, '#2a1d18', 0.08);
    line(g, [[hx - 2, hy + 48], [hx + 18, hy + 84, hx - 6, hy + 90]], 7);
    line(g, [[hx - 34, hy + 140], [hx, hy + 148, hx + 34, hy + 134]], 7);
  })));
}
export function workerBody(kind = 'mole') {
  return cached('wb' + kind, () => bodyOf(bodyCanvas((g) => {
    const [s, sd] = SK[kind === 'mole' ? 'mole' : kind], jk = kind === 'mole' ? '#6b6e74' : kind === 'w1' ? '#6a5236' : '#4e5a6a', jkD = kind === 'mole' ? '#50535a' : kind === 'w1' ? '#4f3c26' : '#3a4452';
    limb(g, [400, 860], [340, 1000], [310, 1110], 108, 96, 88, '#4a4038', '#352d27'); limb(g, [500, 860], [560, 1000], [590, 1110], 108, 96, 88, '#4a4038', '#352d27');
    rr(g, 232, 1090, 150, 66, 28, '#2a2220', null); rr(g, 520, 1090, 150, 66, 28, '#2a2220', null);
    blob(g, [[290, 340], [450, 304], [610, 340], [646, 560], [636, 890], [264, 890], [254, 560]], jk, jkD, { sx: 0.66 });
    blob(g, [[400, 320], [450, 400], [500, 320]], '#e8dcc4', null, { lw: 6 });
    ell(g, 450, 312, 60, 28, sd, null, { lw: 6 });
    limb(g, [300, 370], [240, 560], [214, 740], 104, 90, 80, jk, jkD); ell(g, 212, 750, 40, 36, s, sd);
    limb(g, [600, 370], [670, 540], [712, 700], 104, 90, 80, jk, jkD); ell(g, 714, 710, 40, 36, s, sd);
    if (kind !== 'mole') { rr(g, 690, 690, 90, 70, 12, '#8a8f96', '#6b7078', { lw: 6 }); line(g, [[700, 690], [735, 650, 770, 690]], 6); }   // a lunch tin
  })));
}

// ================================================================== THE PAW
// A dried monkey's paw, held up palm to the viewer: a leathery palm, long knuckled fingers with pale claws, a cuff of dry
// fur at the wrist bound with twine. Three fingers stand up on frame 0, fanned like a "3" (index, middle, ring); the
// thumb is folded across the palm and the little finger folded down. One finger folds shut with each wish, ring first, so
// the last one standing is the index, pointing up. A fold is drawn front-on: each joint bends toward the viewer, so a
// finger's segments shorten (cos of the bend) and swing a little sideways (a hint of perspective), and the folded
// segments come down over the palm, their backs to us. curl[i]: 0 straight .. 1 folded (ring, middle, index).
// holder: null (on its own), 'sailor' or 'father' (a human hand grips the wrist from below, the sleeve behind it).
// The canvas is 1024 x 1024; the wrist is at (512, 840), the fingertips at y ~70 when straight, the holder's grip below.
const PAW = { c: '#8a5c3b', d: '#66432a', hi: '#a8774f', back: '#7a5032', line: '#2e1c12', nail: '#ecdcae', nailD: '#c8b583', fur: '#8a6a46', furD: '#664c30', twine: '#c9a86a', twineD: '#9c7f48' };
const DEG = Math.PI / 180;
// one finger: base (x, y), fan angle th (0 = straight up), segment lengths and widths, curl, the fold's sideways lean
function finger(g, x, y, th, lens, widths, curl, lean = 0.2, folds = [88, 96, 78]) {
  const ux = Math.sin(th), uy = -Math.cos(th), vx = Math.cos(th), vy = Math.sin(th);    // up the finger, across it
  let px = x, py = y, al = 0;
  const segs = [];
  for (let i = 0; i < 3; i++) {
    al += folds[i] * curl * DEG;
    const L = lens[i], ca = Math.cos(al), sa = Math.sin(al);
    const nx = px + ux * L * ca + vx * L * sa * lean, ny = py + uy * L * ca + vy * L * sa * lean;
    segs.push({ x0: px, y0: py, x1: nx, y1: ny, w0: widths[i] * (1 + 0.12 * sa), w1: widths[i + 1] * (1 + 0.12 * sa), down: ca < -0.05, al });
    px = nx; py = ny;
  }
  const quad = (q, grow) => (p) => {
    let dx = q.x1 - q.x0, dy = q.y1 - q.y0; const d = Math.hypot(dx, dy);
    if (d < 1e-3) { dx = ux; dy = uy; } else { dx /= d; dy /= d; }
    const nx = -dy, ny = dx;
    p.moveTo(q.x0 + nx * (q.w0 / 2 + grow), q.y0 + ny * (q.w0 / 2 + grow)); p.lineTo(q.x1 + nx * (q.w1 / 2 + grow), q.y1 + ny * (q.w1 / 2 + grow));
    p.lineTo(q.x1 - nx * (q.w1 / 2 + grow), q.y1 - ny * (q.w1 / 2 + grow)); p.lineTo(q.x0 - nx * (q.w0 / 2 + grow), q.y0 - ny * (q.w0 / 2 + grow)); p.closePath();
  };
  const knob = (x0, y0, r) => ellP(x0, y0, r, r);
  // each segment with its ink under it; a folded segment (pointing down, its back to us) in the darker back colour
  for (const q of segs) {
    g.save(); g.fillStyle = PAW.line;
    g.beginPath(); quad(q, 8)(g); g.fill(); g.beginPath(); knob(q.x0, q.y0, q.w0 / 2 + 8)(g); g.fill(); g.beginPath(); knob(q.x1, q.y1, q.w1 / 2 + 8)(g); g.fill();
    g.restore();
    const col = q.down ? PAW.back : PAW.c;
    fill(g, quad(q, 0), col, { lw: 0 }); fill(g, knob(q.x0, q.y0, q.w0 / 2), col, { lw: 0 }); fill(g, knob(q.x1, q.y1, q.w1 / 2), col, { lw: 0 });
    // its shade down the right side, a highlight down the left, and the knuckle's wrinkles
    let dx = q.x1 - q.x0, dy = q.y1 - q.y0; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const nx = -dy, ny = dx, sh = q.down ? -1 : 1;
    if (d > 12) {
      line(g, [[q.x0 - nx * q.w0 * 0.24 * sh, q.y0 - ny * q.w0 * 0.24 * sh], [q.x1 - nx * q.w1 * 0.24 * sh, q.y1 - ny * q.w1 * 0.24 * sh]], Math.max(5, q.w1 * 0.3), PAW.d);
      line(g, [[q.x0 + nx * q.w0 * 0.22 * sh + dx * 8, q.y0 + ny * q.w0 * 0.22 * sh + dy * 8], [q.x1 + nx * q.w1 * 0.22 * sh - dx * 8, q.y1 + ny * q.w1 * 0.22 * sh - dy * 8]], Math.max(3, q.w1 * 0.14), PAW.hi);
    }
    for (const k of [-0.3, 0, 0.3]) line(g, [[q.x0 + nx * q.w0 * (k - 0.22) + dx * 4, q.y0 + ny * q.w0 * (k - 0.22) + dy * 4], [q.x0 + nx * q.w0 * (k + 0.16) + dx * 12, q.y0 + ny * q.w0 * (k + 0.16) + dy * 12]], 4, PAW.line);
  }
  // the claw, while the tip still faces up or out (folded, it's hidden against the palm)
  const t = segs[2];
  if (t.al < 120 * DEG) {
    let dx = t.x1 - t.x0, dy = t.y1 - t.y0; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const a = Math.atan2(dy, dx), tw = t.w1, k = Math.max(0.35, Math.cos(t.al) * 0.65 + 0.35);
    g.save(); g.translate(t.x1, t.y1); g.rotate(a); g.scale(k, 1);
    fill(g, (p) => { p.moveTo(-tw * 0.1, -tw * 0.5); p.quadraticCurveTo(tw * 0.9, -tw * 0.45, tw * 1.35, 0); p.quadraticCurveTo(tw * 0.9, tw * 0.45, -tw * 0.1, tw * 0.5); p.closePath(); }, PAW.nail, { shade: PAW.nailD, box: [-tw * 0.1, -tw * 0.5, tw * 1.35, tw * 0.5], lw: 5 });
    g.restore();
  }
}
export function pawCanvas(curl = [0, 0, 0], holder = null, c = null) {
  const out = c || cv(1024, 1024), g = out.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, out.width, out.height);
  LW = 9; g.lineJoin = 'round'; g.lineCap = 'round';
  g.save(); g.scale(out.width / 1024, out.height / 1024);
  const wx = 512, wy = 840;
  if (holder) {                                                      // the holder's sleeve behind the wrist
    const H = holder === 'sailor' ? { cuff: '#253a5e', cuffD: '#1a2a45' } : { cuff: '#efe6d2', cuffD: '#d4c7ab' };
    blob(g, [[300, 1100], [330, 980], [520, 960], [720, 990], [740, 1100]], H.cuff, H.cuffD, { sx: 0.6 });
  }
  // the fur cuff, the twine round it
  blob(g, [[wx - 120, wy + 40], [wx - 132, wy - 60], [wx - 80, wy - 104], [wx + 60, wy - 108], [wx + 128, wy - 70], [wx + 136, wy + 34], [wx + 70, wy + 76], [wx - 60, wy + 78]], PAW.fur, PAW.furD, { sx: 0.6 });
  for (let i = 0; i < 11; i++) line(g, [[wx - 120 + i * 24, wy - 80 + (i % 2) * 8], [wx - 128 + i * 24, wy - 118 - (i % 3) * 8]], 7, PAW.furD);
  for (const y of [wy - 30, wy + 6]) { line(g, [[wx - 128, y], [wx, y + 16, wx + 132, y]], 16, PAW.line); line(g, [[wx - 128, y], [wx, y + 16, wx + 132, y]], 9, PAW.twine); }
  // the folded little finger behind the palm's right edge
  finger(g, wx + 128, wy - 300, 26 * DEG, [100, 76, 60], [52, 44, 36, 28], 1, 0.5);
  // the palm: broad, leathery, its knuckles across the top
  const palm = [[wx - 118, wy - 90], [wx - 150, wy - 220], [wx - 152, wy - 330], [wx - 112, wy - 392], [wx - 30, wy - 412], [wx + 60, wy - 410], [wx + 130, wy - 380], [wx + 160, wy - 300], [wx + 140, wy - 180], [wx + 112, wy - 90]];
  blob(g, palm, PAW.c, PAW.d, { sx: 0.62, lw: 10 });
  line(g, [[wx - 96, wy - 250], [wx - 10, wy - 290, wx + 110, wy - 270]], 5, PAW.line);                // two creases, no more
  line(g, [[wx - 60, wy - 120], [wx - 40, wy - 210, wx + 10, wy - 280]], 5, PAW.line);
  // the three standing fingers, fanned: ring (right), middle, index (left)
  finger(g, wx + 92, wy - 388, 13 * DEG, [138, 108, 82], [62, 52, 42, 32], curl[0], 0.26);
  finger(g, wx + 4, wy - 410, 0, [154, 120, 90], [64, 54, 44, 33], curl[1], 0.22);
  finger(g, wx - 88, wy - 392, -13 * DEG, [140, 110, 84], [62, 52, 42, 32], curl[2], 0.18);
  // the thumb, laid across the foot of the palm toward the folded little finger
  finger(g, wx - 146, wy - 150, 68 * DEG, [104, 86, 66], [64, 54, 44, 34], 0.22, 0.1, [40, 50, 40]);
  if (holder) {                                                       // the holder's fingers wrapped round the wrist, in front
    const H = holder === 'sailor' ? SK.sailor : SK.father;
    for (let i = 0; i < 4; i++) rr(g, wx - 142 + i * 70, wy + 2 + Math.abs(i - 1.5) * 8, 74, 128, 34, H[0], H[1]);
    blob(g, [[wx + 128, wy + 50], [wx + 196, wy - 40], [wx + 232, wy + 20], [wx + 176, wy + 128]], H[0], H[1]);
  }
  g.restore();
  return out;
}

// ================================================================== THE SHADOW PLAY (firelight on the parlour wall)
// Dark silhouettes with soft edges: the first owner holding the paw up, then fallen; the sorcerer over the paw.
export function shadowCanvas(kind = 'man') {
  return cached('sw' + kind, () => {
    const c = cv(900, 1200), g = c.getContext('2d');
    g.filter = 'blur(6px)'; g.fillStyle = '#000000';
    const sh = (pts) => { g.beginPath(); blobP(pts)(g); g.fill(); };
    if (kind === 'man') {                                              // a man, arm raised, the paw's three fingers up
      sh([[380, 1180], [360, 820], [300, 560], [330, 420], [450, 380], [560, 420], [590, 560], [540, 820], [520, 1180]]);
      g.beginPath(); g.arc(450, 300, 92, 0, TAU); g.fill();
      sh([[540, 440], [640, 300], [690, 170], [720, 160], [700, 320], [600, 480]]);
      for (const [x, y, r] of [[690, 70, 0.05], [716, 60, 0], [740, 76, -0.08]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillRect(-9, -70, 18, 90); g.restore(); }
      g.beginPath(); g.ellipse(712, 140, 40, 46, 0, 0, TAU); g.fill();
    } else if (kind === 'fallen') {                                    // the same man, crumpled on the ground
      sh([[160, 1180], [200, 1040], [380, 990], [600, 1000], [760, 1060], [800, 1180]]);
      g.beginPath(); g.arc(250, 1000, 80, 0, TAU); g.fill();
      sh([[620, 1100], [760, 1080], [860, 1130], [840, 1180], [640, 1180]]);
    } else {                                                           // the sorcerer: a tall pointed hood, arms raised, sparks
      sh([[260, 1180], [300, 700], [360, 420], [450, 120], [540, 420], [600, 700], [640, 1180]]);
      sh([[360, 520], [200, 380], [120, 240], [160, 220], [260, 360], [400, 470]]);
      sh([[540, 520], [700, 380], [780, 240], [740, 220], [640, 360], [500, 470]]);
      for (const [x, y] of [[140, 200], [760, 200]]) { g.beginPath(); g.ellipse(x, y, 34, 40, 0, 0, TAU); g.fill(); }
      g.beginPath(); g.ellipse(450, 210, 46, 60, 0, 0, TAU); g.fill();   // the paw, held up between his hands
      for (const [x, y] of [[450, 150], [476, 148], [424, 154]]) g.fillRect(x - 7, y - 64, 14, 70);
    }
    return c;
  });
}

// ================================================================== PROPS with words (English, our own wording)
export function envelopeCanvas() {
  return cached('env', () => {
    const c = cv(1024, 680), g = c.getContext('2d'); LW = 10;
    rr(g, 20, 20, 984, 640, 26, '#efe6cf', '#d6caa8', { lw: 12, sx: 0.4 });
    line(g, [[30, 40], [512, 360], [994, 40]], 10, '#c9bb94');
    g.fillStyle = '#2a1d16'; g.textAlign = 'center'; g.font = '800 220px Fraunces'; g.fillText('£200', 512, 560);
    ell(g, 512, 330, 62, 62, '#a8302c', '#7e1f1c', { lw: 8 });     // a red wax seal
    return c;
  });
}
export function signCanvas(txt, dir = -1) {
  return cached('sign' + txt + dir, () => {
    const c = cv(1200, 300), g = c.getContext('2d'); LW = 10;
    const pts = dir < 0 ? [[30, 150], [170, 20], [1170, 20], [1170, 280], [170, 280]] : [[1170, 150], [1030, 20], [30, 20], [30, 280], [1030, 280]];
    poly(g, pts, '#f1e2b8', '#d4c08e', { lw: 12, sx: 0.3 });
    g.fillStyle = '#2a1d16'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 104px Fraunces';
    const w = g.measureText(txt).width, k = Math.min(1, 900 / w);
    g.save(); g.translate(dir < 0 ? 680 : 520, 158); g.scale(k, 1); g.fillText(txt, 0, 0); g.restore();
    return c;
  });
}
export function clockFace(hour = 12, minute = 0) {
  const c = cv(512, 512), g = c.getContext('2d'); LW = 8;
  ell(g, 256, 256, 236, 236, '#f6efdc', '#ddd2b4', { lw: 14, sx: 0.3 });
  g.fillStyle = '#2a1d16'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 48px Fraunces';
  for (let h = 1; h <= 12; h++) { const a = h / 12 * TAU - Math.PI / 2; g.save(); g.translate(256 + Math.cos(a) * 172, 258 + Math.sin(a) * 172); g.scale(0.78, 1); g.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][h - 1], 0, 0); g.restore(); }
  const ha = ((hour % 12) + minute / 60) / 12 * TAU - Math.PI / 2, ma = minute / 60 * TAU - Math.PI / 2;
  line(g, [[256, 256], [256 + Math.cos(ha) * 110, 256 + Math.sin(ha) * 110]], 18, '#2a1d16');
  line(g, [[256, 256], [256 + Math.cos(ma) * 160, 256 + Math.sin(ma) * 160]], 11, '#2a1d16');
  ell(g, 256, 256, 18, 18, '#2a1d16', null, { lw: 0 });
  return c;
}
// Tom's portrait in a frame, for the mantel
export function portraitCanvas() {
  return cached('portrait', () => {
    const c = cv(400, 500), g = c.getContext('2d'); LW = 8;
    rr(g, 10, 10, 380, 480, 30, '#8a6a3a', '#6a4e28', { lw: 10 }); rr(g, 50, 50, 300, 400, 150, '#e8dcc0', '#cfc2a2', { lw: 6 });
    g.save(); g.beginPath(); g.roundRect(50, 50, 300, 400, 150); g.clip(); g.drawImage(tomHead('grin').c, 10, 60, 380, 380); g.restore();
    return c;
  });
}
