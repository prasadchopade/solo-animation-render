// bench.js: one thing at a time, to look at it (not part of the film)
import { THREE, G, Painter, lin, V3, cloth, skin, eyeball, hair, place, solidGeo } from './paint.js';
import { Solid } from './sdf.js';
import { headSolid, HEAD, EYE } from './head.js';
import * as M from './person.js';
import { SHOTS } from './sets.js';
import { roomMeshes, shotCam } from './paint.js';
import * as Q from './people.js';
import * as F from './shots.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight;
const num = (k, d) => (q.has(k) ? +q.get(k) : d);
await document.fonts.load('700 100px Bahn', '12');
const canvas = document.createElement('canvas'); document.body.appendChild(canvas);
const P = new Painter(canvas, W, H), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(num('fov', 20), W / H, 0.05, 50);
const what = q.get('what') || 'head', t0 = performance.now();
G.uAmb.value = [[.30, .33, .36], [.42, .46, .48], [.46, .52, .56], [.26, .25, .24], [.36, .40, .42], [.2, .24, .26]].map((a) => V3(...a));
P.setSun([num('lx', -0.75), num('ly', 0.5), num('lz', 0.6)], [2.1, 1.78, 1.32], [0, 0, 0], 0.5, 4);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(4, 4, 1, 1), place({ brushy: .2 })); const wc = new Float32Array(12); for (let i = 0; i < 4; i++) wc.set(lin(0x5f9a8c).toArray(), i * 3); wall.geometry.setAttribute('color', new THREE.BufferAttribute(wc, 3)); wall.geometry.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(4).fill(1), 1)); wall.position.z = -0.8; scene.add(wall);
if (what === 'head') {
  const ps = JSON.parse(q.get('p') || '{}'), s = headSolid(ps), m = s.mesh({ h: num('h', 0.0024) });
  const sk = skin(0xd6a184, { face: (ps.face ?? 1) > 0.02 ? 1 : 0, brow: 0x3a2618, lip: 0xb2615a });
  const u = sk.uniforms; if (ps.open) u.uMouth.value.w = ps.open; if (ps.browUp) u.uBrow.value.x = ps.browUp;
  const p = { ...HEAD, ...ps }; u.uLids.value.set(0.0058 * p.lidU, 0.0046 * p.lidL, 1, 0);
  const head = new THREE.Group(); head.add(new THREE.Mesh(solidGeo(m), sk));
  if ((ps.face ?? 1) > 0.02) for (const k of [1, -1]) { const e = new Solid().ell([k * EYE.x, EYE.y, EYE.z], [EYE.r, EYE.r, EYE.r], 0.001); const mt = eyeball(0x5a4030); mt.uniforms.uC.value.set(k * EYE.x, EYE.y, EYE.z); mt.uniforms.uGaze.value.set(num('gx', 0), num('gy', 0), 1); mt.uniforms.uUp.value = 0.0058 * p.lidU; head.add(new THREE.Mesh(solidGeo(e.mesh({ h: 0.0012 })), mt)); }
  head.rotation.y = num('ry', 0) * Math.PI / 180; head.rotation.x = num('rx', 0) * Math.PI / 180; scene.add(head);
  cam.position.set(0, -0.03, num('d', 1.25)); cam.lookAt(0, num('cy', -0.045), 0);
}
if (what === 'bust') {
  const ry = num('ry', 0), face = num('face', 0), pose = {
    hip: {}, spine: { pitch: 3 }, neck: { pitch: 6 }, head: { pitch: num('hp', -6), yaw: num('hy', 0), roll: num('hr', 0) },
    R: { hand: [-0.055, 1.375, 0.215], pole: [-1, -0.75, 0.1], f: [0.60, 0.72, -0.28], n: [0.35, 0.05, -0.9], fingers: M.PINCH },
    L: q.get('two') ? { hand: [0.075, 1.375, 0.115], pole: [1, -0.9, 0.2], f: [-0.10, 0.97, 0.10], n: [-0.72, 0.05, -0.65], fingers: M.FLAT } : {},
  };
  if (q.get('two')) pose.R = { hand: [-0.075, 1.375, 0.115], pole: [-1, -0.9, 0.2], f: [0.10, 0.97, 0.10], n: [0.72, 0.05, -0.65], fingers: M.FLAT };
  const b = M.bones(pose), root = new THREE.Group(); scene.add(root);
  const J = new Solid(); M.jacket(J, b, M.WOMAN, { bust: 0.8 }); M.opening(J, b); const K = new Solid(); M.collar(K, b); const T = new Solid(); M.chestSkin(T, b);
  const pj = cloth(0xc9d6d4, { stripe: 0x4d6f86, stripes: 1, stripeW: 0.62 });
  const F1 = J.field(), F2 = K.field();
  root.add(new THREE.Mesh(solidGeo(J.mesh({ h: 0.006, ao: [F2] })), pj)); root.add(new THREE.Mesh(solidGeo(K.mesh({ h: 0.0032, ao: [F1] })), cloth(0xd4ddd9)));
  const sk = skin(0xd6a184, { face, brow: 0x2e1f17, lip: 0xb2615a }); root.add(new THREE.Mesh(solidGeo(T.mesh({ h: 0.005, ao: [F1, F2] })), sk));
  for (const k of ['L', 'R']) { const h = new Solid(); M.hand(h, b['arm' + k]); root.add(new THREE.Mesh(solidGeo(h.mesh({ h: 0.0026, ao: [F1] })), sk)); }
  const head = new THREE.Group(); M.setM(head, b.head); root.add(head);
  const hs = { face, noseL: 0.92, noseW: 0.86, jaw: 0.92, neck: 0.94, lips: 1.05, brow: 0.8, browUp: num('bu', 0), smile: num('sm', 0), open: num('op', 0), lidU: num('lu', 0.72), lidL: 0.8 };
  head.add(new THREE.Mesh(M.makeHead({ sculpt: hs, hq: 0.0028 }), sk)); sk.uniforms.uLids.value.set(0.0058 * hs.lidU, 0.0046 * hs.lidL, 1, 0);
  const H1 = new Solid(); M.bob(H1, { mess: num('mess', 0.6) }); head.add(new THREE.Mesh(solidGeo(H1.mesh({ h: 0.0034 })), hair(0x2b1d16, { shine: 0x7a5a44 })));
  if (face) for (const k of [1, -1]) { const e = new Solid().ell([k * EYE.x, EYE.y, EYE.z], [EYE.r, EYE.r, EYE.r], 0.001), mt = eyeball(0x4a3426); mt.uniforms.uC.value.set(k * EYE.x, EYE.y, EYE.z); mt.uniforms.uUp.value = 0.0058 * hs.lidU; head.add(new THREE.Mesh(solidGeo(e.mesh({ h: 0.0012 })), mt)); }
  root.rotation.y = ry * Math.PI / 180;
  P.setSun([num('lx', -0.75), num('ly', 0.42), num('lz', 0.62)], [2.1, 1.78, 1.32], [0, 1.35, 0], 0.6, 4);
  cam.position.set(0, 1.42, num('d', 2.6)); cam.lookAt(0, num('cy', 1.36), 0);
}
if (what === 'her') {
  const walk = num('st', 0.22), pose = { hip: { y: -0.012, yaw: 4 }, spine: { pitch: 4, yaw: -6 }, neck: { pitch: 6 }, head: { pitch: num('hp', -4), yaw: num('hy', 0), roll: 2 }, legL: { foot: [0.095, 0.075, walk], yaw: 6 }, legR: { foot: [-0.095, 0.100, -walk], yaw: -6, pitch: 18 }, L: { hand: [0.26, 0.86, -0.02] }, R: { hand: [-0.27, 0.92, 0.18] }, scarf: { tail: [0.02, 0, -0.03] } };
  const her = new M.Person({ faceless: true, wear: 'coat', colours: { top: 0x26344f, legs: 0x2b2f38, scarf: 0xa62a22 }, scarf: { up: 1 }, hat: { down: 1 }, hairOpt: { fringe: 0 }, skin: 0xd6a184 }); her.pose(pose); her.g.rotation.y = num('ry', -25) * Math.PI / 180; her.g.position.y = -0.0; scene.add(her.g);
  P.setSun([num('lx', -0.75), num('ly', 0.42), num('lz', 0.62)], [2.3, 1.85, 1.3], [0, 0.9, 0], 1.3, 4); cam.position.set(0, 1.2, num('d', 6)); cam.lookAt(0, num('cy', 0.88), 0);
}
if (what === 'riders') {
  const ids = (q.get('ids') || '0,1,2,3,4').split(',').map(Number); ids.forEach((i, j) => { const p = Q.rider(Q.RIDERS[i], { k: 1 }); Q.rideAt(p, {}); p.g.position.set((j - (ids.length - 1) / 2) * 0.62, 0, 0); p.g.rotation.y = num('ry', 10) * Math.PI / 180; scene.add(p.g); });
  P.setSun([num('lx', -0.75), num('ly', 0.42), num('lz', 0.62)], [2.3, 1.85, 1.3], [0, 1.2, 0], 1.8, 4); cam.position.set(0, 1.45, num('d', 5)); cam.lookAt(0, num('cy', 1.35), 0);
}
if (what === 'shot') { const id = q.get('id'), S = new F[id](JSON.parse(q.get('o') || '{}')); await F.loadLight(S.set); S.render(P, num('t', 0)); console.log(id, (performance.now() - t0).toFixed(0) + ' ms'); } else
if (what === 'set') {
  const id = q.get('shot'), S = SHOTS[id], L = await (await fetch('light/' + id + '.json')).json(); scene.remove(wall);
  const tx = await new THREE.TextureLoader().loadAsync('light/' + id + '.webp'); tx.colorSpace = THREE.NoColorSpace; tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.generateMipmaps = false;
  G.uBake.value = tx; G.uBakeOn.value = q.has('nobake') ? 0 : 1; G.uBakeGain.value = L.gain * num('bg', 1); G.uExpo.value = num('ex', 1);
  scene.add(roomMeshes(S.room(), { sky: num('sky', 1.4) }));
  if (S.sun) P.setSun(S.sun.dir, S.sun.col, S.sunBox?.[0] || [0, 1.0, -4.6], S.sunBox?.[1] || 6.2, 12); else G.uSunCol.value.set(0, 0, 0);
  const c = shotCam(S.cam, W, H);
  P.render(scene, c, { rad: num('rad', 4), canvas: num('cv', .035), haze: { amount: num('hz', 0.03), lo: [-1.15, 0, -10.5], hi: [1.15, 2.6, 1], tint: [1, .97, .9], puff: [0.9, 0.5, -5.2, num('pf', 0)] } });
} else P.render(scene, cam, { rad: num('rad', 4), canvas: num('cv', .05) });
console.log(what, (performance.now() - t0).toFixed(0) + ' ms');
window.READY = Promise.resolve(true);
