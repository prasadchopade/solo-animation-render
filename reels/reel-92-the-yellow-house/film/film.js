// Reel 92 · The Yellow House. You're the only witness to a break-in across the street. A man in blue, grey on top, forces the door,
// goes up past the stair windows and behind a wall; a man in blue, grey on top, comes down. It's the old man who lives there.
// One world (place.js, people.js) drawn on a world clock tw. The first pass runs tw = t; the glass replay maps t back onto the same
// clock, so it is the same people on the same steps with the wall gone. Every shot is a camera on that world. Pure function of t.
// 30 fps, no motion blur.
(() => {
  const { W, H, clamp, lerp } = C;
  const K = window.KIT, D = window.D, P = window.P, L = window.L;
  const { words, tb, clear } = K;
  const { TAU, sstep, mj, key, jolt, R, ell, lg, rg, poly, blob, line, ink, pen, txt, tube } = D;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn', '600 semi-condensed 64px Bahn'];
  const NAVY = '#13213a', SUN = '#ffd23f', RED = '#e2301a', CREAM = '#fffaf0', S = 0.25;      // S: a man (1000 units) in the world

  // ------------------------------------------------------------------ the clock, from the placed narration
  const at = (p) => words(p)[0].t0, wi = (p, i) => words(p)[Math.min(i, words(p).length - 1)].t0;
  const en = (p) => { const w = words(p); return w[w.length - 1].t1; };
  let T = null, E = null;
  function times() {
    if (T) return T;
    const crack = en('n01') + 0.30, clink = en('n02') + 0.13, go = at('n2b') - 0.05, bang = en('n2b') + 0.40, pick = en('o01') + 0.18;
    T = {
      crack, clink, go, bang, ask: at('o01') - 0.12, pick, ringEnd: pick + 4.6, cuffs: at('n04') - 0.12, drive: wi('n04', 5) + 0.1,
      still: at('n05') - 0.06, glass: at('n06') - 0.22, freeze: at('n07') - 0.36, thaw: en('n07') + 0.10, run: at('n08') - 0.32, there: wi('n08', 2) + 0.05,
      yes: at('n10') - 0.42, seen: at('n11') - 0.36, curtain: en('n11') + 0.70, end: tb('end'),
    };
    // the same events on the world clock (tw = t in the first pass)
    E = {
      crack, in1: crack + 0.16, in2: crack + 0.60, a0: crack + 1.02, stop: clink + 0.07, go, a1: go + 0.72, b0: go + 0.83, b1: bang - 0.32, bang,
      up: clink, walk0: bang - 1.62, walk1: bang - 0.58,                                           // the old man sets his cup on its saucer (the clink), then goes to the door
      in3: bang + 0.10, in4: bang + 0.46, slip0: bang + 0.37, db0: bang + 0.70, db1: bang + 1.54, da0: bang + 1.62, da1: bang + 2.46, hall1: bang + 2.70, out1: bang + 3.30,
      car0: bang + 2.06, car1: bang + 3.00, cop1: bang + 3.64,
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
  const stand = (x, y, dir, o = {}) => ({ hip: [x, y - (o.h ?? 108.5)], dir, near: { foot: [o.n ?? -34, (o.h ?? 108.5) / S - 44], rot: 0 }, far: { foot: [o.f ?? 40, (o.h ?? 108.5) / S - 44], rot: 0 }, s: o.s });

  // ------------------------------------------------------------------ the burglar, by world time
  const seqUp = [-1, 2, 5, 8, 11, 14], seqDn = [14, 12, 10, 8, 6, 4, 2, -1];
  function footfalls(A, seq) { const q = Q(A); return seq.map(q); }
  const UPA = [[494, L.F0], ...footfalls(true, seqUp), [905, L.F1]], UPB = [[905, L.F1], ...footfalls(false, seqUp), [566, L.F2]];
  const DNB = [[540, L.F2], ...footfalls(false, seqDn), [905, L.F1]], DNA = [[905, L.F1], ...footfalls(true, seqDn), [500, L.F0]];
  const crowbar = (g, x, y, rot) => { g.save(); g.translate(x, y); g.rotate(rot); pen(g, '#2b2f3b', 15); g.lineCap = 'round'; g.beginPath(); g.moveTo(-70, 0); g.lineTo(120, 0); g.quadraticCurveTo(150, 0, 154, -26); g.stroke(); pen(g, 'rgba(200,210,235,0.45)', 4); g.beginPath(); g.moveTo(-64, -4); g.lineTo(118, -4); g.stroke(); g.restore(); };
  // two heaves on the bar: one that only rattles the door, then the one that breaks it
  const heaveAt = (tw) => key(tw, [[0, 0.12], [0.22, 0], [0.40, 0], [0.66, 0.78], [0.78, 0.70], [0.98, 0], [1.10, 0], [E.crack - 0.08, 1], [E.crack + 0.02, 1], [E.crack + 0.13, 0.15]]);
  const bar = (rot) => (q) => crowbar(q, 20 * Math.cos(rot), 20 * Math.sin(rot), rot);
  function burglar(g, tw, inside) {
    const LK = P.LOOK.burglar, X = E;
    if (tw < X.in1) {                                               // at the door, working the bar into the lock and heaving on it
      if (inside) return;
      const hv = heaveAt(tw), hx = 484 + 15 * hv, hy = 1516 - lerp(105, 91, hv), ln = lerp(0.30, -0.40, hv), rel = (x, y) => [(hx - x) / S, (y - hy) / S];
      const hand = rel(lerp(462, 476, hv), lerp(1386, 1354, hv)), tip = rel(427, 1368), rot = Math.atan2(tip[1] - hand[1], tip[0] - hand[0]);       // the bar's hook stays in the jamb; his hands and his weight swing it
      const foot = (x) => { const q = rel(x, 1516); return [q[0], q[1] - 44]; };
      side(g, LK, { hip: [hx, hy], dir: -1, near: { foot: foot(518), rot: 0 }, far: { foot: foot(458), rot: -0.10 * hv } }, {
        lean: ln, hN: { at: hand, pose: 'grip', rot }, hF: { at: [hand[0] + 34 * Math.cos(rot), hand[1] + 34 * Math.sin(rot)], pose: 'grip', rot },
        head: { rot: -ln * 0.55 + 0.05, brow: -0.6 * hv, op: 0.25 * hv }, front: (q) => crowbar(q, hand[0], hand[1], rot) });
      return;
    }
    if (tw < X.in2) {                                               // in through the doorway
      if (inside) return;
      const G = gait(flat(520, 326, 1516, 1510, 5), X.in1 - 0.08, X.in2, tw, { dir: -1, h: 100, bob: 5, lift: 12, par: 0 });
      side(g, LK, G, { lean: 0.22, hN: { at: reach(0.7 * G.c + 0.2, 1.2, 0.22), pose: 'grip' }, hF: { at: reach(-0.7 * G.c + 0.3, 1.2, 0.22), pose: 'grip', prop: bar(-0.7) }, head: { rot: 0 } });
      return;
    }
    if (!inside) return;
    if (tw < X.a0) {                                                // across the hall
      const G = gait(flat(300, 580, L.F0, L.F0, 5), X.in2, X.a0, tw, { dir: 1, h: 100, bob: 5, lift: 12, par: 1 });
      side(g, LK, G, { lean: 0.16, hN: { at: reach(-0.6 * G.c + 0.1, 1.1, 0.16), pose: 'loose' }, hF: { at: reach(0.6 * G.c + 0.1, 1.1, 0.16), pose: 'grip', prop: bar(-0.7) } });
    } else if (tw < X.b0) {                                         // the first flight, and the turn on its landing
      // up at a run; a clink upstairs stops him dead behind the lower window, one foot in the air; he listens, then goes on, softly
      const us = 3.42 / 6, u = tw < X.stop ? lerp(0, us, 1 - Math.pow(1 - clamp((tw - X.a0) / (X.stop - X.a0)), 1.25)) : tw < X.go ? us : lerp(us, 1, Math.pow(clamp((tw - X.go) / (X.a1 - X.go)), 1.35));
      const hush = key(tw, [[X.stop - 0.05, 0], [X.stop + 0.10, 1], [X.go, 1], [X.go + 0.22, 0]]), wob = 0;                                  // dead still while he listens
      const G = gait(UPA, 0, 1, 0, { u, dir: 1, h: 88 - 9 * hush, bob: 9, lift: 8 + 9 * hush, par: 1, climb: 1 });
      if (tw > X.a1 + 0.09) { G.dir = -1; }
      const ln = lerp(0.26, 0.20, hush), rl = [152, -104 + wob], h1 = reach(-0.85 * G.c + 0.45, 1.35, ln), h2 = reach(0.85 * G.c + 0.45, 1.35, ln);
      side(g, LK, G, { lean: ln, hN: { at: [lerp(h1[0], rl[0], hush), lerp(h1[1], rl[1], hush)], pose: 'grip' }, hF: { at: [lerp(h2[0], 206, hush), lerp(h2[1], -196, hush)], pose: 'grip', prop: bar(lerp(-0.7, -1.02, hush)) }, head: { rot: lerp(-0.12, -0.40, hush) + wob * 0.004, look: hush * 1.5, brow: hush * 1.1, op: 0.12 * hush } });
    } else if (tw < X.b1) {                                         // the second flight, the other way
      const G = gait(UPB, X.b0, X.b1, tw, { dir: -1, h: 82, bob: 5, lift: 13, par: 0, climb: 1 });      // creeping now, the bar at the ready
      side(g, LK, G, { lean: 0.32, hN: { at: [150 - 14 * G.c, -98], pose: 'grip' }, hF: { at: [166, -258 + 10 * G.c], pose: 'grip', prop: bar(-1.25 + 0.06 * G.c) }, head: { rot: -0.30, brow: -0.4 } });
    } else if (tw < X.in3) {                                // at his door: the knee comes up, the kick lands on the bang, the foot comes down
      const k = key(tw, [[X.b1, 0], [X.bang - 0.14, 0.5], [X.bang, 1], [X.bang + 0.045, 1], [X.in3, 0.15]]);
      const ft = k < 0.5 ? [lerp(44, 120, k * 2), lerp(382, 214, k * 2)] : [lerp(120, 262, k * 2 - 1), lerp(214, 96, k * 2 - 1)];
      const ln = lerp(0.06, -0.24, k);
      side(g, LK, { hip: [584 - 4 * k, L.F2 - 107], dir: -1, near: { foot: [-6, 107 / S - 44], rot: 0 }, far: { foot: ft, rot: -1.32 * k } }, { lean: ln, hN: { at: reach(-0.75 * k + 0.1, 0.9, ln), pose: 'grip' }, hF: { at: reach(0.95 * k + 0.35, 1.0, ln), pose: 'grip', prop: bar(-1.2 - 0.3 * k) }, head: { rot: 0.16 * k, brow: -0.5, op: 0.2 * k } });
    } else if (tw < X.in4 + 0.5) {                                  // he strides in past the open door, and stops in the middle of the room
      const G = gait(flat(612, 330, L.F2, L.F2, 5), X.in3, X.in4, Math.min(tw, X.in4), { dir: -1, h: 102, bob: 4, lift: 9, par: 0 });
      side(g, LK, G, { lean: 0.08, hN: { at: reach(-0.4 * G.c + 0.05, 0.7, 0.08), pose: 'loose' }, hF: { at: reach(0.4 * G.c + 0.05, 0.7, 0.08), pose: 'grip', prop: bar(-0.4) }, head: { look: 0 } });
    } else atWindow(g, LK, tw, {});
  }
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
  function oldMan(g, tw, inside) {
    const LK = P.LOOK.old, X = E, hush = { at: [112, -322], pose: 'loose', rot: -1.9, over: true, side: 1 };                // his far hand over his mouth
    if (tw < X.walk0) {                                             // at his window with his coffee; the crack turns his head; he gets up
      if (!inside) return;
      const sip = key(tw, [[0, 0], [0.45, 1], [0.95, 1], [1.4, 0.1]]), hear = key(tw, [[X.crack + 0.04, 0], [X.crack + 0.22, 1]]), dn = key(tw, [[X.up - 0.34, 0], [X.up, 1], [X.up + 0.25, 1], [X.up + 0.55, 0.4]]);
      const hx = lerp(46, 20, sip) + dn * 128, hy = lerp(150, 36, sip) + dn * 196, has = tw < X.up;
      atWindow(g, LK, tw, { aL: { at: [-hx, hy], pose: 'grip', rot: -0.35 - 0.3 * sip + dn * 1.2, over: true, side: 1 }, front: has ? (q) => mug(q, -hx + 40, hy - 14, 1) : undefined, head: { brow: 0.15 + hear * 0.7, heavy: 0, look: [hear * 7 + (1 - hear) * 5, 4 * (1 - hear) + 3 * hear], turn: hear * 0.7, rot: hear * 0.05, close: sip > 0.8 && tw < 0.9 ? 0.55 : 0 } });
      return;
    }
    if (tw < X.bang - 0.10) {                                       // to the door of his room, to see
      if (!inside) return;
      const G = gait(flat(232, 486, L.F2, L.F2, 6), X.walk0, X.walk1, Math.min(tw, X.walk1), { dir: 1, h: 103, bob: 3, lift: 6, par: 1 });
      side(g, LK, G, { lean: 0.10, hN: { at: reach(-0.35 * G.c + 0.1, 0.6, 0.10), pose: 'loose' }, hF: { at: reach(0.35 * G.c + 0.1, 0.6, 0.10), pose: 'loose' }, head: { rot: 0.06, brow: 0.5 } });
      return;
    }
    if (tw < X.slip0) {                                             // flat behind the door as it flies open
      if (!inside) return;
      const j = 1 + 0.4 * jolt(tw, X.bang, 9, 9), by = key(tw, [[X.in3 + 0.02, 0], [X.in4 - 0.12, 1]]);
      g.save(); g.translate(446, L.F2 - 716 * S); g.scale(S, S);
      P.manFront(g, LK, { legs: true, stance: 40, aL: { at: [-150, 262], pose: 'open', rot: 1.35, side: 1, fl: 1 }, aR: { at: [146, 262], pose: 'open', rot: 1.8, side: -1, fl: -1 }, head: { brow: 0.9 * j, look: [lerp(8, -8, by), 1], turn: lerp(0.55, -0.55, by), y: 2 } }); g.restore();
      return;
    }
    if (tw < X.db0) {                                               // out behind the burglar's back
      if (!inside) return;
      const G = gait(flat(420, 580, L.F2, L.F2, 4), X.slip0, X.db0, tw, { dir: 1, h: 100, bob: 3, lift: 15, par: 0 });
      side(g, LK, G, { lean: 0.14, hN: { at: reach(-0.3 * G.c - 0.1, 0.9, 0.14), pose: 'open' }, hF: hush, head: { rot: 0.02, brow: 0.9, look: 0 } });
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
      side(g, LK, G, { lean: 0.24, hN: { at: reach(-0.8 * G.c + 0.3, 1.4, 0.24), pose: 'loose' }, hF: { at: reach(0.8 * G.c + 0.3, 1.4, 0.24), pose: 'loose' }, head: { rot: 0.18 } });
    } else if (tw < X.out1) {                                       // out into the snow
      if (inside) return;
      const G = gait(flat(296, 672, 1506, 1588, 7), X.hall1, X.out1, tw, { dir: 1, h: 99, bob: 6, lift: 13, par: 0 }); G.s = lerp(1, 1.05, clamp((tw - X.hall1) / 0.7));
      side(g, LK, G, { lean: 0.26, hN: { at: reach(-0.85 * G.c + 0.35, 1.5, 0.26), pose: 'open' }, hF: { at: reach(0.85 * G.c + 0.5, 1.5, 0.26), pose: 'open' }, head: { rot: 0.12, op: 0.5, brow: 0.6 } });
    } else if (tw < X.cuffed) {
      if (inside) return;
      pleading(g, tw);
    }
  }
  const chat = (t) => 0.12 + 0.5 * Math.max(0, Math.sin(t * 12.3)) * (0.55 + 0.45 * Math.sin(t * 3.1));                    // a mouth going without words
  // behind the car, facing us, out of breath and never still: he jabs a finger up at the window he came from, looking up at it, then
  // turns back to her with the other hand open. The film never mentions it; it runs for the whole of the pick
  function pleading(g, tw) {
    const u = tw - E.out1, up = mj(clamp(u / 0.30)), P0 = 2.25, v = Math.max(0, u - 0.42), p = (v % P0) / P0, n = Math.floor(v / P0) % 2;
    const pt = u < 0.42 ? 0 : key(p, [[0, 0], [0.16, 1], [0.50, 1], [0.64, 0], [1, 0]]);                                  // pointing (1) or back with her (0)
    const jab = pt * Math.max(0, Math.sin((p - 0.10) * P0 * TAU * 1.9)) * 24;                                              // short thrusts of the finger
    const op = u < 0.42 ? 0 : key(p, [[0, 0], [0.58, 0], [0.74, 1], [0.84, 0.7], [0.92, 1], [1, 0]]);                      // the open hand comes down toward her
    const br = Math.sin(tw * 8.2) * 3.2, sh = Math.sin(tw * 5.3) * 5;                                                       // out of breath
    const L1 = [lerp(-172, -208, pt) - jab * 0.35, lerp(-96, -168, pt) - jab + sh * (1 - pt)], R1 = [lerp(170, n ? 60 : 108, op), lerp(-98, n ? 96 : 60, op) + sh * 0.8];
    g.save(); g.translate(628 - 1.6 * (1 - pt), 1592 - 712 * S * 1.06 + br * 0.35); g.scale(S * 1.06, S * 1.06);
    P.manFront(g, P.LOOK.old, {
      legs: true, aL: { at: [lerp(-150, L1[0], up), lerp(-20, L1[1], up)], pose: up > 0.4 ? 'point' : 'open', rot: lerp(-1.5, lerp(-1.78, -1.98, pt), up), side: -1, fl: 1, over: true },
      aR: { at: [lerp(150, R1[0], up), lerp(-20, R1[1], up)], pose: 'open', rot: lerp(-1.6, lerp(-1.38, -2.5, op), up), side: 1, fl: -1, over: true },
      head: { op: chat(tw) * 0.85, brow: lerp(0.35, 0.95, pt) + 0.15 * Math.sin(tw * 3.7), look: [-8, lerp(7, -8, pt)], turn: lerp(-1.15, -0.85, pt), rot: lerp(-0.11, -0.24, pt) + 0.02 * Math.sin(tw * 4.4), x: -10, y: lerp(18, 2, pt) + br, heavy: 0.1 },
    }); g.restore();
  }

  // ------------------------------------------------------------------ the officer, on our side of the car
  function mouthFor(t, pid) { for (const w of words(pid)) if (t >= w.t0 && t < w.t1) { const u = (t - w.t0) / (w.t1 - w.t0); return 0.15 + 0.5 * Math.sin(u * Math.PI) * (0.7 + 0.3 * Math.sin(w.t0 * 13)); } return 0; }
  function officer(g, tw, t, o = {}) {
    if (tw < E.car1 + 0.05) return;                                              // she got out while the camera was on him
    const x = 372, y = 1846, s = 0.41, br = Math.sin(tw * 1.7) * 1.2;
    const turnUp = mj(clamp((tw - (T.ask - 0.30)) / 0.42));                     // she looks from him up to you
    const gl = key(tw, [[T.pick + 1.75, 0], [T.pick + 2.05, 1], [T.pick + 2.55, 1], [T.pick + 2.85, 0]]);      // and once back at him while you think
    g.save(); g.translate(x, y - 712 * s); g.scale(s, s);
    P.manFront(g, P.LOOK.cop, {
      legs: true, aL: { at: [-126, 288], pose: 'loose', rot: 1.55 }, aR: { at: [lerp(236, 262, turnUp), lerp(64, 92, turnUp)], pose: 'open', rot: lerp(-0.5, -0.12, turnUp), side: 1, fl: -1 },
      head: { op: o.op ?? 0, look: [lerp(8, 0, turnUp) + 9 * gl, lerp(2, -6, turnUp) + 6 * gl], turn: lerp(0.8, 0, turnUp) + 0.75 * gl, brow: 0.35 * turnUp + (o.brow ?? 0), y: -3 * turnUp + br, close: o.close ?? 0 },
    }); g.restore();
  }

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
    L.sky(g, tw); L.neighbours(g);
    const strain = tw < X.crack ? sstep(0.45, 0.8, heaveAt(tw)) : 0, rattle = strain * Math.sin(tw * 95) * 2.4;
    const door = clamp((tw - X.crack) / 0.09), porch = sstep(X.crack + 0.02, X.crack + 0.12, tw), kick = tw < X.bang - 0.03 ? 0 : clamp((tw - X.bang + 0.03) / 0.06) * (1 - 0.10 * Math.max(0, jolt(tw, X.bang + 0.03, 6, 7)));
    g.save(); g.beginPath(); g.rect(L.X0, L.TOP, L.X1 - L.X0, L.F0 - L.TOP + 18); g.clip();
    L.rooms(g);
    if (!o.noMen) burglar(g, tw, true);
    L.innerDoor(g, kick);
    if (!o.noMen) oldMan(g, tw, true);
    L.rail(g, false); L.rail(g, true);
    if (o.men) o.men(g);
    { const fa = 1 - clamp((o.glass ?? 0) * 1.4); if (fa > 0.01) { g.save(); g.globalAlpha *= fa; L.curtain(g, o.curtain ?? 0); if (o.fingers) for (let i = 0; i < 4; i++) { R(g, o.fingers - 5, 707 + i * 5.6, 15.5, 5.4, 2.7); ink(g, i % 2 ? '#2f323d' : '#383c49', { ts: 0.4 }); } g.restore(); } }
    saucer(g, tw >= X.up);
    // the cat, on the sill in the other pane. It startles at the crack, then watches whoever is in the room
    const boo = jolt(tw, X.crack + 0.05, 3, 5), inR = key(tw, [[X.walk0, 0], [X.walk0 + 0.4, 1]]);
    const ct = o.catT ?? tw;
    g.save(); g.translate(336, L.WT.y + L.WT.h + 1); g.scale(0.27, 0.27); P.cat(g, { look: o.catLook ?? lerp(-0.25, 0.9, inR), tail: Math.sin(ct * 1.6) * 0.7, ear: Math.max(0, boo) + inR * 0.3, blink: o.catBlink ?? (Math.abs((ct % 3.7) - 3.4) < 0.07 ? 1 : 0), pup: o.catPup }); g.restore();
    g.restore();
    const glass = o.glass ?? 0;
    if (glass > 0 && glass < 1) {
      const yw = lerp(L.TOP - 160, L.F0 + 60, glass);
      g.save(); g.beginPath(); g.rect(-900, -900, 2900, yw + 900); g.clip(); L.front(g, { wall: 0, door, porch }); g.restore();
      g.save(); g.beginPath(); g.rect(-900, yw, 2900, 2600); g.clip(); L.front(g, { wall: 1, door, porch }); g.restore();
      pen(g, 'rgba(255,255,255,0.95)', 7); g.beginPath(); g.moveTo(L.X0 - 30, yw); g.lineTo(L.X1 + 30, yw); g.stroke();
    } else L.front(g, { wall: glass >= 1 ? 0 : 1, door, porch, noTop: o.noTop, rattle });
    // a little snow sifts off the porch at each heave, then all of it at the crack
    for (let i = 0; i < 12; i++) { const t0 = (i < 5 ? 0.56 : E.crack - 0.22) + (i % 5) * 0.035, f = tw - t0; if (f > 0 && f < 0.7) { ell(g, 226 + (i * 47) % 206, 1190 + 620 * f * f, 5.5, 4.6); g.fillStyle = `rgba(255,255,255,${1 - sstep(0.5, 0.7, f)})`; g.fill(); } }
    // the porch's snow falling
    const fall = tw - X.crack - 0.02; if (fall > 0 && fall < 0.62) { for (let i = 0; i < 9; i++) { const x = 212 + i * 29, y = 1184 + 1400 * fall * fall * (0.8 + (i * 37 % 10) / 26), r = 16 + (i * 53) % 14; if (y < 1520) { ell(g, x + (i % 3 - 1) * 14 * fall, y, r, r * 0.8); ink(g, '#ffffff', { tx: 0 }); } } }
    const n = PRINTS.length, seen = clamp((tw - X.hall1) / (X.out1 - X.hall1)) * n;
    L.ground(g, tw, { prints: PRINTS.slice(0, Math.floor(seen)) });
    if (fall > 0.35) { for (let i = 0; i < 5; i++) { ell(g, 226 + i * 52, 1522 + (i % 2) * 6, 34, 9); g.fillStyle = '#ffffff'; g.fill(); } }
    if (o.slipper) L.slipper(g, 592, 1590, 0.62);
    if (!o.noMen) burglar(g, tw, false);
    if (!o.noMen && tw < X.crack + 1.2) breath(g, 454, 1336, tw, [0.05 - 0.4, 0.92, X.crack + 0.02], -1, 0.9);
    if (!o.noMen) oldMan(g, tw, false);
    if (!o.noMen && tw > X.out1 && tw < X.cuffed) breath(g, 618, 1386, tw, every(X.out1 + 0.10, tw, 0.74), -1, 1.0);
    if (o.outside) o.outside(g);
    // the police car
    if (tw > X.car0 && o.car !== false) {
      const u = clamp((tw - X.car0) / (X.car1 - X.car0)), cx = o.carX ?? lerp(1640, 706, 1 - Math.pow(1 - u, 3));
      L.car(g, cx, 1722, 1, { t: tw, roll: -cx / 50, bob: o.carX != null ? Math.sin(tw * 21) * 1.2 : jolt(tw, X.car1 - 0.12, 4, 6) * 4, seat: o.seat });
    }
    if (!o.noCop) { officer(g, tw, o.t ?? tw, o.cop); if (tw > X.car1 + 0.05) breath(g, 372, 1536, tw, every(X.car1 + 0.9, tw, 2.6), 1, 1.35); }
  }

  // a soft background: drawn sharp at half size on a canvas of its own, then laid down blurred once (a filter on every stroke cost seconds a frame)
  let OFF = null;
  function soft(g, px, draw) {
    if (!OFF) { const c = document.createElement('canvas'); c.width = W / 2; c.height = H / 2; OFF = c.getContext('2d'); }
    const q = OFF; q.reset(); const st = q.setTransform.bind(q); q.setTransform = (a, b, c, d, e, f) => st(a / 2, b / 2, c / 2, d / 2, e / 2, f / 2);
    draw(q); q.setTransform = st; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${px}px)`; g.drawImage(q.canvas, -px, -px, W + 2 * px, H + 2 * px); g.restore();
  }
  // ------------------------------------------------------------------ cameras and overlays
  function spline(t, K0) {                                          // a smooth path through [t, ...values] keys (cubic, no stops at the keys)
    const n = K0.length; if (t <= K0[0][0]) return K0[0].slice(1); if (t >= K0[n - 1][0]) return K0[n - 1].slice(1);
    let i = 0; while (t > K0[i + 1][0]) i++;
    const a = K0[i], b = K0[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, p = K0[i - 1] || null, q = K0[i + 2] || null;
    return a.slice(1).map((v, k) => { const d = (x, y) => (y[k + 1] - x[k + 1]) / (y[0] - x[0]), m = d(a, b), m0 = p ? (d(p, a) * h + m * (a[0] - p[0])) / (b[0] - p[0]) : 0, m1 = q ? (m * (q[0] - b[0]) + d(b, q) * h) / (q[0] - a[0]) : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[k + 1] + (u3 - u2) * h * m1; });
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
  const chip = (g, s, x, y, o = {}) => { g.save(); g.font = D.font(o.size ?? 46, 'semi'); const w = g.measureText(s).width + 44; g.globalAlpha *= o.a ?? 1; const x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x; R(g, x0, y, w, (o.size ?? 46) * 1.42, 14); g.fillStyle = o.col || NAVY; g.fill(); txt(g, s, x0 + w / 2, y + (o.size ?? 46) * 1.06, o.size ?? 46, o.ink || CREAM, { align: 'center', kind: 'semi' }); g.restore(); return w; };

  // your right hand and your phone, already on the call (screen px)
  function phoneHand(g, t, dy) {
    g.save(); g.translate(842, 1676 + dy); g.rotate(-0.10); const sk = '#bd8259', skD = '#955f3d', sl = '#7b4f9e', slD = '#5c3879';
    tube(g, [[150, 420], [150, 300], [118, 176]], 210, 190, 160); ink(g, sl, { ts: 1.4 }); g.save(); g.translate(120, 182); g.rotate(-0.25); R(g, -92, -34, 178, 62, 20); ink(g, slD, { ts: 1.2 }); g.restore();
    blob(g, [[-20, 170], [60, 190], [150, 130], [150, 10], [110, -60], [60, -20], [-10, 60]], 0.7); ink(g, sk, { ts: 1.2 });                                    // the palm behind it
    R(g, -124, -226, 224, 402, 34); ink(g, '#20242e', { ts: 1.2 }); R(g, -110, -210, 196, 370, 22); g.fillStyle = lg(g, 0, -210, 0, 160, [0, '#1c6f66'], [1, '#123c4a']); g.fill();
    txt(g, 'POLICE', -12, -118, 50, '#ffffff', { align: 'center', kind: 'semi', bg: true }); const s = 134 + Math.floor(t); txt(g, `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, -12, -66, 36, 'rgba(255,255,255,0.85)', { align: 'center', kind: 'semi', bg: true });
    ell(g, -12, 96, 36, 36); ink(g, '#e2352b', { tx: 0 }); g.save(); g.translate(-12, 98); g.rotate(0); pen(g, '#ffffff', 11); g.beginPath(); g.arc(0, 16, 24, Math.PI * 1.22, Math.PI * 1.78); g.stroke(); g.restore();
    for (let i = 0; i < 4; i++) { R(g, -146, -96 + i * 58, 52, 46, 22); ink(g, i % 2 ? sk : '#c88d63', { ts: 0.8 }); }                                              // fingertips round the far edge
    tube(g, [[146, 96], [132, 10], [92, -74]], 74, 60, 46); ink(g, '#c88d63', { ts: 1 }); ell(g, 90, -76, 15, 20, -0.4); g.fillStyle = 'rgba(255,226,205,0.75)'; g.fill();   // the thumb along the near edge
    g.restore();
  }
  function title(g, t) {
    const out = sstep(times().crack + 0.42, times().crack + 0.78, t); if (out >= 1) return;
    g.save(); g.translate(0, -out * 24); g.globalAlpha *= 1 - out;
    txt(g, 'YOU’RE THE', 82, 384, 92, '#ffffff', OUTS); txt(g, 'ONLY WITNESS', 76, 520, 150, SUN, OUT); g.restore();
  }

  // ------------------------------------------------------------------ the shots
  // one shot from frame 0 to the end of the pick: the house, up the stairs, down the stairs, the street
  function camFirst(t) {
    const TT = times(), b = TT.bang;
    return spline(t, [[0, 540, 960, 1], [1.0, 531, 966, 1.02], [TT.crack + 0.15, 505, 1010, 1.09], [TT.crack + 0.80, 600, 1160, 1.60], [TT.clink - 0.45, 694, 1216, 2.16], [TT.clink + 0.1, 716, 1212, 2.24], [TT.go, 724, 1208, 2.36], [TT.go + 0.75, 706, 1100, 2.12], [b - 1.10, 622, 940, 1.80], [b - 0.2, 600, 912, 1.72], [b + 0.45, 634, 918, 1.86],
      [b + 1.1, 706, 960, 2.2], [b + 1.60, 716, 1090, 2.25], [b + 2.1, 690, 1220, 2.15], [b + 2.64, 500, 1360, 1.74], [b + 3.18, 610, 1432, 2.0], [TT.ask + 0.05, 560, 1470, 2.2], [TT.ask + 0.75, 474, 1492, 2.62], [TT.pick - 0.05, 474, 1494, 2.7], [TT.pick + 0.6, 508, 1452, 2.06], [TT.ringEnd + 0.4, 510, 1450, 2.14]]);
  }
  function shotFirst(g, t) {
    const TT = times(), a = shake(t, TT.crack, 13), c = shake(t, TT.bang, 9);
    cam(g, camFirst(t), a[0] + c[0], a[1] + c[1]);
    const blink = Math.abs(((t + 0.3) % 2.9) - 1.4) < 0.06 ? 1 : 0;
    world(g, t, { t, cop: { op: mouthFor(t, 'o01'), close: t > TT.ask ? blink : 0 } });
    flatT(g);
    const dn = sstep(TT.crack + 0.35, TT.crack + 1.0, t); if (dn < 1) { L.sill(g, dn * 520); phoneHand(g, t, dn * 700); }
    title(g, t);
    // the officer's question, word by word as she asks it, then YES and NO and a ring that runs out
    if (t > TT.ask) {
      const q0 = wi('o01', 3) - 0.04, push = mj(clamp((t - TT.pick + 0.1) / 0.35)), ex = sstep(TT.cuffs - 0.12, TT.cuffs, t);
      g.save(); g.globalAlpha *= 1 - ex;
      wordsLine(g, t, [['IS', q0], ['THAT', wi('o01', 4) - 0.04], ['HIM?', wi('o01', 5) - 0.04, SUN]], lerp(540, 414, push), 440, lerp(168, 142, push), '#ffffff', OUT);
      if (t > TT.pick) {
        const k = 1 - clamp((t - TT.pick) / (TT.ringEnd - TT.pick)), pop = mj(clamp((t - TT.pick) / 0.26));
        g.save(); g.translate(866, 390); g.scale(pop, pop); ring(g, 0, 0, 58, k, k < 0.24 ? RED : SUN, 17); g.restore();
        for (const [i, s, col] of [[0, 'YES', '#1f8a5b'], [1, 'NO', '#d23a2c']]) { const p2 = mj(clamp((t - TT.pick - 0.05 - i * 0.09) / 0.28)), lit = sstep(TT.ringEnd + 0.02, TT.ringEnd + 0.16, t); g.save(); if (i) g.globalAlpha *= 1 - 0.7 * lit; card(g, i ? 546 : 104, 1240, 392, 232, { s: p2 * (i ? 1 - 0.04 * lit : 1 + 0.07 * lit), rot: i ? 0.012 : -0.012, col: i ? CREAM : (lit > 0.5 ? '#fff3b8' : CREAM), draw: (q, w) => txt(q, s, w / 2, 170, 176, col, { align: 'center' }) }); g.restore(); }
      }
      g.restore();
    }
  }
  // the handcuffs, close on the wrists: blue sleeves, bare hands, her glove shutting the second one
  function shotCuffs(g, t) {
    D.brush(0.5, 0.75); const TT = times(), u = t - TT.cuffs, click = TT.cuffs + 0.66, k = mj(clamp((t - click + 0.14) / 0.14)), kick = jolt(t, click, 7, 9) * 10;
    soft(g, 15, (q) => { cam(q, [560, 1500, 4.2]); L.front(q, { wall: 1, door: 1, porch: 1 }); L.ground(q, 0); flatT(q); blob(q, [[190, 170], [540, 110], [890, 170], [1010, 520], [960, 1420, 1], [120, 1420, 1], [70, 520]], 0.6); ink(q, '#2a61c8', { ts: 3 }); q.beginPath(); q.rect(100, 1410, 880, 700); ink(q, '#373d4d', { ts: 3 }); });
    flatT(g); const z = 1 + 0.05 * clamp(u / 1.5); g.translate(540, 960); g.scale(z, z); g.translate(-540, -960 + kick);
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
    sleeve(-1); palm(650, 1046, 1.86, 1); bracelet(-1, 1);
    sleeve(1);
    g.save(); g.globalAlpha *= 0.34; g.translate(14, 34); g.save(); g.translate(436, 1042); g.rotate(0.30); blob(g, [[-20, -84], [120, -100], [292, -70], [304, 72], [150, 112], [-20, 86]], 0.7); g.fillStyle = '#3a1c2c'; g.fill(); g.restore(); g.restore();      // the upper hand's shadow
    palm(432, 1036, 0.30, 1); bracelet(1, k);
    // two links between them
    for (const [x, y, r] of [[506, 906, 0.35], [540, 918, 1.57], [574, 906, -0.35]]) { g.save(); g.translate(x, y); g.rotate(r); pen(g, '#5b6474', 20); ell(g, 0, 0, 30, 15); g.stroke(); pen(g, '#c4ccd8', 11); ell(g, 0, 0, 30, 15); g.stroke(); g.restore(); }
    // her glove shutting the second one, gone after the click
    const gx = sstep(click + 0.12, click + 0.42, t); if (gx < 1) { g.save(); g.translate(-gx * 520, gx * 260); tube(g, [[-110, 640], [70, 720], [220, 800]], 250, 220, 180); ink(g, '#25395f', { ts: 3 }); g.save(); g.translate(268, 836); g.rotate(0.59); g.scale(4.0, 4.0); P.hand(g, P.LOOK.cop, 0, 0, 0, 'grip', { fl: 1 }); g.restore(); g.restore(); }
    flatT(g); chip(g, 'IF YOU SAID YES', 940, 292, { align: 'right', size: 44 });
  }
  // the car pulls away with him in the back, shouting and pointing at the house; then the slipper, and the line
  const seatMan = (tw) => (g) => { const b = Math.max(0, Math.sin(tw * 10)) * 9; g.save(); g.translate(106, -141); g.scale(0.215, 0.215); P.manFront(g, P.LOOK.old, { aL: { at: [-146, -92 + b], pose: 'open', rot: -1.62, side: -1, fl: 1 }, aR: { at: [150, -98 - b], pose: 'open', rot: -1.50, side: 1, fl: -1 }, head: { op: 0.45 + 0.5 * Math.max(0, Math.sin(tw * 13)), brow: 0.9, look: [3, -3], turn: 0.1 } }); g.restore(); };
  function shotAway(g, t) {
    const TT = times(), u = t - TT.drive, tw = E.cop1 + 9 + u;
    const go = clamp((t - TT.drive - 0.12) / 1.75), cx = lerp(706, -520, go * go * (1.7 - 0.7 * go));
    const c = spline(t, [[TT.drive, 560, 1440, 1.86], [TT.still - 0.2, 440, 1424, 1.86], [TT.still + 1.0, 462, 1404, 2.12], [TT.glass, 470, 1402, 2.24]]);
    cam(g, c); world(g, tw, { cuffed: 0, slipper: true, carX: cx, seat: seatMan(tw), noCop: true, car: cx > -500 });
    flatT(g);
    chip(g, 'IF YOU SAID YES', 940, 292, { align: 'right', size: 44, a: 1 - sstep(TT.still - 0.25, TT.still, t) });
    const ex = 1 - sstep(en('n05') + 0.30, en('n05') + 0.52, t), eg = 1 - sstep(TT.glass - 0.02, TT.glass + 0.1, t);
    wordsLine(g, t, [['THE', wi('n05', 1) - 0.05], ['BURGLAR’S', wi('n05', 2) - 0.05]], 540, 440, 141, '#ffffff', { ...OUT, a: ex }); wordsLine(g, t, [['STILL', wi('n05', 3) - 0.05], ['INSIDE.', wi('n05', 4) - 0.05]], 540, 596, 168, SUN, { ...OUT, a: ex });
    const w0 = en('n05') + 0.58, wp = mj(clamp((t - w0) / 0.26)); if (wp > 0) { g.save(); g.globalAlpha *= eg; card(g, 548, 876, 392, 204, { s: wp, rot: 0.03, draw: (q, w) => { txt(q, 'SAID NO?', w / 2, 80, 66, '#d23a2c', { align: 'center' }); txt(q, 'YOU WERE RIGHT.', w / 2, 164, 68, '#1f8a5b', { align: 'center', fit: 344 }); } }); g.restore(); }
  }
  // the glass replay: rewind, the wall turns to glass, the kick, the freeze, the tiptoe, the run
  function twReplay(t) {
    const TT = times(), b = E.bang, g0 = TT.glass, r1 = g0 + 0.90, w0 = E.up - 0.42;               // from just before he sets his cup down
    if (t < r1) return lerp(b + 7.5, w0, mj((t - g0) / (r1 - g0)));
    if (t < TT.freeze) return lerp(w0, b + 0.02, (t - r1) / (TT.freeze - r1));
    if (t < TT.thaw) return b + 0.02 + 0.02 * clamp((t - TT.freeze) / 0.2);
    if (t < TT.run) return lerp(b + 0.04, E.db0, Math.pow((t - TT.thaw) / (TT.run - TT.thaw), 1.15));
    if (t < TT.there) return lerp(E.db0, E.out1, (t - TT.run) / (TT.there - TT.run));
    return E.out1 + (t - TT.there);
  }
  function chalk(g, x, y, rx, ry, k, col) { if (k <= 0) return; pen(g, 'rgba(19,33,58,0.45)', 9); g.beginPath(); g.ellipse(x, y + 1.5, rx, ry, -0.06, -1.9, -1.9 + (TAU + 0.35) * k); g.stroke(); pen(g, col, 5.2); g.beginPath(); g.ellipse(x, y, rx, ry, -0.06, -1.9, -1.9 + (TAU + 0.35) * k); g.stroke(); }
  function shotGlass(g, t) {
    const TT = times(), tw = twReplay(t), gl = sstep(TT.glass + 0.30, TT.glass + 0.95, t), a = shake(t, TT.freeze, 12);
    const c = spline(t, [[TT.glass, 470, 1402, 2.24], [TT.glass + 0.55, 530, 1100, 1.30], [TT.glass + 1.15, 541, 1020, 1.22], [TT.freeze - 1.05, 541, 985, 1.27], [TT.freeze - 0.18, 512, 762, 2.2], [TT.freeze + 0.3, 512, 748, 2.62], [TT.thaw, 512, 746, 2.8], [TT.run, 560, 800, 2.3], [lerp(TT.run, TT.there, 0.45), 690, 1080, 1.75], [TT.there, 560, 1420, 1.86], [TT.there + 0.8, 506, 1446, 2.16], [TT.yes, 496, 1440, 2.36]]);
    cam(g, c, a[0], a[1]);
    const late = t > TT.there, bl = Math.abs(((t + 0.9) % 3.1) - 1.5) < 0.06 ? 1 : 0;
    const frz = t > TT.freeze && t < TT.thaw, cl = frz ? key(t, [[TT.freeze, 0.9], [TT.freeze + 0.9, 0.9], [TT.freeze + 1.2, 0.35], [TT.freeze + 2.0, 0.35], [TT.freeze + 2.3, 1], [TT.thaw - 0.4, 1], [TT.thaw, 0.9]]) : undefined;
    world(g, tw, { glass: late ? 1 - 0 : gl, t: 0, catT: t > TT.freeze ? t : undefined, catLook: cl, cop: { op: 0, close: late ? bl : 0, brow: 0.1 } });
    // the clink, seen this time: three strokes off the cup as it meets its saucer
    const ck = tw - E.up; if (t > TT.glass + 0.9 && ck > -0.02 && ck < 0.36) { const k = sstep(-0.02, 0.10, ck), f = 1 - sstep(0.2, 0.36, ck); pen(g, `rgba(255,255,255,${f})`, 5); for (const q of [-2.35, -1.57, -0.79]) { g.beginPath(); g.moveTo(222 + Math.cos(q) * (17 + 8 * k), 788 + Math.sin(q) * (17 + 8 * k)); g.lineTo(222 + Math.cos(q) * (20 + 22 * k), 788 + Math.sin(q) * (20 + 22 * k)); g.stroke(); } }
    // two labels, two rings
    const lab = sstep(TT.freeze + 0.16, TT.freeze + 0.32, t) * (1 - sstep(TT.thaw - 0.05, TT.thaw + 0.12, t));
    if (lab > 0) { g.save(); g.globalAlpha *= lab; const z = c[2]; chalk(g, 446, 756, 40, 46, sstep(wi('n07', 11) - 0.16, wi('n07', 11) + 0.10, t), SUN); chalk(g, 446, 872, 34, 16, sstep(wi('n07', 13) - 0.16, wi('n07', 13) + 0.10, t), SUN); g.restore(); void z; }
    flatT(g);
    if (t < TT.glass + 0.9) txt(g, '◀◀', 928, 356, 74, '#ffffff', { align: 'right', kind: 'semi', stroke: NAVY, sw: 0.15 });
    if (lab > 0) { g.save(); g.globalAlpha *= lab; chip(g, 'LIVES HERE', 356, 452, { align: 'center', size: 62, col: '#1f8a5b' }); chip(g, 'BURGLAR', 748, 452, { align: 'center', size: 62, col: RED }); g.restore(); }
    if (late) {
      chip(g, 'IF YOU SAID YES', 940, 292, { align: 'right', size: 44, a: sstep(TT.there, TT.there + 0.2, t) });
      wordsLine(g, t, [['BUT', wi('n08', 6) - 0.05], ['THEY', wi('n08', 7) - 0.05]], 540, 452, 104, '#ffffff', OUTS); wordsLine(g, t, [['BELIEVED', wi('n08', 8) - 0.05], ['YOU.', wi('n08', 9) - 0.05, SUN]], 540, 584, 138, '#ffffff', OUT);
    }
  }
  // the end: the empty street again, up the front of the house to the top window. Blue, grey on top, the cat: frame 0, with the wrong man
  function shotEnd(g, t) {
    const TT = times(), tw = E.cop1 + 14 + (t - TT.yes), turn = mj(clamp((t - TT.seen) / 0.40)), cur = mj(clamp((t - TT.curtain - 0.22) / 1.05)), grab = mj(clamp((t - TT.curtain) / 0.36));
    const edge = lerp(L.WT.x + L.WT.w + 6 - 26, L.WT.x + 14, cur), hx = Math.min(346, edge);                 // the cloth's leading edge, and his hand waiting for it, then on it
    const eyes = [lerp(-8, 0, turn), lerp(6, 0.5, turn)], up = TT.yes + 1.30;
    const c = spline(t, [[TT.yes, 470, 1400, 2.24], [lerp(TT.yes, up, 0.45), 400, 1130, 2.35], [up, 304, 706, 3.70], [TT.seen + 0.10, 291, 692, 6.6], [at('n11') + 0.25, 285, 687, 9.4], [en('n11') + 0.1, 284, 686, 10.6], [TT.curtain, 284, 686, 10.8], [TT.curtain + 1.1, 296, 714, 9.2], [TT.end, 304, 736, 8.2]]);
    D.brush(0.36, 0.8);
    cam(g, c);
    world(g, tw, {
      cuffed: 0, noMen: true, noCop: true, car: false, slipper: true, catLook: lerp(-0.4, 0, turn), catBlink: t > TT.curtain + 1.62 && t < TT.curtain + 1.76 ? 1 : 0, curtain: cur, fingers: edge < 346 ? edge : null,
      men: (q) => atWindow(q, P.LOOK.burglar, tw, { x: 266, aR: grab > 0 ? { at: [lerp(118, (hx - 266) / S, grab), lerp(292, 66, Math.pow(grab, 0.8))], pose: grab > 0.5 ? 'grip' : 'loose', rot: lerp(1.6, -0.15, grab), side: 1, over: true } : undefined, head: { look: eyes, turn: lerp(-0.7, 0, turn), rot: lerp(-0.05, 0, turn), brow: lerp(-0.4, -1, turn), heavy: lerp(0.3, 0.2, turn) } }),
    });
    flatT(g); chip(g, 'IF YOU SAID YES', 940, 292, { align: 'right', size: 44, a: 1 - sstep(TT.yes + 0.75, TT.yes + 1.0, t) });
  }

  // ------------------------------------------------------------------ the film: one canvas, one shot at a time
  C.scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, Sc) { Sc.g = C.canvas(root); },
    run(t, b, Sc) {
      const g = Sc.g, TT = times(); clear(g); D.brush(); g.save();
      if (t < TT.cuffs) shotFirst(g, t);
      else if (t < TT.drive) shotCuffs(g, t);
      else if (t < TT.glass) shotAway(g, t);
      else if (t < TT.yes) shotGlass(g, t);
      else shotEnd(g, t);
      g.restore();
    },
  });

  UI.endcard();
  C.start();
})();
