// acts.js: the film, shot by shot. People move on twos (fifteen drawings a second) with real holds; the light and anything
// that isn't a person moves on ones. t: seconds from the shot's own start.
import { THREE, V3, canvasTex, shotCam } from './paint.js';
import { Shot, Flat, sheet, loadLight, seen } from './shots.js';
import { BA, TR, NOTE, DOORS } from './sets.js';
import { shape, poly, oval, inside, cut, at, L2, fam, palette, mixc } from './flat.js';
import { Rig, inCoat, head, hand, limbShape, PAL, vadd, vsub, vmul, vmix, vnorm, app } from './woman.js';
import { hull, WOMAN, MAN } from './rig2d.js';
import { herMirror } from './mirror.js';
import { crowd, MORNING, EVENING } from './crowd.js';
import { herSeat } from './seated.js';
import { husband } from './faces.js';
import { frontDoor } from './sister.js';
import { street, shade, day, STREETS } from './street.js';
import { WHO } from './crowd.js';
import { say } from './mouths.js';
import { bearer, stretcher, mattress } from './bearers.js';
import { inPyjamas, smallFace } from './woman.js';
import { above } from './nightface.js';
import { note } from './note.js';
import { medic } from './medic.js';
import { pageShape } from './people.js';
import { keys, ramp, ring, wander, clamp, lerp, ease, walk, route } from './move.js';

export const twos = (t) => Math.floor(t * 15 + 1e-4) / 15;
// where a point of the room is in the picture
export const spot = (cam, p) => { cam.updateMatrixWorld(true); const v = new THREE.Vector3(...p).applyMatrix4(cam.matrixWorldInverse), z = -v.z; v.applyMatrix4(cam.projectionMatrix); return [(v.x + 1) * 540, (1 - v.y) * 960, z]; };
// a point of the room, in somebody's own space
const local = (w, me) => { const a = -(me.yaw || 0) * Math.PI / 180, x = w[0] - me.x, z = w[2] - me.z; return [x * Math.cos(a) + z * Math.sin(a), w[1] - (me.y || 0), -x * Math.sin(a) + z * Math.cos(a)]; };
const spread = (A, B, u) => { const o = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[k], b = B[k]; o[k] = typeof a === 'number' && typeof b === 'number' ? a + (b - a) * u : Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => v + (b[i] - v) * u) : a && b && typeof a === 'object' && typeof b === 'object' ? spread(a, b, u) : u < 0.5 ? (a ?? b) : (b ?? a); } return o; };

// the floor under something that stands on it: a flat dark shape. P: [x, y, z, radius] in the room
export const under = (g, cam, P, f = 'rgba(30,10,18,.34)') => { for (const [x, y, z, r] of P) { const c = spot(cam, [x, y, z]), e = spot(cam, [x + r, y, z]), d = spot(cam, [x, y, z + r]), w = Math.abs(e[0] - c[0]), h = Math.abs(d[1] - c[1]); oval(g, c[0] + w * 0.10, c[1], w, Math.max(3, h * 0.72), f); } };
// a pair of sunglasses, loose. c: the middle in the picture, k: pixels to a metre, r: turn, f: how open to us (1 face on)
function shades(g, c, k, r = 0, f = 1) { at(g, c, r, k, () => { g.scale(1, f); for (const s of [-1, 1]) { shape(g, [[s * 0.007, -0.016], [s * 0.034, -0.021], [s * 0.064, -0.016], [s * 0.066, 0.006], [s * 0.048, 0.023], [s * 0.022, 0.022], [s * 0.008, 0.006]], '#14161c'); cut(g, [[s * 0.036 - 0.014, -0.010], [s * 0.036 + 0.008, 0.012]], 0.007, '#5a6470', { a: 0.4, b: 0.4 }); cut(g, [[s * 0.064, -0.012], [s * 0.074, -0.030], [s * 0.066, -0.060]], 0.007, '#14161c', { a: 1, b: 0.8 }); } cut(g, [[-0.010, -0.012], [0, -0.016], [0.010, -0.012]], 0.007, '#14161c', { a: 1, b: 1 }); }); }

// ------------------------------------------------------------------ 4 · the corridor, morning. The whole answer is in it
const SEAT = [0.31, 0.475, -4.74];
export class CorridorDay extends Shot {
  constructor(o = {}) { super(o.close ? 'corridor-close' : 'corridor-morning', { steps: 1, rad: 2.2, bg: 3.1, expo: 1.05, tint: [0.92, 0.99, 1.10], haze: { amount: 0.030, lo: [-1.15, 0, -10.5], hi: [1.15, 2.6, 1], tint: [1, 0.97, 0.9], puff: [0.95, 0.35, -5.3, 0.25] }, ...o }); }
  build() { this.r1 = route([[0.80, -7.36], [0.52, -6.80], [0.30, -6.00], [0.26, -5.42]]); this.r2 = route([[0.26, -5.42], [0.02, -5.14], [-0.24, -4.70], [-0.28, -4.10], [-0.24, -3.44]]); this.r3 = route([[-0.24, -3.44], [-0.22, -2.6], [-0.10, -1.7], [0.10, -0.75], [0.16, 0.5]]); }
  // everything she does. Returns her place, her pose and what her hands and the glasses are up to
  her(t) {
    const st = 0.56, s1 = this.r1.length, s2 = this.r2.length;
    const legs = (r, u, o) => walk((s) => r.at(s), u, { step: st, wide: 0.075, ...o });
    let w, seg; if (t < 3.15) { const u = keys(t, [[0, 0.10], [0.12, 0.10], [1.02, s1, ease.io]]); w = legs(this.r1, u, { amt: ramp(t, 0.08, 0.25) * (1 - ramp(t, 0.86, 1.05)) }); seg = 1; } else if (t < 5.85) { const u = keys(t, [[3.15, 0], [3.50, 0.02], [4.72, s2, ease.io]]); w = legs(this.r2, u, { amt: ramp(t, 3.48, 3.68) * (1 - ramp(t, 4.55, 4.75)) }); seg = 2; } else { const u = keys(t, [[5.85, 0], [6.00, 0.03], [7.5, this.r3.length * 0.98, (x) => x * x * 0.45 + x * 0.55]]); w = legs(this.r3, u, { amt: ramp(t, 5.9, 6.1) }); seg = 3; }
    const face = Math.atan2(-0.62 - w.x, -w.z) * 57.3, yawW = w.yaw * 57.3, still = seg === 1 ? ramp(t, 0.80, 1.05) : seg === 2 ? Math.max(1 - ramp(t, 3.42, 3.62), ramp(t, 4.55, 4.8)) : 1 - ramp(t, 5.85, 6.0);
    // squeezing past: she turns side on between the chair and the handlebars
    const sq = seg === 2 ? ramp(t, 3.75, 4.0) * (1 - ramp(t, 4.35, 4.6)) : 0; const yaw = lerp(yawW, face * 0.6, still * 0.9) + 44 * sq; const dy = yaw - yawW, turn = (f) => { const c = Math.cos(dy * Math.PI / 180), s = Math.sin(dy * Math.PI / 180); return [f[0] * c - f[2] * s, f[1], f[0] * s + f[2] * c]; }, me = { x: w.x, z: w.z, yaw };
    const p = { hip: w.hip, spine: { ...w.spine }, neck: { pitch: 2 }, head: { pitch: -4, yaw: 0, roll: 0 }, legL: { ...w.legL, foot: turn(w.legL.foot), yaw: (w.legL.yaw || 0) - dy }, legR: { ...w.legR, foot: turn(w.legR.foot), yaw: (w.legR.yaw || 0) - dy }, ...w.arms(WOMAN) }, o = { hands: { L: {}, R: {} }, tail: [-0.05 * w.fw, 0, 0.03 + 0.05 * Math.abs(w.fw)], sw: [0.010 * w.fw, 0.012] };
    // 0 · a hand still on the door behind her
    if (t < 0.35) { const u = 1 - ramp(t, 0.12, 0.35); p.L = { hand: lerp(p.L.hand, local([1.10, 1.02, -7.02], me), u), pole: [0.6, -0.5, -0.6] }; }
    // 1 · the glasses come out of a pocket and go on
    const on = ramp(t, 1.02, 1.36, ease.io2), off = ramp(t, 1.44, 1.66); if (t > 0.6 && t < 3.10) { const pk = ramp(t, 0.62, 0.86), hE = [-0.120, 1.470, 0.150]; let h = lerp(p.R.hand, [-0.185, 0.900, 0.130], pk); h = lerp(h, hE, on); h = lerp(h, [-0.235, 0.880, 0.050], off); p.R = { hand: h, pole: [-0.9, -0.4, 0.1], f: on > 0.3 && off < 0.6 ? [0.45, 0.70, 0.2] : null }; o.hands.R = { grip: 0.75 * (1 - off) }; }
    const slide = t < 1.98 ? 0 : keys(t, [[1.98, 0], [2.06, 0.013, ease.out], [2.32, 0.014], [2.40, 0.030, ease.out], [2.58, 0.032], [2.74, 0.170, ease.in], [2.84, 0.46, ease.in]]);
    // pleased with herself; then her head goes down after them, a beat late
    p.head.pitch = keys(t, [[0, -2], [1.0, -2], [1.36, 6], [1.60, -9, ease.out], [2.72, -9], [2.94, 24, ease.out3], [3.34, 26], [3.58, 10], [4.1, 2], [4.80, -2], [5.10, -24, ease.out], [5.70, -22], [5.92, 2]]); p.head.yaw = keys(t, [[0, 10], [1.0, 0], [1.60, -6], [2.72, -6], [2.94, 4], [3.6, 8], [4.1, -34], [4.6, -10], [4.92, -30], [5.16, -34], [5.46, 22, ease.io2], [5.74, 24], [5.95, 0]]); p.head.roll = keys(t, [[1.36, 0], [1.60, 5], [2.72, 5], [2.94, 0], [4.92, 0], [5.2, -5], [5.5, 5], [5.9, 0]]); p.spine.pitch += keys(t, [[1.36, 0], [1.60, -4], [2.72, -4], [2.94, 5], [3.18, 5], [3.42, 34, ease.io2], [3.54, 30], [3.80, 2]]); p.shrug = keys(t, [[1.36, 0], [1.6, 0.016], [2.74, 0.016], [2.96, -0.014, ease.out3], [3.7, 0], [4.86, 0], [5.06, 0.030, ease.out], [5.22, 0.010], [5.36, 0.034, ease.out], [5.8, 0]]);
    // 2 · down to the seat for them, and into the pocket
    const rc = keys(t, [[3.10, 0], [3.38, 1, ease.io2], [3.48, 1], [3.82, 0]]); if (t > 3.08 && t < 4.1) { const T = local([SEAT[0] - 0.02, SEAT[1] + 0.05, SEAT[2] + 0.02], me); const back = [-0.185, 0.920, 0.120]; p.R = { hand: t < 3.43 ? lerp([-0.235, 0.880, 0.050], T, rc) : lerp(back, T, rc), pole: [-0.8, 0.2, -0.4], f: rc > 0.5 ? [0.1, -0.8, 0.5] : null }; o.hands.R = { grip: t > 3.40 ? 0.8 : 0.2 }; }
    if (sq > 0.01) { p.L.hand = lerp(p.L.hand, [0.10, 1.16, 0.22], sq); p.R.hand = lerp(p.R.hand, [-0.16, 1.02, 0.20], sq); p.spine.roll = (p.spine.roll || 0) + 5 * sq; p.hip.x = (p.hip.x || 0) + 0.02 * sq; o.tail = [0.05 * sq, 0.02 * sq, 0.06 * sq]; }
    o.glasses = t > 1.18 && t < 2.82 ? { y: slide, z: Math.min(0.055, slide * 0.55), r: 0.5 * Math.max(0, slide - 0.06) } : null; o.up = 0.85; return { me, p, o };
  }
  same(t) { return twos(t).toFixed(3); }
  frame(t0) {
    const t = twos(t0), { me, p, o } = this.her(t), R = new Rig(this.cam, p, me), S = []; this.last = R;
    const L = R.world(R.b.legL.A), Q = R.world(R.b.legR.A); this.feet = [[L[0], 0.01, L[2] + 0.04, 0.15 - 0.6 * Math.max(0, L[1] - 0.08)], [Q[0], 0.01, Q[2] + 0.04, 0.15 - 0.6 * Math.max(0, Q[1] - 0.08)]];
    // the door she's just pulled to
    const gap = 0.22 * (1 - ramp(t, 0.10, 0.34)); if (gap > 0.004) { const [z0] = [DOORS['11'][0]], A = (z, y) => spot(this.cam, [1.19, y, z]), P = [A(z0, 0.02), A(z0 - gap, 0.02), A(z0 - gap, 2.02), A(z0, 2.02)]; S.push({ ...sheet(4, (g) => poly(g, P.map((q) => [q[0], q[1]]), '#5a3a22')), z: 0, sun: 3 }); }
    const near = me.z > -4.60; S.push({ ...sheet(0, (g, lit) => { under(g, this.cam, this.feet); inCoat(g, lit, R, { hat: 1, ...o }); }), z: -me.z - 0.06, sun: 1 });
    // the glasses on their own: off her chin, on to the seat, off again in her hand
    if (t >= 2.82 && t < 3.42) { const a = R.on('head', [0, -0.45, 0.33]), wa = R.world(vadd(R.b.head.o, app(R.b.head.R, [0, -0.45, 0.35]))), u = clamp((t - 2.82) / 0.16), hop = t < 2.98 ? 0 : 0.05 * Math.max(0, Math.sin(clamp((t - 2.98) / 0.14) * Math.PI)), w = [lerp(wa[0], SEAT[0], ease.out(u)), lerp(wa[1], SEAT[1], ease.in(u)) + hop, lerp(wa[2], SEAT[2], u)], q = spot(this.cam, w); void a; S.push({ ...sheet(1, (g) => shades(g, [q[0], q[1]], this.cam.projectionMatrix.elements[5] * 960 / q[2], t < 2.98 ? 0.3 + 3 * u : 0.5 - 0.6 * ring(t, 2.98, 4, 9), t < 2.98 ? 0.9 : 0.42)), z: q[2] - 0.12, sun: 3 }); }
    if (t >= 3.42 && t < 3.78) { const w = R.s(R.b.armR.W); S.push({ ...sheet(1, (g) => shades(g, [w[0] + 6, w[1] + 18], R.px(R.b.armR.W), 0.9, 0.8)), z: -me.z - 0.4, sun: 3 }); }
    void near; this.sheets = me.z > -0.85 ? [] : S;
  }
}
// ------------------------------------------------------------------ 1, 3 · the mirror
export class Mirror1 extends Shot {
  constructor(o = {}) { super('bathroom', { steps: 1, bg: 3.5, expo: 1.04, rad: 2.4, tint: [1.06, 1, 0.96], ...o }); }
  build() {}
  same(t) { return twos(t).toFixed(3) + (t < 3.4 ? 'T' : ''); }
  title(g) { const X = 92, W = 854, fit = (s, y, sz) => { g.font = `700 ${sz}px Bahn`; const k = W / g.measureText(s).width; g.save(); g.translate(X, y); g.scale(k, 1); g.fillText(s, 0, 0); g.restore(); }; g.fillStyle = '#fbf1d3'; g.textBaseline = 'alphabetic'; fit('WHO DID', 490, 250); fit('I KILL?', 708, 250); }
  // the brush in its cup, on the shelf this side of the glass
  cup(g, t) { const w = 0.16 * ring(t, 4.02, 3.2, 7); at(g, [922, 1740], -0.20 + w, 1, () => { shape(g, [[-7, 0, 1], [-6, -120], [-4, -168], [-9, -186], [-9, -236], [0, -246], [9, -236], [9, -186], [4, -168], [6, -120], [7, 0, 1]], '#a8821e'); shape(g, [[1, 0, 1], [2, -168], [2, -244], [9, -236], [9, -186], [4, -168], [6, -120], [7, 0, 1]], '#7d5f15'); for (let i = 0; i < 6; i++) poly(g, [[8, -232 + i * 9], [20, -232 + i * 9], [20, -226 + i * 9], [8, -226 + i * 9]], '#c9d0cb'); }); shape(g, [[862, 1716], [900, 1744], [940, 1753], [980, 1744], [989, 1722], [992, 1790, 1], [866, 1790, 1]], '#7b251d'); cut(g, [[862, 1716], [896, 1744], [940, 1753], [978, 1745], [989, 1722]], 6, '#94352a', { a: 0.6, b: 0.6 }); }
  pose(t) {
    const st = Math.sin(t * 2 * Math.PI * 2.14) * keys(t, [[0, 1], [2.75, 1], [3.06, 0.35], [3.28, 0]]);
    return { stroke: st, breath: Math.sin(t * 1.7), brush: keys(t, [[3.52, 1], [3.90, 0, ease.io2]]), paste: 1, drip: keys(t, [[2.6, 0], [3.6, 0.8], [4.6, 1.5]]),
      hl: keys(t, [[4.10, 0], [4.58, 1, ease.io2], [6.34, 1], [6.78, 0, ease.io2]]), hr: keys(t, [[4.02, 0], [4.46, 1, ease.io2], [6.62, 1], [7.06, 0, ease.io2]]),
      // cheeks. Then in over where her eyes ought to be, twice; then down to where her mouth was
      ha: keys(t, [[4.58, [-6, 6, 0]], [4.84, [0, 0, 0]], [5.02, [34, -62, 0.10], ease.io2], [5.16, [30, -44, 0.10]], [5.30, [38, -66, 0.14], ease.io2], [5.52, [38, -66, 0.14]], [5.80, [26, 26, 0.20], ease.io2], [5.96, [34, 34, 0.24]], [6.34, [30, 30, 0.22]]]), hb: keys(t, [[4.46, [6, 6, 0]], [4.76, [0, 0, 0]], [4.98, [-36, -58, 0.10], ease.io2], [5.12, [-32, -42, 0.10]], [5.26, [-40, -62, 0.14], ease.io2], [5.52, [-40, -62, 0.14]], [5.86, [-20, 30, 0.18], ease.io2], [6.10, [-26, 22, 0.20]], [6.40, [-4, 4, 0.02]], [6.62, [4, 10, 0]]]),
      tilt: keys(t, [[3.0, 0], [3.4, -0.5], [4.5, -0.3], [5.1, 0.25], [5.7, -0.2], [6.3, 0.7, ease.io2], [7.2, 0.6], [7.5, -0.5, ease.out]]), nod: keys(t, [[3.1, 0], [3.5, 0.8, ease.out], [4.3, 0], [5.0, 0.5], [5.7, -0.2], [6.6, 0], [7.3, 0.4]]), lean: keys(t, [[3.3, 0], [4.8, 0.6], [6.3, 0.75], [7.1, 0]]), shrug: keys(t, [[4.4, 0], [4.7, 0.35], [6.4, 0.25], [6.9, -0.2], [7.30, -0.2], [7.46, 0.9, ease.out], [7.72, 0.8], [7.90, 0]]), swing: 0 };
  }
  frame(t0) { const t = twos(t0), a = this.pose(t); this.sheets = [{ ...sheet(0, (g, lit) => herMirror(g, lit, a)), z: 1.04, sun: 3 }]; if (t >= 4.0) this.sheets.push({ ...sheet(2, (g) => this.cup(g, t)), z: 0, sun: 3 }); if (t0 < 3.4 && this.o.title !== 0) this.sheets.push({ ...sheet(1, (g) => this.title(g)), z: 0, sun: 3, after: 1 }); }
}
// she leans in to have a good look, and there isn't one
export class Mirror2 extends Mirror1 {
  same(t) { return twos(t).toFixed(3); }
  pose(t) { return { brush: 0, hl: 0, hr: 0, paste: 0, breath: Math.sin(t * 1.7), lean: keys(t, [[0, 0.2], [0.55, 2.6, ease.io2], [1.85, 2.8], [2.18, 0.2, ease.io2]]), tilt: keys(t, [[0.4, 0], [0.75, -1.1, ease.io2], [1.0, -1.1], [1.36, 1.2, ease.io2], [1.72, 1.2], [2.1, 0.0], [2.34, 0.9, ease.out], [2.9, 0.8]]), nod: keys(t, [[0, 0.5], [0.5, -0.4], [1.8, -0.4], [2.2, 0.7, ease.out], [2.9, 0.3]]), shrug: keys(t, [[1.9, 0], [2.14, 1.0, ease.out], [2.52, 0.9], [2.78, 0]]) }; }
  frame(t0) { const t = twos(t0), a = this.pose(t); this.sheets = [{ ...sheet(0, (g, lit) => herMirror(g, lit, a)), z: 1.04, sun: 3 }, { ...sheet(2, (g) => this.cup(g, 60)), z: 0, sun: 3 }]; }
}
// ------------------------------------------------------------------ the tram, morning and evening
// what goes past the windows: house fronts beside the track, and the street running away behind. They're drawn only where
// there's nothing of the tram in the way (z: further than anything in it)
const BLD = (() => { const B = []; let a = 5; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; for (const q of [-1, 1]) for (let z = 0; z < 60;) { const w = 3 + 5 * r(); B.push({ q, z, w, h: 1.7 + 2.6 * r(), c: Math.floor(r() * 4) }); z += w + (r() > 0.6 ? 1.6 : 0.1); } return B; })();
export function outside(g, cam, t, o = {}) {
  const C = o.eve ? { sky: ['#8f7db0', '#e0a49a'], b: ['#6d5a86', '#5c4c76', '#7c6692', '#84688a'], w: '#f6cf86', far: '#7a6494' } : { sky: ['#bfdfe8', '#eef0dc'], b: ['#b3c8c9', '#d8c49c', '#9fb8bd', '#c7a892'], w: '#8ea9b0', far: '#b9ccc8' };
  const s = g.createLinearGradient(0, 380, 0, 860); s.addColorStop(0, C.sky[0]); s.addColorStop(1, C.sky[1]); g.fillStyle = s; g.fillRect(0, 0, 1080, 1920); const run = (t * (o.v ?? 6.5)) % 60, P = (x, y, z) => { const p = spot(cam, [x, y, z]); return [p[0], p[1]]; };
  // straight behind: the street narrowing to nothing, between two rows of roofs
  poly(g, [P(-3.4, -0.6, -11), P(3.4, -0.6, -11), P(1.6, -0.6, -80), P(-1.6, -0.6, -80)], o.eve ? '#5e4f74' : '#a7b4b2'); for (const q of [-1, 1]) poly(g, [P(q * 3.6, -0.6, -11), P(q * 3.6, 3.9, -11), P(q * 1.7, 2.4, -80), P(q * 1.7, -0.6, -80)], C.far);
  const L = BLD.map((b) => ({ ...b, z0: ((b.z - run) % 60 + 60) % 60 })).sort((a, b) => b.z0 - a.z0);
  for (const b of L) for (const z0 of b.z0 > 46 ? [-b.z0 + 3, -b.z0 + 63] : [-b.z0 + 3]) { const z1 = Math.min(0.55, z0), z2 = z0 - b.w; if (z2 > 0.4 || z1 < -46) continue; const X = b.q * 3.6; poly(g, [P(X, -1.5, z1), P(X, b.h, z1), P(X, b.h, z2), P(X, -1.5, z2)], C.b[b.c]); const n = Math.floor(b.w / 1.5); for (let i = 0; i < n; i++) { const a = z0 - 0.5 - i * 1.5, c = a - 0.62; if (a > 0.45 || c < -46) continue; const on = o.eve ? (i * 7 + b.c * 3) % 5 < 3 : 0; for (const y of [0.55, 2.0]) if (y + 0.75 < b.h) poly(g, [P(X * 0.998, y, a), P(X * 0.998, y + 0.85, a), P(X * 0.998, y + 0.85, c), P(X * 0.998, y, c)], on && y < 1 ? C.w : o.eve ? '#4b3f63' : C.w); } }
}
// the straps: leather and a loop, hanging from the rail, all swinging the same way a moment apart
export function straps(g, cam, t, o = {}) { const c = o.eve ? ['#6b4038', '#8d5a44', '#b98a6a', '#7f7a90'] : ['#6d4a2c', '#8f6238', '#b98a55', '#a3adab']; for (let i = 5; i >= 0; i--) for (const q of [-1, 1]) { const z = -0.98 - i * 1.18, A = spot(cam, [q * 0.56, 1.945, z]), k = cam.projectionMatrix.elements[5] * 960 / A[2], w = 0.055 * Math.sin(t * 2.5 + i * 0.35 + q) + 0.03 * Math.sin(t * 5.3 + i) + (o.jolt || 0); at(g, [A[0], A[1]], w, k, () => { poly(g, [[-0.011, -0.02], [0.011, -0.02], [0.010, 0.14], [-0.010, 0.14]], c[0]); poly(g, [[-0.011, -0.02], [-0.002, -0.02], [-0.002, 0.14], [-0.010, 0.14]], c[1]); poly(g, [[-0.017, 0.132], [0.017, 0.132], [0.017, 0.152], [-0.017, 0.152]], c[3]); const pt = (r) => { const Q = []; for (let j = 0; j < 30; j++) { const a = j / 30 * Math.PI * 2, R = r * (1 + 0.14 * Math.cos(3 * a)); Q.push([R * Math.sin(a), 0.206 - R * Math.cos(a)]); } return Q; }; g.beginPath(); pt(0.060).forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); pt(0.0455).reverse().forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c[1]; g.fill('evenodd'); g.save(); g.clip('evenodd'); poly(g, [[0.004, 0.13], [0.09, 0.13], [0.09, 0.29], [-0.02, 0.29]], c[0]); g.restore(); }); } }
const TRAMCAM = { rad: 2.4, steps: 1, back: 0xcfe5ea };
class Tram extends Shot {
  build() { this.seat = new THREE.Group(); this.seat.position.set(0.74, 0, -2.30); this.seat.rotation.y = -54 * Math.PI / 180; const b = TR; void b; }
  page(a) { const th = 0.52 + (a.tilt || 0), O = [0, 0.705 + (a.lift || 0), 0.385], f = pageShape({ w: 0.60, h: 0.40, bow: 0.07 + (a.bow || 0) }), c = Math.cos(th), s = Math.sin(th), S = (p) => seen(this.cam, this.seat, [O[0] + p[0], O[1] + p[1] * c - p[2] * s, O[2] + p[1] * s + p[2] * c]); return { P: (u, v) => { const p = f(u, v), w = (a.flap || 0) * 0.018 * Math.sin(v * 7 + u * 5 + (a.fl || 0)) * v; return S([p[0], p[1], p[2] + w]); }, e: [S([0.300, 0.130, 0]), S([-0.300, 0.130, 0])] }; }
  ground(g) { for (const [who, x, y, k] of MORNING) if (who !== 'kid') oval(g, x + 6, y - 2, 52 * k, 10 * k, 'rgba(24,16,34,.38)'); }
}
// 2 · somebody gets on with no face
const ORDER = { scarf: 1.92, lad: 2.06, suit: 2.12, curls: 2.26, cap: 2.30, bun: 2.40, low: 2.52, tall: 2.58, beard: 2.74, kid: 2.86 };      // when each phone goes up: a wave, from the nearest back
export class TramDay extends Tram {
  constructor(o = {}) { super('tram-morning', { ...TRAMCAM, bg: 2.7, expo: 1.06, tint: [1.0, 0.98, 1.10], sky: 1.25, haze: { amount: 0.012, lo: [-1.1, 0, -9], hi: [1.1, 2.2, 0.8] }, ...o }); }
  frame(t0, painter, m = {}) {
    const t = twos(t0), A = {}, fl = 6.13, T = (m.abs ?? 8 + t0) - t0 + t, V = { lad: say('c01', T), scarf: say('c03', T) }, sw = 2.2 * Math.sin(t * 2.5), jp = t < fl ? 0 : keys(t - fl, [[0, 0], [0.07, 1, ease.out], [0.40, 0.85], [0.9, 0.55]]);
    MORNING.forEach(([who, , , , d], i) => { const on = clamp((t - ORDER[who]) / 0.34); A[who] = { on, re: clamp((t - ORDER[who] - 0.10) / 0.30), b: Math.sin(t * 1.9 + i * 1.7), x: sw * (0.6 + 0.4 * Math.sin(i)) - 9 * jp * (i % 3 ? 1 : 0.6) * (who === 'kid' ? -0.5 : 1), y: -7 * jp * ((i * 7) % 4) / 3, r: (0.004 * Math.sin(t * 2.5 + i) - 0.030 * jp * (i % 2 ? 1 : -1)) * d, sq: 1 - 0.022 * jp, say: V[who]?.open || 0 }; });
    // he reads; near the end he shakes the page straight, and everybody jumps
    const u = t - fl, a = { b: Math.sin(t * 1.5), nod: 0.4 * wander(t, 3, 0.2) + (u > 0 ? 0.5 * (1 - ramp(u, 0.1, 0.5)) : 0), tilt: 0.02 * wander(t, 1, 0.25) + (u > -0.10 ? 0.12 * ring(u, -0.10, 3.4, 7) : 0), lift: 0.004 * Math.sin(t * 1.5) + (u > -0.13 ? 0.030 * ring(u, -0.13, 2.2, 6) : 0), bow: u > -0.1 ? -0.030 * ring(u, -0.10, 3.4, 6) : 0, flap: u > -0.1 ? Math.exp(-Math.max(0, u + 0.1) * 5) : 0.06, fl: t * 26 };
    const band = ((t0 * 0.95 + 0.42) % 1.9) / 0.30, B = band < 1 ? (g) => { const x = -900 + 2600 * band; poly(g, [[x, 0], [x + 520, 0], [x + 160, 1920], [x - 360, 1920]], 'rgba(34,44,86,.30)'); } : null;
    this.sheets = [{ ...sheet(3, (g) => outside(g, this.cam, t0)), z: 30, sun: 3 }, { ...sheet(1, (g) => { this.ground(g); crowd(g, { at: A }); }), z: 7.9, sun: 0, air: [0.62, 0.72, 0.75, 0.05] }, { ...sheet(2, (g) => straps(g, this.cam, t0)), z: 0, sun: 3 }, { ...sheet(0, (g, lit) => medic(g, lit, { ...a, ...this.page(a) })), z: 0, sun: 3 }]; if (B) this.sheets.push({ ...sheet(4, B), z: 0, sun: 3 });
  }
}
// 7 · evening. She's in his seat now, and one after another they get their answer
const CALM = { bun: 0.18, cap: 0.40, curls: 0.62, tall: 0.86, lad: 1.06, scarf: 1.26, beard: 1.46 };
export class TramEve extends Tram {
  constructor(o = {}) { super('tram-evening', { ...TRAMCAM, bg: 2.3, expo: 0.98, sky: 0.8, tint: [0.92, 0.94, 1.14], ...o }); }
  frame(t0) {
    const t = twos(t0), late = this.o.late, A = {}, sw = 2.0 * Math.sin(t * 2.3 + 1); EVENING.forEach(([who], i) => { const u = late ? 9 : t - (CALM[who] ?? 99), out = u < 0 ? 0 : keys(u, [[0, 0], [0.18, 0.5, ease.out], [0.55, -1, ease.io2], [1.2, -0.6]]); A[who] = { on: u < 0.12 ? 1 : 1 - clamp((u - 0.12) / 0.40), re: u < 0.05 ? 1 : 1 - clamp((u - 0.05) / 0.35), b: 0.8 * Math.sin(t * 1.7 + i * 1.7) + 3 * out, x: sw * (0.6 + 0.4 * Math.sin(i)) }; }); if (late) A.mate.on = 0;
    const a = late ? { b: Math.sin(t * 1.3), nod: keys(t, [[0, 0.2], [0.30, 0.2], [0.72, 1, ease.io2]]), turn: 0, tilt: -0.3 } : { b: Math.sin(t * 1.3), nod: keys(t, [[0, 0.5], [1.0, 0.5], [1.3, 0.1]]), turn: 0.5 - 0.5 * Math.cos(clamp((t - 0.3) / 0.7) * Math.PI), tilt: 0.2 };
    this.sheets = [{ ...sheet(3, (g) => outside(g, this.cam, t0 + 7, { eve: 1 })), z: 30, sun: 3 }, { ...sheet(1, (g) => { for (const [, x, y, k] of EVENING) oval(g, x + 6, y - 2, 52 * k, 10 * k, 'rgba(30,14,34,.42)'); crowd(g, { list: EVENING, at: A }); }), z: 7.9, sun: 0, tint: [1.04, 0.90, 0.96], air: [0.52, 0.34, 0.36, 0.07] }, { ...sheet(2, (g) => straps(g, this.cam, t0 + 3, { eve: 1 })), z: 0, sun: 3 }, { ...sheet(0, (g) => herSeat(g, a)), z: 0, sun: 3 }];
  }
}
// 7b · the one who isn't getting an answer
export class Man extends Shot {
  constructor(o = {}) { super('tram-close', { steps: 1, bg: 2.1, expo: 0.96, sky: 0.62, rad: 2.4, tint: [0.92, 0.94, 1.12], ...o }); }
  build() {}
  others(g, t) { const y = (k) => 3 * Math.sin(t * 1.1 + k), f = (P, c) => shape(g, P, c); f([[-60, 760 + y(0)], [40, 640 + y(0)], [120, 560 + y(0)], [150, 480 + y(0)], [230, 440 + y(0)], [300, 486 + y(0)], [316, 580 + y(0)], [290, 650 + y(0)], [360, 720 + y(0)], [440, 820], [470, 1930, 1], [-80, 1930, 1]], '#4d4260'); f([[700, 900 + y(2)], [770, 780 + y(2)], [820, 740 + y(2)], [812, 660 + y(2)], [842, 560 + y(2)], [920, 520 + y(2)], [1000, 552 + y(2)], [1030, 650 + y(2)], [1010, 750 + y(2)], [1100, 800 + y(2)], [1160, 1000], [1160, 1930, 1], [690, 1930, 1]], '#54466a'); f([[842, 560 + y(2)], [880, 500 + y(2)], [960, 486 + y(2)], [1024, 540 + y(2)], [1040, 640 + y(2)], [1020, 760 + y(2)], [990, 700 + y(2)], [980, 620 + y(2)], [900, 590 + y(2)]], '#3f3450'); }
  frame(t0, painter, m = {}) {
    const t = twos(t0), T = (m.abs ?? 40 + t0) - t0 + t, v = say('c07', T), an = 4.25;                    // an: somebody picks up
    const a = {
      gx: keys(t, [[0, 0.70], [0.80, 0.70], [0.92, -0.55, ease.out], [1.30, -0.55], [1.42, 0.66, ease.out], [2.30, 0.66], [2.42, 0.20], [2.95, 0.20], [3.06, 0.80, ease.out], [4.28, 0.80], [4.36, 0.05, ease.out], [6, 0.05]]), gy: keys(t, [[0, 0.30], [0.80, 0.30], [0.92, -0.1], [1.42, 0.30], [2.30, 0.30], [2.42, 0.9], [2.95, 0.9], [3.06, 0.32], [4.28, 0.32], [4.36, 0.05], [6, 0.1]]),
      lid: keys(t, [[0, 0.82], [0.66, 0.82], [0.70, 0], [0.80, 0.86], [2.40, 0.86], [2.55, 0.50], [2.95, 0.48], [3.06, 1.05, ease.out], [3.80, 0.95], [an, 0.95], [an + 0.07, 1.32, ease.out], [an + 0.48, 1.28], [an + 0.62, 0, ease.io2], [6.2, 0]]),
      worry: keys(t, [[0, 0.7], [1.0, 0.9], [3.0, 0.8], [3.2, 1.3], [an + 0.06, 1.3], [an + 0.62, 1.0], [an + 1.1, 0.5]]), up: keys(t, [[0, 0.1], [3.0, 0.1], [3.2, 0.5], [an, 0.5], [an + 0.10, 1.2, ease.out], [an + 0.62, 0.7], [an + 1.2, 0.35]]), knit: keys(t, [[2.3, 0], [2.6, 0.7], [an, 0.8], [an + 0.1, 0]]),
      open: v ? v.open * 0.62 : keys(t, [[an, 0], [an + 0.08, 0.16, ease.out], [an + 0.50, 0.14], [an + 0.74, 0.42, ease.out], [an + 1.05, 0.10], [6.2, 0.05]]), wide: v ? v.wide * 0.6 : 0, round: v ? v.round * 0.8 : keys(t, [[an + 0.5, 0], [an + 0.72, 0.7], [an + 1.05, 0]]), press: v ? v.press : keys(t, [[2.0, 0], [2.4, 0.5], [3.1, 0.9], [an, 0.9], [an + 0.07, 0]]), smile: keys(t, [[an + 0.95, 0], [an + 1.45, 0.65, ease.io2]]),
      swallow: Math.sin(clamp((t - 2.62) / 0.30) * Math.PI), tilt: keys(t, [[0, 0], [2.4, -0.2], [3.1, 0.3], [an, 0.3], [an + 0.62, -0.1], [an + 0.95, -0.9, ease.io2], [6.2, -0.7]]), shrug: keys(t, [[0, 0.10], [3.1, 0.24], [an + 0.45, 0.26], [an + 0.90, -0.42, ease.io2], [6.2, -0.34]]), breath: t < 2.4 ? Math.sin(t * 1.9) : t < an + 0.5 ? 0.9 : Math.sin(t * 2.4),
    };
    const lx = ((t0 * 0.62 + 0.30) % 1.35) * 2100 - 700, lamp = (g) => poly(g, [[lx, 0], [lx + 230, 0], [lx + 60, 1920], [lx - 170, 1920]], 'rgba(255,214,150,.10)');
    this.sheets = [{ ...sheet(3, (g) => outside(g, this.cam, t0 + 12, { eve: 1 })), z: 30, sun: 3 }, { ...sheet(0, (g) => this.others(g, t)), z: 0, sun: 3 }, { ...sheet(1, (g) => { g.translate(0, 40); husband(g, a); }), z: 0, sun: 3 }, { ...sheet(2, lamp), z: 0, sun: 3 }]; void m;
  }
}
// 5 · her sister's door. We are standing where she's standing
export class Sister extends Flat {
  same(t) { return twos(t).toFixed(3); }
  draw(g, t0, m = {}) {
    const t = twos(t0), T = (m.abs ?? 25 + t0) - t0 + t, op = 4.0, v = say('c04', T) || say('c05', T) || say('c06', T), knock = Math.max(0, Math.sin(clamp((t - 0.02) / 0.16) * Math.PI)) + Math.max(0, Math.sin(clamp((t - 0.24) / 0.16) * Math.PI));
    const look = keys(t, [[4.4, [0, -0.1]], [4.62, [-0.42, -0.30], ease.out], [4.86, [-0.42, -0.30]], [4.95, [0.46, -0.26], ease.out], [5.16, [0.46, -0.26]], [5.26, [0.06, 0.55], ease.out], [5.46, [0.06, 0.55]], [5.58, [-0.30, -0.05], ease.out], [6.10, [-0.30, -0.05]], [6.20, [0.30, 0.02], ease.out], [6.76, [0.30, 0.02]], [6.88, [0.05, 0.75], ease.out], [7.10, [0.05, 0.75]], [7.20, [-0.12, -0.02], ease.out], [7.70, [-0.12, -0.02]], [7.82, [0.22, -0.06], ease.out], [9, [0.22, -0.06]]]);
    const a = {
      gx: look[0], gy: look[1], lid: t > 5.40 && t < 5.50 ? 0 : t > 7.60 && t < 7.70 ? 0 : keys(t, [[4.1, 0.78], [4.42, 0.80], [4.56, 1.26, ease.out], [5.3, 1.16], [5.6, 1.02], [6.8, 1.0], [7.2, 1.06], [7.9, 0.86]]),
      knit: keys(t, [[4.2, 0.8], [4.42, 0.8], [4.56, 0, ease.out]]), up: keys(t, [[4.42, 0], [4.56, 1.0, ease.out], [5.4, 0.7], [6.6, 0.55], [7.3, 0.8], [8.4, 0.9]]), worry: keys(t, [[4.42, 0], [4.62, 0.5], [6.6, 0.8], [7.4, 0.5], [8.3, 0.7]]), cock: 0.4,
      open: v ? v.open * 0.66 : keys(t, [[4.1, 0], [4.30, 0.30], [4.44, 0.30], [4.62, 0.12], [5.1, 0.05], [5.5, 0]]), wide: v ? v.wide * 0.7 : 0, round: v ? v.round * 0.8 : 0, press: v ? v.press : keys(t, [[5.5, 0], [7.0, 0.35], [8.4, 0.7]]), smile: keys(t, [[7.62, 0], [7.95, 0.75, ease.io2], [8.6, 0.8]]),
      phone: keys(t, [[5.02, 0], [5.44, 1, ease.io2]]), tilt: keys(t, [[4.0, -0.5], [4.5, 0], [4.9, 0.4], [5.3, 0.2], [5.7, 0.8], [6.8, 0.7], [7.16, 0.4], [7.28, 1.1, ease.out], [7.42, 0.3], [7.9, 1.0]]), nod: keys(t, [[4.4, -0.4], [4.56, -1.4, ease.out], [5.3, -0.4], [6.9, 0.7], [7.2, 0]]), breath: Math.sin(t * 1.8), sink: keys(t, [[4.0, 4], [4.4, 0]]), shrug: keys(t, [[4.42, 0], [4.56, 0.5, ease.out], [5.6, 0.2]]),
    };
    const open = keys(t, [[op, 0], [op + 0.10, 0.10], [op + 0.52, 0.92, ease.io2], [8.16, 0.92], [8.44, 0.24, ease.io2], [8.60, 0, ease.in]]), wt = 4 * wander(t, 2, 0.22), dn = keys(t, [[0.95, 0], [1.10, 6, ease.out], [3.62, 6], [3.74, -6, ease.out], [op, 0]]);
    // waiting on somebody's step: the weight goes from foot to foot, the hat gets pulled down, an ear goes to the door, and at 'drop dead' the head goes down
    const pose = { lean: keys(t, [[0.90, 0], [1.06, -0.046, ease.out], [1.92, -0.046], [2.10, 0.050, ease.out], [3.06, 0.050], [3.22, 0.012, ease.io2], [3.78, 0]]), hat: keys(t, [[1.14, 0], [1.34, 1, ease.io2], [1.72, 1], [1.90, 0, ease.io2]]), turn: keys(t, [[0.90, 0], [1.06, -4, ease.out], [1.92, -4], [2.10, 13, ease.out], [2.74, 13], [2.88, -3, ease.io2], [3.02, -3], [3.30, 0], [3.74, 3, ease.out]]), duck: keys(t, [[1.36, 0], [1.48, 16, ease.out], [2.06, 14], [2.94, 8], [3.24, 66, ease.io2], [3.66, 66], [3.78, -10, ease.out], [4.2, 0]]), shrug: keys(t, [[1.30, 0], [1.46, 18, ease.out], [1.86, 18], [2.04, 4], [2.94, 4], [3.24, -22, ease.io2], [3.66, -22], [3.78, 20, ease.out], [4.3, 8]]) }, tug = Math.sin(clamp((t - 1.40) / 0.16) * Math.PI);
    frontDoor(g, { open, a, pose, arm: keys(t, [[0, 1], [0.44, 1], [0.72, 0, ease.io2]]), tap: pose.hat > 0 ? tug : knock, lift: knock * 0.9, sh: [548 + wt + 4 * Math.sin(t * 0.9), 1180 + dn + 2.5 * Math.sin(t * 1.6), 1.42] });
  }
}
// 6 · everybody else. Nine doors, one day
const VISIT = [[0.02, 0.62], [0.66, 1.14], [1.17, 1.56], [1.62, 1.92], [1.95, 2.20], [2.22, 2.42], [2.46, 2.63], [2.65, 2.80], [2.82, 2.98]], HOSTS = ['cap', 'bun', 'beard', 'curls', 'lad', 'tall', 'scarf', 'mate', 'suit'], FRONTS = STREETS.flatMap((s, r) => s.houses.map((h) => ({ x: h.door, y: s.y, r })));
export class Doors extends Flat {
  constructor(o = {}) { super({ ...o }); }
  frame(t0) {
    const t = twos(t0), u = keys(t0, [[0, 0.02], [3.35, 1.0, ease.lin]]), D = day(u), open = VISIT.map(([a, b]) => { const d = b - a, q = t - a - d * 0.28; return q < 0 ? 0 : keys(q, [[0, 0], [Math.min(0.10, d * 0.2), 1, ease.out], [d * 0.50, 1], [d * 0.50 + Math.min(0.09, d * 0.16), 0, ease.in]]); });
    let n = VISIT.findIndex(([a, b]) => t < b); if (n < 0) n = 9; const F = FRONTS[Math.min(8, n)], from = n > 0 && n < 9 && FRONTS[n - 1].r === F.r ? FRONTS[n - 1].x - 92 : F.x - 260, [a, b] = VISIT[Math.min(8, n)], x1 = F.x - 92, go = clamp((t - a) / ((b - a) * 0.24)), X = n >= 9 ? FRONTS[8].x - 92 - 30 * ramp(t, 3.05, 3.5) : lerp(from, x1, go), moving = n < 9 && go < 1, ph = (X - from) / 58;
    const me = (g, sil) => { at(g, [X, F.y + 8], 0, 0.292, () => WHO.her(g, { ph: moving ? ph : null, knock: !moving && n < 9 ? Math.max(0, Math.sin((t - a) * 38)) * (t - a < (b - a) * 0.36 ? 1 : 0) : 0, sink: n >= 9 ? ramp(t, 3.05, 3.4) : 0, sil })); };
    const o = { t: t0, open, who: (g, i, x, y, lit) => { const k = HOSTS[i]; g.save(); if (!lit) { g.globalAlpha = 1; } at(g, [x + 8, y - 2], 0, [-0.29, 0.29], () => WHO[k](g, { on: 1, re: 1, b: 0 })); g.restore(); }, walker: { r: F.r, x: X, d: 40, draw: (g) => me(g), sil: (g) => { g.globalCompositeOperation = 'source-over'; me(g, 1); } } };
    const m = this.mask || (this.mask = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 })), g = m.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.save(); shade(g, D, o); g.restore(); this.sheets = [{ ...sheet(0, (g, lit) => street(g, lit, D, o)), z: 0, mask: m }];
  }
}
// ------------------------------------------------------------------ 8 · the corridor, evening
const EVO = { steps: 1, rad: 2.2, bg: 3.4, expo: 1.0, tint: [1.02, 0.96, 1.10], sky: 1.25 };
const HERE = { x: -0.74, z: -2.42, yaw: 176 };                             // where she stops: with her back to us
export class CorridorEve extends Shot {
  constructor(o = {}) { super('corridor-evening', { ...EVO, ...o }); }
  build() {}
  same(t) { return twos(t).toFixed(3); }
  her(t) { return { hip: { y: -0.010, yaw: 0, roll: 1.5 }, spine: { pitch: 3 }, neck: { pitch: 4 }, head: { pitch: keys(t, [[0, 22], [1.62, 22], [2.06, -2, ease.io2], [2.92, -2], [3.28, 16, ease.io2], [4.02, 16], [4.62, -34, ease.io2], [6, -34]]), yaw: keys(t, [[2.92, 0], [3.28, -40, ease.io2], [4.02, -40], [4.58, -30]]), roll: 0 }, legL: { foot: [0.100, 0.075, 0.02], yaw: 8 }, legR: { foot: [-0.100, 0.075, -0.03], yaw: -10 }, L: { hand: [0.205, 0.880, 0.075], pole: [0.30, -0.2, -1] }, R: { hand: [-0.205, 0.880, 0.075], pole: [-0.30, -0.2, -1] }, shrug: keys(t, [[0, -0.012], [1.62, -0.012], [2.02, 0.006], [4.2, 0.004], [4.66, 0.016]]) }; }
  frame(t0, painter, m = {}) {
    const t = twos(t0), T = (m.abs ?? 47.75 + t0) - t0 + t, S = (p) => spot(this.cam, p), v = say('c10', T), z0 = keys(t, [[0, -5.62], [1.12, -5.14, ease.out]]), st = clamp(t / 1.12), ph = t * 2 * Math.PI * 1.35, on = 1 - ramp(t, 0.76, 1.0);
    const step = (q, off) => { const p = Math.sin(ph + off + (q > 0 ? 0 : Math.PI)) * on; return { foot: [q * 0.11 + 0.07 * Math.cos(ph + off + (q > 0 ? 0 : Math.PI)) * on, 0.075 + 0.045 * Math.max(0, p), 0.02], yaw: q * 10 }; }, sway = 0.014 * Math.sin(ph) * on, sx = keys(t, [[0, 1.00], [0.92, 0.47, ease.out], [2.62, 0.47], [2.86, 0.52, ease.out]]);
    // the one in front has come out sideways with his end of it, and now he has to swing it round towards us
    const F = { hip: { x: sway, y: -0.014, roll: -2 }, spine: { pitch: 7, yaw: 16, roll: -4 + 2 * Math.sin(ph) * on }, neck: { pitch: 6 }, head: { pitch: keys(t, [[0, 6], [0.72, 6], [0.92, 24, ease.io2], [1.20, 24], [1.42, 3], [2.30, 6], [2.60, 5], [2.80, -5, ease.out], [6, -4]]), yaw: keys(t, [[0, 40], [0.72, 34], [0.92, 14, ease.io2], [1.20, 14], [1.46, -20, ease.io2], [6, -20]]), roll: keys(t, [[1.5, 0], [1.8, 5], [2.3, 3], [2.8, 0]]) }, legL: step(1, 0), legR: step(-1, 0), L: { hand: [0.300, 0.800, 0.20], pole: [0.8, -0.7, -0.5], f: [0.9, -0.2, 0.2] }, R: { hand: [0.105, 0.800, 0.30], pole: [-0.8, -0.9, -0.3], f: [0.9, -0.2, 0.2] }, shrug: 0.004 * Math.sin(t * 2.2) - 0.008 };
    const B = { hip: { x: -sway, y: -0.012 }, spine: { pitch: 8, yaw: -20 }, neck: { pitch: 8 }, head: { pitch: 12 + 5 * Math.sin(t * 0.9), yaw: -30 }, legL: step(1, 2.1), legR: step(-1, 2.1), L: { hand: [-0.08, 0.810, 0.30], pole: [0.9, -0.5, -0.4], f: [-1, -0.2, 0.2] }, R: { hand: [-0.30, 0.810, 0.20], pole: [-0.9, -0.5, -0.4], f: [-1, -0.2, 0.2] } };
    const zs = -5.44, Rf = new Rig(this.cam, F, { x: -0.66 + sx, z: zs + 0.02, yaw: 10 }, MAN), Rb = new Rig(this.cam, B, { x: 1.66 + sx * 0.9, z: zs - 0.06, yaw: -30 }, MAN), fa = { gx: keys(t, [[1.20, 0.2], [1.42, -0.50, ease.out], [1.92, -0.50], [2.02, 0.55, ease.out], [2.42, 0.55], [2.54, -0.45, ease.out], [6, -0.45]]), gy: keys(t, [[0.7, 0.1], [0.9, 0.9], [1.20, 0.9], [1.42, 0], [1.92, 0], [2.02, 0.8], [2.42, 0.8], [2.54, 0]]), lid: t > 1.26 && t < 1.34 ? 0 : keys(t, [[0, 0.72], [2.56, 0.78], [2.72, 1.30, ease.out], [6, 1.15]]), up: keys(t, [[1.4, 0], [1.6, 0.4], [2.5, 0.3], [2.72, 1.3, ease.out]]), worry: keys(t, [[2.56, 0.3], [2.72, 1]]), open: v ? v.open * 0.8 : keys(t, [[2.7, 0], [2.9, 0.16]]), wide: v?.wide, round: v?.round };
    const me = new Rig(this.cam, this.her(t), HERE), Fz = (R, q) => { const w = R.world(R.b['leg' + q].A); return [w[0], 0.01, w[2] + 0.04, 0.16]; };
    this.sheets = [{ ...sheet(3, (g) => { const u = S([0.80, 0.005, -6.05]); oval(g, u[0], u[1], 150, 26, 'rgba(24,8,20,.4)'); mattress(g, S); }), z: 6.0, sun: 3 }, { ...sheet(4, (g) => bearer(g, Rb, 'back', { lid: 0.7, gy: 0.4 })), z: 5.52, sun: 3 }, { ...sheet(1, (g) => { under(g, this.cam, [Fz(Rf, 'L'), Fz(Rf, 'R')], 'rgba(20,6,18,.42)'); const u = S([0.30 + sx, 0.01, zs]); oval(g, u[0], u[1], 330, 30, 'rgba(20,6,18,.34)'); stretcher(g, S, { x0: -0.40 + sx, x1: 1.44 + sx, z0: zs, z1: zs + 0.04 }); bearer(g, Rf, 'front', fa); }), z: 5.08, sun: 3 }, { ...sheet(0, (g) => { under(g, this.cam, [Fz(me, 'L'), Fz(me, 'R')], 'rgba(20,6,18,.42)'); inCoat(g, 1, me, { hat: 1, pal: PAL.dusk, shade: -1, up: 0.9, hands: { L: { hide: 1 }, R: { hide: 1 } } }); }), z: 2.2, sun: 3 }]; void st; void z0;
  }
}
// 8b · what she's looking at. The cover hanging open, a red wire and a black one, nothing on the end of them
export class Alarm extends Flat {
  same(t) { return twos(t).toFixed(3); }
  draw(g, t0) { const t = twos(t0), sw = 0.05 * Math.sin(t * 2.1) * Math.exp(-t * 0.35);
    g.fillStyle = '#2b2329'; g.fillRect(0, 0, 1080, 1920); shape(g, [[-40, -40, 1], [560, -40, 1], [420, 160], [470, 380], [250, 520], [210, 820], [60, 1010], [-40, 1060, 1]], '#4a3d42'); shape(g, [[-40, -40, 1], [300, -40, 1], [240, 150], [210, 330], [60, 420], [-40, 560, 1]], '#6b5a58'); shape(g, [[1120, 520, 1], [900, 640], [760, 900], [820, 1180], [640, 1420], [700, 1700], [560, 1960, 1], [1120, 1960, 1]], '#1c161c'); shape(g, [[1120, 900, 1], [980, 1020], [940, 1260], [820, 1480], [860, 1960, 1], [1120, 1960, 1]], '#120d13');
    // the clean ring where it kept the smoke off the ceiling, then the thing itself
    oval(g, 500, 800, 400, 340, '#55464a'); oval(g, 520, 836, 372, 314, '#17121a'); oval(g, 500, 800, 356, 300, '#b9aaa2'); oval(g, 500, 792, 356, 292, '#d3c5b9'); inside(g, Array.from({ length: 30 }, (_, i) => [500 + 356 * Math.cos(i / 30 * 6.2832), 792 + 292 * Math.sin(i / 30 * 6.2832)]), () => shape(g, [[560, 480, 1], [620, 700], [580, 900], [640, 1120, 1], [900, 1120, 1], [900, 480, 1]], '#a08f8c')); oval(g, 500, 800, 300, 244, '#6a5d62'); oval(g, 500, 808, 292, 234, '#3a3139');
    poly(g, [[350, 660], [560, 640], [580, 700], [366, 722]], '#2f5a4a'); poly(g, [[350, 660], [560, 640], [562, 648], [352, 668]], '#4a7f69'); for (const [x, y, w] of [[390, 684, 26], [440, 678, 18], [500, 672, 34]]) poly(g, [[x, y - 14], [x + w, y - 16], [x + w + 2, y + 6], [x + 2, y + 8]], '#1a151b'); oval(g, 640, 740, 44, 38, '#8c7f80'); oval(g, 644, 744, 30, 26, '#4c4249'); for (let i = 0; i < 5; i++) oval(g, 630 + (i % 3) * 14, 734 + Math.floor(i / 3) * 16, 4, 4, '#221b22');
    // where the battery goes
    poly(g, [[380, 780], [610, 760], [640, 920], [400, 948]], '#1c161d'); poly(g, [[380, 780], [610, 760], [612, 772], [383, 793]], '#0e0a10'); poly(g, [[392, 936], [636, 908], [640, 920], [400, 948]], '#5a4e55');
    const cl = [536 + 60 * sw * 6, 1230]; for (const [x0, c0, c1, k] of [[430, '#b8352a', '#7d1f1d', -16], [470, '#1d1820', '#0b080d', 14]]) { cut(g, [[x0, 800], [x0 + 20, 930], [x0 + 60 + k, 1040], [cl[0] + k * 0.8, cl[1] - 30]], 17, c1, { a: 1, b: 1 }); cut(g, [[x0 - 3, 800], [x0 + 16, 930], [x0 + 56 + k, 1040], [cl[0] + k * 0.8 - 4, cl[1] - 30]], 8, c0, { a: 1, b: 1 }); } at(g, cl, 0.12 + sw * 3, 1, () => { poly(g, [[-62, -34], [58, -40], [64, 22], [-58, 28]], '#241d25'); poly(g, [[-62, -34], [58, -40], [59, -26], [-61, -20]], '#463b44'); oval(g, -28, 8, 17, 15, '#b9aca4'); oval(g, -28, 8, 9, 8, '#241d25'); oval(g, 28, 4, 20, 18, '#a39790'); oval(g, 28, 4, 13, 11, '#4c4249'); });
    // the cover, on its hinge
    at(g, [800, 900], 0.34 + sw, 1, () => { oval(g, 26, 336, 190, 330, '#130e14'); oval(g, 0, 316, 196, 326, '#c9bab0'); oval(g, -14, 312, 176, 300, '#7a6c6f'); oval(g, -20, 308, 160, 280, '#5a4e56'); for (let i = 0; i < 12; i++) { const q = i / 12 * 6.2832; at(g, [-20 + 118 * Math.cos(q), 308 + 206 * Math.sin(q)], q + Math.PI / 2, 1, () => shape(g, [[-9, -34], [0, -40], [9, -34], [9, 34], [0, 40], [-9, 34]], '#241d25')); } poly(g, [[-34, -16], [30, -16], [26, 24], [-30, 24]], '#a5968f'); });
  }
}
// ------------------------------------------------------------------ 9 · the same corridor, three that morning
const CH = [0.33, 0.466, -4.76];
export class Night extends Shot {
  constructor(o = {}) { super('corridor-night', { steps: 1, rad: 2.2, bg: 2.6, expo: 1.0, tint: [1.0, 0.98, 1.06], sky: 1.2, ...o }); }
  build() {}
  same(t) { return twos(t).toFixed(3) + this.red(t).toFixed(2); }
  red(t) { return t >= 0.25 && t < 0.40 ? 1 : 0; }
  frame(t0) {
    const t = twos(t0), red = this.red(t0), up = 0.045 + 0.010 * Math.sin(t * 5.1) * (t % 1.1 > 0.5 ? 1 : 0.3), tw = 6 * Math.sin(t * 7.5) * keys(t, [[0, 0], [0.7, 0], [0.8, 1], [1.5, 1], [1.6, 0], [1.85, 0], [1.95, 1.2]]), jolt = t < 0.28 ? 0 : 0.9 * ring(t, 0.28, 3.2, 9);
    const p = { hip: { y: up - 0.012, x: 0.004 * tw, yaw: tw * 0.6 }, spine: { pitch: -9, roll: 2 + 0.6 * tw }, neck: { pitch: -10 }, head: { pitch: -25 + 6 * jolt, yaw: -5 + tw * 0.4, roll: 3 + 4 * jolt }, shrug: 0.042 + 0.012 * jolt, legL: { foot: [0.085, 0.100, 0.02], yaw: 12, pitch: 32 }, legR: { foot: [-0.085, 0.100, -0.02], yaw: -12, pitch: 32 }, L: { hand: [0.090 + 0.006 * tw, 2.010, 0.050], pole: [1, -0.15, 0.25], f: [-0.15, 1, 0.05] }, R: { hand: [-0.060 + 0.006 * tw, 2.010, 0.050], pole: [-1, -0.15, 0.25], f: [0.15, 1, 0.05] } }, R = new Rig(this.cam, p, { x: CH[0], y: CH[1] - 0.078, z: CH[2], yaw: -18, k: 1.055 });
    const A = spot(this.cam, [0.38, 2.548, -4.74]), k = this.cam.projectionMatrix.elements[5] * 960 / A[2];
    this.sheets = [...(red ? [{ ...sheet(1, (g) => { { shape(g, [[A[0] - 330, A[1] - 60], [A[0] - 200, A[1] - 118], [A[0] + 60, A[1] - 126], [A[0] + 250, A[1] - 70], [A[0] + 330, A[1] + 10], [A[0] + 200, A[1] + 66], [A[0] - 80, A[1] + 76], [A[0] - 280, A[1] + 20]], 'rgba(255,46,24,.26)'); oval(g, A[0], A[1] + 4, k * 0.10, k * 0.055, 'rgba(255,70,40,.55)'); } }), z: 0, sun: 3 }] : []), { ...sheet(0, (g) => { const u = spot(this.cam, [CH[0], CH[1] + 0.012, CH[2]]); oval(g, u[0], u[1], 50, 14, 'rgba(10,4,12,.5)'); inPyjamas(g, R, { shade: 1, grip: 0.75, back: 1, turn: 0.004 * tw, jolt }); if (red) { g.globalCompositeOperation = 'source-atop'; for (const [q, al] of [[0.62, 0.16], [0.98, 0.16], [1.42, 0.12]]) oval(g, A[0], A[1], k * q, k * q, `rgba(255,40,20,${al})`); g.globalCompositeOperation = 'source-over'; } }), z: 4.55, sun: 3 }, { ...sheet(2, (g) => { oval(g, A[0] + 5, A[1] + 3, 5.5, 4.5, red ? '#ff5a3a' : '#4a1512'); }), z: 0, sun: 3 }];
  }
}
// 9b · from up there
export class NightFace extends Flat {
  same(t) { return twos(t).toFixed(3); }
  draw(g, t0) {
    const t = twos(t0), off = 0.60, B = 1.75, P = 3.75, red = t >= B && t < B + 0.16 ? 1 : t >= B + 0.16 && t < B + 0.24 ? 0.4 : 0;            // off: the cover; B: it beeps in her face; P: the battery
    const jerk = keys(t, [[0, 0], [0.10, 0.26, ease.out], [0.22, 0.26], [0.34, 0.60, ease.out], [0.44, 0.60], [off, 0.98, ease.out]]), wince = keys(t, [[B, 0], [B + 0.07, 1, ease.out], [B + 0.34, 1], [B + 0.62, 0]]), rel = ramp(t, 4.95, 5.55, ease.io2), sm = keys(t, [[5.25, 0], [5.65, 0.34, ease.io2], [6.15, 1, ease.io2]]);
    const a = {
      cover: t < off ? 1 : keys(t, [[off, 0.96], [off + 0.10, 0.62, ease.in], [off + 0.24, 0, ease.out]]), turn: -jerk + (t > off ? 0.4 * ramp(t, off, off + 0.3) : 0),
      knit: (1.05 + 0.25 * wince) * (1 - rel) + 0.0, lid: wince > 0.5 ? 0 : t > 4.40 && t < 4.50 ? 0 : keys(t, [[0, 0.74], [B + 0.34, 0], [B + 0.50, 0.50, ease.out], [B + 0.9, 0.70], [P - 0.1, 0.66], [P + 0.1, 0.94, ease.out], [4.9, 0.98], [5.4, 0.60, ease.io2], [5.95, 0.52], [6.20, 0, ease.io2], [9, 0]]),
      squint: keys(t, [[0, 0.8], [P, 0.9], [P + 0.2, 0.3], [5.4, 0.1], [6.0, 0.7]]), gx: keys(t, [[0, 0], [P + 0.12, 0], [P + 0.42, 0], [P + 0.52, -0.75, ease.out], [4.40, -0.75], [4.52, 0.75, ease.out], [4.95, 0.75], [5.1, 0]]), gy: keys(t, [[0, -0.1], [P, -0.1], [P + 0.2, -0.15], [5.3, 0.1]]),
      press: keys(t, [[0, 0.8], [P, 1], [P + 0.15, 0.6], [4.95, 0.6], [5.2, 0]]), frown: keys(t, [[0, 0.9], [B, 1], [P, 1], [4.95, 0.7], [5.3, 0, ease.io2]]), flare: keys(t, [[0, 0.5], [0.95, 0.4], [1.2, 1.4, ease.out], [1.6, 0.4], [B + 0.5, 0.4], [B + 0.8, 1.5, ease.out], [3.0, 0.5], [P, 0.6], [5.2, 0]]), sneer: wince,
      open: keys(t, [[4.95, 0], [5.22, 0.20, ease.out], [5.60, 0.02], [9, 0]]), round: keys(t, [[4.95, 0], [5.2, 0.5], [5.6, 0]]), smile: sm, wide: sm * 0.5, up: keys(t, [[P + 0.1, 0], [P + 0.35, 0.35], [4.9, 0.35], [5.5, 0.85, ease.io2], [6.2, 0.6]]), worry: keys(t, [[4.95, 0], [5.5, 0.55], [6.2, 0.35]]),
      tilt: keys(t, [[0, 0.2], [off, 0.5], [1.0, -0.2], [B, -0.2], [B + 0.1, 0.9, ease.out], [B + 0.7, 0], [P, 0.1], [P + 0.5, -0.5], [4.4, -0.5], [4.6, 0.5], [5.0, 0.4], [6.1, -0.9, ease.io2]]) + (t > 0.9 && t < B ? 0.10 * Math.sin(t * 5) : 0), nod: keys(t, [[B, 0], [B + 0.08, 1.8, ease.out], [B + 0.6, 0], [5.0, 0], [5.5, 1.1, ease.io2]]), body: keys(t, [[0, 0.3], [P, 0.4], [4.9, 0.3], [5.5, -0.9, ease.io2]]), breath: t < P ? Math.sin(t * 2.6) : t < 4.95 ? 0.6 : Math.sin(t * 1.5), red,
      hr: keys(t, [[off, [820, 760, 0.12, 1.7]], [off + 0.24, [930, 640, 0.30, 1.5], ease.out], [B, [930, 640, 0.30, 1.5]], [B + 0.10, [940, 628, 0.34, 1.5]], [B + 0.6, [930, 640, 0.30, 1.5]], [5.0, [930, 640, 0.30, 1.5]], [5.7, [936, 716, 0.36, 1.46], ease.io2]]),
      hl: keys(t, [[off, [260, 760, -0.12, 1.7]], [off + 0.4, [150, 690, -0.35, 1.5], ease.out], [2.55, [150, 690, -0.35, 1.5]], [2.95, [420, 1190, 0.05, 2.0], ease.io2], [3.30, [470, 1300, 0.10, 2.35], ease.io2], [3.45, [476, 1286, 0.12, 2.38]], [3.58, [462, 1306, 0.06, 2.36]], [P - 0.03, [474, 1290, 0.12, 2.40]], [P + 0.16, [250, 1380, 0.22, 1.5], ease.out], [4.9, [246, 1384, 0.22, 1.5]], [5.8, [216, 1440, 0.26, 1.42], ease.io2]]), grab: t >= P - 0.02 ? 1 : 0,
    };
    above(g, a);
  }
}
// ------------------------------------------------------------------ 10 · evening again. She's by herself with it
export class After extends CorridorEve {
  frame(t0) {
    const t = twos(t0), S = (p) => spot(this.cam, p), late = this.o.late, go = late ? keys(t, [[2.02, 0], [2.20, 0.05], [3.4, 5.2, (x) => x * x * 0.4 + x * 0.6]]) : 0, bp = (x) => (late ? ring(t, x, 2.6, 8) : 0);
    // side on to the chair; then the paper's in her hand; then she's gone past us, up the stairs
    const r = this.path || (this.path = route([[-0.16, -4.62], [-0.34, -4.30], [-0.36, -3.2], [-0.20, -1.6], [0.02, 0.6]])), w = late && go > 0.02 ? walk((s) => r.at(s), go, { step: 0.72, wide: 0.075, lift: 0.09, leanF: 13, amt: ramp(t, 2.05, 2.25) }) : null;
    const rc = late ? 1 : keys(t, [[0.10, 0], [0.55, 1, ease.io2], [0.72, 1], [1.15, 0, ease.io2]]), got = late || t > 0.62, me = w ? { x: w.x, z: w.z, yaw: lerp(74, w.yaw * 57.3, ramp(t, 2.02, 2.32)) } : { x: -0.16, z: -4.62, yaw: 74 };
    const T = local([0.30, 0.52, -4.70], me), hold = [-0.02, 1.130, 0.270], beep1 = 0.50, beep2 = 1.50, pose = { hip: { y: -0.010 - (late ? 0 : 0.05 * rc) }, spine: { pitch: 4 + (late ? 0 : 34 * rc) }, neck: { pitch: 4 }, head: { pitch: late ? keys(t, [[0, 24], [beep1 + 0.02, 24], [beep1 + 0.22, -4, ease.out3], [beep2 + 0.02, -6], [beep2 + 0.24, -34, ease.out3], [1.98, -34], [2.2, 4]]) : keys(t, [[0, 20], [0.5, 26], [1.15, 24]]), yaw: late ? keys(t, [[beep2, 0], [beep2 + 0.24, 14], [2.0, 14], [2.2, 0]]) : 0 }, legL: { foot: [0.085, 0.075, 0.05], yaw: 6 }, legR: { foot: [-0.085, 0.075, -0.05], yaw: -6 }, R: { hand: late ? hold : lerp(hold, T, rc), pole: [-0.6, -1, -0.2] }, L: { hand: late ? [0.05, 1.120, 0.260] : lerp([0.05, 1.120, 0.260], [0.16, 0.90, 0.10], Math.max(rc, 1 - ramp(t, 0.85, 1.15))), pole: [0.6, -1, -0.2] } };
    if (w) { Object.assign(pose, { hip: w.hip, spine: w.spine, legL: w.legL, legR: w.legR }); const ar = w.arms(WOMAN, 1.5), u = ramp(t, 2.1, 2.35); pose.L = { hand: lerp(pose.L.hand, vadd(ar.L.hand, [0, 0.12, 0.05]), u) }; pose.R = { hand: lerp(pose.R.hand, vadd(ar.R.hand, [0, 0.12, 0.05]), u) }; }
    const R = new Rig(this.cam, pose, me), h = R.s(R.b.armR.W), kk = R.px(R.b.armR.W), Fz = (q) => { const v = R.world(R.b['leg' + q].A); return [v[0], 0.01, v[2] + 0.04, 0.15]; }, dust = late ? clamp((t - beep2 - 0.12) / 0.2) : 0;
    this.sheets = [{ ...sheet(3, (g) => { const u = S([0.80, 0.005, -6.05]); oval(g, u[0], u[1], 150, 26, 'rgba(24,8,20,.4)'); mattress(g, S); }), z: 6.0, sun: 3 }];
    if (got) { const n = S([NOTE.at[0], NOTE.at[1] + 0.012, NOTE.at[2]]); this.sheets.push({ ...sheet(4, (g) => poly(g, [[n[0] - 40, n[1] - 13], [n[0] + 34, n[1] - 16], [n[0] + 42, n[1] + 9], [n[0] - 34, n[1] + 13]], '#7a3416')), z: 0, sun: 3 }); }
    if (me.z < -0.85) this.sheets.push({ ...sheet(0, (g) => { under(g, this.cam, [Fz('L'), Fz('R')], 'rgba(20,6,18,.42)'); inCoat(g, 1, R, { hat: 1, pal: PAL.dusk, shade: 1, up: 0.9, hands: { L: { grip: 0.6 }, R: { grip: 0.6 } }, tail: w ? [-0.05 * w.fw, 0.05, -0.10 * ramp(t, 2.2, 2.6)] : null, sw: w ? [0.02 * w.fw, -0.05 * ramp(t, 2.2, 2.6)] : null }); if (got && !(w && go > 0.5)) at(g, [h[0] + kk * 0.05, h[1] - kk * 0.05], late ? -0.15 : -0.3, kk, () => { poly(g, [[-0.045, -0.075], [0.055, -0.085], [0.062, 0.045], [-0.038, 0.055]], '#c9bcae'); poly(g, [[-0.045, -0.075], [0.004, -0.080], [0.012, 0.050], [-0.038, 0.055]], '#9d9095'); }); }), z: -me.z - 0.3, sun: 3 });
    // somebody's dragging a chair up there: the lamp shakes, and what was on the ceiling comes down
    if (late && t0 > beep2 + 0.12) this.sheets.push({ ...sheet(2, (g) => { const u = Math.max(0, t0 - beep2 - 0.10); if (u > 0) for (let i = 0; i < 46; i++) { const f = (i * 0.618) % 1, z = -5.6 + 2.4 * ((i * 0.377) % 1), x = -0.5 + 1.4 * f, d = u - 0.9 * ((i * 0.7548) % 1), q = [x + 0.03 * Math.sin(d * 5 + i), 2.56 - 0.9 * d * d - 0.35 * d, z]; if (d < 0 || q[1] < 0.02) continue; const p = S(q), r = 1.6 + 2.6 * ((i * 0.29) % 1); oval(g, p[0], p[1], r, r * 0.8, i % 3 ? '#a59280' : '#5a4a48'); } void dust; void bp; }), z: 0, sun: 3 });
  }
  same(t) { return this.o.late ? t.toFixed(4) : super.same(t); }
}
// 10b · somebody else's handwriting
export class Note extends Flat {
  same(t) { return twos(t).toFixed(3); }
  draw(g, t0) { const t = twos(t0); note(g, { open: keys(t, [[0.06, 0.04], [0.40, 1.04, ease.io2], [0.50, 1]]), dx: 3 * wander(t, 1, 0.3), dy: 4 * Math.sin(t * 1.5) + keys(t, [[0, 40], [0.4, 0, ease.out]]), r: 0.008 * wander(t, 4, 0.25) }); }
}

// ------------------------------------------------------------------ the film: [mark, scene, options, how far into the scene it starts]
export const CUT = [['hook', Mirror1], ['tram1', TramDay], ['mirror2', Mirror2], ['corr1', CorridorDay], ['gag', CorridorDay, { close: 1 }, 1.0], ['corr1b', CorridorDay, {}, 3.5], ['door1', Sister], ['row', Doors], ['tram2', TramEve], ['man', Man], ['her', TramEve, { late: 1 }], ['corr2', CorridorEve], ['alarm', Alarm], ['night', Night], ['face', NightFace], ['back', After], ['note', Note], ['up', After, { late: 1 }]];
// what people say, small, where they are; and the beep. [text, x, y, size, line it goes with, or [from, to] in seconds from a mark]
export const SAY = [
  { html: 'Mom? You all right?', x: 60, y: 420, size: 58, vo: 'c01' }, { html: 'Are <b>you</b> all right?', x: 226, y: 344, size: 46, vo: 'c02', dim: 1 }, { html: 'Dad? Say something.', x: 500, y: 494, size: 56, vo: 'c03' },
  { html: 'Mom?<br>You all right?', x: 470, y: 1372, size: 62, vo: 'c04' }, { html: 'No.', x: 470, y: 1440, size: 62, vo: 'c05' }, { html: 'No reason.', x: 470, y: 1440, size: 62, vo: 'c06' },
  { html: 'She always picks up.', x: 92, y: 300, size: 62, vo: 'c07' }, { html: 'What? I&rsquo;m in the bath.', x: 92, y: 300, size: 58, vo: 'c08', dim: 1 }, { html: 'This your chair?', x: 392, y: 540, size: 62, vo: 'c10' },
  { html: 'beep', x: 760, y: 280, size: 84, at: 'night', dt: 0.25, dur: 0.62 }, { html: 'beep', x: 92, y: 300, size: 92, at: 'face', dt: 1.75, dur: 0.62 }, { html: 'beep', x: 440, y: 276, size: 76, at: 'up', dt: 0.50, dur: 0.6 }, { html: 'beep', x: 440, y: 276, size: 76, at: 'up', dt: 1.50, dur: 0.5 },
];
export { local, spread, Rig, inCoat, PAL };
void V3; void canvasTex; void shotCam; void Flat; void loadLight; void seen; void BA; void TR; void NOTE; void oval; void inside; void fam; void palette; void mixc; void head; void hand; void limbShape; void vsub; void vmul; void vmix; void vnorm; void hull; void MAN; void wander; void L2; void ramp;
