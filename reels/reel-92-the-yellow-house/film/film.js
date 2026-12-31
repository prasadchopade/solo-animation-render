// Reel 92 · The Yellow House. You're the only witness to a break-in across the street. A man in blue, grey on top, forces the door,
// goes up past the stair windows and behind a wall; a man in blue, grey on top, comes down. It's the old man who lives there.
// One world (place.js, people.js) drawn on a world clock tw. The first pass runs tw = t; the tape and the glass replay map t back onto the
// same clock, so it is the same people on the same steps. Every shot is a camera on that world. Pure function of t. 30 fps, no motion blur.
// HQ's order (31 Dec): the pick, he lives there, they believed you, where's the burglar. The two earlier cuts are in cut-1/ and cut-2/.
(() => {
  const { W, H, clamp, lerp } = C;
  const K = window.KIT, D = window.D, P = window.P, L = window.L;
  const { words, tb, clear } = K;
  const { TAU, sstep, mj, key, jolt, R, ell, lg, rg, poly, blob, line, ink, pen, txt, fade, tube } = D;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn', '600 semi-condensed 64px Bahn'];
  const NAVY = '#13213a', SUN = '#ffd23f', RED = '#e2301a', CREAM = '#fffaf0', S = 0.25;      // S: a man (1000 units) in the world

  // ------------------------------------------------------------------ the clock, from the placed narration
  const at = (p) => words(p)[0].t0, wi = (p, i) => words(p)[Math.min(i, words(p).length - 1)].t0;
  const en = (p) => { const w = words(p); return w[w.length - 1].t1; };
  const ix = (p, s) => { const i = words(p).findIndex((w) => w.w.toLowerCase().startsWith(s)); if (i < 0) throw new Error(`no '${s}' in ${p}`); return i; };       // where a word is in its line
  let T = null, E = null;
  function times() {
    if (T) return T;
    const crack = en('n01') + 0.26, clink = en('n02') + 0.06, go = at('n2b') - 0.02, bang = en('n2b') + 0.45, pick = en('o01') + 0.18;
    const ringEnd = pick + 2.6, back = ringEnd + 0.04, f0 = back + 0.46, into = f0 + 0.36, click = wi('nb', ix('nb', 'yes')) + 0.03, glass = en('nw') + 0.08;
    T = {
      crack, clink, go, bang, ask: at('o01') - 0.12, pick, ringEnd,
      back, f0, into, home: into + 0.42, no: wi('n8x', 5) + 0.12,    // the ring's out, and the tape runs straight back to the film's own frame 0, and in at his window; then the tick, for whoever said NO
      cuffs: at('nb') - 0.06, click, drive: click + 0.07, still: at('nw') - 0.12,       // if you said yes: one click, and on it the car; the empty street
      glass, kick: glass + 1.54, same: glass + 3.62,                 // the replay at speed, until his window looks just as it did
      seen: at('n11') - 0.36, curtain: en('n11') + 0.60, end: tb('end'),
    };
    // the same events on the world clock (tw = t in the first pass)
    E = {
      crack, in1: crack + 0.14, in2: crack + 0.50, a0: Math.max(crack + 0.60, clink - 1.08), a1: clink - 0.40, b0: clink - 0.34, stop: clink + 0.06, go, b1: bang - 0.22, bang,
      up: clink, walk0: clink + 0.42, walk1: bang - 0.50,                                          // the old man sets his cup on its saucer (the clink), then goes to the door
      in3: bang + 0.10, in4: bang + 0.44, slip0: bang + 0.32, db0: bang + 0.56, db1: bang + 1.12, da0: bang + 1.17, da1: bang + 1.73, hall1: bang + 1.88, out1: bang + 2.42,
      in5: bang + 0.74, in6: bang + 0.86, cup: bang + 0.98, cup1: bang + 1.38,                     // the burglar, on to the window: there, turned to it, a hand on the mug, the mug at his chest
      car0: bang + 0.26, car1: bang + 1.20, cop1: bang + 2.76,
    };
    return T;
  }

  // ------------------------------------------------------------------ feet on the ground
  const Q = (A) => (i) => (i < 0 ? (A ? [560 - 11, L.F0] : [900 + 11, L.F1]) : (A ? L.stepA : L.stepB)(i));      // tread i, or the floor before the first
  // a walk over a list of footfalls (world points): the hip rides between the planted foot and the next, the swing foot clears the ground.
  // o: h (hip above the feet's line, world px), bob, lift, dir (+1 right, -1 left), par (which foot is near), climb (1 up, -1 down, 0 flat)
  function gait(F, t0, t1, t, o) {
    const n = F.length - 1, ph = (o.u ?? clamp((t - t0) / (t1 - t0))) * (n - 1), k = Math.min(n - 2, Math.floor(ph)), v = ph - k, dir = o.dir;
    const mid = (j) => [(F[j][0] + F[j + 1][0]) / 2, (F[j][1] + F[j + 1][1]) / 2], m0 = mid(k), m1 = mid(k + 1);
    const hip = [lerp(m0[0], m1[0], v), lerp(m0[1], m1[1], v) - o.h - o.bob * Math.sin(Math.PI * v)];
    const ank = (p, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return [p[0] + S * dir * (60 - 60 * c + 44 * s), p[1] + S * (-60 * s - 44 * c)]; };   // the heel lifts about the toe
    const heel = 0.62 * sstep(0.62, 1, v), st = { a: ank(F[k + 1], heel), r: heel };                                     // the planted foot
    const p0 = ank(F[k], 0.62), p1 = ank(F[k + 2], 0), cl = o.climb ?? 0;
    const kx = sstep(0.04, 0.96, v), ky = cl > 0 ? sstep(0, 0.66, v) : cl < 0 ? sstep(0.34, 1, v) : sstep(0.1, 0.9, v);
    const sw = { a: [lerp(p0[0], p1[0], kx), lerp(p0[1], p1[1], ky) - o.lift * Math.sin(Math.PI * v)], r: key(v, [[0, 0.62], [0.4, 0.42], [0.8, -0.12], [1, 0]]) };
    const rel = (f) => ({ foot: [(f.a[0] - hip[0]) * dir / S, (f.a[1] - hip[1]) / S], rot: f.r });
    const swNear = (k + (o.par ?? 0)) % 2 === 0;
    return { hip, dir, near: rel(swNear ? sw : st), far: rel(swNear ? st : sw), c: Math.cos(Math.PI * (ph + (o.par ?? 0))) };       // c: +1 the near foot is back, -1 it is forward
  }
  const flat = (x0, x1, y0, y1, n) => Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n), lerp(y0, y1, i / n)]);
  // a hand from the shoulder: fw = the upper arm's swing from straight down toward the front, bd = the elbow's bend
  const reach = (fw, bd, lean) => { const s = [-2 * Math.cos(lean) + 236 * Math.sin(lean), -236 * Math.cos(lean) - 2 * Math.sin(lean)]; return [s[0] + 138 * Math.sin(fw) + 130 * Math.sin(fw + bd), s[1] + 138 * Math.cos(fw) + 130 * Math.cos(fw + bd)]; };
  function side(g, LK, G, p) {                                       // draw a man from a gait (or a standing pose) with his arms and head
    g.save(); g.translate(G.hip[0], G.hip[1]); g.scale(S * (G.s ?? 1) * G.dir, S * (G.s ?? 1));
    P.manSide(g, LK, { hip: [0, 0], near: G.near, far: G.far, ...p }); g.restore();
  }

  // one pose becoming another over a few frames: numbers and points run, whole hands and props change over in the middle
  const mixV = (a, b, e) => (typeof a === 'number' && typeof b === 'number' ? lerp(a, b, e) : Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => mixV(v, b[i], e)) : a && b && typeof a === 'object' && typeof b === 'object' ? mixO(a, b, e) : e < 0.5 ? a : b);
  const mixO = (a, b, e) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = k in a && k in b ? mixV(a[k], b[k], e) : typeof (a[k] ?? b[k]) === 'number' ? lerp(a[k] ?? 0, b[k] ?? 0, e) : e < 0.5 ? a[k] : b[k]; return o; };
  // turning round: he narrows, changes over at t1, and opens again (t0 -> t1 -> t2). x: the line he turns about
  const slim = (tw, t0, t1, t2, m = 0.56) => (tw < t0 || tw > t2 ? 1 : tw < t1 ? lerp(1, m, sstep(t0, t1, tw)) : lerp(m, 1, sstep(t1, t2, tw)));
  function thin(g, x, k, draw) { if (k > 0.999) return draw(); g.save(); g.translate(x, 0); g.scale(k, 1); g.translate(-x, 0); draw(); g.restore(); }

  // ------------------------------------------------------------------ the burglar, by world time
  const seqUpA = [0, 3, 6, 9, 12], seqUpB = [2, 5, 8, 11, 14], seqDn = [14, 11, 8, 5, 2, -1];
  function footfalls(A, seq) { const q = Q(A); return seq.map(q); }
  const UPA = [[524, L.F0], ...footfalls(true, seqUpA), [890, L.F1]], UPB = [[905, L.F1], ...footfalls(false, seqUpB), [566, L.F2]];
  const DNB = [[540, L.F2], ...footfalls(false, seqDn), [905, L.F1]], DNA = [[905, L.F1], ...footfalls(true, seqDn), [500, L.F0]];
  const US = 2.64 / 5;                 // how far up the second flight the clink catches him, one foot in the air
  const crowbar = (g, x, y, rot) => { g.save(); g.translate(x, y); g.rotate(rot); pen(g, '#2b2f3b', 15); g.lineCap = 'round'; g.beginPath(); g.moveTo(-70, 0); g.lineTo(120, 0); g.quadraticCurveTo(150, 0, 154, -26); g.stroke(); pen(g, 'rgba(200,210,235,0.45)', 4); g.beginPath(); g.moveTo(-64, -4); g.lineTo(118, -4); g.stroke(); g.restore(); };
  // two heaves on the bar: one that only rattles the door, then the one that breaks it
  const heaveAt = (tw) => key(tw, [[0, 0.12], [0.22, 0], [0.40, 0], [0.66, 0.78], [0.78, 0.70], [0.98, 0], [1.10, 0], [E.crack - 0.08, 1], [E.crack + 0.02, 1], [E.crack + 0.13, 0.15]]);
  const bar = (rot) => (q) => crowbar(q, 20 * Math.cos(rot), 20 * Math.sin(rot), rot);
  const PROP = [207, 764, -1.36];                                    // where he props the crowbar: his hand on it there, and its lean
  function climb(tw) {                                              // the second flight: the run, the stop on the clink, the creep
    const X = E, u = tw < X.stop ? lerp(0, US, 1 - Math.pow(1 - clamp((tw - X.b0) / (X.stop - X.b0)), 1.25)) : tw < X.go ? US : lerp(US, 1, Math.pow(clamp((tw - X.go) / (X.b1 - X.go)), 1.15));
    const hush = key(tw, [[X.stop - 0.05, 0], [X.stop + 0.10, 1], [X.go, 1], [X.go + 0.28, 0]]), sly = sstep(X.go, X.go + 0.28, tw);       // hush: dead still. sly: creeping
    const G = gait(UPB, 0, 1, 0, { u, dir: -1, h: 86 - 5 * hush - 4 * sly, bob: 8 - 3 * sly, lift: 8 + 8 * hush + 5 * sly, par: 0, climb: 1 }), ln = lerp(lerp(0.28, 0.20, hush), 0.32, sly * (1 - hush));
    const mix = (run, still, creep) => run.map((a, i) => lerp(lerp(a, creep[i], sly), still[i], hush));
    const nr = mix(reach(-0.85 * G.c + 0.45, 1.35, ln), [152, -104], [150 - 14 * G.c, -98]), fr = mix(reach(0.85 * G.c + 0.45, 1.35, ln), [206, -196], [166, -258 + 10 * G.c]), rot = lerp(lerp(-0.7, -1.25 + 0.06 * G.c, sly), -1.02, hush);
    return [G, { lean: ln, hN: { at: nr, pose: 'grip' }, hF: { at: fr, pose: 'grip', prop: bar(rot) }, head: { rot: lerp(lerp(-0.12, -0.30, sly), -0.40, hush), look: hush * 1.5, brow: lerp(-0.4 * sly, 1.1, hush), op: 0.12 * hush } }];
  }
  function burglar(g, tw, inside) {
    const LK = P.LOOK.burglar, X = E;
    // at the door, working the bar into the lock and heaving on it
    const heave = (w) => {
      const hv = heaveAt(w), hx = 484 + 15 * hv, hy = 1516 - lerp(105, 91, hv), ln = lerp(0.30, -0.40, hv), rel = (x, y) => [(hx - x) / S, (y - hy) / S];
      const hand = rel(lerp(462, 476, hv), lerp(1386, 1354, hv)), tip = rel(427, 1368), rot = Math.atan2(tip[1] - hand[1], tip[0] - hand[0]);       // the bar's hook stays in the jamb; his hands and his weight swing it
      const foot = (x) => { const q = rel(x, 1516); return [q[0], q[1] - 44]; };
      return [{ hip: [hx, hy], dir: -1, near: { foot: foot(518), rot: 0 }, far: { foot: foot(458), rot: -0.10 * hv } }, {
        lean: ln, hN: { at: hand, pose: 'grip', rot }, hF: { at: [hand[0] + 34 * Math.cos(rot), hand[1] + 34 * Math.sin(rot)], pose: 'grip', rot },
        head: { rot: -ln * 0.55 + 0.05, brow: -0.6 * hv, op: 0.25 * hv }, front: (q) => crowbar(q, hand[0], hand[1], rot) }];
    };
    if (tw < X.in1) { if (inside) return; const [G, p] = heave(tw); side(g, LK, G, p); return; }
    if (tw < X.in2) {                                               // in through the doorway
      if (inside) return;
      const G = gait(flat(520, 326, 1516, 1510, 5), X.in1 - 0.08, X.in2, tw, { dir: -1, h: 100, bob: 5, lift: 12, par: 0 });
      const p = { lean: 0.22, hN: { at: reach(0.7 * G.c + 0.2, 1.2, 0.22), pose: 'grip' }, hF: { at: reach(-0.7 * G.c + 0.3, 1.2, 0.22), pose: 'grip', prop: bar(-0.7) }, head: { rot: 0 } }, e = clamp((tw - X.in1) / 0.17);
      const [H0, p0] = e < 1 ? heave(X.in1) : [G, p], q = e < 1 ? mixO(p0, p, e) : p;
      if (e < 1) { const a = p0.hN.at, b = p.hF.at, r0 = p0.hN.rot, r1 = r0 + Math.atan2(Math.sin(-0.7 - r0), Math.cos(-0.7 - r0)), r = lerp(r0, r1, e), c = [lerp(a[0], b[0] + 15, e), lerp(a[1], b[1] - 13, e)]; q.front = (z) => crowbar(z, c[0], c[1], r); q.hF = { ...q.hF, prop: undefined }; }
      thin(g, G.hip[0], slim(tw, X.in2 - 0.06, X.in2, X.in2 + 0.06), () => side(g, LK, e < 1 ? mixO(H0, { hip: G.hip, dir: G.dir, near: G.near, far: G.far }, e) : G, q));
      return;
    }
    if (!inside) return;
    if (tw < X.a0) {                                                // across the hall
      const G = gait(flat(300, 580, L.F0, L.F0, 5), X.in2, X.a0, tw, { dir: 1, h: 100, bob: 5, lift: 12, par: 1 });
      thin(g, G.hip[0], slim(tw, X.in2 - 0.06, X.in2, X.in2 + 0.06), () => side(g, LK, G, { lean: 0.16, hN: { at: reach(-0.6 * G.c + 0.1, 1.1, 0.16), pose: 'loose' }, hF: { at: reach(0.6 * G.c + 0.1, 1.1, 0.16), pose: 'grip', prop: bar(-0.7) } }));
    } else if (tw < X.b0) {                                         // the first flight at a run, three steps at a time
      const G = gait(UPA, X.a0, X.a1, Math.min(tw, X.a1), { dir: 1, h: 88, bob: 8, lift: 8, par: 1, climb: 1 }), ln = 0.30; if (tw > X.a1 + 0.02) G.dir = -1;
      thin(g, G.hip[0], slim(tw, X.a1 - 0.04, X.a1 + 0.02, X.b0 + 0.04), () => side(g, LK, G, { lean: ln, hN: { at: reach(-0.85 * G.c + 0.45, 1.35, ln), pose: 'grip' }, hF: { at: reach(0.85 * G.c + 0.45, 1.35, ln), pose: 'grip', prop: bar(-0.7) }, head: { rot: -0.12 } }));
    } else if (tw < X.b1) {                                         // the second, the other way
      // still running; a clink from the top stops him dead behind the upper window, one foot in the air. He listens, then creeps the last steps, the bar at the ready
      const [G, p] = climb(tw); thin(g, G.hip[0], slim(tw, X.a1 - 0.04, X.a1 + 0.02, X.b0 + 0.04), () => side(g, LK, G, p));
    } else if (tw < X.in3) {                                // at his door: the knee comes up, the kick lands on the bang, the foot comes down
      const k = key(tw, [[X.b1, 0], [X.bang - 0.14, 0.5], [X.bang, 1], [X.bang + 0.045, 1], [X.in3, 0.15]]);
      const ft = k < 0.5 ? [lerp(44, 120, k * 2), lerp(382, 214, k * 2)] : [lerp(120, 262, k * 2 - 1), lerp(214, 96, k * 2 - 1)];
      const ln = lerp(0.06, -0.24, k);
      const hx = 584 - 4 * k - 25 * sstep(X.bang + 0.045, X.in3, tw), e = mj((tw - X.b1) / 0.10);
      const G = { hip: [hx, L.F2 - 107], dir: -1, near: { foot: [(hx - 585.5) / S, 107 / S - 44], rot: 0 }, far: { foot: ft, rot: -1.32 * k } }, p = { lean: ln, hN: { at: reach(-0.75 * k + 0.1, 0.9, ln), pose: 'grip' }, hF: { at: reach(0.95 * k + 0.35, 1.0, ln), pose: 'grip', prop: bar(-1.2 - 0.3 * k) }, head: { rot: 0.16 * k, brow: -0.5, op: 0.2 * k } };
      const [C0, p0] = e < 1 ? climb(X.b1) : [G, p]; side(g, LK, e < 1 ? mixO({ hip: C0.hip, dir: -1, near: C0.near, far: C0.far }, G, e) : G, e < 1 ? mixO(p0, p, e) : p);
    } else if (tw < X.in4) {                                        // he strides in past the open door
      const G = gait(flat(580, 330, L.F2, L.F2, 5), X.in3, X.in4, tw, { dir: -1, h: 102, bob: 4, lift: 9, par: 0 });
      side(g, LK, G, { lean: 0.08, hN: { at: reach(-0.4 * G.c + 0.05, 0.7, 0.08), pose: 'loose' }, hF: { at: reach(0.4 * G.c + 0.05, 0.7, 0.08), pose: 'grip', prop: bar(-0.4) }, head: { look: 0 } });
    } else if (tw < X.in5) {                                        // two steps more, to the window, and round to it
      const G = gait([[380, L.F2], [330, L.F2], [290, L.F2], [250, L.F2]], X.in4, X.in5, tw, { dir: -1, h: 102, bob: 4, lift: 9, par: 0 }), k = lerp(1, 0.58, sstep(X.in5 - 0.08, X.in5, tw));
      g.save(); g.translate(270, 0); g.scale(k, 1); g.translate(-270, 0);
      const e = mj((tw - X.in5 + 0.17) / 0.17), h = reach(0.4 * G.c + 0.05, 0.7, 0.08), to = [(G.hip[0] - PROP[0]) / S, (PROP[1] - G.hip[1]) / S];
      side(g, LK, G, { lean: 0.08, hN: { at: reach(-0.4 * G.c + 0.05, 0.7, 0.08), pose: 'loose' }, hF: { at: [lerp(h[0], to[0], e), lerp(h[1], to[1], e)], pose: 'grip', prop: bar(lerp(-0.4, PROP[2], e)) }, head: { look: 0 } }); g.restore();
    } else {                                                        // and helps himself to the old man's mug
      const k = lerp(0.58, 1, mj(clamp((tw - X.in5) / (X.in6 - X.in5)))), r = mj(clamp((tw - X.in6 + 0.02) / (X.cup - X.in6 + 0.02))), up = mj(clamp((tw - X.cup) / (X.cup1 - X.cup)));
      g.save(); g.translate(270, 0); g.scale(k, 1); g.translate(-270, 0);
      atWindow(g, LK, tw, { ...(tw < X.cup ? { aL: { at: [lerp((PROP[0] - 270) / S, -174, r), lerp((PROP[1] - L.F2 + 712 * S) / S, 346, r)], pose: 'grip', rot: lerp(2.6, 0.85, r), over: true, side: 1 } } : cupArm(0, 1 - up, true)), head: { iris: 1, look: [lerp(-14, -8, up), lerp(10, 6, up)], turn: lerp(-0.9, -0.7, up), rot: lerp(-0.09, -0.05, up), brow: -0.4, heavy: 0.26 } }); g.restore();
    }
  }
  // a mug in the hand on our left. sip: 0 at his chest, 1 at his mouth. dn: 1 = the cup is down on its saucer
  const cupArm = (sip, dn, has) => { const hx = lerp(46, 20, sip) + dn * 128, hy = lerp(150, 36, sip) + dn * 196; return { aL: { at: [-hx, hy], pose: 'grip', rot: -0.35 - 0.3 * sip + dn * 1.2, over: true, side: 1 }, front: has ? (q) => mug(q, -hx + 40, hy - 14, 1) : undefined }; };
  // whoever stands at the top window, facing us (his feet on that floor)
  function atWindow(g, LK, tw, o) {
    const br = Math.sin(tw * 1.9) * 1.6;
    g.save(); g.translate(o.x ?? 270, L.F2 - 712 * S); g.scale(S, S);
    P.manFront(g, LK, { legs: true, aL: o.aL || { at: [-118, 292], pose: 'loose', rot: 1.55 }, aR: o.aR || { at: [118, 292], pose: 'loose', rot: 1.6 }, head: { y: br, brow: -0.7, heavy: 0.26, ...(o.head || {}) }, front: o.front });
    g.restore();
  }

  // ------------------------------------------------------------------ the old man, by world time
  const saucer = (g, cup) => { g.save(); g.translate(222, L.WT.y + L.WT.h - 3); g.scale(0.27, 0.27); ell(g, 0, 2, 52, 11); ink(g, CREAM, { ts: 0.6 }); pen(g, '#c23c30', 4); ell(g, 0, 1, 40, 7); g.stroke(); if (cup) mug(g, 0, -30, 1); g.restore(); };   // on the window seat, between him and the cat
  const mug = (g, x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); pen(g, '#c23c30', 9); ell(g, 30, 4, 17, 20); g.stroke(); R(g, -28, -30, 56, 66, 9); ink(g, '#e24d3e', { ts: 0.6 }); g.fillStyle = CREAM; g.fillRect(-28, -8, 56, 9); g.restore(); };
  let FLINCH = null;                                                // film seconds since the kick, in the replay: the world has all but stopped, but he's still thrown round by it, hands up
  function oldMan(g, tw, inside) {
    const LK = P.LOOK.old, X = E, hush = { at: [112, -322], pose: 'loose', rot: -1.9, over: true, side: 1 };                // his far hand over his mouth
    if (tw < X.walk0) {                                             // at his window with his coffee; the crack turns his head; he gets up
      if (!inside) return;
      const sip = key(tw, [[0, 0], [0.45, 1], [0.95, 1], [1.4, 0.1]]), hear = key(tw, [[X.crack + 0.04, 0], [X.crack + 0.22, 1]]), dn = key(tw, [[X.up - 0.34, 0], [X.up, 1], [X.up + 0.25, 1], [X.up + 0.55, 0.4]]);
      atWindow(g, LK, tw, { ...cupArm(sip, dn, tw < X.up), head: { brow: 0.15 + hear * 0.7, heavy: 0, look: [hear * 7 + (1 - hear) * 5, 4 * (1 - hear) + 3 * hear], turn: hear * 0.7, rot: hear * 0.05, close: sip > 0.8 && tw < 0.9 ? 0.55 : 0 } });
      return;
    }
    if (tw < X.bang - 0.0145 || (FLINCH !== null && FLINCH < 0.067)) {        // to the door of his room, to see
      if (!inside) return;
      const G = gait(flat(232, 486, L.F2, L.F2, 6), X.walk0, X.walk1, Math.min(tw, X.walk1), { dir: 1, h: 103, bob: 3, lift: 6, par: 1 });
      const kn = sstep(0.55, 1, (tw - X.walk0) / (X.walk1 - X.walk0)), h0 = reach(-0.35 * G.c + 0.1, 0.6, 0.10), sw = 1 - kn;                       // his hand ends up on the knob
      const f1 = FLINCH === null ? 0 : clamp(FLINCH / 0.067); g.save(); g.translate(G.hip[0] - 22 * f1, 0); g.scale(lerp(1, 0.58, f1), 1); g.translate(-G.hip[0], 0);
      side(g, LK, G, { lean: 0.10, hN: { at: [lerp(h0[0], (494 - G.hip[0]) / S, kn), lerp(h0[1], (774 - G.hip[1]) / S, kn)], pose: kn > 0.7 ? 'grip' : 'loose' }, hF: { at: reach((0.35 * G.c + 0.1) * sw - 0.1 * kn, 0.6 * sw + 0.2, 0.10), pose: 'loose' }, head: { rot: 0.06, brow: 0.5 + 0.4 * f1 } }); g.restore();
      return;
    }
    if (tw < X.slip0) {                                             // flat behind the door as it flies open
      if (!inside) return;
      const j = 1 + 0.4 * jolt(tw, X.bang, 9, 9), by = key(tw, [[X.in3 + 0.02, 0], [X.in4 - 0.12, 1]]), f2 = FLINCH === null ? 1 : mj(clamp((FLINCH - 0.034) / 0.14));
      g.save(); g.translate(lerp(463, 441, f2), L.F2 - 716 * S); g.scale(S * lerp(0.58, 1, f2) * slim(tw, X.slip0 - 0.035, X.slip0, X.slip0 + 0.045), S);
      P.manFront(g, LK, { legs: true, stance: 40, aL: { at: [lerp(-150, -148, f2), lerp(70, -62, f2)], pose: 'open', rot: -1.74, side: -1, fl: 1 }, aR: { at: [lerp(150, 146, f2), lerp(70, -62, f2)], pose: 'open', rot: -1.40, side: 1, fl: -1 }, head: { brow: 0.95 * j, sad: 0.7, op: 0.30, look: [lerp(8, -8, by), 1], turn: lerp(0.55, -0.55, by), y: 2 } }); g.restore();
      return;
    }
    if (tw < X.db0) {                                               // out behind the burglar's back
      if (!inside) return;
      const G = gait(flat(420, 582, L.F2, L.F2, 4), X.slip0, X.db0, tw, { dir: 1, h: 100, bob: 3, lift: 15, par: 0 });
      thin(g, G.hip[0], slim(tw, X.slip0 - 0.035, X.slip0, X.slip0 + 0.045), () => side(g, LK, G, { lean: 0.14, hN: { at: reach(-0.3 * G.c - 0.1, 0.9, 0.14), pose: 'open' }, hF: hush, head: { rot: 0.02, brow: 0.9, look: 0 } }));
    } else if (tw < X.da0) {                                        // down the second flight, head down, one hand on the rail
      if (!inside) return;
      const G = gait(DNB, X.db0, X.db1, Math.min(tw, X.db1), { dir: 1, h: 88, bob: 5, lift: 7, par: 0, climb: -1 });
      if (tw > X.db1 + 0.07) G.dir = -1;
      side(g, LK, G, { lean: 0.20, hN: { at: [146 + 26 * G.c, -98], pose: 'grip', rot: 0.5 }, hF: hush, head: { rot: 0.24 } });
    } else if (tw < X.da1) {                                        // down the first flight
      if (!inside) return;
      const G = gait(DNA, X.da0, X.da1, tw, { dir: -1, h: 88, bob: 5, lift: 7, par: 0, climb: -1 });
      side(g, LK, G, { lean: 0.22, hN: { at: [146 + 26 * G.c, -98], pose: 'grip', rot: 0.5 }, hF: { at: reach(0.7 * G.c + 0.5, 1.5, 0.22), pose: 'loose', over: false }, head: { rot: 0.30 } });
    } else if (tw < X.hall1) {                                      // across the hall
      if (!inside) return;
      const G = gait(flat(585, 300, L.F0, L.F0, 6), X.da1, X.hall1, tw, { dir: -1, h: 98, bob: 5, lift: 12, par: 1 });
      thin(g, G.hip[0], slim(tw, X.hall1 - 0.05, X.hall1, X.hall1 + 0.06), () => side(g, LK, G, { lean: 0.24, hN: { at: reach(-0.8 * G.c + 0.3, 1.4, 0.24), pose: 'loose' }, hF: { at: reach(0.8 * G.c + 0.3, 1.4, 0.24), pose: 'loose' }, head: { rot: 0.18 } }));
    } else if (tw < X.out1) {                                       // out into the snow
      if (inside) return;
      const G = gait(flat(296, 672, 1506, 1588, 7), X.hall1, X.out1, tw, { dir: 1, h: 99, bob: 6, lift: 13, par: 0 }); G.s = lerp(1, 1.05, clamp((tw - X.hall1) / 0.7));
      const kx = lerp(1, 0.58, sstep(X.out1 - 0.10, X.out1, tw)) * slim(tw, X.hall1 - 0.05, X.hall1, X.hall1 + 0.06), px = G.hip[0]; g.save(); g.translate(px, 0); g.scale(kx, 1); g.translate(-px, 0);       // he starts to swing round to us before he's stopped
      side(g, LK, G, { lean: 0.26, hN: { at: reach(-0.85 * G.c + 0.35, 1.5, 0.26), pose: 'open' }, hF: { at: reach(0.85 * G.c + 0.5, 1.5, 0.26), pose: 'open' }, head: { rot: 0.12, op: 0.5, brow: 0.6 } });
      g.restore();
    } else if (tw < X.cuffed) {
      if (inside) return;
      pleading(g, tw);
    }
  }
  const chat = (t) => 0.12 + 0.5 * Math.max(0, Math.sin(t * 12.3)) * (0.55 + 0.45 * Math.sin(t * 3.1));                    // a mouth going without words
  // behind the car: he pulls up with his hands in the air, lays one on his own chest (I live here), then swings round to the officer and points up
  // at the window he came from (he's still up there). From there on you have him in profile, telling her, never still, for the whole of the pick:
  // blue, and grey on top. The film says what he was saying only in the replay. His face is at the car's window, when it's too late
  function pleading(g, tw) {
    const u = tw - E.out1, br = Math.sin(tw * 8.2) * 2.6, x0 = 627, y0 = 1592, TURN = 0.88;
    const sq = (k, f) => { g.save(); g.translate(x0, 0); g.scale(k, 1); g.translate(-x0, 0); f(); g.restore(); };
    if (u < TURN) {                                                                // facing us: hands up, then a hand on his chest, twice
      const up = mj(clamp(u / 0.15)), me = mj(clamp((u - 0.24) / 0.14)), pat = me * Math.max(0, Math.sin((u - 0.34) * TAU * 3.4)) * 13;
      sq(Math.min(0.58 + 0.42 * sstep(-0.02, 0.10, u), lerp(1, 0.62, sstep(TURN - 0.09, TURN, u))), () => { g.save(); g.translate(x0 - 4, y0 - 712 * S * 1.06 + br * 0.3); g.scale(S * 1.06, S * 1.06); P.manFront(g, P.LOOK.old, { legs: true,
        aL: { at: [lerp(-168, -206, me), lerp(lerp(-20, -70, up), 6 + br * 3, me)], pose: 'open', rot: lerp(-1.75, -2.55, me), side: -1, fl: 1, over: true },
        aR: { at: me < 0.5 ? [lerp(150, 92, me * 2), lerp(lerp(-20, -60, up), 34, me * 2)] : [lerp(92, 44 + pat, me * 2 - 1), lerp(34, 92, me * 2 - 1)], pose: me > 0.5 ? 'flat' : 'open', rot: me > 0.5 ? -2.86 : -1.45, side: me > 0.5 ? -1 : 1, fl: me > 0.5 ? 1 : -1, over: true },
        head: { op: lerp(0.3, chat(tw) * 0.9 + 0.1, me), brow: 0.6, sad: 0.8, look: [-8, 2], turn: lerp(lerp(-0.4, -1.2, up), -1.0, me), rot: -0.06 + 0.03 * Math.sin(tw * 9), y: 6 } }); g.restore(); });
      return;
    }
    const v = u - TURN, P0 = 2.3, p = (v % P0) / P0;
    const pt = key(p, [[0, 0], [0.07, 1], [0.44, 1], [0.54, 0], [1, 0]]), me = key(p, [[0, 0], [0.62, 0], [0.70, 1], [0.86, 1], [0.94, 0], [1, 0]]);
    const jab = pt * Math.max(0, Math.sin((p - 0.05) * P0 * TAU * 1.9)) * 22, pat = me * Math.max(0, Math.sin((p - 0.68) * P0 * TAU * 2.8)) * 12;
    const wave = Math.sin(tw * 7.3) * 14 * (1 - pt) * (1 - me), ln = 0.13 + 0.05 * Math.sin(tw * 2.3) - 0.10 * pt - 0.05 * me;                  // he leans in as he talks
    const F = [lerp(lerp(168, 176, me), 104 + jab * 0.42, pt), lerp(lerp(-262 + wave * 0.8, -150, me), -462 - jab * 0.9, pt)], fr = lerp(lerp(-0.55, 0.1, me), -1.15, pt);
    const N0 = [lerp(196, 172, pt), -214 + wave * 1.3 - 10 * pt], Nh = [lerp(N0[0], 74 + pat, me), lerp(N0[1], -196, me)];
    sq(lerp(0.62, 1, mj(clamp(v / 0.10))), () => {
      side(g, P.LOOK.old, { hip: [x0, y0 - 103 * 1.05 + br * 0.3], dir: -1, s: 1.05, near: { foot: [-30, 103 / S - 44], rot: 0 }, far: { foot: [44, 103 / S - 44], rot: 0 } }, {
        lean: ln, hF: { at: F, pose: pt > 0.5 ? 'point' : 'open', rot: fr, side: 1, fl: 1 }, hN: { at: Nh, pose: me > 0.5 ? 'flat' : 'open', rot: me > 0.5 ? -0.55 : -0.25, side: 1, fl: me > 0.5 ? 1 : -1 },
        head: { op: chat(tw) * 0.9, brow: 0.5 + 0.4 * pt, rot: lerp(0.02 + 0.05 * Math.sin(tw * 4.4) + 0.05 * me, -0.34, pt), look: 3 * (1 - pt) } });
    });
  }

  // ------------------------------------------------------------------ the officer, on our side of the car
  function mouthFor(t, pid) { for (const w of words(pid)) if (t >= w.t0 && t < w.t1) { const u = (t - w.t0) / (w.t1 - w.t0); return 0.15 + 0.5 * Math.sin(u * Math.PI) * (0.7 + 0.3 * Math.sin(w.t0 * 13)); } return 0; }
  function officer(g, tw, t, o = {}) {
    const c0 = E.out1 - 0.66, c1 = E.out1 + 0.04; if (tw < c0) return;            // she hurries in from the left as he comes out of the door
    const w = clamp((tw - c0) / (c1 - c0)), go = 1 - Math.pow(1 - w, 1.6), st = Math.sin(w * Math.PI * 3.5), mv = 1 - sstep(0.7, 1, w), x = lerp(40, 388, go), y = 1846 - Math.abs(st) * 8 * mv, s = 0.41, br = Math.sin(tw * 1.7) * 1.2;
    const pk = mj(clamp((tw - T.pick + 0.06) / 0.24)), turnUp = mj(clamp((tw - (T.ask - 0.30)) / 0.42));                     // she looks from him up to you
    const gl = key(tw, [[T.pick + 0.10, 0], [T.pick + 0.32, 1], [T.pick + 0.58, 1], [T.pick + 0.82, 0]]);      // and once back at him before she asks you again
    g.save(); g.translate(x, y); g.rotate(0.07 * mv); g.translate(0, -712 * s); g.scale(s, s);
    P.manFront(g, P.LOOK.cop, {
      legs: true, lift: [Math.max(0, st) * 46 * mv, Math.max(0, -st) * 46 * mv], aL: { at: [-126, 288], pose: 'loose', rot: 1.55 }, aR: { at: [lerp(236, 262, turnUp) - 62 * pk, lerp(64, 92, turnUp) + 26 * pk], pose: 'open', rot: lerp(-0.5, -0.12, turnUp), side: 1, fl: -1 },
      head: { op: o.op ?? 0, look: [lerp(8, 0, turnUp) + 9 * gl, lerp(2, -6, turnUp) + 6 * gl], turn: lerp(0.8, 0, turnUp) + 0.75 * gl, brow: 0.35 * turnUp + (o.brow ?? 0), y: -3 * turnUp + br, close: o.close ?? 0 },
    }); g.restore();
  }

  const driver = (g) => { g.save(); g.translate(-44, -128); g.scale(0.205, 0.205); P.manFront(g, P.LOOK.cop, { head: { turn: -1.15, look: [-9, 1], brow: 0 } }); g.restore(); };      // the same officer, at the wheel as she takes him away
  // breath in the cold: a puff that leaves the mouth, swells and thins. times = when each one starts (world clock), dir = the way he faces
  function breath(g, x, y, tw, times0, dir, s = 1) {
    for (const t0 of times0) { const a = (tw - t0) / 1.05; if (a <= 0 || a >= 1) continue; const k = 1 - Math.pow(1 - a, 2);
      g.save(); g.translate(x + dir * (8 + 40 * k) * s, y - 15 * k * s); g.scale(s, s); g.globalAlpha *= 0.62 * Math.sin(Math.PI * Math.min(1, a * 1.6 + 0.12)) * (1 - a * 0.75); g.fillStyle = '#ffffff'; for (const [dx, dy, r] of [[0, 0, 7], [dir * 9, -4, 6], [-dir * 6, -5, 5]]) { ell(g, dx * (0.6 + k), dy * (0.6 + k), r * (0.7 + 1.5 * k), r * (0.6 + 1.2 * k)); g.fill(); } g.restore(); }
  }
  const every = (t0, t1, d) => { const a = []; for (let t = t0; t < t1; t += d) a.push(t); return a; };

  // ------------------------------------------------------------------ the world at tw
  // o: glass (0 wall .. 1 glass; o.wipe = the wipe's height), seat (who's in the car's back), carX, noCop, t (film time, for her mouth), who
  const PRINTS = (() => { const F = flat(296, 672, 1506, 1588, 7), out = []; for (let i = 1; i < F.length; i++) out.push([F[i][0], F[i][1] + (i % 2 ? 4 : -4), 0.22, false]); return out; })();
  function world(g, tw, o = {}) {
    times(); const X = E; X.cuffed = o.cuffed ?? 1e9;
    L.light(null); L.sky(g, tw); L.light('shade'); L.neighbours(g); L.light(null);
    const strain = tw < X.crack ? sstep(0.45, 0.8, heaveAt(tw)) : 0, rattle = strain * Math.sin(tw * 95) * 2.4;
    const door = clamp((tw - X.crack) / 0.09), porch = sstep(X.crack + 0.02, X.crack + 0.12, tw), kick = tw < X.bang - 0.03 ? 0 : clamp((tw - X.bang + 0.03) / 0.06) * (1 - 0.10 * Math.max(0, jolt(tw, X.bang + 0.03, 6, 7)));
    g.save(); g.beginPath(); g.rect(L.X0, L.TOP, L.X1 - L.X0, L.F0 - L.TOP + 18); g.clip();
    L.rooms(g, { wall: (o.glass ?? 0) > 0.70 ? 0 : 1, lit: o.lit });                       // the glass reaches the front door at 0.70
    if (!o.noMen) burglar(g, tw, true);
    L.innerDoor(g, kick);
    if (o.mid) o.mid(g);
    if (!o.noMen) oldMan(g, tw, true);
    L.rail(g, false); L.rail(g, true);
    if (o.men) o.men(g);
    L.bench(g);
    { const fa = 1 - clamp((o.glass ?? 0) * 1.4); if (fa > 0.01) { g.save(); g.globalAlpha *= fa; L.curtain(g, o.curtain ?? 0); if (o.fingers) for (let i = 0; i < 4; i++) { R(g, o.fingers - 5, 707 + i * 5.6, 15.5 * (o.grip ?? 1), 5.4, 2.7 * Math.min(1, (o.grip ?? 1) * 2)); ink(g, i % 2 ? '#2f323d' : '#383c49', { ts: 0.4 }); } g.restore(); } }
    saucer(g, tw >= X.up && tw < X.cup);
    if (tw >= X.in5) { const d = clamp((tw - X.in5 - 0.05) / 0.05); g.save(); g.translate(PROP[0], PROP[1] + 22 * d * d); g.scale(-S, S); bar(PROP[2])(g); g.restore(); }        // the burglar's crowbar, propped against the window's side: it slips the last inch as he lets go, and there it stays
    // the cat, on the sill in the other pane. It startles at the crack, then watches whoever is in the room
    const boo = jolt(tw, X.crack + 0.05, 3, 5), inR = key(tw, [[X.walk0, 0], [X.walk0 + 0.4, 1]]);
    const ct = o.catT ?? tw;
    g.save(); g.translate(336, L.WT.y + L.WT.h + 1); g.scale(0.27, 0.27); P.cat(g, { look: o.catLook ?? lerp(-0.25, 0.9, inR), tail: Math.sin(ct * 1.6) * 0.7, ear: o.catEar ?? Math.max(0, boo) + inR * 0.3, blink: o.catBlink ?? (Math.abs((ct % 3.7) - 3.4) < 0.07 ? 1 : 0), pup: o.catPup }); g.restore();
    g.restore();
    const glass = o.glass ?? 0; L.light('shade');
    if (glass > 0 && glass < 1) {
      const yw = lerp(L.TOP - 160, L.F0 + 60, glass);
      g.save(); g.beginPath(); g.rect(-900, -900, 2900, yw + 900); g.clip(); L.front(g, { wall: 0, door, porch }); g.restore();
      g.save(); g.beginPath(); g.rect(-900, yw, 2900, 2600); g.clip(); L.front(g, { wall: 1, door, porch }); g.restore();
      pen(g, 'rgba(255,255,255,0.95)', 7); g.beginPath(); g.moveTo(L.X0 - 30, yw); g.lineTo(L.X1 + 30, yw); g.stroke();
    } else L.front(g, { wall: glass >= 1 ? 0 : 1, door, porch, noTop: o.noTop, rattle, lit: o.lit });
    L.light('snow');
    // a little snow sifts off the porch at each heave, then all of it at the crack
    for (let i = 0; i < 12; i++) { const t0 = (i < 5 ? 0.56 : E.crack - 0.22) + (i % 5) * 0.035, f = tw - t0; if (f > 0 && f < 0.7) { ell(g, 226 + (i * 47) % 206, 1190 + 620 * f * f, 5.5, 4.6); g.fillStyle = `rgba(255,255,255,${1 - sstep(0.5, 0.7, f)})`; g.fill(); } }
    // the porch's snow falling
    const fall = tw - X.crack - 0.02; if (fall > 0 && fall < 0.62) { for (let i = 0; i < 9; i++) { const x = 212 + i * 29, y = 1184 + 1400 * fall * fall * (0.8 + (i * 37 % 10) / 26), r = 16 + (i * 53) % 14; if (y < 1520) { ell(g, x + (i % 3 - 1) * 14 * fall, y, r, r * 0.8); ink(g, '#ffffff', { tx: 0 }); } } }
    // the kick shakes the house: snow comes off the ledges and the roof's edge
    const kf = tw - X.bang - 0.03; if (!(o.glass > 0) && kf > 0 && kf < 0.75) for (let i = 0; i < 18; i++) { const [x0, w, y0] = i < 7 ? [580, 290, 1070] : i < 12 ? [170, 280, 828] : [470, 440, 596], y = y0 + 760 * Math.pow(Math.max(0, kf - (i * 37 % 10) * 0.012), 2), q = 5 + (i * 53) % 7; ell(g, x0 + (i * 97 % 100) / 100 * w, y, q, q * 0.85); g.fillStyle = `rgba(255,255,255,${1 - sstep(0.5, 0.75, kf)})`; g.fill(); }
    const n = PRINTS.length, seen = clamp((tw - X.hall1) / (X.out1 - X.hall1)) * n;
    L.ground(g, tw, { door, prints: PRINTS.slice(0, Math.floor(seen)) });
    if (fall > 0.35) { for (let i = 0; i < 5; i++) { ell(g, 226 + i * 52, 1522 + (i % 2) * 6, 34, 9); g.fillStyle = '#ffffff'; g.fill(); } }
    if (L.LOW() && !o.noMen) { if (tw < X.in2) L.longShadow(g, lerp(486, 372, clamp((tw - X.in1) / (X.in2 - X.in1))), 1516, 24, 108, 1 - sstep(X.in1 + 0.10, X.in2, tw)); else if (tw > X.hall1 + 0.10 && tw < X.cuffed) { const w = clamp((tw - X.hall1) / (X.out1 - X.hall1)); L.longShadow(g, lerp(318, 627, w), lerp(1512, 1590, w), 24, 118); } }
    L.light('out'); if (o.slipper) L.slipper(g, 562, 1600, 0.62);
    if (!o.noMen && L.LOW() && tw < X.in2) { const a = D.TEX.a; D.TEX.a = 0; L.light('rim'); g.save(); g.translate(-3.4, -2.6); burglar(g, tw, false); g.restore(); L.light('out'); D.TEX.a = a; }              // the porch lamp on his edges
    if (!o.noMen) burglar(g, tw, false);
    if (!(glass > 0)) L.porchLight(g, 1 - sstep(X.in2 - 0.14, X.in2 + 0.16, tw));
    if (!o.noMen && tw < X.crack + 1.2) breath(g, 454, 1336, tw, [0.05 - 0.4, 0.92, X.crack + 0.02], -1, 0.9);
    if (!o.noMen) oldMan(g, tw, false);
    if (!o.noMen && tw > X.out1 && tw < X.cuffed) breath(g, 592, 1403, tw, every(X.out1 + 0.98, tw, 0.74), -1, 0.9);                      // from when he's turned to her
    if (o.outside) o.outside(g);
    // the police car
    if (tw > X.car0 && o.car !== false) {
      const u = clamp((tw - X.car0) / (X.car1 - X.car0)), cx = o.carX ?? lerp(1640, 706, 1 - Math.pow(1 - u, 3));
      L.car(g, cx, 1722, 1, { driver: o.carX != null ? driver : null, t: tw, roll: cx / 50, name: o.carName, bob: o.carX != null ? Math.sin(tw * 21) * 1.2 : jolt(tw, X.car1 - 0.12, 4, 6) * 4, seat: o.seat });
    }
    if (!o.noCop) { if (L.LOW() && tw > X.out1 - 0.2) L.longShadow(g, 388, 1842, 44, 190); officer(g, tw, o.t ?? tw, o.cop); }
    L.light(null);
  }

  // a soft background: drawn sharp at half size on a canvas of its own, then laid down blurred once (a filter on every stroke cost seconds a frame)
  let OFF = null;
  function soft(g, px, draw) {
    if (!OFF) { const c = document.createElement('canvas'); c.width = W / 2; c.height = H / 2; OFF = c.getContext('2d'); }
    const q = OFF; q.reset(); const st = q.setTransform.bind(q); q.setTransform = (a, b, c, d, e, f) => st(a / 2, b / 2, c / 2, d / 2, e / 2, f / 2);
    draw(q); q.setTransform = st; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${px}px)`; g.drawImage(q.canvas, -px, -px, W + 2 * px, H + 2 * px); g.restore();
  }
  // ------------------------------------------------------------------ cameras and overlays
  function spline(t, K0, mono) {                                    // a smooth path through [t, ...values] keys (cubic, no stops at the keys). mono: never past a key and back
    const n = K0.length; if (t <= K0[0][0]) return K0[0].slice(1); if (t >= K0[n - 1][0]) return K0[n - 1].slice(1);
    let i = 0; while (t > K0[i + 1][0]) i++;
    const a = K0[i], b = K0[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, p = K0[i - 1] || null, q = K0[i + 2] || null;
    return a.slice(1).map((v, k) => { const d = (x, y) => (y[k + 1] - x[k + 1]) / (y[0] - x[0]), m = d(a, b), lim = (s, e) => mono ? (m * e <= 0 ? 0 : Math.sign(s) * Math.min(Math.abs(s), 3 * Math.abs(m), 3 * Math.abs(e))) : s, m0 = p ? lim((d(p, a) * h + m * (a[0] - p[0])) / (b[0] - p[0]), d(p, a)) : 0, m1 = q ? lim((m * (q[0] - b[0]) + d(b, q) * h) / (q[0] - a[0]), d(b, q)) : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[k + 1] + (u3 - u2) * h * m1; });
  }
  const cam = (g, [x, y, z], sx = 0, sy = 0, ty = 960) => g.setTransform(z, 0, 0, z, 540 - z * x + sx, ty - z * y + sy);
  const flatT = (g) => g.setTransform(1, 0, 0, 1, 0, 0);
  function shake(t, t0, amp) { const a = amp * Math.exp(-Math.max(0, t - t0) * 9) * sstep(t0 - 1 / 30, t0 + 1 / 60, t); if (a < 0.2) return [0, 0]; const k = Math.round(t * 30); return [Math.sin(k * 12.9898) * a, Math.cos(k * 78.233) * a]; }
  const OUT = { stroke: NAVY, sw: 0.14, shadow: 'rgba(19,33,58,0.35)', sy: 8 }, OUTS = { stroke: NAVY, sw: 0.16, shadow: 'rgba(19,33,58,0.35)', sy: 6 };
  function wordsLine(g, t, list, x, y, size, color, o = {}) {       // big type, each word landing on the voice's own word: [[word, time, colour?], ...]
    g.save(); g.font = D.font(size, o.kind || 'cond'); const sp = g.measureText(' ').width, ws = list.map(([w]) => g.measureText(w).width); g.restore();
    const total = ws.reduce((a, b) => a + b, 0) + sp * (list.length - 1), k = o.fit && total > o.fit ? o.fit / total : 1;
    let cx = o.align === 'left' ? x : x - total * k / 2;
    list.forEach(([w, t0, col], i) => { if (t >= t0) { const u = clamp((t - t0) / 0.16); txt(g, w, cx, y + (1 - mj(u)) * 16 * k, size * k, col || color, { ...o, fit: undefined, align: 'left', a: (o.a ?? 1) * sstep(0, 1, u) }); } cx += (ws[i] + sp) * k; });
  }
  function ring(g, x, y, r, k, col, lw) {
    pen(g, 'rgba(19,33,58,0.85)', lw + 9); ell(g, x, y, r, r); g.stroke(); pen(g, CREAM, lw); ell(g, x, y, r, r); g.stroke();
    if (k > 0) { pen(g, col, lw); g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); }
  }
  function card(g, x, y, w, h, o = {}) {                            // a cut-paper card
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(o.rot ?? 0); g.scale(o.s ?? 1, o.s ?? 1); g.translate(-w / 2, -h / 2);
    R(g, 8, 13, w, h, 30); g.fillStyle = 'rgba(19,33,58,0.32)'; g.fill(); R(g, 0, 0, w, h, 30); ink(g, o.col || CREAM, { ts: 1.6, td: 0.35 }); pen(g, NAVY, 8); g.stroke();
    if (o.draw) o.draw(g, w, h); g.restore();
  }
  const chip = (g, s, x, y, o = {}) => { g.save(); g.font = D.font(o.size ?? 46, 'semi'); const w = g.measureText(s).width + 44; g.globalAlpha *= o.a ?? 1; const x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x; if (o.s) { const cy = y + (o.size ?? 46) * 0.71; g.translate(x0 + w / 2, cy); g.scale(o.s, o.s); g.translate(-x0 - w / 2, -cy); } R(g, x0, y, w, (o.size ?? 46) * 1.42, 14); g.fillStyle = o.col || NAVY; g.fill(); txt(g, s, x0 + w / 2, y + (o.size ?? 46) * 1.06, o.size ?? 46, o.ink || CREAM, { align: 'center', kind: 'semi' }); g.restore(); return w; };

  const tagYes = (g, a = 1, s) => { if (a > 0) chip(g, 'IF YOU SAID YES', 509, 279, { align: 'center', size: 92, a, s }); };       // the branch we're in, for whoever said NO

  // your right hand and your phone, already on the call (screen px)
  function phoneHand(g, t, dy) {
    g.save(); g.translate(874, 1604 + dy); g.scale(0.94, 0.94); g.rotate(-0.08); const sk = '#bd8259', skD = '#955f3d', sl = '#7b4f9e', slD = '#5c3879';
    tube(g, [[190, 560], [160, 330], [118, 176]], 220, 196, 160); ink(g, sl, { ts: 1.4 }); g.save(); g.translate(120, 182); g.rotate(-0.25); R(g, -92, -34, 178, 62, 20); ink(g, slD, { ts: 1.2 }); g.restore();
    blob(g, [[-20, 170], [60, 190], [150, 130], [150, 10], [110, -60], [60, -20], [-10, 60]], 0.7); ink(g, sk, { ts: 1.2 });                                    // the palm behind it
    if (L.LOW()) L.light(null);                                      // the phone has its own light
    R(g, -124, -226, 224, 402, 34); ink(g, '#20242e', { ts: 1.2 }); R(g, -110, -210, 196, 370, 22); g.fillStyle = lg(g, 0, -210, 0, 160, [0, '#1c6f66'], [1, '#123c4a']); g.fill();
    txt(g, 'POLICE', -12, -118, 50, '#ffffff', { align: 'center', kind: 'semi' }); const s = 134 + Math.floor(t); txt(g, `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, -12, -66, 36, 'rgba(255,255,255,0.85)', { align: 'center', kind: 'semi', bg: true });
    ell(g, -12, 96, 36, 36); ink(g, '#e2352b', { tx: 0 }); g.save(); g.translate(-12, 98); g.rotate(0); pen(g, '#ffffff', 11); g.beginPath(); g.arc(0, 16, 24, Math.PI * 1.22, Math.PI * 1.78); g.stroke(); g.restore();
    L.light('near'); for (let i = 0; i < 4; i++) { R(g, -146, -96 + i * 58, 52, 46, 22); ink(g, i % 2 ? sk : '#c88d63', { ts: 0.8 }); }                                              // fingertips round the far edge
    tube(g, [[146, 96], [132, 10], [92, -74]], 74, 60, 46); ink(g, '#c88d63', { ts: 1 }); ell(g, 90, -76, 15, 20, -0.4); g.fillStyle = 'rgba(255,226,205,0.75)'; g.fill();   // the thumb along the near edge
    g.restore();
  }
  function title(g, t, gone = 0) {
    const out = Math.max(gone, sstep(times().crack + 0.12, times().crack + 0.36, t)); if (out >= 1) return;
    g.save(); g.translate(0, -out * 14); fade(g, 1 - out, (q) => { txt(q, 'YOU’RE THE', 82, 360, 92, '#ffffff', OUTS); txt(q, 'ONLY WITNESS', 76, 495, 150, SUN, OUT); }); g.restore();
  }

  // ------------------------------------------------------------------ the shots
  // one shot from frame 0 to the end of the pick: the house, up the stairs, down the stairs, the street
  const quiet = (z) => { if (L.LOW()) D.brush(1, lerp(0.08, 0.58, clamp((z - 1.15) / 1.9))); };              // in the wide shots the chalk goes quiet: at phone size it only looks like smudges
  function camFirst(t) {
    const TT = times(), X = E;
    return spline(t, [[0, 540, 1018, 1.16], [TT.crack - 0.10, 530, 1014, 1.19], [TT.crack + 0.34, 566, 1108, 1.44], [X.a0 + 0.30, 706, 1176, 2.35], [X.a1, 742, 1046, 2.55], [TT.clink - 0.02, 726, 914, 2.90], [TT.go, 716, 904, 3.08], [X.b1 - 0.35, 668, 886, 2.80], [X.b1 + 0.06, 612, 866, 2.18], [TT.bang + 0.08, 594, 856, 2.06], [TT.bang + 0.42, 606, 864, 2.20],
      [X.db0 + 0.22, 690, 930, 2.65], [X.db1, 744, 1046, 2.85], [X.da0 + 0.26, 724, 1198, 2.78], [X.da1, 612, 1322, 2.22], [X.hall1 + 0.10, 484, 1394, 1.98], [X.out1 - 0.12, 566, 1434, 2.12], [X.out1 + 0.42, 532, 1440, 2.48], [TT.ask, 528, 1443, 2.62], [TT.pick + 0.2, 529, 1445, 2.70], [TT.ringEnd + 0.4, 530, 1441, 2.78]]);
  }
  // the first shot's picture at world time tw, through any camera. gone: how far your sill, your phone and the title have left (0..1)
  function street(g, tw, cm, o = {}) {
    const TT = times(); cam(g, cm, o.sx ?? 0, o.sy ?? 0); quiet(cm[2]);
    world(g, tw, { t: tw, lit: lerp(0.5, 1, sstep(TT.crack + 0.02, TT.crack + 0.5, tw)), cop: o.cop });
    flatT(g);
    const dn = Math.max(o.gone ?? 0, sstep(TT.crack + 0.35, TT.crack + 1.0, tw)); if (dn < 1) { L.light('near'); L.sill(g, dn * 520); phoneHand(g, tw, dn * 700); L.light(null); }
    title(g, tw, o.gone ? sstep(0, 0.45, o.gone) : 0);
  }
  function shotFirst(g, t) {
    const TT = times(), a = shake(t, TT.crack, 13), c = shake(t, TT.bang, 9);
    const blink = Math.abs(((t + 0.3) % 2.9) - 1.4) < 0.06 ? 1 : 0;
    street(g, t, camFirst(t), { sx: a[0] + c[0], sy: a[1] + c[1], cop: { op: mouthFor(t, 'o01') + mouthFor(t, 'o2'), close: t > TT.ask ? blink : 0 } });
    // your job, on the screen from his first step on the stairs until the wall takes him. The voice says it once he's heard the clink, and it beats once with each word
    const j0 = E.a0 + 0.02, j1 = E.b1 - 0.10; if (t > j0 && t < j1 + 0.2) {
      const a = sstep(j0, j0 + 0.14, t) * (1 - sstep(j1, j1 + 0.18, t)), pop = 1 - 0.14 * Math.exp(-(t - j0) * 16), ws = [['DON’T', 0], ['LOSE', 1], ['HIM', 2, SUN]]; g.save(); g.font = D.font(148); const sp = g.measureText(' ').width, w = ws.map(([s]) => g.measureText(s).width), W0 = w[0] + w[1] + w[2] + 2 * sp; g.restore();
      g.save(); g.translate(509, 392); g.scale(pop, pop); let x = -W0 / 2; ws.forEach(([s, i, col], k) => { const u = t - wi('n2b', i) + 0.03, b = 1 + 0.07 * (u > 0 ? Math.min(1, u * 25) * Math.exp(-u * 7) : 0); g.save(); g.translate(x + w[k] / 2, 0); g.scale(b, b); txt(g, s, 0, 52, 148, col || '#ffffff', { ...OUT, align: 'center', a }); g.restore(); x += w[k] + sp; }); g.restore();
    }
    // the kick is behind the wall, so it's written on it, for whoever has the sound off
    const bg = t - TT.bang; if (bg >= -0.01 && bg < 0.60) { const j = shake(t, TT.bang, 10), a = 1 - sstep(0.42, 0.60, bg), z = 1 + 0.30 * Math.exp(-Math.max(0, bg) * 16); const bc = camFirst(TT.bang + 0.05); g.save(); g.translate(540 + bc[2] * (514 - bc[0]) + j[0], 960 + bc[2] * (752 - bc[1]) + j[1]); g.rotate(-0.12); g.scale(z, z); fade(g, a, (q) => { txt(q, 'BANG!', 0, 0, 178, NAVY, { align: 'center', stroke: NAVY, sw: 0.27 }); txt(q, 'BANG!', 0, 0, 178, RED, { align: 'center', stroke: CREAM, sw: 0.13 }); }); g.restore(); }
    // the officer's question, word by word as she asks it, then YES and NO and a ring that runs out
    if (t > TT.ask) {
      const q0 = wi('o01', 3) - 0.04, push = mj(clamp((t - TT.pick + 0.1) / 0.35));                                // it holds, lit, until the cut
      g.save();
      wordsLine(g, t, [['IS', q0], ['THAT', wi('o01', 4) - 0.04], ['HIM?', wi('o01', 5) - 0.04, SUN]], lerp(540, 414, push), 440, lerp(168, 142, push), '#ffffff', OUT);
      if (t > TT.pick) {
        const k = 1 - clamp((t - TT.pick) / (TT.ringEnd - TT.pick)), pop = mj(clamp((t - TT.pick) / 0.26));
        g.save(); g.translate(866, 390); g.scale(pop, pop); ring(g, 0, 0, 58, k, k < 0.24 ? RED : SUN, 17); g.restore();
        for (const [i, s, col] of [[0, 'YES', '#1f8a5b'], [1, 'NO', '#d23a2c']]) { const p2 = mj(clamp((t - TT.pick - 0.05 - i * 0.09) / 0.28)); card(g, i ? 546 : 104, 1286, 392, 232, { s: p2, rot: i ? 0.012 : -0.012, draw: (q, w) => txt(q, s, w / 2, 170, 176, col, { align: 'center' }) }); }
      }
      g.restore();
    }
  }
  // the handcuffs, close on the wrists: blue sleeves, bare hands, her glove shutting the second one. One click, on "yes", and it cuts on the click
  function shotCuffs(g, t) {
    D.brush(0.5, 0.75); const TT = times(), u = t - TT.cuffs, click = TT.click, v = clamp(u / (click - 0.07 - TT.cuffs)), k = lerp(0.62 * Math.pow(v, 1.6), 1, mj(clamp((t - click + 0.07) / 0.07))), kick = jolt(t, click, 7, 9) * 10;
    soft(g, 15, (q) => { cam(q, [560, 1500, 4.2]); L.light('shade'); L.front(q, { wall: 1, door: 1, porch: 1 }); L.light('snow'); L.ground(q, 0); L.light(null); flatT(q); blob(q, [[60, -260, 1], [1020, -260, 1], [1030, 520], [960, 1420, 1], [120, 1420, 1], [50, 520]], 0.6); ink(q, '#2a61c8', { ts: 3 }); q.fillStyle = '#2150b0'; q.fillRect(498, -260, 84, 1680); for (const y of [-70, 260, 590]) { ell(q, 540, y, 28, 28); q.fillStyle = '#a9a48f'; q.fill(); } q.beginPath(); q.rect(100, 1410, 880, 700); ink(q, '#373d4d', { ts: 3 }); });
    flatT(g); const z = 1.02 + 0.07 * v; g.translate(540, 960); g.scale(z, z); g.translate(-540, -960 + kick);
    const LK = P.LOOK.old, BL = P.COL.BLUE, BD = P.COL.BLUED;
    // m: +1 the arm on our left, -1 its mirror. Its forearm comes down from the elbow at his side to the wrist at (540 -/+ 128, 1010)
    const A = 0.80, W = [-128, 1010], at0 = (m, f) => { g.save(); g.translate(540, 0); g.scale(m, 1); f(); g.restore(); };
    const sleeve = (m) => at0(m, () => {
      g.save(); g.translate(W[0], W[1]); g.rotate(A); pen(g, '#6b7688', 46); g.beginPath(); g.ellipse(0, 0, 30, 96, 0, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); g.restore();      // the bracelet's far side
      tube(g, [[-760, 300], [-560, 505], [-330, 750], [-205, 905]], 360, 320, 214); ink(g, m > 0 ? BL : '#2b62cb', { ts: 3 });
      g.save(); g.translate(W[0], W[1]); g.rotate(A);
      R(g, -118, -78, 176, 156, 50); ink(g, LK.skinD, { ts: 2 });                                                                                  // the wrist
      R(g, -232, -126, 128, 252, 34); ink(g, BD, { ts: 2 }); pen(g, 'rgba(140,180,255,0.40)', 9); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-212 + i * 23, -112); g.lineTo(-212 + i * 23, 112); g.stroke(); }
      g.restore();
    });
    const bracelet = (m, k1) => at0(m, () => {                       // its near side; k1: 0 hanging open, 1 shut
      g.save(); g.translate(W[0], W[1]); g.rotate(A); const a0 = -Math.PI * 0.5, a1 = lerp(-Math.PI * 0.12, Math.PI * 0.5, k1);
      pen(g, '#5b6474', 50); g.beginPath(); g.ellipse(0, 0, 30, 96, 0, a0, a1); g.stroke(); pen(g, '#c4ccd8', 32); g.beginPath(); g.ellipse(0, 0, 30, 96, 0, a0, a1); g.stroke(); pen(g, '#eef2f7', 8); g.beginPath(); g.ellipse(-6, 0, 30, 92, 0, a0 + 0.2, a1 - 0.15); g.stroke();
      R(g, -30, -128, 62, 52, 10); ink(g, '#98a3b4', { ts: 1.4 }); ell(g, 2, -102, 9, 12); g.fillStyle = '#4b5466'; g.fill(); g.restore();       // its lock
    });
    const palm = (x, y, rot, fl) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(1, fl); P.handBack(g, LK, 4.0); g.restore(); };
    // one hand hangs; the other lies across its wrist. Two hands, two thumbs
    sleeve(-1); palm(650, 1046, 1.86, -1); bracelet(-1, 1);
    sleeve(1);
    g.save(); g.globalAlpha *= 0.34; g.translate(14, 34); g.save(); g.translate(436, 1042); g.rotate(0.30); blob(g, [[-20, -84], [120, -100], [292, -70], [304, 72], [150, 112], [-20, 86]], 0.7); g.fillStyle = '#3a1c2c'; g.fill(); g.restore(); g.restore();      // the upper hand's shadow
    palm(432, 1036, 0.30, 1); bracelet(1, k);
    // two links between them
    for (const [x, y, r] of [[506, 906, 0.35], [540, 918, 1.57], [574, 906, -0.35]]) { g.save(); g.translate(x, y); g.rotate(r); pen(g, '#5b6474', 20); ell(g, 0, 0, 30, 15); g.stroke(); pen(g, '#c4ccd8', 11); ell(g, 0, 0, 30, 15); g.stroke(); g.restore(); }
    // her glove shutting the second one
    g.save(); tube(g, [[-110, 640], [70, 720], [220, 800]], 250, 220, 180); ink(g, '#25395f', { ts: 3 }); g.save(); g.translate(268, 836); g.rotate(0.59); g.scale(4.0, 4.0); P.hand(g, P.LOOK.cop, 0, 0, 0, 'grip', { fl: 1 }); g.restore(); g.restore();
    flatT(g); tagYes(g);
  }
  // his window, framed the same whoever is standing in it: the old man, the burglar, the curtain
  const M = [312, 725, 3.40];
  // from one camera to another in a straight line on the screen, the zoom at an even pace
  const zoomTo = (A, B, k) => { const z = Math.exp(lerp(Math.log(A[2]), Math.log(B[2]), k)), q = Math.abs(A[2] - B[2]) < 1e-6 ? 1 - k : (1 / z - 1 / B[2]) / (1 / A[2] - 1 / B[2]); return [lerp(B[0], A[0], q), lerp(B[1], A[1], q), z]; };
  // a tape running back: bands of the picture torn sideways, lines of noise, and the two arrows. k: how hard it runs (0..1)
  function tape(g, t, k, arrows = k) {
    if (k <= 0.01 && arrows <= 0.01) return;
    const f = Math.round(t * 30), h = (i) => { const v = Math.sin(i * 127.1 + f * 311.7) * 43758.5453; return v - Math.floor(v); }, cv = g.canvas, q = cv.width / W;
    flatT(g);
    if (k > 0.01) {
      for (let i = 0; i < 9; i++) { const y = h(i) * H, hh = 26 + 92 * h(i + 20), dx = (h(i + 40) - 0.5) * 150 * k; g.drawImage(cv, 0, y * q, cv.width, hh * q, dx, y, W, hh); }
      g.fillStyle = `rgba(255,255,255,${0.10 * k})`; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 7; i++) { const y = h(i + 60) * H; g.fillStyle = `rgba(255,255,255,${(0.35 + 0.4 * h(i + 70)) * k})`; for (let j = 0; j < 9; j++) g.fillRect(h(i * 9 + j + 80) * W, y + (h(i * 9 + j + 160) - 0.5) * 14, 40 + 240 * h(i * 9 + j + 240), 5); }
    }
    if (arrows > 0.01) { g.save(); g.globalAlpha *= clamp(arrows); g.translate(540, 1010); const z = 0.86 + 0.14 * clamp(arrows); g.scale(z, z); for (const x of [-196, 4]) { poly(g, [[x, 0], [x + 190, -140], [x + 190, 140]]); g.lineJoin = 'round'; pen(g, NAVY, 44); g.stroke(); g.fillStyle = SUN; g.fill(); pen(g, SUN, 12); g.stroke(); } g.restore(); }
  }
  // the tape runs back to the film's own first frame, title and all, stops on it for a blink, and goes in at his window: him, the cardigan,
  // the mug, the cat. He lives there
  function shotBack(g, t) {
    const TT = times(), r = mj(clamp((t - TT.back) / (TT.f0 - TT.back))), n = Math.max(0, t - TT.f0), k = mj(clamp((t - TT.into) / (TT.home - TT.into))), F = camFirst(0);
    const tw = t < TT.f0 ? lerp(TT.ringEnd, 0, r) : n - 0.55 * Math.max(0, n - 1.1);
    const c = t < TT.f0 ? zoomTo(camFirst(TT.back), F, r) : zoomTo(F, M, k); if (t > TT.home) c[2] *= 1 + 0.02 * (t - TT.home);
    street(g, tw, c, { cop: { op: 0 }, gone: t < TT.into ? 0 : Math.max(1e-6, clamp((t - TT.into) / 0.26)) });
    const run = t < TT.f0 ? 1 - 0.55 * r : 0; tape(g, t, run, clamp((t - TT.back) / 0.07) * (1 - clamp((t - TT.f0 + 0.05) / 0.12)));
    flatT(g);
    wordsLine(g, t, [['HE', wi('n8x', 3) - 0.05], ['LIVES', wi('n8x', 4) - 0.05, SUN], ['THERE.', wi('n8x', 5) - 0.05]], 505, 538, 147, '#ffffff', OUT);
    // and whoever said NO was right: their own card, with a tick on it, under his window
    const nk = clamp((t - TT.no) / 0.16); if (nk > 0) {
      const pop = (u) => (u < 0.6 ? 1.12 * mj(u / 0.6) : lerp(1.12, 1, mj((u - 0.6) / 0.4))); card(g, 345, 1290, 330, 196, { s: pop(nk), rot: 0.012, draw: (q, w) => txt(q, 'NO', w / 2, 146, 152, '#d23a2c', { align: 'center' }) });
      const tk = clamp((t - TT.no - 0.10) / 0.17); if (tk > 0) { g.save(); g.translate(664, 1306); g.rotate(0.05); const z = 1.1 * pop(tk); g.scale(z, z); ell(g, 3, 6, 50, 50); g.fillStyle = 'rgba(19,33,58,0.32)'; g.fill(); ell(g, 0, 0, 48, 48); g.fillStyle = '#1f8a5b'; g.fill(); pen(g, CREAM, 7); g.stroke(); pen(g, '#ffffff', 14); g.beginPath(); g.moveTo(-21, 1); g.lineTo(-6, 17); g.lineTo(22, -16); g.stroke(); g.restore(); }
    }
  }
  // they believed you: close on the car's back window as it pulls away, him shouting for help through the glass. Then the empty street, his open
  // door, his slipper. He's cuffed behind his back, so it's only his face at the glass, and his breath on the pane in front of his mouth
  const seatMan = (tw) => (g) => { const sh = Math.max(0, Math.sin(tw * 11.5)); g.save(); g.translate(112 + Math.sin(tw * 5.1) * 1.8, -140 - 2 * sh); g.rotate(0.035 * Math.sin(tw * 3.7)); g.scale(0.25, 0.25); P.manFront(g, P.LOOK.old, { head: { op: 0.50 + 0.60 * sh, plead: 1, look: [-0.5, 0.5], turn: 0, y: 4 } }); g.restore(); for (const [dx, dy, rx, ry, a] of [[-1, 5, 24, 12, 0.10], [1, 6, 15, 7.5, 0.07]]) { ell(g, 112 + dx, -141 + dy, rx * (0.72 + 0.35 * sh), ry * (0.72 + 0.35 * sh)); g.fillStyle = `rgba(235,243,255,${a})`; g.fill(); } };
  function shotAway(g, t) {
    const TT = times(), u = t - TT.drive, tw = E.cop1 + 9 + u, cx = 706 - 1350 * Math.pow(Math.max(0, u - 0.30) / 1.78, 2);
    const c = spline(t, [[TT.drive, 822, 1566, 4.90], [TT.drive + 0.60, 804, 1562, 4.45], [TT.still - 0.42, 590, 1458, 2.45], [TT.still + 0.30, 462, 1404, 2.12], [TT.glass, 470, 1402, 2.24]]);
    quiet(c[2]); cam(g, c); world(g, tw, { cuffed: 0, slipper: true, carX: cx, carName: false, seat: seatMan(tw), noCop: true, car: cx > -560 });
    flatT(g);
    const a = 1 - sstep(en('nb') + 0.08, en('nb') + 0.24, t), w0 = ix('nb', 'they'); tagYes(g, a);
    wordsLine(g, t, [['THEY', wi('nb', w0) - 0.05]], 512, 528, 116, '#ffffff', { ...OUTS, a }); wordsLine(g, t, [['BELIEVED', wi('nb', w0 + 1) - 0.05], ['YOU.', wi('nb', w0 + 2) - 0.05, SUN]], 512, 664, 146, '#ffffff', { ...OUT, a });
    wordsLine(g, t, [['SO', wi('nw', 0) - 0.05], ['WHERE’S', wi('nw', 1) - 0.05]], 506, 440, 141, '#ffffff', OUT); wordsLine(g, t, [['THE', wi('nw', 2) - 0.05], ['BURGLAR?', wi('nw', 3) - 0.05]], 506, 594, 158, SUN, OUT);
  }
  // the replay, at speed, without a word: the tape again, the wall turns to glass, the last stairs, the kick, the old man out behind his back.
  // The camera lets the old man go and stays with the burglar, in and up to the window, till the wall is back and the picture is the one you had
  const KS = 0.50, KV = 1.12, KW = 0.1 * 0.07 + KS * (KV - 0.07);                        // after the kick the world runs at about half speed for a second (the first two frames all but stand still), then at its own
  function twReplay(t) {
    const TT = times(), b = E.bang, u = t - TT.glass, v = t - TT.kick, R = 0.50, w0 = E.go - 0.04;
    if (u < R) return lerp(b + 7.5, w0, mj(u / R));
    if (v < 0) return lerp(w0, b, (u - R) / (TT.kick - TT.glass - R));
    return b + (v < KV ? 0.1 * Math.min(v, 0.07) + KS * Math.max(0, v - 0.07) : KW + v - KV);
  }
  // what the kick throws: splinters off the latch, out fast and then hanging in the air, and the strokes of the blow
  const SPLINTERS = (() => { const r = C.mulberry32(924), a = []; for (let i = 0; i < 17; i++) a.push([Math.PI * (i % 5 === 4 ? 0 : 1) + (r() - 0.5) * 2.5, 30 + r() * 78, 4 + r() * 7, r() * TAU, (r() - 0.5) * 6, i % 2 ? '#c98a4c' : '#7b4526']); return a; })();
  function burst(g, u, k) {
    const out = 1 - Math.exp(-Math.max(0, u) / 0.15); g.save(); g.globalAlpha *= k;
    for (const [an, d, l, r0, w, col] of SPLINTERS) { const q = d * (0.12 + 0.88 * out) + u * 2.6 * d / 60; g.save(); g.translate(503 + Math.cos(an) * q, Math.min(875, 778 + Math.sin(an) * q * 0.9 + 190 * u * u)); g.rotate(r0 + w * out + 0.25 * u * Math.sign(w)); poly(g, [[-l, -1.9], [l, 0], [-l * 0.8, 2.3]]); g.fillStyle = col; g.fill(); g.restore(); }
    const f = 1 - sstep(0.30, 0.75, u); if (f > 0) { pen(g, `rgba(255,255,255,${f})`, 4.6); for (const an of [-1.9, -1.25, -0.55, 0.55, 1.25, 1.9]) { const a0 = 15 + 9 * out, a1 = 22 + 24 * out; g.beginPath(); g.moveTo(507 + Math.cos(an) * a0, 797 + Math.sin(an) * a0); g.lineTo(507 + Math.cos(an) * a1, 797 + Math.sin(an) * a1); g.stroke(); } }
    g.restore();
  }
  function shotGlass(g, t) {
    const TT = times(), tw = twReplay(t), u = t - TT.glass, v = t - TT.kick, a = shake(t, TT.kick, 15), K0 = TT.kick;
    const c = spline(t, [[TT.glass, 470, 1402, 2.24], [TT.glass + 0.28, 505, 1140, 1.72], [TT.glass + 0.60, 566, 890, 1.74], [K0 - 0.45, 540, 800, 2.34], [K0 - 0.05, 514, 757, 2.84], [K0 + 0.22, 508, 752, 2.98], [K0 + 0.62, 452, 748, 3.04], [K0 + 1.08, 380, 742, 3.14], [K0 + 1.52, 328, 731, 3.32], [TT.same, ...M]]);
    quiet(c[2]); cam(g, c, a[0], a[1]); FLINCH = u < 0.5 ? null : v;                                                // (while the tape runs he's still out in the street)
    const glass = u < 1.5 ? sstep(0.20, 0.60, u) : 1 - sstep(TT.same - 0.62, TT.same - 0.12, t);
    world(g, tw, { mid: v > 0 && v < 1.0 ? (q) => burst(q, v, 1 - sstep(0.55, 0.95, v)) : null, glass, t: 0, catT: v > 0 ? t : undefined, catLook: v > 0 ? key(t, [[K0, 0.9], [K0 + 0.45, 0.9], [K0 + 1.25, -0.25]]) : undefined, catEar: v > 0 && v < 0.8 ? 1 : undefined, noCop: v > 0, car: v > 0 ? false : undefined }); FLINCH = null;
    tape(g, t, u < 0.5 ? 1 - 0.5 * (u / 0.5) : 0, u < 0.5 ? clamp(u / 0.07) : 1 - clamp((u - 0.5) / 0.12)); flatT(g);
  }
  // the same window, the same mug, the same cat, the wrong man. He watches the street and lifts the mug; his eyes come round and stop on you, and the
  // mug stops with them. The camera goes on in until his eyes are all there is: in them, your window, and you with your phone. Then a cut back,
  // and he draws the curtain
  function shotEnd(g, t) {
    const TT = times(), tw = E.cop1 + 14 + (t - TT.same), turn = mj(clamp((t - TT.seen) / 0.36)), close = en('n11') + 0.06, S0 = [270, 670.5];                 // S0: between his eyes
    const sip = 0.62 * mj(clamp((Math.min(t, TT.seen + 0.05) - TT.same - 0.30) / (TT.seen + 0.05 - TT.same - 0.30)));
    if (t < TT.curtain) {
      const zk = [[TT.same, M[2]], [TT.seen, M[2] * 1.03], [at('n11') + 0.02, 4.9], [wi('n11', 1), 7.4], [wi('n11', 2) + 0.12, 14], [wi('n11', 3) + 0.10, 24], [close, 31.5], [TT.curtain, 34.0]];
      const z = Math.exp(spline(t, zk.map(([a, b]) => [a, Math.log(b)]), true)[0]);                                         // only ever closer
      const k = mj(clamp((t - TT.seen - 0.05) / (close - TT.seen - 0.05))), o = [lerp((S0[0] - M[0]) * M[2], 0, k), lerp((S0[1] - M[1]) * M[2], -70, k)];
      D.brushZoom(z, 1.9, L.LOW() ? 0.5 : 0.85); cam(g, [S0[0] - o[0] / z, S0[1] - o[1] / z, z]);
      const inn = sstep(wi('n11', 1), close, t);
      world(g, tw, { cuffed: 0, noMen: true, noCop: true, car: false, slipper: true, catT: t, catLook: lerp(-0.25, 0, turn),
        men: (q) => atWindow(q, P.LOOK.burglar, tw, { ...cupArm(sip, 0, true), head: { iris: 1, mirror: sstep(wi('n11', 1), wi('n11', 2), t), look: [lerp(-8, 0, turn), lerp(6, 0.3, turn)], turn: lerp(-0.7, 0, turn), rot: lerp(-0.05, 0, turn), brow: lerp(-0.4, -0.95, turn), heavy: lerp(0.26, 0.17, turn) + 0.05 * inn } }) });
    } else {
      // he's at the curtain already: a pull, and he's gone behind it, mug and all. The cat stays on your side
      const u = t - TT.curtain, cur = mj(clamp((u - 0.10) / 0.64)), edge = lerp(L.WT.x + L.WT.w - 20, L.WT.x + 14, cur), hx = lerp(353, 268, sstep(0.05, 0.85, cur));
      D.brush(0.5, L.LOW() ? 0.4 : 0.85); cam(g, spline(t, [[TT.curtain, ...M], [TT.curtain + 0.8, 313, 727, 3.46], [TT.end, 318, 733, 3.66]]));
      world(g, tw, { cuffed: 0, noMen: true, noCop: true, car: false, slipper: true, catT: t, catLook: 0, catBlink: u > 1.02 && u < 1.16 ? 1 : 0, curtain: cur, fingers: u < 0.81 ? edge : null, grip: 1 - sstep(0.70, 0.81, u),
        men: (q) => atWindow(q, P.LOOK.burglar, tw, { x: hx, ...cupArm(0.1, 0, true), aR: { at: [(edge - hx) / S - 6, 66], pose: 'grip', rot: -0.15, side: -1, over: true, k: 0.26 }, head: { iris: 1, look: [0, 0.3], brow: -0.95, heavy: 0.2 } }) });
    }
    flatT(g);
  }

  // ------------------------------------------------------------------ for the sound (tools/clock.mjs): the marks, every footfall on the world
  // clock, and where the replay puts them, so a step and its sound can't drift apart
  window.CLOCK = () => {
    times(); const X = E, feet = [];
    const walk = (who, on, F, t0, t1, till = 1e9) => { const n = F.length - 2; for (let j = 1; j <= n; j++) { const w = t0 + (t1 - t0) * j / n; if (w <= till + 1e-6) feet.push({ who, on, w, x: F[j + 1][0] }); } };
    walk('burglar', 'wood', flat(520, 326, 1516, 1510, 5), X.in1 - 0.08, X.in2); walk('burglar', 'wood', flat(300, 580, L.F0, L.F0, 5), X.in2, X.a0);
    walk('burglar', 'stair', UPA, X.a0, X.a1); for (let j = 1; j <= 5; j++) { const u = j / 5, w = u <= US ? X.b0 + (X.stop - X.b0) * (1 - Math.pow(1 - u / US, 1 / 1.25)) : X.go + (X.b1 - X.go) * Math.pow((u - US) / (1 - US), 1 / 1.15); feet.push({ who: 'burglar', on: u <= US ? 'stair' : 'creep', w, x: UPB[j + 1][0] }); }
    walk('burglar', 'wood', flat(580, 330, L.F2, L.F2, 5), X.in3, X.in4); walk('burglar', 'wood', flat(380, 260, L.F2, L.F2, 3), X.in4, X.in5);
    walk('old', 'floor', flat(232, 486, L.F2, L.F2, 6), X.walk0, X.walk1); walk('old', 'tiptoe', flat(420, 582, L.F2, L.F2, 4), X.slip0, X.db0);
    walk('old', 'stair', DNB, X.db0, X.db1); walk('old', 'stair', DNA, X.da0, X.da1); walk('old', 'floor', flat(585, 300, L.F0, L.F0, 6), X.da1, X.hall1); walk('old', 'snow', flat(296, 672, 1506, 1588, 7), X.hall1, X.out1);
    const replay = []; for (let t = T.glass; t < T.same; t += 1 / 120) replay.push([+t.toFixed(4), +twReplay(t).toFixed(4)]);
    return { T, E, feet: feet.sort((a, b) => a.w - b.w), replay };
  };

  // ------------------------------------------------------------------ the film: one canvas, one shot at a time
  C.scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, Sc) { Sc.g = C.canvas(root); },
    run(t, b, Sc) {
      const g = Sc.g, TT = times(); clear(g); D.brush(); D.tone(null); g.save();
      if (t < TT.back) shotFirst(g, t);
      else if (t < TT.cuffs) shotBack(g, t);
      else if (t < TT.drive) shotCuffs(g, t);
      else if (t < TT.glass) shotAway(g, t);
      else if (t < TT.same) shotGlass(g, t);
      else shotEnd(g, t);
      g.restore();
    },
  });

  UI.endcard();
  C.start();
})();
