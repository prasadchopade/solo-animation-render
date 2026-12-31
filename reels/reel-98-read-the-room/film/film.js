// film.js — the shots.
(() => {
  const C = window.C, K = window.KIT, I = window.INK, P = I.PAL, { go, keys, lerp, clamp, caption, title } = I;
  C.fonts = [];
  const breathe = (t, per = 3.1) => 0.5 - 0.5 * Math.cos(t / per * I.TAU);
  // how each caption moves is how it sounds
  const MOD = {
    breathing: (t, per, k = 1) => { const e = breathe(t, per); return (i, N, ch, li, cx) => ({ x: cx * 0.075 * k * e, s: 1 + 0.075 * k * e }); },
    lungs: (e, k = 1) => (i, N, ch, li, cx) => ({ x: cx * 0.085 * k * e, s: 1 + 0.085 * k * e }),
    purr: (t) => (i) => ({ y: 0.03 * Math.sin(t * 60 + i * 1.7), x: 0.012 * Math.sin(t * 73 + i) }),
    rain: (t) => (i) => ({ y: -0.09 * Math.pow(Math.max(0, Math.sin(t * 5.2 + i * 2.4)), 6) }),
  };

  // a path through points in time, with no stops at the corners
  const path = (u, k) => { const n = k.length; if (u <= k[0][0]) return k[0].slice(1); if (u >= k[n - 1][0]) return k[n - 1].slice(1); let i = 0; while (u > k[i + 1][0]) i++; const a = k[i], b = k[i + 1], p = k[Math.max(0, i - 1)], q = k[Math.min(n - 1, i + 2)], h = b[0] - a[0], x = (u - a[0]) / h; return a.slice(1).map((v, j) => { const ma = (b[j + 1] - p[j + 1]) / (b[0] - p[0] || 1) * h, mb = (q[j + 1] - a[j + 1]) / (q[0] - a[0] || 1) * h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * v + (x3 - 2 * x2 + x) * ma + (3 * x2 - 2 * x3) * b[j + 1] + (x3 - x2) * mb; }); };

  const SHOTS = [];
  const shot = (from, to, fn) => SHOTS.push({ a: C.bt(from), b: C.bt(to), fn });

  // 1 · frame 0: the lamp, the night, and the black hall behind her
  const RAIN0 = { p: [-1.04, 1.0, 3.28], yaw: 0.6, h: 0.064 };
  const RUG = { base: '#6d3117', lit: '#b8652b', line: '#3a170c', str: '#c98a4c', strLit: '#ffe0aa' };
  shot('hook', 'close', (g, u, t) => {
    const V = I.look({ x: 0.02 * u, y: 1.25, z: 0.12 * go(u, 0, 3.4), f: 1250, cx: 496, cy: 930 });
    // he comes in: two feet in the light under the door, then the door, a shape in it, and the door again. She turns a page
    const w = Math.min(1, Math.max(0, (u - 0.82) / 1.9)) ** 0.9, mz = lerp(8.95, 5.15, w), him = (h) => { const p = V.P(lerp(0.04, -0.12, w), 0, mz), k = V.f / mz / 100; h.save(); h.translate(p[0], p[1]); h.scale(k, k); OTHERS.man(h, { col: '#020308', walk: Math.sin(w * Math.PI * 4.6) * 0.8 }); h.restore(); };
    FLAT.living(g, V, { t, crack: 1, feet: true, pool: 0.72, up: false, open: 0.86 * (go(u, 0.68, 1.0) - go(u, 1.42, 1.84)), outside: (h) => mz > 8.35 && him(h), inHall: (h) => u > 0.68 && mz <= 8.35 && him(h) });
    // the only white thing in the picture hangs in the black, and swells and sinks from the first frame; at 1.9 s it takes a step
    const near = go(u, 1.1, 2.2), e = breathe(t + 0.72, 2.05);
    caption(g, V, { t: '[ RAIN ]', ...RAIN0, mod: MOD.rain(t), ink: 4, depth: 0.02, side: '#0b1628', col: '#9fbcda', name: 'rain' });
    caption(g, V, { t: '[ BREATHING ]', p: [-0.24, 2.07, lerp(6.0, 5.2, near)], yaw: 0, h: lerp(0.172, 0.158, near), mod: (i, N, ch, li, cx) => ({ x: cx * 0.19 * e, s: 1 + 0.19 * e }), depth: 0.05, side: '#1d2635', name: 'breathing' });
    const s = 1 + 0.018 * u;
    g.save(); g.translate(540, 1100); g.scale(s, s); g.translate(-540, -1100);
    // the sofa
    I.shape(g, [[-60, 1240], [60, 1168], [240, 1140], [480, 1134], [760, 1112], [1000, 1116], [1160, 1180], [1200, 2000, 1], [-80, 2000, 1]], '#0e1827');
    I.brush(g, [[640, 1120], [800, 1111], [980, 1115], [1110, 1158]], 12, P.amber, { a: 0, b: 0.6 });
    I.brush(g, [[110, 1190], [130, 1290], [118, 1420]], 7, P.ink, {}); I.brush(g, [[356, 1150], [364, 1220], [356, 1300]], 7, P.ink, {});
    I.shape(g, [[1010, 1190], [1090, 1196], [1140, 1300], [1140, 2000, 1], [962, 2000, 1], [962, 1340], [975, 1232]], '#182741'); I.brush(g, [[968, 1420], [964, 1330], [976, 1246], [1010, 1200], [1088, 1196]], 8, P.amber, { a: 0, b: 0.4 });
    // her
    g.save(); g.translate(762, 884); g.scale(0.84, 0.84);
    HER.reading(g, { page: go(u, 0.86, 1.4), off: Math.min(1, Math.max(0, (u - 0.34) / 0.48)) * (1 - Math.min(1, Math.max(0, (u - 1.42) / 0.48))), breath: Math.sin(t * 1.7), tilt: -0.07, head: { a: -0.2, tip: 0.74, lid: 0.4, look: [lerp(-0.25, 0.3, go(u, 0.1, 0.85)) - 0.55 * go(u, 1.42, 1.62), 1.0], smile: 0.04, glint: 0.6, bounce: 0.6 * Math.sin(t * 1.7) } });
    g.restore();
    // her legs drawn up under a striped blanket: two knees, and the cat in the hollow of them
    const BL = [[1012, 1452], [940, 1404], [820, 1384], [700, 1392], [620, 1400], [560, 1356], [486, 1322], [410, 1330], [360, 1372], [300, 1376], [226, 1428], [142, 1492], [92, 1552], [112, 1610], [300, 1646], [620, 1656], [900, 1646], [1034, 1600]];
    for (const [x, y, r, c, c2] of [[120, 1496, -0.5, '#b98f58', '#8a5f34'], [92, 1560, -0.3, '#e6c592', '#b98f58']]) { g.save(); g.translate(x, y); g.rotate(r); I.shape(g, [[60, -30], [10, -34], [-34, -30], [-62, -10], [-60, 16], [-34, 28], [10, 30], [60, 26]], c); I.shape(g, [[-34, -30], [-62, -10], [-60, 16], [-34, 28], [-26, 0]], c2); g.restore(); }      // two feet in socks
    g.save(); g.beginPath(); I.trace(g, BL); g.fillStyle = RUG.base; g.fill(); g.clip();
    I.shape(g, [[1060, 1370, 1], [780, 1370, 1], [690, 1396], [610, 1408], [548, 1364], [486, 1326], [430, 1330], [486, 1370], [590, 1444], [730, 1428], [862, 1440], [944, 1506], [968, 1660, 1], [1070, 1660, 1]], RUG.lit);
    for (const d of [0, 46]) {                               // stripes, running over the knees and down
      I.brush(g, [[560 - d, 1330], [512 - d, 1420], [452 - d, 1530], [420 - d, 1680]], 13, d ? RUG.str : RUG.str, { a: 1, b: 1 });
      I.brush(g, [[870 + d, 1370], [900 + d, 1450], [902 + d, 1550], [884 + d, 1690]], 13, RUG.strLit, { a: 1, b: 1 });
      I.brush(g, [[318 - d, 1360], [264 - d, 1450], [214 - d, 1540], [196 - d, 1660]], 12, RUG.str, { a: 1, b: 1 });
    }
    for (const [q, w] of [[[[396, 1330], [366, 1410], [300, 1490], [170, 1560]], 12], [[[470, 1390], [440, 1490], [390, 1570], [330, 1640]], 8], [[[640, 1424], [626, 1510], [584, 1600]], 8], [[[800, 1420], [790, 1520], [760, 1640]], 7]]) I.brush(g, q, w, RUG.line, {});
    g.restore();
    I.shape(g, [[-40, 1640], [120, 1606], [420, 1648], [760, 1658], [1010, 1610], [1140, 1600], [1140, 2000, 1], [-40, 2000, 1]], '#0b1320');
    for (let i = 0; i < 34; i++) { const x = 132 + i * 26, y = 1612 + 44 * Math.sin((x - 90) / 940 * Math.PI) - (x > 940 ? (x - 940) * 0.1 : 0); I.brush(g, [[x, y - 4], [x - 2, y + 12], [x - 3 + 3 * Math.sin(i * 2.1), y + 26]], 5, x > 700 ? RUG.lit : RUG.base, { a: 1, b: 0.3 }); }
    g.save(); g.translate(556, 1400); g.scale(1.1, 1.1); OTHERS.catCurl(g, { breath: Math.sin(t * 2.4), tail: Math.sin(t * 1.3) }); g.restore();
    g.restore();
    caption(g, V, { t: '[ CAT, PURRING ]', p: [0.09, 0.572, 1.5], yaw: -0.14, h: 0.034, mod: MOD.purr(t), ink: 6, depth: 0.011, col: '#e8c690', name: 'purring' });
    title(g, "SHE CAN'T", 78, 424, 204, P.hot); title(g, 'HEAR HIM.', 78, 594, 204, P.hot);
  });

  // letters that arrive one by one, the way the glasses write
  const typed = (u, at, s, cps = 34) => Math.max(0, Math.floor((u - at) * cps));
  const len = (a) => (Array.isArray(a) ? a : [a]).reduce((n, l) => n + l.length, 0);

  // 2 · close on her: she reads the room, and we learn the rule
  shot('close', 'steam', (g, u, t) => {
    const push = go(u, 0, 2.2), V = I.look({ x: 0.16, y: 1.42, z: 1.05 + 0.1 * push, f: 1250, cx: 540, cy: 760 });
    // him: out of the hall, a look at the back of her head, and across the doorway, while she's reading the other wall
    const [mx, mz] = path(u, [[0, -0.12, 5.0], [0.4, -0.2, 4.1], [0.68, -0.24, 3.72], [0.95, -0.34, 3.55], [1.35, -0.6, 3.45], [1.8, -0.98, 3.38]]), side = u > 0.84, st = Math.sin((u - 0.84) * 6.2 + 0.5);
    const X = window.COVER;                                // tools/cover.mjs only: the same shot, held where you see him best
    const him = (h) => { const hx = X ? X.x : mx, hz = X ? X.z : mz, sd = X ? X.side : side, sp = X ? X.st : st, p = V.P(hx, 0, hz), k = V.f / (hz - V.c.z) / 100; h.save(); h.translate(p[0], p[1]); h.scale(k, k); if (sd) OTHERS.manSide(h, { col: '#030509', body: '#05080f', rim: '#e08a2e', rw: 1.5, down: 0.7 * sp, legs: sp }); else OTHERS.man(h, { col: '#030509', rim: '#e08a2e', rw: 1.5, side: 1, walk: 0.8 * Math.sin(u * 9) * (1 - go(u, 0.55, 0.7)) }); h.restore(); };
    FLAT.living(g, V, { t, crack: 0, lamp: false, up: false, pool: 1.25 }); FLAT.hallWarm(g, V, (h) => mz > 3.7 && him(h)); if (mz <= 3.7) him(g);
    { const e = breathe(t + 0.72, 2.05); caption(g, V, { t: '[ BREATHING ]', p: [X ? -0.34 : Math.max(-0.42, mx - 0.1), 2.135, 3.62], yaw: 0, h: 0.1, mod: (i, N, ch, li, cx) => ({ x: cx * 0.13 * e, s: 1 + 0.13 * e }), ink: 8, depth: 0.03, side: '#1d2635', name: 'breathing' }); }
    // her: up from the book, to the wall he sings through; she reads it, and smiles
    const tn = 0.05, tb = 0.98, look = [keys(u, [[0, 0.1], [0.24, 0.85], [1.5, 0.7]]), keys(u, [[0, 0.7], [0.24, 0.1]])], a = keys(u, [[0, -0.1], [0.5, 0.14]]), sm = go(u, 0.92, 1.24);
    g.save(); g.translate(560, 1010); const k = 1.86 * (1 + 0.03 * push); g.scale(k, k);
    const hd = { a, lag: 6 * Math.sin(Math.PI * go(u, 0, 0.55)), tip: 0.06 };
    HER.bust(g, { a, breath: Math.sin(t * 1.7), head: hd });
    HER.head(g, { ...hd, back: false, look, lid: keys(u, [[0, 0.6], [0.22, 1], [1.0, 0.98], [1.3, 0.86]]), brow: 5 * go(u, 0, 0.3) - 2 * sm, smile: 0.04 + 0.86 * sm, smirk: 0.35 * sm, blush: 0.7 * sm, glint: 0.42 });
    g.restore();
    const F = I.look({ x: 0, y: 0, z: 0, f: 1000 }), late = u >= tb, ng = late ? ['[ NEIGHBOR,', 'SINGING.', 'BADLY. ]'] : ['[ NEIGHBOR,', 'SINGING. ]'];
    if (u > tn && !X) caption(g, F, { t: ng, p: [0.206, late ? -0.41 : -0.372, 1], yaw: 0.26, h: 0.058, n: late ? 19 + typed(u, tb, ng, 26) : typed(u, tn, ng, 44), ink: 10, depth: 0.024, lead: 1.5, roll: 0.05 * Math.sin(t * 3.1), mod: (i) => ({ y: 0.16 * Math.sin(t * 5.2 + i * 0.62), r: 0.09 * Math.sin(t * 5.2 + i * 0.62 + 1) }), name: 'singing badly' });
  });

  // 3 · from outside the kitchen window: tea, steam, and for a second nobody's writing
  shot('steam', 'glass', (g, u0, t) => {
    const u = u0 < 3.95 ? u0 * 1.0886 : u0 + 0.35;         // the same beats, a tenth quicker up to the last one
    const lift = keys(u, [[0.15, 290], [0.85, 112], [1.35, 112], [2.05, 262], [5, 272]]), fog = go(u, 0.86, 1.36), clear = go(u, 2.3, 2.92), F = fog * (1 - clear), jolt = u > 1.62 && u < 2.0 ? 5 * Math.exp(-(u - 1.62) * 12) * Math.cos((u - 1.62) * 60) : 0;
    g.save(); g.translate(0, jolt);
    g.fillStyle = '#080a11'; g.fillRect(-20, -20, 1120, 1960);
    // across the room: the balcony door, blue; the hall's mouth, black
    const D = [96, 598, 226, 500];
    g.fillStyle = '#04060c'; g.fillRect(D[0] - 14, D[1] - 14, D[2] + 28, D[3] + 14); g.fillStyle = P.blue; g.fillRect(...D); g.fillStyle = '#1b3658'; g.fillRect(D[0], D[1] + 320, D[2], D[3] - 320);
    g.save(); g.beginPath(); g.rect(...D); g.clip(); const r = C.mulberry32(9); for (let i = 0; i < 12; i++) { const x = D[0] + r() * D[2], y = D[1] - 60 + ((r() * 560 + t * (600 + 300 * r())) % 580), l = 18 + 20 * r(); I.brush(g, [[x, y], [x - 2, y + l]], 2.4, P.blue2, { a: 0, b: 0.4, m: 2 }); } g.restore();
    const cw = 6 * Math.sin(t * 1.9); I.shape(g, [[D[0] - 4, D[1], 1], [D[0] + 52, D[1], 1], [D[0] + 46 + cw, D[1] + 250], [D[0] + 60 + cw * 2, D[1] + 484, 1], [D[0] + 6 + cw * 2, D[1] + 488, 1], [D[0] - 8 + cw, D[1] + 250]], P.blue2); I.brush(g, [[D[0] + 24, D[1]], [D[0] + 20 + cw, D[1] + 250], [D[0] + 34 + cw * 2, D[1] + 480]], 6, '#3a679a', { a: 1, b: 1 });
    // something crosses it, while nobody's writing; later it stands there
    const cross = go(u, 1.42, 2.12), mx = lerp(470, 184, cross);
    // the lamp over the counter
    I.flat(g, [[-20, 1130], [1100, 1130], [1100, 1400], [-20, 1400]], '#150f10'); I.flat(g, [[D[0] - 6, 1130], [D[0] + D[2] + 10, 1130], [D[0] + D[2] + 96, 1300], [D[0] + 10, 1300]], '#142740');
    if (u > 1.42) { g.save(); g.translate(mx, 1190); g.scale(3.05, 3.05); OTHERS.man(g, { walk: Math.sin(cross * Math.PI * 2) * 0.9, col: '#020409' }); g.restore(); }
    g.save(); g.translate(96, 0); I.flat(g, [[470, 262], [610, 262], [900, 1420], [90, 1420]], '#2c1510');
    g.fillStyle = '#c97a2c'; g.fillRect(536, -20, 8, 190); I.shape(g, [[452, 268, 1], [476, 192], [514, 158], [566, 158], [604, 192], [628, 268, 1]], P.red2); I.brush(g, [[598, 190], [614, 226], [622, 262]], 9, P.red, { a: 0 }); I.oval(g, 540, 268, 88, 15, '#fff0cc'); g.restore();
    const V = I.look({ x: 0, y: 0, z: 0, f: 1000 }), back = (o) => caption(g, V, { ink: 7, depth: 0.014, ...o });
    // the captions behind her: they fog when her glasses fog, and come back one by one
    const on = (at) => clamp(1 - fog + (u > at ? 1 : 0)), fg = (at) => Math.max(0, Math.min(1, u < 2.2 ? fog : 1 - go(u, at, at + 0.3)));
    back({ t: ['[ NEIGHBOR,', 'STILL SINGING ]'], p: [0.262, 0.44, 1], yaw: 0.3, h: 0.036, fog: fg(2.42), mod: (i) => ({ y: 0.15 * Math.sin(t * 5 + i * 0.6), r: 0.08 * Math.sin(t * 5 + i * 0.6 + 1) }), name: 'still singing' });
    if (u > 2.98) back({ t: ['[ FLOOR,', 'CREAKING ]'], p: [-0.31, 0.445 - 0.02 * go(u, 4.2, 4.5), 1], yaw: -0.3, h: 0.047, n: typed(u, 2.98, '', 60), a: 1 - go(u, 4.24, 4.4), mod: (i) => ({ r: 0.06 * Math.sin(i * 2.2) * Math.max(0, 1 - (u - 3) * 1.6), y: 0.1 * Math.sin(i * 1.7) * Math.max(0, 1 - (u - 3) * 1.6) }), name: 'creaking' });
    if (u > 4.3) back({ t: ['[ BREATHING,', '4 STEPS AWAY ]'], p: [-0.292, 0.452, 1], yaw: -0.24, h: 0.044, n: typed(u, 4.3, '', 60), mod: MOD.breathing(t), name: '4 steps' });
    // her
    const look = [keys(u, [[2.9, 0], [3.1, -0.3], [3.36, -0.3], [3.6, 0.95], [4.3, 0.95], [4.55, -0.35]]), keys(u, [[0.2, 0.9], [0.9, 0.5], [2.9, 0], [3.4, 0], [3.6, 0.5], [4.3, 0.5], [4.55, -0.1]])], a = keys(u, [[3.36, 0], [3.8, 0.3], [4.3, 0.3], [4.62, -0.02]]);
    g.save(); g.translate(500, 842); g.scale(1.5, 1.5);
    HER.withMug(g, { my: lift, breath: u > 1.62 ? 0 : Math.sin(t * 1.7), head: { a, look, light: 1, tip: keys(u, [[0.15, 0.55], [0.85, 0.12], [1.6, 0.1], [1.7, -0.08]]), lid: keys(u, [[0.2, 0.62], [0.9, 0.5], [2.4, 1], [3.6, 1], [4.3, 1], [4.6, 1.2]]), smile: 0.4 * (1 - go(u, 1.62, 1.8)), brow: 7 * go(u, 4.36, 4.6), fog, clear, glint: 0.4, lag: 6 * Math.sin(Math.PI * go(u, 3.36, 3.9)) } });
    g.restore();
    // steam
    for (let i = 0; i < 5; i++) { const w = (t * 0.55 + i * 0.2) % 1, y0 = 842 + (lift - 70) * 1.5, x0 = 506 + (i - 2) * 20, h = 60 + 230 * w, sx = 16 * Math.sin(w * 5 + i * 2); I.brush(g, [[x0, y0 - h * 0.5], [x0 + sx, y0 - h * 0.8], [x0 - sx * 0.6, y0 - h * 1.1], [x0 + sx, y0 - h * 1.4]], 13 * Math.sin(Math.PI * w) + 1, I.rgba('#f5e2c2', 0.34 * Math.sin(Math.PI * w) * (1 - go(u, 2.7, 3.3))), { a: 0, b: 0 }); }
    // the counter, the kettle, the cat
    g.fillStyle = '#7a3b18'; g.fillRect(-20, 1392, 1120, 20); g.fillStyle = P.amber; g.fillRect(150, 1392, 780, 12); g.fillStyle = '#25100a'; g.fillRect(-20, 1410, 1120, 540);
    I.brush(g, [[94, 1240], [110, 1160], [190, 1160], [208, 1240]], 14, '#0c0f18', { a: 1, b: 1 }); I.shape(g, [[222, 1310], [262, 1262], [284, 1250, 1], [280, 1276, 1], [240, 1346]], '#5a6a86'); I.shape(g, [[70, 1394, 1], [62, 1300], [92, 1232], [150, 1216], [208, 1232], [238, 1300], [230, 1394, 1]], '#3a4763'); I.shape(g, [[70, 1394, 1], [62, 1300], [92, 1232], [134, 1218], [112, 1290], [122, 1394, 1]], '#222c42'); I.shape(g, [[112, 1222], [150, 1204], [188, 1222], [150, 1230]], '#5a6a86'); I.oval(g, 150, 1202, 9, 8, '#0c0f18'); I.brush(g, [[206, 1236], [234, 1300], [228, 1384]], 8, P.amber, { a: 0, b: 0 }); I.brush(g, [[128, 1160], [170, 1156], [196, 1180]], 5, P.amber, { a: 0, b: 0 });
    const al = go(u, 3.1, 3.4);
    g.save(); g.translate(842, 1398); g.scale(3.3, 3.3); OTHERS.catSit(g, { side: -1, turn: lerp(0.15, -1, al), alert: al, lid: lerp(0.34 + 0.05 * Math.sin(t * 2), 1.05, al), breath: al > 0.5 ? 0 : Math.sin(t * 2.6), tail: 0.5 + 0.5 * Math.sin(t * 1.4) }); g.restore();
    const np = 3.82, cat = u < np ? ['[ CAT,', 'PURRING ]'] : ['[ CAT, NOT', 'PURRING ]'];
    caption(g, V, { t: cat, p: [0.285, -0.508, 1], yaw: 0.16, h: u < np ? 0.034 : 0.042, fog: fg(2.66), ink: 8, depth: 0.012, mod: u < np ? MOD.purr(t) : (i) => ({ s: 1 + 0.16 * Math.exp(-(u - np) * 9) }), name: u < np ? 'purring' : 'not purring' });
    // the glass between us, and its frame
    const q = C.mulberry32(31); for (let i = 0; i < 18; i++) { const x = 60 + q() * 960, sp = 30 + 70 * q(), y = 170 + ((q() * 1220 + t * sp) % 1220), l = 50 + 120 * q(); if (Math.abs(x - 500) < 190 && y > 640 && y < 1200) continue; I.brush(g, [[x, y - l], [x + 2, y - l * 0.5], [x, y]], 4, I.rgba(P.blue3, 0.3), { a: 0, b: 0.9, peak: 0.85, m: 4 }); }
    g.fillStyle = '#0b1322'; g.fillRect(-20, -20, 1120, 110); g.fillRect(-20, -20, 58, 1960); g.fillRect(1042, -20, 58, 1960); g.fillRect(-20, 1560, 1120, 400); g.fillStyle = '#1f3350'; g.fillRect(-20, 1560, 1120, 10); g.fillRect(38, 90, 4, 1470);
    g.restore();
  });

  // 4 · what she sees when she looks up: the black window, herself, and behind her a shape in front of the balcony door
  shot('glass', 'cup', (g, u, t) => {
    g.fillStyle = '#0a1424'; g.fillRect(0, 0, 1080, 1920);
    // the room behind her, in the glass: the floor, the balcony door in its frame with the curtain, and him on this side of it
    I.flat(g, [[0, 1262], [1080, 1262], [1080, 1500], [0, 1500]], '#1a1512'); for (const [x0, x1] of [[60, -120], [170, 90], [280, 300], [390, 520]]) I.brush(g, [[x0, 1262], [(x0 + x1) / 2, 1380], [x1, 1500]], 4, '#0a0c12', { a: 1, b: 1 });
    g.fillStyle = '#12233f'; g.fillRect(0, 170, 400, 1092);
    const dx = 66, dy = 600, dw = 318, dh = 662;
    g.fillStyle = '#05080f'; g.fillRect(dx - 12, dy - 14, dw + 24, dh + 14);
    g.fillStyle = '#35639a'; g.fillRect(dx, dy, dw, dh); g.fillStyle = '#254a78'; g.fillRect(dx, dy + 430, dw, dh - 430);
    g.save(); g.beginPath(); g.rect(dx, dy, dw, dh); g.clip(); const r = C.mulberry32(5); for (let i = 0; i < 12; i++) { const x = dx + r() * dw, y = dy - 60 + ((r() * 700 + t * (700 + 300 * r())) % 720), l = 22 + 26 * r(); I.brush(g, [[x, y], [x - 3, y + l]], 2.6, P.blue2, { a: 0, b: 0.4, m: 2 }); } g.restore();
    const cw = 8 * Math.sin(t * 1.9); I.shape(g, [[dx + dw - 70, dy, 1], [dx + dw + 8, dy, 1], [dx + dw + 16 + cw, dy + 300], [dx + dw + 24 + cw * 2, dy + dh - 20, 1], [dx + dw - 40 + cw * 2, dy + dh - 14, 1], [dx + dw - 58 + cw, dy + 300]], P.blue2); I.brush(g, [[dx + dw - 30, dy], [dx + dw - 20 + cw, dy + 300], [dx + dw - 4 + cw * 2, dy + dh - 20]], 7, '#3a679a', { a: 1, b: 1 });
    const st = keys(u, [[0, 0], [0.55, 1], [1.1, 1], [1.6, 1.3]]);
    g.save(); g.translate(222 + 6 * st, 1500 + 60 * st); g.scale(4.55 + 0.5 * st, 4.55 + 0.5 * st); OTHERS.man(g, { walk: Math.sin(st * Math.PI) * 0.8, col: '#03050a', rim: '#d98a34', side: 1, rw: 0.95, tilt: 0.07 }); g.restore();
    // the lamp over the counter, and her in its light
    g.save(); g.translate(-236, 0); I.flat(g, [[704, 300], [808, 300], [1010, 1500], [660, 1500]], '#2c1510');
    g.fillStyle = '#6b3517'; g.fillRect(752, 0, 7, 214); I.shape(g, [[690, 304, 1], [708, 240], [738, 212], [774, 212], [804, 240], [822, 304, 1]], '#6b3517'); I.oval(g, 756, 304, 66, 12, P.hot); g.restore();
    g.save(); g.beginPath(); g.rect(426, 0, 700, 1920); g.clip(); g.translate(672, 900); g.scale(1.16, 1.16);
    const lk = [lerp(-0.1, -0.95, go(u, 0.12, 0.4)), 0.05];
    const ha = 0.02 - 0.06 * go(u, 0.15, 0.5); HER.bust(g, { a: ha, light: -1, head: { a: ha, light: -1 } }); HER.head(g, { a: ha, light: -1, back: false, look: lk, lid: lerp(0.95, 1.14, go(u, 0.12, 0.4)), brow: 5 * go(u, 0.2, 0.5), glint: 0.5 });
    g.translate(-6, 214 + 5 * Math.sin(t * 1.7)); g.scale(-1, 1); for (const sd of [-1, 1]) { const w0 = sd > 0 ? HER.WR.r : HER.WR.l; HER.arm(g, [sd * 210, -60], [sd * 226, 170], [w0[0], w0[1]], { w: [92, 84, 60, 48], cuff: 0.3, lit: sd < 0 }); } HER.thumbs(g, {}); HER.mug(g, {}); HER.mugHands(g, {});
    g.restore();
    // it's a reflection: the night shows through it, darker and bluer than the room, and the rain runs down in front of it
    g.fillStyle = 'rgba(9,24,50,0.36)'; g.fillRect(0, 0, 1080, 1920);
    const q = C.mulberry32(77); for (let i = 0; i < 22; i++) { const x = 40 + q() * 1000, sp = 40 + 90 * q(), y = 160 + ((q() * 1300 + t * sp) % 1300), l = 50 + 130 * q(); if (Math.abs(x - 600) < 130 && y > 720) continue; I.brush(g, [[x, y - l], [x + 2, y - l * 0.5], [x, y]], 4.5, I.rgba(P.blue2, 0.4), { a: 0, b: 0.9, peak: 0.85, m: 4 }); }
    const V = I.look({ x: 0, y: 0, z: 0, f: 1000 });
    caption(g, V, { t: ['[ BREATHING,', '3 STEPS AWAY ]'], p: [-0.322, 0.47, 1], yaw: -0.2, h: 0.0375, mod: MOD.breathing(t), ink: 8, depth: 0.014, name: 'breathing 3 steps' });
    // the window's frame, the sill
    g.fillStyle = '#0c0e15'; g.fillRect(0, 0, 1080, 170); g.fillRect(0, 0, 46, 1920); g.fillRect(1034, 0, 46, 1920); g.fillRect(400, 0, 26, 1500);
    g.fillStyle = P.amber; g.fillRect(426, 170, 5, 1320); g.fillStyle = '#7a4a22'; g.fillRect(46, 170, 5, 1320);
    I.flat(g, [[0, 1490], [1080, 1490], [1080, 1920], [0, 1920]], '#2a120b'); I.flat(g, [[0, 1490], [1080, 1490], [1080, 1512], [0, 1512]], P.amber);
    // her, from behind, at the edge of the picture
    g.save(); g.translate(1046, 1230); g.scale(2.05, 2.05); HER.back(g, { light: -1 }); g.restore();
  });

  // 5 · the cup: the glasses listen to her, and there's nothing to write
  shot('cup', 'switch', (g, u, t) => {
    const down = 0.86 * go(u, 0, 0.72) + 0.14 * go(u, 1.06, 1.36), pin = go(u, 0.3, 0.62), away = go(u, 1.0, 1.34), open = go(u, 1.46, 1.88), my = lerp(1010, 1196, down), tr = 1.2 * Math.sin(t * 34) * (1 - go(u, 0.55, 0.75));
    g.fillStyle = '#080a11'; g.fillRect(0, 0, 1080, 1920);
    // behind her, out of focus: the blue door, and him, nearer
    g.save(); g.filter = 'blur(7px)'; g.fillStyle = P.blue; g.fillRect(40, 330, 330, 700); g.fillStyle = '#1b3658'; g.fillRect(40, 800, 330, 230);
    const s2 = keys(u, [[0.1, 0], [0.75, 1]]); g.save(); g.translate(230 + 20 * s2, 1560 + 60 * s2); g.scale(6.1 + 0.7 * s2, 6.1 + 0.7 * s2); OTHERS.man(g, { walk: 0.6 * Math.sin(s2 * Math.PI), col: '#020409' }); g.restore(); g.restore();
    const V = I.look({ x: 0, y: 0, z: 0, f: 1000 });
    // her jumper, close, lit from the lamp above
    g.save(); g.translate(660, 20); g.scale(2.7, 2.7); HER.bust(g, { low: 520, head: { a: -0.06 } }); HER.head(g, { back: false, a: -0.06, look: [-0.9, 0.1], lid: 1.05, glint: 0 }); g.restore();
    g.fillStyle = 'rgba(7,8,13,0.46)'; g.fillRect(0, 0, 1080, 1290);
    // the counter, the pool of light, the mug's shadow closing up as it comes down
    I.flat(g, [[0, 1290], [1080, 1290], [1080, 1920], [0, 1920]], '#3a180d'); I.shape(g, [[-60, 1350], [540, 1296, 1], [1140, 1350], [1240, 1500], [540, 1660], [-160, 1500]], '#8f4218'); I.shape(g, [[140, 1362], [540, 1316], [940, 1362], [1010, 1440], [540, 1540], [70, 1440]], P.amber);
    for (const [x0, x1, y] of [[60, 460, 1388], [560, 1030, 1420], [150, 700, 1480], [620, 1080, 1574], [20, 420, 1600]]) I.brush(g, [[x0, y], [(x0 + x1) / 2, y + 5], [x1, y - 2]], 5, 'rgba(61,26,14,0.5)', {});
    const gap = 1196 - my; I.oval(g, 560 + gap * 0.25, 1384 + gap * 0.1, 150 + gap * 0.3, 26 + gap * 0.06, 'rgba(38,14,8,0.85)');
    g.save(); g.translate(560 + tr, my); g.scale(3.25, 3.25);
    for (const s of [-1, 1]) { const w0 = s > 0 ? HER.WR.r : HER.WR.l; HER.arm(g, [s * 380, -120], [s * 292 + s * 30 * open, 150], [w0[0] + s * 40 * open, w0[1]], { w: [100, 92, 62, 48], cuff: 0.3 }); }
    HER.thumbs(g, { k: open }); HER.mug(g, {}); HER.mugHands(g, { k: open, pin, away }); g.restore();
    // the glasses are waiting for a sound of hers. They hear it coming, start to write CLINK, she stops, and they take it back
    const T0 = 0.06, W2 = [['', -1], ['C', 0.64], ['CL', 0.71], ['CLI', 0.78], ['CLIN', 0.85], ['CLI', 1.16], ['CL', 1.21], ['C', 1.26], ['', 1.31]], w = W2.filter(([, at]) => u >= at).pop()[0], br = go(u, T0, T0 + 0.14), cur = Math.floor(u * 4.4) % 2 === 0 || (u > 0.6 && u < 1.4);
    if (br > 0.01) caption(g, V, { t: '[ ME, ' + w + (cur ? '|' : ' ') + ' ]', p: [0.02, -0.52, 1], yaw: 0, h: 0.074, a: Math.min(1, br * 3), mod: (i, n) => ({ x: (i < 1 ? 1 : i > n - 2 ? -1 : 0) * 0.5 * (1 - br) }), ink: 9, depth: 0.02, name: w ? 'me, clink, taken back' : 'me, waiting' });
  });

  // 6 · the switch: her finger on it, and his shadow coming up the wall
  shot('switch', 'side', (g, u, t) => {
    g.fillStyle = P.amber; g.fillRect(0, 0, 1080, 1920);
    I.flat(g, [[0, 0], [1080, 0], [1080, 330], [0, 720]], P.burnt);
    const X = 500, Y = 800;
    g.fillStyle = 'rgba(61,26,14,0.55)'; g.fillRect(X - 92, Y - 158, 210, 350);
    I.flat(g, [[X - 105, Y - 175], [X + 105, Y - 175], [X + 105, Y + 175], [X - 105, Y + 175]], P.cream); I.flat(g, [[X - 105, Y - 175], [X - 93, Y - 163], [X - 93, Y + 163], [X - 105, Y + 175]], '#fff6e2'); I.flat(g, [[X + 105, Y - 175], [X + 93, Y - 163], [X + 93, Y + 163], [X + 105, Y + 175]], '#e0b877');
    for (const d of [-122, 122]) { I.oval(g, X, Y + d, 11, 11, '#d6a862'); I.brush(g, [[X - 8, Y + d + 3], [X + 8, Y + d - 3]], 4, '#8f6a34', { a: 1, b: 1, m: 2 }); }
    g.fillStyle = '#c99a55'; g.fillRect(X - 25, Y - 50, 50, 100); I.flat(g, [[X - 17, Y - 6], [X + 17, Y - 6], [X + 23, Y - 74], [X - 23, Y - 74]], '#fff6e2'); I.flat(g, [[X - 23, Y - 74], [X + 23, Y - 74], [X + 21, Y - 86], [X - 21, Y - 86]], P.hot);
    // his shadow: one flat piece, far too big, with an arm coming up in it
    const r = go(u, 0.02, 0.58); I.onSheet(g, (h) => { h.translate(lerp(60, 250, r), lerp(2960, 2560, r)); h.scale(11.6, 11.6); OTHERS.man(h, { col: '#6b3018', lean: 2 * r, tilt: 0.08 }); }, { op: 'multiply' });
    HER.pointHand(g, X + 6, Y - 72 + 5 * Math.sin(Math.min(1, u * 3) * Math.PI), 1.42, {});
  });
  // 6b · side on, both of them whole: a grown woman with her back to him, her finger on the switch, and his hand coming into the light
  const SIDE = { FL: 1566, S: 3.92, man: (st) => [lerp(1000, 800, st), 1566] };
  shot('side', 'dark', (g, u, t) => {
    g.fillStyle = '#080a11'; g.fillRect(0, 0, 1080, 1920);
    const { FL, S } = SIDE, st = go(u, 0.02, 0.85), pull = go(u, 0.86, 1.08), SY = FL - 117 * S;
    // the window behind him, the far floor
    g.fillStyle = '#04060c'; g.fillRect(728, 836, 226, 560); g.fillStyle = P.blue; g.fillRect(740, 848, 202, 540); g.fillStyle = '#1b3658'; g.fillRect(740, 1160, 202, 228); I.brush(g, [[922, 848], [914, 1110], [930, 1380]], 30, P.blue2, { a: 1, b: 1 });
    I.flat(g, [[0, 1390], [1080, 1390], [1080, 1920], [0, 1920]], '#0c0d14');
    // the light of the lamp over the counter: her face is in it, and her back isn't
    g.save(); g.beginPath(); [[176, 430], [304, 430], [768, FL + 28], [-400, FL + 28]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = '#5a2712'; g.fill(); g.restore();
    I.shape(g, [[-60, FL + 12], [330, FL - 22], [770, FL + 26], [720, FL + 62], [330, FL + 80], [-60, FL + 66]], P.amber); for (const [x0, x1, y] of [[80, 330, FL + 18], [300, 610, FL + 36], [120, 460, FL + 52]]) I.brush(g, [[x0, y], [(x0 + x1) / 2, y + 3], [x1, y]], 4, 'rgba(61,26,14,0.45)', {});
    // the counter she was standing at, with her cup on it, and the cat, who can see him
    const CY = 1204; I.flat(g, [[64, CY + 16], [566, CY + 16], [566, 1500], [64, 1500]], '#33150c'); I.flat(g, [[64, CY - 6], [578, CY - 6], [578, CY + 18], [64, CY + 18]], P.amber); I.flat(g, [[64, CY + 14], [578, CY + 14], [578, CY + 22], [64, CY + 22]], '#8f4218'); for (const x of [232, 400]) g.fillRect(x, CY + 22, 3, 278);
    g.fillStyle = '#1c0b06'; for (const x of [232, 400]) g.fillRect(x, CY + 24, 4, 276);
    g.save(); g.translate(150, CY - 25); g.scale(0.34, 0.34); HER.mug(g, { light: 1 }); g.restore();
    g.save(); g.translate(486, CY - 4); g.scale(1.42, 1.42); OTHERS.catSit(g, { turn: 1, alert: 1, lid: 1.05, side: -1, tail: 0.5 + 0.5 * Math.sin(t * 3) }); g.restore();
    g.fillStyle = '#c97a2c'; g.fillRect(236, 0, 8, 330); I.shape(g, [[152, 432, 1], [176, 358], [214, 324], [266, 324], [304, 358], [328, 432, 1]], P.red2); I.brush(g, [[186, 356], [168, 392], [160, 426]], 8, P.red, { a: 0 }); I.oval(g, 240, 432, 88, 14, '#fff0cc');
    // the wall with the switch on it, edge on
    I.flat(g, [[0, 0], [64, 0], [64, FL + 90], [0, FL + 90]], '#a85a22'); g.fillStyle = P.amber; g.fillRect(58, 470, 6, FL - 380); g.fillStyle = P.cream; g.fillRect(62, SY - 60, 13, 120); I.brush(g, [[74, SY], [96, SY + lerp(-19, 19, pull)]], 12, '#fff6e2', { a: 1, b: 1, m: 2 });
    // him: the hand comes into the light first
    g.save(); g.translate(...SIDE.man(st)); g.scale(S, S); OTHERS.manSide(g, { col: '#020409', rim: '#d98a34', rw: 0.62, front: true, grope: 0.24 + 0.05 * u, legs: Math.cos(st * Math.PI) * 0.85 }); g.restore();
    // her
    const X = 288; I.oval(g, X + 22, FL + 3, 84, 9, 'rgba(61,26,14,0.75)');
    g.save(); g.translate(X, FL); g.scale(S, S); HER.stand(g, { lean: 0.045, tip: [(99 - X) / S, (SY - 11 + 26 * pull - FL) / S], look: keys(u, [[0.05, 0], [0.3, 1]]), brow: 3, up: 0.5 }); g.restore();
    caption(g, FLATCAM, ONE_STEP(u, t));
  });
  // the last caption of the light is the first of the dark: the same words, in the same place
  const FLATCAM = I.look({ x: 0, y: 0, z: 0, f: 1000 });
  const ONE_STEP = (u, t) => ({ t: ['[ BREATHING,', '1 STEP AWAY ]'], p: [0.176, 0.234, 1], yaw: 0.14, h: 0.054, n: typed(u, 0.12, '', 70), mod: t >= C.bt('dark') ? MOD.lungs(lungs(t - C.bt('dark'))) : MOD.breathing(t), ink: 9, depth: 0.02, name: '1 step' });

  // 7 · the dark. One room, and a plan of it in metres: where she is, where she looks, where he is. Every caption keeps its place, and she moves.
  const side = '#1f2b3f', DIM = '#aebccd';
  // seconds from the switch. ON: the glasses come down; KNEE; HUSH: he holds his breath; PASS: he lets it go, at her right; STOP: he has gone by her, and
  // holds it again; GOES: he lets it go, and walks; then the cat, the crash, the singer, and she runs; LOCK: her hand's on it
  const ON = 1.2, KNEE = 2.28, HUSH = 3.7, PASS = 4.34, STOP = 6.82, GOES = 7.62, CAT = 8.45, CRASH = 9.13, STOPS = 9.93, RUN = 10.42, LOCK = 12.42;
  // his breathing, the one thing that gives him away: from, to, in or out, how loud. The captions swell and sink with it, and sounds98.py makes its sound from the same list
  const LUNG = [[0.28, 0.6, 'in', 0.9], [0.76, 1.6, 'out', 0.95], [1.7, 2.24, 'in', 0.8], [3.42, 3.68, 'in', 0.8], [4.34, 4.94, 'out', 1], [5.0, 5.4, 'in', 0.75], [5.48, 6.38, 'out', 1], [6.45, 6.82, 'in', 1], [7.62, 8.12, 'out', 0.95], [8.16, 8.42, 'in', 0.7]];
  const lungs = (u) => { let f = 0.4; for (const [a, b, k] of LUNG) { if (u < a) return f; const z = k === 'in' ? 1 : 0; if (u < b) return lerp(f, z, go(u, a, b)); f = z; } return f; };
  // over his legs, and down the hall: her feet, her eyes
  const HERS = (u) => {
    const r0 = u - RUN, hop = Math.sin(Math.PI * Math.min(1, Math.max(0, (r0 - 0.62) / 0.42))), dip = Math.exp(-(((r0 - 1.1) / 0.08) ** 2));
    const [x, z] = path(u, [[0, 0.62, -0.95], [1.62, 0.62, -0.95], [2.35, 0.24, -0.98], [3.6, 0.2, -0.98], [7.45, 0.2, -0.98], [8.5, 0.24, -0.42], [9.6, 0.3, -0.05], [RUN, 0.2, 0.2], [RUN + 0.32, -0.55, 0.8], [RUN + 0.6, -0.9, 1.45], [RUN + 0.84, -0.86, 2.2], [RUN + 1.06, -0.62, 2.95], [RUN + 1.34, -0.24, 4.0], [RUN + 1.68, -0.02, 5.6], [RUN + 1.95, 0.05, 6.9], [RUN + 2.1, 0.06, 7.2]]), r = go(u, RUN, RUN + 0.2) * (1 - go(u, LOCK - 0.25, LOCK)) * (1 - go(r0, 0.5, 0.62) + go(r0, 1.08, 1.2));
    return { x, y: 1.55 + 0.24 * hop - 0.09 * dip - 0.05 * r * Math.abs(Math.cos(r0 * Math.PI * 3.4)), z, roll: 0.012 * r * Math.sin(r0 * Math.PI * 3.4) - 0.035 * hop, yaw: keys(u, [[1.2, 0.02], [1.66, 0.04], [2.36, 0.55], [3.65, 0.55], [4.35, 0.04], [6.35, 0.0], [7.18, 0.0], [7.56, -0.62], [7.84, -0.55], [8.3, -0.38], [8.74, -0.21], [9.64, -0.21], [10.12, 0.15], [RUN + 0.1, 0.15], [RUN + 0.36, 0.24], [RUN + 0.62, 0.2], [RUN + 1.0, 0.24], [RUN + 1.34, 0.14], [RUN + 1.7, 0.06], [LOCK, 0.05]]), pitch: keys(u, [[8.35, 0], [8.74, -0.1], [9.2, -0.02], [RUN + 0.08, -0.02], [RUN + 0.36, -0.3], [RUN + 0.6, -0.5], [RUN + 0.86, -0.46], [RUN + 1.2, -0.06], [RUN + 1.7, -0.06], [LOCK, -0.14]]), f: 1050, cx: 520, cy: 900 };
  };
  // he's right in front of her; he gropes, turns the wrong way, finds the table, stands still; then comes in from the right, slows down right in front of her, goes by, stops, and goes on towards the only light he can see
  const HIS = (u) => path(u, [[0, 0.95, 0.24], [1.5, 0.95, 0.24], [1.74, 0.97, 0.2], [2.28, 1.36, 0.92], [2.65, 1.33, 0.9], [3.7, 1.32, 0.9], [4.15, 1.24, 0.15], [4.6, 0.88, -0.4], [5.0, 0.52, -0.42], [5.35, 0.272, -0.42], [5.8, 0.207, -0.42], [6.25, 0.12, -0.42], [6.55, -0.15, -0.42], [6.8, -0.5, -0.38], [7.0, -0.56, -0.36], [7.6, -0.57, -0.35], [7.86, -0.61, 0.06], [8.13, -0.66, 0.62], [8.46, -0.72, 1.2], [8.73, -0.6, 1.5], [8.93, -0.28, 1.9], [9.13, -0.05, 2.05]]);
  // the glasses from the inside: we're wearing them, so the rim runs out of the picture at both sides
  const LENS = { R: 800, cx: 500, cy: 930 };
  function lens(g, o = {}) {
    const R = LENS.R, cx = LENS.cx, cy = o.cy ?? LENS.cy, w = 58;
    g.save(); g.fillStyle = '#010204'; g.globalAlpha = o.mask ?? 1; g.beginPath(); g.rect(0, 0, 1080, 1920); g.moveTo(cx + R, cy); g.arc(cx, cy, R, 0, I.TAU, true); g.fill(); g.globalAlpha = 1;
    const ring = (c, lw, r) => { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, I.TAU); g.stroke(); }; ring('#0c1019', w, R + w / 2 - 2); ring('#2b3c59', 4, R + 1); ring('#1a2438', 4, R + w - 5);
    g.lineCap = 'round'; const arc = (r, a0, a1, c, lw) => { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); };
    arc(R + w * 0.42, -1.86, -1.36, '#5d7ea8', 8); arc(R + w * 0.42, -1.29, -1.22, '#5d7ea8', 8); arc(R + w * 0.45, 1.3, 1.78, '#2b3d5a', 6);
    g.restore();
  }
  // a caption far off in the room: it fades out as it reaches the edge of what she sees, and makes way for a big one that crosses it
  function far(g, V, o, over) {
    if (V.eye(...o.p)[2] < 0.6) return; const m = caption(g, V, { ...o, measure: true }); if (!m) return; const [x0, y0, x1, y1] = m.box, d = Math.max(...[[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => Math.hypot(x - LENS.cx, y - LENS.cy)));
    let a = (1 - go(d, LENS.R - 60, LENS.R + 40)) * (1 - go(x1, 1050, 1180)) * go(x0, -110, 10); for (const b of over) if (b) { const w = Math.min(x1, b[2] + 30) - Math.max(x0, b[0] - 30), h = Math.min(y1, b[3] + 24) - Math.max(y0, b[1] - 24); if (w > 0 && h > 0) a *= 1 - Math.min(1, (w * h) / ((x1 - x0) * (y1 - y0)) * 4); }
    caption(g, V, { ...o, a: a * (o.a ?? 1) });
  }
  const sings = (u) => 1 - (go(u, 3.86, 3.96) - go(u, 4.66, 4.78)) - (go(u, 6.76, 6.86) - go(u, 7.72, 7.84));          // the neighbor gets his breath twice (SONG in sounds98.py), and then there's nothing to write
  const wobble = (t) => (i) => ({ y: 0.14 * Math.sin(t * 5 + i * 0.55), r: 0.07 * Math.sin(t * 5 + i * 0.55 + 1) });
  const RAIN_AT = { p: [-1.2, 1.2, 3.2], yaw: 0.6 }, WALL_AT = { p: [1.24, 2.3, 3.62], yaw: 0 };           // the window, and the wall he sings through
  window.PLAN = { ON, KNEE, HUSH, PASS, STOP, GOES, CAT, CRASH, STOPS, RUN, LOCK, HERS, HIS, LUNG, rain: RAIN_AT.p, wall: WALL_AT.p, table: [FLAT.TABLE[0] - 0.4, 0.72, FLAT.TABLE[1]], cat: [-0.42, 0.35, 1.35], crash: [-0.4, 0.8, 1.75], door: [0.2, 1.05, 8.4] };   // the sound is placed from these (tools/plan.mjs)
  shot('dark', 'slam', (g, u, t) => {
    const down = go(u, ON - 0.32, ON + 0.14);
    if (u < ON) {                                          // she's gone: black, the caption where it was, his shape against the window, and the headline's answer
      g.fillStyle = '#070b14'; g.fillRect(0, 0, 1080, 1920);
      g.fillStyle = '#17304f'; g.fillRect(740, 848, 202, 540); g.fillStyle = '#102239'; g.fillRect(740, 1160, 202, 228); I.brush(g, [[922, 848], [914, 1110], [930, 1380]], 30, '#23456e', { a: 1, b: 1 }); g.fillStyle = '#0a1120'; g.fillRect(0, 1390, 1080, 530);
      // the counter's edge and the lamp, just there; the cat hasn't moved
      g.fillStyle = '#14243d'; g.fillRect(64, 1198, 514, 20); g.fillStyle = '#0c1526'; g.fillRect(64, 1218, 502, 282); g.fillStyle = '#23304a'; g.fillRect(238, 0, 5, 330); I.shape(g, [[152, 432, 1], [176, 358], [214, 324], [266, 324], [304, 358], [328, 432, 1]], '#4a1214'); I.brush(g, [[186, 356], [168, 392], [160, 426]], 7, '#7d1b17', { a: 0 });
      { const b = u > 0.62 && u < 0.72 ? 0.1 : 1; for (const ex of [494, 520]) { I.oval(g, ex, 1086, 7.6, 7.8 * b, '#f6c445'); I.oval(g, ex + 3.4, 1086, 4.4, 6.6 * b, '#05070d'); } }
      g.save(); g.translate(...SIDE.man(1)); g.scale(SIDE.S, SIDE.S); OTHERS.manSide(g, { col: '#020307', rim: '#3a679a', rw: 0.5, front: false, grope: 0.3 + 0.9 * u, legs: -0.85 }); g.restore();
      caption(g, FLATCAM, { ...ONE_STEP(u + 1.2, t), n: 99 });
      if (u > 0.1) { title(g, "HE CAN'T", 78, 416, 204, P.hot); title(g, 'SEE HER.', 78, 586, 204, P.hot); }
      if (down > 0) lens(g, { mask: 0, cy: lerp(-1500, LENS.cy, down) });
      return;
    }
    if (u >= LOCK) { lockShot(g, u - LOCK, t); lens(g); return; }
    const hers = HERS(u), V = I.look(hers), see = 0.8 + 0.55 * go(u, ON, 2.8), [mx, mz] = HIS(u), D = 0.03, dimmed = (c) => I.mix('#04060b', c, 0.6 + 0.4 * go(u, 1.6, 2.4));
    const jolt = u > KNEE ? Math.exp(-(u - KNEE) * 5) * Math.abs(Math.sin((u - KNEE) * 17)) : 0;
    const c = u - CRASH;                                    // seconds from the crash
    // ---- him: a black shape in front of all of it. One light, the window's, on the edge that faces it
    const e = V.eye(mx, 1.55, mz), hush = u > HUSH && u < 4.4, k = Math.min(11.2, V.f / Math.max(0.3, e[2]) / 100), P0 = V.P(mx, 1.55, mz), rim = I.mix('#0a1322', '#6f9ccb', 0.45 + 0.55 * go(u, 1.8, 2.8));
    const him = (g) => {
      if (e[2] <= 0.25) return;
      g.save(); g.translate(P0[0], P0[1]);
      if (u < 1.8) { const up = 0.35 + 0.65 * go(u, ON - 0.1, 1.62); g.scale(k, k); g.translate(0, 155); OTHERS.man(g, { col: '#010205', rim: '#86b2dd', rw: 1.0, side: -1, feel: { s: -1, k: up, u }, walk: 0.5 * Math.sin((u - 1.45) * 5) * go(u, 1.45, 1.7), tilt: 0.05 + 0.05 * Math.sin(u * 3), lean: 1.5 * Math.sin(u * 4) }); }
      else if (u < 4.4) { const hurt = go(u, KNEE + 0.03, KNEE + 0.25) * (1 - 0.55 * go(u, 3.05, 3.55)); g.translate(10 * jolt * Math.sin(u * 60), 8 * hurt); g.scale(-k, k); g.translate(0, 155); g.translate(0, -84); g.rotate(-0.2 * hurt - 0.05 * jolt); g.translate(0, 84); OTHERS.manSide(g, { col: '#010205', body: '#050a14', rim, rw: 0.85, grope: hush ? 2.1 : u * 0.7, legs: lerp(0.5, -0.2, hurt) }); }
      else if (u < 7.2) { g.translate(11 * k, 0); g.scale(k, k); g.translate(0, 155); OTHERS.manSide(g, { col: '#010205', body: '#0a1323', rim, rw: 0.55, front: true, grope: (u - 4.4) / 2.6, close: 1, legs: Math.sin((u - 4.4) * 2.6) }); }
      else {                                              // away from her; and then the cat: a jump, two steps, and head first over the back of the sofa
        const hop = Math.sin(Math.PI * Math.min(1, Math.max(0, (u - CAT) / 0.2))), lift = keys(u, [[CAT + 0.25, 0], [CAT + 0.46, 30], [CRASH, -34]]);
        g.scale(k, k); g.translate(0, 155 - 9 * hop - lift); OTHERS.man(g, { col: '#010205', rim, rw: 0.9, side: -1, fur: false, walk: Math.sin((u - GOES) * 6.5 + Math.max(0, u - CAT - 0.13) * 7) * 0.8 * go(u, GOES, GOES + 0.15) * (1 - go(u, CAT + 0.33, CAT + 0.48)), lean: 2 * Math.sin((u - GOES) * 6.5) * go(u, GOES, GOES + 0.2), flail: u > CAT ? go(u, CAT, CAT + 0.1) + 0.6 * (u - CAT - 0.1) : 0, flipU: keys(u, [[CAT + 0.13, 0], [CAT + 0.35, 0.75], [CRASH - 0.09, 2.9]]), flipL: keys(u, [[CAT + 0.27, 0], [CAT + 0.43, 0.8], [CRASH - 0.02, 3.05]]) });
      }
      g.restore();
    };
    FLAT.dark(g, V, { t, see, crack: 0.06, key: u > RUN, behindSofa: (g) => { if (u > 7.2 && mz > 1.86 && c < 0) { g.save(); g.beginPath(); g.rect(-900, -900, 3000, V.P(0, 0.82, 1.95)[1] + 900); g.clip(); him(g); g.restore(); } const c1 = c + 0.02; if (c1 < 0) return;
      const fall = keys(u - RUN, [[0.1, 0], [0.38, 1.05], [0.47, 0.95], [0.55, 1]]), q = V.eye(lerp(-0.04, -0.4, fall), lerp(0.78, 0.15, fall * fall), lerp(2.02, 2.32, fall)); if (q[2] < 0.3) return; const b = V.flatOf(q), kb = V.f / q[2] / 100, pop = go(c1, 0, 0.16);
      g.save(); g.translate(b[0], b[1] + 40 * (1 - pop)); g.rotate(-fall * Math.PI / 2); g.scale(kb, kb); OTHERS.boots(g, { rim: '#6f9ccb', cloth: fall > 0.3 ? '#0d1728' : null, long: 60 * fall, k: Math.sin(c1 * 15) * Math.max(0.3 - 0.2 * fall, Math.exp(-c1 * 1.1)) }); g.restore(); } });      // two boots, and socks g.restore(); } });      // two boots, and socks: she goes by them at arm's length
    // ---- the near ones, measured first, so that the far ones can make way
    let breath = null, crash = null;
    if (u < HUSH + 0.27) {
      const two = u > KNEE + 0.2, out = (i, N) => (u > HUSH + 0.01 + 0.0105 * (N - 1 - i) ? 0 : 1);          // it's taken back, like CLINK: from the end
      breath = { t: ['[ BREATHING,', two ? '2 STEPS AWAY ]' : '1 STEP AWAY ]'], p: [mx - (u < 2.1 ? 0.1 : 0.02), lerp(2.12, 2.2, go(u, 1.7, 2.2)), mz - 0.03], yaw: 0.12 - hers.yaw, h: lerp(0.064, 0.094, go(u, 1.75, 2.3)), mod: (i, N, ch, li, cx) => ({ ...MOD.lungs(lungs(u))(i, N, ch, li, cx), a: out(i, N) }), ink: 8, depth: 0.02, side, name: '1 step' };
      if (V.eye(...breath.p)[2] < 0.7) breath = null;
    } else if (u > PASS && u < CAT - 0.02 && !(u > STOP + 0.04 && u < GOES)) {
      const step = u < 6.86 ? ['[ BREATHING,', '0 STEPS AWAY ]'] : ['[ BREATHING,', '2 STEPS AWAY ]'], h = keys(u, [[6.9, 0.0395], [7.4, 0.07], [8.2, 0.098]]);
      breath = { t: step, p: [mx + (u < 7 ? -0.02 : lerp(0.3, 0.12, go(u, 7.75, 8.2))), u < 7 ? 1.385 : lerp(1.9, 2.12, go(u, 7.7, 8.15)), mz - 0.03], yaw: (u < 7 ? 0.16 : 0) - hers.yaw, h, a: u < 7 ? 1 : go(u, GOES, GOES + 0.1) * (1 - go(u, CAT - 0.16, CAT - 0.02)), mod: MOD.lungs(lungs(u), 1.5), ink: u < 7 ? 24 : 9, depth: h * 0.18, side, name: step[1].slice(0, 7) };
    }
    const G = 0.225, y0 = 1.92;
    if (c > 0 && c < 1.2) crash = { t: '[ CRASH ]', p: [-0.3, y0, 1.75], yaw: 0.22, h: G, a: 1 - go(c, 0.86, 1.1), mod: (i) => { const w = Math.max(0, c - 0.34 - 0.035 * ((i * 5) % 7)), d = Math.min(9, 26 * w * w); return { x: 0.03 * Math.sin(c * 95 + i * 2) * Math.exp(-c * 5) + 0.05 * d * Math.sin(i * 2.3), y: -d, r: [0.5, -0.4, 0, 0.7, -0.6, 1.1, -0.35, 0, -0.8][i % 9] * Math.min(1.6, d * 0.4), s: 1 + 0.5 * Math.exp(-c * 14) }; }, ink: 10, depth: 0.07, side, name: 'crash' };
    const over = [breath, crash].map((o) => { const m = o && caption(g, V, { ...o, measure: true }); return m && m.box; });
    if (u > 4.4 && u < 7) { const q = V.eye(mx, 1.55, mz); if (q[2] > 0.25) { const p = V.flatOf(q), k1 = Math.min(11.2, V.f / Math.max(0.3, q[2]) / 100); over.push([p[0] - 4 * k1, p[1] - 34 * k1, p[0] + 28 * k1, p[1] + 40 * k1], [p[0] - 46 * k1, p[1] - 6 * k1, p[0] - 4 * k1, p[1] + 24 * k1]); } }
    // ---- what stays where it is
    const stops = STOPS;
    if (u > 1.9) far(g, V, u < stops ? { t: ['[ NEIGHBOR,', 'STILL SINGING ]'], ...WALL_AT, a: go(u, 1.9, 2.2) * sings(u), h: 0.13, lead: 1.5, mod: wobble(t), depth: D, side, col: dimmed(DIM), name: 'singing' } : { t: ['[ NEIGHBOR,', 'STOPS SINGING ]'], ...WALL_AT, a: 1 - go(u, RUN + 0.2, RUN + 0.34), h: 0.135, lead: 1.5, mod: (i) => ({ y: 0.14 * Math.exp(-(u - stops) * 9) * Math.sin(i * 0.55), s: 1 + 0.1 * Math.exp(-(u - stops) * 9) }), depth: D, side, col: P.white, name: 'stops singing' }, over);
    if (u > 2.6 && u < 7.5) far(g, V, { t: '[ RAIN ]', ...RAIN_AT, a: (1 - go(u, 7.2, 7.44)) * (1 - 0.55 * (1 - sings(u))), h: 0.15, mod: MOD.rain(t), depth: D, side, col: dimmed(DIM), name: 'rain' }, over);
    if (u < 2) FLAT.table(g, V, see, 0);                   // at first he's between her and the table
    if (u < 7.2 || (mz <= 1.86 && c < 0)) him(g);
    if (u > 7.62 && u < CAT) { const q = go(u, 7.62, 7.76), bl = u > 8.08 && u < 8.16 ? 0.1 : 1, p = V.P(-0.3, 0.8, 1.35), kk = V.f / V.eye(-0.3, 0.8, 1.35)[2] / 100; for (const ex of [-3.4, 3.4]) { I.oval(g, p[0] + ex * kk, p[1], 2.2 * kk, 2.3 * kk * q * bl, '#f6c445'); I.oval(g, p[0] + (ex + 0.5) * kk, p[1] - 0.2 * kk, 1.3 * kk, 2 * kk * q * bl, '#05070d'); } }      // two eyes in the dark, right where he's going
    if (u >= 2 && u < 4.95 && V.eye(FLAT.TABLE[0], 0.7, FLAT.TABLE[1])[2] > 0.95) FLAT.table(g, V, see, jolt);
    // ---- the cat's already on its way: its tail goes by at the bottom
    if (u > RUN + 0.8 && u < LOCK) { const [cx, cz] = path(u - RUN, [[0.78, -1.3, 3.1], [1.0, -0.68, 4.35], [1.25, -0.4, 5.55], [1.55, -0.2, 6.95], [1.82, -0.13, 7.95], [2.1, -0.12, 8.1]]), q = V.eye(cx, 0, cz); if (q[2] > 0.5) { const p = V.flatOf(q), kc = V.f / q[2] * 0.0044; g.save(); g.translate(p[0], p[1]); g.scale(kc, kc); OTHERS.catAhead(g, { k: (u - RUN) * 3.6 }); g.restore(); } }
    { const r = u - RUN, k = go(r, 0.42, 0.64) - go(r, 0.84, 1.02); if (k > 0.01) { g.save(); g.translate(lerp(470, 610, go(r, 0.42, 1.0)), lerp(2500, 1300, k)); g.scale(1.12, 1.12); HER.overLeg(g, {}); g.restore(); } }
    // ---- his knee, a word at a time, at the edge of the table
    if (u > KNEE && u < KNEE + 1.55) { const K2 = KNEE + 0.28, K3 = KNEE + 0.6, w = u < K2 ? 7 : u < K3 ? 13 : 24, k0 = [KNEE, K2, K3].filter((x) => u >= x).pop(), j = Math.exp(-(u - k0) * 10); caption(g, V, { t: ['[ KNEE.', 'TABLE.', 'SWEARING. ]'], p: [0.9, 0.98, 0.9], yaw: -0.42, h: 0.08, lead: 1.44, n: w, a: 1 - go(u, KNEE + 1.28, KNEE + 1.55), mod: (i, N, ch, li) => (li === (w < 8 ? 0 : w < 14 ? 1 : 2) ? { x: 0.12 * j * Math.sin(u * 90 + i), y: 0.12 * j * Math.cos(u * 80 + i * 2), s: 1 + 0.25 * j } : {}), ink: 9, depth: 0.014, side, name: 'knee' }); }
    if (breath) caption(g, V, breath);
    // ---- the cat has its line to itself; then the crash, and it comes down
    if (u > CAT && u < CRASH) { const q = u - CAT, up = go(q, 0, 0.18); caption(g, V, { t: ['[ CAT,', 'FURIOUS ]'], p: [lerp(-0.3, 0.13, up), lerp(0.8, 0.68, up), 1.35], yaw: 0.2, h: 0.12, mod: (i) => ({ r: 0.3 * Math.sin(i * 2.7 + Math.floor(q * 14)) * Math.exp(-q * 1.4), y: 0.22 * Math.sin(i * 1.9 + Math.floor(q * 14) * 2) * Math.exp(-q * 1.4), s: 1 + 0.12 * Math.sin(i * 3.1) }), a: 1 - go(u, CRASH - 0.15, CRASH - 0.03), ink: 9, depth: 0.03, side, name: 'cat furious' }); }
    if (crash) caption(g, V, crash);
    // ---- hers: the brackets listen, and there's nothing to write
    if (u > 3.85 && u < 7.48) { const br = go(u, 3.85, 4.1) - go(u, 7.2, 7.46), cur = u > STOP || Math.floor((u - 3.85) * 3.6) % 2 === 0; caption(g, FLATCAM, { t: cur ? '[ ME, | ]' : '[ ME,   ]', p: [-0.06, -0.49, 1], h: 0.05, a: br, mod: (i, N) => ({ x: (i < 1 ? 1 : i > N - 2 ? -1 : 0) * 0.6 * (1 - br) }), ink: 18, depth: 0.012, side, name: 'me, waiting' }); }
    lens(g, { mask: go(u, ON + 0.02, ON + 0.3), cy: lerp(-1500, LENS.cy, down) });
  });
  // the lock, as big as it is when you're the one who has to get it open: the key comes out of the inside, her hand goes down on the handle, the light comes in, and we go through it
  function lockShot(g, v, t) {
    const come = go(v, 0, 0.12), pull = go(v, 0.12, 0.29), up = go(v, 0.29, 0.42), press = go(v, 0.42, 0.55), open = go(v, 0.52, 0.92), thru = Math.pow(Math.min(1, Math.max(0, (v - 0.66) / 0.52)), 1.7), lit = go(v, 0.52, 0.84), dx = -640 * open - 26 * go(v, 0.5, 0.56);
    const LM = (dark, light) => I.mix(dark, light, lit), Z = 1 + 1.12 * thru, gx = 806 + dx / 2, hands = { skin: LM('#e9ae6c', '#ffd091'), mid: LM('#b8713c', '#eeb06c') };
    g.fillStyle = '#0a0f1b'; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.translate(LENS.cx, 900); g.scale(Z, Z); g.translate(-lerp(LENS.cx, gx, thru), -900 + 10 * Math.sin(v * 16) * thru);
    // through the gap: the landing. Too bright to see, and then not
    g.save(); g.beginPath(); g.rect(742 + dx, -1200, 64 - dx, 4400); g.clip(); { const s = lerp(0.62, 0.74, thru); g.save(); g.translate(gx, 900); g.scale(s, s); g.translate(-540, -960); landingAhead(g, t, go(v, 0.62, 1.05), go(v, 0.7, 1.18)); g.restore(); } g.fillStyle = I.rgba('#ffe2a4', 1 - go(v, 0.62, 0.98)); g.fillRect(-2000, -1200, 5000, 4400); g.restore();
    I.flat(g, [[806, -1200], [860, -1200], [860, 3200], [806, 3200]], '#c97a2c'); I.flat(g, [[860, -1200], [2600, -1200], [2600, 3200], [860, 3200]], LM('#1d110b', '#4a2010'));
    // the door, coming towards us as it opens
    g.save(); g.translate(742 + dx, 900); g.scale(1 + 0.16 * open, 1 + 0.16 * open); g.translate(-742, -900);
    I.flat(g, [[-900, -1200], [742, -1200], [742, 3200], [-900, 3200]], LM('#15223a', '#1c3357')); I.flat(g, [[-900, 210], [400, 210], [400, 1700], [-900, 1700]], LM('#101a2e', '#16294a')); I.flat(g, [[392, 210], [404, 210], [404, 1700], [392, 1700]], LM('#21365a', '#2f5c94')); I.flat(g, [[700, -1200], [742, -1200], [742, 3200], [700, 3200]], '#4a2f1c'); I.flat(g, [[728, -1200], [744, -1200], [744, 3200], [728, 3200]], LM('#c97a2c', '#ffd57f'));
    // the plate, the cylinder, the key on its way out
    g.fillStyle = '#6b4c27'; g.beginPath(); g.roundRect(556, 560, 140, 600, 44); g.fill(); g.fillStyle = '#8f6a38'; g.beginPath(); g.roundRect(566, 566, 122, 588, 40); g.fill(); I.brush(g, [[682, 600], [688, 860], [680, 1120]], 9, P.hot, { a: 0, b: 0 });
    const C0 = [632, 990]; I.oval(g, C0[0], C0[1], 52, 56, '#5a3f20'); I.oval(g, C0[0] - 5, C0[1] - 3, 46, 50, '#b98a48'); I.flat(g, [[C0[0] - 12, C0[1] - 26], [C0[0] - 2, C0[1] - 26], [C0[0] - 2, C0[1] + 26], [C0[0] - 12, C0[1] + 26]], '#120a06');
    if (v < 0.36) {
      const d = [-0.965, 0.262], n = [0.262, 0.965], tip = -96 + 300 * pull, bow = 172 + 300 * pull, ex = [250 * up, -330 * up], at = (s, h) => [C0[0] - 6 + d[0] * s + n[0] * h + ex[0], C0[1] + d[1] * s + n[1] * h + ex[1]], s0 = Math.max(up > 0 ? -999 : 10, tip), KEY = '#e8b25c', K2 = '#9a6a30';
      I.flat(g, [at(s0, -10), at(bow - 30, -11), at(bow - 30, 11), at(s0, 10)], KEY); I.flat(g, [at(s0, 3), at(bow - 30, 3), at(bow - 30, 11), at(s0, 10)], K2); for (const [x0, x1, h] of [[8, 26, 28], [34, 46, 21], [54, 74, 31], [82, 92, 19]]) { const q0 = Math.max(s0, tip + x0), q1 = tip + x1; if (q1 > q0) I.flat(g, [at(q0, 9), at(q1, 9), at(q1, h), at(q0, h)], K2); }
      const K = at(bow, 0); g.save(); g.translate(K[0], K[1]); g.rotate(Math.atan2(d[1], d[0])); g.strokeStyle = KEY; g.lineWidth = 25; g.beginPath(); g.ellipse(18, 0, 46, 39, 0, 0, I.TAU); g.stroke(); g.restore();
      { const sw = 0.5 * Math.sin(v * 15) * (0.4 + pull); g.save(); g.translate(K[0] - 20, K[1] + 10); g.rotate(sw * 0.5); g.strokeStyle = '#c9ccd6'; g.lineWidth = 7; g.beginPath(); g.arc(0, 48, 44, 0, I.TAU); g.stroke(); g.translate(0, 92); g.rotate(sw * 0.5); I.shape(g, [[-34, 0, 1], [34, 0, 1], [40, 40], [40, 170], [0, 190], [-40, 170], [-40, 40]], P.red); I.shape(g, [[8, 0, 1], [34, 0, 1], [40, 40], [40, 170], [0, 190], [14, 120]], P.red2); I.oval(g, 0, 20, 9, 9, '#2a120b'); title(g, '4', -24, 128, 96, P.cream); g.restore(); }
      g.save(); g.translate(K[0] + lerp(-330, 0, come), K[1] + lerp(360, 0, come)); g.scale(0.98, 0.98); HER.keyHand(g, {}); g.restore();
    }
    // the handle, and her hand going down with it
    g.save(); g.translate(628, 700); g.rotate(-0.46 * press); g.fillStyle = '#5a3f20'; g.beginPath(); g.roundRect(-320, -22, 344, 56, 27); g.fill(); g.fillStyle = '#b98a48'; g.beginPath(); g.roundRect(-322, -28, 344, 50, 25); g.fill(); I.brush(g, [[-300, -20], [-140, -23], [10, -19]], 7, P.hot, { a: 0, b: 0.3 }); I.oval(g, 0, -2, 38, 38, '#a87b3e');
    if (v >= 0.36) { const s = go(v, 0.34, 0.43); g.save(); g.translate(-192, -2); g.rotate(0.3 * press); g.translate(lerp(-110, 0, s), lerp(190, 0, s)); g.scale(1.06, 1.06); HER.leverHand(g, { ...hands, sleeve: LM('#8a1e16', P.red), fold: LM('#5a120f', P.red2), sw: Math.sin(v * 13) * (1 - 0.4 * press) }); g.restore(); } g.restore();
    g.restore();
    g.restore();
  }
  // what's out there: the step they'll sit on, the stairs, a lamp that's on. The cat's first
  function landingAhead(g, t, see, k) {
    g.fillStyle = P.amber; g.fillRect(-2400, -2400, 6000, 6000); I.oval(g, 650, 560, 560, 560, P.hot); g.fillStyle = '#a85a22'; g.fillRect(-2400, 1090, 6000, 420); g.fillStyle = '#7a3b18'; g.fillRect(-2400, 1078, 6000, 16);
    I.shape(g, [[580, 430, 1], [720, 430, 1], [700, 392], [600, 392]], '#4a2010'); I.oval(g, 650, 446, 70, 46, '#fff6e2');
    for (let i = 0; i < 9; i++) { I.flat(g, [[780 + i * 84, 1500 - i * 98], [3600, 1500 - i * 98], [3600, 1402 - i * 98], [780 + i * 84, 1402 - i * 98]], i % 2 ? '#7a3b18' : '#6b3216'); I.flat(g, [[770 + i * 84, 1402 - i * 98], [3600, 1402 - i * 98], [3600, 1413 - i * 98], [770 + i * 84, 1413 - i * 98]], '#c97a2c'); }
    for (let i = 0; i < 9; i++) I.brush(g, [[800 + i * 84, 1404 - i * 98], [800 + i * 84, 1150 - i * 98]], 11, '#2a120b', { a: 1, b: 1, m: 2 }); I.brush(g, [[750, 1206], [1640, 168]], 28, '#2a120b', { a: 1, b: 1, m: 2 });
    g.fillStyle = '#5a2712'; g.fillRect(-2400, 1500, 6000, 3000); I.flat(g, [[-2400, 1500], [3600, 1500], [3600, 1512], [-2400, 1512]], '#8a4218'); I.flat(g, [[120, 1620], [960, 1620], [1120, 1900], [-40, 1900]], '#c79658');
    g.save(); g.translate(lerp(420, 250, k), lerp(1660, 1590, k)); g.scale(2.7, 2.7); OTHERS.catAhead(g, { k: t * 3.4 }); g.restore();
  }

  const LAND = { wall: P.amber, dado: '#a85a22', rail: '#7a3b18', floor: '#5a2712', tread: '#8f4218', riser: '#4a2010' };
  // a door's face laid on any four corners [top left, top right, bottom right, bottom left]. Hers is number 4, and blue; the next one is number 5, and red
  const DOORS = { 4: ['#23456e', '#2f5c94', '#16294a', '#1d3a63'], 5: ['#8f2119', '#b53020', '#5c1411', '#7a1a15'] };
  function leaf(g, q, no, o = {}) {
    const c = DOORS[no], m = (a, b) => [lerp(lerp(q[0][0], q[1][0], a), lerp(q[3][0], q[2][0], a), b), lerp(lerp(q[0][1], q[1][1], a), lerp(q[3][1], q[2][1], a), b)], r = (a0, b0, a1, b1, col) => I.flat(g, [m(a0, b0), m(a1, b0), m(a1, b1), m(a0, b1)], col);
    r(0, 0, 1, 1, c[0]); r(0, 0, 1, 0.01, c[1]); r(0, 0, 0.022, 1, c[2]); for (const [a, b, w, h] of [[0.1, 0.06, 0.37, 0.33], [0.54, 0.06, 0.37, 0.33], [0.1, 0.46, 0.37, 0.45], [0.54, 0.46, 0.37, 0.45]]) { r(a, b, a + w, b + h, c[2]); r(a + 0.02, b + 0.009, a + w, b + h, c[3]); }
    if (o.shade) { g.save(); g.globalAlpha = o.shade; r(0, 0, 1, 1, '#04060b'); g.restore(); }
    if (o.no !== false) { const p = m(0.5, 0.085), w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), h = q[3][1] - q[0][1], s = h * 0.075; g.save(); g.translate(p[0], p[1]); g.scale(Math.min(1, w / (h * 0.42)), 1); title(g, no, -s * 0.24, s * 0.35, s, '#f0c478'); g.restore(); }
  }
  // what's on number 4's face, for when it's seen at an angle: the plate, the handle and the lock on its free edge, the eye. q: its corners, as in leaf
  function leafBits(g, q) { const m = (a, b) => [lerp(lerp(q[0][0], q[1][0], a), lerp(q[3][0], q[2][0], a), b), lerp(lerp(q[0][1], q[1][1], a), lerp(q[3][1], q[2][1], a), b)], r = (a0, b0, a1, b1, c) => I.flat(g, [m(a0, b0), m(a1, b0), m(a1, b1), m(a0, b1)], c), e = m(0.5, 0.15), h = (q[3][1] - q[0][1]) * 0.013, w = h * Math.min(1, Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) / ((q[3][1] - q[0][1]) * 0.42)); r(0.06, 0.465, 0.14, 0.585, '#c99a55'); r(0.085, 0.548, 0.115, 0.572, '#2a120b'); r(0.075, 0.486, 0.3, 0.51, P.hot); I.oval(g, e[0], e[1], w, h, '#c99a55'); I.oval(g, e[0], e[1], w * 0.55, h * 0.55, '#04060b'); }
  const DX = 318, DY = 396, DW = 444, DH = 1000;          // her front door, from outside: hinges on the right, the handle on the left
  function doorFrame(g) { g.fillStyle = '#4a2010'; g.fillRect(DX - 34, DY - 34, DW + 68, DH + 34); g.fillStyle = '#6b3517'; g.fillRect(DX - 34, DY - 34, 12, DH + 34); g.fillRect(DX - 34, DY - 34, DW + 68, 12); g.fillStyle = '#04060b'; g.fillRect(DX, DY, DW, DH); }
  function doorBits(g, o = {}) {
    I.oval(g, DX + DW / 2, DY + 152, 14, 14, '#c99a55'); I.oval(g, DX + DW / 2, DY + 152, 7.5, 7.5, '#04060b'); I.oval(g, DX + DW / 2 + 2.4, DY + 149.6, 2.2, 2.2, P.hot);
    const hx = DX + 46, hy = DY + 500; g.fillStyle = '#c99a55'; g.beginPath(); g.roundRect(hx - 17, hy - 36, 34, 118, 12); g.fill(); I.oval(g, hx, hy + 54, 11, 11, '#8a5a2a'); g.save(); g.translate(hx, hy + 54); g.rotate(o.turn || 0); g.fillStyle = '#2a120b'; g.fillRect(-2.6, -8, 5.2, 16); g.restore(); g.save(); g.translate(hx, hy); g.rotate(0.62 * (o.handle || 0)); g.fillStyle = P.hot; g.beginPath(); g.roundRect(-12, -11, 104, 22, 10); g.fill(); g.restore();
  }
  function frontDoor(g, o = {}) { doorFrame(g); g.save(); g.translate(o.shake || 0, 0); leaf(g, [[DX + 4, DY + 4], [DX + DW - 4, DY + 4], [DX + DW - 4, DY + DH - 10], [DX + 4, DY + DH - 10]], '4'); doorBits(g, o); g.restore(); }
  function landingWall(g) { g.fillStyle = LAND.wall; g.fillRect(-600, -900, 2400, 3600); I.shape(g, [[540, -330], [1010, -170], [1130, 330], [900, 760], [540, 880], [180, 760], [-50, 330], [70, -170]], P.hot); g.fillStyle = LAND.dado; g.fillRect(-600, 1010, 2400, 400); g.fillStyle = LAND.rail; g.fillRect(-600, 1000, 2400, 14); }

  // 8 · the other side of it: the door comes at us and shuts, and the key goes in
  shot('slam', 'landing', (g, u, t) => {
    const hit = 0.15, w = Math.max(0, 1 - (u / hit) ** 2), a = 1.2 * w, after = u > hit ? Math.exp(-(u - hit) * 11) : 0, z = go(u, 0.3, 0.62), s = lerp(1.3, 2.05, z), turn = (go(u, 0.74, 0.84) + go(u, 1.0, 1.1)) * Math.PI / 2;
    g.save(); g.translate(lerp(372, 420, z) + 16 * after * Math.sin(u * 120), lerp(1100, 1090, z) + 10 * after * Math.cos(u * 97)); g.scale(s * (1 + 0.015 * after), s * (1 + 0.015 * after)); g.translate(-(DX + 46), -(DY + 554));
    landingWall(g); doorFrame(g); g.fillStyle = LAND.floor; g.fillRect(-600, 1396, 2400, 900); I.flat(g, [[270, 1410], [810, 1410], [850, 1476], [230, 1476]], '#8a5a2a'); I.flat(g, [[288, 1419], [792, 1419], [822, 1466], [258, 1466]], '#c79658'); I.oval(g, 540, 306, 52, 34, '#fff6e2'); I.shape(g, [[488, 300, 1], [592, 300, 1], [580, 268], [500, 268]], '#4a2010');
    if (a > 0.004) {                                       // the leaf swings from inside: its free edge is far away, and then it isn't
      g.save(); g.beginPath(); g.rect(DX, DY, DW, DH); g.clip(); I.flat(g, [[DX, DY + DH], [DX + DW, DY + DH], [DX + DW - 90, DY + DH - 150], [DX + 60, DY + DH - 150]], '#7a4a22');
      const vp = [540, 880], m = 1 / (1 + 0.0011 * (DW - 8) * Math.sin(a)), x = DX + DW - 4 - (DW - 8) * Math.cos(a), f = (px, py) => [vp[0] + (px - vp[0]) * m, vp[1] + (py - vp[1]) * m]; leaf(g, [f(x, DY + 4), [DX + DW - 4, DY + 4], [DX + DW - 4, DY + DH - 10], f(x, DY + DH - 10)], '4', { shade: 0.3 * w }); leafBits(g, [f(x, DY + 4), [DX + DW - 4, DY + 4], [DX + DW - 4, DY + DH - 10], f(x, DY + DH - 10)]); g.restore();
    } else { leaf(g, [[DX + 4, DY + 4], [DX + DW - 4, DY + 4], [DX + DW - 4, DY + DH - 10], [DX + 4, DY + DH - 10]], '4'); doorBits(g, { turn }); }
    // the key: in, and round, twice
    if (u > 0.36) { const inn = go(u, 0.4, 0.58), come = go(u, 0.36, 0.56), rot = 0.42 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.72) / 0.2))) + 0.42 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.98) / 0.2))); g.save(); g.translate(DX + 46 + lerp(120, 26, come), DY + 554 + lerp(170, 8, come)); g.rotate(rot * 0.6);
      I.flat(g, [[lerp(-58, -26, inn), -4], [0, -5], [0, 5], [lerp(-58, -26, inn), 4]], '#c99a55'); g.strokeStyle = '#e8b25c'; g.lineWidth = 7; g.beginPath(); g.ellipse(9, 0, 14 * Math.max(0.35, Math.abs(Math.cos(turn))), 13, 0, 0, I.TAU); g.stroke();
      g.save(); g.translate(14, 8); g.rotate(0.5 * Math.sin(u * 13) * Math.exp(-Math.max(0, u - 0.6) * 0.8)); I.shape(g, [[-11, 12, 1], [11, 12, 1], [13, 24], [13, 64], [0, 70], [-13, 64], [-13, 24]], P.red); title(g, '4', -8, 52, 32, P.cream); g.restore();
      g.translate(6, 0); g.scale(-0.31, 0.31); HER.keyHand(g, { skin: HER.SK.lit, mid: '#eeb06c' }); g.restore(); }
    g.restore();
    if (after > 0.05) for (let i = 0; i < 9; i++) { const x = 330 + i * 72, y = 330 + 26 * Math.sin(i * 2.3), q = (u - hit) * 260; I.oval(g, x + 20 * Math.sin(i * 3.1) * (u - hit) * 6, y + q * (0.5 + 0.3 * Math.sin(i * 1.7)), 5 * after + 1, 5 * after + 1, I.rgba('#fff6e2', after)); }      // dust off the frame
    if (u > 0.76) { const c = u - 0.76, kk = ['[ KEY,', 'TURNING ]'], j = Math.max(Math.exp(-c * 12), c > 0.26 ? Math.exp(-(c - 0.26) * 12) : 0); caption(g, FLATCAM, { t: kk, p: [0.1, 0.2, 1], yaw: 0.12, h: 0.078, lead: 1.42, n: typed(u, 0.76, kk, 90), mod: (i) => ({ x: 0.06 * j * Math.sin(u * 90 + i), r: 0.05 * j }), ink: 12, depth: 0.026, side: P.ink, name: 'key turning' }); }
  });

  // 9 · the landing, from behind the two of them: her own front door, watched like television
  const PHONE = (g) => { g.fillStyle = '#e9eef5'; g.fillRect(-5, -9, 10, 18); g.fillStyle = P.red; g.fillRect(-5, -9, 10, 8.3); I.title(g, '911', -3.55, -2.15, 6.3, '#ffffff'); g.fillStyle = '#2f5c94'; g.fillRect(-5, -0.7, 10, 9.7); I.title(g, 'ON THE', -3.25, 2.8, 2.72, '#ffffff'); I.title(g, 'WAY', -3.05, 7.7, 4.2, '#ffffff'); };
  shot('landing', 'doorway', (g, u, t) => {
    const hits = [[0.52, 1], [0.76, 1]], knocks = [1.08, 1.22, 1.36], hit = (at, k) => (u >= at ? Math.exp(-(u - at) * k) : 0);
    const shake = hits.reduce((a, [h]) => a + 9 * hit(h, 9) * Math.sin((u - h) * 70), 0) + knocks.reduce((a, h) => a + 2.4 * hit(h, 22) * Math.sin((u - h) * 90), 0), handle = Math.max(...hits.map(([h]) => go(u, h - 0.04, h + 0.05) - go(u, h + 0.2, h + 0.36)));
    landingWall(g); frontDoor(g, { shake, handle });
    g.fillStyle = LAND.floor; g.fillRect(0, 1396, 1080, 524); I.flat(g, [[270, 1410], [810, 1410], [850, 1476], [230, 1476]], '#8a5a2a'); I.flat(g, [[288, 1419], [792, 1419], [822, 1466], [258, 1466]], '#c79658');
    I.oval(g, 540, 306, 52, 34, '#fff6e2'); I.shape(g, [[488, 300, 1], [592, 300, 1], [580, 268], [500, 268]], '#4a2010');      // the lamp over the door
    const A = ['[ DOOR HANDLE,', 'RATTLING ]'], K1 = ['[ BURGLAR,', 'KNOCKING. ]'], K2 = ['[ BURGLAR,', 'KNOCKING.', 'POLITELY. ]'], jig = (i) => hits.reduce((q, [h]) => ({ x: q.x + 0.1 * hit(h, 8) * Math.sin(u * 95 + i * 2), y: q.y + 0.08 * hit(h, 8) * Math.sin(u * 80 + i) }), { x: 0, y: 0 });
    const cap = (o) => caption(g, FLATCAM, { yaw: 0.14, lead: 1.42, ink: 11, depth: 0.026, side: P.ink, ...o });
    if (u > 0.5 && u < 1.04) cap({ t: A, p: [0.0, 0.25, 1], h: 0.053, n: typed(u, 0.5, A, 130), mod: jig, name: 'rattling' });
    else if (u >= 1.04) cap({ t: u < 1.54 ? K1 : K2, p: [0.0, u < 1.54 ? 0.25 : 0.215, 1], h: 0.06, n: u < 1.54 ? typed(u, 1.05, K1, 80) : 20 + typed(u, 1.54, '', 34), mod: (i) => ({ y: knocks.reduce((a, h) => a + 0.1 * hit(h, 16), 0) }), name: u < 1.54 ? 'knocking' : 'politely' });
    // the audience: on the step, side by side
    I.flat(g, [[-20, 1572], [1100, 1572], [1100, 1716], [-20, 1716]], LAND.tread); I.flat(g, [[-20, 1572], [1100, 1572], [1100, 1580], [-20, 1580]], '#c97a2c'); I.flat(g, [[-20, 1716], [1100, 1716], [1100, 1920], [-20, 1920]], LAND.riser);
    I.oval(g, 600, 1678, 290, 24, 'rgba(42,16,8,0.6)'); I.oval(g, 236, 1676, 120, 15, 'rgba(42,16,8,0.6)');
    const br = Math.sin(t * 1.7), ph = 1 - go(u, 0.86, 1.14), tn = go(u, 1.72, 1.98), at = go(u, 1.82, 2.08);
    g.save(); g.translate(246, 1664); g.scale(2.95, 2.95); OTHERS.catBack(g, { tail: 0.5 + 0.5 * Math.sin(t * 1.6), breath: Math.sin(t * 2.4), turn: at, alert: knocks.concat([0.52, 0.76]).reduce((a, h) => a + hit(h, 6), 0) }); g.restore();
    g.save(); g.translate(600, 1660); g.scale(7.9, 7.9); HER.sitBack(g, { breath: br, phone: ph, big: 2.5, screen: PHONE, turn: tn, smile: 0.9, look: 0.1, lid: 0.9, pet: 0.5 + 0.5 * Math.sin(t * 2.2) }); g.restore();
  });

  // 10 · the same landing, from the side her door's on: number 4 at the edge, shut, with him still knocking on it. Behind her, number 5 stands open, and steams
  function steam(g, x, y, t, o = {}) {
    const H = o.h || 520, W = o.w || 40, A = o.a ?? 0.5;
    for (let i = 0; i < 6; i++) {
      const w = (t * 0.24 + i / 6 + 0.07 * Math.sin(i * 5.1)) % 1, y0 = y - H * w, x0 = x + (((i * 37) % 11) / 10 - 0.5) * W * 2.4, len = 210 + 120 * w, am = 16 + 46 * w, ph = i * 1.9 + t * 0.9, al = Math.sin(Math.PI * Math.min(1, w * 1.05)) ** 0.9 * A, pts = [];
      for (let j = 0; j <= 8; j++) { const v = j / 8; pts.push([x0 + am * Math.sin(ph + v * 3.6) * (0.35 + 0.65 * v) + 26 * v * v * W / 40, y0 - len * v]); }
      I.brush(g, pts, 26 + 40 * w, I.rgba('#fff0d8', al * 0.62), { a: 0.05, b: 0, peak: 0.42, m: 6 }); I.brush(g, pts.map(([a0, b0], j) => [a0 - 7 - 5 * w, b0 + 6]), 10 + 12 * w, I.rgba('#fffaf0', al * 0.5), { a: 0, b: 0, peak: 0.45, m: 6 });
    }
  }
  function landing2(g, o = {}) {
    const x0 = 262, x1 = 640, y0 = 650, y1 = 1332, t = o.t || 0;
    g.fillStyle = LAND.wall; g.fillRect(-400, -900, 1900, 3600); I.oval(g, 1010, 470, 400, 400, P.hot);
    g.fillStyle = LAND.dado; g.fillRect(0, 1010, 1300, 330); g.fillStyle = LAND.rail; g.fillRect(0, 1000, 1300, 14);
    for (let i = 0; i < 6; i++) { I.flat(g, [[876 + i * 62, 1332 - i * 74], [1160, 1332 - i * 74], [1160, 1258 - i * 74], [876 + i * 62, 1258 - i * 74]], i % 2 ? '#7a3b18' : '#6b3216'); I.flat(g, [[868 + i * 62, 1258 - i * 74], [1160, 1258 - i * 74], [1160, 1266 - i * 74], [868 + i * 62, 1266 - i * 74]], '#c97a2c'); }
    for (let i = 0; i < 5; i++) I.brush(g, [[892 + i * 62, 1260 - i * 74], [892 + i * 62, 1090 - i * 74]], 8, '#2a120b', { a: 1, b: 1, m: 2 }); I.brush(g, [[862, 1128], [1180, 748]], 20, '#2a120b', { a: 1, b: 1, m: 2 });
    I.shape(g, [[968, 430, 1], [1052, 430, 1], [1040, 404], [980, 404]], '#4a2010'); I.oval(g, 1010, 440, 46, 32, '#fff6e2');
    // number 5, open
    g.fillStyle = '#4a2010'; g.fillRect(x0 - 26, y0 - 26, x1 - x0 + 52, y1 - y0 + 26); g.fillStyle = P.hot; g.fillRect(x1 + 14, y0 - 26, 12, y1 - y0 + 26); g.fillStyle = '#c97a2c'; g.fillRect(x0 - 26, y0 - 26, x1 - x0 + 52, 10); g.fillStyle = '#020308'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); leaf(g, [[x0, y0], [x0 + 112, y0 + 50], [x0 + 112, y1 + 10], [x0, y1 + 60]], '5', { shade: 0.08, no: false }); I.flat(g, [[x0 + 108, y0 + 48], [x0 + 117, y0 + 52], [x0 + 117, y1], [x0 + 108, y1]], '#e0694a'); I.oval(g, x0 + 97, 1006, 7, 11, P.hot); g.save(); g.translate(x0 + 56, y0 + 74); g.scale(0.66, 1); g.rotate(0.16); title(g, '5', -23, 32, 92, '#ffd98f'); g.restore();
    steam(g, 452, 1330, t, { h: 420, w: 34, a: o.steam ?? 0.5 }); g.restore(); if (o.steam !== 0) steam(g, 566, 752, t + 0.5, { h: 170, w: 30, a: 0.3 });
    // the wall her own door's in, at the edge of the picture
    if (o.four) { const k = (x) => lerp(1.46, 1.0, x / 196), Y = (x, y) => 900 + (y - 900) * k(x), q = (xa, xb, ya, yb) => [[xa, Y(xa, ya)], [xb, Y(xb, ya)], [xb, Y(xb, yb)], [xa, Y(xa, yb)]]; I.flat(g, [[0, -10], [196, -10], [196, Y(196, 1332)], [0, Y(0, 1332)]], '#d98a34'); I.flat(g, q(0, 196, 1006, 1332), '#8f4a1c'); I.flat(g, q(0, 196, 1000, 1012), LAND.rail); I.flat(g, q(4, 176, 628, 1332), '#3d1a0e'); const sh = o.knock || 0; leaf(g, q(20 + sh, 162 + sh, 650, 1326), '4', {}); leafBits(g, q(20 + sh, 162 + sh, 650, 1326)); }
    // the step she's sitting on
    const xl = o.four ? 196 : -400; I.flat(g, [[xl, 1332], [1500, 1332], [1500, 1512], [o.four ? 0 : -400, 1512]], LAND.tread); I.flat(g, [[xl, 1332], [1500, 1332], [1500, 1341], [xl, 1341]], '#c97a2c'); I.flat(g, [[-400, 1512], [1500, 1512], [1500, 2400], [-400, 2400]], LAND.riser); I.flat(g, [[-400, 1512], [1500, 1512], [1500, 1522], [-400, 1522]], P.amber);
  }
  const PET = (o) => (q) => { q.save(); q.translate(o.x ?? -6, o.y ?? 664); q.scale(3.25, 3.25); OTHERS.catSit(q, o); q.restore(); };
  shot('doorway', 'neighbor', (g, u, t) => {
    const np = 0.66, knows = go(u, 0.54, 0.76), s = 1 + 0.012 * u, slide = go(u, 1.72, 1.98), warm = '#7a3f1c', kn = [0.12, 0.3, 0.48], knock = kn.reduce((a, h) => a + (u >= h ? 3.2 * Math.exp(-(u - h) * 20) * Math.sin((u - h) * 90) : 0), 0);
    landing2(g, { t, four: true, knock });
    const bc = ['[ BREATHING,', '1 STEP AWAY ]'], e = breathe(t + 0.4, 2.2);
    caption(g, FLATCAM, { t: ['[ STILL', 'KNOCKING ]'], p: [-0.415, 0.125, 1], yaw: -0.2, h: 0.03, lead: 1.4, ink: 7, depth: 0.008, mod: () => ({ y: kn.reduce((a, h) => a + (u >= h ? 0.12 * Math.exp(-(u - h) * 16) : 0), 0) }), name: 'still knocking' });
    if (u > 0.8) caption(g, FLATCAM, { t: bc, p: [-0.088, 0.145, 1], h: 0.039, lead: 1.46, n: typed(u, 0.8, bc, 60), mod: (i, N, ch, li, cx) => ({ x: cx * 0.1 * e, s: 1 + 0.1 * e }), ink: 9, depth: 0.012, side: '#1d2635', name: 'breathing, again' });
    I.oval(g, 762, 1506, 270, 20, 'rgba(42,16,8,0.55)');
    g.save(); g.translate(540, 1100); g.scale(s, s); g.translate(-540, -1100); g.translate(762, 884); g.scale(0.84, 0.84);
    HER.holding(g, { lap: true, breath: u > 0.95 ? 0 : Math.sin(t * 1.7), low: 640, head: { a: keys(u, [[0.9, -0.24], [1.3, -0.1], [1.72, -0.1], [2.0, -0.3]]), look: [keys(u, [[0.9, -0.8], [1.15, -0.3], [1.7, -0.3], [1.95, -1]]), keys(u, [[0.9, 0.1], [1.15, 0.95], [1.7, 0.95], [1.9, 0]])], lid: keys(u, [[0.9, 0.92], [1.15, 0.7], [1.7, 0.72], [1.9, 1.12]]), smile: 0.7 * (1 - 0.95 * go(u, 1.2, 1.6)), brow: 5 * slide, glint: 0.5, rim2: warm }, cat: PET({ turn: lerp(0.1, -1, knows), alert: knows, lid: lerp(0.32, 1.05, knows), breath: knows > 0.5 ? 0 : Math.sin(t * 2.6) }) });
    g.restore();
    const cat = u < np ? ['[ CAT,', 'PURRING ]'] : ['[ CAT, NOT', 'PURRING ]'];
    caption(g, FLATCAM, { t: cat, p: [-0.062, -0.462, 1], yaw: -0.12, h: u < np ? 0.036 : 0.042, ink: 9, depth: 0.012, mod: u < np ? MOD.purr(t) : (i) => ({ s: 1 + 0.16 * Math.exp(-(u - np) * 9) }), col: u < np ? '#ffe3b0' : P.white, name: u < np ? 'purring' : 'not purring' });
  });

  // 11 · the neighbor, from the slippers up
  shot('neighbor', 'laugh', (g, u, t) => {
    const up = go(u, 0.06, 0.66), FY = lerp(1236, 2176, up), br = Math.sin(t * 5.2) * (1 - 0.6 * go(u, 0.6, 1.8)), S = 8.5, X = 540, top = FY - 214 * S;
    g.fillStyle = LAND.wall; g.fillRect(0, 0, 1080, 1920); I.oval(g, 1140, top + 330, 420, 420, P.hot); g.fillStyle = LAND.dado; g.fillRect(0, FY - 90 * S, 1080, 1600); g.fillStyle = LAND.rail; g.fillRect(0, FY - 91.6 * S, 1080, 14);
    g.fillStyle = '#4a2010'; g.fillRect(X - 432, top - 40, 864, 3000); g.fillStyle = P.hot; g.fillRect(X + 418, top - 40, 14, 3000); g.fillStyle = '#c97a2c'; g.fillRect(X - 432, top - 40, 864, 14); g.fillStyle = '#04050a'; g.fillRect(X - 398, top, 796, 3000);
    leaf(g, [[X - 398, top], [X - 306, top + 60], [X - 306, FY - 50], [X - 398, FY - 20]], '5', { shade: 0.1, no: false }); g.save(); g.translate(X - 352, top + 190); g.scale(0.42, 1); g.rotate(0.3); title(g, '5', -36, 56, 150, '#ffd98f'); g.restore(); I.flat(g, [[X - 310, top + 58], [X - 302, top + 62], [X - 302, FY - 50], [X - 310, FY - 50]], '#e0694a'); steam(g, X + 40, FY - 40, t, { h: 1100, w: 80, a: 0.32 });
    I.flat(g, [[0, FY - 24], [1080, FY - 24], [1080, 3200], [0, 3200]], LAND.floor); g.fillStyle = '#7a3b18'; g.fillRect(0, FY - 24, 1080, 8); I.flat(g, [[X - 398, FY - 64], [X + 398, FY - 64], [X + 420, FY - 24], [X - 420, FY - 24]], '#2a120b'); I.oval(g, X, FY + 6, 300, 26, 'rgba(20,8,4,0.6)');
    g.save(); g.translate(X, FY); g.scale(S, S); OTHERS.neighbor(g, { t, breath: br, brush: lerp(1, 0.35, go(u, 0.42, 0.76)), look: [0.1, 0.55], brow: 1, mouth: 0.35 + 0.35 * Math.max(0, Math.sin(u * 13)) * go(u, 0.7, 0.8) * (1 - go(u, 1.3, 1.4)) + 0.15 * br, tilt: 0.05 * go(u, 0.66, 0.92) }); g.restore();
    const q = ['[ “WAS I', 'TOO LOUD?” ]']; if (u > 0.74) caption(g, FLATCAM, { t: q, p: [0.0, 0.575, 1], yaw: 0.1, h: 0.068, lead: 1.44, n: typed(u, 0.74, q, 42), ink: 11, depth: 0.024, name: 'was I too loud' });
  });

  // 12 · hers
  const HA = [0.0, 0.2, 0.39, 0.57, 1.02, 1.21, 1.395, 1.575, 1.755, 1.935];       // every "ha" is a step of the caption: sounds98.py has the same list
  shot('laugh', 'end', (g, u, t) => {
    const on = 0.74, L = go(u, on - 0.1, on + 0.3), n = HA.filter((h) => u >= on + h).length, J1 = Math.min(1, HA.reduce((a, h) => a + (u >= on + h ? Math.exp(-(u - on - h) * 11) * Math.sin(Math.min(1, (u - on - h) * 11) * Math.PI * 0.5) : 0), 0)), gasp = go(u, on + 0.7, on + 0.86) - go(u, on + 0.92, on + 1.02), big = go(u, on + 0.98, on + 1.14);
    const Q = 1 / 0.84; g.save(); g.translate(704 - 762 * Q, 1010 - 884 * Q); g.scale(Q, Q); landing2(g, { t, steam: 0.3 }); g.restore();
    // the neighbor has come out of his own black doorway, and stands behind her step
    I.oval(g, 292, 1698, 166, 16, 'rgba(42,16,8,0.55)'); g.save(); g.translate(292, 1690); g.scale(4.72, 4.72); OTHERS.neighbor(g, { t, breath: Math.sin(t * 3), brush: 0, look: [lerp(0.9, 0, go(u, on + 1.36, on + 1.5)), lerp(0.6, 0.15, go(u, on + 1.36, on + 1.5))], brow: 1 - 0.5 * L, mouth: 0.1, tilt: 0.08 }); g.restore();
    I.oval(g, 704, 1750, 320, 24, 'rgba(42,16,8,0.55)');
    g.save(); g.translate(704, 1010 + 7 * J1 - 8 * gasp);
    HER.holding(g, { lap: true, breath: 1.6 * J1 * L + 2.2 * gasp, low: 640, head: { a: lerp(-0.3, 0.05, L) + 0.03 * Math.sin(u * 7) * L, look: [lerp(-0.7, 0, L), -0.4 * (1 - L)], tip: lerp(0, -0.3, L) + 0.12 * J1 * L - 0.12 * gasp - 0.08 * big, laugh: go(u, on - 0.02, on + 0.2), open: 0.2 * L + 0.28 * J1 * L + 0.2 * big, smile: lerp(0.0, 1, go(u, 0.4, on)), lid: 1, brow: 3, glint: 0.5, bounce: 5 * J1 * L, rim2: '#7a3f1c' }, cat: PET({ turn: 0.1, alert: 0.3 * L, lid: 0.42, breath: 0, y: 664 }) });
    g.restore();
    // the glasses are still waiting, over her head this time; and she gives them something to write. The last word is late, like the other two
    const wait = { p: [0.15, 0.35, 1], h: 0.066 };
    if (u > 0.08 && u < on) { const br = go(u, 0.08, 0.22), cur = Math.floor((u - 0.08) * 4.2) % 2 === 0; caption(g, FLATCAM, { t: cur ? '[ ME, | ]' : '[ ME,   ]', ...wait, a: br, mod: (i, N) => ({ x: (i < 1 ? 1 : i > N - 2 ? -1 : 0) * 0.6 * (1 - br) }), ink: 12, depth: 0.022, name: 'me, waiting' }); }
    if (u >= on) {
      const SZ = [0.066, 0.068, 0.071, 0.075, 0.08, 0.09, 0.1, 0.107, 0.112, 0.115, 0.118], LD = HA[6], k = go(u, on + HA[n - 1], on + HA[n - 1] + 0.1), loud = u >= on + LD, h = lerp(SZ[n - 1], SZ[n], k) * (1 + 0.05 * J1), m = loud ? ['[ ME,', 'LAUGHING.', 'LOUDLY. ]'] : ['[ ME,', 'LAUGHING. ]'], ln = 1.32, y = keys(u, [[on, 0.36], [on + 1.0, 0.45], [on + LD - 0.02, 0.485], [on + LD + 0.14, 0.447]]);
      caption(g, FLATCAM, { t: m, p: [lerp(0.15, -0.022, go(u, on, on + 1.25)), y, 1], yaw: 0.05, h, lead: ln, n: loud ? 14 + typed(u, on + LD, '', 44) : 5 + typed(u, on, '', 40), mod: (i, N, ch, li) => ({ y: 0.09 * Math.sin(u * 15 + i * 0.9) * (0.35 + 0.65 * J1), r: 0.05 * Math.sin(u * 13 + i * 1.3), s: loud && li === 2 ? 1 + 0.35 * Math.exp(-Math.max(0, u - on - LD - 0.05) * 12) : 1 }), ink: 14, depth: h * 0.34, name: loud ? 'me, laughing, loudly' : 'me, laughing' });
    }
  });

  C.scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = C.canvas(root); },
    run(t, b, S) {
      const g = S.g; K.clear(g); I.seen.length = 0;
      const s = SHOTS.find((q) => t >= q.a - 1e-6 && t < q.b - 1e-6) || SHOTS[SHOTS.length - 1];
      s.fn(g, t - s.a, t);
    },
  });
  UI.endcard();
  C.start();
})();
