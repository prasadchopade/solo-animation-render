// cast.js: the two kings and the interpreter, as pieces of stitched cloth on pins. Each is drawn from a pose (plain numbers), so any frame can be painted alone.
(() => {
  const S = window.ST, { sm, cv, oval, part, pin, clamp, lerp } = S;
  const P = {
    ink: '#2d2131', red: '#a8392a', redD: '#7f2822', redL: '#c65d44', blue: '#2f577c', blueD: '#213e5b', blueL: '#5b89ad', gold: '#dba02a', goldD: '#a8731b', goldL: '#f2cb63',
    skin: '#d59d70', skinD: '#b97b52', purple: '#9c2440', white: '#f3ebd8', wool: '#e9dfc8', ging: '#b4632a', dark: '#2f2833', plum: '#4c2b3c', rose: '#c9705c', mouth: '#4a1524', tongue: '#c9606a', green: '#5f7d4f', silver: '#d9dcdf', iron: '#a3a9b3', ironD: '#737a86', ironL: '#c9ced6',
  };
  const box = (Q, m = 16) => S.bbox(Q, m);
  // one stitched shape: kind 'rows' | 'laid', its colour, its outline
  function shape(id, pts, col, kind = 'rows', o = {}) {
    const Q = o.poly ? pts : sm(pts);
    return part(id, box(Q, o.m || 16), (g) => {
      if (kind === 'laid') S.fillLaid(g, Q, col, { w: 8.5, bars: 44, tack: 36, ...o }); else S.fillRows(g, Q, col, { w: 7.2, ...o });
      o.over && o.over(g, Q);
      if (o.line !== 0) S.outline(g, Q, o.ink || P.ink, { w: o.lw || 6.5, seed: 5 });
      o.top && o.top(g, Q);
    }, o);
  }
  function flow(id, A, B, col, o = {}) {                                   // hair: stitches running between two edges
    const a = cv(A), b = cv(B), Q = [...a, ...[...b].reverse()];
    return part(id, box(Q, 16), (g) => { S.fillRuled(g, a, b, col, { w: 7.4, wave: 0.05, ...o }); if (o.line !== 0) S.outline(g, Q, o.ink || P.ink, { w: o.lw || 6, seed: 6 }); o.top && o.top(g, Q); }, o);
  }
  const line = (id, pts, col, w = 6, o = {}) => { const Q = cv(pts); return part(id + '|' + (Array.isArray(col) ? col.map((v) => v | 0).join() : col), box(Q, 12), (g) => S.stem(g, Q, col, { w }), { shadow: 0, ...o }); };

  // a bush of short hairs: a brow, a brush of a moustache. Its lower edge is ragged; the threads lie along the angle `ang`
  function bristle(id, pts, ang, gap, o = {}) {
    const Q = sm(pts, 3);
    return part(id, box(Q, 14), (g) => {
      S.fillLaid(g, Q, P.iron, { w: 6.2, ang, bars: 0, seed: 8, under: 0.72, fold: (x) => 1 + 0.16 * Math.sin(x / 5.2) }); g.save(); S.trace(g, Q); g.clip(); const b = S.bbox(Q), r = S.rng(17), c = Math.cos(ang), n = Math.sin(ang);
      for (let x = b[0] - 30; x < b[2] + 30; x += gap) { const y = b[1] + r() * (b[3] - b[1]) * 0.5, l = 26 + r() * 26; S.stem(g, cv([[x, y], [x + c * l + (r() - 0.5) * 6, y + n * l]]), r() < 0.55 ? P.ironD : P.ironL, { w: 3.8 }); }
      g.restore(); S.outline(g, Q, P.ink, { w: 5 });
    }, o);
  }

  // ------------------------------------------------------------------ eyes: an almond between two lids, a pupil that looks
  // e: { x, y, w (half width), h (half height, wide open), open 0..1.3, look: [-1..1, -1..1], skin, tilt, crease, bag, ink }
  function eye(g, id, e) {
    const { x, y, w, h } = e, q = Math.round(clamp(e.open ?? 0.7, 0, 1.4) * 10), op = q / 10, sk = e.skin || P.skin, ang = e.tilt || 0;
    const up = (k = 1, d = 0) => cv([[x - w - d, y + 1], [x - w * 0.45, y - h * 1.06 * op * k - d * 0.7], [x + w * 0.4, y - h * op * k - d * 0.7], [x + w + d, y]]), dn = (k = 1, d = 0) => cv([[x - w - d, y + 1], [x - w * 0.3, y + h * 0.72 * Math.max(0.16, op) * k + d * 0.7], [x + w * 0.45, y + h * 0.68 * Math.max(0.16, op) * k + d * 0.7], [x + w + d, y]]);
    const bx = [x - w - 26, y - h * 1.5 - 26, x + w + 26, y + h * 1.4 + 30];
    g.save(); if (ang) { g.translate(x, y); g.rotate(ang); g.translate(-x, -y); }
    if (op > 0.05) {
      pin(g, part(`${id}|w${q}`, bx, (k) => { const Q = [...up(), ...dn().reverse()]; S.under(k, Q, '#f6eedb', 0.95); S.sew(k, S.laid(Q, { w: 4.4, ang: 0, seed: 3 }), '#f6eedb', { w: 4.4, twist: 0.3 }); }, { shadow: 0 }));
      const pr = e.pr || Math.min(h * 0.74, w * 0.42), lk = e.look || [0, 0], px = x + lk[0] * (w - pr * 0.75) * 0.78, py = y + lk[1] * h * 0.42 * Math.max(0.4, op) - h * 0.1;
      g.save(); S.trace(g, [...up(1), ...dn(1).reverse()]); g.clip();
      pin(g, part(`${id}|p`, [-pr - 6, -pr - 6, pr + 6, pr + 6], (k) => { S.knot(k, 0, 0, pr, '#1d1620', { sheen: 0.1 }); k.fillStyle = '#f6eedb'; k.beginPath(); k.arc(-pr * 0.32, -pr * 0.36, pr * 0.24, 0, S.TAU); k.fill(); }, { shadow: 0, px: 0, py: 0 }), { x: px, y: py, s: e.ps || 1 });
      g.restore();
    }
    pin(g, part(`${id}|l${q}|${sk}|${e.crease ?? 1}|${e.bag ?? 1}`, bx, (k) => {
      if (op < 0.75 && op > 0.05) { const A = up(), B = cv([[x - w - 2, y - 2], [x - w * 0.45, y - h * 1.12], [x + w * 0.4, y - h * 1.06], [x + w + 2, y - 3]]); const Q = [...B, ...A.reverse()]; S.under(k, Q, sk, 0.8); S.sew(k, S.ruled(B, up(), { w: 5, seed: 4 }), S.lit(S.hex(sk), 0.93), { w: 5 }); }
      if (e.crease !== 0) S.stem(k, cv([[x - w * 0.8, y - h * 1.12 + 1], [x - w * 0.2, y - h * 1.44], [x + w * 0.5, y - h * 1.38], [x + w * 0.98, y - h * 0.96]]), P.ink, { w: 3.4 });
      S.stem(k, up(), P.ink, { w: 6.6 }); S.stem(k, dn(), P.ink, { w: 3.8 });
      if (e.bag !== 0) S.stem(k, cv([[x - w * 0.62, y + h * 1.12], [x, y + h * 1.42], [x + w * 0.66, y + h * 1.1]]), S.lit(S.hex(sk), 0.62), { w: 3.6 });
    }, { shadow: 0 }));
    g.restore();
  }

  // a face can change its dye: heat 0 calm → 1 crimson. The colour climbs from the chin like dye up a thread, stitch by stitch, in twelfths
  const HN = 24, hq = (k) => Math.round(clamp(k) * HN);
  function dyedShape(g, id, pts, heat, y0, y1, q = {}, o = {}, skin = P.skin, rage = P.purple) {
    const n = hq(heat), lim = lerp(y1, y0, n / HN); q.sh = q.sh ?? 0.42;
    pin(g, shape(`${id}|${n}`, pts, n === HN ? rage : skin, 'rows', { w: 6.6, shade: (x, y, d) => 0.9 + 0.16 * d, dye: n === 0 || n === HN ? null : (x, y, r) => (y > lim + (r - 0.5) * 60 ? rage : skin), ...o }), q);
  }
  const dyeAt = (heat, y, y0, y1) => (y > lerp(y1, y0, hq(heat) / HN) ? 1 : 0);
  const faceCol = (k) => (k ? P.purple : P.skin);

  // ================================================================== THE RED KING (left, facing right): round, loud, ginger
  function redBody(g, q = {}) {
    const robe = shape('r.robe', [[-70, 1420, 1], [-66, 1010], [-14, 926], [80, 872], [190, 850], [300, 858], [398, 905], [452, 985], [474, 1085], [480, 1420, 1]], P.red, 'laid', { w: 9, bars: 48, tack: 40, seed: 4, barC: P.redL, fold: (x) => 1 + 0.13 * Math.sin(x / 26 + 0.6), px: 150, py: 1400 });
    const fur = shape('r.fur', [[196, 868], [250, 836], [345, 850], [420, 912], [452, 985], [420, 1000], [385, 940], [320, 900], [240, 888], [206, 896]], P.wool, 'rows', { w: 7, px: 150, py: 1400, top: (h) => { for (const [x, y] of [[230, 864], [284, 862], [338, 878], [384, 912], [416, 956]]) S.satin(h, cv([[x, y - 9], [x + 3, y + 10]]), 7, P.ink, { w: 4 }); } });
    pin(g, robe, { x: q.x, y: q.y, r: q.lean ?? q.r }); if (q.fur !== 0 && q.fur !== false) pin(g, fur, { x: q.x, y: q.y, r: q.lean ?? q.r });
  }
  function redArm(g, q = {}) {                                             // the near arm: a wide sleeve lying on the table, a fist
    const arm = shape('r.arm', [[96, 1100, 1], [128, 1030], [196, 978], [280, 984], [352, 1012], [404, 1022, 1], [408, 1100, 1]], P.redD, 'laid', { w: 8.5, ang: 0.3, bars: 44, tack: 34, seed: 14, barC: P.redL, px: 150, py: 1080 });
    const cuff = shape('r.cuff', [[378, 1010, 1], [416, 1016, 1], [420, 1102, 1], [374, 1102, 1]], P.gold, 'laid', { w: 7, ang: 1.5, bars: 0, px: 150, py: 1080 });
    const fist = shape('r.fist', [[408, 1040], [430, 1026], [466, 1030], [486, 1048], [488, 1078], [470, 1100], [420, 1102], [404, 1084]], P.skin, 'rows', { w: 6.4, px: 150, py: 1080, top: (h) => { for (const [a, b, c, d] of [[433, 1056, 431, 1098], [452, 1054, 451, 1099], [470, 1058, 470, 1096]]) S.stem(h, cv([[a, b], [(a + c) / 2 + 3, (b + d) / 2], [c, d]]), P.ink, { w: 4 }); S.stem(h, cv([[410, 1058], [428, 1052], [442, 1062], [434, 1076]]), P.ink, { w: 4 }); } });
    const o = { x: q.x, y: q.y, r: q.r };
    pin(g, arm, o); pin(g, fist, o); pin(g, cuff, o);
  }
  // pose: x y r (the head about the neck), heat, jaw 0..1, look, open (the eye), brow [dx, dy, r], tear
  const RFACE = [[176, 566], [262, 540], [350, 540], [414, 566], [430, 600], [448, 632], [442, 658], [462, 687], [492, 702], [518, 718], [532, 740], [522, 762], [494, 768], [467, 786], [470, 820], [440, 836], [380, 846], [330, 862], [304, 900], [294, 950], [172, 950], [144, 878], [128, 790], [126, 700], [146, 622]];
  function redHead(g, q = {}) {
    const PX = 236, PY = 884, heat = q.heat ?? 0;
    g.save(); g.translate(PX + (q.x || 0), PY + (q.y || 0)); g.rotate(q.r || 0); if (q.s) g.scale(q.s, q.s); g.translate(-PX, -PY);
    const jaw = q.jaw || 0, jr = jaw * 0.46;
    if (jaw > 0.02) {
      const cave = shape('r.cave', [[270, 850], [330, 822], [420, 806], [484, 806], [500, 860], [492, 960], [430, 1010], [330, 1000], [270, 930]], P.mouth, 'rows', { w: 6, line: 0, shadow: 0 });
      g.save(); g.beginPath(); g.moveTo(262, 800); g.lineTo(520, 780); g.lineTo(530, 880 + 260 * jr); g.lineTo(480 - 60 * jr, 900 + 330 * jr); g.lineTo(262, 880 + 90 * jr); g.closePath(); g.clip(); pin(g, cave); g.restore();
      const tongue = shape('r.tongue', [[322, 870], [380, 850], [436, 846], [464, 860], [444, 888], [380, 898], [330, 894]], P.tongue, 'rows', { w: 6, lw: 4.6, shadow: 0, px: 214, py: 792 }); pin(g, tongue, { r: jr * 0.8 });
    }
    const beard = flow('r.beard', [[180, 742], [152, 836], [164, 944], [226, 1034], [318, 1086]], [[212, 748], [246, 824], [300, 866], [386, 864], [474, 850], [488, 910], [464, 1000], [404, 1064], [328, 1090]], P.ging, { w: 7.4, seed: 2, len: 26, px: 214, py: 792, top: (h) => { for (const [x, y, k] of [[214, 900, 1], [282, 930, 1.1], [356, 918, 1], [428, 908, 0.9], [246, 1000, 1], [324, 1012, 1.1], [404, 998, 0.95]]) S.stem(h, curl(x, y, 23 * k), '#7d3f1a', { w: 5.4 }); } });
    pin(g, beard, { r: jr + (q.swing || 0) });
    if (jaw > 0.02) { const teeth = part('r.teeth', [320, 780, 520, 890], (h) => { const Q = sm([[352, 846], [410, 826], [476, 808], [484, 832], [420, 854], [362, 870]]); S.fillRows(h, Q, '#f1e6cd', { w: 6 }); S.outline(h, Q, P.ink, { w: 4 }); for (const [x, y] of [[382, 849], [408, 841], [434, 833], [460, 826]]) S.stem(h, cv([[x, y - 12], [x + 4, y + 13]]), P.ink, { w: 2.8 }); }, { shadow: 0 }); pin(g, teeth, { y: -jaw * 3 }); }
    dyedShape(g, 'r.face', RFACE, heat, 540, 930, {}, { seed: 8 });
    const L = (id, p, c = P.ink, w = 4.4) => pin(g, line('r.ln.' + id, p, c, w));
    L('fold', [[454, 776], [424, 796], [404, 822]], P.ink, 3.8); L('nos', [[495, 764], [504, 754], [515, 757]], P.ink, 5); L('ala', [[482, 720], [464, 737], [463, 760], [477, 772], [491, 765]], P.ink, 5.4); L('brg', [[458, 692], [484, 705], [506, 718]], S.lit(S.hex(dyeAt(heat, 700, 540, 930) ? P.purple : P.skin), 1.32), 5);
    L('w1', [[330, 584], [372, 578], [408, 586]], P.ink, 3.4); L('w2', [[338, 602], [376, 598], [404, 604]], P.ink, 3.4); L('chk', [[300, 742], [330, 770], [336, 806]], P.ink, 3.4);
    const tash = flow('r.tash', [[496, 798], [444, 800], [386, 812], [330, 836], [292, 880], [280, 934]], [[500, 818], [452, 832], [398, 850], [350, 876], [318, 914], [286, 940]], '#c9742f', { w: 6.6, seed: 3, px: 470, py: 806 });
    pin(g, tash, { r: (q.tash || 0) - jaw * 0.03, y: -9 - jaw * 5 });
    { const ek = dyeAt(heat, 740, 540, 930); pin(g, shape('r.ear' + ek, [[190, 716], [208, 702], [230, 714], [234, 748], [222, 784], [200, 780], [188, 750]], ek ? P.purple : P.skinD, 'rows', { w: 5.4 })); } L('earl', [[218, 722], [203, 738], [210, 764]], P.ink, 3.8);
    eye(g, 'r.eye', { x: 384, y: 678, w: 40, h: 20, open: q.open ?? 0.8, look: q.look || [0.6, 0], skin: faceCol(dyeAt(heat, 670, 540, 930)), ps: q.ps, tilt: 0.06 });
    const b = q.brow || [0, 0, 0];
    pin(g, flow('r.brow', [[314, 636], [352, 616], [404, 616], [454, 640]], [[322, 648], [358, 638], [404, 640], [452, 662]], '#8f4a1e', { w: 6.6, seed: 12, lw: 4.6, px: 386, py: 636 }), { x: b[0], y: b[1], r: b[2] });
    if (q.crown !== false) redCrown(g, q.crownAt);
    if (q.tear) tear(g, 404, 706, q.tear);
    g.restore();
  }
  const curl = (x, y, r) => { const p = []; for (let a = 0; a < 9.6; a += 0.5) { const k = r * (1 - a / 12); p.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } return cv(p); };
  function redCrown(g, q = {}) {                                           // low and broad: gold, five blunt points
    const K = part('crown.r', [118, 442, 462, 612], (h) => {
      const Q = sm([[144, 594, 1], [140, 500, 1], [186, 540, 1], [214, 480, 1], [254, 528, 1], [290, 468, 1], [328, 528, 1], [366, 480, 1], [394, 538, 1], [438, 498, 1], [436, 582, 1], [288, 566]]);
      S.fillLaid(h, Q, P.gold, { w: 6.6, ang: 1.57, bars: 0, seed: 3 }); S.satin(h, cv([[148, 578], [288, 550], [432, 566]]), 17, P.goldD, { w: 5 }); S.outline(h, Q, P.ink, { w: 6 });
      for (const [x, y] of [[140, 497], [214, 477], [290, 465], [366, 477], [438, 495]]) { S.knot(h, x, y, 10.5, P.ink); S.knot(h, x, y, 8, P.goldL); }
      for (const [x, y] of [[214, 562], [290, 550], [366, 556]]) { S.knot(h, x, y, 11, P.ink); S.knot(h, x, y, 8.4, '#2f7f86'); }
    }, { px: 290, py: 560 });
    pin(g, K, q);
  }

  // ================================================================== THE BLUE KING (right, facing left): long, thin, dry
  function blueBody(g, q = {}) {
    const robe = shape('b.robe', [[1150, 1420, 1], [1150, 1000], [1090, 916], [1000, 872], [906, 860], [836, 872], [768, 916], [706, 985], [648, 1052], [612, 1085], [604, 1420, 1]], P.blue, 'laid', { w: 9, bars: 48, tack: 40, seed: 24, barC: P.blueL, fold: (x) => 1 + 0.14 * Math.sin(x / 22), px: 930, py: 1400 });
    const col = shape('b.col', [[756, 922], [740, 850], [772, 800], [838, 806], [902, 822], [950, 868], [930, 930], [840, 946]], '#bdb5a5', 'laid', { w: 8, ang: 1.75, bars: 38, tack: 30, barC: '#dcd5c6', seed: 9, px: 930, py: 1400 });
    pin(g, robe, { x: q.x, y: q.y, r: q.lean ?? q.r }); pin(g, col, { x: q.x, y: q.y, r: q.lean ?? q.r });
  }
  function blueArm(g, q = {}) {
    const arm = shape('b.arm', [[984, 1100, 1], [962, 1026], [902, 974], [822, 980], [742, 1008], [676, 1022, 1], [672, 1100, 1]], P.blueD, 'laid', { w: 8.5, ang: -0.3, bars: 44, tack: 34, seed: 34, barC: P.blueL, px: 930, py: 1080 });
    const cuff = shape('b.cuff', [[702, 1010, 1], [664, 1016, 1], [660, 1102, 1], [706, 1102, 1]], P.wool, 'laid', { w: 7, ang: 1.6, bars: 0, px: 930, py: 1080 });
    const fist = shape('b.fist', [[672, 1040], [650, 1026], [614, 1030], [594, 1048], [592, 1078], [610, 1100], [660, 1102], [676, 1084]], P.skin, 'rows', { w: 6.4, px: 930, py: 1080, top: (h) => { for (const [a, b, c, d] of [[647, 1056, 649, 1098], [628, 1054, 629, 1099], [610, 1058, 610, 1096]]) S.stem(h, cv([[a, b], [(a + c) / 2 - 3, (b + d) / 2], [c, d]]), P.ink, { w: 4 }); S.stem(h, cv([[670, 1058], [652, 1052], [638, 1062], [646, 1076]]), P.ink, { w: 4 }); } });
    const o = { x: q.x, y: q.y, r: q.r }; pin(g, arm, o); pin(g, fist, o); pin(g, cuff, o);
  }
  const BFACE = [[676, 584], [752, 556], [824, 572], [862, 622], [872, 704], [862, 782], [856, 838], [864, 900], [886, 970], [790, 970], [778, 906], [744, 874], [702, 864], [670, 854], [658, 832], [662, 808], [646, 784], [610, 770], [574, 762], [561, 742], [574, 722], [604, 706], [630, 692], [648, 666], [644, 640], [654, 610]];
  function blueHead(g, q = {}) {
    const PX = 852, PY = 900, heat = q.heat ?? 0;
    g.save(); g.translate(PX + (q.x || 0), PY + (q.y || 0)); g.rotate(q.r || 0); if (q.s) g.scale(q.s, q.s); g.translate(-PX, -PY);
    const jaw = q.jaw || 0, jr = -jaw * 0.3;
    if (jaw > 0.02) { const cave = shape('b.cave', [[660, 826], [760, 836], [800, 856], [780, 930], [710, 956], [664, 906]], P.mouth, 'rows', { w: 6, line: 0, shadow: 0 }); pin(g, cave); }
    dyedShape(g, 'b.chin', [[660, 862], [716, 862], [790, 840], [850, 814], [866, 860], [842, 918], [782, 948], [716, 950], [672, 922]], heat, 550, 950, { r: jr }, { w: 6.4, seed: 18, px: 842, py: 830 });
    dyedShape(g, 'b.face', BFACE, heat, 550, 950, {}, { seed: 28 });
    if (jaw > 0.02) pin(g, part('b.teeth', [650, 836, 770, 880], (h) => { const Q = sm([[668, 856], [712, 864], [752, 868], [750, 884], [708, 880], [670, 870]]); S.fillRows(h, Q, '#f1e6cd', { w: 6 }); S.outline(h, Q, P.ink, { w: 3.6 }); }, { shadow: 0 }));
    const L = (id, p, c = P.ink, w = 4.2) => pin(g, line('b.ln.' + id, p, c, w));
    // silver hair, cropped, in front of the ear
    pin(g, flow('b.hair', [[806, 588], [824, 624], [830, 672], [806, 716], [796, 770]], [[858, 608], [884, 660], [886, 726], [866, 776], [830, 806]], P.iron, { w: 5.4, seed: 9, lw: 4.6, top: (h) => { for (const q0 of [[[828, 600], [850, 650], [858, 716]], [[818, 730], [812, 768], [820, 796]]]) S.stem(h, cv(q0), P.ironD, { w: 3.6 }); } }));
    { const ek = dyeAt(heat, 748, 550, 950); pin(g, shape('b.ear' + ek, [[820, 712], [840, 704], [856, 724], [852, 764], [836, 790], [818, 776], [812, 744]], ek ? P.purple : P.skinD, 'rows', { w: 5.4 })); } L('earl', [[830, 726], [844, 740], [836, 768]], P.ink, 3.8);
    L('chk', [[766, 742], [748, 790], [760, 838]], P.ink, 3.6); L('nos', [[599, 763], [609, 753], [620, 757]], P.ink, 5); L('ala', [[628, 718], [647, 734], [650, 757], [636, 769], [622, 763]], P.ink, 5); L('w1', [[684, 606], [716, 600], [752, 606]], P.ink, 3.2); L('w2', [[688, 622], [718, 617], [748, 622]], P.ink, 3.2);
    L('brg', [[634, 700], [610, 711], [588, 724]], S.lit(S.hex(dyeAt(heat, 730, 550, 950) ? P.purple : P.skin), 1.3), 4.6);
    eye(g, 'b.eye', { x: 702, y: 696, w: 35, h: 24, open: q.open ?? 0.95, look: q.look || [-0.6, 0], skin: faceCol(dyeAt(heat, 690, 550, 950)), ps: q.ps, tilt: -0.03 });
    const b = q.brow || [0, 0, 0];
    pin(g, bristle('b.brow', [[652, 668, 1], [650, 644], [678, 624], [720, 620], [756, 632], [770, 654, 1], [754, 652], [744, 664, 1], [726, 656], [712, 668, 1], [696, 660], [682, 674, 1], [668, 664]], 0.25, 13, { px: 712, py: 648 }), { x: b[0], y: b[1] - 4, r: b[2] });
    // the moustache: short, thick, straight down, like a scrubbing brush. It gives him away
    pin(g, bristle('b.tash', [[648, 786, 1], [690, 772], [736, 780], [768, 806], [776, 838, 1], [762, 834], [754, 862, 1], [742, 844], [728, 874, 1], [716, 850], [700, 880, 1], [688, 852], [670, 878, 1], [660, 850], [642, 866, 1], [632, 828], [634, 802]], 1.62, 9, { px: 742, py: 806 }), { r: q.tash || 0, y: q.tashY || 0 });
    if (q.crown !== false) blueCrown(g, q.crownAt);
    if (q.extra) q.extra(g);
    if (q.tear) tear(g, 690, 724, q.tear);
    g.restore();
  }
  function blueCrown(g, q = {}) {                                          // silver, cut like the top of a tower: four square teeth on a studded band
    const K = part('crown.b', [630, 424, 890, 614], (h) => silverCrown(h), { px: 757, py: 572 });
    pin(g, K, q);
  }
  function silverCrown(h) {
    const T = [[668, 548], [664, 478], [702, 470], [704, 502], [724, 498], [723, 460], [761, 456], [763, 494], [783, 494], [786, 458], [822, 464], [820, 502], [838, 507], [846, 476], [880, 488], [858, 556]].map((p) => [...p, 1]);
    const Q = sm([...T, [852, 592, 1], [757, 570], [666, 598, 1]]);
    S.fillLaid(h, Q, '#b9c2cf', { w: 6.4, ang: 1.5708, bars: 0, seed: 5, under: 0.66, sheen: 0.4 }); S.satin(h, cv([[668, 578], [757, 552], [852, 572]]), 16, '#8b96a6', { w: 5 }); S.outline(h, Q, P.ink, { w: 6 });
    for (const [x, y] of [[700, 566], [757, 553], [814, 562]]) { S.knot(h, x, y, 10.5, P.ink); S.knot(h, x, y, 8, '#2f577c'); }
  }
  function tear(g, x, y, k) { g.save(); g.fillStyle = '#7fb3cf'; g.strokeStyle = '#2d4f6b'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 13); g.quadraticCurveTo(x + 11, y + 3, x, y + 11); g.quadraticCurveTo(x - 11, y + 3, x, y - 13); g.translate(0, k * 40); g.fill(); g.stroke(); g.restore(); }

  function redHeart(g, q = {}) {                                           // the near hand laid on his heart
    const arm = shape('r.armh', [[70, 1104, 1], [74, 1030], [112, 976], [180, 958], [250, 972], [306, 996, 1], [292, 1066, 1], [236, 1062], [204, 1104, 1]], P.redD, 'laid', { w: 8.5, ang: 0.25, bars: 42, tack: 34, seed: 14, barC: P.redL, px: 130, py: 1080 });
    const hand = shape('r.palm', [[300, 1000], [330, 982], [372, 976], [404, 984], [410, 1000], [396, 1012], [404, 1024], [392, 1038], [356, 1050], [316, 1058], [296, 1046]], P.skin, 'rows', { w: 6.2, px: 130, py: 1080, top: (h) => { for (const [a, b, c, d] of [[352, 1000, 400, 1003], [350, 1018, 398, 1021], [346, 1034, 384, 1036]]) S.stem(h, cv([[a, b], [c, d]]), P.ink, { w: 3.8 }); S.stem(h, cv([[322, 992], [336, 972], [356, 960]]), P.ink, { w: 3.8 }); } });
    const cuff = shape('r.cuffh', [[284, 984, 1], [322, 992, 1], [310, 1074, 1], [270, 1066, 1]], P.gold, 'laid', { w: 7, ang: 1.75, bars: 0, px: 130, py: 1080 });
    const o = { x: q.x, y: q.y, r: q.r }; pin(g, arm, o); pin(g, hand, o); pin(g, cuff, o);
  }
  // the blue king on his feet, facing left like his head (flip the canvas to turn him); feet at 0,0, about 880 tall with his crown
  function blueStand(g, q = {}) {
    pin(g, shape('b.stand', [[-176, 0, 1], [-158, -250], [-136, -430], [-104, -516], [-44, -552], [44, -552], [104, -516], [136, -430], [158, -250], [176, 0, 1]], P.blue, 'laid', { w: 8.4, bars: 46, tack: 38, seed: 44, barC: P.blueL, fold: (x) => 1 + 0.16 * Math.sin(x / 17) }));
    pin(g, shape('b.hemst', [[-176, -3, 1], [-172, -40, 1], [172, -40, 1], [176, -3, 1]], '#3c6f74', 'laid', { w: 7, ang: 0, bars: 0, seed: 3 }));
    g.save(); g.translate(q.hx || 0, -516 + (q.hy || 0)); g.scale(0.66, 0.66); g.translate(-836, -940); blueHead(g, q.head || {}); g.restore();
    pin(g, shape('b.colst', [[-92, -486], [-84, -536], [-40, -548], [0, -528], [40, -548], [84, -536], [92, -486], [46, -462], [0, -454], [-46, -462]], '#3c6f74', 'laid', { w: 7, ang: 1.57, bars: 30, tack: 26, barC: '#6fa2a0', seed: 9 }));
    if (q.arms !== false) {                                                // hands folded in front of him, sleeves wide
      for (const d of [-1, 1]) pin(g, shape('b.fold' + d, [[d * 134, -408], [d * 104, -440], [d * 66, -412], [d * 34, -330], [d * 20, -300, 1], [d * 26, -246, 1], [d * 70, -232], [d * 124, -262], [d * 146, -336]], P.blueD, 'laid', { w: 7.6, ang: d * 0.5, bars: 36, tack: 30, seed: 41 + d, barC: P.blueL }));
      pin(g, shape('b.foldh', [[-32, -300], [-12, -312], [14, -308], [32, -292], [34, -268], [18, -252], [-14, -250], [-34, -266]], P.skin, 'rows', { w: 5.4, top: (h) => { for (const [x, y] of [[-14, -304], [0, -306], [14, -302]]) S.stem(h, cv([[x, y + 6], [x + 5, y + 26], [x + 2, y + 46]]), P.ink, { w: 3.2 }); } }));
    }
  }

  // ================================================================== THE INTERPRETER (between them, facing us): small, dry, very awake
  // pose: x y s, look, open, brow [dy, tilt] (tilt + = worried), one (one brow up), mouth 'flat' | 'press' | 'o' | 'a' | 'e' | 'smile' | 'grim' | 'gulp', white 0..1 (her colour gone)
  const UND = '#efe6d3';
  function herHead(g, q = {}) {
    const PX = 540, PY = 1050, W = q.white ? 1 : 0, tag = W ? 'w' : '', col = (c) => (W ? (c === P.plum ? '#b3a9a4' : UND) : c), ink = W ? '#5d5563' : P.ink;
    g.save(); g.translate(PX + (q.x || 0), PY + (q.y || 0)); g.rotate(q.r || 0); if (q.s || q.sx) g.scale((q.s || 1) * (q.sx || 1), (q.s || 1) * (q.sy || 1)); g.translate(-PX, -PY);
    const PN = Math.round(clamp(q.pale || 0) * 10), PALE = '#ece2d2', pl = lerp(856, 1084, PN / 10), dye = (c) => (PN === 0 || PN === 10 ? null : (x, y, r) => (y < pl + (r - 0.5) * 44 ? PALE : c)), sk = (c) => (PN === 10 ? PALE : col(c)), pt = tag + (PN ? 'p' + PN : '');
    const skin = sk('#cf9264'), hair = col(P.plum), LN = (id, p, c = ink, w = 4) => pin(g, line('h.' + id + tag, p, c, w));
    pin(g, shape('h.neck' + pt, [[519, 996], [561, 996], [562, 1046], [580, 1074], [500, 1074], [518, 1046]], sk(P.skinD), 'rows', { w: 5.6, ink, dye: dye(P.skinD) }));
    pin(g, shape('h.bun' + tag, sm([[540, 806], [568, 812], [580, 834], [566, 856], [540, 862], [514, 856], [500, 834], [512, 812]]), hair, 'rows', { w: 6, poly: 1, ink, top: (h) => S.stem(h, curl(540, 834, 18), W ? '#8f8580' : '#2f1826', { w: 4 }) }));
    pin(g, shape('h.cap' + tag, [[540, 846], [590, 856], [616, 896], [612, 946], [600, 966], [480, 966], [468, 946], [464, 896], [490, 856]], hair, 'rows', { w: 6, seed: 5, ink }));
    for (const s of [-1, 1]) { pin(g, shape('h.ear' + s + pt, [[540 + s * 60, 930], [540 + s * 71, 930], [540 + s * 72, 950], [540 + s * 62, 966]], sk(P.skinD), 'rows', { w: 5, lw: 4, ink, dye: dye(P.skinD) })); pin(g, part('h.ring' + s + tag, [540 + s * 67 - 14, 964, 540 + s * 67 + 14, 994], (h) => { S.knot(h, 540 + s * 67, 978, 9, ink); S.knot(h, 540 + s * 67, 978, 6.6, col(P.goldL)); }, { shadow: 0 })); }
    pin(g, shape('h.face' + pt, [[540, 870], [580, 878], [602, 912], [600, 956], [584, 994], [558, 1020], [540, 1024], [522, 1020], [496, 994], [480, 956], [478, 912], [500, 878]], skin, 'rows', { w: 5.8, seed: 8, ink, shade: (x, y, d) => 0.92 + 0.14 * d, dye: dye('#cf9264') }));
    if (q.blush) for (const s of [-1, 1]) pin(g, part('h.blush' + s, [540 + s * 36 - 22, 954, 540 + s * 36 + 22, 988], (h) => S.sew(h, S.rows(oval(540 + s * 36, 971, 15, 9, 0, 18), { w: 4.6 }), P.rose, { w: 4.6, shadow: 0.4 }), { shadow: 0 }), { a: 0.7 * q.blush });
    // hair drawn back from a middle parting, two strands that got away
    for (const s of [-1, 1]) pin(g, flow('h.hl' + s + tag, [[540 + s * 1, 856], [540 + s * 34, 862], [540 + s * 62, 888], [540 + s * 72, 930]], [[540 + s * 1, 874], [540 + s * 26, 882], [540 + s * 48, 902], [540 + s * 61, 936]], hair, { w: 5.6, seed: 6, lw: 4.6, ink }));
    LN('st1', [[486, 900], [474, 936], [480, 972], [472, 1000]], W ? '#9a908b' : P.plum, 4.6); LN('st2', [[596, 896], [608, 930], [602, 962]], W ? '#9a908b' : P.plum, 4.6);
    for (const s of [-1, 1]) eye(g, 'h.eye' + s + tag, { x: 540 + s * 30, y: 940, w: 21, h: 12.5, open: q.open ?? 0.62, look: q.look || [0, 0], skin: PN && 940 < pl ? PALE : skin, ps: q.ps, tilt: s * 0.05 });
    const b = q.brow || [0, 0];
    for (const s of [-1, 1]) pin(g, flow('h.brow' + s + tag, [[540 + s * 12, 912], [540 + s * 32, 905], [540 + s * 54, 913]], [[540 + s * 12, 920], [540 + s * 32, 914], [540 + s * 54, 916]], hair, { w: 4.4, lw: 3, seed: 4, ink, px: 540 + s * 32, py: 912 }), { y: b[0] + (q.one && s > 0 ? -q.one : 0), r: s * b[1] });
    LN('nose', [[530, 922], [533, 952], [528, 972], [538, 979], [548, 975]], W || (PN && 960 < pl) ? '#a49c98' : '#7e4a30', 4);
    mouth(g, q.mouth || 'flat', 540, 999, ink, tag);
    if (q.needle !== false) needle(g, 484, 858, 600, 808, 6);
    g.restore();
  }
  function mouth(g, m, x, y, ink = P.ink, tag = '') {
    const K = part('h.m.' + m + tag, [x - 40, y - 26, x + 40, y + 30], (h) => {
      const L = (p, w = 4.6) => S.stem(h, cv(p), ink, { w }), F = (p, c = P.mouth) => { const Q = sm(p); S.fillRows(h, Q, c, { w: 4 }); S.outline(h, Q, ink, { w: 4 }); }, lip = () => S.stem(h, cv([[x - 8, y + 10], [x, y + 11], [x + 8, y + 10]]), tag ? '#c9bfae' : '#9a5a3c', { w: 3.6 });
      if (m === 'flat') { L([[x - 16, y], [x - 4, y - 1], [x + 16, y + 1]]); lip(); }
      if (m === 'press') { L([[x - 13, y + 2], [x, y], [x + 13, y + 2]], 5.4); }
      if (m === 'gulp') { L([[x - 11, y + 2], [x - 4, y - 2], [x + 4, y + 3], [x + 11, y]]); }
      if (m === 'smile') { L([[x - 19, y - 4], [x - 8, y + 3], [x + 8, y + 3], [x + 19, y - 5]]); lip(); }
      if (m === 'grim') { F([[x - 20, y - 6], [x, y - 5], [x + 20, y - 7], [x + 17, y + 5], [x, y + 7], [x - 17, y + 5]], '#f1e6cd'); L([[x - 17, y], [x + 17, y - 0.5]], 2.8); }
      if (m === 'e') { F([[x - 16, y - 4], [x, y - 6], [x + 16, y - 4], [x + 10, y + 5], [x, y + 7], [x - 10, y + 5]]); S.satin(h, cv([[x - 10, y - 2.6], [x + 10, y - 2.6]]), 5, '#f1e6cd', { w: 3.6 }); }
      if (m === 'a') { F([[x - 13, y - 6], [x, y - 9], [x + 13, y - 6], [x + 11, y + 8], [x, y + 14], [x - 11, y + 8]]); S.satin(h, cv([[x - 8, y - 4], [x + 8, y - 4]]), 5, '#f1e6cd', { w: 3.6 }); }
      if (m === 'o') F(oval(x, y + 1, 8, 10, 0, 14));
    }, { shadow: 0 });
    pin(g, K);
  }
  function herBody(g, q = {}) { pin(g, shape('h.dress', [[424, 1140, 1], [438, 1086], [474, 1064], [506, 1052], [540, 1078], [574, 1052], [606, 1064], [642, 1086], [656, 1140, 1]], P.gold, 'laid', { w: 7.4, bars: 34, tack: 28, barC: P.goldL, seed: 5 }), q); }
  function herHands(g, q = {}) {                                           // eight fingers on the edge of the table
    for (const s of [-1, 1]) {
      const x = 540 + s * 92 + (q['x' + s] || 0), y = 1086 + (q.y || 0);
      const K = part('h.hand' + s, [540 + s * 92 - 44, 1046, 540 + s * 92 + 44, 1116], (h) => { for (let i = 0; i < 4; i++) { const fx = 540 + s * 92 + (i - 1.5) * 17, Q = sm([[fx - 8, 1070], [fx, 1062], [fx + 8, 1070], [fx + 7.5, 1100], [fx, 1107], [fx - 7.5, 1100]]); S.fillRows(h, Q, '#cd9064', { w: 5 }); S.outline(h, Q, P.ink, { w: 4.2 }); } });
      if (q[s] !== false) pin(g, K, { x: x - (540 + s * 92), y: y - 1086 });
    }
  }
  // her from the waist up, at the size she has in the day: the neck at 540,1062 like her head. arms: [left hand, right hand], in the same units
  function herBust(g, q = {}) {
    const W = q.white ? 'w' : '', col = (c) => (q.white ? '#efe6d3' : c), ink = q.white ? '#5d5563' : P.ink;
    const arm = (s) => { const a = (q.arms || [[470, 1230], [610, 1230]])[s < 0 ? 0 : 1], sh = [540 + s * 62, 1104], el = (q.elbows || [])[s < 0 ? 0 : 1] || [(sh[0] + a[0]) / 2 + s * 30, (sh[1] + a[1]) / 2 + 22], A = cv([sh, el, a]);
      pin(g, part(`hb.arm${s}${W}_${[...a, ...el].map(Math.round).join('_')}`, S.bbox(A, 40), (h) => { S.satin(h, A, (t) => 50 - 14 * t, ink, { w: 5.4, twist: 0 }); S.satin(h, A, (t) => 41 - 14 * t, col('#c98a1f'), { w: 5.6 }); const H = oval(a[0], a[1], 19, 16, 0, 22); S.fillRows(h, H, col('#cf9264'), { w: 5.2 }); S.outline(h, H, ink, { w: 4.4 }); for (const d of [-6, 1, 8]) S.stem(h, cv([[a[0] + d, a[1] + 3], [a[0] + d + 1, a[1] + 14]]), ink, { w: 3 }); })); };
    g.save(); if (q.x || q.y) g.translate(q.x || 0, q.y || 0);
    if (q.arms !== 'none') for (const s of q.back || []) arm(s);
    pin(g, shape('hb.gown' + W, [[474, 1092], [512, 1066], [568, 1066], [606, 1092], [602, 1180], [590, 1262], [612, 1420, 1], [468, 1420, 1], [490, 1262], [478, 1180]], col(P.gold), 'laid', { w: 7.6, bars: 36, tack: 30, barC: col(P.goldL), seed: 15, ink, fold: (x) => 1 + 0.1 * Math.sin(x / 10) }));
    pin(g, shape('hb.sash' + W, [[486, 1244, 1], [594, 1244, 1], [598, 1278, 1], [482, 1278, 1]], col('#2f7f86'), 'laid', { w: 5.8, ang: 0, bars: 0, ink }));
    if (q.arms !== 'none') for (const s of [-1, 1]) if (!(q.back || []).includes(s)) arm(s);
    herHead(g, { ...(q.head || {}), white: q.white }); g.restore();
  }
  // her, whole: feet at 0,0, about 520 tall, a grown woman beside a very big king
  function herStand(g, q = {}) {
    const W = q.white ? 'w' : '', col = (c) => (q.white ? '#efe6d3' : c), ink = q.white ? '#5d5563' : P.ink;
    const arm = (s) => {
      const a = (q.arms || [[-62, -196], [62, -196]])[s < 0 ? 0 : 1], sh = [s * 38, -368], el = q.elbows ? q.elbows[s < 0 ? 0 : 1] : [(sh[0] + a[0]) / 2 + s * 20, (sh[1] + a[1]) / 2 + 10], A = cv([sh, el, a]);
      pin(g, part(`h.arm${s}${W}_${[...a, ...el].map(Math.round).join('_')}`, S.bbox(A, 30), (h) => { S.satin(h, A, (t) => 34 - 8 * t, ink, { w: 4.6, twist: 0 }); S.satin(h, A, (t) => 27 - 8 * t, col('#c98a1f'), { w: 4.8 }); S.fillRows(h, oval(a[0], a[1], 12, 11, 0, 18), col('#cf9264'), { w: 4.4 }); S.outline(h, oval(a[0], a[1], 12, 11, 0, 18), ink, { w: 3.6 }); }));
    };
    if (q.back) for (const s of q.back) arm(s);
    pin(g, shape('h.gown' + W, [[-46, -372], [-20, -386], [20, -386], [46, -372], [42, -300], [34, -246], [60, -140], [92, 0, 1], [-92, 0, 1], [-60, -140], [-34, -246], [-42, -300]], col(P.gold), 'laid', { w: 6.8, bars: 34, tack: 28, barC: col(P.goldL), seed: 15, ink, fold: (x) => 1 + 0.1 * Math.sin(x / 9) }));
    pin(g, shape('h.sash' + W, [[-36, -258, 1], [36, -258, 1], [40, -234, 1], [-40, -234, 1]], col('#2f7f86'), 'laid', { w: 5.4, ang: 0, bars: 0, ink }));
    for (const s of [-1, 1]) if (!(q.back || []).includes(s)) arm(s);
    g.save(); g.translate(q.hx || 0, -378 + (q.hy || 0)); g.scale(0.66, 0.66); g.translate(-540, -1062); herHead(g, { ...(q.head || {}), white: q.white }); g.restore();
  }
  function needle(g, x0, y0, x1, y1, w = 6.5) {                            // steel, with an eye at the first end
    g.save(); g.lineCap = 'round'; const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); g.translate(x0, y0); g.rotate(a);
    const body = (d, c, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, -w * k + d); g.quadraticCurveTo(l * 0.3, -w * k + d, l, d); g.quadraticCurveTo(l * 0.3, w * k + d, 0, w * k + d); g.quadraticCurveTo(-w, d, 0, -w * k + d); g.fill(); };
    g.globalAlpha = 0.35; g.save(); g.translate(2, 5); body(0, '#1b1016', 0.62); g.restore(); g.globalAlpha = 1; body(0, '#2d2131', 0.74); body(0, '#c4ccd4', 0.46); g.fillStyle = '#fff'; g.globalAlpha = 0.8; g.fillRect(w * 2.4, -w * 0.26, l * 0.55, w * 0.18); g.globalAlpha = 1;
    g.fillStyle = '#2d2131'; g.beginPath(); g.ellipse(w * 1.5, 0, w * 0.95, w * 0.2, 0, 0, S.TAU); g.fill(); g.restore();
  }

  window.CAST = { silverCrown, bristle, P, shape, flow, line, eye, redBody, redArm, redHead, redCrown, redHeart, blueStand, herStand, herBust, blueBody, blueArm, blueHead, blueCrown, herHead, herBody, herHands, needle, tear, dyedShape, curl };
})();
