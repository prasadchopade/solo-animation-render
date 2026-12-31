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
    const { A, P, L, N } = w, br = gasp(t + 0.25, 1.2); w.hide(); L.show('30', 1); L.open(0); L.lampOff(1);
    eyes(w, { at: [0, 177, 40], to: [0, 160, 190], fov: 84, t, breath: br * 1.6, shake: 1.1 });
    const { red, old, suit, cour, girl, big } = A; for (const a of [red, old, suit, cour, girl]) a.root.visible = true;
    red.stand({ x: 2, z: 110, ry: F + 0.02, head: [0, -0.1, 0.03] }).face({ look: [0, 0.6], lid: 1.12, raise: 0.35, worry: 0.8, corner: -0.12, open: 0.3, teeth: 0 });
    red.arm('l', { to: [20, -47, 5], pole: [1, -0.2, -0.6], pose: 'rest', back: [1, 0, 0.3] }).arm('r', { to: [-20, -47, 5], pole: [-1, -0.2, -0.6], pose: 'rest', back: [-1, 0, 0.3] });
    old.stand({ x: 34, z: 124, ry: F + 0.36, head: [0, -0.12, -0.05] }).face({ look: [0, 0.68], lid: 1.08, raise: 0.25 }); knitting(w, old, 0);
    suit.stand({ x: -36, z: 128, ry: F - 0.34, head: [0.02, -0.02, 0.03] }).face({ look: [0.05, 0.42], lid: 1.0, frown: 0.5 });
    suit.arm('l', { to: [17, -44, 8], pole: [1, -0.2, -0.6], pose: 'hold' }).arm('r', { to: [3, -13, 21], pole: [-1, -0.8, 0], pose: 'hold', back: [-0.3, 0.1, 1], dir: [0.7, 0.68, 0.05] });
    cour.stand({ x: 24, z: 162, ry: F + 0.16, head: [0.04, -0.04, -0.03] }).face({ look: [0, 0.6], lid: 1.12, raise: 0.15 }); boxed(w, cour);
    girl.stand({ x: -15, z: 164, ry: F + 0.72, head: [0.05, 0.36, 0.02] }).face({ look: [0, -0.85], lid: 0.5 }); phoning(w, girl);
    // his own coat, his hand on its way in
    const inn = ss(-1.7, 1.5, t); big.only('coat', 'zip', 'arm_r'); big.stand({ x: 0, y: -16, z: 60, ry: 0, lean: [0.0, 0, 0], breath: br });
    big.arm('r', { to: [mix(-15, -2, inn), mix(4, -7, inn), mix(25, 19, inn)], pole: [-1, -0.6, 0.35], pose: 'rest', back: [-0.15, 0.85, 0.5], dir: [1, mix(-0.05, -0.3, inn), mix(-0.25, -0.55, inn)], off: 0.5 });
    return { a: lamp(-16, 50), fill: [0.8, 0.05, -0.6], rim: [-0.9, -0.2, 0.3], text: { lines: ['ONE OF THESE FIVE', 'WILL KILL YOU.'], y: 628, size: 82, lead: 98, x: 536 } };
  } },
  // ------------------------------------------------ the man who'd said sorry
  him: { dur: 3, frame(w, t) {
    const { A, L } = w, big = A.big, br = gasp(t, 0.95); w.hide(); big.root.visible = true; L.show('24', 1); L.open(0);
    eyes(w, { at: [8, 153, 138], to: [4, 146 + br, 30], fov: 60, t, shake: 1 });
    big.stand({ x: 4, z: 32, ry: 0.14, lean: [0.24, 0, 0.03], breath: br, head: [-0.2, 0.16, 0.06] }).face({ look: [0.3, 0.05], keep: 0, lid: 0.86, worry: 1, raise: 0.25, open: 0.5 * (0.6 + 0.4 * br), teeth: 0, sweat: 1 });
    big.arm('r', { to: [5, -19 + sin(t * 9) * 0.7, 20], pole: [-1, -0.55, 0.3], pose: 'fist', back: [-0.2, 0.5, 1], dir: [1, -0.2, -0.6], off: -1 }).arm('l', { to: [49, -54, -10], pole: [1, 0.35, -0.5], pose: 'grip', back: [0.5, 1, 0.2], dir: [0.8, -0.5, -0.4] });
    return { a: lamp(-30, 78), fill: [-0.8, 0.05, 0.6] };
  } },
  // ------------------------------------------------ the hands on the coat
  grab: { dur: 2, frame(w, t) {
    const { A, L, P } = w; w.hide(); L.show('18', 1); L.open(0); for (const k of ['big', 'suit', 'cour']) A[k].root.visible = true; const q = sin(t * 11) * 0.8 + sin(t * 17 + 1) * 0.5, br = gasp(t, 0.8);
    eyes(w, { at: [2, 159, 130], to: [0 + q * 0.4, 150, 40], fov: 68, t: t * 3, shake: 1.6, roll: 0.04 });
    A.big.stand({ x: 17, z: 34, ry: -0.16, lean: [0.02, 0, 0.05 + q * 0.01], breath: br, head: [-0.5, -0.02, 0.1] }).face({ lid: 1.1, worry: 1, raise: 0.6, open: 0.9, look: [-0.7, 0.25], teeth: 0, sweat: 1 });
    // his hand is up between us, away from him, with something in it
    A.big.arm('r', { to: [-8 + q * 0.6, 160 + q, 80], world: true, pole: [-0.55, -1, 0.75], pose: 'hold', back: [-0.25, 0.1, 1], dir: [-0.05, 1, 0.0], off: 0.5 }).arm('l', { to: [32, -20, 24], pole: [1, -0.6, 0], pose: 'claw', back: [0.3, 0.2, 1], dir: [-0.2, 1, 0.3] });
    w.dark(P.puffer, 1); w.inHand(A.big, 'r', P.puffer, M4(0.6, 8.6, -2.9, 0, 0, PI / 2)); P.puffer.matrix.multiply(new THREE.Matrix4().makeRotationY(PI / 2));
    const W = A.big.wrist('r'), E = A.big.elbow('r'), ax = W.clone().sub(E).normalize(), p = (k) => W.clone().addScaledVector(ax, k).toArray();
    // our own two arms, round his wrist
    A.red.stand({ x: 1, z: 128, y: -2, ry: F, lean: [0.06, 0, 0] }).only('arms'); A.red.grasp('r', { at: p(-1), axis: ax.toArray(), back: [0.5, 0.2, 0.9], r: 5.0, pole: [1, -0.9, 0.1] }).grasp('l', { at: p(-10), axis: ax.toArray(), back: [-0.3, 0, 1], r: 6.6, pole: [-0.9, -1, 0.1] });
    // the others: a hand flat on his chest, a hand on his arm
    A.suit.stand({ x: -62, z: 66, ry: F - 1.0, lean: [0.1, 0, 0], head: [0.3, 0.1, 0] }).face({ frown: 1, open: 0.7, look: [0.3, 0], lid: 1 }); A.suit.arm('l', { to: [-20, 141, 42], world: true, pole: [-0.4, -1, 0.4], pose: 'claw', dir: [0.7, 0.25, -0.65], back: [-0.2, 0.4, 0.9] }).arm('r', { to: [-20, -30, 10], pose: 'fist' });
    A.cour.stand({ x: 60, z: 74, ry: F + 0.95, lean: [0.1, 0, 0], head: [-0.2, 0.1, 0] }).face({ frown: 0.8, open: 0.4, lid: 1 }); A.cour.arm('r', { to: [35, 141, 46], world: true, pole: [0.5, -1, 0.3], pose: 'claw', dir: [-0.75, 0.3, -0.6], back: [0.2, 0.5, 0.85] }).arm('l', { to: [20, -30, 10], pose: 'fist' });
    return { a: lamp(-22, 112), fill: [-0.35, 0.05, 0.95] };
  } },
};
// ---- what each of them is holding
function knitting(w, a, t, o = {}) {                                      // two needles, the sock hanging off them; the needles have stopped
  a.arm('l', { to: [9.5, -15, 23], pole: [1, -0.6, -0.1], pose: 'hold', back: [0.9, 0.3, 0.5], dir: [-0.55, 0.5, 0.6], off: 0.6 }).arm('r', { to: [-9.5, -15, 23], pole: [-1, -0.6, -0.1], pose: 'hold', back: [-0.9, 0.3, 0.5], dir: [0.55, 0.5, 0.6], off: 0.6 });
  const { P } = w; P.n1.rotation.set(-0.12, 0, 0.5 + sin(t * 3) * 0.02); P.n1.position.set(-1.0, 6.4, 1.6); P.n2.rotation.set(-0.12, 0, -0.5); P.n2.position.set(1.0, 6.4, 0.6); P.sock.position.set(0, 1.2, 1.2); w.hold(a, P.knit, M4(0, -11, 28));
}
function boxed(w, a) { a.arm('l', { to: [17, -20, 25], pole: [1, -0.8, 0], pose: 'grip', back: [1, 0.1, 0.4], dir: [-0.5, 0.2, 0.8] }).arm('r', { to: [-17, -20, 25], pole: [-1, -0.8, 0], pose: 'grip', back: [-1, 0.1, 0.4], dir: [0.5, 0.2, 0.8] }); w.hold(a, w.P.box, M4(0, -23, 31)); }
function phoning(w, a) {                                                  // her phone lights her from below
  a.arm('l', { to: [6, -15, 24], pole: [1, -0.8, 0], pose: 'hold', back: [0.5, -0.2, 1], dir: [-0.5, 0.8, 0.25] }).arm('r', { to: [-13, -42, 6], pole: [-1, -0.2, -0.6], pose: 'hold' }); w.hold(a, w.P.phone, M4(1.5, -6.5, 27, 0.62, 0, 0));
  a.root.updateMatrixWorld(true); const g = new THREE.Vector3(1.5, -4, 25).applyMatrix4(a.body.matrixWorld); w.N.U.uGlow.value.set(g.x, g.y, g.z, 26);
}
