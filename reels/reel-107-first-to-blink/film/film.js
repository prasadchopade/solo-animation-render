// film.js: which picture is on when. The pictures are in shots1.js to shots4.js; the cuts are in timeline.json (one beat is half a
// second) and what happens inside them in cues.js, both written by place_vo.py. Every frame is a pure function of the time.
import { SHOTS } from './all.js'; import { CUE } from './cues.js'; import { page } from './line.js';
const C = window.C, { scene, canvas, bt } = C;
export const CUT = ['page', 'far', 'magnus', 'lemon', 'intro', 'monMag', 'monNight', 'monDay', 'tue', 'write', 'oursNear', 'theirsNear', 'rub', 'tuck', 'wed', 'night', 'saw', 'caught', 'notmine', 'crow', 'scared', 'stepFar', 'lean', 'eyeWet', 'closer', 'blink', 'up', 'tree', 'broom', 'office', 'y2', 'y6', 'annual', 'again', 'peek', 'mine', 'last'];
// the pictures in which his face is at its place on the page (tools/face_check.mjs reads this)
const LOCKED = ['intro', 'monNight', 'monDay', 'tue', 'tuck', 'wed', 'night', 'caught', 'crow', 'tree', 'office', 'y2', 'y6', 'annual', 'mine'];
let now = 0;
scene({
  name: 'film', from: 'page', to: 'end',
  build(root, S) { S.g = canvas(root); window.FILMCANVAS = S.g.canvas; },
  run(t, b, S) {
    let i = 0; while (i + 1 < CUT.length && t >= bt(CUT[i + 1]) - 1e-6) i++; now = t;
    const g = S.g, id = CUT[i], tl = Math.max(0, t - bt(id)); window.FILMSHOT = [id, tl];
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 1080, 1920); page(g); g.save(); SHOTS[id](g, tl, CUE[id]); g.restore();
  },
});
window.HIMAT = () => { const [id, tl] = window.FILMSHOT || []; if (!LOCKED.includes(id)) return ''; if (id === 'intro' && tl < CUE.intro.tilt + 0.52) return ''; return id; };
window.UI.endcard();
C.start();
void now;
