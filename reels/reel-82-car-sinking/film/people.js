// people.js: the two of you outside the car. Your sister's head is pov.js's (sisHead: pigtails locked to the head);
// you are seen from behind or from above (your face never shows: you are the viewer). Arms are two bones with
// elbows out, never stretched; hands are whole poses.
(() => {
  const C = window.C, D = window.D82, P = window.P82, W = window.W82;
  const { rr, poly, ell, limb, ik, hand, mj, key } = D;
  const clamp = C.clamp, lerp = C.lerp;
  const SIS = P.SIS;
  const YOU = { hair: '#1f1813', hairL: '#33271f', tee: '#e0a63a', teeD: '#c98d27', skin: D.SKIN };
  const KSKIN = { base: SIS.skin, shade: SIS.skinD, light: SIS.skinL, nail: '#e8b9a0' };

  // a child's arm, shoulder S → hand H (thin), with a small hand pose
  function kidArm(g, S, H, side, pose = 'open', dir) {
    const J = ik(S, H, 118, 108, side);
    limb(g, J.E[0], J.E[1], J.H[0], J.H[1], 20, 16); g.fillStyle = SIS.skin; g.fill();
    limb(g, J.S[0], J.S[1], J.E[0], J.E[1], 26, 21); g.fillStyle = SIS.tee; g.fill();
    hand(g, pose, J.H[0], J.H[1], dir ?? Math.atan2(J.H[1] - J.E[1], J.H[0] - J.E[0]), 0.48, side < 0, KSKIN);
  }
  // your arm (adult), sleeve on the upper bone
  function adultArm(g, S, H, side, pose = 'open', dir, s = 0.62) {
    const J = ik(S, H, 190, 175, side);
    limb(g, J.E[0], J.E[1], J.H[0], J.H[1], 30, 23); g.fillStyle = YOU.skin.base; g.fill();
    limb(g, J.S[0], J.S[1], J.E[0], J.E[1], 38, 31); g.fillStyle = YOU.tee; g.fill();
    hand(g, pose, J.H[0], J.H[1], dir ?? Math.atan2(J.H[1] - J.E[1], J.H[0] - J.E[0]), s, side < 0, YOU.skin);
  }
  // the back of your head and your shoulders, from behind (a little above): hair, ears, neck, T-shirt
  function youBack(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.tilt || 0);
    if (!o.noBody) {
      g.fillStyle = o.wet ? '#c4891f' : YOU.tee; rr(g, -190, 90, 380, 420, 150); g.fill();
      g.fillStyle = YOU.teeD; rr(g, -40, 100, 80, 380, 40); g.fill();
      g.fillStyle = YOU.skin.shade; rr(g, -50, 40, 100, 90, 34); g.fill();
    }
    g.fillStyle = YOU.skin.shade; ell(g, -104, -4, 22, 34); g.fill(); ell(g, 104, -4, 22, 34); g.fill();
    g.fillStyle = YOU.hair; ell(g, 0, -20, 108, 122); g.fill();
    g.fillStyle = YOU.hairL; ell(g, -30, -80, 46, 30); g.fill();
    if (o.wet) { g.strokeStyle = 'rgba(200,235,255,0.55)'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-70 + i * 34, -60); g.lineTo(-74 + i * 34, 60); g.stroke(); } }
    g.restore();
  }
  // her, head and shoulders, front view, at the waterline or out of the window: o.arms = [[S,H,pose],..] in local px
  function herFront(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.tilt || 0);
    g.fillStyle = o.wet ? '#e9b21f' : SIS.tee; rr(g, -150, 150, 300, 300, 110); g.fill();
    g.fillStyle = SIS.skinD; rr(g, -45, 120, 90, 80, 30); g.fill();
    for (const A of o.arms || []) kidArm(g, A[0], A[1], A[2], A[3], A[4]);
    P.sisHead(g, 0, 0, 0.92, { fear: o.fear ?? 0.6, t: o.t, blink: o.blink });
    if (o.wet) { g.fillStyle = 'rgba(210,240,255,0.7)'; for (const [dx, dy] of [[-80, -60], [60, -90], [20, 40], [-30, 120]]) { ell(g, dx, dy, 6, 9); g.fill(); } }
    g.restore();
  }

  window.PE82 = { YOU, KSKIN, kidArm, adultArm, youBack, herFront };
})();
