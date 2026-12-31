// The world outside the lift: a square in low sun, a yard of bells, a restaurant that's listening. Built from simple solids, lit the same way.
import * as THREE from 'three';
import { mesh, newId } from './actors.js';
const { sin, cos, PI, sqrt, abs, max, min } = Math;
export const rnd = (seed) => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const aS = (g) => { g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; };
export const kit = (N) => {
  const m = (geo, stuff, o = {}) => mesh(N, aS(geo), stuff, o);
  return { m, cap: (r, len, stuff, o) => m(new THREE.CapsuleGeometry(r, len, 5, 14), stuff, o), ball: (r, stuff, o) => m(new THREE.SphereGeometry(r, 18, 14), stuff, o), box: (a, b, c, stuff, o) => m(new THREE.BoxGeometry(a, b, c), stuff, o), rod: (r, len, stuff, o) => m(new THREE.CylinderGeometry(r, r, len, 12), stuff, o),
    lathe: (pts, stuff, o, seg = 40) => m(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), stuff, o), ring: (R, r, stuff, o) => m(new THREE.TorusGeometry(R, r, 8, 40), stuff, o),
    grp: (...q) => { const g = new THREE.Group(); g.add(...q); return g; } };
};
const at = (q, x, y, z, rx = 0, ry = 0, rz = 0) => { q.position.set(x, y, z); q.rotation.set(rx, ry, rz); return q; };
const tones = (lit, mid, dark) => ({ lit, mid, dark, rim: mid, t1: 0.2, t2: 0.3 });

// ---- somebody small: walks, runs, rides
export function walker(N, o = {}) {
  const K = kit(N), id = newId(), c = o.coat || tones('#5d6b78', '#3d4853', '#1b2229'), s = tones('#ecdcc8', '#b59f87', '#5b4c3f'), l = o.legs || tones('#4a545e', '#2f373f', '#161b20'), h = tones(o.hair || '#4a4038', '#2c2621', '#15110e'), q = { id };
  const G = new THREE.Group(), body = new THREE.Group(), tor = K.cap(16, 34, 'cloth', { ...c, ...q }), head = K.ball(11, 'skin', { ...s, ...q }), hair = K.ball(12, 'cloth', { ...h, ...q }); G.add(body); body.position.y = 92; body.add(tor); at(tor, 0, 30, 0); tor.scale.set(1.12, 1, 0.78); body.add(head, hair); at(head, 0, 74, 2); at(hair, 0, 77.5, -2.4); hair.scale.set(1, 0.92, 1);
  const limb = (r, a, b, st, foot) => { const A = new THREE.Group(), B = new THREE.Group(), u = K.cap(r, a, 'cloth', { ...st, ...q }), v = K.cap(r * 0.82, b, 'cloth', { ...(foot === 'hand' ? st : st), ...q }); u.position.y = -a / 2; v.position.y = -b / 2; A.add(u, B); B.position.y = -a; B.add(v); const e = foot === 'hand' ? K.ball(4.6, 'skin', { ...s, ...q }) : K.cap(4.6, 13, 'cloth', { ...tones('#2b3138', '#1b2026', '#0e1114'), ...q }); if (foot === 'hand') e.position.y = -b - 3; else { e.rotation.x = PI / 2; e.position.set(0, -b - 1, 6); } B.add(e); return [A, B]; };
  const L = [limb(7.4, 42, 42, l), limb(7.4, 42, 42, l)], R = [limb(5.4, 28, 26, c, 'hand'), limb(5.4, 28, 26, c, 'hand')]; L.forEach(([A], i) => { body.add(A); A.position.set(i ? 9 : -9, 4, 0); }); R.forEach(([A], i) => { body.add(A); A.position.set(i ? 21 : -21, 54, 0); });
  G.userData = { body, L, R, head, run(ph, k = 1) {                          // k: 0.4 a walk, 1 flat out
      const a = sin(ph), b = cos(ph); L.forEach(([A, B], i) => { const s1 = i ? a : -a, c1 = i ? b : -b; A.rotation.x = -s1 * 0.95 * k - 0.12 * k; B.rotation.x = (0.25 + 1.25 * max(0, c1)) * k; }); R.forEach(([A, B], i) => { const s1 = i ? -a : a; A.rotation.x = -s1 * 1.0 * k; A.rotation.z = (i ? 1 : -1) * 0.16; B.rotation.x = -(0.35 + 1.15 * k); }); body.rotation.x = 0.34 * k; body.position.y = 92 + abs(b) * 7 * k - 5 * k; },
    stand() { L.forEach(([A, B]) => { A.rotation.set(0, 0, 0); B.rotation.set(0, 0, 0); }); R.forEach(([A, B], i) => { A.rotation.set(0, 0, (i ? 1 : -1) * 0.1); B.rotation.set(-0.2, 0, 0); }); body.rotation.set(0, 0, 0); body.position.y = 92; } };
  return G;
}

// ---- a bicycle, with a bell on it like any other
export function bicycle(N) {
  const K = kit(N), G = new THREE.Group(), F = tones('#56707a', '#364a53', '#18222a'), T = tones('#3b4248', '#22272c', '#101317'), S = tones('#f2efe6', '#b9b6ab', '#6c6a62'), W = [];
  for (const x of [-52, 52]) { const w = new THREE.Group(); w.add(K.ring(33, 1.9, 'cloth', T)); for (let i = 0; i < 9; i++) { const s = K.rod(0.34, 64, 'paper', S); s.rotation.z = i / 9 * PI; w.add(s); } const v = K.box(5, 3, 1.4, 'paper', S); v.position.set(0, 24, 0); w.add(v); w.position.set(x, 34, 0); G.add(w); W.push(w); }
  const tube = (a, b, r = 1.7) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), q = K.rod(r, d.length(), 'cloth', F); q.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); G.add(q); return q; };
  tube([-52, 34, 0], [-8, 30, 0]); tube([-52, 34, 0], [-16, 82, 0]); tube([-8, 30, 0], [-18, 90, 0]); tube([-16, 80, 0], [38, 84, 0]); tube([-8, 30, 0], [40, 76, 0]); tube([52, 34, 0], [37, 96, 0]); tube([33, 99, -24], [33, 99, 24], 1.5); const seat = K.cap(4.6, 14, 'cloth', T); seat.rotation.z = PI / 2; at(seat, -19, 93, 0, 0, 0, PI / 2); G.add(seat);
  const bell = K.grp(at(K.ball(5.4, 'brass'), 0, 0, 0), at(K.box(2, 1.4, 7, 'ink'), 0, -2, 4)); bell.children[0].scale.y = 0.72; at(bell, 34, 104, 13); G.add(bell); G.userData = { W, bell }; return G;
}

export function buildStreet(N) {
  const K = kit(N), G = new THREE.Group(), R = rnd(103), c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 2048); g.strokeStyle = '#520000'; g.lineWidth = 3;
  for (let i = 0; i <= 32; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(2048, i * 64); g.stroke(); for (let j = 0; j < 16; j++) { const x = j * 128 + (i % 2 ? 64 : 0); g.beginPath(); g.moveTo(x, i * 64); g.lineTo(x, i * 64 + 64); g.stroke(); } }
  g.fillStyle = '#520000'; g.beginPath(); g.arc(1024 + 260, 1024 + 210, 30, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(1284, 1234, 24, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; const ground = K.m(new THREE.PlaneGeometry(5200, 5200), 'paper', { lit: '#ddd6c7', mid: '#b9b4a8', dark: '#66717f', rim: '#66717f', t1: 0.05, t2: 2, map: t, box: [-2600, -2600, 2600, 2600], zmin: -99, line: 0, rough: 0 }); ground.rotation.x = -PI / 2; G.add(ground);
  const pal = [['#5d6b78', '#3d4853', '#1b2229'], ['#8c8474', '#645d50', '#2c2822'], ['#6f8078', '#4a5851', '#20272a'], ['#b7ad9a', '#887f6e', '#3b362e'], ['#3f4a55', '#29313a', '#13181d'], ['#7d7264', '#574f44', '#262119'], ['#94a3ab', '#66737b', '#2a3238'], ['#4d5a4c', '#353f35', '#171c18']], P = [];
  for (let i = 0; i < 46; i++) { const p = pal[(R() * pal.length) | 0], w = walker(N, { coat: tones(...p), hair: ['#4a4038', '#6b5a45', '#2a2622', '#c9c0b0', '#8a7a62'][(R() * 5) | 0] }), a = i * 2.39996 + R() * 0.7, r = 190 + 1050 * sqrt((i + 0.6) / 46), q = { w, x: cos(a) * r, z: sin(a) * r * 0.95 - 60, dir: R() * 6.283, ph: R() * 6.283, sp: 560 + R() * 230, wait: 0.05 + R() * 0.16 + r * 0.00008, veer: (R() - 0.5) * 0.7 }; w.scale.setScalar(0.93 + R() * 0.12); G.add(w); P.push(q); }
  // one of them has a dark red cap, and everybody else's troubles are his opportunity
  const thief = walker(N, { coat: tones('#59606a', '#3a4048', '#1a1e23'), hair: '#5a2126' }); G.add(thief); const caseB = K.grp(K.box(44, 30, 11, 'cloth', tones('#6d5b47', '#4a3d2f', '#211b15'))); G.add(caseB);
  const two = [walker(N, { coat: tones('#46525e', '#2d363f', '#14191e'), hair: '#3a332d' }), walker(N, { coat: tones('#a89e8c', '#7a7263', '#35302a'), hair: '#8a7a62' })]; G.add(...two);
  const bike = bicycle(N), rider = walker(N, { coat: tones('#7e929b', '#55656d', '#232c31'), hair: '#4a4038' }); G.add(bike, rider);
  const cups = [0, 1, 2, 3].map(() => { const q = K.grp(K.lathe([[0, 0], [3, 0], [4.2, 11], [0, 11]], 'paper', {}, 14)); G.add(q); return q; });
  // the far side of the square: plain fronts with rows of windows, in the sun
  const town = new THREE.Group(); G.add(town); { const wc = document.createElement('canvas'); wc.width = 512; wc.height = 1024; const w = wc.getContext('2d'); w.fillStyle = '#000'; w.fillRect(0, 0, 512, 1024); w.fillStyle = '#3a0000'; for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { w.fillRect(38 + i * 92, 60 + j * 104, 52, 72); } w.fillStyle = '#1e0000'; for (let j = 0; j < 10; j++) w.fillRect(0, 44 + j * 104, 512, 6); const T = new THREE.CanvasTexture(wc); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 8;
    [[-1500, 620, 900, '#cdbfa9'], [-880, 600, 1240, '#d8ceba'], [-270, 600, 1010, '#c6b9a6'], [350, 620, 1330, '#d3c8b5'], [960, 580, 960, '#cbbda8'], [1540, 560, 1180, '#d6cbb8']].forEach(([x, wd, h, c]) => { const b = K.box(wd, h, 200, 'paper', { lit: c, mid: '#b3aa9a', dark: '#8b8f99', rim: '#8b8f99', t1: 0.05, t2: 2, map: T, box: [-wd / 2, -h / 2, wd / 2, h / 2], zmin: 99, line: 0.4, rough: 0 }); at(b, x + wd / 2 - 300, h / 2, -2300); town.add(b); }); }
  return { G, P, thief, caseB, two, bike, rider, cups, ground, town };
}

// ---- a bell, any size: the same curve the founders used
const PROFILE = [[0, 1.0], [0.16, 0.995], [0.3, 0.96], [0.38, 0.9], [0.42, 0.8], [0.45, 0.62], [0.5, 0.42], [0.58, 0.24], [0.7, 0.1], [0.8, 0.02], [0.82, 0], [0.76, 0.0], [0.68, 0.05], [0.5, 0.26], [0.4, 0.6], [0.3, 0.86], [0, 0.9]];
export function bellOf(N, r, stuff = 'brass') { const K = kit(N), id = newId(), b = K.lathe(PROFILE.map(([x, y]) => [x * r * 1.22, y * r * 1.55]), stuff, { id }, 44), G = new THREE.Group(); G.add(b); const c = K.ring(r * 0.17, r * 0.045, stuff, { id }); c.position.y = r * 1.68; G.add(c); for (const y of [0.12, 0.3, 0.86]) { const q = K.ring(r * 1.22 * (y > 0.5 ? 0.405 : y > 0.2 ? 0.552 : 0.69), r * 0.022, stuff, { id }); q.rotation.x = PI / 2; q.position.y = y * r * 1.55; G.add(q); } return G; }
export function buildYard(N) {
  const K = kit(N), G = new THREE.Group(), R = rnd(77), B = []; const ground = K.m(new THREE.PlaneGeometry(6000, 6000), 'paper', { lit: '#c9c2b3', mid: '#a09a8d', dark: '#4b5058', rim: '#4b5058', t1: 0.05, t2: 2, line: 0 }); ground.rotation.x = -PI / 2; G.add(ground);
  const wall = K.box(3000, 420, 20, 'paper', { lit: '#a8b0b2', mid: '#7f898d', dark: '#3f474d', rim: '#3f474d', t1: 0.1, t2: 0.2, line: 0.5 }); at(wall, 0, 210, -560); G.add(wall);
  // a mound: big ones at the bottom, small ones anywhere, none of them the right way up
  const put = (r, x, y, z, tilt, st) => { const b = bellOf(N, r, st); b.position.set(x, y, z); b.rotation.set(tilt * cos(R() * 6.28), R() * 6.28, tilt * sin(R() * 6.28)); G.add(b); B.push(b); };
  const H = (x, z) => 190 * max(0, 1 - (x * x / (330 * 330) + (z + 120) ** 2 / (250 * 250))) ** 0.8;
  for (let i = 0; i < 120; i++) { const a = R() * 6.283, q = sqrt(R()), x = cos(a) * q * 330, z = -120 + sin(a) * q * 240, big = R(), r = big > 0.86 ? 44 + R() * 22 : big > 0.45 ? 20 + R() * 14 : 7 + R() * 9; put(r, x, max(0, H(x, z) - r * 0.9 - 6 + R() * 12), z, 0.5 + R() * 2.4, R() > 0.72 ? 'iron' : 'brass'); }
  for (let i = 0; i < 26; i++) { const a = R() * 6.283, d = 280 + R() * 190, r = 5 + R() * 15; put(r, cos(a) * d, 0, -110 + sin(a) * d * 0.78, 1.2 + R() * 0.8, R() > 0.7 ? 'iron' : 'brass'); }
  { const b = bellOf(N, 46, 'iron'); b.position.set(44, 34, -92); b.rotation.set(0.35, 0.6, -0.5); G.add(b); const c = bellOf(N, 24, 'brass'); c.position.set(12, 74, -84); c.rotation.set(-0.5, 0, 0.7); G.add(c); }
  const last = bellOf(N, 27, 'brass'); G.add(last); return { G, B, last, ground, wall };
}

export function buildRestaurant(N, M) {
  const K = kit(N), G = new THREE.Group(), warm = { lit: '#8c7a62', mid: '#64553f', dark: '#2a241c', rim: '#4a4031' };
  const floor = K.m(new THREE.PlaneGeometry(2400, 2400), 'paper', { lit: '#6b5a46', mid: '#4e4132', dark: '#231d17', rim: '#231d17', t1: 0.4, t2: 2, line: 0 }); floor.rotation.x = -PI / 2; G.add(floor);
  const wall = K.box(1600, 420, 10, 'paper', { lit: '#3f5a52', mid: '#2e443e', dark: '#17231f', rim: '#17231f', t1: 0.24, t2: 0.3, line: 0.5 }); at(wall, 0, 210, -520); G.add(wall); const dado = K.box(1600, 6, 14, 'paper', warm); at(dado, 0, 118, -512); G.add(dado);
  for (const x of [-262, 262]) { const f = K.box(112, 86, 5, 'paper', { lit: '#c7ad76', mid: '#8e7647', dark: '#40341e', rim: '#40341e' }), p = K.box(98, 72, 6, 'paper', { lit: '#77888a', mid: '#54666a', dark: '#2a3639', rim: '#2a3639' }); at(f, x, 208, -512); at(p, x, 208, -511); G.add(f, p); }
  const table = (r = 44) => { const T = new THREE.Group(), pts = [[0, 75], [r - 1, 75], [r, 74.4]]; const top = K.lathe(pts, 'cream'); const skirt = K.m(new THREE.LatheGeometry([[r, 74.6], [r + 0.8, 70], [r + 2, 58], [r + 3, 42]].map(([x, y]) => new THREE.Vector2(x, y)), 96), 'cream'); const p = skirt.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = (74.6 - y) / 32, w = 1 + k * 0.085 * sin(a * 11) + k * 0.04 * sin(a * 5 + 1); p.setXYZ(i, x * w, y, z * w); } skirt.geometry.computeVertexNormals(); T.add(top, skirt); return T; };
  const glass = () => K.lathe([[0, 0], [3.4, 0], [3.4, 0.4], [0.5, 1], [0.45, 9], [2.6, 11], [4.0, 15], [3.9, 20], [3.4, 23]], 'paper', { lit: '#ffffff', mid: '#cfd8d4', dark: '#7d8c86', line: 0.7 }, 22), wine = () => { const w = K.lathe([[0, 11.4], [2.5, 11.4], [3.75, 15], [3.72, 16.6], [0, 16.6]], 'paper', { lit: '#b9a56a', mid: '#94824d', dark: '#594d2b' }, 22); return w; }, plate = (r = 12) => K.lathe([[0, 0.4], [r * 0.6, 0.5], [r, 2], [r + 0.4, 2], [r * 0.62, 0], [0, 0]], 'paper', { line: 0.7 }, 36);
  const candle = () => { const g = K.grp(K.lathe([[0, 0], [5, 0], [5.2, 1.4], [1.6, 2.2], [1.6, 4], [0, 4]], 'brass', {}, 22), at(K.rod(1.15, 13, 'cream'), 0, 10.5, 0)); const f = K.lathe([[0, 0], [0.9, 1.2], [1.05, 2.4], [0.5, 4.6], [0, 6]], 'glow', { emit: 1, lit: '#ffe9a8', line: 0 }, 12); f.position.y = 17.6; g.add(f); g.userData.f = f; return g; };
  const lay = (T, two = 1) => { for (const s of [-1, 1]) { const p = plate(), g = glass(), w = wine(), f = K.box(0.9, 0.4, 17, 'paper'), k = K.box(1.1, 0.4, 19, 'paper'); at(p, s * 27, 75, 6); at(g, s * 20, 75, -11); at(w, s * 20, 75, -11); at(f, s * 27 - 15, 75.4, 6); at(k, s * 27 + 15, 75.4, 6); T.add(p, g, w, f, k); } const c = candle(); at(c, 0, 75, -8); T.add(c); T.userData.c = c; return T; };
  const chair = () => { const c = { lit: '#6d5038', mid: '#4b3626', dark: '#201711', rim: '#201711' }, g = new THREE.Group(); g.add(at(K.box(42, 5, 42, 'cloth', c), 0, 46, 0), at(K.box(42, 9, 4, 'cloth', c), 0, 92, -21), at(K.box(42, 7, 4, 'cloth', c), 0, 74, -21)); for (const [x, z, h] of [[-19, -21, 98], [19, -21, 98], [-19, 19, 46], [19, 19, 46]]) g.add(at(K.box(4, h, 4, 'cloth', c), x, h / 2, z)); return g; };
  const main = lay(table(46)); G.add(main); const chairs = [chair(), chair()]; at(chairs[0], -72, 0, 0, 0, PI / 2); at(chairs[1], 72, 0, 0, 0, -PI / 2); G.add(...chairs);
  // the others: three more tables, everybody at them with their heads on one side, and a waiter who's stopped pouring
  const cols = [['#7d8a80', '#55625a', '#262d29'], ['#8a7a66', '#5f5344', '#2a241d'], ['#5c6c7c', '#3e4a57', '#1b2128'], ['#9a8f7c', '#6b6354', '#2f2b24'], ['#6a5a6c', '#483d4a', '#201b21'], ['#4f6058', '#36433d', '#181e1b']], X = [];
  [[-215, -190], [205, -230], [-20, -380]].forEach(([x, z], i) => { const T = lay(table(42)); at(T, x, 0, z, 0, i * 0.5); G.add(T); for (const s of [-1, 1]) { const w = walker(N, { coat: tones(...cols[(i * 2 + (s > 0 ? 1 : 0)) % 6]), hair: ['#3c332b', '#8d7b60', '#d6d0c2', '#5a4a3a', '#2a2521', '#a08a68'][(i * 2 + (s > 0 ? 1 : 0)) % 6] }); w.userData.stand(); w.userData.L.forEach(([A, B]) => { A.rotation.x = -PI / 2; B.rotation.x = PI / 2; }); w.userData.R.forEach(([A, B], j) => { A.rotation.set(-0.75, 0, (j ? 1 : -1) * 0.12); B.rotation.x = -0.85; }); const c = chair(), o = new THREE.Group(); o.add(c, w); w.position.y = -45; o.position.set(x + s * 68 * cos(i * 0.5), 0, z - s * 68 * sin(i * 0.5)); o.rotation.y = s > 0 ? -PI / 2 + i * 0.5 : PI / 2 + i * 0.5; G.add(o); X.push(w); } });
  const waiter = walker(N, { coat: tones('#f4efe4', '#bfb8a8', '#5c564b'), hair: '#2a2521' }); waiter.userData.stand(); waiter.userData.R[1][0].rotation.set(-1.1, 0, 0.1); waiter.userData.R[1][1].rotation.x = -0.5; at(waiter, 158, 0, -318, 0, -1.0); G.add(waiter); X.push(waiter);
  const spoon = K.grp(at(K.box(1.1, 0.5, 13, 'paper'), 0, 0, 0), (() => { const b = K.ball(2.2, 'paper'); b.scale.set(1, 0.4, 1.4); b.position.z = 8; return b; })()); G.add(spoon);
  return { G, main, X, waiter, spoon, wall };
}
