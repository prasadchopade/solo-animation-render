// The lift: 210 wide, 190 deep, 240 high (cm). The back wall is z = 0, the doors are z = 190, x runs across. Steel drawn in hard bands.
import * as THREE from 'three';
import { HEX } from './noir.js';
import { mesh, newId } from './actors.js';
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
  const em = (c) => N.mat({ emit: 1, lit: c, id: newId(), line: 0 }); L.lamp = box(116, 0.6, 76, 0, LH - 0.4, 92, em('#ffffff')); L.lamp.userData.noShadow = true; L.lampBits = [L.lamp];
  for (const [w, d, x, z] of [[124, 4, 0, 52], [124, 4, 0, 132], [4, 84, -60, 92], [4, 84, 60, 92]]) { const f = box(w, 1.6, d, x, LH - 0.8, z, steel({ lit: '#8c99a4', mid: '#3a444e', dark: '#11161b' })); f.userData.noShadow = true; L.lampBits.push(f); }
  L.lampOff = (q) => L.lampBits.forEach((m) => (m.visible = !q));                     // out of the picture, still lighting it
  // front wall: returns either side of the doors, a header above them; the two doors slide
  const DW = 62, DH = 208; L.DW = DW; box(LW - DW, LH, 6, -(LW + DW) / 2, LH / 2, LD + 3, wall); box(LW - DW, LH, 6, (LW + DW) / 2, LH / 2, LD + 3, wall); box(2 * DW, LH - DH, 6, 0, (LH + DH) / 2, LD + 3, steel({ lit: '#7f8c97', mid: '#4d5964', dark: '#1f272f' }));
  const door = steel({ lit: '#a3afb9', mid: '#6d7a85', dark: '#323c46', door: 1, line: 1 }); L.dl = box(DW, DH, 3, -DW / 2, DH / 2, LD + 5.5, door); L.dr = box(DW, DH, 3, DW / 2, DH / 2, LD + 5.5, steel({ lit: '#a3afb9', mid: '#6d7a85', dark: '#323c46', door: 1, line: 1 }));
  box(2.4, DH, 2, -DW - 0.5, DH / 2, LD - 0.6, steel({ lit: '#eef2f4', mid: '#a9b4bd', dark: '#3a444e', line: 1 })); box(2.4, DH, 2, DW + 0.5, DH / 2, LD - 0.6, steel({ lit: '#eef2f4', mid: '#a9b4bd', dark: '#3a444e', line: 1 })); box(2 * DW + 4, 2.4, 2, 0, DH + 1, LD - 0.6, steel({ lit: '#eef2f4', mid: '#a9b4bd', dark: '#3a444e', line: 1 }));
  // handrails
  const rail = steel({ lit: '#ffffff', mid: '#8a97a2', dark: '#1b232b', line: 1, t1: 0.45, t2: 0.0 }); const tube = (len, x, y, z, ry) => { const q = new THREE.Mesh(g(new THREE.CylinderGeometry(2.1, 2.1, len, 24)), rail); q.rotation.set(0, 0, Math.PI / 2); const h = new THREE.Group(); h.add(q); h.position.set(x, y, z); h.rotation.y = ry; G.add(h); };
  tube(170, 0, 93, 6.5, 0); tube(150, -LW + 6.5, 93, 92, Math.PI / 2); tube(150, LW - 6.5, 93, 92, Math.PI / 2);
  // the floor number over the doors: a black strip, with the arrow and a small round speaker
  const c = L.panel = document.createElement('canvas'); c.width = 1024; c.height = 256; const t = L.panelTex = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  const pm = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { t: { value: t }, uId: { value: newId() } }, vertexShader: 'out vec2 u; out float d; void main(){ u = uv; vec4 q = modelViewMatrix * vec4(position,1.); d = -q.z; gl_Position = projectionMatrix * q; }', fragmentShader: 'precision highp float; layout(location=0) out vec4 oC; layout(location=1) out vec4 oG; in vec2 u; in float d; uniform sampler2D t; uniform float uId; void main(){ oC = vec4(texture(t, u).rgb, 1.); oG = vec4(uId, d, 1., 1.); }' });
  const pq = new THREE.Mesh(new THREE.PlaneGeometry(88, 22), pm); pq.rotation.y = Math.PI; pq.position.set(0, 224.5, LD - 0.7); pq.frustumCulled = false; pq.userData.noShadow = true; G.add(pq);
  L.floorNo = -1; L.show = (txt, arrow = 1, ring = 0) => { const k = txt + arrow + ring.toFixed(2); if (k === L.key) return; L.key = k; drawPanel(c.getContext('2d'), txt, arrow, ring); t.needsUpdate = true; };
  L.open = (o) => { L.dl.position.x = -DW / 2 - o * DW * 0.98; L.dr.position.x = DW / 2 + o * DW * 0.98; };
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
  g.fillStyle = arrow ? '#f4f7f8' : '#2a333c'; g.beginPath(); g.moveTo(700, 92); g.lineTo(790, 92); g.lineTo(745, 176); g.closePath(); g.fill();   // down
  g.fillStyle = '#2a333c'; g.beginPath(); g.arc(280, 128, 58, 0, 7); g.fill(); g.fillStyle = '#0a0d10'; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const u = i * 15 + (j & 1 ? 7 : 0), v = j * 13; if (u * u + v * v < 2300) { g.beginPath(); g.arc(280 + u, 128 + v, 4.6, 0, 7); g.fill(); } }   // the speaker
}
