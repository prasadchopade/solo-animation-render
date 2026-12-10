// Reel 78 · Stay or Switch? — the picture. Every scene is a pure function of t (seek(t) contract).
// Look test: the stage and the doors (draft; the shots come once the story passes HQ).
(() => {
  const { scene, canvas } = C;
  const K = window.KIT, U = window.UI, D = window.D;
  C.fonts = ['700 condensed 100px Bahn', '700 100px Fredoka', '400 30px Mono'];

  scene({
    name: 'look', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; K.clear(g);
      g.save();
      K.cam(g, { s: 1 });
      D.stageBack(g, { t, floorY: 1180 });
      const W = 228, H = 480, Y = 600, xs = [140, 426, 712];
      const goatIn = (g2, x, y, w, h) => D.goat(g2, x + w / 2, y + h - 8, 0.95, { chew: (Math.sin(t * 9) + 1) / 2, chewPhase: t * 1.5, look: 0, blink: 0, ear: 0.2 });
      xs.forEach((x, i) => D.door(g, x, Y, W, H, { num: i + 1, t, open: i === 2 ? 0.92 : 0, picked: i === 0 ? 1 : 0,
        glow: i === 1 ? 0.6 : 0, inside: i === 2 ? goatIn : null }));
      D.goat(g, 300, 1760, 1.1, { chew: 0.2, look: 0.3, blink: 0, ear: -0.2, brow: t > 0.5 ? 1 : 0 });
      D.host(g, 780, 1620, 0.95, { t, mic: true, lPose: 'grip', rPose: t > 0.5 ? 'open' : 'point', lArm: { x: 22, y: -318 }, lFore: 0.6,
        rArm: t > 0.5 ? { x: -170, y: -340 } : { x: -70, y: -250 }, mouth: t > 0.5 ? 2 : 0, brows: t > 0.5 ? 0.6 : 0, look: { x: -0.6, y: 0 }, wink: 0 });
      if (t > 0.5) { D.car(g, 540, 1880, 1.1, {}); for (let i = 0; i < 6; i++) D.envelope(g, 160 + i * 140, 1330 + (i % 2) * 60, 170, -0.3 + i * 0.12, { phd: i % 3 === 0, seed: i + 1 }); }
      else D.youHand(g, { x: 1000, y: 2050 }, { x: 610, y: 1250 }, 'point', 120);
      g.restore();
    },
  });

  U.endcard();
  C.start();
})();
