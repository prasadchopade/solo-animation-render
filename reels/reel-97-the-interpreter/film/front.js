// front.js: the two kings facing us, for the hug. The same men as cast.js (ginger and round; iron grey, long, a brush of a moustache), eyes shut, crying.
// Each is drawn round 0,0, the middle of his face. q: x y r s · peek 0..1 (blue only: the eye beside her opens) · look · tear 0..1 (how far it has run)
(() => {
  const S = window.ST, K = window.CAST, P = K.P, { sm, cv, oval, part, pin } = S;
  const mir = (L) => { const a = L.map((p) => [...p]), b = L.slice(1, -1).reverse().map((p) => [-p[0], ...p.slice(1)]); return [...a, ...b]; };   // right half, top to bottom → the whole outline
  const sh = (id, pts, c, o = {}) => K.shape(id, pts, c, o.kind || 'rows', { w: 6.6, lw: 6, ...o }), ln = (h, pts, w = 5, c = P.ink) => S.stem(h, cv(pts), c, { w });
  const shut = (id, x, y, w) => part(id, [x - w - 14, y - 30, x + w + 14, y + 40], (h) => { ln(h, [[x - w, y + 8], [x - w * 0.4, y - 10], [x + w * 0.4, y - 10], [x + w, y + 8]], 8); ln(h, [[x - w * 0.62, y + 24], [x, y + 30], [x + w * 0.62, y + 24]], 3.6, S.lit(S.hex(P.skin), 0.62)); }, { shadow: 0 });
  const place = (g, q, fn) => { g.save(); g.translate(q.x || 0, q.y || 0); if (q.r) g.rotate(q.r); if (q.s) g.scale(q.s, q.s); fn(); g.restore(); };
  const drop = (g, x, y, k) => { if (k <= 0) return; g.save(); g.globalAlpha *= Math.min(1, (1.25 - k) * 5); K.tear(g, x, y + k * 86, 0); g.restore(); };
  const blush = (g, id, x, y) => pin(g, part(id, [x - 40, y - 30, x + 40, y + 30], (h) => { S.sew(h, S.rows(oval(x, y, 30, 20, 0, 24), { w: 6 }), P.rose, { w: 6, shadow: 0.4 }); }, { shadow: 0 }), { a: 0.75 });

  function redFront(g, q = {}) {
    place(g, q, () => {
      for (const s of [-1, 1]) pin(g, sh('rf.ear' + s, [[s * 176, -46], [s * 204, -50], [s * 214, -14], [s * 202, 26], [s * 176, 22]], P.skinD));
      pin(g, sh('rf.face', mir([[0, -206], [98, -196], [158, -146], [184, -58], [185, 32], [168, 112], [118, 172], [0, 192]]), P.skin, { seed: 8, shade: (x, y, d) => 0.9 + 0.16 * d }));
      blush(g, 'rf.b1', -112, 22); blush(g, 'rf.b2', 112, 22);
      pin(g, sh('rf.beard', mir([[0, 112], [44, 104], [86, 90], [130, 98], [172, 68], [188, 18, 1], [200, 112], [170, 214], [96, 288], [0, 316]]), P.ging, { kind: 'laid', ang: 1.5708, bars: 0, w: 7.2, fold: (x) => 1 + 0.12 * Math.sin(x / 13), top: (h) => { for (const [x, y, k] of [[-128, 156, 1], [128, 156, 1], [-60, 222, 1.1], [60, 222, 1.1], [0, 262, 1]]) S.stem(h, K.curl(x, y, 24 * k), '#7d3f1a', { w: 5.4 }); } }));
      pin(g, part('rf.mouth', [-70, 84, 70, 170], (h) => { const Q = sm([[-46, 116], [0, 108], [46, 116], [34, 146], [0, 156], [-34, 146]]); S.fillRows(h, Q, P.mouth, { w: 6 }); const T = sm([[-24, 142], [0, 134], [24, 142], [0, 153]]); S.fillRows(h, T, P.tongue, { w: 5 }); S.outline(h, Q, P.ink, { w: 5 }); }, { shadow: 0 }));
      pin(g, sh('rf.tash', mir([[0, 62], [46, 50], [96, 62], [134, 98], [150, 138, 1], [104, 130], [54, 116], [0, 104]]), '#c9742f', { kind: 'laid', ang: 0.04, bars: 0, w: 6.6 }));
      pin(g, sh('rf.nose', mir([[0, -40], [22, -24], [42, 14], [38, 46], [0, 62]]), S.lit(S.hex(P.skin), 1.03), { seed: 5 }));
      for (const s of [-1, 1]) { pin(g, shut('rf.eye' + s, s * 82, -48, 34)); pin(g, K.flow('rf.brow' + s, [[s * 30, -128], [s * 78, -122], [s * 128, -90]], [[s * 32, -102], [s * 78, -98], [s * 126, -70]], '#8f4a1e', { w: 6.6, lw: 5 })); }
      drop(g, -96, -20, ((q.tear || 0) + 0.5) % 1.25); drop(g, 96, -20, q.tear || 0);
      g.save(); g.translate(-290 * 1.14, -590 * 1.14 - 128); g.scale(1.14, 1.14); K.redCrown(g); g.restore();
    });
  }
  function blueFront(g, q = {}) {
    place(g, q, () => {
      for (const s of [-1, 1]) pin(g, sh('bf.ear' + s, [[s * 130, -52], [s * 158, -56], [s * 168, -18], [s * 156, 24], [s * 130, 20]], P.skinD));
      pin(g, sh('bf.face', mir([[0, -214], [80, -206], [124, -160], [140, -70], [138, 22], [122, 106], [86, 178], [0, 208]]), P.skin, { seed: 28, shade: (x, y, d) => 0.9 + 0.16 * d }));
      for (const s of [-1, 1]) pin(g, sh('bf.hair' + s, [[s * 92, -198], [s * 140, -168], [s * 164, -84], [s * 158, -36], [s * 150, 40], [s * 128, 74], [s * 126, 10], [s * 134, -60], [s * 118, -140]], P.iron, { kind: 'laid', ang: 1.5708, bars: 0, w: 5.6, lw: 5 }));
      blush(g, 'bf.b1', -88, 30); blush(g, 'bf.b2', 88, 30);
      pin(g, part('bf.mouth', [-60, 132, 60, 190], (h) => { ln(h, [[-34, 152], [0, 168], [34, 152]], 6); ln(h, [[-14, 184], [0, 187], [14, 184]], 3.6, S.lit(S.hex(P.skin), 0.62)); }, { shadow: 0 }));
      pin(g, sh('bf.nose', mir([[0, -64], [14, -40], [20, 14], [38, 40], [32, 66], [0, 76]]), S.lit(S.hex(P.skin), 1.03), { seed: 5 }));
      pin(g, K.bristle('bf.tash', mir([[0, 72], [46, 66], [82, 84], [92, 120, 1], [76, 116], [66, 142, 1], [50, 122], [34, 150, 1], [18, 126], [0, 152, 1]]), 1.5708, 9), { r: q.tash || 0 });
      const pk = q.peek || 0;
      for (const s of [-1, 1]) {
        if (s < 0 && pk > 0) K.eye(g, 'bf.open', { x: -62, y: -50, w: 32, h: 25, open: 1.05 * pk, look: q.look || [-0.6, 0.9], skin: P.skin }); else pin(g, shut('bf.eye' + s, s * 62, -52, 29));
        pin(g, K.bristle('bf.brow' + s, [[s * 22, -98, 1], [s * 42, -126], [s * 84, -130], [s * 118, -104, 1], [s * 102, -102], [s * 90, -92, 1], [s * 70, -98], [s * 52, -86, 1], [s * 38, -96]], s * 0.2, 12, { px: s * 70, py: -106 }), { y: s < 0 ? -22 * pk : 0, r: s < 0 ? 0.14 * pk : 0 });
      }
      drop(g, -74, -22, pk > 0 ? 0 : ((q.tear || 0) + 0.8) % 1.25); drop(g, 74, -22, ((q.tear || 0) + 0.3) % 1.25);
      g.save(); g.translate(-757 * 1.26, -588 * 1.26 - 158); g.scale(1.26, 1.26); K.blueCrown(g); g.restore();
    });
  }
  window.FRONT = { redFront, blueFront };
})();
