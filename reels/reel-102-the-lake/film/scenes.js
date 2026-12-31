// The whole film as one function of time: FILMPAINT.paint(g, t). Two states come out of every second: the real jetty (the boy, the ball that never moves) and the
// lake's (the boy, the dog, the dog's ball). lake.js shows the second one upright on top, through its water, and the first one flipped under it.
// Times are in seconds. Every beat hangs off a mark in timeline.json (bpm 60), so moving a mark moves the picture and the sound together.
// Two versions come out of this file (tools/build.py writes the timeline of one or the other). A: it asks you to turn your phone, and loops. B: it turns itself: the
// whole picture rolls over at 'roll', and from 'lit' on it's painted the other way up.
(() => {
  const { lerp, clamp } = CUT, FILM = (window.FILMPAINT = {}), T = window.TL.marks, ROLLS = T.roll != null, TURNED = ROLLS ? T.lit : 1e9;   // TURNED: from here on the picture itself is the other way up
  const seg = (t, a, b) => clamp((t - a) / (b - a)), mj = (x) => x * x * x * (10 - 15 * x + 6 * x * x), move = (t, a, b) => mj(seg(t, a, b));   // minimum jerk: hands and heads
  /** a value through [time, value] pairs, each stretch a minimum-jerk move; o: added to every time */
  const keys = (t, K, o = 0) => { t -= o; if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], move(t, K[i - 1][0], K[i][0])); return K[K.length - 1][1]; };
  /** a smooth run through [u, x, y] points: no stopping at any of them */
  const curve = (P, u) => { let i = 1; while (i < P.length - 1 && u > P[i][0]) i++; const a = P[i - 1], b = P[i], h = b[0] - a[0], v = clamp((u - a[0]) / h), S = (j, k) => { const p = P[Math.max(0, j - 1)], n = P[Math.min(P.length - 1, j + 1)]; return j === 0 || j === P.length - 1 ? 0 : (n[k] - p[k]) / (n[0] - p[0]); }; return [1, 2].map((k) => { const v2 = v * v, v3 = v2 * v; return (2 * v3 - 3 * v2 + 1) * a[k] + (v3 - 2 * v2 + v) * h * S(i - 1, k) + (3 * v2 - 2 * v3) * b[k] + (v3 - v2) * h * S(i, k); }); };
  const bump = (t, a, up, down) => (t < a ? 0 : t < a + up ? mj((t - a) / up) : 1 - mj(clamp((t - a - up) / down)));
  const wag = (t, a, b, hz, amp) => { const e = Math.min(move(t, a, a + 0.25), 1 - move(t, b - 0.25, b)); return e <= 0 ? 0 : e * amp * (0.5 - 0.5 * Math.cos((t - a) * hz * Math.PI * 2)); };
  const blink = (t, at) => { let c = 1; for (const a of at) c = Math.min(c, 1 - bump(t, a, 0.07, 0.10)); return c; };
  const D = LAKE.DECK, BX = 786, REST = 484, SLEEVE = 543, HX = 284;                          // the boy; the ball's place; where it meets his sleeve; the dog
  const W = T.w3, P = T.paw, O = T.open, G = T.reach, TO = T.touch, E = T.ear, R = T.rain, U = T.up, K = T.coat, X = T.close, SWAP = K + 0.05;             // P: the paw's on his arm; SWAP: his head comes down, his arm starts out

  /** the slow push in: 7 % by the time he touches the water, from nothing on frame 0, about the middle of the waterline. (At 8 his hair touches the words) */
  const near = (t) => (t <= 0 ? 0 : 0.5 - 0.5 * Math.cos(Math.PI * clamp(t / TO)));
  FILM.zoom = (t) => 1 + 0.07 * near(t);
  // ------------------------------------------------------------------ the ball the dog has: out to his sleeve and back to its place
  FILM.ball = (t) => { const x = t < 2.62 ? REST : t < 2.98 ? lerp(REST, SLEEVE, 1 - Math.pow(1 - seg(t, 2.62, 2.98), 1.7)) : lerp(SLEEVE, REST, move(t, 3.0, 3.66)); return { x, y: 813, a: 0.5 + (x - REST) / 29 }; };

  // ------------------------------------------------------------------ the dog
  const GONE = ROLLS ? T.roll : TO + 3.6;                                                       // the last strip with him in it has left the picture
  FILM.dog = (t) => {
    if (t >= GONE && t < E) return null;
    const act2 = t >= E, te = t - E < 1.55 ? E + (t - E) * 1.194 : t + 0.30, rise = act2 ? keys(te, [[0, 0], [0.38, 0.45], [0.92, 0.45], [1.2, 0.68], [1.42, 0.68], [1.85, 1]], E) : 1;   // te: he comes back a fifth quicker than the times below
    const o = { x: HX, rise, breath: Math.sin(t * 2.0) * 1.6 };
    if (!act2) {
      o.dx = keys(t, [[2.1, 0], [2.55, 92], [2.64, 104], [2.86, 96], [3.34, 8], [W, 0], [P, 14], [O + 0.05, 14], [O + 0.34, 4]]); o.dy = keys(t, [[2.1, 0], [2.55, 10], [2.86, 6], [3.34, -8], [W, -4], [P + 0.03, -16], [O + 0.05, -16], [O + 0.34, -48], [TO - 0.4, -40]]);
      o.roll = keys(t, [[0.30, 5], [0.62, 12.5], [1.02, 12.5], [1.32, 5], [2.1, 5], [2.55, 20], [2.86, 18], [3.34, 9], [W, 6], [P + 0.24, 16], [O + 0.04, 16], [O + 0.34, 3], [TO - 0.3, -3]]); o.brow = keys(t, [[0, 0.7], [W, 0.7], [P, 1]]); o.ear = keys(t, [[O + 0.05, 0], [O + 0.32, 1]]);
      o.flick = -16 * bump(t, 0.16, 0.07, 0.20) - 10 * bump(t, W - 0.05, 0.07, 0.18); o.flick2 = 10 * bump(t, 1.5, 0.08, 0.2);
      o.tail = wag(t, 0.22, 1.86, 2.6, 22) + wag(t, 2.95, 3.6, 2.6, 16) + wag(t, O + 0.1, TO + 5, 3.4, 26);
      o.eyes = { open: blink(t, [1.25, W - 0.16]), gx: keys(t, [[0, 0.44], [0.30, 0.44], [0.40, 0.03], [1.04, 0.03], [1.16, 0.44], [2.1, 0.44], [2.5, 0.12], [2.75, 0.44], [O + 0.05, 0.44], [O + 0.34, 0.34], [TO - 0.2, 0.22]]), gy: keys(t, [[0, -0.02], [0.30, -0.02], [0.40, 0.06], [1.04, 0.06], [1.16, -0.02], [2.1, 0], [2.5, 0.34], [2.86, 0.12], [3.34, 0.02], [O + 0.05, 0], [O + 0.34, 0.26], [TO - 0.2, 0.44]]) };
      { const k = Math.min(move(t, W - 0.04, P), 1 - move(t, G - 0.05, G + 0.45)); o.x += 46 * k; }                                             // he leans in to reach
      if (t > W + 0.01 && t < G + 0.36) { const a = [o.x + 96, D - 5], b = [604, 784], u = t < G - 0.06 ? move(t, W + 0.01, P + 0.02) : 1 - move(t, G - 0.05, G + 0.34); o.arm = { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u) - 62 * Math.sin(Math.PI * u) }; }
    } else {
      const u = move(t, K + 0.78, K + 1.36); o.x += 70 * u;                                                                                     // he shuffles in under the coat
      o.dy = -9 * bump(t, K + 0.76, 0.15, 0.17) - 8 * bump(t, K + 1.08, 0.14, 0.18) + keys(te, [[1.4, 0], [1.85, -26], [2.4, -30], [3.0, -26]], E) + keys(t, [[0.2, 0], [1.2, 24]], K);
      o.roll = keys(te, [[0.95, 13], [1.25, 4], [1.85, 4], [2.35, 17], [3.1, 15], [3.6, 4]], E) + keys(t, [[1.5, 0], [2.0, 9], [2.8, 6]], K); o.brow = keys(te, [[1, 0.5], [2.2, 1], [7, 0.8]], E); o.ear = keys(te, [[0, 1], [1.85, 0.8], [3.0, 0.4], [7, 0.1]], E);
      o.flick = -14 * bump(te, E + 0.45, 0.07, 0.2) + 12 * bump(te, E + 0.68, 0.07, 0.16) - 12 * bump(t, R + 0.12, 0.06, 0.2) - 12 * bump(t, K + 1.9, 0.07, 0.2);
      o.tail = wag(t, E + 1.42, R, 2.4, 20) + wag(t, R, K, 3.2, 26) + 84 * move(t, K + 0.76, K + 1.22); o.noTail = t > K + 1.28;                    // under the coat it lies along his back
      o.eyes = { open: blink(t, [E + 1.09, R + 0.2, U + 0.2, K + 2.3]), gx: 0.44, gy: t > K ? -0.06 : -0.02 };
    }
    return o;
  };

  const DRIP = T.stay - 2.3;                                                                // his finger drips every 1.15 s: once as the word comes on
  // ------------------------------------------------------------------ the boy
  FILM.boy = (t) => {
    const o = { x: BX, breath: t > T.stay - 0.5 && t < E + 1.26 ? 0 : Math.sin(t * 1.55 + 1) * 1.4, roll: 5, mouth: 0.4 };
    const out = E + 1.26, wet = keys(t, [[P + 0.1, 0], [O + 0.6, 0.9], [out, 0.9], [out + 1.1, 0.5]]), held = Math.min(move(t, TO, TO + 0.4), 1 - move(t, out, out + 0.4));
    o.brow = keys(t, [[0, 0.8], [P, 0.8], [O + 0.4, 1], [out, 1], [out + 0.7, 0.45], [R, 0.5], [R + 0.4, 1]]); o.part = 0.75 * held; o.mouth = keys(t, [[0, 0.4], [out, 0.4], [out + 0.6, -0.25], [R, -0.2], [R + 0.6, 0.4]]);
    // his eyes never leave the dog in the water: when the dog moves, they follow him there
    const d = FILM.dog(t) || { dx: 0, dy: 0 }, fx = (d.dx || 0) * 0.0011, fy = -(d.dy || 0) * 0.0016;
    o.eyes = { open: blink(t, [1.75, P - 0.1, E - 0.7, R + 1.2]), down: lerp(0.92, 0.70, held), gx: -0.24 + fx, gy: 0.16 + fy, wet };
    o.dx = 2.5 * bump(t, 2.98, 0.06, 0.25); o.dy = keys(t, [[0, 0], [G, 0], [TO, 4], [TO + 2.6, 4], [TO + 3.6, 0], [out, 0], [out + 0.7, 4]]);
    const sink = 21 * near(t); o.dy += sink;                                                  // his head sinks a little as we come in: it keeps clear of the words
    o.open = keys(t, [[O, 0], [O + 0.34, 1], [G - 0.08, 1], [G, 0.35]]); if (t > TO + 3) o.open = 0;
    // the hand: open, out past the dog, down; it stays; it comes back up and hangs there, dripping; it goes home as the lake settles
    const H0 = T.settle - 0.25, H1 = T.settle + 0.65;
    if (t > G && t < H1) {
      const u = move(t, G, TO), v = move(t, TO + 2.5, TO + 3.6), h = move(t, H0, H1);
      let wx = lerp(BX - 58, 566, u), wy = lerp(D - 20, 810, u) - 26 * Math.sin(Math.PI * u), tx = lerp(BX - 170, 486, u), ty = lerp(D - 8, 901.5, u) - 30 * Math.sin(Math.PI * u);
      wy -= 18 * v; ty -= 34 * v; wx = lerp(wx, BX - 58, h); tx = lerp(tx, BX - 160, h); wy = lerp(wy, D - 20, h); ty = lerp(ty, D + 6, h);
      o.reach = { wx, wy, tx, ty, soft: move(t, TO + 2.8, TO + 4), drop: t > DRIP && t < H0 ? (((t - DRIP) / 1.15) % 1) : 0 }; o.dx += -10 * u * (1 - h);
      if (u < 0.30 || h > 0.62) { o.reach.flat = lerp(3, -Math.atan2(ty - wy, wx - tx) * 180 / Math.PI, u < 0.30 ? u / 0.30 : clamp((1 - h) / 0.38)); o.reach.open = u < 0.30 ? 0.35 * (1 - u / 0.30) : 0; }   // it lies flat until it's on its way, and again as it comes home
    }
    // he bows his head a little lower over the water when the words say he never looks up; and then, in the rain, he looks up. It's the same face, whichever way it's turned
    const back = move(t, U + 0.02, U + 0.42), down = move(t, K, K + 0.40); o.up = t < U ? -0.7 * move(t, 1.70, 1.96) : lerp(-0.7, 1, back);
    if (t >= U) {
      o.wetHair = t > U + 0.07; o.roll = lerp(5, -8, back); o.dx = 5 * back; o.dy = sink - 9 * back; o.brow = lerp(1, 1.5, back); o.part = 0.55 * back; o.mouth = lerp(0.4, -0.3, back); o.x = lerp(BX, 792, move(t, U + 0.2, K));
      o.eyes = { open: blink(t, [U - 0.02, U + 0.86]), down: lerp(0.92, 0, back), gx: lerp(-0.24, -0.06, back), gy: lerp(0.16, -0.24, back), wet: 0.6 };
      // his hand comes in to the top of the zip, and pulls it down
      const z = move(t, U + 0.62, K - 0.03), at = move(t, U + 0.38, U + 0.60), tab = BOY.zipAt(o.x, D, z); o.zip = z;
      if (t > U + 0.38) o.hand = [lerp(o.x + 46, tab[0], at), lerp(D - 44, tab[1], at) - 10 * Math.sin(Math.PI * at)]; else { const m = move(t, U + 0.16, U + 0.40); o.slide = [104 * m, -22 * m]; }
    }
    if (t >= SWAP) {
      const k = seg(t, K, K + 1.0), q = k * k * (3 - 2 * k); delete o.zip; delete o.hand; delete o.slide;                                       // one move: the zip's down, the arm goes straight out; and then the coat drops open from it
      // he holds it there: he shivers, and the coat with him; then his head starts down towards the dog, and the cut finishes the move
      const cold = bump(t, K + 1.45, 0.12, 0.45), lean = move(t, K + 1.70, X + 0.25);
      o.up = lerp(1, -0.35, down); o.roll = lerp(-8, 11, down) + 5 * lean; o.dy = sink * lerp(1, 0.6, down) + lerp(-17, 0, down) + 24 * lean; o.dx = lerp(-1, 0, down) - 20 * lean + 1.3 * Math.sin(t * 44) * cold; o.brow = 1.5; o.mouth = lerp(-0.3, -0.5, down); o.part = lerp(0.55, 0.22, down); o.x = 792; o.breath = Math.sin(t * 2.4) * 1.6 * down;
      // the elbow goes out and up first, and the fist follows from underneath it, with the edge of the coat in it
      const EL = [[0, 604, 800], [0.22, 566, 742], [0.42, 520, 668], [0.62, 484, 618], [0.82, 462, 596], [1, 455, 592]], WR = [[0, 748, 797], [0.22, 676, 790], [0.42, 560, 764], [0.62, 414, 700], [0.82, 278, 590], [1, 215, 522]];
      const [ex, ey] = curve(EL, q), [wx, wy] = curve(WR, q);
      o.share = { e: [ex, ey], w: [wx + 2.6 * Math.sin(t * 44) * cold, wy + 2.0 * Math.sin(t * 39 + 1) * cold + 7 * lean], lift: move(t, K, K + 0.62), hang: move(t, K + 0.75, K + 1.25), drop: move(t, K + 0.52, K + 1.18), bare: move(t, SWAP, K + 0.46), left: [78 * (1 - move(t, SWAP, K + 0.40)), -20 * (1 - move(t, SWAP, K + 0.40))], t };
      o.eyes = { open: blink(t, [K + 0.10, K + 1.6]), down: lerp(0, 0.56, down), gx: lerp(-0.06, -0.32, down), gy: lerp(-0.24, 0.30, down), wet: 0.7 };
    }
    return o;
  };

  // ------------------------------------------------------------------ the water, the weather
  FILM.weather = (t) => {
    const Zm = FILM.zoom(TO), [FX, FY] = LAKE.nearAt(Zm, 486, 902), dripAt = LAKE.nearAt(Zm, 486, 893);                                                        // where his finger is, once we're as close as we get
    const storm = move(t, R - 0.15, R + 1.9), clouds = 0, rain = move(t, R + 0.9, R + 2.3), w = { t, calm: 1, rings: [], drops: [], rain };
    // the strips leave the finger and travel out. From 0.3 s after the touch no new strip has the dog in it: his paws go first, the torn ear last, and he's gone as the words come on.
    // Then they stop, and slide home one by one: the moon's first, then everything else
    if (t > T.touch && t < E) { w.rings.push({ x: FX, y: FY, age: t - T.touch, k: 1, fade: 0.04, stop: 3.5, home: { t, moon: [T.mend, 1.45], rest: [T.settle - 1.0, 1.0] } }); w.wipe = ROLLS ? 0.2 : 0.3; }
    for (const [at, x, y, s] of [[0, 338, 706, 1.7], [0.5, 640, 560, 1.5], [0.75, 236, 770, 1.6], [0.95, 420, 640, 1.7], [1.1, 820, 700, 1.5]]) if (t > R + at) w.drops.push({ x, y, age: t - R - at, s });
    if (t > FISH && t < FISH + 1.5) w.drops.push({ x: 442, y: 496, age: t - FISH, s: 0.5, slide: 14 });
    if (t > DRIP && t < T.settle + 1.3) { const n = Math.min(Math.floor((t - DRIP) / 1.15), Math.floor((T.settle - 0.25 - DRIP) / 1.15)), at = DRIP + n * 1.15; if (n > 0) w.drops.push({ x: dripAt[0], y: dripAt[1], age: t - at, s: 0.5 }); }
    return { storm, clouds, water: w };
  };
  // two clues for the second watch: a leaf that comes in on the lake (in 'the sky') after frame 0, rocks when the rings reach it, and lies there to the end of the
  // wide shot; and a fish that makes a ring beside the moon
  FILM.leaf = (t) => { const hit = TO + 1.55, w = t > hit ? Math.exp(-(t - hit) * 0.55) : 0, s = Math.sin((t - hit) * 4.4) * w, x = t < hit ? -34 + 22 * t : -34 + 22 * hit + 15 * (1 - Math.exp(-(t - hit) * 0.5)) - 4.2 * (t - hit); return { x: x + 4 * s, y: 412 - 0.6 * Math.max(0, t - hit) + 1.6 * Math.sin(t * 1.3) - 7 * s, a: -0.34 + 0.05 * Math.sin(t * 0.9) + 0.30 * s + (t > R + 0.9 ? 0.05 * Math.sin(t * 9) * move(t, R + 0.9, R + 2) : 0) }; };
  const FISH = 3.3;
  // where the coat keeps the rain off, in the air: from the top of his sleeve down to the boards
  const dryOf = (S, x) => [...BOY.sleeveTop(S, x).slice().reverse().map(([a, b]) => [a, b - 4]), [694, 690, 1], [690, 905, 1], [S.w[0] - 80, 905, 1], [S.w[0] - 84, S.w[1] + 30]];
  const splashes = (g, C, t, k, share) => {
    const S = (p, n, s) => LAKE.splash(g, C, p, Math.round(n * k), t, s);
    if (share) { const q = BOY.sleeveTop(share, 792), v = seg(share.lift, 0.8, 1); S(q.slice(2), 19 * v, 3); S(q.slice(0, 3), 7 * v, 5); } else S([[570, 790], [600, 730], [640, 696]], 5, 5);
    S([[702, 514], [756, 488], [826, 492], [882, 534]], 5, 9); S([[922, 690], [972, 724], [992, 790]], 6, 12); S([[1016, 842], [1100, 842]], 4, 15); S([[-40, 842], [80, 842]], 4, 18);
  };

  // ------------------------------------------------------------------ the words. A line and what's under it. In the first half the line is in the lake (it trembles, and
  // breaks when he touches it) and the other one is in the air. In the second half the line is written twice, so nobody has to turn the phone to read it
  const SET = { size: 86, y: 360, lead: 100 };
  const LINES = [
    { a: 0, b: T.w2, up: ['HIS DOG HAS NO', 'REFLECTION.'], uf: [650, 506], dn: ['HIS DOG IS ONLY', 'A REFLECTION.'], df: [650, 540], s: 101 },
    { a: T.w2, b: T.w3, up: ['HE NEVER', 'LOOKS UP.'], uf: [452, 470], dn: ['HE NEVER', 'LOOKS AWAY.'], df: [452, 520], s: 102 },
    { a: T.w3, b: TO + 2.1, up: ['HE NEVER', 'PETS HIM.'], uf: [452, 470], dn: ['ONE TOUCH', "AND HE'S GONE."], df: [490, 590], s: 103 },
    ...(ROLLS ? [{ a: TO + 2.1, b: T.settle, dn: ['HIS DOG IS ONLY', 'A REFLECTION.'], df: [650, 540], s: 101, lights: T.lit }] : [{ a: T.line, b: T.settle, both: ['HIS DOG IS ONLY', 'A REFLECTION.'], uf: [650, 540], s: 171 }]),       // B: the line that was there all along, the right way up at last, and it lights
    { a: T.rule, b: T.rule + 1.95, both: ['ONE TOUCH', "AND HE'S GONE."], uf: [490, 590], s: 173 },                                  // the rule, before the rain. The close-up only has to break it
  ];
  const STAY = ['STAY.', 424, 652, 72];
  FILM.words = { LINES, SET, STAY };
  const now = (t) => LINES.find((l) => t >= l.a && t < l.b), shown = (t, l, w = 'dn') => Math.min(l.a === 0 || LINES.some((q) => q.b === l.a && q[w]) ? 1 : seg(t, l.a, l.a + 0.10), LINES.some((q) => q.a === l.b && q[w]) ? 1 : 1 - seg(t, l.b - 0.08, l.b));
  const alpha = (g, a, fn) => { if (a <= 0) return; const q = g.globalAlpha; g.globalAlpha = q * a; fn(); g.globalAlpha = q; };

  // ------------------------------------------------------------------ a frame
  const SHUTTER = 0.5 / 30, SHOTS = 28;                                                        // the roll is the one fast move: the shutter's open for half of each frame
  FILM.angle = (t) => Math.PI * (ROLLS ? move(t, T.roll, T.lit) : 0);
  FILM.paint = (g, t) => {
    t = Math.max(0, t); const L = now(t); g.save();
    if (t >= TURNED) { g.translate(LAKE.W, LAKE.H); g.rotate(Math.PI); }
    if (t < X) {
      const { storm, clouds, water } = FILM.weather(t), C = LAKE.blend(LAKE.NIGHT, LAKE.STORM, storm), boy = FILM.boy(t), dog = FILM.dog(t), coat = boy.share, dry = coat ? dryOf(coat, 792) : null, zoom = FILM.zoom(t);
      // what's under the coat stays whole, cut out along its own outline. As the coat passes over the dog, so does he
      if (coat) water.still = (mg) => LAKE.near(mg, zoom, () => BOY.sharing(mg, boy, C, D, () => { mg.save(); mg.beginPath(); { const e = coat.w[0] - 96 - 200 * move(t, K + 0.95, K + 1.3); mg.moveTo(1080, 300); for (let y = 300, i = 0; y < 1000; y += 13, i++) { const q = e + 13 * Math.sin(i * 2.4) + 7 * Math.sin(i * 5.1 + t * 9); mg.lineTo(q, y); mg.lineTo(q, y + 13); } mg.lineTo(1080, 1000); } mg.clip(); DOG.lying(mg, dog, C, D); mg.restore(); const b = FILM.ball(t); LAKE.ball(mg, C, b.x, b.y, 0); }, true));
      const over = storm > 0.3 ? (g2) => splashes(g2, C, t, clamp(water.rain * 1.1), coat) : null;
      const lake = { zoom, boy, ball: FILM.ball(t), storm, clouds, over, rain: { t, k: 0.3 * water.rain, dry }, dog, without: !!dog && t > T.touch + 0.2 && t < GONE, words: L && L.up ? (g2) => alpha(g2, shown(t, L, 'up'), () => PRINT.words(g2, L.up, { ...SET, col: C.words, fit: L.uf, seed: L.s })) : null };
      const real = { zoom, boy, ball: { x: REST, y: 813, a: 0.5 }, storm, clouds, over, rain: { t, k: water.rain, dry } };
      const floats = (q) => {
        const f = FILM.leaf(t); if (f.x > -30) LAKE.leaf(q, f.x, f.y, f.a, 0.45 * storm);
        if (L && L.dn && !FILM.COVER) alpha(q, shown(t, L), () => LAKE.turned(q, () => PRINT.words(q, L.dn, { ...SET, col: L.lights ? PRINT.mixHex(C.hidden, C.words, move(t, L.lights - 0.30, L.lights + 0.30)) : C.hidden, fit: L.df, seed: L.s - 30 })));
      };
      if (ROLLS && t > T.roll && t < T.lit) LAKE.roll(g, C, lake, real, water, Array.from({ length: SHOTS }, (_, i) => FILM.angle(t + SHUTTER * ((i + 0.5) / SHOTS - 0.5))), floats);
      else { LAKE.frame(g, C, lake, real, water); floats(g); }
    } else FILM.close(g, t);
    if (L && L.both) { const q = shown(t, L, 'both'), Z = { ...SET, fit: L.uf }; alpha(g, q, () => { if (!ROLLS) PRINT.words(g, L.both, { ...Z, col: LAKE.NIGHT.echo, seed: L.s }); LAKE.turned(g, () => PRINT.words(g, L.both, { ...Z, col: LAKE.NIGHT.words, seed: L.s })); }); }
    // A: the instruction, in two breaths, across the waterline
    if (!ROLLS && t >= T.turn && t < T.over) { const q = Math.min(seg(t, T.turn, T.turn + 0.1), 1 - seg(t, T.over - 0.15, T.over)); alpha(g, q, () => { g.fillStyle = 'rgba(5,11,27,0.86)'; g.fillRect(0, 768, 1080, 268); PRINT.words(g, ['TURN YOUR PHONE'], { size: 96, y: 882, lead: 0, col: LAKE.NIGHT.words, fit: [760], seed: 141 }); alpha(g, seg(t, T.turn + 0.55, T.turn + 0.65), () => PRINT.words(g, ['UPSIDE DOWN'], { size: 96, y: 1004, lead: 0, col: LAKE.NIGHT.words, fit: [760], seed: 142 })); }); }
    // the one word he says: by his mouth, in the colour of his coat
    if (t >= T.stay && t < T.settle) alpha(g, Math.min(seg(t, T.stay, T.stay + 0.12), 1 - seg(t, T.settle - 0.3, T.settle)), () => LAKE.turned(g, () => PRINT.letters(g, ...STAY, LAKE.NIGHT.stay, { seed: 151 })));
    g.restore();
  };

  // ------------------------------------------------------------------ the one close-up
  // he leans down and stops. The dog's nose comes up to the line, waits, breaks it and pushes his: his head lifts a little. The ring starts there; strips slide, an ear slips,
  // and he can't watch him go again: he shuts his eyes. They slide home, and only we can see it. The tail comes up off the boards, and down on them, once. He opens his eyes
  const SCARE = { stop: 0.72, back: 0.98, spread: 0.60 }, WHOLE = SCARE.back + 0.75;                   // seconds after the touch
  const NOSES = 14;                                                                                    // how far the two noses reach past the points they're drawn from: they touch, and don't cross
  FILM.THUMP = T.thump;
  FILM.close = (g, t) => {
    const C = LAKE.INSIDE, CX = 548, N = T.nose, s = t - N, down = move(t, X, X + 0.85), push = 1.16 * move(t, N, N + 0.20) - 0.16 * move(t, N + 0.18, N + 0.46), rise = move(t, T.still, N - 0.26), poke = Math.pow(seg(t, N - 0.10, N), 1.4), shut = move(s, 0.44, 0.60) * (1 - move(t, FILM.THUMP + 0.10, FILM.THUMP + 0.20)), seen = move(t, FILM.THUMP + 0.12, FILM.THUMP + 0.42), soft = move(s, WHOLE, WHOLE + 0.4), TH = FILM.THUMP;
    const PUSH = 32, GAP = 52, by = lerp(902 - 62, 902 - GAP, down) - PUSH * push, noseY = lerp(856, 902 - NOSES, rise) + GAP * poke + PUSH * push, fear = move(s, 0.16, 0.42);
    const boy = { pitch: lerp(66, 76, down) - 6 * push - 5 * seen, brow: 1 + 0.9 * fear + 0.9 * seen, lid: Math.max(0.02, shut, 1 - blink(t, [X + 0.6, N + 0.05])), tight: 1, smile: 1.1 * move(t, FILM.THUMP + 0.30, FILM.THUMP + 0.56), wet: 0.8 + 0.3 * seen, s: 1.08 };
    // the tail: it lies round him on the boards all through, and its tip lifts as the boy comes down. At the end: up; a breath; down, its tip trailing; flat
    const REST = { a: -217, c: 40 }, UP = { a: -140, c: -8 }, up1 = move(t, TH - 0.80, TH - 0.34), whip = Math.pow(seg(t, TH - 0.12, TH), 1.5), hope = 24 * bump(t, X + 0.55, 0.16, 0.34), back = 7 * Math.sin(Math.PI * seg(t, TH - 0.36, TH - 0.06));
    const swing = t < TH - 0.12 ? { a: lerp(REST.a, UP.a, up1) + 0.2 * hope + back, c: lerp(REST.c, UP.c, up1) - 46 * Math.sin(Math.PI * seg(t, TH - 0.66, TH - 0.24)) + 1.2 * hope, f: 0.4 * (1 - up1) } : { a: lerp(UP.a, REST.a, whip), c: lerp(UP.c, REST.c, whip) + 58 * Math.sin(Math.PI * whip), f: t >= TH ? 1 - 0.6 * seg(t, TH, TH + 0.1) : 0 };
    const dog = { tail: swing, hit: t >= TH ? 1 - seg(t, TH, TH + 0.12) : 0, ears: 0.6 * rise + 0.5 * bump(s, 0.3, 0.2, 0.5) - 0.25 * soft, pitch: lerp(64, 70, rise), eye: { open: Math.min(blink(t, [X + 1.3]), 1 - 0.45 * soft), gx: -0.35, gy: 0.15 } };
    const S = CLOSE.sleeveTop, dry = [...S, [1160, 470, 1], [1160, 990, 1], [92, 990, 1], [92, 200, 1], [36, 90]];
    const set = (g2, who) => { CLOSE.coat(g2, C, t); CLOSE.back(g2, C); who(); LAKE.rain(g2, C, { t, k: 1, dry }); LAKE.splash(g2, C, S.filter((q) => q[1] < 330), 34, t, 3); };
    const water = { t, calm: 0.4, drops: [{ x: CX, y: 900, age: s + 0.05, s: 3.0, slide: 0 }], rings: s > -0.05 && s < WHOLE + 0.2 ? [{ x: CX, y: 902, age: s + 0.05, k: 1, fade: 0.02, slide: 1.5, speed: 1.5, stop: SCARE.stop, home: { t: s, rest: [SCARE.back, SCARE.spread] } }] : [] };
    LAKE.frame(g, C, { storm: 1, scene: (g2) => set(g2, () => CLOSE.dog(g2, CX, noseY, dog, C)) }, { storm: 1, scene: (g2) => set(g2, () => CLOSE.boy(g2, CX + 12, by, boy, C)) }, water);
    if (noseY > 902) CLOSE.through(g, CX, noseY, dog, C);
  };
})();
