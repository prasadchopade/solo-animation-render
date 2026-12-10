// light.js (reel 73): the two kinds of light the film is made of.
//
// The deep-orange street lamp is low-pressure sodium: almost all its light is one wavelength, 589 nm. Under it a surface
// can only show how much of 589 nm it reflects (its "n"), as a shade of one orange. White light (daylight, the ATM,
// headlights) shows the surface's daylight colour. So every pixel is
//     daylight colour x white light  +  n x lamp light x the lamp's orange
// added in linear light (docs/research.md).
//
// Deferred shading: a frame is drawn into four layers at once through one pen (LIGHT.pen): the daylight colours, the
// 589-nm reflectances (as grey), the white light and the lamp light falling on each shape. pen.fill(material, light)
// fills the current path in all four. `light` is {W, A} (uniform, 0..2), or a function (lg, which) that paints a light
// pattern inside the shape (clipped to it) on the white ('W') or lamp ('A') layer. LIGHT.end(out) adds it all up.
// Things that make their own light (lamp heads, tail lights, the ATM's screen, the sky's glow) are drawn on `out`
// afterwards, in their own colours. Every frame starts from cleared layers: no state is carried between frames.
(() => {
  const C = window.C, W = C.W, H = C.H;
  const DEC = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const c = i / 255; DEC[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  const EN = 4096, ENC = new Uint8ClampedArray(EN + 1);
  for (let i = 0; i <= EN; i++) { const l = i / EN; ENC[i] = Math.round(255 * (l <= 0.0031308 ? 12.92 * l : 1.055 * Math.pow(l, 1 / 2.4) - 0.055)); }
  const enc = (l) => ENC[Math.max(0, Math.min(EN, Math.round(l * EN)))];
  const lin = (h) => [1, 3, 5].map((i) => DEC[parseInt(h.slice(i, i + 2), 16)]);
  const hex = (r, g, b) => '#' + [r, g, b].map((v) => enc(v).toString(16).padStart(2, '0')).join('');

  // The lamp's orange as the screen shows it at full strength on a white wall (linear RGB): a deep yellow-orange.
  const AMBER = [1.0, 0.40, 0.045];
  // light is stored in the light layers at half scale, so a value can reach 2 (a surface right under a lamp)
  const LK = 2;

  // Reflectance at 589 nm from a daylight colour: a least-squares fit over smooth spectra recovered from sRGB
  // (Jakob & Hanika 2019, colour-science 0.4.7; mean error 0.03; docs/research.md). The four cars and the STOP sign
  // don't use it: their paints are given exactly (9 % at 589 nm each).
  const n589 = (h) => { const [r, g, b] = lin(h); return Math.max(0.004, 0.4415 * r + 0.6344 * g - 0.0334 * b - 0.0244); };
  const grey = (v) => hex(v, v, v);
  /** A material: its daylight colour and its reflectance at 589 nm (given, or estimated from the colour). */
  const mat = (day, n) => { n = n ?? n589(day); return { day, n, lamp: grey(n), d: lin(day) }; };
  /** The colour a material shows under `white` and `lamp` light (for drawing straight onto the output). */
  function lit(M, white = 0, lamp = 0) {
    const d = M.d, n = M.n;
    return hex(d[0] * white + n * lamp * AMBER[0], d[1] * white + n * lamp * AMBER[1], d[2] * white + n * lamp * AMBER[2]);
  }
  const lightGrey = (v) => grey(Math.max(0, Math.min(1, v / LK)));

  // ------------------------------------------------------------------ the four layers and the pen
  function layer() { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true }); }
  let LY = null;
  const layers = () => (LY = LY || [layer(), layer(), layer(), layer(), layer()]);   // day, n, white, lamp, emission
  const reset = (g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, W, H); };

  const SCR = [null, null, null];
  const scr = (k) => (w, h) => { let c = SCR[k]; if (!c) c = SCR[k] = document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; };
  const scratch = scr(0), scratch2 = scr(1), scratch3 = scr(2);
  // every canvas call goes to all four layers; fills take a material and a light
  const FWD = ['save', 'restore', 'translate', 'rotate', 'scale', 'transform', 'setTransform', 'beginPath', 'closePath', 'moveTo', 'lineTo',
    'quadraticCurveTo', 'bezierCurveTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect', 'clip'];
  function makePen(all) {
    const gs = all.slice(0, 4), ge = all[4];
    const pen = { gs: all };
    for (const k of FWD) pen[k] = (...a) => { for (const g of all) g[k](...a); return pen; };
    Object.defineProperty(pen, 'globalAlpha', { set(v) { for (const g of gs) g.globalAlpha = v; }, get() { return gs[0].globalAlpha; } });
    Object.defineProperty(pen, 'lineWidth', { set(v) { for (const g of gs) g.lineWidth = v; } });
    Object.defineProperty(pen, 'lineCap', { set(v) { for (const g of gs) g.lineCap = v; } });
    Object.defineProperty(pen, 'lineJoin', { set(v) { for (const g of gs) g.lineJoin = v; } });
    pen.light = { W: 0, A: 1 };                                             // the light new fills get by default
    const paintLight = (g, li, which) => {
      const v = li[which];
      if (typeof li === 'function') { g.save(); g.clip(); li(g, which); g.restore(); return; }
      if (typeof v === 'function') { g.save(); g.clip(); v(g); g.restore(); return; }
      if (Array.isArray(v)) {                                               // a ramp across the shape: [x0, y0, x1, y1, v0, v1, ... vN] (evenly spaced)
        const gr = g.createLinearGradient(v[0], v[1], v[2], v[3]), n = v.length - 4;
        for (let i = 0; i < n; i++) gr.addColorStop(n === 1 ? 0 : i / (n - 1), lightGrey(v[4 + i]));
        g.fillStyle = gr; g.fill(); return;
      }
      g.fillStyle = lightGrey(v ?? 0); g.fill();
    };
    /** fill the current path with material M under light `li` (default: pen.light) */
    pen.fill = (M, li = pen.light) => {
      gs[0].fillStyle = M.day; gs[0].fill();
      gs[1].fillStyle = M.lamp; gs[1].fill();
      paintLight(gs[2], li, 'W'); paintLight(gs[3], li, 'A');
      ge.fillStyle = '#000'; ge.fill();                                     // a surface hides any glow behind it
      return pen;
    };
    /** light a thing gives off itself (glass lit from inside, a lamp's lens, a halo): added on top, hidden by
     *  anything drawn later in front of it. style: a colour or gradient made with pen.eg (the emission layer's context) */
    pen.glow = (style, add = true) => { ge.save(); ge.globalCompositeOperation = add ? 'lighter' : 'source-over'; ge.fillStyle = style; ge.fill(); ge.restore(); return pen; };
    pen.eg = ge;
    /** a drawing made with ordinary canvas calls (people, props: film/draw.js), placed into the four layers under light
     *  `li` ({W, A}, numbers): its daylight colours as drawn, and its 589-nm reflectance estimated pixel by pixel from them
     *  (n589). draw(g) paints in a box of w x h px whose top-left lands at (x, y) on the frame. */
    pen.sprite = (x, y, w, h, draw, li = pen.light) => {
      w = Math.ceil(w); h = Math.ceil(h);
      if (w < 1 || h < 1) return pen;
      const sc = scratch(w, h), g = sc.getContext('2d', { willReadFrequently: true });
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); draw(g); g.setTransform(1, 0, 0, 1, 0, 0);
      const img = g.getImageData(0, 0, w, h), d = img.data;
      const nc = scratch2(w, h), ng = nc.getContext('2d', { willReadFrequently: true }), ni = ng.createImageData(w, h), nd = ni.data;
      const lc = scratch3(w, h), lg2 = lc.getContext('2d', { willReadFrequently: true }), li2 = lg2.createImageData(w, h), ld = li2.data;
      const lw = enc((li.W ?? 0) / LK), la = enc((li.A ?? 0) / LK);
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3]; if (!a) continue;
        const n = Math.max(0.004, 0.4415 * DEC[d[i]] + 0.6344 * DEC[d[i + 1]] - 0.0334 * DEC[d[i + 2]] - 0.0244), e = enc(n);
        nd[i] = nd[i + 1] = nd[i + 2] = e; nd[i + 3] = a;
        ld[i] = lw; ld[i + 1] = la; ld[i + 2] = 0; ld[i + 3] = a;               // r = white light, g = lamp light (split below)
      }
      ng.putImageData(ni, 0, 0);
      const ox = Math.round(x), oy = Math.round(y);
      const put = (G, src) => { G.save(); G.setTransform(1, 0, 0, 1, 0, 0); G.drawImage(src, ox, oy); G.restore(); };
      put(all[0], sc); put(all[1], nc);
      // the light layers want grey: make one grey silhouette per light from the sprite's alpha
      for (const [G, v] of [[all[2], lw], [all[3], la]]) {
        lg2.putImageData(li2, 0, 0); lg2.globalCompositeOperation = 'source-in'; lg2.fillStyle = `rgb(${v},${v},${v})`; lg2.fillRect(0, 0, w, h); lg2.globalCompositeOperation = 'source-over';
        put(G, lc);
      }
      lg2.putImageData(li2, 0, 0); lg2.globalCompositeOperation = 'source-in'; lg2.fillStyle = '#000'; lg2.fillRect(0, 0, w, h); lg2.globalCompositeOperation = 'source-over';
      put(all[4], lc);
      return pen;
    };

    /** stroke the current path (lines take the material and a uniform light) */
    pen.stroke = (M, li = pen.light) => {
      gs[0].strokeStyle = M.day; gs[0].stroke(); gs[1].strokeStyle = M.lamp; gs[1].stroke();
      gs[2].strokeStyle = lightGrey(typeof li.W === 'number' ? li.W : 0); gs[2].stroke();
      gs[3].strokeStyle = lightGrey(typeof li.A === 'number' ? li.A : 1); gs[3].stroke();
      ge.strokeStyle = '#000'; ge.stroke();
      return pen;
    };
    /** text, filled with a material */
    pen.text = (s, x, y, font, M, li = pen.light, align = 'center') => {
      for (const g of gs) { g.font = font; g.textAlign = align; g.textBaseline = 'middle'; }
      gs[0].fillStyle = M.day; gs[0].fillText(s, x, y); gs[1].fillStyle = M.lamp; gs[1].fillText(s, x, y);
      gs[2].fillStyle = lightGrey(typeof li.W === 'number' ? li.W : 0); gs[2].fillText(s, x, y);
      gs[3].fillStyle = lightGrey(typeof li.A === 'number' ? li.A : 1); gs[3].fillText(s, x, y);
      ge.font = font; ge.textAlign = align; ge.textBaseline = 'middle'; ge.fillStyle = '#000'; ge.fillText(s, x, y);
      return pen;
    };
    /** run fn with a different default light */
    pen.under = (li, fn) => { const keep = pen.light; pen.light = li; fn(); pen.light = keep; return pen; };
    return pen;
  }
  /** start a frame: clear the layers and hand back the pen */
  function begin() { const Y = layers(); for (const g of Y) reset(g); return makePen(Y); }
  /** add the layers up into `out` (cleared first). Alpha is the day layer's, so a sky drawn later with
   *  'destination-over' shows through wherever the world drew nothing. */
  function end(out) {
    const [gd, gn, gw, ga, ge] = layers();
    const A = gd.getImageData(0, 0, W, H), N = gn.getImageData(0, 0, W, H).data, WL = gw.getImageData(0, 0, W, H).data, AL = ga.getImageData(0, 0, W, H).data;
    const E = ge.getImageData(0, 0, W, H).data;
    const a = A.data, ar = AMBER[0], ag = AMBER[1], ab = AMBER[2];
    for (let i = 0; i < a.length; i += 4) {
      const ea = E[i + 3];
      if (a[i + 3] === 0) {                                                  // nothing drawn: only a glow (over the sky, later)
        if (ea) { a[i] = E[i]; a[i + 1] = E[i + 1]; a[i + 2] = E[i + 2]; a[i + 3] = ea; }
        continue;
      }
      const w = DEC[WL[i]] * LK, l = DEC[AL[i]] * LK, nl = DEC[N[i]] * l, k = ea / 255;
      a[i] = enc(DEC[a[i]] * w + nl * ar + DEC[E[i]] * k); a[i + 1] = enc(DEC[a[i + 1]] * w + nl * ag + DEC[E[i + 1]] * k); a[i + 2] = enc(DEC[a[i + 2]] * w + nl * ab + DEC[E[i + 2]] * k);
    }
    reset(out); out.putImageData(A, 0, 0);
  }

  window.LIGHT = { AMBER, mat, lit, n589, begin, end, lin, hex, enc, DEC, LK, lightGrey };
})();
