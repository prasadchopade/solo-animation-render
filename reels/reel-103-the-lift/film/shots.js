// Every shot of the film. Each is a pure function of its own time: where the eyes are, what they look at, what everybody does.
import * as THREE from 'three';
import { M4 } from './world.js';
const { sin, cos, PI, min, max, abs, exp } = Math, F = PI;
export const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, eo = (a, b, x) => 1 - (1 - cl((x - a) / (b - a))) ** 3;
// a frightened eye never quite holds still: a slow sway, a little breath, a flutter
const N1 = (s) => (x) => { const h = (i) => { const q = sin(i * 127.1 + s * 311.7) * 43758.5453; return (q - Math.floor(q)) * 2 - 1; }, i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; }, nx = N1(1), ny = N1(2), nr = N1(3);
export function eyes(w, o) {                                              // o: { at: [x,y,z], to: [x,y,z], fov, roll, shake }
  const c = w.cam, k = o.shake ?? 1, t = o.t ?? 0; c.fov = o.fov ?? 70; c.near = o.near ?? 4; c.updateProjectionMatrix(); c.position.set(o.at[0] + nx(t * 1.1) * 0.7 * k, o.at[1] + ny(t * 1.3) * 0.6 * k + (o.breath ?? 0) * 0.8, o.at[2]);
  c.up.set(0, 1, 0); c.lookAt(o.to[0] + nx(t * 1.7 + 9) * 0.9 * k, o.to[1] + ny(t * 1.9 + 5) * 0.8 * k, o.to[2]); if (o.roll || k) c.rotateZ((o.roll ?? 0) + nr(t * 0.9) * 0.008 * k); return c;
}
const lamp = (x, z) => ({ pos: [x, 238, z], at: [x, 0, z], fov: 140, near: 8, far: 330 });
const gasp = (t, per = 1.15) => { const u = (t / per) % 1; return u < 0.32 ? ss(0, 0.32, u) : 1 - ss(0.32, 1, u); };           // in fast, out slow and hard

export const S = {
  // ------------------------------------------------ 1 · his eyes
  first: { dur: 4.2, frame(w, t) {
    const { A, P, L } = w, br = gasp(t + 0.25, 1.2); w.hide(); L.show('30', 1); L.open(0);
    eyes(w, { at: [0, 177, 40], to: [0, 160, 190], fov: 84, t, breath: br * 1.6, shake: 1.1 });
    const red = A.red, old = A.old, suit = A.suit, cour = A.cour, girl = A.girl, big = A.big; for (const a of [red, old, suit, cour, girl, big]) a.root.visible = true;
    red.stand({ x: 3, z: 106, ry: F + 0.02, head: [0, -0.1, 0.02] }).face({ look: [0, 0.62], lid: 1.22, raise: 0.4, worry: 0.8, corner: -0.22, open: 0.36, teeth: 0 });
    red.arm('l', { to: [21, -47, 5], pole: [1, -0.2, -0.6], pose: 'rest', back: [1, 0, 0.3] }).arm('r', { to: [-21, -47, 5], pole: [-1, -0.2, -0.6], pose: 'rest', back: [-1, 0, 0.3] });
    old.stand({ x: 31, z: 124, ry: F + 0.38, head: [0, -0.14, -0.05] }).face({ look: [0, 0.7], lid: 1.1, raise: 0.2 });
    old.arm('l', { to: [7, -21, 25], pole: [1, -0.5, -0.2], pose: 'hold', back: [0.7, 0.2, 0.8], dir: [-0.6, 0.35, 0.7] }).arm('r', { to: [-7, -21, 25], pole: [-1, -0.5, -0.2], pose: 'hold', back: [-0.7, 0.2, 0.8], dir: [0.6, 0.35, 0.7] });
    suit.stand({ x: -34, z: 126, ry: F - 0.34, head: [0.02, -0.02, 0.03] }).face({ look: [0.05, 0.42], lid: 1.0, frown: 0.55 });
    suit.arm('l', { to: [17, -44, 8], pole: [1, -0.2, -0.6], pose: 'hold' }).arm('r', { to: [6, -7, 21], pole: [-1, -0.7, 0], pose: 'hold', back: [-0.2, 0.1, 1], dir: [0.75, 0.62, 0.1] });
    cour.stand({ x: 27, z: 160, ry: F + 0.2, head: [0.04, 0.02, -0.04] }).face({ look: [0, 0.62], lid: 1.15 });
    cour.arm('l', { to: [16, -26, 24], pole: [1, -0.8, 0], pose: 'grip', back: [1, 0.1, 0.4], dir: [-0.5, 0.2, 0.8] }).arm('r', { to: [-16, -26, 24], pole: [-1, -0.8, 0], pose: 'grip', back: [-1, 0.1, 0.4], dir: [0.5, 0.2, 0.8] }); w.hold(cour, P.box, M4(0, -30, 30));
    girl.stand({ x: -20, z: 166, ry: F + 1.25, head: [0.1, 0.42, 0.02] }).face({ look: [0, -0.8], lid: 0.55 });
    girl.arm('l', { to: [5, -13, 25], pole: [1, -0.8, 0], pose: 'hold', back: [0.4, 0, 1], dir: [-0.4, 0.8, 0.3] }).arm('r', { to: [-14, -44, 6], pole: [-1, -0.2, -0.6], pose: 'hold' }); w.hold(girl, P.phone, M4(2, -5, 27, -0.5, Math.PI, 0));
    // his own coat, his lanyard, his hand on its way in
    const inn = ss(-0.9, 1.7, t); big.only('coat', 'lapel', 'strap', 'card', 'arm_r'); w.tone(big.parts.coat, ['#1f272f', '#12181e', '#0a0d11']); w.tone(big.parts.lapel, ['#46525d', '#1f272f', '#0d1115']); big.stand({ x: 0, y: -9, z: 58, ry: 0, lean: [0.0, 0, 0], breath: br });
    big.arm('r', { to: [mix(-15, -1, inn), mix(4, -7, inn), mix(24, 18, inn)], pole: [-1, -0.6, 0.35], pose: 'rest', back: [-0.15, 0.85, 0.5], dir: [1, mix(-0.05, -0.3, inn), mix(-0.25, -0.5, inn)], off: 0.5 });
    return { a: lamp(-16, 50), text: { lines: ['YOU JUST MET', 'YOUR KILLER.'], y: 630, size: 98, lead: 116 } };
  } },
  // ------------------------------------------------ the man who'd said sorry
  him: { dur: 3, frame(w, t) {
    const { A, L } = w, big = A.big, br = gasp(t, 0.95); w.hide(); big.root.visible = true; L.show('24', 1); L.open(0);
    eyes(w, { at: [8, 152, 134], to: [4, 145 + br, 30], fov: 60, t, shake: 1 });
    big.stand({ x: 2, z: 32, ry: 0.12, lean: [0.24, 0, 0.03], breath: br, head: [-0.12, 0.2, 0.06] }).face({ look: [0.35, 0.1], keep: 0, lid: 0.82, worry: 0.9, raise: 0.2, open: 0.5 * (0.6 + 0.4 * br), teeth: 0 });
    big.arm('r', { to: [8, -17 + sin(t * 9) * 0.7, 15.5], pole: [-1, -0.55, 0.3], pose: 'fist', back: [-0.2, 0.5, 1], dir: [1, -0.2, -0.5], off: -1 }).arm('l', { to: [47, -52, -12], pole: [1, 0.35, -0.5], pose: 'grip', back: [0.5, 1, 0.2], dir: [0.8, -0.5, -0.4] });
    return { a: lamp(-34, 74) };
  } },
  // ------------------------------------------------ the hands on the coat
  grab: { dur: 2, frame(w, t) {
    const { A, L, P } = w; w.hide(); L.show('18', 1); L.open(0); for (const k of ['big', 'red', 'suit', 'cour']) A[k].root.visible = true; const q = sin(t * 11) * 0.8 + sin(t * 17 + 1) * 0.5, br = gasp(t, 0.8);
    eyes(w, { at: [3, 160, 116], to: [1 + q * 0.4, 146, 50], fov: 64, t: t * 3, shake: 1.6, roll: 0.05 });
    A.big.stand({ x: 6, z: 22, ry: -0.05, lean: [0.02, 0, 0.04 + q * 0.01], breath: br, head: [0.3, -0.05, 0.16] }).face({ lid: 1, worry: 1, raise: 0.6, open: 0.6, look: [-0.3, -0.1], teeth: 0 });
    // his hand is up between us, with something in it
    A.big.arm('r', { to: [3 + q * 0.6, 157 + q, 62], world: true, pole: [-1, -0.7, 0.1], pose: 'hold', back: [-0.75, 0.25, 0.6], dir: [0.15, 1, 0.12], off: 0.5 }).arm('l', { to: [34, -20, 20], pole: [1, -0.6, 0], pose: 'claw', back: [0.3, 0.2, 1], dir: [-0.2, 1, 0.3] });
    w.dark(P.puffer, 1); w.inHand(A.big, 'r', P.puffer, M4(0.4, 7.4, -2.6, 0, 0, PI / 2)); P.puffer.matrix.multiply(new THREE.Matrix4().makeRotationY(-PI / 2));
    const W = A.big.wrist('r'), E = A.big.elbow('r'), ax = W.clone().sub(E).normalize(), p = (k) => W.clone().addScaledVector(ax, k).toArray();
    // our own two arms, round his wrist
    A.red.stand({ x: 3, z: 124, y: 2, ry: F, lean: [0.08, 0, 0] }).only('arms'); A.red.grasp('r', { at: p(-3), axis: ax.toArray(), back: [0.62, 0.3, 0.8], r: 5.2, pole: [0.9, -1, 0.1] }).grasp('l', { at: p(-12), axis: ax.toArray(), back: [-0.6, 0.35, 0.8], r: 6.0, pole: [-0.9, -1, 0.1] });
    // the others: a hand on the lapel, a hand on the shoulder
    A.suit.stand({ x: -48, z: 78, ry: F - 0.7, lean: [0.1, 0, 0], head: [0.3, 0.1, 0] }).face({ frown: 1, open: 0.7, look: [0.3, 0], lid: 1 }); A.suit.arm('l', { to: [-14, 146, 46], world: true, pole: [-0.4, -1, 0.4], pose: 'claw', dir: [0.6, 0.5, -0.6], back: [-0.2, 0.5, 0.9] }).arm('r', { to: [-20, -30, 10], pose: 'fist' });
    A.cour.stand({ x: 50, z: 72, ry: F + 0.8, lean: [0.1, 0, 0], head: [-0.2, 0.1, 0] }).face({ frown: 0.8, open: 0.4, lid: 1 }); A.cour.arm('r', { to: [26, 150, 44], world: true, pole: [0.5, -1, 0.3], pose: 'claw', dir: [-0.65, 0.4, -0.6], back: [0.2, 0.6, 0.8] }).arm('l', { to: [20, -30, 10], pose: 'fist' });
    return { a: lamp(-14, 70) };
  } },
};
