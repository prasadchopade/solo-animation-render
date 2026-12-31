// film.js: One Wrong Word. Everything is a pure function of t (seconds). Poses are lists of keys: held, then a short snap to the next, on twos
// (15 a second), like cut cloth moved on pins. Words, threads and the camera run at the full 30.
(() => {
  const S = window.ST, K = window.CAST, V = window.WORLD, L = window.LT, HA = window.HANDS, N = window.NIGHT, CU = window.CLOSE, FR = window.FRONT, T = window.TM, P = K.P;
  const { clamp, lerp, cv, sm, part, pin } = S, TAU = S.TAU;
  const tw = (t) => Math.floor(t * 15 + 1e-4) / 15, seg = (t, a, b) => clamp((t - a) / (b - a)), es = (u) => u * u * (3 - 2 * u), eo = (u) => 1 - Math.pow(1 - u, 3);
  const back = (u, k = 1) => { const c = 1.7 * k; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  const inT = (t, a, b) => t >= a && t < b;

  // ---------------------------------------------------------------- poses: [[time, what changes, seconds to get there, how much it overshoots], …]
  const mixv = (a, b, k) => (typeof b === 'number' ? lerp(typeof a === 'number' ? a : b, b, k) : Array.isArray(b) && typeof b[0] === 'number' ? b.map((v, i) => lerp(a && a[i] != null ? a[i] : v, v, k)) : k > 0.4 ? b : a);
  function keys(list) { let p = {}; const K1 = list.map(([t, q, d = 0.14, o = 0.8]) => { p = { ...p, ...q }; return { t, p, d, o }; }); return (t0) => { const t = tw(t0); let i = K1.length - 1; while (i > 0 && t < K1[i].t - 1e-6) i--; if (!i) return { ...K1[0].p }; const a = K1[i - 1].p, b = K1[i], u = clamp((t - b.t + 1 / 15) / Math.max(1e-6, b.d)), k = u >= 1 ? 1 : back(u, b.o), out = {}; for (const n in b.p) out[n] = u >= 1 ? b.p[n] : mixv(a[n], b.p[n], k); return out; }; }
  // a mouth that follows the brass: open on each syllable, shutting between
  const sing = (t, t0, k, hi = 1, lo = 0.2) => { const u = tw(t) - t0 + 0.034; for (const [a, b] of T.syl[k]) if (u >= a && u < b - 0.045) return hi; return lo; };

  // ================================================================ THE DAY: one cloth, 1080 × 1920, that the camera moves over
  const DUSK = [[0, '#142c44'], [270, '#1c4256'], [480, '#2f6a6e'], [640, '#7f9c74'], [790, '#dcb95c'], [960, '#eda443'], [1400, '#dd8a3a']];
  const CAM = { M: [1, 0, 0], M1: [1.2, -123, -306], C: [1.42, -248.8, -690], R: [1.42, -121, -690], B: [1.42, -376, -690] };
  const cam = (g, c) => g.setTransform(c[0], 0, 0, c[0], c[1], c[2]), camMix = (a, b, k) => { const z = Math.exp(lerp(Math.log(a[0]), Math.log(b[0]), k)), h = Math.abs(b[0] - a[0]) < 1e-6 ? k : (z - a[0]) / (b[0] - a[0]); return [z, lerp(a[1], b[1], h), lerp(a[2], b[2], h)]; };

  // ---- the words sewn on the table: text, thread, x (c = centre), y, height, sewn from–to, gone from–to, how it goes, whose thread
  const W1 = 470;                                                           // where VILLAGES starts: it never moves, the words round it change
  const ROW = (text, st, x, y, cap, a, b, c, d, how, who) => ({ text, st, x, y, cap, a, b, c, d, how, who, R: L.row(text, Math.abs(x), y, cap, { center: x > 0 }) });
  const right = (text, cap, x1) => -(x1 - L.width(text) * cap / 100);        // the left edge of a word that has to end at x1
  const gapW = 0.28 * 74, IS2 = 540;
  const ROWS = [
    ROW('YOUR MOTHER', 'scarlet', 540, 1150, 74, T.ins1[0], T.ins1[0] + 0.62, T.ins2[0] - 0.1, T.ins2[0] + 0.1, 'zip', 'r'),
    ROW('SMELLS LIKE A', 'scarlet', 540, 1236, 74, T.ins1[1], T.ins1[1] + 0.5, T.pull1 + 0.34, T.pull1 + 0.4, 'fly', 'r'),
    ROW('WET GOAT', 'scarlet', 540, 1322, 74, T.ins1[2], T.ins1[2] + 0.42, T.pull1, T.pull1 + 0.1, 'fly', 'r'),
    ROW('IS...', 'gold', 540, 1236, 74, T.is, T.is + 0.2, T.ins2[0] - 0.1, T.ins2[0] + 0.1, 'zip', 'h'),
    ROW('UNFORGETTABLE.', 'gold', 540, 1322, 70, T.h2 - 0.05, T.h2 + 0.55, T.ins2[0] - 0.1, T.ins2[0] + 0.1, 'zip', 'h'),
    ROW("I'LL SET FIRE TO", 'woad', 540, 1160, 58, T.ins2[0], T.ins2[0] + 0.4, T.h3 + 0.02, T.h3 + 0.1, 'fly', 'b'),
    ROW('HIS', 'woad', right('HIS', 70, W1 - gapW), 1228, 70, T.ins2[1], T.ins2[1] + 0.12, T.h3 + 0.62, T.h3 + 0.74, 'zip', 'b'),
    ROW('VILLAGES', 'woad', -W1, 1228, 70, T.ins2[1] + 0.12, T.ins2[1] + 0.5, T.red + 0.06, T.red + 0.24, 'zip', 'b'),
    ROW('.', 'woad', -(W1 + L.width('VILLAGES') * 0.7 + 6), 1228, 70, T.ins2[1] + 0.5, T.ins2[1] + 0.52, T.h3 + 0.62, T.h3 + 0.66, 'zip', 'b'),
    ROW('THE TOAD.', 'woad', 540, 1312, 62, T.ins2[2], T.ins2[2] + 0.26, T.lit - 0.5, T.lit - 0.4, 'fly', 'b'),
    ROW("HE'D LOVE TO SEE", 'gold', 540, 1160, 58, T.h3 + 0.42, T.h3 + 0.86, T.red + 0.02, T.red + 0.2, 'zip', 'h'),
    ROW('YOUR', 'gold', right('YOUR', 70, W1 - gapW), 1228, 70, T.h3 + 0.8, T.h3 + 1.02, T.red + 0.06, T.red + 0.24, 'zip', 'h'),
    ROW('ALL LIT UP.', 'gold', 540, 1352, 54, T.lit, T.lit + 0.2, T.red + 0.1, T.red + 0.28, 'zip', 'h'),
    ROW('FOR THE...', 'scarlet', 540, 1164, 72, T.ins2b[0], T.ins2b[0] + 0.2, T.ins3[0] - 0.14, T.ins3[0] + 0.02, 'zip', 'r'),
    ROW('PARTY?', 'scarlet', 540, 1262, 104, T.ins2b[1], T.ins2b[1] + 0.2, T.ins3[0] - 0.12, T.ins3[0] + 0.04, 'zip', 'r'),
    ROW("I'LL TAKE HIS", 'woad', 540, 1160, 72, T.ins3[0], T.ins3[0] + 0.32, T.unpick + 0.44, T.unpick + 0.5, 'fly', 'b'),
    ROW('HEAD OFF WITH', 'woad', 540, 1243, 72, T.ins3[1], T.ins3[1] + 0.36, T.unpick, T.unpick + 0.1, 'fly', 'b'),
    ROW('THIS', 'woad', 540, 1324, 74, T.ins3[2], T.ins3[2] + 0.1, T.wide - 0.12, T.wide + 0.04, 'zip', 'b'),
    ROW('IS FOR ME?', 'scarlet', 540, 1232, 60, T.ins3b, T.ins3b + 0.42, T.wide - 0.12, T.wide + 0.04, 'zip', 'r'),
    ROW('YES.', 'gold', 540, 1310, 104, T.yes, T.yes + 0.18, T.wide - 0.12, T.wide + 0.04, 'zip', 'h'),
    ROW('BUT THAT', 'ink', 540, 1178, 88, T.night - 1.0, T.night - 0.82, T.night, T.night, 'stay', 'n'),
    ROW('NIGHT...', 'ink', 540, 1284, 88, T.night - 0.82, T.night - 0.62, T.night, T.night, 'stay', 'n'),
  ];
  const HOP = T.ins3b - 0.12;                                                // THIS hops up a row to make room for the rest of the sentence
  // Pulled off: the thread is drawn out from its last letter, and the letters come away behind one another like a train of bunting: along their own
  // row, up the right-hand side of the cloth, into her sleeve. Never across another word.
  const PULL = 2000, SLACK = 24;                                             // how fast (px a second); how much further apart they hang once they're off
  const track = (w, sl) => { const y = w.y, P0 = cv([[w.R.x0 - 60, y], [lerp(w.R.x0, 806, 0.5), y + 5], [Math.max(790, w.R.x1 + 6), y + 3], [838, lerp(y, 1128, 0.4) + 6], [826, 1132 + (y - 1160) * 0.08], [764, 1096], sl], 7), D = [0]; for (let i = 1; i < P0.length; i++) D.push(D[i - 1] + Math.hypot(P0[i][0] - P0[i - 1][0], P0[i][1] - P0[i - 1][1])); return { P: P0, D, L: D[D.length - 1], at: (q) => { let lo = 0, hi = D.length - 1; q = clamp(q, 0, D[hi]); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (D[m] <= q) lo = m; else hi = m; } const f = (q - D[lo]) / Math.max(1e-6, D[hi] - D[lo]); return [lerp(P0[lo][0], P0[hi][0], f), lerp(P0[lo][1], P0[hi][1], f), Math.atan2(P0[hi][1] - P0[lo][1], P0[hi][0] - P0[lo][0])]; } }; };
  const flyEnd = (w) => w.c + ((w.R.x1 - w.R.x0) + 480 + w.R.L.length * SLACK) / PULL + 0.1;
  function words(g, t, st) {
    const lips = { r: [496 + (st.red.x || 0), 812 + 48 + (st.red.y || 0)], b: [664 + (st.blue.x || 0), 846 + 48 + (st.blue.y || 0)], h: st.needleHand };
    for (const w of ROWS) {
      const covered = ROWS.some((o) => o !== w && t >= o.a && t < o.d && Math.abs(o.y - w.y) < 60 && o.a > w.c);
      if (t >= w.d && t < w.d + 1.2 && !covered) for (const Lt of w.R.L) L.holes(g, Lt, w.st, 0.32 * (1 - (t - w.d) / 1.2));
      if (t < w.a || (w.how !== 'fly' ? t >= w.d : t >= flyEnd(w))) continue;
      const Y = L.STYLE[w.st].c, p = seg(t, w.a, w.b);
      if (w.text === 'THIS' && t >= HOP) { const k = back(clamp((tw(t) - HOP) / 0.16), 1.2); g.save(); g.translate(540, 1324); g.scale(1 - 0.19 * k, 1 - 0.19 * k); g.translate(-540, -1324 + (1166 - 1324) * k / (1 - 0.19 * k)); L.draw(g, w.R, w.st, 1, t < w.c ? 0 : seg(t, w.c, w.d)); g.restore(); continue; }
      if (t < w.c) {                                                         // being sewn, or whole
        const tip = L.draw(g, w.R, w.st, p, 0); if (w.st === 'gold') { const gl = (t - w.b) / 0.3; if (gl > 0 && gl < 1) { const at = lerp(-1.5, w.R.L.length + 0.5, gl); w.R.L.forEach((Lt, i) => { const k = 1 - Math.abs(i - at) / 1.7; if (k > 0) { g.save(); g.globalAlpha *= 0.85 * k; L.sewLetter(g, Lt, 'glint', 0, 1); g.restore(); } }); } }
        if (p < 1 && tip) { const m = lips[w.who], sd = w.who === 'b' ? 1 : -1; if (!m) S.stem(g, cv([tip, [tip[0] + 60, tip[1] - 34], [tip[0] + 190, tip[1] + 20], [tip[0] + 420, tip[1] - 70]]), Y, { w: 4.6, tilt: 0.1 }); else S.stem(g, cv(w.who === 'h' ? [m, [m[0] - 6, m[1] + 60], [lerp(m[0], tip[0], 0.5), tip[1] - 26], [tip[0] + 30, tip[1] - 40], tip] : [m, [m[0] + sd * 34, m[1] + 100], [m[0] + sd * 26, 1096], [lerp(m[0], tip[0], 0.4), Math.min(1138, tip[1] - 12)], [tip[0] + 24, Math.min(tip[1] - 26, 1300)], tip]), Y, { w: 4.6, tilt: 0.1 }); K.needle(g, tip[0] + 6, tip[1] - 6, tip[0] + 44, tip[1] - 52, 4.6); }
        continue;
      }
      if (w.how === 'zip') { const q = seg(t, w.c, w.d), tip = L.draw(g, w.R, w.st, 1, q); if (tip) S.stem(g, cv([tip, [tip[0] + 90, tip[1] - 30], [tip[0] + 260, tip[1] + 60], [1130, tip[1] - 40]]), Y, { w: 4.4, tilt: 0.1 }); continue; }
      const n = w.R.L.length, K1 = track(w, st.sleeve), u = t - w.c, d = PULL * (u < 0.12 ? u * u / 0.24 : u - 0.06), out = []; let first = K1.L;
      w.R.L.forEach((Lt, i) => {
        const gw = L.glyph(Lt.ch) * Lt.k, go = Math.max(0, d - SLACK * (n - 1 - i)); if (go <= 0) { L.sewLetter(g, Lt, w.st, 0, 1); return; }
        L.holes(g, Lt, w.st, 0.3); const s0 = 60 + Lt.x + gw / 2 - w.R.x0 + 1, q = s0 + go; first = Math.min(first, s0 + 0); if (q >= K1.L - 4) return; out.push([Lt.ch, q]);
      });
      const tail = out.length ? Math.min(...out.map((q) => q[1])) - 10 : K1.L; if (tail < K1.L - 8) { const Q = []; for (let i = 0; i <= 44; i++) { const p0 = K1.at(lerp(tail, K1.L, i / 44)); Q.push([p0[0], p0[1]]); } S.stem(g, Q, Y, { w: 4.8, tilt: 0.1 }); }
      for (const [ch, q] of out) { const [x, y, a] = K1.at(q), v = clamp((K1.L - q) / 150); L.one(g, ch, w.st, w.cap, x, y, clamp(a, -1.15, 1.15) * 0.62, { s: lerp(0.5, 1, v) }); }
    }
  }
  // the lanterns: one hangs from every letter of VILLAGES
  const LANT = (() => { const R = ROWS.find((w) => w.text === 'VILLAGES').R, a = R.x0 + 17, b = R.x1 - 17; return R.L.map((Lt, i) => [lerp(a, b, i / (R.L.length - 1)), Lt.y + 70]); })();
  function lanterns(g, t, glow) {
    if (t < T.lit - 0.12 || t >= T.red + 0.16) return;
    LANT.forEach(([x, y], i) => {
      const a = T.lit + i * 0.055, k = clamp((t - a + 0.1) / 0.1); if (k <= 0) return; const on = t >= a, sw = Math.sin((t - a) * 9 + i) * 0.22 * Math.exp(-(t - a) * 2.4);
      g.save(); g.translate(x, y + 2); g.rotate(sw); g.scale(0.84, 0.84 * Math.min(1, 0.4 + 0.6 * back(k)));
      if (glow) { if (on) { const f = 0.85 + 0.15 * Math.sin(t * 13 + i * 2), gl = g.createRadialGradient(0, 31, 3, 0, 31, 66); gl.addColorStop(0, `rgba(255,190,70,${0.75 * f})`); gl.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gl; g.fillRect(-68, -36, 136, 136); } g.restore(); return; }
      pin(g, part('lantern' + (on ? 1 : 0), [-26, -4, 26, 70], (h) => V.boxLamp(h, 0, 0, 1, on), { shadow: 0, px: 0, py: 0, res: 2.4 }));
      g.restore();
    });
  }
  // ---- the headline
  const HL = (() => { const a = L.row('IF SHE TRANSLATES', 0, 277, 72), b = L.row('THIS', 0, 277, 72), w = a.x1 - a.x0 + 20 + b.x1 - b.x0, x = 515 - w / 2, m = L.row('40,000 MEN', 0, 362, 100), d = L.row('DIE', 0, 362, 100), w2 = m.x1 - m.x0 + 40 + d.x1 - d.x0, x2 = 515 - w2 / 2; return { a: L.row('IF SHE TRANSLATES', x, 277, 72), b: L.row('THIS', x + a.x1 - a.x0 + 20, 277, 72), m: L.row('40,000 MEN', x2, 362, 100), d: L.row('DIE', x2 + m.x1 - m.x0 + 40, 362, 100), home: L.row('GO HOME', 515, 392, 100, { center: 1 }), dx: 515 - (x2 + (m.x1 - m.x0) / 2) }; })();
  function headline(g, t) {
    if (t < T.goat) { L.draw(g, HL.a, 'cream'); L.draw(g, HL.b, 'flame'); L.draw(g, HL.m, 'cream'); L.draw(g, HL.d, 'cream'); return; }
    const e = T.wide + 0.16, z = seg(t, e, e + 0.16), hop = back(clamp((tw(t) - e - 0.16) / 0.14), 1.1), h = seg(t, e + 0.3, e + 0.54);
    if (z < 1) { L.draw(g, HL.a, 'cream', 1, z, { holes: 0 }); L.draw(g, HL.b, 'flame', 1, clamp(z * 3), { holes: 0 }); const tip = L.draw(g, HL.d, 'cream', 1, z, { holes: 0 }); if (tip && z > 0) S.stem(g, cv([tip, [tip[0] + 60, tip[1] - 40], [1130, tip[1] - 80]]), '#f3e9d2', { w: 5 }); }
    g.save(); g.translate(HL.dx * hop, -88 * hop); L.draw(g, HL.m, 'cream'); g.restore();
    if (h > 0) { const tip = L.draw(g, HL.home, 'gold', h); if (h < 1 && tip) K.needle(g, tip[0] + 6, tip[1] - 6, tip[0] + 60, tip[1] - 70, 6); }
  }

  // ---- what they do
  const red = keys([
    [-9, { x: 0, y: 0, r: -0.03, heat: 0.42, jaw: 1, look: [0.8, 0], open: 0.95, brow: [0, 8, 0.2], tash: 0, swing: 0, bx: 0, lean: 0, arm: 'table', ax: -150, ay: 0, ar: 0, ps: 1, tear: 0, cr: 0, cy: 0 }],
    [T.ins1[1], { r: 0.02, x: 6 }], [T.ins1[2], { r: -0.06, x: 0, y: -8 }], [T.ins1[2] + 0.5, { r: 0.05, x: 12, y: 4 }],
    [T.turn, { jaw: 0, r: 0.03, x: -6, y: 0, look: [0.7, 1], open: 0.7, brow: [0, 4, 0.06], heat: 0.58 }],
    [T.ins2[0], { x: -34, r: -0.09, look: [0.9, 0.1], open: 1.1, brow: [0, -6, 0.1], heat: 0.25 }, 0.12, 1.6],
    [T.ins2[1] + 0.16, { x: -46, y: -14, r: -0.13, open: 1.3, brow: [0, -16, -0.24] }, 0.1, 2],                 // he jumps at VILLAGES, before she has said a word
    [T.ins2[2], { y: 0, brow: [0, 2, 0.14], open: 0.9 }], [T.h3 + 0.1, { x: -14, r: 0.02, look: [0.8, 0.9], open: 0.8, brow: [0, 4, 0.1], heat: 0.17 }],
    [T.lit, { open: 1.1, brow: [0, -8, -0.12], heat: 0 }],
    [T.red, { look: [0.2, 0], open: 0.1, brow: [0, -2, 0] }, 0.07], [T.red + 0.12, { open: 0.62, look: [-0.1, 2], brow: [0, -8, -0.2], r: 0.15, x: -16 }],   // his eyes go down to the front row
    [T.ins2b[0], { look: [0.9, -0.1], r: 0, open: 1.05, brow: [0, -10, -0.26], jaw: 0.3 }], [T.ins2b[1], { r: -0.05, x: -14, open: 1.25, brow: [0, -14, -0.32] }], [T.ins2b[1] + 0.4, { jaw: 0.08 }],
    [T.blue, { jaw: 0, look: [0.8, 0], open: 0.9 }], [T.ins3[0], { x: -36, r: -0.1, open: 1.2, brow: [0, -12, -0.2] }, 0.12, 1.6],
    [T.ins3[1] + 0.05, { arm: 'neck', look: [0.75, -0.8], open: 1.3, x: -50 }, 0.1], [T.slam, { y: -22, arm: 'table', look: [0.7, 0.9] }, 0.07, 1], [T.slam + 0.14, { y: 0, open: 1.2, brow: [0, -14, -0.24] }, 0.1, 2],
    [T.unpick + 0.3, { look: [0.75, 0.9], x: -30, r: 0, open: 0.85, brow: [0, -2, 0], arm: 'none' }], [T.nothing + 0.15, { look: [1, 0.2], open: 0.75 }],                                 // he looks at her, looks at the sword
    [T.ins3b, { x: -44, r: 0.02, look: [0.75, 0.5], open: 1.25, ps: 1.2, brow: [2, -14, -0.36], jaw: 0.3, arm: 'heart' }, 0.16, 1.2], [T.ins3b + 0.5, { jaw: 0.1, tear: 0.2 }], [T.ins3b + 0.8, { y: -7, brow: [2, -18, -0.42] }, 0.14, 1.4], [T.ins3b + 1.05, { y: 0, tear: 0.5 }, 0.14], [T.ins3b + 1.28, { y: -6 }, 0.12, 1.4], [T.yes, { tear: 0.9, open: 1.3, y: 0 }],
    [T.sword, { x: 26, y: 0, r: 0.13, open: 0, brow: [2, -12, -0.4], jaw: 0.2, tear: 0.6, arm: 'hug' }, 0.16, 1.4], [T.sword + 0.5, { r: 0.09, x: 20 }, 0.2], [T.sword + 0.8, { r: 0.14, x: 28 }, 0.2],
  ]);
  const blue = keys([
    [-9, { x: 0, y: 0, r: 0, heat: 0.17, jaw: 0, look: [-0.8, 0], open: 0.95, brow: [0, 4, -0.1], tash: -0.04, tashY: 0, cry: 0, bx: 0, lean: 0, arm: 'table', ax: 150, ay: 0, sword: 0, tear: 0 }],
    [0.5, { x: 14, r: 0.03, open: 0.85, heat: 0.33, brow: [0, 7, -0.14] }], [T.ins1[2] + 0.12, { x: 22, r: 0.07, open: 1.25, brow: [0, -12, 0.1], tash: 0.1 }, 0.09, 2],                    // GOAT: he heard that
    [T.ins1[2] + 0.55, { x: 6, r: -0.02, open: 0.9, brow: [0, 9, -0.18], tash: -0.1, heat: 0.58 }],
    [T.turn, { look: [-0.75, 1], open: 0.95, r: -0.03, brow: [0, 5, -0.1] }], [T.is, { heat: 0.42 }], [T.h2 + 0.45, { heat: 0.08, open: 1.05, brow: [0, -6, 0], tash: 0, look: [-0.9, 0.1] }],
    [T.squint + 0.04, { open: 1.0, look: [-0.75, 1.3], brow: [0, -24, 0.16], heat: 0 }, 0.12, 1.5], [T.squint + 0.3, { tash: 0.38, tashY: -13 }, 0.07, 1.4], [T.squint + 0.42, { tash: -0.08, tashY: 2 }, 0.07], [T.squint + 0.52, { tash: 0.32, tashY: -11 }, 0.07, 1.4], [T.squint + 0.66, { tash: 0, tashY: 0 }, 0.07],
    [T.ins2[0] - 0.1, { x: 18, r: 0.08, open: 0.7, look: [-0.8, 0] }], [T.ins2[0], { x: -30, r: -0.07, jaw: 1, open: 1.0, heat: 0.42, brow: [0, 9, -0.2], tash: -0.1, tashY: -7 }, 0.1, 1.4],
    [T.ins2[1], { r: -0.02, heat: 0.58 }], [T.ins2[2], { r: -0.09, x: -36, heat: 0.66 }], [T.ins2[2] + 0.45, { jaw: 0, x: -8, r: 0, tash: -0.04, tashY: 0, open: 0.9 }],
    [T.h3 + 0.2, { look: [-0.75, 0.9], heat: 0.42 }], [T.lit, { heat: 0.17, open: 1.0, brow: [0, -8, 0.04] }],
    [T.blue + 0.02, { look: [0.1, 1.9], open: 0.8, r: -0.13, brow: [0, -10, 0.12], heat: 0 }], [T.ins3[0] - 0.02, { x: 10, r: 0.06, jaw: 1, look: [-0.8, -0.1], open: 1.0, brow: [0, 9, -0.2], tash: -0.1, tashY: -7, heat: 0.42, arm: 'up', sword: 1 }, 0.12, 1.4],
    [T.ins3[1], { r: 0.02, heat: 0.58 }], [T.slam - 0.13, { r: 0.12, x: 30, sword: 1.12 }, 0.08], [T.slam, { arm: 'slam', sword: 2, x: -34, y: 10, r: -0.1 }, 0.07, 0.6], [T.slam + 0.25, { jaw: 0, x: -10, y: 0, r: 0, tash: -0.04, tashY: 0, open: 0.95 }], [T.slam + 0.5, { arm: 'table', ax: 262 }, 0.1],
    [T.unpick + 0.2, { look: [-0.75, 0.9], heat: 0.17 }], [T.ins3b + 0.1, { look: [-0.9, 0.1], open: 0.95, brow: [0, -5, 0.02], heat: 0 }], [T.yes + 0.1, { look: [-0.75, 0.9] }],
    [T.sword + 0.1, { look: [-0.95, 0.1], open: 1.2, brow: [0, -12, 0.12], x: 12, r: 0.03 }, 0.1, 1.6],
  ]);
  const her = keys([
    [-9, { x: 0, y: 0, r: 0, s: 1, look: [-0.95, -0.35], open: 0.86, brow: [0, 0.04], one: 9, mouth: 'flat', Lh: 'none', Rh: 'none', Lt: [418, 1030], Rt: [662, 1030], Le: [424, 1134], Re: [656, 1134], sx: 1, sy: 1 }],
    [T.ins1[1], { x: 7, r: 0.05 }], [T.ins1[2], { look: [-0.6, -0.4], open: 0.6, x: 12, r: 0.08, one: 0 }], [T.ins1[2] + 0.55, { look: [0.1, 0.1], open: 1.1, x: 0, r: 0, brow: [-4, 0.24] }],
    [T.turn, { look: [0, 0.05], open: 1.2, brow: [-6, 0.34], mouth: 'press', one: 0 }], [T.gulp, { mouth: 'gulp', y: 5 }, 0.08], [T.gulp + 0.16, { y: 0, mouth: 'press' }],
    [T.h1, { look: [0.95, -0.35], open: 0.95, brow: [-5, 0.16], mouth: 'e', Lh: 'pinch', Rh: 'fist' }, 0.16, 1.2], [T.h1 + 0.26, { mouth: 'a' }], [T.pull1, { mouth: 'e', Rt: [676, 1000], r: 0.03 }], [T.pull1 + 0.3, { mouth: 'a', Rt: [664, 1034] }], [T.pull1 + 0.5, { mouth: 'e', Rt: [676, 1002] }],
    [T.is + 0.2, { look: [0, 0.1], mouth: 'flat', open: 1.15, brow: [-7, 0.3], r: 0 }], [T.h2 - 0.02, { look: [0.95, -0.35], mouth: 'a', open: 1.0, one: 6, brow: [-6, 0.1], Lt: [408, 1010] }, 0.12, 1.6], [T.h2 + 0.28, { mouth: 'e' }], [T.h2 + 0.52, { mouth: 'a' }], [T.h2 + 0.74, { mouth: 'smile', Lt: [414, 1026] }],
    [T.squint, { look: [0.9, -0.5], open: 1.15, mouth: 'smile', brow: [-6, 0.28] }],
    [T.ins2[0], { x: -9, r: -0.07, look: [0.7, -0.4], open: 0.5, mouth: 'press', Lh: 'none', Rh: 'none', one: 0 }], [T.ins2[2] + 0.4, { x: 0, r: 0, look: [0, 0.05], open: 1.15, mouth: 'flat', brow: [-5, 0.3] }],
    [T.h3, { look: [-0.95, -0.35], open: 0.95, mouth: 'a', brow: [-5, 0.12], Lh: 'pinch', Rh: 'fist', Lt: [410, 1012], Rt: [676, 1002] }, 0.12, 1.2], [T.h3 + 0.24, { mouth: 'e', Rt: [664, 1034] }], [T.h3 + 0.48, { mouth: 'a', Rt: [676, 1002] }], [T.h3 + 0.74, { mouth: 'e' }], [T.h3 + 1.0, { mouth: 'flat', look: [0, 0.05], open: 1.1 }],
    [T.lit, { mouth: 'a', look: [-0.95, -0.3], open: 1.1, one: 8, Lt: [404, 1000], Rh: 'open', Rt: [672, 1010] }, 0.12, 1.6], [T.lit + 0.3, { mouth: 'smile' }],
    [T.blue, { mouth: 'press', look: [0.9, -0.3], one: 0, Lh: 'none', Rh: 'none' }], [T.ins3[0], { x: -8, r: -0.06, open: 0.6 }], [T.ins3[1], { open: 1.25, look: [0.5, -1], x: 0, r: 0, brow: [-7, 0.34] }],
    [T.slam, { y: -16, open: 1.3 }, 0.07], [T.slam + 0.14, { y: 0, look: [0, 0.9] }, 0.08], [T.slam + 0.45, { look: [0, 0.05], mouth: 'press' }],
    [T.unpick, { look: [0.2, 0.9], Lh: 'pinch', Rh: 'fist', Rt: [676, 1000], open: 0.8, mouth: 'grim', brow: [-3, 0.3] }, 0.1], [T.unpick + 0.22, { Rt: [664, 1036] }], [T.unpick + 0.42, { Rt: [678, 998] }], [T.unpick + 0.64, { Rt: [664, 1034] }],
    [T.nothing, { look: [-0.95, -0.35], open: 1.1, mouth: 'a', Lt: [408, 1006], brow: [-7, 0.34], Rh: 'fist' }, 0.12], [T.nothing + 0.26, { mouth: 'o', look: [0, 0.05], open: 1.3 }],
    [T.ins3b + 0.1, { look: [-0.95, -0.3], mouth: 'flat', open: 1.25, brow: [-9, 0.2] }, 0.12], [T.ins3b + 0.62, { look: [-0.2, 1.1], open: 0.95 }, 0.1], [T.ins3b + 0.92, { look: [0, 0.05], open: 1.2 }, 0.1], [T.yes - 0.26, { look: [-0.95, -0.3], open: 0.85, brow: [-4, 0], one: 8 }, 0.12], [T.yes + 0.02, { mouth: 'e', Lt: [414, 1018] }], [T.yes + 0.3, { mouth: 'smile' }],
    [T.sword + 0.12, { x: 44, r: 0.06, look: [0, 0.05], mouth: 'flat', open: 0.95, one: 9, brow: [-2, 0], Lh: 'none', Rh: 'none' }],
  ]);
  // ---- the border: two armies that can't hear a word. They stop when everybody stops.
  function border(g, t, z) {
    const tt = tw(t), q = {}, war = t < T.turn || inT(t, T.ins2[0], T.h3 + 0.1) || inT(t, T.ins3[0], T.unpick), hop = (a) => { const u = (tt - a) / 0.34; return u >= 0 && u < 1 ? -26 * Math.sin(u * Math.PI) : 0; };
    if (war) { q.spear = 'level'; q.face = 'side'; q.each = (sd, i) => ({ poke: (i % 2 ? 1 : -1) * 0.05 * Math.sin(tt * 9 + i * 2), lift: hop(T.slam + i * 0.03) * 0.5, y: 1534 + hop(T.slam + i * 0.02) }); }
    else { q.spear = 'up'; q.face = 'front'; q.look = [0.2, -1]; q.each = (sd, i) => ({ look: [(sd === 'r' ? 1 : -1) * [1.1, 0.8, 0.6, 0.4][i], -0.9] }); }
    q.redBoy = { look: war ? [0.6, 0] : [0.4, -1], face: war ? 'side' : 'front', y: 1534 + hop(T.slam + 0.05), lift: hop(T.slam + 0.05) * 0.4 };
    q.blueBoy = { y: 1534 + hop(T.slam + 0.04), lift: hop(T.slam + 0.04) * 0.5 };
    if (inT(t, T.lit, T.ins3[0])) { const e0 = q.each; q.each = (sd, i) => ({ ...e0(sd, i), ...(t >= T.lit + 0.08 + (sd === 'r' ? 0 : 0.03) + i * 0.09 ? { spear: 'lamp' } : {}) }); }
    if (inT(t, T.red, T.ins2b[0] + 0.4)) q.redBoy = { face: 'side', look: [-0.6, -1], tip: -0.4, arm: [-22, -96] };                    // he has seen his father looking
    if (inT(t, T.blue, T.ins3[0])) q.blueBoy = { blind: 0, tip: -0.2, look: [-0.4, -1], arm: [22, -98] };                                // and he has pushed up his helmet to see
    q.goat = { head: t < T.goat - 0.12 ? 'graze' : 'up', tail: Math.sin(tt * 7) * 0.2, ear: Math.sin(tt * 5) * 0.1, tilt: inT(t, T.goat - 0.12, T.goat + 0.5) ? -0.1 : 0 };
    if (t >= T.wide) {
      q.face = 'happy'; q.look = [0, 0]; q.spear = 'up'; q.each = (sd, i) => ({ face: i === 3 ? 'side' : 'happy', y: 1534 - Math.abs(Math.sin(tt * 8 + i * 1.3 + (sd === 'r' ? 0 : 2))) * 15, look: [0, 0] });
      const k = es(seg(tt, T.wide + 0.35, T.wide + 1.0)), cx = lerp(412, 660, k), cy = 1534 - 62 - Math.sin(k * Math.PI) * 34;
      q.redBoy = { face: 'side', look: [1, 0], arm: k < 0.6 ? [34, -60] : [20, -54], tip: -0.2, spear: 'none' }; q.blueBoy = { arm: k > 0.4 ? [36, -62] : [28, -64], spear: 'none' }; q.goat = { head: 'up', tilt: 0.1 - 0.2 * k };
      q.over = (h) => pin(h, part('wheel', [-56, -44, 56, 46], (m) => { const B = sm([[-46, -10, 1], [46, -10, 1], [45, 20], [0, 34], [-45, 20]]); S.fillRows(m, B, '#d9982c', { w: 4.6 }); S.outline(m, B, P.ink, { w: 4.4 }); const O = S.oval(0, -12, 46, 16, 0, 32); S.fillRows(m, O, '#f4d474', { w: 4.6 }); S.outline(m, O, P.ink, { w: 4.4 }); const N1 = sm([[0, -12, 1], [40, -4, 1], [40, 24, 1], [20, 30, 1], [20, 2, 1]]); S.fillRows(m, N1, '#fbe9a6', { w: 4.4 }); S.outline(m, N1, P.ink, { w: 3.8 }); for (const [x, y, r] of [[-28, 14, 6], [-6, 22, 5], [-18, -12, 4], [30, 12, 4]]) S.knot(m, x, y, r, '#a86f1f'); }, { px: 0, py: 0, res: 2.2 }), { x: cx, y: cy - 14, r: Math.sin(k * 6) * 0.16 });
    }
    V.strip(g, 1534, tt, q); if (q.over) q.over(g);
  }
  // ---- the cloth's own bottom edge: a hem, then the loose threads it's fraying into; they swing when anything lands
  function fringe(g, t) {
    pin(g, part('hemcloth', [-40, 1536, 1120, 1690], (h) => { h.drawImage(S.linen(1160, 130, '#4a2c36', { seed: 6, amp: 0.15 }), -40, 1538); S.stem(h, cv([[-40, 1576], [1120, 1578]]), '#8a4a3c', { w: 7 }); S.stem(h, cv([[-40, 1592], [1120, 1593]]), '#c78a2a', { w: 5 }); S.stem(h, cv([[-40, 1662], [540, 1660], [1120, 1663]]), '#6d4048', { w: 8 }); }, { sh: 0.5 }));
    const r = S.rng(77), A = [], B = [], hit = (a, k) => (t > a ? k * Math.exp(-(t - a) * 4.5) * Math.sin((t - a) * 17) : 0), sw = hit(T.slam, 26) + hit(T.ins2[0], 9) + hit(T.ins1[2], 7);
    for (let x = -14; x < 1096; x += 8.6) { const l = 62 + r() * 74, d = (r() - 0.5) * 18, w = Math.sin(t * 1.3 + x / 70) * 5 + sw * (0.7 + r() * 0.6), q = [[x, 1664], [x + d * 0.3 + w * 0.3, 1664 + l * 0.5], [x + d + w, 1664 + l]]; q.b = 0.85 + r() * 0.3; (r() < 0.16 ? B : A).push(q); }
    S.sew(g, A, '#5a3542', { w: 5.4, twist: 0.5 }); S.sew(g, B, '#a8662c', { w: 5, twist: 0.5 });
  }

  const inBust = (g, fn) => { g.save(); g.translate(540, 1122); g.scale(1.08, 1.08); g.translate(-540, -1062); fn(); g.restore(); }, outBust = (p) => [540 + (p[0] - 540) * 1.08, 1122 + (p[1] - 1062) * 1.08];
  function breathe(q, t, f) { return { ...q, y: (q.y || 0) + Math.sin(tw(t) * 2.1 + f) * 1.6 }; }
  function blink(q, t, list) { for (const b of list) if (inT(t, b, b + 0.1)) return { ...q, open: 0 }; return q; }
  function state(t) {
    const st = { red: breathe(red(t), t, 0), blue: breathe(blue(t), t, 1.7), her: blink(her(t), t, [0.72, 5.86, 8.9, 12.6, 15.62]) };
    if (t < T.goat - 0.1) st.red.jaw = sing(t, 0, 'ins1'); if (inT(t, T.ins2[0], T.ins2[0] + 2.1)) st.blue.jaw = sing(t, T.ins2[0], 'ins2'); if (inT(t, T.ins3[0], T.ins3[0] + 1.7)) st.blue.jaw = sing(t, T.ins3[0], 'ins3'); if (inT(t, T.ins2b[0], T.ins2b[0] + 1.3)) st.red.jaw = sing(t, T.ins2b[0], 'ins2b', 0.42, 0.06); if (inT(t, T.ins3b - 0.18, T.ins3b + 1.05)) st.red.jaw = sing(t, T.ins3b - 0.18, 'ins3b', 0.34, 0.06);
    if (t < T.goat) { st.red.heat = lerp(0.42, 0.84, clamp(t / 2.4)); st.red.swing = Math.sin(tw(t) * 21) * 0.05; }
    const o = outBust([st.her.Rt[0], st.her.Rt[1] + 4]); st.sleeve = [o[0] + (st.her.x || 0), o[1]]; const h = outBust([st.her.Lt[0] + 4, st.her.Lt[1] - 74]); st.needleHand = [h[0], h[1]];
    return st;
  }
  // everything on the day's cloth. o: head (the headline shows), hug, sword
  function day(g, t, c, o = {}) {
    const st = state(t), R = st.red, B = st.blue, H = st.her, G = 48;
    g.fillStyle = '#1a0f18'; g.fillRect(0, 0, 1080, 1920); g.save(); cam(g, c);
    V.sky(g, 'dusk', -40, 1120, DUSK); V.sun(g, 540, 900, 158);
    pin(g, part('ground', [-40, 1396, 1120, 1560], (h) => h.drawImage(S.linen(1160, 164, '#e3b25a', { seed: 9 }), -40, 1396), { shadow: 0 }));
    if (o.head) headline(g, t);
    const roar = t < T.goat ? 0.05 * Math.sin(tw(t) * 13) : inT(t, T.ins2[0], T.ins2[2] + 0.4) ? 0.05 * Math.sin(tw(t) * 14) : Math.sin(tw(t) * 1.6) * 0.012;
    V.spears(g, 'r', { r: roar * 0.5 }); V.spears(g, 'b', { r: -roar * 0.5 });
    if (o.hug) { hug(g, t, st); } else {
      g.save(); g.translate(0, G); K.redBody(g, { x: (R.x || 0) * 0.4 + R.bx, y: 20, r: (R.r || 0) * 0.12, fur: R.arm !== 'hug' }); K.blueBody(g, { x: (B.x || 0) * 0.4 + B.bx, y: 20, r: (B.r || 0) * 0.12 }); g.restore();
      if (B.arm === 'up') { raised(g, t, B); }
      g.save(); g.translate(0, G); K.redHead(g, { ...R, x: (R.x || 0) + 8, crownAt: { r: -(R.r || 0) * 0.3, y: -Math.max(0, -(R.y || 0)) * 0.5 } }); K.blueHead(g, { ...B, x: (B.x || 0) - 13, crownAt: { r: -(B.r || 0) * 0.3, y: -Math.max(0, -(B.y || 0)) * 0.5 } }); g.restore();
      inBust(g, () => { K.herBust(g, { x: H.x, y: H.y, arms: 'none', head: { r: H.r, look: H.look, open: H.open, brow: H.brow, one: H.one, mouth: H.mouth } }); g.translate(H.x || 0, H.y || 0);
        for (const [s, h, to, el] of [[-1, H.Lh, H.Lt, H.Le], [1, H.Rh, H.Rt, H.Re]]) if (h && h !== 'none') HA.herArm(g, s, el, to, { hand: h, hs: 1.02 }); if (H.Lh === 'pinch') K.needle(g, H.Lt[0] - 3, H.Lt[1] - 60, H.Lt[0] + 30, H.Lt[1] - 132, 5); });
    }
    g.save(); g.translate(0, 34 + (inT(t, T.slam, T.slam + 0.3) ? 9 * Math.exp(-(t - T.slam) * 12) * Math.cos((t - T.slam) * 40) : 0)); V.table(g); g.restore();
    lanterns(g, t, true); if (o.words !== 0) words(g, t, st); lanterns(g, t);
    if (!o.hug) {
      g.save(); g.translate(0, 46);
      if (t >= T.slam && t < T.sword) V.sword(g, { x: 330, y: 1076 + (inT(t, T.slam, T.slam + 0.25) ? -10 * Math.abs(Math.sin((t - T.slam) * 26)) * Math.exp(-(t - T.slam) * 12) : 0), r: 0.015, s: 0.98 });
      if (R.arm === 'table') K.redArm(g, { x: R.ax + (R.x || 0) * 0.5 }); if (R.arm === 'heart') K.redHeart(g, { x: -46, y: -34 }); if (R.arm === 'neck') K.redHeart(g, { x: -44 + (R.x || 0) * 0.6, y: -78, r: -0.12 });
      if (B.arm === 'table') K.blueArm(g, { x: B.ax + (B.x || 0) * 0.5 }); if (B.arm === 'slam') K.blueArm(g, { x: 168, y: -22 });
      g.restore();
      if (R.arm === 'hug') swordHug(g, t, R);
    }
    if (o.border !== 0) border(g, t, c[0]);
    fringe(g, t); g.restore();
    if (o.hug) { const k = es(seg(t, T.night - 0.8, T.night)); if (k > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(52,58,120,${0.78 * k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); } }   // the light goes
  }
  // the blue king with his sword up; `sword` 1 raised, 2 on its way down
  function raised(g, t, B) {
    const w = tw(t), sh = Math.sin(w * 30) * 0.02 * (B.sword <= 1.05 ? 1 : 0), a = -2.12 + sh + (B.sword - 1) * 0.5, f = [968 + (B.x || 0) * 0.5, 690];
    V.sword(g, { x: f[0] + 10, y: f[1] - 40, r: a });
    HA.arm(g, { id: 'blueup', at: [980 + (B.x || 0) * 0.4, 1040], el: [1034, 880], to: f, w0: 170, w1: 132, w2: 118, col: P.blueD, barC: P.blueL, bars: 46, yw: 8.5, lw: 6.5, hand: 'fist', hs: 1.42, hw: 5, flip: true, reach: 2, cuff: P.wool });
  }
  // the red king, very moved, holding a sword by the wrong end
  function swordHug(g, t, R) {
    g.save(); g.translate((R.x || 0) * 0.5, 40);
    V.sword(g, { x: 520, y: 636, r: 1.72 + (R.r || 0) * 0.4, s: 0.94 });
    HA.arm(g, { id: 'redhug', at: [180, 1050], el: [286, 1176], to: [400, 1056], w0: 176, w1: 140, w2: 122, col: P.redD, barC: P.redL, bars: 46, yw: 8.5, lw: 6.5, hand: 'fist', hs: 1.45, hw: 5, reach: 0, cuff: P.gold });
    g.restore();
  }
  // the hug, across the table: both of them facing us, cheek to cheek, and her cheeks in between. Then one eye opens
  function hug(g, t, st) {
    const w = tw(t), u = back(clamp((w - T.wide) / 0.16), 1.1), sq = Math.sin(w * 5.2) * 0.016, pk = clamp((w - T.night + 0.86) / 0.1), G = 48;
    g.save(); g.translate(0, G); K.redBody(g, { x: 120 - 60 * (1 - u), y: 34, r: 0, fur: 0 }); K.blueBody(g, { x: -118 + 60 * (1 - u), y: 34, r: 0 }); g.restore();
    FR.redFront(g, { x: 326 - 130 * (1 - u), y: 872 + Math.sin(w * 5.2) * 3, r: (0.13 + sq) * u, tear: (t * 0.8) % 1.25 });
    FR.blueFront(g, { x: 748 + 130 * (1 - u), y: 874 - Math.sin(w * 5.2) * 3, r: (-0.13 + sq) * u, tear: (t * 0.8 + 0.4) % 1.25, peek: pk, look: [-0.9, 0.9], tash: pk > 0 ? 0.05 : 0 });
    g.save(); g.translate(538, 992); g.scale(lerp(1.02, 0.72, u), lerp(1.02, 1.16, u)); g.rotate(sq); g.translate(-540, -946); K.herHead(g, { look: w > T.night - 0.66 ? [1, -0.4] : [0, 0.05], open: 1.3, brow: [-10, 0.1], mouth: 'press' }); g.restore();
    // each one's arm round the other's back
    HA.arm(g, { id: 'redround', at: [430, 1120], el: [650, 1216], to: [890, 1090], w0: 176, w1: 140, w2: 122, col: P.redD, barC: P.redL, bars: 46, yw: 8.5, lw: 6.5, hand: 'flat', hs: 1.36, hw: 5, reach: 0, turn: 0.25, cuff: P.gold, flip: true });
    HA.arm(g, { id: 'blueround', at: [660, 1130], el: [430, 1222], to: [176, 1096], w0: 166, w1: 132, w2: 116, col: P.blueD, barC: P.blueL, bars: 46, yw: 8.5, lw: 6.5, hand: 'flat', hs: 1.32, hw: 5, reach: 0, turn: -0.25, cuff: P.wool });
  }

  // ---- one frame of the goat to itself: the word it's looking at, right above it
  function goatShot(g, t) {
    const w = tw(t), up = w < T.goat + 0.2;                                  // first it reads what it says, then it looks at us
    pin(g, part('gs.bg', [0, 0, 1080, 1920], (h) => { h.drawImage(S.linen(1080, 1920, '#e3b25a', { seed: 9, pitch: 9, amp: 0.13 }), 0, 0); }, { shadow: 0, res: 1 }));
    pin(g, part('gs.table', [-60, -40, 1140, 680], (h) => { const Q = sm([[-40, -30, 1], [1120, -30, 1], [1130, 588, 1], [990, 614], [850, 588], [710, 616], [560, 590], [410, 616], [270, 588], [120, 614], [-50, 588, 1]]); h.save(); S.trace(h, Q); h.clip(); h.drawImage(S.linen(1200, 720, '#f7f0df', { res: 1.2, seed: 5, pitch: 8, amp: 0.06, stain: 0.03 }), -60, -40); h.restore(); S.outline(h, Q, P.ink, { w: 13 }); }, { blur: 9, sh: 0.5 }));
    L.draw(g, L.row('WET GOAT', 515, 326, 183, { center: 1 }), 'scarlet');
    V.goatBig(g, { x: 480, y: 1540, t, up: 1, lid: up ? 0 : 1, pup: up ? [-0.3, -1] : [0, 0], cross: up ? 0 : 0.14, ear: up ? 0.16 : Math.sin(w * 24) * 0.1 });
  }

  // ================================================================ THE NIGHT
  // what she packs: [when she has it in her hand, which thing]
  const PACK = [[T.night - 0.12, 4], [T.night + 0.4, 0], [T.night + 0.92, 2], [T.night + 1.44, 0], [T.night + 1.94, 4]];
  const NH = keys([                                                          // her, in the foreground
    [T.night - 1, { x: 0, y: 0, r: -0.03, look: [0.7, 0.8], open: 0.9, brow: [-4, 0.3], mouth: 'grim', Le: [450, 1150], Lt: [446, 1030], Re: [618, 1190], Rt: [610, 1260], Lh: 'fist', Rh: 'none' }],
    ...PACK.flatMap(([a, i], n) => [[a, { Le: [450, 1148], Lt: [446, 1020], r: -0.04, x: -2 }, 0.1], [a + 0.2, { Le: [506, 1166], Lt: [622, 1012], r: 0.05, x: 4 }, 0.12, 0.5], [a + 0.34, { Le: [516, 1172], Lt: [636, 1066], y: 3 }, 0.07, 0.4], [a + 0.43, { Lt: [606, 1046], y: 0 }, 0.07]]),
    [T.jerk, { Le: [462, 1190], Lt: [470, 1260], Rh: 'fist', Re: [640, 1160], Rt: [630, 1084], x: 7, r: 0.05, look: [1, 0.75], open: 1.2, mouth: 'press', brow: [-7, 0.34] }, 0.08, 1.6], [T.jerk + 0.36, { open: 0.75, brow: [-1, -0.1], x: 0, r: 0 }, 0.1], [T.open + 0.06, { look: [1, -0.3], open: 1.3, brow: [-9, 0.4], y: 4 }, 0.09],
    [T.k1 + 1.9, { look: [0, 0.05] }, 0.1],
    [T.k3, { look: [1, -0.1], open: 1.25, Rt: [616, 1100], Re: [634, 1176] }], [T.redIn + 0.1, { look: [1, 0.4], open: 1.3 }], [T.look + 0.3, { look: [0, 0.05], open: 1.15, brow: [-6, 0.2], mouth: 'press' }], [T.relief, { y: -5, open: 1.0, mouth: 'o', brow: [-8, 0.24] }, 0.16, 0.6], [T.relief + 0.28, { y: 9, open: 0, mouth: 'smile', brow: [-1, 0.16], r: 0.04 }, 0.34, 0.5], [T.relief + 0.86, { open: 0.85, look: [0, 0.05], y: 7 }, 0.1],
  ]);
  const NF = keys([                                                          // and her face while she packs, which says the line
    [T.night - 1, { look: [0.7, 0.8], open: 0.9, mouth: 'grim', brow: [-4, 0.3] }], [T.h5, { look: [0, 0.1], open: 0.8, mouth: 'e', brow: [-1, 0] }], [T.h5 + 0.22, { mouth: 'a' }], [T.h5 + 0.44, { mouth: 'e' }], [T.h5 + 0.66, { mouth: 'grim' }], [T.h5 + 0.8, { look: [0.7, 0.8], open: 0.9, brow: [-4, 0.3] }],
    [T.h6 - 0.04, { look: [0, 0.05], open: 1.25, mouth: 'e', brow: [-8, 0.36] }, 0.12, 1.4], [T.h6 + 0.26, { mouth: 'a' }], [T.h6 + 0.6, { mouth: 'press' }],
  ]);
  const NB = keys([                                                          // the blue king, in the doorway
    [T.night - 1, { x: 0, y: 0, r: 0, heat: 0, look: [-0.8, 0.5], open: 0.95, brow: [0, -3, 0.05], jaw: 0, tash: 0, tashY: 0 }], [T.k1 + 1.95, { open: 0.9, brow: [0, 0, 0.03] }], [T.k1 + 2.15, { look: [-0.9, 0.1] }],
    [T.win, { look: [-0.9, 0.3], open: 0.95, brow: [0, -7, 0.1] }], [T.look, { look: [-0.2, 1.7], open: 0.85, brow: [0, -5, 0.04], r: -0.15 }, 0.16], [T.look + 0.55, { brow: [0, 4, -0.1], open: 0.8 }],
  ]);
  const NR = keys([[T.night - 1, { x: 520, y: 0, r: 0.08, heat: 0, look: [0.8, 0.2], open: 0.9, brow: [0, -4, -0.1], jaw: 0 }], [T.redIn, { x: 0, r: 0 }, 0.22, 0.9], [T.look + 0.12, { look: [0.3, -1.4], open: 1.05, brow: [0, -10, -0.24], r: -0.15 }, 0.16], [T.look + 0.6, { open: 0.8, brow: [0, 0, 0] }]]);
  const talk = (t, a, sy, len = 0.12) => { const u = tw(t); for (const s of sy) if (u >= a + s && u < a + s + len) return 0.62; return 0.12; };
  const NY = 34, HX = 356, inHer = (g, fn) => { g.save(); g.translate(HX, 1156 + NY); g.scale(2.45, 2.45); g.translate(-540, -1062); fn(); g.restore(); };
  const herN = (t) => (t < T.jerk ? { ...NH(t), ...NF(t) } : NH(t));
  function herNight(g, t, white, pale = 0, ease = 0) { const H = herN(t); inHer(g, () => { g.translate(H.x || 0, (H.y || 0) + Math.sin(tw(t) * 2.4) * 0.5); K.herBust(g, { white, arms: 'none', head: { r: H.r, look: H.look, open: H.open, brow: H.brow, one: H.one, mouth: H.mouth, pale, blush: ease } }); if (t >= T.jerk) HA.herArm(g, -1, H.Le, H.Lt, { hand: 'none', white }); }); }
  // the arms that reach over the bag, and whatever is in the hand
  function herReach(g, t, white) {
    const H = herN(t), w = tw(t); inHer(g, () => { g.translate(H.x || 0, H.y || 0); if (H.Rh !== 'none') HA.herArm(g, 1, H.Re, H.Rt, { hand: H.Rh, white, turn: 0.2 }); });
    if (t >= T.jerk) return; const p = PACK.filter((q) => w >= q[0] - 0.02).pop(), _ = 0;
    inHer(g, () => { g.translate(H.x || 0, H.y || 0); if (p && w < p[0] + 0.33) { const a = Math.atan2(H.Lt[1] - H.Le[1], H.Lt[0] - H.Le[0]); g.save(); g.scale(1 / 2.45, 1 / 2.45); N.item(g, p[1], { x: (H.Lt[0] + Math.cos(a) * 44) * 2.45, y: (H.Lt[1] + Math.sin(a) * 44) * 2.45, r: a + 1.5 + [0.5, 0.1, 0.35, 0.25, 0.2, 0.1][p[1]], s: 1.85 }); g.restore(); } HA.herArm(g, -1, H.Le, H.Lt, { hand: 'fist', white }); });
  }
  const nightRows = (g, list, t) => { for (const [text, y, cap, st, a, b] of list) if (t >= a) L.draw(g, L.row(text, 515, y, cap, { center: 1 }), st, seg(t, a, b)); };
  // The string of letters she stole, hanging out of the bag. It jerks tight: it's the goat, come to fetch what was said about it. It stays,
  // chewing, all through the king's first line, and looks at him on the word.
  function stolen(g, t) {
    const j = clamp((t - T.jerk) / 0.12), k = j <= 0 ? 0 : back(j, 1.2), v = t > T.jerk ? Math.sin((t - T.jerk) * 60) * 7 * Math.exp(-(t - T.jerk) * 9) : 0, p = (a, b) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + v];
    L.strung(g, 'WET GOAT', [[664, 1168], p([684, 1096], [676, 1100]), p([736, 1140], [738, 1108]), p([806, 1222], [806, 1118]), p([894, 1262], [868, 1126]), p([984, 1266], [928, 1134]), p([1120, 1266], [972, 1146])], { cap: 54, from: lerp(92, 88, k), track: lerp(11, 5, k), w: 7, follow: lerp(0.45, 0.15, k) });
  }
  function nosy(g, t) {
    if (t < T.jerk - 0.02) return; const w = tw(t), in1 = back(clamp((w - T.jerk + 0.02) / 0.16), 0.9), word = t > T.k1 + 1.42, ch = word ? 0 : Math.sin(w * 11);
    g.save(); g.translate(956 + 240 * (1 - in1), 1150); g.rotate(-0.06 * in1); g.scale(0.96, 0.96); g.translate(-540, -1040); V.goatHead(g, { chew: ch * 0.6, ear: word ? 0.2 : Math.sin(w * 5) * 0.05, lid: word ? 0 : 1, pup: word ? [-0.9, -1.1] : [0, 0], cross: word ? 0 : 0.1 }); g.restore();
  }
  function roomShot(g, t) {
    const open = t >= T.open, push = t < T.open ? 0 : t < T.win ? 0.085 * es(seg(t, T.open, T.drain)) : 0.05 * es(seg(t, T.k3, T.last)), zx = t < T.win ? 700 : 560;
    g.save(); if (push) { const z = 1 + push; g.translate(zx - zx * z, 880 - 880 * z); g.scale(z, z); }
    N.wall(g); g.save(); g.translate(0, NY); N.window1(g, t); N.door(g, { open });
    if (open) {
      const B = NB(t), in2 = t >= T.k3, k = in2 ? 0.97 : lerp(1.36, 1.42, eo(seg(t, T.open, T.open + 0.3))), px = in2 ? 816 : 800, py = in2 ? 572 : 852, jaw = inT(t, T.k1, T.k1 + 2) ? talk(t, T.k1, [0, 0.22, 0.4, 0.72, 0.98, 1.24, 1.42, 1.62]) : 0;
      N.inDoor(g, () => { g.save(); g.translate(px, py + 6); g.scale(k, k); g.translate(-740, -770); K.blueBody(g, { x: 20, y: 20 }); g.restore(); if (in2) { const R = NR(t); g.save(); g.translate(812 + R.x, 1070); g.scale(-1, 1); g.translate(-320, -800); K.redBody(g, { y: 40, fur: 0 }); g.restore(); } });
      g.save(); g.beginPath(); g.rect(-200, -200, 1222, 1600); g.clip();
      g.save(); g.translate(px, py); g.scale(k, k); g.translate(-740, -770); K.blueHead(g, { ...B, jaw, tashY: jaw > 0.3 ? -5 : 0 }); g.restore();
      if (in2) { const R = NR(t), j2 = inT(t, T.k3, T.k3 + 0.7) ? talk(t, T.k3, [0, 0.36], 0.2) : 0; g.save(); g.translate(812 + R.x, 1006); g.scale(-0.92, 0.92); g.translate(-320, -800); K.redHead(g, { ...R, x: 0, jaw: j2 }); g.restore(); }
      g.restore();
    }
    g.restore(); if (open) N.glow(g, eo(seg(t, T.open, T.open + 0.2)));
    const white = false, pale = t >= T.win ? 1 - clamp((tw(t) - T.k3 - 0.3) / 0.5) : 0, ease = seg(t, T.relief, T.relief + 0.5); herNight(g, t, white, pale, ease); if (t < T.k3) nosy(g, t);
    const jb = t > T.jerk ? 16 * Math.exp(-(t - T.jerk) * 8) * Math.sin((t - T.jerk) * 44) : 0, thump = open ? 0 : PACK.reduce((q, [a]) => q + (t > a + 0.34 ? Math.exp(-(t - a - 0.34) * 14) : 0), 0);
    V.bag(g, { x: 618 + (t > T.jerk ? 12 : 0) + jb, y: 1316 + NY + (t >= T.k3 ? 30 : 0), s: 1.42, sy: 1 - 0.08 * thump }); if (t < T.k3) stolen(g, t); herReach(g, t, white); g.restore();
    N.blanket(g, 1296 + NY);
    if (t < T.jerk + 0.6) nightRows(g, [['UNFORGETTABLE.', 1396, 60, 'gold', T.h5, T.h5 + 0.5], ["I'M SO DEAD.", 1470, 60, 'cream', T.h6, T.h6 + 0.36]], t);
    else if (t < T.k3) nightRows(g, [['MY MOTHER DOES', 1396, 60, 'sky', T.k1, T.k1 + 0.5], ['SMELL LIKE A GOAT.', 1470, 60, 'sky', T.k1 + 0.62, T.k1 + 1.2]], t);
    else nightRows(g, [['MINE TOO.', 1412, 88, 'flame', T.k3, T.k3 + 0.4]], t);
  }
  function drainShot(g, t) {                                                 // a second and a quarter, and nothing on it but her keeps still
    const u = t - T.drain, d = clamp((u - 0.12) / 0.72), w = tw(t); g.fillStyle = '#24152c'; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.translate(540, 960); g.scale(1.5, 1.5); g.translate(-700, -760); N.wall(g); g.restore(); { const gr = g.createLinearGradient(420, 0, 1080, 0); gr.addColorStop(0, 'rgba(226,150,52,0)'); gr.addColorStop(1, 'rgba(236,166,62,0.62)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); }
    CU.herFace(g, { t, drain: d, s: 1 + 0.05 * es(clamp(u / 1.3)), look: u < 0.12 ? [0.9, -0.1] : u < 0.62 ? [0, 0.05] : u < 0.95 ? [0.95, -0.12] : [0, 0.05], open: u < 0.12 ? 1.1 : 1.3, brow: u < 0.12 ? [-16, 0.2] : [-28, 0.32], mouth: 'press', quiver: u > 0.3 ? Math.round(Math.sin(w * 40)) : 0,
      sweat: clamp((u - 0.35) / 0.85), shake: clamp((u - 0.2) * 4), pings: [[1, u - 0.5], [-1, u - 0.78], [1, u - 1.0]] });
  }
  const BOY = keys([[T.win - 1, { blind: 1, tip: 0.05, lift: 0, nod: 0.03, dx: 0, near: 'swing', far: 'swing', look: [0.9, 0], open: 1 }], [T.win + 0.85, { near: 'push', blind: 0, lift: -30, tip: -0.2, nod: -0.06, look: [0.9, -0.5], open: 1.15 }, 0.12, 1.4], [T.win + 1.1, { far: 'wave' }, 0.07],
    [T.k2 + 1.5, { blind: 1, lift: 0, tip: 0.06, nod: 0.04, near: 'swing', far: 'swing' }, 0.08, 1.6], [T.k2 + 1.72, { dx: 34 }, 0.12, 0.3], [T.k2 + 1.86, { dx: 8, nod: -0.12, tip: -0.1 }, 0.1, 1.6]]);
  function windowShot(g, t) {
    N.wall(g); g.save(); g.translate(0, NY); const w = tw(t); N.window2(g, { march: w - T.win, x0: 246, boy: { ...BOY(t), w } });
    const q = NB(t); g.save(); g.translate(908, 800); g.scale(1.72, 1.72); g.translate(-740, -770); K.blueBody(g, { x: 20, y: 20 }); const on = inT(t, T.k2, T.k2 + 1.75), j = talk(t, T.k2, [0, 0.2, 0.44, 0.7, 0.92, 1.12, 1.36]); K.blueHead(g, { ...q, jaw: on ? j : 0, tashY: on && j > 0.3 ? -5 : 0 }); g.restore(); g.restore();
    N.blanket(g, 1296 + NY); nightRows(g, [['MY SON WAS', 1396, 60, 'sky', T.k2, T.k2 + 0.4], ['IN THE FRONT ROW.', 1470, 60, 'sky', T.k2 + 0.5, T.k2 + 1.05]], t);
  }

  // ================================================================ THE LAST PICTURE
  function lastShot(g, t) { V.lastPicture2(g, { t, w: tw(t), T }); }

  function paint(g, t) {
    if (g.reset) g.reset(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    if (t < T.goat) { const z = 1 + 0.02 * es(t / T.goat); return day(g, t, [z, 515 - 515 * z, 277 - 277 * z], { head: 1 }); }
    if (t < T.turn) return goatShot(g, t);
    if (t < T.squint) { const k = es(seg(t, T.turn, T.squint)); return day(g, t, camMix(CAM.C, [1.5, 518 - 540 * 1.5, -778], k)); }
    if (t < T.ins2[0]) return S.at(2.1, () => day(g, t, [2.05, 518 - 668 * 2.05, 1500 - 1130 * 2.05], { border: 0, words: 0 }));
    if (t < T.h3 - 0.05) { const k = es(seg(t, T.ins2[0], T.h3)); return day(g, t, camMix(CAM.M1, [1.24, 525 - 540 * 1.24, 270 - 480 * 1.24], k)); }
    if (t < T.red) return day(g, t, camMix(CAM.C, [1.46, 518 - 540 * 1.46, -734], es(seg(t, T.h3, T.red))));
    if (t < T.blue) return day(g, t, CAM.R);
    if (t < T.ins3[0] - 0.02) return day(g, t, CAM.B);
    if (t < T.unpick) { const a = [1.02, 540 - 540 * 1.02, -30], k = t < T.slam ? 0 : back(clamp((t - T.slam) / 0.14), 0.7); return day(g, t, t < T.slam ? camMix(CAM.B, a, eo(seg(t, T.ins3[0] - 0.02, T.ins3[0] + 0.22))) : camMix(a, CAM.M1, k)); }
    if (t < T.ins3b) return day(g, t, camMix(CAM.C, [1.5, 518 - 540 * 1.5, -778], es(seg(t, T.unpick, T.ins3b))));
    if (t < T.yes) return day(g, t, CAM.M1);
    if (t < T.sword) return day(g, t, CAM.C);
    if (t < T.wide) return day(g, t, [1.42, 518 - 452 * 1.42, -690]);
    if (t < T.night) { const k = eo(seg(t, T.wide, T.wide + 0.25)); return day(g, t, camMix([1.42, 518 - 452 * 1.42, -690], CAM.M, k), { head: 1, hug: 1 }); }
    if (t < T.drain) return S.at(2, () => roomShot(g, t));
    if (t < T.win) return drainShot(g, t);
    if (t < T.k3) return S.at(1.8, () => windowShot(g, t));
    if (t < T.last) return S.at(2, () => roomShot(g, t));
    lastShot(g, t);
  }
  C.scene({ name: 'film', from: 'hook', to: 'end', build(root, s) { s.g = C.canvas(root); }, run(t, b, s) { paint(s.g, t); } });
  C.scene({ name: 'endcard', from: 'end', to: 'done', build(root, s) { ENDCARD.build(root, s); }, run(t, b, s) { ENDCARD.run(t - C.bt('end'), s); } });
  C.start();
})();
