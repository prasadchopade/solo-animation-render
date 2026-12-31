// drawing.js — the drawing she makes of it: a wanted poster in wax crayon. Seen at breakfast, held up next to him, and again in
// the kitchen, next to the shadow of his hand. (0, 0) = the middle of the sheet, which is 600 x 780.
(() => {
  const C = window.C, { mulberry32, lerp } = C, { shape } = PAPER, DOTS = ['#ff4a3d', '#ffb52b', '#2fa8ee', '#3fbf62', '#c25fe0'], DAYDOTS = ['#c8160c', '#d98200', '#0868c0', '#12853a', '#8a24bc'];
  const LINES = [
    [15, [150, -40], [120, -84], [60, -112], [0, -108], [-70, -92], [-168, -66]],                                             // the top of its head, down the snout
    [13, [-168, -66], [-150, -26], [-150, -26], [-132, -62], [-132, -62], [-112, -20], [-112, -20], [-94, -56], [-94, -56], [-72, -14], [-72, -14], [-54, -48], [-54, -48], [-30, -10]],      // teeth
    [13, [-30, 14], [-62, 26], [-62, 26], [-150, 14], [-150, 14], [-122, 44], [-122, 44], [-160, 62], [-160, 62], [-108, 72], [-108, 72], [-122, 112], [-122, 112], [-74, 86], [-74, 86], [-62, 130], [-62, 130], [-30, 94], [-30, 94], [0, 120]],
    [15, [10, -110], [2, -190], [54, -262], [134, -282], [80, -216], [66, -150], [66, -112]], [15, [92, -100], [112, -180], [186, -222], [256, -214], [196, -168], [158, -106], [140, -62]],   // horns
    [9, [-46, -92], [-10, -76], [24, -80]], [15, [-6, -66], [4, -62], [2, -70]],                                             // one cross eye
    [16, [146, -30], [206, 50], [226, 190], [210, 336]], [16, [-20, 116], [-46, 200], [-40, 336]],                            // its back, its front
    [14, [150, -30], [214, -54], [214, -54], [180, 6], [180, 6], [254, 10], [254, 10], [206, 60], [206, 60], [276, 90], [276, 90], [222, 128]],
    [16, [-34, 168], [-110, 206], [-172, 178]],                                                                              // an arm, and the claws: the point of the whole picture
    [15, [-172, 178], [-186, 150], [-206, 90], [-206, 90], [-196, 156]], [15, [-184, 168], [-222, 134], [-262, 108], [-262, 108], [-214, 164]], [15, [-186, 184], [-236, 176], [-284, 178], [-284, 178], [-226, 198]], [15, [-182, 200], [-226, 218], [-262, 252], [-262, 252], [-204, 224]], [15, [-166, 206], [-184, 244], [-198, 290], [-198, 290], [-158, 226]],
  ];
  // and in its teeth, a small man with a big beard: that's the whole of her theory
  const VICTIM = [
    [8, [-226, -44], [-250, -58], [-276, -46], [-282, -18], [-262, 4], [-234, 0], [-222, -20], [-226, -44]], [7, [-264, -30], [-262, -28]], [7, [-243, -32], [-241, -30]],     // his head, two dots
    [7, [-282, -14], [-292, 24], [-292, 24], [-274, 12], [-274, 12], [-270, 44], [-270, 44], [-254, 16], [-254, 16], [-240, 46], [-240, 46], [-236, 10], [-236, 10], [-218, 26], [-218, 26], [-224, -12]],                                       // the beard
    [8, [-222, -36], [-168, -38], [-168, -38], [-166, 4], [-166, 4], [-220, 8]], [6, [-206, -36], [-205, 7]], [6, [-190, -37], [-188, 6]], [8, [-168, -28], [-128, -34], [-98, -26]], [8, [-166, -4], [-130, -2], [-96, 8]], [7, [-204, -16], [-210, -52], [-198, -84]], [7, [-196, -14], [-214, 18], [-206, 46]], [6, [-198, -84], [-210, -96]], [6, [-198, -84], [-188, -98]],                                    // a body going in, two arms going up and down
  ];
  const SCRIB = [];                                        // it's black, so it's been coloured in, hard, in a hurry
  { const r = mulberry32(8), row = (x0, x1, y0, y1, n) => { const p = []; for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; p.push([(i % 2 ? x1 : x0) + (r() - 0.5) * 26, y + (r() - 0.5) * 8]); p.push(p[p.length - 1]); } return p; }; SCRIB.push([10, ...row(-24, 196, 60, 332, 21)], [9, ...row(-120, 128, -92, -40, 6)], [9, ...row(6, 120, -34, 58, 7)], [7, ...row(16, 62, -252, -122, 9)], [7, ...row(108, 196, -204, -100, 7)], [6, ...row(-168, -90, 168, 204, 3)]); }
  /** o: { col (the crayon), paper (fill) | null, ink (the sheet's cut edge) | null, edge (its width), growl 0..1 (how much of it is there), dots 0..10 (his fingers done), man } */
  function sheet(g0, o = {}) {
    const col = o.col || '#1c0d08', { dense } = CRAYON, P = shape('M -300 -390 L 300 -390 L 300 390 L -300 390 Z', { seed: 431, step: 60, jit: 1.6 }), m = g0.getTransform();
    g0.save(); if (o.paper !== null) { g0.fillStyle = o.paper || '#fff5df'; g0.fill(P); } g0.restore();
    const t = PAPER.mk(), g = t.getContext('2d'); g.setTransform(m); g.lineCap = 'round'; g.lineJoin = 'round'; g.save(); g.clip(P); g.strokeStyle = col; const r = mulberry32(3);
    const wax = (w, pts, a) => { const d = dense(pts, 7); for (let k = 0; k < 4; k++) { g.lineWidth = w * (0.34 + 0.2 * r()); g.globalAlpha = a; const ox = (r() - 0.5) * w * 0.6, oy = (r() - 0.5) * w * 0.6; g.beginPath(); d.forEach(([x, y], i) => (i ? g.lineTo(x + ox + Math.sin(i * 0.5 + k) * 0.8, y + oy) : g.moveTo(x + ox, y + oy))); g.stroke(); } };
    g.translate(o.man === false ? 18 : 62, 34); for (const [w, ...p] of SCRIB) wax(w, p, 0.42); for (const [w, ...p] of LINES) wax(w, p, 0.95);
    if (o.man !== false) {
      for (const [w, ...p] of VICTIM) wax(w + 3, p.map(([x, y]) => [-134 + (x + 134) * 1.42, -8 + (y + 8) * 1.42]), 0.95); wax(9, [[-306, 6], [-294, -2], [-280, 5]], 0.95);
      [...'DAD'].forEach((ch, i) => { for (const st of CRAYON.G[ch].slice(1)) wax(8, st.map(([a, b]) => [-354 + i * 32 + a * 36, -200 + b * 36]), 0.95); });                  // so there's no mistake
      if ((o.dots ?? 10) > 0) [[-224, -122], [-206, 68]].forEach(([hx, hy], h) => { const up = h ? 1 : -1; for (let i = 0; i < 5; i++) { if (h * 5 + i >= (o.dots ?? 10)) return; const a = (i - 2) * 0.56, len = h ? 46 : 56, x = hx + Math.sin(a) * len, y = hy + up * Math.cos(a) * len * 0.94, at = (t) => [lerp(hx, x, t), lerp(hy, y, t)]; g.strokeStyle = col; wax(6, [[hx, hy], at(0.5), at(1.04)], 0.95); g.strokeStyle = (o.day ? DAYDOTS : DOTS)[i]; g.globalAlpha = 1; g.lineWidth = 7; for (let q = -1; q <= 1; q++) { const [x0, y0] = at(0.60), [x1, y1] = at(1.0), nx = Math.cos(a) * 4.2 * q, ny = -up * Math.sin(a) * 4.2 * q; g.beginPath(); g.moveTo(x0 + nx + (r() - 0.5) * 2, y0 + ny + (r() - 0.5) * 2); g.lineTo(x1 + nx + (r() - 0.5) * 3, y1 + ny + (r() - 0.5) * 3); g.stroke(); } } });
    }
    g.globalAlpha = 1; g.restore(); if ((o.growl ?? 1) > 0) growl(g, { col, prog: o.growl ?? 1 });
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.62; g.fillStyle = g.createPattern(CRAYON.tooth(), 'repeat'); g.translate(77, 31); g.fillRect(-600, -600, t.width + 1200, t.height + 1200);
    g0.save(); g0.setTransform(1, 0, 0, 1, 0, 0); g0.shadowColor = 'rgba(0,0,0,0)'; g0.drawImage(t, 0, 0); g0.restore();
    if (o.ink) { g0.save(); g0.strokeStyle = o.ink; g0.lineJoin = 'round'; g0.lineWidth = o.edge ?? 12; g0.stroke(P); g0.restore(); }
  }
  // GRRRR, in the same crayon, out of its mouth
  function growl(g, o = {}) {
    g.save(); g.strokeStyle = o.col || '#1c0d08'; g.lineCap = 'round'; g.lineJoin = 'round'; const { G, dense } = CRAYON, s = 'GRRRR'; let x = -276; const r = mulberry32(17);
    [...s].forEach((ch, i) => { if (i / s.length >= (o.prog ?? 1)) return; const k = 74 + i * 9, y = -256 - i * 3 + (r() - 0.5) * 12; for (const st of G[ch].slice(1)) { const d = dense(st.map(([a, b]) => [x + a * k + (r() - 0.5) * 2, y - k + b * k]), 6); for (let q = 0; q < 3; q++) { g.lineWidth = 7 + 3 * r(); g.globalAlpha = 0.85; const ox = (r() - 0.5) * 5, oy = (r() - 0.5) * 5; g.beginPath(); d.forEach(([a, b], j) => (j ? g.lineTo(a + ox, b + oy) : g.moveTo(a + ox, b + oy))); g.stroke(); } } x += (G[ch][0] + 0.12) * k; });
    g.restore();
  }
  window.DRAWING = { sheet, growl };
})();
