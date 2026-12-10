// office.js — reel 69's people and places: the boss's face (in a round inset on his side of the split), the compose
// box he types into, and the open office seen from above for the pull-back. Pure functions of their arguments.
(() => {
  const C = window.C, D = window.D;
  const { clamp, lerp } = C;
  const { PAL, rr, setFont, cursor, balloon, mark, TAU } = D;

  // ------------------------------------------------------------------ the boss: tired, kind, never a villain
  // o: { talk 0..1 (mouth open), blink 0..1, look [dx, dy], sigh 0..1 (shoulders drop, eyes half shut) }
  function bossFace(g, cx, cy, R, o = {}) {
    const k = R / 120, look = o.look || [0, 0.6], blink = clamp(o.blink || 0), sigh = clamp(o.sigh || 0);
    mark(g, cx - R, cy - R, 2 * R, 2 * R, 'face');
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
    const bg = g.createLinearGradient(cx, cy - R, cx, cy + R); bg.addColorStop(0, '#dfe9f5'); bg.addColorStop(1, '#c4d4e8');
    g.fillStyle = bg; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    g.translate(cx, cy + 14 * k + 6 * k * sigh); g.scale(k, k);
    // shirt and shoulders
    g.fillStyle = PAL.shirtHim; g.beginPath(); g.moveTo(-130, 140); g.quadraticCurveTo(-120, 60, -46, 50); g.lineTo(46, 50); g.quadraticCurveTo(120, 60, 130, 140); g.closePath(); g.fill();
    g.fillStyle = PAL.shirtHim2; g.beginPath(); g.moveTo(-26, 50); g.lineTo(0, 86); g.lineTo(26, 50); g.closePath(); g.fill();   // the open collar
    g.fillStyle = PAL.skinHim2; g.fillRect(-20, 30, 40, 30);                                                                      // neck
    // head
    g.fillStyle = PAL.skinHim; g.beginPath(); g.ellipse(0, -20, 58, 70, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(-58, -14, 10, 16, 0, 0, TAU); g.ellipse(58, -14, 10, 16, 0, 0, TAU); g.fill();                     // ears
    // hair, short, grey at the temples
    g.fillStyle = PAL.hairHim; g.beginPath(); g.moveTo(-60, -28); g.quadraticCurveTo(-64, -96, 0, -96); g.quadraticCurveTo(64, -96, 60, -28);
    g.quadraticCurveTo(52, -62, 20, -66); g.quadraticCurveTo(-28, -70, -52, -52); g.closePath(); g.fill();
    g.fillStyle = PAL.hairGrey; g.beginPath(); g.ellipse(-56, -40, 7, 16, 0.2, 0, TAU); g.ellipse(56, -40, 7, 16, -0.2, 0, TAU); g.fill();
    // brows: raised in the middle (tired, a bit worried)
    g.strokeStyle = PAL.hairHim; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-40, -36); g.quadraticCurveTo(-24, -44 - 3 * sigh, -10, -40 - 4 * sigh); g.stroke();
    g.beginPath(); g.moveTo(40, -36); g.quadraticCurveTo(24, -44 - 3 * sigh, 10, -40 - 4 * sigh); g.stroke();
    // eyes, heavy-lidded, looking down at the phone
    const lid = clamp(0.45 + 0.3 * sigh + blink);
    for (const s of [-1, 1]) {
      const ex = s * 24, ey = -16;
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ex, ey, 12, 9, 0, 0, TAU); g.fill();
      g.fillStyle = PAL.pupil; g.beginPath(); g.arc(ex + look[0] * 4, ey + look[1] * 4, 5.5, 0, TAU); g.fill();
      g.fillStyle = PAL.skinHim; g.fillRect(ex - 14, ey - 11, 28, 22 * lid);                       // the upper lid
      g.strokeStyle = PAL.skinHim2; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ex - 12, ey - 11 + 22 * lid); g.lineTo(ex + 12, ey - 11 + 22 * lid); g.stroke();
      g.strokeStyle = 'rgba(90, 50, 35, 0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(ex, ey + 6, 11, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke();   // bags
    }
    // glasses
    g.strokeStyle = '#3a3f4d'; g.lineWidth = 3.5;
    rr(g, -42, -30, 36, 28, 8); g.stroke(); rr(g, 6, -30, 36, 28, 8); g.stroke();
    g.beginPath(); g.moveTo(-6, -18); g.lineTo(6, -18); g.stroke();
    // nose and mouth
    g.strokeStyle = PAL.skinHim2; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(-6, 12, 2, 16); g.stroke();
    const m = clamp(o.talk || 0);
    if (m > 0.05) { g.fillStyle = '#5b2f25'; g.beginPath(); g.ellipse(0, 34, 12, 3 + 9 * m, 0, 0, TAU); g.fill(); }
    else { g.strokeStyle = '#6a3a2c'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-13, 35); g.quadraticCurveTo(0, 32, 13, 35); g.stroke(); }
    g.restore();
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
  }

  // the compose box at the foot of his screen: what he typed, a caret after it
  function composeBox(g, x, y, w, text, o = {}) {
    const h = 74, a = o.alpha ?? 1; if (a <= 0.003) return;
    g.save(); g.globalAlpha *= a;
    mark(g, x, y, w, h, 'compose');
    g.fillStyle = '#f2f3f8'; g.strokeStyle = '#d6d9e6'; g.lineWidth = 2; rr(g, x, y, w, h, 22); g.fill(); g.stroke();
    let fs = 30; setFont(g, fs, 400);
    while (fs > 18 && g.measureText(text).width > w - 50) { fs -= 1; setFont(g, fs, 400); }   // the six words always fit
    g.fillStyle = PAL.uiInk; g.textAlign = 'left';
    g.fillText(text, x + 22, y + 47);
    if (o.caret) { const tw = g.measureText(text).width; g.fillStyle = PAL.cursor; g.fillRect(x + 26 + tw, y + 20, 4, 36); }
    g.restore();
  }

  // ------------------------------------------------------------------ the open office, seen from above
  // world: x 0..1080 across, depth y; the camera (sc, cx, cy) is applied by the caller. Desks are laid out in rows.
  const DESKS = [];
  (() => {
    const r = C.mulberry32(77);
    const rows = [[1040, 2], [820, 3], [600, 3], [420, 4]];               // y of the row, desks in it (far rows smaller)
    rows.forEach(([y, n], ri) => {
      const k = 1 - ri * 0.11, span = 1000 + ri * 200, x0 = 510 - span / 2;
      for (let i = 0; i < n; i++) {
        const x = x0 + span * (i + 0.5) / n;
        DESKS.push({ x, y, k, row: ri, skin: ['#c08a64', '#8f5d40', '#a8714f', '#6e472f', '#d1a07c'][Math.floor(r() * 5)],
          shirt: ['#a9c7e8', '#f2b5a3', '#b8d8b0', '#d9c4f0', '#f5d58a', '#9fb1c9', '#e8e8e8'][Math.floor(r() * 7)],
          hair: ['#2b2522', '#3d2b20', '#1c1a1a', '#5a3d2b'][Math.floor(r() * 4)], seed: r() * 100, bun: r() < 0.35 });
      }
    });
  })();
  // the two desks of the story, set by hand in the front row: his on the left, yours on the right, twelve steps apart
  for (let i = DESKS.length - 1; i >= 0; i--) if (DESKS[i].row === 0) DESKS.splice(i, 1);
  const HIS = { x: 270, y: 1080, k: 1, row: 0, skin: PAL.skinHim, shirt: PAL.shirtHim, hair: PAL.hairHim, seed: 3, style: 4, him: true };
  const YOURS = { x: 750, y: 1080, k: 1, row: 0, skin: PAL.skinYou, shirt: PAL.sleeveYou, hair: '#241c18', seed: 8, style: 4, you: true };
  DESKS.push(HIS, YOURS);
  // a seated figure from behind and a little above, head bowed: back and shoulders, upper arms reaching forward, a
  // bowed head with hair of their own. The two people of the story hold a phone out to the side, its glass to the camera.
  const HELD = { dx: 70, dy: 18, w: 34, h: 60, r: 0.28 };     // the held phone, in a figure's own units
  function heldPhone(g, d, o = {}) {
    g.save(); g.translate(HELD.dx, HELD.dy); g.rotate(HELD.r);
    g.fillStyle = d.you ? PAL.caseYou : PAL.caseHim; rr(g, -HELD.w / 2 - 3, -HELD.h / 2 - 3, HELD.w + 6, HELD.h + 6, 8); g.fill();
    g.fillStyle = PAL.phone; rr(g, -HELD.w / 2, -HELD.h / 2, HELD.w, HELD.h, 6); g.fill();
    g.fillStyle = PAL.screen; rr(g, -HELD.w / 2 + 3, -HELD.h / 2 + 3, HELD.w - 6, HELD.h - 6, 4); g.fill();
    g.fillStyle = '#ffeab8'; g.fillRect(-HELD.w / 2 + 6, -HELD.h / 2 + 14, HELD.w - 12, 7);       // the tag, tiny
    g.restore();
    // the hand round it
    g.fillStyle = d.skin; g.beginPath(); g.ellipse(HELD.dx - 6, HELD.dy + 24, 13, 10, 0.4, 0, TAU); g.fill();
  }
  function person(g, d, t, o = {}) {
    const k = d.k, sd = d.seed || 1;
    const bob = Math.sin(t * 1.3 + sd) * 1.5;               // breathing
    g.save(); g.translate(d.x, d.y + 70 * k); g.scale(k, k);
    g.fillStyle = 'rgba(30, 40, 60, 0.10)'; g.beginPath(); g.ellipse(0, 62, 74, 22, 0, 0, TAU); g.fill();
    // chair back
    g.fillStyle = '#7d8799'; rr(g, -46, 18, 92, 60, 18); g.fill();
    // back and shoulders
    g.fillStyle = d.shirt;
    g.beginPath(); g.moveTo(-58, 70); g.quadraticCurveTo(-64, -6 + bob, -30, -14 + bob); g.lineTo(30, -14 + bob); g.quadraticCurveTo(64, -6 + bob, 58, 70); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(-2, -8 + bob, 4, 70);                       // the seam down the back
    // upper arms reaching forward
    g.fillStyle = d.shirt; g.beginPath(); g.ellipse(-56, 10 + bob, 15, 30, 0.25, 0, TAU); g.ellipse(56, 10 + bob, 15, 30, -0.25, 0, TAU); g.fill();
    // neck and the bowed head
    g.fillStyle = d.skin; rr(g, -11, -28 + bob, 22, 18, 6); g.fill();
    const hy = -42 + bob + 4;
    g.beginPath(); g.ellipse(0, hy, 30, 33, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(-30, hy + 2, 5, 9, 0, 0, TAU); g.ellipse(30, hy + 2, 5, 9, 0, 0, TAU); g.fill();       // ears
    g.fillStyle = d.hair;
    const style = d.style || Math.floor(sd * 7) % 4;
    g.beginPath(); g.ellipse(0, hy - 4, 31, 31, 0, Math.PI * 0.92, Math.PI * 2.08); g.fill();
    if (style === 1) { g.beginPath(); g.arc(0, hy - 30, 12, 0, TAU); g.fill(); }                               // a bun on top
    if (style === 2) { rr(g, -22, hy - 6, 44, 46, 18); g.fill(); }                                              // hair to the collar
    if (style === 3) { for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(i * 11, hy - 26 + Math.abs(i) * 4, 10, 0, TAU); g.fill(); } } // curls
    if (d.him) { g.fillStyle = PAL.hairGrey; g.beginPath(); g.ellipse(-26, hy - 8, 3.5, 7, 0.2, 0, TAU); g.ellipse(26, hy - 8, 3.5, 7, -0.2, 0, TAU); g.fill();
      g.strokeStyle = '#3a3f4d'; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, hy - 4); g.lineTo(-22, hy - 6); g.moveTo(30, hy - 4); g.lineTo(22, hy - 6); g.stroke(); }  // grey temples, glasses arms
    if ((d.him || d.you) && o.held !== false) heldPhone(g, d);
    if (d.him || d.you) mark(g, -62, -80, 170, 150, d.him ? 'him' : 'you');
    g.restore();
  }
  // where a story figure's held phone sits, in world units (the pull-back lands the split's phones there)
  function heldAt(d) {
    const k = d.k;
    return { x: d.x + HELD.dx * k, y: d.y + 70 * k + HELD.dy * k, w: HELD.w * k, h: HELD.h * k, r: HELD.r };
  }
  function desk(g, d, t, o = {}) {
    const k = d.k, w = 200 * k, h = 70 * k;
    g.fillStyle = 'rgba(30, 40, 60, 0.10)'; rr(g, d.x - w / 2 + 6, d.y - h / 2 + 12, w, h, 10 * k); g.fill();
    g.fillStyle = PAL.desk; rr(g, d.x - w / 2, d.y - h / 2, w, h, 10 * k); g.fill();
    g.fillStyle = PAL.deskEdge; g.fillRect(d.x - w / 2 + 6 * k, d.y + h / 2 - 2, w - 12 * k, 10 * k);
    // the monitor, with the same little cursor on it
    const mw = 92 * k, mh = 60 * k, mx = d.x - mw / 2, my = d.y - h / 2 - mh + 8 * k;
    g.fillStyle = '#2b3040'; rr(g, mx, my, mw, mh, 6 * k); g.fill();
    g.fillStyle = '#eef1fb'; rr(g, mx + 4 * k, my + 4 * k, mw - 8 * k, mh - 8 * k, 4 * k); g.fill();
    const blink = o.blink || 0;
    if (blink > 0) { g.fillStyle = `rgba(200, 178, 255, ${0.55 * blink})`; rr(g, mx - 6 * k, my - 6 * k, mw + 12 * k, mh + 12 * k, 10 * k); g.fill(); }
    cursor(g, d.x, my + mh / 2 + 2 * k, { h: 52 * k, blink, noMark: true, look: [Math.sin(d.seed + t * 0.7) * 0.6, 0.2] });
  }

  // the city through the back windows at dusk; every lit window has the same cursor in it
  function cityWindows(g, t, o = {}) {
    const y0 = o.y0 ?? 40, h = o.h ?? 190;
    const sky = g.createLinearGradient(0, y0, 0, y0 + h); sky.addColorStop(0, '#4b4f8c'); sky.addColorStop(1, '#f0a67a');
    g.fillStyle = '#e8edf4'; g.fillRect(-600, y0 - 40, 2280, h + 70);
    for (let i = 0; i < 7; i++) {
      const x = -330 + i * 290, w = 250;
      g.save(); rr(g, x, y0, w, h, 8); g.clip();
      g.fillStyle = sky; g.fillRect(x, y0, w, h);
      const r = C.mulberry32(900 + i);
      for (let b = 0; b < 4; b++) {
        const bx = x + b * 66 + r() * 10, bh = 70 + r() * 110, by = y0 + h - bh;
        g.fillStyle = '#2b2f55'; g.fillRect(bx, by, 52, bh);
        for (let wy = by + 10; wy < y0 + h - 10; wy += 22) for (let wx = bx + 8; wx < bx + 46; wx += 16) {
          if (r() < 0.55) { g.fillStyle = '#ffd98a'; g.fillRect(wx, wy, 8, 12);
            if (o.blink != null && r() < 0.5) { g.fillStyle = o.blink > 0.5 ? 'rgba(38,43,64,0.25)' : '#262b40'; g.fillRect(wx + 3, wy + 2, 2, 8); } }
        }
      }
      g.restore();
      g.strokeStyle = '#c9d2df'; g.lineWidth = 8; rr(g, x, y0, w, h, 8); g.stroke();
    }
  }

  // the whole floor: rows of desks back to front, balloons of words drifting between them
  function office(g, t, o = {}) {
    g.fillStyle = '#dfe5ee'; g.fillRect(-1200, -400, 3480, 3000);
    // floor tiles
    g.strokeStyle = 'rgba(160, 175, 200, 0.35)'; g.lineWidth = 2;
    for (let y = 300; y < 1700; y += 120) { g.beginPath(); g.moveTo(-1200, y); g.lineTo(2280, y); g.stroke(); }
    cityWindows(g, t, { y0: 20, h: 170, blink: o.blink });
    const rows = [...DESKS].sort((a, b) => a.y - b.y);
    for (const d of rows) { desk(g, d, t, { blink: o.blink }); person(g, d, t, { held: o.held }); }
    // the twelve steps between his desk and yours: a dotted path of footprints
    if (o.steps && HIS && YOURS) {
      const a = clamp(o.steps);
      for (let i = 0; i < 12; i++) {
        const u = (i + 0.5) / 12, x = lerp(HIS.x + 90, YOURS.x - 90, u), y = HIS.y + 150 + Math.sin(u * Math.PI) * 40 + (i % 2 ? 10 : -10);
        g.globalAlpha = clamp(a * 12 - i); g.fillStyle = 'rgba(70, 80, 110, 0.4)';
        g.save(); g.translate(x, y); g.rotate(1.45 + (i % 2 ? 0.12 : -0.12));                 // a shoe print: sole and heel
        g.beginPath(); g.ellipse(0, -5, 7.5, 10, 0, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(0, 11, 6, 5.5, 0, 0, TAU); g.fill();
        g.restore(); g.globalAlpha = 1;
      }
    }
    // balloons of words drifting from desk to desk over people's heads
    const r = C.mulberry32(41);
    for (let i = 0; i < 11; i++) {
      const A = DESKS[Math.floor(r() * DESKS.length)], B = DESKS[Math.floor(r() * DESKS.length)];
      const ph = (t * 0.18 + r()) % 1, s = (0.12 + 0.1 * Math.sin(Math.PI * ph)) * ((A.k + B.k) / 2);
      const x = lerp(A.x, B.x, ph), y = lerp(A.y, B.y, ph) - 120 - 110 * Math.sin(Math.PI * ph);
      balloon(g, x, y, s, { rx: 300, ry: 340, t, seed: i, wob: 0.8 });
    }
  }

  window.OFFICE = { bossFace, composeBox, office, DESKS, HIS, YOURS, person, desk, heldAt };
})();
