// Reel 56, The Stick That Grows (Curiosity desk; a trial film of the lit-3D format). SET TOUR, not the film yet: the
// camera visits each set in its light, one viewpoint a second, to check the sets, the cards and the props together.
// Every frame is a pure function of t (seek(t)).
import { makeStage } from './stage56.js';
import { boy, cook, judge } from './cast.js';
import { person } from './people.js';
import { makeProps, STICK, FINGER } from './props.js';
import { buildSet, YARD, ROOM, CELL, STREET } from './set56.js';

const { W, H } = window.C;
C.fonts = ['700 118px Fredoka'];
const DUR = C.bt('end');
let st = null, THREE = null, P = null, SET = null, sun = null, hemi = null, skyMat = null, sky = null;
const CARDS = [];

function card(canvas, h, o = {}) {
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(h * canvas.width / canvas.height, h); geo.translate(0, h / 2, 0);
  const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 1, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: o.glow ?? 0.35 });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = false;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  m.userData.turn = o.turn ?? 0.85;
  return m;
}
const stand = (c, x, z, sc = st.scene) => { c.position.set(x, 0, z); sc.add(c); CARDS.push(c); return c; };

// the lights: day, dawn, night, nightmare
const LIGHT = {
  day:   { top: '#3f8fe0', hor: '#bfe0ff', fog: '#cfe6ff', dens: 0.004, hs: '#cfe4ff', hg: '#d09a62', hi: 1.25, sc: '#fff1dc', si: 3.2, dir: [-0.5, 1.0, 0.35], exp: 1.0 },
  dawn:  { top: '#6e9fe0', hor: '#ffc89a', fog: '#f3d2b8', dens: 0.004, hs: '#e0e4ff', hg: '#e0a878', hi: 1.45, sc: '#ffcf96', si: 3.6, dir: [-1.0, 0.5, 0.35], exp: 1.05 },
  night: { top: '#0b1840', hor: '#24467e', fog: '#1d3160', dens: 0.008, hs: '#6f93e0', hg: '#2a3a66', hi: 1.3, sc: '#b8d0ff', si: 2.2, dir: [0.4, 1.0, -0.5], exp: 1.1 },
  red:   { top: '#3a0808', hor: '#a3261a', fog: '#5a1410', dens: 0.02, hs: '#ff6a4a', hg: '#3a0a08', hi: 0.9, sc: '#ff5a3a', si: 2.0, dir: [0.2, 0.6, 1.0], exp: 1.0 },
};
function setLight(L) {
  const sc = st.scene;
  sc.fog.color.set(L.fog); sc.fog.density = L.dens; sc.background.set(L.fog);
  hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
  sun.color.set(L.sc); sun.intensity = L.si;
  skyMat.uniforms.uTop.value.set(L.top); skyMat.uniforms.uHor.value.set(L.hor);
  st.renderer.toneMappingExposure = L.exp;
  return new THREE.Vector3(...L.dir).normalize();
}

function build(root) {
  st = makeStage(root, { fov: 30, exposure: 1.0, bg: '#9cc8ef', fog: { color: '#cfe6ff', density: 0.004 }, far: 1200, bloom: { strength: 0.25, radius: 0.4, threshold: 0.95 } });
  THREE = st.THREE; P = makeProps(THREE);
  const sc = st.scene;
  SET = buildSet(st, THREE, P);
  // the sky: a big sphere, a gradient from the horizon up
  skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: { value: new THREE.Color('#3f8fe0') }, uHor: { value: new THREE.Color('#bfe0ff') } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uTop, uHor; varying vec3 vD; void main(){ float k = smoothstep(-0.05, 0.6, vD.y); gl_FragColor = vec4(mix(uHor, uTop, k), 1.0); }' });
  sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat); sky.renderOrder = -1; sc.add(sky);
  hemi = new THREE.HemisphereLight('#cfe4ff', '#d09a62', 1.2); sc.add(hemi);
  sun = new THREE.DirectionalLight('#fff1dc', 3.0); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 80 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  sc.add(sun); sc.add(sun.target);
  // the cast for the tour: frame 0's line-up. The cloth and sticks in front, the boy behind them, the judge at the right
  // pointing, two servants beside the boy, and the cook at the back in the kitchen doorway with the chillies
  const cloth = P.cloth(0.9, 0.6); cloth.position.set(-1.2, 0.012, 1.0); sc.add(cloth);
  for (let i = 0; i < 5; i++) { const s = P.stick(i === 3 ? STICK - FINGER : STICK, 10 + i); s.rotation.set(-Math.PI / 2, 0, -0.04 + 0.02 * i); s.position.set(-1.48 + i * 0.14, 0.03, 1.2); sc.add(s); }
  stand(card(boy('terror'), 1.42), -1.15, -0.3);
  stand(card(judge('point'), 1.72), 0.15, 0.35);
  stand(card(cook('calm'), 1.58), -YARD + 0.75, -1.15);
  stand(card(person.doorkeeper('worried'), 1.72), -2.35, -0.7);
  stand(card(person.maid('worried'), 1.52), -0.2, -1.2);
  stand(card(person.gardener('worried'), 1.62), -3.3, -1.6);
}

// the tour: [time, light, camera position, target, fov]
const TOUR = [
  [0, 'dawn', [-1.0, 0.75, 3.2], [-1.6, 0.85, -0.4], 38],
  [1, 'day', [0, 9, 13], [0, 2.5, -2], 40],
  [2, 'night', [0, 14, 0.8], [0, 0, 0.6], 40],
  [3, 'day', [0, 140, 40], [0, 0, 0], 40],
  [4, 'day', [0, 1.7, 9], [0, 3, STREET.z1], 40],
  [5, 'night', [ROOM.x, 0.95, 0.9], [ROOM.x, 0.42, 0], 30],
  [6, 'day', [CELL.x, 1.5, 4.6], [CELL.x, 1.4, 0], 40],
  [7, 'red', [0.8, 0.5, 3.4], [0.6, 1.4, 0], 40],
];
function frame(t) {
  const { camera, look } = st;
  const [ , name, pos, tgt, fov] = TOUR[Math.min(TOUR.length - 1, Math.floor(t))];
  const L = setLight(LIGHT[name]);
  camera.fov = fov; camera.position.set(...pos); camera.lookAt(...tgt); camera.updateProjectionMatrix();
  const centre = new THREE.Vector3(...tgt).setY(0);
  sun.target.position.copy(centre); sun.position.copy(centre).addScaledVector(L, 40); sun.target.updateMatrixWorld();
  SET.groups.cots.visible = name === 'night';
  SET.gate.open(name === 'day' ? 1 : 0);
  for (const m of CARDS) { const dx = camera.position.x - m.position.x, dz = camera.position.z - m.position.z; m.rotation.y = m.userData.turn * Math.atan2(dx, dz); }
  look.ao.radius = 0.35; look.ao.intensity = 0.45; look.dof.aperture = 0; look.finish.uGrain.value = 0; look.finish.uVig.value = 0.15;
  st.render();
}

C.scene({ name: 'tour', from: 0, to: 'end', build(root, S) { S.el = root; }, run(t, b, S) { if (!st) build(S.el); frame(t); } });
UI.endcard();
C.start();
