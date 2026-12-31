// people.js: the town. Each person is sculpted once, standing, out of clay (sdf.js), then posed by their joints: say where
// the hands, feet and eyes go, and the elbows and knees are worked out. Metres. In a person's own space they face +z,
// their left hand is at +x, and the ground between their feet is the origin.
import * as THREE from 'three';
import { paint, shine, mesh, ball, tube, col, clamp, lerp, smooth, rnd } from './kit3.js';
import { sph, ell, cap, rope, box, melt, cut, both, grow, gown, wob, skin, lin, mixc } from './sdf.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = (v) => [v.x, v.y, v.z];
const F1 = { g: { fine: 1 } };
const CL = { g: { fine: 0.55 } };
const mats = new Map(); const clay = (hex, side) => { const k = hex + (side || 0); if (!mats.has(k)) mats.set(k, paint(hex, { own: true, side: side || THREE.FrontSide })); return mats.get(k); };
// skin keeps a little of its own colour in the shade, so that nobody turns into somebody else when a light goes behind them
const GLOW = { emit: '#8a5638', power: 0.20 }, vcMat = paint('#ffffff', { own: true, vc: true, ...GLOW }), skins = new Map(), flesh = (hex) => { if (!skins.has(hex)) skins.set(hex, paint(hex, { own: true, ...GLOW })); return skins.get(hex); };     // (a paint of its own: the bears' skin is somebody else's hair)

// a bone's frame: Y along it, Z as near as it can be to the hint
function frame(o, dir, hint, out = new THREE.Matrix4()) { const y = dir.clone().normalize(), z = hint.clone().addScaledVector(y, -hint.dot(y)); if (z.lengthSq() < 1e-8) z.set(y.y, y.z, y.x).addScaledVector(y, -(y.x * y.y + y.y * y.z + y.z * y.x)); z.normalize(); const x = V().crossVectors(y, z); return out.makeBasis(x, y, z).setPosition(o); }
/** two bones from a to t (lengths l1, l2), the joint pushed towards `pole` */
function bend(a, t, l1, l2, pole) { const d = t.clone().sub(a); let L = d.length(); const mx = (l1 + l2) * 0.9985; if (L > mx) { d.multiplyScalar(mx / L); L = mx; } L = Math.max(L, Math.abs(l1 - l2) + 1e-3); const u = d.clone().normalize(), c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), h = l1 * Math.sqrt(Math.max(0, 1 - c * c)), p = pole.clone().addScaledVector(u, -pole.dot(u)); if (p.lengthSq() < 1e-8) p.set(0, 0, 1).addScaledVector(u, -u.z); p.normalize(); return { mid: a.clone().addScaledVector(u, l1 * c).addScaledVector(p, h), end: a.clone().addScaledVector(u, L) }; }

/** the way a hand points: where it was asked to, but never further from the forearm than a wrist goes (radians) */
function wrist(fd, pd, max) { const c = clamp(fd.dot(pd), -1, 1), a = Math.acos(c); if (a <= max) return pd; const side = pd.clone().addScaledVector(fd, -c); if (side.lengthSq() < 1e-8) return fd.clone(); return fd.clone().multiplyScalar(Math.cos(max)).addScaledVector(side.normalize(), Math.sin(max)); }
const BONES = ['pelvis', 'chest', 'neck', 'head', 'uaL', 'faL', 'hdL', 'uaR', 'faR', 'hdR', 'thL', 'shL', 'ftL', 'thR', 'shR', 'ftR'], BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
const CHAIN = { spine: ['pelvis', 'chest', 'neck', 'head'], armL: ['chest', 'uaL', 'faL', 'hdL'], armR: ['chest', 'uaR', 'faR', 'hdR'], legL: ['pelvis', 'thL', 'shL', 'ftL'], legR: ['pelvis', 'thR', 'shR', 'ftR'] };

/** where the joints are when they stand still. h: height; b: build */
function restJoints(h, b) {
  const s = b.sh ?? 0.19, hp = b.hp ?? 0.09, k = h / 1.75, hd = b.head ?? 1, J = {};
  J.hip = V(0, 0.94 * k, 0); J.waist = V(0, 1.07 * k, 0); J.nb = V(0, (b.nb ?? 1.475) * k, -0.012 * k); J.hc = V(0, h - 0.128 * hd, 0.014 * k); J.top = V(0, h, 0.012 * k);
  const sy = (b.sy ?? 1.372) * k, ua = 0.285 * k * (b.arm ?? 1), fa = 0.255 * k * (b.arm ?? 1), an = 0.34;
  for (const q of ['L', 'R']) { const e = q === 'L' ? 1 : -1; J['s' + q] = V(e * s, sy, -0.008); const d = V(e * Math.sin(an), -Math.cos(an), 0); J['e' + q] = J['s' + q].clone().addScaledVector(d, ua); J['w' + q] = J['e' + q].clone().addScaledVector(d, fa); J['h' + q] = J['w' + q].clone().addScaledVector(d, 0.17 * k); J['p' + q] = V(e * hp, 0.90 * k, 0); J['k' + q] = V(e * hp * 1.02, 0.485 * k, 0.005); J['a' + q] = V(e * hp * 1.04, 0.075 * k, -0.02 * k); J['t' + q] = V(e * hp * 1.10, 0.03 * k, 0.16 * k); }
  J.len = { ua, fa, th: J.pL.distanceTo(J.kL), sh: J.kL.distanceTo(J.aL), k, hd }; return J;
}
function frames(J, H) {   // joints + hints → a matrix for every bone
  const M = {}; const f = (n, a, b, hint) => { M[n] = frame(a, b.clone().sub(a), hint); };
  f('pelvis', J.hip, J.waist, H.pelvis); f('chest', J.waist, J.nb, H.chest); f('neck', J.nb, J.hc, H.neck); M.head = frame(J.hc, H.headUp, H.head);
  for (const q of ['L', 'R']) { f('ua' + q, J['s' + q], J['e' + q], H['ua' + q]); f('fa' + q, J['e' + q], J['w' + q], H['fa' + q]); f('hd' + q, J['w' + q], J['h' + q], H['hd' + q]); f('th' + q, J['p' + q], J['k' + q], H['th' + q]); f('sh' + q, J['k' + q], J['a' + q], H['sh' + q]); f('ft' + q, J['a' + q], J['t' + q], H['ft' + q]); }
  return M;
}
const restHints = () => { const z = V(0, 0, 1), H = { pelvis: z, chest: z, neck: z, head: z, headUp: V(0, 1, 0) }; for (const q of ['L', 'R']) for (const n of ['ua', 'fa', 'hd', 'th', 'sh']) H[n + q] = z; H.ftL = H.ftR = V(0, 1, 0); return H; };

// ---------------------------------------------------------------- heads. Origin: between the ears
function headSDF(o) {
  const w = o.wide ?? 1, j = o.jaw ?? 1, n = o.nose ?? 1, kid = o.kid;
  if (kid) return { f: cut(0.012, melt(0.026, ell(0, 0.034, -0.012, 0.078, 0.086, 0.090), ell(0, -0.030, 0.016, 0.0595, 0.066, 0.064), ell(0, -0.079, 0.038, 0.024, 0.018, 0.024), sph(0.037, -0.036, 0.048, 0.026), sph(-0.037, -0.036, 0.048, 0.026), cap([-0.028, 0.020, 0.070], [0.028, 0.020, 0.070], 0.010)), ell(0.0295, -0.002, 0.096, 0.019, 0.013, 0.018), ell(-0.0295, -0.002, 0.096, 0.019, 0.013, 0.018)), nose: melt(0.008, cap([0, 0.002, 0.079], [0, -0.022, 0.0905], 0.0062, 0.0098), sph(0.0082, -0.0245, 0.0830, 0.0066), sph(-0.0082, -0.0245, 0.0830, 0.0066), ell(0, -0.0495, 0.0795, 0.0165, 0.0050, 0.0080), ell(0, -0.0585, 0.0785, 0.0140, 0.0055, 0.0080)), ears: 0.079, eyeY: -0.002, eyeZ: 0.0725, eyeX: 0.0295, eyeR: 0.0128, mouth: [-0.0540, 0.0830, 0.0165], brow: [0.0195, 0.0835] };
  return { f: cut(0.011, melt(0.022, ell(0, 0.036, -0.016, 0.076 * w, 0.090, 0.095), ell(0, -0.030, 0.014, 0.0585 * w, 0.076, 0.064), ell(0, -0.092, 0.038, 0.033 * w * j, 0.024 * j, 0.032), ell(0.040 * w * j, -0.070, 0.006, 0.022, 0.030, 0.034), ell(-0.040 * w * j, -0.070, 0.006, 0.022, 0.030, 0.034), cap([-0.036, 0.022, 0.071], [0.036, 0.022, 0.071], 0.0115), ell(0.043 * w, -0.017, 0.050, 0.018, 0.013, 0.022, 0.35), ell(-0.043 * w, -0.017, 0.050, 0.018, 0.013, 0.022, -0.35), ell(0, -0.056, 0.068, 0.024, 0.020, 0.016)), ell(0.0305, 0.001, 0.099, 0.021, 0.0145, 0.021), ell(-0.0305, 0.001, 0.099, 0.021, 0.0145, 0.021), ell(0.040 * w, -0.052, 0.078, 0.012, 0.024, 0.016), ell(-0.040 * w, -0.052, 0.078, 0.012, 0.024, 0.016)), nose: melt(0.009, cap([0, 0.014, 0.080], [0, -0.024, 0.100 + 0.006 * n], 0.0075, 0.0125 * n), sph(0.0105 * n, -0.028, 0.088, 0.0078 * n), sph(-0.0105 * n, -0.028, 0.088, 0.0078 * n), ell(0, -0.0525, 0.0850, 0.0215, 0.0045, 0.0085), ell(0, -0.0625, 0.0840, 0.0185, 0.0055, 0.0085)), ears: 0.079 * w, eyeY: 0.000, eyeZ: 0.0740, eyeX: 0.0305, eyeR: 0.0118, mouth: [-0.0572, 0.0905, 0.0215], brow: [0.0190, 0.0865] };
}
const HAIR = {
  short: (S) => cut(0.010, melt(0.02, ell(0, 0.044, -0.020, 0.084, 0.094, 0.098), ell(0, 0.090, 0.020, 0.062, 0.034, 0.060)), box(0, -0.055, 0.085, 0.066, 0.110, 0.085, 0.03), box(0, -0.10, 0, 0.2, 0.052, 0.2, 0.01)),
  bald: (S) => cut(0.010, ell(0, 0.022, -0.022, 0.085, 0.078, 0.092), box(0, 0.10, 0.03, 0.2, 0.052, 0.2, 0.02), box(0, -0.02, 0.09, 0.2, 0.2, 0.085, 0.02), box(0, -0.10, 0, 0.2, 0.052, 0.2, 0.01)),
  mop: (S) => wob(cut(0.012, melt(0.03, ell(0, 0.048, -0.018, 0.096, 0.098, 0.104), ell(0.02, 0.100, 0.035, 0.062, 0.030, 0.052, 0.2), ell(-0.045, 0.080, 0.045, 0.040, 0.026, 0.040, -0.3)), box(0, -0.060, 0.090, 0.070, 0.110, 0.080, 0.03), box(0, -0.10, 0, 0.2, 0.050, 0.2, 0.01)), (x, y, z) => 0.0045 * Math.sin(x * 95 + z * 40) * Math.sin(y * 70 + x * 30 + 1)),
  bob: (S) => cut(0.010, melt(0.03, ell(0, 0.040, -0.018, 0.096, 0.096, 0.104), ell(0.064, -0.045, -0.005, 0.034, 0.062, 0.060), ell(-0.064, -0.045, -0.005, 0.034, 0.062, 0.060), ell(0, -0.05, -0.07, 0.08, 0.062, 0.05)), box(0, -0.050, 0.095, 0.052, 0.115, 0.085, 0.03), box(0, -0.16, 0, 0.2, 0.050, 0.2, 0.01)),
  bun: (S) => melt(0.012, cut(0.010, ell(0, 0.040, -0.018, 0.086, 0.094, 0.100), box(0, -0.055, 0.085, 0.064, 0.115, 0.085, 0.03), box(0, -0.11, 0, 0.2, 0.052, 0.2, 0.01)), sph(0, 0.125, -0.060, 0.045)),
};
// three beards worth a barber's time. each hangs from in front of the ears, over the chin, down the chest; `hair` combs it
const comb = (f, amp, fx, wave) => (x, y, z) => { const d = clamp((-y - 0.02) / 0.10); return f(x - wave * Math.sin(y * 27) * d, y, z) + amp * d * Math.sin(x * fx + 2.2 * Math.sin(y * 24) + z * 30); };
const lip = (w) => [ell(w, -0.045, 0.098, w * 1.15, 0.0135, 0.018, -0.30), ell(-w, -0.045, 0.098, w * 1.15, 0.0135, 0.018, 0.30)], face0 = () => ell(0, 0.012, 0.088, 0.060, 0.062, 0.060), slit = () => ell(0, -0.0600, 0.105, 0.017, 0.0055, 0.03);
const BEARD = {
  long: () => comb(cut(0.006, melt(0.012, cut(0.008, gown([[-0.400, 0.007, 0.010, 0.215], [-0.300, 0.040, 0.030, 0.175], [-0.190, 0.082, 0.050, 0.118], [-0.095, 0.098, 0.066, 0.060], [-0.035, 0.084, 0.058, 0.024], [0.020, 0.074, 0.028, 0.0]], 0), face0()), ...lip(0.026)), slit()), 0.0052, 130, 0.016),
  bush: () => comb(cut(0.006, melt(0.012, cut(0.008, gown([[-0.310, 0.050, 0.030, 0.170], [-0.235, 0.112, 0.055, 0.135], [-0.130, 0.134, 0.074, 0.076], [-0.050, 0.108, 0.064, 0.026], [0.020, 0.077, 0.030, 0.0]], 0), face0()), ...lip(0.030)), slit()), 0.0070, 92, 0.0),
  fork: () => comb(cut(0.006, melt(0.012, cut(0.008, melt(0.020, gown([[-0.170, 0.084, 0.044, 0.080], [-0.090, 0.100, 0.066, 0.055], [-0.035, 0.084, 0.058, 0.024], [0.020, 0.074, 0.028, 0.0]], 0), cap([0.040, -0.150, 0.100], [0.056, -0.380, 0.205], 0.044, 0.007), cap([-0.040, -0.150, 0.100], [-0.056, -0.380, 0.205], 0.044, 0.007)), face0()), ...lip(0.028)), slit()), 0.0050, 118, 0.010),
  full: () => cut(0.010, melt(0.03, ell(0, -0.092, 0.030, 0.062, 0.050, 0.052), ell(0, -0.165, 0.040, 0.054, 0.075, 0.036), ell(0.055, -0.050, 0.022, 0.020, 0.048, 0.034), ell(-0.055, -0.050, 0.022, 0.020, 0.048, 0.034), ell(0.018, -0.043, 0.086, 0.024, 0.010, 0.014, -0.35), ell(-0.018, -0.043, 0.086, 0.024, 0.010, 0.014, 0.35)), ell(0, -0.0590, 0.100, 0.017, 0.0055, 0.03)),
  tache: () => melt(0.010, ell(0.019, -0.043, 0.0905, 0.025, 0.0095, 0.013, -0.28), ell(-0.019, -0.043, 0.0905, 0.025, 0.0095, 0.013, 0.28)),
};

/** a hand; origin at the wrist, fingers along +y, the palm faces +z. kind: open | rest | grip */
const HANDS = new Map();
function handGeo(kind, k) {
  const key = kind + k; if (HANDS.has(key)) return HANDS.get(key); const q = (x, y, z) => [x * k, y * k, z * k], P = [];
  P.push(box(0, 0.050 * k, 0, 0.036 * k, 0.046 * k, 0.013 * k, 0.012 * k), cap(q(0, -0.03, 0), q(0, 0.03, 0), 0.023 * k, 0.026 * k));
  const curl = { open: 0.05, rest: 0.55, grip: 1.5 }[kind], sp = { open: 0.10, rest: 0.02, grip: 0 }[kind];
  [-0.027, -0.009, 0.009, 0.027].forEach((x, i) => { let p = V(x, 0.092, 0), a = 0; const L = [0.036, 0.040, 0.038, 0.030][3 - i] * (i === 0 ? 1.05 : 1), pts = [[p.x * k, p.y * k, p.z * k, 0.0095 * k]]; for (let s = 0; s < 2; s++) { a += curl * (s ? 1.1 : 0.7); p = p.clone().add(V((x / 0.027) * sp * L, Math.cos(a) * L, Math.sin(a) * L)); pts.push([p.x * k, p.y * k, p.z * k, (0.0092 - 0.0014 * s) * k]); } P.push(rope(pts, 0.004 * k)); });
  P.push(rope(kind === 'open' ? [[...q(-0.030, 0.030, 0.004), 0.012 * k], [...q(-0.062, 0.060, 0.010), 0.0105 * k], [...q(-0.078, 0.092, 0.012), 0.0085 * k]] : [[...q(-0.028, 0.030, 0.006), 0.012 * k], [...q(-0.044, 0.062, 0.026), 0.0105 * k], [...q(-0.034, 0.088, 0.040), 0.0085 * k]], 0.006 * k));
  const g = skin(melt(0.008 * k, ...P), [-0.10 * k, -0.045 * k, -0.045 * k], [0.06 * k, 0.20 * k, 0.095 * k], 0.0050 * k); HANDS.set(key, g); return g;
}

let BOX = null; const boxGeo = (k) => (BOX = BOX || skin(melt(0.02, ell(0, 0.105, 0.012, 0.066, 0.082, 0.064), ell(-0.050, 0.075, 0.030, 0.026, 0.044, 0.030), cap([0, -0.035, 0], [0, 0.03, 0], 0.040, 0.043)), [-0.11, -0.09, -0.08], [0.09, 0.21, 0.11], 0.0085));
const GEO = new Map();
/**
 * o: { h, build: {sh, hp, belly, …}, skin, hair, hairCol, beard, beardCol, kid, top, sleeve ('long' | 'rolled'), legs, shoe, coat: {…}, apron, … }
 */
export function person(o = {}) {
  const G = new THREE.Group(), h = o.h ?? 1.75, b = o.build || {}, J = restJoints(h, b), k = J.len.k, R0 = frames(J, restHints()), bones = BONES.map(() => { const q = new THREE.Bone(); q.matrixAutoUpdate = false; q.matrixWorldAutoUpdate = false; return q; });
  const skel = new THREE.Skeleton(bones, BONES.map((n) => R0[n].clone().invert())), hair = o.hairCol || '#3a2a20', skinC = o.skin || '#d2a07c';
  const chainPts = { spine: [J.hip, J.waist, J.nb, J.hc, J.top], armL: [J.nb, J.sL, J.eL, J.wL, J.hL], armR: [J.nb, J.sR, J.eR, J.wR, J.hR], legL: [J.hip, J.pL, J.kL, J.aL, J.tL], legR: [J.hip, J.pR, J.kR, J.aR, J.tR] };
  // each point of a part follows the bones of one chain, blended over a hand's width at every joint
  function bind(geo, chain, soft = 0.055) {
    const p = geo.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), ids = Array.isArray(chain) || chain === 'cloth' ? null : CHAIN[chain].map((c) => BI[c]);
    if (typeof chain === 'string' && chain.startsWith('=')) { /* unused */ }
    if (Array.isArray(chain)) { for (let i = 0; i < n; i++) { si[i * 4] = BI[chain[0]]; sw[i * 4] = 1; } }
    else if (chain === 'cloth') {     // coats, skirts, aprons: the chest above the waist, the hips below it; then what's in front of a thigh goes with the thigh as far as the knee, and hangs from there with the shin
      const kn = J.kL.y; for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = smooth((y - J.waist.y + 0.08 * k) / (0.16 * k)), front = smooth((z + 0.005) / 0.095), t = (1 - up) * smooth((J.hip.y - y + 0.05 * k * front) / (J.hip.y * (0.62 - 0.30 * front))) * (0.56 + 0.40 * front), L = smooth((x + 0.09 * k) / (0.18 * k)), s = smooth((kn + 0.07 * k - y) / (0.17 * k)) * (0.35 + 0.65 * front);
        const w = [[BI.chest, up], [BI.pelvis, 1 - up - t], [BI.thL, t * L * (1 - s)], [BI.thR, t * (1 - L) * (1 - s)], [BI.shL, t * L * s], [BI.shR, t * (1 - L) * s]].sort((q, r) => r[1] - q[1]).slice(0, 4), sum = w.reduce((q, r) => q + r[1], 0) || 1; w.forEach(([bn, v], j) => { si[i * 4 + j] = bn; sw[i * 4 + j] = v / sum; }); } }
    else { const P = chainPts[chain], S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + P[i].distanceTo(P[i - 1])); const q = V();
      for (let i = 0; i < n; i++) { q.fromBufferAttribute(p, i); let best = 1e9, s = 0; for (let j = 0; j < P.length - 1; j++) { const a = P[j], bb = P[j + 1], d = bb.clone().sub(a), t = clamp(q.clone().sub(a).dot(d) / d.lengthSq()), dd = a.clone().addScaledVector(d, t).distanceTo(q); if (dd < best) { best = dd; s = S[j] + d.length() * t; } }
        const c = [1, 0, 0, 0]; for (let j = 1; j < 4; j++) c[j] = smooth((s - S[j] + soft * k) / (2 * soft * k)); for (let j = 0; j < 4; j++) { si[i * 4 + j] = ids[j]; sw[i * 4 + j] = Math.max(0, c[j] - (j < 3 ? c[j + 1] : 0)); } } }
    const g = geo.clone(); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g;
  }
  const I4 = new THREE.Matrix4();
  const put = (geo, mat, chain, soft) => { const m = new THREE.SkinnedMesh(bind(geo, chain, soft), mat); m.bindMode = 'detached'; m.bind(skel, I4); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.g = { fine: mat.userData.skin ? 1 : 0.55 }; G.add(m); return m; };
  const sculpt = (key, make) => { const kk = JSON.stringify([key, h, b, o.kid, o.seed]); if (!GEO.has(kk)) GEO.set(kk, make()); return GEO.get(kk); };
  const rigid = (obj, bone) => { obj.userData.bone = bone; obj.matrixAutoUpdate = false; G.add(obj); return obj; };
  const rig = [];                      // things carried by a bone: [object, bone, its place in the bone's frame]
  const carry = G.carry = (obj, bone, m = new THREE.Matrix4()) => { obj.matrixAutoUpdate = false; rig.push([obj, bone, m]); G.add(obj); return obj; };

  const belly = b.belly ?? 0.02, st = o.step || 0.016, top = o.top || '#e6dfca';
  // the body, under whatever they're wearing
  const TS = melt(0.07 * k, ell(0, 1.29 * k, -0.005 * k, 0.165 * k * (b.chest ?? 1), 0.19 * k, 0.108 * k * (b.chest ?? 1)), ell(0, 1.09 * k, 0.012 * k + belly * 0.55, (0.140 + belly * 0.75) * k, 0.155 * k, (0.098 + belly) * k), ell(0, 0.97 * k, 0, (0.148 + belly * 0.4) * k, 0.090 * k, (0.106 + belly * 0.5) * k), cap([(b.sh ?? 0.19) - 0.012, 1.376 * k, -0.010], [0.045 * k, 1.440 * k, -0.012], 0.050 * k, 0.050 * k), cap([-(b.sh ?? 0.19) + 0.012, 1.376 * k, -0.010], [-0.045 * k, 1.440 * k, -0.012], 0.050 * k, 0.050 * k), cap([0, 1.38 * k, -0.01], [0, 1.465 * k, -0.01], 0.066 * k, 0.056 * k), ...(o.bust ? [ell(0.062 * k, 1.27 * k, 0.070 * k, 0.060 * k, 0.062 * k, 0.050 * k), ell(-0.062 * k, 1.27 * k, 0.070 * k, 0.060 * k, 0.062 * k, 0.050 * k)] : []));
  G.torso = TS;
  if (!o.noTorso) put(sculpt(['torso', belly, o.bust], () => skin(wob(TS, (x, y, z) => 0.0050 * Math.exp(-(((y - 1.03 * k) / 0.055) ** 2)) * Math.sin(y * 120 + x * 26 + z * 20) + 0.0036 * Math.exp(-((Math.abs(x) - 0.15) ** 2) / 0.004) * Math.exp(-(((y - 1.27 * k) / 0.08) ** 2)) * Math.sin(y * 95 - Math.abs(x) * 110)), [-0.34, 0.86 * k, -0.24], [0.34, 1.54 * k, 0.34], st * 0.85)), clay(top), 'spine');
  if (!o.noLegs && !o.skirt) put(sculpt(['seat', belly], () => skin(melt(0.05 * k, ell(0, 0.945 * k, 0.002, (0.160 + belly * 0.42) * k, 0.098 * k, (0.120 + belly * 0.5) * k), cap([b.hp ?? 0.09, 0.90 * k, 0], [b.hp ?? 0.09, 0.80 * k, 0], 0.090 * k, 0.086 * k), cap([-(b.hp ?? 0.09), 0.90 * k, 0], [-(b.hp ?? 0.09), 0.80 * k, 0], 0.090 * k, 0.086 * k)), [-0.30, 0.68 * k, -0.24], [0.30, 1.08 * k, 0.26], st)), clay(o.legs || '#39413f'), 'spine', 0.09);
  const armR = b.armR ?? 1;
  for (const q of ['L', 'R']) {
    const a = A(J['s' + q]), e = A(J['e' + q]), w = A(J['w' + q]), roll = o.sleeve === 'rolled', mx = (p, r, t) => p.map((v, i) => v + (r[i] - v) * t), fEnd = mx(e, w, o.sleeve === 'coat' ? 1.18 : 0.96), key = ['arm' + q, o.sleeve, armR], c = o.sleeve === 'coat' ? 1.32 : 1;
    const lo = [Math.min(a[0], w[0]) - 0.14, w[1] - 0.14, -0.14], hi = [Math.max(a[0], w[0]) + 0.14, a[1] + 0.13, 0.14];
    if (!o.noArms) put(sculpt(key, () => skin(roll ? melt(0.03, cap(a, e, 0.051 * k * armR, 0.045 * k * armR), cap(e, mx(e, w, 0.06), 0.047 * k * armR, 0.050 * k * armR)) : wob(melt(0.03, cap(a, e, 0.052 * k * armR * c, 0.043 * k * armR * c), cap(e, fEnd, 0.044 * k * armR * c, 0.038 * k * c * armR)), (x, y, z) => 0.0050 * Math.exp(-(((y - e[1]) / 0.085) ** 2)) * Math.sin(y * 150 + z * 60) + 0.0026 * Math.sin(y * 74 + x * 60 + z * 40) * Math.sin(y * 26 + x * 14 + 1)), lo, hi, st * 0.85)), clay(o.sleeveCol || top), 'arm' + q);
    if (roll && !o.noArms) put(sculpt(['fore' + q, armR], () => skin(melt(0.02, cap(e, mx(e, w, 0.4), 0.042 * k * armR, 0.043 * k * armR), cap(mx(e, w, 0.4), w, 0.043 * k * armR, 0.027 * k)), lo, hi, st * 0.75)), flesh(skinC), 'arm' + q);
    if (!o.noArms) for (const kd of ['open', 'rest', 'grip']) { const g = new THREE.Mesh(o.boxing ? boxGeo(k) : handGeo(kd, k * (b.hand ?? 1.07)), (o.glove ? clay(o.glove) : flesh(skinC))); g.castShadow = g.receiveShadow = true; g.userData.g = { fine: 1 }; g.scale.x = q === 'L' ? 1 : -1; const hg = new THREE.Group(); hg.add(g); carry(hg, 'hd' + q); hg.userData.hand = q + kd; }
    if (!o.noLegs) { const p = A(J['p' + q]), kn = A(J['k' + q]), an = A(J['a' + q]), l = [Math.min(p[0], an[0]) - 0.16, 0.05 * k, -0.18], hh = [Math.max(p[0], an[0]) + 0.16, 1.03 * k, 0.18];
      put(sculpt(['leg' + q, o.wideLegs], () => skin(wob(melt(0.04, cap([p[0], 0.93 * k, 0], kn, 0.084 * k, 0.059 * k * (o.wideLegs ?? 1)), cap(kn, [an[0], 0.095 * k, -0.012 * k], 0.058 * k * (o.wideLegs ?? 1), 0.055 * k * (o.wideLegs ?? 1))), (x, y, z) => 0.0052 * Math.exp(-(((y - kn[1]) / 0.07) ** 2)) * Math.sin(y * 130 + x * 50) + 0.0050 * Math.exp(-(((y - 0.11 * k) / 0.05) ** 2)) * Math.sin(y * 170) + 0.0024 * Math.sin(y * 58 + x * 45 + z * 30) * Math.sin(y * 21 + 2)), l, hh, st)), clay(o.legs || '#39413f'), 'leg' + q);
      if (!o.noShoes) { const bs = o.bigShoes ?? 1, bz = 1 + (bs - 1) * 0.9; (G.shoes = G.shoes || []).push(put(sculpt(['shoe' + q, o.slipper, bs], () => skin(cut(0.004, melt(0.03, ell(an[0], 0.055 * k, 0.000, 0.042 * k, 0.050 * k, 0.062 * k), ell(an[0] + (q === 'L' ? 0.006 : -0.006), 0.040 * k * (1 + (bs - 1) * 0.5), 0.105 * k * bz, 0.047 * k * (1 + (bs - 1) * 0.6), 0.040 * k * (1 + (bs - 1) * 0.4), 0.090 * k * bz)), box(an[0], -0.05 * k, 0, 0.3, 0.05 * k, 0.6)), [an[0] - 0.10, -0.012, -0.11 * k], [an[0] + 0.10, 0.14 * k, 0.24 * k * bz], 0.010)), clay(o.shoe || '#1d1a18'), ['ft' + q])); } }
  }
  // the head, in its own space, carried by the head bone
  const hd = new THREE.Group(), sc = o.kid ? 1.0 * (b.head ?? 1) : (b.head ?? 1); hd.scale.setScalar(sc); const hS = headSDF(o);
  const add = (geo, mat, g = { fine: 1 }) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.userData.g = g; hd.add(m); return m; };
  const key = (n) => ['head', n, o.wide, o.jaw, o.nose, o.kid];
  carry(hd, 'head');
  if (o.noHead) G.face = () => {};
  else {
  add(sculpt(key('skull'), () => skin(melt(0.006, hS.f, hS.nose), [-0.11, -0.13, -0.12], [0.11, 0.14, 0.125], 0.0046, (x, y, z, a, bb, c) => { let q = lin(skinC); const lm = hS.mouth; if (z > 0.076 && Math.abs(x) < lm[2] * 1.05 && Math.abs(y - lm[0] + 0.001) < 0.0085) q = mixc(q, lin('#9c4a3c'), 0.55); const s = lin('#b4563f'); q = mixc(q, s, 0.30 * Math.exp(-((Math.abs(x) - 0.042) ** 2 + (y + 0.030) ** 2) / 0.00050) * (z > 0.02 ? 1 : 0)); q = mixc(q, s, 0.28 * Math.exp(-(x * x + (y + 0.024) ** 2) / 0.00022) * (z > 0.085 ? 1 : 0)); if (o.stubble) q = mixc(q, lin('#5d5148'), 0.20 * smooth((-y - 0.045) / 0.03) * smooth((z + 0.01) / 0.03)); return q; }, 0.28)), vcMat, { fine: 1, sharp: 0.42 });
  for (const s of [-1, 1]) add(sculpt(key('ear' + s), () => skin(ell(s * hS.ears, -0.004, -0.008, o.kid ? 0.014 : 0.011, 0.029, 0.019, s * -0.16), [Math.min(0, s * 0.12), -0.05, -0.05], [Math.max(0, s * 0.12), 0.04, 0.03], 0.005)), flesh(o.earCol || skinC));
  if (o.hair !== 'none') add(sculpt(key('hair' + (o.hair || 'short')), () => skin(HAIR[o.hair || 'short'](hS), [-0.13, -0.15, -0.15], [0.13, 0.19, 0.13], 0.006)), clay(hair));
  if (o.beard) G.beard = add(sculpt(key('beard' + o.beard), () => skin(wob(BEARD[o.beard](), (x, y, z) => 0.002 * Math.sin(x * 160) * Math.sin(y * 60 + 1)), [-0.16, -0.43, -0.06], [0.16, 0.04, 0.26], 0.0058)), clay(o.beardCol || hair), { fine: 1, sharp: 0.45 });
  // eyes that can look, lids, brows, a mouth
  const eyes = [], lids = [], brows = []; const white = clay('#e9e2d0'), dark = clay('#120d0b'), lidM = flesh(o.lid || skinC), br = clay(o.browCol || hair);
  for (const s of [-1, 1]) { const E = new THREE.Group(); E.position.set(s * hS.eyeX, hS.eyeY, hS.eyeZ); const w = new THREE.Mesh(new THREE.SphereGeometry(hS.eyeR, 16, 12), white); w.receiveShadow = true; const p = new THREE.Mesh(new THREE.SphereGeometry(hS.eyeR * 0.62, 14, 10), dark); p.position.z = hS.eyeR * 0.52; const E2 = new THREE.Group(); E2.add(w, p); for (const m of [w, p]) m.userData.g = { fine: 1, sharp: 0.8 }; const l = new THREE.Mesh(new THREE.SphereGeometry(hS.eyeR * 1.16, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), lidM); l.userData.g = { fine: 1, sharp: 0.5 }; E.add(E2, l); hd.add(E); eyes.push(E2); lids.push(l);
    const bw = new THREE.Mesh(new THREE.CapsuleGeometry(o.kid ? 0.0028 : 0.0042, o.kid ? 0.018 : 0.024, 4, 8).rotateZ(Math.PI / 2), br); bw.userData.g = { fine: 1, sharp: 0.55 }; hd.add(bw); brows.push(bw); }
  const mouth = new THREE.Mesh(new THREE.BufferGeometry(), clay('#5b2a22')); mouth.userData.g = { fine: 1, sharp: 0.65 }; hd.add(mouth);
  if (!o.noTorso || !o.noHead) { const neckG = sculpt(['neck'], () => skin(cap([0, 1.42 * k, -0.018 * k], [0, h - 0.17 * (b.head ?? 1), -0.006 * k], 0.056 * k * (o.kid ? 0.82 : 1), 0.050 * k * (o.kid ? 0.82 : 1)), [-0.1, 1.36 * k, -0.1], [0.1, h - 0.09, 0.1], 0.010)); put(neckG, flesh(skinC), 'spine'); }

  let mKey = '';
  /** a face: { look: [right, up] (−1…1), lid: 0 open … 1 shut, brow: up, worry: inner ends up, smile: −1…1, open: 0…1 } */
  G.face = (f = {}) => {
    const [lx, ly] = f.look || [0, 0]; eyes.forEach((e) => e.rotation.set(-ly * 0.42, lx * 0.50, 0)); lids.forEach((l) => { l.rotation.x = lerp(-0.62, 1.05, clamp(f.lid ?? 0.18)) ; });
    brows.forEach((q, i) => { const s = i ? 1 : -1; q.position.set(s * (hS.eyeX + 0.002), hS.brow[0] + 0.008 * (f.brow ?? 0), hS.brow[1]); q.rotation.set(0.25, s * 0.30, -s * (0.05 + 0.34 * (f.worry ?? 0))); });
    const nk = [f.smile ?? 0, f.open ?? 0].map((v) => v.toFixed(2)).join(); if (nk !== mKey) { mKey = nk; const [my, mz, mw] = hS.mouth, sm = f.smile ?? 0, op = f.open ?? 0, W2 = mw * (1 + 0.22 * Math.max(0, sm)) * (1 - 0.25 * op), pts = []; for (let i = -3; i <= 3; i++) { const u = i / 3; pts.push(V(u * W2, my + sm * 0.0085 * (u * u - 0.35), mz + 0.004 - 0.016 * u * u)); } mouth.geometry.dispose(); const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.0026 + 0.006 * op, 7); if (op > 0.05) { const pp = tg.attributes.position; for (let i = 0; i < pp.count; i++) pp.setY(i, my + (pp.getY(i) - my) * (1 + op * 0.7)); } mouth.geometry = tg; }
  };
  }
  /**
   * p: { at: [x, y, z], yaw, hip: [x, y, z] shift, lean, side, twist, head: {yaw, pitch, roll}, handL/handR: {to: [x, y, z] in the person's space, pole, palm: dir, kind, point: dir}, footL/footR: {to, dir, pole} }
   */
  G.pose = (p = {}) => {
    const S = J.len, q = {}, H = {}, sg = { L: 1, R: -1 }; const hip = J.hip.clone().add(V(...(p.hip || [0, 0, 0])));
    const Rp = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((p.lean ?? 0) * 0.45 + (p.tilt ?? 0), p.hipYaw ?? 0, (p.side ?? 0) * 0.4, 'YXZ')), Rc = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((p.lean ?? 0) + (p.tilt ?? 0), (p.hipYaw ?? 0) + (p.twist ?? 0), p.side ?? 0, 'YXZ'));
    const rel = (a, bb, M) => bb.clone().sub(a).applyMatrix4(M);
    q.hip = hip; q.waist = hip.clone().add(rel(J.hip, J.waist, Rp)); q.nb = q.waist.clone().add(rel(J.waist, J.nb, Rc)); H.pelvis = V(0, 0, 1).applyMatrix4(Rp); H.chest = V(0, 0, 1).applyMatrix4(Rc);
    const hdp = p.head || {}, Rh = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((hdp.pitch ?? 0), (p.hipYaw ?? 0) + (p.twist ?? 0) + (hdp.yaw ?? 0), hdp.roll ?? 0, 'YXZ')), mid = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(((hdp.pitch ?? 0) + (p.lean ?? 0) + (p.tilt ?? 0)) * 0.5, (p.hipYaw ?? 0) + (p.twist ?? 0) + (hdp.yaw ?? 0) * 0.5, ((hdp.roll ?? 0) + (p.side ?? 0)) * 0.5, 'YXZ'));
    q.hc = q.nb.clone().add(rel(J.nb, J.hc, mid)); H.neck = V(0, 0, 1).applyMatrix4(mid); H.head = V(0, 0, 1).applyMatrix4(Rh); H.headUp = V(0, 1, 0).applyMatrix4(Rh);
    for (const s of ['L', 'R']) {
      const e = sg[s]; q['s' + s] = q.waist.clone().add(rel(J.waist, J['s' + s], Rc)); const shr = p['shrug' + s] ?? p.shrug ?? 0; q['s' + s].y += shr;
      const a = p['hand' + s] || {}, tgt = a.to ? V(...a.to) : q['s' + s].clone().add(V(e * (0.05 + 0.03 * k), -(S.ua + S.fa) * 0.985, 0.05).applyMatrix4(Rc)), pole = a.pole ? V(...a.pole) : V(e * 0.55, -0.35, -1).applyMatrix4(Rc);
      const r = bend(q['s' + s], tgt, S.ua, S.fa, pole); (G.miss = G.miss || {})[s] = a.to ? r.end.distanceTo(tgt) * (p.scale || 1) : 0; q['e' + s] = r.mid; q['w' + s] = r.end; const fd = r.end.clone().sub(r.mid).normalize(), pd = a.point ? wrist(fd, V(...a.point).normalize(), a.bend ?? 0.55) : fd.clone(); q['h' + s] = r.end.clone().addScaledVector(pd, 0.17 * k);
      const elb = r.mid.clone().sub(q['s' + s].clone().add(r.end).multiplyScalar(0.5)); H['ua' + s] = elb.lengthSq() > 1e-6 ? elb.clone().negate() : V(0, 0, 1).applyMatrix4(Rc); H['fa' + s] = H['ua' + s].clone(); H['hd' + s] = a.palm ? V(...a.palm) : V(-e, 0, 0.3).applyMatrix4(Rc);
      const f = p['foot' + s] || {}; q['p' + s] = hip.clone().add(rel(J.hip, J['p' + s], Rp)); const ft = f.to ? V(f.to[0], f.to[1] + 0.075 * k, f.to[2]) : J['a' + s].clone(), fd2 = f.dir ? V(...f.dir).normalize() : V(e * 0.12, 0, 1).normalize(); const lg = bend(q['p' + s], ft, S.th, S.sh, f.pole ? V(...f.pole) : V(e * 0.12, 0.05, 1)); q['k' + s] = lg.mid; q['a' + s] = lg.end;
      const tr = J['t' + s].clone().sub(J['a' + s]), fl = Math.hypot(tr.x, tr.z), up = f.up ? V(...f.up) : V(0, 1, 0); q['t' + s] = lg.end.clone().addScaledVector(fd2, fl).addScaledVector(up, tr.y); H['th' + s] = V(0, 0, 1).applyMatrix4(Rp).add(V(0, 0.3, 0)); H['sh' + s] = fd2.clone(); H['ft' + s] = up;
      const kd = a.kind || 'rest'; for (const [obj] of rig) if (obj.userData.hand && obj.userData.hand[0] === s) obj.visible = obj.userData.hand === s + kd && !G.sleevesDown;
    }
    if (G.cuffs) for (const cf of G.cuffs) cf.visible = !!G.sleevesDown;
    const M = frames(q, H), root = new THREE.Matrix4().makeRotationY(p.yaw ?? 0).setPosition(...(p.at || [0, 0, 0])); if (p.scale) root.scale(V(p.scale, p.scale, p.scale));
    BONES.forEach((n, i) => bones[i].matrixWorld.multiplyMatrices(root, M[n])); skel.update();
    for (const [obj, bn, m] of rig) { obj.matrix.multiplyMatrices(root, M[bn]).multiply(m); obj.matrixWorldNeedsUpdate = true; }
    G.joints = q; G.root = root; G.M = M; return G;
  };
  /** a strip of cloth lying on the body: where `where` is inside, `lift` off the skin */
  G.strip = (name, where, mat, lo, hi, lift = 0.010, thick = 0.007, step = 0.007, color) => put(sculpt(['strip', name, belly], () => skin(both(0.003, (x, y, z) => Math.abs(TS(x, y, z) - lift) - thick, where), lo, hi, step, color)), mat, 'spine');
  G.wear = (obj, bone, at) => G.carry(obj, bone, skel.boneInverses[BI[bone]].clone().multiply(new THREE.Matrix4().makeTranslation(...at)));
  Object.assign(G, { J, k, put, carry, sculpt, clay, bind, hd, skel, headScale: sc, o, sized: h }); if (o.dress) o.dress(G); G.face({}); G.pose({}); return G;
}
export { V, clay, handGeo, F1, lin, BI };
