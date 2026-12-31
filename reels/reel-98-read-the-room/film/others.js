// others.js — the cat, the man (a shape, never a face) and the neighbor.
(() => {
  const C = window.C, I = window.INK, P = I.PAL, { shape, brush, oval, lerp, clamp } = I;

  // the cat: black, with a white bib, paws and muzzle, and yellow eyes. Curled up asleep, units: 100 = half its length
  function catCurl(g, o = {}) {
    const b = 1 + 0.018 * (o.breath || 0), tw = o.tail || 0;
    g.save(); g.scale(1, b);
    // body: one round loaf, the head tucked to the left
    shape(g, [[-112, 20], [-104, -22], [-66, -52], [-8, -66], [58, -58], [104, -24], [112, 22], [88, 50], [0, 58], [-84, 52]], P.ink);
    // the lamp along its back
    shape(g, [[-20, -66], [30, -66], [70, -54], [104, -24], [113, 16], [104, 30], [98, -8], [66, -38], [20, -54]], '#6b3517');
    // tail, round the front
    brush(g, [[104, 20], [96, 52], [40, 66], [-20, 62], [-52, 52 + tw * 8]], 27, P.ink, { a: 0.9, b: 0.5, peak: 0.3 }); brush(g, [[84, 54], [40, 60], [-10, 57]], 7, '#6b3517', {});
    brush(g, [[-30, 60], [-46, 56 + tw * 5], [-54, 51 + tw * 9]], 19, '#ffe9bf', { a: 0.9, b: 0.7 });
    // head
    const hx = -66, hy = 4;
    shape(g, [[hx - 44, hy - 8], [hx - 46, hy - 50, 1], [hx - 20, hy - 34], [hx + 12, hy - 36], [hx + 36, hy - 54, 1], [hx + 42, hy - 12], [hx + 40, hy + 18], [hx + 16, hy + 38], [hx - 18, hy + 38], [hx - 42, hy + 18]], P.ink);
    for (const s of [-1, 1]) shape(g, [[hx - 2 + s * 36, hy - 44, 1], [hx - 2 + s * 36, hy - 26], [hx - 2 + s * 22, hy - 32]], s > 0 ? '#c0705a' : '#5a2a26');
    brush(g, [[hx + 37, hy - 53], [hx + 43, hy - 14], [hx + 40, hy + 16]], 6, '#a85a22', { a: 0.2, b: 0 });
    shape(g, [[hx - 2, hy - 10], [hx + 8, hy + 6], [hx + 26, hy + 16], [hx + 20, hy + 34], [hx - 2, hy + 40], [hx - 24, hy + 34], [hx - 30, hy + 16], [hx - 12, hy + 6]], '#ffe9bf');
    shape(g, [[hx - 8, hy + 10], [hx - 1, hy + 8], [hx + 6, hy + 10], [hx - 1, hy + 17]], '#d1705a');
    brush(g, [[hx - 12, hy + 24], [hx - 5, hy + 25], [hx - 1, hy + 18], [hx + 3, hy + 25], [hx + 10, hy + 24]], 3.2, P.ink, { a: 0.3, b: 0.3 });
    for (const s of [-1, 1]) brush(g, [[hx - 1 + s * 11, hy - 2], [hx - 1 + s * 20, hy + 3], [hx - 1 + s * 30, hy - 3]], 5, s > 0 ? '#e8b25c' : '#8a5a2a', { a: 0.3, b: 0.3 });
    for (const s of [-1, 1]) for (const d of [-3, 5]) brush(g, [[hx - 1 + s * 16, hy + 20 + d * 0.4], [hx - 1 + s * 36, hy + 18 + d], [hx - 1 + s * 56, hy + 20 + d * 2]], 2.4, '#ffe9bf', { a: 0.8, b: 0 });
    g.restore();
  }
  // the cat sitting up on the counter, front on. Units: 100 = its height; the origin between its front paws
  // o: { turn −1..1 (head; − looks to the picture's left, past her), alert 0..1 (ears up and turned, eyes wide), tail, breath }
  function catSit(g, o = {}) {
    const al = o.alert || 0, tn = o.turn || 0, br = 0.7 * (o.breath || 0), CR = '#ffe9bf', RM = '#a85a22';
    // tail, wrapped round to the side
    { const T = [[26, -6], [44, -4], [52, -12 - 4 * (o.tail || 0)], [47, -22 - 8 * (o.tail || 0)]]; brush(g, T, 10, P.ink, { a: 1, b: 0.6, peak: 0.2 }); I.clipBrush(g, T, 10, CR, { a: 1, b: 0.6, peak: 0.2 }, 0.8); }
    // body
    shape(g, [[-22, 0], [-29, -14], [-27, -36], [-19 - br * 0.3, -56], [-12, -68], [12, -68], [19 + br * 0.3, -56], [28, -36], [31, -14], [24, 0]], P.ink);
    if (o.side === -1) brush(g, [[-17, -62], [-24, -42], [-28.6, -18], [-24, -3]], 4.5, RM, { a: 0, b: 0.2 }); else brush(g, [[17, -62], [25, -42], [30, -18], [26, -3]], 4.5, RM, { a: 0, b: 0.2 });
    shape(g, [[-9, -63], [0, -66], [9, -63], [11, -48], [5, -30], [0, -24], [-5, -30], [-11, -48]], CR); shape(g, [[-9, -63], [-3, -65], [-2, -44], [-5, -30], [-11, -48]], '#c08a55');
    for (const s of [-1, 1]) { shape(g, [[s * 2, -26], [s * 12, -28], [s * 13, -8], [s * 14, 0], [s * 2, 0], [s * 2.4, -10]], P.ink); shape(g, [[s * 2.4, -7], [s * 7, -9], [s * 13.6, -7], [s * 14.6, 0], [s * 8, 2.4], [s * 1.8, 1]], CR); for (const d of [6, 9.8]) brush(g, [[s * d, -2.6], [s * d, 1.4]], 1.1, '#8f4218', {}); brush(g, [[s * 12.4, -30], [s * 14.6, -16], [s * 14.4, -5]], 1.2, '#39405a', { a: 0, b: 0 }); } brush(g, [[0, -25], [0.4, -13], [0, -1]], 1.3, '#39405a', { a: 0, b: 0.2 });
    // head: it turns without the body
    const hx = tn * 7, hy = -80 - al * 3 - br * 0.5, f = tn * 6;
    g.save(); g.translate(hx, hy);
    for (const s of [-1, 1]) {
      const e = s * 13 + f * 0.3, lean = al * tn * 3;
      shape(g, [[e - 8, -8, 1], [e + s * 3 + lean, -27 - al * 3, 1], [e + 8, -6, 1]], P.ink); shape(g, [[e - 4, -10, 1], [e + s * 2.4 + lean, -22 - al * 3, 1], [e + 4.6, -9, 1]], s > 0 ? '#c0705a' : '#5a2a26');
    }
    shape(g, [[0, -15], [13, -12], [20.5, -1], [18, 9], [8, 15.5], [0, 17], [-8, 15.5], [-18, 9], [-20.5, -1], [-13, -12]], P.ink); brush(g, [[13, -12.4], [20.6, -1.5], [18, 9]], 2.6, RM, { a: 0, b: 0 });
    shape(g, [[f - 1.6, -10], [f + 1.6, -10], [f + 4, 0], [f + 10, 7], [f + 6, 14], [f, 16], [f - 6, 14], [f - 10, 7], [f - 4, 0]], CR);
    for (const s of [-1, 1]) {                             // eyes: slits when it purrs, two moons when it doesn't
      const ex = s * 9.6 + f * 1.15, op = o.lid ?? 0.6, k = s * tn > 0 ? 1 - 0.25 * Math.abs(tn) : 1;
      if (op < 0.12) { brush(g, [[ex - 5 * k, -1], [ex, 1.4], [ex + 5 * k, -1]], 1.9, '#e8b25c', { a: 0.3, b: 0.3 }); continue; }
      oval(g, ex, -0.6, 5.6 * k, 5.8 * op, '#f6c445'); g.save(); g.beginPath(); g.ellipse(ex, -0.6, 5.6 * k, 5.8 * op, 0, 0, I.TAU); g.clip();
      oval(g, ex + tn * 2.6, -0.6, lerp(1.5, 3.7, al), 5.2, P.ink); oval(g, ex + tn * 2.6 + 1, -2.6, 1.1, 1.1, '#fff6e2'); g.restore();
    }
    shape(g, [[f - 2.4, 5.4], [f + 2.4, 5.4], [f, 8.4]], '#d1705a'); brush(g, [[f - 4.4, 11], [f - 1.6, 11.6], [f, 9], [f + 1.6, 11.6], [f + 4.4, 11]], 1.2, P.ink, { a: 0.3, b: 0.3 });
    for (const s of [-1, 1]) for (const d of [-1.6, 1.8]) brush(g, [[f + s * 6, 9 + d * 0.3], [f + s * 15, 8 + d - al], [f + s * 24, 8.6 + d * 2 - al * 3]], 0.9, CR, { a: 0.8, b: 0 });
    g.restore();
  }
  // him, facing us: a wet parka with its hood up, heavy trousers, boots, gloves; never a face. Units: 1 = 1 cm, the origin on the
  // floor between his feet, y down. walk: −1..1 which foot is forward; reach: 0..1 one arm comes up; tilt: the head; rim: a thread of light down one side
  function man(g, o = {}) {
    const col = o.col || '#030406', w = o.walk || 0, R = o.reach || 0, as = o.arm || 1, hip = 1.8 * w + 1.4, ht = o.tilt ?? 0.05, FU = o.flipU || 0, FL = o.flipL || 0, FA = o.flail || 0;
    // going head first over something: the body turns about the hips, away from us, so all we see is it getting shorter, and then the legs coming up
    const turned = (th, fn) => { g.save(); if (th) { const k = Math.cos(th); g.translate(0, -80); g.scale(1 + 0.1 * Math.sin(th), Math.sign(k || 1) * Math.max(0.26, Math.abs(k))); g.translate(0, 80); } fn(); g.restore(); };
    g.save(); g.translate(o.lean || 0, -Math.abs(w) * 1.4);
    turned(FL, () => { for (const s of [-1, 1]) {                              // legs: loose, the weight on one of them; the forward boot lower and bigger
      const f = s * w, d = 4 * f, k = s === 1 ? 0 : 2.4;
      shape(g, [[hip + s * 0.6, -80, 1], [hip + s * 21, -82], [s * (20.5 + k), -56], [s * (18.5 + k), -30 + d * 0.6], [s * (17 + k), -11 + d], [s * (19 + k), -5 + d], [s * (22 + k * 1.4), 1 + d], [s * (6 + k), 2 + d], [s * (5.4 + k), -8 + d], [s * (6 + k), -30 + d * 0.6], [s * (5 + k * 0.6), -56]], col);
    } });
    turned(FU, () => {
    // the parka: wide shoulders, straight down, the hem a little uneven
    shape(g, [[-13, -154], [-22, -150.5], [-30, -144], [-31, -132], [-27.5, -118], [-26, -100], [-28 + hip * 0.5, -82], [-28.6 + hip * 0.5, -66.5, 1], [-10 + hip, -64], [4 + hip, -65.4], [12 + hip, -63.6], [28.6 + hip * 0.5, -67, 1], [28 + hip * 0.5, -84], [26, -100], [27.5, -118], [31, -132], [30, -144], [22, -150.5], [13, -154]], col);
    // the hood, tipped a little to one side
    g.save(); g.translate(0, -152); g.rotate(ht); g.translate(0, 152);
    shape(g, [[1.5, -191], [8, -188.6], [13.6, -181], [15.4, -171], [14.4, -162], [17, -155], [23, -149], [12, -142], [-12, -142], [-23, -149], [-17, -155], [-14.4, -162], [-15.4, -171], [-13.4, -181], [-7.6, -188.6]], col);
    if (o.rim) { const E = I.walk([[-8.6, -158], [-9.8, -170], [-6.4, -180], [0, -183], [6.4, -180], [9.8, -170], [8.6, -158]], 6), r = C.mulberry32(29); shape(g, [[-8.6, -157], [-9.6, -170], [-6, -179.6], [0, -182.4], [6, -179.6], [9.6, -170], [8.6, -157], [0, -154]], '#000104'); if (o.fur !== false) E.forEach(([x, y], i) => { const a = Math.atan2(y + 168, x) + (r() - 0.5) * 0.6, l = 1.8 + 1.6 * r(); brush(g, [[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 0.8, I.mix('#05070d', o.rim, 0.55), { a: 0.9, b: 0, peak: 0.2, m: 3 }); }); }
    g.restore();
    for (const s of [-1, 1]) {
      const fe = o.feel && o.feel.s === s ? o.feel : null, FA = fe ? fe.k : (o.flail || 0), r = s === as && !fe ? R : 0, q = (x, y) => [s * x, y], wv = fe ? 5 * Math.sin(fe.u * 5) : 9 * Math.sin(FA * 21 + s * 1.3), el = [lerp(35 + 6 * r, fe ? 47 : 52, Math.min(1, FA)), lerp(-110 - 6 * r, (fe ? -117 : -132) + wv, Math.min(1, FA))], wr = [lerp(34.4 - 2 * r, fe ? 57 : 74, Math.min(1, FA)), lerp(-84 - 42 * r, (fe ? -146 : -152) + 1.7 * wv, Math.min(1, FA))];
      window.HER.limb(g, q(27, -138), q(...el), q(...wr), 15.5, 13.6, 12.4, col);
      const up = r > 0.5 || FA > 0.5 ? -1 : 1, hx = wr[0] - 0.6, hy = wr[1] + up * 1.5;   // gloves: loose at his side, open when the arm comes up
      shape(g, [q(hx - 4.6, hy - up * 4), q(hx + 4.6, hy - up * 4), q(hx + 5, hy + up * 6), q(hx + 4, hy + up * 11), q(hx - 3.2, hy + up * 10.6), q(hx - 5, hy + up * 5)], col);
      const fs = r > 0.5 || FA > 0.5 ? [[-3, 19, -6.6], [-1, 21.6, -2.6], [1.6, 21, 1.8], [3.8, 17.6, 6.2]] : [[-2.4, 17, -2.6], [0, 18.8, -1], [2, 18, 0.8], [3.8, 15.4, 2.6]];
      for (const [x0, l, x1] of fs) brush(g, [q(hx + x0 * 0.8, hy + up * 7), q(hx + (x0 + x1) / 2 + (r > 0.5 ? 0 : 1), hy + up * (7 + l) / 2), q(hx + x1, hy + up * l)], 3.1, col, { a: 1, b: 0.8, peak: 0.4, m: 5 });
      brush(g, [q(hx - 3.6, hy + up * 3), q(hx - 7 - r, hy + up * 7), q(hx - 7.6 - 2 * r, hy + up * 11.6)], 3.4, col, { a: 1, b: 0.75, peak: 0.4, m: 5 });
    }
    if (o.rim) {
      const s = o.side || 1, k = o.rw || 0.9, q = (L) => L.map(([x, y]) => [s * x, y]);
      g.save(); g.translate(0, -152); g.rotate(ht); g.translate(0, 152); brush(g, q([[3, -190.8], [8.4, -188.2], [13.7, -180.8], [15.4, -171], [14.5, -162], [17, -155], [22.6, -149.4]]), k, o.rim, { a: 0, b: 0.3 }); g.restore();
      const fe = o.feel && o.feel.s === s ? o.feel : null, F2 = fe ? fe.k : FA, wv = fe ? 5 * Math.sin(fe.u * 5) : 9 * Math.sin(F2 * 21 + s * 1.3), v = Math.min(1, F2), E = [lerp(35, 47, v), lerp(-110, -117 + wv, v)], Wr = [lerp(34.4, 57, v), lerp(-84, -146 + 1.7 * wv, v)];
      if (F2 < 0.3) brush(g, q([[23, -150.4], [31, -145.6], [35.4, -136], [39.6, -122], [42, -110], [41, -97], [40.4, -86]]), k * 1.15, o.rim, { a: 0.3, b: 0 });
      else if (fe) { brush(g, q([[23, -150.4], [31, -145.6], [lerp(36, E[0] - 2, v), lerp(-132, E[1] - 9, v)], [E[0] + 6.4, E[1] - 1]]), k * 1.15, o.rim, { a: 0.3, b: 0.2 }); if (v > 0.6) { const dx = Wr[0] - E[0], dy = Wr[1] - E[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, h = (f, w) => [E[0] + dx * f + nx * w, E[1] + dy * f + ny * w]; brush(g, q([h(0.06, 6.6), h(0.5, 6.4), h(0.96, 6)]), k, o.rim, { a: 0.2, b: 0.1 }); } }
      else brush(g, q([[23, -150.4], [32, -146.6], [51, -139 + wv], [67, -155 + 1.7 * wv]]), k * 1.15, o.rim, { a: 0.3, b: 0 });
    }
    });
    g.restore();
  }
  // him from the side, going left with one arm out in front of him, feeling the air. Same units, the origin under his ear
  // grope: how far the hand is through its search (it drifts up and down, the fingers never still); legs: −1..1 when he's seen whole
  function manSide(g, o = {}) {
    const col = o.col || '#030406', body = o.body || col, u = o.grope || 0, ay = 5 * Math.sin(u * 6.2), ax = 3 * Math.sin(u * 3.1 + 1), rim = o.rim, k = o.rw || 0.5, H = window.HER;
    if (o.legs != null) {
      const w = o.legs; for (const s of [1, -1]) {
        const f = s * w, lift = Math.max(0, -f) * (1 - Math.abs(w)) * 2, kx = 2 - 12 * f - 3, ky = -45, ax2 = 4 - 25 * f, ay2 = -8 - 8 * lift;
        H.limb(g, [4, -84], [kx, ky], [ax2, ay2], 27, 20, 14.5, col); shape(g, [[ax2 + 7, ay2 - 7], [ax2 + 8.6, ay2 + 5], [ax2 + 7, ay2 + 8.6], [ax2 - 21, ay2 + 8.6], [ax2 - 23.5, ay2 + 4.6], [ax2 - 12, ay2 - 1.5], [ax2 - 7, ay2 - 7]], col);
      }
    }
    const lo = o.legs != null ? -66 : -30;
    // the parka's back and front, the hood with its point behind and its opening in front
    const back = [[-8, -188.6], [2, -191.4], [11.5, -189], [17.6, -180], [20, -168], [17.6, -157], [21.6, -149.6], [26, -136], [25.4, -112], [24, -88]];
    shape(g, [...back, [25, lo, 1], [-17, lo + 2, 1], [-17, -90], [-16.4, -114], [-15.6, -134], [-11, -148], [-10.4, -153], [-15.4, -158.4, 1], [-17.6, -169], [-15.4, -181, 1]], body); shape(g, [[-15.4, -181.4, 1], [-17.6, -169], [-15.4, -158.2, 1], [-12.6, -156.8], [-10.4, -164], [-11, -173]], '#000103');
    const cl = o.close || 0;                             // close: the arm bent, the hand up near his own face
    const sh = [3, -141], el = [lerp(-21, -16, cl) + ax * 0.4, lerp(-121, -115, cl) + ay * 0.3], wr = [lerp(-49, -37, cl) + ax, lerp(-140, -139, cl) + ay], hd = [lerp(-60, -46, cl) + ax, lerp(-146.5, -148, cl) + ay * 1.1];
    if (o.down != null) {                                // down: he isn't looking for anything; the arm swings with his step, −1..1
      const w = o.down, e1 = [7 - 7 * w, -112], w1 = [3 - 17 * w, -87 - 3 * Math.abs(w)]; H.limb(g, sh, e1, w1, 18, 15, 12, col); oval(g, w1[0] - 1 - 1.5 * w, w1[1] + 7, 6.2, 8.6, col);
      if (rim) { brush(g, back, k * 1.25, rim, { a: 0.1, b: 0 }); const r = C.mulberry32(23), E = I.walk([[-15.2, -181.8], [-10.9, -173], [-10.3, -164], [-12.8, -156.6]], 9); E.forEach(([x, y], i) => { const v = i / (E.length - 1), an = lerp(-0.95, 0.85, v) + (r() - 0.5) * 0.9, l = 2.2 + 1.6 * r(); brush(g, [[x, y], [x - Math.cos(an) * l, y + Math.sin(an) * l]], 1.1, I.mix('#05070d', rim, 0.6), { a: 0.9, b: 0, peak: 0.2, m: 3 }); }); brush(g, [[e1[0] + 7.4, e1[1] - 8], [e1[0] + 7.2, e1[1] + 2], [w1[0] + 6, w1[1] + 2]], k, rim, { a: 0, b: 0 }); }
      return;
    }
    H.limb(g, sh, el, wr, 18, 14.6, 11.6, body);
    shape(g, [[wr[0] + 2, wr[1] - 5], [hd[0] + 5, hd[1] - 6.4], [hd[0] - 1, hd[1] - 6.6], [hd[0] - 3.4, hd[1] - 1], [hd[0] - 2, hd[1] + 5.4], [hd[0] + 3.6, hd[1] + 7.6], [wr[0] + 1, wr[1] + 5]], col);
    const F = [[[0.4, -4.6], [-5.4, -8], [-9.6, -9.6]], [[-1.4, -1.6], [-8, -3.4], [-12.8, -2.8]], [[-1.4, 1.6], [-7.8, 1.8], [-12, 3.6]], [[0, 4.4], [-5, 6.2], [-8.4, 8.8]]], Wf = [3.9, 4.1, 3.9, 3.5];
    const tip = (q, i) => q.map(([x, y], j) => [hd[0] + x, hd[1] + y + j * 0.6 * Math.sin(u * 9 + i * 1.3)]), thumb = [[hd[0] + 4.4, hd[1] - 4.6], [hd[0] + 3, hd[1] - 10.6], [hd[0] - 1, hd[1] - 14]];
    const fin = (q, w) => { brush(g, q, w, col, { a: 1, b: 0.86, peak: 0.4, m: 6 }); oval(g, q[2][0], q[2][1], w * 0.43, w * 0.43, col); };
    F.forEach((q, i) => fin(tip(q, i), Wf[i])); fin(thumb, 4.2);
    if (rim) {
      const F0 = o.front, w1 = k * 1.25;                   // front: the light's ahead of him; otherwise it's behind
      if (!F0) brush(g, back, w1, rim, { a: 0.1, b: 0 });
      else { brush(g, [[14, -187], [2, -191.2], [-8, -188.8], [-15.2, -181.4]], w1, rim, { a: 0, b: 0.4 }); brush(g, [[-16.4, -178], [-17.7, -169], [-15.8, -159]], w1 * 0.45, rim, { a: 0, b: 0 }); brush(g, [[-10.6, -152.6], [-11.2, -147.6]], w1, rim, { a: 0.4, b: 0.2, m: 4 }); brush(g, [[-16.2, -112], [-17, -92], [-17, lo + 6]], w1, rim, { a: 0, b: 0.4 }); }
      { const r = C.mulberry32(23), dim = I.mix(body[0] === '#' && body.length === 7 ? body : '#04070e', rim, 0.55); for (let row = 0; row < 3; row++) { const E = I.walk([[-15.2 + row * 0.7, -181.8 - row * 0.5], [-10.9 + row * 0.8, -173], [-10.3 + row * 0.8, -164], [-12.8 + row * 0.6, -156.6 + row * 0.3]], 9); E.forEach(([x, y], i) => { const v = i / (E.length - 1), l = 1.5 + 1.5 * r(), an = lerp(-0.95, 0.85, v) + (r() - 0.5) * 0.9; brush(g, [[x - 0.4, y], [x + Math.cos(an) * l * 0.55, y + Math.sin(an) * l * 0.55], [x + Math.cos(an) * l, y + Math.sin(an) * l + 0.5]], k * (0.9 + 0.5 * r()), r() < 0.62 ? dim : rim, { a: 0.8, b: 0, peak: 0.2, m: 3 }); }); } }      // the fur round the hood's opening
      const n = (p0, p1, h) => { const x = p1[0] - p0[0], y = p1[1] - p0[1], d = Math.hypot(x, y) || 1; return [-y / d * h, x / d * h]; }, u1 = n(sh, el, 8.2), u2 = n(el, wr, 6.6), up1 = u1[1] < 0 ? 1 : -1, up2 = u2[1] < 0 ? 1 : -1;      // along the top of the arm
      brush(g, [[lerp(sh[0], el[0], 0.45) + u1[0] * up1, lerp(sh[1], el[1], 0.45) + u1[1] * up1], [el[0] + u1[0] * up1 * 0.6 + 1.4, el[1] + u1[1] * up1 * 0.9], [el[0] - 3.6, el[1] - 6.4]], w1, rim, { a: 0, b: 0.7, m: 6 }); brush(g, [[el[0] - 3, el[1] - 7], [(el[0] + wr[0]) / 2 + u2[0] * up2, (el[1] + wr[1]) / 2 + u2[1] * up2], [wr[0] + 1, wr[1] - 6]], w1, rim, { a: 0.7, b: 0.4, m: 6 });
      F.forEach((q, i) => { const w = Wf[i], z = tip(q, i); brush(g, [...z.map(([x, y], j) => [x + (j === 2 ? -w * 0.1 : 0), y - w * 0.44]), [z[2][0] - w * 0.44, z[2][1]]], k * 0.9, rim, { a: 0, b: 0.2, m: 6 }); });
      brush(g, [[thumb[0][0] - 2.2, thumb[0][1] - 1], [thumb[1][0] - 2.2, thumb[1][1]], [thumb[2][0] - 1.4, thumb[2][1] - 1]], k * 0.9, rim, { a: 0, b: 0.2, m: 6 });
    }
  }
  // the cat from behind, sitting up straight and watching the same thing she is. Units as catSit; o: { turn: 0 away … 1 looking round to the picture's right, tail, breath, alert }
  function catBack(g, o = {}) {
    const tn = o.turn || 0, br = 0.7 * (o.breath || 0), tw = o.tail || 0, CR = '#ffe9bf', RM = '#a85a22';
    brush(g, [[-10, -5], [-34, 0], [-52, -6 - 3 * tw], [-58, -18 - 7 * tw]], 11, P.ink, { a: 1, b: 0.75, peak: 0.2 }); I.clipBrush(g, [[-10, -5], [-34, 0], [-52, -6 - 3 * tw], [-58, -18 - 7 * tw]], 11, CR, { a: 1, b: 0.75, peak: 0.2 }, 0.8);
    shape(g, [[-25, 1], [-31, -12], [-28.6, -33], [-20 - br * 0.4, -54], [-13, -68], [13, -68], [20 + br * 0.4, -54], [28.6, -33], [31, -12], [25, 1]], P.ink);
    brush(g, [[14, -66], [21, -52], [29.6, -30], [31, -10]], 3.4, RM, { a: 0, b: 0.2 }); brush(g, [[-14, -66], [-21, -52], [-29.6, -30], [-31, -10]], 2.6, RM, { a: 0, b: 0.2 }); brush(g, [[0, -58], [1.4, -34], [0, -12]], 1.6, '#1b1f2c', {});
    g.save(); g.translate(tn * 5, -80 - br * 0.5 - 2 * (o.alert || 0));
    for (const s of [-1, 1]) { const e = s * 13 + tn * (s > 0 ? -5 : 7); shape(g, [[e - 8, -7, 1], [e + s * 3, -27, 1], [e + 8, -6, 1]], P.ink); brush(g, [[e + s * 3 + 0.4, -26], [e + 6, -14], [e + 8, -6]], 1.6, RM, { a: 0, b: 0 }); }
    if (tn > 0.4) { const f = 9 * tn; for (const d of [-1.6, 0.6, 2.8]) brush(g, [[f + 13, 6 + d * 0.4], [f + 22, 5 + d], [f + 30, 5.4 + d * 2.2]], 0.9, CR, { a: 0.8, b: 0 }); shape(g, [[f + 4, 2], [f + 12, 1], [f + 16, 5.6], [f + 13, 11], [f + 4, 13]], CR); shape(g, [[f + 13.6, 2], [f + 16.8, 3.6], [f + 15, 6.4]], '#d1705a'); }
    shape(g, [[0, -15.4], [13, -12], [20.5, -1], [18, 9], [8, 15.5], [0, 17], [-8, 15.5], [-18, 9], [-20.5, -1], [-13, -12]], P.ink); brush(g, [[11, -13.2], [20.6, -1.5], [18, 8]], 2.4, RM, { a: 0, b: 0 });
    if (tn > 0.4) { const f = 9 * tn; g.save(); g.beginPath(); g.ellipse(f + 7.4, -1, 2.6, 4.6, 0.1, 0, I.TAU); g.fillStyle = '#f6c445'; g.fill(); g.clip(); oval(g, f + 8.8, -0.8, 1.2, 4, P.ink); g.restore(); shape(g, [[f + 5.4, 5], [f + 11, 3.4], [f + 13, 7], [f + 9, 11.4], [f + 4, 12]], CR); }
    g.restore();
  }
  // the cat trotting off ahead of us, tail up. Units: 100 = its height at the shoulder x 3; the origin on the floor under it; k: steps
  function catAhead(g, o = {}) {
    const k = (o.k || 0) * I.TAU, s = Math.sin(k), c = Math.cos(k), rim = o.rim || '#c97a2c';
    for (const d of [-1, 1]) brush(g, [[d * 9, -34], [d * 12 + 2 * s, -18], [d * 9, -1 - 7 * Math.max(0, d * s)]], 9, P.ink, { a: 1, b: 0.7, peak: 0.2, m: 5 });
    for (const d of [-1, 1]) { shape(g, [[d * 9 - 7, -66, 1], [d * 9 + d * 3, -84, 1], [d * 9 + 7, -66, 1]], P.ink); } oval(g, 0, -60, 15, 13, P.ink);
    shape(g, [[-17, -30], [-19, -44], [-13, -60], [0, -66], [13, -60], [19, -44], [17, -30], [0, -24]], P.ink); brush(g, [[-13, -60], [-19, -44], [-16, -30]], 2.2, rim, { a: 0, b: 0 }); brush(g, [[13, -60], [19, -44], [16, -30]], 2.2, rim, { a: 0, b: 0 });
    const T = [[0, -46], [3 + 3 * c, -72], [-4 + 6 * c, -100], [5 + 9 * s, -122]]; brush(g, T, 9, P.ink, { a: 1, b: 0.7, peak: 0.3 }); I.clipBrush(g, T, 9, '#ffe9bf', { a: 1, b: 0.7, peak: 0.3 }, 0.78);
  }
  // the cat in a hurry, seen from the side, going left: a small shape in a doorway. Units: 100 = nose to tail root; k: 0..1 through one bound
  function catRun(g, o = {}) {
    const k = (o.k || 0) * I.TAU, st = Math.sin(k), col = o.col || P.ink, y = -34 - 6 * Math.cos(k);
    brush(g, [[42, y - 6], [66, y - 26], [80, y - 52 - 8 * st], [96, y - 62]], 9, col, { a: 1, b: 0.6 }); if (!o.plain) I.clipBrush(g, [[42, y - 6], [66, y - 26], [80, y - 52 - 8 * st], [96, y - 62]], 9, '#ffe9bf', { a: 1, b: 0.6 }, 0.78);
    for (const [x, d] of [[-34, 1], [-28, 0.6], [34, -1], [40, -0.6]]) brush(g, [[x, y + 4], [x - 10 * d * st - 4, y + 20], [x - 26 * d * st - 6, y + 36 - 5 * Math.abs(st)]], 9, col, { a: 1, b: 0.7, peak: 0.2 });
    shape(g, [[-46, y - 8], [-20, y - 17], [16, y - 18 - 4 * st], [46, y - 12], [48, y + 6], [20, y + 13], [-20, y + 14], [-44, y + 8]], col);
    shape(g, [[-40, y - 16], [-44, y - 38, 1], [-52, y - 30], [-60, y - 40, 1], [-66, y - 22], [-76, y - 12], [-70, y - 2], [-50, y + 2], [-38, y - 2]], col);
  }
  // him, gone over the back of the sofa: two legs in the air. The trousers have slid down, and he's wearing striped socks.
  // Units cm, the origin where the sofa's back cuts him off; k: −1..1, a feeble kick; the soles catch what light there is
  function boots(g, o = {}) {
    const col = o.col || '#04070e', cloth = o.cloth || '#0b1322', rim = o.rim || '#5f8fc2', w = o.rw || 0.8, k = o.k || 0;
    for (const [x, lean, ft] of [[15, 0.26 + 0.07 * k, 0.16 - 0.1 * k], [-13, -0.16 - 0.1 * k, -0.12 + 0.14 * k]]) {
      g.save(); g.translate(x, 8); g.rotate(lean);
      shape(g, [[-5, -14, 1], [5, -14, 1], [5.6, -30], [5.2, -40, 1], [-5.2, -40, 1], [-5.8, -30]], '#2b4468'); for (const y of [-23, -28.4, -33.8]) brush(g, [[-6.4, y + 0.6], [0, y - 0.8], [6.4, y + 0.6]], 2.6, '#9fc0e2', { a: 1, b: 1, m: 4 });
      const Lg = o.long || 0; shape(g, [[-9.8 - Lg * 0.05, 6 + Lg, 1], [9.8 + Lg * 0.05, 6 + Lg, 1], [10.4, -10], [9, -19.4, 1], [2, -18.2], [-3, -20], [-9.4, -18.6, 1], [-10.6, -8]], cloth); brush(g, [[-9.8, 2], [-10.6, -8], [-9.4, -18.6]], w, rim, { a: 0, b: 0.3 }); brush(g, [[-9.4, -18.6], [-3, -20], [2, -18.2], [9, -19.4]], w * 0.8, rim, { a: 0.2, b: 0 });
      g.translate(0, -37); g.rotate(ft);
      shape(g, [[-6.6, 2, 1], [6.8, 2, 1], [7.4, -9], [8.6, -20], [-8, -21.4], [-20, -19.6], [-23.6, -14.6], [-20.4, -10], [-10.4, -8], [-7, -4]], col);
      shape(g, [[9, -18.6, 1], [9.2, -24.4, 1], [0.8, -25, 1], [0, -22.8, 1], [-19.4, -22.6], [-24.6, -17.6], [-24, -14.6], [-20.4, -19.2], [-8, -21], [0, -21]], '#47709f'); for (const xx of [-17, -13, -9, -5, 3, 6.4]) brush(g, [[xx, -25.6], [xx + 0.2, -22]], 1.1, col, { a: 1, b: 1, m: 2 });
      brush(g, [[-23.4, -13.8], [-20, -9.8], [-10.4, -7.8], [-7, -3.6]], w * 0.8, rim, { a: 0, b: 0.2 }); brush(g, [[-6.8, 1.6], [0, 2.8], [6.8, 1.6]], w, rim, { a: 0.3, b: 0.3, m: 4 });
      g.restore();
    }
  }
  // the neighbor: big, soft, in a towel and foam, a hairbrush for a microphone. Units cm, the origin on the floor between his slippers
  // o: { breath −1..1, brush: 0 down at his chest … 1 at his mouth, look: [x, y], brow: 0..1 worried, mouth: 0..1, tilt }
  function neighbor(g, o = {}) {
    const S = { lit: '#f3a880', sh: '#a8543c', ln: '#8f4030' }, SD = '#c67a5c', HAIR = '#5a2110', br = o.breath || 0, up = o.brush ?? 1, CR = '#ffe9bf', BL = '#2f5c94', look = o.look || [0, 0];
    // calves and slippers
    for (const s of [-1, 1]) { shape(g, [[s * 6.4, -50, 1], [s * 21, -50, 1], [s * 22, -34], [s * 17.6, -14], [s * 17, -6, 1], [s * 8.4, -6, 1], [s * 8, -16], [s * 6, -34]], s > 0 ? S.lit : SD); }
    for (const s of [-1, 1]) { const c = s > 0 ? P.red : '#7d1b17', r = C.mulberry32(7 + s); for (let i = 0; i < 13; i++) { const an = i / 13 * I.TAU; oval(g, s * 14 + Math.cos(an) * 9.6, -4.6 + Math.sin(an) * 3.6, 3.4 + r(), 3 + r() * 0.8, c); } oval(g, s * 14, -4.6, 9.6, 4, c); }
    // chest, shoulders and neck, then the towel over them
    const B = [[-9, -156], [-13, -150.6], [-25, -147], [-31.6, -139], [-31, -126], [-31, -112], [31, -112], [31, -126], [31.6, -139], [25, -147], [13, -150.6], [9, -156]].map(([x, y]) => [x * (1 + 0.012 * br), y - 0.6 * br]);
    g.save(); g.beginPath(); I.trace(g, B); g.fillStyle = S.lit; g.fill(); g.clip(); brush(g, [[3, -144.6], [12, -147], [22, -145.4]], 1.4, S.ln, { a: 0, b: 0 }); brush(g, [[-3, -144.6], [-12, -147], [-22, -145.4]], 1.4, S.ln, { a: 0, b: 0 }); g.globalCompositeOperation = 'multiply'; shape(g, [[6, -158, 1], [4, -148], [-3, -140], [2, -128], [-2, -108, 1], [-40, -108, 1], [-40, -160, 1]], '#d99a84'); g.restore();
    const T = [[-27.6, -128], [-14, -125.4], [0, -124.6], [14, -125.4], [27.6, -128], [32.6, -112], [36.4, -92], [35, -70], [31, -45, 1], [0, -42.4], [-31, -45, 1], [-35, -70], [-36.4, -92], [-32.6, -112]].map(([x, y, c]) => [x * (1 + 0.012 * br), y, c]);
    g.save(); g.beginPath(); I.trace(g, T); g.fillStyle = CR; g.fill(); g.clip();
    for (const y of [-119, -55]) { brush(g, [[-40, y - 1], [0, y + 3.6], [40, y - 1]], 4.6, BL, { a: 1, b: 1 }); brush(g, [[-40, y + 5], [0, y + 9.6], [40, y + 5]], 1.6, BL, { a: 1, b: 1 }); }
    brush(g, [[14, -126], [7, -100], [4, -72], [10, -42]], 1.6, '#c08a55', { a: 0.8, b: 0.8 }); brush(g, [[17, -118], [24, -98], [26, -74]], 1.8, '#dcae74', {}); brush(g, [[14, -122], [10, -108], [15, -92]], 1.6, '#c08a55', {});
    g.globalCompositeOperation = 'multiply'; shape(g, [[-4, -132, 1], [-8, -112], [0, -92], [-6, -72], [-4, -38, 1], [-46, -38, 1], [-46, -132, 1]], '#8496e2'); g.restore();
    // the arm that holds the towel shut
    window.HER.limb(g, [-27, -140], [-39.6, -118], [-17, -118], 12.4, 11, 8.6, SD); shape(g, [[-19, -122.6], [-10.6, -123.6], [-5.6, -119.6], [-6.6, -114.4], [-12, -112.6], [-19, -114]], SD); brush(g, [[-31, -133], [-42, -119], [-36, -113.4], [-20, -113.2]], 1.2, S.ln, { a: 0, b: 0 }); brush(g, [[-33, -122.4], [-26, -123], [-19, -122.6]], 0.9, S.ln, { a: 0, b: 0 }); window.HER.fingers(g, [[[-13, -121.6], [-8.6, -122], [-4, -120.6], 3.1], [[-13, -118.8], [-8, -119], [-3, -117.6], 3.2], [[-13, -116.2], [-8.4, -116.2], [-3.6, -114.8], 3], [[-13, -113.8], [-9.4, -113.4], [-5.4, -112.2], 2.7]], '#dc9270', S.ln, null, { lw: 0.55, last: true });
    // the head: round, foam on top, ears, a worried face
    const ti = o.tilt || 0; g.save(); g.translate(0, -156 - 0.6 * br); g.rotate(ti);
    shape(g, [[-7.6, 3, 1], [7.6, 3, 1], [8, -6], [-8, -6]], SD);
    for (const s of [-1, 1]) { oval(g, s * 11.8, -12.6, 2.9, 4, s > 0 ? S.lit : SD); oval(g, s * 12, -12.4, 1.4, 2.2, S.ln); }
    const F = [[0, 1.4], [6.6, 0], [11, -5], [11.8, -12.6], [10.4, -21], [5, -25.4], [-5, -25.4], [-10.4, -21], [-11.8, -12.6], [-11, -5], [-6.6, 0]];
    g.save(); g.beginPath(); I.trace(g, F); g.fillStyle = S.lit; g.fill(); g.clip();
    const lx = look[0], bw = o.brow ?? 1;
    for (const s of [-1, 1]) {
      const ex = s * 4.5 + lx * 0.6, E = [[ex - 2.7, -12.9, 1], [ex - 1.2, -14.9], [ex + 1.1, -14.9], [ex + 2.7, -12.9, 1], [ex + 1.1, -11.7], [ex - 1.2, -11.7]]; shape(g, E, '#fff6e2');
      g.save(); I.clipTo(g, E); oval(g, ex + lx * 0.9, -13.3 + look[1] * 0.7, 1.45, 1.55, P.ink); oval(g, ex + lx * 0.9, -13.3 + look[1] * 0.7, 1.05, 1.15, '#3f6b8f'); oval(g, ex + lx * 0.9, -13.3 + look[1] * 0.7, 0.6, 0.66, P.ink); oval(g, ex + lx * 0.9 + 0.45, -13.8 + look[1] * 0.7, 0.36, 0.4, '#fff6e2'); g.restore();
      brush(g, [[ex - 2.9, -12.8], [ex - 1.2, -15], [ex + 1.1, -15], [ex + 2.9, -12.8]], 0.95, P.ink, { a: 0.3, b: 0.3, m: 5 }); brush(g, [[ex - 2, -16.4], [ex, -17], [ex + 2, -16.4]], 0.4, S.ln, { a: 0, b: 0, m: 5 }); brush(g, [[ex - 1.8, -10.6], [ex, -10.2], [ex + 1.8, -10.6]], 0.4, S.ln, { a: 0, b: 0, m: 5 });
      brush(g, [[ex - s * 2.6, -19 - 1.7 * bw], [ex + s * 0.2, -19.4 - 0.4 * bw], [ex + s * 3.2, -17.2 + 0.5 * bw]], 1.9, HAIR, { a: 0.8, b: 0.3, m: 5 });
    }
    shape(g, [[-1.6 + lx * 0.9, -12], [1.6 + lx * 0.9, -12], [3 + lx * 1.1, -8], [1.8 + lx * 1.1, -6.2], [-1.8 + lx * 1.1, -6.2], [-3 + lx * 1.1, -8]], '#e98f6c'); brush(g, [[-3 + lx * 1.1, -7.4], [lx * 1.1, -5.7], [3 + lx * 1.1, -7.4]], 0.8, S.ln, { a: 0.2, b: 0.2, m: 5 });
    for (const s of [-1, 1]) oval(g, s * 7.4 + lx * 0.5, -7.4, 2.2, 1.5, 'rgba(222,70,60,0.42)');
    shape(g, [[lx * 1 - 0.3, -5.6], [lx * 1 + 2.6, -6], [lx * 1 + 5.6, -4.4], [lx * 1 + 7.4, -3.4, 1], [lx * 1 + 4, -2.9], [lx * 1, -3.9], [lx * 1 - 4, -2.9], [lx * 1 - 7.4, -3.4, 1], [lx * 1 - 5.6, -4.4], [lx * 1 - 2.6, -6]], HAIR);
    const m = o.mouth ?? 0.6; if (m > 0.05) { oval(g, lx * 0.8, -2.2, 2.4, 0.5 + 1.7 * m, '#3a0d10'); oval(g, lx * 0.8, -2 + 1.3 * m, 1.5, 0.7 * m, P.red); } else brush(g, [[-2.8, -2.6], [0, -2], [2.8, -2.6]], 0.8, P.ink, { a: 0.3, b: 0.3 });
    g.globalCompositeOperation = 'multiply'; shape(g, [[2, -28, 1], [-1.6, -20], [-1.2, -14], [-2.6, -9], [0.6, -6], [-1.8, -3], [-0.6, 3, 1], [-14, 3, 1], [-14, -28, 1]], '#d99a84'); g.restore();
    // shampoo: whipped up into a peak
    for (const [x, y, r] of [[-9.6, -21.4, 3.6], [-6, -25, 4.4], [0, -26.6, 5.2], [6, -25, 4.6], [9.8, -21.2, 3.4], [-3, -30, 4.2], [3.4, -30.4, 4.2], [0.6, -34, 3.4], [11.2, -16.8, 1.9]]) oval(g, x, y, r, r * 0.94, x < -4 ? '#d9b98c' : CR); brush(g, [[0, -34], [3, -38.4], [6.4, -37]], 4, CR, { a: 1, b: 0.2, m: 6 });
    for (const [x, y, r] of [[-5, -25.6, 2.4], [2, -28.6, 2.6], [6.4, -24.6, 2.2]]) brush(g, [[x - r, y], [x, y + r * 0.8], [x + r, y - 0.2]], 0.8, '#c9a878', { a: 0, b: 0, m: 5 });
    g.restore();
    oval(g, 20.4, -148.6, 3, 2, CR); oval(g, 23, -147.4, 2, 1.5, CR); shape(g, [[11.4, -178, 1], [13, -172], [12.6, -163], [11, -160], [9.8, -164], [10, -172]], CR);
    for (const [x, y, r] of [[-17, -186, 2.6], [15.6, -190, 3.4], [19, -181, 1.7], [-21, -178, 1.5]]) { const yy = y - 1.2 * Math.sin((o.t || 0) * 1.3 + x); g.lineWidth = 0.55; g.strokeStyle = '#a9cdee'; g.beginPath(); g.arc(x, yy, r, 0, I.TAU); g.stroke(); oval(g, x + r * 0.35, yy - r * 0.4, r * 0.24, r * 0.2, '#fff6e2'); }
    // the arm with the microphone
    const hx = lerp(17, 9.6, up), hy = lerp(-127, -141.4, up), el = [lerp(39, 38.6, up), lerp(-113, -118, up)];
    window.HER.limb(g, [27, -140], el, [hx + 6, hy + 2.4], 12.4, 11, 8.8, S.lit); I.flat(g, [[27, -134], [el[0] - 2, el[1] - 6], [hx + 10, hy + 4], [24, -127]], S.lit); brush(g, [[33.4, -137], [el[0] + 5, el[1] - 2], [el[0] - 1, el[1] + 5.4], [hx + 14, hy + 7.4], [hx + 7, hy + 6.6]], 1.3, S.ln, { a: 0, b: 0.2 }); brush(g, [[22.4, -134.4], [el[0] - 11, el[1] - 9], [hx + 12, hy - 0.4]], 1.2, S.ln, { a: 0, b: 0.1 });
    g.save(); g.translate(hx, hy); g.rotate(lerp(-0.1, -0.26, up)); shape(g, [[-1.6, 8, 1], [1.6, 8, 1], [1.9, -5], [-1.9, -5]], '#7d1b17'); g.fillStyle = P.red; g.beginPath(); g.roundRect(-3.4, -17, 6.8, 13, 3); g.fill(); g.fillStyle = '#7d1b17'; g.beginPath(); g.roundRect(-3.4, -17, 2.6, 13, 1.3); g.fill(); for (let i = 0; i < 5; i++) brush(g, [[3, -15 + i * 2.4], [6, -15.2 + i * 2.4]], 0.9, CR, { a: 1, b: 0.7, m: 2 }); g.restore();
    shape(g, [[hx - 2, hy - 5.4], [hx + 5, hy - 5.4], [hx + 9.4, hy - 1.6], [hx + 9, hy + 4.6], [hx + 3, hy + 7], [hx - 2, hy + 5.6]], S.lit); window.HER.fingers(g, [[[hx + 5, hy - 3.8], [hx + 0.4, hy - 4.8], [hx - 4.4, hy - 3.4], 3.2], [[hx + 5.4, hy - 1], [hx + 0.2, hy - 1.8], [hx - 5, hy - 0.4], 3.3], [[hx + 5.2, hy + 1.9], [hx + 0.4, hy + 1.2], [hx - 4.6, hy + 2.6], 3.2], [[hx + 4.6, hy + 4.5], [hx + 0.8, hy + 4.2], [hx - 3.4, hy + 5.4], 2.8]], S.lit, S.ln, null, { lw: 0.6, last: true });
  }
  window.OTHERS = { catCurl, catSit, catBack, catRun, catAhead, man, manSide, boots, neighbor };
})();
