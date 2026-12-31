// shops.js: the street. Every front is a little stage, dead straight on, 4.65 metres wide.
import * as THREE from 'three';
import { paint, shine, glow, mesh, board, wall, tube, lathe, ball, cyl, group, letter, word, lampsOf, rnd, col, lerp, GLASS, ground } from './kit3.js';
import { sph, ell, cap, rope, box, melt, cut, both, grow, gown, wob, skin, lin, mixc } from './sdf.js';

export const HW = 2.32;     // half a front

/** the bones every front shares. o: { wood, dark, stone, inside, holes: [[x, y, w, h]], fascia, brick, back } */
export function front(o = {}) {
  const G = new THREE.Group(), wood = paint(o.wood || '#274b40'), dark = paint(o.dark || '#12342c'), brick = paint(o.brick || '#4a3a30', { g: { dir: 0.02 } }), stone = paint(o.stone || '#8f9080', { g: { dir: 0.0 } });
  const holes = o.holes || [];
  G.add(wall(HW * 2, 3.06, 0.2, wood, holes.map(([x, y, w, h]) => [x + HW, y, w, h]), -HW, 0, -0.2));
  // frames round the holes, and the pilasters at both ends
  for (const [x, y, w, h] of holes) { const t = 0.07; G.add(board(w + 2 * t, t, 0.09, wood, x - t, y + h, 0), board(t, h, 0.09, wood, x - t, y, 0), board(t, h, 0.09, wood, x + w, y, 0)); if (y > 0.1) G.add(board(w + 0.24, 0.075, 0.2, wood, x - 0.12, y - 0.075, 0)); }
  for (const s of [-1, 1]) { const x = s * (HW - 0.12); G.add(board(0.24, 3.06, 0.13, dark, x - 0.12, 0, 0), board(0.3, 0.22, 0.17, dark, x - 0.15, 0, 0), board(0.3, 0.14, 0.18, dark, x - 0.15, 2.92, 0)); }
  G.add(board(HW * 2, 1.32, 0.1, paint(o.fascia || '#0f2a25'), -HW, 3.06, -0.02));
  G.add(board(HW * 2 + 0.1, 0.13, 0.36, wood, -HW - 0.05, 4.38, -0.02), board(HW * 2, 0.08, 0.24, dark, -HW, 4.30, -0.02));
  // upstairs: brick, two sleeping windows
  G.add(wall(HW * 2, 5.4, 0.3, brick, [[0.72, 2.15, 0.95, 1.75], [HW * 2 - 1.67, 2.15, 0.95, 1.75]], -HW, 4.5, -0.42));
  for (const x of [-HW + 0.72, HW - 1.67]) { G.add(board(0.95, 1.75, 0.05, paint('#0c1a1c'), x, 6.65, -0.42), board(1.15, 0.1, 0.2, paint('#6d6a5c'), x - 0.1, 6.56, -0.16), board(0.05, 1.75, 0.06, paint('#243a35'), x + 0.45, 6.65, -0.36), board(0.95, 0.05, 0.06, paint('#243a35'), x, 7.5, -0.36)); G.add(board(0.95, o.blind ?? 0.6, 0.02, paint('#77785f'), x, 6.65 + 1.75 - (o.blind ?? 0.6), -0.37)); }
  G.add(ground(2));
  // inside: floor, back wall, sides, ceiling
  if (o.inside !== false) { const D = o.depth || 2.3; G.add(board(HW * 2, 0.1, D, paint(o.floor || '#6b6450', { g: { dir: 0 } }), -HW, -0.1, -0.2 - D), board(HW * 2, 3.1, 0.1, paint(o.inside || '#c9c48f'), -HW, 0, -0.3 - D), board(0.1, 3.1, D, paint(o.inside || '#c9c48f'), -HW, 0, -0.2 - D), board(0.1, 3.1, D, paint(o.inside || '#c9c48f'), HW - 0.1, 0, -0.2 - D), board(HW * 2, 0.1, D, paint('#8a886a'), -HW, 3.06, -0.2 - D)); if (o.dado) G.add(board(HW * 2, 1.25, 0.04, paint(o.dado), -HW, 0, -0.2 - D)); }
  return G;
}
/** a sign on its rails, held off the wall on iron arms. y: its baseline */
export function sign(text, o = {}) {
  const w = word(text, { cap: o.cap ?? 0.9, ...o }); w.position.set(o.x ?? 0, o.y ?? 3.3, o.z ?? 0.52);
  const iron = paint('#15201d', { g: { fine: 0.6 } }); for (const x of o.arms || [-w.half * 0.86, w.half * 0.86]) for (const r of w.rails) w.add(board(0.035, 0.035, (o.z ?? 0.52) + 0.02, iron, x, r.position.y - 0.02, -(o.z ?? 0.52)));
  return w;
}
export function door(x, w, o = {}) {
  const G = new THREE.Group(), m = paint(o.color || '#173f35'), d = paint(o.dark || '#0e2822'), h = o.h ?? 2.42; G.add(board(w, h, 0.05, m, x, 0, -0.15));
  const gl = o.glass ?? [0.13, 1.0, w - 0.26, h - 1.16]; G.add(board(gl[2], gl[3], 0.02, paint(o.pane || '#0b1c1b'), x + gl[0], gl[1], -0.098)); G.add(board(w - 0.26, 0.62, 0.02, d, x + 0.13, 0.2, -0.105)); G.add(ball(0.035, paint('#a58c4c', { g: { fine: 1 } }), x + (o.knob ?? 0.075), 1.02, -0.06)); return G;
}

// ---------------------------------------------------------------- the ladder
export function ladder(len, o = {}) {
  const G = new THREE.Group(), m = paint(o.color || '#9b7a45', { g: { fine: 0.7 } }), w = o.w ?? 0.40; for (const s of [-1, 1]) G.add(board(0.05, len, 0.035, m, s * w / 2 - 0.025, 0, 0));
  for (let y = 0.26; y < len - 0.1; y += 0.29) G.add(mesh(new THREE.CylinderGeometry(0.017, 0.017, w, 8).rotateZ(Math.PI / 2), m, 0, y, 0.018)); return G;
}

// ---------------------------------------------------------------- four salmon, no two alike
const SG = {}, HP = [-0.045, 0.975];                          // the neck they bend at
const turn = ([x, y, ...r], a) => { const c = Math.cos(a), s = Math.sin(a), u = x - HP[0], v = y - HP[1]; return [HP[0] + u * c - v * s, HP[1] + u * s + v * c, ...r]; };
function salmonGeo(nod = 0, gape = 0, seed = 5) {
  const key = [nod, gape, seed].join(); if (SG[key]) return SG[key]; const q = 0.64, flat = (f) => (x, y, z) => f(x, y, z / q) * q, T = (p) => turn(p, nod);
  const bodyR = rope([[-0.215, 0.070, 0, 0.030], [-0.06, 0.095, 0, 0.058], [0.075, 0.20, 0, 0.106], [0.130, 0.41, 0, 0.153], [0.122, 0.63, 0, 0.166], [0.064, 0.83, 0, 0.156], [-0.045, 0.975, 0, 0.132], T([-0.165, 1.036, 0, 0.098]), T([-0.300, 1.046, 0, 0.058]), T([-0.400, 1.030, 0, 0.028])], 0.055), body = flat(bodyR);
  const jaw = flat(rope([T([-0.05, 0.925, 0, 0.086]), T([-0.20, 0.938 - gape * 0.05, 0, 0.050]), T([-0.345, 0.955 - gape * 0.13, 0, 0.026]), T([-0.385, 0.985 - gape * 0.13, 0, 0.016])], 0.035)), mouth = flat(rope([T([-0.165, 0.978 - gape * 0.02, 0, 0.0045 + gape * 0.018]), T([-0.46, 1.004 - gape * 0.07, 0, 0.018 + gape * 0.055])], 0));
  const fin = (x, y, a, b, rz) => ell(x, y, 0, a, b, 0.012, rz), tail = cut(0.012, melt(0.03, fin(-0.345, 0.190, 0.165, 0.060, -0.62), fin(-0.350, 0.030, 0.160, 0.055, 0.40), fin(-0.25, 0.09, 0.08, 0.08, 0)), ell(-0.49, 0.105, 0, 0.085, 0.055, 0.1));
  const fins = melt(0.015, fin(0.300, 0.68, 0.042, 0.115, 0.42), fin(0.268, 0.57, 0.05, 0.06, 0), fin(0.200, 0.235, 0.026, 0.052, 0.5), fin(-0.062, 0.365, 0.075, 0.030, -0.55), fin(-0.03, 0.170, 0.055, 0.028, -0.45)), pec = (s) => ell(-0.055, 0.690, s * 0.124, 0.030, 0.130, 0.011, -0.62, -s * 0.22);
  const f = melt(0.022, cut(0.010, melt(0.03, body, jaw), mouth), tail, fins, pec(1), pec(-1));
  const back = lin('#1b343d'), side = lin('#93a09f'), blush = lin('#c8694f'), belly = lin('#ddd6c8'), finC = lin('#4a4f4c'), ink = lin('#0f1b20'), r = rnd(seed), spots = Array.from({ length: 58 }, () => { const u = r(); return [0.285 - 0.09 * Math.abs(u - 0.45) * 2 - r() * 0.15, 0.17 + 0.92 * u, 0.0070 + r() * 0.0085]; });
  const ss = THREE.MathUtils.smoothstep, color = (X, Y, z, a, b) => {
    let x = X, y = Y; if (Y > 0.80 && X < 0.05) { const k = ss(HP[0] + 0.06 - X, 0, 0.10); [x, y] = turn([X, Y], -nod * k); }
    const h = ss(y, 0.84, 1.02) * ss(0.14 - x, -0.02, 0.16), d = (a * (1 - h) + b * h) + (1 - h) * (x - 0.12) * 1.8 + h * (y - 1.01) * 3.4; let k = d > 0 ? mixc(side, back, ss(d, 0.22, 0.52)) : mixc(side, belly, ss(-d, 0.15, 0.55)); k = mixc(k, blush, 0.80 * Math.exp(-((d + 0.06) ** 2) / 0.050) * (1 - 0.35 * h));
    if (x < -0.245 && y < 0.36) k = mixc(finC, blush, 0.25); if (x > 0.285 || (Math.abs(z) > 0.112 && y < 0.83 && y > 0.52)) k = mixc(finC, side, 0.25);
    if (d > 0.05) for (const q of spots) if (Math.abs(z) > 0.015 && Math.hypot(x - q[0], y - q[1]) < q[2]) k = mixc(k, ink, 0.85);
    const g = Math.hypot(x + 0.135, y - 0.985) - 0.172; if (Math.abs(g) < 0.0095 && y < 1.10 && x > -0.04) k = mixc(k, lin('#7a4a40'), 0.8); if (g < 0 && y > 0.90 && x > -0.27 && d > -0.3) k = mixc(k, lin('#8d8f7e'), 0.35); return k; };
  SG[key] = { body: skin(f, [-0.56, -0.02, -0.19], [0.40, 1.34, 0.19], 0.0125, color) }; return SG[key];
}
const F = (hex, o = {}) => paint(hex, { g: { fine: 1, ...o } });
/** o: { nod: + looks down, gape: mouth open, lid: 0 open … 1 asleep, towel, hues, mag: true to read } */
export function salmon(o = {}) {
  const G = new THREE.Group(), nod = o.nod ?? 0, geo = salmonGeo(nod, o.gape ?? 0, o.seed ?? 5), T = (p) => turn(p, nod); G.add(mesh(geo.body, shine('#ffffff', { vc: true, spec: '#b9bcae', shine: 46 }), 0, 0, 0, { g: { fine: 0.7 } }));
  const [ex, ey] = T([-0.232, 1.062]); for (const s of [-1, 1]) G.add(ball(0.031, F('#c9a94e', { sharp: 0.5 }), ex, ey, s * 0.054, 1, 1, 0.34, 18), ball(0.0205, F('#07090a', { sharp: 0.85 }), ex - 0.002, ey - 0.001, s * 0.0615, 1, 1, 0.34, 16), ball(0.0055, F('#f6f3e6', { sharp: 0.8 }), ex - 0.008, ey + 0.008, s * 0.0685, 1, 1, 0.4, 8));
  const hues = o.hues || ['#d9738c', '#6fb3ad', '#d9738c', '#e0b44e'], at = [[-0.205, 1.158, 0.038], [-0.118, 1.186, 0.043], [-0.020, 1.176, 0.045], [0.068, 1.120, 0.045]];
  at.forEach((p, i) => { const [x, y, r] = i < 3 ? T(p) : p, m = F(hues[i % hues.length]); G.add(mesh(new THREE.CylinderGeometry(r, r, 0.235, 14).rotateX(Math.PI / 2), m, x, y, 0)); for (const s of [-1, 1]) G.add(mesh(new THREE.CylinderGeometry(r * 0.42, r * 0.42, 0.006, 12).rotateX(Math.PI / 2), F('#4a2a30'), x, y, s * 0.1175)); });
  if (o.mag) { const M = new THREE.Group(); for (const s of [-1, 1]) { const p = board(0.15, 0.21, 0.006, F(s < 0 ? '#b8402f' : '#efe7d0'), s < 0 ? -0.15 : 0, 0, 0); const h = new THREE.Group(); h.add(p); h.rotation.y = s * -0.42; M.add(h); } for (let i = 0; i < 4; i++) { const l = board(0.10 - (i % 2) * 0.03, 0.012, 0.004, F('#6a6456'), 0.02, 0.05 + i * 0.036, 0.012); l.rotation.y = -0.42; M.add(l); } M.position.set(-0.335, 0.555, 0.11); M.rotation.set(-0.30, 0.25, 0.14); G.add(M); }
  return G;
}
/** a hood dryer on its own chrome stand */
export function dryer(o = {}) {
  const G = new THREE.Group(), en = shine(o.color || '#a9cdb6', { spec: '#6f6f64', shine: 34, g: { fine: 0.4 } }), ch = shine('#93a19b', { spec: '#e8e8d8', shine: 80, g: { fine: 1 } }), dk = F('#26302d'), R0 = 0.285, prof = [];
  for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI / 2; prof.push([R0 * Math.cos(a) ** 0.82 + 0.0001, 0.04 + 0.33 * Math.sin(a)]); }
  G.add(lathe([[R0 + 0.022, -0.055], [R0, 0.04], ...prof], en, 32), lathe([[R0 + 0.010, -0.060], [R0 + 0.036, -0.058], [R0 + 0.030, -0.018], [R0 + 0.010, -0.016]], ch, 32), lathe([[R0, -0.05], [R0 - 0.02, 0.05], ...prof.map(([r, y]) => [r * 0.9, y * 0.88])], paint('#1d2725', { side: THREE.DoubleSide }), 24), lathe([[R0 * 0.985, 0.105], [R0 * 0.995, 0.125], [R0 * 0.965, 0.145]], ch, 32), cyl(0.045, 0.03, 0.06, ch, 0, 0.36, 0));
  for (let i = -2; i <= 2; i++) { const a = i * 0.24, b = board(0.018, 0.085, 0.012, dk, -0.009, 0, 0), h = new THREE.Group(); h.add(b); h.position.set(Math.sin(a) * R0 * 0.80, 0.215, Math.cos(a) * R0 * 0.80); h.rotation.set(-0.62, a, 0, 'YXZ'); G.add(h); }
  return G;
}
/** crushed ice, a few lemons, some parsley */
export function iceBed(w, d, x, y, z, seed = 3) {
  const G = new THREE.Group(), r = rnd(seed), hgt = (u, v) => 0.055 + 0.085 * Math.sin(Math.PI * clamp01(v)) * (0.75 + 0.25 * Math.sin(u * 9 + 1)), nx = 90, nz = 26, geo = new THREE.PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + 0.5, v = p.getZ(i) / d + 0.5; p.setY(i, hgt(u, v) + (r() - 0.5) * 0.030); } const g2 = geo.toNonIndexed(); g2.computeVertexNormals(); G.add(mesh(g2, paint('#b9d6e2', { g: { fine: 0.35, dir: 0.2 } }), 0, 0, 0));
  for (let i = 0; i < 7; i++) { const u = 0.05 + 0.9 * ((i + 0.3 + r() * 0.4) / 7), v = 0.80 + r() * 0.12, lx = (u - 0.5) * w, lz = (v - 0.5) * d, ly = hgt(u, v) + 0.012; if (i % 2) { const l = mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.014, 18), F('#e8c53a'), lx, ly + 0.012, lz); l.rotation.set(0.75, 0, r() - 0.5); const l2 = mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.016, 18), F('#f4e79a'), lx, ly + 0.013, lz); l2.rotation.copy(l.rotation); G.add(l, l2); } else for (let k = 0; k < 6; k++) G.add(ball(0.020 + r() * 0.014, F('#4f8a3c'), lx + (r() - 0.5) * 0.10, ly + r() * 0.035, lz + (r() - 0.5) * 0.05, 1, 0.8, 1, 8)); }
  G.position.set(x + w / 2, y, z + d / 2); return G;
}
const clamp01 = (x) => Math.min(1, Math.max(0, x));
/** where a letter used to be: its shape in paint that never saw the weather, and its four screw holes */
export function ghost(l, x, y, z, hex) { const G = new THREE.Group(), m = new THREE.Mesh(l.body.geometry, paint(hex, { g: { fine: 1, sharp: 0.6 } })); m.scale.set(l.body.scale.x * 0.985, l.body.scale.y * 0.985, 0.02); m.receiveShadow = true; G.add(m); for (const [u, v] of [[-0.36, 0.12], [0.36, 0.12], [-0.36, 0.86], [0.36, 0.86]]) G.add(ball(0.014, F('#050a09'), u * l.width, v * l.cap, 0.012, 1, 1, 0.4, 8)); G.position.set(x, y, z); return G; }

/** words painted straight on the wall. lines: [[text, size in metres, font, spacing]], y: the top of the first line */
export function wallWords(lines, y, o = {}) {
  const k = 260, w = HW * 2, hh = lines.reduce((s, l) => s + l[1] * 1.14, 0.12), c = document.createElement('canvas'); c.width = w * k; c.height = hh * k; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; let yy = 0;
  for (const [t, s, f, sp] of lines) { yy += s * 1.14; const sq = o.squeeze ?? 1; g.setTransform(sq, 0, 0, 1, (c.width / 2) * (1 - sq), 0); g.font = `${f || '800'} ${s * k * 1.36}px ${o.font || 'Sign'}`; if (g.letterSpacing != null) g.letterSpacing = `${(sp ?? 0.02) * s * k}px`; g.fillText(t, c.width / 2, yy * k); }
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; const m = new THREE.MeshBasicMaterial({ color: col(o.color || '#efe2b8'), transparent: true, alphaMap: tx, depthWrite: false }); m.color.multiplyScalar(o.power ?? 0.62); m.userData.g = { fine: 1, sharp: 0.92 };
  const q = mesh(new THREE.PlaneGeometry(w, hh), m, 0, y - hh / 2, o.z ?? 0.36, { cast: false, recv: false }); q.renderOrder = 5; return q;
}

// ---------------------------------------------------------------- the end of the street: a blank wall, a cold sign, and a door nobody has seen
const fine = (hex, f = 1) => paint(hex, { g: { fine: f } });
export function endWall(o = {}) {
  const G = new THREE.Group(), pl = paint(o.plaster || '#5c7a6b'), stone = paint('#8f9080', { g: { dir: 0 } }), DW = 0.94, DH = 2.06, dx = o.dx ?? 0;
  G.add(wall(HW * 2 + 2.4, 9, 0.24, pl, [[HW + 1.2 + dx - DW / 2, 0, DW, DH]], -HW - 1.2, 0, -0.24));
  G.add(ground(3));
  // behind it, a kitchen like anybody's
  const H = new THREE.Group(); H.position.x = dx; G.add(H); const wp = paint('#b9b184'), wd = paint('#6f8a74'), D = 2.3, z0 = -0.24 - D;
  H.add(board(3.2, 2.5, 0.08, wp, -1.6, 0, z0, { cast: false }), board(3.2, 0.92, 0.03, wd, -1.6, 0, z0 + 0.08, { cast: false }), board(3.2, 0.05, 0.05, fine('#4f6a58'), -1.6, 0.92, z0 + 0.08, { cast: false }), board(0.08, 2.5, D, wp, -1.35, 0, z0), board(0.08, 2.5, D, wp, 1.27, 0, z0), board(3.2, 0.08, D, paint('#a9a27c'), -1.6, 2.46, z0, { cast: false }), board(3.2, 0.08, D + 0.1, paint('#8a5f3c', { g: { dir: 0 } }), -1.6, -0.08, z0));
  // the table, laid for one, with two chairs; the radio; a stove with a pan; a hook with nothing on it
  const T = new THREE.Group(); T.position.set(0.0, 0, -1.36); H.add(T); const wood = fine('#8a5a30', 0.6), leg = fine('#5d3b20'); T.add(board(0.84, 0.040, 0.54, wood, -0.42, 0.70, -0.27), board(0.86, 0.020, 0.56, fine('#dcd5bd', 0.6), -0.43, 0.732, -0.28), board(0.86, 0.09, 0.010, fine('#dcd5bd', 0.6), -0.43, 0.655, 0.275)); for (const [q, w] of [[-0.37, 0.21], [0.37, 0.21], [-0.37, -0.21], [0.37, -0.21]]) T.add(board(0.040, 0.70, 0.040, leg, q - 0.02, 0, w - 0.02));
  const plate = () => { const P = new THREE.Group(), m = fine('#f6f1e2'); P.add(lathe([[0.0001, 0.004], [0.066, 0.004], [0.082, 0.014], [0.116, 0.022], [0.119, 0.018], [0.085, 0.006], [0.0001, -0.002]], m, 30), mesh(new THREE.TorusGeometry(0.104, 0.0035, 6, 32).rotateX(Math.PI / 2), fine('#35627a'), 0, 0.0205, 0)); return P; };
  const Pl = G.place = new THREE.Group(); T.add(Pl); const p1 = plate(); p1.position.set(-0.24, 0.754, 0.02); Pl.add(p1, mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.095, 14), fine('#7fa9a4'), -0.10, 0.80, -0.13), board(0.008, 0.004, 0.15, fine('#b9b8aa'), -0.385, 0.754, -0.05), board(0.008, 0.004, 0.15, fine('#b9b8aa'), -0.105, 0.754, -0.02));
  const chair = (x, f) => { const C = new THREE.Group(), m = fine('#6b4526', 0.6); C.add(board(0.36, 0.035, 0.36, m, -0.18, 0.43, -0.18), board(0.035, 0.46, 0.34, m, f * 0.165 - 0.0175, 0.46, -0.17)); for (const [q, w] of [[-0.15, 0.15], [0.15, 0.15], [-0.15, -0.15], [0.15, -0.15]]) C.add(board(0.032, 0.43, 0.032, m, q - 0.016, 0, w - 0.016)); C.position.set(x, 0, -1.36); H.add(C); return C; }; G.chairR = chair(0.52, 1); G.chairL = chair(-0.66, -1); G.table = T; G.makePlate = plate;
  const Rd = new THREE.Group(); Rd.position.set(-0.38, 1.30, z0 + 0.16); H.add(Rd); Rd.add(board(0.62, 0.035, 0.22, fine('#5d3b20'), -0.31, -0.035, -0.08), board(0.40, 0.25, 0.15, fine('#8a4325', 0.8), -0.20, 0, -0.05), board(0.17, 0.15, 0.012, fine('#e0cc92'), -0.165, 0.05, 0.10), ball(0.017, fine('#5d2c18'), 0.075, 0.175, 0.105), ball(0.017, fine('#5d2c18'), 0.075, 0.075, 0.105), board(0.045, 0.10, 0.012, fine('#f0c95a'), 0.115, 0.075, 0.10)); G.radio = Rd;
  H.add(board(0.56, 0.86, 0.50, fine('#d8d4c2', 0.6), -1.18, 0, z0 + 0.10), cyl(0.13, 0.13, 0.12, fine('#3a4a4e', 0.8), -0.94, 0.88, z0 + 0.36), cyl(0.012, 0.012, 0.14, fine('#1d1a18'), -0.94, 1.0, z0 + 0.36));
  const door2 = new THREE.Group(); door2.position.set(dx - DW / 2, 0, -0.07); G.add(door2); door2.add(board(DW, DH, 0.05, pl, 0, 0, 0), board(DW - 0.02, DH - 0.02, 0.012, paint('#7f3b2c'), 0.01, 0.01, -0.013), ball(0.032, fine('#c9a64e'), DW - 0.08, 1.0, -0.04));
  G.crack = new THREE.Group(); const cm = new THREE.MeshBasicMaterial({ color: col('#ffd58a') }); cm.userData.g = { fine: 1, sharp: 0.6 }; for (const [x, y, w, h] of [[dx - DW / 2 - 0.006, 0, 0.014, DH], [dx + DW / 2 - 0.008, 0, 0.014, DH], [dx - DW / 2, DH - 0.008, DW, 0.014]]) G.crack.add(board(w, h, 0.004, cm, x, y, 0.001, { cast: false })); G.crack.visible = false; G.add(G.crack); G.crackM = cm; G.cover = board(DW + 0.05, DH + 0.03, 0.012, pl, dx - DW / 2 - 0.025, 0, -0.0125); G.add(G.cover);     // until it's a door it's a wall
  G.door = door2; G.kitchen = H; G.dx = dx; G.DW = DW; G.DH = DH;
  const g = o.glass || GLASS.end, lines = [word('DEAD', { drop: 1, cap: 0.46, track: 0.12, ...g }), word('END', { cap: 0.46, track: 0.12, ...g })]; lines[0].position.set(dx, 2.74, 0.22); lines[1].position.set(dx, 2.17, 0.22); G.add(...lines); G.dead = lines[0]; G.end = lines[1];
  const iron = paint('#15201d', { g: { fine: 0.6 } }); for (const w of lines) for (const x of [-w.half * 0.8, w.half * 0.8]) for (const r of w.rails) w.add(board(0.03, 0.03, 0.22, iron, x, r.position.y - 0.015, -0.23)); return G;
}
/** put a letter down by its middle: c = where its middle is, r = how it lies */
export function lay(l, c, r) { l.rotation.set(...r); const v = new THREE.Vector3(0, l.cap / 2, l.dep / 2).applyEuler(l.rotation); l.position.set(c[0] - v.x, c[1] - v.y, c[2] - v.z); return l; }
/** the five stolen letters, dropped anyhow round the thief's feet: [letter, whose, its middle, how it lies] */
export const HEAP = [['M', 'salmon', [-0.86, 0.36, 0.30], [-0.20, 0.10, 0.14]], ['P', 'pants', [1.12, 0.33, 0.36], [-0.22, -0.12, -2.78]], ['L', 'flights', [-1.42, 0.30, 0.66], [-0.35, 0.25, 2.25]], ['E', 'bread', [-0.58, 0.24, 1.08], [-0.62, 0.15, 0.95]], ['D', 'beards', [0.86, 0.12, 1.18], [-1.28, 0.0, 0.70]]];
export function heap() { const G = new THREE.Group(); G.letters = HEAP.map(([c, g, p, r]) => { const l = letter(c, { cap: 0.70, ...GLASS[g] }); lay(l, p, r); l.from = g; G.add(l); return l; }); return G; }
