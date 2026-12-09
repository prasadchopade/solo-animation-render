// Reel 62 · Who's Choking?: the drawing kit. HQ, 9 Dec: the series' bright cartoon, not a print, so CLEAN is on: no carved
// gouges, no ink specks, no off-register colour, no boil. The linocut functions stay as no-ops behind the switch.
// (Was: the print.) A warm holiday linocut: cream paper, a few inks, shapes cut with a knife (edges that
// wobble a little and "boil" on threes), white gouge lines carved into the darks, ink that misses the paper in specks, and each
// colour printed a hair off its keyline. Every function is a pure function of its arguments and the frame (no state between frames).
(() => {
  const { mulberry32 } = C;
  const CLEAN = true;
  const PAL = {
    paper: '#f1e6cf', paperD: '#e2d3b4', ink: '#1e1a27', ink2: '#3a3245', red: '#c4362b', redD: '#8c241d', redL: '#e0705e',
    gold: '#eaa83a', goldL: '#f8d585', goldD: '#b97a22', green: '#2d5a46', greenD: '#1d3d30', blue: '#2b4767', blueD: '#1a2d44',
    wood: '#8a5330', woodD: '#55311b', wall: '#f6cf8e', wallD: '#e8ae68', cloth: '#fbf4e4', clothD: '#eadcc0',
  };
  const H32 = (a, b = 0, c = 0) => {                    // integer hash → [0, 1)
    let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  // the print boils on threes: the knife's wobble and the gouges are re-cut every third frame
  const boilOf = (t) => (CLEAN ? 0 : Math.floor(Math.round(t * 30) / 3));
  let BOIL = 0;
  const setBoil = (t) => { BOIL = boilOf(t); };
  const MISREG = CLEAN ? [0, 0] : [2.2, -1.4];                           // the colour layer sits a hair off the keyline

  // a closed shape through points, cut by hand: smooth curves through the midpoints, each point nudged by the boil
  function cutPath(g, pts, wob = 1.6, seed = 0, closed = true) {
    const n = pts.length, q = pts.map(([x, y], i) => [
      x + (H32(seed, i, BOIL) - 0.5) * 2 * wob, y + (H32(seed + 7, i, BOIL) - 0.5) * 2 * wob]);
    g.beginPath();
    if (!closed) {
      g.moveTo(q[0][0], q[0][1]);
      for (let i = 1; i < n - 1; i++) { const m = [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2]; g.quadraticCurveTo(q[i][0], q[i][1], m[0], m[1]); }
      g.lineTo(q[n - 1][0], q[n - 1][1]);
      return;
    }
    const m0 = [(q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2];
    g.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    g.closePath();
  }
  // a polygon with straight cut edges (walls, door frames): a slight waver along each edge
  function cutPoly(g, pts, wob = 1.2, seed = 0) {
    g.beginPath();
    pts.forEach(([x, y], i) => {
      const jx = (H32(seed, i, BOIL) - 0.5) * 2 * wob, jy = (H32(seed + 3, i, BOIL) - 0.5) * 2 * wob;
      i ? g.lineTo(x + jx, y + jy) : g.moveTo(x + jx, y + jy);
    });
    g.closePath();
  }
  // fill a shape in its colour (printed slightly off) and cut its keyline
  function block(g, path, fill, o = {}) {
    if (fill) {
      g.save(); if (o.misreg !== false) g.translate(MISREG[0] * (o.mr ?? 1), MISREG[1] * (o.mr ?? 1));
      path(); g.fillStyle = fill; g.fill(); g.restore();
    }
    if (o.line !== false && o.lw !== 0) { path(); g.lineWidth = o.lw ?? 5; g.strokeStyle = o.lc || PAL.ink; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  }
  // a tapered knife stroke from a to b (thick in the middle)
  function stroke(g, ax, ay, bx, by, w, col) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
    g.beginPath(); g.moveTo(ax, ay);
    g.quadraticCurveTo((ax + bx) / 2 + nx, (ay + by) / 2 + ny, bx, by);
    g.quadraticCurveTo((ax + bx) / 2 - nx, (ay + by) / 2 - ny, ax, ay);
    g.fillStyle = col; g.fill();
  }
  // gouges: rows of short tapered cuts at an angle, clipped to a region (clip() builds the path), in the paper's colour
  // box: [x0, y0, x1, y1] to cover; o.gap row spacing; o.len cut length; o.w width; o.dens 0..1 how many cuts survive
  function gouge(g, clip, box, o = {}) {
    if (CLEAN && !o.keep) return;
    const ang = o.ang ?? -0.5, gap = o.gap ?? 14, len = o.len ?? 34, w = o.w ?? 3.2, dens = o.dens ?? 0.55;
    const col = o.col || PAL.paper, seed = o.seed ?? 1, ca = Math.cos(ang), sa = Math.sin(ang);
    g.save(); clip(); g.clip();
    if (o.alpha != null) g.globalAlpha = o.alpha;
    const [x0, y0, x1, y1] = box, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + len;
    let row = 0;
    for (let v = -R; v <= R; v += gap, row++) {
      let u = -R + H32(seed, row, 0) * len;
      let k = 0;
      while (u < R) {
        const l = len * (0.55 + 0.9 * H32(seed + 11, row, k));
        if (H32(seed + 5, row, k + BOIL * 0) < dens) {
          const j = (H32(seed + 9, row, k + BOIL) - 0.5) * 1.6;
          const ax = cx + ca * u - sa * (v + j), ay = cy + sa * u + ca * (v + j);
          const bx = ax + ca * l, by = ay + sa * l;
          stroke(g, ax, ay, bx, by, w * (0.6 + 0.6 * H32(seed + 13, row, k)), col);
        }
        u += l + len * (0.25 + 0.6 * H32(seed + 17, row, k)); k++;
      }
    }
    g.restore();
  }
  // contour gouges: arcs following a round form (cheeks of a pot, a roast), centred on (cx, cy)
  function ringGouge(g, clip, cx, cy, r0, r1, o = {}) {
    if (CLEAN && !o.keep) return;
    const gap = o.gap ?? 12, col = o.col || PAL.paper, seed = o.seed ?? 3, a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI * 2, w = o.w ?? 3;
    g.save(); clip(); g.clip();
    let i = 0;
    for (let r = r0; r <= r1; r += gap, i++) {
      let a = a0 + H32(seed, i, 0) * 0.4;
      let k = 0;
      while (a < a1) {
        const l = (0.25 + 0.5 * H32(seed + 1, i, k)) * (40 / Math.max(r, 20));
        if (H32(seed + 2, i, k) < (o.dens ?? 0.6)) {
          g.beginPath(); g.arc(cx, cy, r + (H32(seed + 4, i, k + BOIL) - 0.5) * 1.5, a, a + l);
          g.strokeStyle = col; g.lineWidth = w * (0.6 + 0.6 * H32(seed + 6, i, k)); g.lineCap = 'round'; g.stroke();
        }
        a += l + (0.15 + 0.4 * H32(seed + 8, i, k)) * (40 / Math.max(r, 20)); k++;
      }
    }
    g.restore();
  }

  // ---------------------------------------------------------------- textures, made once (deterministic) and reused
  const W = C.W, Hh = C.H;
  let PAPER = null, SPECK = [];
  function paperTex() {
    if (PAPER) return PAPER;
    const c = document.createElement('canvas'); c.width = W; c.height = Hh;
    const g = c.getContext('2d'), r = mulberry32(62);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 9000; i++) {                     // fibres
      const x = r() * W, y = r() * Hh, a = r() * Math.PI, l = 4 + r() * 18;
      g.strokeStyle = `rgba(120,95,60,${0.05 + r() * 0.08})`; g.lineWidth = 0.6 + r() * 0.8;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(110,85,50,${0.04 + r() * 0.06})`; g.fillRect(r() * W, r() * Hh, 1.5, 1.5); }
    PAPER = c; return c;
  }
  function speckTex(k) {                                 // four tiles of specks where the ink missed the paper
    if (SPECK[k]) return SPECK[k];
    const c = document.createElement('canvas'); c.width = 360; c.height = 360;
    const g = c.getContext('2d'), r = mulberry32(900 + k);
    for (let i = 0; i < 520; i++) {
      const x = r() * 360, y = r() * 360, s = 0.7 + r() * r() * 3.4;
      g.fillStyle = `rgba(241,230,207,${0.35 + r() * 0.5})`;
      g.beginPath(); g.ellipse(x, y, s * (1 + r()), s, r() * 3, 0, Math.PI * 2); g.fill();
    }
    SPECK[k] = c; return c;
  }
  // the paper under everything
  function paper(g) { g.fillStyle = PAL.paper; g.fillRect(-400, -400, W + 800, Hh + 800); }
  // the finish, on the whole frame in screen space: specks (ink that missed) and the paper's fibres through the inks
  function finish(g, t, k = 1) {
    if (CLEAN) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const b = boilOf(t), tile = speckTex(b % 4), pat = g.createPattern(tile, 'repeat');
    g.globalAlpha = 0.55 * k; g.translate(-(b * 97) % 360, -(b * 53) % 360);
    g.fillStyle = pat; g.fillRect(0, 0, W + 360, Hh + 360);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 0.6 * k; g.globalCompositeOperation = 'multiply'; g.drawImage(paperTex(), 0, 0);
    g.restore();
  }

  // ---------------------------------------------------------------- letters: cut type (an open-licence face, printed like the rest)
  function cutText(g, s, x, y, size, o = {}) {
    g.save();
    g.font = `${o.weight || 700} ${size}px Bahn`; g.fontStretch = o.stretch || 'condensed';
    g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic';
    if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = 0; y = 0; }
    if (o.shadow !== false) { g.fillStyle = o.shadowCol || PAL.ink; g.fillText(s, x + size * 0.04, y + size * 0.05); }
    g.fillStyle = o.col || PAL.paper; g.fillText(s, x, y);
    if (o.lw) { g.lineWidth = o.lw; g.strokeStyle = o.lc || PAL.ink; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillText(s, x, y); }
    g.restore();
  }
  // a sound word cut into the print (for muted viewers): jagged burst behind, letters on it
  function soundWord(g, s, x, y, size, o = {}) {
    const k = o.k ?? 1; if (k <= 0.001) return;
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(k, k);
    const w = size * s.length * 0.42 + size * 0.5, h = size * 0.95, n = 14, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, r = i % 2 ? 0.78 : 1.06 + 0.1 * H32(o.seed || 5, i, 0);
      pts.push([Math.cos(a) * w * 0.62 * r, Math.sin(a) * h * 0.85 * r]);
    }
    if (o.burst !== false) block(g, () => cutPoly(g, pts, 2, o.seed || 5), o.bg || PAL.goldL, { lw: 4.5 });
    cutText(g, s, 0, size * 0.34, size, { col: o.col || PAL.red, lw: 5, shadow: false });
    g.restore();
  }

  window.PR = { CLEAN, PAL, H32, boilOf, setBoil, cutPath, cutPoly, block, stroke, gouge, ringGouge, paper, finish, cutText, soundWord, MISREG };
})();
