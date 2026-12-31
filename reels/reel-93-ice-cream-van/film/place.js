// Reel 93 · the places, in the same cut lino. Cards that stand in the world are in millimetres unless they say so.
(() => {
  const { TAU, clamp, lerp, mix2, sstep, hash, spl, blob, ell, rr, tube, gouge, PAPER, INK } = P;
  const { word } = W;
  // Two looks. 'candy': the fair as you see it, once we know who you are. 'crime': the same fair before that, under a lower, harder sun: a deep plain
  // sky, the big wheel and the tents standing dark against it, raspberry for pink, and a real shadow under the awning
  const CANDY = { SKY: '#2fb3e8', RAY: '#57c5f0', RAY2: '#8bdaf6', HAZE: '#c9effb', PINK: '#ff5d8f', PINKD: '#cf2f68', PINKL: '#ff9dbb', TEAL: '#14b8ac', TEALD: '#0a7c78', RED: '#e8352e', REDD: '#a71c2c', SUN: '#ffc21a', GRASS: '#7ccb3e', GRASSD: '#4f9f2a', GRASSL: '#a9e06a', PATH: '#f8dca4', PATHD: '#e0b878' };
  const CRIME = { SKY: '#2a90f4', RAY: '#2a90f4', RAY2: '#6fbcff', HAZE: '#4f93c8', PINK: '#ea3f79', PINKD: '#9a1d52', PINKL: '#ff86a9', TEAL: '#12807e', TEALD: '#0a4f56', RED: '#d92b28', REDD: '#8e1626', SUN: '#f7b21a', GRASS: '#5c9f33', GRASSD: '#35701f', GRASSL: '#86bf4a', PATH: '#ecbf7c', PATHD: '#c28c4c' };
  const SIL = '#1a6cc4', DUSK = 'rgba(46,20,62,0.46)';
  let SKY = CANDY.SKY, RAY = CANDY.RAY, RAY2 = CANDY.RAY2, HAZE = CANDY.HAZE, PINK = CANDY.PINK, PINKD = CANDY.PINKD, PINKL = CANDY.PINKL, TEAL = CANDY.TEAL, TEALD = CANDY.TEALD, RED = CANDY.RED, REDD = CANDY.REDD, SUN = CANDY.SUN, GRASS = CANDY.GRASS, GRASSD = CANDY.GRASSD, GRASSL = CANDY.GRASSL, PATH = CANDY.PATH, PATHD = CANDY.PATHD, crime = false;
  function look(name) { crime = name === 'crime'; const L = crime ? CRIME : CANDY; ({ SKY, RAY, RAY2, HAZE, PINK, PINKD, PINKL, TEAL, TEALD, RED, REDD, SUN, GRASS, GRASSD, GRASSL, PATH, PATHD } = L); Object.assign(window.F, L, { crime }); W.crime = crime; }
  // things a long way off: in the crime look they're one dark shape against the sky
  const farOff = (fn) => (G, ...a) => { const m = G.mono; if (crime && !m) G.mono = SIL; fn(G, ...a); G.mono = m; };
  // a hard-edged shadow laid over what's there
  function dusk(G, pts, col) { const g = G.g; g.save(); g.globalCompositeOperation = 'multiply'; G.fill(pts, col || DUSK); g.restore(); return G; }
  // the crime look's sky has one lighter band low down, its top edge cut with the gouge
  const lowSky = (y) => { const e = []; for (let i = 0; i <= 26; i++) e.push([-60 + i * 48, y + 10 * hash(i * 5)]); return P.comb(e, [[1250, 2140], [-60, 2140]], { L: 26, gap: 17, dir: 1, seed: 401 }); };

  // ------------------------------------------------------------------ the sky: a poster's sunburst, cut by hand. (cx, cy): where the rays meet
  function sky(G, cx, cy, o = {}) {
    const g = G.g; g.fillStyle = o.c || SKY; g.fillRect(-400, -60, 1900, 2200);
    if (crime) { G.save().reset().fill(lowSky(o.low ?? cy - 330), RAY2).restore(); return; }
    const n = o.n ?? 17, a0 = o.a0 ?? 0.06, L = o.L ?? 2300, list = [], thin = [];
    for (let i = 0; i < n; i++) {
      const a = a0 + (i + 0.5) / n * TAU, w = TAU / n * (0.30 + 0.12 * hash(i * 7 + 3)), r0 = 190 + 150 * hash(i * 11), m = 0.55 + 0.2 * hash(i * 5);
      const pt = (r, b) => [cx + Math.cos(b) * r, cy + Math.sin(b) * r];
      list.push([pt(r0, a), pt(r0 + 90, a - w * 0.55), pt(L * m, a - w * 0.72), pt(L, a - w * 0.66), pt(L, a + w * 0.7), pt(L * m, a + w * 0.66), pt(r0 + 120, a + w * 0.5)]);
      for (let k = 0; k < 2; k++) { const b = a + TAU / n * (0.42 + 0.16 * k), r = 430 + 760 * hash(i * 31 + k * 7), l = 260 + 420 * hash(i * 17 + k); thin.push(gouge(cx + Math.cos(b) * (r + l / 2), cy + Math.sin(b) * (r + l / 2), l, b, 10 + 9 * hash(i + k * 3))); }
    }
    G.save().reset().fills(list, o.r || RAY).fills(thin, o.r || RAY).restore();
  }
  function cloud(G, x, y, k, seed = 1) {              // in screen pixels: paper cream, its underside cut with rows
    if (crime) return;
    G.save().move(x, y).scl(k); const c = spl([[-150, 34, 1], [-164, 6], [-126, -20], [-96, -18], [-76, -58], [-24, -72], [18, -44], [52, -60], [98, -42], [108, -10], [148, -4], [158, 34, 1]], true);
    G.fill(c, '#fffaf0'); G.clip(c, () => { const l = []; for (let i = 0; i < 16; i++) l.push([-130 + i * 18 + 10 * hash(i + seed), 24 - 15 * hash(i * 3 + seed), 34 + 26 * hash(i * 7 + seed), 0.02, 5]); G.cuts(null, l, RAY2); }); G.restore();
  }
  // the ground out to the horizon, with rows of cuts that lie flat. o.path: a pale path instead of grass under us
  function ground(G, cam, o = {}) {
    const g = G.g, h = cam.horizon; g.fillStyle = o.c || GRASS; g.fillRect(-60, h, 1200, 2100);
    g.fillStyle = o.far || GRASSD; g.fillRect(-60, h - 3, 1200, 9);
    const cuts = (col, n, seed, x0, x1) => { const list = []; for (let i = 0; i < n; i++) { const z = 1.1 + 13 * Math.pow(hash(i * 13 + seed), 1.7), x = lerp(x0, x1, hash(i * 29 + seed)) * (0.5 + z * 0.35), l = 0.10 + 0.16 * hash(i + seed); const a = cam.to(x, 0, z), b = cam.to(x + l, 0, z); if (a[1] < 2000 && b[0] > -80 && a[0] < 1160) list.push(gouge((a[0] + b[0]) / 2, a[1], Math.abs(b[0] - a[0]), 0, Math.min(16, 34 / z))); } G.save().reset().fills(list, col).restore(); };
    if (o.path !== false) { G.fill3(cam, [[-0.9, 0, 0.55], [1.5, 0, 0.55], [2.6, 0, 30], [1.4, 0, 30]], PATH); cuts(PATHD, 46, 5, -0.7, 1.4); }
    cuts(GRASSD, 70, 91, -4.4, 4.4); cuts(GRASSL, 44, 191, -4.4, 4.4);
  }

  // ------------------------------------------------------------------ the fair, far off. Each is a card in centimetres, its foot on the ground
  const wheel = farOff(function (G, o = {}) {                          // the big wheel: 18 m high
    const c = [0, -960], R = 800, n = 12, a0 = o.a ?? 0;
    for (const s of [-1, 1]) G.fill(tube([[s * 380, 0], c], [60, 34]).outline(), '#fff3dc').fill(tube([[s * 380, 0], c], [22, 12]).outline(), RED);
    G.fills([ell(...c, R, R, 0, 0, TAU, 60), ell(...c, R - 34, R - 34, 0, 0, TAU, 60).reverse()], '#fff3dc', 'evenodd').fills([ell(...c, R * 0.66, R * 0.66), ell(...c, R * 0.66 - 24, R * 0.66 - 24).reverse()], SUN, 'evenodd');
    for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; G.line([[c[0], c[1]], [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R]], 15, '#fff3dc', { t0: 0, t1: 0, n: 2 }); }
    for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, x = c[0] + Math.cos(a) * R, y = c[1] + Math.sin(a) * R, col = [RED, SUN, TEAL, PINK][i % 4]; G.save().move(x, y).fill(spl([[-88, 26, 1], [0, 10], [88, 26, 1], [66, 116], [0, 140], [-66, 116]], true), col).fill(spl([[-100, 20, 1], [0, -56], [100, 20, 1], [0, 2]], true), '#fff3dc').restore(); }
    G.fill(ell(...c, 74, 74), RED).fill(ell(...c, 40, 40), SUN);
  });
  const helter = farOff(function (G) {                                 // a helter-skelter: 11 m
    const b = spl([[-230, 0, 1], [-140, -900, 1], [140, -900, 1], [230, 0, 1]], true); G.fill(b, '#fff3dc');
    G.clip(b, () => { for (let i = 0; i < 7; i++) G.fill([[-260, -60 - i * 150], [260, -140 - i * 150], [260, -70 - i * 150], [-260, 10 - i * 150]], i % 2 ? SUN : RED); G.fill([[90, 0], [60, -900], [240, -900], [240, 0]], 'rgba(44,22,56,0.16)'); });
    G.fill(spl([[-176, -890, 1], [0, -1180, 1], [176, -890, 1], [0, -850]], true), TEAL).fill(spl([[0, -1180, 1], [176, -890, 1], [60, -862, 1]], true), TEALD).fill([[0, -1180], [0, -1290], [96, -1255], [0, -1220]], RED);
  });
  const tent = farOff(function (G, c, w = 520, h = 330) {              // a stall or a small top, scalloped
    const r = -h, e = w / 2; for (let i = 0; i < 6; i++) G.fill([[-e + w * i / 6, -4], [-e + w * (i + 1) / 6, -4], [-e + w * (i + 1) / 6, r * 0.62], [-e + w * i / 6, r * 0.62]], i % 2 ? '#fff3dc' : c);
    for (let i = 0; i < 6; i++) G.fill([[-e * 1.12 + w * 1.12 * i / 6, r * 0.58], [-e * 1.12 + w * 1.12 * (i + 1) / 6, r * 0.58], [lerp(-14, 14, (i + 1) / 6), r * 1.24], [lerp(-14, 14, i / 6), r * 1.24]], i % 2 ? '#fff3dc' : c);
    for (let i = 0; i < 6; i++) { const x0 = -e * 1.12 + w * 1.12 * i / 6, x1 = x0 + w * 1.12 / 6; G.fill(spl([[x0, r * 0.6, 1], [x1, r * 0.6, 1], [x1, r * 0.52], [(x0 + x1) / 2, r * 0.44], [x0, r * 0.52]], true), i % 2 ? '#fff3dc' : c); }
    G.fill([[0, r * 1.24], [0, r * 1.5], [70, r * 1.42], [0, r * 1.34]], SUN);
  });
  function tree(G, k = 1) { G.save().scl(k).fill(tube([[0, 0], [4, -200]], [34, 24]).outline(), '#7a3a17'); const c = blob([0, -520], [120, -480], [180, -370], [150, -240], [40, -190], [-70, -190], [-170, -250], [-180, -380], [-110, -490]); G.fill(c, '#2f9a48').shade(c, spl([[50, -540], [70, -380], [40, -180]]), [[260, -180], [260, -540]], '#1c6e35', { L: 40, gap: 26, dir: 1, seed: 201 }).cuts(c, [[-90, -420, 80, -0.8, 14], [-40, -340, 70, -0.7, 12]], '#63cf7a').restore(); }
  // strings of bunting, pinned in the world: from [X, Y, Z] to [X, Y, Z], sagging
  function bunting(G, cam, A, B, sag, n, seed = 0) {
    if (crime && !G.mono) { G.mono = SIL; bunting(G, cam, A, B, sag, n, seed); G.mono = null; return; }
    const cols = [RED, SUN, '#fff3dc', TEAL, PINK], pt = (u) => { const X = lerp(A[0], B[0], u), Z = lerp(A[2], B[2], u), Y = lerp(A[1], B[1], u) - sag * 4 * u * (1 - u); return cam.to(X, Y, Z); };
    const L = []; for (let i = 0; i <= 30; i++) L.push(pt(i / 30)); G.save().reset().line(L, 5, INK, { t0: 0, t1: 0, n: 30 });
    for (let i = 0; i < n; i++) { const u = (i + 0.2) / n, v = (i + 0.78) / n, a = pt(u), b = pt(v), m = pt((u + v) / 2), h = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.25; const dx = (b[0] - a[0]), dy = (b[1] - a[1]), d = Math.hypot(dx, dy) || 1; G.fill([[a[0], a[1]], [b[0], b[1]], [m[0] - dy / d * h * 0.2, m[1] + h]], cols[(i + seed) % 5]); } G.restore();
  }
  // the board that measures children. mm; its line is at 1200. o.k tilts nothing
  function giraffe(G) {
    const Y = '#ffc21a', D = '#d98a00', B = '#9c4a16';
    G.fill(rr(-150, -60, 300, 60, 10), '#7a3a17');
    const n = spl([[-96, -50, 1], [-104, -500], [-70, -1000], [-60, -1560], [-108, -1640], [-190, -1660], [-214, -1720], [-196, -1790], [-110, -1830], [-60, -1870], [10, -1850], [44, -1760], [56, -1500], [76, -1000], [110, -500], [104, -50, 1]], true);
    G.block(n, Y, { edge: 4 }).shade(n, spl([[10, -1860], [16, -1400], [30, -900], [48, -50]]), [[260, -50], [260, -1860]], D, { L: 34, gap: 24, dir: 1, seed: 211 });
    G.clip(n, () => { for (const [x, y, r] of [[-20, -1420, 38], [30, -1300, 30], [-40, -1040, 40], [44, -960, 34], [-60, -700, 44], [40, -640, 40], [-40, -440, 46], [60, -330, 42], [-56, -190, 44], [10, -1600, 30]]) G.fill(blob([x - r, y], [x - r * 0.3, y - r], [x + r, y - r * 0.4], [x + r * 0.7, y + r * 0.8], [x - r * 0.5, y + r * 0.8]), B); });
    for (const x of [-52, 4]) G.fill(tube([[x, -1850], [x + 6, -1940]], 16).outline(), B).fill(ell(x + 6, -1946, 17, 17), B);
    G.fill(ell(-96, -1764, 17, 20), '#fffaf0').fill(ell(-101, -1762, 9, 12), INK).line(spl([[-196, -1700], [-160, -1690], [-130, -1700]]), 9, INK).fill(ell(-190, -1748, 6, 5), INK).fill(spl([[20, -1810, 1], [86, -1840], [96, -1800], [44, -1776, 1]], true), Y);
    // the arm: the line you have to reach
    G.block(rr(-560, -1420, 470, 170, 14), '#fff3dc', { edge: 3 }).fill(rr(-560, -1226, 640, 28, 6), RED).fill([[-560, -1212], [-500, -1256], [-500, -1168]], RED);
    word(G, 'YOU MUST BE', -325, -1352, 78, INK, { fit: 430 }); word(G, 'THIS TALL', -325, -1272, 88, RED, { fit: 430 });
  }

  // ------------------------------------------------------------------ the van, from your place in front of its hatch. It stands at z = 1.25 m; the
  // counter's edge comes out to z = 1.02. Its top is 1.28 m up, over your head. H: the hatch, in mm on the van's side
  const H = { x0: -470, x1: 730, top: -1860, bot: -1280 }, VZ = 1.25, LZ = 1.02;
  function van(G, cam, o = {}) {
    const V = (fn) => { G.save().stand(cam, 0, 0, VZ, 0.001); fn(); G.restore(); };
    V(() => {
      const body = spl([[-640, 40, 1], [-640, -1700], [-610, -1950], [-470, -2070, 1], [2300, -2070, 1], [2300, 40, 1]], true, 0.35);
      G.block(body, PINK, { edge: 7 });
      G.fill(spl([[-624, -1890, 1], [-590, -2000], [-470, -2070, 1], [2300, -2070, 1], [2300, -1900, 1]], true, 0.35), PAPER);
      // cut lines along the flank, a cream flourish either side of the ribbon, the darker skirt
      G.clip(body, () => {
        const l = []; for (let i = 0; i < 26; i++) l.push([-560 + hash(i * 3) * 2100, -300 - hash(i * 7) * 720, 150 + hash(i) * 240, 0.02 * (hash(i * 5) - 0.5), 13]); G.cuts(null, l, PINKL);
        G.fill([[-700, -250], [2300, -250], [2300, 60], [-700, 60]], PINKD);
        if (o.ribbon !== false) for (const s of [-1, 1]) { G.save().move(130 + s * 470, -1048).scl(s, 1).line(spl([[0, 20], [90, -46], [180, 0], [150, 70], [96, 44], [118, 8]]), 26, PAPER, { t0: 0.2, t1: 0.35 }).line(spl([[10, 40], [80, 96], [168, 100]]), 18, PAPER, { t0: 0.2, t1: 0.7 }).restore(); }
      });
      // inside: turquoise, a shelf of cones, the swirl machine
      const hole = rr(H.x0, H.top, H.x1 - H.x0, H.bot - H.top, 34);
      G.fill(rr(H.x0 - 26, H.top - 26, H.x1 - H.x0 + 52, H.bot - H.top + 60, 50), PAPER).fill(hole, TEALD);
    });
    if ((o.shut ?? 0) < 1) {
      G.save().stand(cam, 0, 0, VZ, 0.001); const hole = rr(H.x0, H.top, H.x1 - H.x0, H.bot - H.top + 40, 34);
      G.clip(hole, () => {
        G.save().stand(cam, 0, 0, 2.3, 0.001); G.fill(rr(-1200, -2700, 2600, 1500), TEAL);
        for (let i = 0; i < 9; i++) G.line([[-1150 + i * 290, -2700], [-1150 + i * 290, -1300]], 9, TEALD, { t0: 0, t1: 0, n: 2 });
        G.fill(rr(-1200, -2330, 2600, 34), PAPER); for (let i = 0; i < 9; i++) { const x = -1000 + i * 210; G.fill([[x, -2560], [x + 120, -2560], [x + 60, -2334]], i % 2 ? '#e8a650' : '#f7c77d').fill(rr(x - 8, -2580, 136, 34, 9), '#b8701f'); }
        G.restore();
        // the machine and, propped on it, his phone with the match on
        G.save().stand(cam, 0.62, 0, 2.0, 0.001); G.block(rr(-170, -2300, 380, 900, 30), PAPER, { edge: 0 }).fill(rr(60, -2300, 150, 900, 20), '#d6c3e6');
        G.fill(rr(-60, -2060, 110, 60, 10), INK).fill([[-30, -2000], [20, -2000], [6, -1930], [-16, -1930]], INK); G.restore();
        G.save().stand(cam, -0.215, 0, 1.92, 0.001).move(0, -1836).scl(1.16); W.seller(G, { bob: o.bob ?? 0 }); G.restore();
        G.save().stand(cam, 0.60, 0, 1.86, 0.001).move(0, -1905).rot(0.05); G.fill(rr(-62, -120, 124, 214, 16), INK).fill(rr(-52, -108, 104, 190, 8), '#4fae4a').line([[-52, -14], [52, -14]], 6, PAPER, { t0: 0, t1: 0 }).fills([ell(0, -14, 24, 24), ell(0, -14, 18, 18).reverse()], PAPER, 'evenodd').fill(ell(14 + 20 * Math.sin((o.t ?? 0) * 5), 30, 9, 9), PAPER); G.restore();
      });
      G.restore();
    }
    // the counter: you see its edge and its underside, never its top
    const X0 = (H.x0 - 70) / 1000, X1 = (H.x1 + 70) / 1000;
    G.fill3(cam, [[X0, 1.215, LZ], [X1, 1.215, LZ], [X1, 1.215, VZ], [X0, 1.215, VZ]], PINKD);
    if (o.on) o.on();
    G.fill3(cam, [[X0, 1.283, LZ], [X1, 1.283, LZ], [X1, 1.212, LZ], [X0, 1.212, LZ]], PAPER);
    G.save().stand(cam, 0, 0, LZ, 0.001); const l = []; for (let i = 0; i < 9; i++) l.push([X0 * 1000 + 90 + i * 150, -1236, 90, 0, 9]); G.cuts(null, l, '#e6c898'); G.restore();
    // the shutter, coming down between the counter and us
    if (o.shut) V(() => { const y1 = lerp(H.top, H.bot + 20, o.shut); G.clip(rr(H.x0 - 10, H.top - 10, H.x1 - H.x0 + 20, H.bot - H.top + 40, 20), () => { G.fill([[H.x0 - 20, H.top - 30], [H.x1 + 20, H.top - 30], [H.x1 + 20, y1], [H.x0 - 20, y1]], '#ffd7e4'); const off = y1 - H.top; for (let y = H.top - 700 + (off % 70); y < y1; y += 70) G.fill([[H.x0 - 20, y], [H.x1 + 20, y], [H.x1 + 20, y + 12], [H.x0 - 20, y + 12]], '#e79ab5'); G.fill([[H.x0 - 20, y1 - 26], [H.x1 + 20, y1 - 26], [H.x1 + 20, y1], [H.x0 - 20, y1]], PINKD); const ym = y1 - 270; if (o.sign !== false) { G.save().move(112, ym + 10).rot(-0.05); G.block(rr(-230, -78, 460, 156, 18), RED, { edge: 6 }); word(G, 'CLOSED', 0, 54, 156, PAPER, { fit: 410 }); G.restore(); } if (o.poster) { G.save().move(H.x0 + 210, H.top + 268 + y1 - H.bot - 20).scl(0.86); o.poster(); G.restore(); } }); });
    if (crime) V(() => {
      // the awning throws a scalloped shadow down and to the right, over the hatch and what's in it; the counter throws one down the flank
      const n = 14, x0 = H.x0 - 60, w = (H.x1 - H.x0 + 120) / n, dx = 74, dy = 300, e = [[x0 - 30, -1960]]; for (let i = 0; i < n; i++) { const x = x0 + dx + i * w; e.push([x, -1870 + dy], [x + w * 0.25, -1838 + dy], [x + w / 2, -1826 + dy], [x + w * 0.75, -1838 + dy], [x + w, -1870 + dy]); } e.push([x0 + n * w + dx + 300, -1870 + dy], [x0 + n * w + dx + 300, -1960]); dusk(G, e);
      dusk(G, [[x0 - 14, -1214], [H.x1 + 420, -1214], [H.x1 + 420, -1150], [H.x1 + 150, -1112], [x0 + 60, -1112]], 'rgba(46,20,62,0.40)');
    });
    // the striped pelmet over the hatch, and the ribbon under the counter
    V(() => {
      const n = 14, x0 = H.x0 - 60, w = (H.x1 - H.x0 + 120) / n; for (let i = 0; i < n; i++) { const x = x0 + i * w; G.fill(spl([[x, -1992, 1], [x + w, -1992, 1], [x + w, -1870], [x + w / 2, -1826], [x, -1870]], true), i % 2 ? PAPER : RED); if (i % 2 === 0) G.cuts(null, [[x + w * 0.3, -1930, 80, 1.57, 10]], '#ff7a6b'); }
      G.fill(rr(x0 - 8, -2012, w * n + 16, 34, 8), SUN).fill(rr(x0 - 8, -1988, w * n + 16, 10, 5), '#d98a00');
      if (o.ribbon !== false) { G.save().move(0, -58); const c = 130; for (const s of [-1, 1]) G.fill([[c + s * 400, -1086], [c + s * 530, -1070], [c + s * 480, -1000], [c + s * 530, -930], [c + s * 392, -944]], '#e6c898');
        G.block(spl([[c - 430, -1104, 1], [c, -1130], [c + 430, -1104, 1], [c + 430, -950, 1], [c, -976], [c - 430, -950, 1]], true), PAPER, { edge: 0 }); word(G, 'ICE CREAM', c, -985, 150, INK, { fit: 760 }); G.restore(); }
    });
  }
  // where a thing on the counter stands: a card at depth z whose foot is on the counter's top
  function onCounter(G, cam, X, z, fn) { G.save().stand(cam, X, 1.283, z, 0.001); fn(); G.restore(); }

  window.F = { SKY, RAY, RAY2, HAZE, PINK, PINKD, PINKL, TEAL, TEALD, RED, REDD, SUN, GRASS, GRASSD, GRASSL, PATH, PATHD, H, VZ, LZ, look, dusk, sky, cloud, ground, wheel, helter, tent, tree, bunting, giraffe, van, onCounter };
})();
