// Reel 59, The Monkey's Paw (Curiosity desk; the fourth and last film of the lit-3D paper trial). Flat 2D characters
// with clean outlines stand in a lit, toon-shaded 3D cottage; the camera cuts or makes a big move every 1-2 s, each shot
// adding something, and slows at the climax, where the knocking fills the silences (HQ's brief, 30 Nov). Our own
// retelling of W. W. Jacobs' 1902 story (public domain), our own cast and wording.
// The clock is the placed voice (film/words.js): every shot starts on a word, so the picture follows the narration if a
// line is re-placed. Every frame is a pure function of t (seek(t)): no state carries from one frame to the next.
import { makeStage } from './stage59.js';
import { buildSet, BED, GEAR, GRAVE } from './sets59.js';
import * as K from './cast59.js';
import { makeShots } from './shots59.js';

const { W, H } = window.C;
C.fonts = ['700 112px Fredoka', '700 84px Fredoka', '800 96px Fraunces', '800 220px Fraunces', '800 104px Fraunces', '800 64px Fraunces'];
const DUR = C.bt('end');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (k) => k * k * (3 - 2 * k);
const seg = (t, a, b) => clamp((t - a) / (b - a));

// ------------------------------------------------------------------ the clock: the placed words
const WORDS = window.WORDS || [];
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9' ]/g, '');
function word(id, w, nth = 0) {
  const xs = WORDS.filter((q) => q.p === id && norm(q.w) === w);
  if (!xs[nth]) throw new Error(`film.js: no word "${w}" (#${nth}) in ${id}`);
  return xs[nth].t0;
}
const wordEnd = (id, w, nth = 0) => WORDS.filter((q) => q.p === id && norm(q.w) === w)[nth].t1;
const lineEnd = (id) => { const xs = WORDS.filter((q) => q.p === id); return xs[xs.length - 1].t1; };

let st, THREE, SET, hemi, key, fill, pA, pB, skyMat, moon, capG, blobTex, SHOTS;
const FIG = {}, CARDS = [], PROP = {};
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ figures: a body card and a head card in one group
// A body drawing's neck-to-feet (850 px) is 1.1 m; the head card's scale makes the head about a third of a ~1.86 m
// figure (as in reel 58). A pose with a drop (sitting, kneeling) lowers the whole figure so its feet stay on the floor.
const KB = 1.1 / 850, KH = 1.36e-3;
function texOf(c) { if (!c._tex) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; c._tex = t; } return c._tex; }
function cardMat(tex, glow) {
  return new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: glow });
}
function figure(name, bodies, heads, o = {}) {
  const s = o.scale ?? 1, g = new THREE.Group(), glow = o.glow ?? 0.3;
  const BN = Object.keys(bodies), HN = Object.keys(heads);
  const b0 = bodies[BN[0]], h0 = heads[HN[0]];
  const bw = b0.c.width * KB * s, bh = b0.c.height * KB * s;
  const body = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), cardMat(texOf(b0.c), glow));
  body.position.y = bh / 2 - (b0.c.height - 1450) * KB * s;
  body.castShadow = body.receiveShadow = true;
  body.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: texOf(b0.c), alphaTest: 0.5 });
  g.add(body);
  const hw = h0.c.width * KH * s, hh = h0.c.height * KH * s;
  const head = new THREE.Mesh(new THREE.PlaneGeometry(hw, hh), cardMat(texOf(h0.c), glow));
  const neckY = (1450 - (K.BODY_DY + 300)) * KB * s;
  head.position.set(0, neckY + hh * (0.5 - (1 - h0.ay)), 0.015);
  head.castShadow = head.receiveShadow = true;
  head.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: texOf(h0.c), alphaTest: 0.5 });
  g.add(head);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, color: '#000000', transparent: true, opacity: 0.3, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.scale.set(0.9 * s, 0.45 * s, 1); blob.position.y = 0.012; g.add(blob);
  st.scene.add(g);
  const F = { name, g, body, head, blob, s, turn: o.turn ?? 0.85, bodies, heads, pose: BN[0],
    show(pose, face) {
      const bd = bodies[pose] || b0, hd = heads[face] || h0, bt = texOf(bd.c), ht = texOf(hd.c);
      if (body.material.map !== bt) { body.material.map = body.material.emissiveMap = bt; body.customDepthMaterial.map = bt; }
      if (head.material.map !== ht) { head.material.map = head.material.emissiveMap = ht; head.customDepthMaterial.map = ht; }
      this.pose = pose; this.drop = (bd.drop || 0) * KB * s;
    },
    // placed for this frame, turned most of the way to this frame's camera (set before placeWorld runs: nothing here
    // reads the last frame's camera)
    at(x, z, pose, face, vis = true, y = 0) { g.visible = vis; this.show(pose, face); g.position.set(x, y - this.drop, z); g.scale.set(1, 1, 1); blob.position.y = 0.012 + this.drop;
      const c = st.camera.position; g.rotation.set(0, this.turn * Math.atan2(c.x - x, c.z - z), 0); },
    // where a point of the body drawing (canvas px) is in the world, as posed this frame
    point(px, py) { g.updateWorldMatrix(true, false); return V3((px - 450) * KB * s, (1450 + K.BODY_DY * 0 - py) * KB * s, 0.06).applyMatrix4(g.matrixWorld); },
  };
  CARDS.push(F); return F;
}
// where each pose's hand holds the paw (body canvas px; the drawing is shifted BODY_DY down its canvas)
const HAND = { clutch: [556, 462 + 300], hold: [720, 96 + 300], kneelhold: [700, 128 + 300], reach: [66, 604 + 300], throw: [868, 424 + 300], give: [806, 470 + 300] };

// ------------------------------------------------------------------ the paw: one card in the world, redrawn as it curls
// Its fingers (ring, middle, index) fold one per wish and open again at the very end. A pure function of t.
function curlAt(t) {
  const c1 = lineEnd('v06') + 0.08, c2 = wordEnd('v14', 'anyway') - 0.1, c3 = wordEnd('v19', 'his') + 0.05, open = lineEnd('v21') + 0.55;
  const fold = (t0, d = 0.55) => ss(seg(t, t0, t0 + d));
  const un = (i) => 1 - ss(seg(t, open + i * 0.22, open + 0.65 + i * 0.22));
  return [fold(c2) * un(1), fold(c1) * un(0), fold(c3) * un(2)];   // [ring, middle, index]: the middle folds first (two fingers side by side read as a peace sign)
}
function pawCard() {
  // one canvas at one size for the whole film: three.js keeps a texture's first allocation, so a canvas that changed
  // size between shots uploaded wrongly after a seek (render.mjs --verify caught it at 16.79 s)
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.25 }));
  m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  st.scene.add(m);
  const P = { m, c, tex, key: '', size: 0.3,
    draw(curl, holder) {                                                 // redrawn only when what it shows changes
      const k = `${curl.map((v) => v.toFixed(3)).join(',')}|${holder}`;
      if (k === this.key) return; this.key = k;
      K.pawCanvas(curl, holder, c); tex.needsUpdate = true;
    },
    // put the paw's wrist (canvas 512, 840 of 1024) at world point w, its card facing the camera, size metres wide
    at(w, size, camPos, roll = 0) {
      m.visible = true; this.size = size; m.scale.setScalar(size / 0.3);
      m.position.copy(w); m.lookAt(camPos); m.rotateZ(roll);
      m.translateY((0.82 - 0.5) * size);                                 // the wrist sits 0.32 of the card below its centre
    } };
  return P;
}

// ------------------------------------------------------------------ the light rig: five lights, set per shot
// hemi (sky/ground), key (a directional with shadows: the sun by day, the moon by night), fill, pA (a practical's
// glow, no shadow: the fire, the candle, the street lamp) and pB (that practical's throw, a spot with shadows: the
// characters' shadows on the walls).
const LIGHT = {
  fire: { hs: '#6a78a8', hg: '#3a2418', hi: 0.75, kc: '#7f96d8', ki: 0.55, kd: [-1, 0.55, 0.25], fc: '#ff9a5a', fi: 0.1, a: 'fire', ai: 3.6, b: 'fire', bi: 13,
    fog: '#14121a', dens: 0.002, top: '#0b0d18', hor: '#1a1d2c', exp: 1.15 },
  morning: { hs: '#d6e8ff', hg: '#8a7a5a', hi: 1.5, kc: '#fff1d6', ki: 3.0, kd: [0.45, 0.75, 0.5], fc: '#ffe2b8', fi: 0.45, a: null, b: null,
    fog: '#cfe2f2', dens: 0.006, top: '#3f8ae6', hor: '#cfe9ff', exp: 1.05 },
  grey: { hs: '#c8ccd6', hg: '#6a6a62', hi: 1.85, kc: '#e6e8ee', ki: 0.9, kd: [0.35, 0.9, 0.35], fc: '#d8dce6', fi: 0.3, a: null, b: null,
    fog: '#b4bac4', dens: 0.012, top: '#7f8896', hor: '#c2c7cf', exp: 1.0 },
  greyIn: { hs: '#a8b0c0', hg: '#4a4038', hi: 1.4, kc: '#d8dee8', ki: 1.1, kd: [-1, 0.5, 0.3], fc: '#d8dce6', fi: 0.25, a: null, b: null,
    fog: '#3a3a40', dens: 0.002, top: '#7f8896', hor: '#c2c7cf', exp: 1.08 },
  gears: { hs: '#a0a8b8', hg: '#3a3030', hi: 1.1, kc: '#ffc89a', ki: 2.2, kd: [0.4, 0.75, 0.55], fc: '#ff6a4a', fi: 0.5, a: null, b: null,
    fog: '#2a2a30', dens: 0.01, top: '#2a2a30', hor: '#3a3a40', exp: 1.05 },
  gearsRed: { hs: '#6a3030', hg: '#200a0a', hi: 0.9, kc: '#ff5a3a', ki: 2.6, kd: [0.4, 0.75, 0.55], fc: '#ff3a2a', fi: 0.6, a: null, b: null,
    fog: '#200a0a', dens: 0.01, top: '#200a0a', hor: '#300f0f', exp: 1.1 },
  candle: { hs: '#2c3454', hg: '#1a1210', hi: 0.5, kc: '#7a90d0', ki: 0.45, kd: [-1, 0.5, 0.15], fc: '#ffb070', fi: 0.06, a: 'candle', ai: 3.2, b: 'candle', bi: 10,
    fog: '#10121a', dens: 0.002, top: '#0b0d18', hor: '#1a1d2c', exp: 1.15 },
  dark: { hs: '#3a4874', hg: '#14141c', hi: 1.05, kc: '#a8bcf0', ki: 2.2, kd: [-1, 0.3, 0.1], fc: '#5a6a9a', fi: 0.25, a: null, b: null,
    fog: '#0c0e16', dens: 0.002, top: '#0b0d18', hor: '#1a1d2c', exp: 1.2 },
  midnight: { hs: '#3a4874', hg: '#14141c', hi: 1.15, kc: '#a8bcf0', ki: 3.0, kd: [-1, 0.07, -0.08], fc: '#5a6a9a', fi: 0.3, a: 'embers', ai: 0.9, b: null,
    fog: '#0c0e16', dens: 0.002, top: '#0b0d18', hor: '#1a1d2c', exp: 1.4 },
  door: { hs: '#33406a', hg: '#10141c', hi: 0.9, kc: '#9fb2e8', ki: 0.65, kd: [-1, 0.5, 0.2], fc: '#4a5a8a', fi: 0.2, a: 'street', ai: 5, b: 'street', bi: 13,
    fog: '#232c40', dens: 0.045, top: '#070b1e', hor: '#1e2840', exp: 1.25 },
  lane: { hs: '#2e3a5c', hg: '#10141c', hi: 0.7, kc: '#8aa0d8', ki: 0.75, kd: [-0.4, 0.7, -0.5], fc: '#4a5a8a', fi: 0.15, a: 'street', ai: 6, b: 'street', bi: 14,
    fog: '#3a4660', dens: 0.035, top: '#070b1e', hor: '#26324e', exp: 1.15 },
};
const PRACT = {
  fire: () => ({ pos: V3(-1.2, 0.55, -1.75), col: '#ff9a4a', dist: 11, tgt: V3(-0.4, 1.0, 1.6), ang: 1.15 }),
  embers: () => ({ pos: V3(-1.2, 0.35, -1.9), col: '#ff5a20', dist: 4, tgt: V3(-1.2, 0, 0), ang: 1 }),
  candle: () => ({ pos: SET.candlePos.clone(), col: '#ffb35a', dist: 7, tgt: V3(BED[0] - 0.5, 0.7, BED[1] - 0.6), ang: 1.25 }),
  street: () => ({ pos: SET.streetPos.clone(), col: '#ffcf7a', dist: 22, tgt: V3(8.6, 0.8, -1.0), ang: 1.2 }),
};
// fire and flame flicker: a pure function of t
const flick = (t, k = 0) => 0.84 + 0.1 * Math.sin(t * 9.1 + k) * Math.sin(t * 5.3 + 1.7 * k) + 0.06 * Math.sin(t * 17.3 + 2 * k);

function setLight(t, s) {
  const L = LIGHT[s.light || 'fire'], sc = st.scene;
  hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
  key.color.set(L.kc); key.intensity = L.ki; fill.color.set(L.fc); fill.intensity = L.fi;
  sc.fog.color.set(L.fog); sc.fog.density = L.dens; sc.background.set(L.fog);
  skyMat.uniforms.uTop.value.set(L.top); skyMat.uniforms.uHor.value.set(L.hor);
  st.renderer.toneMappingExposure = L.exp;
  // the key light's direction, round the shot's subject (so its shadow map covers what the camera sees)
  const cam = SHOTS.camAt(t), centre = cam.tgt.clone();
  const dir = V3(...L.kd).normalize();
  key.target.position.copy(centre); key.position.copy(centre).addScaledVector(dir, 40); key.target.updateMatrixWorld();
  // the practicals
  const fl = flick(t);
  if (L.a) { const p = PRACT[L.a](); pA.position.copy(p.pos); pA.color.set(p.col); pA.distance = p.dist; pA.intensity = L.ai * (L.a === 'street' ? (s.lampFlicker ? lampFlick(t) : 1) : fl); } else pA.intensity = 0;
  if (L.b) { const p = PRACT[L.b](); pB.position.copy(p.pos); pB.color.set(p.col); pB.distance = p.dist * 1.4; pB.angle = p.ang; pB.target.position.copy(p.tgt); pB.target.updateMatrixWorld();
    pB.intensity = L.bi * (L.b === 'street' ? (s.lampFlicker ? lampFlick(t) : 1) : fl); } else pB.intensity = 0;
  if (s.candleOut != null) { const k = 1 - ss(seg(t, s.candleOut, s.candleOut + 0.35)); pA.intensity *= k; pB.intensity *= k; }
}
// the street lamp, at the very end: it gutters (a few dips, a pure function of t)
const lampFlick = (t) => { const a = Math.sin(t * 23.0) * Math.sin(t * 7.3 + 0.4), z = Math.sin(t * 1.9 + 0.6), d = 1 - 0.38 * ss(clamp((z - 0.9) / 0.08, 0, 1)); return clamp(0.82 + 0.18 * a, 0.5, 1) * d; };   // soft dips (a hard step read as a glitch)

// ------------------------------------------------------------------ build
function canvasOf(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function build(root) {
  st = makeStage(root, { bg: 0x0b0d18, fog: { color: 0x14121a, density: 0.002 }, fov: 40, exposure: 1.1, bloom: { strength: 0.28, radius: 0.5, threshold: 0.9 } });
  THREE = st.THREE;
  blobTex = (() => { const c = canvasOf(128, 128, (q) => { const r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); }); return new THREE.CanvasTexture(c); })();
  SET = buildSet(st, THREE);
  const sc = st.scene;
  hemi = new THREE.HemisphereLight('#bfe3ff', '#b49a6a', 1.0); sc.add(hemi);
  fill = new THREE.DirectionalLight('#ffe2b8', 0.3); fill.position.set(30, 10, 40); sc.add(fill); sc.add(fill.target);
  key = new THREE.DirectionalLight('#fff1d6', 1.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 120 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  sc.add(key); sc.add(key.target);
  pA = new THREE.PointLight('#ff9a4a', 0, 10, 1.4); sc.add(pA);
  pB = new THREE.SpotLight('#ffb066', 0, 14, 1.0, 0.7, 1.3); pB.castShadow = true; pB.shadow.mapSize.set(1024, 1024); pB.shadow.bias = -0.0008; pB.shadow.camera.near = 0.1; sc.add(pB); sc.add(pB.target);
  skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: { value: new THREE.Color('#3d8ff0') }, uHor: { value: new THREE.Color('#bfe6ff') } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: 'uniform vec3 uTop, uHor; varying vec3 vD; void main(){ float h = clamp(vD.y, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.55)), 1.0); }' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; sc.add(sky); st.sky = sky;
  // the moon: a pale disc and its halo, far up the lane (toward the churchyard)
  moon = new THREE.Group(); sc.add(moon);
  const md = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: '#f4f0dc', fog: false })); moon.add(md);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: SET.softTex, color: '#9fb4e8', transparent: true, depthWrite: false, opacity: 0.55, fog: false })); halo.scale.set(70, 70, 1); halo.position.z = -1; moon.add(halo);
  moon.position.set(-60, 120, -330); moon.lookAt(0, 0, 0);

  // the cast (our own designs: cast59.js)
  FIG.father = figure('father', {
    stand: K.fatherBody('stand'), hold: K.fatherBody('hold'), reach: K.fatherBody('reach'), sit: K.fatherBody('sit'),
    nstand: K.fatherBody('stand', 'night'), nclutch: K.fatherBody('clutch', 'night'), nhold: K.fatherBody('hold', 'night'), ngrab: K.fatherBody('grab', 'night'), nkneel: K.fatherBody('kneel', 'night'), nkneelhold: K.fatherBody('kneelhold', 'night'),
    bstand: K.fatherBody('stand', 'black') },
  Object.fromEntries(['smile', 'curious', 'shock', 'grief', 'dread', 'terror', 'whisper', 'hollow'].map((f) => [f, K.fatherHead(f)])));
  FIG.mother = figure('mother', {
    stand: K.motherBody('stand'), sit: K.motherBody('sit'), bstand: K.motherBody('stand', 'black'), bclasp: K.motherBody('clasp', 'black'),
    nstand: K.motherBody('stand', 'night'), nrun: K.motherBody('run', 'night'), nreach: K.motherBody('reach', 'night'), nback: K.motherBody('back', 'night') },
  Object.fromEntries(['laugh', 'calm', 'worry', 'shock', 'grief', 'wild', 'hope', 'wail', 'back'].map((f) => [f, K.motherHead(f)])), { scale: 0.96 });
  FIG.tom = figure('tom', { stand: K.tomBody('stand'), laugh: K.tomBody('laugh'), wave: K.tomBody('wave'), walk: K.tomBody('walk') },
    { grin: K.tomHead('grin'), laugh: K.tomHead('laugh'), wink: K.tomHead('wink') }, { scale: 1.02 });
  FIG.sailor = figure('sailor', { sit: K.sailorBody('sit'), throw: K.sailorBody('throw'), stand: K.sailorBody('stand') },
    { tale: K.sailorHead('tale'), grim: K.sailorHead('grim'), warn: K.sailorHead('warn') }, { scale: 1.03 });
  FIG.clerk = figure('clerk', { stand: K.clerkBody('stand'), knock: K.clerkBody('knock'), hat: K.clerkBody('hat'), give: K.clerkBody('give') },
    { grave: K.clerkHead('grave', true), sorry: K.clerkHead('sorry', false) }, { scale: 1.0 });
  FIG.mole = figure('mole', { walk: K.workerBody('mole') }, { h: K.workerHead('mole') }, { scale: 0.98 });
  FIG.w1 = figure('worker 1', { walk: K.workerBody('w1') }, { h: K.workerHead('w1') }, { scale: 1.0 });
  FIG.w2 = figure('worker 2', { walk: K.workerBody('w2') }, { h: K.workerHead('w2') }, { scale: 0.97 });
  // the paw
  PROP.paw = pawCard();
  // the shadow play on the chimney breast, above the mantel: soft dark cards
  const shadowMat = (kind) => new THREE.MeshBasicMaterial({ map: texOf(K.shadowCanvas(kind)), color: '#1a0e08', transparent: true, opacity: 0.82, depthWrite: false });
  for (const kind of ['man', 'fallen']) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.04), shadowMat(kind)); m.renderOrder = 1; sc.add(m); PROP['sh_' + kind] = m; }
  // sparks: small glowing sprites (the curse, the fire)
  PROP.sparks = [];
  for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: SET.softTex, color: '#ffb050', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); sc.add(s); PROP.sparks.push(s); }
  // the envelope on the table, the signpost's arms, the cross's name, Tom's portrait on the mantel
  PROP.envelope = propCard(K.envelopeCanvas(), 0.32, 0.35);
  // the signpost's arms point along the lane (the churchyard at -z, the factory at +z); each face carries its own arrow,
  // so it points the right way from the lane (+x) and from the garden (-x)
  const signMat = (txt, dir) => { const t = texOf(K.signCanvas(txt, dir)); return new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35 }); };
  const arm = (txt, laneDir, y, dz) => { const wd = SET.toon('#7a5232'); const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.375, 0.05), [wd, wd, wd, wd, signMat(txt, laneDir), signMat(txt, -laneDir)]);
    m.position.set(0, y, dz); m.rotation.y = Math.PI / 2; m.castShadow = true; SET.signArms.add(m); return m; };
  PROP.signCem = arm('CEMETERY 2 MILES', 1, 2.25, -0.83); PROP.signFac = arm('FACTORY', -1, 1.8, 0.83);   // each arm's end at the post, its words clear of it
  { const c = canvasOf(512, 128, (q, w, h) => { q.fillStyle = '#8a6a46'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a1d16'; q.font = '800 104px Fraunces'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('TOM', w / 2, h / 2 + 6); });
    SET.crossBar.material = SET.toon('#ffffff', { map: texOf(c) }); }
  PROP.portrait = propCard(K.portraitCanvas(), 0.24, 0.3); PROP.portrait.position.set(-0.55, 1.47, -2.2); PROP.portrait.rotation.set(-0.08, 0, 0);
  capG = C.canvas(root);
}
function propCard(c, w, glow = 0.4) {
  const tex = texOf(c), h = w * c.height / c.width;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: glow }));
  m.castShadow = true; m.receiveShadow = true; st.scene.add(m); return m;
}

// ------------------------------------------------------------------ the shots, each keyed to its word
const KY = (pos, tgt, fov, focus = 0, ap = 0) => ({ pos, tgt, fov, focus, ap });
// CK(at, dir, dist, fov, dy, ap): the camera dist metres from point `at` along `dir`, aimed dy metres above/below it.
// Sizes (fov 40): a head (0.68 m) at 2.4 m is ~690 px tall and ~560 px wide, inside the lines when centred; the paw's
// card (0.3 m, fov 38) at 1.05 m is ~800 px tall.
const CK = (at, dir, dist, fov, dy = 0, ap = 0, focus = null) => { const n = Math.hypot(dir[0], dir[1], dir[2]);
  return KY([at[0] + dir[0] / n * dist, at[1] + dir[1] / n * dist, at[2] + dir[2] / n * dist], [at[0], at[1] + dy, at[2]], fov, ap ? (focus ?? dist) : 0, ap); };
const BX = BED[0], BZ = BED[1], GX = GEAR[0], GZ = GEAR[1], VX = GRAVE[0], VZ = GRAVE[1];
function shotList() {
  const w = word, we = wordEnd, L = [];
  const add = (name, t0, A, B, o = {}) => L.push({ name, t0, A, B: B || A, ...o });
  // v01-v02: the paw held out to you; the firelight's shadow play of its first owner, who falls on "dead"
  // (v03, the sorcerer, was cut at HQ's gate 3: the fallen shadow runs straight into the reverse onto the parlour)
  add('f0', 0, CK([-2.16, 1.18, -0.78], [0.36, 0.05, 1], 2.75, 40, -0.06, 3, 0.66), CK([-2.16, 1.18, -0.78], [0.36, 0.05, 1], 2.6, 40, -0.06, 3, 0.66), { light: 'fire', ease: 'out' });   // the focus on the paw, the sailor soft behind it
  add('shadowman', w('v02', 'the') - 0.06, CK([-1.2, 2.0, -2.17], [0.04, -0.08, 1], 2.5, 46, -0.04), CK([-1.2, 2.0, -2.17], [0.04, -0.08, 1], 2.3, 46, -0.04), { light: 'fire' });
  add('shadowfall', w('v02', 'dead') - 0.05, CK([-1.2, 1.62, -2.17], [0.04, -0.06, 1], 2.25, 46, 0), CK([-1.2, 1.62, -2.17], [0.04, -0.06, 1], 2.15, 46, 0), { light: 'fire' });
  // v04: the reverse: the parlour, the family where the camera was; the sailor throws it on the fire
  add('parlour', w('v04', 'one') - 0.05, KY([-0.65, 2.0, 6.2], [-0.4, 1.05, -1.1], 56), KY([-0.65, 1.97, 6.05], [-0.4, 1.05, -1.1], 56), { light: 'fire', cut: true });
  add('throw', w('v04', 'and', 0) - 0.12, KY([-0.75, 1.55, 2.45], [-1.72, 0.98, -1.75], 50), KY([-0.78, 1.53, 2.3], [-1.68, 0.96, -1.8], 50), { light: 'fire', ease: 'out' });
  // v05: he pulls it out
  add('snatch', w('v05', 'but') - 0.05, KY([-0.92, 1.25, 1.3], [-0.68, 0.8, -2.0], 50), KY([-0.92, 1.23, 1.15], [-0.68, 0.8, -2.0], 50), { light: 'fire' });
  // v06: they needed nothing; the wish
  add('family', w('v06', 'they') - 0.05, KY([-0.05, 1.78, 3.4], [0.44, 1.2, -1.2], 48), KY([-0.03, 1.76, 3.15], [0.44, 1.2, -1.2], 48), { light: 'fire' });
  add('wish1', w('v06', 'so') - 0.05, KY([0.05, 1.38, 2.25], [-0.05, 1.4, -0.3], 48), KY([0.04, 1.37, 2.05], [-0.05, 1.43, -0.3], 48), { light: 'fire', ease: 'out' });
  // v07: the first finger
  add('curl1', lineEnd('v06') + 0.03, CK([0.12, 1.36, -0.05], [0.12, 0.02, 1], 1.12, 38, -0.1, 4), CK([0.12, 1.36, -0.05], [0.12, 0.02, 1], 1.04, 38, -0.1, 4), { light: 'fire' });
  add('freeze', we('v07', 'shut') + 0.08, KY([0.1, 1.65, 2.95], [0.5, 1.32, -1.0], 48), KY([0.1, 1.65, 2.87], [0.5, 1.32, -1.0], 48), { light: 'fire' });
  // v08: Tom laughs it off; next morning, off to the factory (the signpost; the workers; the man with the mole)
  add('tomlaugh', w('v08', 'their') - 0.05, KY([1.48, 1.5, 1.65], [1.0, 1.27, -1.45], 42), KY([1.45, 1.5, 1.45], [1.0, 1.27, -1.45], 42), { light: 'fire' });
  add('gate', w('v08', 'next') - 0.05, KY([4.7, 1.6, 3.8], [8.36, 1.62, -0.19], 50), KY([4.85, 1.6, 3.7], [8.36, 1.62, -0.19], 50), { light: 'morning', cut: true });
  add('lane', w('v08', 'went') - 0.05, KY([12.2, 1.9, -6.4], [11.0, 1.6, 14], 46), KY([12.1, 1.85, -5.7], [11.0, 1.6, 14], 46), { light: 'morning' });
  // v09: that afternoon, the man from the factory
  add('clerkgate', w('v09', 'that') - 0.05, KY([5.0, 1.6, -1.2], [8.6, 1.55, 0.6], 44), KY([5.25, 1.6, -1.0], [8.6, 1.55, 0.6], 44), { light: 'grey', cut: true });
  add('knock1', w('v09', 'knocked') - 0.01, KY([6.6, 1.55, 2.3], [3.5, 1.4, 0.3], 44), KY([6.45, 1.55, 2.15], [3.5, 1.4, 0.3], 44), { light: 'grey', knocks: true });
  // v10: Tom was dead; the machines; the envelope
  add('mshock', w('v10', 'tom') - 0.05, CK([1.0, 1.42, 0.2], [-0.55, 0.02, 1], 2.5, 40, -0.3, 3), CK([1.0, 1.42, 0.2], [-0.55, 0.02, 1], 2.35, 40, -0.3, 3), { light: 'greyIn', cut: true });
  add('gears', w('v10', 'pulled') - 0.05, KY([GX + 1.2, 2.45, GZ + 3.9], [GX + 1.15, 2.25, GZ], 46), KY([GX + 1.2, 2.4, GZ + 3.45], [GX + 1.15, 2.25, GZ], 46), { light: 'gears' });
  add('give', w('v10', 'for') - 0.05, KY([0.2, 1.55, 3.0], [2.0, 1.3, 0.1], 50), KY([0.25, 1.54, 2.88], [2.0, 1.3, 0.1], 50), { light: 'greyIn' });
  add('envelope', w('v10', 'two') - 0.25, KY([1.15, 1.95, 1.5], [1.15, 0.8, 0.95], 40), KY([1.15, 1.85, 1.45], [1.15, 0.8, 0.95], 40), { light: 'greyIn', ease: 'out' });
  // v11: the grave on the hill, two miles away
  add('grave', w('v11', 'they') - 0.05, KY([VX + 1.6, 1.55, VZ + 4.4], [VX + 0.85, 1.1, VZ - 0.2], 46), KY([VX + 2.2, 2.9, VZ + 5.8], [VX - 0.3, 0.2, VZ - 9], 46), { light: 'grey', rain: true, cut: true });
  // v12-m13: a week later, at night, the mother wakes
  add('wake', w('v12', 'a') - 0.05, KY([BX + 0.4, 1.85, BZ + 2.8], [BX + 0.08, 1.42, BZ - 1.2], 46), KY([BX + 0.38, 1.82, BZ + 2.62], [BX + 0.08, 1.42, BZ - 1.2], 46), { light: 'candle', cut: true });
  add('wishhome', w('m13', 'wish') - 0.12, CK([BX - 0.45, 1.6, BZ - 1.2], [0.25, 0.02, 1], 2.5, 40, -0.06, 3), CK([BX - 0.45, 1.6, BZ - 1.2], [0.25, 0.02, 1], 2.35, 40, -0.06, 3), { light: 'candle' });
  // v14: he had seen what the machines left of him; the wish; the second finger; the paw drops
  add('dread', w('v14', 'the') - 0.08, CK([BX + 0.45, 1.66, BZ - 1.15], [0.2, 0.02, 1], 2.5, 40, -0.06, 3), CK([BX + 0.45, 1.66, BZ - 1.15], [0.2, 0.02, 1], 2.35, 40, -0.06, 3), { light: 'candle' });
  add('flash', w('v14', 'machines') - 0.08, KY([GX + 1.3, 2.3, GZ + 1.9], [GX + 1.15, 2.1, GZ], 40), KY([GX + 1.27, 2.27, GZ + 1.75], [GX + 1.15, 2.1, GZ], 40), { light: 'gearsRed' });
  add('wish2', w('v14', 'but') - 0.06, KY([BX + 0.7, 1.5, BZ + 1.9], [BX + 1.32, 1.36, BZ - 0.55], 48), KY([BX + 0.72, 1.49, BZ + 1.76], [BX + 1.32, 1.38, BZ - 0.55], 48), { light: 'candle', ease: 'out' });
  add('curl2', w('v14', 'anyway') - 0.35, CK([BX + 0.95, 1.38, BZ + 0.15], [0.02, 0.02, 1], 1.08, 38, -0.08, 4), null, { light: 'candle' });
  add('drop', lineEnd('v14') + 0.7, KY([BX + 0.15, 0.6, BZ + 2.05], [BX + 0.85, 0.2, BZ + 0.9], 46), KY([BX + 0.17, 0.58, BZ + 1.99], [BX + 0.85, 0.2, BZ + 0.9], 46), { light: 'candle' });
  add('nothing', lineEnd('v14') + 1.45, KY([BX + 0.3, 2.25, BZ + 3.55], [BX + 0.3, 1.15, BZ - 1.2], 56), KY([BX + 0.3, 2.23, BZ + 3.5], [BX + 0.3, 1.15, BZ - 1.2], 56), { light: 'candle', candleOut: lineEnd('v14') + 1.55 });
  // v15-v16: midnight; the knock; the lane, two miles from the grave
  add('clock', w('v15', 'then') - 0.1, CK([-1.88, 1.61, -2.15], [0.02, 0.01, 1], 1.7, 34, -0.04), CK([-1.88, 1.61, -2.15], [0.02, 0.01, 1], 1.55, 34, -0.04), { light: 'midnight', cut: true });
  add('door1', w('v15', 'someone') - 0.06, KY([-2.05, 1.2, -0.45], [3.2, 1.14, 0.42], 46), KY([-1.92, 1.2, -0.43], [3.2, 1.14, 0.42], 46), { light: 'midnight', knocks: true });   // the whole door in its frame, from left of the table (HQ's gate 4: the close one read as a window)
  add('sign', w('v16', 'the') - 0.06, KY([4.5, 2.0, -2.0], [8.8, 2.15, -2.05], 50), KY([4.7, 2.0, -2.0], [8.8, 2.15, -2.05], 50), { light: 'lane', fog: true });
  add('lanenight', w('v16', "that's") - 0.06, KY([11.0, 1.65, 0.0], [10.2, 1.5, -12.0], 44), KY([10.9, 1.55, -1.6], [10.0, 1.45, -14.0], 44), { light: 'lane', fog: true });
  add('hope', w('v16', 'walk') - 0.2, CK([BX - 0.45, 1.6, BZ - 1.2], [0.18, 0.02, 1], 2.4, 40, -0.06, 3), null, { light: 'dark' });
  // v17: she runs; the bolt too high; the chair
  add('stairs', w('v17', 'she') - 0.06, KY([0.75, 1.9, 1.6], [2.1, 1.95, -2.0], 54), KY([0.8, 1.7, 1.45], [1.4, 1.2, -2.0], 54), { light: 'midnight' });
  add('bolt', w('v17', 'but') - 0.08, KY([1.15, 1.35, 2.65], [3.0, 1.32, 0.72], 50), KY([1.22, 1.36, 2.52], [3.0, 1.36, 0.72], 50), { light: 'midnight', knocks: true });
  // v18: on his knees, groping for the paw; one wish left; her hand on the bolt
  add('kneel', w('v18', 'one') - 0.08, KY([BX + 0.35, 1.2, BZ + 3.1], [BX + 1.2, 0.62, BZ + 0.4], 46), KY([BX + 0.38, 1.18, BZ + 2.95], [BX + 1.2, 0.62, BZ + 0.4], 46), { light: 'dark' });
  add('onefinger', w('v18', 'left') - 0.05, CK([BX + 1.12, 0.86, BZ + 0.95], [0.02, 0.03, 1], 1.1, 38, -0.08, 4), null, { light: 'dark' });
  add('chair', w('v18', 'what') - 0.05, KY([1.7, 1.75, 2.15], [3.0, 1.78, 0.72], 46), KY([1.76, 1.76, 2.07], [3.0, 1.8, 0.72], 46), { light: 'midnight', knocks: true });
  add('last', we('v18', 'for') + 0.2, KY([BX + 0.55, 1.05, BZ + 2.3], [BX + 1.35, 0.98, BZ + 0.4], 46), KY([BX + 0.6, 1.05, BZ + 2.15], [BX + 1.35, 0.98, BZ + 0.4], 46), { light: 'dark' });
  // v19: he whispers his; the last finger; the knocking stops
  add('whisper', w('v19', 'the') - 0.05, CK([BX + 1.36, 1.09, BZ + 0.4], [0.03, 0.02, 1], 2.35, 40, -0.15, 3), CK([BX + 1.36, 1.09, BZ + 0.4], [0.03, 0.02, 1], 2.2, 40, -0.15, 3), { light: 'dark' });
  add('curl3', w('v19', 'his') - 0.08, CK([BX + 1.6, 1.08, BZ + 0.45], [0.05, 0.02, 1], 1.1, 38, -0.08, 4), null, { light: 'dark' });
  // the silence: the bolt; the door opens on the empty road; her face
  add('open', lineEnd('v19') + 0.75, KY([1.2, 1.5, 0.95], [8, 1.35, 0.2], 50), KY([1.5, 1.5, 0.85], [8, 1.35, 0.2], 50), { light: 'door', fog: true, lampFlicker: true });
  add('wail', lineEnd('v19') + 1.65, CK([3.55, 1.4, 0.5], [1, 0.02, 0.06], 2.45, 40, -0.06), CK([3.55, 1.4, 0.5], [1, 0.02, 0.06], 2.35, 40, -0.06), { light: 'door', fog: true, lampFlicker: true });
  // v21: the root cause, over the empty road (past her back, in the doorway); then the paw on the floor upstairs, its fingers opening again
  // past her back in the doorway: the empty road; the father has come down, the spent paw in his hand ("two wishes")
  add('road', lineEnd('v19') + 2.3, KY([0.35, 1.6, 1.55], [6.0, 1.0, 0.05], 50), KY([0.55, 1.59, 1.5], [6.0, 1.0, 0.05], 50), { light: 'door', fog: true, lampFlicker: true });
  // "They spent two wishes": the spent paw on the threshold where he let it fall, the empty road beyond
  add('pawA', w('v21', 'they') - 0.05, KY([2.0, 0.33, 0.56], [4.45, -0.25, 0.5], 42), KY([2.07, 0.33, 0.56], [4.47, -0.25, 0.5], 42), { light: 'door', fog: true, lampFlicker: true });
  // "two hundred pounds": the envelope on the hall table, never opened
  add('money', w('v21', 'two', 1) - 0.06, KY([2.25, 1.55, 2.45], [2.8, 0.8, 1.72], 40), KY([2.3, 1.5, 2.38], [2.8, 0.8, 1.72], 40), { light: 'door', fog: true });
  // the last picture: the paw on the threshold where he let it fall, the empty road beyond; its fingers open again
  add('pawend', w('v21', 'never') - 0.05, KY([2.16, 0.3, 0.56], [4.6, -0.35, 0.5], 42), KY([2.24, 0.3, 0.56], [4.63, -0.35, 0.5], 42), { light: 'door', fog: true, lampFlicker: true, ease: 'out' });
  return L;
}

// ------------------------------------------------------------------ the world at time t, for the shot that's on
function placeWorld(t, s) {
  const N = s.name, P = PROP;
  for (const F of CARDS) F.g.visible = false;
  for (const k of ['sh_man', 'sh_fallen', 'envelope']) P[k].visible = false;
  P.paw.m.visible = false;
  for (const sp of P.sparks) sp.visible = false;
  for (const f of SET.fogCards) f.visible = false;
  for (const sm of SET.smoke) sm.visible = false;
  const G = SET.groups; G.cottage.visible = G.outside.visible = G.bedroom.visible = G.gears.visible = G.grave.visible = false;
  moon.visible = false;
  SET.door.rotation.y = 0; SET.boltTop.position.z = 1.0 - 0.2; SET.boltKnob.position.z = 1.0 - 0.26; SET.gate.rotation.y = 0;
  SET.props.doorChair.position.set(2.0, 0, 1.9); SET.props.doorChair.rotation.y = 0.4; SET.props.doorChair.visible = true;
  SET.props.tomCap.visible = false;
  for (const m of SET.parlour.near) m.visible = true; for (const m of SET.parlour.ceiling) m.visible = true;
  SET.bedNear.visible = true; SET.bedCeil.visible = true;
  const cam = SHOTS.camAt(t);
  const curl = curlAt(t);
  const inParlour = ['f0', 'shadowman', 'shadowfall', 'parlour', 'throw', 'snatch', 'family', 'wish1', 'curl1', 'freeze', 'tomlaugh', 'mshock', 'give', 'envelope', 'clock', 'door1', 'stairs', 'bolt', 'chair', 'open', 'road', 'pawA', 'money', 'pawend'];
  const inBed = ['wake', 'wishhome', 'dread', 'wish2', 'curl2', 'drop', 'nothing', 'hope', 'kneel', 'onefinger', 'last', 'whisper', 'curl3'];
  if (inParlour.includes(N) || ['gate', 'lane', 'clerkgate', 'knock1', 'sign', 'lanenight', 'wail'].includes(N)) { G.cottage.visible = true; G.outside.visible = true; }
  if (inBed.includes(N)) G.bedroom.visible = true;
  if (N === 'gears' || N === 'flash') G.gears.visible = true;
  if (N === 'grave') G.grave.visible = true;
  if (cam.pos.z > 2.45 && Math.abs(cam.pos.x) < 30) for (const m of SET.parlour.near) m.visible = false;          // the camera beyond the parlour's front wall
  if (cam.pos.z > BZ + 2.15 && Math.abs(cam.pos.x - BX) < 30) SET.bedNear.visible = false;                            // ... or the bedroom's
  if (cam.pos.y > 2.4 && Math.abs(cam.pos.x - BX) < 30) SET.bedCeil.visible = false;

  // ---- the visit (v01-v07): the sailor in the left armchair, the father in the right, the mother knitting, Tom by the table
  // the sailor in the left armchair, the father in the right; the mother and Tom standing behind the father's chair
  const visit = (o = {}) => {
    FIG.sailor.at(-2.16, -0.78, o.sailor?.[0] || 'sit', o.sailor?.[1] || 'tale');
    FIG.father.at(-0.22, -0.78, o.father?.[0] || 'sit', o.father?.[1] || 'smile');
    FIG.mother.at(1.05, -1.5, o.mother?.[0] || 'stand', o.mother?.[1] || 'calm');      // beside Tom, not behind him (all three faces read)
    FIG.tom.at(0.7, -1.66, o.tom?.[0] || 'stand', o.tom?.[1] || 'grin');
  };
  if (N === 'f0') {
    visit({ sailor: ['sit', 'grim'] });
    // the paw held out to you: 0.62 m in front of the lens, a little below its axis, the sailor behind it
    P.paw.draw([0, 0, 0], 'sailor', true);
    const fwd = cam.tgt.clone().sub(cam.pos).normalize();
    P.paw.at(cam.pos.clone().addScaledVector(fwd, 0.66).add(V3(0, -0.08, 0)), 0.19, cam.pos);
  } else if (N === 'shadowman' || N === 'shadowfall') {
    visit({ sailor: ['sit', 'tale'] });
    const k = flick(t, 3), sh = N === 'shadowman' ? 'sh_man' : 'sh_fallen';
    const m = P[sh]; m.visible = true; m.position.set(-1.2 + 0.02 * Math.sin(t * 3.1), 1.98 + 0.03 * (k - 0.84), -2.165); m.scale.set(1 + 0.04 * (k - 0.84), 1 + 0.06 * (k - 0.84), 1);
    m.material.opacity = 0.78 + 0.1 * (k - 0.84);
  } else if (N === 'parlour' || N === 'throw') {
    const thr = word('v04', 'threw') - 0.15;
    const up = N === 'throw' && t >= thr - 0.3;                                   // (in the wide he stays seated: he rose for four frames before the cut)
    visit({ sailor: up ? ['throw', 'warn'] : ['sit', 'grim'], father: ['sit', 'curious'], tom: ['stand', 'grin'], mother: ['stand', 'worry'] });
    if (up) FIG.sailor.at(-2.15, -1.3, 'throw', 'warn');
    // the paw: in his hand, then flung in an arc into the fire
    P.paw.draw([0, 0, 0], null, false);
    const hand = FIG.sailor.point(...(up ? HAND.throw : [600, 940]));
    const u = seg(t, thr, thr + 0.42), fire = V3(-1.2, 0.33, -2.18);
    if (u <= 0) P.paw.at(hand, 0.24, cam.pos);
    else if (u < 1) { const p = hand.clone().lerp(fire, u); p.y += Math.sin(u * Math.PI) * 0.45; P.paw.at(p, 0.24, cam.pos, u * 6); }
    else { P.paw.at(fire, 0.24, cam.pos, 0.9); sparks(t, V3(-1.2, 0.45, -2.3), 0.35, 12, thr + 0.42); }
  } else if (N === 'snatch') {
    FIG.father.at(-0.45, -1.85, 'reach', 'shock');
    const pull = word('v05', 'pulled');
    P.paw.draw([0, 0, 0], t > pull ? 'father' : null, false);
    if (t < pull) P.paw.at(V3(-1.2, 0.33, -2.33), 0.24, cam.pos, 0.9);
    else { const u = ss(seg(t, pull, pull + 0.3)); const hand = FIG.father.point(...HAND.reach); P.paw.at(V3(-1.2, 0.33, -2.33).lerp(hand, u), 0.24, cam.pos, 0.9 * (1 - u)); }
    sparks(t, V3(-1.2, 0.5, -2.28), 0.4, 14, pull - 0.1);
  } else if (N === 'family' || N === 'wish1' || N === 'freeze') {
    const laughing = N === 'family';
    visit({ father: N === 'family' ? ['sit', 'smile'] : N === 'freeze' ? ['hold', 'shock'] : ['hold', 'curious'],
      mother: N === 'freeze' ? ['stand', 'shock'] : laughing ? ['stand', 'laugh'] : ['stand', 'calm'], tom: N === 'freeze' ? ['stand', 'grin'] : laughing ? ['laugh', 'laugh'] : ['stand', 'wink'] });
    FIG.sailor.g.visible = false;                                         // he has gone for his train
    if (N !== 'family') FIG.father.at(-0.2, -0.3, 'hold', N === 'freeze' ? 'shock' : 'curious');
    if (N === 'wish1') { FIG.mother.g.visible = false; FIG.tom.g.visible = false; }        // his moment alone in the frame
    P.paw.draw(curl, null, false);
    if (N === 'family') P.paw.at(FIG.father.point(560, 980), 0.2, cam.pos);
    else P.paw.at(FIG.father.point(...HAND.hold), 0.24, cam.pos, N === 'freeze' ? -1.25 : 0);   // after the first fold, tilted, claws out: two fingers up by his face read as a peace sign
  } else if (N === 'curl1') {
    visit({ father: ['hold', 'shock'], mother: ['stand', 'worry'] }); FIG.sailor.g.visible = false; FIG.father.at(-0.2, -0.3, 'hold', 'shock');
    FIG.mother.g.visible = false; FIG.tom.g.visible = false;
    P.paw.draw(curl, 'father', true);
    P.paw.at(V3(0.12, 1.24, -0.05), 0.3, cam.pos);
  } else if (N === 'tomlaugh') {
    visit({ tom: ['laugh', 'laugh'], father: ['sit', 'dread'], mother: ['stand', 'worry'] }); FIG.sailor.g.visible = false;
    FIG.tom.at(0.8, -1.15, 'laugh', 'laugh');                                 // his mother beside him, worried
    FIG.mother.at(1.15, -1.55, 'stand', 'worry');
  } else if (N === 'gate' || N === 'lane') {
    // morning: Tom at the gate, waving; then off down the lane with the workers (the man with the mole among them)
    if (N === 'gate') { const u = seg(t, s.t0 + 0.4, s.t1); FIG.tom.at(8.55, 0.4 + u * 0.15, 'wave', 'grin'); SET.gate.rotation.y = -1.0; }
    else {
      const u = seg(t, s.t0, s.t1 + 1.5);
      FIG.tom.at(11.0, lerp(1.0, 5.0, u), 'walk', 'grin');
      FIG.mole.at(12.2, lerp(9.0, 12.5, u), 'walk', 'h'); FIG.w1.at(10.2, lerp(12.0, 15.5, u), 'walk', 'h'); FIG.w2.at(12.4, lerp(17.0, 20.5, u), 'walk', 'h');
    }
    smoke(t, SET.factoryTops, 1.6, 6);
  } else if (N === 'clerkgate' || N === 'knock1') {
    if (N === 'clerkgate') { const hes = 0.35 * Math.sin(seg(t, s.t0, s.t1) * Math.PI * 2); FIG.clerk.at(9.0, 0.5 + hes, 'stand', 'grave'); }   // he paces at the gate, deciding
    else { FIG.clerk.at(4.0, 0.75, 'knock', 'grave'); FIG.clerk.g.scale.x = -1; }   // mirrored: his fist raised toward the door, not away (it read as a wave)
  } else if (N === 'mshock' || N === 'give' || N === 'envelope') {
    FIG.mother.at(1.0, 0.2, 'stand', 'shock', N === 'mshock');
    FIG.father.at(0.15, -0.55, 'stand', N === 'envelope' ? 'shock' : 'dread');
    FIG.clerk.at(N === 'give' ? 1.62 : 1.75, -0.4, N === 'mshock' ? 'hat' : 'give', 'sorry', N !== 'mshock');
    if (N === 'give') FIG.father.at(2.05, 0.45, 'stand', 'dread');           // he takes it from the clerk's hand
    if (N === 'envelope' || N === 'give') { P.envelope.visible = true; const u = N === 'give' ? 0 : ss(seg(t, s.t0, s.t0 + 0.25));
      const hand = FIG.clerk.point(...HAND.give); const lay = V3(1.15, 0.815, 0.95);
      if (N === 'give') { P.envelope.position.copy(hand); P.envelope.lookAt(cam.pos); }
      else { P.envelope.position.copy(lay); P.envelope.rotation.set(-Math.PI / 2, 0, 0.15); } }
  } else if (N === 'gears' || N === 'flash') {
    const sp = N === 'flash' ? 0.25 : 0.6;
    for (const g of SET.gears) g.m.rotation.z = t * sp * g.dir;
  } else if (N === 'grave') {
    FIG.father.at(VX + 1.35, VZ + 0.5, 'bstand', 'hollow'); FIG.mother.at(VX + 0.8, VZ + 0.7, 'bclasp', 'grief');
    SET.props.umbrella.visible = false;                                         // (nobody could hold it: it floated over them)
  } else if (inBed.includes(N)) {
    // the bedroom: the bed's head at z = BZ - 2.3; her side (left), his side (right)
    // sitting up in bed: each card sunk so its hips meet the mattress (the quilt hides the rest)
    const night = (fp, ff, mp, mf) => { FIG.father.at(BX + 0.45, BZ - 1.15, fp, ff, true, 0.25); FIG.mother.at(BX - 0.45, BZ - 1.2, mp, mf, true, 0.25); };
    if (N === 'wake') night('nstand', 'dread', 'nstand', 'wild');
    else if (N === 'wishhome') night('nstand', 'dread', 'nstand', 'wild');
    else if (N === 'dread') night('nstand', 'dread', 'nstand', 'wild');
    else if (N === 'wish2' || N === 'curl2') {
      FIG.mother.at(BX - 0.45, BZ - 1.2, 'nstand', 'wild', true, 0.25);
      FIG.father.at(BX + 1.25, BZ - 0.55, 'nhold', 'terror');
      P.paw.draw(curl, N === 'curl2' ? 'father' : null, N === 'curl2');
      if (N === 'curl2') P.paw.at(V3(BX + 0.95, 1.27, BZ + 0.15), 0.3, cam.pos);
      else P.paw.at(FIG.father.point(...HAND.hold), 0.24, cam.pos, 1.2);   // its claws turned in toward his head (two fingers up by his face read as a peace sign)
    } else if (N === 'drop') {
      FIG.father.at(BX + 1.25, BZ - 0.55, 'nstand', 'terror');
      const t0 = s.t0, u = seg(t, t0 + 0.05, t0 + 0.4); P.paw.draw(curl, null, false);
      const p = V3(lerp(BX + 1.05, BX + 0.85, u), lerp(1.25, 0.06, u * u), lerp(BZ - 0.3, BZ + 0.9, u)); P.paw.at(p, 0.24, cam.pos, u * 0.35);   // (its fingers kept toward the lens as it falls: rolled further, it read as a stick)
      if (u >= 1) { P.paw.m.rotation.set(-Math.PI / 2 + 0.35, 0, 0.6); P.paw.m.position.set(BX + 0.85, 0.05, BZ + 0.9); }
    } else if (N === 'nothing') { night('nstand', 'dread', 'nstand', 'hollow'); FIG.father.at(BX + 0.95, BZ - 0.55, 'nstand', 'hollow'); }   // still standing, by the bed, where the paw fell
    else if (N === 'hope') night('nstand', 'terror', 'nstand', 'hope');
    else if (N === 'kneel' || N === 'onefinger' || N === 'last' || N === 'whisper' || N === 'curl3') {
      // on his knees on the floor by the bed, groping in the dark; he finds the paw where it fell
      const found = true;                                                   // (the search is the cut to him on his knees, the paw already in his hand)
      FIG.father.at(BX + 1.3, BZ + 0.4, N === 'kneel' && !found ? 'nkneel' : 'nkneelhold', N === 'whisper' ? 'whisper' : 'terror');
      P.paw.draw(curl, (N === 'onefinger' || N === 'curl3') ? 'father' : null, N === 'onefinger' || N === 'curl3');
      if (N === 'kneel' && !found) { P.paw.m.visible = true; P.paw.m.scale.setScalar(0.85); P.paw.m.rotation.set(-Math.PI / 2 + 0.35, 0, 0.6); P.paw.m.position.set(BX + 0.85, 0.05, BZ + 0.9); }   // lying where it fell
      else if (N === 'onefinger') P.paw.at(V3(BX + 1.12, 0.76, BZ + 0.95), 0.3, cam.pos);
      else if (N === 'curl3') P.paw.at(V3(BX + 1.6, 0.98, BZ + 0.45), 0.3, cam.pos);
      else P.paw.at(FIG.father.point(...HAND.kneelhold), 0.24, cam.pos);
    }
  } else if (N === 'clock') {
    // nothing else in the frame: the clock at midnight
  } else if (N === 'door1' || N === 'bolt' || N === 'chair' || N === 'stairs') {
    if (N === 'stairs') {                                                  // down the stairs, toward the door; the father's hand slips off her at the top
      const u = seg(t, s.t0, s.t1), st0 = SET.stairs;
      const x = lerp(2.2, 0.85, u), y = Math.max(0, (x - st0.x0) / (st0.x1 - st0.x0)) * 2.8 * 0.92;
      for (const m of SET.parlour.ceiling) m.visible = false;                // the stair climbs through the ceiling's opening
      FIG.mother.at(x, -2.0, 'nrun', 'hope', true, y);
      // (the father stays upstairs: this is her run)
    }
    if (N === 'bolt' || N === 'chair') {
      const climb = N === 'chair';
      FIG.mother.at(2.72, 0.62, 'nreach', 'hope', true, climb ? 0.48 : 0);
      const drag = seg(t, wordEnd('v17', 'high') - 0.25, wordEnd('v17', 'high') + 0.35);
      SET.props.doorChair.position.set(2.72, 0, 0.62); SET.props.doorChair.visible = climb;   // (no chair sliding in by itself in the bolt shot: she's on it in the next)
      if (climb) { const u = seg(t, s.t0 + 0.2, s.t1); SET.boltTop.position.z = 0.8 - 0.14 * ss(u); SET.boltKnob.position.z = 0.74 - 0.14 * ss(u); }
    }
    SET.props.tomCap.visible = true;
  } else if (['open', 'road', 'wail', 'pawA', 'money', 'pawend'].includes(N)) {
    const t0 = SHOTS.shots.find((q) => q.name === 'open').t0, u = ss(seg(t, t0 + 0.3, t0 + 0.95));
    const ub = ss(seg(t, t0, t0 + 0.22));                                        // the bolt drawn back the last of the way, then the door swings
    SET.boltTop.position.z = 0.66 - 0.12 * ub; SET.boltKnob.position.z = 0.6 - 0.12 * ub; SET.door.rotation.y = -1.55 * u;
    if (N === 'wail') FIG.mother.at(3.55, 0.5, 'nstand', 'wail');
    // (road: nobody in the frame; what she sees through the open door: the empty road. Her back read as a face twice)
    else if (N === 'pawend' || N === 'pawA') {                                                   // where he let it fall: on the threshold, propped on its knuckles
      P.paw.draw(curl, null, true);
      P.paw.m.visible = true; P.paw.m.scale.setScalar(0.95); P.paw.m.position.set(2.95, 0.15, 0.55); P.paw.m.lookAt(cam.pos.x, 0.3, cam.pos.z); P.paw.m.rotateX(-0.3);
    }
    if (N === 'money' || N === 'road') { P.envelope.visible = true; P.envelope.position.set(2.8, 0.808, 1.72); P.envelope.rotation.set(-Math.PI / 2, 0, -0.64); }   // its £200 upright to the camera
    fogLane(t);
    SET.props.tomCap.visible = true;
  }
  SET.parlour.ext.visible = N === 'parlour';                                    // the room carried on toward the lens in the wide
  P.paw.m.castShadow = !['pawA', 'pawend'].includes(N);                           // (its shadow on the threshold came out blocky)
  // the bedside candle: lit until it gutters out in the held beat (the 'nothing' shot's candleOut), then dark all night
  { const cOut = lineEnd('v14') + 1.55, k = 1 - ss(seg(t, cOut, cOut + 0.35)); SET.candleFlame.visible = k > 0.01; SET.candleFlame.scale.set(0.08 * k, 0.16 * (0.4 + 0.6 * k), 1); }
  // the parlour table stands between the lens and the front door in the door shot: out of that one frame (it would hide
  // the door's foot and the lamp's light under it; every other angle on the room shows it where it stands)
  SET.props.table.visible = N !== 'door1';
  // the street lamp's light under the shut front door at midnight, breathing with the lamp's flicker
  { const g = SET.props.doorGlow, on = ['door1', 'stairs', 'bolt', 'chair'].includes(N); g.visible = on; const f = on ? Math.min(1, 0.62 + 0.25 * lampFlick(t) + (s.knocks ? 0.9 * knockShake(t) : 0)) : 1; for (const m of g.children) m.material.opacity = f; }   // it jumps as the door shudders
  if (N === 'lanenight' || N === 'sign') { fogLane(t); moon.visible = true; }
  if (['gate', 'lane', 'clerkgate'].includes(N)) smoke(t, [SET.chimneyTop], 1.0, 4, 6);
}
// sparks: a few glowing motes rising and fading, a pure function of t (and of when they were thrown up)
function sparks(t, at, spread, n, from = -1e9) {
  for (let i = 0; i < Math.min(n, PROP.sparks.length); i++) {
    const s = PROP.sparks[i], ph = (t * (0.6 + (i % 5) * 0.13) + i * 0.37) % 1, born = from > -1e8 ? clamp((t - from) / 0.4) : 1;
    s.visible = born > 0; s.position.set(at.x + Math.sin(i * 7.3) * spread * 0.5 + Math.sin(t * 2 + i) * 0.03, at.y + ph * spread * 1.6, at.z + Math.cos(i * 5.1) * 0.08);
    const sz = 0.03 + 0.02 * (i % 3); s.scale.set(sz, sz, 1); s.material.opacity = (1 - ph) * born;
  }
}
function smoke(t, tops, size, n, offset = 0) {
  let k = offset;
  for (const top of tops) for (let i = 0; i < n && k < SET.smoke.length; i++, k++) {
    const s = SET.smoke[k], ph = (t * 0.12 + i / n) % 1; s.visible = true;
    s.position.set(top.x + ph * size * 3 + Math.sin(t * 0.7 + i) * 0.2, top.y + ph * size * 6, top.z);
    s.scale.setScalar(size * (1 + ph * 2.5)); s.material.opacity = 0.55 * (1 - ph);
  }
}
function fogLane(t) {
  SET.fogCards.forEach((f, i) => { f.visible = true; f.position.set(11 + (i % 2 ? 1.5 : -1.5), 0.9 + (i % 3) * 0.35, -10 + i * 5.5 + ((t * 0.25 + i * 0.13) % 1) * 1.5); f.rotation.y = Math.PI / 2 * 0; f.lookAt(f.position.x - 10, f.position.y, f.position.z); f.material.opacity = 0.42; });
}

// ------------------------------------------------------------------ the parlour's practicals: fire, coals, the window's rain, the clock
function rainOnGlass(t) {
  const g = SET.rainC.getContext('2d'), w = SET.rainC.width, h = SET.rainC.height;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1024'); gr.addColorStop(1, '#1a2440'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(170,190,230,0.55)'; g.lineWidth = 2;
  for (let i = 0; i < 70; i++) { const x = (i * 37.7) % w, sp = 260 + (i % 5) * 60, y = ((t * sp + i * 91) % (h + 60)) - 30; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 22); g.stroke(); }
  g.fillStyle = 'rgba(200,215,240,0.5)'; for (let i = 0; i < 26; i++) { const x = (i * 53.3) % w, y = (i * 97.1 + Math.floor(t * 2 + i) * 13) % h; g.beginPath(); g.arc(x, y, 3 + (i % 3), 0, Math.PI * 2); g.fill(); }
  SET.rainTex.needsUpdate = true;
}
let clockKey = '';
function setClock(hh, mm) { const k = `${hh}:${mm}`; if (k === clockKey) return; clockKey = k; const c = K.clockFace(hh, mm); const g = SET.clockC.getContext('2d'); g.clearRect(0, 0, 512, 512); g.drawImage(c, 0, 0); SET.clockTex.needsUpdate = true; }

// ------------------------------------------------------------------ overlays: frame 0's claim, the £200, rain, captions
function claim(g, t, s) {
  if (s.name !== 'f0') return;
  const end = word('v02', 'the') - 0.1, a = 1 - ss(seg(t, end - 0.2, end));
  if (a <= 0.01) return;
  g.save(); g.globalAlpha = a; g.translate(540, 400);
  g.font = '700 112px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.letterSpacing = '6px';
  for (const [txt, y] of [['THREE', 0], ['WISHES', 124]]) { g.lineWidth = 22; g.strokeStyle = 'rgba(14,10,8,0.92)'; g.strokeText(txt, 0, y); g.fillStyle = '#fff3d6'; g.fillText(txt, 0, y); }
  g.restore();
}
function pounds(g, t, s) {
  if (s.name !== 'wish1') return;
  const t0 = word('v06', 'two') - 0.05, u = seg(t, t0, t0 + 0.18), a = Math.min(ss(u), 1);
  if (t < t0) return;
  g.save(); g.globalAlpha = a; g.translate(560, 470); const k = 0.7 + 0.3 * ss(u); g.scale(k, k);
  g.font = '700 150px Fredoka'; g.textAlign = 'center'; g.lineJoin = 'round';
  g.lineWidth = 26; g.strokeStyle = 'rgba(14,10,8,0.92)'; g.strokeText('£200', 0, 0); g.fillStyle = '#ffd25a'; g.fillText('£200', 0, 0);
  g.restore();
}
function rain(g, t, s) {
  if (!s.rain) return;
  g.save(); g.strokeStyle = 'rgba(210,220,235,0.42)'; g.lineWidth = 3;
  for (let i = 0; i < 150; i++) { const x = (i * 71.3) % 1180 - 50, sp = 1700 + (i % 7) * 220, y = ((t * sp + i * 131) % 2100) - 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14, y + 70); g.stroke(); }
  g.restore();
}
function captions(g, t) {
  t = Math.round(t * 30) / 30;
  let cur = null;
  for (let i = 0; i < WORDS.length; i++) { const w = WORDS[i], nx = WORDS[i + 1], end = nx ? Math.min(nx.t0, w.t1 + 0.35) : w.t1 + 0.15; if ((i === 0 || t >= w.t0 - 0.02) && t < end) cur = w; }
  if (!cur || t >= DUR) return;
  const s0 = SHOTS ? SHOTS.camAt(t).shot.t0 : 0;
  if (cur.t1 <= s0 && t >= s0 && cur !== WORDS[WORDS.length - 1]) return;      // a word already said doesn't ride into the next shot
  const k = cur === WORDS[0] ? 1 : 1 + 0.1 * (1 - ss(seg(t, cur.t0 - 0.02, cur.t0 + 0.08)));
  const txt = cur.w.replace(/[,.?!;:]+$/, '');
  const hook = SHOTS && SHOTS.camAt(t).shot.name === 'f0', cy = hook ? 1497 : 1405, ks = hook ? 0.88 : 1;   // the hook's words below his grip on the paw, a touch smaller (the eyes between its fingers stay)
  g.save(); g.translate(540, cy); g.scale(k * ks, k * ks);
  g.font = '700 112px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const wdt = g.measureText(txt).width; if (wdt > 760) { const sc = 760 / wdt; g.scale(sc, sc); }
  g.lineWidth = 22; g.strokeStyle = 'rgba(14,18,34,0.92)'; g.strokeText(txt, 0, 0); g.fillStyle = cur.p === 'm13' ? '#ffd7c2' : '#fffaf0'; g.fillText(txt, 0, 0);
  g.restore();
}

// ------------------------------------------------------------------ one frame: posed, then painted
function pose(t) {
  const { camera, look } = st;
  if (!SHOTS) SHOTS = makeShots(THREE, shotList(), DUR);
  const cam = SHOTS.camAt(t), s = cam.shot;
  camera.fov = cam.fov; camera.position.copy(cam.pos); camera.lookAt(cam.tgt);
  if (s.knocks) { const kk = knockShake(t); if (kk) { camera.position.y -= 0.03 * kk; camera.rotateX(-0.01 * kk); camera.rotateZ(0.012 * kk); } }   // each blow jolts the frame (seen with the sound off)
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  placeWorld(t, s);
  st.sky.position.copy(camera.position);
  setLight(t, s);
  // the fire, the coals, the glass, the clock
  const fl = flick(t);
  SET.fireFlames.forEach((f, i) => { const k = flick(t, i * 1.3); f.visible = !['midnight', 'dark', 'lane'].includes(s.light); f.scale.set(0.9 + 0.25 * (k - 0.84) * 4, 0.75 + 0.6 * (k - 0.6), 1); f.lookAt(camera.position.x, f.position.y, camera.position.z); });
  SET.coals.emissiveIntensity = s.light === 'midnight' ? 0.5 : 1.3 * fl;
  rainOnGlass(t);
  setClock(s.light === 'midnight' ? 12 : s.light === 'greyIn' ? 4 : 9, s.light === 'midnight' ? 0 : s.light === 'greyIn' ? 20 : 40);
  for (const m of SET.winGlow) m.emissiveIntensity = ['fire'].includes(s.light) ? 1.4 : 0;
  SET.lampPanes.color.set(['lane', 'midnight', 'door'].includes(s.light) ? '#ffe7a8' : '#d8d2c0');
  SET.props.lampGlass.material.color.set(['midnight', 'door', 'dark'].includes(s.light) ? '#3a3428' : '#fff0c0');   // the oil lamp is out by midnight
  for (const a of [PROP.signCem, PROP.signFac]) for (const k of [4, 5]) a.material[k].emissiveIntensity = ['lane', 'door'].includes(s.light) ? 0.22 : 0.35;
  // the knocking shakes the door a little (a pure function of t: each knock's moment from the cue list)
  if (s.knocks) { const kk = knockShake(t); SET.door.position.x = 3.22 - 0.04 * kk; SET.door.rotation.y -= 0.017 * kk; } else SET.door.position.x = 3.22;   // each blow shudders it inward on its hinge
  look.ao.amount = s.light === 'grey' ? 0.4 : 0.8; look.ao.radius = s.light === 'grey' ? 0.3 : 0.6;   // (in the grey daylight it left soot-like halos on the pale wall)
  look.dof.aperture = cam.focus > 0.05 ? cam.ap : 0; look.dof.focus = Math.max(0.05, cam.focus); look.dof.max = 12;
  look.whip.px = cam.whip; look.whip.dir.set(1, 0);
  look.outline.far = 60;
  look.finish.uVig.value = ['fire', 'midnight', 'dark', 'candle', 'lane'].includes(s.light) ? 0.32 : 0.12;
  look.bloom.strength = ['fire', 'candle', 'lane', 'midnight'].includes(s.light) ? 0.35 : 0.15;
  return s;
}
// the knocks' moments, in seconds: cues.py writes them to timeline.json "knocks" from the knock sounds it places, and
// sync.mjs carries them into film/data.js (window.TL); without them, no shake
function knockShake(t) {
  const ks = (window.TL && window.TL.knocks) || [];
  let v = 0; for (const k of ks) { const [k0, f] = Array.isArray(k) ? k : [k, 1]; const d = t - k0; if (d >= 0 && d < 0.18) v = Math.max(v, f * Math.sin(d / 0.18 * Math.PI) * (1 - d / 0.18)); }   // [time, strength]
  return v;
}
function frame(t) {
  const s = pose(t);
  st.render();
  capG.clearRect(0, 0, W, H);
  rain(capG, t, s); claim(capG, t, s); pounds(capG, t, s); captions(capG, t);
}
// the safe-line checker's way in (tools/safecheck.mjs, never a render): frame t posed but not painted, the parts it
// measures, and the overlays one at a time
window.FILM59 = {
  pose: (t) => pose(t),
  parts: () => ({ st, THREE, SET, FIG, PROP, CARDS, capG }),
  shots: () => SHOTS,
  overlays: { claim: (g, t, s) => claim(g, t, s), pounds: (g, t, s) => pounds(g, t, s), captions: (g, t) => captions(g, t) },
  end: DUR,
};

C.scene({ name: 'film', from: 0, to: 'end', build(root, S) { S.el = root; }, run(t, b, S) { if (!st) build(S.el); frame(t); } });
UI.endcard();
C.start();
window.CUTS = (() => { try { const ws = window.WORDS; if (!ws || !ws.length) return []; return shotList().slice(1).map((s) => s.t0); } catch (e) { return []; } })();
window.SHOTS_LIST = () => (SHOTS ? SHOTS.shots.map((s) => ({ id: s.name, a: s.t0, to: s.t1 })) : []);
