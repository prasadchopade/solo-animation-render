// Reel 93 · You're the only witness to a theft at a fair. (docs/script.md; the drawing is in pen.js, people.js, more.js and place.js.)
// Everything you see through your own eyes is drawn by one camera, one metre off the ground, from the first frame to the last.
// Everything seen from outside is flat and square-on. Every time comes from the words (film/words.js). Pure function of t. 30 fps.
(() => {
  const { put, scene, canvas } = C, K = window.KIT, { TAU, clamp, lerp, mix2, sstep, mj, key, hash, spl, blob, ell, rr, tube, gouge, PAPER, INK } = P;
  const { word } = W;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn', '600 semi-condensed 64px Bahn', '700 30px Mono'];
  const NAVY = '#13213a', SUN = '#ffd23f', RED = '#e8352e';
  // the look before the twist: 'crime' (a crime film until "You're five", when the candy arrives; HQ's viewers chose it, 31 Dec). ?look=candy shows the old one
  const BEFORE = new URLSearchParams(location.search).get('look') || 'crime';

  // ------------------------------------------------------------------ the clock: everything hangs on a word
  const WD = window.WORDS || [], LIPS = window.LIPS || [];
  const wd = (p, i = 0) => { const l = WD.filter((w) => w.p === p); return l.length ? l[(i + l.length) % l.length] : { t0: 0, t1: 0 }; };
  const on = (p, i = 0) => wd(p, i).t0, off = (p, i = -1) => wd(p, i).t1;          // where a word starts, where it ends (-1: the line's last)
  const T = {}; { /*CLOCK*/
    T.grab = off('n01') + 0.07; T.hit = T.grab + 0.115; T.cone = T.grab + 0.12; T.turn = T.grab + 0.40; T.catch = T.turn + 0.44; T.pass = T.turn + 1.02; T.queue = T.pass + 0.36;
    T.shut = off('n02') + 0.22; T.cop = T.shut + 0.22; T.ask = on('p01'); T.was = on('p01', 3); T.tall = on('p01', 5); T.short = on('p01', 9); T.bars = off('n03') + 0.02;
    T.ring = off('p01') + 0.12; T.well = on('p02'); T.ringEnd = T.well - 0.24;
    T.five = on('n04'); T.eye = T.five - 0.50; T.big = off('n04') + 0.16;
    T.rise = on('n05') - 0.36; T.up = on('n05', 1) + 0.05; T.radio = on('p03'); T.page = on('p03', 3) - 0.04;
    T.bus = on('n06') - 0.16; T.one = on('n06', 3); T.only = on('n07', 3) - 0.04; T.off = on('n07', 5); T.pop = off('n07') + 0.04;
    T.crane = on('n08') - 0.30; T.right = on('n08', 6); T.he = on('n09'); T.back = off('n09') + 0.42;
    T.saw = on('n10', 2) + 0.02; T.flee = T.saw + 0.46; T.but = on('n10', 5); T.stick = on('n10', 11) - 0.02; T.dog = T.stick + 0.80; T.gone = T.dog + 0.42; T.still = on('n11'); T.shush = on('n11', 5) - 0.02; T.hush = off('n11') - 0.03; T.oh = off('n11') + 0.42; T.leave = T.oh + 0.42; T.free = T.leave + 0.20; T.open = T.free + 1.02; T.end = C.bt('end');
  /*END CLOCK*/ }

  // ------------------------------------------------------------------ type: the title's lettering (reel 79's), and words that land as they're said
  function big(g, s, x, y, size, col, o = {}) {
    g.save(); g.font = `700 condensed ${size}px Bahn`; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic'; g.globalAlpha *= o.a ?? 1;
    if (o.fit) { const w = g.measureText(s).width; if (w > o.fit) { size *= o.fit / w; g.font = `700 condensed ${size}px Bahn`; } }
    g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.k) g.scale(o.k, o.k); if (o.tall) g.scale(1, o.tall);
    g.lineJoin = 'round'; g.strokeStyle = NAVY; g.lineWidth = size * (o.sw ?? 0.15); g.shadowColor = 'rgba(19,33,58,0.35)'; g.shadowOffsetY = o.sy ?? 7; g.strokeText(s, 0, 0); g.shadowColor = 'rgba(0,0,0,0)'; g.shadowOffsetY = 0;
    g.fillStyle = col; g.fillText(s, 0, 0); if (window.SAFE_ON && g.globalAlpha > 0.25) safe(g, s, size * (o.sw ?? 0.15) / 2); g.restore();
  }
  // for tools/safe_scan.mjs: a line of type that crosses the safe zones (top 269, right 950, bottom 1536)
  window.SAFE_HITS = [];
  function safe(g, s, h) {
    const m = g.measureText(s), M = g.getTransform(), x0 = -m.actualBoundingBoxLeft - h, x1 = m.actualBoundingBoxRight + h, y0 = -m.actualBoundingBoxAscent - h, y1 = m.actualBoundingBoxDescent + h, q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f]);
    const top = Math.round(Math.min(...q.map((a) => a[1]))), bot = Math.round(Math.max(...q.map((a) => a[1]))), right = Math.round(Math.max(...q.map((a) => a[0]))), left = Math.round(Math.min(...q.map((a) => a[0])));
    if (top < 269 || right > 950 || bot > 1536 || left < 0) window.SAFE_HITS.push({ s, top, bot, right });
  }
  // rows of words, each one landing on its own time: { ws: [[text, t0], ...], y, z (size), col, cx, a }
  function say(g, t, rows) {
    for (const r of rows) {
      g.font = `700 condensed ${r.z}px Bahn`; const sp = r.z * 0.25, w = r.ws.map((q) => g.measureText(q[0]).width), tot = w.reduce((a, b) => a + b, 0) + sp * (r.ws.length - 1), k = Math.min(1, (r.fit || 820) / tot); let x = (r.cx ?? 515) - tot * k / 2;
      r.ws.forEach(([s, t0], i) => { const v = clamp((t - t0) / 0.13); if (v > 0) big(g, s, x, r.y + (1 - mj(v)) * 16, r.z * k, r.col, { a: sstep(0, 1, v) * (r.a ?? 1), sw: 0.16 }); x += (w[i] + sp) * k; });
    }
  }
  // the word TALL at any height: the strokes keep their weight and only the legs grow. x: its left, y: its foot, H: how tall
  function tallWord(g, x, y, H, a = 1) {
    const W = 104, st = 36, b = 33, gap = 17, c = 30, cb = Math.min(H * 0.34, 230), out = [];
    const T0 = (X) => [[X, y - H], [X + W, y - H], [X + W, y - H + b], [X + W / 2 + st / 2, y - H + b], [X + W / 2 + st / 2, y], [X + W / 2 - st / 2, y], [X + W / 2 - st / 2, y - H + b], [X, y - H + b]];
    const L0 = (X) => [[X, y - H], [X + st, y - H], [X + st, y - b], [X + W * 0.84, y - b], [X + W * 0.84, y], [X, y]];
    let X = x; out.push(T0(X)); X += W + gap - 8; out.push([[X, y], [X, y - H + c], [X + c * 0.7, y - H], [X + W - c * 0.7, y - H], [X + W, y - H + c], [X + W, y], [X + W - st, y], [X + W - st, y - cb], [X + st, y - cb], [X + st, y]]); if (H - b - cb > b + 12) out.push([[X + st, y - H + b + 4], [X + st, y - cb - b], [X + W - st, y - cb - b], [X + W - st, y - H + b + 4]]);
    X += W + gap; out.push(L0(X)); X += W * 0.84 + gap; out.push(L0(X));
    g.save(); g.globalAlpha *= a; g.beginPath(); for (const p of out) { p.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v))); g.closePath(); }
    g.lineJoin = 'round'; g.strokeStyle = NAVY; g.lineWidth = 25; g.shadowColor = 'rgba(19,33,58,0.35)'; g.shadowOffsetY = 9; g.stroke(); g.shadowColor = 'rgba(0,0,0,0)'; g.shadowOffsetY = 0; g.fillStyle = SUN; g.fill('evenodd'); g.restore();
    return X + W * 0.84 - x;                               // how wide it came out
  }
  // what a fast turn of the head leaves behind: long cuts across the sheet, in the colours going past. a: how strong, u: how far along
  function streaks(G, a, u, seed, cols) {
    if (a <= 0.02) return; const l = cols.map(() => []);
    for (let i = 0; i < 40; i++) { const L = (240 + 700 * hash(i * 3 + seed)) * a, x = 1300 * ((hash(i * 11 + seed) + u * (0.7 + 0.6 * hash(i * 5))) % 1) - 110; l[i % cols.length].push([x, 1920 * (i + hash(i * 7 + seed)) / 40, L, 0, 9 + 20 * hash(i * 5 + seed)]); }
    G.save().reset(); cols.forEach((c, k) => G.cuts(null, l[k], c)); G.restore();
  }

  // a walk that doesn't slide. p: how far through a cycle (two steps); S: half a stride, mm. The planted foot goes back under him exactly as
  // fast as he goes forward (phase() turns distance into p), the other swings through; the hips drop when the feet are far apart
  const phase = (mm, S) => mm * 0.56 / (2 * S);
  function gait(p, S = 240, lift = 84) {
    const foot = (q) => { q = ((q % 1) + 1) % 1; if (q < 0.56) { const u = q / 0.56, r = sstep(0.18, 0, u), o = sstep(0.70, 1, u); return [lerp(-S, S, u), -64 - 44 * o, 0.32 * r - 0.60 * o]; } const u = (q - 0.56) / 0.44, e = u * u * (3 - 2 * u); return [lerp(S, -S, e), -64 - 44 * (1 - u) * (1 - u) - lift * Math.sin(u * Math.PI), lerp(-0.60, 0.32, e)]; };
    const low = Math.sqrt(Math.max(0, 684 * 684 - S * S)) + 64 - 742; return { fa: foot(p), fb: foot(p + 0.5), bob: lerp(low, Math.min(8, low + 46), Math.abs(Math.sin(p * TAU))) };
  }
  // the same, easing to a standstill: w 1 walking, 0 standing
  function steps(p, w, S, lift) { const g = gait(p, S, lift), m = (a, b) => a.map((x, i) => lerp(b[i], x, w)); return { fa: m(g.fa, [-40, -64, 0]), fb: m(g.fb, [62, -64, 0]), bob: g.bob * w }; }

  // ------------------------------------------------------------------ 0 to the turn: the van, your coin, his hand
  function backdrop(G, cam, o = {}) {                      // the sky, the fair a long way off, the grass
    const h = cam.horizon; F.sky(G, o.sx ?? 470, h + 120, { a0: o.a0 ?? 0.05 });
    if (o.clouds !== false) for (const [x, y, k, s] of o.clouds || [[170, 700, 0.62, 1], [980, 560, 0.5, 2]]) F.cloud(G, x, y, k, s);
    if (o.far) o.far();
    F.ground(G, cam, o.ground || {});
  }
  const warm = (G) => { if (!F.crime) return; const g = G.g; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#fff0d6'; g.fillRect(-60, -60, 1200, 2040); g.restore(); };
  const vanCam = (o = {}) => P.eye({ z: -0.45, pitch: 0.262, f: 1450, ...o });
  // an arm in his green sleeve, drawn on the screen: from off the frame at S to a wrist at W0. Returns the angle its hand points along
  function overArm(G, S, W0, bend, hand, o = {}) {
    const mx = (S[0] + W0[0]) / 2, my = (S[1] + W0[1]) / 2, d = Math.hypot(W0[0] - S[0], W0[1] - S[1]) || 1, E = [mx - (W0[1] - S[1]) / d * bend, my + (W0[0] - S[0]) / d * bend * -1], a = Math.atan2(W0[1] - E[1], W0[0] - E[0]) + (o.rot || 0);
    G.save().reset(); if (o.under) o.under(a);
    W.sleeve(G, S, E, W0, o.w || 300, { c: '#1fa35c', d: '#0f6a41', l: '#63cf8d' }, { wid: o.wid || [330, 268, 196, 136], r: 0.6, cuff: 0.075, cuffC: PAPER, seed: 126, gap: 17, melt: 0, fold: false });
    G.move(W0[0], W0[1]).rot(a).scl(o.k || 1.5, -(o.k || 1.5)); W.HANDS[hand](G, W.SK.a, { spread: o.spread, curl: o.curl }); G.restore();
  }
  const TIN = [-0.225, 1.283, 1.13], CONE = [0.255, 1.283, 1.17];
  // your coin: in your hand, or in the air after the tin has caught it. The hand is yours either way
  const HAND = [392, 1504];
  function coinAt(t) {                                     // where the coin is on the screen while it's up; null when you're holding it
    if (t < T.hit || t >= T.catch) return null; const u = (t - T.hit) / (T.catch - T.hit), q = 4 * u * (1 - u);
    return { x: lerp(HAND[0], 420, u) - 40 * Math.sin(u * Math.PI), y: lerp(HAND[1], 2090, u) - 1480 * q, r: 152 - 16 * q, turn: Math.cos(u * TAU * 2.5), u };
  }
  function yourCoin(G, t, o = {}) { G.save().reset().move((o.x ?? HAND[0]) + Math.sin(t * 1.3) * 3, (o.y ?? HAND[1]) + Math.sin(t * 1.9) * 4).rot(o.rot ?? -0.06).scl(o.k ?? 2.05); W.coinHand(G, { r: 100, turn: o.turn, sticker: o.sticker, paw: o.paw ?? true, empty: o.empty }); G.restore(); }
  function yourHand(G, t) {                                // through the theft: the tin takes your hand down with it, out of the picture, and the coin the other way
    const c = coinAt(t), v = t - T.hit, w = clamp(v / 0.13); if (w < 1) yourCoin(G, t, { empty: !!c, x: HAND[0] - 40 * w, y: HAND[1] + 760 * w * w + 60 * w, rot: -0.06 - 0.24 * w });
    if (c) { G.save().reset().move(c.x, c.y).rot(-0.3 + c.u * 1.4); W.coin(G, c.r, { turn: (c.turn < 0 ? -1 : 1) * Math.max(0.12, Math.abs(c.turn)) }); G.restore(); }
  }
  function counter(G, cam, o = {}) {                       // the tin and the cone; without them, the cone's empty holder
    G.save().stand(cam, CONE[0], CONE[1], CONE[2], 0.001); G.fill(rr(-66, -78, 132, 78, 12), '#fff3dc').fill(rr(-66, -34, 132, 12, 4), '#e6c898'); if (o.cone) { G.move(0, -96); W.cone(G, { k: 1.12 }); } G.restore();
    if (o.tin) { G.save().stand(cam, TIN[0], TIN[1], TIN[2], 0.001).rot(o.shake || 0); W.tin(G, { w: 370, h: 212 }); G.restore(); }
  }
  function shotVan(G, t) {
    const g = G.g, v = t - T.grab, jr = v > 0 ? Math.exp(-v * 10) : 0, wp = clamp((t - T.turn + 0.10) / 0.10), yaw = 0.60 * wp * wp;
    const cam = vanCam({ pitch: 0.262 + 0.010 * mj(t / 1.3) + 0.016 * jr * Math.sin(v * 58), cx: 540 + 26 * jr * Math.sin(v * 71), yaw }), still = vanCam({ pitch: 0.262 + 0.010 * mj(t / 1.3) });
    backdrop(G, cam, { sx: 610 - Math.tan(yaw) * 1450, clouds: [[96 - Math.tan(yaw) * 1450, 700, 0.6, 1]], far: () => {
      G.save().stand(cam, -8.3, 0, 30, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, -4.3, 0, 17, 0.01); F.tent(G, F.TEAL, 420, 260); G.restore();
    } });
    // the hand comes in over your head, stops dead, creeps on, closes on the handle; then the tin goes, down and round and past your nose
    const creep = key(t, [[0, 0], [T.grab * 0.36, 0.60], [T.grab * 0.52, 0.62], [T.grab * 0.80, 1]]), grip = t > T.grab * 0.84, s = clamp(v / 0.27), e = s * (0.52 + 0.48 * s), hesit = Math.sin(clamp((t - T.grab * 0.34) / (T.grab * 0.24)) * Math.PI);
    const cu = clamp((t - T.cone - 0.10) / 0.16);          // his other hand: in, and away with the cone
    F.van(G, cam, { t, bob: t * 6, on: () => counter(G, cam, { cone: cu <= 0, tin: v <= 0, shake: grip ? 0.012 * Math.sin(t * 46) : 0 }) });
    if (v > 0) coins(G, cam, v);
    yourHand(G, t);
    const h0 = still.to(TIN[0], TIN[1] + 0.268, TIN[2]), k0 = still.to(...TIN)[2] * 0.001, P0 = [h0[0] + 158, h0[1] - 40], P1 = [350, 1840], P2 = [1720, 620], q = (i) => (1 - e) * (1 - e) * P0[i] + 2 * e * (1 - e) * P1[i] + e * e * P2[i];
    if (t > T.cone && cu < 1) { const q0 = still.to(CONE[0], CONE[1] + 0.10, CONE[2]), inn = sstep(T.cone, T.cone + 0.10, t), x = lerp(lerp(1330, q0[0], inn), 1330, cu * cu), y = lerp(lerp(1010, q0[1], inn), 1060, cu * cu); overArm(G, [1500, 1330], [x + 104, y + 44], 60, 'grip', { wid: [260, 220, 170, 124], k: 1.36, rot: 0.2 }); if (cu > 0) { G.save().reset().move(x, y).rot(0.24 * cu).scl(0.98 + 0.3 * cu); W.cone(G, { k: 1.12 }); W.wrap(G, W.SK.a, { reach: 30, x0: -58, w: 26 }); G.restore(); } }
    if (v <= 0) { const wx = lerp(h0[0] + 300, P0[0], creep), wy = lerp(h0[1] - 96, P0[1], creep); if (F.crime) { const y = still.to(0, 1.283, F.LZ)[1]; G.save().reset(); F.dusk(G, ell(wx - 30, y + 26, lerp(150, 190, creep), 34, 0.02), `rgba(46,20,62,${lerp(0.16, 0.40, creep)})`); G.restore(); } overArm(G, [1330, 330], [wx, wy + 10 * hesit], -70, grip ? 'grip' : 'reach', { spread: 1 - 0.35 * creep + 0.10 * hesit * Math.sin(t * 34), curl: 0.34 + 0.30 * creep - 0.08 * hesit * Math.sin(t * 34 + 1), rot: grip ? -0.10 : lerp(-0.05, -0.12, creep), k: 1.52 }); }
    else if (e < 1) { const sc = lerp(k0, 2.0, Math.pow(e, 0.8)), kk = lerp(1.52, 2.5, Math.pow(e, 0.8)); overArm(G, [lerp(1330, 1900, e), lerp(330, 40, e)], [q(0), q(1)], lerp(-70, -150, Math.sin(e * Math.PI)), 'grip', { rot: -0.10, k: kk, wid: [330, 268, 196, 136].map((x) => x * lerp(1, 1.55, e)), under: (a) => { const fx = q(0) + Math.cos(a) * 102 * kk, fy = q(1) + Math.sin(a) * 102 * kk; G.save().move(fx, fy).rot(lerp(0, 0.75, Math.sin(Math.min(1, e * 1.15) * Math.PI)) - 0.5 * e).scl(sc).move(0, 258); W.tin(G, { w: 370, h: 212 }); G.restore(); } }); }
    streaks(G, wp * wp, wp * 0.5, 7, [PAPER, F.PINKL, F.SKY, F.PINKD]); warm(G);
    // the title goes with the tin
    const w = Math.max(0, t - T.grab - 0.05), out = clamp(w / 0.30);
    if (out < 1) { const d = 5200 * w * w; g.save(); g.globalAlpha *= 1 - sstep(0.75, 1, out); big(g, 'YOU’RE THE', 80 - 260 * w, 352 + d * 0.72, 92, '#ffffff', { sw: 0.16, rot: -1.1 * w }); big(g, 'ONLY WITNESS', 74 + 200 * w, 488 + d, 150, SUN, { sw: 0.14, sy: 8, rot: 0.9 * w }); g.restore(); }
  }
  function coins(G, cam, u) {                              // what falls out of it: coins, and a couple of notes that take their time
    for (let i = 0; i < 15; i++) {
      const e = i / 14, vx = -1.6 + 3.2 * e + 0.5 * (hash(i * 7 + 1) - 0.5), vy = 1.3 + 1.7 * hash(i * 3 + 2), z = 1.05 - 0.75 * hash(i * 5) * Math.min(1, u * 2.4), X = -0.30 + 0.26 * e + vx * u, Y = 1.42 + vy * u - 4.9 * u * u; if (Y < 0) continue;
      G.save().stand(cam, X, Y, z, 0.001).rot(u * (6 + 9 * hash(i))); W.coin(G, 30 + 12 * hash(i * 9), { turn: Math.max(0.16, Math.abs(Math.cos(u * (9 + 6 * hash(i * 2)) + i))) }); G.restore();
    }
    for (const [x0, y0, vx, vy, sd] of [[-0.34, 1.52, -0.9, 1.5, 1], [-0.05, 1.56, 0.7, 1.9, 2]]) { const d = 1 - Math.exp(-u * 3.4), X = x0 + vx * d * 0.35, Y = y0 + vy * d * 0.30 - 0.5 * u * u; G.save().stand(cam, X, Y, 0.98, 0.001).rot(0.5 * Math.sin(u * 9 + sd * 2)).skew(0.3 * Math.sin(u * 11 + sd)); G.block(rr(-62, -34, 124, 68, 5), '#8fdc7a', { edge: 2 }).fill(ell(0, 0, 18, 18), '#3f9a4a').fill(ell(0, 0, 11, 11), '#8fdc7a'); G.restore(); }
  }

  // ------------------------------------------------------------------ you spin round, and there he is with the lot, watching your coin come down
  function shotFace(G, t) {
    const u = t - T.turn, k = 1 - Math.pow(1 - clamp(u / 0.20), 3), yaw = -0.62 * (1 - k), cam = P.eye({ pitch: lerp(0.34, 0.272, k), f: 1000, yaw }), sx = 560 - Math.tan(yaw) * 1000;
    backdrop(G, cam, { sx, clouds: [[sx + 370, 700, 0.62, 3], [sx - 460, 830, 0.5, 1]], far: () => {
      G.save().stand(cam, -9.0, 0, 27, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, 7.4, 0, 19, 0.01); F.helter(G); G.restore();
    } });
    const c = coinAt(t), met = mj((t - T.catch - 0.04) / 0.10), z = 0.515 - 0.016 * mj((u - 0.5) / 0.4), hop = 0.022 * Math.abs(Math.sin(clamp(u / 0.30) * Math.PI)), br = 0.10;
    // his eyes: up after the coin, down with it, and then onto you
    const ey = 560, dx = c ? clamp((c.x - 540) / 40, -8, 8) : lerp(-5, -1, met), dy = c ? clamp((c.y - 760) / 62, -9, 11) : lerp(11, 6, met);
    G.save().stand(cam, 0.012, hop, z, 0.001);
    if (F.crime) { const n = mj((u - 0.06) / 0.24); W.thiefFront(G, { right: 'cone', tilt: lerp(-0.10, 0.015, k), head: { look: [lerp(-4, -1.5, k), lerp(3, 6, k)], brows: lerp(0.1, -0.15, n), frown: n, close: 0.08 + 0.14 * n, mouth: { w: 21, h: 0, up: lerp(0, -4, n) } } }); }
    else W.thiefFront(G, { right: 'cone', tilt: lerp(-0.16, 0, k) + (c ? -0.05 : 0.03 * met), head: { look: [dx, dy], brows: lerp(0.75, 1.15, met), wide: true, mouth: { w: 15, h: 6 + 20 * met, round: 1 }, close: Math.abs(t - T.catch - 0.05) < 0.02 ? 0.5 : 0 } });
    G.restore(); void ey; void br;
    yourHand(G, t);
    streaks(G, (1 - k) * (1 - k), 0.5 + u * 2, 9, [PAPER, '#63cf8d', F.RAY2, F.SKY]); warm(G); remember(G.g, t);
  }
  function remember(g, t) {                                // no voice says it: it's the job (HQ, 31 Dec)
    const a = 1 - sstep(T.queue - 0.12, T.queue - 0.02, t), z = 138, sp = 32; if (a <= 0) return; g.font = `700 condensed ${z}px Bahn`; const w = ['REMEMBER', 'HIM.'], W0 = w.map((x) => g.measureText(x).width), x0 = 515 - (W0[0] + sp + W0[1]) / 2;
    w.forEach((x, i) => { const v = clamp((t - T.turn - 0.20 - i * 0.12) / 0.12); if (v > 0) big(g, x, x0 + (i ? W0[0] + sp + W0[1] / 2 : W0[0] / 2), 388, z, i ? SUN : '#ffffff', { align: 'center', a: a * sstep(0, 1, v), k: 1 + 0.14 * (1 - mj(v)), sw: 0.15, sy: 8 }); });
  }
  // ------------------------------------------------------------------ past you, loud trousers at the height of your nose; you turn after him
  function shotPass(G, t) {
    const u = (t - T.pass) / (T.queue - T.pass), e = u * u * (3 - 2 * u), cam = P.eye({ pitch: 0.20, f: 1000 });
    backdrop(G, cam, { sx: 560 + e * 620, clouds: [[930 + e * 700, 640, 0.62, 3], [-420 + e * 800, 720, 0.5, 1]], far: () => { G.save().stand(cam, 5.6 + e * 6, 0, 19, 0.01); F.helter(G); G.restore(); G.save().stand(cam, -12 + e * 9, 0, 27, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, -3.8 + 5 * e, 0, 11, 0.01); F.tent(G, F.RED, 420, 260); G.restore(); } });
    const X = lerp(0.46, -0.54, 0.6 * u + 0.4 * u * u), S = 320, w = gait(0.62 + phase((0.46 - X) * 1000, S), S, 120);
    G.save().stand(cam, X, 0, 0.60, 0.001);
    W.thiefWalk(G, { cone: true, coneAt: F.crime ? [-262, -1010] : [-214, -1080], lick: F.crime ? 0 : 0.3, lean: 0.15, ...w, tilt: 0.02, head: F.crime ? { lookX: 7, brows: -0.7 } : { lookX: 9, brows: 0.6 } });
    G.restore(); warm(G); remember(G.g, t);
  }
  // ------------------------------------------------------------------ the queue behind you, every one of them on a phone. He goes round the back of it
  function shotQueue(G, t) {
    const u = t - T.queue, sw = 1 - mj(u / 0.24), cam = P.eye({ pitch: 0.24, f: 860, x: 0.082 - sw * 0.38 }), sx = 330 - sw * 320;
    backdrop(G, cam, { sx, clouds: [[sx + 560, 560, 0.7, 4], [sx - 80, 690, 0.5, 5]], far: () => {
      G.save().stand(cam, 5.2, 0, 24, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, -7.2, 0, 20, 0.01); F.helter(G); G.restore();
      G.save().stand(cam, -1.9, 0, 11, 0.01); F.tent(G, F.TEAL, 420, 260); G.restore(); G.save().stand(cam, 2.4, 0, 9, 0.01); F.tent(G, F.RED, 400, 240); G.restore();
      F.bunting(G, cam, [-4, 4.1, 7], [4.4, 3.8, 7], 0.6, 15, 1);
    } });
    // him, going left behind them all: in the gaps between them his head goes by, no higher than their elbows from here
    const X0 = 1.36, X1 = -1.16, z = 1.60, d0 = T.queue + 0.06, d1 = T.shut - 0.26, X = lerp(X0, X1, clamp((t - d0) / (d1 - d0))), S = 250, w = gait(phase((X0 - X) * 1000, S), S, 80);
    G.save().stand(cam, X, 0, z, 0.001);
    W.thiefWalk(G, { cone: true, coneAt: F.crime ? [-262, -1000] : [-206, -1100], lick: F.crime ? 0 : 0.4, lean: 0.12, ...w, head: { lookX: -4, brows: F.crime ? -0.7 : 0.3 } });
    G.restore();
    const put3 = (x, zz, fn) => { G.save().stand(cam, x, 0, zz, 0.001); fn(); G.restore(); };
    if (F.crime) for (const [x, z, w] of [[-0.665, 1.46, 0.24], [0.045, 1.34, 0.17], [0.63, 1.30, 0.20], [-0.355, 1.02, 0.24]]) { const L = 2.3; G.g.save(); G.g.globalCompositeOperation = 'multiply'; G.fill3(cam, [[x - w, 0, z - 0.02], [x + w, 0, z - 0.02], [x + w * 0.8 + L, 0, z + 0.62], [x - w * 0.4 + L, 0, z + 0.70]], 'rgba(46,20,62,0.46)'); G.g.restore(); }
    put3(0.045, 1.34, () => W.gran(G, { peck: Math.sin(t * 9), bob: 2 * Math.sin(t * 2) })); put3(-0.665, 1.46, () => W.big(G, { bob: 2 * Math.sin(t * 1.9 + 1) })); put3(0.63, 1.30, () => W.mum(G, { bob: 2 * Math.sin(t * 2.3), smile: F.crime ? 0.1 : 0.8 }));
    put3(-0.355, 1.02, () => W.dog(G, { look: [clamp((X - 0.1) * 9, -9, 8), -3], tilt: 0.05 * clamp(X, -1, 1) + 0.02 * Math.sin(t * 2) }));
    warm(G);
    // why you're the only one, for anyone with the sound off: on the words as they're said
    say(G.g, t, [{ ws: [['EVERYONE', on('n02', 0)], ['ELSE', on('n02', 1)], ['WAS', on('n02', 2)]], y: 359, z: 112, col: '#ffffff' }, { ws: [['ON', on('n02', 3)], ['THEIR', on('n02', 4)], ['PHONE.', on('n02', 5)]], y: 477, z: 112, col: SUN }]);
  }

  // ------------------------------------------------------------------ 4.5 to 12.6: the shutter bangs, she comes down to you, the pick
  const CARD = { w: 404, h: 392, y: 968, x: [104, 540] };
  function card(G, i, t, at) {                             // at: {x, y, k} puts it somewhere else (it comes back, ticked, in the crane-up)
    const g = G.g, tw = i ? T.short : T.tall, t0 = tw - 0.05; if (t < t0 && !at) return;
    const u = clamp((t - t0) / 0.26), k = 1 + 0.10 * Math.exp(-u * 5) * Math.cos(u * 8) * (1 - u), away = at ? 0 : mj((t - T.ringEnd - 0.05 - i * 0.06) / 0.34), clang = !at && t > T.bars ? Math.exp(-(t - T.bars) * 13) * Math.sin((t - T.bars) * 62) : 0;
    const swell = 1 + 0.02 * lean(t), x = at ? at.x : CARD.x[i] + (i ? CARD.w - CARD.w / 2 * swell : CARD.w / 2 * swell), y = at ? at.y : CARD.y + CARD.h / 2 + 1100 * away + 9 * clang;
    G.save().reset().move(x, y).rot((i ? 0.018 : -0.018) + away * (i ? 0.3 : -0.3)).scl(at ? at.k : k * sstep(0, 0.3, u) * swell);
    G.fill(rr(-CARD.w / 2 + 9, -CARD.h / 2 + 12, CARD.w, CARD.h, 26), 'rgba(19,33,58,0.40)').fill(rr(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h, 26), INK).fill(rr(-CARD.w / 2 + 9, -CARD.h / 2 + 9, CARD.w - 18, CARD.h - 18, 18), '#fff3dc');
    { const c = i ? '#0a7c78' : '#cf2f68'; G.fill(rr(-CARD.w / 2 + 9, CARD.h / 2 - 104, CARD.w - 18, 95, 18), c).fill([[-CARD.w / 2 + 9, CARD.h / 2 - 104], [CARD.w / 2 - 9, CARD.h / 2 - 104], [CARD.w / 2 - 9, CARD.h / 2 - 70], [-CARD.w / 2 + 9, CARD.h / 2 - 70]], c); }
    const fl = CARD.h / 2 - 118, H0 = i ? 150 : 236, rx = -CARD.w / 2 + 40, mx = 38, top = fl - H0;
    for (let j = 0; j <= 9; j++) G.fill(rr(rx, fl - j * 27 - 3, j % 3 ? 26 : 46, 6, 2), '#c9a86a'); G.fill(rr(rx - 6, fl - 248, 7, 251, 3), '#c9a86a').fill(rr(rx - 6, fl, CARD.w - 68, 7, 3), INK);
    // on the word: a man against the ruler, tall or short, and the word itself, both words the same size
    const v = at ? 1 : clamp((t - tw + 0.02) / 0.16), grow = v >= 1 ? 1 + (at ? 0 : 0.05 * Math.exp(-(t - tw - 0.14) * 12) * Math.cos((t - tw - 0.14) * 26)) : v * v * (3 - 2 * v) * 1.05;
    if (v > 0) {
      G.save().move(mx, fl).scl(H0 / 268 * (0.7 + 0.3 * grow), H0 / 268 * grow); G.fill(ell(0, -245, 21, 23), INK).fill(spl([[-30, -210, 1], [-14, -219], [14, -219], [30, -210, 1], [30, -120], [24, 0, 1], [4, 0, 1], [0, -104, 1], [-4, 0, 1], [-24, 0, 1], [-30, -120]], true), INK);
      for (const s2 of [-1, 1]) G.fill(tube([[s2 * 27, -206], [s2 * 43, -160], [s2 * 40, -108]], 14).outline(), INK); G.restore();
      if (v > 0.8) G.line([[rx - 4, top + 1], [mx - (i ? 22 : 30), top + 1]], 6, i ? '#0a7c78' : '#cf2f68', { t0: 0, t1: 0 });
      const q = G.pt(0, CARD.h / 2 - 27), a = G.pt(10, CARD.h / 2 - 27), c = G.pt(0, CARD.h / 2 - 17); g.save(); g.transform((a[0] - q[0]) / 10, (a[1] - q[1]) / 10, (c[0] - q[0]) / 10, (c[1] - q[1]) / 10, q[0], q[1]); g.scale(grow, grow); g.font = '700 condensed 98px Bahn'; g.textAlign = 'center'; g.fillStyle = PAPER; g.fillText(i ? 'SHORT' : 'TALL', 0, 0); g.restore();
    }
    // whichever it is, somebody goes behind these
    if (!at && t > T.bars - 0.42) { const b = clamp((t - T.bars + 0.42) / 0.42), dy = -(1 - b ** 2.4) * 300; G.clip(rr(-CARD.w / 2 + 9, -CARD.h / 2 + 9, CARD.w - 18, CARD.h - 113, 18), () => { for (let j = 0; j < 7; j++) { const X = -CARD.w / 2 + 36 + j * 55.5; G.fill(rr(X - 9, -CARD.h / 2 - 10 + dy, 18, CARD.h - 90, 4), INK).fill(rr(X - 5, -CARD.h / 2 - 10 + dy, 5, CARD.h - 90, 2), '#8a7ba8'); } for (const Y of [-CARD.h / 2 + 34, CARD.h / 2 - 150]) G.fill(rr(-CARD.w / 2, Y + dy, CARD.w, 17, 4), INK).fill(rr(-CARD.w / 2, Y + 3 + dy, CARD.w, 5, 2), '#8a7ba8'); }); }
    G.restore();
  }
  const lean = (t) => sstep(T.short, T.ringEnd, t) * (1 - mj((t - T.ringEnd) / 0.4));   // everything leans in on you while the clock runs
  function ringClock(g, x, y, r, k, a) {                  // a clock face that empties, clockwise
    g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(19,33,58,0.40)'; g.beginPath(); g.arc(x + 5, y + 7, r + 9, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 9, 0, TAU); g.fill(); g.fillStyle = '#fff3dc'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.fillStyle = k < 0.34 ? RED : SUN; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r - 7, -TAU / 4 + TAU * (1 - k), TAU * 0.75); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round'; const h = -TAU / 4 + TAU * (1 - k); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(h) * (r - 14), y + Math.sin(h) * (r - 14)); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.restore();
  }
  // her mouth, from the sounds in each word (film/lips.js, written by place_vo.py out of the voice's own phonemes). Whole shapes, eased over a frame or two
  const LIP = { A: [33, 27, 5, 0], E: [36, 15, 8, 0], I: [38, 9, 10, 0], O: [31, 22, 0, 0.8], U: [27, 13, 0, 1], M: [33, 0, 9, 0], F: [33, 4, 8, 0], S: [35, 7, 9, 0], T: [33, 10, 8, 0] };
  function lipAt(t) { for (const [a, b, c] of LIPS) if (t >= a && t < b) return LIP[c]; return null; }
  function copMouth(t, rest, warmth = 1) {                // rest: the corner lift when she isn't talking; warmth: how much of a smile is in the talking
    const Q = [-0.034, 0.012, 0.045].map((d) => lipAt(t + d)), n = Q.filter(Boolean).length; if (!n) return { up: rest };
    const v = [0, 0, 0, 0]; for (const q of Q) { const r = q ? [q[0], q[1], q[2] * warmth, q[3]] : [33, 0, rest, 0]; for (let i = 0; i < 4; i++) v[i] += r[i] / 3; }
    return { w: v[0], h: v[1], up: v[2], round: v[3] };
  }
  const nod = (t, t0, d = 0.26) => { const u = (t - t0) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI); };
  const blink = (t, l) => (l.some((b) => Math.abs(t - b) < 0.055) ? 1 : 0);
  function shotCop(G, t) {
    const g = G.g, dn = mj((t - T.cop) / 0.5), pk = mj((t - T.was + 0.34) / 0.42) * (1 - mj((t - T.ringEnd) / 0.4)), sm = mj((t - T.ringEnd - 0.02) / 0.32);
    const cam = P.eye({ pitch: lerp(0.262, 0.05, dn), f: lerp(1450, 1000, dn), z: lerp(-0.45, 0, dn) }), sv = t - T.shut, slam = sv > 0 ? Math.exp(-sv * 14) * Math.sin(sv * 60) : 0;
    backdrop(G, cam, { sx: 610, clouds: [[96, 640, 0.6, 1]], far: () => { G.save().stand(cam, -9.6, 0, 26, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); } });
    G.save().move(0, slam * 10); F.van(G, cam, { t, shut: clamp((sv + 0.20) / 0.20) ** 2, ribbon: t < T.cop + 0.4, sign: t < T.ask + 0.16 }); G.restore();
    const hd = mj((t - T.cop - 0.02) / 0.22); if (hd < 1) yourCoin(G, t, { y: HAND[1] + 700 * hd + 10 * slam });
    if (t < T.cop) { warm(G); return; }
    // she steps in from the right and comes down to you: her face starts where a grown-up's is and ends where yours is
    const z = lerp(lerp(0.62, 0.315, dn), 0.535, pk) - 0.012 * sm - 0.026 * lean(t), Y = lerp(1.60, lerp(1.022, 1.248, pk), dn) + 0.024 * sm, x = lerp(0.50, 0, mj((t - T.cop) / 0.42)), br = 0.003 * Math.sin(t * 2.1);
    const hold = (a, b, v) => v * sstep(a, a + 0.12, t) * (1 - sstep(b, b + 0.14, t)), pick = hold(T.ring + 0.66, T.ring + 1.06, -0.8) + hold(T.ring + 1.20, T.ring + 1.62, 0.8);
    const nd = 0.7 * nod(t, on('p01', 1)) + 0.5 * nod(t, T.tall) + 0.5 * nod(t, T.short) + 0.8 * nod(t, on('p02', 2), 0.34), side = sstep(T.tall - 0.05, T.tall + 0.12, t) * (1 - sstep(T.short - 0.12, T.short + 0.06, t)) * -1 + sstep(T.short - 0.12, T.short + 0.06, t) * (1 - sstep(T.short + 0.55, T.short + 0.8, t)) + pick;
    G.save().stand(cam, x, Y + br, z, 0.001).rot(lerp(-0.05, 0.02, dn) + 0.012 * Math.sin(t * 1.3) + 0.03 * sm);
    W.copBust(G); G.save().move(0, 130).rot(0.045 * side + 0.02 * nd).move(0, -130 + 7 * nd);
    W.copHead(G, { look: [side * 7, 1 + 6 * Math.abs(side)], smile: lerp(F.crime ? 0 : 0.35, 0.95, sm), brows: lerp(F.crime ? -0.25 : 0.15 + 0.35 * dn, 0.5, sm) + 0.3 * Math.abs(side), close: blink(t, [T.ask + 0.72, T.ring + 0.30, T.ring + 1.13, T.ring + 2.02, T.well + 0.62]), m: copMouth(t, lerp(F.crime ? 1 : 10, 15, sm), lerp(F.crime ? 0.1 : 1, 1, sm)) });
    G.restore(); G.restore(); warm(G);
    if (t > T.was - 0.02 && t < T.ringEnd + 0.6) {
      say(g, t, [{ ws: [['WAS', T.was], ['HE', on('p01', 4)]], y: 936, z: 112, cx: 522, col: '#ffffff', a: 1 - sstep(T.ringEnd, T.ringEnd + 0.2, t) }]);
      card(G, 0, t); card(G, 1, t);
      const tick = t < T.ring ? 0 : Math.exp(-((t - T.ring) % (t < T.ringEnd - 1.05 ? 0.5 : 0.25)) * 14);
      if (t >= T.short) ringClock(g, 524, CARD.y + 132, 60 * (1 + 0.035 * lean(t) + 0.07 * tick), 1 - clamp((t - T.ring) / (T.ringEnd - T.ring)), sstep(T.short + 0.05, T.short + 0.25, t) * (1 - sstep(T.ringEnd, T.ringEnd + 0.15, t)));
      const e = 1 - sstep(T.ringEnd, T.ringEnd + 0.2, t), lb = mj((t - on('n03', 0) - 0.02) / 0.20); if (e > 0 && lb > 0) {
        G.save().reset().move(524, 1456); g.save(); g.globalAlpha *= e; G.scl(1, lb).fill(rr(-411, -72, 840, 160, 22), 'rgba(19,33,58,0.40)').fill(rr(-420, -82, 840, 160, 22), INK); g.restore(); G.restore();
        say(g, t, [{ ws: [['THEY’LL', on('n03', 1)], ['ARREST', on('n03', 2)]], y: 1440, z: 84, cx: 524, col: '#ffd9d2', a: e }, { ws: [['THE', on('n03', 3)], ['FIRST', on('n03', 4)], ['MAN', on('n03', 5)], ['WHO', on('n03', 6)], ['FITS.', on('n03', 7)]], y: 1516, z: 84, cx: 524, col: '#ffd9d2', a: e, fit: 800 }]);
      }
    }
    // what she says to you, for anyone with the sound off
    if (t > T.well - 0.05) say(g, t, [{ ws: [['YOU’RE', on('p02', 0)], ['DOING', on('p02', 1)]], y: 1392, z: 124, cx: 522, col: '#ffffff' }, { ws: [['REALLY', on('p02', 2)], ['WELL.', on('p02', 3)]], y: 1516, z: 124, cx: 522, col: SUN }]);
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
      at(924, S.y + 20, S.k, () => W.copKneel(G, { smile: 0.8, tilt: 0.02 + 0.05 * Math.sin(t * 2.2) }));
    }
    const bl = blink(t, [T.five + 0.52, T.five + 2.1]);
    at(S.x, S.y, S.k, () => W.kid(G, { up, coin: true, swing: t * 4.2, head: { look: [0, 0], close: bl, brows: lerp(0.2, 0.9, up), m: up > 0.3 ? { w: 30, h: 34, up: 8 } : { w: 26, h: 0, up: 9 } }, hold: () => { G.save().move(0, -1330 + 26 * Math.sin(Math.min(1, up) * Math.PI)).rot((-0.03 + 0.03 * Math.sin(t * 5)) * up).move(0, 310).scl(1, lerp(0.10, 1, mj(up / 0.42))).move(0, -310); W.drawing(G, { shadow: true }); G.restore(); } }));
    // the picture you were watching, going down into the pupil with its light still on it
    const s = Z / Z0; const seen = sstep(7, 14, Z); if (seen > 0.01) { g.save(); g.globalAlpha *= seen; place(); const c = G.pt(ex, ey), r = EYE[2] * S.k * Z; G.restore(); g.save(); g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.clip(); const k = s * Math.min(2.2, 1 / s); g.translate(c[0], c[1]); g.scale(k, k); g.translate(-540, -960); F.look(BEFORE); shotCop(G, T.eye - 0.02); F.look('candy'); g.restore(); g.save(); g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.clip(); const dk = g.createRadialGradient(c[0], c[1], r * 0.35, c[0], c[1], r); dk.addColorStop(0, `rgba(28,13,32,${0.30 * (1 - s)})`); dk.addColorStop(1, `rgba(28,13,32,${0.92 * (1 - s)})`); g.fillStyle = dk; g.fillRect(c[0] - r, c[1] - r, r * 2, r * 2); g.fillStyle = `rgba(255,250,240,${0.9 * sstep(0.5, 0.2, s)})`; g.beginPath(); g.ellipse(c[0] - r * 0.52, c[1] - r * 0.60, r * 0.40, r * 0.34, -0.5, 0, TAU); g.fill(); g.restore(); g.restore(); }
    // the two words
    const a = (t0) => clamp((t - t0) / 0.24), pop = (v) => 1 + 0.16 * Math.exp(-v * 5) * Math.cos(v * 9) * (1 - v), i0 = a(T.five), i1 = a(on('n04', 1));
    g.font = '700 condensed 176px Bahn'; const w0 = g.measureText('YOU’RE').width; g.font = '700 condensed 200px Bahn'; const w1 = g.measureText('FIVE.').width, gap = 44, x0 = 515 - (w0 + gap + w1) / 2;
    if (i0 > 0) big(g, 'YOU’RE', x0 + w0 / 2, 426, 176, '#ffffff', { align: 'center', a: sstep(0, 0.4, i0), k: pop(i0), sw: 0.15, sy: 9 });
    if (i1 > 0) big(g, 'FIVE.', x0 + w0 + gap + w1 / 2, 426, 200, SUN, { align: 'center', a: sstep(0, 0.4, i1), k: pop(i1), sw: 0.14, sy: 10 });
  }

  // ------------------------------------------------------------------ your eyes again. On the word TALL every grown-up at the fair goes up into the sky
  function shotGiants(G, t) {
    const g = G.g, r0 = T.rise + 0.12;
    const rise = (d) => { const u = clamp((t - r0 - d) / (T.up - r0 - d)), w = t - T.up; return u * u * (3 - 2 * u) + (w > 0 ? 0.05 * Math.exp(-w * 7) * Math.sin(w * 19) : 0); };
    const me = rise(0), rd = mj((t - T.radio + 0.36) / 0.38), pg = mj((t - T.radio + 0.30) / 0.46), lift = mj((t - T.up - 0.25) / 1.1), cam = P.eye({ pitch: lerp(lerp(0.09, 0.17, me), 0.315, lift) + 0.004 * Math.sin(t), f: 730 });
    const hz = cam.horizon - 1100;
    backdrop(G, cam, { sx: 540, a0: 0.02, clouds: [[150, 470 + hz * 0.6, 0.8, 8], [940, 330 + hz * 0.6, 0.6, 9]], far: () => { G.save().stand(cam, 9.5, 0, 27, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, -8.6, 0, 19, 0.01); F.helter(G); G.restore(); } });
    F.bunting(G, cam, [-3.2, 3.6, 2.6], [3.4, 3.9, 3.0], 0.35, 11, 2);
    // they come up all round you like the pages of a pop-up book, and stand there, life size: this is what grown-ups look like from one metre off the ground
    const pop = (x, z, d, fn) => { const e = rise(d); if (e <= 0) return; G.save().stand(cam, x, -1.95 * (1 - e), z, 0.001); fn(); G.restore(); };
    pop(1.18, 1.55, 0.04, () => W.folk(G, 3)); pop(-1.22, 1.6, 0.08, () => W.folk(G, 1)); pop(0.42, 1.9, 0.09, () => W.folk(G, 2));
    pop(0.74, 0.92, 0.02, () => W.mum(G, { bob: 2 * Math.sin(t * 2.3), smile: 0.8 }));
    // she gets up off her knee, and up; then the radio in one hand and your drawing in the other
    G.save().stand(cam, lerp(0.0, 0.178, me), lerp(-0.545, 0, me), lerp(0.44, 0.60, me), 0.001);
    W.copStand(G, { radio: rd, look: [lerp(0, -5, rd), lerp(lerp(3, 9, me), -3, rd)], smile: 0.4, brows: 0.3 + 0.2 * nod(t, on('p03', 4)), m: copMouth(t, 11), close: blink(t, [T.up + 0.45, T.radio + 1.05]), tilt: 0.02 - 0.05 * rd + 0.02 * nod(t, on('p03', 5)), page: () => W.drawing(G, { shadow: true }), pageUp: pg });
    G.restore();
    // EVERYONE'S TALL: the word is one of the grown-ups. It shoots up beside her and takes EVERYONE'S up with it
    const a = 1 - sstep(T.radio - 0.42, T.radio - 0.26, t);
    if (a > 0) {
      const q0 = on('n05', 0), uu = clamp((t - q0 - 0.04) / (T.up - q0 - 0.04)), wv = t - T.up, up = uu * uu * (3 - 2 * uu) + (wv > 0 ? 0.05 * Math.exp(-wv * 7) * Math.sin(wv * 19) : 0), foot = 1330, H = 855 * up;
      if (up > 0.03) tallWord(g, 72, foot, Math.max(48, H), a * sstep(0.03, 0.10, up));
      say(g, t, [{ ws: [['EVERYONE’S', q0]], y: foot - Math.max(0, H) - 36, z: 104, cx: 286, col: '#ffffff', a }, { ws: [['WHEN', on('n05', 2)], ['YOU’RE', on('n05', 3)], ['FIVE.', on('n05', 4)]], y: 1488, z: 124, col: '#ffffff', a }]);
    }
    // the description, on her words, for anyone with the sound off
    SAY_MAN(g, t);
  }

  // ------------------------------------------------------------------ what she's reading out: your drawing, from its shoes up to its moustache. The next shot goes up a real man the same way
  const TOP = (i) => Math.max(on('p03', i), T.page + 0.54 + 0.035 * (i - 3));   // not before the camera is past his face, but still inside the word TALL
  const SAY_MAN = (g, t) => say(g, t, [{ ws: [['A', TOP(3)], ['VERY', TOP(4)], ['TALL', TOP(5)], ['MAN', TOP(6)]], y: 353, z: 106, col: '#ffffff' }, { ws: [['WITH', on('p03', 7)], ['A', on('p03', 8)], ['MOUSTACHE.', on('p03', 9)]], y: 463, z: 106, col: SUN }]);
  function shotDrawing(G, t) {
    const u = mj((t - T.page) / (on('p03', 6) + 0.22 - T.page)), u2 = mj((t - on('p03', 7)) / (T.bus - on('p03', 7))), k = lerp(5.0, 2.60, u) + 0.16 * u2, py = lerp(196, -112, u) - 4 * u2, px = lerp(6, 0, u), cam = P.eye({ pitch: 0.34, f: 900 });
    backdrop(G, cam, { sx: 540, a0: 0.02, clouds: [[150, 560, 0.8, 8], [905, 178, 0.6, 9]] }); F.bunting(G, cam, [-3.2, 3.6, 2.6], [3.4, 3.9, 3.0], 0.35, 11, 2);
    G.save().reset().move(540 + 5 * Math.sin(t * 2.3), 960 + 6 * Math.sin(t * 1.7)).rot(-0.02 + 0.012 * Math.sin(t * 1.9)).scl(k).move(-px, -py); W.drawing(G, { shadow: true }); G.restore();
    SAY_MAN(G.g, t);
  }

  // ------------------------------------------------------------------ 19.9 to 25.6: the bus stop, square-on
  function street(G, x, t) {                              // x: how far the camera has slid to the right, px
    const g = G.g; F.sky(G, 620, 1250, { a0: 0.18 }); F.cloud(G, 250 - x * 0.1, 520, 0.7, 10); F.cloud(G, 900 - x * 0.1, 760, 0.6, 11);
    for (const [hx, w, h, c, d] of [[-60, 330, 520, '#ff8fb4', '#e2557f'], [270, 300, 660, '#ffe08a', '#e0b02a'], [570, 340, 480, '#7fe6d8', '#3fb5a6'], [910, 320, 610, '#ffb072', '#e07a2a'], [1230, 360, 520, '#b58bea', '#7d52c4'], [1590, 330, 640, '#ff8fb4', '#e2557f']]) { const X = hx - x * 0.35; G.save().reset(); G.fill([[X, 1500], [X, 1500 - h], [X + w, 1500 - h], [X + w, 1500]], c).fill([[X - 14, 1500 - h], [X + w / 2, 1500 - h - 110], [X + w + 14, 1500 - h]], d); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) G.fill(rr(X + 46 + i * (w - 160), 1540 - h + j * 150, 68, 92, 8), '#fffaf0').fill(rr(X + 54 + i * (w - 160), 1548 - h + j * 150, 52, 76, 5), '#5fb8dd'); G.restore(); }
    g.fillStyle = '#efe0c0'; g.fillRect(-300, 1490, 1700, 190); g.fillStyle = '#d6bf94'; g.fillRect(-300, 1668, 1700, 22); g.fillStyle = '#8a86a0'; g.fillRect(-300, 1690, 1700, 420);
    G.save().reset(); const l = []; for (let i = 0; i < 9; i++) l.push([((i * 190 - x) % 1500 + 1500) % 1500 - 140, 1800, 110, 0, 15]); G.cuts(null, l, '#fffaf0'); for (let i = 0; i < 12; i++) { const X = ((i * 150 - x) % 1650 + 1650) % 1650 - 140; G.fill([[X, 1490], [X + 5, 1490], [X - 18, 1668], [X - 24, 1668]], '#d6bf94'); } G.restore();
  }
  function shotBus(G, t) {
    const g = G.g, k = 0.565, base = 1650, put3 = (x, y, s, fn) => { G.save().reset().move(x, y).scl(s); fn(); G.restore(); };
    if (t < T.only) {
      // up him: shoes, socks, trousers, trousers, trousers, flowers; his moustache is there on the word ONE
      const pan = T.one + 0.12 - T.bus, v = t - T.bus, tl = mj(v / pan), zoom = lerp(2.0, 1, mj((v - 0.02) / pan)), cy = lerp(1500, 960, tl), n0 = T.only - 0.70;
      g.save(); g.translate(540, 960); g.scale(zoom, zoom); g.translate(-lerp(400, 612, tl), -cy);
      street(G, 0, t);
      put3(392, 1560, k, () => { W.busStop(G); W.bench(G); }); put3(968, 1560, k * 0.84, () => W.pole(G));
      // two officers slide in with your drawing: a look at it, a look at him, a look at each other's nod
      const inn = mj((t - T.one - 0.02) / 0.40), X = lerp(640, 0, inn), up = mj((t - n0 + 0.44) / 0.32), dip = (d) => Math.max(0, Math.sin((t - n0 - d) * 13)) ** 0.8 * (t > n0 + d && t < n0 + d + 0.72 ? 1 : 0), smug = 7 * sstep(n0 - 0.05, n0 + 0.15, t), him = sstep(T.one + 0.14, T.one + 0.34, t), toe = 10 * up;
      put3(300, base, k, () => W.tall(G, { brows: 0.5 + 0.6 * him, look: [8 * him, lerp(9 * him, 4, up)], tilt: 0.06 * him - 0.05 * up, close: blink(t, [T.one + 0.62]) }));
      put3(966 + X, base + 4, k, () => W.officer(G, 2, { look: [-10, lerp(3, -9, up)], dip: dip(0.10), tilt: -0.03 - 0.05 * up, up: smug, hands: [[-292, -980], [236, -920]], elbows: [[-322, -1180], [300, -1150]] }));
      // he holds it up beside the man's face, as high as he can reach: near enough. Then both of them nod
      const HP = mix2([-268, -1286], [-322, -1640], up);
      put3(792 + X, base + 14 - toe, k, () => W.officer(G, 1, { look: [-10, lerp(2, -10, up)], dip: dip(0), tilt: -0.03 - 0.07 * up, up: smug, hands: [HP, [118, -952]], elbows: [mix2([-300, -1130], [-352, -1392], up), [286, -1130]], front: () => { G.save().move(HP[0] - 184, HP[1] - 54).rot(-0.03 + 0.05 * Math.sin(inn * Math.PI) - 0.04 * Math.sin(up * Math.PI)).scl(0.94); W.drawing(G, { shadow: true }); G.restore(); }, flip: true }));
      g.restore();
    } else {
      // too small a car for him. On the word BUS his bus pulls out behind him; the hatch flips open, his head's out, and the car's already leaving with him. One beat
      const v = t - T.only, w = t - T.pop, go = T.pop + 0.27, drive = Math.pow(clamp((t - go) / 0.80), 1.9) * 1190, lurch = clamp((t - go) / 0.22) * (1 - clamp((t - go - 0.30) / 0.4)), bx = lerp(-130, 2700, Math.pow(clamp((t - T.off - 0.02) / 1.50), 1.7)), lid = w < -0.02 ? 0 : 1 + 0.30 * Math.exp(-w * 9) * Math.sin(w * 24) - Math.exp(-(w + 0.02) * 26);
      const pop = w < 0 ? 0 : 1 + 0.15 * Math.exp(-w * 8) * Math.sin(w * 25) - Math.exp(-w * 17), sag = 0.35 + 0.65 * mj(v / 0.18) + (w > 0 ? 0.34 * Math.exp(-w * 6) * Math.sin(w * 22) : 0.04 * Math.sin(t * 9));
      street(G, 160, t);
      put3(770, 1560, 0.565, () => { W.busStop(G); W.bench(G); }); put3(968, 1560, 0.475, () => W.pole(G)); put3(752, 1302, 0.62, () => { G.rot(1.32); W.flowers(G); });
      put3(930 + bx, 1722, 0.290, () => W.bus(G));
      const gz = sstep(T.pop + 0.14, T.pop + 0.28, t);
      put3(262 - drive, 1752, 0.60, () => { G.rot(0.014 * lurch); W.policeCar(G, { sag, man: (part) => W.tallInCar(G, part, { up: pop, lid, ding: w > 0 ? clamp(w / 0.24) : 0, look: [lerp(-2, 10, gz), lerp(3, 1, gz)], tilt: lerp(0.03, 0.12, gz) + 0.16 * lurch + 0.012 * Math.sin(t * 3), close: blink(t, [T.pop + 0.40]) }) }); });
    }
  }

  // ------------------------------------------------------------------ the same man from your height, then from everybody else's
  function shotCrane(G, t) {
    const g = G.g, up = mj((t - T.right - 0.10) / 1.45), cam = P.eye({ y: lerp(1.0, 1.70, up), pitch: lerp(0.115, -0.175, up), f: lerp(1000, 1080, up), z: lerp(1.17, -0.15, up) + 0.07 * mj((t - T.right - 1.0) / (T.back - T.right - 1.0)) });
    backdrop(G, cam, { sx: 540, a0: 0.09, clouds: [[180, cam.horizon - 560, 0.7, 12], [900, cam.horizon - 690, 0.6, 13]], far: () => {
      G.save().stand(cam, -7.4, 0, 25, 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, 7.6, 0, 20, 0.01); F.helter(G); G.restore(); G.save().stand(cam, 2.6, 0, 11, 0.01); F.tent(G, F.TEAL, 420, 260); G.restore(); G.save().stand(cam, -2.9, 0, 10, 0.01); F.tent(G, F.RED, 420, 260); G.restore();
      F.bunting(G, cam, [-4, 4.2, 7], [4.4, 4.0, 7], 0.6, 15, 3);
    } });
    const put3 = (x, z, fn) => { G.save().stand(cam, x, 0, z, 0.001); fn(); G.restore(); }, sw = (i) => 0.015 * Math.sin(t * 1.4 + i * 2);
    put3(-1.25 + sw(1), 3.4, () => W.folk(G, 4)); put3(1.35 + sw(2), 3.3, () => W.folk(G, 0)); put3(1.95, 3.6, () => W.folk(G, 2)); put3(-1.36 + sw(3), 2.6, () => W.big(G, {})); put3(1.42, 2.5, () => W.folk(G, 1)); put3(-1.62, 2.1, () => W.folk(G, 3));
    // the two either side of him are a step further back than he is, and still they tower over him
    put3(-0.64, 1.74, () => { G.scl(1.09); W.folk(G, 5); }); put3(0.68, 1.80, () => { G.scl(1.10); W.folk(G, 0, {}); });
    // he has a lick, looks round, and is rather pleased with himself
    const l0 = T.crane + 0.25, lk = mj((t - l0) / 0.32) * (1 - mj((t - l0 - 0.78) / 0.34)), g1 = T.he + 0.34, giveUp = sstep(g1 + 1.42, g1 + 1.54, t), gl = lerp(lerp(lerp(-5, -11, sstep(g1, g1 + 0.12, t)), 11, sstep(g1 + 0.40, g1 + 0.54, t)), -1, giveUp), toes = 0.10 * mj((t - g1 - 0.80) / 0.20) * (1 - mj((t - g1 - 1.38) / 0.13)), upw = sstep(g1, g1 + 0.12, t) * (1 - giveUp);
    G.save().stand(cam, 0.068, toes, 1.62, 0.001); W.thiefFront(G, { right: 'cone', fore: true, coneY: -128 * lk, tilt: -0.02 + 0.03 * Math.sin(t * 2) * (1 - upw) - 0.10 * lk + 0.06 * upw * Math.sign(gl), head: { look: [lerp(gl, -9, lk), lerp(lerp(lerp(6, -2, up), -9, upw), 10, lk)], brows: 0.45 + 0.6 * upw + 0.3 * lk - 0.25 * giveUp, close: blink(t, [l0 + 1.3, g1 + 0.34, g1 + 1.60]), mouth: { w: 20, h: 0, up: lerp(lerp(9, 2, upw), -3, giveUp) } }, lick: 0.15 + 0.35 * mj((t - l0 - 0.35) / 0.4) }); G.restore();
    // for anyone with the sound off: the SHORT card, back, and ticked on the word RIGHT. The people beside him say the rest
    const c0 = on('n08', 3), c = mj((t - c0 + 0.03) / 0.20) * (1 - mj((t - T.he + 0.16) / 0.22));
    if (c > 0.01) { card(G, 1, t, { x: 236, y: 486, k: 0.80 * c }); if (t > T.right) { const w = t - T.right; G.save().reset().move(386, 352).scl(1.12 * c * (1 + 0.22 * Math.exp(-w * 9) * Math.cos(w * 22))).fill(ell(0, 0, 58, 58), NAVY).fill(ell(0, 0, 50, 50), '#2fa24f').line([[-26, 2], [-8, 22], [28, -22]], 17, '#ffffff', { t0: 0, t1: 0 }).restore(); } }
  }

  // ------------------------------------------------------------------ frame 0's view again, the van shut, your drawing taped to it
  function shotEnd(G, t) {
    const g = G.g, off0 = T.gone, tilt = mj((t - off0) / 0.9), re = mj((t - T.open + 0.06) / 0.62);
    const lookUp = mj((t - T.free - 0.06) / 0.34) * (1 - mj((t - T.free - 0.84) / 0.36)), cam = P.eye({ pitch: lerp(lerp(0.24, 0.165, tilt) + 0.215 * lookUp, 0.262, re), f: lerp(1000, 1450, re), x: lerp(0.058, 0, re), z: lerp(0, -0.45, re) });
    backdrop(G, cam, { sx: 610, clouds: [[96, 640 + 60 * re, 0.6, 1]], far: () => { G.save().stand(cam, lerp(-9.6, -8.3, re), 0, lerp(26, 30, re), 0.01); F.wheel(G, { a: t * 0.12 }); G.restore(); G.save().stand(cam, -4.3, 0, 17, 0.01); F.tent(G, F.TEAL, 420, 260); G.restore(); } });
    // shut, with your drawing taped to it; and at the very end, open again, as if nothing had happened
    const roll = clamp((t - T.open) / 0.30), up1 = roll * roll * (3 - 2 * roll);
    F.van(G, cam, { t, bob: t * 6, shut: 1 - up1, ribbon: true, poster: () => { G.save().rot(0.04); W.drawing(G, { shadow: true }); G.restore(); }, on: up1 > 0 ? () => counter(G, cam, { cone: true, tin: true }) : null });
    const put3 = (x, y, z, fn) => { G.save().stand(cam, x, y, z, 0.001); fn(); G.restore(); };

    // he strolls out from behind her, whistling, and stops to admire his portrait. You point; he sees you do it; he's back behind her. One look out, to see if you're still at it. You are
    const saw = T.saw, flee = T.flee, near = T.gone + 0.42, peek = T.stick - flee > 1.10;
    if (t < near) {
      const path = [[T.back - 0.25, 0.66], [T.back + 1.20, -0.075], [flee, -0.075], [flee + 0.38, 0.325], ...(peek ? [[flee + 0.54, 0.325], [flee + 0.70, 0.115], [flee + 0.98, 0.115], [flee + 1.12, 0.325]] : []), [near + 0.01, 0.34]];
      const X = key(t, path), v = (key(t + 0.04, path) - key(t - 0.04, path)) / 0.08, w = clamp(Math.abs(v) / 0.35), S = 210, gt = steps(phase(Math.abs(0.66 - X) * 1000, S), w, S, 70), shy = peek && t > flee + 0.60 && t < flee + 1.04, duck = 0.66 * sstep(flee + 0.10, flee + 0.36, t) * (1 - 0.72 * sstep(flee + 0.54, flee + 0.68, t) * (1 - sstep(flee + 1.00, flee + 1.12, t))) * (1 - sstep(T.gone + 0.10, T.gone + 0.42, t));
      G.save().stand(cam, X, -duck, 0.95, 0.001);
      if ((t > saw && t < flee) || shy) { const e = t - saw; G.move(0, shy ? 0 : -20 * nod(t, saw, 0.18)); W.thiefFront(G, { right: 'cone', tilt: shy ? -0.16 : 0.05, lick: 0.45, head: { look: shy ? [-2, 9] : [7, 8], brows: 1.1, wide: true, mouth: { w: 15, h: shy ? 0 : 10 * clamp(e / 0.1), round: 1, up: 2 } } }); }
      else { if (v > 0) G.scl(-1, 1); W.thiefWalk(G, { cone: true, coneAt: [-206, -1090], lick: 0.45, lean: v > 0 ? 0.10 : 0.03, ...gt, tilt: 0.13 * (1 - w), head: { lookX: v > 0 ? 6 : -3, brows: lerp(0.4, 1, 1 - w) } }); }
      G.restore();
    }

    // he comes round to the front as she goes: small steps, bigger and bigger, until he's all there is
    const LEAVE = T.leave, come = mj((t - near) / 0.95), wq = clamp((t - near) / 0.95), walk = 0.016 * Math.abs(Math.sin(wq * Math.PI * 4)) * (1 - wq * 0.4), rock = 0.045 * Math.sin(wq * Math.PI * 4) * (wq < 1 ? 1 : 0), hx3 = lerp(0.34, 0.115, come), hz3 = lerp(0.95, 0.48, come), here = t >= near && t < LEAVE, inFront = come > 0.35;
    // the cone: down by his side without a thought, to exactly the dog's height; when he remembers it, there's nothing in it
    const sh = t > T.shush && t < T.oh - 0.02, look = mj((t - T.still - 0.25) / 0.35), low = mj((t - T.still - 0.12) / 0.74), oh = mj((t - T.oh) / 0.18), huff = mj((t - T.oh - 0.30) / 0.12), eaten = t > T.oh - 0.12;
    const him = (only) => put3(hx3, walk, hz3, () => W.thiefFront(G, { only, fore: true, left: sh ? 'shush' : 'tin', lift: mj((t - T.shush) / 0.16) * (1 - mj((t - T.oh + 0.17) / 0.14)), right: 'cone', coneY: 150 * low - 128 * oh, coneX: 74 * oh, lick: lerp(0.45, 1.8, mj((t - T.shush - 0.26) / 0.70)), bare: eaten, tilt: lerp(lerp(0.05, -0.05, look), -0.10, oh) + rock,
      head: { look: [lerp(lerp(lerp(5, -3, look), -6, oh), -13, huff), lerp(lerp(lerp(0, 9, look), 11, oh), 10, huff)], brows: lerp(lerp(lerp(0.3, 0.75, look), 1.2, oh), 0, huff), frown: huff, wide: oh > 0.5 && huff < 0.5, wink: t > T.shush + 0.28 && t < T.shush + 0.74 ? 1 : 0, close: blink(t, [T.gone + 1.25, T.still + 0.62]), mouth: oh > 0.3 ? { w: 15, h: lerp(20, 0, huff) * oh, round: 1, up: lerp(0, -8, huff) } : { w: 22, h: 0, up: sh ? 5 : 10 } } }));
    if (here && !inFront) him();

    // her, down at your height, delighted with you; then up, and off to the right
    const DOG = [-0.262, 0.80], tap = nod(t, T.dog - 0.02, 0.22), rise = Math.max(mj((t - off0) / 0.55), 1 - mj((t - T.back + 0.10) / 0.62)), away = mj((t - off0 - 0.22) / 0.72), down = mj((t - T.but - 0.05) / 0.22) * (1 - mj((t - T.gone + 0.10) / 0.25)), left = mj((t - T.dog + 0.40) / 0.30) * (1 - mj((t - T.gone + 0.10) / 0.3));
    if (away < 1) put3(lerp(0.215, 1.20, away), lerp(-0.511, 0.03 * Math.abs(Math.sin(away * Math.PI * 2.5)) * (away > 0 ? 1 : 0), rise), lerp(0.62, 0.74, rise), () => { G.rot(0.03 * Math.sin(away * Math.PI) - 0.015 * left); W.copStand(G, { look: [lerp(lerp(-1, -9, down), -14, left), lerp(lerp(3, 12, down), 7, left)], smile: 0.85, brows: 0.7, close: blink(t, [T.back + 0.9, T.stick + 0.30]), m: { up: 15 }, tilt: -0.05 * down - 0.05 * left + 0.02 * Math.sin(t * 1.7) }); });
    if (here && inFront) { him('body'); him('sleeve'); }

    // and the other man, free: a very long pair of trousers, a bunch of flowers, and an apology
    if (t > T.free && t < T.free + 1.5) { const u = clamp((t - T.free) / 1.45), X = lerp(1.05, -1.25, u), S = 440, L = 1372, ph = 0.55 + phase((1.05 - X) * 1000, S), q = gait(ph, S, 120), lowB = Math.sqrt(L * L - S * S) + 64 - 1440; put3(X, 0, 1.02, () => W.tallWalk(G, { fa: q.fa, fb: q.fb, bob: lerp(lowB, -4, Math.abs(Math.sin(ph * TAU))), sticker: 'SORRY!' })); }

    // the dog, who saw everything too: along it comes for a sticker of its own; it knows what to do with a cone; and it goes off after the flowers
    const lap = sstep(T.shush + 0.12, T.shush + 0.32, t) * (1 - sstep(T.oh - 0.10, T.oh + 0.02, t)), beat = Math.sin((t - T.shush) * 30), after = mj((t - LEAVE - 0.20) / 0.2), up2 = mj((t - T.free - 0.18) / 0.3), inn = mj((t - T.stick - 0.36) / 0.40), out = mj((t - T.free - 0.74) / 0.38), hop = 0.014 * (Math.abs(Math.sin(inn * Math.PI * 2)) + Math.abs(Math.sin(out * Math.PI * 2)));
    if (inn > 0 && out < 1) put3(lerp(lerp(-0.92, DOG[0] + 0.052 * lap, inn), -1.05, out), hop + 0.013 * lap * beat, lerp(DOG[1], 0.77, lap), () => W.dog(G, { look: [lerp(11, lerp(8, -4, out), after), lerp(lerp(t < T.gone ? 3 : -5, 0, lap), lerp(-2, -11, up2), after)], sticker: t > T.dog ? 1 : 0, tilt: lerp(0.02, 0.10, lap) + 0.045 * lap * beat - 0.06 * tap + 0.05 * (1 - inn) - 0.05 * out, brows: 0.6 * lap + 0.7 * tap, lap: lap * (0.62 + 0.38 * beat), cream: t > T.shush + 0.55 ? 1 : 0 }));
    if (here && inFront) him('cone');
    // off he goes, with nothing left to lick
    if (t >= LEAVE && t < LEAVE + 1) { const X = lerp(0.115, 1.35, Math.pow(clamp((t - LEAVE) / 0.86), 1.2)), S = 230; G.save().stand(cam, X, 0, lerp(0.50, 0.62, clamp((t - LEAVE) / 0.5)), 0.001).scl(-1, 1); W.thiefWalk(G, { cone: true, coneAt: [-206, -1050], bare: true, lean: 0.12, ...gait(0.2 + phase((X - 0.115) * 1000, S), S, 80), tilt: 0.04, head: { lookX: -4, brows: -0.5 } }); G.restore(); }

    // your hand, pointing at him; hers, putting a sticker on it, and then, once yours is out of the way, one on the dog
    const pt = mj((t - on('n10', 0) - 0.02) / 0.34), press = nod(t, T.stick - 0.02, 0.22), drop = mj((t - T.stick - 0.46) / 0.36);
    if (pt > 0 && t < T.gone + 0.4) {
      const jab = t > T.stick - 0.3 ? 0 : 9 * Math.sin(t * 9) * sstep(0.8, 1, pt), a = lerp(1.25, 0.96, pt), px = lerp(470, 330, pt) - jab * 0.8, py = lerp(2150, 1236, pt) - jab * 0.6 + 16 * press + 980 * drop, stuck = t > T.stick;
      if (drop < 1) { G.save().reset().move(px, py).rot(a).scl(1.36); if (t < T.but && pt > 0.9) G.cuts(null, [[-56, -4, 52, 0, 13], [-46, -40, 46, 0.55, 12], [-46, 34, 46, -0.55, 12]], '#ffffff'); W.pointHand(G, { turn: a, sticker: stuck ? 1 : 0 }); G.restore(); }
      const Y1 = [px + (188 * Math.cos(a) + 8 * Math.sin(a)) * 1.36, 1236 + 16 * press + (188 * Math.sin(a) - 8 * Math.cos(a)) * 1.36], dq = cam.to(DOG[0], 1.042, DOG[1]), D1 = [dq[0] + 6, dq[1] + 10 * tap], O1 = [1240, 1860], O2 = [820, 2140], R1 = [1010, 1440], h = [T.stick - 0.42, T.stick - 0.06, T.stick + 0.08, T.dog - 0.04, T.dog + 0.12, T.dog + 0.42], away = T.stick + 0.30, back = T.dog - 0.38;
      if (t > h[0] && t < h[5]) {
        const m = t < h[1] ? mix2(O1, Y1, mj((t - h[0]) / (h[1] - h[0]))) : t < h[2] ? Y1 : t < away ? mix2(Y1, R1, mj((t - h[2]) / (away - h[2]))) : t < h[3] ? ((u) => [0, 1].map((i) => (1 - u) * (1 - u) * R1[i] + 2 * u * (1 - u) * [470, 1560][i] + u * u * D1[i]))(mj((t - back) / (h[3] - back))) : t < h[4] ? D1 : mix2(D1, O2, mj((t - h[4]) / (h[5] - h[4])));
        const x = m[0] + 12, y = m[1] + 6, over = mj((t - back - 0.13) / (h[3] - back - 0.13)), r = lerp(0.42, -0.66, over), k = lerp(1.55, 1.42, over), wx = x + Math.cos(r) * 205 * k, wy = y + Math.sin(r) * 205 * k, carry = !stuck || (t > back - 0.02 && t <= T.dog);
        if (carry) { G.save().reset(); W.sticker(G, x - 10, y - 4, stuck ? 62 : 70 * 1.36, 1, { rot: -0.1 }); G.restore(); }
        G.save().reset(); W.sleeve(G, [wx + lerp(420, 520, over), wy + lerp(60, 640, over)], [wx + lerp(220, 190, over), wy + lerp(130, 330, over)], [wx, wy], 210, { c: W.PW.nv, d: W.PW.nd, l: W.PW.nl }, { cuff: 0.12, cuffC: W.PW.nd, seed: 301, melt: 0, fold: false, wid: [250, 226, 176] }); G.move(x, y).rot(r).scl(k, stuck && t > away ? -k : k); W.pinch(G, W.PW.sk); G.restore();
      }
    }

    // your coin, held up again. The van's open. And over your head, from the corner, the same green arm: this is frame 0
    const c = mj((t - LEAVE - 0.10) / 0.50); if (c > 0) { const sink = mj((t - T.open - 0.68) / 0.56); yourCoin(G, t, { y: lerp(lerp(2300, 1272, c), HAND[1], sink), x: lerp(560, HAND[0], sink), k: lerp(1.62, 2.05, sink), paw: false, sticker: 1 }); }
    const again = clamp((t - T.open - 0.40) / Math.max(0.2, T.end - 0.02 - T.open - 0.40)); if (again > 0) { const still = vanCam({}), h0 = still.to(TIN[0], TIN[1] + 0.268, TIN[2]), e = 1 - (1 - again) * (1 - again); overArm(G, [lerp(1720, 1330, e), lerp(120, 330, e)], [lerp(1240, h0[0] + 300, e), lerp(420, h0[1] - 96, e)], -70, 'reach', { spread: 1 + 0.10 * Math.sin(t * 26) * (1 - again), curl: 0.34, rot: -0.05, k: 1.52 }); }
    // and the title's back where it was, one word longer
    const st = (d) => clamp((t - T.open - d) / 0.13); if (st(0.34) > 0) { const l = (s, x, y, z, c, v, o) => big(g, s, x, y + 26 * (1 - mj(v)), z, c, { ...o, a: sstep(0, 1, v) }); l('YOU’RE STILL THE', 80, 352, 92, '#ffffff', st(0.34), { sw: 0.16 }); if (st(0.46) > 0) l('ONLY WITNESS', 74, 488, 150, SUN, st(0.46), { sw: 0.14, sy: 8 }); }
  }

  // ------------------------------------------------------------------ the film: one canvas, one shot at a time
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); S.G = P.Pen(S.g); },
    run(t, b, S) {
      const g = S.g, G = S.G; W.now = t; K.clear(g); g.save(); G.reset();
      F.look(t < T.eye ? BEFORE : 'candy');
      if (t < T.turn) shotVan(G, t);
      else if (t < T.pass) shotFace(G, t);
      else if (t < T.queue) shotPass(G, t);
      else if (t < T.shut - 0.20) shotQueue(G, t);
      else if (t < T.eye) shotCop(G, t);
      else if (t < T.rise) shotFive(G, t);
      else if (t < T.page) shotGiants(G, t);
      else if (t < T.bus) shotDrawing(G, t);
      else if (t < T.crane) shotBus(G, t);
      else if (t < T.back) shotCrane(G, t);
      else shotEnd(G, t);
      g.restore();
    },
  });
  UI.endcard();
  C.start();
})();
