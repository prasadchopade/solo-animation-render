// kit3.js: what the street is built from. Metres; x right, y up, z towards us; the house fronts stand at z = 0.
// Everything here only builds: whatever moves is moved by film.js as a function of t.
import * as THREE from 'three';
import { wetten } from './stage.js';

export const rnd = (seed) => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const col = (h) => new THREE.Color(h);   // hex colours are sRGB; three converts them to linear

// ---------------------------------------------------------------- surfaces. g: how the brush treats it (paint.js): dir (radians), fine 0–1, sharp 0–1
const cache = new Map();
export function paint(hex, o = {}) {
  const key = hex + JSON.stringify({ ...o, own: 0 }); if (!o.own && cache.has(key)) return cache.get(key);
  const m = new THREE.MeshLambertMaterial({ color: col(hex), side: o.side ?? THREE.FrontSide, vertexColors: !!o.vc });
  if (o.emit) { m.emissive = col(o.emit); m.emissiveIntensity = o.power ?? 1; }
  if (o.g) m.userData.g = o.g; if (o.wet) wetten(m, o.wet, o.pud ?? 0.6);
  if (!o.own) cache.set(key, m); return m;
}
export function shine(hex, o = {}) { const m = new THREE.MeshPhongMaterial({ color: col(hex), specular: col(o.spec || '#8a8a80'), shininess: o.shine ?? 40, vertexColors: !!o.vc }); if (o.g) m.userData.g = o.g; return m; }
export const glow = (hex, power, g) => { const m = new THREE.MeshBasicMaterial({ color: col(hex) }); m.color.multiplyScalar(power); if (g) m.userData.g = g; return m; };

// ---------------------------------------------------------------- solids
export function mesh(geo, mat, x = 0, y = 0, z = 0, o = {}) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; if (o.g) m.userData.g = o.g; if (o.ground) m.userData.ground = true; return m; }
/** a board. x, y = its lower-left corner; z = its back */
export function board(w, h, d, mat, x = 0, y = 0, z = 0, o = {}) { return mesh(new THREE.BoxGeometry(w, h, d), mat, x + w / 2, y + h / 2, z + d / 2, o); }
/** a wall with holes: holes = [[x, y, w, h], …] in the wall's own frame */
export function wall(w, h, d, mat, holes, x = 0, y = 0, z = 0, o = {}) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
  for (const [hx, hy, hw, hh] of holes) { const p = new THREE.Path(); p.moveTo(hx, hy); p.lineTo(hx, hy + hh); p.lineTo(hx + hw, hy + hh); p.lineTo(hx + hw, hy); p.closePath(); s.holes.push(p); }
  return mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), mat, x, y, z, o);
}
export function tube(pts, r, mat, seg = 20, rad = 8, o = {}) { const c = pts.length === 2 ? new THREE.LineCurve3(new THREE.Vector3(...pts[0]), new THREE.Vector3(...pts[1])) : new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); return mesh(new THREE.TubeGeometry(c, pts.length === 2 ? 1 : seg, r, rad, false), mat, 0, 0, 0, o); }
export function lathe(prof, mat, seg = 28, o = {}) { return mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat, 0, 0, 0, o); }
export function ball(r, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seg = 20, o = {}) { const m = mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat, x, y, z, o); m.scale.set(sx, sy, sz); return m; }
export function cyl(r0, r1, h, mat, x = 0, y = 0, z = 0, seg = 20, o = {}) { return mesh(new THREE.CylinderGeometry(r1, r0, h, seg), mat, x, y + h / 2, z, o); }
/** stand something (its foot at its origin, its length along y) from one point to another */
export function stand(obj, foot, top) { const y = new THREE.Vector3(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]).normalize(), z = new THREE.Vector3(0, 0, 1).addScaledVector(y, -y.z).normalize(), x = new THREE.Vector3().crossVectors(y, z); obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); obj.position.set(...foot); return obj; }
export const group = (...kids) => { const g = new THREE.Group(); g.add(...kids.flat().filter(Boolean)); return g; };

// ---------------------------------------------------------------- the sign letters: opal glass in a painted metal case
// every shop burns its own colour, so a stolen letter still says whose it was
export const GLASS = {
  salmon: { light: '#ffe3c8', glass: '#ff9468', core: '#fff3e6' }, beards: { light: '#ffb3a0', glass: '#f0705c', core: '#ffe9dc' }, bread: { light: '#ffc255', glass: '#f5a21c', core: '#fff1b8' },
  taxi: { light: '#ffe07a', glass: '#e6c21e', core: '#fffbd2' }, flights: { light: '#bfe4e6', glass: '#6cc0c8', core: '#eefcf6' }, pants: { light: '#dcc0ff', glass: '#9a78dc', core: '#f6eeff' }, end: { light: '#c4e0d0', glass: '#7fb3a0', core: '#e2f3e6' }, dad: { light: '#ffa552', glass: '#ff9a30', core: '#fff0cd' },
};
const LG = new Map();
function shapesOf(loops) {
  const area = (c) => { let a = 0; for (let i = 0; i < c.length; i++) { const p = c[i], q = c[(i + 1) % c.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }, trace = (S, c) => { c.forEach((p, i) => (i ? S.lineTo(...p) : S.moveTo(...p))); S.closePath(); return S; };
  const cs = loops.map((c) => ({ c, a: area(c) })).sort((p, q) => Math.abs(q.a) - Math.abs(p.a)), sgn = Math.sign(cs[0].a), out = cs.filter((q) => Math.sign(q.a) === sgn).map((q) => ({ s: trace(new THREE.Shape(), q.c), c: q.c }));
  const inside = (p, c) => { let r = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) if ((c[i][1] > p[1]) !== (c[j][1] > p[1]) && p[0] < ((c[j][0] - c[i][0]) * (p[1] - c[i][1])) / (c[j][1] - c[i][1]) + c[i][0]) r = !r; return r; };
  for (const { c, a } of cs) if (Math.sign(a) !== sgn) (out.find((q) => inside(c[0], q.c)) || out[0]).s.holes.push(trace(new THREE.Path(), c)); return out.map((q) => q.s);
}
function letterGeo(style, ch, depth) {
  const key = style + ch + depth; if (LG.has(key)) return LG.get(key); const L = window.LETTERS[style][ch]; if (!L) throw new Error(`no letter ${style} ${ch}`);
  const g = new THREE.ExtrudeGeometry(shapesOf(L.c), { depth, bevelEnabled: false, steps: 1, curveSegments: 4 }); g.translate(-L.w / 2, 0, 0); const k = new THREE.ShapeGeometry(shapesOf(L.k), 4); k.translate(-L.w / 2, 0, depth + 0.004); const r = { body: g, core: k }; LG.set(key, r); return r;
}
/** One letter, `cap` metres high. Origin: on its baseline, half way along it, at its back. .setLit(k): 0 cold glass → 1 burning. */
export function letter(ch, o = {}) {
  const style = o.style || 'cond', cap = o.cap ?? 0.9, L = window.LETTERS[style][ch], dep = o.depth ?? 0.17;
  const G = new THREE.Group(); G.name = ch;
  const B = (g) => { const m = new THREE.MeshBasicMaterial(); m.userData.g = g; return m; }, face = B({ fine: 1, sharp: 0.86 }), side = B({ fine: 1, sharp: 0.55 }), core = B({ fine: 0.6, sharp: 0.62, dir: 1.1 }); core.vertexColors = false;
  const cold = paint(o.cold || '#a7ab9a', { g: { fine: 1, sharp: 1 } }), coldK = paint(o.coldCore || '#cfcfbb', { g: { fine: 1, sharp: 1 } }), coldS = paint(o.case || '#2c3833', { g: { fine: 1, sharp: 0.7 } });
  const geo = letterGeo(style, ch, dep / cap), sx = o.sx ?? 0.86, body = new THREE.Mesh(geo.body, [face, side]), mid = new THREE.Mesh(geo.core, core); body.scale.set(cap * sx, cap, cap); mid.scale.copy(body.scale); G.add(body, mid);
  const hot = col(o.light || '#ffd58a'), glassC = col(o.glass || '#ffb84d'), coreC = col(o.core || '#fff0cd');
  G.setLit = (k) => { G.lit = k; const on = k >= 0.004; body.material = on ? [face, side] : [cold, coldS]; mid.material = on ? core : coldK; body.receiveShadow = mid.receiveShadow = !on; body.castShadow = !on; if (on) { face.color.copy(glassC).multiplyScalar(0.06 + 0.95 * k); side.color.copy(glassC).multiplyScalar(0.03 + 0.22 * k); core.color.copy(coreC).multiplyScalar(0.08 + 1.85 * k); } };
  G.tone = (g, u = 1) => { hot.set(o.light || '#ffd58a').lerp(col(g.light), u); glassC.set(o.glass || '#ffb84d').lerp(col(g.glass), u); coreC.set(o.core || '#fff0cd').lerp(col(g.core), u); G.setLit(G.lit); };
  G.width = L.w * cap * sx; G.cap = cap; G.ch = ch; G.light = hot; G.dep = dep; G.body = body; G.setLit(o.lit ?? 1); return G;
}
/** a word on two rails. .letters[i] with .home (its x when the word is whole) and .shut (its x once letter `drop` is gone) */
export function word(text, o = {}) {
  const G = new THREE.Group(), cap = o.cap ?? 0.9, gap = (o.track ?? 0.10) * cap, ls = [...text].map((c) => (c === ' ' ? null : letter(c, { ...o, cap })));
  const lay = (skip) => { let x = 0; const at = []; ls.forEach((l, i) => { if (i === skip) { at.push(null); return; } const w = l ? l.width : 0.34 * cap; at.push(x + w / 2); x += w + gap; }); x -= gap; return at.map((v) => (v == null ? null : v - x / 2)); };
  const home = lay(-1), shut = o.drop != null ? lay(o.drop) : home, n = ls.length;
  ls.forEach((l, i) => { if (!l) return; l.home = home[i]; l.shut = shut[i] ?? home[i]; l.position.set(l.home, 0, 0); G.add(l); });
  const half = Math.max(home[n - 1] + ls[n - 1].width / 2, -(home[0] - ls[0].width / 2)), railM = o.rail || paint('#15201d', { g: { dir: 0, fine: 0.6 } });
  G.rails = [0.17 * cap, 0.80 * cap].map((y) => { const r = mesh(new THREE.BoxGeometry(half * 2 + 0.24, 0.04, 0.035), railM, 0, y, -0.03); G.add(r); return r; });
  G.letters = ls; G.half = half; G.cap = cap; return G;
}
/** what the lit letters give to the street: a lamp just under each one, and a little glow on the board behind it */
const WV = new THREE.Vector3();
export function lampsOf(letters, power, o = {}) {
  const out = []; for (const l of letters) {
    if (!l || !l.visible || !(l.lit > 0.004)) continue; l.updateWorldMatrix(true, false);
    const p = WV.set(...(o.at || [0, -0.05, l.dep + 0.06])).applyMatrix4(l.matrixWorld).clone(), h = WV.set(0, l.cap * 0.5, -0.16).applyMatrix4(l.matrixWorld).clone();
    const c = l.light; out.push({ p, h, color: [c.r, c.g, c.b], power: power * l.lit * (l.boost ?? 1) * (l.width / (0.62 * l.cap)), r: l.width * 0.32, halo: o.halo ?? 0.02 });
  } return out;
}
/** the ground every set stands on: slabs, a kerb, a wet road. rows of slabs, then the kerb at z */
export function ground(rows = 2) {
  const G = new THREE.Group(), stone = paint('#8b8a7c', { g: { dir: 0 }, wet: 0.16, pud: 0.7 }), road = paint('#3d4340', { g: { dir: 0 }, wet: 0.62, pud: 0.45 }), kerb = paint('#77776a', { g: { dir: 0 }, wet: 0.12 }), g = { ground: true }, sl = 1.16, zk = rows * 1.3;
  for (let i = -4; i <= 4; i++) for (let j = 0; j < rows; j++) G.add(board(sl - 0.012, 0.2, 1.3 - 0.012, stone, i * sl - sl / 2 + (j % 2 ? 0.4 : 0), -0.2, 0.006 + j * 1.3, g));
  G.add(board(12, 0.17, zk + 0.1, paint('#2c302a'), -6, -0.205, 0, g), board(12, 0.2, 0.17, kerb, -6, -0.215, zk + 0.02, g), board(14, 0.1, 9, road, -7, -0.24, zk + 0.19, g)); return G;
}
export { THREE };
