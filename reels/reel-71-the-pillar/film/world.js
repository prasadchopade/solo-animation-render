// world.js: the junction, its traffic and the motorbike, drawn flat from a real perspective camera, so every bearing in the
// film is honest. A pure function of (camera, world time): nothing is kept between frames (seek(t) contract).
//
// Metres: x east (screen right), y north (ahead), z up. Your eye waits at (0, 0, 1.2), facing north. Right-hand drive,
// traffic on the left. The main road comes in from your front-right and bends across your bonnet to run west. Its
// southbound lane (the one coming at you) lies on a straight line through your eye at bearing BRG, so anything coming
// down it holds one bearing until the bend: it never moves across your view, it only grows.
(() => {
  const D2R = Math.PI / 180;
  const BRG = 26.1;                                       // the bearing of the lane that points at you (behind your pillar)
  const U = [Math.sin(BRG * D2R), Math.cos(BRG * D2R)];   // up that lane, away from you
  const WNW = [-U[1], U[0]];                              // the lane's left side seen from you (towards the centre line)
  const S1 = 12;                                          // where the straight ends and the bend starts, along the lane
  const BEND = { cx: -3.5, cy: 15.25 };                   // the bend's centre (for the near lane: radius 10.05)
  const R_SB = 10.05, R_CL = 8.3, R_NB = 6.55, HALF = 3.5;
  const Y_SB = BEND.cy - R_SB, Y_NB = BEND.cy - R_NB;     // the west arm's two lanes: 5.2 (near, westbound), 8.7 (far, eastbound)
  const A_END = Math.atan2(S1 * U[1] - BEND.cy, S1 * U[0] - BEND.cx);   // ≈ -27°: where the bend meets the straight

  // ---------------------------------------------------------------- camera
  // c: {x, y, z, yaw (deg, + turns right), pitch (deg, + looks up), roll (deg), f, px, py}
  const LENS = { f: 760, px: 500, py: 720 };
  function cam(c) {
    const yaw = (c.yaw || 0) * D2R, pit = (c.pitch || 0) * D2R, rol = (c.roll || 0) * D2R;
    const sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pit), cp = Math.cos(pit), sr = Math.sin(rol), cr = Math.cos(rol);
    const f = c.f ?? LENS.f, px = c.px ?? LENS.px, py = c.py ?? LENS.py;
    const view = (x, y, z) => {
      const dx = x - c.x, dy = y - c.y, dz = z - c.z;
      const fw = dx * sy + dy * cy, rt = dx * cy - dy * sy;
      return [rt, dz * cp - fw * sp, fw * cp + dz * sp];
    };
    const screen = (v) => {
      const X = (f * v[0]) / v[2], Y = (-f * v[1]) / v[2];
      return [px + X * cr - Y * sr, py + X * sr + Y * cr, v[2]];
    };
    const P = (x, y, z) => { const v = view(x, y, z); return v[2] > 0.05 ? screen(v) : null; };
    return { c, f, px, py, view, screen, P, pos: [c.x, c.y, c.z] };
  }

  // a 3D polygon, clipped at the near plane, filled flat
  const NEAR = 0.12;
  function poly(g, K, pts, fill, o = {}) {
    const V = pts.map((p) => K.view(p[0], p[1], p[2]));
    const out = [];
    for (let i = 0; i < V.length; i++) {
      const a = V[i], b = V[(i + 1) % V.length], ai = a[2] >= NEAR, bi = b[2] >= NEAR;
      if (ai) out.push(a);
      if (ai !== bi) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
    }
    if (out.length < 3) return null;
    g.beginPath();
    out.forEach((v, i) => { const s = K.screen(v); i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); });
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.lw || 2; g.stroke(); }
    return out;
  }

  // ---------------------------------------------------------------- colour and light
  const LIGHT = norm3([-0.42, -0.55, 0.72]);              // towards the sun: high, behind you and to the left
  function norm3(v) { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgb(r, g, b) { return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`; }
  function mix(h1, h2, t) { const a = hexRgb(h1), b = hexRgb(h2); return rgb(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); }
  // one light: lit faces keep their colour, faces turned away drop to 72 % (no gradients anywhere)
  function shade(hex, n) {
    const k = 0.72 + 0.28 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    const a = hexRgb(hex); return rgb(a[0] * k, a[1] * k, a[2] * k);
  }
  // distance haze: far things lean to the horizon colour
  const HAZE = '#e9dcc6';
  function haze(hex, d) { const t = Math.min(0.55, Math.max(0, (d - 40) / 420)); return mix(hex, HAZE, t); }

  // ---------------------------------------------------------------- the roads
  // the main road's centre line as a dense polyline, west end → bend → up the eastern arm
  const CL = [];
  for (let x = -420; x <= BEND.cx; x += 6) CL.push([x, BEND.cy - R_CL]);
  for (let a = -90; a <= A_END / D2R + 0.001; a += 4) CL.push([BEND.cx + R_CL * Math.cos(a * D2R), BEND.cy + R_CL * Math.sin(a * D2R)]);
  { const a = A_END; CL.push([BEND.cx + R_CL * Math.cos(a), BEND.cy + R_CL * Math.sin(a)]); }
  { const p0 = CL[CL.length - 1]; for (let s = 6; s <= 700; s += s < 60 ? 6 : 25) CL.push([p0[0] + U[0] * s, p0[1] + U[1] * s]); }
  function edges(line, off) {
    return line.map((p, i) => {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [p[0] + (-dy / l) * off, p[1] + (dx / l) * off];     // + off = to the line's left (north, then west-north-west)
    });
  }
  const ROAD_L = edges(CL, HALF), ROAD_R = edges(CL, -HALF);
  const KERB_L = edges(CL, HALF + 0.25), KERB_R = edges(CL, -HALF - 0.25);
  const WALK_L = edges(CL, HALF + 2.6), WALK_R = edges(CL, -HALF - 2.4);

  function strip(g, K, A, B, fill, zA = 0, zB = 0) {
    for (let i = 0; i < A.length - 1; i++) {
      poly(g, K, [[A[i][0], A[i][1], zA], [A[i + 1][0], A[i + 1][1], zA], [B[i + 1][0], B[i + 1][1], zB], [B[i][0], B[i][1], zB]], fill);
    }
  }
  // dashes along a line (centre line, give-way)
  function dashes(g, K, line, len, gap, w, col, from = 0, to = 1e9) {
    let acc = 0;
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i], b = line[i + 1], seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ux = (b[0] - a[0]) / seg, uy = (b[1] - a[1]) / seg, nx = -uy * w / 2, ny = ux * w / 2;
      for (let s = 0; s < seg; s += 0.25) {
        const ph = (acc + s) % (len + gap);
        if (ph < len && acc + s > from && acc + s < to) {
          const s2 = Math.min(seg, s + Math.min(0.25, len - ph));
          const p = [a[0] + ux * s, a[1] + uy * s], q = [a[0] + ux * s2, a[1] + uy * s2];
          poly(g, K, [[p[0] + nx, p[1] + ny, 0.01], [q[0] + nx, q[1] + ny, 0.01], [q[0] - nx, q[1] - ny, 0.01], [p[0] - nx, p[1] - ny, 0.01]], col);
        }
      }
      acc += seg;
    }
  }

  // ---------------------------------------------------------------- vehicle paths (arc length → position, heading)
  function pathOf(pts) {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return {
      pts, L, len: L[L.length - 1],
      at(s) {
        s = Math.max(0, Math.min(L[L.length - 1] - 1e-6, s));
        let lo = 0, hi = L.length - 1;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; }
        const t = (s - L[lo]) / (L[hi] - L[lo]), a = pts[lo], b = pts[hi];
        return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, hd: Math.atan2(b[0] - a[0], b[1] - a[1]) };   // hd: heading, rad from north
      },
    };
  }
  // southbound: down the eastern arm (the lane through your eye), round the bend, west along the near lane
  const SB = (() => {
    const p = [];
    for (let s = 650; s > S1; s -= s > 60 ? 25 : 2) p.push([U[0] * s, U[1] * s]);
    p.push([U[0] * S1, U[1] * S1]);
    for (let a = A_END / D2R; a >= -90; a -= 2) p.push([BEND.cx + R_SB * Math.cos(a * D2R), BEND.cy + R_SB * Math.sin(a * D2R)]);
    for (let x = BEND.cx - 2; x >= -420; x -= 4) p.push([x, Y_SB]);
    return pathOf(p);
  })();
  // northbound: east along the far lane, round the bend, away up the eastern arm
  const NB = (() => {
    const p = [];
    for (let x = -420; x <= BEND.cx; x += 4) p.push([x, Y_NB]);
    for (let a = -90; a <= A_END / D2R; a += 2) p.push([BEND.cx + R_NB * Math.cos(a * D2R), BEND.cy + R_NB * Math.sin(a * D2R)]);
    const e = [BEND.cx + R_NB * Math.cos(A_END), BEND.cy + R_NB * Math.sin(A_END)];
    for (let s = 0; s <= 650; s += s < 60 ? 2 : 25) p.push([e[0] + U[0] * s, e[1] + U[1] * s]);
    return pathOf(p);
  })();
  // from the left: east along the far lane, a wide left turn, away up the road straight ahead (its left lane, x = -1.75)
  const NA = (() => {
    const p = [], R = 7, cx = -1.75 - R, cy = Y_NB + R;
    for (let x = -420; x <= cx; x += 4) p.push([x, Y_NB]);
    for (let a = -90; a <= 0; a += 3) p.push([cx + R * Math.cos(a * D2R), cy + R * Math.sin(a * D2R)]);
    for (let y = cy + 2; y <= 700; y += y < 60 ? 2 : 25) p.push([-1.75, y]);
    return pathOf(p);
  })();
  const S_BEND_SB = (() => { let s = 0; for (let i = 1; i < SB.pts.length; i++) { if (Math.hypot(SB.pts[i][0] - U[0] * S1, SB.pts[i][1] - U[1] * S1) < 1e-6) return SB.L[i]; } return 0; })();

  // ---------------------------------------------------------------- boxes (vehicles, buildings)
  // a box in a vehicle's frame: o = {x, y, z0, hd (rad), cx, cy (local centre: right, forward), w, l, h, col, colTop, faces: {front, back, left, right, top}}
  function boxFaces(o) {
    const s = Math.sin(o.hd), c = Math.cos(o.hd);
    const P = (lx, ly, lz) => [o.x + lx * c + ly * s, o.y - lx * s + ly * c, o.z0 + lz];
    const x0 = o.cx - o.w / 2, x1 = o.cx + o.w / 2, y0 = o.cy - o.l / 2, y1 = o.cy + o.l / 2, z0 = 0, z1 = o.h;
    const fw = [s, c, 0], rt = [c, -s, 0];
    return [
      { k: 'front', n: fw, p: [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)] },
      { k: 'back', n: [-fw[0], -fw[1], 0], p: [P(x1, y0, z0), P(x0, y0, z0), P(x0, y0, z1), P(x1, y0, z1)] },
      { k: 'right', n: rt, p: [P(x1, y1, z0), P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1)] },
      { k: 'left', n: [-rt[0], -rt[1], 0], p: [P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1)] },
      { k: 'top', n: [0, 0, 1], p: [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)] },
    ];
  }
  const centroid = (p) => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length, a[2] + q[2] / p.length], [0, 0, 0]);
  const facing = (K, f) => { const m = centroid(f.p); return (K.pos[0] - m[0]) * f.n[0] + (K.pos[1] - m[1]) * f.n[1] + (K.pos[2] - m[2]) * f.n[2] > 0; };

  // a list of drawable faces from several parts, sorted far → near, then painted
  function paintFaces(g, K, faces) {
    const vis = faces.filter((f) => f.always || facing(K, f)).map((f) => { const m = centroid(f.p); return { f, d: Math.hypot(m[0] - K.pos[0], m[1] - K.pos[1], m[2] - K.pos[2]) + (f.bias || 0) }; });
    vis.sort((a, b) => b.d - a.d);
    for (const { f, d } of vis) {
      const col = f.flat ? f.col : shade(f.col, f.n);
      const pts = poly(g, K, f.p, f.hz === false ? col : hazeRgb(col, d));
      if (pts && f.deco) f.deco(g, K, f, d);
    }
  }
  function hazeRgb(rgbStr, d) {
    const m = rgbStr[0] === '#' ? hexRgb(rgbStr) : rgbStr.match(/\d+/g).map(Number), h = hexRgb(HAZE), t = Math.min(0.55, Math.max(0, (d - 40) / 420));
    return rgb(m[0] + (h[0] - m[0]) * t, m[1] + (h[1] - m[1]) * t, m[2] + (h[2] - m[2]) * t);
  }

  // a car: a side profile extruded across its width (body, then the glass greenhouse), wheels on both sides, lights;
  // the driver sits on the right (right-hand drive)
  const PROF = [[-2.02, 0.3], [2.02, 0.3], [2.08, 0.6], [1.96, 0.8], [0.98, 0.9], [-1.5, 0.92], [-1.98, 0.84], [-2.08, 0.56]];
  const GH = [[0.98, 0.9], [0.3, 1.38], [-0.95, 1.42], [-1.5, 0.92]];
  function extrude(v, prof, w, z0, cols) {
    const s = Math.sin(v.hd), c = Math.cos(v.hd), F = [];
    const P = (lx, ly, lz) => [v.x + lx * c + ly * s, v.y - lx * s + ly * c, z0 + lz];
    const n = prof.length;
    for (let i = 0; i < n; i++) {
      const a = prof[i], b = prof[(i + 1) % n];
      const ny = b[1] - a[1], nz = -(b[0] - a[0]), l = Math.hypot(ny, nz) || 1;      // outward normal in the profile plane
      const nl = [0, ny / l, nz / l];
      F.push({ k: 'e' + i, n: [nl[1] * s, nl[1] * c, nl[2]], p: [P(-w / 2, a[0], a[1]), P(w / 2, a[0], a[1]), P(w / 2, b[0], b[1]), P(-w / 2, b[0], b[1])], col: cols(i) });
    }
    const rt = [c, -s, 0];
    F.push({ k: 'capR', n: rt, p: prof.map(([y, z]) => P(w / 2, y, z)), col: cols('cap') });
    F.push({ k: 'capL', n: [-rt[0], -rt[1], 0], p: prof.map(([y, z]) => P(-w / 2, y, z)).reverse(), col: cols('cap') });
    return F;
  }
  function carFaces(v) {
    const F = [], Wd = 1.72, glass = '#5b6e80';
    F.push(...extrude(v, PROF, Wd, 0, () => v.col));
    // the greenhouse: glass on the sides and the two screens, the roof in the body colour
    for (const f of extrude(v, GH, Wd - 0.18, 0, (i) => (i === 1 ? v.col : 'glass'))) {
      if (f.col === 'glass') F.push({ ...f, col: glass, flat: true, deco: (f.k === 'capR' || f.k === 'capL') ? (g, K, face) => heads(g, K, v, face) : null });
      else F.push(f);
    }
    // wheels: a tyre and a hub on each side, as flat discs
    const s = Math.sin(v.hd), c = Math.cos(v.hd);
    for (const sd of [-1, 1]) for (const wy of [1.28, -1.28]) {
      const n = [sd * c, -sd * s, 0];
      const disc = (r, z0) => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; const ly = wy + Math.cos(a) * r, lz = 0.31 + Math.sin(a) * r; return [v.x + (sd * (Wd / 2 + z0)) * c + ly * s, v.y - (sd * (Wd / 2 + z0)) * s + ly * c, lz]; });
      F.push({ k: 'tyre', n, p: disc(0.31, 0.01), col: '#1d1f22', flat: true, bias: -0.02 });
      F.push({ k: 'hub', n, p: disc(0.16, 0.02), col: '#9da3aa', flat: true, bias: -0.03 });
    }
    // lights on the bumpers
    for (const [ly, col] of [[2.075, '#f4efd8'], [-2.085, '#b8322a']]) for (const sd of [-1, 1]) {
      const lx0 = sd * (Wd / 2 - 0.36), lx1 = sd * (Wd / 2 - 0.12);
      const P = (lx, lz) => [v.x + lx * c + ly * s, v.y - lx * s + ly * c, lz];
      F.push({ k: ly > 0 ? 'hl' : 'tl', n: ly > 0 ? [s, c, 0] : [-s, -c, 0], p: [P(lx0, 0.62), P(lx1, 0.62), P(lx1, 0.72), P(lx0, 0.72)], col, flat: true, bias: -0.05 });
    }
    return F;
  }
  // the driver's head (right-hand side) and a passenger, seen through the side glass
  function heads(g, K, v, face) {
    const s = Math.sin(v.hd), c = Math.cos(v.hd);
    const seats = [[0.38, -0.35]].concat(v.pass ? [[-0.38, -0.35]] : []);
    g.save(); g.clip();
    for (const [lx, ly] of seats) {
      const P = K.P(v.x + lx * c + ly * s, v.y - lx * s + ly * c, 1.18);
      if (!P) continue;
      const r = (0.105 * K.f) / P[2];
      g.fillStyle = 'rgba(20,26,34,0.7)'; g.beginPath(); g.ellipse(P[0], P[1], r, r * 1.15, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(P[0], P[1] + r * 2.3, r * 1.8, r * 1.3, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  // the bus: long cream body, a blue band, a window band, the driver at the front right
  function busFaces(v) {
    const F = [], base = { x: v.x, y: v.y, hd: v.hd };
    for (const f of boxFaces({ ...base, z0: 0.35, cx: 0, cy: 0, w: 2.5, l: 11, h: 2.75 })) {
      F.push({ ...f, col: f.k === 'top' ? '#d9d4c6' : '#ebe5d3', deco: (f.k === 'left' || f.k === 'right' || f.k === 'front' || f.k === 'back') ? (g, K, face) => busDeco(g, K, v, face) : null });
    }
    for (const [lx, ly] of [[-1.1, 3.6], [1.1, 3.6], [-1.1, -3.4], [1.1, -3.4]]) {
      for (const f of boxFaces({ ...base, z0: 0.02, cx: lx, cy: ly, w: 0.3, l: 0.9, h: 0.9 })) if (f.k !== 'top') F.push({ ...f, col: '#1d1f22', flat: true, bias: 0.05 });
    }
    return F;
  }
  function busDeco(g, K, v, face) {
    // a band of windows and a blue stripe, drawn as sub-quads of the face
    const p = face.p, lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const sub = (u0, u1, v0, v1, col) => {
      const a = lerp3(lerp3(p[0], p[1], u0), lerp3(p[3], p[2], u0), v0), b = lerp3(lerp3(p[0], p[1], u1), lerp3(p[3], p[2], u1), v0);
      const c2 = lerp3(lerp3(p[0], p[1], u1), lerp3(p[3], p[2], u1), v1), d = lerp3(lerp3(p[0], p[1], u0), lerp3(p[3], p[2], u0), v1);
      poly(g, K, [a, b, c2, d], col);
    };
    sub(0, 1, 0.18, 0.3, shade('#3b5b8a', face.n));
    sub(0.04, 0.96, 0.48, 0.86, '#2e3b48');
  }

  // ---------------------------------------------------------------- the motorbike and its rider (flat sprites)
  const BIKE = { tank: '#c0392b', tankD: '#9a2e22', black: '#1b1c1f', grey: '#8f959c', jacket: '#2c3e66', jacketD: '#233253', jeans: '#3d4757',
    helmet: '#f0efe9', helmetD: '#d2d0c8', visor: '#1f2c38', box: '#4f6d74', boxD: '#3f5960', glove: '#1d1e21', boot: '#2a2421' };
  // facing you. k: px per metre; o.yaw (rad, small): a three-quarter turn; o.pitch: nose down (+); o.glow
  function bikeFront(g, X0, Y0, k, o = {}) {
    const yw = o.yaw || 0, cy = Math.cos(yw), sy = Math.sin(yw), pit = o.pitch || 0;
    // each part sits at a depth (metres towards you): a turn shifts near and far parts apart
    const S = (x, z, d = 0) => [X0 + (x * cy + d * sy) * k, Y0 - (z + d * pit * 0.6) * k];
    const R = (x0, z0, x1, z1, d, col, r = 0) => { const a = S(x0, z1, d), b = S(x1, z0, d); g.fillStyle = col; rr(g, a[0], a[1], b[0] - a[0], b[1] - a[1], r * k); g.fill(); };
    const L = (pts, d, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, z], i) => { const p = S(x, z, d); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fill(); };
    const Lw = (x0, z0, x1, z1, d, w, col) => { const a = S(x0, z0, d), b = S(x1, z1, d); g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
    const O = (x, z, rx, rz, d, col) => { const p = S(x, z, d); g.fillStyle = col; g.beginPath(); g.ellipse(p[0], p[1], Math.max(0.5, rx * k * cy), Math.max(0.5, rz * k), 0, 0, Math.PI * 2); g.fill(); };
    R(-0.25, 1.16, 0.25, 1.64, -0.62, BIKE.box, 0.04);                       // the delivery box, behind him
    R(-0.25, 1.16, 0.25, 1.24, -0.62, BIKE.boxD, 0.02);
    // legs: knees out beside the tank, boots on the pegs
    L([[-0.27, 0.86], [-0.13, 0.9], [-0.15, 0.5], [-0.27, 0.52]], 0.15, BIKE.jeans);
    L([[0.27, 0.86], [0.13, 0.9], [0.15, 0.5], [0.27, 0.52]], 0.15, BIKE.jeans);
    R(-0.29, 0.28, -0.16, 0.52, 0.18, BIKE.boot, 0.04); R(0.16, 0.28, 0.29, 0.52, 0.18, BIKE.boot, 0.04);
    R(-0.17, 0.74, 0.17, 0.98, 0.25, BIKE.tank, 0.08);                       // the tank
    R(-0.07, 0.0, 0.07, 0.62, 0.66, BIKE.black, 0.05);                       // the front tyre, end on
    L([[-0.1, 0.56], [0.1, 0.56], [0.09, 0.68], [-0.09, 0.68]], 0.68, BIKE.tank);   // mudguard
    Lw(-0.1, 0.34, -0.12, 0.84, 0.6, 0.035, BIKE.grey); Lw(0.1, 0.34, 0.12, 0.84, 0.6, 0.035, BIKE.grey);   // forks
    // torso and arms to the grips
    L([[-0.24, 1.44], [0.24, 1.44], [0.2, 0.98], [-0.2, 0.98]], 0.0, BIKE.jacket);
    L([[-0.2, 1.06], [0.2, 1.06], [0.2, 0.98], [-0.2, 0.98]], 0.0, BIKE.jacketD);
    Lw(-0.22, 1.38, -0.33, 1.05, 0.2, 0.1, BIKE.jacket); Lw(0.22, 1.38, 0.33, 1.05, 0.2, 0.1, BIKE.jacket);
    Lw(-0.37, 1.02, 0.37, 1.02, 0.42, 0.035, BIKE.black);                    // the handlebar
    O(-0.34, 1.03, 0.05, 0.045, 0.42, BIKE.glove); O(0.34, 1.03, 0.05, 0.045, 0.42, BIKE.glove);
    // mirrors on stalks
    Lw(-0.3, 1.04, -0.38, 1.27, 0.45, 0.02, BIKE.black); Lw(0.3, 1.04, 0.38, 1.27, 0.45, 0.02, BIKE.black);
    O(-0.4, 1.31, 0.075, 0.05, 0.45, BIKE.black); O(0.4, 1.31, 0.075, 0.05, 0.45, BIKE.black);
    O(-0.4, 1.31, 0.058, 0.035, 0.46, '#6f869a'); O(0.4, 1.31, 0.058, 0.035, 0.46, '#6f869a');
    // the headlight: housing, lamp, indicators
    O(0, 0.88, 0.12, 0.12, 0.62, BIKE.black);
    O(-0.17, 0.86, 0.025, 0.02, 0.6, '#f0a23a'); O(0.17, 0.86, 0.025, 0.02, 0.6, '#f0a23a');
    // the helmet: shell, chin, visor
    O(0, 1.62, 0.145, 0.16, 0.05, BIKE.helmet);
    O(0.03, 1.6, 0.12, 0.14, 0.05, BIKE.helmetD);
    O(0, 1.63, 0.135, 0.15, 0.06, BIKE.helmet);
    { const a = S(-0.1, 1.68, 0.12), b = S(0.1, 1.58, 0.12); g.fillStyle = BIKE.visor; rr(g, a[0], a[1], b[0] - a[0], b[1] - a[1], 0.04 * k); g.fill(); }
    const lamp = S(0, 0.88, 0.7);
    return { lamp, r: 0.085 * k };
  }
  // side on, facing dir (1: screen left, -1: screen right). Wheels, engine, tank, seat, box; he leans into the bars
  function bikeSide(g, X0, Y0, k, o = {}) {
    const dir = o.dir || 1, S = (y, z) => [X0 - dir * y * k, Y0 - z * k];
    const L = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([y, z], i) => { const p = S(y, z); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fill(); };
    const Lw = (y0, z0, y1, z1, w, col) => { const a = S(y0, z0), b = S(y1, z1); g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
    const O = (y, z, r, col) => { const p = S(y, z); g.fillStyle = col; g.beginPath(); g.arc(p[0], p[1], Math.max(0.5, r * k), 0, Math.PI * 2); g.fill(); };
    L([[-0.95, 0.86], [-0.47, 0.86], [-0.47, 1.3], [-0.95, 1.3]], BIKE.box);
    for (const y of [-0.66, 0.68]) { O(y, 0.31, 0.31, BIKE.black); O(y, 0.31, 0.19, BIKE.grey); O(y, 0.31, 0.07, BIKE.black); }
    L([[-0.2, 0.3], [0.32, 0.3], [0.36, 0.56], [-0.18, 0.6]], '#6c7178');                 // engine
    Lw(0.05, 0.28, -0.88, 0.42, 0.07, '#c9ccd0');                                        // exhaust
    Lw(0.68, 0.31, 0.5, 0.98, 0.05, BIKE.grey);                                          // fork
    L([[0.46, 0.78], [0.1, 0.98], [-0.24, 0.92], [-0.26, 0.74], [0.4, 0.7]], BIKE.tank);  // tank
    L([[-0.24, 0.84], [-0.78, 0.84], [-0.8, 0.92], [-0.24, 0.93]], BIKE.black);           // seat
    L([[-0.78, 0.82], [-1.02, 0.76], [-1.0, 0.82], [-0.78, 0.9]], BIKE.tankD);            // tail
    O(0.6, 0.86, 0.09, BIKE.black);                                                       // headlight housing
    // him: thigh, shin, boot, torso leaning in, arm to the bar, helmet with the visor forward
    Lw(-0.25, 0.95, 0.22, 0.8, 0.16, BIKE.jeans); Lw(0.22, 0.8, 0.12, 0.42, 0.13, BIKE.jeans);
    L([[0.04, 0.46], [0.26, 0.42], [0.26, 0.34], [0.02, 0.36]], BIKE.boot);
    L([[-0.36, 0.96], [-0.08, 0.96], [0.14, 1.42], [-0.16, 1.48]], BIKE.jacket);
    Lw(0.06, 1.38, 0.26, 1.14, 0.1, BIKE.jacket); Lw(0.26, 1.14, 0.44, 1.02, 0.09, BIKE.jacket);
    O(0.46, 1.02, 0.05, BIKE.glove);
    Lw(0.42, 1.02, 0.52, 1.0, 0.03, BIKE.black);
    O(0.02, 1.62, 0.155, BIKE.helmet);
    L([[0.08, 1.67], [0.17, 1.66], [0.17, 1.56], [0.08, 1.55]], BIKE.visor);
    return { lamp: S(0.66, 0.86), r: 0.06 * k };
  }
  // the headlight (always on) and its glow
  function lampGlow(g, P, r, toward, glow = 1, far = false) {
    if (toward < 0.05) return;
    if (far) {
      const rp = Math.max(4.2, r);
      g.fillStyle = `rgba(255,236,170,${0.35 * toward})`; g.beginPath(); g.arc(P[0], P[1], rp * 1.6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(P[0], P[1], rp, 0, Math.PI * 2); g.fill();
      return;
    }
    r = Math.max(5.5, r);                                           // always on: far off it's a bright round dot, not a speck
    const R = Math.max(26, r * 3.4 + 11) * glow;
    const gr = g.createRadialGradient(P[0], P[1], 0, P[0], P[1], R);
    gr.addColorStop(0, `rgba(255,248,214,${toward})`); gr.addColorStop(0.22, `rgba(255,226,140,${0.85 * toward})`);
    gr.addColorStop(0.5, `rgba(255,214,120,${0.36 * toward})`); gr.addColorStop(1, 'rgba(255,210,120,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(P[0], P[1], R, 0, Math.PI * 2); g.fill();
    // a daylight glint: a short horizontal streak and a shorter vertical one (the clue that pokes past your pillar)
    const L = R * 1.35 * toward;
    const sg = g.createLinearGradient(P[0] - L, 0, P[0] + L, 0);
    sg.addColorStop(0, 'rgba(255,250,230,0)'); sg.addColorStop(0.22, `rgba(255,250,232,${0.55 * toward})`); sg.addColorStop(0.5, `rgba(255,250,232,${0.98 * toward})`);
    sg.addColorStop(0.78, `rgba(255,250,232,${0.55 * toward})`); sg.addColorStop(1, 'rgba(255,250,230,0)');
    g.fillStyle = sg; g.fillRect(P[0] - L, P[1] - 1.6, 2 * L, 3.2);
    const vg = g.createLinearGradient(0, P[1] - L * 0.45, 0, P[1] + L * 0.45);
    vg.addColorStop(0, 'rgba(255,250,230,0)'); vg.addColorStop(0.5, `rgba(255,250,232,${0.8 * toward})`); vg.addColorStop(1, 'rgba(255,250,230,0)');
    g.fillStyle = vg; g.fillRect(P[0] - 1, P[1] - L * 0.45, 2, L * 0.9);
    g.fillStyle = '#fffbea'; g.beginPath(); g.arc(P[0], P[1], r, 0, Math.PI * 2); g.fill();
  }
  // far away he's drawn a little bigger than life (one more readable shape), true size from 12 m in
  function boostAt(d) { return 1 + 2.4 * Math.min(1, Math.max(0, (d - 12) / 110)); }
  // b: {x, y, hd, pitch}. The sprite follows the angle you see him from: front, three-quarter, side
  function drawBike(g, K, b, o = {}) {
    const P0 = K.P(b.x, b.y, 0); if (!P0) return null;
    const d = Math.hypot(b.x - K.pos[0], b.y - K.pos[1]);
    const bm = o.noBoost ? 1 : (o.boostMix || 0);
    const k = (K.f / P0[2]) * (boostAt(d) * (1 - bm) + bm);
    // his heading against the line from him to you: 0 = coming straight at you
    const tox = K.pos[0] - b.x, toy = K.pos[1] - b.y, hx = Math.sin(b.hd), hy = Math.cos(b.hd);
    const cosA = (tox * hx + toy * hy) / (Math.hypot(tox, toy) || 1);
    const view = K.view(b.x + hx, b.y + hy, 0), v0 = K.view(b.x, b.y, 0);
    const side = Math.sign(view[0] / view[2] - v0[0] / v0[2]) || 1;      // which way he moves across the screen
    const ang = Math.acos(Math.max(-1, Math.min(1, cosA)));             // 0 = head on, π/2 = side on
    g.save();
    g.fillStyle = 'rgba(40,36,30,0.22)'; g.beginPath(); g.ellipse(P0[0], P0[1], 0.5 * k, 0.1 * k, 0, 0, Math.PI * 2); g.fill();
    let lamp = null;
    const mixA = Math.max(0, Math.min(1, (ang - 0.68) / 0.08));
    if (mixA < 1) { g.globalAlpha = 1 - mixA; lamp = bikeFront(g, P0[0], P0[1], k, { yaw: -side * Math.min(ang, 0.7) * 0.9, pitch: b.pitch || 0 }); }
    if (mixA > 0) { g.globalAlpha = mixA; const sl = bikeSide(g, P0[0], P0[1], k, { dir: side < 0 ? 1 : -1 }); if (!lamp) lamp = sl; }
    g.globalAlpha = 1;
    lampGlow(g, lamp.lamp, lamp.r, Math.max(0, cosA), o.glow ?? 1, d > 22);
    g.restore();
    return { P0, k, d, lamp: lamp.lamp };
  }
  const rr = (g, x, y, w, h, r) => { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };


  // ---------------------------------------------------------------- the town
  const BLD = [
    // across the west arm, facing you (south): x0, x1, depth y, height, colour, shutters
    { x0: -70, x1: -46, y: 13, h: 7.5, col: '#e3cfae' }, { x0: -46, x1: -30, y: 13, h: 9.5, col: '#d9d3e6' },
    { x0: -30, x1: -19, y: 13, h: 6.8, col: '#e8c6b6' }, { x0: -19, x1: -9.5, y: 13, h: 8.2, col: '#f0e6c8' },
    // up the road straight ahead (the north arm): its west side, and the wedge between it and the eastern arm
    { nx0: -16, nx1: -5.2, ny0: 13, ny1: 27, h: 8, col: '#cfdde6' }, { nx0: -15, nx1: -5.2, ny0: 36, ny1: 52, h: 11, col: '#ead7bd' },
    { nx0: -15, nx1: -5.2, ny0: 54, ny1: 90, h: 9, col: '#e1cfe0' }, { nx0: -15, nx1: -5.2, ny0: 92, ny1: 160, h: 13, col: '#d9e2e6' },
    { nx0: 5.3, nx1: 10.5, ny0: 30, ny1: 46, h: 9.5, col: '#efdcc0' }, { nx0: 5.3, nx1: 14, ny0: 48, ny1: 80, h: 12, col: '#e6c9bb' },
    { nx0: 5.3, nx1: 20, ny0: 82, ny1: 150, h: 10, col: '#d4dbe6' },
    // along the eastern arm's west side, receding (placed along the lane line)
    { s0: 22, s1: 34, off: 9.5, h: 8.5, col: '#e6d6bf' }, { s0: 36, s1: 52, off: 9.5, h: 11, col: '#e9c9b9' },
    { s0: 54, s1: 80, off: 9.5, h: 7.5, col: '#d6d0e4' }, { s0: 82, s1: 120, off: 9.5, h: 13, col: '#efe4c9' },
    { s0: 122, s1: 170, off: 9.5, h: 9, col: '#cddde2' }, { s0: 175, s1: 240, off: 9.5, h: 15, col: '#e4d3b6' },
    // and its east side
    { s0: 300, s1: 322, off: -26, w: 60, h: 24, col: '#3f4a55', end: true },
    { s0: 16, s1: 40, off: -5.5, h: 3.2, col: '#bfb3a0', wall: true }, { s0: 42, s1: 70, off: -6, h: 9, col: '#e8cdb8' },
    { s0: 72, s1: 110, off: -6, h: 12, col: '#d7dbe8' }, { s0: 112, s1: 180, off: -6, h: 10, col: '#ece0c4' },
  ];
  function buildingFaces(b) {
    if (b.nx0 != null) {
      return boxFaces({ x: (b.nx0 + b.nx1) / 2, y: (b.ny0 + b.ny1) / 2, hd: 0, z0: 0, cx: 0, cy: 0, w: b.nx1 - b.nx0, l: b.ny1 - b.ny0, h: b.h })
        .map((f) => ({ ...f, col: f.k === 'top' ? '#b9ad99' : b.col, deco: (f.k === 'left' || f.k === 'right' || f.k === 'back') ? (g, K, face, d) => facade(g, K, face, b, d) : null }));
    }
    if (b.x0 != null) {
      return boxFaces({ x: (b.x0 + b.x1) / 2, y: b.y + 6, hd: 0, z0: 0, cx: 0, cy: 0, w: b.x1 - b.x0, l: 12, h: b.h })
        .map((f) => ({ ...f, col: f.k === 'top' ? '#b9ad99' : b.col, deco: f.k === 'back' ? (g, K, face, d) => facade(g, K, face, b, d) : null }));
    }
    // along the lane line: centre at s, offset sideways (+ = towards the west-north-west)
    if (b.end) {                                                   // across the road's far end, facing down it
      const sm = (b.s0 + b.s1) / 2;
      return boxFaces({ x: U[0] * sm, y: U[1] * sm, hd: BRG * D2R, z0: 0, cx: 0, cy: 0, w: b.w, l: b.s1 - b.s0, h: b.h })
        .map((f) => ({ ...f, col: f.k === 'top' ? '#8d8f8f' : b.col, hz: false, deco: f.k === 'back' ? (g, K, face, d) => facade(g, K, face, b, 30) : null }));
    }
    const sm = (b.s0 + b.s1) / 2, cx = U[0] * sm + WNW[0] * (b.off + Math.sign(b.off) * 6), cy = U[1] * sm + WNW[1] * (b.off + Math.sign(b.off) * 6);
    return boxFaces({ x: cx, y: cy, hd: BRG * D2R, z0: 0, cx: 0, cy: 0, w: 12, l: b.s1 - b.s0, h: b.h })
      .map((f) => ({ ...f, col: f.k === 'top' ? '#b9ad99' : b.col, deco: !b.wall && (f.k === 'left' || f.k === 'right') ? (g, K, face, d) => facade(g, K, face, b, d) : null }));
  }
  // windows and a shop shutter on a facade, as sub-quads (flat, no outlines)
  function facade(g, K, face, b, d) {
    const p = face.p, L3 = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t];
    const Q = (u0, u1, v0, v1) => [L3(L3(p[0], p[1], u0), L3(p[3], p[2], u0), v0), L3(L3(p[0], p[1], u1), L3(p[3], p[2], u1), v0),
      L3(L3(p[0], p[1], u1), L3(p[3], p[2], u1), v1), L3(L3(p[0], p[1], u0), L3(p[3], p[2], u0), v1)];
    const wlen = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), h = b.h;
    const n = Math.max(1, Math.round(wlen / 3.4)), glass = hazeRgb(shade('#56677a', face.n), d), shut = hazeRgb(shade('#8e8a83', face.n), d);
    for (let i = 0; i < n; i++) {
      const u0 = (i + 0.25) / n, u1 = (i + 0.75) / n;
      poly(g, K, Q(u0, u1, 0.03, Math.min(0.42, 2.7 / h)), shut);                          // ground floor: shutters
      for (let fl = 1; fl * 3.1 + 2.0 < h; fl++) poly(g, K, Q(u0, u1, (fl * 3.1 + 0.9) / h, (fl * 3.1 + 2.3) / h), glass);
    }
  }
  // the corner tea stall (inside the bend): a counter, a striped awning, a kettle; the season's thief may stand at it
  const STALL = { x: -5.6, y: 31.0 };
  function stallFaces() {
    const F = [];
    for (const f of boxFaces({ x: STALL.x, y: STALL.y, hd: Math.PI / 2, z0: 0, cx: 0, cy: 0, w: 2.4, l: 1.1, h: 1.05 })) F.push({ ...f, col: '#8a5a3c' });
    for (const f of boxFaces({ x: STALL.x, y: STALL.y, hd: Math.PI / 2, z0: 2.25, cx: 0, cy: -0.4, w: 3.0, l: 2.0, h: 0.12 })) F.push({ ...f, col: '#3f6f9e' });
    for (const lx of [-1.3, 1.3]) for (const f of boxFaces({ x: STALL.x, y: STALL.y, hd: Math.PI / 2, z0: 0, cx: lx, cy: -1.2, w: 0.08, l: 0.08, h: 2.25 })) F.push({ ...f, col: '#5b5550', flat: true });
    return F;
  }
  // a tree: a trunk and a flat crown (billboard)
  function tree(g, K, x, y, h = 6.5) {
    const base = K.P(x, y, 0), top = K.P(x, y, h); if (!base || !top) return;
    const k = K.f / base[2];
    g.fillStyle = hazeRgb(rgb(96, 78, 62), base[2]); g.fillRect(base[0] - 0.14 * k, top[1] + 1.2 * k, 0.28 * k, base[1] - top[1] - 1.2 * k);
    g.fillStyle = hazeRgb(rgb(98, 128, 96), base[2]);
    g.beginPath(); g.ellipse(base[0], top[1] + 1.2 * k, 2.1 * k, 1.7 * k, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = hazeRgb(rgb(118, 148, 112), base[2]);
    g.beginPath(); g.ellipse(base[0] - 0.5 * k, top[1] + 0.8 * k, 1.3 * k, 1.05 * k, 0, 0, Math.PI * 2); g.fill();
  }

  // ---------------------------------------------------------------- traffic (world time tw, seconds)
  // [path, s at tw = 0, speed m/s, kind, colour, start tw, end tw]
  const TRAFFIC = [
    { path: 'SB', s0: S_BEND_SB + 8.5, v: 8.5, kind: 'car', col: '#2f4f86', t0: -5, t1: 3 },         // from the right, crossing at frame 0
    { path: 'NA', s0: 381, v: 8.0, kind: 'bus', t0: 0, t1: 40 },                                      // the bus from the left, then away up ahead
    { path: 'NA', s0: 350, v: 9.0, kind: 'car', col: '#b9bdc3', t0: 0, t1: 40 },                       // a car behind it
  ];
  function vehicleAt(v, tw) {
    const P = v.path === 'SB' ? SB : v.path === 'NA' ? NA : NB;
    const s = v.s0 + v.v * tw;
    const q = P.at(s);
    return { ...q, kind: v.kind, col: v.col, s };
  }

  // the motorbike's lane position for the waiting shots: s along SB at world time tw (8.3 m/s, 30 km/h, steady)
  const BIKE_V = 8.3, BIKE_T_BEND = 16.4;                 // he reaches the bend at tw = 16.4 if nothing stops him
  const bikeS = (tw) => S_BEND_SB - BIKE_V * (BIKE_T_BEND - tw);

  // ---------------------------------------------------------------- painting the world
  // o: {tw, sky: true, bike: state or null (the hero bike is drawn by the caller, so the pillar can cover or x-ray it), thief: fn}
  function paint(g, K, o = {}) {
    const tw = o.tw || 0;
    // sky: two flat bands and a soft horizon
    const hy = K.P(K.pos[0] + 1e5 * Math.sin((K.c.yaw || 0) * D2R), K.pos[1] + 1e5 * Math.cos((K.c.yaw || 0) * D2R), K.pos[2])?.[1] ?? K.py;
    const sk = g.createLinearGradient(0, hy - 900, 0, hy);
    sk.addColorStop(0, '#93bdd9'); sk.addColorStop(0.7, '#c9dce2'); sk.addColorStop(1, '#efe2c8');
    g.fillStyle = sk; g.fillRect(-400, -400, 1880, hy + 400);
    // the ground: pavement colour everywhere, then the side road, the main road, kerbs, marks
    g.fillStyle = '#d6c8ae'; g.fillRect(-400, hy - 1, 1880, 2400);
    const far = 900;
    poly(g, K, [[-far, -far, 0], [far, -far, 0], [far, far, 0], [-far, far, 0]], '#d6c8ae');
    poly(g, K, [[-3.3, -60, 0], [3.3, -60, 0], [3.3, 7, 0], [-3.3, 7, 0]], '#7c7f84');                 // your side road
    strip(g, K, WALK_L, KERB_L, '#cdbfa6'); strip(g, K, WALK_R, KERB_R, '#cdbfa6');
    strip(g, K, KERB_L, ROAD_L, '#b7ae9e'); strip(g, K, KERB_R, ROAD_R, '#b7ae9e');
    strip(g, K, ROAD_L, ROAD_R, '#7c7f84');
    poly(g, K, [[-3.3, -60, 0.004], [3.3, -60, 0.004], [3.3, 3.0, 0.004], [-3.3, 3.0, 0.004]], '#7c7f84');   // the mouth, over the kerb
    poly(g, K, [[-3.75, 10.6, 0], [3.75, 10.6, 0], [3.75, 800, 0], [-3.75, 800, 0]], '#b7ae9e');                 // the road straight ahead: kerbs
    poly(g, K, [[-3.5, 8, 0.002], [3.5, 8, 0.002], [3.5, 800, 0.002], [-3.5, 800, 0.002]], '#7c7f84');      // and its surface
    for (let y = 14; y < 400; y += 6) poly(g, K, [[-0.07, y, 0.01], [0.07, y, 0.01], [0.07, y + 3, 0.01], [-0.07, y + 3, 0.01]], '#ece8dc');
    dashes(g, K, CL, 3, 3, 0.14, '#ece8dc');                                                           // centre line
    poly(g, K, [[-3.1, 2.55, 0.01], [3.1, 2.55, 0.01], [3.1, 2.75, 0.01], [-3.1, 2.75, 0.01]], '#ece8dc');   // the give-way line (two dashed bars)
    for (let x = -3.1; x < 3.1; x += 0.9) poly(g, K, [[x, 2.95, 0.01], [x + 0.55, 2.95, 0.01], [x + 0.55, 3.12, 0.01], [x, 3.12, 0.01]], '#ece8dc');
    // the town, far to near
    const faces = [];
    for (const b of BLD) faces.push(...buildingFaces(b));
    faces.push(...stallFaces());
    paintFaces(g, K, faces);
    tree(g, K, 9.5, 4.5, 6.8); tree(g, K, -12, 11.6, 5.8); tree(g, K, 24, 27, 7.5);
    if (o.thief) o.thief(g, K, STALL);
    // traffic, sorted far to near (the hero bike is the caller's)
    const vs = TRAFFIC.filter((v) => tw >= v.t0 && tw <= v.t1).map((v) => vehicleAt(v, tw));
    if (o.hero) vs.push({ ...o.hero, kind: 'hero' });
    const order = vs.map((q) => ({ q, d: Math.hypot(q.x - K.pos[0], q.y - K.pos[1]) })).sort((a, b) => b.d - a.d);
    for (const { q } of order) {
      if (q.kind === 'hero') { o.heroOut = drawBike(g, K, q, { glow: o.glow ?? 1, noBoost: o.noBoost, boostMix: o.boostMix }); continue; }
      // a soft contact shadow on the ground, in perspective
      const s = Math.sin(q.hd), c = Math.cos(q.hd), hl = q.kind === 'bus' ? 5.6 : 2.1, hw = q.kind === 'bus' ? 1.35 : 0.95;
      const G = (lx, ly) => [q.x + lx * c + ly * s, q.y - lx * s + ly * c, 0.005];
      poly(g, K, [G(-hw, -hl), G(hw, -hl), G(hw, hl), G(-hw, hl)], 'rgba(40,36,30,0.24)');
      paintFaces(g, K, q.kind === 'bus' ? busFaces(q) : carFaces({ ...q, pass: true }));
    }
  }

  window.W3 = { D2R, BRG, U, WNW, LENS, cam, poly, paint, drawBike, bikeS, SB, NB, NA, BIKE_V, BIKE_T_BEND, S_BEND_SB, boostAt, shade, mix, haze, paintFaces, carFaces, boxFaces, STALL, BIKE, bikeFront, bikeSide, lampGlow, rr };
})();
