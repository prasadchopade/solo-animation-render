// sets60.js: reel 60's places, each drawn once into an offscreen canvas (pure: the same pixels whenever it's made).
// The bus stop from the pavement (looking across the road), the pavement side (behind you, from where she stood), the
// police room. Ligne claire: flat colour, an even ink line, bright morning sun from the left.
(() => {
  const { W, H, mulberry32 } = C;
  const D = window.D60;
  const { rr, ell, blob, poly, fillInk, ink, INK } = D;
  const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const S = {};

  // a flat cloud: three lobes, inked lightly
  function cloud(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    blob(g, [[-120, 20], [-110, -20], [-60, -40], [-20, -70], [40, -60], [80, -34], [130, -20], [140, 20]]);
    g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = 'rgba(29,25,21,0.35)'; g.lineWidth = 4; g.stroke();
    g.restore();
  }
  // a row of buildings: [x, w, top, colour, sign?, signColour?]
  function buildings(g, rows, base, r) {
    for (const [x, w, top, col, sign, sc, st] of rows) {
      g.fillStyle = col; g.fillRect(x, top, w, base - top);
      g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(x + w - 16, top, 16, base - top);
      g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x, top, w, base - top);
      // a roof ledge and a black water tank on some
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x, top, w, 10);
      if (r() > 0.4) { rr(g, x + w * 0.55, top - 46, 52, 46, 8); g.fillStyle = '#26282c'; g.fill(); g.lineWidth = 3; g.stroke(); }
      for (let wy = top + 40; wy < base - 200; wy += 110) for (let wx = x + 22; wx < x + w - 44; wx += 64) {
        rr(g, wx, wy, 36, 58, 4); g.fillStyle = r() > 0.3 ? '#6b9db3' : '#f3d99a'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
        g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(wx - 4, wy + 58, 44, 6);
      }
      if (sign) {
        rr(g, x + 10, base - 190, w - 20, 70, 4); g.fillStyle = sc; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
        g.font = '700 condensed 52px Bahn'; g.textAlign = 'center'; g.fillStyle = st; g.fillText(sign, x + w / 2, base - 136, w - 40);
        // the shutter below
        g.fillStyle = '#a9adb2'; g.fillRect(x + 10, base - 120, w - 20, 120); g.strokeStyle = 'rgba(29,25,21,0.4)'; g.lineWidth = 2;
        for (let yy = base - 112; yy < base; yy += 10) { g.beginPath(); g.moveTo(x + 10, yy); g.lineTo(x + w - 10, yy); g.stroke(); }
      }
    }
  }

  // ------------------------------------------------------------------ across the road from the bus stop (the crime)
  S.road = () => {
    if (S._road) return S._road;
    const c = mk(), g = c.getContext('2d'), r = mulberry32(601);
    g.fillStyle = '#9fd8f0'; g.fillRect(0, 0, W, H);
    cloud(g, 200, 200, 0.9); cloud(g, 820, 150, 0.7);
    buildings(g, [[-30, 250, 260, '#f2c98f', 'SHARMA TAILORS', '#fff3d2', '#7a2a1f'], [220, 220, 330, '#e8a9a0', 'SWEETS', '#c8402c', '#fff6d8'],
      [440, 260, 220, '#cfe1ef', 'MOBILE REPAIR', '#1f5f9e', '#ffffff'], [700, 230, 300, '#f4dca6', 'MEDICAL', '#ffffff', '#1d7a4f'], [930, 200, 250, '#e3c7e8', null]], 1000, r);
    // the far pavement, the road, the near kerb (painted black and yellow), the near pavement
    g.fillStyle = '#d8ccb3'; g.fillRect(0, 990, W, 24); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 1014); g.lineTo(W, 1014); g.stroke();
    g.fillStyle = '#6e6b68'; g.fillRect(0, 1014, W, 190);
    g.fillStyle = '#efe9da'; for (let i = -1; i < 7; i++) g.fillRect(i * 200 + 60, 1100, 110, 10);
    for (let i = 0; i < 30; i++) { g.fillStyle = i % 2 ? '#f2c230' : '#1d1915'; g.fillRect(i * 40, 1204, 40, 26); }
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 1204); g.lineTo(W, 1204); g.moveTo(0, 1230); g.lineTo(W, 1230); g.stroke();
    g.fillStyle = '#e4d9c4'; g.fillRect(0, 1230, W, H - 1230);
    g.strokeStyle = 'rgba(29,25,21,0.22)'; g.lineWidth = 3; for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(540 + i * 110, 1230); g.lineTo(540 + i * 520, H); g.stroke(); }
    for (const y of [1320, 1460, 1660]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    S._road = c; return c;
  };
  // the bus-stop pole with its sign (in front of the road, behind the people), drawn live so it can sit in the layers
  S.stopSign = (g, x, y, s = 1) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    rr(g, -12, -40, 24, 900, 8); fillInk(g, '#9aa1a8', 5);
    rr(g, -110, -260, 220, 220, 18); fillInk(g, '#1f80b4', 6);
    g.font = '700 condensed 54px Bahn'; g.textAlign = 'center'; D.fs(g, '#ffffff'); g.fillText('BUS STOP', 0, -186);
    rr(g, -70, -168, 140, 110, 12); fillInk(g, '#ffffff', 5);
    g.font = '700 condensed 92px Bahn'; D.fs(g, '#1d1915'); g.fillText('20', 0, -78);
    g.restore();
  };

  // ------------------------------------------------------------------ the pavement side (behind you, where she looked)
  S.pavement = () => {
    if (S._pav) return S._pav;
    const c = mk(), g = c.getContext('2d'), r = mulberry32(602);
    g.fillStyle = '#9fd8f0'; g.fillRect(0, 0, W, H);
    cloud(g, 860, 240, 0.8);
    buildings(g, [[-40, 300, 300, '#f4d6a8', 'MOBILE · RECHARGE', '#e8574a', '#fff4dc'], [260, 260, 200, '#d8e6c9', null],
      [520, 300, 260, '#efc0a8', 'GUPTA GENERAL STORE', '#ffd34a', '#3a2a1a'], [820, 300, 330, '#d9c6ea', 'PHOTOCOPY', '#ffffff', '#3b3f8f']], 1240, r);
    // the pavement up to the shops, a step, a chai stall far left
    g.fillStyle = '#e3d6bf'; g.fillRect(0, 1240, W, H - 1240);
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 1240); g.lineTo(W, 1240); g.stroke();
    g.strokeStyle = 'rgba(29,25,21,0.22)'; g.lineWidth = 3; for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(540 + i * 120, 1240); g.lineTo(540 + i * 460, H); g.stroke(); }
    S._pav = c; return c;
  };

  // ------------------------------------------------------------------ the police room
  S.station = () => {
    if (S._sta) return S._sta;
    const c = mk(), g = c.getContext('2d');
    g.fillStyle = '#cdd9de'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#9fb3bd'; g.fillRect(0, 1060, W, H - 1060); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 1060); g.lineTo(W, 1060); g.stroke();
    // a notice board, a wall clock, a window of sky
    rr(g, 620, 380, 330, 250, 8); fillInk(g, '#b98a5a', 5); rr(g, 640, 400, 290, 210, 4); fillInk(g, '#d8b98a', 4);
    for (const [x, y, w, h, col] of [[660, 418, 90, 120, '#ffffff'], [770, 430, 70, 90, '#fff3c4'], [856, 416, 60, 80, '#ffffff'], [700, 548, 120, 50, '#e8f0ff']]) { rr(g, x, y, w, h, 2); fillInk(g, col, 3); }
    ell(g, 260, 420, 74, 74); fillInk(g, '#ffffff', 6); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(260, 420); g.lineTo(260, 372); g.moveTo(260, 420); g.lineTo(296, 436); g.stroke();
    rr(g, 60, 560, 300, 360, 8); fillInk(g, '#a9dcf2', 6); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(210, 560); g.lineTo(210, 920); g.moveTo(60, 740); g.lineTo(360, 740); g.stroke();
    S._sta = c; return c;
  };

  window.SETS60 = S;
})();
