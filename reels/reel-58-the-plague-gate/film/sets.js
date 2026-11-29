// sets.js: reel 58's world, built in three.js. Our own design: a small walled hill town in the 1300s, no real place.
// Axes (metres): x runs along the south wall (east is +x); z runs out from it (the road and the countryside are z > 0,
// the town inside the walls is z < 0); y is up. The gate is at x = 0 in the south wall (z = 0); its passage runs along z.
// Look (HQ's brief): toon-like: flat colours with soft steps of light (MeshToonMaterial with a soft ramp), crisp shadows;
// the outlines come from the stage's depth pass, so geometry is kept to clean boxes, prisms and smooth round shapes.
import { canvasTex, seeded } from 'stage3d';

export const WALL = { z: 0, t: 2.6, h: 8.5 }, GATE = { w: 4.2, h: 5.6 }, TOWN = { x0: -34, x1: 34, z0: -58 }, ROOM = [300, -300];

export function buildSet(st, THREE) {
  const { scene } = st;
  const S = { torches: [], flames: [], clouds: [], smoke: [], props: {} };
  const R = seeded(58);
  // the toon ramp: three soft steps of light (shade, mid, lit), interpolated linearly between 32 texels
  const ramp = new Uint8Array(32 * 4);
  for (let i = 0; i < 32; i++) { const u = i / 31, v = u < 0.3 ? 0.42 : u < 0.4 ? 0.42 + (u - 0.3) / 0.1 * 0.33 : u < 0.62 ? 0.75 : u < 0.7 ? 0.75 + (u - 0.62) / 0.08 * 0.25 : 1.0; const b = Math.round(v * 255); ramp.set([b, b, b, 255], i * 4); }
  const grad = new THREE.DataTexture(ramp, 32, 1, THREE.RGBAFormat); grad.minFilter = grad.magFilter = THREE.LinearFilter; grad.needsUpdate = true;
  const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...o });
  S.toon = toon;
  const add = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; scene.add(m); return m; };
  const box = (w, h, d, m, x, y, z, ry = 0, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; return add(o, cast); };

  // ------------------------------------------------------------------ textures (soft, so the outlines carry the drawing)
  const stoneTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = (r % 2) * -40; while (x < w) { const bw = 70 + R() * 60; g.fillStyle = `rgba(150,120,80,${0.04 + R() * 0.07})`; g.fillRect(x + 3, r * rh + 3, bw - 6, rh - 6); x += bw; }
      g.fillStyle = 'rgba(120,90,60,0.28)'; g.fillRect(0, r * rh, w, 3);
    }
    for (let r = 0; r < rows; r++) { let x = (r % 2) * -40 + 70; while (x < w) { g.fillStyle = 'rgba(120,90,60,0.22)'; g.fillRect(x, r * rh, 3, rh); x += 70 + ((x * 7) % 60); } }
  }, { repeat: true });
  const stone = (col, rx, ry) => { const t = stoneTex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return toon(col, { map: t }); };
  const grassTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { const x = R() * w, y = R() * h; g.strokeStyle = `rgba(40,110,30,${0.08 + R() * 0.12})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 6, y - 6 - R() * 8); g.stroke(); }
    for (let k = 0; k < 18; k++) { g.fillStyle = `rgba(255,255,200,${0.05 + R() * 0.05})`; g.beginPath(); g.ellipse(R() * w, R() * h, 30 + R() * 50, 14 + R() * 20, R() * 3, 0, Math.PI * 2); g.fill(); }
  }, { repeat: true }); grassTex.repeat.set(30, 30);
  const dirtTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(120,80,40,${0.05 + R() * 0.08})`; g.beginPath(); g.ellipse(R() * w, R() * h, 2 + R() * 5, 2 + R() * 4, 0, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = 'rgba(110,70,35,0.18)'; g.lineWidth = 10; for (const x of [0.36, 0.64]) { g.beginPath(); g.moveTo(x * w, 0); g.lineTo(x * w, h); g.stroke(); }   // wheel ruts
  }, { repeat: true }); dirtTex.repeat.set(1, 12);

  // ------------------------------------------------------------------ the ground: grass, the road out of the gate, the street inside
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), toon('#8cc84b', { map: grassTex })); ground.rotation.x = -Math.PI / 2; add(ground, false);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 140), toon('#dcae6e', { map: dirtTex })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, 72); add(road, false);
  const paveTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(110,90,70,0.3)'; g.lineWidth = 3; for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 32) % 2 * 24; x < w; x += 48) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } }, { repeat: true });
  paveTex.repeat.set(16, 16);
  const pave = new THREE.Mesh(new THREE.PlaneGeometry(TOWN.x1 - TOWN.x0, -TOWN.z0), toon('#d9c7a6', { map: paveTex })); pave.rotation.x = -Math.PI / 2; pave.position.set(0, 0.015, TOWN.z0 / 2); add(pave, false);

  // ------------------------------------------------------------------ the walls: four sides, merlons on top, corner towers
  const wallMat = stone('#ecd6a4', 6, 2), towerMat = stone('#e6cd98', 2, 4), darkMat = toon('#3a2c2a');
  const merlons = (x0, x1, z, y, along = 'x') => { for (let s = x0 + 0.6; s < x1 - 0.5; s += 2.0) { if (along === 'x') box(1.2, 1.1, WALL.t, wallMat, s, y + 0.55, z); else box(WALL.t, 1.1, 1.2, wallMat, z, y + 0.55, s); } };
  const wallX = (x0, x1, z) => { box(x1 - x0, WALL.h, WALL.t, wallMat, (x0 + x1) / 2, WALL.h / 2, z); merlons(x0, x1, z + WALL.t / 2 - 0.35, WALL.h); };
  const wallZ = (z0, z1, x) => { box(WALL.t, WALL.h, z1 - z0, wallMat, x, WALL.h / 2, (z0 + z1) / 2); merlons(z0, z1, x, WALL.h, 'z'); };
  // the south wall, with the gatehouse's gap in the middle (x = -8.5 .. 8.5)
  wallX(TOWN.x0, -8.5, 0); wallX(8.5, TOWN.x1, 0);
  wallZ(TOWN.z0, 0, TOWN.x0); wallZ(TOWN.z0, 0, TOWN.x1); wallX(TOWN.x0, TOWN.x1, TOWN.z0);
  const tower = (x, z, w, h, mat = towerMat, roof = false) => {
    box(w, h, w, mat, x, h / 2, z);
    box(w + 0.5, 0.5, w + 0.5, mat, x, h + 0.25, z);                                                     // the corbel band
    for (const s of [-1, 1]) for (let k = -1; k <= 1; k += 2) { box(1.1, 1.1, 0.9, mat, x + k * (w / 2 - 0.3), h + 1.05, z + s * (w / 2 - 0.2)); box(0.9, 1.1, 1.1, mat, x + s * (w / 2 - 0.2), h + 1.05, z + k * (w / 2 - 0.3)); }
    for (const yy of [h * 0.45, h * 0.7]) box(0.22, 1.1, 0.1, darkMat, x, yy, z + w / 2 + 0.01, 0, false);  // arrow slits
    if (roof) { const r = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, w * 0.9, 4, 1), toon('#d4572c')); r.rotation.y = Math.PI / 4; r.position.set(x, h + 0.5 + w * 0.45, z); add(r); }
  };
  for (const [x, z] of [[TOWN.x0, 0], [TOWN.x1, 0], [TOWN.x0, TOWN.z0], [TOWN.x1, TOWN.z0]]) tower(x, z, 5, 11.5);

  // ------------------------------------------------------------------ the gatehouse: two square towers and the arch between
  const GH = 12.5;
  tower(-6.2, 0.6, 5.6, GH, towerMat, true); tower(6.2, 0.6, 5.6, GH, towerMat, true);
  {
    // the block over the gate, with the arch cut through it (a Shape with an arched hole, extruded through the wall)
    const w = 7.2, h = WALL.h + 1.2, sh = new THREE.Shape();
    sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(-w / 2, h); sh.closePath();
    const hole = new THREE.Path(), gw = GATE.w / 2, spring = GATE.h - gw;
    hole.moveTo(-gw, 0); hole.lineTo(gw, 0); hole.lineTo(gw, spring); hole.absarc(0, spring, gw, 0, Math.PI, false); hole.lineTo(-gw, 0);
    sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: WALL.t + 0.6, bevelEnabled: false, curveSegments: 24 });
    geo.translate(0, 0, -(WALL.t + 0.6) / 2);
    const arch = new THREE.Mesh(geo, stone('#ead2a0', 2, 2)); arch.position.set(0, 0.006, 0.3); add(arch);   // 6 mm up: the hole's floor at the grass's own height flickered
    merlons(-w / 2, w / 2, 0.3 + (WALL.t + 0.6) / 2 - 0.35, h);
    // the arch's ring of voussoirs, a little proud of the face
    const ring = new THREE.Mesh(new THREE.TorusGeometry(gw + 0.35, 0.32, 6, 24, Math.PI), toon('#d9bb84')); ring.position.set(0, spring, 0.3 + (WALL.t + 0.6) / 2 + 0.05); add(ring);
    // the doors, swung open inward, and the portcullis raised into the arch's top
    const plank = canvasTex(256, 512, (g, ww, hh) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, ww, hh); g.fillStyle = 'rgba(70,40,20,0.35)'; for (let x = 0; x < ww; x += 51) g.fillRect(x, 0, 5, hh); g.fillStyle = 'rgba(60,60,70,0.55)'; for (const y of [0.15, 0.5, 0.85]) g.fillRect(0, y * hh, ww, 22); });
    const doorMat = toon('#9a6337', { map: plank });
    for (const s of [-1, 1]) { const d = box(gw, GATE.h - 0.6, 0.22, doorMat, s * (gw + 0.2), (GATE.h - 0.6) / 2, -1.6, s * 1.25); d.position.x = s * (gw - 0.1); d.position.z = -1.9; }
    const bars = new THREE.Group();
    for (let k = -4; k <= 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), toon('#4a4440')); b.position.set(k * 0.45, 0, 0); bars.add(b); b.castShadow = true; }
    for (const y of [-0.8, 0, 0.8]) { const b = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.1, 0.12), toon('#4a4440')); b.position.set(0, y, 0); bars.add(b); }
    bars.position.set(0, GATE.h - 0.6, 0.2); scene.add(bars); S.portcullis = bars;
  }
  // banners: the city's arms (a white tower on blue) hanging from both gate towers
  const bannerTex = canvasTex(256, 640, (g, w, h) => {
    g.fillStyle = '#2f5fae'; g.fillRect(0, 0, w, h); g.fillStyle = '#244a8a'; g.fillRect(w * 0.62, 0, w * 0.38, h);
    g.fillStyle = '#f4efe2'; const x = w / 2 - 50, y = h * 0.32; g.fillRect(x, y, 100, 150); for (let k = 0; k < 3; k++) g.fillRect(x + k * 40 - 4, y - 26, 28, 30);
    g.fillStyle = '#244a8a'; g.fillRect(w / 2 - 14, y + 90, 28, 60);
    g.fillStyle = '#d9a233'; g.fillRect(0, 0, w, 26);
    g.fillStyle = '#2f5fae'; g.beginPath(); g.moveTo(0, h - 80); g.lineTo(w / 2, h); g.lineTo(w, h - 80); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.clearRect(0, 0, 0, 0);
  });
  bannerTex.colorSpace = THREE.SRGBColorSpace;
  for (const s of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(1.6, 4.0, 1, 8); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.sin((p.getY(i) + 2) * 1.6));                   // a gentle hang
    const b = new THREE.Mesh(geo, toon('#ffffff', { map: bannerTex, side: THREE.DoubleSide, alphaTest: 0.5 }));
    b.position.set(s * 6.2, GH - 3.0, 0.6 + 2.8 + 0.06); add(b);
  }
  // the notice by the gate: a board in the city's own words (readable in its close-up)
  const notice = canvasTex(768, 512, (g, w, h) => {
    g.fillStyle = '#e8d6ad'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3a22'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18);
    g.fillStyle = '#2a1d16'; g.textAlign = 'center'; g.font = '700 86px Fraunces'; g.fillText('PLAGUE', w / 2, 140);
    g.font = '600 50px Fraunces'; g.fillText('is on the road.', w / 2, 220);
    g.font = '600 46px Fraunces'; g.fillText('No stranger enters', w / 2, 320); g.fillText("without the guard's leave.", w / 2, 380);
    g.fillStyle = '#9a2a2a'; g.beginPath(); g.arc(w - 110, h - 90, 44, 0, Math.PI * 2); g.fill();
  });
  S.props.notice = box(1.9, 1.27, 0.08, toon('#ffffff', { map: notice }), -2.9 - 0.95 - 0.15, 2.4, 0.3 + (WALL.t + 0.6) / 2 + 0.05, 0, false);
  S.props.notice.material.map.colorSpace = THREE.SRGBColorSpace;

  // ------------------------------------------------------------------ the town inside: houses, a square, the bell tower
  const WALLS = ['#f3e4c4', '#eccf9e', '#f6efe0', '#e8b98a', '#efd8b0', '#e2c49a'], ROOFS = ['#e0582a', '#d24a22', '#ea6e34', '#c95128', '#e6763e'], SHUT = ['#3f8a5a', '#2f6fa0', '#3f8a5a', '#8a3f3f'];
  const roofGeo = (w, d, h) => {                                                                       // a gabled roof, ridge along x, eaves over the walls
    const z = d / 2 + 0.3, sh = new THREE.Shape(); sh.moveTo(-z, 0); sh.lineTo(z, 0); sh.lineTo(0, h); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: w + 0.5, bevelEnabled: false }); g.translate(0, 0, -(w + 0.5) / 2); g.rotateY(Math.PI / 2); return g;
  };

  // a window: the opening between two open shutters; by night the opening glows (its emissive map is the opening alone)
  const winTex = (shut) => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b3140'; g.fillRect(36, 18, 56, 92); g.fillStyle = shut; g.fillRect(4, 18, 28, 92); g.fillRect(96, 18, 28, 92); g.fillStyle = 'rgba(0,0,0,0.2)'; for (const x of [12, 22, 104, 114]) g.fillRect(x, 22, 3, 84); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(62, 18, 4, 92); });
  const winGlow = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(36, 18, 56, 92); });
  S.panes = [];
  const house = (x, z, w, d, h, ry, i) => {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; scene.add(grp);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(WALLS[i % WALLS.length])); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; grp.add(m);
    const r = new THREE.Mesh(roofGeo(w, d, 1.6 + d * 0.12), toon(ROOFS[i % ROOFS.length])); r.position.y = h; r.castShadow = r.receiveShadow = true; grp.add(r);
    // windows with shutters on the two long faces, a door on the front
    const wt = winTex(SHUT[i % SHUT.length]);
    for (const s of [-1, 1]) for (let k = 0; k < Math.max(1, Math.floor(w / 2.6)); k++) for (let f = 0; f < Math.max(1, Math.floor(h / 3)); f++) {
      const lit = R() < 0.55, mt = toon('#ffffff', { map: wt, emissive: '#ffb45e', emissiveMap: winGlow, emissiveIntensity: 0 });
      if (lit) S.panes.push(mt);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), mt); pl.position.set(-w / 2 + 1.3 + k * 2.6, 2.3 + f * 3, s * (d / 2 + 0.02)); if (s < 0) pl.rotation.y = Math.PI; grp.add(pl);
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.12), toon('#7a4a2a')); door.position.set(w / 2 - 1.0, 1.0, d / 2 + 0.03); grp.add(door);
    return grp;
  };
  // the town: the main street runs north from the gate (|x| < 4.6), a cross street at z = -44, the square at z -24..-38
  // (x -12..16); every other 7.5 x 8 m plot holds a house, packed as medieval towns were (read from above, it is all roofs)
  let hi = 0;
  for (let z = -6; z > TOWN.z0 + 5; z -= 8) for (let x = TOWN.x0 + 6; x < TOWN.x1 - 4; x += 7.5) {
    const cx = x + 3.75;
    if (Math.abs(cx) < 7.5) continue;                                                                   // the main street
    if (z < -22 && z > -40 && cx > -14 && cx < 18) continue;                                            // the square
    if (Math.abs(z + 46) < 3.5) continue;                                                               // the cross street
    const along = Math.abs(cx) < 13 ? true : R() < 0.5;                                                  // houses on the main street face it
    const w = 6.2 + R() * 1.2, d = 5.6 + R() * 1.2, h = 4.5 + R() * 5;
    const px = Math.abs(cx) < 13 ? Math.sign(cx) * (4.6 + d / 2) : cx + (R() - 0.5) * 0.8;
    house(px, z + (R() - 0.5) * 0.8, w, d, h, along ? -Math.sign(cx) * Math.PI / 2 : (R() < 0.5 ? 0 : Math.PI), hi++);
  }
  // the square: the bell tower and the well
  {
    const bt = new THREE.Group(); bt.position.set(8, 0, -31); scene.add(bt);
    const m = new THREE.Mesh(new THREE.BoxGeometry(4, 20, 4), toon('#ecd6a4', { map: stoneTex })); m.position.y = 10; m.castShadow = m.receiveShadow = true; bt.add(m);
    // the belfry, open on all four sides (corner piers, a floor, a lintel and the dark underside of the roof), so the bell is seen
    const bm = toon('#e2c38e');
    for (const [dx, dz] of [[1.8, 1.8], [1.8, -1.8], [-1.8, 1.8], [-1.8, -1.8]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.2, 0.8), bm); p.position.set(dx, 21.6, dz); p.castShadow = true; bt.add(p); }
    for (const y of [20.15, 23.05]) { const sl = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.3, 4.4), bm); sl.position.y = y; sl.castShadow = true; bt.add(sl); }
    const under = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.05, 3.6), toon('#2a2024')); under.position.y = 22.88; bt.add(under);
    // the bell hangs from its headstock and swings from there (film.js swings it on the tolls)
    const pivot = new THREE.Group(); pivot.position.set(0, 22.5, 0.7); bt.add(pivot);   // toward the square's side: from the aerial at dusk the lintel hides the belfry's middle
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 1.2, 16), toon('#c48a2c')); bell.position.y = -0.75; bell.castShadow = true; pivot.add(bell); S.bell = pivot;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(3.4, 4.2, 4), toon('#c84a26')); cap.position.y = 25.3; cap.rotation.y = Math.PI / 4; cap.castShadow = true; bt.add(cap);
    S.belltower = bt;
    const well = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.0, 20), toon('#d9c7a6', { map: stoneTex })); well.position.set(-3, 0.5, -30); add(well);
  }

  // ------------------------------------------------------------------ the countryside: cypresses, olives, hills, a far village
  const cypress = (x, z, h) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), toon('#2f6b3a')); m.scale.set(0.85, h / 2, 0.85); m.position.set(x, h / 2, z); add(m); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.8), toon('#6a4a2a')); t.position.set(x, 0.3, z); add(t); };
  const olive = (x, z, s) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.35 * s, 2.2 * s, 8), toon('#7a5a3a')); t.position.set(x, 1.1 * s, z); add(t);
    for (const [dx, dy, dz, r] of [[0, 2.6, 0, 1.5], [1.0, 2.3, 0.3, 1.1], [-1.0, 2.4, -0.2, 1.15], [0.2, 3.1, -0.6, 1.0]]) { const c = new THREE.Mesh(new THREE.SphereGeometry(r * s, 18, 12), toon('#8fae5a')); c.position.set(x + dx * s, dy * s, z + dz * s); add(c); }
  };
  for (const [x, z, h] of [[-5.5, 9, 6.5], [-7, 14, 7.5], [6.5, 11, 7], [8.5, 17, 6], [-9, 24, 8], [10, 28, 7.5], [-4.5, 34, 6], [5, 40, 7]]) cypress(x, z, h);
  for (const [x, z, s] of [[-14, 12, 1.1], [15, 16, 1.2], [-18, 26, 1.0], [19, 34, 1.15], [-12, 44, 1.0], [24, 8, 1.1]]) olive(x, z, s);
  for (const [x, z, rx, ry, rz, c] of [[-90, 170, 90, 22, 50, '#7fb84a'], [60, 190, 110, 28, 60, '#8cc153'], [-10, 240, 140, 40, 70, '#9cc865'], [140, 150, 80, 18, 40, '#86bd4f']]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), toon(c)); m.scale.set(rx, ry, rz); m.position.set(x, -ry * 0.25, z); add(m, false);
  }
  // the village down the road, to the east, where the plague already is (far off: a few roofs and a thin column of smoke)
  for (let k = 0; k < 6; k++) house(70 + k * 5.5 + R() * 2, 120 + R() * 8, 4.5, 4.5, 3.5, R() * 0.4, k + 3);
  const smokeTex = canvasTex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  for (let k = 0; k < 10; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: '#8a8580', transparent: true, depthWrite: false, opacity: 0.6, fog: true })); S.smoke.push(s); scene.add(s); }
  S.smokeAt = [84, 4, 124];

  // ------------------------------------------------------------------ the sky's clouds: flat cartoon puffs, far away
  const cloudTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#ffffff';
    for (const [x, y, r] of [[120, 170, 70], [200, 130, 90], [300, 120, 80], [380, 160, 70], [250, 180, 80], [430, 190, 50], [70, 200, 45]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = 'rgba(160,190,230,0.45)'; g.fillRect(0, 205, w, 60);
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; g.fillRect(0, 0, w, 240);
  });
  for (const [x, y, z, s] of [[-60, 70, 230, 70], [70, 85, 260, 90], [10, 110, 300, 80], [-130, 60, 160, 60], [150, 75, 200, 70], [-20, 95, -260, 90], [90, 80, -220, 70]]) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(s, s / 2), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false, color: '#ffffff' }));
    c.position.set(x, y, z); c.lookAt(0, y * 0.6, 0); scene.add(c); S.clouds.push(c);
  }
  // ------------------------------------------------------------------ the guard's sandglass, on a ledge by the arch (the pick's countdown)
  {
    const sg = new THREE.Group(); S.sandglass = sg; scene.add(sg);
    const wood = toon('#7a5230'), glass = new THREE.MeshBasicMaterial({ color: '#cfe8f5', transparent: true, opacity: 0.28, depthWrite: false });
    for (const y of [0, 0.34]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.025, 20), wood); p.position.y = y; p.castShadow = true; sg.add(p); }
    for (const a of [0, 2.094, 4.189]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.34, 6), wood); r.position.set(Math.cos(a) * 0.09, 0.17, Math.sin(a) * 0.09); sg.add(r); }
    const bulb = (y, flip) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.15, 20, 1, true), glass); m.position.y = y; if (flip) m.rotation.x = Math.PI; sg.add(m); };
    bulb(0.09, true); bulb(0.25, false);
    const sandMat = toon('#e2b45c');
    S.sandTop = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 20), sandMat); S.sandTop.rotation.x = Math.PI; sg.add(S.sandTop);
    S.sandBot = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.1, 20), sandMat); sg.add(S.sandBot);
    S.sandStream = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), sandMat); S.sandStream.position.y = 0.11; sg.add(S.sandStream);
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.45), toon('#9a6337')); ledge.position.set(0, -0.5, 0); ledge.castShadow = ledge.receiveShadow = true; sg.add(ledge);
    sg.position.set(2.55, 1.0, 2.35);
    // level: 1 full on top .. 0 run out (film.js sets it every frame)
    S.setSand = (k) => {
      k = Math.min(1, Math.max(0, k));
      S.sandTop.visible = k > 0.01; S.sandTop.scale.set(Math.sqrt(k) * 1.0 + 0.001, k + 0.001, Math.sqrt(k) * 1.0 + 0.001); S.sandTop.position.y = 0.19 + 0.06 * k;
      S.sandBot.scale.set(Math.sqrt(1 - k) + 0.001, (1 - k) + 0.001, Math.sqrt(1 - k) + 0.001); S.sandBot.position.y = 0.0125 + 0.05 * (1 - k);
      S.sandStream.visible = k > 0.01 && k < 0.999;
    };
    S.setSand(1);
  }

  // ------------------------------------------------------------------ the camp outside the walls (the month, then the forty days)
  {
    const camp = new THREE.Group(); S.camp = camp; scene.add(camp); camp.visible = false;
    // a fire: a ring of stones, logs, flames (glowing sprites, animated by film.js)
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, st = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), toon('#9b948a')); st.scale.y = 0.7; st.position.set(Math.cos(a) * 0.45, 0.07, Math.sin(a) * 0.45); camp.add(st); }
    for (const a of [0.3, 1.9, 3.6]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), toon('#6a4426')); lg.rotation.set(Math.PI / 2, 0, a); lg.position.y = 0.1; camp.add(lg); }
    const flameTex = canvasTex(64, 128, (g, w, h) => { const r = g.createRadialGradient(32, 86, 2, 32, 76, 48); r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(0.4, 'rgba(255,190,70,0.95)'); r.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = r; g.beginPath(); g.ellipse(32, 76, 22, 50, 0, 0, Math.PI * 2); g.fill(); });
    S.campFlames = [];
    for (let k = 0; k < 4; k++) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, color: '#ffffff', transparent: true, depthWrite: false })); f.position.set((k - 1.5) * 0.12, 0.35, (k % 2) * 0.1 - 0.05); f.scale.set(0.35, 0.7, 1); camp.add(f); S.campFlames.push(f); }
    S.campLight = new THREE.PointLight('#ffb35a', 0, 6, 1.8); S.campLight.position.set(0, 0.6, 0); camp.add(S.campLight);
    // a cloth on the grass with the merchant's sacks untied and their grain spread to air in the sun
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), toon('#e8dcc0')); cloth.rotation.x = -Math.PI / 2; cloth.position.set(-2.6, 0.035, 0.4); cloth.receiveShadow = true; camp.add(cloth);
    for (const [x, z, r] of [[-3.3, 0.1, 0.34], [-2.6, 0.75, 0.3], [-1.9, 0.0, 0.36]]) { const pile = new THREE.Mesh(new THREE.ConeGeometry(r, r * 0.75, 24), toon('#e2b45c')); pile.position.set(x, r * 0.375 + 0.035, z); pile.castShadow = pile.receiveShadow = true; camp.add(pile); }   // grain heaped to air in the sun
    S.campSacks = [];
    for (const [x, z, r] of [[-3.6, 0.8, 0.4], [-1.6, 0.85, -0.3]]) { const sk = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10), toon('#c9a46a')); sk.scale.set(1, 0.55, 0.8); sk.rotation.y = r; sk.position.set(x, 0.14, z); sk.castShadow = true; camp.add(sk); S.campSacks.push(sk); }
    // a tally post: a board on a stake (its marks are drawn by film.js on a canvas)
    const tallyC = document.createElement('canvas'); tallyC.width = 512; tallyC.height = 320; S.tallyC = tallyC;
    S.tallyTex = new THREE.CanvasTexture(tallyC); S.tallyTex.colorSpace = THREE.SRGBColorSpace;
    const tb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.75, 0.06), toon('#ffffff', { map: S.tallyTex })); tb.position.set(2.2, 1.45, -0.6); tb.castShadow = true; camp.add(tb); S.tallyBoard = tb;
    const stake = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), toon('#7a5230')); stake.position.set(2.2, 0.75, -0.66); camp.add(stake); S.tallyStake = stake;
    // a little tent of sacking
    const tent = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.6, 4, 1), toon('#cdb68a')); tent.position.set(-4.6, 0.8, -1.2); tent.rotation.y = Math.PI / 4; tent.castShadow = tent.receiveShadow = true; camp.add(tent);
    camp.position.set(0.6, 0, 8.2);
  }
  // ------------------------------------------------------------------ the tailor's shop: one room, built away from the town
  // (at ROOM), seen only in its own shots: a cutaway corner with a shuttered window, shelves of cloth, the cutting table
  {
    const [rx, rz] = ROOM, room = new THREE.Group(); room.position.set(rx, 0, rz); scene.add(room); S.room = room;
    const wallT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(140,110,80,${0.04 + R() * 0.05})`; g.beginPath(); g.ellipse(R() * w, R() * h, 10 + R() * 30, 6 + R() * 16, R() * 3, 0, Math.PI * 2); g.fill(); } }, { repeat: true });
    wallT.repeat.set(3, 2);
    const rb = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; room.add(o); return o; };
    const floorT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(80,50,30,0.25)'; for (let y = 0; y < h; y += 42) g.fillRect(0, y, w, 4); }, { repeat: true }); floorT.repeat.set(3, 3);
    rb(9, 0.2, 7, toon('#b88a5a', { map: floorT }), 0, -0.1, 0);                                           // the floorboards
    rb(9, 4.2, 0.3, toon('#e9d9b8', { map: wallT }), 0, 2.1, -3.5);                                        // the back wall
    rb(0.3, 4.2, 7, toon('#e2cfa8', { map: wallT }), -4.5, 2.1, 0);                                        // the side wall
    rb(9, 0.3, 7, toon('#7a5232'), 0, 4.35, 0);                                                            // the ceiling (keeps the moon out)
    for (const x of [-3, -1, 1, 3]) rb(0.3, 0.32, 7, toon('#5e3e24'), x, 4.05, 0);                          // beams
    // the window in the back wall, shutters half closed: the night outside is a deep blue
    rb(1.6, 1.8, 0.05, new THREE.MeshBasicMaterial({ color: '#1e2a55' }), 1.8, 2.3, -3.32);
    S.shutL = rb(0.8, 1.8, 0.08, toon('#3f8a5a'), 1.4, 2.3, -3.25); S.shutR = rb(0.8, 1.8, 0.08, toon('#3f8a5a'), 2.2, 2.3, -3.25);
    // shelves with bolts of cloth
    for (const [y, cols] of [[1.2, ['#c23b4a', '#2f6fae', '#e8b84a', '#3f8a5a']], [2.2, ['#6a3f9a', '#e2c49a', '#c2662a', '#9fd0ef']], [3.2, ['#2f6fae', '#c23b4a', '#efe4cc']]]) {
      rb(3.6, 0.08, 0.6, toon('#8a5a34'), -2.2, y, -3.1);
      cols.forEach((c, i) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 16), toon(c)); b.rotation.x = Math.PI / 2; b.position.set(-3.6 + i * 0.78, y + 0.24, -3.05); b.castShadow = true; room.add(b); });
    }
    // the cutting table, and on it the merchant's cloth, unrolled (a bright red bolt with gold stripes, in soft folds)
    rb(3.4, 0.14, 1.6, toon('#9a6a3c'), 0.2, 1.0, -0.6);
    for (const [x, z] of [[-1.4, -1.3], [1.8, -1.3], [-1.4, 0.1], [1.8, 0.1]]) rb(0.14, 1.0, 0.14, toon('#7a5230'), x, 0.5, z);
    const clothT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c23b4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8b84a'; for (let y = 0; y < h; y += 128) g.fillRect(0, y + 40, w, 26); g.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 2, h); });
    clothT.colorSpace = THREE.SRGBColorSpace;
    const cg = new THREE.PlaneGeometry(2.6, 1.3, 40, 20), cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i); cp.setZ(i, 0.035 * Math.sin(x * 7.0 + Math.sin(y * 3)) + 0.02 * Math.sin(y * 9)); }
    cg.computeVertexNormals();
    const cloth = new THREE.Mesh(cg, toon('#ffffff', { map: clothT, side: THREE.DoubleSide })); cloth.rotation.x = -Math.PI / 2; cloth.position.set(0.1, 1.11, -0.6); cloth.receiveShadow = true; room.add(cloth); S.cloth = cloth;
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.3, 24), toon('#ffffff', { map: clothT })); roll.rotation.x = Math.PI / 2; roll.position.set(1.5, 1.25, -0.6); roll.castShadow = true; room.add(roll);
    // the candle on the table: wax, a flame (a glowing sprite) and its light
    rb(0.09, 0.28, 0.09, toon('#f3ead2'), -1.0, 1.21, -1.0);
    const flameT = canvasTex(64, 128, (g, w, h) => { const r = g.createRadialGradient(32, 80, 2, 32, 70, 46); r.addColorStop(0, 'rgba(255,255,230,1)'); r.addColorStop(0.35, 'rgba(255,200,90,0.95)'); r.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = r; g.beginPath(); g.ellipse(32, 72, 18, 44, 0, 0, Math.PI * 2); g.fill(); });
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameT, color: '#ffffff', transparent: true, depthWrite: false })); flame.scale.set(0.09, 0.18, 1); flame.position.set(-1.0, 1.43, -1.0); room.add(flame); S.flames.push(flame);
    const candle = new THREE.PointLight('#ffb35a', 0, 9, 1.6); candle.position.set(-1.0, 1.5, -1.0); candle.castShadow = true; candle.shadow.mapSize.set(1024, 1024); candle.shadow.bias = -0.002; room.add(candle); S.candle = candle;
    // scissors on the cloth
    const sc = new THREE.Group(); sc.position.set(-0.6, 1.14, -0.3); sc.rotation.y = 0.5; room.add(sc);
    for (const s of [-1, 1]) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.015, 0.04), toon('#c9d1d8')); bl.position.set(0.12, 0, s * 0.02); bl.rotation.y = s * 0.12; sc.add(bl); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 16), toon('#5a5f66')); ring.rotation.x = Math.PI / 2; ring.position.set(-0.14, 0, s * 0.05); sc.add(ring); }
  }
  return S;
}
