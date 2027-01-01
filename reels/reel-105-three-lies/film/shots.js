// THREE LIES · the shots, in film order. Every time comes from the voices (mouths.js), so a moved pause moves the picture with it.
// A shot: { id, def, from, pose(t, d) → what STAGE.shoot wants (stepped on threes), print(t, state, O, d) → fire, words, rain (on ones) }
(() => {
  const { person, cast, watch, raise, clutch, POSE } = RIG, { RX, RY, RZ, mul, apply } = CAST, V = window.MOUTHS || {}, S = window.SETS, D2 = STAGE.def, PI = Math.PI;
  const WS = {}; for (const w of window.WORDS) (WS[w.p] = WS[w.p] || []).push(w);
  const at = (id, w) => (w == null ? V[id].t0 : WS[id][Math.min(w, WS[id].length - 1)].t0), end = (id) => V[id].t1;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), E = (u) => { u = cl(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => E((t - a) / (b - a)), lin = (t, a, b) => cl((t - a) / (b - a));
  const mix = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], u)) : a + (b - a) * u);
  const K = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return mix(ks[i - 1][1], ks[i][1], E((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]))); return ks[ks.length - 1][1]; };
  // a turn, the way it's drawn by hand: one drawing halfway with the eyes shut, a hair too far, then there. 0 → 1
  const snap = (t, a) => (t < a - 1e-6 ? 0 : t < a + .1 - 1e-6 ? .42 : t < a + .2 - 1e-6 ? 1.07 : 1), shut = (t, ...as) => as.some((a) => t >= a - 1e-6 && t < a + .1 - 1e-6);
  const said = (t, ids) => { const d = Math.floor(t * 10 + 1e-4); for (const id of [].concat(ids)) { const m = V[id], v = m && m.v[d - m.d0]; if (v && t < m.t1) return { v, w: m.v[d - m.d0 - 1] || v, d }; } return null; };
  const talk = (t, ids, rest = [0, 0, 0, 0], k = 1) => { const q = said(t, ids); return q ? [cl(q.v[0] * .92 * k), rest[1] * .55, rest[2] * .5 + q.v[1] * .38, rest[3] * .5 + q.v[2] * .62] : rest; };
  // somebody talking moves: the head lifts on the open sounds and sways, and the shoulders come with it
  const nod = (t, ids, k = 1) => { const q = said(t, ids); if (!q) return { p: 0, r: 0, y: 0, b: 0 }; const o = q.v[0] * .65 + q.w[0] * .35; return { p: (.060 * o - .018) * k, r: .034 * Math.sin(q.d * .9 + 1) * k, y: (.055 * o) * k, b: .030 * Math.sin(q.d * .9 + .4) * k }; };
  const blink = (t, lid, ts) => { for (const b of ts) { const a = t - b; if (a >= -.001 && a < .1) return [lid[0] * .30, lid[1] * .30, lid[2] * .7, lid[3]]; if (a >= .1 && a < .2) return [.02, .02, .1, 0]; } return lid; };
  const lids = (t, lid, turns, ts = []) => (shut(t, ...turns) ? [.04, .04, .12, 0] : blink(t, lid, ts));

  // a lie burning: line i (0 is nearest the hand), from t0, for dur; mask: the lines still there (1, 2, 4)
  const lie = (t, t0, dur, i, dir, mask) => { const f = lin(t, t0, t0 + dur); return t < t0 ? { b: [0, 0, 0, mask], k: 0, f: 0, on: 0 } : f < 1 ? { b: [i + 1, f, dir, mask], k: Math.min(1, .55 + 4 * f) * (f > .93 ? (1 - f) / .07 * .6 + .4 : 1), f, on: 1, i, dir } : { b: [0, 0, 0, mask & ~(1 << i)], k: 0, f: 1, on: 0, age: t - t0 - dur, i, dir }; };
  const hotAt = (h, L, lift = .25) => CAST.linePoint(h, L.i, L.dir < 0 ? 1 - L.f : L.f, lift);
  const fire = (O, cam, h, L, t, d, o = {}) => {
    if (L.on) { const q = FIRE.wrist(O, cam, h, L.i, L.f, L.dir, t + (o.ph || 0), L.k, o.size || 1.7, o.core || 1.2); FIRE.sparks(O, [q[0], q[1]], t, t - 1.2, t + .01, o.n || 26, o.s || 150, o.seed || 3); return q; }
    if (L.age != null && o.smoke !== 0) { const P = CAST.linePoint(h, L.i, .5, .02), p = STAGE.project(cam, P), px = 540 / (cam.fov * p[2]) * (h.s || 1); FIRE.smoke(O, p[0] + (o.dx || 0), p[1] - px * .05, px * (o.ss || .34), L.age, d, cl(1.15 - L.age * (o.fade ?? .5)), o.lean ?? .35, o.curl ?? 1, o.fat ?? 1, o.tall ?? 1); }
    return null;
  };
  const flick = (t) => .92 + .08 * FIRE.ns(t * 14, 4);

  // words. say: [[from, lines, options?], …] each stays until the next, the last until `to`
  const say = (O, t, list, to, o = {}) => { let cur = null; for (const q of list) if (t >= q[0] - .04) cur = q; if (!cur || t >= to || !cur[1]) return; const p = { ...o, ...(cur[2] || {}) }; LETTERS.block(O, cur[1], p.x ?? 540, p.y ?? 300, p.h || 78, { align: p.al || 'c', seed: p.seed || 5 + cur[1].join('').length, halo: p.halo ?? 31, lead: p.lead || 1.30, plate: p.plate, pad: p.pad }); };
  const tag = (O, s, x, y, h = 46, al = 'l') => LETTERS.block(O, [].concat(s), x, y, h, { align: al, seed: 21 + s.length, plate: 1, pad: 20, lead: 1.3 });

  // the close shot: a long lens, so nobody's hand swells. o: how far it's zoomed (fov at 14 units, the size it was designed at)
  const LENS = 26, CU = (o = {}) => { const k = o.dark || 1; return { cam: { ro: [o.x || 0, o.y ?? -1.05, LENS], ta: [o.x || 0, o.ty ?? -1.25, 0], fov: (o.fov || .185) * 14 / LENS, roll: o.roll || 0 }, key: { p: [-6.5 * k, 5, 9], I: 1.2, k: 10 }, rim: { p: [7 * k, 3, -4], I: 1.1 }, hs: o.hs || 17 }; };
  // the doctor's clothes, and the stethoscope round his neck: a ridge on the shirt, a cut in the black of the coat
  const DOCB = { kind: 'suit', bow: 3, sw: 1.75, chest: 1.46, waist: 1.46, depth: 1.15, extra: `if(gQ>.5&&p.z>.0&&abs(r.x-d)<.004){ vec3 q0=vec3(p.xy,0.); float w0_=.034; float tu=min(sdCap(q0,vec3(-.56,-.16,0.),vec3(-.60,-.80,0.),w0_),sdCap(q0,vec3(-.60,-.80,0.),vec3(-.52,-1.42,0.),w0_)); tu=min(tu,min(sdCap(q0,vec3(.56,-.16,0.),vec3(.62,-.78,0.),w0_),sdCap(q0,vec3(.62,-.78,0.),vec3(.60,-1.02,0.),w0_))); tu=min(tu,min(sdCap(q0,vec3(.60,-1.02,0.),vec3(.44,-1.28,0.),.026),sdCap(q0,vec3(.44,-1.28,0.),vec3(.47,-1.62,0.),.026))); tu=min(tu,min(sdCap(q0,vec3(.60,-1.02,0.),vec3(.78,-1.26,0.),.026),sdCap(q0,vec3(.78,-1.26,0.),vec3(.76,-1.60,0.),.026))); tu=min(tu,min(length(p.xy-vec2(.48,-1.66)),length(p.xy-vec2(.755,-1.64)))-.060); float di=length(p.xy-vec2(-.50,-1.60)); if(tu<0.) ft.x=1.; if(di<.205){ r.y=9.; ft.x=abs(di-.135)<.022||di>.180?1.:0.; } }` };
  // a wrist and nothing else, enormous: its three lines, and nothing happening to them
  const WRIST = (h, z = 0, o = {}) => { const a = CAST.linePoint(h, 0, .5, 0), b = CAST.linePoint(h, 2, .5, 0), c = a.map((v, i) => (v + b[i]) / 2 + (o.d ? o.d[i] : 0)); return { ro: [c[0] * .9, c[1] - .6, 26], ta: c, fov: (.0300 - .0020 * z) * (o.k || 1), roll: o.roll || 0 }; };
  const WR = { lw: .052, gap: .200 }, WALL = { wl: [3.2, .8, .2, .5] }, list = [], shot = (o) => list.push(o);

  // ================================================================ 1 · the girl
  D2('girl', { heads: [PEOPLE.girl], hands: [{ tendon: 0, knuckles: 0, back: 1 }], bodies: [{ kind: 'pinafore', arms: 0, sw: 1.15, chest: .92, collar: 0 }], ...S.bar() });
  const T1 = { a: end('girl') + .20, up: at('first', 4) - .15 };
  // her LEFT arm, across her chest from the right of the picture: so we see the back of the fist, and the thumb's on top, over the bar
  const girlHand = (t, dn) => { const v = window.GV || {}; return { at: [-.10 + (v.dx || 0), -1.06 + (v.dy || 0) + .02 * Math.sin(t * 3) - .05 * dn, 2.0], s: .66, rol: v.rol ?? -.98, pit: -.05, yaw: (v.yaw ?? -.50) + PI, chub: 1, lw: .052, gap: .190, turn: PI + (v.turn ?? .50), arm: [3.0, .31, .42, .80], pose: { side: -1, curl: v.curl || [[1.15, 1.35, .7], [1.2, 1.4, .7], [1.25, 1.4, .7], [1.3, 1.3, .7]], thumb: v.thumb || [.60, .20, .50, .50], spread: [.05, .01, -.03, -.08], wr: v.wr || [0, 0] } }; };
  const girlLie = (t) => lie(t, -.42, 1.62, 0, -1, 7);
  shot({ id: 'girl', def: 'girl', from: 0, pose(t) {
    const dn = snap(t, T1.a) * (1 - snap(t, T1.up)), h = girlHand(t, dn), L = girlLie(t), n = nod(t, 'girl', .8), V = window.GV || {}, bo = V.bo || [-.255, .31, -.20], bc = bo.map((v, i) => h.at[i] + v), Rb = mul(RZ(V.ba ?? -1.04), RY(.12)), col = (j) => [Rb[0][j], Rb[1][j], Rb[2][j], 0];
    return { cam: { ro: [0, -.24, 7.6], ta: [0, -.28, 0], fov: .162 }, key: { p: [-2.9, 1.7, 7.8], I: 1.18, k: 12 }, rim: { p: [5, 2.5, -3], I: 1.1 }, hot: { p: L.on ? CAST.linePoint(h, 0, V.hs ?? .85, V.hl || .50) : [0, 0, 0], I: L.on ? V.hi || 4 : 0, f: V.hf || .40 }, hs: 17,
      heads: [{ at: [.03, -.02 + n.y * .4, 0], yaw: -.08 - .06 * dn, pit: -.04 - .13 * dn + n.p, rol: .06 + .05 * dn + n.r, mouth: talk(t, 'girl', mix([0, .05, -.05, .1], [0, .42, 0, 0], snap(t, T1.up))), brow: mix([.30, .30, 0, .85], [.5, .5, 0, .2], dn), lid: lids(t, [1 - .16 * dn, 1 - .16 * dn, .95 - .2 * dn, 0], [T1.a, T1.up]), gaze: [.02 - .03 * dn, -.30 * dn], dark: 1 }],
      hands: [h], bodies: [{ at: [.03, -1.16, -.2], s: 1.06, sw: 1.15 }], u: { bar: [[...bc, V.bs || .44], col(0), col(1), col(2)] } };
  }, print(t, st, O, d) {
    const L = girlLie(t), h = st.hands[0]; fire(O, st.cam, h, L, t, d, { ph: 2.3, lean: .95, dx: 24, fade: .75, size: 2.3, core: 1.4 });
    { LETTERS.block(O, ['IN THIS WORLD YOU GET'], 540, 296, 50, { align: 'c', seed: 3, halo: 13 }); LETTERS.block(O, ['THREE LIES'], 540, 380, 128, { align: 'c', seed: 5, halo: 15 }); }
    return { burn: [L.b], hot: L.on ? flick(t) : 0 };
  } });

  // ================================================================ 2 · the church
  D2('altar', { heads: [PEOPLE.vicar, PEOPLE.groom, PEOPLE.bride], bodies: [{ kind: 'cassock', arms: 0 }, { kind: 'suit', bow: 2, arms: 0 }, { kind: 'gown', arms: 0 }], ...S.altar() });
  shot({ id: 'vicar', def: 'altar', from: at('vicar') - .16, pose(t) {
    const q = at('vicar', 2) - .1, u = snap(t, q), n = nod(t, 'vicar', 1.1);
    const C = cast(person({ eye: [0, 0 + n.y, 0], hs: 1.28, nk: .52, yaw: .12 * u, pit: -.20 * (1 - u) - .05 + n.p, rol: n.r, by: n.b, face: { mouth: talk(t, 'vicar', [0, -.15, 0, 0], .72), brow: [.15 + .5 * u, .15 + .3 * u, .2, 0], lid: lids(t, [.45 + .35 * u, .45 + .35 * u, .5, 0], [q]), gaze: [.38 * u, -.40 * (1 - u) - .16 * u] } }),
      person({ eye: [2.30, -1.35, 2.6], hs: 1.22, yaw: PI - .30, by: PI - .2, face: {} }), person({ eye: [-2.35, -2.05, 2.4], hs: 1.12, yaw: PI + .30, by: PI + .2, face: {} }));
    return { cam: { ro: [0, -.6, 22], ta: [0, -.72, 0], fov: .1135 }, key: { p: [-5, 5, 9], I: 1.2, k: 10 }, rim: { p: [0, 6, -8], I: 1.5 }, hs: 17, inkWho: 6, ...C, u: { bk: [0, -2.45, 1.7, 0] } };
  }, print(t, st, O) { O.fillStyle = '#0f0'; O.fillRect(0, 1440, 227, 480); say(O, t, [[at('vicar'), ['IS THERE', 'ANYONE ELSE?']]], 99, { h: 80 }); return { burn: [] }; } });

  D2('groom', { heads: [PEOPLE.groom], hands: [{ tendon: 0 }], bodies: [{ kind: 'suit', bow: 2, cuff: 1 }], ...S.wall() });
  const groomLie = (t) => lie(t, at('groom') + .30, .80, 0, 1, 7);
  shot({ id: 'groom', def: 'groom', from: at('groom') - .05, pose(t) {
    const L = groomLie(t), a = at('groom') + .45, u = snap(t, a), n = nod(t, 'groom', 1), e = [-.55, n.y, 0], P = person({ eye: e, hs: 1.28, yaw: -.05 + .30 * u, pit: .02 + n.p, rol: -.05 + n.r, by: .05, L: { down: 1 }, R: raise(e, 1, { w: [1.45, -1.75, 1.4], palm: [-.12, .05, 1], pole: [.5, -1, .1], pose: { ...POSE.flat }, cuff: .85, s: 1.14, ...WR }), face: { mouth: talk(t, 'groom', [.10 * (1 - u), .95 - .35 * u, .35, 0]), brow: [.5 + .3 * u, .5 + .3 * u, 0, .5 * u], lid: lids(t, [.9, .9, .5, 0], [a]), gaze: [.42 * u, -.18 * u], dark: 1 } });
    return { ...CU({ ty: -1.1 }), hot: { p: L.on ? hotAt(P.hands[0], L) : [0, 0, 0], I: L.on ? 1.2 : 0, f: .24, face: 0 }, ...cast(P), u: { wl: [3.0, 0, -.6, .6] } };
  }, print(t, st, O, d) { const L = groomLie(t); fire(O, st.cam, st.hands[0], L, t, d, { size: 1.9, n: 30, s: 170 }); say(O, t, [[at('groom'), ['NO.']]], 99, { h: 130, x: 770, y: 330 }); return { burn: [L.b], hot: L.on ? flick(t) : 0 }; } });

  D2('crowd', { ...S.crowd(), steps: 140, shadowSteps: 26, sMin: .05, sMax: 1.2 });
  shot({ id: 'crowd', def: 'crowd', from: at('groom') + 1.12, pose(t) { const a = at('groom') + 1.52; return { cam: { ro: [0, 4.4, 15], ta: [0, 2.0, -5], fov: .215 }, key: { p: [-9, 13, 14], I: 1.25, k: 9 }, rim: { p: [9, 10, -14], I: 1 }, fill: .55, flatSkin: 1, hs: 14, far: 60, u: { cr: [-.78, .82, lin(t, a, a + .30), .05] } }; }, print() { return {}; } });

  D2('bride', { heads: [PEOPLE.bride], hands: [{}], bodies: [{ kind: 'gown', cloth: 2 }], ...S.wall() });
  const EYE = [.12, 0, 0], brideLie = (t) => lie(t, at('fine') + .48, 1.0, 1, -1, 6), WP = [-.30, 2.95, 2.35];
  shot({ id: 'bride', def: 'bride', from: at('fine') - .30, pose(t) {
    const L = brideLie(t), a = at('second') + .15, dn = snap(t, a), n = nod(t, 'fine', 1), e = [EYE[0], n.y, 0], P = person({ eye: e, hs: 1.26, yaw: .10 - .20 * dn, pit: -.02 - .11 * dn + n.p, rol: .05 + n.r, by: 0, sw: 1.42, L: { mitt: 1, w: [EYE[0] - 2.95, -6.6, .9], pole: [-1, -.1, .1], cuff: 0 }, R: watch(EYE, WP, { ...WR, pose: { ...POSE.loose, wr: [.10, 0] } }), face: { mouth: talk(t, 'fine', [0, 1.0 - .75 * dn, .45 * (1 - dn), 0]), brow: [.55 - .3 * dn, .55 - .3 * dn, 0, .35], lid: lids(t, [.86 - .12 * dn, .86 - .12 * dn, .45, .15 * (1 - dn)], [a], [at('fine') - .12, at('fine') + 1.0]), gaze: [.28 * (1 - dn) * snap(t, at('fine') + .55), -.34 * dn], dark: 1 } });
    return { ...CU({ ty: -.94, y: -.8 }), hot: { p: L.on ? hotAt(P.hands[0], L) : [0, 0, 0], I: L.on ? 1.3 : 0, f: .26, face: 0 }, ...cast(P), u: { wl: [3.0, 0, .5, .6] } };
  }, print(t, st, O, d) { const L = brideLie(t); fire(O, st.cam, st.hands[0], L, t, d, { size: 1.9, n: 30, s: 170, seed: 5 }); say(O, t, [[at('fine'), ["I'M FINE."]]], at('second') - .05, { h: 104 }); return { burn: [L.b], hot: L.on ? flick(t) : 0 }; } });

  // ================================================================ 3 · the last one, her cuff, and the house
  D2('steps', { heads: [PEOPLE.her], hands: [{}, {}], bodies: [{ kind: 'coat', cuff: 0 }], ...S.house() });
  shot({ id: 'steps', def: 'steps', from: at('keep') - .12, pose(t) {
    const a = at('keep'), pull = seg(t, a + .74, a + 1.12), cf = .62 * (1 - pull), come = seg(t, a + .40, a + .66), W = watch(EYE, WP, { ...WR, pose: { ...POSE.loose, wr: [.10, 0] }, cuff: cf, s: 1.12 }), cu = [W.w[0] + .72 + cf * .75, W.w[1] + .02, W.w[2] - .10];
    const P = person({ eye: EYE, hs: 1.26, yaw: -.08, pit: -.18, rol: .03, by: 0, L: { w: mix([-1.1, -5.6, 1.5], [cu[0] - .98, cu[1] - .62, cu[2] + .62], come), palm: [.30, -.20, -1], pole: [-1, -.75, .15], pose: { ...POSE.pinch, side: 1 }, cuff: .02, s: 1.05 }, R: W, face: { mouth: [0, -.1, -.1, 0], brow: [.05, .05, .25, 0], lid: blink(t, [.92, .92, .5, 0], [a + 1.25]), gaze: [-.05, -.26], dark: 1 } });
    P.hands.reverse(); return { ...CU({}), wet: .4, ...cast(P), u: { hz: [27, 0, 0, 5.4], hy: 1.2 }, far: 80 };
  }, print() { return { burn: [[0, 0, 0, 4], [0, 0, 0, 0]], rain: [1, -.10, LENS + 4, LENS + 12] }; } });
  // she walks up to the house. The constable's waiting in the light of the door. She looks back once, to see who saw
  D2('arrive', { heads: [PEOPLE.her], bodies: [{ kind: 'coat', legs: 'boots', len: 7.6, hip: 1.25, waist: .98, beltR: 1.17, mitt: [1, 1], cuff: 0 }], ...S.house() });
  shot({ id: 'arrive', def: 'arrive', from: end('keep') + .06, pose(t) {
    const a = at('any'), b = a + .55, c = a + 1.35, lk = snap(t, b) * (1 - snap(t, c)), go = t < b ? t - a : t < c + .1 ? b - a : t - a - (c + .1 - b), st = Math.sin(go * 7.4), z = -1.1 * go, still = lk > .5;
    const P = person({ eye: [-1.15 + .10 * go, .06 * Math.abs(st), z], hs: 1.26, nk: .62, yaw: PI - 1.86 * lk, pit: still ? -.05 : -.02, rol: still ? -.07 : .025 * st, by: PI - .98 * lk + .05 * st, br: .02 * st, L: { down: 1 }, R: { down: 1 }, face: { mouth: [0, -.1, -.1, 0], brow: [.1, .1, .3, 0], lid: lids(t, [.80, .80, .5, .1], [b, c]), gaze: [-.46, -.03], dark: 1 } });
    return { cam: { ro: [0, -1.35, LENS], ta: [0, -1.65, 0], fov: .148 }, key: { p: [-9, 6, 8], I: 1.25, k: 10 }, rim: { p: [6, 3, -9], I: 1.6 }, hs: 17, wet: .5, ...cast(P), u: { hz: [20, 1, 2, 2.75], hy: .5 }, far: 80 };
  }, print(t, st, O) { say(O, t, [[at('any'), ['DETECTIVES', "AREN'T SUPPOSED", 'TO HAVE ANY']]], 99, { h: 66, y: 292 }); return { rain: [1, -.10, LENS + 4, LENS + 9] }; } });

  // ================================================================ 4 · the stopwatch, at the foot of the stairs
  D2('dial', { hands: [{}, { knuckles: 0 }], ...S.dialStairs(), steps: 140, shadowSteps: 30, sMin: .04, sMax: 1.2, light: `float gobo(vec3 p){ float d=length((p-vec3(.3,2.,1.5)).xz*vec2(1.,.8)); return p.z<-2.?.8:smoothstep(13.,6.,d); }` });
  const SCAM = { ro: [0, 8.2, 27], ta: [0, 3.95, 0], fov: .200 };
  const inCam = (c) => { const w = RIG.nrm(RIG.sub(c.ta, c.ro)), u = RIG.nrm(RIG.cross(w, [0, 1, 0])), v = RIG.cross(u, w), n = w.map((x) => -x); return { p: (x, y, d) => c.ro.map((q, i) => q + w[i] * d + u[i] * x + v[i] * y), B: [0, 1, 2].map((i) => [u[i], v[i], n[i]]) }; };
  const dialShot = (id, from, dh, text, o = {}) => shot({ id, def: 'dial', from, pose(t) {
    // the watch lies in her palm, her thumb on the button: the tip of the thumb decides where the hand goes
    const pr = o.press(t), c = inCam(SCAM), r = o.rise ? 2.6 * Math.pow(1 - lin(t, from - .02, from + .26), 2) : 0, sw = (o.rise ? .07 * Math.exp(-Math.max(0, t - from - .2) * 2.2) : .012) * Math.sin((t - from) * 6.5), X = .40, Y = .16 - .03 * pr - r, z = .76;
    const Rt = mul(c.B, mul(RZ(sw), RX(.06))), col = (j) => [Rt[0][j], Rt[1][j], Rt[2][j], 0], cx = X, cy = Y, V = window.DV || {};
    const HP = { side: 1, curl: [[.06, 1.25, .80], [.04, 1.25, .80], [.06, 1.25, .80], [.12, 1.25, .80]], thumb: [.95, .12, .15 + .10 * pr, .10 + .12 * pr], spread: [.10, .02, -.06, -.14], ...(V.pose || {}) }, L = RZ(PI / 2 - (V.a ?? .35) + sw), s = V.s || 1.36, tip = CAST.handPose(HP)[3], g = apply(L, tip.slice(0, 3)).map((v) => v * s), top = (1.53 - .07 * pr) * z + .07, wr = [cx - Math.sin(sw) * top - g[0], cy + Math.cos(sw) * top - g[1]], u = apply(L, [0, -1, 0]), el = (k) => [wr[0] + u[0] * k, wr[1] + u[1] * k], dw = 10 + g[2];
    return { handFill: .25, cam: SCAM, key: { p: [-9, 17, 16], I: 1.45, k: 9 }, rim: { p: [9, 13, -7], I: 1.1 }, hs: 15, far: 90,
      hands: [{ at: c.p(wr[0], wr[1], dw), s, rot: mul(c.B, L), pose: HP, arm: [2.2, .27, .33, .74], ...WR }, { at: [2.62, .34, 3.35], s: 1.22, rot: mul(RY(.62), mul(RX(PI / 2 - .10), RZ(0))), pose: { side: 1, curl: [[.35, .55, .35], [.42, .60, .4], [.50, .62, .4], [.60, .62, .4]], thumb: [.95, .30, .2, .2], spread: [.12, .03, -.05, -.14] }, arm: [1.4, .27, .33, .74], ...WR }], u: { dl: [[...c.p(cx, cy, 10), z], col(0), col(1), col(2)], sl: [[...c.p(...el(.50), dw), .47], [...c.p(...el(4.2), dw + .1), .76]], dh: dh(t), press: pr, sheetZ: 2.0 } };
  }, print(t, st, O) {
    const D = st.u.dl, z = D[0][3], at3 = (x, y) => STAGE.project(st.cam, [0, 1, 2].map((i) => D[0][i] + z * (D[1][i] * x + D[2][i] * y + D[3][i] * .09))), c0 = at3(0, 0), c1 = at3(1, 0), px = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]), an = Math.atan2(c1[1] - c0[1], c1[0] - c0[0]);
    [['60', 0, .60], ['15', .58, 0], ['30', 0, -.60], ['45', -.58, 0]].forEach(([n, x, y]) => { const q = at3(x, y); O.save(); O.translate(q[0], q[1]); O.rotate(an); LETTERS.block(O, [n], 0, px * -.105, px * .21, { align: 'c', seed: 3 + +n, fill: '#0f0', w: .2 }); O.restore(); });
    text(O, t); return { burn: [[0, 0, 0, 0], [0, 0, 0, 0]] }; } });
  const T4 = at('minute') - .16;
  dialShot('dial', T4, (t) => Math.floor(Math.max(0, t - T4 - .3) * 5) / 300, (O, t) => { say(O, t, [[at('minute'), ['THIS USUALLY TAKES', 'ABOUT A MINUTE.']]], 99, { h: 62, y: 292 }); if (t > T4 + .25) tag(O, 'THE OLD MAN', 96, 1470); }, { rise: 1, press: (t) => (t > T4 + .06 && t < T4 + .32 ? 1 : 0) });

  // ================================================================ 5 · the hall
  const COAT = { kind: 'coat', legs: 'boots', len: 7.6, hip: 1.25, waist: .98, beltR: 1.17, cuff: 0 }, NEPH = { kind: 'suit', legs: 'trousers', sw: 1.55 };
  const WIDELIGHT = `float gobo(vec3 p){ if(p.z<-3.&&p.z>-9.62) return .10; if(p.z<-9.62){ vec2 q=p.xy-vec2(-.5,11.5); q.x-=q.y*.08; float e=max(abs(q.x)/11.3,abs(q.y)/10.9)+.052*vn(vec2(p.y*.62,3.))+.040*vn(vec2(p.y*1.9,9.))+.014*sin(p.x*3.1+p.y); return 2.1*smoothstep(1.05,.90,e); } float d=length((p-vec3(-.2,8.6,0.)).xy*vec2(.80,.74)); return smoothstep(15.5,8.,d); }`;
  D2('hall3w', { heads: [PEOPLE.nephew, PEOPLE.doctor, PEOPLE.maid], hands: [{ back: 1, tendon: 0 }, { back: 1, tendon: 0 }, { back: 1, tendon: 0 }], bodies: [{ ...NEPH, mitt: [1, 0] }, { ...DOCB, legs: 'trousers', mitt: [1, 0] }, { kind: 'dress', legs: 'skirt', mitt: [0, 1], sw: 1.4, chest: 1.12, waist: .92 }], ...S.hall(true), steps: 120, shadowSteps: 34, sMin: .05, sMax: 1.4, light: WIDELIGHT });
  // three people who'd rather be somewhere else. up: how far each arm has come up, 0..1; o.n, o.d, o.m: heads; o.nb: who turns
  const trio = (up, o = {}) => {
    const A = (e, sd, u, d, tp, pl) => { const k = E(u), top = e.map((v, i) => v + tp[i]); return { w: mix(d, top, k), palm: mix([-sd * .5, 0, -.8], [-sd * .3, 0, -.95], k), turn: PI, pole: mix([sd, -.5, -.1], pl, k), cuff: .95 * k, lw: .085, gap: .25, s: 1.02, pose: { curl: [[.30, .40, .25], [.36, .44, .28], [.42, .46, .3], [.5, .48, .3]], thumb: [.50, .30, .25, .25], spread: [.05, .01, -.03, -.08] } }; };
    const n = [-4.3, 14.75, .2], d = [-.2, 14.05, .9], m = [3.75, 13.35, .2], on = o.n || {}, od = o.d || {}, om = o.m || {};
    return cast(person({ eye: n, hs: 1.28, bs: 1.12, nk: .40, yaw: .10, rol: -.16, by: .26, br: -.10, sw: 1.55, L: { mitt: 1, w: [n[0] - 1.85, n[1] - 6.2, n[2] + .7], pole: [-1, .1, -.5] }, R: A(n, 1, up[0], [n[0] + 1.35, n[1] - 7.9, n[2] + .7], [.20, -4.15, 2.3], [.25, -1, 0]), ...on, face: { mouth: [0, -.35, -.2, .1], brow: [.7, .35, .15, .6], lid: [.9, .9, .7, 0], gaze: [.30, .02], dark: 1, half: 0, ...(on.face || {}) } }),
      person({ eye: d, hs: 1.28, bs: 1.08, yaw: -.04, pit: -.03, rol: .07, by: -.06, sw: 1.75, L: { mitt: 1, w: [d[0] - .42, d[1] - 6.3, d[2] + 2.0], pole: [-1, -.3, .1] }, R: A(d, 1, up[1], [d[0] + .38, d[1] - 6.45, d[2] + 2.1], [.42, -4.70, 2.6], [.70, -1, .1]), ...od, face: { mouth: [0, .6, .1, 0], brow: [.35, .35, 0, .5], lid: [.85, .85, .55, .2], gaze: [.02, .02], dark: 1, half: 0, ...(od.face || {}) } }),
      person({ eye: m, hs: 1.18, bs: 1.03, nk: .50, yaw: -.16, pit: -.14, rol: .12, by: -.24, br: .05, sw: 1.32, R: { mitt: 1, w: [m[0] + .30, m[1] - 6.0, m[2] + 1.6], pole: [1, -.4, .1] }, L: A(m, -1, up[2], [m[0] - .34, m[1] - 5.9, m[2] + 1.7], [-1.62, -3.75, 2.1], [-.35, -1, .15]), ...om, face: { mouth: [0, -.35, -.2, 0], brow: [.2, .2, .35, 1], lid: [.9, .9, .6, 0], gaze: [-.20, -.18], dark: 1, half: 0, ...(om.face || {}) } }));
  };
  const WP2 = { edge: 2.4, rimW: 0 };          // small people are shapes, not outlines
  // from the foot of the stairs, low: the staircase, whoever's on the floor, and small people in a lot of black
  // it comes closer every time we're back: k 1 → .76
  const wide = (k = 1) => ({ cam: { ro: [4.6 * k, 1.9, 44], ta: [-.9 + .9 * (1 - k) * 3, 10.6 - 5.2 * (1 - k), -1], fov: .300 * k }, key: { p: [-9.5, 19, 16], I: 1.5, k: 9 }, rim: { p: [11, 16, -8], I: 0 }, hs: 12, far: 120, cutout: 1, handFill: .22 }), WIDE = wide(1);
  const T5 = at('up') - .14;
  const armsUp = (t) => { const a = at('up') + .42; return [lin(t, a, a + .5), lin(t, a + .20, a + .65), lin(t, a + .08, a + .55)]; };
  shot({ id: 'hallwide', def: 'hall3w', from: T5, pose(t) { const u = armsUp(t); return { ...WIDE, ...trio(u, { n: { yaw: .10 + .10 * u[0] } }), u: { sheetZ: 25, pud: [0, 0, 0] } }; }, print(t, st, O) { LETTERS.block(O, ['SLEEVES UP.'], 540, 292, 104, { align: 'c', seed: 9, plate: 1, pad: 24 }); return { ...WP2, burn: [[0, 0, 0, 7], [0, 0, 0, 0], [0, 0, 0, 1]] }; } });

  // the constable's put his up too. All three, and very proud of them
  D2('police', { heads: [PEOPLE.police], hands: [{ tendon: 0, nails: 0 }], bodies: [{ kind: 'tunic', cape: 1.5 }], ...S.wall() });
  const T5b = at('constable') - .42;
  shot({ id: 'police', def: 'police', from: T5b, pose(t) { const a = at('constable', 1) - .05, u = snap(t, a), dn = seg(t, a + .35, a + .75), e = [.42, .12 - .10 * u, 0], P = person({ eye: e, hs: 1.28, yaw: -.05 - .10 * u, rol: .06 - .04 * u, pit: .05 - .05 * u, by: 0, L: raise(e, -1, { ...WR, palm: [.30, 0, .95], w: [e[0] - 2.06, e[1] - 1.50 - 5.4 * dn, 1.3 - .5 * dn] }), R: { down: 1 }, face: { mouth: mix([.10, .95, .4, 0], [0, -.42, -.30, .25], u), brow: mix([.7, .7, 0, 0], [.85, .85, 0, .6], u), lid: lids(t, [.95, .95, .45, .2 * (1 - u)], [a]), gaze: [-.10 * u, -.05 * u], dark: 1 } }); return { ...CU({ ty: -.52, y: -.5 }), ...cast(P), u: { wl: [3.2, .75, -.4, .5] } }; },
    print(t, st, O) { say(O, t, [[at('constable'), ['NOT YOU, CONSTABLE.']]], 99, { h: 63, y: 292 }); return { burn: [[0, 0, 0, 7]] }; } });

  // ================================================================ 6 · the nephew, the doctor, the maid
  D2('nephew', { heads: [PEOPLE.nephew], hands: [{ tendon: 0, nails: 0 }], bodies: [{ kind: 'suit' }], ...S.wall() });
  shot({ id: 'nephew', def: 'nephew', from: at('kill1') - .06, pose(t) {
    const q = at('no1'), a = q + .70, b = q + 1.25, look = snap(t, a) * (1 - snap(t, b)), sm = snap(t, b), n = nod(t, 'no1', 1), e = [-.42, n.y, 0];
    const P = person({ eye: e, hs: 1.28, yaw: .02 + .34 * look, pit: .05 - .06 * look + n.p, rol: -.06 + .04 * look + n.r, by: .05, sw: 1.6, L: { down: 1 }, R: raise(e, 1, { ...WR, w: [e[0] + 1.96, e[1] - 1.92, 1.25], palm: [-.42, .05, -.90], turn: PI, pose: { curl: [[.10, .16, .10], [.13, .18, .10], [.17, .20, .12], [.24, .24, .12]], thumb: [.30, .22, .22, .22], spread: [.05, .01, -.03, -.08], wr: [.05, -.12] } }), face: { mouth: talk(t, 'no1', [0, -.25 + .75 * sm, -.15, 0]), brow: [.45 + .25 * sm, .30 - .2 * sm, .1, .3 * (1 - sm)], lid: lids(t, [.85, .85, .6, .2 * sm], [a, b], [q - .42]), gaze: [-.05 + .45 * look, -.12 * look], dark: 1 } });
    return { ...CU({ ty: -.72, y: -.6 }), ...cast(P), u: WALL };
  }, print(t, st, O) { const n = at('no1'); tag(O, 'THE NEPHEW', 96, 1440); say(O, t, [[at('kill1'), ['DID YOU', 'KILL HIM?']], [n - .06, ['NO.'], { h: 118 }]], n + 1.3, { h: 80 }); return { burn: [[0, 0, 0, 7]] }; } });

  // his hand, his three lines and his cuff: a man holding up his wrist, never a bare arm with lines on it (HQ, 1 Jan)
  shot({ id: 'wrist1', def: 'nephew', from: end('no1') + .10, pose(t) { const A = end('no1') + .10, st = SHOT.nephew.pose(end('no1') - .05), h = st.hands[0]; st.cam = WRIST({ ...h, at: [h.at[0], h.at[1] + .012 * Math.sin(Math.floor(t * 3) * 2.3), h.at[2]] }, lin(t, A, at('none')), { roll: .10, d: [-.09, .16, 0], k: 1.55, ...(window.WV || {}) }); st.heads = [{ ...st.heads[0], at: [st.heads[0].at[0] - 1, st.heads[0].at[1], st.heads[0].at[2]] }]; st.u = { wl: [3.2, .8, .4, .5] }; st.hs = 9; return st; }, print() { return { burn: [[0, 0, 0, 7]], edge: 7, chatW: 2.6 }; } });

  D2('doctorA', { heads: [PEOPLE.doctorA], hands: [{ tendon: 0, back: 1, veins: 1 }], bodies: [{ ...DOCB }], ...S.wall() });
  D2('doctorB', { heads: [PEOPLE.doctorB], hands: [{ tendon: 0, back: 1, veins: 1 }], bodies: [{ ...DOCB }], ...S.wall() });
  D2('doctorC', { heads: [PEOPLE.doctorC], hands: [{ tendon: 0, back: 1, veins: 1 }], bodies: [{ ...DOCB }], ...S.wall() });
  D2('doctor', { heads: [PEOPLE.doctor], hands: [{ tendon: 0, back: 1, veins: 1 }], bodies: [{ ...DOCB }], ...S.wall() });
  const doc = (t, o) => person({ eye: EYE, hs: 1.28, by: 0, sw: 1.75, rol: .05, L: { down: 1 }, R: watch(o.eye || EYE, [WP[0] + (o.hx || 0), WP[1] + (o.hy || 0), WP[2]], { ...WR, pose: { ...POSE.loose, wr: [.30 + (o.hw || 0), -.05] }, ...(o.w || {}) }), ...o });
  shot({ id: 'doc1', def: 'doctor', from: at('none') - .08, pose(t) {
    const a = at('want') + .70, b = at('want') + 1.35, gl = snap(t, a) * (1 - snap(t, b));                          // he looks at her cuff
    return { ...CU({ ty: -.60, y: -.5 }), ...cast(doc(t, { hy: -.42, yaw: -.04 + .10 * gl, pit: -.02 - .05 * gl, face: { mouth: [0, .55, .1, 0], brow: [.35, .35, 0, .5], lid: lids(t, [.80, .80, .55, .25], [a, b], [at('none') + .7]), gaze: [.34 * gl, -.36 * gl], dark: 1 } })), u: WALL };
  }, print(t, st, O) { tag(O, 'THE DOCTOR', 96, 1480); if (t > at('none') + .1) say(O, t, [[at('none') + .1, ['ALL THREE GONE:']], [at('want'), ['ALL THREE GONE:', "HE CAN'T LIE"]]], 99, { h: 70, seed: 24 }); return { burn: [[0, 0, 0, 0]] }; } });
  D2('ask', { heads: [PEOPLE.her], bodies: [{ kind: 'coat', cuff: 0 }], ...S.wall() });
  shot({ id: 'ask', def: 'ask', from: at('kill2') - .10, pose(t) { const a = at('kill2'), n = nod(t, 'kill2', .8);
    return { ...CU({ fov: .160 - .010 * lin(t, a - .1, end('kill2')), ty: -.80, y: -.7, dark: -1 }), wet: .4, ...cast(person({ eye: [.05, n.y, 0], hs: 1.28, yaw: -.14, pit: n.p, rol: -.03 + n.r, by: -.1 + n.b, L: { down: 1 }, R: { down: 1 }, face: { mouth: talk(t, 'kill2', [0, -.10, -.1, 0], .70), brow: [.10, .16, .30, 0], lid: blink(t, [.80, .80, .5, .12], [a + .72]), gaze: [-.06, -.02], dark: -1 } })), u: { wl: [3.2, .8, -.2, .5] } }; },
    print(t, st, O) { say(O, t, [[at('kill2'), ['DID YOU', 'KILL HIM?']]], 99, { h: 84 }); return {}; } });
  // his answer, over her shoulder: she's the one who asked
  D2('doc2', { heads: [PEOPLE.doctor, PEOPLE.her], bodies: [{ ...DOCB }, { kind: 'coat', arms: 0 }], ...S.wall() });
  shot({ id: 'doc2', def: 'doc2', from: at('eight') - .10, pose(t) {
    const tn = at('eight', 9), a = end('eight') - .55, u = snap(t, a), z = lin(t, at('eight') - .1, at('maid1')), n = nod(t, 'eight', 1.1), g = K(t, [[at('eight') + .3, 0], [at('eight') + .5, 1], [at('eight', 5) - .1, 1], [at('eight', 5) + .15, 0], [tn, 0], [tn + .2, .6]]);
    return { ...CU({ fov: .204 - .012 * z, ty: -.42 + .06 * z, y: -.3 }), key: { p: [-4.6, 9, 12], I: 1.2, k: 10 }, wet: .25, wetWho: 1, ...cast(doc(t, { eye: [.80, n.y + .10, 0], R: { down: 1 }, yaw: -.24 + .74 * u, pit: -.02 - .05 * u + n.p, rol: .05 + .05 * u + n.r, by: -.10 + n.b + .42 * u, face: { mouth: talk(t, 'eight', [0, .42 - .20 * u, .05, 0]), brow: [.3 + .2 * u, .3 + .2 * u, .05, .4 + .5 * u], lid: lids(t, [.80, .80, .55, .2], [a], [at('eight') + .9, tn - .15]), gaze: [-.10 + .56 * u, -.08 - .04 * u], dark: 1 } }), person({ eye: [-2.25, -1.05, 3.6], hs: 1.28, yaw: PI - .42, pit: .05, by: PI - .30, face: {} })), u: WALL };
  }, print(t, st, O) { say(O, t, [[at('eight'), ['I GIVE HIM', 'HIS DROPS']], [at('eight', 5), ['EVERY NIGHT', 'AT EIGHT.']], [at('eight', 9), ['TONIGHT,  I…']]], 99, { h: 84 }); return {}; } });

  D2('maid', { heads: [PEOPLE.maid], hands: [{}], bodies: [{ kind: 'dress', sw: 1.45 }], ...S.wall() });
  const maidLie = (t) => lie(t, at('maid1') + .42, .95, 0, 1, 1);
  shot({ id: 'maid', def: 'maid', from: at('maid1') - .10, pose(t) {
    const L = maidLie(t), q = at('maid1'), a = q + .85, dn = snap(t, a), n = nod(t, 'maid1', 1.6), e = [-.10, n.y, 0], P = person({ eye: e, hs: 1.24, yaw: .10 + .10 * dn, pit: .06 - .15 * dn + n.p, rol: .05 + n.r, by: .05, sw: 1.45, R: { down: 1 }, L: clutch(e, [.42, 2.65, 2.15], { ...WR }), face: { mouth: talk(t, 'maid1', [.28 * dn, -.35, -.25, .15 * dn], 1.15), brow: [.6, .6, .15, 1], lid: lids(t, [1.05 - .1 * dn, 1.05 - .1 * dn, .8, 0], [a]), gaze: [.05 + .14 * dn, -.34 * dn], dark: 1 } });
    return { ...CU({ ty: -.80, y: .9 }), hot: { p: L.on ? hotAt(P.hands[0], L) : [0, 0, 0], I: L.on ? 1.0 : 0, f: .22, face: 0 }, ...cast(P), handFill: .20, u: WALL };
  }, print(t, st, O, d) { const L = maidLie(t); fire(O, st.cam, st.hands[0], L, t, d, { size: 2.2, n: 40, s: 200, seed: 9 }); tag(O, 'THE MAID', 925, 1440, 46, 'r'); say(O, t, [[at('maid1'), ["IT WASN'T ME!"]]], 99, { h: 92 }); return { burn: [L.b], hot: L.on ? flick(t) : 0 }; } });
  const TT = at('maid1') + 1.34;
  shot({ id: 'turn', def: 'hall3w', from: TT, pose(t) { const u = snap(t, TT + .16); return { ...wide(.92), ...trio([1, 0, 1], { n: { yaw: .15 + .95 * u, by: .26 + .04 * u, face: { gaze: [.3, 0], mouth: [.3 * u, 0, 0, .2] } }, d: { yaw: -.04 + 1.0 * u, by: -.06 + .40 * u, face: { gaze: [.3, -.05] } }, m: { yaw: -.30, pit: -.34, face: { mouth: [.3, -.3, -.2, .2], lid: [.5, .5, .5, 0] } } }), u: { sheetZ: 25, pud: [0, 0, 0] } }; }, print() { return { ...WP2, burn: [[0, 0, 0, 7], [0, 0, 0, 0], [0, 0, 0, 0]] }; } });
  const T9 = at('sec51') - .22; dialShot('dial2', T9, (t) => (t < T9 + .16 ? 50.4 : 51) / 60, (O, t) => say(O, t, [[at('sec51'), ['FIFTY-ONE', 'SECONDS.']]], 99, { h: 76, y: 280 }), { press: (t) => (t > T9 + .1 && t < T9 + .36 ? 1 : 0) });

  // ================================================================ 7 · the car, and what she says
  D2('car', { heads: [PEOPLE.maid], bodies: [{ kind: 'dress', sw: 1.45, arms: 0, collarR: .74 }], ...S.window() });
  shot({ id: 'car', def: 'car', from: at('stairs') - .34, pose(t) {
    const a = at('stairs'), b = a - .14, u = snap(t, b), c = at('stairs', 8) - .40, dn = snap(t, c) * (1 - snap(t, c + .42)), n = nod(t, 'stairs', .9);
    const C = cast(person({ eye: [-.05, -.20 - .05 * dn + n.y * .6, -.75], hs: 1.08, nk: .36, yaw: 1.30 * (1 - u) - .12 * u, pit: -.02 - .09 * dn + n.p, rol: -.06 + n.r, by: .7 - .5 * u, sw: 1.45, face: { mouth: talk(t, 'stairs', [0, -.35, -.2, 0], .7), brow: [.35, .35, .1, 1], lid: lids(t, [.95, .95, .65, 0], [b, c, c + .42], [c + 1.5]), gaze: [-.02, -.02 - .32 * dn], dark: 1 } }));
    return { cam: { ro: [0, -.9, LENS], ta: [0, -1.0, 0], fov: .1153 }, key: { p: [-3.2, 2.2, 13], I: 1.2, k: 10 }, rim: { p: [4, 7, 2], I: 1.4 }, hs: 16, ...C, far: 80 };
  }, print(t, st, O) { LETTERS.block(O, ['POLICE'], 540, 1352, 118, { align: 'c', seed: 31, w: .19 }); say(O, t, [[at('stairs'), ["I'M SO SORRY."]], [at('stairs', 3), ['I LEFT THE', 'STAIRS WET.']], [at('stairs', 8), ['I ALWAYS WASH', 'THEM AT SIX.']]], 99, { h: 66, y: 290 }); return { rain: [1, -.10, LENS + 3, LENS + 12] }; } });

  D2('think', { heads: [PEOPLE.her], bodies: [{ kind: 'coat', cuff: 0 }], ...S.house() });
  shot({ id: 'think', def: 'think', from: at('nine') - .16, pose(t) {
    const a = at('nine'), w = at('wet'), nar = snap(t, a + .8), b = w + 1.05, tr = snap(t, b), z = lin(t, a - .16, end('wet') + .3), lean = snap(t, b);
    const P = person({ eye: [-.95 - .10 * lean, 0, 0], hs: 1.28, yaw: -.34 + .20 * nar + 1.14 * tr, pit: -.03 * nar, rol: .03 - .05 * tr, by: -.12 + .42 * tr, L: { down: 1 }, R: { down: 1 }, face: { mouth: [0, -.12, -.15, .1], brow: [.1, .1 + .3 * nar, .3 + .2 * nar, 0], lid: lids(t, [.80 - .10 * nar, .80 - .10 * nar, .5, .2 * nar], [a + .8, b], [a + .3]), gaze: [-.25 + .20 * nar + .30 * tr, 0], dark: tr > .2 ? 1 : -1 } });
    return { ...CU({ fov: .185 - .016 * z, ty: -1.0 + .20 * z }), wet: .5, ...cast(P), u: { hz: [17, 1, 1, 2.42], hy: .62 }, far: 80 };
  }, print(t, st, O) { say(O, t, [[at('nine'), ['HE FELL AT NINE.'], { h: 76 }], [at('wet'), ['SO WHO TOLD HER', 'THEY WERE STILL WET?']]], 99, { h: 58 }); return { rain: [1, -.10, LENS + 3, LENS + 9] }; } });

  // ================================================================ 8 · before the police came
  D2('flash', { heads: [PEOPLE.maid, PEOPLE.doctor], hands: [{ tendon: 0, line: 0, back: 1, veins: 1 }], bodies: [{ kind: 'dress', legs: 'skirt', mitt: [1, 1], sw: 1.4, chest: 1.12, waist: .92 }, { ...DOCB, legs: 'trousers', mitt: [1, 0] }], ...S.bottleWall(), light: `float gobo(vec3 p){ if(p.z>-2.) return 1.; vec2 q=p.xy-vec2(1.0,-3.6); q.x-=q.y*.16; float e=max(abs(q.x)/4.9,abs(q.y)/5.9)+.050*vn(vec2(p.y*.9,5.))+.034*vn(vec2(p.y*2.7,2.))+.012*sin(p.x*3.7+p.y); float w=smoothstep(1.03,.88,e); w*=1.-smoothstep(.16,.10,abs(q.x+1.9))*.0; return 1.9*w; }`, steps: 120, shadowSteps: 34, sMin: .05, sMax: 1.4 });
  const flash = (t) => {
    const a = at('blame'), c1 = a + 1.85, nd = snap(t, c1) * (1 - snap(t, c1 + .3)), n = nod(t, 'blame', .9), sw = .07 * Math.sin(Math.floor(t / .3 + 1e-4) * .3 * 2.1);
    const C = cast(person({ eye: [-3.05, -.95, -.1], hs: 1.20, bs: 1.08, nk: .24, yaw: .40, pit: -.16, rol: .10, by: .30, sw: 1.4, L: { mitt: 1, w: [-3.16, -6.1, 1.5], pole: [-.45, -1, .1] }, R: { mitt: 1, w: [-2.74, -6.15, 1.6], pole: [.35, -1, .1] }, face: { mouth: [0, -.45, -.25, 0], brow: [.35, .35, .1, 1], lid: blink(t, [.66, .66, .6, 0], [a + .7, a + 2.7]), gaze: [.10, -.36], dark: 1 } }),
      person({ eye: [.98, .42 + n.y, .2], hs: 1.28, yaw: -.66, pit: -.14 - .07 * nd + n.p, rol: .04 + n.r, by: -.90, bp: -.04, sw: 1.75, up: 2.10, fore: 2.00, L: { mitt: 1, w: [.62, -6.3, -1.25], pole: [.1, -.3, -1] }, R: { w: [3.78, -5.05, 1.40], palm: [-.20, .12, -1], pole: [.85, .10, -.30], pose: { curl: [[.26, .46, .34], [.22, .44, .34], [.25, .46, .36], [.34, .50, .38]], thumb: [.30, .95, .25, .25], spread: [.01, 0, -.01, -.03], wr: [.20, .42] }, cuff: .04, s: 1.14 }, face: { mouth: talk(t, 'blame', [0, .75, .1, 0], .55), brow: [.35, .35, 0, .5], lid: lids(t, [.90, .90, .55, .2], [c1]), gaze: [-.20, -.20], dark: -1, half: 0 } }));
    // it hangs from his fingertips by its cap; its label faces us
    const h = C.hands[0], s = 1.0, A = RIG.nrm([-.06 + sw, 1, .02]), tip = apply(h.rot, [.02, 1.10, .40]).map((v, i) => h.at[i] + v * h.s), B = tip.map((v, i) => v - A[i] * 1.16 * s), Z = RIG.nrm([-.04, 0, 1].map((v, i) => v - A[i] * (-.04 * A[0] + A[2]))), X = RIG.cross(A, Z);
    return { cutout: .3, handFill: .22, cam: { ro: [0, -1.72, 26], ta: [0, -2.44, 0], fov: .202 }, key: { p: [-7, 5, 10], I: 1.2, k: 10 }, rim: { p: [7, 4, -4], I: 1.2 }, hs: 15, ...C, u: { wl: [3.6, .8, -.6, .6], bo: [[...B, s], [...X, 0], [...A, 0], [...Z, 0]] } };
  };
  const along = (st, y, z = 0) => { const b = st.u.bo, s = b[0][3]; return [0, 1, 2].map((i) => b[0][i] + b[2][i] * y * s + b[3][i] * z * s); };
  const label = (O, st) => { const b = st.u.bo, p = STAGE.project(st.cam, along(st, -.16, .48)), px = 540 / (st.cam.fov * p[2]) * b[0][3]; O.save(); O.translate(p[0], p[1]); O.rotate(Math.atan2(b[2][0], b[2][1])); LETTERS.block(O, ['DROPS'], 0, px * -.105, px * .210, { align: 'c', seed: 17, fill: '#0f0', w: .2 }); O.restore(); };
  const T8 = end('wet') + .06;
  shot({ id: 'flash', def: 'flash', from: T8, pose: (t) => flash(t), print(t, st, O) {
    label(O, st); if (t < at('blame') - .04) tag(O, 'BEFORE THE POLICE CAME', 530, 290, 54, 'c'); else tag(O, 'BEFORE THE POLICE CAME', 96, 1474, 42); say(O, t, [[at('blame'), ["YOU MUSTN'T", 'BLAME YOURSELF.']], [at('blame', 4), ['ANYONE CAN LEAVE', 'A STEP WET.']]], 99, { h: 66, y: 290 }); return { edge: 4 }; } });
  shot({ id: 'bottle', def: 'flash', from: at('house') - .08, pose(t) { const z = lin(t, at('house') - .1, end('house') + .3), st = flash(t), c = along(st, .62); st.cam = { ro: [c[0] + .22, c[1] + .9, 24], ta: [c[0] + .22, c[1] + .55, c[2]], fov: .092 - .006 * z }; return st; }, print(t, st, O) {
    O.fillStyle = '#0f0'; O.fillRect(0, 1440, 364, 130); label(O, st); say(O, t, [[at('house'), ['THE DOCTOR', 'GETS THE HOUSE.']]], 99, { h: 80 }); return { edge: 7 }; } });

  // ================================================================ 9 · yes or no
  D2('hallback', { heads: [PEOPLE.her, PEOPLE.doctor, PEOPLE.nephew], bodies: [{ ...COAT, mitt: [0, 0] }, { ...DOCB, legs: 'trousers', mitt: [1, 1] }, { ...NEPH, mitt: [1, 1] }], ...S.hall(false), steps: 120, shadowSteps: 34, sMin: .05, sMax: 1.4, light: WIDELIGHT });
  shot({ id: 'hallback', def: 'hallback', from: at('yesno') - .20, pose(t) {
    const a = at('yesno'), ln = snap(t, a + .35), C = cast(person({ eye: [3.9, 13.65, 3.6], hs: 1.24, bs: 1.04, nk: .40, yaw: -1.02, pit: .03, rol: .03, by: -.52, br: .04, L: { mitt: 1, w: [2.65, 7.3, 4.7], pole: [-.7, -.2, -.5] }, R: { mitt: 1, w: [4.8, 7.2, 4.9], pole: [1, -.2, -.2] }, face: { mouth: talk(t, 'yesno', [0, -.1, -.1, 0], .8), brow: [.05, .05, .45, 0], lid: [.8, .8, .5, .1], dark: -1, half: 0 } }),
      person({ eye: [-1.5, 14.05, .9], hs: 1.28, bs: 1.08, yaw: .62, rol: .08, by: .32, sw: 1.75, L: { mitt: 1, w: [-1.55, 7.7, 3.0], pole: [-1, -.3, .1] }, R: { mitt: 1, w: [-.85, 7.6, 3.0], pole: [1, -.3, .1] }, face: { mouth: [0, .6, .1, 0], brow: [.35, .35, 0, .5], lid: [.85, .85, .55, .2], dark: 1, half: 0 } }),
      person({ eye: [-5.4, 14.75, .2], hs: 1.28, bs: 1.12, nk: .40, yaw: .80, rol: -.12, by: .42, br: -.09, sw: 1.55, L: { mitt: 1, w: [-7.3, 8.5, .9], pole: [-1, .1, -.5] }, R: { down: 1 }, face: { brow: [.6, .4, .1, .4], lid: [.9, .9, .7, 0], dark: 1, half: 0 } }));
    return { ...wide(.88), ...C, u: { sheetZ: -300, pud: [3.9, 4.4, 1] } };
  }, print(t, st, O) { say(O, t, [[at('yesno'), ['YES OR NO, DOCTOR.']]], 99, { h: 67 }); return WP2; } });
  D2('two', { heads: [PEOPLE.her, PEOPLE.doctor], bodies: [{ kind: 'coat', cuff: 0, colH: .32 }, { ...DOCB }], ...S.wall() });
  shot({ id: 'two', def: 'two', from: at('yesno', 4) - .14, pose(t) {
    const a = at('yesno'), q = at('yesno', 4) - .15, ln = E(lin(t, q, q + .45)), n = nod(t, 'yesno', 1), C = cast(person({ eye: [-1.95 + .22 * ln, -.32 + n.y, .3], hs: 1.20, nk: .40, yaw: 1.02, pit: .03 + n.p, rol: n.r, by: .80, bp: .05 * ln, L: { down: 1 }, R: { down: 1 }, face: { mouth: talk(t, 'yesno', [0, -.1, -.1, 0], .62), brow: [.05, .05, .45, 0], lid: [.80, .80, .5, .1], gaze: [.20, .06], dark: 1 } }),
      person({ eye: [1.98, .10, -.2], hs: 1.24, yaw: -.92, pit: -.03, by: -.70, sw: 1.75, L: { down: 1 }, R: { down: 1 }, face: { mouth: [0, .50, .1, 0], brow: [.3, .3, 0, .4], lid: blink(t, [.78, .78, .6, .25], [a + 1.6]), gaze: [-.24, -.02], dark: -1 } }));
    return { ...CU({ fov: .212, ty: -1.15 }), wet: .45, wetWho: 0, ...C, u: { wl: [3.4, .85, 0, .6] } };
  }, print(t, st, O) { say(O, t, [[at('yesno'), ['YES OR NO, DOCTOR.']], [at('yesno', 4), ['DID YOU KILL HIM?']]], 99, { h: 67 }); return {}; } });
  shot({ id: 'sleeve', def: 'doctor', from: at('sleeve') - .10, pose(t) { const a = at('sleeve'), b = a + .85, z = E(lin(t, a - .1, end('sleeve'))), dn = t < a + .1 ? 0 : snap(t, a + .1) * (1 - snap(t, b)), n = nod(t, 'sleeve', .7), P = person({ eye: [0, n.y * .6, 0], hs: 1.28, by: 0, sw: 1.75, yaw: -.04, pit: -.01 - .05 * dn + n.p, rol: .06 + n.r, L: { down: 1 }, R: { down: 1, real: 1 }, face: { mouth: talk(t, 'sleeve', [0, 1.0, .2, 0], .42), brow: [1.15, 1.15, 0, .15], lid: lids(t, [1.0, 1.0, .58, .45], [a + .1, b]), gaze: [-.03, -.20 * dn], dark: 1 } });
    return { cam: { ro: [0, -.09, 26], ta: [0, -.05, 0], fov: .0353 - .0025 * z }, key: { p: [-6.5, 5, 9], I: 1.2, k: 10 }, rim: { p: [7, 3, -4], I: 1.1 }, hs: 11, ...cast(P), u: WALL }; },
    print(t, st, O) { say(O, t, [[at('sleeve'), ['SLEEVES UP,', 'INSPECTOR.']]], 99, { h: 76, y: 280 }); return { edge: 6 }; } });

  D2('cuff', { heads: [PEOPLE.her, PEOPLE.nephew], hands: [{}], bodies: [{ kind: 'coat', cuff: 0 }, { kind: 'suit', arms: 0 }], ...S.wall() });
  shot({ id: 'cuff', def: 'cuff', from: end('sleeve') + .06, pose(t) {
    const i = at('insp'), T = i + 1.0, tn = snap(t, T), go = lin(t, T + .18, i + 1.95), e = [-.78 - 5.6 * go * go, .07 * Math.abs(Math.sin(go * 9)), .3 - 1.4 * go], q = i - .5, ey = snap(t, i - .55), dn = snap(t, q) * (1 - snap(t, i + .62)), n = nod(t, 'insp', 1);
    const C = cast(person({ eye: e, hs: 1.28, yaw: .02 - 1.42 * tn, pit: -.02 - .09 * dn, rol: go > 0 ? .03 * Math.sin(go * 9) : 0, by: -1.30 * tn, L: { down: 1 }, R: watch(e, [.05 + .75 * Math.min(1, tn), 2.95 + 3.6 * Math.min(1, tn), 2.35 - 1.5 * Math.min(1, tn)], { pose: { ...POSE.fist }, cuff: 0, s: 1.12, r2: .36, pole: mix([1, -.75, .15], [.8, 0, -1], Math.min(1, tn)) }), face: { mouth: [0, -.1, -.1, 0], brow: [.05, .05, .35, 0], lid: lids(t, [.84, .84, .5, 0], [q, i + .62, T]), gaze: [0, -.28 * dn], dark: tn > .2 ? -1 : 1 } }),
      person({ eye: [1.95, .62 + n.y, -2.3], hs: 1.28, yaw: -.42 - .3 * tn, pit: -.12 + .10 * tn + n.p, rol: n.r, by: -.2, face: { mouth: talk(t, 'insp', [0, -.2, -.1, 0]), brow: [.75, .5, .1, .3], lid: lids(t, [.88, .88, .6, 0], [i - .55, T + .1]), gaze: [-.24, -.36 * ey * (1 - Math.min(1, tn))], dark: 1 } }));
    return { ...CU({}), wet: .45, ...C, u: { wl: [4.6, .85, .4, .6] } };
  }, print(t, st, O) { say(O, t, [[at('insp'), ['INSPECTOR?']]], at('insp') + 1.15, { h: 84 }); return { burn: [[0, 0, 0, 0]] }; } });

  // ================================================================ 10 · he's awake
  D2('door', { heads: [PEOPLE.police], hands: [{ tendon: 0, nails: 0 }], bodies: [{ kind: 'tunic', cape: 0 }], ...S.door() });
  const T17 = at('awake') - .34, dcam = { ro: [0, -.7, 24], ta: [0, -.74, 0], fov: .1413 };
  shot({ id: 'door', def: 'door', from: T17, pose(t) {
    const a = at('awake'), op = 1.95 * (1 - Math.pow(1 - lin(t, T17 + .05, T17 + .26), 3)), inn = E(lin(t, T17 + .12, T17 + .45)), n = nod(t, 'awake', 1.7), br = Math.sin((t - a) * 9) * .04, e = [.22, -.35 + .40 * inn + br + n.y, -6.6 + 6.8 * inn], q = at('awake', 3) - .1, dr = snap(t, q), wk = inn < 1 ? .05 * Math.sin(t * 22) : 0;
    const back = raise(e, -1, { ...WR, w: [e[0] - 1.95 + .02 * br * 9, e[1] - .84, e[2] + 1.12], palm: [.38, .05, -.92], pole: [-.20, -1, .55], turn: PI, s: 1.08, pose: { curl: [[.16, .28, .22], [.18, .30, .22], [.21, .32, .24], [.26, .34, .26]], thumb: [.55, .35, .2, .2], spread: [.06, .02, -.03, -.09], wr: [.10, -.05] } }), up = raise(e, -1, { ...WR, w: [e[0] - 2.02, e[1] - 1.62, e[2] + 1.45], palm: [.30, 0, .95], pose: { ...POSE.show } }), hop = K(t, [[a - .05, 0], [a + .1, .16], [a + .3, 0], [a + .45, .12], [a + .6, 0]]), arm = back;
    const P = person({ eye: e, hs: 1.28, yaw: .02, pit: .03 + n.p, rol: .05 + n.r + wk, by: n.b, br: wk, R: { down: 1 }, L: arm, face: { mouth: talk(t, 'awake', [.34, .95, .4, 0], 1.6), brow: [.9, .9, 0, 0], lid: lids(t, [1, 1, .5, .15], [q], [a + 1.9]), gaze: [0, 0], dark: 1 } });
    const hit = t >= T17 + .10 && t < T17 + .22 ? .035 : t < T17 + .32 && t >= T17 + .22 ? -.018 : 0;      // the bang shakes the page
    return { cam: { ...dcam, roll: hit }, key: { p: [-5, 5, 11], I: 1.2, k: 9 }, rim: { p: [5, 5, -9], I: 1.6 }, hs: 17, wet: .08, ...cast(P), u: { dr: [2.35, 2.75, op, 1.9] }, far: 80 };
  }, print(t, st, O) { say(O, t, [[at('awake'), ["HE'S AWAKE, DOCTOR!"]], [at('awake', 3), ["HE'S AWAKE, DOCTOR!", 'HE WANTS HIS DROPS!']]], 99, { h: 60, y: 284, seed: 24 }); return { burn: [[0, 0, 0, 7]], rain: [1, -.10, 27.5, 34] }; } });
  shot({ id: 'copwrist', def: 'police', from: end('awake') + .10, pose(t) { const A = end('awake') + .10, st = SHOT.police.pose(at('constable')), h = st.hands[0]; st.cam = WRIST({ ...h, at: [h.at[0], h.at[1] + .020 * Math.sin(Math.floor(t * 5) * 2.3), h.at[2]] }, lin(t, A, at('whole')), { roll: -.10, d: [-.02, -.16, 0] }); st.u = { wl: [3.2, .8, -.4, .5] }; st.hs = 9; return st; }, print() { return { burn: [[0, 0, 0, 7]], edge: 7, chatW: 2.6 }; } });

  const lips = (t, o) => { const P = person({ eye: [0, o.y || 0, 0], hs: 1.28, by: 0, sw: 1.75, yaw: .03, pit: o.p || 0, rol: o.r || 0, L: { down: 1 }, R: { down: 1, real: 1 }, face: { mouth: o.m, brow: o.b, lid: o.l, gaze: o.g || [0, 0], dark: 1 } });
    return { cam: { ro: [0, (o.c ?? -.70) - .04, 26], ta: [0, o.c ?? -.70, 0], fov: (o.f || .0235) - .0016 * o.z }, key: { p: [-6.5, 5, 9], I: 1.2, k: 10 }, rim: { p: [7, 3, -4], I: 1.1 }, hs: 9, ...cast(P), u: WALL }; };
  const TS = end('whole') + .12, TM = TS + .80, T20 = at('drops') - 1.36;
  shot({ id: 'slip', def: 'doctor', from: at('whole') - .14, pose(t) { const n = nod(t, 'whole', .6); return lips(t, { c: -.12, f: .0304, y: n.y * .5, p: n.p, r: .05 + n.r, m: talk(t, 'whole', [0, .70, .1, 0], .60), b: [.15, .15, 0, .4], l: [.92, .92, .55, .3], g: [.16, 0], z: lin(t, at('whole') - .1, TS) }); },
    print(t, st, O) { say(O, t, [[at('whole'), ["HE'S HAD THE", 'WHOLE BOTTLE.']]], 99, { h: 74, y: 280 }); return { edge: 7 }; } });
  D2('hallall', { heads: [PEOPLE.nephew, PEOPLE.doctor, PEOPLE.police], bodies: [{ ...NEPH, mitt: [1, 1] }, { ...DOCB, legs: 'trousers', mitt: [1, 1] }, { kind: 'tunic', legs: 'trousers', cape: .5, mitt: [1, 1], sw: 1.7 }], ...S.hall(false), steps: 120, shadowSteps: 34, sMin: .05, sMax: 1.4, light: WIDELIGHT });
  shot({ id: 'heads', def: 'hallall', from: TS, pose(t) { const u = snap(t, TS + .26), C = cast(
      person({ eye: [-4.8, 14.75, .2], hs: 1.28, bs: 1.12, nk: .40, yaw: -.50 + 1.50 * u, rol: -.14, by: -.10 + .55 * u, br: -.09, sw: 1.55, L: { mitt: 1, w: [-6.7, 8.5, .9], pole: [-1, .1, -.5] }, R: { down: 1 }, face: { brow: [.8, .8, 0, .2], lid: [1, 1, .8, 0], mouth: [.25 * u, 0, -.1, .2], dark: 1, half: 0 } }),
      person({ eye: [.2, 14.05, .9], hs: 1.28, bs: 1.08, yaw: .04, rol: .03, by: .02, sw: 1.75, L: { mitt: 1, w: [-.15, 7.7, 2.9], pole: [-1, -.3, .1] }, R: { mitt: 1, w: [.52, 7.6, 3.0], pole: [1, -.3, .1] }, face: { brow: [.8, .8, .1, .6], lid: [1.1, 1.1, .8, 0], mouth: [0, -.3, -.1, .2], dark: 1, half: 0 } }),
      person({ eye: [5.3, 14.45, 1.2], hs: 1.28, bs: 1.11, yaw: .55 - 1.60 * u, rol: .05, by: .20 - .66 * u, br: .03, sw: 1.7, L: { mitt: 1, w: [4.7, 8.1, -.9], pole: [-1, -.1, -.3] }, R: { mitt: 1, w: [5.9, 8.1, -.9], pole: [1, -.1, -.3] }, face: { brow: [.8, .8, 0, .2], lid: [1, 1, .7, 0], mouth: [.2 * u, .8 * (1 - u), 0, .2], dark: 1, half: 0 } }));
    return { ...wide(.76), ...C, u: { sheetZ: -300, pud: [0, 0, 0] } }; }, print() { return WP2; } });
  shot({ id: 'mouth', def: 'doctor', from: TM, pose(t) { const op = K(t, [[TM + .10, 0], [TM + .28, .62], [TM + .52, .48], [TM + .68, 0]]), lo = snap(t, TM + .78); return lips(t, { y: -.02 * lo, p: -.03 * lo, r: .02, m: [op * .86, -.38, .12, 0], b: [.75, .75, .1, .55], l: [1.1 - .1 * lo, 1.1 - .1 * lo, .8, 0], g: [0, -.3 * lo], z: lin(t, TM, T20) }); }, print() { return { edge: 7 }; } });

  // ================================================================ 11 · a minute ago
  D2('yard', { heads: [PEOPLE.her, PEOPLE.police], hands: [{}], bodies: [{ kind: 'coat', legs: 'boots', sw: 1.50, chest: 1.16, waist: .98, hip: 1.25, beltR: 1.17, colH: .50, len: 7.6, mitt: [1, 0], cuff: 0 }, { kind: 'tunic', legs: 'trousers', cape: .4, arms: 0, sw: 1.75, chest: 1.4, waist: 1.25, cuff: 0 }], ...S.yard(1), steps: 120, shadowSteps: 30, sMin: .05, sMax: 3 });
  // the flame on her wrist is the biggest and brightest orange in the picture; everything else is only lit by it (HQ, 1 Jan)
  const YV = () => ({ size: 6.5, core: 1.6, I: 5.5, f: .14, ...(window.YARDV || {}) });
  const yardLie = (t) => lie(t, at('drops') + .45, 1.75, 2, -1, 4);
  shot({ id: 'yard', def: 'yard', from: T20, pose(t) {
    const L = yardLie(t), a = at('drops'), br = seg(t, a - .55, a - .15), n = nod(t, 'drops', 1.2), qs = end('drops') + .25, q = snap(t, qs), eye = [-.75, 12.55 + .05 * br + n.y * .5, 0], T = end('drops') + .08, trn = snap(t, T), run = lin(t, T + .22, T + 1.35);
    const C = cast(person({ eye, hs: 1.52, bs: 1.0, nk: .42, up: 2.75, fore: 2.65, yaw: -.74, pit: .05 + .04 * br * (1 - Math.min(1, q)) + n.p, rol: -.05, by: -1.25, bp: -.02, sw: 1.50, L: { down: 1 }, R: { w: [.98, 7.25, .75], palm: [.75, .1, .65], pole: [1, .15, .75], pose: { ...POSE.fist, wr: [0, 0] }, cuff: .82, s: 1.20, lw: .058, gap: .19, turn: -.9 }, face: { mouth: talk(t, 'drops', [.12 * br * (1 - Math.min(1, q)), 0, 0, 0], 1.15), brow: mix([.15, .15, .1, 0], [.5, .5, 0, .1], br * (1 - Math.min(1, q))), lid: lids(t, [1 - .15 * q, 1 - .15 * q, .6, 0], [qs], [T20 + .5]), gaze: [-.10, .02], dark: -1, half: 1 } }),
      person({ eye: [-8.9 - 9.5 * run * run, 12.35 + .55 * Math.abs(Math.sin((t - T) * 11)) * (run > 0 ? 1 : 0), -30], hs: 1.35, bs: 1.0, nk: .42, yaw: -2.75 + 1.15 * trn, by: -2.8 + 1.2 * trn, br: -.12 * Math.min(1, trn), sw: 1.75, face: { dark: -1 } })), h = C.hands[0];
    return { cam: { ro: [.7, 8.9, 21.6], ta: [1.05, 9.35, 0], fov: .243 }, key: { p: [-22, 13.5, 19], I: 1.15, k: 10 }, rim: { p: [-20, 20, -26], I: 1.3 }, hot: { p: L.on ? hotAt(h, L, .30) : [0, 0, 0], I: L.on ? YV().I : 0, f: YV().f }, hs: 13, wet: .5, wetWho: 0, hotCloth: 0, ...C, u: { feet: [5.15, 6.7, -3.7, 1.42], car: [-12.2, 0, -37, .10] }, far: 130 };
  }, print(t, st, O, d) { const L = yardLie(t), a = at('drops'), q = fire(O, st.cam, st.hands[0], L, t, d, { size: YV().size, core: YV().core, n: 46, s: 250, seed: 9, ph: .7, ss: .5 });
    LETTERS.block(O, ['POLICE'], 806, 1290, 66, { align: 'c', seed: 31 }); if (t < a - .04) tag(O, 'A MINUTE AGO', 540, 288, 92, 'c'); else tag(O, 'A MINUTE AGO', 925, 1466, 48, 'r'); say(O, t, [[a, ['HE WANTS HIS DROPS!']]], end('drops') + .35, { h: 66, x: 530, y: 292, seed: 13 }); return { burn: [L.b], hot: L.on ? flick(t) : 0, rain: [1, -.10, 44, 62], rainO: q ? [q[0], q[1], 560, 0] : [0, 0, 0, 0] }; } });

  // ================================================================ 12 · now, and frame 0 again
  D2('freed', { heads: [PEOPLE.maid, PEOPLE.police], bodies: [{ kind: 'dress', sw: 1.45, arms: 0, cape: .09 }, { kind: 'tunic', mitt: [0, 1] }], ...S.house() });
  shot({ id: 'freed', def: 'freed', from: at('maam') - .66, pose(t) {
    const a = at('maam'), q = a - .20, u = snap(t, q), n = nod(t, 'maam', 1), m = [-1.22, -.66, .5], c = [1.22, .30 + n.y, -.75], P = person({ eye: c, hs: 1.26, yaw: -.60 * (1 - u) - .10 * u, pit: -.12 * (1 - u) + n.p, rol: -.04 + n.r, by: -.25, R: { down: 1 }, face: { mouth: talk(t, 'maam', [0, .25, 0, 0]), brow: [.3 + .3 * u, .3 + .3 * u, 0, .5], lid: lids(t, [.88, .88, .5, .1], [q], [a + .9]), gaze: [-.34 * (1 - u), -.24 * (1 - u)], dark: 1 } });
    const C = cast(person({ eye: m, hs: 1.20, yaw: .50 * (1 - u) + .10 * u, pit: .10 * (1 - u), rol: .06, by: .2, sw: 1.45, face: { mouth: [0, -.05 + .22 * u, -.1, 0], brow: [.5, .5, 0, .75], lid: lids(t, [.95, .95, .65, .1], [q + .1], [a + 1.15]), gaze: [.36 * (1 - u) - .04 * u, .22 * (1 - u)], dark: 1 } }), P);
    return { ...CU({ fov: .220, ty: -.16, y: -.1 }), wet: .08, ...C, u: { hz: [27, 0, 0, -6.4], hy: 1.6 }, far: 80 };
  }, print(t, st, O) { const a = at('maam'); if (t < a - .06) tag(O, 'NOW', 540, 300, 92, 'c'); say(O, t, [[a, ['YOU ALL RIGHT,', 'INSPECTOR?']]], 99, { h: 70 }); return { rain: [1, -.10, LENS + 5, LENS + 12] }; } });

  D2('last', { heads: [PEOPLE.her], hands: [{}], bodies: [{ kind: 'coat', arms: 0 }] });
  shot({ id: 'last', def: 'last', from: end('maam') - .10, pose(t) {
    const n = at('no'), op = K(t, [[n - .52, 0], [n - .38, .38], [n - .18, .30], [n - .06, 0]]), q = n - .60, up = snap(t, q), dn2 = snap(t, n + 1.95), v = window.LV || {}, h = { at: [-.13 + (v.dx || 0), -.835 + (v.dy || 0), 2.0], s: .64, rol: v.rol ?? -.98, pit: -.05, yaw: (v.yaw ?? -.10) + PI, ...WR, turn: PI, arm: [3.0, .27, .38, .74], pose: { side: -1, ...(v.pose || POSE.loose), wr: v.wr || [.10, 0] } };
    return { cam: { ro: [0, -.42, 7.6], ta: [0, -.46, 0], fov: .106 }, key: { p: [-2.9, 1.7, 7.8], I: 1.18, k: 12 }, rim: { p: [5, 2.5, -3], I: 1.2 }, hs: 13, wet: .4, hands: [h], bodies: [{ at: [.03, -1.20, -.2], s: .98 }],
      heads: [{ at: [.03, -.02, 0], s: 1, yaw: -.08, pit: -.10 + .07 * up, rol: .06, mouth: t < n - .03 ? [op, .25 * op, .1, 0] : talk(t, 'no', [0, -.05, -.05, 0]), brow: mix([0, 0, .1, .25], [.16, .16, 0, .6], up), lid: lids(t, [.90 - .16 * (1 - up) - .22 * dn2, .90 - .16 * (1 - up) - .22 * dn2, .5, 0], [q, n + 1.95]), gaze: [.02 + .20 * dn2, -.26 * (1 - Math.min(1, up)) - .34 * dn2], dark: 1 }] };
  }, print(t, st, O, d) { const h = st.hands[0], n = at('no'); O.fillStyle = '#f00'; O.beginPath(); [[574, 1212], [590, 1228], [608, 1246], [630, 1262], [636, 1296], [584, 1298], [566, 1236]].forEach((p, k) => (k ? O.lineTo(...p) : O.moveTo(...p))); O.closePath(); O.fill(); fire(O, st.cam, h, { age: t - at('maam') + 1.2, i: 1, on: 0 }, t, d, { ss: .40, fade: .04, lean: .42, dx: 40, curl: 1.45, fat: .62, tall: .60 }); say(O, t, [[n, ['NO.']]], 99, { h: 116, y: 274 }); return { burn: [[0, 0, 0, 0]], chatW: 2.6, rain: [1, -.10, 8.6, 18] }; } });

  window.SHOTS = list; window.SHOT = Object.fromEntries(list.map((s) => [s.id, s]));
})();
