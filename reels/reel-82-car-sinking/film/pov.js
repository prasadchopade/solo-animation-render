// pov.js: the car from the driver's seat (left-hand drive) and the back seat with your sister.
// The cabin is fixed to the camera; the world outside rolls and pitches with the floating car. Your arms come in from
// the bottom corners (shoulders below the frame), two bones each, elbows out and down; hands are whole poses.
(() => {
  const C = window.C, D = window.D82, W = window.W82;
  const { key, stepKey, mj, span, rr, poly, ell, limb, ik, hand, arm, mixc, SKIN } = D;
  const clamp = C.clamp, lerp = C.lerp;

  const IN = {
    head: '#d8cfc0', headD: '#c2b8a6', pillar: '#cbc1b0', pillarD: '#a89e8c', dash: '#e6dac3', dashD: '#cdbfa6',
    dashFace: '#d4c6ac', binn: '#3a3a40', door: '#dcd0bb', doorD: '#c0b39c', arm: '#bfb29a', sw: '#26272c', swL: '#4a4c54',
    chrome: '#d9dde3', wheel: '#2c2e35', wheelL: '#454852', seat: '#e0a03c', seatD: '#c4852a', belt: '#4b4f58', beltD: '#363940',
  };
  // the cabin's geometry (screen px)
  const G = {
    wheel: { cx: 540, cy: 1790, r: 356, w: 46 },
    pillar: [[118, 120], [236, 150], [326, 1218], [246, 1226]],
    sideWin: [[0, 300], [118, 120], [246, 1226], [0, 1180]],             // the driver's side window, left of the pillar
    sill: (x) => lerp(1180, 1222, x / 246),                              // the door's top (the glass's bottom) at x
    dashTop: 1222,
    switchPad: [64, 1392, 150, 58],                                      // the window switches on the armrest
    handle: [132, 1268, 108, 44],
  };
  // where the hands go (screen px): on the wheel at ten to two, the switch, the buckle by your right hip
  const rim = (deg) => [G.wheel.cx + Math.cos(deg * Math.PI / 180) * G.wheel.r, G.wheel.cy - Math.sin(deg * Math.PI / 180) * G.wheel.r];
  const HOLD = { L: rim(152), R: rim(28), sw: [120, 1408], buckle: [760, 1990], lap: [690, 1930] };
  const SH = { L: [-70, 2380], R: [1150, 2380] };                         // shoulders, below the frame's corners
  const ARM = { a: 600, b: 520 };

  // ---------------------------------------------------------------- the world through the glass
  // st: { pitch (deg, 0 = frame 0's attitude), roll (deg), water (the lake's level against the side glass, m below the
  //       sill: 0.10 at frame 0), bonnetWater (0..1: how far up the bonnet the lake has climbed), t, thief }
  function outside(g, st) {
    const t = st.t, hy = 935 - (st.pitch || 0) * 34;
    g.save();
    g.translate(540, 960); g.rotate((st.roll || 0) * Math.PI / 180); g.translate(-540, -960);
    W.sky(g, -300, hy + 2);
    W.farBank(g, hy, { thief: st.thief ? [st.thief, 1] : null });
    W.lake(g, hy, 2300, t, { near: '#137aa8' });
    g.restore();
    bonnet(g, st);
  }
  // the bonnet, mostly under: the dry strip by the windscreen in sun, the rest seen through the water
  function bonnet(g, st) {
    const t = st.t, bw = clamp(st.bonnetWater ?? 0.7);
    const top = 1062 - (st.pitch || 0) * 14, base = G.dashTop + 4;           // its front edge (far) and its base at the glass (near)
    const shape = [[150, base], [300, top + 40], [520, top], [800, top + 4], [1080, top + 60], [1180, base]];
    g.save(); poly(g, shape); g.clip();
    // the drowned front, seen through the water
    const gw = g.createLinearGradient(0, top, 0, base);
    g.fillStyle = W.PAL.car; g.fillRect(0, top - 20, 1200, base - top + 60);
    gw.addColorStop(0, 'rgba(20,120,165,0.86)'); gw.addColorStop(1, 'rgba(40,150,190,0.62)');
    g.fillStyle = gw; g.fillRect(0, top - 20, 1200, base - top + 60);
    g.strokeStyle = 'rgba(230,248,255,0.45)'; g.lineWidth = 3;
    for (let i = 0; i < 9; i++) { const yy = top + 12 + i * 15, x0 = 200 + ((i * 137 + t * 40) % 700); g.beginPath(); g.moveTo(x0, yy); g.quadraticCurveTo(x0 + 40, yy - 4, x0 + 80, yy); g.stroke(); }
    // the dry strip by the glass, in sun, below the waterline
    const wl = lerp(top + 10, base - 6, bw) + Math.sin(t * 1.9) * 5;
    W.wavePath(g, -100, 1200, wl, base + 40, t, 7, 0.018, 2.2); g.fillStyle = W.PAL.car; g.fill();
    g.save(); W.wavePath(g, -100, 1200, wl, base + 40, t, 7, 0.018, 2.2); g.clip();
    g.fillStyle = W.PAL.carL; poly(g, [[430, base], [540, top + 6], [600, top + 6], [560, base]]); g.fill();
    g.restore();
    // foam along the waterline
    g.strokeStyle = 'rgba(240,252,255,0.95)'; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); for (let x = 120; x <= 1180; x += 14) { const y = wl + Math.sin(x * 0.018 + t * 2.2) * 7 + Math.sin(x * 0.04 - t * 2.9) * 2.8; x === 120 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    g.restore();
    W.bubbles(g, 520, wl - 4, t, 7, 90, 70, 11, 1.2);
    W.bubbles(g, 820, wl - 8, t, 5, 70, 60, 12, 1);
  }

  // ---------------------------------------------------------------- the cabin
  // o: { t, water (m below the sill), glass (0 closed .. 1 down), lit: the switch's glow (0: never before the answer) }
  function cabin(g, o) {
    const t = o.t;
    // the side window: the lake right outside, its near edge just under the glass, splashes on the bottom of the pane
    g.save(); poly(g, G.sideWin); g.clip();
    const hy = 935 - (o.pitch || 0) * 34;
    g.save(); g.translate(540, 960); g.rotate((o.roll || 0) * Math.PI / 180); g.translate(-540, -960);
    W.sky(g, -300, hy + 2); W.farBank(g, hy, { s: 0.8 });
    W.lake(g, hy, 1400, t + 3, { near: '#1585b3' });
    g.restore();
    // the near water against the door: its crest a (water) m under the sill: 1 m ≈ 220 px at the glass
    const near = G.sill(120) + (o.water ?? 0.1) * 220;
    W.wavePath(g, -20, 260, near - 26, 1300, t, 9, 0.05, 2.6);
    const gw = g.createLinearGradient(0, near - 40, 0, 1260); gw.addColorStop(0, '#46b6d6'); gw.addColorStop(1, '#0f6f9e');
    g.fillStyle = gw; g.fill();
    g.strokeStyle = 'rgba(240,252,255,0.85)'; g.lineWidth = 5;
    g.beginPath(); for (let x = -20; x <= 260; x += 10) { const y = near - 26 + Math.sin(x * 0.05 + t * 2.6) * 9 + Math.sin(x * 0.115 - t * 3.38) * 3.6; x === -20 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    // the glass: a faint sheen while it's up; its top edge drops as it goes down
    const gl = clamp(o.glass ?? 0);
    if (gl < 0.999) {
      const topY = lerp(120, G.sill(120) - 6, gl);
      g.save(); g.beginPath(); g.rect(-20, topY, 300, 1300); g.clip();
      g.fillStyle = 'rgba(190,225,240,0.16)'; g.fillRect(-20, topY, 300, 1300);
      g.fillStyle = 'rgba(255,255,255,0.22)'; poly(g, [[40, topY + 60], [90, topY + 30], [200, 1150], [150, 1180]]); g.fill();
      // drops on the pane's bottom, flicked up by the water
      const r = C.mulberry32(9);
      for (let i = 0; i < 9; i++) { const x = 20 + r() * 210, y = G.sill(x) - 20 - r() * 70; g.fillStyle = 'rgba(235,250,255,0.75)'; ell(g, x, y, 4 + r() * 4, 6 + r() * 5); g.fill(); }
      g.strokeStyle = 'rgba(60,70,80,0.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-20, topY); g.lineTo(300, topY - 40); g.stroke();
      g.restore();
    }
    g.restore();
    // the A-pillar and the roof header
    poly(g, G.pillar); g.fillStyle = IN.pillar; g.fill();
    g.fillStyle = IN.pillarD; poly(g, [[200, 140], [236, 150], [326, 1218], [292, 1220]]); g.fill();
    const hd = g.createLinearGradient(0, 0, 0, 170); hd.addColorStop(0, IN.headD); hd.addColorStop(1, IN.head);
    g.fillStyle = hd; poly(g, [[-20, -20], [1100, -20], [1100, 120], [700, 150], [118, 140], [-20, 190]]); g.fill();
    // the mirror (its glass catches the sky; the back seat is in it, too small to read)
    g.fillStyle = '#3b3d44'; g.fillRect(612, 112, 14, 40);
    g.fillStyle = '#2d2f36'; rr(g, 520, 146, 210, 82, 22); g.fill();
    g.fillStyle = '#9fd6ee'; rr(g, 532, 156, 186, 62, 16); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; poly(g, [[560, 156], [600, 156], [570, 218], [532, 218]]); g.fill();
    // the door below the window: trim, the handle in its recess, the armrest and the window switches
    g.fillStyle = IN.door; poly(g, [[-20, 1180], [246, 1226], [300, 1920], [-20, 1920]]); g.fill();
    g.fillStyle = IN.doorD; poly(g, [[-20, 1180], [246, 1226], [250, 1250], [-20, 1212]]); g.fill();
    const [hx, hy2, hw, hh] = G.handle;
    g.fillStyle = '#a99b83'; rr(g, hx - 10, hy2 - 8, hw + 20, hh + 16, 18); g.fill();
    g.fillStyle = IN.chrome; rr(g, hx, hy2 + 8, hw, hh - 16, 12); g.fill();
    g.fillStyle = '#ffffff'; rr(g, hx + 10, hy2 + 10, hw - 40, 6, 3); g.fill();
    g.fillStyle = IN.arm; poly(g, [[-20, 1376], [250, 1380], [262, 1470], [-20, 1484]]); g.fill();
    const [sx, sy, sw, sh] = G.switchPad;
    g.fillStyle = IN.sw; rr(g, sx, sy, sw, sh, 14); g.fill();
    g.fillStyle = IN.swL; rr(g, sx + 12, sy + 10, 56, 38, 9); g.fill(); rr(g, sx + 80, sy + 12, 52, 34, 9); g.fill();
    g.fillStyle = '#7a7d86'; rr(g, sx + 18, sy + 16, 44, 10, 4); g.fill();
    if (o.lit > 0.001) { g.save(); g.globalAlpha = o.lit; g.strokeStyle = '#9dff7a'; g.lineWidth = 6; rr(g, sx - 6, sy - 6, sw + 12, sh + 12, 18); g.stroke(); g.restore(); }
    // the dashboard: its top, the binnacle over the dials, the centre stack
    g.fillStyle = IN.dash; poly(g, [[246, 1220], [1100, 1180], [1100, 1920], [300, 1920]]); g.fill();
    const dg = g.createLinearGradient(0, 1220, 0, 1330); dg.addColorStop(0, '#efe5d1'); dg.addColorStop(1, IN.dashFace);
    g.fillStyle = dg; poly(g, [[246, 1220], [1100, 1180], [1100, 1300], [300, 1330]]); g.fill();
    g.fillStyle = IN.binn; rr(g, 380, 1300, 330, 170, 60); g.fill();
    g.fillStyle = '#1b1c20'; ell(g, 470, 1395, 58, 48); g.fill(); ell(g, 620, 1395, 58, 48); g.fill();
    g.strokeStyle = '#f2a33a'; g.lineWidth = 4; for (const cx of [470, 620]) { g.beginPath(); g.moveTo(cx, 1395); g.lineTo(cx - 34, 1372); g.stroke(); }
    g.fillStyle = '#2b2c31'; rr(g, 820, 1330, 200, 140, 18); g.fill();
    g.fillStyle = '#3d6f8c'; rr(g, 834, 1344, 172, 104, 10); g.fill();
    g.fillStyle = '#c9bda5'; for (let i = 0; i < 3; i++) rr(g, 840 + i * 58, 1488, 44, 26, 8), g.fill();
  }
  // the steering wheel (drawn after the cabin, before the arms)
  function wheel(g) {
    const { cx, cy, r, w } = G.wheel;
    g.strokeStyle = IN.wheel; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = IN.wheelL; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, r - w * 0.28, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.fillStyle = IN.wheel;
    poly(g, [[cx - r + 10, cy - 14], [cx - 120, cy - 30], [cx - 120, cy + 30], [cx - r + 10, cy + 20]]); g.fill();
    poly(g, [[cx + r - 10, cy - 14], [cx + 120, cy - 30], [cx + 120, cy + 30], [cx + r - 10, cy + 20]]); g.fill();
    g.fillStyle = '#34363e'; rr(g, cx - 140, cy - 90, 280, 200, 70); g.fill();
    g.fillStyle = '#3f424b'; rr(g, cx - 54, cy - 50, 108, 60, 18); g.fill();
  }
  // your two arms: o.L / o.R are {hand: [x,y], pose, dir?} targets already resolved for this frame
  function arms(g, o) {
    for (const side of ['L', 'R']) {
      const A = o[side]; if (!A) continue;
      const J = ik(SH[side], A.hand, ARM.a, ARM.b, side === 'L' ? -1 : 1);
      const onRim = A.pose === 'grip';
      arm(g, J, { pose: onRim ? 'none' : A.pose, dir: A.dir, flip: side === 'L', hs: A.hs ?? 1.25, ru: 78, rf0: 62, rf1: 46, sleeveCol: '#e0a63a', shadeSide: side === 'L' ? -1 : 1 });
      if (onRim) {
        const { cx, cy } = G.wheel, th = Math.atan2(-(J.H[1] - cy), J.H[0] - cx);
        const tan = side === 'L' ? Math.atan2(Math.cos(th), Math.sin(th)) : Math.atan2(-Math.cos(th), -Math.sin(th));
        D.wheelGrip(g, J.H[0], J.H[1], tan, side === 'L', 1.05);
      }
    }
  }
  // the belt across you: shown only as it goes, a grey strap whipping up and away at the frame's left
  function beltRelease(g, u) {
    if (u <= 0 || u >= 1) return;
    const e = mj(u), x0 = lerp(760, -40, e), y0 = lerp(1990, 760, e), x1 = lerp(-60, -160, e), y1 = lerp(1500, 600, e);
    g.strokeStyle = IN.belt; g.lineWidth = 64; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x0 + x1) / 2 - 80, (y0 + y1) / 2 + 60, x0, y0); g.stroke();
    g.fillStyle = '#c9ced6'; rr(g, x0 - 30, y0 - 18, 60, 80, 10); g.fill();               // the tongue
  }

  // ---------------------------------------------------------------- the back seat, your sister in her booster
  // o: { t, fear 0..1, belted 0..1 (1 strapped), lean 0..1 (pulled towards you), breath, grip: your hand on her arm }
  const SIS = { skin: '#c28a62', skinD: '#a06e4a', skinL: '#d9a37a', hair: '#231a16', hairL: '#3a2c24', tee: '#ffc93a', teeD: '#e9a91f',
    shorts: '#3d6fb3', booster: '#2f8f8f', boosterD: '#21706f', tie: '#ff4f7a', lip: '#9b5a48' };
  function backSeat(g, o) {
    const t = o.t;
    // the rear window: the bank and the road you came off, under the sky (the car's tail is up)
    g.fillStyle = '#cfc5b4'; g.fillRect(-20, -20, 1120, 1960);
    g.save(); rr(g, 150, 230, 780, 420, 80); g.clip();
    W.sky(g, 100, 700);
    g.fillStyle = W.PAL.grass; poly(g, [[100, 560], [400, 480], [700, 470], [1000, 520], [1000, 700], [100, 700]]); g.fill();
    g.fillStyle = W.PAL.road; poly(g, [[100, 500], [1000, 440], [1000, 470], [100, 532]]); g.fill();
    g.fillStyle = '#f5f1e6'; for (let i = 0; i < 6; i++) g.fillRect(140 + i * 150, 500 - i * 6, 70, 6);
    g.restore();
    g.strokeStyle = '#b8ad99'; g.lineWidth = 18; rr(g, 150, 230, 780, 420, 80); g.stroke();
    // her side window (on our left): the lake right up to its sill
    g.save(); poly(g, [[0, 420], [140, 380], [140, 1000], [0, 1040]]); g.clip();
    W.sky(g, 300, 760); W.lake(g, 760, 1100, t + 5);
    g.fillStyle = '#2496c0'; W.wavePath(g, -10, 150, 930, 1100, t, 8, 0.06, 2.4); g.fill();
    g.restore();
    // the seat back
    const sg = g.createLinearGradient(0, 650, 0, 1500); sg.addColorStop(0, '#e9dcc4'); sg.addColorStop(1, '#d6c6a8');
    g.fillStyle = sg; rr(g, 120, 640, 840, 980, 90); g.fill();
    g.strokeStyle = 'rgba(160,145,120,0.5)'; g.lineWidth = 6; g.beginPath(); g.moveTo(540, 700); g.lineTo(540, 1560); g.stroke();
    // her, in the booster: the lean moves her towards the lens
    const lean = mj(o.lean || 0), sc = 1 + 0.28 * lean, br = Math.sin(t * 5.2) * (o.breath ?? 1);
    g.save(); g.translate(540, 1160 + 140 * lean); g.scale(sc * 0.94, sc * 0.94); g.translate(-540, -1250);
    // the booster's high back and wings
    g.fillStyle = SIS.boosterD; rr(g, 320, 720, 440, 900, 120); g.fill();
    g.fillStyle = SIS.booster; rr(g, 340, 740, 400, 860, 110); g.fill();
    g.fillStyle = SIS.boosterD; rr(g, 300, 1040, 90, 300, 40); g.fill(); rr(g, 690, 1040, 90, 300, 40); g.fill();
    // body: the T-shirt, shoulders rising with each breath
    g.fillStyle = SIS.tee; rr(g, 390, 1150 - br * 3, 300, 420, 110); g.fill();
    g.fillStyle = SIS.teeD; rr(g, 390, 1460, 300, 110, 50); g.fill();
    g.fillStyle = '#ffffff'; poly(g, [[540, 1300], [552, 1326], [580, 1328], [558, 1344], [566, 1372], [540, 1356], [514, 1372], [522, 1344], [500, 1328], [528, 1326]]); g.fill();
    g.fillStyle = SIS.shorts; rr(g, 400, 1540, 280, 120, 40); g.fill();
    // the belt: over her right shoulder (our left) to the buckle at her left hip (our right), unless it's gone
    const belted = clamp(o.belted ?? 1);
    if (belted > 0.001) {
      const ex = lerp(380, 690, belted), ey = lerp(1150, 1570, belted);
      g.strokeStyle = IN.belt; g.lineWidth = 50; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(370, 1120); g.lineTo(ex, ey); g.stroke();
      if (belted > 0.98) { g.strokeStyle = IN.belt; g.beginPath(); g.moveTo(400, 1570); g.lineTo(700, 1580); g.stroke(); }
    }
    g.fillStyle = '#2b2d33'; rr(g, 660, 1556, 90, 64, 14); g.fill();                     // the buckle
    g.fillStyle = '#e23a2c'; rr(g, 676, 1568, 58, 38, 10); g.fill();                       // its red release
    // her hands on the strap (or, when it's gone, held up in front of her)
    const hy = belted > 0.5 ? 1290 : 1330;
    sisHand(g, belted > 0.5 ? 452 : 470, hy, -0.4);
    if (!o.grip) sisHand(g, belted > 0.5 ? 560 : 620, hy + 40, 0.3);
    // neck and head
    g.fillStyle = SIS.skinD; rr(g, 495, 1080, 90, 100, 30); g.fill();
    sisHead(g, 540, 940, 1, o);
    g.restore();
    // the front seats framing the shot, soft and close
    g.fillStyle = '#b9ab92'; rr(g, -120, 1000, 260, 1100, 90); g.fill(); rr(g, 940, 980, 260, 1100, 90); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.12)'; rr(g, 100, 1040, 40, 900, 20); g.fill(); rr(g, 940, 1020, 40, 900, 20); g.fill();
  }
  function sisHand(g, x, y, r) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = SIS.skin; rr(g, -34, -30, 68, 60, 26); g.fill(); g.fillStyle = SIS.skinD; for (let i = 0; i < 3; i++) { ell(g, -20 + i * 20, -26, 9, 7); g.fill(); } g.restore(); }
  // her head, facing you: pigtails tied at the sides (locked to the head), brows up in fear, eyes wide
  function sisHead(g, x, y, s, o = {}) {
    const fear = clamp(o.fear ?? 1), t = o.t || 0, blink = (o.blink != null) ? o.blink : 0;
    g.save(); g.translate(x, y); g.scale(s, s);
    // pigtails behind the head, tied with pink bands
    for (const sx of [-1, 1]) {
      g.save(); g.translate(sx * 150, 30); g.rotate(sx * (0.35 + Math.sin(t * 3 + sx) * 0.03));
      g.fillStyle = SIS.hair; ell(g, sx * 30, 60, 46, 92); g.fill();
      g.fillStyle = SIS.hairL; ell(g, sx * 22, 40, 14, 50); g.fill();
      g.fillStyle = SIS.tie; ell(g, 0, -6, 30, 18); g.fill();
      g.restore();
    }
    // ears, face
    g.fillStyle = SIS.skinD; ell(g, -150, 20, 26, 36); g.fill(); ell(g, 150, 20, 26, 36); g.fill();
    g.fillStyle = SIS.skin; ell(g, 0, 0, 152, 168); g.fill();
    g.fillStyle = SIS.skinL; ell(g, -40, -60, 70, 50); g.fill();
    // hair: a cap with a middle parting, swept back to the ties
    g.fillStyle = SIS.hair;
    g.beginPath(); g.moveTo(-156, 10); g.bezierCurveTo(-170, -150, -60, -190, 0, -180); g.bezierCurveTo(60, -190, 170, -150, 156, 10);
    g.bezierCurveTo(140, -60, 80, -100, 6, -110); g.lineTo(0, -168); g.lineTo(-6, -110); g.bezierCurveTo(-80, -100, -140, -60, -156, 10); g.closePath(); g.fill();
    // brows, raised and pulled together with fear
    g.strokeStyle = '#2a1d16'; g.lineWidth = 11; g.lineCap = 'round';
    const by = -54 - 12 * fear;
    g.beginPath(); g.moveTo(-96, by + 8); g.quadraticCurveTo(-66, by - 10, -30, by + 4 * (1 - fear) - 6 * fear); g.stroke();
    g.beginPath(); g.moveTo(96, by + 8); g.quadraticCurveTo(66, by - 10, 30, by + 4 * (1 - fear) - 6 * fear); g.stroke();
    // eyes: wide whites, dark irises looking at you, a highlight
    for (const ex of [-62, 62]) {
      const oh = (24 + 8 * fear) * (1 - blink);
      g.fillStyle = '#ffffff'; ell(g, ex, -4, 34, Math.max(2, oh)); g.fill();
      if (blink < 0.6) { g.fillStyle = '#2a1a12'; ell(g, ex + (ex < 0 ? 4 : -4), -2, 18, Math.min(20, oh)); g.fill(); g.fillStyle = '#ffffff'; ell(g, ex - 4, -10, 6, 6); g.fill(); }
      g.strokeStyle = '#3a2a22'; g.lineWidth = 4; g.beginPath(); g.ellipse(ex, -4, 34, Math.max(2, oh), 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    }
    // nose and mouth: a small open "o" of fright, or a held breath
    g.fillStyle = SIS.skinD; ell(g, 0, 46, 16, 11); g.fill();
    g.fillStyle = '#5c2a22'; ell(g, 0, 100, 20 + 6 * fear, 14 + 12 * fear); g.fill();
    g.fillStyle = '#c96a5c'; ell(g, 0, 108 + 6 * fear, 12, 5 + 3 * fear); g.fill();
    // cheeks
    g.fillStyle = 'rgba(230,110,100,0.25)'; ell(g, -100, 54, 30, 18); g.fill(); ell(g, 100, 54, 30, 18); g.fill();
    if (o.wet) {
      g.strokeStyle = 'rgba(20,14,10,0.9)'; g.lineWidth = 7; g.lineCap = 'round';
      for (const dx of [-70, -30, 30, 70]) { g.beginPath(); g.moveTo(dx, -150); g.quadraticCurveTo(dx * 1.2, -100, dx * 1.35, -60); g.stroke(); }
      g.fillStyle = 'rgba(210,240,255,0.9)'; for (const [dx, dy] of [[-120, 60], [110, 40], [-20, -130], [60, 150]]) { ell(g, dx, dy, 6, 9); g.fill(); }
    }
    g.restore();
  }

  function sisHeadBack(g, x, y, s, o = {}) {
    const t = o.t || 0;
    g.save(); g.translate(x, y); g.scale(s, s);
    // the face's edge on the right, turned towards you: cheek, a shut eye's lashes, the tip of the nose
    g.fillStyle = SIS.skin; ell(g, 70, 20, 110, 150); g.fill();
    g.strokeStyle = '#3a2a22'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(120, -6); g.quadraticCurveTo(140, 4, 158, -4); g.stroke();
    g.fillStyle = SIS.skinD; ell(g, 170, 40, 14, 12); g.fill();
    g.fillStyle = 'rgba(230,110,100,0.3)'; ell(g, 130, 56, 26, 16); g.fill();
    g.fillStyle = SIS.skinD; ell(g, 40, 20, 26, 36); g.fill();                                    // her ear
    // the back of her head, wet, the parting, and the two tails tied low
    g.fillStyle = SIS.hair; ell(g, -10, -10, 150, 165); g.fill();
    g.strokeStyle = '#4a3a30'; g.lineWidth = 5; g.beginPath(); g.moveTo(-10, -170); g.quadraticCurveTo(-14, -60, -8, 60); g.stroke();
    g.strokeStyle = 'rgba(15,10,8,0.9)'; g.lineWidth = 6;
    for (const dx of [-90, -50, 30, 70]) { g.beginPath(); g.moveTo(dx, -140); g.quadraticCurveTo(dx * 1.05, -40, dx * 1.1, 60); g.stroke(); }
    for (const sx of [-1, 1]) {
      g.save(); g.translate(-10 + sx * 120, 90); g.rotate(sx * 0.18 + Math.sin(t * 2 + sx) * 0.03);
      g.fillStyle = SIS.tie; ell(g, 0, -10, 26, 16); g.fill();
      g.fillStyle = SIS.hair; ell(g, 0, 60, 34, 74); g.fill();
      g.restore();
    }
    g.fillStyle = 'rgba(210,240,255,0.85)'; for (const [dx, dy] of [[-60, 140], [50, 150], [-120, 40]]) { ell(g, dx, dy, 6, 9); g.fill(); }
    g.restore();
  }

  window.P82 = { sisHeadBack,  G, HOLD, SH, ARM, IN, SIS, outside, bonnet, cabin, wheel, arms, beltRelease, backSeat, sisHead, sisHand };
})();
