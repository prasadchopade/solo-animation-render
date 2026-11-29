// people.js: everyone in reel 56 besides the boy, the cook and the judge (cast.js): the other servants, the merchant,
// the guards, the crowd, and the season's thief hidden once in the background. One builder from a spec (build,
// colours, headwear, facial hair, a prop that says their job), in the same look as cast.js. All invented.
// face: 'neutral' | 'worried' | 'sleepy' | 'cheer' | 'shock' | 'angry' | 'smile'.
// pose: 'stand' | 'cheer' (both arms up) | 'hold' (a stick in the right hand) | 'point'
import { INK, LW, ellP, rrP, polyP, blobP, curveP, limbP, paint, ink, fillOnly, figure, eye, brow, sweat } from './toon.js';
import { HEAD, feet, hand, turban, stickIn } from './cast.js';

const BUILDS = {   // shoulder half-width, hem half-width, hem y, leg width
  thin: [90, 120, 790, 60], avg: [100, 136, 800, 68], round: [112, 168, 810, 80], big: [128, 160, 805, 84],
};
const MOUS = [[300, 372], [334, 366], [368, 378], [360, 392], [328, 386], [300, 384], [272, 386], [240, 392], [232, 378], [266, 366]];

export function person(sp, face = 'neutral', pose = 'stand') {
  const [sw, hw, hy, lw] = BUILDS[sp.build || 'avg'];
  const skin = sp.skin, skinD = sp.skinD, f = sp.gender === 'f';
  const topC = f ? sp.blouse || sp.top : sp.top, topD = f ? sp.blouseD || sp.topD : sp.topD;
  return figure(600, 1000, (g) => {
    // legs, or the fall of a sari
    if (f) paint(g, blobP([[300 - hw + 10, 640], [300 + hw - 10, 640], [300 + hw + 6, 950], [300 - hw - 6, 950]]), sp.top, { shade: sp.topD, k: 16, soft: 6 });
    else for (const s of [-1, 1]) paint(g, limbP([300 + s * 40, hy - 90], [300 + s * 42, 870], [300 + s * 48, 945], lw, lw - 6, lw - 12), sp.legs || '#efe6d2', { shade: sp.legsD || '#d2c4a4', k: 9 });
    feet(g, [252, 348], 962, sp.feet || skin, sp.feetD || skinD);
    paint(g, rrP(274, 404, 52, 80, 16), skinD, {});
    // the prop behind them, in the left hand: a staff (no blade: the guards and the doorkeeper keep order, nobody is
    // armed in this tale), a spear, a broom, a walking stick
    if (sp.prop === 'lathi' || sp.prop === 'cane') {
      const top = sp.prop === 'lathi' ? 150 : 560;
      paint(g, limbP([186, top], [184, 600], [182, 960], 18, 18, 18), sp.prop === 'lathi' ? '#8a5a32' : '#6e4a30', { shade: '#64401f', k: 4 });
      if (sp.prop === 'lathi') for (const y of [300, 760]) paint(g, rrP(174, y, 24, 14, 4), '#d6b25a', { ink: LW * 0.5 });   // brass bands
    }
    if (sp.prop === 'spear') {
      paint(g, limbP([186, 200], [184, 600], [182, 960], 18, 18, 18), '#8a5a32', { shade: '#64401f', k: 4 });
      paint(g, polyP([[186, 120], [208, 200], [164, 200]]), '#cfd6dc', { shade: '#9aa4ad', k: 5 });
      paint(g, ellP(186, 214, 22, 14), '#c8473a', { ink: LW * 0.6 });
    }
    if (sp.prop === 'broom') {
      paint(g, limbP([186, 420], [184, 700], [180, 860], 14, 14, 14), '#b88a4e', { shade: '#8a6332', k: 4 });
      paint(g, blobP([[150, 850], [214, 850], [236, 968], [128, 968]]), '#d8b56a', { shade: '#a8853e', k: 6 });
      for (let x = 140; x < 230; x += 16) ink(g, curveP([[x + 6, 870], [x, 962]]), LW * 0.4);
    }
    // the top
    paint(g, blobP([[300 - sw, 472], [300, 448], [300 + sw, 472], [300 + sw + 18, 600], [300 + hw, hy], [300, hy + 14], [300 - hw, hy], [300 - sw - 18, 600]]), topC, { shade: topD, k: 22, soft: 8 });
    if (f) {                                                                                     // the sari's end over one shoulder
      paint(g, blobP([[300 + sw - 10, 470], [300 + sw + 20, 520], [340, 760], [240, 760], [290, 600]]), sp.top, { shade: sp.topD, k: 14 });
      ink(g, curveP([[300 + sw - 6, 486], [294, 640], [250, 752]]), LW * 0.6);
    } else if (sp.sash) paint(g, polyP([[300 - sw - 12, 632], [300 + sw + 12, 632], [300 + sw + 16, 666], [300 - sw - 16, 666]]), sp.sash, { shade: sp.sashD, k: 5 });
    if (sp.vest) for (const s of [-1, 1]) paint(g, blobP([[300 + s * (sw - 6), 478], [300 + s * 24, 470], [300 + s * 30, 700], [300 + s * (sw + 6), 700]]), sp.vest, { shade: sp.vestD, k: 8 });
    // arms
    const A = (a, b, w) => { paint(g, limbP(a, b, w, 50, 44, 40), topC, { shade: topD, k: 10 }); hand(g, w[0], w[1], 27, skin, skinD); };
    const holding = sp.prop === 'spear' || sp.prop === 'broom' || sp.prop === 'lathi' || sp.prop === 'cane';
    if (pose === 'cheer') { A([300 - sw + 10, 492], [300 - sw - 60, 380], [300 - sw - 40, 250]); A([300 + sw - 10, 492], [300 + sw + 60, 380], [300 + sw + 40, 250]); }
    else {
      A([300 - sw + 10, 492], [300 - sw - 30, 600], holding ? [190, 640] : [300 - sw - 10, 716]);
      if (pose === 'point') A([300 + sw - 10, 492], [300 + sw + 70, 520], [300 + sw + 130, 500]);
      else if (pose === 'hold') {                                                                // the stick held out at the side
        paint(g, limbP([300 + sw - 10, 492], [300 + sw + 44, 580], [300 + sw + 52, 650], 50, 44, 40), topC, { shade: topD, k: 10 });
        stickIn(g, 300 + sw + 52, 650); hand(g, 300 + sw + 52, 650, 27, skin, skinD);
      }
      else if (pose === 'grab') A([300 + sw - 10, 492], [300 + sw + 80, 470], [300 + sw + 150, 450]);   // a guard's hand on the boy's arm
      else A([300 + sw - 10, 492], [300 + sw + 30, 600], [300 + sw + 10, 716]);
    }
    if (sp.prop === 'basket') {                                                                  // a basket of limes and mangoes on the hip
      paint(g, blobP([[300 + sw - 70, 690], [300 + sw + 70, 690], [300 + sw + 56, 780], [300 + sw - 56, 780]]), '#c99a55', { shade: '#9c7236', k: 6 });
      for (const [dx, col] of [[-40, '#9cc94a'], [-8, '#f2b134'], [24, '#9cc94a'], [52, '#f2a52f']]) paint(g, ellP(300 + sw + dx, 682, 20, 16), col, { ink: LW * 0.5 });
    }
    if (sp.prop === 'drum') {                                                                    // a small drum slung at the waist
      paint(g, rrP(300 - 70, 640, 140, 110, 30), '#c8473a', { shade: '#9c3127', k: 6 });
      for (const y of [640, 750]) paint(g, ellP(300, y, 70, 14), '#f3e7c9', { ink: LW * 0.6 });
    }
    if (sp.prop === 'pinwheel') {                                                                // a child's paper pinwheel on a stick
      paint(g, limbP([300 + sw + 40, 700], [300 + sw + 46, 560], [300 + sw + 50, 430], 10, 10, 10), '#b88a4e', { ink: LW * 0.5 });
      for (let k = 0; k < 4; k++) { g.save(); g.translate(300 + sw + 50, 420); g.rotate(k * Math.PI / 2 + 0.3); paint(g, polyP([[0, 0], [54, -10], [40, 30]]), ['#e3b23c', '#3d7cbf', '#c8473a', '#3f8a5c'][k], { ink: LW * 0.5 }); g.restore(); }
    }
    // head, a size up about the neck
    g.save(); g.translate(300, 446); g.scale(HEAD, HEAD); g.translate(-300, -446);
    for (const x of [176, 424]) paint(g, ellP(x, 318, 24, 34), skin, { shade: skinD, k: 5 });
    paint(g, blobP([[300, 180], [394, 194], [424, 286], [412, 370], [360, 424], [300, 434], [240, 424], [188, 370], [176, 286], [206, 194]]), skin, { shade: skinD, k: 20, soft: 7 });
    if (f) {                                                                                     // hair in a bun, the sari's end over it
      paint(g, blobP([[180, 300], [190, 200], [300, 168], [410, 200], [420, 300], [400, 240], [300, 214], [200, 240]]), sp.hair || '#2a1d18', {});
      paint(g, ellP(300, 166, 52, 40), sp.hair || '#2a1d18', {});
      if (sp.veil) paint(g, blobP([[164, 380], [170, 210], [300, 140], [430, 210], [436, 380], [416, 300], [300, 196], [184, 300]]), sp.top, { shade: sp.topD, k: 12 });
      if (sp.earring) for (const x of [176, 424]) paint(g, ellP(x, 360, 10, 10), '#e3b23c', { ink: LW * 0.5 });
    } else if (sp.head === 'turban') turban(g, 300, 234, 132, sp.tur, sp.turD, { tilt: sp.tilt || 0, h: sp.turH || 104, jewel: sp.jewel, tail: sp.tail });
    else if (sp.head === 'helmet') {
      paint(g, blobP([[176, 256], [196, 170], [300, 132], [404, 170], [424, 256], [300, 238]]), '#b9c1c8', { shade: '#87919a', k: 12 });
      paint(g, polyP([[292, 240], [308, 240], [306, 330], [294, 330]]), '#b9c1c8', { ink: LW * 0.6 });
    } else if (sp.head === 'hood') paint(g, blobP([[162, 420], [168, 220], [300, 140], [432, 220], [438, 420], [410, 300], [300, 214], [190, 300]]), sp.hood, { shade: sp.hoodD, k: 14 });
    else if (sp.head === 'hair') paint(g, blobP([[180, 290], [186, 214], [240, 176], [300, 166], [362, 176], [414, 214], [420, 290], [396, 236], [300, 214], [204, 236]]), sp.hair || '#2a1d18', {});
    if (sp.studs) for (const x of [176, 424]) paint(g, ellP(x, 356, 11, 11), '#e3b23c', { ink: LW * 0.5 });   // gold studs in his ears
    if (sp.prop === 'pot') {                                                                     // a brass water pot on the head
      paint(g, ellP(300, 120, 92, 70), '#d9a13c', { shade: '#a8771f', k: 10 });
      paint(g, rrP(262, 40, 76, 26, 10), '#d9a13c', { shade: '#a8771f', k: 4 });
      paint(g, ellP(300, 176, 60, 12), '#f3e7c9', { ink: LW * 0.6 });                          // the cloth ring under it
    }
    // the face
    const E = (o) => { eye(g, 256, 304, 30, 36, { lid: skin, ...o }); eye(g, 344, 304, 30, 36, { lid: skin, ...o }); };
    const B = (l, r, w = 14) => { brow(g, l, w, sp.browCol || INK); brow(g, r, w, sp.browCol || INK); };
    ink(g, curveP([[300, 330], [312, 354], [298, 362]]), LW * 0.75);
    if (face === 'neutral') { E({ look: [0.3, 0] }); B([[224, 256], [254, 250], [282, 256]], [[318, 256], [346, 250], [376, 256]]); ink(g, curveP([[282, 398], [300, 400], [318, 398]]), LW * 0.85); }
    else if (face === 'worried') { E({ look: [0.5, 0], pupil: 0.45 }); B([[222, 256], [248, 242], [280, 250]], [[320, 250], [352, 242], [378, 256]]); ink(g, curveP([[280, 400], [300, 394], [320, 400]]), LW * 0.85); sweat(g, 404, 244, 0.9); }
    else if (face === 'sleepy') { E({ open: 0 }); B([[224, 262], [254, 258], [282, 262]], [[318, 262], [346, 258], [376, 262]], 12); ink(g, curveP([[286, 400], [300, 404], [314, 400]]), LW * 0.8); }
    else if (face === 'cheer') { E({ open: 0, happy: true }); B([[224, 250], [254, 238], [282, 248]], [[318, 248], [346, 238], [376, 250]]); paint(g, blobP([[264, 388], [300, 384], [336, 388], [326, 420], [300, 430], [274, 420]]), '#5a1e1a', {}); fillOnly(g, rrP(272, 386, 56, 10, 4), '#fffaf2'); }
    else if (face === 'shock') { E({ pupil: 0.3 }); B([[220, 238], [250, 220], [280, 232]], [[320, 232], [350, 220], [380, 238]], 15); paint(g, ellP(300, 408, 12, 15), '#2b0f0c', {}); }   // a small dark "o", a gasp (a big red one under a moustache read as a tongue: HQ, 29 Nov)
    else if (face === 'angry') { E({ open: 0.7, look: [0.4, 0] }); B([[222, 250], [252, 262], [282, 272]], [[318, 272], [348, 262], [378, 250]], 16); ink(g, curveP([[280, 404], [300, 398], [320, 404]]), LW * 0.9); }
    else if (face === 'look') { E({ look: [0.95, 0], pupil: 0.46 }); B([[224, 246], [254, 236], [282, 244]], [[318, 244], [346, 236], [376, 246]]); paint(g, ellP(300, 400, 13, 15), '#5a1e1a', {}); }
    else if (face === 'smile') { E({ look: [0.3, 0.1], open: 0.85 }); B([[224, 252], [254, 244], [282, 252]], [[318, 252], [346, 244], [376, 252]]); ink(g, curveP([[276, 396], [300, 412], [324, 396]]), LW * 0.85); }
    if (sp.mole) paint(g, ellP(368, 360, 10, 10), '#3a2418', { ink: 0 });                       // the season's thief: the mole on his left cheek (the viewer's right)
    if (sp.facial === 'moustache') paint(g, blobP(MOUS), sp.hairCol || '#2a1d18', { ink: LW * 0.6 });
    if (sp.facial === 'beard') {
      paint(g, blobP([[196, 330], [230, 400], [300, 440], [370, 400], [404, 330], [400, 420], [350, 480], [300, 494], [250, 480], [200, 420]]), sp.hairCol || '#2a1d18', {});
      paint(g, blobP(MOUS), sp.hairCol || '#2a1d18', {});
    }
    g.restore();
  });
}

// the people of this house and this town
// Skin tones are spread across everyone with no ladder by wealth or role (the tests desk's checklist, 27, 37): the rich
// merchant is among the darkest, the real thief is not, and the season's thief has the servants' skin.
// The merchant must never be taken for the cook (a mustard turban, a plum kurta, a black moustache), whom the last
// shot follows from behind (HQ, 29 Nov): a pink turban, an emerald coat, gold studs, clean-shaven. No jewel or plume
// on his turban (that reads as a court).
export const PEOPLE = {
  merchant: { build: 'round', skin: '#9c6038', skinD: '#7a4524', top: '#1f7a5a', topD: '#155a42', sash: '#e3b23c', sashD: '#b98a22', head: 'turban', tur: '#d84f8a', turD: '#a83566', studs: true, legs: '#f3eadb', legsD: '#d6c8ad', feet: '#a0522d', feetD: '#73391d' },
  gardener: { build: 'thin', skin: '#b98050', skinD: '#94603a', top: '#e9dcbf', topD: '#c8b690', sash: '#5d9152', sashD: '#447340', head: 'turban', tur: '#4f8f4a', turD: '#386b35', facial: 'beard', hairCol: '#9a9690', prop: 'basket', legs: '#8a7a5e', legsD: '#6b5d45' },
  doorkeeper: { build: 'big', skin: '#a8693d', skinD: '#844d26', top: '#e8e0cc', topD: '#c7bc9f', vest: '#b63a32', vestD: '#8c2a24', sash: '#2f3a5c', sashD: '#1f2840', head: 'turban', tur: '#c8473a', turD: '#9c3127', tail: true, facial: 'moustache', prop: 'lathi', legs: '#e8e0cc', legsD: '#c7bc9f' },
  maid: { gender: 'f', build: 'avg', skin: '#b07548', skinD: '#8b5530', top: '#2f8f8a', topD: '#226b67', blouse: '#e3b23c', blouseD: '#b98a22', hair: '#8f8a84', veil: true, earring: true, prop: 'broom' },
  guard: { build: 'big', skin: '#9c6038', skinD: '#7a4524', top: '#7b8b55', topD: '#5d6b3d', sash: '#3a2a20', sashD: '#261a12', head: 'helmet', facial: 'moustache', prop: 'lathi', legs: '#5a4a3a', legsD: '#43372a' },
  guard2: { build: 'avg', skin: '#c08a5e', skinD: '#9a663c', top: '#7b8b55', topD: '#5d6b3d', sash: '#3a2a20', sashD: '#261a12', head: 'helmet', facial: 'moustache', hairCol: '#5a3a2a', prop: 'lathi', legs: '#5a4a3a', legsD: '#43372a' },
  moleguy: { build: 'avg', skin: '#b07548', skinD: '#8b5530', top: '#6b6f78', topD: '#50535b', head: 'hood', hood: '#7a1f2b', hoodD: '#5a1520', mole: true, legs: '#4a4a52', legsD: '#36363c' },
  // the town: no copies, one prop each (the checklist, 36)
  potwoman: { gender: 'f', build: 'avg', skin: '#c48a5c', skinD: '#9f6a3e', top: '#c8473a', topD: '#9c3127', blouse: '#3d7cbf', blouseD: '#2b5c91', hair: '#2a1d18', prop: 'pot' },
  oldman: { build: 'thin', skin: '#8e5b36', skinD: '#6c4024', top: '#e8c27a', topD: '#c49a4c', sash: '#7a4ea0', sashD: '#5c3a7c', head: 'turban', tur: '#3d7cbf', turD: '#2b5c91', facial: 'beard', hairCol: '#e9e4dc', prop: 'cane', legs: '#efe6d2', legsD: '#d2c4a4' },
  drummer: { build: 'avg', skin: '#d39a6a', skinD: '#ad7746', top: '#c8473a', topD: '#9c3127', sash: '#e3b23c', sashD: '#b98a22', head: 'hair', hair: '#2a1d18', prop: 'drum', legs: '#efe6d2', legsD: '#d2c4a4' },
  child: { build: 'thin', skin: '#a8693d', skinD: '#844d26', top: '#f2c14e', topD: '#c99a2a', head: 'hair', hair: '#2a1d18', prop: 'pinwheel', legs: '#efe6d2', legsD: '#d2c4a4' },
  sariwoman: { gender: 'f', build: 'avg', skin: '#7f4c2c', skinD: '#5f3620', top: '#d65f8e', topD: '#ad4470', blouse: '#5d9152', blouseD: '#447340', hair: '#2a1d18', veil: true, earring: true },
  vendor: { build: 'round', skin: '#c98d5f', skinD: '#a56d40', top: '#3d7cbf', topD: '#2b5c91', sash: '#f6ead6', sashD: '#d7c9a9', head: 'turban', tur: '#c8473a', turD: '#9c3127', facial: 'moustache', prop: 'basket', legs: '#efe6d2', legsD: '#d2c4a4' },
  youth: { build: 'thin', skin: '#b98050', skinD: '#94603a', top: '#5d9152', topD: '#447340', head: 'hair', hair: '#3a2418', legs: '#8a7a5e', legsD: '#6b5d45' },
  aunty: { gender: 'f', build: 'round', skin: '#a8693d', skinD: '#844d26', top: '#e3b23c', topD: '#b98a22', blouse: '#c8473a', blouseD: '#9c3127', hair: '#8f8a84', earring: true },
};
for (const k of Object.keys(PEOPLE)) person[k] = (face, pose) => person(PEOPLE[k], face, pose);
