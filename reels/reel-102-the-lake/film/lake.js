// The lake. One scene, drawn upright above a waterline at y = WL. The lake's version (with the dog) is the top half of
// the picture; the real one (no dog) is flipped down below it. So the frame is the real picture held upside down, and
// everything the lake shows is a reflection of what is above it, except the dog.
(() => {
  const { fill, key, line, shape, dot, inside, lerp, clamp, rnd } = CUT;
  const W = 1080, H = 1920, WL = 902, DECK = 842, M = 60, MT = 130;      // M, MT: spare picture round the half, for the water to pull in and for the taller half below
  const LAKE = (window.LAKE = { W, H, WL, DECK });

  // one night, one light: the moon behind them. lit: how far a figure's shade is slid off its bright edge (the dog's, on the moon's other side, is the mirror of it)
  LAKE.NIGHT = {
    sky: [[0, '#060e22'], [0.30, '#0b1c3c'], [0.52, '#14335a'], [0.68, '#28557b'], [0.80, '#46748f'], [1, '#6d929d']], stormSky: [[0, '#050c1d'], [0.32, '#0a1a35'], [0.56, '#122a49'], [0.76, '#1f3d59'], [1, '#33536a']],
    ink: '#060d1f', lit: [5, 4],
    skin: '#7d889d', skinDeep: '#48577a', skinRim: '#f3e4c8', skinLine: '#141f3c', lipDeep: '#5b4b68', eye: '#a3b2c4', iris: '#0a1330', glint: '#ffffff', tear: '#eef4f2',
    hair: '#0a142c', hairLine: '#274368', hairLit: '#5d7fa3', hairRim: '#bfd0da', shirt: '#8da3b3', shirtDeep: '#566d84', shirtRim: '#e3ebe8',
    jacket: '#91382a', jacketDeep: '#551f26', jacketRim: '#f0824c', jacketInk: '#270f1c', lining: '#6d2822', liningDeep: '#5a2120', liningLit: '#7b3127', zip: '#d9d3c0',
    dog: '#b9cadc', dogMid: '#8fa9c8', dogDeep: '#5f7ea6', dogLine: '#33507c', dogPale: '#dde6ec', dogRim: '#fbf5e4', dogEye: '#b3bfca', dogIris: '#2a1f22', noseShine: '#7389a6',
    moon: '#f8f2e1', ball: '#8f9da0', ballShade: '#4d6276', seam: '#2e4866', far: '#31597a', mid: '#19395c', near: '#0a1a36', pine: '#081630', mist: '#6d929d',
    deck: '#4b6379', deckLight: '#62798a', deckShade: '#2c435c', gap: '#050c1c', water: '#a9bfc4', edge: '#35536f', rain: '#b9ccd4', words: '#f8f2e1', hidden: '#3e6288', echo: '#93b3cc', stay: '#c9431f',
  };
  /** in the rain the moon's gone: the light is only what comes down from the sky, thin and from above */
  LAKE.STORM = { ...LAKE.NIGHT, lit: [1.6, 4.2], skin: '#74829a', skinDeep: '#425275', skinRim: '#c3d3dc', hairRim: '#8fb0c6', hairLine: '#33567f', jacketRim: '#d9673a', dogRim: '#fbf5e4', shirtRim: '#c9d8dc' };

  /** inside the coat: the blue goes out of the shade, the red comes into it, and the light comes up off the water, where they meet */
  LAKE.INSIDE = { ...LAKE.NIGHT, lit: [3.4, -4.6], skin: '#8d889a', skinDeep: '#574b67', skinRim: '#fbe6c8', skinLine: '#241b36', hair: '#0c1328', hairLine: '#2f4668', hairRim: '#c7d2d8', jacket: '#a8412d', jacketDeep: '#64262a', jacketRim: '#f68e55', lining: '#7a2e27', liningDeep: '#652422', liningLit: '#8b3a2d',
    dog: '#ccd2dc', dogMid: '#a3abc0', dogDeep: '#717a9a', dogLine: '#3f4a72', dogPale: '#ebeae6', dogRim: '#fffaea', dogShade: '#5b678d', dogEye: '#c0c0c8', echo: '#d8c2b4' };

  /** a palette part way between two (k 0–1): the light changing on them */
  LAKE.blend = (A, B, k) => { if (k <= 0) return A; if (k >= 1) return B; const o = {}; for (const q in A) o[q] = typeof A[q] === 'string' && A[q][0] === '#' ? (A[q] === B[q] ? A[q] : PRINT.mixHex(A[q], B[q], k)) : q === 'lit' ? A.lit.map((v, i) => lerp(v, B.lit[i], k)) : A[q]; return o; };

  // ------------------------------------------------------------------ the place, carved once
  const pine = (g, x, base, h, r, col) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(x - h * 0.012, base); g.lineTo(x - 1, base - h); g.lineTo(x + 1, base - h); g.lineTo(x + h * 0.012, base); g.fill();
    const n = Math.round(9 + h / 34);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), y = base - h * (0.97 - 0.86 * u), w = h * (0.035 + 0.20 * Math.pow(u, 0.85)) * (0.75 + r() * 0.45), dl = h * 0.030 * (0.7 + r()), dr = h * 0.030 * (0.7 + r());
      g.beginPath(); g.moveTo(x, y - h * 0.035);
      g.quadraticCurveTo(x - w * 0.55, y - h * 0.004, x - w, y + dl); g.quadraticCurveTo(x - w * 0.5, y + h * 0.024, x, y + h * 0.020);
      g.quadraticCurveTo(x + w * 0.5, y + h * 0.024, x + w * (0.8 + r() * 0.3), y + dr); g.quadraticCurveTo(x + w * 0.55, y - h * 0.004, x, y - h * 0.035); g.fill();
    }
  };
  const ridge = (seed, y0, amp, f) => { const n = PRINT.noise(seed), P = [[-M - 20, WL + 4, 1]]; for (let x = -M - 20; x <= W + M + 20; x += 36) P.push([x, y0 - amp * (n(x / f + 3, 0.5) - 0.25)]); P.push([W + M + 20, WL + 4, 1]); return P; };

  /** the still picture behind everybody: (W + 2M) × (WL + MT), its origin at (-M, -MT). o.front: only the hills and the pines, on nothing */
  LAKE.place = (C, o = {}) => {
    const cw = W + 2 * M, ch = WL + MT, storm = o.storm, c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d');
    if (o.front) g.translate(M, MT); else {
    g.drawImage(PRINT.block(cw, ch, storm ? C.stormSky : C.sky, { grain: 0.62, seed: 11, wipe: 0.05 }), 0, 0);
    g.translate(M, MT);
    if (!storm) {
    const [mx, my, mr] = o.moon || [556, 604, 138];
    const halo = g.createRadialGradient(mx, my, mr * 0.96, mx, my, mr * 1.9); halo.addColorStop(0, 'rgba(244,239,223,0.30)'); halo.addColorStop(1, 'rgba(244,239,223,0)');
    g.fillStyle = halo; g.fillRect(-M, -MT, cw, ch);
    dot(g, mx, my, mr, C.moon);
    // the moon has the wood in it too
    g.save(); g.beginPath(); g.arc(mx, my, mr, 0, 7); g.clip(); g.globalAlpha = 0.16; g.globalCompositeOperation = 'multiply';
    g.drawImage(PRINT.block(mr * 2, mr * 2, [[0, '#ffffff'], [0.6, '#dfe3df'], [1, '#8fa9b8']], { grain: 0.8, seed: 5, scale: 9 }), mx - mr, my - mr); g.restore();
    } }
    // far shore, near shore, pines
    const wash = (pts, top, bot, y0, y1) => { const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, top); s.addColorStop(1, bot); fill(g, pts, s); };
    const dim = (q) => (storm ? PRINT.mixHex(q, '#12284a', 0.56) : q);
    wash(ridge(21, 742, 120, 260), dim(C.far), dim(PRINT.mixHex(C.far, C.mist, 0.75)), 640, WL - 60);
    wash(ridge(34, 806, 120, 190), dim(C.mid), dim(PRINT.mixHex(C.mid, C.mist, 0.35)), 700, WL);
    const r = rnd(o.seed || 9);
    for (const [x, h] of [[-40, 330], [18, 392], [70, 300], [128, 352], [186, 262], [240, 300], [300, 214], [352, 190], [404, 150], [452, 128], [860, 150], [902, 214], [948, 268], [1000, 332], [1052, 300], [1104, 370]]) pine(g, x, WL, h, r, C.pine);
    fill(g, ridge(47, 858, 60, 120), C.pine);
    return c;
  };

  /** the jetty's end: the plank ends, the beam under them, the piles, and the dark water beneath */
  LAKE.jetty = (g, C, x0 = -M, x1 = W + M) => {
    const D = DECK;
    g.fillStyle = C.gap; g.fillRect(x0, D + 34, x1 - x0, WL - D - 34);
    for (const [y, a, b] of [[WL - 5, -20, 84], [WL - 9, 140, 236], [WL - 4, 262, 420], [WL - 10, 440, 508], [WL - 6, 570, 690], [WL - 10, 716, 800], [WL - 4, 820, 950], [WL - 8, 1004, 1100]]) line(g, [[a, y], [lerp(a, b, 0.3), y - 2], [lerp(a, b, 0.7), y + 1.5], [b, y - 0.5]], 3.2, C.deckShade, 0.02);
    for (const x of [96, 536, 976]) { const P = [[x - 30, D + 30, 1], [x + 30, D + 30, 1], [x + 29, WL + 2, 1], [x - 29, WL + 2, 1]]; fill(g, P, C.deckShade); inside(g, P, () => fill(g, [[x + 4, D], [x + 30, D], [x + 30, WL + 9], [x + 8, WL + 9]], C.near)); }
    g.fillStyle = C.deckShade; g.fillRect(x0, D + 24, x1 - x0, 20);                 // the beam
    line(g, [[x0, D + 44], [540, D + 44.6], [x1, D + 44]], 4, C.ink, 1);
    for (const [a, b] of [[30, 190], [300, 430], [560, 760], [840, 1000]]) line(g, [[a, D + 35], [(a + b) / 2, D + 36.5], [b, D + 34.5]], 2, C.near, 0.03);
    const r = rnd(5);
    for (let x = x0 - 30, i = 0; x < x1; i++) {                                      // the planks, end on, each with its rings
      const w = 118 + r() * 34, y = D + (r() - 0.5) * 3, P = [[x + 2, y, 1], [x + w - 3, y + (r() - 0.5) * 2, 1], [x + w - 3, D + 26, 1], [x + 2, D + 26, 1]];
      fill(g, P, i % 3 === 1 ? PRINT.mixHex(C.deck, C.deckLight, 0.5) : C.deck);
      inside(g, P, () => { const cx = x + w * (0.25 + r() * 0.5), cy = D + 26 + 8 + r() * 26; g.strokeStyle = C.deckShade; for (let k = 1; k < 9; k++) { g.lineWidth = 1.3 + r() * 1.1; g.beginPath(); g.ellipse(cx, cy, k * 11 + r() * 3, k * 6.4, 0, Math.PI, Math.PI * 2); g.stroke(); } });
      key(g, P, 3.4, C.ink, true, 0.25);
      x += w;
    }
  };

  LAKE.ball = (g, C, x, y, a = 0, r = 29) => {
    dot(g, x, y, r + 2, C.ink); dot(g, x, y, r - 1.6, C.ball);
    g.save(); g.beginPath(); g.arc(x, y, r - 1.6, 0, 7); g.clip();
    fill(g, [[x - r, y + r * 0.1], [x, y + r * 0.42], [x + r, y + r * 0.1], [x + r, y + r * 1.3], [x - r, y + r * 1.3]], C.ballShade);
    g.translate(x, y); g.rotate(a);
    line(g, [[-r * 0.72, -r], [-r * 0.30, -r * 0.45], [-r * 0.28, r * 0.35], [-r * 0.74, r]], 4.2, C.seam, 1); line(g, [[r * 0.72, -r], [r * 0.30, -r * 0.35], [r * 0.28, r * 0.45], [r * 0.74, r]], 4.2, C.seam, 1);
    g.restore();
  };

  // ------------------------------------------------------------------ the two halves
  let place = null, shore = null, moonless = null, dark = null, altC = null, lakeC = null, realC = null, grain = null;
  const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  LAKE.build = () => {
    if (place) return;
    place = LAKE.place(LAKE.NIGHT);
    grain = PRINT.block(W + 2 * M, WL + MT, [[0, '#757a80'], [1, '#757a80']], { grain: 1.0, seed: 23, scale: 12, wipe: 0 });   // laid over the figures: no flat colour is quite flat
  };
  /** where it all meets the lake: glints on the dark water under the boards, none of them in a row */
  LAKE.shoreline = (g, C) => { for (const [x, y, w, h] of [[34, 3, 50, 2.6], [122, 10, 24, 1.8], [226, 2, 74, 3], [322, 12, 30, 1.7], [404, 5, 40, 2.3], [498, 9, 22, 1.7], [618, 2, 66, 2.8], [706, 13, 28, 1.7], [800, 5, 46, 2.4], [902, 10, 26, 1.8], [1004, 2, 60, 2.8]]) line(g, [[x - w / 2, WL - y], [x, WL - y - 0.8], [x + w / 2, WL - y + 0.4]], h, C.water, 0.02); };
  /** draw what's near us a little bigger, about the middle of the waterline, which never moves. (The moon, the hills and the pines are too far off to grow) */
  LAKE.near = (g, k, fn) => { if (!k || k === 1) return fn(); g.save(); g.translate(W / 2, WL); g.scale(k, k); g.translate(-W / 2, -WL); fn(); g.restore(); };
  LAKE.nearAt = (k, x, y) => [W / 2 + (x - W / 2) * (k || 1), WL + (y - WL) * (k || 1)];
  /** the scene above the waterline, into a canvas whose origin is (-M, -MT). P.dog is null in the real world. P.zoom: LAKE.near's k. P.bare: nobody there at all */
  LAKE.above = (g, C, P) => {
    LAKE.build(C);
    if (P.bare) moonless = moonless || LAKE.place(LAKE.NIGHT, { moon: [-9999, -9999, 1] });                // the shore further along: there's only one moon
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(P.bare ? moonless : place, 0, 0); g.translate(M, MT);
    if (P.clouds) { shore = shore || LAKE.place(LAKE.NIGHT, { front: 1 }); LAKE.clouds(g, P.clouds); g.drawImage(shore, -M, -MT); }          // behind the hills and the pines, in front of the moon
    if (P.storm) { dark = dark || LAKE.place(LAKE.NIGHT, { storm: 1 }); g.save(); g.globalAlpha = P.storm; g.drawImage(dark, -M, -MT); g.restore(); }
    if (P.scene) { P.scene(g, C); g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.58; g.drawImage(grain, -M, -MT); g.restore(); LAKE.shoreline(g, C); return; }
    LAKE.near(g, P.zoom, () => {
    LAKE.jetty(g, C); if (P.bare) return;
    if (P.boy.share) BOY.sharing(g, P.boy, C, DECK, () => { if (P.dog) DOG.lying(g, P.dog, C, DECK); LAKE.ball(g, C, P.ball.x, P.ball.y, P.ball.a); });
    else {
      if (P.dog) DOG.lying(g, P.dog, C, DECK);
      LAKE.ball(g, C, P.ball.x, P.ball.y, P.ball.a); BOY.lying(g, P.boy, C, DECK); if (P.dog) DOG.pawOn(g, P.dog, C, DECK);
    }
    if (P.over) P.over(g, C);
    LAKE.rain(g, C, P.rain);
    });
    g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.58; g.drawImage(grain, -M, -MT); g.restore();
    LAKE.near(g, P.zoom, () => LAKE.shoreline(g, C));
    if (P.words) P.words(g);
  };

  /** the weather coming in: flat clouds sliding across from both sides until the moon is gone. k: 0 to 1 */
  LAKE.clouds = (g, k) => {
    for (const [x, y, w, h, from, col] of [[300, 474, 1020, 92, -1, '#1a3659'], [770, 540, 1000, 96, 1, '#13294a'], [380, 612, 1080, 104, -1, '#183253'], [720, 684, 1040, 96, 1, '#142c4d'], [480, 752, 1040, 88, -1, '#193455']]) {
      const cx = x + from * (1 - k) * 1010, at = (u, v) => [cx + w * u, y + h * v];                              // long flat-bottomed clouds, round at both ends
      const T = [[-0.50, 0.10], [-0.475, -0.24], [-0.41, -0.36], [-0.34, -0.62], [-0.23, -0.66], [-0.15, -0.96], [0, -1.04], [0.11, -0.80], [0.20, -0.84], [0.30, -0.56], [0.40, -0.44], [0.475, -0.20], [0.50, 0.12]].map((q) => at(...q)), P = [...T, at(0.46, 0.38), at(0.2, 0.46), at(-0.2, 0.46), at(-0.46, 0.36)];
      fill(g, P, col); line(g, T, 2.2, '#2c4d74', 0.03);
    }
  };
  // ------------------------------------------------------------------ rain: long thin lines, cut once and sliding, that stop at whatever they hit
  const RAIN = (() => { const r = rnd(61), out = []; for (let i = 0; i < 190; i++) out.push({ x: -80 + r() * 1300, u: r(), len: 260 + r() * 460, w: 1.3 + r() * 1.3, v: 1500 + r() * 700, ink: r() < 0.26 }); return out; })();
  const SLANT = -0.085;                                             // how far a line leans for each px it falls
  /** o.t, o.k (0–1: how hard), o.dry: a list of points: nothing falls inside it */
  LAKE.rain = (g, C, o) => {
    if (!o || !(o.k > 0)) return;
    g.save();
    if (o.dry) { const P = new Path2D(); P.rect(-M, -MT, W + 2 * M, WL + MT); P.addPath(CUT.path(o.dry, true)); g.clip(P, 'evenodd'); }
    const span = WL + MT + 700, n = Math.round(RAIN.length * o.k);
    for (let i = 0; i < n; i++) {
      const q = RAIN[i], y = ((q.u * span + o.t * q.v) % span) - MT - 640, x = q.x + SLANT * (y + 300);
      g.globalAlpha = q.ink ? 0.55 : 0.62; line(g, [[x, y], [x + SLANT * q.len * 0.5, y + q.len * 0.5], [x + SLANT * q.len, y + q.len]], q.w * (q.ink ? 1.2 : 1), q.ink ? C.ink : C.rain, [0.25, 0.7], 40);
    }
    g.restore();
  };
  /** drops bursting along a line: small cut marks, a new set about 14 times a second */
  LAKE.splash = (g, C, pts, n, t, seed = 3) => {
    const S = CUT.sample(pts, false, 8), f = Math.floor(t * 14);
    for (let i = 0; i < n; i++) { const r = rnd(seed * 977 + i * 131 + f * 7919), q = S[Math.floor(r() * S.length)], k = 0.6 + r() * 0.8; line(g, [[q[0] - 9 * k, q[1] - 3], [q[0], q[1] - 6 * k], [q[0] + 9 * k, q[1] - 3]], 2.6, C.rain, 0.1); for (let j = 0; j < 2; j++) { const a = -Math.PI * (0.18 + 0.64 * r()), d = (9 + r() * 15) * k, l = 2.5 + r() * 4, x = q[0] + Math.cos(a) * d, y = q[1] - 3 + Math.sin(a) * d; line(g, [[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 2, C.rain, 0.5); } }
  };

  /**
   * the skin of the water, laid over a picture of the lake's half. Broken water is done the way a block-cutter would do it: the picture is cut into strips and
   * every strip slides whole, with slivers of plain dark water opening between them. Nothing is stretched and nothing melts. o.t: seconds; o.calm: 0 stops the slight tremble of still water.
   * o.rings: [{ x, y, age, k, fade, slide, speed, only, stop, home }]: a touch at (x, y), age seconds ago (only: 2: just the first two rings; stop: the age at which they
   * stop travelling; home: { t, moon: [start, spread], rest: [start, spread] }: then they slide home, one strip after another). The strips lie along the rings and slide round them, one way and then the other.
   * o.rain: 0–1: level strips, swaying, and a ring for every drop. o.still: the sheltered patch, where nothing falls: a list of points, or a function that paints it.
   * o.heal: 0–1: the strips closing up again (1: whole). o.alt, o.wipe: another picture of the same half, and the age of the touch at which the strips begin to
   * carry it: every strip that leaves the finger after that has o.alt in it, so the change travels out strip by strip
   */
  const SPEED = 640, ASP = 0.60, BAND = 46;
  const strips = (() => { const n = PRINT.noise(97); return (i, j) => (n(i * 7.31 + 3, j * 3.7) - 0.5) * 2; })();
  let DX = null, GP = null, TN = null, MASK = null, MK = null; const WIDE = {};
  // sliding home: for each strip of a ring that has stopped, how far it still is from its place (1: as far as it went; 0: home). The moon's go first, from the shore up
  const nearMoon = (x, y) => { const a = clamp((238 - Math.abs(x - 556)) / 84), b = clamp((800 - y) / 50) * clamp((y - 396) / 44), q = Math.min(a, b); return q * q * (3 - 2 * q); };
  const homes = (q) => {
    const { t, rest } = q.home, moon = q.home.moon || rest, out = { moon: [], rest: [] }, back = (p) => { p = clamp(p); return 1 + 2.3 * Math.pow(p - 1, 3) + 1.3 * Math.pow(p - 1, 2); };
    for (let j = 0; j < q.af; j++) { const rho = (Math.exp((q.af - j - 0.5) * 0.045) - 1) * 40 / 0.045; out.moon[j] = q.home.moon ? 1 - back((t - moon[0] - moon[1] * clamp((rho - 270) / 470)) / 0.46) : 1 - back((t - rest[0] - rest[1] * clamp(rho / 1300)) / 0.46); out.rest[j] = 1 - back((t - rest[0] - rest[1] * clamp(rho / 1300)) / 0.46); }
    return out;
  };
  /* (o.view: { x0, y0, w, h, mx, my } paints another window of the same lake.) */
  LAKE.water = (src, out, o) => {
    const { x0: OX, y0: OY, w: VW, h: VH, mx: MX, my: MY } = o.view || { x0: 0, y0: 0, w: W, h: WL, mx: M, my: MT };          // the window: its corner in the scene, its size, and where the scene's (0, 0) is in src
    const sw = src.width, sg = src.getContext('2d'), A = new Uint32Array(sg.getImageData(0, 0, sw, src.height).data.buffer), sh = src.height;
    const A2 = o.alt ? new Uint32Array(o.alt.getContext('2d').getImageData(0, 0, sw, src.height).data.buffer) : null, along = (rho) => Math.log(1 + 0.045 * rho / 40) / 0.045, FR = (age) => age * SPEED / (1 + age / 6), WIPE = o.alt ? along(FR(o.wipe)) : 1e9;
    const og = out.getContext('2d'), im = og.createImageData(VW, VH), B = new Uint32Array(im.data.buffer), t = o.t || 0, calm = o.calm ?? 1, R = (o.rings || []).filter((q) => q.age > 0), heal = 1 - (o.heal || 0);
    const INK = [6, 13, 31], PALE = [201, 218, 224], wet = o.rain || 0, still = o.still;
    for (const q of R) { const st = q.stop, a = !st || q.age < st ? q.age : st + 0.35 * (1 - Math.exp(-(q.age - st) / 0.35)); q.front = FR(a) * (q.speed || 1); q.af = along(q.front); q.kj = q.home ? homes(q) : null; }                              // how far the first ring has got; once they stop, which strips have slid home
    if (o.view) { WIDE.z = WIDE.z && WIDE.z.length === VW * VH ? WIDE.z : new Float32Array(VW * VH); } else { DX = DX || new Float32Array(W * WL); GP = GP || new Float32Array(W * WL); TN = TN || new Float32Array(W * WL); DX.fill(0); GP.fill(0); TN.fill(0); }   // TN: + pale, − dark; GP: plain water, no picture in it. (A wider window has no rain and no drops in it)
    const dX = o.view ? WIDE.z : DX, gP = o.view ? WIDE.z : GP, tN = o.view ? WIDE.z : TN;
    if (still) { MASK = MASK || canvasOf(W, WL); const mg = MASK.getContext('2d', { willReadFrequently: true }); mg.clearRect(0, 0, W, WL); if (typeof still === 'function') still(mg); else fill(mg, still, '#fff'); MK = mg.getImageData(0, 0, W, WL).data; }
    const sheltered = (x, y) => (still && x >= 0 && y >= 0 && x < W && y < WL && MK[((y | 0) * W + (x | 0)) * 4 + 3] > 127 ? 1 : 0);
    const ringAt = (cx, cy, age, life, sc, asp, slide) => {
      const rad = 178 * sc * Math.pow(age / life, 0.72), env = Math.pow(1 - age / life, 0.9), th = 1.7 * sc + 0.5, x0 = Math.max(0, Math.floor(cx - rad - 4)), x1 = Math.min(W - 1, Math.ceil(cx + rad + 4)), y0 = Math.max(0, Math.floor(cy - rad * asp - 4)), y1 = Math.min(WL - 1, Math.ceil(cy + rad * asp + 4));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const ex = x - cx, ey = (y - cy) / asp, rho = Math.sqrt(ex * ex + ey * ey), i = y * W + x; if (sheltered(x, y)) continue;
        if (rho < rad && rho > rad - 24 * sc) DX[i] += slide * env; else if (rho < rad - 24 * sc && rho > rad - 48 * sc) DX[i] -= slide * env * 0.7;
        for (const [off, g0] of [[0, 1], [-24 * sc, 0.6]]) { if (rad + off < 4) continue; const dd = Math.abs(rho - rad - off); if (dd < th + 1) { const k2 = clamp((th - dd) / 1.1 + 0.5) * env * g0; if (k2 > Math.abs(TN[i])) TN[i] = ey < 0 ? k2 : -k2; } }
      }
    };
    for (const q of (o.view ? [] : o.drops) || []) if (q.age > 0 && q.age < 1.5) ringAt(q.x, q.y, q.age, 1.5, q.s || 1.7, 0.5, q.slide ?? 30);
    if (wet > 0) {
      // level strips, thin by the shore and thick near us, their edges a little wavy, each slid its own way and swaying
      const n = PRINT.noise(71), edges = [WL]; let k = 0; while (edges[edges.length - 1] > -20) { const y = edges[edges.length - 1], dp = WL - y; edges.push(y - (9 + dp * 0.030) * (0.7 + 0.6 * n(k * 1.7, 9))); k++; }
      const wavy = new Float32Array(W); for (let x = 0; x < W; x++) wavy[x] = 1;
      for (let x = 0; x < W; x++) {
        let j = 0;
        for (let y = WL - 1; y >= 0; y--) {
          const dp = WL - y, wv = (n(x / 74 + 11, dp / 200 + t * 0.5) - 0.5) * (6 + dp * 0.02), yy = y + wv; while (j < edges.length - 2 && yy < edges[j + 1]) j++; while (j > 0 && yy >= edges[j]) j--;
          if (sheltered(x, y)) continue;
          const amp = Math.min(1, dp / 60) * (4 + dp * 0.024) * wet, sl = strips(j, 1) * amp * 1.2 + Math.sin(t * 5.2 + j * 2.3) * amp * 0.6, i = y * W + x; DX[i] = sl;
          const from = edges[j] - yy, gap = Math.max(0, Math.sin(x / (46 + dp * 0.16) + j * 2.4 + 1.3 * Math.sin(t * 1.7 + j)) - 0.15) * (3 + dp * 0.017) * wet * Math.min(1, dp / 50); if (from < gap + 0.5) GP[i] = clamp(gap - from + 0.5); else if (from < gap + 1.9 && gap > 2.4) TN[i] = 0.34 * wet;
        }
      }
      // every drop leaves its ring: two thin crisp ellipses, and the picture inside them jumps
      const EVERY = 0.034, LIFE = 0.95;
      for (let j = Math.max(0, Math.floor((t - LIFE) / EVERY)); j * EVERY < t; j++) {
        const r = rnd(j * 7349 + 11), age = t - j * EVERY - r() * EVERY; if (age <= 0 || age > LIFE) continue;
        const cx = -40 + r() * (W + 80), dep = Math.pow(r(), 0.8), cy = WL - 24 - dep * (WL - 30); if (sheltered(cx, cy) || r() > wet) continue;
        ringAt(cx, cy, age, LIFE, 0.5 + 0.9 * dep, 0.36 + 0.12 * dep, (r() - 0.5) * 26);
      }
    }
    for (let Y = 0; Y < VH; Y++) {
      const y = Y + OY, far = clamp((WL - y) / 230), wob = calm * far * (1.25 * Math.sin(y / 21 + t * 1.9) + 0.8 * Math.sin(y / 8.3 - t * 2.7));
      for (let X = 0; X < VW; X++) {
        const x = X + OX, I = Y * VW + X, tn = tN[I];
        let sx = x + wob + dX[I], sy = y, dark = tn < 0 ? -tn : 0, pale = tn > 0 ? tn : 0, S = A, bare = gP[I], tint = 0;
        for (let q = 0; q < R.length; q++) {
          const g0 = R[q], ex = sx - g0.x, ey = (g0.y - sy) / ASP, rho = Math.sqrt(ex * ex + ey * ey); if (rho > g0.front || rho < 2) continue;
          // the strips travel out with the ring: narrow by the finger, wider far from it
          const w0 = 40, wb = 0.045, width = w0 + wb * rho, G = g0.af - along(rho), j = Math.floor(G), f = G - j, away = g0.kj ? lerp(g0.kj.rest[j] ?? 1, g0.kj.moon[j] ?? 1, nearMoon(x, y)) : 1, full = Math.exp(-g0.age * (g0.fade ?? 0.20)) * (g0.k ?? 1) * heal, live = full * Math.max(0, away); if (j >= WIPE) S = A2;
          const slide = (j % 2 ? -1 : 1) * (0.62 + 0.38 * Math.abs(strips(j, 2))) * 24 * (g0.slide ?? 1) * full * away * (g0.kj ? 1 + 0.14 * Math.sin((o.t || 0) * 2.1 + j * 1.7) : 1) * Math.min(1, rho / 130), th = slide / Math.max(rho, 60), c = Math.cos(th), sn = Math.sin(th);
          sx = g0.x + ex * c - ey * sn; sy = g0.y - (ex * sn + ey * c) * ASP;
          if (live > 0.02 && !(j >= g0.only)) {
            tint += (j % 2 ? -0.10 : 0.07) * live; const from = f * width, most = (4.5 + 0.026 * rho) * Math.sqrt(live) * Math.min(1, rho / 70);
            if (from < most + 4) {
              const a0 = Math.atan2(ey, ex), n = 3 + (((j * 5) % 4) + 4) % 4, ph = strips(j, 3) * 6.3, gap = most * Math.max(0, 0.72 * Math.sin(a0 * n + ph) + 0.42 * Math.sin(a0 * (2 * n + 1) + ph * 1.7) + 0.12);
              if (from < gap + 0.5) bare = Math.max(bare, clamp(gap - from + 0.5)); else { const lw = 1.8 + 1.5 * Math.exp(-rho / 260); if (from < gap + 0.5 + lw) pale = Math.max(pale, Math.min(1, live * 1.6) * clamp(gap / 3.2 + 0.22) * clamp(gap + 0.5 + lw - from)); }
            }
          }
        }
        if (sy > WL - 2) sy = 2 * (WL - 2) - sy;                     // under the waterline there's no picture: fold it back, never smear its last row
        let u = sx + MX, v = sy + MY; if (u < 0) u = 0; else if (u > sw - 2) u = sw - 2; if (v < 0) v = 0; else if (v > sh - 2) v = sh - 2;
        const i = u | 0, j = v | 0, a = u - i, b = v - j, p = j * sw + i, c0 = S[p], c1 = S[p + 1], c2 = S[p + sw], c3 = S[p + sw + 1], w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b;
        let r = (c0 & 255) * w0 + (c1 & 255) * w1 + (c2 & 255) * w2 + (c3 & 255) * w3, gg = (c0 >> 8 & 255) * w0 + (c1 >> 8 & 255) * w1 + (c2 >> 8 & 255) * w2 + (c3 >> 8 & 255) * w3, bb = (c0 >> 16 & 255) * w0 + (c1 >> 16 & 255) * w1 + (c2 >> 16 & 255) * w2 + (c3 >> 16 & 255) * w3;
        if (tint) { const k = Math.abs(tint), q = tint > 0 ? PALE : INK; r += (q[0] - r) * k; gg += (q[1] - gg) * k; bb += (q[2] - bb) * k; }
        if (bare) { const k = bare * 0.94, u2 = clamp((y - 240) / 600); r += (8 + 14 * u2 - r) * k; gg += (22 + 34 * u2 - gg) * k; bb += (47 + 42 * u2 - bb) * k; }
        if (wet) { const k = wet * 0.42 * clamp((WL - y) / 60) * (1 - sheltered(x, y)); r += (10 - r) * k; gg += (27 - gg) * k; bb += (54 - bb) * k; }
        if (pale) { const k = pale * 0.82; r += (PALE[0] - r) * k; gg += (PALE[1] - gg) * k; bb += (PALE[2] - bb) * k; }
        if (dark) { const k = dark * 0.85; r += (INK[0] - r) * k; gg += (INK[1] - gg) * k; bb += (INK[2] - bb) * k; }
        B[I] = 0xff000000 | (bb & 255) << 16 | (gg & 255) << 8 | (r & 255);
      }
    }
    og.putImageData(im, 0, 0);
  };

  /** the frame: the lake's half on top, through its water; the real one flipped under it, perfectly still */
  LAKE.frame = (g, C, lake, real, water = {}) => {
    lakeC = lakeC || canvasOf(W + 2 * M, WL + MT); realC = realC || canvasOf(W + 2 * M, WL + MT); LAKE.out = LAKE.out || canvasOf(W, WL);
    LAKE.above(lakeC.getContext('2d', { willReadFrequently: true }), C, lake);
    LAKE.above(realC.getContext('2d'), C, real);
    if (lake.without) { altC = altC || canvasOf(W + 2 * M, WL + MT); LAKE.above(altC.getContext('2d', { willReadFrequently: true }), C, { ...lake, dog: null }); water.alt = altC; }
    LAKE.water(lakeC, LAKE.out, water);
    g.drawImage(LAKE.out, 0, 0);
    g.save(); g.translate(0, 2 * WL); g.scale(1, -1); g.beginPath(); g.rect(0, 2 * WL - H, W, H - WL); g.clip();
    g.drawImage(realC, -M, -MT);
    g.restore();
  };
  /**
   * the camera turning on its axis: the same frame, painted wide enough to fill the screen at any angle, and turned about the screen's middle. Its middle is the
   * frame itself, pixel for pixel, so it starts and ends without a seam; past its edges the shore goes on, as its own mirror image. angles: the camera's angle at
   * several moments while the shutter is open (radians): they're averaged, as film would. extra(g): whatever else belongs to the picture (the words), in its own places
   */
  const RW = 2204, RX = 562, RY = 142, SM = 60, STOP = 262; let bareC = null, wideS = null, wideO = null, wideP = null;
  LAKE.roll = (g, C, lake, real, water, angles, extra) => {
    lakeC = lakeC || canvasOf(W + 2 * M, WL + MT); realC = realC || canvasOf(W + 2 * M, WL + MT); bareC = bareC || canvasOf(W + 2 * M, WL + MT);
    LAKE.above(lakeC.getContext('2d', { willReadFrequently: true }), C, lake); LAKE.above(realC.getContext('2d'), C, real); LAKE.above(bareC.getContext('2d'), C, { zoom: lake.zoom, bare: 1 });
    // three across: the shore mirrored, the scene, the shore mirrored. (q: a canvas context whose origin is the scene's own)
    const across = (q, mid) => { q.fillStyle = C.sky[0][1]; q.fillRect(-RX - SM, -STOP, RW + 2 * SM, STOP - MT + 2); q.save(); q.translate(-M, -MT); q.save(); q.scale(-1, 1); q.drawImage(bareC, 0, 0); q.restore(); q.save(); q.translate(2 * (W + 2 * M), 0); q.scale(-1, 1); q.drawImage(bareC, 0, 0); q.restore(); q.drawImage(mid, 0, 0); q.restore(); };
    wideS = wideS || canvasOf(RW + 2 * SM, WL + RY + SM); const s = wideS.getContext('2d', { willReadFrequently: true }); s.setTransform(1, 0, 0, 1, RX + SM, RY + SM); across(s, lakeC);
    wideO = wideO || canvasOf(RW, WL + RY); LAKE.water(wideS, wideO, { ...water, view: { x0: -RX, y0: -RY, w: RW, h: WL + RY, mx: RX + SM, my: RY + SM } });
    wideP = wideP || canvasOf(RW, RW); const p = wideP.getContext('2d'); p.setTransform(1, 0, 0, 1, 0, 0); p.drawImage(wideO, 0, 0);
    p.save(); p.beginPath(); p.rect(0, WL + RY, RW, RW); p.clip(); p.translate(RX, RY + 2 * WL); p.scale(1, -1); across(p, realC); p.restore();
    p.save(); p.translate(RX, RY); extra(p); p.restore();
    g.save(); g.imageSmoothingQuality = 'high'; const al = g.globalAlpha; angles.forEach((a, i) => { g.globalAlpha = al / (i + 1); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(W / 2, H / 2); g.rotate(a); g.drawImage(wideP, -RX - W / 2, -RY - H / 2); }); g.restore();
  };
  /** a leaf on the water: the first time round, a leaf in the sky that doesn't fall. Dark, small, its lit edge towards the moon */
  LAKE.leaf = (g, x, y, a, dim = 0) => {
    const col = (q) => PRINT.mixHex(q, '#0a1b36', dim), P = [[-21, 1, 1], [-11, -7.5], [3, -8.5], [15, -4], [22, 1.5, 1], [12, 6.5], [-2, 7.5], [-13, 5]];
    g.save(); g.translate(x, y); g.rotate(a); fill(g, P.map((q) => [q[0] * 1.14, q[1] * 1.3, q[2]]), LAKE.NIGHT.ink); fill(g, P, col('#7f9db4')); inside(g, P, () => fill(g, [[-24, 2.5], [-8, -2.5], [10, -1], [24, 3], [24, 12], [-24, 12]], col('#2c4c70')));
    line(g, [[-29, 3], [-20, 1], [2, 0.5], [20, 1.5]], 1.8, LAKE.NIGHT.ink, [0.5, 0.05]); for (const [u, v, w, z] of [[-9, 0.5, -3, -5], [2, 0.5, 8, -4.5], [-6, 1, -1, 5], [5, 1, 11, 4.5]]) line(g, [[u, v], [w, z]], 1.2, LAKE.NIGHT.ink, 0.1); g.restore();
  };
  /** words turned right round, for a phone held the other way up: they sit where the words at the same place would be reflected */
  LAKE.turned = (g, fn) => { g.save(); g.translate(W, 2 * WL); g.rotate(Math.PI); fn(g); g.restore(); };
})();
