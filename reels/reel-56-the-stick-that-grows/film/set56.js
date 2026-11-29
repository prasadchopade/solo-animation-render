// set56.js: reel 56's sets in three.js, built in code: a rich merchant's sandstone house round a square courtyard, in an
// unnamed storybook city; the town around it (seen from above); the street to the city gate; the merchant's room (the
// jewel box); the cell. Our own design, no real place.
// Axes (metres): the courtyard is centred on the origin, 12 x 12; +z is the gate side (the street runs on to +z), -z the
// far side with the arcade; -x the kitchen side, +x the neem tree. y is up.
// The other rooms stand far off in the same scene, outside the city wall and out of view: the merchant's room at x = -250, the cell
// at x = +250.
import { canvasTex, seeded } from 'stage3d';

export const YARD = 6;                      // the courtyard's half-width
export const ROOM = { x: -250, z: 0 }, CELL = { x: 250, z: 0 };
export const STREET = { z0: 7, z1: 70 };    // the street outside the gate, to the city gate at z1

export function buildSet(st, THREE, P) {
  const { scene } = st;
  const S = { lamps: [], glows: [], groups: {} };
  const R = seeded(5601);
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, ...o });
  const add = (m, parent = scene, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; parent.add(m); return m; };
  const box = (w, h, d, m, x, y, z, parent = scene, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return add(o, parent, cast); };
  const group = (name) => { const g = new THREE.Group(); g.name = name; scene.add(g); S.groups[name] = g; return g; };

  // ------------------------------------------------------------------ materials
  const stoneTex = (base, seed) => canvasTex(256, 256, (g, w, h) => {
    const r = seeded(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,240,220' : '120,60,20'},${0.04 + 0.05 * r()})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); }
    g.fillStyle = 'rgba(120,60,20,0.14)'; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 2);                       // courses
    for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? 0 : 32; x < w; x += 64) g.fillRect(x, y, 2, 32);
  }, { repeat: true });
  const SAND = std('#ffffff', { map: stoneTex('#e2a66b', 1) }); SAND.map.repeat.set(3, 3);
  const SAND2 = std('#efc18d');                                                   // lighter trim
  const LIME = std('#f6ead6');                                                    // lime-washed bands
  const BLUE = std('#3d7cbf'), GREEN = std('#3f8a5c'), WOOD = std('#7b4a2a'), DARK = std('#2b1d17');
  const flags = canvasTex(512, 512, (g, w, h) => {
    const r = seeded(9); g.fillStyle = '#c99a6a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(${27 + r() * 6}, ${46 + r() * 10}%, ${71 + r() * 6}%)`; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); }
  }, { repeat: true }); flags.repeat.set(9, 9);
  S.mats = { SAND, SAND2, LIME, BLUE, GREEN, WOOD, DARK };

  // ------------------------------------------------------------------ the courtyard
  const yard = group('yard');
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * YARD + 0.4, 2 * YARD + 0.4), std('#ffffff', { map: flags })); floor.rotation.x = -Math.PI / 2; add(floor, yard, false);

  // a wall face with arched openings: w wide, h tall, arches [[x, width, height]], in the wall's own frame (facing +z)
  const archWall = (w, h, arches, mat, depth = 0.5) => {
    const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(-w / 2, h); sh.closePath();
    for (const [x, aw, ah, pointed] of arches) {
      const p = new THREE.Path(), r = aw / 2; p.moveTo(x - r, 0); p.lineTo(x + r, 0); p.lineTo(x + r, ah - r);
      if (pointed) { p.quadraticCurveTo(x + r, ah - r * 0.2, x, ah + r * 0.25); p.quadraticCurveTo(x - r, ah - r * 0.2, x - r, ah - r); }
      else p.absarc(x, ah - r, r, 0, Math.PI, false);
      p.lineTo(x - r, 0); sh.holes.push(p);
    }
    const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); geo.translate(0, 0, -depth);
    return new THREE.Mesh(geo, mat);
  };
  // a side of the house: ground floor (arches or doors) + upper floor (windows, a jharokha) + parapet, facing the yard
  const side = (name, rotY, pos, ground, upper, back = true) => {
    const g = new THREE.Group(); g.rotation.y = rotY; g.position.copy(pos); yard.add(g);
    const W = 2 * YARD + 1.2, G = 3.6, U = 3.2;
    add(archWall(W, G, ground, SAND, 0.5), g);
    add(archWall(W, U, upper, SAND, 0.5), g).position.y = G;
    box(W, 0.22, 0.7, SAND2, 0, G + 0.05, 0.1, g);                                      // the floor band
    box(W, 0.18, 0.62, LIME, 0, G + U, 0.06, g);                                        // the parapet's lip
    box(W, 0.7, 0.4, SAND, 0, G + U + 0.44, -0.2, g);
    for (let x = -W / 2 + 0.6; x < W / 2; x += 1.2) box(0.34, 0.3, 0.42, SAND2, x, G + U + 0.94, -0.2, g);   // crenels
    // the space behind the arches: a shaded veranda with a back wall
    if (back) {
      box(W, G + U, 0.3, std('#b9794a'), 0, (G + U) / 2, -2.6, g, false);
      box(W, 0.2, 2.6, SAND, 0, G - 0.1, -1.3, g, false);                               // the veranda's ceiling
    }
    return g;
  };
  const archs4 = [[-4.5, 1.9, 2.9, true], [-1.5, 1.9, 2.9, true], [1.5, 1.9, 2.9, true], [4.5, 1.9, 2.9, true]];
  const wins = (xs) => xs.map((x) => [x, 0.9, 2.2, false]);
  // north (far) side: the arcade; upper windows with blue shutters, and a jharokha in the middle
  const north = side('north', 0, new THREE.Vector3(0, 0, -YARD - 0.1), archs4, wins([-4.5, -1.5, 1.5, 4.5]));
  // east side (+x): three arches behind the neem tree
  const east = side('east', -Math.PI / 2, new THREE.Vector3(YARD + 0.1, 0, 0), [[-3.5, 1.9, 2.9, true], [0, 1.9, 2.9, true], [3.5, 1.9, 2.9, true]], wins([-3.5, 0, 3.5]));
  // west side (-x): the kitchen door (square-headed, low) and a store door
  const west = side('west', Math.PI / 2, new THREE.Vector3(-YARD - 0.1, 0, 0), [[1.6, 1.3, 2.3, false], [-3.2, 1.1, 2.2, false]], wins([-3.5, 0, 3.5]));
  // south side (+z, behind the camera's usual place): the great gate
  const south = side('south', Math.PI, new THREE.Vector3(0, 0, YARD + 0.1), [[0, 3.0, 3.9, false]], wins([-4.5, 4.5]), false);
  // shutters in the upper windows (blue and green), the kitchen's warm dark inside, the gate's two leaves
  for (const [g, xs] of [[north, [-4.5, -1.5, 1.5, 4.5]], [east, [-3.5, 0, 3.5]], [west, [-3.5, 0, 3.5]], [south, [-4.5, 4.5]]]) {
    xs.forEach((x, i) => { const sh = box(0.86, 1.8, 0.06, i % 2 ? GREEN : BLUE, x, 3.6 + 0.9 + 0.05, -0.3, g, false); sh.userData.shutter = true; });
  }
  // the jharokha on the north side: a balcony box on brackets under a flat canopy
  const jh = new THREE.Group(); jh.position.set(0, 3.6, -YARD + 0.35); yard.add(jh);
  box(2.2, 0.18, 0.9, SAND2, 0, 0.7, 0.3, jh); box(2.2, 0.9, 0.12, SAND2, 0, 1.2, 0.72, jh);
  for (const x of [-1.0, 1.0]) box(0.14, 1.7, 0.14, SAND2, x, 1.5, 0.7, jh);
  box(2.4, 0.16, 1.1, SAND2, 0, 2.35, 0.3, jh);
  box(2.0, 0.12, 0.9, LIME, 0, 2.49, 0.3, jh);                                        // a flat canopy (no domes anywhere: HQ, 29 Nov)
  for (const x of [-0.7, 0.7]) { const br = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6, 6), SAND2); br.rotation.x = Math.PI; br.position.set(x, 0.32, 0.5); add(br, jh); }
  // the kitchen: dark inside, a hearth's glow, and the chilli strings on a beam beside the door (the necklace in one)
  const kx = -YARD + 0.05, kz = -1.6;                                                    // west wall; door at local x 1.6 => z -1.6
  box(0.1, 2.3, 1.3, std('#3a2216', { emissive: '#ff8a3a', emissiveIntensity: 0.18 }), kx - 0.45, 1.15, kz, yard, false);   // the dark inside
  box(0.25, 0.14, 2.6, WOOD, kx + 0.2, 2.62, kz - 0.2, yard);                            // a beam over the door
  // the chilli strings hang from wooden pegs on the wall beside the door, at head height (the cook lifts one off)
  S.chillies = [];
  [-1.15, -0.88, 0.8, 1.07].forEach((dz, i) => {
    const c = P.chilliString(24 + i, i === 2, 30 + i);                                   // the third string, left of the door as you face it, hides the necklace
    c.position.set(kx + 0.12, 1.62, kz + dz); c.rotation.y = Math.PI / 2; yard.add(c); S.chillies.push(c);
    const peg = box(0.16, 0.05, 0.05, WOOD, kx + 0.08, 1.64, kz + dz, yard); peg.castShadow = false;
  });
  S.necklaceString = S.chillies[2];
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), std('#b4562e')); pot.scale.set(1, 1.1, 1); pot.position.set(kx + 0.5, 0.33, kz - 2.1); add(pot, yard);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.2, 14), std('#d9a13c', { metalness: 0.5, roughness: 0.4 })); b.position.set(kx + 0.45, 0.1, kz - 1.0 - i * 0.3); add(b, yard); }
  // the gate's two studded leaves (they swing open: S.gate.open(k))
  const leafGeo = new THREE.BoxGeometry(1.5, 3.4, 0.12); leafGeo.translate(0.75, 1.7, 0);
  const leafTex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#7b4a2a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = 0; x < w; x += 21) g.fillRect(x, 0, 3, h); g.fillStyle = '#d6b25a'; for (let y = 20; y < h; y += 42) for (let x = 14; x < w; x += 34) { g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); } });
  const leafM = std('#ffffff', { map: leafTex });
  const L = new THREE.Mesh(leafGeo, leafM), Rl = new THREE.Mesh(leafGeo, leafM);
  L.position.set(-1.5, 0, YARD + 0.05); Rl.position.set(1.5, 0, YARD + 0.05); Rl.rotation.y = Math.PI; add(L, yard); add(Rl, yard);
  S.gate = { open: (k) => { L.rotation.y = -k * 1.9; Rl.rotation.y = Math.PI + k * 1.9; } }; S.gate.open(0);
  // cloth bunting over the gate (not a marigold garland: nothing that reads as a ritual)
  const flagCols = ['#c8473a', '#e3b23c', '#3d7cbf', '#3f8a5c', '#f6ead6'].map((c) => std(c, { side: THREE.DoubleSide }));
  const pennant = new THREE.BufferGeometry(); pennant.setAttribute('position', new THREE.Float32BufferAttribute([-0.11, 0, 0, 0.11, 0, 0, 0, -0.26, 0], 3)); pennant.computeVertexNormals();
  for (let i = 0; i <= 12; i++) { const u = i / 12, x = -1.5 + 3 * u, y = 4.2 - 0.45 * Math.sin(Math.PI * u); const m = new THREE.Mesh(pennant, flagCols[i % 5]); m.position.set(x, y, YARD - 0.32); add(m, yard, false); }
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(9)].map((_, i) => new THREE.Vector3(-1.6 + 3.2 * i / 8, 4.2 - 0.47 * Math.sin(Math.PI * i / 8), YARD - 0.32))), 24, 0.012, 5), std('#d8c49a')); add(cord, yard, false);
  // the neem tree in the north-east corner
  const tree = new THREE.Group(); tree.position.set(4.3, 0, -4.2); yard.add(tree);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 3.2, 10), std('#6e4a30')); trunk.position.y = 1.6; add(trunk, tree);
  const leafM2 = [std('#4f9a47'), std('#3f8a3d'), std('#5daa52')];
  for (let i = 0; i < 14; i++) { const r = 0.7 + R() * 0.6, b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafM2[i % 3]); b.position.set((R() - 0.5) * 2.6, 3.4 + R() * 1.6, (R() - 0.5) * 2.4); b.scale.y = 0.8; add(b, tree); }
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.15, 0.45, 20), SAND2); plinth.position.y = 0.22; add(plinth, tree);
  // the dressing, so the house is lived in (the sets were bare next to the reference): a painted band along the floor
  // line, potted plants along the arcade, a washing line of coloured cloth across the upper floor, lanterns in the
  // arcade's arches, durries on the veranda floor
  const bandTex = canvasTex(512, 64, (g, w, h) => {
    g.fillStyle = '#f6ead6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f6fb0'; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x + 32, 6); g.lineTo(x + 58, 32); g.lineTo(x + 32, 58); g.lineTo(x + 6, 32); g.closePath(); g.fill(); }
    g.fillStyle = '#c8473a'; for (let x = 0; x < w; x += 64) { g.beginPath(); g.arc(x + 32, 32, 8, 0, 7); g.fill(); }
    g.fillStyle = '#7b4a2a'; g.fillRect(0, 0, w, 4); g.fillRect(0, h - 4, w, 4);
  }, { repeat: true }); bandTex.repeat.set(6, 1);
  const BAND = std('#ffffff', { map: bandTex });
  for (const g of [north, east, west, south]) box(2 * YARD + 1.2, 0.36, 0.04, BAND, 0, 3.96, 0.42, g, false);
  const potM = std('#b4562e'), leafM3 = std('#3f8a3d'), leafM4 = std('#5daa52');
  const plant = (x, z, s = 1) => {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(s); yard.add(p);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.42, 14), potM); pot.position.y = 0.21; add(pot, p);
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24 + 0.08 * (i % 2), 0), i % 2 ? leafM3 : leafM4); b.position.set(Math.cos(i * 1.3) * 0.16, 0.55 + 0.12 * (i % 3), Math.sin(i * 1.3) * 0.16); add(b, p); }
  };
  for (const x of [-3.0, 0, 3.0]) plant(x, -YARD + 0.75, 1.0);
  plant(-1.9, YARD - 0.6, 0.9); plant(1.9, YARD - 0.6, 0.9); plant(YARD - 0.7, 4.6, 1.1);
  const lineY = 5.2, lineZ = -1.0;
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2 * YARD, 5), std('#d8c49a')); rope.rotation.z = Math.PI / 2; rope.position.set(0, lineY, lineZ); add(rope, yard, false);
  ['#c8473a', '#e3b23c', '#3d7cbf', '#d65f8e', '#3f8a5c', '#f6ead6', '#7a4ea0'].forEach((c, i) => {
    const w = 0.7 + (i % 3) * 0.25, h = 0.8 + (i % 2) * 0.5, cloth = box(w, h, 0.01, std(c, { side: THREE.DoubleSide }), -4.6 + i * 1.5, lineY - h / 2, lineZ, yard, true);
    cloth.rotation.z = (i % 2 ? 1 : -1) * 0.02;
  });
  const lampM = std('#ffe2a6', { emissive: '#ffb347', emissiveIntensity: 0.6 }); S.yardLamps = [];
  for (const x of [-4.5, -1.5, 1.5, 4.5]) { const l = box(0.18, 0.26, 0.18, lampM, x, 2.75, -YARD + 0.1, yard, false); S.yardLamps.push(l); box(0.012, 0.5, 0.012, DARK, x, 3.13, -YARD + 0.1, yard, false); }
  const durrie = canvasTex(256, 128, (g, w, h) => { const cols = ['#c8473a', '#e3b23c', '#2f6fb0', '#f6ead6']; for (let y = 0; y < h; y += 16) { g.fillStyle = cols[(y / 16) % 4]; g.fillRect(0, y, w, 16); } });
  for (const x of [-3, 3]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), std('#ffffff', { map: durrie })); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.008, -YARD - 1.3); add(d, yard, false); }

  // a charpai leaning on the east wall, pots and a broom
  const cotLean = makeCot(THREE, std); cotLean.rotation.set(-1.25, 0.2, 0); cotLean.position.set(YARD - 0.4, 0.95, 2.6); cotLean.rotation.order = 'YXZ'; yard.add(cotLean);

  // the chowki: a low wooden table under the white cloth, where the judge lays the sticks (frame 0, the demo, the dawn)
  S.chowki = new THREE.Group(); S.chowki.position.set(-3.45, 0, -1.7); yard.add(S.chowki);
  box(0.58, 0.07, 0.84, WOOD, 0, 0.385, 0, S.chowki);
  for (const [x, z] of [[-0.25, -0.38], [0.25, -0.38], [-0.25, 0.38], [0.25, 0.38]]) box(0.07, 0.36, 0.07, WOOD, x, 0.18, z, S.chowki);
  const cl = P.cloth(0.84, 0.62); cl.rotation.z = Math.PI / 2; cl.position.y = 0.432; S.chowki.add(cl);
  S.chowkiTop = 0.44;

  // ------------------------------------------------------------------ the five cots for the night (shown at night)
  S.cots = [];
  const cotG = group('cots');
  for (let i = 0; i < 5; i++) { const c = makeCot(THREE, std); c.rotation.y = Math.PI / 2; c.position.set(-3.2 + i * 1.6, 0, 0.6); cotG.add(c); S.cots.push(c); }

  // ------------------------------------------------------------------ the town around the house (rooftops; the top-down)
  const town = group('town'), RT = seeded(77);
  const roofCols = ['#e2a66b', '#efc18d', '#d99a63', '#f2d2a8', '#e8b07a', '#cf8f5b', '#f6ead6', '#dfa06c'];
  for (let gx = -6; gx <= 6; gx++) for (let gz = -6; gz <= 6; gz++) {
    const cx = gx * 15, cz = gz * 15;
    if (Math.abs(gx) <= 0 && Math.abs(gz) <= 0) continue;                                // the house itself
    if (gx === 0 && gz > 0) continue;                                                    // the street south of the gate
    if (Math.hypot(cx, cz) > 92) continue;                                               // inside the city wall
    const n = 2 + Math.floor(RT() * 3);
    for (let k = 0; k < n; k++) {
      const w = 4 + RT() * 6, d = 4 + RT() * 6, h = 3.5 + RT() * 6, x = cx + (RT() - 0.5) * 7, z = cz + (RT() - 0.5) * 7;
      const m = box(w, h, d, std(roofCols[Math.floor(RT() * roofCols.length)]), x, h / 2, z, town, true);
      if (RT() < 0.25) box(w * 0.4, 1.8, d * 0.4, LIME, x + w * 0.2, h + 0.9, z - d * 0.2, town, true);   // a rooftop room
    }
  }
  // the house's own roof terraces and the outer walls round the yard
  for (const [x, z, w, d] of [[0, -9, 15, 6], [0, 9, 15, 6], [-9, 0, 6, 12], [9, 0, 6, 12]]) box(w, 7.6, d, std('#e2a66b'), x, 3.8, z, town, true);
  // the city wall: a ring of wall segments with round towers
  const wallM = std('#d8945c');
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * Math.PI * 2, x = Math.sin(a) * 100, z = Math.cos(a) * 100;
    if (Math.abs(a) < 0.05 || Math.abs(a - Math.PI * 2) < 0.05) continue;                // the gap for the city gate at +z
    const seg = box(16, 9, 2.5, wallM, x, 4.5, z, town, true); seg.rotation.y = a;
    if (i % 4 === 0) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 12, 14), wallM); tw.position.set(x, 6, z); add(tw, town); }
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), std('#c9935f')); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; add(ground, scene, false);

  // ------------------------------------------------------------------ the street to the city gate (+z from the house gate)
  const street = group('street');
  const sRoad = new THREE.Mesh(new THREE.PlaneGeometry(8, STREET.z1 - STREET.z0 + 30), std('#d4a676')); sRoad.rotation.x = -Math.PI / 2; sRoad.position.set(0, 0.005, (STREET.z0 + STREET.z1) / 2); add(sRoad, street, false);
  for (const s of [-1, 1]) for (let z = STREET.z0 + 2; z < STREET.z1 - 4; z += 7) {
    const h = 5 + R() * 4, w = 6.4, col = roofCols[Math.floor(R() * roofCols.length)];
    const f = new THREE.Group(); f.position.set(s * 4.6, 0, z + 3.2); f.rotation.y = -s * Math.PI / 2; street.add(f);
    add(archWall(6.8, h, [[0, 1.4, 2.4, R() < 0.5]], std(col), 0.4), f);
    const sh = box(0.9, 1.3, 0.05, R() < 0.5 ? BLUE : GREEN, 1.8, h - 2.0, 0.05, f, false);
    if (R() < 0.5) { const aw = box(2.2, 0.08, 1.2, std(['#c8473a', '#3d7cbf', '#e3b23c'][Math.floor(R() * 3)]), 0, 2.7, 0.55, f); aw.rotation.x = 0.25; }
  }
  // the city gate: a tall arch between two round towers, the sky through it
  const cg = new THREE.Group(); cg.position.set(0, 0, STREET.z1); street.add(cg);
  add(archWall(16, 12, [[0, 5, 8.5, true]], wallM, 2.5), cg);
  for (const x of [-7.5, 7.5]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.4, 15, 16), wallM); tw.position.set(x, 7.5, -1.2); add(tw, cg); const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.2, 1.0, 16), wallM); cap.position.set(x, 15.4, -1.2); add(cap, cg); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; box(1.0, 1.0, 0.8, wallM, x + Math.cos(a) * 3.0, 16.4, -1.2 + Math.sin(a) * 3.0, cg); } }

  // ------------------------------------------------------------------ the merchant's room: the jewel box (far off at -x)
  const room = group('room'); room.position.set(ROOM.x, 0, ROOM.z);
  const rw = archWall(6, 4, [[0, 1.2, 2.2, true]], std('#9c3b2e'), 0.4); rw.position.z = -1.5; add(rw, room);   // a red wall with a niche
  const niche = box(1.2, 2.2, 0.1, std('#5a1e18'), 0, 1.1, -1.85, room, false);
  const rug = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7a1b26'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e3b23c'; g.lineWidth = 10; g.strokeRect(18, 18, w - 36, h - 36); g.strokeStyle = '#1f3a6b'; g.lineWidth = 6; g.strokeRect(40, 40, w - 80, h - 80); g.fillStyle = '#e3b23c'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w / 2, h / 2, 12 + i * 14, 0, 7); g.lineWidth = 3; g.strokeStyle = i % 2 ? '#e3b23c' : '#f6ead6'; g.stroke(); } });
  const rugM = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), std('#ffffff', { map: rug })); rugM.rotation.x = -Math.PI / 2; rugM.position.y = 0.01; add(rugM, room, false);
  const tbl = box(0.9, 0.36, 0.6, WOOD, 0, 0.18, 0, room);
  S.box = P.jewelBox(); S.box.position.set(0, 0.36, 0); room.add(S.box); S.box.userData.lid.rotation.x = -1.9;
  S.boxNecklace = P.necklace(1); S.boxNecklace.rotation.x = -Math.PI / 2; S.boxNecklace.position.set(0, 0.36 + 0.095, -0.02); room.add(S.boxNecklace);
  // a lantern on the table (a box of glass in a brass frame: a lamp, not a ritual one)
  const brass = std('#d9a13c', { metalness: 0.5, roughness: 0.4 });
  box(0.14, 0.02, 0.14, brass, 0.55, 0.37, -0.1, room); box(0.12, 0.02, 0.12, brass, 0.55, 0.57, -0.1, room);
  box(0.1, 0.18, 0.1, std('#ffe2a6', { emissive: '#ffb347', emissiveIntensity: 2.2, transparent: true, opacity: 0.9 }), 0.55, 0.47, -0.1, room, false);
  for (const [dx, dz] of [[-0.06, -0.06], [0.06, -0.06], [-0.06, 0.06], [0.06, 0.06]]) box(0.012, 0.2, 0.012, brass, 0.55 + dx, 0.47, -0.1 + dz, room);
  const roomLight = new THREE.PointLight('#ffb36b', 3.5, 6, 1.6); roomLight.position.set(0.6, 0.9, 0.2); room.add(roomLight); S.roomLight = roomLight;

  // ------------------------------------------------------------------ the cell (far off at +x)
  const cell = group('cell'); cell.position.set(CELL.x, 0, CELL.z);
  const cellM = std('#8c7a66');
  box(4, 3.4, 0.3, cellM, 0, 1.7, -1.6, cell); box(0.3, 3.4, 3.2, cellM, -1.85, 1.7, 0, cell); box(0.3, 3.4, 3.2, cellM, 1.85, 1.7, 0, cell);
  const cellFloor = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.4), std('#6f604f')); cellFloor.rotation.x = -Math.PI / 2; add(cellFloor, cell, false);
  const win = box(0.6, 0.5, 0.35, std('#fff4d8', { emissive: '#fff1cf', emissiveIntensity: 1.2 }), 0.9, 2.7, -1.6, cell, false);
  // the front: a wall with a doorway, and the barred door on a hinge at the doorway's left post (S.bars.rotation.y: 0 shut)
  box(1.1, 3.4, 0.3, cellM, -1.35, 1.7, 1.6, cell); box(1.1, 3.4, 0.3, cellM, 1.35, 1.7, 1.6, cell); box(1.6, 0.8, 0.3, cellM, 0, 3.0, 1.6, cell);
  S.bars = new THREE.Group(); S.bars.position.set(-0.8, 0, 1.45); cell.add(S.bars);
  const ironM = std('#3b3633', { metalness: 0.6, roughness: 0.5 });
  for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 8), ironM); b.position.set(0.1 + i * 0.2, 1.28, 0); add(b, S.bars); }
  for (const y of [0.2, 1.3, 2.45]) box(1.6, 0.08, 0.06, ironM, 0.8, y, 0, S.bars);
  const straw = new THREE.Mesh(new THREE.CircleGeometry(0.7, 20), std('#c9a45a')); straw.rotation.x = -Math.PI / 2; straw.scale.set(1.2, 0.7, 1); straw.position.set(-0.8, 0.01, -0.9); add(straw, cell, false);
  return S;
}

// a charpai: a wooden frame on four legs, a rope-woven bed
export function makeCot(THREE, std) {
  const g = new THREE.Group(), wood = std('#8a5a32'), rope = std('#e6d3a6');
  const L = 1.9, Wd = 0.85, H = 0.42;
  for (const [x, z] of [[-L / 2, -Wd / 2], [L / 2, -Wd / 2], [-L / 2, Wd / 2], [L / 2, Wd / 2]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, H, 8), wood); leg.position.set(x, H / 2, z); leg.castShadow = true; g.add(leg); }
  for (const z of [-Wd / 2, Wd / 2]) { const r = new THREE.Mesh(new THREE.BoxGeometry(L + 0.1, 0.07, 0.07), wood); r.position.set(0, H, z); r.castShadow = true; g.add(r); }
  for (const x of [-L / 2, L / 2]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, Wd + 0.1), wood); r.position.set(x, H, 0); r.castShadow = true; g.add(r); }
  const weave = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.04, Wd - 0.04), rope); weave.rotation.x = -Math.PI / 2; weave.position.y = H + 0.005; weave.receiveShadow = true; g.add(weave);
  return g;
}
