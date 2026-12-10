// people.js: this reel's own people (reel 63). Flat shapes with soft shade, no outlines. A head turns in three-quarter on a
// sphere's features; bodies are a few soft shapes; hands are one smooth arm with its sleeve over it. Pure drawing.
(() => {
  const TAU = Math.PI * 2;
  const { clamp, lerp } = C;
  function smooth(pts, close = true) {
    const p = new Path2D(), n = pts.length, P = (i) => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    p.moveTo(...P(0));
    for (let i = 0; i < (close ? n : n - 1); i++) {
      const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
      p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    if (close) p.closePath();
    return p;
  }
  const fill = (g, p, c) => { g.fillStyle = c; g.fill(p); };
  function mix(a, b, k) {
    const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    const A = h(a), B = h(b);
    return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join('');
  }

  // ------------------------------------------------------------------ a head, turned on a small 3D model
  // o: x, y (the skull's centre), R (the skull's radius), yaw (rad, + = turned to screen right), pitch (+ = nodding down), roll,
  // skin, hair { col, style: 'short' | 'recede' | 'neat' | 'cap', grey }, lids (0 open .. 1 shut), look [x, y] (-1..1),
  // mouth (0..1), smile (-1..1), brow (+ raised), age (0..1), bags, glasses, mole, light (+1: lit from screen left)
  function hull(pts) {
    const P = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of P.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function head(g, o) {
    const R = o.R, a = o.yaw || 0, pi = o.pitch || 0, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(pi), spn = Math.sin(pi);
    const pr = ([x, y, z]) => { const y1 = y * cp - z * spn, z1 = y * spn + z * cp; return [R * (x * ca + z1 * sa), R * y1, -x * sa + z1 * ca]; };
    const nz = ([x, y, z]) => pr([x, y, z])[2];                    // how much a surface direction faces us
    const sk = o.skin, shd = mix(sk, '#2a1208', 0.34), mid = mix(sk, '#2a1208', 0.16), hi = mix(sk, '#fff4e8', 0.18);
    const hair = o.hair || { col: '#1d1714', style: 'short' };
    const L = o.light ?? 1;
    g.save(); g.translate(o.x, o.y); g.rotate(o.roll || 0);

    // the neck, behind the jaw
    const nk = pr([0, 0.95, -0.15]);
    g.fillStyle = mid; g.beginPath(); g.roundRect(nk[0] - R * 0.4, nk[1] - R * 0.3, R * 0.8, R * (o.neck ?? 1.2), R * 0.2); g.fill();
    g.fillStyle = 'rgba(30,10,4,0.28)'; g.beginPath(); g.ellipse(nk[0] + R * 0.1 * sa, nk[1] + R * 0.12, R * 0.48, R * 0.2, 0, 0, TAU); g.fill();

    // the silhouette: the skull's circle and the jaw, hulled
    const cc = pr([0, -0.12, 0]), circle = [];
    for (let i = 0; i < 40; i++) { const t = (i / 40) * TAU; circle.push([cc[0] + Math.cos(t) * R, cc[1] + Math.sin(t) * R * 1.04]); }
    const jw = o.jaw ?? 1;
    const jaw = [[0, 1.22, 0.52], [0.32 * jw, 1.14, 0.44], [-0.32 * jw, 1.14, 0.44], [0.64 * jw, 0.98, 0.18], [-0.64 * jw, 0.98, 0.18], [0.84 * jw, 0.64, -0.06], [-0.84 * jw, 0.64, -0.06],
      [0.92, 0.25, 0.22], [-0.92, 0.25, 0.22], [0.5, 0.35, 0.86], [-0.5, 0.35, 0.86], [0, 0.45, 1.05]].map((q) => pr(q).slice(0, 2));
    const face = smooth(hull(circle.concat(jaw)));
    // the ear we can see, behind the face's edge
    for (const sd of [-1, 1]) {
      const n = nz([sd, 0, -0.1]); if (n < -0.05) continue;
      const [ex, ey] = pr([sd * 0.97, 0.24, -0.06]), w = R * 0.2 * (0.35 + 0.65 * Math.min(1, n * 1.3));
      g.fillStyle = mid; g.beginPath(); g.ellipse(ex, ey, w, R * 0.3, sd * 0.12, 0, TAU); g.fill();
      g.fillStyle = shd; g.beginPath(); g.ellipse(ex + sd * w * 0.1, ey + R * 0.02, w * 0.45, R * 0.17, sd * 0.12, 0, TAU); g.fill();
    }
    fill(g, face, sk);
    g.save(); g.clip(face);
    // light: lit from one side, the far cheek and under the jaw in shade
    const lg = g.createLinearGradient(-R * 1.1 * L, 0, R * 1.1 * L, 0);
    lg.addColorStop(0, 'rgba(255,240,225,0.10)'); lg.addColorStop(0.45, 'rgba(0,0,0,0)'); lg.addColorStop(0.8, 'rgba(40,14,6,0.16)'); lg.addColorStop(1, 'rgba(40,14,6,0.34)');
    g.fillStyle = lg; g.fillRect(-R * 2, -R * 2, R * 4, R * 4);
    const turn = pr([0.97 * Math.sign(-a || -1), 0.3, 0]);          // the side of the head turned away (when the face turns, the back cheek shades)
    const tg = g.createRadialGradient(turn[0], turn[1], R * 0.1, turn[0], turn[1], R * 0.9);
    tg.addColorStop(0, `rgba(40,14,6,${0.22 * Math.min(1, Math.abs(sa) * 2)})`); tg.addColorStop(1, 'rgba(40,14,6,0)');
    g.fillStyle = tg; g.fillRect(-R * 2, -R * 2, R * 4, R * 4);
    const ug = g.createLinearGradient(0, R * 0.6, 0, R * 1.3); ug.addColorStop(0, 'rgba(40,14,6,0)'); ug.addColorStop(1, 'rgba(40,14,6,0.22)');
    g.fillStyle = ug; g.fillRect(-R * 2, R * 0.6, R * 4, R);
    // cheeks: a touch of warmth
    for (const sd of [-1, 1]) { const n = nz([sd * 0.5, 0, 0.86]); if (n < 0.1) continue; const [qx, qy] = pr([sd * 0.52, 0.42, 0.8]);
      g.fillStyle = `rgba(190,70,50,${0.07 * n})`; g.beginPath(); g.ellipse(qx, qy, R * 0.26 * n, R * 0.16, 0, 0, TAU); g.fill(); }
    g.restore();

    // eyes, lids, brows
    const lids = clamp(o.lids ?? 0.15), look = o.look || [0, 0];
    for (const sd of [-1, 1]) {
      const n = nz([sd * 0.34, 0, 0.94]); if (n < 0.08) continue;
      const [ex, ey] = pr([sd * 0.36, 0.1, 0.86]);
      const w = R * 0.2 * (0.3 + 0.7 * n), h = R * 0.12;
      g.fillStyle = 'rgba(70,26,12,0.13)'; g.beginPath(); g.ellipse(ex, ey - h * 0.3, w * 1.35, h * 1.6, 0, 0, TAU); g.fill();   // the socket
      const eye = new Path2D(); eye.ellipse(ex, ey, w, h, 0, 0, TAU);
      g.save(); g.clip(eye);
      g.fillStyle = '#f2ede6'; g.fill(eye);
      const ix = ex + w * 0.5 * look[0] + R * 0.06 * sa, iy = ey + h * 0.35 * look[1];
      g.fillStyle = o.iris || '#3b2616'; g.beginPath(); g.ellipse(ix, iy, h * 0.9 * (0.5 + 0.5 * n), h * 0.9, 0, 0, TAU); g.fill();
      g.fillStyle = '#0d0806'; g.beginPath(); g.ellipse(ix, iy, h * 0.42 * (0.5 + 0.5 * n), h * 0.42, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(ix - h * 0.3, iy - h * 0.32, h * 0.18, 0, TAU); g.fill();
      const ly = ey - h + 2 * h * lids;                             // the upper lid
      g.fillStyle = mid; g.fillRect(ex - w * 1.5, ey - h * 2, w * 3, ly - (ey - h * 2));
      g.restore();
      g.strokeStyle = 'rgba(28,12,6,0.9)'; g.lineWidth = Math.max(1.4, R * 0.04); g.lineCap = 'round';
      g.beginPath(); g.moveTo(ex - w * 1.05, ly + h * 0.15); g.quadraticCurveTo(ex, ly - h * 0.25, ex + w * 1.08, ly + h * 0.1); g.stroke();
      if (o.lashes) { g.lineWidth = Math.max(1.6, R * 0.055); g.beginPath(); g.moveTo(ex - w * 1.05, ly + h * 0.12); g.quadraticCurveTo(ex, ly - h * 0.32, ex + w * 1.1, ly + h * 0.05); g.lineTo(ex + w * 1.32, ly - h * 0.3); g.stroke(); }
      if (o.bags) { g.strokeStyle = 'rgba(70,26,12,0.3)'; g.lineWidth = Math.max(1, R * 0.025); g.beginPath(); g.moveTo(ex - w * 0.8, ey + h * 1.35); g.quadraticCurveTo(ex, ey + h * 1.85, ex + w * 0.85, ey + h * 1.3); g.stroke(); }
      const nb = nz([sd * 0.38, -0.2, 0.9]);
      const [bx, by] = pr([sd * 0.38, -0.2 - 0.08 * (o.brow || 0), 0.9]), bw = R * 0.24 * (0.3 + 0.7 * nb);
      g.strokeStyle = hair.brow || mix(hair.col, '#000000', 0.25); g.lineWidth = R * (o.browW ?? 0.08);
      g.beginPath(); g.moveTo(bx - bw, by + R * 0.03 + R * 0.04 * sd * (o.knit || 0)); g.quadraticCurveTo(bx - bw * 0.1, by - R * 0.05, bx + bw, by + R * 0.02 - R * 0.04 * sd * (o.knit || 0)); g.stroke();
    }
    // the nose: its far edge, a shade under it, the nostril
    {
      const top = pr([0, 0.12, 0.98]), tip = pr([0, 0.47, 1.2]), base = pr([0, 0.58, 1.02]);
      const al = pr([0.15 * Math.sign(-sa || 1), 0.52, 0.98]), ar = pr([-0.15 * Math.sign(-sa || 1), 0.52, 0.98]);
      g.fillStyle = 'rgba(70,26,12,0.2)';
      g.beginPath(); g.moveTo(top[0], top[1]); g.quadraticCurveTo(tip[0] + R * 0.05 * Math.sign(sa || 1), (top[1] + tip[1]) / 2, tip[0], tip[1]); g.quadraticCurveTo(base[0], base[1] + R * 0.04, al[0], al[1]); g.quadraticCurveTo(top[0] - R * 0.02 * Math.sign(sa || 1), (top[1] + al[1]) / 2, top[0], top[1]); g.fill();
      if (Math.abs(sa) > 0.18) { g.strokeStyle = 'rgba(60,22,10,0.45)'; g.lineWidth = R * 0.028; g.beginPath(); g.moveTo(top[0], top[1] + R * 0.06); g.quadraticCurveTo(tip[0] + R * 0.02 * Math.sign(sa), (top[1] + tip[1]) / 2 + R * 0.06, tip[0], tip[1]); g.stroke(); }
      g.fillStyle = hi; g.beginPath(); g.ellipse(tip[0] - R * 0.02, tip[1] - R * 0.04, R * 0.06, R * 0.04, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(40,14,6,0.55)';
      for (const q of [al, ar]) { g.beginPath(); g.ellipse((q[0] + base[0]) / 2, (q[1] + base[1]) / 2 + R * 0.01, R * 0.045, R * 0.022, 0.25 * Math.sign(q[0] - base[0]), 0, TAU); g.fill(); }
    }
    // the mouth: corners on the face, opened by the voice
    {
      const op = clamp(o.mouth || 0), sm = o.smile || 0;
      const cl = pr([-0.27, 0.8 - 0.05 * sm, 0.86]), cr = pr([0.27, 0.8 - 0.05 * sm, 0.86]), mt = pr([0, 0.78, 0.98]), mb = pr([0, 0.8 + 0.22 * op, 0.97]);
      if (op > 0.04) {
        g.fillStyle = '#3c1410'; g.beginPath(); g.moveTo(cl[0], cl[1]); g.quadraticCurveTo(mt[0], mt[1] - R * 0.02, cr[0], cr[1]); g.quadraticCurveTo(mb[0], mb[1] + R * 0.05, cl[0], cl[1]); g.fill();
        if (op > 0.35) { g.fillStyle = '#efe9e2'; g.beginPath(); g.moveTo(cl[0] + (mt[0] - cl[0]) * 0.3, cl[1] + R * 0.01); g.quadraticCurveTo(mt[0], mt[1] + R * 0.02, cr[0] - (cr[0] - mt[0]) * 0.3, cr[1] + R * 0.01); g.lineTo(cr[0] - (cr[0] - mt[0]) * 0.32, cr[1] + R * 0.04); g.quadraticCurveTo(mt[0], mt[1] + R * 0.06, cl[0] + (mt[0] - cl[0]) * 0.32, cl[1] + R * 0.04); g.fill(); }
      }
      g.strokeStyle = 'rgba(78,26,18,0.9)'; g.lineWidth = Math.max(1.4, R * 0.038); g.lineCap = 'round';
      g.beginPath(); g.moveTo(cl[0], cl[1]); g.quadraticCurveTo(mt[0], mt[1] + R * 0.03 * sm + R * 0.02, cr[0], cr[1]); g.stroke();
      const lb = pr([0, 0.9 + 0.2 * op, 0.94]);
      g.fillStyle = o.lips || 'rgba(130,48,38,0.2)'; g.beginPath(); g.ellipse(lb[0], lb[1], R * (o.lips ? 0.19 : 0.16) * (0.5 + 0.5 * ca), R * (o.lips ? 0.065 : 0.05), 0, 0, TAU); g.fill();
      if (o.lips) { const ul = pr([0, 0.76, 0.97]); g.beginPath(); g.ellipse(ul[0], ul[1], R * 0.17 * (0.5 + 0.5 * ca), R * 0.035, 0, 0, TAU); g.fill(); }
      if (o.age) { g.strokeStyle = `rgba(70,26,12,${0.25 * o.age})`; g.lineWidth = R * 0.028;
        for (const sd of [-1, 1]) { if (nz([sd * 0.4, 0, 0.9]) < 0.25) continue; const p0 = pr([sd * 0.18, 0.5, 1.0]), p1 = pr([sd * 0.36, 0.66, 0.88]), p2 = pr([sd * 0.33, 0.86, 0.86]); g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); g.stroke(); } }
    }
    if (o.moustache) {                                             // a full moustache over the lip
      const m0 = pr([-0.34, 0.74, 0.86]), m1 = pr([0, 0.62, 1.02]), m2 = pr([0.34, 0.74, 0.86]), mb0 = pr([-0.28, 0.79, 0.9]), mb1 = pr([0, 0.72, 1.0]), mb2 = pr([0.28, 0.79, 0.9]);
      g.fillStyle = o.moustache; g.beginPath(); g.moveTo(m0[0], m0[1]); g.quadraticCurveTo(m1[0], m1[1] - R * 0.08, m2[0], m2[1]);
      g.quadraticCurveTo(mb2[0], mb2[1] + R * 0.02, mb1[0], mb1[1]); g.quadraticCurveTo(mb0[0], mb0[1] + R * 0.02, m0[0], m0[1]); g.fill();
    }
    if (o.mole) { const n = nz([0.5, 0, 0.8]); if (n > 0.1) { const [qx, qy] = pr([0.48, 0.5, 0.82]); g.fillStyle = '#2a140c'; g.beginPath(); g.arc(qx, qy, R * 0.07, 0, TAU); g.fill(); } }
    // glasses
    if (o.glasses) {
      g.strokeStyle = o.glasses; g.lineWidth = R * 0.045;
      const lens = [-1, 1].map((sd) => ({ n: nz([sd * 0.34, 0, 0.94]), c: pr([sd * 0.36, 0.1, 0.92]) }));
      for (const q of lens) if (q.n > 0.08) { g.beginPath(); g.roundRect(q.c[0] - R * 0.25 * (0.3 + 0.7 * q.n), q.c[1] - R * 0.17, R * 0.5 * (0.3 + 0.7 * q.n), R * 0.32, R * 0.08); g.stroke(); }
      if (lens[0].n > 0.08 && lens[1].n > 0.08) { const b0 = pr([-0.1, 0.05, 1.0]), b1 = pr([0.1, 0.05, 1.0]); g.beginPath(); g.moveTo(b0[0], b0[1]); g.lineTo(b1[0], b1[1]); g.stroke(); }
    }

    // hair: the skull's top and back, cut at the hairline across the forehead
    if (hair.style !== 'cap' && hair.style !== 'none') {
      const rec = hair.style === 'recede' ? 0.16 : 0;
      const line3 = [[-0.97, 0.12, 0.0], [-0.92, -0.18, 0.3], [-0.74, -0.46 - rec * 0.5, 0.54], [-0.5, -0.62 - rec, 0.66], [-0.22, -0.6 - rec * 0.3, 0.8], [0, -0.62 - rec * 0.2, 0.84],
        [0.22, -0.64 - rec * 0.3, 0.8], [0.5, -0.66 - rec, 0.66], [0.74, -0.48 - rec * 0.5, 0.54], [0.92, -0.18, 0.3], [0.97, 0.12, 0.0]];
      const front = line3.map((q) => { const p = pr(q); return p[2] < -0.05 ? null : p; });
      const vis = front.filter(Boolean).map((p) => p.slice(0, 2));
      const ang = (p) => Math.atan2(p[1] - cc[1], p[0] - cc[0]);
      const H = R * (hair.vol ?? 1.1);
      if (vis.length >= 2) {
        const pth = new Path2D(); pth.moveTo(...vis[0]); for (const p of vis.slice(1)) pth.lineTo(...p);
        let a0 = ang(vis[vis.length - 1]), a1 = ang(vis[0]);
        while (a1 > a0) a1 -= TAU;                                  // from the right temple back over the crown to the left one
        for (let i = 0; i <= 30; i++) { const t = a0 + (a1 - a0) * (i / 30), up = Math.max(0, -Math.sin(t)), rr = R * (1.03 + (H / R - 1.03) * up * up) + R * 0.03 * Math.sin(t * 9 + (hair.seed || 0)) * up;
          pth.lineTo(cc[0] + Math.cos(t) * rr + R * 0.06 * up * Math.sign(-sa || 1), cc[1] + Math.sin(t) * rr * 1.02); }
        pth.closePath();
        fill(g, pth, hair.col);
        g.save(); g.clip(pth);
        if (hair.grey) { for (const sd of [-1, 1]) { const q = pr([sd * 0.96, -0.12, 0.05]); const gg = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], R * 0.55);
          gg.addColorStop(0, `rgba(196,192,186,${hair.grey})`); gg.addColorStop(1, 'rgba(196,192,186,0)'); g.fillStyle = gg; g.fillRect(q[0] - R, q[1] - R, R * 2, R * 2); } }
        { const q0 = pr([0.42 * (hair.part ?? -1), -1.02, 0.1]), q1 = pr([0.42 * (hair.part ?? -1), -0.66, 0.66]);   // the parting
          if (q1[2] > 0.1) { g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = R * 0.035; g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); g.stroke(); } }
        const hg = g.createLinearGradient(0, cc[1] - H, 0, cc[1] + H * 0.4); hg.addColorStop(0, 'rgba(255,255,255,0.12)'); hg.addColorStop(0.5, 'rgba(255,255,255,0)'); hg.addColorStop(1, 'rgba(0,0,0,0.18)');
        g.fillStyle = hg; g.fillRect(-R * 2, -R * 2, R * 4, R * 4);
        g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = R * 0.04;
        for (let k = -2; k <= 2; k++) { const q0 = pr([k * 0.22, -0.9, 0.3]), q1 = pr([k * 0.3 + 0.1, -0.62, 0.72]); if (q1[2] > 0) { g.beginPath(); g.moveTo(q0[0], q0[1]); g.quadraticCurveTo((q0[0] + q1[0]) / 2 + R * 0.05, (q0[1] + q1[1]) / 2, q1[0], q1[1]); g.stroke(); } }
        g.restore();
      }
    }
    // a cap: crown and a brim that turns with the head
    if (hair.style === 'cap') {
      const crown = new Path2D(); const cp0 = [], cp1 = [];
      for (let i = 0; i <= 16; i++) { const t = Math.PI + (i / 16) * Math.PI; cp0.push([cc[0] + Math.cos(t) * R * 1.06, cc[1] + Math.sin(t) * R * 1.08]); }
      crown.moveTo(...cp0[0]); for (const p of cp0) crown.lineTo(...p);
      const band = [[0.98, -0.25, 0.2], [0.6, -0.4, 0.76], [0, -0.44, 0.98], [-0.6, -0.4, 0.76], [-0.98, -0.25, 0.2]].map((q) => pr(q).slice(0, 2));
      for (const p of band) crown.lineTo(...p);
      crown.closePath(); fill(g, crown, hair.col);
      const bc = pr([0, -0.36, 1.25]), bl = pr([-0.62, -0.34, 1.0]), br = pr([0.62, -0.34, 1.0]), bm = pr([0, -0.42, 0.9]);
      g.fillStyle = mix(hair.col, '#000000', 0.28);
      g.beginPath(); g.moveTo(...bl.slice(0, 2)); g.quadraticCurveTo(bc[0], bc[1] + R * 0.16, br[0], br[1]); g.quadraticCurveTo(bm[0], bm[1], bl[0], bl[1]); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(cc[0] - R * 0.3, cc[1] - R * 0.7, R * 0.4, R * 0.12, -0.3, 0, TAU); g.fill();
    }
    g.restore();
  }

  // ------------------------------------------------------------------ a torso: shoulders, clothes, a collar; returns the shoulder points
  // o: x, y (base of the neck), W (shoulder width), H (down to where the frame cuts), yaw, coat, shirt, kind: 'sweater' | 'coat' | 'hoodie' | 'tee'
  function torso(g, o) {
    const { x, y, W, H } = o, s = Math.sin(o.yaw || 0), b = o.breath || 0;
    g.save(); g.translate(x, y);
    const sh = (o.slump || 0) * W * 0.08;
    const L = [-W * 0.44 + W * 0.04 * s, W * 0.12 + sh - b], Rr = [W * 0.44 + W * 0.04 * s, W * 0.12 + sh - b];
    const body = smooth([[-W * 0.5 + W * 0.04 * s, W * 0.36 + sh], [L[0] - W * 0.02, L[1] + W * 0.02], [L[0] + W * 0.12, L[1] - W * 0.06], [-W * 0.15, -W * 0.03 - b], [W * 0.15, -W * 0.03 - b],
      [Rr[0] - W * 0.12, Rr[1] - W * 0.06], [Rr[0] + W * 0.02, Rr[1] + W * 0.02], [W * 0.5 + W * 0.04 * s, W * 0.36 + sh], [W * 0.5 + W * 0.04 * s, H], [-W * 0.5 + W * 0.04 * s, H]]);
    fill(g, body, o.coat);
    g.save(); g.clip(body);
    g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = W * 0.012;                // where the arms meet the body
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * W * 0.38, W * 0.3 + sh); g.quadraticCurveTo(sd * W * 0.36, H * 0.6, sd * W * 0.37, H); g.stroke(); }
    const sg = g.createLinearGradient(-W / 2, 0, W / 2, 0); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(0.6, 'rgba(0,0,0,0.02)'); sg.addColorStop(1, 'rgba(0,0,0,0.22)');
    g.fillStyle = sg; g.fillRect(-W, -W, W * 2, H + W);
    if (o.kind === 'coat') {                                       // lapels open over a shirt
      fill(g, smooth([[-W * 0.15, -W * 0.02], [W * 0.15, -W * 0.02], [W * 0.06 + W * 0.05 * s, H], [-W * 0.06 + W * 0.05 * s, H]]), o.shirt);
      g.fillStyle = mix(o.coat, '#000000', 0.16);
      g.beginPath(); g.moveTo(-W * 0.17, -W * 0.02); g.lineTo(-W * 0.3, W * 0.2); g.lineTo(-W * 0.06 + W * 0.05 * s, W * 0.62); g.lineTo(-W * 0.09, W * 0.05); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(W * 0.17, -W * 0.02); g.lineTo(W * 0.3, W * 0.2); g.lineTo(W * 0.06 + W * 0.05 * s, W * 0.62); g.lineTo(W * 0.09, W * 0.05); g.closePath(); g.fill();
    } else if (o.kind === 'sweater') {                             // a V-neck over a collared shirt, a lanyard
      g.fillStyle = o.shirt; g.beginPath(); g.moveTo(-W * 0.16, -W * 0.03); g.lineTo(W * 0.16, -W * 0.03); g.lineTo(W * 0.02 * s, W * 0.36); g.closePath(); g.fill();
      g.fillStyle = mix(o.shirt, '#ffffff', 0.3);
      g.beginPath(); g.moveTo(-W * 0.16, -W * 0.04); g.lineTo(-W * 0.04, W * 0.1); g.lineTo(-W * 0.18, W * 0.07); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(W * 0.16, -W * 0.04); g.lineTo(W * 0.04, W * 0.1); g.lineTo(W * 0.18, W * 0.07); g.closePath(); g.fill();
      if (o.lanyard) {
        g.strokeStyle = o.lanyard; g.lineWidth = W * 0.022;
        g.beginPath(); g.moveTo(-W * 0.12, -W * 0.02); g.quadraticCurveTo(-W * 0.08, W * 0.4, W * 0.02 * s, W * 0.56); g.quadraticCurveTo(W * 0.1, W * 0.4, W * 0.12, -W * 0.02); g.stroke();
        g.fillStyle = '#e9edf1'; g.beginPath(); g.roundRect(W * 0.02 * s - W * 0.08, W * 0.55, W * 0.16, W * 0.22, W * 0.02); g.fill();
        g.fillStyle = '#8fa1b3'; g.fillRect(W * 0.02 * s - W * 0.06, W * 0.58, W * 0.06, W * 0.07);
      }
    } else if (o.kind === 'hoodie') {
      g.fillStyle = mix(o.coat, '#000000', 0.18); g.beginPath(); g.ellipse(0, W * 0.02, W * 0.3, W * 0.1, 0, 0, TAU); g.fill();
      g.strokeStyle = mix(o.coat, '#ffffff', 0.4); g.lineWidth = W * 0.015;
      g.beginPath(); g.moveTo(-W * 0.07, W * 0.06); g.lineTo(-W * 0.08, W * 0.32); g.moveTo(W * 0.07, W * 0.06); g.lineTo(W * 0.08, W * 0.3); g.stroke();
    } else {
      g.fillStyle = mix(o.coat, '#000000', 0.15); g.beginPath(); g.ellipse(0, -W * 0.01, W * 0.17, W * 0.07, 0, 0, Math.PI); g.fill();
    }
    g.restore();
    g.restore();
    return { L: [x + L[0], y + L[1]], R: [x + Rr[0], y + Rr[1]] };
  }

  // ------------------------------------------------------------------ an arm: shoulder → elbow → wrist as one smooth tapered sleeve, then a hand
  // pts: [shoulder, elbow, wrist] (world); w0, w1: sleeve widths at shoulder and wrist; cuff colour; hand: { kind: 'flat' | 'fist' | 'point' | 'hold', ang }
  function arm(g, pts, o) {
    const [S, E, Wr] = pts;
    const n = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const nA = n(S, E), nB = n(E, Wr), nE = [(nA[0] + nB[0]) / 2, (nA[1] + nB[1]) / 2], ln = Math.hypot(...nE) || 1; nE[0] /= ln; nE[1] /= ln;
    const w0 = o.w0 / 2, wE = (o.w0 + o.w1) / 4 + 2, w1 = o.w1 / 2;
    const side = (sg) => [[S[0] + sg * nA[0] * w0, S[1] + sg * nA[1] * w0], [E[0] + sg * nE[0] * wE, E[1] + sg * nE[1] * wE], [Wr[0] + sg * nB[0] * w1, Wr[1] + sg * nB[1] * w1]];
    const A = side(1), B = side(-1);
    const sleeve = smooth([...A, ...B.reverse()]);
    if (o.handFirst) hand(g, Wr, o.hand, o.skin);
    fill(g, sleeve, o.col);
    g.save(); g.clip(sleeve); g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = o.w0 * 0.5; g.beginPath(); g.moveTo(...B[2]); g.lineTo(...B[1]); g.lineTo(...B[0]); g.stroke(); g.restore();
    if (o.cuff) { g.strokeStyle = o.cuff; g.lineWidth = o.w1 * 0.22; g.beginPath(); g.moveTo(A[2][0] - (Wr[0] - E[0]) * 0.04, A[2][1] - (Wr[1] - E[1]) * 0.04); g.lineTo(B[0][0] - (Wr[0] - E[0]) * 0.04, B[0][1] - (Wr[1] - E[1]) * 0.04); g.stroke(); }
    if (!o.handFirst && o.hand) hand(g, Wr, o.hand, o.skin, Math.atan2(Wr[1] - E[1], Wr[0] - E[0]));
  }
  // a hand at the wrist, pointing along ang: a palm, four fingers drawn as one soft shape with the gaps shaded, a thumb
  function hand(g, at, h, skin, ang0 = 0) {
    if (!h) return;
    const ang = h.ang ?? ang0, sz = h.size || 60, k = h.kind || 'flat', sh = mix(skin, '#2a1710', 0.25);
    g.save(); g.translate(at[0], at[1]); g.rotate(ang); if (h.flip) g.scale(1, -1);
    const curl = k === 'fist' ? 1 : k === 'hold' ? 0.75 : k === 'point' ? 0.9 : (h.curl ?? 0.15);
    const len = sz * (1.05 - 0.45 * curl);
    // the palm and fingers as one shape
    const shape = smooth([[-sz * 0.05, -sz * 0.36], [sz * 0.45, -sz * 0.42], [sz * 0.45 + len * 0.55, -sz * 0.4], [sz * 0.45 + len, -sz * 0.26], [sz * 0.5 + len, sz * 0.02],
      [sz * 0.45 + len * 0.9, sz * 0.3], [sz * 0.45, sz * 0.38], [-sz * 0.05, sz * 0.32]]);
    fill(g, shape, skin);
    g.save(); g.clip(shape);
    g.fillStyle = 'rgba(40,16,8,0.16)'; g.fillRect(-sz, sz * 0.12, sz * 4, sz);
    g.strokeStyle = 'rgba(60,24,12,0.35)'; g.lineWidth = sz * 0.03;
    for (const f of [-0.2, 0.0, 0.2]) { g.beginPath(); g.moveTo(sz * 0.5 + len * 0.25, sz * f); g.lineTo(sz * 0.5 + len * 1.1, sz * f * 1.1); g.stroke(); }
    g.restore();
    if (k === 'point') {                                           // the index finger out
      fill(g, smooth([[sz * 0.6, -sz * 0.36], [sz * 1.6, -sz * 0.34], [sz * 1.74, -sz * 0.24], [sz * 1.6, -sz * 0.14], [sz * 0.6, -sz * 0.12]]), skin);
    }
    // the thumb along the near side
    const th = smooth([[sz * 0.05, -sz * 0.34], [sz * 0.42, -sz * 0.6], [sz * 0.7, -sz * 0.62], [sz * 0.76, -sz * 0.52], [sz * 0.46, -sz * 0.34], [sz * 0.2, -sz * 0.2]]);
    fill(g, th, mix(skin, '#fff1e4', 0.06)); g.strokeStyle = 'rgba(60,24,12,0.25)'; g.lineWidth = sz * 0.025; g.stroke(th);
    g.restore();
  }

  // ------------------------------------------------------------------ a small standing person (the queue, the bench): o.x, o.y = the feet; o.h = height
  // o: skin, hair, top (colour), kind, yaw, look (head up 0..1), slump, book (reading), phone, cap, mole, bag (a strap)
  function person(g, o) {
    const h = o.h, x = o.x, y = o.y, R = h * 0.075, up = o.up || 0, sl = o.slump || 0;
    const neckY = y - h + R * 2.3 + sl * h * 0.03;
    const W = h * 0.26;
    g.save();
    if (o.blur) g.filter = `blur(${o.blur}px)`;
    // legs (only when the frame shows them)
    if (o.legs !== false) {
      g.fillStyle = o.legs || '#2c3441';
      g.beginPath(); g.roundRect(x - W * 0.34, y - h * 0.48, W * 0.3, h * 0.48, W * 0.06); g.fill();
      g.beginPath(); g.roundRect(x + W * 0.04, y - h * 0.48, W * 0.3, h * 0.48, W * 0.06); g.fill();
    }
    torso(g, { x, y: neckY + R * 0.4, W, H: h * 0.52, yaw: o.yaw || 0, coat: o.top, shirt: o.shirt || '#dfe3e8', kind: o.kind || 'tee', slump: sl });
    const headY = neckY - R * 0.95 + sl * R * 0.5;
    head(g, { x: x + (o.yaw || 0) * R * 0.3, y: headY, R, yaw: o.yaw || 0, pitch: (sl * 0.35) - up * 0.2 + (o.book ? 0.28 : 0), skin: o.skin, hair: o.hair, lids: o.book ? 0.55 : 0.2 + sl * 0.3, look: [0, o.book ? 1 : -up], mouth: 0, mole: o.mole });
    // arms down the sides, or up holding a book or a phone
    const sw = W * 0.2;
    if (o.book) {
      arm(g, [[x - W * 0.42, neckY + R * 0.9], [x - W * 0.36, neckY + h * 0.24], [x - W * 0.06, neckY + h * 0.18]], { w0: sw, w1: sw * 0.7, col: o.top, skin: o.skin, hand: { size: R * 0.7, kind: 'hold', ang: -0.3 } });
      g.fillStyle = o.book; g.beginPath(); g.roundRect(x - W * 0.2, neckY + h * 0.08, W * 0.5, h * 0.12, 2); g.fill();
      g.fillStyle = '#f3efe6'; g.fillRect(x - W * 0.17, neckY + h * 0.085, W * 0.44, h * 0.02);
      arm(g, [[x + W * 0.42, neckY + R * 0.9], [x + W * 0.38, neckY + h * 0.24], [x + W * 0.12, neckY + h * 0.18]], { w0: sw, w1: sw * 0.7, col: o.top, skin: o.skin, hand: { size: R * 0.7, kind: 'hold', ang: Math.PI + 0.3, flip: true } });
    } else {
      for (const sd of [-1, 1]) arm(g, [[x + sd * W * 0.42, neckY + R * 0.9], [x + sd * W * 0.47, neckY + h * 0.2 + sl * h * 0.02], [x + sd * W * 0.44, neckY + h * 0.36]], { w0: sw, w1: sw * 0.75, col: o.top, skin: o.skin, hand: { size: R * 0.75, kind: 'fist', ang: Math.PI / 2 } });
    }
    g.restore();
  }

  window.PP = { head, torso, arm, hand, person, mix, smooth };
})();
