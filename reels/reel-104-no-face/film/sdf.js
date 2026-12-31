// sdf.js: the people in this film are soft solids: a list of simple shapes (tapered capsules, ellipsoids, boxes, lofted
// tubes) melted into each other and turned into a mesh with surface nets. A figure is sculpted again for every pose, so
// there is no skinning and nothing is kept between frames: the mesh is a pure function of its numbers.
//
//   const s = new Solid();  s.cap(a, b, r1, r2, k);  s.ell(c, r, k, {basis});  s.box(c, half, round, k);  s.tube(rings, k)
//   const m = s.mesh({ h: 0.004 })  → { pos, nor, ao, tag, uvw, idx }
//
// k is how softly a shape melts into what came before it (metres). {cut: true} digs instead of adding. {tag: n} marks the
// surface nearest to that shape. Each block of the grid only looks at the shapes that can reach it.

export const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vmul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const vlen = (a) => Math.hypot(a[0], a[1], a[2]);
export const vnorm = (a) => { const l = vlen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const vmix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const CAP = 0, ELL = 1, BOX = 2, TUBE = 3, RAW = 4;
const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

// where the last shape measured was touched: along it (0..length) and round it (cos, sin), for stripes and seams
const HIT = new Float64Array(3), OVER = 0.16;

function dist(type, x, y, z, P, i, want) {
  if (type === CAP) {
    const X = x - P[i], Y = y - P[i + 1], Z = z - P[i + 2], bx = P[i + 3], by = P[i + 4], bz = P[i + 5];
    let h = (X * bx + Y * by + Z * bz) / P[i + 6]; h = h < 0 ? 0 : h > 1 ? 1 : h;
    const u = X - bx * h, v = Y - by * h, w = Z - bz * h, l = Math.sqrt(u * u + v * v + w * w);
    if (want) { const m = Math.sqrt(u * u + w * w) || 1; HIT[0] = h * Math.sqrt(P[i + 6]); HIT[1] = u / m; HIT[2] = w / m; }
    return l - (P[i + 7] + (P[i + 8] - P[i + 7]) * h);
  }
  if (type === ELL) {
    const X = x - P[i], Y = y - P[i + 1], Z = z - P[i + 2], ra = P[i + 12], rb = P[i + 13], rc = P[i + 14];
    const a = (X * P[i + 3] + Y * P[i + 4] + Z * P[i + 5]) * ra, b = (X * P[i + 6] + Y * P[i + 7] + Z * P[i + 8]) * rb, c = (X * P[i + 9] + Y * P[i + 10] + Z * P[i + 11]) * rc;
    const k0 = Math.sqrt(a * a + b * b + c * c), A = a * ra, B = b * rb, D = c * rc, k1 = Math.sqrt(A * A + B * B + D * D);
    if (want) { HIT[0] = b; HIT[1] = a; HIT[2] = c; }
    return k1 < 1e-9 ? -0.05 : k0 * (k0 - 1) / k1;
  }
  if (type === BOX) {
    const X = x - P[i], Y = y - P[i + 1], Z = z - P[i + 2];
    const a = Math.abs(X * P[i + 3] + Y * P[i + 4] + Z * P[i + 5]) - P[i + 12], b = Math.abs(X * P[i + 6] + Y * P[i + 7] + Z * P[i + 8]) - P[i + 13], c = Math.abs(X * P[i + 9] + Y * P[i + 10] + Z * P[i + 11]) - P[i + 14];
    const A = a > 0 ? a : 0, B = b > 0 ? b : 0, D = c > 0 ? c : 0, mx = a > b ? (a > c ? a : c) : (b > c ? b : c);
    if (want) { HIT[0] = Y; HIT[1] = X; HIT[2] = Z; }
    return Math.sqrt(A * A + B * B + D * D) + (mx < 0 ? mx : 0) - P[i + 15];
  }
  // TUBE: P[i] = rings, then 24 numbers for each piece between two rings
  const n = P[i], capr = P[i + 1], sq = P[i + 2] > 2.5; let best = 1e9;
  for (let j = 0, p = i + 3; j < n; j++, p += 24) {
    const X = x - P[p], Y = y - P[p + 1], Z = z - P[p + 2], bx = P[p + 3], by = P[p + 4], bz = P[p + 5], L = P[p + 23];
    const h0 = (X * bx + Y * by + Z * bz) / P[p + 6];
    // inside a tube each piece runs a little past its ring, so two pieces that bend still meet; at its ends it's rounded
    const lo = j === 0 ? 0 : -OVER, hi = j === n - 1 ? 1 : 1 + OVER;
    if ((h0 < lo && j > 0) || (h0 > hi && j < n - 1)) continue;
    const h = h0 < lo ? lo : h0 > hi ? hi : h0, u = X - bx * h0, v = Y - by * h0, w = Z - bz * h0, hr = h < 0 ? 0 : h > 1 ? 1 : h;
    const sx = u * (P[p + 7] + P[p + 10] * hr) + v * (P[p + 8] + P[p + 11] * hr) + w * (P[p + 9] + P[p + 12] * hr);
    const sz = u * (P[p + 13] + P[p + 16] * hr) + v * (P[p + 14] + P[p + 17] * hr) + w * (P[p + 15] + P[p + 18] * hr);
    const rx = P[p + 19] + P[p + 20] * hr, rz = P[p + 21] + P[p + 22] * hr, kx = sx / rx, kz = sz / rz, ax = (h0 - h) * L; let e, k0;
    if (ax === 0 && sq) { const a = Math.abs(kx), b = Math.abs(kz); k0 = Math.cbrt(a * a * a + b * b * b); const g = Math.sqrt((a * a / rx) ** 2 + (b * b / rz) ** 2) / (k0 * k0 || 1); e = k0 < 1e-6 ? -(rx < rz ? rx : rz) : (k0 - 1) / g; }
    else if (ax === 0) { k0 = Math.sqrt(kx * kx + kz * kz); const k1 = Math.sqrt(kx * kx / (rx * rx) + kz * kz / (rz * rz)); e = k1 < 1e-9 ? -(rx < rz ? rx : rz) : k0 * (k0 - 1) / k1; }
    else if (capr < 0.012) {                                              // a cut end: flat, with a small round
      k0 = Math.sqrt(kx * kx + kz * kz); const k1 = Math.sqrt(kx * kx / (rx * rx) + kz * kz / (rz * rz)), o = (k1 < 1e-9 ? -(rx < rz ? rx : rz) : k0 * (k0 - 1) / k1) + capr, a1 = Math.abs(ax);
      e = (o > 0 ? Math.sqrt(o * o + a1 * a1) : Math.max(o, a1)) - capr;
    } else { const ka = ax / capr; k0 = Math.sqrt(kx * kx + kz * kz + ka * ka); const k1 = Math.sqrt(kx * kx / (rx * rx) + kz * kz / (rz * rz) + ka * ka / (capr * capr)); e = k0 * (k0 - 1) / k1; }
    if (e < best) { best = e; if (want) { HIT[0] = P[i + 3 + n * 24 + j] + h * L; const kr = Math.sqrt(kx * kx + kz * kz) || 1; HIT[1] = kx / kr; HIT[2] = kz / kr; } }
  }
  return best;
}

export class Solid {
  constructor() { this.P = []; this.ops = []; this.lo = [1e9, 1e9, 1e9]; this.hi = [-1e9, -1e9, -1e9]; }
  _p(...v) { const i = this.P.length; for (const x of v) this.P.push(x); return i; }
  _grow(p, r) { for (let i = 0; i < 3; i++) { this.lo[i] = Math.min(this.lo[i], p[i] - r); this.hi[i] = Math.max(this.hi[i], p[i] + r); } }
  _op(type, i, k, o) { this.ops.push({ type, i, k: k ?? 0.01, cut: !!o.cut, tag: o.tag ?? 0, at: o.at, r: o.r, fn: o.fn, n: o.n ?? 1, nc: !!o.nc }); return this; }
  cap(a, b, r1, r2 = r1, k = 0.01, o = {}) {
    const d = vsub(b, a);
    if (!o.cut) { this._grow(a, r1); this._grow(b, r2); }
    return this._op(CAP, this._p(...a, ...d, Math.max(1e-9, vdot(d, d)), r1, r2), k, o);
  }
  ell(c, r, k = 0.01, o = {}) {
    const B = o.basis || I3;
    if (!o.cut) this._grow(c, Math.max(...r));
    return this._op(ELL, this._p(...c, ...B[0], ...B[1], ...B[2], 1 / r[0], 1 / r[1], 1 / r[2]), k, o);
  }
  box(c, b, rr = 0.005, k = 0.01, o = {}) {
    const B = o.basis || I3;
    if (!o.cut) this._grow(c, vlen(b));
    return this._op(BOX, this._p(...c, ...B[0], ...B[1], ...B[2], b[0] - rr, b[1] - rr, b[2] - rr, rr), k, o);
  }
  // rings: [{ c: centre, x: side axis, rx, rz }], an ellipse at each; the front axis is made from the spine and x
  tube(rings, k = 0.02, o = {}) {
    const n = rings.length - 1, v = [n, Math.max(0.0015, o.cap ?? 0.0015), o.pow ?? 2], starts = []; let at = 0;
    for (let j = 0; j < n; j++) {
      const A = rings[j], B = rings[j + 1], ba = vsub(B.c, A.c), L2 = Math.max(1e-9, vdot(ba, ba)), y = vnorm(ba);
      const xa = vnorm(vsub(A.x, vmul(y, vdot(A.x, y)))), xb = vnorm(vsub(B.x, vmul(y, vdot(B.x, y)))), za = vcross(xa, y), zb = vcross(xb, y);
      v.push(...A.c, ...ba, L2, ...xa, ...vsub(xb, xa), ...za, ...vsub(zb, za), A.rx, B.rx - A.rx, A.rz, B.rz - A.rz, Math.sqrt(L2));
      starts.push(at); at += Math.sqrt(L2);
      if (!o.cut) { this._grow(A.c, Math.max(A.rx, A.rz)); this._grow(B.c, Math.max(B.rx, B.rz)); }
    }
    return this._op(TUBE, this._p(...v, ...starts), k, o);
  }
  // fn(x, y, z, d) → d: a fold, a dent, a slit. at + r: the ball it works in (left out of blocks it can't reach)
  raw(fn, at, r) { return this._op(RAW, 0, 0, { fn, at, r }); }

  // the distance at a point, using only the shapes in list (or all of them)
  field(P = this.P) {
    const ops = this.ops;
    return (x, y, z, list) => {
      let d = 1e9; const n = list ? list.length : ops.length;
      for (let j = 0; j < n; j++) {
        const o = ops[list ? list[j] : j];
        if (o.type === RAW) { d = o.fn(x, y, z, d); continue; }
        let e = dist(o.type, x, y, z, P, o.i, false); const k = o.k;
        if (o.cut) { e = -e; const q = k - Math.abs(d - e); d = (d > e ? d : e) + (q > 0 ? q * q / (4 * k) : 0); }
        else { const q = k - Math.abs(d - e); d = (d < e ? d : e) - (q > 0 ? q * q / (4 * k) : 0); }
      }
      return d;
    };
  }

  mesh(o = {}) {
    const h = o.h ?? 0.01, pad = (o.pad ?? 0.012) + h * 1.5, P = Float64Array.from(this.P), F = this.field(P), ops = this.ops;
    const lo = o.box ? o.box[0] : this.lo.map((v) => v - pad), hi = o.box ? o.box[1] : this.hi.map((v) => v + pad);
    const nx = Math.max(2, Math.ceil((hi[0] - lo[0]) / h)), ny = Math.max(2, Math.ceil((hi[1] - lo[1]) / h)), nz = Math.max(2, Math.ceil((hi[2] - lo[2]) / h));
    const sx = nx + 1, sy = ny + 1, sz = nz + 1, sxy = sx * sy, G = new Float32Array(sxy * sz).fill(9);
    const B = 6, half = h * B * 0.5 * Math.sqrt(3), reach = half * (o.lip ?? 1.35), live = [], near = [], wide = [], far = 0.075;
    const cull = (x, y, z, d, r) => {
      const l = [];
      for (let j = 0; j < ops.length; j++) {
        const q = ops[j];
        if (q.type === RAW) { if (!q.at || Math.hypot(x - q.at[0], y - q.at[1], z - q.at[2]) < q.r + r) l.push(j); continue; }
        const e = dist(q.type, x, y, z, P, q.i, false);
        if (q.cut ? e < q.k + 2.4 * r + Math.abs(d) : e < Math.max(d, 0) + q.k + 2.4 * r) l.push(j);
      }
      return l;
    };
    for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
      const x = lo[0] + (bx + B / 2) * h, y = lo[1] + (by + B / 2) * h, z = lo[2] + (bz + B / 2) * h, d = F(x, y, z);
      if (Math.abs(d) <= reach) { live.push(bx, by, bz); near.push(cull(x, y, z, d, half)); wide.push(o.noAO ? null : cull(x, y, z, d, half + far)); }
    }
    for (let q = 0, w = 0; q < live.length; q += 3, w++) {
      const x1 = Math.min(nx, live[q] + B), y1 = Math.min(ny, live[q + 1] + B), z1 = Math.min(nz, live[q + 2] + B), L = near[w];
      for (let k = live[q + 2]; k <= z1; k++) for (let j = live[q + 1]; j <= y1; j++) { let i0 = k * sxy + j * sx + live[q]; for (let i = live[q]; i <= x1; i++, i0++) if (G[i0] === 9) G[i0] = F(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h, L); }
    }
    const vid = new Int32Array(sxy * sz).fill(-1), pos = [], blk = [], idx = [], c8 = new Float64Array(8);
    for (let q = 0, w = 0; q < live.length; q += 3, w++) {
      const x1 = Math.min(nx, live[q] + B), y1 = Math.min(ny, live[q + 1] + B), z1 = Math.min(nz, live[q + 2] + B);
      for (let k = live[q + 2]; k < z1; k++) for (let j = live[q + 1]; j < y1; j++) for (let i = live[q]; i < x1; i++) {
        const c = k * sxy + j * sx + i;
        c8[0] = G[c]; c8[1] = G[c + 1]; c8[2] = G[c + sx]; c8[3] = G[c + sx + 1]; c8[4] = G[c + sxy]; c8[5] = G[c + sxy + 1]; c8[6] = G[c + sxy + sx]; c8[7] = G[c + sxy + sx + 1];
        let mask = 0; for (let e = 0; e < 8; e++) if (c8[e] < 0) mask |= 1 << e;
        if (mask === 0 || mask === 255) continue;
        let px = 0, py = 0, pz = 0, n = 0;
        for (let e = 0; e < 24; e += 2) {
          const a = EDGE[e], b = EDGE[e + 1], da = c8[a], db = c8[b];
          if ((da < 0) === (db < 0)) continue;
          const t = da / (da - db);
          px += (a & 1) + ((b & 1) - (a & 1)) * t; py += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; pz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; n++;
        }
        vid[c] = pos.length / 3; blk.push(w);
        pos.push(lo[0] + (i + px / n) * h, lo[1] + (j + py / n) * h, lo[2] + (k + pz / n) * h);
      }
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, d, c, a, c, b); else idx.push(a, b, c, a, c, d); };
    for (let q = 0; q < live.length; q += 3) {
      const x1 = Math.min(nx, live[q] + B), y1 = Math.min(ny, live[q + 1] + B), z1 = Math.min(nz, live[q + 2] + B);
      for (let k = live[q + 2]; k < z1; k++) for (let j = live[q + 1]; j < y1; j++) for (let i = live[q]; i < x1; i++) {
        const c = k * sxy + j * sx + i, s0 = G[c] < 0;
        if (i && j && (s0 !== G[c + sxy] < 0)) quad(vid[c], vid[c - 1], vid[c - 1 - sx], vid[c - sx], !s0);
        if (j && k && (s0 !== G[c + 1] < 0)) quad(vid[c], vid[c - sx], vid[c - sx - sxy], vid[c - sxy], !s0);
        if (i && k && (s0 !== G[c + sx] < 0)) quad(vid[c], vid[c - sxy], vid[c - sxy - 1], vid[c - 1], !s0);
      }
    }
    const nv = pos.length / 3, own = new Int32Array(nv).fill(-1), nor = new Float32Array(nv * 3), ao = new Float32Array(nv).fill(1), tag = new Float32Array(nv), uvw = new Float32Array(nv * 3);
    const e = o.eps ?? h * 0.6, others = o.ao || [], steps = o.aoSteps ?? [0.012, 0.030, 0.065];
    for (let v = 0; v < nv; v++) {
      const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], L = near[blk[v]];
      const a = F(x + e, y - e, z - e, L), b = F(x - e, y - e, z + e, L), c = F(x - e, y + e, z - e, L), d = F(x + e, y + e, z + e, L);
      let gx = a - b - c + d, gy = -a - b + c + d, gz = -a + b - c + d; const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
      nor[v * 3] = gx; nor[v * 3 + 1] = gy; nor[v * 3 + 2] = gz;
      if (!o.noAO) {
        let occ = 0, w = 1; const Lw = wide[blk[v]];
        for (const s of steps) {
          let q = F(x + gx * s, y + gy * s, z + gz * s, Lw);
          for (const f of others) { const g = f(x + gx * s, y + gy * s, z + gz * s); if (g < q) q = g; }
          occ += w * Math.max(0, s - q) / s; w *= 0.8;
        }
        ao[v] = Math.max(0, 1 - occ * (o.aoGain ?? 0.55));
      }
      let bd = 1e9, bo = null, bj = -1;
      for (let j = 0; j < L.length; j++) { const q = ops[L[j]]; if (q.type === RAW || q.cut || q.nc) continue; const g = dist(q.type, x, y, z, P, q.i, false); if (g < bd) { bd = g; bo = q; bj = L[j]; } }
      if (bo) { own[v] = bj; tag[v] = bo.tag; dist(bo.type, x, y, z, P, bo.i, true); uvw[v * 3] = HIT[1] * bo.n; uvw[v * 3 + 1] = HIT[0]; uvw[v * 3 + 2] = HIT[2] * bo.n; }
    }
    if (!o.seams) return { pos: Float32Array.from(pos), nor, ao, tag, uvw, idx: Uint32Array.from(idx) };
    const X = { nor: Array.from(nor), ao: Array.from(ao), tag: Array.from(tag), uvw: Array.from(uvw) }, twin = new Map();
    for (let t = 0; t < idx.length; t += 3) {
      const a = own[idx[t]], b = own[idx[t + 1]], c = own[idx[t + 2]]; if (a === b && b === c) continue;
      const w = b === c ? b : a, q = ops[w]; if (!q) continue;
      for (let k = 0; k < 3; k++) {
        const v = idx[t + k]; if (own[v] === w) continue;
        const key = v * 64 + w; let n = twin.get(key);
        if (n === undefined) { n = pos.length / 3; twin.set(key, n); pos.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); X.nor.push(nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]); X.ao.push(ao[v]); X.tag.push(q.tag); dist(q.type, pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], P, q.i, true); X.uvw.push(HIT[1] * q.n, HIT[0], HIT[2] * q.n); }
        idx[t + k] = n;
      }
    }
    return { pos: Float32Array.from(pos), nor: Float32Array.from(X.nor), ao: Float32Array.from(X.ao), tag: Float32Array.from(X.tag), uvw: Float32Array.from(X.uvw), idx: Uint32Array.from(idx) };
  }
}
const EDGE = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
