// shots.js: the film's shots. Each one is a place, a camera that never moves, and what the people do at time t (seconds from
// the shot's own start). frame(t) is a pure function: poses in, picture out.
import { THREE, G, V3, lin, roomMeshes, shotCam, solidGeo, cloth, place, skin, lettering } from './paint.js';
import { SHOTS, BA, TR, NOTE } from './sets.js';
import { Solid, vadd, vsub, vmul, vmix, vnorm } from './sdf.js';
import { Room } from './geom.js';
import * as P from './person.js';
import * as Q from './people.js';

const LIGHT = {};
export async function loadLight(id) { if (LIGHT[id]) return LIGHT[id]; const L = await (await fetch('light/' + id + '.json')).json(), t = await new THREE.TextureLoader().loadAsync('light/' + id + '.webp'); t.colorSpace = THREE.NoColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return (LIGHT[id] = { ...L, tex: t }); }

class Shot {
  constructor(set, o = {}) { this.set = set; this.o = o; }
  ready() { if (this.scene) return this; const S = this.S = SHOTS[this.set]; this.L = LIGHT[this.set]; this.scene = new THREE.Scene(); this.room = roomMeshes(S.room(), { sky: this.o.sky ?? 1.4, glow: this.o.glow }); this.scene.add(this.room); this.cam = shotCam(this.o.cam || S.cam, 1080, 1920); this.build(); return this; }
  light(painter) {
    const { S, L, o } = this; G.uBake.value = L.tex; G.uBakeOn.value = o.noBake ? 0 : 1; G.uBakeGain.value = L.gain * (o.bg ?? 1); G.uBakeTint.value.set(...(o.tint || [1, 1, 1])); G.uExpo.value = o.expo ?? 1; G.uSat.value = o.sat ?? 1.06; G.uFillCol.value.set(...(o.fill || [0, 0, 0])); if (o.fillPos) G.uFillPos.value.set(...o.fillPos); G.uShadow.value.set(...(o.shadow || [1, 1, 1])); G.uLight.value.set(...(o.bright || [1, 1, 1])); G.uGobo.value.set(0, 0, 0, 0); G.uSunSoft.value = o.soft ?? 1.6;
    if (S.sun) painter.setSun(S.sun.dir, S.sun.col, S.sunBox?.[0] || [0, 1.0, -4.6], S.sunBox?.[1] || 6.2, 12); else G.uSunCol.value.set(0, 0, 0);
  }
  render(painter, t) { this.ready(); this.light(painter); G.uTime.value = t; this.frame(t, painter); painter.render(this.scene, this.cam, { rad: this.o.rad ?? 3.6, canvas: this.o.weave ?? 0.03, haze: this.o.haze }); }
}

// ------------------------------------------------------------------ her
export const PYJ = { top: 0xb9cbc9, stripe: 0x3f647e, under: 0xc4d2cd, legs: 0xb9cbc9, pj: 1, stripeW: 0.62 };
export const DAY = { top: 0x26344f, legs: 0x2b2f38, scarf: 0xa62a22, hat: 0x33424a, shoes: 0x2a211d };
export const HERFACE = { noseL: 0.92, noseW: 0.86, jaw: 0.92, neck: 0.94, lips: 1.05, brow: 0.8 };
export const herInPyjamas = (faceless, o = {}) => new P.Person({ faceless, colours: PYJ, sculpt: faceless ? { neck: 0.94, jaw: 0.92 } : HERFACE, hairOpt: { mess: o.mess ?? 0.6 }, skin: 0xd6a184, brow: 0x2e1f17, legs: false, hairH: 0.0036, k: 0.75, ...o });
export const herInCoat = (o = {}) => new P.Person({ faceless: true, wear: 'coat', colours: DAY, sculpt: { neck: 0.94, jaw: 0.92 }, scarf: { up: 1 }, hat: { down: 1 }, skin: 0xd6a184, ...o });

const brushRoom = (() => { const R = new Room(); R.bar([0, 0, 0], [0.128, 0, 0], 0.0042, 0xe8c23a, 'gloss', 0.0034, 8); R.bar([0.128, 0, 0], [0.158, 0, 0], 0.0036, 0xe8c23a, 'gloss', 0.0055, 8); R.box([0.146, 0, -0.0095], [0.0125, 0.0050, 0.0065], 0xf4f2e8); return R; });

// 1, 3 · the mirror
export class Mirror extends Shot {
  constructor(o = {}) { super('bathroom', { bg: 3.5, expo: 1.04, rad: 3.2, tint: [1.06, 1, 0.96], ...o }); }
  build() { this.her = herInPyjamas(true).amb(this.L.probes.her, 1.9); this.scene.add(this.her.g); this.her.g.position.set(0.01, -0.02, BA.zm - 0.33); this.brush = roomMeshes(brushRoom()); this.her.g.add(this.brush);
    this.title(); this.foam = new THREE.Mesh(new THREE.BufferGeometry(), cloth(0xf4f6f0, { rough: 0.05 })); this.her.head.add(this.foam); for (const m of [this.foam]) m.material.uniforms.uAmb = { value: this.L.probes.her.map((c) => V3(...c.map((x) => x * 1.9))) }; }
  // the question, painted on the glass: 1728 px to the metre at the mirror
  title() { const W = 0.52, H = 0.262, T = lettering(W, H, 1728, (g, w, h) => { g.fillStyle = '#fbf1d3'; g.textBaseline = 'alphabetic'; const fit = (s, y, sz) => { g.font = `700 ${sz}px Bahn`; const k = w / g.measureText(s).width; g.save(); g.translate(0, y); g.scale(k, 1); g.fillText(s, 0, 0); g.restore(); }; fit('WHO DID', h * 0.475, 262); fit('I KILL?', h * 0.985, 262); }); T.position.set(0, BA.my1 - 0.022 - H / 2, BA.zm + 0.002); this.scene.add(T); this.words = T; }
  // stroke: where the brush is (-1..1); hands: 0 brushing … 1 both hands on her cheeks
  at(a) {
    const s = a.stroke ?? 0, h = a.hands ?? 0, up = a.up ?? 0, br = a.breath ?? 0, mixv = vmix, hl = a.left ?? h;
    const pose = { hip: { y: -0.004 + 0.003 * br }, spine: { pitch: 5 + (a.lean || 0), yaw: 2 * s }, neck: { pitch: 8 }, shrug: 0.004 * br + (a.shrug || 0), head: { pitch: -9 + (a.hp || 0), yaw: (a.hy || 0) - 2.2 * s, roll: (a.hr || 0) + 1.2 * s } };
    const hd = P.bones(pose, this.her.B).head, M = P.at(hd, [0.006 + 0.019 * s, -0.064 + 0.003 * Math.cos(s * 3), 0.0990]), Wb = vadd(M, [-0.176, -0.070 - 0.004 * s, 0.060]), fb = vnorm([0.82, 0.50, -0.24]), nb = vnorm([0.16, 0.10, -0.98]);
    const Wr = P.at(hd, [-0.094, -0.118 + 0.012 * up, 0.060]), Wl = P.at(hd, [0.094, -0.124 + 0.016 * up, 0.062]), down = [0.27, 0.90, 0.08];
    pose.R = { hand: mixv(Wb, Wr, h), pole: [-1, -0.95, 0.10], f: vnorm(mixv(fb, [0.16, 0.97, 0.10], h)), n: vnorm(mixv(nb, [0.80, 0.02, -0.60], h)), fingers: P.mixHand(P.PINCH, P.FLAT, h) };
    pose.L = { hand: mixv(down, Wl, hl), pole: [1, -0.85, 0.10], f: vnorm(mixv([0.05, -1, 0.1], [-0.16, 0.97, 0.10], hl)), n: vnorm(mixv([-1, 0, 0], [-0.80, 0.02, -0.60], hl)), fingers: P.mixHand(P.RELAX, P.FLAT, hl) };
    const b = this.her.pose(pose, { hand: 0.0024, face: 0.0026 }), A = b.armR; this.brush.visible = h < 0.4;
    const g = vadd(A.W, vadd(vmul(A.f, 0.080), vadd(vmul(A.n, 0.036), vmul(A.l, 0.010)))), x = vnorm(vsub(M, g)), up0 = [0, 1, 0], zf = vnorm(vsub([0, 0, 1], vmul(x, x[2]))), yy = [zf[1] * x[2] - zf[2] * x[1], zf[2] * x[0] - zf[0] * x[2], zf[0] * x[1] - zf[1] * x[0]]; P.setM(this.brush, { R: [x, yy, zf], o: vsub(M, vmul(x, 0.146)) });
    // the paste: a smear that follows the brush over nothing, with one run going down her chin
    const f = new Solid(), fo = a.foam ?? 1, B = (x, y, r, k = 0.004) => f.ell([x, y, 0.0885 - x * x * 5.5 - Math.abs(y + 0.066) * 0.10], [r * 1.25 * fo, r * fo, 0.0036], k);
    B(-0.020 + 0.006 * s, -0.0640, 0.0050); B(-0.009 + 0.010 * s, -0.0675, 0.0068, 0.006); B(0.004 + 0.010 * s, -0.0645, 0.0058, 0.006); B(0.016 + 0.008 * s, -0.0680, 0.0064, 0.006); B(0.028 + 0.004 * s, -0.0650, 0.0042, 0.005); B(0.010, -0.0760, 0.0042, 0.005); B(0.0105, -0.0830 - 0.004 * (a.drip || 0), 0.0030, 0.006);
    this.foam.geometry.dispose(); this.foam.geometry = solidGeo(f.mesh({ h: 0.0016, noAO: true })); this.foam.visible = fo > 0.02;
  }
  frame(t) { this.at({ stroke: Math.sin(t * 2 * Math.PI * 2.1), hands: 0, breath: Math.sin(t * 1.6) }); }
}

// 2 · the tram, morning
export class Tram extends Shot {
  constructor(o = {}) { super('tram-morning', { bg: 1.9, expo: 0.98, tint: [0.92, 1.0, 1.08], sky: 1.25, haze: { amount: 0.012, lo: [-1.1, 0, -9], hi: [1.1, 2.2, 0.8] }, ...o }); }
  build() {
    const Lp = this.L.probes; this.riders = Q.RIDERS.map((r) => { const p = Q.rider(r).amb(Lp.crowd.map((c, i) => c.map((v, k) => v * 0.6 + Lp.back[i][k] * 0.4)), 2.5); p.g.position.z -= 0.55; p.g.position.x -= 0.06; Q.rideAt(p, {}); this.scene.add(p.g); return p; });
    const him = this.him = new P.Person({ man: true, faceless: true, skin: 0xcf9d80, hair: 0x4a4540, shine: 0x7a736a, hairdo: Q.crop, wear: 'top', top: { hem: 0.16, sleeve: { stop: 0.55, r: [0.066, 0.066, 0.064] }, bust: 0 }, collar: false, neckW: 0.066, colours: { top: 0x6b9c98, legs: 0x6b9c98, shoes: 0xe2ded2 }, sculpt: { jaw: 1.02, neck: 1.08 }, legOpt: { r: [0.092, 0.072, 0.066] }, shoeOpt: { shaft: 0.05 } }).amb(Lp.him, 1.9); this.scene.add(him.g);
    him.g.position.set(0.68, 0, -2.78); him.g.rotation.y = -52 * Math.PI / 180; this.arms = skin(0xcf9d80, {}); this.arms.uniforms.uAmb = him.m.hands.uniforms.uAmb; this.paper = Q.newspaper({ w: 0.56, h: 0.38 }); him.g.add(this.paper); this.himAt(0);
  }
  himAt(t, a = {}) {
    const B = this.him.B, br = Math.sin(t * 1.5) * 0.002, L = [0.262, 0.760 + br, 0.375], R = [-0.262, 0.760 + br, 0.375];
    const b = this.him.pose({ hip: { y: 0.545 - B.hipY, z: -0.02, pitch: -4 }, spine: { pitch: 12 }, neck: { pitch: 10 }, head: { pitch: 6 + (a.hp || 0), yaw: a.hy || 0 }, L: { hand: L, f: [0.05, 0.75, 0.45], n: [-0.75, -0.1, 0.4], pole: [1, -0.9, -0.2], fingers: P.PINCH }, R: { hand: R, f: [-0.05, 0.75, 0.45], n: [0.75, -0.1, 0.4], pole: [-1, -0.9, -0.2], fingers: P.PINCH }, legL: { foot: [0.15, 0.075, 0.44], pole: [0.15, 1, 0.6], yaw: 12 }, legR: { foot: [-0.13, 0.075, 0.40], pole: [-0.1, 1, 0.6], yaw: -8 } });
    if (this.fore) this.him.body.remove(this.fore); const s = new Solid(); for (const k of ['L', 'R']) { const A = b['arm' + k]; s.cap(vmix(A.S, A.E, 0.4), A.E, 0.042, 0.040, 0.02); s.cap(A.E, A.W, 0.040, 0.026, 0.02); } this.fore = new THREE.Mesh(solidGeo(s.mesh({ h: 0.0065 })), this.arms); this.him.body.add(this.fore);
    this.paper.position.set(0, 0.735 + br, 0.415); this.paper.rotation.set(-0.72, 0, 0);
  }
  frame(t) { this.himAt(t); }
}

// 4 · the corridor, morning
export class CorridorMorning extends Shot {
  constructor(o = {}) { super('corridor-morning', { bg: 3.1, expo: 1.05, tint: [0.86, 1.0, 1.14], haze: { amount: 0.045, lo: [-1.15, 0, -10.5], hi: [1.15, 2.6, 1], tint: [1, 0.97, 0.9], puff: [0.95, 0.35, -5.3, 0.25] }, ...o }); }
  build() { this.her = herInCoat(); this.scene.add(this.her.g); const g = new Room(); P.glasses(g, { col: 0xf3ecd6 }); this.gl = roomMeshes(g); this.scene.add(this.gl); }
  ambAt(z) { const p = this.L.probes, K = [['door11', -7.2], ['glasses', -6.1], ['chair', -5.2], ['front', -3.6], ['near', -2.0]]; let i = 0; while (i < K.length - 2 && z > K[i + 1][1]) i++; const [a, za] = K[i], [b, zb] = K[i + 1], t = Math.max(0, Math.min(1, (z - za) / (zb - za))); return p[a].map((c, j) => c.map((v, k) => v + (p[b][j][k] - v) * t)); }
  // walking past the chair, one hand on its back, head up: she can smell something
  frame(t) { const z = -3.86; this.gl.visible = false; this.her.amb(this.ambAt(z).map((c) => [c[0] * 0.95, c[1], c[2] * 1.08]), 3.3); this.her.g.position.set(-0.13, 0, z); this.her.g.rotation.y = 0.06;
    this.her.pose({ hip: { y: -0.014, yaw: -4, roll: 2 }, spine: { pitch: 3, yaw: 8 }, neck: { pitch: 2 }, head: { pitch: -9, yaw: -30, roll: 4 }, legL: { foot: [0.085, 0.085, -0.16], yaw: 6, pitch: 14 }, legR: { foot: [-0.080, 0.075, 0.17], yaw: -6 }, L: { hand: [0.270, 0.900, -0.150] }, R: { hand: [-0.255, 0.930, 0.150] }, scarf: { up: 0.15, tail: [-0.02, 0.01, 0.03] } }); }
}
