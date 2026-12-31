// Reel 93 · the pen. The whole film is cut like a fairground poster in lino: flat blocks of colour, a plum key block for the
// lines, shading by gouge marks (a comb of tapered teeth along the edge of every shadow), cream paper showing at the edges.
// Every shape is a list of points in the drawing's own units, pushed through a 2D transform and then, for the shots seen
// through your eyes, through a real camera. So the marks are cut into the things, never into the screen.
// Pure functions of their arguments; the only randomness is hash(), seeded by where a mark sits.
(() => {
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  const mix2 = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
  const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const mj = (u) => { u = clamp(u); return u * u * u * (10 - 15 * u + 6 * u * u); };                 // minimum jerk
  const hash = (n) => { n |= 0; n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
  const h2 = (a, b) => hash(Math.imul(Math.round(a * 97) + 7919, 73856093) ^ Math.imul(Math.round(b * 97) + 104729, 19349663));
  function noise2(x, y) {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    const k = (a, b) => hash(Math.imul(a, 374761393) ^ Math.imul(b, 668265263));
    return lerp(lerp(k(i, j), k(i + 1, j), u), lerp(k(i, j + 1), k(i + 1, j + 1), u), v) * 2 - 1;
  }
  // keyed values, minimum-jerk between keys: keys [[t, v], ...]; v a number or an array
  function key(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1] = keys[i];
      if (t <= t1) { const [t0, v0] = keys[i - 1], u = mj((t - t0) / (t1 - t0)); return Array.isArray(v0) ? v0.map((a, k) => lerp(a, v1[k], u)) : lerp(v0, v1, u); }
    }
    return keys[keys.length - 1][1];
  }

  // ------------------------------------------------------------------ shapes: every one returns a list of points
  // a smooth curve through points; a point [x, y, 1] is a hard corner. closed: a shape. k: how round (0.5 = Catmull-Rom)
  function spl(pts, closed = false, k = 0.5, n = 13) {
    const L = pts.length, out = [], at = (i) => (closed ? pts[(i + L) % L] : pts[clamp(i, 0, L - 1)]);
    const tan = (i) => { const p = at(i); if (p[2]) return [0, 0]; const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) * k, (b[1] - a[1]) * k]; };
    const segs = closed ? L : L - 1;
    for (let i = 0; i < segs; i++) {
      const p = at(i), q = at(i + 1), m0 = tan(i), m1 = tan(i + 1), d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      // keep a tangent no longer than its segment, or short segments loop
      const c0 = Math.min(1, d / (Math.hypot(m0[0], m0[1]) || 1)), c1 = Math.min(1, d / (Math.hypot(m1[0], m1[1]) || 1));
      const straight = p[2] && q[2], N = straight ? 1 : n;
      for (let j = 0; j < N; j++) {
        const u = j / N, u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, e = u3 - u2;
        out.push([a * p[0] + b * m0[0] * c0 + c * q[0] + e * m1[0] * c1, a * p[1] + b * m0[1] * c0 + c * q[1] + e * m1[1] * c1]);
      }
    }
    if (!closed) out.push([pts[L - 1][0], pts[L - 1][1]]);
    return out;
  }
  const blob = (...pts) => spl(pts, true);
  function ell(cx, cy, rx, ry = rx, rot = 0, a0 = 0, a1 = TAU, n = 40) {
    const c = Math.cos(rot), s = Math.sin(rot), full = Math.abs(a1 - a0) >= TAU - 1e-6, m = Math.max(6, Math.ceil(n * Math.abs(a1 - a0) / TAU)), out = [];
    for (let i = 0; i <= (full ? m - 1 : m); i++) { const a = a0 + (a1 - a0) * i / m, x = Math.cos(a) * rx, y = Math.sin(a) * ry; out.push([cx + x * c - y * s, cy + x * s + y * c]); }
    return out;
  }
  function rr(x, y, w, h, r = 0) {
    if (!r) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    r = Math.min(r, w / 2, h / 2);
    return [...ell(x + w - r, y + r, r, r, 0, -TAU / 4, 0, 24), ...ell(x + w - r, y + h - r, r, r, 0, 0, TAU / 4, 24), ...ell(x + r, y + h - r, r, r, 0, TAU / 4, TAU / 2, 24), ...ell(x + r, y + r, r, r, 0, TAU / 2, TAU * 0.75, 24)];
  }
  // resample a polyline at n even steps
  function even(pts, n) {
    const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const T = S[S.length - 1], out = []; let j = 1;
    for (let i = 0; i <= n; i++) { const s = T * i / n; while (j < S.length - 1 && S[j] < s) j++; const d = S[j] - S[j - 1] || 1; out.push(mix2(pts[j - 1], pts[j], clamp((s - S[j - 1]) / d))); }
    out.len = T; return out;
  }

  // ------------------------------------------------------------------ a tube: a limb, a sleeve, a cable. One shape however it bends.
  // mid: the centre line (already smooth); wid: a width, a list along it, or a function of u
  function tube(mid, wid, o = {}) {
    const P = [mid[0]]; for (const q of mid) { const l = P[P.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 1e-4) P.push(q); }
    if (P.length < 2) P.push([P[0][0] + 1e-3, P[0][1]]);
    const N = P.length, S = [0], T = []; for (let i = 1; i < N; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const len = S[N - 1], U = S.map((s) => s / len);
    const wf = typeof wid === 'function' ? wid : Array.isArray(wid) ? (u) => { const x = u * (wid.length - 1), i = Math.min(wid.length - 2, Math.floor(x)); const f = x - i; return lerp(wid[i], wid[i + 1], f * f * (3 - 2 * f)); } : () => wid;
    const dir = (i, j) => { const d = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]) || 1; return [(P[j][0] - P[i][0]) / d, (P[j][1] - P[i][1]) / d]; };
    for (let i = 0; i < N; i++) { const a = dir(Math.max(0, i - 1), Math.max(1, i)), b = dir(Math.min(N - 2, i), Math.min(N - 1, i + 1)); let x = a[0] + b[0], y = a[1] + b[1]; const d = Math.hypot(x, y) || 1; T.push([x / d, y / d]); }
    const at = (u) => { u = clamp(u); let i = 0; while (i < N - 2 && U[i + 1] < u) i++; const f = clamp((u - U[i]) / (U[i + 1] - U[i] || 1)), p = mix2(P[i], P[i + 1], f); let t = mix2(T[i], T[i + 1], f); const d = Math.hypot(t[0], t[1]) || 1; t = [t[0] / d, t[1] / d]; return { p, t, n: [-t[1], t[0]], w: wf(u) }; };
    const pt = (u, v) => { const q = at(u); return [q.p[0] + q.n[0] * v * q.w / 2, q.p[1] + q.n[1] * v * q.w / 2]; };
    // along one side: even steps, and every point of the centre line itself, so a sharp bend keeps its round outside
    const side = (u0, u1, v, m = 22) => { const us = []; for (let i = 0; i <= m; i++) us.push(lerp(u0, u1, i / m)); const lo = Math.min(u0, u1), hi = Math.max(u0, u1); for (const u of U) if (u > lo && u < hi) us.push(u); us.sort((a, b) => (u1 >= u0 ? a - b : b - a));
      const out = [pt(us[0], v)]; for (let i = 1; i < us.length; i++) { const p = at(us[i - 1]).t, q = at(us[i]).t, g = Math.acos(clamp(p[0] * q[0] + p[1] * q[1], -1, 1)), n = Math.max(1, Math.ceil(g / 0.16)); for (let j = 1; j <= n; j++) out.push(pt(lerp(us[i - 1], us[i], j / n), v)); }
      return out; };
    const band = (u0, u1, v0 = -1, v1 = 1, m = 6) => [...side(u0, u1, v0, m), ...side(u0, u1, v1, m).reverse()];
    const cap = (u, sg, r = 1) => { const q = at(u), out = [], R = q.w / 2; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 10, c = Math.cos(a) * r * sg, s = Math.sin(a); out.push([q.p[0] + (q.t[0] * c + q.n[0] * -s) * R, q.p[1] + (q.t[1] * c + q.n[1] * -s) * R]); } return out; };
    // round the shape: up the +1 side, over the far cap, back down the -1 side, over the near cap
    const outline = () => [...side(0, 1, 1), ...(o.cap1 === 0 ? [] : cap(1, 1, o.cap1 ?? 1)), ...side(1, 0, -1), ...(o.cap0 === 0 ? [] : cap(0, -1, o.cap0 ?? 1).reverse())];
    return { at, pt, side, band, outline, len, P };
  }
  // shoulder, elbow, wrist -> a centre line whose corner is rounded (r: how much of each bone the bend takes), so it bends as one shape
  function bent(S, E, W, r = 0.55) {
    const A = mix2(E, S, r), B = mix2(E, W, r), out = [[S[0], S[1]]];
    for (let i = 0; i <= 22; i++) { const u = i / 22, a = mix2(A, E, u), b = mix2(E, B, u); out.push(mix2(a, b, u)); }
    out.push([W[0], W[1]]); return out;
  }
  // two bones: from S to a target T, lengths a and b, the elbow on side +1 or -1; the reach is held inside the arm's own length
  function elbow(S, T, a, b, side) {
    let dx = T[0] - S[0], dy = T[1] - S[1]; const d = Math.hypot(dx, dy) || 1e-6, dd = clamp(d, Math.abs(a - b) + (a + b) * 0.12, (a + b) * 0.985);
    dx /= d; dy /= d; const ca = (a * a + dd * dd - b * b) / (2 * a * dd), g = Math.atan2(dy, dx) + side * Math.acos(clamp(ca, -1, 1));
    return { E: [S[0] + Math.cos(g) * a, S[1] + Math.sin(g) * a], W: [S[0] + dx * dd, S[1] + dy * dd] };
  }

  // ------------------------------------------------------------------ the camera your eyes are: 1 metre off the ground
  // cam: { x, y, z, pitch, yaw, f, cx, cy, roll }. World: X right, Y up, Z away, in metres.
  function eye(c = {}) {
    const C = { x: 0, y: 1, z: 0, pitch: 0, yaw: 0, f: 860, cx: 540, cy: 960, roll: 0, ...c };
    const cp = Math.cos(C.pitch), sp = Math.sin(C.pitch), cy = Math.cos(C.yaw), sy = Math.sin(C.yaw), cr = Math.cos(C.roll), sr = Math.sin(C.roll);
    C.to = (X, Y, Z) => {
      const dx0 = X - C.x, dy = Y - C.y, dz0 = Z - C.z, dx = dx0 * cy - dz0 * sy, dz = dx0 * sy + dz0 * cy;
      const v = dy * cp - dz * sp, w = Math.max(0.02, dz * cp + dy * sp), k = C.f / w, a = dx * k, b = -v * k;
      return [C.cx + a * cr - b * sr, C.cy + a * sr + b * cr, k];
    };
    // the other way: where a point of the screen falls on an upright card at depth Z (yaw and roll left out)
    C.from = (sx, sy, Z) => { const a = (sx - C.cx) / C.f, v = -(sy - C.cy) / C.f, dY = v * cp + sp, dZ = cp - v * sp, k = (Z - C.z) / dZ; return [C.x + a * k, C.y + dY * k]; };
    C.horizon = C.cy + C.f * Math.tan(C.pitch);
    return C;
  }

  // ------------------------------------------------------------------ the drawing hand
  function Pen(g) {
    let m = [1, 0, 0, 1, 0, 0], st = [], board = null;
    const G = {
      g, wob: 0,
      save() { st.push([m.slice(), board, G.wob]); g.save(); return G; },
      restore() { [m, board, G.wob] = st.pop(); g.restore(); return G; },
      move(x, y) { m = [m[0], m[1], m[2], m[3], m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; return G; },
      rot(a) { const c = Math.cos(a), s = Math.sin(a); m = [m[0] * c + m[2] * s, m[1] * c + m[3] * s, m[2] * c - m[0] * s, m[3] * c - m[1] * s, m[4], m[5]]; return G; },
      scl(x, y = x) { m = [m[0] * x, m[1] * x, m[2] * y, m[3] * y, m[4], m[5]]; return G; },
      skew(kx) { m = [m[0], m[1], m[2] + m[0] * kx, m[3] + m[1] * kx, m[4], m[5]]; return G; },
      reset() { m = [1, 0, 0, 1, 0, 0]; board = null; return G; },
      // draw on an upright card standing in the world: its origin at (X, Y, Z), one drawing unit = u metres, y down as on paper.
      // turn: the card's yaw (0 = facing you square on)
      stand(cam, X, Y, Z, u = 0.01, turn = 0) { const c = Math.cos(turn), s = Math.sin(turn); m = [1, 0, 0, 1, 0, 0]; board = (x, y) => cam.to(X + x * u * c, Y - y * u, Z + x * u * s); return G; },
      // a flat shape given by its corners in the world, [X, Y, Z] each
      fill3(cam, pts, col) { g.beginPath(); pts.forEach((p, i) => { const q = cam.to(p[0], p[1], p[2]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = col; g.fill(); return G; },
      // draw flat on the ground or a table top: x to the right, y towards you
      lay(cam, X, Y, Z, u = 0.01) { m = [1, 0, 0, 1, 0, 0]; board = (x, y) => cam.to(X + x * u, Y, Z - y * u); return G; },
      pt(x, y) { const X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5]; return board ? board(X, Y) : [X, Y, 1]; },
      // how many screen pixels one drawing unit is, at a point
      k(x = 0, y = 0) { const a = G.pt(x, y), b = G.pt(x + 1, y), c = G.pt(x, y + 1); return (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - a[0], c[1] - a[1])) / 2; },
      alpha(a) { g.globalAlpha *= a; return G; },
      trace(pts, close = true) {
        const w = G.wob; let first = true;
        for (let i = 0; i < pts.length; i++) {
          let [x, y] = pts[i];
          if (w) { x += noise2(x * 0.09 + 3, y * 0.09) * w; y += noise2(x * 0.09, y * 0.09 + 11) * w; }
          const q = G.pt(x, y); first ? g.moveTo(q[0], q[1]) : g.lineTo(q[0], q[1]); first = false;
        }
        if (close) g.closePath(); return G;
      },
      fill(pts, col) { g.beginPath(); G.trace(pts); g.fillStyle = G.mono || col; g.fill(); return G; },            // G.mono: one flat colour for all of it (a silhouette, a cast shadow)
      fills(list, col, rule) { g.beginPath(); for (const p of list) G.trace(p); g.fillStyle = G.mono || col; rule ? g.fill(rule) : g.fill(); return G; },
      clip(pts, fn) { g.save(); g.beginPath(); G.trace(pts); g.clip(); fn(); g.restore(); return G; },
      clips(list, fn, rule) { g.save(); g.beginPath(); for (const p of list) G.trace(p); rule ? g.clip(rule) : g.clip(); fn(); g.restore(); return G; },
      // a cut line: it swells and tapers like a gouge or a brush. pts: smooth points; w: the widest; t0, t1: how much of each end tapers
      line(pts, w, col, o = {}) { return G.fill(stroke(pts, w, o), col); },
      // a block of colour with the paper showing along its lit edge: the cream print sits a hair up and to the left
      block(pts, col, o = {}) { const d = o.edge ?? 1.1; if (d) G.save().move(-d, -d * 0.8).fill(pts, o.paper || PAPER).restore(); return G.fill(pts, col); },
      // shadow inside a shape: everything on the far side of `edge`, its border cut into a comb of teeth pointing at the light
      shade(shape, edge, far, col, o = {}) { return G.clip(shape, () => G.fill(comb(edge, far, o), col)); },
      // gouge marks inside a shape: list of [x, y, length, angle, width]
      cuts(shape, list, col) { const go = () => G.fills(list.map((q) => gouge(...q)), col); return shape ? G.clip(shape, go) : (go(), G); },
    };
    return G;
  }
  const PAPER = '#fff3dc', INK = '#2c1638';

  // the outline of a tapered stroke along points
  function stroke(pts, w, o = {}) {
    const n = o.n || Math.max(8, Math.min(40, pts.length)), P = even(pts, n), t0 = o.t0 ?? 0.35, t1 = o.t1 ?? 0.45, e0 = o.e0 ?? 0.08, e1 = o.e1 ?? 0.04, A = [], B = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
      let k = 1; if (t0 && u < t0) k = Math.min(k, lerp(e0, 1, Math.sin(u / t0 * TAU / 4))); if (t1 && u > 1 - t1) k = Math.min(k, lerp(e1, 1, Math.sin((1 - u) / t1 * TAU / 4)));
      const h = w * k / 2; A.push([P[i][0] + nx * h, P[i][1] + ny * h]); B.push([P[i][0] - nx * h, P[i][1] - ny * h]);
    }
    return [...A, ...B.reverse()];
  }
  // one gouge mark: blunt where the tool went in, sharp where it came out
  function gouge(x, y, L, a = 0, w = L * 0.16) {
    const c = Math.cos(a), s = Math.sin(a), q = [[-0.5, 0], [-0.47, -0.36], [-0.34, -0.5], [0, -0.42], [0.3, -0.2], [0.5, 0], [0.3, 0.2], [0, 0.42], [-0.34, 0.5], [-0.47, 0.36]];
    return q.map(([u, v]) => { const X = u * L, Y = v * w; return [x + X * c - Y * s, y + X * s + Y * c]; });
  }
  // the edge of a shadow: `edge` is a smooth line; the teeth (length L, every `gap`) stick out on side `dir` (+1 = its left);
  // `far`: points that close the shape round the dark side
  function comb(edge, far, o = {}) {
    const L = o.L ?? 10, gap = o.gap ?? 5, dir = o.dir ?? 1, lean = o.lean ?? 0.5, seed = o.seed ?? 1, base = even(edge, 60), n = Math.max(3, Math.round(base.len / gap)), P = even(edge, n * 2), out = [];
    for (let i = 0; i <= n * 2; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n * 2, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / d, ty = (b[1] - a[1]) / d, nx = ty * dir, ny = -tx * dir;
      if (i % 2) { const r = L * (0.45 + 0.85 * hash(i * 131 + seed * 977)); out.push([P[i][0] + nx * r + tx * r * lean, P[i][1] + ny * r + ty * r * lean]); } else out.push(P[i]);
    }
    return [...out, ...far];
  }

  window.P = { TAU, clamp, lerp, mix2, sstep, mj, hash, h2, noise2, key, spl, blob, ell, rr, even, tube, bent, elbow, eye, Pen, stroke, gouge, comb, PAPER, INK };
})();
