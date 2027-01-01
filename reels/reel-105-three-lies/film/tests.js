// THREE LIES · test sheets for the proofs: the cast, the hands, the props. Not used by the film.
(() => {
  const T = window.TESTS = {}, tmp = document.createElement('canvas'); tmp.width = 1080; tmp.height = 1920; const TG = tmp.getContext('2d');
  const BODY = { girl: { kind: 'pinafore', sw: 1.15, chest: .92 }, bride: { kind: 'gown' }, her: { kind: 'coat' }, groom: { kind: 'suit', bow: 2 }, nephew: { kind: 'suit' }, doctor: { kind: 'suit', bow: 3 }, maid: { kind: 'dress' }, police: { kind: 'tunic', cape: .55 }, vicar: { kind: 'cassock' } };
  for (const n in BODY) STAGE.def('t_' + n, { heads: [PEOPLE[n]], bodies: [{ arms: 0, ...BODY[n] }], ...SETS.wall() });
  const EX = { calm: {}, call: { mouth: [.85, .1, .1, .05], brow: [.5, .5, 0, .1], lid: [1, 1, .6, 0] }, smug: { mouth: [0, .75, .1, 0], brow: [.35, -.1, 0, 0], lid: [.62, .62, .5, .3] }, worry: { mouth: [0, -.45, -.2, 0], brow: [.25, .25, .3, 1], lid: [1, 1, .7, 0] },
    side: { gaze: [.42, 0], brow: [.1, .3, .1, 0], lid: [.8, .8, .5, 0] }, oh: { mouth: [.45, 0, -.35, .5], brow: [.6, .6, 0, .3], lid: [1, 1, .7, 0] }, kind: { mouth: [0, .6, .1, 0], brow: [.3, .3, 0, .5], lid: [.72, .72, .5, .3] }, grin: { mouth: [.30, .9, .4, 0], brow: [.7, .7, 0, 0], lid: [.9, .9, .4, .2] } };
  // cells: { who, yaw, pit, rol, ex, dark }, two across
  function cell(g, i, cols, rows, fn) { STAGE.reset(); fn(); const w = 1080 / cols, h = 1920 / rows, sh = 1080 * h / w; g.drawImage(tmp, 0, (1920 - sh) / 2, 1080, sh, (i % cols) * w, Math.floor(i / cols) * h, w - 4, h - 4); }
  const face = (c) => { STAGE.shoot('t_' + c.who, { cam: { ro: [0, -.15, 12], ta: [0, -.22, 0], fov: .150 }, key: { p: [-5 * (c.dark || 1), 4, 6], I: 1.2 }, rim: { p: [6 * (c.dark || 1), 3, -4], I: 1.1 }, hs: 22, u: { wl: [2.6, 0, 0, .3] }, heads: [{ yaw: c.yaw || 0, pit: c.pit || 0, rol: c.rol || 0, dark: c.dark || 1, ...EX[c.ex || 'calm'] }], bodies: [{ at: [0, -1.42, -.18], s: .86, yaw: (c.yaw || 0) * .4 }] }, null); STAGE.pull(TG, { edge: 4.5, cut: 5 }); };
  const S1 = [{ who: 'girl', yaw: -.2, ex: 'worry' }, { who: 'bride', yaw: .25, ex: 'smug' }, { who: 'her', yaw: -.3, ex: 'side' }, { who: 'groom', yaw: .3, ex: 'grin' }, { who: 'nephew', yaw: .2, ex: 'side' }, { who: 'doctor', yaw: -.15, ex: 'kind' }, { who: 'maid', yaw: -.3, ex: 'worry' }, { who: 'police', yaw: .15, ex: 'grin' }];
  const S2 = [{ who: 'her', yaw: -.9, ex: 'call' }, { who: 'her', yaw: .7, ex: 'calm' }, { who: 'her', yaw: 0, ex: 'smug', dark: -1 }, { who: 'doctor', yaw: .6, ex: 'kind' }, { who: 'doctor', yaw: 0, ex: 'oh' }, { who: 'nephew', yaw: -.6, ex: 'worry' }, { who: 'maid', yaw: .1, ex: 'call' }, { who: 'vicar', yaw: 0, ex: 'calm' }];
  T.cast = (g, it) => [...S1, ...S2].slice(it.n * 4, it.n * 4 + 4).forEach((c, i) => cell(g, i, 2, 2, () => face(c)));
  // eight hands
  STAGE.def('t_hand', { hands: [{}], bodies: [], ...SETS.wall() });
  const P = RIG.POSE, HN = [{ pose: P.fist, yaw: .2 }, { pose: P.fist, yaw: Math.PI - .3, side: -1 }, { pose: P.loose, yaw: Math.PI + .2, side: -1 }, { pose: P.flat, yaw: .1 }, { pose: P.show, yaw: -.4 }, { pose: P.grip, yaw: .5 }, { pose: P.pinch, yaw: .9 }, { pose: P.rest, yaw: Math.PI - .7, side: -1 }];
  T.hands = (g, it) => HN.slice(it.n * 4, it.n * 4 + 4).forEach((h, i) => cell(g, i, 2, 2, () => { STAGE.shoot('t_hand', { cam: { ro: [0, .25, 9], ta: [0, .25, 0], fov: .205 }, key: { p: [-4, 3.5, 5], I: 1.2 }, rim: { p: [5, 2, -3], I: 1 }, hs: 22, u: { wl: [2.4, 0, 0, .3] }, hands: [{ at: [0, -.35, 0], rol: .12, yaw: h.yaw, pose: { ...h.pose, side: h.side || 1 }, lw: .036, gap: .18, turn: Math.cos(h.yaw) < 0 ? Math.PI : 0, arm: [2.6, .265, .35, .74] }] }, null); STAGE.pull(TG, { edge: 4.5, cut: 5 }); }));
  // the first and last pictures with other hands: { shot: 'girl' | 'last', t, v: overrides }
  T.arm = (g, it) => { STAGE.reset(); window.GV = window.LV = { ...it.v, ...(it.v && it.v.p ? { pose: RIG.POSE[it.v.p] } : {}) }; const S = SHOT[it.shot || 'girl'], st = S.pose(it.t ?? .32, 3), { O, OC, clearO } = PAGE3; STAGE.shoot(S.def, st, null); clearO(); const pr = S.print(it.t ?? .32, st, O, 3); STAGE.pull(g, { over: OC, seed: 1.37, ...pr }); window.GV = window.LV = null; };
  // the yard with another flame: { test: 'yardV', t, v: { size, core, I, f } }
  T.yardV = (g, it) => { STAGE.reset(); window.YARDV = it.v || {}; const S = SHOT.yard, t = it.t ?? 64.9, d = Math.floor(t * 10), st = S.pose(t, d), { O, OC, clearO } = PAGE3; STAGE.shoot('yard', st, null); clearO(); const pr = S.print(t, st, O, d); STAGE.pull(g, { over: OC, seed: 1.37, ...pr }); window.YARDV = null; };
  // his jaw three ways: { test: 'jaw', shot: 'sleeve' | 'slip' | 'mouth', t, v: 'A' | 'B' | 'C' }
  T.jaw = (g, it) => { STAGE.reset(); const S = SHOT[it.shot], d = Math.floor(it.t * 10), st = S.pose(it.t, d), { O, OC, clearO } = PAGE3; STAGE.shoot('doctor' + it.v, st, null); clearO(); const pr = S.print(it.t, st, O, d); STAGE.pull(g, { over: OC, seed: 1.37, ...pr }); };
  // the nephew's wrist, framed another way: { test: 'wristV', t, v: { k, d, roll } }
  T.wristV = (g, it) => { STAGE.reset(); window.WV = it.v || {}; const S = SHOT.wrist1, t = it.t ?? 23, d = Math.floor(t * 10), st = S.pose(t, d), { O, OC, clearO } = PAGE3; STAGE.shoot('nephew', st, null); clearO(); STAGE.pull(g, { over: OC, seed: 1.37, ...S.print(t, st, O, d) }); window.WV = null; };
  // the cover: her face, the chocolate, and the light on her. The fire and the wrist it's on are below the picture (HQ, 1 Jan)
  const coverState = (it) => { const S = SHOT.girl, st = S.pose(it.t ?? .10, 3), z = it.z ?? 1.70; st.cam.ro[1] += it.dy ?? .62; st.cam.ta[1] += it.dy ?? .62; st.cam.ro[0] += it.dx ?? 0; st.cam.ta[0] += it.dx ?? 0; st.cam.fov = .170 / z; return st; };
  window.COVER = coverState;
  T.cover = (g, it) => { STAGE.reset(); const st = coverState(it), { O, OC, clearO } = PAGE3; STAGE.shoot('girl', st, null); clearO();
    LETTERS.block(O, ['IN THIS WORLD YOU GET'], 540, 318, 53, { align: 'c', seed: 3, halo: 20 }); LETTERS.block(O, ['THREE LIES'], 540, 408, 135, { align: 'c', seed: 5, halo: 26 }); STAGE.pull(g, { over: OC, seed: 1.37, burn: [[1, .50, -1, 7]], hot: 1.15 }); };
})();
