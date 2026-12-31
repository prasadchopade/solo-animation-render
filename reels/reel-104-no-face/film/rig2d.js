// rig2d.js: a real skeleton under a drawing. person.js works out where every joint is in the room; here those points are
// seen by the shot's own camera and turned into flat outlines, so a drawn figure keeps its feet on the floor, gets smaller
// as it goes away, and can turn round. Nothing here has a colour.
import { THREE } from './paint.js';
import { bones, WOMAN, MAN } from './person.js';
import { vadd, vsub, vmul, vmix, vnorm, vcross } from './sdf.js';

export { vadd, vsub, vmul, vmix, vnorm, vcross, WOMAN, MAN };
export const app = (R, v) => [R[0][0] * v[0] + R[1][0] * v[1] + R[2][0] * v[2], R[0][1] * v[0] + R[1][1] * v[1] + R[2][1] * v[2], R[0][2] * v[0] + R[1][2] * v[1] + R[2][2] * v[2]];
// the outline round a cloud of picture points
export function hull(P) { const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), L = [], U = []; for (const q of p) { while (L.length > 1 && x(L[L.length - 2], L[L.length - 1], q) <= 0) L.pop(); L.push(q); } for (const q of p.reverse()) { while (U.length > 1 && x(U[U.length - 2], U[U.length - 1], q) <= 0) U.pop(); U.push(q); } L.pop(); U.pop(); return [...L, ...U]; }

// one posed person in the room. at: { x, y, z, yaw (degrees), k size }
export class Rig {
  constructor(cam, pose, at, B = WOMAN) { this.cam = cam; this.B = B; this.pose = pose; const b = this.b = bones(pose, B), g = new THREE.Object3D(); g.position.set(at.x, at.y || 0, at.z); g.rotation.y = (at.yaw || 0) * Math.PI / 180; g.scale.setScalar(at.k || 1); g.updateMatrixWorld(true); cam.updateMatrixWorld(true); this.M = g.matrixWorld; this.V = cam.matrixWorldInverse.clone().multiply(g.matrixWorld); this.b = b; this.v = new THREE.Vector3(); }
  // a point of the person → picture pixels; deep: how far from the camera
  s(p) { const v = this.v.set(p[0], p[1], p[2]).applyMatrix4(this.V), z = -v.z; v.applyMatrix4(this.cam.projectionMatrix); return [(v.x + 1) * 540, (1 - v.y) * 960, z]; }
  world(p) { const v = this.v.set(p[0], p[1], p[2]).applyMatrix4(this.M); return [v.x, v.y, v.z]; }
  on(k, p) { const c = this.b[k]; return this.s(vadd(c.o, app(c.R, p))); }                                    // a point given in a bone's own space
  px(p) { const v = this.v.set(p[0], p[1], p[2]).applyMatrix4(this.V); return this.cam.projectionMatrix.elements[5] * 960 / -v.z; }          // pixels to a metre, there
  // an oval cross-section of the body. c: its middle (person space), X, Z: its axes; → { l, r: its edges in the picture, f(degrees): a point on it, 0 is the front }
  ring(c, X, Z, rx, rz) { const f = (d) => { const a = d * Math.PI / 180; return this.s(vadd(c, vadd(vmul(X, Math.sin(a) * rx), vmul(Z, Math.cos(a) * rz)))); }; let l = null, r = null, al = 0, ar = 0; for (let d = 0; d < 360; d += 9) { const q = f(d); if (!l || q[0] < l[0]) { l = q; al = d; } if (!r || q[0] > r[0]) { r = q; ar = d; } } return { l, r, al, ar, f, c: this.s(c) }; }
  bring(k, y, rx, rz, z = 0) { const c = this.b[k]; return this.ring(vadd(c.o, app(c.R, [0, y, z])), c.R[0], c.R[2], rx, rz); }
  // the outline round simple solids: balls { c, r } (person space)
  blob(list, n = 14) { const P = []; for (const q of list) { const [x, y] = this.s(q.c), r = q.r * this.px(q.c); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } } return hull(P); }
  facing(k = 'chest') { const c = this.b[k], o = this.s(c.o), f = this.world(vadd(c.o, app(c.R, [0, 0, 1]))), w = this.world(c.o), e = this.cam.position; const d = [f[0] - w[0], f[2] - w[2]], t = [e.x - w[0], e.z - w[2]], l = Math.hypot(...t) || 1; void o; return (d[0] * t[0] + d[1] * t[1]) / l; }          // 1 facing the camera, -1 away
}
