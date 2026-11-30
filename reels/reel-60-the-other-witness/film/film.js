// Reel 60 · The Other Witness (working title, never public). Look test: frame 0.
(() => {
  const { W, H, scene, canvas, clamp, lerp, mulberry32 } = C;
  const D = window.D60, K = window.KIT;
  const { ell, rr, blob, fillInk, ink, fs, ss, shade, head, CAST, INK } = D;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn', '400 30px Mono'];

  // the pavement side of the bus stop, in morning sun: shops, a shutter, the stop's pole (her view, behind you)
  let BG = null;
  function makeStreet() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = '#9ad8f2'; g.fillRect(0, 0, W, H);
    // far buildings, flat and pale
    const r = mulberry32(60);
    let x = -20;
    for (const col of ['#f4d6a8', '#e9b7a3', '#cfe3c8', '#f0c98a', '#d9c6ea', '#f4d6a8']) {
      const w = 170 + r() * 90, top = 120 + r() * 160;
      g.fillStyle = col; g.fillRect(x, top, w, 1100);
      g.strokeStyle = 'rgba(29,25,21,0.55)'; g.lineWidth = 3; g.strokeRect(x, top, w, 1100);
      for (let wy = top + 40; wy < 860; wy += 120) for (let wx = x + 24; wx < x + w - 50; wx += 70) { g.fillStyle = '#5f8fa6'; g.fillRect(wx, wy, 40, 64); g.strokeRect(wx, wy, 40, 64); }
      x += w;
    }
    // the shopfronts at street level: a shutter half up, a sign
    g.fillStyle = '#e8574a'; g.fillRect(0, 880, W, 90); g.strokeStyle = '#1d1915'; g.lineWidth = 4; g.strokeRect(-4, 880, W + 8, 90);
    g.fillStyle = '#fff4dc'; g.font = '700 condensed 64px Bahn'; g.textAlign = 'center'; g.fillText('MOBILE · RECHARGE', 540, 948);
    g.fillStyle = '#b9bcc0'; g.fillRect(0, 970, W, 260);
    g.strokeStyle = 'rgba(29,25,21,0.35)'; g.lineWidth = 3; for (let y = 984; y < 1230; y += 14) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // the pavement
    g.fillStyle = '#e3d6bf'; g.fillRect(0, 1230, W, H - 1230);
    g.strokeStyle = 'rgba(29,25,21,0.25)'; g.lineWidth = 3; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(540 + i * 120, 1230); g.lineTo(540 + i * 420, H); g.stroke(); }
    BG = c;
  }

  // you, from the chest up: the hoodie, the kulhad of chai in your right hand at your chest
  function youBust(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const hood = '#4f78b8', hoodD = '#3c5f96';
    // shoulders
    const body = () => { g.beginPath(); g.moveTo(-420, 1200); g.lineTo(-400, 470); g.bezierCurveTo(-392, 330, -250, 268, -110, 250); g.lineTo(110, 250); g.bezierCurveTo(250, 268, 392, 330, 400, 470); g.lineTo(420, 1200); g.closePath(); };
    body(); fillInk(g, hood, 6);
    shade(g, body, () => { ell(g, -470, 700, 220, 600); }, hoodD);
    // the hood bunched round the neck
    g.beginPath(); g.moveTo(-190, 262); g.bezierCurveTo(-240, 330, -170, 420, 0, 430); g.bezierCurveTo(170, 420, 240, 330, 190, 262); g.bezierCurveTo(120, 300, -120, 300, -190, 262); fillInk(g, hoodD, 6);
    // the neck
    g.beginPath(); g.moveTo(-74, 150); g.lineTo(-80, 290); g.quadraticCurveTo(0, 330, 80, 290); g.lineTo(74, 150); g.closePath(); fillInk(g, CAST.you.skin, 6);
    // drawstrings
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 60, 330); g.quadraticCurveTo(k * 70, 430, k * 56, 520); ink(g, 5); ell(g, k * 56, 530, 9, 14); fillInk(g, '#f4efe4', 4); }
    head(g, CAST.you, { yaw: o.yaw ?? 0, look: o.look || [0, 0], open: o.open ?? 0.55, brow: o.brow ?? 0.8, blink: o.blink ?? 0 });
    // the right forearm (screen left) up from the elbow, the hand round the kulhad at the chest
    const arm = () => { g.beginPath(); g.moveTo(-430, 1000); g.bezierCurveTo(-400, 860, -320, 760, -232, 700); g.lineTo(-150, 800); g.bezierCurveTo(-220, 860, -280, 960, -300, 1060); g.closePath(); };
    arm(); fillInk(g, hood, 6); shade(g, arm, () => { ell(g, -420, 1000, 120, 200); }, hoodD);
    g.save(); g.translate(-150, 640);
    // the clay cup: wide mouth, narrow foot
    const cup = () => { g.beginPath(); g.moveTo(-78, -120); g.lineTo(78, -120); g.lineTo(52, 60); g.quadraticCurveTo(0, 74, -52, 60); g.closePath(); };
    cup(); fillInk(g, '#c4663a', 6);
    shade(g, cup, () => { ell(g, 70, 0, 40, 160); }, '#a14f2a');
    ell(g, 0, -120, 78, 18); fillInk(g, '#8a4a22', 5); ell(g, 0, -116, 66, 12); fs(g, '#c98b4e'); g.fill();
    // the palm behind the cup's left side, four fingers wrapped across its front, the thumb hooked over the rim
    const sk = CAST.you.skin, skD = CAST.you.skinD;
    blob(g, [[-118, -70], [-84, -96], [-60, -60], [-56, 40], [-90, 96], [-128, 60]]); fillInk(g, sk, 5);
    for (let i = 0; i < 4; i++) {
      const y = -62 + i * 34, len = 92 - i * 10;
      g.beginPath(); g.moveTo(-84, y - 14); g.bezierCurveTo(-40, y - 20, -84 + len, y - 16, -84 + len, y + 2); g.bezierCurveTo(-84 + len, y + 18, -40, y + 18, -84, y + 16); g.closePath(); fillInk(g, sk, 4.5);
      g.beginPath(); g.moveTo(-84 + len - 16, y - 8); g.quadraticCurveTo(-84 + len - 4, y + 2, -84 + len - 14, y + 12); ss(g, skD); g.lineWidth = 3; g.stroke();
    }
    g.beginPath(); g.moveTo(-100, -86); g.bezierCurveTo(-90, -150, -30, -150, -10, -122); g.bezierCurveTo(-4, -110, -20, -100, -34, -108); g.bezierCurveTo(-50, -124, -70, -112, -76, -84); g.closePath(); fillInk(g, sk, 4.5);
    g.restore();
    g.restore();
    g.restore();
  }

  // you from behind, close to the lens: the back of the beanie, a little hair at the nape, the hoodie's shoulders
  function youBack(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const hood = '#4f78b8', hoodD = '#3c5f96';
    const body = () => { g.beginPath(); g.moveTo(-440, 1100); g.lineTo(-420, 470); g.bezierCurveTo(-410, 330, -260, 268, -110, 250); g.lineTo(110, 250); g.bezierCurveTo(260, 268, 410, 330, 420, 470); g.lineTo(440, 1100); g.closePath(); };
    body(); fillInk(g, hood, 7); shade(g, body, () => ell(g, 470, 700, 240, 600), hoodD);
    // the hood lying on the back
    g.beginPath(); g.moveTo(-200, 262); g.bezierCurveTo(-260, 420, -150, 600, 0, 610); g.bezierCurveTo(150, 600, 260, 420, 200, 262); g.bezierCurveTo(120, 300, -120, 300, -200, 262); fillInk(g, hoodD, 7);
    g.beginPath(); g.moveTo(-74, 120); g.lineTo(-80, 290); g.quadraticCurveTo(0, 320, 80, 290); g.lineTo(74, 120); g.closePath(); fillInk(g, CAST.you.skin, 7);
    head(g, CAST.you, { yaw: Math.PI });
    // the back of the head is short dark hair from the cuff down to a tapered nape
    g.beginPath(); g.moveTo(-178, -110); g.bezierCurveTo(-186, 20, -120, 150, -50, 176); g.quadraticCurveTo(0, 150, 50, 176); g.bezierCurveTo(120, 150, 186, 20, 178, -110); g.closePath(); fillInk(g, CAST.you.hair, 6);
    D.beanie(g, CAST.you, Math.PI, 6, true);
    g.restore();
  }
  // the thief from the hips up: a blue denim shirt over a white tee, walking; the head turns to the lens on o.look
  const DENIM = { body: '#4a7fbf', shade: '#3a6699', seam: '#e6c46a' };
  function thiefUpper(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const L = CAST.thief, sk = L.skin;
    // the far arm behind (swinging)
    D.arm(g, [-250, 380], o.farHand || [-300, 900], { sleeve: DENIM.shade, skin: L.skinD, bend: -1, cuff: 0.8, pose: 'open', side: -1 });
    const body = () => { g.beginPath(); g.moveTo(-300, 1300); g.lineTo(-290, 470); g.bezierCurveTo(-292, 330, -200, 280, -100, 262); g.lineTo(100, 262); g.bezierCurveTo(200, 280, 292, 330, 290, 470); g.lineTo(300, 1300); g.closePath(); };
    body(); fillInk(g, DENIM.body, 6); shade(g, body, () => ell(g, -380, 800, 200, 640), DENIM.shade);
    // the open collar, the white tee, the buttons and a pocket
    g.beginPath(); g.moveTo(-100, 262); g.lineTo(-30, 470); g.lineTo(30, 470); g.lineTo(100, 262); g.closePath(); fillInk(g, '#f5f2ea', 5);
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 100, 262); g.lineTo(k * 160, 300); g.lineTo(k * 60, 420); g.closePath(); fillInk(g, DENIM.body, 5); }
    g.beginPath(); g.moveTo(0, 470); g.lineTo(0, 1300); ink(g, 4); for (let i = 0; i < 5; i++) { ell(g, 22, 520 + i * 150, 9, 9); fillInk(g, '#f5f2ea', 3); }
    rr(g, -230, 560, 130, 140, 10); ink(g, 4);
    g.beginPath(); g.moveTo(-74, 120); g.lineTo(-80, 290); g.quadraticCurveTo(0, 320, 80, 290); g.lineTo(74, 120); g.closePath(); fillInk(g, sk, 6);
    head(g, L, { yaw: o.yaw ?? 0, look: o.look || [0, 0], smile: o.smile || 0, brow: o.brow || 0 });
    // the near arm (reaching out on o.reach)
    D.arm(g, [250, 380], o.hand || [300, 900], { sleeve: DENIM.body, skin: sk, bend: 1, cuff: 0.8, pose: o.pose || 'open' });
    g.restore();
  }

  scene({
    name: 'look', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; K.clear(g); g.save();
      if (!BG) makeStreet();
      if (t >= 7 && t < 9) {
        // look test: over your shoulder at the bus stop, the moment he looks at you
        g.fillStyle = '#9ad8f2'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#5d5a57'; g.fillRect(0, 1040, W, 200); g.fillStyle = '#d8ccb4'; g.fillRect(0, 1180, W, 740);
        D.bus(g, -540, 1120, 1.0, { doors: 0.9 });
        D.her(g, 610, 560, 0.42, { yaw: Math.PI, bag: 1 });
        thiefUpper(g, 330, 640, 0.6, { yaw: 0.25, look: [0.55, 0.1], hand: [520, 760], pose: 'grip' });
        youBack(g, 150, 1370, 1.05);
        g.restore(); return;
      }
      if (t >= 5 && t < 7) {
        g.fillStyle = '#9ad8f2'; g.fillRect(0, 0, W, H); g.fillStyle = '#5d5a57'; g.fillRect(0, 1000, W, 920);
        D.bus(g, -300, 1000, 0.62, { doors: 0.8, faces: [{ x: 1430, L: CAST.thief, bag: true, shirt: '#3d6fa8', look: [0.4, 0] }, { x: 620, L: CAST.f1 }] });
        g.restore(); return;
      }
      if (t >= 3 && t < 5) {
        // look test: her, from behind, half-turned, and facing you
        g.fillStyle = '#9ad8f2'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#e3d6bf'; g.fillRect(0, 1200, W, 720);
        const yaws = [Math.PI, Math.PI * 0.55, 0.0];
        yaws.forEach((yw, i) => D.her(g, 190 + i * 340, 520, 0.42, { yaw: yw, bag: i === 0 ? 1 : 0, grab: i === 2 ? 0.8 : 0, open: i === 2 ? 0.45 : 0, brow: i === 2 ? 0.8 : 0, look: [0, 0] }));
        g.restore(); return;
      }
      if (t >= 1 && t < 3) {
        // look test: the two lineups
        g.fillStyle = '#f6efe0'; g.fillRect(0, 0, W, H);
        const mine = t < 2, keys = mine ? ['f1', 'thief', 'f3', 'f4', 'f5', 'f6'] : ['h1', 'h2', 'h3', 'you', 'h5', 'h6'];
        const cw = 280, ch = 380, gx = 16, x0 = 80, y0 = 560;
        keys.forEach((k, i) => D.mugshot(g, CAST[k], x0 + (i % 3) * (cw + gx), y0 + Math.floor(i / 3) * (ch + 20), cw, ch, i + 1, { s: 0.6 }));
        g.restore(); return;
      }
      g.drawImage(BG, 0, 0);
      youBust(g, 520, 960, 0.92, { open: 0.5 });
      // the claim
      g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK;
      g.font = '700 condensed 120px Bahn'; g.lineWidth = 20; g.strokeText("YOU'RE THE", 515, 400); g.fillStyle = '#fffaf0'; g.fillText("YOU'RE THE", 515, 400);
      g.font = '700 condensed 156px Bahn'; g.lineWidth = 24; g.strokeText('ONLY WITNESS', 515, 548); g.fillStyle = '#ffcc1a'; g.fillText('ONLY WITNESS', 515, 548);
      g.restore();
    },
  });

  window.UI.endcard();
  C.start();
})();
