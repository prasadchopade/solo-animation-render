// Reel 91 · the people. A head is a solid of its own shape: each person has a width for every height of the skull (M.sk), so no two
// skulls are alike, and every feature sits on that solid in depth, turning and nodding with it. Eyes, noses, mouths and ears each come in
// several builds, not one build in several sizes. Shadows are painted strokes laid where that face needs them. Hair, hats and beards are
// shapes drawn by hand for one person each (men.js) and locked to his skull. Pure functions of their arguments.
// Head frame: the eyes on y = 0, the crown near -230, the chin near 215; scale 1 = that many px.
(() => {
  const { clamp, lerp, mulberry32 } = C, { brush } = PAINT;
  const TAU = Math.PI * 2, INK = '#1a2340';
  const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const mj = (u) => { u = clamp(u); return u * u * u * (10 - 15 * u + 6 * u * u); };   // minimum jerk
  function key(t, keys) {                          // keyed values, minimum jerk between keys: [[t, v], ...], v a number or an array
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) { const [t1, v1] = keys[i]; if (t <= t1) { const [t0, v0] = keys[i - 1], u = mj((t - t0) / (t1 - t0)); return Array.isArray(v0) ? v0.map((a, k) => lerp(a, v1[k], u)) : lerp(v0, v1, u); } }
    return keys[keys.length - 1][1];
  }
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); };
  const RR = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
  const fill = (g, c) => { g.fillStyle = c; g.fill(); };
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, u) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round(clamp(lerp(v, q[i], u), 0, 255)).toString(16).padStart(2, '0')).join(''); };
  // a smooth closed shape through points; a point [x, y, 1] is a corner
  function smooth(g, pts, k = 1 / 6) {
    const n = pts.length; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n], a = p1[2] ? 0 : k, b = p2[2] ? 0 : k; g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * a, p1[1] + (p2[1] - p0[1]) * a, p2[0] - (p3[0] - p1[0]) * b, p2[1] - (p3[1] - p1[1]) * b, p2[0], p2[1]); }
    g.closePath();
  }

  // skins: a light, b shadow, c line, r flush (nose, cheeks, ears)
  const SKIN = {
    fair: { a: '#f6cba9', b: '#dd9b78', c: '#9a4f3a', r: '#ec8c72' }, light: { a: '#e9b286', b: '#c5845a', c: '#824730', r: '#dd8260' }, tan: { a: '#cf9462', b: '#a3683f', c: '#643521', r: '#bf6c45' },
    brown: { a: '#a2673f', b: '#794728', c: '#442213', r: '#93492f' }, dark: { a: '#74452c', b: '#4f2b1a', c: '#26130b', r: '#6e3524' },
  };

  // ------------------------------------------------------------------ the solid
  function interp(T, y) {                        // a smooth value along [[y, v], ...]
    const n = T.length; if (y <= T[0][0]) return T[0][1]; if (y >= T[n - 1][0]) return T[n - 1][1];
    let i = 0; while (T[i + 1][0] < y) i++; const [y1, v1] = T[i], [y2, v2] = T[i + 1], v0 = i ? T[i - 1][1] : v1 - (v2 - v1) * 0.6, v3 = i + 2 < n ? T[i + 2][1] : v2 + (v2 - v1) * 0.6, t = (y - y1) / (y2 - y1);
    return 0.5 * (2 * v1 + (v2 - v0) * t + (2 * v0 - 5 * v1 + 4 * v2 - v3) * t * t + (3 * v1 - v0 - 3 * v2 + v3) * t * t * t);
  }
  function frame(M, o = {}) {
    const th = o.turn ?? 0, ph = o.nod ?? 0, ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(ph), sp = Math.sin(ph), sk = M.sk, n = sk.length, top = sk[0][0], bot = sk[n - 1][0], Wm = Math.max(...sk.map((q) => q[1])), my = M.mouth?.y ?? 125, op = o.op ?? 0;
    const W = (y) => interp(sk, y), D = (y) => 0.44 * Wm + 0.6 * W(y), A = M.asym ? (y) => interp(M.asym, y) : () => 0, jaw = (y) => op * (M.drop ?? 46) * sstep(my - 6, bot, y);
    const P = (x, y, dz = 0) => { const w = Math.max(1, W(y)), q = clamp(x / w, -1, 1), z = D(y) * Math.sqrt(1 - q * q) + dz; return [x * ct + z * st + A(y), y * cp + z * sp + jaw(y)]; };
    const nar = (x, y = 0) => { const w = Math.max(1, W(y)), q = clamp(x / w, -0.93, 0.93); return clamp(ct - st * (D(y) * q) / (w * Math.sqrt(1 - q * q)), 0.12, 1.35); };
    const edge = (y, s) => { const w = W(y), d = D(y); return [s * Math.sqrt((w * ct) ** 2 + (d * st) ** 2) + A(y), y * cp + jaw(y)]; };
    const out = (grow = 0) => { const L = [], R = []; for (const [y] of sk) { const a = edge(y, -1), b = edge(y, 1); L.push([a[0] - grow, a[1]]); R.push([b[0] + grow, b[1]]); } return [[A(top), top * cp - (M.dome ?? 22) - grow], ...R, [A(bot), bot * cp + jaw(bot) + (M.chin ?? 12) + grow], ...L.reverse()]; };
    return { th, ph, W, D, P, nar, edge, out, top, bot, Wm, my, op };
  }
  const skull = (g, F, grow = 0) => smooth(g, F.out(grow));
  // a hand-drawn shape in face coordinates: [x, y, dz, corner]; a painted stroke in face coordinates
  const S = (g, F, pts, col) => { smooth(g, pts.map(([x, y, dz, c]) => [...F.P(x, y, dz ?? 0), c])); fill(g, col); };
  const B = (g, F, pts, w, col, o) => brush(g, pts.map(([x, y, dz]) => F.P(x, y, dz ?? 0)), w, col, o);

  // ------------------------------------------------------------------ ears: a small one, a jug that sticks out, a long one, a boxer's
  const EAR = { small: [[-6, -34], [16, -40], [28, -18], [22, 10], [8, 34], [-6, 26]], jug: [[-8, -40], [22, -62], [50, -44], [48, -6], [26, 26], [8, 40], [-8, 30]], long: [[-6, -46], [18, -56], [36, -30], [30, 6], [24, 40], [14, 66], [-2, 58], [-8, 20]], box: [[-6, -30], [22, -36], [38, -16], [28, 2], [32, 18], [14, 34], [-6, 24]] };
  const INN = { small: [[4, -24], [18, -16], [14, 4], [4, 16]], jug: [[6, -36], [32, -42], [34, -12], [12, 18]], long: [[4, -38], [22, -34], [18, 0], [8, 26]], box: [[4, -20], [22, -20], [14, 0], [16, 14]] };
  function ears(g, M, F, sk) {
    const E = M.ears || {}, k = E.s ?? 1, y0 = E.y ?? 14, t = E.t || 'small';
    for (const s of [-1, 1]) {
      const vis = clamp(1 - s * Math.sin(F.th) * 1.35, 0, 1.5); if (vis < 0.12 || E.hide === s || E.hide === 2) continue; const [ex, ey] = F.edge(y0, s), sh = s > 0;
      g.save(); g.translate(ex, ey); g.scale(s * k * vis, k); smooth(g, EAR[t]); fill(g, sh ? sk.b : mix(sk.a, sk.r, 0.35)); g.lineCap = 'round'; brush(g, INN[t], 7, sh ? sk.c : sk.b); g.restore();
      if (E.ring === s) { ell(g, ex + s * 10 * k * vis, ey + 40 * k, 9, 13); g.strokeStyle = '#ffc21f'; g.lineWidth = 6; g.stroke(); }
    }
  }

  // ------------------------------------------------------------------ eyes: one shape function, told by six numbers how that man's eyes are built
  // w half-width, hT/hB how far the lids open up and down, ci/co the inner and outer corners' height, pk where the top lid peaks,
  // hood how much of the eye his lid covers, bag a pouch below
  function eye(g, M, F, s, o, sk) {
    const e = { w: 34, hT: 24, hB: 15, ci: 2, co: 0, pk: 0, hood: 0, r: 15, x: 62, y: 0, ...M.eyes, ...(s < 0 ? M.eyes?.L : M.eyes?.R) }, ex = e.x * s, [x, y] = F.P(ex, e.y, e.pop ?? 0), n = F.nar(ex, e.y), c = clamp(o.close ?? 0) , cw = clamp(o[s < 0 ? 'winkL' : 'winkR'] ?? 0), cl = Math.max(c, cw), w = e.w * n, dark = mix(sk.c, '#1a0d08', 0.45);
    const Yi = e.ci, Yo = e.co, hT = lerp(e.hT, -e.hB * 0.75, cl), hB = e.hB * (1 - cl * 0.12), hap = o.happy || cw > 0.4;
    g.save(); g.translate(x, y); if (s < 0) g.scale(-1, 1);                   // now +x is outward for both eyes
    const pkx = e.pk * w, top = () => g.bezierCurveTo(-w * 0.62 + pkx * 0.5, Yi - hT * 1.28, w * 0.5 + pkx, Yo - hT * 1.32, w, Yo), bot = () => g.bezierCurveTo(w * 0.6, Yo + hB * 1.3, -w * 0.5, Yi + hB * 1.3, -w, Yi);
    if (e.bag) { smooth(g, [[-w * 0.9, Yi + hB * 0.7], [0, (Yi + Yo) / 2 + hB + 3], [w, Yo + hB * 0.6], [w * 0.7, Yo + hB + 13 * e.bag], [0, hB + 19 * e.bag], [-w * 0.7, Yi + hB + 11 * e.bag]]); fill(g, mix(sk.a, sk.b, 0.62)); brush(g, [[-w * 0.8, hB + 9 * e.bag], [0, hB + 21 * e.bag], [w * 0.9, Yo + hB + 7 * e.bag]], 6, sk.b); }
    if (cl < 0.93) {
      const shape = () => { g.beginPath(); g.moveTo(-w, Yi); top(); bot(); g.closePath(); };
      shape(); fill(g, '#fff7e8'); g.save(); shape(); g.clip();
      const lk = o.look || [-F.th * 1.5, -F.ph * 1.3], ix = lk[0] * 15 * n * (s < 0 ? -1 : 1), iy = (Yi + Yo) / 2 - (hT - hB) * 0.32 + lk[1] * 9;
      ell(g, ix, iy, e.r * lerp(1, n, 0.75), e.r); fill(g, e.iris || '#40240f'); ell(g, ix, iy, e.r * 0.54 * lerp(1, n, 0.75), e.r * 0.54); fill(g, '#120a06');
      ell(g, ix + (s < 0 ? 5 : -5), iy - e.r * 0.4, 4.2, 4.2); fill(g, '#ffffff');
      if (e.hood > 0) { g.beginPath(); g.moveTo(-w - 4, Yi - hT * 1.6); g.lineTo(w + 4, Yo - hT * 1.6); g.lineTo(w + 4, Yo - hT * (1 - 1.5 * e.hood)); g.quadraticCurveTo(0, (Yi + Yo) / 2 - hT * (1.05 - 1.5 * e.hood), -w - 4, Yi - hT * (1 - 1.5 * e.hood)); g.closePath(); fill(g, mix(sk.a, sk.b, s > 0 ? 0.8 : 0.45)); }
      g.restore();
      // the lash line: one stroke that swells outward; a crease above it on deep lids
      const ly = e.hood > 0 ? 1.5 * e.hood * hT : 0;
      brush(g, [[-w - 1, Yi + 1 + ly * 0.2], [-w * 0.35 + pkx * 0.6, (Yi * 0.7 + Yo * 0.3) - hT * 0.95 + ly], [w * 0.35 + pkx * 0.6, (Yi * 0.3 + Yo * 0.7) - hT * 0.96 + ly], [w + 4, Yo + (M.lash ? -3 : 1)]], M.lash ? 12 : e.lw ?? 8.5, dark, { k0: 0.12, k1: 0.8 });
      if (M.lash) brush(g, [[w * 0.86, Yo - 5], [w + 13, Yo - 13], [w + 21, Yo - 24]], 7, dark);
      if (e.fold) brush(g, [[-w * 0.8, Yi - hT - 7], [0, -hT * 1.18 - 7], [w * 1.02, Yo - hT * 0.55 - 6]], 5, sk.b);
      brush(g, [[-w * 0.5, Yi + hB * 0.86], [w * 0.2, (Yi + Yo) / 2 + hB], [w * 0.95, Yo + hB * 0.36]], 4, sk.b);
    } else brush(g, [[-w, Yi + 2 + (hap ? 7 : 0)], [-w * 0.3, (Yi + Yo) / 2 + (hap ? -9 : hB * 0.7)], [w * 0.4, (Yi + Yo) / 2 + (hap ? -10 : hB * 0.72)], [w + 3, Yo + 2 + (hap ? 7 : 0)]], M.lash ? 12 : 9, dark, { k0: 0.1, k1: 0.82 });
    if (e.crow || cw > 0.6) for (const [a, b] of [[-9, -17], [3, 1], [14, 17]]) brush(g, [[w + 9, Yo + a * 0.5], [w + 27, Yo + b]], 4.5, sk.b);
    g.restore();
  }
  // ------------------------------------------------------------------ brows: a bar, an arch, a bush, or one that joins up
  function brow(g, M, F, s, o) {
    const b = { x: 62, y: -44, len: 44, th: 15, in: 4, mid: -8, out: 6, col: M.hairC || '#2a1a12', ...M.brow, ...(s < 0 ? M.brow?.L : M.brow?.R) }, up = (o.brows ?? 0) * 13 + (o[s < 0 ? 'browL' : 'browR'] ?? 0) * 13, ang = o.angry ?? 0;
    const p = (dx, dy) => [s * (b.x + dx * b.len), b.y + dy - up, 6];
    if (b.t === 'bush') { const r = mulberry32(b.seed ?? 3); for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, y = lerp(b.in, b.mid, 1 - Math.abs(u + 0.1)) + (u > 0 ? b.out * u : b.in * -u) * 0.6; B(g, F, [p(u, y + 7), p(u + 0.16, y - 3 - r() * 5), p(u + 0.42, y - 9 - r() * 9)], b.th * 0.72, b.col, { k0: 0.2, k1: 0.76 }); } return; }
    B(g, F, [p(-1, b.in + ang * 9), p(-0.35, b.mid * 0.7 + ang * 4), p(0.3, b.mid), p(1, b.out)], b.th, b.col, { k0: b.sq ? 0.2 : 0.1, k1: b.sq ? 0.74 : 0.86, pow: b.sq ? 0.4 : 0.62 });
    if (b.uni && s > 0) B(g, F, [[-26, b.y + b.in + 2, 14], [0, b.y + b.in + 6, 18], [26, b.y + b.in + 2, 14]], b.th * 0.8, b.col, { k0: 0.2, k1: 0.6, pow: 0.3 });
    if (b.slit === s) { const sk = SKIN[M.skin], a = F.P(s * (b.x + 0.42 * b.len) + 7, b.y - up - 19, 7), c = F.P(s * (b.x + 0.42 * b.len) - 5, b.y - up + 17, 7); g.strokeStyle = s > 0 ? mix(sk.a, sk.b, 0.3) : sk.a; g.lineWidth = b.slitW ?? 10; g.lineCap = 'butt'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); }
  }
  // ------------------------------------------------------------------ noses: eight builds
  function nose(g, M, F, sk) {
    const N = { t: 'long', y: 80, w: 24, ...M.nose }, y = N.y, w = N.w, fl = M.skin === 'dark' ? mix(sk.a, '#a8653f', 0.42) : mix(sk.a, sk.r, N.red ?? 0.42), root = F.P(0, -26, 10), tip = F.P(N.bend ?? 0, y, N.out ?? 40), tx = tip[0], ty = tip[1], lit = mix(sk.a, '#ffe9cf', M.skin === 'dark' ? 0.26 : 0.34);
    const wing = (s, x, yy, r, c) => { ell(g, tx + s * x, ty + yy, r, r * 0.86); fill(g, c); }, nos = (s, x, yy, l = 9) => brush(g, [[tx + s * (x + l), ty + yy - 5], [tx + s * x, ty + yy], [tx + s * (x - l), ty + yy - 1]], 7.5, sk.c, { k0: 0.15, k1: 0.75 });
    switch (N.t) {
      case 'long':   // narrow and straight: one long shadow down the side, a small tip
        brush(g, [[root[0] + 13, root[1] - 6], [root[0] * 0.55 + tx * 0.45 + 13, ty * 0.45], [tx + w * 0.8, ty - 8]], 17, sk.b); smooth(g, [[tx - w, ty - 6], [tx - w * 0.7, ty - 22], [tx, ty - 32], [tx + w * 0.8, ty - 20], [tx + w, ty - 4], [tx + w * 0.4, ty + 9], [tx - w * 0.5, ty + 9]]); fill(g, fl); nos(-1, w * 0.62, 6, 7); nos(1, w * 0.62, 6, 7); brush(g, [[tx - 5, ty - 46], [tx - 6, ty - 18]], 8, lit); break;
      case 'bulb':   // a ball on a short bridge
        brush(g, [[root[0] + 14, root[1] + 8], [tx + w * 0.66, ty - w * 1.5]], 14, sk.b); wing(-1, w * 0.92, 5, w * 0.46, mix(fl, sk.b, 0.15)); wing(1, w * 0.92, 5, w * 0.46, sk.b); ell(g, tx, ty - 5, w, w * 0.94); fill(g, fl); brush(g, [[tx + w * 0.72, ty - w * 0.7], [tx + w * 0.86, ty], [tx + w * 0.3, ty + w * 0.72]], w * 0.42, sk.b); ell(g, tx - w * 0.34, ty - w * 0.46, w * 0.22, w * 0.15, -0.5); fill(g, lit); nos(-1, w * 0.62, w * 0.66, 6); nos(1, w * 0.62, w * 0.66, 6); break;
      case 'broad':  // flat bridge, wide wings
        brush(g, [[root[0] + 17, root[1] + 16], [tx + w * 0.7, ty - 30]], 15, sk.b); smooth(g, [[tx - w * 1.24, ty + 2], [tx - w, ty - 19], [tx - w * 0.52, ty - 24], [tx, ty - 32], [tx + w * 0.52, ty - 24], [tx + w, ty - 19], [tx + w * 1.24, ty + 2], [tx + w * 0.72, ty + 12], [tx, ty + 15], [tx - w * 0.72, ty + 12]]); fill(g, fl); brush(g, [[tx + w * 0.5, ty - 22], [tx + w * 1.05, ty - 12], [tx + w * 1.06, ty + 5]], 11, sk.b); nos(-1, w * 0.56, 8, 10); nos(1, w * 0.56, 8, 10); brush(g, [[tx - 12, ty - 20], [tx + 5, ty - 21]], 9, lit); break;
      case 'hook': { // a bump on the bridge and a tip that hangs: the near side drawn as a profile line
        const h = F.P((N.bend ?? 0) * 0.5, y * 0.32, 52), sd = F.th < 0 ? -1 : 1; smooth(g, [[root[0] - 9, root[1]], [root[0] + 9, root[1]], [h[0] + 17, h[1] - 4], [tx + w * 0.86, ty - 20], [tx + w * 0.72, ty + 2], [tx, ty + 17], [tx - w * 0.72, ty + 2], [tx - w * 0.8, ty - 18], [h[0] - 15, h[1]]]); fill(g, fl); brush(g, [[root[0] + sd * 5, root[1]], [h[0] + sd * 19, h[1] - 2], [h[0] + sd * 9, h[1] + 20], [tx + sd * w * 0.62, ty - 15], [tx + sd * 4, ty + 16]], 14, sk.b); nos(-1, w * 0.6, 1, 8); nos(1, w * 0.6, 1, 8); brush(g, [[h[0] - 6, h[1] - 10], [h[0] - 4, h[1] + 13]], 8, lit); break; }
      case 'snub':   // short, turned up: you see the nostrils
        smooth(g, [[tx - w, ty + 2], [tx - w * 0.72, ty - 15], [tx, ty - 24], [tx + w * 0.72, ty - 15], [tx + w, ty + 2], [tx + w * 0.4, ty + 11], [tx - w * 0.4, ty + 11]]); fill(g, fl); ell(g, tx - w * 0.42, ty + 3, 6.5, 4.6, 0.35); fill(g, sk.c); ell(g, tx + w * 0.42, ty + 3, 6.5, 4.6, -0.35); fill(g, sk.c); brush(g, [[tx + 10, ty - 44], [tx + 13, ty - 22]], 9, sk.b); ell(g, tx - 3, ty - 13, 7, 4.5); fill(g, lit); break;
      case 'droop':  // an old man's: long, heavy at the end, hanging over the moustache
        brush(g, [[root[0] + 15, root[1]], [(root[0] + tx) / 2 + 19, (root[1] + ty) / 2], [tx + w * 0.7, ty - 30]], 19, sk.b); smooth(g, [[root[0] - 6, root[1] + 14], [root[0] + 8, root[1] + 14], [tx + w * 0.62, ty - 34], [tx + w * 1.04, ty - 9], [tx + w * 0.72, ty + 13], [tx, ty + 24], [tx - w * 0.72, ty + 13], [tx - w * 1.04, ty - 9], [tx - w * 0.56, ty - 34]]); fill(g, fl); brush(g, [[tx + w * 0.5, ty - 36], [tx + w * 0.8, ty - 8], [tx + w * 0.3, ty + 16]], 13, sk.b); nos(-1, w * 0.72, 6, 8); nos(1, w * 0.72, 6, 8); ell(g, tx - w * 0.3, ty - 9, 9, 6, -0.4); fill(g, lit); break;
      case 'broken': // it's been hit: the bridge steps sideways
        brush(g, [[root[0] - 2, root[1] - 4], [root[0] + 15, root[1] + 20], [root[0] + 1, root[1] + 46], [tx + w * 0.5, ty - 20]], 17, sk.b); smooth(g, [[tx - w * 1.1, ty], [tx - w * 0.8, ty - 20], [tx + 2, ty - 27], [tx + w * 0.86, ty - 18], [tx + w * 1.12, ty + 2], [tx + w * 0.5, ty + 12], [tx - w * 0.5, ty + 12]]); fill(g, fl); nos(-1, w * 0.6, 7, 9); nos(1, w * 0.6, 7, 9); brush(g, [[tx - 9, ty - 17], [tx + 3, ty - 18]], 8, lit); break;
      default:       // a plain wedge: a shadow and two marks
        g.beginPath(); g.moveTo(root[0] + 4, root[1] + 14); g.quadraticCurveTo(tx + w * 0.55, ty - 30, tx + w, ty + 4); g.lineTo(tx - 2, ty + 7); g.quadraticCurveTo(tx + 5, ty - 26, root[0] + 4, root[1] + 14); g.closePath(); fill(g, sk.b); nos(-1, w * 0.52, 5, 7); nos(1, w * 0.52, 5, 7);
    }
  }
  // ------------------------------------------------------------------ mouths: shut, in seven builds; open for a song, a grin or a line
  function mouth(g, M, F, o, sk) {
    const m = { t: 'line', y: 125, w: 42, ...M.mouth }, op = o.op ?? 0, gr = o.grin ?? 0, gp = o.gasp ?? 0, n = F.nar(0, m.y), [cx, cy] = F.P(m.dx ?? 0, m.y, 14), w = m.w * lerp(1, n, 0.8), dark = mix(sk.c, '#2a0c0a', 0.4), up = m.up || mix(sk.b, '#93352e', 0.4), lo = m.lo || mix(sk.a, '#c4544a', 0.42), sm = (o.smile ?? 0) * 13;
    g.save(); g.translate(cx, cy);
    if (op < 0.03 && gr < 0.05) switch (m.t) {
      case 'full': smooth(g, [[-w, -sm], [-w * 0.45, -12], [-4, -9], [0, -6], [4, -9], [w * 0.45, -12], [w, -sm], [0, 5]]); fill(g, up); smooth(g, [[-w * 0.86, 3 - sm * 0.6], [0, 5 + sm * 0.4], [w * 0.86, 3 - sm * 0.6], [w * 0.42, 21], [0, 24], [-w * 0.42, 21]]); fill(g, lo); brush(g, [[-w - 3, -sm], [-w * 0.3, 4 + sm * 0.4], [w * 0.3, 4 + sm * 0.4], [w + 3, -sm]], 8, dark); break;
      case 'smirk': smooth(g, [[-w * 0.7, 6], [0, 3], [w * 0.8, -5], [w * 0.4, 14], [-w * 0.2, 18]]); fill(g, lo); brush(g, [[-w, 7], [-w * 0.2, 6], [w * 0.5, 0], [w + 4, -15]], 9, dark, { k0: 0.12, k1: 0.84 }); brush(g, [[w + 9, -26], [w + 15, -10], [w + 9, 5]], 6, sk.b); break;
      case 'purse': smooth(g, [[-w, 0], [-w * 0.4, -9], [0, -6], [w * 0.4, -9], [w, 0], [w * 0.5, 11], [0, 14], [-w * 0.5, 11]]); fill(g, mix(up, lo, 0.5)); brush(g, [[-w - 2, 0], [0, 3], [w + 2, 0]], 7, dark); break;
      case 'frown': brush(g, [[-w - 3, 10], [-w * 0.35, -2], [w * 0.35, -2], [w + 3, 10]], 9, dark, { k0: 0.12, k1: 0.8 }); brush(g, [[-w * 0.4, 20], [0, 16], [w * 0.4, 20]], 8, sk.b); for (const s of [-1, 1]) brush(g, [[s * (w + 7), 4], [s * (w + 13), 22]], 5.5, sk.b); break;
      case 'broad': smooth(g, [[-w * 0.6, 5], [0, 9], [w * 0.6, 5], [w * 0.36, 20], [-w * 0.36, 20]]); fill(g, lo); brush(g, [[-w - 5, -11], [-w * 0.45, 5], [w * 0.45, 5], [w + 5, -11]], 9, dark, { k0: 0.12, k1: 0.8 }); for (const s of [-1, 1]) brush(g, [[s * (w + 10), -24], [s * (w + 18), -9], [s * (w + 11), 4]], 6, sk.b); break;
      case 'over': smooth(g, [[-w, 2], [-w * 0.5, -15], [0, -12], [w * 0.5, -15], [w, 2], [w * 0.4, 7], [-w * 0.4, 7]]); fill(g, up); brush(g, [[-w, 4], [0, 10], [w, 4]], 7.5, dark); brush(g, [[-w * 0.4, 19], [w * 0.4, 19]], 8, sk.b); break;
      default: brush(g, [[-w - 2, -sm + (m.a ?? 0)], [-w * 0.3, 3], [w * 0.3, 3], [w + 2, -sm - (m.a ?? 0)]], 8.5, dark, { k0: 0.12, k1: 0.8 }); brush(g, [[-w * 0.44, 19], [0, 22], [w * 0.44, 18]], 9, sk.b);
    } else {
      const W = w * (1 + gr * 0.36) * (1 - 0.34 * gp), h1 = 6 + 15 * op + gr * 12 + 13 * gp, h2 = 9 + 66 * op + gr * 26, L = sm * (1 - gp) + gr * 15 - 11 * gp;
      const shape = (k = 0) => { g.beginPath(); g.moveTo(-W - k, -L); g.bezierCurveTo(-W * 0.6, -h1 - k + L * 0.3, W * 0.6, -h1 - k + L * 0.3, W + k, -L); g.bezierCurveTo(W * 0.72, h2 * 1.2 + k, -W * 0.72, h2 * 1.2 + k, -W - k, -L); g.closePath(); };
      shape(9); fill(g, up); g.save(); shape(); fill(g, '#4a1016'); shape(); g.clip(); const tex = g.tex; g.tex = 0;
      if (op > 0.18) { ell(g, 0, h2 * 1.02, W * 0.6, h2 * 0.42); fill(g, '#dd6468'); }
      const ty = -h1 - 8 - 9 * gp, th = h1 + 12 + gr * 9 - 13 * gp; g.beginPath(); g.moveTo(-W, ty); g.lineTo(W, ty); g.lineTo(W * 0.94, ty + th * 0.86); g.quadraticCurveTo(0, ty + th * 1.3, -W * 0.94, ty + th * 0.86); g.closePath(); fill(g, '#fff6e4');
      g.strokeStyle = 'rgba(110,60,50,0.4)'; g.lineWidth = 2.6; for (const x of [-0.6, -0.36, -0.13, 0.13, 0.36, 0.6]) { g.beginPath(); g.moveTo(W * x, ty); g.lineTo(W * x, ty + th * 1.16); g.stroke(); }
      if (M.gold && (gr > 0.04 || op > 0.3)) { const x0 = W * 0.13, x1 = W * 0.38; RR(g, x0, ty, x1 - x0, th * 1.22, 5); fill(g, '#ffbe12'); RR(g, x0 + 4, ty + th * 0.42, 6, th * 0.42, 3); fill(g, '#fff6c4'); }
      g.tex = tex; g.restore(); brush(g, [[-W * 0.3, h2 * 0.98 + 13], [W * 0.3, h2 * 0.98 + 13]], 8, sk.b);
      if (gr > 0.3) for (const s of [-1, 1]) if (Math.sin(F.th) * s < 0.32) brush(g, [[s * (W + 14), -L - 20], [s * (W + 23), -L + 2], [s * (W + 15), -L + 20]], 7, sk.b);
    }
    g.restore();
  }

  // ------------------------------------------------------------------ glasses, set on the face in depth
  function specs(g, M, F) {
    const G = M.specs; if (!G) return; const ex = M.eyes?.x ?? 62, ey = (M.eyes?.y ?? 0) + (G.dy ?? 4), c = G.c, L = F.P(-ex, ey, 26), R = F.P(ex, ey, 26), nL = F.nar(-ex), nR = F.nar(ex), rx = G.rx, ry = G.ry ?? rx; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [p, n, s] of [[L, nL, -1], [R, nR, 1]]) { const w = rx * n, sh = () => (G.k === 'round' ? ell(g, p[0], p[1], w, ry) : RR(g, p[0] - w, p[1] - ry, w * 2, ry * 2, G.k === 'half' ? ry * 0.9 : 13)); g.save(); sh(); g.tex = 0; g.fillStyle = 'rgba(220,244,255,0.20)'; g.fill(); sh(); g.clip(); poly(g, [[p[0] - w * 0.5, p[1] - ry - 4], [p[0] - w * 0.14, p[1] - ry - 4], [p[0] - w * 0.7, p[1] + ry + 4], [p[0] - w * 1.06, p[1] + ry + 4]]); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill(); g.restore(); g.strokeStyle = c; g.lineWidth = G.lw ?? 9; sh(); g.stroke(); const e = F.edge(8, s); g.lineWidth = (G.lw ?? 9) * 0.8; g.beginPath(); g.moveTo(p[0] + s * w, p[1] - ry * 0.2); g.lineTo(e[0], e[1] - 10); g.stroke(); }
    g.lineWidth = G.lw ?? 9; g.beginPath(); g.moveTo(L[0] + rx * nL, L[1] - 5); g.quadraticCurveTo((L[0] + R[0]) / 2, L[1] - 17, R[0] - rx * nR, R[1] - 5); g.stroke(); g.restore();
  }

  // ------------------------------------------------------------------ the whole head in its own frame
  function kitOf(g, M, F, o) { const sk = SKIN[M.skin]; return { g, F, M, o, sk, S: (p, c) => S(g, F, p, c), B: (p, w, c, q) => B(g, F, p, w, c, q), brush: (p, w, c, q) => brush(g, p, w, c, q), smooth: (p, c) => { smooth(g, p); fill(g, c); }, path: (p) => smooth(g, p), poly: (p, c) => { poly(g, p); fill(g, c); }, clip: (grow = 0) => { skull(g, F, grow); g.clip(); }, mix, ell: (x, y, a, b, r, c) => { ell(g, x, y, a, b, r); fill(g, c); }, sh: Math.sin(F.th), nd: Math.sin(F.ph) }; }
  function head(g, M, o = {}) {
    const F = frame(M, o), sk = SKIN[M.skin], hoodUp = o.hoodUp && M.hood, kit = kitOf(g, M, F, o);
    if (!hoodUp && M.back) M.back(kit);
    if (!hoodUp) ears(g, M, F, sk);
    skull(g, F); fill(g, sk.a);
    g.save(); skull(g, F); g.clip();
    if (M.side) { const e = M.side.map(([y, x]) => F.P(x, y)), R = F.Wm * 1.7; smooth(g, [...e, [R, e[e.length - 1][1] + 60, 1], [R, e[0][1] - 60, 1]]); fill(g, sk.b); }
    for (const [x, y, r, a] of M.flush || []) { const p = F.P(x, y); g.save(); g.globalAlpha *= a ?? 0.45; ell(g, p[0], p[1], r * F.nar(x, y), r * 0.8); fill(g, sk.r); g.restore(); }
    for (const q of M.shade || []) B(g, F, q.p, q.w, q.c ? sk[q.c] || q.c : sk.b, { dry: q.dry });
    if (M.freckles) { const r = mulberry32(9); g.fillStyle = mix(sk.b, sk.r, 0.4); for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = s * (30 + r() * 74), y = 30 + r() * 50, p = F.P(x, y); ell(g, p[0], p[1], 5 * F.nar(x, y), 4.6); g.fill(); } }
    g.restore();
    for (const q of M.lines || []) B(g, F, q.p, q.w ?? 6, q.c ? sk[q.c] || q.c : sk.b);
    if (M.beard) M.beard(kit);
    mouth(g, M, F, o, sk);
    if (M.tash) M.tash(kit);
    nose(g, M, F, sk);
    eye(g, M, F, -1, o, sk); eye(g, M, F, 1, o, sk);
    if (!hoodUp && M.front) M.front(kit);
    brow(g, M, F, -1, o); brow(g, M, F, 1, o);
    specs(g, M, F);
    if (!hoodUp && M.hat) M.hat(kit);
    if (hoodUp) M.hood(kit, 'front');
  }

  // ------------------------------------------------------------------ the bust: his own neck and shoulders, and what he's wearing (men.js)
  // y = 0 at his eyes. T: nw neck half-width, ny where the collar sits, sw shoulder half-width, sl how far the shoulders fall
  function bust(g, M, o = {}) {
    const sk = SKIN[M.skin], T = { nw: 56, ny: 262, sw: 250, sl: 74, c: '#4a7fc0', ...M.body }, bot = o.bot ?? 760, c = T.c, d = mix(c, INK, 0.3), l = mix(c, '#fff4dc', 0.28);
    const body = () => smooth(g, [[-T.nw - 14, T.ny - 8, 1], [-T.nw - 44, T.ny + 14], [-T.sw * 0.72, T.ny + T.sl * 0.62], [-T.sw + 8, T.ny + T.sl + 40], [-T.sw, T.ny + T.sl + 130], [-T.sw + 6, bot, 1], [T.sw - 6, bot, 1], [T.sw, T.ny + T.sl + 130], [T.sw - 8, T.ny + T.sl + 40], [T.sw * 0.72, T.ny + T.sl * 0.62], [T.nw + 44, T.ny + 14], [T.nw + 14, T.ny - 8, 1]]);
    const kit = { g, M, T, sk, c, d, l, bot, o, mix, brush: (p, w, q, r) => brush(g, p, w, q, r), smooth: (p, q) => { smooth(g, p); fill(g, q); }, poly: (p, q) => { poly(g, p); fill(g, q); }, ell: (x, y, a, b, r, q) => { ell(g, x, y, a, b, r); fill(g, q); }, clip: () => { body(); g.clip(); } };
    if (M.behind) M.behind(kit);
    body(); fill(g, c); g.save(); body(); g.clip(); if (M.cloth) M.cloth(kit); g.save(); g.globalAlpha *= 0.9; brush(g, [[T.nw + 60, T.ny + 20], [T.sw * 0.8, T.ny + T.sl + 60], [T.sw * 0.84, bot + 60]], T.sw * 0.6, mix(c, INK, 0.3), { pow: 0.4 }); g.restore(); if (M.cloth2) M.cloth2(kit); g.restore();
    // the neck: in his chin's shadow
    const nk = () => smooth(g, [[-T.nw, 120, 1], [-T.nw - 2, T.ny - 30], [-T.nw - 12, T.ny + 4, 1], [0, T.ny + (T.open ?? 34)], [T.nw + 12, T.ny + 4, 1], [T.nw + 2, T.ny - 30], [T.nw, 120, 1]]);
    nk(); fill(g, mix(sk.a, sk.b, 0.25)); g.save(); nk(); g.clip(); brush(g, [[-T.nw * 1.6, T.ny - 66 + (T.nk ?? 0)], [0, T.ny - 34 + (T.nk ?? 0)], [T.nw * 1.7, T.ny - 74 + (T.nk ?? 0)]], 64, sk.b, { pow: 0.3 }); brush(g, [[T.nw * 0.66, T.ny - 60], [T.nw * 0.7, T.ny + 40]], T.nw * 0.7, sk.b, { pow: 0.4 }); { const gu = o.gulp ?? 0; if (T.adam || gu > 0) brush(g, [[-4, T.ny - 30 - 30 * gu], [9 + 5 * gu, T.ny - 14 - 30 * gu], [-2, T.ny + 2 - 30 * gu]], 9 + 9 * gu, mix(sk.b, sk.c, 0.6 * Math.min(1, gu * 2))); } g.restore();                                    // gulp 0..1: his throat goes up
    if (M.collar) M.collar(kit);
  }
  // for tools/safe.mjs: where a thing really lands on the screen, through every transform (only when a tool asks: window.BOXES = [])
  function log(g, what, x0, y0, x1, y1) { if (!window.BOXES) return; const m = (g.real || g).getTransform(), P = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); window.BOXES.push([what, ...[Math.min(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[0])), Math.max(...P.map((p) => p[1]))].map(Math.round)]); }
  // a bead of sweat, running down his temple
  function bead(g, x, y, k) { if (k <= 0.02) return; g.save(); g.tex = 0; g.translate(x, y); g.scale(k, k); smooth(g, [[0, -34, 1], [15, 2], [0, 19], [-15, 2]]); fill(g, '#eafaff'); g.strokeStyle = '#4f9fc9'; g.lineWidth = 5; g.stroke(); ell(g, -5, 3, 3.5, 6, 0.3); fill(g, '#ffffff'); g.restore(); }
  function person(g, M, x, y, s, o = {}) {
    const R = o.pose === 0 ? {} : M.rest || {}, q = { ...o, turn: (R.turn ?? 0) + (o.turn ?? 0), nod: (R.nod ?? 0) + (o.nod ?? 0), tilt: (R.tilt ?? 0) + (o.tilt ?? 0) }, k = s * (M.k ?? 1);
    g.save(); g.translate(x + (R.dx ?? 0) * s, y + (R.dy ?? 0) * s); g.scale(k, k);
    const at = (f) => { g.save(); g.translate(o.dx ?? 0, o.dy ?? 0); g.translate(0, 210); g.rotate(q.tilt); g.translate(0, -210); f(); g.restore(); };
    if (o.hoodUp && M.hood) at(() => M.hood(kitOf(g, M, frame(M, q), q), 'back'));
    if (!o.noBust) { g.save(); g.ang = 1.35; bust(g, M, q); g.restore(); }
    g.save(); g.ang = 0.95 + (M.sk[0][1] % 7) * 0.06;
    at(() => { head(g, M, q); const w = Math.max(...M.sk.map((r) => r[1])); if (o.sweat > 0 && o.sweat < 1) bead(g, -w * 0.86, lerp(-74, 74, o.sweat * o.sweat * (1.6 - 0.6 * o.sweat)), 1.15 * Math.min(1, o.sweat * 6, (1 - o.sweat) * 8)); log(g, 'face ' + (M.id || '?'), -w, M.sk[0][0] * 0.55, w, M.sk[M.sk.length - 1][0]); }); g.restore(); g.restore();
  }

  window.PP = { log, TAU, sstep, mj, key, ell, RR, poly, fill, smooth, mix, SKIN, INK, head, bust, person, frame, skull, S, B, eye, mouth, kitOf, interp };
})();
