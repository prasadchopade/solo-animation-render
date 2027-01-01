// THREE LIES · the rig: say where somebody's eyes and wrists are, and it works out the rest (neck, shoulders, elbows, sleeves).
(() => {
  const { RX, RY, RZ, mul, apply } = CAST;
  const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const len = (a) => Math.hypot(...a), nrm = (a) => { const l = len(a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // two bones: shoulder S → elbow → wrist W, the elbow pushed towards `pole`. If W is out of reach it's pulled in.
  function ik(S, W, a, b, pole) {
    let d = sub(W, S), L = len(d); const m = (a + b) * .995; if (L > m) { W = add(S, d, m / L); d = sub(W, S); L = m; }
    const u = nrm(d), x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)); let n = sub(pole, u.map((v) => v * dot(pole, u))); n = nrm(n);
    return { el: add(add(S, u, x), n, h), W };
  }
  // a hand's rotation from its forearm: fingers carry on along elbow → wrist, the palm faces `palm`
  function handRot(E, W, palm) { const y = nrm(sub(W, E)); let z = nrm(sub(palm, y.map((v) => v * dot(palm, y)))); const x = cross(y, z); return [[x[0], y[0], z[0]], [x[1], y[1], z[1]], [x[2], y[2], z[2]]]; }
  // one person → { head, body, hands }. q: eye, hs (head size), yaw/pit/rol, face {mouth, brow, lid, gaze}, by (body yaw), bp (lean), sw, up/fore (arm bones),
  //   L / R: { w: wrist, palm, pole, pose, cuff 0 (at the wrist) .. 1 (at the elbow), s, lines, chub, bare } or { down: 1, … }
  function person(q) {
    const hs = q.hs || 1.2, by = q.by ?? (q.yaw || 0) * .45, bs = q.bs || 1.20, sw = q.sw || 1.62;
    const Rh = mul(mul(RY(q.yaw || 0), RX(-(q.pit || 0))), RZ(-(q.rol || 0))), nk0 = apply(Rh, [0, -.95, -.12]).map((v) => v * hs);
    const neck = q.neck || add(add(q.eye, nk0), [0, -(q.nk ?? .30) * bs * (hs / 1.2), -.06]);
    const head = { at: q.eye, s: hs, yaw: q.yaw, pit: q.pit, rol: q.rol, ...(q.face || {}) };
    const Rb = mul(mul(RY(by), RX(-(q.bp || 0))), RZ(-(q.br || 0))), arms = [], hands = [];
    ['L', 'R'].forEach((k, i) => {
      const a = q[k], sg = i ? 1 : -1; if (!a) { arms.push(null); return; }
      const S = add(neck, apply(Rb, [sg * (sw - .34), -.80, -.10]).map((v) => v * bs)), up = (q.up || 2.50) * bs, fo = (q.fore || 2.42) * bs;
      let W = a.w, pole = a.pole || apply(Rb, [sg * .5, -1, -.35]);
      if (a.down) { W = add(neck, apply(Rb, [sg * (sw + .10), -5.75, .55]).map((v) => v * bs)); pole = apply(Rb, [sg * .4, 0, -1]); }
      const r = ik(S, W, up, fo, pole), cf = a.cuff ?? (a.down || a.mitt ? 0 : 1), hsz = a.s || .98 * bs;
      const cu = add(r.W, sub(r.el, r.W), a.down ? .02 : .10 + .62 * cf);
      arms.push({ el: r.el, cu, r2: a.r2 || (cf > .5 ? .45 : .33), r1: a.r1 || (cf > .5 ? .45 : .37) });
      if ((!a.down || a.real) && !a.mitt) hands.push({ at: r.W, s: hsz, rot: handRot(r.el, r.W, a.palm || [0, 0, 1]), arm: [len(sub(r.el, r.W)) / hsz, .265, .345, .74], turn: a.turn || 0, lw: a.lw || 0, gap: a.gap || 0, pose: { side: a.side || -sg, ...(a.pose || {}) }, chub: a.chub || 0, ...(a.arm ? { arm: a.arm } : {}) });
    });
    return { head, body: { at: neck, s: bs, yaw: by, pit: q.bp || 0, rol: q.br || 0, sw, arms }, hands };
  }
  // several people → the arrays a scene wants, in order
  const cast = (...ps) => ({ heads: ps.map((p) => p.head), bodies: ps.map((p) => p.body), hands: ps.flatMap((p) => p.hands) });
  // a few poses
  // showing your wrist the way you'd look at a watch: forearm across the chest, the back of it to us. d: [right, down, forward] from the eyes
  const watch = (eye, d, o = {}) => ({ w: [eye[0] + d[0], eye[1] - d[1], eye[2] + d[2]], palm: [0, .10, -1], pole: [1, -.75, .15], pose: { ...POSE.loose, wr: [.12, 0] }, turn: Math.PI, cuff: 1, s: 1.08, ...o });
  // the forearm straight up beside the face, sd = −1 left, 1 right: a fist held up, a wrist flicked, a thumb over the shoulder
  const raise = (e, sd, o = {}) => ({ w: [e[0] + sd * 1.66, e[1] - 1.45, e[2] + 1.25], palm: [-sd * .55, 0, .85], pole: [sd * .55, -1, .25], pose: { ...POSE.fist }, cuff: 1, s: 1.10, ...o });
  // held against the collarbone with the other arm: the mirror of `watch`
  const clutch = (e, d, o = {}) => ({ w: [e[0] + d[0], e[1] - d[1], e[2] + d[2]], palm: [.10, .20, -1], pole: [-1, -.80, .15], pose: { ...POSE.fist, wr: [.12, -.05] }, turn: Math.PI, cuff: 1, s: 1.05, ...o });
  const POSE = {
    show: { curl: [[.30, .45, .3], [.38, .55, .35], [.46, .6, .35], [.52, .6, .35]], thumb: [.72, .42, .3, .3] },
    fist: { curl: [[1.25, 1.55, .8], [1.3, 1.6, .8], [1.35, 1.55, .8], [1.4, 1.45, .8]], thumb: [.35, .95, .5, .7], spread: [.03, 0, -.02, -.05] },
    loose: { curl: [[.45, .7, .4], [.55, .8, .45], [.65, .85, .45], [.7, .85, .5]], thumb: [.6, .55, .3, .35] },
    flat: { curl: [[.06, .08, .05], [.06, .08, .05], [.06, .08, .05], [.08, .1, .05]], thumb: [.62, .20, .15, .1], spread: [.12, .03, -.06, -.16] },
    pinch: { curl: [[.75, .95, .45], [.95, 1.05, .5], [1.05, 1.1, .55], [1.1, 1.1, .55]], thumb: [.42, .98, .15, .15], spread: [.04, .0, -.03, -.08] },
    rest: { curl: [[.42, .30, .15], [.46, .34, .16], [.50, .36, .18], [.54, .38, .2]], thumb: [.80, .30, .15, .2], spread: [.13, .04, -.05, -.15] },
    limp: { curl: [[.55, .50, .25], [.62, .55, .3], [.70, .55, .3], [.78, .55, .3]], thumb: [.42, .45, .2, .2], spread: [.08, .02, -.03, -.08], wr: [1.05, 0] },
    thumbBack: { curl: [[1.25, 1.55, .8], [1.3, 1.6, .8], [1.35, 1.55, .8], [1.4, 1.45, .8]], thumb: [1.05, -.35, -.10, -.10], spread: [.03, 0, -.02, -.05] },
    behind: { curl: [[.10, .16, .10], [.12, .16, .10], [.14, .16, .10], [.18, .18, .10]], thumb: [.05, .62, .10, -.05], spread: [.09, .03, -.04, -.11] },
    grip: { curl: [[.9, 1.0, .5], [.95, 1.05, .5], [1.0, 1.05, .5], [1.05, 1.0, .5]], thumb: [.6, .9, .35, .4] },
  };
  window.RIG = { watch, raise, clutch, ik, handRot, person, cast, POSE, add, sub, len, nrm, cross, dot };
})();
