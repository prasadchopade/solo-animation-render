// The lift: 210 wide, 190 deep, 240 high (cm). The back wall is z = 0, the doors are z = 190, x runs across. Steel drawn in hard bands.
import * as THREE from 'three';
import { HEX } from './noir.js';
import { mesh, newId } from './actors.js';
import { drawText } from './type.js';
export const LW = 105, LD = 190, LH = 240;
export function buildLift(N) {
  const G = new THREE.Group(), g = (geo) => { geo.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count), 1)); return geo; };
  const steel = (o = {}) => N.mat({ steel: 1, id: o.id ?? newId(), lit: '#8c99a4', mid: '#5b6873', dark: '#262f38', cast: 0, t1: 0.12, t2: -0.2, line: 0, rough: 0, ...o });
  const box = (w, h, d, x, y, z, m) => { const q = new THREE.Mesh(g(new THREE.BoxGeometry(w, h, d)), m); q.position.set(x, y, z); q.frustumCulled = false; G.add(q); return q; };
  const wall = steel(), L = {};
  box(2 * LW + 8, LH, 4, 0, LH / 2, -2, wall); box(4, LH, LD, -LW - 2, LH / 2, LD / 2, wall); box(4, LH, LD, LW + 2, LH / 2, LD / 2, wall);
  L.floor = box(2 * LW, 2, LD + 30, 0, -1, LD / 2 + 10, steel({ lit: '#8b98a3', mid: '#55616c', dark: '#1d242b', floor: 1 }));
  L.ceil = box(2 * LW, 2, LD, 0, LH + 1, LD / 2, steel({ lit: '#59656f', mid: '#2b343d', dark: '#141a20' })); L.ceil.userData.noShadow = true;
  // the light: a white panel in a frame
  const em = (c) => N.mat({ emit: 1, lit: c, id: newId(), line: 0 }), LZ = 122; L.lampBits = [];
  for (const x of [-1, 0, 1]) for (const z of [-1, 1]) { const q = box(39, 0.6, 38, x * 41.5, LH - 0.6, LZ + z * 20.2, em('#ffffff')); L.lampBits.push(q); }
  for (const [w, d, x, z, h] of [[132, 5, 0, LZ - 42, 2.4], [132, 5, 0, LZ + 42, 2.4], [5, 88, -65, LZ, 2.4], [5, 88, 65, LZ, 2.4], [1.6, 82, -20.8, LZ, 1.6], [1.6, 82, 20.8, LZ, 1.6], [126, 1.6, 0, LZ, 1.6]]) L.lampBits.push(box(w, h, d, x, LH - h / 2, z, steel({ lit: '#8c99a4', mid: '#4d5964', dark: '#1b232a', line: 0.6 })));
  for (const f of L.lampBits) f.userData.noShadow = true;
  L.lampOff = (q) => L.lampBits.forEach((m) => (m.visible = !q));                     // out of the picture, still lighting it
  // front wall: returns either side of the doors, a header above them; the two doors slide
  const DW = 62, DH = 208; L.DW = DW; const cor = box(900, 2, 700, 0, -1.2, LD + 380, steel({ lit: '#5b6873', mid: '#323c46', dark: '#12181e', floor: 1 })); L.corridor = cor; const cw = box(900, 300, 8, 0, 150, LD + 330, steel({ lit: '#7a8893', mid: '#56636e', dark: '#3a4550', line: 1, door: 1 })); L.far = [cw, box(900, 7, 10, 0, 108, LD + 325, steel({ lit: '#46525d', mid: '#323c46', dark: '#1f272f', door: 1 })), box(84, 210, 6, 96, 105, LD + 325, steel({ lit: '#4d5964', mid: '#36414b', dark: '#1f272f', line: 1, door: 1 }))]; box(LW - DW, LH, 6, -(LW + DW) / 2, LH / 2, LD + 3, wall); box(LW - DW, LH, 6, (LW + DW) / 2, LH / 2, LD + 3, wall); box(2 * DW, LH - DH, 6, 0, (LH + DH) / 2, LD + 3, steel({ lit: '#7f8c97', mid: '#4d5964', dark: '#1f272f' }));
  const door = steel({ lit: '#a3afb9', mid: '#6d7a85', dark: '#323c46', door: 1, line: 1 }); L.dl = box(DW, DH, 3, -DW / 2, DH / 2, LD + 5.5, door); L.dr = box(DW, DH, 3, DW / 2, DH / 2, LD + 5.5, steel({ lit: '#a3afb9', mid: '#6d7a85', dark: '#323c46', door: 1, line: 1 }));
  box(2.4, DH, 2, -DW - 0.5, DH / 2, LD - 0.6, steel({ lit: '#eef2f4', mid: '#a9b4bd', dark: '#3a444e', line: 1 })); box(2.4, DH, 2, DW + 0.5, DH / 2, LD - 0.6, steel({ lit: '#eef2f4', mid: '#a9b4bd', dark: '#3a444e', line: 1 })); box(2 * DW + 4, 2.4, 2, 0, DH + 1, LD - 0.6, steel({ lit: '#eef2f4', mid: '#a9b4bd', dark: '#3a444e', line: 1 }));
  // handrails
  const rail = steel({ lit: '#ffffff', mid: '#8a97a2', dark: '#1b232b', line: 1, t1: 0.45, t2: 0.0 }); const tube = (len, x, y, z, ry) => { const q = new THREE.Mesh(g(new THREE.CylinderGeometry(2.1, 2.1, len, 24)), rail); q.rotation.set(0, 0, Math.PI / 2); const h = new THREE.Group(); h.add(q); h.position.set(x, y, z); h.rotation.y = ry; G.add(h); };
  tube(170, 0, 93, 6.5, 0); tube(150, -LW + 6.5, 93, 92, Math.PI / 2); tube(150, LW - 6.5, 93, 92, Math.PI / 2);
  // the floor number over the doors: a black strip, with the arrow and a small round speaker
  const c = L.panel = document.createElement('canvas'); c.width = 1024; c.height = 256; const t = L.panelTex = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  const pm = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { t: { value: t }, uId: { value: newId() } }, vertexShader: 'out vec2 u; out float d; void main(){ u = uv; vec4 q = modelViewMatrix * vec4(position,1.); d = -q.z; gl_Position = projectionMatrix * q; }', fragmentShader: 'precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oG; in vec2 u; in float d; uniform sampler2D t; uniform float uId; void main(){ oC = vec4(texture(t, u).rgb, 1.); oG = vec4(uId, d, 1., 1.); }' });
  const pq = new THREE.Mesh(new THREE.PlaneGeometry(88, 22), pm); pq.rotation.y = Math.PI; pq.position.set(0, 224.5, LD - 0.7); pq.frustumCulled = false; pq.userData.noShadow = true; G.add(pq);
  // a flat picture on a wall: (canvas size), paint, size in cm, where, which way it looks
  const sign = (cw, ch, paint, w, h, x, y, z, ry, o = {}) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const k = c.getContext('2d'); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 8; const m = pm.clone(); m.uniforms.t.value = T; m.uniforms.uId.value = newId(); const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.y = ry; q.frustumCulled = false; q.userData.noShadow = true; G.add(q); const S = { q, draw: (...a) => { paint(k, ...a); T.needsUpdate = true; } }; S.draw(); return S; };
  // the plate: EXPRESS, 30, G, and a sheet of film coming away at one corner
  let lit = -1; L.plate = sign(520, 1040, (k, g = 0) => { k.fillStyle = '#8794a0'; k.fillRect(0, 0, 520, 1040); k.fillStyle = '#a9b5be'; k.beginPath(); k.moveTo(300, 0); k.lineTo(430, 0); k.lineTo(90, 1040); k.lineTo(-40, 1040); k.fill(); k.strokeStyle = '#1b232b'; k.lineWidth = 9; k.strokeRect(5, 5, 510, 1030);
      drawText(k, 'EXPRESS', 260, 74, { size: 78, align: 'center', col: '#14191e' }); k.fillStyle = '#14191e'; k.fillRect(60, 186, 400, 7);
      [['30', 398], ['G', 722]].forEach(([t, y], i) => { const on = i === 1 && g; k.fillStyle = '#1b232b'; k.beginPath(); k.arc(260, y, 122, 0, 7); k.fill(); k.fillStyle = on ? '#ffffff' : '#c3ccd3'; k.beginPath(); k.arc(260, y, 108, 0, 7); k.fill(); k.fillStyle = on ? '#dfe5e9' : '#a9b5be'; k.beginPath(); k.arc(260, y + 5, 92, 0, 7); k.fill(); drawText(k, t, 262, y - 44, { size: 96, align: 'center', col: '#14191e' }); });
      k.lineJoin = 'round'; k.strokeStyle = '#f4f7f8'; k.lineWidth = 6; for (const [a, b, c1, d] of [[30, 250, 150, 520], [70, 230, 230, 640], [470, 300, 392, 560], [40, 640, 110, 850], [350, 860, 430, 1010]]) { k.beginPath(); k.moveTo(a, b); k.quadraticCurveTo((a + c1) / 2 + 26, (b + d) / 2, c1, d); k.stroke(); }   // creases in the film
      k.fillStyle = '#eef2f4'; k.beginPath(); k.moveTo(520, 800); k.quadraticCurveTo(420, 850, 330, 1040); k.lineTo(520, 1040); k.fill(); k.fillStyle = '#6b7985'; k.beginPath(); k.moveTo(520, 806); k.quadraticCurveTo(470, 880, 452, 1040); k.lineTo(520, 1040); k.fill(); k.strokeStyle = '#14191e'; k.lineWidth = 7; k.beginPath(); k.moveTo(520, 800); k.quadraticCurveTo(420, 850, 330, 1040); k.stroke(); }, 30, 60, -84, 128, LD - 0.4, Math.PI);
  L.press = (g) => { if (g !== lit) { lit = g; L.plate.draw(g); } };
  // over the doors, on the corridor side
  sign(1024, 220, (k) => { k.fillStyle = '#0a0d10'; k.fillRect(0, 0, 1024, 220); k.strokeStyle = '#39434c'; k.lineWidth = 6; k.strokeRect(5, 5, 1014, 210); drawText(k, 'EXPRESS', 330, 60, { size: 100, align: 'center', col: '#f4f7f8' }); drawText(k, '30-G', 800, 60, { size: 100, align: 'center', col: '#8794a0' }); k.fillStyle = '#39434c'; k.fillRect(626, 48, 6, 124); }, 100, 21.5, 0, 224, LD + 6.6, 0);
  sign(420, 300, (k) => { k.fillStyle = '#f4f7f8'; k.fillRect(0, 0, 420, 300); drawText(k, 'NEW', 210, 54, { size: 120, align: 'center', col: '#0f1418' }); k.fillStyle = '#0f1418'; k.fillRect(50, 206, 320, 10); drawText(k, 'OPEN TODAY', 210, 232, { size: 38, align: 'center', col: '#0f1418', weight: 17 }); }, 34, 24.3, 83, 168, LD + 6.6, 0);
  // creased film on the doors themselves
  { const c2 = [[-46, 150, 34], [-30, 96, 52], [38, 170, 40], [22, 60, 46]]; for (const [x, y, h] of c2) { const q = box(0.7, h, 0.3, x, y, LD + 3.7, em('#dfe5e9')); q.rotation.z = 0.16 + (x > 0 ? -0.4 : 0.1); q.userData.noShadow = true; (L.film ||= []).push([q, x]); } }
  // across the lobby: the stairs, which is how everybody else gets down from the thirtieth floor. A ring on the floor for each of them to wait in
  { const H = L.hall = new THREE.Group(), n0 = G.children.length, z = LD + 326, fl = (c) => em(c);
    box(900, 3, 420, 0, 268, LD + 200, steel({ lit: '#39434c', mid: '#262f38', dark: '#161c22' })); for (const x of [-150, -30, 90, 210]) box(54, 1.2, 15, x, 266, z - 78, fl('#f4f7f8')); for (const x of [-90, 60]) box(54, 1.2, 15, x, 266, z - 190, fl('#f4f7f8'));
    box(112, 224, 5, 62, 112, z, steel({ lit: '#c3ccd3', mid: '#a9b5be', dark: '#4d5964', line: 1, door: 1 })); box(94, 212, 3, 62, 106, z - 2, fl('#0d1216'));
    for (let i = 0; i < 6; i++) box(94, 2.4, 1, 62, 92 - i * 15, z - 4, fl(['#57646f', '#495560', '#3c4751', '#303a43', '#252e36', '#1b232a'][i])); const hr = box(3, 128, 1.4, 84, 92, z - 5, fl('#8794a0')); hr.rotation.z = -0.62;
    sign(760, 300, (k) => { k.fillStyle = '#f4f7f8'; k.fillRect(0, 0, 760, 300); k.fillStyle = '#0f1418'; k.beginPath(); k.moveTo(34, 262); for (let i = 0; i < 4; i++) { k.lineTo(34 + i * 46, 112 + i * 50 - (i ? 0 : 0)); k.lineTo(80 + i * 46, 112 + i * 50); } k.lineTo(218, 262); k.fill(); k.lineWidth = 17; k.lineCap = k.lineJoin = 'round'; k.strokeStyle = '#0f1418'; k.beginPath(); k.arc(122, 40, 12, 0, 7); k.fill(); k.beginPath(); k.moveTo(120, 66); k.lineTo(114, 104); k.lineTo(140, 122); k.lineTo(136, 152); k.moveTo(114, 104); k.lineTo(92, 100); k.stroke(); drawText(k, 'STAIRS', 500, 82, { size: 136, align: 'center', col: '#0f1418' }); }, 96, 37.9, 62, 246, z - 4, Math.PI);
    for (const x of [-26, -118]) { const c = document.createElement('canvas'); c.width = c.height = 128; const q = new THREE.Mesh(g(new THREE.RingGeometry(23, 29, 40)), fl('#c3ccd3')); q.rotation.x = -Math.PI / 2; q.position.set(x, 0.3, z - 52); q.frustumCulled = false; q.userData.noShadow = true; G.add(q); }
    const all = G.children.splice(n0); for (const q of all) { q.parent = null; q.userData.noShadow = true; H.add(q); } G.add(H); H.visible = false; }
  L.floorNo = -1; L.show = (txt, arrow = 1, ring = 0) => { const k = txt + arrow + ring.toFixed(2); if (k === L.key) return; L.key = k; drawPanel(c.getContext('2d'), txt, arrow, ring); t.needsUpdate = true; };
  L.open = (o) => { L.dl.position.x = -DW / 2 - o * DW * 0.98; L.dr.position.x = DW / 2 + o * DW * 0.98; for (const [q, x] of L.film || []) q.position.x = x + (x < 0 ? -1 : 1) * o * DW * 0.98; };
  L.group = G; L.show('30', 1); return L;
}
// our own figures: seven cut strokes, slanted, a little gap at every joint
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', G: 'afedc.' };
export function digit(g, ch, x, y, w, h, t, col) {
  g.fillStyle = col; const s = SEG[ch] || '', k = t * 0.5, H = h / 2, sl = -0.1; const P = (a) => { g.beginPath(); a.forEach(([u, v], i) => { const X = x + u - (v - h) * -sl * 0 + (h - v) * 0.1, Y = y + v; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill(); }, q = 3;
  const hor = (v) => P([[k + q, v], [t + q * 0.6, v - k], [w - t - q * 0.6, v - k], [w - k - q, v], [w - t - q * 0.6, v + k], [t + q * 0.6, v + k]]), ver = (u, a, b) => P([[u, a + q], [u + k, a + k + q * 0.6], [u + k, b - k - q * 0.6], [u, b - q], [u - k, b - k - q * 0.6], [u - k, a + k + q * 0.6]]);
  if (s.includes('a')) hor(k); if (s.includes('g')) hor(H); if (s.includes('d')) hor(h - k); if (s.includes('f')) ver(k, k, H); if (s.includes('b')) ver(w - k, k, H); if (s.includes('e')) ver(k, H, h - k); if (s.includes('c')) ver(w - k, H, h - k); if (s.includes('.')) P([[w * 0.55, H - k], [w - k, H - k], [w - k, H + k], [w * 0.55, H + k]]);
}
function drawPanel(g, txt, arrow, ring) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0d10'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#39434c'; g.lineWidth = 6; g.strokeRect(5, 5, 1014, 246);
  const w = 92, n = txt.length, x0 = 512 - (n * w + (n - 1) * 34) / 2 - 10; [...txt].forEach((c, i) => digit(g, c, x0 + i * (w + 34), 38, w, 180, 27, '#f4f7f8'));
  g.fillStyle = arrow ? '#f4f7f8' : '#222a32'; g.beginPath(); if (arrow === 2 || arrow === -2) { g.moveTo(700, 172); g.lineTo(790, 172); g.lineTo(745, 88); } else { g.moveTo(700, 92); g.lineTo(790, 92); g.lineTo(745, 176); } g.closePath(); if (arrow === -2) g.fillStyle = '#222a32'; g.fill();   // 1 down, 2 up; 0 and -2 unlit
  g.fillStyle = '#2a333c'; g.beginPath(); g.arc(168, 128, 62, 0, 7); g.fill(); g.fillStyle = '#0a0d10'; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const u = i * 15 + (j & 1 ? 7 : 0), v = j * 13; if (u * u + v * v < 2300) { g.beginPath(); g.arc(168 + u, 128 + v, 4.8, 0, 7); g.fill(); } }   // the speaker
}
