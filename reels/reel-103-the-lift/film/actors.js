// People you can direct: a body that breathes and leans, a head that turns, eyes and mouth that are drawn, arms that reach for a point.
import * as THREE from 'three';
import { drawFace, faceCanvas, FBOX } from './face.js';
import { LOOKS, STUFF } from './looks.js';
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]), { sin, cos, sqrt, max, min, abs } = Math;

// ---- meshes from the bake
export async function loadMeshes(base, want) {
  const out = {}; const one = async (n) => {
    const r = await fetch(`${base}${n}.bin.gz`); if (!r.ok) throw new Error('no mesh ' + n);
    const B = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), D = new DataView(B.buffer), n1 = D.getUint32(4, true), q = D.getUint32(8, true), b = []; for (let i = 0; i < 6; i++) b.push(D.getFloat32(16 + i * 4, true));
    const pos = new Float32Array(n1 * 3), nor = new Float32Array(n1 * 3), str = new Float32Array(n1), cav = new Float32Array(n1), T = new Uint32Array(q / 4 * 6), Q = new Uint32Array(q); let o = 40;
    for (let k = 0; k < 3; k++, o += n1 * 2) for (let i = 0, v = 0; i < n1; i++) { v = (v + B[o + i] + (B[o + n1 + i] << 8)) & 65535; pos[i * 3 + k] = b[k] + v / 65535 * (b[k + 3] - b[k]); }
    for (let i = 0, v = 0; i < n1; i++) { v = (v + B[o + i] + (B[o + n1 + i] << 8)) & 65535; str[i] = (v > 32767 ? v - 65536 : v) / 2048; } o += n1 * 2;
    for (let k = 0; k < 3; k++, o += n1 * 2) for (let i = 0, v = 0; i < n1; i++) { v = (v + B[o + i] + (B[o + n1 + i] << 8)) & 65535; nor[i * 3 + k] = (v > 32767 ? v - 65536 : v) / 4095; }
    for (let i = 0, v = 0; i < n1; i++) { v = (v + B[o + i]) & 255; cav[i] = v / 255; } o += n1;
    for (let i = 0; i < q; i++) { const z = (B[o + i] | (B[o + q + i] << 8) | (B[o + 2 * q + i] << 16) | (B[o + 3 * q + i] << 24)) >>> 0, d = (z >>> 1) ^ -(z & 1); Q[i] = (i > 3 ? Q[i - 4] : 0) + d; }
    for (let i = 0, k = 0; i < q; i += 4) { T[k++] = Q[i]; T[k++] = Q[i + 1]; T[k++] = Q[i + 2]; T[k++] = Q[i]; T[k++] = Q[i + 2]; T[k++] = Q[i + 3]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aS', new THREE.BufferAttribute(/\.hair$/.test(n) ? str : cav, 1)); g.setIndex(new THREE.BufferAttribute(T, 1)); g.computeBoundingSphere(); out[n] = g; };
  await Promise.all(want.map(one)); return out;
}

let ID = 10; export const newId = () => ID++;
export function mesh(N, g, stuff, o = {}) { const m = new THREE.Mesh(g, N.mat({ ...(STUFF[stuff] || {}), ...o, id: o.id ?? newId() })); m.frustumCulled = false; return m; }

// ---- hands: every pose is its own mesh; show one at a time
export function hand(N, M, type, poses, left) {
  const G = new THREE.Group(), all = {}, id = newId(), idn = newId();
  for (const p of poses) { const h = new THREE.Group(); h.add(mesh(N, M[`hand_${type}_${p}`], 'skin', { id, cav: [0.5, 0.74], line: 2 })); if (M[`nail_${type}_${p}`]) h.add(mesh(N, M[`nail_${type}_${p}`], 'nail', { id: idn, line: 0.4 })); h.visible = false; all[p] = h; G.add(h); }
  G.scale.x = left ? -1 : 1; G.userData.set = (p) => { for (const k in all) all[k].visible = k === p; }; return G;
}

const basis = (y, zref) => { const Y = y.clone().normalize(), Z = zref.clone().addScaledVector(Y, -zref.dot(Y)); if (Z.lengthSq() < 1e-6) Z.set(0, 0, 1).addScaledVector(Y, -Y.z); Z.normalize(); return new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(Y, Z), Y, Z); };

export class Actor {
  constructor(N, M, who, C) {
    this.N = N; this.who = who; this.C = C; this.root = new THREE.Group(); this.lean = new THREE.Group(); this.body = new THREE.Group(); this.neck = new THREE.Group(); this.head = new THREE.Group();
    this.hip = C.h * 0.54; this.root.add(this.lean); this.lean.position.y = this.hip; this.lean.add(this.body); this.body.position.set(0, C.sh - this.hip, 0); this.body.add(this.neck); this.neck.position.set(C.hd[0], C.hd[1] - 13, C.hd[2] - 2.5); this.neck.add(this.head); this.head.position.set(0, 13, 2.5);
    this.canvas = faceCanvas(C.faceK || 80); this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.NoColorSpace; this.tex.anisotropy = 8; this.g = this.canvas.getContext('2d', { willReadFrequently: false }); this.sig = '';
    this.parts = {};
    for (const [n, p] of Object.entries(C.parts)) { const skin = n === 'head', q = mesh(N, M[p.src || `${who}.${n}`], p.m, skin ? { map: this.tex, box: FBOX, zmin: 2, cav: [0.72, 0.9], ...(C.cast !== undefined ? { cast: C.cast } : {}) } : n === 'hair' ? {} : { cav: [0.8, 1.0] }); this.parts[n] = q; (skin || p.head ? this.head : this.body).add(q); }
    const cid = (this.parts.coat || this.parts.dress).material.uniforms.uId.value; this.arms = {};
    for (const s of ['l', 'r']) { const A = { up: mesh(N, M[C.arms.up.src || `${who}.arm_up`], C.arms.up.m, { id: cid, cav: [0.8, 1.0] }), lo: mesh(N, M[C.arms.lo.src || `${who}.arm_lo`], C.arms.lo.m, { id: cid, cav: [0.8, 1.0] }), cuff: C.arms.cuff ? mesh(N, M[C.arms.cuff.src || `${who}.arm_cuff`], 'paper') : null, hand: null }; if (C.arms.blood) A.blood = s === 'r' ? mesh(N, M[`${who}.arm_blood`], 'ink') : null; if (C.arms.pinch) A.pinch = mesh(N, M[`${who}.arm_pinch`], C.arms.lo.m, { id: cid, cav: [0.8, 1.0] }); for (const k of ['up', 'lo', 'cuff', 'blood', 'pinch']) if (A[k]) { A[k].matrixAutoUpdate = false; this.body.add(A[k]); } this.arms[s] = A; }
  }
  addHand(M, s, type, poses) { const h = hand(this.N, M, type, poses, s === 'l'); h.matrixAutoUpdate = false; this.arms[s].hand = h; this.body.add(h); return this; }
  // where they stand (cm), which way they face (radians), how they lean, where the head points
  stand(o) { this.root.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); this.root.rotation.y = o.ry ?? 0; this.lean.rotation.set(o.lean?.[0] ?? 0, o.lean?.[1] ?? 0, o.lean?.[2] ?? 0);
    const b = o.breath ?? 0; this.body.position.set(0, this.C.sh - this.hip + b * 0.9, 0); this.body.scale.set(1 + b * 0.012, 1 + b * 0.008, 1 + b * 0.022);
    { const G = this.parts.legs, y = this.hip - this.C.sh; if (G) { G.rotation.set(-(o.lean?.[0] ?? 0), 0, -(o.lean?.[2] ?? 0)); G.position.set(0, y, 0).sub(new THREE.Vector3(0, y, 0).applyEuler(G.rotation)); } }   // whoever bends, bends at the hip: the legs stay under them
    this.neck.position.y = this.C.hd[1] - 13 - (o.shrug ?? 0);     // shoulders up round the ears, in cm
    const [yw = 0, pt = 0, rl = 0] = o.head || []; this.neck.rotation.set(pt * 0.4, yw * 0.45, rl * 0.4, 'YXZ'); this.head.rotation.set(pt * 0.6, yw * 0.55, rl * 0.6, 'YXZ'); return this; }
  face(s) { const k = JSON.stringify(s); if (k !== this.sig) { drawFace(this.g, LOOKS[this.who], s); this.tex.needsUpdate = true; this.sig = k; } const h = this.parts.head.material.uniforms; if (h.uJaw) h.uJaw.value = s.open ?? 0; return this; }
  // only what this list names: parts, 'arms', 'head'
  only(...k) { this.root.visible = true; const all = k.length === 0; for (const n in this.parts) this.parts[n].visible = all || k.includes(n); this.head.visible = all || k.includes('head'); for (const s of ['l', 'r']) { const on = all || k.includes('arms') || k.includes('arm_' + s); for (const q of ['up', 'lo', 'cuff', 'blood', 'hand']) if (this.arms[s][q]) this.arms[s][q].visible = on; if (this.arms[s].pinch) this.arms[s].pinch.visible = false; } return this; }
  // s 'l' | 'r' (their own left and right; their left is +x when they face +z). o: { to: [x,y,z] body space or world: true, pole: where the elbow goes, pose, back: which way the back of the hand looks, dir: which way the fingers point, off }
  arm(s, o) {
    const A = this.arms[s], C = this.C, sg = s === 'l' ? 1 : -1, { U, L } = C.arm, S = new THREE.Vector3(sg * (C.joint ?? 16.6), -1.6, -0.3); let W = V(o.to);
    if (o.world) { this.root.updateMatrixWorld(true); const inv = this.body.matrixWorld.clone().invert(), turn = (v) => V(v).transformDirection(inv).toArray(); W.applyMatrix4(inv); o = { ...o, ...(o.pole ? { pole: turn(o.pole) } : {}), ...(o.dir ? { dir: turn(o.dir) } : {}), ...(o.back ? { back: turn(o.back) } : {}) }; }
    const d = W.clone().sub(S); let l = d.length(); const lim = (U + L) * 0.985; if (l > lim) { d.multiplyScalar(lim / l); W = S.clone().add(d); l = lim; } if (l < abs(U - L) + 3) { l = abs(U - L) + 3; }
    const u = d.clone().normalize(), a = (U * U - L * L + l * l) / (2 * l), h = sqrt(max(0, U * U - a * a)), P = V(o.pole ?? [sg * 0.6, -1, -0.5]); P.addScaledVector(u, -P.dot(u)).normalize();
    const E = S.clone().addScaledVector(u, a).addScaledVector(P, h), ue = E.clone().sub(S), ew = W.clone().sub(E);
    A.up.matrix.copy(basis(ue, P)).setPosition(S); A.lo.matrix.copy(basis(ew, P)).setPosition(E); if (A.cuff) A.cuff.matrix.copy(A.lo.matrix); if (A.blood) A.blood.matrix.copy(A.lo.matrix); if (A.pinch) { A.pinch.matrix.copy(A.lo.matrix); const on = A.lo.visible || A.pinch.visible; A.lo.visible = on && !o.pinch; A.pinch.visible = on && !!o.pinch; }
    if (A.hand) { const dir = o.dir ? V(o.dir) : ew.clone(), m = basis(dir, V(o.back ?? [0, 0, 1])); if (s === 'l') m.scale(new THREE.Vector3(-1, 1, 1)); m.setPosition(W.clone().addScaledVector(dir.clone().normalize(), o.off ?? 1.2)); A.hand.matrix.copy(m); A.hand.userData.set(o.pose ?? 'rest'); }
    A.W = W; A.E = E; return this;
  }
  wrist(s) { this.root.updateMatrixWorld(true); return this.arms[s].W.clone().applyMatrix4(this.body.matrixWorld); }
  elbow(s) { this.root.updateMatrixWorld(true); return this.arms[s].E.clone().applyMatrix4(this.body.matrixWorld); }
  // close a hand round something: at = a point on its middle line, axis = which way that line runs, back = where the back of the hand looks (all in the lift's own space), r = how thick it is
  grasp(s, o) { const Z = V(o.back), a = V(o.axis).normalize(); Z.addScaledVector(a, -Z.dot(a)).normalize(); const Y = new THREE.Vector3().crossVectors(Z, a).normalize(), at = V(o.at); this.root.updateMatrixWorld(true); const sh = new THREE.Vector3((s === 'l' ? 1 : -1) * (this.C.joint ?? 16.6), -1.6, 0).applyMatrix4(this.body.matrixWorld);
    if (o.from ? Y.dot(V(o.from)) > 0 : Y.dot(at.clone().sub(sh)) < 0) Y.negate(); /* from: the side our own wrist is on */ const r = o.r ?? 4, to = at.clone().addScaledVector(Y, -(o.palm ?? 7.6)).addScaledVector(Z, r + 1.0);
    return this.arm(s, { to: to.toArray(), world: true, dir: Y.toArray(), back: Z.toArray(), pole: o.pole ?? [(s === 'l' ? 1 : -1) * 0.8, -1, 0], pose: o.pose ?? 'grip', off: 0 }); }
}
