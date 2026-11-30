// Reel 57's cast, drawn in code in the 3D-set trial's look (the brief, 29 Nov): clean dark outlines (a thick one round
// the silhouette, thinner ones inside), flat colour with one soft shade, big heads (about a third of the height), big
// eyes and strong eyebrows carrying one feeling per face per line. No white die-cut border and no grain (55's paper()
// is not used). Everyone here is invented for this reel; nothing is traced or taken from the references.
// Each drawing is painted once onto a canvas and stands in the lit 3D set as a card. Faces change by swapping the whole
// canvas, never by animating inside it.

const TAU = Math.PI * 2;
export const INK = '#1d1820';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ------------------------------------------------------------------ paths (each builds a path on g; the caller fills)
export const pEll = (x, y, rx, ry, rot = 0) => (g) => g.ellipse(x, y, rx, ry, rot, 0, TAU);
export const pPoly = (pts) => (g) => { g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); };
export const pRR = (x, y, w, h, r) => (g) => g.roundRect(x, y, w, h, r);
// a smooth closed shape through the points (quadratic midpoints); a point [x, y, 1] is a sharp corner
export const pBlob = (pts) => (g) => {
  const n = pts.length, m = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const s = m(n - 1); g.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const e = m(i); if (pts[i][2]) { g.lineTo(pts[i][0], pts[i][1]); g.lineTo(e[0], e[1]); } else g.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); }
  g.closePath();
};
// an arm or leg: one smooth tapered shape from s through the bend b to the end e, widths ws, wb, we
export const pLimb = (s, b, e, ws, wb, we) => (g) => {
  const n = 16, at = (u) => { const a = 1 - u; return [a * a * s[0] + 2 * a * u * b[0] + u * u * e[0], a * a * s[1] + 2 * a * u * b[1] + u * u * e[1]]; };
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = at(u), q = at(Math.min(1, u + 0.01)), r0 = at(Math.max(0, u - 0.01));
    let dx = q[0] - r0[0], dy = q[1] - r0[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const r = (u < 0.5 ? ws + (wb - ws) * u * 2 : wb + (we - wb) * (u - 0.5) * 2) / 2;
    L.push([p[0] - dy * r, p[1] + dx * r]); R.push([p[0] + dy * r, p[1] - dx * r]);
  }
  g.moveTo(L[0][0], L[0][1]); for (const p of L.slice(1)) g.lineTo(p[0], p[1]);
  // round end caps
  const ang = Math.atan2(R[n][1] - L[n][1], R[n][0] - L[n][0]);
  g.arc(e[0], e[1], we / 2, ang + Math.PI, ang, true);
  for (const p of R.reverse()) g.lineTo(p[0], p[1]);
  const a0 = Math.atan2(L[0][1] - R[n][1], L[0][0] - R[n][0]);
  g.arc(s[0], s[1], ws / 2, a0 + Math.PI, a0, true);
  g.closePath();
};

// ------------------------------------------------------------------ painting
// fill: flat colour. o.shade: the one soft shade, on the side away from the light (upper left), made by filling the
// shape in the shade colour and then the base colour shifted toward the light, softened a little. o.lw: the inner ink
// line (0 for none).
export function part(g, path, fill, o = {}) {
  g.save();
  g.beginPath(); path(g); g.fillStyle = o.shade ?? fill; g.fill();
  if (o.shade) {
    g.save(); g.beginPath(); path(g); g.clip();
    g.translate(o.dx ?? -11, o.dy ?? -10);
    if ((o.soft ?? 2.5) > 0) g.filter = `blur(${o.soft ?? 2.5}px)`;
    g.beginPath(); path(g); g.fillStyle = fill; g.fill();
    g.restore();
  }
  if ((o.lw ?? 5) > 0) { g.beginPath(); path(g); g.lineWidth = o.lw ?? 5; g.strokeStyle = o.ink ?? INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  g.restore();
}
export function stroke(g, pts, w = 5, col = INK) {
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.stroke(); g.restore();
}
export function curve(g, p0, c, p1, w = 5, col = INK) {
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(c[0], c[1], p1[0], p1[1]); g.stroke(); g.restore();
}
export function dot(g, x, y, r, col = INK) { g.save(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); }

// ------------------------------------------------------------------ the safe-line checker's marks (tools/safecheck.mjs)
// Only while the checker runs (window.__SAFE): which pixels of a figure are its head (with its hat or hood), or a prop
// the story names (a horn, a gauntlet, the gold), found by comparing the canvas before and after that part is drawn. In
// every render __SAFE is unset and these return at once, so no pixel changes.
export function markBegin(g) { if (!window.__SAFE) return; const c = g.canvas; c.__mb = g.getImageData(0, 0, c.width, c.height).data; }
export function markEnd(g, name) {
  const c = g.canvas; if (!window.__SAFE || !c.__mb) return;
  const a = c.__mb, b = g.getImageData(0, 0, c.width, c.height).data, marks = c.__marks || (c.__marks = {});
  const m = marks[name] || (marks[name] = new Uint8Array(c.width * c.height));
  for (let i = 0, p = 0; i < b.length; i += 4, p++) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) m[p] = 1;
  c.__mb = null;
}
// a figure's marks carried onto its outlined canvas: each grown by the silhouette's ink line where that line lies outside
function growMarks(a, outer) {
  const w = a.width, h = a.height, src = a.getContext('2d').getImageData(0, 0, w, h).data, res = {};
  for (const [name, m] of Object.entries(a.__marks)) {
    const mc = cv(w, h), mg = mc.getContext('2d'), im = mg.createImageData(w, h);
    for (let p = 0; p < m.length; p++) if (m[p]) im.data[p * 4 + 3] = 255;
    mg.putImageData(im, 0, 0);
    const gc = cv(w, h), gg = gc.getContext('2d');
    for (const r of [outer, outer * 0.5]) for (let k = 0; k < 24; k++) { const an = (k / 24) * TAU; gg.drawImage(mc, Math.cos(an) * r, Math.sin(an) * r); }
    const gd = gg.getImageData(0, 0, w, h).data, o = new Uint8Array(w * h);
    for (let p = 0; p < o.length; p++) o[p] = m[p] || (gd[p * 4 + 3] > 0 && src[p * 4 + 3] < 128) ? 1 : 0;
    res[name] = o;
  }
  return res;
}

// a figure: drawn flat, then a thick ink line grown round its whole silhouette (outer px), so the outside edge is
// bolder than the lines inside, as in a cartoon
export function figure(w, h, draw, outer = 8) {
  const a = cv(w, h); draw(a.getContext('2d'), w, h);
  const s = cv(w, h), gs = s.getContext('2d');
  for (const r of [outer, outer * 0.5]) for (let k = 0; k < 24; k++) { const an = (k / 24) * TAU; gs.drawImage(a, Math.cos(an) * r, Math.sin(an) * r); }
  gs.globalCompositeOperation = 'source-in'; gs.fillStyle = INK; gs.fillRect(0, 0, w, h);
  const out = cv(w, h), g = out.getContext('2d');
  g.drawImage(s, 0, 0); g.drawImage(a, 0, 0);
  if (a.__marks) out.__marks = growMarks(a, outer);
  return out;
}
export function mirror(c) {
  const m = cv(c.width, c.height), g = m.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0);
  if (c.__marks) { const w = c.width; m.__marks = {}; for (const [k, v] of Object.entries(c.__marks)) { const o = new Uint8Array(v.length); for (let p = 0; p < v.length; p++) if (v[p]) o[p - (p % w) + (w - 1 - (p % w))] = 1; m.__marks[k] = o; } }
  return m;
}

// ------------------------------------------------------------------ faces
// eyes: [x, y] centres; r: radius; look: [-1..1, -1..1]; open: 1 open, 0.5 half-lidded, 1.2 wide; pupil: its size
export function eyes(g, pts, r, look = [0, 0], open = 1, pupil = 0.62, lid = null) {
  for (const [x, y, s = 1] of pts) {
    const rx = r * 0.86 * s, ry = r * open;
    part(g, pEll(x, y, rx, ry), '#fffdf7', { lw: 4.5 });
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.clip();
    const px = x + look[0] * rx * 0.42, py = y + look[1] * ry * 0.42;
    dot(g, px, py, r * pupil * s, '#2a1c16');
    dot(g, px - r * 0.2, py - r * 0.24, r * 0.17, 'rgba(255,255,255,0.95)');
    if (lid) { g.fillStyle = lid; g.fillRect(x - rx - 2, y - ry - 2, rx * 2 + 4, ry * (1 - open) + ry * 0.55); }
    g.restore();
    if (lid) stroke(g, [[x - rx, y - ry * 0.45], [x + rx, y - ry * 0.45]], 4.5);
  }
}
// a brow: a thick ink bar from a to b, bent by bend
export const brow = (g, a, b, bend = 0, w = 11, col = INK) => curve(g, a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - bend], b, w, col);

// ================================================================================== WREN
// About ten, from Ashby (village 2). A mustard-yellow knitted hood with a bobble, black curls spilling out round her
// face, a green scarf with fringed ends, a rust-brown coat to the knee, dark boots; warm brown skin, rosy cheeks in the
// cold. Her lantern is drawn separately (lantern()) so the set can light it.
// pose: 'sit' (on the snow, knees up, looking up) | 'bust' (head and shoulders, the slate of dragon drawings held in her
//       lap: pass slate=true) | 'blanket' (standing, wrapped in a grey blanket) | 'folded' (standing, arms folded)
// face: 'eager' | 'wonder' | 'horror' | 'sad' | 'flat'
const W_SKIN = '#b8794f', W_SKIN_D = '#9a6040', W_HOOD = '#e8b331', W_HOOD_D = '#c78f1c', W_SCARF = '#2a8f9a', W_SCARF_D = '#1f6f78',
  W_COAT = '#b5532e', W_COAT_D = '#8f3c1f', W_HAIR = '#2a1d1a', W_BOOT = '#3b2b26', W_BOOT_D = '#2a1e1a', W_CHEEK = 'rgba(232,96,92,0.42)';

function wrenHead(g, hx, hy, face, look) {
  markBegin(g);
  // the hood's back and its point with the bobble (behind the head)
  part(g, pBlob([[hx - 186, hy + 50], [hx - 192, hy - 96], [hx - 124, hy - 200], [hx - 10, hy - 238], [hx + 106, hy - 228], [hx + 186, hy - 150], [hx + 204, hy - 30], [hx + 188, hy + 80], [hx, hy + 110]]), W_HOOD, { shade: W_HOOD_D, dx: -18, dy: -14 });
  part(g, pBlob([[hx + 66, hy - 214], [hx + 162, hy - 266], [hx + 244, hy - 252], [hx + 222, hy - 200], [hx + 162, hy - 182]]), W_HOOD, { shade: W_HOOD_D });   // the point, flopped over
  part(g, pEll(hx + 248, hy - 242, 32, 30), '#fff4dc', { shade: '#e3cfa6' });                                                         // the bobble
  // a few curls escaping at the sides
  for (const [dx, dy, r] of [[-150, 30, 28], [-140, 74, 24], [150, 30, 28], [140, 74, 22]]) part(g, pEll(hx + dx, hy + dy, r, r), W_HAIR, { lw: 4 });
  // the face: big and round, warm brown, its one shade on the right
  part(g, pBlob([[hx - 140, hy - 30], [hx - 124, hy - 112], [hx, hy - 132], [hx + 124, hy - 112], [hx + 142, hy - 30], [hx + 130, hy + 62], [hx + 66, hy + 122], [hx, hy + 132], [hx - 66, hy + 122], [hx - 130, hy + 62]]), W_SKIN, { shade: W_SKIN_D, dx: -22, dy: -16, soft: 3 });
  // the fringe of curls over the forehead
  for (const [dx, dy, r] of [[-84, -104, 30], [-30, -118, 31], [30, -118, 31], [84, -104, 30]]) part(g, pEll(hx + dx, hy + dy, r, r * 0.86), W_HAIR, { lw: 4 });
  // the hood's knitted rim round the face
  g.save(); g.beginPath(); g.ellipse(hx, hy - 4, 166, 166, 0, Math.PI * 0.96, Math.PI * 2.04); g.lineWidth = 30; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 21; g.strokeStyle = W_HOOD_D; g.stroke(); g.restore();
  for (let k = 0; k <= 14; k++) { const a = Math.PI * (1.0 + 1.0 * k / 14); stroke(g, [[hx + Math.cos(a) * 158, hy - 4 + Math.sin(a) * 158], [hx + Math.cos(a) * 174, hy - 4 + Math.sin(a) * 174]], 3.5, 'rgba(29,24,32,0.5)'); }
  // cheeks, nose
  part(g, pEll(hx - 84, hy + 54, 28, 17), W_CHEEK, { lw: 0, soft: 0 }); part(g, pEll(hx + 84, hy + 54, 28, 17), W_CHEEK, { lw: 0, soft: 0 });
  part(g, pBlob([[hx - 14, hy + 18], [hx, hy - 4], [hx + 16, hy + 18], [hx + 14, hy + 36], [hx - 14, hy + 36]]), W_SKIN_D, { lw: 4 });
  const E = [[hx - 58, hy - 20], [hx + 58, hy - 20]];
  if (face === 'eager') {
    eyes(g, E, 38, look ?? [0.1, -0.7], 1.06, 0.58);
    brow(g, [hx - 96, hy - 82], [hx - 26, hy - 90], 12, 13); brow(g, [hx + 26, hy - 90], [hx + 96, hy - 82], 12, 13);
    part(g, pBlob([[hx - 40, hy + 66], [hx + 40, hy + 66], [hx + 22, hy + 98], [hx - 22, hy + 98]]), '#7a2a2a', { lw: 4.5 });   // an open smile
    part(g, pRR(hx - 26, hy + 67, 52, 10, 3), '#fffdf7', { lw: 0 });
  } else if (face === 'wonder') {
    eyes(g, E, 42, look ?? [0, -0.85], 1.18, 0.48);
    brow(g, [hx - 98, hy - 98], [hx - 26, hy - 108], 16, 13); brow(g, [hx + 26, hy - 108], [hx + 98, hy - 98], 16, 13);
    part(g, pEll(hx, hy + 80, 20, 27), '#7a2a2a', { lw: 4.5 });                                                                 // a small O
  } else if (face === 'horror') {                                                                                             // the peak: the film's one big face
    eyes(g, E.map(([x, y]) => [x, y - 6]), 48, look ?? [0, 0.15], 1.22, 0.26);
    brow(g, [hx - 108, hy - 84], [hx - 30, hy - 122], -10, 15); brow(g, [hx + 30, hy - 122], [hx + 108, hy - 84], -10, 15);     // up and pinched in
    part(g, pBlob([[hx - 48, hy + 60], [hx + 48, hy + 60], [hx + 40, hy + 116], [hx, hy + 126], [hx - 40, hy + 116]]), '#5e1f22', { lw: 4.5 });
    part(g, pRR(hx - 36, hy + 61, 72, 12, 3), '#fffdf7', { lw: 0 });
  } else if (face === 'sad') {
    eyes(g, E.map(([x, y]) => [x, y + 2]), 36, look ?? [0, 0.6], 0.72, 0.6, W_SKIN_D);
    brow(g, [hx - 94, hy - 62], [hx - 28, hy - 82], -6, 13); brow(g, [hx + 28, hy - 82], [hx + 94, hy - 62], -6, 13);
    curve(g, [hx - 28, hy + 88], [hx, hy + 72], [hx + 28, hy + 88], 6);
  } else {                                                                                                                    // 'flat': unimpressed
    eyes(g, E, 36, look ?? [0.2, 0], 0.56, 0.6, W_SKIN_D);
    brow(g, [hx - 96, hy - 62], [hx - 26, hy - 62], 0, 14); brow(g, [hx + 26, hy - 62], [hx + 96, hy - 62], 0, 14);
    stroke(g, [[hx - 28, hy + 82], [hx + 28, hy + 78]], 7);
  }
  markEnd(g, 'head');
}
// a chalk dragon, side on, facing right: body, neck, head, two wings, a curled tail, a puff of fire
function chalkDragon(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.ellipse(0, 0, 30, 15, 0, 0, TAU); g.stroke();                                  // body
  g.beginPath(); g.moveTo(24, -6); g.quadraticCurveTo(40, -22, 46, -36); g.stroke();             // neck
  g.beginPath(); g.ellipse(52, -40, 11, 7, -0.3, 0, TAU); g.stroke();                            // head
  g.beginPath(); g.moveTo(-6, -12); g.lineTo(-20, -48); g.lineTo(4, -30); g.lineTo(14, -44); g.lineTo(14, -12); g.stroke();   // wings
  g.beginPath(); g.moveTo(-28, 4); g.quadraticCurveTo(-52, 14, -50, -4); g.quadraticCurveTo(-48, -14, -40, -8); g.stroke();   // tail
  for (const [dx, dy] of [[-14, 14], [10, 14]]) { g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx, dy + 12); g.stroke(); }          // legs
  g.strokeStyle = 'rgba(255,170,80,0.95)';
  for (const d of [-7, 0, 7]) { g.beginPath(); g.moveTo(64, -44); g.lineTo(86, -46 + d); g.stroke(); }                         // fire
  g.restore();
}
function wrenScarf(g, x, y) {
  part(g, pBlob([[x - 120, y - 16], [x - 40, y - 34], [x + 40, y - 34], [x + 120, y - 16], [x + 116, y + 34], [x, y + 46], [x - 116, y + 34]]), W_SCARF, { shade: W_SCARF_D });
  for (let k = -5; k <= 5; k++) stroke(g, [[x + k * 20, y - 24], [x + k * 20 + 4, y + 30]], 3, 'rgba(29,24,32,0.35)');
}
export function wren(pose = 'bust', face = 'eager', o = {}) {
  if (pose === 'bust') {
    // the coat runs on well below the frame of any close-up (the card goes into the snow she sits on), so a framing that
    // keeps her whole head inside the safe lines never shows the card's cut edge
    return figure(700, 1100, (g) => {
      // shoulders in the coat, the scarf, then the head; the slate held up to her chest
      part(g, pBlob([[86, 1100], [100, 760], [120, 560], [210, 470], [350, 450], [490, 470], [580, 560], [600, 760], [614, 1100]]), W_COAT, { shade: W_COAT_D });
      stroke(g, [[350, 520], [350, 1100]], 5);
      for (const y of [580, 650, 720, 790, 860, 930, 1000]) part(g, pEll(372, y, 11, 11), '#e9d29a', { lw: 3.5 });
      // the scarf's long end down her front
      part(g, pBlob([[400, 470], [450, 480], [470, 640], [430, 700], [392, 640]]), W_SCARF, { shade: W_SCARF_D });
      for (let k = 0; k < 5; k++) stroke(g, [[400 + k * 14, 690 - k * 2], [396 + k * 14, 728]], 5, W_SCARF_D);
      wrenScarf(g, 350, 462);
      wrenHead(g, 350, 300, face, o.look);
      if (o.slate) {
        // her sleeves, up from her sides to the slate's corners (the mittens floated without them: the third fresh
        // review); part of her coat, not of the slate the checker measures
        g.save(); g.translate(0, -100);
        part(g, pLimb([136, 930], [150, 790], [206, 664], 66, 60, 52), W_COAT, { shade: W_COAT_D });
        part(g, pLimb([564, 930], [550, 790], [494, 664], 66, 60, 52), W_COAT, { shade: W_COAT_D });
        g.restore();
        markBegin(g);
        // the slate in her lap: a dark board in a wooden frame with chalk dragons
        g.save(); g.translate(0, -100);                                                                        // held up to her chest
        part(g, pRR(190, 590, 320, 200, 14), '#8a5a35', { shade: '#6e4426' });
        part(g, pRR(212, 610, 276, 160, 8), '#2f3640', { lw: 4 });
        // two chalk dragons, a big one and a little one, and a few stars
        chalkDragon(g, 290, 706, 1.35, 'rgba(245,242,232,0.95)');
        chalkDragon(g, 418, 664, 0.8, 'rgba(245,242,232,0.95)');
        for (const [sx, sy] of [[240, 636], [454, 724], [372, 626]]) { stroke(g, [[sx - 7, sy], [sx + 7, sy]], 3, 'rgba(245,242,232,0.8)'); stroke(g, [[sx, sy - 7], [sx, sy + 7]], 3, 'rgba(245,242,232,0.8)'); }
        // her mittens on the frame
        part(g, pEll(212, 640, 30, 26), W_SCARF, { shade: W_SCARF_D }); part(g, pEll(488, 640, 30, 26), W_SCARF, { shade: W_SCARF_D });
        g.restore();
        markEnd(g, 'slate');
      }
    });
  }
  if (pose === 'sit') {
    // sitting on the snow, knees up, arms round them, face turned up to the sky; seen three-quarter from the front
    return figure(720, 960, (g) => {
      // the coat, a wide bell on the snow: she sits with her knees drawn up under it
      part(g, pBlob([[120, 930], [150, 700], [240, 560], [370, 530], [500, 560], [590, 700], [620, 930], [370, 950]]), W_COAT, { shade: W_COAT_D, dx: -20, dy: -14 });
      // her boots poking out at the hem
      part(g, pBlob([[230, 960], [236, 900], [320, 896], [330, 960]]), W_BOOT, { shade: W_BOOT_D });
      part(g, pBlob([[410, 960], [416, 896], [500, 900], [506, 960]]), W_BOOT, { shade: W_BOOT_D });
      // the knees' bumps under the coat, and her mittens resting on them
      curve(g, [250, 760], [300, 700], [360, 750], 5); curve(g, [380, 750], [440, 700], [490, 760], 5);
      part(g, pLimb([196, 620], [200, 740], [300, 734], 66, 60, 54), W_COAT, { shade: W_COAT_D });
      part(g, pLimb([544, 620], [540, 740], [440, 734], 66, 60, 54), W_COAT, { shade: W_COAT_D });
      if (o.slate) {
        // the slate of chalk dragons in her lap, propped on her knees, her mittens on its frame
        markBegin(g);
        part(g, pRR(250, 640, 240, 150, 12), '#8a5a35', { shade: '#6e4426' });
        part(g, pRR(266, 655, 208, 120, 7), '#2f3640', { lw: 4 });
        chalkDragon(g, 330, 726, 1.0, 'rgba(245,242,232,0.95)');
        chalkDragon(g, 424, 694, 0.6, 'rgba(245,242,232,0.95)');
        markEnd(g, 'slate');
        part(g, pEll(262, 722, 34, 28), W_SCARF, { shade: W_SCARF_D }); part(g, pEll(478, 722, 34, 28), W_SCARF, { shade: W_SCARF_D });
      } else { part(g, pEll(316, 734, 36, 30), W_SCARF, { shade: W_SCARF_D }); part(g, pEll(424, 734, 36, 30), W_SCARF, { shade: W_SCARF_D }); }
      wrenScarf(g, 370, 528);
      wrenHead(g, 370, 340, face, o.look ?? [0.05, -0.9]);
    });
  }
  if (pose === 'blanket') {
    // standing, wrapped in a grey wool blanket to the ankles, only her face and boots showing
    return figure(620, 1080, (g) => {
      part(g, pBlob([[200, 1070], [214, 1010], [290, 1006], [296, 1070]]), W_BOOT, { shade: W_BOOT_D });
      part(g, pBlob([[316, 1070], [322, 1006], [400, 1010], [410, 1070]]), W_BOOT, { shade: W_BOOT_D });
      part(g, pBlob([[110, 1030], [126, 640], [180, 470], [310, 420], [440, 470], [496, 640], [512, 1030], [310, 1046]]), '#4f6f8a', { shade: '#3c566d' });
      for (const y of [560, 680, 800, 920]) stroke(g, [[140, y], [482, y + 10]], 9, 'rgba(240,226,190,0.7)');               // the blanket's cream stripes
      stroke(g, [[318, 560], [304, 1036]], 6);                                                                               // where it wraps closed
      part(g, pEll(296, 600, 30, 26), W_SCARF, { shade: W_SCARF_D }); part(g, pEll(338, 640, 30, 26), W_SCARF, { shade: W_SCARF_D });   // her mittens holding it
      wrenHead(g, 310, 310, face, o.look);
    });
  }
  if (pose === 'stand') {
    // standing beside her father at the gate by day, hands clasped in front of her, worried
    return figure(620, 1080, (g) => {
      part(g, pLimb([250, 820], [246, 920], [240, 1010], 74, 66, 60), W_COAT_D, { lw: 5 });
      part(g, pLimb([370, 820], [374, 920], [380, 1010], 74, 66, 60), W_COAT_D, { lw: 5 });
      part(g, pBlob([[196, 1070], [206, 1000], [280, 996], [290, 1070]]), W_BOOT, { shade: W_BOOT_D });
      part(g, pBlob([[332, 1070], [340, 996], [414, 1000], [424, 1070]]), W_BOOT, { shade: W_BOOT_D });
      part(g, pBlob([[150, 900], [170, 600], [230, 480], [390, 480], [450, 600], [470, 900], [310, 930]]), W_COAT, { shade: W_COAT_D });
      for (const y of [620, 700, 780]) part(g, pEll(322, y, 11, 11), '#e9d29a', { lw: 3.5 });
      // arms down, mittens clasped in front of her
      part(g, pLimb([200, 540], [180, 680], [280, 760], 74, 66, 58), W_COAT, { shade: W_COAT_D });
      part(g, pLimb([420, 540], [440, 680], [340, 760], 74, 66, 58), W_COAT, { shade: W_COAT_D });
      part(g, pEll(290, 766, 32, 28), W_SCARF, { shade: W_SCARF_D }); part(g, pEll(332, 768, 32, 28), W_SCARF, { shade: W_SCARF_D });
      wrenScarf(g, 310, 486);
      wrenHead(g, 310, 316, face, o.look);
    });
  }
  if (pose === 'sitback') {
    // sitting on the snow seen from behind: the hood with its bobble, the scarf's tail, the coat spread on the snow
    return figure(720, 960, (g) => {
      part(g, pBlob([[120, 930], [150, 700], [240, 560], [370, 530], [500, 560], [590, 700], [620, 930], [370, 950]]), W_COAT, { shade: W_COAT_D, dx: 20, dy: -14 });
      stroke(g, [[370, 600], [370, 940]], 5);
      part(g, pBlob([[300, 520], [440, 520], [470, 760], [420, 800], [380, 700]]), W_SCARF, { shade: W_SCARF_D });   // the scarf's tail down her back
      for (let k = 0; k < 5; k++) stroke(g, [[400 + k * 14, 770 - k * 6], [396 + k * 16, 810]], 5, W_SCARF_D);
      // the hood from behind: a big round mustard shape, its point flopped over to the right, the bobble
      const hx = 370, hy = 340;
      markBegin(g);
      part(g, pBlob([[hx - 190, hy + 60], [hx - 196, hy - 90], [hx - 120, hy - 200], [hx, hy - 236], [hx + 120, hy - 214], [hx + 196, hy - 120], [hx + 204, hy + 20], [hx + 170, hy + 130], [hx, hy + 170], [hx - 150, hy + 140]]), W_HOOD, { shade: W_HOOD_D, dx: 16, dy: -12 });
      for (let k = 0; k < 9; k++) stroke(g, [[hx - 140 + k * 35, hy - 150 + Math.abs(k - 4) * 14], [hx - 150 + k * 37, hy + 120]], 3.5, 'rgba(29,24,32,0.3)');   // knit ribs
      part(g, pBlob([[hx + 60, hy - 214], [hx + 162, hy - 266], [hx + 244, hy - 252], [hx + 222, hy - 200], [hx + 162, hy - 182]]), W_HOOD, { shade: W_HOOD_D });
      part(g, pEll(hx + 248, hy - 242, 32, 30), '#fff4dc', { shade: '#e3cfa6' });
      for (const [dx, dy, r] of [[-176, 110, 26], [176, 110, 24]]) part(g, pEll(hx + dx, hy + dy, r, r), W_HAIR, { lw: 4 });   // curls at the sides
      markEnd(g, 'head');
    });
  }
  // 'folded': standing, arms folded, unimpressed
  return figure(620, 1080, (g) => {
    part(g, pLimb([250, 820], [246, 920], [240, 1010], 74, 66, 60), W_COAT_D, { lw: 5 });
    part(g, pLimb([370, 820], [374, 920], [380, 1010], 74, 66, 60), W_COAT_D, { lw: 5 });
    part(g, pBlob([[196, 1070], [206, 1000], [280, 996], [290, 1070]]), W_BOOT, { shade: W_BOOT_D });
    part(g, pBlob([[332, 1070], [340, 996], [414, 1000], [424, 1070]]), W_BOOT, { shade: W_BOOT_D });
    part(g, pBlob([[150, 900], [170, 600], [230, 480], [390, 480], [450, 600], [470, 900], [310, 930]]), W_COAT, { shade: W_COAT_D });
    for (const y of [620, 700, 780]) part(g, pEll(322, y, 11, 11), '#e9d29a', { lw: 3.5 });
    // arms folded across her chest
    part(g, pLimb([190, 560], [220, 690], [400, 650], 80, 72, 64), W_COAT, { shade: W_COAT_D });
    part(g, pLimb([430, 560], [410, 660], [240, 640], 80, 72, 64), W_COAT, { shade: W_COAT_D });
    part(g, pEll(400, 646, 32, 28), W_SCARF, { shade: W_SCARF_D }); part(g, pEll(226, 640, 32, 28), W_SCARF, { shade: W_SCARF_D });
    wrenScarf(g, 310, 486);
    wrenHead(g, 310, 316, face, o.look);
  });
}

// ================================================================================== THE DRAGON (a kite)
// A flat kite cut and painted as a dragon seen from below: head to the right (+x), wings spread up and down the canvas,
// a long tail with a spade tip. Seen from the ground, a flat kite looks exactly like a dragon flying overhead, and its
// shadow on the snow is the same shape. mode: 'shadow' (one dark silhouette, for the moon) | 'painted' (red cloth, gold
// belly, wooden spars and the rope's bridle: the reveal).
function dragonPath(g) {
  // the body, neck and head as one outline, then the tail
  g.moveTo(560, 470);
  g.bezierCurveTo(700, 430, 900, 432, 980, 462);           // back of the body to the chest (top side)
  g.bezierCurveTo(1060, 476, 1110, 468, 1150, 462);        // the neck
  g.lineTo(1160, 404); g.lineTo(1196, 456);                // a horn
  g.bezierCurveTo(1250, 452, 1300, 470, 1330, 500);        // the head to the snout
  g.bezierCurveTo(1300, 530, 1250, 548, 1196, 544);
  g.lineTo(1160, 596); g.lineTo(1150, 538);                // the other horn
  g.bezierCurveTo(1110, 532, 1060, 524, 980, 538);
  g.bezierCurveTo(900, 568, 700, 570, 560, 530);
  // the tail: an S out to the left, with a spade
  g.bezierCurveTo(440, 560, 360, 470, 250, 512);
  g.lineTo(196, 470); g.lineTo(120, 500); g.lineTo(196, 530); g.lineTo(250, 496);
  g.bezierCurveTo(360, 450, 440, 440, 560, 470);
  g.closePath();
}
function wingPath(g, s) {   // s = -1: the upper wing (toward canvas top), 1: the lower; a membrane with four scallops
  const Y = (y) => 500 + s * (500 - y);
  g.moveTo(900, Y(452));
  g.bezierCurveTo(930, Y(320), 880, Y(150), 790, Y(40));    // the leading edge, swept back to the tip
  g.quadraticCurveTo(760, Y(160), 700, Y(150));             // scallops along the trailing edge
  g.quadraticCurveTo(690, Y(260), 630, Y(250));
  g.quadraticCurveTo(630, Y(350), 580, Y(350));
  g.quadraticCurveTo(600, Y(420), 610, Y(462));
  g.closePath();
}
export function kite(mode = 'painted') {
  const c = cv(1440, 1000), g = c.getContext('2d');
  g.translate(-60, 0);
  if (mode === 'shadow') {
    g.fillStyle = '#0c0b15';
    for (const s of [-1, 1]) { g.beginPath(); wingPath(g, s); g.fill(); }
    g.beginPath(); dragonPath(g); g.fill();
    return c;
  }
  // wings: dark red membranes, lighter panels between the spars, the wooden spars, then the ink
  for (const s of [-1, 1]) {
    g.save(); g.beginPath(); wingPath(g, s); g.fillStyle = '#a32a24'; g.fill(); g.clip();
    const Y = (y) => 500 + s * (500 - y);
    g.fillStyle = '#c8402f';
    for (const [x0, y0, x1, y1] of [[790, 40, 700, 150], [700, 150, 630, 250], [630, 250, 580, 350]]) { g.beginPath(); g.moveTo(880, Y(450)); g.lineTo(x0, Y(y0) + s * 40); g.lineTo(x1, Y(y1) + s * 30); g.closePath(); g.fill(); }
    g.restore();
    for (const [x, y] of [[790, 40], [700, 150], [630, 250], [580, 350]]) stroke(g, [[880, 500 + s * 46], [x, 500 + s * (500 - y)]], 9, '#7a5232');
    g.save(); g.beginPath(); wingPath(g, s); g.lineWidth = 8; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.restore();
  }
  // the frame's cross spar, under the body
  stroke(g, [[880, 70], [880, 930]], 11, '#7a5232');
  // the body: red with a gold belly stripe and scale arcs; its ink outline; the painted eyes, staring
  const body = (side) => {   // side: null, the whole body; 0, all but the head; 1, the head (right of the neck, x 1140)
    g.save(); if (side !== null) { g.beginPath(); if (side) g.rect(1140, 0, 400, 1000); else g.rect(-100, 0, 1240, 1000); g.clip(); }
    g.save(); g.beginPath(); dragonPath(g); g.fillStyle = '#c63b2f'; g.fill(); g.clip();
    g.fillStyle = '#f0c040'; g.beginPath(); g.ellipse(840, 500, 300, 26, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(110,20,18,0.55)'; g.lineWidth = 5;
    for (let x = 600; x < 1120; x += 46) for (const y of [470, 530]) { g.beginPath(); g.arc(x, y, 18, 0, Math.PI); g.stroke(); }
    g.fillStyle = '#f0c040'; g.beginPath(); g.ellipse(1260, 500, 34, 14, 0, 0, TAU); g.fill();
    g.restore();
    g.save(); g.beginPath(); dragonPath(g); g.lineWidth = 9; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.restore();
    for (const s of [-1, 1]) { part(g, pEll(1226, 500 + s * 26, 16, 12), '#fffdf7', { lw: 4 }); dot(g, 1232, 500 + s * 26, 6, INK); }
    g.restore();
  };
  // (the checker measures the head on its own, HQ's check of the final, 30 Nov: the reveal must show the face)
  if (window.__SAFE) { body(0); markBegin(g); body(1); markEnd(g, 'head'); } else body(null);
  // the bridle: three cords from the wing roots and the neck to the knot where the rope ties on
  const knot = [860, 500];
  for (const p of [[900, 430], [900, 570], [1080, 500]]) stroke(g, [p, knot], 4, '#e8dcc0');
  part(g, pEll(knot[0], knot[1], 12, 12), '#e8dcc0', { lw: 4 });
  return c;
}

// ================================================================================== FIRE
// cartoon flames with an ink outline: red tongues, an orange body, a yellow heart. frame k (0..3) moves the tips, so the
// film cycles them on the frame clock (k = floor(t * 12) % 4); s scales the whole fire's width.
export function flames(k = 0, seed = 1) {
  const c = cv(420, 640), g = c.getContext('2d');
  const tongue = (cx, base, w, h, lean) => (q) => { q.moveTo(cx - w, base); q.bezierCurveTo(cx - w, base - h * 0.5, cx - w * 0.2 + lean * 0.5, base - h * 0.7, cx + lean, base - h);
    q.bezierCurveTo(cx + w * 0.3 + lean * 0.4, base - h * 0.6, cx + w, base - h * 0.45, cx + w, base); q.closePath(); };
  const ph = (i) => Math.sin(k * 1.7 + i * 2.3 + seed) , layers = [
    ['#d8342a', 1.0, [[110, 70, 430], [210, 95, 560], [310, 72, 410], [160, 60, 330], [262, 60, 350]]],
    ['#f58a1f', 0.74, [[150, 62, 340], [210, 80, 450], [272, 60, 330]]],
    ['#ffd23f', 0.5, [[190, 46, 230], [232, 44, 270]]],
  ];
  // the outline: the red layer grown in ink
  const red = cv(420, 640), gr = red.getContext('2d');
  gr.fillStyle = '#000'; for (const [i, [x, w, h]] of layers[0][2].entries()) { gr.beginPath(); tongue(x, 620, w, h * (0.86 + 0.14 * ph(i)), 26 * ph(i + 4))(gr); gr.fill(); }
  for (const r of [7, 3.5]) for (let a = 0; a < 16; a++) g.drawImage(red, Math.cos(a / 16 * TAU) * r, Math.sin(a / 16 * TAU) * r);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = INK; g.fillRect(0, 0, 420, 640); g.globalCompositeOperation = 'source-over';
  for (const [col, , ts] of layers) { g.fillStyle = col; for (const [i, [x, w, h]] of ts.entries()) { g.beginPath(); tongue(x, 620, w, h * (0.86 + 0.14 * ph(i)), 26 * ph(i + 4))(g); g.fill(); } }
  return c;
}

// her lantern: a tin frame, warm glass, a ring on top (drawn alone so the set can make it glow)
export function lantern() {
  return figure(200, 300, (g) => {
    part(g, pRR(50, 250, 100, 28, 6), '#4a4550', { shade: '#36323b' });
    part(g, pRR(58, 96, 84, 156, 10), '#ffd36b', { shade: '#f2a93a', lw: 5 });
    for (const x of [58, 100, 142]) stroke(g, [[x, 100], [x, 250]], 7, '#4a4550');
    part(g, pPoly([[44, 100], [100, 52], [156, 100]]), '#4a4550', { shade: '#36323b' });
    g.save(); g.beginPath(); g.arc(100, 40, 22, Math.PI, 0); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore();
    part(g, pEll(100, 176, 14, 26), '#fff6d8', { lw: 0, soft: 0 });
  }, 6);
}
