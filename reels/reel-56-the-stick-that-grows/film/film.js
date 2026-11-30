// Reel 56, The Stick That Grows (Curiosity desk; a trial film of the lit-3D format). Flat drawn characters standing in
// lit 3D sets, a new shot or a big move every 1-2 s, each cut keyed to a word of the placed voice (film/words.js).
// The shots follow docs/shotlist.md (draft 4). Our own story, cast and sets; no real person or place.
// Every frame is a pure function of t (seek(t)): pose(t) sets everything the frame shows from scratch (who is where,
// which face, the props, the light, the camera), so no state carries from one frame to the next.
import { makeStage } from './stage56.js';
import { boy, cook, judge, sleeper, hands, fist, grabArm, SPEC } from './cast.js';
import { person, PEOPLE } from './people.js';
import { makeProps, STICK, FINGER } from './props.js';
import { buildSet, YARD, ROOM, CELL, STREET } from './set56.js';

const { W, H } = window.C;
C.fonts = ['700 112px Fredoka'];
const END = C.bt('end');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = (k) => k * k * (3 - 2 * k);
const eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const eout = (k) => 1 - Math.pow(1 - k, 3);
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------------ the narration's clock
const VO = window.VO || [], WORDS = window.WORDS || [];
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function wd(id, w, nth = 0) { const xs = WORDS.filter((q) => q.p === id && norm(q.w) === norm(w)); if (!xs[nth]) throw new Error(`film.js: no word "${w}" in ${id}`); return xs[nth]; }
const at = (id, w, nth) => wd(id, w, nth).t0, upto = (id, w, nth) => wd(id, w, nth).t1;
const L0 = (id) => VO.find((v) => v.id === id).t0, L1 = (id) => VO.find((v) => v.id === id).t1;

// the cuts, each just before the word it lands on
const T = {
  s2: at('n01', 'sent') - 0.04, s3: L0('n02') - 0.04, empty: at('n02', 'necklace') + 0.04, s4: at('n02', 'and') - 0.03,
  s5: at('n02', 'five') - 0.05, s5b: at('n02', 'in') - 0.02, s6: L0('n03') - 0.04, s7: at('n03', 'gave') - 0.03,
  s8: at('n03', 'same') - 0.04, s9: L0('n04') - 0.04, s10: at('n04', 'a') - 0.02, s11: L0('n05') - 0.04,
  s12: L0('n06') - 0.04, s13: at('n06', 'and') - 0.04, s14: at('n06', 'would') - 0.06, s15: L0('n07') - 0.04,
  s16: at('n07', 'to') - 0.04, s17: L0('n08') - 0.04, s18: at('n08', 'held') - 0.04, s19: at('n08', 'because') - 0.04,
  s20: L0('n09') - 0.04, s21: at('n09', 'and') - 0.04, s22: L1('n09'), s23: L0('n10') - 0.04, s24: L0('n12') - 0.04,
  s25: L0('n13') - 0.04,
};

let st, THREE, P, SET, sun, hemi, skyMat, sky, capG, blobTex;
const ACT = {}, FLAT = {}, GLINTS = [];
let STK, KNIFE, CARRY, GHOST, SHADOWHAND, SHADOWJUDGE;

// ------------------------------------------------------------------ cards
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
function cardMat(t0, glow) {
  const mat = new THREE.MeshStandardMaterial({ map: t0, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 1, emissive: '#ffffff', emissiveMap: t0, emissiveIntensity: glow });
  return mat;
}
// a standing card: its variants (faces, poses) are whole canvases, swapped by key (a face never animates inside)
function actor(name, variants, h, o = {}) {
  const keys = Object.keys(variants), texs = {};
  for (const k of keys) texs[k] = tex(variants[k]);
  const c0 = variants[keys[0]], w = h * c0.width / c0.height;
  const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
  const mat = cardMat(texs[keys[0]], o.glow ?? 0.32);
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = false; m.rotation.order = 'YXZ';
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: texs[keys[0]], alphaTest: 0.5 });
  st.scene.add(m);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, color: '#000000', transparent: true, opacity: 0.4, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.scale.set(w * 0.75, w * 0.32, 1); st.scene.add(blob);
  const a = { name, m, mat, texs, h, w, key: keys[0], blob, turn: 0.85, cw: c0.width, ch: c0.height, kind: o.kind || 'figure', skin: o.skin || null,
    show(k) { if (!texs[k]) throw new Error(`${name}: no variant ${k}`); if (this.key !== k) { mat.map = mat.emissiveMap = texs[k]; m.customDepthMaterial.map = texs[k]; this.key = k; } } };
  ACT[name] = a; return a;
}
// a card lying flat (sleepers on their cots, hands on the cloth): the canvas's top toward -z before its heading
function flat(name, variants, len, o = {}) {
  const keys = Object.keys(variants), texs = {};
  for (const k of keys) texs[k] = tex(variants[k]);
  const c0 = variants[keys[0]], w = len * c0.width / c0.height;
  const geo = new THREE.PlaneGeometry(w, len); geo.rotateX(-Math.PI / 2);
  const mat = cardMat(texs[keys[0]], o.glow ?? 0.3);
  const m = new THREE.Mesh(geo, mat); m.castShadow = o.shadow ?? true; m.receiveShadow = false;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: texs[keys[0]], alphaTest: 0.5 });
  st.scene.add(m);
  const a = { name, m, mat, texs, len, w, key: keys[0], cw: c0.width, ch: c0.height, kind: o.kind || 'sleeper', skin: o.skin || null,
    show(k) { if (!texs[k]) throw new Error(`${name}: no variant ${k}`); if (this.key !== k) { mat.map = mat.emissiveMap = texs[k]; m.customDepthMaterial.map = texs[k]; this.key = k; } } };
  FLAT[name] = a; return a;
}
// per frame: show a standing card at (x, z), facing the camera by `turn` (applied after the camera is set)
function put(name, key, x, z, o = {}) {
  const a = ACT[name]; a.show(key); a.m.visible = true;
  a.m.position.set(x, o.y ?? 0, z);
  const s = o.s ?? 1; a.m.scale.set(o.mirror ? -s : s, s, s);
  a.m.rotation.set(0, o.yaw ?? 0, o.lean ?? 0); a.turn = o.turn ?? 0.85; a.yaw = o.yaw ?? 0;
  a.blob.visible = o.blob ?? true; a.blob.position.set(x, (o.y ?? 0) + 0.006, z); a.blob.scale.set(a.w * 0.75 * s, a.w * 0.32 * s, 1);
  return a;
}
function putFlat(name, key, x, y, z, heading = 0, s = 1) {
  const a = FLAT[name]; a.show(key); a.m.visible = true;
  a.m.position.set(x, y, z); a.m.rotation.set(0, heading, 0); a.m.scale.setScalar(s); return a;
}
// a point on a standing card's canvas (cx, cy in canvas pixels), in world space (after the card is turned)
const tmpV = () => new THREE.Vector3();
function cardPoint(a, cx, cy, dz = 0) {
  a.m.updateMatrixWorld(true);
  return a.m.localToWorld(tmpV().set((cx / a.cw - 0.5) * a.w, (1 - cy / a.ch) * a.h, dz));
}

// ------------------------------------------------------------------ sticks
// the five sticks (seeds 10-14; the boy's is index 3), the boy's cut short, the piece he cut off, and a spare for the
// judge's demonstration. A stick's origin is its butt end; it runs along its own +y
function lay(s, x, y, z, heading) { s.visible = true; s.rotation.set(-Math.PI / 2, heading, 0, 'YXZ'); s.position.set(x, y + 0.012, z); }
function upright(s, base, lean = 0) { s.visible = true; s.rotation.set(0, 0, lean, 'YXZ'); s.position.copy(base); }

// ------------------------------------------------------------------ build
function build(root) {
  st = makeStage(root, { fov: 40, exposure: 1.0, bg: '#9cc8ef', fog: { color: '#cfe6ff', density: 0.004 }, far: 1500, bloom: { strength: 0.22, radius: 0.4, threshold: 0.95 } });
  THREE = st.THREE; P = makeProps(THREE);
  const sc = st.scene;
  SET = buildSet(st, THREE, P);
  {
    const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d');
    const r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128);
    blobTex = new THREE.CanvasTexture(c);
  }
  skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: { value: new THREE.Color('#3f8fe0') }, uHor: { value: new THREE.Color('#bfe0ff') } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: 'uniform vec3 uTop, uHor; varying vec3 vD; void main(){ float k = smoothstep(-0.05, 0.6, vD.y); gl_FragColor = vec4(mix(uHor, uTop, k), 1.0); }' });
  sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; sc.add(sky);
  hemi = new THREE.HemisphereLight('#cfe4ff', '#d09a62', 1.2); sc.add(hemi);
  sun = new THREE.DirectionalLight('#fff1dc', 3.0); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  sc.add(sun); sc.add(sun.target);

  // the cast. The five servants: the doorkeeper, the maid, the cook, the gardener and the boy
  const bare = (k) => ({ ...PEOPLE[k], prop: null });
  const sk = (sp) => ({ skin: [sp.skin, sp.skinD] });
  actor('boy', { nervous: boy('nervous'), terror: boy('terror'), cry: boy('cry'), hold: boy('nervous', 'hold'), holdT: boy('terror', 'hold') }, 1.42, sk(SPEC.boy));
  actor('cook', { calm: cook('calm'), hold: cook('calm', 'hold'), yawn: cook('yawn', 'hold'), sly: cook('sly'), reach: cook('sly', 'reach'), back: cook('calm', 'back'), back2: cook('calm', 'back2') }, 1.58, sk(SPEC.cook));
  actor('judge', { stern: judge('stern'), sly: judge('sly'), point: judge('point'), triumph: judge('triumph'), accuse: judge('accuse') }, 1.72, sk(SPEC.judge));
  actor('gardener', { w: person(PEOPLE.gardener, 'worried'), hold: person(bare('gardener'), 'worried', 'hold'), c: person(bare('gardener'), 'cheer', 'cheer'), s: person(bare('gardener'), 'shock'), l: person(bare('gardener'), 'look') }, 1.62, sk(PEOPLE.gardener));
  actor('doorkeeper', { w: person(PEOPLE.doorkeeper, 'worried'), hold: person(bare('doorkeeper'), 'worried', 'hold'), c: person(bare('doorkeeper'), 'cheer', 'cheer'), s: person(bare('doorkeeper'), 'shock'), l: person(bare('doorkeeper'), 'look') }, 1.74, sk(PEOPLE.doorkeeper));
  actor('maid', { w: person(PEOPLE.maid, 'worried'), hold: person(bare('maid'), 'worried', 'hold'), c: person(bare('maid'), 'cheer', 'cheer'), s: person(bare('maid'), 'shock'), l: person(bare('maid'), 'look') }, 1.52, sk(PEOPLE.maid));
  actor('merchant', { s: person(PEOPLE.merchant, 'shock'), c: person(PEOPLE.merchant, 'cheer', 'cheer'), a: person(PEOPLE.merchant, 'angry') }, 1.6, sk(PEOPLE.merchant));
  actor('guard', { grab: person(PEOPLE.guard, 'angry', 'grab'), n: person(PEOPLE.guard, 'neutral') }, 1.78, sk(PEOPLE.guard));
  actor('guard2', { grab: person(PEOPLE.guard2, 'angry', 'grab'), n: person(PEOPLE.guard2, 'neutral') }, 1.7, sk(PEOPLE.guard2));
  actor('mole', { c: person(PEOPLE.moleguy, 'cheer', 'cheer'), n: person(PEOPLE.moleguy, 'neutral') }, 1.66, sk(PEOPLE.moleguy));
  const TOWN = ['potwoman', 'oldman', 'drummer', 'child', 'sariwoman', 'vendor', 'youth', 'aunty'];
  const TH = { potwoman: 1.55, oldman: 1.6, drummer: 1.7, child: 1.05, sariwoman: 1.52, vendor: 1.66, youth: 1.68, aunty: 1.5 };
  for (const k of TOWN) actor(k, { n: person(PEOPLE[k], 'neutral'), c: person(PEOPLE[k], 'cheer', 'cheer'), s: person(PEOPLE[k], 'shock'), l: person(PEOPLE[k], 'look') }, TH[k], sk(PEOPLE[k]));
  // asleep on the cots, seen from above (the canvas is a 1.8 m bed)
  flat('sl_boy', { awake: sleeper('boy', 'awake') }, 1.78, sk(SPEC.boy));
  flat('sl_cook', { smile: sleeper('cook', 'smile'), one: sleeper('cook', 'oneeye') }, 1.78, sk(SPEC.cook));
  flat('sl_gardener', { a: sleeper('gardener', 'asleep') }, 1.78, sk(PEOPLE.gardener));
  flat('sl_doorkeeper', { a: sleeper('doorkeeper', 'asleep') }, 1.78, sk(PEOPLE.doorkeeper));
  flat('sl_maid', { a: sleeper('maid', 'asleep') }, 1.78, sk(PEOPLE.maid));
  // hands: the judge's forefinger, the boy's forefinger (flat, on the cloth / the cot) and five fists round sticks
  flat('jfinger', { f: hands('judgeFinger') }, 0.21, { kind: 'arm' });
  flat('bfinger', { f: hands('boyFinger') }, 0.2, { kind: 'arm' });
  actor('jarm', { f: hands('judgeFinger') }, 0.36, { glow: 0.3, kind: 'arm' });
  const sl = (k) => ({ skin: PEOPLE[k].skin, skinD: PEOPLE[k].skinD, sleeve: PEOPLE[k].top, sleeveD: PEOPLE[k].topD });
  const FISTS = { doorkeeper: sl('doorkeeper'), maid: { ...sl('maid'), sleeve: PEOPLE.maid.blouse, sleeveD: PEOPLE.maid.blouseD }, cook: { skin: SPEC.cook.skin, skinD: SPEC.cook.skinD, sleeve: SPEC.cook.kurta, sleeveD: SPEC.cook.kurtaD }, gardener: sl('gardener'), boy: { skin: SPEC.boy.skin, skinD: SPEC.boy.skinD, sleeve: SPEC.boy.kurta, sleeveD: SPEC.boy.kurtaD } };
  for (const [k, sp] of Object.entries(FISTS)) actor('fist_' + k, { f: fist(sp) }, 0.36, { glow: 0.3, kind: 'fist' });
  for (const k of ['guard', 'guard2']) actor('arm_' + k, { g: grabArm({ skin: PEOPLE[k].skin, skinD: PEOPLE[k].skinD, sleeve: PEOPLE[k].top, sleeveD: PEOPLE[k].topD }) }, 0.32, { glow: 0.3, kind: 'grab' });

  // the props
  STK = { full: [10, 11, 12, 13, 14].map((s) => P.stick(STICK, s)), short: P.stick(STICK - FINGER, 13), piece: P.stick(FINGER, 13), demo: P.stick(STICK, 15) };
  for (const s of [...STK.full, STK.short, STK.piece, STK.demo]) sc.add(s);
  STK.all = [...STK.full, STK.short, STK.piece, STK.demo];
  KNIFE = P.knife(); KNIFE.scale.setScalar(1.1); sc.add(KNIFE);
  CARRY = P.chilliString(26, true, 32); sc.add(CARRY);                     // the string he carries off (the one on the peg is hidden then)
  // the stick "growing": a ghost of the stick's end, a finger long, pale and glowing
  GHOST = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, FINGER, 10), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.5, depthWrite: false }));
  GHOST.geometry.translate(0, FINGER / 2, 0); sc.add(GHOST);
  // a hand's shadow over the jewel box: a hand-shaped card that draws nothing but casts a shadow
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#000';
    q.beginPath(); q.ellipse(128, 150, 62, 70, 0, 0, 7); q.fill();
    for (let i = 0; i < 4; i++) { q.save(); q.translate(80 + i * 32, 90); q.rotate(-0.15 + i * 0.1); q.fillRect(-11, -90, 22, 100); q.restore(); }
    q.save(); q.translate(196, 150); q.rotate(0.9); q.fillRect(-12, -70, 24, 80); q.restore();
    const t = new THREE.CanvasTexture(c);
    SHADOWHAND = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, alphaTest: 0.5, map: t }));
    SHADOWHAND.castShadow = true; SHADOWHAND.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
    sc.add(SHADOWHAND);
  }
  // the judge's long shadow at dawn across the five sticks: his silhouette from the waist up (a wide turban, the beard,
  // his staff held out, taller than him) on a card that draws nothing and only casts the shadow. His own card's shadow
  // fell mostly beyond the cloth (HQ, 29 Nov). Drawn at 0.8 of its height: the low sun stretches it 1.6 times
  {
    const c = document.createElement('canvas'); c.width = 600; c.height = 800; const q = c.getContext('2d'); q.fillStyle = '#000'; q.scale(1, 0.8);
    const E = (x, y, rx, ry) => { q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, 7); q.fill(); };
    const Pg = (pts) => { q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); q.fill(); };
    E(300, 140, 170, 100); q.fillRect(135, 140, 330, 70);                                // the turban
    E(300, 280, 116, 112);                                                               // the head
    Pg([[196, 340], [404, 340], [372, 480], [300, 585], [228, 480]]);                    // the beard
    Pg([[188, 440], [412, 440], [492, 520], [512, 1000], [88, 1000], [108, 520]]);       // shoulders and coat
    Pg([[132, 496], [190, 548], [84, 712], [38, 676]]);                                  // his arm out to the staff
    q.fillRect(45, 0, 28, 1000); E(59, 14, 24, 24);                                      // the staff
    const t = new THREE.CanvasTexture(c);
    const geo = new THREE.PlaneGeometry(0.27, 0.36); geo.translate(0, 0.18, 0);
    SHADOWJUDGE = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, alphaTest: 0.5, map: t, side: THREE.DoubleSide }));
    SHADOWJUDGE.castShadow = true; SHADOWJUDGE.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide });
    sc.add(SHADOWJUDGE);
  }
  for (let i = 0; i < 3; i++) { const g = P.glint(); sc.add(g); GLINTS.push(g); }
  capG = C.canvas(root);
}

// ------------------------------------------------------------------ the light
const LIGHT = {
  day:   { top: '#2f7fe0', hor: '#b6dcff', fog: '#cfe6ff', dens: 0.003, hs: '#d4e8ff', hg: '#d6a068', hi: 1.3, sc: '#fff1dc', si: 3.3, dir: [-0.55, 1.0, 0.45], exp: 1.0, lamps: 0.5 },
  dawn:  { top: '#5b8fd8', hor: '#ffc08a', fog: '#f1cdb0', dens: 0.004, hs: '#e4e2ff', hg: '#e6aa76', hi: 1.45, sc: '#ffc98c', si: 3.4, dir: [-0.35, 0.42, 1.0], exp: 1.05, lamps: 0.8 },
  night: { top: '#0a1a4e', hor: '#2a50a0', fog: '#1a3170', dens: 0.01, hs: '#86a8f4', hg: '#2c3f7c', hi: 1.75, sc: '#b8d0ff', si: 2.7, dir: [0.35, 1.0, -0.5], exp: 1.3, lamps: 1.6 },
  red:   { top: '#2a0505', hor: '#9a2216', fog: '#4d100c', dens: 0.03, hs: '#ff6a4a', hg: '#3a0a08', hi: 1.0, sc: '#ff6040', si: 2.4, dir: [0.4, 0.5, 1.0], exp: 1.0, lamps: 0 },
  lamp:  { top: '#0b0812', hor: '#1a1020', fog: '#120c14', dens: 0.02, hs: '#4a3a52', hg: '#1a1010', hi: 0.55, sc: '#ffb066', si: 3.2, dir: [0.9, 1.5, 0.5], exp: 1.15, lamps: 0 },
};
const cA = [], mixC = (target, a, b, k) => target.copy(cA[0].set(a)).lerp(cA[1].set(b), k);
function setLight(A, B = A, k = 0, centre, shadowR = 9) {
  if (!cA.length) cA.push(new THREE.Color(), new THREE.Color());
  const sc = st.scene;
  mixC(sc.fog.color, A.fog, B.fog, k); sc.fog.density = lerp(A.dens, B.dens, k); sc.background.copy(sc.fog.color);
  mixC(hemi.color, A.hs, B.hs, k); mixC(hemi.groundColor, A.hg, B.hg, k); hemi.intensity = lerp(A.hi, B.hi, k);
  mixC(sun.color, A.sc, B.sc, k); sun.intensity = lerp(A.si, B.si, k);
  mixC(skyMat.uniforms.uTop.value, A.top, B.top, k); mixC(skyMat.uniforms.uHor.value, A.hor, B.hor, k);
  st.renderer.toneMappingExposure = lerp(A.exp, B.exp, k);
  const L = new THREE.Vector3(...A.dir).normalize().lerp(new THREE.Vector3(...B.dir).normalize(), k).normalize();
  sun.target.position.copy(centre); sun.position.copy(centre).addScaledVector(L, 60); sun.target.updateMatrixWorld();
  const cam = sun.shadow.camera; cam.left = cam.bottom = -shadowR; cam.right = cam.top = shadowR; cam.near = 1; cam.far = 140; cam.updateProjectionMatrix();
  const lk = lerp(A.lamps, B.lamps, k); for (const l of SET.yardLamps) l.material.emissiveIntensity = lk;
  SET.roomLight.intensity = 3.5;
}

// ------------------------------------------------------------------ the shots
// Each shot places who and what it shows and returns its camera: { p, t, fov } (or { top: true, p, roll, fov } for a
// camera looking straight down, its roll turning the frame), plus the light. u is the shot's progress, 0..1.
const SHOTS = [];
const shot = (name, t0, t1, o) => SHOTS.push({ name, t0, t1, ...o });
const CH = { x: -3.45, z: -1.7 };                                   // the chowki (set56.js)
const chTop = () => SET.chowkiTop;
// the five sticks laid side by side across the chowki's cloth, butts level at +z, tips toward -z, nearest frame 0's
// camera first; the boy's (index 3) short
const SX = (i) => CH.x + 0.17 - i * 0.0875, SZ = CH.z + 0.19;
function sticksOnCloth(n = 5, boyShort = true, lift = -1) {
  for (let i = 0; i < n; i++) {
    if (i === lift) continue;
    lay(i === 3 && boyShort ? STK.short : STK.full[i], SX(i), chTop(), SZ, 0);
  }
}
function glint(i, pos, k, size = 0.07) { const g = GLINTS[i]; g.visible = k > 0.01; g.position.copy(pos); g.material.opacity = k; g.scale.setScalar(size * (0.6 + 0.4 * k)); g.material.rotation = 0.3; }
const necklaceWorld = (string) => { string.updateMatrixWorld(true); return string.userData.necklace.localToWorld(new THREE.Vector3(0, -0.1, 0.01)); };
// a stick in a standing card's hand: gripped a third of the way up, just behind the hand
function stickInHand(s, a, cx, cy, lean = 0) {
  const p = cardPoint(a, cx, cy, -0.012); upright(s, p.add(tmpV().set(0, -STICK * 0.3, 0)), lean);
}

// 1. frame 0, dawn: the verdict. The sticks on the cloth, the boy's short; the judge's hand points at it; the boy behind,
// frozen; at the back the cook leaning in the kitchen doorway beside the chilli strings, a ruby glinting once in one
const BOY0 = [-4.15, -1.82];                                         // where the boy stands at the verdict
shot('frame0', 0, T.s2, { light: 'dawn', groups: ['yard'], run(t, u) {
  sticksOnCloth();
  put('boy', 'terror', ...BOY0);
  put('cook', 'calm', -5.7, -1.12, { lean: -0.05 });
  put('jarm', 'f', SX(3) + 0.03, -1.97, { y: chTop() - 0.1, lean: 0.4, turn: 0.95, blob: false, mirror: true });
  const nk = necklaceWorld(SET.necklaceString); glint(0, nk, ss(seg(t, 0.3, 0.65)) * (1 - ss(seg(t, 0.85, 1.35))), 0.13);
  const k = eio(u);
  return { p: L3([-2.12, 0.98, -1.7], [-2.25, 0.98, -1.7], k), t: [-5.2, 0.55, -1.7], fov: 62 };
} });
// 2. "sent an innocent boy to jail instead.": his face, terror; two guards take his arms; push in, still on "jail"
shot('boyface', T.s2, T.s3, { light: 'dawn', groups: ['yard'], run(t) {
  put('boy', 'terror', ...BOY0, { turn: 1 });
  // two guards' arms come in from the frame's edges and grip his upper arms (the guards stay out of frame)
  const g = eout(seg(t, T.s2 + 0.15, at('n01', 'jail') - 0.12));
  put('arm_guard', 'g', BOY0[0] + 0.12, BOY0[1] + lerp(0.56, 0.38, g), { y: 0.46, turn: 1, blob: false });
  put('arm_guard2', 'g', BOY0[0] + 0.12, BOY0[1] - lerp(0.56, 0.38, g), { y: 0.47, turn: 1, blob: false, mirror: true });
  const k = eout(seg(t, T.s2, at('n01', 'jail')));
  return { p: L3([BOY0[0] + 2.75, 1.12, BOY0[1]], [BOY0[0] + 2.32, 1.1, BOY0[1]], k), t: [BOY0[0], 0.86, BOY0[1]], fov: 40 };
} });
// 3. "Someone stole the merchant's ruby necklace,": night, lamplight; the necklace on red velvet; a hand's shadow
// crosses it; the same frame, the box empty
shot('box', T.s3, T.s4, { light: 'lamp', groups: ['room'], centre: [ROOM.x, 0.4, 0], shadowR: 1.2, run(t, u) {
  SET.boxNecklace.visible = t < T.empty;
  const hk = seg(t, at('n02', 'stole') - 0.1, T.empty - 0.05);
  SHADOWHAND.visible = hk > 0 && hk < 1; SHADOWHAND.position.set(ROOM.x + lerp(0.55, -0.1, eio(hk)), 0.75, lerp(0.12, -0.02, hk)); SHADOWHAND.rotation.set(-1.2, 0.3, 0.2);
  if (t < T.empty) { const p = SET.boxNecklace.userData.drop.getWorldPosition(new THREE.Vector3()); glint(0, p.add(tmpV().set(0, 0.012, 0.012)), ss(seg(t, T.s3 + 0.15, T.s3 + 0.45)) * (1 - ss(seg(t, T.s3 + 0.6, T.s3 + 1.0))), 0.06); }
  return { p: L3([ROOM.x + 0.06, 1.0, 0.52], [ROOM.x + 0.06, 0.95, 0.48], eio(u)), t: [ROOM.x + 0.012, 0.42, -0.02], fov: 34 };
} });
// 4. "and only his": the merchant, shock (a whip off the empty box)
shot('merchant', T.s4, T.s5, { light: 'lamp', groups: ['room'], centre: [ROOM.x, 0.8, -0.5], shadowR: 3, whip: [T.s4, T.s4 + 0.14, -1], run(t) {
  SET.boxNecklace.visible = false;
  put('merchant', 's', ROOM.x - 0.25, -0.85);
  const k = eout(seg(t, T.s4, T.s4 + 0.16));
  return { p: [ROOM.x + 0.33, 1.22, 0.92], t: L3([ROOM.x + 0.9, 0.6, 0.0], [ROOM.x - 0.22, 1.1, -0.85], k), fov: 40 };
} });
// 5. "five servants had been": the five in a row in the courtyard, one fear each (the cook calm)
const ROW = [['doorkeeper', -2.3, -4.0], ['maid', -1.25, -3.35], ['cook', -0.2, -2.7], ['gardener', 0.85, -2.05], ['boy', 1.9, -1.4]];
shot('five', T.s5, T.s5b, { light: 'day', groups: ['yard'], run(t, u) {
  const face = { doorkeeper: 'w', maid: 'w', cook: 'calm', gardener: 'w', boy: 'nervous' };
  for (const [k, x, z] of ROW) put(k, face[k], x, z);
  return { p: L3([4.7, 1.5, 2.5], [4.6, 1.52, 2.4], u), t: [0.3, 0.92, -2.6], fov: 40 };
} });
// 5b. "in the house.": the town from above, the house in its middle
shot('town', T.s5b, T.s6, { light: 'day', groups: ['yard', 'town', 'street'], fogDens: 0.0012, centre: [0, 0, 0], shadowR: 80, run(t, u) {
  return { top: true, p: [0, lerp(150, 95, eout(u)), 0], roll: lerp(0.15, 0.05, u), fov: 40 };
} });
// 6. "So the judge, famous for one trick,": the gate swings open, the judge sweeps in, the town crowding the gate (the
// season's thief among them, once, at the back)
shot('gate', T.s6, T.s7, { light: 'day', lightDir: [0.25, 0.75, 1.0], groups: ['yard', 'street'], centre: [0, 0, 5], run(t) {
  SET.gate.open(eio(seg(t, T.s6, T.s6 + 0.55)));
  const w = eout(seg(t, T.s6 + 0.25, at('n03', 'trick') - 0.05)), bob = Math.abs(Math.sin(seg(t, T.s6 + 0.25, at('n03', 'trick') - 0.05) * Math.PI * 4)) * 0.035 * (1 - w);
  put('judge', 'stern', 0.05, lerp(8.2, 4.4, w), { y: bob });
  const crowd = [['potwoman', -1.1, 8.3], ['oldman', 0.95, 8.0], ['drummer', -0.55, 9.1], ['vendor', 1.5, 9.0], ['child', 0.55, 8.7], ['youth', -1.6, 9.4], ['aunty', 1.9, 9.6]];
  for (const [k, x, z] of crowd) put(k, 'n', x, z);
  put('mole', 'n', -1.05, 9.95);                                             // the season's thief, once, in the town's crowd at the back
  return { p: [0.5, 1.12, 0.6], t: [0.0, 1.12, 6.0], fov: 46 };
} });
// 7. "gave each of them a stick": the five, each with a stick; the camera moves along the row; the cook yawns
shot('row', T.s7, T.s8, { light: 'day', groups: ['yard'], run(t, u) {
  const face = { doorkeeper: 'hold', maid: 'hold', cook: t > T.s7 + 0.25 ? 'yawn' : 'hold', gardener: 'hold', boy: 'hold' };
  for (const [k, x, z] of ROW) put(k, face[k], x + (k === 'boy' ? 0.006 * Math.sin(t * 52) : 0), z);
  return { p: L3([4.6, 1.3, 2.3], [3.95, 1.3, 1.75], eio(u)), t: L3([0.25, 0.95, -2.7], [1.05, 0.95, -2.15], eio(u)), fov: 40 };
} });
// 8. "of the same length.": five fists hold five sticks up side by side, the ends level; the boy's shakes
shot('fists', T.s8, T.s9, { light: 'day', groups: ['yard'], centre: [1.5, 1.2, -3], run(t, u) {
  const order = ['doorkeeper', 'maid', 'cook', 'gardener', 'boy'];
  order.forEach((k, i) => {
    const x = 1.45 - 0.23 + i * 0.115 + (k === 'boy' ? 0.0035 * Math.sin(t * 61) : 0), z = -3.0 + (i % 2) * 0.03;
    put('fist_' + k, 'f', x, z, { y: 0.92, turn: 0, blob: false });
    upright(STK.full[[0, 1, 2, 4, 3][i]], new THREE.Vector3(x, 0.92 + 0.36 * 0.55, z - 0.012));
  });
  return { p: L3([1.5, 1.3, -0.86], [1.5, 1.3, -0.96], u), t: [1.5, 1.2, -3.0], fov: 36 };
} });
// 9. "He said the thief's stick would grow": the judge, sly, one finger up by his face
shot('sly', T.s9, T.s10, { light: 'day', groups: ['yard'], run(t, u) {
  put('judge', 'sly', -0.6, -2.2);
  return { p: L3([0.7, 1.5, 0.3], [0.6, 1.5, 0.1], eio(u)), t: [-0.52, 1.34, -2.27], fov: 38 };
} });
// 10. "a finger longer by morning.": a stick's end on the cloth, his finger laid on beyond it, the stick seeming to
// grow; the light falls to night
shot('finger', T.s10, T.s11, { light: (t) => ['day', 'night', ss(seg(t, at('n04', 'by') - 0.1, T.s11))], groups: ['yard'], centre: [CH.x, 0.4, CH.z], shadowR: 2, run(t, u) {
  lay(STK.demo, CH.x + 0.24, chTop(), CH.z, Math.PI / 2);
  const tipX = CH.x + 0.24 - STICK;
  putFlat('jfinger', 'f', tipX, chTop() + 0.022, CH.z - 0.036, Math.PI);   // the finger points on past the stick's end, beside where it will grow
  const g = ss(seg(t, at('n04', 'longer') - 0.05, at('n04', 'longer') + 0.35));
  GHOST.visible = g > 0.01; GHOST.material.opacity = 0.55 * g; GHOST.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ'); GHOST.position.set(tipX, chTop() + 0.012, CH.z); GHOST.scale.set(1, g, 1);
  return { top: true, p: L3([CH.x - 0.12, chTop() + 0.62, CH.z], [CH.x - 0.17, chTop() + 0.52, CH.z], eio(u)), roll: Math.PI / 2, fov: 40 };
} });
// the cots for the night, side by side: doorkeeper, cook, maid, boy, gardener
const COT = (i) => [-1.9 + i * 0.95, 0.6];
const SLEEP = ['sl_doorkeeper', 'sl_cook', 'sl_maid', 'sl_boy', 'sl_gardener'];
function cots(o = {}) {
  SET.groups.cots.visible = true;
  SET.cots.forEach((c, i) => c.position.set(COT(i)[0], 0, COT(i)[1]));
  SLEEP.forEach((k, i) => putFlat(k, k === 'sl_boy' ? 'awake' : k === 'sl_cook' ? (o.cookKey || 'smile') : 'a', COT(i)[0], 0.44, COT(i)[1] - 0.02, 0));
  // a stick on the ground at the foot of each cot (the boy's whole until he cuts it)
  for (let i = 0; i < 5; i++) {
    if (i === 3 && o.boyStick === false) continue;
    const s = i === 3 ? (o.boyShort ? STK.short : STK.full[3]) : STK.full[[0, 2, 1, 3, 4][i]];
    lay(s, COT(i)[0] + 0.22, 0, COT(i)[1] + 1.12, Math.PI / 2);
  }
}
// 11. "Four of them slept soundly, the thief among them.": moonlight, from above: five cots, four asleep, one awake;
// the camera turns slowly over the sleepers, long enough to find the one asleep smiling
shot('sleepers', T.s11, T.s12, { light: 'night', groups: ['yard', 'cots'], centre: [0, 0, 0.8], shadowR: 5, run(t, u) {
  cots();
  const k = eio(seg(t, at('n05', 'the') - 0.25, T.s12));
  return { top: true, p: L3([-0.12, 10.4, 0.62], [-0.24, 9.7, 0.6], k), roll: lerp(Math.PI / 2, Math.PI / 2 + 0.16, k), fov: 40 };
} });
// 12. "But the youngest had never heard of the trick,": the boy on his cot, eyes wide
shot('awake', T.s12, T.s13, { light: 'night', groups: ['yard', 'cots'], centre: [COT(3)[0], 0, 0.6], shadowR: 3, run(t, u) {
  cots();
  const [x, z] = COT(3);
  return { top: true, p: L3([x, 3.3, z - 0.22], [x, 2.95, z - 0.3], eio(u)), roll: 0, fov: 40 };
} });
// 13. "and he lay awake, sure the magic": his stick in the moonlight seems to creep longer. His finger lies on past its
// end, as the judge's did ("a finger longer"), and the end creeps along it and past its tip (HQ, 29 Nov: a pale end
// alone read as a stick with a pale end). Framed so the end and the finger sit above the caption
shot('creep', T.s13, T.s14, { light: 'night', groups: ['yard', 'cots'], centre: [COT(3)[0], 0, 1.7], shadowR: 2, run(t, u) {
  cots();
  const [x, z] = COT(3), sz = z + 1.12, tipX = x + 0.22 - STICK;
  putFlat('bfinger', 'f', tipX, 0.024, sz - 0.036, Math.PI);
  const g = 0.5 + 0.5 * Math.sin((t - T.s13) * 4.2 - 1.2);
  const grow = 0.12 + 1.23 * ss(seg(t, T.s13 + 0.2, T.s14 - 0.15));       // from a sliver to past the fingertip
  GHOST.visible = true; GHOST.material.opacity = 0.6 + 0.25 * g; GHOST.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ'); GHOST.position.set(tipX, 0.012, sz); GHOST.scale.set(1, grow, 1);
  const h = lerp(1.12, 0.98, eio(u));                                       // the stick's end held at about y 850
  return { top: true, p: [tipX - 0.0417 * h, h, sz - 0.02], roll: Math.PI / 2, fov: 40 };
} });
// 14. "would mistake his fear for guilt,": his nightmare, in red: the judge a giant, his finger coming down on him
shot('nightmare', T.s14, T.s15, { light: 'red', groups: ['yard'], centre: [1.0, 0, -1], shadowR: 9, run(t, u) {
  const k = eout(seg(t, T.s14, at('n06', 'guilt') + 0.05));
  // he leans in over the boy, and his finger's last drop lands as the line ends, on the score's hit (in the gap
  // after "guilt.")
  const fall = Math.pow(seg(t, T.s14, upto('n06', 'guilt')), 2);
  put('judge', 'accuse', 1.55, -2.2, { s: 2.6, lean: lerp(-0.04, 0.06, k) + 0.02 * fall, turn: 1, mirror: true });
  put('boy', 'terror', 0.45, 1.1, { turn: 1 });
  return { p: [0.9, 0.32, 3.6], t: L3([0.95, 1.34, -1.0], [1.1, 2.05, -1.0], k), fov: 60 };
} });
// 15. "So he cut his stick a finger shorter,": the knife glints; his finger laid along the stick's end; the cut
shot('cut', T.s15, T.s16, { light: 'night', groups: ['yard', 'cots'], centre: [COT(3)[0], 0.44, COT(3)[1]], shadowR: 1.5, run(t, u) {
  SET.groups.cots.visible = true; SET.cots.forEach((c, i) => c.position.set(COT(i)[0], 0, COT(i)[1]));
  const [x, z] = COT(3), y = 0.445, sx = x + 0.2, z0 = z + 0.55, cutAt = at('n07', 'shorter') + 0.02;
  const cx = sx - (STICK - FINGER);                                          // where the cut falls
  const sep = t >= cutAt ? eout(seg(t, cutAt, cutAt + 0.3)) * 0.035 : 0;
  lay(STK.short, sx, y - 0.012, z0, Math.PI / 2);
  lay(STK.piece, cx - sep, y - 0.012, z0, Math.PI / 2);
  if (t < cutAt - 0.2) putFlat('bfinger', 'f', cx, y + 0.016, z0 + 0.036, Math.PI);   // his finger along the end, beside it, until the knife comes
  const kIn = eout(seg(t, T.s15, at('n07', 'finger') - 0.1)), chop = ss(seg(t, cutAt - 0.16, cutAt));
  KNIFE.visible = true; KNIFE.rotation.set(0, Math.PI / 2, 0, 'YXZ');      // the blade across the stick, its face to the camera's side
  KNIFE.position.set(cx + 0.004, y + 0.013 + lerp(0.1, 0, chop) + (1 - kIn) * 0.1, z0 + 0.13 + (1 - kIn) * 0.15);
  glint(0, new THREE.Vector3(cx + 0.01, KNIFE.position.y + 0.03, z0 - 0.02), ss(seg(t, T.s15 + 0.05, T.s15 + 0.3)) * (1 - ss(seg(t, T.s15 + 0.45, T.s15 + 0.8))), 0.09);
  return { p: L3([cx + 0.55, 0.86, z0 + 0.52], [cx + 0.49, 0.8, z0 + 0.46], eio(u)), t: [cx + 0.03, y, z0], fov: 40 };
} });
// 16. "to be safe when it grew.": the piece drops off the cot and he pushes it out of sight under it; he lies back,
// eyes open; the camera rises; the sky pales to dawn
shot('hide', T.s16, T.s17, { light: (t) => ['night', 'dawn', ss(seg(t, at('n07', 'when') - 0.1, T.s17 + 0.1))], groups: ['yard', 'cots'], centre: [COT(3)[0], 0, 0.8], shadowR: 4, run(t, u) {
  cots({ boyShort: true });
  const [x, z] = COT(3), d = seg(t, T.s16, T.s16 + 0.55);
  if (d < 1) {                                                              // the piece slips off the cot's side and under it
    const k = eio(d), off = seg(d, 0, 0.45), under = seg(d, 0.5, 1);
    lay(STK.piece, lerp(x - 0.12, x - 0.52, off) + 0.3 * under, lerp(0.433, 0, ss(off)), z - 0.1, Math.PI / 2);
  }
  return { top: true, p: L3([x, 2.4, z - 0.36], [x, 3.35, z - 0.12], eio(u)), roll: 0, fov: 40 };
} });
// 17. "At dawn, the judge held up": from above, the five sticks laid on the cloth one by one, one short; the judge's
// long shadow rises across them as he steps up (the low sun from the cloth's near edge, below the frame)
shot('cloth', T.s17, T.s18, { light: 'dawn', lightDir: [-1.0, 0.625, 0.0], groups: ['yard'], centre: [CH.x, 0.4, CH.z], shadowR: 1.0, shadowNear: 59.1, run(t, u) {
  const n = Math.min(5, Math.floor(seg(t, T.s17 + 0.05, T.s17 + 0.8) * 5) + 1);
  sticksOnCloth(n);
  SHADOWJUDGE.visible = true; SHADOWJUDGE.position.set(CH.x - 0.31 - 0.2 * (1 - ss(u)), chTop(), CH.z + 0.07); SHADOWJUDGE.rotation.set(0, -Math.PI / 2, 0);
  return { top: true, p: L3([CH.x - 0.02, chTop() + 1.35, CH.z + 0.04], [CH.x - 0.02, chTop() + 1.22, CH.z + 0.04], eio(u)), roll: Math.PI / 2, fov: 40 };
} });
// 18. "the shortest stick,": the judge lifts it high against the low sun; the four long ones on the cloth in front
shot('lift', T.s18, T.s19, { light: 'dawn', lightDir: [-1.0, 0.4, 0.25], groups: ['yard'], centre: [CH.x, 0.4, CH.z], shadowR: 5, run(t, u) {
  sticksOnCloth(5, true, 3);
  put('judge', 'triumph', CH.x - 0.95, CH.z - 0.05, { turn: 0.95 });
  return { p: L3([CH.x + 0.95, 0.95, CH.z + 0.6], [CH.x + 0.8, 0.95, CH.z + 0.55], u), t: [CH.x - 0.85, 1.32, CH.z - 0.05], fov: 46 };
}, post(t) {
  const p = cardPoint(ACT.judge, 478, 78, 0.02);
  upright(STK.short, p.add(tmpV().set(0, -0.06, 0)), 0.06);
} });
// 19. "because only a thief would have cut it.": he points; a whip with his finger to the crowd, who turn to look
const CROWD = [['potwoman', 0.56, -1.63], ['child', 1.33, -1.73], ['drummer', 1.07, -3.04], ['aunty', 1.86, -2.71], ['oldman', 1.84, -3.69]];   // placed round the boy as the whip lands (inside the lines)
shot('point', T.s19, T.s20, { light: 'dawn', groups: ['yard'], centre: [0, 0, -2], shadowR: 7, whip: [at('n08', 'thief') - 0.08, at('n08', 'thief') + 0.12, 1], run(t, u) {
  const turnT = at('n08', 'thief');
  put('judge', 'point', -2.2, -2.3);
  // before the turn all look left, at the judge; after it, each looks at the boy (those left of him look right)
  CROWD.forEach(([k, x, z], i) => { const turned = t > turnT + 0.05 * i; put(k, 'l', x, z, { mirror: turned ? x > 1.15 : true }); });
  put('boy', 'terror', 1.15, -1.95);
  const k = eio(seg(t, turnT - 0.1, turnT + 0.15));
  return { p: L3([-1.25, 1.42, -0.25], [-0.2, 1.42, 1.2], k), t: L3([-2.0, 1.12, -2.3], [1.15, 0.95, -1.95], k), fov: 40 };
} });
// 20. "It was the boy's,": his face, crying: the biggest face in the film
shot('cry', T.s20, T.s21, { light: 'dawn', groups: ['yard'], centre: [1.15, 0, -1.95], shadowR: 4, run(t, u) {
  put('boy', 'cry', 1.15, -1.95);
  return { p: L3([1.45, 1.12, -0.25], [1.42, 1.1, -0.42], eout(u)), t: [1.2, 0.98, -1.95], fov: 40 };
} });
// 21. "and the crowd cheered as he was dragged away.": from outside the gate: the crowd cheers the judge, who holds
// the stick high; the guards drag the boy out past us
shot('dragged', T.s21, T.s22, { light: 'dawn', groups: ['yard', 'street'], centre: [0, 0, 3], shadowR: 10, run(t, u) {
  SET.gate.open(1);
  put('judge', 'triumph', -0.4, -2.4);
  const cheer = [['potwoman', -1.7, -0.9], ['oldman', 1.3, -1.6], ['vendor', 2.1, -0.6], ['drummer', -1.0, -1.9], ['child', 0.7, -0.4], ['sariwoman', -2.4, -2.0], ['aunty', 1.9, -2.6], ['youth', 0.4, -3.0], ['merchant', -0.2, -1.2]];
  cheer.forEach(([k, x, z], i) => put(k, 'c', x, z, { y: 0.03 * Math.abs(Math.sin((t - T.s21) * 9 + i)) }));
  const d = eio(seg(t, at('n09', 'dragged') - 0.6, T.s22 + 0.25));
  const bz = lerp(4.2, 7.75, d), bx = 0.3;
  put('boy', 'cry', bx, bz);
  put('guard', 'grab', bx - 0.6, bz + 0.02); put('guard2', 'grab', bx + 0.6, bz + 0.02, { mirror: true });
  return { p: [0.45, 1.45, 13.2], t: [0.3, 1.25, 2.0], fov: 40 };
}, post(t) { const p = cardPoint(ACT.judge, 478, 78, 0.02); upright(STK.short, p.add(tmpV().set(0, -0.06, 0)), 0.06); } });
// 22. (the gap): the cell door slams on him
shot('slam', T.s22, T.s23, { light: 'day', lightDir: [0.6, 0.9, -0.6], groups: ['cell'], centre: [CELL.x, 1, 0], shadowR: 4, run(t) {
  put('boy', 'cry', CELL.x + 0.25, -0.5);
  const k = seg(t, T.s22, T.s22 + 0.09);
  SET.bars.rotation.y = lerp(-1.25, 0, k * k) + (k >= 1 ? 0.035 * Math.sin((t - T.s22 - 0.09) * 70) * Math.exp(-(t - T.s22 - 0.09) * 14) : 0);
  return { p: [CELL.x + 0.2, 1.3, 3.6], t: [CELL.x + 0.15, 1.15, 0], fov: 38 };
} });
// 23. "The real thief knew the trick, just like you. So he never touched his stick.": the night again, from above,
// in on the cook asleep, smiling; on "you" he opens one eye at us; then down to his stick, whole
shot('eye', T.s23, T.s24, { light: 'night', groups: ['yard', 'cots'], centre: [COT(1)[0], 0, 0.9], shadowR: 4, run(t, u) {
  const open = at('n10', 'you') + 0.02;
  cots({ cookKey: t >= open ? 'one' : 'smile', boyShort: true });
  const [x, z] = COT(1);
  // the slide to his stick: straight down his body to the foot of the cot, the stick ending across the frame (no turn),
  // leaving just after "you" and landing as "stick" is said, eased gently over about 1.7 s, with a half-frame blur
  // along its move (it ran 1.1 s at a cubic ease, turning a quarter, up to about 300 px a frame: HQ, 29 Nov)
  const a = upto('n10', 'you') + 0.03, b = at('n11', 'stick') + 0.3, us = seg(t, a, b);
  const push = eio(seg(t, T.s23, open - 0.1)), slide = ss(us);
  const face = [x, z - 0.5], stick = [x + 0.04, z + 1.12];                 // the stick's middle (it lies across the frame)
  const c = L3([face[0], 0, face[1]], [stick[0], 0, stick[1]], slide), camY = lerp(lerp(3.6, 2.1, push), 1.32, slide);
  const plane = lerp(0.44, 0.012, ss(seg(slide, 0.75, 0.95)));            // the cot under the frame's centre, then the ground
  const vz = (stick[1] - face[1]) * (us > 0 && us < 1 ? 6 * us * (1 - us) / (b - a) : 0);
  const smearPx = 0.5 * (vz / 30) * H / (2 * Math.tan(Math.PI / 9) * (camY - plane));
  return { top: true, p: [c[0], camY, c[2] + 0.001], roll: 0, fov: 40, smear: [0, smearPx / H] };
} });
// 24. "The stick never caught thieves.": morning; behind the cheering crowd the cook lifts a string of chillies off
// its peg by the kitchen door and slings it over his shoulder
shot('chillies', T.s24, T.s25, { light: 'day', lightDir: [0.6, 1.0, 0.5], groups: ['yard'], centre: [-5, 0, -1], shadowR: 6, run(t, u) {
  const lift = seg(t, T.s24 + 0.3, T.s24 + 0.95);
  put('cook', lift < 1 ? 'reach' : 'sly', -5.38, -0.42, { turn: 0.8 });
  SET.necklaceString.visible = lift <= 0;
  return { p: L3([-3.35, 1.25, -1.05], [-3.65, 1.25, -0.95], eio(u)), t: [-5.5, 1.08, -0.62], fov: 44 };
}, post(t) {
  const lift = seg(t, T.s24 + 0.3, T.s24 + 0.95);
  if (lift <= 0) return;
  const hand = cardPoint(ACT.cook, 486, 98, 0.03), peg = SET.necklaceString.getWorldPosition(new THREE.Vector3());
  CARRY.visible = true; CARRY.position.copy(lift < 1 ? peg.lerp(hand, eio(lift)) : hand); CARRY.rotation.set(0, Math.PI / 2, 0);
  CARRY.updateMatrixWorld(true);
} });
// 25. "It caught whoever believed in it.": the street to the city gate; he strolls away, the chillies over his
// shoulder; the camera follows him in to the chillies: the ruby necklace among them, glinting
shot('street', T.s25, END, { light: 'day', lightDir: [-0.3, 1.0, -0.6], groups: ['street'], centre: [0, 0, 18], shadowR: 8, run(t, u) {
  const walk = (t - T.s25), z = 12.0 + walk * 1.0, stride = Math.floor(walk * 3.6) % 2;
  // the push-in to the string: gentle, about 1.6 s from the cut, landing just after "believed" (it ran 0.85 s at a
  // cubic ease), closing the distance to the string at an even rate (w: the gap shrinks by the same share each
  // frame), so the picture doesn't speed up as the lens nears him
  const b = at('n13', 'believed'), k = ss(seg(t, T.s25 + 0.05, b + 0.7)), w = (1 - Math.pow(0.184, k)) / (1 - 0.184);
  // his walk's bob: smooth, lowest as each foot lands (|sin| reversed in one frame and shook the last hold: HQ,
  // 29 Nov), and fading as the lens closes on his back (his feet are out of frame by then): a breath of it at the
  // hold, none over the last second
  const bob = 0.025 * (0.5 - 0.5 * Math.cos(walk * Math.PI * 2 * 3.6)) * (1 - 0.9 * k) * (1 - ss(seg(t, END - 1.3, END - 0.4)));
  put('cook', stride ? 'back2' : 'back', 0.15, z, { y: bob, turn: 0, yaw: Math.PI });
  const nk = [-0.075, 0.64, z - 0.05];                                      // the necklace on his back (see post)
  return { p: L3([0.4, 1.6, z - 3.6], [-0.04, 0.74, z - 0.68], w), t: L3([0.1, 0.88, z + 2], nk, k), fov: lerp(40, 34, k) };
}, post(t) {
  const hand = cardPoint(ACT.cook, 414, 396, 0.03);
  CARRY.visible = true; CARRY.position.copy(hand).add(tmpV().set(0, 0.04, 0)); CARRY.rotation.set(0, Math.PI, 0.08);
  const nk = necklaceWorld(CARRY), b = at('n13', 'believed');
  glint(1, nk, ss(seg(t, b + 0.15, b + 0.4)) * (1 - 0.6 * ss(seg(t, b + 0.65, b + 1.45))), 0.08);
} });

// ------------------------------------------------------------------ one frame
const look0 = () => ({ ao: 0.55, vig: 0.15, dof: 0 });
let cur = null;
function reset() {
  for (const a of Object.values(ACT)) { a.m.visible = false; a.blob.visible = false; }
  for (const a of Object.values(FLAT)) a.m.visible = false;
  for (const s of STK.all) s.visible = false;
  for (const g of GLINTS) g.visible = false;
  KNIFE.visible = false; CARRY.visible = false; GHOST.visible = false; SHADOWHAND.visible = false; SHADOWJUDGE.visible = false;
  SET.gate.open(0); SET.bars.rotation.y = 0;
  SET.necklaceString.visible = true; SET.boxNecklace.visible = true;
  for (const k of Object.keys(SET.groups)) SET.groups[k].visible = false;
  SET.cots.forEach((c, i) => c.position.set(-3.2 + i * 1.6, 0, 0.6));
}
// pose(t): everything frame t shows, from scratch; returns the shot. render: pose, then paint.
function pose(t) {
  if (t >= END) t = END - 1e-4;
  const s = SHOTS.find((x) => t >= x.t0 && t < x.t1) || SHOTS[SHOTS.length - 1];
  cur = s; reset();
  for (const g of s.groups) SET.groups[g].visible = true;
  const u = seg(t, s.t0, s.t1);
  const cam = s.run(t, u);
  // the camera
  const { camera } = st;
  camera.fov = cam.fov; camera.near = 0.03;
  if (cam.top) {
    camera.position.set(...cam.p); camera.up.set(Math.sin(cam.roll), 0, -Math.cos(cam.roll));
    camera.lookAt(cam.p[0], 0, cam.p[2]); camera.up.set(0, 1, 0);
  } else { camera.up.set(0, 1, 0); camera.position.set(...cam.p); camera.lookAt(...cam.t); }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  sky.position.copy(camera.position);
  // the cards face the camera (most of the way)
  for (const a of Object.values(ACT)) {
    if (!a.m.visible || !a.turn) continue;
    const p = a.m.position, dx = camera.position.x - p.x, dz = camera.position.z - p.z;
    a.m.rotation.y = a.yaw + a.turn * Math.atan2(dx, dz);
  }
  if (s.post) s.post(t, u);
  // the light
  const Lk = typeof s.light === 'function' ? s.light(t) : [s.light, s.light, 0];
  const A = { ...LIGHT[Lk[0]] }, B = { ...LIGHT[Lk[1]] };
  if (s.lightDir) A.dir = B.dir = s.lightDir;
  if (s.fogDens != null) A.dens = B.dens = s.fogDens;
  const centre = s.centre ? new THREE.Vector3(...s.centre) : new THREE.Vector3(cam.top ? cam.p[0] : cam.t[0], 0, cam.top ? cam.p[2] : cam.t[2]);
  setLight(A, B, Lk[2], centre, s.shadowR ?? 9);
  // a shot can keep the far set out of its shadows: only what lies within (60 - shadowNear) m of its centre, toward
  // the sun, casts one (the dawn cloth: the arcade shaded it all but an arch)
  if (s.shadowNear) { sun.shadow.camera.near = s.shadowNear; sun.shadow.camera.updateProjectionMatrix(); }
  // the look: soft ambient occlusion, no grain, a light vignette, the whip's smear on a whip
  const { look } = st, L = look0();
  look.ao.amount = L.ao; look.ao.radius = 0.3; look.ao.intensity = 0.6; look.ao.far = 40;
  look.dof.aperture = 0; look.finish.uGrain.value = 0; look.finish.uVig.value = L.vig; look.finish.uFrame.value = Math.round(t * 30);
  look.ink.amount = 1; look.ink.px = 1.6; look.ink.rel = 0.06;
  look.whip.set(0, 0);
  if (s.whip) { const [w0, w1, dir] = s.whip, k = seg(t, w0, w1); if (k > 0 && k < 1) look.whip.set(dir * 0.09 * Math.sin(Math.PI * k), 0); }
  look.whip.px = Math.abs(look.whip.x) * W;                                // a whip's smear (the safe check reads it)
  if (cam.smear && (cam.smear[0] || cam.smear[1])) look.whip.set(cam.smear[0], cam.smear[1]);   // a camera move's own blur along its path
  return s;
}

// ------------------------------------------------------------------ one-word captions: bold, white, outlined, low-centre
const CAPY = { frame0: 1250 }, CAPX = { sleepers: 640 };                    // the sleepers: off the bottom sleeper's face (the fresh review)
function captions(g, t) {
  t = Math.round(t * 30) / 30;
  if (t >= END) return;
  let w = null;
  for (let i = 0; i < WORDS.length; i++) { const x = WORDS[i], nx = WORDS[i + 1], end = nx ? Math.min(nx.t0, x.t1 + 0.35) : x.t1 + 0.6; if ((i === 0 || t >= x.t0 - 0.02) && t < end) w = x; }
  if (!w) return;
  const k = w === WORDS[0] ? 1 : 1 + 0.1 * (1 - ss(seg(t, w.t0 - 0.02, w.t0 + 0.08)));
  const txt = w.w.replace(/[,.?!;:]+$/, '');
  const s = SHOTS.find((x) => t >= x.t0 && t < x.t1);
  g.save(); g.translate(CAPX[s && s.name] ?? 500, CAPY[s && s.name] ?? 1405); g.scale(k, k);
  g.font = '700 112px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const wdt = g.measureText(txt).width; if (wdt > 740) { const q = 740 / wdt; g.scale(q, q); }
  g.lineWidth = 22; g.strokeStyle = 'rgba(14,18,34,0.92)'; g.strokeText(txt, 0, 0); g.fillStyle = '#fffaf0'; g.fillText(txt, 0, 0);
  g.restore();
}

function frame(t) {
  pose(t);
  st.render();
  capG.clearRect(0, 0, W, H); captions(capG, t);
}

C.scene({ name: 'film', from: 0, to: 'end', build(root, S) { S.el = root; }, run(t, b, S) { if (!st) build(S.el); frame(t); } });
UI.endcard();
C.start();
window.CUTS = SHOTS.map((s) => s.t0).filter((x) => x > 0);
// for the reel's own checks (tools/): pose a frame without painting, the parts, the overlays, the shots
window.FILM56 = {
  end: END, shots: () => SHOTS.map((s) => ({ name: s.name, t0: s.t0, t1: s.t1 })),
  pose: (t) => { const s = pose(t); return { name: s.name }; },
  parts: () => ({ THREE, st, ACT, FLAT, STK, SET, CARRY, KNIFE, GHOST, capG }),
  overlays: { captions },
};
