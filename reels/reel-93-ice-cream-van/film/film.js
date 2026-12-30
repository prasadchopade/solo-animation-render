// Reel 93 · You're the only witness to a theft at a fair. (docs/script.md; the drawing is in pen.js, people.js and place.js.)
// Everything you see through your own eyes is drawn by one camera, one metre off the ground, from the first frame to the last.
// Everything seen from outside is flat and square-on. Pure function of t. 30 fps, no motion blur.
(() => {
  const { put, scene, canvas } = C, K = window.KIT, { TAU, clamp, lerp, mix2, sstep, mj, key, hash, spl, blob, ell, rr, tube, gouge, PAPER, INK } = P;
  const { word } = W;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn', '600 semi-condensed 64px Bahn', '700 30px Mono'];
  const NAVY = '#13213a', SUN = '#ffd23f', RED = '#e8352e';

  // ------------------------------------------------------------------ the clock (provisional until the voice is placed)
  const T = {
    grab: 1.35, cone: 1.56, turn: 1.80, pass: 2.36, queue: 2.78, phones: 3.1, shut: 4.72, cop: 4.95, ask: 5.4, tall: 6.9, short: 8.0, ring: 8.3, ringEnd: 11.2,
    well: 11.4, eye: 12.6, five: 13.1, big: 14.0, rise: 15.1, radio: 17.0, bus: 19.9, only: 21.6, crane: 25.6, back: 30.2, stick: 34.2, gone: 35.3, still: 37.3, shush: 39.6, end: 43.5,
  };

  // ------------------------------------------------------------------ type: the title's lettering (reel 79's), and a word that lands
  function big(g, s, x, y, size, col, o = {}) {
    g.save(); g.font = `700 condensed ${size}px Bahn`; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic'; g.globalAlpha *= o.a ?? 1;
    if (o.fit) { const w = g.measureText(s).width; if (w > o.fit) { size *= o.fit / w; g.font = `700 condensed ${size}px Bahn`; } }
    g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.k) g.scale(o.k, o.k);
    g.lineJoin = 'round'; g.strokeStyle = NAVY; g.lineWidth = size * (o.sw ?? 0.15); g.shadowColor = 'rgba(19,33,58,0.35)'; g.shadowOffsetY = o.sy ?? 7; g.strokeText(s, 0, 0); g.shadowColor = 'rgba(0,0,0,0)'; g.shadowOffsetY = 0;
    g.fillStyle = col; g.fillText(s, 0, 0); g.restore();
  }

  // ------------------------------------------------------------------ 0 to 1.8 s: the van, your coin, his hand
  function backdrop(G, cam, o = {}) {                      // the sky, the fair a long way off, the grass
    const h = cam.horizon; F.sky(G, o.sx ?? 470, h + 120, { a0: o.a0 ?? 0.05 });
    if (o.clouds !== false) for (const [x, y, k, s] of o.clouds || [[170, 700, 0.62, 1], [980, 560, 0.5, 2]]) F.cloud(G, x, y, k, s);
    if (o.far) o.far();
    F.ground(G, cam, o.ground || {});
  }
  function vanCam(t, o = {}) { return P.eye({ z: -0.45, pitch: 0.262, f: 1450, ...o }); }
  function overArm(G, S, W0, bend, hand, o = {}) {          // an arm in his green sleeve, drawn on the screen: from off the frame at S to a hand at W0
    const mx = (S[0] + W0[0]) / 2, my = (S[1] + W0[1]) / 2, d = Math.hypot(W0[0] - S[0], W0[1] - S[1]) || 1, E = [mx - (W0[1] - S[1]) / d * bend, my + (W0[0] - S[0]) / d * bend * -1];
    G.save().reset(); W.sleeve(G, S, E, W0, o.w || 300, { c: '#1fa35c', d: '#0f6a41', l: '#63cf8d' }, { wid: o.wid || [330, 268, 196, 136], r: 0.6, cuff: 0.075, cuffC: PAPER, seed: 126, gap: 17, melt: 0, fold: false });
    G.move(W0[0], W0[1]).rot(Math.atan2(W0[1] - E[1], W0[0] - E[0]) + (o.rot || 0)).scl(o.k || 1.5, -(o.k || 1.5)); W.HANDS[hand](G, W.SK.a, { spread: o.spread, curl: o.curl }); G.restore();
  }
  function shotVan(G, t) {
    const g = G.g, cam = vanCam(t, { pitch: 0.262 + 0.010 * mj(t / 1.3) });
    backdrop(G, cam, { sx: 610, clouds: [[96, 700, 0.6, 1]], far: () => {
      G.save().stand(cam, -8.3, 0, 30, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, -4.3, 0, 17, 0.01); F.tent(G, F.TEAL, 420, 260); G.restore();
    } });
    const up = mj((t - T.grab) / 0.40), cu = mj((t - T.cone) / 0.20), tin = [-0.225, 1.283, 1.13];
    F.van(G, cam, { t, bob: t * 6, on: () => {
      if (cu <= 0) { G.save().stand(cam, 0.255, 1.283, 1.17, 0.001); G.fill(rr(-66, -78, 132, 78, 12), '#fff3dc').fill(rr(-66, -34, 132, 12, 4), '#e6c898').move(0, -96); W.cone(G, { k: 1.12 }); G.restore(); }
      if (up <= 0) { G.save().stand(cam, ...tin, 0.001); W.tin(G, { w: 370, h: 212 }); G.restore(); }
    } });
    // the hand creeps in over your head, closes on the handle, and the tin goes back the way it came
    const h0 = cam.to(tin[0], tin[1] + 0.268, tin[2]), creep = key(t, [[0, 0], [0.95, 0.88], [1.18, 1]]), k0 = cam.to(tin[0], tin[1], tin[2])[2] * 0.001;
    const wx = lerp(lerp(h0[0] + 300, h0[0] + 158, creep), 1010, up), wy = lerp(lerp(h0[1] - 96, h0[1] - 40, creep), 470, up), grip = t > 1.12;
    if (cu > 0) { const c = lerp(0, 1, cu), q = cam.to(0.255, 1.40, 1.17), x = lerp(q[0], 1240, c), y = lerp(q[1], 980, c); if (c < 1) { overArm(G, [1420, 1240], [x + 96, y + 40], 60, 'grip', { wid: [260, 220, 170, 124], k: 1.36, rot: 0.2 }); G.save().reset().move(x, y).rot(0.2 * c).scl(0.98 + 0.2 * c); W.cone(G, { k: 1.12 }); W.wrap(G, W.SK.a, { reach: 30, x0: -58, w: 26 }); G.restore(); } }
    if (up > 0) { const sc = lerp(k0, 1.9, up); G.save().reset().move(wx - 158 * sc / k0, wy + 40 + 268 * sc).rot(0).scl(sc); G.move(158 / k0 * 0.9, -268).rot(0.42 * Math.sin(up * Math.PI) + 0.2 * up).move(-158 / k0 * 0.9, 268); W.tin(G, { w: 370, h: 212 }); G.restore(); }
    overArm(G, [lerp(1330, 1500, up), lerp(330, 120, up)], [wx, wy], lerp(-70, -30, up), grip ? 'grip' : 'reach', { spread: 1 - 0.35 * creep, curl: 0.34 + 0.30 * creep, rot: grip ? -0.10 : lerp(-0.05, -0.12, creep), k: lerp(1.52, 1.9, up) });
    if (t > T.grab) coins(G, cam, t - T.grab);
    yourCoin(G, t);
    const out = mj((t - 1.42) / 0.26);
    if (out < 1) { g.save(); g.translate(0, -out * 70); g.globalAlpha *= 1 - out; big(g, 'YOU’RE THE', 80, 352, 92, '#ffffff', { sw: 0.16 }); big(g, 'ONLY WITNESS', 74, 488, 150, SUN, { sw: 0.14, sy: 8 }); g.restore(); }
  }
  function coins(G, cam, u) {
    for (let i = 0; i < 13; i++) {
      const e = i / 12, vx = -1.5 + 3.0 * e + 0.5 * (hash(i * 7 + 1) - 0.5), vy = 1.5 + 1.5 * hash(i * 3 + 2), z = 1.05 - 0.75 * hash(i * 5) * Math.min(1, u * 2), X = -0.36 + 0.30 * e + vx * u, Y = 1.50 + vy * u - 4.9 * u * u; if (Y < 0) continue;
      G.save().stand(cam, X, Y, z, 0.001).rot(u * (6 + 9 * hash(i))); W.coin(G, 30 + 12 * hash(i * 9), { turn: Math.max(0.16, Math.abs(Math.cos(u * (9 + 6 * hash(i * 2)) + i))) }); G.restore();
    }
  }
  // where your coin hand sits on the screen in the shots through your eyes
  function yourCoin(G, t, o = {}) { G.save().reset().move((o.x ?? 392) + Math.sin(t * 1.3) * 3, (o.y ?? 1560) + Math.sin(t * 1.9) * 4).rot(o.rot ?? -0.06).scl(o.k ?? 2.05); W.coinHand(G, { r: 100, turn: o.turn, sticker: o.sticker, paw: o.paw ?? true }); G.restore(); }

  // ------------------------------------------------------------------ 1.8 to 2.42: he swings round with the lot, and sees you seeing him
  function shotFace(G, t) {
    const u = t - T.turn, k = mj(u / 0.24), cam = P.eye({ pitch: lerp(0.30, 0.115, k), f: 1000, x: lerp(0.34, 0, k) });
    backdrop(G, cam, { sx: 560, clouds: [[930, 700, 0.62, 3], [100, 830, 0.5, 1]], far: () => {
      G.save().stand(cam, -9.0, 0, 27, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, 7.4, 0, 19, 0.01); F.helter(G); G.restore();
    } });
    G.save().move(lerp(300, -620, k), 0); F.van(G, P.eye({ pitch: cam.pitch, f: 1000, x: 1.15, z: 0.12 }), { t, ribbon: false }); G.restore();
    const z = lerp(0.62, 0.435, k) - 0.02 * mj((u - 0.3) / 0.3), x = lerp(0.30, 0.012, k), hop = 0.02 * Math.sin(Math.min(1, u / 0.28) * Math.PI);
    G.save().stand(cam, x, hop, z, 0.001);
    W.thiefFront(G, { right: 'cone', tilt: lerp(-0.14, 0.02, k), hx: 0, head: { look: [lerp(12, -2, k), 8], brows: lerp(0, 1.1, mj((u - 0.08) / 0.2)), wide: true, mouth: { w: 15, h: 24 * mj((u - 0.1) / 0.18), round: 1 }, close: 0 } });
    G.restore();
  }
  // ------------------------------------------------------------------ 2.42 to 2.92: past you, left to... wherever he's going; you turn after him
  function shotPass(G, t) {
    const u = (t - T.pass) / (T.queue - T.pass), cam = P.eye({ pitch: 0.10, f: 1000 });
    backdrop(G, cam, { sx: 560 - u * 500, clouds: [[930 - u * 700, 640, 0.62, 3], [1500 - u * 800, 720, 0.5, 1]], far: () => { G.save().stand(cam, 5.6 - u * 6, 0, 19, 0.01); F.helter(G); G.restore(); G.save().stand(cam, 13 - u * 9, 0, 27, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, 2.4 - 5 * u, 0, 11, 0.01); F.tent(G, F.RED, 420, 260); G.restore(); } });
    const ph = u * 1.0, st = Math.sin(ph * Math.PI), a = lerp(-250, 210, u), b = lerp(250, -260, u);
    G.save().stand(cam, lerp(0.22, -0.62, u), 0, 0.62, 0.001);
    W.thiefWalk(G, { cone: true, coneAt: [-228, -1070], lick: 0.3, lean: 0.13, bob: -26 * st, fa: [a, -64 - (a < 0 ? 0 : 60 * st), a < 0 ? -0.2 : 0.4], fb: [b, -64 - 120 * st, 0.45 * st], tilt: 0.02, head: { lookX: 9, brows: 0.6 } });
    G.restore();
  }
  // ------------------------------------------------------------------ 2.92 to 4.72: the queue behind you, every one of them on a phone
  function shotQueue(G, t) {
    const u = t - T.queue, sw = 1 - mj(u / 0.24), cam = P.eye({ pitch: 0.215, f: 1000, x: -0.02 + sw * 0.30 });
    backdrop(G, cam, { sx: 300 + sw * 300, clouds: [[880 + sw * 300, 560, 0.7, 4], [240 + sw * 300, 690, 0.5, 5]], far: () => {
      G.save().stand(cam, 5.2, 0, 24, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, -7.2, 0, 20, 0.01); F.helter(G); G.restore();
      G.save().stand(cam, -1.9, 0, 11, 0.01); F.tent(G, F.TEAL, 420, 260); G.restore(); G.save().stand(cam, 2.4, 0, 9, 0.01); F.tent(G, F.RED, 400, 240); G.restore();
      F.bunting(G, cam, [-4, 4.1, 7], [4.4, 3.8, 7], 0.6, 15, 1);
    } });
    // him, behind them all, going left: his head passes at their shoulders
    const w = u / 0.5, ph = w * Math.PI, X = lerp(1.24, -1.55, clamp((u - 0.05) / 1.30));
    G.save().stand(cam, X, 0, 1.72, 0.001);
    W.thiefWalk(G, { cone: true, coneAt: [-206, -1100], lick: 0.4, lean: 0.12, bob: 18 * Math.abs(Math.cos(ph)), fa: [-230 * Math.cos(ph), -64 - 60 * Math.max(0, Math.sin(ph)), 0.2 * Math.sin(ph)], fb: [230 * Math.cos(ph), -64 - 60 * Math.max(0, -Math.sin(ph)), -0.2 * Math.sin(ph)], head: { lookX: -4, brows: 0.3 } });
    G.restore();
    const on = (x, z, fn) => { G.save().stand(cam, x, 0, z, 0.001); fn(); G.restore(); };
    on(0.030, 1.30, () => W.gran(G, { peck: Math.sin(t * 9), bob: 2 * Math.sin(t * 2) })); on(-0.50, 1.44, () => W.big(G, { bob: 2 * Math.sin(t * 1.9 + 1) })); on(0.530, 1.26, () => W.mum(G, { bob: 2 * Math.sin(t * 2.3), smile: 0.8 }));
    on(-0.425, 1.04, () => W.dog(G, { look: [clamp((X - 0.1) * 9, -9, 7), -3], tilt: 0.04 * Math.sin(t * 2) }));
    // why you're the only one, for anyone with the sound off: on the words as they're said
    { const g = G.g, L = [['EVERYONE', 'ELSE', 'WAS'], ['ON', 'THEIR', 'PHONE.']], z = 112; let i = 0; L.forEach((ws, r) => { g.font = `700 condensed ${z}px Bahn`; const sp = 28, W0 = ws.map((w) => g.measureText(w).width), tot = W0.reduce((a, b) => a + b, 0) + sp * 2; let x = 515 - tot / 2; ws.forEach((w, k) => { const v = clamp((t - T.phones - i * 0.24) / 0.16); if (v > 0) big(g, w, x, 356 + r * 118 + (1 - mj(v)) * 16, z, r ? SUN : '#ffffff', { a: sstep(0, 1, v), sw: 0.16 }); x += W0[k] + sp; i++; }); }); }
  }

  // ------------------------------------------------------------------ 4.5 to 12.6: the shutter bangs, she comes down to you, the pick
  const CARD = { w: 404, h: 392, y: 968, x: [104, 540] };
  function card(G, i, t, at) {                             // at: {x, y, k, a} puts it somewhere else (it comes back, ticked, in the crane-up)
    const g = G.g, t0 = i ? T.short : T.tall; if (t < t0) return;
    const u = clamp((t - t0) / 0.26), k = 1 + 0.10 * Math.exp(-u * 5) * Math.cos(u * 8) * (1 - u), away = at ? 0 : mj((t - T.ringEnd - 0.05 - i * 0.06) / 0.34);
    const x = at ? at.x : CARD.x[i] + CARD.w / 2, y = at ? at.y : CARD.y + CARD.h / 2 + 1100 * away;
    G.save().reset().move(x, y).rot((i ? 0.018 : -0.018) + away * (i ? 0.3 : -0.3)).scl(at ? at.k : k * sstep(0, 0.3, u));
    G.fill(rr(-CARD.w / 2 + 9, -CARD.h / 2 + 12, CARD.w, CARD.h, 26), 'rgba(19,33,58,0.40)').fill(rr(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h, 26), INK).fill(rr(-CARD.w / 2 + 9, -CARD.h / 2 + 9, CARD.w - 18, CARD.h - 18, 18), '#fff3dc');
    { const c = i ? '#0a7c78' : '#cf2f68'; G.fill(rr(-CARD.w / 2 + 9, CARD.h / 2 - 104, CARD.w - 18, 95, 18), c).fill([[-CARD.w / 2 + 9, CARD.h / 2 - 104], [CARD.w / 2 - 9, CARD.h / 2 - 104], [CARD.w / 2 - 9, CARD.h / 2 - 70], [-CARD.w / 2 + 9, CARD.h / 2 - 70]], c); }
    // a man against a ruler, tall or short, and his word: both words the same size
    const fl = CARD.h / 2 - 118, H0 = i ? 150 : 236, rx = -CARD.w / 2 + 40;
    for (let j = 0; j <= 9; j++) G.fill(rr(rx, fl - j * 27 - 3, j % 3 ? 26 : 46, 6, 2), '#c9a86a'); G.fill(rr(rx - 6, fl - 248, 7, 251, 3), '#c9a86a');
    const mx = 38, top = fl - H0;
    G.save().move(mx, fl).scl(H0 / 268); G.fill(ell(0, -245, 21, 23), INK).fill(spl([[-30, -210, 1], [-14, -219], [14, -219], [30, -210, 1], [30, -120], [24, 0, 1], [4, 0, 1], [0, -104, 1], [-4, 0, 1], [-24, 0, 1], [-30, -120]], true), INK);
    for (const s2 of [-1, 1]) G.fill(tube([[s2 * 27, -206], [s2 * 43, -160], [s2 * 40, -108]], 14).outline(), INK); G.restore();
    G.fill(rr(rx - 6, fl, CARD.w - 68, 7, 3), INK).line([[rx - 4, top + 1], [mx - (i ? 22 : 30), top + 1]], 6, i ? '#0a7c78' : '#cf2f68', { t0: 0, t1: 0 });
    { const q = G.pt(0, CARD.h / 2 - 27), a = G.pt(10, CARD.h / 2 - 27), c = G.pt(0, CARD.h / 2 - 17); g.save(); g.setTransform((a[0] - q[0]) / 10, (a[1] - q[1]) / 10, (c[0] - q[0]) / 10, (c[1] - q[1]) / 10, q[0], q[1]); g.font = '700 condensed 98px Bahn'; g.textAlign = 'center'; g.fillStyle = PAPER; g.fillText(i ? 'SHORT' : 'TALL', 0, 0); g.restore(); }
    G.restore();
  }
  function ringClock(g, x, y, r, k, a) {                  // a clock face that empties, clockwise
    g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(19,33,58,0.40)'; g.beginPath(); g.arc(x + 5, y + 7, r + 9, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 9, 0, TAU); g.fill(); g.fillStyle = '#fff3dc'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.fillStyle = k < 0.34 ? RED : SUN; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r - 7, -TAU / 4 + TAU * (1 - k), TAU * 0.75); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round'; const h = -TAU / 4 + TAU * (1 - k); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(h) * (r - 14), y + Math.sin(h) * (r - 14)); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.restore();
  }
  // her mouth, from the words being said (whole shapes, eased over a couple of frames once the voice is in)
  function copMouth(t) {
    const say = (a, b, n) => { if (t < a || t > b) return null; const u = (t - a) / (b - a) * n, f = u - Math.floor(u); return 0.35 + 0.65 * Math.sin(f * Math.PI); };
    const q = say(5.45, 6.15, 3) ?? say(6.4, 7.25, 4) ?? say(7.4, 8.2, 4) ?? say(11.45, 12.45, 5);
    return q == null ? null : { w: 32 + 3 * q, h: 7 + 17 * q, up: 9 };
  }
  function shotCop(G, t) {
    const g = G.g, dn = mj((t - T.cop) / 0.5), pk = mj((t - T.tall + 0.35) / 0.45) * (1 - mj((t - T.ringEnd) / 0.4)), sm = mj((t - T.ringEnd - 0.05) / 0.35);
    const cam = P.eye({ pitch: lerp(0.262, 0.05, dn), f: lerp(1450, 1000, dn), z: lerp(-0.45, 0, dn) }), slam = Math.exp(-Math.max(0, t - T.shut) * 14) * Math.sin((t - T.shut) * 60) * (t > T.shut ? 1 : 0);
    backdrop(G, cam, { sx: 610, clouds: [[96, 640, 0.6, 1]], far: () => { G.save().stand(cam, -9.6, 0, 26, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); } });
    G.save().move(0, slam * 9); F.van(G, cam, { t, shut: clamp((t - T.shut + 0.2) / 0.2) ** 2, ribbon: t < T.cop + 0.4 }); G.restore();
    if (t < T.cop) { yourCoin(G, t); return; }
    // she steps in from the right and comes down to you: her face starts where a grown-up's is and ends where yours is
    const z = lerp(lerp(0.62, 0.315, dn), 0.535, pk) - 0.012 * sm, Y = lerp(1.60, lerp(1.022, 1.248, pk), dn), x = lerp(0.46, 0, mj((t - T.cop) / 0.42)), br = 0.004 * Math.sin(t * 2.1);
    G.save().stand(cam, x, Y + br, z, 0.001).rot(lerp(-0.05, 0.02, dn) + 0.018 * Math.sin(t * 1.3) + (sm ? 0.03 * sm : 0));
    W.copBust(G, { radio: t < T.tall - 0.4 }); const bl = (Math.abs((t % 2.7) - 1.1) < 0.06) ? 1 : 0;
    W.copHead(G, { look: [0, 1], smile: lerp(0.35, 0.95, sm), brows: lerp(0.15 + 0.35 * dn, 0.5, sm), close: bl, m: copMouth(t) || { up: lerp(10, 15, sm) } });
    G.restore();
    if (t > T.tall - 0.02 && t < T.ringEnd + 0.6) {
      const a = sstep(T.tall - 0.1, T.tall + 0.12, t) * (1 - sstep(T.ringEnd, T.ringEnd + 0.2, t));
      big(g, 'WAS HE', 522, 936, 112, '#ffffff', { align: 'center', a, sw: 0.17 });
      card(G, 0, t); card(G, 1, t);
      if (t >= T.short) ringClock(g, 524, CARD.y + 132, 60, 1 - clamp((t - T.ring) / (T.ringEnd - T.ring)), sstep(T.short + 0.05, T.short + 0.25, t) * (1 - sstep(T.ringEnd, T.ringEnd + 0.15, t)));
      const s = sstep(T.ring + 0.3, T.ring + 0.5, t) * (1 - sstep(T.ringEnd, T.ringEnd + 0.2, t)); if (s > 0) { big(g, 'THEY’LL ARREST', 522, 1450, 76, '#ffd9d2', { align: 'center', a: s, sw: 0.19, sy: 5 }); big(g, 'THE FIRST MAN WHO FITS', 522, 1526, 76, '#ffd9d2', { align: 'center', a: s, sw: 0.19, sy: 5, fit: 800 }); }
    }
    // what she says to you, for anyone with the sound off
    if (t > T.well - 0.05 && t < T.eye + 0.02) { const w = ['YOU’RE', 'DOING', 'REALLY', 'WELL.'], a = w.map((x, i) => sstep(0, 0.14, t - T.well - i * 0.24)); g.font = '700 condensed 124px Bahn'; const L = (i, j, y, col) => { const wa = g.measureText(w[i]).width, wb = g.measureText(w[j]).width, x0 = 522 - (wa + 30 + wb) / 2; big(g, w[i], x0, y, 124, col, { a: a[i], sw: 0.16 }); big(g, w[j], x0 + wa + 30, y, 124, col, { a: a[j], sw: 0.16 }); }; L(0, 1, 1392, '#ffffff'); L(2, 3, 1516, SUN); }
  }

  // ------------------------------------------------------------------ 12.6 to 15.1: out through your own eye. From here on, seen from outside, all is flat
  const STAGE = { k: 0.80, x: 500, y: 1800 };             // px per mm, where the chair stands
  const EYE = [45, 14, 12.6];                             // the pupil the film has been looking out of, in your head's own mm
  function flatFair(G, t) {                               // the fair behind you, square-on, for the shots from outside
    F.sky(G, 520, 1330, { a0: 0.11 }); F.cloud(G, 190, 700, 0.6, 6); F.cloud(G, 930, 610, 0.7, 7);
    G.save().reset().move(990, 1500).scl(0.42); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().reset().move(70, 1500).scl(0.40); F.helter(G); G.restore();
    G.save().reset().move(330, 1500).scl(0.36); F.tent(G, F.RED, 520, 330); G.restore(); G.save().reset().move(740, 1500).scl(0.34); F.tent(G, F.TEAL, 520, 330); G.restore();
    const g = G.g; g.fillStyle = F.GRASS; g.fillRect(-60, 1496, 1200, 500); g.fillStyle = F.GRASSD; g.fillRect(-60, 1490, 1200, 9);
    const l = [], m = []; for (let i = 0; i < 60; i++) { const y = 1510 + 400 * hash(i * 7), x = 1080 * hash(i * 13); (i % 2 ? l : m).push([x, y, 40 + 60 * hash(i), 0, 6]); } G.save().reset().cuts(null, l, F.GRASSD).cuts(null, m, F.GRASSL).restore();
  }
  function shotFive(G, t) {
    const g = G.g, u = t - T.eye, S = STAGE, up = mj((t - T.big) / 0.42), hy = -888;
    const ex = S.x + EYE[0] * S.k, ey = S.y + (hy + EYE[1]) * S.k, Z0 = 1180 / (EYE[2] * S.k);
    // out of the pupil, a breath on your face, then all of you
    const lz = key(u, [[0, Math.log(Z0)], [0.62, Math.log(3.35)], [1.0, Math.log(3.1)], [1.44, 0]]), Z = Math.exp(lz), q = clamp((Math.log(3.1) - lz) / Math.log(3.1));
    const fc = mj(clamp((Math.log(26) - lz) / Math.log(26 / 3.35))), fx = lerp(lerp(ex, S.x, fc), 540, q), fy = lerp(lerp(ey, S.y + (hy + 6) * S.k, fc), 960, q), tx = 540, ty = lerp(lerp(960, 1080, fc), 960, q);
    const place = () => G.save().reset().move(tx, ty).scl(Z).move(-fx, -fy);
    if (Z < 9) { place(); g.save(); const a = G.pt(0, 0), b = G.pt(1, 0); g.setTransform(b[0] - a[0], 0, 0, b[0] - a[0], a[0], a[1]); const z2 = P.Pen(g); void z2; g.restore(); G.restore(); }
    // the fair is drawn at the stage's own scale by moving the whole canvas
    g.save(); g.translate(tx, ty); g.scale(Math.min(Z, 9), Math.min(Z, 9)); g.translate(-fx, -fy); flatFair(G, t); g.restore();
    const at = (x, y, k, fn) => { place(); G.move(x, y).scl(k); fn(); G.restore(); };
    if (Z < 30) {
      at(136, S.y - 40, S.k * 0.98, () => W.mum(G, { smile: 0.8, bob: 2 * Math.sin(t * 2.3) }));
      at(S.x, S.y, S.k, () => W.chair(G, 'back')); at(S.x, S.y, S.k, () => W.chair(G, 'seat'));
      at(190, S.y + 40, S.k * 0.92, () => W.dog(G, { look: [6, -4], tilt: 0.05 * Math.sin(t * 2) }));
      at(966, S.y + 20, S.k, () => W.copKneel(G, { smile: 0.8, tilt: 0.02 + 0.05 * Math.sin(t * 2.2) }));
    }
    const bl = Math.abs(u - 1.02) < 0.05 ? 1 : 0;
    at(S.x, S.y, S.k, () => W.kid(G, { up, coin: true, swing: t * 4.2, head: { look: [0, 0], close: bl, brows: lerp(0.2, 0.9, up), m: up > 0.3 ? { w: 30, h: 34, up: 8 } : { w: 26, h: 0, up: 9 } }, hold: () => { G.save().move(0, -1330 + 26 * Math.sin(Math.min(1, up) * Math.PI)).rot(-0.03 + 0.03 * Math.sin(t * 5)); W.drawing(G, { shadow: true }); G.restore(); } }));
    // the picture you were watching, going down into the pupil with its light still on it
    const s = Z / Z0; if (u < 0.94) { g.save(); g.globalAlpha *= 1 - sstep(0.86, 0.94, u); place(); const c = G.pt(ex, ey), r = EYE[2] * S.k * Z; G.restore(); g.save(); g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.clip(); const k = s * Math.min(2.2, 1 / s); g.translate(c[0], c[1]); g.scale(k, k); g.translate(-540, -960); shotCop(G, T.eye - 0.02); g.restore(); g.save(); g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.clip(); const dk = g.createRadialGradient(c[0], c[1], r * 0.35, c[0], c[1], r); dk.addColorStop(0, `rgba(28,13,32,${0.30 * (1 - s)})`); dk.addColorStop(1, `rgba(28,13,32,${0.92 * (1 - s)})`); g.fillStyle = dk; g.fillRect(c[0] - r, c[1] - r, r * 2, r * 2); g.fillStyle = `rgba(255,250,240,${0.9 * sstep(0.5, 0.2, s)})`; g.beginPath(); g.ellipse(c[0] - r * 0.52, c[1] - r * 0.60, r * 0.40, r * 0.34, -0.5, 0, TAU); g.fill(); g.restore(); g.restore(); }
    // the two words
    const a = (t0) => clamp((t - t0) / 0.24), pop = (v) => 1 + 0.16 * Math.exp(-v * 5) * Math.cos(v * 9) * (1 - v), i0 = a(T.five), i1 = a(T.five + 0.30);
    g.font = '700 condensed 176px Bahn'; const w0 = g.measureText('YOU’RE').width; g.font = '700 condensed 200px Bahn'; const w1 = g.measureText('FIVE.').width, gap = 44, x0 = 515 - (w0 + gap + w1) / 2;
    if (i0 > 0) big(g, 'YOU’RE', x0 + w0 / 2, 418, 176, '#ffffff', { align: 'center', a: sstep(0, 0.4, i0), k: pop(i0), sw: 0.15, sy: 9 });
    if (i1 > 0) big(g, 'FIVE.', x0 + w0 + gap + w1 / 2, 418, 200, SUN, { align: 'center', a: sstep(0, 0.4, i1), k: pop(i1), sw: 0.14, sy: 10 });
  }

  // ------------------------------------------------------------------ 15.1 to 19.9: your eyes again. She stands up, and up, with your drawing
  function shotGiants(G, t) {
    const up = mj((t - T.rise - 0.05) / 1.15), rd = mj((t - T.radio + 0.45) / 0.4), pg = mj((t - T.radio + 0.1) / 0.5), cam = P.eye({ pitch: lerp(0.06, 0.425, up) + 0.006 * Math.sin(t), f: 900 });
    backdrop(G, cam, { sx: 540, a0: 0.02, clouds: [[170, lerp(420, 640, up), 0.8, 8], [930, lerp(300, 520, up), 0.6, 9]], far: () => { G.save().stand(cam, 8, 0, 27, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, -7, 0, 19, 0.01); F.helter(G); G.restore(); } });
    F.bunting(G, cam, [-3.2, 3.6, 2.6], [3.4, 3.9, 3.0], 0.35, 11, 2);
    const on = (x, y, z, fn) => { G.save().stand(cam, x, y, z, 0.001); fn(); G.restore(); };
    on(0.80, 0, 1.16, () => W.mum(G, { bob: 2 * Math.sin(t * 2.3), smile: 0.8 }));
    const q = mj((t - 17.0) / 0.12); const talk = t > T.radio && t < T.radio + 2.6 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 9.5)) : 0; void q;
    on(lerp(0.02, 0.175, up), lerp(-0.545, 0, up), lerp(0.42, 0.60, up), () => W.copStand(G, { radio: rd, look: [lerp(0, -5, rd), lerp(4, -3, rd)], smile: 0.4, brows: 0.3, m: talk ? { w: 32, h: 26 * talk, up: 4 } : undefined, tilt: 0.02 - 0.05 * rd, page: () => { G.save().move(lerp(-300, -392, pg), lerp(-1010, -1216, pg)).rot(lerp(0.30, -0.07, pg)).scl(0.74); W.drawing(G, { shadow: true }); G.restore(); }, pageUp: pg }));
    // the description, on her words, for anyone with the sound off
    { const g = G.g, L = [['A', 'VERY', 'TALL', 'MAN'], ['WITH', 'A', 'MOUSTACHE.']], z = 106; let i = 0; L.forEach((ws, r) => { g.font = `700 condensed ${z}px Bahn`; const sp = 28, W0 = ws.map((w) => g.measureText(w).width), tot = W0.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let x = 515 - tot / 2; ws.forEach((w, k) => { const v = clamp((t - T.radio - 0.72 - i * 0.24) / 0.16); if (v > 0) big(g, w, x, 344 + r * 110 + (1 - mj(v)) * 16, z, r ? SUN : '#ffffff', { a: sstep(0, 1, v), sw: 0.16 }); x += W0[k] + sp; i++; }); }); }
  }

  // ------------------------------------------------------------------ 19.9 to 25.6: the bus stop, square-on
  function street(G, x, t) {                              // x: how far the camera has slid to the right, px
    const g = G.g; F.sky(G, 620, 1250, { a0: 0.18 }); F.cloud(G, 250 - x * 0.1, 520, 0.7, 10); F.cloud(G, 900 - x * 0.1, 760, 0.6, 11);
    for (const [hx, w, h, c, d] of [[-60, 330, 520, '#ff8fb4', '#e2557f'], [270, 300, 660, '#ffe08a', '#e0b02a'], [570, 340, 480, '#7fe6d8', '#3fb5a6'], [910, 320, 610, '#ffb072', '#e07a2a'], [1230, 360, 520, '#b58bea', '#7d52c4'], [1590, 330, 640, '#ff8fb4', '#e2557f']]) { const X = hx - x * 0.35; G.save().reset(); G.fill([[X, 1500], [X, 1500 - h], [X + w, 1500 - h], [X + w, 1500]], c).fill([[X - 14, 1500 - h], [X + w / 2, 1500 - h - 110], [X + w + 14, 1500 - h]], d); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) G.fill(rr(X + 46 + i * (w - 160), 1540 - h + j * 150, 68, 92, 8), '#fffaf0').fill(rr(X + 54 + i * (w - 160), 1548 - h + j * 150, 52, 76, 5), '#5fb8dd'); G.restore(); }
    g.fillStyle = '#efe0c0'; g.fillRect(-10, 1490, 1100, 190); g.fillStyle = '#d6bf94'; g.fillRect(-10, 1668, 1100, 22); g.fillStyle = '#8a86a0'; g.fillRect(-10, 1690, 1100, 260);
    G.save().reset(); const l = []; for (let i = 0; i < 9; i++) l.push([((i * 190 - x) % 1500 + 1500) % 1500 - 140, 1800, 110, 0, 15]); G.cuts(null, l, '#fffaf0'); for (let i = 0; i < 12; i++) { const X = ((i * 150 - x) % 1650 + 1650) % 1650 - 140; G.fill([[X, 1490], [X + 5, 1490], [X - 18, 1668], [X - 24, 1668]], '#d6bf94'); } G.restore();
  }
  function shotBus(G, t) {
    const g = G.g, k = 0.565, base = 1650;
    if (t < T.only + 0.62) {
      // up him: shoes, socks, trousers, trousers, trousers, flowers, moustache
      const v = t - T.bus, tl = mj(v / 0.82), zoom = lerp(2.0, 1, mj((v - 0.02) / 0.86)), cy = lerp(1500, 960, tl);
      g.save(); g.translate(540, 960); g.scale(zoom, zoom); g.translate(-lerp(400, 540, tl), -cy);
      street(G, 0, t);
      const put = (x, y, s, fn) => { G.save().reset().move(x, y).scl(s); fn(); G.restore(); };
      put(392, 1560, k, () => { W.busStop(G); W.bench(G); }); put(968, 1560, k * 0.84, () => W.pole(G));
      const cmp = t - (T.bus + 1.0), nod = (d) => 0.10 * Math.max(0, Math.sin((t - T.bus - 1.95 - d) * 13)) * sstep(T.bus + 1.9 + d, T.bus + 2.0 + d, t);
      put(300, base, k, () => W.tall(G, { brows: 0.5 + 0.6 * sstep(0.1, 0.5, cmp), look: [lerp(0, 8, sstep(0.05, 0.3, cmp)), lerp(0, 9, sstep(0.05, 0.3, cmp))], tilt: 0.06 * sstep(0.1, 0.4, cmp) }));
      // the officers come in with the drawing: look at it, look at him, nod
      const inn = mj((t - T.bus - 0.72) / 0.42), X = lerp(620, 0, inn), at2 = t > T.bus + 1.55, smug = 7 * sstep(T.bus + 1.9, T.bus + 2.1, t);
      put(966 + X, base + 4, k * 1.0, () => W.officer(G, 2, { look: at2 ? [-10, -9] : [-10, 4], tilt: nod(0.07) - 0.03, up: smug, hands: [[-196, -930], [236, -920]], elbows: [[-296, -1150], [300, -1150]] }));
      put(792 + X, base + 14, k * 1.0, () => W.officer(G, 1, { look: at2 ? [-10, -10] : [-10, 3], tilt: nod(0) - 0.03, up: smug, hands: [[-268, -1286], [118, -952]], elbows: [[-300, -1130], [286, -1130]], front: () => { G.save().move(-452, -1340).rot(-0.03).scl(0.94); W.drawing(G, { shadow: true }); G.restore(); }, flip: true }));
      g.restore();
    } else {
      // too small a car for him; the bus he was catching; the flowers
      const v = t - T.only - 0.62, drive = Math.pow(clamp((v - 1.35) / 1.9), 2) * 1500, bx = lerp(-130, 2700, Math.pow(clamp((v - 1.05) / 2.1), 1.8)), pop = v < 0.34 ? 0 : 1 + 0.10 * Math.exp(-(v - 0.34) * 9) * Math.sin((v - 0.34) * 26) - Math.exp(-(v - 0.34) * 26), sag = 0.35 + 0.65 * mj((v - 0.02) / 0.16) + 0.30 * Math.exp(-Math.max(0, v - 0.34) * 6) * Math.sin(Math.max(0, v - 0.34) * 22);
      street(G, 160, t);
      const put = (x, y, s, fn) => { G.save().reset().move(x, y).scl(s); fn(); G.restore(); };
      put(930 + bx, 1650, 0.290, () => W.bus(G));
      put(770, 1560, 0.565, () => { W.busStop(G); W.bench(G); }); put(968, 1560, 0.475, () => W.pole(G)); put(752, 1302, 0.62, () => { G.rot(1.32); W.flowers(G); });
      put(262 - drive, 1752, 0.60, () => W.policeCar(G, { sag, man: (part) => W.tallInCar(G, part, { up: pop, look: [v < 0.95 ? -2 : 7, 2], tilt: 0.05 + 0.03 * Math.sin(t * 3) }) }));
    }
  }

  // ------------------------------------------------------------------ 25.6 to 30.2: the same man from your height, then from everybody else's
  function shotCrane(G, t) {
    const g = G.g, v = t - T.crane, up = mj((v - 1.15) / 1.5), cam = P.eye({ y: lerp(1.0, 1.70, up), pitch: lerp(0.115, 0.03, up), f: lerp(1000, 1080, up), z: lerp(1.17, -0.30, up) });
    backdrop(G, cam, { sx: 540, a0: 0.09, clouds: [[180, cam.horizon - 560, 0.7, 12], [900, cam.horizon - 690, 0.6, 13]], far: () => {
      G.save().stand(cam, -7.4, 0, 25, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, 7.6, 0, 20, 0.01); F.helter(G); G.restore(); G.save().stand(cam, 2.6, 0, 11, 0.01); F.tent(G, F.TEAL, 420, 260); G.restore(); G.save().stand(cam, -2.9, 0, 10, 0.01); F.tent(G, F.RED, 420, 260); G.restore();
      F.bunting(G, cam, [-4, 4.2, 7], [4.4, 4.0, 7], 0.6, 15, 3);
    } });
    const on = (x, z, fn) => { G.save().stand(cam, x, 0, z, 0.001); fn(); G.restore(); }, sw = (i) => 0.015 * Math.sin(t * 1.4 + i * 2);
    on(-1.25 + sw(1), 3.4, () => W.folk(G, 4)); on(1.35 + sw(2), 3.3, () => W.folk(G, 0)); on(0.30, 3.6, () => W.folk(G, 2)); on(-1.02 + sw(3), 2.6, () => W.big(G, {})); on(0.95, 2.3, () => W.folk(G, 1)); on(-1.28, 2.2, () => W.folk(G, 3));
    const lk = 0.25 + 0.25 * Math.max(0, Math.sin(t * 3.4));
    on(0.02, 1.62, () => W.thiefFront(G, { right: 'cone', tilt: -0.05 + 0.04 * Math.sin(t * 2), head: { look: [lerp(-3, 9, sstep(1.2, 2.4, v)), lerp(6, -2, up)], brows: 0.45, mouth: { w: 20, h: 0, up: 9 } }, lick: lk }));
    on(-0.66, 1.50, () => W.folk(G, 5)); on(0.69, 1.44, () => W.folk(G, 0, {}));
    // for anyone with the sound off: SHORT was right; then his name
    { const c = mj((v - 0.15) / 0.22) * (1 - mj((v - 1.62) / 0.25)); if (c > 0.01) { card(G, 1, t, { x: 196, y: 440, k: 0.60 * c }); G.save().reset().move(322, 346).scl(c * (1 + 0.25 * Math.exp(-Math.max(0, v - 0.6) * 9) * Math.cos((v - 0.6) * 22))); if (v > 0.55) { G.fill(ell(0, 0, 58, 58), NAVY).fill(ell(0, 0, 50, 50), '#2fa24f').line([[-26, 2], [-8, 22], [28, -22]], 17, '#ffffff', { t0: 0, t1: 0 }); } G.restore(); } }
    const a = mj((v - 1.75) / 0.3); if (a > 0) { const h = cam.to(0.02, 1.47, 1.62), y = Math.max(400, h[1] - 150); big(g, 'THE REAL THIEF', 540, y, 116, SUN, { align: 'center', a, sw: 0.15, sy: 8, fit: 800 }); g.save(); g.globalAlpha *= a; g.fillStyle = SUN; g.strokeStyle = NAVY; g.lineWidth = 13; g.lineJoin = 'round'; g.beginPath(); g.moveTo(h[0] - 40, y + 32); g.lineTo(h[0] + 40, y + 32); g.lineTo(h[0], y + 88 + 6 * Math.sin(t * 7)); g.closePath(); g.stroke(); g.fill(); g.restore(); }
  }

  // ------------------------------------------------------------------ 30.2 to 43.5: frame 0's view again, the van shut, your drawing taped to it
  function shotEnd(G, t) {
    const g = G.g, st = mj((t - T.stick) / 0.16), up = mj((t - T.gone) / 0.7), away = mj((t - T.gone - 0.35) / 0.8), here = t > T.gone + 0.30, look = mj((t - T.still - 1.2) / 0.5), sh = t > T.shush, go = mj((t - T.shush - 2.05) / 1.2);
    const cam = P.eye({ pitch: lerp(0.24, 0.165, mj((t - T.gone) / 0.8)), f: 1000 });
    backdrop(G, cam, { sx: 610, clouds: [[96, 640, 0.6, 1]], far: () => { G.save().stand(cam, -9.6, 0, 26, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); } });
    F.van(G, cam, { t, shut: 1, ribbon: false, poster: () => { G.save().rot(0.04); W.drawing(G, { shadow: true }); G.restore(); } });
    const on = (x, y, z, fn) => { G.save().stand(cam, x, y, z, 0.001); fn(); G.restore(); };
    // he strolls out from behind her and stops to admire his portrait. You point; he sees you do it; he goes back round behind her
    if (!here) {
      const X = key(t, [[T.back, 0.62], [T.back + 1.25, -0.075], [34.35, -0.075], [35.2, 0.42]]), v = (key(t + 0.05, [[T.back, 0.62], [T.back + 1.25, -0.075], [34.35, -0.075], [35.2, 0.42]]) - key(t - 0.05, [[T.back, 0.62], [T.back + 1.25, -0.075], [34.35, -0.075], [35.2, 0.42]])) / 0.1, w = clamp(Math.abs(v) / 0.5), ph = X * 1000 / 210 * Math.PI, back = t > 34.35;
      const saw = sstep(33.55, 33.75, t);
      G.save().stand(cam, X, 0, 0.93, 0.001); if (back) G.scl(-1, 1);
      if (saw > 0.5 && !back) W.thiefFront(G, { right: 'cone', tilt: 0.05, lick: 0.45, head: { look: [7, 7], brows: 1, wide: true, mouth: { w: 15, h: 0, up: 2 } } });
      else W.thiefWalk(G, { cone: true, coneAt: [-206, -1090], lick: 0.45, lean: 0.03, bob: 14 * Math.abs(Math.cos(ph)) * w, fa: [lerp(-36, -170 * Math.cos(ph), w), -64 - 40 * Math.max(0, Math.sin(ph)) * w, 0], fb: [lerp(60, 170 * Math.cos(ph), w), -64 - 40 * Math.max(0, -Math.sin(ph)) * w, 0], tilt: 0.13 * (1 - w), head: { lookX: -3, brows: lerp(0.4, 1, 1 - w) } });
      G.restore();
    }
    // her, down at your height, delighted with you; then up and off to the left
    if (away < 1) on(lerp(0.215, 1.0, away), lerp(1.055, 1.60, up), lerp(0.62, 0.74, up), () => { W.copBust(G); W.copHead(G, { look: [-1, lerp(3, 12, mj((t - 33.7) / 0.3) * (1 - mj((t - 34.9) / 0.3)))], smile: 0.85, brows: 0.7, close: Math.abs(t - 31.3) < 0.06 ? 1 : 0, m: { up: 15 } }); });
    // him, right in front of you
    if (here) { const x = lerp(-0.02, 0.075, mj((t - T.gone - 0.3) / 0.7)) + go * 0.9; on(x, 0, 0.48, () => W.thiefFront(G, { left: sh && t < T.shush + 1.95 ? 'shush' : 'tin', right: 'cone', only: 'body', coneY: 0, tilt: lerp(0.05, -0.05, look), hy: 0, head: { look: [lerp(6, -3, look), lerp(-2, 9, look)], brows: lerp(0.2, 0.75, look), wink: t > T.shush + 1.35 && t < T.shush + 1.85 ? 1 : 0, mouth: { w: 22, h: 0, up: 10 } } })); }
    // he lowers the cone without thinking, to exactly the dog's height. His sleeve behind the dog, the cone in front of it
    const cone = (only) => { const x = lerp(-0.02, 0.075, mj((t - T.gone - 0.3) / 0.7)) + go * 0.9; on(x, 0, 0.48, () => W.thiefFront(G, { only, right: 'cone', coneY: lerp(0, 150, mj((t - T.still - 0.7) / 0.9)) * (1 - go), lick: lerp(0.45, 1.8, mj((t - T.shush - 0.45) / 1.3)) })); };
    if (here) cone('sleeve');
    if (t > T.gone + 0.2) { const lap = sstep(T.shush + 0.15, T.shush + 0.45, t) * (1 - sstep(T.shush + 2.0, T.shush + 2.3, t)), inn = mj((t - T.gone - 0.2) / 0.5); on(lerp(-0.8, -0.285 + 0.012 * lap, inn), 0, lerp(0.80, 0.785, lap), () => W.dog(G, { look: [11, lerp(-5, 0, lap)], sticker: 1, tilt: lerp(0.02, 0.06, lap), brows: 0.6 * lap, lap: lap * (0.72 + 0.28 * Math.sin(t * 13)) })); }
    if (here) cone('cone');
    // your hand: the coin on the left as ever; pointing at him on the right, until the sticker lands on it
    const pt = mj((t - 30.9) / 0.35) * (1 - mj((t - T.gone - 0.1) / 0.4));
    if (pt > 0) { const jab = st > 0 ? 0 : 9 * Math.sin(t * 8); G.save().reset().move(lerp(560, 404, pt) - jab * 0.4, lerp(2250, 1330, pt) - jab + 10 * Math.sin(st * Math.PI)).rot(lerp(1.4, 1.16, pt)).scl(1.36); if (!st && pt > 0.9) G.cuts(null, [[-56, -4, 52, 0, 13], [-46, -40, 46, 0.55, 12], [-46, 34, 46, -0.55, 12]], '#ffffff'); W.pointHand(G, { turn: 1.16, sticker: t > T.stick ? 1 + 0.35 * Math.exp(-Math.max(0, t - T.stick) * 10) * Math.cos((t - T.stick) * 24) : 0 }); G.restore(); }
{ const c = mj((t - T.shush - 2.15) / 0.55); if (c > 0) yourCoin(G, t, { y: lerp(2300, 1500, c), x: 560, k: 1.62, paw: false, sticker: 1 }); }
  }

  // ------------------------------------------------------------------ the film: one canvas, one shot at a time
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); S.G = P.Pen(S.g); },
    run(t, b, S) {
      const g = S.g, G = S.G; K.clear(g); g.save(); G.reset();
      if (t < T.turn) shotVan(G, t);
      else if (t < T.pass) shotFace(G, t);
      else if (t < T.queue) shotPass(G, t);
      else if (t < T.shut - 0.22) shotQueue(G, t);
      else if (t < T.eye) shotCop(G, t);
      else if (t < T.rise) shotFive(G, t);
      else if (t < T.bus) shotGiants(G, t);
      else if (t < T.crane) shotBus(G, t);
      else if (t < T.back) shotCrane(G, t);
      else shotEnd(G, t);
      g.restore();
    },
  });
  UI.endcard();
  C.start();
})();
