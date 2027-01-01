// film.js: which picture is on when. The pictures are in shots.js and shots2.js; the cuts are in timeline.json (one beat is half a
// second) and what happens inside them in cues.js, both written by place_vo.py. Every frame is a pure function of the time.
import { boil } from './pen.js'; import { SHOTS } from './shots.js'; import { CUE } from './cues.js';
const C = window.C, { scene, canvas, bt } = C;
export const CUT = ['guns', 'slip', 'walk', 'captain', 'shirts', 'say', 'tidy', 'corner', 'lunch', 'fridge', 'hanky', 'twos', 'stop', 'station', 'palm', 'form', 'wall', 'bus'];
const DRAW = { slip: 'slippers', say: 'guns' };
// when she looks at somebody everything stops, and so does the shiver in the lines: [from, to]
const STILL = { captain: [CUE.captain.look, 99], say: [CUE.say.no + 0.34, 99], bus: [CUE.bus.look, CUE.bus.go] };
export function paint(g, t) {
  let i = 0; while (i + 1 < CUT.length && t >= bt(CUT[i + 1]) - 1e-6) i++; const id = CUT[i], raw = Math.max(0, t - bt(id)), two = Math.floor(raw * 15 + 1e-4) / 15, S = STILL[id], q = S && raw > S[0] ? Math.max(S[0], raw - (S[1] - S[0])) : raw;
  boil(Math.floor(q * 6 + 1e-4) % 4); window.FILMSHOT = [id, raw]; (SHOTS[DRAW[id] || id])(g, two, { ...(CUE[id] || {}), raw });
}
C.fonts = ['700 condensed 100px Bahn'];
scene({
  name: 'film', from: 'guns', to: 'end',
  build(root, S) { S.g = canvas(root); window.FILMCANVAS = S.g.canvas; },
  run(t, b, S) { const g = S.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.save(); paint(g, t); g.restore(); },
});
window.UI.endcard();
C.start();
