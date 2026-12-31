// look.js — test pages for tools/look.mjs (not part of the film)
(() => {
  const I = window.INKS, { brush, pen, ln, splat, burst, drops, speed, wash, paper, INK, RED } = I;
  const L = window.LOOK = window.LOOK || {};
  L.strokes = (g) => {
    paper(g);
    let y = 120;
    for (const [w, dry] of [[150, 0.2], [150, 0.6], [150, 0.95], [70, 0.4], [70, 0.9], [34, 0.5], [34, 0.95], [16, 0.5]]) {
      brush(g, [[90, y, w * 0.7], [300, y - 20, w], [640, y + 18, w * 0.9], [980, y - 10, w * 0.55]], { dry, seed: y });
      y += w * 0.7 + 60;
    }
    splat(g, 260, 1320, 90, { seed: 3 }); splat(g, 720, 1330, 70, { seed: 8, dir: -0.6, rays: 30, reach: 4 });
    drops(g, 300, 1620, { n: 90, dir: 0, spread: 0.7, len: 700, size: 16, seed: 4 });
    ln(g, [[80, 1760], [300, 1700], [520, 1790], [760, 1700]], 18); ln(g, [[80, 1840], [500, 1800], [900, 1850]], 9, { p: 'in' });
  };
  L.burst = (g) => { paper(g); burst(g, 540, 700, 120, 620, { seed: 4, n: 34 }); splat(g, 540, 700, 150, { seed: 2 }); burst(g, 540, 1560, 60, 520, { seed: 9, n: 40, dir: -Math.PI / 2, focus: 1.2 }); };
  const T = window.LET;
  L.abc = (g) => { paper(g); ['ABCDEFGH', 'IJKLMNOP', 'QRSTUVW', "XYZ.,!?'", '0 1 2 × …'].forEach((s, i) => T.line(g, s, 70, 300 + i * 260, 190, { seed: i + 2 }));
    T.line(g, 'ONLY ONE OF THEM CAN PAY', 540, 1560, 78, { align: 'center', seed: 5, w: 0.19 }); T.line(g, "I THOUGHT YOU DID.", 540, 1690, 78, { align: 'center', seed: 6 }); T.line(g, "SINCE WHEN?", 540, 1810, 64, { align: 'center', seed: 7 }); };
  L.title = (g) => { paper(g); const o = { w: 0.225, cond: 0.8, track: 0.1 }; T.line(g, 'ONLY ONE', 84, 470, 196, { ...o, seed: 3 }); T.line(g, 'OF THEM', 84, 700, 196, { ...o, seed: 9 }); T.line(g, 'CAN PAY.', 84, 930, 196, { ...o, seed: 14 });
    T.line(g, 'DECLINED', 515, 1300, 260, { seed: 21, w: 0.2, align: 'center', cond: 0.66, track: 0.1 }); T.line(g, 'DECLINED', 515, 1620, 260, { seed: 27, w: 0.2, align: 'center', cond: 0.66, track: 0.1 }); };
  const M = window.MEN;
  L.heads = (g) => { paper(g); M.tallQ(g, 290, 330, 2.3, { seed: 1 }); M.roundQ(g, 800, 330, 2.3, { seed: 1, flip: true }); M.waiterF(g, 300, 960, 2.0, { seed: 1 }); M.waiterF(g, 790, 960, 2.0, { seed: 1, e: { eyes: 'tight', mouth: 'wince' } });
    M.handSlap(g, 120, 1450, 2.0, { seed: 1 }); M.handSlap(g, 960, 1720, 2.0, { seed: 1, flip: true }); };
  const P = window.PROPS, PAPER_ = I.PAPER;
  // the waiter from the chest up, behind the other two: white sleeves, a black waistcoat, the apron's bib
  const W3 = (g, x, y, s, o = {}) => {
    g.save(); g.translate(x, y); g.scale(s, s); const b = o.bottom || 560;
    for (const k of [-1, 1]) { const A = [[60 * k, 118], [128 * k, 146], [170 * k, 210], [182 * k, 330], [176 * k, b], [96 * k, b], [100 * k, 260]]; I.shape(g, A, PAPER_); ln(g, [[58 * k, 116], [128 * k, 146], [171 * k, 210], [183 * k, 330], [177 * k, b]], 10); I.wash(g, [[104 * k, 230], [140 * k, 250], [150 * k, b], [98 * k, b]], k > 0 ? 0.24 : 0.12, { seed: 5 + k, dir: 1.5 }); ln(g, [[180 * k, 300], [150 * k, 322], [128 * k, 318]], 6, { p: 'in' }); ln(g, [[182 * k, 350], [158 * k, 366], [140 * k, 360]], 5, { p: 'in' }); }
    I.mass(g, [[-70, 112], [0, 100], [70, 112], [104, 150], [112, 260], [104, b], [-104, b], [-112, 260], [-104, 150]], { seed: 2 });
    I.poly(g, [[-66, 150], [66, 150], [80, b], [-80, b]], PAPER_); I.poly(g, [[-46, 100], [46, 100], [18, 152], [-18, 152]], PAPER_); for (const k of [-1, 1]) I.poly(g, [[66 * k, 152], [84 * k, 116], [70 * k, 110], [48 * k, 152]], PAPER_); I.wash(g, [[30, 152], [66, 150], [80, b], [38, b]], 0.2, { seed: 4, dir: 1.5 }); ln(g, [[-66, 151], [0, 154], [66, 151]], 5, { p: 'flat' });
    g.restore();
    M.waiterF(g, x, y, s * 1.02, { seed: 2, e: o.e, rot: o.rot || 0 }); g.save(); g.translate(x, y); g.scale(s, s); I.mass(g, [[0, 124], [-34, 106], [-40, 146], [0, 133], [40, 146], [34, 106]].flatMap((p) => [p, p]), { seed: 4 }); g.restore();
  };
  L.frame0 = (g) => {
    paper(g); const Q = { eyes: 'glare', mouth: 'grin', wind: 0.5 };
    // the blow goes out across the table
    g.save(); g.translate(540, 1516); g.scale(1, 0.66); burst(g, 0, 0, 150, 1000, { seed: 11, n: 30, w: 92, drops: 0, arc: [-0.1, Math.PI + 0.1] }); g.restore();
    for (const [a, len, sd] of [[0.42, 460, 3], [1.2, 420, 5], [1.95, 430, 8], [2.7, 460, 4]]) P.crack(g, 540 + Math.cos(a) * 150, 1546 + Math.sin(a) * 90, a, len, 20, sd);
    W3(g, 520, 884, 1.0);
    // the tall one: a black cardigan. The round one: a white shirt and braces
    M.halo(g, (q) => {
      I.mass(q, [[120, 1124], [214, 1234], [262, 1266], [240, 1334], [214, 1424], [150, 1504], [-60, 1564], [-60, 1334], [30, 1254]], { seed: 6 }); I.lift(q, [[30, 1300, 10], [100, 1400, 26], [60, 1500, 8]], { dry: 0.93, seed: 4 });
      M.tallQ(q, 236, 1090, 1.95, { seed: 1, e: Q, rot: 0.06 }); }, 5);
    M.halo(g, (q) => {
      I.shape(q, [[1160, 1254], [990, 1244], [890, 1294], [856, 1404], [900, 1524], [1160, 1644]]); ln(q, [[1100, 1250], [990, 1244], [892, 1294], [856, 1404], [880, 1494]], 14); brush(q, [[1010, 1248, 44], [964, 1334, 48], [952, 1474, 40]], { dry: 0.3, seed: 12 }); I.wash(q, [[1000, 1404], [900, 1444], [900, 1534], [1100, 1604], [1100, 1424]], 0.2, { dir: 0.3 });
      M.roundQ(q, 834, 1100, 1.95, { seed: 1, e: Q, flip: true, rot: -0.05 }); }, 5);
    // the bill, and both hands on it
    P.folder(g, 545, 1506, 520, { seed: 1, k: 0.74, rot: -0.045 });
    M.handSlap(g, 60, 1522, 1.6, { seed: 1, rot: -0.05 }); M.handSlap(g, 1004, 1522, 1.6, { seed: 2, flip: true, rot: 0.05, chub: 1 });
    I.poly(g, [[16, 1468], [70, 1472], [76, 1574], [18, 1582]], PAPER_); ln(g, [[70, 1468], [77, 1522], [74, 1578]], 7, { p: 'flat' }); for (const [a, b, c, d] of [[72, 1480, 92, 1473], [76, 1504, 96, 1508], [76, 1542, 92, 1553], [73, 1568, 88, 1582]]) ln(g, [[a, b], [c, d]], 3.4, { p: 'in' });
    brush(g, [[34, 1526, 130], [-30, 1546, 150], [-120, 1586, 150]], { dry: 0.1, wet: 0.7, seed: 8 });
    M.tube(g, [[1200, 1566, 200], [1120, 1536, 180], [1062, 1524, 152]], { lw: 12, seed: 5 });
    drops(g, 540, 1566, { n: 120, dir: Math.PI / 2, spread: 2.9, len: 720, size: 26, seed: 9, streak: 0.8 });
    const o = { w: 0.225, cond: 0.88, track: 0.12 }; T.line(g, 'ONLY ONE', 84, 412, 126, { ...o, seed: 3 }); T.line(g, 'OF THEM', 84, 561, 126, { ...o, seed: 9 }); T.line(g, 'CAN PAY.', 84, 710, 126, { ...o, seed: 14 });
  };
  L.leap = (g) => {
    paper(g); const cx = 520, cy = 742;
    // rain, driven sideways by the blow
    { const R = I.rng(5); g.save(); g.fillStyle = INK; g.beginPath(); for (let i = 0; i < 150; i++) { const x = R() * 1300 - 60, y = R() * 1900, l = 40 + R() * 150, w = 1 + R() * 2.6; g.moveTo(x, y); g.lineTo(x - l * 0.22 + w, y + l); g.lineTo(x - l * 0.22 - w, y + l); g.closePath(); } g.fill(); g.restore(); }
    burst(g, cx, cy, 120, 1080, { seed: 21, n: 44, w: 84, drops: 0 }); drops(g, cx, cy, { n: 200, len: 980, size: 26, seed: 12, streak: 0.9 });
    // the ridge
    brush(g, [[-80, 1640, 110], [300, 1600, 124], [760, 1604, 124], [1160, 1650, 100]], { dry: 0.35, wet: 0.5, seed: 4 });
    for (let i = 0; i < 9; i++) ln(g, [[40 + i * 125, 1650], [10 + i * 132, 1760], [-40 + i * 142, 1900]], 9, { p: 'in', seed: i });
    M.halo(g, (q) => M.waiter(q, cx, 1600, 1.0, { seed: 2, e: { eyes: 'tight', mouth: 'wince' }, stance: 60, hy: 18, rot: -0.08,
      armL: { el: [452, 1010], wr: [500, 880], over: true, side: -1, hand: (h) => M.fist(h, 508, 850, 62, -1.4) }, armR: { el: [676, 1190], wr: [690, 1310], hand: (h) => { P.umbrella(h, 700, 1330, 210, 60, { open: 0, rot: 0.35 }); M.fist(h, 694, 1326, 52, 1.5); } } }), 6);
    M.halo(g, (q) => M.machine(q, cx, cy + 2, 230, 0.05), 6);
    M.halo(g, (q) => M.tall(q, { head: [236, 742], rot: 0.12, neck: [196, 832], chest: [168, 912], hip: [70, 1080], shF: [214, 870], elF: [96, 960], wrF: [-10, 890], shN: [196, 886], elN: [290, 850], wrN: [356, 786], knN: [236, 1140], anN: [150, 1262], toN: [196, 1296], knF: [-20, 1180], anF: [-120, 1250], toF: [-140, 1300] },
      { s: 1.08, seed: 3, e: { eyes: 'glare', mouth: 'shout', wind: 1 }, handF: (h, w) => M.fist(h, -26, 880, 52, 3.5), handN: (h) => { M.card(h, 398, 748, 104, -0.1); M.fist(h, 372, 768, 62, -0.36); } }), 6);
    M.halo(g, (q) => M.round(q, { head: [812, 778], rot: -0.1, neck: [856, 850], chest: [874, 920], hip: [960, 1080], shF: [830, 880], elF: [930, 1000], wrF: [1040, 960], shN: [836, 896], elN: [756, 862], wrN: [690, 788], knN: [812, 1180], anN: [900, 1290], toN: [850, 1322], knF: [1060, 1180], anF: [1150, 1240], toF: [1170, 1300] },
      { s: 1.02, seed: 4, flip: true, sideA: -1, sideN: -1, e: { eyes: 'glare', mouth: 'shout', wind: 1 }, upN: -1, handN: (h) => { M.card(h, 644, 748, 104, Math.PI + 0.1, { flip: true }); M.fist(h, 670, 768, 62, Math.PI + 0.36, { flip: true }); }, after: (h) => P.folder(h, 966, 1000, 130, { word: false, k: 1, rot: 0.42, slip: true }) }), 6);
  };
  L.declined = (g) => {
    paper(g); const o = { w: 0.185, align: 'center', cond: 0.585, track: 0.15 };
    T.line(g, 'DECLINED', 512, 552, 250, { ...o, seed: 21 }); T.line(g, 'DECLINED', 512, 860, 250, { ...o, seed: 27 });
    brush(g, [[60, 1512, 40], [320, 1500, 52], [700, 1504, 50], [1010, 1520, 26]], { dry: 0.6, wet: 0.35, seed: 14 });
    for (const [x, y, s] of [[250, 1010, 8], [810, 1080, 6], [560, 960, 5], [905, 1210, 7], [140, 1230, 5]]) I.shape(g, [[x, y - s * 3], [x + s, y], [x, y + s], [x - s, y]], INK);
    P.folder(g, 514, 1486, 120, { word: false, k: 0.42, seed: 2 });
    const hang = (h, w) => M.fist(h, w[0], w[1] + 16, 38, Math.PI / 2 + 0.1);
    M.tall(g, { head: [352, 1112], rot: 0.62, neck: [322, 1180], chest: [312, 1232], hip: [304, 1330], shF: [330, 1206], elF: [344, 1290], wrF: [352, 1364], shN: [300, 1208], elN: [286, 1296], wrN: [300, 1376], knN: [312, 1412], anN: [298, 1476], toN: [340, 1488], knF: [334, 1410], anF: [338, 1474], toF: [382, 1486] }, { s: 0.7, seed: 3, e: { eyes: 'open', look: [2, 4], mouth: 'sad' }, handN: hang, handF: hang, sockF: true });
    M.round(g, { head: [700, 1176], rot: -0.55, neck: [730, 1222], chest: [734, 1256], hip: [736, 1356], shF: [712, 1240], elF: [690, 1316], wrF: [686, 1384], shN: [764, 1242], elN: [788, 1322], wrN: [776, 1394], knN: [752, 1424], anN: [756, 1476], toN: [712, 1490], knF: [716, 1424], anF: [708, 1474], toF: [664, 1488] }, { s: 0.7, seed: 4, flip: true, e: { eyes: 'open', look: [2, 4], mouth: 'sad' }, handN: hang, handF: hang });
  };
  const rain = (g, n, seed, ang, o = {}) => { const R = I.rng(seed); g.save(); g.fillStyle = INK; g.beginPath(); for (let i = 0; i < n; i++) { const x = R() * 1400 - 160, y = R() * 2000 - 60, l = (o.len || 60) * (0.5 + 1.8 * R()), w = (o.w || 1.6) * (0.5 + 1.1 * R()), c = Math.cos(ang), s = Math.sin(ang); g.moveTo(x, y); g.lineTo(x + c * l - s * w, y + s * l + c * w); g.lineTo(x + c * l + s * w, y + s * l - c * w); g.closePath(); } g.fill(); g.restore(); };
  // the leap again, from underneath: faces and cards first
  L.leap2 = (g) => {
    paper(g); const cx = 515, cy = 830;
    rain(g, 90, 5, 1.8, { len: 90, w: 2 }); burst(g, cx, cy - 30, 250, 1300, { seed: 33, n: 30, w: 104, drops: 0 }); drops(g, cx, cy, { n: 120, len: 1050, size: 28, seed: 12, streak: 0.9 });
    // the bill and the machine, held up together: the red is where the cards land
    M.halo(g, (q) => { P.folder(q, cx, cy - 34, 420, { word: false, k: 1.42, rot: 0.03, taper: 0.02, skew: 0, shadow: false }); M.machine(q, cx, cy + 10, 350, 0.03); }, 7);
    M.halo(g, (q) => {
      // the arm that holds it all up, out of its own shoulder
      I.shape(q, [[430, 1980], [408, 1800], [372, 1640], [368, 1480], [396, 1330], [440, 1170], [540, 1180], [508, 1340], [494, 1480], [520, 1610], [560, 1980]]); ln(q, [[418, 1840], [374, 1650], [367, 1480], [396, 1330], [438, 1180]], 13); ln(q, [[534, 1196], [508, 1340], [494, 1470], [510, 1580]], 10); I.wash(q, [[470, 1200], [536, 1190], [506, 1340], [492, 1480], [520, 1620], [470, 1600], [440, 1470], [450, 1330]], 0.2, { dir: 1.4 }); ln(q, [[368, 1500], [404, 1520], [432, 1512]], 8, { p: 'in' }); ln(q, [[372, 1540], [402, 1566], [440, 1566]], 7, { p: 'in' });
      I.shape(q, [[850, 1980], [862, 1760], [830, 1660], [760, 1620], [720, 1980]]); ln(q, [[760, 1618], [832, 1660], [864, 1760], [852, 1980]], 12); I.wash(q, [[790, 1680], [840, 1700], [856, 1980], [780, 1980]], 0.2, { dir: 1.5 });
      I.mass(q, [[440, 1980], [446, 1740], [500, 1610], [560, 1572], [690, 1572], [762, 1616], [800, 1740], [796, 1980]], { seed: 2 }); I.poly(q, [[530, 1644], [712, 1644], [740, 1980], [500, 1980]], PAPER_); I.poly(q, [[560, 1572], [686, 1572], [642, 1646], [602, 1646]], PAPER_); I.wash(q, [[664, 1646], [712, 1644], [740, 1980], [676, 1980]], 0.2, { dir: 1.5 }); ln(q, [[528, 1645], [714, 1645]], 7, { p: 'flat' });
      M.waiterF(q, 622, 1434, 1.6, { seed: 2, rot: 0.05, e: { eyes: 'tight', mouth: 'wince' } });
      I.mass(q, [[624, 1612], [572, 1584], [566, 1644], [624, 1625], [682, 1644], [676, 1584]].flatMap((p) => [p, p]), { seed: 4 });
      I.shape(q, [[426, 1180], [432, 1080], [470, 1018], [560, 1012], [604, 1050], [600, 1110], [560, 1160], [510, 1190]]); ln(q, [[428, 1176], [432, 1080], [470, 1016]], 9, { p: 'flat' }); ln(q, [[516, 1190], [560, 1162], [602, 1110]], 12, { p: 'flat' });
      for (const [a, b] of [[1018, 0], [1048, 6], [1078, 8], [1108, 4]]) M.tube(q, [[470, a + 4, 34], [530, a - 4, 34], [584 + b, a + 2, 32], [592 + b, a + 14, 24]], { lw: 7, seed: a });
      M.tube(q, [[444, 1130, 42], [464, 1060, 38], [498, 1010, 30]], { lw: 8, seed: 3 });
    }, 7);
    // the tall one, out of the top left, cardigan flying
    M.halo(g, (q) => {
      I.mass(q, [[-60, 470], [-10, 420], [70, 470], [120, 560], [190, 690], [214, 800], [180, 940], [90, 1010], [-60, 1010]], { seed: 3 }); brush(q, [[40, 560, 90], [-10, 420, 120], [-90, 300, 90]], { dry: 0.6, wet: 0.3, seed: 5 }); I.lift(q, [[-20, 960, 10], [70, 800, 34], [50, 620, 10]], { dry: 0.92, seed: 6 });
      M.tallQ(q, 218, 560, 1.66, { seed: 3, rot: 0.2, e: { eyes: 'glare', mouth: 'shout', wind: 1 } });
      M.sleeve(q, [[20, 900, 170], [120, 970, 146], [236, 920, 112]], { seed: 4, folds: 5 }); I.poly(q, [[214, 884], [262, 862], [290, 930], [246, 958]], PAPER_); ln(q, [[214, 884], [262, 862], [290, 930], [246, 958], [214, 884]], 7, { p: 'flat' }); for (const [a, b, c, d] of [[266, 868, 284, 850], [280, 896, 300, 890], [288, 924, 308, 930]]) ln(q, [[a, b], [c, d]], 4, { p: 'in' });
      M.handCard(q, 322, 874, 120, -0.44, {});
    }, 7);
    // the round one, out of the top right, a good deal of him
    M.halo(g, (q) => {
      I.shape(q, [[1160, 380], [1060, 420], [990, 520], [930, 690], [900, 860], [930, 1000], [1040, 1060], [1160, 1040]]); ln(q, [[1130, 390], [1060, 420], [990, 520], [932, 690]], 13); ln(q, [[930, 1000], [1040, 1062], [1150, 1044]], 15); I.wash(q, [[920, 880], [1000, 930], [1100, 920], [1160, 1000], [1040, 1062], [934, 1000]], 0.2, { dir: 0.3 }); brush(q, [[1120, 440, 46], [1040, 620, 52], [1010, 820, 48], [1040, 1010, 40]], { dry: 0.25, seed: 9 });
      M.roundQ(q, 826, 590, 1.66, { seed: 4, flip: true, rot: -0.18, e: { eyes: 'glare', mouth: 'shout', wind: 1 } });
      M.tube(q, [[1040, 940, 170], [930, 986, 156], [818, 930, 126]], { lw: 13, cap: false, seed: 6 }); I.wash(q, [[1040, 980], [930, 1010], [830, 960], [812, 984], [920, 1062], [1050, 1026]], 0.2, { dir: 0.4 }); for (const Q of [[[966, 1062], [956, 1024], [968, 994]], [[930, 1064], [914, 1030], [918, 1004]], [[990, 896], [972, 924], [976, 950]]]) ln(q, Q, 8, { p: 'in' }); M.tube(q, [[868, 962, 138], [826, 934, 136]], { lw: 11, cap: false });
      M.handCard(q, 708, 876, 124, Math.PI + 0.44, { flip: true, chub: 1 });
    }, 7);
  };
  // the same three men as frame 0, with everything gone out of them
  L.declined2 = (g) => {
    paper(g); const o = { w: 0.165, align: 'center', cond: 0.55, track: 0.27 };
    T.line(g, 'DECLINED', 512, 512, 212, { ...o, seed: 21 }); T.line(g, 'DECLINED', 512, 786, 212, { ...o, seed: 27 });
    // the ridge of the roof, tiles running down from it
    for (let i = 0; i < 10; i++) ln(g, [[30 + i * 116, 1770], [8 + i * 121, 1840], [-20 + i * 128, 1930]], 9, { p: 'in', seed: i }); for (const y of [1846, 1908]) for (let i = 0; i < 9; i++) ln(g, [[10 + i * 122, y], [66 + i * 122, y + 16], [122 + i * 122, y]], 7, { seed: i });
    const S = { eyes: 'open', mouth: 'sad' };
    W3(g, 520, 1010, 0.98, { bottom: 720, e: { eyes: 'tired', look: [0, 4], mouth: 'flat' }, rot: -0.02 });
    // he has brought it down to his chest
    for (const k of [-1, 1]) { M.pale(g, [[520 + 190 * k, 1560, 92], [520 + 146 * k, 1530, 84], [520 + 66 * k, 1420, 56]], { lw: 10, seed: 3 + k, side: k, cap: false, fold: false, shade: 0 }); }
    M.halo(g, (q) => M.machine(q, 520, 1330, 176, 0.05, { show: 'no' }), 5); M.fist(g, 470, 1396, 66, -0.6); M.fist(g, 570, 1396, 66, Math.PI + 0.6, { flip: true });
    M.halo(g, (q) => { I.mass(q, [[96, 1334], [190, 1424], [250, 1454], [262, 1564], [250, 1740], [-60, 1740], [-60, 1504], [10, 1404]], { seed: 6 }); I.lift(q, [[60, 1444, 10], [120, 1564, 24], [110, 1694, 10]], { dry: 0.92, seed: 4 }); M.tallQ(q, 216, 1304, 1.8, { seed: 1, e: { ...S, look: [3, 5] }, rot: 0.42 }); }, 5);
    M.halo(g, (q) => { I.shape(q, [[1160, 1424], [1000, 1424], [880, 1484], [842, 1604], [860, 1740], [1160, 1740]]); ln(q, [[1100, 1428], [1000, 1424], [882, 1484], [842, 1604], [852, 1736]], 14); brush(q, [[1010, 1428, 44], [956, 1534, 48], [950, 1704, 42]], { dry: 0.3, seed: 12 }); I.wash(q, [[1000, 1564], [880, 1604], [880, 1740], [1160, 1740], [1160, 1584]], 0.2, { dir: 0.3 }); M.roundQ(q, 856, 1320, 1.8, { seed: 1, e: { ...S, look: [3, 5] }, flip: true, rot: -0.36 }); }, 5);
    brush(g, [[-80, 1770, 64], [300, 1742, 80], [760, 1742, 78], [1160, 1770, 56]], { dry: 0.4, wet: 0.4, seed: 14 });
    P.folder(g, 530, 1652, 260, { k: 0.6, rot: -0.03, seed: 2 });
  };
  const B = window.BODY;
  L.bodies = (g) => { paper(g);
    B.tall(g, { at: [230, 470], armN: [70, 20], armF: [40, -30], legN: [100, 86, 0], legF: [70, 96, 0], handN: { k: 'fist', a: 10 }, handF: { k: 'open', a: -30 } });
    B.round(g, { at: [800, 470], dir: -1, armN: [110, 160], armF: [140, 210], legN: [80, 94, 180], legF: [106, 86, 180], handN: { k: 'card', a: 165 }, handF: { k: 'fist', a: 210 } });
    B.tall(g, { at: [420, 1240], spine: -150, armN: [-10, -8], armF: [150, 200], legN: [8, 2, 40], legF: [110, 200, 200], neckA: -120, handN: { k: 'fist', a: -5 }, handF: { k: 'fist', a: 200 }, tail: [-90, 30], e: { mouth: 'shout', wind: 1 } });
    B.round(g, { at: [760, 1700], dir: -1, spine: -70, armN: [160, 200], armF: [200, 170], legN: [60, 110, 180], legF: [130, 80, 180], handN: { k: 'open', a: 200 }, handF: { k: 'open', a: 170 }, e: { mouth: 'grin' } });
  };
})();
