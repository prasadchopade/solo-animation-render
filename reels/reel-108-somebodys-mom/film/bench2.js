// bench2.js: pieces of the film laid out for looking at (tools/still.mjs "what=…")
import * as P from './pen.js'; import * as L from './letters.js'; import * as M from './mom.js'; import * as N from './men.js'; import * as Wd from './world.js'; import { SHOTS } from './shots.js';
export default {
  // her, five ways, against a height chart
  five: (g, { W, H, N, Q }) => { const s = N('s', 1), y0 = N('y', H - 120); P.sheet(g, W, H, (k) => { [[0, '0'], [-200 * s, ''], [-400 * s, ''], [-590 * s, "5'0\""]].forEach(([y, t]) => { L.rule(k, 40, y0 + y, W - 40, y0 + y, 2); if (t) L.type(k, t, 44, y0 + y - 12, 40); }); }, (k) => { const w = (W - 60) / 5; ['captain', 'boys', 'hostage', 'mine'].forEach((who, i) => P.at(k, 60 + w * (i + 0.5), y0, 0, s, () => M.front(k, { who, fill: N('fill', 1) }))); P.at(k, 60 + w * 4.5, y0, 0, s, () => M.back(k, { hat: 1 })); }); },
  heads: (g, { W, H }) => P.sheet(g, W, H, null, (k) => { [{ nose: 1, brow: 0.9 }, { nose: 1.5, drop: 1, tash: 1 }, { nose: 0.5, chin: 1.2, brow: 1 }, { nose: 1.2, drop: 0, chin: 0.7, long: 1 }, { nose: 0.9, drop: 1, chin: 1.25, stub: 1, lid: 1 }, { nose: 1.7, drop: 0.5, chin: 0.8, brow: 1, mouth: 1 }].forEach((o, i) => P.at(k, 180 + (i % 3) * 340, 2080 + Math.floor(i / 3) * 620, 0, 2, () => N.headSide(k, { seed: i * 20 + 3, ...o }))); }),
  boys: (g, { W, H }) => P.sheet(g, W, H, null, (k) => { [0, 1, 2, 3].forEach((w) => { P.at(k, 200 + w * 330, 330, 0, 1.2, () => N.face(k, w, {})); P.at(k, 200 + w * 330, 1060, 0, 0.5, () => N.carrier(k, { who: w, ph: w * 1.3 + 0.6, carry: w % 2 ? (q, x, y) => [0, 1, 2].forEach((i) => N.bundle(q, x + (i % 2) * 8, y - i * 34, 0, 1.3, i * 9)) : (q, x, y) => [0, 1, 2].forEach((i) => N.foil(q, x + (i % 2) * 8, y - i * 52, 0, 1.3, i * 9)) })); }); }),
  sides: (g, { W, H }) => P.sheet(g, W, H, null, (k) => { ['captain', 'boys', 'hostage', 'mine'].forEach((who, i) => P.at(k, 180 + i * 330, 740, 0, 1.1, () => M.side(k, { who, arm: [40, -236], hold: 'bag', bags: 1, step: 0.5 }))); }),
  posters: (g, { W, H, N }) => P.sheet(g, W, H, null, (k) => { const a = N('from', 0), n = N('n', 24), c = N('cols', 8); for (let i = 0; i < n; i++) Wd.poster(k, a + i, 130 + (i % c) * 230, 30 + Math.floor(i / c) * 330, 0, 1); }),
  // one picture of the film: id=walk&t=0
  shot: (g, { N, Q }) => { const t = N('t', 0); P.boil(N('boil', Math.floor(t * 7.5))); SHOTS[Q.get('id')](g, t); },
};
