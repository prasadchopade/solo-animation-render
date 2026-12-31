// sets.js: the places. Each is painted once at load (a plate), in ink on paper: big flat shapes, one light, a printed screen where the light gives out.
(() => {
  const P = window.PAINT, { mix } = P, { N, sh, poly, curve, head, bust, arm } = window.FIG, NT = window.NIGHT, { INK, pool, pools } = NT, B = window.BODY, { path } = B, { mulberry32, lerp, clamp } = window.C;
  const W = 1080, H = 1920, plate = (f, clear) => { const c = P.mk(W, H), q = P.ctx(c); if (!clear) { q.fillStyle = N.night; q.fillRect(0, 0, W, H); } q.lineCap = 'round'; q.lineJoin = 'round'; f(q); return c; };
  const rect = (q, c, x, y, w, h) => { q.fillStyle = c; q.fillRect(x, y, w, h); };
  const T = (q, s, x, y, size, col, o = {}) => { q.save(); q.font = `${o.w || 800} condensed ${size}px Brico`; q.letterSpacing = (o.ls ?? 0) + 'px'; q.fillStyle = col; q.textAlign = o.align || 'left'; q.translate(x, y); q.rotate((o.r || 0) * Math.PI / 180); q.fillText(s, 0, 0); q.restore(); };

  // ------------------------------------------------------------------ one bench: at the station in 1966, and in the garden today
  function bench(g, y = 1299, o = {}) {
    const x0 = o.x0 ?? 100, x1 = o.x1 ?? 980, k = o.k ?? 0, D = mix('#0b1318', '#33454f', k), L = mix('#4c5f69', N.slate, k), F = o.floor ?? y + 232;
    for (const x of [x0 + 62, (x0 + x1) / 2, x1 - 62]) { rect(g, D, x - 8, y - 190, 16, F - y + 190); path(g, [[x - 34, F], [x - 8, F - 34], [x + 8, F - 34], [x + 34, F]]); g.fill(); rect(g, L, x - 8, y - 190, 4, F - y + 170); }
    for (const [dy, h] of [[-196, 44], [-136, 44], [-76, 40]]) { rect(g, D, x0, y + dy, x1 - x0, h); rect(g, L, x0, y + dy, x1 - x0, 5); }
    rect(g, D, x0 - 12, y - 8, x1 - x0 + 24, 26); rect(g, L, x0 - 12, y - 8, x1 - x0 + 24, 7);
  }

  // ------------------------------------------------------------------ the garden today: a wall at the front, a house behind, one lamp
  const garden = () => plate((q) => { pool(q, 470, 1120, 420, 900, '#1a2b35', { step: 15, sq: 1.1 }); pool(q, 560, 1240, 240, 560, '#2b404c', { step: 15 }); });

  // ------------------------------------------------------------------ the platform. day 0 night .. 1 morning
  function platform(day) {
    return plate((q) => {
      if (!day) {
        pool(q, 440, 960, 330, 900, '#20343f', { step: 15, sq: 1.05 });
        // the lamp's cone
        q.fillStyle = '#2f4854'; path(q, [[400, 640], [500, 640], [930, 1452], [30, 1452]]); q.fill(); q.fillStyle = '#3d5763'; path(q, [[425, 640], [475, 640], [760, 1452], [170, 1452]]); q.fill();
      } else {
        rect(q, N.pale, 0, 0, W, H); pool(q, 560, 900, 300, 760, '#d8d6c8', { step: 15 }); pool(q, 560, 900, 200, 420, N.cream, { step: 13 }); q.fillStyle = '#fffdf6'; q.beginPath(); q.arc(560, 900, 168, 0, 7); q.fill();
        q.fillStyle = '#9aa8a8'; q.beginPath(); q.moveTo(0, 1180); q.bezierCurveTo(200, 1090, 380, 1130, 560, 1170); q.bezierCurveTo(760, 1200, 900, 1080, 1080, 1120); q.lineTo(1080, 1460); q.lineTo(0, 1460); q.fill(); q.fillStyle = N.slate; q.beginPath(); q.moveTo(0, 1270); q.bezierCurveTo(260, 1220, 420, 1290, 640, 1260); q.bezierCurveTo(820, 1236, 960, 1200, 1080, 1230); q.lineTo(1080, 1460); q.lineTo(0, 1460); q.fill();
      }
      // the line behind them, then the platform, wet
      rect(q, day ? '#5b6d75' : '#0d171d', 0, 1376, W, 80); for (const y of [1392, 1414]) rect(q, day ? N.cream : '#54656d', 0, y, W, 5);
      rect(q, day ? '#a9b4b1' : '#233843', 0, 1446, W, 330); rect(q, day ? '#d8d6c8' : '#3c505b', 0, 1446, W, 6); q.strokeStyle = day ? '#98a5a4' : '#172833'; q.lineWidth = 3; for (let i = -6; i <= 6; i++) { q.beginPath(); q.moveTo(540 + i * 104, 1452); q.lineTo(540 + i * 178, 1776); q.stroke(); } for (const y of [1528, 1632]) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); }
      rect(q, day ? N.cream : N.pale, 0, 1768, W, 16); rect(q, day ? '#54656d' : '#070b0e', 0, 1784, W, 140);
      // the roof, with its row of pointed boards
      const R = day ? '#22323c' : '#070b0e', RL = day ? '#4c5f69' : '#2c404b'; rect(q, R, 0, 0, W, 214); for (let i = 0; i < 25; i++) { const x = i * 45 - 14; q.fillStyle = R; path(q, [[x, 200], [x + 41, 200], [x + 41, 250], [x + 20, 280], [x, 250]]); q.fill(); q.fillStyle = RL; path(q, [[x, 200], [x + 7, 200], [x + 7, 258], [x, 250]]); q.fill(); } rect(q, RL, 0, 206, W, 6);
      { const c = day ? '#22323c' : '#070b0e'; q.strokeStyle = c; q.lineWidth = 8; q.beginPath(); q.moveTo(450, 200); q.lineTo(450, 600); q.stroke(); q.fillStyle = c; path(q, [[392, 648], [508, 648], [478, 600], [422, 600]]); q.fill(); q.fillStyle = day ? '#c9c1ad' : '#fffaf0'; q.beginPath(); q.ellipse(450, 650, 50, 13, 0, 0, 7); q.fill(); }
    });
  }
  // the board: the last word on every train
  function board(g, a, b, o = {}) {
    const x = o.x ?? 128, y = o.y ?? 338, w = o.w ?? 508, h = o.h ?? 218, day = o.day || 0; g.strokeStyle = '#070b0e'; g.lineWidth = 8; for (const u of [.16, .84]) { g.beginPath(); g.moveTo(x + w * u, 230); g.lineTo(x + w * u, y); g.stroke(); }
    rect(g, day ? '#4c5f69' : '#4e616b', x - 8, y - 8, w + 16, h + 16); rect(g, INK, x, y, w, h); T(g, a, x + w / 2, y + 68, 58, N.pale, { align: 'center', w: 600, ls: 2 });
    // big flaps, one letter each
    const n = b.length, cw = 76, x0 = x + w / 2 - n * cw / 2; for (let i = 0; i < n; i++) { rect(g, '#17242c', x0 + i * cw + 3, y + 88, cw - 6, 112); g.save(); g.beginPath(); g.rect(x0 + i * cw + 3, y + 88, cw - 6, 112); g.clip(); T(g, b[i], x0 + i * cw + cw / 2, y + 183, 122, N.cream, { align: 'center' }); g.restore(); rect(g, INK, x0 + i * cw + 3, y + 142, cw - 6, 4); }
  }
  // a clock. h: the hour, a number (3.5 is half past three)
  function clock(g, x, y, r, h, o = {}) {
    g.save(); g.translate(x, y); if (o.hang !== false) { g.strokeStyle = '#070b0e'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 230 - y); g.lineTo(0, -r); g.stroke(); }
    g.fillStyle = INK; g.beginPath(); g.arc(0, 0, r + 11, 0, 7); g.fill(); g.fillStyle = N.cream; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#cfc7b4'; path(g, [[r * .24, -r], [r, -r], [r, r], [-r * .3, r]]); g.fill(); g.restore();
    g.strokeStyle = INK; g.lineCap = 'butt'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? r * .05 : r * .1; g.beginPath(); g.moveTo(Math.sin(a) * r * .92, -Math.cos(a) * r * .92); g.lineTo(Math.sin(a) * r * .76, -Math.cos(a) * r * .76); g.stroke(); }
    g.lineCap = 'round'; const m = h * Math.PI * 2, q = h / 12 * Math.PI * 2; if (o.sweep) { g.fillStyle = 'rgba(7,9,11,.28)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * .74, m - Math.PI / 2, m - Math.PI / 2 + o.sweep, o.sweep < 0); g.closePath(); g.fill(); }
    g.lineWidth = r * .11; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(q) * r * .46, -Math.cos(q) * r * .46); g.stroke(); g.lineWidth = r * .07; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(m) * r * .74, -Math.cos(m) * r * .74); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, r * .09, 0, 7); g.fill(); g.restore();
  }
  // her case, on the ground, square on
  function suitcase(g, x, y, s = 1, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(-24, -136); g.lineTo(-20, -160); g.lineTo(20, -160); g.lineTo(24, -136); g.stroke(); rect(g, '#131d24', -94, -136, 188, 136); g.fillStyle = o.lit || '#4a5f6a'; path(g, [[-94, -136], [4, -136], [-16, 0], [-94, 0]]); g.fill(); rect(g, INK, -60, -136, 11, 136); rect(g, INK, 49, -136, 11, 136); rect(g, N.pale, -13, -128, 26, 12); g.restore(); }

  // a carriage going by, or standing: a row of lit windows. x: where its first window is
  function train(g, x, y, o = {}) {
    const n = o.n || 9, w = 250, h = o.h || 430, body = o.body || '#22323c', lit = o.lit || N.cream; g.save(); g.translate(x, y); rect(g, body, -60, -h, n * w + 120, h - 34); rect(g, mix(body, N.slate, .5), -60, -h, n * w + 120, 10); rect(g, mix(body, INK, .5), -60, -h * .32, n * w + 120, 12); rect(g, INK, -60, -36, n * w + 120, 24);
    for (let i = 0; i < n; i++) { const a = i * w + 22; g.fillStyle = lit; g.beginPath(); g.roundRect(a, -h * .84, w - 48, h * .42, 18); g.fill(); g.save(); g.beginPath(); g.roundRect(a, -h * .84, w - 48, h * .42, 18); g.clip(); g.fillStyle = mix(lit, N.slate, .35); path(g, [[a + 120, -h], [a + 260, -h], [a + 260, 0], [a + 60, 0]]); g.fill(); const r = mulberry32(i * 7 + 3); if (o.people !== false && i % 3 !== 1) { const px = a + 60 + r() * 70, c = '#1b2830'; g.fillStyle = c; g.beginPath(); g.ellipse(px, -h * .6, 24, 31, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(px, -h * .4, 52, 50, 0, 0, 7); g.fill(); } g.restore(); }
    for (let i = 0; i < n * 2; i++) { g.fillStyle = INK; g.beginPath(); g.arc(i * w / 2 + 40, -14, 26, 0, 7); g.fill(); } g.restore();
  }

  // ------------------------------------------------------------------ the bus from the side, going right. (0, 0) is the ground under its middle; about 1000 long
  function busSide(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s); const sh0 = () => { g.beginPath(); g.moveTo(-500, -58); g.lineTo(-500, -330); g.quadraticCurveTo(-498, -396, -440, -400); g.lineTo(410, -400); g.quadraticCurveTo(478, -396, 492, -318); g.lineTo(508, -170); g.lineTo(508, -58); g.closePath(); };
    sh0(); g.fillStyle = '#1f313b'; g.fill(); g.save(); sh0(); g.clip(); rect(g, '#54656d', -520, -402, 1060, 12); rect(g, '#0f1a20', -520, -112, 1060, 70); rect(g, '#768990', -520, -182, 1060, 7); g.restore();
    const xs = [-470, -330, -190, -50, 90, 230]; xs.forEach((a, i) => { g.fillStyle = N.pale; g.beginPath(); g.roundRect(a, -352, 122, 138, 12); g.fill(); g.save(); g.beginPath(); g.roundRect(a, -352, 122, 138, 12); g.clip(); g.fillStyle = '#8b9a9d'; path(g, [[a + 70, -360], [a + 140, -360], [a + 140, -200], [a + 34, -200]]); g.fill();
      if (i === (o.him ?? 3)) { B.prof(g, { x: a + 58, y: -290, s: .62, r: o.nod || 0, hair: 'side', hairC: 'dark', skin: N.skinA, ears: 2.5, nose: 2, eyes: o.himEyes || 'lid' }); g.fillStyle = '#22323c'; curve(g, [[a + 16, -248], [a + 60, -258], [a + 96, -236], [a + 104, -190], [a + 6, -190]]); g.fill(); } g.restore(); });
    g.fillStyle = N.pale; path(g, [[376, -352], [438, -352], [466, -300], [474, -214], [376, -214]]); g.fill(); g.save(); path(g, [[376, -352], [438, -352], [466, -300], [474, -214], [376, -214]]); g.clip(); g.fillStyle = '#17242c'; g.beginPath(); g.ellipse(418, -276, 24, 30, 0, 0, 7); g.fill(); curve(g, [[380, -200], [392, -240], [424, -246], [448, -200]]); g.fill(); path(g, [[392, -300], [450, -292], [448, -284], [392, -288]]); g.fill(); g.fillRect(396, -318, 42, 22); g.restore();
    rect(g, INK, -120, -390, 250, 30); T(g, '12  to the station', 5, -366, 25, N.cream, { align: 'center', w: 600 });
    for (const a of [-318, 330]) { g.fillStyle = '#070b0e'; g.beginPath(); g.arc(a, -56, 76, Math.PI, 0); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(a, -54, 58, 0, 7); g.fill(); g.fillStyle = '#54656d'; g.beginPath(); g.arc(a, -54, 27, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; const w = (o.wheel || 0) * 6.28; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(a - Math.cos(w + i * 1.047) * 25, -54 - Math.sin(w + i * 1.047) * 25); g.lineTo(a + Math.cos(w + i * 1.047) * 25, -54 + Math.sin(w + i * 1.047) * 25); g.stroke(); } }
    g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(503, -142, 11, 24, 0, 0, 7); g.fill(); g.restore();
  }

  // the road, side on, at night. Nobody's in it
  const roadSide = () => plate((q) => {
    pool(q, 640, 900, 250, 900, '#1a2c37', { step: 15 }); q.fillStyle = '#0e181e'; q.beginPath(); q.moveTo(0, 940); q.bezierCurveTo(240, 830, 420, 900, 620, 910); q.bezierCurveTo(800, 920, 940, 820, 1080, 850); q.lineTo(1080, 1200); q.lineTo(0, 1200); q.fill();
    rect(q, '#2b3f4a', 0, 1176, W, 84); rect(q, '#54656d', 0, 1176, W, 6); for (let i = 0; i < 6; i++) rect(q, N.pale, i * 210 - 40, 1214, 110, 8); rect(q, '#16252e', 0, 1260, W, 700); rect(q, '#3c505b', 0, 1258, W, 7);
    const r = mulberry32(8); q.strokeStyle = '#2b3f4a'; q.lineWidth = 4; for (let i = 0; i < 90; i++) { const x = r() * W, y = 1290 + r() * 600; for (const k of [-1, 0, 1]) { q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + k * 6, y - 14, x + k * 13, y - 24); q.stroke(); } }
  });

  // ------------------------------------------------------------------ the roofs, from above, and one open door
  const roofs = () => plate((q) => {
    pool(q, 700, 620, 330, 1080, '#22363f', { step: 15 }); pool(q, 700, 580, 250, 640, '#3d5560', { step: 15 }); pool(q, 700, 580, 150, 400, '#768990', { step: 13 });
    q.fillStyle = '#0e181e'; q.beginPath(); q.moveTo(0, 860); q.bezierCurveTo(240, 760, 480, 820, 700, 780); q.bezierCurveTo(860, 750, 980, 700, 1080, 720); q.lineTo(1080, 1200); q.lineTo(0, 1200); q.fill();
    const r = mulberry32(5), house = (x, y, w, h, rf, c, l, win) => { // a gable end lit from the left, a long roof falling away to the right
      q.fillStyle = mix(c, INK, .35); path(q, [[x + w, y], [x + w * 2.1, y], [x + w * 2.1, y + h], [x + w, y + h]]); q.fill(); q.fillStyle = l; path(q, [[x, y], [x + w / 2, y - rf], [x + w, y], [x + w, y + h], [x, y + h]]); q.fill(); q.fillStyle = c; path(q, [[x + w / 2, y - rf], [x + w * 1.6, y - rf], [x + w * 2.18, y + 8], [x + w + 10, y + 8]]); q.fill(); q.strokeStyle = mix(c, N.slate, .28); q.lineWidth = 3; for (const u of [.3, .56, .8]) { q.beginPath(); q.moveTo(lerp(x + w / 2, x + w, u), lerp(y - rf, y, u)); q.lineTo(lerp(x + w * 1.6, x + w * 2.12, u), lerp(y - rf, y, u)); q.stroke(); } q.strokeStyle = mix(l, N.cream, .35); q.lineWidth = 6; q.beginPath(); q.moveTo(x - 8, y + 6); q.lineTo(x + w / 2, y - rf); q.lineTo(x + w * 1.6, y - rf); q.stroke();
      const cx = x + w * 1.24; rect(q, mix(l, INK, .2), cx, y - rf - 62, 40, 74); rect(q, mix(c, INK, .4), cx + 20, y - rf - 62, 20, 74); rect(q, INK, cx - 5, y - rf - 70, 50, 12);
      if (win) for (const [a, b] of win) { rect(q, N.cream, x + a, y + b, 40, 54); rect(q, INK, x + a + 18, y + b, 4, 54); rect(q, INK, x + a, y + b + 25, 40, 4); } };
    house(610, 930, 150, 130, 100, '#20323d', '#3c525e', [[54, 20]]); house(90, 960, 160, 130, 104, '#20323d', '#3c525e'); house(840, 1040, 170, 160, 116, '#1a2a34', '#465c68', [[64, 40]]); house(330, 1060, 180, 170, 120, '#1a2a34', '#465c68', [[36, 36], [104, 36]]); house(-150, 1130, 200, 190, 130, '#15232c', '#506671');
    house(620, 1220, 240, 300, 156, '#15232c', '#506671', [[44, 66], [152, 66]]);
    // number seven: its door's open
    house(60, 1262, 280, 420, 176, '#111d25', '#5e737d', [[40, 40], [196, 40]]); q.fillStyle = '#17252e'; q.fillRect(-10, 1640, 1100, 300); q.fillStyle = N.cream; q.fillRect(158, 1466, 88, 178); q.fillStyle = '#22313a'; q.fillRect(150, 1458, 104, 9); q.fillStyle = N.pale; path(q, [[150, 1644], [254, 1644], [330, 1790], [80, 1790]]); q.fill();
  });

  // ------------------------------------------------------------------ in the train: two windows, one pair of seats back to back
  const carriage = () => plate((q) => {
    rect(q, '#33454f', 0, 0, W, H); rect(q, '#2b3f4a', 0, 0, W, 420); rect(q, '#17252e', 0, 0, W, 250); rect(q, '#54656d', 0, 414, W, 7); pool(q, 540, 940, 300, 640, '#4e616b', { step: 15 });
    for (const x of [44, 634]) { rect(q, '#768990', x - 14, 666, 430, 500); rect(q, '#0b1419', x, 680, 402, 472); rect(q, '#768990', x - 26, 1160, 454, 16); }
    // the rack, and two cases on it that have never been introduced
    rect(q, '#768990', 60, 612, 960, 8); for (const x of [120, 400, 680, 960]) { q.strokeStyle = '#768990'; q.lineWidth = 7; q.beginPath(); q.moveTo(x, 616); q.lineTo(x, 652); q.stroke(); } q.lineWidth = 3; for (let i = 0; i < 24; i++) { q.beginPath(); q.moveTo(70 + i * 40, 616); q.lineTo(90 + i * 40, 636); q.stroke(); }
    rect(q, '#17252e', 0, 1540, W, 400);
  });
  const seats = (g) => { // drawn over their backs
    for (const k of [-1, 1]) { const c = k < 0 ? '#768990' : '#54656d'; g.fillStyle = c; g.beginPath(); g.moveTo(540 + k * 3, 1052); g.quadraticCurveTo(540 + k * 74, 1040, 540 + k * 82, 1104); g.lineTo(540 + k * 92, 1540); g.lineTo(540 + k * 3, 1540); g.closePath(); g.fill(); g.strokeStyle = mix(c, N.slate, .5); g.lineWidth = 4; for (const u of [28, 54]) { g.beginPath(); g.moveTo(540 + k * u, 1070); g.lineTo(540 + k * (u + 4), 1530); g.stroke(); } g.fillStyle = c; g.beginPath(); g.roundRect(k < 0 ? 100 : 540, 1504, 440, 84, 22); g.fill(); g.fillStyle = mix(c, N.slate, .4); g.fillRect(k < 0 ? 108 : 548, 1504, 424, 7); }
    rect(g, INK, 536, 1056, 8, 500);
  };

  // ------------------------------------------------------------------ her hall, from inside: she's on the floor, and the whole night is in the doorway behind her
  const hall = () => plate((q) => {
    rect(q, N.cream, 0, 0, W, H); q.fillStyle = '#ded5c1'; path(q, [[0, 0], [250, 0], [250, 1330], [0, 1600]]); q.fill(); rect(q, '#cfc7b4', 0, 0, W, 230);
    q.fillStyle = '#b9b19f'; path(q, [[250, 1330], [1080, 1330], [1080, 1920], [0, 1920], [0, 1600]]); q.fill(); q.strokeStyle = '#a39b8a'; q.lineWidth = 4; for (let i = 0; i < 9; i++) { q.beginPath(); q.moveTo(290 + i * 100, 1330); q.lineTo(-240 + i * 210, 1920); q.stroke(); }
    // the way out: sky, hill, and a road that comes down to the step
    rect(q, '#33454f', 392, 318, 580, 1016); rect(q, N.night, 420, 346, 524, 984); q.save(); q.beginPath(); q.rect(420, 346, 524, 984); q.clip(); pool(q, 700, 640, 130, 560, '#2a3f4b', { step: 12 }); q.fillStyle = '#0f1a20'; q.beginPath(); q.moveTo(400, 800); q.bezierCurveTo(520, 700, 640, 740, 760, 716); q.bezierCurveTo(840, 700, 900, 730, 960, 716); q.lineTo(960, 1340); q.lineTo(400, 1340); q.fill();
    q.fillStyle = '#33454f'; q.beginPath(); q.moveTo(560, 730); q.bezierCurveTo(610, 850, 960, 880, 850, 1010); q.bezierCurveTo(780, 1090, 600, 1110, 560, 1230); q.lineTo(840, 1230); q.bezierCurveTo(840, 1140, 1010, 1060, 990, 960); q.bezierCurveTo(960, 840, 650, 830, 600, 728); q.closePath(); q.fill();
    rect(q, '#8f9893', 420, 1226, 524, 34); rect(q, '#4e616b', 420, 1260, 524, 74); q.restore();
    // the leaf, folded back against the wall
    q.fillStyle = '#22323c'; path(q, [[972, 318], [1080, 250], [1080, 1420], [972, 1334]]); q.fill(); q.fillStyle = '#33454f'; path(q, [[996, 380], [1080, 330], [1080, 760], [996, 780]]); q.fill(); path(q, [[996, 840], [1080, 830], [1080, 1330], [996, 1270]]); q.fill(); T(q, '7', 0, 0, 1, N.cream);
  });

  // ------------------------------------------------------------------ the steps close to, from the cat's height. n: whose door
  const stepsLow = () => plate((q) => {
    pool(q, 300, 760, 260, 1000, '#1c2f3a', { step: 15 }); rect(q, '#0c151b', 0, 1530, W, 400);
    q.fillStyle = N.cream; path(q, [[0, 300], [120, 300], [120, 1216], [0, 1216]]); q.fill(); rect(q, '#4e616b', 120, 268, 34, 950);
    rect(q, '#8f9893', 0, 1216, 330, 26); rect(q, '#33454f', 0, 1242, 330, 150); rect(q, N.pale, 0, 1386, 800, 26); rect(q, '#3c505b', 0, 1412, 800, 118); q.fillStyle = '#4e616b'; path(q, [[0, 1530], [800, 1530], [1080, 1640], [1080, 1920], [0, 1920]]); q.fill(); q.fillStyle = N.pale; path(q, [[0, 1530], [420, 1530], [640, 1920], [0, 1920]]); q.fill();
  });

  window.SETS = { plate, T, rect, bench, garden, platform, board, clock, suitcase, train, busSide, roadSide, roofs, carriage, seats, hall, stepsLow };
})();
