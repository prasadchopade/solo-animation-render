// THREE LIES · the shots, in film order. Every time comes from the voices (mouths.js), so a moved pause moves the picture with it.
// A shot: { id, def, from, pose(t, d) → what STAGE.shoot wants (stepped on threes), print(t, state, O, d) → fire, words, rain (on ones) }
(() => {
  const { person, cast, watch, POSE } = RIG, { RX, RY, RZ, mul, apply } = CAST, V = window.MOUTHS || {}, S = window.SETS, D2 = STAGE.def;
  const at = (id, w) => { if (w == null) return V[id].t0; const q = window.WORDS.filter((x) => x.p === id); return q[w].t0; }, end = (id) => V[id].t1;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), E = (u) => { u = cl(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => E((t - a) / (b - a)), lin = (t, a, b) => cl((t - a) / (b - a));
  const mix = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], u)) : a + (b - a) * u);
  // keys: [[time, value, 'snap'?], …], eased from one to the next; values are numbers or arrays
  const K = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return mix(ks[i - 1][1], ks[i][1], E((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]))); return ks[ks.length - 1][1]; };
  const talk = (t, ids, rest = [0, 0, 0, 0], k = 1) => { const d = Math.floor(t * 10 + 1e-4); for (const id of [].concat(ids)) { const m = V[id], v = m && m.v[d - m.d0]; if (v && t < m.t1) return [cl(v[0] * .92 * k), rest[1] * .55, rest[2] * .5 + v[1] * .38, rest[3] * .5 + v[2] * .62]; } return rest; };
  const blink = (t, lid, ts) => { for (const b of ts) { const a = t - b; if (a >= -.001 && a < .1) return [lid[0] * .30, lid[1] * .30, lid[2] * .7, lid[3]]; if (a >= .1 && a < .2) return [.02, .02, .1, 0]; } return lid; };

  // a lie burning: line i (0 is nearest the hand), from t0, for dur; mask: the lines still there (1, 2, 4)
  const lie = (t, t0, dur, i, dir, mask) => { const f = lin(t, t0, t0 + dur); return t < t0 ? { b: [0, 0, 0, mask], k: 0, f: 0, on: 0 } : f < 1 ? { b: [i + 1, f, dir, mask], k: Math.min(1, .55 + 4 * f) * (f > .93 ? (1 - f) / .07 * .6 + .4 : 1), f, on: 1, i, dir } : { b: [0, 0, 0, mask & ~(1 << i)], k: 0, f: 1, on: 0, age: t - t0 - dur, i, dir }; };
  const hotAt = (h, L, lift = .25) => CAST.linePoint(h, L.i, L.dir < 0 ? 1 - L.f : L.f, lift);
  // the fire itself, its sparks, and the smoke after. returns the flame's place on the page
  const fire = (O, cam, h, L, t, d, o = {}) => {
    if (L.on) { const q = FIRE.wrist(O, cam, h, L.i, L.f, L.dir, t + (o.ph || 0), L.k, o.size || 1.7, o.core || 1.2); FIRE.sparks(O, [q[0], q[1]], t, t - 1.2, t + .01, o.n || 26, o.s || 150, o.seed || 3); return q; }
    if (L.age != null && o.smoke !== 0) { const P = CAST.linePoint(h, L.i, .5, .02), p = STAGE.project(cam, P), px = 540 / (cam.fov * p[2]) * (h.s || 1); FIRE.smoke(O, p[0] + (o.dx || 0), p[1] - px * .05, px * (o.ss || .34), L.age, d, cl(1.15 - L.age * (o.fade ?? .5)), o.lean ?? .35); }
    return null;
  };
  const flick = (t) => .92 + .08 * FIRE.ns(t * 14, 4);

  // words. say: [[from, lines], …] each stays until the next, the last until `to`
  const say = (O, t, list, to, o = {}) => { let cur = null; for (const q of list) if (t >= q[0] - .04) cur = q; if (!cur || t >= to || !cur[1]) return; const p = { ...o, ...(cur[2] || {}) }; LETTERS.block(O, cur[1], p.x ?? 540, p.y ?? 300, p.h || 78, { align: p.al || 'c', seed: p.seed || 5 + cur[1].join('').length, halo: p.halo ?? 25, lead: p.lead || 1.30, plate: p.plate, pad: p.pad }); };
  const tag = (O, s, x, y, h = 46, al = 'l') => LETTERS.block(O, [].concat(s), x, y, h, { align: al, seed: 21 + s.length, plate: 1, pad: 20, lead: 1.3 });

  const CU = (o = {}) => { const k = o.dark || 1; return { cam: { ro: [o.x || 0, o.y ?? -1.05, 14], ta: [o.x || 0, o.ty ?? -1.25, 0], fov: o.fov || .185, roll: o.roll || 0 }, key: { p: [-6.5 * k, 5, 9], I: 1.2, k: 10 }, rim: { p: [7 * k, 3, -4], I: 1.1 }, hs: o.hs || 17 }; };
  const WR = { lw: .034, gap: .175 };                                    // three thin lines
  const list = [], shot = (o) => list.push(o);

  // ================================================================ 1 · the girl
  D2('girl', { heads: [PEOPLE.girl], hands: [{ tendon: 0, knuckles: 0 }], bodies: [{ kind: 'pinafore', arms: 0, sw: 1.15, chest: .92, collar: 0 }], ...S.bar() });
  const T1 = { a: end('girl') + .22, up: at('first', 4) - .15 };
  const girlHand = (t) => ({ at: [-.10, -1.06 + .02 * Math.sin(t * 3), 2.0], s: .66, rol: -.98, pit: -.05, yaw: .20, chub: 1, lw: .044, gap: .165, turn: 0, arm: [3.0, .31, .42, .80], pose: { side: 1, curl: [[1.05, 1.35, .7], [1.1, 1.4, .7], [1.15, 1.4, .7], [1.2, 1.3, .7]], thumb: [.40, .95, .45, .5], spread: [.05, .01, -.03, -.08] } });
  const girlLie = (t) => lie(t, -.42, 1.62, 0, -1, 7);
  shot({ id: 'girl', def: 'girl', from: 0, pose(t) {
    const h = girlHand(t), L = girlLie(t), R = mul(mul(RZ(-h.rol), RX(-h.pit)), RY(h.yaw)), bc = apply(R, [.20, .78, .27]).map((v, i) => h.at[i] + v * h.s), Rb = mul(R, mul(RZ(-2.02), RY(.10))), col = (j) => [Rb[0][j], Rb[1][j], Rb[2][j], 0];
    const dn = seg(t, T1.a, T1.a + .25) * (1 - seg(t, T1.up, T1.up + .2));                                   // down to the wrist, then up at us
    return { cam: { ro: [0, -.24, 7.6], ta: [0, -.28, 0], fov: .162 }, key: { p: [-2.9, 1.7, 7.8], I: 1.18, k: 12 }, rim: { p: [5, 2.5, -3], I: 1.1 }, hot: { p: L.on ? hotAt(h, L, .16) : [0, 0, 0], I: L.on ? .72 : 0 }, hs: 17,
      heads: [{ at: [.03, -.02, 0], yaw: -.08 - .06 * dn, pit: -.04 - .13 * dn, rol: .06 + .05 * dn, mouth: talk(t, 'girl', mix([0, .05, -.05, .1], [0, .42, 0, 0], seg(t, T1.up, T1.up + .3))), brow: mix([.30, .30, 0, .85], [.5, .5, 0, .2], dn), lid: blink(t, [1, 1, .95 - .2 * dn, 0].map((v, i) => (i < 2 ? v - .16 * dn : v)), [T1.a + .02, T1.up - .02]), gaze: [.02 - .03 * dn, -.30 * dn], dark: 1 }],
      hands: [h], bodies: [{ at: [.03, -1.22, -.2], sw: 1.15 }], u: { bar: [[...bc, .345], col(0), col(1), col(2)] } };
  }, print(t, st, O, d) {
    const L = girlLie(t), h = st.hands[0]; fire(O, st.cam, h, L, t, d, { ph: 2.3, lean: .95, dx: 24, fade: .75 });
    if (t < T1.up - .05) { LETTERS.block(O, ['IN THIS WORLD YOU GET'], 540, 296, 50, { align: 'c', seed: 3, halo: 13 }); LETTERS.block(O, ['THREE LIES'], 540, 380, 128, { align: 'c', seed: 5, halo: 15 }); }
    return { burn: [L.b], hot: L.on ? flick(t) : 0 };
  } });

  // ================================================================ 2 · the church
  D2('altar', { heads: [PEOPLE.vicar, PEOPLE.groom, PEOPLE.bride], bodies: [{ kind: 'cassock', arms: 0 }, { kind: 'suit', bow: 2, arms: 0 }, { kind: 'gown', arms: 0 }], ...S.altar() });
  shot({ id: 'vicar', def: 'altar', from: at('vicar') - .16, pose(t) {
    const q = at('vicar', 2) - .1, u = seg(t, q, q + .2);
    const C = cast(person({ eye: [0, 0, 0], hs: 1.28, yaw: -.10 * u, pit: -.20 * (1 - u) - .05, by: 0, face: { mouth: talk(t, 'vicar', [0, -.15, 0, 0], .72), brow: [.15 + .5 * u, .15 + .3 * u, .2, 0], lid: [.45 + .35 * u, .45 + .35 * u, .5, 0], gaze: [-.38 * u, -.40 * (1 - u) - .16 * u] } }),
      person({ eye: [-2.05, -1.35, 2.6], hs: 1.22, yaw: Math.PI + .30, by: Math.PI + .2, face: {} }), person({ eye: [2.45, -2.05, 2.4], hs: 1.12, yaw: Math.PI - .30, by: Math.PI - .2, face: {} }));
    return { cam: { ro: [0, -.6, 14], ta: [0, -.72, 0], fov: .178 }, key: { p: [-5, 5, 9], I: 1.2, k: 10 }, rim: { p: [0, 6, -8], I: 1.5 }, hs: 17, ...C, u: { bk: [0, -2.45, 1.7, 0] } };
  }, print(t, st, O) { say(O, t, [[at('vicar'), ['IS THERE', 'ANYONE ELSE?']]], 99, { h: 80 }); } });

  D2('groom', { heads: [PEOPLE.groom], hands: [{}], bodies: [{ kind: 'suit', bow: 2, cuff: 1 }], ...S.wall() });
  const groomLie = (t) => lie(t, at('groom') + .30, .80, 0, 1, 7);
  shot({ id: 'groom', def: 'groom', from: at('groom') - .05, pose(t) {
    const L = groomLie(t), u = seg(t, at('groom') + .42, at('groom') + .65), P = person({ eye: [-.45, 0, 0], hs: 1.28, yaw: -.05 + .24 * u, pit: .02, rol: -.05, by: .05, L: { down: 1 }, R: { w: [1.42, -1.92, 1.5], palm: [-.12, .05, 1], pole: [.5, -1, .1], pose: { ...POSE.flat }, cuff: .85, s: 1.12, ...WR }, face: { mouth: talk(t, 'groom', [.10 * (1 - u), .95 - .35 * u, .35, 0]), brow: [.5 + .3 * u, .5 + .3 * u, 0, .5 * u], lid: [.9, .9, .5, 0], gaze: [.42 * u, -.18 * u], dark: 1 } });
    return { ...CU({ ty: -1.1 }), hot: { p: L.on ? hotAt(P.hands[0], L) : [0, 0, 0], I: L.on ? 1.3 : 0, f: .30 }, ...cast(P), u: { wl: [3.0, 0, -.6, .6] } };
  }, print(t, st, O, d) { const L = groomLie(t); fire(O, st.cam, st.hands[0], L, t, d, { size: 1.9, n: 30, s: 170 }); say(O, t, [[at('groom'), ['NO.']]], 99, { h: 130, x: 770, y: 330 }); return { burn: [L.b], hot: L.on ? flick(t) : 0 }; } });

  D2('crowd', { ...S.crowd(), steps: 130, shadowSteps: 26, sMin: .05, sMax: 1.2 });
  shot({ id: 'crowd', def: 'crowd', from: at('groom') + 1.12, pose(t) { const a = at('groom') + 1.52; return { cam: { ro: [0, 4.4, 15], ta: [0, 2.0, -5], fov: .215 }, key: { p: [-9, 13, 14], I: 1.25, k: 9 }, rim: { p: [9, 10, -14], I: 1 }, hs: 14, far: 60, u: { cr: [-.78, .82, lin(t, a, a + .32), .05] } }; }, print() { return {}; } });

  D2('bride', { heads: [PEOPLE.bride], hands: [{}], bodies: [{ kind: 'gown', cloth: 2 }], ...S.wall() });
  const EYE = [.12, 0, 0], brideLie = (t) => lie(t, at('fine') + .48, 1.0, 1, -1, 6);
  const wristPose = (o = {}) => watch(EYE, [-.30, 3.05, 2.35], { ...WR, ...o });
  shot({ id: 'bride', def: 'bride', from: at('fine') - .30, pose(t) {
    const L = brideLie(t), dn = seg(t, at('second') + .1, at('second') + .35), P = person({ eye: EYE, hs: 1.26, yaw: .10 - .18 * dn, pit: -.02 - .12 * dn, rol: .05, by: 0, sw: 1.4, L: { down: 1 }, R: wristPose({ pose: { ...POSE.loose, wr: [.10, 0] } }), face: { mouth: talk(t, 'fine', [0, 1.0 - .75 * dn, .45 * (1 - dn), 0]), brow: [.55 - .3 * dn, .55 - .3 * dn, 0, .35], lid: blink(t, [.86 - .3 * dn, .86 - .3 * dn, .45, .15 * (1 - dn)], [at('fine') - .12, at('fine') + 1.0]), gaze: [.28 * (1 - dn) * seg(t, at('fine') + .55, at('fine') + .75), -.42 * dn], dark: 1 } });
    return { ...CU({}), hot: { p: L.on ? hotAt(P.hands[0], L) : [0, 0, 0], I: L.on ? 1.3 : 0, f: .26 }, ...cast(P), u: { wl: [3.0, 0, .5, .6] } };
  }, print(t, st, O, d) { const L = brideLie(t); fire(O, st.cam, st.hands[0], L, t, d, { size: 1.9, n: 30, s: 170, seed: 5 }); say(O, t, [[at('fine'), ["I'M FINE."]]], at('second') - .05, { h: 104 }); return { burn: [L.b], hot: L.on ? flick(t) : 0 }; } });

  // ================================================================ 3 · the last one, and her cuff
  D2('steps', { heads: [PEOPLE.her], hands: [{}, {}], bodies: [{ kind: 'coat', cuff: 0 }], ...S.house() });
  shot({ id: 'steps', def: 'steps', from: at('keep') - .12, pose(t) {
    const a = at('any'), pull = seg(t, at('keep') + .75, at('keep') + 1.35), gone = seg(t, a + .75, a + 1.05), lk = K(t, [[a + .35, 0], [a + .6, -.62], [a + 1.25, -.62], [a + 1.55, .60]]), cf = .62 * (1 - pull);
    const W = wristPose({ pose: { ...POSE.loose, wr: [.10, 0] }, cuff: cf, s: 1.12 }), cu = [W.w[0] + .72 + cf * .75, W.w[1] + .02, W.w[2] - .10];       // the edge of the sleeve
    const P = person({ eye: EYE, hs: 1.26, yaw: lk, pit: -.20 + .20 * seg(t, a + .3, a + .55), rol: .03, by: 0, L: { w: mix([-1.1, -5.4, 1.5], [cu[0] - .98, cu[1] - .62, cu[2] + .62], seg(t, at('keep') + .38, at('keep') + .66) * (1 - gone)), palm: [.30, -.20, -1], pole: [-1, -.75, .15], pose: { ...POSE.pinch, side: 1 }, cuff: .02, s: 1.05 }, R: W, face: { mouth: [0, -.1, -.1, 0], brow: [.05, .05, .25, 0], lid: blink(t, [.92, .92, .5, 0], [at('keep') + 1.42, a + .52, a + 1.35]), gaze: [lk * .7, -.26 * (1 - seg(t, a + .25, a + .45))], dark: lk > .1 ? 1 : lk < -.1 ? -1 : 1 } });
    P.hands.reverse(); return { ...CU({}), wet: .5, ...cast(P), u: { hz: [27, 0, 0, 5.0], hy: 1.2 }, far: 60 };
  }, print(t, st, O) { say(O, t, [[at('any'), ["DETECTIVES", "AREN'T SUPPOSED", 'TO HAVE ANY']]], 99, { h: 66, y: 292 }); return { burn: [[0, 0, 0, 4], [0, 0, 0, 0]], rain: [1, -.10, 15.2, 26] }; } });

  // ================================================================ 4 · the stopwatch
  D2('dial', { hands: [{}], ...S.dialHall(), steps: 130, shadowSteps: 30, sMin: .04, sMax: 1.2, light: `float gobo(vec3 p){ float d=length((p-vec3(.5,2.,0.)).xz*vec2(1.,.8)); return p.z<-5.?.55:smoothstep(12.,5.,d); }` });
  const HCAM = { ro: [1.0, 9.6, 30], ta: [1.0, 4.55, 0], fov: .165 };
  const inCam = (c) => { const w = RIG.nrm(RIG.sub(c.ta, c.ro)), u = RIG.nrm(RIG.cross(w, [0, 1, 0])), v = RIG.cross(u, w), n = w.map((x) => -x); return { p: (x, y, d) => c.ro.map((q, i) => q + w[i] * d + u[i] * x + v[i] * y), B: [0, 1, 2].map((i) => [u[i], v[i], n[i]]), u, v, n }; };
  const dialShot = (id, from, dh, text, o = {}) => shot({ id, def: 'dial', from, pose(t) {
    const pr = o.press(t), c = inCam(HCAM), y = .12 - .02 * pr - (o.rise ? 1.9 * Math.pow(1 - lin(t, from - .02, from + .26), 2) : 0), tilt = -.10, Rt = mul(c.B, mul(RZ(tilt), RX(.10))), col = (j) => [Rt[0][j], Rt[1][j], Rt[2][j], 0], Rh = mul(c.B, mul(RZ(.62), mul(RX(0), RY(-.12))));
    return { cam: HCAM, key: { p: [-9, 17, 16], I: 1.45, k: 9 }, rim: { p: [9, 13, -7], I: 1.1 }, hs: 15, far: 70,
      hands: [{ at: c.p(.74, y - 1.12, 10.35), s: 1.50, rot: Rh, pose: { side: 1, curl: [[.30, 1.25, .85], [.32, 1.22, .85], [.36, 1.20, .85], [.44, 1.15, .8]], thumb: [.10 + .05 * pr, .46 - .10 * pr, .10, -.25], spread: [.07, .02, -.04, -.10] }, arm: [3.4, .27, .37, .74], ...WR }], u: { dl: [[...c.p(-.10, y, 10), .72], col(0), col(1), col(2)], dh: dh(t), press: pr, sheetZ: .8 } };
  }, print(t, st, O) { text(O, t); return { burn: [[0, 0, 0, 0]] }; } });
  const T4 = at('minute') - .16;
  dialShot('dial', T4, (t) => Math.floor(Math.max(0, t - T4 - .3) * 5) / 300, (O, t) => say(O, t, [[at('minute'), ['A MURDER TAKES ME', 'ABOUT A MINUTE']]], 99, { h: 62, y: 292 }), { rise: 1, press: (t) => (t > T4 + .06 && t < T4 + .32 ? 1 : 0) });

  // ================================================================ 5 · the hall
  D2('hall3', { heads: [PEOPLE.nephew, PEOPLE.doctor, PEOPLE.maid], hands: [{}, {}, {}], bodies: [{ kind: 'suit', legs: 'trousers', mitt: [1, 0], sw: 1.6 }, { kind: 'suit', bow: 3, legs: 'trousers', mitt: [1, 0], sw: 1.75, chest: 1.46, waist: 1.46, depth: 1.15 }, { kind: 'dress', legs: 'skirt', mitt: [1, 0], sw: 1.4, chest: 1.12, waist: .92 }], ...S.hall(true), steps: 120, shadowSteps: 34, sMin: .05, sMax: 1.4,
    light: `float gobo(vec3 p){ float d=length((p-vec3(-.6,9.6,0.)).xy*vec2(1.,.82)); float wall=p.z<-5.?smoothstep(12.5,6.5,length((p-vec3(1.6,11.,0.)).xy)):1.; return smoothstep(13.5,7.,d)*wall; }` });
  const HX = [-3.05, .12, 3.10], HY = [13.3, 12.45, 12.0], HZ = [0, .9, .2];
  const row = (up, o = {}) => {                                        // up: how far each arm has come up, 0..1
    const e = HX.map((x, i) => [x, HY[i], HZ[i]]), W = [[-.10, 3.55, 1.85], [-.35, 4.55, 2.05], [-.05, 3.75, 1.85]], poses = [{ ...POSE.fist, wr: [.05, 0] }, { ...POSE.loose, wr: [.34, -.05] }, { ...POSE.grip, wr: [.55, .1] }];
    const arm = (i) => { const w = watch(e[i], W[i], { lw: .062, gap: .185, pose: poses[i] }), dn = [e[i][0] + 1.75, e[i][1] - 7.6, e[i][2] + .6], u = E(up[i]); return { ...w, w: mix(dn, w.w, u), palm: mix([-.6, .1, -.5], w.palm, u), pole: mix([.6, 0, -1], w.pole, u), cuff: seg(up[i], .55, 1) }; };
    return cast(person({ eye: e[0], hs: 1.28, yaw: .12, rol: -.04, by: .05, sw: 1.6, L: { down: 1 }, R: arm(0), face: { mouth: [0, -.35, -.2, .1], brow: [.7, .35, .15, .6], lid: [1, 1, .8, 0], gaze: [.42, .02], ...(o.n || {}) }, ...(o.nh || {}) }),
      person({ eye: e[1], hs: 1.28, yaw: -.02, pit: -.03, rol: .06, by: 0, sw: 1.75, L: { down: 1 }, R: arm(1), face: { mouth: [0, .7, .1, 0], brow: [.35, .35, 0, .5], lid: [.72, .72, .55, .3], gaze: [.02, .02], ...(o.d || {}) }, ...(o.dh || {}) }),
      person({ eye: e[2], hs: 1.22, yaw: -.18, pit: -.10, rol: -.05, by: -.05, sw: 1.4, L: { down: 1 }, R: arm(2), face: { mouth: [0, -.35, -.2, 0], brow: [.2, .2, .35, 1], lid: [.9, .9, .6, 0], gaze: [-.30, -.18], ...(o.m || {}) }, ...(o.mh || {}) }));
  };
  const HALL = { cam: { ro: [.6, 9.6, 30], ta: [.25, 10.05, 0], fov: .152 }, key: { p: [-8.5, 17.5, 15], I: 1.42, k: 9 }, rim: { p: [9, 15, -7], I: 1.0 }, hs: 15, far: 70, u: { sheetZ: 11.5 } };
  const T5 = at('up') - .14;
  shot({ id: 'hall', def: 'hall3', from: T5, pose(t) { const a = at('up') + .42; return { ...HALL, ...row([lin(t, a, a + .5), lin(t, a + .16, a + .75), lin(t, a + .06, a + .6)]) }; },
    print(t, st, O) { LETTERS.block(O, ['SLEEVES UP.'], 540, 292, 104, { align: 'c', seed: 9, plate: 1, pad: 24 }); return { burn: [[0, 0, 0, 7], [0, 0, 0, 0], [0, 0, 0, 1]] }; } });

  D2('police', { heads: [PEOPLE.police], hands: [{}], bodies: [{ kind: 'tunic', cape: 1.5 }], ...S.wall() });
  const T5b = at('up') + 1.42;
  shot({ id: 'police', def: 'police', from: T5b, pose(t) { const u = seg(t, T5b, T5b + .25), P = person({ eye: [-.25, .15, 0], hs: 1.28, yaw: .06, rol: -.06 * u, pit: .04, by: 0, L: { down: 1 }, R: watch([-.25, .15, 0], [.05, 3.15 - .3 * u, 2.4], { ...WR, lw: .042, pose: { ...POSE.fist } }), face: { mouth: [.12, .95, .4, 0], brow: [.7, .7, 0, 0], lid: blink(t, [.95, .95, .45, .2], [T5b + .45]), gaze: [0, 0], dark: 1 } }); return { ...CU({ ty: -.95 }), ...cast(P), u: { wl: [3.2, .75, -.4, .5] } }; }, print() { return { burn: [[0, 0, 0, 7]] }; } });

  // ================================================================ 6 · the nephew, the doctor, the maid
  D2('nephew', { heads: [PEOPLE.nephew], hands: [{}], bodies: [{ kind: 'suit' }], ...S.wall() });
  shot({ id: 'nephew', def: 'nephew', from: at('kill1') - .06, pose(t) {
    const n = at('no1'), look = seg(t, n + .75, n + .95) * (1 - seg(t, n + 1.55, n + 1.7)), sm = seg(t, n + 1.6, n + 1.8);
    const P = person({ eye: EYE, hs: 1.28, yaw: .10 - .10 * look, pit: .05 - .13 * look, rol: -.05, by: .05, sw: 1.6, L: { down: 1 }, R: wristPose({ pose: { ...POSE.fist, wr: [.05, 0] } }), face: { mouth: talk(t, 'no1', [0, -.25 + .75 * sm, -.15, 0]), brow: [.45 + .25 * sm, .30 - .2 * sm, .1, .3 * (1 - sm)], lid: blink(t, [.85 - .25 * look, .85 - .25 * look, .6, .2 * sm], [n - .42, n + 1.5]), gaze: [-.05, -.44 * look], dark: 1 } });
    return { ...CU({}), ...cast(P), u: { wl: [3.2, .8, .2, .5] } };
  }, print(t, st, O) { const n = at('no1'); tag(O, 'THE NEPHEW', 96, 1440); say(O, t, [[at('kill1'), ['DID YOU', 'KILL HIM?']], [n - .06, ['NO.'], { h: 118 }]], n + 1.3, { h: 80 }); return { burn: [[0, 0, 0, 7]] }; } });

  D2('doctor', { heads: [PEOPLE.doctor], hands: [{}], bodies: [{ kind: 'suit', bow: 3, sw: 1.75, chest: 1.46, waist: 1.46, depth: 1.15 }], ...S.wall() });
  const doc = (t, o) => person({ eye: EYE, hs: 1.28, by: 0, sw: 1.75, rol: .05, L: { down: 1 }, R: wristPose({ pose: { ...POSE.loose, wr: [.30, -.05] }, ...(o.w || {}) }), ...o });
  shot({ id: 'doc1', def: 'doctor', from: at('none') - .08, pose(t) {
    const gl = seg(t, at('want') + .75, at('want') + .95) * (1 - seg(t, at('want') + 1.5, at('want') + 1.7));      // he looks at her cuff
    return { ...CU({}), ...cast(doc(t, { yaw: -.04 + .05 * gl, pit: -.02 - .05 * gl, face: { mouth: [0, .62, .1, 0], brow: [.35, .35, 0, .5], lid: blink(t, [.80, .80, .55, .25], [at('none') + .7, at('want') + 1.6]), gaze: [.28 * gl, -.36 * gl], dark: 1 } })), u: { wl: [3.2, .8, .2, .5] } };
  }, print(t, st, O) { tag(O, 'THE DOCTOR', 96, 1440); if (t > at('none') + .1) say(O, t, [[at('none') + .1, ['NO LINES LEFT:', "CAN'T LIE"]]], 99, { h: 70 }); return { burn: [[0, 0, 0, 0]] }; } });
  D2('ask', { heads: [PEOPLE.her], bodies: [{ kind: 'coat', cuff: 0 }], ...S.wall() });
  shot({ id: 'ask', def: 'ask', from: at('kill2') - .10, pose(t) { const a = at('kill2'), u = seg(t, a - .1, a + .15);
    return { ...CU({ fov: .160 - .010 * lin(t, a - .1, end('kill2')), ty: -.80, y: -.7, dark: -1 }), wet: .4, ...cast(person({ eye: [.05, 0, 0], hs: 1.28, yaw: -.16 + .06 * u, pit: .03 - .04 * u, rol: -.03, by: -.1, L: { down: 1 }, R: { down: 1 }, face: { mouth: talk(t, 'kill2', [0, -.10, -.1, 0]), brow: [.10, .02 + .15 * u, .30, 0], lid: blink(t, [.80, .80, .5, .12], [a + .72]), gaze: [-.06, -.02], dark: -1 } })), u: { wl: [3.2, .8, -.2, .5] } }; },
    print(t, st, O) { say(O, t, [[at('kill2'), ['DID YOU', 'KILL HIM?']]], 99, { h: 84 }); return {}; } });
  shot({ id: 'doc2', def: 'doctor', from: at('eight') - .10, pose(t) {
    const w = window.WORDS.filter((x) => x.p === 'eight'), tn = w[9].t0, a = end('eight') - .45, u = seg(t, a, a + .35), z = lin(t, at('eight') - .1, at('maid1'));
    return { ...CU({ fov: .165 - .018 * z, ty: -.72 + .14 * z, y: -.7 }), ...cast(doc(t, { yaw: -.03 + .50 * u, pit: -.02 - .05 * u, rol: .05 + .03 * u, w: { cuff: 1 }, face: { mouth: talk(t, 'eight', [0, .42 + .2 * u, .05, 0]), brow: [.3 + .2 * u, .3 + .2 * u, .05, .4 + .3 * u], lid: blink(t, [.80, .80, .55, .2], [at('eight') + .9, tn - .15]), gaze: [.50 * u, -.08 * u], dark: 1 } })), u: { wl: [3.2, .8, .2, .5] } };
  }, print(t, st, O) { const w = window.WORDS.filter((x) => x.p === 'eight'); say(O, t, [[at('eight'), ['I GIVE HIM', 'HIS DROPS']], [w[5].t0, ['EVERY NIGHT', 'AT EIGHT.']], [w[9].t0, ['TONIGHT, I…']]], 99, { h: 84 }); return { burn: [[0, 0, 0, 0]] }; } });

  D2('maid', { heads: [PEOPLE.maid], hands: [{}], bodies: [{ kind: 'dress', sw: 1.45 }], ...S.wall() });
  const maidLie = (t) => lie(t, at('maid1') + .42, .95, 0, -1, 1);
  shot({ id: 'maid', def: 'maid', from: at('maid1') - .10, pose(t) {
    const L = maidLie(t), a = at('maid1'), dn = seg(t, a + .75, a + .95), P = person({ eye: EYE, hs: 1.24, yaw: -.12 + .10 * dn, pit: .06 - .16 * dn, rol: -.04, by: -.05, sw: 1.45, L: { down: 1 }, R: wristPose({ pose: { ...POSE.fist, wr: [.10, .05] } }), face: { mouth: talk(t, 'maid1', [.28 * dn, -.35, -.25, .15 * dn], 1.15), brow: [.6, .6, .15, 1], lid: [1.05, 1.05, .8, 0].map((v, i) => (i < 2 ? v - .2 * dn : v)), gaze: [-.10 * (1 - dn), -.40 * dn], dark: 1 } });
    return { ...CU({}), hot: { p: L.on ? hotAt(P.hands[0], L) : [0, 0, 0], I: L.on ? 1.6 : 0, f: .22 }, ...cast(P), u: { wl: [3.2, .8, .2, .5] } };
  }, print(t, st, O, d) { const L = maidLie(t); fire(O, st.cam, st.hands[0], L, t, d, { size: 2.2, n: 40, s: 200, seed: 9 }); tag(O, 'THE MAID', 96, 1440); say(O, t, [[at('maid1'), ["IT WASN'T ME!"]]], 99, { h: 92 }); return { burn: [L.b], hot: L.on ? flick(t) : 0 }; } });
  shot({ id: 'turn', def: 'hall3', from: at('maid1') + 1.42, pose(t) { const a = at('maid1') + 1.42, u = seg(t, a + .05, a + .35), v = seg(t, a + .15, a + .45); return { ...HALL, ...row([1, 1, 1], { n: { gaze: [.44, -.05], brow: [.8, .8, 0, .2], mouth: [.20 * u, 0, -.1, .2], dark: 1 }, nh: { yaw: .12 + .62 * u }, d: { gaze: [.44, -.10], mouth: [0, .35, 0, 0], dark: 1 }, dh: { yaw: -.02 + .66 * v }, m: { gaze: [-.1, -.42], mouth: [.35, -.3, -.2, .2], lid: [.8, .8, .7, 0] }, mh: { yaw: -.10, pit: -.24 } }) }; },
    print(t, st, O, d) { const h = st.hands[2]; fire(O, st.cam, h, { age: t - at('maid1') - 1.37 + .5, i: 0, on: 0 }, t, d, { ss: .75, fade: .2 }); return { burn: [[0, 0, 0, 7], [0, 0, 0, 0], [0, 0, 0, 0]] }; } });
  const T9 = at('sec51') - .22; dialShot('dial2', T9, (t) => (t < T9 + .16 ? 50.4 : 51) / 60, (O, t) => say(O, t, [[at('sec51'), ['FIFTY-ONE', 'SECONDS.']]], 99, { h: 76 }), { press: (t) => (t > T9 + .1 && t < T9 + .36 ? 1 : 0) });

  // ================================================================ 7 · the car, and what she says
  D2('car', { heads: [PEOPLE.maid], bodies: [{ kind: 'dress', sw: 1.45, arms: 0 }], ...S.window() });
  shot({ id: 'car', def: 'car', from: at('stairs') - .34, pose(t) {
    const a = at('stairs'), u = seg(t, a - .30, a - .04), dn = K(t, [[a + 1.5, 0], [a + 1.72, 1], [a + 2.0, 0]]);
    const C = cast(person({ eye: [-.05, -.42 - .05 * dn, -.75], hs: 1.22, yaw: 1.30 * (1 - u) - .12 * u, pit: -.02 - .08 * dn, rol: -.06, by: .7 - .5 * u, sw: 1.45, face: { mouth: talk(t, 'stairs', [0, -.35, -.2, 0], .7), brow: [.35, .35, .1, 1], lid: blink(t, [.95, .95, .65, 0], [a + 1.35, a + 2.6]), gaze: [-.02, -.02 - .32 * dn], dark: 1 } }));
    return { cam: { ro: [0, -.8, 15], ta: [0, -1.0, 0], fov: .200 }, key: { p: [-3.2, 2.2, 13], I: 1.2, k: 10 }, rim: { p: [4, 7, 2], I: 1.4 }, hs: 16, ...C, far: 60 };
  }, print(t, st, O) { O.save(); LETTERS.block(O, ['POLICE'], 540, 1352, 118, { align: 'c', seed: 31, w: .19 }); O.restore(); say(O, t, [[at('stairs'), ["I'M SORRY ABOUT", 'THE STAIRS.']], [at('stairs', 5), ['I ALWAYS WASH', 'THEM AT SIX.']]], 99, { h: 66, y: 290 }); return { rain: [1, -.10, 17.2, 26] }; } });

  D2('think', { heads: [PEOPLE.her], bodies: [{ kind: 'coat', cuff: 0 }], ...S.house() });
  shot({ id: 'think', def: 'think', from: at('nine') - .16, pose(t) {
    const a = at('nine'), w = at('wet'), nar = seg(t, a + .75, a + 1.0), tr = seg(t, w + 1.05, w + 1.4), z = lin(t, a - .16, end('wet') + .3);
    const P = person({ eye: [-.75, 0, 0], hs: 1.28, yaw: -.30 + .30 * nar + .95 * tr, pit: -.02, rol: .03, by: .1 * tr, L: { down: 1 }, R: { down: 1 }, face: { mouth: [0, -.12, -.15, .1], brow: [.1, .1 + .3 * nar, .3 + .2 * nar, 0], lid: blink(t, [.78 - .16 * nar, .78 - .16 * nar, .5, .2 * nar], [a + .3, w + 1.0]), gaze: [-.25 + .25 * nar + .42 * seg(t, w + .85, w + 1.0), 0], dark: tr > .15 ? 1 : -1 } });
    return { ...CU({ fov: .185 - .02 * z, ty: -1.0 + .25 * z }), wet: .5, ...cast(P), u: { hz: [27, 1, 1, 3.4], hy: 1.9 }, far: 60 };
  }, print(t, st, O) { say(O, t, [[at('nine'), ['HE FELL AT NINE.'], { h: 76 }], [at('wet'), ['SO WHO TOLD HER', 'THEY WERE STILL WET?']]], 99, { h: 58 }); return { rain: [1, -.10, 15.2, 26] }; } });

  // ================================================================ 8 · before the police came
  D2('flash', { heads: [PEOPLE.maid, PEOPLE.doctor], hands: [{}, {}], bodies: [{ kind: 'dress', sw: 1.45, arms: 0 }, { kind: 'suit', bow: 3, sw: 1.75, chest: 1.46, waist: 1.46, depth: 1.15 }], ...S.bottleWall() });
  const flash = (t, cam, lo = 0) => {
    const a = at('blame'), up = seg(t, a + 1.35, a + 1.6), nod = K(t, [[a + 1.9, 0], [a + 2.05, 1], [a + 2.25, 0]]), H = [1.15, .30, 2.0], hold = [1.22, -2.62 - lo, 3.9];
    const C = cast(person({ eye: [-1.25, -.55, -.5], hs: 1.22, yaw: .42, pit: .10 + .06 * up, rol: .03, by: .2, sw: 1.45, face: { mouth: [.05, -.4, -.2, 0], brow: [.4, .4, .1, 1], lid: blink(t, [.95, .95, .7, 0], [a + .7, a + 2.7]), gaze: [.30, .22], dark: 1 } }),
      person({ eye: H, hs: 1.30, yaw: Math.PI + .86, pit: -.10 - .06 * nod, by: Math.PI + .10, sw: 1.75, R: { w: [-.66, -2.36, 1.30], palm: [-.2, -1, -.2], pole: [-.4, -1, .5], pose: { ...POSE.rest }, cuff: 0, s: 1.10 }, L: { w: hold, palm: [-.15, .35, 1], pole: [1, -.35, .15], pose: { ...POSE.grip }, cuff: .05, s: 1.12 }, face: { dark: -1 } }));
    const sw = .06 * Math.sin(Math.floor(t / .3 + 1e-4) * .3 * 2.1), R = mul(RZ(Math.PI - .28 + sw), RX(.05)), col = (j) => [R[0][j], R[1][j], R[2][j], 0]; C.hands.reverse();
    return { cam, key: { p: [-7, 5, 10], I: 1.2, k: 10 }, rim: { p: [7, 4, -4], I: 1.2 }, hs: 17, ...C, u: { wl: [3.6, .8, -.6, .6], bo: [[.52, -2.80 - lo, 4.50, .90], col(0), col(1), col(2)] } };
  };
  // the word on the label, upside down like the bottle
  const label = (O, st) => { const b = st.u.bo[0], p = STAGE.project(st.cam, [b[0], b[1] - .02, b[2] + .48 * b[3]]), up = [st.u.bo[2][0], st.u.bo[2][1]], px = 540 / (st.cam.fov * p[2]) * b[3]; O.save(); O.translate(p[0], p[1]); O.rotate(Math.atan2(up[0], up[1])); LETTERS.block(O, ['DROPS'], 0, px * .02, px * .235, { align: 'c', seed: 17, fill: '#0f0', w: .2 }); O.restore(); };
  shot({ id: 'flash', def: 'flash', from: at('blame') - .40, pose: (t) => flash(t, { ro: [.1, -.2, 16], ta: [.1, -1.10, 0], fov: .212 }), print(t, st, O) {
    label(O, st); tag(O, 'BEFORE THE POLICE CAME', 540, 292, 52, 'c'); say(O, t, [[at('blame') + .2, ["YOU MUSTN'T", 'BLAME YOURSELF.']], [at('blame', 4), ['ANYONE CAN LEAVE', 'A STEP WET.']]], 99, { h: 56, y: 380 }); return { burn: [[0, 0, 0, 0], [0, 0, 0, 0]] }; } });
  shot({ id: 'bottle', def: 'flash', from: at('house') - .08, pose(t) { const z = lin(t, at('house') - .1, end('house') + .3); return flash(t, { ro: [.50, -4.1, 16], ta: [.55, -4.32 - .05 * z, 4], fov: .122 - .010 * z }, 1.45); }, print(t, st, O) {
    label(O, st); const p = STAGE.project(st.cam, [.36, -5.40, 4.50]), a = t - end('house') + .42, y = p[1] + 1500 * Math.max(0, a) * Math.max(0, a); if (a > 0 && a < .8) { for (const [c, m] of [['#0f0', 1.7], ['#f00', 1]]) { O.save(); O.fillStyle = c; O.beginPath(); O.moveTo(p[0], y - 34 * m); O.lineTo(p[0] + 13 * m, y); O.lineTo(p[0], y + 14 * m); O.lineTo(p[0] - 13 * m, y); O.closePath(); O.fill(); O.restore(); } }
    say(O, t, [[at('house'), ['THE OLD MAN HAD', 'LEFT HIM THE HOUSE.']]], 99, { h: 62 }); return { burn: [[0, 0, 0, 0], [0, 0, 0, 0]] }; } });

  // ================================================================ 9 · yes or no
  D2('two', { heads: [PEOPLE.her, PEOPLE.doctor], bodies: [{ kind: 'coat', cuff: 0 }, { kind: 'suit', bow: 3, sw: 1.75, chest: 1.46, waist: 1.46, depth: 1.15 }], ...S.wall() });
  shot({ id: 'two', def: 'two', from: at('yesno') - .20, pose(t) {
    const a = at('yesno'), lean = seg(t, at('yesno', 4) - .2, at('yesno', 4) + .1), C = cast(person({ eye: [-1.42 + .18 * lean, -.30, .3], hs: 1.26, yaw: 1.12, pit: .02, by: .95, bp: .04 * lean, L: { down: 1 }, R: { down: 1 }, face: { mouth: talk(t, 'yesno', [0, -.1, -.1, 0]), brow: [.05, .05, .45, 0], lid: blink(t, [.80, .80, .5, .1], [a + 1.05]), gaze: [.12, .05], dark: 1 } }),
      person({ eye: [1.52, .12, -.2], hs: 1.30, yaw: -1.02, pit: -.03, by: -.85, sw: 1.75, L: { down: 1 }, R: { down: 1 }, face: { mouth: [0, .55, .1, 0], brow: [.3, .3, 0, .4], lid: blink(t, [.72, .72, .55, .3], [a + 1.6]), gaze: [-.10, -.02], dark: -1 } }));
    return { ...CU({ ty: -1.15 }), wet: .45, ...C, u: { wl: [3.4, .85, 0, .6] } };
  }, print(t, st, O) { say(O, t, [[at('yesno'), ['YES OR NO, DOCTOR.']], [at('yesno', 4), ['DID YOU KILL HIM?']]], 99, { h: 67 }); return {}; } });
  shot({ id: 'sleeve', def: 'doctor', from: at('sleeve') - .10, pose(t) { const a = at('sleeve'), dn = K(t, [[a - .1, 0], [a + .12, 1], [a + .75, 1], [a + .95, 0]]);
    return { ...CU({ fov: .160, ty: -.70, y: -.7 }), ...cast(doc(t, { yaw: -.06, pit: -.01 - .06 * dn, rol: .06, face: { mouth: talk(t, 'sleeve', [0, .85, .15, 0]), brow: [.4, .4, 0, .35], lid: blink(t, [.74, .74, .55, .35], [a + .7]), gaze: [-.05, -.34 * dn], dark: 1 } })), u: { wl: [3.2, .8, .2, .5] } }; },
    print(t, st, O) { say(O, t, [[at('sleeve'), ['SLEEVES UP,', 'INSPECTOR.']]], 99, { h: 88 }); return { burn: [[0, 0, 0, 0]] }; } });

  D2('cuff', { heads: [PEOPLE.her, PEOPLE.nephew], hands: [{}], bodies: [{ kind: 'coat', cuff: 0 }, { kind: 'suit', arms: 0 }], ...S.wall() });
  shot({ id: 'cuff', def: 'cuff', from: end('sleeve') + .06, pose(t) {
    const i = at('insp'), go = seg(t, i + 1.10, i + 1.95), tn = seg(t, i + .95, i + 1.45), e = [-.70 - 5.2 * go * go, 0 + .06 * Math.sin(go * 9), .3 - 1.4 * go], ey = seg(t, i - .55, i - .35);
    const C = cast(person({ eye: e, hs: 1.28, yaw: .02 - 1.75 * tn, pit: -.02 - .10 * K(t, [[i - .5, 0], [i - .3, 1], [i + .5, 1], [i + .7, 0]]), by: -1.5 * tn, L: { down: 1 }, R: watch(e, [.05, 3.05 + 1.6 * tn, 2.35 - 1.6 * tn], { pose: { ...POSE.fist }, cuff: 0, s: 1.12, r2: .34 }), face: { mouth: [0, -.1, -.1, 0], brow: [.05, .05, .35, 0], lid: blink(t, [.82, .82, .5, 0], [i + .55]), gaze: [0, -.30 * K(t, [[i - .5, 0], [i - .3, 1], [i + .5, 1], [i + .7, 0]])], dark: tn > .2 ? -1 : 1 } }),
      person({ eye: [1.75, .62, -2.3], hs: 1.28, yaw: -.42 - .3 * tn, pit: -.12 + .10 * tn, by: -.2, face: { mouth: talk(t, 'insp', [0, -.2, -.1, 0]), brow: [.75, .5, .1, .3], lid: [.85, .85, .6, 0], gaze: [-.42, -.42 * ey * (1 - tn)], dark: -1 } }));
    return { ...CU({}), wet: .45, ...C, u: { wl: [4.6, .85, .4, .6] } };
  }, print(t, st, O) { say(O, t, [[at('insp'), ['INSPECTOR?']]], at('insp') + 1.35, { h: 84 }); return { burn: [[0, 0, 0, 0]] }; } });

  // ================================================================ 10 · he's awake
  D2('door', { heads: [PEOPLE.police], hands: [{}], bodies: [{ kind: 'tunic', cape: 1.7 }], ...S.door() });
  const T17 = at('awake') - .34, dcam = { ro: [0, -.6, 16], ta: [0, -.72, 0], fov: .212 };
  shot({ id: 'door', def: 'door', from: T17, pose(t) {
    const a = at('awake'), op = 1.95 * (1 - Math.pow(1 - lin(t, T17 + .05, T17 + .26), 3)), inn = E(lin(t, T17 + .12, T17 + .45)), br = Math.sin((t - a) * 9) * .05, e = [.05, -.35 + .40 * inn + br, -6.6 + 6.8 * inn], up = seg(t, at('awake', 3) - .25, at('awake', 3));
    const P = person({ eye: e, hs: 1.28, yaw: .02, pit: .03, rol: .04, by: 0, br: .02, L: { down: 1 }, R: watch(e, [.10, 3.55 - .75 * up, 1.9 + .5 * up], { ...WR, lw: .042, pose: { ...POSE.fist }, cuff: 1 }), face: { mouth: talk(t, 'awake', [.35, .95, .4, 0], 1.1), brow: [.9, .9, 0, 0], lid: blink(t, [1, 1, .5, .15], [a + 1.0, a + 1.9]), gaze: [0, 0], dark: 1 } });
    const hit = t >= T17 + .10 && t < T17 + .22 ? .035 : t < T17 + .32 && t >= T17 + .22 ? -.018 : 0;      // the bang shakes the page
    return { cam: { ...dcam, roll: hit }, key: { p: [-5, 5, 11], I: 1.2, k: 9 }, rim: { p: [5, 5, -9], I: 1.6 }, hs: 17, wet: .5, ...cast(P), u: { dr: [2.15, 2.75, op, 1.9] }, far: 60 };
  }, print(t, st, O) { say(O, t, [[at('awake'), ["HE'S AWAKE, DOCTOR!"]], [at('awake', 3), ['HE WANTS HIS DROPS!']]], 99, { h: 64 }); return { burn: [[0, 0, 0, 7]], rain: [1, -.10, 19.5, 30] }; } });
  shot({ id: 'copwrist', def: 'police', from: end('awake') + .12, pose(t) { const e = [-.25, .15, 0], P = person({ eye: e, hs: 1.28, yaw: .05, by: 0, L: { down: 1 }, R: watch(e, [.05, 2.85, 2.4], { ...WR, lw: .042, pose: { ...POSE.fist } }), face: { mouth: [.2, .9, .4, 0], brow: [.8, .8, 0, 0], lid: [1, 1, .5, 0], dark: 1 } }), z = lin(t, end('awake') + .1, at('whole')); return { ...CU({}), cam: { ro: [.30, -1.9, 12], ta: [.42, -2.55, 2.4], fov: .135 - .012 * z }, ...cast(P), u: { wl: [3.2, .75, -.4, .5] } }; }, print() { return { burn: [[0, 0, 0, 7]] }; } });

  shot({ id: 'slip', def: 'doctor', from: at('whole') - .14, pose(t) {
    const b = end('whole'), sh = seg(t, b + .18, b + .32), op = K(t, [[b + .62, 0], [b + .82, .55], [b + 1.10, .42], [b + 1.28, 0]]), z = seg(t, b + .1, b + 2.2), lo = seg(t, b + 1.35, b + 1.55);
    return { ...CU({ fov: .160 - .022 * z, ty: -.70 + .22 * z, y: -.7 }), ...cast(doc(t, { yaw: .10 * (1 - sh) - .02 * sh, pit: .02 - .05 * lo, rol: .05 * (1 - sh), face: { mouth: t < b ? talk(t, 'whole', [0, .55, .1, 0]) : [op, .55 * (1 - sh) - .28 * sh, -.1 * sh, .25 * sh], brow: mix([.3, .3, 0, .4], [.75, .75, .1, .55], sh), lid: mix([.74, .74, .55, .3], [1.12, 1.12, .8, 0], sh).map((v, i) => (i < 2 ? v - .22 * lo : v)), gaze: [.20 * (1 - sh), -.36 * lo], dark: 1 } })), u: { wl: [3.2, .8, .2, .5] } };
  }, print(t, st, O) { say(O, t, [[at('whole'), ["HE'S HAD THE", 'WHOLE BOTTLE.']]], end('whole') + .75, { h: 80 }); return { burn: [[0, 0, 0, 0]] }; } });

  // ================================================================ 11 · a minute ago
  D2('yard', { heads: [PEOPLE.her, PEOPLE.police], hands: [{}], bodies: [{ kind: 'coat', legs: 'boots', sw: 1.50, chest: 1.16, waist: .98, hip: 1.25, len: 7.6, mitt: [1, 0], cuff: 0 }, { kind: 'tunic', legs: 'trousers', cape: .4, arms: 0, sw: 1.75, chest: 1.4, waist: 1.25, cuff: 0 }], ...S.yard(), steps: 110, shadowSteps: 30, sMin: .05, sMax: 3 });
  const T20 = at('drops') - 1.36, yardLie = (t) => lie(t, at('drops') + .45, 1.75, 2, -1, 4);
  shot({ id: 'yard', def: 'yard', from: T20, pose(t) {
    const a = at('drops'), L = yardLie(t), br = seg(t, a - .55, a - .15), eye = [-.75, 12.55 + .05 * br, 0], q = seg(t, end('drops') + .1, end('drops') + .5), trn = seg(t, end('drops') + .05, end('drops') + .3), run = lin(t, end('drops') + .25, end('drops') + 1.45);
    const C = cast(person({ eye, hs: 1.42, yaw: -.74, pit: .05 + .04 * br * (1 - q), rol: -.05, by: -1.25, bp: -.02, sw: 1.50, L: { down: 1 }, R: { w: [.98, 7.25, .75], palm: [.75, .1, .65], pole: [1, .15, .75], pose: { ...POSE.fist, wr: [0, 0] }, cuff: .82, s: 1.20, lw: .058, gap: .19, turn: -.9 }, face: { mouth: talk(t, 'drops', [.12 * br * (1 - q), 0, 0, 0], 1.15), brow: mix([.15, .15, .1, 0], [.5, .5, 0, .1], br * (1 - q)), lid: blink(t, [1, 1, .6, 0].map((v, i) => (i < 2 ? v - .2 * q : v)), [T20 + .5, end('drops') + .3]), gaze: [-.10, .02], dark: -1 } }),
      person({ eye: [-9.4 - 11 * run * run, 13.1 + .5 * Math.abs(Math.sin((t - end('drops')) * 11)) * (run > 0 ? 1 : 0), -30], hs: 1.35, yaw: -2.55 + .95 * trn, by: -2.7 + 1.1 * trn, br: -.10 * trn, sw: 1.75 })), h = C.hands[0];
    return { cam: { ro: [.7, 8.6, 21.6], ta: [1.0, 9.15, 0], fov: .262 }, key: { p: [-22, 13.5, 19], I: 1.15, k: 10 }, rim: { p: [-20, 20, -26], I: 1.3 }, hot: { p: L.on ? hotAt(h, L, .30) : [0, 0, 0], I: L.on ? 7.5 : 0, f: .10 }, hs: 13, wet: .5, ...C, u: { feet: [5.15, 6.7, -3.7, 1.42], car: [-24, 0, -112, .35] }, far: 130 };
  }, print(t, st, O, d) { const L = yardLie(t), a = at('drops'), q = fire(O, st.cam, st.hands[0], L, t, d, { size: 2.4, core: 1.7, n: 46, s: 250, seed: 9, ph: .7, ss: .5 });
    if (t < a - .02) tag(O, 'A MINUTE AGO', 540, 300, 92, 'c'); say(O, t, [[a, ['HE WANTS', 'HIS DROPS!'], { al: 'l', x: 78 }]], end('drops') + .35, { h: 88, seed: 13 }); return { burn: [L.b], hot: L.on ? flick(t) : 0, rain: [1, -.10, 22.8, 34], rainO: q ? [q[0], q[1], 560, 0] : [0, 0, 0, 0] }; } });

  // ================================================================ 12 · frame 0 again
  D2('freed', { heads: [PEOPLE.maid, PEOPLE.police], bodies: [{ kind: 'dress', sw: 1.45, arms: 0, cape: .35 }, { kind: 'tunic', arms: 0 }], ...S.house() });
  shot({ id: 'freed', def: 'freed', from: at('maam') - .62, pose(t) {
    const a = at('maam'), u = seg(t, a - .34, a - .1), C = cast(person({ eye: [-1.12, -.62, .5], hs: 1.22, yaw: .55 * (1 - u) + .12 * u, pit: .12 * (1 - u), rol: .03, by: .2, sw: 1.45, face: { mouth: [0, -.05 + .2 * u, -.1, 0], brow: [.5, .5, 0, .75], lid: blink(t, [.95, .95, .65, .1], [a + 1.15]), gaze: [.36 * (1 - u) - .04 * u, .22 * (1 - u)], dark: 1 } }),
      person({ eye: [1.02, .38, -.7], hs: 1.28, yaw: -.55 * (1 - u) - .10 * u, pit: -.12 * (1 - u), rol: -.04, by: -.2, face: { mouth: talk(t, 'maam', [0, .25, 0, 0]), brow: [.3 + .3 * u, .3 + .3 * u, 0, .5], lid: blink(t, [.88, .88, .5, .1], [a + .9]), gaze: [-.34 * (1 - u), -.24 * (1 - u)], dark: -1 } }));
    return { ...CU({ fov: .212, ty: -.62, y: -.6 }), wet: .5, ...C, u: { hz: [27, 0, 0, -6.4], hy: 1.2 }, far: 60 };
  }, print(t, st, O) { say(O, t, [[at('maam'), ['YOU ALL RIGHT,', 'INSPECTOR?']]], 99, { h: 70 }); return { rain: [1, -.10, 17.0, 26] }; } });

  D2('last', { heads: [PEOPLE.her], hands: [{}], bodies: [{ kind: 'coat', arms: 0 }] });
  shot({ id: 'last', def: 'last', from: end('maam') - .10, pose(t) {
    const n = at('no'), op = K(t, [[n - .52, 0], [n - .38, .38], [n - .18, .30], [n - .06, 0]]), up = seg(t, n - .62, n - .42), h = { at: [-.10, -1.06, 2.0], s: .64, rol: -.98, pit: -.05, yaw: .20, ...WR, turn: 0, arm: [3.0, .27, .38, .74], pose: { side: 1, ...POSE.fist } };
    return { cam: { ro: [0, -.24, 7.6], ta: [0, -.28, 0], fov: .162 }, key: { p: [-2.9, 1.7, 7.8], I: 1.18, k: 12 }, rim: { p: [5, 2.5, -3], I: 1.2 }, hs: 17, wet: .4, hands: [h], bodies: [{ at: [.03, -1.28, -.2], s: .82 }],
      heads: [{ at: [.03, -.02, 0], s: 1, yaw: -.08, pit: -.10 + .07 * up, rol: .06, mouth: t < n - .03 ? [op, .25 * op, .1, 0] : talk(t, 'no', [0, -.05, -.05, 0]), brow: mix([0, 0, .1, .25], [.16, .16, 0, .6], up), lid: blink(t, [.66 + .24 * up, .66 + .24 * up, .5, 0], [n + .62]), gaze: [.02, -.26 * (1 - up)], dark: 1 }] };
  }, print(t, st, O, d) { const h = st.hands[0], n = at('no'); fire(O, st.cam, h, { age: t - at('maam') + 1.2, i: 1, on: 0 }, t, d, { ss: .40, fade: .04, lean: .85, dx: 34 }); say(O, t, [[n, ['NO.']]], 99, { h: 128 }); return { burn: [[0, 0, 0, 0]], rain: [1, -.10, 8.6, 18] }; } });

  window.SHOTS = list; window.SHOT = Object.fromEntries(list.map((s) => [s.id, s]));
})();
