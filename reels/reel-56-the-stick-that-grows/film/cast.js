// cast.js: reel 56's people, drawn in code with toon.js (clean dark outlines, flat colour plus one soft shade). Every
// one of them is invented for this reel; no real person is drawn. Big heads (about a third of the height), costumes that
// say who they are, big eyes and strong brows that carry one feeling per face per line. A face changes by swapping the
// whole canvas, never by animating inside it, so figures freeze on their pose when they land.
// Each figure is drawn on a 600 x 1000 canvas, feet at the bottom, facing a little to screen-right.
import { TAU, INK, LW, P, ellP, rrP, polyP, blobP, curveP, limbP, paint, ink, fillOnly, figure, eye, brow, tear, sweat } from './toon.js';

export const HEAD = 1.16;                       // every head drawn a size up about its neck: about 40 % of the height, as in the reference

// ------------------------------------------------------------------ shared bits
export const feet = (g, xs, y, col, sh) => { for (const x of xs) paint(g, ellP(x, y, 44, 19), col, { shade: sh, k: 8 }); };
export const hand = (g, x, y, r, skin, skinD, rot = 0) => paint(g, ellP(x, y, r, r * 0.86, rot), skin, { shade: skinD, k: 7 });
// a stick (0.36 m on a figure ~1.6 m tall) held upright in the hand at (x, y), gripped a third of the way up
export const stickIn = (g, x, y) => { paint(g, rrP(x - 12, y - 150, 24, 225, 10), '#d9b77c', { shade: '#a8834a', k: 3 }); paint(g, ellP(x - 2, y - 95, 5, 8), '#9b6b3a', { ink: 0 }); };

// a turban: a wrapped dome with its folds, tilted by `tilt` (radians), sitting on a head of half-width hw at (x, y)
export function turban(g, x, y, hw, col, colD, o = {}) {
  const h = o.h ?? hw * 0.78, tilt = o.tilt ?? 0;
  g.save(); g.translate(x, y); g.rotate(tilt);
  const dome = blobP([[-hw * 1.08, 8], [-hw * 1.02, -h * 0.55], [-hw * 0.55, -h * 1.0], [hw * 0.2, -h * 1.12], [hw * 0.85, -h * 0.82], [hw * 1.1, -h * 0.3], [hw * 1.06, 10], [0, 26]]);
  paint(g, dome, col, { shade: colD, k: 18, soft: 6 });
  for (const [a, b, c] of [[[-hw * 1.0, -h * 0.05], [0, -h * 0.5], [hw * 1.0, -h * 0.2]], [[-hw * 0.9, -h * 0.45], [hw * 0.1, -h * 0.9], [hw * 0.8, -h * 0.6]], [[-hw * 0.95, 0], [0, -h * 0.18], [hw * 1.0, -h * 0.02]]])
    ink(g, curveP([a, b, c]), LW * 0.75);
  if (o.jewel) { paint(g, ellP(hw * 0.05, -h * 0.42, 16, 20), o.jewel, { shade: '#7d1020', k: 5 }); }
  if (o.tail) paint(g, blobP([[hw * 0.9, -h * 0.2], [hw * 1.35, h * 0.25], [hw * 1.25, h * 0.9], [hw * 1.0, h * 0.85], [hw * 1.0, h * 0.1]]), col, { shade: colD, k: 8 });
  g.restore();
}

// ================================================================================== THE BOY: the youngest servant
// Thin, big ears, a white turban a size too big, a faded blue kurta with a red sash: the house's water boy. New from a
// village; he has never heard of the judge's trick.
// face: 'nervous' | 'terror' | 'awake' | 'resolve' | 'cry'.  pose: 'stand' | 'hold' (a stick in his right hand)
const BOY = { skin: '#b97b4c', skinD: '#94592f', hair: '#211714', kurta: '#73a6cf', kurtaD: '#527fab', sash: '#c8473a', sashD: '#9c3127', pyj: '#efe3c6', pyjD: '#d2c19c', tur: '#f6efe0', turD: '#d7c9a9' };
export function boy(face = 'nervous', pose = 'stand') {
  const c = BOY;
  return figure(600, 1000, (g) => {
    // legs and feet
    paint(g, limbP([262, 700], [258, 830], [252, 945], 74, 66, 58), c.pyj, { shade: c.pyjD, k: 10 });
    paint(g, limbP([340, 700], [344, 830], [350, 945], 74, 66, 58), c.pyj, { shade: c.pyjD, k: 10 });
    feet(g, [244, 358], 962, c.skin, c.skinD);
    // the neck, then the kurta
    paint(g, rrP(276, 400, 50, 80, 16), c.skinD, {});
    paint(g, blobP([[212, 468], [300, 446], [388, 468], [412, 590], [428, 792], [300, 808], [172, 792], [188, 590]]), c.kurta, { shade: c.kurtaD, k: 22, soft: 8 });
    ink(g, curveP([[300, 470], [302, 560]]), LW * 0.7);                                   // the placket
    paint(g, polyP([[184, 628], [416, 628], [420, 668], [180, 668]]), c.sash, { shade: c.sashD, k: 6 });
    paint(g, blobP([[350, 668], [372, 668], [388, 730], [360, 740]]), c.sash, { shade: c.sashD, k: 5 });   // its knot's tail
    // arms
    const tense = face === 'terror' || face === 'cry' || face === 'resolve';
    paint(g, limbP([212, 486], [176, 600], [196, tense ? 690 : 716], 54, 46, 42), c.kurta, { shade: c.kurtaD, k: 10 });
    hand(g, 198, tense ? 704 : 730, 27, c.skin, c.skinD);
    if (pose === 'hold') {                                                                       // his stick held out at his side (the film stands it just behind the hand)
      paint(g, limbP([388, 486], [446, 580], [458, 650], 54, 46, 42), c.kurta, { shade: c.kurtaD, k: 10 });
      stickIn(g, 460, 662); hand(g, 460, 662, 28, c.skin, c.skinD);
    } else {
      paint(g, limbP([388, 486], [424, 600], [404, tense ? 690 : 716], 54, 46, 42), c.kurta, { shade: c.kurtaD, k: 10 });
      hand(g, 402, tense ? 704 : 730, 27, c.skin, c.skinD);
    }
    // ears, head, hair: the head group a size up, about the neck
    g.save(); g.translate(300, 440); g.scale(HEAD, HEAD); g.translate(-300, -440);
    for (const [x, r] of [[178, -0.15], [424, 0.15]]) { paint(g, ellP(x, 318, 30, 40, r), c.skin, { shade: c.skinD, k: 6 }); ink(g, curveP([[x - 6 * Math.sign(r), 302], [x + 4 * Math.sign(r), 318], [x - 6 * Math.sign(r), 334]]), LW * 0.6); }
    const head = blobP([[300, 168], [392, 190], [424, 280], [410, 370], [356, 428], [300, 440], [244, 428], [190, 370], [176, 280], [208, 190]]);
    paint(g, head, c.skin, { shade: c.skinD, k: 20, soft: 7 });
    fillOnly(g, blobP([[190, 300], [196, 240], [216, 236], [210, 300]]), c.hair); fillOnly(g, blobP([[410, 300], [404, 240], [384, 236], [390, 300]]), c.hair);
    turban(g, 300, 236, 132, c.tur, c.turD, { tilt: -0.08, h: 112 });
    // the face
    const eyes = (o) => { eye(g, 254, 304, 34, 41, { lid: c.skin, ...o }); eye(g, 346, 304, 34, 41, { lid: c.skin, ...o }); };
    ink(g, curveP([[300, 330], [314, 356], [298, 364]]), LW * 0.75);                       // the nose
    if (face === 'nervous') {
      eyes({ look: [0.7, 0], pupil: 0.48 });
      brow(g, [[220, 252], [246, 238], [278, 246]]); brow(g, [[322, 246], [354, 238], [380, 252]]);
      ink(g, curveP([[276, 396], [288, 390], [300, 396], [312, 390], [324, 396]]), LW * 0.85);   // a wobbly mouth
      sweat(g, 410, 238, 1);
    } else if (face === 'terror') {
      eye(g, 252, 302, 38, 46, { lid: c.skin, pupil: 0.3, look: [0, -0.1] }); eye(g, 348, 302, 38, 46, { lid: c.skin, pupil: 0.3, look: [0, -0.1] });
      brow(g, [[214, 236], [244, 214], [276, 226]], 16); brow(g, [[324, 226], [356, 214], [386, 236]], 16);
      paint(g, ellP(300, 398, 26, 32), '#5a1e1a', {});                                          // an open O
      fillOnly(g, ellP(300, 414, 15, 9), '#d96a6a');
      sweat(g, 206, 232, 1.1); sweat(g, 404, 226, 0.9);
    } else if (face === 'awake') {
      eyes({ look: [0.2, -0.75], pupil: 0.42 });
      brow(g, [[222, 248], [248, 236], [278, 244]], 14); brow(g, [[322, 244], [352, 236], [378, 248]], 14);
      ink(g, curveP([[282, 396], [300, 392], [318, 396]]), LW * 0.85);
    } else if (face === 'resolve') {
      eyes({ look: [0.5, 0.5], open: 0.62, pupil: 0.5 });
      brow(g, [[222, 262], [252, 270], [280, 262]], 17); brow(g, [[320, 262], [348, 270], [378, 262]], 17);
      ink(g, curveP([[280, 398], [300, 402], [320, 398]]), LW * 0.95);
      sweat(g, 404, 236, 1);
    } else if (face === 'cry') {                                                                 // the peak: the biggest face in the film
      ink(g, curveP([[220, 304], [252, 286], [286, 300]]), LW * 1.3); ink(g, curveP([[314, 300], [348, 286], [380, 304]]), LW * 1.3);
      brow(g, [[214, 266], [244, 236], [280, 246]], 17); brow(g, [[320, 246], [356, 236], [386, 266]], 17);
      paint(g, blobP([[262, 386], [300, 378], [338, 386], [334, 424], [300, 440], [266, 424]]), '#5a1e1a', {});   // wailing
      fillOnly(g, ellP(300, 424, 20, 9), '#d96a6a');
      fillOnly(g, rrP(272, 384, 56, 12, 4), '#fffaf2');
      for (const x of [238, 362]) { paint(g, blobP([[x - 9, 316], [x + 9, 316], [x + 13, 380], [x, 400], [x - 13, 380]]), '#a9dcf2', { ink: LW * 0.6 }); }
      tear(g, 214, 404, 0.9); tear(g, 392, 412, 0.8);
    }
    g.restore();
  });
}

// ================================================================================== THE COOK: the real thief
// Round, a big curled moustache, heavy-lidded and calm, a mustard turban, a stained apron over a plum kurta. (His
// ladle in the sash went: at phone size it read as a stick in his belt, just after "he never touched his stick".) The only calm man in the house.
// face: 'calm' | 'yawn' | 'asleep' | 'sly'.  pose: 'stand' (one hand on his belly)
// his kurta was green under a mustard turban and a white apron, the flag's colours (the tests desk's checklist, 29, 35):
// plum now, and the turban a yellower mustard
const COOK = { skin: '#c98d5f', skinD: '#a56d40', hair: '#2a1d18', kurta: '#8a3f6e', kurtaD: '#6a2d54', apron: '#f4eee2', apronD: '#d9ccb4', pyj: '#efe6d2', pyjD: '#d2c4a4', tur: '#e6b43a', turD: '#c08f22', must: '#2a1d18' };
export function cook(face = 'calm', pose = 'stand') {
  const c = COOK;
  if (pose === 'back' || pose === 'back2') return cookBack(pose === 'back2');
  return figure(600, 1000, (g) => {
    paint(g, limbP([250, 800], [248, 880], [246, 948], 84, 78, 70), c.pyj, { shade: c.pyjD, k: 10 });
    paint(g, limbP([350, 800], [352, 880], [354, 948], 84, 78, 70), c.pyj, { shade: c.pyjD, k: 10 });
    feet(g, [238, 362], 964, c.skin, c.skinD);
    paint(g, rrP(262, 404, 76, 70, 20), c.skinD, {});
    const body = blobP([[196, 470], [300, 444], [404, 470], [468, 620], [452, 800], [300, 846], [148, 800], [132, 620]]);
    paint(g, body, c.kurta, { shade: c.kurtaD, k: 26, soft: 9 });
    paint(g, blobP([[220, 560], [300, 540], [380, 560], [410, 700], [384, 812], [300, 830], [216, 812], [190, 700]]), c.apron, { shade: c.apronD, k: 18, soft: 7 });
    fillOnly(g, blobP([[330, 720], [352, 712], [362, 736], [340, 748]]), 'rgba(170,90,40,0.45)');   // a turmeric stain
    fillOnly(g, blobP([[250, 660], [262, 654], [266, 668], [254, 672]]), 'rgba(170,90,40,0.4)');
    paint(g, polyP([[150, 600], [450, 600], [456, 634], [146, 634]]), '#b9452f', { shade: '#8f3020', k: 5 });   // sash
    // arms: his left hangs; his right rests on his belly, or holds his stick out at his side, or reaches up to the beam
    paint(g, limbP([204, 494], [160, 620], [186, 734], 66, 58, 52), c.kurta, { shade: c.kurtaD, k: 12 });
    hand(g, 190, 748, 31, c.skin, c.skinD);
    if (pose === 'hold') {
      paint(g, limbP([396, 494], [458, 590], [482, 660], 66, 58, 52), c.kurta, { shade: c.kurtaD, k: 12 });
      stickIn(g, 484, 668); hand(g, 484, 668, 31, c.skin, c.skinD);
    } else if (pose === 'reach') {                                                                // up above his turban, to the peg
      paint(g, limbP([396, 494], [478, 330], [486, 112], 66, 58, 52), c.kurta, { shade: c.kurtaD, k: 12 });
      hand(g, 486, 98, 31, c.skin, c.skinD);
      ink(g, curveP([[470, 90], [484, 82], [500, 90]]), LW * 0.6);
    } else {
      paint(g, limbP([396, 494], [446, 590], [372, 600], 66, 58, 52), c.kurta, { shade: c.kurtaD, k: 12 });
      hand(g, 362, 598, 31, c.skin, c.skinD, 0.4);
    }
    // head, a size up about the neck
    g.save(); g.translate(300, 446); g.scale(HEAD, HEAD); g.translate(-300, -446);
    for (const x of [172, 428]) paint(g, ellP(x, 320, 24, 32), c.skin, { shade: c.skinD, k: 5 });
    const head = blobP([[300, 180], [400, 196], [432, 290], [418, 380], [362, 436], [300, 446], [238, 436], [182, 380], [168, 290], [200, 196]]);
    paint(g, head, c.skin, { shade: c.skinD, k: 20, soft: 7 });
    turban(g, 300, 232, 128, c.tur, c.turD, { tilt: 0.05, h: 96 });
    // the face
    paint(g, ellP(306, 350, 22, 18), c.skin, { shade: c.skinD, k: 5 });                       // a round nose
    const mous = blobP([[300, 368], [340, 362], [384, 372], [404, 352], [410, 374], [386, 392], [340, 388], [300, 382], [260, 388], [214, 392], [190, 374], [196, 352], [216, 372], [260, 362]]);
    if (face === 'calm') {
      eye(g, 256, 302, 30, 34, { lid: c.skin, open: 0.45, look: [0.15, 0.2] }); eye(g, 348, 302, 30, 34, { lid: c.skin, open: 0.45, look: [0.15, 0.2] });
      brow(g, [[222, 260], [254, 252], [282, 258]], 14); brow(g, [[320, 258], [350, 252], [380, 260]], 14);
      ink(g, curveP([[276, 408], [300, 416], [326, 408]]), LW * 0.85);                         // a small satisfied smile
    } else if (face === 'yawn') {
      eye(g, 256, 298, 30, 34, { open: 0 }); eye(g, 348, 298, 30, 34, { open: 0 });
      brow(g, [[222, 250], [254, 238], [282, 248]], 14); brow(g, [[320, 248], [350, 238], [380, 250]], 14);
      paint(g, ellP(300, 418, 34, 40), '#5a1e1a', {}); fillOnly(g, ellP(300, 440, 20, 12), '#d96a6a');
    } else if (face === 'asleep') {
      eye(g, 256, 304, 30, 34, { open: 0, happy: true }); eye(g, 348, 304, 30, 34, { open: 0, happy: true });
      brow(g, [[224, 262], [254, 256], [282, 262]], 13); brow(g, [[320, 262], [350, 256], [378, 262]], 13);
      ink(g, curveP([[270, 404], [300, 420], [330, 404]]), LW * 0.9);
    } else if (face === 'sly') {
      eye(g, 256, 302, 30, 34, { lid: c.skin, open: 0.55, look: [0.85, 0.1] }); eye(g, 348, 302, 30, 34, { lid: c.skin, open: 0.55, look: [0.85, 0.1] });
      brow(g, [[222, 262], [254, 258], [282, 264]], 14); brow(g, [[320, 250], [350, 232], [382, 240]], 15);   // one brow up
      ink(g, curveP([[280, 410], [310, 414], [336, 400]]), LW * 0.9);
    }
    paint(g, mous, c.must, { ink: LW * 0.6 });
    g.restore();
  });
}

// the cook from behind, strolling away (the last shot): the back of his kurta, the apron's strings tied in a bow, the
// back of his turban with its tail. Two strides (b: the other foot forward), swapped as he walks
function cookBack(b) {
  const c = COOK;
  return figure(600, 1000, (g) => {
    const [la, ra] = b ? [[248, 940], [356, 920]] : [[244, 920], [352, 940]];               // the planted foot sits lower
    paint(g, limbP([250, 800], [248, 880], la, 84, 78, 70), c.pyj, { shade: c.pyjD, k: 10 });
    paint(g, limbP([350, 800], [352, 880], ra, 84, 78, 70), c.pyj, { shade: c.pyjD, k: 10 });
    paint(g, ellP(la[0], la[1] + 18, 40, 16), c.skinD, { shade: '#83532e', k: 4 });           // heels
    paint(g, ellP(ra[0], ra[1] + 18, 40, 16), c.skinD, { shade: '#83532e', k: 4 });
    paint(g, rrP(262, 404, 76, 70, 20), c.skinD, {});
    const body = blobP([[196, 470], [300, 444], [404, 470], [468, 620], [452, 800], [300, 846], [148, 800], [132, 620]]);
    paint(g, body, c.kurta, { shade: c.kurtaD, k: 26, soft: 9 });
    ink(g, curveP([[300, 470], [298, 640], [300, 830]]), LW * 0.5);                          // the back seam
    paint(g, polyP([[150, 600], [450, 600], [456, 634], [146, 634]]), '#b9452f', { shade: '#8f3020', k: 5 });   // sash
    for (const s of [-1, 1]) paint(g, blobP([[300, 612], [300 + s * 48, 588], [300 + s * 60, 612], [300 + s * 48, 638]]), c.apron, { shade: c.apronD, k: 4 });   // the bow
    paint(g, ellP(300, 613, 12, 12), c.apron, { shade: c.apronD, k: 3 });
    for (const s of [-1, 1]) paint(g, limbP([300 + s * 8, 626], [300 + s * 22, 670], [300 + s * 16, 712], 14, 12, 10), c.apron, { shade: c.apronD, k: 3 });
    paint(g, limbP([204, 494], [160, 620], [186, 734], 66, 58, 52), c.kurta, { shade: c.kurtaD, k: 12 });
    hand(g, 190, 748, 31, c.skin, c.skinD);
    paint(g, limbP([396, 494], [446, 470], [418, 404], 66, 58, 52), c.kurta, { shade: c.kurtaD, k: 12 });   // his right hand up at his shoulder, holding the string
    hand(g, 414, 396, 30, c.skin, c.skinD);
    // the head from behind: ears, the back of the head under the turban, the turban's tail
    g.save(); g.translate(300, 446); g.scale(HEAD, HEAD); g.translate(-300, -446);
    for (const x of [172, 428]) paint(g, ellP(x, 320, 24, 32), c.skin, { shade: c.skinD, k: 5 });
    paint(g, blobP([[300, 180], [400, 196], [432, 290], [418, 380], [362, 436], [300, 446], [238, 436], [182, 380], [168, 290], [200, 196]]), c.skin, { shade: c.skinD, k: 20, soft: 7 });
    paint(g, blobP([[176, 300], [196, 230], [300, 214], [404, 230], [424, 300], [400, 380], [300, 400], [200, 380]]), c.hair, {});
    turban(g, 300, 232, 128, c.tur, c.turD, { tilt: -0.05, h: 96 });
    paint(g, blobP([[268, 236], [332, 236], [340, 300], [300, 330], [262, 300]]), c.tur, { shade: c.turD, k: 6 });   // the knot at the back
    g.restore();
  });
}

// ================================================================================== THE JUDGE: famous for one trick
// Old and tall, a long white beard, round spectacles, a big white turban with no plume or jewel, an indigo coat with a
// gold sash, and a staff. Our own design: no court, no crown, nobody real.
// face: 'stern' | 'sly' (a finger up: "a finger longer") | 'triumph' (the short stick held high) | 'point'
const JUDGE = { skin: '#c48a5c', skinD: '#9f6a3e', beard: '#f3efe8', beardD: '#cfc6b8', coat: '#3c4f8f', coatD: '#2b3a6d', sash: '#e3b23c', sashD: '#b98a22', tur: '#fbf7ee', turD: '#d9cfbd', pyj: '#efe6d2', pyjD: '#d2c4a4', staff: '#8a5a32', staffD: '#64401f' };
export function judge(face = 'stern', pose = 'stand') {
  const c = JUDGE;
  return figure(600, 1000, (g) => {
    // the staff in his left hand (screen left), behind him
    paint(g, limbP([150, 330], [148, 640], [146, 960], 26, 24, 22), c.staff, { shade: c.staffD, k: 5 });
    paint(g, ellP(152, 322, 22, 22), c.staff, { shade: c.staffD, k: 5 });
    paint(g, limbP([262, 820], [258, 890], [254, 948], 64, 60, 54), c.pyj, { shade: c.pyjD, k: 8 });
    paint(g, limbP([338, 820], [342, 890], [346, 948], 64, 60, 54), c.pyj, { shade: c.pyjD, k: 8 });
    feet(g, [246, 354], 962, '#7d4a2a', '#5a3218');                                              // dark slippers
    paint(g, rrP(272, 410, 56, 80, 16), c.skinD, {});
    // the long coat, flaring to his shins
    paint(g, blobP([[206, 470], [300, 448], [394, 470], [420, 640], [452, 860], [300, 880], [148, 860], [180, 640]]), c.coat, { shade: c.coatD, k: 24, soft: 8 });
    ink(g, curveP([[300, 520], [304, 700], [300, 870]]), LW * 0.7);
    for (const y of [560, 610, 660]) paint(g, ellP(312, y, 8, 8), c.sash, { ink: LW * 0.5 });  // buttons
    paint(g, polyP([[176, 680], [424, 680], [430, 720], [172, 720]]), c.sash, { shade: c.sashD, k: 6 });
    // arms
    paint(g, limbP([212, 494], [172, 600], [158, 690], 56, 50, 44), c.coat, { shade: c.coatD, k: 10 });
    hand(g, 154, 700, 29, c.skin, c.skinD);                                                      // on the staff
    // his right arm: drawn over his head when it's raised (the finger by his face, the stick held high)
    // fingers (the tests desk's checklist, 40: one finger up from the middle of a fist with no thumb read as a rude
    // gesture): the forefinger always comes from the thumb's side of the fist, and the thumb is drawn tucked over the
    // curled fingers; no finger is ever aimed at the lens
    const rightArm = () => {
      if (face === 'triumph') {
        paint(g, limbP([392, 494], [474, 300], [478, 92], 56, 50, 44), c.coat, { shade: c.coat, k: 10 });
        hand(g, 478, 78, 31, c.skin, c.skinD);
        ink(g, curveP([[461, 70], [476, 62], [493, 70]]), LW * 0.6);                           // the grip's knuckles
      } else if (face === 'sly') {
        paint(g, limbP([392, 494], [470, 520], [470, 400], 56, 50, 44), c.coat, { shade: c.coatD, k: 10 });
        paint(g, rrP(442, 250, 28, 128, 14), c.skin, { shade: c.skinD, k: 4 });                // the forefinger, on the thumb's side
        paint(g, ellP(456, 262, 9, 10), '#f3d7c4', { ink: LW * 0.5 });                          // its nail
        hand(g, 472, 388, 33, c.skin, c.skinD);
        for (const y of [376, 394]) ink(g, curveP([[482, y], [500, y + 2]]), LW * 0.55);       // the curled fingers
        paint(g, ellP(462, 402, 19, 11, -0.35), c.skin, { shade: c.skinD, k: 3, ink: LW * 0.7 });   // the thumb, tucked across them
      } else if (face === 'point') {
        paint(g, limbP([392, 494], [460, 516], [520, 500], 56, 50, 44), c.coat, { shade: c.coatD, k: 10 });
        paint(g, rrP(526, 476, 52, 20, 10), c.skin, { shade: c.skinD, k: 4 });                 // the forefinger, along the fist's top
        hand(g, 522, 500, 28, c.skin, c.skinD);
        for (const x of [512, 528]) ink(g, curveP([[x, 504], [x + 2, 520]]), LW * 0.55);
        paint(g, ellP(536, 498, 16, 9, 0.1), c.skin, { shade: c.skinD, k: 3, ink: LW * 0.7 });     // the thumb, under the forefinger
      } else if (face === 'accuse') {                                                            // the nightmare: down at the boy, side-on
        paint(g, limbP([392, 494], [478, 560], [516, 650], 58, 52, 46), c.coat, { shade: c.coatD, k: 10 });
        g.save(); g.translate(522, 664); g.rotate(1.05);                                         // the forefinger, pointing down and out
        paint(g, rrP(8, -24, 64, 21, 10), c.skin, { shade: c.skinD, k: 4 });
        g.restore();
        hand(g, 522, 664, 29, c.skin, c.skinD);
        for (const x of [508, 522]) ink(g, curveP([[x, 676], [x - 6, 690]]), LW * 0.55);
        paint(g, ellP(536, 670, 16, 9, 1.0), c.skin, { shade: c.skinD, k: 3, ink: LW * 0.7 });     // the thumb
      } else {
        paint(g, limbP([392, 494], [428, 600], [410, 700], 56, 50, 44), c.coat, { shade: c.coatD, k: 10 });
        hand(g, 408, 712, 29, c.skin, c.skinD);
      }
    };
    const raised = face === 'triumph' || face === 'sly';
    if (!raised) rightArm();
    // head, a size up
    g.save(); g.translate(300, 450); g.scale(HEAD, HEAD); g.translate(-300, -450);
    for (const x of [176, 424]) paint(g, ellP(x, 318, 24, 34), c.skin, { shade: c.skinD, k: 5 });
    const head = blobP([[300, 178], [394, 194], [424, 286], [412, 370], [360, 420], [300, 430], [240, 420], [188, 370], [176, 286], [206, 194]]);
    paint(g, head, c.skin, { shade: c.skinD, k: 20, soft: 7 });
    // the beard, long and white, over the chin and down his chest
    paint(g, blobP([[196, 330], [226, 400], [262, 430], [300, 436], [338, 430], [374, 400], [404, 330], [412, 420], [380, 540], [330, 610], [300, 630], [270, 610], [220, 540], [188, 420]]), c.beard, { shade: c.beardD, k: 16, soft: 6 });
    for (const [a, b, d] of [[[250, 470], [262, 540], [276, 590]], [[350, 470], [338, 540], [324, 590]], [[300, 480], [300, 560], [300, 610]]]) ink(g, curveP([a, b, d]), LW * 0.55);
    turban(g, 300, 228, 136, c.tur, c.turD, { h: 118 });
    // the face: brows like white hedges, spectacles, a long nose
    paint(g, blobP([[296, 300], [312, 330], [320, 362], [300, 370], [286, 358]]), c.skin, { shade: c.skinD, k: 5 });
    const lens = (x, y, look, open) => { eye(g, x, y, 24, 28, { lid: c.skin, look, open }); paint(g, ellP(x, y, 40, 40), 'rgba(220,240,255,0.18)', { ink: LW * 0.9 }); };
    if (face === 'stern') {
      lens(254, 306, [0.3, 0.1], 0.7); lens(346, 306, [0.3, 0.1], 0.7);
      paint(g, blobP([[214, 262], [250, 250], [284, 266], [280, 278], [216, 276]]), c.beard, { ink: LW * 0.8 });
      paint(g, blobP([[316, 266], [350, 250], [386, 262], [384, 276], [320, 278]]), c.beard, { ink: LW * 0.8 });
    } else if (face === 'sly') {
      lens(254, 306, [0.6, 0], 0.55); lens(346, 306, [0.6, 0], 0.55);
      paint(g, blobP([[214, 258], [250, 244], [284, 256], [282, 268], [216, 270]]), c.beard, { ink: LW * 0.8 });
      paint(g, blobP([[316, 252], [350, 228], [388, 240], [386, 254], [320, 266]]), c.beard, { ink: LW * 0.8 });   // one brow up
    } else if (face === 'triumph') {
      lens(254, 304, [0, 0], 0); lens(346, 304, [0, 0], 0);
      eye(g, 254, 306, 24, 28, { open: 0, happy: true }); eye(g, 346, 306, 24, 28, { open: 0, happy: true });
      paint(g, blobP([[214, 250], [250, 236], [284, 250], [282, 262], [216, 264]]), c.beard, { ink: LW * 0.8 });
      paint(g, blobP([[316, 250], [350, 236], [386, 250], [384, 262], [318, 262]]), c.beard, { ink: LW * 0.8 });
    } else if (face === 'accuse') {                                                              // the nightmare: glaring down
      lens(254, 308, [0.55, 0.85], 0.7); lens(346, 308, [0.55, 0.85], 0.7);
      paint(g, blobP([[212, 258], [250, 268], [286, 290], [280, 300], [214, 274]]), c.beard, { ink: LW * 0.8 });
      paint(g, blobP([[314, 290], [350, 268], [388, 258], [386, 274], [320, 300]]), c.beard, { ink: LW * 0.8 });
    } else {                                                                                     // point: hard eyes
      lens(254, 306, [0.9, 0], 0.62); lens(346, 306, [0.9, 0], 0.62);
      paint(g, blobP([[214, 270], [250, 262], [284, 280], [280, 290], [216, 284]]), c.beard, { ink: LW * 0.8 });
      paint(g, blobP([[316, 280], [350, 262], [386, 270], [384, 284], [320, 290]]), c.beard, { ink: LW * 0.8 });
    }
    ink(g, curveP([[294, 306], [306, 306]]), LW * 0.8);                                         // the bridge of the spectacles
    // the moustache over the beard, and the mouth
    paint(g, blobP([[300, 376], [336, 370], [372, 384], [360, 398], [326, 392], [300, 390], [274, 392], [240, 398], [228, 384], [264, 370]]), c.beard, { shade: c.beardD, k: 5, ink: LW * 0.7 });
    if (face === 'triumph') { paint(g, blobP([[262, 400], [300, 396], [338, 400], [326, 428], [300, 436], [274, 428]]), '#5a1e1a', {}); fillOnly(g, rrP(270, 398, 60, 11, 4), '#fffaf2'); }
    else if (face === 'sly') ink(g, curveP([[276, 410], [304, 414], [326, 402]]), LW * 0.85);
    else ink(g, curveP([[280, 410], [300, 408], [320, 410]]), LW * 0.85);
    g.restore();
    if (raised) rightArm();
  });
}

// ================================================================================== ASLEEP ON THE COTS (seen from above)
// Lying on their backs under a blanket, the head on a pillow at the top of the canvas (400 x 1000, a 1.8 m cot's bed).
// who: 'boy' | 'cook' | 'gardener' | 'doorkeeper' | 'maid'.  face: 'asleep' | 'awake' (the boy) | 'smile' | 'oneeye'
const SLEEP = {
  boy: { skin: BOY.skin, skinD: BOY.skinD, cloth: '#f6efe0', clothD: '#d7c9a9', blanket: BOY.kurta, blanketD: BOY.kurtaD, stripe: BOY.sash, hair: BOY.hair },
  cook: { skin: COOK.skin, skinD: COOK.skinD, cloth: COOK.tur, clothD: COOK.turD, blanket: COOK.kurta, blanketD: COOK.kurtaD, stripe: COOK.apron, hair: COOK.hair, must: 'curl' },
  gardener: { skin: '#b98050', skinD: '#94603a', cloth: '#4f8f4a', clothD: '#386b35', blanket: '#e9dcbf', blanketD: '#c8b690', stripe: '#5d9152', hair: '#9a9690', beard: '#9a9690' },
  doorkeeper: { skin: '#a8693d', skinD: '#844d26', cloth: '#c8473a', clothD: '#9c3127', blanket: '#b63a32', blanketD: '#8c2a24', stripe: '#e8e0cc', hair: '#2a1d18', must: true },
  maid: { skin: '#b07548', skinD: '#8b5530', cloth: '#2f8f8a', clothD: '#226b67', blanket: '#2f8f8a', blanketD: '#226b67', stripe: '#e3b23c', hair: '#8f8a84' },
};
export function sleeper(who = 'boy', face = 'asleep') {
  const c = SLEEP[who];
  return figure(400, 1000, (g) => {
    paint(g, rrP(70, 40, 260, 150, 60), '#fbf7ee', { shade: '#ddd3c0', k: 10 });            // the pillow
    // the blanket from the shoulders down, with a woven stripe, feet poking out below
    for (const x of [160, 240]) paint(g, ellP(x, 930, 34, 26), c.skin, { shade: c.skinD, k: 5 });
    const bl = blobP([[70, 300], [200, 270], [330, 300], [350, 600], [340, 900], [200, 915], [60, 900], [50, 600]]);
    paint(g, bl, c.blanket, { shade: c.blanketD, k: 20, soft: 8 });
    g.save(); g.clip(bl); for (const y of [420, 450, 720, 750]) fillOnly(g, rrP(40, y, 320, 12, 4), c.stripe); g.restore(); ink(g, bl, LW);
    for (const s of [-1, 1]) { paint(g, limbP([200 + s * 108, 330], [200 + s * 118, 470], [200 + s * 80, 560], 46, 42, 38), c.blanket, { shade: c.blanketD, k: 8 }); hand(g, 200 + s * 74, 568, 25, c.skin, c.skinD); }
    // the head on the pillow (face up), its cloth or hair spread on the pillow
    if (who === 'maid') paint(g, ellP(200, 120, 120, 80), c.hair, {});
    else paint(g, blobP([[90, 140], [120, 60], [200, 40], [280, 60], [310, 140], [200, 110]]), c.cloth, { shade: c.clothD, k: 8 });
    const hx = 200, hy = 170;
    paint(g, blobP([[hx, hy - 95], [hx + 82, hy - 70], [hx + 98, hy], [hx + 80, hy + 70], [hx, hy + 100], [hx - 80, hy + 70], [hx - 98, hy], [hx - 82, hy - 70]]), c.skin, { shade: c.skinD, k: 12 });
    if (c.beard) paint(g, blobP([[hx - 80, hy + 20], [hx, hy + 70], [hx + 80, hy + 20], [hx + 70, hy + 100], [hx, hy + 130], [hx - 70, hy + 100]]), c.beard, {});
    const E = (o) => { eye(g, hx - 36, hy - 8, 22, 26, { lid: c.skin, ...o }); eye(g, hx + 36, hy - 8, 22, 26, { lid: c.skin, ...o }); };
    if (face === 'awake') { E({ look: [0, -0.2], pupil: 0.42 }); brow(g, [[hx - 62, hy - 48], [hx - 38, hy - 60], [hx - 14, hy - 52]], 12); brow(g, [[hx + 14, hy - 52], [hx + 38, hy - 60], [hx + 62, hy - 48]], 12); ink(g, curveP([[hx - 14, hy + 52], [hx, hy + 48], [hx + 14, hy + 52]]), LW * 0.8); }
    else if (face === 'oneeye') { eye(g, hx - 36, hy - 8, 22, 26, { open: 0, happy: true }); eye(g, hx + 36, hy - 8, 22, 26, { lid: c.skin, open: 0.55, look: [0, 0] }); brow(g, [[hx + 14, hy - 48], [hx + 38, hy - 62], [hx + 62, hy - 52]], 12); ink(g, curveP([[hx - 22, hy + 50], [hx + 2, hy + 62], [hx + 24, hy + 46]]), LW * 0.85); }
    else { eye(g, hx - 36, hy - 4, 22, 26, { open: 0, happy: face === 'smile' }); eye(g, hx + 36, hy - 4, 22, 26, { open: 0, happy: face === 'smile' });
      if (face === 'smile') ink(g, curveP([[hx - 22, hy + 48], [hx, hy + 62], [hx + 22, hy + 48]]), LW * 0.85); else ink(g, curveP([[hx - 10, hy + 54], [hx + 10, hy + 54]]), LW * 0.8); }
    if (c.must === 'curl') paint(g, blobP([[hx, hy + 30], [hx + 30, hy + 24], [hx + 56, hy + 30], [hx + 66, hy + 12], [hx + 74, hy + 28], [hx + 58, hy + 46], [hx + 26, hy + 42], [hx, hy + 40], [hx - 26, hy + 42], [hx - 58, hy + 46], [hx - 74, hy + 28], [hx - 66, hy + 12], [hx - 56, hy + 30], [hx - 30, hy + 24]]), c.hair, { ink: LW * 0.5 });   // the cook's curled ends, as by day
    else if (c.must) paint(g, blobP([[hx, hy + 30], [hx + 30, hy + 24], [hx + 60, hy + 34], [hx + 54, hy + 46], [hx + 26, hy + 42], [hx, hy + 40], [hx - 26, hy + 42], [hx - 54, hy + 46], [hx - 60, hy + 34], [hx - 30, hy + 24]]), c.hair, { ink: LW * 0.5 });
  });
}

// ================================================================================== HANDS, for the close-ups (seen from above)
// 'boyHold': his left hand round a stick (the stick itself is 3D, under it); 'boyFinger': his right forefinger laid flat
// along the stick's end, measuring; 'judgeFinger': the judge's forefinger, laid beyond a stick's end ("a finger longer")
export function hands(kind = 'boyHold') {
  const skin = kind.startsWith('judge') ? JUDGE.skin : BOY.skin, skinD = kind.startsWith('judge') ? JUDGE.skinD : BOY.skinD;
  const sleeve = kind.startsWith('judge') ? JUDGE.coat : BOY.kurta, sleeveD = kind.startsWith('judge') ? JUDGE.coatD : BOY.kurtaD;
  return figure(600, 600, (g) => {
    if (kind === 'boyHold') {                                                                    // a fist round the stick (horizontal, through y 300)
      paint(g, limbP([0, 420], [120, 380], [210, 340], 150, 140, 130), sleeve, { shade: sleeveD, k: 12 });
      paint(g, blobP([[200, 250], [330, 236], [370, 300], [330, 370], [200, 360]]), skin, { shade: skinD, k: 12 });
      for (const x of [250, 290, 330]) ink(g, curveP([[x, 300], [x + 6, 344]]), LW * 0.7);    // the knuckles' creases
      paint(g, blobP([[230, 226], [300, 214], [330, 240], [290, 262], [236, 256]]), skin, { shade: skinD, k: 6 });   // the thumb over the stick
    } else {                                                                                     // one forefinger, straight, pointing right along y 300
      paint(g, limbP([0, 470], [120, 420], [220, 370], 170, 156, 140), sleeve, { shade: sleeveD, k: 12 });
      paint(g, blobP([[200, 300], [300, 280], [350, 330], [320, 420], [210, 430], [180, 370]]), skin, { shade: skinD, k: 12 });
      paint(g, rrP(300, 282, 250, 46, 23), skin, { shade: skinD, k: 6 });                    // the finger
      ink(g, curveP([[470, 290], [470, 320]]), LW * 0.6); ink(g, curveP([[400, 290], [400, 320]]), LW * 0.6);
      paint(g, rrP(512, 290, 30, 28, 10), '#f3d7c4', { ink: LW * 0.5 });                    // the nail
      paint(g, ellP(318, 344, 44, 17, 0.08), skin, { shade: skinD, k: 4, ink: LW * 0.8 });   // the thumb, tucked under the finger
      for (const y of [372, 402]) ink(g, curveP([[300, y], [338, y + 4]]), LW * 0.55);       // the curled fingers
    }
  });
}

// a guard's arm reaching in from the frame's edge to grip the boy's upper arm (the hook's close-up: the guards
// themselves stay out of frame). The sleeve runs in from the left; the hand grips at the right, fingers wrapped down
// over the arm, the thumb on top. spec: { skin, skinD, sleeve, sleeveD }
export function grabArm(sp) {
  return figure(600, 300, (g) => {
    paint(g, limbP([-30, 176], [250, 160], [462, 146], 92, 84, 76), sp.sleeve, { shade: sp.sleeveD, k: 10 });
    paint(g, rrP(430, 104, 40, 86, 12), sp.sleeveD, { ink: LW * 0.7 });                    // the cuff
    paint(g, blobP([[466, 106], [540, 98], [584, 132], [580, 200], [530, 214], [472, 196]]), sp.skin, { shade: sp.skinD, k: 8 });
    for (const x of [506, 532, 556]) ink(g, curveP([[x, 150], [x + 4, 176], [x, 206]]), LW * 0.6);   // the fingers wrapped down
    paint(g, blobP([[470, 116], [520, 100], [552, 112], [536, 128], [488, 132]]), sp.skin, { shade: sp.skinD, k: 4, ink: LW * 0.8 });   // the thumb on top
  });
}

// a fist round a stick held upright, seen from the knuckles' side, the sleeve coming up from below (the five sticks
// held up side by side). The film stands the 3D stick just behind it, so the stick rises out of the top of the fist.
// spec: { skin, skinD, sleeve, sleeveD }
export function fist(sp) {
  return figure(300, 520, (g) => {
    paint(g, limbP([150, 540], [146, 420], [150, 300], 150, 140, 132), sp.sleeve, { shade: sp.sleeveD, k: 12 });
    const f = blobP([[84, 196], [150, 178], [216, 196], [226, 260], [214, 318], [150, 330], [86, 318], [74, 260]]);
    paint(g, f, sp.skin, { shade: sp.skinD, k: 10 });
    for (const y of [232, 266, 298]) ink(g, curveP([[92, y], [150, y + 4], [208, y]]), LW * 0.6);   // the fingers wrapped round
    paint(g, blobP([[70, 214], [120, 196], [176, 198], [196, 214], [170, 230], [110, 232]]), sp.skin, { shade: sp.skinD, k: 4, ink: LW * 0.8 });   // the thumb across the top
  });
}

// the colours, for the film's close-ups (fists, sleeves)
export const SPEC = { boy: BOY, cook: COOK, judge: JUDGE };
