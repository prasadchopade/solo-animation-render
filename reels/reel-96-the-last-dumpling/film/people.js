// people.js — the three men, drawn with the brush. Heads live in a box about 200 high (crown -100, chin +100), facing right.
// Two views each for the friends (three-quarter, front), one for the waiter. Faces take an expression:
//   { eyes: 'open' | 'narrow' | 'shut' | 'wide' | 'down', look: [dx, dy], brow: -1 (worried) … 1 (furious), mouth: … }
(() => {
  const I = window.INKS, { brush, pen, ln, shape, poly, mass, feather, drag, lift, wash, spline, measure, noise, clamp, lerp, INK, PAPER, RED, GREY, TAU } = I;
  const dot = (g, x, y, r, col = INK, ry = r) => { g.save(); g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, TAU); g.fill(); g.restore(); };

  // a limb, a finger, a sleeve: filled, with a brush line down each side and a round end. P: [[x, y, w], ...]
  function tube(g, P, o = {}) {
    const S = spline(P, o.step || 6), M = measure(S), n = S.length, A = [], B = [], lw = o.lw || 5, seed = o.seed || 1;
    for (let i = 0; i < n; i++) { const w = S[i][2] / 2; A.push([S[i][0] + M.nx[i] * w, S[i][1] + M.ny[i] * w]); B.push([S[i][0] - M.nx[i] * w, S[i][1] - M.ny[i] * w]); }
    const e = S[n - 1], a0 = Math.atan2(A[n - 1][1] - e[1], A[n - 1][0] - e[0]), r = e[2] / 2, cap = [];
    if (o.cap !== false) for (let i = 1; i < 9; i++) { const a = a0 - (i / 9) * Math.PI; cap.push([e[0] + Math.cos(a) * r, e[1] + Math.sin(a) * r]); }
    g.save(); g.fillStyle = o.col || PAPER; g.beginPath(); [...A, ...cap, ...[...B].reverse()].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); g.restore();
    if (o.line !== false) {
      const thin = (pts, w, sd, pr) => ln(g, pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1), w, { p: pr, seed: sd, rough: 0.12 });
      thin([...A, ...cap.slice(0, 5)], lw * (o.wa ?? 1), seed, o.pa || 'flat'); thin([...B, ...[...cap].reverse().slice(0, 5)], lw * (o.wb ?? 0.75), seed + 1, o.pb || 'flat');
    }
    return { A, B, S, M };
  }

  // What moves in a face, besides the drawing: e.jaw 0..1 (the mouth opening), e.sq (squash, + is flatter), e.shx (the top of the head trailing behind),
  // e.lid 0..1 (how open the eyes are), e.hx, e.hy (hair or moustache tips trailing, in head units), e.mu (the moustache bouncing), e.gl (light sliding on glasses).
  // giver(e, lip, back) returns the same drawing tools, bending every point they're given.
  function giver(e, lip, back) {
    const jw = e.jaw || 0, sq = e.sq || 0, sx = e.shx || 0; if (!jw && !sq && !sx) return { W: (P) => P, brush, pen, ln, shape, poly, mass, drag, lift, wash };
    const W = (P) => P.map((p) => { const k = clamp((p[1] - lip) / 12) * clamp((p[0] - back) / 46), y = p[1] + jw * 15 * k, q = [...p]; q[1] = 104 + (y - 104) * (1 - sq); q[0] = p[0] * (1 + sq * 0.55) + sx * (70 - p[1]) * 0.01; return q; });
    return { W, brush: (g, P, o) => brush(g, W(P), o), pen: (g, P, o) => pen(g, W(P), o), ln: (g, P, w, o) => ln(g, W(P), w, o), shape: (g, P, c) => shape(g, W(P), c), poly: (g, P, c) => poly(g, W(P), c), mass: (g, P, o) => mass(g, W(P), o), drag: (g, P, d, o) => drag(g, W(P), d, o), lift: (g, P, o) => lift(g, W(P), o), wash: (g, P, v, o) => wash(g, W(P), v, o) };
  }

  // ---------------------------------------------------------------- hands
  // a finger. From (bx, by) at angle a, length l, width w; k bows it; o.chub pads out the bone between the knuckles
  function finger(g, bx, by, a, l, w, k, o) {
    const q = o.chub || 0, c = Math.cos(a), v = Math.sin(a), P = [[-0.24, 1.0], [0, 1.0], [0.24, 0.92 + 0.14 * q], [0.46, 1.03], [0.63, 0.9 + 0.1 * q], [0.8, 0.92], [0.95, 0.74]].map(([u, m]) => { const e = k * Math.sin(Math.PI * clamp(u)); return [bx + c * l * u - v * e, by + v * l * u + c * e, w * m]; });
    tube(g, P, { lw: o.lw, seed: o.seed, wa: 1.45, wb: 0.7, pa: 'flat', pb: 'flat' });
    const at = (u, d) => { const e = k * Math.sin(Math.PI * clamp(u)); return [bx + c * l * u - v * (e + d), by + v * l * u + c * (e + d)]; };
    ln(g, [at(0.44, -w * 0.26), at(0.47, 0), at(0.45, w * 0.26)], o.lw * 0.5, { seed: o.seed });
    ln(g, [at(0.97, -w * 0.25), at(0.83, -w * 0.24), at(0.8, 0), at(0.83, w * 0.24), at(0.97, w * 0.22)], o.lw * 0.42, { seed: o.seed + 2, p: 'flat' });      // the nail
  }
  // palm down, fingers pointing right, the thumb on the far side: the hand that slaps the bill. o.spread, o.chub
  function handSlap(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(o.flip ? -s : s, s);
    const sp = o.spread ?? 1, sd = o.seed || 1, lw = o.lw || 5, q = o.chub || 0, L = 1 - 0.2 * q, W = 1 + 0.3 * q, fo = (i) => ({ lw, seed: sd + i, chub: q }), fa = o.fa || [0, 0, 0, 0], fl = o.fl || [1, 1, 1, 1], ta = o.ta || 0;   // fa: each finger's own angle; fl: how far it's stretched (a curled finger is a short one); ta: the thumb
    g.save(); g.translate(20, -20); g.rotate(ta); g.translate(-20, 20);
    tube(g, [[14, -18, 44 * W], [48, -42 - 4 * q, 35 * W], [72, -60 - 5 * q, 28 * W], [92 - 4 * q, -71 - 6 * q, 28 * W], [110 - 10 * q, -78 - 6 * q, 22 * W], [123 - 14 * q, -81 - 6 * q, 17 * W]], { lw, seed: sd + 9, wa: 1.3, wb: 0.8 });
    ln(g, [[128 - 14 * q, -90 - 6 * q], [115 - 12 * q, -90 - 6 * q], [110 - 12 * q, -81 - 6 * q], [117 - 13 * q, -73 - 6 * q], [128 - 14 * q, -75 - 6 * q]], lw * 0.42, { seed: sd, p: 'flat' }); g.restore();
    finger(g, 98, -30, -0.22 * sp + fa[0], 90 * L * fl[0], 25 * W, -5, fo(1)); finger(g, 106, -7, -0.05 * sp + fa[1], 101 * L * fl[1], 26 * W, -4, fo(2)); finger(g, 102, 16, 0.12 * sp + fa[2], 93 * L * fl[2], 25 * W, 3, fo(3)); finger(g, 91, 35, 0.33 * sp + fa[3], 74 * L * fl[3], 22 * W, 4, fo(4));
    const b = 6 * q, back = [[-40, -29 - b], [0, -31 - b], [34, -41 - b], [70, -46 - b], [98, -42 - b * 0.6], [115, -24], [119, 0], [113, 25], [96, 44 + b * 0.6], [66, 46 + b], [30, 38 + b], [-40, 31 + b]];
    shape(g, back, PAPER); wash(g, [[-44, 12], [20, 14], [60, 22], [100, 36], [92, 46 + b], [60, 47 + b], [26, 39 + b], [-44, 32 + b]], 0.17, { seed: sd, rough: 5 });
    for (const [a, b2, c, d] of [[109, -19, 124, -22], [113, 4, 129, 5], [104, 26, 117, 32]]) ln(g, [[a, b2], [(a + c) / 2, (b2 + d) / 2], [c, d]], 6.5, { p: 'in', seed: sd + b2 });
    ln(g, [[-44, -29 - b], [0, -31 - b], [30, -39 - b]], lw, { p: 'flat', seed: sd + 20 }); ln(g, [[-44, 31 + b], [30, 38 + b], [66, 47 + b], [95, 45 + b * 0.6]], lw * 2, { p: 'out', seed: sd + 21 });
    for (const [a, e] of [[101, -31], [108, -8], [104, 15], [93, 35]]) ln(g, [[a - 7, e - 9], [a + 1, e - 3], [a, e + 5], [a - 8, e + 9]], lw * 0.62, { seed: sd + e });
    if (q < 0.5) for (const [a, e] of [[101, -31], [108, -8], [104, 15]]) ln(g, [[a - 22, e * 0.93], [a - 44, e * 0.76], [a - 66, e * 0.58]], lw * 0.45, { p: 'in', seed: sd + e + 1 });
    else for (const [a, e] of [[-26, -8], [-14, 6], [-2, -10], [8, 4], [-30, 12], [20, -8]]) ln(g, [[a, e], [a + 8, e - 5], [a + 17, e - 4]], lw * 0.36, { p: 'in', seed: sd + a });
    g.restore();
  }

  // ---------------------------------------------------------------- the tall one: bald, long, taped glasses
  // e.eyes 'glare' = nothing but light on the lenses (he's fighting); any other shows his eyes
  function tallQ(g, x, y, s, o = {}) {
    const e = { eyes: 'glare', look: [3, 1], brow: 0, mouth: 'grin', wind: 0, ...o.e }, sd = o.seed || 1;
    const { W: Wp, brush, ln, shape, poly, mass, drag, wash } = giver(e, 63, -46), hx = e.hx || 0, hy = e.hy || 0, jw = e.jaw || 0;
    const J = (P) => P.map(([a, b], i) => [a + (noise(i * 1.7 + a, sd, 3) - 0.5) * 1.6, b + (noise(i * 1.3 + b, sd, 7) - 0.5) * 1.6]);
    const l = (P, w, q = {}) => ln(g, J(P), w, { seed: sd * 13 + P.length * 7 + (P[0][0] | 0), ...q });
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(o.flip ? -s : s, s);
    const wd = e.wind;
    for (const [P, w] of [[[[-40, -44], [-74, -58 - wd * 8], [-112 - wd * 26, -58 - wd * 26]], 17], [[[-48, -30], [-86, -36 - wd * 6], [-122 - wd * 30, -22 - wd * 26]], 19], [[[-52, -16], [-86, -10 - wd * 6], [-110 - wd * 30, 12 - wd * 20]], 17], [[[-54, -2], [-74, 12], [-88 - wd * 20, 36 - wd * 12]], 13]]) brush(g, P.map(([a, b], i) => [a + hx * i * 0.4, b + hy * i * 0.5, w * (1 - i * 0.32)]), { dry: 0.6, wet: 0.2, rag: 1.4, seed: sd + w });
    shape(g, [[-6, -106], [28, -102], [54, -82], [65, -54], [61, -34], [69, -8], [61, 14], [51, 40], [47, 70], [35, 98], [14, 108], [-8, 100], [-30, 72], [-42, 40], [-50, 8], [-62, -10], [-76, -42], [-70, -78], [-42, -100]]);
    // the dark side: temple, behind the cheekbone, under the jaw
    mass(g, [[-26, -44], [-22, -14], [-4, 12], [-14, 30], [-10, 56], [0, 82], [14, 107], [-8, 101], [-31, 73], [-43, 40], [-51, 8], [-63, -10], [-77, -42], [-72, -66], [-48, -58]], { seed: sd, rough: 1.4 });
    drag(g, [[-24, -42], [-20, -14], [-6, 8]], [30, 8], { w: 17, seed: sd + 1 }); drag(g, [[-14, 32], [-10, 56], [2, 84]], [34, -9], { w: 18, seed: sd + 2 }); drag(g, [[-70, -64], [-54, -62], [-38, -52]], [12, -36], { w: 15, seed: sd + 3 });
    wash(g, [[-12, 14], [20, 20], [34, 40], [18, 66], [22, 96], [8, 106], [-10, 80]], 0.2, { seed: sd });
    // ear, white against it
    shape(g, [[-36, -20], [-50, -30], [-64, -18], [-63, 8], [-53, 27], [-40, 20]]); l([[-40, -18], [-52, -22], [-58, -8], [-52, 8]], 4.4); l([[-46, -8], [-50, 0], [-46, 12]], 3.4);
    // hollow under the cheekbone
    brush(g, [[-6, 20, 10], [10, 30, 15], [18, 46, 9], [14, 60, 4]], { dry: 0.7, wet: 0.3, seed: sd + 4 });
    // skull, brow, cheek, chin
    l([[-72, -60], [-62, -86], [-38, -102], [-6, -107], [28, -103], [55, -83], [66, -54]], 6.4); l([[60, -36], [70, -8], [62, 14], [52, 40], [47, 66]], 6.6); l([[49, 60], [36, 98], [14, 109], [-6, 102]], 9);
    // three long hairs that have seen better days
    for (const [P, w] of [[[[-62, -64], [-26, -106], [18, -116 - wd * 12], [58 - wd * 60, -98 - wd * 36]], 3.6], [[[-66, -56], [-34, -98], [10, -110 - wd * 8], [50 - wd * 50, -96 - wd * 26]], 3], [[[-56, -72], [-20, -114], [24, -124 - wd * 14], [68 - wd * 70, -112 - wd * 44]], 2.8]].slice(e.bare ? 2 : 0)) l(P.map(([a, b], i) => [a + hx * [0, 0.2, 0.75, 1.5][i], b + hy * [0, 0.3, 0.8, 1.4][i]]), w, { p: 'in' });
    if (!e.bare) { l([[-10, -78], [16, -84], [46, -75]], 3.8); l([[-8, -66], [18, -71], [52, -62]], 4.2); }
    const lx = e.look[0], ly = e.look[1];
    const eye = (cx, cy, w, k) => {
      if (e.eyes === 'shut') { l([[cx - w, cy - 1], [cx, cy + 6], [cx + w, cy - 2]], 5.4); return; }
      if (e.eyes === 'happy') { l([[cx - w, cy + 4], [cx, cy - 8], [cx + w, cy + 3]], 6); return; }
      const li = e.lid ?? 1; if (li < 0.22) { l([[cx - w, cy - 1], [cx, cy + 6], [cx + w, cy - 2]], 5.4); return; }
      const up = (e.eyes === 'wide' ? 12 : e.eyes === 'open' ? 9 : 4.5) * li + (li < 1 ? (li - 1) * 3 : 0), dn = e.eyes === 'wide' ? 10 : 6, pr = e.eyes === 'wide' ? 3.6 : 5.2;
      g.save(); g.beginPath(); I.trace(g, Wp([[cx - w, cy + 1], [cx, cy - up], [cx + w, cy], [cx, cy + dn]])); g.clip(); dot(g, cx + lx * k, cy + ly, pr * k, INK, pr * 1.12); g.restore();
      l([[cx - w - 2, cy + 2], [cx - w * 0.2, cy - up], [cx + w + 2, cy + 0]], 6.4); l([[cx - w * 0.8, cy + 5], [cx, cy + dn + 1], [cx + w * 0.8, cy + 4]], 2.8);
    };
    const gl = e.gl || 0, sl = (P) => P.map(([a, b]) => [a + gl * 30, b]);
    const glare = (P, q) => { shape(g, P); if (e.eyes === 'glare') { g.save(); g.beginPath(); I.trace(g, Wp(P)); g.clip(); poly(g, sl(q), INK); g.restore(); } };
    // far lens
    glare([[47, -37], [62, -39], [76, -34], [76, -8], [67, 2], [51, 1]], [[72, -44], [77, -44], [58, 8], [53, 8]]);
    if (e.eyes !== 'glare') eye(62, -15, 9, 0.8);
    l([[47, -37], [62, -39], [77, -35], [77, -8], [68, 3], [51, 2], [47, -14], [47, -37]], 8, { p: 'flat' });
    // nose: a hook with its own shadow
    shape(g, [[36, -26], [48, -22], [60, -2], [82, 16], [86, 28], [72, 37], [52, 34], [40, 22]]);
    poly(g, [[50, 24], [64, 27], [86, 24], [80, 35], [66, 39], [50, 36]], INK); l([[48, -14], [55, -2], [70, 7], [85, 18], [87, 28]], 6.6, { p: 'out' }); l([[50, 34], [44, 27], [49, 18]], 4.4);
    // near lens, the tape, the arm
    glare([[-13, -39], [14, -41], [41, -38], [44, -14], [37, 5], [12, 9], [-11, 4], [-16, -16]], [[22, -50], [31, -50], [9, 16], [0, 16]]);
    if (e.eyes === 'glare') { g.save(); g.beginPath(); I.trace(g, [[-13, -39], [14, -41], [41, -38], [44, -14], [37, 5], [12, 9], [-11, 4], [-16, -16]]); g.clip(); poly(g, sl([[37, -50], [40, -50], [18, 16], [15, 16]]), INK); wash(g, [[-20, -4], [44, -10], [44, 14], [-20, 14]], 0.2, { rough: 2 }); g.restore(); } else eye(17, -14, 14, 1);
    l([[-14, -39], [14, -42], [42, -39], [45, -14], [38, 5], [12, 10], [-12, 5], [-17, -16], [-14, -39]], 10, { p: 'flat' }); l([[-14, -26], [-32, -26], [-46, -20]], 7.4, { p: 'flat' });
    g.save(); g.translate(46, -25); g.rotate(-0.1); poly(g, [[-13, -7], [12, -9], [14, 6], [-11, 8]], PAPER); l([[-13, -7], [12, -9], [14, 6], [-11, 8], [-13, -7]], 2.6, { p: 'flat' }); l([[-9, 7], [-3, -8]], 1.8, { p: 'flat' }); l([[2, 7], [8, -8]], 1.8, { p: 'flat' }); l([[12, -9], [18, -13]], 2.2, { p: 'in' }); g.restore();
    // brows: two slashes
    const bt = e.brow * 11;
    brush(g, [[-18, -50 - bt * 0.6, 10], [10, -62 + bt * 0.1, 15], [42, -48 + bt, 9]], { dry: 0.5, wet: 0.35, rag: 1.4, seed: sd + 40 }); brush(g, [[50, -48 + bt, 9], [66, -57, 12], [84, -46 - bt * 0.5, 6]], { dry: 0.5, wet: 0.35, rag: 1.4, seed: sd + 41 });
    if (e.eyes !== 'glare') { l([[-2, 16], [16, 21], [34, 16]], 3.2); }
    const m = e.mouth;
    if (m === 'grin') {                                                            // every tooth, politely
      const o1 = jw > 0.06; shape(g, [[6, 50], [30, 57], [62, 42], [58, 60], [38, 78], [14, 72]], o1 ? INK : PAPER);
      if (o1) { I.poly(g, [[7, 51], [30, 58], [61, 43], [59, 54], [33, 68], [10, 61]], PAPER); const d = 15 * jw; I.poly(g, [[13, 66 + d], [33, 71 + d], [57, 58 + d], [54, 64 + d], [37, 77 + d], [16, 72 + d]], PAPER); }
      l([[1, 47], [30, 58], [65, 40]], 6.4); l([[5, 54], [14, 73], [37, 79], [57, 62], [64, 42]], 6.4); if (!o1) l([[9, 61], [33, 68], [60, 52]], 2.4);
      for (const [a, b, c, d] of [[15, 55, 16, 72], [25, 58, 26, 77], [36, 58, 37, 78], [46, 53, 47, 72], [54, 48, 55, 64]]) { if (!o1) l([[a, b], [c, d]], 2.4, { p: 'flat' }); else { I.ln(g, [[a, b], [a + 0.5, b + 10]], 2.4, { p: 'flat' }); I.ln(g, [[c, d - 7 + 15 * jw], [c, d - 1 + 15 * jw]], 2.4, { p: 'flat' }); } }
      l([[42, 36], [22, 40], [-2, 50]], 4.2); l([[66, 36], [71, 44], [66, 50]], 4); l([[22, 88], [32, 90], [40, 85]], 3.4);
    } else if ((m === 'flat' || m === 'sad') && jw > 0.12) { const q = m === 'sad' ? 3 : 0, d = 13 * jw; I.shape(g, [[16, 60 + q], [36, 57 + q], [55, 54 + q], [56, 58 + q + d * 0.5], [40, 62 + q + d], [22, 62 + q + d * 0.8]], INK); I.ln(g, [[12, 61 + q], [35, 57 + q], [58, 53 + q]], 6, { seed: sd }); l([[42, 36], [22, 42], [8, 58]], 3.8); l([[24, 72], [34, 73], [44, 69]], 3); }
    else if (m === 'flat') { l([[12, 60], [34, 60], [57, 53]], 6); l([[42, 36], [22, 42], [8, 58]], 3.8); l([[24, 72], [34, 73], [44, 69]], 3); }
    else if (m === 'sad') { l([[12, 67], [34, 56], [57, 58]], 6.4); l([[42, 36], [20, 44], [8, 64]], 4); l([[24, 73], [36, 70], [47, 71]], 3.2); }
    else if (m === 'chew') { shape(g, [[-16, 40], [10, 34], [34, 44], [40, 62], [26, 80], [0, 82], [-18, 66]]); l([[-14, 44], [8, 36], [32, 44], [40, 60]], 5); l([[-14, 68], [2, 82], [24, 80]], 5); l([[36, 62], [48, 58], [60, 60]], 6.4); l([[52, 70], [58, 71]], 3); }
    else if (m === 'shout') { shape(g, [[8, 44], [36, 40], [62, 40], [62, 68], [44, 94], [18, 86]], INK); shape(g, [[16, 48], [36, 44], [57, 45], [55, 54], [36, 57], [18, 58]]); shape(g, [[24, 80], [40, 74], [54, 78], [44, 90], [30, 88]], GREY(0.3)); l([[42, 36], [14, 38], [-6, 54]], 4.4); }
    g.restore();
  }

  // ---------------------------------------------------------------- the round one: flat cap, walrus moustache
  // e.eyes 'glare' = two slits in the shadow of the peak; e.cap = how far the cap is off his brow
  function roundQ(g, x, y, s, o = {}) {
    const e = { eyes: 'glare', look: [3, 1], brow: 0, mouth: 'grin', wind: 0, ...o.e }, sd = o.seed || 1, wd = e.wind;
    const { W: Wp, brush, ln, shape, poly, mass, drag, lift, wash } = giver(e, 68, -60), hx = e.hx || 0, hy = e.hy || 0, jw = e.jaw || 0;
    const J = (P) => P.map(([a, b], i) => [a + (noise(i * 1.7 + a, sd, 13) - 0.5) * 1.6, b + (noise(i * 1.3 + b, sd, 17) - 0.5) * 1.6]);
    const l = (P, w, q = {}) => ln(g, J(P), w, { seed: sd * 17 + P.length * 5 + (P[0][0] | 0), ...q });
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(o.flip ? -s : s, s);
    for (const [P, w] of [[[[-60, -34], [-86, -26 - wd * 6], [-108 - wd * 24, -4 - wd * 26]], 17], [[[-64, -24], [-88, -8 - wd * 6], [-100 - wd * 24, 18 - wd * 22]], 15]]) brush(g, P.map(([a, b], i) => [a, b, w * (1 - i * 0.3)]), { dry: 0.6, wet: 0.1, rag: 1.4, seed: sd + w });
    shape(g, [[-10, -96], [34, -92], [66, -66], [80, -30], [86, 6], [83, 44], [65, 78], [29, 98], [-16, 101], [-57, 87], [-87, 52], [-93, 10], [-86, -34], [-62, -74]]);
    // the dark side: behind the ear, under the jaw
    mass(g, [[-88, -34], [-60, -40], [-46, -20], [-44, 12], [-40, 40], [-22, 66], [8, 84], [46, 90], [28, 100], [-16, 102], [-58, 88], [-88, 52], [-94, 10]], { seed: sd, rough: 1.4 });
    drag(g, [[-44, 4], [-42, 40], [-26, 64]], [19, -5], { w: 16, seed: sd + 1 }); drag(g, [[-24, 66], [6, 85], [40, 91]], [8, -17], { w: 15, seed: sd + 2 }); wash(g, [[-42, 0], [-26, 20], [-18, 46], [10, 74], [48, 88], [20, 98], [-30, 70]], 0.16, { seed: sd });
    l([[86, 30], [82, 52], [66, 78], [44, 92]], 7); l([[82, -26], [88, 4], [85, 30]], 6);
    // ear
    shape(g, [[-46, -14], [-60, -26], [-76, -13], [-74, 14], [-62, 32], [-48, 23]]); l([[-50, -14], [-61, -18], [-68, -6], [-62, 12]], 4.4); l([[-56, -4], [-60, 6], [-54, 17]], 3.4);
    const lx = e.look[0], ly = e.look[1], bt = e.brow * 9;
    if (!o.bald) { wash(g, [[-46, -50], [92, -50], [90, -30], [60, -26], [20, -26], [-20, -26], [-40, -34]], 0.34, { seed: sd + 5, rough: 4 }); drag(g, [[-40, -46], [0, -48], [50, -48], [88, -46]], [-2, 17], { w: 14, seed: sd + 6, even: true }); }
    if (e.eyes === 'glare') {                                                       // screwed up with goodwill
      for (const [cx, w, k] of [[24, 15, 1], [70, 11, 0.8]]) {
        g.save(); g.beginPath(); I.trace(g, [[cx - w, -11], [cx - 2, -17], [cx + w, -11], [cx, -5]]); g.clip(); dot(g, cx + lx * k * 1.2, -11, 5.6 * k, INK, 6.4); g.restore();
        l([[cx - w - 4, -9], [cx - 3, -18], [cx + w + 3, -11]], 7.4); l([[cx - w + 1, -6], [cx + 1, -1], [cx + w - 1, -6]], 4.4);
      }
      l([[6, -8], [-8, -13]], 3.6, { p: 'in' }); l([[6, -5], [-9, -4]], 3.6, { p: 'in' }); l([[7, -2], [-6, 6]], 3.2, { p: 'in' });
      l([[6, 9], [24, 14], [42, 8]], 3.6);
      brush(g, [[-2, -26 - bt * 0.5, 11], [22, -35, 17], [50, -22 + bt, 9]], { dry: 0.5, wet: 0.35, rag: 1.5, seed: sd + 50 }); brush(g, [[58, -22 + bt, 8], [72, -34, 13], [90, -26 - bt * 0.5, 5]], { dry: 0.5, wet: 0.35, rag: 1.5, seed: sd + 51 });
    } else {
      const eye = (cx, cy, w, k) => {
        if (e.eyes === 'shut') { l([[cx - w, cy - 1], [cx, cy + 5], [cx + w, cy - 2]], 5.6); return; }
        if (e.eyes === 'happy') { l([[cx - w, cy + 4], [cx, cy - 8], [cx + w, cy + 3]], 6); return; }
        const li = e.lid ?? 1; if (li < 0.22) { l([[cx - w, cy - 1], [cx, cy + 5], [cx + w, cy - 2]], 5.6); return; }
        const up = (e.eyes === 'wide' ? 12 : e.eyes === 'open' ? 9 : 4.5) * li + (li < 1 ? (li - 1) * 3 : 0), dn = e.eyes === 'wide' ? 10 : 5.5, pr = e.eyes === 'wide' ? 3.6 : 5.2;
        g.save(); g.beginPath(); I.trace(g, Wp([[cx - w, cy + 1], [cx, cy - up], [cx + w, cy], [cx, cy + dn]])); g.clip(); dot(g, cx + lx * k, cy + ly, pr * k, INK, pr * 1.1); g.restore();
        l([[cx - w - 2, cy + 3], [cx - w * 0.2, cy - up], [cx + w + 2, cy + 1]], 6.4); l([[cx - w * 0.8, cy + 5], [cx, cy + dn + 1], [cx + w * 0.8, cy + 4]], 2.8);
        l([[cx - w - 3, cy + 4], [cx - w - 11, cy + 1]], 3.2); l([[cx - w - 3, cy + 7], [cx - w - 10, cy + 11]], 2.8);
      };
      eye(24, -12, 12, 1); eye(69, -13, 9, 0.8); l([[8, 6], [24, 12], [40, 7]], 3.4);
      brush(g, [[2, -31 - bt * 0.5, 10], [24, -40, 14], [48, -30 + bt, 8]], { dry: 0.45, wet: 0.3, rag: 1.3, seed: sd + 50 }); brush(g, [[58, -31 + bt, 8], [72, -39, 11], [88, -30 - bt * 0.5, 5]], { dry: 0.45, wet: 0.3, rag: 1.3, seed: sd + 51 });
    }
    l([[-12, 10], [-20, 26], [-13, 44]], 4.6);
    // nose: a potato with a shadow
    shape(g, [[48, 6], [51, -6], [66, -11], [84, -3], [90, 13], [80, 27], [58, 27], [48, 17]]);
    mass(g, [[49, 17], [62, 21], [90, 12], [85, 24], [72, 30], [57, 28]], { seed: sd + 8, rough: 0.8 }); l([[52, -8], [48, 4], [48, 16], [56, 26]], 5); l([[62, -11], [84, -4], [91, 12], [82, 26]], 6.8); l([[60, 0], [66, -3], [72, -1]], 2.6);
    const m = e.mouth;
    if (m === 'shout' || m === 'laugh') { shape(g, [[22, 54], [56, 50], [90, 52], [88, 78], [64, 98], [32, 88]], INK); if (m === 'laugh') shape(g, [[28, 58], [56, 55], [86, 57], [84, 66], [56, 68], [30, 68]]); shape(g, [[40, 88], [58, 80], [78, 82], [64, 94], [46, 93]], GREY(0.3)); }
    else if (m === 'bite') {                                                         // the bill, in his teeth
      shape(g, [[22, 54], [56, 56], [92, 50], [90, 100], [58, 108], [28, 102]], INK);
      poly(g, [[-46, 70], [138, 58], [143, 94], [-40, 110]], INK); poly(g, [[-48, 64], [137, 52], [141, 86], [-43, 102]], RED); poly(g, [[-45, 92], [140, 78], [141, 86], [-43, 102]], I.RED_D); lift(g, [[-36, 71, 3], [40, 66, 5], [120, 60, 2]], { col: '#ff6a58', dry: 0.9, seed: 2 });
      poly(g, [[-48, 70], [-72, 74], [-69, 92], [-44, 91]], PAPER); l([[-48, 70], [-73, 74], [-70, 93], [-44, 91]], 3.6, { p: 'flat' }); l([[-49, 64], [-43, 103]], 3.4, { p: 'flat' });
      for (const [a, b] of [[34, 72], [46, 73], [58, 73], [70, 71], [81, 69]]) { shape(g, [[a - 6, 52], [a + 6, 52], [a + 5, b], [a - 5, b]], PAPER); l([[a - 6, 54], [a - 5, b], [a + 5, b], [a + 6, 54]], 2.2, { p: 'flat' }); }
    }
    else if (m === 'grin') { const o1 = jw > 0.06, d = 15 * jw; shape(g, [[20, 58], [54, 62], [92, 54], [84, 76], [56, 86], [30, 77]], o1 ? INK : PAPER);
      if (o1) { I.poly(g, [[22, 58], [54, 62], [91, 55], [87, 66], [56, 74], [27, 68]], PAPER); I.poly(g, [[31, 73 + d], [56, 79 + d], [82, 71 + d], [80, 77 + d], [56, 85 + d], [33, 78 + d]], PAPER); }
      l([[22, 62], [32, 79], [56, 87], [82, 78], [92, 58]], 6.4); if (!o1) l([[26, 68], [56, 74], [88, 65]], 2.4); for (const a of [36, 47, 58, 69, 79]) { if (!o1) l([[a, 64], [a, 82]], 2.4, { p: 'flat' }); else { I.ln(g, [[a, 62], [a, 72]], 2.4, { p: 'flat' }); I.ln(g, [[a, 77 + d], [a, 83 + d]], 2.4, { p: 'flat' }); } } }
    else if (jw > 0.12) { const d = 14 * jw; I.shape(g, [[36, 70], [56, 72], [76, 69], [74, 76 + d * 0.6], [56, 80 + d], [40, 77 + d * 0.7]], INK); }
    else { l([[34, 76], [56, 80], [78, 74]], 4.4); }
    // the moustache
    const up = (m === 'grin' ? -7 : m === 'sad' ? 7 : m === 'laugh' ? -10 : m === 'bite' ? -9 : 0) - (e.mu || 0) * 7;
    const ms = [[70, 27], [52, 24], [26, 25 + up * 0.5], [-2 + hx * 0.4, 40 + up + hy * 0.3], [-26 - wd * 12 + hx, 62 + up * 2 - wd * 22 + hy], [-6 + hx * 0.6, 66 + up * 1.5 - wd * 6 + hy * 0.6], [22, 67 + up * 0.7], [50, 58], [68, 48]], th = (30 + up * 2.3 - wd * 32) * Math.PI / 180, ct = Math.cos(th), st = Math.sin(th), md = [84 + ct * 21 + hx * 0.5, 41 + st * 21 + hy * 0.4], tp = [84 + ct * 41 + hx, 41 + st * 41 + hy], mf = [[66, 28], [82, 27 + Math.min(0, up) * 0.2], [md[0] + st * 12, md[1] - ct * 12], tp, [md[0] - st * 8, md[1] + ct * 8], [82, 53], [66, 46]];
    mass(g, ms, { seed: sd + 60, rough: 2 }); mass(g, mf, { seed: sd + 61, rough: 2 });
    brush(g, [[30, 42 + up * 0.6, 30], [-4, 52 + up, 26], [-36 - wd * 22 + hx * 1.4, 70 + up * 2 - wd * 34 + hy * 1.4, 12]], { dry: 0.7, wet: 0.35, rag: 1.7, seed: sd + 62 }); brush(g, [[84, 40, 24], [...md, 18], [tp[0] + ct * 11 + hx * 0.4, tp[1] + st * 11 + hy * 0.4, 7]], { dry: 0.7, wet: 0.3, rag: 1.7, seed: sd + 63 });
    drag(g, [[4, 58 + up], [28, 60 + up * 0.6], [52, 52]], [-8, 13], { w: 13, seed: sd + 64 });
    lift(g, [[56, 34, 4], [26, 38 + up * 0.7, 6], [-10, 52 + up * 1.7 - wd * 12, 2]], { seed: sd + 5, dry: 0.97 }); lift(g, [[80, 35, 3], [md[0] + st * 4, md[1] - ct * 4, 5], [84 + ct * 34 + hx * 0.8, 41 + st * 34 + hy * 0.8, 2]], { seed: sd + 7, dry: 0.97 });
    if (o.bald) {                                                                    // under the cap: nothing, or dinner
      shape(g, [[-88, -28], [-86, -62], [-60, -98], [-14, -116], [34, -112], [70, -84], [86, -44], [84, -24], [40, -40], [-20, -40], [-62, -26]]); wash(g, [[-86, -34], [-84, -62], [-60, -96], [-30, -100], [-52, -66], [-58, -30]], 0.2, { seed: sd, dir: 1.2 });
      l([[-88, -20], [-86, -62], [-60, -98], [-14, -117], [34, -113], [70, -85], [87, -40]], 7.4, { p: 'flat' }); l([[20, -96], [44, -90], [58, -76]], 4, { p: 'in' }); l([[-4, -72], [24, -78], [54, -70]], 3.4); l([[2, -58], [28, -63], [58, -56]], 3.8);
      for (const [P, w] of [[[[-70, -40], [-92, -36], [-106, -20]], 15], [[[-72, -30], [-96, -20], [-104, 2]], 13]]) brush(g, P.map(([x1, y1], i) => [x1, y1, w * (1 - i * 0.3)]), { dry: 0.6, wet: 0.1, rag: 1.4, seed: sd + w });
      brush(g, [[2, -31 - bt * 0.5, 10], [24, -40, 14], [48, -30 + bt, 8]], { dry: 0.45, wet: 0.3, rag: 1.3, seed: sd + 50 }); brush(g, [[58, -31 + bt, 8], [72, -39, 11], [86, -30 - bt * 0.5, 5]], { dry: 0.45, wet: 0.3, rag: 1.3, seed: sd + 51 });
      if (o.onHead) o.onHead(g);
    } else {
    // the cap
    mass(g, [[-97, -26], [-100, -60], [-76, -96], [-34, -119], [16, -123], [62, -108], [88, -78], [95, -48], [66, -46], [20, -50], [-26, -44], [-66, -32]], { seed: sd + 70, rough: 1.8 });
    mass(g, [[40, -58], [76, -62], [110, -54], [136, -36], [130, -26], [98, -35], [66, -40], [42, -44]], { seed: sd + 71, rough: 1.4 });
    if (!e.bare) { lift(g, [[-86, -58, 6], [-48, -92, 13], [10, -103, 13], [54, -90, 4]], { seed: sd + 72, dry: 0.92 }); lift(g, [[-70, -48, 3], [-20, -64, 5], [40, -68, 4], [74, -65, 2]], { seed: sd + 73, dry: 0.92 }); } lift(g, [[58, -52, 2], [92, -49, 4], [120, -37, 2]], { seed: sd + 74, dry: 0.7 });
    { const [[bx, by]] = Wp([[6, -124]]); dot(g, bx, by, 7, INK, 5); }
    }
    g.restore();
  }

  // ---------------------------------------------------------------- the waiter: a helmet, bags under his eyes, nothing to say
  function waiterF(g, x, y, s, o = {}) {
    const e = { eyes: 'tired', look: [0, 0], brow: 0, mouth: 'flat', visor: 0, ...o.e }, sd = o.seed || 1;
    const { W: Wp, brush, pen, ln, shape, poly, mass, drag, lift, wash } = giver(e, 200, 0), li = e.lid ?? 1;
    const J = (P) => P.map(([a, b], i) => [a + (noise(i * 1.7 + a, sd, 23) - 0.5) * 1.4, b + (noise(i * 1.3 + b, sd, 27) - 0.5) * 1.4]);
    const l = (P, w, q = {}) => ln(g, J(P), w, { seed: sd * 19 + P.length * 3 + (P[0][0] | 0), ...q });
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(o.flip ? -s : s, s);
    shape(g, [[-98, 36], [-106, -14], [-96, -68], [-58, -116], [0, -132], [58, -116], [96, -68], [106, -14], [98, 36], [78, 48], [-78, 48]]);
    // the shell's dark side and its stripe
    mass(g, [[62, -112], [97, -68], [107, -14], [99, 36], [80, 47], [74, 10], [78, -30], [82, -60], [74, -88]], { seed: sd, rough: 1.4 }); drag(g, [[76, -88], [84, -58], [80, -30], [76, 10]], [-32, -5], { w: 17, seed: sd + 1 }); wash(g, [[40, -110], [66, -96], [82, -50], [74, 10], [70, -20], [60, -62]], 0.16, { seed: sd });
    shape(g, [[-70, -30], [-67, 20], [-52, 66], [-24, 97], [0, 104], [24, 97], [52, 66], [67, 20], [70, -30], [30, -50], [-30, -50]]);
    // the dark under the helmet, and his fringe coming down out of it
    mass(g, [[-72, -20], [-70, -46], [-30, -58], [30, -58], [70, -46], [72, -20], [52, -30], [30, -36], [0, -38], [-30, -36], [-52, -30]], { seed: sd + 2, rough: 1.2 });
    for (const [P, w] of [[[[-52, -44], [-58, -20], [-50, 4]], 15], [[[-34, -48], [-42, -24], [-30, -6]], 19], [[[-12, -50], [-18, -26], [-2, -6]], 21], [[[14, -50], [14, -30], [28, -14]], 18], [[[38, -48], [42, -28], [54, -12]], 16]]) pen(g, J(P).map(([a, b], i) => [a, b, w * (1 - i * 0.47)]), { seed: sd + (P[0][0] | 0) });
    // the lit side of the face, the dark side of the jaw
    mass(g, [[68, 10], [60, 46], [38, 84], [10, 103], [26, 97], [54, 66], [69, 20]], { seed: sd + 5, rough: 0.8 }); drag(g, [[66, 22], [56, 58], [36, 86]], [-22, -7], { w: 14, seed: sd + 6 }); wash(g, [[68, 0], [52, 10], [42, 50], [16, 92], [30, 94], [54, 66], [68, 24]], 0.16, { seed: sd + 1, rough: 5 });
    l([[-68, 12], [-55, 62], [-27, 96], [0, 106], [26, 97]], 7);
    const lx = e.look[0], ly = e.look[1];
    for (const k of [-1, 1]) {
      const cx = 31 * k;
      if (e.eyes === 'shut' || (li < 0.22 && e.eyes !== 'tight' && e.eyes !== 'happy')) { l([[cx - 18, 6], [cx, 13], [cx + 18, 6]], 6.4); }
      else if (e.eyes === 'happy') { l([[cx - 20, 12], [cx - 9, -2], [cx, -6], [cx + 9, -2], [cx + 20, 12]], 8.4, { p: 'flat' }); }
      else if (e.eyes === 'tight') { l([[cx - 18 * k, 0], [cx + 13 * k, 8]], 7.4, { p: 'out' }); l([[cx - 18 * k, 16], [cx + 13 * k, 8]], 6.4, { p: 'out' }); l([[cx + 18 * k, 1], [cx + 25 * k, -4]], 3.4); l([[cx + 18 * k, 13], [cx + 26 * k, 17]], 3.4); }
      else {
        const lid = lerp(9, e.eyes === 'open' ? -8 : e.eyes === 'wide' ? -13 : 1, li);
        g.save(); g.beginPath(); I.trace(g, Wp([[cx - 18, 5], [cx - 8, lid], [cx + 8, lid], [cx + 18, 5], [cx, 15]])); g.clip(); dot(g, cx + lx, 5 + ly, e.eyes === 'wide' ? 4.4 : 7, INK, e.eyes === 'wide' ? 4.8 : 7.8); g.restore();
        l([[cx - 21, 5], [cx - 10, lid], [cx + 10, lid], [cx + 21, 5]], 8.4, { p: 'flat' }); l([[cx - 12, 14], [cx, 17], [cx + 12, 14]], 2.6);
      }
      if (e.brow) l([[cx - 20 * k, -16 + e.brow * 9], [cx, -20 + e.brow * 3], [cx + 21 * k, -19 - e.brow * 5]], 7.4);
      l([[cx - 17, 24], [cx, 31], [cx + 16, 25]], 4.4); l([[cx - 9, 34], [cx + 1, 37], [cx + 11, 34]], 2.8);             // he has not slept since March
    }
    l([[4, 12], [11, 32], [12, 42], [0, 46], [-8, 43]], 4.6);
    if (e.mouth === 'flat') { l([[-20, 68], [0, 66], [22, 69]], 6); l([[-8, 79], [9, 79]], 3.4); }
    else if (e.mouth === 'grin') { shape(g, [[-34, 54], [-14, 62], [12, 62], [36, 52], [28, 78], [2, 88], [-26, 80]]); l([[-37, 51], [-14, 62], [12, 62], [39, 49]], 5.6); l([[-34, 56], [-25, 80], [2, 89], [28, 78], [37, 54]], 6); l([[-30, 68], [0, 74], [33, 66]], 2.4); for (const a of [-20, -8, 5, 18, 29]) l([[a, 58], [a, 84]], 2.2, { p: 'flat' }); l([[-41, 44], [-44, 54], [-38, 62]], 3.4); l([[43, 42], [46, 52], [40, 60]], 3.4); }
    else if (e.mouth === 'smile') { l([[-21, 69], [-4, 71], [14, 67], [28, 58]], 6.4); l([[31, 50], [36, 58], [34, 66]], 3.6); l([[-8, 81], [9, 81]], 3.4); }
    else if (e.mouth === 'wince') { shape(g, [[-27, 62], [-12, 58], [0, 61], [13, 57], [28, 62], [25, 76], [0, 79], [-24, 76]]); l([[-29, 60], [-12, 57], [0, 61], [13, 56], [30, 60]], 5); l([[-27, 74], [-10, 79], [10, 78], [28, 74]], 5); l([[-24, 68], [0, 69], [25, 67]], 2.4); for (const a of [-13, 0, 13]) l([[a, 60], [a, 77]], 2, { p: 'flat' }); l([[-31, 58], [-34, 66], [-30, 76]], 3); l([[32, 58], [35, 66], [30, 76]], 3); }
    l([[-78, 48], [-98, 37], [-107, -14], [-97, -68], [-59, -117], [0, -133], [59, -117], [97, -68]], 9); l([[-78, 48], [-71, 4], [-70, -34]], 7.4); l([[-32, -57], [0, -60], [32, -57], [70, -40]], 4.4);
    brush(g, [[-10, -132, 30], [-10, -112, 34], [-9, -96, 30]], { dry: 0.2, seed: sd + 80 }); brush(g, [[16, -131, 9], [18, -112, 11], [19, -96, 9]], { dry: 0.3, seed: sd + 81 });
    l([[-78, 42], [-52, 86], [-20, 110]], 9, { p: 'flat' }); l([[78, 42], [52, 86], [20, 110]], 9, { p: 'flat' });
    // the visor: up (0) or down (1)
    const v = e.visor;
    if (v < 0.5) {
      const d = v * 2, P = [[-103, -34], [-86, -72 + d * 40], [-46, -97 + d * 60], [0, -104 + d * 64], [46, -97 + d * 60], [86, -72 + d * 40], [103, -34], [84, -38 + d * 40], [46, -60 + d * 60], [0, -66 + d * 64], [-46, -60 + d * 60], [-84, -38 + d * 40]];
      mass(g, P, { seed: sd + 3, rough: 1.4 }); lift(g, [[-78, -58 + d * 40, 4], [-44, -80 + d * 60, 9], [-8, -87 + d * 62, 5]], { seed: sd + 6, dry: 0.7 }); lift(g, [[18, -84 + d * 62, 4], [40, -77 + d * 60, 5], [58, -68 + d * 52, 2]], { seed: sd + 7, dry: 0.7 });
    } else {
      const d = (v - 0.5) * 2, b = lerp(-6, 44, d);
      mass(g, [[-102, -40], [-52, -62], [0, -67], [52, -62], [102, -40], [97, 6], [72, b], [0, b + 10], [-72, b], [-97, 6]], { seed: sd + 4, rough: 1.4 }); lift(g, [[-76, -28, 7], [-66, 2, 13], [-48, 30 * d, 5]], { seed: sd + 6, dry: 0.5 }); lift(g, [[-52, -36, 4], [-44, -8, 7], [-32, 14 * d, 2]], { seed: sd + 7, dry: 0.5 });
    }
    for (const k of [-1, 1]) { dot(g, 101 * k, -34, 10, INK); dot(g, 101 * k, -34, 6.5, PAPER); l([[101 * k - 5, -37], [101 * k + 5, -31]], 3); }
    g.restore();
  }

  // ---------------------------------------------------------------- whole bodies, from joints
  // A figure is drawn from its joints (px): { head, rot, neck, chest, hip, shN, elN, wrN, shF, elF, wrF, knN, anN, toN, knF, anF, toF }.
  // N = the arm or leg nearer to us, F = the far one. The tall one wears a black jumper and pale trousers; the round one the reverse.
  const mid = (a, b, k = 0.5) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  function black(g, P, o = {}) {                                                   // a black limb: solid, a hair of paper round it, light dragged along it
    if (o.halo !== 0) tube(g, P.map(([x, y, w]) => [x, y, w + (o.halo || 9)]), { line: false, seed: 1 });
    tube(g, P, { line: false, col: INK, seed: 1 });
    const n = P.length, q = o.light ?? 0.22; if (q) lift(g, P.map(([x, y, w], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x + (b[1] - a[1]) / l * w * q * (o.side || 1), y - (b[0] - a[0]) / l * w * q * (o.side || 1), w * 0.16]; }), { dry: 0.97, seed: o.seed || 3 });
  }
  function pale(g, P, o = {}) {                                                    // pale cloth: a line each side, heavier underneath, folds at the bend
    const T = tube(g, P, { lw: o.lw || 9, wa: o.side === -1 ? 0.6 : 1.15, wb: o.side === -1 ? 1.15 : 0.6, seed: o.seed || 1, cap: o.cap });
    if (o.shade !== 0) { const k = o.side === -1 ? 'B' : 'A', E = T[k], n = E.length; wash(g, [...E.filter((_, i) => i % 5 === 0), ...T.S.filter((_, i) => i % 5 === 0).map((p, i) => [lerp(p[0], E[Math.min(n - 1, i * 5)][0], 0.1), lerp(p[1], E[Math.min(n - 1, i * 5)][1], 0.1)]).reverse()], o.shade || 0.16, { rough: 3, seed: o.seed || 1 }); }
    if (o.fold !== false && P.length > 2) { const [x, y, w] = P[1], a = Math.atan2(P[2][1] - P[0][1], P[2][0] - P[0][0]) + Math.PI / 2; for (const [d, r] of [[-0.18, 0.42], [0.1, 0.5], [0.34, 0.3]]) { const c = Math.cos(a), v = Math.sin(a), cx = x - v * w * d * -1, cy = y + c * w * d * -1; ln(g, [[cx + c * w * 0.5, cy + v * w * 0.5], [cx + c * w * (0.5 - r * 0.5) + v * w * 0.1, cy + v * w * (0.5 - r * 0.5) - c * w * 0.1], [cx + c * w * (0.5 - r), cy + v * w * (0.5 - r)]], (o.lw || 9) * 0.6, { p: 'in', seed: 3 }); } }
    return T;
  }
  function shoe(g, an, to, o = {}) {                                               // an old leather shoe: ankle to toe
    const dx = to[0] - an[0], dy = to[1] - an[1], l = Math.hypot(dx, dy), c = dx / l, v = dy / l, u = o.up || (c >= 0 ? 1 : -1), P = (a, b) => [an[0] + c * a * l + v * b * l * u, an[1] + v * a * l - c * b * l * u];
    shape(g, [P(-0.42, -0.36), P(-0.42, 0.2), P(-0.1, 0.36), P(0.3, 0.26), P(0.76, 0.1), P(1.1, -0.06), P(1.12, -0.36), P(0.4, -0.42)], PAPER);
    mass(g, [P(-0.36, -0.32), P(-0.38, 0.12), P(-0.12, 0.28), P(0.3, 0.2), P(0.76, 0.06), P(1.05, -0.1), P(1.06, -0.32), P(0.36, -0.36)], { seed: o.seed || 1, rough: 1 }); lift(g, [[...P(0.1, 0.1), l * 0.06], [...P(0.5, 0.06), l * 0.09], [...P(0.86, -0.06), l * 0.03]], { dry: 0.6, seed: 5 });
  }
  function sock(g, an, to, o = {}) {                                               // the shoe that got away: a sock, two stripes, and what's wrong with it
    const dx = to[0] - an[0], dy = to[1] - an[1], l = Math.hypot(dx, dy), c = dx / l, v = dy / l, u = o.up || (c >= 0 ? 1 : -1), P = (a, b) => [an[0] + c * a * l + v * b * l * u, an[1] + v * a * l - c * b * l * u];
    const Q = [P(-0.34, -0.32), P(-0.38, 0.12), P(-0.36, 0.5), P(0.04, 0.5), P(0.1, 0.26), P(0.42, 0.16), P(0.8, 0.06), P(1.0, -0.1), P(0.98, -0.32), P(0.3, -0.36)]; shape(g, Q, PAPER);
    for (const h of [0.42, 0.28]) ln(g, [P(-0.4, h), P(-0.15, h + 0.02), P(0.08, h)], l * 0.075, { p: 'flat' });
    ln(g, [...Q, Q[0], Q[1]], l * 0.08, { p: 'flat', seed: 2 }); mass(g, [P(0.74, 0.12), P(0.95, 0.04), P(1.04, -0.14), P(0.98, -0.28), P(0.8, -0.26), P(0.68, -0.06)], { rough: 0.6 });
    shape(g, [P(0.8, 0.06), P(1.0, 0.12), P(1.2, 0.0), P(1.2, -0.18), P(1.0, -0.24), P(0.82, -0.16)], PAPER); ln(g, [P(0.82, 0.07), P(1.0, 0.13), P(1.2, 0.01), P(1.21, -0.18), P(1.0, -0.25)], l * 0.06, { p: 'flat' }); ln(g, [P(1.06, 0.08), P(1.02, 0.0), P(1.1, -0.06)], l * 0.035);
  }
  // a fist, thumb over; at (x, y), pointing along a. s = its width
  function fist(g, x, y, s, a, o = {}) {
    g.save(); g.translate(x, y); g.rotate(a); if (o.flip) g.scale(1, -1); const k = s / 60; g.scale(k, k);
    shape(g, [[-34, -22], [-8, -30], [20, -31], [36, -20], [38, 2], [32, 22], [10, 30], [-16, 26], [-34, 20]], PAPER);
    ln(g, [[-36, -21], [-8, -30], [20, -32], [37, -20], [39, 3]], 6, { p: 'flat' }); ln(g, [[39, 0], [33, 23], [10, 31], [-16, 27], [-36, 20]], 8.5, { p: 'flat' });
    for (const [q, r] of [[-12, 3], [2, 2], [16, 0]]) ln(g, [[38, q - 4], [24, q - 3], [12, q + r]], 4, { p: 'in' });
    tube(g, [[-22, -12, 17], [0, -10, 17], [14, 2, 15], [16, 12, 12]], { lw: 5, seed: 3 }); g.restore();
  }
  // the bank card, drawn like a blade: from the fist along a. Black, with a pale stripe, a chip and a number
  function card(g, x, y, s, a, o = {}) {
    g.save(); g.translate(x, y); g.rotate(a); if (o.flip) g.scale(1, -1); const w = s, h = s * 0.63; if (o.thin) g.scale(1, o.thin);
    const x0 = -w * 0.18, r = (k) => [[x0 - k, -h / 2 - k], [x0 + w + k, -h / 2 - k], [x0 + w + k, h / 2 + k], [x0 - k, h / 2 + k]].flatMap((p) => [p, p, p]);
    shape(g, r(s * 0.05), PAPER); shape(g, r(0), INK); poly(g, [[x0 + w * 0.03, -h * 0.34], [x0 + w * 0.97, -h * 0.34], [x0 + w * 0.97, -h * 0.16], [x0 + w * 0.03, -h * 0.16]], PAPER);
    shape(g, [[x0 + w * 0.7, h * 0.02], [x0 + w * 0.88, h * 0.02], [x0 + w * 0.88, h * 0.3], [x0 + w * 0.7, h * 0.3]].flatMap((p) => [p, p]), PAPER); ln(g, [[x0 + w * 0.79, h * 0.02], [x0 + w * 0.79, h * 0.3]], w * 0.022, { p: 'flat' }); for (let i = 0; i < 6; i++) dot(g, x0 + w * (0.1 + i * 0.09), h * 0.18, w * 0.026, PAPER); g.restore();
  }
  // the card machine: (x, y) its middle, s its height. A slab with a big screen and round keys. o.show: 'tap' | 'no' | 'none'; o.text(g) writes on the screen
  function machine(g, x, y, s, a, o = {}) {
    g.save(); g.translate(x, y); g.rotate(a || 0); const k = s / 100; g.scale(k, k);
    const B = [[-28, -54], [0, -56], [28, -54], [35, -46], [35, 0], [33, 44], [25, 54], [0, 56], [-25, 54], [-33, 44], [-35, 0], [-35, -46]]; mass(g, B, { seed: 1, rough: 0.6 }); lift(g, [[-31.5, -40, 1.4], [-31.5, 0, 2.2], [-29, 38, 1.4]], { dry: 0.6, seed: 2 });
    shape(g, [[-27, -46], [27, -46], [27, 2], [-27, 2]].flatMap((p) => [p, p, p]), PAPER);
    const sh = o.show || 'tap'; if (o.text) o.text(g); else if (sh === 'tap') for (const r of [7, 15, 23]) { const Q = []; for (let i = 0; i <= 8; i++) { const f = -0.75 + 1.5 * i / 8; Q.push([-12 + Math.cos(f) * r, -22 + Math.sin(f) * r]); } ln(g, Q, 4.6, { p: 'flat', seed: r }); } else if (sh === 'no') { brush(g, [[-13, -36, 7], [0, -22, 8], [13, -8, 6]], { dry: 0.3, seed: 3 }); brush(g, [[13, -36, 7], [0, -22, 8], [-13, -8, 6]], { dry: 0.3, seed: 4 }); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) dot(g, -16 + j * 16, 14 + i * 13.5, 4.6, PAPER, 3.8); g.restore();
  }

  // a hand holding a bank card out in front of it, large: pointing along a. o.chub, o.flip (thumb underneath)
  function handCard(g, x, y, s, a, o = {}) {
    g.save(); g.translate(x, y); g.rotate(a); if (o.flip) g.scale(1, -1); const k = s / 100, q = o.chub || 0, W = 1 + 0.24 * q; g.scale(k, k);
    shape(g, [[-72, -34 - 6 * q], [-30, -46 - 6 * q], [14, -44], [40, -30], [46, 6], [36, 36], [4, 46 + 4 * q], [-36, 42 + 5 * q], [-72, 32 + 6 * q]], PAPER);
    ln(g, [[-76, -34 - 6 * q], [-30, -47 - 6 * q], [6, -46]], 7, { p: 'flat', seed: 1 }); ln(g, [[34, 37], [4, 47 + 4 * q], [-36, 43 + 5 * q], [-76, 32 + 6 * q]], 12, { p: 'flat', seed: 2 }); wash(g, [[-70, 14], [-20, 22], [30, 30], [6, 46], [-36, 42], [-72, 31]], 0.18, { rough: 4 });
    for (const [y0, y1, y2, w] of [[16, 26, 30, 21], [2, 10, 16, 23]]) tube(g, [[6, y0, w * W], [40, y0 + 2, w * W], [57, y1, w * W * 0.94], [44, y2 + 8, w * 0.8], [26, y2 + 7, w * 0.7]], { lw: 6, seed: y0 + 3 });
    if (o.hold) { g.save(); g.translate(96, -14); o.hold(g); g.restore(); } else card(g, 38, -16, 128, o.cardRot ?? -0.06, {});
    tube(g, [[-26, -40, 27 * W], [16, -48, 27 * W], [52, -53, 23 * W], [84, -51, 17 * W]], { lw: 6.5, seed: 7, wa: 1.2, wb: 0.8 }); ln(g, [[26, -60], [30, -48], [26, -38]], 3);
    tube(g, [[-48, 6, 34 * W], [-8, 2, 31 * W], [24, -6, 28 * W], [52, -13, 20 * W]], { lw: 7, seed: 8, wa: 1.4, wb: 0.8 }); ln(g, [[56, -22], [42, -20], [37, -11], [43, -4], [56, -6]], 3.2, { p: 'flat' }); ln(g, [[8, -10], [12, -2], [9, 8]], 3.2);
    g.restore();
  }
  // a big black sleeve or a big pale one, for close shots: folds bunch at the elbow. P from shoulder to wrist
  function sleeve(g, P, o = {}) {
    const S = spline(P, 8), M = measure(S), n = S.length, R = I.rng((o.seed || 1) * 77 + 5);
    if (o.pale) tube(g, P, { lw: o.lw || 12, seed: o.seed || 1, cap: false, wa: 1.1, wb: 0.8 }); else { tube(g, P, { line: false, col: INK, cap: false }); }
    for (let i = 0; i < (o.folds || 7); i++) {
      const u = lerp(0.12, 0.94, (i + 0.5) / (o.folds || 7)) + (R() - 0.5) * 0.04, j = Math.round(u * (n - 1)), p = S[j], w = p[2] / 2, sd = i % 2 ? 1 : -1, c = 0.55 + 0.5 * R(), q = S[Math.min(n - 1, j + Math.round(4 + R() * 5))];
      const A = [p[0] + M.nx[j] * w * 0.96 * sd, p[1] + M.ny[j] * w * 0.96 * sd], B = [lerp(p[0], q[0], 0.7) + M.nx[j] * w * 0.35 * sd, lerp(p[1], q[1], 0.7) + M.ny[j] * w * 0.35 * sd], C = [q[0] + M.nx[j] * w * (0.75 - c) * sd, q[1] + M.ny[j] * w * (0.75 - c) * sd];
      if (o.pale) ln(g, [A, B, C], (o.lw || 12) * 0.62, { p: 'in', seed: i }); else lift(g, [[...A, w * 0.03], [...B, w * 0.17], [...C, w * 0.03]], { dry: 0.8, seed: i + 3 });
    }
    if (o.pale) { const T = tubeEdges(S, M); wash(g, [...T.A.filter((_, i) => i % 5 === 0), ...S.filter((_, i) => i % 5 === 0).map((p, i) => [lerp(p[0], T.A[Math.min(n - 1, i * 5)][0], 0.25), lerp(p[1], T.A[Math.min(n - 1, i * 5)][1], 0.25)]).reverse()], 0.17, { rough: 6 }); }
  }
  const tubeEdges = (S, M) => ({ A: S.map((p, i) => [p[0] + M.nx[i] * p[2] / 2, p[1] + M.ny[i] * p[2] / 2]), B: S.map((p, i) => [p[0] - M.nx[i] * p[2] / 2, p[1] - M.ny[i] * p[2] / 2]) });

  function tall(g, J, o = {}) {
    const s = o.s || 1, sd = o.seed || 1, hs = o.hs || 0.98 * s;
    black(g, [[...J.shF, 44 * s], [...J.elF, 38 * s], [...J.wrF, 30 * s]], { seed: sd }); if (o.handF) o.handF(g, J.wrF);
    pale(g, [[...J.hip, 66 * s], [...J.knF, 54 * s], [...J.anF, 40 * s]], { lw: 8 * s, seed: sd, side: o.sideF || 1, shade: 0.34, cap: false }); (o.sockF ? sock : shoe)(g, J.anF, J.toF, { up: o.upF });
    pale(g, [[...J.hip, 76 * s], [...J.knN, 58 * s], [...J.anN, 42 * s]], { lw: 9 * s, seed: sd + 1, side: o.sideN || 1, cap: false }); (o.sockN ? sock : shoe)(g, J.anN, J.toN, { up: o.upN });
    black(g, [[...J.neck, 46 * s], [...J.chest, 124 * s], [...mid(J.chest, J.hip, 0.55), 100 * s], [...J.hip, 88 * s]], { light: 0, seed: sd });
    lift(g, [[...J.chest, 12 * s], [...mid(J.chest, J.hip, 0.5), 18 * s], [...J.hip, 8 * s]], { dry: 0.97, seed: sd + 4 });
    if (o.after) o.after(g);
    tallQ(g, J.head[0], J.head[1], hs, { rot: J.rot || 0, flip: o.flip, seed: sd, e: o.e });
    if (o.beforeArm) o.beforeArm(g);
    black(g, [[...J.shN, 50 * s], [...J.elN, 41 * s], [...J.wrN, 31 * s]], { seed: sd + 2, side: o.sideA || 1 });
    if (o.handN) o.handN(g, J.wrN);
  }
  function round(g, J, o = {}) {
    const s = o.s || 1, sd = o.seed || 1, hs = o.hs || 1.0 * s;
    pale(g, [[...J.shF, 58 * s], [...J.elF, 50 * s], [...J.wrF, 38 * s]], { lw: 8 * s, seed: sd, shade: 0.3 }); if (o.handF) o.handF(g, J.wrF);
    black(g, [[...J.hip, 104 * s], [...J.knF, 74 * s], [...J.anF, 52 * s]], { seed: sd, side: o.sideF || 1 }); (o.sockF ? sock : shoe)(g, J.anF, J.toF, { up: o.upF });
    black(g, [[...J.hip, 120 * s], [...J.knN, 80 * s], [...J.anN, 54 * s]], { seed: sd + 1, side: o.sideN || 1 }); (o.sockN ? sock : shoe)(g, J.anN, J.toN, { up: o.upN });
    // a shirt with a good deal of dinner behind it
    const T = tube(g, [[...J.neck, 86 * s], [...J.chest, 192 * s], [...mid(J.chest, J.hip, 0.5), 252 * s], [...J.hip, 214 * s]], { lw: 10 * s, seed: sd + 3, wa: 1.1, wb: 0.9 }), n = T.S.length, half = o.flip ? 'A' : 'B';
    wash(g, [...T[half].filter((_, i) => i % 6 === 0), ...T.S.filter((_, i) => i % 6 === 0).map((p, i) => [lerp(p[0], T[half][Math.min(n - 1, i * 6)][0], 0.45), lerp(p[1], T[half][Math.min(n - 1, i * 6)][1], 0.45)]).reverse()], 0.16, { rough: 6 });
    for (const [u, w] of [[0.34, 24], [-0.4, 24]]) brush(g, [0.08, 0.35, 0.7, 0.98].map((q, i) => { const p = T.S[Math.round(q * (n - 1))], a = T.A[Math.round(q * (n - 1))]; return [p[0] + (a[0] - p[0]) * u * (1 + 0.5 * Math.sin(q * Math.PI)), p[1] + (a[1] - p[1]) * u * (1 + 0.5 * Math.sin(q * Math.PI)), w * s]; }), { dry: 0.2, seed: sd + 7 });
    if (o.after) o.after(g);
    roundQ(g, J.head[0], J.head[1], hs, { rot: J.rot || 0, flip: o.flip, seed: sd, e: o.e });
    if (o.beforeArm) o.beforeArm(g);
    pale(g, [[...J.shN, 72 * s], [...J.elN, 58 * s], [...J.wrN, 40 * s]], { lw: 9.5 * s, seed: sd + 2, side: o.sideA || 1 });
    if (o.handN) o.handN(g, J.wrN);
  }
  // the waiter from the front: feet at y0, arms by their joints
  function waiter(g, x, y0, s, o = {}) {
    const sd = o.seed || 1, H = 560 * s, hip = [x, y0 - 270 * s], ch = [x + (o.lean || 0), y0 - 440 * s], hd = [x + (o.lean || 0) * 1.5 + (o.hx || 0), y0 - 590 * s + (o.hy || 0)], st = (o.stance ?? 46) * s, U = (a, b) => [x + a * s, y0 + b * s];
    for (const k of [-1, 1]) { black(g, [[hip[0] + 24 * s * k, hip[1], 74 * s], [hip[0] + (30 * s + st * 0.6) * k, y0 - 130 * s, 58 * s], [hip[0] + (24 * s + st) * k, y0 - 26 * s, 46 * s]], { seed: sd + k }); mass(g, [[hip[0] + (0 * s + st) * k, y0 - 30 * s], [hip[0] + (48 * s + st) * k, y0 - 32 * s], [hip[0] + (66 * s + st) * k, y0 - 4 * s], [hip[0] + (-2 * s + st) * k, y0 + 2 * s]], { seed: sd }); }
    if (o.back) o.back(g, ch, hd);
    mass(g, [[ch[0] - 78 * s, ch[1] - 62 * s], [ch[0], ch[1] - 84 * s], [ch[0] + 78 * s, ch[1] - 62 * s], [ch[0] + 74 * s, ch[1] + 60 * s], [hip[0] + 66 * s, hip[1] + 30 * s], [hip[0] - 66 * s, hip[1] + 30 * s], [ch[0] - 74 * s, ch[1] + 60 * s]], { seed: sd });
    const sw = o.sway || 0, A = [[ch[0] - 42 * s, ch[1] - 30 * s], [ch[0] + 42 * s, ch[1] - 30 * s], [hip[0] + 62 * s, hip[1] - 30 * s], [hip[0] + 84 * s + sw, y0 - 96 * s], [hip[0] - 72 * s + sw, y0 - 92 * s], [hip[0] - 62 * s, hip[1] - 30 * s]];
    poly(g, A, PAPER); poly(g, [[ch[0] - 34 * s, ch[1] - 82 * s], [ch[0] + 34 * s, ch[1] - 82 * s], [ch[0], ch[1] - 40 * s]], PAPER); ln(g, [A[0], A[1]], 7 * s, { p: 'flat' }); ln(g, [A[0], A[5], A[4]], 8 * s, { p: 'flat', seed: 2 }); ln(g, [A[1], A[2], A[3]], 9 * s, { p: 'flat', seed: 3 }); ln(g, [A[4], mid(A[4], A[3]), A[3]], 10 * s, { p: 'flat', seed: 4 }); brush(g, [[hip[0] - 66 * s, hip[1] - 34 * s, 12 * s], [hip[0], hip[1] - 28 * s, 14 * s], [hip[0] + 66 * s, hip[1] - 34 * s, 12 * s]], { dry: 0.2, seed: 5 });
    wash(g, [[ch[0] + 16 * s, ch[1] - 28 * s], A[1], A[2], A[3], [hip[0] + 44 * s + sw, y0 - 94 * s], [hip[0] + 30 * s, hip[1] - 20 * s]], 0.16, { rough: 4 }); for (const u of [-30, 6, 40]) ln(g, [[hip[0] + u * s, hip[1] - 14 * s], [hip[0] + u * 1.15 * s + sw * 0.4, hip[1] + 60 * s], [hip[0] + u * 1.3 * s + sw * 0.8, hip[1] + 120 * s]], 4 * s, { p: 'in', seed: u });
    for (const k of ['armL', 'armR']) if (o[k] && !o[k].over) arm(o[k], k === 'armL' ? -1 : 1);
    waiterF(g, hd[0], hd[1], 0.92 * s, { rot: o.rot || 0, seed: sd, e: o.e }); mass(g, [[hd[0], ch[1] - 62 * s], [hd[0] - 30 * s, ch[1] - 78 * s], [hd[0] - 34 * s, ch[1] - 44 * s], [hd[0], ch[1] - 54 * s], [hd[0] + 34 * s, ch[1] - 44 * s], [hd[0] + 30 * s, ch[1] - 78 * s]].flatMap((p) => [p, p]), { seed: sd, rough: 1 });
    for (const k of ['armL', 'armR']) if (o[k] && o[k].over) arm(o[k], k === 'armL' ? -1 : 1);
    function arm(a, k) { const sh = [ch[0] + 70 * s * k, ch[1] - 40 * s]; pale(g, [[...sh, 56 * s], [...a.el, 46 * s], [...a.wr, 34 * s]], { lw: 8 * s, seed: sd + k, side: a.side || 1 }); if (a.hand) a.hand(g, a.wr); }
  }
  // a hair of bare paper round whatever fn draws, so black figures stand clear of black ink. Only the part of the page that was drawn on is worked on:
  // a small copy says where that is (with a margin), so a face costs a face, not a page
  const OFF = {}, PG = [1080, 1920], SM = 20;
  function halo(g, fn, px = 9, col = PAPER) {
    const c = (k, w, h, rd) => { if (!OFF[k]) { const e = OFF[k] = document.createElement('canvas'); e.width = w; e.height = h; e.cx = e.getContext('2d', rd ? { willReadFrequently: true } : undefined); } const q = OFF[k].cx; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, w, h); return q; };
    const A = c('a', ...PG), m = g.getTransform(); A.setTransform(m); fn(A); A.setTransform(1, 0, 0, 1, 0, 0);
    const w = PG[0] / SM, h = PG[1] / SM, T = c('t', w, h, true); T.imageSmoothingEnabled = true; T.imageSmoothingQuality = 'high'; T.drawImage(OFF.a, 0, 0, w, h);
    const d = T.getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } if (x1 < 0) return;
    const e = 2, X = Math.max(0, (x0 - e) * SM), Y = Math.max(0, (y0 - e) * SM), W2 = Math.min(PG[0], (x1 + 1 + e) * SM) - X, H2 = Math.min(PG[1], (y1 + 1 + e) * SM) - Y, B = c('b', ...PG);
    const N = px > 12 ? 20 : 14; for (let i = 0; i < N; i++) { const a = i / N * TAU; B.drawImage(OFF.a, X, Y, W2, H2, X + Math.cos(a) * px, Y + Math.sin(a) * px, W2, H2); if (i % 2) B.drawImage(OFF.a, X, Y, W2, H2, X + Math.cos(a) * px * 0.55, Y + Math.sin(a) * px * 0.55, W2, H2); }
    const x2 = Math.max(0, X - 40), y2 = Math.max(0, Y - 40), w2 = Math.min(PG[0], X + W2 + 40) - x2, h2 = Math.min(PG[1], Y + H2 + 40) - y2; B.globalCompositeOperation = 'source-in'; B.fillStyle = col; B.fillRect(x2, y2, w2, h2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(OFF.b, x2, y2, w2, h2, x2, y2, w2, h2); g.drawImage(OFF.a, X, Y, W2, H2, X, Y, W2, H2); g.restore();
  }

  window.MEN = { handCard, sleeve, mid, black, pale, shoe, sock, fist, card, machine, tall, round, waiter, halo, tube, dot, finger, handSlap, tallQ, roundQ, waiterF };
})();
