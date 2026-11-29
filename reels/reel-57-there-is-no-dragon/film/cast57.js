// Reel 57's supporting cast and props, in the same look as chars57.js (Wren): a thick ink line round the silhouette,
// thinner lines inside, flat colour with one soft shade, big heads, big eyes, strong brows. Every design is our own.
import { INK, pEll, pPoly, pRR, pBlob, pLimb, part, stroke, curve, dot, figure, mirror, eyes, brow, markBegin, markEnd } from './chars57.js';

const TAU = Math.PI * 2;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cheek = (g, x, y, rx = 24, ry = 14, col = 'rgba(232,96,92,0.4)') => part(g, pEll(x, y, rx, ry), col, { lw: 0, soft: 0 });
const nose = (g, x, y, w, h, col) => part(g, pBlob([[x - w / 2, y + h * 0.4], [x - w * 0.15, y - h / 2], [x + w * 0.2, y - h / 2], [x + w / 2, y + h * 0.4], [x, y + h / 2]]), col, { lw: 4 });
const sweat = (g, x, y, s = 1) => part(g, pBlob([[x, y - 26 * s, 1], [x + 15 * s, y + 4 * s], [x, y + 14 * s], [x - 15 * s, y + 4 * s]]), '#bfe6f7', { lw: 4 });
const hand = (g, x, y, r, col, shade) => part(g, pEll(x, y, r, r * 0.88), col, { shade, dx: -6, dy: -5 });
// draw() with the head scaled about its neck (px, py): the trial's big heads, about a third of the height
const HEAD = 1.3;
// (markBegin/markEnd: the safe-line checker's record of the head's pixels; nothing outside the checker)
const bigHead = (g, px, py, draw, s = HEAD) => { markBegin(g); g.save(); g.translate(px, py); g.scale(s, s); g.translate(-px, -py); draw(); g.restore(); markEnd(g, 'head'); };

// ================================================================================== THE TAX COLLECTOR
// Tall, thin and stooped: a long pointed nose, small sharp eyes, a thin black moustache, a tall black hat with a silver
// buckle and a grey feather, a charcoal robe with a purple sash (the king's colour), his big ledger and a wooden stamp.
// pose: 'stamp' (the stamp raised in his right hand, the ledger under his left arm) | 'slam' (stamp down, low) |
//       'write' (nose up, writing in the open ledger with a quill) | 'take' (holding up two money bags, pleased)
const T_SKIN = '#f0d2b8', T_SKIN_D = '#d6ae90', T_ROBE = '#3b3a45', T_ROBE_D = '#2a2933';
export function taxman(pose = 'stamp') {
  return figure(640, 1440, (g) => {
    g.translate(0, 100);
    // shoes, the robe to the ankles, the sash
    part(g, pBlob([[200, 1330], [214, 1286], [300, 1282], [310, 1330]]), '#1f1d24', { lw: 4 });
    part(g, pBlob([[330, 1330], [338, 1282], [420, 1286], [438, 1330]]), '#1f1d24', { lw: 4 });
    part(g, pBlob([[180, 1300], [196, 860], [230, 620], [320, 560], [410, 620], [450, 860], [470, 1300], [320, 1312]]), T_ROBE, { shade: T_ROBE_D, dx: -16, dy: -12 });
    part(g, pPoly([[214, 820], [430, 800], [434, 850], [212, 872]]), '#5b3a8c', { shade: '#43296b' });
    stroke(g, [[320, 600], [324, 1300]], 5);
    // the head: long and narrow, the nose a blade
    const hx = 320, hy = 400;
    bigHead(g, 320, 512, () => {
    part(g, pRR(292, 470, 56, 100, 18), T_SKIN_D, { lw: 4 });
    part(g, pBlob([[hx - 96, hy - 40], [hx - 84, hy - 110], [hx, hy - 128], [hx + 84, hy - 110], [hx + 98, hy - 30], [hx + 80, hy + 70], [hx + 30, hy + 112], [hx - 30, hy + 112], [hx - 82, hy + 70]]), T_SKIN, { shade: T_SKIN_D, dx: -16, dy: -12 });
    part(g, pBlob([[hx - 18, hy - 6], [hx + 4, hy - 30], [hx + 30, hy + 30], [hx + 92, hy + 58, 1], [hx + 20, hy + 60]]), T_SKIN, { shade: T_SKIN_D, dx: -6, dy: -4 });   // the long nose
    curve(g, [hx - 50, hy + 74], [hx - 10, hy + 66], [hx + 26, hy + 84], 8);                                             // thin moustache
    // the hat: a tall black crown, a brim, a silver buckle, a grey feather
    part(g, pRR(hx - 110, hy - 150, 220, 34, 14), '#1f1d24', { lw: 5 });
    part(g, pPoly([[hx - 78, hy - 140], [hx - 64, hy - 330], [hx + 66, hy - 340], [hx + 80, hy - 140]]), '#26242c', { shade: '#18171d' });
    part(g, pRR(hx - 74, hy - 196, 152, 30, 6), '#4a4757', { lw: 4 });
    part(g, pRR(hx - 22, hy - 200, 44, 38, 4), '#d9dde2', { lw: 4 }); part(g, pRR(hx - 10, hy - 190, 20, 18, 2), '#4a4757', { lw: 0 });
    part(g, pBlob([[hx + 70, hy - 180], [hx + 150, hy - 330], [hx + 170, hy - 320], [hx + 96, hy - 170]]), '#b9bcc6', { shade: '#9497a3' });
    const E = [[hx - 44, hy - 30], [hx + 34, hy - 30]];
    if (pose === 'write') {   // nose in the air, eyes down his nose at the book: a sniff
      eyes(g, E, 20, [0.1, 0.7], 0.5, 0.62, T_SKIN_D);
      brow(g, [hx - 74, hy - 72], [hx - 22, hy - 62], -4, 10); brow(g, [hx + 10, hy - 62], [hx + 64, hy - 74], -4, 10);
    } else if (pose === 'take') {
      eyes(g, E, 20, [0.2, 0.1], 0.62, 0.6, T_SKIN_D);
      brow(g, [hx - 74, hy - 66], [hx - 22, hy - 70], 6, 10); brow(g, [hx + 10, hy - 70], [hx + 64, hy - 66], 6, 10);
      curve(g, [hx - 30, hy + 94], [hx, hy + 104], [hx + 34, hy + 90], 6);                                              // a thin smile
    } else {
      eyes(g, E, 20, [0.4, 0.3], 0.78, 0.6);
      brow(g, [hx - 74, hy - 58], [hx - 22, hy - 48], -8, 11); brow(g, [hx + 10, hy - 48], [hx + 64, hy - 58], -8, 11);
    }
    });
    // arms and props
    const sleeve = (s, b, e) => part(g, pLimb(s, b, e, 70, 58, 50), T_ROBE, { shade: T_ROBE_D });
    const ledgerClosed = (x, y) => { part(g, pRR(x, y, 150, 200, 10), '#6b3f2a', { shade: '#4f2c1d' }); part(g, pRR(x + 10, y + 12, 130, 176, 6), '#7d4a32', { lw: 3 }); part(g, pEll(x + 75, y + 100, 24, 24), '#f2c230', { lw: 4 }); };
    const stampTool = (x, y, rot) => { g.save(); g.translate(x, y); g.rotate(rot); part(g, pRR(-14, -90, 28, 80, 10), '#8a5a35', { shade: '#6b4428' }); part(g, pEll(0, -96, 24, 18), '#8a5a35', { shade: '#6b4428' }); part(g, pRR(-44, -12, 88, 30, 6), '#5e3a22', { lw: 5 }); part(g, pRR(-40, 14, 80, 12, 3), '#c8202a', { lw: 4 }); g.restore(); };
    if (pose === 'stamp' || pose === 'slam') {
      ledgerClosed(150, 700); sleeve([236, 640], [180, 740], [220, 800]); hand(g, 226, 800, 30, T_SKIN, T_SKIN_D);
      if (pose === 'stamp') { sleeve([404, 640], [520, 620], [500, 470]); hand(g, 500, 466, 32, T_SKIN, T_SKIN_D); stampTool(500, 470, 0.15); }
      else { sleeve([404, 640], [520, 720], [520, 860]); hand(g, 520, 862, 32, T_SKIN, T_SKIN_D); stampTool(520, 900, 0); }
    } else if (pose === 'write') {
      // the ledger open across his forearm, the quill in his right hand
      sleeve([236, 640], [190, 780], [300, 820]); sleeve([404, 640], [470, 760], [400, 790]);
      g.save(); g.translate(330, 800); g.rotate(-0.08);
      part(g, pBlob([[-170, -20], [0, -6], [170, -20], [176, 96], [0, 110], [-176, 96]]), '#f4ead0', { shade: '#ddd0ae' });
      stroke(g, [[0, -6], [0, 110]], 5);
      for (let k = 0; k < 5; k++) { stroke(g, [[-150, 14 + k * 18], [-30, 16 + k * 18]], 3, 'rgba(60,40,30,0.55)'); stroke(g, [[30, 16 + k * 18], [150, 14 + k * 18]], 3, 'rgba(60,40,30,0.55)'); }
      g.restore();
      hand(g, 300, 822, 30, T_SKIN, T_SKIN_D); hand(g, 400, 792, 30, T_SKIN, T_SKIN_D);
      part(g, pBlob([[400, 790], [470, 640], [486, 646], [410, 796]]), '#f6f2e6', { lw: 4 });                          // the quill
    } else {   // 'take': two fat money bags held up, one in each hand
      sleeve([236, 640], [150, 640], [150, 520]); sleeve([404, 640], [490, 640], [490, 520]);
      for (const x of [150, 490]) { part(g, pBlob([[x - 70, 520], [x - 50, 420], [x - 20, 400], [x + 20, 400], [x + 50, 420], [x + 70, 520], [x, 560]]), '#c9a46a', { shade: '#a8834c' }); stroke(g, [[x - 26, 406], [x + 26, 406]], 6, '#6b4428'); hand(g, x, 404, 28, T_SKIN, T_SKIN_D); }
    }
  });
}

// ================================================================================== WREN'S FATHER, WREN'S MOTHER
// Her father: thin, in a brown coat patched with odd squares of cloth, a grey knitted cap, a short black beard; warm
// brown skin like hers. pose: 'pockets' (both pockets turned out, palms up: nothing) | 'blanket' (wrapped up, morning).
// Her mother: a red headscarf over black hair, the same grey blanket; pose 'blanket'.
const F_SKIN = '#a96c46', F_SKIN_D = '#8b5434', F_COAT = '#7a5838', F_COAT_D = '#5e432a';
function grownupHead(g, hx, hy, skin, skinD, face, o = {}) {
  part(g, pBlob([[hx - 104, hy - 30], [hx - 92, hy - 104], [hx, hy - 124], [hx + 92, hy - 104], [hx + 106, hy - 30], [hx + 96, hy + 60], [hx + 50, hy + 112], [hx, hy + 120], [hx - 50, hy + 112], [hx - 96, hy + 60]]), skin, { shade: skinD, dx: -18, dy: -14 });
  nose(g, hx + 4, hy + 20, 40, 44, skinD);
  const E = [[hx - 42, hy - 18], [hx + 42, hy - 18]];
  if (face === 'sorry') { eyes(g, E, 25, [0, 0.2], 0.9, 0.6); brow(g, [hx - 70, hy - 54], [hx - 20, hy - 70], -6, 11); brow(g, [hx + 20, hy - 70], [hx + 70, hy - 54], -6, 11); curve(g, [hx - 24, hy + 78], [hx, hy + 68], [hx + 24, hy + 78], 6); }
  else { eyes(g, E.map(([x, y]) => [x, y + 2]), 24, [0, 0.5], 0.7, 0.6, skinD); brow(g, [hx - 70, hy - 50], [hx - 20, hy - 64], -6, 11); brow(g, [hx + 20, hy - 64], [hx + 70, hy - 50], -6, 11); curve(g, [hx - 22, hy + 80], [hx, hy + 70], [hx + 22, hy + 80], 6); }
  cheek(g, hx - 66, hy + 40); cheek(g, hx + 66, hy + 40);
}
export function father(pose = 'pockets') {
  return figure(620, 1280, (g) => {
    g.translate(0, 40);
    const hx = 310, hy = 300;
    if (pose === 'blanket') {
      // brown wool up to his beard (it started below it: his head floated), cream stripes, wrapped closed in his hands
      part(g, pBlob([[104, 1220], [116, 740], [170, 500], [310, 430], [450, 500], [504, 740], [516, 1220], [310, 1236]]), '#6b5544', { shade: '#54412f' });
      for (const y of [640, 780, 920, 1060]) stroke(g, [[132, y], [492, y + 10]], 10, 'rgba(240,226,190,0.7)');
      stroke(g, [[318, 560], [304, 1228]], 6);
      part(g, pEll(296, 640, 34, 30), F_SKIN, { shade: F_SKIN_D }); part(g, pEll(340, 690, 34, 30), F_SKIN, { shade: F_SKIN_D });
    } else {
      // legs, boots, the patched coat
      part(g, pLimb([250, 900], [244, 1040], [240, 1170], 70, 62, 56), '#4d4038', { shade: '#3a302a' });
      part(g, pLimb([370, 900], [376, 1040], [380, 1170], 70, 62, 56), '#4d4038', { shade: '#3a302a' });
      part(g, pBlob([[196, 1236], [206, 1170], [280, 1166], [290, 1236]]), '#2f2622', { lw: 4 }); part(g, pBlob([[330, 1236], [340, 1166], [414, 1170], [424, 1236]]), '#2f2622', { lw: 4 });
      part(g, pBlob([[170, 960], [180, 640], [230, 520], [390, 520], [440, 640], [450, 960], [310, 980]]), F_COAT, { shade: F_COAT_D });
      for (const [x, y, w, h, col] of [[200, 700, 60, 54, '#4f7a8a'], [366, 820, 56, 50, '#9a6a2a'], [236, 880, 48, 44, '#6a4a7a']]) { part(g, pRR(x, y, w, h, 4), col, { lw: 4 }); for (let k = 0; k < 4; k++) stroke(g, [[x + 6 + k * (w - 12) / 3, y - 4], [x + 6 + k * (w - 12) / 3, y + 4]], 3); }
      // the pockets turned out: white linings hanging; arms out, palms up
      for (const s of [-1, 1]) {
        part(g, pBlob([[310 + s * 70, 880], [310 + s * 120, 880], [310 + s * 112, 930], [310 + s * 80, 932]]), '#f4efe2', { lw: 4 });
        part(g, pLimb([310 + s * 100, 560], [310 + s * 170, 700], [310 + s * 230, 690], 70, 60, 52), F_COAT, { shade: F_COAT_D });
        part(g, pBlob([[310 + s * 200, 670], [310 + s * 262, 664], [310 + s * 270, 700], [310 + s * 206, 712]]), F_SKIN, { shade: F_SKIN_D });   // palm up
      }
    }
    bigHead(g, hx, hy + 120, () => {
    grownupHead(g, hx, hy, F_SKIN, F_SKIN_D, pose === 'blanket' ? 'sad' : 'sorry');
    // a short black beard and the grey knitted cap
    part(g, pBlob([[hx - 92, hy + 40], [hx - 60, hy + 126], [hx, hy + 150], [hx + 60, hy + 126], [hx + 92, hy + 40], [hx + 56, hy + 96], [hx, hy + 104], [hx - 56, hy + 96]]), '#2a1d1a', { lw: 4 });
    part(g, pBlob([[hx - 112, hy - 60], [hx - 96, hy - 150], [hx, hy - 186], [hx + 96, hy - 150], [hx + 112, hy - 60]]), '#7f8590', { shade: '#626873' });
    part(g, pRR(hx - 116, hy - 82, 232, 34, 12), '#6f7580', { lw: 4 });
    if (pose !== 'blanket') curve(g, [hx - 22, hy + 78], [hx, hy + 70], [hx + 22, hy + 78], 6);
    });
  });
}
export function mother() {
  return figure(600, 1220, (g) => {
    g.translate(0, 40);
    const hx = 300, hy = 300;
    part(g, pBlob([[96, 1160], [106, 720], [160, 520], [300, 470], [440, 520], [494, 720], [504, 1160], [300, 1176]]), '#7a4b5a', { shade: '#5e3846' });
    for (const y of [640, 780, 920, 1060]) stroke(g, [[124, y], [480, y + 10]], 10, 'rgba(240,226,190,0.7)');
    stroke(g, [[306, 600], [294, 1168]], 6);
    part(g, pEll(286, 650, 32, 28), '#b37450', { shade: '#935839' }); part(g, pEll(326, 700, 32, 28), '#b37450', { shade: '#935839' });
    bigHead(g, hx, hy + 140, () => {
    part(g, pBlob([[hx - 120, hy - 20], [hx - 110, hy - 130], [hx, hy - 170], [hx + 110, hy - 130], [hx + 120, hy - 20], [hx + 110, hy + 130], [hx - 110, hy + 130]]), '#c23a32', { shade: '#9a2a24' });   // headscarf
    grownupHead(g, hx, hy, '#b37450', '#935839', 'sad');
    part(g, pBlob([[hx - 96, hy - 70], [hx - 60, hy - 120], [hx + 60, hy - 120], [hx + 96, hy - 70], [hx + 40, hy - 92], [hx - 40, hy - 92]]), '#2a1d1a', { lw: 4 });   // black hair under it
    part(g, pBlob([[hx - 110, hy + 100], [hx, hy + 160], [hx + 110, hy + 100], [hx + 60, hy + 190], [hx - 60, hy + 190]]), '#c23a32', { shade: '#9a2a24' });   // the knot under her chin
    });
  });
}

// ================================================================================== THE KING'S KNIGHTS, ON HORSEBACK
// Side view, facing right. The horse: grey-white with a dark mane, under a purple caparison with the king's gold crown;
// the knight: silver armour, a purple tabard with the crown, a visored helmet with the visor up (his face shows), a
// purple plume. legs: 'gallop' (stretched out) | 'walk'. hold: 'torch' | 'horn' (blowing it) | 'rope' (up and back) |
// 'look' (a hand shading his eyes, the dawn ride-in) | 'none'. face: 'stern' | 'puff' (horn) | 'smug'.
const SILVER = '#c9d0db', SILVER_D = '#98a2b3', HORSE = '#e4e1dc', HORSE_D = '#b9b4ad', ROYAL = '#5b3a8c', ROYAL_D = '#43296b', GOLD = '#f2c230';
function crown(g, x, y, s) { part(g, pPoly([[x - 30 * s, y + 14 * s], [x - 34 * s, y - 16 * s], [x - 16 * s, y], [x, y - 24 * s], [x + 16 * s, y], [x + 34 * s, y - 16 * s], [x + 30 * s, y + 14 * s]]), GOLD, { lw: 4 }); }
export function knight(o = {}) {
  const legs = o.legs ?? 'gallop', hold = o.hold ?? 'none', face = o.face ?? 'stern', phase = o.phase ?? 0;
  const c = figure(1200, 1240, (g) => {
    // --- the horse (body centred near x 560, y 820)
    const leg = (hip, knee, hoof, col, colD) => { part(g, pLimb(hip, knee, hoof, 64, 42, 36), col, { shade: colD }); part(g, pRR(hoof[0] - 28, hoof[1] - 6, 56, 32, 8), '#3a302a', { lw: 4 }); };
    const back = [HORSE_D, '#a39d95'];
    if (legs === 'gallop') {
      const a = Math.sin(phase * TAU) * 0.15;
      leg([420, 860], [330 - 40 * a, 940], [240 - 60 * a, 1000], ...back); leg([700, 850], [820 + 30 * a, 920], [920 + 50 * a, 960], ...back);
    } else {
      const w = Math.sin(phase * TAU) * 40;
      leg([430, 870], [420 - w * 0.5, 990], [440 - w, 1110], ...back); leg([700, 860], [690 + w * 0.5, 980], [700 + w, 1110], ...back);
    }
    // the tail
    part(g, pBlob([[330, 760], [250, 820], [200, 940], [230, 960], [290, 880], [350, 800]]), '#4a3a34', { lw: 5 });
    // the body and neck
    part(g, pBlob([[340, 800], [380, 700], [560, 680], [740, 690], [800, 760], [790, 880], [700, 920], [470, 930], [360, 900]]), HORSE, { shade: HORSE_D, dx: -20, dy: -16 });
    part(g, pBlob([[700, 720], [760, 600], [820, 520], [880, 520], [900, 580], [840, 700], [800, 800]]), HORSE, { shade: HORSE_D });
    // the head: long, a blaze down the nose, an eye, an ear, the bridle
    part(g, pBlob([[820, 520], [880, 470], [960, 500], [1040, 600], [1030, 650], [980, 660], [900, 600]]), HORSE, { shade: HORSE_D });
    part(g, pPoly([[850, 480], [866, 420], [890, 478]]), HORSE, { shade: HORSE_D });
    eyes(g, [[920, 540]], 16, [0.6, 0], 0.8, 0.7);
    dot(g, 1018, 618, 7);
    stroke(g, [[900, 520], [1000, 640]], 7, '#5e3a22'); stroke(g, [[1000, 640], [760, 760]], 5, '#5e3a22');
    // the mane
    for (let k = 0; k < 6; k++) part(g, pBlob([[820 - k * 22, 500 + k * 36], [790 - k * 22, 520 + k * 36], [770 - k * 22, 570 + k * 36], [800 - k * 22, 556 + k * 36]]), '#4a3a34', { lw: 4 });
    // the near legs (in front of the body)
    const front = [HORSE, HORSE_D];
    if (legs === 'gallop') {
      const a = Math.sin(phase * TAU) * 0.15;
      leg([450, 880], [360 + 30 * a, 980], [270 + 40 * a, 1050], ...front); leg([730, 870], [850 - 30 * a, 960], [960 - 40 * a, 990], ...front);
    } else {
      const w = Math.sin(phase * TAU) * 40;
      leg([460, 890], [470 + w * 0.5, 1000], [470 + w, 1130], ...front); leg([740, 880], [760 - w * 0.5, 1000], [760 - w, 1130], ...front);
    }
    // the caparison: purple cloth over the body, gold hem, the crown on the flank
    part(g, pBlob([[360, 720], [560, 690], [760, 700], [780, 860], [740, 960], [560, 980], [380, 960], [350, 860]]), ROYAL, { shade: ROYAL_D, dx: -18, dy: -14 });
    for (let k = 0; k < 9; k++) part(g, pPoly([[380 + k * 44, 950 + (k % 2) * 6], [402 + k * 44, 990], [424 + k * 44, 950 + (k % 2) * 6]]), GOLD, { lw: 3.5 });
    part(g, pEll(560, 830, 64, 64), '#fff4d6', { lw: 5 }); crown(g, 560, 834, 1.3);
    // the saddle and the knight's leg
    part(g, pBlob([[470, 700], [520, 660], [640, 660], [690, 700]]), '#6b4428', { lw: 5 });
    part(g, pLimb([560, 680], [610, 800], [590, 900], 96, 80, 70), SILVER, { shade: SILVER_D });
    part(g, pRR(552, 880, 90, 40, 12), '#7a828f', { lw: 5 });
    // --- the knight: body, tabard, arms, head
    const kx = 570, ky = 420;
    part(g, pBlob([[480, 700], [470, 560], [500, 470], [640, 470], [670, 560], [660, 700]]), SILVER, { shade: SILVER_D });
    part(g, pBlob([[500, 700], [496, 540], [570, 500], [644, 540], [640, 700]]), ROYAL, { shade: ROYAL_D });
    crown(g, 570, 600, 0.9);
    // the head: a round helmet, visor raised, the face showing, a plume
    markBegin(g);
    part(g, pBlob([[kx - 120, ky + 40], [kx - 120, ky - 70], [kx - 70, ky - 140], [kx + 40, ky - 150], [kx + 120, ky - 90], [kx + 130, ky + 40], [kx + 80, ky + 110], [kx - 80, ky + 110]]), SILVER, { shade: SILVER_D, dx: -18, dy: -14 });
    part(g, pBlob([[kx - 40, ky - 150], [kx - 20, ky - 250], [kx + 60, ky - 280], [kx + 20, ky - 200], [kx + 30, ky - 150]]), ROYAL, { shade: ROYAL_D });   // plume
    // the face in the helmet's opening
    const skin = o.skin ?? '#efc7a3', skinD = o.skinD ?? '#d4a580';
    part(g, pBlob([[kx - 70, ky - 40], [kx + 90, ky - 40], [kx + 96, ky + 40], [kx + 60, ky + 84], [kx - 50, ky + 84], [kx - 76, ky + 40]]), skin, { shade: skinD, dx: -12, dy: -10 });
    part(g, pBlob([[kx - 110, ky - 70], [kx - 60, ky - 120], [kx + 80, ky - 124], [kx + 128, ky - 70], [kx + 90, ky - 40], [kx - 80, ky - 40]]), SILVER, { shade: SILVER_D });   // the visor, raised
    for (let k = 0; k < 5; k++) stroke(g, [[kx - 50 + k * 34, ky - 96], [kx - 46 + k * 34, ky - 62]], 5);
    nose(g, kx + 70, ky + 14, 36, 40, skinD);
    if (face === 'puff') {
      eyes(g, [[kx - 10, ky - 6], [kx + 50, ky - 6]], 18, [0.6, -0.1], 0.6, 0.6, skinD);
      brow(g, [kx - 34, ky - 34], [kx + 8, ky - 28], 4, 9); brow(g, [kx + 32, ky - 28], [kx + 74, ky - 34], 4, 9);
      part(g, pEll(kx + 20, ky + 50, 30, 24), skin, { shade: skinD }); part(g, pEll(kx + 80, ky + 50, 28, 22), skin, { shade: skinD });   // puffed cheeks
    } else if (face === 'smug') {
      eyes(g, [[kx - 10, ky - 6], [kx + 50, ky - 6]], 18, [0.4, -0.6], 0.55, 0.6, skinD);
      brow(g, [kx - 34, ky - 40], [kx + 8, ky - 34], 8, 9); brow(g, [kx + 32, ky - 34], [kx + 74, ky - 40], 8, 9);
      curve(g, [kx + 10, ky + 62], [kx + 40, ky + 72], [kx + 76, ky + 54], 6);
    } else {
      eyes(g, [[kx - 10, ky - 6], [kx + 50, ky - 6]], 18, [0.8, 0], 0.8, 0.6);
      brow(g, [kx - 34, ky - 26], [kx + 8, ky - 20], -6, 10); brow(g, [kx + 32, ky - 20], [kx + 74, ky - 26], -6, 10);
      stroke(g, [[kx + 16, ky + 62], [kx + 70, ky + 60]], 6);
    }
    part(g, pBlob([[kx - 6, ky + 34], [kx + 40, ky + 24], [kx + 96, ky + 36], [kx + 60, ky + 48], [kx + 40, ky + 42], [kx + 14, ky + 48]]), o.tache ?? '#6b4a3a', { lw: 4 });   // moustache
    markEnd(g, 'head');
    // arms and what he holds
    const arm = (s, b, e) => part(g, pLimb(s, b, e, 64, 54, 46), SILVER, { shade: SILVER_D });
    const glove = (x, y) => part(g, pEll(x, y, 28, 25), '#7a828f', { lw: 5 });
    if (hold === 'torch') {
      arm([620, 500], [700, 470], [720, 360]); glove(720, 360);
      markBegin(g); part(g, pRR(710, 200, 24, 200, 8), '#6b4428', { shade: '#4f2c1d' }); part(g, pRR(700, 220, 44, 30, 6), '#3a302a', { lw: 4 }); markEnd(g, 'torch');
    } else if (hold === 'horn') {
      arm([620, 500], [700, 520], [690, 440]); glove(690, 440);
      // a long curled horn from his lips, sweeping up and back
      markBegin(g);
      g.save(); g.lineCap = 'round';
      for (const [w, col] of [[44, INK], [34, '#e8d3a0']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(kx + 100, ky + 48); g.bezierCurveTo(kx + 240, ky + 40, kx + 280, ky - 120, kx + 200, ky - 210); g.stroke(); }
      g.restore();
      part(g, pEll(kx + 196, ky - 228, 62, 40, -0.6), '#e8d3a0', { shade: '#c9ae74' }); part(g, pEll(kx + 196, ky - 228, 40, 22, -0.6), '#3a2a20', { lw: 4 });
      for (const k of [0.3, 0.55, 0.8]) { const x = kx + 100 + (100 * k), y = ky + 48 - 250 * k * k; stroke(g, [[x - 18, y - 6], [x + 18, y + 6]], 5, '#a3824a'); }
      markEnd(g, 'horn');
    } else if (hold === 'rope') {
      arm([620, 500], [720, 440], [760, 320]); markBegin(g); glove(760, 320); markEnd(g, 'hands');
      arm([520, 520], [640, 480], [700, 380]); markBegin(g); glove(700, 380); markEnd(g, 'hands');
    } else if (hold === 'look') {
      // shading his eyes at the sky: the elbow out in front, the forearm up past his nose, the gauntlet held flat over his
      // brow like a visor, darker than the helmet so it reads as a hand (HQ, 29 Nov: the beat on "to hunt the dragon")
      arm([620, 500], [770, 480], [748, 392]);
      markBegin(g);
      part(g, pBlob([[756, 352], [770, 380], [748, 408], [700, 404], [610, 392], [578, 372], [596, 350], [690, 340]]), '#5c6470', { shade: '#434a55', dx: -6, dy: -5, lw: 6 });
      for (const x of [600, 628, 656]) stroke(g, [[x, 352], [x + 4, 394]], 4);                       // the finger plates, at his forehead
      part(g, pEll(742, 410, 26, 18, 0.4), '#5c6470', { shade: '#434a55', lw: 5 });                   // the thumb, under the wrist
      markEnd(g, 'gauntlet');
    } else {
      arm([620, 500], [690, 600], [660, 690]); glove(660, 690);
    }
  });
  return o.left ? mirror(c) : c;
}

// ================================================================================== THE GOLDMERE MAYOR
// Very round and very rich: a red velvet robe with a white fur collar and gold trim, a heavy gold chain with a medallion,
// a red velvet hat with a white feather, a curly brown moustache; pink skin. pose: 'hug' (hugging an open chest of gold,
// sweating, eyes on the sky) | 'pay' (holding out two money bags, a nervous smile)
export function mayor(pose = 'hug') {
  return figure(760, 1230, (g) => {
    g.translate(0, 110);
    const skin = '#93603f', skinD = '#77492c', red = '#c0392b', redD = '#962b20', hx = 380, hy = 330;
    part(g, pBlob([[250, 1110], [262, 1050], [340, 1046], [350, 1110]]), '#3a2a20', { lw: 4 }); part(g, pBlob([[410, 1110], [420, 1046], [498, 1050], [510, 1110]]), '#3a2a20', { lw: 4 });
    part(g, pBlob([[120, 960], [130, 700], [220, 520], [380, 480], [540, 520], [630, 700], [640, 960], [560, 1070], [380, 1090], [200, 1070]]), red, { shade: redD, dx: -22, dy: -16 });
    for (let k = 0; k < 10; k++) part(g, pPoly([[170 + k * 46, 1052 + (k % 2) * 4], [192 + k * 46, 1084], [214 + k * 46, 1052 + (k % 2) * 4]]), GOLD, { lw: 3.5 });
    part(g, pBlob([[200, 560], [290, 500], [380, 520], [470, 500], [560, 560], [520, 620], [380, 600], [240, 620]]), '#fbf7ef', { shade: '#e2dccf' });   // fur collar
    for (const [x, y] of [[250, 570], [320, 560], [440, 560], [510, 570]]) dot(g, x, y, 6);
    // the chain and medallion
    g.save(); g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(250, 590); g.quadraticCurveTo(380, 760, 510, 590); g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 9; g.stroke(); g.restore();
    part(g, pEll(380, 700, 40, 40), GOLD, { shade: '#c9951c' }); crown(g, 380, 704, 0.6);
    // the head: round, rosy, a velvet hat with a feather
    bigHead(g, 380, 470, () => {
    part(g, pBlob([[hx - 130, hy - 20], [hx - 116, hy - 106], [hx, hy - 128], [hx + 116, hy - 106], [hx + 132, hy - 20], [hx + 118, hy + 80], [hx + 60, hy + 140], [hx, hy + 150], [hx - 60, hy + 140], [hx - 118, hy + 80]]), skin, { shade: skinD, dx: -20, dy: -16 });
    nose(g, hx + 2, hy + 22, 56, 56, '#7a4a30');
    cheek(g, hx - 84, hy + 52, 30, 18); cheek(g, hx + 84, hy + 52, 30, 18);
    part(g, pBlob([[hx - 150, hy - 70], [hx - 120, hy - 190], [hx + 20, hy - 230], [hx + 150, hy - 170], [hx + 160, hy - 70], [hx, hy - 96]]), red, { shade: redD });
    part(g, pRR(hx - 160, hy - 96, 320, 40, 16), '#9a2a20', { lw: 5 });
    part(g, pBlob([[hx + 80, hy - 140], [hx + 210, hy - 290], [hx + 236, hy - 276], [hx + 110, hy - 120]]), '#fbf7ef', { shade: '#e2dccf' });
    // the moustache, curled
    part(g, pBlob([[hx - 6, hy + 64], [hx - 60, hy + 50], [hx - 104, hy + 70], [hx - 96, hy + 40], [hx - 50, hy + 34], [hx, hy + 46], [hx + 50, hy + 34], [hx + 96, hy + 40], [hx + 104, hy + 70], [hx + 60, hy + 50]]), '#7a4a2a', { lw: 4 });
    const E = [[hx - 46, hy - 24], [hx + 46, hy - 24]];
    if (pose === 'hug') {
      eyes(g, E, 26, [0.15, -0.85], 1.1, 0.52);
      brow(g, [hx - 80, hy - 72], [hx - 22, hy - 86], -8, 12); brow(g, [hx + 22, hy - 86], [hx + 80, hy - 72], -8, 12);
      part(g, pEll(hx, hy + 104, 22, 14), '#7a2a2a', { lw: 4 });
      sweat(g, hx - 120, hy - 60, 1.1); sweat(g, hx + 130, hy - 20, 0.9);
    } else {
      eyes(g, E, 25, [0.5, 0], 0.9, 0.6);
      brow(g, [hx - 80, hy - 66], [hx - 22, hy - 78], -4, 12); brow(g, [hx + 22, hy - 78], [hx + 80, hy - 66], -4, 12);
      curve(g, [hx - 30, hy + 104], [hx, hy + 118], [hx + 30, hy + 104], 6);
      sweat(g, hx + 130, hy - 20, 0.9);
    }
    });
    if (pose === 'hug') {
      // the open chest hugged to his belly, gold heaped in it
      markBegin(g);
      part(g, pRR(200, 760, 360, 230, 14), '#8a5a35', { shade: '#6b4428' });
      for (const y of [800, 870, 940]) stroke(g, [[200, y], [560, y]], 6, '#5e3a22');
      part(g, pRR(370, 840, 22, 40, 4), '#c9cdd4', { lw: 4 });
      for (let k = 0; k < 16; k++) part(g, pEll(220 + (k % 8) * 46 + (k > 7 ? 20 : 0), 760 - (k > 7 ? 30 : 0) - (k % 3) * 8, 26, 14), GOLD, { shade: '#c9951c', dx: -5, dy: -4 });
      markEnd(g, 'gold');
      for (const s of [-1, 1]) { part(g, pLimb([380 + s * 200, 620], [380 + s * 250, 820], [380 + s * 170, 900], 84, 74, 64), red, { shade: redD }); hand(g, 380 + s * 160, 900, 34, skin, skinD); }
    } else {
      for (const s of [-1, 1]) {
        part(g, pLimb([380 + s * 200, 620], [380 + s * 260, 720], [380 + s * 290, 640], 84, 74, 64), red, { shade: redD });
        const x = 380 + s * 290;
        markBegin(g);
        part(g, pBlob([[x - 70, 640], [x - 50, 540], [x - 20, 520], [x + 20, 520], [x + 50, 540], [x + 70, 640], [x, 680]]), '#c9a46a', { shade: '#a8834c' });
        stroke(g, [[x - 26, 526], [x + 26, 526]], 6, '#6b4428'); markEnd(g, 'bags'); hand(g, x, 640, 32, skin, skinD);
      }
    }
  });
}

// ================================================================================== THE CRAGFOOT SHEPHERD AND HIS GOAT
export function shepherd() {
  return figure(640, 1200, (g) => {
    const skin = '#d9a37e', skinD = '#bb8460', hx = 300, hy = 330;
    // the crook
    g.save(); g.lineCap = 'round'; for (const [w, col] of [[26, INK], [16, '#8a5a35']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(520, 1180); g.lineTo(540, 240); g.arc(500, 240, 40, 0, Math.PI, true); g.stroke(); } g.restore();
    part(g, pBlob([[220, 1190], [228, 1130], [300, 1126], [306, 1190]]), '#3a2a20', { lw: 4 }); part(g, pBlob([[330, 1190], [336, 1126], [406, 1130], [414, 1190]]), '#3a2a20', { lw: 4 });
    part(g, pBlob([[160, 1140], [170, 700], [220, 540], [400, 540], [450, 700], [460, 1140], [310, 1160]]), '#6f8a4a', { shade: '#56703a' });   // tunic
    part(g, pBlob([[170, 600], [230, 520], [390, 520], [450, 600], [440, 880], [180, 880]]), '#efe6d2', { shade: '#d4c8ae' });                  // sheepskin vest
    for (let k = 0; k < 14; k++) part(g, pEll(190 + (k % 7) * 40, 620 + Math.floor(k / 7) * 160, 18, 14), '#e2d8c0', { lw: 3 });
    part(g, pLimb([420, 580], [500, 640], [530, 560], 66, 56, 48), '#6f8a4a', { shade: '#56703a' }); hand(g, 534, 560, 30, skin, skinD);
    part(g, pLimb([200, 580], [160, 720], [200, 800], 66, 56, 48), '#6f8a4a', { shade: '#56703a' }); hand(g, 204, 804, 30, skin, skinD);
    bigHead(g, hx, hy + 120, () => {
    grownupHead(g, hx, hy, skin, skinD, 'sorry');
    // a big white beard, eyes on the cave above
    part(g, pBlob([[hx - 100, hy + 30], [hx - 90, hy + 170], [hx - 30, hy + 260], [hx + 40, hy + 270], [hx + 96, hy + 170], [hx + 104, hy + 30], [hx + 40, hy + 80], [hx - 40, hy + 80]]), '#f4f1ea', { shade: '#d8d2c6' });
    part(g, pBlob([[hx - 150, hy - 50], [hx - 100, hy - 160], [hx + 100, hy - 160], [hx + 150, hy - 50], [hx + 110, hy - 70], [hx - 110, hy - 70]]), '#7a5a3a', { shade: '#5e432a' });   // floppy hat
    part(g, pEll(hx, hy - 120, 104, 60), '#7a5a3a', { shade: '#5e432a' });
    // re-draw the eyes looking up (over grownupHead's)
    eyes(g, [[hx - 42, hy - 18], [hx + 42, hy - 18]], 25, [0.1, -0.9], 1.05, 0.55);
    brow(g, [hx - 74, hy - 58], [hx - 20, hy - 74], -8, 12); brow(g, [hx + 20, hy - 74], [hx + 74, hy - 58], -8, 12);
    });
  });
}
export function goat() {
  return figure(560, 520, (g) => {
    for (const x of [170, 220, 340, 390]) part(g, pRR(x, 330, 30, 150, 12), '#efebe4', { shade: '#d0cabf' });
    part(g, pEll(280, 300, 170, 100), '#f4f1ea', { shade: '#d8d2c6', dx: -16, dy: -12 });
    part(g, pBlob([[400, 270], [450, 150], [500, 110], [540, 140], [530, 220], [470, 280]]), '#f4f1ea', { shade: '#d8d2c6' });
    for (const s of [0, 1]) curve(g, [480 + s * 20, 120], [470 + s * 30, 50], [420 + s * 30, 60], 12, '#8a7a66');
    eyes(g, [[500, 150]], 18, [0.2, -0.9], 1, 0.5);
    part(g, pBlob([[520, 210], [530, 270], [512, 270]]), '#d8d2c6', { lw: 4 });   // beard
    part(g, pEll(130, 260, 30, 20, -0.5), '#f4f1ea', { lw: 4 });               // tail
  });
}

// ================================================================================== THISTLE'S TURNIP THROWERS, AND THEIR STRAW DRAGON
// pose: 'throw' (arm back, a turnip in hand) | 'cheer' (both arms up). kind: 'woman' (big, apron, headscarf) | 'boy'
export function thrower(kind = 'woman', pose = 'throw') {
  const big = kind === 'woman';
  return figure(big ? 700 : 560, big ? 1160 : 920, (g, W, H) => {
    const skin = big ? '#e8b48e' : '#c68a62', skinD = big ? '#cc946e' : '#a86e48', cx = W / 2, hy = big ? 320 : 280;
    const body = big ? '#3f7fb0' : '#b5532e', bodyD = big ? '#2f6590' : '#8f3c1f';
    part(g, pBlob([[cx - 80, H - 10], [cx - 72, H - 64], [cx - 10, H - 66], [cx - 6, H - 10]]), '#3a2a20', { lw: 4 }); part(g, pBlob([[cx + 6, H - 10], [cx + 10, H - 66], [cx + 72, H - 64], [cx + 80, H - 10]]), '#3a2a20', { lw: 4 });
    part(g, pBlob([[cx - (big ? 210 : 140), H - 50], [cx - (big ? 190 : 120), hy + 260], [cx - 100, hy + 170], [cx + 100, hy + 170], [cx + (big ? 190 : 120), hy + 260], [cx + (big ? 210 : 140), H - 50]]), body, { shade: bodyD });
    if (big) part(g, pBlob([[cx - 120, hy + 300], [cx + 120, hy + 300], [cx + 140, H - 90], [cx - 140, H - 90]]), '#f4efe2', { shade: '#ddd5c4' });   // apron
    bigHead(g, cx, hy + 120, () => {
    grownupHead(g, cx, hy, skin, skinD, 'sorry');
    // a gleeful face over the default one
    part(g, pBlob([[cx - 104, hy - 60], [cx + 104, hy - 60], [cx + 104, hy + 10], [cx - 104, hy + 10]]), skin, { lw: 0, soft: 0 });
    eyes(g, [[cx - 42, hy - 22], [cx + 42, hy - 22]], 24, [0.5, -0.3], 0.85, 0.6);
    brow(g, [cx - 74, hy - 54], [cx - 20, hy - 44], 6, 11); brow(g, [cx + 20, hy - 44], [cx + 74, hy - 54], 6, 11);
    part(g, pBlob([[cx - 40, hy + 64], [cx + 40, hy + 64], [cx + 22, hy + 96], [cx - 22, hy + 96]]), '#7a2a2a', { lw: 4.5 });
    if (big) { part(g, pBlob([[cx - 120, hy - 20], [cx - 110, hy - 130], [cx, hy - 160], [cx + 110, hy - 130], [cx + 120, hy - 20], [cx + 70, hy - 90], [cx - 70, hy - 90]]), '#e0b43c', { shade: '#c4962a' }); }
    else { for (const [dx, dy] of [[-70, -100], [-20, -116], [30, -116], [76, -100]]) part(g, pEll(cx + dx, hy + dy, 34, 26), '#3a2a20', { lw: 4 }); }
    });
    const turnip = (x, y, s) => { part(g, pBlob([[x, y - 40 * s], [x + 38 * s, y], [x + 20 * s, y + 34 * s], [x, y + 44 * s], [x - 20 * s, y + 34 * s], [x - 38 * s, y]]), '#f1e6f0', { shade: '#b066a8', dx: 8, dy: 10 }); for (const d of [-14, 0, 14]) stroke(g, [[x, y - 36 * s], [x + d * s, y - 74 * s]], 7 * s, '#4f9a4a'); };
    const sl = (s, b, e) => part(g, pLimb(s, b, e, big ? 74 : 56, big ? 64 : 48, big ? 56 : 42), body, { shade: bodyD });
    if (pose === 'throw') {
      sl([cx + 90, hy + 200], [cx + 200, hy + 160], [cx + 220, hy + 40]); hand(g, cx + 222, hy + 36, big ? 34 : 28, skin, skinD); turnip(cx + 226, hy - 10, big ? 1.1 : 0.9);
      sl([cx - 90, hy + 200], [cx - 190, hy + 210], [cx - 240, hy + 150]); hand(g, cx - 244, hy + 146, big ? 34 : 28, skin, skinD);
    } else {
      for (const s of [-1, 1]) { sl([cx + s * 90, hy + 200], [cx + s * 180, hy + 120], [cx + s * 200, hy]); hand(g, cx + s * 202, hy - 4, big ? 34 : 28, skin, skinD); }
    }
  });
}
// the straw dragon over Thistle's gate: a lumpy straw body tied with rope, felt wings, button eyes; head on or off
export function strawDragon(head = true) {
  return figure(1100, 520, (g) => {
    const straw = '#e3c26a', strawD = '#c29c44';
    // felt wings
    for (const s of [-1, 1]) part(g, pBlob([[520, 250], [470 + s * 10, 70 + (s > 0 ? 0 : 20)], [600, 120], [640, 230]]), '#8a3a8a', { shade: '#6a2a6a' });
    // the body: bundles tied with rope
    part(g, pBlob([[160, 300], [260, 230], [520, 220], [760, 240], [820, 300], [760, 360], [520, 380], [260, 370]]), straw, { shade: strawD });
    for (const x of [300, 460, 640]) { stroke(g, [[x, 228], [x - 6, 374]], 12, INK); stroke(g, [[x, 230], [x - 6, 372]], 6, '#8a5a35'); }
    for (let k = 0; k < 40; k++) stroke(g, [[180 + k * 15, 250 + (k % 3) * 30], [196 + k * 15, 262 + (k % 3) * 30]], 3, 'rgba(120,80,20,0.5)');
    // the tail: a straw plait
    part(g, pBlob([[170, 300], [60, 330], [20, 400], [50, 410], [100, 350], [180, 330]]), straw, { shade: strawD });
    if (head) {
      part(g, pBlob([[780, 250], [900, 200], [1010, 230], [1060, 300], [1000, 350], [880, 350], [790, 330]]), straw, { shade: strawD });
      eyes(g, [[920, 260]], 24, [0.3, 0], 1, 0.75);
      stroke(g, [[960, 320], [1040, 312]], 7);
      for (const x of [880, 940]) stroke(g, [[x, 206], [x - 30, 150]], 9, strawD);
    } else {
      // the neck's frayed stump
      for (let k = 0; k < 8; k++) stroke(g, [[800, 260 + k * 12], [830 + (k % 3) * 8, 254 + k * 13]], 5, strawD);
    }
  });
}
export function strawHead() {
  return figure(320, 220, (g) => {
    const straw = '#e3c26a', strawD = '#c29c44';
    part(g, pBlob([[20, 90], [140, 40], [250, 70], [300, 140], [240, 190], [120, 190], [30, 170]]), straw, { shade: strawD });
    eyes(g, [[160, 100]], 24, [0.3, 0.3], 1, 0.75); stroke(g, [[200, 160], [280, 152]], 7);
  });
}
export function turnip() {
  return figure(160, 220, (g) => {
    part(g, pBlob([[80, 80], [130, 130], [110, 180], [80, 200], [50, 180], [30, 130]]), '#f1e6f0', { shade: '#b066a8', dx: 8, dy: 10 });
    for (const d of [-20, 0, 20]) stroke(g, [[80, 86], [80 + d, 20]], 9, '#4f9a4a');
  }, 6);
}

// ================================================================================== THE KING
// Short and round in a purple robe trimmed with white ermine, a small gold crown, a pointed grey beard, rings on his
// fingers; smug, eyes half shut. pose: 'tip' (tipping a bag of coins into a chest)
export function king() {
  return figure(760, 1060, (g) => {
    g.translate(0, 60);
    const skin = '#b57a52', skinD = '#94603c', hx = 360, hy = 300;
    part(g, pBlob([[140, 980], [150, 680], [230, 520], [380, 480], [530, 520], [610, 680], [620, 980]]), ROYAL, { shade: ROYAL_D, dx: -20, dy: -16 });
    part(g, pBlob([[300, 520], [380, 500], [460, 520], [440, 980], [320, 980]]), '#fbf7ef', { shade: '#e2dccf' });             // ermine front
    for (let k = 0; k < 8; k++) dot(g, 360 + (k % 2) * 40, 560 + k * 52, 7);
    part(g, pBlob([[200, 560], [300, 500], [380, 520], [460, 500], [560, 560], [520, 620], [380, 600], [240, 620]]), '#fbf7ef', { shade: '#e2dccf' });
    for (const [x, y] of [[250, 570], [320, 560], [440, 560], [510, 570]]) dot(g, x, y, 6);
    // the head
    bigHead(g, 360, 430, () => {
    part(g, pBlob([[hx - 120, hy - 20], [hx - 106, hy - 100], [hx, hy - 122], [hx + 106, hy - 100], [hx + 122, hy - 20], [hx + 110, hy + 70], [hx + 56, hy + 124], [hx, hy + 132], [hx - 56, hy + 124], [hx - 110, hy + 70]]), skin, { shade: skinD, dx: -18, dy: -14 });
    part(g, pBlob([[hx - 70, hy + 70], [hx, hy + 260, 1], [hx + 70, hy + 70], [hx, hy + 110]]), '#b9b6b0', { shade: '#9a968e' });   // pointed beard
    nose(g, hx + 4, hy + 18, 50, 50, skinD);
    eyes(g, [[hx - 44, hy - 20], [hx + 44, hy - 20]], 24, [0.4, 0.5], 0.5, 0.6, skinD);
    brow(g, [hx - 78, hy - 56], [hx - 22, hy - 62], 8, 12); brow(g, [hx + 22, hy - 62], [hx + 78, hy - 56], 8, 12);
    curve(g, [hx - 34, hy + 74], [hx + 4, hy + 92], [hx + 44, hy + 66], 7);                                               // the smug smile
    part(g, pBlob([[hx - 70, hy + 60], [hx - 20, hy + 50], [hx + 30, hy + 54], [hx + 76, hy + 64], [hx + 30, hy + 72], [hx - 20, hy + 70]]), '#b9b6b0', { lw: 4 });
    // the crown, small, on top
    part(g, pPoly([[hx - 70, hy - 100], [hx - 80, hy - 190], [hx - 40, hy - 140], [hx, hy - 210], [hx + 40, hy - 140], [hx + 80, hy - 190], [hx + 70, hy - 100]]), GOLD, { shade: '#c9951c' });
    for (const x of [hx - 80, hx, hx + 80]) part(g, pEll(x, x === hx ? hy - 214 : hy - 194, 12, 12), '#c8202a', { lw: 4 });
    });
    // arms: tipping a bag of coins down to his right
    part(g, pLimb([540, 580], [640, 620], [660, 720], 80, 70, 60), ROYAL, { shade: ROYAL_D }); hand(g, 662, 724, 32, skin, skinD);
    part(g, pLimb([220, 580], [180, 700], [300, 760], 80, 70, 60), ROYAL, { shade: ROYAL_D }); hand(g, 304, 762, 32, skin, skinD);
    part(g, pBlob([[600, 700], [700, 680], [740, 760], [700, 840], [640, 820]]), '#c9a46a', { shade: '#a8834c' });               // the bag, upside down
    for (const [x, y] of [[700, 870], [690, 910], [714, 950]]) part(g, pEll(x, y, 18, 10), GOLD, { lw: 4 });
    for (const [x, y] of [[300, 770], [324, 758]]) part(g, pEll(x, y, 8, 8), GOLD, { lw: 3 });                                   // rings
  });
}

// ================================================================================== SEASON 1'S THIEF, IN MEDIEVAL DRESS
// The man with the mole: a maroon felt cap with a stiff brim (the brim is how he's known), bald under it with dark hair
// at the sides, stubble, the mole on his left cheek (the viewer's right), a brown tunic. Small in the background,
// lifting a coin from the tax collector's bowl, with a sly look.
export function moleGuy() {
  return figure(540, 1010, (g) => {
    g.translate(0, 30);
    const skin = '#d9a07a', skinD = '#bb8058', hx = 260, hy = 280;
    part(g, pLimb([200, 700], [196, 830], [190, 940], 60, 54, 48), '#4d4038', { lw: 5 }); part(g, pLimb([320, 700], [324, 830], [330, 940], 60, 54, 48), '#4d4038', { lw: 5 });
    part(g, pBlob([[140, 980], [150, 950], [230, 946], [236, 980]]), '#2f2622', { lw: 4 }); part(g, pBlob([[284, 980], [290, 946], [370, 950], [380, 980]]), '#2f2622', { lw: 4 });
    part(g, pBlob([[140, 760], [150, 520], [200, 430], [320, 430], [370, 520], [380, 760], [260, 780]]), '#7a5a3a', { shade: '#5e432a' });
    part(g, pRR(150, 640, 230, 30, 8), '#3a2a20', { lw: 4 });
    bigHead(g, hx, hy + 120, () => {
    grownupHead(g, hx, hy, skin, skinD, 'sorry');
    // stubble, the mole (his left cheek: the viewer's right), a sly look sideways
    for (let k = 0; k < 26; k++) dot(g, hx - 70 + (k % 9) * 18, hy + 70 + Math.floor(k / 9) * 16, 2.5, 'rgba(40,30,30,0.6)');
    part(g, pBlob([[hx - 104, hy - 60], [hx + 104, hy - 60], [hx + 104, hy + 6], [hx - 104, hy + 6]]), skin, { lw: 0, soft: 0 });
    eyes(g, [[hx - 42, hy - 22], [hx + 42, hy - 22]], 22, [1, 0.4], 0.55, 0.6, skinD);
    brow(g, [hx - 74, hy - 56], [hx - 20, hy - 50], 4, 11); brow(g, [hx + 20, hy - 50], [hx + 74, hy - 62], 10, 11);
    dot(g, hx + 62, hy + 42, 9, '#2a1a14');
    curve(g, [hx - 24, hy + 80], [hx + 10, hy + 88], [hx + 36, hy + 74], 6);
    // dark hair at the sides, then the maroon cap with its brim
    for (const s of [-1, 1]) part(g, pBlob([[hx + s * 100, hy - 40], [hx + s * 116, hy + 10], [hx + s * 96, hy + 30]]), '#2a1d1a', { lw: 4 });
    part(g, pBlob([[hx - 108, hy - 52], [hx - 96, hy - 140], [hx, hy - 168], [hx + 96, hy - 140], [hx + 108, hy - 52]]), '#7a1f2b', { shade: '#5c1520' });
    part(g, pBlob([[hx - 30, hy - 60], [hx + 180, hy - 74], [hx + 196, hy - 50], [hx - 20, hy - 36]]), '#6a1824', { lw: 5 });   // the brim, out to the side
    });
    // his hand reaching low to the right, a coin pinched in it
    part(g, pLimb([340, 480], [430, 560], [480, 520], 56, 48, 42), '#7a5a3a', { shade: '#5e432a' }); hand(g, 482, 518, 24, skin, skinD);
    markBegin(g); part(g, pEll(498, 500, 14, 14), GOLD, { lw: 4 }); markEnd(g, 'coin');
  });
}

// ================================================================================== PROPS
// a money bag; a chest of gold; the king's gold coin (fills the frame); the long horn and the folded kite on the castle
// wall; a torch head (the flame comes from chars57's flames()); the wooden stamp seen close
export function chestOfGold() {
  return figure(760, 600, (g) => {
    part(g, pRR(80, 240, 600, 330, 18), '#8a5a35', { shade: '#6b4428' });
    for (const y of [300, 380, 460]) stroke(g, [[80, y], [680, y]], 7, '#5e3a22');
    for (const x of [80, 640]) part(g, pRR(x, 240, 40, 330, 6), '#c9cdd4', { lw: 4 });
    part(g, pRR(360, 330, 40, 60, 6), '#c9cdd4', { lw: 4 });
    for (let k = 0; k < 30; k++) part(g, pEll(120 + (k % 10) * 54 + (k > 19 ? 26 : 0), 250 - Math.floor(k / 10) * 40 - (k % 3) * 8, 34, 16), GOLD, { shade: '#c9951c', dx: -5, dy: -4 });
  });
}
export function coin() {
  const c = cv(900, 900), g = c.getContext('2d');
  part(g, pEll(450, 450, 420, 420), '#e8b425', { shade: '#b8861a', dx: -30, dy: -26, lw: 12 });
  part(g, pEll(450, 450, 350, 350), '#f2c230', { shade: '#d9a321', dx: 22, dy: 20, lw: 8 });
  g.save(); g.translate(450, 470); g.scale(5.2, 5.2);
  part(g, pPoly([[-30, 14], [-34, -16], [-16, 0], [0, -24], [16, 0], [34, -16], [30, 14]]), '#d9a321', { lw: 2.2 });
  g.restore();
  g.fillStyle = 'rgba(255,250,220,0.75)'; g.beginPath(); g.ellipse(300, 260, 70, 26, -0.7, 0, TAU); g.fill();
  return c;
}
export function horn() {
  return figure(700, 400, (g) => {
    g.save(); g.lineCap = 'round';
    for (const [w, col] of [[54, INK], [42, '#e8d3a0']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(80, 300); g.bezierCurveTo(260, 330, 480, 300, 560, 160); g.stroke(); }
    g.restore();
    part(g, pEll(580, 130, 90, 60, -1.0), '#e8d3a0', { shade: '#c9ae74' }); part(g, pEll(586, 124, 56, 34, -1.0), '#3a2a20', { lw: 4 });
    for (const x of [200, 330, 450]) stroke(g, [[x, 290], [x + 14, 330]], 6, '#a3824a');
  });
}
// the tax collector's hand and stamp, seen close: his charcoal sleeve coming down from the top of the canvas, the hand
// round the wooden handle, the stamp's red face at the bottom (it lands where the canvas ends)
export function stampHand() {
  return figure(520, 1000, (g) => {
    part(g, pBlob([[150, 0], [370, 0], [360, 380], [330, 470], [190, 470], [160, 380]]), T_ROBE, { shade: T_ROBE_D, dx: -16, dy: -10 });
    part(g, pRR(150, 400, 220, 60, 20), '#4a4757', { lw: 5 });
    part(g, pRR(232, 480, 56, 260, 18), '#8a5a35', { shade: '#6b4428' });
    part(g, pBlob([[170, 470], [350, 470], [366, 560], [330, 620], [190, 620], [154, 560]]), T_SKIN, { shade: T_SKIN_D });
    for (const y of [520, 556, 590]) stroke(g, [[200, y], [320, y + 4]], 4, 'rgba(29,24,32,0.6)');
    part(g, pRR(130, 740, 260, 90, 14), '#5e3a22', { shade: '#462a18' });
    part(g, pRR(140, 826, 240, 40, 6), '#c8202a', { lw: 5 });
  });
}
// his coin bowl on a barrel (the season's thief lifts a coin from it)
export function coinBowl() {
  return figure(420, 520, (g) => {
    part(g, pRR(90, 200, 240, 300, 30), '#8a5a35', { shade: '#6b4428' });
    for (const y of [250, 350, 450]) stroke(g, [[90, y], [330, y]], 8, '#3a3a40');
    part(g, pBlob([[40, 150], [380, 150], [340, 230], [80, 230]]), '#a8743f', { shade: '#86582c' });
    for (let k = 0; k < 9; k++) part(g, pEll(100 + k * 28, 150 - (k % 3) * 10, 22, 12), GOLD, { shade: '#c9951c', dx: -4, dy: -3 });
  });
}
export function moneyBag() {
  return figure(240, 260, (g) => {
    // dark burlap with a gold coin on the front (tan on the parchment map was hard to count: HQ and the fresh review)
    part(g, pBlob([[40, 220], [60, 110], [100, 80], [140, 80], [180, 110], [200, 220], [120, 250]]), '#6e4526', { shade: '#4f3019' });
    stroke(g, [[96, 88], [144, 88]], 8, '#2e1c10');
    part(g, pEll(120, 170, 38, 38, 0), '#f0b93a', { shade: '#c98f1f', lw: 5 });
  }, 6);
}
