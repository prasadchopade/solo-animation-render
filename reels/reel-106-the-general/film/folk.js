// folk.js: the people of his country, from the side. A body is one big shape, a head comes from side.js. In body space 0,0 is
// the base of the neck and the person faces +x; an adult stands about 900 below it.
import { CREAM, RED, BLACK, GOLD, clamp, lerp, fill, line, rect, disc, oval, poly, at, clip, bar, elbow } from './ink.js';
import { cut } from './general.js'; import { hand } from './hands.js'; import { side } from './side.js';

export const hair = {
  short: (c = BLACK) => (g) => { fill(g, 'M74 -204Q66 -262 0 -266Q-84 -262 -88 -178Q-86 -132 -64 -104L-44 -124Q-40 -166 -14 -180Q34 -184 74 -204Z', c); },
  slick: (g) => { fill(g, 'M72 -222Q40 -266 -20 -262Q-82 -248 -86 -176Q-84 -134 -62 -108L-44 -130Q-34 -176 -8 -186Q40 -190 72 -222Z', BLACK); cut(g, [50, -232, 0, -246, -52, -200], 6, CREAM); },
  side: (c = BLACK) => (g) => { fill(g, 'M-84 -176Q-88 -122 -66 -96L-46 -108Q-36 -136 -40 -160Q-54 -180 -84 -176Z', c); },
  bun: (c = CREAM, l = GOLD) => (g) => { oval(g, -70, -258, 40, 36, c); cut(g, [-100, -264, -76, -290, -44, -270], 5, l); fill(g, 'M72 -214Q52 -262 0 -264Q-66 -262 -86 -206Q-94 -150 -64 -104L-42 -126Q-34 -164 0 -178Q46 -186 72 -214Z', c); cut(g, [60, -210, 0, -232, -76, -196], 5, l); },
  curls: (c = CREAM, l = GOLD) => (g) => { for (const [x, y, r] of [[52, -226, 30], [14, -252, 34], [-34, -254, 36], [-72, -224, 34], [-86, -180, 32], [-76, -134, 28], [-20, -222, 40], [-52, -180, 34]]) disc(g, x, y, r, c); for (const [x, y] of [[52, -226], [6, -248], [-44, -248], [-80, -196], [-72, -142]]) cut(g, [x - 14, y + 4, x, y - 18, x + 14, y], 5, l); },
  scarf: (c = RED, l = CREAM) => (g) => { fill(g, 'M78 -206Q54 -272 -20 -268Q-96 -250 -94 -166Q-92 -104 -62 -70L-44 -18L30 -26L52 -42Q18 -56 6 -92Q0 -160 78 -206Z', c); fill(g, 'M24 -34L58 -46L66 -14L44 10L20 -8Z', c); for (const [x, y] of [[-20, -236], [-62, -200], [-66, -140], [-44, -90], [20, -232], [-26, -186]]) disc(g, x, y, 8, l); },
  hat: (c = RED, h = BLACK, b = GOLD) => (g) => { hair.curls(h, CREAM)(g); fill(g, 'M66 -236L-84 -214L-78 -276Q-10 -318 56 -298Z', c); fill(g, 'M66 -236L-84 -214L-82 -232L65 -254Z', b); cut(g, [-60, -260, -120, -330, -70, -366], 14, b); },
  // the general's own hair, on his mother
  quiff: (c = BLACK, l = CREAM) => (g) => { fill(g, 'M-86 -164Q-112 -244 -64 -304Q-6 -372 86 -352Q140 -332 124 -276Q108 -236 72 -222Q40 -206 -8 -190Q-34 -178 -44 -130L-62 -100Q-82 -130 -86 -164Z', c); for (const q of [[-70, -176, -74, -262, 0, -324], [-40, -186, -28, -262, 56, -326], [2, -200, 28, -262, 104, -306]]) cut(g, q, 9, l, 0.45); },
  pigtail: (c = BLACK, r = RED) => (g) => { hair.short(c)(g); fill(g, 'M-72 -170Q-132 -190 -146 -130Q-150 -80 -118 -66Q-100 -96 -78 -118Z', c); disc(g, -82, -152, 14, r); },
  bowl: (c = BLACK) => (g) => { fill(g, 'M72 -190Q66 -266 -8 -270Q-92 -262 -96 -178Q-96 -120 -72 -108L-48 -112L-46 -176L66 -184Z', c); },
  long: (c = BLACK, l = CREAM) => (g) => { fill(g, 'M74 -206Q56 -264 -8 -266Q-88 -258 -92 -170Q-90 -90 -108 -10L-34 6Q-30 -90 -16 -150Q10 -184 74 -206Z', c); cut(g, [50, -224, -40, -240, -72, -120], 6, l); },
};
// a body: coat c, its lit edge l. stand: legs and shoes. hem: how long the coat is. w: how wide he is. belly: how far it comes out
export function body(g, o = {}) { const w = o.w ?? 1, hem = o.hem ?? 560, b = o.belly ?? 78, c = o.coat || BLACK; if (o.stand !== false) for (const k of [0, 1]) { const x = (o.step ? (k ? 1 : -1) * o.step : 0) + (k ? 24 : -36) * w; bar(g, [k ? 22 * w : -30 * w, hem - 40], [x, 860], 62 * w, 50 * w, k ? (o.legs || BLACK) : (o.legs2 || o.legs || BLACK)); fill(g, `M${x - 28 * w} 850H${x + 26 * w}Q${x + 70 * w} 862 ${x + 82 * w} 896H${x - 30 * w}Z`, o.shoe || BLACK); }
  fill(g, `M${-60 * w} 14Q${-30 * w} -12 ${20 * w} 0Q${62 * w} 14 ${72 * w} 86L${b * w} 320L${(b + (o.flare ?? 6)) * w} ${hem}H${-96 * w - (o.flare ?? 6)}L${-88 * w} 110Q${-86 * w} 40 ${-60 * w} 14Z`, c); if (o.edge) fill(g, `M${20 * w} 0Q${62 * w} 14 ${72 * w} 86L${b * w} 320L${(b + (o.flare ?? 6)) * w} ${hem}H${(b - 34) * w}L${(b - 40) * w} 320L${36 * w} 90Z`, o.edge); if (o.edge === CREAM) line(g, `M${20 * w} 0Q${62 * w} 14 ${72 * w} 86L${b * w} 320L${(b + (o.flare ?? 6)) * w} ${hem}`, 5, GOLD); }
// somebody sitting down, facing +x: the seat is 372 below the neck. bag: a handbag on the knees, held with both hands
export function sit(g, o = {}) { const c = o.coat || BLACK, e = o.edge || GOLD; for (const x of [232, 268]) { bar(g, [x - 6, 380], [x, 640], 46, 38, o.legs || GOLD); fill(g, `M${x - 26} 628H${x + 20}Q${x + 58} 640 ${x + 70} 668H${x - 26}Z`, o.shoe || BLACK); }
  fill(g, `M-60 14Q-30 -12 20 0Q62 14 70 86L82 250L250 290Q300 300 302 350L304 452H-70Q-110 440 -112 380L-90 110Q-88 40 -60 14Z`, c); fill(g, 'M20 0Q62 14 70 86L82 250L250 290Q300 300 302 350L304 452H262L258 352L60 316L34 96Z', e);
  if (o.bag) { fill(g, 'M130 214H286L306 356H112Z', o.bag); line(g, 'M160 216Q162 150 208 150Q254 150 256 216', 12, o.bag); rect(g, 196, 206, 26, 18, o.clasp || CREAM); }
  if (o.arm !== false) { const q = elbow([4, 78], [178, 222], 146, 136, 1); bar(g, [4, 78], q.E, 74, 64, c, true); bar(g, q.E, q.W, 64, 46, c, true); hand(g, 'fist', 182, 226, 0.25, 0.62, { skin: o.skin || GOLD, lw: 5 }); } }
export function person(g, x, y, s, flip, o, fn) { at(g, x, y, o.lean || 0, [flip ? -s : s, s], () => { o.back && o.back(g); (o.sit ? sit : body)(g, o); at(g, 0, 0, o.nod || 0, 1, () => side(g, o)); if (o.collar) fill(g, 'M-54 6L-48 -22Q-8 -2 26 -20L36 12Q0 32 -54 6Z', o.collar); fn && fn(g); }); }
// the colonel's first love
export function horse(g, x, y, s, flip, o = {}) { at(g, x, y, 0, [flip ? -s : s, s], () => {
  for (const [a, b, c] of [[150, 60, BLACK], [40, 60, GOLD]]) { bar(g, [a, 380], [a - 6, 760], 74, 46, c); fill(g, `M${a - 40} 748H${a + 26}L${a + 34} 812H${a - 50}Z`, BLACK); }
  fill(g, 'M-60 -214L36 -392L122 -300Q190 -140 330 -70L720 -40V420H250Q90 440 -10 400Q-110 340 -116 190Q-112 60 -84 -40Z', GOLD); fill(g, 'M-60 -214L-84 -40Q-112 60 -116 190Q-110 340 -10 400L10 402Q-60 320 -58 190Q-50 20 0 -150Z', CREAM);
  at(g, 0, -260, o.nod || 0, 1, () => { g.translate(0, 260); fill(g, 'M-10 -404L-26 -486L26 -418Z', GOLD); fill(g, 'M22 -404L22 -482L62 -404Z', BLACK); fill(g, 'M30 -420L-36 -406L-112 -332L-226 -224Q-262 -196 -264 -160Q-258 -126 -228 -120L-190 -120Q-156 -128 -122 -162L-54 -178Q0 -192 30 -250L60 -360Z', GOLD); fill(g, 'M-36 -406L-112 -332L-226 -224Q-262 -196 -264 -160L-236 -166L-196 -214L-96 -300L-14 -392Z', CREAM);
    fill(g, 'M-122 -162L-54 -178Q0 -192 30 -250L24 -300Q-20 -220 -122 -162Z', BLACK); oval(g, -238, -166, 9, 13, BLACK, 0.5); cut(g, [-250, -136, -220, -140, -196, -146], 6, BLACK, 0.3); const l = o.lid ?? 0.5; fill(g, 'M-92 -304Q-74 -326 -46 -316Q-50 -290 -74 -288Q-88 -292 -92 -304Z', CREAM); disc(g, -68 + (o.look ?? 0) * 8, -304, 11, BLACK); poly(g, [[-98, -330], [-36, -330], [-40, -322 + l * 18], [-94, -314 + l * 14]], GOLD); cut(g, [-98, -302 - (1 - l) * 6, -70, -326 + l * 16, -40, -312 + l * 6], 8, BLACK, 0.6, 0.3, 0.3); });
  fill(g, 'M14 -430Q60 -440 96 -390L150 -300Q210 -170 330 -78L250 -40Q160 -100 112 -240L52 -350Z', BLACK); fill(g, 'M30 -440L-60 -372L-40 -340L4 -384Z', BLACK); for (let i = 0; i < 5; i++) cut(g, [92 + i * 34, -392 + i * 62, 90 + i * 34, -346 + i * 60, 128 + i * 40, -306 + i * 54], 5, CREAM);
}); }
export const MOMS = [
  { name: "MAYOR'S", face: 'old', hair: hair.bun(CREAM, GOLD), coat: RED, edge: CREAM, bag: BLACK, clasp: GOLD, lid: 0.55, brow: 0.4, mouth: 'frown', legs: CREAM },
  { name: "JUDGE'S", face: 'woman', hair: hair.hat(RED, CREAM, GOLD), coat: GOLD, edge: CREAM, bag: RED, clasp: CREAM, lid: 0.45, brow: 0.7, mouth: 'flat', legs: CREAM },
  { name: "BISHOP'S", face: 'old', hair: hair.scarf(CREAM, RED), coat: RED, edge: GOLD, bag: GOLD, clasp: BLACK, lid: 0.7, brow: 0, mouth: 'frown', legs: CREAM },
];
