// Every shot of the film. Each is a pure function of its own time: where the eyes are, what they look at, what everybody does.
// The camera moves on every frame; people move on every second one, and hold.
import * as THREE from 'three';
import { M4 } from './world.js';
import { rnd } from './sets.js';
const { sin, cos, PI, min, max, abs, exp, atan2, floor, sqrt } = Math, F = PI;
export const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, eo = (a, b, x) => 1 - (1 - cl((x - a) / (b - a))) ** 3;
export const twos = (t) => floor(t * 15 + 1e-4) / 15;
const EASE = { s: (x) => x * x * (3 - 2 * x), o: (x) => 1 - (1 - x) ** 3, i: (x) => x * x * x, l: (x) => x, h: (x) => (x < 1 ? 0 : 1), b: (x) => { const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; } };
// keys: [time, value (a number or a list), how it gets there: s smooth, o quick then settling, i slow then quick, l even, h a cut, b past it and back]
export const K = (t, ...k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) { const [b, v, e = 's'] = k[i]; if (t < b) { const [a, u] = k[i - 1], x = EASE[e]((t - a) / (b - a)); return Array.isArray(v) ? v.map((q, j) => mix(u[j], q, x)) : mix(u, v, x); } } return k[k.length - 1][1]; };
// a frightened eye never quite holds still: a slow sway, a flutter
const N1 = (s) => (x) => { const h = (i) => { const q = sin(i * 127.1 + s * 311.7) * 43758.5453; return (q - floor(q)) * 2 - 1; }, i = floor(x), f = x - i, u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; }, nx = N1(1), ny = N1(2), nr = N1(3);
export function eyes(w, o) {
  const c = w.cam, k = o.shake ?? 1, t = o.t ?? 0; c.fov = o.fov ?? 70; c.near = o.near ?? 4; c.far = o.far ?? 900; c.updateProjectionMatrix(); c.position.set(o.at[0] + nx(t * 1.1) * 0.7 * k, o.at[1] + ny(t * 1.3) * 0.6 * k + (o.breath ?? 0) * 0.8, o.at[2] + nr(t * 0.8 + 3) * 0.4 * k);
  c.up.set(0, 1, 0); c.lookAt(o.to[0] + nx(t * 1.7 + 9) * 0.9 * k, o.to[1] + ny(t * 1.9 + 5) * 0.8 * k, o.to[2]); c.rotateZ((o.roll ?? 0) + nr(t * 0.9) * 0.008 * k); return c;
}
const jolt = (t, a, n = 3, f = 9) => (t < a ? 0 : exp(-(t - a) * n) * sin((t - a) * f * 6.28));                       // something hits: a knock that dies away
const lamp = (x, z) => ({ pos: [x, 238, z], at: [x, 0, z], fov: 140, near: 8, far: 330 });
const gasp = (t, per = 1.15) => { const u = (((t / per) % 1) + 1) % 1; return u < 0.3 ? ss(0, 0.3, u) : 1 - ss(0.3, 1, u); };           // in fast, out slow and hard
const toward = (x, z, tx, tz) => atan2(tx - x, tz - z);
const HER = [-0.75, 0.05, 0.65], HIS = [0.8, 0.05, -0.6];
const show = (w, ...k) => { for (const n of k) w.A[n].root.visible = true; };
const down = (a, o = {}) => a.arm('l', { to: [a.C.joint + 4, -a.C.arm.U - a.C.arm.L + 4, 5], pole: [1, -0.2, -0.6], pose: 'rest', back: [1, 0, 0.3] }).arm('r', { to: [-a.C.joint - 4, -a.C.arm.U - a.C.arm.L + 4, 5], pole: [-1, -0.2, -0.6], pose: 'rest', back: [-1, 0, 0.3] });
const plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);

// ---- what each of them is holding
function knitting(w, a, t, o = {}) {                                      // two needles, the sock hanging off them
  const k = o.go ?? 0, u = sin(t * 9) * k; a.arm('l', { to: [9.5, -15 + u * 0.7, 23], pole: [1, -0.6, -0.1], pose: 'hold', back: [0.9, 0.3, 0.5], dir: [-0.55, 0.5, 0.6], off: 0.6 }).arm('r', { to: [-9.5, -15 - u * 0.7, 23], pole: [-1, -0.6, -0.1], pose: 'hold', back: [-0.9, 0.3, 0.5], dir: [0.55, 0.5, 0.6], off: 0.6 });
  const { P } = w; P.n1.rotation.set(-0.12, 0, 0.5 + u * 0.09); P.n1.position.set(-1.0, 6.4 + u, 1.6); P.n2.rotation.set(-0.12, 0, -0.5 + u * 0.07); P.n2.position.set(1.0, 6.4 - u, 0.6); P.sock.position.set(0, 1.2, 1.2); w.hold(a, P.knit, M4(0, -11, 28));
}
function boxed(w, a, o = {}) { const y = o.y ?? -20, q = o.squeeze ?? 0; a.arm('l', { to: [19.2 - q * 0.2, y, 23.5 - q], pole: [1, -0.8, 0], pose: 'rest', back: [1, 0.25, 0.1], dir: [-0.06, 0.12, 1] }).arm('r', { to: [-19.2 + q * 0.2, y, 23.5 - q], pole: [-1, -0.8, 0], pose: 'rest', back: [-1, 0.25, 0.1], dir: [0.06, 0.12, 1] }); w.hold(a, w.P.box, M4(0, y - 3, 31 - q * 1.5, 0, 0.3, 0)); }
function phoning(w, a, o = {}) {                                          // her phone lights her from below
  a.arm('l', { to: [6, -15, 24], pole: [1, -0.8, 0], pose: 'hold', back: [0.5, -0.2, 1], dir: [-0.5, 0.8, 0.25] }); if (!o.one) a.arm('r', { to: [-13, -42, 6], pole: [-1, -0.2, -0.6], pose: 'hold' }); w.hold(a, w.P.phone, M4(1.5, -6.5, 27, 0.62, 0, 0));
  a.root.updateMatrixWorld(true); const g = new THREE.Vector3(1.5, -4, 25).applyMatrix4(a.body.matrixWorld); w.N.U.uGlow.value.set(g.x, g.y, g.z, o.glow ?? 26);
}
const cuffed = (a, o = {}) => a.arm('l', { to: [17, -44, 8], pole: [1, -0.2, -0.6], pose: 'hold' }).arm('r', { to: o.to ?? [3, -13, 21], pole: [-1, -0.8, 0], pose: 'hold', back: [-0.3, 0.1, 1], dir: [0.7, 0.68, 0.05] });
// him, folded over: one hand on the rail, one in his coat, his face where nobody can see it. br: the breath · dig: how hard the hand is working · up: 0 bowed, 1 looking at us
function bowed(w, t, o = {}) {
  const b = w.A.big, br = w.air(t), up = o.up ?? 0, d = o.dig ?? 1, j = sin(t * 13) * 0.9 * d + sin(t * 21 + 1) * 0.6 * d; b.root.visible = true;
  b.stand({ x: o.x ?? 4, z: o.z ?? 17, ry: o.ry ?? 0.06, lean: [mix(0.27, 0.08, up), 0, 0.03 + j * 0.004], breath: br * 3.2, head: [mix(-0.1, 0, up), mix(o.bow ?? 0.86, -0.22, up) + br * 0.07, mix(0.08, 0.02, up)] });
  b.face({ keep: 0, look: up > 0.5 ? (o.look ?? [0, 0.25]) : [0, 0.1], lid: up < 0.97 ? 0 : 1.12, worry: up, frown: 0, raise: mix(0, 0.55, up), open: (0.16 + 0.24 * twos(br)) * (up > 0 && up < 0.97 ? 0.5 : 1), stretch: 1, corner: -0.15, sweat: 1, teeth: 0 });
  if (!o.free) { reachIn(b, 1, j); b.arm('l', { to: [44, 96, 9], world: true, pole: [1, 0.4, -0.2], pose: 'grip', back: [0.1, 1, 0.1], dir: [0.1, -0.25, -1], off: 0.6 }); }
  if (up < 0.4) { b.parts.head.material.uniforms.uHi.value = 0.8; w.tone(b.parts.zip, ['#77858f', '#39434d', '#11161b']); w.tone(b.parts.head, ['#f1f4f5', '#b4bfc7', '#0b0f13']); w.tone(b.parts.hair, ['#8593a0', '#28313a', '#0b0f13']); for (const k of ['shirt', 'wings']) w.tone(b.parts[k], ['#5b6772', '#28313a', '#10151a']); w.tone(b.parts.strap, ['#39434d', '#1d242b', '#0a0d10']); w.tone(b.parts.card, ['#dfe5e9', '#59646f', '#1a2128']); }      // his own head is between the lamp and his chest
  return br;
}
// his right hand, on its way in (0) and in (1): under the other side of the coat, to the wrist
const reachIn = (b, k, j = 0) => b.arm('r', { to: mixv([-15, -4, 33], [2.4 + j * 0.7, -20 + j * 0.9, 20.5], k), pole: [-1, -0.5, 0.3], pose: 'rest', back: [-0.1, mix(0.6, 0.4, k), 1], dir: [1, mix(0.2, -0.12, k), mix(-0.24, -0.55, k)], off: 0.5 });

// the same three seconds, twice: the doors shut, the number, the arrow, the little speaker. Same frame both times
function doors(w, t, txt, arrow) {
  const { L } = w; w.hide(); w.L.lampOff(1); if (txt === 'G') w.L.far.forEach((q) => (q.visible = false)); const lit = t > 0.62; L.show(txt, lit ? arrow : arrow === 2 ? -2 : 0); L.open(0.62 * (1 - ss(-0.15, 0.5, t)) + 0.0);
  const r = t > 0.62 ? exp(-(t - 0.62) * 2.2) : 0; eyes(w, { at: [0, 150, 58], to: [0, 199, 190], fov: 60, t: t * 0.6, shake: 0.5 });
  return { a: lamp(0, 100), fill: HIS, rim: [-0.9, -0.2, 0.3], b: txt === 'G' ? { dir: [0.1, 0.5, 1], at: [0, 100, 200], size: 260, dist: 700 } : null, shiver: r, ding: txt === 'G' && t > 0.62 ? t - 0.62 : -1, text: t > 0.62 ? { lines: ['(A BELL RINGS)'], y: 1330, size: 78, o: 1 } : null, bg: txt === 'G' ? '#e9eef0' : '#0a0d10' };
}
// her two hands closed on his sleeve, close. k: how hard, q: the shake of it
function grip(w, W, E, o = {}) {
  const r = w.A.red, ax = new THREE.Vector3(...W).sub(new THREE.Vector3(...E)).normalize(), p = (k) => new THREE.Vector3(...W).addScaledVector(ax, k).toArray();
  r.root.visible = true; r.stand({ x: o.x ?? 2, z: o.z ?? 122, y: o.y ?? -2, ry: F, lean: [0.08, 0, 0] }).only('arms');
  r.grasp('r', { at: p(-7), axis: ax.toArray(), back: o.br ?? [0.45, 0.05, 0.9], r: 4.3, pose: 'wrap', from: [1, 0, 0.2], pole: [0.7, -0.35, 1] }).grasp('l', { at: p(-16), axis: ax.toArray(), back: o.bl ?? [-0.45, 0.05, 0.9], r: 4.7, pose: 'wrap', from: [-1, 0, 0.2], pole: [-0.7, -0.35, 1] });
}
const thing = (w, dark = 1) => { w.dark(w.P.puffer, dark); w.inHand(w.A.big, 'r', w.P.puffer, M4(-0.4, 7.9, -3.0, 0, PI, PI / 2)); };

export const S = {
  // ------------------------------------------------ 0.0 · his eyes
  first(w, t) {
    const { A, P, L } = w, a = twos(t), br = w.air(a); w.hide(); L.show('30', 1); L.open(0);
    eyes(w, { at: [0, 177 - t * 0.25, 40 + t * 1.15], to: [0, 160, 190], fov: 84, t, breath: w.air(t) * 1.6, shake: 1.1 });
    const { red, old, suit, cour, girl, big } = A; show(w, 'red', 'old', 'suit', 'cour', 'girl');
    const flick = K(a, [0, 0], [1.55, 0], [1.63, -0.5, 'h'], [2.1, -0.5], [2.17, 0, 'h']), blink = K(a, [0, 1], [2.9, 1], [2.97, 0.1, 'h'], [3.04, 1, 'h']);          // her eyes go to your hand, and come back
    red.stand({ x: 5, z: 110, ry: F + 0.02, breath: gasp(a, 1.7) * 0.6, head: [0, -0.1 + flick * -0.12, 0.03] }).face({ look: [0, 0.6 + flick * 1.5], lid: 1.16 * blink, raise: 0.35, worry: 0.8, corner: -0.24, open: 0, stretch: 0.15, teeth: 0 });
    const reach = K(a, [0, 0], [3.0, 0], [3.7, 1, 's']); red.arm('l', { to: [20, -47, 5], pole: [1, -0.2, -0.6], pose: 'rest', back: [1, 0, 0.3] }).arm('r', { to: mixv([-20, -47, 5], [-14, -30, 22], reach), pole: [-1, -0.2, -0.6], pose: 'rest', back: [-1, 0, 0.3] });
    old.stand({ x: 34, z: 124, ry: F + 0.36, head: [K(a, [0, 0], [1.3, 0], [1.6, -0.1]), -0.12, -0.05 - K(a, [0, 0], [1.3, 0], [1.6, 0.07])] }).face({ look: [0, 0.68], lid: K(a, [0, 1.08], [1.1, 1.08], [1.17, 0.1, 'h'], [1.24, 1.08, 'h']), raise: 0.25 }); knitting(w, old, a);
    const lean = K(a, [0, 0], [2.05, 0], [2.4, 1, 's']); suit.stand({ x: -36 + lean * 4 + ss(0, 2, t) * 1.5, z: 128 - lean * 2, ry: F - 0.34, lean: [lean * 0.045, 0, 0], head: [0.02, -0.02 + lean * 0.05, 0.03 + lean * 0.05] }).face({ look: [0.05, 0.42], lid: 1.0, frown: K(a, [0, 0.5], [2.2, 0.5], [2.4, 0.9, 'o']) }); cuffed(suit);
    cour.stand({ x: 28, z: 162, ry: F + 0.16, head: [0.04, -0.04, -0.03] }).face({ look: [0, 0.6], lid: 1.12, raise: 0.15 }); boxed(w, cour, { squeeze: K(a, [0, 0], [1.9, 0], [2.2, 1.5, 'o']) });
    girl.stand({ x: -13.5, z: 160, ry: F + 0.6, head: [0.02, 0.22 + 0.035 * max(0, sin(a * 7.5)), 0.02] }).face({ look: [0, -0.85], lid: 0.5 }); phoning(w, girl);
    // his own coat, his badge, his hand on its way in
    const inn = ss(-1.15, 1.6, a); big.only('coat', 'zip', 'arm_r'); w.tone(big.parts.coat, ['#5a6773', '#262f38', '#0b0f13']); big.stand({ x: 1, y: -15, z: 60, ry: 0, lean: [0, 0, 0], breath: br });
    big.arm('r', { to: [mix(-15, 0, inn), mix(6, -6, inn), mix(27, 20, inn)], pole: [-1, -0.6, 0.35], pose: 'rest', back: [-0.1, 0.92, 0.4], dir: [1, mix(-0.12, -0.35, inn), mix(0.05, -0.5, inn)], off: 0.5 });
    w.put(P.badge, 10, 144.6 + br * 0.7, 75.5, 0, 0, 0, 0.88); P.badge.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -0.5, -0.866), new THREE.Vector3(0, 0.866, -0.5))); P.badge.rotateZ(0.12 + 0.03 * sin(t * 1.9));
    return { a: lamp(-16, 50), fill: HIS, rim: [-0.9, -0.2, 0.3], text: { lines: ['ONE OF THESE FIVE', 'WILL KILL YOU.'], y: 628, size: 82, lead: 98, x: 536 } };
  },
  // ------------------------------------------------ 4.3 · a street. Two men shake hands, somebody rides past
  shake(w, t, m) {
    const { A } = w, st = w.street, a = twos(t), hit = m.streetBell; w.hide(); w.L.group.visible = false; st.G.visible = true; st.P.forEach((q) => (q.w.visible = false)); st.cups.forEach((c) => (c.visible = false)); st.thief.visible = st.caseB.visible = false; st.two.forEach((q) => (q.visible = false));
    const k = jolt(t, hit, 5, 7); eyes(w, { at: [6, 186 + k * 1.5, 190], to: [0, 139, 0], fov: 41, t, shake: 0.7, far: 6000 }); show(w, 'dan', 'port'); A.dan.parts.legs.visible = true;
    st.P.forEach((q, i) => { if (i % 3 !== 1 || i > 40) return; const g = q.w.userData, z = -620 - (i * 137) % 1100, x = ((i * 271) % 1500) - 750, d = i % 2 ? 1 : -1; q.w.visible = true; if (a < hit + 0.12) { q.w.position.set(x + d * a * 95, 0, z); q.w.rotation.set(0, d * PI / 2, 0); g.run(q.ph + a * 6.2, 0.36); } else { const e = a - hit - 0.12; q.w.position.set(x + d * (hit + 0.12) * 95 - d * 420 * max(0, e - 0.12), 0, z); q.w.rotation.set(0, -d * PI / 2 * ss(0, 0.16, e) + d * PI / 2 * (1 - ss(0, 0.16, e)), 0); g.run(q.ph + e * 17, min(1, 0.3 + e * 4)); } });     /* people crossing the square, and then they aren't */
    const { dan, port } = A; port.only('head', 'hair', 'coat', 'collar', 'zip', 'legs', 'arms'); port.parts.phones.visible = port.parts.pads.visible = false; const pump = a < hit ? sin(a * 15) * 2.4 * ss(0.1, 0.25, a) : 0, snatch = K(a, [hit + 0.2, 0], [hit + 0.42, 1, 'o']), back = K(a, [hit + 0.25, 0], [hit + 0.62, 1, 'o']);
    const meet = [0, 118 + pump, 2]; dan.stand({ x: -33 - back * 6, z: 0, ry: PI / 2 - 0.25, lean: [mix(0.06, -0.16, back), 0, 0], head: [K(a, [hit, 0], [hit + 0.1, 0.05]), 0.02, 0] }).face({ look: [0.3, 0], lid: a < hit ? 0.85 : 1.35, raise: a < hit ? 0.2 : 1, corner: a < hit ? 0.35 : -0.2, open: a < hit ? 0 : 0.5, teeth: 0 });
    port.stand({ x: 34 + back * 7, z: 2, ry: -PI / 2 + 0.25, lean: [mix(0.06, -0.14, back), 0, 0], head: [0, 0.0, 0] }).face({ look: [-0.3, 0.1], lid: a < hit ? 0.8 : 1.35, raise: a < hit ? 0.1 : 1, corner: a < hit ? 0.3 : -0.2, open: a < hit ? 0 : 0.45, teeth: 0 });
    dan.arm('r', { to: mixv([meet[0] - 8, meet[1], meet[2] + 3], [-38, 134, 24], snatch), world: true, pole: [-0.4, -1, 0.6], pose: snatch > 0.5 ? 'open' : 'hold', dir: [1, 0.05 + snatch, 0], back: [0, 0.1, 1], off: 0.5 }).arm('l', { to: [22, -44, 6] });
    port.arm('r', { to: mixv([meet[0] + 8, meet[1], meet[2] - 1], [42, 134, 16], snatch), world: true, pole: [0.4, -1, 0.3], pose: snatch > 0.5 ? 'open' : 'hold', dir: [-1, 0.05 + snatch, 0], back: [0, 0.1, -1], off: 0.5 }).arm('l', { to: [22, -44, 6] });
    // behind them, on his way to work
    const x = K(t, [0, 250], [hit + 0.1, 66, 'l'], [1.35, -82, 'l']); st.bike.visible = st.rider.visible = true; ride(st, x, -330, t, hit);
    return { a: { dir: [-0.72, 0.62, 0.5], at: [0, 60, -40], size: 330, dist: 900 }, fill: [0.7, 0.1, 0.7], rim: [0.8, 0.1, -0.6], bg: '#ddd6c7', shiver: t > hit ? exp(-(t - hit) * 2.4) : 0, soft: 3 };
  },
  scatter(w, t, m) {
    const st = w.street, a = twos(t), T0 = -0.12; w.hide(); w.L.group.visible = false; st.G.visible = true; st.rider.visible = true; st.bike.visible = true; const R = rnd(5);
    eyes(w, { at: [60 - t * 30, 1500 + t * 170, 1120 + t * 60], to: [0, 0, -40 - t * 10], fov: 52, t, shake: 0.4, near: 50, far: 7000 });
    st.P.forEach((q, i) => { q.w.visible = !(q.z < -330 && abs(q.x) < 760); const u = max(0, a - T0 - q.wait), g = q.w.userData, out = atan2(q.x, q.z + 60) + q.veer, d = q.sp * (u - 0.22 * (1 - exp(-u / 0.22))); q.w.position.set(q.x + sin(out) * d, 0, q.z + cos(out) * d); if (u <= 0) { q.w.rotation.y = q.dir; g.stand(); } else { const e = eo(0, 0.2, u); q.w.rotation.y = q.dir + e * (((out - q.dir + 3 * PI) % (2 * PI)) - PI); g.run(q.ph + u * 17, min(1, u / 0.14)); } });
    st.two.forEach((q, i) => { q.visible = true; const u = max(0, a - 0.02 - i * 0.06), s = i ? 1 : -1, d = 640 * (u - 0.2 * (1 - exp(-u / 0.2))); q.position.set(s * (58 + d), 0, i ? 14 + d * 0.25 : -8 - d * 0.3); q.rotation.y = s * PI / 2 + (i ? -0.25 : 0.29); q.userData.run(u * 17 + i, min(1, u / 0.12)); });
    { const u = max(0, a + 0.05), d = 560 * (u - 0.2 * (1 - exp(-u / 0.2))); st.rider.position.set(-96 - d * 0.98, 0, -190 - d * 0.1); st.rider.rotation.set(0, -PI / 2 - 0.1, 0); st.rider.userData.run(u * 17 + 2, min(1, u / 0.12)); }
    const fall = K(a, [0, 0.1], [0.3, 1, 'i'], [0.38, 0.93, 'o'], [0.46, 1, 'i']); st.bike.position.set(-78, 0, -150); st.bike.rotation.set(-fall * 1.45, 0.25, 0); st.bike.userData.W.forEach((q, i) => (q.rotation.z = -t * (i ? 11 : 7) * exp(-t * 0.35)));
    st.cups.forEach((c, i) => { c.visible = true; const an = i * 1.7 + 0.6; c.position.set(sin(an) * (210 + i * 90) + 70, 4, cos(an) * (170 + i * 70)); c.rotation.set(0.1, t * 3 * exp(-t) + i, 1.45); });
    // the case somebody dropped, and somebody who came the other way for it
    st.caseB.visible = st.thief.visible = true; const got = 1.42, at = [330, 0, 250]; { const h = st.thief, g = h.userData; if (a < got) { const u = max(0, a - 0.35), d = max(0, 470 - 440 * u); h.position.set(at[0] + 60 + d * 0.8, 0, at[2] + 26 + d * 0.55); h.rotation.y = atan2(-0.8, -0.55); g.run(u * 14, u > 0 && d > 0 ? 0.8 : 0); } else { const d = 600 * (a - got); h.position.set(at[0] + 60 + d * 0.86, 0, at[2] + 26 + d * 0.5); h.rotation.y = atan2(0.86, 0.5); g.run((a - got) * 17, 1); } st.caseB.position.set(...(a < got ? [at[0], 15, at[2]] : [h.position.x - 26, 70, h.position.z + 8])); st.caseB.rotation.set(0, a < got ? 0.4 : h.rotation.y + PI / 2, a < got ? 0 : 0.2); }
    const two = t > m.words2; return { a: { dir: [-0.78, 0.5, 0.34], at: [0, 0, 0], size: 1500, dist: 3000 }, fill: [0.7, 0.2, 0.7], rim: [0.8, 0.1, -0.6], bg: '#ddd6c7', shiver: 0.35 * exp(-t * 3), soft: 2.4,
      text: two ? { lines: ["IT DOESN'T", 'SAY WHO.'], y: 320, size: 128, lead: 152, col: '#12161a' } : { lines: ['A BELL RINGS', 'WHEN YOU MEET', 'YOUR KILLER.'], y: 296, size: 97, lead: 116, col: '#12161a' } };
  },
  // ------------------------------------------------ 7.9 · the last bell, very gently
  yard(w, t) {
    const y = w.yard, a = twos(t), { port } = w.A; w.hide(); w.L.group.visible = false; y.G.visible = true; const dn = K(a, [0, 1], [1.35, 0.07, 's'], [1.62, 0, 'l']), done = a > 1.66;
    eyes(w, { at: [mix(-54, -40, t / 2.1), 176, 330 - t * 9], to: [8, 184 - t * 3, -90], fov: 48, t, shake: 0.6, far: 5000 });
    show(w, 'port'); port.parts.legs.visible = false; const P0 = [22, 146, -76]; port.stand({ x: 44, y: 98, z: -122, ry: -0.5, lean: [mix(0.42, 0.62, 1 - dn) - (done ? 0.14 : 0), 0, 0.05], head: [0.55, -0.2 + (done ? 0.2 : 0), 0.18] }).face({ lid: done ? 1.0 : 0.05, frown: done ? 0 : 0.7, raise: done ? 0.5 : 0, corner: done ? 0.05 : -0.1, open: done ? 0.36 : 0, stretch: done ? 0 : 1, teeth: 0, look: [-0.4, -0.6] });
    const by = P0[1] + dn * 30 + (dn > 0 && dn < 1 ? sin(a * 21) * 0.5 : 0); y.last.position.set(P0[0], by, P0[2]); y.last.rotation.set(0.06, 0.4, -0.05); const let_ = done ? K(a, [1.66, 0], [1.85, 1, 'o']) : 0;
    port.arm('l', { to: [P0[0] + 34 + let_ * 7, by + 20, P0[2] + 7 + let_ * 5], world: true, pole: [1, -0.4, 0.3], pose: 'open', dir: [-0.35, -0.75, 0.3], back: [0.9, 0.1, 0.4], off: 0 }).arm('r', { to: [P0[0] - 34 - let_ * 7, by + 20, P0[2] + 7 + let_ * 5], world: true, pole: [-1, 0.2, 0.3], pose: 'open', dir: [0.35, -0.75, 0.3], back: [-0.9, 0.1, 0.4], off: 0 });
    return { a: { dir: [-0.55, 0.9, 0.55], at: [0, 90, -60], size: 520, dist: 1500 }, fill: [0.75, 0.1, 0.65], rim: [0.8, 0.1, -0.6], bg: '#a8b3bb', soft: 3, text: t > 0.25 ? { lines: ['WE TOOK DOWN ALL', 'THE OTHER BELLS.'], y: 280, size: 80, lead: 96, col: '#12161a' } : null };
  },
  // ------------------------------------------------ 10.0 · a first date
  date(w, t, m) {
    const R = w.rest, a = twos(t), { eve, dan } = w.A, hit = m.spoon, j = a > hit ? exp(-(a - hit) * 3.2) : 0; w.hide(); w.L.group.visible = false; R.G.visible = true;
    eyes(w, { at: [4, 236 - t * 2, 306 - t * 7], to: [0, 112, -46], fov: 47, t, shake: 0.5, far: 5000 }); show(w, 'eve', 'dan'); const jump = a > hit ? K(a, [hit, 0], [hit + 0.07, 1, 'o'], [hit + 0.4, 0.35]) : 0;
    dan.stand({ x: -58 - jump * 4, y: -43 + jump * 5, z: 0, ry: PI / 2 - 0.42, lean: [0.12 - jump * 0.14, 0, 0], head: [0.12, 0.02 - jump * 0.1, a > hit ? 0.02 : 0.3] }).face({ look: a > hit ? [0.2, 0.1] : [a < 0.9 ? 0.75 : 0.2, 0.15], lid: a > hit ? 1.4 : 0.95, raise: a > hit ? 1 : 0.35, open: a > hit ? 0.35 : 0, teeth: 0, corner: -0.05 });
    eve.stand({ x: 58 + jump * 4, y: -36 + jump * 5, z: 0, ry: -PI / 2 + 0.42, lean: [0.12 - jump * 0.14, 0, 0], head: [-0.12, 0.02 - jump * 0.1, a > hit ? -0.02 : -0.3] }).face({ look: a > hit ? [-0.2, 0.1] : [a < 1.2 ? -0.75 : -0.2, 0.15], lid: a > hit ? 1.4 : 1.0, raise: a > hit ? 1 : 0.35, open: a > hit ? 0.35 : 0, teeth: 0 });
    dan.arm('l', { to: [-26, 77 + jump * 12, 12], world: true, pole: [-0.3, -0.6, 1], pose: 'rest', dir: [1, 0, -0.2], back: [0, 1, 0.1] }).arm('r', { to: [-30, 77 + jump * 16, 27], world: true, pole: [-0.4, -0.6, 1], pose: 'rest', dir: [1, 0, -0.5], back: [0, 1, 0.1] });
    eve.arm('r', { to: [26, 77 + jump * 12, 12], world: true, pole: [0.3, -0.6, 1], pose: 'rest', dir: [-1, 0, -0.2], back: [0, 1, 0.1] }).arm('l', { to: [30, 77 + jump * 16, 27], world: true, pole: [0.4, -0.6, 1], pose: 'rest', dir: [-1, 0, -0.5], back: [0, 1, 0.1] });
    R.X.forEach((q, i) => { const g = q.userData; g.body.position.y = 92 + jump * 6; g.head.position.x = a > hit ? 0 : 0; g.body.rotation.z = (a > hit ? 0.02 : 0.13) * (i % 2 ? 1 : -1); g.R.forEach(([A], k) => { if (q !== R.waiter) A.rotation.z = (k ? 1 : -1) * (0.12 + jump * 0.5); }); });
    R.main.userData.c.userData.f.scale.set(1, 1 + 0.08 * sin(a * 23) + j * 0.4, 1); { const u = t - hit + 0.62, fy = max(1, 190 - 490 * u * u), b = a > hit ? abs(sin((a - hit) * 13)) * exp(-(a - hit) * 5) * 14 : 0; R.spoon.visible = u > 0; R.spoon.position.set(27, fy + b, -128); R.spoon.scale.setScalar(2.1); R.spoon.rotation.set(u * 6, a > hit ? (a - hit) * 9 * exp(-(a - hit) * 3) : 0, 0.3); }
    return { a: { pos: [-60, 400, 150], at: [0, 60, -110], fov: 74, near: 20, far: 1500 }, fill: [0.8, 0.1, 0.6], rim: [0, 0.2, -1], bg: '#17231f', soft: 3, text: { lines: ['FIRST DATES.'], y: 292, size: 118, col: '#f7efdf' } };
  },
  // ------------------------------------------------ 12.3 · getting in, last
  foot(w, t, m) {                                                          // the doors are nearly shut; a hand goes in between them
    const { A, L, P } = w, a = twos(t), kick = m.kick; w.hide(); L.show('30', 0); L.lampOff(0); const o = t < kick ? mix(0.8, 0.085, ss(-0.4, kick, t)) : t < kick + 0.2 ? 0.085 - 0.015 * jolt(t, kick, 9, 7) : mix(0.085, 1, ss(kick + 0.2, 1.42, t)); L.open(o);
    eyes(w, { at: [2, 153, K(t, [0, 336], [0.6, 262, 'o'], [1.0, 258], [1.65, 226, 's'])], to: [0, K(t, [0, 146], [0.55, 150], [1.0, 150], [1.4, 146]), 190], fov: 56, t, shake: 1.1, roll: jolt(t, kick, 7, 6) * 0.01, far: 1500 });
    const { old, suit, cour, girl, red } = A; show(w, 'old', 'suit', 'cour', 'girl', 'big'); const see = a > 1.0; old.stand({ x: -35, z: 142, ry: 0.12, head: [0.1, -0.05, 0] }).face({ look: see ? [0.2, 0.3] : [0, -0.5], lid: 0.95 }); knitting(w, old, a, { go: 1 }); suit.stand({ x: 40, z: 122, ry: -0.15, head: [-0.1, 0, 0] }).face({ look: see ? [-0.2, 0] : [0, 0.6], frown: 0.3, lid: 0.95 }); cuffed(suit);
    cour.stand({ x: 66, z: 160, ry: -0.35 }).face({ look: see ? [-0.4, 0] : [0.3, 0.2] }); boxed(w, cour); girl.stand({ x: -62, z: 168, ry: 0.75, head: [0, 0.4, 0] }).face({ look: [0, -0.8], lid: 0.55 }); phoning(w, girl, { glow: 20 });
    bowed(w, a, { x: 4, z: 30, ry: 0, dig: 0, free: 1, per: 1.6, up: 0.12 }); down(A.big);
    // our own right hand: flat, thumb up, straight into the gap; it's gone again as the doors give way
    const hx = K(a, [0.36, 9], [kick, 1.2, 'o'], [1.02, 1.2], [1.24, 12, 'i']), hy = K(a, [0.36, 100], [kick, 124, 'o'], [1.02, 124], [1.24, 92, 'i']), hz = K(a, [0.36, 232], [kick, 206, 'o'], [1.02, 206], [1.24, 232, 'i']); red.only('arms'); for (const k of ['up', 'lo', 'hand']) red.arms.l[k].visible = false; red.arms.r.up.visible = red.arms.r.lo.visible = false; red.root.visible = a > 0.36 && a < 1.24;
    red.stand({ x: 0, z: 262, ry: F }); red.arm('r', { to: [hx, hy, hz], world: true, pole: [1, -1, 0], pose: 'open', dir: [-0.08, 1, -0.32], back: [0.12, 0.3, 1], off: 0.4 }); if (red.root.visible) red.arms.r.hand.traverse((q) => { if (q.isMesh) w.tone(q, ['#eef1f3', '#dfe5e9', '#77858f']); });
    return { a: lamp(0, 128), fill: [-0.4, 0.3, 0.9], rim: [0.6, 0.2, 0.7], bg: '#0c1014', text: t > 0.35 ? { lines: ['NOBODY GETS IN', 'WITH STRANGERS.'], y: 292, size: 88, lead: 106 } : null };
  },
  press(w, t, m) {
    const { L, A } = w, a = twos(t), hit = m.press; w.hide(); L.show('30', 0); L.open(1); L.lampOff(1); L.press(t > hit ? 1 : 0); const r = A.red; r.root.visible = true; r.only('arms'); for (const k of ['up', 'lo', 'hand']) r.arms.l[k].visible = false; r.arms.r.up.visible = r.arms.r.lo.visible = false;
    eyes(w, { at: [-68, 146, 118], to: [K(t, [0, -58], [0.25, -86, 'o']), 126, 190], fov: 50, t, shake: 0.9 }); const z = K(a, [0, -26], [0.3, -9, 'o'], [hit - 0.08, -7], [hit, 0, 'i'], [hit + 0.14, 0], [hit + 0.4, -10, 's'], [hit + 0.7, -46, 'i']);
    r.stand({ x: -84, z: 118, y: -10, ry: 0 }); r.arm('r', { to: [-94.5, 106.5, 174 + z], world: true, pole: [-1, -1, 0], pose: 'point', dir: [0.24, 0.42, 1], back: [-0.35, 0.9, -0.3], off: 0.4 });
    return { a: lamp(-40, 96), fill: [0.6, 0.3, -0.75], rim: [-0.9, -0.2, 0.3], bg: '#0c1014' };
  },
  // ------------------------------------------------ 15.1 · everybody else takes the stairs. A step back, into somebody
  back(w, t, m) {
    const { A, L } = w, a = twos(t), hit = m.bump; w.hide(); L.hall.visible = true; L.far[2].visible = false; L.show('30', 0); L.open(mix(1, 0.62, ss(1.6, 2.7, t))); const kn = jolt(t, hit, 6, 5), tn = ss(hit + 0.06, hit + 0.34, t);
    eyes(w, { at: [3 + kn * 1.6, 153 + kn * 0.8, K(t, [0, 150], [0.7, 147], [hit, 94, 's'], [hit + 0.2, 99, 'o'])], to: turnTo(t, hit + 0.06, hit + 0.34, [3, 153, 94], [K(t, [0, 9], [0.7, 2], [hit, -3]), K(t, [0, 158], [hit, 156]), 480], [-5, 127, 40]), fov: 58, t, shake: 1.1, roll: kn * 0.02, far: 1500 });
    if (tn < 0.6) { show(w, 'old', 'girl', 'dan', 'port'); const { dan, port, old, girl } = A, step = a * 2.1, sk = K(a, [0.42, 0], [0.56, 1, 's'], [0.76, -1, 's'], [0.96, 0.8, 's'], [1.14, -0.5, 's'], [1.3, 0, 's']);
      dan.parts.legs.visible = true; dan.stand({ x: 64, y: -8 - (floor(step) + ss(0.35, 1, step - floor(step))) * 13, z: 500, ry: 0.05, lean: [0.05, 0, 0.03 * sin(step * PI)], head: [0, 0.25, 0] }).face({}); dan.arm('l', { to: [20, -44, 9] }).arm('r', { to: [-26, -22, 14], pole: [-1, -0.6, -0.3], pose: 'hold' });
      port.only('head', 'hair', 'coat', 'collar', 'zip', 'legs', 'arms'); port.stand({ x: -26, z: 464, ry: 1.75, head: [K(a, [0, 0.5], [0.12, 0.5], [0.34, 1.18, 's']) + sk * 0.2, 0.02, 0] }).face({ look: [K(a, [0, 0.8], [0.2, 0.8], [0.34, 0.1]), 0], lid: 1.0, raise: 0.55, worry: 0.5, corner: -0.2 }); down(port);
      old.stand({ x: 33, z: 164, ry: 0.0 }).face({}); knitting(w, old, a, { go: 1 }); girl.stand({ x: -23, z: 166, ry: 0.1, head: [0, 0.3 + 0.03 * max(0, sin(a * 7.5)), 0.03] }).face({}); phoning(w, girl, { glow: 14 });
      for (const q of [dan.parts.coat, dan.parts.lapel, dan.parts.legs, dan.arms.l.up, dan.arms.l.lo, dan.arms.r.up, dan.arms.r.lo]) w.tone(q, ['#7d8a96', '#4d5964', '#1b232b']); for (const q of [port.parts.coat, port.parts.collar, port.parts.legs, port.arms.l.up, port.arms.l.lo, port.arms.r.up, port.arms.r.lo]) w.tone(q, ['#b3bec7', '#77858f', '#2a343d']); }
    const br = bowed(w, a, { x: -6, z: 22, ry: 0.1, dig: 0, free: 1, per: 1.4, up: 0.1 }), up = K(a, [hit + 0.02, 0], [hit + 0.26, 1, 'o'], [hit + 0.5, 0.94]); A.big.arm('r', { to: mixv([-34, 92, 40], [-7, 124 + br * 0.6, 60], up), world: true, pole: [-1, -0.6, 0.1], pose: 'open', dir: mixv([0, -1, 0.3], [0.06, 1, -0.06], up), back: [0.1, 0.05, -1] }).arm('l', { to: [30, -54, 6] });
    return { a: lamp(-14, tn > 0.5 ? 124 : 112), fill: tn > 0.5 ? HER : HIS, rim: [-0.9, -0.2, 0.3], bg: '#0c1014', text: t > hit + 0.27 ? { lines: ['“SORRY.”'], y: 1330, size: 110 } : t > 0.3 && t < hit - 0.1 ? { lines: ['BUT I WAS LATE.'], y: 1330, size: 88 } : null };
  },
  number(w, t) { return doors(w, t, '30', 1); },
  // ------------------------------------------------ 20.2 · we turn round, and he's right there. The first picture, from the other side
  turn(w, t, m) {
    const { A, L } = w, a = twos(t), since = m.sinceBell + a; w.hide(); L.show('30', 1); L.open(0); const q = eo(0, 0.3, t), an = mix(PI, 0, q); eyes(w, { at: [4, 153, 113], to: [4 + sin(an + 0.0001) * 90, mix(170, 151, q), 113 - cos(an) * 90], fov: 62, t, shake: 1.2 });
    const inn = ss(-1.15, 0.85, since - 0.9), jj = inn > 0.98 ? sin(a * 13) * 0.6 : 0; bowed(w, a, { x: 2, z: 24, ry: 0.04, dig: 0, free: 1, per: 1.2 }); const b = A.big; reachIn(b, inn, jj); b.arm('l', { to: [27, -54, 6], pole: [1, -0.2, -0.6], pose: 'rest', back: [1, 0, 0.3] });
    return { a: lamp(-34, 88), fill: [-0.9, -0.3, 0.42], blur: t < 0.24 ? 1 : 0 };
  },
  // ------------------------------------------------ 21.3 · one look at each
  old(w, t) {
    const { A, L } = w, a = twos(t); w.hide(); L.show('27', 1); L.open(0); const q = eo(-0.05, 0.2, t); eyes(w, { at: [2, 152, 100], to: [mix(-40, 46, q), K(t, [0, 140], [0.9, 137], [1.5, 131, 's']), mix(40, 116, q)], fov: 52, t, shake: 1 }); show(w, 'old');
    A.old.stand({ x: 52, z: 122, ry: toward(52, 122, 2, 100) + 0.12, breath: gasp(a, 2) * 0.5, head: [K(a, [0, -0.1], [1.05, -0.1], [1.25, 0.35, 's']), 0.06, 0.03] }).face({ look: K(a, [0, [-0.05, 0.4]], [0.95, [-0.05, 0.4]], [1.02, [0.9, 0.25], 'h'], [1.7, [0.9, 0.25]], [1.77, [0, 0.4], 'h']), lid: K(a, [0, 1], [0.6, 1], [0.67, 0.1, 'h'], [0.74, 1, 'h']), raise: 0.15, frown: 0.2 }); knitting(w, A.old, a, { go: K(a, [0, 0.0], [1, 0]) });
    return { a: lamp(-6, 92), fill: [-0.4, 0.05, -0.9] };
  },
  suit(w, t) {
    const { A, L } = w, a = twos(t); w.hide(); L.show('26', 1); L.open(0); const q = eo(-0.05, 0.18, t); eyes(w, { at: [4, 153, 100], to: [mix(46, -44, q), K(t, [0, 152], [0.55, 150], [0.95, 141, 's']), mix(112, 128, q)], fov: 48, t, shake: 1 }); show(w, 'suit'); const tug = K(a, [0.75, 0], [1.0, 1, 'o']);
    A.suit.stand({ x: -50, z: 138, ry: toward(-50, 138, 4, 100), head: [0.05, K(a, [0, -0.02], [0.8, -0.02], [1.0, 0.1]), 0.02] }).face({ look: K(a, [0, [0.1, 0.05]], [0.62, [0.1, 0.05]], [0.7, [0, -0.7], 'h'], [1.15, [0, -0.7]], [1.22, [0.1, 0.1], 'h']), frown: 0.55, lid: 0.95 });
    A.suit.arm('r', { to: [5, -9, 25], pole: [-1, -0.9, 0.2], pose: 'hold', back: [-0.2, 0.25, 1], dir: [0.55, 0.85, 0.1] }).arm('l', { to: mixv([15, -40, 14], [11, -20, 27], tug), pole: [1, -0.7, 0], pose: 'grip', back: [0.6, -0.2, 1], dir: [-0.9, 0.6, 0.1] });
    return { a: lamp(8, 96), fill: [0.5, 0.05, -0.85] };
  },
  cour(w, t) {
    const { A, L } = w, a = twos(t); w.hide(); L.show('25', 1); L.open(0); const q = eo(-0.05, 0.18, t); eyes(w, { at: [2, 153, 100], to: [mix(-50, 30, q), K(t, [0, 152], [0.8, 146]), mix(130, 160, q)], fov: 50, t, shake: 1 }); show(w, 'cour'); const sq = K(a, [0.5, 0], [0.75, 3, 'o']);
    A.cour.stand({ x: 34, z: 162, ry: toward(34, 162, 2, 100), lean: [-sq * 0.01, 0, 0], head: [K(a, [0, 0], [0.55, 0], [0.7, -0.3, 'o']), 0.02, 0] }).face({ look: K(a, [0, [0, 0.05]], [0.5, [0, 0.05]], [0.57, [-0.8, 0], 'h'], [1.2, [-0.8, 0]], [1.27, [0.1, 0], 'h']), lid: 1.12, raise: 0.2 }); boxed(w, A.cour, { y: -15, squeeze: sq });
    return { a: lamp(-14, 104), fill: [-0.4, 0.05, -0.9] };
  },
  girl(w, t) {
    const { A, L } = w, a = twos(t); w.hide(); L.show('24', 1); L.open(0); const q = eo(-0.05, 0.2, t); eyes(w, { at: [2, 153, 100], to: [mix(-8, -46, q), 146 - t * 1.5, mix(160, 168, q)], fov: 46, t, shake: 1 }); show(w, 'girl'); const nod = max(0, sin(a * 8.4)) * 0.07;
    A.girl.stand({ x: -50, z: 166, ry: toward(-50, 166, 2, 100) + 0.55, head: [-0.05, 0.4 + nod, 0.02] }).face({ look: [K(a, [0, 0.1], [1.0, 0.1], [1.07, -0.2, 'h']), -0.85], lid: K(a, [0, 0.55], [0.8, 0.55], [0.87, 0.05, 'h'], [0.94, 0.55, 'h']), corner: 0.05 }); phoning(w, A.girl, { glow: 34 });
    return { a: lamp(-6, 62), fill: [0.6, 0.05, -0.8] };
  },
  him(w, t) {
    const { L } = w, a = twos(t); w.hide(); L.show('24', 1); L.open(0); const q = eo(-0.05, 0.22, t); eyes(w, { at: [8, 153, 132], to: [mix(-46, 4, q), K(t, [0, 132], [0.8, 134], [1.6, 152, 's']), mix(120, 50, q)], fov: 56, t, shake: 1.1 });
    bowed(w, a, { x: 4, z: 17, ry: 0.06, dig: 1, per: 0.95 }); return { a: lamp(-32, 82), fill: [-0.9, -0.3, 0.42] };
  },
  // ------------------------------------------------ 30.9 · the suit starts it
  out1(w, t, m) {
    const { A, L } = w, a = twos(t), v = m.voice('s01', a); w.hide(); L.show('24', 1); L.open(0); const q = eo(-0.05, 0.2, t); eyes(w, { at: [6, 148, 100 + ss(0.2, 1.6, t) * 7], to: [mix(40, -12, q), mix(140, 164, q), 158], fov: 60, t, shake: 1.2 }); show(w, 'suit', 'cour');
    A.suit.stand({ x: -13, z: 158, ry: toward(-13, 158, 6, 60), lean: [0.05, 0, 0], head: [0, 0.03, 0.02] }).face({ look: [0.05, 0.1], frown: 0.85, lid: 1.05, open: v.o * 0.8, corner: -0.2 }); const pt = K(a, [0.05, 0], [0.3, 1, 'b']); A.suit.arm('r', { to: mixv([-14, -36, 14], [-12, -13, 40], pt), pole: [-1, -0.6, 0], pose: 'point', dir: [0.18, 0.12, 1], back: [-0.5, 0.9, 0], off: 0.5 }).arm('l', { to: [18, -44, 8], pose: 'hold' });
    A.cour.stand({ x: 38, z: 172, ry: toward(38, 172, 6, 60), head: [0, 0, 0] }).face({ look: [0, 0.1], lid: 1.2, raise: 0.3 }); boxed(w, A.cour);
    return { a: lamp(10, 74), fill: [0.7, 0.05, -0.7], rim: [-0.9, -0.2, 0.3], text: t > m.s01 - 0.05 ? { lines: ['“TAKE YOUR', 'HAND OUT.”'], y: 1312, size: 98, lead: 116 } : null };
  },
  palm(w, t, m) {
    const { A, L, P } = w, a = twos(t), g = m.grab; w.hide(); L.show('22', 1); L.open(0); const q = eo(-0.05, 0.2, t), kn = jolt(t, g, 6, 6); eyes(w, { at: [6, 157, 142], to: [mix(-30, 5, q) + kn, K(t, [0, 134], [0.8, 139], [g, 139], [g + 0.5, 135]), 50], fov: 60, t, shake: 1.2, roll: kn * 0.012 });
    bowed(w, a, { x: -2, z: 16, ry: 0.05, dig: 1, per: 0.85, free: 1, bow: K(a, [0.55, 0.86], [0.85, 0.7], [1.6, 0.7], [1.86, 0.92, 'o']) }); const b = A.big, j = sin(a * 13) * 0.8, out = K(a, [0.3, 0], [0.62, 1, 'o']), dn = K(a, [g, 0], [g + 0.35, 1, 'o']); reachIn(b, 1, j); for (const k of ['up', 'lo']) w.tone(b.arms.l[k], ['#aab5be', '#66737e', '#39444e']);
    const pat = (h) => (a > h && a < h + 0.3 ? sin((a - h) / 0.3 * PI) : 0), pp = pat(0.86) + pat(1.24), hw = mixv(mixv([42, 96, 14], [25, 140 - pp * 1.5, 60 + pp * 7], out), [19, 126 + sin(a * 15) * 0.7, 62 + sin(a * 11) * 1.2], dn);     /* wait, wait */ b.arm('l', { to: hw, world: true, pole: [0.55, -1, 0.15], pose: 'open', back: [0.08, -0.05, -1], dir: mixv([0.1, 0, -1], [-0.16, 1, -0.05], out), off: 0.8 });
    show(w, 'cour', 'suit'); A.cour.stand({ x: mix(84, 58, ss(g - 0.4, g, a)), z: 92, ry: toward(58, 92, 16, 62), lean: [0.12, 0, 0], head: [0, 0.05, 0] }).face({ frown: 0.7, lid: 1.2, open: a > g - 0.2 ? 0.3 : 0, look: [0, 0] });
    if (a < g - 0.24) boxed(w, A.cour); else { const W = new THREE.Vector3(...hw), E = b.elbow('l'), ax = W.clone().sub(E).normalize(), p = (k) => W.clone().addScaledVector(ax, k).toArray(); if (a >= g - 0.02) A.cour.grasp('r', { at: p(-5), axis: ax.toArray(), back: [0.55, 0.2, 0.8], r: 5.0, pose: 'wrap', pole: [0.6, -1, 0.3] }).grasp('l', { at: p(-15), axis: ax.toArray(), back: [0.8, 0.1, 0.55], r: 5.6, pose: 'wrap', pole: [0.6, -1, 0.3] }); else A.cour.arm('r', { to: [34, 128, 88], world: true, pose: 'claw', dir: [-0.8, 0.4, -0.3], back: [0, 0.6, 0.8] }).arm('l', { to: [42, 118, 84], world: true, pose: 'claw', dir: [-0.8, 0.4, -0.3], back: [0, 0.6, 0.8] });
      const u = a - g + 0.24; w.put(P.box, 46 + u * 8, max(9, 118 - 490 * u * u), 116, u * 0.9, 0.3, max(0, min(0.5, u * 1.6))); }
    A.suit.stand({ x: -52, z: 90, ry: toward(-52, 90, 4, 40), head: [0, 0, 0] }).face({ frown: 0.8, look: [0, 0] }); down(A.suit); const fg = K(a, [1.94, 0], [2.14, 1, 'b'], [2.86, 1], [3.1, 0.55]); if (fg > 0) A.suit.arm('r', { to: mixv([-52, 132, 96], [-25, 160, 80], fg), world: true, pole: [-0.4, -1, 0.3], pose: 'point', dir: [0.93, 0.1, -0.3], back: [0.12, 0.3, 0.95], off: 0.5 });     /* and somebody's finger: quiet */
    return { a: lamp(-32, 82), fill: [-0.9, -0.3, 0.42], text: t > m.n12b - 0.05 ? { lines: ['WE TOLD HIM', 'TO BE QUIET.'], y: 1312, size: 90, lead: 108 } : null };
  },
  out2(w, t, m) {
    const { A, L } = w, a = twos(t), v = m.voice('s02', a); w.hide(); L.show('19', 1); L.open(0); const q = eo(-0.05, 0.16, t); eyes(w, { at: [2, 149, 104], to: [mix(30, -9, q), 167, 152], fov: 60, t, shake: 1.6, roll: -0.05 }); show(w, 'suit', 'old');
    A.suit.stand({ x: -13, z: 156, ry: toward(-13, 156, 4, 60), lean: [0.12 + v.o * 0.04, 0, 0], head: [0, 0.06 - v.o * 0.05, 0.03] }).face({ look: [0.05, 0.1], frown: 1, lid: 1.15, open: v.o * 1.25, corner: -0.3, stretch: 1 }); A.suit.arm('r', { to: [-14, -14, 34], pole: [-1, -0.6, 0], pose: 'open', dir: [0.2, 0.5, 1], back: [-0.4, 0.9, -0.2] }).arm('l', { to: [18, -44, 8], pose: 'hold' });
    A.old.stand({ x: 40, z: 168, ry: toward(40, 168, 4, 60) }).face({ look: [0, 0.4], lid: 1.2, raise: 0.4 }); knitting(w, A.old, a);
    return { a: lamp(20, 82), fill: [0.7, 0.05, -0.7], rim: [-0.9, -0.2, 0.3], text: t > m.s02 - 0.05 ? { lines: ['“SHOW US', 'YOUR HAND!”'], y: 1300, size: 100, lead: 118 } : null };
  },
  // ------------------------------------------------ 37.2 · so he did. The first time we see his face
  show(w, t, m) {
    const { A, L, P } = w, a = twos(t), u0 = m.up, o0 = m.out; w.hide(); L.show('19', 1); L.open(0); const up = K(a, [u0, 0], [u0 + 0.34, 1, 's']), out = K(a, [o0, 0], [o0 + 0.2, 1, 'i']); eyes(w, { at: [6, 155, K(t, [0, 128], [o0, 124], [o0 + 0.2, 138, 'o'])], to: [K(t, [0, 4], [o0 + 0.05, 5], [o0 + 0.25, -2, 'o']), K(t, [0, 140], [u0, 142], [u0 + 0.4, 160, 's']), 44], fov: 50, t, shake: 1.3 });
    const b = A.big; bowed(w, a, { x: 3, z: mix(17, 30, up), ry: 0.06, dig: out > 0 ? 0 : 1.6, up, per: 0.8, free: 1, look: [0, 0.05] }); const j = sin(a * 17) * 1.2 * (1 - out);
    b.arm('l', { to: [38, -28, 22], pole: [1, -0.6, 0], pose: 'claw', back: [0.6, 0.2, 0.8], dir: [-0.1, 0.8, 0.5] }).arm('r', { to: mixv([2.4 + j * 0.6, -20 + j, 20.5], [-9, 3, 46], out), pole: [-1, -0.6, 0.25], pose: out > 0.25 ? 'show' : 'rest', back: out > 0.25 ? [0.2, 0.0, -1] : [-0.1, 0.4, 1], dir: mixv([1, -0.12, -0.55], [0.12, 1, 0.1], out), off: 0.5 }); if (out > 0.25) thing(w);
    return { a: lamp(-52, 116), fill: [-0.5, 0.05, 0.85] };
  },
  // ------------------------------------------------ 38.7 · all of them at once
  fist(w, t) {                                                             // both our hands, his sleeve, the thing above it
    const { A, L } = w, a = twos(t); w.hide(); L.show('19', 1); L.open(0); const q = (sin(a * 19) + sin(a * 31 + 1) * 0.6) * 0.9, on = K(a, [0, 0], [0.16, 1, 'o']), way = K(a, [0.2, 0], [0.5, 1, 's'], [0.58, 1], [0.8, -0.75, 'o'], [0.88, -0.75], [1.12, 0.7, 's'], [1.18, 0.7], [1.38, -0.9, 'o']); const W = [2 + q * 0.5 + way * 7.5, 165 + q - (way < 0 ? way * -5 : way * -2.5), 83 - way * 10], b = A.big; show(w, 'big');   /* he's trying to get it to his mouth. Nobody can know that yet */
    eyes(w, { at: [5, 164, 156], to: [3 + q * 0.3 + way * 2, 157, 80], fov: 39, t: t * 2.5, shake: 1.5, roll: 0.06 + q * 0.004 + way * 0.012 });
    b.stand({ x: 17 - way * 1.5, z: 38 + max(0, way) * 3, ry: -0.2, lean: [0.03 + max(0, way) * 0.05, 0, 0.05 + q * 0.008], breath: w.air(a), head: [-0.3 + way * 0.06, 0.0 + max(0, way) * 0.08, 0.1] }).face({ lid: 1.2, worry: 1, raise: 0.6, open: 0.5 + max(0, way) * 0.25, stretch: 1.2, corner: -0.25, look: [-0.5, 0.15], sweat: 1, keep: 0, teeth: 0 });
    b.arm('r', { to: W, world: true, pinch: on > 0.6, pole: [-0.5, -1, 0.55], pose: 'show', back: [0.2, 0.05, -1], dir: [0.05, 1, -0.05], off: 0.5 }).arm('l', { to: [34, -24, 18], pole: [1, -0.6, 0], pose: 'claw' }); thing(w);
    const E = b.elbow('r').toArray(), slide = (1 - on) * 34; grip(w, plus(W, [0, -slide * 0.4, slide]), plus(E, [0, -slide * 0.4, slide]), { x: 3, z: 128, y: 6 });
    return { a: lamp(-46, 116), fill: [-0.35, 0.1, 0.95] };
  },
  n17(w, t) { return tilted(w, t, '17', 0.12); }, n14(w, t) { return tilted(w, t, '14', -0.14); },
  wall(w, t, m) {                                                          // shoulders, and a steel wall
    const { A, L } = w, a = twos(t), h = m.slam, k = K(a, [0, 0], [h, 1, 'i'], [h + 0.22, 1], [h + 0.42, 0.62, 's'], [h + 0.56, 1, 'i']), kn = jolt(t, h, 5, 7) + jolt(t, h + 0.56, 5, 7) * 0.7, j = sin(a * 17) * 0.8; w.hide(); L.show('18', 1); L.open(0); eyes(w, { at: [2 + kn, 156, 160], to: [2 + kn * 2.5, 142, 30], fov: 60, t: t * 2, shake: 1.6, roll: -0.05 + kn * 0.03 }); show(w, 'big', 'suit', 'cour');
    A.big.stand({ x: mix(6, 0, k) + j * 0.4, z: mix(52, 24, k), ry: 0.05, lean: [-0.04 * k, 0, 0.05], breath: w.air(a), head: [0.6, 0.0, 0.14] }).face({ lid: 0.2, worry: 1, frown: 0.6, open: 0.6, stretch: 1.4, corner: -0.3, sweat: 1, teeth: 0, keep: 0 }); A.big.arm('r', { to: [-33, 14, 20], pole: [-1, -0.3, 0], pose: 'show', dir: [-0.1, 1, 0.1], back: [0.2, 0, -1] }).arm('l', { to: [36, 2, 18], pole: [1, -0.4, 0], pose: 'claw', dir: [0.1, 1, 0.3], back: [0.2, 0.2, -1] }); thing(w);
    A.suit.stand({ x: mix(-52, -36, k), z: mix(118, 88, k), ry: F + 0.42, lean: [0.24, 0, 0], head: [0, 0.05, 0] }).face({}); A.suit.arm('r', { to: [-6 + j * 0.3, 138, 47 + (1 - k) * 27], world: true, pole: [0.2, -1, 0.5], pose: 'claw', dir: [0.2, 0.7, -0.7], back: [0.2, 0.3, 1] }).arm('l', { to: [-31 + j * 0.3, 158, 46 + (1 - k) * 27], world: true, pole: [-1, -0.5, 0.4], pose: 'wrap', dir: [0.3, 0.6, -0.7], back: [-0.2, 0.2, 1] });
    A.cour.stand({ x: mix(58, 42, k), z: mix(122, 90, k), ry: F - 0.42, lean: [0.24, 0, 0], head: [0, 0.1, 0] }).face({}); A.cour.arm('l', { to: [14 + j * 0.3, 134, 48 + (1 - k) * 27], world: true, pole: [-0.2, -1, 0.5], pose: 'claw', dir: [-0.2, 0.7, -0.7], back: [0, 0.3, 1] }).arm('r', { to: [35 + j * 0.3, 148, 46 + (1 - k) * 27], world: true, pole: [1, -0.5, 0.4], pose: 'wrap', dir: [-0.4, 0.6, -0.6], back: [0.2, 0.2, 1] });
    return { a: lamp(-26, 100), fill: [-0.5, 0.05, 0.85] };
  },
  small(w, t) {                                                            // even her: two small old hands on a big dark sleeve
    const { A, L } = w, a = twos(t), j = sin(a * 21) * 0.8, on = K(a, [0, 0], [0.14, 1, 'o']); w.hide(); L.show('16', 1); L.open(0);
    eyes(w, { at: [-10, 147, 148], to: [19, 139 + j * 0.6, 60], fov: 50, t: t * 2, shake: 1.6, roll: 0.07 }); show(w, 'big', 'old');
    A.big.stand({ x: -24, z: 24, ry: 0.1, lean: [0, 0, 0.05], breath: w.air(a), head: [0.4, 0.1, 0.1] }).face({ lid: 0.2, worry: 1, open: 0.5, keep: 0, teeth: 0 }); A.big.arm('l', { to: [8 + j, 141 + j, 72], world: true, pinch: 1, pole: [0.3, -1, 0.5], pose: 'open', dir: [-0.15 + sin(a * 13) * 0.07, 1, 0.12], back: [0.2, 0.15, -1] }).arm('r', { to: [-34, -30, 10] }); const W = A.big.wrist('l'), E = A.big.elbow('l'), ax = W.clone().sub(E).normalize(), p = (k) => W.clone().addScaledVector(ax, k).toArray();
    A.old.stand({ x: 44, z: 50, ry: toward(44, 50, 2, 84), lean: [0.1, 0, 0], head: [0.1, 0.0, 0.05 + j * 0.02] }).face({ frown: 0.6, worry: 0.7, lid: 1.45, look: [-0.5, 0.45], corner: -0.5, open: 0.36 + 0.2 * abs(sin(a * 9)), gape: 0.7, stretch: 1.0, teeth: 1 });
    A.old.grasp('r', { at: p(-8 - (1 - on) * 6), axis: ax.toArray(), back: [0.1, 0.1, 1], r: 5.0, pose: 'grip', from: [1, -0.2, 0], pole: [0.5, -1, -0.6] }).grasp('l', { at: p(-18), axis: ax.toArray(), back: [0.15, 0.1, 1], r: 5.8, pose: 'grip', from: [1, -0.2, 0], pole: [1, 0.3, -0.5] });
    return { a: lamp(30, 140), fill: [-0.2, 0.1, 0.97] };
  },
  shoes(w, t) {
    const { P, L, A } = w, a = twos(t), s = (x) => sin(a * x), kick = K(a, [0.12, 0], [0.3, 1, 'o']); w.hide(); L.show('16', 1); L.open(0); eyes(w, { at: [6, 46, 138], to: [0, 9, 58], fov: 56, t: t * 2, shake: 1.4, roll: -0.08 }); show(w, 'big', 'suit', 'cour'); for (const k of ['big', 'suit', 'cour']) { A[k].only('legs'); w.tone(A[k].parts.legs, k === 'big' ? ['#5a6773', '#323c46', '#11161b'] : k === 'suit' ? ['#8794a0', '#56636e', '#1b232b'] : ['#a9b5be', '#6b7985', '#29333c']); }
    A.big.stand({ x: 0 + s(9) * 2, z: 32, ry: 0.15 }); A.suit.stand({ x: -22 + s(11) * 2, z: 78 - K(a, [0, 0], [0.3, 12, 'o']), ry: F + 0.35 }); A.cour.stand({ x: 28 + s(10) * 2, z: 84 - K(a, [0.3, 0], [0.46, 8, 'o']), ry: F - 0.3 });
    const cr = K(a, [0.36, 1], [0.46, 0.42, 'i']); w.put(P.box, 22, 8.5 * cr, 98, 0.04, 0.35, 0, 0.9); P.box.scale.set(0.9, 0.9 * cr, 0.9);
    return { a: lamp(-20, 120), fill: [-0.4, 0.3, 0.85] };
  },
  shove(w, t) {                                                            // somebody's back hits her. She hunches, and doesn't turn round
    const { A, L } = w, a = twos(t), h = 0.14, k = K(a, [0, 0], [h, 1, 'i'], [0.4, 0.5, 'o']); w.hide(); L.show('15', 1); L.open(0); eyes(w, { at: [8, 158, 82], to: [-15, 147, 176], fov: 54, t: t * 2, shake: 1.6, roll: 0.06 }); show(w, 'girl', 'cour');
    A.girl.stand({ x: -24 - k * 4, z: 160 + k * 8, ry: 0.35, lean: [k * 0.14, 0, 0], head: [0.1, 0.42 + k * 0.16, 0] }).face({ look: [0, -0.8] }); A.girl.body.position.y += k * 2.5; phoning(w, A.girl); A.cour.only('head', 'hair', 'cap', 'badge', 'coat', 'collar', 'arm_l'); A.cour.stand({ x: 26 - k * 17, z: 132 + k * 10, ry: F - 0.75, lean: [-0.2 * k, 0, 0.12 * k], head: [0.2, 0.15, 0] }).face({ frown: 0.8, open: 0.3, lid: 1.1 }); A.cour.arm('l', { to: [24, -44, 8] });
    return { a: lamp(-10, 110), fill: HIS, rim: [-0.9, -0.2, 0.3] };
  },
  // ------------------------------------------------ 44.6 · he was so strong
  strong(w, t) {                                                           // his eyes, over his own arm, and our hands on it
    const { A, L } = w, a = twos(t); w.hide(); L.show('13', 1); L.open(0); const q = (sin(a * 17) + sin(a * 29 + 1) * 0.6) * (1 - ss(1.1, 1.9, a)) * 0.8, b = A.big, sag = ss(0.9, 2.0, a); show(w, 'big'); const W = [-17 + q, 153 + q - sag * 4, 74];
    eyes(w, { at: [4, 160, 124], to: [3, 158 - t * 1.5, 40], fov: 50, t: t * 1.6, shake: 1.2, roll: 0.04 }); b.stand({ x: 6, z: 28, ry: -0.1, lean: [0.04, 0, 0.05], breath: w.air(a) * 1.4, shrug: 3.6 + w.air(a) * 2.2 - sag * 3, head: [0.05 + sin(a * 23) * 0.012, -0.02 + sag * 0.2 - w.air(a) * 0.07, 0.12] }).face({ lid: K(a, [0, 1.55], [1.2, 1.4], [1.27, 0.1, 'h'], [1.4, 1.1, 'h'], [1.67, 0.75, 'h'], [1.9, 0.4, 'h']), worry: 1, raise: mix(1.1, 0.5, sag), open: (0.55 + 0.7 * w.air(a)) * (1 - sag * 0.55), gape: 1 - sag * 0.6, stretch: 0.5, corner: -0.5, look: K(a, [0, [-0.05, 0.1]], [1.5, [-0.05, 0.1]], [1.67, [0, 0.45], 'h']), sweat: 1, keep: 0, teeth: 1 });
    b.arm('l', { to: W, world: true, pinch: 1, pole: [1, -0.5, 0.3], pose: 'claw', back: [0, 0.2, 1], dir: [-1, 0.25, 0.1], off: 0.5 }).arm('r', { to: [-34, 6, 6], pole: [-1, -0.6, 0], pose: 'show' }); const E = b.elbow('l'), ax = new THREE.Vector3(...W).sub(E).normalize(), p = (k) => new THREE.Vector3(...W).addScaledVector(ax, k).toArray(), r = A.red; r.root.visible = true; r.stand({ x: 0, z: 122, y: 0, ry: F, lean: [0.08, 0, 0] }).only('arms');
    r.grasp('l', { at: p(-7), axis: ax.toArray(), back: [0, 0.35, 0.93], r: 4.3, pose: 'wrap', pole: [-1, -0.8, 0.2] }).grasp('r', { at: p(-17), axis: ax.toArray(), back: [0, 0.35, 0.93], r: 4.8, pose: 'wrap', pole: [1, -0.8, 0.2] });
    return { a: lamp(-40, 112), fill: [-0.4, 0.05, 0.9] };
  },
  slack(w, t) {                                                            // the arm stops pulling, and the hand hangs from the wrist we're still holding
    const { A, L } = w, a = twos(t); w.hide(); L.show('11', 1); L.open(0); const h = 0.55, q = (sin(a * 19) + sin(a * 33) * 0.5) * (a < h ? 1 - a / h * 0.6 : 0), fall = K(a, [h, 0], [h + 0.42, 1, 'i'], [h + 0.54, 0.9, 'o'], [h + 0.7, 1, 's']), sag = K(a, [h, 0], [h + 0.8, 1]), W = [2 + q * 0.6 - sag, 160 + q - sag * 7, 80 + sag * 6], b = A.big, sw = a > h + 0.6 ? sin((a - h - 0.6) * 5.5) * exp(-(a - h - 0.6) * 1.6) * 0.09 : 0; show(w, 'big');
    eyes(w, { at: [5, 163, 152], to: [2, 153 - K(t, [h, 0], [h + 0.45, 17, 's']), 76], fov: 38, t, shake: a < h ? 1.2 : 0.5, roll: 0.03 }); b.stand({ x: 18, z: 32, ry: -0.2, lean: [0.03 + sag * 0.04, 0, 0.06], breath: w.air(a), shrug: (1 - sag) * 3, head: [-0.3, 0.05 + sag * 0.62, 0.1 + sag * 0.14] }).face({ lid: a < h + 0.1 ? 0.6 : 0, worry: 1, raise: 0.3, open: 0.3, keep: 0, teeth: 0, sweat: 1 });
    const back = mixv(mixv([0.2, 0.05, -1], [0.6, 0.75, 0.1], min(1, fall * 2)), [0.15, 0.7, 0.72], max(0, fall * 2 - 1)), dir = mixv(mixv([0.05, 1, -0.05], [0.12, 0.35, 0.95], min(1, fall * 2)), [0.08 + sw, -0.72, 0.7], max(0, fall * 2 - 1));
    b.arm('r', { to: W, world: true, pinch: 1, pole: [-0.5, -1, 0.55], pose: fall > 0.62 ? 'rest' : fall > 0.3 ? 'hold' : 'show', back, dir, off: 0.5 }).arm('l', { to: [34, -24 - sag * 26, 14], pole: [1, -0.6, 0], pose: sag > 0.4 ? 'rest' : 'claw' }); if (fall < 0.3) thing(w); else { w.dark(w.P.puffer, 1); w.inHand(b, 'r', w.P.puffer, M4(-0.4, 6.9, -3.2, 0, PI, PI / 2)); } grip(w, W, b.elbow('r').toArray(), { x: 3, z: 124, y: 4 }); if (fall > 0.3) b.arms.r.hand.traverse((q) => { if (q.isMesh) w.hi(q, 0.93); });
    return { a: lamp(-46, 112), fill: [-0.35, 0.1, 0.95] };
  },
  eleven(w, t) { const { L } = w; w.hide(); L.show('11', 1); L.open(0); eyes(w, { at: [2, 155, 92], to: [0, 214, 190], fov: 40, t: t * 0.6, shake: 0.5, roll: 0.02 }); return { a: lamp(0, 100), fill: HIS, rim: [-0.9, -0.2, 0.3], text: { lines: ['IT TOOK US', 'EIGHT FLOORS.'], y: 1010, size: 108, lead: 130 } }; },
  // ------------------------------------------------ 50.3 · something small and blue
  floor(w, t, m) {
    const { A, L, P } = w, a = twos(t), dr = m.drop; w.hide(); L.show('7', 1); L.open(0); const b = A.big; show(w, 'big'); b.only('arm_r');
    const go = m.slide, u = max(0, t - go), S1 = 1.02, s = u < S1 ? 1 - (1 - u / S1) ** 2.2 : 1, px = mix(-20, 28.5, s), pz = mix(96, 146, s), stop = m.stop, f1 = ss(go, stop, t); eyes(w, { at: [mix(-20, 12, f1), 25 + 2 * f1, mix(142, 188, f1)], to: [t < go ? -20 : mix(px, 30.5, ss(stop - 0.35, stop, t)), 7.5, t < go ? 94 : pz], fov: 46, t, shake: 0.6 });
    const i = min(8, max(0, floor(K(a, [dr - 0.42, 0], [dr + 0.1, 8.99, 's'])))); const lay = K(a, [0, 1], [0.24, 0, 'i'], [0.32, 0.14, 'o'], [0.4, 0, 'i']); b.stand({ x: -28, z: 52, y: -128, ry: 0 }); b.arm('r', { to: [-33, 5.0 + lay * 20, 88], world: true, pole: [-0.6, 1, -0.4], pose: `let${i}`, dir: [0.8, -0.12 + lay * 0.2, 0.42], back: [0.1, -1, 0.15], off: 0.5 }); b.arms.r.up.visible = false;
    if (t < dr) { w.dark(P.puffer, 0); w.inHand(b, 'r', P.puffer, M4(-0.4, 6.2, -2.9, 0, PI, PI / 2)); } else { const f = min(1, (t - dr) / 0.12); w.put(P.puffer, t < go ? mix(-23, -20, f) : px, 1.6 + (t < go ? (1 - f) * 3 : 0), t < go ? mix(93, 96, f) : pz, 0, (t < go ? -0.5 : -0.5 + s * 14.6), PI / 2); }
    w.put(P.sneaker, 47, 0, 143, 0, -1.9, 0); w.put(P.sneaker2, 60, 0, 158, 0, -2.2, 0); w.put(P.ox2, 14, 0, 34, 0, 0.3, 0); w.put(P.ox3, 32, 0, 30, 0, 0.1, 0);
    return { a: lamp(-16, 126), fill: [0.2, 0.4, 0.9] };
  },
  // ------------------------------------------------ 52.4 · the only person who asks
  ask(w, t, m) {
    const { A, L } = w, a = twos(t), v = m.voice('g01', a); w.hide(); L.show('6', 1); L.open(0); eyes(w, { at: [2, 151, 92], to: [-10, 147, 170], fov: 44, t, shake: 0.8 }); show(w, 'girl'); const tn = K(a, [0, 1], [0.5, 0, 's']), off = K(a, [0.42, 0], [0.8, 1, 's']);
    const g = A.girl; g.stand({ x: -12, z: 160, ry: F + tn * 1.7, head: [tn * 0.35 + K(a, [1.0, 0], [1.2, 0.28], [1.7, 0.28], [1.9, 0]), K(a, [0, 0.45], [0.4, 0.4], [0.85, 0.32], [1.75, 0.3], [1.95, -0.02, 's']), 0] }).face({ look: K(a, [0, [0, -0.8]], [0.9, [0.2, -0.75]], [1.75, [0.5, -0.6]], [1.85, [0, 0.12], 'h']), lid: K(a, [0, 0.7], [0.9, 1.1]), raise: K(a, [0.8, 0], [1.1, 0.6]), worry: 0.7, open: v.o * 0.62, corner: -0.08 });
    g.arm('r', { to: mixv([-9.2, 15, 11], [-13, -4, 18], off), pole: [-1, -0.5, 0.2], pose: 'grip', back: [-0.9, 0.1, 0.4], dir: [0.1, 1, -0.1], off: 0.3 }).arm('l', { to: mixv([9.2, 15, 11], [13, -4, 18], off), pole: [1, -0.5, 0.2], pose: 'grip', back: [0.9, 0.1, 0.4], dir: [-0.1, 1, -0.1], off: 0.3 }); const dn = K(a, [1.0, 0], [1.35, 1, 's']); if (dn > 0) g.arm('r', { to: mixv([-13, -4, 18], [-16, -44, 10], dn), pole: [-1, -0.5, 0.2], pose: 'rest', back: [-1, 0, 0.3] }).arm('l', { to: mixv([13, -4, 18], [16, -44, 10], dn), pole: [1, -0.5, 0.2], pose: 'rest', back: [1, 0, 0.3] }); phonesOff(g, off);
    return { a: lamp(16, 86), fill: HIS, rim: [-0.9, -0.2, 0.3], text: t > m.g01 - 0.05 ? { lines: ["“WHAT'S WRONG", 'WITH HIM?”'], y: 1306, size: 97, lead: 115 } : null };
  },
  // ------------------------------------------------ 54.7 · she tries it. Twice
  puff(w, t, m) {                                                          // holds it up, shakes it, puts it to his lips, and tries it. Twice
    const { A, L, P } = w, a = twos(t); w.hide(); L.show('4', 1); L.open(0); L.lampOff(1); const go = K(a, [0.55, 0], [0.98, 1, 's']), cg = ss(0.45, 1.1, t); show(w, 'girl', 'big');
    const sq = [m.p1, m.p2].reduce((q, h) => q + (a >= h && a < h + 0.2 ? 1 : 0), 0), wait = K(a, [m.p2 + 0.32, 0], [m.p2 + 0.55, 1]), shk = a < 0.5 ? sin(a * 34) * 2.6 : 0; lying(w, a, 0, 0.42); A.big.root.updateMatrixWorld(true); const M = A.big.head.localToWorld(new THREE.Vector3(0, -7.4, 11.5)).toArray();
    eyes(w, { at: [-6, 134, 160], to: [mix(-36, M[0] + 16, cg), mix(72, 56, cg), mix(66, M[2], cg)], fov: mix(50, 51, cg), t, shake: 0.7 });
    const g = kneeling(w, a, 0, { al: -12, lean: mix(-0.16, 0.06, go) - wait * 0.05, turn: mix(0, 0.1, go), open: 0.16 }); g.head.rotation.x -= mix(0.02, 0.1, go) + wait * 0.1;
    const h0 = [-30, 60 + shk, 78], px = mix(h0[0], M[0] + 1.5, go), py = mix(h0[1], M[1] + 4.6, go), pz = mix(h0[2], M[2] + 1.5, go); g.arm('r', { to: [px + mix(-7, -5, go), py + mix(1, 7, go) - sq * 0.8, pz + mix(-12.5, -10, go)], world: true, pole: [-1, 0.1, -0.3], pose: 'grip', dir: mixv([0.2, 0.35, 1], [0.35, -0.5, 0.8], go), back: mixv([-0.8, 0.5, 0.2], [-0.35, 0.8, 0.45], go), off: 0.3 }).arm('l', { to: mixv([-14, 46, 74], [M[0] + 12, M[1] - 3, M[2] - 9], go), world: true, pole: [1, 0.1, -0.3], pose: 'hold', dir: mixv([-0.4, -0.4, 0.7], [-0.75, -0.1, 0.6], go), back: [0.4, 0.8, 0.4] });
    w.put(P.puffer, px, py - 1 - sq * 0.9, pz, mix(0.1, 1.25, go), mix(-0.9, 0.35, go), 0); return { a: lamp(-20, 126), fill: [-0.35, -0.5, 0.78] };
  },
  ours(w, t) {                                                             // our own two hands. They're still closed, and there's nothing in them
    const { A, L } = w, a = twos(t); w.hide(); L.show('3', 1); L.open(0); const r = A.red, q = (sin(a * 23) + sin(a * 37) * 0.6) * 0.35, go = K(a, [0.8, 0], [1.2, 1, 's']); eyes(w, { at: [1, 156 - t * 1.0, 104 - t * 2.0], to: [0, 119, 62], fov: 60, t, shake: 0.6 }); r.root.visible = true; r.stand({ x: 1, z: 114, ry: F, lean: [0.1, 0, 0] }).only('arms'); L.lampOff(1);
    r.arm('r', { to: [12.5 + go * 2.5, 126 + q - go * 3, 76], world: true, pole: [1, -0.7, 0.2], pose: go > 0.4 ? 'open' : 'claw', dir: [-0.62 + go * 0.4, 0.42 + go * 0.3, -0.66], back: [0.55, 0.62, 0.55], off: 0.4 }).arm('l', { to: [-12.5 - go * 2.5, 112 - q, 78], world: true, pole: [-1, -0.7, 0.2], pose: go > 0.4 ? 'open' : 'claw', dir: [0.62 - go * 0.4, 0.42 + go * 0.3, -0.66], back: [-0.55, 0.62, 0.55], off: 0.4 });     /* one above the other, the way they were on his arm, and well apart: two hands that meet make a heart */
    return { a: lamp(-16, 92), fill: [-0.4, 0.3, 0.85] };
  },
  // ------------------------------------------------ 59.1 · the ground floor
  open(w, t, m) {
    const { A, L, P } = w, a = twos(t), o = ss(0.25, 1.25, t), push = m.push(a); w.hide(); L.show('G', 0); L.open(o); L.lampOff(1); L.far.forEach((q) => (q.visible = false)); eyes(w, { at: [-6, 158, 188], to: [-12 - ss(1, 4, t) * 2, 73 - ss(1, 4, t) * 1, 40], fov: 83 - ss(0.8, 4.1, t) * 4, t, shake: 0.6 }); show(w, 'old', 'suit', 'cour', 'girl', 'big', 'red'); crowd(w, a, 0); lying(w, a, push); arms2(kneeling(w, a, push), push); mess(w);
    A.red.only('coat', 'head', 'hair', 'arms', 'legs'); A.red.stand({ x: 14, z: 232, ry: F }); down(A.red);                                     // behind our own eyes: only her shadow comes in with the daylight
    return { a: lamp(-6, 92), b: { dir: [0.1, 0.17, 1], at: [0, 70, 90], size: 190, dist: 700 }, fill: [-0.5, 0.3, 0.8], rim: [0.2, 0.1, 0.9], bg: '#e9eef0', soft: 4 };
  },
  shut(w, t) { return doors(w, t, 'G', 0); },
  // ------------------------------------------------ 65.1 · four of them look up. She doesn't
  up(w, t, m) {
    const { A, L, P } = w, a = twos(t), push = m.push(a); w.hide(); L.show('G', 0); L.open(0); L.lampOff(1); eyes(w, { at: [-6, 158, 188], to: [-12, 74, 40], fov: 82, t, shake: 0.5 }); show(w, 'old', 'suit', 'cour', 'girl', 'big'); crowd(w, a, 1); lying(w, a, push); arms2(kneeling(w, a, push), push); mess(w);
    return { a: lamp(-6, 104), fill: [-0.5, 0.2, 0.85], text: t > m.g02 - 0.05 && t < m.look + 0.12 ? { lines: ["“THAT'S JUST", 'THE ELEVATOR.”'], y: 1356, size: 78, lead: 92 } : null };
  },
  again(w, t) { const r = S.first(w, t); r.text = t < 0.18 ? null : t < 1.72 ? { ...r.text, lines: ['HE HAD JUST', 'MET US.'] } : { ...r.text, o: ss(1.75, 1.85, t) }; return r; },
};
// the three of them against the back wall, over to the right: nobody stands behind her. up: 0 looking at him, 1 their eyes go up to the speaker over our head
function crowd(w, a, up, o = {}) { const { A } = w, u = (d) => (up ? K(a, [d, 0], [d + 0.4, 1, 's']) : 0), F1 = up ? { lid: 1.2, raise: 0.7, worry: 0.5 } : { lid: 0.9, raise: 0.25, worry: 0.6 };
  A.suit.stand({ x: -4, z: 16, ry: -0.05, breath: gasp(a + 1, 1.8) * 0.5, head: [mix(-0.34, 0, u(0.18)), mix(0.1, -0.36, u(0.18)), 0] }).face({ ...F1, look: [mix(-0.35, 0, u(0.1)), mix(-0.95, 0.6, u(0.1))], open: up ? 0.22 * u(0.3) : 0, teeth: 0 }); down(A.suit);
  A.old.stand({ x: 25, z: 25, ry: -0.16, breath: gasp(a, 2) * 0.4, head: [mix(-0.4, 0.05, u(0.05)), mix(0.24, -0.38, u(0.05)), 0] }).face({ ...F1, look: [mix(-0.4, -0.05, u(0)), mix(-0.6, 0.6, u(0))] }); knitting(w, A.old, a);
  const hm = up ? 1 : K(a, [1.5, 0], [2.1, 1, 's']); A.cour.stand({ x: 51, z: 17, ry: -0.3, head: [mix(-0.35, 0.1, u(0.1)), mix(0.3, -0.34, u(0.1)), 0] }).face({ ...F1, look: [mix(-0.3, 0, u(0.05)), mix(-0.75, 0.6, u(0.05))] }); down(A.cour); if (hm > 0) A.cour.arm('l', { to: mixv([20, -44, 8], [8, 5 + u(0.1) * 2, 19], hm), pole: [0.5, -1, 0.1], pose: hm > 0.5 ? 'hold' : 'rest', back: mixv([1, 0, 0.3], [0.25, 0.1, 1], hm), dir: mixv([0, -1, 0.1], [-0.62, 0.78, -0.1], hm), off: 0.5 }); }     /* one hand goes to his mouth */
// what came out of the box, and his lunch
function mess(w) { const { P, A } = w, h = A.big.wrist('r'); w.put(P.cake, 56, 0, 77, 0, 0.42, 0, 0.92); w.put(P.lunch, h.x + 24, 5, h.z + 6, -1.45, 0.5, 0, 0.85); }
// the eyes swing from one point to another by angle, the way a head turns
function turnTo(t, a, b, at, p, q) { const k = ss(a, b, t), A = [p[0] - at[0], p[1] - at[1], p[2] - at[2]], B = [q[0] - at[0], q[1] - at[1], q[2] - at[2]]; let u = atan2(A[0], A[2]), v = atan2(B[0], B[2]); if (v - u > PI) v -= 2 * PI; if (u - v > PI) v += 2 * PI; const e = Math.hypot(A[0], A[2]), f = Math.hypot(B[0], B[2]), n = mix(u, v, k), r = 100, g = mix(A[1] / e, B[1] / f, k); return [at[0] + sin(n) * r, at[1] + g * r, at[2] + cos(n) * r]; }
function mixv(a, b, t) { return a.map((v, i) => v + (b[i] - v) * t); }
// the number, seen by somebody who's being pushed about
function tilted(w, t, txt, roll) { const { L } = w; w.hide(); L.show(txt, 1); L.open(0); eyes(w, { at: [6 + sin(t * 30) * 0.8, 154 + cos(t * 26) * 0.7, 104], to: [sin(t * 23) * 2, 219, 190], fov: 30, t: t * 3, shake: 1.8, roll: roll + sin(t * 21) * 0.012 }); return { a: lamp(0, 100), fill: HIS, rim: [-0.9, -0.2, 0.3] }; }
// headphones: on her ears, then round her neck
function phonesOff(g, k) { for (const n of ['phones', 'pads']) { const p = g.parts[n]; p.position.set(0, mix(0, -15.5, k), mix(0, 5.4, k)); p.rotation.set(mix(0, -1.75, k), 0, 0); p.scale.setScalar(1); } }
// him, on his back across the lift, on a slant: his feet come towards us on the right, and his face is turned away from us, towards her. push: how far his chest goes down
const LIE = 0.36, CHEST = [-38, 88], DX = cos(LIE), DZ = sin(LIE);
function lying(w, a, push, turn = 0.95) {
  const b = w.A.big; b.only('head', 'coat', 'zip', 'shirt', 'wings', 'strap', 'card', 'legs', 'arms', 'collar'); b.parts.hair.visible = b.parts.comb.visible = false; b.stand({ x: 0, y: 0, z: 0, ry: 0, breath: -push * 1.6, head: [turn, 0.1, 0.05] }).face({ lid: 0, open: 0.25, teeth: 0, worry: 0.2, keep: 0 }); b.root.position.set(CHEST[0] + DX * 133, 17.5 - push * 1.6, CHEST[1] + DZ * 133); b.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(DZ, 0, -DX), new THREE.Vector3(-DX, 0, -DZ), new THREE.Vector3(0, 1, 0)));
  b.arm('r', { to: [-36, -42, -9], pole: [-1, 0, -0.4], pose: 'let8', dir: [-0.4, -1, 0], back: [0, 0, -1] }).arm('l', { to: [40, -46, -10], pole: [1, 0, -0.4], pose: 'let8', dir: [0.2, -1, 0], back: [0, 0, -1] });
}
// a point on him: along (cm from his chest towards his feet), across (away from us), up
const onHim = (al, ac, y) => [CHEST[0] + DX * al + DZ * ac, y, CHEST[1] + DZ * al - DX * ac];
// the girl on her knees on the far side of him, facing us
function kneeling(w, a, push, o = {}) { const g = w.A.girl, k = onHim(o.al ?? 0, 42, 0); g.parts.kneel.visible = true; g.parts.legs.visible = false; g.stand({ x: k[0], y: -40 - push * 3.5, z: k[2], ry: -LIE + (o.ry ?? 0), lean: [0.5 + push * 0.06 + (o.lean ?? 0), 0, 0], head: [o.turn ?? 0, 0.28, 0] }).face({ look: [0, -0.55], worry: 0.9, raise: 0.3, lid: 0.95, open: o.open ?? 0.24, teeth: 0 }); g.parts.phones.visible = g.parts.pads.visible = false; return g; }
const arms2 = (g, push) => { const q = onHim(2, 1, 38 - push * 4.5); return g.arm('r', { to: [q[0] - 3, q[1], q[2]], world: true, pole: [-0.3, 0.2, -1], pose: 'rest', dir: [0.25, -0.75, 0.55], back: [-0.2, 0.6, 0.7] }).arm('l', { to: [q[0] + 3, q[1] + 2, q[2]], world: true, pole: [0.3, 0.2, -1], pose: 'rest', dir: [-0.25, -0.75, 0.55], back: [0.2, 0.6, 0.7] }); };
// the man on the bicycle: his thumb's on the bell as he comes past them
function ride(st, x, z, t, hit) { const b = st.bike, r = st.rider, a = twos(t); b.position.set(x, 0, z); b.rotation.set(0, PI, 0); b.userData.W.forEach((q) => (q.rotation.z = -x / 34)); r.position.set(x + 19, 4, z); r.rotation.set(0, -PI / 2, 0); const g = r.userData, c = -x / 22; g.body.position.y = 96; g.body.rotation.x = 0.42; g.L.forEach(([A, B], i) => { const s = sin(c + (i ? PI : 0)), k = cos(c + (i ? PI : 0)); A.rotation.x = -1.15 - 0.36 * s; B.rotation.x = 1.25 + 0.36 * k; }); g.R.forEach(([A, B], i) => { A.rotation.set(-1.55, 0, (i ? 1 : -1) * 0.12); B.rotation.x = -0.35 - (i && abs(a - hit) < 0.1 ? 0.25 : 0); }); }
