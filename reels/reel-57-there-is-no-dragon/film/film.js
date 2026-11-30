// Reel 57, There Is No Dragon (Curiosity desk; one of the 3D-set trial films). A mystery you solve: a dragon burns one
// village every winter and the king's knights never catch it; you pick which burns next; the dragon is a kite flown by
// the knights, and the village that burns is the one that couldn't pay the dragon tax.
// The trial's grammar (the brief, 29 Nov): flat 2D characters with dark outlines standing in lit toon-like 3D sets, a new
// shot or a big move every 1-2 s, readable props, bright saturated daylight unless the story turns the light, one-word
// captions. Our own story, cast and sets; from the user's reference we take only that grammar.
// Seven sets stand far apart in one scene (only the shot's set is drawn). Every frame is a pure function of t (seek(t)).
import { makeStage } from './stage57.js';
import { Snow } from 'stage3d';
import * as WD from './world57.js';
import { wren, lantern, kite, flames, mirror } from './chars57.js';
import * as CA from './cast57.js';

const { W, H } = window.C;
C.fonts = ['700 112px Fredoka', '900 92px Fraunces', '800 56px Fraunces', '700 44px Fraunces'];
const DUR = C.bt('end');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = (k) => k * k * (3 - 2 * k);
const lerp = (a, b, k) => a + (b - a) * k;
const frac = (x) => x - Math.floor(x);

// ------------------------------------------------------------------ the narration's clock (EST until the voice is placed)
// draft 2's lines, timed at the reference's 3.9 words a second; the placed voice (window.VO / window.WORDS) replaces them
const LINES = [
  ['v01', 0.0, 1.95, 'A dragon burns one village every winter.'],
  ['v01b', 2.2, 3.95, "The king's knights have never caught it."],
  ['v02', 4.1, 6.4, 'So every village owes the king a dragon tax.'],
  ['v03q', 6.9, 7.9, 'Which village burns next?'],
  ['v03', 8.15, 10.45, "Goldmere is sure it's them, because dragons love gold."],
  ['v04', 10.75, 14.85, "Cragfoot sits right under the dragon's cave, and Thistle just pelted a straw dragon with turnips."],
  ['v05', 15.2, 17.0, 'Pick a number, before the dragon does.'],
  ['v06', 17.4, 21.25, "That night, Wren sat on the hill, because she'd always wanted to see the dragon."],
  ['v07', 21.45, 22.25, 'And she did.'],
  ['v08', 23.15, 27.55, "The roar was a horn, the dragon was a kite, and the king's knights held the rope."],
  ['v09', 27.85, 31.45, "They rode straight for number two, her village, the only one that couldn't pay."],
  ['v10', 31.85, 34.4, 'By morning the knights rode in to hunt the dragon.'],
  ['v10b', 34.7, 37.25, 'The other four villages paid double, just to be safe.'],
  ['v11', 37.75, 40.85, "So if you didn't pick two, you believed in the dragon too."],
];
const norm = (s) => s.toLowerCase().replace(/_/g, ' ').replace(/[^a-z0-9' ]/g, '');
const EST_WORDS = [];
for (const [id, a, b, text] of LINES) {
  const ws = text.split(/\s+/), wt = ws.map((w) => w.replace(/[^A-Za-z0-9']/g, '').length + 1.6), tot = wt.reduce((s, x) => s + x, 0);
  let t = a; ws.forEach((w, i) => { const d = (b - a) * wt[i] / tot; EST_WORDS.push({ p: id, w, t0: t, t1: t + d * 0.92 }); t += d; });
}
const VO = window.VO || [], WORDS = (window.WORDS && window.WORDS.length) ? window.WORDS : EST_WORDS;
const EST = Object.fromEntries(LINES.map(([id, a, b]) => [id, [a, b]]));
const ln = (id) => VO.find((v) => v.id === id) || { t0: EST[id][0], t1: EST[id][1] };
const T0 = (id) => ln(id).t0, T1 = (id) => ln(id).t1;
const word = (id, w, f = 0.5, nth = 0) => { const xs = WORDS.filter((q) => q.p === id && norm(q.w) === w); const x = xs[nth]; return x ? x.t0 : T0(id) + (T1(id) - T0(id)) * f; };

// ------------------------------------------------------------------ the sets' places in the one scene (x offsets)
const SETS = { ashby: 0, gold: 500, crag: 1000, thistle: 1500, mill: 2000, map: 2500, room: 3000 };

let st, THREE, sky, skyMat, hemi, key, capG, blobTex, glowTex, snowFx;
const G = {}, CARDS = [], LIGHTS = {};

// ------------------------------------------------------------------ cards: flat characters and props in the sets
// unlit (their colours are drawn), tinted per light; they cast shadows on the snow; people turn toward the camera
function card(canvases, h, o = {}) {
  const texs = (Array.isArray(canvases) ? canvases : [canvases]).map((c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
  const c0 = Array.isArray(canvases) ? canvases[0] : canvases, asp = c0.width / c0.height;
  const geo = new THREE.PlaneGeometry(h * asp, h); geo.translate(o.ax ?? 0, o.center ? 0 : h / 2 - (o.sink ?? 0), 0);
  const mat = new THREE.MeshBasicMaterial({ map: texs[0], alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: o.toneMapped ?? true });
  const m = new THREE.Mesh(geo, mat); m.castShadow = o.shadow ?? true; m.receiveShadow = false;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: texs[0], alphaTest: 0.5 });
  const C2 = { m, mat, texs, turn: o.turn ?? 0.85, tint: o.tint ?? true, show(i) { if (mat.map !== texs[i]) { mat.map = texs[i]; m.customDepthMaterial.map = texs[i]; mat.needsUpdate = true; } } };
  CARDS.push(C2); return C2;
}
function put(c, parent, x, y, z) { c.m.position.set(x, y, z); parent.add(c.m); return c; }
function contact(parent, x, z, w, d, y = 0.02, op = 0.42) {
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, color: '#1a1830', transparent: true, opacity: op, depthWrite: false }));
  b.rotation.x = -Math.PI / 2; b.scale.set(w, d, 1); b.position.set(x, y, z); parent.add(b); return b;
}
const radial = (c0, c1) => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); const r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, c0); r.addColorStop(1, c1); q.fillStyle = r; q.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// a fire: flame cards (four frames, cycled on the frame clock), a warm light, embers of smoke; grow 0..1
function fire(parent, x, y, z, s = 1, seed = 1) {
  const fr = [0, 1, 2, 3].map((k) => flames(k, seed));
  const f = card(fr, 2.4 * s, { shadow: false, turn: 1, toneMapped: false }); f.tint = false; put(f, parent, x, y, z);
  const L = new THREE.PointLight('#ff8a3a', 0, 30 * s, 1.5); L.position.set(x, y + 1.6 * s, z + 0.5); parent.add(L);
  const smoke = [];
  for (let i = 0; i < 4; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: blobTex, color: '#3a3440', transparent: true, depthWrite: false, opacity: 0 })); parent.add(sp); smoke.push(sp); }
  return { f, L, smoke, x, y, z, s, seed, frames: fr.length };
}
function fireAt(F, t, grow, vis = true) {
  const on = vis && grow > 0.01;
  F.f.m.visible = on; F.L.visible = on;
  for (const sp of F.smoke) sp.visible = on;
  if (!on) return;
  F.f.show(Math.floor(t * 12 + F.seed) % F.frames);
  const k = 0.25 + 0.75 * grow; F.f.m.scale.set(k, k, k);
  F.L.intensity = 14 * grow * F.s * (0.85 + 0.15 * Math.sin(t * 23 + F.seed * 3) * Math.sin(t * 7.3 + F.seed));
  F.smoke.forEach((sp, i) => { const p = frac(t * 0.35 + i / F.smoke.length); sp.position.set(F.x + Math.sin(i * 2.1 + p * 3) * 0.8 * F.s, F.y + 2.4 * F.s * k + p * 6 * F.s, F.z); const sc = (1.2 + p * 3.5) * F.s; sp.scale.set(sc, sc, 1); sp.material.opacity = 0.55 * Math.sin(Math.PI * p) * grow; sp.material.color.set('#3a3440'); });   // colour set every frame: the dawn ruins recolour the same sprites
}

// ------------------------------------------------------------------ build
function grp(name) { const g = new THREE.Group(); g.position.x = SETS[name]; st.scene.add(g); G[name] = { g }; return G[name]; }
function build(root) {
  st = makeStage(root, { fov: 42, exposure: 1.0, bloom: { strength: 0.3, radius: 0.45, threshold: 0.92 } });
  THREE = st.THREE;
  const sc = st.scene;
  blobTex = radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)'); glowTex = radial('rgba(255,236,190,1)', 'rgba(255,200,120,0)');
  sc.fog = new THREE.FogExp2('#1c2f6a', 0.004);
  // the sky dome (follows the camera)
  skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: { value: new THREE.Color('#081038') }, uHor: { value: new THREE.Color('#2b55b0') }, uStars: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 uTop, uHor; uniform float uStars; varying vec3 vD;
      float h3(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){ float h = clamp(vD.y, 0.0, 1.0); vec3 c = mix(uHor, uTop, pow(h, 0.6));
        vec3 q = floor(vD * 260.0); float s = step(0.9965, h3(q)) * smoothstep(0.05, 0.4, vD.y);
        c += vec3(1.0, 0.96, 0.85) * s * uStars; gl_FragColor = vec4(c, 1.0); }` });
  sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; sc.add(sky);
  hemi = new THREE.HemisphereLight('#5a7fd6', '#1c2a66', 1.9); sc.add(hemi);
  key = new THREE.DirectionalLight('#c4d4ff', 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 500 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.05;
  sc.add(key, key.target);
  // the moon and the night's falling snow (both placed per shot)
  G.moon = WD.moon(44); sc.add(G.moon);
  snowFx = new Snow({ n: 1600, box: [30, 22, 30], vel: [0.25, -1.1, 0], size: 46, color: 0xeef4ff, base: 0.45, seed: 57 });
  sc.add(snowFx.points);

  buildAshby(); buildGold(); buildCrag(); buildThistle(); buildMill(); buildMap(); buildRoom();
  for (const v of ['gold', 'crag', 'thistle', 'mill']) { const V = G[v]; V.stampHand = put(card([CA.stampHand()], 0.66, { turn: 0, shadow: false }), V.g, 2.05, 0, 0.36); V.stampHand.m.rotation.z = -0.95; V.stampHand.m.visible = false; }
  capG = C.canvas(root);
}

// ----- ASHBY: village 2 (gate, houses, ruins), Wren's hill, the castle beyond, the riders and the kite
function buildAshby() {
  const A = grp('ashby'), g = A.g;
  A.ground = WD.ground({ size: 520, seg: 200, x: 20, z: -60, seed: 4, hills: [[-46, 34, 30, 10], [131, -97, 60, 16], [-30, -110, 50, 7], [70, 40, 40, 4]], flat: [[0, -14, 34]] });
  g.add(A.ground);
  A.gate = WD.gate({ num: 2, name: 'Ashby', paid: false, seed: 2 }); g.add(A.gate);
  A.gate.traverse((o) => { if (o.isMesh && o.geometry.parameters && o.geometry.parameters.width === 3.2 && o.geometry.parameters.height === 0.8) A.signMesh = o; });
  A.signMesh.material = A.signMesh.material.clone();   // its own, so charring it leaves the other gates' signs alone
  A.houseSpots = [[-7, -10, 0.3, 11], [5, -12, -0.2, 12], [-1, -21, 0.1, 13], [11, -20, -0.5, 14], [-13, -21, 0.6, 15], [4, -31, 0.2, 16], [-9, -33, -0.3, 17]];
  A.houses = A.houseSpots.map(([x, z, ry, seed]) => { const h = WD.house({ seed, w: 5 + (seed % 3), d: 4.2, h: 2.8, roofH: 2.6 }); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h); return h; });
  A.ruins = A.houseSpots.map(([x, z, ry, seed]) => { const r = WD.ruin({ seed, w: 5 + (seed % 3), d: 4.2 }); r.position.set(x, 0, z); r.rotation.y = ry; r.visible = false; g.add(r); return r; });
  // (no pines east of the gate: from Wren's hill they stood in the line of the night ride, straight from the castle gate)
  g.add(WD.pines([[-9, -3, 1.2], [-18, -8, 1.4], [18, -28, 1.6], [-20, -30, 1.5], [6, -40, 1.7], [-12, -44, 1.8], [24, -40, 1.5],
    [-38, 20, 1.3, 6], [-56, 28, 1.6, 5], [-60, 46, 1.4, 3], [-30, 46, 1.2, 4], [58, -33, 1.6, 2], [60, -80, 1.8, 5], [90, -60, 1.6, 6], [-40, -70, 1.7, 3], [30, 20, 1.3, 1]]));
  // the castle on its hill, its gate toward the village
  A.castle = WD.castle({ size: 1 }); A.castle.position.set(131, A.ground.userData.heightAt(131, -97) - 1, -97); A.castle.rotation.y = Math.atan2(-131, 97 - 15); g.add(A.castle);
  // fires on the roofs (tonight), and a far one for frame 0's glow
  A.fires = [[-7, -10], [5, -12], [-1, -21], [-13, -21]].map(([x, z], i) => fire(g, x + (i % 2 ? -0.8 : 0.9), 4.6, z + 1.2, 1.1, i + 1));
  A.noticeFire = [fire(g, 1.55, 0.35, 0.3, 0.5, 31), fire(g, 2.35, 0.25, 0.32, 0.45, 32)];
  A.thatchFire = fire(g, -3.0, 2.72, -8.2, 0.75, 41);
  // frame 0's roof (the one A.fires[2] stands on): two more flames along its ridge, so the village reads as burning,
  // not one flame behind the caption (the second fresh review of the final, 30 Nov)
  A.moonFires = [fire(g, -1.7, 4.6, -19.6, 0.95, 71), fire(g, 1.5, 4.6, -20.0, 1.0, 72)];
  // the opening's burning gate: flames standing on the sign's bottom edge over its number (x -1.19) and over "ASHB",
  // one more at the post, and one over the notice's top line (its "No. 2 · ASHBY", the same giveaway in small letters),
  // just behind the post's so its tongues hide this one's flat bottom.
  // The 2 shows only between the flames' tongues (a clue for a second watch, not a giveaway before the question: HQ,
  // 29 Nov)
  A.palFire = [fire(g, -1.19, 2.04, 0.5, 0.64, 33), fire(g, -0.42, 2.08, 0.5, 0.52, 35), fire(g, 0.28, 2.06, 0.5, 0.6, 34), fire(g, 1.85, 0.9, 0.5, 0.6, 36), fire(g, 1.86, 1.6, 0.46, 0.5, 37)];
  // smoke drifting across the top of gate 2's notice in the opening: its No. 2 readable only on a pause
  A.veil = new THREE.Sprite(new THREE.SpriteMaterial({ map: blobTex, color: '#2a2230', transparent: true, depthWrite: false, opacity: 0 })); A.veil.position.set(1.9, 1.9, 0.5); A.veil.scale.set(1.5, 0.8, 1); g.add(A.veil);
  // Wren on her hill: sitting with her lantern; her lantern's glow
  const hy = A.ground.userData.heightAt(-46, 34);
  A.hill = new THREE.Vector3(-46, hy, 34);
  A.wrenSit = put(card([wren('sit', 'eager', { slate: true }), wren('sit', 'wonder', { slate: true }), wren('sit', 'horror')], 1.3), g, -46, hy - 0.05, 34);
  // the bust: 1.15 m from her coat at 760 px of the canvas to the top of her hood, as before; the canvas now runs on to
  // 1100 px, into the snow, so its head stays where it was
  A.wrenBust = put(card([wren('bust', 'eager', { slate: true }), wren('bust', 'wonder', { slate: true }), wren('bust', 'horror')], 1.15 * 1100 / 760), g, -46, hy + 0.1 - 1.15 * 340 / 760, 34);
  A.wrenFold = put(card([wren('folded', 'flat')], 1.45), g, -46, hy - 0.05, 34);
  A.wrenBack = put(card([wren('sitback')], 1.3), g, -46, hy - 0.05, 34);
  A.lant = put(card([lantern()], 0.42, { turn: 1 }), g, -45.2, hy, 34.2);
  A.lamp = new THREE.PointLight('#ffb35c', 0, 7, 1.6); A.lamp.position.set(-45.2, hy + 0.35, 34.4); g.add(A.lamp);
  A.lglow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffcf8a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); A.lglow.position.copy(A.lamp.position); A.lglow.scale.set(1.6, 1.6, 1); g.add(A.lglow);
  A.wrenBlob = contact(g, -46, 34.1, 1.6, 0.7, hy + 0.04);
  // the morning after: Wren and her family in blankets by the ruins
  A.fam = [put(card([wren('blanket', 'sad')], 1.42), g, 0.9, 0, 4.2), put(card([CA.father('blanket')], 2.0), g, 0.1, 0, 3.3), put(card([CA.mother()], 1.9), g, 1.75, 0, 3.4)];
  A.famBlob = [contact(g, 0.9, 4.2, 1.2, 0.6), contact(g, 0.1, 3.3, 1.4, 0.7), contact(g, 1.75, 3.4, 1.4, 0.7)];
  // by day: the tax collector at the gate with Wren's father, pockets out
  A.tax = put(card([CA.taxman('write')], 2.25), g, -1.0, 0, 1.6);
  A.dad = put(card([CA.father('pockets')], 2.0), g, 0.85, 0, 1.75);
  A.wrenGate = put(card([wren('stand', 'sad', { look: [-0.6, 0.1] })], 1.36), g, 0.05, 0, 2.35);
  A.dayBlob = [contact(g, -1.0, 1.6, 1.2, 0.6), contact(g, 0.85, 1.75, 1.4, 0.6), contact(g, 0.05, 2.35, 1.0, 0.5)];
  // the riders: the horn, the rope, two torches; and in the morning, the knights riding in
  const KN = (o) => card([0, 0.5].map((phase) => CA.knight({ ...o, phase })), 3.0);
  const BROWN = { skin: '#a96c46', skinD: '#8b5434', tache: '#2a1d1a' }, TAN = { skin: '#c9906a', skinD: '#a8724e', tache: '#2a1d1a' };
  A.knights = {
    horn: put(KN({ hold: 'horn', face: 'puff' }), g, 0, 0, 0),
    rope: put(KN({ hold: 'rope', face: 'smug', ...BROWN }), g, 0, 0, 0),
    t1: put(KN({ hold: 'torch' }), g, 0, 0, 0),
    t2: put(KN({ hold: 'torch', face: 'smug', ...TAN }), g, 0, 0, 0),
    look: put(KN({ legs: 'walk', hold: 'look', ...BROWN }), g, 0, 0, 0),
    w1: put(KN({ legs: 'walk', hold: 'none', face: 'smug', ...TAN }), g, 0, 0, 0),
    w2: put(KN({ legs: 'walk', hold: 'none' }), g, 0, 0, 0),
  };
  for (const k of Object.values(A.knights)) k.turn = 0.35;
  A.torchFl = ['t1', 't2'].map((k, i) => { const F = fire(A.knights[k].m, 0.29, 2.42, 0.02, 0.3, 7 + i); F.f.turn = 0; return F; });
  // a stream of torch glows coming down from the castle to the village (seen from the hill, too far for faces)
  // each a small flame (cycled on the frame clock, no light of its own) with a warm glow behind it, small enough to read
  // one by one at 100 m
  A.stream = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const mk = (c, sc) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.set(sc, sc, 1); g.add(sp); return sp; };
    const fl = card([0, 1, 2, 3].map((k) => flames(k, 60 + i)), 1.1, { shadow: false, turn: 1, toneMapped: false }); fl.tint = false; put(fl, g, 0, 0, 0); fl.m.visible = false;
    return { core: mk('#ffd27a', 1.0), glow: mk('#ffa64a', 1.7), fl, i }; });
  // the kite, as the night sees it (a silhouette) and close (painted); its rope
  // facing left, the way every pass flies (facing right, it flew tail first: the third fresh review of the final)
  A.kiteS = put(card([mirror(kite('shadow'))], 7, { center: true, turn: 0, toneMapped: false }), g, 0, 30, 0); A.kiteS.tint = false; A.kiteS.mat.color.set('#ffffff');
  A.kiteP = put(card([mirror(kite('painted'))], 7, { center: true, turn: 0 }), g, 0, 30, 0);
  A.rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5), new THREE.MeshBasicMaterial({ color: '#0f0d18' })); A.rope.castShadow = true; g.add(A.rope);
  A.ropeTail = new THREE.Mesh(A.rope.geometry, A.rope.material); A.ropeTail.castShadow = true; A.ropeTail.visible = false; g.add(A.ropeTail);   // through his lower hand
  // hoofprints from the castle gate down to the village, and back
  const cg = A.castle.localToWorld(A.castle.userData.gate.clone()); cg.x -= SETS.ashby;
  A.trailPts = [[cg.x, cg.z], [96, -70], [60, -46], [24, -24], [6, -12]];
  // the night ride: from the castle gate down the open snow to gate 2, laid where Wren's long view sees it (its points cast
  // from a line drawn on that shot's frame onto the ground: the terrain bends a straight road on screen)
  A.nightRide = [[cg.x, cg.z], [107.9, -87], [96.8, -77.7], [81.6, -65.1], [36.7, -29.5], [19, -15.3], [8, -6.3], [2.5, -1.9]];
  A.trails = [WD.hoofTrail(A.trailPts, A.ground), WD.hoofTrail(A.trailPts.map(([x, z]) => [x + 2.2, z + 1.2]), A.ground)];
  for (const t of A.trails) g.add(t);
}
function village(name, o) {
  const V = grp(name), g = V.g;
  V.ground = WD.ground({ size: 240, seg: 100, x: 0, z: -40, seed: o.seed, hills: o.hills ?? [[-60, -90, 40, 10], [70, -100, 50, 12]], flat: [[0, -12, 30]] }); g.add(V.ground);
  V.gate = WD.gate({ num: o.num, name: o.label, paid: !!o.paid, seed: o.seed }); g.add(V.gate);
  V.houses = (o.houses ?? [[-7, -10, 0.3], [5, -12, -0.2], [-1, -21, 0.1], [11, -20, -0.5], [-13, -21, 0.6]]).map(([x, z, ry], i) => { const h = WD.house({ seed: o.seed * 10 + i, w: o.hw ?? 5.5, d: 4.4, h: o.hh ?? 3, roofH: 2.6, roof: o.roof, wall: o.wall?.[i % o.wall.length] }); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h); return h; });
  g.add(WD.pines(o.pines ?? [[-10, -3, 1.2], [9, -4, 1.0], [16, -12, 1.3], [-18, -10, 1.4], [18, -30, 1.6], [-20, -32, 1.5], [6, -42, 1.7]], o.seed));
  return V;
}
function buildGold() {
  const V = village('gold', { num: 1, label: 'Goldmere', seed: 31, roof: 'gold', hw: 6.5, hh: 3.4, wall: ['#f4e6c8', '#efd8b0', '#f6ecd6'] });
  V.mayor = put(card([CA.mayor('hug'), CA.mayor('pay')], 2.3), V.g, 0.4, 0, 2.6); V.mayorBlob = contact(V.g, 0.4, 2.6, 2.0, 0.8);
  V.tax = put(card([CA.taxman('take')], 2.25), V.g, -1.3, 0, 2.2); V.taxBlob = contact(V.g, -1.3, 2.2, 1.2, 0.6);
  V.bowl = put(card([CA.coinBowl()], 1.0), V.g, -2.5, 0, 1.5);
  V.coin = put(card([CA.coin()], 0.62, { center: true, turn: 1, shadow: false }), V.g, 0, 0, 0);
  V.glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#fff6d0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); V.g.add(V.glint);
}
function buildCrag() {
  const V = village('crag', { num: 3, label: 'Cragfoot', seed: 41, paid: true, wall: ['#e2e6cf', '#d9d2c2'] });
  V.mtn = WD.mountain({ r: 70, h: 80, seed: 41 }); V.mtn.position.set(-6, 0, -120); V.g.add(V.mtn);
  V.shep = put(card([CA.shepherd()], 2.2), V.g, 0.9, 0, 1.6); V.shepBlob = contact(V.g, 0.9, 1.6, 1.2, 0.6);
  V.goat = put(card([CA.goat()], 1.0), V.g, 0.2, 0, 2.2); V.goatBlob = contact(V.g, 0.2, 2.2, 1.3, 0.5);
}
function buildThistle() {
  const V = village('thistle', { num: 5, label: 'Thistle', seed: 51, paid: true, wall: ['#f1d3bd', '#e9dcc0'] });
  V.straw = put(card([CA.strawDragon(true), CA.strawDragon(false)], 1.5, { turn: 0, shadow: true }), V.g, -0.6, 1.45, 0.55);
  V.head = put(card([CA.strawHead()], 0.62, { turn: 0 }), V.g, 0, 0, 0);
  V.woman = put(card([CA.thrower('woman', 'throw'), CA.thrower('woman', 'cheer')], 2.0), V.g, -1.35, 0, 5.4); V.wBlob = contact(V.g, -1.35, 5.4, 1.4, 0.6);
  V.boy = put(card([CA.thrower('boy', 'throw'), CA.thrower('boy', 'cheer')], 1.45), V.g, 0.35, 0, 5.0); V.bBlob = contact(V.g, 0.35, 5.0, 1.0, 0.5);   // (his face clears the captions only well back: the fresh review, 30 Nov)
  V.turnips = [0, 1, 2, 3].map(() => put(card([CA.turnip()], 0.42, { center: true, turn: 1, shadow: false }), V.g, 0, 0, 0));
}
function buildMill() { village('mill', { num: 4, label: 'Millford', seed: 61, paid: false, wall: ['#ecd0a8', '#e2e6cf'] }); }
function buildMap() {
  const M = grp('map'), g = M.g;
  const woodT = WD.tex(512, 512, (q, w, h) => { q.fillStyle = '#7a4c2c'; q.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { q.strokeStyle = k % 2 ? 'rgba(60,34,18,0.35)' : 'rgba(150,100,60,0.25)'; q.lineWidth = 3; q.beginPath(); q.moveTo(0, k * 13); q.bezierCurveTo(w * 0.3, k * 13 + 8, w * 0.6, k * 13 - 8, w, k * 13 + 4); q.stroke(); } });
  const table = new THREE.Mesh(new THREE.BoxGeometry(8, 0.4, 10), WD.toon('#ffffff', { map: woodT })); table.position.y = -0.2; table.receiveShadow = true; g.add(table);
  const mt = new THREE.CanvasTexture(WD.mapCanvas()); mt.colorSpace = THREE.SRGBColorSpace; mt.anisotropy = 8;
  M.map = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.1), WD.toon('#ffffff', { map: mt })); M.map.rotation.x = -Math.PI / 2; M.map.position.y = 0.01; M.map.receiveShadow = true; g.add(M.map);
  // a candle and the tax collector's stamp on the table, at the map's edge
  M.stamp = put(card([CA.stampHand()], 1.2, { turn: 0 }), g, 2.6, 0, 1.4); M.stamp.m.visible = false;
  const shT = new THREE.CanvasTexture(mirror(kite('shadow'))); shT.colorSpace = THREE.SRGBColorSpace;   // head first across the map too
  M.shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4 * 1000 / 1440), new THREE.MeshBasicMaterial({ map: shT, color: '#000000', transparent: true, opacity: 0.42, depthWrite: false }));
  M.shadow.rotation.x = -Math.PI / 2; M.shadow.position.y = 0.03; M.shadow.visible = false; g.add(M.shadow);
  // "The other four villages paid double": two money bags drop onto each of the four other villages (two by two, the
  // count you can see), and village 2 is a burnt hole in the map. A village's place on the map: its canvas fraction
  // (WD.VILLAGES) on the 3.6 x 5.1 m sheet, laid flat (canvas top = -z)
  const at = (n) => { const v = WD.VILLAGES.find((q) => q.n === n); return [(v.x - 0.5) * 3.6, (v.y - 0.5) * 5.1]; };
  M.bags = [4, 1, 5, 3].map((n, k) => [-1, 1].map((sd) => {
    const b = put(card([CA.moneyBag()], 0.3, { center: true, turn: 0 }), g, 0, 0, 0); b.m.rotation.x = -Math.PI / 2; b.m.rotation.z = sd * 0.18 + (k % 2 ? 0.1 : -0.1); b.m.visible = false;
    const [x, z] = at(n); return { b, x: x + sd * 0.17, z: z + sd * 0.012, k };
  })).flat();
  const [sx, sz] = at(2);
  const scT = WD.tex(512, 420, (q, w, h) => {
    const rr = (k) => 0.5 + 0.5 * Math.sin(k * 12.9898 + 4.1) * Math.cos(k * 7.233);   // a fixed ragged edge
    const blob = (rad, jag) => { q.beginPath(); for (let k = 0; k <= 36; k++) { const a = (k / 36) * Math.PI * 2, r = rad * (1 - jag * rr(k)); q[k ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * r * 1.1, h / 2 + Math.sin(a) * r * 0.9); } q.closePath(); };
    blob(200, 0.22); q.fillStyle = '#ff8a2a'; q.fill();                     // the glowing rim
    blob(184, 0.24); q.fillStyle = '#6b3a1e'; q.fill();                     // scorched paper
    blob(150, 0.3); q.fillStyle = '#1c0f08'; q.fill();                      // the hole, charred black
    for (const [x, y, r] of [[170, 150, 10], [330, 250, 8], [260, 120, 7], [210, 290, 9]]) { q.fillStyle = '#ffb347'; q.beginPath(); q.arc(x, y, r, 0, Math.PI * 2); q.fill(); }   // embers
  });
  M.scorch = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34), new THREE.MeshBasicMaterial({ map: scT, alphaTest: 0.5, toneMapped: false }));
  M.scorch.rotation.x = -Math.PI / 2; M.scorch.position.set(sx, 0.012, sz + 0.005); M.scorch.visible = false; g.add(M.scorch);
}
function buildRoom() {
  const R = grp('room'), g = R.g;
  const st0 = WD.stoneTex(9); st0.repeat.set(4, 2.5);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), WD.toon('#ffffff', { map: st0 })); wall.position.set(0, 5, -2); wall.receiveShadow = true; g.add(wall);
  const flT = WD.tex(256, 256, (q, w, h) => { q.fillStyle = '#6b4428'; q.fillRect(0, 0, w, h); q.strokeStyle = '#3a2418'; q.lineWidth = 6; for (let k = 0; k < 8; k++) { q.beginPath(); q.moveTo(0, k * 32); q.lineTo(w, k * 32); q.stroke(); } });
  flT.wrapS = flT.wrapT = THREE.RepeatWrapping; flT.repeat.set(4, 4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), WD.toon('#ffffff', { map: flT })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 3); floor.receiveShadow = true; g.add(floor);
  R.kite = put(card([kite('painted')], 2.0, { center: true, turn: 0, shadow: false }), g, 0.2, 3.55, -1.9);
  R.horn = put(card([CA.horn()], 0.8, { center: true, turn: 0, shadow: false }), g, 1.5, 2.35, -1.9);
  // the season's thief, hidden once (an easter egg, after the pick): behind the king's chest, his cap and eyes over its
  // rim, pinching a coin from the trickle; a small thief beside the big one
  R.mole = put(card([mirror(CA.moleGuy())], 1.95), g, 1.25, -0.48, 0.1);
  R.chest = put(card([CA.chestOfGold()], 1.1, { turn: 0 }), g, 0.95, 0, 0.6);
  R.king = put(card([CA.king()], 2.0), g, -0.25, 0, 1.0); R.kingBlob = contact(g, -0.25, 1.0, 1.8, 0.7);
  R.torches = [fire(g, -4.6, 3.2, -1.7, 0.42, 21), fire(g, 4.8, 3.2, -1.7, 0.42, 22)];
  // coins trickling from his tipped bag into the chest (prop motion; the king himself holds still)
  R.coins = [0, 1, 2].map(() => put(card([CA.coin()], 0.09, { center: true, turn: 1, shadow: false }), g, 0, 0, 0));
  for (const x of [-4.6, 4.8]) { const sco = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.9, 8), WD.toon('#3a3040')); sco.position.set(x, 2.9, -1.8); g.add(sco); }
}

// ------------------------------------------------------------------ the light
const LOOK = {
  night: { top: '#081038', hor: '#2b55b0', stars: 1, hs: '#5a7fd6', hg: '#1c2a66', hi: 1.9, kc: '#c4d4ff', ki: 1.6, exp: 1.15, fog: '#1c2f6a', fd: 0.006, tint: '#a9bbee', bloom: [0.3, 0.92], snow: 1 },
  day: { top: '#3f8fe6', hor: '#cfe9fb', stars: 0, hs: '#bcd6ff', hg: '#7d7890', hi: 1.15, kc: '#fff0d6', ki: 2.3, exp: 0.92, fog: '#cfe4f6', fd: 0.0025, tint: '#ffffff', bloom: [0.12, 0.97], snow: 0 },
  dawn: { top: '#5d82c8', hor: '#ffc89a', stars: 0, hs: '#c9d4f0', hg: '#8a7480', hi: 1.25, kc: '#ffc9a0', ki: 2.0, exp: 1.0, fog: '#e8c8b8', fd: 0.004, tint: '#ffe8da', bloom: [0.18, 0.95], snow: 0 },
  room: { top: '#140c14', hor: '#140c14', stars: 0, hs: '#8a6a7a', hg: '#2a1a1a', hi: 0.9, kc: '#ffd2a0', ki: 0.5, exp: 1.05, fog: '#140c14', fd: 0.0, tint: '#ffe2c4', bloom: [0.25, 0.9], snow: 0 },
  map: { top: '#2a1a14', hor: '#2a1a14', stars: 0, hs: '#fff2dc', hg: '#6a5040', hi: 1.3, kc: '#fff0d6', ki: 1.6, exp: 1.0, fog: '#2a1a14', fd: 0.0, tint: '#ffffff', bloom: [0.1, 0.97], snow: 0 },
};

// ------------------------------------------------------------------ the shots
// Each shot: [from, to) in seconds; its set and light; a camera move (pos/look/fov from a to b, eased) in the set's own
// coordinates; depth of field (focus m, aperture; 0 = none); and what's where (setup(t, u), u = 0..1 across the shot).
const P = (x, y, z) => [x, y, z];
let SHOTS = null;
function shots() {
  const A = G.ashby, Hl = A.hill, hx = Hl.x, hy = Hl.y, hz = Hl.z;
  const S = [];
  const add = (o) => S.push(o);
  // moonScreen [x, y]: where the moon sits in the frame (0..1 from the top left); the moonlight comes from there too
  // ---- v01: the strange fact
  add({ id: 'moon', to: word('v01', 'every', 0.3) - 0.05, set: 'ashby', light: 'night', moonScreen: [0.5, 0.3],
    cam: [P(1.0, 1.7, -4.0), P(-0.2, 6.8, -22), 48, P(1.0, 1.65, -3.6), P(-0.2, 6.0, -22), 48], kite: 'moon', fires: 1.0, ropeDir: [20, 0] });   // (0.15 hid the fire behind BURNS: the fresh review)
  add({ id: 'gate-shadow', to: word('v01b', "king's", 0.6) - 0.08, set: 'ashby', light: 'night', moon: [-0.3, 0.55, -1],
    cam: [P(1.4, 1.3, 9.4), P(0.15, 2.2, 0), 44, P(1.2, 1.3, 8.6), P(0.15, 2.2, 0), 44], kite: 'over-gate', fires: 1, firesGrow: true });
  add({ id: 'knights-dawn', to: T0('v02') - 0.08, set: 'ashby', light: 'dawn', ruins: true,
    cam: [P(-9.6, 1.9, -1.4), P(6.67, 2.4, -11.23), 34, P(-8.8, 1.9, -1.9), P(6.67, 2.35, -11.23), 34], riders: 'dawn-arrive' });
  // ---- v02: the dragon tax: a stamp you can read, a gate that can't pay, three more stamps
  add({ id: 'stamp-1', to: word('v02', 'owes', 0.3) - 0.05, set: 'gold', light: 'day', stamp: true,
    cam: [P(1.95, 1.285, 3.85), P(1.9, 1.265, 0.2), 32, P(1.94, 1.285, 3.6), P(1.9, 1.265, 0.2), 32], focus: 3.6, ap: 2.5 });
  const s2 = word('v02', 'dragon', 0.5) - 0.06;
  add({ id: 'gate2-pockets', to: s2, set: 'ashby', light: 'day', day2: true,
    cam: [P(0.655, 1.5, 12.34), P(0.605, 1.4, 1.0), 38, P(0.63, 1.5, 11.46), P(0.605, 1.4, 1.0), 38] });
  const s5 = T0('v03q') - 0.05, d3 = (s5 - s2) / 3;
  [['crag', 0.15], ['mill', -0.12], ['thistle', 0.08]].forEach(([v, sw], k) =>
    add({ id: 'stamp-' + (3 + k), to: s2 + d3 * (k + 1), set: v, light: 'day', stamp: true,
      cam: [P(1.9 + sw * 2.6, 1.285, 3.8), P(1.9, 1.265, 0.2), 32, P(1.9 + sw * 2.8, 1.285, 3.6), P(1.9, 1.265, 0.2), 32], focus: 3.6, ap: 2.5 }));
  // ---- v03q: the question, over the map (the five numbered villages), before the decoys
  add({ id: 'map-q', to: T0('v03') - 0.06, set: 'map', light: 'map',
    cam: [P(0.0, 12.6, 0.42), P(0, 0, 0.42), 40, P(0, 10.6, 0.38), P(0, 0, 0.38), 40], up: [0, 0, -1] });
  // ---- v03, v04: the decoys (no coin close-up: the second cold read found it added nothing)
  add({ id: 'goldmere', to: word('v03', 'because', 0.5) - 0.05, set: 'gold', light: 'day', mayor: 'hug',
    cam: [P(2.5, 1.2, 9.5), P(0.2, 2.2, 0), 44, P(2.0, 1.22, 8.4), P(0.25, 2.1, 0.6), 43] });
  add({ id: 'goldmere-close', to: T0('v04') - 0.05, set: 'gold', light: 'day', mayor: 'hug',
    cam: [P(0.66, 1.13, 8.0), P(0.58, 1.13, 2.6), 36, P(0.62, 1.13, 7.6), P(0.58, 1.13, 2.6), 36], focus: 5.0, ap: 2.5 });
  add({ id: 'cragfoot', to: word('v04', 'and', 0.5) - 0.04, set: 'crag', light: 'day', moveFrom: word('v04', 'sits') - 0.05,
    cam: [P(5.4, 1.25, 9.6), P(2.2, 1.6, 3.0), 46, P(5.0, 1.15, 9.2), P(-5.0, 23.5, -70.4), 34], ease: 'inout' });
  add({ id: 'thistle', to: word('v04', 'straw') - 0.05, set: 'thistle', light: 'day', straw: true,
    cam: [P(0.1, 1.7, 15.5), P(-0.15, 1.95, 3.0), 34, P(0.05, 1.7, 14.2), P(-0.15, 1.95, 3.0), 34] });
  // close, from among the throwers: the last turnip knocks the straw dragon's head off on "turnips"
  add({ id: 'thistle-head', to: T0('v05') - 0.08, set: 'thistle', light: 'day', straw: true,
    cam: [P(0.85, 1.65, 5.5), P(0.5, 1.6, 0.6), 32, P(0.85, 1.65, 5.1), P(0.5, 1.6, 0.6), 32], focus: 4.7, ap: 2.0 });
  // ---- v05: the pick: the map, settling still on "number"
  add({ id: 'map', to: T0('v06') - 0.08, set: 'map', light: 'map', hold: word('v05', 'number', 0.5) - 0.15,
    cam: [P(0.0, 11.0, 0.42), P(0, 0, 0.42), 40, P(0, 9.4, 0.36), P(0, 0, 0.36), 40], up: [0, 0, -1] });
  // ---- v06, v07: that night, on the hill
  add({ id: 'hill-wide', to: word('v06', 'wanted', 0.5) - 0.05, set: 'ashby', light: 'night', moonScreen: [0.78, 0.2], wren: 'sit',
    cam: [P(hx - 4.2, hy + 1.6, hz + 4.0), P(hx + 30, hy - 6, hz - 26), 46, P(hx - 3.6, hy + 1.5, hz + 3.4), P(hx + 30, hy - 6, hz - 26), 46] });
  add({ id: 'hill-close', to: T0('v07') - 0.05, set: 'ashby', light: 'night', moon: [0.75, 0.42, -0.55], wren: 'bust', face: 0,
    cam: [P(hx + 0.2, hy + 0.75, hz + 3.3), P(hx + 0.12, hy + 0.56, hz), 34, P(hx + 0.18, hy + 0.74, hz + 3.08), P(hx + 0.12, hy + 0.56, hz), 34], focus: 3.1, ap: 3 });
  add({ id: 'she-did', to: T1('v07') + 0.15, set: 'ashby', light: 'night', moonScreen: [0.5, 0.32], wren: 'back', kite: 'hill-moon',
    cam: [P(hx - 0.89, hy + 1.0, hz + 2.44), P(hx + 4.1, hy + 2.4, hz - 11.3), 48, P(hx - 0.85, hy + 1.0, hz + 2.33), P(hx + 4.1, hy + 2.45, hz - 11.3), 48] });
  add({ id: 'wonder', to: T0('v08') - 0.05, set: 'ashby', light: 'night', moon: [0.6, 0.62, -0.5], wren: 'bust', face: 1, kite: 'hill-pass',
    cam: [P(hx + 0.15, hy + 0.7, hz + 2.75), P(hx + 0.11, hy + 0.67, hz), 34, P(hx + 0.15, hy + 0.7, hz + 2.55), P(hx + 0.11, hy + 0.67, hz), 34], focus: 2.6, ap: 3 });
  // ---- v08: the reveal (the riders wait on the slope below the castle)
  const gh = (x, z) => A.ground.userData.heightAt(x, z);
  add({ id: 'horn', to: word('v08', 'the', 0.3, 1) - 0.05, set: 'ashby', light: 'night', moonScreen: [0.72, 0.2], riders: 'night', ropeOnly: true,
    cam: [P(31.6, gh(36, -56) + 1.7, -50.5), P(36.6, gh(36, -56) + 2.2, -56), 42, P(32.2, gh(36, -56) + 1.7, -51.0), P(36.6, gh(36, -56) + 2.25, -56), 42] });
  add({ id: 'kite-close', to: word('v08', "king's") - 0.05,   // the reveal gets room (HQ): through "kite, and the"
    set: 'ashby', light: 'night', moonScreen: [0.25, 0.22], riders: 'night', kite: 'close',
    cam: [P(25, 9, -41), P(27.8, 24, -46), 46, P(25, 9.6, -41.4), P(27.8, 24, -46), 44] });
  // down the rope from its lower half (the kite is the shot before), so the knights are on screen by "held" (HQ's count
  // check: the words name them) and held through "the rope"
  add({ id: 'rope-down', to: T0('v09') - 0.08, set: 'ashby', light: 'night', moonScreen: [0.3, 0.12], riders: 'night', kite: 'close', hold: word('v08', 'held'),
    cam: [P(32, 3.2, -48.5), P(38.5, 6.5, -56), 46, P(33.0, gh(40.5, -58.5) + 2.0, -51.3), P(38.8, gh(40.5, -58.5) + 2.4, -58.2), 46], ease: 'inout' });
  // ---- v09: the answer, and what it costs
  // what she sees, through a long lens from where she sits: the castle, the dragon across the moon, and a straight line of
  // torches coming down from the castle gate to the 2 on her village's gate
  // ... and on "for number" the long lens follows the torches down to gate 2 and pushes in on its sign, so the 2 reads
  // as "number two" is said (the fresh review of the final, 30 Nov: the 2 was 12 px on a phone, and "number two" fell on
  // the thatch, with no 2 in it). The same sign the opening hid under the flames
  add({ id: 'torches-down', to: word('v09', 'two') - 0.03, set: 'ashby', light: 'night', moonScreen: [0.5, 0.33], riders: 'charge', kite: 'hill-moon',
    moveFrom: word('v09', 'straight'), hold: word('v09', 'number') + 0.05,
    cam: [P(hx + 0.3, hy + 1.3, hz - 0.3), P(34, gh(34, -34) + 3.4, -34), 28, P(hx + 0.3, hy + 1.3, hz - 0.3), P(0.0, 2.45, 0.3), 9.5] });
  add({ id: 'torch-thatch', to: word('v09', 'her', 0.5) - 0.05, set: 'ashby', light: 'night', moon: [-0.2, 0.6, -1], riders: 'thatch', thatch: true,
    cam: [P(-0.5, 2.0, -3.6), P(-2.7, 2.1, -8.3), 40, P(-0.7, 2.05, -4.0), P(-2.7, 2.15, -8.3), 40] });
  add({ id: 'horror', to: word('v09', 'the', 0.5, 0) - 0.05, set: 'ashby', light: 'night', fireLit: true, moon: [0.75, 0.42, -0.55], wren: 'bust', face: 2, fires: 1,
    cam: [P(hx + 0.12, hy + 0.72, hz + 2.72), P(hx + 0.11, hy + 0.67, hz), 34, P(hx + 0.12, hy + 0.72, hz + 2.62), P(hx + 0.11, hy + 0.67, hz), 34], focus: 2.6, ap: 3.5 });
  add({ id: 'notice-burns', to: T0('v10') - 0.08, set: 'ashby', light: 'night', moon: [-0.3, 0.55, -1], fires: 1, burnNotice: true, exp: 0.5, bloom: [0.04, 0.99],
    cam: [P(1.9, 0.96, 0.86), P(1.9, 0.958, 0.2), 30, P(1.9, 0.96, 0.78), P(1.9, 0.958, 0.2), 30], focus: 0.6, ap: 1.0 });
  // ---- v10: the morning after
  // the morning: version A has two lines (v10, v10b); version B one (v10: "By morning, the other four villages paid
  // double, just to be safe."), chosen by the placed words
  const VB = !WORDS.some((w) => w.p === 'v10b');
  add({ id: 'ride-past', to: VB ? word('v10', 'other') - 0.03 : word('v10', 'to') - 0.05, set: 'ashby', light: 'dawn', ruins: true, family: true, riders: 'dawn-past',
    cam: [P(1.5, 1.9, 20.0), P(2.1, 1.65, 3.0), 32, P(1.6, 1.9, 19.0), P(2.1, 1.65, 3.0), 32] });
  // version A: "to hunt the dragon": close and low on the lead knight shading his eyes at the sky, as at the start
  if (!VB) add({ id: 'hunt', to: T0('v10b') - 0.05, set: 'ashby', light: 'dawn', ruins: true, riders: 'dawn-hunt',
    cam: [P(6.4, 1.2, 11.6), P(3.6, 1.75, 6.0), 34, P(6.2, 1.22, 11.1), P(3.6, 1.75, 6.0), 34] });
  // "The other four villages paid double": the map again, two bags landing on each of the four (HQ's count check, 29 Nov:
  // the shot shows all four), number 2 a burnt hole
  add({ id: 'pay-double', to: VB ? word('v10', 'paid') + 0.15 : word('v10b', 'paid') + 0.1, set: 'map', light: 'map', payMap: true,
    cam: [P(0.0, 9.8, 0.36), P(0, 0, 0.36), 40, P(0, 9.45, 0.3), P(0, 0, 0.3), 40], up: [0, 0, -1] });
  // the punchline (HQ): the pull-back lands on the king and his trophy in 0.6 s, then holds, about 1.5 s or more;
  // where time is tight the mayor-and-thief shot above gives way, never this one
  add({ id: 'king', to: T0('v11') - 0.08, set: 'room', light: 'room', holdFor: 0.6,
    cam: [P(-0.1, 1.8, 4.8), P(-0.2, 1.5, 0.5), 44, P(0.2, 1.8, 8.4), P(0.15, 1.6, -1), 50], ease: 'inout' });
  // ---- v11: the last picture
  add({ id: 'last', to: DUR, set: 'ashby', light: 'night', moonScreen: [0.5, 0.27], wren: 'fold', kite: 'last',
    cam: [P(hx + 0.6, hy + 0.55, hz - 3.4), P(hx - 0.7, hy + 2.25, hz + 6), 50, P(hx + 0.58, hy + 0.55, hz - 3.2), P(hx - 0.7, hy + 2.3, hz + 6), 50], hold: word('v11', 'too', 0.5) });
  let a = 0; for (const s of S) { s.a = a; a = s.to; if (s.holdFor) s.hold = s.a + s.holdFor; }
  return S;
}

// ------------------------------------------------------------------ where the kite flies (set-local), per shot style
function kiteAt(style, t, s, cam) {
  const A = G.ashby, u = seg(t, s.a, s.to);
  if (style === 'moon' || style === 'hill-moon' || style === 'last') {
    // across the moon, as seen from the camera: right to left
    const d = (s.md ?? new THREE.Vector3(...s.moon)).clone().normalize(), right = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(right, d).normalize();
    const D = 70, k = style === 'last' ? lerp(-0.05, 0.04, u) : style === 'moon' ? lerp(-0.03, 0.1, u) : lerp(-0.12, 0.12, u);
    const p = cam.clone().addScaledVector(d, D).addScaledVector(right, -k * D).addScaledVector(up, 0.02 * D);
    return { p, look: cam, roll: 0.15, s: 1.0 };
  }
  // behind the village, so the moon throws its shadow across the gate; turned to the camera, a dragon flying over (laid
  // flat it was seen edge-on, a dark smear: the second fresh review of the final, 30 Nov)
  if (style === 'over-gate') return { p: new THREE.Vector3(lerp(12, -10, u), 15, -27), look: cam, roll: -0.12, s: 1.0 };
  if (style === 'hill-pass') return { p: new THREE.Vector3(Hl().x + lerp(10, -8, u), Hl().y + 9, Hl().z + lerp(-6, 4, u)), flat: true, yaw: -0.6 };
  if (style === 'close') return { p: new THREE.Vector3(26, 24, -46), look: new THREE.Vector3(24, 2, -38), roll: 0.25, s: 1 };
  if (style === 'over-village') return { p: new THREE.Vector3(lerp(16, 2, u), 22, lerp(-26, -16, u)), flat: true, yaw: -0.8 };
  return null;
}
const Hl = () => G.ashby.hill;

// the riders' road at night (the charge): straight from the castle gate to gate 2. From Wren's hill the castle stands
// right behind her village, so through a long lens the line of torches runs straight down the frame from the castle to
// the 2 on the gate ("They rode straight for number two")
function rideAt(q) {
  const R = G.ashby.nightRide, L = R.slice(1).map((p, i) => Math.hypot(p[0] - R[i][0], p[1] - R[i][1])), tot = L.reduce((a, b) => a + b, 0);
  let d = clamp(q) * tot;
  for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const r = clamp(d / L[i]); return [lerp(R[i][0], R[i + 1][0], r), lerp(R[i][1], R[i + 1][1], r)]; } d -= L[i]; }
}
// the riders at night: from the castle side down the slope toward the village; at dawn, walking in
function placeRiders(t, s) {
  const A = G.ashby, K = A.knights, u = seg(t, s.a, s.to);
  for (const k of Object.values(K)) k.m.visible = false;
  for (const F of A.torchFl) fireAt(F, t, 0, false);
  const moving = s.riders === 'charge' || s.riders === 'dawn-past' || s.riders === 'dawn-hunt' || s.riders === 'dawn-trail' || (s.riders === 'dawn-arrive' && t < s.a + 0.45);
  const rate = s.riders === 'charge' ? 7 : 3.2;
  const stand = (k, x, z, face = 1) => { k.m.visible = true; const ph = moving ? Math.floor(t * rate * 2 + x * 0.7) % 2 : 0; k.show(ph);
    k.m.position.set(x, A.ground.userData.heightAt(x, z) + (moving ? 0.07 * Math.abs(Math.sin((t * rate + x * 0.35) * Math.PI)) : 0), z); k.m.scale.x = face; };
  if (s.riders === 'night') {
    stand(K.horn, 36, -56); stand(K.rope, 40.5, -58.5); stand(K.t1, 33, -60); stand(K.t2, 44, -63);
  } else if (s.riders === 'charge') {
    const lead = lerp(0.6, 0.93, u);   // the torch-bearers lead the line of torches; the rope knight stays up by the castle with the kite
    stand(K.rope, 40.5, -58.5); stand(K.t1, ...rideAt(lead)); stand(K.t2, ...rideAt(lead - 0.025));
  } else if (s.riders === 'thatch') {
    stand(K.t1, lerp(-2.2, -2.7, ss(clamp(u * 2.5))), lerp(-7.5, -7.9, ss(clamp(u * 2.5))), -1);
  } else if (s.riders === 'dawn-arrive') {
    const k = 1 - ss(seg(t, s.a, s.a + 0.45));   // all three in by "knights" (HQ's count check)
    stand(K.look, 6.5 + 7 * k, -9 - 14 * k, -1); stand(K.w1, 8.6 + 7 * k, -12.2 - 14 * k, -1); stand(K.w2, 3.2 + 7 * k, -10.8 - 14 * k, -1);   // in front of the ruin at (5, -12), not behind it
  } else if (s.riders === 'dawn-past') {
    // riding in from the right and past, a metre apart, ending with their helmets in the gaps between the family's heads
    // (slowly, 1.6 m apart, their helmets came to rest on the mother's and the father's: the third fresh review)
    const x0 = lerp(2.4, 0.85, u);
    stand(K.look, x0, 2.4, -1); stand(K.w1, x0 + 1.0, 1.8, -1); stand(K.w2, x0 + 2.0, 1.2, -1);
  } else if (s.riders === 'dawn-hunt') {   // close on the lead knight alone (the others would be cut by the frame's edge)
    const z0 = lerp(5.4, 6.3, u);
    stand(K.look, 3.6, z0, -1);
  } else if (s.riders === 'dawn-trail') {
    const p = (k, off) => { const q = lerp(0.65, 0.25, u) + off; const pts = A.trailPts, n = pts.length - 1, f = clamp(q) * n, i = Math.min(n - 1, Math.floor(f)), r = f - i; return [lerp(pts[i][0], pts[i + 1][0], r) + 1, lerp(pts[i][1], pts[i + 1][1], r) + 0.6]; };
    for (const [k, off] of [[K.look, 0], [K.w1, 0.04], [K.w2, 0.08]]) { const [x, z] = p(k, off); stand(k, x, z, -1); }
  }
  // torches burn in the knights' hands at night
  if (s.riders === 'night' || s.riders === 'charge' || s.riders === 'thatch') A.torchFl.forEach((F) => fireAt(F, t, 1));
  A.stream.forEach((T, i) => { const on = s.riders === 'charge'; T.core.visible = T.glow.visible = on; T.fl.m.visible = false; if (!on) return; const q = lerp(0.6, 0.93, u) - 0.045 - i * 0.05; const [x, z] = rideAt(q), y = A.ground.userData.heightAt(x, z) + 2.6;   // a line of torches down the castle road
    const lit = q > 0.02 && q < 0.98, px = x + (i % 2) * 1.0, pz = z + (i % 3) * 0.6;
    for (const sp of [T.core, T.glow]) { sp.position.set(px, y, pz); sp.material.opacity = lit ? 1 : 0; } T.glow.material.opacity *= 0.55 + 0.15 * Math.sin(t * 17 + i);
    T.fl.m.visible = lit; T.fl.m.position.set(px, y - 0.45, pz); T.fl.show(Math.floor(t * 12 + i) % 4); });
}

// ------------------------------------------------------------------ one frame
let curSet = null;
const tmp = { c0: null, c1: null };
// pose(t): everything about frame t but the drawing (camera, light, sets, who stands where); frame(t) then draws it
function pose(t) {
  if (!SHOTS) { SHOTS = shots(); window.SHOTS = SHOTS.map((q) => ({ id: q.id, a: q.a, to: q.to, hold: q.hold })); }   // read by the review tools
  const s = SHOTS.find((q) => t < q.to) || SHOTS[SHOTS.length - 1];
  const u = seg(t, s.a, s.to), { camera, look } = st, sc = st.scene;
  // only the shot's set is drawn
  for (const [name, off] of Object.entries(SETS)) G[name].g.visible = name === s.set;
  const SG = G[s.set], ox = SETS[s.set];
  // ---- the camera: eased from a to b (an optional hold: still from s.hold on)
  const uu = seg(t, s.moveFrom ?? s.a, s.hold ?? s.to), k = s.ease === 'inout' ? ss(uu) : ss(uu) * 0.6 + uu * 0.4;
  const [p0, l0, f0, p1, l1, f1] = s.cam;
  const pos = new THREE.Vector3(lerp(p0[0], p1[0], k) + ox, lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k));
  const tgt = new THREE.Vector3(lerp(l0[0], l1[0], k) + ox, lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k));
  camera.up.set(...(s.up ?? [0, 1, 0]));
  camera.position.copy(pos); camera.fov = lerp(f0, f1, k); camera.lookAt(tgt); camera.updateProjectionMatrix();
  sky.position.copy(pos);
  // ---- the light
  const L = LOOK[s.light];
  skyMat.uniforms.uTop.value.set(L.top); skyMat.uniforms.uHor.value.set(L.hor); skyMat.uniforms.uStars.value = L.stars;
  sc.fog.color.set(L.fog); sc.fog.density = L.fd; sc.background = null;
  hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
  key.color.set(L.kc); key.intensity = L.ki;
  camera.updateMatrixWorld();
  if (s.moonScreen) { const [mx, my] = s.moonScreen; s.md = new THREE.Vector3(2 * mx - 1, 1 - 2 * my, 0.5).unproject(camera).sub(pos).normalize(); }
  const kd = s.light === 'night' ? (s.md ? s.md.clone() : new THREE.Vector3(...(s.moon ?? [-0.3, 0.55, -1])).normalize()) : s.light === 'dawn' ? new THREE.Vector3(0.9, 0.28, -0.4).normalize() : s.light === 'room' ? new THREE.Vector3(0.3, 0.8, 0.6).normalize() : new THREE.Vector3(-0.55, 0.75, 0.45).normalize();
  key.target.position.copy(tgt).setY(0); key.position.copy(key.target.position).addScaledVector(kd, 200); key.target.updateMatrixWorld();
  const span = s.id === 'hoofprints' ? 120 : s.id === 'torches-down' || s.id === 'hill-wide' ? 70 : 30;
  Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span }); key.shadow.camera.updateProjectionMatrix();
  st.renderer.toneMappingExposure = L.exp * (s.exp ?? 1);
  look.bloom.strength = s.bloom ? s.bloom[0] : L.bloom[0]; look.bloom.threshold = s.bloom ? s.bloom[1] : L.bloom[1];
  const tint = s.fireLit ? '#ffb48a' : L.tint;
  for (const c of CARDS) if (c.tint) c.mat.color.set(tint);
  // the moon (night): far along the shot's moon direction, facing the camera
  G.moon.visible = s.light === 'night' && !!(s.moon || s.md);
  if (G.moon.visible) { const md = s.md ? s.md.clone() : new THREE.Vector3(...s.moon).normalize(); G.moon.position.copy(pos).addScaledVector(md, 600); G.moon.lookAt(pos); }
  // the falling snow at night, round the camera
  snowFx.points.visible = !!L.snow; if (L.snow) { snowFx.uniforms.uCenter.value.copy(pos); snowFx.update(t, sc); }
  // ---- the sets
  if (s.set === 'ashby') ashbyAt(t, s, u, pos);
  if (s.set === 'gold') goldAt(t, s, u);
  if (s.set === 'crag' || s.set === 'mill' || s.set === 'thistle') stampAt(t, s, u);
  if (s.set === 'thistle') thistleAt(t, s, u);
  if (s.set === 'room') { for (const F of G.room.torches) fireAt(F, t, 1);
    G.room.coins.forEach((c, i) => { const p = frac(t / 0.55 + i / 3); c.m.position.set(lerp(0.36, 0.62, p), 0.62 - 0.34 * p * p, lerp(1.05, 0.78, p)); c.m.rotation.z = p * 9 + i; }); }
  if (s.set === 'map') { G.map.stamp.m.visible = false; const t0 = word('v05', 'pick', 0.1) - 0.1, t1 = s.to - 0.25;
    const sw = s.id === 'map' ? (t - t0) / (t1 - t0) : -1; G.map.shadow.visible = sw > 0 && sw < 1;
    if (G.map.shadow.visible) { G.map.shadow.position.set(lerp(3.7, -3.9, sw), 0.03, lerp(-4.5, 4.7, sw)); G.map.shadow.rotation.z = 0.55; }
    // the four villages' bags (pay-double): each pair falls onto its village in turn, landing from "other" to "villages"
    const M = G.map, on = !!s.payMap, l0 = word('v10b', 'other', 0.2), l1 = word('v10b', 'villages', 0.5) + 0.1;
    M.scorch.visible = on;
    for (const B of M.bags) {
      const d = t - (lerp(l0, l1, B.k / 3) - 0.2);   // a 0.2 s fall, then a small hop
      B.b.m.visible = on && d >= 0; if (!B.b.m.visible) continue;
      const f = clamp(d / 0.2), hop = f >= 1 ? 0.03 * Math.max(0, Math.sin((d - 0.2) * 18)) * Math.max(0, 1 - (d - 0.2) * 6) : 0;
      B.b.m.position.set(B.x, 0.02 + 0.7 * (1 - f * f) + hop, B.z);
    } }
  // people turn toward the camera (after they're placed)
  for (const c of CARDS) { if (!c.turn || !c.m.visible) continue; const wp = c.m.getWorldPosition(new THREE.Vector3()); c.m.rotation.y = c.turn * Math.atan2(pos.x - wp.x, pos.z - wp.z); }
  // ---- the look
  look.ao.radius = 0.6; look.ao.intensity = 0.8; look.ao.amount = 0.8; look.ao.far = 80;
  look.outline.amount = 1; look.outline.width = 1.6; look.outline.near = s.id === 'hoofprints' ? 400 : 45; look.outline.far = s.id === 'hoofprints' ? 600 : 130;
  look.dof.focus = s.focus ?? 5; look.dof.aperture = s.ap ?? 0; look.dof.max = 10;
  look.finish.uFrame.value = Math.round(t * 30); look.finish.uGrain.value = 0; look.finish.uVig.value = 0.16;
  return s;
}
function frame(t) { pose(t); st.render(); capG.clearRect(0, 0, W, H); captions(capG, t); }
// for the review tools only: tools/safecheck.mjs poses a frame without drawing it, then paints it again as a mask
window.FILM57 = { pose, captions, shots: () => SHOTS, parts: () => ({ THREE, st, G, CARDS, capG, SETS, WD, word, T0, T1 }) };

function ashbyAt(t, s, u, pos) {
  const A = G.ashby, night = s.light === 'night';
  for (const h of A.houses) { h.visible = !s.ruins; h.userData.panes.emissiveIntensity = night ? 1.1 : 0; }
  for (const r of A.ruins) r.visible = !!s.ruins;
  A.castle.userData.panes.opacity = night ? 1 : 0;
  // fires: tonight's (grow across the shot if asked), the ruins' smoke at dawn
  A.fires.forEach((F, i) => { const on = !!s.fires && !s.ruins; const g = s.firesGrow ? clamp(u * 1.6 - i * 0.2) : (s.fires ?? 0) * (i === 0 ? 1 : 0.9); fireAt(F, t, on ? Math.max(0.05, g) : 0, on); });
  A.moonFires.forEach((F) => fireAt(F, t, s.id === 'moon' ? 0.9 : 0, s.id === 'moon'));
  if (s.id === 'moon') for (const F of [A.fires[2], ...A.moonFires]) for (const sp of F.smoke) sp.material.color.set('#7a6462');   // smoke lit by the fire, so it shows against the night
  if (s.ruins) A.fires.forEach((F) => { F.f.m.visible = false; F.L.visible = false; F.smoke.forEach((sp, i) => { sp.visible = true; const p = frac(t * 0.25 + i / 4); sp.position.set(F.x + p * 2, 2 + p * 12, F.z - 1); const sc = 3 + p * 7; sp.scale.set(sc, sc, 1); sp.material.opacity = 0.62 * Math.sin(Math.PI * p); sp.material.color.set('#5a5460'); }); });
  // Wren
  const w = s.wren;
  A.wrenSit.m.visible = w === 'sit'; A.wrenBust.m.visible = w === 'bust'; A.wrenFold.m.visible = w === 'fold'; A.wrenBack.m.visible = w === 'back'; A.wrenBlob.visible = !!w && w !== 'bust';
  if (w === 'sit') A.wrenSit.show(s.face ?? 0); if (w === 'bust') A.wrenBust.show(s.face ?? 0);
  A.lant.m.visible = w === 'sit' || w === 'bust' || w === 'back'; A.lamp.intensity = (w && night && w !== 'fold') ? 3.5 : 0; A.lglow.material.opacity = (w && night && w !== 'fold') ? 0.8 : 0;
  // the family (dawn), the tax collector and Wren's father (day)
  for (const f of A.fam) f.m.visible = !!s.family; for (const b of A.famBlob) b.visible = !!s.family;
  A.tax.m.visible = A.dad.m.visible = A.wrenGate.m.visible = !!s.day2; for (const b of A.dayBlob) b.visible = !!s.day2;
  // the notice on gate 2: unpaid; burning in its close-up
  A.noticeFire.forEach((F, i) => fireAt(F, t, s.burnNotice ? clamp(u * 1.0 - 0.05 - i * 0.15) : 0, !!s.burnNotice));   // WHO PAY still readable on "pay"
  fireAt(A.thatchFire, t, s.thatch ? clamp(u * 1.8 - 0.25) : 0, !!s.thatch && u > 0.12);
  // (the flame on the number dips quickly now and then: on a paused frame the 2 shows)
  A.palFire.forEach((F, i) => fireAt(F, t, s.id === 'gate-shadow' ? (i === 0 ? 1 - 0.42 * Math.pow(Math.max(0, Math.sin(t * 7 + 1)), 6) : 0.85 + 0.15 * Math.sin(t * 3 + i)) : 0, s.id === 'gate-shadow'));
  A.veil.visible = false;
  // the notice on gate 2: unpaid; burning from the bottom up in its close-up (the edge reaches WHO PAY as "pay" ends,
  // u 0.8, THE KING last)
  const morning = s.riders === 'dawn-past' || s.riders === 'dawn-hunt';   // the morning after the burning (the fresh review: gate 2 stood untouched)
  showNotice(A, false, s.burnNotice ? Math.round(clamp(u * 1.6 - 0.85) * 0.24 * 48) / 48 : morning ? 9 / 48 : 0);
  A.signMesh.material.color.set(morning ? '#6a5a52' : '#ffffff');
  // the riders and their torches
  placeRiders(t, s);
  // the hoofprints only after the night
  for (const tr of A.trails) tr.visible = !!s.ruins;
  // the kite
  // (ropeOnly: the kite's rope alone, the kite itself high above the frame, where the next shots show it)
  const kst = s.kite || (s.ropeOnly ? 'close' : null);
  const ks = kst ? kiteAt(kst, t, s, pos.clone().sub(new THREE.Vector3(SETS.ashby, 0, 0))) : null;
  A.kiteS.m.visible = !!ks && !s.ropeOnly && kst !== 'close'; A.kiteP.m.visible = kst === 'close' && !s.ropeOnly; A.rope.visible = !!ks; A.ropeTail.visible = false;
  if (ks) {
    const K = kst === 'close' ? A.kiteP : A.kiteS;
    K.m.position.copy(ks.p); K.m.scale.setScalar(ks.s ?? 1);
    // the reveal close-up was framed for the painted face on the right: un-mirrored in this shot only (mirrored, its
    // face went off the left edge: HQ's check of the final, 30 Nov); the kite doesn't move here, so no tail-first flight
    const unflip = s.id === 'kite-close'; if (unflip) K.m.scale.x *= -1;
    if (ks.flat) { K.m.rotation.set(-Math.PI / 2 + 0.25, 0, ks.yaw ?? 0); }
    else { K.m.lookAt(ks.look); K.m.rotateZ(ks.roll ?? 0); }
    // the rope: from the kite's knot down to the rope knight (or out of frame, low and far)
    const knot = new THREE.Vector3((unflip ? -1 : 1) * 0.15 * 7, 0, 0).applyQuaternion(K.m.quaternion).multiplyScalar(ks.s ?? 1).add(K.m.position);   // (the kite is mirrored, but for the reveal)
    const kr = A.knights.rope;
    const rd = s.ropeDir ?? [30, 20];
    let end = knot.clone().add(new THREE.Vector3(rd[0], -knot.y + 1, rd[1]));
    if (kr.m.visible) {
      // into his raised fist, where his card draws it (the canvas is 1200 x 1240 on a 3 m card), turned with the card
      // toward the camera: the turn the pose gives every card at its end, worked out here from the camera (not taken
      // from the frame before), and just behind the card so the glove closes over it. Then on through his lower hand.
      // (The fresh review of the final, 30 Nov: the rope stopped in the air short of his hand on "held the rope".)
      const wp = kr.m.getWorldPosition(new THREE.Vector3()), ang = kr.turn * Math.atan2(pos.x - wp.x, pos.z - wp.z);
      const back = new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang)).multiplyScalar(-0.05);
      const fist = (px, py) => { const lx = (px / 1200 - 0.5) * 3.0 * (1200 / 1240) * kr.m.scale.x, ly = (1 - py / 1240) * 3.0;
        return kr.m.position.clone().add(new THREE.Vector3(lx * Math.cos(ang), ly, -lx * Math.sin(ang))).add(back); };
      end = fist(760, 320);
      const lowF = fist(700, 380), tail = lowF.clone().add(lowF.clone().sub(end).multiplyScalar(0.7));
      A.ropeTail.visible = true; A.ropeTail.position.copy(end).add(tail).multiplyScalar(0.5); A.ropeTail.scale.set(1, end.distanceTo(tail), 1);
      A.ropeTail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tail.clone().sub(end).normalize());
    }
    A.rope.position.copy(knot).add(end).multiplyScalar(0.5); A.rope.scale.set(1, knot.distanceTo(end), 1);
    A.rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(knot).normalize());
  }
}
function goldAt(t, s, u) {
  const V = G.gold;
  V.mayor.m.visible = !!s.mayor; V.mayorBlob.visible = !!s.mayor; V.mayor.show(s.mayor === 'pay' ? 1 : 0);
  V.tax.m.visible = V.taxBlob.visible = V.bowl.m.visible = !!s.double;
  if (s.double) { V.mayor.m.position.set(0.25, 0, 2.6); }
  else V.mayor.m.position.set(0.4, 0, 2.6);
  // the coin close-up: a coin from his chest fills the frame, turning to catch the sun, a glint sweeping it
  V.coin.m.visible = !!s.coin; V.glint.material.opacity = 0;
  if (s.coin) { V.coin.m.position.set(0.4, 1.25, 3.4); V.coin.turn = 0; V.coin.m.rotation.set(0, lerp(-0.35, 0.2, u), 0); V.glint.position.set(0.4 + lerp(-0.4, 0.5, u), 1.4, 3.45); V.glint.scale.set(0.5, 0.5, 1); V.glint.material.opacity = Math.sin(Math.PI * u) * 0.9; }
  stampAt(t, s, u);
}
// a gate's notice in each state it's shown in (unpaid or paid, and each step of the burn): a texture each, made the
// first time it's needed and kept, and swapped onto the notice by reference. (Redrawing one texture in place re-uploads
// it by a different path from its first upload, and the two rounded a colour a level apart, so a frame depended on
// the frame painted before it: the per-shot determinism check, 29 Nov.)
const NOTICE_TEX = new Map();
function showNotice(V, paid, burnt = 0) {
  const vil = V.gate.userData.vil, key = `${vil.num}|${paid ? 1 : 0}|${burnt}`;
  let tx = NOTICE_TEX.get(key);
  if (!tx) { tx = new THREE.CanvasTexture(WD.noticeCanvas(!!paid, burnt, vil)); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; NOTICE_TEX.set(key, tx); }
  const m = V.gate.userData.notice.material; if (m.map !== tx) m.map = tx;
}
// a gate's notice getting stamped: the stamp hand drops into the frame, lands, lifts; PAID appears on the landing
const STAMP_LAND = 0.32;
function stampAt(t, s, u) {
  const V = G[s.set];
  const sh = V.stampHand;
  if (V.shep) V.shep.m.visible = V.shepBlob.visible = V.goat.m.visible = V.goatBlob.visible = !s.stamp;   // not in the stamp's close-up
  showNotice(V, s.stamp ? u >= STAMP_LAND : (s.set !== 'mill'));
  sh.m.visible = !!s.stamp;
  if (s.stamp) {
    const drop = u < STAMP_LAND ? 1 - ss(u / STAMP_LAND) : ss(clamp((u - STAMP_LAND - 0.18) / 0.4));
    sh.m.position.set(2.06 + drop * 0.9, 0.98 + drop * 0.62, 0.36);
  }
}
function thistleAt(t, s, u) {
  const V = G.thistle, ON = !!s.straw;
  const tHead = word('v04', 'turnips', 0.4);
  V.straw.show(t >= tHead ? 1 : 0);
  // the head drops from the gate to the snow, bouncing once
  V.head.m.visible = ON && t >= tHead;
  // from where the straw dragon's head is drawn (x 0.46, its base 1.9 m up), so it leaves the stump without a jump
  if (V.head.m.visible) { const d = t - tHead, y = Math.max(0.3, 1.9 - 9.8 * d * d * 0.5 * 1.6); V.head.m.position.set(0.46 + d * 0.8, d < 0.5 ? y : 0.3 + Math.abs(Math.sin((d - 0.5) * 8)) * 0.15 * Math.max(0, 1 - (d - 0.5) * 2), 0.8); V.head.m.rotation.z = -d * 2.5; }
  V.woman.show(t >= tHead ? 1 : 0); V.boy.show(t >= tHead ? 1 : 0);
  // turnips in flight: each thrown on its own beat, arcing from a thrower to the straw dragon
  const throws = [[-1.35, 5.4, s.a + 0.1], [0.35, 5.0, s.a + 0.55], [-1.35, 5.4, s.a + 1.05], [0.35, 5.0, tHead - 0.35]];
  V.turnips.forEach((tp, i) => { const [x0, z0, t0] = throws[i], d = (t - t0) / 0.42; tp.m.visible = ON && d >= 0 && d <= 1; if (!tp.m.visible) return;
    const hit = i === 3;   // the last one hits the head
    tp.m.position.set(lerp(x0 + (x0 < 0 ? 0.8 : -0.5), hit ? 0.46 : -0.6 + (i % 2) * 0.7, d), lerp(2.4, 2.2, d) + Math.sin(Math.PI * d) * 1.2, lerp(z0, 0.7, d)); tp.m.rotation.z = d * 8; });
}

// ------------------------------------------------------------------ one-word captions: bold white, dark outline, low centre
function captions(g, t) {
  t = Math.round(t * 30) / 30;
  let cur = null;
  for (let i = 0; i < WORDS.length; i++) {
    const w = WORDS[i], nx = WORDS[i + 1], cut = SHOTS.find((q) => q.a > w.t1 + 1e-6);
    let end = nx ? Math.min(nx.t0, w.t1 + 0.35) : w.t1 + 0.6;
    if (cut && cut.a < end) end = cut.a;            // a word's hold ends at a cut: it doesn't spill into the next shot
    if ((i === 0 || t >= w.t0 - 0.02) && t < end) cur = w;
  }
  if (!cur || t >= DUR) return;
  let txt = cur.w.replace(/[,.?!;:]+$/, '').replace(/_/g, ' ');
  if (cur === WORDS[0] && norm(txt) === 'a' && WORDS[1]) txt = 'A ' + WORDS[1].w.replace(/[,.?!;:]+$/, '');   // frame 0 reads "A DRAGON"
  if (WORDS[0] && cur === WORDS[1] && norm(WORDS[0].w) === 'a') txt = 'A ' + txt;
  const k = cur === WORDS[0] ? 1 : 1 + 0.1 * (1 - ss(seg(t, cur.t0 - 0.02, cur.t0 + 0.08)));
  g.save(); g.translate(540, 1405); g.scale(k, k);
  g.font = '700 112px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const wdt = g.measureText(txt.toUpperCase()).width; if (wdt > 800) { const sc = 800 / wdt; g.scale(sc, sc); }
  g.lineWidth = 22; g.strokeStyle = 'rgba(14,16,30,0.94)'; g.strokeText(txt.toUpperCase(), 0, 0); g.fillStyle = '#fffaf0'; g.fillText(txt.toUpperCase(), 0, 0);
  g.restore();
}

C.scene({ name: 'film', from: 0, to: 'end', build(root, S) { S.el = root; }, run(t, b, S) { if (!st) build(S.el); frame(t); } });
UI.endcard();
C.start();
// hard cuts, for the motion blur (if a fast move ever needs it): every shot boundary
window.CUTS = [...(window.CUTS || [])];
