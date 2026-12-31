// Reel 93 · your drawing, your pointing hand, the crowd, and the bus stop with its little police car. Millimetres, as in people.js.
(() => {
  const { TAU, clamp, lerp, mix2, sstep, hash, spl, blob, ell, rr, tube, bent, elbow, stroke, gouge, even, PAPER, INK } = P;
  const { SK, TH, PW, KJ, HAIR2, finger, wrap, sleeve, handAt, HANDS, word, stripes, sticker, coin } = W;

  // ------------------------------------------------------------------ your drawing of him: wax crayon on a big sheet. Origin at its middle, 460 x 620
  // a crayon line: a few waxy strands that wander, thicker where the hand pressed, with the paper's grain showing through
  function wax(G, pts, w, col, seed = 1, o = {}) {
    const n = o.strands ?? 4, L = even(pts, Math.max(6, Math.round(even(pts, 30).len / 16)));
    for (let k = 0; k < n; k++) {
      const off = (k / (n - 1 || 1) - 0.5) * w * 0.72, P2 = L.map(([x, y], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, j = (hash(i * 31 + k * 97 + seed * 13) - 0.5) * w * 0.34; return [x - (b[1] - a[1]) / d * (off + j), y + (b[0] - a[0]) / d * (off + j)]; });
      G.line(P2, w * (0.36 + 0.16 * hash(k * 7 + seed)), col, { t0: 0.06, t1: 0.08, e0: 0.5, e1: 0.4, n: P2.length });
    }
  }
  // colouring in: back and forth, quickly, over the edges
  function scrib(G, x0, x1, y0, y1, gap, w, col, seed = 1, lean = 0) { const pts = []; const n = Math.round((y1 - y0) / gap); for (let i = 0; i <= n; i++) { const y = y0 + i * gap, j = (hash(i * 17 + seed) - 0.5) * 16; pts.push(i % 2 ? [x1 + j, y + lean, 1] : [x0 + j, y - lean, 1]); } wax(G, spl(pts, false), w, col, seed, { strands: 2 }); }
  function drawing(G, o = {}) {
    const w = 460, h = 620, K = '#33203c', GR = '#2fa24f', OR = '#ff8a1f', RD = '#e8352e', PK = '#ff6d9c', YE = '#f7b500', BL = '#3d6fd1';
    if (o.shadow) G.save().move(10, 13).fill(rr(-w / 2, -h / 2, w, h, 4), 'rgba(44,22,56,0.28)').restore();
    G.fill(spl([[-w / 2, -h / 2, 1], [w / 2, -h / 2 + 3, 1], [w / 2 - 3, h / 2, 1], [-w / 2 + 4, h / 2 - 2, 1]], true), '#fffdf4');
    G.fill([[w / 2 - 46, h / 2 - 1], [w / 2 - 3, h / 2 - 44], [w / 2 - 3, h / 2]], '#e9dcc0');
    // the ground, two houses, a tree and the van: all below his knees
    wax(G, spl([[-214, 262], [-90, 254], [60, 264], [214, 256]]), 13, GR, 3);
    const house = (x, y, k, c) => { G.save().move(x, y).scl(k); scrib(G, -38, 38, -52, -4, 11, 9, c, 5 + x); wax(G, [[-40, 0], [-40, -58], [40, -58], [40, 0]], 9, K, 4 + x); wax(G, [[-52, -56], [0, -104], [52, -56], [-52, -56]], 11, RD, 6 + x); wax(G, [[-9, 0], [-9, -28], [10, -28], [10, 0]], 7, K, 7 + x); G.restore(); };
    house(-176, 254, 0.72, YE); house(154, 256, 0.80, BL);
    // his legs, as long as legs can be, with squares on them, and big flat shoes
    for (const [a, b, c, d] of [[-34, 44, -52, 238], [30, 44, 54, 238]]) { scrib(G, a - 13, a + 13, b + 4, d - 4, 15, 9, OR, a, 3); for (let i = 0; i < 6; i++) { const u = i / 6 + 0.06, x = lerp(a, c, u), y = lerp(b, d, u); wax(G, [[x - 18, y], [x + 18, y + 4]], 6, '#7a2b52', i + a, { strands: 2 }); } wax(G, [[a - 15, b], [c - 15, d]], 8, K, 9 + a); wax(G, [[a + 15, b], [c + 15, d]], 8, K, 10 + a); }
    for (const s of [-1, 1]) wax(G, spl([[s * 38, 236], [s * 62, 230], [s * 92, 246], [s * 74, 256], [s * 40, 252], [s * 38, 236]]), 11, K, 21 + s);
    // a green body, arms straight out, fingers like forks; his ice cream
    scrib(G, -50, 50, -66, 42, 13, 12, GR, 31); wax(G, spl([[-46, -70], [-56, -10], [-48, 46], [0, 52], [48, 46], [56, -10], [46, -70]]), 10, K, 32);
    wax(G, spl([[-50, -48], [-110, -58], [-176, -40]]), 13, GR, 33); wax(G, spl([[50, -48], [112, -60], [172, -46]]), 13, GR, 34);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = (s > 0 ? 0 : Math.PI) + (i - 1.5) * 0.42; wax(G, [[s * 174, -43], [s * 174 + Math.cos(a) * 30, -43 + Math.sin(a) * 30]], 6.5, K, 40 + i + s, { strands: 2 }); }
    wax(G, [[182, -58], [196, -104]], 8, OR, 44); wax(G, spl([[178, -110], [190, -136], [212, -122], [204, -104], [180, -108]]), 13, PK, 45);
    // the head: a wobbly round, eyes that don't match, and the moustache, as wide as his arms
    wax(G, spl([[0, -80], [-62, -104], [-78, -170], [-40, -232], [26, -238], [74, -188], [70, -116], [18, -82], [-6, -80]]), 10, K, 51);
    for (let i = 0; i < 7; i++) wax(G, [[-58 + i * 19, -214 - 12 * Math.sin(i / 6 * 3.1)], [-66 + i * 21, -254 - 10 * Math.sin(i / 6 * 3.1)]], 9, K, 52 + i, { strands: 2 });
    for (const [x, y, r] of [[-28, -178, 17], [30, -184, 12]]) { wax(G, ell(x, y, r, r, 0, 0, TAU, 14).concat([[x + r, y]]), 6, K, 61 + x); G.fill(ell(x + 2, y + 3, 5, 6), K); }
    wax(G, spl([[-50, -210], [-26, -216], [-10, -204]]), 8, K, 63); wax(G, spl([[14, -210], [32, -216], [50, -206]]), 8, K, 64);
    wax(G, spl([[-2, -160], [10, -146], [-6, -142]]), 9, RD, 65);
    wax(G, spl([[-8, -128], [-60, -140], [-120, -122], [-172, -128], [-196, -158], [-176, -178], [-160, -160]]), 17, K, 66, { strands: 5 }); wax(G, spl([[8, -128], [60, -140], [120, -124], [170, -130], [194, -160], [174, -180], [158, -162]]), 17, K, 67, { strands: 5 });
    wax(G, spl([[-22, -104], [0, -96], [24, -106]]), 7, RD, 68);
    // the sun in the corner, and you
    wax(G, spl([[-214, -230], [-178, -236], [-160, -262], [-168, -296]]), 12, YE, 71); for (const [a, b, c, d] of [[-196, -216, -190, -188], [-166, -222, -148, -200], [-146, -246, -120, -236], [-150, -278, -122, -280]]) wax(G, [[a, b], [c, d]], 8, YE, 72 + a, { strands: 2 });
    G.save().move(-104, 256).scl(1.34).move(104, -256); { const x = -104, y = 256; wax(G, ell(x, y - 47, 9, 9, 0, 0, TAU, 12).concat([[x + 9, y - 47]]), 5, RD, 81, { strands: 2 }); for (let i = -1; i < 2; i++) wax(G, [[x + i * 5, y - 55], [x + i * 8, y - 66]], 4, K, 84 + i, { strands: 1 }); wax(G, [[x, y - 38], [x, y - 17]], 6, RD, 82, { strands: 2 }); wax(G, [[x - 13, y - 34], [x, y - 29], [x + 13, y - 36]], 4.5, RD, 83, { strands: 2 }); wax(G, [[x - 9, y], [x, y - 17], [x + 9, y]], 5, BL, 85, { strands: 2 });
      const L = (p, sd) => wax(G, p, 5.5, RD, sd, { strands: 2 }); L([[x - 21, y - 76], [x - 20, y - 98], [x - 12, y - 84], [x - 3, y - 99], [x - 2, y - 76]], 91); L([[x + 20, y - 97], [x + 7, y - 97], [x + 7, y - 76], [x + 21, y - 76]], 92); L([[x + 7, y - 87], [x + 17, y - 87]], 93); } G.restore();
  }

  // ------------------------------------------------------------------ your hand, pointing at him. Origin: the fingertip; the finger points along -x,
  // the arm goes away to the right. Turn it with rot() to aim. o.sticker: the sticker on the back of it
  function pointHand(G, o = {}) {
    const S = SK.c, T = tube([[262, 6], [420, 60], [980, 420]], [150, 176, 230], { cap0: 0, cap1: 0 }), out = T.outline();
    G.block(out, KJ.c, { edge: 3 }).shade(out, T.side(0, 1, 0.30, 24), T.side(0, 1, 1.4, 24).reverse(), KJ.d, { L: 26, gap: 14, dir: 1, seed: 251 }); const cf = T.band(0, 0.055, -1.06, 1.06); G.fill(cf, KJ.d); G.clip(out, () => G.cuts(null, [[...T.pt(0.3, -0.55), 150, 0.55, 15], [...T.pt(0.55, -0.5), 110, 0.57, 12]], KJ.l));
    G.fill(tube([[190, 0], [272, 8]], [112, 116], { n: 4, cap0: 0, cap1: 0 }).outline(), S.c);
    for (const [x, y, r] of [[150, 58, 25], [122, 44, 25]]) { G.save().move(3, 4).fill(ell(x, y, r * 1.2, r), S.d).restore().fill(ell(x, y, r * 1.2, r), S.c); }
    const back = blob([86, -26], [124, -52], [186, -60], [232, -46], [244, 4], [222, 52], [168, 70], [112, 60], [82, 24]);
    G.save().move(4, 5).fill(back, S.d).restore().fill(back, S.c).shade(back, spl([[80, 34], [150, 40], [250, 26]]), [[260, 100], [80, 100]], S.d, { L: 12, gap: 11, dir: 1, seed: 252 });
    finger(G, [[134, -20], [56, -16], [-14, 0]], 43, S, { nail: true, tip: 0.76, dx: 3, dy: 5 });
    finger(G, [[190, 36], [150, 48], [116, 34]], 40, S, { nail: true, dx: 3, dy: 5 });
    for (const [x, y] of [[132, -34], [164, -40]]) G.line(ell(x, y, 8, 5, 0, 0.3, 2.9, 8), 4, S.d);                    // dimples, not knuckles
    if (o.sticker) sticker(G, 188, -8, 56, o.sticker, { rot: -0.1 - (o.turn ?? 0) });
  }

  // a grown-up's finger and thumb, putting something small down flat. Origin: where the fingertip presses; the arm goes away along +x
  function pinch(G, S) {
    const back = blob([64, -46], [104, -72], [164, -74], [206, -52], [214, 6], [196, 56], [140, 72], [92, 58], [66, 14]);
    for (const [x0, y0, x1, y1, x2, y2] of [[150, 58, 108, 86, 72, 70], [128, 50, 88, 74, 56, 56]]) finger(G, [[x0, y0], [x1, y1], [x2, y2]], 27, S, { dx: 3, dy: 4 });
    G.save().move(4, 5).fill(back, S.d).restore().fill(back, S.c).shade(back, spl([[64, 30], [130, 44], [220, 26]]), [[230, 110], [64, 110]], S.d, { L: 11, gap: 10, dir: 1, seed: 255 });
    finger(G, [[116, 30], [66, 34], [14, 14]], 30, S, { nail: true, dx: 3, dy: 4 });
    finger(G, [[112, -50], [54, -52], [4, -6]], 28, S, { nail: true, dx: 3, dy: 4 });
    for (const [x, y] of [[104, -44], [128, -52]]) G.line(spl([[x - 6, y - 8], [x + 2, y], [x - 4, y + 9]]), 4, S.d);
  }

  // ------------------------------------------------------------------ people at the fair with their backs to you, each their own shape. i picks one
  const FOLK = [
    { h: 1760, w: 210, c: '#e8352e', d: '#a71c2c', l: '#ff7a6b', leg: '#3d5fae', legD: '#2b4482', hair: '#e9b23c', hairD: '#b8801f', style: 'long', sk: 'a', sh: '#fff3dc', sole: '#d9b98a' },
    { h: 1820, w: 250, c: '#3d6fd1', d: '#234a9c', l: '#7ba3ef', leg: '#5b4a78', legD: '#3f3058', hair: '#2c1638', hairD: '#5b3a78', style: 'short', sk: 'd' },
    { h: 1700, w: 200, c: '#fff3dc', d: '#d9b98a', l: '#ffffff', leg: '#c9366b', legD: '#8d1f4c', hair: '#7a331c', hairD: '#a8552f', style: 'bun', sk: 'b' },
    { h: 1780, w: 226, c: '#ff8a1f', d: '#b8531a', l: '#ffc07a', leg: '#2b4482', legD: '#1b2f60', hair: '#fffaf0', hairD: '#cdbbe0', style: 'bald', sk: 'a' },
    { h: 1740, w: 214, c: '#b58bea', d: '#7d52c4', l: '#dcc4ff', leg: '#0c8c88', legD: '#076764', hair: '#d9541e', hairD: '#9c3216', style: 'hat', sk: 'a' },
    { h: 1800, w: 236, c: '#14b8ac', d: '#0a7c78', l: '#7fe6d8', leg: '#7a5a8c', legD: '#523a66', hair: '#2c1638', hairD: '#5b3a78', style: 'short', sk: 'c', sh: '#7a331c', sole: '#fff3dc' },
  ];
  function folk(G, i, o = {}) {
    const F = FOLK[i % FOLK.length], S = SK[F.sk], H = F.h, w = F.w, sh = H - 330;
    for (const s of [-1, 1]) G.block(rr(s * 85 - 56, -92, 112, 90, 34), F.sh ?? INK, { edge: 2 }).fill(rr(s * 85 - 60, -18, 120, 18, 6), F.sole ?? '#d9b98a').line([[s * 85, -80], [s * 85, -26]], 5, F.sole ?? '#5b3a78', { t0: 0.3, t1: 0.3 });   // heels
    for (const s of [-1, 1]) sleeve(G, [s * 78, -H * 0.5], [s * 88, -H * 0.27], [s * 84, -40], 150, { c: F.leg, d: F.legD }, { wid: [180, 164, 146, 128], seed: 261 + s + i, melt: 0.04, fold: false });
    for (const s of [-1, 1]) sleeve(G, [s * (w - 40), -sh + 74], [s * (w + 54), -sh + 330], [s * (w - 6), -sh + 560], 122, F, { seed: 263 + s + i, cuff: 0.06, cuffC: F.d });
    for (const s of [-1, 1]) { G.save().move(s * (w - 6), -sh + 560).rot(1.57 + s * 0.12).scl(1, s); HANDS.rest(G, S); G.restore(); }
    const b = spl([[-70, -sh - 24], [-w * 0.8, -sh + 10], [-w, -sh + 100], [-w * 0.92, -sh + 330], [-w * 0.94, -H * 0.44, 1], [w * 0.94, -H * 0.44, 1], [w * 0.92, -sh + 330], [w, -sh + 100], [w * 0.8, -sh + 10], [70, -sh - 24]], true);
    G.block(b, F.c, { edge: 3 }).shade(b, spl([[w * 0.55, -sh - 30], [w * 0.62, -sh + 260], [w * 0.5, -H * 0.42]]), [[w * 2, -H * 0.42], [w * 2, -sh - 30]], F.d, { L: 36, gap: 17, dir: 1, seed: 265 + i }).cuts(b, [[-w * 0.6, -sh + 190, 130, 1.6, 14], [-w * 0.55, -sh + 420, 110, 1.6, 11]], F.l);
    G.fill(rr(-44, -sh - 66, 88, 64, 14), S.d);
    G.save().move(0, -H + 190).rot(o.tilt ?? 0);
    for (const s of [-1, 1]) G.fill(ell(s * 92, 6, 19, 28), S.c);
    const sk = blob([0, -128], [64, -116], [94, -58], [92, 16], [70, 74], [0, 92], [-70, 74], [-92, 16], [-94, -58], [-64, -116]);
    if (F.style === 'bald') { G.block(sk, S.c, { edge: 2 }).shade(sk, spl([[52, -130], [62, -20], [40, 96]]), [[140, 96], [140, -130]], S.d, { L: 14, gap: 10, dir: 1, seed: 266 }).fill(spl([[-96, -10, 1], [-70, 30], [0, 44], [70, 30], [96, -10, 1], [84, 70], [0, 98], [-84, 70]], true), F.hair); }
    else { const hr = F.style === 'long' ? blob([0, -142], [78, -126], [112, -50], [118, 70], [104, 190], [0, 214], [-104, 190], [-118, 70], [-112, -50], [-78, -126]) : blob([0, -140], [74, -126], [106, -56], [102, 20], [74, 74], [0, 88], [-74, 74], [-102, 20], [-106, -56], [-74, -126]);
      G.block(hr, F.hair, { edge: 2 }); const n = F.style === 'long' ? 9 : 7; for (let k = 0; k < n; k++) { const x = -78 + k * 156 / (n - 1); G.line(spl([[x * 0.5, -120], [x, -30], [x * (F.style === 'long' ? 1.1 : 0.8), F.style === 'long' ? 170 : 60]]), 5, F.hairD, { t0: 0.4, t1: 0.6 }); }
      if (F.style === 'bun') G.block(ell(0, -146, 52, 44), F.hair, { edge: 2 }).line(ell(0, -146, 32, 26, 0, 0.5, 4.6, 18), 5, F.hairD);
      if (F.style === 'hat') G.block(spl([[-190, -46, 1], [-120, -72], [120, -72], [190, -46, 1], [120, -22], [-120, -22]], true), '#ffe08a', { edge: 2 }).block(spl([[-98, -60, 1], [-84, -150], [0, -176], [84, -150], [98, -60, 1]], true), '#ffe08a', { edge: 2 }).fill(rr(-98, -84, 196, 32, 4), '#e8352e'); }
    G.restore();
  }

  // ------------------------------------------------------------------ the bus stop, flat and square-on. All in millimetres, the pavement at y = 0
  function busStop(G) {
    G.fill(rr(-900, -2010, 1820, 70, 10), '#e8352e').fill(rr(-900, -1952, 1820, 14, 4), '#a71c2c');
    for (const x of [-860, 860]) G.fill(rr(x - 18, -1950, 36, 1950), INK);
    G.fill(rr(-830, -1900, 1660, 1330, 6), 'rgba(255,255,255,0.34)'); G.cuts(null, [[-560, -1500, 520, -1.0, 26], [-470, -1420, 360, -1.0, 18], [420, -1300, 520, -1.0, 26]], 'rgba(255,255,255,0.75)');
  }
  function bench(G) { for (const x of [-250, 250]) G.fill(rr(x - 20, -420, 40, 420), INK); G.block(rr(-360, -470, 720, 62, 12), '#e8a650', { edge: 2 }).fill(rr(-360, -424, 720, 16, 6), '#b8701f').cuts(null, [[-200, -446, 180, 0, 9], [90, -444, 220, 0, 9]], '#f7c77d'); }
  function pole(G) { G.fill(rr(-22, -2500, 44, 2500), INK).block(rr(-190, -2860, 380, 420, 40), '#234a9c', { edge: 5 }); G.block(rr(-130, -2800, 260, 190, 30), PAPER, { edge: 0 }).fill(rr(-108, -2776, 216, 84, 12), '#234a9c').fill(ell(-70, -2606, 26, 26), PAPER).fill(ell(70, -2606, 26, 26), PAPER).fill(ell(-70, -2636, 10, 10), '#e8352e').fill(ell(70, -2636, 10, 10), '#e8352e'); word(G, 'BUS', 0, -2470, 120, PAPER, { fit: 300 }); }
  // the bus, side-on, its front to the right. Origin: under its front wheel
  function bus(G, o = {}) {
    const c = '#ff8a1f', d = '#b8531a', L = 6400;
    G.block(spl([[-L, -420, 1], [-L, -2700], [-L + 160, -2860, 1], [520, -2860, 1], [820, -2640], [900, -1500], [900, -420, 1]], true, 0.3), c, { edge: 8 }).fill(rr(-L, -560, L + 900, 160, 0), d).fill(rr(-L, -1290, L + 860, 60, 0), PAPER);
    for (let i = 0; i < 6; i++) { G.fill(rr(-L + 220 + i * 960, -2500, 820, 980, 60), '#234a9c').cuts(null, [[-L + 560 + i * 960, -2020, 620, -1.0, 50], [-L + 700 + i * 960, -1960, 420, -1.0, 34]], '#7ba3ef'); }
    G.fill(spl([[80, -2500, 1], [560, -2500, 1], [740, -2380], [800, -1500, 1], [80, -1500, 1]], true, 0.3), '#234a9c').cuts(null, [[380, -2050, 560, -1.0, 44]], '#7ba3ef').fill(rr(-900, -2560, 760, 2140, 30), d).fill(rr(-860, -2500, 330, 1960, 20), '#234a9c').fill(rr(-510, -2500, 330, 1960, 20), '#234a9c');
    for (const x of [-L + 1300, 0]) { G.fill(ell(x, -420, 470, 470), d).fill(ell(x, -400, 400, 400), INK).fill(ell(x, -400, 200, 200), PAPER).fill(ell(x, -400, 90, 90), INK); }
    G.fill(rr(760, -900, 150, 220, 40), '#ffe08a').fill(rr(-L + 260, -2790, 2300, 210, 40), INK); word(G, 'TOWN CENTRE', -L + 1410, -2618, 190, '#ffd23f', { fit: 2000 });
  }

  // the police car, side-on, facing left, much too small. Origin: the ground under its middle. o.man: draw the tall man folded in the back; o.sag; o.door 0..1
  function policeCar(G, o = {}) {
    const sag = o.sag ?? 0, B = '#fffaf0', BD = '#d6c3e6', N = PW.nv, ND = PW.nd;
    for (const x of [-800, 780]) G.fill(ell(x, -230, 236, 236), INK).fill(ell(x, -230, 116, 116), PAPER).fill(ell(x, -230, 46, 46), INK);
    G.save().move(0, sag * 46).rot(sag * 0.022);
    // the cabin's inside, then whoever is in it
    G.fill(spl([[-560, -760, 1], [-430, -1310], [-310, -1386, 1], [650, -1386, 1], [800, -1290], [910, -760, 1]], true, 0.35), '#bfe3ee');
    G.fill(rr(-70, -1180, 170, 460, 50), '#7fb3c9').fill(rr(640, -1200, 180, 480, 60), '#7fb3c9');
    if (o.driver !== false) { G.save().move(-210, -1120).scl(0.86); W.officerSide ? W.officerSide(G) : 0; G.restore(); }
    if (o.man) o.man('in');
    const win = [spl([[-520, -776, 1], [-404, -1290], [-300, -1354, 1], [70, -1354, 1], [70, -776, 1]], true, 0.3), spl([[140, -776, 1], [140, -1354, 1], [636, -1354, 1], [756, -1276], [856, -776, 1]], true, 0.3)];
    const shell = spl([[-1180, -260, 1], [-1200, -520], [-1140, -690], [-620, -790], [-450, -1310], [-310, -1410, 1], [660, -1410, 1], [830, -1320], [980, -780], [1160, -700], [1200, -520], [1190, -260, 1]], true, 0.4);
    G.save().move(-6, -5).fills([shell, ...win.map((q) => q.slice().reverse())], PAPER, 'evenodd').restore().fills([shell, ...win.map((q) => q.slice().reverse())], B, 'evenodd');
    G.clips([shell, ...win.map((q) => q.slice().reverse())], () => { G.fill([[-1300, -660], [1300, -660], [1300, -430], [-1300, -430]], N); G.fill([[-1300, -470], [1300, -470], [1300, -446], [-1300, -446]], '#ffc21a'); G.fill([[-1300, -300], [1300, -300], [1300, -200], [-1300, -200]], BD); }, 'evenodd');
    for (const x of [-800, 780]) G.fill(ell(x, -250, 280, 270, 0, Math.PI, TAU, 24).concat([[x + 280, -230], [x - 280, -230]]), ND);
    for (const x of [-800, 780]) G.fill(ell(x, -230, 236, 236), INK).fill(ell(x, -230, 116, 116), PAPER).fill(ell(x, -230, 46, 46), INK);
    G.line([[106, -1354], [106, -300]], 9, BD, { t0: 0, t1: 0 }).fill(rr(170, -560, 120, 26, 10), ND).fill(rr(-90, -560, 120, 26, 10), ND);
    G.fill(rr(-1206, -560, 90, 110, 30), '#ffe08a').fill(rr(1130, -580, 70, 120, 20), '#e8352e');
    // the light on the roof
    G.fill(rr(40, -1470, 260, 66, 14), INK); G.fill(rr(56, -1560, 228, 100, 40), '#3d8bff').cuts(null, [[130, -1520, 90, -0.2, 16]], '#bfe0ff');
    word(G, 'POLICE', 40, -330, 128, ND, { fit: 620 }); if (o.man) o.man('out');
    G.restore();
  }
  // the tall man in the back seat of it: his knees and his middle in the window, and the rest of him up through the sunroof. The same
  // cardigan, shirt and width above the roof and below it, a real hole with a near edge, and his hands on that edge. In the car's frame.
  // part 'in': behind the glass; 'out': over the roof. o.up 0..1: how far he's popped out; o.look, o.tilt
  const HX = 520, HY = -1428;                              // the middle of the hole
  function tallInCar(G, part, o = {}) {
    const S = SK.a, CD = { c: W.TM.cd, d: W.TM.cdD, l: '#ffdf7a' }, TT = { c: W.TM.tr, d: W.TM.trD, l: '#a58ab8' }, u = o.up ?? 1;
    const middle = (y0, y1) => { G.fill([[HX - 150, y0], [HX + 150, y0], [HX + 158, y1], [HX - 158, y1]], CD.c).fill([[HX - 40, y0], [HX + 40, y0], [HX + 44, y1], [HX - 44, y1]], W.TM.sh); G.shade([[HX - 150, y0], [HX + 150, y0], [HX + 158, y1], [HX - 158, y1]], [[HX + 92, y0], [HX + 98, (y0 + y1) / 2], [HX + 94, y1]], [[HX + 300, y1], [HX + 300, y0]], CD.d, { L: 22, gap: 14, dir: 1, seed: 275 }); for (const s of [-1, 1]) G.line([[HX + s * 41, y0], [HX + s * 45, y1]], 7, CD.d, { t0: 0, t1: 0 }); };
    if (part === 'in') {
      if (u > 0.05) middle(-1420, -690); else {                 // folded up: his back against the roof, his face down between his own knees
        const bk = spl([[HX + 60, -660, 1], [HX + 236, -740], [HX + 262, -1040], [HX + 206, -1270], [HX + 60, -1346], [HX - 110, -1336], [HX - 214, -1240], [HX - 236, -1040], [HX - 200, -740], [HX - 60, -660, 1]], true);
        G.block(bk, CD.c, { edge: 3 }).shade(bk, spl([[HX + 120, -1360], [HX + 168, -1080], [HX + 150, -660]]), [[HX + 360, -660], [HX + 360, -1360]], CD.d, { L: 28, gap: 15, dir: 1, seed: 279 }).line(spl([[HX - 150, -1240], [HX - 176, -1060], [HX - 158, -860]]), 7, CD.d).cuts(bk, [[HX - 60, -1290, 130, 0.12, 13], [HX - 150, -1180, 90, 1.5, 11]], CD.l);
        for (const s of [-1, 1]) G.block(spl([[HX - 20 + s * 20, -1206, 1], [HX - 20 + s * 86, -1190, 1], [HX - 20 + s * 92, -1110, 1], [HX - 20 + s * 30, -1130, 1]], true), PAPER, { edge: 1 });
        G.save().move(HX - 16, -1034).rot(0.16); W.tallHead(G, { look: o.look || [0, 0], brows: 1.1, close: o.close, m: { w: 17, h: 0, up: -9 } }); G.restore();
      }
      for (const s of [1, -1]) { const x = HX + s * 176, k = spl([[x - 100, -640, 1], [x - 104, -900], [x - 80, -1030], [x, -1070], [x + 80, -1030], [x + 104, -900], [x + 100, -640, 1]], true); G.block(k, TT.c, { edge: 2 }).shade(k, spl([[x + 40, -1080], [x + 54, -900], [x + 36, -640]]), [[x + 200, -640], [x + 200, -1080]], TT.d, { L: 24, gap: 14, dir: 1, seed: 271 + s }).line(spl([[x - 58, -962], [x, -990], [x + 56, -964]]), 8, TT.d).cuts(k, [[x - 60, -840, 110, 1.6, 12]], TT.l); }
      if (u <= 0.05) for (const s of [-1, 1]) { const H = [HX + s * 150, -872]; sleeve(G, [HX + s * 196, -1180], [HX + s * 262, -960], H, 92, CD, { seed: 280 + s, cuff: 0.12, cuffC: CD.d }); G.save().move(H[0], H[1]).rot(s > 0 ? 2.5 : 0.64).scl(0.86, s > 0 ? 0.86 : -0.86); HANDS.rest(G, S); G.restore(); }
      return;
    }
    // the hatch: shut, a lid flat on the roof; then up on its hinge, at the back end, and wobbling. o.lid 0..1; o.ding: the lines it makes as it bangs open, 0..1
    const open = o.lid ?? 1, hx = HX + 218, phi = Math.PI - 2.22 * open, tx = hx + Math.cos(phi) * 452, ty = HY - Math.sin(phi) * 452;
    if (open < 0.02) { G.fill(rr(HX - 240, HY - 26, 480, 66, 20), PW.nd).fill(rr(HX - 236, HY - 34, 472, 62, 20), PAPER).line([[HX - 196, HY + 12], [HX + 196, HY + 12]], 6, '#c9b4dc').fill(rr(HX - 46, HY - 15, 92, 17, 8), PW.nd); return; }
    G.fill(ell(HX, HY, 226, 34), PAPER).fill(ell(HX, HY, 206, 26), INK);
    { const D = 38, plate = (k, a, b, c) => { const p0 = mix2([hx, HY], [tx, ty], a), p1 = mix2([hx, HY], [tx, ty], b); G.fill([[p0[0] + k, p0[1] + D * c], [p1[0] + k, p1[1] + D * c], [p1[0] + k, p1[1] - D * c], [p0[0] + k, p0[1] - D * c]], c === 1 ? (k ? '#b8a3cf' : PAPER) : PW.nd); }; plate(20, 0, 1, 1); plate(0, 0, 1, 1); plate(0, 0.07, 0.94, 0.72); }
    G.fill(ell(hx + 6, HY + 4, 24, 24), PW.nd);
    if (o.ding > 0 && o.ding < 1) { const q = 1 - o.ding, r = 400 + 70 * o.ding; for (const an of [2.92, 2.55, 2.18, 0.34]) G.line([[HX + Math.cos(an) * r, HY - 70 - Math.sin(an) * r], [HX + Math.cos(an) * (r + 40 + 120 * q), HY - 70 - Math.sin(an) * (r + 40 + 120 * q)]], 24 * q + 8, '#ffffff', { t0: 0.2, t1: 0.2 }); }
    if (u <= 0.05) return;
    const near = ell(HX, HY, 206, 26, 0, Math.PI, 0, 24);   // from the left end of the hole to the right, along its near edge
    G.clip([[HX - 420, HY], ...near, [HX + 420, HY], [HX + 420, -2300], [HX - 420, -2300]], () => {
      G.save().move(HX, HY + 10 + lerp(430, 0, u));
      G.block(spl([[-58, -168], [-116, -128], [-146, -40], [-150, 80, 1], [150, 80, 1], [146, -40], [116, -128], [58, -168]], true), CD.c, { edge: 3 }); G.save().move(-HX, 0); middle(-60, 80); G.restore();
      G.fill([[-34, -178], [34, -178], [40, 80], [-40, 80]], W.TM.sh).fill([[-11, -148], [11, -148], [16, 60], [-16, 60]], '#e8352e').fill(spl([[-32, -214, 1], [-34, -166], [0, -122, 1], [34, -166], [32, -214, 1]], true), S.d);
      for (const s of [-1, 1]) G.block(spl([[s * 34, -184, 1], [s * 62, -156, 1], [s * 34, -98, 1], [s * 2, -132, 1]], true), PAPER, { edge: 1 });
      G.save().move(0, -308).rot(o.tilt ?? 0.05); W.tallHead(G, { look: o.look || [-6, 5], brows: 1.1, close: o.close, m: { w: 17, h: 0, up: -9 } }); G.restore(); G.restore();
    });
    G.line(near, 13, PAPER, { t0: 0, t1: 0, n: 30 }).line(near.map(([x, y]) => [x, y + 8]), 4, '#d6c3e6', { t0: 0, t1: 0, n: 30 });
    if (u > 0.72) for (const s of [-1, 1]) { sleeve(G, [HX + s * 120, HY - 106], [HX + s * 214, HY - 92], [HX + s * 168, HY - 18], 84, CD, { seed: 276 + s, cuff: 0.12, cuffC: CD.d }); G.save().move(HX + s * 150, HY + 14).scl(s, 1); G.fill(blob([-48, -50], [6, -58], [52, -42], [52, -10], [-44, -8]), S.c); for (let i = 0; i < 4; i++) finger(G, [[-32 + i * 21, -18], [-30 + i * 21, 6], [-29 + i * 21, 30]], 21, S, { nail: true }); G.restore(); }
  }
  // a policeman's head and shoulders from the side, at the wheel, facing left
  W.officerSide = (G) => { const S = SK.b; G.fill(spl([[-90, 110, 1], [-60, 90], [80, 80], [150, 150], [170, 420, 1], [-120, 420, 1]], true), PW.nv); G.line(ell(-236, 322, 26, 104, 0.16, 0, TAU, 30), 17, INK, { t0: 0, t1: 0 }).fill(tube(spl([[78, 176], [6, 330], [-196, 268]]), [92, 80, 62]).outline(), PW.nd).fill(tube([[-168, 276], [-190, 268]], 66, { cap0: 0, cap1: 0 }).outline(), PAPER).fill(ell(-226, 256, 38, 34, -0.2), S.c).line(spl([[-240, 236], [-226, 248], [-236, 262]]), 5, S.d); G.save().scl(0.94); G.fill(spl([[-30, -112], [30, -112], [70, -60], [62, 40], [40, 130, 1], [-20, 130, 1], [-76, 112], [-88, 70], [-104, 36], [-84, 0], [-84, -70]], true), S.c).fill(spl([[-88, 58, 1], [-40, 50], [40, 20, 1], [60, 70], [20, 140], [-60, 134], [-90, 100]], true), '#7a331c').fill(ell(36, 10, 18, 26), S.d).line(spl([[-80, -6], [-62, -14], [-44, -4]]), 7, INK).fill(ell(-62, -2, 6, 7), INK); G.fill(spl([[-86, -76, 1], [-104, -130], [-60, -190], [60, -190], [104, -140], [84, -70, 1]], true), PW.nv).fill(spl([[-88, -88, 1], [84, -84, 1], [82, -58, 1], [-88, -62, 1]], true), PW.nd).fill(spl([[-84, -70, 1], [-138, -50], [-110, -44], [-60, -56, 1]], true), INK); G.restore(); };

  Object.assign(W, { drawing, wax, pointHand, pinch, folk, busStop, bench, pole, bus, policeCar, tallInCar });
})();
