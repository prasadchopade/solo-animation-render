// Reel 65 · Who Was Driving?: the forecourt at night, the car (left-hand drive), the scooter and the lights. This reel's own
// drawings; nothing here comes from another reel (the bodies are reel 42's rig, film/rig.js). Units are metres: X to your
// right, Y up, Z away from you. You stand at the pump at the origin, facing the road; the canopy is over you, the road beyond.
// The ground is lit per texel (a small buffer, ray-cast from the camera and scaled up smoothly); everything else is flat faces
// drawn far to near, lit by the canopy, the headlights, the kiosk, the street lights and, late, the police lights and a torch.
// Every function is a pure function of its arguments: nothing is kept between frames but scratch buffers. No randomness.
(() => {
  const C = window.C, R = window.RIG, { clamp, lerp, W, H } = C, { mix, sstep, TAU, PI } = R;
  const NEAR = 0.12;

  // ------------------------------------------------------------------ vectors, poses, noise
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const hash2 = (x, z) => hash(x * 157.31 + z * 311.73 + 17.1);
  function vnoise(x, z) {
    const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
    return lerp(lerp(hash2(xi, zi), hash2(xi + 1, zi), ux), lerp(hash2(xi, zi + 1), hash2(xi + 1, zi + 1), ux), uz);
  }
  // A pose: a place and its own axes [forward, up, left]. h is the heading (0 faces +Z, π/2 faces +X, π faces you); pitch lifts
  // the nose; roll leans it over to its own left.
  function pose(p, h, pitch = 0, roll = 0) {
    let F = [Math.sin(h), 0, Math.cos(h)], U = [0, 1, 0], L = [-Math.cos(h), 0, Math.sin(h)];
    if (pitch) { const c = Math.cos(pitch), s = Math.sin(pitch), F1 = add(mul(F, c), mul(U, s)); U = sub(mul(U, c), mul(F, s)); F = F1; }
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll), U1 = add(mul(U, c), mul(L, s)); L = sub(mul(L, c), mul(U, s)); U = U1; }
    return { p, F, U, L };
  }
  const at = (P, v) => [P.p[0] + v[0] * P.F[0] + v[1] * P.U[0] + v[2] * P.L[0], P.p[1] + v[0] * P.F[1] + v[1] * P.U[1] + v[2] * P.L[1], P.p[2] + v[0] * P.F[2] + v[1] * P.U[2] + v[2] * P.L[2]];
  const dirOf = (P, v) => [v[0] * P.F[0] + v[1] * P.U[0] + v[2] * P.L[0], v[0] * P.F[1] + v[1] * P.U[1] + v[2] * P.L[1], v[0] * P.F[2] + v[1] * P.U[2] + v[2] * P.L[2]];
  const toLocal = (P, w) => { const d = sub(w, P.p); return [dot(d, P.F), dot(d, P.U), dot(d, P.L)]; };

  // ------------------------------------------------------------------ colour and light
  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const tm = (x) => (x < 0.78 ? x : 0.78 + 0.22 * (1 - Math.exp(-(x - 0.78) / 0.22)));     // a soft shoulder: lights glow, nothing clips hard
  const css = (c, a) => { const r = Math.round(clamp(tm(c[0])) * 255), gg = Math.round(clamp(tm(c[1])) * 255), b = Math.round(clamp(tm(c[2])) * 255); return a == null ? `rgb(${r},${gg},${b})` : `rgba(${r},${gg},${b},${a.toFixed(3)})`; };
  const AMB = [0.050, 0.060, 0.098];                   // the night: a little blue from the sky
  const CANOPY = { x0: -8.6, x1: 7.6, z0: -5.2, z1: 11.2, y: 5.0 };
  const CAN_COL = [0.88, 0.94, 1.0];                   // fluorescent: cold white
  const KIOSK_P = [-4.6, 1.4, 12.2];                   // just outside the kiosk's window
  const STREET = [[-22, 7.6, 25.2], [-6, 7.6, 25.2], [10, 7.6, 25.2], [26, 7.6, 25.2]];
  const POL_P = [-5.5, 1.5, -10];                      // the police car's light bar, behind you
  function canopyLight(p, n) {
    if (p[1] > CANOPY.y + 0.01) return 0;
    const ex = Math.max(0, CANOPY.x0 - p[0], p[0] - CANOPY.x1), ez = Math.max(0, CANOPY.z0 - p[2], p[2] - CANOPY.z1);
    const out = Math.hypot(ex, ez), k = 1 / (1 + (out / 2.6) ** 2);
    const up = Math.max(0, n[1]), side = Math.sqrt(Math.max(0, 1 - n[1] * n[1]));
    return k * (0.5 * up + 0.24 * side + 0.04) * (0.9 + 0.1 * Math.cos(p[0] * 0.9) * Math.cos(p[2] * 1.1)) * (1 - 0.35 * sstep(5, 11, p[2]));
  }
  function headLight(p, n, st) {
    const c = st.car; if (!c || !(c.hl > 0.001)) return 0;
    let s = 0;
    for (const L of c.lamps) {
      const v = sub(p, L.o), d = len(v); if (d < 0.06) continue;
      const u = mul(v, 1 / d), ca = dot(u, L.d); if (ca < 0.6) continue;
      const cone = sstep(0.62, 0.93, ca) * (0.55 + 0.45 * sstep(0.9, 0.99, ca)), facing = Math.max(0, -dot(n, u)) * 0.85 + 0.15;
      s += c.hl * cone * facing * 7.5 / (1 + d * d * 0.42);
    }
    return s;
  }
  function pointLight(p, n, o, k, fall) { const v = sub(o, p), d = len(v) || 1e-3; return Math.max(0, dot(n, mul(v, 1 / d))) * k / (1 + d * d * fall); }
  // lightAt: what lands on a surface at p facing n, as RGB (1 = a well-lit white). st carries the moment's lights.
  function lightAt(p, n, st) {
    const cl = canopyLight(p, n) * (st.canopy ?? 1), hl = headLight(p, n, st), kl = pointLight(p, n, KIOSK_P, 1.3, 0.15) * (st.kiosk ?? 1);
    let sl = 0; for (const s of STREET) sl += pointLight(p, n, s, 2.2, 0.022);
    let r = AMB[0] + cl * CAN_COL[0] + hl * 1.0 + kl * 1.0 + sl * 1.0, g = AMB[1] + cl * CAN_COL[1] + hl * 0.95 + kl * 0.70 + sl * 0.58, b = AMB[2] + cl * CAN_COL[2] + hl * 0.84 + kl * 0.42 + sl * 0.26;
    if (st.police > 0.001) {                          // the light bar: blue, then red, behind you
      const k = pointLight(p, n, POL_P, 2.2, 0.03) * st.police, ph = st.polPh || 0, bl = Math.max(0, Math.sin(ph * TAU)) ** 2, rd = Math.max(0, -Math.sin(ph * TAU)) ** 2;
      r += k * (0.55 * rd + 0.04 * bl); g += k * (0.05 * rd + 0.14 * bl); b += k * (0.08 * rd + 0.75 * bl);
    }
    if (st.torch && st.torch.k > 0.001) {             // the officer's torch: a cone from his hand
      const T = st.torch, v = sub(p, T.o), d = len(v) || 1e-3, u = mul(v, 1 / d), ca = dot(u, T.d);
      if (ca > 0.85) { const k = T.k * sstep(0.86, 0.97, ca) * Math.max(0, -dot(n, u)) * 3.2 / (1 + d * d * 0.12); r += k; g += k * 0.97; b += k * 0.86; }
    }
    return [r, g, b];
  }
  const lit = (base, p, n, st, k = 1) => { const L = lightAt(p, n, st); return [base[0] * L[0] * k, base[1] * L[1] * k, base[2] * L[2] * k]; };

  // ------------------------------------------------------------------ the camera's rays (the inverse of RIG.camera)
  function rayOf(cam, sx, sy) {
    let px = sx - cam.cx, py = sy - cam.cy;
    if (cam.roll) { const cr = Math.cos(-cam.roll), sr = Math.sin(-cam.roll), a = px * cr - py * sr; py = px * sr + py * cr; px = a; }
    const a = px / cam.f, b = -py / cam.f, c = 1;
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), cy = Math.cos(cam.yaw), sy2 = Math.sin(cam.yaw);
    const dy = b * cp + c * sp, z1 = -b * sp + c * cp;
    return [a * cy + z1 * sy2, dy, -a * sy2 + z1 * cy];
  }

  // ------------------------------------------------------------------ faces, drawn far to near
  // A face: { w: [world points], c: [r,g,b] base colour, n?: normal, two?: seen from both sides, a?: alpha, em?: emissive [r,g,b]
  // (added after lighting), fl?: flat (its colour as given), ed?: an edge colour, d?: a depth bias }. Items: { d, fn } drawn among them.
  function faceN(w) { const a = sub(w[1], w[0]), b = sub(w[2], w[0]); let n = cross(a, b); if (w.length > 3) n = add(n, cross(sub(w[2], w[0]), sub(w[3], w[0]))); return nrm(n); }
  function cen(w) { let x = 0, y = 0, z = 0; for (const p of w) { x += p[0]; y += p[1]; z += p[2]; } return [x / w.length, y / w.length, z / w.length]; }
  function faceItems(cam, faces, out = []) {
    const cp = [cam.x, cam.y, cam.z];
    for (const f of faces) {
      const c0 = cen(f.w); let n = f.n || faceN(f.w);
      if (dot(n, sub(cp, c0)) < 0) { if (!f.two) continue; n = mul(n, -1); }
      const q = cam.toCam(c0[0], c0[1], c0[2]); if (q[2] < NEAR && !f.big) continue;
      out.push({ d: q[2] + (f.d || 0), f, n, c0 });
    }
    return out;
  }
  function pathOf(g, cam, w) {
    const q = R.clipNear(w.map((p) => cam.toCam(p[0], p[1], p[2]))); if (q.length < 3) return false;
    g.beginPath(); for (let i = 0; i < q.length; i++) { const s = cam.scr(q[i]); if (i) g.lineTo(s[0], s[1]); else g.moveTo(s[0], s[1]); } g.closePath();
    return true;
  }
  function paintFace(g, cam, it, st) {
    const f = it.f; if (!pathOf(g, cam, f.w)) return;
    let col = f.fl ? f.c : lit(f.c, it.c0, it.n, st, f.k || 1);
    if (f.em) col = add(col, f.em);
    const s = css(col);
    if (f.a != null) g.globalAlpha = f.a;
    g.fillStyle = s; g.fill();
    g.lineJoin = 'round'; g.strokeStyle = f.ed || s; g.lineWidth = f.ed ? (f.ew || 1.4) : 0.8; g.stroke();
    if (f.a != null) g.globalAlpha = 1;
  }
  function drawItems(g, cam, items, st) { items.sort((a, b) => b.d - a.d); for (const it of items) { if (it.fn) it.fn(g); else paintFace(g, cam, it, st); } }
  function quad(P, a, b, c, d, col, o = {}) { return { w: [at(P, a), at(P, b), at(P, c), at(P, d)], c: col, ...o }; }
  function wquad(a, b, c, d, col, o = {}) { return { w: [a, b, c, d], c: col, ...o }; }
  function box(P, cx, cy, cz, hx, hy, hz, col, o = {}) {           // in P's frame: [forward, up, left]
    const v = (sx, sy, sz) => [cx + sx * hx, cy + sy * hy, cz + sz * hz], top = o.top || col, side = o.side || col, f = [];
    f.push(quad(P, v(-1, 1, -1), v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), top, o));
    if (!o.noBottom) f.push(quad(P, v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1), col, o));
    f.push(quad(P, v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), v(1, -1, 1), o.front || side, o));
    f.push(quad(P, v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), v(-1, -1, -1), o.back || side, o));
    f.push(quad(P, v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), o.left || col, o));
    f.push(quad(P, v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), v(1, -1, -1), o.right || col, o));
    return outward(f, at(P, [cx, cy, cz]));
  }
  const P0 = pose([0, 0, 0], 0);                     // the world's own frame as a pose: forward +Z, left −X
  function wbox(x0, y0, z0, x1, y1, z1, col, o = {}) {           // an axis-aligned box in the world
    const v = (x, y, z) => [x, y, z], f = [], top = o.top || col, side = o.side || col;
    f.push(wquad(v(x0, y1, z0), v(x0, y1, z1), v(x1, y1, z1), v(x1, y1, z0), top, o));
    f.push(wquad(v(x0, y0, z0), v(x1, y0, z0), v(x1, y1, z0), v(x0, y1, z0), o.near || side, o));      // faces −Z (towards you)
    f.push(wquad(v(x1, y0, z1), v(x0, y0, z1), v(x0, y1, z1), v(x1, y1, z1), o.far || side, o));       // faces +Z
    f.push(wquad(v(x0, y0, z1), v(x0, y0, z0), v(x0, y1, z0), v(x0, y1, z1), o.lft || side, o));       // faces −X
    f.push(wquad(v(x1, y0, z0), v(x1, y0, z1), v(x1, y1, z1), v(x1, y1, z0), o.rgt || side, o));       // faces +X
    return outward(f, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  }

  // ------------------------------------------------------------------ the forecourt
  const CONCRETE = hex('#9a9890'), ASPHALT = hex('#2b2c30'), KERB = hex('#a9a69c'), PAVE = hex('#6c6a64'), VERGE = hex('#1d2420');
  const ISLANDS = [-7.6, -1.35, 5.2];                 // the pump islands' centre lines (x); each runs z −3 … 5.4
  const ISL = { z0: -3.0, z1: 4.4, hw: 0.55, h: 0.16 };
  const POLES = [[-1.35, 3.9], [5.2, 3.9], [-7.6, 3.9], [-1.35, -2.4], [5.2, -2.4], [-7.6, -2.4]];
  const POLE_R = 0.2;
  // the ground's base colour and gloss at a point (no light yet)
  function groundBase(p) {
    const x = p[0], z = p[2];
    if (z < 16.4) {                                     // the forecourt's concrete slab, cut into 4 m bays
      const n1 = vnoise(x * 0.9, z * 0.9), n2 = vnoise(x * 4.1 + 7, z * 4.1), k = 0.9 + 0.12 * n1 + 0.05 * n2;
      let c = mul(CONCRETE, k);
      const jx = Math.abs(((x + 2) % 4 + 4) % 4 - 2), jz = Math.abs(((z + 1) % 4 + 4) % 4 - 2);   // the joints
      if (jx > 1.975 || jz > 1.975) c = mul(c, 0.72);
      // oil and tyre marks by the pumps, and in the lanes between the islands
      for (const ix of ISLANDS) for (const sd of [-1.6, 1.6]) { const dx = x - (ix + sd), dz = z - 1.2; const m = Math.exp(-(dx * dx) / 0.18 - (dz * dz) / 3.5) * (0.6 + 0.4 * vnoise(x * 2.3, z * 2.3)); c = mul(c, 1 - 0.34 * m); }
      // a painted line round the forecourt's exit lane, and the arrows' paint (plain white, worn)
      if (Math.abs(z - 9.6) < 0.06 && x > 1.5 && x < 11) c = mix3(c, [0.86, 0.86, 0.82], 0.55 * (0.6 + 0.4 * vnoise(x * 3, 1)));
      return { c, gl: 0.16 + 0.1 * n2 };
    }
    if (z < 16.75) return { c: mul(KERB, 0.9 + 0.1 * vnoise(x * 3, z)), gl: 0.05 };
    if (z < 24.0) {                                     // the road: asphalt, a dashed centre line
      let c = mul(ASPHALT, 0.92 + 0.14 * vnoise(x * 1.7, z * 1.7));
      if (Math.abs(z - 20.4) < 0.07 && ((x % 6) + 6) % 6 < 3.2) c = mix3(c, [0.78, 0.78, 0.74], 0.7);
      if (Math.abs(z - 17.2) < 0.05 || Math.abs(z - 23.6) < 0.05) c = mix3(c, [0.7, 0.7, 0.66], 0.55);
      return { c, gl: 0.32 };
    }
    if (z < 25.6) return { c: mul(PAVE, 0.9 + 0.12 * vnoise(x * 2, z * 2)), gl: 0.08 };
    return { c: mul(VERGE, 0.8 + 0.3 * vnoise(x * 0.8, z * 0.8)), gl: 0.02 };
  }
  const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  // ambient occlusion on the ground: under the car, by the islands' kerbs and round the poles; st.aoExtra adds more (bodies)
  function groundAO(p, st) {
    let ao = 1;
    const c = st.car;
    if (c) {
      const q = toLocal(c.P0, p), dx = Math.max(0, Math.abs(q[0]) - 1.95), dz = Math.max(0, Math.abs(q[2]) - 0.78), d = Math.hypot(dx, dz);
      ao *= 1 - 0.82 * Math.exp(-d * d / 0.09);
      for (const wx of [-1.32, 1.32]) for (const wz of [-0.8, 0.8]) { const ex = q[0] - wx, ez = q[2] - wz; ao *= 1 - 0.5 * Math.exp(-(ex * ex) / 0.05 - (ez * ez) / 0.02); }
    }
    for (const ix of ISLANDS) { const dx = Math.max(0, Math.abs(p[0] - ix) - ISL.hw), dz = Math.max(0, p[2] - ISL.z1, ISL.z0 - p[2]); const d = Math.hypot(dx, dz); ao *= 1 - 0.32 * Math.exp(-d * d / 0.03); }
    for (const [px, pz] of POLES) { const d = Math.hypot(p[0] - px, p[2] - pz); ao *= 1 - 0.3 * Math.exp(-d * d / 0.25); }
    if (st.shadows) for (const s of st.shadows) { const d = Math.hypot((p[0] - s.x) / s.rx, (p[2] - s.z) / s.rz); ao *= 1 - s.k * Math.exp(-d * d); }
    return ao;
  }
  // the canopy's lights mirrored in the floor: a soft sheen under each row of panels, seen from where you stand
  function sheen(p, cam) {
    let s = 0;
    for (const pz of PANEL_Z) {
      // the mirror point of a ceiling row at height y, for an eye at cam: the reflection meets the floor between them
      const ex = cam.z, ey = cam.y, ky = CANOPY.y, t = ey / (ey + ky), zr = lerp(ex, pz, t);
      const dz = (p[2] - zr) / (0.5 + 0.25 * Math.abs(p[2] - ex)), xr = Math.abs(p[0] - cam.x);
      if (Math.abs(dz) < 3) s += Math.exp(-dz * dz) * (xr < 8 ? 1 : Math.exp(-(xr - 8) * (xr - 8)));
    }
    return s;
  }
  let GB = null;
  function groundLayer(g, cam, st) {
    const gw = 180, gh = 320;
    if (!GB) { const cv = document.createElement('canvas'); cv.width = gw; cv.height = gh; const cx = cv.getContext('2d'); GB = { cv, cx, img: cx.createImageData(gw, gh) }; }
    const data = GB.img.data, sx0 = W / gw, sy0 = H / gh, up = [0, 1, 0];
    for (let j = 0; j < gh; j++) {
      for (let i = 0; i < gw; i++) {
        const o = (j * gw + i) * 4, d = rayOf(cam, (i + 0.5) * sx0, (j + 0.5) * sy0);
        if (d[1] > -1e-4) { data[o + 3] = 0; continue; }
        const tt = -cam.y / d[1], p = [cam.x + d[0] * tt, 0, cam.z + d[2] * tt], dist = tt * len(d);
        if (dist > 90) { data[o + 3] = 0; continue; }
        const b = groundBase(p), L = lightAt(p, up, st), ao = groundAO(p, st);
        let r = b.c[0] * L[0] * ao, gg = b.c[1] * L[1] * ao, bb = b.c[2] * L[2] * ao;
        const sh = sheen(p, cam) * b.gl * (st.canopy ?? 1) * (p[2] < 16.4 ? 1 : 0.2);
        r += sh * 0.30 * CAN_COL[0]; gg += sh * 0.30 * CAN_COL[1]; bb += sh * 0.30 * CAN_COL[2];
        if (st.car && st.car.hl > 0.001) { const hs = hlSheen(p, cam, st.car) * b.gl; r += hs * 0.9; gg += hs * 0.85; bb += hs * 0.72; }
        const fog = clamp((dist - 25) / 60) * 0.7; r = lerp(r, 0.05, fog); gg = lerp(gg, 0.055, fog); bb = lerp(bb, 0.085, fog);
        data[o] = Math.round(clamp(tm(r)) * 255); data[o + 1] = Math.round(clamp(tm(gg)) * 255); data[o + 2] = Math.round(clamp(tm(bb)) * 255); data[o + 3] = 255;
      }
    }
    GB.cx.putImageData(GB.img, 0, 0);
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(GB.cv, 0, 0, W, H); g.restore();
  }
  // the headlights' streaks on the glossy floor: each lamp mirrored, a long smear towards you
  function hlSheen(p, cam, c) {
    let s = 0;
    for (const L of c.lamps) {
      const t = cam.y / (cam.y + L.o[1]), m = [lerp(cam.x, L.o[0], t), 0, lerp(cam.z, L.o[2], t)];
      const ax = sub(m, [cam.x, 0, cam.z]), al = Math.hypot(ax[0], ax[2]) || 1, ux = ax[0] / al, uz = ax[2] / al;
      const dx = p[0] - m[0], dz = p[2] - m[2], along = dx * ux + dz * uz, acr = -dx * uz + dz * ux;
      s += c.hl * Math.exp(-(acr * acr) / 0.02) * Math.exp(-(along * along) / (along < 0 ? 0.9 : 0.25)) * 0.9;
    }
    return s;
  }

  // the canopy: its ceiling, the rows of light panels and the fascia round its edge
  const PANEL_Z = [-3.6, -0.6, 2.4, 5.4, 8.4];
  const PANEL_X = [-7.2, -4.2, -1.2, 1.8, 4.8];
  function canopyItems(cam, st, out) {
    const y = CANOPY.y, x0 = CANOPY.x0, x1 = CANOPY.x1, z0 = CANOPY.z0, z1 = CANOPY.z1, dark = [0.30, 0.31, 0.33];
    const ceil = { w: [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], c: dark, n: [0, -1, 0], big: 1, d: 200 };
    out.push({ d: 1e5, fn: (g) => { if (pathOf(g, cam, ceil.w)) { const q = g.createLinearGradient(0, 0, 0, cam.cy); q.addColorStop(0, css([0.07, 0.075, 0.085])); q.addColorStop(1, css([0.15, 0.155, 0.165])); g.fillStyle = q; g.fill(); } } });
    // the fascia's inner face, below the ceiling at the front and the sides
    const fy0 = y - 0.42, fz = z1, fasc = [0.62, 0.62, 0.6];
    out.push(...faceItems(cam, [wquad([x1, fy0, fz], [x0, fy0, fz], [x0, y + 0.95, fz], [x1, y + 0.95, fz], fasc, { two: 1, k: 1.2 }),
      wquad([x0, fy0, z0], [x0, fy0, z1], [x0, y + 0.95, z1], [x0, y + 0.95, z0], fasc, { two: 1, k: 1.2 }),
      wquad([x1, fy0, z1], [x1, fy0, z0], [x1, y + 0.95, z0], [x1, y + 0.95, z1], fasc, { two: 1, k: 1.2 }),
      wquad([x1, fy0, fz - 0.02], [x0, fy0, fz - 0.02], [x0, fy0 + 0.07, fz - 0.02], [x1, fy0 + 0.07, fz - 0.02], [0.16, 0.28, 0.48], { two: 1, k: 1.4, d: -0.05 })]));
    // the panels: bright slabs with a glow; drawn just under the ceiling
    for (const pz of PANEL_Z) for (const px of PANEL_X) {
      const w = [[px, y - 0.04, pz - 0.32], [px + 1.9, y - 0.04, pz - 0.32], [px + 1.9, y - 0.04, pz + 0.32], [px, y - 0.04, pz + 0.32]], c0 = [px + 0.95, y - 0.04, pz];
      const q = cam.toCam(c0[0], c0[1], c0[2]); if (q[2] < NEAR) continue;
      out.push({ d: q[2] + 50, fn: (g) => {
        const k = st.canopy ?? 1; if (!pathOf(g, cam, w)) return;
        g.fillStyle = css([0.78 * k + 0.08, 0.8 * k + 0.08, 0.84 * k + 0.1]); g.fill();
        const s = cam.scr(q), r = 1.7 * s[2];
        if (k > 0.05 && r > 2) { const gr = g.createRadialGradient(s[0], s[1], 0, s[0], s[1], r); gr.addColorStop(0, `rgba(225,236,255,${(0.32 * k).toFixed(3)})`); gr.addColorStop(1, 'rgba(225,236,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(s[0], s[1], r, 0, TAU); g.fill(); }
      } });
    }
  }
  // the islands, the pumps (no brand: cream, a slate band, a dark screen) and the poles
  const PUMP = hex('#cfc8b8'), BAND = hex('#3b5573'), POLE_C = hex('#b9b6ae'), ISL_C = hex('#b3afa4');
  function forecourtFaces(st) {
    const f = [];
    for (const ix of ISLANDS) {
      f.push(...wbox(ix - ISL.hw, 0, ISL.z0, ix + ISL.hw, ISL.h, ISL.z1, ISL_C, { top: mul(ISL_C, 1.05), noBottom: 1 }));
      // a pump in the middle of each island: its faces look along the island's sides (±X)
      const pz = 0.75, pw = 0.36, pd = 0.5, ph = 1.9;
      f.push(...wbox(ix - pw, ISL.h, pz - pd, ix + pw, ISL.h + ph, pz + pd, PUMP, { top: mul(PUMP, 0.9), noBottom: 1 }));
      for (const sd of [-1, 1]) {
        const x = ix + sd * (pw + 0.006), yb = ISL.h + 1.22;
        f.push(wquad([x, yb, pz - pd], [x, yb, pz + pd], [x, yb + 0.22, pz + pd], [x, yb + 0.22, pz - pd], BAND, { two: 1, d: -0.01 }));
        f.push(wquad([x, ISL.h + 0.95, pz - 0.28], [x, ISL.h + 0.95, pz + 0.12], [x, ISL.h + 1.14, pz + 0.12], [x, ISL.h + 1.14, pz - 0.28], [0.05, 0.07, 0.08], { two: 1, d: -0.012, em: [0.02, 0.05, 0.06] }));
        // the nozzle's holster and the hose's loop, plain dark shapes
        f.push(wquad([x, ISL.h + 0.55, pz + 0.18], [x, ISL.h + 0.55, pz + 0.36], [x, ISL.h + 0.9, pz + 0.36], [x, ISL.h + 0.9, pz + 0.18], [0.09, 0.09, 0.1], { two: 1, d: -0.012 }));
      }
    }
    for (const [px, pz] of POLES) f.push(...wbox(px - POLE_R, ISL.h, pz - POLE_R, px + POLE_R, CANOPY.y, pz + POLE_R, POLE_C, { noBottom: 1 }));
    return f;
  }
  // the kiosk, back left: a low box with a big warm window; the season's thief stands inside (drawn by the film, st.kioskFn)
  const KX0 = -7.4, KX1 = -2.7, KZ0 = 12.6, KZ1 = 16.0, KH = 3.3;
  const WALL = hex('#7d8188'), WIN = { x0: -6.9, x1: -3.2, y0: 0.85, y1: 2.55 };
  function kioskItems(cam, st, out) {
    const f = [], z = KZ0;
    f.push(...wbox(KX0, 0, KZ0, KX1, KH, KZ1, WALL, { top: mul(WALL, 0.6), noBottom: 1 }));
    // the roof's fascia: a plain pale band with no name on it
    f.push(wquad([KX0 - 0.1, KH - 0.55, z - 0.06], [KX1 + 0.1, KH - 0.55, z - 0.06], [KX1 + 0.1, KH + 0.12, z - 0.06], [KX0 - 0.1, KH + 0.12, z - 0.06], [0.72, 0.72, 0.7], { d: -0.03 }));
    const items = faceItems(cam, f);
    // the window: drawn as one item just in front of the wall, with the inside lit warm and the thief in it
    const wc = [(WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, z - 0.01], q = cam.toCam(wc[0], wc[1], wc[2]);
    if (q[2] > NEAR) items.push({ d: q[2] - 0.05, fn: (g) => kioskWindow(g, cam, st) });
    out.push(...items);
  }
  function kioskWindow(g, cam, st) {
    const z = KZ0 - 0.01, w = [[WIN.x0, WIN.y0, z], [WIN.x1, WIN.y0, z], [WIN.x1, WIN.y1, z], [WIN.x0, WIN.y1, z]];
    if (!pathOf(g, cam, w)) return;
    g.save(); g.clip();
    const a = cam.P(WIN.x0, WIN.y1, z), b = cam.P(WIN.x1, WIN.y0, z); if (!a || !b) { g.restore(); return; }
    const q = g.createLinearGradient(a[0], a[1], a[0], b[1]); q.addColorStop(0, '#f6d7a0'); q.addColorStop(0.55, '#e2b277'); q.addColorStop(1, '#a8743f'); g.fillStyle = q; g.fillRect(a[0] - 2, a[1] - 2, b[0] - a[0] + 4, b[1] - a[1] + 4);
    // shelves behind the glass: dark stripes with packets (small coloured blocks, no brands)
    const sh = (yy) => { const p0 = cam.P(WIN.x0, yy, z + 1.6), p1 = cam.P(WIN.x1, yy, z + 1.6); return p0 && p1 ? [p0, p1] : null; };
    for (const yy of [1.0, 1.45, 1.9, 2.35]) {
      const s = sh(yy); if (!s) continue; g.fillStyle = 'rgba(80,48,24,0.55)'; g.fillRect(s[0][0], s[0][1], s[1][0] - s[0][0], Math.max(1, 0.03 * s[0][2]));
      for (let i = 0; i < 18; i++) { const u = (i + 0.5) / 18, x = lerp(s[0][0], s[1][0], u), hh = (0.12 + 0.1 * hash(i * 3.1 + yy)) * s[0][2], ww = 0.13 * s[0][2]; const cs = ['#c95f4a', '#3f6d9c', '#e8d6a0', '#7b4f8a', '#d98f3a', '#5b8a8f']; g.fillStyle = cs[(i * 7 + Math.round(yy * 10)) % cs.length]; g.globalAlpha = 0.7; g.fillRect(x - ww / 2, s[0][1] - hh, ww, hh); g.globalAlpha = 1; }
    }
    if (st.kioskFn) st.kioskFn(g, cam, z + 0.9);
    // the glass: a faint reflection band, and the frame
    const r = g.createLinearGradient(a[0], a[1], b[0], b[1]); r.addColorStop(0, 'rgba(255,255,255,0.0)'); r.addColorStop(0.45, 'rgba(255,255,255,0.10)'); r.addColorStop(0.5, 'rgba(255,255,255,0.0)'); g.fillStyle = r; g.fillRect(a[0] - 2, a[1] - 2, b[0] - a[0] + 4, b[1] - a[1] + 4);
    g.restore();
    g.strokeStyle = '#2a2c30'; g.lineWidth = Math.max(1.5, 0.06 * a[2]); pathOf(g, cam, w); g.stroke();
    const m1 = cam.P((WIN.x0 + WIN.x1) / 2, WIN.y0, z), m2 = cam.P((WIN.x0 + WIN.x1) / 2, WIN.y1, z); if (m1 && m2) { g.beginPath(); g.moveTo(m1[0], m1[1]); g.lineTo(m2[0], m2[1]); g.stroke(); }
  }

  // ------------------------------------------------------------------ beyond the road: the sky, the far side, the street lights
  function sky(g, cam) {
    const hz = horizonY(cam), q = g.createLinearGradient(0, hz - 1400, 0, hz);
    q.addColorStop(0, '#05070d'); q.addColorStop(0.62, '#0b1120'); q.addColorStop(0.9, '#1a1d2a'); q.addColorStop(1, '#2a2526');
    g.fillStyle = q; g.fillRect(0, 0, W, H);
  }
  function horizonY(cam) { return cam.cy - cam.f * Math.tan(cam.pitch); }
  function farSide(g, cam, st, out) {
    // distant blocks with a few lit windows, trees, a low wall; all dark against the sky
    const f = [];
    for (let i = 0; i < 9; i++) {
      const x0 = -60 + i * 14 + 3 * hash(i), w = 9 + 5 * hash(i + 4), h = 6 + 14 * hash(i + 9), z0 = 42 + 18 * hash(i + 2);
      f.push(...wbox(x0, 0, z0, x0 + w, h, z0 + 8, [0.07, 0.075, 0.09], { fl: 1, noBottom: 1 }));
    }
    const items = faceItems(cam, f);
    items.push({ d: 1e4 - 1, fn: (g2) => {              // the lit windows of those blocks, as dots
      for (let i = 0; i < 9; i++) {
        const x0 = -60 + i * 14 + 3 * hash(i), w = 9 + 5 * hash(i + 4), h = 6 + 14 * hash(i + 9), z0 = 42 + 18 * hash(i + 2);
        for (let r = 0; r < Math.floor(h / 3); r++) for (let c = 0; c < Math.floor(w / 2.2); c++) {
          if (hash(i * 97 + r * 13 + c * 7) > 0.28) continue;
          const p = cam.P(x0 + 1.1 + c * 2.2, 1.6 + r * 3, z0 - 0.01); if (!p) continue;
          g2.fillStyle = hash(i + r + c) > 0.5 ? 'rgba(255,214,150,0.75)' : 'rgba(200,215,255,0.5)'; g2.fillRect(p[0] - 0.5 * p[2] * 0.6, p[1] - 0.5 * p[2] * 0.8, 1.2 * p[2] * 0.6, p[2] * 0.8);
        }
      }
    } });
    // trees behind the far pavement: soft dark crowns
    items.push({ d: 400, fn: (g2) => {
      for (let i = 0; i < 16; i++) {
        const x = -40 + i * 5.6 + 2 * hash(i + 31), z = 27.5 + 2 * hash(i + 41), r = 1.6 + 0.9 * hash(i + 51), p = cam.P(x, 3.6 + r * 0.5, z); if (!p) continue;
        g2.fillStyle = '#0b100f'; g2.beginPath(); g2.ellipse(p[0], p[1], r * p[2], r * 1.15 * p[2], 0, 0, TAU); g2.fill();
        const b = cam.P(x, 0, z), tp = cam.P(x, 3.2, z); if (b && tp) { g2.strokeStyle = '#0b100f'; g2.lineWidth = Math.max(1, 0.25 * p[2]); g2.beginPath(); g2.moveTo(b[0], b[1]); g2.lineTo(tp[0], tp[1]); g2.stroke(); }
      }
    } });
    // the street lights: poles and sodium heads with a glow
    for (const s of STREET) {
      const q = cam.toCam(s[0], s[1], s[2]); if (q[2] < NEAR) continue;
      items.push({ d: q[2], fn: (g2) => {
        const b = cam.P(s[0] - 0.9, 0, s[2] + 0.2), tp = cam.P(s[0] - 0.9, s[1] + 0.2, s[2] + 0.2), hd = cam.P(s[0], s[1], s[2]); if (!b || !tp || !hd) return;
        g2.strokeStyle = '#15171b'; g2.lineWidth = Math.max(1, 0.16 * b[2]); g2.beginPath(); g2.moveTo(b[0], b[1]); g2.lineTo(tp[0], tp[1]); g2.lineTo(hd[0], hd[1]); g2.stroke();
        const r = 3.2 * hd[2], gr = g2.createRadialGradient(hd[0], hd[1], 0, hd[0], hd[1], r); gr.addColorStop(0, 'rgba(255,196,120,0.95)'); gr.addColorStop(0.08, 'rgba(255,170,90,0.55)'); gr.addColorStop(1, 'rgba(255,150,70,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(hd[0], hd[1], r, 0, TAU); g2.fill();
      } });
    }
    out.push(...items);
  }
  // other traffic on the road: dark shapes with lights, on a fixed loop (red tail lights going one way, white heads the other)
  function traffic(cam, t, out) {
    const cars = [{ z: 18.7, v: -9.5, ph: 0.1 }, { z: 22.3, v: 8.0, ph: 0.55 }, { z: 18.7, v: -11, ph: 0.72 }, { z: 22.3, v: 10, ph: 0.2 }];
    for (const c of cars) {
      const span = 120, x = ((c.ph * span + c.v * t) % span + span) % span - 60, h = c.v > 0 ? PI / 2 : -PI / 2;
      const P = pose([x, 0, c.z], h), q = cam.toCam(x, 0.6, c.z); if (q[2] < NEAR) continue;
      out.push({ d: q[2], fn: (g) => {
        const f = [...box(P, 0, 0.65, 0, 2.1, 0.4, 0.85, [0.05, 0.055, 0.07], { fl: 1 }), ...box(P, -0.2, 1.22, 0, 1.1, 0.25, 0.72, [0.04, 0.045, 0.06], { fl: 1 })];
        const it = faceItems(cam, f); it.sort((a, b) => b.d - a.d); for (const i of it) paintFace(g, cam, i, {});
        for (const sd of [-0.62, 0.62]) {
          const tl = cam.P(...at(P, [-2.1, 0.8, sd])), hl = cam.P(...at(P, [2.1, 0.65, sd]));
          if (tl) glowDot(g, tl, 0.18, [255, 40, 30], 0.95);
          if (hl) glowDot(g, hl, 0.22, [255, 244, 220], 0.9);
        }
      } });
    }
  }
  function glowDot(g, s, r, rgb, a) {
    const R0 = Math.max(1.2, r * s[2]), gr = g.createRadialGradient(s[0], s[1], 0, s[0], s[1], R0 * 4);
    gr.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`); gr.addColorStop(0.25, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a * 0.45})`); gr.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(s[0], s[1], R0 * 4, 0, TAU); g.fill();
  }

  // ------------------------------------------------------------------ the car: a small saloon, left-hand drive
  // Its own frame: x forward (its nose at +2.12), y up, z to its own left. The driver sits on its left (z = +0.37).
  const PAINT = hex('#4f7bb0');                        // a mid blue: no brand, no plate text
  const CAR = { hw: 0.86, wb: 1.32, track: 0.79, wr: 0.31, seatZ: 0.37 };
  // the side profile: [x, sill y, belt y] stations, and the greenhouse [x, y] from the windscreen's foot round to the boot
  const SIDE = [[-2.10, 0.30, 0.90], [-2.02, 0.25, 0.97], [-1.3, 0.22, 0.99], [1.05, 0.22, 0.97], [1.9, 0.25, 0.84], [2.12, 0.30, 0.64]];
  const GH = [[1.05, 0.97], [0.42, 1.44], [-0.72, 1.44], [-1.32, 0.99]];
  function carFaces(P, o) {
    const f = [], hw = CAR.hw, gh = 0.79, gr = 0.64, paint = o.paint || PAINT;
    const side = (sz) => {                             // a side panel, z = ±hw: the sill, round the nose, the belt line, round the tail
      const pts = []; for (const s of SIDE) pts.push([s[0], s[1], sz * hw]); for (let i = SIDE.length - 1; i >= 0; i--) pts.push([SIDE[i][0], SIDE[i][2], sz * hw]);
      return { w: pts.map((v) => at(P, v)), c: paint, n: dirOf(P, [0, 0, sz]) };
    };
    f.push(side(1), side(-1));
    const q = (a, b, c, d, col, extra = {}) => f.push(quad(P, a, b, c, d, col, extra));
    q([2.12, 0.30, -0.80], [2.12, 0.30, 0.80], [2.12, 0.64, 0.80], [2.12, 0.64, -0.80], mul(paint, 0.95));            // the nose
    q([2.12, 0.64, -0.80], [2.12, 0.64, 0.80], [1.9, 0.84, 0.82], [1.9, 0.84, -0.82], paint);                           // its top lip
    q([1.9, 0.84, -0.82], [1.9, 0.84, 0.82], [1.05, 0.97, gh], [1.05, 0.97, -gh], paint);                               // the bonnet
    q([-1.32, 0.99, -gh], [-1.32, 0.99, gh], [-2.02, 0.97, 0.82], [-2.02, 0.97, -0.82], paint);                         // the boot lid
    q([-2.02, 0.97, -0.82], [-2.02, 0.97, 0.82], [-2.10, 0.90, 0.82], [-2.10, 0.90, -0.82], mul(paint, 0.95));
    q([-2.10, 0.30, 0.80], [-2.10, 0.30, -0.80], [-2.10, 0.90, -0.82], [-2.10, 0.90, 0.82], mul(paint, 0.9));           // the tail
    q([0.42, 1.44, -gr], [0.42, 1.44, gr], [-0.72, 1.44, gr], [-0.72, 1.44, -gr], mul(paint, 1.02));                   // the roof
    // the bumpers: dark plastic bands
    q([2.14, 0.28, -0.82], [2.14, 0.28, 0.82], [2.14, 0.44, 0.82], [2.14, 0.44, -0.82], [0.12, 0.12, 0.13], { d: -0.02 });
    q([-2.12, 0.28, 0.82], [-2.12, 0.28, -0.82], [-2.12, 0.44, -0.82], [-2.12, 0.44, 0.82], [0.12, 0.12, 0.13], { d: -0.02 });
    // the grille, and a plain plate with nothing on it
    q([2.135, 0.47, -0.42], [2.135, 0.47, 0.42], [2.135, 0.6, 0.42], [2.135, 0.6, -0.42], [0.06, 0.065, 0.07], { d: -0.03 });
    q([2.15, 0.31, -0.22], [2.15, 0.31, 0.22], [2.15, 0.41, 0.22], [2.15, 0.41, -0.22], [0.78, 0.78, 0.74], { d: -0.04 });
    // the mirrors
    for (const sd of [-1, 1]) f.push(...box(P, 0.88, 1.06, sd * 0.95, 0.07, 0.06, 0.09, paint));
    return f;
  }
  // the glass: the windscreen, the back window and the four side windows (a pillar between them); faces with a tag
  function glassFaces(P) {
    const g = [], gh = 0.79, gr = 0.64;
    const add4 = (pts, tag, n) => g.push({ w: pts.map((v) => at(P, v)), tag, n: n ? nrm(dirOf(P, n)) : null });
    add4([[1.05, 0.97, -gh], [1.05, 0.97, gh], [0.42, 1.44, gr], [0.42, 1.44, -gr]], 'ws', [0.6, 0.8, 0]);
    add4([[-0.72, 1.44, -gr], [-0.72, 1.44, gr], [-1.32, 0.99, gh], [-1.32, 0.99, -gh]], 'rw', [-0.6, 0.8, 0]);
    for (const sd of [-1, 1]) {
      const z0 = sd * gh, z1 = sd * gr;
      add4([[0.98, 1.0, z0], [0.4, 1.4, z1], [-0.12, 1.4, z1], [-0.12, 1.0, z0]], sd > 0 ? 'fl' : 'fr', [0, 0.25, sd]);
      add4([[-0.24, 1.0, z0], [-0.24, 1.4, z1], [-0.7, 1.4, z1], [-1.24, 1.0, z0]], sd > 0 ? 'rl' : 'rr', [0, 0.25, sd]);
    }
    return g;
  }
  // the pillars and the frames round the glass, body colour, drawn over it
  function pillarFaces(P, o) {
    const f = [], gh = 0.79, gr = 0.64, paint = o.paint || PAINT;
    for (const sd of [-1, 1]) {
      const z0 = sd * gh, z1 = sd * gr, s = (a) => [a[0], a[1], a[2]];
      f.push(quad(P, [1.05, 0.97, z0], [0.98, 1.0, z0], [0.4, 1.4, z1], [0.42, 1.44, z1], paint, { two: 1, d: -0.04 }));     // A
      f.push(quad(P, [-0.12, 1.0, z0], [-0.24, 1.0, z0], [-0.24, 1.4, z1], [-0.12, 1.4, z1], paint, { two: 1, d: -0.04 }));   // B
      f.push(quad(P, [-1.24, 1.0, z0], [-1.32, 0.99, z0], [-0.72, 1.44, z1], [-0.7, 1.4, z1], paint, { two: 1, d: -0.04 }));  // C
      f.push(quad(P, [0.4, 1.4, z1], [0.42, 1.44, z1], [-0.72, 1.44, z1], [-0.7, 1.4, z1], paint, { two: 1, d: -0.04 }));     // the roof rail
      void s;
    }
    return f;
  }
  // the lamps in the world, for the light and the glare: { o, d (the beam), s (on the car, for drawing) }
  function lampsOf(P) {
    const beam = nrm(add(P.F, mul(P.U, -0.06)));
    return [-1, 1].map((sd) => ({ o: at(P, [2.06, 0.62, sd * 0.6]), d: beam, sd }));
  }
  // The car, whole: far wheels, body, the cabin seen through the glass (st.cabin draws the people), near wheels, lamps.
  // o: { P, spin, steer, hl, brake, glassK (how much the glass mirrors the canopy), cabinK }
  function outward(faces, inside) { for (const f of faces) { if (f.n) continue; let n = faceN(f.w); if (dot(n, sub(cen(f.w), inside)) < 0) n = mul(n, -1); f.n = n; } return faces; }
  function drawCar(g, cam, st, o) {
    const P = o.P, cp = [cam.x, cam.y, cam.z];
    const wheelAt = (wx, wz) => at(P, [wx, CAR.wr, wz]);
    const wheels = [];
    for (const wx of [-CAR.wb, CAR.wb]) for (const wz of [-CAR.track, CAR.track]) {
      const c = wheelAt(wx, wz), near = dot(sub(cp, c), dirOf(P, [0, 0, Math.sign(wz)])) > 0;
      wheels.push({ c, wz, wx, near });
    }
    for (const w of wheels) if (!w.near) drawWheel(g, cam, P, w, o, st);
    // body and glass, far to near
    const mid = at(P, [0, 0.72, 0]), body = faceItems(cam, outward(carFaces(P, o), mid)), glass = faceItems(cam, outward(glassFaces(P).filter((x) => !(o.door > 0.01 && x.tag === 'fl')).map((x) => ({ ...x, c: [0, 0, 0] })), mid));
    // the cabin's inside, through whatever glass faces you: a dark interior, the seats, the wheel, the people
    g.save();
    g.beginPath(); let any = false;
    for (const it of glass) { const q = R.clipNear(it.f.w.map((p) => cam.toCam(p[0], p[1], p[2]))); if (q.length < 3) continue; any = true; q.forEach((v, i) => { const s = cam.scr(v); if (i) g.lineTo(s[0], s[1]); else g.moveTo(s[0], s[1]); }); g.closePath(); }
    if (any) {
      g.clip();
      const sc = cam.P(...P.p); g.fillStyle = css(lit([0.05, 0.055, 0.065], add(P.p, [0, 1.1, 0]), [0, 1, 0], st)); g.fillRect(0, 0, W, H);
      cabin(g, cam, st, o);
      void sc;
    }
    g.restore();
    // the glass itself: dark tint and the canopy's lights mirrored in it (the white sheet the glare makes of the windscreen)
    if (!o.clear) for (const it of glass) glassSheen(g, cam, st, o, it);
    const items = body.concat(faceItems(cam, pillarFaces(P, o)));
    drawItems(g, cam, items, st);
    if (o.door > 0.01) doorOpen(g, cam, st, o);
    for (const w of wheels) if (w.near) drawWheel(g, cam, P, w, o, st);
    // the lamps: the heads (white) and the tails (red); the glare round them is the film's (fx)
    for (const sd of [-1, 1]) {
      const hlw = [[2.125, 0.56, sd * 0.48], [2.125, 0.56, sd * 0.76], [2.05, 0.7, sd * 0.78], [2.05, 0.7, sd * 0.48]].map((v) => at(P, v));
      if (dot(P.F, sub([cam.x, cam.y, cam.z], hlw[0])) > 0 && pathOf(g, cam, hlw)) { g.fillStyle = o.hl > 0.01 ? `rgba(255,250,236,${(0.35 + 0.65 * o.hl).toFixed(3)})` : '#8c8c88'; g.fill(); }
      const tlw = [[-2.115, 0.72, sd * 0.52], [-2.115, 0.72, sd * 0.8], [-2.07, 0.88, sd * 0.8], [-2.07, 0.88, sd * 0.52]].map((v) => at(P, v));
      if (dot(P.F, sub([cam.x, cam.y, cam.z], tlw[0])) < 0 && pathOf(g, cam, tlw)) { g.fillStyle = `rgba(255,${Math.round(34 + 30 * (o.brake || 0))},26,0.95)`; g.fill(); }
    }
  }
  // the driver's door, open by o.door (0–1 of about 62°), hinged at its front edge
  function doorOpen(g, cam, st, o) {
    const P = o.P, z = CAR.hw + 0.002, a = 1.08 * o.door, hx = 1.0;
    const way = [[-0.12, 0.3, z], [1.0, 0.3, z], [1.0, 0.97, z], [0.98, 1.0, z], [-0.12, 1.0, z]].map((v) => at(P, v));
    if (dot(dirOf(P, [0, 0, 1]), sub([cam.x, cam.y, cam.z], way[0])) > 0 && pathOf(g, cam, way)) { g.fillStyle = css(lit([0.05, 0.055, 0.065], way[0], dirOf(P, [0, 0, 1]), st)); g.fill(); }
    const rot = (v) => { const dx = v[0] - hx, dz = v[2] - z; return [hx + dx * Math.cos(a), v[1], z - dx * Math.sin(a) + dz]; };
    const panel = [[-0.12, 0.3, z], [1.0, 0.3, z], [1.0, 0.97, z], [-0.12, 0.99, z]].map((v) => at(P, rot(v)));
    const win = [[-0.12, 0.99, z], [0.98, 1.0, z], [0.4, 1.4, z - 0.15], [-0.12, 1.4, z - 0.15]].map((v) => at(P, rot(v)));
    const n = nrm(cross(sub(panel[1], panel[0]), sub(panel[3], panel[0]))), toC = sub([cam.x, cam.y, cam.z], panel[0]), nn = dot(n, toC) > 0 ? n : mul(n, -1);
    const outside = dot(nrm(dirOf(P, [Math.sin(a), 0, Math.cos(a)])), toC) > 0;
    if (pathOf(g, cam, win)) { g.fillStyle = 'rgba(30,36,46,0.5)'; g.fill(); g.strokeStyle = css(lit(o.paint || PAINT, panel[0], nn, st)); g.lineWidth = 3; g.stroke(); }
    if (pathOf(g, cam, panel)) { g.fillStyle = css(lit(outside ? (o.paint || PAINT) : [0.16, 0.17, 0.19], panel[0], nn, st)); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.2; g.stroke(); }
  }
  function drawWheel(g, cam, P, w, o, st) {
    const ax = dirOf(P, [0, 0, 1]), steer = w.wx > 0 ? (o.steer || 0) : 0;
    const axle = steer ? nrm(add(mul(ax, Math.cos(steer)), mul(P.F, Math.sin(steer)))) : ax;
    const u0 = nrm(cross(axle, [0, 1, 0])), v0 = cross(axle, u0), side = dot(axle, sub([cam.x, cam.y, cam.z], w.c)) > 0 ? 1 : -1;
    const ring = (r, off, N = 26) => { const pts = []; for (let i = 0; i < N; i++) { const a = i / N * TAU, p = add(add(w.c, mul(axle, off)), add(mul(u0, Math.cos(a) * r), mul(v0, Math.sin(a) * r))), s = cam.P(p[0], p[1], p[2]); if (!s) return null; pts.push(s); } return pts; };
    const path = (pts) => { g.beginPath(); pts.forEach((s, i) => (i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]))); g.closePath(); };
    const tw = 0.1, back = ring(CAR.wr, -side * tw), front = ring(CAR.wr, side * tw); if (!back || !front) return;
    const tyre = css(lit([0.07, 0.07, 0.075], w.c, mul(axle, side), st));
    g.fillStyle = '#060607'; path(back); g.fill();
    g.fillStyle = '#0b0b0c'; g.beginPath(); for (let i = 0; i < back.length; i++) { const j = (i + 1) % back.length; g.moveTo(back[i][0], back[i][1]); g.lineTo(front[i][0], front[i][1]); g.lineTo(front[j][0], front[j][1]); g.lineTo(back[j][0], back[j][1]); g.closePath(); } g.fill();
    g.fillStyle = tyre; path(front); g.fill();
    const rim = ring(CAR.wr * 0.66, side * tw * 1.03); if (!rim) return;
    g.fillStyle = css(lit([0.75, 0.76, 0.78], w.c, mul(axle, side), st)); path(rim); g.fill();
    const hub = ring(CAR.wr * 0.18, side * tw * 1.05, 12); if (hub) { g.fillStyle = '#2a2b2e'; path(hub); g.fill(); }
    g.strokeStyle = 'rgba(20,20,22,0.85)'; g.lineWidth = Math.max(1, 0.035 * rim[0][2]); g.lineCap = 'round';   // five spokes, turning
    const sc = cam.P(...add(w.c, mul(axle, side * tw * 1.04))); if (!sc) return;
    for (let i = 0; i < 5; i++) { const a = (o.spin || 0) + i / 5 * TAU, p = add(add(w.c, mul(axle, side * tw * 1.04)), add(mul(u0, Math.cos(a) * CAR.wr * 0.6), mul(v0, Math.sin(a) * CAR.wr * 0.6))), s = cam.P(p[0], p[1], p[2]); if (s) { g.beginPath(); g.moveTo(sc[0], sc[1]); g.lineTo(s[0], s[1]); g.stroke(); } }
  }
  // the inside of the cabin, far to near: the back seat, the front seats, the dashboard and the wheel (on the car's left), the people
  function cabin(g, cam, st, o) {
    const P = o.P, items = [], seat = hex(st.seatCol || '#2a2c31'), dash = hex('#1b1c20');
    const f = [];
    f.push(...box(P, -1.05, 0.62, 0, 0.18, 0.2, 0.7, seat));                                  // the back seat's cushion and back
    f.push(...box(P, -1.2, 0.95, 0, 0.06, 0.32, 0.7, seat));
    for (const sd of [-1, 1]) {
      const z = sd * CAR.seatZ;
      f.push(...box(P, -0.2, 0.5, z, 0.28, 0.07, 0.24, seat));                                // a front seat: the cushion
      f.push(...box(P, -0.5, 0.86, z, 0.07, 0.34, 0.23, seat, { d: 0.02 }));                   // its back
      f.push(...box(P, -0.53, 1.29, z, 0.06, 0.1, 0.13, seat, { d: 0.02 }));                   // the head rest
    }
    f.push(...box(P, 0.78, 0.86, 0, 0.2, 0.08, 0.76, dash, { d: -0.1 }));                     // the dashboard
    f.push(...box(P, 0.58, 1.38, 0, 0.015, 0.022, 0.06, [0.22, 0.22, 0.24], { d: -0.2 }));   // the mirror
    items.push(...faceItems(cam, f));
    // the steering wheel: on the driver's side, the car's left (+z), tilted towards the seat
    const wc = at(P, [0.15, 1.03, CAR.seatZ]), wq = cam.toCam(...wc);
    if (wq[2] > NEAR) items.push({ d: wq[2] - 0.15, fn: () => steeringWheel(g, cam, st, P, wc) });
    if (st.cabin) st.cabin(g, cam, P, items);
    drawItems(g, cam, items, st);
  }
  function steeringWheel(g, cam, st, P, c) {
    const n = nrm(add(mul(P.F, -0.82), mul(P.U, 0.57))), u = nrm(cross(n, P.L)), v = P.L;
    const ring = (r) => { const pts = []; for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, p = add(c, add(mul(u, Math.cos(a) * r), mul(v, Math.sin(a) * r))), s = cam.P(...p); if (!s) return null; pts.push(s); } return pts; };
    const o = ring(0.2), i2 = ring(0.165); if (!o || !i2) return;
    g.fillStyle = css(lit([0.30, 0.30, 0.32], c, n, st, 1.4));
    g.beginPath(); o.forEach((s, k) => (k ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]))); g.closePath();
    i2.slice().reverse().forEach((s, k) => (k ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]))); g.closePath(); g.fill('evenodd');
    const hub = cam.P(...c), sp = [cam.P(...add(c, mul(v, 0.16))), cam.P(...add(c, mul(v, -0.16))), cam.P(...add(c, mul(u, -0.16)))];
    if (hub) { g.strokeStyle = css(lit([0.14, 0.14, 0.15], c, n, st, 1.3)); g.lineWidth = Math.max(1.5, 0.04 * hub[2]); g.lineCap = 'round'; for (const s of sp) if (s) { g.beginPath(); g.moveTo(hub[0], hub[1]); g.lineTo(s[0], s[1]); g.stroke(); } g.fillStyle = '#121214'; g.beginPath(); g.arc(hub[0], hub[1], Math.max(2, 0.055 * hub[2]), 0, TAU); g.fill(); }
  }
  // the glass's own look: tinted, with the canopy's panels mirrored in it. o.glassK (0–1) turns the mirror up: the glare's white
  // sheet. The mirror's brightest band moves with where you stand, so it slides off as you step aside.
  function glassSheen(g, cam, st, o, it) {
    const f = it.f, n = it.n, c0 = it.c0; if (!pathOf(g, cam, f.w)) return;
    const vdir = nrm(sub([cam.x, cam.y, cam.z], c0)), refl = sub(mul(n, 2 * dot(n, vdir)), vdir);           // where the glass mirrors from
    const toCan = refl[1] > 0.05 ? (CANOPY.y - c0[1]) / refl[1] : 1e9, hit = add(c0, mul(refl, toCan));
    const under = hit[0] > CANOPY.x0 && hit[0] < CANOPY.x1 && hit[2] > CANOPY.z0 && hit[2] < CANOPY.z1;
    const k0 = clamp(0.16 + 0.55 * (under ? 1 : 0.2) * clamp(refl[1] * 1.8)) * (st.canopy ?? 1), k = clamp(k0 + (f.tag === 'ws' ? (o.glassK || 0) : (o.glassK || 0) * 0.35));
    g.save(); g.clip();
    const a = cam.P(...f.w[0]), b = cam.P(...f.w[2]);
    if (a && b) {
      const q = g.createLinearGradient(a[0], a[1], b[0], b[1]), ph = clamp(0.5 + 0.35 * Math.sin(cam.x * 0.7 + c0[2] * 0.2));
      q.addColorStop(0, `rgba(205,220,240,${(0.10 * k).toFixed(3)})`); q.addColorStop(clamp(ph - 0.18), `rgba(225,236,252,${(0.35 * k).toFixed(3)})`);
      q.addColorStop(ph, `rgba(240,246,255,${(0.8 * k).toFixed(3)})`); q.addColorStop(clamp(ph + 0.2), `rgba(225,236,252,${(0.3 * k).toFixed(3)})`); q.addColorStop(1, `rgba(205,220,240,${(0.12 * k).toFixed(3)})`);
      g.fillStyle = q; g.fillRect(0, 0, W, H);
    }
    const sheet = (f.tag === 'ws' ? 0.8 : 0.42) * (o.glassK || 0);
    if (sheet > 0.003) { g.fillStyle = `rgba(244,247,255,${sheet.toFixed(3)})`; g.fillRect(0, 0, W, H); }
    g.restore();
    g.strokeStyle = 'rgba(10,12,16,0.8)'; g.lineWidth = 1.2; g.stroke();
  }

  // ------------------------------------------------------------------ the scooter and its box (the rider is the film's)
  const SCOOT = hex('#d6cfbf'), BOXC = hex('#a9afb7');                 // a cream scooter with a grey box, so it reads at night
  function scooterFaces(P) {
    const f = [];
    f.push(...box(P, 0, 0.42, 0, 0.62, 0.14, 0.17, SCOOT));                // the floor and the body
    f.push(...box(P, -0.25, 0.68, 0, 0.42, 0.14, 0.18, SCOOT));            // under the seat
    f.push(...box(P, -0.22, 0.86, 0, 0.36, 0.05, 0.16, hex('#16171a')));   // the seat
    f.push(...box(P, 0.52, 0.86, 0, 0.08, 0.36, 0.15, SCOOT));             // the front shield
    f.push(...box(P, 0.56, 1.22, 0, 0.05, 0.05, 0.3, hex('#1a1b1d')));     // the handlebar
    f.push(...box(P, -0.48, 1.15, 0, 0.24, 0.23, 0.24, BOXC, { top: mul(BOXC, 1.1) }));   // the plain insulated box
    return f;
  }
  function drawScooter(g, cam, st, P) {
    const wl = [[-0.5, 0.2, 0], [0.62, 0.2, 0]];
    const items = faceItems(cam, scooterFaces(P));
    for (const w of wl) { const c = at(P, w), q = cam.toCam(...c); if (q[2] > NEAR) items.push({ d: q[2] + 0.02, fn: () => { const ax = dirOf(P, [0, 0, 1]); smallWheel(g, cam, st, c, ax, 0.2); } }); }
    drawItems(g, cam, items, st);
  }
  function smallWheel(g, cam, st, c, axle, r) {
    const u0 = nrm(Math.abs(axle[1]) < 0.9 ? cross(axle, [0, 1, 0]) : cross(axle, [1, 0, 0])), v0 = cross(axle, u0), pts = [];
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, p = add(c, add(mul(u0, Math.cos(a) * r), mul(v0, Math.sin(a) * r))), s = cam.P(...p); if (!s) return; pts.push(s); }
    g.fillStyle = '#0a0a0b'; g.beginPath(); pts.forEach((s, i) => (i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]))); g.closePath(); g.fill();
  }

  window.WORLD = { add, sub, mul, dot, cross, len, nrm, hash, vnoise, pose, at, dirOf, toLocal, hex, css, tm, lit, lightAt, rayOf, faceItems, pathOf, paintFace, drawItems,
    quad, wquad, box, wbox, groundLayer, canopyItems, forecourtFaces, kioskItems, sky, horizonY, farSide, traffic, glowDot, drawCar, lampsOf, drawScooter,
    CAR, CANOPY, POLES, ISLANDS, ISL, KIOSK: { x0: KX0, x1: KX1, z0: KZ0, z1: KZ1, win: WIN }, POL_P, P0 };
})();
