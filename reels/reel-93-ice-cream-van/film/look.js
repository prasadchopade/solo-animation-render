// drawing sheets for tools/look.mjs (not part of the film)
(async () => {
  const q = new URLSearchParams(location.search), w = +q.get('w'), h = +q.get('h'), what = q.get('what');
  const c = document.getElementById('c'); c.width = w; c.height = h; const g = c.getContext('2d'), G = P.Pen(g);
  await Promise.all(['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn'].map((f) => document.fonts.load(f)));
  const S = {
    faces() {
      g.fillStyle = '#37b7e6'; g.fillRect(0, 0, w, h);
      const put = (x, y, s, fn) => { G.save().move(x, y).scl(s); fn(); G.restore(); };
      put(270, 330, 1.7, () => W.thiefHead(G, { look: [0, 5], brows: 0.3 }));
      put(800, 340, 1.7, () => W.thiefSide(G, {}));
      put(1330, 330, 1.7, () => { W.copBust(G); W.copHead(G, { smile: 0.6 }); });
      put(270, 900, 1.7, () => W.kidHead(G, {}));
      put(800, 900, 1.7, () => W.kidHead(G, { m: { w: 30, h: 34, up: 8 }, brows: 0.6, look: [4, -4] }));
      put(1330, 880, 1.5, () => W.tallHead(G, { brows: 0.4 }));
    },
    hands() {
      g.fillStyle = '#37b7e6'; g.fillRect(0, 0, w, h);
      const put = (x, y, s, fn) => { G.save().move(x, y).scl(s); fn(); G.restore(); };
      const J = { c: '#1fa35c', d: '#0f6a41', l: '#63cf8d' };
      put(80, 170, 1.9, () => W.HANDS.reach(G, P && W.SK.a));
      put(480, 170, 1.9, () => W.HANDS.grip(G, W.SK.a));
      put(860, 170, 1.9, () => W.HANDS.rest(G, W.SK.c));
      put(1330, 80, 1.5, () => W.shush(G, W.SK.a));
      put(300, 640, 1.5, () => { W.sleeve(G, [260, -40], [180, 160], [-20, 90], 120, J, { cuff: 0.07, cuffC: '#fff3dc' }); W.handAt(G, 'reach', [-20, 90], Math.PI - 0.33 + 0.66, W.SK.a, 1.1, -1); });
      put(860, 660, 1.6, () => { G.fill(P.rr(-46, -100, 92, 190, 14), '#ffc21a'); W.wrap(G, W.SK.c, { reach: 26, x0: -56 }); });
      put(1240, 640, 1.25, () => W.coinHand(G, { r: 100 }));
      put(560, 960, 1.1, () => W.sticker(G, 0, 0, 90));
      put(800, 960, 1.1, () => W.coin(G, 80));
    },
    queue() {
      g.fillStyle = '#37b7e6'; g.fillRect(0, 0, w, h);
      const put = (x, y, s, fn) => { G.save().move(x, y).scl(s); fn(); G.restore(); };
      put(230, 1150, 0.6, () => W.gran(G)); put(640, 1150, 0.6, () => W.big(G)); put(1060, 1150, 0.6, () => W.mum(G)); put(1420, 1150, 0.6, () => W.dog(G));
      put(1420, 330, 0.55, () => W.seller(G));
    },
    arm() {
      g.fillStyle = '#37b7e6'; g.fillRect(0, 0, w, h);
      G.save().move(-500, 2700).scl(1.9); W.big(G); G.restore();
      G.save().move(1200, 2700).scl(1.9); W.big(G); G.restore();
    },
    bodies() {
      g.fillStyle = '#37b7e6'; g.fillRect(0, 0, w, h);
      const put = (x, y, s, fn) => { G.save().move(x, y).scl(s); fn(); G.restore(); };
      put(230, 1150, 0.7, () => W.thiefFront(G, { cone: 'left', right: 'shush', head: { look: [0, 6], cream: true } }));
      put(640, 1150, 0.7, () => W.thiefFront(G, { right: 'cone', head: { look: [0, 6], brows: 1, wide: true, mouth: { w: 14, h: 22, round: 1 } } }));
      put(1070, 1150, 0.7, () => W.thiefWalk(G, { cone: true }));
      put(1420, 1150, 0.9, () => { W.chair(G, 'back'); W.chair(G, 'seat'); W.kid(G, { up: 1, coin: true, head: { m: { w: 30, h: 34, up: 8 }, brows: 0.8 } }); });
    },
    police() {
      g.fillStyle = '#37b7e6'; g.fillRect(0, 0, w, h);
      const put = (x, y, s, fn) => { G.save().move(x, y).scl(s); fn(); G.restore(); };
      put(260, 1160, 0.55, () => W.tall(G, { brows: 0.5 }));
      put(560, 1160, 0.62, () => W.copStand(G, { radio: 1, m: { w: 26, h: 26, up: 2 } }));
      put(980, 1160, 0.8, () => W.copKneel(G));
      put(1240, 1160, 0.6, () => W.officer(G, 1)); put(1480, 1160, 0.6, () => W.officer(G, 2));
    },
    uniform() {
      g.fillStyle = '#37b7e6'; g.fillRect(0, 0, w, h);
      const put = (x, y, s, fn) => { G.save().move(x, y).scl(s); fn(); G.restore(); };
      put(230, 230, 1.05, () => { W.copBust(G); W.copHead(G, { smile: 0.6 }); });
      put(600, 1165, 0.66, () => W.copStand(G, {})); put(960, 1165, 0.66, () => W.copStand(G, { radio: 1, m: { w: 26, h: 26, up: 2 } }));
      put(1290, 1165, 0.66, () => W.copKneel(G)); put(1530, 1165, 0.6, () => W.officer(G, 2));
    },
    paper() {
      g.fillStyle = '#37b7e6'; g.fillRect(0, 0, w, h);
      const put = (x, y, s, fn) => { G.save().move(x, y).scl(s); fn(); G.restore(); };
      put(430, 600, 1.75, () => W.drawing(G, { shadow: true })); put(1000, 200, 0.5, () => W.drawing(G, { shadow: true })); put(1300, 120, 0.3, () => W.drawing(G, { shadow: true }));
      put(1150, 520, 1.15, () => W.pointHand(G, { sticker: 1 }));
    },
    stop() {
      g.fillStyle = '#37b7e6'; g.fillRect(0, 0, w, h);
      const put = (x, y, s, fn) => { G.save().move(x, y).scl(s); fn(); G.restore(); };
      put(1500, 560, 0.17, () => W.bus(G)); put(420, 1150, 0.33, () => { W.busStop(G); W.bench(G); }); put(150, 1150, 0.33, () => W.pole(G));
      put(1180, 1150, 0.33, () => W.policeCar(G, { man: () => W.tallFolded(G), sag: 1 }));
      for (let i = 0; i < 6; i++) put(130 + i * 160, 470, 0.25, () => W.folk(G, i));
    },
  };
  try { S[what](); } catch (e) { console.log('ERR ' + e.stack); }
  window.LOOKED = true;
})();
