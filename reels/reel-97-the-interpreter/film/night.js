// night.js: her room. She stands behind the bed, facing us, as big as anybody; the door is behind her right shoulder, the window behind her left.
//   wall · window · door (shut, or open and full of lamplight) · blanket · the window seen close, with the men going home and the boy in front
(() => {
  const S = window.ST, K = window.CAST, V = window.WORLD, P = K.P, { sm, cv, oval, part, pin, clamp, lerp } = S;
  const FRAME = '#8a94ad', INKN = '#0b1225', LAMP = '#e0a03a';
  const FR = (h, Q, w, c, closed) => { S.satin(h, Q, w + 9, INKN, { w: 6, twist: 0, closed }); S.satin(h, Q, w, c, { w: 6, closed }); };
  function wall(g) {
    pin(g, part('n.wall', [-30, -20, 1110, 1400], (h) => {
      h.fillStyle = '#24152c'; h.fillRect(-30, -20, 1140, 1420); const r = S.rng(61), tone = (x) => S.mix('#2b1a34', '#5a3248', clamp((x + 100) / 1000));
      for (let x = -26; x < 1112; x += 8.2) { const board = ((x + 60) % 172) < 9, q = []; for (let y = -20; y <= 1400; y += 46) q.push([x + (r() - 0.5) * 1.2, y]); q.b = (board ? 0.45 : 1) * (0.94 + r() * 0.12); S.sew(h, [q], tone(x), { w: 8.6, twist: 0.42, sheen: 0.05, seed: Math.round(x) + 90, shadow: 0.6 }); }
    }, { shadow: 0 }));
  }
  // ---------------------------------------------------------------- the window over her left shoulder, a long way off
  const WIN = [[66, 716, 1], [66, 500], [108, 372], [232, 306], [356, 372], [398, 500], [398, 716, 1]];
  const HILL1 = [[40, 760, 1], [40, 606, 1], [130, 570], [240, 604], [330, 612], [430, 566, 1], [430, 760, 1]], HILL2 = [[40, 760, 1], [40, 676, 1], [170, 648], [300, 668], [430, 634, 1], [430, 760, 1]];
  const along = (P0, x) => { const Q = cv(P0.slice(1, -1)); for (let i = 1; i < Q.length; i++) if (Q[i][0] >= x) return lerp(Q[i - 1][1], Q[i][1], (x - Q[i - 1][0]) / Math.max(1e-6, Q[i][0] - Q[i - 1][0])); return Q[Q.length - 1][1]; };
  function window1(g, t) {
    pin(g, part('n.win', [30, 270, 440, 770], (h) => {
      const Q = sm(WIN); h.save(); S.trace(h, Q); h.clip(); S.under(h, Q, '#0c1530', 1); S.sew(h, S.laid(Q, { w: 7, ang: 0, seed: 12 }), '#13214a', { w: 7, sheen: 0.06 });
      for (const [x, y] of [[112, 430], [150, 386], [236, 352], [344, 474], [122, 520], [218, 470], [366, 430]]) V.star(h, x, y, 7);
      S.sew(h, S.rows(oval(296, 420, 30, 30), { w: 5.4 }), '#f3d58a', { w: 5.4 });
      for (const [P0, c, s] of [[HILL1, '#2b4a72', 3], [HILL2, '#35637c', 4]]) { const H = sm(P0); S.fillLaid(h, H, c, { w: 7, ang: -0.12, bars: 0, seed: s }); S.stem(h, cv(P0.slice(1, -1)), '#9fb4cf', { w: 5 }); }
      h.restore();
    }, { shadow: 0 }));
    g.save(); S.trace(g, sm(WIN)); g.clip();
    for (const [H, n, sp, v, c] of [[HILL1, 7, 62, 16, 1], [HILL2, 5, 88, 24, 1.3]]) for (let i = 0; i < n; i++) { const x = 30 + ((i * sp + t * v * (H === HILL1 ? -1 : 1)) % 420 + 420) % 420, y = along(H, x) - 12 * c - Math.abs(Math.sin(t * 5 + i)) * 2; g.fillStyle = 'rgba(255,214,120,0.24)'; g.beginPath(); g.arc(x, y, 13 * c, 0, S.TAU); g.fill(); S.knot(g, x, y, 5 * c, '#ffd66e'); }
    g.restore();
    pin(g, part('n.winf', [20, 270, 450, 770], (h) => { FR(h, sm(WIN), 18, FRAME, 1); FR(h, cv([[42, 724], [422, 724]]), 22, FRAME); }, { shadow: 0 }));
  }
  // ---------------------------------------------------------------- the door over her right shoulder
  const DOOR = [[566, 1300, 1], [566, 640], [590, 476], [672, 350], [800, 306], [928, 350], [1010, 476], [1034, 640], [1034, 1300, 1]];
  const inDoor = (g, fn) => { g.save(); S.trace(g, sm([[578, 1300, 1], [578, 640], [602, 482], [680, 362], [800, 320], [920, 362], [998, 482], [1022, 640], [1022, 1300, 1]])); g.clip(); fn(); g.restore(); };
  function door(g, q = {}) {
    pin(g, part('n.door' + (q.open ? 1 : 0), [530, 270, 1080, 1330], (h) => {
      const D = sm(DOOR);
      if (q.open) {
        S.fillLaid(h, D, LAMP, { w: 8.4, ang: 0, bars: 52, tack: 60, barC: '#eebb58', seed: 71 });
        const gl = h.createRadialGradient(800, 900, 40, 800, 900, 680); gl.addColorStop(0, 'rgba(255,232,150,0.55)'); gl.addColorStop(1, 'rgba(130,52,18,0.42)'); h.save(); S.trace(h, D); h.clip(); h.fillStyle = gl; h.fillRect(540, 280, 540, 1060); h.restore();
      } else {
        S.fillLaid(h, D, '#5a3a2c', { w: 9, ang: 1.5708, bars: 0, seed: 72, fold: (x) => (Math.abs(((x - 566) % 94) - 47) > 42 ? 0.55 : 1) });
        for (const y of [560, 1010]) { S.satin(h, cv([[572, y], [960, y]]), 26, P.ink, { w: 5, twist: 0 }); S.satin(h, cv([[572, y], [958, y]]), 17, '#8f97a5', { w: 5 }); }
        S.satin(h, oval(630, 800, 24, 28, 0, 30), 11, P.ink, { w: 5, closed: true, twist: 0 }); S.satin(h, oval(630, 800, 24, 28, 0, 30), 6, '#c9ced6', { w: 4.6, closed: true });
      }
      FR(h, cv(DOOR), 26, FRAME);
    }, { shadow: 0 }));
  }
  // the lamplight that falls into the room when it opens. k 0..1
  function glow(g, k) {
    if (k <= 0) return; g.save(); g.globalCompositeOperation = 'soft-light'; const gr = g.createRadialGradient(800, 860, 120, 800, 860, 900); gr.addColorStop(0, `rgba(255,206,110,${0.85 * k})`); gr.addColorStop(0.5, `rgba(255,170,70,${0.42 * k})`); gr.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); g.restore();
  }
  // ---------------------------------------------------------------- the bed: a teal blanket right across, where the words go
  function blanket(g, y0 = 1296) {
    pin(g, part('n.blanket', [-40, 1270, 1120, 1960], (h) => {
      const Q = sm([[-30, 1300, 1], [300, 1292], [620, 1302], [1110, 1294, 1], [1110, 1950, 1], [-30, 1950, 1]]);
      S.fillLaid(h, Q, '#1f4e57', { w: 9, ang: 1.5708, bars: 0, seed: 7, sheen: 0.12, fold: (x) => 1 + 0.1 * Math.sin(x / 47) + 0.06 * Math.sin(x / 19) });
      for (const [y, c, w] of [[1322, '#3b8088', 9], [1560, '#3b8088', 9], [1584, '#c78a2a', 6], [1608, '#3b8088', 9]]) S.stem(h, cv([[-30, y], [300, y - 6], [620, y + 3], [1110, y - 4]]), c, { w });
      S.outline(h, Q, P.ink, { w: 7 });
    }, { blur: 9, sh: 0.55 }), { y: y0 - 1296 });
  }
  // things she's throwing into the bag, each cut from its own cloth: 0 boot, 1 gown, 2 jug, 3 scroll, 4 stocking, 5 loaf
  const ITEMS = [
    (h, F) => { F([[-30, -58, 1], [16, -60, 1], [18, -8], [54, 8], [60, 34, 1], [-28, 36, 1]], '#6b3f2a'); S.stem(h, cv([[-28, -40], [16, -42]]), P.ink, { w: 4 }); S.stem(h, cv([[-26, 26], [58, 24]]), P.ink, { w: 4 }); },
    (h, F) => { F([[-70, -20], [-30, -42], [20, -34], [66, -46], [80, -8], [50, 30], [0, 22], [-52, 36], [-82, 10]], '#c9705c'); for (const p of [[[-60, -8], [-20, -18], [30, -10], [70, -22]], [[-60, 14], [-10, 4], [50, 12]]]) S.stem(h, cv(p), '#8f4535', { w: 5 }); },
    (h, F) => { S.satin(h, cv([[34, -30], [66, -24], [64, 18], [36, 24]]), 15, P.ink, { w: 5, twist: 0 }); S.satin(h, cv([[34, -30], [66, -24], [64, 18], [36, 24]]), 8, '#8fa3b4', { w: 5 }); F([[-20, -62, 1], [24, -62, 1], [20, -40], [44, -8], [36, 46], [-34, 46], [-42, -8], [-18, -40]], '#8fa3b4'); S.stem(h, cv([[-38, 0], [0, 6], [42, 0]]), '#e6ebf0', { w: 5 }); },
    (h, F) => { F([[-62, -17], [60, -20], [66, 0], [60, 18], [-62, 20], [-68, 0]], '#e9dcbc'); S.satin(h, cv([[-6, -20], [-4, 20]]), 13, P.red, { w: 5 }); for (const x of [-62, 60]) S.stem(h, oval(x, 0, 8, 17, 0, 24), P.ink, { w: 3.6, closed: true }); },
    (h, F) => { F([[-18, -64, 1], [20, -64, 1], [20, 10], [50, 28], [46, 50], [6, 52], [-18, 26]], '#3f8a86'); for (const y of [-46, -26, -6]) S.satin(h, cv([[-16, y], [19, y]]), 8, '#e9dcbc', { w: 4.4 }); },
    (h, F) => { F([[-62, 18], [-56, -18], [-10, -36], [44, -24], [64, 6], [48, 28], [-40, 32]], '#c98b46'); for (const x of [-30, 0, 30]) S.stem(h, cv([[x - 8, -22], [x + 8, -4]]), '#7d4f22', { w: 5 }); },
  ];
  function item(g, i, q) { pin(g, part('n.item' + i, [-104, -90, 104, 80], (h) => ITEMS[i](h, (p, c) => { const Q = sm(p); S.fillRows(h, Q, c, { w: 6, seed: i + 2 }); S.outline(h, Q, P.ink, { w: 5.4 }); }), { px: 0, py: 0 }), q); }

  // ================================================================ the window close to: the men going home, and the boy at the front of them
  const BIGW = [[52, 1180, 1], [52, 610], [96, 420], [200, 316], [350, 280], [500, 316], [604, 420], [648, 610], [648, 1180, 1]];
  const FAR = [[20, 1240, 1], [20, 760, 1], [150, 700], [330, 752], [480, 742], [690, 682, 1], [690, 1240, 1]], NEAR = [[20, 1240, 1], [20, 930, 1], [200, 878], [420, 916], [690, 868, 1], [690, 1240, 1]];
  // q.boy: the boy's pose and place (see WORLD.boy); q.march: seconds the line has walked
  function window2(g, q = {}) {
    g.save(); S.trace(g, sm(BIGW)); g.clip();
    pin(g, part('n.w2', [20, 250, 690, 1250], (h) => {
      const r = S.rng(33); for (let y = 250; y < 1000; y += 7.8) { const q0 = []; for (let x = 10; x <= 700; x += 42) q0.push([x, y + Math.sin(x / 120 + y / 80) * 3]); q0.b = 0.95 + r() * 0.1; S.sew(h, [q0], S.mix('#0f1a3a', '#2c4a86', clamp((y - 250) / 560)), { w: 8.4, twist: 0.4, sheen: 0.06, seed: Math.round(y), shadow: 0.6 }); }
      for (const [x, y] of [[132, 470], [200, 400], [262, 520], [120, 600], [330, 360], [552, 520], [590, 610], [300, 620], [470, 640]]) V.star(h, x, y, 9, 3.4);
      const M = oval(462, 470, 62, 62, 0, 60); S.fillRows(h, M, '#efc66a', { w: 7 }); S.outline(h, M, '#a8651b', { w: 5.4 }); for (const [x, y, k] of [[440, 450, 11], [484, 486, 14], [468, 440, 7]]) S.fillRows(h, oval(x, y, k, k * 0.9, 0, 18), '#cf9c3f', { w: 4.6 });
      for (const [P0, c, e, s] of [[FAR, '#27466e', '#8aa3c4', 3], [NEAR, '#2c5f74', '#9cc0cc', 4]]) { const Q = sm(P0); S.fillLaid(h, Q, c, { w: 8, ang: -0.1, bars: 80, tack: 200, barC: S.lit(S.hex(c), 1.12), seed: s, sheen: 0.06 }); S.stem(h, cv(P0.slice(1, -1)), e, { w: 6 }); }
    }, { shadow: 0 }));
    const m = q.march || 0;
    for (let i = 0; i < 6; i++) { const x = 40 + (((i * 118 - m * 26) % 708) + 708) % 708 - 20; V.soldier(g, { side: 'r', x, y: along(FAR, clamp(x, 21, 688)) + 4, k: 0.66, face: 'side', spear: 'none', flip: 1, walk: m * 1.4 + i * 0.37, hair: i % 3, arm: [22, -56], hold: (h, a, b) => V.lantern(h, a + 6, b + 14, 0.9) }); }
    // his own men on the near path, going home, a lantern each; the boy is one of them
    const walk = m * 1.55, lamp = (h, a, b) => { h.save(); const gl = h.createRadialGradient(a + 14, b + 40, 4, a + 14, b + 40, 92); gl.addColorStop(0, 'rgba(255,206,100,0.7)'); gl.addColorStop(1, 'rgba(255,190,80,0)'); h.fillStyle = gl; h.fillRect(a - 80, b - 54, 188, 188); h.restore(); pin(h, part('n.lamp', [-40, -10, 40, 130], (z) => V.boxLamp(z, 0, 0, 1.7, true), { shadow: 0, px: 0, py: 0 }), { x: a + 14, y: b - 2, r: Math.sin(walk * 6.28) * 0.08 }); };
    const X = (i) => (q.x0 ?? 250) + m * 44 + i * 206;
    for (const [i, k, hair] of [[2, 3.2, 1], [1, 3.35, 2], [-1, 3.25, 1], [-2, 3.3, 0]]) { const x = X(i) + (i < 0 ? -14 : 0); if (x > -120 && x < 800) V.soldier(g, { side: 'b', x, y: 1174, k, w: 7, res: 1.2, face: 'side', spear: 'none', walk: walk + i * 0.31, hair, arm: i % 2 ? [22, -58] : [16, -44], hold: i % 2 ? lamp : null }); }
    if (q.boy) V.boyWalk(g, { side: 'b', x: X(0) + (q.boy.dx || 0), y: 1176, k: 0.37, ph: walk * 1.35, ...q.boy });
    g.restore();
    pin(g, part('n.w2f', [0, 240, 700, 1260], (h) => { FR(h, sm(BIGW), 26, FRAME, 1); FR(h, cv([[16, 1196], [684, 1196]]), 34, FRAME); }, { sh: 0.4 }));
  }
  window.NIGHT = { wall, window1, window2, door, inDoor, glow, blanket, item, DOOR, along };
})();
