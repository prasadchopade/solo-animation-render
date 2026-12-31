// The photograph. One picture, seven states of it (film/plates), and a few words. A pure function of t.
// The clock is film/timing.js (written by place_vo.py from the voice). LOOK 'a' = as designed, 'b' = stronger contrast.
// From T.close to T.out nothing in the picture changes but the number in her eye: the viewer's own eye is the camera.
(() => {
  const { scene, canvas, clamp, W, H } = C;
  const K = window.KIT, U = window.UI, T = window.T;
  const LOOK = window.LOOK || 'a';
  C.fonts = ['700 condensed 132px Bahn', '700 semi-condensed 60px Bahn'];

  const EYE = { x: 598.8, y: 774.2 };                       // the pupil that turns red (tools/portrait.py eye_px)
  const BOX = { x: 510, y: 690, w: 380, h: 160 };           // where the eye patches go (tools/build_plates.py BOX)
  const RED = '#ff2c1e', PALE = '#ecf6fc', PAPER = '#cfccc4', INK = '#4b4945';
  const PLATES = ['none', 'open', 'door', 'half', 'close', 'empty'], EYES = ['half_lid', 'shut', 'blank'];
  const F = 1 / C.FPS;
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

  // film grain that lives until he's behind her, then stops dead with everything else
  let TILE = null;
  function grainTile() {
    const n = 420, c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d'), im = g.createImageData(n, n), r = C.mulberry32(2026);
    for (let i = 0; i < im.data.length; i += 4) {
      const u = Math.sqrt(-2 * Math.log(1 - r() * 0.999999)) * Math.cos(6.283185 * r());
      im.data[i] = im.data[i + 1] = im.data[i + 2] = clamp(128 + 44 * u, 0, 255); im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return c;
  }
  function grain(g, t) {
    const f = Math.floor(Math.min(t, T.close) * 12 + 1e-6), r = C.mulberry32(500 + f);
    const ox = Math.floor(r() * 420), oy = Math.floor(r() * 420);
    g.save();
    g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.30;
    g.scale(1.35, 1.35); g.translate(-ox, -oy);
    g.fillStyle = g.createPattern(TILE, 'repeat'); g.fillRect(0, 0, W / 1.35 + 421, H / 1.35 + 421);
    g.restore();
  }

  // a patch of her face, feathered into the plate under it
  function patch(g, S, name, a = 1) {
    if (a <= 0) return;
    const p = S.soft, x = S.softC;
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, BOX.w, BOX.h);
    x.drawImage(S.img[name], 0, 0);
    x.globalCompositeOperation = 'destination-in';
    for (const [cx, rx] of name === 'blank' ? [[EYE.x, 72]] : [[540 + 163, 168]]) {
      x.save(); x.translate(cx - BOX.x, EYE.y - 3 - BOX.y); x.scale(rx, name === 'blank' ? 44 : 66);
      const q = x.createRadialGradient(0, 0, 0.72, 0, 0, 1); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = q; x.fillRect(-9, -9, 18, 18); x.restore();
    }
    g.save(); g.globalAlpha = a; g.drawImage(p, BOX.x, BOX.y); g.restore();
  }

  function redPupil(g, t) {
    const u = smooth((t - T.red) / 0.16);
    if (u <= 0) return;
    const live = 1 - smooth((t - (T.close - 0.4)) / 0.4);                     // it breathes until everything stops
    const r = 15.5 * (0.35 + 0.65 * u) * (1 + 0.07 * live * Math.sin((t - T.red) * 4.4));
    g.save();
    const q = g.createRadialGradient(EYE.x, EYE.y, r * 0.6, EYE.x, EYE.y, r * 2.5);
    q.addColorStop(0, `rgba(190,22,14,${0.85 * u})`); q.addColorStop(0.35, `rgba(140,14,10,${0.45 * u})`); q.addColorStop(1, 'rgba(120,10,8,0)');
    g.fillStyle = q; g.beginPath(); g.arc(EYE.x, EYE.y, r * 2.5, 0, 6.2832); g.fill();
    g.fillStyle = RED; g.globalAlpha = u; g.beginPath(); g.arc(EYE.x, EYE.y, r, 0, 6.2832); g.fill();
    g.restore();
  }

  function type(g, s, x, y, size, o = {}) {
    g.save();
    g.font = o.wide ? `700 semi-condensed ${size}px Bahn` : `700 condensed ${size}px Bahn`;
    g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic'; g.globalAlpha = o.a ?? 1;
    if (o.shade) {
      g.shadowColor = `rgba(2,12,30,${o.shade})`; g.shadowBlur = o.blur || 16; g.fillStyle = o.color || '#fff';
      g.fillText(s, x, y); g.fillText(s, x, y);
      g.shadowColor = 'transparent';
    }
    g.fillStyle = o.color || '#fff'; g.fillText(s, x, y);
    g.restore();
  }
  const on = (list, t) => list.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);

  scene({
    name: 'photograph', from: 'hook', to: 'end',
    build(root, S) {
      S.g = canvas(root);
      S.img = {};
      const hold = C.el('div', { style: 'position:absolute;left:0;top:0;width:1px;height:1px;overflow:hidden;opacity:0' }, root);
      for (const n of PLATES) S.img[n] = C.el('img', { src: `plates/${LOOK}/${n}.jpg` }, hold);
      for (const n of EYES) S.img[n] = C.el('img', { src: `plates/${LOOK}/${n}.png` }, hold);
      S.soft = document.createElement('canvas'); S.soft.width = BOX.w; S.soft.height = BOX.h; S.softC = S.soft.getContext('2d');
      TILE = grainTile();
    },
    run(t, b, S) {
      const g = S.g; K.clear(g);
      const paper = smooth((t - T.out) / (4 * F)), back = smooth((t - T.empty) / (6 * F));
      if (paper < 1) {
        // which picture, with a two-frame change: he doesn't walk, he's simply nearer
        const steps = [[-1, 'none'], [T.open, 'open'], [T.door, 'door'], [T.half, 'half'], [T.close, 'close']];
        let i = steps.length - 1; while (t < steps[i][0] - 1e-6) i--;
        const mix = i ? clamp((t - steps[i][0]) / (2 * F) + 0.5) : 1;
        if (mix < 1) g.drawImage(S.img[steps[i - 1][1]], 0, 0);
        g.globalAlpha = mix; g.drawImage(S.img[steps[i][1]], 0, 0); g.globalAlpha = 1;
        const n = t >= T.one ? 1 : t >= T.count ? 10 - Math.floor(t - T.count + 1e-6) : 0;
        if (n) patch(g, S, 'blank'); else redPupil(g, t);
        // one blink. The door opens while her eyes are shut
        const bl = t - T.blink;
        if (bl >= -1e-6 && bl < 8 * F - 1e-6) patch(g, S, bl < 2 * F - 1e-6 || bl >= 6 * F - 1e-6 ? 'half_lid' : 'shut');
        // the light behind an old film is never quite steady, until it is
        const live = 1 - smooth((t - (T.close - 0.3)) / 0.3), fl = live * 0.030 * S.noise(t * 7);
        if (Math.abs(fl) > 0.001) { g.fillStyle = fl > 0 ? `rgba(190,220,240,${fl})` : `rgba(0,0,0,${-fl})`; g.fillRect(0, 0, W, H); }
        grain(g, t);
        if (n) type(g, String(Math.max(1, n)), EYE.x, EYE.y + 31, 88, { wide: true, color: t >= T.one ? PALE : RED });
        const ho = 1 - smooth((t - T.head) / (5 * F));
        if (ho > 0) { type(g, 'SHE CAN GET OUT', 530, 1402, 132, { a: ho, shade: 0.9, blur: 26 }); type(g, 'OF YOUR PHONE', 530, 1520, 132, { a: ho, shade: 0.9, blur: 26 }); }
        const s = on(T.say, t);
        if (s) type(g, s[2], EYE.x + 22, EYE.y + 100, 58, { wide: true, shade: 0.85, blur: 12 });
        for (const [a, w, k] of T.his) if (t >= a - 1e-6) type(g, w, 394, 768 + k * 110, 119, { align: 'right', color: '#070b11' });
      }
      if (paper > 0) {
        g.globalAlpha = paper; g.fillStyle = PAPER; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
        const s = on(T.paper, t);
        if (s) type(g, s[2], EYE.x, EYE.y + 22, 62, { wide: true, color: INK });
      }
      if (back > 0) { g.globalAlpha = back; g.drawImage(S.img.empty, 0, 0); if (back >= 1) grain(g, T.close); g.globalAlpha = 1; }
    },
  });
  C.SCENES[C.SCENES.length - 1].noise = C.noise1(77);

  U.endcard();
  C.start();
})();
