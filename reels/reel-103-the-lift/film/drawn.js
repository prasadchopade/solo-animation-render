// drawn.js: what's drawn in every shot, and how far away it hangs. ref: the moment (seconds into the shot) the drawing was made for.
import { K, W, P1, P2, P3, P4, R, R2, shape, poly, oval, inside, flat, cut, at, finger, tube, L2, lerp } from './ink.js';
import { girlAsk } from './girl.js';
import { himFace } from './him.js';
import { fist, grab, over, limp, redArm, quilt, rib, thing } from './hands.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max, abs = Math.abs, mix = lerp;
const twos = (t) => Math.floor(t * 15 + 1e-4) / 15, ss = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, eo = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return 1 - (1 - t) ** 3; };
export const D = {
  // ------------------------------------------------ both our hands on his sleeve, the thing above them
  fist: { ref: 0.7, sheets(t, m, w) {
    const a = twos(t), q = (sin(a * 19) + sin(a * 31 + 1) * 0.6), way = a < 0.2 ? 0 : a < 0.55 ? ss(0.2, 0.5, a) : a < 0.85 ? mix(1, -0.6, eo(0.55, 0.8, a)) : a < 1.15 ? mix(-0.6, 0.8, ss(0.85, 1.12, a)) : mix(0.8, -0.7, eo(1.15, 1.38, a)), dx = way * 120 + q * 9, dy = q * 6 - way * 16, on = eo(0, 0.16, a);
    return [
      { z: 122, draw(g) {
        flat(g, [[-190, 960], [40, 850], [250, 770], [470, 720], [620, 740], [700, 820], [836, 960, 1], [960, 830], [1030, 740], [1120, 770], [1290, 860, 1], [1290, 2240, 1], [-190, 2240, 1]], K, 0, () => { cut(g, [[-150, 1010], [60, 900], [280, 850]], 26, P3, { a: 0, b: 0 }); cut(g, [[-160, 1170], [40, 1080], [220, 1060]], 22, P3, { a: 0, b: 0 }); cut(g, [[1250, 930], [1140, 850], [1060, 830]], 14, P4, { a: 0, b: 0 }); cut(g, [[900, 1240], [1040, 1200], [1220, 1250]], 14, P4, { a: 0, b: 0 }); });
        shape(g, [[640, 700, 1], [640, 800], [740, 900], [836, 980, 1], [940, 890], [1010, 780], [1010, 690, 1]], W); shape(g, [[660, 700, 1], [760, 780], [850, 800], [960, 780], [1020, 690, 1], [1040, 800, 1], [900, 930, 1], [836, 870], [790, 830]], K); cut(g, [[640, 800], [740, 900], [836, 980]], 9, K, { a: 0.6, b: 1 });
        at(g, [862 + q * 3, 392 + q * 2], 0.05, 1.03, () => himFace(g, { o: 0.35 + 0.5 * w.air(a), lid: 1.25, look: [-0.9, 0.1], worry: 1, sweat: 1, turn: -0.35 })); } },
      { z: 74, line: 1.2, draw(g) { g.translate(dx, dy); g.translate(400, 1000); g.rotate(way * 0.05); g.translate(-400, -1000);
        quilt(g, [[150, 1960], [270, 1330], [420, 680]], [450, 400, 300], 7); at(g, [456, 340], 0.13, 1.06, () => fist(g)); rib(g, [404, 706], [426, 604], 262); } },
      { z: 66, line: 1.2, draw(g) { g.translate(dx * 0.95, dy); g.translate(400, 1000); g.rotate(way * 0.05); g.translate(-400, -1000); const far = (1 - on) * 150;
        at(g, [774 + far, 950], 0.08, [-1.14, 1.14], () => grab(g)); redArm(g, [[1360 + far, 1700], [1050 + far, 1230], [782 + far, 952]], [400, 290, 196], { side: 1 });
        at(g, [104 - far, 1250], -0.14, 1.12, () => grab(g)); redArm(g, [[-250 - far, 1990], [-70 - far, 1540], [92 - far, 1262]], [390, 290, 196], { side: -1 }); } },
    ];
  } },
  // ------------------------------------------------ he was so strong: his eyes, over his own arm, and our hands on it
  strong: { ref: 0.3, sheets(t, m, w) {
    const a = twos(t), q = (sin(a * 17) + sin(a * 29 + 1) * 0.6) * (1 - ss(1.1, 1.9, a)), sag = ss(0.95, 2.0, a), br = w.air(a), blink = (a > 1.18 && a < 1.32) || a > 1.86, lid = blink ? 0 : a > 1.6 ? 0.55 : 1.2 - sag * 0.4;
    return [
      { z: 100, draw(g) {
        flat(g, [[-190, 1010], [60, 880], [250, 800], [420, 770], [560, 860], [700, 770], [880, 800], [1060, 880], [1290, 1010, 1], [1290, 2240, 1], [-190, 2240, 1]].map(([x, y, z]) => [x, y + sag * 46 - br * 12, z]), K, 0, () => { cut(g, [[-160, 1060 + sag * 40], [80, 940 + sag * 40], [270, 880 + sag * 40]], 28, P3, { a: 0, b: 0 }); cut(g, [[1240, 1060 + sag * 40], [1090, 950 + sag * 40], [960, 910 + sag * 40]], 16, P4, { a: 0, b: 0 }); });
        shape(g, [[400, 800, 1], [430, 880], [500, 950], [566, 990, 1], [640, 940], [690, 870], [710, 800, 1]].map(([x, y, z]) => [x, y + sag * 50, z]), W); shape(g, [[500, 800, 1], [560, 900], [566, 1000, 1], [720, 920, 1], [720, 800, 1]].map(([x, y, z]) => [x, y + sag * 50, z]), K);
        at(g, [548 + q * 4 + sag * 10, 478 + sag * 74 - br * 14 + q * 2], 0.04 + sag * 0.13, 1.14, () => himFace(g, { o: (0.30 + 0.62 * br) * (1 - sag * 0.5), lid, look: a > 1.6 ? [0, 0.8] : [-0.05, 0.15], worry: 1, sweat: 2, turn: -0.12 })); } },
      { z: 60, line: 1.2, draw(g) { g.translate(q * 9, q * 5 + sag * 70); quilt(g, [[1380, 1330], [860, 1190], [300, 1070], [-220, 1000]], [420, 390, 320, 280], 8, { side: -1 }); } },
      { z: 52, line: 1.2, draw(g) { g.translate(q * 9, q * 6 + sag * 66);
        at(g, [196, 1392], -0.04, [-1.2, 1.2], () => over(g)); redArm(g, [[-60, 2300], [120, 1840], [200, 1412]], [430, 330, 214], { side: -1 });
        at(g, [610, 1452], 0.07, 1.2, () => over(g)); redArm(g, [[960, 2330], [742, 1880], [600, 1474]], [450, 340, 214], { side: -1 }); } },
    ];
  } },
  // ------------------------------------------------ the girl takes them off
  ask: { ref: 1.63, sheets(t, m) {
    const a = twos(t), v = m.voice('g01', a).o; return [{ z: 62, draw(g) { girlAsk(g, { o: v, lid: 1.05, look: [0.1, 0.25] }); } }];
  } },
};
