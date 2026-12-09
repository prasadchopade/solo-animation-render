// Reel 53 · The Reading: the drawings (window.DRAW). film.js times and stages them.
// Copied from reel 49 (tag source/reel-49-the-con, film/draw.js), which copied them from reel 20, by name: txt, R, ell, lg, rg,
// sstep, mix, rgba, mouth, eye, head (with three new hair styles and a lip colour), MEN.thief (the season's thief, for his cameo).
// New here: hand-painted lettering, the palm reader (glasses, a greying beard, a mustard cardigan), the hands (a palm with its lines
// and fingers that fold, the back of a hand with a watch, his hands that cradle, rest and lift), the watch and the bracelet, the
// woman, her friend, the people seen from behind, and the night fair (sky, Ferris wheel, stalls, string lights, the rug, the
// lantern, his board). Our own drawings, nobody real. Every function draws from its arguments alone: nothing is kept between
// frames except offscreen backgrounds, built once.
(() => {
  const { W, H, clamp, lerp, mulberry32 } = C;
  const TAU = Math.PI * 2, PI = Math.PI;
  const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

  // ------------------------------------------------------------------ canvas helpers (reel 20, via 49)
  const font = (size, kind = 'cond') => (kind === 'cond' ? `700 condensed ${size}px Bahn` : kind === 'semi' ? `700 semi-condensed ${size}px Bahn` : kind === 'ui' ? `600 semi-condensed ${size}px Bahn` : `400 ${size}px Bahn`);
  function txt(g, s, x, y, size, color, o = {}) {
    g.save();
    g.font = font(size, o.kind || 'cond'); g.fillStyle = color; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
    g.globalAlpha *= o.a ?? 1;
    if ('letterSpacing' in g) g.letterSpacing = (o.ls ?? 0) + 'px';
    if (o.fit) { const w = g.measureText(s).width; if (w > o.fit) { size *= o.fit / w; g.font = font(size, o.kind || 'cond'); } }
    if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = 0; y = 0; }
    if (o.stroke) { g.lineJoin = 'round'; g.strokeStyle = o.stroke; g.lineWidth = size * (o.sw ?? 0.12); g.strokeText(s, x, y); }
    g.fillText(s, x, y);
    g.restore();
  }
  const R = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); };
  const lg = (g, x0, y0, x1, y1, ...stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const rg = (g, x, y, r0, r1, ...stops) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const mix = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, '0')).join(''); };
  const rgba = (c, a) => { const [r, gg, b] = hex(c); return `rgba(${r},${gg},${b},${a})`; };
  const seedOf = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // ------------------------------------------------------------------ hand-painted lettering (new): Barlow Condensed, each letter
  // set by hand: a little tilt and lift of its own (seeded by the text, so it never changes between frames), a thin dark edge,
  // a drop of shadow. o.size, o.color, o.edge, o.align ('center' | 'left'), o.a, o.n: letters shown (for writing on).
  function paint(g, s, x, y, size, color, o = {}) {
    g.save(); g.font = font(size, 'cond'); g.textBaseline = 'alphabetic';
    const r = mulberry32(seedOf(s) ^ (o.seed || 0)), chars = [...s], ws = chars.map((ch) => g.measureText(ch).width * 1.02);
    const tot = ws.reduce((a, b) => a + b, 0) + (o.ls || 0) * (chars.length - 1);
    let cx = o.align === 'left' ? x : x - tot / 2;
    const n = o.n ?? chars.length;
    g.globalAlpha *= o.a ?? 1;
    chars.forEach((ch, i) => {
      const rot = (r() - 0.5) * 0.09, dy = (r() - 0.5) * size * 0.05, sc = 1 + (r() - 0.5) * 0.06;
      if (i < n && ch !== ' ') {
        g.save(); g.translate(cx + ws[i] / 2, y + dy); g.rotate(rot); g.scale(sc, sc);
        g.textAlign = 'center';
        if (o.shadow !== false) { g.fillStyle = 'rgba(10,6,20,0.55)'; g.fillText(ch, size * 0.035, size * 0.05); }
        g.lineJoin = 'round'; g.strokeStyle = o.edge || 'rgba(30,16,8,0.85)'; g.lineWidth = size * (o.sw ?? 0.09); g.strokeText(ch, 0, 0);
        g.fillStyle = color; g.fillText(ch, 0, 0);
        g.restore();
      }
      cx += ws[i] + (o.ls || 0);
    });
    g.restore();
    return tot;
  }

  // ------------------------------------------------------------------ the mouth and the eyes (reel 20, from reel 19's rig)
  function mouth(g, cy, op, o = {}) {
    const lip = o.lip || '#7d463b';
    if (op < 0.012) {
      const w = o.w0 ?? 44, sm = o.smile || 0;
      g.lineCap = 'round'; g.strokeStyle = o.line || '#3c1d18'; g.lineWidth = o.lw0 ?? 6;
      g.beginPath(); g.moveTo(-w, cy - sm * 12 + (o.frown || 0) * 6); g.quadraticCurveTo(0, cy + 3 + sm * 13 - (o.frown || 0) * 8, w, cy - sm * 12 + (o.frown || 0) * 6); g.stroke();
      if (o.lipFill) { g.strokeStyle = o.lipFill; g.lineWidth = 5; g.beginPath(); g.moveTo(-w * 0.7, cy + 6 + sm * 4); g.quadraticCurveTo(0, cy + 16 + sm * 10, w * 0.7, cy + 6 + sm * 4); g.stroke(); }
      return;
    }
    const oh = o.oh || 0, w = (lerp(36, 92, sstep(0, 0.35, op)) - 13 * sstep(0.6, 1, op)) * (1 - 0.5 * oh), top = 3 + 70 * Math.pow(op, 1.1) + 10 * oh, bot = 3 + 128 * Math.pow(op, 1.15);
    const shape = () => { g.beginPath(); g.moveTo(-w, cy); g.bezierCurveTo(-w * 0.74, cy - top * 1.33, w * 0.74, cy - top * 1.33, w, cy); g.bezierCurveTo(w * 0.88, cy + bot * 1.3, -w * 0.88, cy + bot * 1.3, -w, cy); g.closePath(); };
    g.save(); shape(); g.fillStyle = lg(g, 0, cy - top, 0, cy + bot, [0, '#7c1d27'], [0.45, '#4a0d16'], [1, '#2a060c']); g.fill(); shape(); g.clip();
    const tongueY = cy + bot * 0.82, trx = w * 0.72, try_ = bot * 0.38;
    ell(g, 0, tongueY, trx, try_); g.fillStyle = lg(g, 0, tongueY - try_, 0, tongueY + try_, [0, '#ea7b82'], [1, '#b13b4a']); g.fill();
    const tb1 = Math.min(1, op * 2.6) * (1 - oh), hT = 26 * tb1, cyT = cy - top;
    if (tb1 > 0.02) { g.fillStyle = '#f7f2e4'; ell(g, 0, cyT, w * 0.8, hT); g.fill(); }
    g.restore();
    shape(); g.strokeStyle = lip; g.lineWidth = lerp(4.5, 11, sstep(0, 0.7, op)); g.lineJoin = 'round'; g.stroke();
  }
  function eye(g, side, cx, cy, close, o = {}) {
    const w = o.ew ?? 45, h = o.eh ?? 25, look = o.look || [0, 0], lid = o.lidC || '#231510';
    if (close < 0.92) {
      const up = h * 1.75 * (1 - close), dn = h * 1.05 * (1 - close * 0.72);
      const shape = () => { g.beginPath(); g.moveTo(cx - w, cy + 3); g.quadraticCurveTo(cx - side * 6, cy - up, cx + w, cy + 3); g.quadraticCurveTo(cx + side * 6, cy + dn, cx - w, cy + 3); g.closePath(); };
      g.save(); shape(); g.fillStyle = '#fbf7ee'; g.fill(); shape(); g.clip();
      const ix = cx + look[0], iy = cy - 3 + look[1], ir = o.ir ?? 18;
      ell(g, ix, iy, ir, ir); g.fillStyle = rg(g, ix, iy, 2, ir, [0, o.iris2 || '#4f3421'], [1, o.iris || '#26170d']); g.fill();
      ell(g, ix, iy, ir * 0.52, ir * 0.52); g.fillStyle = '#060404'; g.fill();
      ell(g, ix - 6, iy - 7, 4.6, 4.6); g.fillStyle = 'rgba(255,255,255,0.92)'; g.fill();
      g.fillStyle = 'rgba(40,20,10,0.16)'; g.fillRect(cx - w, cy - up - 3, w * 2, up * 0.62);
      g.restore();
      g.strokeStyle = lid; g.lineCap = 'round'; g.lineWidth = o.lidW ?? 6.5;
      g.beginPath(); g.moveTo(cx - w, cy + 3); g.quadraticCurveTo(cx - side * 6, cy - up, cx + w, cy + 3); g.stroke();
      if (o.lash) { g.lineWidth = 4.5; g.beginPath(); g.moveTo(cx + side * w * 0.92, cy + 1); g.lineTo(cx + side * (w + 13), cy - 9); g.stroke(); }
      g.strokeStyle = 'rgba(40,20,10,0.32)'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(cx - w * 0.82, cy + 4); g.quadraticCurveTo(cx + side * 6, cy + dn, cx + w * 0.82, cy + 4); g.stroke();
    } else {
      g.strokeStyle = lid; g.lineWidth = (o.lidW ?? 6.5) + 1; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - w * 0.92, cy + 1); g.quadraticCurveTo(cx, cy + 13, cx + w * 0.92, cy + 1); g.stroke();
    }
  }

  // ------------------------------------------------------------------ the people's looks
  const MEN = {
    // the season's thief (reel 49): only for his cameo, far back
    thief: { skin: '#b27a54', skinD: '#8a583a', skinH: '#cf9a72', hair: '#15100c', style: 'cap', must: 'thin', stub: 0, brow: 15, browTilt: 8, jaw: 0.98, ew: 43, eh: 22, mole: [84, 62] },
    // the palm reader: the kindest face at the fair. Greying, a neat beard, round glasses (drawn by readerHead)
    reader: { skin: '#c68e63', skinD: '#9b6441', skinH: '#e2b48c', hair: '#8f8a83', hairD: '#5f5a55', style: 'recede', must: 'thick', mustC: '#9d978f', stub: 0, brow: 13, browTilt: 1, jaw: 1.02, ew: 42, eh: 21 },
    // the woman ahead of you: a bob, small gold studs
    woman: { skin: '#a06a48', skinD: '#7a4c31', skinH: '#c08a63', hair: '#1a1210', style: 'bob', must: null, brow: 10, browTilt: 5, jaw: 0.9, ew: 44, eh: 23, lip: '#9c3f3a', lash: true, studs: true },
    // her friend, candy floss in hand: cropped hair
    friend: { skin: '#7d4e34', skinD: '#5c3622', skinH: '#9a6646', hair: '#0f0b09', style: 'crop', must: null, brow: 10, browTilt: 3, jaw: 0.94, ew: 43, eh: 23, lip: '#7a3330', lash: true },
  };
  // reel 20's head, frontal (via 49); o.browUp lifts both brows, o.browIn pinches them. New: L.lip, L.lash, L.studs, L.mustC, and the
  // 'bob' and 'crop' hair (drawn behind and over the face), 'recede' in two greys.
  function head(g, L, o = {}) {
    const op = o.op ?? 0, close = o.close ?? 0, hw = 186 * L.jaw, drop = 104 * op, chin = 232 + drop, ey = -28, ex = 80;
    if (L.style === 'bob') {                                   // the hair behind the face: to the jaw, a soft curve under at the ends
      g.fillStyle = L.hair; g.beginPath(); g.moveTo(-hw - 34, -60); g.bezierCurveTo(-hw - 40, -300, hw + 40, -300, hw + 34, -60);
      g.bezierCurveTo(hw + 44, 60, hw + 40, 150, hw + 6, 196); g.quadraticCurveTo(hw - 40, 214, hw - 60, 180); g.lineTo(-hw + 60, 180); g.quadraticCurveTo(-hw + 40, 214, -hw - 6, 196);
      g.bezierCurveTo(-hw - 40, 150, -hw - 44, 60, -hw - 34, -60); g.closePath(); g.fill();
    }
    for (const k of [-1, 1]) { ell(g, k * (hw + 1), -18, 25, 42, k * 0.08); g.fillStyle = L.skin; g.fill(); ell(g, k * (hw + 3), -16, 12, 24, k * 0.08); g.fillStyle = L.skinD; g.fill(); }
    if (L.studs) for (const k of [-1, 1]) { ell(g, k * (hw + 4), 22, 7, 7); g.fillStyle = '#f2cf63'; g.fill(); }
    const path = () => {
      g.beginPath(); g.moveTo(-hw, -40);
      g.bezierCurveTo(-hw - 4, -216, -100, -266, 0, -266); g.bezierCurveTo(100, -266, hw + 4, -216, hw, -40);
      g.bezierCurveTo(hw + 4, 58, 152 - 16 * op, 150 + 44 * op, 88 - 6 * op, 205 + 82 * op);
      g.bezierCurveTo(60, chin - 4, 28, chin, 0, chin); g.bezierCurveTo(-28, chin, -60, chin - 4, -88 + 6 * op, 205 + 82 * op);
      g.bezierCurveTo(-152 + 16 * op, 150 + 44 * op, -hw - 4, 58, -hw, -40); g.closePath();
    };
    path(); g.fillStyle = lg(g, -hw, -200, hw, 240, [0, L.skinH], [0.45, L.skin], [1, L.skinD]); g.fill();
    g.save(); path(); g.clip();
    g.fillStyle = rg(g, 0, -40, 150, 330, [0, 'rgba(90,45,25,0)'], [1, 'rgba(90,45,25,0.3)']); g.fillRect(-300, -300, 600, 700);
    if (o.light) { g.fillStyle = rg(g, o.light[0], o.light[1], 20, 420, [0, `rgba(255,196,120,${o.light[2] ?? 0.22})`], [1, 'rgba(255,196,120,0)']); g.fillRect(-300, -300, 600, 700); }
    g.restore();
    const my = 118 + drop * 0.2;
    mouth(g, my, op, { lip: L.lip || '#83503f', w0: 44, frown: o.frown ?? 0, smile: o.smile ?? 0, oh: o.oh || 0, lipFill: L.lip ? mix(L.lip, '#ffffff', 0.1) : null });
    if (L.must) {
      const big = L.must === 'thick', th = big ? 24 : 13, w = big ? 62 : 52;
      g.fillStyle = L.mustC || L.hair; g.beginPath(); g.moveTo(0, 74); g.bezierCurveTo(-18, 66, -w * 0.72, 70, -w, my - 10 + (big ? 4 : 0)); g.bezierCurveTo(-w * 0.7, 74 + th, -24, 76 + th, 0, 84 + th * 0.3); g.bezierCurveTo(24, 76 + th, w * 0.7, 74 + th, w, my - 10 + (big ? 4 : 0)); g.bezierCurveTo(w * 0.72, 70, 18, 66, 0, 74); g.closePath(); g.fill();
    }
    const ny = 44;
    g.fillStyle = 'rgba(90,45,25,0.22)'; ell(g, 0, ny + 15, 36, 9); g.fill();
    g.strokeStyle = 'rgba(90,45,25,0.26)'; g.lineWidth = 3.5; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 22, ny - 18); g.quadraticCurveTo(k * 31, ny, k * 25, ny + 10); g.stroke(); }
    for (const k of [-1, 1]) { ell(g, k * 13, ny + 9, 8, 4.6, k * 0.25); g.fillStyle = '#4a2416'; g.fill(); }
    g.fillStyle = 'rgba(255,240,226,0.1)'; ell(g, -5, ny - 8, 10, 15); g.fill();
    if (L.mole) { g.fillStyle = '#2a1710'; ell(g, L.mole[0], L.mole[1], 9.5, 9); g.fill(); }
    const eo = { ew: L.ew, eh: L.eh, ir: 17, look: o.look, lash: L.lash };
    eye(g, -1, -ex, ey, close, eo); eye(g, 1, ex, ey, close, eo);
    const bu = o.browUp || 0, bi = o.browIn || 0;
    g.strokeStyle = L.style === 'recede' ? (L.hairD || L.hair) : L.hair; g.lineCap = 'round'; g.lineWidth = L.brow;
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * (ex - 48), ey - 40 + L.browTilt - 22 * bu - 16 * bi); g.quadraticCurveTo(k * (ex + 6), ey - 60 - 26 * bu, k * (ex + 54), ey - 40 - L.browTilt * 0.3 - 18 * bu + 10 * bi); g.stroke(); }
    g.fillStyle = L.hair;
    const hh = hw + 6;
    if (L.style === 'recede') {
      g.beginPath(); g.moveTo(-hh, -60); g.bezierCurveTo(-hh - 6, -230, -80, -282, 0, -282); g.bezierCurveTo(80, -282, hh + 6, -230, hh, -60); g.bezierCurveTo(hh - 16, -160, 120, -226, 60, -214); g.quadraticCurveTo(0, -250, -60, -214); g.bezierCurveTo(-120, -226, -hh + 16, -160, -hh, -60); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 4; for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(k * (hh - 8 - i * 14), -70 - i * 34); g.quadraticCurveTo(k * (hh - 30 - i * 10), -150 - i * 22, k * (hh - 70 - i * 16), -200 - i * 10); g.stroke(); }
    }
    if (L.style === 'bob') {                                  // the fringe, swept to one side, over the forehead
      g.beginPath(); g.moveTo(-hh - 8, -40); g.bezierCurveTo(-hh - 10, -250, -60, -300, 30, -292); g.bezierCurveTo(130, -286, hh + 14, -220, hh + 10, -50);
      g.bezierCurveTo(hh - 10, -150, 120, -170, 40, -150); g.bezierCurveTo(-20, -140, -90, -150, -130, -120); g.bezierCurveTo(-150, -100, -hh + 10, -80, -hh - 8, -40); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,240,230,0.14)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-60, -270); g.quadraticCurveTo(40, -260, 120, -200); g.stroke();
    }
    if (L.style === 'crop') { g.beginPath(); g.moveTo(-hh + 2, -70); g.bezierCurveTo(-hh - 4, -260, -80, -292, 0, -292); g.bezierCurveTo(80, -292, hh + 4, -260, hh - 2, -70); g.bezierCurveTo(hh - 26, -170, 120, -208, 0, -212); g.bezierCurveTo(-120, -208, -hh + 26, -170, -hh + 2, -70); g.fill(); }
  }

  // ------------------------------------------------------------------ the palm reader's face: head(), then his beard, his glasses,
  // the creases of a man who smiles a lot. o as head(); o.glint: a sweep of lantern light across the lenses.
  function readerHead(g, o = {}) {
    const L = MEN.reader, op = o.op ?? 0, hw = 186 * L.jaw, drop = 104 * op, chin = 232 + drop, my = 118 + drop * 0.2;
    head(g, L, o);
    // the beard: along the jaw from ear to ear and round the chin, open round the mouth; the moustache (head's) joins it
    const beard = () => {
      g.beginPath(); g.moveTo(-hw + 2, -6);
      g.bezierCurveTo(-hw + 6, 70, -150 + 16 * op, 160 + 44 * op, -88 + 6 * op, 210 + 84 * op);
      g.bezierCurveTo(-60, chin + 18, -28, chin + 24, 0, chin + 24); g.bezierCurveTo(28, chin + 24, 60, chin + 18, 88 - 6 * op, 210 + 84 * op);
      g.bezierCurveTo(150 - 16 * op, 160 + 44 * op, hw - 6, 70, hw - 2, -6);
      g.bezierCurveTo(hw - 30, 40, 120, 96, 66, my + 6);                       // the cheek line, down to the mouth's corner
      g.bezierCurveTo(56, my + 46 + 70 * op, -56, my + 46 + 70 * op, -66, my + 6);   // under the lower lip
      g.bezierCurveTo(-120, 96, -hw + 30, 40, -hw + 2, -6); g.closePath();
    };
    beard(); g.fillStyle = lg(g, 0, 40, 0, chin + 24, [0, '#a8a29a'], [0.6, '#8f8981'], [1, '#77716a']); g.fill();
    g.save(); beard(); g.clip();
    const r = mulberry32(53);                                                 // salt and pepper
    for (let i = 0; i < 150; i++) { const x = (r() - 0.5) * 2 * hw, y = r() * (chin + 30); g.strokeStyle = r() < 0.5 ? 'rgba(70,64,58,0.55)' : 'rgba(232,226,216,0.5)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x > 0 ? -3 : 3), y + 9); g.stroke(); }
    g.restore();
    g.strokeStyle = 'rgba(70,60,52,0.5)'; g.lineWidth = 3; beard(); g.stroke();
    // smile creases at the eyes' outer corners
    g.strokeStyle = 'rgba(110,60,35,0.38)'; g.lineWidth = 3; g.lineCap = 'round';
    for (const k of [-1, 1]) for (const d of [-12, 0, 12]) { g.beginPath(); g.moveTo(k * 140, -24 + d); g.lineTo(k * (160 + (d === 0 ? 8 : 4)), -26 + d * 1.5); g.stroke(); }
    // round glasses: thin gold rims, a bridge, the arms to the ears, a faint lens tint and the lantern's glint
    const rr = 60;
    for (const k of [-1, 1]) {
      ell(g, k * 80, -26, rr, rr * 0.92); g.fillStyle = 'rgba(220,235,255,0.08)'; g.fill();
      g.strokeStyle = '#c9a04a'; g.lineWidth = 6.5; g.stroke();
      g.strokeStyle = 'rgba(255,238,190,0.5)'; g.lineWidth = 2; ell(g, k * 80, -26, rr - 4, rr * 0.92 - 4); g.stroke();
      g.strokeStyle = '#b48b3c'; g.lineWidth = 5; g.beginPath(); g.moveTo(k * (80 + rr), -34); g.lineTo(k * (hw + 2), -40); g.stroke();
      const gl = o.glint ?? 0.35;
      if (gl > 0.02) { g.save(); ell(g, k * 80, -26, rr - 6, rr * 0.92 - 6); g.clip(); g.strokeStyle = `rgba(255,250,235,${0.55 * gl})`; g.lineWidth = 9; g.beginPath(); g.moveTo(k * 80 - 30, -70); g.lineTo(k * 80 + 10, -2); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(k * 80 - 6, -76); g.lineTo(k * 80 + 30, -14); g.stroke(); g.restore(); }
    }
    g.strokeStyle = '#c9a04a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-22, -40); g.quadraticCurveTo(0, -56, 22, -40); g.stroke();
  }

  // ------------------------------------------------------------------ hands (new). A palm seen from above: the wrist at the
  // origin, the fingers toward −y; one unit is the palm's length, wrist to knuckles. A right hand has its thumb on +x; o.left
  // mirrors. o.fs foreshortens along the hand (default 0.86). o.curl folds the four fingers over the palm (0 open, 1 closed),
  // each about its base: past a right angle we see its back and its nail. o.lines: the palm's lines (0..1, how strongly drawn).
  const FIN = [[-0.32, -0.93, 0.58, 0.19, -0.13], [-0.11, -1.0, 0.76, 0.21, -0.045], [0.11, -1.02, 0.84, 0.215, 0.02], [0.33, -0.97, 0.76, 0.21, 0.09]];   // little, ring, middle, index: base x, base y, length, width, splay
  const palmTone = (skin) => mix(skin, '#f5cfb2', 0.36);
  const lineTone = (skin) => mix(skin, '#24100a', 0.55);
  function capsule(g, x0, y0, x1, y1, w0, w1) {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
    g.beginPath(); g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); g.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
    g.arc(x1, y1, w1 / 2, a + PI / 2, a - PI / 2, true); g.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); g.arc(x0, y0, w0 / 2, a - PI / 2, a + PI / 2, true); g.closePath();
  }
  function palmUp(g, x, y, ang, s, o = {}) {
    const skin = o.skin || '#a87452', pt = palmTone(skin), ln = lineTone(skin), out = mix(skin, '#2a1208', 0.48), curl = o.curl || 0;
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(o.left ? -s : s, s * (o.fs ?? 0.86)); g.lineJoin = 'round'; g.lineCap = 'round';
    const lw = 0.016;
    // the thumb (palm side): from the mound up and out
    const tA = -0.92 + (o.thumbIn || 0) * 0.6, tb = [0.43, -0.3], tL = 0.6, tTip = [tb[0] + Math.cos(tA) * tL, tb[1] + Math.sin(tA) * tL];
    capsule(g, tb[0], tb[1], tTip[0], tTip[1], 0.29, 0.21); g.fillStyle = lg(g, tb[0], tb[1], tTip[0], tTip[1], [0, pt], [1, mix(pt, '#ffe9da', 0.25)]); g.fill(); g.strokeStyle = out; g.lineWidth = lw; g.stroke();
    { const m = [lerp(tb[0], tTip[0], 0.62), lerp(tb[1], tTip[1], 0.62)], nx = -Math.sin(tA), ny = Math.cos(tA); g.strokeStyle = rgba(ln, 0.55); g.lineWidth = 0.012; g.beginPath(); g.moveTo(m[0] - nx * 0.08, m[1] - ny * 0.08); g.quadraticCurveTo(m[0] + Math.cos(tA) * 0.02, m[1] + Math.sin(tA) * 0.02, m[0] + nx * 0.08, m[1] + ny * 0.08); g.stroke(); }
    // the fingers that still point away (palm side), drawn under the palm's edge
    const tipOf = (f) => { const [bx, by, L, , sp] = f, th = curl * 2.95, c = Math.cos(th); return [bx + Math.sin(sp) * L * c, by - Math.cos(sp) * L * c, c]; };
    const fingerFront = (f) => {
      const [bx, by, L, wd] = f, [tx, ty, c] = tipOf(f); if (c <= 0.02) return;
      capsule(g, bx, by + 0.03, tx, ty, wd, wd * 0.9); g.fillStyle = lg(g, bx, by, tx, ty, [0, pt], [1, mix(pt, '#ffe9da', 0.2)]); g.fill(); g.strokeStyle = out; g.lineWidth = lw; g.stroke();
      g.strokeStyle = rgba(ln, 0.5); g.lineWidth = 0.011;
      for (const k of [0.33, 0.66]) { const cx = lerp(bx, tx, k), cy = lerp(by, ty, k); g.beginPath(); g.moveTo(cx - wd * 0.36, cy + 0.008); g.quadraticCurveTo(cx, cy + 0.03, cx + wd * 0.36, cy + 0.008); g.stroke(); }
    };
    for (const f of FIN) fingerFront(f);
    // the palm
    const palm = () => {
      g.beginPath(); g.moveTo(-0.31, 0.02);
      g.bezierCurveTo(-0.4, -0.2, -0.44, -0.5, -0.42, -0.72); g.bezierCurveTo(-0.42, -0.86, -0.4, -0.95, -0.36, -0.98);
      g.bezierCurveTo(-0.15, -1.06, 0.2, -1.07, 0.42, -1.0);
      g.bezierCurveTo(0.47, -0.88, 0.47, -0.72, 0.46, -0.62);
      g.bezierCurveTo(0.5, -0.45, 0.46, -0.2, 0.34, -0.06); g.quadraticCurveTo(0.33, 0.0, 0.31, 0.02); g.closePath();
    };
    palm(); g.fillStyle = lg(g, 0, -1, 0, 0, [0, mix(pt, '#ffe9da', 0.15)], [1, pt]); g.fill();
    g.save(); palm(); g.clip();
    g.fillStyle = rg(g, 0.02, -0.55, 0.05, 0.42, [0, rgba(mix(skin, '#5a2a18', 0.3), 0.16)], [1, 'rgba(0,0,0,0)']); g.fillRect(-1, -1.2, 2, 1.4);   // the hollow
    g.fillStyle = rg(g, 0.3, -0.25, 0.02, 0.26, [0, 'rgba(255,240,228,0.32)'], [1, 'rgba(255,240,228,0)']); g.fillRect(-1, -1.2, 2, 1.4);           // the thumb's mound
    g.fillStyle = rg(g, -0.3, -0.35, 0.02, 0.24, [0, 'rgba(255,240,228,0.2)'], [1, 'rgba(255,240,228,0)']); g.fillRect(-1, -1.2, 2, 1.4);
    // the lines: heart, head, life, and a faint fate line
    const li = o.lines ?? 1;
    if (li > 0.01) {
      const stroke = (w, a, fn) => { g.strokeStyle = rgba(ln, a * li); g.lineWidth = w; g.beginPath(); fn(); g.stroke(); };
      stroke(0.026, 0.62, () => { g.moveTo(-0.44, -0.75); g.bezierCurveTo(-0.22, -0.8, 0.0, -0.78, 0.2, -0.86); });                         // heart
      stroke(0.024, 0.6, () => { g.moveTo(0.44, -0.64); g.bezierCurveTo(0.2, -0.6, -0.05, -0.55, -0.32, -0.47); });                          // head
      stroke(0.027, 0.66, () => { g.moveTo(0.43, -0.64); g.bezierCurveTo(0.2, -0.55, 0.1, -0.35, 0.15, -0.05); });                           // life
      stroke(0.014, 0.32, () => { g.moveTo(0.0, -0.06); g.bezierCurveTo(-0.02, -0.3, 0.02, -0.5, -0.01, -0.74); });                          // fate
      stroke(0.01, 0.3, () => { for (let i = 0; i < 3; i++) { g.moveTo(-0.2 + i * 0.07, -0.02); g.lineTo(-0.16 + i * 0.07, 0.03); } });     // wrist creases
    }
    g.restore();
    palm(); g.strokeStyle = out; g.lineWidth = lw; g.stroke();
    // the fingers folded over the palm: their backs, nails toward the wrist
    for (const f of FIN) {
      const [bx, by, L, wd] = f, [tx, ty, c] = tipOf(f); if (c > 0.02) continue;
      const back = mix(skin, '#2a1208', 0.05);
      if (c > -0.15) { ell(g, bx, by, wd * 0.55, wd * 0.5); g.fillStyle = back; g.fill(); g.strokeStyle = out; g.lineWidth = lw; g.stroke(); continue; }
      capsule(g, bx, by - 0.02, tx, ty, wd * 1.04, wd * 0.94); g.fillStyle = lg(g, bx, by, tx, ty, [0, mix(back, '#ffe2c8', 0.12)], [1, back]); g.fill(); g.strokeStyle = out; g.lineWidth = lw; g.stroke();
      const nl = [lerp(bx, tx, 0.78), lerp(by, ty, 0.78)]; ell(g, nl[0], nl[1], wd * 0.3, Math.max(0.02, (ty - by) * 0.12)); g.fillStyle = mix(skin, '#f3d9cc', 0.55); g.fill();
    }
    g.restore();
  }
  // the back of a hand, palm down, fingers toward −y, close together and relaxed; a left hand has its thumb on +x (o.left: false
  // mirrors it to a right hand). o.watch: draw the watch on the wrist; o.band: the pale band where it was. o.curl: the fingers fold
  // under (their backs shorten, the tips round off). o.spread: fingers apart (0 together).
  function backHand(g, x, y, ang, s, o = {}) {
    const skin = o.skin || '#a87452', out = mix(skin, '#2a1208', 0.48), hi = mix(skin, '#ffe6cc', 0.2), mir = o.left === false ? -1 : 1;
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(mir * s, s * (o.fs ?? 0.86)); g.lineJoin = 'round'; g.lineCap = 'round';
    const lw = 0.017, curl = o.curl ?? 0.15, spread = o.spread ?? 0.25;
    // the thumb, along the inner side, under the hand's edge
    const tc = o.thumbTuck || 0, ta = -1.05 + 0.5 * tc, tL = 0.5 - 0.15 * tc, tb = [0.3, -0.3], tt = [tb[0] + Math.cos(ta) * tL, tb[1] + Math.sin(ta) * tL];
    capsule(g, tb[0], tb[1], tt[0], tt[1], 0.27, 0.2); g.fillStyle = lg(g, tb[0], tb[1], tt[0], tt[1], [0, skin], [1, hi]); g.fill(); g.strokeStyle = out; g.lineWidth = lw; g.stroke();
    ell(g, tt[0] - Math.cos(ta) * 0.05, tt[1] - Math.sin(ta) * 0.05, 0.065, 0.08, ta + PI / 2); g.fillStyle = mix(skin, '#f3dccf', 0.5); g.fill();
    // the fingers, little first (index on the thumb's side, +x)
    const F = [[-0.3, -0.92, 0.5, 0.19, -0.1], [-0.1, -0.99, 0.66, 0.205, -0.035], [0.11, -1.0, 0.72, 0.21, 0.025], [0.31, -0.95, 0.65, 0.205, 0.09]];
    for (let i = 0; i < 4; i++) {
      const [bx, by, L, wd, sp] = F[i], Lc = L * (1 - 0.62 * curl), a = sp * spread * 4;
      const tx = bx + Math.sin(a) * Lc, ty = by - Math.cos(a) * Lc;
      capsule(g, bx, by + 0.05, tx, ty, wd, wd * (curl > 0.5 ? 0.98 : 0.9)); g.fillStyle = lg(g, bx, by, tx, ty, [0, skin], [1, hi]); g.fill(); g.strokeStyle = out; g.lineWidth = lw; g.stroke();
      if (curl < 0.55) { ell(g, lerp(bx, tx, 0.84), lerp(by, ty, 0.84), wd * 0.3, Math.max(0.02, wd * 0.36 * (1 - curl))); g.fillStyle = mix(skin, '#f3dccf', 0.5); g.fill(); }
      g.strokeStyle = rgba(out, 0.38); g.lineWidth = 0.011; const kx = lerp(bx, tx, 0.5), ky = lerp(by, ty, 0.5); g.beginPath(); g.moveTo(kx - wd * 0.28, ky + 0.005); g.quadraticCurveTo(kx, ky - 0.025, kx + wd * 0.28, ky + 0.005); g.stroke();
    }
    // the back of the hand
    const back = () => { g.beginPath(); g.moveTo(-0.3, 0.03); g.bezierCurveTo(-0.38, -0.3, -0.41, -0.7, -0.38, -0.95); g.bezierCurveTo(-0.15, -1.04, 0.2, -1.05, 0.41, -0.97); g.bezierCurveTo(0.45, -0.72, 0.4, -0.42, 0.33, -0.2); g.quadraticCurveTo(0.32, -0.04, 0.3, 0.03); g.closePath(); };
    back(); g.fillStyle = lg(g, 0, -1, 0, 0.1, [0, hi], [0.6, skin], [1, mix(skin, '#3a1d10', 0.07)]); g.fill(); g.strokeStyle = out; g.lineWidth = lw; g.stroke();
    for (let i = 0; i < 4; i++) { const bx = F[i][0], by = F[i][1] + 0.07; ell(g, bx, by, 0.06, 0.035); g.fillStyle = 'rgba(255,236,220,0.25)'; g.fill(); g.strokeStyle = rgba(out, 0.16); g.lineWidth = 0.01; g.beginPath(); g.moveTo(bx * 0.45, -0.22); g.lineTo(bx * 0.95, by + 0.04); g.stroke(); }
    if (o.band) { g.fillStyle = rgba(mix(skin, '#ffe9d8', 0.68), o.band); g.beginPath(); g.moveTo(-0.33, 0.04); g.quadraticCurveTo(0, 0.0, 0.33, 0.04); g.lineTo(0.33, 0.24); g.quadraticCurveTo(0, 0.2, -0.33, 0.24); g.closePath(); g.fill(); g.strokeStyle = rgba(mix(skin, '#5a2a18', 0.3), 0.35 * o.band); g.lineWidth = 0.008; g.stroke(); }
    g.restore();
    if (o.watch) watch(g, x - Math.sin(ang) * 0.1 * s * (o.fs ?? 0.86), y + Math.cos(ang) * 0.1 * s * (o.fs ?? 0.86), ang + PI / 2, s * 0.6, { len: 0.72 });   // the strap across the wrist
  }
  // his reading hand: palm down, the index finger out, the other three folded under, the thumb along them. Fingers toward −y.
  function pointHand(g, x, y, ang, s, o = {}) {
    const skin = o.skin || '#c68e63', out = mix(skin, '#2a1208', 0.48), hi = mix(skin, '#ffe6cc', 0.2), mir = o.left ? -1 : 1;
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(mir * s, s * (o.fs ?? 0.9)); g.lineJoin = 'round'; g.lineCap = 'round';
    const lw = 0.017;
    // the three folded fingers: short, round, side by side under the knuckles
    for (const [bx, wd] of [[0.3, 0.19], [0.1, 0.205], [-0.1, 0.205]]) { capsule(g, bx, -0.9, bx + 0.01, -1.08, wd, wd * 1.02); g.fillStyle = skin; g.fill(); g.strokeStyle = out; g.lineWidth = lw; g.stroke(); }
    // the thumb, tucked along the middle finger
    capsule(g, -0.3, -0.35, -0.14, -0.95, 0.25, 0.19); g.fillStyle = lg(g, -0.3, -0.35, -0.14, -0.95, [0, skin], [1, hi]); g.fill(); g.strokeStyle = out; g.lineWidth = lw; g.stroke();
    ell(g, -0.16, -0.88, 0.06, 0.075, 0.15); g.fillStyle = mix(skin, '#f3dccf', 0.5); g.fill();
    // the back of the hand
    g.beginPath(); g.moveTo(-0.3, 0.03); g.bezierCurveTo(-0.37, -0.3, -0.4, -0.66, -0.36, -0.9); g.bezierCurveTo(-0.15, -0.99, 0.2, -1.0, 0.4, -0.92); g.bezierCurveTo(0.44, -0.7, 0.4, -0.42, 0.33, -0.2); g.quadraticCurveTo(0.32, -0.04, 0.3, 0.03); g.closePath();
    g.fillStyle = lg(g, 0, -1, 0, 0.1, [0, hi], [0.6, skin], [1, mix(skin, '#3a1d10', 0.07)]); g.fill(); g.strokeStyle = out; g.lineWidth = lw; g.stroke();
    // the index finger, out straight
    const L = o.reach ?? 0.82;
    capsule(g, -0.25, -0.86, -0.27, -0.86 - L, 0.21, 0.18); g.fillStyle = lg(g, 0, -0.86, 0, -0.86 - L, [0, skin], [1, hi]); g.fill(); g.strokeStyle = out; g.lineWidth = lw; g.stroke();
    ell(g, -0.27, -0.86 - L + 0.1, 0.065, 0.08); g.fillStyle = mix(skin, '#f3dccf', 0.55); g.fill();
    g.strokeStyle = rgba(out, 0.38); g.lineWidth = 0.011; for (const k of [0.35, 0.65]) { const yy = -0.86 - L * k; g.beginPath(); g.moveTo(-0.33, yy); g.quadraticCurveTo(-0.26, yy - 0.02, -0.19, yy); g.stroke(); }
    for (const bx of [-0.25, -0.05, 0.12, 0.3]) { ell(g, bx, -0.86, 0.055, 0.03); g.fillStyle = 'rgba(255,236,220,0.25)'; g.fill(); }
    g.restore();
  }
  // where pointHand's fingertip lands, for a given wrist, angle and size (to put the fingertip on a palm line)
  function pointTip(x, y, ang, s, o = {}) { const L = o.reach ?? 0.82, mir = o.left ? -1 : 1, lx = -0.27 * mir * s, ly = (-0.86 - L + 0.06) * s * (o.fs ?? 0.9); return [x + lx * Math.cos(ang) - ly * Math.sin(ang), y + lx * Math.sin(ang) + ly * Math.cos(ang)]; }
  // a velvet cushion, seen from above at an angle
  function cushion(g, x, y, w, h) {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,0.35)'; ell(g, 6, h * 0.55, w * 0.52, h * 0.32); g.fill();
    g.beginPath(); g.moveTo(-w / 2, 0); g.bezierCurveTo(-w / 2, -h * 0.7, w / 2, -h * 0.7, w / 2, 0); g.bezierCurveTo(w / 2, h * 0.6, -w / 2, h * 0.6, -w / 2, 0); g.closePath();
    g.fillStyle = lg(g, 0, -h * 0.6, 0, h * 0.5, [0, '#7a3f8c'], [0.6, '#552a66'], [1, '#341a40']); g.fill();
    g.strokeStyle = '#e0b84a'; g.lineWidth = 5; g.stroke();
    for (const [px, py] of [[-w / 2, 0], [w / 2, 0]]) { g.fillStyle = '#e0b84a'; ell(g, px, py, 10, 10); g.fill(); g.strokeStyle = '#e0b84a'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.sign(px) * 16, py + 10 + i * 6); g.stroke(); } }
    g.restore();
  }
  // the watch from above: a gold case, a cream face, hands at a quarter to ten, a brown leather strap across the wrist.
  // Local: the case at the origin, the strap along y. o.open (0..1): the buckle undone, the strap's ends falling loose.
  function watch(g, x, y, ang, s, o = {}) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
    if (o.clipTop != null) { g.beginPath(); g.rect(-2, o.clipTop, 4, 4); g.clip(); }
    const op = o.open || 0, L = o.len ?? 1.02, k = (v) => 0.3 + (v - 0.3) * (L - 0.3) / 0.72;
    const strap = (sgn) => { g.beginPath(); g.moveTo(-0.26, sgn * 0.3); g.bezierCurveTo(-0.27, sgn * k(0.6 + 0.3 * op), -0.26 + 0.2 * op * sgn, sgn * k(0.85 + 0.25 * op), -0.24 + 0.3 * op * sgn, sgn * k(1.02 + 0.2 * op)); g.lineTo(0.24 + 0.3 * op * sgn, sgn * k(1.02 + 0.2 * op)); g.bezierCurveTo(0.26 + 0.2 * op * sgn, sgn * k(0.85 + 0.25 * op), 0.27, sgn * k(0.6 + 0.3 * op), 0.26, sgn * 0.3); g.closePath(); };
    for (const sgn of [-1, 1]) { strap(sgn); g.fillStyle = lg(g, -0.3, 0, 0.3, 0, [0, '#3f2414'], [0.5, '#5e3820'], [1, '#3a2012']); g.fill(); g.strokeStyle = '#26140a'; g.lineWidth = 0.025; g.stroke(); g.strokeStyle = 'rgba(230,200,160,0.35)'; g.lineWidth = 0.012; g.setLineDash([0.04, 0.035]); g.beginPath(); g.moveTo(-0.19, sgn * 0.34); g.lineTo(-0.19, sgn * k(0.98)); g.moveTo(0.19, sgn * 0.34); g.lineTo(0.19, sgn * k(0.98)); g.stroke(); g.setLineDash([]); }
    // lugs, case, bezel, crown
    g.fillStyle = '#c9a03e'; R(g, -0.3, -0.42, 0.6, 0.84, 0.12); g.fill();
    ell(g, 0, 0, 0.42, 0.42); g.fillStyle = lg(g, -0.4, -0.4, 0.4, 0.4, [0, '#fbe7a1'], [0.45, '#e2b84f'], [1, '#9c7422']); g.fill(); g.strokeStyle = '#6e4f12'; g.lineWidth = 0.022; g.stroke();
    R(g, 0.4, -0.06, 0.09, 0.12, 0.03); g.fillStyle = '#d7ad47'; g.fill();
    ell(g, 0, 0, 0.33, 0.33); g.fillStyle = rg(g, -0.08, -0.1, 0.02, 0.4, [0, '#fffaf0'], [1, '#efe2c4']); g.fill();
    g.strokeStyle = '#3a2a1a'; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, r0 = i % 3 === 0 ? 0.24 : 0.27; g.lineWidth = i % 3 === 0 ? 0.03 : 0.016; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * 0.31, Math.sin(a) * 0.31); g.stroke(); }
    const hand = (a, L, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - PI / 2) * L, Math.sin(a - PI / 2) * L); g.stroke(); };
    hand((9.75 / 12) * TAU, 0.17, 0.035); hand((45 / 60) * TAU, 0.25, 0.024);
    ell(g, 0, 0, 0.03, 0.03); g.fillStyle = '#3a2a1a'; g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(-0.22, -0.16); g.quadraticCurveTo(-0.1, -0.3, 0.12, -0.28); g.quadraticCurveTo(-0.04, -0.22, -0.22, -0.16); g.fill();
    g.restore();
  }
  // a gold chain bracelet with a little heart charm, as a loop round a wrist seen from above (rx, ry: the loop's radii)
  function bracelet(g, x, y, rx, ry, ang, o = {}) {
    g.save(); g.translate(x, y); g.rotate(ang);
    const n = 26;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, front = Math.sin(a) > -0.15; if (o.frontOnly && !front) continue;
      ell(g, Math.cos(a) * rx, Math.sin(a) * ry, Math.max(2, rx * 0.075), Math.max(1.6, rx * 0.055), a + PI / 2);
      g.fillStyle = front ? '#f2cf5e' : '#a98a35'; g.fill(); g.strokeStyle = 'rgba(90,60,10,0.6)'; g.lineWidth = 1; g.stroke();
    }
    const ca = PI * 0.62, cx = Math.cos(ca) * rx, cy = Math.sin(ca) * ry + rx * 0.16;
    g.translate(cx, cy); g.scale(rx * 0.012, rx * 0.012);
    g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-12, -2, -8, -12, 0, -6); g.bezierCurveTo(8, -12, 12, -2, 0, 6); g.fillStyle = '#f6d46a'; g.fill(); g.strokeStyle = '#8a6416'; g.lineWidth = 1.2; g.stroke();
    g.restore();
  }

  // ------------------------------------------------------------------ the palm reader's body, seated cross-legged, facing us. Units:
  // his own (the head's scale): the neck's base at the origin. A mustard cardigan over a cream shirt; his forearms come toward us,
  // so the cuffs are drawn by the film where the hands are (cuff()).
  const CARD = '#c4932f', CARDD = '#8f6a1f', CARDH = '#ddb055', SHIRT = '#efe7d6';
  function readerBody(g, o = {}) {
    const k = o.k ?? 0;          // breath
    // the shirt collar and the V
    g.fillStyle = mix(MEN.reader.skin, '#3a1d10', 0.12); ell(g, 0, -40, 78, 70); g.fill();                         // the neck
    // the torso: shoulders, down to the lap
    g.beginPath(); g.moveTo(-90, -20); g.bezierCurveTo(-200, -10, -270, 20, -285, 120); g.bezierCurveTo(-300, 300, -300, 520, -310, 700); g.lineTo(310, 700);
    g.bezierCurveTo(300, 520, 300, 300, 285, 120); g.bezierCurveTo(270, 20, 200, -10, 90, -20); g.closePath();
    g.fillStyle = lg(g, -300, 0, 300, 600, [0, CARDH], [0.5, CARD], [1, CARDD]); g.fill();
    // knit texture: soft vertical ribs
    g.save(); g.clip(); g.strokeStyle = 'rgba(90,60,10,0.12)'; g.lineWidth = 6; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(i * 22, -10); g.lineTo(i * 22 * 1.08, 700); g.stroke(); } g.restore();
    // the shirt in the V, its collar points
    g.beginPath(); g.moveTo(-88, -18); g.lineTo(0, 260 + k * 4); g.lineTo(88, -18); g.closePath(); g.fillStyle = SHIRT; g.fill();
    g.fillStyle = '#ffffff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 10, -10); g.lineTo(s * 92, -26); g.lineTo(s * 60, 60); g.closePath(); g.fill(); g.strokeStyle = 'rgba(120,110,90,0.4)'; g.lineWidth = 3; g.stroke(); }
    // the cardigan's edges and buttons
    g.strokeStyle = CARDD; g.lineWidth = 12; g.beginPath(); g.moveTo(-90, -20); g.lineTo(-4, 262); g.moveTo(90, -20); g.lineTo(4, 262); g.stroke();
    for (let i = 0; i < 3; i++) { ell(g, 0, 310 + i * 110, 11, 11); g.fillStyle = '#6a4a14'; g.fill(); }
    g.strokeStyle = CARDD; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 262); g.lineTo(0, 700); g.stroke();
  }
  // a sleeve's cuff and forearm from elbow E to wrist Wr, foreshortened (wider near us): mustard knit, a ribbed cuff
  function sleeve(g, E, Wr, w0, w1, o = {}) {
    const col = o.col || CARD, dk = o.dk || CARDD, a = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), nx = -Math.sin(a), ny = Math.cos(a);
    g.beginPath(); g.moveTo(E[0] + nx * w0, E[1] + ny * w0); g.lineTo(Wr[0] + nx * w1, Wr[1] + ny * w1); g.lineTo(Wr[0] - nx * w1, Wr[1] - ny * w1); g.lineTo(E[0] - nx * w0, E[1] - ny * w0); g.closePath();
    g.fillStyle = lg(g, E[0], E[1], Wr[0], Wr[1], [0, dk], [1, col]); g.fill();
    g.strokeStyle = rgba(dk, 0.7); g.lineWidth = 3; g.stroke();
    // the ribbed cuff
    const cw = 0.16;
    const c0 = [lerp(E[0], Wr[0], 1 - cw), lerp(E[1], Wr[1], 1 - cw)];
    g.beginPath(); g.moveTo(c0[0] + nx * w1 * 0.97, c0[1] + ny * w1 * 0.97); g.lineTo(Wr[0] + nx * w1 * 0.94, Wr[1] + ny * w1 * 0.94); g.lineTo(Wr[0] - nx * w1 * 0.94, Wr[1] - ny * w1 * 0.94); g.lineTo(c0[0] - nx * w1 * 0.97, c0[1] - ny * w1 * 0.97); g.closePath();
    g.fillStyle = o.cuff || mix(col, '#000000', 0.08); g.fill();
    g.strokeStyle = rgba(dk, 0.55); g.lineWidth = 2.2; for (let i = -4; i <= 4; i++) { const u = i / 4.5; g.beginPath(); g.moveTo(c0[0] + nx * w1 * u, c0[1] + ny * w1 * u); g.lineTo(Wr[0] + nx * w1 * u * 0.97, Wr[1] + ny * w1 * u * 0.97); g.stroke(); }
    // the cuff's open end: a dark ellipse (the inside of the sleeve)
    ell(g, Wr[0], Wr[1], w1 * 0.95, w1 * 0.36, a + PI / 2); g.fillStyle = mix(dk, '#000000', 0.45); g.fill();
  }
  // your own sleeves (POV): a blue denim jacket over the forearm, its cuff at the wrist
  function yourSleeve(g, from, Wr, w0, w1) { sleeve(g, from, Wr, w0, w1, { col: '#4a6c99', dk: '#2a3f5f', cuff: '#3f6090' }); }

  // ------------------------------------------------------------------ people seen from behind (new): the back of a head, the shoulders
  // o.hair, o.skin, o.top (the top's colour), o.hood: a hood down on the back, o.tail: a ponytail; scale 1 = the head's height ~520
  function backPerson(g, o = {}) {
    const top = o.top || '#7b8794', hair = o.hair || '#14100d', skin = o.skin || '#7a4b32';
    // shoulders and back
    g.beginPath(); g.moveTo(-150, 200); g.bezierCurveTo(-300, 210, -380, 270, -400, 420); g.lineTo(-420, 900); g.lineTo(420, 900); g.lineTo(400, 420); g.bezierCurveTo(380, 270, 300, 210, 150, 200); g.closePath();
    g.fillStyle = lg(g, 0, 200, 0, 900, [0, mix(top, '#ffffff', 0.08)], [1, mix(top, '#000000', 0.25)]); g.fill();
    if (o.hood) { g.beginPath(); g.moveTo(-170, 190); g.bezierCurveTo(-200, 330, 200, 330, 170, 190); g.bezierCurveTo(100, 250, -100, 250, -170, 190); g.fillStyle = mix(top, '#000000', 0.18); g.fill(); g.strokeStyle = mix(top, '#000000', 0.35); g.lineWidth = 6; g.stroke(); }
    // the neck, the ears, the head
    g.fillStyle = mix(skin, '#000000', 0.12); R(g, -70, 60, 140, 170, 50); g.fill();
    for (const k of [-1, 1]) { ell(g, k * 158, -10, 26, 44, k * 0.1); g.fillStyle = skin; g.fill(); }
    ell(g, 0, -40, 158, 196); g.fillStyle = mix(skin, '#000000', 0.05); g.fill();                                   // the skull
    g.beginPath(); g.moveTo(-162, -20); g.bezierCurveTo(-170, -250, 170, -250, 162, -20); g.bezierCurveTo(158, 60, 120, 110, 60, 118); g.quadraticCurveTo(0, 104, -60, 118); g.bezierCurveTo(-120, 110, -158, 60, -162, -20); g.closePath();
    g.fillStyle = lg(g, 0, -240, 0, 120, [0, mix(hair, '#ffffff', 0.1)], [1, hair]); g.fill();                     // the hair, cut above the nape
    g.strokeStyle = 'rgba(255,200,140,0.22)'; g.lineWidth = 7; g.beginPath(); g.arc(0, -40, 150, -PI * 0.95, -PI * 0.55); g.stroke();   // the lantern's rim light
    g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 30, -220); g.quadraticCurveTo(i * 40, -80, i * 30, 90); g.stroke(); }
    if (o.tail) { g.beginPath(); g.moveTo(-34, 100); g.bezierCurveTo(-60, 250, -30, 380, 10, 430); g.bezierCurveTo(40, 380, 60, 250, 34, 100); g.closePath(); g.fillStyle = hair; g.fill(); ell(g, 0, 104, 30, 16); g.fillStyle = o.tie || '#e65a7a'; g.fill(); }
  }

  // ------------------------------------------------------------------ a body for a person facing us (new): the torso and the two
  // upper arms from the shoulders; o.top colour, o.open: a jacket open over a T-shirt (o.tee). Units as head(): neck base origin.
  function frontBody(g, o = {}) {
    const top = o.top || '#f0b929', tee = o.tee || '#f7f3ea', w = o.w ?? 1;
    g.fillStyle = mix(o.skin || '#a06a48', '#3a1d10', 0.12); ell(g, 0, -40, 70, 70); g.fill();
    g.beginPath(); g.moveTo(-80 * w, -16); g.bezierCurveTo(-190 * w, -8, -250 * w, 20, -262 * w, 130); g.bezierCurveTo(-276 * w, 320, -270 * w, 520, -260 * w, 760); g.lineTo(260 * w, 760); g.bezierCurveTo(270 * w, 520, 276 * w, 320, 262 * w, 130); g.bezierCurveTo(250 * w, 20, 190 * w, -8, 80 * w, -16); g.closePath();
    g.fillStyle = lg(g, -260, 0, 260, 700, [0, mix(top, '#ffffff', 0.12)], [0.55, top], [1, mix(top, '#000000', 0.22)]); g.fill();
    if (o.open) {
      g.beginPath(); g.moveTo(-70, -10); g.lineTo(-60, 760); g.lineTo(60, 760); g.lineTo(70, -10); g.quadraticCurveTo(0, 40, -70, -10); g.closePath(); g.fillStyle = tee; g.fill();
      g.strokeStyle = mix(top, '#000000', 0.3); g.lineWidth = 6; g.beginPath(); g.moveTo(-70, -10); g.lineTo(-62, 760); g.moveTo(70, -10); g.lineTo(62, 760); g.stroke();
    }
    if (o.strap) { g.strokeStyle = '#6b3f22'; g.lineWidth = 16; g.beginPath(); g.moveTo(-150 * w, -6); g.lineTo(170 * w, 520); g.stroke(); }
  }
  // an arm for a person facing us: shoulder S, elbow E, wrist Wr, in the top's colour; the hand is drawn by the caller
  function limb(g, S, E, Wr, w, col) {
    const seg = (p, q, r0, r1) => { const a = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a); g.beginPath(); g.moveTo(p[0] + nx * r0, p[1] + ny * r0); g.lineTo(q[0] + nx * r1, q[1] + ny * r1); g.arc(q[0], q[1], r1, a + PI / 2, a - PI / 2, true); g.lineTo(p[0] - nx * r0, p[1] - ny * r0); g.arc(p[0], p[1], r0, a - PI / 2, a + PI / 2, true); g.closePath(); };
    seg(S, E, w, w * 0.9); g.fillStyle = col; g.fill(); g.strokeStyle = mix(col, '#000000', 0.3); g.lineWidth = 3; g.stroke();
    seg(E, Wr, w * 0.9, w * 0.75); g.fillStyle = mix(col, '#000000', 0.06); g.fill(); g.stroke();
  }

  // ------------------------------------------------------------------ arms and legs (new): a limb is two tubes (upper, lower) that
  // overlap at the joint, filled in the clothing's colour with a lighter side toward the lantern; o.cuff: a ribbed cuff at the end,
  // o.open: the sleeve's dark opening (a cuff seen end-on, where his hand comes out and the watch goes in)
  function tube(g, a, b, w0, w1) { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(an), ny = Math.cos(an); g.beginPath(); g.moveTo(a[0] + nx * w0, a[1] + ny * w0); g.lineTo(b[0] + nx * w1, b[1] + ny * w1); g.arc(b[0], b[1], w1, an + PI / 2, an - PI / 2, true); g.lineTo(a[0] - nx * w0, a[1] - ny * w0); g.arc(a[0], a[1], w0, an - PI / 2, an + PI / 2, true); g.closePath(); }
  function armFront(g, S, E, Wr, wS, wE, wW, o = {}) {
    const col = o.col || CARD, dk = o.dk || CARDD, hiC = mix(col, '#ffffff', 0.14);
    const fill = (a, b) => lg(g, a[0], a[1], b[0], b[1], [0, o.litFirst ? hiC : col], [1, o.litFirst ? col : dk]);
    tube(g, S, E, wS, wE); g.fillStyle = fill(S, E); g.fill(); g.strokeStyle = rgba(dk, 0.6); g.lineWidth = 3; g.stroke();
    tube(g, E, Wr, wE, wW); g.fillStyle = lg(g, E[0], E[1], Wr[0], Wr[1], [0, dk], [0.5, col], [1, hiC]); g.fill(); g.stroke();
    if (o.knit) { g.save(); tube(g, E, Wr, wE, wW); g.clip(); g.strokeStyle = rgba(dk, 0.25); g.lineWidth = 4; const an = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), nx = -Math.sin(an), ny = Math.cos(an); for (let i = -5; i <= 5; i++) { const u = i / 5.5; g.beginPath(); g.moveTo(E[0] + nx * wE * u, E[1] + ny * wE * u); g.lineTo(Wr[0] + nx * wW * u, Wr[1] + ny * wW * u); g.stroke(); } g.restore(); }
    if (o.cuff !== false) {
      const an = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), nx = -Math.sin(an), ny = Math.cos(an), L = Math.hypot(Wr[0] - E[0], Wr[1] - E[1]), cl = Math.min(0.22, 46 / L);
      const c0 = [lerp(Wr[0], E[0], cl), lerp(Wr[1], E[1], cl)], cc = o.cuffCol || mix(col, '#000000', 0.08);
      g.beginPath(); g.moveTo(c0[0] + nx * wW * 1.04, c0[1] + ny * wW * 1.04); g.lineTo(Wr[0] + nx * wW, Wr[1] + ny * wW); g.lineTo(Wr[0] - nx * wW, Wr[1] - ny * wW); g.lineTo(c0[0] - nx * wW * 1.04, c0[1] - ny * wW * 1.04); g.closePath(); g.fillStyle = cc; g.fill();
      g.strokeStyle = rgba(dk, 0.5); g.lineWidth = 2.2; for (let i = -4; i <= 4; i++) { const u = i / 4.6; g.beginPath(); g.moveTo(c0[0] + nx * wW * u, c0[1] + ny * wW * u); g.lineTo(Wr[0] + nx * wW * u, Wr[1] + ny * wW * u); g.stroke(); }
      if (o.open) { ell(g, Wr[0], Wr[1], wW * 0.86, wW * 0.4, an + PI / 2); g.fillStyle = mix(dk, '#000000', 0.55); g.fill(); }
    }
  }
  // the palm reader's crossed legs, from the neck's base in his units: thighs out to the knees, the shins crossed in front
  function crossLegs(g, o = {}) {
    const tr = '#4c3829', trD = '#2c2017', trH = '#6c5240';
    const leg = (a, b, w0, w1) => { tube(g, a, b, w0, w1); g.fillStyle = lg(g, a[0], a[1], b[0], b[1], [0, trD], [0.5, tr], [1, trH]); g.fill(); g.strokeStyle = 'rgba(20,12,8,0.55)'; g.lineWidth = 4; g.stroke(); };
    leg([-120, 610], [-440, 780], 140, 118); leg([120, 610], [440, 780], 140, 118);
    leg([440, 780], [-150, 900], 108, 92);                                    // the back shin
    ell(g, -205, 905, 78, 46, 0.2); g.fillStyle = '#2a1e18'; g.fill();          // its foot
    leg([-440, 780], [150, 920], 112, 94);                                   // the front shin
    ell(g, 205, 925, 80, 48, -0.2); g.fillStyle = '#2a1e18'; g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 4; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 60, 640); g.lineTo(i * 66, 760); g.stroke(); }
  }
  // two legs in jeans for a person standing (units as frontBody: neck base origin), and a walking swing (stride −1..1)
  function legsStanding(g, stride = 0, o = {}) {
    const jean = o.col || '#2f3e5c', jD = mix(jean, '#000000', 0.3), sh = o.shoe || '#f2efe8';
    for (const k of [-1, 1]) {
      const sw = k * stride, hip = [k * 80, 740], knee = [k * 92 + sw * 40, 1080 - Math.abs(sw) * 10], foot = [k * 96 + sw * 90, 1400 - Math.max(0, sw) * 30];
      tube(g, hip, knee, 86, 70); g.fillStyle = lg(g, hip[0], hip[1], knee[0], knee[1], [0, jean], [1, jD]); g.fill(); g.strokeStyle = 'rgba(10,12,20,0.5)'; g.lineWidth = 4; g.stroke();
      tube(g, knee, foot, 70, 56); g.fillStyle = lg(g, knee[0], knee[1], foot[0], foot[1], [0, jD], [1, jean]); g.fill(); g.stroke();
      ell(g, foot[0] + k * 10, foot[1] + 40, 74, 38); g.fillStyle = sh; g.fill(); g.strokeStyle = 'rgba(60,60,60,0.6)'; g.lineWidth = 4; g.stroke();
    }
  }
  // ------------------------------------------------------------------ the night fair (new), built once into offscreen canvases
  const OFF = {};
  const off = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  function bulb(g, x, y, r, col, a = 1) { g.fillStyle = rg(g, x, y, 0, r * 4.5, [0, rgba(col, 0.55 * a)], [1, rgba(col, 0)]); g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); ell(g, x, y, r, r); g.fillStyle = rgba(mix(col, '#ffffff', 0.55), a); g.fill(); }
  // the far fair: sky, the Ferris wheel's frame (its lights are drawn live), a row of stalls with their awnings and lit counters,
  // people as soft shapes; 1500 x 2000, painted at the size it's seen, blurred a little for depth.
  function fairFar() {
    if (OFF.far) return OFF.far;
    const [c, g] = off(1500, 2000), r = mulberry32(531);
    g.fillStyle = lg(g, 0, 0, 0, 1300, [0, '#0b0f2a'], [0.55, '#1c1d48'], [1, '#3a2a55']); g.fillRect(0, 0, 1500, 2000);
    for (let i = 0; i < 90; i++) { ell(g, r() * 1500, r() * 700, 1.2 + r() * 1.4, 1.2 + r() * 1.4); g.fillStyle = `rgba(255,250,235,${0.3 + r() * 0.5})`; g.fill(); }
    // the glow of the fair on the low sky
    g.fillStyle = lg(g, 0, 800, 0, 1300, [0, 'rgba(255,140,80,0)'], [1, 'rgba(255,150,90,0.35)']); g.fillRect(0, 700, 1500, 700);
    // stalls: awnings in stripes, a lit counter, a dark front
    const cols = [['#e24a5a', '#f7efe2'], ['#2fa3a0', '#f4e6c8'], ['#f0a52a', '#fff4dc'], ['#7b55c9', '#efe6ff'], ['#e2683a', '#ffe9d2'], ['#3b8fd8', '#f0f6ff']];
    let x = -40;
    while (x < 1540) {
      const w = 220 + r() * 120, y0 = 1080 + r() * 40, [a, b] = cols[Math.floor(r() * cols.length)];
      g.fillStyle = '#21183a'; g.fillRect(x, y0, w, 260);                                       // the stall body
      g.fillStyle = lg(g, 0, y0 + 60, 0, y0 + 200, [0, '#ffd98a'], [1, '#c9792f']); g.fillRect(x + 14, y0 + 70, w - 28, 120);   // lit inside
      for (let s = 0; s < 6; s++) { g.fillStyle = s % 2 ? b : a; g.beginPath(); g.moveTo(x + (s * w) / 6, y0 - 10); g.lineTo(x + ((s + 1) * w) / 6, y0 - 10); g.lineTo(x + ((s + 1) * w) / 6 + 6, y0 + 60); g.lineTo(x + (s * w) / 6 + 6, y0 + 60); g.closePath(); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y0 + 52, w, 10);
      for (let i = 0; i < 8; i++) bulb(g, x + 12 + (i * (w - 24)) / 7, y0 - 18, 3.2, '#ffe2a0', 0.9);
      g.fillStyle = '#14102a'; g.fillRect(x + 4, y0 + 190, w - 8, 80);                             // the counter's front
      x += w + 18 + r() * 30;
    }
    // ground
    g.fillStyle = lg(g, 0, 1330, 0, 2000, [0, '#2a2233'], [1, '#18131c']); g.fillRect(0, 1330, 1500, 670);
    // people walking, soft and dark, warm light on one side
    for (let i = 0; i < 26; i++) {
      const px = r() * 1500, py = 1300 + r() * 80, s = 0.7 + r() * 0.5, h = 180 * s;
      g.fillStyle = `rgba(14,10,24,${0.75 + r() * 0.2})`; ell(g, px, py - h, 20 * s, 24 * s); g.fill(); R(g, px - 30 * s, py - h + 20 * s, 60 * s, h - 20 * s, 22 * s); g.fill();
      g.fillStyle = 'rgba(255,170,90,0.18)'; R(g, px + 12 * s, py - h + 24 * s, 16 * s, h - 40 * s, 8 * s); g.fill();
    }
    const [b2, gb] = off(1500, 2000); gb.filter = 'blur(5px)'; gb.drawImage(c, 0, 0);
    OFF.far = b2; return b2;
  }
  // the Ferris wheel, live (it turns): centre, radius, angle, its bulbs in three colours that chase
  function ferris(g, x, y, R0, a, t, k = 1) {
    g.save(); g.translate(x, y);
    g.strokeStyle = 'rgba(150,150,200,0.55)'; g.lineWidth = 5 * k;
    g.beginPath(); g.moveTo(-R0 * 0.55, R0 * 1.35); g.lineTo(0, 0); g.lineTo(R0 * 0.55, R0 * 1.35); g.stroke();
    ell(g, 0, 0, R0, R0); g.lineWidth = 4 * k; g.stroke(); ell(g, 0, 0, R0 * 0.62, R0 * 0.62); g.lineWidth = 2.5 * k; g.stroke();
    const n = 16, cols = ['#ff6fae', '#6fe3ff', '#ffe06a'];
    for (let i = 0; i < n; i++) {
      const b = a + (i / n) * TAU; g.strokeStyle = 'rgba(150,150,200,0.35)'; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(b) * R0, Math.sin(b) * R0); g.stroke();
      const gx = Math.cos(b) * R0, gy = Math.sin(b) * R0;
      g.fillStyle = '#2b2a55'; R(g, gx - 13 * k, gy + 4 * k, 26 * k, 20 * k, 5 * k); g.fill(); g.fillStyle = 'rgba(255,214,140,0.7)'; R(g, gx - 9 * k, gy + 8 * k, 18 * k, 7 * k, 2 * k); g.fill();
    }
    for (let i = 0; i < 48; i++) { const b = a + (i / 48) * TAU, ch = Math.floor(t * 6 + i) % 3; bulb(g, Math.cos(b) * R0, Math.sin(b) * R0, 3 * k, cols[ch], 0.95); }
    for (let i = 0; i < 24; i++) { const b = -a * 0.5 + (i / 24) * TAU; bulb(g, Math.cos(b) * R0 * 0.62, Math.sin(b) * R0 * 0.62, 2.4 * k, cols[(i + Math.floor(t * 4)) % 3], 0.8); }
    bulb(g, 0, 0, 7 * k, '#ffffff', 1);
    g.restore();
  }
  // a string of bulbs on a sag between two points; it sways (t); the bulbs twinkle out of step
  function bulbString(g, x0, y0, x1, y1, sag, n, t, seed = 1, r0 = 5) {
    const sw = Math.sin(t * 0.9 + seed) * 6;
    g.strokeStyle = 'rgba(20,14,10,0.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + sw, (y0 + y1) / 2 + sag * 2, x1, y1); g.stroke();
    for (let i = 1; i < n; i++) {
      const u = i / n, x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * ((x0 + x1) / 2 + sw) + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * ((y0 + y1) / 2 + sag * 2) + u * u * y1;
      const tw = 0.75 + 0.25 * Math.sin(t * (2 + (i * 7 + seed) % 5) + i * 1.7);
      g.strokeStyle = 'rgba(20,14,10,0.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + r0 * 1.4); g.stroke();
      bulb(g, x, y + r0 * 2.2, r0, '#ffd88a', tw);
    }
  }
  // the paper lantern over his rug: red-orange paper, ribs, a warm core; it swings a little on its cord
  function lantern(g, x, y, s, sway) {
    g.save(); g.translate(x, y); g.rotate(sway); g.scale(s, s);
    g.strokeStyle = '#1a120c'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -260); g.lineTo(0, -70); g.stroke();
    g.fillStyle = rg(g, 0, 0, 0, 380, [0, 'rgba(255,170,80,0.42)'], [1, 'rgba(255,170,80,0)']); g.fillRect(-400, -400, 800, 800);
    ell(g, 0, 0, 78, 86); g.fillStyle = rg(g, -14, -10, 6, 96, [0, '#ffe9a8'], [0.45, '#ff9b3d'], [1, '#c4381f']); g.fill();
    g.strokeStyle = 'rgba(120,30,10,0.55)'; g.lineWidth = 3; for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(0, 0, Math.abs(i) * 24 + 1, 86, 0, -PI / 2, PI / 2, i < 0); g.stroke(); }
    for (const yy of [-58, 58]) { g.fillStyle = '#2a1a10'; R(g, -40, yy - (yy < 0 ? 18 : 0), 80, 18, 5); g.fill(); }
    g.strokeStyle = '#c4381f'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 9, 76); g.lineTo(i * 10, 130 + Math.abs(i) * 4); g.stroke(); }
    g.restore();
  }
  // his board, hand-painted: a palm with its lines, and PALMS READ; propped on a crate. Local: the board's centre, 1 = 100 px
  function board(g, x, y, s, rot = -0.05) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.fillStyle = '#4a3020'; R(g, -150, 150, 300, 120, 8); g.fill();                    // the crate
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 4; for (const yy of [180, 210, 240]) { g.beginPath(); g.moveTo(-148, yy); g.lineTo(148, yy); g.stroke(); }
    g.fillStyle = lg(g, -170, -200, 170, 160, [0, '#d8b98c'], [1, '#a98055']); R(g, -170, -210, 340, 370, 14); g.fill();
    g.strokeStyle = '#6b4a2a'; g.lineWidth = 10; g.stroke();
    g.strokeStyle = 'rgba(110,70,40,0.25)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-160, -190 + i * 40); g.bezierCurveTo(-60, -180 + i * 40, 40, -200 + i * 40, 160, -186 + i * 40); g.stroke(); }
    // the painted palm (our palm drawing, in paint)
    g.save(); g.translate(0, 10); palmUp(g, 0, 0, 0, 150, { skin: '#c9623a', fs: 0.9, lines: 0 }); g.restore();
    g.strokeStyle = '#3a1608'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-55, -95); g.bezierCurveTo(-25, -102, 5, -100, 33, -110); g.moveTo(58, -82); g.bezierCurveTo(30, -78, -5, -72, -40, -60); g.moveTo(57, -82); g.bezierCurveTo(30, -70, 15, -45, 20, -5); g.stroke();
    paint(g, 'PALMS', 0, -128 - 40, 64, '#2a1a5a', { edge: 'rgba(250,240,220,0.9)', sw: 0.12, shadow: false });
    paint(g, 'READ', 0, 140, 64, '#2a1a5a', { edge: 'rgba(250,240,220,0.9)', sw: 0.12, shadow: false });
    g.restore();
  }
  // his rug on the ground, in perspective: x0,x1 near edge, x2,x3 far edge (screen), a deep teal field, a mustard border, cream motifs
  function rug(g, P) {
    const [a, b, c2, d] = P;            // near-left, near-right, far-right, far-left
    const quad = () => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c2[0], c2[1]); g.lineTo(d[0], d[1]); g.closePath(); };
    quad(); g.fillStyle = '#d9a441'; g.fill();
    const inset = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
    const cx = (a[0] + b[0] + c2[0] + d[0]) / 4, cy = (a[1] + b[1] + c2[1] + d[1]) / 4, k = 0.11;
    const A = inset(a, [cx, cy], k), B = inset(b, [cx, cy], k), Cc = inset(c2, [cx, cy], k * 1.4), Dd = inset(d, [cx, cy], k * 1.4);
    g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(Cc[0], Cc[1]); g.lineTo(Dd[0], Dd[1]); g.closePath(); g.fillStyle = '#1f5f63'; g.fill();
    g.save(); g.clip();
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
      const u = (i + 0.5) / 5, v = (j + 0.5) / 4, p = [lerp(lerp(Dd[0], Cc[0], u), lerp(A[0], B[0], u), v), lerp(lerp(Dd[1], Cc[1], u), lerp(A[1], B[1], u), v)];
      const sc = lerp(0.45, 1, v); g.save(); g.translate(p[0], p[1]); g.scale(sc, sc * 0.45); g.rotate(PI / 4); g.strokeStyle = 'rgba(240,228,200,0.55)'; g.lineWidth = 6; g.strokeRect(-20, -20, 40, 40); g.restore();
    }
    g.restore();
    quad(); g.strokeStyle = 'rgba(60,40,10,0.6)'; g.lineWidth = 4; g.stroke();
    // a fringe on the near edge
    g.strokeStyle = '#efe2c0'; g.lineWidth = 3; for (let i = 0; i <= 30; i++) { const p = inset(a, b, i / 30); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + 2, p[1] + 14); g.stroke(); }
  }
  // bokeh: soft discs of light for the close shots, built once
  function bokeh() {
    if (OFF.bokeh) return OFF.bokeh;
    const [c, g] = off(1400, 1400), r = mulberry32(77);
    g.fillStyle = lg(g, 0, 0, 0, 1400, [0, '#151538'], [0.6, '#2a2040'], [1, '#3a2630']); g.fillRect(0, 0, 1400, 1400);
    const cols = ['#ffcf7a', '#ff8a5c', '#ffe4a6', '#ff6fae', '#6fe3ff', '#ffd27a'];
    for (let i = 0; i < 70; i++) { const x = r() * 1400, y = r() * 1000, rr = 18 + r() * 46, col = cols[Math.floor(r() * cols.length)]; ell(g, x, y, rr, rr); g.fillStyle = rgba(col, 0.12 + r() * 0.22); g.fill(); g.strokeStyle = rgba(col, 0.18); g.lineWidth = 2; g.stroke(); }
    OFF.bokeh = c; return c;
  }

  window.DRAW = {
    TAU, PI, sstep, txt, paint, R, ell, lg, rg, mix, rgba, MEN, head, readerHead, palmUp, backHand, watch, bracelet, capsule,
    readerBody, sleeve, yourSleeve, backPerson, frontBody, limb, fairFar, ferris, bulbString, bulb, lantern, board, rug, bokeh,
    CARD, CARDD, palmTone, pointHand, pointTip, cushion, tube, armFront, crossLegs, legsStanding,
  };
})();
