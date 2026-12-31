// paint.js: gouache on warm paper. Shapes are drawn flat, then "painted" once at load: a dry brush pulls every edge that
// lies across its direction into bristles, thins out towards the end of the stroke, and leaves streaks of paper.
// Everything is seeded: the same shape paints the same way on every machine.
(() => {
  const C = window.C;
  const { mulberry32 } = C;

  // the inks. One red, and only the umbrella has it.
  const INK = {
    paper: '#f2e7d0', paper2: '#e6d8bb', white: '#fbf6ea', ink: '#231d1c', ink2: '#3a3230',
    red: '#d0231b', redD: '#a81a16', redF: '#cf4a3d', redFD: '#b0392f',
    cat: '#e58a2b', catD: '#b9601a', catL: '#f3b56a',
    teal: '#1f4a50', tealL: '#3f7177', sky: '#93adaf', skyL: '#b9cbc5', skyD: '#6d8c91',
    sage: '#9aa878', sageD: '#6f7f55', moss: '#48583c',
    mustard: '#dba531', mustardD: '#b3811f',
    wood: '#7b5638', brick: '#a98464', grey: '#8f8a80', greyL: '#c9c0ad', road: '#4b4a4b',
    skinA: '#ecc59f', skinB: '#cf9a6c', skinC: '#a26d45', skinD: '#6e452e',
  };
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

  // ------------------------------------------------------------------ noise: a tiled lattice, sampled smoothly
  const N = 256, LAT = (() => { const r = mulberry32(9517), a = new Float32Array(N * N); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })();
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) << 8, y1 = ((yi + 1) & 255) << 8;
    const a = LAT[y0 + x0], b = LAT[y0 + x1], c = LAT[y1 + x0], d = LAT[y1 + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const ctx = (c) => c.getContext('2d', { willReadFrequently: true });

  /**
   * Paint a flat drawing. draw(g) draws it in a w x h box. Returns a canvas to drawImage().
   *   dir   the brush's direction in degrees (0 = left to right)
   *   pull  how far the bristles drag an edge, px            wob   the hand's slow wobble, px
   *   dry   0..1 how much paper shows through in streaks     load  [a, b] paint left at the start / end of the stroke, 0..1
   *   tone  how much the colour varies along the streaks     seed
   */
  function bake(w, h, draw, o = {}) {
    const { dir = 0, pull = 7, wob = 1.6, dry = 0.25, load = [1, 0.75], tone = 0.05, seed = 1, fine = 2.6 } = o;
    const src = mk(w, h), g = ctx(src); draw(g);
    const W = src.width, H = src.height, S = g.getImageData(0, 0, W, H), out = new ImageData(W, H);
    const s32 = new Uint32Array(S.data.buffer), o8 = out.data, a = dir * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    const ox = (seed * 37.13) % 200, oy = (seed * 91.7) % 200;
    // the stroke runs along the box's own extent in that direction
    const c0 = Math.min(0, W * ca) + Math.min(0, H * sa), len = Math.abs(W * ca) + Math.abs(H * sa);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const al = x * ca + y * sa, pe = -x * sa + y * ca;
      const br = vnoise(pe / fine + ox, al / 150 + oy) - 0.5, br2 = vnoise(pe / (fine * 4.2) + oy, al / 260 + ox) - 0.5;
      const wx = (vnoise(x / 46 + ox, y / 46 + oy) - 0.5) * 2 * wob, wy = (vnoise(x / 46 + oy + 50, y / 46 + ox) - 0.5) * 2 * wob;
      const d = (br * 1.35 + br2 * 1.1) * pull;
      const tx = (vnoise(x / 2.3 + 7, y / 2.3 + ox) - 0.5) * 1.5, ty = (vnoise(x / 2.3 + oy, y / 2.3 + 3) - 0.5) * 1.5;
      const sx = Math.round(x + wx + d * ca + tx), sy = Math.round(y + wy + d * sa + ty);
      if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
      const p = s32[sy * W + sx], A = p >>> 24; if (!A) continue;
      const u = (al - c0) / (len || 1), ld = load[0] + (load[1] - load[0]) * u;
      const st = vnoise(pe / (fine * 0.9) + 31 + ox, al / 210 + 17) * 0.72 + vnoise(pe / 9 + oy, al / 90 + 5) * 0.28;
      const miss = smooth(ld - 0.16, ld + 0.10, st + (1 - dry) * -0.42 + 0.30) * dry;     // streaks with no paint left in them
      const tooth = vnoise(x / 1.7 + 11, y / 1.7 + 29);
      const k = 1 - miss * (0.55 + 0.45 * tooth);
      const v = 1 + (br2 * 0.9 + (vnoise(x / 170 + ox, y / 170 + oy) - 0.5) * 1.2) * tone * 2;
      const i = (y * W + x) * 4;
      o8[i] = Math.min(255, (p & 255) * v); o8[i + 1] = Math.min(255, ((p >> 8) & 255) * v); o8[i + 2] = Math.min(255, ((p >> 16) & 255) * v); o8[i + 3] = A * k;
    }
    const c = mk(W, H); ctx(c).putImageData(out, 0, 0);
    return c;
  }

  // a texture to fill moving shapes with (limbs, cloth): the paint's own streaks. Mirrored both ways, so it tiles with no seam.
  const TEX = {};
  function tex(color, o = {}) {
    const key = color + JSON.stringify(o);
    if (!TEX[key]) {
      const m = 24, n = 200, b = bake(n + 2 * m, n + 2 * m, (g) => { g.fillStyle = color; g.fillRect(0, 0, n + 2 * m, n + 2 * m); }, { dir: o.dir ?? 80, dry: o.dry ?? 0, load: [1, 1], tone: o.tone ?? 0.05, seed: o.seed ?? 3, pull: 0, wob: 0 });
      const c = mk(n * 2, n * 2), g = ctx(c);
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.setTransform(sx, 0, 0, sy, sx > 0 ? 0 : 2 * n, sy > 0 ? 0 : 2 * n); g.drawImage(b, m, m, n, n, 0, 0, n, n); }
      TEX[key] = c;
    }
    return TEX[key];
  }
  const PAT = new Map();
  function pat(g, color, o) {
    const t = tex(color, o); let m = PAT.get(g); if (!m) PAT.set(g, m = new Map());
    if (!m.has(t)) m.set(t, g.createPattern(t, 'repeat'));
    return m.get(t);
  }

  // ------------------------------------------------------------------ the sheet: grain that belongs to the paper, so it never moves
  let SHEET = null;
  function sheet() {
    if (SHEET) return SHEET;
    const W = C.W, H = C.H, c = mk(W, H), im = new ImageData(W, H), d = im.data, r = mulberry32(77);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const f = vnoise(x / 1.4, y / 1.4) * 0.5 + vnoise(x / 3.1 + 40, y / 6.5 + 9) * 0.3 + vnoise(x / 190 + 3, y / 190) * 0.5;
      const v = 255 - Math.max(0, (f - 0.42)) * 30 - r() * 5, i = (y * W + x) * 4;
      d[i] = v; d[i + 1] = v - 0.6; d[i + 2] = v - 2; d[i + 3] = 255;
    }
    ctx(c).putImageData(im, 0, 0);
    // fibres and flecks
    const g = ctx(c); g.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const x = r() * W, y = r() * H, a = r() * 6.28, l = 5 + r() * 22;
      g.strokeStyle = r() < 0.6 ? 'rgba(120,96,60,0.10)' : 'rgba(255,255,255,0.35)'; g.lineWidth = 0.8 + r() * 0.9;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 5, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    return (SHEET = c);
  }

  // The last step of every frame: the ink sits in the paper's tooth. Edges shift by a pixel or so, re-drawn 8 times a second
  // like hand-painted cels, then the sheet's grain goes over everything.
  let OFFS = null;
  function offs() {
    if (OFFS) return OFFS;
    OFFS = [];
    const W = C.W, H = C.H;
    for (let k = 0; k < 4; k++) {
      const a = new Int32Array(W * H), s = 13 + k * 41.7;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = Math.round((vnoise(x / 3.0 + s, y / 3.0) - 0.5) * 2.1 + (vnoise(x / 24 + s, y / 24 + 9) - 0.5) * 1.5);
        const dy = Math.round((vnoise(x / 3.0 + 90, y / 3.0 + s) - 0.5) * 2.1 + (vnoise(x / 24 + 5, y / 24 + s) - 0.5) * 1.5);
        const X = Math.min(W - 1, Math.max(0, x + dx)), Y = Math.min(H - 1, Math.max(0, y + dy));
        a[y * W + x] = Y * W + X;
      }
      OFFS.push(a);
    }
    return OFFS;
  }
  // o.drain: where the two colours have gone out of the picture. { all: 1 } · { down: thresholds, one y per column } · { x, y, r }: colour only inside r
  const GREY = (() => { const A = hex('#0a1015'), B = hex('#768990'), D = hex('#f2e8d3'), o = new Uint32Array(256); for (let i = 0; i < 256; i++) { const u = Math.min(1, i / 255 * 1.3 + .05), c = u < .5 ? A.map((v, k) => v + (B[k] - v) * u * 2) : B.map((v, k) => v + (D[k] - v) * (u * 2 - 1)); o[i] = (255 << 24 | Math.round(c[2]) << 16 | Math.round(c[1]) << 8 | Math.round(c[0])) >>> 0; } return o; })();
  function print(g, t, o = {}) {
    const W = C.W, H = C.H, k = [0, 2, 1, 3, 2, 0, 3, 1][Math.floor(Math.round(t * 240) / 30) % 8], dr = o.drain;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const im = g.getImageData(0, 0, W, H), s = new Uint32Array(im.data.buffer), out = new ImageData(W, H), d = new Uint32Array(out.data.buffer), a = offs()[k];
    for (let i = 0; i < d.length; i++) d[i] = s[a[i]];
    if (dr) for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      if (dr.down && y > dr.down[x]) continue; if (dr.r != null && (x - dr.x) * (x - dr.x) + (y - dr.y) * (y - dr.y) < dr.r * dr.r) continue;
      const p = d[i], r = p & 255, q = (p >> 8) & 255, b = (p >> 16) & 255; if (r <= b || r <= q) continue; const n = Math.min(q, b), sat = (r - n) / r; if (sat < .14) continue;
      const m = GREY[(r * 77 + q * 150 + b * 29) >> 8]; if (sat > .21) { d[i] = m; continue; } const u = (sat - .14) / .07, v = 1 - u; d[i] = (255 << 24 | Math.round(b * v + ((m >> 16) & 255) * u) << 16 | Math.round(q * v + ((m >> 8) & 255) * u) << 8 | Math.round(r * v + (m & 255) * u)) >>> 0;
    }
    g.putImageData(out, 0, 0);
    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; g.drawImage(sheet(), 0, 0); g.restore();
  }

  window.PAINT = { INK, hex, mix, rgba, vnoise, smooth, mk, ctx, bake, tex, pat, sheet, print };
})();
