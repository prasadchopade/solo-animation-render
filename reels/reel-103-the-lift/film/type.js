// Our own capitals, cut like the numbers over the door: heavy strokes with their corners taken off. drawText(g, 'WORDS', x, y, { size, col, track, align })
const L = 10, R = 50, T = 10, B = 90, M = 50, C = 13;                  // the middle line of the strokes in a letter 60 wide and 100 high
const O = [[L + C, T], [R - C, T], [R, T + C], [R, B - C], [R - C, B], [L + C, B], [L, B - C], [L, T + C], 'z'];
const G = {
  A: [60, [[L, 100], [L, T + C], [L + C, T], [R - C, T], [R, T + C], [R, 100]], [[L, 62], [R, 62]]],
  B: [60, [[L, B], [L, T], [R - C - 2, T], [R - 2, T + C], [R - 2, 38], [R - 12, 48], [L, 48]], [[R - 13, 48], [R, 60], [R, B - C], [R - C, B], [0, B]]],
  C: [57, [[R - 1, 34], [R - 1, T + C], [R - 1 - C, T], [L + C, T], [L, T + C], [L, B - C], [L + C, B], [R - 1 - C, B], [R - 1, B - C], [R - 1, 66]]],
  D: [60, [[L, B], [L, T], [R - C - 3, T], [R, T + C + 3], [R, B - C - 3], [R - C - 3, B], [0, B]]],
  E: [52, [[48, T], [L, T], [L, B], [48, B]], [[L, 49], [43, 49]]], F: [50, [[48, T], [L, T], [L, 100]], [[L, 50], [42, 50]]],
  G: [60, [[R, 32], [R, T + C], [R - C, T], [L + C, T], [L, T + C], [L, B - C], [L + C, B], [R - C, B], [R, B - C], [R, 54], [32, 54]]],
  H: [61, [[L, 0], [L, 100]], [[R + 1, 0], [R + 1, 100]], [[L, 50], [R, 50]]], I: [21, [[10.5, 0], [10.5, 100]]], J: [52, [[42, 0], [42, B - C], [42 - C, B], [L + C - 3, B], [L - 2, B - C + 1], [L - 2, 68]]],
  K: [60, [[L, 0], [L, 100]], [[50, 0], [50, 16], [22, 50], [50, 84], [50, 100]]], L: [49, [[L, 0], [L, B], [48, B]]],
  M: [78, [[L, 100], [L, 8], [39, 62], [68, 8], [68, 100]]], N: [63, [[L, 100], [L, 6], [53, 94], [53, 0]]], O: [60, O], P: [58, [[L, 100], [L, T], [R - C - 2, T], [R - 2, T + C], [R - 2, 46], [R - 2 - C, 59], [L, 59]]],
  Q: [60, O, [[34, 74], [54, 100]]], R: [60, [[L, 100], [L, T], [R - C - 1, T], [R - 1, T + C], [R - 1, 42], [R - 1 - C, 55], [L, 55]], [[31, 55], [50, 88], [50, 100]]],
  S: [57, [[R - 2, 30], [R - 2, T + C], [R - 2 - C, T], [L + C, T], [L, T + C], [L, 36], [L + C - 2, 47], [R - 2 - C + 2, 54], [R - 1, 64], [R - 1, B - C], [R - 1 - C, B], [L + C - 1, B], [L - 1, B - C], [L - 1, 70]]],
  T: [54, [[0, T], [54, T]], [[27, T], [27, 100]]], U: [60, [[L, 0], [L, B - C], [L + C, B], [R - C, B], [R, B - C], [R, 0]]], V: [60, [[9, 0], [9, 22], [30, 92], [51, 22], [51, 0]]],
  W: [84, [[9, 0], [9, 30], [25, 92], [42, 36], [59, 92], [75, 30], [75, 0]]], X: [60, [[9, 0], [9, 14], [51, 86], [51, 100]], [[51, 0], [51, 14], [9, 86], [9, 100]]], Y: [58, [[9, 0], [9, 22], [29, 54], [49, 22], [49, 0]], [[29, 50], [29, 100]]], Z: [54, [[5, T], [46, T], [46, 20], [8, 80], [8, B], [50, B]]],
  0: [60, O], 4: [60, [[42, 0], [8, 62], [8, 68], [58, 68]], [[42, 0], [42, 100]]], 1: [36, [[4, 20], [22, 8], [22, 100]]], 2: [56, [[L - 1, 30], [L - 1, T + C], [L + C - 1, T], [R - 4 - C, T], [R - 4, T + C], [R - 4, 38], [L, 78], [L, B], [54, B]]], 3: [56, [[L - 2, 26], [L - 2, T + C], [L + C - 2, T], [R - 5 - C, T], [R - 5, T + C], [R - 5, 38], [R - 16, 49], [24, 49]], [[R - 16, 49], [R - 4, 60], [R - 4, B - C], [R - 4 - C, B], [L + C - 2, B], [L - 2, B - C], [L - 2, 74]]],
  "'": [18, [[9, 0], [9, 26]]], '.': [22, [[11, 79], [11, 100]]], ',': [22, [[11, 79], [11, 98], [5, 112]]], '!': [22, [[11, 0], [11, 66]], [[11, 79], [11, 100]]], '?': [54, [[L - 2, 28], [L - 2, T + C], [L + C - 2, T], [R - 5 - C, T], [R - 5, T + C], [R - 5, 36], [27, 54], [27, 68]], [[27, 79], [27, 100]]], '-': [40, [[6, 54], [34, 54]]], ':': [22, [[11, 30], [11, 51]], [[11, 79], [11, 100]]],
  '“': [36, [[9, 0], [9, 26]], [[27, 0], [27, 26]]], '”': [36, [[9, 0], [9, 26]], [[27, 0], [27, 26]]], ' ': [30],
};
const KERN = { AT: -8, TA: -8, AV: -9, VA: -9, LT: -9, LY: -12, YO: -6, AY: -9, TO: -4, RY: -4, PA: -8, FA: -8, 'L\'': -9, 'D\'': -2, WA: -8, AW: -8, LE: 2, OU: 2, 'Y.': -10, 'T.': -9, 'R.': -2, 'L ': -4 };
export function measure(txt, o) { const k = o.size / 100, tr = o.track ?? 9; let w = 0; for (let i = 0; i < txt.length; i++) { const q = G[txt[i]] || G[' ']; w += (q[0] + (i < txt.length - 1 ? tr + (KERN[txt[i] + txt[i + 1]] || 0) : 0)) * k; } return w; }
export function drawText(g, txt, x, y, o) {                             // y is the top of the capitals. edge: a dark line round every letter, so that it reads on anything
  if (o.edge) { drawText(g, txt, x, y, { ...o, edge: null, col: o.edge, weight: (o.weight ?? 20) + 1500 / o.size, cap: 'square' }); }
  const k = o.size / 100, tr = o.track ?? 9; let X = x; if (o.align === 'center') X -= measure(txt, o) / 2; else if (o.align === 'right') X -= measure(txt, o);
  g.save(); g.lineWidth = (o.weight ?? 20) * k; g.lineCap = o.cap ?? 'butt'; g.lineJoin = o.cap ? 'round' : 'miter'; g.miterLimit = 3; g.strokeStyle = o.col ?? '#f4f7f8';
  for (let i = 0; i < txt.length; i++) { const q = G[txt[i]] || G[' ']; const s = o.each ? o.each(i, txt[i]) : null; if (!s || s.o !== 0) { g.save(); if (s) { g.globalAlpha *= s.o ?? 1; g.translate((s.x || 0), (s.y || 0)); }
      for (const p of q.slice(1)) { g.beginPath(); p.forEach((v, j) => (v === 'z' ? g.closePath() : j ? g.lineTo(X + v[0] * k, y + v[1] * k) : g.moveTo(X + v[0] * k, y + v[1] * k))); g.stroke(); } g.restore(); }
    X += (q[0] + tr + (KERN[txt[i] + (txt[i + 1] || '')] || 0)) * k; }
  g.restore(); return X;
}
