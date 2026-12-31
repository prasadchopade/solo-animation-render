// night.js: the props and the animals. Ink and paper, one lamp from the left; the umbrella is red, the cat is orange, nothing else has a colour.
(() => {
  const P = window.PAINT, { mix } = P, { N, sh, curve, poly, head, bust, arm } = window.FIG, { mulberry32, lerp, clamp } = window.C, INK = '#07090b';

  // light as printed dots: a pool that breaks up into a screen at its edge
  function pool(g, cx, cy, r0, r1, col, o = {}) {
    const step = o.step || 13, a = (o.a ?? 22) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), sq = o.sq || 1, R = Math.ceil(r1 / step) + 2;
    g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, Math.max(0, r0), Math.max(0, r0 * sq), 0, 0, 7); g.fill(); g.beginPath();
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const u = (i * ca - j * sa) * step, v = (i * sa + j * ca) * step, d = Math.hypot(u, v / sq); if (d < r0 - step || d > r1) continue; const r = step * .74 * Math.pow(clamp(1 - (d - r0) / (r1 - r0)), .72); if (r < .9) continue; g.moveTo(cx + u + r, cy + v); g.arc(cx + u, cy + v, r, 0, 7); }
    g.fill();
  }

  function pools(g, C0, r0, r1, col, o = {}) {
    const step = o.step || 13, a = (o.a ?? 22) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), n = Math.ceil(1500 / step); g.fillStyle = col; g.beginPath(); for (const [x, y] of C0) { g.moveTo(x + r0, y); g.arc(x, y, r0, 0, 7); } g.fill(); g.beginPath();
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = 540 + (i * ca - j * sa) * step, y = 960 + (i * sa + j * ca) * step; let k = 0; for (const [cx, cy] of C0) { const d = Math.hypot(x - cx, y - cy); k = Math.max(k, clamp(1 - (d - r0) / (r1 - r0))); } const r = step * .74 * Math.pow(k, .72); if (r < .9) continue; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }
    g.fill();
  }

  // ------------------------------------------------------------------ the umbrella, new, from the front
  const DOME = {}, RIB = [-90, -56, -19, 19, 56, 90].map((d) => Math.sin(d * Math.PI / 180));
  function domeSprite() {
    if (DOME.c) return DOME.c;
    const W = 1000, H = 470, c = P.mk(W, H), g = P.ctx(c), cx = 500, top = 26, base = 396, half = 480, end = (i) => [cx + RIB[i] * half, base + (1 - Math.abs(RIB[i])) * 20];
    const rib = (g, i, first) => { const [x, y] = end(i); if (first) g.moveTo(cx, top); g.bezierCurveTo(cx + RIB[i] * half * .55, top + 4, x, top + 110 + (1 - Math.abs(RIB[i])) * 34, x, y); }, cols = ['#c5241a', N.red, '#cf2519', N.redD, '#7d1610'];
    for (let i = 0; i < 5; i++) g.drawImage(P.bake(W, H, (g) => { const [x1, y1] = end(i), [x2, y2] = end(i + 1); g.fillStyle = cols[i]; g.beginPath(); rib(g, i, true); g.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 50, x2, y2); g.bezierCurveTo(x2, top + 110 + (1 - Math.abs(RIB[i + 1])) * 34, cx + RIB[i + 1] * half * .55, top + 4, cx, top); g.closePath(); g.fill(); }, { dir: 90 - (RIB[i] + RIB[i + 1]) * 34, pull: 3, dry: 0, tone: .045, seed: 11 + i * 7, wob: .8 }), 0, 0);
    g.strokeStyle = 'rgba(30,8,8,.55)'; g.lineWidth = 3; for (let i = 1; i < 5; i++) { g.beginPath(); rib(g, i, true); g.stroke(); } g.fillStyle = INK; g.fillRect(cx - 4, 6, 8, 24); for (let i = 0; i < 6; i++) { const [x, y] = end(i); g.beginPath(); g.arc(x, y + 2, 4.6, 0, 7); g.fill(); }
    return (DOME.c = c);
  }
  function umbrella(g, o) { const { x, y, w = 900, r = 0, sx = 1, sy = 1 } = o, s = w / 960; g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180); if (o.shaft) { g.strokeStyle = o.shaftC || INK; g.lineWidth = o.shaftW || 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 20); g.lineTo(0, o.shaft); g.stroke(); } g.scale(s * sx, s * sy); g.drawImage(domeSprite(), -500, -26); g.restore(); }

  // the same umbrella at sixty, from underneath the frame's edge: no dome, just a red ceiling with a rib gone
  function canopy() {
    if (DOME.o) return DOME.o;
    const W = 1240, H = 1000, c = P.mk(W, H), g = P.ctx(c), ax = 640, ay = -150, E = [[-520, 640], [96, 850], [420, 892], [760, 890], [1090, 836], [1740, 600]], cols = ['#b9231a', '#d62a1c', '#e02a1b', '#b92117', '#8a1911'];
    const cp = (x, y) => [[ax + (x - ax) * .66, ay + (y - ay) * .10], [ax + (x - ax) * 1.0, ay + (y - ay) * .52]];      // ribs leave the crown sideways and come down steep
    const down = (q, i) => { const [x, y] = E[i], [p, k] = cp(x, y); q.bezierCurveTo(p[0], p[1], k[0], k[1], x, y); }, up = (q, i) => { const [x, y] = E[i], [p, k] = cp(x, y); q.bezierCurveTo(k[0], k[1], p[0], p[1], ax, ay); };
    g.fillStyle = cols[0]; g.fillRect(0, 0, 640, 560); g.fillStyle = cols[4]; g.fillRect(640, 0, 600, 520);
    for (const i of [0, 4, 1, 3, 2]) g.drawImage(P.bake(W, H, (q) => { const [x1, y1] = E[i], [x2, y2] = E[i + 1]; q.fillStyle = cols[i]; q.beginPath(); q.moveTo(ax, ay); down(q, i); q.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 50, x2, y2); up(q, i + 1); q.closePath(); q.fill(); }, { dir: 90 - (i - 2) * 16, pull: 4, dry: 0, tone: .06, seed: 31 + i * 5, wob: 1 }), 0, 0);
    g.strokeStyle = 'rgba(28,6,6,.62)'; g.lineWidth = 4.5; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(ax, ay); down(g, i); g.stroke(); }
    g.fillStyle = N.pale; for (const [x, y] of E.slice(1, 5)) { g.beginPath(); g.arc(x, y + 3, 6, 0, 7); g.fill(); }
    return (DOME.o = c);
  }

  // ------------------------------------------------------------------ the cat. Nearer a real one: a narrow wedge of a head on a thin wet neck. Head about 200 wide around (0, 0).
  function hang(pts, n, len, seed, wet) { const r = mulberry32(seed), out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; for (let k = 0; k < n; k++) { const u = (k + .55) / n, h = len * wet * (.45 + r() * .85); out.push([lerp(a[0], b[0], (k + .12) / n), lerp(a[1], b[1], (k + .12) / n)], [lerp(a[0], b[0], u) + (b[0] - a[0] > 0 ? 3 : -3), lerp(a[1], b[1], u) + h]); } } out.push(pts[pts.length - 1]); return out; }
  function catHead(g, o = {}) {
    const { wet = 1, lid = .45, look = [0, 0], shade = 0 } = o, L = mix(mix(N.cat, N.catD, .12 * wet), N.night, shade), S = mix(N.catD, N.night, .12 + shade * .8), D = mix(N.catDD, N.night, .1 + shade * .7), q = 1 + (1 - wet) * .24;
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    // ears: tall, thin-skinned; the right one folds over
    g.fillStyle = L; poly(g, [[-88, -24], [-108, -150], [-99, -146], [-94, -158], [-24, -78]]); g.fill(); g.fillStyle = D; poly(g, [[-78, -50], [-95, -126], [-40, -76]]); g.fill();
    g.fillStyle = S; poly(g, [[22, -78], [70, -138], [106, -112], [90, -22]]); g.fill(); g.fillStyle = D; poly(g, [[68, -141], [108, -118], [146, -66], [110, -84], [90, -96]]); g.fill();
    const low = hang([[98 * q, 26], [72, 62], [34, 84]], 3, 26, 21, wet), low2 = hang([[-98 * q, 26], [-72, 62], [-34, 84]], 3, 26, 22, wet);
    const out = () => { g.beginPath(); g.moveTo(-98 * q, 26); g.bezierCurveTo(-102, -20, -88, -58, -52, -80); g.quadraticCurveTo(0, -96, 52, -80); g.bezierCurveTo(88, -58, 102, -20, 98 * q, 26); if (wet > .05) { low.forEach((p) => g.lineTo(p[0], p[1])); g.quadraticCurveTo(18, 98, 0, 99); g.quadraticCurveTo(-18, 98, -34, 84); [...low2].reverse().forEach((p) => g.lineTo(p[0], p[1])); } else g.bezierCurveTo(80, 92, -80, 92, -98 * q, 26); g.closePath(); };
    out(); g.fillStyle = L; g.fill(); g.save(); out(); g.clip();
    g.fillStyle = S; g.beginPath(); g.moveTo(8, -120); g.quadraticCurveTo(16, -60, 6, -22); g.lineTo(18, 20); g.lineTo(10, 46); g.lineTo(20, 130); g.lineTo(180, 130); g.lineTo(180, -120); g.fill();
    // the brow's M, and the cheeks
    g.fillStyle = S; for (const p of [[[-44, -94], [-30, -92], [-22, -44]], [[-10, -98], [6, -98], [-3, -36]], [[-104, -16], [-104, -2], [-66, -12]], [[-104, 12], [-102, 26], [-66, 12]]]) { poly(g, p); g.fill(); } g.fillStyle = D; for (const p of [[[44, -94], [30, -92], [22, -44]], [[104, -16], [104, -2], [66, -12]], [[104, 12], [102, 26], [66, 12]]]) { poly(g, p); g.fill(); } g.restore();
    // a small muzzle, two lobes
    const mz = () => { g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(16, 24, 38, 34, 35, 52); g.bezierCurveTo(33, 66, 20, 76, 0, 77); g.bezierCurveTo(-20, 76, -33, 66, -35, 52); g.bezierCurveTo(-38, 34, -16, 24, 0, 30); g.closePath(); };
    mz(); g.fillStyle = mix(N.cream, N.night, shade); g.fill(); g.save(); mz(); g.clip(); g.fillStyle = mix('#8d7f72', N.night, shade); g.fillRect(6, 0, 60, 120); g.restore();
    // eyes: almonds under a heavy lid
    for (const s of [-1, 1]) {
      const cx = s * 43, cy = -10, lit = s < 0;
      const eye = () => { g.beginPath(); g.moveTo(cx + s * 31, cy - 12); g.quadraticCurveTo(cx + s * 14, cy - 27, cx - s * 4, cy - 23); g.quadraticCurveTo(cx - s * 22, cy - 17, cx - s * 28, cy + 9); g.quadraticCurveTo(cx - s * 14, cy + 23, cx + s * 4, cy + 23); g.quadraticCurveTo(cx + s * 25, cy + 17, cx + s * 31, cy - 12); g.closePath(); };
      if (lid > .9) { eye(); g.fillStyle = lit ? L : S; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + s * 31, cy - 8); g.quadraticCurveTo(cx + s * 4, cy + 26, cx - s * 29, cy + 9); g.stroke(); continue; }      // shut: fur, and one line
      eye(); g.fillStyle = lit ? mix('#ffe9a0', N.night, shade * .5) : mix('#d9b45a', N.night, shade * .5); g.fill(); g.save(); eye(); g.clip();
      g.fillStyle = INK; g.beginPath(); g.ellipse(cx + look[0] * 13, cy + look[1] * 6 + 4, 6.4, 17, 0, 0, 7); g.fill();
      const y0 = cy - 26 + lid * 52; g.fillStyle = lit ? S : D; poly(g, [[cx - 40, cy - 40], [cx + 40, cy - 40], [cx + 40, y0 - s * 9], [cx - 40, y0 + s * 9]]); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 40, y0 + s * 9); g.lineTo(cx + 40, y0 - s * 9); g.stroke(); g.restore();
      eye(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    }
    g.fillStyle = INK; poly(g, [[-10, 29], [10, 29], [0, 41]]); g.fill(); g.strokeStyle = INK; g.lineWidth = 3.8; g.beginPath(); g.moveTo(0, 40); g.lineTo(0, 52); g.moveTo(-18, 57); g.quadraticCurveTo(-8, 50, 0, 52); g.quadraticCurveTo(8, 50, 18, 57); g.stroke();
    g.strokeStyle = mix(N.cream, N.night, .1 + shade); g.lineWidth = 2; for (const s of [-1, 1]) for (const [a, b] of [[46, 22], [55, 36]]) { g.beginPath(); g.moveTo(s * 34, a); g.quadraticCurveTo(s * 80, a - 6, s * 122, a + b * wet); g.stroke(); }
    g.restore();
  }
  // sitting, square on, on (0, 0); about 440 tall. The rain has taken all the fur off his neck.
  // a tuft-edged outline: points pushed out from the line, for fur that's dry
  function fluffy(pts, n, amp, seed) { const r = mulberry32(seed), out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; for (let k = 0; k < n; k++) { const u = k / n, v = (k + .72) / n, h = amp * (.6 + .7 * r()); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)], [lerp(a[0], b[0], v) + nx * h, lerp(a[1], b[1], v) + ny * h]); } } out.push(pts[pts.length - 1]); return out; }
  function catDry(g, o = {}) { // same cat, same face, same mood, four times the fur
    const { tail = 0, shade = 0 } = o, L = mix(N.cat, N.night, shade), S = mix(N.catD, N.night, .06 + shade * .8), D = mix(N.catDD, N.night, .1 + shade * .7), cr = mix(N.cream, N.night, shade), cs = mix('#8d7f72', N.night, shade); g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    // a tail like a bottle brush
    { const T0 = [[120, -30], [214, -14], [262, -70], [250 + 22 * tail, -150], [262 + 34 * tail, -214]], A1 = [], B1 = [], q = (t) => { const m = T0.length - 1, f = Math.min(m - 1e-6, t * m), i = Math.floor(f), u = f - i; const a = T0[Math.max(0, i - 1)], b = T0[i], c = T0[i + 1], d = T0[Math.min(m, i + 2)]; return [0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u)); };
      for (let i = 0; i <= 16; i++) { const t = i / 16, p = q(t), a = q(Math.max(0, t - .03)), b = q(Math.min(1, t + .03)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = 40 * Math.sin(Math.min(1, .25 + t * .75) * 3.05) + 6 + (i % 2) * 9; A1.push([p[0] + (b[1] - a[1]) / l * w, p[1] - (b[0] - a[0]) / l * w]); B1.push([p[0] - (b[1] - a[1]) / l * w, p[1] + (b[0] - a[0]) / l * w]); } const sh1 = () => poly(g, [...A1, ...[...B1].reverse()]); sh1(); g.fillStyle = S; g.fill(); g.save(); sh1(); g.clip(); g.fillStyle = D; for (const i of [4, 8, 12]) { poly(g, [A1[i], A1[i + 2], B1[i + 2], B1[i]]); g.fill(); } g.restore(); }
    const R1 = [[60, -300], [128, -236], [150, -150], [186, -70], [176, -6], [120, 6]], rr = fluffy(R1, 3, 17, 5), ll = fluffy(R1, 3, 17, 8).map(([x, y]) => [-x, y]), body = () => { g.beginPath(); g.moveTo(-40, -330); g.lineTo(40, -330); rr.forEach((p) => g.lineTo(...p)); g.lineTo(-120, 6); [...ll].reverse().forEach((p) => g.lineTo(...p)); g.closePath(); };
    body(); g.fillStyle = L; g.fill(); g.save(); body(); g.clip(); g.fillStyle = S; g.beginPath(); g.moveTo(20, -340); g.quadraticCurveTo(56, -200, 34, -110); g.quadraticCurveTo(16, -50, 40, 10); g.lineTo(240, 10); g.lineTo(240, -340); g.fill(); for (const [y, x] of [[-220, 136], [-164, 152], [-108, 176], [-52, 190]]) { g.fillStyle = S; poly(g, [[-x, y - 12], [-x + 62, y - 3], [-x, y + 12]]); g.fill(); g.fillStyle = D; poly(g, [[x, y - 12], [x - 62, y - 3], [x, y + 12]]); g.fill(); } g.restore();
    g.fillStyle = L; g.beginPath(); g.roundRect(-58, -120, 48, 126, 22); g.fill(); g.fillStyle = S; g.beginPath(); g.roundRect(10, -120, 48, 126, 22); g.fill(); g.strokeStyle = S; g.lineWidth = 4; g.beginPath(); g.moveTo(-8, -96); g.lineTo(-8, 0); g.stroke();
    // the bib
    const bib = [...fluffy([[74, -286], [70, -214], [34, -160], [0, -112]], 3, 15, 13), ...[...fluffy([[74, -286], [70, -214], [34, -160], [0, -112]], 3, 15, 17)].reverse().map(([x, y]) => [-x, y])]; poly(g, bib); g.fillStyle = cr; g.fill(); g.save(); poly(g, bib); g.clip(); g.fillStyle = cs; g.beginPath(); g.moveTo(14, -300); g.quadraticCurveTo(34, -210, 4, -100); g.lineTo(120, -100); g.lineTo(120, -300); g.fill(); g.restore();
    for (const k of [-1, 1]) { g.fillStyle = k < 0 ? cr : cs; g.beginPath(); g.ellipse(k * 36, -4, 32, 15, 0, 0, 7); g.fill(); }
    g.translate(o.turn || 0, -372); g.rotate(o.tilt || 0); g.scale(1.1, 1.1);
    for (const k of [1, -1]) { const ck = fluffy([[70, -64], [118, -10], [122, 40], [78, 88], [20, 104]], 3, 20, 21 + k).map(([x, y]) => [k * x, y]); poly(g, ck); g.fillStyle = k < 0 ? L : S; g.fill(); }
    catHead(g, { ...o, wet: 0 }); g.restore();
  }
  function catSit(g, o = {}) {
    if (o.wet === 0) return catDry(g, o);
    const { wet = 1, tail = 0, shade = 0 } = o, w = 1 + (1 - wet) * .5, L = mix(mix(N.cat, N.catD, .12 * wet), N.night, shade), S = mix(N.catD, N.night, .12 + shade * .8), D = mix(N.catDD, N.night, .1 + shade * .7);
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = D; g.lineWidth = 13 + 22 * (1 - wet); g.beginPath(); g.moveTo(60 * w, -10); g.bezierCurveTo(150, 14, 206, 2, 204 + 20 * tail, -46); g.bezierCurveTo(203 + 20 * tail, -78, 176 + 26 * tail, -86 - 10 * tail, 168 + 30 * tail, -112 - 12 * tail); g.stroke();
    const Rr = [[34 * w, -236], [46 * w, -186], [54 * w, -128], [84 * w, -64], [86 * w, -10]], R = hang(Rr, 2, 24, 31, wet), LL = hang(Rr.map(([x, y]) => [-x, y]), 2, 24, 32, wet);
    const body = () => { g.beginPath(); g.moveTo(-28, -290); g.lineTo(28, -290); (wet > .05 ? R : Rr).forEach((p) => g.lineTo(p[0], p[1])); g.quadraticCurveTo(80 * w, 3, 40, 3); g.lineTo(-40, 3); g.quadraticCurveTo(-80 * w, 3, -86 * w, -10); [...(wet > .05 ? LL : Rr.map(([x, y]) => [-x, y]))].reverse().forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); };
    body(); g.fillStyle = L; g.fill(); g.save(); body(); g.clip(); g.fillStyle = S; g.beginPath(); g.moveTo(4, -300); g.lineTo(-4, -210); g.quadraticCurveTo(14, -130, -2, 10); g.lineTo(160, 10); g.lineTo(160, -300); g.fill();
    for (const [y, x] of [[-190, 44], [-154, 50], [-116, 58], [-74, 80]]) { g.fillStyle = S; poly(g, [[-x * w, y - 6], [-(x * w - 28), y - 4], [-x * w, y + 7]]); g.fill(); g.fillStyle = D; poly(g, [[x * w, y - 6], [x * w - 28, y - 4], [x * w, y + 7]]); g.fill(); } g.restore();
    // two thin front legs, the haunches folded behind them
    g.fillStyle = S; poly(g, [[-34, -150], [-6, -156], [-8, 2], [-36, 2]]); g.fill(); g.fillStyle = L; poly(g, [[-36, -150], [-14, -154], [-18, 2], [-38, 2]]); g.fill(); g.fillStyle = D; poly(g, [[6, -156], [34, -150], [36, 2], [8, 2]]); g.fill(); g.fillStyle = S; poly(g, [[6, -156], [22, -152], [20, 2], [8, 2]]); g.fill();
    g.fillStyle = mix(N.cream, N.night, shade); curve(g, [[-18, -262], [12, -266], [16, -216], [0, -172], [-17, -214]]); g.fill(); for (const s of [-1, 1]) { g.fillStyle = s < 0 ? mix(N.cream, N.night, shade) : mix('#8d7f72', N.night, shade); g.beginPath(); g.ellipse(s * 22, -5, 20, 10, 0, 0, 7); g.fill(); }
    g.translate(o.turn || 0, -340); g.rotate(o.tilt || 0); catHead(g, o); g.restore();
  }

  function stripes(g, pts, h, n, o = {}) { // the scarf: a ribbon in wide bands of cream and black
    const M = pts.length - 1, at = (u) => { const f = clamp(u, 0, 1 - 1e-6) * M, i = Math.floor(f), k = f - i; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; }, nn = (u) => { const a = at(u - .04), b = at(u + .04), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * h / 2, (b[0] - a[0]) / l * h / 2]; };
    const seg = (a, b, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 6; i++) { const u = lerp(a, b, i / 6), p = at(u), m = nn(u); i ? g.lineTo(p[0] + m[0], p[1] + m[1]) : g.moveTo(p[0] + m[0], p[1] + m[1]); } for (let i = 6; i >= 0; i--) { const u = lerp(a, b, i / 6), p = at(u), m = nn(u); g.lineTo(p[0] - m[0], p[1] - m[1]); } g.closePath(); g.fill(); };
    for (let i = 0; i < n; i++) { const d = o.dark != null && i / n >= o.dark; seg(i / n, (i + 1.02) / n, i % 2 ? INK : d ? N.slate : N.cream); }
    if (o.fringe) { const p = at(1), m = nn(1), dx = -m[1] / h * 2, dy = m[0] / h * 2; g.strokeStyle = o.dark != null && o.dark < 1 ? N.slate : N.cream; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const k = i / 5 * 2 - 1, x = p[0] + m[0] * k * .9, y = p[1] + m[1] * k * .9; g.beginPath(); g.moveTo(x, y); g.lineTo(x - dx * -20, y - dy * -20 + 0); g.stroke(); } }
  }

  // his portrait, 300 x 370, framed as if he'd won a war
  function portrait(g, o = {}) {
    g.save(); g.translate(o.x || 0, o.y || 0); g.rotate((o.r || 0) * Math.PI / 180); g.scale(o.s ?? 1, o.s ?? 1);
    g.fillStyle = '#8f8878'; g.fillRect(-150, -185, 300, 370); g.fillStyle = N.cream; poly(g, [[-150, -185], [150, -185], [130, -165], [-130, -165], [-130, 165], [-150, 185]]); g.fill(); g.fillStyle = INK; g.fillRect(-132, -167, 264, 334); g.strokeStyle = N.pale; g.lineWidth = 2; g.strokeRect(-141, -176, 282, 352);
    g.save(); g.beginPath(); g.rect(-126, -161, 252, 322); g.clip(); g.fillStyle = N.petrol; g.fillRect(-130, -170, 260, 340); g.fillStyle = N.night2; g.beginPath(); g.moveTo(40, -170); g.lineTo(130, -170); g.lineTo(130, 170); g.lineTo(-30, 170); g.closePath(); g.fill();
    if (o.out !== 1) { const k = o.out || 0; g.save(); g.translate(-8 - 560 * k, 388 - (k ? 12 * Math.abs(Math.sin(k * 11)) : 0)); g.scale(1.16, 1.16); catSit(g, { look: k ? [-1.1, .1] : o.look }); g.restore();
      if (k) { g.translate(282 - 560 * k, 0); g.rotate(o.wag || 0); g.lineJoin = 'round'; const tl = () => { g.beginPath(); g.moveTo(-4, 230); g.lineTo(0, 70); g.bezierCurveTo(4, 14, 56, 0, 54, -52); g.bezierCurveTo(50, -104, -18, -110, -30, -58); }; g.lineCap = 'round'; g.lineWidth = 31; g.strokeStyle = N.catD; tl(); g.stroke(); g.lineCap = 'butt'; g.setLineDash([15, 24]); g.strokeStyle = N.catDD; tl(); g.stroke(); g.setLineDash([]); } } g.restore(); g.restore();
  }

  // ------------------------------------------------------------------ a goose against the light: black, with the headlamps down one edge. (0, 0) is where its neck leaves the crowd.
  function neck(g, o) {
    const { h = 200, bend = 0, beak = 0, body = '#0c1318', rim = N.cream, dir = 1 } = o, n = 18, A = [], B = [];
    g.save(); g.translate(o.x, o.y); g.scale((o.s ?? 1) * dir, o.s ?? 1); g.lineJoin = 'round'; g.lineCap = 'round';
    for (let i = 0; i <= n; i++) { const t = i / n, x = Math.sin(t * 2.6) * 26 * (1 + bend) - t * 16 + t * t * 30 * bend, y = -h * t, w = lerp(34, 13, Math.pow(t, .5)); A.push([x - w, y]); B.push([x + w, y]); }
    const hx = (A[n][0] + B[n][0]) / 2, hy = -h, j = beak * 15;
    const shape = () => { g.beginPath(); g.moveTo(-300, 1100); g.quadraticCurveTo(-176, 420, -122, 110); g.quadraticCurveTo(-100, 14, A[0][0], A[0][1]); A.forEach((p) => g.lineTo(p[0], p[1])); g.quadraticCurveTo(hx - 17, hy - 22, hx + 4, hy - 24); g.quadraticCurveTo(hx + 22, hy - 24, hx + 27, hy - 14); g.lineTo(hx + 64, hy - 1 - j * .5); g.lineTo(hx + 60, hy + 5 - j * .3); if (j > 1) { g.lineTo(hx + 30, hy + 3); g.lineTo(hx + 58, hy + 8 + j); } g.lineTo(hx + 26, hy + 12); g.quadraticCurveTo(hx + 16, hy + 17, B[n][0], hy + 18); [...B].reverse().slice(2).forEach((p) => g.lineTo(p[0], p[1])); g.quadraticCurveTo(104, 6, 128, 110); g.quadraticCurveTo(180, 420, 300, 1100); g.closePath(); };
    shape(); g.fillStyle = body; g.fill(); g.save(); shape(); g.clip(); g.strokeStyle = rim; g.lineWidth = o.rw || 13; shape(); g.stroke(); g.fillStyle = body; g.translate(o.ox ?? 7, o.oy ?? 9); shape(); g.fill(); g.restore();
    // the light only runs down his back and along the top of the bill: the lower bill and the throat stay dark
    g.fillStyle = body; if (j > 1) { g.beginPath(); g.moveTo(hx + 18, hy + 2); g.lineTo(hx + 58, hy + 7 + j); g.lineTo(hx + 57, hy + 9.5 + j); g.lineTo(hx + 24, hy + 13); g.closePath(); g.fill(); } g.beginPath(); g.ellipse(B[n][0] - 3, hy + 20, 7.5, 10, 0, 0, 7); g.fill();
    if (o.eye !== false) { g.fillStyle = o.eye || rim; g.beginPath(); g.arc(hx + 11, hy - 8, 4.2, 0, 7); g.fill(); }
    g.restore();
  }

  // a hand held up flat, back towards us, fingers up; (0, 0) is the wrist
  function flatHand(g, x, y, s, r, skin, o = {}) {
    g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180); g.scale(o.flip ? -s : s, s); g.lineCap = 'round'; const S = o.shadow || sh(skin, .5);
    g.fillStyle = S; g.beginPath(); g.moveTo(11, -14); g.quadraticCurveTo(30, -30, 27, -50); g.quadraticCurveTo(20, -56, 15, -44); g.lineTo(9, -30); g.closePath(); g.fill();
    for (const [x0, x1, l, c] of [[12, 13.5, 88, S], [4, 4.4, 99, skin], [-4.4, -4.8, 95, skin], [-12, -13.6, 78, skin]]) { g.strokeStyle = c; g.lineWidth = 10.4; g.beginPath(); g.moveTo(x0, -36); g.lineTo(x1, -l + 5); g.stroke(); }
    g.fillStyle = skin; g.beginPath(); g.moveTo(-12, 6); g.quadraticCurveTo(-20, -20, -17.4, -46); g.lineTo(17, -46); g.quadraticCurveTo(20, -20, 12, 6); g.closePath(); g.fill(); g.fillStyle = S; g.beginPath(); g.moveTo(8, 6); g.quadraticCurveTo(12, -20, 9, -46); g.lineTo(17, -46); g.quadraticCurveTo(20, -20, 12, 6); g.closePath(); g.fill();
    g.strokeStyle = S; g.lineWidth = 1.8; for (const d of [-8.6, -.2, 8.2]) { g.beginPath(); g.moveTo(d, -44); g.lineTo(d * 1.04, -80); g.stroke(); } g.restore();
  }
  // a fist round something upright (or over a handle); (0, 0) is its middle
  function fist(g, x, y, s, r, skin, o = {}) { g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180); g.scale(o.flip ? -s : s, s); const S = o.shadow || sh(skin, .5); g.fillStyle = skin; g.beginPath(); g.moveTo(-15, -20); g.quadraticCurveTo(8, -27, 17, -16); g.lineTo(18, 15); g.quadraticCurveTo(6, 25, -14, 20); g.quadraticCurveTo(-21, 0, -15, -20); g.fill(); g.fillStyle = S; g.beginPath(); g.moveTo(6, -22); g.quadraticCurveTo(15, -20, 17, -16); g.lineTo(18, 15); g.quadraticCurveTo(12, 21, 5, 22); g.closePath(); g.fill(); g.strokeStyle = S; g.lineWidth = 2; for (const d of [-10, 0, 10]) { g.beginPath(); g.moveTo(-14, d); g.lineTo(14, d - 1); g.stroke(); } g.restore(); }

  function rain(g, t, dir, o = {}) {
    const r = mulberry32(o.seed || 66), n = o.n || 130; g.save(); g.lineCap = 'round';
    for (let i = 0; i < n; i++) { const d = .5 + r() * .8, L = (50 + 80 * d) * (o.v ?? 1) + 3 * (1 - (o.v ?? 1)), sp = 1700 + 900 * d, x0 = r() * 1320 - 100, y0 = r() * 2120, y = (((y0 + dir * sp * t) % 2120) + 2120) % 2120 - 100, x = x0 - y * .12, k = o.light ? o.light(x, y + L / 2) : .5; if (k < .03) continue; g.strokeStyle = o.col || N.cream; g.globalAlpha = Math.min(1, k * (.35 + .5 * d)); g.lineWidth = (1.6 + 2 * d) * (1 + 1.3 * (1 - (o.v ?? 1))); g.beginPath(); g.moveTo(x, y); g.lineTo(x - L * .12, y + L); g.stroke(); }
    g.restore();
  }

  window.NIGHT = { INK, pool, pools, umbrella, canopy, catHead, catSit, stripes, portrait, neck, flatHand, fist, rain };
})();
