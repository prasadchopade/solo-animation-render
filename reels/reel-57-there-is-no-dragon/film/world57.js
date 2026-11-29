// Reel 57's world kit: the pieces of a snowy medieval valley, built in three.js in the trial's toon-like look (soft
// stepped shading, crisp shadows, outlines from the stage's ink pass). Our own designs: no real place, crest or building.
// Axes (metres): x east, y up, z south. Everything is built from seeded random numbers, never Math.random, so every
// build is identical (the seek(t) contract: film.js builds once and then only moves things).
import * as THREE from 'three';
import { canvasTex, seeded } from 'stage3d';

// ------------------------------------------------------------------ materials
let GRAD = null;
function gradient() {
  if (GRAD) return GRAD;
  const lv = [120, 170, 214, 240, 255], d = new Uint8Array(lv.length * 4);
  lv.forEach((v, i) => d.set([v, v, v, 255], i * 4));
  GRAD = new THREE.DataTexture(d, lv.length, 1, THREE.RGBAFormat); GRAD.minFilter = GRAD.magFilter = THREE.LinearFilter; GRAD.needsUpdate = true;
  return GRAD;
}
// a toon material: flat colour with a soft stepped shade (the gradient), receiving crisp shadows
export const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: gradient(), ...o });

export const PAL = {
  snow: '#e8eff8', snowShade: '#a9bfdf', ink: '#1d1820',
  thatch: '#d9a441', thatchD: '#b27a28', gold: '#f2c230', tile: '#c4553a', slate: '#4d5a7a',
  walls: ['#f2e4c4', '#ecd0a8', '#e2e6cf', '#f1d3bd', '#e9dcc0'], timber: '#6a4229',
  wood: '#8a5a35', woodD: '#6b4428', stone: '#c3bcb0', stoneD: '#9d968b',
  pine: '#2e7d4d', pineD: '#1f5c39', trunk: '#6b4a30',
  royal: '#5b3a8c', royalD: '#43296b', crown: '#f2c230',
};

// a canvas texture for text props (notices, signs, the map, the ledger): drawn by paint(g, w, h)
export const tex = (w, h, paint) => canvasTex(w, h, paint);

// ------------------------------------------------------------------ geometry helpers
function prism(w, d, h) {   // a gable roof's solid: ridge along x, eaves at y = 0 (at z = +-d/2), the ridge at y = h
  const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  g.rotateY(Math.PI / 2); g.translate(-w / 2, 0, 0);
  return g;
}
const add = (parent, m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; parent.add(m); return m; };
const box = (parent, w, h, d, mat, x, y, z, cast = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return add(parent, m, cast); };

// roof surfaces: thatch (straw strands in rows), gold (bright tiles), tile (red), slate (blue-grey)
const ROOFTEX = {};
function roofTexture(kind, seed) {
  const key = kind + (seed % 3); if (ROOFTEX[key]) return ROOFTEX[key];
  const r = seeded(seed * 31 + 5);
  const t = canvasTex(256, 256, (q, w, h) => {
    if (kind === 'thatch') {
      q.fillStyle = PAL.thatch; q.fillRect(0, 0, w, h);
      for (let row = 0; row < 8; row++) { q.fillStyle = 'rgba(140,90,30,0.35)'; q.fillRect(0, row * 32 + 26, w, 6); }
      for (let k = 0; k < 900; k++) { const x = r() * w, y = r() * h; q.strokeStyle = r() < 0.5 ? 'rgba(255,224,150,0.55)' : 'rgba(150,100,35,0.45)'; q.lineWidth = 2; q.beginPath(); q.moveTo(x, y); q.lineTo(x + (r() - 0.5) * 4, y + 10 + r() * 14); q.stroke(); }
    } else {
      const base = kind === 'gold' ? PAL.gold : kind === 'tile' ? PAL.tile : PAL.slate, dark = kind === 'gold' ? '#c9951c' : kind === 'tile' ? '#9c3c28' : '#39445e';
      q.fillStyle = base; q.fillRect(0, 0, w, h); q.strokeStyle = dark; q.lineWidth = 4;
      for (let row = 0; row < 8; row++) { q.beginPath(); q.moveTo(0, row * 32 + 30); q.lineTo(w, row * 32 + 30); q.stroke(); for (let c = 0; c < 6; c++) { const x = c * 46 + (row % 2) * 23; q.beginPath(); q.moveTo(x, row * 32); q.lineTo(x, row * 32 + 30); q.stroke(); } }
      if (kind === 'gold') { q.fillStyle = 'rgba(255,250,210,0.5)'; for (let k = 0; k < 40; k++) q.fillRect(r() * w, r() * h, 10, 3); }
    }
  }, { repeat: true });
  t.repeat.set(2, 1.5); ROOFTEX[key] = t; return t;
}

// ------------------------------------------------------------------ a house: timber-framed walls, a thatched (or gold,
// or tiled) gable roof with a cap of snow, a chimney; front windows that light up at night (lit material in .panes)
export function house(o = {}) {
  const r = seeded(o.seed ?? 1), g = new THREE.Group();
  const w = o.w ?? 5, d = o.d ?? 4, h = o.h ?? 2.8, rh = o.roofH ?? 2.4, ov = 0.45;
  const wall = o.wall ?? PAL.walls[Math.floor(r() * PAL.walls.length)];
  // the front: timber frame, two windows and a door, painted on a canvas
  const PX = 64, FW = Math.round(w * PX), FH = Math.round(h * PX);
  const win = [];
  const front = (emis) => tex(FW, FH, (q) => {
    q.fillStyle = emis ? '#000' : wall; q.fillRect(0, 0, FW, FH);
    if (!emis) {
      q.fillStyle = PAL.timber;
      q.fillRect(0, 0, FW, 10); q.fillRect(0, FH - 12, FW, 12); q.fillRect(0, 0, 12, FH); q.fillRect(FW - 12, 0, 12, FH);
      q.fillRect(0, FH * 0.46, FW, 9);
      for (let k = 1; k < 4; k++) q.fillRect(k * FW / 4 - 5, 0, 10, FH);
      q.save(); q.lineWidth = 9; q.strokeStyle = PAL.timber; q.beginPath(); q.moveTo(12, FH * 0.46); q.lineTo(FW / 4, 10); q.moveTo(FW - 12, FH * 0.46); q.lineTo(FW * 3 / 4, 10); q.stroke(); q.restore();
    }
    // windows: shutters by day, warm glass at night
    for (const fx of [0.2, 0.8]) {
      const x = FW * fx - 26, y = FH * 0.12, ww = 52, hh = 58;
      if (!emis) { q.fillStyle = '#3a2a22'; q.fillRect(x - 6, y - 6, ww + 12, hh + 12); q.fillStyle = '#28324a'; q.fillRect(x, y, ww, hh);
        q.fillStyle = PAL.timber; q.fillRect(x + ww / 2 - 3, y, 6, hh); q.fillRect(x, y + hh / 2 - 3, ww, 6);
        q.fillStyle = o.shutter ?? '#3f7f9a'; q.fillRect(x - 30, y - 4, 22, hh + 8); q.fillRect(x + ww + 8, y - 4, 22, hh + 8); }
      else { q.fillStyle = '#ffd08a'; q.fillRect(x, y, ww, hh); q.fillStyle = '#000'; q.fillRect(x + ww / 2 - 3, y, 6, hh); q.fillRect(x, y + hh / 2 - 3, ww, 6); }
      win.push([fx, 0.12]);
    }
    // the door
    if (!emis) { q.fillStyle = '#4a3020'; q.fillRect(FW / 2 - 30, FH * 0.5, 60, FH * 0.5 - 12); q.fillStyle = '#6b4428'; q.fillRect(FW / 2 - 24, FH * 0.53, 48, FH * 0.47 - 12);
      q.fillStyle = '#2a1c14'; for (let k = 0; k < 3; k++) q.fillRect(FW / 2 - 24 + k * 16 + 7, FH * 0.53, 3, FH * 0.47 - 12); q.fillStyle = '#d9b45a'; q.beginPath(); q.arc(FW / 2 + 14, FH * 0.76, 4, 0, Math.PI * 2); q.fill(); }
  });
  const side = tex(Math.round(d * PX), FH, (q, sw, sh) => { q.fillStyle = wall; q.fillRect(0, 0, sw, sh); q.fillStyle = PAL.timber; q.fillRect(0, 0, sw, 10); q.fillRect(0, sh - 12, sw, 12); q.fillRect(0, 0, 12, sh); q.fillRect(sw - 12, 0, 12, sh); q.fillRect(sw / 2 - 5, 0, 10, sh); q.fillRect(0, sh * 0.46, sw, 9); });
  const mFront = toon('#ffffff', { map: front(false), emissive: '#ffffff', emissiveMap: front(true), emissiveIntensity: 0 });
  const mSide = toon('#ffffff', { map: side });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mSide, mSide, toon(wall), toon(wall), mFront, mSide]);
  body.position.y = h / 2; add(g, body);
  // the gable ends above the walls, in the wall colour
  const gab = new THREE.Mesh(prism(w - 0.02, d - 0.02, rh * 0.96), toon(wall)); gab.position.y = h; add(g, gab);
  // the roof: two slopes of thatch (or gold, or tile) with an overhang, and snow on their upper part
  const roofCol = o.roof === 'gold' ? PAL.gold : o.roof === 'tile' ? PAL.tile : o.roof === 'slate' ? PAL.slate : PAL.thatch;
  const roofTex = roofTexture(o.roof ?? 'thatch', o.seed ?? 1);
  const slope = Math.atan2(rh, d / 2), len = Math.hypot(rh, d / 2) + ov, th = o.roof === 'thatch' || !o.roof ? 0.34 : 0.18;
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w + ov * 2, th, len), toon('#ffffff', { map: roofTex }));
    p.position.set(0, h + rh / 2 - Math.sin(slope) * ov / 2 + 0.05, s * (d / 4 + Math.cos(slope) * ov / 2));
    p.rotation.x = s * slope; add(g, p);
    if (o.snow !== false) {
      const sn = new THREE.Mesh(new THREE.BoxGeometry(w + ov * 2 + 0.06, 0.2, len * 0.72), toon(PAL.snow));
      sn.position.set(0, h + rh * 0.62 + th / 2 + 0.06, s * (d / 4 * 0.62 + 0.02)); sn.rotation.x = s * slope; add(g, sn);
    }
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, w + ov * 2 + 0.1, 10), toon(o.snow !== false ? PAL.snow : roofCol)); ridge.rotation.z = Math.PI / 2; ridge.position.y = h + rh + 0.12; add(g, ridge);
  // a chimney with a snow cap
  const cx = (r() - 0.5) * w * 0.5;
  box(g, 0.6, 1.6, 0.6, toon(PAL.stone), cx, h + rh * 0.75, -d * 0.12);
  if (o.snow !== false) box(g, 0.7, 0.14, 0.7, toon(PAL.snow), cx, h + rh * 0.75 + 0.86, -d * 0.12);
  g.userData = { panes: mFront, w, d, h, rh, chimney: new THREE.Vector3(cx, h + rh * 0.75 + 0.9, -d * 0.12) };
  return g;
}

// ------------------------------------------------------------------ the king's notice (draft 3, HQ's note): the village,
// DRAGON TAX / BY ORDER OF THE KING, the king's seal (a crown) and, when paid, the tax collector's red PAID; at the
// bottom, small print too small to read at speed: THE KING PROTECTS THOSE WHO PAY (v09 pushes in on it as it burns).
// Drawn at twice the canvas units (1200 x 1560) so that close-up stays sharp.
export function noticeCanvas(paid, burnt = 0, vil = null) {
  const c = document.createElement('canvas'); c.width = 1200; c.height = 1560; const q = c.getContext('2d'); q.scale(2, 2);
  // parchment with a ragged edge
  q.fillStyle = '#f3e6c4'; q.beginPath(); q.moveTo(20, 24);
  const r = seeded(7); for (let x = 20; x <= 580; x += 40) q.lineTo(x, 18 + r() * 12); for (let y = 24; y <= 760; y += 40) q.lineTo(584 + r() * 10, y);
  for (let x = 580; x >= 20; x -= 40) q.lineTo(x, 764 + r() * 10); for (let y = 760; y >= 24; y -= 40) q.lineTo(14 + r() * 10, y); q.closePath(); q.fill();
  q.strokeStyle = '#8a6a3a'; q.lineWidth = 6; q.stroke();
  q.fillStyle = '#5b3a8c'; q.textAlign = 'center'; q.textBaseline = 'alphabetic';
  if (vil) { q.fillStyle = '#2a1e1a'; q.font = '800 46px Fraunces'; q.fillText(`No. ${vil.num} · ${vil.name.toUpperCase()}`, 300, 86, 520); q.fillStyle = '#5b3a8c'; }
  q.font = '900 92px Fraunces'; q.fillText('DRAGON', 300, 172, 500); q.fillText('TAX', 300, 258, 500);
  q.fillStyle = '#2a1e1a'; q.fillRect(80, 290, 440, 6);
  q.font = '800 52px Fraunces';
  ['BY ORDER', 'OF THE KING'].forEach((s, i) => q.fillText(s, 300, 372 + i * 64, 500));
  // the small print
  q.fillStyle = '#3a2a20'; q.font = '700 12px Fraunces'; ['THE KING', 'PROTECTS', 'THOSE', 'WHO PAY'].forEach((s, i) => q.fillText(s, 300, 668 + i * 15, 160));
  // the seal: a purple wax disc with a gold crown
  q.fillStyle = '#5b3a8c'; q.beginPath(); q.arc(150, 570, 56, 0, Math.PI * 2); q.fill();
  q.fillStyle = '#f2c230'; q.beginPath(); q.moveTo(114, 592); q.lineTo(110, 552); q.lineTo(130, 571); q.lineTo(150, 541); q.lineTo(170, 571); q.lineTo(190, 552); q.lineTo(186, 592); q.closePath(); q.fill();
  if (paid) {
    q.save(); q.translate(400, 566); q.rotate(-0.22); q.globalAlpha = 0.92;
    q.strokeStyle = '#c8202a'; q.lineWidth = 12; q.strokeRect(-150, -60, 300, 120);
    q.fillStyle = '#c8202a'; q.font = '900 100px Fraunces'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('PAID', 0, 6, 270); q.restore();
  }
  if (burnt > 0) {   // burning from the bottom up: a ragged black edge with a glowing rim; above it the words stay readable
    const y0 = 800 - burnt * 760, edge = (x) => y0 + 18 * Math.sin(x * 0.045) + 12 * Math.sin(x * 0.13 + 1.7);
    q.save(); q.globalCompositeOperation = 'source-atop';
    q.beginPath(); q.moveTo(0, 800); for (let x = 0; x <= 600; x += 10) q.lineTo(x, edge(x)); q.lineTo(600, 800); q.closePath();
    q.fillStyle = '#1c0f08'; q.fill();
    q.beginPath(); for (let x = 0; x <= 600; x += 10) q[x ? 'lineTo' : 'moveTo'](x, edge(x) - 6); q.lineWidth = 16; q.strokeStyle = '#ff9a2e'; q.stroke(); q.lineWidth = 6; q.strokeStyle = '#ffe27a'; q.stroke();
    q.beginPath(); for (let x = 0; x <= 600; x += 10) q[x ? 'lineTo' : 'moveTo'](x, edge(x) - 26); q.lineWidth = 20; q.strokeStyle = 'rgba(120,60,20,0.45)'; q.stroke();
    q.restore();
    // and what has burnt away is gone
    q.save(); q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.moveTo(0, 800); for (let x = 0; x <= 600; x += 10) q.lineTo(x, edge(x) + 70); q.lineTo(600, 800); q.closePath(); q.fill(); q.restore();
  }
  return c;
}

// ------------------------------------------------------------------ a village gate: two posts, a beam with the
// village's number and name, the king's notice on the right post, a palisade either side
export function gate(o = {}) {
  const g = new THREE.Group(), r = seeded(o.seed ?? 3);
  const wood = toon(PAL.wood), woodD = toon(PAL.woodD), snow = toon(PAL.snow);
  for (const s of [-1, 1]) { box(g, 0.42, 3.6, 0.42, woodD, s * 1.9, 1.8, 0); box(g, 0.5, 0.12, 0.5, snow, s * 1.9, 3.66, 0); }
  box(g, 4.6, 0.42, 0.44, wood, 0, 3.15, 0); box(g, 4.7, 0.12, 0.5, snow, 0, 3.42, 0);
  // the sign under the beam: the number in a disc, then the name
  const sign = tex(1024, 256, (q, w, h) => {
    q.fillStyle = '#7a4c2c'; q.fillRect(0, 0, w, h); q.fillStyle = '#5e3a22'; for (let k = 0; k < 5; k++) q.fillRect(0, k * 52 + 20, w, 5);
    q.strokeStyle = PAL.ink; q.lineWidth = 14; q.strokeRect(7, 7, w - 14, h - 14);
    q.fillStyle = '#f6ead0'; q.beginPath(); q.arc(132, 128, 96, 0, Math.PI * 2); q.fill(); q.lineWidth = 10; q.stroke();
    // the number in the captions' rounded face (Fredoka): Fraunces' flat-topped 3 reads as a 5 at phone size
    q.fillStyle = PAL.ink; q.font = '700 170px Fredoka'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(o.num ?? 1), 132, 140);
    q.fillStyle = '#f6ead0'; q.font = '900 118px Fraunces'; q.textAlign = 'left'; q.fillText((o.name ?? 'VILLAGE').toUpperCase(), 258, 136, 730);
  });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), toon('#ffffff', { map: sign })); sm.position.set(0, 2.6, 0.24); add(g, sm, true, true);
  for (const s of [-1, 1]) { const ch = box(g, 0.05, 0.3, 0.05, toon('#3a3a40'), s * 1.5, 2.98, 0.24); ch.castShadow = false; }
  // the notice, nailed on the right post at eye height (canvas swapped by film.js: paid / unpaid / burning)
  const vil = { num: o.num ?? 1, name: o.name ?? 'Village' };
  const nt = new THREE.CanvasTexture(noticeCanvas(!!o.paid, 0, vil)); nt.colorSpace = THREE.SRGBColorSpace; nt.anisotropy = 8;
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.2), toon('#ffffff', { map: nt, transparent: false, alphaTest: 0.5 }));
  nm.position.set(1.9, 1.42, 0.23); add(g, nm, false, true);
  // the palisade: pointed logs either side
  const logG = new THREE.CylinderGeometry(0.17, 0.19, 2.6, 8); logG.translate(0, 1.3, 0);
  const tipG = new THREE.ConeGeometry(0.17, 0.42, 8); tipG.translate(0, 2.81, 0);
  const n = o.logs ?? 14, logs = new THREE.InstancedMesh(logG, toon(PAL.wood), n * 2), tips = new THREE.InstancedMesh(tipG, toon(PAL.woodD), n * 2), caps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 6).translate(0, 2.98, 0).scale(1, 0.55, 1), snow, n * 2);
  const M = new THREE.Matrix4(); let i = 0;
  for (const s of [-1, 1]) for (let k = 0; k < n; k++) {
    const x = s * (2.35 + k * 0.38), hgt = 0.92 + r() * 0.12;
    M.compose(new THREE.Vector3(x, 0, (r() - 0.5) * 0.08), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 3, (r() - 0.5) * 0.05)), new THREE.Vector3(1, hgt, 1));
    logs.setMatrixAt(i, M); tips.setMatrixAt(i, M); caps.setMatrixAt(i, M); i++;
  }
  for (const m of [logs, tips]) add(g, m); add(g, caps, false);
  g.userData = { notice: nm, noticeTex: nt, vil };
  return g;
}

// ------------------------------------------------------------------ pines: trunk, three tiers, snow on each (instanced)
export function pines(spots, seed = 9) {
  const g = new THREE.Group(), r = seeded(seed), n = spots.length;
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.3, 1.4, 7).translate(0, 0.7, 0), toon(PAL.trunk), n);
  const tiers = [], snows = [];
  for (let k = 0; k < 3; k++) {
    const rad = 1.9 - k * 0.5, hgt = 2.2 - k * 0.3, y = 1.0 + k * 1.25;
    tiers.push(new THREE.InstancedMesh(new THREE.ConeGeometry(rad, hgt, 9).translate(0, y + hgt / 2, 0), toon(PAL.pine), n));
    snows.push(new THREE.InstancedMesh(new THREE.ConeGeometry(rad * 0.62, hgt * 0.5, 9).translate(0, y + hgt * 0.75 + 0.05, 0), toon(PAL.snow), n));
  }
  const M = new THREE.Matrix4();
  spots.forEach(([x, z, s = 1, y = 0], i) => { M.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6, 0)), new THREE.Vector3(s, s * (0.9 + r() * 0.25), s)); for (const m of [trunk, ...tiers, ...snows]) m.setMatrixAt(i, M); });
  for (const m of [trunk, ...tiers, ...snows]) add(g, m);
  return g;
}

// ------------------------------------------------------------------ snowy ground with soft bumps, and hills from a
// list of [x, z, radius, height] (smooth bumps added to the plane)
export function ground(o = {}) {
  const size = o.size ?? 400, seg = o.seg ?? 160, r = seeded(o.seed ?? 4);
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, hills = o.hills ?? [];
  const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) + (o.x ?? 0), z = P.getZ(i) + (o.z ?? 0);
    let y = 0.25 * Math.sin(x * 0.13 + ph[0]) * Math.sin(z * 0.11 + ph[1]) + 0.15 * Math.sin(x * 0.31 + ph[2]) * Math.cos(z * 0.27 + ph[3]);
    for (const [hx, hz, hr, hh] of hills) { const d = Math.hypot(x - hx, z - hz) / hr; if (d < 1) y += hh * (0.5 + 0.5 * Math.cos(Math.PI * d)); }
    if (o.flat) for (const [fx, fz, fr] of o.flat) { const d = Math.hypot(x - fx, z - fz) / fr; if (d < 1) y *= Math.min(1, d * d); }
    P.setY(i, y);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, toon(PAL.snow)); m.position.set(o.x ?? 0, 0, o.z ?? 0); m.receiveShadow = true;
  // the height at (x, z), for standing things on it
  m.userData.heightAt = (x, z) => {
    let y = 0.25 * Math.sin(x * 0.13 + ph[0]) * Math.sin(z * 0.11 + ph[1]) + 0.15 * Math.sin(x * 0.31 + ph[2]) * Math.cos(z * 0.27 + ph[3]);
    for (const [hx, hz, hr, hh] of hills) { const d = Math.hypot(x - hx, z - hz) / hr; if (d < 1) y += hh * (0.5 + 0.5 * Math.cos(Math.PI * d)); }
    if (o.flat) for (const [fx, fz, fr] of o.flat) { const d = Math.hypot(x - fx, z - fz) / fr; if (d < 1) y *= Math.min(1, d * d); }
    return y;
  };
  return m;
}

// ------------------------------------------------------------------ the night sky's moon: a huge pale disc with a soft
// glow, far away (a camera-facing group the film places)
export function moon(radius = 30) {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 64), new THREE.MeshBasicMaterial({ color: '#fff1c8', fog: false }));
  const craters = tex(512, 512, (q, w, h) => { q.fillStyle = 'rgba(0,0,0,0)'; q.clearRect(0, 0, w, h); q.fillStyle = 'rgba(214,190,140,0.55)';
    for (const [x, y, rr] of [[180, 160, 60], [330, 250, 40], [230, 340, 34], [360, 120, 26], [140, 300, 22]]) { q.beginPath(); q.arc(x, y, rr, 0, Math.PI * 2); q.fill(); } });
  const cr = new THREE.Mesh(new THREE.CircleGeometry(radius, 64), new THREE.MeshBasicMaterial({ map: craters, transparent: true, fog: false, depthWrite: false })); cr.position.z = 0.05;
  const glowT = tex(256, 256, (q, w, h) => { const rg = q.createRadialGradient(w / 2, h / 2, w * 0.18, w / 2, h / 2, w / 2); rg.addColorStop(0, 'rgba(255,240,200,0.55)'); rg.addColorStop(1, 'rgba(255,240,200,0)'); q.fillStyle = rg; q.fillRect(0, 0, w, h); });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(radius * 4.2, radius * 4.2), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); glow.position.z = -0.1;
  g.add(glow, disc, cr);
  return g;
}

// ------------------------------------------------------------------ the king's castle: a keep, four round towers with
// purple cone roofs and flags, walls with battlements, a gate; windows that glow at night (.panes, opacity by film.js)
export function castle(o = {}) {
  const g = new THREE.Group(), stone = toon(PAL.stone), stoneD = toon(PAL.stoneD), roof = toon(PAL.royal), snow = toon(PAL.snow);
  const winTex = tex(64, 96, (q, w, h) => { q.clearRect(0, 0, w, h); q.fillStyle = '#ffcf7a'; q.beginPath(); q.moveTo(14, h - 8); q.lineTo(14, 30); q.arc(w / 2, 30, w / 2 - 14, Math.PI, 0); q.lineTo(w - 14, h - 8); q.closePath(); q.fill(); });
  const panes = new THREE.MeshBasicMaterial({ map: winTex, transparent: true, depthWrite: false, fog: false, opacity: 0 });
  const S = o.size ?? 1;
  const wall = (w, h, d, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stone); m.position.set(x, y + h / 2, z); m.rotation.y = ry; add(g, m);
    const n = Math.floor(w / 1.6);
    for (let k = 0; k < n; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, d + 0.1), stoneD); b.position.set(-w / 2 + 0.8 + k * (w - 1.6) / Math.max(1, n - 1), h / 2 + 0.45, 0); m.add(b); b.castShadow = true; }
    return m;
  };
  const tower = (x, z, r, h) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 16), stone); t.position.set(x, h / 2, z); add(g, t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * 1.3, r * 2.4, 16), roof); c.position.set(x, h + r * 1.2, z); add(g, c);
    const sc = new THREE.Mesh(new THREE.ConeGeometry(r * 0.75, r * 1.0, 16), snow); sc.position.set(x, h + r * 1.95, z); add(g, sc, false);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 6), toon('#3a3040')); pole.position.set(x, h + r * 2.4 + 1.4, z); add(g, pole, false);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), toon(PAL.royal, { side: THREE.DoubleSide })); fl.position.set(x + 1.15, h + r * 2.4 + 2.3, z); add(g, fl, false);
    for (let k = 0; k < 3; k++) { const wm = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.05), panes); const a = -0.6 + k * 0.6; wm.position.set(x + Math.sin(a) * (r + 0.03), h * (0.45 + k * 0.12), z + Math.cos(a) * (r + 0.03)); wm.rotation.y = a; g.add(wm); }
    return t;
  };
  const W = 34 * S, D = 26 * S, H = 9 * S;
  wall(W, H, 1.6, 0, 0, D / 2); wall(W, H, 1.6, 0, 0, -D / 2); wall(D, H, 1.6, -W / 2, 0, 0, Math.PI / 2); wall(D, H, 1.6, W / 2, 0, 0, Math.PI / 2);
  for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) tower(x, z, 3.2 * S, H + 5 * S);
  const keep = new THREE.Mesh(new THREE.BoxGeometry(14 * S, 20 * S, 12 * S), stone); keep.position.set(0, 10 * S, -2 * S); add(g, keep);
  const kr = new THREE.Mesh(prism(15 * S, 13 * S, 7 * S), roof); kr.position.set(0, 20 * S, -2 * S); add(g, kr);
  for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) { const wm = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.5), panes); wm.position.set((-4.5 + k * 3) * S, (9 + j * 5) * S, 4.03 * S); g.add(wm); }
  const gh = new THREE.Mesh(new THREE.BoxGeometry(7 * S, 12 * S, 4 * S), stoneD); gh.position.set(0, 6 * S, D / 2); add(g, gh);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(4 * S, 6 * S), toon('#3a2618')); door.position.set(0, 3 * S, D / 2 + 2.03 * S); add(g, door, false);
  g.userData = { panes, gate: new THREE.Vector3(0, 0, D / 2 + 3 * S) };
  return g;
}

// ------------------------------------------------------------------ a mountain with the dragon's cave: a big snowy cone
// with a rocky flank, a black cave mouth ringed with scorch marks, facing +z
export function mountain(o = {}) {
  const g = new THREE.Group(), r = seeded(o.seed ?? 21), R = o.r ?? 60, Hm = o.h ?? 70;
  const geo = new THREE.ConeGeometry(R, Hm, 24, 8); const P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y > Hm / 2 - 0.1) continue; const k = 1 + (r() - 0.5) * 0.12; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); }
  geo.computeVertexNormals();
  const rock = new THREE.Mesh(geo, toon('#8b8f9c')); rock.position.y = Hm / 2; add(g, rock);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(R * 0.55, Hm * 0.55, 24, 2), toon(PAL.snow)); cap.position.y = Hm * 0.725 + 0.3; add(g, cap);
  const caveTex = tex(512, 512, (q, w, h) => {
    q.clearRect(0, 0, w, h);
    q.fillStyle = 'rgba(30,22,20,0.85)'; for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.1 + 0.8 * k / 8); q.beginPath(); q.ellipse(w / 2 + Math.cos(a) * 150, h * 0.62 + Math.sin(a) * 120, 70, 26, a, 0, Math.PI * 2); q.fill(); }
    q.fillStyle = '#100c10'; q.beginPath(); q.moveTo(w * 0.3, h * 0.82); q.lineTo(w * 0.3, h * 0.55); q.quadraticCurveTo(w / 2, h * 0.2, w * 0.7, h * 0.55); q.lineTo(w * 0.7, h * 0.82); q.closePath(); q.fill();
    q.strokeStyle = PAL.ink; q.lineWidth = 12; q.stroke();
  });
  const cave = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), toon('#ffffff', { map: caveTex, transparent: true, alphaTest: 0.05 }));
  const cy = Hm * 0.3; cave.position.set(0, cy, (R * (1 - cy / Hm)) + 0.6); cave.rotation.x = -Math.atan2(R, Hm) * 0.55; add(g, cave, false);
  g.userData = { cave: cave.position.clone() };
  return g;
}

// ------------------------------------------------------------------ a burnt house: black walls with gaps, two charred
// beams, a heap of ash, no roof (the morning after)
export function ruin(o = {}) {
  const g = new THREE.Group(), r = seeded(o.seed ?? 5), w = o.w ?? 5, d = o.d ?? 4, h = o.h ?? 2.4;
  const char = toon('#2b2422'), charL = toon('#4a3a33'), ash = toon('#7d7774');
  const slab = (ww, hh, x, z, ry) => { const m = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, 0.3), r() < 0.5 ? char : charL); m.position.set(x, hh / 2, z); m.rotation.y = ry; add(g, m); };
  slab(w, h * (0.6 + r() * 0.3), 0, d / 2, 0); slab(w * 0.6, h, -w * 0.2, -d / 2, 0); slab(d, h * 0.8, -w / 2, 0, Math.PI / 2); slab(d * 0.5, h * 0.5, w / 2, d * 0.2, Math.PI / 2);
  for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, d + 1.5), char); b.position.set(-w / 4 + k * w / 2, h * 0.8, 0); b.rotation.x = (k ? 1 : -1) * 0.35; b.rotation.z = (r() - 0.5) * 0.3; add(g, b); }
  const pile = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), ash); pile.scale.set(w * 0.4, 0.5, d * 0.4); pile.position.y = 0.1; add(g, pile);
  return g;
}

// ------------------------------------------------------------------ hoofprints in the snow along a path of [x, z] points:
// pairs of small dark crescents, instanced, lying on the ground (gr: the ground mesh with heightAt)
export function hoofTrail(pts, gr, o = {}) {
  const grp = new THREE.Group();
  // the trodden strip: a blue-grey ribbon a couple of metres wide, following the ground
  const rib = [], idx = [];
  const dense = [];
  for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2)); for (let k = 0; k < n; k++) dense.push([x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n]); }
  dense.push(pts[pts.length - 1]);
  dense.forEach(([x, z], i) => { const [xa, za] = dense[Math.max(0, i - 1)], [xb, zb] = dense[Math.min(dense.length - 1, i + 1)]; let dx = xb - xa, dz = zb - za; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const hw = (o.width ?? 2.4) / 2;
    for (const sd of [-1, 1]) { const px = x - dz * hw * sd, pz = z + dx * hw * sd; rib.push(px, gr.userData.heightAt(px, pz) + 0.03, pz); } if (i) { const b = (i - 1) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } });
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rib, 3)); rg.setIndex(idx);
  const ribbon = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: '#8fa3c9', transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide })); ribbon.renderOrder = 1; grp.add(ribbon);
  const prints = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / (o.step ?? 1.1));
    for (let k = 0; k < n; k++) { const u = k / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, a = Math.atan2(x1 - x0, z1 - z0); prints.push([x, z, a, k % 2]); }
  }
  const t = tex(64, 64, (q, w, h) => { q.clearRect(0, 0, w, h); q.fillStyle = 'rgba(70,90,140,0.85)'; q.beginPath(); q.arc(w / 2, h / 2, 26, Math.PI * 0.15, Math.PI * 1.85); q.arc(w / 2, h / 2 + 4, 14, Math.PI * 1.85, Math.PI * 0.15, true); q.closePath(); q.fill(); });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(o.size ?? 0.42, o.size ?? 0.42), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: '#ffffff' }), prints.length * 2);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1);
  let i = 0;
  for (const [x, z, a, side] of prints) for (const off of [-0.32, 0.32]) {
    const dd = off + (side ? 0.12 : -0.12), px = x + Math.cos(a) * dd, pz = z - Math.sin(a) * dd;
    e.set(-Math.PI / 2, 0, a); q.setFromEuler(e); M.compose(new THREE.Vector3(px, gr.userData.heightAt(px, pz) + 0.04, pz), q, s); m.setMatrixAt(i++, M);
  }
  m.renderOrder = 2; grp.add(m);
  return grp;
}

// ------------------------------------------------------------------ the valley map, a parchment prop seen from straight
// above: five villages numbered 1 to 5 with their names, the castle at the north end beside 4 Millford, the dragon's
// cave in the mountains below 3 Cragfoot, the river, the woods. Readable on a phone.
export const VILLAGES = [
  { n: 1, name: 'Goldmere', x: 0.70, y: 0.42 }, { n: 2, name: 'Ashby', x: 0.30, y: 0.36 }, { n: 3, name: 'Cragfoot', x: 0.30, y: 0.66 },
  { n: 4, name: 'Millford', x: 0.70, y: 0.20 }, { n: 5, name: 'Thistle', x: 0.70, y: 0.64 },
];
export function mapCanvas() {
  const W = 1200, H = 1700, c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), r = seeded(17);
  q.fillStyle = '#efdcb0'; q.fillRect(0, 0, W, H);
  for (let k = 0; k < 300; k++) { q.fillStyle = `rgba(150,110,60,${0.03 + 0.05 * r()})`; q.beginPath(); q.arc(r() * W, r() * H, 10 + r() * 60, 0, Math.PI * 2); q.fill(); }
  q.strokeStyle = '#6b4a2a'; q.lineWidth = 14; q.strokeRect(30, 30, W - 60, H - 60); q.lineWidth = 4; q.strokeRect(52, 52, W - 104, H - 104);
  // the river down the valley
  q.strokeStyle = '#6f9fc6'; q.lineWidth = 26; q.lineCap = 'round'; q.beginPath(); q.moveTo(W * 0.52, 60); q.bezierCurveTo(W * 0.42, H * 0.3, W * 0.62, H * 0.5, W * 0.48, H * 0.95); q.stroke();
  // mountains along the south edge, the cave in one
  q.lineWidth = 6; q.strokeStyle = '#3a2a1e';
  for (let k = 0; k < 7; k++) { const x = 90 + k * 170, y = H * 0.86; q.fillStyle = '#b9a98c'; q.beginPath(); q.moveTo(x - 90, y + 80); q.lineTo(x, y - 90 - (k % 2) * 40); q.lineTo(x + 90, y + 80); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#fbf6ea'; q.beginPath(); q.moveTo(x - 28, y - 30 - (k % 2) * 28); q.lineTo(x, y - 90 - (k % 2) * 40); q.lineTo(x + 28, y - 30 - (k % 2) * 28); q.closePath(); q.fill(); }
  const cvx = W * 0.3, cvy = H * 0.84; q.fillStyle = '#1a1210'; q.beginPath(); q.moveTo(cvx - 40, cvy + 24); q.quadraticCurveTo(cvx, cvy - 56, cvx + 40, cvy + 24); q.closePath(); q.fill();
  q.font = '700 44px Fraunces'; q.fillStyle = '#3a2a1e'; q.textAlign = 'center'; q.fillText('THE CAVE', cvx, cvy + 80);
  for (let k = 0; k < 70; k++) { const x = 80 + r() * (W - 160), y = 90 + r() * (H * 0.66); if (VILLAGES.some((v) => Math.hypot(v.x * W - x, v.y * H - y) < 170)) continue; if (Math.abs(x - W * 0.52) < 70) continue;
    q.fillStyle = '#5f8a4a'; q.beginPath(); q.moveTo(x, y - 26); q.lineTo(x + 16, y + 6); q.lineTo(x - 16, y + 6); q.closePath(); q.fill(); q.strokeStyle = '#3a2a1e'; q.lineWidth = 3; q.stroke(); }
  // the castle at the north end
  const cx = W * 0.5, cy = H * 0.085;
  q.fillStyle = '#cfc6b6'; q.strokeStyle = '#3a2a1e'; q.lineWidth = 5;
  q.fillRect(cx - 80, cy - 30, 160, 70); q.strokeRect(cx - 80, cy - 30, 160, 70);
  for (const dx of [-80, 80]) { q.fillStyle = '#cfc6b6'; q.fillRect(cx + dx - 20, cy - 70, 40, 110); q.strokeRect(cx + dx - 20, cy - 70, 40, 110); q.fillStyle = '#5b3a8c'; q.beginPath(); q.moveTo(cx + dx - 26, cy - 70); q.lineTo(cx + dx, cy - 112); q.lineTo(cx + dx + 26, cy - 70); q.closePath(); q.fill(); q.stroke(); }
  q.font = '800 42px Fraunces'; q.fillStyle = '#5b3a8c'; q.fillText('THE CASTLE', cx, cy + 92);
  // the villages: a cluster of roofs, a big numbered disc, the name
  for (const v of VILLAGES) {
    const x = v.x * W, y = v.y * H;
    for (const [dx, dy] of [[-40, -10], [10, -30], [40, 10], [-10, 26]]) { q.fillStyle = v.n === 1 ? '#f2c230' : '#c4553a'; q.strokeStyle = '#3a2a1e'; q.lineWidth = 4; q.beginPath(); q.moveTo(x + dx - 20, y + dy); q.lineTo(x + dx, y + dy - 18); q.lineTo(x + dx + 20, y + dy); q.lineTo(x + dx + 20, y + dy + 16); q.lineTo(x + dx - 20, y + dy + 16); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle = '#fbf6ea'; q.strokeStyle = '#1d1820'; q.lineWidth = 10; q.beginPath(); q.arc(x, y - 112, 64, 0, Math.PI * 2); q.fill(); q.stroke();
    q.fillStyle = '#1d1820'; q.font = '700 108px Fredoka'; q.textBaseline = 'middle'; q.textAlign = 'center'; q.fillText(String(v.n), x, y - 108);   // Fredoka: a 3 that can't read as a 5
    q.font = '800 56px Fraunces'; q.textBaseline = 'alphabetic'; q.fillStyle = '#3a2a1e'; q.fillText(v.name.toUpperCase(), x, y + 86);
  }
  // each village's own look beside it: Goldmere's roofs are gold already; a mill wheel by Millford, the straw dragon by
  // Thistle (the cave sits below Cragfoot); Ashby has nothing special
  const icon = (n) => { const v = VILLAGES.find((q) => q.n === n); return [v.x * W + 104, v.y * H + 6]; };
  { const [x, y] = icon(4); q.strokeStyle = '#3a2a1e'; q.lineWidth = 5; q.fillStyle = '#9a6a3a'; q.beginPath(); q.arc(x, y, 30, 0, Math.PI * 2); q.fill(); q.stroke();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); q.stroke(); } }
  { const [x, y] = icon(5); q.fillStyle = '#e3c26a'; q.strokeStyle = '#3a2a1e'; q.lineWidth = 4; q.beginPath(); q.ellipse(x - 6, y, 34, 13, 0, 0, Math.PI * 2); q.fill(); q.stroke();
    q.beginPath(); q.ellipse(x + 30, y - 6, 14, 10, 0, 0, Math.PI * 2); q.fill(); q.stroke(); q.beginPath(); q.moveTo(x - 40, y); q.lineTo(x - 58, y + 10); q.stroke(); }
  // a compass rose
  q.save(); q.translate(W * 0.14, H * 0.12); q.fillStyle = '#c8202a'; q.beginPath(); q.moveTo(0, -60); q.lineTo(14, 0); q.lineTo(0, 60); q.lineTo(-14, 0); q.closePath(); q.fill(); q.strokeStyle = '#3a2a1e'; q.lineWidth = 3; q.stroke(); q.font = '800 36px Fraunces'; q.fillStyle = '#3a2a1e'; q.textAlign = 'center'; q.fillText('N', 0, -72); q.restore();
  return c;
}

// ------------------------------------------------------------------ a stone wall texture for the castle room
export function stoneTex(seed = 3) {
  const r = seeded(seed);
  const t = canvasTex(512, 512, (q, w, h) => {
    q.fillStyle = '#8a8378'; q.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) for (let k = 0; k < 4; k++) {
      const x = k * 128 + (row % 2) * 64 - 64, y = row * 64, v = 150 + r() * 40;
      q.fillStyle = `rgb(${v},${v - 6},${v - 16})`; q.strokeStyle = PAL.ink; q.lineWidth = 5;
      q.beginPath(); q.roundRect(x + 4, y + 4, 120, 56, 10); q.fill(); q.stroke();
    }
  }, { repeat: true });
  return t;
}
