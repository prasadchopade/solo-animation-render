// film.js: which picture is on when. The pictures are in shots.js, shots2.js and shots3.js, the times in timeline.json (one beat is
// half a second; place_vo.py writes them). Every frame is a pure function of the time.
import { SHOTS } from './all.js';
const C = window.C, { scene, canvas, bt } = C;
export const CUT = ['square', 'mom', 'nice', 'towel', 'framed', 'moms', 'carry', 'breakfast', 'flags', 'queue', 'pan', 'curl', 'hurt', 'photo', 'grade', 'bus', 'axe', 'sign', 'her', 'razor', 'lean', 'mirror', 'sick', 'alone', 'ask', 'back', 'nick', 'plank', 'eats', 'last'];
const DRAW = { last: 'end', back: 'alone' }, FROM = { back: 3.5 };          // 'back' is 'alone' again, 3.5 s in
scene({
  name: 'film', from: 'square', to: 'end',
  build(root, S) { S.g = canvas(root); window.FILMCANVAS = S.g.canvas; },
  run(t, b, S) {
    let i = 0; while (i + 1 < CUT.length && t >= bt(CUT[i + 1]) - 1e-6) i++;
    const g = S.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 1080, 1920); g.save(); SHOTS[DRAW[CUT[i]] || CUT[i]](g, Math.max(0, t - bt(CUT[i])) + (FROM[CUT[i]] || 0), {}); g.restore();
  },
});
window.UI.endcard();
C.start();
