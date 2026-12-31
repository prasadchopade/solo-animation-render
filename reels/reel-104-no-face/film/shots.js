// shots.js: the film's shots. Each one is a place, a camera that never moves, and what the people do at time t (seconds from
// the shot's own start). frame(t) is a pure function: poses in, picture out.
import { THREE, G, V3, lin, roomMeshes, shotCam, solidGeo, cloth, place, skin, lettering, canvasTex } from './paint.js';
import { shape } from './flat.js';
import { SHOTS, BA, TR, NOTE, S2 } from './sets.js';
import { Solid, vadd, vsub, vmul, vmix, vnorm } from './sdf.js';
import { Room } from './geom.js';
import * as P from './person.js';
import * as Q from './people.js';
import { atMirror, brushing, onCheeks } from './her.js';
import { paperHands } from './hands.js';
import { medic } from './medic.js';
import { herMirror } from './mirror.js';
import { husband } from './faces.js';
import { frontDoor } from './sister.js';
import { street, shade, day } from './street.js';
import { Rig, inCoat, PAL } from './woman.js';
import { crowd, MORNING } from './crowd.js';
import { crowd as oldCrowd, surgeon } from './men.js';

// the drawings: two sheets the size of the picture for each layer, cleared and drawn again every frame
const PADS = [];
export function sheet(i, draw) { const p = PADS[i] || (PADS[i] = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; return c; })); p.forEach((c, k) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); g.save(); draw(g, k === 0); g.restore(); }); return { lit: p[0], shade: p[1] }; }

const LIGHT = {};
export async function loadLight(id) { if (id === 'flat') return null; if (LIGHT[id]) return LIGHT[id]; const L = await (await fetch('light/' + id + '.json')).json(), t = await new THREE.TextureLoader().loadAsync('light/' + id + '.webp'); t.colorSpace = THREE.NoColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return (LIGHT[id] = { ...L, tex: t }); }

// a patch of sun placed by hand: white where it lands
const MASKS = {};
export function patch(id, draw) { if (MASKS[id]) return MASKS[id]; const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920); g.fillStyle = '#fff'; draw(g); return (MASKS[id] = c); }
const quad = (g, P, f = '#fff') => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = f; g.fill(); };

// what came out of number 12 that night: flat dark tongues across the ceiling, darkest over the door
const wob = (P, a, seed) => P.map(([x, y], i) => [x + a * Math.sin(i * 2.7 + seed), y + a * Math.cos(i * 3.9 + seed * 1.7)]);
const TONES = [['#c6b9ab', 1], ['#8d8078', 0.78], ['#4b4344', 0.56], ['#1b171a', 0.36]];
// a half circle of tongues round a point on an edge. (cx, cy) the point, rx, ry how far it reaches, a0..a1 degrees
const fan = (g, cx, cy, rx, ry, a0, a1, seed, n = 15) => { for (const [c, k] of TONES) { const P = [[cx + Math.cos(a0 * Math.PI / 180) * rx * k, cy + Math.sin(a0 * Math.PI / 180) * ry * k, 1]]; for (let i = 0; i <= n; i++) { const q = (a0 + (a1 - a0) * i / n) * Math.PI / 180, r = k * (i % 2 ? 1.0 + 0.08 * Math.sin(i * 2.3 + seed) : 0.80 + 0.07 * Math.sin(i * 1.7 + seed * 2 + k * 5)); P.push([cx + Math.cos(q) * rx * r, cy + Math.sin(q) * ry * r]); } P.push([cx + Math.cos(a1 * Math.PI / 180) * rx * k, cy + Math.sin(a1 * Math.PI / 180) * ry * k, 1]); shape(g, P, c); } };
let SOOT = null; const soot = () => SOOT || (SOOT = {
  // the ceiling: 2.3 m across, 7.8 m along; number 12 is at the right edge
  soot: canvasTex(700, 2100, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); fan(g, W + 8, H * 0.484, W * 1.02, H * 0.345, 90, 270, 3, 17); }),
  // the wall over the door: 3.65 m along, 0.56 m up. The door is 0.85 m wide in the middle
  sootw: canvasTex(1460, 224, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); const m = W * 0.5, d = 190; for (const [c, k] of TONES) { const e = 150 * k * k + 26, u = 500 * k; shape(g, [[m - d - e, H + 4, 1], [m - d - e * 1.5, H * 0.72], [m - d - e - u * 0.34, H * 0.42], [m - d - u * 0.72, H * 0.16], [m - d - u, -20, 1], [m + d + u, -20, 1], [m + d + u * 0.70, H * 0.18], [m + d + e + u * 0.30, H * 0.46], [m + d + e * 1.6, H * 0.76], [m + d + e, H + 4, 1]], c); } }),
  // beside the door: it licked round the frame. The door is at the right edge
  soots: canvasTex(300, 408, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); for (const [c, k] of TONES) { const w = W * 0.62 * k; shape(g, [[W + 4, -8, 1], [W - w * 1.5, -8, 1], [W - w * 0.98, H * 0.16], [W - w * 1.06, H * 0.30], [W - w * 0.62, H * 0.44], [W - w * 0.66, H * 0.60 * k + H * 0.06], [W - w * 0.28, H * 0.74 * k + H * 0.05], [W + 4, H * 0.96 * k, 1]], c); } }),
});


export class Shot {
  // where somebody touches the floor, or a seat
  stand(p, b, sit) { const f = (v, r) => { const w = new THREE.Vector3(...v).applyMatrix4(p.g.matrixWorld); this.feet.push([w.x, Math.max(0.01, w.y - 0.07), w.z, r]); }; p.g.updateMatrixWorld(true); for (const k of ['L', 'R']) { const G2 = b['leg' + k]; f(vadd(G2.A, P.app(G2.R, [0, 0, 0.05])), 0.15); } if (sit) { const w = new THREE.Vector3(...b.hip.o).applyMatrix4(p.g.matrixWorld); this.feet.push([w.x, w.y - 0.10, w.z, 0.24]); } }
  constructor(set, o = {}) { this.set = set; this.o = o; this.feet = []; }
  ready() { if (this.scene) return this; const S = this.S = SHOTS[this.set]; this.L = LIGHT[this.set]; this.scene = new THREE.Scene(); this.room = roomMeshes(S.room(), { sky: this.o.sky ?? 1.4, glow: this.o.glow, tex: ['corridor-evening', 'corridor-fire', 'corridor-back', 'corridor-after'].includes(this.set) ? soot() : null }); this.scene.add(this.room); this.cam = shotCam(this.o.cam || S.cam, 1080, 1920); this.build(); return this; }
  light(painter) {
    const { S, L, o } = this; G.uBake.value = L.tex; G.uBakeOn.value = o.noBake ? 0 : 1; G.uBakeGain.value = L.gain * (o.bg ?? 1); G.uBakeTint.value.set(...(o.tint || [1, 1, 1])); G.uExpo.value = o.expo ?? 1; G.uSteps.value = o.steps ?? 0; G.uSat.value = o.sat ?? 1.06; G.uFillCol.value.set(...(o.fill || [0, 0, 0])); if (o.fillPos) G.uFillPos.value.set(...o.fillPos); G.uShadow.value.set(...(o.shadow || [1, 1, 1])); G.uLight.value.set(...(o.bright || [1, 1, 1])); G.uGobo.value.set(0, 0, 0, 0); 
    if (S.sun) painter.setSun(o.sunAt ? S2(...o.sunAt) : S.sun.dir, S.sun.col, S.box[0], S.box[1], o.soft ?? 0.012); else G.uSunCol.value.set(0, 0, 0);
  }
  // what doesn't move is painted once (still). same: a name for this very drawing; if it's still on the canvas, leave it there
  render(painter, t, m) { this.ready(); const id = this.id || (this.id = this.constructor.name + JSON.stringify(this.o)), k = this.same ? id + this.same(t) : null; if (k && painter.last === k) return; painter.last = k; G.uTime.value = 0; if (painter.kept !== id + this.still(t)) { this.light(painter); painter.blobs([]); } else if (this.S?.sun) this.light(painter); this.frame(t, painter, m); painter.render(this.scene, this.cam, { sheets: this.sheets, rad: this.o.rad ?? 3.6, canvas: this.o.weave ?? 0, haze: this.o.haze, bg: this.o.back, still: id + this.still(t) }); }
  still() { return ''; }
}

// ------------------------------------------------------------------ her
export const PYJ = { top: 0xb9cbc9, stripe: 0x3f647e, under: 0xc4d2cd, legs: 0xb9cbc9, legStripe: 0x3f647e, stripeW: 0.62 };
export const DAY = { top: 0x2a3a5a, legs: 0xb9cbc9, legStripe: 0x3f647e, scarf: 0xa62a22, hat: 0x33424a, shoes: 0x2a211d };
export const HERFACE = { noseL: 0.92, noseW: 0.86, jaw: 0.92, neck: 0.94, lips: 1.05, brow: 0.8 };
export const herInPyjamas = (faceless, o = {}) => new P.Person({ faceless, creases: 1, colours: PYJ, piping: {}, sculpt: faceless ? { neck: 0.94, jaw: 0.92 } : HERFACE, hairOpt: { mess: o.mess ?? 1 }, skin: 0xd6a184, brow: 0x2e1f17, legs: false, hairH: 0.0036, k: 0.75, ...o });
export const herInCoat = (o = {}) => new P.Person({ faceless: true, wear: 'coat', coat: { hem: 0.44 }, colours: DAY, legOpt: { r: [0.082, 0.064, 0.058], n: 13 }, sculpt: { neck: 0.94, jaw: 0.92 }, scarf: { up: 1 }, hat: { down: 1 }, skin: 0xd6a184, ...o });

const brushRoom = (() => { const R = new Room(); R.bar([0, 0, 0], [0.128, 0, 0], 0.0042, 0xe8c23a, 'gloss', 0.0034, 8); R.bar([0.128, 0, 0], [0.158, 0, 0], 0.0036, 0xe8c23a, 'gloss', 0.0055, 8); R.box([0.146, 0, -0.0095], [0.0125, 0.0050, 0.0065], 0xf4f2e8); return R; });

// 1, 3 · the mirror
export class Mirror extends Shot {
  constructor(o = {}) { super('bathroom', { steps: 2.2, bg: 3.5, expo: 1.04, rad: 2.8, tint: [1.06, 1, 0.96], ...o }); }
  build() {}
  title(g) { const X = 96, W = 850, fit = (s, y, sz) => { g.font = `700 ${sz}px Bahn`; const k = W / g.measureText(s).width; g.save(); g.translate(X, y); g.scale(k, 1); g.fillText(s, 0, 0); g.restore(); }; g.fillStyle = '#fbf1d3'; g.textBaseline = 'alphabetic'; fit('WHO DID', 498, 250); fit('I KILL?', 716, 250); }
  frame(t) { const a = { stroke: Math.sin(t * 2 * Math.PI * 2.1), breath: Math.sin(t * 1.6), paste: 1, ...(this.o.a || {}) }; const sun = patch('mirror', (g) => { quad(g, [[196, 520], [812, 800], [812, 1530], [196, 1250]]); quad(g, [[150, 1090], [860, 1412], [860, 1440], [150, 1118]], '#000'); });
    this.sheets = [{ ...sheet(0, (g, lit) => atMirror(g, lit, a)), z: 1.33, mask: sun }, { ...sheet(1, (g) => { if (this.o.title !== 0) this.title(g); }), z: 0 }]; }
}

// 2 · the tram, morning
export class Tram extends Shot {
  constructor(o = {}) { super('tram-morning', { bg: 2.5, expo: 1.04, tint: [0.88, 1.0, 1.12], rad: 3.0, sky: 1.25, haze: { amount: 0.012, lo: [-1.1, 0, -9], hi: [1.1, 2.2, 0.8] }, ...o }); }
  build() {}
  frame(t) { this.feet = [[0.62, 0.42, -2.45, 0.30], [0.30, 0.02, -2.2, 0.20], [0.12, 0.02, -2.35, 0.20], [-0.75, 0.02, -4.2, 0.45], [-0.35, 0.02, -4.15, 0.45], [0.05, 0.02, -4.15, 0.45], [0.42, 0.02, -4.2, 0.45]]; this.sheets = this.o.empty ? [] : [{ ...sheet(0, (g, lit) => oldCrowd(g, lit, { t, ...(this.o.c || {}) })), z: 4.25, sun: 0 }, { ...sheet(1, (g, lit) => surgeon(g, lit, { t, ...(this.o.a || {}) })), z: 2.9, sun: 3 }]; }
}


// 1, 3 · the mirror
// where a point of a person lands in the picture
export const seen = (cam, g, p) => { g.updateMatrixWorld(true); const v = new THREE.Vector3(...p).applyMatrix4(g.matrixWorld).project(cam); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
export class MirrorR extends Shot {
  constructor(o = {}) { super('bathroom', { steps: 2.2, bg: 3.5, expo: 1.04, rad: 2.8, tint: [1.06, 1, 0.96], ...o }); }
  build() { this.her = herInPyjamas(true); this.scene.add(this.her.g); this.her.g.position.set(0.0, -0.02, BA.zm - 0.33); }
  title(g) { const X = 92, W = 854, fit = (s, y, sz) => { g.font = `700 ${sz}px Bahn`; const k = W / g.measureText(s).width; g.save(); g.translate(X, y); g.scale(k, 1); g.fillText(s, 0, 0); g.restore(); }; g.fillStyle = '#fbf1d3'; g.textBaseline = 'alphabetic'; fit('WHO DID', 490, 250); fit('I KILL?', 708, 250); }
  // stroke: the brush, -1..1; hands: 0 brushing … 1 both on her cheeks
  at(a) {
    const s = a.stroke ?? 0, h = a.hands ?? 0, up = a.up ?? 0, br = a.breath ?? 0, B = this.her.B;
    const pose = { hip: { y: -0.004 + 0.003 * br }, spine: { pitch: 5 + (a.lean || 0), yaw: 1.6 * s }, neck: { pitch: 8 }, shrug: 0.004 * br + (a.shrug || 0), head: { pitch: -9 + (a.hp || 0), yaw: -6 + (a.hy || 0) - 1.8 * s, roll: (a.hr || 0) + 1.2 * s } }, hd = P.bones(pose, B).head;
    const M = P.at(hd, [0.004 + 0.019 * s, -0.066, 0.094]), Wb = vadd(M, [-0.138, -0.094 - 0.004 * s, 0.050]), Wr = P.at(hd, [-0.092, -0.140 + 0.012 * up, 0.066]), Wl = P.at(hd, [0.094, -0.144 + 0.016 * up, 0.066]), hl = a.left ?? h;
    pose.R = { hand: vmix(Wb, Wr, h), pole: [-0.70, -1, 0.30], hide: true }; pose.L = { hand: vmix([0.215, 0.835, 0.205], Wl, hl), pole: [0.8, -0.95, 0.20], f: hl < 0.2 ? [0.05, -1, 0.1] : null, hide: true };
    this.her.pose(pose, { face: 0.0026 }); const S = (p) => seen(this.cam, this.her.g, p), m = S(M), wr = S(Wb), k = 1.04;
    this.sheets = [{ ...sheet(0, (g, lit) => { if (h < 0.5) brushing(g, lit, { w: [wr[0] - 2, wr[1] + 8], m, k, stroke: s, drip: a.drip, paste: a.paste }); else { const l = S(Wr), r = S(Wl); onCheeks(g, lit, { l, r, k: 0.98, spread: 1 + 0.25 * up }); } }), z: 1.02, sun: 3 }, { ...sheet(1, (g) => { if (this.o.title !== 0) this.title(g); }), z: 0, sun: 3, after: 1 }];
  }
  frame(t) { this.at({ stroke: Math.sin(t * 2 * Math.PI * 2.1), breath: Math.sin(t * 1.6), ...(this.o.a || {}) }); }
}

export class TramR extends Shot {
  constructor(o = {}) { super('tram-morning', { back: 0xcfe5ea, steps: 2.2, bg: 2.5, expo: 1.04, tint: [0.88, 1.0, 1.12], rad: 3.0, sky: 1.25, haze: { amount: 0.012, lo: [-1.1, 0, -9], hi: [1.1, 2.2, 0.8] }, ...o }); }
  build() {
    const Lp = this.L.probes;
    const him = this.him = new P.Person({ man: true, faceless: true, skin: 0xcf9d80, hair: 0x4a4540, shine: 0x7a736a, hairdo: Q.bald, beard: 1, wear: 'top', top: { hem: 0.16, sleeve: { stop: 0.55, r: [0.066, 0.066, 0.064] }, bust: 0 }, collar: false, neckW: 0.066, colours: { top: 0x6b9c98, legs: 0x6b9c98, shoes: 0xe2ded2 }, sculpt: { jaw: 1.02, neck: 1.08 }, legOpt: { r: [0.092, 0.072, 0.066] }, shoeOpt: { shaft: 0.05 } }).amb(Lp.him, 1.9); this.scene.add(him.g);
    him.g.position.set(0.74, 0, -2.30); him.g.rotation.y = -54 * Math.PI / 180; this.arms = skin(0xcf9d80, {}); this.arms.uniforms.uAmb = him.m.hands.uniforms.uAmb; this.paper = Q.newspaper({ w: 0.60, h: 0.40 }); him.g.add(this.paper);
    const c = new Solid(); Q.scrubCap(c); const cm = cloth(0x3f7f86, { rough: 0.12 }); cm.uniforms.uAmb = him.m.hands.uniforms.uAmb; him.head.add(new THREE.Mesh(solidGeo(c.mesh({ h: 0.0036 })), cm)); him.hairG.scale.setScalar(0.965);
    const k = new Solid(); Q.maskDown(k); const km = cloth(0x9cc3c9, { rough: 0.08 }); km.uniforms.uAmb = him.m.hands.uniforms.uAmb; him.head.add(new THREE.Mesh(solidGeo(k.mesh({ h: 0.0032 })), km)); this.himAt(0);
  }
  // the far end is out of the sun, and a long way off
  dim(p) { const v = new THREE.Vector3(...(this.o.dim || [0.26, 0.31, 0.44])), w = new THREE.Vector3(...(this.o.dimS || [0.40, 0.36, 0.42])); p.g.traverse((m) => { if (m.isMesh && m.material.uniforms.uShadeM) m.material.uniforms.uShadeM = { value: m.material === p.m.skin || m.material === p.m.hands ? w : v }; }); }
  himAt(t, a = {}) {
    const B = this.him.B, br = Math.sin(t * 1.5) * 0.002, th = 0.52 + (a.tilt || 0), O = [0, 0.705 + br, 0.385], Y = [0, Math.cos(th), Math.sin(th)], N = [0, -Math.sin(th), Math.cos(th)], H = (q) => { const E = vadd(vadd(O, [q * 0.296, 0, 0]), vmul(Y, 0.130)), f = vnorm(vadd(vadd(vmul(N, 0.90), vmul(Y, 0.36)), [-q * 0.10, 0, 0])); return { hand: vadd(vsub(E, vmul(f, 0.086)), [q * 0.020, 0, 0]), f, n: [-q, 0, 0], pole: [q * 0.9, -0.8, -0.5], fingers: P.SHEET, hide: true }; };
    const b = this.him.pose({ hip: { y: 0.545 - B.hipY, z: -0.02, pitch: -5 }, spine: { pitch: 15 }, neck: { pitch: 12 }, head: { pitch: 9 + (a.hp || 0), yaw: a.hy || 0, roll: a.hr || 0 }, L: H(1), R: H(-1), legL: { foot: [0.17, 0.075, 0.46], pole: [0.18, 1, 0.6], yaw: 14 }, legR: { foot: [-0.13, 0.075, 0.38], pole: [-0.10, 1, 0.6], yaw: -8 } });
    if (this.fore) { this.him.body.remove(this.fore); this.fore.geometry.dispose(); } const s = new Solid(); for (const k of ['L', 'R']) { const A = b['arm' + k]; s.cap(vmix(A.S, A.E, 0.35), A.E, 0.040, 0.037, 0.02); s.cap(A.E, vmix(A.E, A.W, 0.35), 0.037, 0.038, 0.02); s.cap(vmix(A.E, A.W, 0.35), A.W, 0.038, 0.0235, 0.02); } this.fore = new THREE.Mesh(solidGeo(s.mesh({ h: 0.0060 })), this.arms); this.him.body.add(this.fore);
    this.paper.position.set(...O); this.paper.rotation.set(th, 0, 0); this.stand(this.him, b, 1); const E = (q) => vadd(vadd(O, [q * 0.300, 0, 0]), vmul(Y, 0.130)), S = (v) => seen(this.cam, this.him.g, v); this.grip = { n: [S(b.armL.W), S(E(1))], f: [S(b.armR.W), S(E(-1))], ear: S(P.at(b.head, [0.080, -0.006, -0.012])), jaw: S(P.at(b.head, [0.066, -0.060, 0.010])) };
  }
  frame(t) { this.himAt(t); for (const [, x, y] of MORNING) { const v = new THREE.Vector3(x / 540 - 1, 1 - y / 960, 0.5).unproject(this.cam), c = this.cam.position, k = -c.y / (v.y - c.y); this.feet.push([c.x + (v.x - c.x) * k, 0.01, c.z + (v.z - c.z) * k, 0.26]); }
    this.sheets = [{ ...sheet(1, (g) => crowd(g, { t })), z: 7.9, sun: 0, air: [0.62, 0.72, 0.75, 0.06] }, { ...sheet(0, (g, lit) => paperHands(g, lit, this.grip)), z: 0, sun: 3 }]; }
}


// 4 · the corridor, morning
export class CorridorMorning extends Shot {
  constructor(o = {}) { super('corridor-morning', { steps: 2.2, rad: 3.0, bg: 3.1, expo: 1.05, tint: [0.86, 1.0, 1.14], haze: { amount: 0.045, lo: [-1.15, 0, -10.5], hi: [1.15, 2.6, 1], tint: [1, 0.97, 0.9], puff: [0.95, 0.35, -5.3, 0.25] }, ...o }); }
  build() { this.her = herInCoat(); this.scene.add(this.her.g); const g = new Room(); P.glasses(g, { col: 0xf3ecd6 }); this.gl = roomMeshes(g); this.scene.add(this.gl); }
  ambAt(z) { const p = this.L.probes, K = [['door11', -7.2], ['glasses', -6.1], ['chair', -5.2], ['front', -3.6], ['near', -2.0]]; let i = 0; while (i < K.length - 2 && z > K[i + 1][1]) i++; const [a, za] = K[i], [b, zb] = K[i + 1], t = Math.max(0, Math.min(1, (z - za) / (zb - za))); return p[a].map((c, j) => c.map((v, k) => v + (p[b][j][k] - v) * t)); }
  // walking past the chair, one hand on its back, head up: she can smell something
  frame(t) { const z = -3.86; this.gl.visible = false; this.her.amb(this.ambAt(z).map((c) => [c[0] * 0.95, c[1], c[2] * 1.08]), 3.3); this.her.g.position.set(-0.13, 0, z); this.her.g.rotation.y = 0.06;
    const b = this.her.pose({ hip: { y: -0.014, yaw: -4, roll: 2 }, spine: { pitch: 3, yaw: 8 }, neck: { pitch: 2 }, head: { pitch: -9, yaw: -30, roll: 4 }, legL: { foot: [0.085, 0.085, -0.16], yaw: 6, pitch: 14 }, legR: { foot: [-0.080, 0.075, 0.17], yaw: -6 }, L: { hand: [0.270, 0.900, -0.150] }, R: { hand: [-0.255, 0.930, 0.150] }, scarf: { up: 0.15, tail: [-0.02, 0.01, 0.03] } }); this.stand(this.her, b); this.feet.push([0.35, 0.02, -4.74, 0.24]); }
}

// a place with nobody in it, to look at the light
export class Empty extends Shot { constructor(o = {}) { super(o.set, { steps: 1, bg: 3, ...o }); } build() {} frame() {} }

// 2 · the tram, morning, everybody drawn. The page he holds is a real sheet in the room, seen by the same camera
export class TramDrawn extends Shot {
  constructor(o = {}) { super('tram-morning', { back: 0xcfe5ea, steps: 1, bg: 2.7, expo: 1.06, tint: [1.0, 0.98, 1.10], rad: 2.6, sky: 1.25, haze: { amount: 0.012, lo: [-1.1, 0, -9], hi: [1.1, 2.2, 0.8] }, ...o }); }
  build() { this.seat = new THREE.Group(); this.seat.position.set(0.74, 0, -2.30); this.seat.rotation.y = -54 * Math.PI / 180; this.floor = MORNING.map(([, x, y]) => { const v = new THREE.Vector3(x / 540 - 1, 1 - y / 960, 0.5).unproject(this.cam), c = this.cam.position, k = -c.y / (v.y - c.y); return [c.x + (v.x - c.x) * k, 0.01, c.z + (v.z - c.z) * k, 0.26]; }); }
  page(a) { const th = 0.52 + (a.tilt || 0), O = [0, 0.705 + (a.lift || 0), 0.385], f = Q.pageShape({ w: 0.60, h: 0.40, bow: 0.07 + (a.bow || 0) }), c = Math.cos(th), s = Math.sin(th), S = (p) => seen(this.cam, this.seat, [O[0] + p[0], O[1] + p[1] * c - p[2] * s, O[2] + p[1] * s + p[2] * c]); return { P: (u, v) => S(f(u, v)), e: [S([0.300, 0.130, 0]), S([-0.300, 0.130, 0])] }; }
  frame(t) { const a = { b: Math.sin(t * 1.5), ...(this.o.a || {}) }; this.feet = [...this.floor, [0.70, 0.40, -2.35, 0.30]];
    this.sheets = [{ ...sheet(1, (g) => crowd(g, { t, ...(this.o.c || {}) })), z: 7.9, sun: 0, air: [0.62, 0.72, 0.75, 0.06] }, { ...sheet(0, (g, lit) => medic(g, lit, { ...a, ...this.page(a) })), z: 0, sun: 3 }]; }
}

// 1, 3 · the mirror, drawn
export class MirrorDrawn extends Shot {
  constructor(o = {}) { super('bathroom', { steps: 1, bg: 3.5, expo: 1.04, rad: 2.4, tint: [1.06, 1, 0.96], ...o }); }
  build() {}
  title(g) { const X = 92, W = 854, fit = (s, y, sz) => { g.font = `700 ${sz}px Bahn`; const k = W / g.measureText(s).width; g.save(); g.translate(X, y); g.scale(k, 1); g.fillText(s, 0, 0); g.restore(); }; g.fillStyle = '#fbf1d3'; g.textBaseline = 'alphabetic'; fit('WHO DID', 490, 250); fit('I KILL?', 708, 250); }
  frame(t) { const a = { stroke: Math.sin(t * 2 * Math.PI * 2.1), breath: Math.sin(t * 1.6), ...(this.o.a || {}) }; this.sheets = [{ ...sheet(0, (g, lit) => herMirror(g, lit, a)), z: 1.04, sun: 3 }, { ...sheet(1, (g) => { if (this.o.title !== 0) this.title(g); }), z: 0, sun: 3, after: 1 }]; }
}

// 7b · evening, the far end: the one who isn't getting an answer
export class Husband extends Shot {
  constructor(o = {}) { super('tram-close', { steps: 1, bg: 2.1, expo: 0.96, sky: 0.62, rad: 2.4, tint: [0.92, 0.94, 1.12], ...o }); }
  build() {}
  // the others behind him, dark against the window, already putting their phones away
  others(g, t) { const y = (k) => 3 * Math.sin(t * 1.1 + k); g.fillStyle = '#4a3f5c'; shape(g, [[-60, 760 + y(0)], [40, 640 + y(0)], [120, 560 + y(0)], [150, 480 + y(0)], [230, 440 + y(0)], [300, 486 + y(0)], [316, 580 + y(0)], [290, 650 + y(0)], [360, 720 + y(0)], [440, 820], [470, 1930, 1], [-80, 1930, 1]], '#4d4260'); shape(g, [[700, 900 + y(2)], [770, 780 + y(2)], [820, 740 + y(2)], [812, 660 + y(2)], [842, 560 + y(2)], [920, 520 + y(2)], [1000, 552 + y(2)], [1030, 650 + y(2)], [1010, 750 + y(2)], [1100, 800 + y(2)], [1160, 1000], [1160, 1930, 1], [690, 1930, 1]], '#54466a'); shape(g, [[842, 560 + y(2)], [880, 500 + y(2)], [960, 486 + y(2)], [1024, 540 + y(2)], [1040, 640 + y(2)], [1020, 760 + y(2)], [990, 700 + y(2)], [980, 620 + y(2)], [900, 590 + y(2)]], '#3f3450'); }
  frame(t) { const a = { breath: Math.sin(t * 1.7), gx: 0.6, gy: 0.2, lid: 0.9, worry: 0.7, ...(this.o.a || {}) }; this.sheets = [{ ...sheet(0, (g) => this.others(g, t)), z: 0, sun: 3 }, { ...sheet(1, (g) => { g.translate(0, 40); husband(g, a); }), z: 0, sun: 3 }]; }
}

// a picture with no room behind it: everything on one sheet, then the same brush as the rest
export class Flat extends Shot {
  constructor(o = {}) { super('flat', { steps: 0, rad: 2.2, ...o }); }
  ready() { if (!this.scene) { this.scene = new THREE.Scene(); this.cam = shotCam({ pos: [0, 0, 0], look: [0, 0, -1], fov: 40 }, 1080, 1920); } return this; }
  light() { G.uSunCol.value.set(0, 0, 0); G.uSteps.value = 0; G.uExpo.value = 1; }
  draw() {}
  frame(t, painter, m) { this.sheets = [{ ...sheet(0, (g) => this.draw(g, t, m)), z: 0, sun: 3 }]; }
}
// 5 · the sister's door
export class Door extends Flat { draw(g, t) { frontDoor(g, { ...(this.o.a || {}) }); void t; } }

// 6 · a day of front doors
const MASK = [0].map(() => null);
export class Street extends Flat {
  frame(t) { const D = day(this.o.u ?? 0), o = { t, open: this.o.open }; const m = MASK[0] || (MASK[0] = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 })), g = m.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.save(); shade(g, D, o); g.restore(); this.sheets = [{ ...sheet(0, (g, lit) => street(g, lit, D, o)), z: 0, mask: m }]; }
}

// her in the corridor, to look at
export class CorrTest extends Shot {
  constructor(o = {}) { super('corridor-morning', { steps: 1, rad: 2.4, bg: 3.1, expo: 1.05, tint: [0.92, 0.99, 1.10], haze: { amount: 0.030, lo: [-1.15, 0, -10.5], hi: [1.15, 2.6, 1], tint: [1, 0.97, 0.9] }, ...o }); }
  build() {}
  frame() { const L = this.o.list || [[0.5, -6.6, -30], [-0.13, -3.86, 3]]; this.sheets = L.map(([x, z, yaw, hy], i) => { const R = new Rig(this.cam, { hip: { y: -0.014, yaw: -4, roll: 2 }, spine: { pitch: 3, yaw: 8 }, neck: { pitch: 2 }, head: { pitch: -9, yaw: hy ?? -20, roll: 4 }, legL: { foot: [0.085, 0.085, -0.16], yaw: 6, pitch: 14 }, legR: { foot: [-0.080, 0.075, 0.17], yaw: -6 }, L: { hand: [0.270, 0.900, -0.150] }, R: { hand: [-0.255, 0.930, 0.150] } }, { x, z, yaw }); return { ...sheet(i, (g, lit) => inCoat(g, lit, R, { hat: 1, up: 1, tail: [-0.02, 0.01, 0.03], glasses: this.o.gl ? { y: this.o.gl === 1 ? 0 : 0.05 } : null })), z: -z + 0.02, sun: 1 }; }); }
}
