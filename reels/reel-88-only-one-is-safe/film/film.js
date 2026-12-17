// Reel 88 — the park, five people, one storm. One canvas, one world, a camera; overlays drawn on the screen after it.
// Every value is a pure function of t (seek(t) paints any frame in any order); seeded noise only.
(() => {
  const { scene, canvas } = C;
  const U = window.UI;
  const { TAU, clamp, lerp, ell, rr, poly } = window.WD;
  const WD = window.WD, CARS = window.CARS, PPL = window.PPL, UI = window.UI88;
  C.fonts = ['700 condensed 104px Bahn', '700 semi-condensed 46px Bahn'];

  // ---------------------------------------------------------------- timing
  // window.VT (film/timing.js, written by place_vo.py from the placed voice): each line's start, end and word onsets.
  // Until the voice is placed, the script's estimates stand in.
  const VT = window.VT || {};
  const L = (id, a, b) => (VT[id] ? VT[id] : { t0: a, t1: b, words: [] });
  const LN = {
    n01: L('n01', 0.12, 4.1), b01: L('b01', 4.4, 5.7), c01: L('c01', 7.3, 8.8), g01: L('g01', 8.95, 10.15),
    n02: L('n02', 12.6, 15.0), n03: L('n03', 15.3, 18.0), c02: L('c02', 19.9, 20.8), g02: L('g02', 21.2, 21.8),
    b02: L('b02', 22.2, 23.3), n04: L('n04', 23.6, 26.4), n05: L('n05', 30.0, 33.6), n06: L('n06', 35.6, 38.9),
  };
  const word = (id, w, k = 0) => {                         // the k-th onset of word w in line id (or a fraction of the line)
    const L0 = LN[id], ws = (L0.words || []).filter((x) => x.w.toLowerCase().replace(/[^a-z']/g, '') === w);
    if (ws[k]) return ws[k].t0;
    return L0.t0;
  };
  const T = {};
  T.ring0 = VT.ring0 ?? LN.n01.t0 + 0.75; T.ring1 = T.ring0 + 10;
  T.strike = T.ring1 + 0.42;
  T.push0 = T.strike + 0.45; T.push1 = T.strike + 1.35;
  T.tick = LN.n02.t0 + 0.05;
  T.xray0 = LN.n03.t0 - 0.15; T.xray1 = LN.n03.t1 + 0.25;
  T.d1 = LN.n03.t1 + 0.12;                                  // his car: he stares across at her car
  T.d3 = LN.c02.t0 - 0.22;                                  // back on him: "Same tyres…"
  T.d2 = T.d3 - 0.72;                                       // her tyre, close
  T.cage5 = LN.c02.t1 - 0.05;                               // his car's diagram: a cage with no lid
  T.e = LN.g02.t0 - 0.4;                                    // "Get in!"
  T.f = LN.b02.t0 - 0.3;                                    // the boy: "Crouching is safer!"
  T.crane0 = LN.n04.t0 + 0.1; T.crane1 = LN.n04.t0 + 1.6;   // the camera rises off him to the wide
  T.stand = LN.n04.t1 - 1.35;                               // he stands
  T.go = LN.n04.t1 - 0.95;                                  // they all run
  T.g2 = LN.n04.t1 + 1.75;                                  // the pile-in (her car)
  T.slam = T.g2 + 2.2;
  T.fork = LN.n05.t0 - 0.5;                                 // the second bolt, forked
  T.i = LN.n06.t0 - 0.35;                                   // inside her car
  T.rule = LN.n06.t1 + 0.05;                               // the rule comes in after her line, not over it
  T.j = LN.n06.t1 + 1.6;                                    // the tags hop, ALL FIVE ARE SAFE.
  T.end = C.bt('end');

  // ---------------------------------------------------------------- easing
  const ez = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };            // minimum jerk
  const ramp = (t, a, b) => ez((t - a) / (b - a));
  const win = (t, a0, a1, b0, b1) => ramp(t, a0, a1) * (1 - ramp(t, b0, b1));
  // overshoot and settle: 0 → 1 over [a, b], past by `o` at about 70 %, settled by b
  const over = (t, a, b, o = 0.12) => { const x = clamp((t - a) / (b - a)); if (x <= 0) return 0; if (x >= 1) return 1;
    const e = ez(Math.min(1, x / 0.7)); return e + o * Math.sin(Math.PI * clamp((x - 0.45) / 0.55)) * (x > 0.45 ? 1 : 0); };
  // keys: [[t, v], …] with minimum-jerk moves between; v a number or an array
  function keys(t, K) {
    if (t <= K[0][0]) return K[0][1];
    for (let i = 1; i < K.length; i++) {
      if (t <= K[i][0]) {
        const [ta, va] = K[i - 1], [tb, vb] = K[i], k = ez((t - ta) / (tb - ta));
        return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], k)) : lerp(va, vb, k);
      }
    }
    return K[K.length - 1][1];
  }
  const rngT = WD.rng;
  // blinks: seeded times, a 4-frame close and open
  function blink(t, seed, extra = []) {
    const r = rngT(seed); let tt = 0.6 + r() * 2.5; const times = [...extra];
    while (tt < 60) { times.push(tt); tt += 2.6 + r() * 2.8; }
    for (const b of times) { const d = t - b; if (d >= 0 && d < 0.2) return d < 0.067 ? d / 0.067 : 1 - (d - 0.067) / 0.133; }
    return 0;
  }
  const breath = (t, ph = 0, rate = 0.26) => 0.5 + 0.5 * Math.sin(TAU * rate * t + ph);
  // talking mouth (0..3) for a placed line, from window.MOUTH (place_vo.py), else a rough syllable beat
  function talk(t, id) {
    const L0 = LN[id]; if (!L0 || t < L0.t0 || t > L0.t1) return 0;
    const M = window.MOUTH && window.MOUTH[id];
    if (M) { const f = Math.floor((t - L0.t0) * 30); return M[clamp(f, 0, M.length - 1)] | 0; }
    const ph = (t - L0.t0) * 7.5; const v = Math.abs(Math.sin(ph * Math.PI));
    return v < 0.25 ? 0 : v < 0.55 ? 1 : v < 0.8 ? 2 : 3;
  }
  const wind = (t) => ramp(t, 1.4, 3.2) * (0.75 + 0.25 * Math.sin(t * 2.3) * Math.sin(t * 0.7 + 1));

  // ---------------------------------------------------------------- the cast
  const STY = {
    p1: { skin: '#c88c62', skinDark: '#a7704a', hair: '#2a1c13', hairStyle: 'short', beard: true, shirt: '#ffcb1f', shirtDark: '#d8a300',
      coat: 'rain', sleeve: 'long', cuff: '#d8a300', trousers: '#33508a', trousersDark: '#25396a', shoes: '#3a2a1e', lip: '#a4523f' },
    p2: { skin: '#f1c4a1', skinDark: '#d8a27e', hair: '#3a2317', hairStyle: 'bob', shirt: '#d9468a', shirtDark: '#b0336c', coat: 'cardigan',
      inner: '#fff3de', sleeve: 'long', cuff: '#b0336c', trousers: '#3b3f55', trousersDark: '#2b2e40', shoes: '#6a3b2a', lip: '#c4505c', blush: true },
    p3: { skin: '#8b5b3c', skinDark: '#6d452c', hair: '#18110d', hairStyle: 'spiky', shirt: '#2d5ad6', shirtDark: '#1f42a6', coat: 'stripes',
      stripe: '#ffffff', sleeve: 'short', trousers: '#232c4a', trousersDark: '#181f36', shoes: '#ea4b3b', lip: '#7a3b2b' },
    p4: { skin: '#f3caa9', skinDark: '#dba987', hair: '#e9e6e2', hairStyle: 'curls', glasses: true, glassesColor: '#6b3fa0', brows: '#b9b2ab',
      shirt: '#b58bd9', shirtDark: '#9367bc', coat: 'cardigan', inner: '#ffffff', sleeve: 'long', cuff: '#9367bc', lip: '#c26a6a', blush: true },
    p5: { skin: '#dea880', skinDark: '#c38b63', hair: '#55371f', hairStyle: 'quiff', sunglasses: true, shirt: '#ffffff', shirtDark: '#d9e0e6',
      sleeve: 'short', trousers: '#2c3e57', lip: '#a65a45' },
  };
  // where everyone is in the world (the wide's camera is the identity)
  const O5 = { x: 262, y: 1476, s: 0.98 };                  // the convertible
  const O4 = { x: 748, y: 1476, s: 0.98 };                  // the hatchback
  const A1 = { x: 232, y: 938, u: 2.25 };                   // the man by the tree (his feet), his shoulder on the trunk
  const A2 = { x: 716, y: 944, u: 2.05 };                   // the woman under the shelter (her hip, on the back bench), beside a post
  const A3 = { x: 312, y: 1186, u: 2.6 };                   // the boy (his feet)
  const P4H = CARS.toWorld(O4, -32, -60), P5H = CARS.toWorld(O5, 26, -40);     // their hips, below the belt line
  const UCAR = 1.8;                                         // the two in the cars
  const TAGS = {                                            // tag anchors in the world
    1: [A1.x + 70, A1.y - 250], 2: [A2.x - 104, A2.y - 96], 3: [A3.x + 34, A3.y - 172],
    4: CARS.toWorld(O4, -150, -150), 5: CARS.toWorld(O5, -150, -136),
  };

  // ---------------------------------------------------------------- the camera
  const WIDE = { s: 1, cx: 540, cy: 960 };
  const MED4 = { s: 2.0, cx: 748, cy: 1372 };
  const MED5 = { s: 1.9, cx: 270, cy: 1366 };
  const TY = CARS.toWorld(O4, 124, -46);
  const TYRE = { s: 3.4, cx: TY[0] - 10, cy: TY[1] - 70 };
  const BOY = { s: 2.2, cx: 300, cy: 1090 };
  const CLOSE4 = { s: 4.3, cx: 722, cy: 1338 };
  const CLOSE5 = { s: 4.2, cx: 292, cy: 1360 };
  const FORK = { s: 1.06, cx: 500, cy: 940 };
  const mixCam = (A, B, k) => ({ s: lerp(A.s, B.s, k), cx: lerp(A.cx, B.cx, k), cy: lerp(A.cy, B.cy, k) });
  function camera(t) {
    if (t < T.push0) return WIDE;
    if (t < T.xray0) return mixCam(WIDE, CLOSE4, ramp(t, T.push0, T.push1 + 0.15));
    if (t < T.d1) return MED4;
    if (t < T.d2) return CLOSE5;
    if (t < T.d3) return TYRE;
    if (t < T.cage5) return CLOSE5;
    if (t < T.e) return MED5;
    if (t < T.f) return MED4;
    if (t < T.g2) return mixCam(BOY, WIDE, ramp(t, T.crane0, T.crane1));
    if (t < T.fork) return MED4;
    if (t < T.i) return mixCam(WIDE, FORK, ramp(t, T.fork + 0.1, T.fork + 1.6));
    return WIDE;
  }
  const toScreen = (cam, x, y) => [540 + (x - cam.cx) * cam.s, 960 + (y - cam.cy) * cam.s];

  // ---------------------------------------------------------------- 1 · the man under the tree
  function p1(g, t) {
    const u = A1.u, sty = STY.p1;
    const hip = [A1.x, A1.y - 42.6 * u];
    const look = keys(t, [[0, -0.2], [LN.b01.t0 + 0.1, -0.2], [LN.b01.t0 + 0.45, 0.5], [6.9, 0.5], [7.4, 0.1]]);
    // the wave-off: his right hand out of the pocket, palm out, two flicks, back into the pocket
    const up = win(t, 5.55, 5.95, 6.55, 6.95), fl = Math.sin(clamp((t - 5.95) / 0.6) * TAU * 2) * (t > 5.95 && t < 6.55 ? 1 : 0);
    const pocketR = [A1.x + 6 * u, hip[1] + 2 * u], pocketL = [A1.x - 6 * u, hip[1] + 2 * u];
    const raised = [A1.x + 19 * u + fl * 7, hip[1] - 22 * u - Math.abs(fl) * 3];
    const hr = [lerp(pocketR[0], raised[0], up), lerp(pocketR[1], raised[1], up)];
    PPL.front(g, {
      x: hip[0], y: hip[1], u, lean: -0.1 + 0.03 * up, breath: breath(t, 0.4),
      legL: { tx: A1.x - 4.5 * u, ty: A1.y, bend: -1, front: true, toe: -0.6 }, legR: { tx: A1.x + 5 * u, ty: A1.y, bend: 1, front: true, toe: 0.6 },
      armL: { tx: pocketL[0], ty: pocketL[1], bend: -1, pose: 'none' },
      armR: { tx: hr[0], ty: hr[1], bend: up > 0.3 ? 1 : 1, pose: up > 0.15 ? 'palm' : 'none', hang: up > 0.15 ? -Math.PI / 2 - 0.1 : undefined },
      head: { turn: look, look: [look * 0.8, 0], blink: blink(t, 11), brow: up > 0.3 ? 0.6 : 0.1, mouth: up > 0.3 ? 'grin' : 'smile', tilt: -0.04 + up * 0.06 },
    }, sty);
  }

  // ---------------------------------------------------------------- 2 · the woman at the table under the shelter
  function p2(g, t) {
    const u = A2.u, sty = STY.p2;
    const fl = win(t, 6.5, 6.62, 7.0, 7.6);               // the flinch at the thunder
    const pull = ramp(t, 7.0, 7.55);                       // then she pulls her cardigan tight
    const y = A2.y - fl * 4;
    const handsTable = [[A2.x - 13 * u, 906], [A2.x + 13 * u, 906]], handsChest = [[A2.x - 5 * u, y - 25 * u], [A2.x + 5 * u, y - 25 * u]];
    const hL = [lerp(handsTable[0][0], handsChest[0][0], pull), lerp(handsTable[0][1], handsChest[0][1], pull)];
    const hR = [lerp(handsTable[1][0], handsChest[1][0], pull), lerp(handsTable[1][1], handsChest[1][1], pull)];
    PPL.front(g, {
      x: A2.x, y, u, lean: 0, breath: breath(t, 1.3), turn: -0.2,
      armL: { tx: hL[0], ty: hL[1], bend: 1, pose: pull > 0.5 ? 'fist' : 'grip' },
      armR: { tx: hR[0], ty: hR[1], bend: -1, pose: pull > 0.5 ? 'fist' : 'grip' },
      head: { turn: keys(t, [[0, 0.3], [6.4, 0.3], [6.6, 0.5], [7.6, 0.45]]), tilt: fl * 0.12, blink: Math.max(blink(t, 22), fl > 0.5 ? 1 : 0),
        brow: -0.2 - fl * 0.6 + pull * 0.2, mouth: fl > 0.3 ? 'o' : 'flat', look: [0.5, 0] },
    }, sty);
  }
  // her lunchbox on the table and two napkins the wind takes
  function table2(g, t) {
    const pull = ramp(t, 7.0, 7.55);
    g.fillStyle = '#4fc3d9'; rr(g, A2.x - 26, 884, 52, 20, 5); g.fill();
    g.fillStyle = '#ffffff'; rr(g, A2.x - 26, 881, 52, 7, 3); g.fill();
    [[A2.x + 60, 2.0, 0], [A2.x - 70, 2.35, 1]].forEach(([x0, t0, i]) => {
      const a = t - t0;
      const x = a < 0 ? x0 : x0 + a * 230 + 40 * Math.sin(a * 3 + i), y = a < 0 ? 894 : 894 - a * 90 + 30 * a * a;
      if (y > 1300) return;
      g.save(); g.translate(x, y); g.rotate(a > 0 ? a * 5 + i : 0.2);
      g.fillStyle = '#ffffff'; g.fillRect(-13, -10, 26, 20); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(-13, 0, 26, 10);
      g.restore();
    });
  }

  // ---------------------------------------------------------------- 3 · the boy in the lightning crouch
  // lift: 0 head down … 1 head up and turned to `turnTo`; stand: 0 crouched … 1 standing (then he runs)
  function p3crouch(g, t, o = {}) {
    const u = A3.u, sty = STY.p3, x = A3.x, fy = A3.y;
    const lift = o.lift || 0, br = (o.breath || 0) * 0.5 * u;
    const dk = { ...sty, trousers: sty.trousersDark, shirt: sty.shirtDark, skin: sty.skinDark };
    const hip = [x + 8 * u, fy - 14 * u + br * 0.3];
    // legs: feet together on their toes (heels up), knees forward and up
    const legP = (dx, s2) => ({ hx: hip[0] + dx, hy: hip[1], tx: x + dx * 0.6, ty: fy - 4.5 * u, bend: 1, foot: Math.PI + 0.55 });
    PPL.leg(g, legP(2.2 * u), u, dk);
    // the torso, curled forward over the thighs
    const lean = lerp(-0.62, -0.42, lift);
    const sh = [hip[0] + Math.sin(lean) * 29 * u, hip[1] - Math.cos(lean) * 29 * u + br];
    g.save();
    g.translate(hip[0], hip[1]); g.rotate(lean);
    g.fillStyle = sty.shirt; rr(g, -8.5 * u, -30 * u, 17 * u, 32 * u, 7 * u); g.fill();
    g.save(); rr(g, -8.5 * u, -30 * u, 17 * u, 32 * u, 7 * u); g.clip();
    g.fillStyle = sty.stripe; for (let i = -2; i <= 2; i++) g.fillRect(i * 4.6 * u - 0.9 * u, -32 * u, 1.8 * u, 36 * u);
    g.restore();
    g.restore();
    PPL.leg(g, legP(-1.2 * u), u, sty);
    // the far arm behind the head, then the head, then the near arm over the ear
    const hc = [sh[0] - lerp(9, 6, lift) * u, sh[1] + lerp(3, -7, lift) * u];
    const look = o.turn ?? -0.75;
    const earF = [hc[0] + 2.2 * u, hc[1] - 0.5 * u], earN = [hc[0] + 4.2 * u, hc[1] + 1.2 * u];
    PPL.arm(g, { sx: sh[0] + 1 * u, sy: sh[1] + 1 * u, tx: earF[0] + 1 * u, ty: earF[1] + 2.2 * u, bend: -1, pose: 'palm', hang: -Math.PI / 2 - 0.5, side: -1 }, u, dk);
    PPL.head(g, hc[0], hc[1], u, { turn: look, tilt: lerp(0.55, 0.05, lift), blink: lift > 0.4 ? (o.blink || 0) : 1, brow: lift > 0.5 ? -0.6 : 0.2,
      mouth: lift > 0.4 ? 'open' : 'flat', mouthK: o.mouthK, open: 0.8, look: [look, lift > 0.5 ? -0.4 : 0.6] }, sty);
    PPL.arm(g, { sx: sh[0] + 3 * u, sy: sh[1] + 2.5 * u, tx: earN[0] + 1 * u, ty: earN[1] + 2.4 * u, bend: -1, pose: 'palm', hang: -Math.PI / 2 - 0.35, side: -1 }, u, sty);
  }
  // the ball beside him
  function ball(g, x, y, r) {
    g.fillStyle = '#ffffff'; ell(g, x, y, r, r); g.fill();
    g.fillStyle = '#1f1f24';
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; poly(g, [[x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62], [x + Math.cos(a + 0.4) * r * 0.9, y + Math.sin(a + 0.4) * r * 0.9], [x + Math.cos(a - 0.4) * r * 0.9, y + Math.sin(a - 0.4) * r * 0.9]]); g.fill(); }
    ell(g, x, y, r * 0.3, r * 0.3); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.5; ell(g, x, y, r, r); g.stroke();
  }

  // ---------------------------------------------------------------- 4 · the grandma in her hatchback
  // her sandwich: a white triangle with a lettuce edge, held at (x, y)
  function sandwich(g, x, y, a, s = 1, bitten = 0) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    if (bitten > 0) {                                        // the bite: a round notch cut out of the corner (shows what's behind)
      g.beginPath(); g.rect(-20, -20, 40, 40);
      g.ellipse(0, -10, 4.8 * bitten, 3.8 * bitten, 0, 0, Math.PI * 2); g.ellipse(3.6, -8, 3.2 * bitten, 2.6 * bitten, 0, 0, Math.PI * 2);
      g.clip('evenodd');
    }
    g.fillStyle = '#f3e1b4'; poly(g, [[-9, 6], [9, 6], [0, -10]]); g.fill();
    g.fillStyle = '#6cc04a'; g.fillRect(-9, 4, 18, 2.5);
    g.fillStyle = '#e7c27a'; poly(g, [[-9, 6], [-7, 6], [0, -8], [0, -10]]); g.fill();
    g.restore();
  }
  function p4(g, t, o = {}) {
    const u = UCAR, sty = STY.p4;
    const [hx, hy] = P4H;
    const S = T.strike;
    const jolt = win(t, S + 0.02, S + 0.09, S + 0.2, S + 0.55);
    // the bites: hand to mouth, open, close, chew
    const bites = [2.1, LN.g01.t1 + 0.15, word('n02', 'still') + 0.15, LN.n03.t0 + 1.6];
    let toMouth = 0, chew = 0, bite = 0;
    for (const b0 of bites) { toMouth = Math.max(toMouth, win(t, b0 - 0.35, b0, b0 + 0.25, b0 + 0.6)); bite = Math.max(bite, win(t, b0 - 0.18, b0 - 0.06, b0, b0 + 0.08)); chew = Math.max(chew, win(t, b0 + 0.1, b0 + 0.2, b0 + 1.2, b0 + 1.4)); }
    const neckY = hy - 30 * u;
    // "Get in!": she turns to the back door, pushes it open, and beckons
    const reachBack = win(t, T.e - 0.05, T.e + 0.3, LN.g02.t1 + 0.6, LN.g02.t1 + 1.0);
    const beckon = t > LN.g02.t0 - 0.1 && t < LN.g02.t1 + 0.7 ? Math.sin((t - LN.g02.t0) * TAU * 2.2) : 0;
    const fly = clamp((t - (S + 0.06)) / 0.52), flying = t > S + 0.06 && t < S + 0.58;
    const restHand = [hx - 6 * u, hy - 17 * u], mouthHand = [hx - 5 * u, hy - 30.5 * u];
    let hand = [lerp(restHand[0], mouthHand[0], toMouth), lerp(restHand[1], mouthHand[1], toMouth)];
    hand[1] -= jolt * 6;
    const catchUp = win(t, S + 0.3, S + 0.5, S + 0.62, S + 0.9);
    hand = [hand[0] + catchUp * 2, hand[1] - catchUp * 14];
    const look = keys(t, [[0, -0.15], [LN.g01.t0 - 0.5, -0.15], [LN.g01.t0 - 0.15, 0.65], [LN.g01.t1 + 0.1, 0.65], [LN.g01.t1 + 0.45, -0.1],
      [T.tick, -0.1], [T.tick + 0.3, 0.15], [T.e - 0.1, 0.15], [T.e + 0.2, 0.75], [T.slam + 0.4, 0.75], [T.slam + 0.8, 0.1]]);
    const shocked = win(t, S + 0.02, S + 0.06, S + 0.7, S + 1.0);
    const head = {
      turn: look - shocked * 0.1, tilt: jolt * 0.08 - reachBack * 0.05, look: [look, shocked ? -0.4 : 0.1],
      blink: blink(t, 44, [S + 0.85]), brow: shocked * 0.9 + reachBack * 0.3,
      mouth: shocked > 0.2 ? 'o' : bite > 0.2 ? 'bite' : chew > 0 ? 'chew' : 'smile', open: chew > 0 ? 0.5 + 0.5 * Math.sin(t * 16) : 0,
      mouthK: talk(t, 'g01') || talk(t, 'g02') || undefined,
    };
    const held = (gg, wx, wy, ang) => { if (!flying) sandwich(gg, wx + Math.cos(ang) * 6, wy + Math.sin(ang) * 6 - 2, -0.3 + toMouth * 0.75, 1.15, t > 2.1 ? 1 : 0); };
    // her right arm: resting, or back to the door and beckoning
    const doorHand = CARS.toWorld(O4, 34, -128);
    const rArm = reachBack > 0.02
      ? { tx: lerp(hx + 9 * u, doorHand[0] - 6 + beckon * 6, reachBack), ty: lerp(hy - 12 * u, doorHand[1] + beckon * 3, reachBack), bend: 1, pose: reachBack > 0.5 ? 'palm' : 'open', hang: reachBack > 0.5 ? -Math.PI / 2 + 0.3 + beckon * 0.25 : undefined }
      : { tx: hx + 9 * u, ty: hy - 12 * u, bend: 1, pose: 'open' };
    PPL.front(g, {
      x: hx, y: hy - jolt * 5, u, lean: reachBack * 0.12, breath: breath(t, 2.0), turn: -0.3,
      armL: { tx: hand[0], ty: hand[1], bend: 1, pose: 'grip', held },
      armR: rArm,
      head,
    }, sty);
    if (flying) {                                            // up and back down into the same hand
      const k = fly, x = lerp(restHand[0] - 6, hand[0] + 6, k), y = restHand[1] - 4 - Math.sin(k * Math.PI) * 40;
      sandwich(g, x, y, -0.3 + k * 4.2, 1.15, 1);
    }
  }

  // ---------------------------------------------------------------- 5 · the young man in the convertible
  function p5(g, t, o = {}) {
    if (t >= T.go + 0.25) return;                            // out of the car and running
    const u = UCAR, sty = STY.p5;
    const [hx, hy] = P5H;
    const pats = [LN.c01.t0 - 0.1, LN.c01.t0 + 0.25];
    let pat = 0; for (const p of pats) pat = Math.max(pat, win(t, p - 0.12, p, p + 0.02, p + 0.16));
    const reach = win(t, LN.c01.t0 - 0.45, LN.c01.t0 - 0.2, LN.c01.t0 + 0.55, LN.c01.t0 + 0.9);
    const wheelP = CARS.toWorld(O5, -30, -104);
    const hand = [lerp(hx - 8 * u, wheelP[0], reach), lerp(hy - 12 * u, wheelP[1], reach) + pat * 6];
    // after the strike: he stares across at her car, says "Same tyres", looks down, then up at his roof, and gulps
    const stare = win(t, T.strike + 0.3, T.strike + 0.6, T.cage5 + 1.2, T.cage5 + 1.6);
    const down = win(t, LN.c02.t0 + 0.1, LN.c02.t0 + 0.35, LN.c02.t1 - 0.05, LN.c02.t1 + 0.15);
    const upLook = win(t, LN.c02.t1, LN.c02.t1 + 0.3, T.e + 0.4, T.e + 0.8);
    const gulp = win(t, T.cage5 + 0.35, T.cage5 + 0.45, T.cage5 + 0.75, T.cage5 + 0.85);
    const rise = ramp(t, T.go - 0.25, T.go + 0.25);
    const turn = t < T.strike ? keys(t, [[0, -0.3], [LN.c01.t0 - 0.3, -0.3], [LN.c01.t0, 0.25], [LN.c01.t1 + 0.4, 0.25], [LN.c01.t1 + 0.9, -0.2]])
      : lerp(-0.2, 0.75, stare) * (1 - down * 0.6);
    PPL.front(g, {
      x: hx, y: hy - rise * 14 * u, u, lean: -0.08, breath: breath(t, 3.1), turn: -0.35,
      armL: { tx: hand[0], ty: hand[1], bend: -1, pose: reach > 0.5 ? 'palm' : 'open', hang: reach > 0.5 ? Math.PI * 0.55 : undefined },
      armR: { tx: hx + 9 * u, ty: hy - 10 * u, bend: -1, pose: 'open' },
      head: { turn, tilt: -upLook * 0.18 + down * 0.15, look: [down ? 0 : turn, down * 0.9 - upLook * 1.0], blink: blink(t, 55), brow: t > T.strike ? 0.7 + upLook * 0.4 : 0.3,
        mouth: gulp > 0.3 ? 'gulp' : t > T.strike ? 'flat' : 'grin', mouthK: talk(t, 'c01') || talk(t, 'c02') || undefined },
    }, sty);
  }

  // ---------------------------------------------------------------- the run: each one's path to her back door
  const DOOR = CARS.toWorld(O4, 70, 6);                     // the ground under her open back door
  const RUN = {
    1: { pts: [[A1.x, A1.y], [520, 1215], [DOOR[0] - 60, 1520]], t0: T.go + 0.1, v: 205, uA: A1.u, uB: 2.1 },
    2: { pts: [[A2.x, A2.y + 4], [800, 1004], [870, 1250], [DOOR[0] + 20, 1520]], t0: T.go + 0.2, v: 190, uA: 2.05, uB: 2.1 },
    3: { pts: [[A3.x, A3.y], [560, 1300], [DOOR[0] - 30, 1520]], t0: T.go - 0.05, v: 215, uA: A3.u, uB: 2.1 },
    5: { pts: [[P5H[0] + 10, 1500], [DOOR[0] - 90, 1528]], t0: T.go + 0.25, v: 180, uA: 2.1, uB: 2.1 },
  };
  function along(R, d) {                                     // a point at distance d along the waypoints, and the heading
    let rem = d;
    for (let i = 1; i < R.pts.length; i++) {
      const [ax, ay] = R.pts[i - 1], [bx, by] = R.pts[i], L0 = Math.hypot(bx - ax, by - ay);
      if (rem <= L0 || i === R.pts.length - 1) { const k = clamp(rem / L0); return { x: lerp(ax, bx, k), y: lerp(ay, by, k), dx: bx - ax, done: rem > L0 }; }
      rem -= L0;
    }
  }
  function runner(g, t, n, sty, carry) {
    const R = RUN[n]; if (t < R.t0) return null;
    const dt = t - R.t0, d = R.v * (dt < 0.35 ? dt * dt / 0.7 : dt - 0.175);
    const P = along(R, d);
    const kY = clamp((P.y - 930) / (1530 - 930)), u = lerp(R.uA, R.uB, kY);
    const hipY = P.y - 40 * u + 2.5 * u * Math.abs(Math.sin(d / (16 * u) * Math.PI));
    PPL.side(g, { x: P.x, y: hipY, u, dir: P.dx >= 0 ? 1 : -1, lean: 0.22, phase: d / (32 * u), armSwing: 1, carry,
      head: { blink: 0, mouth: 'open', open: 0.4, brow: 0.6 } }, sty);
    return P;
  }

  // the heads in her car once the door has shut: three squeezed in the back, the driver of the convertible beside her
  function insideHeads(g, t) {
    if (t < T.slam - 0.05) return;
    const u = 1.55;
    const B = (lx, ly, n, turn) => { const [x, y] = CARS.toWorld(O4, lx, ly); PPL.head(g, x, y, u, { turn, blink: blink(t, 70 + n), mouth: n === 3 ? 'grin' : 'smile', look: [turn, 0] }, STY['p' + n]); };
    B(44, -142, 1, 0.3); B(70, -138, 3, -0.2); B(96, -143, 2, -0.35);
    const [fx, fy] = CARS.toWorld(O4, -2, -150);
    PPL.head(g, fx, fy, 1.6, { turn: 0.2, blink: blink(t, 78), mouth: 'flat', brow: 0.4 }, STY.p5);
  }

  // ---------------------------------------------------------------- the world, painted
  const GH = {                                              // the dotted outlines where they were: [x, y, u, kind]
    1: [A1.x, A1.y, A1.u, 'stand'], 2: [A2.x, A2.y + 4, A2.u, 'sit'], 3: [A3.x, A3.y, A3.u, 'crouch'], 5: [P5H[0], P5H[1] + 6, UCAR, 'sit'],
  };
  const leftAt = (n) => (n === 5 ? T.go + 0.2 : RUN[n].t0 + 0.15);
  // the second bolt's paths, each 0..1 over its window
  const FK = () => ({
    bolt: clamp((T_ - T.fork) / 0.08),
    tree: ramp(T_, T.fork + 0.05, T.fork + 0.5), side1: win(T_, T.fork + 0.45, T.fork + 0.6, T.fork + 1.9, T.fork + 2.4),
    post: ramp(T_, T.fork + 0.7, T.fork + 1.15), side2: win(T_, T.fork + 1.1, T.fork + 1.25, T.fork + 2.5, T.fork + 3.0),
    ring: clamp((T_ - (T.fork + 1.6)) / 1.7), ringA: 1 - ramp(T_, T.fork + 3.1, T.fork + 3.6),
  });
  let T_ = 0;
  function glowPath(g, pts, k, w = 6, a = 1) {
    if (k <= 0 || a <= 0) return;
    const n = pts.length - 1, m = k * n, f = Math.floor(m), seg = [];
    for (let i = 0; i <= Math.min(f, n); i++) seg.push(pts[i]);
    if (f < n) { const A = pts[f], B = pts[f + 1], v = m - f; seg.push([lerp(A[0], B[0], v), lerp(A[1], B[1], v)]); }
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha *= a;
    const path = () => { g.beginPath(); seg.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
    path(); g.strokeStyle = 'rgba(140,200,255,0.45)'; g.lineWidth = w * 4; g.stroke();
    path(); g.strokeStyle = 'rgba(255,240,150,0.95)'; g.lineWidth = w * 1.8; g.stroke();
    path(); g.strokeStyle = '#ffffff'; g.lineWidth = w * 0.8; g.stroke();
    g.restore();
  }
  function spark(g, x0, y0, x1, y1, k, seed) {               // a side flash jumping a gap: a short jagged arc
    if (k <= 0) return;
    WD.bolt(g, WD.boltPath(x0, y0, x1, y1, seed, 4, 0.6), 1, k, 3.5);
  }

  function world(g, t, cam) {
    T_ = t;
    const fl = WD.flick(t);
    WD.sky(g);
    WD.storm(g, t, { flick: fl });
    const far = [[0, 870, 452, 800, 640, 31], [6.45, 950, 470, 896, 644, 32], [16.2, 1010, 500, 990, 640, 33], [38.6, 980, 490, 950, 640, 34]];
    for (const [t0, x0, y0, x1, y1, sd] of far) {
      const a = t < t0 ? 0 : t - t0 < 0.12 ? 1 : 1 - (t - t0 - 0.12) / 0.35;
      if (a > 0) { const P0 = WD.boltPath(x0, y0, x1, y1, sd, 6, 0.55); WD.bolt(g, P0, 1, a, 10); WD.bolt(g, WD.boltPath(P0[2][0], P0[2][1], P0[2][0] + 70, P0[2][1] + 96, sd + 9, 4, 0.5), 1, a * 0.9, 5); }
    }
    WD.land(g, t);
    // the bus on the back road through the run, the man with the mole at a window
    if (t > T.go - 0.4 && t < T.g2) WD.bus(g, 60 + (t - (T.go - 0.4)) * 230, { cameo: true });
    WD.pathAndParking(g);
    const rain = ramp(t, 9.2, 10.4);
    if (rain > 0) {
      g.save(); g.globalAlpha *= 0.35 * rain; g.strokeStyle = '#d9e4f2'; g.lineWidth = 2;
      for (let i = 0; i < 40; i++) { const x = 760 + (i * 37) % 360, y = 660 + ((i * 53 + t * 900) % 200); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 26); g.stroke(); }
      g.restore();
    }
    WD.tree(g, t, { sway: wind(t) });
    if (t < T.go + 0.25) p1(g, t);
    WD.shelterBack(g);
    if (t < T.go + 0.3) p2(g, t);
    WD.shelterFront(g);
    table2(g, t);
    // the dotted outlines and their places once they've run (the fork lights some of them)
    const F = FK();
    const hot = { 1: t > T.fork && t < T.i ? F.side1 : 0, 2: t > T.fork && t < T.i ? F.side2 : 0, 3: 0, 5: 0 };
    if (t > T.fork && t < T.i) {                             // the ground current passing under the crouch
      const rx = 60 + F.ring * 860; const dx = A3.x - WD.TREE.x, dy = (A3.y - WD.TREE.y) / 0.36;
      hot[3] = F.ringA * clamp(1 - Math.abs(Math.hypot(dx, dy) - rx) / 140);
    }
    const jA = (n) => (t < T.j ? 1 : 1 - ramp(t, T.j + 0.25 * [0, 0, 1, 2, 0, 3][n], T.j + 0.25 * [0, 0, 1, 2, 0, 3][n] + 0.4));
    for (const n of [1, 2, 3]) if (t > leftAt(n)) UI.ghostOutline(g, GH[n][0], GH[n][1], GH[n][2], GH[n][3], { a: ramp(t, leftAt(n), leftAt(n) + 0.3) * jA(n), hot: hot[n], lw: 1.4 });
    // the boy: crouched, lifting his head to shout, then standing and running
    const lift = Math.max(win(t, LN.b01.t0 - 0.25, LN.b01.t0 + 0.05, LN.b01.t1 + 0.1, LN.b01.t1 + 0.5), win(t, LN.b02.t0 - 0.3, LN.b02.t0, LN.b02.t1 + 0.2, LN.b02.t1 + 0.7));
    const turn3 = t < 15 ? -0.75 : lerp(-0.75, 0.55, ramp(t, LN.b02.t0 - 0.35, LN.b02.t0 - 0.05));
    if (t < T.stand + 0.05) {
      if (t < T.go - 0.05) ball(g, A3.x + 46, A3.y - 14, 15);
      p3crouch(g, t, { lift, turn: turn3, mouthK: talk(t, 'b01') || talk(t, 'b02') || undefined, blink: blink(t, 33), breath: breath(t, 0.9, 0.4) });
    } else if (t < RUN[3].t0) {                              // up out of the crouch, the ball scooped under his arm
      const k = ramp(t, T.stand, RUN[3].t0);
      PPL.front(g, { x: A3.x, y: A3.y - lerp(18, 41.5, k) * A3.u, u: A3.u, lean: 0, turn: 0.4,
        legL: { tx: A3.x - 4 * A3.u, ty: A3.y, bend: -1, front: true }, legR: { tx: A3.x + 4 * A3.u, ty: A3.y, bend: 1, front: true },
        armL: { tx: A3.x - 9 * A3.u, ty: A3.y - 20 * A3.u - k * 10 * A3.u, bend: -1, pose: 'fist' },
        armR: { tx: A3.x + 8 * A3.u, ty: A3.y - 26 * A3.u - k * 12 * A3.u, bend: 1, pose: 'grip', held: (gg, x, y) => ball(gg, x + 10, y + 6, 15) },
        head: { turn: 0.5, look: [0.6, 0.2], blink: 0, brow: 0.5, mouth: 'flat' } }, STY.p3);
    }
    // the runners on the lawn (behind the cars)
    const ballCarry = (gg, u, d) => ball(gg, d * 8 * u, -18 * u, 15 * u / A3.u);
    const onLawn = (n) => { const R = RUN[n]; if (t < R.t0 || t >= T.g2) return; const P = along(R, R.v * Math.max(0, t - R.t0 - 0.175)); if (P.y < 1460) runner(g, t, n, STY['p' + n], n === 3 ? ballCarry : null); };
    [1, 2, 3].forEach(onLawn);
    // the cars and the two inside them
    const door5 = ramp(t, T.go - 0.45, T.go - 0.1) * (1 - ramp(t, T.j, T.j + 0.3));
    CARS.cvBack(g, O5);
    p5(g, t);
    if (t > T.go + 0.2) UI.ghostOutline(g, GH[5][0] + 2, GH[5][1] + 8, 1.55, 'sit', { a: ramp(t, T.go + 0.2, T.go + 0.5) * jA(5), lw: 1.1 });
    CARS.cvFront(g, { ...O5, flutter: wind(t), xray: t > T.cage5 && t < T.e ? ramp(t, T.cage5, T.cage5 + 0.2) : 0, doorOpen: door5 }, t);
    if (t > T.cage5 && t < T.e) CARS.cvCage(g, { ...O5, a: ramp(t, T.cage5, T.cage5 + 0.2) }, t);
    const S = T.strike;
    const flat = ramp(t, S + 0.34, S + 0.46);
    const doorOpen = ramp(t, T.e + 0.15, T.e + 0.45) * (1 - ramp(t, T.slam, T.slam + 0.15));
    CARS.hbBack(g, { ...O4, doorOpen: ramp(t, T.e + 0.15, T.e + 0.45) * (1 - ramp(t, T.slam, T.slam + 0.15)) });
    insideHeads(g, t);
    p4(g, t);
    // the pile-in: each one climbs through the doorway (drawn under the car's body, which hides them going in)
    if (t >= T.g2 && t < T.slam + 0.1) pileIn(g, t, 'inside');
    const xr4 = t > T.xray0 && t < T.xray1 ? win(t, T.xray0, T.xray0 + 0.2, T.xray1 - 0.2, T.xray1) : 0;
    CARS.hbFront(g, { ...O4, flat, xray: xr4, doorOpen, steam: t > T.slam ? 0.5 * ramp(t, T.slam, T.slam + 2) : 0 });
    if (xr4 > 0) CARS.hbCage(g, { ...O4, a: xr4 });
    // the strike: the bolt, the current over her car's metal, the tyre, the smoke
    if (t >= S && t < S + 1.6) {
      const k = clamp((t - S) / 0.07), b = t - S;
      const a = b < 0.12 ? 1 : b < 0.2 ? 0.45 : b < 0.3 ? 1 : 1 - clamp((b - 0.3) / 0.4);
      const hit = CARS.toWorld(O4, 36, -182);
      WD.bolt(g, WD.boltPath(990, 560, hit[0], hit[1], 77, 14, 0.22), k, a, 11);
    }
    const ck = ramp(t, S + 0.03, S + 0.38), ca = 1 - ramp(t, S + 0.9, S + 2.2);
    if (t > S) CARS.hbCurrent(g, { ...O4, k: ck, a: ca });
    const tyre = CARS.toWorld(O4, 124, -46);
    CARS.smoke(g, tyre[0], tyre[1] - 10, t, S + 0.36, 0.9);
    if (t >= T.g2 && t < T.slam + 0.1) pileIn(g, t, 'front');
    // the driver of the convertible out on the parking strip, in front of the cars
    if (t >= RUN[5].t0 && t < T.g2) runner(g, t, 5, STY.p5, null);
    [1, 2, 3].forEach((n) => { const R = RUN[n]; if (t < R.t0 || t >= T.g2) return; const P = along(R, R.v * Math.max(0, t - R.t0 - 0.175)); if (P.y >= 1460) runner(g, t, n, STY['p' + n], n === 3 ? ballCarry : null); });
    // the second bolt: forked, onto the tree and the shelter's roof, then its paths where they were
    if (t > T.fork && t < T.i) {
      const top = [470, 300], fork = [400, 470], treeTop = [WD.TREE.x + 4, 600], roof = [610, 704];
      const a = F.bolt * (1 - ramp(t, T.fork + 0.35, T.fork + 0.7));
      WD.bolt(g, [top, [452, 352], [420, 410], fork, [330, 500], [262, 540], treeTop], F.bolt, a, 7);
      WD.bolt(g, [fork, [470, 540], [520, 600], [566, 650], roof], F.bolt, a, 6);
      // the tree: down the trunk, and across to where he stood
      glowPath(g, [treeTop, [WD.TREE.x, 700], [WD.TREE.x + 4, 760], [WD.TREE.x + 14, 790]], F.tree, 5, 1 - ramp(t, T.fork + 2.2, T.fork + 2.8));
      spark(g, WD.TREE.x + 20, 792, A1.x - 18, 796, F.side1, 501);
      // the shelter: down the post beside her seat, and across to her
      glowPath(g, [roof, [WD.SH.x1 - 30, 720], [WD.SH.x1 - 9, 790], [WD.SH.x1 - 9, 900]], F.post, 5, 1 - ramp(t, T.fork + 2.7, T.fork + 3.2));
      spark(g, WD.SH.x1 - 16, 892, A2.x + 22, 892, F.side2, 502);
      // the ground current: rings out from the tree's roots across the grass
      if (F.ring > 0 && F.ringA > 0) {
        g.save(); g.globalAlpha *= F.ringA;
        for (let i = 0; i < 3; i++) {
          const k = clamp(F.ring - i * 0.12); if (k <= 0) continue;
          const rx = 60 + k * 860;
          g.strokeStyle = `rgba(255,236,120,${0.85 * (1 - k * 0.6)})`; g.lineWidth = 7 - i * 1.5;
          g.shadowColor = 'rgba(255,220,90,0.9)'; g.shadowBlur = 16;
          g.beginPath(); g.ellipse(WD.TREE.x, WD.TREE.y, rx, rx * 0.36, 0, 0, TAU); g.stroke();
        }
        g.restore();
      }
    }
    // the outlines on top of the fork's light (so the red reads)
    if (t > T.fork && t < T.i) for (const n of [1, 2, 3]) if (hot[n] > 0) UI.ghostOutline(g, GH[n][0], GH[n][1], GH[n][2], GH[n][3], { a: 1, hot: hot[n], lw: 1.6 });
  }

  // the pile-in at her open back door: the boy, the woman, the convertible's driver, the man; then the door slams
  const PILE = [[3, 0.06], [2, 0.58], [5, 1.1], [1, 1.62]];       // one, two, three, four into the doorway
  function pileIn(g, t, layer) {                             // layer 'front': still running up; 'inside': climbing through the doorway
    for (const [n, dt] of PILE) {
      const t0 = T.g2 + dt, arrive = t0 + 0.26, gone = arrive + 0.34;
      if (t < t0 - 0.42 || t > gone) continue;
      const inPhase = t >= arrive;
      if ((layer === 'inside') !== inPhase) continue;
      const u = 2.0, door = CARS.toWorld(O4, 64, 0);
      let x, y, sc = 1, lean = 0.3, swing = 1;
      if (!inPhase) { const k = clamp((t - (t0 - 0.42)) / (arrive - (t0 - 0.42))); x = lerp(door[0] - 330, door[0] - 6, k * (2 - k)); y = 1530; }
      else { const k = ez((t - arrive) / (gone - arrive)); x = lerp(door[0] - 6, door[0] + 18, k); y = lerp(1530, 1468, k); sc = 1 - 0.18 * k; lean = 0.3 + 0.5 * k; swing = 0.3; }
      const d = x - (door[0] - 300);
      PPL.side(g, { x, y: y - 40 * u * sc, u: u * sc, dir: 1, lean, phase: d / (32 * u), armSwing: swing,
        carry: n === 3 ? (gg, uu, dd) => ball(gg, dd * 8 * uu, -18 * uu, 15 * uu / A3.u) : null, head: { mouth: 'open', open: 0.4, brow: 0.6 } }, STY['p' + n]);
    }
  }

  // ---------------------------------------------------------------- inside her car: the five of them, close, from the dashboard
  function interior(g, t) {
    g.fillStyle = '#6b625c'; g.fillRect(0, 0, 1080, 1920);
    const view = (pts) => {                                   // a window: blue sky, the storm still on the horizon, the park; steamed
      g.save(); poly(g, pts); g.clip();
      const sk = g.createLinearGradient(0, 290, 0, 560); sk.addColorStop(0, '#2a8fe8'); sk.addColorStop(1, '#a7dcff');
      g.fillStyle = sk; g.fillRect(0, 260, 1080, 420);
      g.fillStyle = '#2c3150'; ell(g, 780, 500, 300, 60); g.fill(); ell(g, 1000, 470, 240, 86); g.fill(); ell(g, 620, 515, 160, 36); g.fill();
      const fa = t > LN.n06.t0 + 1.9 && t < LN.n06.t0 + 2.25 ? 1 - (t - (LN.n06.t0 + 1.9)) / 0.35 : 0;
      if (fa > 0) WD.bolt(g, WD.boltPath(890, 460, 870, 530, 91, 4, 0.5), 1, fa, 6);
      g.fillStyle = '#6cc757'; g.fillRect(0, 530, 1080, 140);
      g.fillStyle = 'rgba(236,242,246,0.36)'; g.fillRect(0, 260, 1080, 420);        // steam
      g.restore();
    };
    view([[200, 300], [880, 300], [930, 600], [150, 600]]);
    view([[10, 320], [170, 300], [130, 620], [10, 660]]);
    view([[910, 300], [1070, 320], [1070, 660], [950, 620]]);
    g.fillStyle = '#d6cdbf'; rr(g, -60, -80, 1200, 400, 90); g.fill();           // the roof lining
    g.fillStyle = '#fff4d6'; rr(g, 470, 200, 140, 30, 12); g.fill();             // the dome light
    g.fillStyle = '#c8bead'; poly(g, [[170, 300], [200, 300], [150, 600], [130, 620]]); g.fill(); poly(g, [[880, 300], [910, 300], [950, 620], [930, 600]]); g.fill();
    // the back seat and its headrests
    g.fillStyle = '#454c5c'; rr(g, 40, 560, 1000, 940, 90); g.fill();
    g.fillStyle = '#505869'; [300, 540, 780].forEach((x) => { rr(g, x - 100, 520, 200, 120, 40); g.fill(); });
    const atHer = ramp(t, LN.n06.t0 + 0.25, LN.n06.t0 + 0.7);
    const share = ramp(t, LN.n06.t0 + 0.9, LN.n06.t0 + 1.5), took = t > LN.n06.t0 + 1.45;   // she offers him half her sandwich; he takes it
    const BU = 9.3;
    // the three in the back, squeezed shoulder to shoulder: the man, the boy with his ball, the woman; they turn to her as the line lands
    PPL.front(g, { x: 300, y: 1066, u: BU, breath: breath(t, 0.2), turn: 0.1,
      armL: { tx: 250, ty: 1160, bend: 1, pose: 'none' }, armR: { tx: 350, ty: 1160, bend: -1, pose: 'none' },
      head: { turn: lerp(0.15, 0.6, atHer), look: [lerp(0.2, 0.8, atHer), 0], blink: blink(t, 81), mouth: 'smile', brow: 0.2 } }, STY.p1);
    PPL.front(g, { x: 780, y: 1066, u: BU, breath: breath(t, 1.2), turn: -0.1,
      armL: { tx: 730, ty: 1160, bend: 1, pose: 'none' }, armR: { tx: 830, ty: 1160, bend: -1, pose: 'none' },
      head: { turn: lerp(-0.2, 0.3, atHer), look: [lerp(-0.2, 0.6, atHer), 0.1], blink: blink(t, 82), mouth: 'smile', brow: 0.1 } }, STY.p2);
    PPL.front(g, { x: 540, y: 1090, u: BU, breath: breath(t, 2.2), turn: 0,
      armL: { tx: 470, ty: 905, bend: 1, pose: 'grip' }, armR: { tx: 610, ty: 905, bend: -1, pose: 'grip' },
      headAfterArms: false,
      head: { turn: lerp(0, 0.45, atHer), look: [lerp(0, 0.8, atHer), 0.2], blink: blink(t, 83), mouth: 'grin', brow: 0.3 } }, STY.p3);
    ball(g, 540, 930, 78);
    // the two in front, near us: the convertible's driver (left), her at the wheel (right), their seat backs behind them
    g.fillStyle = '#3b404d'; rr(g, 40, 1050, 420, 1000, 90); g.fill(); rr(g, 620, 1050, 420, 1000, 90); g.fill();
    g.fillStyle = '#464c5a'; rr(g, 150, 1000, 200, 130, 40); g.fill(); rr(g, 730, 1000, 200, 130, 40); g.fill();
    const FU = 11.6;
    const meet = [540, 1440], rest5 = [330, 1700];
    const his = took ? [lerp(meet[0] - 20, 400, ramp(t, LN.n06.t0 + 1.5, LN.n06.t0 + 2.0)), lerp(meet[1], 1560, ramp(t, LN.n06.t0 + 1.5, LN.n06.t0 + 2.0))]
      : [lerp(rest5[0], meet[0] - 30, ramp(t, LN.n06.t0 + 1.15, LN.n06.t0 + 1.45)), lerp(rest5[1], meet[1] + 10, ramp(t, LN.n06.t0 + 1.15, LN.n06.t0 + 1.45))];
    PPL.front(g, { x: 250, y: 1706, u: FU, breath: breath(t, 0.7), turn: 0.2,
      armL: { tx: 190, ty: 1800, bend: 1, pose: 'none' },
      armR: { tx: his[0], ty: his[1], bend: -1, pose: 'grip', held: took ? (gg, x, y) => sandwich(gg, x + 6, y - 16, -0.2, 6.5, 1) : null },
      head: { turn: lerp(0.25, 0.55, atHer), look: [lerp(0.4, 0.8, atHer), 0], blink: blink(t, 84), mouth: took ? 'chew' : 'smile', open: 0.5 + 0.5 * Math.sin(t * 13), brow: 0.2 } }, STY.p5);
    const shrug = win(t, LN.n06.t1 - 0.6, LN.n06.t1 - 0.4, LN.n06.t1 + 0.1, LN.n06.t1 + 0.4);
    const passHand = took ? [lerp(meet[0] + 30, 720, ramp(t, LN.n06.t0 + 1.5, LN.n06.t0 + 2.0)), lerp(meet[1], 1640, ramp(t, LN.n06.t0 + 1.5, LN.n06.t0 + 2.0))]
      : [lerp(720, meet[0] + 30, share), lerp(1640, meet[1], share)];
    PPL.front(g, { x: 830, y: 1706 - shrug * 30, u: FU, breath: breath(t, 1.7), turn: -0.2,
      armL: { tx: passHand[0], ty: passHand[1], bend: 1, pose: 'grip', held: !took ? (gg, x, y) => sandwich(gg, x - 6, y - 18, 0.3, 6.5, 0) : null },
      armR: { tx: 890, ty: 1800, bend: -1, pose: 'none' },
      head: { turn: lerp(-0.3, 0.05, shrug), look: [lerp(-0.5, 0.0, shrug), 0], blink: blink(t, 85), mouth: shrug > 0.3 ? 'grin' : 'smile', brow: 0.3 + shrug * 0.5 } }, STY.p4);
  }

  // ---------------------------------------------------------------- overlays on the screen
  function overlays(g, t, cam) {
    // the strip and the stopwatch: on frame 0, gone when time runs out
    const out = ramp(t, T.ring1 + 0.05, T.ring1 + 0.35);
    if (out < 1) {
      g.save(); g.globalAlpha *= 1 - out; g.translate(0, out * 30);
      UI.strip(g, 'ONLY ONE OF THEM', { x: 64, y: 288, size: 108, rot: -0.012 });
      UI.strip(g, 'IS SAFE.', { x: 64, y: 424, size: 108, rot: -0.012 });
      const k = 1 - clamp((t - T.ring0) / 10);
      const pulse = [1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((m, i) => Math.max(m, win(t - T.ring0, i - 0.02, i + 0.04, i + 0.1, i + 0.3) * (i >= 7 ? 1 : 0.5)), 0);
      UI.stopwatch(g, 486, 486, 58, k, { pulse });
      g.restore();
    }
    // number tags over the five through the search
    const tagA = t < T.ring1 + 0.3 ? 1 : 1 - ramp(t, T.ring1 + 0.3, T.ring1 + 0.5);
    if (t < T.push0 + 0.2) for (const n of [1, 2, 3, 4, 5]) { const [sx, sy] = toScreen(cam, ...TAGS[n]); UI.tag(g, sx, sy, n, { alpha: n === 4 ? 1 : tagA }); }
    // speech bubbles
    const bub = (id, text, bx, by, ax, ay, o = {}) => {
      const L0 = LN[id], out = o.out ?? L0.t1 + 0.35, k = ramp(t, L0.t0 - 0.12, L0.t0 + 0.08) * (1 - ramp(t, out, out + 0.15));
      if (k <= 0) return;
      const [mx, my] = o.screen ? [ax, ay] : toScreen(cam, ax, ay), [cx, cy] = o.screen ? [bx, by] : toScreen(cam, bx, by);
      UI.bubble(g, text, cx, cy, mx, my, { k, size: o.size || 46, maxW: o.maxW || 420 });
    };
    if (t < T.ring1 + 0.6) {
      bub('b01', 'GET AWAY FROM THE TREE!', 592, 988, A3.x - 22, A3.y - 98, { maxW: 360, stop: 22 });
      bub('c01', 'RUBBER TYRES. I’M SAFE.', 206, 1166, P5H[0] - 16, P5H[1] - 86, { maxW: 290, stop: 6 });
      bub('g01', 'OH, IT’S MILES AWAY.', 596, 1166, P4H[0] - 16, P4H[1] - 92, { maxW: 290, stop: 6 });
    }
    // her tag in the medium, with its tick; the diagram's label
    if (t >= T.push0 + 0.2 && t < T.d1) {
      const anchor = t < T.xray0 ? CARS.toWorld(O4, -84, -160) : TAGS[4];
      const [sx, sy] = toScreen(cam, ...anchor);
      UI.tag(g, sx, sy, 4, { tick: ramp(t, T.tick, T.tick + 0.3), r: t < T.xray0 ? 52 : 44 });
    }
    if (t > T.xray0 && t < T.xray1) {
      const [lx, ly] = toScreen(cam, ...CARS.toWorld(O4, 40, -182));
      UI.label(g, 'METAL ALL ROUND', 540, 640, { k: ramp(t, T.xray0, T.xray0 + 0.15), align: 'center', size: 58, lx, ly });
    }
    // her tyre, close: not the rubber
    if (t >= T.d2 && t < T.d3) {
      const [lx, ly] = toScreen(cam, ...CARS.toWorld(O4, 124, -30));
      UI.label(g, 'NOT THE RUBBER', 540, 560, { k: ramp(t, T.d2, T.d2 + 0.12), align: 'center', size: 64, lx, ly });
    }
    // his car: "Same tyres…", then the cloth roof
    if (t >= T.d3 && t < T.e) {
      bub('c02', 'SAME TYRES…', 758, 846, ...toScreen(cam, P5H[0] + 13, P5H[1] - 78), { screen: true, maxW: 400, size: 58, stop: 8, out: T.cage5 - 0.2 });
      if (t > T.cage5) { const [lx, ly] = toScreen(cam, ...CARS.toWorld(O5, 50, -160)); UI.label(g, 'CLOTH ROOF', 540, 560, { k: ramp(t, T.cage5, T.cage5 + 0.15), align: 'center', size: 64, lx, ly }); }
    }
    // "Get in!" and the boy's answer
    if (t >= T.e && t < T.f) bub('g02', 'GET IN!', 250, 720, ...toScreen(cam, P4H[0] - 15, P4H[1] - 84), { screen: true, size: 58, stop: 8 });
    if (t >= T.f && t < T.go) bub('b02', 'CROUCHING IS SAFER!', 742, 756, ...toScreen(cam, A3.x - 14, A3.y - 104), { screen: true, maxW: 420, stop: 14 });
    // the tags staying where they were, from the run to the end (the fork's what-if, then the hop onto her roof)
    const showSpots = (t > T.go && t < T.g2) || (t > T.fork && t < T.i) || t > T.j;
    if (showSpots) {
      for (const n of [1, 2, 3, 5]) {
        if (t < leftAt(n)) continue;
        const base = n === 5 ? TAGS[5] : n === 2 ? [A2.x - 86, A2.y - 104] : n === 1 ? [A1.x + 70, A1.y - 250] : [A3.x + 34, A3.y - 172];
        let [x, y] = toScreen(cam, ...base);
        if (t > T.j) {                                        // the hop: an arc up onto her roof, into a little stack
          const i = [0, 0, 1, 2, 0, 3][n], h0 = T.j + 0.25 * i, k = ez(clamp((t - h0) / 0.55));
          const [rx, ry] = toScreen(cam, ...CARS.toWorld(O4, -40 + i * 26, -230 - i * 4));
          x = lerp(x, rx, k); y = lerp(y, ry, k) - Math.sin(k * Math.PI) * 160;
        }
        UI.tag(g, x, y, n, { alpha: ramp(t, Math.max(leftAt(n), t > T.j ? 0 : leftAt(n)), leftAt(n) + 0.3), r: 34 });
      }
      if (t > T.j) { const [x, y] = toScreen(cam, ...CARS.toWorld(O4, 64, -232)); UI.tag(g, x, y, 4, { tick: 1, r: 34 }); }
    }
    // IF THEY'D STAYED: from the fork's first frame
    if (t >= T.fork && t < T.i) UI.strip(g, 'IF THEY’D STAYED', { x: 64, y: 300, size: 96, rot: -0.012 });
    // the rule, under her line inside the car
    if (t >= T.rule && t < T.j) {
      const k = ramp(t, T.rule, T.rule + 0.15);
      g.save(); g.globalAlpha *= k;
      UI.strip(g, 'HEAR THUNDER?', { x: 64, y: 296, size: 96, rot: -0.012 });
      UI.strip(g, 'IT CAN REACH YOU.', { x: 64, y: 418, size: 96, rot: -0.012 });
      g.restore();
    }
    // the end: the strip comes back and flips
    if (t >= T.j) {
      const fl = clamp((t - (T.j + 1.05)) / 0.36), sy = Math.abs(Math.cos(fl * Math.PI));
      const k = ramp(t, T.j, T.j + 0.2);
      g.save(); g.globalAlpha *= k;
      if (fl < 0.5) { UI.strip(g, 'ONLY ONE OF THEM', { x: 64, y: 288, size: 108, rot: -0.012, scaleY: sy }); UI.strip(g, 'IS SAFE.', { x: 64, y: 424, size: 108, rot: -0.012, scaleY: sy }); }
      else { UI.strip(g, 'ALL FIVE', { x: 64, y: 288, size: 108, rot: -0.012, scaleY: sy }); UI.strip(g, 'ARE SAFE.', { x: 64, y: 424, size: 108, rot: -0.012, scaleY: sy }); }
      g.restore();
    }
    // the strike's flash, and the fork's: one frame of white, then a quick fall (a single flash each, no strobe)
    for (const f0 of [T.strike, T.fork]) if (t >= f0 && t < f0 + 0.25) { g.save(); g.fillStyle = `rgba(255,255,255,${t - f0 < 0.034 ? 0.7 : 0.32 * (1 - (t - f0 - 0.034) / 0.216)})`; g.fillRect(0, 0, 1080, 1920); g.restore(); }
  }

  // ---------------------------------------------------------------- the film
  scene({
    name: 'park', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
      const cam = camera(t);
      if (t >= T.i && t < T.j) { interior(g, t); overlays(g, t, cam); return; }
      g.save();
      g.setTransform(cam.s, 0, 0, cam.s, 540 - cam.cx * cam.s, 960 - cam.cy * cam.s);
      world(g, t, cam);
      g.restore();
      g.setTransform(1, 0, 0, 1, 0, 0);
      overlays(g, t, cam);
    },
  });

  U.endcard();
  window.T88 = T; window.LN88 = LN;
  C.start();
})();
