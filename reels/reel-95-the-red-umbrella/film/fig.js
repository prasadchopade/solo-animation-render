// fig.js: the people, second look. A record sleeve at night: one lamp from the left, every form cut into light and shadow.
// No dot eyes, no round heads, no outlines. Heads are about 92 wide and 134 tall around (0, 0).
(() => {
  const P = window.PAINT, { mix } = P, { mulberry32, lerp } = window.C;
  const N = {
    night: '#0a1015', night2: '#111d25', petrol: '#1c2f3a', teal: '#2f4753', slate: '#768990', pale: '#b7c0bd', cream: '#f2e8d3', lamp: '#f2e8d3', lampD: '#b9b19f',
    red: '#e02a1b', redD: '#a81b12', redDD: '#6a110c', cat: '#f08a1f', catD: '#a94f0c', catDD: '#5a2a0a', road: '#0f161b',
    skinA: '#eee0c8', skinB: '#d3c3a9', skinC: '#a79883', skinD: '#7c7063', moss: '#2a3a40', wine: '#26313a',
  };
  const sh = (c, k = 0.62) => mix(c, N.night, k);                     // the same colour, out of the light

  // smooth closed curve through points
  function curve(g, p, k = 1 / 6) { const n = p.length; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n]; g.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]); } g.closePath(); }
  const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };

  const HAIRC = { ink: '#12161b', dark: '#1b2127', brown: '#3a3f42', auburn: '#4d5354', fair: '#bdb6a5', grey: '#a3a8a6', white: '#f0e7d4' };

  // hair, as cut shapes: [behind the head, over it]. h: half-height of the head
  const HAIR = {
    none: [null, null],
    crop: [null, (g, w, h) => curve(g, [[-w * 1.03, -h * .18], [-w * 1.06, -h * .72], [-w * .55, -h * 1.12], [w * .2, -h * 1.16], [w * .86, -h * .92], [w * 1.05, -h * .5], [w * 1.0, -h * .14], [w * .84, -h * .46], [w * .2, -h * .66], [-w * .55, -h * .58], [-w * .84, -h * .42]])],
    side: [null, (g, w, h) => curve(g, [[-w * 1.04, -h * .1], [-w * 1.1, -h * .7], [-w * .6, -h * 1.16], [w * .3, -h * 1.2], [w * .98, -h * .86], [w * 1.06, -h * .1], [w * .88, -h * .42], [w * .5, -h * .5], [-w * .5, -h * .78], [-w * .88, -h * .38]])],
    quiff: [null, (g, w, h) => curve(g, [[-w * 1.03, -h * .2], [-w * 1.0, -h * .82], [-w * .5, -h * 1.06], [w * .1, -h * 1.4], [w * .86, -h * 1.28], [w * 1.1, -h * .84], [w * 1.03, -h * .2], [w * .8, -h * .58], [w * .1, -h * .68], [-w * .8, -h * .56]])],
    long: [(g, w, h) => curve(g, [[-w * 1.24, h * 1.28], [-w * 1.3, -h * .2], [-w * .9, -h * 1.06], [0, -h * 1.22], [w * .9, -h * 1.06], [w * 1.3, -h * .2], [w * 1.24, h * 1.28], [w * .62, h * 1.22], [w * .7, h * .3], [-w * .7, h * .3], [-w * .62, h * 1.22]]), (g, w, h) => curve(g, [[-w * 1.1, h * .3], [-w * 1.12, -h * .6], [-w * .6, -h * 1.12], [w * .1, -h * 1.18], [w * .8, -h * 1.02], [w * 1.12, -h * .5], [w * 1.1, h * .3], [w * .94, -h * .2], [w * .5, -h * .7], [-w * .1, -h * .86], [-w * .7, -h * .5], [-w * .94, -h * .1]])],
    bob: [(g, w, h) => curve(g, [[-w * 1.3, h * .5], [-w * 1.36, -h * .3], [-w * .92, -h * 1.1], [0, -h * 1.24], [w * .92, -h * 1.1], [w * 1.36, -h * .3], [w * 1.3, h * .5], [w * .8, h * .56], [-w * .8, h * .56]]), (g, w, h) => curve(g, [[-w * 1.22, h * .42], [-w * 1.26, -h * .5], [-w * .8, -h * 1.12], [0, -h * 1.22], [w * .8, -h * 1.12], [w * 1.26, -h * .5], [w * 1.22, h * .42], [w * .92, h * .34], [w * .86, -h * .3], [w * .4, -h * .44], [-w * .5, -h * .36], [-w * .88, -h * .3], [-w * .94, h * .34]])],
    waves: [(g, w, h) => curve(g, [[-w * 1.2, h * .9], [-w * 1.5, h * .3], [-w * 1.28, -h * .3], [-w * 1.2, -h * .9], [-w * .4, -h * 1.26], [w * .5, -h * 1.26], [w * 1.24, -h * .84], [w * 1.36, -h * .2], [w * 1.5, h * .36], [w * 1.16, h * .92], [w * .7, h * .5], [-w * .7, h * .5]]), (g, w, h) => curve(g, [[-w * 1.08, -h * .02], [-w * 1.14, -h * .7], [-w * .5, -h * 1.16], [w * .3, -h * 1.18], [w * 1.0, -h * .86], [w * 1.1, -h * .1], [w * .8, -h * .5], [w * .1, -h * .6], [-w * .3, -h * .82], [-w * .86, -h * .42]])],
    afro: [(g, w, h) => { g.beginPath(); g.ellipse(0, -h * .52, w * 1.62, h * .98, 0, 0, 7); }, (g, w, h) => curve(g, [[-w * 1.1, -h * .1], [-w * 1.2, -h * .7], [-w * .5, -h * 1.2], [w * .5, -h * 1.2], [w * 1.2, -h * .7], [w * 1.1, -h * .1], [w * .84, -h * .52], [0, -h * .68], [-w * .84, -h * .52]])],
    bun: [(g, w, h) => { g.beginPath(); g.ellipse(w * .22, -h * 1.36, w * .52, h * .33, 0.1, 0, 7); }, (g, w, h) => curve(g, [[-w * 1.04, -h * .12], [-w * 1.08, -h * .72], [-w * .55, -h * 1.12], [w * .25, -h * 1.16], [w * .9, -h * .86], [w * 1.05, -h * .12], [w * .86, -h * .5], [w * .2, -h * .72], [-w * .62, -h * .6]])],
    pony: [(g, w, h) => curve(g, [[w * .4, -h * 1.0], [w * 1.3, -h * 1.1], [w * 1.95, -h * .3], [w * 1.66, h * .8], [w * 1.4, h * .1], [w * .9, -h * .5]]), (g, w, h) => curve(g, [[-w * 1.04, -h * .16], [-w * 1.04, -h * .74], [-w * .5, -h * 1.1], [w * .3, -h * 1.14], [w * .94, -h * .84], [w * 1.04, -h * .2], [w * .7, -h * .62], [-w * .6, -h * .56]])],
    plaits: [(g, w, h) => { g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * w * .82, h * .1); g.quadraticCurveTo(s * w * 1.5, h * .6, s * w * 1.28, h * 1.5); g.lineTo(s * w * .98, h * 1.46); g.quadraticCurveTo(s * w * 1.05, h * .7, s * w * .6, h * .4); g.closePath(); } }, (g, w, h) => curve(g, [[-w * 1.06, h * .1], [-w * 1.08, -h * .7], [-w * .5, -h * 1.1], [0, -h * 1.02], [w * .5, -h * 1.1], [w * 1.08, -h * .7], [w * 1.06, h * .1], [w * .84, -h * .42], [0, -h * .76], [-w * .84, -h * .42]])],
    sides: [null, (g, w, h) => { g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * w * .96, -h * .62); g.quadraticCurveTo(s * w * 1.34, -h * .3, s * w * 1.12, h * .2); g.quadraticCurveTo(s * w * .92, h * .02, s * w * .9, -h * .5); g.closePath(); } }],
    fuzz: [null, (g, w, h) => curve(g, [[-w * .8, -h * .56], [-w * .5, -h * 1.02], [0, -h * 1.1], [w * .5, -h * 1.02], [w * .8, -h * .56], [w * .3, -h * .8], [-w * .3, -h * .8]])],
  };

  /**
   * o: x y s r · skin · w h jaw (proportions, half-sizes) · hair, hairC · yaw -1..1 (which way the face points) · shade 0..1 (how far out of the lamp)
   *   eyes 'open' | 'squint' | 'lid' | 'shut' · look [x, y] · mouth 'grin' | 'smirk' | 'flat' | 'talk' | 'o' · brow (lift), knit (tilt) · ears · nose (length) · glasses · tache · beard · old
   */
  function head(g, o) {
    const { skin = N.skinB, w = 43, h = 67, jaw = 0.72, yaw = 0, shade = 0, eyes = 'squint', look = [0, 0], mouth = 'grin', brow = 0, knit = 0, ears = 0.8 } = o, kid = +(o.kid || 0), nose = lerp(o.nose ?? 1, .15, kid);
    const L = mix(skin, '#171a1f', shade * 0.72), S = mix(mix(skin, '#241f1f', .6), N.night, shade * 0.5), hc0 = HAIRC[o.hairC] || o.hairC || HAIRC.ink, hc = mix(hc0, N.night, 0.15 + shade * 0.55), hl = mix(mix(hc0, N.cream, 0.22), N.night, shade * 0.7), ink = '#120f10';
    const [hb, hf] = HAIR[o.hair || 'none'] || HAIR.none, fx = yaw * 13;
    g.save(); g.translate(o.x || 0, o.y || 0); g.rotate((o.r || 0) * Math.PI / 180); g.scale((o.s ?? 1), o.s ?? 1); g.lineCap = 'round'; g.lineJoin = 'round';
    if (hb) { hb(g, w, h); g.fillStyle = hc; g.fill(); }
    if (o.neck !== false) { g.fillStyle = S; poly(g, [[-w * .42, h * .5], [w * .46, h * .5], [w * .56, h * 1.5], [-w * .52, h * 1.5]]); g.fill(); g.fillStyle = L; poly(g, [[-w * .42, h * .94], [-w * .16, h * 1.06], [-w * .3, h * 1.5], [-w * .52, h * 1.5]]); g.fill(); }
    if (ears) for (const s of [-1, 1]) { const ex = s * (w + ears * 5) - fx * .5, ey = h * .04, rx = 5 + ears * 6, ry = 11 + ears * 7; g.fillStyle = s < 0 ? L : S; g.beginPath(); g.ellipse(ex, ey, rx, ry, s * .22, 0, 7); g.fill(); g.fillStyle = s < 0 ? S : sh(skin, .8); g.beginPath(); g.ellipse(ex + s * 1, ey + 1, rx * .5, ry * .55, s * .22, 0, 7); g.fill(); }
    const face = () => curve(g, [[0, -h], [w * .62, -h * .92], [w * .97, -h * .52], [w, -h * .06], [w * .92, h * .32], [w * jaw, h * .7], [w * .32, h * .97], [-w * .32, h * .97], [-w * jaw, h * .7], [-w * .92, h * .32], [-w, -h * .06], [-w * .97, -h * .52], [-w * .62, -h * .92]]);
    face(); g.fillStyle = L; g.fill();
    // the shadow's edge runs down the face like a profile: brow, bridge, nose, lips, chin
    const n = nose, X = (v) => fx + v;
    const edge = [[X(6), -h - 8], [X(9), -h * .5], [X(5), -h * .26], [X(1), -h * .13], [X(6 + 5 * n), h * .1 + 4 * n], [X(8 + 6 * n), h * .2 + 4 * n], [X(1), h * .27 + 3 * n], [X(2), h * .36], [X(8), h * .46], [X(3), h * .55], [X(7), h * .66], [X(9), h * .82], [X(4), h + 8]];
    g.save(); face(); g.clip(); g.fillStyle = S; g.beginPath(); edge.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.lineTo(w * 2, h + 8); g.lineTo(w * 2, -h - 8); g.closePath(); g.fill();
    if (o.beard) { g.fillStyle = mix(HAIRC[o.beard] || o.beard, N.night, .1 + shade * .5); curve(g, [[-w * 1.1, -h * .06], [-w * .82, h * .22], [-w * .4, h * .26], [fx, h * .22], [w * .5, h * .26], [w * .84, h * .22], [w * 1.1, -h * .06], [w * 1.1, h * 1.2], [-w * 1.1, h * 1.2]]); g.fill(); }
    if (o.old) { g.strokeStyle = S; g.lineWidth = 2.4; for (const [a, b, c, d] of [[-30, 12, -34, 34], [-37, -8, -43, -14], [-37, -3, -44, -5]]) { g.beginPath(); g.moveTo(a + fx, b); g.quadraticCurveTo((a + c) / 2 - 3 + fx, (b + d) / 2, c + fx, d); g.stroke(); } g.beginPath(); g.moveTo(-26 + fx, -h * .56); g.lineTo(-4 + fx, -h * .58); g.stroke(); }
    g.restore();
    // eyes: heavy upper lids. White only where the lamp reaches.
    for (const s of [-1, 1]) {
      const ex = fx + s * 19 - (s > 0 ? yaw * 3 : 0), ey = -h * lerp(.1, -.02, kid), lit = s < 0, r = lerp(10.5, 12.5, kid), em = lerp(1, 1.35, kid);
      if (eyes === 'open' || eyes === 'lid') {
        g.fillStyle = lit ? mix(N.cream, N.night, shade * .6) : mix(N.slate, N.night, .1 + shade * .5); g.beginPath(); g.moveTo(ex - r, ey + 1); g.quadraticCurveTo(ex, ey - (eyes === 'lid' ? 4 : 10) * em, ex + r, ey); g.quadraticCurveTo(ex, ey + 8 * em, ex - r, ey + 1); g.fill();
        g.save(); g.clip(); g.fillStyle = ink; g.beginPath(); g.ellipse(ex + look[0] * 6.4, ey + look[1] * 4 - 0.5, 4.7 * em, 5.6 * em, 0, 0, 7); g.fill(); g.restore();
        g.strokeStyle = ink; g.lineWidth = 3.8; g.beginPath(); g.moveTo(ex - r - 1, ey + 1); g.quadraticCurveTo(ex, ey - (eyes === 'lid' ? 5 : 11) * em, ex + r + 2, ey - 1); g.stroke();
      } else if (eyes === 'shut') { g.strokeStyle = ink; g.lineWidth = 3.4; g.beginPath(); g.moveTo(ex - r, ey - 1); g.quadraticCurveTo(ex, ey + 6, ex + r, ey - 1); g.stroke(); }
      else { g.fillStyle = ink; g.beginPath(); g.moveTo(ex - r, ey + 3); g.quadraticCurveTo(ex, ey - 8, ex + r, ey + 2); g.quadraticCurveTo(ex, ey - 1, ex - r, ey + 3); g.fill(); }
      if (!o.noBrow) { g.fillStyle = o.browC || (o.hair === 'none' ? sh(skin, .7) : hc); const by = -h * .3 - brow, t = knit * 4; poly(g, [[ex - s * 9, by + t], [ex + s * 12, by - 3 - t * .3], [ex + s * 12, by + 1 - t * .3], [ex - s * 9, by + 5.4 + t]]); g.fill(); }
    }
    // mouth
    const mx = fx * 1.05 + (o.mouthX || 0), my = h * .47, cr = mix(N.cream, N.night, shade * .55), crS = mix(N.slate, N.night, .1 + shade * .5);
    if (mouth === 'grin') {
      const m = () => { g.beginPath(); g.moveTo(mx - 18, my - 5); g.quadraticCurveTo(mx, my + 1, mx + 18, my - 5); g.quadraticCurveTo(mx + 9, my + 12, mx, my + 12); g.quadraticCurveTo(mx - 9, my + 12, mx - 18, my - 5); g.closePath(); };
      m(); g.fillStyle = cr; g.fill(); g.save(); m(); g.clip(); g.fillStyle = crS; g.fillRect(mx + 5, my - 12, 30, 30); g.restore(); g.strokeStyle = ink; g.lineWidth = 2.6; m(); g.stroke();
    } else if (mouth === 'smirk') { g.strokeStyle = ink; g.lineWidth = 3.6; g.beginPath(); g.moveTo(mx - 13, my + 2); g.quadraticCurveTo(mx + 2, my + 6, mx + 15, my - 5); g.stroke(); }
    else if (mouth === 'smile') { g.strokeStyle = ink; g.lineWidth = 3.4; g.beginPath(); g.moveTo(mx - 15, my - 2); g.quadraticCurveTo(mx, my + 9, mx + 15, my - 2); g.stroke(); }
    else if (mouth === 'flat') { g.strokeStyle = ink; g.lineWidth = 3.6; g.beginPath(); g.moveTo(mx - 12, my + 1); g.lineTo(mx + 12, my + 1); g.stroke(); }
    else { const op = o.open ?? .5, mw = o.mw ?? 1; if (mouth === 'talk' && op < .06) { g.strokeStyle = ink; g.lineWidth = 3.8; g.beginPath(); g.moveTo(mx - 10 * mw, my + 1); g.quadraticCurveTo(mx, my + 3, mx + 11 * mw, my + 1); g.stroke(); } else { g.fillStyle = ink; g.beginPath(); g.ellipse(mx + 1, my + 2, (9 + 3 * op) * mw, 2.6 + 9 * op, 0, 0, 7); g.fill(); if (mouth === 'talk' && op > .2) { g.fillStyle = cr; g.fillRect(mx - 5.5 * mw, my - 1.4 - 6 * op, 12 * mw, 3.4); } } }
    if (o.tache) { g.fillStyle = mix(HAIRC[o.tache], N.night, .1 + shade * .5); curve(g, [[mx - 25, my - 1], [mx - 11, my - 13], [mx, my - 10], [mx + 11, my - 13], [mx + 25, my - 1], [mx + 10, my - 4], [mx, my - 5], [mx - 10, my - 4]]); g.fill(); }
    if (hf) { hf(g, w, h); g.fillStyle = hc; g.fill(); g.save(); hf(g, w, h); g.clip(); g.fillStyle = hl; curve(g, [[-w * 1.3, -h * .3], [-w * 1.1, -h * .96], [-w * .5, -h * 1.3], [-w * .28, -h * 1.12], [-w * .78, -h * .84], [-w * .98, -h * .34]]); g.fill(); g.strokeStyle = hl; g.lineWidth = 1.7; if (o.hair === 'bun') for (let i = 0; i < 7; i++) { const a = -w + i * w * .32; g.beginPath(); g.moveTo(a, -h * (.5 + .13 * Math.sin(i * .52))); g.quadraticCurveTo(a * .7 + w * .06, -h * .98, w * .16 + a * .1, -h * 1.2); g.stroke(); } g.restore(); if (o.hair === 'bun') { g.strokeStyle = hl; g.lineWidth = 1.9; for (const [a, b, c] of [[.34, .20, .1], [.36, .12, 2.6]]) { g.beginPath(); g.ellipse(w * .22, -h * 1.36, w * a, h * b, .35, c, c + 2.6); g.stroke(); } g.strokeStyle = hc; g.lineWidth = 2; g.beginPath(); g.moveTo(w * .62, -h * 1.5); g.quadraticCurveTo(w * .95, -h * 1.62, w * 1.02, -h * 1.42); g.moveTo(-w * .98, -h * .3); g.quadraticCurveTo(-w * 1.12, -h * .05, -w * .98, h * .16); g.stroke(); } }
    if (o.glasses) { g.strokeStyle = o.glasses === true ? ink : o.glasses; g.lineWidth = 3.8; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * 19, -h * .1, 16, 15, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(fx - 3, -h * .12); g.lineTo(fx + 3, -h * .12); g.moveTo(fx - 35, -h * .13); g.lineTo(-w, -h * .16); g.moveTo(fx + 35, -h * .13); g.lineTo(w, -h * .16); g.stroke(); }
    g.restore();
  }

  // shoulders: one dark mass, the lamp on its left edge
  function bust(g, o) {
    const s = o.s ?? 1, W = o.sw ?? 82, H = o.bh ?? 420, c = mix(o.top || N.petrol, N.night, (o.bodyShade ?? o.shade ?? 0) * .7), d = sh(c, .5);
    g.save(); g.translate(o.x, o.y); g.scale(s, s);
    if (o.hair && HAIR[o.hair][0] && (o.hair === 'long' || o.hair === 'waves')) { /* hair falls in front of the coat: the head draws it */ }
    const body = () => { g.beginPath(); g.moveTo(-22, 84); g.bezierCurveTo(-W * .62, 94, -W * .98, 100, -W, 166); g.lineTo(-W - 6, H); g.lineTo(W + 6, H); g.lineTo(W, 166); g.bezierCurveTo(W * .98, 100, W * .62, 94, 24, 84); g.quadraticCurveTo(0, 104, -22, 84); g.closePath(); };
    body(); g.fillStyle = d; g.fill(); g.save(); body(); g.clip(); g.fillStyle = c; g.beginPath(); g.moveTo(-W - 20, 60); g.lineTo(0, 80); g.lineTo(-8, 130); g.quadraticCurveTo(-W * .42, 190, -W * .5, H); g.lineTo(-W - 20, H); g.closePath(); g.fill(); g.restore();
    if (o.collar) { g.fillStyle = mix(N.cream, N.night, (o.shade || 0) * .5); poly(g, [[-24, 82], [0, 112], [-12, 128], [-34, 92]]); g.fill(); g.fillStyle = N.slate; poly(g, [[24, 82], [0, 112], [12, 128], [34, 92]]); g.fill(); }
    g.restore();
    head(g, o);
  }

  // a limb: one ribbon, lit along one side
  function limb(g, a, b, c, w0, w1, col, o = {}) {
    const n = 16, q = (t, i) => { const k = .34, m = b[i] * (1 + k) - (a[i] + c[i]) * k / 2, u = 1 - t; return u * u * a[i] + 2 * u * t * m + t * t * c[i]; }, A = [], B = [], M = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = q(t, 0), y = q(t, 1), dx = q(Math.min(1, t + .02), 0) - q(Math.max(0, t - .02), 0), dy = q(Math.min(1, t + .02), 1) - q(Math.max(0, t - .02), 1), l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, t) / 2, nx = -dy / l, ny = dx / l; A.push([x + nx * w, y + ny * w]); B.push([x - nx * w, y - ny * w]); M.push([x + nx * w * (o.mid ?? .1), y + ny * w * (o.mid ?? .1)]); }
    g.fillStyle = sh(col, o.dark ?? .5); g.beginPath(); A.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); [...B].reverse().forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); g.fill();
    g.beginPath(); g.arc(a[0], a[1], w0 / 2, 0, 7); g.fill();
    const lit = o.flip ? B : A; g.fillStyle = col; g.beginPath(); lit.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); [...M].reverse().forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); g.fill();
  }

  function arm(g, S, E, W, w, col, o = {}) {
    const d = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [x / l, y / l, l]; }, a = d(S, E), b = d(E, W), rr = Math.min(a[2], b[2]) * (o.bend ?? .26), P0 = [E[0] - a[0] * rr, E[1] - a[1] * rr], P1 = [E[0] + b[0] * rr, E[1] + b[1] * rr], pts = [];
    for (let i = 0; i <= 6; i++) pts.push([lerp(S[0], P0[0], i / 6), lerp(S[1], P0[1], i / 6), lerp(w[0], w[1], i / 6 * .86)]);
    for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; pts.push([u * u * P0[0] + 2 * u * t * E[0] + t * t * P1[0], u * u * P0[1] + 2 * u * t * E[1] + t * t * P1[1], lerp(w[0], w[1], .86 + .14 * t)]); }
    for (let i = 1; i <= 6; i++) pts.push([lerp(P1[0], W[0], i / 6), lerp(P1[1], W[1], i / 6), lerp(w[1], w[2], i / 6)]);
    const A = [], B = [], M = [], k = (o.mid ?? .15) * (o.flip ? -1 : 1); pts.forEach((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], z = pts[Math.max(0, i - 1)], l = Math.hypot(q[0] - z[0], q[1] - z[1]) || 1, nx = -(q[1] - z[1]) / l, ny = (q[0] - z[0]) / l, h = p[2] / 2; A.push([p[0] + nx * h, p[1] + ny * h]); B.push([p[0] - nx * h, p[1] - ny * h]); M.push([p[0] + nx * h * k, p[1] + ny * h * k]); });
    const path = (X, Y) => { g.beginPath(); X.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); [...Y].reverse().forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); };
    g.fillStyle = o.shadow || sh(col, o.dark ?? .5); g.beginPath(); g.arc(S[0], S[1], w[0] / 2, 0, 7); g.fill(); path(A, B); g.fill(); g.fillStyle = col; path(o.flip ? B : A, M); g.fill();
  }

  window.FIG = { N, sh, curve, poly, head, bust, limb, arm, HAIRC };
})();
