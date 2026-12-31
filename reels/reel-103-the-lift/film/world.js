// Everybody and everything, built once. A shot only says where they stand and what they do.
import * as THREE from 'three';
import { Actor, loadMeshes, mesh, hand, newId } from './actors.js';
import { STUFF } from './looks.js';
import { CAST } from './cast.js';
import { buildLift } from './lift.js';
const JOINT = { red: 16.4, old: 14.2, suit: 18.8, cour: 18.8, girl: 15.0, big: 22.0 };
export const HAND = { red: ['woman', ['rest', 'point', 'grip', 'claw', 'hold', 'open']], old: ['old', ['hold', 'grip', 'claw']], suit: ['man', ['rest', 'point', 'grip', 'hold', 'open']], cour: ['man', ['rest', 'grip', 'hold', 'open']], girl: ['woman', ['rest', 'hold', 'grip', 'open']], big: ['big', ['rest', 'open', 'fist', 'hold', 'grip', 'claw', 'let0', 'let1', 'let2', 'let3', 'let4', 'let5', 'let6', 'let7', 'let8']] };
export async function buildWorld(N, o = {}) {
  const who = o.who || Object.keys(CAST), names = new Set(); for (const w of who) { for (const p in CAST[w].parts) names.add(`${w}.${p}`); for (const p in CAST[w].arms) names.add(`${w}.arm_${p}`); for (const p of HAND[w][1]) { names.add(`hand_${HAND[w][0]}_${p}`); if (!/^let/.test(p)) names.add(`nail_${HAND[w][0]}_${p}`); } }
  for (const p of ['sock', 'bag', 'ball', 'puffer', 'can', 'lunch']) names.add('prop.' + p);
  const M = await loadMeshes(o.base || 'mesh/', [...names]), S = new THREE.Scene(), w = { N, M, scene: S, A: {}, P: {}, cam: new THREE.PerspectiveCamera(84, N.W / N.H, 4, 700) };
  w.L = buildLift(N); S.add(w.L.group);
  for (const k of who) { const a = w.A[k] = new Actor(N, M, k, { joint: JOINT[k], ...(k === 'cour' ? { cast: 1 } : {}), ...CAST[k] }); a.addHand(M, 'l', ...HAND[k]).addHand(M, 'r', ...HAND[k]); S.add(a.root); }
  for (const k of ['glasses']) if (w.A.old) w.A.old.parts[k].userData.noShadow = true;
  // ---- things
  const P = w.P, grp = (...m) => { const g = new THREE.Group(); g.add(...m); S.add(g); return g; }, flat = (geo) => { geo.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count), 1)); return geo; };
  const bx = (a, b, c, stuff, q = {}) => mesh(N, flat(new THREE.BoxGeometry(a, b, c)), stuff, q), rod = (r, len, stuff, q = {}) => mesh(N, flat(new THREE.CylinderGeometry(r, r * (q.taper ?? 1), len, 14)), stuff, q);
  P.puffer = grp(mesh(N, M['prop.puffer'], 'blue'), mesh(N, M['prop.can'], 'paper'));
  P.lunch = grp(mesh(N, M['prop.lunch'], 'kraft'));
  // needles: 34 cm, a knob at one end, a point at the other; they cross in the sock
  const needle = () => { const g = new THREE.Group(), id = newId(), a = rod(0.3, 33, 'needle', { id }), b = mesh(N, flat(new THREE.ConeGeometry(0.3, 2.2, 14)), 'needle', { id }), c = mesh(N, flat(new THREE.SphereGeometry(0.85, 16, 12)), 'ink', {}); b.position.y = 17.6; c.position.y = -16.6; g.add(a, b, c); return g; };
  P.n1 = needle(); P.n2 = needle(); P.sock = mesh(N, M['prop.sock'], 'grey2'); P.knit = grp(P.n1, P.n2, P.sock); P.bag = grp(mesh(N, M['prop.bag'], 'grey'));
  // the box: white card, a string, a window in the lid
  { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#ff0000'; g.fillRect(238, 0, 10, 512); g.fillRect(0, 238, 512, 10); g.fillRect(262, 0, 4, 512); P.boxTex = new THREE.CanvasTexture(c); P.boxTex.colorSpace = THREE.NoColorSpace; const b = bx(31, 17, 31, 'paper', { map: P.boxTex, box: [-15.5, -8.5, 15.5, 8.5], zmin: -99 }); const lid = bx(32, 4.4, 32, 'paper'); lid.position.y = 7.6; const s1 = bx(32.6, 0.5, 0.9, 'ink'), s2 = bx(0.9, 0.5, 32.6, 'ink'); s1.position.y = s2.position.y = 9.9; const f1 = bx(0.9, 17.6, 32.5, 'ink'), f2 = bx(32.5, 17.6, 0.9, 'ink'); P.box = grp(b, lid, s1, s2, f1, f2); }
  // her phone: a slab with a lit face
  { const b = bx(7.4, 15.4, 0.9, 'ink'), f = bx(6.7, 14.4, 0.2, 'glow', { emit: 1 }); f.position.z = 0.5; P.phone = grp(b, f); }
  w.hide = () => { for (const [u, a, b, c] of (w.toned || []).reverse()) { u.uLit.value.copy(a); u.uMid.value.copy(b); u.uDark.value.copy(c); } w.toned = []; for (const k in w.A) w.A[k].root.visible = false; for (const k of ['puffer', 'lunch', 'knit', 'bag', 'box', 'phone']) P[k].visible = false; N.U.uGlow.value.set(0, 0, 0, 0); w.dark(P.puffer, 0); w.L.group.visible = true; w.L.lampOff(0); for (const k in w.A) { w.A[k].only(); w.A[k].root.visible = false; } };
  w.tone = (q, c) => { const u = q.material.uniforms; (w.toned ||= []).push([u, u.uLit.value.clone(), u.uMid.value.clone(), u.uDark.value.clone()]); ['uLit', 'uMid', 'uDark'].forEach((k, i) => u[k].value.setStyle(c[i], THREE.LinearSRGBColorSpace)); };
  // nobody can see yet what it is: the thing goes black
  w.dark = (g, on) => g.traverse((q) => { if (!q.isMesh) return; const u = q.material.uniforms, o = q.userData; if (!o.col) o.col = [u.uLit, u.uMid, u.uDark, u.uRimC].map((v) => v.value.clone()); [u.uLit, u.uMid, u.uDark, u.uRimC].forEach((v, i) => { v.value.copy(o.col[i]); if (on) v.value.setRGB(...[[0.1, 0.12, 0.14], [0.05, 0.06, 0.075], [0.03, 0.035, 0.045], [0.05, 0.06, 0.075]][i]); }); });
  // put a thing in somebody's hand: pos and three axes in their body space
  w.hold = (a, obj, m) => { a.root.updateMatrixWorld(true); obj.visible = true; obj.matrixAutoUpdate = false; obj.matrix.multiplyMatrices(a.body.matrixWorld, m); };
  w.inHand = (a, s, obj, m) => { a.root.updateMatrixWorld(true); obj.visible = true; obj.matrixAutoUpdate = false; const h = a.arms[s].hand.matrix.clone(); if (s === 'l') h.multiply(new THREE.Matrix4().makeScale(-1, 1, 1)); obj.matrix.copy(a.body.matrixWorld).multiply(h).multiply(m); };
  w.put = (obj, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { obj.visible = true; obj.matrixAutoUpdate = true; obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.setScalar(s); };
  return w;
}
export const M4 = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
