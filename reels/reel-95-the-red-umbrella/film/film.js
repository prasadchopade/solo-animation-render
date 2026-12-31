// Reel 95. Ink on paper, and two culprits in colour: the red umbrella and the ginger cat.
// Every shot is a function of t, keyed to the lines (film/timing.js), so a new voice moves the picture with it.
(() => {
  const { scene, mulberry32, lerp, clamp } = C, P = window.PAINT, { mix } = P, { N, sh, poly, curve, head, bust, arm, HAIRC } = window.FIG, NT = window.NIGHT, { INK } = NT, { umb } = window.UMB, B = window.BODY, Z = window.SETS;
  C.fonts = ['800 condensed 150px Brico', '600 condensed 40px Brico'];
  const TM = window.TIMING, L = TM.lines, Wd = TM.words, END = TM.end;
  const ez = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }, lin = (a, b, x) => clamp((x - a) / (b - a)), eo = (a, b, x) => 1 - Math.pow(1 - clamp((x - a) / (b - a)), 3), back = (a, b, x) => { const u = clamp((x - a) / (b - a)) - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
  const type = (g, s, x, y, size, col, o = {}) => { g.save(); g.font = `800 condensed ${size}px Brico`; g.letterSpacing = (o.ls ?? -0.012 * size) + 'px'; g.fillStyle = col; g.textAlign = o.align || 'center'; g.translate(x, y); g.rotate((o.r || 0) * Math.PI / 180); g.fillText(s, 0, 0); g.restore(); };

  const words = (g, t, list, x, y, size, col, o = {}) => { g.save(); g.font = `800 condensed ${size}px Brico`; g.letterSpacing = (-0.012 * size) + 'px'; const sp = size * .2, w = list.map((q) => g.measureText(q[0]).width), W0 = w.reduce((a, b) => a + b, 0) + sp * (list.length - 1); g.translate(x, y); g.rotate((o.r ?? -1.5) * Math.PI / 180); g.fillStyle = col; g.textAlign = 'left'; let a = -W0 / 2; list.forEach((q, i) => { if (t > q[1] - .06) g.fillText(q[0], a, 0); a += w[i] + sp; }); g.restore(); };
  const LIPS = window.LIPS || [], SHAPE = { A: [.78, 1], E: [.52, 1.1], I: [.34, 1.25], O: [.62, .74], U: [.34, .6], M: [0, 1], F: [.12, 1], S: [.18, 1.1], T: [.3, 1] };
  const lipAt = (t) => { for (const [a, b, c] of LIPS) if (t >= a && t < b) return SHAPE[c] || [0, 1]; return [0, 1]; }, lip = (t) => { let o = 0, w = 0; for (const d of [-.034, -.012, .012, .034]) { const q = lipAt(t + d); o += q[0] / 4; w += q[1] / 4; } return { open: o, mw: w }; };
  // ------------------------------------------------------------------ the clock of the film
  const A = { un: L.fault[1] - .3, geese: L.geese[0] - .12, bird: L.bird[0] - .03, turn: L.umb[0] - .06, roofs: L.second[0] - .1, step: L.second[1] - .95, what: L.second[1] + .04, over: Wd.over[0] - .02, sleep: L.over[1] + .02, back: L.over[1] + .57, photo: L.back[1] - .03, gone: L.andno[1], didnt: L.didnt[0] - .06, hall: L.didnt[1] + .1, land: L.six[0] - .98, bench: L.six[0] - .03, dawn: L.missed[0] - .22, keith: L.keith[0] - .2, pop: L.mom[0] - .12, chair: Wd.cat[3] - .08, door: Wd.cat[7] - .08, shoes: L.before[0] - .08, him: Wd.before[5] - .04, ears: Wd.before[5] + .7, tell: L.tell[0] - .26, click: L.tell[1] + .08 };
  // rain has its own clock: it runs up until the umbrella is back in her hand, hangs, and falls
  const R0 = L.second[1] - .62, rt = (t) => { const a = R0, b = a + .2, c = b + .28, d = c + .25; if (t < a) return -t; if (t < b) return -a - ((t - a) - (t - a) * (t - a) / (2 * (b - a))); const m = -a - (b - a) / 2; return t < c ? m : t < d ? m + (t - c) * (t - c) / (2 * (d - c)) : m + (d - c) / 2 + (t - d); };
  const rain = (g, t, o) => NT.rain(g, rt(t), 1, { v: Math.min(1, Math.abs(rt(t + .01) - rt(t - .01)) / .02), ...o });

  // somebody going out like a misprint: they break up into the screen, and the dots give out
  let GH = null; const ghost = (g, k, box, draw) => {
    if (k <= 0) return draw(g); if (k >= 1) return; if (!GH) { GH = P.mk(1080, 1920); GH.g = P.ctx(GH); } const q = GH.g, [x0, y0, x1, y1] = box, st = 15; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 1080, 1920); draw(q);
    q.globalCompositeOperation = 'destination-in'; q.fillStyle = '#000'; q.beginPath(); const ca = Math.cos(.38), sa = Math.sin(.38), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2 / st) + 1; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = cx + (i * ca - j * sa) * st, y = cy + (i * sa + j * ca) * st, u = clamp(1.25 * (1 - k) - .25 * (y1 - y) / (y1 - y0) * (k > 0 ? 1 : 0)), r = st * .78 * u; if (r < .6) continue; q.moveTo(x + r, y); q.arc(x, y, r, 0, 7); } q.fill(); q.globalCompositeOperation = 'source-over'; g.drawImage(GH, 0, 0);
  };

  // ------------------------------------------------------------------ the family. Twenty here and three in the lamp. They have the cat's face; only Grandma and Uncle Ray are smiling.
  const D = { eyes: 'lid', mouth: 'flat' };
  const CROWD = [
    { ...D, x: 62, y: 868, hair: 'waves', hairC: 'brown', skin: N.skinB, glasses: true, top: N.petrol, yaw: .4, w: 46, h: 62, nose: 1.4, r: -3 },
    { ...D, id: 'mom', x: 176, y: 850, hair: 'long', hairC: 'auburn', skin: N.skinB, top: N.teal, yaw: .3, w: 38, h: 70, jaw: .6, look: [.3, .1], knit: 1 },
    { id: 'ray', x: 300, y: 884, s: 1.06, hair: 'side', hairC: 'dark', skin: N.skinA, top: N.slate, tache: 'dark', mouth: 'grin', eyes: 'squint', yaw: .1, w: 47, jaw: .95, r: -9, ears: 2.2, nose: 1.7 },
    { ...D, x: 566, y: 846, s: .8, hair: 'pony', hairC: 'fair', skin: N.skinA, top: N.petrol, yaw: 0, w: 37, h: 70, jaw: .6, eyes: 'shut' },
    { ...D, x: 846, y: 852, s: .98, hair: 'none', beard: 'grey', skin: N.skinC, top: N.teal, yaw: -.2, w: 52, h: 62, jaw: .98, ears: 1.2, nose: 1.6, knit: -1.2, brow: -3 },
    { ...D, x: 940, y: 846, s: .92, hair: 'afro', skin: N.skinD, top: N.petrol, yaw: -.3, w: 38, h: 70, jaw: .62, look: [-.8, 0] },
    { ...D, x: 1032, y: 868, s: .96, hair: 'quiff', hairC: 'brown', skin: N.skinA, top: N.wine, yaw: -.4, w: 38, h: 80, jaw: .7, nose: 2, ears: 2.4 },
    { ...D, x: 416, y: 842, s: .74, hair: 'crop', hairC: 'grey', skin: N.skinB, top: N.wine, yaw: .1, w: 48, h: 58, jaw: .95, old: true, glasses: true },
    { ...D, x: 48, y: 1010, s: .96, hair: 'crop', hairC: 'ink', skin: N.skinA, top: N.petrol, yaw: .5, w: 39, h: 78, look: [1, -.6], row: 1, r: 5, ears: 2.3 },
    { ...D, x: 236, y: 1012, s: .9, hair: 'afro', hairC: 'ink', skin: N.skinC, top: N.teal, yaw: .3, w: 42, h: 60, row: 1, eyes: 'open', look: [1, .6] },
    { ...D, x: 860, y: 1002, s: .92, hair: 'side', hairC: 'ink', skin: N.skinB, glasses: true, top: N.slate, collar: true, yaw: -.3, w: 40, h: 72, jaw: .74, row: 1, ears: 2.2 },
    { ...D, x: 974, y: 1012, s: .88, hair: 'long', hairC: 'ink', skin: N.skinC, top: N.petrol, yaw: -.4, w: 38, h: 66, jaw: .6, row: 1, eyes: 'open', look: [-.6, -.8] },
    { ...D, x: 1052, y: 1096, s: .96, hair: 'sides', hairC: 'dark', skin: N.skinB, top: N.teal, yaw: -.5, w: 50, h: 60, jaw: 1.02, nose: 1.8, row: 1, brow: 3, ears: 2.4 },
    { ...D, kid: true, x: 56, y: 1188, s: .82, hair: 'plaits', hairC: 'auburn', skin: N.skinA, top: N.teal, yaw: .3, w: 45, h: 56, jaw: .7, eyes: 'open', row: 2 },
    { ...D, kid: true, x: 262, y: 1138, s: .74, hair: 'plaits', hairC: 'auburn', skin: N.skinA, top: N.teal, yaw: .3, w: 45, h: 56, jaw: .7, eyes: 'open', row: 2.1 },
    { ...D, kid: true, x: 872, y: 1142, s: .82, hair: 'crop', hairC: 'fair', skin: N.skinA, top: N.petrol, yaw: -.3, w: 44, h: 56, jaw: .74, ears: 2.6, eyes: 'open', look: [-.5, .5], row: 2 },
    { ...D, x: 978, y: 1196, s: .84, hair: 'bob', hairC: 'dark', skin: N.skinB, top: N.wine, yaw: -.4, w: 41, h: 58, row: 2.1, knit: 1.2 },
    { ...D, kid: true, x: 1052, y: 1300, s: .8, hair: 'fuzz', hairC: 'ink', skin: N.skinD, glasses: true, top: N.teal, yaw: -.4, w: 44, h: 55, jaw: .74, eyes: 'open', row: 2.2, ears: 2.2 },
    { kid: true, x: 884, y: 1300, s: .78, hair: 'fuzz', hairC: 'brown', skin: N.skinB, top: N.petrol, yaw: -.1, w: 47, h: 48, jaw: .84, ears: 2.5, eyes: 'open', look: [.1, 1.2], mouth: 'o', open: .3, brow: 6, r: 4, row: 2.4 },
    { ...D, kid: true, x: 42, y: 1330, s: .8, hair: 'bun', hairC: 'ink', skin: N.skinC, top: N.wine, yaw: .4, w: 45, h: 54, jaw: .7, eyes: 'open', look: [.6, 0], row: 2.3 },
  ].map((p, i) => ({ ...p, i }));
  const MOM = 1, RAY = 2;
  // un-growing. First the grey goes, and the wrinkles, the beards and the glasses; then they shrink into the child they were, with a child's
  // big head and a child's hair; then, about one year old, they drop out of the picture
  const KIDHAIR = { waves: 'plaits', long: 'plaits', pony: 'pony', bob: 'bob', bun: 'bun', afro: 'afro', crop: 'crop', side: 'crop', quiff: 'crop', sides: 'crop', none: 'crop', fuzz: 'fuzz', plaits: 'plaits' }, DARK = '#1b2127';
  const younger = (p, k) => { if (k <= 0) return p; const was = !!p.kid, s0 = p.s ?? 1, a = was ? 1 : clamp(k / .28), c = was ? clamp(k / .55) : ez(.2, .68, k), d = Math.pow(clamp((k - .76) / .24), 2), sc = was ? lerp(1, .7, c) : lerp(1, .64, c), hy = was ? lerp(1, .66, c) : lerp(1, .42, c), dk = (n) => (n === 'grey' || n === 'white' ? mix(HAIRC[n], DARK, a) : n), bald = p.hair === 'none' || p.hair === 'sides';
    return { ...p, kid: was ? 1 : c, s: s0 * sc, y: 1720 - (1720 - p.y) * hy + 700 * d, w: lerp(p.w || 43, 46, c), h: lerp(p.h || 67, 55, c), jaw: lerp(p.jaw || .72, .74, c), hair: was ? (c > .7 ? 'fuzz' : p.hair) : d > 0 ? 'fuzz' : c > .42 ? KIDHAIR[p.hair] : bald && a > .55 ? 'crop' : p.hair, hairC: bald && !was ? mix(HAIRC.grey, DARK, a) : dk(p.hairC), beard: p.beard && a < .75 ? mix(HAIRC[p.beard], DARK, a) : null, tache: c > .25 ? null : p.tache, glasses: c > .4 ? false : p.glasses, old: a > .4 ? false : p.old,
      nose: lerp(p.nose ?? 1, .5, c), eyes: c > .35 ? 'open' : p.eyes === 'shut' ? 'lid' : p.eyes, mouth: d > 0 ? 'o' : p.mouth === 'grin' ? 'grin' : 'flat', open: .45, brow: lerp(p.brow || 0, d > 0 ? 7 : 1, c), knit: lerp(p.knit || 0, .6, c), collar: c > .5 ? false : p.collar }; };
  const CAT = [566, 1290], GX = 903;

  const tag = (g, s, x, y, size, r = 0) => type(g, s, x, y, size, N.cream, { r });
  function herself(g, o = {}) { // the girl who's telling you
    const s = 1.36; g.save(); g.translate(o.x ?? 150, o.y ?? 1330); g.rotate((o.r ?? -5.7) * Math.PI / 180); g.scale(s * (o.k ?? 1), s * (o.k ?? 1));
    bust(g, { x: 0, y: 0, hair: 'bob', hairC: 'ink', skin: N.skinA, eyes: o.eyes || 'open', look: o.look || [.05, .05], mouth: o.mouth || 'talk', open: o.open ?? .3, mw: o.mw ?? 1, mouthX: 5, yaw: o.yaw ?? .1, top: '#25343d', ears: 0, brow: o.brow ?? 7, knit: -.4, sw: 82, w: 41, neck: false, kid: o.kid || 0, r: o.hr || 0 });
    g.fillStyle = '#25343d'; poly(g, [[-25, 66], [0, 62], [0, 110], [-28, 104]]); g.fill(); g.fillStyle = sh('#25343d', .5); poly(g, [[0, 62], [26, 66], [29, 104], [0, 110]]); g.fill();
    if ((o.drop || 0) < 1) { const d = o.drop || 0; arm(g, [72, 190], [120 - 10 * d, 226 + 60 * d], [57 + 20 * d, 104 + 230 * d], [50, 44, 34], '#3b4f5b', { dark: .5 }); g.save(); g.translate(20 * d, 230 * d); B.cupHand(g, N.skinA, { r: (o.cup || 0) + 30 * d }); g.restore(); } g.restore();
  }

  /**
   * The photo. o: young(i) gone(i) pop(i) 0..1 per person · glare 0..1 (their eyes go to the cat) · couple, canopy, picture: 0 | 1 · girl {...} | null · grandpa {...} · goose {...}
   */
  function family(g, t, S, o = {}) {
    const gone = o.gone || (() => 0), young = o.young || (() => 0), pop = o.pop || (() => 1), glare = o.glare || 0;
    g.drawImage(S.garden, 0, 0); if (o.under) o.under(g); if (o.bench) Z.bench(g, 1420, { x0: 330, x1: 800, floor: 1900, k: .25 });
    const blink = (i, e) => (e !== 'squint' && ((t + 1.37 * i) % (2.3 + .37 * (i % 5))) < .1 ? 'shut' : e);
    const person = (p) => { const G = gone(p.i), Y = young(p.i), q0 = pop(p.i); if (G >= 1 || Y >= 1 || q0 <= 0) return; let q = younger(p, Y); q = { ...q, y: q.y + 1.7 * Math.sin(t * 2.1 + p.i * 1.9), r: (q.r || 0) + .7 * Math.sin(t * 1.3 + p.i * 2.6), eyes: blink(p.i, q.eyes) }; if (q0 < 1 || q0 > 1) q = { ...q, y: q.y + (1 - q0) * 230 };
      if (glare && p.i !== RAY) { const dx = CAT[0] - q.x, dy = CAT[1] - q.y, l = Math.hypot(dx, dy), b = q.look || [0, 0], sd = Math.sign(dx), G2 = clamp(glare * 1.0); q = { ...q, eyes: q.eyes === 'shut' ? (glare > .4 ? 'lid' : 'shut') : q.eyes, look: [lerp(b[0], dx / l * 1.2, G2), lerp(b[1], dy / l * .95, G2)], yaw: lerp(q.yaw || 0, sd * 1.15, G2), r: lerp(q.r || 0, sd * 9, G2), x: q.x + sd * 10 * G2, y: q.y + 6 * G2, brow: (q.brow || 0) - 4 * G2, knit: lerp(q.knit || 0, 1.7, G2) }; }
      if (o.turn) { const u = o.turn(p.i); if (u) q = { ...q, ...u }; }
      const r = Math.floor(p.row || 0), nm = o.names && o.names(p.i), d = (c) => { bust(c, { ...q, bh: Math.max(420, (1780 - q.y) / (q.s ?? 1)), bodyShade: [.3, .2, .08][r], shade: [.3, .2, .08][r] * (1 - (o.lit ? o.lit(p.i) : 0)) }); if (nm && !o.canopy) tag(c, nm.join(' '), p.x + (p.i === RAY ? 10 : 0), p.y - 100 * (p.s ?? 1), 58, -2); else if (nm) nm.forEach((w, j) => tag(c, w, p.x - (nm.length > 1 ? 6 : 4), q.y + (p.s ?? 1) * 152 + j * 46, 52, -2)); }; G > 0 ? ghost(g, G, [q.x - 130, q.y - 150, q.x + 130, 1710], d) : d(g); };
    const by = (k) => CROWD.filter((c) => Math.floor(c.row || 0) === k).sort((a, b) => (a.row || 0) - (b.row || 0)); for (const k of [0, 1, 2]) for (const p of by(k)) person(p);
    if (o.couple !== 0) { const pic = o.pic || 0, d = (g) => {
      // the shaft, and the hand that's held it since 1966
      g.lineCap = 'round'; if (o.canopy !== 0) shaft(g, 762, 1120);
      bust(g, { x: 654, y: 896, s: 1.14, r: 3, hair: 'sides', hairC: 'white', skin: N.skinA, ears: 2.6, nose: 2.1, eyes: 'open', look: [.15, .1], mouth: 'flat', yaw: -.05, old: true, top: '#1a252d', collar: true, w: 40, h: 72, browC: '#d8cfbc', brow: 5, knit: -1, sw: 104, ...(o.grandpa || {}) });
      arm(g, [744, 1040], [838, 1118], [770, 960], [60, 50, 38], '#3b4f5b', { dark: .5 }); NT.fist(g, 759, 930, 1.2, -4, N.skinA);
      bust(g, { x: 474, y: 904, s: 1.14, r: -4, hair: 'bun', hairC: 'white', skin: N.skinB, glasses: true, eyes: 'squint', mouth: 'grin', yaw: .1, old: true, top: '#33454f', w: 41, sw: 108, browC: '#cfc4ae', ...(o.grandma || {}) });
      NT.stripes(g, [[392, 986], [420, 1018], [474, 1032], [530, 1018], [562, 984]], 52, 7, { dark: .6 });
      if (pic < 1) { g.save(); g.translate(0, 900 * pic * pic); arm(g, [372, 1050], [286, 1230], [318, 1398], [62, 54, 42], '#4a606b', { dark: .5 }); arm(g, [596, 1060], [846, 1196], [826, 1384], [62, 56, 46], '#4a606b', { dark: .32 }); { const k = o.catOut || 0; NT.portrait(g, { x: 566, y: 1350, s: 1.58, r: 1.5 - 1.1 * Math.sin(Math.min(1, k * 1.98) * 3.14), out: k, wag: .11 * Math.sin(t * 9) }); }
        for (const [x, y, f] of [[330, 1408, 1], [804, 1396, -1]]) { g.save(); g.translate(x, y); g.scale(f * 1.12, 1.12); const sk = f > 0 ? N.skinB : mix(N.skinB, '#171a1f', .28), dk = mix(sk, '#241f1f', .55); g.lineCap = 'round'; g.fillStyle = sk; g.beginPath(); g.ellipse(-12, 0, 15, 29, 0, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { const l = [20, 26, 25, 17][i]; g.strokeStyle = i === 3 ? mix(sk, '#241f1f', .24) : sk; g.lineWidth = 12.4; g.beginPath(); g.moveTo(-10, i * 14 - 21); g.lineTo(l, i * 14 - 19 + i * .8); g.stroke(); g.strokeStyle = dk; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-8, i * 14 - 14.2); g.lineTo(l + 2, i * 14 - 12.6 + i * .8); g.stroke(); } g.restore(); } g.restore(); } };
      o.coupleGone ? ghost(g, o.coupleGone, [250, 740, 900, 1700], d) : d(g); }
    // a goose. Nobody mentions it
    if (o.goose !== null) NT.neck(g, { x: GX, y: 1606, s: 1.12, h: 190, dir: -1, body: '#74868d', rim: N.cream, rw: 74, ox: 13, oy: 16, eye: INK, ...(o.goose || {}) });
    if (o.girl !== null) { const d = (g) => herself(g, o.girl || {}); o.girlGone ? ghost(g, o.girlGone, [20, 1130, 420, 1700], d) : d(g); }
    const wy = o.wall || 0; g.fillStyle = N.night; g.fillRect(-400, 1640 + wy, 1880, 900); g.drawImage(S.edge, -40, 1622 + wy);
    if (o.mid) o.mid(g);
    if (o.canopy !== 0) { const d = (g) => g.drawImage(NT.canopy(), -80, -78); o.canopyGone ? ghost(g, o.canopyGone, [0, 0, 1080, 840], d) : d(g); }
  }
  function shaft(g, x, y) { g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(752, 740); g.lineTo(x, y); g.stroke(); g.strokeStyle = N.cream; g.lineWidth = 6; g.beginPath(); g.moveTo(747, 740); g.lineTo(x - 5, y); g.stroke(); }
  const headline = (g) => { type(g, 'None of them', 520, 390, 156, N.cream, { r: -1.5 }); type(g, 'would exist', 512, 522, 156, N.cream, { r: -1.5 }); type(g, 'without this cat.', 512, 653, 142, N.cream, { r: -1.5 }); };

  // ------------------------------------------------------------------ 1966, the platform. The same two, sixty years ago, at the two ends of a bench
  const HX = 772, SY = 1299, SS = .86;
  const flap = (s, k, t) => { if (k >= 1) return s; let o = ''; const A0 = 'ABCDEFGHKLMNPRSTUXZ2345789'; for (let i = 0; i < s.length; i++) o += k > (i + 1) / (s.length + 1) ? s[i] : A0[(Math.floor(t * 30) * 7 + i * 11) % A0.length]; return o; };      // letters turning over until each one's right
  function station(g, t, S, o = {}) {
    const day = o.day || 0; g.drawImage(S.plat0, 0, 0); if (day > 0) { g.save(); g.globalAlpha = Math.min(1, day); g.drawImage(S.plat1, 0, 0); g.restore(); }
    if (o.train != null) Z.train(g, o.train, 1392, { body: day > .5 ? '#33454f' : '#17242c', people: false });
    if (o.sky) o.sky(g); Z.board(g, ...(o.board || ['LAST TRAIN', 'GONE']), { day }); Z.clock(g, 812, 440, 92, o.hour ?? 9.7, { sweep: o.sweep || 0 });
    Z.bench(g, SY, { k: day * .35 }); const hx = o.herX ?? 236, mx = o.hisX ?? HX; Z.suitcase(g, 94, 1529, .82);
    if (o.umb !== false) { const u = o.umb || {}; umb(g, { x: mx + 42, y: 690, s: 325, A: [.13, .99, .05], pole: 1.2, Q: [-1, 0, 0], ...u }); if (u.text !== false) type(g, u.text || '1966', (u.x ?? mx + 42) + 14, (u.y ?? 690) + 134, 106, N.cream, { r: -5 }); }
    const br = Math.sin(t * 2.4);
    B.sit(g, { who: 'her', x: hx, y: SY, s: SS, lean: 1.5 * br, armL: { e: [-118, -200], h: [-46, -72], hand: 'rest', r: 14 }, armR: { e: [112, -196], h: [44, -66], hand: 'rest', r: 166, hflip: false }, ...(o.her || {}) });
    B.sit(g, { who: 'him', x: mx, y: SY, s: SS, lean: -1.5 * Math.sin(t * 2.1 + 1), armL: { e: [-122, -190], h: [-58, -64], hand: 'rest', r: 12 }, armR: { e: [142, -196], h: [100, -300], hand: 'fist', r: -7 }, ...(o.him || {}) });
    if (o.goose !== null) B.goose(g, { x: 500, y: 1529, s: .82, ...(o.goose || {}) });
    if (day < 1) rain(g, t, { n: 150, light: (x, y) => (1 - day) * (y < 1450 ? .8 : .3) * (y < 230 ? 0 : 1) });
  }

  function shotOpen(g, t, S) {
    const u = t - A.un, k = Math.max(0, u), glare = u < 0 ? ez(Wd.fault[4] - .05, Wd.fault[4] + .2, t) : 1, blink = (a) => t > a && t < a + .1;
    if (u >= 1.42) { const z = 1 + .055 * ez(1.42, A.geese - A.un, u); g.save(); g.translate(520, 1120); g.scale(z, z); g.translate(-520, -1120); station(g, t, S, { hour: 9.7 - (t - A.un) * 1.5, sweep: .9, her: { face: { look: [lerp(-.8, 1, ez(1.95, 2.1, u)), .1], yaw: lerp(-.4, .35, ez(1.95, 2.15, u)), eyes: u > 1.72 && u < 1.8 ? 'shut' : 'open' } }, him: { face: { look: [lerp(.7, -1, ez(2.42, 2.55, u)), -.1], yaw: lerp(.4, -.2, ez(2.42, 2.58, u)), eyes: u > 2.2 && u < 2.28 ? 'shut' : 'open' } }, goose: { look: 5 * Math.sin(t * 3), neck: [34 + 5 * Math.sin(t * 2.2), -190] } }); g.restore(); return; }
    // everyone but the two of them goes back to being nobody: the youngest first
    const kd = (i) => !!CROWD[i].kid, ord = (i) => (kd(i) ? [13, 15, 17, 19, 14, 18].indexOf(i) * .045 : .05 + [16, 9, 11, 8, 10, 12, 5, 0, 6, 3, 7, 4, 1, 2].indexOf(i) * .026), Y = (i) => { const v = u < 0 ? 0 : clamp((u - ord(i)) / (kd(i) ? .42 : .6)); return BEHIND.has(i) && v > .5 ? 1 : v; };
    const mo = lip(t), lean = eo(0, .55, t), gk = clamp(k / .34);
    const girl = gk >= 1 ? null : { x: 146 + 62 * lean, y: 1720 - 390 * lerp(1, .5, gk) - 34 * lean + 420 * Math.pow(clamp((gk - .6) / .4), 2), k: (.96 + .3 * lean) * lerp(1, .5, gk), ...mo, cup: -1.5 + 4 * mo.open, kid: gk, look: [.05, .05], eyes: blink(.86) ? 'shut' : 'open' };
    const m = ez(.72, 1.34, k), z = 1 + .012 * Math.min(t, A.un) * (1 - m), cr = ez(.7, 1.36, k), year = String(Math.round(2026 - 60 * ez(0, 1.1, k)));
    g.save(); g.translate(540, 1100); g.scale(z, z); g.translate(-540, -1100);
    // the garden goes, the platform comes; the bench was always there
    family(g, t, S, { young: Y, glare, couple: u < 0 ? 1 : 0, canopy: cr > 0 ? 0 : 1, girl: null, goose: null, wall: 330 * ez(.94, 1.22, k), bench: false, mid: u >= 0 && cr <= 0 ? (g) => shaft(g, 769, 1122) : null,
      grandpa: { look: [lerp(.15, 1, glare), lerp(.1, -.25, glare)] },
      under: u < 0 ? null : (g) => { const a = ez(.6, 1.05, k); if (a > 0) { g.save(); g.globalAlpha = a; g.drawImage(S.plat0, 0, 0); g.restore(); } const d = 460 * (1 - back(.96, 1.3, k)); if (k > .94) { g.save(); g.translate(0, -d); Z.board(g, 'LAST TRAIN', 'GONE'); Z.clock(g, 812, 440, 92, 9.7 - k * 1.5, { sweep: .9 }); g.restore(); } Z.bench(g, lerp(1420, SY, m), { x0: lerp(330, 100, m), x1: lerp(800, 980, m), floor: lerp(1900, 1531, m), k: .2 * (1 - m) }); if (k > .94) Z.suitcase(g, lerp(-170, 94, back(.96, 1.3, k)), 1529, .82); } });
    if (u >= 0) {
      const yg = ez(.42, 1.0, k), mc = (a, b) => mix(a, b, yg), old = yg < .4, z2 = lerp(1.14, SS, m), y2 = lerp(1419, SY, m), ps = clamp(k / .34);
      { const fx = lerp(654, HX, m) + 100 * z2, fy = y2 + lerp(-418, -300, m) * z2, X = lerp(560, HX + 42, cr), Y0 = lerp(-190, 690, cr), sz = lerp(1544, 325, cr), dx = fx - X, dy = fy - Y0, l = Math.hypot(dx, dy); if (cr > 0) umb(g, { x: X, y: Y0, s: sz, A: [dx / l, dy / l, .05], pole: l / sz + .11, pw: lerp(.0097, .034, cr), crook: cr > .85, hem: lerp(.12, .62, clamp(cr * 1.4)), Q: [-1, 0, 0] }); const cf = 1 - lin(.7, .9, k); if (cr > 0 && cf > 0) { const q = sz / 1544; g.save(); g.globalAlpha = cf; g.translate(X, Y0); g.scale(q, q); g.translate(-560, 190); g.drawImage(NT.canopy(), -80, -78); g.restore(); } }
      B.sit(g, { who: 'her', x: lerp(474, 236, m), y: y2, s: z2, face: { hairC: mc('#f0e7d4', '#1b2127'), old, browC: mc('#cfc4ae', '#1b2127'), top: mc('#33454f', '#22323c'), eyes: k < .8 ? 'squint' : 'open', mouth: k < .8 ? 'grin' : 'flat', r: lerp(-4, 0, m), w: 41, look: [-.8 * m, .1], yaw: lerp(.1, -.4, m), sw: lerp(100, 80, m) }, armL: { e: [-118, -200], h: [-46, -72], hand: 'rest', r: 14 }, armR: { e: [112, -196], h: [44, -66], hand: 'rest', r: 166 } });
      B.sit(g, { who: 'him', x: lerp(654, HX, m), y: y2, s: z2, face: { hair: old ? 'sides' : 'side', hairC: mc('#f0e7d4', '#1b2127'), browC: mc('#d8cfbc', '#1b2127'), old, top: mc('#1a252d', '#33454f'), look: [lerp(1, .7, m), -.2], yaw: lerp(-.05, .4, m), brow: lerp(5, 2, m), knit: lerp(-1, -.4, m), r: lerp(3, 0, m), sw: lerp(102, 94, m) }, armL: { e: [-122, -190], h: [-58, -64], hand: 'rest', r: 12 }, armR: { e: [lerp(160, 142, m), lerp(-270, -196, m)], h: [lerp(100, 100, m), lerp(-418, -300, m)], hand: 'fist', r: -7 } });
      if (ps < 1) { g.save(); g.translate(0, 760 * ps * ps); NT.portrait(g, { x: 566, y: 1350, s: 1.58, r: 1.5 + 5 * ps }); g.restore(); }
      
    }
    if (k > .9) { const w = ez(.94, 1.4, k); B.goose(g, { x: lerp(GX - 28, 500, w), y: lerp(1700, 1529, w), s: lerp(1.08, .82, w), look: 0, run: w > .02 && w < .98 ? (1 - (t * 3.2) % 1) : null, neck: [34, -190] }); }      // the same goose, sixty years younger, walking backwards
    else NT.neck(g, { x: GX, y: 1606, s: 1.12, h: 190, dir: -1, body: '#74868d', rim: N.cream, rw: 74, ox: 13, oy: 16, eye: INK, bend: .12 * Math.sin(t * 2.2) });
    if (girl) herself(g, girl); const wy = 330 * ez(.94, 1.22, k); if (wy < 320) { g.fillStyle = N.night; g.fillRect(0, 1640 + wy, 1080, 290); g.drawImage(S.edge, -40, 1622 + wy); }
    if (k > .7) rain(g, t, { n: 150, light: (x, y) => ez(.7, 1.2, k) * (y < 1450 ? .8 : .3) * (y < 230 ? 0 : 1) });
    g.restore(); if (u < 0) headline(g); else type(g, year, lerp(516, HX + 56, cr), lerp(600, 824, cr), lerp(330, 106, cr), N.cream, { r: lerp(-1.5, -5, cr), ls: lerp(-6, -1.3, cr) });
  }

  // ------------------------------------------------------------------ forty geese, against the headlamps
  const FLOCK = (() => {
    const r = mulberry32(71), rows = [[1240, 9, .5, 520], [1322, 8, .62, 560], [1424, 7, .78, 600], [1550, 6, .98, 640], [1706, 5, 1.26, 700], [1900, 3, 1.72, 560], [2150, 2, 2.5, 420]], out = [];
    rows.forEach(([y, n, s, half], j) => { for (let i = 0; i < n; i++) { const u = (i + .5) / n; out.push({ x: 540 + (u * 2 - 1) * half + (r() - .5) * 46 * s, y: y + ((i + j) % 2 ? 16 : -14) * s, s, h: 170 + r() * 70, bend: (r() - .5) * .8, dir: r() < .5 ? -1 : 1, beak: r() < .35 ? .5 + r() * .5 : 0, j, body: mix('#5b6f79', '#0e171c', Math.min(1, Math.pow(j / 5, .8))), rim: mix(N.cream, '#fffaf0', .4), rw: 15 - j * .5 }); } });
    out[37].x -= 96; out[37].dir = -1; out[37].h = 236; out[36].h = 214;      // no goose behind another's head
    return out;
  })();
  function bus(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const shell = () => { g.beginPath(); g.moveTo(-230, 0); g.lineTo(-236, -330); g.quadraticCurveTo(-232, -470, -150, -486); g.lineTo(150, -486); g.quadraticCurveTo(232, -470, 236, -330); g.lineTo(230, 0); g.closePath(); };
    if (o.part !== 'glass') { shell(); g.fillStyle = '#22333d'; g.fill(); g.save(); shell(); g.clip(); g.fillStyle = '#3c505b'; g.fillRect(-240, -500, 70, 520); g.fillStyle = '#152128'; g.fillRect(150, -500, 100, 520); g.fillStyle = '#768990'; g.fillRect(-240, -500, 480, 9); g.fillRect(-240, -226, 480, 6); g.restore(); } if (o.part === 'body') { g.restore(); return; }
    const pane = (k) => { g.beginPath(); g.moveTo(k * 204, -250); g.lineTo(k * 208, -372); g.quadraticCurveTo(k * 204, -408, k * 170, -410); g.lineTo(k * 9, -410); g.lineTo(k * 9, -250); g.closePath(); };
    for (const k of [-1, 1]) { pane(k); g.fillStyle = '#d5d6cb'; g.fill(); g.save(); pane(k); g.clip(); g.fillStyle = '#a3afae'; g.beginPath(); g.moveTo(k * 9 + 110, -420); g.lineTo(k * 9 + 260, -420); g.lineTo(k * 9 + 260, -240); g.lineTo(k * 9 + 40, -240); g.closePath(); g.fill(); g.fillStyle = '#5d6e75'; g.fillRect(-240, -404, 480, 8);
      if (k < 0) { // Grandpa, nose to the glass, both palms on it
        bust(g, { x: -108, y: -322, s: .74, r: 3, hair: 'side', hairC: 'dark', skin: N.skinA, ears: 2.3, nose: 2, eyes: 'open', look: [.1, 1], mouth: 'flat', brow: 9, knit: -1, top: '#1a252d', collar: true, w: 39, h: 70 });
        for (const [x, c] of [[-176, '#2c3c46'], [-40, '#1a252d']]) { g.fillStyle = c; poly(g, [[x - 15, -274], [x + 15, -274], [x + 20, -236], [x - 20, -236]]); g.fill(); g.fillStyle = N.cream; g.fillRect(x - 14, -279, 28, 7); } NT.flatHand(g, -176, -278, .6, -5, N.skinA, { flip: true }); NT.flatHand(g, -40, -278, .6, 5, mix(N.skinA, N.night, .14)); }
      else { bust(g, { x: 112, y: -306, s: .74, r: 6, hair: 'none', skin: N.skinC, eyes: 'lid', look: [0, .6], mouth: 'flat', top: '#22303a', w: 43, h: 64, jaw: .86, ears: 1 }); g.save(); g.translate(108, -352); g.rotate(.1); g.fillStyle = INK; g.beginPath(); g.moveTo(-36, 8); g.quadraticCurveTo(-46, -20, -8, -24); g.quadraticCurveTo(44, -28, 40, 4); g.closePath(); g.fill(); g.fillStyle = '#25343d'; g.beginPath(); g.moveTo(-40, 6); g.quadraticCurveTo(0, -4, 40, 4); g.quadraticCurveTo(26, 17, 0, 15); g.quadraticCurveTo(-28, 18, -40, 6); g.fill(); g.restore(); }
      g.restore(); }
    // two wipers: the one thing moving
    if (o.wipe != null) for (const x of [-186, 30]) { g.save(); g.translate(x + 20, -250); g.rotate(lerp(-.1, 1.15, o.wipe)); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -142); g.stroke(); g.restore(); }
    g.fillStyle = INK; g.fillRect(-124, -478, 44, 42); g.fillRect(-72, -478, 196, 42); g.fillStyle = N.cream; g.font = '800 condensed 34px Brico'; g.textAlign = 'center'; g.fillText('12', -102, -445); g.font = '600 condensed 32px Brico'; g.fillText('to the station', 26, -446);
    g.restore();
  }
  function shotGeese(g, t, S) {
    const run = Math.max(0, t - L.geese[1] + .04), k = run * run * 9, B0 = [540, 1262, 1.72], z = 1 + .055 * lin(A.geese, A.bird, t); g.save(); g.translate(540, 1180); g.scale(z, z); g.translate(-540, -1180); g.drawImage(S.road, 0, 0); bus(g, ...B0, { part: 'body' });
    g.save(); g.globalCompositeOperation = 'lighten'; g.drawImage(S.glow, 0, 0); g.restore(); bus(g, ...B0, { part: 'glass', wipe: .5 - .5 * Math.cos((t - A.geese) * 4.6) });
    for (const q of FLOCK) { const st = (q.x * 7.3 % 1 + 1) % 1; NT.neck(g, { ...q, x: q.x + q.dir * -q.s * 900 * k * (.7 + .6 * st), y: q.y + (run ? 26 * q.s * Math.abs(Math.sin(run * 26 + st * 6)) : 0), bend: q.bend - k * 1.2, beak: run ? 1 : q.beak, eye: !run && (t * (.9 + st * .5) + st * 7) % 1.7 < .09 ? false : undefined }); } g.restore();
    rain(g, t, { n: 150, light: (x, y) => Math.max(.14, 1.1 - Math.min(Math.hypot((x - 265) / 330, (y - 1060) / 420), Math.hypot((x - 815) / 330, (y - 1060) / 420))) });
    if (t > Wd.geese[3] - .06) type(g, 'forty geese', 512, 386, 150, N.cream, { r: -1.5 });
  }

  // ------------------------------------------------------------------ an enormous red bird
  const LOOKERS = [[90, 1800, 1.7, 235, 1, .9], [330, 1900, 2.0, 215, 1, 0], [575, 1960, 2.3, 200, -1, .7], [810, 1850, 1.9, 250, -1, 1], [1010, 1800, 1.6, 215, -1, 0]];
  function shotBird(g, t, S) {
    const u = t - A.bird, k = clamp((t - A.turn) / .34), e = k * k * (3 - 2 * k), a = lerp(-80, 92, e) * Math.PI / 180, drop = 1 - Math.pow(1 - clamp(u / .4), 3), fl = Math.cos(u * 6.2) * (1 - e);
    g.drawImage(S.moon, 0, 0); rain(g, t, { n: 70, light: (x, y) => (Math.hypot(x - 540, y - 1010) > 540 ? .7 : 0) }); rain(g, t, { n: 90, seed: 9, col: '#768990', light: (x, y) => (Math.hypot(x - 540, y - 1010) < 500 ? .8 : 0) });
    const near = u / (A.turn - A.bird), big = lerp(.74, 1.22, near * near * (3 - 2 * near)), S0 = lerp(338 * big, 300, e); umb(g, { x: lerp(520, 560, e) + 14 * Math.sin(u * 2.1), y: lerp(lerp(1010, 1290, near * near), 800, e) - 520 * (1 - drop) + fl * 26 * big, s: S0 * lerp(.86, 1, drop), n: 12, wing: 1 - ez(0, .7, k), nk: 1 - ez(.1, .75, k), pole: lerp(1.15, 1.36, e), A: [Math.cos(a) * .97, Math.sin(a), .34], U: k < .02 ? [1, -.1, 0] : [-Math.sin(a), Math.cos(a), 0], Q: k < .5 ? [1, .1, 0] : [Math.sin(a), -Math.cos(a), 0], glow: .5 * (1 - e), flap: fl * .5, lift: 60 });
    LOOKERS.forEach(([x, y, s, h, d, b], i) => { const duck = (1 - e) * near * near, calm = ez(A.turn + .5 + .11 * i, A.turn + .62 + .11 * i, t); NT.neck(g, { x: x + 10 * calm * d, y: y + 6 * Math.sin(t * 9 + x) + 78 * duck * (.7 + .3 * Math.sin(i * 2.3)), s, h: h - 26 * duck + 14 * calm, dir: i === 2 && calm > .5 ? -d : d, beak: b * (.6 + .4 * Math.sin(t * 17 + x)) * (1 - calm) + .5 * duck, bend: .25 - .5 * duck, body: '#0b1318', rw: 13 }); });
    if (t < A.turn) words(g, t, [['an', Wd.bird[3]], ['enormous', Wd.bird[4]], ['red', Wd.bird[5]], ['bird', Wd.bird[6]]], 520, 374, 122, N.cream); else if (t > Wd.umb[2] - .05) type(g, '(an umbrella)', 520, 372, 124, N.cream, { r: -1.5 });
  }

  // ------------------------------------------------------------------ back over the roofs, to number seven
  function shotRoofs(g, t, S) {
    const v = (t - A.roofs) / (A.step - A.roofs), u = clamp(v / .9), e = u * u * (3 - 2 * u), x = lerp(820, 262, e) + 150 * Math.sin(u * 3.1416), y = lerp(470, 1634, Math.pow(u, 1.9)) + 70 * Math.sin(u * 3.1416) - (v > .9 ? 22 * Math.sin(Math.min(1, (v - .9) / .1) * 3.14) : 0), s = lerp(330, 62, Math.pow(u, 1.1)), a = u * 8.76 + .9;
    g.drawImage(S.roofs, 0, 0);
    umb(g, { x, y, s, A: [Math.cos(a), Math.sin(a), .3 + .3 * Math.sin(a * .7)], roll: t * 200, Q: [1, 0, 0] }); rain(g, t, { n: 150, light: () => .5 });
  }

  // ------------------------------------------------------------------ the doorstep
  function girl(g, x, y, s, o = {}) {
    const K = '#10191f', L1 = '#30434e'; g.save(); g.translate(x, y); g.scale(s, s);
    for (const [hx, fx, fy, c] of [[24, 34, 0, '#0c1317'], [-24, -30, 6, '#18242b']]) { arm(g, [hx, -330], [(hx + fx) / 2 + 2, -170], [fx, fy - 24], [40, 31, 20], c, { dark: .3 }); sock(g, lerp((hx + fx) / 2 + 2, fx, .12), fy - 156, fx, fy - 56, 15, 11.5, 6); g.fillStyle = INK; g.fillRect(fx - 13, fy - 60, 26, 34); g.fillStyle = INK; g.beginPath(); g.moveTo(fx - 14, fy - 32); g.lineTo(fx + 12, fy - 32); g.quadraticCurveTo(fx + 38, fy - 14, fx + 36, fy); g.lineTo(fx - 16, fy); g.closePath(); g.fill(); }
    // the case, and the arm that carries it
    g.save(); g.translate(132, -392); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(-24, 26); g.lineTo(-20, 0); g.lineTo(20, 0); g.lineTo(24, 26); g.stroke(); g.fillStyle = '#1d2a32'; g.fillRect(-92, 26, 184, 128); g.fillStyle = '#3c505b'; poly(g, [[-92, 26], [0, 26], [-18, 154], [-92, 154]]); g.fill(); g.fillStyle = INK; g.fillRect(-58, 26, 10, 128); g.fillRect(48, 26, 10, 128); g.fillStyle = N.pale; g.fillRect(-12, 33, 24, 11); g.restore();
    const body = () => { g.beginPath(); g.moveTo(-24, -716); g.bezierCurveTo(-68, -708, -82, -686, -84, -634); g.quadraticCurveTo(-86, -450, -126, -254); g.quadraticCurveTo(0, -234, 126, -254); g.quadraticCurveTo(86, -450, 84, -634); g.bezierCurveTo(82, -686, 68, -708, 24, -716); g.closePath(); };
    body(); g.fillStyle = K; g.fill(); g.save(); body(); g.clip(); g.fillStyle = L1; g.beginPath(); g.moveTo(-160, -740); g.lineTo(-22, -740); g.lineTo(-34, -600); g.quadraticCurveTo(-62, -430, -74, -220); g.lineTo(-160, -220); g.closePath(); g.fill(); g.restore();
    g.strokeStyle = '#3c505b'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, -684); g.quadraticCurveTo(4, -450, 12, -242); g.stroke(); g.fillStyle = N.pale; for (const yy of [-586, -508, -430]) { g.beginPath(); g.arc(-12, yy, 8, 0, 7); g.fill(); }
    arm(g, [62, -668], [112, -532], [130, -414], [52, 46, 36], '#1d2a32', { dark: .5 }); NT.fist(g, 132, -394, .98, 88, mix(N.skinB, N.night, .18));
    head(g, { x: 0, y: -792, hair: 'bun', hairC: 'dark', skin: N.skinB, glasses: true, eyes: 'open', look: o.look || [-.1, 1], mouth: 'flat', ears: .7, w: 40, h: 65, jaw: .66, s: 1.04, r: -6, yaw: -.1, brow: 6, knit: -.5 });
    g.save(); g.translate(0, -718); NT.stripes(g, [[20, 12], [28, 60], [24, 122], [30, 186]], 38, 7, { dark: -1 }); NT.stripes(g, [[-46, -10], [-34, 12], [0, 20], [34, 12], [47, -12]], 40, 7, { dark: .58 }); g.restore();
    // and the arm that holds the umbrella up
    arm(g, [-62, -668], [-134, -566], [-66, -640], [52, 46, 36], '#3c505b', { dark: .5 }); if (o.open) NT.flatHand(g, -58, -640, .92, 8, N.skinB); else NT.fist(g, -56, -656, .98, -2, N.skinB); g.restore();
  }
  function shotStep(g, t, S) {
    const J0 = A.step + .32, J1 = J0 + .3, jump = lin(J0, J1, t); g.drawImage(S.house, 0, 0);
    g.fillStyle = '#1a262d'; g.beginPath(); g.moveTo(520, 1424); g.lineTo(612, 1424); g.lineTo(760, 1930); g.lineTo(520, 1930); g.closePath(); g.fill();      // everything the hall light throws down the steps
    girl(g, 566, 1412, 1, { look: t < J0 ? [.9, .7] : t < J1 + .18 ? [-.2, -.9] : [-.5, 1], open: jump < .92 }); if (jump >= 1) { const sq = Math.exp(-(t - J1) * 11) * Math.sin((t - J1) * 40) * .05; NT.umbrella(g, { x: 496, y: 262 - 260 * sq, w: 680 * (1 + sq), r: -4 - 30 * sq, shaft: 500, shaftC: '#22313a', shaftW: 9, sy: .86 }); }
    else { const q = jump, w0 = q <= 0 ? .03 * Math.sin(t * 26) : 0, an = lerp(3.38 + w0, 1.571, q * q * (3 - 2 * q)); umb(g, { x: lerp(896, 496, q) + 120 * Math.sin(q * 3.14), y: lerp(1590, 262, 1 - Math.pow(1 - q, 1.7)) - 120 * Math.sin(q * 3.14), s: lerp(320, 496, q * q), A: [Math.cos(an), Math.sin(an), lerp(.62, .05, q)], roll: 14 * (1 - q), Q: [0, 1, 0], pole: lerp(1.28, 1.02, q * q) }); }
    g.fillStyle = 'rgba(12,20,25,.72)'; g.beginPath(); g.moveTo(306, 1676); g.lineTo(430, 1676); g.lineTo(424, 1935); g.lineTo(176, 1935); g.closePath(); g.fill();
    g.save(); g.translate(366, 1692); g.scale(.92, .92); NT.catSit(g, {}); g.restore();
    rain(g, t, { n: 190, light: (x, y) => (x > 312 && x < 768 && y > 330 && y < 1390 ? 0 : Math.max(.2, 1 - Math.hypot((x - 500) / 620, (y - 900) / 1000))) }); rain(g, t, { n: 120, seed: 9, col: '#8b9a9d', light: (x, y) => (x > 312 && x < 768 && y > 330 && y < 1390 ? .5 : 0) });
    if (t > A.step + .1) tag(g, 'Grandma', 566, 1086, 66, -2);
  }

  // ------------------------------------------------------------------ over him. Hers, and later his: the same shot, so that you know it when you see it
  function sock(g, x0, y0, x1, y1, w0, w1, n) { // her stripes, down a leg from (x0, y0) to (x1, y1)
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1.04) / n, p = (u, d) => [lerp(x0, x1, u) + d * lerp(w0, w1, u), lerp(y0, y1, u)]; g.fillStyle = i % 2 ? INK : N.cream; poly(g, [p(a, -1), p(a, 1), p(b, 1), p(b, -1)]); g.fill(); if (!(i % 2)) { g.fillStyle = N.slate; poly(g, [p(a, .18), p(a, 1), p(b, 1), p(b, .18)]); g.fill(); } }
  }
  function bootHer(g) { // the ankle's ground point is (0, 0), the toe to the right
    sock(g, -34, -1400, -22, -330, 104, 60, 12);
    const up = () => curve(g, [[-92, -352], [-100, -250], [-96, -150], [-112, -70], [-104, -22], [-40, -14], [60, -6], [180, 0], [286, 2], [304, -22], [262, -62], [176, -96], [100, -140], [58, -210], [52, -352], [-20, -362]]);
    up(); g.fillStyle = INK; g.fill(); g.save(); up(); g.clip(); g.fillStyle = '#4c5f69'; curve(g, [[-140, -380], [-54, -370], [-60, -240], [-62, -150], [-74, -70], [-70, 0], [-140, 0]]); g.fill(); g.strokeStyle = '#4c5f69'; g.lineWidth = 9; g.beginPath(); g.moveTo(292, -26); g.quadraticCurveTo(230, -74, 168, -92); g.stroke(); g.restore();
    g.fillStyle = INK; poly(g, [[-108, -34], [-26, -20], [-44, 66], [-98, 66]]); g.fill(); g.fillStyle = '#4c5f69'; poly(g, [[-108, -34], [-88, -30], [-84, 66], [-98, 66]]); g.fill(); g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.moveTo(-40, -14); g.quadraticCurveTo(60, -8, 120, 6); g.lineTo(296, 8); g.stroke();
    g.strokeStyle = N.pale; g.lineWidth = 8; for (const [a, b] of [[34, -330], [34, -286], [36, -242], [46, -198], [70, -158]]) { g.beginPath(); g.moveTo(a - 30, b + 8); g.lineTo(a + 12, b - 6); g.stroke(); }
    g.fillStyle = INK; poly(g, [[-96, -372], [56, -372], [56, -346], [-96, -346]]); g.fill();
  }
  function foot(g, k, who) { // k 0..1: one stride, left to right, over his ears
    const her = who === 'her', x = lerp(-420, 1960, k), y = 842 + 620 * Math.pow(Math.abs(k - .4) / (k < .4 ? .4 : .6), 4.6), r = lerp(8, -19, k) + 5 * Math.sin(k * 6.28), z = 4.7, c = her ? ['#22313a', '#070b0e'] : ['#33454f', '#141f27'];
    g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180);
    if (her) { bootHer(g); g.restore(); return [x, y]; }
    else { g.fillStyle = N.cream; g.fillRect(-112, -330, 158, 130); g.fillStyle = N.slate; g.fillRect(-10, -330, 56, 130); g.fillStyle = INK; g.fillRect(-112, -222, 158, 10); g.fillStyle = c[1]; poly(g, [[-150, -290], [84, -290], [150, -1400], [-190, -1400]]); g.fill(); g.fillStyle = c[0]; poly(g, [[-150, -290], [-50, -290], [-60, -1400], [-190, -1400]]); g.fill(); g.fillStyle = mix(c[0], N.slate, .4); g.fillRect(-150, -300, 100, 12); }
    B.shoeS(g, 0, 0, z, { two: !her, lit: '#4c5f69' }); g.restore(); return [x, y];
  }
  function over(g, t, S, who, k, us = 0, dr = -9, txt = null) { // us: he's stopped looking at the foot, and looks at you · dr: seconds since a drop hit his head
    g.drawImage(S.near, 0, 0); const x = lerp(-420, 1960, k), on = k > .1, lk = clamp((x + 90 - 520) / 420, -1, 1), up = 1 - ez(.62, .85, k); g.save(); g.translate(520, 1880); g.scale(1.86, 1.86); NT.catSit(g, { look: on ? [lk * (1 - us), lerp(-.1, -1.25, up) * (1 - us)] : [0, 0], lid: dr > 0 && dr < .13 ? 1 : on ? lerp(.27, .5, Math.max(1 - up, us)) + (dr < -5 && us > .4 && us < .8 ? .5 : 0) : .45, tail: .5 * Math.sin(t * 4) }); g.restore();
    if (dr > -.16 && dr < .3) { const q = '#3c505b', X = 548; g.fillStyle = q; g.strokeStyle = q; g.lineCap = 'round'; if (dr < 0) { const y = 1062 + dr * 5600; g.beginPath(); g.ellipse(X, y, 9, 24, 0, 0, 7); g.fill(); } else for (const [a, v] of [[-.9, 1], [-.35, 1.25], [.3, 1.2], [.95, .95]]) { const l = 460 * v * dr, x0 = X + Math.sin(a) * l, y0 = 1066 - Math.cos(a) * l + 900 * dr * dr; g.globalAlpha = 1 - dr / .3; g.beginPath(); g.arc(x0, y0, 9 * v, 0, 7); g.fill(); } g.globalAlpha = 1; } if (txt) txt(g); foot(g, k, who); rain(g, t, { n: 120, light: (x, y) => (y < 520 ? .3 : .7), col: '#8b9a9d' });
  }
  function shotOver(g, t, S) {
    const k = clamp((t - (Wd.over[4] - .3)) / 1.22), wake = lerp(-420, 1960, k) - 60, z = 1 + .13 * ez(Wd.over[7] - .1, A.sleep, t), said = t < Wd.over[7] - .06;
    const txt = (g) => { if (!said) return; words(g, t, [['She', 0], ['could', Wd.over[1]], ['have', Wd.over[2]], ['just', Wd.over[3]]], 520, 366, 118, N.cream); g.save(); g.beginPath(); g.rect(0, 380, Math.max(0, wake), 150); g.clip(); type(g, 'stepped over him.', 520, 484, 118, N.cream, { r: -1.5 }); g.restore(); };
    g.save(); g.translate(520, 780); g.scale(z, z); g.translate(-520, -780); over(g, t, S, 'her', k, lin(Wd.over[8], Wd.over[8] + .4, t), t - (Wd.over[9] + .02), txt); g.restore();
    if (!said) { words(g, t, [['I', 0], ['know', 0], ['someone', Wd.over[9]]], 520, 366, 118, N.cream); words(g, t, [['who', Wd.over[10]], ['would.', Wd.over[11]]], 520, 484, 118, N.cream); }
  }

  // ------------------------------------------------------------------ if she had: forty geese asleep, and a bus that's on time
  const LOAVES = (() => { const r = mulberry32(19), out = []; for (const [y, n, s, d] of [[1366, 12, .36, 92], [1416, 10, .47, 112], [1486, 8, .6, 140], [1580, 6, .79, 186], [1716, 4, 1.06, 268]]) for (let i = 0; i < n; i++) out.push({ x: 540 + (i - (n - 1) / 2) * d + (r() - .5) * 26 * s, y: y + (i % 2 ? 9 : -7) * s, s, dir: r() < .5 ? -1 : 1, ph: r() * 6 }); return out; })();
  function shotSleep(g, t, S) { // half a second: forty geese asleep, and nothing in the bus's way
    const u = (t - A.sleep) / (A.back - A.sleep), x = lerp(-760, 1900, u); g.drawImage(S.side, 0, 60);
    g.fillStyle = N.pale; for (const [y, l, h] of [[950, 700, 5], [1018, 1000, 7], [1090, 820, 5], [1180, 1100, 7]]) { g.globalAlpha = .55; g.fillRect(x - 420 - l, y, l, h); } g.globalAlpha = 1;
    g.save(); g.translate(x, 1286); g.transform(1, 0, -.1, 1, 0, 0); Z.busSide(g, 0, 0, .98, { wheel: x / 330 }); g.restore(); g.fillStyle = 'rgba(255,250,240,.13)'; poly(g, [[x + 490, 1146], [x + 1600, 1050], [x + 1600, 1330], [x + 490, 1200]]); g.fill();
    for (const q of LOAVES) B.goose(g, { ...q, sleep: true, s: q.s * (1 + .012 * Math.sin(t * 3 + q.ph)) }); for (const [i, k] of [[33, 0], [30, .35], [27, .7]]) { const q = LOAVES[i]; for (let j = 0; j < 2; j++) type(g, 'z', q.x + q.dir * 60 * q.s + 44 * j, q.y - 150 * q.s - 70 * j - 26 * u, 92 + 34 * j, N.cream); }
    rain(g, t, { n: 130, light: () => .4 });
    type(g, 'I know someone', 520, 366, 118, N.cream, { r: -1.5 }); type(g, 'who would.', 520, 484, 118, N.cream, { r: -1.5 });      // it has to last: it's the hint the ending pays off
  }

  // ------------------------------------------------------------------ the same train. The closest they ever get
  function shotBack(g, t, S) { const k = 1 - ez(.02, .72, t - A.back); cam(g, k, 541, 985, 1.62, (g) => back2(g, t, S)); if (t > Wd.back[7] - .06) type(g, 'never met', 512, 384, 156, N.cream, { r: -1.5 }); }
  function back2(g, t, S) {
    const u = t - A.back, jt = u - .86, jo = jt > 0 ? Math.exp(-jt * 7) * Math.sin(jt * 30) : 0, wk = jt > .02 && jt < .5; g.drawImage(S.car, 0, 0);
    for (const [x0, k] of [[44, 1], [634, -1]]) { g.save(); g.beginPath(); g.rect(x0, 680, 402, 472); g.clip(); const r = mulberry32(k > 0 ? 4 : 9); g.fillStyle = '#1f313b'; g.beginPath(); g.moveTo(x0, 980); g.quadraticCurveTo(x0 + 120, 900 + 20 * Math.sin(u), x0 + 402, 960); g.lineTo(x0 + 402, 1160); g.lineTo(x0, 1160); g.fill();
      for (let i = 0; i < 9; i++) { const z = .5 + r() * 1.2, p = ((r() + u * .9 * z) % 1 + 1) % 1, x = x0 + lerp(-160, 560, p), y = 740 + r() * 330; g.fillStyle = i % 3 ? N.slate : N.cream; g.globalAlpha = .35 + .4 * r(); g.fillRect(x, y, 90 * z, 5 + 5 * z); } g.globalAlpha = 1; g.strokeStyle = N.pale; g.lineWidth = 2.4; for (let i = 0; i < 26; i++) { const x = x0 + r() * 402, y = 580 + ((r() * 572 + u * 500) % 572); g.globalAlpha = .45; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 34, y + 20); g.stroke(); } g.globalAlpha = 1; g.restore(); }
    // two cases on the rack, touching
    for (const [x, l] of [[436, '#4a5f6a'], [646, '#33454f']]) Z.suitcase(g, x, 612, x < 500 ? .98 : 1.1, { lit: l });
    Z.seats(g); const f = .5 + .5 * Math.sin(u * 7.5), torso = (x, d, c, c2) => { g.save(); g.translate(x, 0); g.scale(d, 1); g.fillStyle = c; curve(g, [[-118, 1080], [-70, 1052], [4, 1060], [60, 1110], [84, 1240], [76, 1540], [-128, 1540], [-134, 1240]]); g.fill(); g.fillStyle = c2; curve(g, [[10, 1062], [60, 1110], [84, 1240], [76, 1540], [34, 1540], [40, 1240], [24, 1120]]); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(-110, 1440); g.lineTo(150, 1440); g.quadraticCurveTo(262, 1440, 268, 1520); g.lineTo(272, 1920); g.lineTo(130, 1920); g.lineTo(120, 1580); g.lineTo(-110, 1580); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(-40, 1440); g.lineTo(150, 1440); g.quadraticCurveTo(262, 1440, 268, 1520); g.lineTo(244, 1520); g.quadraticCurveTo(236, 1462, 150, 1462); g.lineTo(-40, 1462); g.fill(); g.restore(); };
    B.prof(g, { x: 398 + 5 * jo, y: 936 - 22 * Math.abs(jo), s: 1.72, dir: -1, r: -2 + 1.4 * f + 6 * jo, look: wk ? [.4, -.6] : [0, 0], brow: wk ? 6 : 0, hair: 'side', hairC: 'dark', skin: N.skinA, ears: 2.5, nose: 2, eyes: wk ? 'open' : 'lid', shade: .1 * f }); B.prof(g, { x: 684 - 5 * jo, y: 944 - 22 * Math.abs(jo), s: 1.72, r: -2 - 1.4 * f + 6 * jo, look: wk ? [.4, -.6] : [0, 0], brow: wk ? 6 : 0, hair: 'bun', hairC: 'dark', skin: N.skinB, ears: .7, glasses: true, eyes: wk ? 'open' : 'lid', shade: .1 * (1 - f) });
    torso(372, -1, '#1a262e', '#4a606b'); torso(708, 1, '#172229', '#4a606b'); g.fillStyle = N.cream; poly(g, [[372, 1046], [352, 1058], [374, 1088], [400, 1062]]); g.fill();
    for (const [x, d, c] of [[372, -1, '#33454f'], [708, 1, '#2c3e48']]) { const pt = (a, b) => [x + d * a, b]; arm(g, pt(-24, 1130), pt(-30, 1360), pt(150, 1420), [92, 80, 60], c, { dark: .4, flip: d > 0 }); g.save(); g.translate(...pt(176, 1424)); g.scale(d * 1.7, 1.7); B.restHand(g, -14, 0, 1, 12, d < 0 ? N.skinA : N.skinB); g.restore(); }
    NT.stripes(g, [[596, 1040], [640, 1076], [706, 1086], [764, 1060]], 62, 6, { dark: -1 });
  }

  const cam = (g, k, x, y, z, draw) => { const s = lerp(1, z, k); g.save(); g.translate(lerp(540, 540, k), 960); g.scale(s, s); g.translate(-lerp(540, x, k), -lerp(960, y, k)); draw(g); g.restore(); }, NAMED = [322, 960, 1.72], TWO = [268, 985, 2.0];
  // ------------------------------------------------------------------ the photo, without them
  const ORDER = [5, -1, -1, 1, 9, 2, 12, 0, 7, 14, 3, 11, 8, 15, 17, 6, 10, 13, 16, 4], BEHIND = new Set([3, 7]);     // who's next, after Mom and Ray · who stands behind the old couple, and goes with them
  function shotGone(g, t, S) {
    const c0 = A.photo + .1, mom = Wd.nomom[2] + .02, ray = Wd.noray[2] + .06, z = Wd.noray[3] + .02, step = (L.andno[0] - .36 - z) / 16, at = (i) => (i === MOM ? mom : i === RAY ? ray : BEHIND.has(i) ? c0 : z + (ORDER[i] - 2) * step), G = (i) => lin(at(i), at(i) + .3, t), gg = lin(A.gone - .03, A.gone + .1, t), left = clamp((t - z) / 1.6);
    const q = t - A.gone, neckTurn = q < .5 ? 0 : q < .95 ? 1 : -1, honk = q > 1.12 && q < 1.47, close = ez(c0 + .16, mom - .16, t) * (1 - ez(ray + .24, L.andno[0] - .12, t));
    // close on the two she names, side by side; then back, and there's hardly anybody
    cam(g, close, ...TWO, (g) => family(g, t, S, { bench: true, canopy: t < c0 + .3 ? 1 : 0, canopyGone: lin(c0, c0 + .3, t), couple: t < c0 + .3 ? 1 : 0, coupleGone: lin(c0, c0 + .3, t), gone: G, lit: (i) => (i === MOM ? ez(mom - .4, mom - .15, t) : i === RAY ? ez(mom + .3, ray - .2, t) : 0),
      names: (i) => (i === MOM ? (t > mom - .25 ? ['Mom'] : null) : i === RAY ? (t > Wd.noray[1] - .06 ? ['Uncle', 'Ray'] : null) : null),
      turn: (i) => (i === RAY ? (t > mom + .1 && t < ray + .3 ? (() => { const k = ez(mom + .14, mom + .36, t) * (1 - ez(ray - .26, ray - .1, t)), h = ez(ray - .26, ray - .1, t); return { look: [-1.1 * k, .1 * k], eyes: k > .15 ? 'open' : 'squint', x: 300 - 26 * k + 6 * h, y: 884 - 8 * h, yaw: lerp(.1, -1, k), r: lerp(-9, -17, k) + 6 * h, brow: 7 * h + 4 * k }; })() : null) : i === MOM ? (t > mom - .3 ? { eyes: 'open', look: [1, .3], brow: 6, knit: -1 } : null) 
        : t > mom + .16 + .05 * (i % 4) && t < ray - .1 && CROWD[i].x < 640 ? { eyes: 'open', look: [clamp((176 - CROWD[i].x) / 90, -1.1, 1.1), CROWD[i].y > 930 ? -1 : 0], yaw: clamp((176 - CROWD[i].x) / 160, -1, 1), brow: 6 } : t > at(i) - .5 ? { eyes: 'open', look: [clamp((566 - CROWD[i].x) / 300, -1, 1), .1], brow: 5 } : null),
      girl: gg >= 1 ? null : { drop: ez(L.noray[1] + .02, L.noray[1] + .3, t), ...lip(t), cup: 3 * lip(t).open, look: t < z + .3 ? [.05, .05] : t < L.andno[0] - .25 ? [1, -.5] : [.05, .05], hr: t > z + .3 && t < L.andno[0] - .25 ? 6 : 0, brow: 7 + 4 * left }, girlGone: gg, goose: { dir: neckTurn > 0 ? 1 : -1, beak: honk ? 1 : 0, h: 190 + (honk ? 18 : 0) } }));
    if (t > L.andno[0] - .04 && gg < 1) type(g, 'And no', 560, 1010, 168, N.cream, { r: -1.5 }); if (honk) type(g, 'honk', 690, 1176, 128, N.cream, { r: -8 });
  }

  // ------------------------------------------------------------------ but she didn't
  function shotLift(g, t, S) {
    const u = t - A.didnt, up = eo(-.1, .34, u), sway = 26 * Math.sin(u * 7) * Math.exp(-u * 2.2); g.save(); g.translate(540, 900); g.scale(1.62, 1.62); g.translate(-540, -900); g.drawImage(S.house2, 0, 0); g.restore();
    umb(g, { x: 900, y: 1560, s: 330, A: [-.74, -.18, .62], roll: 14, Q: [0, 1, 0], pole: 1.3 });
    const s = 1.72, hx = 520, hy = lerp(830, 772, up), skirt = () => { g.beginPath(); g.moveTo(hx - 138, 1210); g.bezierCurveTo(hx - 168, 1360, hx - 200, 1540, hx - 226, 1690); g.quadraticCurveTo(hx - 226, 1716, hx - 196, 1716); g.lineTo(hx + 200, 1716); g.quadraticCurveTo(hx + 232, 1716, hx + 228, 1688); g.bezierCurveTo(hx + 204, 1540, hx + 168, 1360, hx + 138, 1210); g.closePath(); };
    skirt(); g.fillStyle = '#0f191f'; g.fill(); g.save(); skirt(); g.clip(); g.fillStyle = '#33454f'; g.beginPath(); g.moveTo(hx - 400, 1200); g.lineTo(hx - 66, 1200); g.quadraticCurveTo(hx - 84, 1480, hx - 112, 1730); g.lineTo(hx - 400, 1730); g.fill(); g.strokeStyle = '#4c5f69'; g.lineWidth = 7; g.beginPath(); g.moveTo(hx - 232, 1704); g.lineTo(hx + 232, 1704); g.stroke(); g.strokeStyle = '#22333d'; g.lineWidth = 5; for (const [a, b] of [[92, 132], [-96, -150]]) { g.beginPath(); g.moveTo(hx + a, 1290); g.quadraticCurveTo(hx + a + 8, 1500, hx + b, 1706); g.stroke(); } g.restore();
    g.save(); g.translate(hx, hy); g.scale(s, s); bust(g, { x: 0, y: 0, ...B.HER, r: 5, look: [.05, 1], brow: 9, knit: -1, mouth: 'talk', open: .12, sw: 86, bh: 330 }); NT.stripes(g, [[-50, 78], [-34, 102], [0, 112], [36, 102], [52, 76]], 42, 7, { dark: .6 }); g.restore();
    const cy = lerp(1250, 1130, up); arm(g, [hx - 128, hy + 256], [hx - 296, cy + 120], [hx - 100, cy + 34], [96, 86, 66], '#4a606b', { dark: .5 }); arm(g, [hx + 128, hy + 256], [hx + 296, cy + 120], [hx + 100, cy + 34], [96, 86, 66], '#2c3e48', { dark: .5 });
    for (const k of [-1, 1]) { const sk = k < 0 ? N.skinB : mix(N.skinB, N.night, .16), D0 = sh(sk, .5); g.save(); g.translate(hx + k * 74, cy + 52); g.scale(k * 1.5, 1.5); g.fillStyle = sk; curve(g, [[30, -16], [6, -20], [-14, -14], [-20, 2], [-12, 18], [8, 22], [30, 16]]); g.fill(); g.strokeStyle = D0; g.lineWidth = 2; for (const y of [-7, 3, 12]) { g.beginPath(); g.moveTo(-16, y); g.lineTo(8, y - 1); g.stroke(); } g.restore(); }
    g.save(); g.translate(hx, cy); g.scale(1.02, 1.02); B.catHang(g, { sway, len: 1.0, look: [0, .1], lid: .42 }); g.restore();      // his front paws hang over her hands
    rain(g, t, { n: 90, light: (x, y) => (x < 150 || x > 930 ? .6 : .25), col: '#8b9a9d' }); words(g, t, [['But', Wd.didnt[0]], ['she', Wd.didnt[1]], ["didn't.", Wd.didnt[2]]], 540, 420, 142, INK);
  }

  // ------------------------------------------------------------------ and behind her back, all of it
  function shotHall(g, t, S) {
    const u = t - A.hall, q = clamp(u / (A.land - A.hall)); g.drawImage(S.hall, 0, 0); g.save(); g.beginPath(); g.rect(420, 346, 524, 984); g.clip();
    // the bus comes over the hill, and stops
    const bk = eo(.16, .74, q), nod = q > .6 ? Math.exp(-(q - .6) * 14) * Math.sin((q - .6) * 46) : 0, bx = lerp(600, 690, bk), by = lerp(760, 872, bk) + 5 * nod, bs = lerp(.14, .46, bk) * (1 + .02 * nod); g.fillStyle = 'rgba(255,250,240,.16)'; poly(g, [[bx - 190 * bs, by - 100 * bs], [bx + 190 * bs, by - 100 * bs], [bx + 230, by + 210], [bx - 190, by + 210]]); g.fill(); bus(g, bx, by, bs); for (const x of [-160, 160]) { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(bx + x * bs, by - 116 * bs, 46 * bs, 0, 7); g.fill(); }
    // forty geese in a hurry, in five files
    for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { const c = ((i * 37 + j * 53) % 97) / 97, sz = .15 + j * .042, y = 922 + j * 56 + (c - .5) * 14, gap = 250 * (sz / .2), x = 1010 + i * gap * .62 + (c - .5) * gap * .3 - lerp(-160, 1420, clamp((q - .13 - .02 * j) / .87)) * (.8 + j * .07); if (x < 360 || x > 1000) continue; B.goose(g, { x, y, s: sz, dir: -1, run: (t * 3.4 + c) % 1, neck: [84, -96], beak: 1, wing: .8 }); }
    // and what they're running from
    const f = clamp((q - .1) / .88), rock = q < .1 ? .05 * Math.sin(q * 150) : 0, an = 2.55 + rock + f * 4.4; umb(g, { x: f < .3 ? 752 + 150 * ez(0, .3, f) : lerp(902, 640, ez(.3, 1, f)), y: lerp(1138, 480, Math.pow(f, .72)), s: lerp(150, 104, f), A: [Math.cos(an), Math.sin(an), .35], Q: [1, 0, 0] });
    rain(g, t, { n: 200, light: () => .5 }); g.restore();
    // her, on her knees, and the towel is her best scarf
    const rub = Math.sin(t * 19), s = 1.62; { for (const [x, y, k] of [[118, 1716, -1], [560, 1716, 1]]) { g.fillStyle = INK; curve(g, [[x - 44, y - 26], [x + 40, y - 30], [x + 52, y + 20], [x - 50, y + 24]]); g.fill(); g.fillStyle = '#4e616b'; if (k < 0) g.fillRect(x - 46, y - 16, 8, 34); }      // the toes of her boots, tucked under
      const sk = () => { g.beginPath(); g.moveTo(216, 1240); g.bezierCurveTo(168, 1380, 132, 1520, 122, 1660); g.quadraticCurveTo(124, 1744, 200, 1744); g.lineTo(478, 1744); g.quadraticCurveTo(556, 1742, 554, 1660); g.bezierCurveTo(540, 1520, 484, 1380, 424, 1240); g.closePath(); }; sk(); g.fillStyle = '#17242c'; g.fill(); g.save(); sk(); g.clip(); g.fillStyle = '#33454f'; poly(g, [[60, 1230], [286, 1230], [250, 1780], [60, 1780]]); g.fill(); g.fillStyle = '#4a5f6a'; curve(g, [[118, 1640], [170, 1600], [262, 1622], [280, 1668], [196, 1690], [122, 1684]]); g.fill(); g.fillStyle = '#26363f'; curve(g, [[556, 1640], [506, 1600], [414, 1622], [396, 1668], [480, 1690], [552, 1684]]); g.fill(); g.restore(); }
    g.save(); g.translate(318, 980); g.scale(s, s); bust(g, { x: 0, y: 0, ...B.HER, r: 9 + rub, look: [.4, 1], brow: 5, mouth: 'smile', sw: 88, bh: 300, yaw: .2 }); g.restore();
    const cx = 352, cy = 1420; g.save(); g.translate(cx, cy); g.rotate(rub * .03); // the bundle
    g.fillStyle = N.cream; curve(g, [[-150, 60], [-168, -40], [-120, -150], [-10, -196], [110, -156], [166, -40], [150, 70], [100, 210], [-100, 210]]); g.fill(); g.save(); curve(g, [[-150, 60], [-168, -40], [-120, -150], [-10, -196], [110, -156], [166, -40], [150, 70], [100, 210], [-100, 210]]); g.clip(); g.fillStyle = N.slate; g.beginPath(); g.moveTo(40, -220); g.lineTo(220, -220); g.lineTo(220, 240); g.lineTo(10, 240); g.quadraticCurveTo(80, 40, 40, -220); g.fill(); g.fillStyle = INK; for (let i = -3; i < 6; i++) { poly(g, [[-260, i * 78 - 10], [260, i * 78 - 96], [260, i * 78 - 58], [-260, i * 78 + 28]]); g.fill(); } g.restore();
    g.save(); g.beginPath(); g.ellipse(4, -40, 122, 112, 0, 0, 7); g.fillStyle = '#1a262e'; g.fill(); g.restore(); g.save(); g.translate(4, -34); g.rotate(rub * .06); g.scale(1.02, 1.02); NT.catHead(g, { wet: .55, look: [0, 0], lid: .48 }); g.restore(); g.restore();
    for (const [k, x, y, r0] of [[-1, 196, 1372, 24], [1, 512, 1360, -20]]) { const yy = y + rub * 9 * k; arm(g, [318 + k * 124, 1220], [318 + k * 224, 1330], [x - k * 14, yy], [92, 82, 62], k < 0 ? '#4a606b' : '#2c3e48', { dark: .5 }); g.save(); g.translate(x, yy); g.rotate(r0 / 57); g.scale(-k * 1.55, 1.55); B.restHand(g, -8, 0, 1, 14, k < 0 ? N.skinB : mix(N.skinB, N.night, .14)); g.restore(); }
  }

  // ------------------------------------------------------------------ and lands
  function shotLand(g, t, S) {
    const u = t - A.land, x = 520, d = clamp((u - .07) / .16), hit = u > .23 ? Math.exp(-(u - .23) * 11) * Math.sin((u - .23) * 36) : 0, y0 = 1066 - 60 * (1 - eo(-.05, .1, u)) + 10 * Math.abs(hit), gr = ez(.33, .45, u), up = back(.46, .67, u), v = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; g.drawImage(S.stop, 0, 0);
    const h = v(v([212, -90 - 18 * d], [44, -206], gr), [100, -300], up), e = v(v([168, -190], [166, -148], gr), [142, -196], up);
    B.sit(g, { who: 'him', stand: { l: { x: -52 }, r: { x: 56, y: -26 * (1 - eo(0, .14, u)) } }, x, y: y0, s: 1.0, armL: { e: v([-176, -196], [-126, -186], up), h: v([-206, -96 - 24 * d], [-130, -36], up), hand: up > .4 ? 'fist' : 'flat', r: up > .4 ? 4 : -38, hflip: true }, armR: { e, h, hand: gr > .6 ? 'none' : 'flat', r: 40 },
      face: { eyes: u > .82 && u < .88 ? 'shut' : 'open', look: up > .3 ? [.55, -1.15] : [.1, -1], brow: 10, mouth: up > .3 ? 'o' : 'flat', open: .14, r: 5 * up } });
    umb(g, { x: lerp(x + 8, x + 49, up), y: lerp(lerp(-340, 505, d * d) + 16 * hit, y0 - 798, up), s: lerp(400, 378, up), A: [lerp(.07, .13, up) + .05 * hit, .99, .05], pole: lerp(1.24, 1.42, up), Q: [-1, 0, 0] });
    if (gr > .6) NT.fist(g, x + h[0], y0 + h[1], 1.04, -7, mix(N.skinA, N.night, .1)); rain(g, t, { n: 150, light: () => .5 });
  }

  // ------------------------------------------------------------------ six hours
  function shotBench(g, t, S) {
    const u = t - A.bench, w = Wd.six[5] - .1, n = Math.floor(clamp((t - w) / (A.dawn - w), 0, .999) * 6), late = t > w, hrs = 6 - n;
    const hx = late ? 236 + n * 44 : 236, mx = late ? HX - n * 26 : HX, pt = !late, k = back(.14, .44, u), v = (a, b) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], up = ez(.5, .66, u), jab = k >= 1 ? 7 * Math.max(0, Math.sin((u - .5) * 15)) * Math.exp(-(u - .5) * 2.4) : 0;
    station(g, t, S, { day: late ? Math.pow(n / 6, 1.6) : 0, hour: late ? 9.7 + n + (t - w) * 2 : 9.7, sweep: late ? -.9 : 0, board: t < Wd.six[2] ? ['LAST TRAIN', 'GONE'] : ['NEXT TRAIN', flap(hrs > 1 ? hrs + ' HRS' : '1 HR', (t - Wd.six[2]) / .15, t)], herX: hx, hisX: mx, umb: { text: false },
      her: pt ? { lean: 14 * k, face: { yaw: lerp(.2, 1, k), look: [1, -.35 * k], mouth: 'flat', brow: 3 + 5 * k, knit: -.3 + 1.1 * k }, armR: { e: v([112, -196], [128, -214]), h: v([44, -66], [222 + jab, -316]), hand: k > .3 ? 'point' : 'rest', r: k > .3 ? -16 : 166 } } : { lean: 4 + n * 4, face: { yaw: .9, look: [1, 0], eyes: n > 2 ? 'squint' : 'open', mouth: n > 2 ? 'smile' : 'flat' } },
      him: pt ? { face: { yaw: lerp(.4, -.4, ez(.36, .5, u)), look: u < .5 ? [lerp(.6, -1, ez(.3, .42, u)), 0] : [lerp(-1, .35, up), lerp(0, -.95, up)], brow: 2 + 8 * up, mouth: up > .5 ? 'o' : 'flat', open: .15 } } : { lean: -4 - n * 4, face: { yaw: -.9, look: [-1, 0], eyes: n > 3 ? 'squint' : 'open', mouth: n > 3 ? 'smile' : 'flat' } }, goose: late ? { x: 500 + n * 78, y: 1529 + n * 31, s: .82 + n * .045, run: n ? (n * .37) % 1 : null, look: 0 } : { x: 500, look: 0 } });      // she gives them room
  }
  function shotDawn(g, t, S) {
    const go = Math.max(0, t - A.dawn - .1), left = A.dawn + .97, lg = Math.sin(t * 15); station(g, t, S, { day: 1, hour: 3.9, board: ['NEXT TRAIN', t < left ? 'NOW' : flap('GONE', (t - left) / .13, t)], train: -380 - go * go * 2600, herX: 424, hisX: 614, umb: { x: 640, y: 650, s: 380, A: [.146, .988, .05], pole: 1.14, text: false },
      her: { lean: 16, face: { yaw: 1, r: 7 + lg, eyes: 'squint', mouth: 'grin', brow: 5 }, armR: { e: [104, -190], h: [40, -262], hand: 'rest', r: -120, cuff: false } }, him: { lean: -14, face: { yaw: -1, r: -7 - lg, eyes: 'squint', mouth: 'grin', brow: 6 }, armR: { e: [148, -196], h: [97, -300], hand: 'fist', r: -8 } }, goose: { x: 902, y: 1690, s: 1.05, dir: -1, look: 0 } });
  }

  // ------------------------------------------------------------------ sorry, Keith
  function shotKeith(g, t, S) {
    const u = t - A.keith, dn = ez(.44, .7, u), sg = u > .7 ? Math.exp(-(u - .7) * 9) * Math.sin((u - .7) * 28) : 0, W = 1.2, h = [lerp(104, 134, dn), lerp(-206, -22, dn)]; g.drawImage(S.keith, 0, 0);
    g.save(); g.translate(424, 1062 + 8 * dn); g.scale(W, 1); B.sit(g, { who: 'him', stand: { l: { x: -36 }, r: { x: 40 } }, x: 0, y: 0, s: .97, trL: '#c3cac5', trS: '#8b9a9d', two: false, face: { hair: 'crop', hairC: 'brown', ears: .5, nose: .8, w: 39, h: 64, jaw: .98, top: '#9aa8a8', tache: 'dark', look: [lerp(-1.2, .1, dn), lerp(-.75, 1, dn)], yaw: lerp(-1, .1, dn), r: lerp(-9, 6, dn), mouth: 'flat', brow: lerp(8, 3, dn), knit: -1.7, sw: 98 },
      armL: { e: [-134, -180], h: [-122, -34], hand: 'fist', r: 4 }, armR: { e: [lerp(148, 146, dn), lerp(-164, -172, dn)], h, hand: 'none' },
      after: (g) => {
        // the bouquet goes from up to down
        g.save(); g.translate(...h); g.scale(1 / W, 1); g.save(); g.rotate(lerp(.12, 2.86, dn) + .2 * sg); g.strokeStyle = '#33454f'; g.lineWidth = 7; g.lineCap = 'round'; for (const a of [-.3, -.1, .1, .3]) { g.beginPath(); g.moveTo(-a * 60, 46); g.lineTo(a * 150, -110); g.stroke(); } const r = mulberry32(3); for (const [a, b, z] of [[-46, -128, 1], [44, -126, 1], [0, -112, 1], [-26, -172, 1], [30, -170, 1], [2, -148, 1.15]]) { g.fillStyle = '#54656d'; g.beginPath(); g.arc(a + 4, b + 5, 31 * z, 0, 7); g.fill(); for (let i = 0; i < 6; i++) { const q = i / 6 * 6.28 + a; g.fillStyle = i % 2 ? N.pale : '#fffdf6'; g.beginPath(); g.ellipse(a + Math.cos(q) * 16 * z, b + Math.sin(q) * 16 * z, 15 * z, 11 * z, q, 0, 7); g.fill(); } g.fillStyle = INK; g.beginPath(); g.arc(a, b, 6.5 * z, 0, 7); g.fill(); } g.restore(); NT.fist(g, 0, 0, 1.1, lerp(0, 170, dn), mix(N.skinA, N.night, .14)); g.restore();
        g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(-50, -312, 13, 0, 7); g.fill();
        // his best hat
        g.save(); const hr = lerp(-9, 6, dn) * Math.PI / 180; g.translate(Math.sin(hr) * 56, -455 - Math.cos(hr) * 54); g.rotate(hr); g.fillStyle = '#22323c'; poly(g, [[-44, 0], [-48, -92], [48, -92], [44, 0]]); g.fill(); g.fillStyle = '#4c5f69'; poly(g, [[-44, 0], [-48, -92], [-18, -92], [-20, 0]]); g.fill(); g.fillStyle = INK; g.fillRect(-44, -22, 88, 17); g.fillStyle = '#22323c'; g.beginPath(); g.ellipse(0, 0, 70, 12, 0, 0, 7); g.fill(); g.restore(); } }); g.restore();
    for (const [a, b, c] of [[.72, 618, 0], [.8, 668, 2], [.9, 640, 4]]) { const q = u - a; if (q > 0) { g.save(); g.translate(b + 22 * Math.sin(q * 8 + c), 1190 + 520 * q); g.rotate(q * 6 + c); g.fillStyle = '#fffdf6'; g.beginPath(); g.ellipse(0, 0, 15, 9, 0, 0, 7); g.fill(); g.restore(); } }
    if (t > L.keith[0] - .06) words(g, t, [['Sorry,', Wd.keith[0]], ['Keith.', Wd.keith[1]]], 520, 400, 160, INK);
  }

  // ------------------------------------------------------------------ and back they come
  const LATE = new Set([13, 16, 6, 3]);      // still not back when the picture cuts away: the family is never complete
  function shotPop(g, t, S) {
    const m = Wd.mom[0] - .04, r = Wd.mom[1] - .02, me = Wd.mom[4] - .05, rest = Wd.mom[3] - .05, q = Wd.cat[0], fill = (i) => { if (LATE.has(i)) return 0; const a = i === MOM ? m : i === RAY ? r : rest + ORDER[i] * .042; return back(a, a + .22, t); };
    const out = .504 * ez(me + .08, q + .02, t) + .012 * ez(q + .02, q + .46, t) + .484 * Math.pow(lin(q + .46, q + .68, t), 1.6), turn = ez(q - .12, q + .1, t), mo = lip(t), push = ez(q + .02, A.chair, t);
    cam(g, push, 470, 1230, 1.32, (g) => cam(g, 1 - ez(rest - .1, me - .02, t), ...NAMED, (g) => family(g, t, S, { pop: fill, catOut: out, canopy: 1, names: (i) => (t > me - .1 ? null : i === MOM ? ['Mom'] : i === RAY ? ['Uncle', 'Ray'] : null), lit: (i) => (i === MOM || i === RAY ? 1 - ez(rest, me, t) : 0),
      girl: t < me ? null : { y: 1330 + 260 * (1 - back(me, me + .2, t)), ...mo, cup: 4 * mo.open, look: [lerp(.05, 1.1, turn), lerp(.05, .1, turn)], yaw: lerp(.1, 1.3, turn), hr: 6 * turn }, grandma: { eyes: t > q + .1 ? 'open' : 'squint', look: [.3, 1.1], mouth: t > q + .1 ? 'flat' : 'grin', brow: t > q + .1 ? 9 : 0, r: lerp(-4, 5, ez(q + .05, q + .25, t)) }, turn: (i) => (t > q + .06 ? { look: [Math.sign(566 - CROWD[i].x) * 1.1, .9], eyes: CROWD[i].eyes === 'squint' ? 'squint' : 'open', brow: 6, yaw: Math.sign(566 - CROWD[i].x) * .9 } : null) })));
  }

  // ------------------------------------------------------------------ the cat: the same seat in the picture, whatever they put round him
  function shotChair(g, t, S) {
    const u = t - A.chair, of = eo(.1, .42, u), sq = Math.exp(-u * 7) * Math.sin(u * 26) * .05; g.drawImage(S.room, 0, 0); g.save(); g.translate(690, 1366); g.scale(1.06 * (1 + sq), 1.06 * (1 - sq)); NT.catSit(g, { wet: 0, tail: .9 * Math.sin(t * 6.5), lid: u > .6 && u < .7 ? 1 : .5, look: [-.9 * ez(.42, .52, u) * (1 - ez(.78, .88, u)), 0] }); g.restore();
    words(g, t, [['ten', Wd.cat[5]], ['minutes', Wd.cat[6]]], 512, 400, 150, N.cream);
    B.sit(g, { who: 'her', stand: { l: { x: -30 }, r: { x: 30 } }, x: 226, y: 1118, s: 1.06, lean: lerp(10, 44, of), face: { yaw: 1, r: lerp(4, 14, of), look: [1, .7], eyes: 'open', mouth: 'grin', brow: 6 + 3 * of }, armL: { e: [-96, -170], h: [lerp(20, 66, of), -128], hand: 'rest', r: -8 }, armR: { e: [lerp(112, 104, of), lerp(-176, -160, of)], h: [lerp(96, 142, of), lerp(-146, -160, of)], hand: 'rest', r: -10 }, after: (g) => { g.translate(lerp(-72, -26, of), 14 * (1 - of)); g.fillStyle = N.slate; g.beginPath(); g.ellipse(212, -164, 72, 17, 0, 0, 7); g.fill(); g.fillStyle = N.pale; g.beginPath(); g.ellipse(212, -172, 76, 15, 0, 0, 7); g.fill(); g.fillStyle = '#fffdf6'; g.beginPath(); g.ellipse(212, -174, 60, 9, 0, 0, 7); g.fill(); } });
  }
  function shotDoor(g, t, S) {
    const u = t - A.door, op = ez(.35, .8, u); g.drawImage(S.nine, 0, 0); // the door gives
    const w = 250 * op; if (op > 0) { g.fillStyle = N.cream; g.fillRect(410, 420, w, 900); g.fillStyle = 'rgba(242,232,211,.9)'; poly(g, [[410, 1320], [410 + w, 1320], [470 + w * 1.9, 1930], [330 - w * .1, 1930]]); g.fill(); }
    g.fillStyle = '#22323c'; poly(g, [[410 + w, 420 - 40 * op], [780, 420], [780, 1320], [410 + w, 1320 + 60 * op]]); g.fill(); g.fillStyle = '#33454f'; poly(g, [[446 + w * .9, 480 - 34 * op], [744, 480], [744, 820], [446 + w * .9, 830]]); g.fill(); poly(g, [[446 + w * .9, 890], [744, 880], [744, 1240], [446 + w * .9, 1270 + 40 * op]]); g.fill(); g.fillStyle = N.pale; g.beginPath(); g.arc(446 + w * .9 + 8, 872, 14, 0, 7); g.fill();
    if (op > .3) { g.save(); g.beginPath(); g.rect(410, 420, w, 900); g.clip(); bust(g, { x: 540, y: lerp(720, 700, op), s: 1.25, r: 8, hair: 'waves', hairC: 'grey', skin: N.skinC, old: true, eyes: 'open', look: [.2, 1], mouth: 'o', open: .2, brow: 9, top: '#4a5f6a', ears: .6, bh: 560 }); g.restore(); }
    g.save(); g.translate(590, 1366 + 160); g.scale(1.12, 1.12); NT.catSit(g, { wet: 1 }); g.restore(); rain(g, t, { n: 170, light: (x, y) => (x > 410 && x < 410 + w && y > 420 && y < 1320 ? 0 : .6) }); if (t > Wd.cat[10] - .06) type(g, 'next door', 512, 376, 136, N.cream, { r: -1.5 });
  }

  // ------------------------------------------------------------------ earlier that night
  function shotShoes(g, t, S) {
    const u = t - A.shoes, w = ez(.74, 1.0, u), x = 300, y = 704; g.drawImage(S.pole, 0, 0); // him, up to the collar: a man with a bus to catch
    B.sit(g, { who: 'him', stand: { l: { x: -52 }, r: { x: 50 } }, x, y, s: 1.85, armR: { e: [146, -170], h: [126, -34], hand: 'fist', r: 6 }, armL: { e: [lerp(-140, -152, w), lerp(-170, -128, w)], h: [lerp(-122, 14, w), lerp(-34, -160, w)], hand: 'fist', r: lerp(0, 72, w) }, after: (g) => { if (w > .5) { g.save(); g.translate(-18, -153); g.rotate(-.3); g.fillStyle = INK; g.fillRect(-13, -27, 26, 54); g.fillStyle = N.cream; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -14); g.moveTo(0, 0); g.lineTo(9, 5); g.stroke(); g.restore(); } } });
    const c = clamp(u / .46), st = Math.floor(c * 4), hop = c < 1 ? Math.abs(Math.sin(c * 4 * Math.PI)) : 0, cx = lerp(1290, 790, c < 1 ? (st + ez(0, 1, c * 4 - st)) / 4 : 1), up = ez(.5, .66, u);
    g.save(); g.translate(cx, 1540 - 26 * hop); g.rotate(c < 1 ? .05 * Math.sin(c * 4 * Math.PI) * (st % 2 ? 1 : -1) : 0); g.scale(1.08, 1.08 * (1 - .03 * (c < 1 ? 1 - hop : 0))); NT.catSit(g, { look: [lerp(-.2, -.95, up), lerp(0, -1.25, up)], lid: lerp(.45, .27, up), tilt: -.17 * up, turn: -9 * up, tail: .5 * Math.sin(t * 4) * up }); g.restore();
    rain(g, t, { n: 150, light: (x, y) => (x < 540 ? .3 : .6) }); type(g, 'earlier', 610, 392, 142, N.cream, { r: -1.5, align: 'left' }); type(g, 'that night', 612, 516, 108, N.cream, { r: -1.5, align: 'left' });
  }
  function shotHim(g, t, S) { over(g, t, S, 'him', clamp((t - A.him) / 1.0)); }
  function shotEars(g, t, S) { // he looks at the cat; he looks anywhere else; the bus goes
    const u = t - A.ears, off = ez(.62, .8, u), dx = 1700 * Math.pow(Math.max(0, u - .92), 2); g.drawImage(S.kerb, 0, 0); g.save(); g.translate(dx, 3 * Math.sin(t * 30));
    g.fillStyle = '#1f313b'; g.beginPath(); g.moveTo(-200, 1280); g.lineTo(-200, 300); g.lineTo(1500, 300); g.lineTo(1500, 1280); g.fill(); g.fillStyle = '#54656d'; g.fillRect(-200, 300, 1700, 14); g.fillRect(-200, 1010, 1700, 10); g.fillStyle = '#0f1a20'; g.fillRect(-200, 1180, 1700, 100);
    for (const x of [-330, 250, 830]) { g.fillStyle = '#d5d6cb'; g.beginPath(); g.roundRect(x, 400, 520, 540, 44); g.fill(); g.save(); g.beginPath(); g.roundRect(x, 400, 520, 540, 44); g.clip(); g.fillStyle = '#a3afae'; poly(g, [[x + 300, 380], [x + 560, 380], [x + 560, 960], [x + 130, 960]]); g.fill(); if (x === 250) { g.save(); g.translate(510, 712 + 8 * (1 - off)); g.scale(2.5, 2.5); bust(g, { ...B.HIM, x: 0, y: 0, look: [lerp(-.75, 1.15, off), lerp(1.15, -.35, off)], yaw: lerp(-.75, .85, off), r: lerp(-7, 5, off), eyes: u > .56 && u < .64 ? 'shut' : 'open', brow: lerp(5, 9, off), knit: lerp(-.9, -.2, off), mouth: 'flat', top: '#33454f' }); g.restore(); } g.restore(); }
    g.fillStyle = INK; g.beginPath(); g.arc(60, 1290, 130, Math.PI, 0); g.fill(); g.restore();
    const gone = ez(1.1, 1.24, u); g.save(); g.translate(300, 1600); g.scale(1.16, 1.16); NT.catSit(g, { look: [lerp(.85, -1.1, gone), lerp(-1.15, -.1, gone)], lid: lerp(.3, .46, gone), tilt: lerp(.12, 0, gone), tail: .5 * Math.sin(t * 4) }); g.restore(); rain(g, t, { n: 130, light: () => .5 });
  }

  // ------------------------------------------------------------------ don't tell Grandma
  function shotTell(g, t, S) {
    const u = t - A.tell, z = lerp(1, 1.14, ez(0, .5, u)), mo = lip(t); const gl = ez(.1, .32, u);
    const draw = (g) => { family(g, t, S, { grandpa: { look: [lerp(.15, 1.05, gl), lerp(.1, -.35, gl)], brow: 5 + 4 * gl }, girl: { x: 168, y: 1310, ...mo, cup: 4 * mo.open, look: [.05, .05] } }); };
    const line = (g) => { if (t > Wd.tell[0] - .05) type(g, "Don't tell", 512, 432, 176, N.cream, { r: -1.5 }); if (t > Wd.tell[2] - .05) type(g, 'Grandma.', 512, 592, 186, N.cream, { r: -1.5 }); };
    if (t < A.click) { g.save(); g.translate(430, 1060); g.scale(z, z); g.translate(-430, -1060); draw(g); g.restore(); line(g); return; }
    // the only click in the film: a print of the three who did it. She's beaming, the cat isn't, and he's looking somewhere else
    const f = t - A.click, q = eo(.05, .22, f); if (f < .05) { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 1080, 1920); return; } g.fillStyle = N.slate; g.fillRect(0, 0, 1080, 1920); g.save(); g.translate(532, 900); g.rotate(-.05 * q); const k = lerp(1.12, 1, q); g.scale(k, k);
    g.fillStyle = 'rgba(10,16,21,.35)'; g.fillRect(-462, -612, 960, 1400); g.fillStyle = '#fffaf0'; g.fillRect(-480, -630, 960, 1400); g.beginPath(); g.rect(-436, -586, 872, 1180); g.clip(); g.scale(1.42, 1.42); g.translate(-592, -1160); family(g, A.click, S, { grandpa: { look: [1.1, -.4], brow: 10, yaw: .95, r: 9 }, girl: null }); g.restore();
  }

  const SHOTS = [[0, shotOpen], [A.geese, shotGeese], [A.bird, shotBird], [A.roofs, shotRoofs], [A.step, shotStep], [A.over, shotOver], [A.sleep, shotSleep], [A.back, shotBack], [A.photo, shotGone], [A.didnt, shotLift], [A.hall, shotHall], [A.land, shotLand], [A.bench, shotBench], [A.dawn, shotDawn], [A.keith, shotKeith], [A.pop, shotPop], [A.chair, shotChair], [A.door, shotDoor], [A.shoes, shotShoes], [A.him, shotHim], [A.ears, shotEars], [A.tell, shotTell]];
  // the two colours run out of the picture like wet ink, and come back out of the cat
  const RUN = (() => { const r = C.noise1(23), q = C.noise1(57); return (x) => 170 * r(x / 46) + 90 * q(x / 13); })();
  function drain(t) { if (t < A.what - .06 || t > A.didnt + .5) return null; if (t < A.over) { const k = (t - A.what + .06) / .36; if (k >= 1.15) return { all: 1 }; const a = new Float32Array(1080), y = lerp(-260, 2200, k * k * .5 + k * .5); for (let x = 0; x < 1080; x++) a[x] = y + RUN(x); return { down: a }; } if (t < A.didnt) return { all: 1 }; const k = clamp((t - A.didnt - .03) / .34); return { x: 540, y: 1090, r: 1500 * k * k }; }

  scene({ name: 'film', from: 'hook', to: 'end',
    build(root, S) {
      const c = P.mk(1080, 1920); c.style.cssText = 'position:absolute;left:0;top:0'; root.appendChild(c); S.g = P.ctx(c); const plate = Z.plate, rect = Z.rect;
      S.garden = () => Z.garden(); S.edge = () => P.bake(1160, 60, (g) => { g.fillStyle = N.slate; g.fillRect(-20, 16, 1200, 6); }, { dir: 0, pull: 6, dry: .1, seed: 4 });
      S.near = () => plate((q) => { NT.pool(q, 540, 1020, 350, 520, N.slate, { step: 15 }); NT.pool(q, 540, 1020, 320, 440, N.pale, { step: 13 }); q.fillStyle = '#17242c'; q.fillRect(0, 1560, 1080, 400); q.fillStyle = '#4c5f69'; q.fillRect(0, 1552, 1080, 10); });
      S.plat0 = () => Z.platform(0); S.plat1 = () => Z.platform(1); S.side = () => Z.roadSide(); S.roofs = () => Z.roofs(); S.car = () => Z.carriage(); S.hall = () => Z.hall(); S.low = () => Z.stepsLow();
      S.road = () => plate((q) => { NT.pool(q, 540, 1000, 420, 1000, '#22343f', { step: 15, sq: .9 }); q.fillStyle = '#1a2932'; q.beginPath(); q.moveTo(0, 960); q.bezierCurveTo(160, 880, 240, 930, 330, 920); q.lineTo(760, 930); q.bezierCurveTo(860, 880, 980, 840, 1080, 900); q.lineTo(1080, 1920); q.lineTo(0, 1920); q.fill(); });
      S.glow = () => plate((q) => { NT.pools(q, [[265, 1060], [815, 1060]], 150, 560, '#5d7078', { step: 14 }); NT.pools(q, [[265, 1060], [815, 1060]], 96, 270, '#c5c9bd', { step: 11 }); for (const x of [265, 815]) { q.fillStyle = '#fffaf0'; q.beginPath(); q.arc(x, 1060, 82, 0, 7); q.fill(); } }, true);
      S.moon = () => plate((q) => { NT.pool(q, 540, 1010, 430, 660, N.slate, { step: 15 }); NT.pool(q, 540, 1010, 400, 560, N.pale, { step: 13 }); });
      const house = (stairs) => plate((q) => {
        NT.pool(q, 120, 780, 150, 620, N.petrol, { step: 14, sq: 1.1 });
        // an open door: the hall, its stairs, the leaf folded back
        q.fillStyle = N.cream; q.fillRect(312, 330, 456, 1072); q.fillStyle = '#d9d0bc'; poly(q, [[312, 330], [384, 420], [384, 1290], [312, 1402]]); q.fill(); q.fillStyle = '#c9c1ad'; poly(q, [[384, 1290], [700, 1290], [768, 1402], [312, 1402]]); q.fill(); if (stairs) { q.strokeStyle = '#b3ab98'; q.lineWidth = 7; q.beginPath(); q.moveTo(384, 1010); q.lineTo(700, 468); q.stroke(); q.lineWidth = 4; for (let i = 0; i < 10; i++) { const x = 398 + i * 31, y = 986 - i * 53; q.beginPath(); q.moveTo(x, y); q.lineTo(x, 1290); q.stroke(); } } q.fillStyle = '#d9d0bc'; poly(q, [[700, 420], [768, 330], [768, 1402], [700, 1290]]); q.fill();
        q.fillStyle = '#4e616b'; q.fillRect(280, 296, 32, 1106); q.fillRect(280, 296, 520, 34); q.fillStyle = '#22313a'; q.fillRect(768, 296, 32, 1106);
        // the steps, with the light falling down them
        q.fillStyle = '#0d161b'; q.fillRect(0, 1402, 1080, 520); const st = (y, h, x0, x1, c0, l0, l1, c1) => { q.fillStyle = c0; q.fillRect(x0, y, x1 - x0, h); q.fillStyle = c1; q.fillRect(l0, y, l1 - l0, h); };
        st(1402, 40, 210, 870, '#2a3b45', 300, 782, N.cream); st(1442, 74, 210, 870, '#121d23', 292, 792, '#8f9893'); st(1516, 52, 150, 930, '#2a3b45', 268, 820, N.cream); st(1568, 90, 150, 930, '#121d23', 258, 832, '#8f9893'); q.fillStyle = N.pale; poly(q, [[238, 1658], [852, 1658], [980, 1920], [130, 1920]]); q.fill();
        q.strokeStyle = '#4e616b'; q.lineWidth = 8; q.beginPath(); q.moveTo(108, 700); q.lineTo(108, 642); q.lineTo(180, 642); q.stroke(); q.fillStyle = INK; poly(q, [[70, 720], [146, 720], [128, 692], [88, 692]]); q.fill(); q.fillStyle = '#fffaf0'; poly(q, [[76, 720], [140, 720], [132, 792], [84, 792]]); q.fill(); q.fillStyle = INK; q.fillRect(80, 792, 56, 9);
        if (stairs) { q.font = '800 condensed 112px Brico'; q.fillStyle = N.pale; q.fillText('7', 858, 640); }
      });
      S.house = () => house(true); S.house2 = () => house(false);
      // the station forecourt: the bus he's just got off
      S.stop = () => plate((q) => { NT.pool(q, 540, 900, 300, 900, '#1a2c37', { step: 15 }); q.fillStyle = '#1f313b'; q.fillRect(-10, 380, 1100, 880); rect(q, '#54656d', 0, 380, 1080, 12); rect(q, '#0f1a20', 0, 1180, 1080, 110); for (const x of [-140, 770]) { q.fillStyle = N.pale; q.beginPath(); q.roundRect(x, 470, 360, 330, 34); q.fill(); q.save(); q.beginPath(); q.roundRect(x, 470, 360, 330, 34); q.clip(); q.fillStyle = '#8b9a9d'; poly(q, [[x + 210, 460], [x + 400, 460], [x + 400, 820], [x + 90, 820]]); q.fill(); q.restore(); } rect(q, INK, 230, 396, 580, 60); Z.T(q, '12   to the station', 520, 440, 46, N.cream, { align: 'center', w: 600 }); rect(q, INK, 300, 452, 440, 840); rect(q, N.cream, 318, 470, 404, 790); rect(q, '#d9d0bc', 520, 470, 202, 790); rect(q, '#b9b19f', 318, 1100, 404, 60); rect(q, '#8f8878', 318, 1160, 404, 100); rect(q, '#2b3f4a', 0, 1290, 1080, 640); rect(q, '#54656d', 0, 1290, 1080, 8); q.fillStyle = '#4e616b'; poly(q, [[318, 1298], [722, 1298], [860, 1920], [180, 1920]]); q.fill(); });
      // a long way down the line, in the sunshine
      S.keith = () => plate((q) => { rect(q, N.cream, 0, 0, 1080, 1920); NT.pool(q, 860, 560, 60, 520, '#fffdf6', { step: 13 }); q.fillStyle = '#c3cac5'; q.beginPath(); q.moveTo(0, 1120); q.bezierCurveTo(240, 1000, 520, 1090, 1080, 1010); q.lineTo(1080, 1360); q.lineTo(0, 1360); q.fill(); rect(q, '#9aa8a8', 0, 1300, 1080, 60); for (const y of [1316, 1340]) rect(q, N.cream, 0, y, 1080, 5); rect(q, '#d8d6c8', 0, 1360, 1080, 560); rect(q, '#fffdf6', 0, 1360, 1080, 8); q.strokeStyle = '#c3cac5'; q.lineWidth = 3; for (let i = -6; i <= 7; i++) { q.beginPath(); q.moveTo(540 + i * 110, 1368); q.lineTo(540 + i * 220, 1920); q.stroke(); } for (const y of [1460, 1600, 1790]) { q.beginPath(); q.moveTo(0, y); q.lineTo(1080, y); q.stroke(); }
        q.fillStyle = '#b7c0bd'; poly(q, [[370, 1506], [488, 1506], [1080, 1634], [1080, 1756]]); q.fill(); Z.bench(q, 1330, { x0: 690, x1: 1030, floor: 1490, k: .8 }); { const cx = 860; for (const [y, w, h] of [[1322, 100, 62], [1260, 72, 56], [1204, 44, 48]]) { q.fillStyle = '#fffdf6'; q.fillRect(cx - w, y - h, w * 2, h); q.fillStyle = N.pale; q.fillRect(cx + w * .2, y - h, w * .8, h); q.fillStyle = '#54656d'; q.fillRect(cx - w, y - 7, w * 2, 7); for (let i = 0; i < 7; i++) { q.fillStyle = '#fffdf6'; q.beginPath(); q.arc(cx - w + w * 2 * (i + .5) / 7, y - h + 3, w / 6.4, 0, 3.15); q.fill(); } } q.fillStyle = INK; q.fillRect(cx - 17, 1118, 12, 38); q.beginPath(); q.arc(cx - 11, 1112, 9, 0, 7); q.fill(); q.fillStyle = '#9aa8a8'; poly(q, [[cx + 4, 1156], [cx + 22, 1156], [cx + 15, 1118], [cx + 10, 1118]]); q.fill(); q.beginPath(); q.arc(cx + 13, 1112, 9, 0, 7); q.fill(); } q.strokeStyle = '#54656d'; q.lineWidth = 16; q.beginPath(); q.moveTo(168, 1470); q.lineTo(168, 640); q.stroke(); Z.clock(q, 168, 640, 100, 9.42, { hang: false }); });
      // her room: a lamp, and the best chair
      S.room = () => plate((q) => { rect(q, '#33454f', 0, 0, 1080, 1920); NT.pool(q, 130, 600, 200, 800, '#4e616b', { step: 14 }); NT.pool(q, 130, 600, 130, 360, '#a9b1a8', { step: 11 }); rect(q, '#22323c', 0, 1500, 1080, 420); rect(q, '#54656d', 0, 1494, 1080, 8); q.strokeStyle = INK; q.lineWidth = 12; q.beginPath(); q.moveTo(86, 640); q.lineTo(86, 1540); q.stroke(); q.fillStyle = N.cream; poly(q, [[16, 430], [156, 430], [206, 620], [-34, 620]]); q.fill(); q.fillStyle = N.pale; poly(q, [[104, 430], [156, 430], [206, 620], [124, 620]]); q.fill(); q.translate(78, 0);
        // the chair
        q.fillStyle = '#101a20'; q.beginPath(); q.moveTo(330, 1540); q.lineTo(322, 860); q.quadraticCurveTo(340, 700, 590, 700); q.quadraticCurveTo(840, 700, 858, 860); q.lineTo(850, 1540); q.closePath(); q.fill(); q.fillStyle = '#1d2c35'; q.beginPath(); q.moveTo(376, 1400); q.lineTo(372, 890); q.quadraticCurveTo(390, 752, 590, 752); q.quadraticCurveTo(790, 752, 808, 890); q.lineTo(804, 1400); q.closePath(); q.fill(); q.fillStyle = '#4c5f69'; for (const y of [880, 1010, 1140]) for (const x of [470, 590, 710]) { q.beginPath(); q.arc(x + (y === 1010 ? 60 : 0), y, 7, 0, 7); q.fill(); } q.fillStyle = '#2c3e48'; q.beginPath(); q.roundRect(360, 1330, 460, 130, 40); q.fill(); for (const x of [262, 800]) { q.fillStyle = x < 500 ? '#3c505b' : '#172229'; q.beginPath(); q.roundRect(x, 1120, 118, 430, 52); q.fill(); } rect(q, INK, 300, 1540, 24, 40); rect(q, INK, 856, 1540, 24, 40); });
      S.nine = () => plate((q) => { NT.pool(q, 160, 760, 200, 900, '#1c2f3a', { step: 15 }); rect(q, '#4e616b', 372, 384, 38, 940); rect(q, '#4e616b', 372, 384, 446, 38); rect(q, '#22313a', 780, 384, 38, 940); rect(q, '#0d161b', 0, 1320, 1080, 600); rect(q, '#4c5f69', 240, 1320, 700, 34); rect(q, '#17242c', 240, 1354, 700, 90); rect(q, '#4c5f69', 180, 1444, 820, 40); rect(q, '#17242c', 180, 1484, 820, 80); rect(q, '#22323c', 0, 1564, 1080, 380); q.font = '800 condensed 150px Brico'; q.fillStyle = N.pale; q.textAlign = 'center'; q.fillText('9', 224, 700); });
      S.pole = () => plate((q) => { NT.pool(q, 760, 960, 380, 820, '#22343f', { step: 15 }); NT.pool(q, 790, 1040, 230, 480, '#3c505b', { step: 13 }); rect(q, '#17242c', 0, 1500, 1080, 440); rect(q, '#4c5f69', 0, 1492, 1080, 10); rect(q, '#070b0e', 966, 640, 18, 862); rect(q, '#768990', 966, 640, 5, 862); q.fillStyle = N.cream; q.beginPath(); q.arc(870, 742, 92, 0, 7); q.fill(); q.fillStyle = N.pale; q.beginPath(); q.arc(870, 742, 92, -1.2, 1.9); q.fill(); rect(q, '#070b0e', 956, 732, 20, 20); q.fillStyle = INK; q.font = '800 condensed 66px Brico'; q.textAlign = 'center'; q.fillText('BUS', 870, 738); q.fillText('12', 870, 798); });
      S.kerb = () => plate((q) => { NT.pool(q, 860, 760, 260, 1000, '#1c2f3a', { step: 15 }); rect(q, '#22323c', 0, 1430, 1080, 500); rect(q, '#54656d', 0, 1424, 1080, 10); rect(q, '#17242c', 0, 1690, 1080, 240); rect(q, '#768990', 0, 1684, 1080, 10); });
      for (const k of Object.keys(S)) if (typeof S[k] === 'function' && !['run', 'build', 'after'].includes(k)) { const f = S[k]; Object.defineProperty(S, k, { configurable: true, get() { const v = f(); Object.defineProperty(S, k, { value: v }); return v; } }); }
    },
    run(t, b, S) { const g = S.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = N.night; g.fillRect(0, 0, 1080, 1920); g.save(); let i = SHOTS.length - 1; while (i > 0 && t < SHOTS[i][0]) i--; SHOTS[i][1](g, t, S); g.restore(); P.print(g, t, { drain: drain(t) }); } });
  UI.endcard();
  window.CLOCK = A;
  C.start();
})();
