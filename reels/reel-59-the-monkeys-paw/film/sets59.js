// sets59.js: reel 59's world, built in three.js. Our own design: an English cottage around 1900 at the end of a lane,
// a factory down the road, a churchyard on a far hill. The toon material (a three-step ramp) and the way of building
// with boxes, prisms and canvas textures follow reel 58's sets.js; everything here is new.
// Axes (metres): y up. THE COTTAGE is at the origin; its ground floor is the parlour (x -3.2..3.2, z -2.6..2.6, 2.8 m
// high). Its FRONT faces +x: the front door is in the parlour's right wall (x = 3.2, z = 0.5) and opens on the real
// garden path, the gate (x = 8), the lane (x 9..13, running along z) and the street lamp across it (x = 14.2), so
// the last shot through the door shows the same lane. Down the lane: the factory far off at +z, the churchyard's hill
// at -z (the signpost at the gate points both ways). The fireplace is on the parlour's back wall (z = -2.6), the
// stairs climb the back wall toward the front (x 0.4 -> 3.1), the window is in the left wall (x = -3.2).
// THE BEDROOM, THE GEARS and THE GRAVE are small sets of their own, far off (BED, GEAR, GRAVE), each seen only in its
// own shots. The parlour's near wall (z = 2.6) and its ceiling can be hidden for a wide (S.cut).
import { canvasTex, seeded } from 'stage3d';

export const BED = [60, 0], GEAR = [-120, 0], GRAVE = [0, -260];

export function buildSet(st, THREE) {
  const { scene } = st;
  const S = { flames: [], fogCards: [], groups: {}, props: {}, lights: {}, dust: [] };
  const R = seeded(59);
  // the toon ramp: three soft steps of light (shade, mid, lit), as in reel 58
  const ramp = new Uint8Array(32 * 4);
  for (let i = 0; i < 32; i++) { const u = i / 31, v = u < 0.3 ? 0.42 : u < 0.4 ? 0.42 + (u - 0.3) / 0.1 * 0.33 : u < 0.62 ? 0.75 : u < 0.7 ? 0.75 + (u - 0.62) / 0.08 * 0.25 : 1.0; const b = Math.round(v * 255); ramp.set([b, b, b, 255], i * 4); }
  const grad = new THREE.DataTexture(ramp, 32, 1, THREE.RGBAFormat); grad.minFilter = grad.magFilter = THREE.LinearFilter; grad.needsUpdate = true;
  const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...o });
  S.toon = toon;
  const put = (parent, m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; parent.add(m); return m; };
  const boxIn = (parent) => (w, h, d, m, x, y, z, ry = 0, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; return put(parent, o, cast); };
  const grp = (name, x = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); S.groups[name] = g; return g; };
  const tex = (w, h, paint, rx = 1, ry = 1) => { const t = canvasTex(w, h, paint, { repeat: true }); t.repeat.set(rx, ry); return t; };
  const cloneTex = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; };

  // ------------------------------------------------------------------ textures (soft, so the outlines carry the drawing)
  const planks = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) { g.fillStyle = `rgba(90,55,30,${0.05 + R() * 0.08})`; g.fillRect(x + 2, 0, 60, h); g.fillStyle = 'rgba(60,35,20,0.35)'; g.fillRect(x, 0, 3, h); for (let y = (x * 7) % 200; y < h; y += 260) g.fillRect(x, y, 64, 3); }
    for (let k = 0; k < 40; k++) { g.strokeStyle = 'rgba(80,50,30,0.12)'; g.lineWidth = 2; const x = R() * w; g.beginPath(); g.moveTo(x, R() * h); g.lineTo(x + 2, R() * h); g.stroke(); }
  });
  const paper = tex(256, 256, (g, w, h) => {                       // wallpaper: a faint diamond trellis with small flowers
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,90,60,0.16)'; g.lineWidth = 3;
    for (let k = -2; k < 4; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128 + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k * 128 + 256, 0); g.lineTo(k * 128, 256); g.stroke(); }
    for (const [x, y] of [[0, 0], [128, 128], [256, 0], [0, 256], [256, 256]]) { g.fillStyle = 'rgba(150,70,60,0.22)'; g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill(); }
  });
  const stoneT = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 9; r++) { let x = (r % 2) * -30; const rh = h / 9; while (x < w) { const bw = 50 + R() * 50; g.fillStyle = `rgba(110,100,90,${0.06 + R() * 0.1})`; g.beginPath(); g.roundRect(x + 4, r * rh + 4, bw - 8, rh - 8, 8); g.fill(); x += bw; } }
  });
  const brickT = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) { for (let x = (r % 2) * -32; x < w; x += 64) { g.fillStyle = `rgba(120,40,20,${0.08 + R() * 0.12})`; g.fillRect(x + 3, r * 32 + 3, 58, 26); } }
  });
  const grassT = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 700; k++) { const x = R() * w, y = R() * h; g.strokeStyle = `rgba(40,100,30,${0.08 + R() * 0.12})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 6, y - 6 - R() * 8); g.stroke(); }
  }, 40, 40);
  const dirtT = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(110,80,50,${0.05 + R() * 0.08})`; g.beginPath(); g.ellipse(R() * w, R() * h, 3 + R() * 6, 2 + R() * 4, 0, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = 'rgba(100,70,40,0.2)'; g.lineWidth = 12; for (const x of [0.33, 0.67]) { g.beginPath(); g.moveTo(x * w, 0); g.lineTo(x * w, h); g.stroke(); }
  }, 1, 30);
  const quilt = tex(512, 512, (g, w, h) => {                       // a patchwork quilt
    const cols = ['#c9584a', '#e8c070', '#5f8a6a', '#e8dcc4', '#6a7fae', '#d98a5a'];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = cols[(x * 3 + y * 5) % cols.length]; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = 'rgba(60,40,30,0.4)'; g.lineWidth = 3; g.strokeRect(x * 64, y * 64, 64, 64); }
  });
  const rugT = canvasTex(512, 320, (g, w, h) => {
    g.fillStyle = '#9a3a32'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e0b060'; g.lineWidth = 16; g.strokeRect(20, 20, w - 40, h - 40);
    g.strokeStyle = '#3a5a6a'; g.lineWidth = 10; g.strokeRect(50, 50, w - 100, h - 100);
    g.fillStyle = '#e0b060'; g.beginPath(); g.moveTo(w / 2, 90); g.lineTo(w / 2 + 120, h / 2); g.lineTo(w / 2, h - 90); g.lineTo(w / 2 - 120, h / 2); g.closePath(); g.fill();
  });

  // ================================================================== THE COTTAGE
  const C = grp('cottage');
  const cb = boxIn(C);
  const wallMat = toon('#9fb08a', { map: cloneTex(paper, 6, 2) }), wallMat2 = toon('#9fb08a', { map: cloneTex(paper, 5, 2) });
  const dado = toon('#6a4630'), floorMat = toon('#a5774c', { map: cloneTex(planks, 3, 3) });
  // floor, rug
  cb(6.6, 0.1, 5.4, floorMat, 0, -0.05, 0, 0, false);
  { const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), toon('#ffffff', { map: rugT })); rug.rotation.x = -Math.PI / 2; rug.position.set(-1.1, 0.006, -1.0); put(C, rug, false); }
  // the room carried on toward the lens for the parlour's wide (its camera stands past the front wall): floor, ceiling,
  // beams and side walls out to z 7.6, shown only in that shot (film.js), so no edge of the set shows at the frame's top or foot
  {
    const ext = new THREE.Group(); C.add(ext); S.parlourExt = ext; ext.visible = false;
    const add = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); put(ext, o, false); };
    add(6.6, 0.1, 4.9, floorMat, 0, -0.05, 5.15);
    add(6.6, 0.12, 4.9, toon('#e8dcc4'), 0, 2.8 + 0.06, 5.15);
    for (const x of [-2.2, -0.6, 1.0, 2.4]) add(0.2, 0.22, 4.9, toon('#5a3a26'), x, 2.8 - 0.11, 5.15);
    add(0.2, 2.8, 4.9, wallMat, -3.3, 1.4, 5.15); add(0.2, 2.8, 4.9, wallMat, 3.3, 1.4, 5.15);
  }
  // walls (interior faces): back with the chimney breast, left with the window, right with the front door, front (hideable)
  const H = 2.8;
  S.parlour = { back: [], near: [], ceiling: [], ext: S.parlourExt };
  // back wall z = -2.6, in pieces round the chimney breast (x -2.2..-0.2)
  S.parlour.back.push(cb(6.6, H, 0.2, wallMat, 0, H / 2, -2.7));
  cb(6.6, 0.9, 0.05, dado, 0, 0.45, -2.58, 0, false);
  // the chimney breast: stone, proud of the wall, the fire's opening, the hearth, the mantel
  const chim = toon('#d9cbb0', { map: cloneTex(stoneT, 2, 3) });
  // the breast in pieces round the opening (x -1.68..-0.72, y 0..0.82), so the fire sits in a real recess
  cb(0.52, 0.82, 0.42, chim, -1.94, 0.41, -2.39); cb(0.52, 0.82, 0.42, chim, -0.46, 0.41, -2.39);
  cb(2.0, H - 0.82, 0.42, chim, -1.2, 0.82 + (H - 0.82) / 2, -2.39);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.82, 0.05), toon('#1c110d')); back.position.set(-1.2, 0.41, -2.58); put(C, back, false);
  for (const sx of [-1, 1]) { const side = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.82, 0.42), toon('#2a1a12')); side.position.set(-1.2 + sx * 0.47, 0.41, -2.39); put(C, side, false); }
  cb(1.4, 0.06, 0.6, toon('#8a8378'), -1.2, 0.03, -1.95, 0, false);                                       // the hearth stone
  cb(2.3, 0.1, 0.42, toon('#6a4630'), -1.2, 1.26, -2.2);                                                   // the mantel shelf
  cb(0.12, 0.82, 0.12, toon('#4a3a32'), -1.72, 0.41, -2.15); cb(0.12, 0.82, 0.12, toon('#4a3a32'), -0.68, 0.41, -2.15);
  // the grate and the coals (the coals glow: emissive, its strength set per shot)
  cb(0.8, 0.06, 0.3, toon('#2a2220'), -1.2, 0.18, -2.38);
  S.coals = toon('#3a1a10', { emissive: '#ff5a1a', emissiveIntensity: 1.2 });
  for (let k = 0; k < 9; k++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07 + R() * 0.03), S.coals); c.position.set(-1.5 + k * 0.075, 0.24 + R() * 0.05, -2.38 + (R() - 0.5) * 0.12); put(C, c, false, false); }
  for (const a of [0.4, -0.5]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.62, 8), toon('#5a3a22')); lg.rotation.set(0, 0, Math.PI / 2 + a * 0.3); lg.position.set(-1.2, 0.3, -2.36 + a * 0.04); put(C, lg, false); }
  // the fire's flames: drawn cards, flickered by film.js (each faces the camera)
  const flameTex = canvasTex(128, 256, (g, w, h) => {
    const body = (s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(w / 2, h * (1 - s)); g.bezierCurveTo(w * 0.95, h * 0.55, w * 0.9, h * 0.95, w / 2, h * 0.98); g.bezierCurveTo(w * 0.1, h * 0.95, w * 0.05, h * 0.55, w / 2, h * (1 - s)); g.fill(); };
    body(0.98, '#ff6a1e'); body(0.7, '#ffb23a'); body(0.42, '#fff2b0');
  });
  S.fireFlames = [];
  for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.44), new THREE.MeshBasicMaterial({ map: flameTex, transparent: true, depthWrite: false, fog: false })); f.position.set(-1.45 + k * 0.12, 0.42, -2.34 + (k % 2) * 0.04); f.renderOrder = 2; C.add(f); S.fireFlames.push(f); }
  // on the mantel: the clock (its face a canvas film.js redraws), two candlesticks, Tom's portrait
  S.clockC = document.createElement('canvas'); S.clockC.width = 512; S.clockC.height = 512;
  S.clockTex = new THREE.CanvasTexture(S.clockC); S.clockTex.colorSpace = THREE.SRGBColorSpace;
  const clock = new THREE.Group(); clock.position.set(-1.88, 1.31, -2.25); C.add(clock); S.props.clock = clock;
  { const caseM = toon('#5a3a26'); const b = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.18), caseM); b.position.y = 0.15; put(clock, b);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.18, 28, 1, false, -Math.PI / 2, Math.PI), caseM); top.rotation.set(Math.PI / 2, 0, 0); top.position.y = 0.3; put(clock, top);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.22), toon('#3a2418')); foot.position.y = 0.02; put(clock, foot);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.135, 32), new THREE.MeshLambertMaterial({ map: S.clockTex, emissive: '#ffffff', emissiveMap: S.clockTex, emissiveIntensity: 0.3 })); face.position.set(0, 0.3, 0.095); put(clock, face, false); S.props.clockFace = face;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 32), toon('#c9a040')); rim.position.set(0, 0.3, 0.096); put(clock, rim, false); }
  for (const x of [-2.12, -0.32]) { const cs = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.26, 12), toon('#c9a040')); cs.position.set(x, 1.44, -2.2); put(C, cs); const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 10), toon('#f2ead2')); cw.position.set(x, 1.65, -2.2); put(C, cw); }
  // the walls either side
  // the left wall in pieces round the window's opening (z -0.55..0.55, y 0.9..2.2), so the moon shines through it
  S.parlour.left = [cb(0.2, H, 2.05, wallMat2, -3.3, H / 2, -1.625), cb(0.2, H, 2.05, wallMat2, -3.3, H / 2, 1.625),
    cb(0.2, 0.9, 1.1, wallMat2, -3.3, 0.45, 0), cb(0.2, H - 2.2, 1.1, wallMat2, -3.3, 2.2 + (H - 2.2) / 2, 0)];
  cb(0.05, 0.9, 5.4, dado, -3.18, 0.45, 0, 0, false);
  S.parlour.right = [];
  // the right (front) wall, with the door's opening at z 0.0..1.0 (door 1.0 x 2.1)
  const DZ = 0.5, DW = 1.0, DH = 2.1;
  S.parlour.right.push(cb(0.2, H, 2.6 - (DZ + DW / 2) + 0.0, wallMat2, 3.3, H / 2, (2.6 + DZ + DW / 2) / 2));
  S.parlour.right.push(cb(0.2, H, (DZ - DW / 2) + 2.6, wallMat2, 3.3, H / 2, (DZ - DW / 2 - 2.6) / 2));
  S.parlour.right.push(cb(0.2, H - DH, DW, wallMat2, 3.3, DH + (H - DH) / 2, DZ));
  cb(0.05, 0.9, 2.6 - (DZ + DW / 2), dado, 3.18, 0.45, (2.6 + DZ + DW / 2) / 2, 0, false);
  cb(0.05, 0.9, (DZ - DW / 2) + 2.6, dado, 3.18, 0.45, (DZ - DW / 2 - 2.6) / 2, 0, false);
  // the near wall (hidden for wides) and the ceiling with its beams
  S.parlour.near.push(cb(6.6, H, 0.2, wallMat, 0, H / 2, 2.7));
  S.parlour.ceiling.push(cb(6.6, 0.12, 5.4, toon('#e8dcc4'), 0, H + 0.06, 0, 0, false));
  for (const x of [-2.2, -0.6, 1.0, 2.4]) S.parlour.ceiling.push(cb(0.2, 0.22, 5.4, toon('#5a3a26'), x, H - 0.11, 0, 0, false));
  // the window in the left wall: frame, glass (night beyond), curtains; rain on the glass is a canvas film.js redraws
  {
    const wz = 0, ww = 1.1, wh = 1.3, wy = 1.55;
    S.rainC = document.createElement('canvas'); S.rainC.width = 256; S.rainC.height = 320;
    S.rainTex = new THREE.CanvasTexture(S.rainC); S.rainTex.colorSpace = THREE.SRGBColorSpace;
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: S.rainTex, fog: false }));
    glass.rotation.y = Math.PI / 2; glass.position.set(-3.19, wy, wz); C.add(glass); S.props.windowGlass = glass;
    const fr = toon('#efe6d2');
    cb(0.08, 0.08, ww + 0.16, fr, -3.17, wy + wh / 2 + 0.04, wz); cb(0.08, 0.08, ww + 0.16, fr, -3.17, wy - wh / 2 - 0.04, wz);
    cb(0.08, wh, 0.08, fr, -3.17, wy, wz - ww / 2 - 0.04); cb(0.08, wh, 0.08, fr, -3.17, wy, wz + ww / 2 + 0.04);
    cb(0.06, wh, 0.05, fr, -3.17, wy, wz); cb(0.06, 0.05, ww, fr, -3.17, wy, wz);
    cb(0.22, 0.06, ww + 0.4, toon('#6a4630'), -3.1, wy - wh / 2 - 0.08, wz);                                  // the sill
    for (const s of [-1, 1]) cb(0.08, wh + 0.5, 0.36, toon('#a83a36'), -3.12, wy + 0.1, wz + s * (ww / 2 + 0.22));   // curtains
  }
  // the front door: planks, painted green, hung on the hinge at z = DZ - DW/2 so it swings open inward (film.js sets
  // S.door.rotation.y); the bolts: top (out of reach), bottom; the chain; the latch
  {
    const hinge = new THREE.Group(); hinge.position.set(3.22, 0, DZ - DW / 2); C.add(hinge); S.door = hinge;
    const doorT = tex(256, 512, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(20,40,25,0.4)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 5, h); g.fillStyle = 'rgba(20,40,25,0.3)'; for (const y of [0.12, 0.5, 0.86]) g.fillRect(0, y * h, w, 26); });
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.07, DH, DW), toon('#46805a', { map: doorT })); d.position.set(0, DH / 2, DW / 2); put(hinge, d);
    const iron = toon('#2a2628');
    // the top bolt: a slide in a keeper, high up (y 1.95) on the latch side; S.boltTop slides along z (film.js)
    const keepT = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.1), iron); keepT.position.set(-0.06, 1.95, DW - 0.06); put(hinge, keepT);
    const boltT = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.36), toon('#d8dce4', { emissive: '#8a9ab8', emissiveIntensity: 0.35 })); boltT.position.set(-0.07, 1.95, DW - 0.2); put(hinge, boltT); S.boltTop = boltT;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), toon('#d8dce4', { emissive: '#8a9ab8', emissiveIntensity: 0.35 })); knob.position.set(-0.11, 1.95, DW - 0.26); put(hinge, knob); S.boltKnob = knob;
    const boltB = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.3), toon('#8a8a90')); boltB.position.set(-0.07, 0.15, DW - 0.18); put(hinge, boltB); S.boltBot = boltB;
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.16), iron); latch.position.set(-0.07, 1.0, DW - 0.14); put(hinge, latch);
    // the knob and the letterbox, brass, catching the moonlight (HQ's gate 4: the door must read as a door at a glance)
    const brass = toon('#d6aa4a', { emissive: '#8a6a24', emissiveIntensity: 0.55 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), brass); stem.rotation.z = Math.PI / 2; stem.position.set(-0.06, 1.0, DW - 0.13); put(hinge, stem);
    const knobB = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), brass); knobB.position.set(-0.095, 1.0, DW - 0.13); put(hinge, knobB);
    const lb = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.08, 0.32), brass); lb.position.set(-0.042, 0.86, DW / 2); put(hinge, lb);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.25), toon('#120c08')); slot.position.set(-0.046, 0.86, DW / 2); put(hinge, slot);
    // the chain: a few links from the door to the frame
    for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.007, 6, 10), iron); l.position.set(-0.07, 1.42 - Math.sin(k / 5 * Math.PI) * 0.05, DW - 0.02 + k * 0.035); l.rotation.y = k % 2 ? Math.PI / 2 : 0; put(hinge, l, false); }
    // the frame
    const fr = toon('#5a3a26');
    cb(0.26, 0.1, DW + 0.2, fr, 3.25, DH + 0.05, DZ); cb(0.26, DH, 0.1, fr, 3.25, DH / 2, DZ - DW / 2 - 0.05); cb(0.26, DH, 0.1, fr, 3.25, DH / 2, DZ + DW / 2 + 0.05);
    // the fanlight above the door: moonlight comes through it at night
    const fan = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.3), new THREE.MeshBasicMaterial({ color: '#5a78b0', fog: false })); fan.rotation.y = -Math.PI / 2; fan.position.set(3.19, DH + 0.35, DZ); C.add(fan); S.props.fanlight = fan;
    // the street lamp's light in the gap under the door, and its spill on the floorboards (film.js shows it at night)
    {
      const glow = new THREE.Group(); C.add(glow); S.props.doorGlow = glow;
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.014, DW - 0.04), new THREE.MeshBasicMaterial({ color: '#ffd27a', fog: false, transparent: true }));
      line.position.set(3.2, 0.007, DZ); glow.add(line);
      const sc = document.createElement('canvas'); sc.width = 64; sc.height = 8; const sg = sc.getContext('2d');
      const gr = sg.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,190,100,0)'); gr.addColorStop(0.75, 'rgba(255,190,100,0.35)'); gr.addColorStop(1, 'rgba(255,205,120,0.85)');
      sg.fillStyle = gr; sg.fillRect(0, 0, 64, 8);
      const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
      const spill = new THREE.Mesh(new THREE.PlaneGeometry(0.55, DW - 0.02), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      spill.rotation.x = -Math.PI / 2; spill.position.set(3.19 - 0.275, 0.004, DZ); glow.add(spill);
    }
    // the coat hook by the door, with Tom's blue cap on it (after he's gone, it hangs there)
    cb(0.05, 0.05, 0.4, fr, 3.16, 1.7, DZ + 0.95);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon('#3a5a8c')); cap.scale.set(1, 0.55, 1.15); cap.rotation.z = Math.PI / 2; cap.position.set(3.12, 1.62, DZ + 0.95); put(C, cap); S.props.tomCap = cap;
  }
  // the stairs: up the back wall from x 0.4 (foot) to x 3.1 (top, through the ceiling), z -2.6..-1.8, with a banister
  {
    const n = 12, x0 = 0.4, x1 = 3.1, run = (x1 - x0) / n, rise = H / n, sz = -2.2, sw = 0.8, wood = toon('#7a5232'), wood2 = toon('#8a6040');
    for (let i = 0; i < n; i++) { cb(run + 0.02, 0.05, sw, wood2, x0 + run * (i + 0.5), rise * (i + 1), sz); cb(0.03, rise, sw, wood, x0 + run * i + 0.01, rise * (i + 0.5), sz); }
    const strG = new THREE.BoxGeometry(Math.hypot(x1 - x0, H) + 0.2, 0.22, 0.06), str = new THREE.Mesh(strG, wood);
    str.position.set((x0 + x1) / 2, H / 2 - 0.05, sz + sw / 2 + 0.03); str.rotation.z = Math.atan2(H, x1 - x0); put(C, str);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(x1 - x0, H) + 0.3, 0.07, 0.07), wood); rail.position.set((x0 + x1) / 2 + 0.05, H / 2 + 0.9, sz + sw / 2 + 0.03); rail.rotation.z = Math.atan2(H, x1 - x0); put(C, rail);
    for (let i = 0; i <= n; i += 2) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.9, 0.04), wood); p.position.set(x0 + run * i, rise * i + 0.45, sz + sw / 2 + 0.03); put(C, p); }
    const newel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), wood); newel.position.set(x0 - 0.02, 0.55, sz + sw / 2 + 0.03); put(C, newel);
    S.stairs = { x0, x1, z: sz, rise, run, n };
  }
  // furniture: two armchairs by the fire, the table with its oil lamp, two chairs, a dresser with plates
  const armchair = (x, z, ry, col) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; C.add(g);
    const m = toon(col), md = toon('#4a2e1e');
    const b = (w, h, d, mm, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mm); o.position.set(px, py, pz); put(g, o); };
    b(0.9, 0.42, 0.85, m, 0, 0.32, 0); b(0.9, 0.75, 0.2, m, 0, 0.72, -0.35);   // (the back's top at 1.1 m: the family stands behind it) b(0.16, 0.36, 0.7, m, -0.45, 0.44, -0.06); b(0.16, 0.36, 0.7, m, 0.45, 0.44, -0.06);
    for (const [px, pz] of [[-0.38, 0.36], [0.38, 0.36], [-0.38, -0.36], [0.38, -0.36]]) b(0.08, 0.12, 0.08, md, px, 0.06, pz);
    return g;
  };
  S.props.chairL = armchair(-2.35, -1.05, 0.6, '#7a3a34');
  S.props.chairR = armchair(-0.05, -1.05, -0.6, '#3a5a6a');
  {
    const tbl = new THREE.Group(); tbl.position.set(1.15, 0, 1.0); C.add(tbl); S.props.table = tbl;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 32), toon('#6a4630')); top.position.y = 0.76; put(tbl, top);
    const cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.7, 0.3, 48, 1, true), toon('#efe6d2', { side: THREE.DoubleSide })); cloth.position.y = 0.64; put(tbl, cloth);
    const clothTop = new THREE.Mesh(new THREE.CircleGeometry(0.66, 48), toon('#f3ecdc')); clothTop.rotation.x = -Math.PI / 2; clothTop.position.y = 0.795; put(tbl, clothTop, false);   // a flat top (the cylinder's cap showed its facets)
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.62, 12), toon('#5a3a26')); leg.position.y = 0.31; put(tbl, leg);
    // the oil lamp: base, glass chimney, its glow
    const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.16, 16), toon('#c9a040')); lb.position.set(-0.2, 0.87, -0.15); put(tbl, lb);
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.24, 16), new THREE.MeshBasicMaterial({ color: '#fff0c0', fog: false })); lg.position.set(-0.2, 1.07, -0.15); tbl.add(lg); S.props.lampGlass = lg;
    S.lampPos = new THREE.Vector3(-0.2 + 1.15, 1.2, -0.15 + 1.0);                                            // the oil lamp's light (film.js's rig)
    for (const [x, z, ry] of [[0.45, 0.2, 0.6], [1.0, 0.55, -2.2]]) { const ch = new THREE.Group(); ch.position.set(x + 1.15, 0, z + 1.0); ch.rotation.y = ry; C.add(ch);
      const m = toon('#6a4630'); const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.44), m); seat.position.y = 0.46; put(ch, seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.5, 0.04), m); back.position.set(0, 0.72, -0.2); put(ch, back);
      for (const [px, pz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 0.04), m); l.position.set(px, 0.23, pz); put(ch, l); } }
  }
  // the chair she drags to the door (film.js moves it)
  {
    const ch = new THREE.Group(); C.add(ch); S.props.doorChair = ch;
    const m = toon('#6a4630'); const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.44), m); seat.position.y = 0.46; put(ch, seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.5, 0.04), m); back.position.set(0, 0.72, -0.2); put(ch, back);
    for (const [px, pz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 0.04), m); l.position.set(px, 0.23, pz); put(ch, l); }
    ch.position.set(2.0, 0, 1.9);
  }
  // the hall table by the front door, where the envelope lies (film.js puts it there)
  { const ht = new THREE.Group(); ht.position.set(2.8, 0, 1.75); C.add(ht); S.props.hallTable = ht; const m = toon('#5a3a26');
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.7), m); top.position.y = 0.78; put(ht, top);
    for (const [px, pz] of [[-0.2, -0.3], [0.2, -0.3], [-0.2, 0.3], [0.2, 0.3]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.04), m); l.position.set(px, 0.39, pz); put(ht, l); } }
  // a dresser against the near-right corner with plates (seen in the reverse shots)
  { const d = new THREE.Group(); d.position.set(-2.92, 0, 1.55); d.rotation.y = Math.PI / 2; C.add(d); const m = toon('#6a4630');   // against the left wall, out of the wides
    const lo = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.5), m); lo.position.y = 0.43; put(d, lo);
    const hi = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.25), m); hi.position.set(0, 1.4, 0.12); put(d, hi);
    for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 20), toon(k % 2 ? '#e8eef4' : '#6a8fbf')); p.rotation.x = Math.PI / 2 - 0.2; p.position.set(-0.5 + k * 0.33, 1.3, 0.0); put(d, p, false); }
    S.props.dresser = d; }
  // the exterior: the shell round the parlour, two storeys and a slate roof with its ridge along z, the chimney on the
  // back gable; the front (x = 3.45) has the door, a window, two windows upstairs; a garden path to the gate
  {
    const ext = toon('#e9dcc2', { map: cloneTex(stoneT, 4, 3) }), sh = 5.2, xf = 3.45;
    const shell = (w, h, d, x, y, z) => cb(w, h, d, ext, x, y, z);
    shell(6.9, sh, 0.25, 0, sh / 2, -2.85);
    shell(0.25, sh, 2.3, -3.45, sh / 2, -1.7); shell(0.25, sh, 2.3, -3.45, sh / 2, 1.7);                     // the side, round the window
    shell(0.25, 0.9, 1.1, -3.45, 0.45, 0); shell(0.25, sh - 2.2, 1.1, -3.45, 2.2 + (sh - 2.2) / 2, 0);
    // the front, in pieces round the door (z 0..1) and the window (z 1.5..2.3, y 0.9..2.1)
    shell(0.25, sh, 2.85 - 2.45, xf, sh / 2, 2.65); shell(0.25, sh - 2.2, 1.45, xf, 2.2 + (sh - 2.2) / 2, 1.77);
    shell(0.25, 0.9, 0.8, xf, 0.45, 1.9); shell(0.25, sh, 0.5, xf, sh / 2, 1.25);
    shell(0.25, sh - DH - 0.1, DW, xf, DH + 0.1 + (sh - DH - 0.1) / 2, DZ);
    shell(0.25, sh, 2.85 + (DZ - DW / 2), xf, sh / 2, (DZ - DW / 2 - 2.85) / 2);
    S.parlour.near.push(shell(6.9, sh, 0.25, 0, sh / 2, 2.85));
    // the front window (glows at night) and two upstairs
    S.winGlow = [];
    const pane = (x, y, z, w, h) => { const m = toon('#ffffff', { color: '#2a2f45', emissive: '#ffb45e', emissiveIntensity: 0 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.rotation.y = Math.PI / 2; p.position.set(x, y, z); C.add(p); S.winGlow.push(m);
      const fr = toon('#efe6d2'); cb(0.06, h + 0.12, 0.06, fr, x + 0.02, y, z); cb(0.06, 0.06, w, fr, x + 0.02, y, z); cb(0.1, 0.08, w + 0.2, fr, x + 0.04, y - h / 2 - 0.04, z); };
    pane(xf + 0.13, 1.5, 1.9, 0.8, 1.2); pane(xf + 0.13, 3.9, 1.6, 0.7, 0.9); pane(xf + 0.13, 3.9, -1.2, 0.7, 0.9);
    // the door's outer face (the same door seen from the garden): a second slab on the hinge, so it swings with it
    const dOut = new THREE.Mesh(new THREE.BoxGeometry(0.06, DH, DW), toon('#2f5a3e')); dOut.position.set(0.1, DH / 2, DW / 2); put(S.door, dOut);
    const knock = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 8, 16), toon('#c9a040')); knock.rotation.y = Math.PI / 2; knock.position.set(0.15, 1.45, DW / 2); put(S.door, knock);
    const step = cb(0.5, 0.14, 1.3, toon('#a8a094'), xf + 0.35, 0.07, DZ, 0, false);
    // the roof: two slate slopes with the ridge along z, gables at z = ±2.95
    const slate = tex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let x = (r % 2) * -24; x < w; x += 48) { g.fillStyle = `rgba(30,40,60,${0.1 + R() * 0.12})`; g.fillRect(x + 2, r * 32 + 2, 44, 28); } }, 6, 5);
    const roofM = toon('#5a6478', { map: slate });
    const rw = 3.9, rise = 2.3, slope = Math.hypot(rw, rise), ang = Math.atan2(rise, rw);
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(slope, 0.16, 6.3), roofM); r.position.set(s * rw / 2, sh + rise / 2, 0); r.rotation.z = -s * ang; put(C, r); }
    const gable = new THREE.Shape(); gable.moveTo(-3.45, 0); gable.lineTo(3.45, 0); gable.lineTo(0, rise); gable.closePath();
    for (const z of [-2.85, 2.85]) { const gg = new THREE.Mesh(new THREE.ExtrudeGeometry(gable, { depth: 0.25, bevelEnabled: false }), ext); gg.position.set(0, sh, z - 0.125); put(C, gg); if (z > 0) S.parlour.near.push(gg); }
    const stack = cb(0.9, 2.6, 0.9, toon('#b8a890', { map: cloneTex(brickT, 1, 2) }), -1.2, sh + rise - 0.2, -2.6);
    for (const x of [-1.4, -1.0]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.4, 12), toon('#b5622c')); pot.position.set(x, sh + rise + 1.3, -2.6); put(C, pot); }
    S.chimneyTop = new THREE.Vector3(-1.2, sh + rise + 1.6, -2.6);
  }

  // ================================================================== THE GARDEN, THE LANE, THE LAMP, THE SIGNPOST
  const O = grp('outside');
  const ob = boxIn(O);
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), toon('#79a85a', { map: grassT })); g.rotation.x = -Math.PI / 2; g.position.y = -0.02; put(O, g, false); S.ground = g; }
  { const lane = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 520), toon('#c7a37a', { map: dirtT })); lane.rotation.x = -Math.PI / 2; lane.position.set(11, 0.005, 0); put(O, lane, false); }
  { const path = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.1), toon('#b9a48a', { map: cloneTex(stoneT, 3, 1) })); path.rotation.x = -Math.PI / 2; path.position.set(5.85, 0.008, DZ); put(O, path, false); }
  // the picket fence along x = 8, a gap for the gate at the path; the gate (film.js swings it)
  {
    const white = toon('#f3eee2');
    for (let z = -7; z <= 7.6; z += 0.28) { if (Math.abs(z - DZ) < 0.6) continue; const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.95, 0.09), white); p.position.set(8, 0.47, z); put(O, p); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), white); tip.position.set(8, 1.0, z); tip.rotation.y = Math.PI / 4; put(O, tip); }
    ob(0.05, 0.07, DZ - 0.6 + 7, white, 7.96, 0.3, (-7 + DZ - 0.6) / 2); ob(0.05, 0.07, DZ - 0.6 + 7, white, 7.96, 0.75, (-7 + DZ - 0.6) / 2);
    ob(0.05, 0.07, 7.6 - (DZ + 0.6), white, 7.96, 0.3, (7.6 + DZ + 0.6) / 2); ob(0.05, 0.07, 7.6 - (DZ + 0.6), white, 7.96, 0.75, (7.6 + DZ + 0.6) / 2);
    const gate = new THREE.Group(); gate.position.set(8, 0, DZ - 0.55); O.add(gate); S.gate = gate;
    for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.08), white); p.position.set(0, 0.45, 0.12 + k * 0.28); put(gate, p); }
    for (const y of [0.25, 0.7]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 1.0), white); r.position.set(0, y, 0.55); put(gate, r); }
    for (const z of [DZ - 0.6, DZ + 0.6]) ob(0.12, 1.15, 0.12, white, 8, 0.57, z);
  }
  // hedges, a stone wall, round trees, a few far cottages
  {
    const hedgeM = toon('#4f7a3e'), treeM = toon('#5e8a44'), treeM2 = toon('#6f9a4e'), trunk = toon('#6a4a2e');
    for (const [x, z, w, d] of [[5.4, -6.8, 4.4, 0.8], [-1, -4.4, 9, 0.8], [5.4, 7.4, 4.4, 0.8], [15.5, -8, 0.9, 14], [15.5, 14, 0.9, 20]]) { const h = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, d), hedgeM); h.position.set(x, 0.6, z); h.scale.y = 1; put(O, h); }
    const tree = (x, z, s, m) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.26 * s, 2.4 * s, 8), trunk); t.position.set(x, 1.2 * s, z); put(O, t);
      for (const [dx, dy, dz, r] of [[0, 3.0, 0, 1.6], [0.9, 2.5, 0.3, 1.1], [-0.9, 2.6, -0.2, 1.2], [0.1, 3.7, -0.4, 1.0]]) { const c = new THREE.Mesh(new THREE.SphereGeometry(r * s, 16, 12), m); c.position.set(x + dx * s, dy * s, z + dz * s); put(O, c); } };
    for (const [x, z, s] of [[-6, -6, 1.2], [-7, 5, 1.0], [18, -16, 1.3], [19, 6, 1.1], [24, 30, 1.4], [5, 18, 1.2], [-2, -14, 1.3], [20, -36, 1.2]]) tree(x, z, s, (x + z) % 2 ? treeM : treeM2);
    S.tree = tree;
    // far cottages along the lane, and rolling hills
    const farC = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; O.add(g); const b = new THREE.Mesh(new THREE.BoxGeometry(5, 3.6, 4), toon('#e2d2b4')); b.position.y = 1.8; put(g, b); const r = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.2, 4), toon('#5a6478')); r.position.y = 4.7; r.rotation.y = Math.PI / 4; r.scale.z = 0.8; put(g, r); };
    for (const [x, z, ry] of [[22, 46, 0.3], [-14, 52, -0.2], [26, -52, 0.1], [-10, -60, 0.4]]) farC(x, z, ry);
    for (const [x, z, rx, ry, rz, c] of [[-120, -210, 140, 36, 90, '#6f9a52'], [130, -160, 120, 24, 80, '#7aa65a'], [-150, 120, 120, 26, 90, '#73a055'], [160, 180, 140, 30, 90, '#7aa65a']]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), toon(c)); m.scale.set(rx, ry, rz); m.position.set(x, -ry * 0.3, z); put(O, m, false);
    }
  }
  // the street lamp across the lane: an iron post, a glass lantern (its panes glow), its light (film.js flickers it)
  {
    const lamp = new THREE.Group(); lamp.position.set(9.5, 0, -0.3); O.add(lamp); S.props.lamp = lamp;      // across from the gate, by the signpost
    const iron = toon('#2a2a30');
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 3.2, 10), iron); post.position.y = 1.6; put(lamp, post);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.3, 10), iron); foot.position.y = 0.15; put(lamp, foot);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), iron); arm.position.set(-0.2, 3.1, 0); put(lamp, arm);
    S.lampPanes = new THREE.MeshBasicMaterial({ color: '#ffe7a8', fog: false });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.36, 4), S.lampPanes); glass.position.set(0, 3.4, 0); glass.rotation.y = Math.PI / 4; lamp.add(glass);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.22, 4), iron); cap.position.set(0, 3.69, 0); cap.rotation.y = Math.PI / 4; put(lamp, cap);
    S.streetPos = new THREE.Vector3(9.5, 3.3, -0.3);                                                          // the lamp's light (film.js's rig)
  }
  // the signpost at the gate's corner of the lane: CEMETERY 2 MILES one way, FACTORY the other (canvases from cast59)
  {
    const sp = new THREE.Group(); sp.position.set(8.8, 0, -1.35); O.add(sp); S.props.signpost = sp;          // just beside the gate
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), toon('#7a5232')); post.position.y = 1.3; put(sp, post);
    S.signArms = sp;   // film.js puts the two arms on (it has the cast's canvases)
  }
  // the factory down the lane (+z), far off: a brick block with a sawtooth roof and two tall chimneys, smoking
  {
    const F = new THREE.Group(); F.position.set(24, 0, 150); O.add(F); S.props.factory = F;
    const brick = toon('#b5624a', { map: cloneTex(brickT, 6, 3) });
    const b = new THREE.Mesh(new THREE.BoxGeometry(34, 9, 16), brick); b.position.y = 4.5; put(F, b);
    for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.6, 16.2), toon('#5a6478')); t.position.set(-13.6 + k * 6.8, 10.1, 0); t.rotation.z = 0.5; put(F, t); }
    for (const x of [-9, 6]) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.4, 26, 14), brick); ch.position.set(x, 13, -3); put(F, ch); }
    S.factoryTops = [new THREE.Vector3(24 - 9, 26.5, 147), new THREE.Vector3(24 + 6, 26.5, 147)];
  }
  // the churchyard's hill up the lane (-z), far off: a church with a spire, a few stones
  {
    const ch = new THREE.Group(); ch.position.set(-30, 0, -170); O.add(ch);
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), toon('#6f9a52')); hill.scale.set(60, 16, 40); hill.position.y = -4; put(ch, hill, false);
    const nave = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 5), toon('#d9cbb0')); nave.position.set(0, 14, 0); put(ch, nave);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 10, 3.2), toon('#d9cbb0')); tower.position.set(6, 16, 0); put(ch, tower);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 7, 4), toon('#5a6478')); spire.position.set(6, 24.5, 0); spire.rotation.y = Math.PI / 4; put(ch, spire);
    S.props.church = ch;
  }
  // smoke puffs (chimney, factory) and ground fog cards: soft sprites, placed by film.js
  const soft = canvasTex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.6, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  S.softTex = soft;
  S.smoke = [];
  for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#cfcfd4', transparent: true, depthWrite: false, opacity: 0.6 })); scene.add(s); S.smoke.push(s); }
  // fog banks over the lane at night: large soft planes standing across the view (film.js drifts them)
  const fogTex = canvasTex(512, 256, (g, w, h) => {
    for (let k = 0; k < 26; k++) { const x = R() * w, y = h * (0.45 + R() * 0.3), r = 40 + R() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  });
  for (let k = 0; k < 8; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(30, 6), new THREE.MeshBasicMaterial({ map: fogTex, color: '#2c3852', transparent: true, depthWrite: false, opacity: 0.0 })); f.renderOrder = 3; scene.add(f); S.fogCards.push(f); }

  // ================================================================== THE BEDROOM (its own set)
  {
    const B = grp('bedroom', BED[0], BED[1]), bb = boxIn(B);
    const rose = toon('#c9a2a0', { map: cloneTex(paper, 5, 2) }), Hb = 2.5;
    bb(6.4, 0.1, 4.6, toon('#a5774c', { map: cloneTex(planks, 3, 2) }), 0, -0.05, 0, 0, false);
    S.bedBack = bb(6.4, Hb, 0.2, rose, 0, Hb / 2, -2.4); S.bedRight = bb(0.2, Hb, 4.8, rose, 3.3, Hb / 2, 0);
    // the left wall round the window's opening (z -0.65..0.25, y 0.9..2.0): the moonlight comes in
    bb(0.2, Hb, 1.75, rose, -3.3, Hb / 2, -1.525); bb(0.2, Hb, 2.15, rose, -3.3, Hb / 2, 1.325); bb(0.2, 0.9, 0.9, rose, -3.3, 0.45, -0.2); bb(0.2, Hb - 2.0, 0.9, rose, -3.3, 2.0 + (Hb - 2.0) / 2, -0.2);
    S.bedNear = bb(6.4, Hb, 0.2, rose, 0, Hb / 2, 2.4); S.bedCeil = bb(6.4, 0.1, 4.8, toon('#e8dcc4'), 0, Hb + 0.05, 0, 0, false);
    // the bed against the back wall: frame, mattress, quilt, two pillows
    const bed = new THREE.Group(); bed.position.set(0, 0, -1.25); B.add(bed); S.bed = bed;
    const wood = toon('#5a3a26');
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.25, 0.1), wood); head.position.set(0, 0.62, -1.05); put(bed, head);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.75, 0.1), wood); foot.position.set(0, 0.38, 1.05); put(bed, foot);
    const mat = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.3, 2.0), toon('#efe6d2')); mat.position.set(0, 0.45, 0); put(bed, mat);
    const q = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.14, 1.5), toon('#ffffff', { map: quilt })); q.position.set(0, 0.66, 0.25); put(bed, q); S.quilt = q;
    for (const x of [-0.42, 0.42]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10), toon('#f4f1ea')); p.scale.set(1.2, 0.35, 0.7); p.position.set(x, 0.68, -0.78); put(bed, p); }
    // the window in the left wall (moonlight), the bedside table and the candle, the door to the landing (dark)
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshBasicMaterial({ color: '#4a6290', fog: false })); glass.rotation.y = Math.PI / 2; glass.position.set(-3.19, 1.45, -0.2); B.add(glass);
    const fr = toon('#efe6d2'); bb(0.06, 1.2, 0.06, fr, -3.17, 1.45, -0.2); bb(0.06, 0.06, 0.9, fr, -3.17, 1.45, -0.2); bb(0.2, 0.06, 1.2, wood, -3.12, 0.86, -0.2);
    for (const s of [-1, 1]) bb(0.06, 1.6, 0.3, toon('#e8dcc4'), -3.13, 1.5, -0.2 + s * 0.6);
    const tbl = bb(0.5, 0.6, 0.45, wood, 1.35, 0.3, -1.9);
    const cs = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.04, 16), toon('#c9a040')); cs.position.set(1.35, 0.62, -1.9); put(B, cs);
    S.candleStick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 12), toon('#f2ead2')); S.candleStick.position.set(1.35, 0.74, -1.9); put(B, S.candleStick);
    const cf = canvasTex(64, 128, (g, w, h) => { const r = g.createRadialGradient(32, 84, 2, 32, 72, 46); r.addColorStop(0, 'rgba(255,255,230,1)'); r.addColorStop(0.35, 'rgba(255,200,90,0.95)'); r.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = r; g.beginPath(); g.ellipse(32, 72, 18, 44, 0, 0, Math.PI * 2); g.fill(); });
    S.candleFlame = new THREE.Sprite(new THREE.SpriteMaterial({ map: cf, transparent: true, depthWrite: false, fog: false })); S.candleFlame.scale.set(0.08, 0.16, 1); S.candleFlame.position.set(1.35, 0.9, -1.9); B.add(S.candleFlame);
    S.candlePos = new THREE.Vector3(BED[0] + 1.35, 1.0, BED[1] - 1.9);                                        // the candle's light (film.js's rig)
    // the landing door: an opening in the right wall, black beyond
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.05), new THREE.MeshBasicMaterial({ color: '#0a0a10', fog: false })); dark.rotation.y = -Math.PI / 2; dark.position.set(3.19, 1.03, 1.1); B.add(dark);
    bb(0.24, 0.1, 1.15, wood, 3.25, 2.1, 1.1); bb(0.24, 2.1, 0.1, wood, 3.25, 1.05, 0.58); bb(0.24, 2.1, 0.1, wood, 3.25, 1.05, 1.62);
    // a rag rug by the bed, where the paw falls
    const rr = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), toon('#8a6a5a')); rr.rotation.x = -Math.PI / 2; rr.scale.set(1.3, 1, 1); rr.position.set(0.3, 0.006, 0.6); put(B, rr, false);
  }

  // ================================================================== THE GEARS (the factory's machines; its own set)
  {
    const G = grp('gears', GEAR[0], GEAR[1]), gb = boxIn(G);
    gb(10, 6, 0.3, toon('#a85a44', { map: cloneTex(brickT, 5, 3) }), 0, 3, -1.6);
    gb(10, 0.1, 6, toon('#5a5650'), 0, -0.05, 0, 0, false);
    const gearGeo = (r, teeth, th) => {
      const sh = new THREE.Shape(), n = teeth * 4;
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, k = i % 4, rr = (k === 1 || k === 2) ? r : r * 0.86; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y); }
      for (let s = 0; s < 5; s++) { const hole = new THREE.Path(), a0 = s / 5 * Math.PI * 2 + 0.2, a1 = a0 + 0.8; hole.absarc(0, 0, r * 0.62, a0, a1, false); hole.absarc(0, 0, r * 0.28, a1, a0, true); sh.holes.push(hole); }
      const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -th / 2); return g;
    };
    const iron = toon('#4a4a52'), iron2 = toon('#5f5a58');
    S.gears = [];
    for (const [x, y, z, r, teeth, m, dir] of [[0, 2.2, 0, 1.5, 24, iron, 1], [2.02, 3.24, 0.05, 0.8, 13, iron2, -1.846], [-1.55, 0.85, 0.25, 0.7, 11, iron2, -2.18]]) {
      const gr = new THREE.Mesh(gearGeo(r, teeth, 0.28), m); gr.position.set(x, y, z); put(G, gr); S.gears.push({ m: gr, dir, teeth });
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 16), toon('#2a2a30')); hub.rotation.x = Math.PI / 2; hub.position.set(x, y, z); put(G, hub);
    }
    // the drive belt and a frame
    gb(0.2, 4.6, 0.2, toon('#3a3a40'), -3.2, 2.3, -0.6); gb(6.8, 0.2, 0.2, toon('#3a3a40'), 0, 4.6, -0.6);
    // Tom's red scarf, caught where the two big wheels meet, its end hanging down (a ribbon of quads)
    const scarfG = new THREE.PlaneGeometry(0.16, 1.4, 1, 14), sp = scarfG.attributes.position;
    for (let i = 0; i < sp.count; i++) { const y = sp.getY(i); sp.setZ(i, 0.06 * Math.sin(y * 5)); sp.setX(i, sp.getX(i) + 0.08 * Math.sin(y * 3.2)); }
    scarfG.computeVertexNormals();
    const knitT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#d8443a'; g.fillRect(0, 0, w, h); g.fillStyle = '#b03128'; for (let y = 0; y < h; y += 24) g.fillRect(0, y, w, 6); for (let x = 0; x < w; x += 12) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x, 0, 3, h); } });
    const scarf = new THREE.Mesh(scarfG, toon('#ffffff', { map: knitT, side: THREE.DoubleSide })); scarf.position.set(1.18, 2.2, 0.2); scarf.rotation.z = 0.35; put(G, scarf); S.scarf = scarf;
    const fringe = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.12), toon('#d8443a', { side: THREE.DoubleSide })); fringe.position.set(1.0, 1.5, 0.22); fringe.rotation.z = 0.35; put(G, fringe);
  }

  // ================================================================== THE GRAVE (its own set: a hilltop churchyard in the rain)
  {
    const Gv = grp('grave', GRAVE[0], GRAVE[1]), vb = boxIn(Gv);
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), toon('#6a8a4e', { map: cloneTex(grassT, 6, 6) })); hill.scale.set(30, 6, 30); hill.position.y = -6; put(Gv, hill, false);
    // the fresh grave: a mound of dark earth and a plain wooden cross with his name
    const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), toon('#5a3e2a')); mound.scale.set(0.7, 0.28, 1.15); mound.position.set(0, 0, 0); put(Gv, mound);
    const cross = new THREE.Group(); cross.position.set(0, 0, -1.3); Gv.add(cross); S.props.cross = cross;
    const cw = toon('#8a6a46');
    const up = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.08), cw); up.position.y = 0.65; put(cross, up);
    S.crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.08), cw); S.crossBar.position.y = 1.0; put(cross, S.crossBar);
    // old stones round it, an iron railing, a bare tree
    const stoneM = toon('#9a968e');
    for (const [x, z, h, ry] of [[-2.6, -1.0, 0.9, 0.1], [2.4, -1.6, 1.1, -0.15], [-3.6, 2.2, 0.8, 0.3], [3.4, 1.8, 0.75, -0.2], [-1.2, -4.0, 1.0, 0.05], [1.6, -4.4, 0.85, -0.1]]) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.6, h, 0.16), stoneM); s.position.set(x, h / 2 - 0.05, z); s.rotation.set(0.05, ry, 0.04); put(Gv, s);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 16, 1, false, 0, Math.PI), stoneM); top.rotation.order = 'YZX'; top.rotation.set(Math.PI / 2, ry, Math.PI / 2); top.position.set(x, h - 0.05, z); put(Gv, top);   // the half-disc in the stone's face, round side up
    }
    const trunk = toon('#4a3a32');
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 4.4, 8), trunk); t.position.set(-4.6, 2.2, -2.6); put(Gv, t);
    for (const [a, l, y] of [[0.7, 1.8, 3.0], [-0.6, 1.6, 3.4], [1.2, 1.2, 2.4], [-1.1, 1.4, 2.0]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, l, 6), trunk); b.position.set(-4.6 + Math.sin(a) * l / 2, y + Math.cos(a) * l / 2, -2.6); b.rotation.z = -a; put(Gv, b); }
    // the valley below, far off: the lane and a tiny cottage with its chimney (two miles away)
    const val = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), toon('#7a9a5e')); val.rotation.x = -Math.PI / 2; val.position.set(0, -30, -80); put(Gv, val, false);
    const tiny = new THREE.Group(); tiny.position.set(-60, -30, -170); Gv.add(tiny);
    const tb = new THREE.Mesh(new THREE.BoxGeometry(5, 4, 4), toon('#e9dcc2')); tb.position.y = 2; put(tiny, tb);
    const tr = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.4, 4), toon('#5a6478')); tr.position.y = 5.1; tr.rotation.y = Math.PI / 4; tr.scale.z = 0.8; put(tiny, tr);
    S.props.tinyCottage = tiny;
    // the umbrella over the parents: a black dome on a stick (film.js places it)
    const um = new THREE.Group(); Gv.add(um); S.props.umbrella = um;
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.4), toon('#1d1c22', { side: THREE.DoubleSide })); canopy.scale.y = 0.55; canopy.position.y = 2.25; put(um, canopy);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 8), toon('#2a2220')); stick.position.y = 1.7; put(um, stick);
  }

  // ================================================================== the sky: a gradient dome, the moon
  return S;
}
