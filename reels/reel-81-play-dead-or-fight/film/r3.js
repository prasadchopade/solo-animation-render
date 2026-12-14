// r3.js — a tiny 3D-to-flat-2D renderer for this reel. Bodies are built from spheres, ellipsoids and tapered capsules;
// each GROUP of primitives is projected, wrapped in its 2D convex hull and filled as one flat shape, so a group's outline
// is decided by how its primitives sit (a black bear's skull and snout in one group give a straight profile; a grizzly's
// in two give the dip of a dished face). Groups are painted far to near. Pure functions: nothing kept between frames.
(() => {
  const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    lerp: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  };
  // 3x3 rotations, row-major arrays of 9. Axes: x forward, y up, z to the subject's left.
  const M = {
    I: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    mul(a, b) {
      const r = new Array(9);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
      return r;
    },
    ap: (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]],
    // right-handed rotations about x, y, z
    rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
    ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
    rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
  };
  // A subject's frame: x forward (nose), y up, z its left. World: x screen-right, y up, z toward the viewer.
  // Subject yaw = M.ry (ry(-90°) turns a nose from screen-right to face the camera), pitch = M.rz (+ lifts the nose),
  // roll = M.rx.

  // unit-sphere sample directions (Fibonacci), cached per count
  const DIRS = {};
  function dirs(n) {
    if (DIRS[n]) return DIRS[n];
    const out = [], ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), th = i * ga;
      out.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }
    return (DIRS[n] = out);
  }
  // world-space surface points of an ellipsoid (centre c, radii r, rotation m)
  function ellPts(c, r, m = M.I, n = 96) {
    return dirs(n).map((d) => V.add(c, M.ap(m, [d[0] * r[0], d[1] * r[1], d[2] * r[2]])));
  }
  const sphPts = (c, r, n = 64) => dirs(n).map((d) => V.add(c, V.mul(d, r)));
  // a tapered capsule: both end spheres (the hull fills between them)
  const capPts = (a, ra, b, rb, n = 48) => sphPts(a, ra, n).concat(sphPts(b, rb, n));
  // a flat disc (an ear): centre c, normal nrm, up vector up, half-sizes w (across) and h (along up)
  function discPts(c, nrm, up, w, h, n = 28, shape = 0) {
    const N = V.norm(nrm), U0 = V.norm(V.sub(up, V.mul(N, V.dot(up, N)))), R = V.cross(U0, N), out = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, s = Math.sin(a), co = Math.cos(a);
      // shape > 0 sharpens the top into a point (tall pointed ear); the base stays round
      const hh = h * (s > 0 ? 1 + shape * Math.pow(s, 6) * 0.25 : 1), ww = w * (s > 0 ? 1 - shape * s * 0.35 : 1);
      out.push(V.add(c, V.add(V.mul(U0, s * hh), V.mul(R, co * ww))));
    }
    return out;
  }

  // camera: position p, rotation (yaw, pitch, roll) of the view, focal f (px), principal point (cx, cy).
  // Camera space: x right, y up, looking down -z. ortho: true → parallel projection with scale f (px per unit).
  function camera(o) {
    // orientation = ry(yaw) · rx(pitch) · rz(roll): yaw > 0 looks left, pitch > 0 looks up. World → camera is its inverse.
    const R = M.mul(M.rz(-(o.roll || 0)), M.mul(M.rx(-(o.pitch || 0)), M.ry(-(o.yaw || 0))));
    return { ...o, R, f: o.f || 1000, cx: o.cx ?? 540, cy: o.cy ?? 960, pos: o.pos || [0, 0, 0] };
  }
  function toCam(cam, p) {
    // world: x right, y up, z toward the viewer at yaw 0. Camera looks toward -z.
    return M.ap(cam.R, V.sub(p, cam.pos));
  }
  function proj(cam, p) {
    const q = toCam(cam, p);
    if (cam.ortho) return { x: cam.cx + q[0] * cam.f, y: cam.cy - q[1] * cam.f, z: q[2], k: cam.f };
    const d = -q[2];
    const dd = Math.max(d, 0.02);
    return { x: cam.cx + (q[0] * cam.f) / dd, y: cam.cy - (q[1] * cam.f) / dd, z: q[2], k: cam.f / dd, behind: d < 0.02 };
  }

  // 2D convex hull (monotone chain); points {x, y}
  function hull(P) {
    const p = P.slice().sort((a, b) => a.x - b.x || a.y - b.y);
    if (p.length < 3) return p;
    const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    up.pop(); lo.pop();
    return lo.concat(up);
  }
  // a closed smooth path through a polygon (quadratic curves between edge midpoints)
  function smoothPath(g, poly) {
    const n = poly.length;
    if (n < 3) return;
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    let m0 = mid(poly[n - 1], poly[0]);
    g.moveTo(m0.x, m0.y);
    for (let i = 0; i < n; i++) { const a = poly[i], m = mid(a, poly[(i + 1) % n]); g.quadraticCurveTo(a.x, a.y, m.x, m.y); }
    g.closePath();
  }
  function polyPath(g, poly) { g.moveTo(poly[0].x, poly[0].y); for (let i = 1; i < poly.length; i++) g.lineTo(poly[i].x, poly[i].y); g.closePath(); }

  // ------------------------------------------------------------------ drawables
  // item: { pts: [world points] | hulls: [[pts], [pts]] (several hulls painted as one), fill, depth?, grad?, stroke?, lw?, alpha?, draw?: fn(g, cam) }
  // depth: camera-space z of its anchor (more negative = farther). Painted far → near.
  function render(g, cam, items, o = {}) {
    const list = [];
    for (const it of items) {
      if (!it) continue;
      if (it.draw) { list.push({ it, z: it.z ?? (it.anchor ? toCam(cam, it.anchor)[2] : 0) }); continue; }
      const hs = (it.hulls || [it.pts]).map((pts) => hull(pts.map((p) => proj(cam, p))));
      const anchor = it.anchor || centroid(it.hulls ? it.hulls.flat() : it.pts);
      list.push({ it, hs, z: (it.zBias || 0) + toCam(cam, anchor)[2] });
    }
    list.sort((a, b) => a.z - b.z);
    for (const { it, hs } of list) {
      g.save();
      if (it.alpha != null) g.globalAlpha *= it.alpha;
      if (it.draw) { it.draw(g, cam); g.restore(); continue; }
      g.beginPath();
      for (const h of hs) (it.sharp ? polyPath : smoothPath)(g, h);
      if (it.grad) {
        const ys = hs.flat().map((q) => q.y), y0 = Math.min(...ys), y1 = Math.max(...ys);
        const gr = g.createLinearGradient(0, y0, 0, y1);
        it.grad.forEach(([k, c]) => gr.addColorStop(k, c));
        g.fillStyle = gr;
      } else g.fillStyle = it.fill;
      g.fill('nonzero');
      if (it.stroke) { g.strokeStyle = it.stroke; g.lineWidth = it.lw || 2; g.lineJoin = 'round'; g.stroke(); }
      if (window.__boxes && it.probe) {
        const m = g.getTransform(), P = hs.flat().map((q) => [m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]);
        window.__boxes.push([Math.min(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[0])), Math.max(...P.map((p) => p[1])), it.probe, g.globalAlpha]);
      }
      g.restore();
    }
    return list;
  }
  function centroid(pts) {
    let x = 0, y = 0, z = 0;
    for (const p of pts) { x += p[0]; y += p[1]; z += p[2]; }
    const n = pts.length || 1;
    return [x / n, y / n, z / n];
  }

  // two-bone IK in a plane: root a, target t (2D), lengths l1 l2, bend sign (+1 / -1). Returns the middle joint.
  function ik2(a, t, l1, l2, bend) {
    const dx = t[0] - a[0], dy = t[1] - a[1];
    let d = Math.hypot(dx, dy);
    const dmax = (l1 + l2) * 0.9995, dmin = Math.abs(l1 - l2) * 1.001 + 1e-6;
    const k = d > dmax ? dmax / d : d < dmin ? dmin / Math.max(d, 1e-6) : 1;
    const tx = a[0] + dx * k, ty = a[1] + dy * k;
    d = Math.hypot(tx - a[0], ty - a[1]);
    const ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
    const ang = Math.acos(Math.max(-1, Math.min(1, ca)));
    const base = Math.atan2(ty - a[1], tx - a[0]);
    const th = base + bend * ang;
    return { mid: [a[0] + Math.cos(th) * l1, a[1] + Math.sin(th) * l1], end: [tx, ty] };
  }

  // colour helpers
  function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgb(a) { return `rgb(${a.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')})`; }
  function mix(a, b, k) { const A = hex(a), B = hex(b); return rgb(A.map((v, i) => v + (B[i] - v) * k)); }
  function shade(c, k) { const A = hex(c); return rgb(A.map((v) => v * k)); }
  const toHex = (s) => { const m = s.match(/\d+/g).map(Number); return '#' + m.slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join(''); };

  // monotone cubic keys: [[t, v], ...] (t ascending) → value at t, flat outside. ease between keys: smootherstep
  function key(t, K, ease = 'smooth') {
    if (t <= K[0][0]) return K[0][1];
    if (t >= K[K.length - 1][0]) return K[K.length - 1][1];
    let i = 0;
    while (t > K[i + 1][0]) i++;
    const [t0, v0] = K[i], [t1, v1] = K[i + 1];
    let u = (t - t0) / (t1 - t0);
    const e = K[i + 1][2] || ease;
    if (e === 'smooth') u = u * u * u * (u * (u * 6 - 15) + 10);
    else if (e === 'in') u = u * u * u;
    else if (e === 'out') u = 1 - Math.pow(1 - u, 3);
    else if (e === 'inout') u = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    else if (e === 'snap') u = 1 - Math.pow(1 - u, 5);
    if (Array.isArray(v0)) return v0.map((a, j) => a + (v1[j] - a) * u);
    return v0 + (v1 - v0) * u;
  }

  window.R3 = { V, M, dirs, ellPts, sphPts, capPts, discPts, camera, toCam, proj, hull, smoothPath, polyPath, render, centroid, ik2, hex, rgb, mix, shade, toHex, key };
})();
