// Reel 58, The Plague Gate (Curiosity desk; the 3D-set trial). Flat 2D characters with clean outlines stand in a lit,
// toon-shaded 3D town; the camera cuts or makes a big move every 1-2 s (HQ's brief, 29 Nov). Our own story and cast.
// THIS IS THE LOOK TEST: four still framings (t = 0, 1, 2, 3) to judge the cast, the set and the outlines before the
// script is voiced. The shot system and the story's timing replace LOOK once the narrator is picked.
// Every frame is a pure function of t (seek(t)): no state carries from one frame to the next.
import { makeStage } from './stage58.js';
import { buildSet, WALL, GATE, ROOM } from './sets.js';
import * as CAST from './cast.js';

const { W, H } = window.C;
C.fonts = ['700 112px Fredoka', '700 86px Fraunces', '600 50px Fraunces'];
const DUR = C.bt('end');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;

let st, THREE, SET, sun, hemi, fill, skyMat, capG, blobTex;
const FIG = {}, CARDS = [], FLEAS = [];

// ------------------------------------------------------------------ figures: a body card and a head card in one group
// Scale: a body drawing's neck-to-feet (850 px) is 1.167 m, so a figure is ~1.75 m with its head (~1/3 of the height).
const KB = 1.1 / 850, KH = 1.36e-3;                                              // head ~0.66 m of a ~1.76 m figure (about a third)
function texOf(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function cardMat(tex, glow) {
  const m = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: glow });
  return m;
}
function plane(draw, k, glow) {
  const tex = texOf(draw.c), w = draw.c.width * k, h = draw.c.height * k;
  const geo = new THREE.PlaneGeometry(w, h);
  const mesh = new THREE.Mesh(geo, cardMat(tex, glow)); mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  return { mesh, tex, w, h };
}
// bodies: list of drawings (poses); heads: list of drawings (faces). scale: the figure's size (1 = 1.75 m)
function figure(bodies, heads, o = {}) {
  const s = o.scale ?? 1, g = new THREE.Group(), glow = o.glow ?? 0.42;
  const B = bodies.map((d) => texOf(d.c)), Hd = heads.map((d) => texOf(d.c));
  const b0 = bodies[0], h0 = heads[0];
  const bw = b0.c.width * KB * s, bh = b0.c.height * KB * s;
  const body = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), cardMat(B[0], glow));
  body.position.y = bh / 2 - (b0.c.height - 1450) * KB * s;                      // the feet (canvas y 1450) on the ground
  body.castShadow = body.receiveShadow = true;
  body.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: B[0], alphaTest: 0.5 });
  g.add(body);
  const hw = h0.c.width * KH * s, hh = h0.c.height * KH * s;
  const head = new THREE.Mesh(new THREE.PlaneGeometry(hw, hh), cardMat(Hd[0], glow));
  const neckY = (1450 - (CAST.BODY_DY + 300)) * KB * s;                          // the body's neck point, above the feet
  head.position.set(0, neckY + hh * (0.5 - (1 - h0.ay)) , 0.015);
  head.castShadow = true; head.receiveShadow = true;
  head.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: Hd[0], alphaTest: 0.5 });
  g.add(head);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, color: '#000000', transparent: true, opacity: 0.35, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.scale.set(0.9 * s, 0.45 * s, 1); blob.position.y = 0.012; g.add(blob);
  st.scene.add(g);
  const F = { g, body, head, B, Hd, turn: o.turn ?? 0.8, headY: head.position.y,
    show(bi = 0, hi = 0) {
      const bt = B[bi], ht = Hd[hi];
      if (body.material.map !== bt) { body.material.map = body.material.emissiveMap = bt; body.customDepthMaterial.map = bt; }
      if (head.material.map !== ht) { head.material.map = head.material.emissiveMap = ht; head.customDepthMaterial.map = ht; }
    } };
  CARDS.push(F); return F;
}

// the merchant's handcart, loaded with bales of cloth (3D, so the outlines and shadows treat it as part of the set)
function handcart(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; st.scene.add(g);
  const T = SET.toon, wood = T('#a8743f'), woodD = T('#7a5230'), rope = T('#d9c08a');
  const bx = (w, h, d, m, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  bx(2.0, 0.12, 1.2, wood, 0, 0.75, 0); bx(2.0, 0.4, 0.08, wood, 0, 0.95, 0.6); bx(2.0, 0.4, 0.08, wood, 0, 0.95, -0.6); bx(0.08, 0.4, 1.2, wood, 1.0, 0.95, 0);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 20), woodD); w.rotation.x = Math.PI / 2; w.position.set(-0.1, 0.55, s * 0.68); w.castShadow = true; g.add(w); }
  for (const s of [-1, 1]) bx(1.6, 0.08, 0.08, wood, -1.7, 0.85, s * 0.45);                       // the shafts
  // grain sacks: plump burlap, each tied at the neck with rope (the fleas hide in their weave; research.md: Hirst 1925)
  const burlap = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d');
    q.fillStyle = '#c9a46a'; q.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 6) { q.fillStyle = 'rgba(120,85,40,0.22)'; q.fillRect(i, 0, 2, 256); q.fillRect(0, i, 256, 2); }
    q.fillStyle = 'rgba(255,240,200,0.10)'; for (let i = 3; i < 256; i += 12) q.fillRect(i, 0, 3, 256);
    return c; })()); burlap.colorSpace = THREE.SRGBColorSpace; burlap.wrapS = burlap.wrapT = THREE.RepeatWrapping; burlap.repeat.set(2, 2);
  const sackMat = T('#ffffff', { map: burlap });
  const bales = [];
  for (const [px, py, pz, sx, sy, sz, ry] of [[-0.5, 1.16, -0.3, 0.42, 0.36, 0.3, 0.2], [-0.5, 1.16, 0.3, 0.42, 0.34, 0.3, -0.15], [0.45, 1.16, -0.25, 0.4, 0.36, 0.3, 0.1], [0.45, 1.16, 0.3, 0.4, 0.35, 0.3, -0.2], [0, 1.58, 0.0, 0.42, 0.34, 0.31, 0.4]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), sackMat); b.scale.set(sx, sy, sz); b.position.set(px, py, pz); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; g.add(b); bales.push(b);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.14, 12), sackMat); neck.position.set(px - sx * 0.82 * Math.cos(ry), py + 0.06, pz + sx * 0.82 * Math.sin(ry)); neck.rotation.z = Math.PI / 2.4; g.add(neck);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 6, 14), rope); tie.position.copy(neck.position); tie.rotation.y = Math.PI / 2 + ry; g.add(tie);
  }
  return { g, bales };
}

// ------------------------------------------------------------------ build
function build(root) {
  st = makeStage(root, { bg: 0x9fd3ff, fog: { color: 0xbfe2ff, density: 0.0042 }, fov: 40, exposure: 1.05, bloom: { strength: 0.15, radius: 0.4, threshold: 0.97 } });
  THREE = st.THREE;
  blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); const r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  SET = buildSet(st, THREE);
  const sc = st.scene;
  hemi = new THREE.HemisphereLight('#bfe3ff', '#b49a6a', 1.6); sc.add(hemi);
  fill = new THREE.DirectionalLight('#ffe2b8', 0.5); fill.position.set(30, 10, 40); sc.add(fill); sc.add(fill.target);
  sun = new THREE.DirectionalLight('#fff1d6', 3.2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 400 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04;
  sc.add(sun); sc.add(sun.target);
  skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: { value: new THREE.Color('#3d8ff0') }, uHor: { value: new THREE.Color('#bfe6ff') } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: 'uniform vec3 uTop, uHor; varying vec3 vD; void main(){ float h = clamp(vD.y, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.6)), 1.0); }' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; sc.add(sky); st.sky = sky;

  // the cast
  FIG.guard = figure([CAST.guardBody('stand'), CAST.guardBody('back'), CAST.guardBody('point'), CAST.guardBody('bar')],
    [CAST.guardHead('wary'), CAST.guardHead('stern'), CAST.guardHead('shock'), CAST.guardHead('sorry'), CAST.guardHead('resolve'), CAST.guardHead('back')], { scale: 1.02 });
  FIG.pilgrim = figure([CAST.pilgrimBody()], [CAST.pilgrimHead('fever'), CAST.pilgrimHead('tired'), CAST.pilgrimHead('calm')], { scale: 0.97 });
  FIG.soldier = figure([CAST.soldierBody()], [CAST.soldierHead('weary'), CAST.soldierHead('calm')], { scale: 1.04 });
  FIG.beggar = figure([CAST.beggarBody('cough'), CAST.beggarBody('walk'), CAST.beggarBody('sit')], [CAST.beggarHead('cough'), CAST.beggarHead('sad'), CAST.beggarHead('snug')], { scale: 0.95 });
  FIG.merchant = figure([CAST.merchantBody('stand'), CAST.merchantBody('scratch')], [CAST.merchantHead('jolly'), CAST.merchantHead('smug'), CAST.merchantHead('oops')], { scale: 0.98 });
  FIG.mother = figure([CAST.motherBody('cry'), CAST.motherBody('sleep')], [CAST.motherHead('worried'), CAST.motherHead('calm')], { scale: 0.95 });
  FIG.cart = handcart(-2.3, 9.2, 0.25);
  FIG.tailor = figure([CAST.tailorBody('stand'), CAST.tailorBody('itch')], [CAST.tailorHead('pleased'), CAST.tailorHead('itch')], { scale: 0.96 });
  // fleas: small dark cards (stylised: ~2.5 cm, ten times life size, so they read in their close-ups)
  const fl = CAST.flea(), ft = texOf(fl.c);
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.03), cardMat(ft, 0.5)); m.castShadow = true; sc.add(m); FLEAS.push(m); }
  // the board outside the gate at the end: DAY 1 OF 40, on a post
  const boardC = document.createElement('canvas'); boardC.width = 640; boardC.height = 400; { const q = boardC.getContext('2d');
    q.fillStyle = '#e6cf9a'; q.fillRect(0, 0, 640, 400); q.strokeStyle = '#6a4226'; q.lineWidth = 22; q.strokeRect(11, 11, 618, 378);
    q.fillStyle = '#2a1d16'; q.textAlign = 'center'; q.font = '700 150px Fraunces'; q.fillText('DAY 1', 320, 190); q.font = '600 96px Fraunces'; q.fillText('of 40', 320, 320); }
  const board = new THREE.Group(); board.position.set(2.6, 0, 4.2); sc.add(board); FIG.board = board;
  const bm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.94, 0.08), SET.toon('#ffffff', { map: texOf(boardC) })); bm.position.y = 2.0; bm.castShadow = true; board.add(bm);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 0.14), SET.toon('#7a5230')); post.position.y = 1.0; post.castShadow = true; board.add(post);
  capG = C.canvas(root);
}

// ------------------------------------------------------------------ the look test's framings
// the five wait on the road outside the gate, in two rows, facing it: 1 pilgrim, 2 soldier, 3 beggar (front, middle),
// 4 merchant (his cart behind him), 5 mother
// left to right: 1 pilgrim, 2 soldier, 3 beggar, 4 merchant, 5 mother; the even numbers stand a step behind, in the gaps
const PLACE = { pilgrim: [1.6, 6.5], soldier: [0.8, 7.6], beggar: [0, 6.5], merchant: [-0.8, 7.6], mother: [-1.6, 6.5] };   // +x is screen-left seen from the gate
// the light, by beat: day (the gate), dusk (a week later), night (the town, the tailor's candle), dawn (day one of forty)
const LIGHT = {
  day: { top: '#3d8ff0', hor: '#bfe6ff', fog: '#bfe2ff', dens: 0.0042, hs: '#bfe3ff', hg: '#b49a6a', hi: 1.6, sc: '#fff1d6', si: 3.2, dir: [-0.55, 0.85, 0.75], exp: 1.05, fill: 0.5, panes: 0, candle: 0 },
  dusk: { top: '#3a3f8c', hor: '#ff9d62', fog: '#d9907a', dens: 0.0055, hs: '#8f86c8', hg: '#6a4a3a', hi: 1.0, sc: '#ff9a4a', si: 2.6, dir: [-0.9, 0.2, 0.3], exp: 1.12, fill: 0.2, panes: 1.4, candle: 0 },
  night: { top: '#0b1434', hor: '#28397a', fog: '#1a2552', dens: 0.007, hs: '#5470c0', hg: '#1a1a2a', hi: 0.6, sc: '#a9bdff', si: 0.8, dir: [0.35, 0.75, -0.5], exp: 1.25, fill: 0, panes: 2.2, candle: 7 },
  dawn: { top: '#6a90da', hor: '#ffc6a0', fog: '#f2cbb2', dens: 0.0048, hs: '#c9d8f2', hg: '#a8806a', hi: 1.35, sc: '#ffc28c', si: 2.7, dir: [0.85, 0.22, 0.55], exp: 1.08, fill: 0.3, panes: 0.3, candle: 0 },
};
const R0 = ROOM;
const LOOK = [
  // A: frame 0's candidate: over the guard's shoulder at the gate's mouth, the five waiting on the road, numbered
  { pos: [0.85, 2.0, -0.9], tgt: [-0.25, 1.3, 7.2], fov: 56, guard: { at: [1.2, 1.75], body: 1, head: 5 } },
  // B: the world: the gate, its towers and banners, the guard before the arch, the town's bell tower behind
  { pos: [7.5, 6.0, 30.0], tgt: [-1.0, 8.0, -4], fov: 46, guard: { at: [0, 2.4], body: 0, head: 0 } },
  // C: the guard's face, close (the biggest face): the outlines at their biggest
  { pos: [0.2, 1.47, 3.75], tgt: [0, 1.42, 2.4], fov: 34, guard: { at: [0, 2.4], body: 0, head: 2 } },
  // D: the merchant and his cart of cloth, medium
  { pos: [2.5, 1.65, 4.2], tgt: [1.2, 1.2, 8.6], fov: 40, guard: { at: [0, 2.4], body: 0, head: 0 } },
  // E: a week later, top-down over the town at dusk, the windows lighting up
  { pos: [16, 70, 6], tgt: [2, 0, -24], fov: 46, guard: { at: [0, 2.4], body: 0, head: 0 }, light: 'dusk' },
  // F: the tailor's shop by candlelight: the merchant's cloth on the table, the tailor scratching at bites
  { pos: [R0[0] + 0.9, 1.75, R0[1] + 3.0], tgt: [R0[0] - 0.1, 1.3, R0[1] - 0.9], fov: 44, guard: { at: [0, 2.4], body: 0, head: 0 }, light: 'night', tailor: 1 },
  // G: the fleas in the cloth, close (depth of field)
  { pos: [-2.2, 2.32, 9.75], tgt: [-2.3, 1.85, 9.2], fov: 30, guard: { at: [0, 2.4], body: 0, head: 0 }, dof: [0.72, 9], fleas: 'sack' },
  // H: dawn, day one of forty: the five waiting outside the gate, the board beside them
  { pos: [4.2, 2.3, 12.5], tgt: [0.4, 1.6, 6.0], fov: 46, guard: { at: [0.2, 2.6], body: 3, head: 4 }, light: 'dawn' },
];

function frame(t) {
  const { camera, look } = st, sc = st.scene;
  const L = LOOK[clamp(Math.floor(t), 0, LOOK.length - 1)];
  camera.fov = L.fov; camera.position.set(...L.pos); camera.lookAt(new THREE.Vector3(...L.tgt)); camera.updateProjectionMatrix();
  st.sky.position.copy(camera.position);
  // the cast's places and faces
  FIG.guard.g.position.set(L.guard.at[0], 0, L.guard.at[1]); FIG.guard.show(L.guard.body, L.guard.head);
  for (const k of ['pilgrim', 'soldier', 'beggar', 'merchant', 'mother']) { FIG[k].g.position.set(PLACE[k][0], 0, PLACE[k][1]); FIG[k].show(0, 0); }
  FIG.merchant.show(0, 1);
  // cards turn most of the way to the camera; the guard's back card faces away from it (he looks out at the road)
  for (const F of CARDS) {
    const p = F.g.position, a = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
    F.g.rotation.y = F.turn * a + (F === FIG.guard && L.guard.body === 1 ? 0 : 0);
  }
  // the light preset for this shot
  const P = LIGHT[L.light || 'day'];
  sc.fog.color.set(P.fog); sc.fog.density = P.dens / (1 + Math.max(0, camera.position.y - 6) / 14); sc.background.set(P.fog);   // high cameras look down through less haze
  skyMat.uniforms.uTop.value.set(P.top); skyMat.uniforms.uHor.value.set(P.hor);
  hemi.color.set(P.hs); hemi.groundColor.set(P.hg); hemi.intensity = P.hi;
  sun.color.set(P.sc); sun.intensity = P.si; fill.intensity = P.fill; st.renderer.toneMappingExposure = P.exp;
  for (const m of SET.panes) m.emissiveIntensity = P.panes;
  SET.candle.intensity = P.candle; for (const f of SET.flames) f.visible = P.candle > 0;
  const centre = new THREE.Vector3(...L.tgt).setY(0), Ldir = new THREE.Vector3(...P.dir).normalize();
  sun.target.position.copy(centre); sun.position.copy(centre).addScaledVector(Ldir, 120); sun.target.updateMatrixWorld();
  for (const c of SET.clouds) c.material.color.set(L.light === 'night' ? '#55608f' : L.light === 'dusk' ? '#ffc7a8' : L.light === 'dawn' ? '#ffe2d0' : '#ffffff');
  // the tailor at his table; the fleas on the cloth (one mid-hop)
  FIG.tailor.g.position.set(R0[0] + 0.55, 0, R0[1] + 0.45); FIG.tailor.show(L.tailor ?? 0, L.tailor ?? 0);
  const FP = [[0.05, -0.55], [0.2, -0.7], [-0.15, -0.45], [0.32, -0.5], [0.12, -0.62]];
  if (L.fleas === 'sack') {                                                                 // on the top sack's weave, in the cart
    const top = FIG.cart.bales[4]; top.updateMatrixWorld();
    const SP = [[0.0, 0.98, 0.15], [0.25, 0.9, 0.25], [-0.2, 0.92, 0.3], [0.1, 0.86, 0.45], [-0.05, 1.18, 0.05]];
    FLEAS.forEach((m, i) => { const v = new THREE.Vector3(...SP[i]).applyMatrix4(top.matrixWorld); m.position.copy(v); m.lookAt(camera.position); });
  } else FLEAS.forEach((m, i) => { const hop = i === 1 ? 0.06 : 0; m.position.set(R0[0] + FP[i][0], 1.135 + 0.012 + hop, R0[1] + FP[i][1]); m.lookAt(camera.position); });
  FIG.board.visible = L.light === 'dawn';
  // the far village's smoke: a thin column rising and leaning with the wind (a pure function of t)
  SET.smoke.forEach((s, i) => { const p = ((t * 0.08) + i / SET.smoke.length) % 1; s.position.set(SET.smokeAt[0] + p * 6, SET.smokeAt[1] + p * 26, SET.smokeAt[2] + p * 2); const k = 3 + p * 9; s.scale.set(k, k, 1); s.material.opacity = 0.55 * Math.sin(Math.PI * p); });
  look.ao.amount = 0.75; look.ao.radius = 0.7;
  look.dof.aperture = L.dof ? L.dof[1] : 0; look.dof.focus = L.dof ? L.dof[0] : 5; look.dof.max = 10; look.finish.uVig.value = 0.1;
  st.render();
  // the numbers over the five (2D, on top): wooden tokens with a number, kept inside the safe zones
  capG.clearRect(0, 0, W, H);
  if (Math.floor(t) === 0) {
    const order = ['pilgrim', 'soldier', 'beggar', 'merchant', 'mother'];
    order.forEach((k, i) => {
      const F = FIG[k]; F.g.updateMatrixWorld(); const v = new THREE.Vector3(0, F.head.position.y + F.head.geometry.parameters.height * 0.42, 0).applyMatrix4(F.g.matrixWorld).project(camera);
      const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H - 52;
      capG.save(); capG.translate(clamp(x, 120, 930), clamp(y, 300, 1500));
      capG.fillStyle = '#f3e3bd'; capG.strokeStyle = '#2a2130'; capG.lineWidth = 8; capG.beginPath(); capG.arc(0, 0, 44, 0, Math.PI * 2); capG.fill(); capG.stroke();
      capG.fillStyle = '#2a2130'; capG.font = '700 60px Fredoka'; capG.textAlign = 'center'; capG.textBaseline = 'middle'; capG.fillText(String(i + 1), 0, 4);
      capG.restore();
    });
  }
  // a caption, as it will look (one word, bold white, outlined, low-centre)
  const word = ['You', 'gate', 'plague', 'merchant', 'later', 'cloth', 'fleas', 'forty'][clamp(Math.floor(t), 0, 7)];
  capG.save(); capG.translate(540, 1405); capG.font = '700 112px Fredoka'; capG.textAlign = 'center'; capG.lineJoin = 'round';
  capG.lineWidth = 22; capG.strokeStyle = 'rgba(14,18,34,0.92)'; capG.strokeText(word, 0, 0); capG.fillStyle = '#fffaf0'; capG.fillText(word, 0, 0); capG.restore();
}

C.scene({ name: 'gate', from: 0, to: 'end', build(root, S) { S.el = root; }, run(t, b, S) { if (!st) build(S.el); frame(t); } });
UI.endcard();
C.start();
