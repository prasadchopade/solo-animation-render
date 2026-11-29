// Reel 58, The Plague Gate (Curiosity desk; the 3D-set trial). Flat 2D characters with clean outlines stand in a lit,
// toon-shaded 3D town; the camera cuts or makes a big move every 1-2 s, each shot adding something (HQ's brief, 29 Nov).
// Our own story and cast; from the references we take only the grammar. The clock is the placed voice (film/words.js):
// every shot starts on a word, so the picture follows the narration if a line is re-placed.
// Every frame is a pure function of t (seek(t)): no state carries from one frame to the next.
import { makeStage } from './stage58.js';
import { buildSet } from './sets.js';
import * as CAST from './cast.js';
import { makeShots } from './shots58.js';

const { W, H } = window.C;
C.fonts = ['700 112px Fredoka', '700 60px Fredoka', '800 96px Fraunces', '700 86px Fraunces', '600 50px Fraunces', '700 150px Fraunces', '600 96px Fraunces'];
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

let st, THREE, SET, sun, hemi, fill, skyMat, capG, blobTex, SHOTS, TMPCAM;
const FIG = {}, CARDS = [], FLEAS = [], EXTRAS = [], CARTS = [];
const PROP = {};

// ------------------------------------------------------------------ figures: a body card and a head card in one group
// A body drawing's neck-to-feet (850 px) is 1.1 m; the head card's scale makes the head about a third of a ~1.76 m figure.
const KB = 1.1 / 850, KH = 1.36e-3;
function texOf(c) { if (!c._tex) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; c._tex = t; } return c._tex; }
function cardMat(tex, glow) {
  return new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: glow });
}
// bodies, heads: { name: drawing }. show(pose, face) swaps the cards' drawings (one feeling per face per line)
function figure(bodies, heads, o = {}) {
  const s = o.scale ?? 1, g = new THREE.Group(), glow = o.glow ?? 0.42;
  const BN = Object.keys(bodies), HN = Object.keys(heads);
  const B = Object.fromEntries(BN.map((k) => [k, texOf(bodies[k].c)])), Hd = Object.fromEntries(HN.map((k) => [k, texOf(heads[k].c)]));
  const b0 = bodies[BN[0]], h0 = heads[HN[0]];
  const bw = b0.c.width * KB * s, bh = b0.c.height * KB * s;
  const body = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), cardMat(B[BN[0]], glow));
  body.position.y = bh / 2 - (b0.c.height - 1450) * KB * s;
  body.castShadow = body.receiveShadow = true;
  body.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: B[BN[0]], alphaTest: 0.5 });
  g.add(body);
  const hw = h0.c.width * KH * s, hh = h0.c.height * KH * s;
  const head = new THREE.Mesh(new THREE.PlaneGeometry(hw, hh), cardMat(Hd[HN[0]], glow));
  const neckY = (1450 - (CAST.BODY_DY + 300)) * KB * s;
  head.position.set(0, neckY + hh * (0.5 - (1 - h0.ay)), 0.015);
  head.castShadow = head.receiveShadow = true;
  head.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: Hd[HN[0]], alphaTest: 0.5 });
  g.add(head);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, color: '#000000', transparent: true, opacity: 0.35, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.scale.set(0.9 * s, 0.45 * s, 1); blob.position.y = 0.012; g.add(blob);
  st.scene.add(g);
  const F = { g, body, head, s, turn: o.turn ?? 0.8, headTop: head.position.y + hh * 0.42,
    show(pose, face) {
      const bt = B[pose] || B[BN[0]], ht = Hd[face] || Hd[HN[0]];
      if (body.material.map !== bt) { body.material.map = body.material.emissiveMap = bt; body.customDepthMaterial.map = bt; }
      if (head.material.map !== ht) { head.material.map = head.material.emissiveMap = ht; head.customDepthMaterial.map = ht; }
    },
    at(x, z, pose, face, vis = true) { g.visible = vis; g.position.set(x, 0, z); g.scale.set(1, 1, 1); this.show(pose, face); } };
  CARDS.push(F); return F;
}

// a handcart loaded with grain sacks (3D, so the outlines and shadows treat it as part of the set)
function handcart() {
  const g = new THREE.Group(); st.scene.add(g);
  const T = SET.toon, wood = T('#a8743f'), woodD = T('#7a5230'), rope = T('#d9c08a');
  const bx = (w, h, d, m, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  bx(2.0, 0.12, 1.2, wood, 0, 0.75, 0); bx(2.0, 0.4, 0.08, wood, 0, 0.95, 0.6); bx(2.0, 0.4, 0.08, wood, 0, 0.95, -0.6); bx(0.08, 0.4, 1.2, wood, 1.0, 0.95, 0);
  const wheels = [];
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 20), woodD); w.rotation.x = Math.PI / 2; w.position.set(-0.1, 0.55, s * 0.68); w.castShadow = true; g.add(w); wheels.push(w); }
  for (const s of [-1, 1]) bx(1.6, 0.08, 0.08, wood, -1.7, 0.85, s * 0.45);
  const bales = [];
  for (const [px, pz, sc, ry] of [[-0.55, -0.32, 1.0, 0.3], [0.05, -0.34, 1.05, -0.5], [0.62, -0.3, 0.95, 1.2], [-0.3, 0.3, 1.0, 2.1], [0.35, 0.3, 1.02, -1.4]]) {
    const b = new THREE.Mesh(SACK_GEO, SET.sackMat); b.position.set(px, 0.81, pz); b.scale.setScalar(sc); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; g.add(b); bales.push(b);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 6, 14), rope); tie.rotation.x = Math.PI / 2; tie.position.set(0, 0.69, 0); b.add(tie);
  }
  const C = { g, bales, wheels, put(x, z, ry = 0) { g.position.set(x, 0, z); g.rotation.y = ry; for (const w of wheels) w.rotation.y = 0; } };
  CARTS.push(C); return C;
}
// a grain sack's profile (radius, height in metres), turned on a lathe: its belly, its tied neck, a flap above
const SACK_PROFILE = [[0.001, 0], [0.24, 0.015], [0.33, 0.1], [0.36, 0.27], [0.33, 0.45], [0.24, 0.58], [0.11, 0.66], [0.075, 0.7], [0.11, 0.76], [0.13, 0.8], [0.06, 0.83], [0.001, 0.835]];
let SACK_GEO = null;
const sackR = (h) => { for (let i = 1; i < SACK_PROFILE.length; i++) { const [r0, h0] = SACK_PROFILE[i - 1], [r1, h1] = SACK_PROFILE[i]; if (h <= h1) return r0 + (r1 - r0) * (h - h0) / Math.max(1e-6, h1 - h0); } return 0; };
// a point on a sack's surface (its own frame): at height h, angle a round it, lifted a hair off the weave
const sackPoint = (h, a) => { const r = sackR(h) + 0.006; return new THREE.Vector3(Math.cos(a) * r, h, Math.sin(a) * r); };
// a card held in the world (scrolls, notices drawn on canvases)
function propCard(c, w, glow = 0.5) {
  const tex = texOf(c), h = w * c.height / c.width;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, transparent: false, alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: glow }));
  m.castShadow = true; m.receiveShadow = true; st.scene.add(m); return m;
}
function canvasOf(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }

// ------------------------------------------------------------------ build
function build(root) {
  st = makeStage(root, { bg: 0x9fd3ff, fog: { color: 0xbfe2ff, density: 0.0042 }, fov: 40, exposure: 1.05, bloom: { strength: 0.15, radius: 0.4, threshold: 0.97 } });
  THREE = st.THREE;
  blobTex = (() => { const c = canvasOf(128, 128, (q) => { const r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); }); return new THREE.CanvasTexture(c); })();
  SET = buildSet(st, THREE);
  const sc = st.scene;
  // burlap for every sack (shared)
  const burlap = new THREE.CanvasTexture(canvasOf(256, 256, (q) => {
    q.fillStyle = '#c9a46a'; q.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 6) { q.fillStyle = 'rgba(120,85,40,0.22)'; q.fillRect(i, 0, 2, 256); q.fillRect(0, i, 256, 2); }
    q.fillStyle = 'rgba(255,240,200,0.10)'; for (let i = 3; i < 256; i += 12) q.fillRect(i, 0, 3, 256);
  })); burlap.colorSpace = THREE.SRGBColorSpace; burlap.wrapS = burlap.wrapT = THREE.RepeatWrapping; burlap.repeat.set(3, 2);
  SET.sackMat = SET.toon('#ffffff', { map: burlap });
  SACK_GEO = new THREE.LatheGeometry(SACK_PROFILE.map(([r, h]) => new THREE.Vector2(r, h)), 28);
  SET.campSacks.forEach((m, i) => { m.geometry = SACK_GEO; m.material = SET.sackMat; m.scale.set(1, 0.8, 1); m.rotation.set(0, i * 1.3, 1.35); m.position.y = 0.3; });   // the sacks emptied, lying on the cloth
  hemi = new THREE.HemisphereLight('#bfe3ff', '#b49a6a', 1.6); sc.add(hemi);
  fill = new THREE.DirectionalLight('#ffe2b8', 0.5); fill.position.set(30, 10, 40); sc.add(fill); sc.add(fill.target);
  sun = new THREE.DirectionalLight('#fff1d6', 3.2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 400 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04;
  sc.add(sun); sc.add(sun.target);
  skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: { value: new THREE.Color('#3d8ff0') }, uHor: { value: new THREE.Color('#bfe6ff') } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: 'uniform vec3 uTop, uHor; varying vec3 vD; void main(){ float h = clamp(vD.y, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.6)), 1.0); }' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; sc.add(sky); st.sky = sky;

  // the cast (our own designs: cast.js)
  const K = CAST;
  FIG.guard = figure({ stand: K.guardBody('stand'), standlow: K.guardBody('standlow'), back: K.guardBody('back'), point: K.guardBody('point'), bar: K.guardBody('bar'), hammer: K.guardBody('hammer') },
    { wary: K.guardHead('wary'), stern: K.guardHead('stern'), shock: K.guardHead('shock'), resolve: K.guardHead('resolve'), back: K.guardHead('back') }, { scale: 1.02 });
  FIG.pilgrim = figure({ stand: K.pilgrimBody('stand'), hatup: K.pilgrimBody('hatup') }, { fever: K.pilgrimHead('fever'), calm: K.pilgrimHead('calm'), hatoff: K.pilgrimHead('hatoff') }, { scale: 0.97 });
  FIG.soldier = figure({ stand: K.soldierBody('stand'), sit: K.soldierBody('sit') }, { weary: K.soldierHead('weary'), calm: K.soldierHead('calm'), sigh: K.soldierHead('sigh') }, { scale: 1.04 });
  FIG.beggar = figure({ cough: K.beggarBody('cough'), walk: K.beggarBody('walk'), sit: K.beggarBody('sit'), rag: K.beggarBody('rag') },
    { cough: K.beggarHead('cough'), sad: K.beggarHead('sad'), snug: K.beggarHead('snug'), sneeze: K.beggarHead('sneeze') }, { scale: 0.95 });
  FIG.merchant = figure({ stand: K.merchantBody('stand'), scratch: K.merchantBody('scratch'), scratch2: K.merchantBody('scratch2'), mop: K.merchantBody('mop') },
    { jolly: K.merchantHead('jolly'), smug: K.merchantHead('smug'), oops: K.merchantHead('oops'), mop: K.merchantHead('mop'), sweaty: K.merchantHead('sweaty') }, { scale: 0.98 });
  FIG.mother = figure({ cry: K.motherBody('cry'), sleep: K.motherBody('sleep'), crust: K.motherBody('crust') }, { worried: K.motherHead('worried'), calm: K.motherHead('calm') }, { scale: 0.95 });
  for (const kind of ['farmer', 'monk', 'basket', 'boy', 'farmer', 'basket', 'monk', 'boy']) EXTRAS.push(figure({ s: K.extraBody(kind) }, { h: K.extraHead(kind) }, { scale: 0.9 + 0.08 * (EXTRAS.length % 3) }));
  // the carts: the merchant's, and six more for the queue
  PROP.cart = handcart();
  for (let i = 0; i < 6; i++) handcart();
  // fleas: dark cards about 2.5 cm (ten times life size, so they read in their close-ups)
  const fl = CAST.flea(), ft = texOf(fl.c);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.03), cardMat(ft, 0.5)); m.castShadow = true; sc.add(m); FLEAS.push(m); }
  // the decree, as a scroll: our English summary of the 1377 decree (research.md), the city's two names, a drawing of
  // the walled city by the sea and its island, people waiting on it
  PROP.scroll = propCard(CAST.scroll('DUBROVNIK, 1377', [['then called Ragusa', 44, 'red'], ['', 20, ''], ['Whoever comes from a place', 58, 'scribble'], ['of plague shall wait', 58, 'scribble'], ['ONE MONTH', 76, 'scribble'], ['outside the city', 58, 'scribble'], ['before coming in.', 58, 'scribble']], { map: true, scale: 2 }).c, 1.3, 0.55);
  const sb = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), SET.toon('#6a4426')); sb.position.set(500, 1.5, 499.97); sb.receiveShadow = true; sc.add(sb); PROP.scrollBoard = sb;
  // the notices on the gate tower: the month (its words painted), and a blank one whose words the overlay draws (so
  // they can turn from English into Italian into the word itself)
  const notice = (lines) => canvasOf(1024, 700, (q, w, h) => {
    q.fillStyle = '#ead7a8'; q.fillRect(0, 0, w, h); q.strokeStyle = '#6a4226'; q.lineWidth = 26; q.strokeRect(13, 13, w - 26, h - 26);
    for (let k = 0; k < 5; k++) { q.fillStyle = 'rgba(120,80,40,0.08)'; q.fillRect(40, 80 + k * 120, w - 80, 4); }
    q.fillStyle = '#2a1d16'; q.textAlign = 'center'; q.textBaseline = 'alphabetic';
    for (const [txt, size, y, col] of lines) { q.fillStyle = col || '#2a1d16'; q.font = `800 ${size}px Fraunces`; q.fillText(txt, w / 2, y); }
    for (const [x, y] of [[60, 60], [w - 60, 60], [60, h - 60], [w - 60, h - 60]]) { q.fillStyle = '#4a4440'; q.beginPath(); q.arc(x, y, 14, 0, Math.PI * 2); q.fill(); }
  });
  PROP.noticeMonth = propCard(notice([['ANYONE FROM', 92, 190], ['A PLAGUE PLACE', 92, 300], ['WAITS ONE MONTH', 92, 450, '#9a2a2a'], ['OUTSIDE THE WALLS', 80, 580]]), 1.6, 0.55);
  PROP.noticeBlank = propCard(notice([]), 1.6, 0.55);
  // the board at the end: DAY 1 of 40, on a post
  const boardC = canvasOf(640, 400, (q) => { q.fillStyle = '#e6cf9a'; q.fillRect(0, 0, 640, 400); q.strokeStyle = '#6a4226'; q.lineWidth = 22; q.strokeRect(11, 11, 618, 378);
    q.fillStyle = '#2a1d16'; q.textAlign = 'center'; q.font = '700 150px Fraunces'; q.fillText('DAY 1', 320, 190); q.font = '600 96px Fraunces'; q.fillText('of 40', 320, 320); });
  const board = new THREE.Group(); sc.add(board); PROP.board = board;
  const bm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.94, 0.08), SET.toon('#ffffff', { map: texOf(boardC) })); bm.position.y = 2.0; bm.castShadow = true; board.add(bm);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 0.14), SET.toon('#7a5230')); post.position.y = 1.0; post.castShadow = true; board.add(post);
  // the guard's spear for "stopped picking": a 3D spear that swings down across the arch
  const spear = new THREE.Group(); sc.add(spear); PROP.spear = spear;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 10), SET.toon('#9a6a3c')); shaft.position.y = 1.3; spear.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.36, 4), SET.toon('#c7d0d8')); tip.position.y = 3.05; spear.add(tip);
  spear.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  capG = C.canvas(root);
}

// ------------------------------------------------------------------ where the five stand, and the light presets
const P5 = { pilgrim: [1.6, 6.5], soldier: [0.8, 7.6], beggar: [0, 6.5], merchant: [-0.8, 7.6], mother: [-1.6, 6.5] };
const ORDER5 = ['pilgrim', 'soldier', 'beggar', 'merchant', 'mother'];
const LIGHT = {
  day: { top: '#3d8ff0', hor: '#bfe6ff', fog: '#bfe2ff', dens: 0.0042, hs: '#bfe3ff', hg: '#b49a6a', hi: 1.6, sc: '#fff1d6', si: 3.2, dir: [-0.55, 0.85, 0.75], exp: 1.05, fill: 0.5, panes: 0, cloud: '#ffffff' },
  dusk: { top: '#3a3f8c', hor: '#ff9d62', fog: '#d9907a', dens: 0.0055, hs: '#8f86c8', hg: '#6a4a3a', hi: 1.0, sc: '#ff9a4a', si: 2.6, dir: [-0.9, 0.2, 0.3], exp: 1.12, fill: 0.2, panes: 1.4, cloud: '#ffc7a8' },
  dawn: { top: '#6a90da', hor: '#ffc6a0', fog: '#f2cbb2', dens: 0.0048, hs: '#c9d8f2', hg: '#a8806a', hi: 1.35, sc: '#ffc28c', si: 2.7, dir: [0.85, 0.22, 0.55], exp: 1.08, fill: 0.3, panes: 0.3, cloud: '#ffe2d0' },
  warm: { top: '#4b8fe6', hor: '#ffe0b0', fog: '#f0dcc0', dens: 0.0042, hs: '#d8e4f2', hg: '#b8946a', hi: 1.55, sc: '#ffe6c4', si: 3.0, dir: [-0.4, 0.8, 0.6], exp: 1.06, fill: 0.5, panes: 0, cloud: '#ffffff' },
};

// ------------------------------------------------------------------ the shots, each keyed to its word
const V = (x, y, z) => [x, y, z];
const K = (pos, tgt, fov, focus = 0, ap = 0) => ({ pos, tgt, fov, focus, ap });
function shotList() {
  const w = word;
  const L = [];
  const add = (name, t0, A, B, o = {}) => L.push({ name, t0, A, B: B || A, ...o });
  // n01: you, the gate, the city, the five
  add('frame0', 0, K(V(0.55, 2.13, -0.9), V(-0.2, 1.3, 7.2), 63), K(V(0.51, 2.11, -0.45), V(-0.2, 1.3, 7.2), 63), { ease: 'out' });   // all five whole, the helmet under their faces
  add('gate', w('n01', 'into') - 0.08, K(V(7.5, 6.0, 30), V(0.81, -0.05, -4.45), 46), K(V(6.2, 8.4, 27), V(0.65, 0.8, -4.38), 46), { enter: 'whip', whipDir: -1 });   // the queue whole, above the captions, left of the words
  add('five', w('n01', 'and') - 0.02, K(V(3.0, 1.5, 0.9), V(0.15, 1.25, 6.96), 60), K(V(2.85, 1.49, 1.25), V(0.15, 1.25, 6.96), 60));   // all five faces and numbers inside the lines
  // n02: the five, one each, the background soft
  add('pilgrim', w('n02', "there's") - 0.12, K(V(1.45, 1.42, 3.75), V(1.68, 1.32, 6.5), 40, 2.75, 4), K(V(1.47, 1.42, 3.93), V(1.68, 1.32, 6.5), 40, 2.57, 4));   // the soldier behind him wholly out of the frame
  add('soldier', w('n02', 'a', 1) - 0.07, K(V(0.9677, 1.4718, 5.309), V(0.8, 1.36, 7.6), 40, 2.3, 4), K(V(0.9168, 1.4768, 5.5559), V(0.8, 1.36, 7.6), 40, 2.05, 4));   // his mouth above the captions
  add('beggar', w('n02', 'a', 2) - 0.07, K(V(-0.2198, 1.3149, 4.4121), V(0, 1.26, 6.5), 40, 2.1, 4), K(V(-0.1733, 1.3178, 4.7092), V(0, 1.26, 6.5), 40, 1.8, 4));   // his coughing mouth above the captions
  add('merchant', w('n02', 'a', 4) - 0.09, K(V(-0.35, 1.3, 5.1), V(-1.2, 1.1, 8.0), 46, 2.6, 3), K(V(-0.45, 1.27, 5.5), V(-1.2, 1.1, 8.0), 46, 2.2, 3));
  add('itch', w('n02', 'sweat') + 0.05, K(V(-0.45, 1.27, 5.5), V(-1.2, 1.1, 8.0), 46, 2.2, 3), K(V(-0.387, 0.486, 6.267), V(-0.63, 0.22, 7.6), 44, 1.33, 3), { ease: 'out' });   // half a second: he stoops to scratch his ankle (the clue; the same picture comes back as the proof)
  add('mother', w('n02', 'and') - 0.08, K(V(-1.3286, 1.1836, 3.922), V(-1.6, 0.98, 6.5), 40, 2.6, 4), K(V(-1.365, 1.215, 4.072), V(-1.6, 0.98, 6.5), 40, 2.45, 4));   // her face and the baby's inside the lines, above the captions
  // n03 and the pick: the last sand, then the five faces in a row, held
  add('sand', w('n03', 'who') - 0.25, K(V(2.78, 1.27, 1.72), V(2.55, 1.14, 2.35), 34, 0.66, 5), K(V(2.76, 1.26, 1.78), V(2.55, 1.14, 2.35), 34, 0.6, 5));
  add('pick', w('n03', 'turn') - 0.15, K(V(-0.2, 1.5, 1.0), V(-0.2, 1.42, 7.0), 52), K(V(-0.2, 1.49, 1.35), V(-0.2, 1.42, 7.0), 52), { ease: 'out', settle: w('n03', 'away') });
  // n04: four turns red; the clearances, one each
  add('four', w('n04', 'unless') - 0.1, K(V(-0.2, 1.49, 1.35), V(-0.2, 1.42, 7.0), 52), K(V(-0.35, 1.49, 2.2), V(-0.35, 1.42, 7.0), 50), { ease: 'inout' });
  add('sneeze', w('n04', 'you', 1) - 0.02, K(V(1.545, 1.339, 14.837), V(1.8, 1.25, 17), 40, 2.22, 4), K(V(1.608, 1.34, 15.082), V(1.8, 1.25, 17), 40, 1.97, 4));   // his hood under the top line
  add('hatoff', w('n04', 'away') - 0.02, K(V(1.4, 1.42, 3.45), V(1.6, 1.32, 6.5), 48, 3.05, 4), K(V(1.42, 1.42, 3.65), V(1.6, 1.32, 6.5), 48, 2.85, 4));
  add('rest', w('n04', 'with') - 0.02, K(V(2.49, 1.3, 5.02), V(2.8, 1.22, 7.6), 46, 2.6, 4), K(V(2.52, 1.3, 5.26), V(2.8, 1.22, 7.6), 46, 2.36, 4));   // sitting on the milestone, helmet to seat
  add('crust', w('n04', 'plague') + 0.19, K(V(-1.4968, 0.975, 3.9045), V(-1.66, 0.975, 6.5), 40, 2.6, 4), K(V(-1.518, 0.975, 4.0548), V(-1.66, 0.975, 6.5), 40, 2.45, 4));   // the baby's face above the captions
  // n05: the proof, the cart, the fleas
  add('scratch', w('n05', 'it') - 0.1, K(V(-0.45, 1.27, 5.5), V(-1.2, 1.1, 8.0), 46, 2.2, 3), K(V(-0.387, 0.486, 6.267), V(-0.63, 0.22, 7.6), 44, 1.33, 3), { ease: 'out' });   // his hand at his ankle, in the middle, above the captions; the cart behind; his head out of the frame
  add('sack', w('n05', 'fleas') - 0.2, K(V(-2.05, 2.12, 8.45), V(-2.4, 1.78, 9.25), 34, 0.95, 7), K(V(-2.22, 1.98, 8.8), V(-2.4, 1.8, 9.25), 34, 0.55, 7), { enter: 'whip', whipDir: 1 });
  add('flea', w('n05', 'sacks') + 0.12, K(V(-2.36, 1.99, 9.0), V(-2.4, 1.9, 9.13), 30, 0.16, 12), K(V(-2.37, 1.975, 9.03), V(-2.4, 1.9, 9.13), 30, 0.13, 12), { enter: 'push' });
  add('shock', wordEnd('n05', 'grain') + 0.02, K(V(0.24, 1.35, 4.85), V(0.09, 1.28, 2.4), 36), K(V(0.24, 1.35, 4.7), V(0.09, 1.28, 2.4), 36));
  // n06: let him in; the town at dusk, the bells
  add('cartin', w('n06', 'let') + 0.1, K(V(0.7, 1.05, -2.6), V(-0.3, 1.2, 3.0), 52), K(V(0.62, 1.02, -2.2), V(-0.3, 1.2, 3.0), 52));
  add('bells', w('n06', 'and') + 0.02, K(V(16, 70, 6), V(2, 0, -24), 46), K(V(12, 61, -1), V(2, 0, -26), 46), { light: 'dusk' });
  // n07: the rewind; every cart, every day
  add('rewind', w('n07', 'even') - 0.06, K(V(12, 61, -1), V(2, 0, -26), 46), K(V(2.0, 12.5, -1.5), V(0, 0.8, 26), 44), { ease: 'in', rewind: true });
  add('queue', w('n07', 'you', 1) - 0.15, K(V(2.0, 12.5, -1.5), V(0, 0.8, 26), 44), K(V(1.4, 11.5, 2.5), V(0, 0.8, 32), 44));
  // n08: one flea, too small to see; five hundred years
  add('hunt', w('n08', 'and') - 0.12, K(V(0.78, 1.98, 16.75), V(0.45, 1.62, 17.75), 30, 0.95, 9), K(V(0.15, 1.95, 16.85), V(-0.1, 1.62, 17.78), 30, 0.62, 9));
  add('years', w('n08', 'for') - 0.05, K(V(9, 15, 19), V(0, -0.8, 1), 48), K(V(8.2, 14.4, 18), V(0, -0.8, 1), 48), { timelapse: true });   // the five above the captions
  // n09: the decree; stopped picking; the notice; the goods; the month
  add('scroll', w('n09', 'so') - 0.1, K(V(500.06, 1.56, 503.0), V(500.06, 1.5, 500), 44), K(V(500.06, 1.54, 502.75), V(500.06, 1.48, 500), 44), { light: 'warm', scroll: true });
  add('drawing', w('n09', 'the') - 0.04, K(V(499.85, 0.955, 501.0), V(499.85, 0.95, 500), 40), K(V(499.85, 0.952, 500.9), V(499.85, 0.95, 500), 40), { light: 'warm', scroll: true });   // no words in the frame
  add('stopped', w('n09', 'stopped') - 0.06, K(V(-0.2, 1.49, 1.35), V(-0.2, 1.42, 7.0), 52), null);
  add('month', w('n09', 'anyone') - 0.08, K(V(-4.66, 2.32, 9.0), V(-4.72, 2.3, 3.5), 40), K(V(-4.68, 2.31, 8.75), V(-4.72, 2.3, 3.5), 40));
  add('goods', w('n09', 'and', 0) - 0.08, K(V(1.1, 2.0, 12.0), V(-2.3, 0.2, 9.0), 46), K(V(0.95, 1.95, 11.85), V(-2.3, 0.2, 9.0), 46));   // the grain and the sacks laid out on the cloth, their tent behind; the five out of the frame
  add('camp', w('n09', 'waited') - 0.06, K(V(2.7, 3.5, 16.4), V(0.31, 1.5, 7.2), 54), K(V(2.45, 3.35, 15.8), V(0.31, 1.5, 7.2), 54));
  // n10: forty days; quaranta giorni; quarantine; the last picture
  add('forty', w('n10', 'later') - 0.1, K(V(-3.05, 2.2, 10.2), V(-4.07, 1.6, 3.5), 46), K(V(-3.25, 2.2, 9.7), V(-4.12, 1.6, 3.5), 46));   // the notice and the guard, above the captions; the camp out of the frame
  add('italian', w('n10', 'in') - 0.06, K(V(-4.72, 2.3, 9.0), V(-4.72, 2.3, 3.5), 40), K(V(-4.72, 2.3, 8.8), V(-4.72, 2.3, 3.5), 40));
  add('word', w('n10', 'and') - 0.05, K(V(-4.72, 2.28, 8.9), V(-4.72, 2.28, 3.5), 40), K(V(-4.72, 2.28, 8.55), V(-4.72, 2.28, 3.5), 40), { ease: 'out', settle: w('n10', 'quarantine') });
  add('last', wordEnd('n10', 'quarantine') + 0.03, K(V(0.55, 2.13, -0.9), V(-0.2, 1.3, 7.2), 63), K(V(0.53, 2.12, -0.7), V(-0.2, 1.3, 7.2), 63), { light: 'dawn', ease: 'out' });
  return L;
}

// ------------------------------------------------------------------ the world at time t, for the shot that's on
const sandK = (t) => 1 - ss(seg(t, word('n01', 'and') + 0.15, word('n03', 'away') + 0.35));     // the guard turns it as the five come in; it runs out on the pick
function placeWorld(t, s) {
  const N = s.name;
  for (const F of CARDS) F.g.visible = false;
  for (const m of FLEAS) m.visible = false;
  for (const C of CARTS) C.g.visible = false;
  for (const k of ['scroll', 'scrollBoard', 'noticeMonth', 'noticeBlank', 'board', 'spear']) PROP[k].visible = false;
  PROP.cart.g.visible = false;                                               // the merchant's cart: only where a shot places it (cartHome, the cart in, the rewind)
  SET.camp.visible = false;
  SET.sandglass.visible = true; SET.setSand(sandK(t));
  const five = (o = {}) => { for (const k of ORDER5) { const [x, z] = P5[k]; FIG[k].at(x, z, o[k]?.[0], o[k]?.[1]); } };
  const gateDay = { pilgrim: ['stand', 'fever'], soldier: ['stand', 'weary'], beggar: ['cough', 'cough'], merchant: ['stand', 'sweaty'], mother: ['cry', 'worried'] };
  const cartHome = () => { PROP.cart.g.visible = true; PROP.cart.put(-2.4, 9.3, 0.25); };
  if (['frame0', 'gate', 'five', 'pilgrim', 'soldier', 'beggar', 'merchant', 'itch', 'mother', 'sand', 'pick', 'four', 'stopped', 'scratch', 'sack', 'flea'].includes(N)) {
    five(gateDay); cartHome();
    // the merchant: dripping with sweat, mopping his brow; then half a second stooped at his ankle (the clue)
    const sc0 = word('n02', 'sweat') + 0.05, sc1 = sc0 + 0.5;
    if (N === 'merchant') FIG.merchant.show(t < sc0 ? 'mop' : t < sc1 ? 'scratch' : 'stand', t < sc0 ? 'mop' : 'smug');
    if (N === 'scratch' || N === 'itch') FIG.merchant.show(Math.floor(t * 7.5) % 2 ? 'scratch2' : 'scratch', 'smug');   // scratching: the hand moves every four frames
    if (N === 'pick' || N === 'four' || N === 'stopped') {                   // the pick is framed on the faces, in one row, the cart out of shot
      PROP.cart.put(-3.6, 10.6, 0.25);
      ORDER5.forEach((k, i) => { const F = FIG[k]; F.g.position.set(1.0 - i * 0.5, 0, i % 2 ? 7.0 : 6.75); });
    }
    if (N === 'frame0' || N === 'five') FIG.guard.at(0.98, 1.3, 'back', 'back');
    if (N === 'pilgrim') FIG.soldier.g.position.x -= 0.3;                    // cheated out of the pilgrim's close-up (he showed as a sliver at the edge)
    if (N === 'five') for (const k of ORDER5) FIG[k].g.position.z += 0.9;   // "these five": the queue a step further off, so all five and their numbers fit
    if (N === 'five') FIG.merchant.g.position.x -= 0.28;                    // ... and the merchant a step aside: the beggar hid half his face
    if (N === 'gate') FIG.guard.at(0, 2.4, 'stand', 'wary');
    if (N === 'stopped') { PROP.spear.visible = true; const k = ss(seg(t, word('n09', 'picking') + 0.15, word('n09', 'picking') + 0.6)); PROP.spear.position.set(1.15, 1.22, 2.6); PROP.spear.rotation.set(0, 0, k * Math.PI / 2 * 0.98); }
    if (N === 'sack' || N === 'flea') fleasOnSack(t, PROP.cart.bales[3], N === 'flea', false, s.B.pos);   // the sack the shot frames
  } else if (N === 'sneeze') {
    FIG.beggar.at(1.8, 17, 'rag', 'sneeze');
  } else if (N === 'hatoff') {
    FIG.pilgrim.at(1.6, 6.5, 'hatup', 'hatoff');
  } else if (N === 'rest') {
    FIG.soldier.at(2.8, 7.6, 'sit', 'sigh');
  } else if (N === 'crust') {
    FIG.mother.at(-1.6, 6.5, 'crust', 'calm');
  } else if (N === 'shock') {
    FIG.guard.at(0, 2.4, 'standlow', 'shock');
  } else if (N === 'cartin' || N === 'rewind') {
    // the merchant pulls his cart in through the arch (in the rewind it rolls back out)
    const u = N === 'cartin' ? seg(t, s.t0, s.t1) : 1 - ss(seg(t, s.t0 + 0.3, s.t1));
    const z = lerp(5.2, 1.6, u);
    FIG.merchant.at(-0.3, z - 1.5, 'stand', 'jolly'); PROP.cart.g.visible = true; PROP.cart.put(-0.15, z + 0.6, -Math.PI / 2);
    FIG.guard.at(1.6, 1.2, 'stand', 'wary');
  } else if (N === 'queue' || N === 'hunt' || N === 'years') {
    five(gateDay); cartHome();
    const line = [[0.5, 12.5], [-0.5, 17.8], [0.6, 24], [-0.6, 30.5], [0.5, 37], [-0.5, 44]];
    CARTS.slice(1).forEach((C, i) => { C.g.visible = true; C.put(line[i][0], line[i][1], -Math.PI / 2 + (i % 2 ? 0.08 : -0.08)); });
    EXTRAS.forEach((F, i) => { F.at(i % 2 ? -1.3 : 1.3, 11 + i * 5.2 + (i % 3) * 0.6, 's', 'h'); });
    if (N === 'hunt') fleasOnSack(t, CARTS[2].bales[4], false, true, s.B.pos);
  } else if (N === 'month') {
    PROP.noticeMonth.visible = true; PROP.noticeMonth.position.set(-4.8, 2.3, 3.47); PROP.noticeMonth.rotation.set(0, 0, 0);
    const k = seg(t, s.t0, s.t0 + 0.12); PROP.noticeMonth.position.z = 3.47 + 0.25 * (1 - ss(k));   // slapped onto the wall (eased over a few frames)
  } else if (N === 'goods' || N === 'camp') {
    SET.camp.visible = true;
    campFive(N === 'camp' ? t : null);
  } else if (N === 'forty' || N === 'italian' || N === 'word') {
    PROP.noticeMonth.visible = true; PROP.noticeMonth.position.set(-4.8, 2.3, 3.47);
    const k = seg(t, word('n10', 'forty') - 0.12, word('n10', 'forty')); PROP.noticeBlank.position.set(-4.8, 2.3, 3.5 + 0.3 * (1 - ss(k))); PROP.noticeBlank.visible = t >= word('n10', 'forty') - 0.12;
    if (N === 'forty') { FIG.guard.at(-3.6, 4.15, 'hammer', 'stern'); SET.camp.visible = true; campFive(null); }
  } else if (N === 'last') {
    SET.camp.visible = true; campFive(null, true);
    FIG.guard.at(0.98, 1.3, 'back', 'back');
    PROP.board.visible = true; PROP.board.position.set(0.53, 0, 6.0); PROP.board.rotation.y = -0.1;          // on a tall post above the five, in the sky's empty space
    PROP.board.children[0].position.y = 2.75; PROP.board.children[1].scale.y = 1.14; PROP.board.children[1].position.set(0, 1.14, -0.08);   // the post stops under the board, behind it
  }
  if (N === 'scroll' || N === 'drawing') {
    PROP.scroll.visible = true; PROP.scrollBoard.visible = true; const u = Math.max(0.02, ss(seg(t, word('n09', 'so') - 0.35, word('n09', 'so') + 0.25)));
    PROP.scroll.position.set(500, 2.39 - 0.89 * u, 500.02); PROP.scroll.scale.set(1, u, 1);
    const mp = PROP.scroll.material.map; mp.repeat.set(1, u); mp.offset.set(0, 1 - u);
  }
}
// the five camped outside the walls: the beggar and the soldier sitting, the others standing by the fire
function campFive(tTally, dawn = false) {
  FIG.pilgrim.at(1.7, 6.7, 'stand', 'calm');
  FIG.soldier.at(1.0, 7.9, 'sit', 'calm');
  FIG.beggar.at(0.1, 6.9, 'sit', 'snug');
  FIG.merchant.at(-0.9, 7.8, 'stand', 'smug');
  FIG.mother.at(-1.7, 6.7, 'sleep', 'calm');
  SET.camp.position.set(0.35, 0, 8.6);
  // the tally stands behind the five, raised above their heads (inside x 950 in the camp wide); not in the last picture
  SET.tallyBoard.position.set(-0.05, 2.35, -3.1); SET.tallyStake.position.set(-0.05, 1.18, -3.16); SET.tallyStake.scale.y = 1.57;
  SET.tallyBoard.visible = SET.tallyStake.visible = !dawn;
  // the tally on its post: a stroke for every day of the month passing
  const days = tTally == null ? (dawn ? 0 : 30) : Math.floor(30 * ss(seg(tTally, word('n09', 'waited'), word('n09', 'walls') + 0.4)));
  if (SET._tally !== days) { SET._tally = days; drawTally(days); }
}
function drawTally(n) {
  const q = SET.tallyC.getContext('2d'); q.fillStyle = '#d8bf8a'; q.fillRect(0, 0, 512, 320); q.strokeStyle = '#6a4226'; q.lineWidth = 16; q.strokeRect(8, 8, 496, 304);
  q.strokeStyle = '#2a1d16'; q.lineWidth = 9; q.lineCap = 'round';
  for (let i = 0; i < n; i++) { const grp = Math.floor(i / 5), k = i % 5, gx = 50 + (grp % 3) * 150, gy = 60 + Math.floor(grp / 3) * 130;
    q.beginPath(); if (k < 4) { q.moveTo(gx + k * 26, gy); q.lineTo(gx + k * 26, gy + 90); } else { q.moveTo(gx - 12, gy + 80); q.lineTo(gx + 96, gy + 10); } q.stroke(); }
  SET.tallyTex.needsUpdate = true;
}
// fleas on a sack's weave: crawling a little (a pure function of t), one hopping; or one alone, still (the hunt).
// They sit on the side of the sack that faces `view` (the shot's settled camera, fixed for the shot); pose() turns each
// card to the camera once it is placed. Nothing here reads the camera or the cart as the last frame left them.
function fleasOnSack(t, sack, close, alone, view) {
  sack.updateWorldMatrix(true, false);
  const camL = sack.worldToLocal(new THREE.Vector3(...view)), aCam = Math.atan2(camL.z, camL.x);
  // on the flap, the part of the sack the sack shot sees from above, above the captions (on the belly they were out of frame)
  const pts = alone ? [[0.5, 0.35]] : [[0.8, 0.0], [0.78, 0.35], [0.79, -0.3], [0.815, 0.25], [0.77, -0.5], [0.805, -0.15]];
  pts.forEach(([h, da], i) => {
    const m = FLEAS[i]; m.visible = true;
    const ph = t * (1.3 + i * 0.37) + i * 1.7, crawl = alone ? 0 : 0.06;
    const hh = Math.min(0.82, h + crawl * 0.5 * Math.sin(ph)), aa = aCam + da + crawl * Math.cos(ph * 0.8);
    // standing on the weave: lifted along the surface's normal by most of half the card, so its legs don't sink in
    const dr = (sackR(hh + 0.005) - sackR(hh - 0.005)) / 0.01, n = new THREE.Vector3(Math.cos(aa), -dr, Math.sin(aa)).normalize();
    const v = sackPoint(hh, aa).addScaledVector(n, 0.011).applyMatrix4(sack.matrixWorld);
    const hop = !alone && i === 1 ? Math.max(0, Math.sin(((t * 1.6) % 1) * Math.PI)) * 0.05 : 0;
    m.position.set(v.x, v.y + hop, v.z);
  });
}

// ------------------------------------------------------------------ the light for this shot (the rewind and the time-lapse move it)
const cTmp = [];
function setLight(t, s, cam) {
  const sc = st.scene, camera = st.camera;
  if (!cTmp.length) for (let i = 0; i < 2; i++) cTmp.push(new THREE.Color());
  const mixC = (target, a, b, k) => target.copy(cTmp[0].set(a)).lerp(cTmp[1].set(b), k);
  let A = LIGHT[s.light || 'day'], B = A, k = 0;
  if (s.rewind) { A = LIGHT.dusk; B = LIGHT.day; k = ss(seg(t, s.t0, s.t1 - 0.1)); }
  mixC(sc.fog.color, A.fog, B.fog, k); sc.fog.density = lerp(A.dens, B.dens, k) / (1 + Math.max(0, camera.position.y - 6) / 14); sc.background.copy(sc.fog.color);
  mixC(skyMat.uniforms.uTop.value, A.top, B.top, k); mixC(skyMat.uniforms.uHor.value, A.hor, B.hor, k);
  mixC(hemi.color, A.hs, B.hs, k); mixC(hemi.groundColor, A.hg, B.hg, k); hemi.intensity = lerp(A.hi, B.hi, k);
  mixC(sun.color, A.sc, B.sc, k); sun.intensity = lerp(A.si, B.si, k); fill.intensity = lerp(A.fill, B.fill, k); st.renderer.toneMappingExposure = lerp(A.exp, B.exp, k);
  for (const m of SET.panes) m.emissiveIntensity = lerp(A.panes, B.panes, k);
  for (const c of SET.clouds) { mixC(c.material.color, A.cloud, B.cloud, k); }
  let L = new THREE.Vector3(...A.dir).normalize().lerp(new THREE.Vector3(...B.dir).normalize(), k).normalize();
  if (s.timelapse) {                                                         // five hundred years: the sun sweeps round, the shadows swing
    const u = seg(t, s.t0, s.t1), a = -1.2 + u * Math.PI * 1.2;
    L = new THREE.Vector3(Math.cos(a), 0.55 + 0.2 * Math.sin(u * Math.PI * 2.4), Math.sin(a)).normalize();
  }
  const centre = new THREE.Vector3().copy(cam.tgt).setY(0);
  if (centre.distanceTo(cam.pos) > 60) centre.copy(cam.pos).setY(0).lerp(new THREE.Vector3().copy(cam.tgt).setY(0), 0.5);
  sun.target.position.copy(centre); sun.position.copy(centre).addScaledVector(L, 120); sun.target.updateMatrixWorld();
  if (s.timelapse) { sun.intensity *= 0.7; hemi.intensity *= 1.2; }         // the sweeping shadows lighter, so they swing rather than flicker
  SET.campLight.intensity = SET.camp.visible ? (s.light === 'dawn' ? 2.2 : 1.0) : 0;
}
function placeClouds(t, s) {
  const base = [[-60, 70, 230], [70, 85, 260], [10, 110, 300], [-130, 60, 160], [150, 75, 200], [-20, 95, -260], [90, 80, -220]];
  const race = s.timelapse ? seg(t, s.t0, s.t1) * 160 : 0;
  SET.clouds.forEach((c, i) => { c.position.set(base[i][0] + t * 0.8 + race * (1 + (i % 3) * 0.3), base[i][1], base[i][2]); c.lookAt(0, base[i][1] * 0.6, 0); });
}

// ------------------------------------------------------------------ overlays: the numbers over the five, the notice's words, captions
function headScreen(F) {
  F.g.updateMatrixWorld();
  const v = new THREE.Vector3(0, F.headTop, 0).applyMatrix4(F.g.matrixWorld).project(st.camera);
  return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z];
}
function tokens(g, t, s) {
  const N = s.name;
  if (!['frame0', 'five', 'pick', 'four', 'stopped'].includes(N)) return;
  const red4 = t >= word('n04', 'four') - 0.03;
  const fall0 = word('n09', 'picking') + 0.05;
  const pos = ORDER5.map((k) => headScreen(FIG[k]));
  for (let pass = 0; pass < 4; pass++) for (let i = 1; i < 5; i++) {      // the numbers left to right, at least 104 px apart
    const gap = pos[i][0] - pos[i - 1][0];
    if (gap < 104) { const d = (104 - gap) / 2; pos[i - 1][0] -= d; pos[i][0] += d; }
  }
  ORDER5.forEach((k, i) => {
    const [x, y0, z] = pos[i]; if (z > 1) return;
    let y = y0 - 58, a = 1 - ss(seg(Math.max(60 - x, x - 1000), 0, 50)), rot = 0;   // a number whose traveller leaves the frame fades with them
    const pop = N === 'five' ? ss(seg(t, s.t0 + 0.25 + i * 0.07, s.t0 + 0.45 + i * 0.07)) : 1;      // they pop on in turn as "these five" lands
    if (N === 'stopped') { const u = seg(t, fall0 + i * 0.05, fall0 + 0.5 + i * 0.05); y += 900 * u * u; a = 1 - ss(seg(u, 0.5, 1)); rot = (i - 2) * 0.6 * u; }
    if (a <= 0.01 || pop <= 0.01) return;
    g.save(); g.globalAlpha = Math.max(0, a); g.translate(clamp(x, 60, 940), clamp(y, 300, 1500)); g.rotate(rot); g.scale(pop, pop);
    const red = red4 && i === 3;
    g.fillStyle = red ? '#d8443a' : '#f3e3bd'; g.strokeStyle = '#2a2130'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 46, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = red ? '#fff6ea' : '#2a2130'; g.font = '700 60px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), 0, 4);
    g.restore();
  });
}
// the blank notice's words, on the overlay so they can change language: FORTY DAYS -> QUARANTA GIORNI -> QUARANTINE
function noticeWords(g, t, s) {
  if (!['forty', 'italian', 'word'].includes(s.name) || !PROP.noticeBlank.visible) return;
  const m = PROP.noticeBlank; m.updateMatrixWorld();
  const hw = 0.8, hh = 0.8 * 700 / 1024;
  const c = [[-hw, hh], [hw, hh], [-hw, -hh]].map(([x, y]) => { const v = new THREE.Vector3(x, y, 0.005).applyMatrix4(m.matrixWorld).project(st.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; });
  const cx = (c[0][0] + c[1][0]) / 2, top = c[0][1], bot = c[2][1], wpx = c[1][0] - c[0][0], cy = (top + bot) / 2;
  const tIt = word('n10', 'quaranta') - 0.1, tQ = word('n10', 'word') - 0.05, tQ1 = word('n10', 'quarantine') + 0.05;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a1d16';
  const font = (px) => `800 ${Math.round(px)}px Fraunces`;
  if (t < tIt) {                                                              // FORTY DAYS
    g.font = font(wpx * 0.17); g.fillText('FORTY', cx, cy - wpx * 0.12); g.fillText('DAYS', cx, cy + wpx * 0.1);
  } else if (t < tQ) {                                                        // in Italian: the letters flip over, one by one
    const u = seg(t, tIt, tIt + 0.45);
    g.font = font(wpx * 0.14);
    g.globalAlpha = 1 - ss(seg(u, 0, 0.4)); g.fillText('FORTY', cx, cy - wpx * 0.12); g.fillText('DAYS', cx, cy + wpx * 0.1);
    g.globalAlpha = ss(seg(u, 0.35, 1)); g.fillText('QUARANTA', cx, cy - wpx * 0.12); g.fillText('GIORNI', cx, cy + wpx * 0.1);
  } else {                                                                    // ... and QUARANTA GIORNI closes up into QUARANTINE
    const u = seg(t, tQ, tQ1), out = ss(seg(u, 0, 0.45)), inn = ss(seg(u, 0.5, 1)), mv = ss(seg(u, 0.2, 0.7));
    g.font = font(wpx * 0.14);
    const stay = 'QUARANT', l1 = cy - wpx * 0.12, l2 = cy + wpx * 0.1, yy = lerp(l1, cy, mv);
    const fw = g.measureText(stay).width, wA = g.measureText('A').width, wINE = g.measureText('INE').width;
    const x0 = lerp(cx - (fw + wA) / 2, cx - (fw + wINE) / 2, mv);
    g.textAlign = 'left'; g.fillStyle = '#2a1d16'; g.fillText(stay, x0, yy);
    g.globalAlpha = 1 - out; g.fillText('A', x0 + fw, yy - 30 * out); g.textAlign = 'center'; g.fillText('GIORNI', cx, l2 + 60 * out);
    g.globalAlpha = inn; g.textAlign = 'left'; g.fillStyle = '#9a2a2a'; g.fillText('INE', x0 + fw, yy + 24 * (1 - inn));
  }
  g.restore();
}
function claim(g, t, s) {
  if (s.name !== 'frame0' && s.name !== 'gate') return;
  const end = word('n01', 'and') - 0.02, a = 1 - ss(seg(t, end - 0.18, end - 0.03));   // until "these five" are shown
  if (a <= 0.01) return;
  g.save(); g.globalAlpha = a; g.translate(540, 372);
  g.font = '700 84px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.letterSpacing = '5px';
  for (const [txt, y] of [['ONE OF THESE FIVE', 0], ['IS CARRYING', 98], ['THE PLAGUE', 196]]) {
    const wd = g.measureText(txt).width, k = Math.min(1, 740 / wd);
    g.save(); g.scale(k, k); g.lineWidth = 12; g.strokeStyle = 'rgba(14,18,34,0.92)'; g.strokeText(txt, 0, y / k); g.fillStyle = '#fffaf0'; g.fillText(txt, 0, y / k); g.restore();
  }
  g.restore();
}
const CLEAR = { sneeze: ['beggar', 3], hatoff: ['pilgrim', 1], rest: ['soldier', 2], crust: ['mother', 5] };
function cleared(g, t, s) {
  const c = CLEAR[s.name]; if (!c) return;
  const u = ss(seg(t, s.t0 + 0.03, s.t0 + 0.15)); if (u <= 0.01) return;
  const [hx, hy] = headScreen(FIG[c[0]]);
  const x = clamp(hx + 250, 170, 860), y = clamp(hy + 60, 400, 760);
  g.save(); g.translate(x, y); const k = 0.7 + 0.3 * u; g.scale(k, k); g.globalAlpha = u; g.lineJoin = 'round'; g.lineCap = 'round';
  g.lineWidth = 9; g.strokeStyle = '#2a2130'; g.fillStyle = '#43a957'; g.beginPath(); g.arc(0, 0, 62, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#2a2130'; g.lineWidth = 26; g.beginPath(); g.moveTo(-28, 4); g.lineTo(-8, 26); g.lineTo(30, -22); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.beginPath(); g.moveTo(-28, 4); g.lineTo(-8, 26); g.lineTo(30, -22); g.stroke();
  g.fillStyle = '#f3e3bd'; g.lineWidth = 7; g.beginPath(); g.arc(-50, -50, 30, 0, Math.PI * 2); g.fill(); g.stroke();   // the number from the pick
  g.fillStyle = '#2a2130'; g.font = '700 40px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(c[1]), -50, -47);
  g.restore();
}
function question(g, t) {
  const a0 = wordEnd('n03', 'away'), a1 = word('n04', 'unless');
  if (t < a0 - 0.02 || t >= a1) return;
  const u = ss(seg(t, a0 - 0.02, a0 + 0.13)), a = Math.min(u, 1 - ss(seg(t, a1 - 0.1, a1)));
  g.save(); g.globalAlpha = a; g.translate(540, 440); const k = 0.9 + 0.1 * u; g.scale(k, k);
  g.font = '700 96px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  for (const [txt, y, c] of [['WHO DO YOU', 0, '#fffaf0'], ['TURN AWAY?', 112, '#ffc93c']]) {
    g.lineWidth = 20; g.strokeStyle = 'rgba(14,18,34,0.92)'; g.strokeText(txt, 0, y); g.fillStyle = c; g.fillText(txt, 0, y);
  }
  g.restore();
}
function captions(g, t) {
  t = Math.round(t * 30) / 30;
  let cur = null;
  for (let i = 0; i < WORDS.length; i++) { const w = WORDS[i], nx = WORDS[i + 1], end = nx ? Math.min(nx.t0, w.t1 + 0.35) : w.t1 + 1.6; if ((i === 0 || t >= w.t0 - 0.02) && t < end) cur = w; }
  if (!cur || t >= DUR) return;
  const s0 = SHOTS ? SHOTS.camAt(t).shot.t0 : 0;
  if (cur.t1 <= s0 && t >= s0 && cur !== WORDS[WORDS.length - 1]) return;      // a word already said doesn't ride into the next shot (the last word holds on the last picture)
  const k = cur === WORDS[0] ? 1 : 1 + 0.1 * (1 - ss(seg(t, cur.t0 - 0.02, cur.t0 + 0.08)));
  const txt = cur.w.replace(/[,.?!;:]+$/, '');
  g.save(); g.translate(540, 1405); g.scale(k, k);
  g.font = '700 112px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const wdt = g.measureText(txt).width; if (wdt > 760) { const sc = 760 / wdt; g.scale(sc, sc); }
  g.lineWidth = 22; g.strokeStyle = 'rgba(14,18,34,0.92)'; g.strokeText(txt, 0, 0); g.fillStyle = '#fffaf0'; g.fillText(txt, 0, 0);
  g.restore();
}

// ------------------------------------------------------------------ one frame: posed, then painted
// how far (px; x right, y up) the picture at world point p moves in one frame, the next frame's camera at pos/tgt/fov
function frameTravel(p, pos, tgt, fov, sign) {
  if (!TMPCAM) TMPCAM = new THREE.PerspectiveCamera(fov, W / H, 0.01, 2000);
  TMPCAM.fov = fov; TMPCAM.position.copy(pos); TMPCAM.lookAt(tgt); TMPCAM.updateMatrixWorld(); TMPCAM.updateProjectionMatrix();
  const q = p.clone().project(TMPCAM);
  return [sign * q.x * W / 2, sign * q.y * H / 2];
}
function pose(t) {
  const { camera, look } = st;
  if (!SHOTS) SHOTS = makeShots(THREE, shotList(), DUR);
  const cam = SHOTS.camAt(t), s = cam.shot;
  placeWorld(t, s);
  if (s.name === 'flea') {                                                   // the flea fills the frame: the camera sits just off it
    const f = FLEAS[0].position, u = ss(seg(t, s.t0, s.t1));
    cam.tgt.copy(f); cam.pos.set(f.x + 0.03, f.y + 0.09 - 0.015 * u, f.z - 0.13 + 0.03 * u); cam.focus = cam.pos.distanceTo(f);
  }
  if (s.name === 'hunt') {                                                   // the camera hunts across the weave and finds the one flea
    const f = FLEAS[0].position;
    const hunt = (tt) => { const u = ss(seg(tt, s.t0, s.t1 - 0.4)), aim = new THREE.Vector3(f.x + 0.55, f.y + 0.05, f.z + 0.1).lerp(f, u);
      return { u, aim, pos: new THREE.Vector3(aim.x + 0.04, aim.y + 0.32 - 0.12 * u, aim.z - 0.42 + 0.12 * u) }; };
    const h = hunt(t);
    cam.tgt.copy(h.aim); cam.pos.copy(h.pos); cam.focus = lerp(0.9, cam.pos.distanceTo(f), h.u); cam.ap = 9;
    // its motion blur: the weave crosses up to ~125 px a frame, close to the weave's own spacing, so unblurred it would
    // strobe; blur it along the move by one frame's travel of the picture at the aim (a 360-degree shutter), in the
    // stage's directional blur (no extra render time). It fades to nothing as the camera settles on the flea.
    const n = hunt(t + 1 / 30);
    cam.blur = frameTravel(h.aim, n.pos, n.aim, cam.fov, 1);
  }
  if (s.rewind) {                                                            // the rewind speeds up into the cut: its blur follows its speed
    const back = t + 1 / 30 >= s.t1, n = SHOTS.camAt(back ? t - 1 / 30 : t + 1 / 30);
    cam.blur = frameTravel(cam.tgt, n.pos, n.tgt, n.fov, back ? -1 : 1);
  }
  camera.fov = cam.fov; camera.position.copy(cam.pos); camera.lookAt(cam.tgt); camera.updateProjectionMatrix();
  if (cam.roll) camera.rotateZ(cam.roll);
  for (const m of FLEAS) if (m.visible) m.lookAt(camera.position);         // each flea card faces the camera as placed
  st.sky.position.copy(camera.position);
  // cards turn most of the way to the camera; the guard's back card faces away from the road with him
  for (const F of CARDS) { if (!F.g.visible) continue; const p = F.g.position, a = Math.atan2(camera.position.x - p.x, camera.position.z - p.z); F.g.rotation.y = F.turn * a; }
  setLight(t, s, cam); placeClouds(t, s);
  SET.smoke.forEach((m) => { m.visible = false; });
  // the bell swings while it tolls (dusk)
  if (SET.bell) { const b0 = word('n06', 'bells') - 0.1, b1 = wordEnd('n06', 'tolling') + 0.01, tb = s.name === 'rewind' ? 2 * s.t0 - t : t;
    SET.bell.rotation.z = s.name === 'bells' || s.name === 'rewind' ? 0.4 * Math.cos((tb - b0) * Math.PI / (b1 - b0)) : 0; }
  // flames flicker as a pure function of t
  SET.campFlames.forEach((f, i) => { const k = 0.85 + 0.15 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 5.3 + i); f.scale.set(0.35 * k, 0.7 * (0.9 + 0.2 * Math.sin(t * 7 + i * 1.3)), 1); });
  look.ao.amount = 0.75; look.ao.radius = 0.7;
  look.dof.aperture = cam.focus > 0.05 ? cam.ap : 0; look.dof.focus = Math.max(0.05, cam.focus); look.dof.max = 12;
  look.whip.px = cam.whip; look.whip.dir.set(1, 0);
  if (s.rewind) { look.whip.px = Math.max(cam.whip, 180 * Math.sin(Math.PI * seg(t, s.t0, s.t1))); look.whip.dir.set(0, 1); }
  if (cam.blur) {                                                            // a move faster than its blur: blur it by one frame's travel (capped)
    const L = Math.hypot(cam.blur[0], cam.blur[1]);
    if (L > look.whip.px) { look.whip.px = Math.min(L, 360); look.whip.dir.set(cam.blur[0] / L, cam.blur[1] / L); }
  }
  look.finish.uVig.value = 0.1;
  return s;
}
function frame(t) {
  const s = pose(t);
  st.render();
  capG.clearRect(0, 0, W, H);
  tokens(capG, t, s); noticeWords(capG, t, s); claim(capG, t, s); cleared(capG, t, s); question(capG, t); captions(capG, t);
}
// the safe-line checker's way in (tools/safecheck.mjs, never a render): frame t posed but not painted, the parts it
// measures, and the overlays one at a time
window.FILM58 = {
  pose: (t) => pose(t),
  parts: () => ({ st, THREE, SET, FIG, PROP, FLEAS, EXTRAS, CARDS, capG }),
  shots: () => SHOTS,
  overlays: { numbers: (g, t, s) => tokens(g, t, s), 'notice words': (g, t, s) => noticeWords(g, t, s), claim: (g, t, s) => claim(g, t, s), cleared: (g, t, s) => cleared(g, t, s), question: (g, t) => question(g, t), captions: (g, t) => captions(g, t) },
  end: DUR,
};

C.scene({ name: 'gate', from: 0, to: 'end', build(root, S) { S.el = root; }, run(t, b, S) { if (!st) build(S.el); frame(t); } });
UI.endcard();
C.start();
window.CUTS = (() => { try { const ws = window.WORDS; if (!ws || !ws.length) return []; return shotList().slice(1).map((s) => s.t0); } catch (e) { return []; } })();
