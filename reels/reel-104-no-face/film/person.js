// person.js: a whole person from a pose. bones() turns the pose into joints (two-bone reach for arms and legs), and the
// clothes, hands and hair are sculpted round them (sdf.js), again for every frame: cloth meets cloth, an elbow bends, a hand
// closes, and there's no rubber skin. The head is sculpted once for each expression and then only turned.
// Person space: metres, y up, z the way the person faces, x to their left. Angles in degrees.
import { Solid, vadd, vsub, vmul, vdot, vcross, vlen, vnorm, vmix } from './sdf.js';
import { headSolid, HEAD, EYE } from './head.js';
import { THREE, V3, lin, solidGeo, cloth, skin, eyeball, hair } from './paint.js';

const RAD = Math.PI / 180;
export const rot = (yaw = 0, pitch = 0, roll = 0) => {                  // turn left, nod down, lean to the right; as three axes
  const cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), cx = Math.cos(pitch * RAD), sx = Math.sin(pitch * RAD), cz = Math.cos(roll * RAD), sz = Math.sin(roll * RAD);
  const Rx = [[1, 0, 0], [0, cx, sx], [0, -sx, cx]], Rz = [[cz, sz, 0], [-sz, cz, 0], [0, 0, 1]], Ry = [[cy, 0, -sy], [0, 1, 0], [sy, 0, cy]];
  return mul(Ry, mul(Rx, Rz));
};
export const app = (R, v) => [R[0][0] * v[0] + R[1][0] * v[1] + R[2][0] * v[2], R[0][1] * v[0] + R[1][1] * v[1] + R[2][1] * v[2], R[0][2] * v[0] + R[1][2] * v[1] + R[2][2] * v[2]];
export const mul = (A, B) => [app(A, B[0]), app(A, B[1]), app(A, B[2])];
const at = (b, v) => vadd(b.o, app(b.R, v));

export const WOMAN = { hipY: 0.925, waist: 0.130, chest: 0.300, neck: 0.462, head: 0.128, sh: 0.143, shY: -0.040, arm: 0.278, fore: 0.236, hipW: 0.088, thigh: 0.415, shin: 0.405, foot: 0.235, girth: 1, hand: 1 };
export const MAN = { hipY: 0.985, waist: 0.140, chest: 0.325, neck: 0.500, head: 0.136, sh: 0.172, shY: -0.040, arm: 0.305, fore: 0.262, hipW: 0.090, thigh: 0.440, shin: 0.435, foot: 0.265, girth: 1.05, hand: 1.10 };

// two bones from a to a target, bending towards pole
export function reach(a, target, l1, l2, pole) {
  let d = vsub(target, a), L = vlen(d); const M = (l1 + l2) * 0.9985; if (L > M) { d = vmul(d, M / L); L = M; }
  const n = vnorm(d), p0 = vsub(pole, vmul(n, vdot(pole, n))), p = vnorm(vlen(p0) < 1e-5 ? [0, 0, -1] : p0);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return { mid: vadd(a, vadd(vmul(n, x), vmul(p, h))), end: vadd(a, d) };
}

// pose → joints. pose: { hip:{x,y,z,yaw,pitch,roll}, spine:{…}, neck:{…}, head:{…}, L:{hand,pole,f,n,fingers}, R:{…}, legL:{foot,pole,yaw,pitch}, legR:{…} }
// hand: where the wrist goes; f: the way the fingers point; n: the way the palm faces (all in person space)
export function bones(p, B = WOMAN) {
  const e = (a) => rot(a?.yaw, a?.pitch, a?.roll), h = p.hip || {}, b = {};
  b.hip = { o: [h.x || 0, B.hipY + (h.y || 0), h.z || 0], R: e(h) };
  const sp = p.spine || {}, half = rot((sp.yaw || 0) / 2, (sp.pitch || 0) / 2, (sp.roll || 0) / 2);
  b.waist = { o: at(b.hip, [0, B.waist, 0.004]), R: mul(b.hip.R, half) };
  b.chest = { o: at(b.waist, [0, B.chest - B.waist, 0.004]), R: mul(b.waist.R, half) };
  b.neck = { o: at(b.chest, [0, B.neck - B.chest, -0.022]), R: mul(b.chest.R, e(p.neck)) };
  b.head = { o: at(b.neck, [0, B.head, 0.030]), R: mul(b.neck.R, e(p.head)) };
  const shrug = p.shrug || 0;
  for (const [k, q] of [['L', 1], ['R', -1]]) {
    const a = p[k] || {}, S = at(b.chest, [q * (B.sh + (a.shX || 0)), B.neck - B.chest + B.shY + shrug + (a.shY || 0), -0.018 + (a.shZ || 0)]);
    const rest = [q * (B.sh + 0.075), B.hipY - 0.04, 0.06], tgt = a.hand || app(b.hip.R, rest);
    const r = reach(S, tgt, B.arm, B.fore, a.pole || [q * 0.55, -0.3, -0.9]);
    const f = a.f ? vnorm(a.f) : vnorm(vsub(r.end, r.mid)), n0 = a.n || [-q, 0, 0], n = vnorm(vsub(n0, vmul(f, vdot(n0, f)))), l = q > 0 ? vcross(n, f) : vcross(f, n);
    b['arm' + k] = { S, E: r.mid, W: r.end, f, n, l, fingers: a.fingers || RELAX, q };
    const g = p['leg' + k] || {}, H = at(b.hip, [q * B.hipW, -0.035, 0]), ft = g.foot || [q * (B.hipW + 0.012), 0.075, 0];
    const kr = reach(H, ft, B.thigh, B.shin, g.pole || app(b.hip.R, [q * 0.10, 0, 1]));
    b['leg' + k] = { H, K: kr.mid, A: kr.end, R: rot(g.yaw ?? q * 6, g.pitch || 0, 0), q };
  }
  return b;
}

// ------------------------------------------------------------------ hands. Each finger: [spread, knuckle, middle, tip] in degrees of bend
export const RELAX = { i: [3, 20, 26, 14], m: [0, 26, 30, 16], r: [-3, 30, 32, 18], p: [-7, 32, 32, 18], t: [38, 0.38, 14, 12] };
export const FLAT = { i: [4, 6, 8, 5], m: [0, 5, 8, 5], r: [-4, 6, 8, 5], p: [-10, 8, 9, 5], t: [46, 0.20, 4, 4] };
export const FIST = { i: [0, 76, 94, 50], m: [0, 80, 96, 52], r: [0, 82, 96, 52], p: [-2, 82, 94, 50], t: [30, 0.95, 52, 46] };
export const PINCH = { i: [2, 44, 40, 20], m: [0, 54, 50, 28], r: [-2, 60, 58, 32], p: [-5, 62, 58, 32], t: [42, 0.80, 14, 10] };
export const GRIP = { i: [2, 58, 84, 38], m: [0, 64, 88, 42], r: [0, 68, 90, 44], p: [-3, 70, 88, 44], t: [74, 0.62, 6, -4] };     // round a handle, thumb along it
export const PHONE = { i: [6, 26, 34, 18], m: [1, 34, 38, 20], r: [-3, 38, 40, 22], p: [-8, 40, 40, 22], t: [50, 0.70, 12, 8] };
export const SHEET = { i: [6, 56, 46, 16], m: [1, 60, 48, 18], r: [-4, 64, 50, 18], p: [-10, 68, 50, 18], t: [26, 0.95, 16, 8] };      // round the edge of a page: thumb this side, fingers that side
export const mixHand = (A, B, t) => Object.fromEntries(Object.keys(A).map((k) => [k, A[k].map((v, i) => v + (B[k][i] - v) * t)]));
const FING = { i: [0.0260, 0.0845, 0.0400, 0.0235, 0.0188, 0.0086], m: [0.0062, 0.0885, 0.0438, 0.0268, 0.0196, 0.0088], r: [-0.0134, 0.0845, 0.0404, 0.0250, 0.0192, 0.0083], p: [-0.0304, 0.0760, 0.0314, 0.0186, 0.0170, 0.0073] };

export function hand(s, arm, size = 1, k = 1) {
  const { W, f, n, l, fingers: F } = arm, z = size, P = (a, b, c) => vadd(W, vadd(vadd(vmul(l, a * z), vmul(f, b * z)), vmul(n, c * z)));
  s.tube([{ c: P(0, -0.045, 0), x: l, rx: 0.0250 * z, rz: 0.0190 * z }, { c: P(0, 0.004, 0), x: l, rx: 0.0262 * z, rz: 0.0188 * z }, { c: P(-0.001, 0.046, -0.001), x: l, rx: 0.0375 * z, rz: 0.0160 * z }, { c: P(-0.002, 0.082, -0.002), x: l, rx: 0.0405 * z, rz: 0.0118 * z }], 0.008 * z, { cap: 0.006 });
  s.ell(P(0.0215, 0.0330, 0.0085), [0.0165 * z, 0.0290 * z, 0.0140 * z], 0.012 * z, { basis: [l, f, n] });
  s.ell(P(-0.0245, 0.0330, 0.0065), [0.0130 * z, 0.0280 * z, 0.0120 * z], 0.012 * z, { basis: [l, f, n] });
  for (const j of ['i', 'm', 'r', 'p']) {
    const [bx, by, l1, l2, l3, r] = FING[j], [sp, a1, a2, a3] = F[j]; let o = P(bx, by, -0.003), a = 0;
    const side = Math.sin(sp * RAD), up = Math.cos(sp * RAD), fd = vadd(vmul(f, up), vmul(l, side));
    [[l1, a1, r * 1.02, r * 0.97], [l2, a2, r * 0.97, r * 0.90], [l3, a3, r * 0.90, r * 0.78]].forEach(([len, da, ra, rb], q) => {
      a += da; const d = vadd(vmul(fd, Math.cos(a * RAD)), vmul(n, Math.sin(a * RAD))), e = vadd(o, vmul(d, len * z));
      s.cap(o, e, ra * z, rb * z, q === 0 ? 0.0100 * z * k : 0.0090 * z);
      if (q < 2) s.ell(vadd(e, vmul(vadd(vmul(fd, -Math.sin(a * RAD)), vmul(n, Math.cos(a * RAD))), -rb * 0.20 * z)), [rb * 0.98 * z, rb * 0.98 * z, rb * 0.98 * z], 0.010 * z);        // knuckle
      else { const out = vadd(vmul(fd, Math.sin(a * RAD)), vmul(n, -Math.cos(a * RAD))), c = vadd(vadd(o, vmul(d, len * z * 0.70)), vmul(out, rb * 0.80 * z)), sd = vcross(d, out); s.ell(c, [rb * 0.66 * z, rb * 0.95 * z, rb * 0.34 * z], 0.0006 * z, { basis: [sd, d, out], tag: 1 }); }
      o = e;
    });
  }
  const [ab, op, t1, t2] = F.t, c = vnorm(vadd(vadd(vmul(l, -0.62), vmul(n, 0.62)), vmul(f, 0.25)));
  const d0 = vnorm(vadd(vadd(vmul(l, Math.sin(ab * RAD)), vmul(f, Math.cos(ab * RAD))), vmul(n, op)));
  const turn = (d, a) => { const s1 = vnorm(vsub(c, vmul(d, vdot(c, d)))); return vadd(vmul(d, Math.cos(a * RAD)), vmul(s1, Math.sin(a * RAD))); };
  let o = P(0.0190, 0.0200, 0.0070); const e0 = vadd(o, vmul(d0, 0.0400 * z)), d1 = turn(d0, t1), e1 = vadd(e0, vmul(d1, 0.0305 * z)), d2 = turn(d1, t2), e2 = vadd(e1, vmul(d2, 0.0235 * z));
  s.cap(o, e0, 0.0125 * z, 0.0100 * z, 0.0120 * z); s.cap(e0, e1, 0.0098 * z, 0.0086 * z, 0.0035 * z); s.cap(e1, e2, 0.0088 * z, 0.0070 * z, 0.0040 * z);
  { const pn = vnorm(vsub(c, vmul(d2, vdot(c, d2)))), out = vmul(pn, -1), m = vadd(vadd(e1, vmul(d2, 0.0165 * z)), vmul(out, 0.0066 * z)); s.ell(m, [0.0056 * z, 0.0078 * z, 0.0026 * z], 0.0006 * z, { basis: [vcross(d2, out), d2, out], tag: 1 }); }
  return s;
}

// ------------------------------------------------------------------ clothes
const noise = (() => { const h = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1440662683); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  return (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, e = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = e * e * (3 - 2 * e), L = (a, b, t) => a + (b - a) * t;
    return L(L(L(h(i, j, k), h(i + 1, j, k), u), L(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), L(L(h(i, j, k + 1), h(i + 1, j, k + 1), u), L(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w); }; })();
const ridge = (x, y, z) => { const n = noise(x, y, z); return 1 - Math.abs(2 * n - 1); };
export { noise, ridge };

// folds across a bent joint and slack along a limb: a ripple in the limb's own frame
function limbFolds(s, a, b, r, amp, seed, bend = 0) {
  const ax = vsub(b, a), L = vlen(ax), y = vnorm(ax);
  s.raw((x, Y, z, d) => {
    if (d > 0.02 || d < -0.02) return d;
    const X = x - a[0], Yy = Y - a[1], Z = z - a[2], u = (X * y[0] + Yy * y[1] + Z * y[2]) / L; if (u < -0.12 || u > 1.12) return d;
    const fade = Math.min(1, Math.max(0, (u + 0.12) / 0.2)) * Math.min(1, Math.max(0, (1.12 - u) / 0.14)), w = (Math.exp(-Math.pow((u - 0.86) / 0.26, 2)) * bend + 0.35) * fade;
    return d - amp * w * (1.15 * ridge(X * 13 + seed + u * L * 9, Yy * 13 - u * L * 16, Z * 13) - 0.55 + 0.35 * (noise(X * 40 + seed, Yy * 22, Z * 40) - 0.5));
  }, vmix(a, b, 0.5), L * 0.5 + r + 0.03);
}

// a sleeve: shoulder → elbow → wrist, wider than the arm, with an open cuff
export function sleeve(s, A, o = {}) {
  const r = o.r ?? [0.050, 0.044, 0.039], stop = o.stop ?? 0.93, W = vmix(A.E, A.W, stop), side = vnorm(vcross(vsub(A.E, A.S), vsub(A.W, A.E)));
  const bend = 1 - vdot(vnorm(vsub(A.E, A.S)), vnorm(vsub(A.W, A.E)));
  const x = vlen(vcross(vsub(A.E, A.S), vsub(A.W, A.E))) < 1e-4 ? [1, 0, 0] : side;
  s.tube([{ c: A.S, x, rx: r[0], rz: r[0] }, { c: A.E, x, rx: r[1], rz: r[1] * 1.04 }], o.k ?? 0.022, { cap: r[0] * 0.95, tag: o.tag, n: o.n ?? 11 });
  s.ell(A.E, [r[1] * 1.02, r[1] * 1.02, r[1] * 1.02], 0.02, { nc: true });
  s.tube([{ c: A.E, x, rx: r[1], rz: r[1] * 1.04 }, { c: W, x, rx: r[2], rz: r[2] * 0.94 }], 0.022, { cap: 0.004, tag: o.tag, n: o.n ?? 11 });
  if (o.fold !== 0) { limbFolds(s, A.S, A.E, r[0], (o.fold ?? 1) * 0.0055, 3.1 + A.q, bend); limbFolds(s, A.W, A.E, r[1], (o.fold ?? 1) * 0.0055, 7.7 + A.q, bend); }
}

// the pyjama jacket (or a shirt): soft shoulders, an open collar
export function jacket(s, b, B = WOMAN, o = {}) {
  const g = B.girth * (o.loose ?? 1), X = (k) => b[k].R[0], ring = (k, y, rx, rz, z = 0) => ({ c: at(b[k], [0, y, z]), x: X(k), rx: rx * g, rz: rz * g }), hem = o.hem ?? 0.10, n = B.neck - B.chest;
  s.tube([ring('hip', -hem, 0.172, 0.128), ring('hip', 0.02, 0.166, 0.124), ring('waist', 0.02, 0.146, 0.108), ring('chest', -0.06, 0.146, 0.114, 0.004), ring('chest', 0.045, 0.142, 0.104, -0.002), ring('chest', n - 0.056, 0.122, 0.082, -0.014), ring('chest', n - 0.026, 0.082, 0.066, -0.020), ring('neck', 0.004, 0.060, 0.058, -0.006)], 0.02, { cap: 0.004, n: o.n ?? 30, pow: 3 });
  if (o.bust) for (const q of [1, -1]) s.ell(at(b.chest, [q * 0.058, -0.022, 0.066]), [0.056, 0.060, 0.046 * o.bust], 0.045, { nc: true });
  for (const k of ['L', 'R']) { const A = b['arm' + k]; s.cap(at(b.chest, [A.q * 0.040, n - 0.024, -0.020]), vadd(A.S, app(b.chest.R, [-A.q * 0.004, 0.002, 0])), 0.032 * g, 0.043 * g, 0.030, { nc: true }); sleeve(s, A, o.sleeve || {}); }
  const sd = o.seed ?? 1;
  s.raw((x, y, z, d) => (d > 0.02 || d < -0.02 ? d : d - (o.fold ?? 1) * 0.0068 * (ridge(x * 7 + sd + y * 2.2, y * 3.4 + 2.2, z * 7) - 0.62 + 0.5 * (ridge(x * 15 + y * 9, y * 6 + sd, z * 15) - 0.6))), b.chest.o, 0.62);
}
// a V neck cut straight into the front; yb: where it ends, hw: half its width at the neck (in the chest's own space)
const VN = { yb: 0.006, yn: 0.128, hw: 0.060 };
export function vneck(s, b, o = {}) { const { yb, yn, hw } = { ...VN, ...o }, R = b.chest.R, c = b.chest.o, sl = hw / (yn - yb), k = 1 / Math.hypot(1, sl);
  s.raw((x, y, z, d) => { const X = x - c[0], Y = y - c[1], Z = z - c[2], u = X * R[0][0] + Y * R[0][1] + Z * R[0][2], v = X * R[1][0] + Y * R[1][1] + Z * R[1][2], w = X * R[2][0] + Y * R[2][1] + Z * R[2][2]; const e = Math.min(((v - yb) * sl - Math.abs(u)) * k, w + 0.012); return d > e ? d : e; }, at(b.chest, [0, 0.08, 0.05]), 0.20); }
export function piping(s, b, o = {}) {
  const { yb, yn, hw } = { ...VN, ...o }, F = o.on, r = 0.0032, C = (x, y, z) => at(b.chest, [x, y, z]), dir = b.chest.R[2];
  const onto = (x, y) => { let z = 0.20; for (let i = 0; i < 60; i++) { const p = C(x, y, z), d = F(p[0], p[1], p[2]); if (d < 0.0008) break; z -= Math.max(0.0012, d * 0.7); if (z < -0.02) break; } return z; };
  for (const q of [1, -1]) { const P = []; for (let i = 0; i <= 9; i++) { const t = i / 9, y = yb + (yn - yb) * t, x = q * (hw * t + 0.0030); P.push(C(x, y, onto(x + q * 0.004, y) + 0.0010)); } for (let i = 0; i < 9; i++) s.cap(P[i], P[i + 1], r, r, 0.001); }
  { const P = []; for (let i = 0; i <= 6; i++) { const y = yb - 0.002 - i * 0.040; P.push(C(0, y, onto(0.004, y) + 0.0004)); } for (let i = 0; i < 6; i++) s.cap(P[i], P[i + 1], r * 0.8, r * 0.8, 0.001); }
  for (const y of [-0.030, -0.110, -0.190]) s.ell(C(0.013, y, onto(0.013, y) + 0.0022), [0.0088, 0.0088, 0.0042], 0.001, { basis: b.chest.R });
}
export function collar(s, b, B = WOMAN, o = {}) {
  const w = o.w ?? 0.024, t = o.t ?? 0.0075, N = (x, y, z) => at(b.neck, [x, y, z]), C = (x, y, z) => at(b.chest, [x, y, z]);
  for (const q of [1, -1]) {
    s.tube([{ c: N(q * -0.006, 0.008, -0.066), x: [0, 1, 0.1], rx: w, rz: t }, { c: N(q * 0.052, 0.006, -0.046), x: [q * 0.25, 1, 0.1], rx: w, rz: t }, { c: N(q * 0.079, -0.008, 0.004), x: vnorm([q * 0.6, 0.8, 0.1]), rx: w, rz: t }, { c: C(q * 0.077, 0.106, 0.066), x: vnorm([q * 0.85, 0.5, 0.15]), rx: w * 1.15, rz: t }], 0.004, { cap: 0.005 });
    s.tube([{ c: C(q * 0.077, 0.110, 0.064), x: vnorm([q * 0.9, 0.42, 0.1]), rx: w * 1.10, rz: t }, { c: C(q * 0.071, 0.060, 0.113), x: vnorm([q, 0.1, -0.2]), rx: w * 1.40, rz: t }, { c: C(q * 0.024, -0.018, 0.137), x: vnorm([q, 0, -0.1]), rx: w * 0.40, rz: t }], 0.004, { cap: 0.005 });
  }
}
// the skin inside an open collar
export function chestSkin(s, b) {
  s.tube([{ c: at(b.chest, [0, -0.02, 0.004]), x: b.chest.R[0], rx: 0.130, rz: 0.098 }, { c: at(b.chest, [0, 0.10, -0.008]), x: b.chest.R[0], rx: 0.120, rz: 0.080 }, { c: at(b.neck, [0, 0.0, 0.0]), x: b.neck.R[0], rx: 0.058, rz: 0.056 }, { c: at(b.neck, [0, 0.055, 0.010]), x: b.neck.R[0], rx: 0.049, rz: 0.050 }], 0.02);
  for (const q of [1, -1]) s.cap(at(b.chest, [q * 0.016, 0.106, 0.066]), at(b.chest, [q * 0.074, 0.124, 0.044]), 0.0075, 0.0070, 0.016);
}
export const opening = (s, b, w = 0.074, y = 0.004) => s.cap(at(b.chest, [0, y, 0.150]), at(b.neck, [0, 0.050, 0.078]), 0.002, w, 0.006, { cut: true });

// ------------------------------------------------------------------ hair, in head space
export function bob(s, o = {}) {
  const m = o.mess ?? 0, L = o.len ?? 0.098, part = o.part ?? -0.018, sw = o.swing || 0;
  s.ell([0, 0.050, -0.022], [0.0890, 0.0950, 0.1060], 0.01); s.ell([0, -0.006, -0.050], [0.0830, 0.0900, 0.0720], 0.03);
  for (const q of [1, -1]) s.tube([{ c: [q * 0.058, 0.086, 0.012], x: [1, 0, 0], rx: 0.019, rz: 0.046 }, { c: [q * 0.0760, 0.044, 0.018], x: [1, 0, 0], rx: 0.0190, rz: 0.050 }, { c: [q * 0.0845, -0.014, 0.012], x: [1, 0, 0], rx: 0.0180, rz: 0.050 }, { c: [q * 0.0870 + sw, -0.014 - L * 0.55, 0.010], x: [1, 0, 0.06 * q], rx: 0.0190, rz: 0.049 }, { c: [q * 0.0850 + sw * 1.7, -0.014 - L, 0.012], x: [1, 0, 0.10 * q], rx: 0.0180, rz: 0.046 }], 0.024, { cap: 0.005 });
  s.tube([{ c: [0, 0.02, -0.096], x: [1, 0, 0], rx: 0.070, rz: 0.026 }, { c: [0, -0.050, -0.092], x: [1, 0, 0], rx: 0.076, rz: 0.028 }, { c: [0, -0.014 - L * 0.96, -0.080], x: [1, 0, 0], rx: 0.074, rz: 0.024 }], 0.03, { cap: 0.006 });
  if (o.fringe !== 0) { s.ell([0, -0.044, 0.108], [0.0600, 0.1120, 0.0610], 0.006, { cut: true }); for (const [x1, y1, z1, x2, y2, z2, r] of [[-0.046, 0.086, 0.062, -0.068, 0.040, 0.054, 0.0165], [0.030, 0.094, 0.068, 0.066, 0.046, 0.057, 0.0165]]) { s.cap([part, 0.122, 0.036], [x1, y1, z1], 0.0140, r, 0.014); s.cap([x1, y1, z1], [x2, y2, z2], r, r * 0.8, 0.014); } }
  else s.ell([0, -0.030, 0.104], [0.0555, 0.0940, 0.0580], 0.010, { cut: true });
  if (m) { for (const [x0, x1, y1, x2, y2, r] of [[part, -0.006, 0.082, 0.004, 0.036, 0.0036], [part + 0.004, 0.014, 0.090, 0.028, 0.050, 0.0028]]) { s.cap([x0, 0.116, 0.056], [x1, y1, 0.0905], r, r, 0.004); s.cap([x1, y1, 0.0905], [x2, y2, 0.0945], r, r * 0.35, 0.002); }
    for (const [x, y, z, dx, dy, r] of [[0.026, 0.142, -0.010, 0.020, 0.013 * m, 0.0085], [0.040, 0.134, -0.012, 0.024, 0.006 * m, 0.0080], [-0.064, 0.104, 0.000, -0.018, 0.008 * m, 0.0080]]) s.cap([x, y - 0.010, z], [x + dx, y + dy, z - 0.006], r, 0.0012, 0.006); }
  s.raw((x, y, z, d) => { if (d > 0.015 || d < -0.015) return d; const a = Math.atan2(x, z - 0.01); return d + 0.0034 * (noise(a * 8 + 9, y * 6 + a, 4) - 0.5); }, [0, 0, 0], 0.4);
  return s;
}

// a head with its hair and eyes as one group; expression keys as in head.js. Cached: a face at rest is sculpted once
const HEADS = new Map();
export function makeHead(o) {
  const key = JSON.stringify([o.sculpt, o.hq]); let m = HEADS.get(key);
  if (!m) { m = solidGeo(headSolid(o.sculpt).mesh({ h: o.hq ?? 0.0036 })); HEADS.set(key, m); if (HEADS.size > 260) HEADS.delete(HEADS.keys().next().value); }
  return m;
}
export const setM = (obj, bone) => { const R = bone.R, o = bone.o; obj.matrixAutoUpdate = false; obj.matrix.set(R[0][0], R[1][0], R[2][0], o[0], R[0][1], R[1][1], R[2][1], o[1], R[0][2], R[1][2], R[2][2], o[2], 0, 0, 0, 1); obj.matrixWorldNeedsUpdate = true; };
export { at, HEAD, EYE };

// ------------------------------------------------------------------ outdoor clothes
// a long wool coat, cut to the shoulders, falling straight. swing moves the skirt of it
export function coat(s, b, B = WOMAN, o = {}) {
  const g = B.girth * (o.loose ?? 1.06), hemY = o.hem ?? 0.47, X = b.hip.R[0], n = B.neck - B.chest, ring = (k, y, rx, rz, z = 0) => ({ c: at(b[k], [0, y, z]), x: b[k].R[0], rx: rx * g, rz: rz * g });
  const sw = o.swing || [0, 0], low = (t, rx, rz) => ({ c: vadd(b.hip.o, [sw[0] * t * t, -hemY * t, sw[1] * t * t + 0.004]), x: X, rx: rx * g, rz: rz * g });
  s.tube([low(1, 0.206 + (o.spread || 0), 0.172), low(0.5, 0.188, 0.152), ring('hip', 0.02, 0.172, 0.134), ring('waist', 0.02, 0.152, 0.120), ring('chest', -0.05, 0.154, 0.126, 0.002), ring('chest', 0.045, 0.150, 0.114, -0.002), ring('chest', n - 0.054, 0.130, 0.092, -0.014), ring('chest', n - 0.022, 0.088, 0.074, -0.020), ring('neck', 0.010, 0.066, 0.064, -0.006)], 0.02, { cap: 0.004, n: 1, pow: 3 });
  for (const k of ['L', 'R']) { const A = b['arm' + k]; s.cap(at(b.chest, [A.q * 0.040, n - 0.020, -0.020]), vadd(A.S, app(b.chest.R, [-A.q * 0.004, 0.002, 0])), 0.036 * g, 0.047 * g, 0.028, { nc: true }); sleeve(s, A, { r: [0.0545 * g, 0.0485 * g, 0.0440 * g], stop: 0.95, fold: 1, n: 1 }); }
  for (const k of ['L', 'R']) { const G = b['leg' + k]; const dy = Math.max(0.05, G.H[1] - G.K[1]), te = Math.max(0.3, Math.min(1, (hemY - 0.115) / Math.max(dy, 0.30))); s.cap(vmix(G.H, G.K, 0.2), vmix(G.H, G.K, te), 0.094, 0.090, 0.05, { nc: true }); }
  const F = b.hip.R[2]; s.cap(vadd(vadd(b.hip.o, vmul(F, 0.195)), [sw[0] + 0.012, -hemY - 0.02, sw[1]]), vadd(vadd(b.hip.o, vmul(F, 0.150 * g)), [0.012, -0.10, 0]), 0.026 + (o.open || 0), 0.001, 0.008, { cut: true });
  // the skirt hangs in long soft folds that open towards the hem
  const H = b.hip.o; s.raw((x, y, z, d) => { if (d > 0.02 || d < -0.02) return d; const t = (H[1] - y) / hemY, a = Math.atan2(x - H[0], z - H[2]); const sk = t > 0 ? 0.0075 * Math.min(1, t * 1.3) * Math.sin(a * 9 + 1.4 * noise(a * 2 + 5, y * 2, 1)) : 0; return d + sk - 0.0062 * (ridge(x * 6.5 + 3 + y * 1.6, y * 2.8 + 1.2, z * 6.5) - 0.62 + 0.4 * (ridge(x * 14 + y * 8, y * 6 + 4, z * 14) - 0.6)); }, b.waist.o, 0.95);
}
// the collar and lapels, and buttons down the front
export function lapels(s, b, B = WOMAN) {
  const g = B.girth * 1.06, n = B.neck - B.chest, C = (x, y, z) => at(b.chest, [x * g, y, z * g + 0.012]), N = (x, y, z) => at(b.neck, [x, y, z]);
  for (const q of [1, -1]) {
    s.tube([{ c: N(q * -0.004, 0.018, -0.070), x: [0, 1, 0.15], rx: 0.029, rz: 0.0075 }, { c: N(q * 0.054, 0.014, -0.044), x: vnorm([q * 0.3, 1, 0.1]), rx: 0.029, rz: 0.0075 }, { c: N(q * 0.076, -0.006, 0.010), x: vnorm([q * 0.7, 0.75, 0.1]), rx: 0.030, rz: 0.0075 }, { c: C(q * 0.074, n - 0.060, 0.070), x: vnorm([q * 0.95, 0.30, 0]), rx: 0.030, rz: 0.0075 }], 0.004, { cap: 0.005 });
    s.tube([{ c: C(q * 0.066, n - 0.066, 0.078), x: vnorm([q, 0.10, -0.15]), rx: 0.034, rz: 0.0075 }, { c: C(q * 0.066, 0.034, 0.110), x: vnorm([q, 0.0, -0.2]), rx: 0.041, rz: 0.0075 }, { c: C(q * 0.026, -0.070, 0.128), x: vnorm([q, 0, -0.05]), rx: 0.014, rz: 0.0070 }], 0.004, { cap: 0.005 });
  }
}
export function buttons(s, b, B = WOMAN) { const g = B.girth * 1.06; for (const [k, y, z] of [['chest', -0.095, 0.127], ['waist', -0.015, 0.126], ['hip', -0.060, 0.143]]) s.ell(at(b[k], [0.030, y, z * g]), [0.0115, 0.0115, 0.0055], 0.001, { basis: b[k].R }); }
export const openNeck = (s, b, B = WOMAN) => s.cap(at(b.chest, [0, -0.070, 0.165]), at(b.neck, [0, 0.060, 0.070]), 0.010, 0.082, 0.004, { cut: true });
// what's under the coat: a shirt front with a turned-down collar, and maybe a tie; or a roll-neck
export function shirtFront(s, b, B = WOMAN, o = {}) {
  const g = B.girth, n = B.neck - B.chest; s.tube([{ c: at(b.chest, [0, -0.10, 0.006]), x: b.chest.R[0], rx: 0.120 * g, rz: 0.098 * g }, { c: at(b.chest, [0, 0.05, 0.000]), x: b.chest.R[0], rx: 0.120 * g, rz: 0.088 * g }, { c: at(b.chest, [0, n - 0.030, -0.014]), x: b.chest.R[0], rx: 0.080 * g, rz: 0.066 * g }, { c: at(b.neck, [0, 0.006, -0.002]), x: b.neck.R[0], rx: 0.058 * g, rz: 0.058 * g }], 0.02, { cap: 0.004 });
  if (o.roll) s.tube([{ c: at(b.neck, [0, -0.005, 0]), x: b.neck.R[0], rx: 0.062 * g, rz: 0.062 * g }, { c: at(b.neck, [0, 0.050, 0.010]), x: b.neck.R[0], rx: 0.058 * g, rz: 0.058 * g }], 0.008, { cap: 0.010 });
  else for (const q of [1, -1]) s.tube([{ c: at(b.neck, [q * 0.050 * g, 0.034, -0.026]), x: vnorm([q * 0.25, 1, 0.1]), rx: 0.018, rz: 0.0045 }, { c: at(b.neck, [q * 0.052 * g, 0.022, 0.026]), x: vnorm([q * 0.45, 1, 0.25]), rx: 0.020, rz: 0.0045 }, { c: at(b.neck, [q * 0.022, -0.008, 0.066 * g]), x: vnorm([q * 0.7, 0.7, 0.2]), rx: 0.016, rz: 0.0045 }], 0.003, { cap: 0.003 });
}
export function tie(s, b, B = WOMAN) { const g = B.girth, P = (y, z) => at(b.chest, [0, y, z * g]), n = B.neck - B.chest; s.tube([{ c: P(n - 0.030, 0.062), x: b.chest.R[0], rx: 0.014, rz: 0.010 }, { c: P(n - 0.056, 0.078), x: b.chest.R[0], rx: 0.009, rz: 0.007 }, { c: P(0.02, 0.098), x: b.chest.R[0], rx: 0.021, rz: 0.006 }, { c: P(-0.12, 0.106), x: b.chest.R[0], rx: 0.026, rz: 0.006 }], 0.004, { cap: 0.004 }); }
// a thick scarf wound twice, up over where a mouth would be; the tail hangs and swings
export function scarf(s, b, o = {}) {
  const up = o.up ?? 1, N = (x, y, z) => at(b.neck, [x, y, z]), turn = (y, r, rz, w, t, ph, dz) => { const R = []; for (let i = 0; i <= 15; i++) { const a = ph + i / 14 * Math.PI * 2; R.push({ c: N(Math.sin(a) * r, y + 0.010 * Math.sin(a * 2 + 1) + 0.014 * Math.cos(a), dz + Math.cos(a) * rz), x: [0, 1, 0], rx: w, rz: t }); } s.tube(R, 0.010, { cap: 0.010 }); };
  turn(0.008, 0.090, 0.092, 0.046, 0.026, 0.4, 0.012); turn(0.050 + 0.020 * up, 0.088, 0.104, 0.050, 0.024, 2.9, 0.026 + 0.012 * up); if (up > 0.5) s.ell(N(0, 0.056, 0.078), [0.066, 0.052, 0.050], 0.020);
  const sw = o.tail || [0, 0, 0], T = [N(0.045, 0.010, 0.100), at(b.chest, [0.058, 0.010, 0.168]), vadd(at(b.chest, [0.064, -0.13, 0.180]), vmul(sw, 0.35)), vadd(at(b.chest, [0.062, -0.29, 0.176]), sw)];
  s.tube([{ c: T[0], x: [1, 0, 0], rx: 0.040, rz: 0.018 }, { c: T[1], x: [1, 0, 0], rx: 0.045, rz: 0.015 }, { c: T[2], x: [1, 0, 0], rx: 0.050, rz: 0.013 }, { c: T[3], x: [1, 0, 0], rx: 0.053, rz: 0.012 }], 0.012, { cap: 0.004 });
  s.raw((x, y, z, d) => (d > 0.015 || d < -0.015 ? d : d + 0.0045 * (noise(x * 26, y * 48, z * 26) - 0.5)), b.neck.o, 0.55);
}
// a knitted hat pulled down to the brow, in head space
export function hat(s, o = {}) {
  const dn = o.down ?? 1, by = 0.036 - 0.012 * dn; s.ell([0, 0.056, -0.020], [0.0930, 0.0860, 0.1060], 0.01); s.ell([0, 0.118, -0.044], [0.0560, 0.0340, 0.0600], 0.05);
  const R = []; for (let i = 0; i <= 17; i++) { const a = i / 16 * Math.PI * 2; R.push({ c: [Math.sin(a) * 0.0850, by + 0.020 * Math.cos(a), -0.020 + Math.cos(a) * 0.0990], x: [0, 1, 0], rx: 0.0290, rz: 0.0125 }); } s.tube(R, 0.006, { cap: 0.010 });
  s.raw((x, y, z, d) => (d > 0.012 || d < -0.012 ? d : d + 0.0013 * Math.sin(Math.atan2(x, z + 0.02) * 52)), [0, 0.05, 0], 0.3);
}
// what shows of the hair under a hat: two falls and the back
export function hatHair(s, o = {}) {
  const L = o.len ?? 0.100; for (const q of [1, -1]) s.tube([{ c: [q * 0.0735, 0.040, 0.012], x: [1, 0, 0], rx: 0.0125, rz: 0.044 }, { c: [q * 0.0790, -0.018, 0.010], x: [1, 0, 0], rx: 0.0155, rz: 0.047 }, { c: [q * 0.0790, -0.018 - L * 0.55, 0.006], x: [1, 0, 0], rx: 0.0180, rz: 0.046 }, { c: [q * 0.0660, -0.018 - L, 0.012], x: [1, 0, 0.2 * q], rx: 0.0130, rz: 0.038 }], 0.02, { cap: 0.012 });
  s.tube([{ c: [0, 0.03, -0.090], x: [1, 0, 0], rx: 0.066, rz: 0.022 }, { c: [0, -0.050, -0.088], x: [1, 0, 0], rx: 0.071, rz: 0.026 }, { c: [0, -0.018 - L * 0.92, -0.074], x: [1, 0, 0], rx: 0.062, rz: 0.022 }], 0.03, { cap: 0.012 });
  s.raw((x, y, z, d) => { if (d > 0.015 || d < -0.015) return d; const a = Math.atan2(x, z - 0.01); return d + 0.0050 * (noise(a * 9 + 9, y * 7 + a, 4) - 0.5) + 0.0024 * (noise(a * 24, y * 12, 8) - 0.5); }, [0, 0, 0], 0.4); return s;
}
export function glasses(R, o = {}) {                             // sunglasses, folded open, in head space (geom.js room)
  const c = o.col ?? 0x17181a; for (const q of [1, -1]) { R.arc([q * 0.0325, 0, 0], [1, 0, 0], [0, 0.86, 0], 0.0265, 0, 360, 0.0044, c, 'gloss', 22, 6); R.quad([q * 0.0325 - 0.0230, -0.0175, 0], [q * 0.0325 + 0.0230, -0.0175, 0], [q * 0.0325 + 0.0230, 0.0190, 0], [q * 0.0325 - 0.0230, 0.0190, 0], 0x0c0d10, 'gloss'); R.wire([[q * 0.058, 0.010, -0.002], [q * 0.074, 0.011, -0.012], [q * 0.078, 0.006, -0.085], [q * 0.076, -0.016, -0.108]], 0.0024, c, 'gloss', 6); }
  R.wire([[-0.0075, 0.006, 0.002], [0, 0.009, 0.004], [0.0075, 0.006, 0.002]], 0.0024, c, 'gloss', 6); }
// trousers and boots
export function legs(s, b, B = WOMAN, o = {}) { const r = o.r ?? [0.076, 0.056, 0.047]; for (const k of ['L', 'R']) { const G = b['leg' + k], W = vmix(G.K, G.A, o.stop ?? 0.92); s.cap(G.H, G.K, r[0], r[1], 0.03, { n: o.n ?? 14 }); s.cap(G.K, W, r[1], r[2], 0.02, { n: o.n ?? 14 }); limbFolds(s, G.A, G.K, r[1], 0.005, 5 + G.q, 0.6); } if (o.seat !== 0) s.ell(at(b.hip, [0, -0.02, -0.01]), [0.165 * B.girth, 0.120, 0.128 * B.girth], 0.05, { nc: true }); }
export function shoes(s, b, B = WOMAN, o = {}) { const L = B.foot * 1.06, h = o.shaft ?? 0.13; for (const k of ['L', 'R']) { const G = b['leg' + k], P = (x, y, z) => vadd(G.A, app(G.R, [x, y, z])); { const up = vnorm(vsub(G.K, G.A)); s.cap(P(0, 0.0, -0.010), vadd(P(0, 0, -0.012), vmul(up, h)), 0.040, 0.050, 0.02); } s.tube([{ c: P(0, -0.040, -0.052), x: G.R[0], rx: 0.034, rz: 0.030 }, { c: P(0, -0.034, 0.030), x: G.R[0], rx: 0.036, rz: 0.040 }, { c: P(0, -0.044, L * 0.42), x: G.R[0], rx: 0.044, rz: 0.029 }, { c: P(0, -0.052, L * 0.66), x: G.R[0], rx: 0.036, rz: 0.019 }], 0.02, { cap: 0.020 }); s.box(P(0, -0.070, 0.046), [0.040, 0.008, L * 0.51], 0.006, 0.006, { basis: G.R, tag: 1 }); } }

// ------------------------------------------------------------------ one person, dressed. build(pose) returns a group in person space
export class Person {
  constructor(o) {
    this.o = o; this.B = { ...(o.man ? MAN : WOMAN), ...(o.body || {}) }; this.g = new THREE.Group(); const c = o.colours || {};
    this.m = { skin: skin(o.skin ?? 0xd6a184, { head: 1, creases: o.creases, beard: o.beard, face: o.faceless ? 0 : 1, brow: o.brow ?? o.hair ?? 0x2e1f17, lip: o.lip ?? 0xb2615a, lipA: o.lipA ?? (o.man ? 0.30 : 0.62), stubble: o.stubble ?? (o.man ? 0.35 : 0), age: o.age ?? 0.4, browT: o.browT ?? (o.man ? 1.35 : 1) }), hands: skin(o.skin ?? 0xd6a184, { face: 0 }),
      top: cloth(c.top ?? 0x2b3a55, c.stripe ? { stripe: c.stripe, stripes: 1, stripeW: c.stripeW ?? 0.62 } : { pat: c.pat, col2: c.col2 }), under: cloth(c.under ?? 0xe4ded0), tie: cloth(c.tie ?? 0x6a2230), scarf: cloth(c.scarf ?? 0xc22f26, { rough: 0.24 }), hat: cloth(c.hat ?? 0x33424a, { rough: 0.22 }), legs: cloth(c.legs ?? 0x32363d, c.legStripe ? { stripe: c.legStripe, stripes: 1, stripeW: 0.62 } : {}), shoes: cloth(c.shoes ?? 0x2a211d, { tagCol: 0x15110f }), hair: hair(o.hair ?? 0x2b1d16, { shine: o.shine ?? 0x7a5a44 }), eye: [1, -1].map(() => eyeball(o.iris ?? 0x4a3426)) };
    this.head = new THREE.Group(); this.hairG = new THREE.Group(); this.head.add(this.hairG); this.body = new THREE.Group(); this.g.add(this.body, this.head); this.dyn = [];
    if (o.hairdo !== null) { const H = new Solid(); (o.hairdo || (o.hat ? hatHair : bob))(H, o.hairOpt || {}); this.hairG.add(new THREE.Mesh(solidGeo(H.mesh({ h: o.hairH ?? 0.0042 })), this.m.hair)); }
    if (o.hat) { const H = new Solid(); hat(H, o.hat); this.hatM = new THREE.Mesh(solidGeo(H.mesh({ h: 0.0040 })), this.m.hat); this.head.add(this.hatM); }
    if (!o.faceless) for (const [i, k] of [[0, 1], [1, -1]]) { const m = this.m.eye[i]; m.uniforms.uC.value.set(k * EYE.x, EYE.y, EYE.z); this.head.add(new THREE.Mesh(solidGeo(new Solid().ell([k * EYE.x, EYE.y, EYE.z], [EYE.r, EYE.r, EYE.r], 0.001).mesh({ h: 0.0016, noAO: true })), m)); }
    this.face = new THREE.Mesh(new THREE.BufferGeometry(), this.m.skin); this.head.add(this.face);
  }
  // the light where this person stands (six sides, from the light simulator)
  amb(cube, gain = 1) { const v = cube.map((c) => V3(...c.map((x) => x * gain))); for (const m of [...Object.values(this.m).flat()]) m.uniforms.uAmb = { value: v }; this.g.traverse((o) => { if (o.isMesh && o.material.uniforms?.uAmb) o.material.uniforms.uAmb = { value: v }; }); return this; }
  _add(solid, mat, h, ao) { const f = ao.filter((s) => s !== solid).map((s) => { const F = s.field(); return (x, y, z) => (x < s.lo[0] - 0.08 || x > s.hi[0] + 0.08 || y < s.lo[1] - 0.08 || y > s.hi[1] + 0.08 || z < s.lo[2] - 0.08 || z > s.hi[2] + 0.08 ? 1 : F(x, y, z)); }); const m = new THREE.Mesh(solidGeo(solid.mesh({ h, ao: f, seams: mat === this.m.top || mat === this.m.legs })), mat); this.body.add(m); this.dyn.push(m); return m; }
  pose(p, q = {}) {
    const o = this.o, B = this.B, b = this.b = bones(p, B), k = q.k ?? o.k ?? 1; for (const m of this.dyn) { this.body.remove(m); m.geometry.dispose(); } this.dyn = [];
    const parts = []; const S = (fn) => { const s = new Solid(); fn(s); return s; };
    if (o.wear === 'coat') { parts.push([S((s) => { coat(s, b, B, { ...(o.coat || {}), ...(p.coat || {}) }); if (o.shirt) openNeck(s, b, B); }), 'top', 0.0095]); if (o.lapels !== false) parts.push([S((s) => lapels(s, b, B)), 'top', 0.0052]); parts.push([S((s) => buttons(s, b, B)), 'shoes', 0.0040]); if (o.shirt) { parts.push([S((s) => shirtFront(s, b, B, o.shirt)), 'under', 0.0056]); if (o.shirt.tie) parts.push([S((s) => tie(s, b, B)), 'tie', 0.0050]); } }
    else parts.push([S((s) => { jacket(s, b, B, { bust: o.man ? 0 : 0.7, ...(o.top || {}) }); if (o.open !== false) vneck(s, b, o.vneck); }), 'top', 0.0085]);
    if (o.piping) { const on = parts[0][0].field(); parts.push([S((s) => piping(s, b, { ...o.vneck, on })), 'under', 0.0020]); } else if (o.collar !== false && o.wear !== 'coat') parts.push([S((s) => collar(s, b, B, o.collar || {})), 'under', 0.0034]);
    if (o.scarf) parts.push([S((s) => scarf(s, b, { ...o.scarf, ...(p.scarf || {}) })), 'scarf', 0.0068]);
    else parts.push([S((s) => chestSkin(s, b)), 'hands', 0.0070]);
    if (o.legs !== false) parts.push([S((s) => legs(s, b, B, o.legOpt || {})), 'legs', 0.0095]);
    if (o.shoes !== false && o.legs !== false) parts.push([S((s) => shoes(s, b, B, o.shoeOpt || {})), 'shoes', 0.0070]);
    const all = parts.map((x) => x[0]); for (const [s, m, h] of parts) this._add(s, this.m[m], h * k, all);
    for (const K of ['L', 'R']) if (!(p[K] && p[K].hide)) { const s = S((z) => hand(z, b['arm' + K], B.hand)); this._add(s, this.m.hands, (q.hand ?? 0.0040) * k, all.slice(0, 2)); }
    { const z = o.headScale ?? 1.04; setM(this.head, { R: b.head.R.map((v) => vmul(v, z)), o: b.head.o }); } if (p.hairSwing) { this.hairG.rotation.set(...p.hairSwing); }
    const e = { ...(o.sculpt || {}), ...(p.face || {}), face: o.faceless ? 0 : 1 }; for (const z in e) if (typeof e[z] === 'number') e[z] = Math.round(e[z] * 200) / 200;
    this.face.geometry = makeHead({ sculpt: e, hq: (q.face ?? 0.0036) * k });
    const H = { ...HEAD, ...e }, u = this.m.skin.uniforms, my = -0.0600 - H.long * 0.5, sm = H.smile, mw = 0.0240 * H.mouthW * (1 + 0.12 * H.wide + 0.16 * sm - 0.16 * H.press);
    u.uMouth.value.set(my, mw, my + sm * 0.0056 - 0.0004, H.open); u.uLids.value.set(0.0058 * H.lidU, 0.0046 * H.lidL, o.man ? 0.7 : 1, 0); u.uBrow.value.x = H.browUp; u.uBrow.value.y = H.browIn; u.uPaint.value.y = H.lips * (1 - 0.45 * H.press);
    const gz = p.gaze || [0, 0]; for (const m of this.m.eye) { m.uniforms.uGaze.value.set(Math.sin(gz[0] * RAD) * Math.cos(gz[1] * RAD), Math.sin(gz[1] * RAD), Math.cos(gz[0] * RAD) * Math.cos(gz[1] * RAD)); m.uniforms.uUp.value = 0.0058 * H.lidU; }
    return b;
  }
}
