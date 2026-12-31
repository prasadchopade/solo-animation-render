// Reel 91 · I Know Who You Picked. You're the only witness: a man rips a busker's guitar off her, runs at you and jumps on a train. The train's
// conductor tells you to look at their faces. So you do; and the guitar was right over his head, and she's in on it (docs/script.md).
// One canvas, one shot at a time, painted through paint.js (a hand-made surface locked to every shape). The people are people.js and
// men.js, their bodies and your hands bodies.js, the train and the stations world.js. Pure function of t. 30 fps, no motion blur.
(() => {
  const { W, H, clamp, lerp } = C, { words, tb, clear } = window.KIT, { sstep, mj, key, smooth, fill, RR, ell, poly, mix, INK } = PP, { brush } = PAINT, { MEN, HER, COND, HOODED } = WHO, I = WHO.INKS;
  C.fonts = ['700 condensed 100px Bahn'];
  const NAVY = '#13213a', SUN = '#ffd23f';

  // ------------------------------------------------------------------ a second sheet to paint on, for things that need cutting or darkening
  let OFF = null;
  const offs = () => { if (!OFF) { const mk = () => { const e = document.createElement('canvas'); e.width = W; e.height = H; return e; }; OFF = [mk(), mk()]; OFF.g = PAINT.wrap(OFF[0].getContext('2d')); } return [OFF[0].getContext('2d'), OFF[1].getContext('2d')]; };
  const wipe = (x) => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); };
  // draw something on its own sheet, let f(x, own) change it there, then lay it on the film
  function layer(g, draw, f, al = 1) { const c = g.real || g, [a, b] = offs(), m = c.getTransform(); a.save(); wipe(a); a.setTransform(m); draw(OFF.g); a.restore(); b.save(); wipe(b); b.drawImage(OFF[0], 0, 0); b.restore(); a.save(); a.setTransform(1, 0, 0, 1, 0, 0); f(a, OFF[1], m); a.restore(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= al; c.drawImage(OFF[0], 0, 0); c.restore(); }
  const darkened = (g, draw, col, k) => layer(g, draw, (a, own) => { a.globalCompositeOperation = 'multiply'; a.globalAlpha = k; a.fillStyle = col; a.fillRect(0, 0, W, H); a.globalAlpha = 1; a.globalCompositeOperation = 'destination-in'; a.drawImage(own, 0, 0); });

  // ------------------------------------------------------------------ the clock, from the placed narration
  const wi = (p, i) => words(p)[Math.min(i, words(p).length - 1)].t0, at = (p) => wi(p, 0), en = (p) => { const w = words(p); return w[w.length - 1].t1; };
  let T = null;
  function times() {
    if (T) return T; const grab = en('n01') - 0.02;
    T = { grab, run: grab + 0.3, face: grab + 0.86, past: at('n02') - 0.32, her: at('n02') - 0.02, doors: wi('n02', 5) + 0.42, inside: at('n03') - 0.2, drop: wi('n03', 5) - 0.12,
      ask: at('g01') - 0.2, faces: at('n04') - 0.04, sure: at('n05') - 0.04, see: at('n06') - 0.04, stand: wi('n06', 5) - 0.12, right: at('n07') - 0.04, mind: at('n08') - 0.04, told: at('n09') - 0.04, look: wi('n09', 5) - 0.04, nothing: at('g02') - 0.04, end: tb('end') };
    T.close = T.faces - 0.1; T.back = en('n04') + 0.16; T.hum = T.back + 0.95; T.him = wi('n05', 4); T.stop = T.sure - 0.24; T.go = Math.max(T.stand + 2.1, en('n07') - 1.0); T.out = T.go + 0.7; T.slam = en('n08') + 0.05; T.pull = en('n09') + 0.02; T.last = en('n09') + 1.2; T.rise = T.last - 0.16; T.twang = T.end - 0.6; return T;
  }
  const mouthFor = (t, ...ids) => { for (const id of ids) for (const w of words(id)) if (t >= w.t0 && t < w.t1) { const u = (t - w.t0) / (w.t1 - w.t0); return 0.1 + 0.34 * Math.sin(u * Math.PI) * (0.75 + 0.25 * Math.sin(w.t0 * 13)); } return 0; };
  const VOICE = ['n01', 'n02', 'n03', 'n04', 'n05', 'n06', 'n07', 'n08', 'n09'];

  // ------------------------------------------------------------------ helpers
  const cam = (g, s, fx, fy, tx = 540, ty = 960, r = 0) => { g.translate(tx, ty); if (r) g.rotate(r); g.scale(s, s); g.translate(-fx, -fy); };     // world (fx, fy) at screen (tx, ty)
  const shake = (t, t0, amp = 14, d = 9) => { const a = t < t0 ? 0 : amp * Math.exp(-(t - t0) * d) * sstep(t0, t0 + 1 / 30, t), k = Math.round(t * 30); return a < 0.2 ? [0, 0] : [Math.sin(k * 12.9898) * a, Math.cos(k * 78.233) * a]; };
  const jit = (n, a = 1) => (((Math.sin(n * 127.1) * 43758.5453) % 1 + 1) % 1 * 2 - 1) * a;
  const onNeck = (J, G, e, pre = 1) => {
    const a = lerp(2.75, 3.5, e), W = (d, q) => [G[0] + Math.cos(G[2]) * d * G[3] - Math.cos(a + q) * 34, G[1] + Math.sin(G[2]) * d * G[3] - Math.sin(a + q) * 34], L = W(238, 0.12), R = W(352, 0), M = (p, q) => [lerp(p[0], q[0], pre), lerp(p[1], q[1], pre)], l2 = M(J.la[2], L), r2 = M(J.ra[2], R);
    return { ...J, la: [J.la[0], BD.knee(J.la[0], l2, 104, 100, 1), l2], ra: [J.ra[0], BD.knee(J.ra[0], r2, 108, 102, 1), r2], lh: [pre > 0.5 ? 'grip' : 'claw', lerp(J.lh[1], a + 0.12, pre), -1], rh: [pre > 0.5 ? 'grip' : 'claw', lerp(J.rh[1], a, pre), -1] };
  };
  // reel 79's title lettering
  function title(g, s, x, y, size, col, a = 1) { const c = g.real || g; c.save(); c.globalAlpha *= a; c.font = `700 condensed ${size}px Bahn`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.shadowColor = 'rgba(19,33,58,0.35)'; c.shadowOffsetY = 7; c.strokeStyle = NAVY; c.lineWidth = size * (size > 120 ? 0.14 : 0.16); c.strokeText(s, x, y); c.shadowColor = 'rgba(0,0,0,0)'; c.fillStyle = col; c.fillText(s, x, y); const wd = c.measureText(s).width, p = c.lineWidth / 2; PP.log(g, 'title ' + s, x - p, y - size * 0.72 - p, x + wd + p, y + p); c.restore(); }

  // ------------------------------------------------------------------ 1 · the platform: the song, the snatch, the run
  const HX = 330, HY = 1356, GT = [-26, -368, -0.3], LINE = 1316;
  const playing = (t, beat = 2.2) => { const b = t * beat * Math.PI, J = BD.mixJ(BD.POSE.play, BD.POSE.play, 0), s = Math.sin(b * 2), w = Math.sin(b); J.la = [J.la[0], [J.la[1][0], J.la[1][1] + s * 4], [J.la[2][0] + s * 5, J.la[2][1] + s * 17]]; J.head = [J.head[0] + w * 5, J.head[1] + Math.abs(w) * 4, 0.03 + w * 0.045]; J.hip = [J.hip[0] + w * 4, J.hip[1]]; J.chest = [J.chest[0] + w * 2, J.chest[1] + Math.abs(w) * 3]; return J; };
  function farConductor(t) { return (q, x, y, h) => { q.fillStyle = '#c79a6a'; q.fillRect(x - 90, y - h, 200, h * 1.1); BD.conductor(q, x - 7, y - h * 0.66, h * 0.00056, { op: mouthFor(t, ...VOICE) }); }; }
  function shotPlatform(g, t) {
    const TT = times(), u = clamp((t - TT.grab) / 0.26), sh = shake(t, TT.grab + 0.03, 15), push = 0.05 * mj(clamp(t / (TT.grab + 0.2)));
    g.save(); cam(g, 1 + push, 520, 1000, 540 + sh[0] - 20, 1000 + sh[1]);
    WD.station(g, { t, cond: farConductor(t) });
    const rob = u > 0, run = t >= TT.run;
    // him: tiptoe, tiptoe, reach; then both hands on the neck and everything pulling
    const reachJ = BD.mixJ(BD.POSE.creep0, BD.POSE.creep, sstep(0.3, TT.grab - 0.06, t)), tip = BD.tiptoe(reachJ, t, -0.12, (TT.grab + 0.04) / 5, 5, 38, 0.96), x = 896 - tip.gone;
    const drawHim = () => { if (run) return; if (!rob) { BD.figure(g, 'hood', x, LINE, 0.96, tip.J, { face: { turn: -0.52, nod: 0.05, grin: 0.35 } }); } else { const G = [lerp(-522, -286, mj(u)), lerp(-321, -452, mj(u)), lerp(-0.3, 0.1, mj(u)), 0.62 / 0.96], J = onNeck(BD.mixJ(tip.J, BD.POSE.snatch, mj(u)), G, mj(u)); BD.figure(g, 'hood', x + 34 * mj(u), LINE, 0.96, J, { face: { turn: lerp(-0.52, -0.3, u), grin: 0.7 }, between: (q) => WD.guitar(q, ...G, { snap: sstep(0.1, 0.6, u), ring: 1 - u, t }) }); } };
    if (!rob) drawHim();
    // her: playing; then spun half round by the strap
    if (!rob) BD.figure(g, 'her', HX, HY, 1, playing(t), { mid: (q) => { brush(q, WORN, 17, STRAP, { pow: 0.06 }); WD.guitar(q, ...GT, 0.62, { ring: 0.35, t }); }, over: (q) => brush(q, WORN.slice(0, 3), 17, STRAP, { pow: 0.06 }), face: { smile: 0.75, op: 0.1, turn: 0.04 + 0.04 * Math.sin(t * 3) } });
    else { const J = BD.mixJ(BD.POSE.play, BD.POSE.robbed, mj(clamp(u * 1.2))); BD.figure(g, 'her', HX, HY, 1, J, { face: { op: 0.42 * mj(u), gasp: mj(u), smile: 0.75 * (1 - mj(clamp(u * 2))), angry: -1.1 * u, brows: 1.2 * u, turn: 0.16 * u, nod: 0.12 * u, look: [0.45 * u, 0.75 * u], close: 0.35 * Math.sin(Math.PI * u) }, over: (q) => strap(q, u) }); drawHim(); }
    WD.openCase(g, 344, 1526, 0.98);
    g.restore();
    BD.handTicket(g, 902 + Math.sin(t * 1.9) * 3, 1506 + Math.sin(t * 1.5) * 4 + sh[1], 0.84, { rot: -0.04 });
    if (run) { // straight at us: the last of the platform behind him
      const k = clamp((t - TT.run) / (TT.face - TT.run)), e = k * k * (1.6 - 0.6 * k), s = lerp(0.96, 2.5, e), gx = lerp(838, 560, 1 - (1 - k) * (1 - k)), gy = lerp(1322, 2620, e), q = 0.5 - 0.5 * Math.cos(Math.PI * (t - TT.run) * 30 / 4), st = q > 0.5, J = BD.mixJ(BD.POSE.run, BD.POSE.run, 0), RN = BD.POSE.run, mir = (A) => A.map(([a, b]) => [-a, b]), mx = (A, B) => A.map((p, i) => [lerp(p[0], B[i][0], q), lerp(p[1], B[i][1], q)]);
      J.ll = mx(RN.ll, mir(RN.rl)); J.rl = mx(RN.rl, mir(RN.ll)); if (st) { J.lf = ['front', 1]; J.rf = ['front', 0]; J.back = ['rl']; }
      BD.figure(g, 'hood', gx + lerp(-9, 9, q) * s, gy - 16 * Math.abs(q - 0.5) * s, s, J, { rot: lerp(-0.028, 0.028, q), face: { grin: 0.85, op: 0.05, brows: 0.3 }, mid: (q) => WD.guitar(q, -92, -396, -0.86, 0.66, { snap: 1 }) });
    }
    const off = clamp((t - TT.grab - 0.03) / 0.2);
    if (off < 1) { g.save(); g.translate(540, 450 - 620 * off * off); g.rotate(-0.1 * off); g.translate(-540, -450); title(g, "YOU'RE THE", 82, 384, 92, '#ffffff'); title(g, 'ONLY WITNESS', 76, 520, 150, SUN); g.restore(); }
  }
  // the strap across her, pulled tight and then torn; what's left of it hangs from her right shoulder for the rest of the film
  const STRAP = '#8a4630', WORN = [[-42, -556], [-47, -506], [-62, -452], [-96, -396]], torn = (g) => brush(g, [[-54, -548], [-72, -474], [-60, -402], [-78, -344]], 17, STRAP, { pow: 0.14 });
  function strap(g, u) { const k = mj(clamp(u * 1.5)); if (u > 0.6) return torn(g); brush(g, [WORN[0], ...[[10, -516], [92, -478], [176, -430]].map(([x, y], i) => [lerp(WORN[i + 1][0], x, k), lerp(WORN[i + 1][1], y, k)])], 17, STRAP, { pow: 0.06 }); }

  // his face, filling the frame, for less than a second; then he's gone past
  function shotFace(g, t) {
    const TT = times(), k = clamp((t - TT.face) / (TT.past - TT.face)), z = lerp(1.95, 2.5, k), bob = Math.sin(t * 24) * 13, out = clamp((t - TT.past) / 0.3);
    g.save(); cam(g, 1.5 + k * 0.2, 470, 980, 540, 960); WD.station(g, { t, near: false }); g.restore();
    if (out > 0) { g.save(); cam(g, 1.18, 420, 1050, 470, 992); WD.station(g, { t }); BD.figure(g, 'her', HX, HY, 1, BD.mixJ(BD.POSE.robbed, BD.POSE.empty, mj(out)), { face: { op: 0.42, gasp: 1, angry: -1.1, brows: 1.2, turn: 0.3 }, over: torn }); WD.openCase(g, 344, 1526, 0.98); g.restore(); BD.handTicket(g, 902, 1510, 0.84, { rot: -0.04 }); }
    else for (let i = 0; i < 26; i++) { const a = i / 26 * PP.TAU + jit(i, 0.09), r0 = 690 + jit(i + 9, 90), r1 = 1240; brush(g, [[540 + Math.cos(a) * r0, 900 + Math.sin(a) * r0], [540 + Math.cos(a) * r1, 900 + Math.sin(a) * r1]], 26 + jit(i + 3, 11), i % 3 ? '#fff6e2' : SUN, { pow: 0.7, k0: 0.02, k1: 0.55 }); }
    const x = lerp(530, 1840, out * out * (1.7 - 0.7 * out)), y = 872 + bob;                       // right out of the picture before it cuts
    g.save(); g.translate(x, y); g.rotate(-0.05 + out * 0.2); WD.guitar(g, -330, 720, -1.2, 1.75, { snap: 1 }); g.restore();
    PP.person(g, HOODED, x, y, z, { bot: 900, hoodUp: true, grin: 0.9, op: 0.04 + 0.03 * Math.sin(t * 20), brows: 0.4 + 0.2 * k, tilt: -0.05 + out * 0.24, turn: out * 0.5, pose: 0 });
  }

  // she stands with her hands still in the shape of it
  function shotRobbed(g, t) {
    const TT = times(), u = t - TT.her, k = mj(clamp(u / 1.5)), s = lerp(1.18, 1.34, k), run = clamp((t - (TT.doors - 0.42)) / 0.42);
    g.save(); cam(g, s, lerp(420, 352, k), lerp(1050, 1112, k), 540 - (1 - k) * 70, lerp(992, 988, k)); WD.station(g, { t });
    const J = BD.mixJ(BD.POSE.empty, BD.POSE.empty, 0), down = sstep(0.45, 0.75, u) * (1 - sstep(1.05, 1.3, u)); J.lh = BD.POSE.empty.lh; J.la[2] = [J.la[2][0], J.la[2][1] - 5 * Math.sin(u * 5)]; BD.figure(g, 'her', HX + run * 60, HY, 1, J, { face: { op: lerp(0.42, 0, sstep(0.12, 0.42, u)), gasp: 1, smile: -0.5, angry: -1.1, brows: 1.2, nod: 0.24 * down, look: [0, 0.8 * down], turn: 0.05 }, over: torn });
    WD.openCase(g, 344, 1526, 0.98); g.restore(); const kc = mj(clamp((u - 0.12) / 1.25)); BD.handTicket(g, 902 + 150 * kc + Math.sin(t * 1.9) * 3, 1510 + 62 * kc + 420 * mj(run) + Math.sin(t * 1.5) * 4, 0.84, { rot: -0.04 });                       // clear of her card as the picture goes in
  }

  // ------------------------------------------------------------------ 2 · the doors: they close on you, you haul them open, and she's in under your arm
  function shotDoors(g, t) {
    const TT = times(), u = t - TT.doors, L = TT.inside - TT.doors, hit = 0.42, shut = lerp(560, 236, mj(clamp(u / hit))), f1 = mj(clamp((u - hit - 0.1) / 0.42)), f2 = mj(clamp((u - 0.98) / (L - 0.98))), gap = shut + 250 * f1 + 420 * f2, cx = 540, a = cx - gap / 2, b = cx + gap / 2, z = 1 + 0.06 * f1 + 0.28 * f2, sh = shake(t, TT.doors + hit - 0.03, 13), strain = u > hit && f1 < 1 ? Math.sin(t * 70) * 2.4 * (1 - f1) : 0;
    g.save(); cam(g, z, 540, 1010, 540 + sh[0], 1010 + sh[1]);
    // inside: the far wall and windows, a pole; him, off down the carriage; the hoodie he's thrown down
    g.fillStyle = '#e9d3a4'; g.fillRect(-200, -200, 1500, 2400); for (const x of [40, 470, 900]) { RR(g, x - 13, 560, 356, 420, 46); fill(g, '#d9a43a'); g.save(); RR(g, x, 573, 330, 394, 36); g.clip(); WD.country(g, x - 4, 570, 340, 400, 60 + x, { poles: false }); g.restore(); } g.fillStyle = '#fff3d6'; g.fillRect(-200, -200, 1500, 400); g.fillStyle = '#d8bb80'; g.fillRect(-200, 186, 1500, 20); for (const x of [150, 540, 930]) { ell(g, x, 92, 120, 26); fill(g, '#fffdf2'); g.strokeStyle = '#ecd9b0'; g.lineWidth = 8; g.stroke(); }
    g.fillStyle = I.TEA; g.fillRect(-200, 440, 1500, 66); g.fillStyle = WD.CREAM; g.fillRect(-200, 469, 1500, 7); for (let i = 0; i < 9; i++) { ell(g, -40 + i * 148, 472, 15, 15); fill(g, i === 4 ? I.RED : WD.CREAM); } g.fillStyle = '#c98f2c'; g.fillRect(-200, 262, 1500, 17); for (let i = 0; i < 7; i++) { const x = -30 + i * 190, sw = Math.sin(t * 5 + i * 0.7) * 0.16; g.save(); g.translate(x, 270); g.rotate(sw); brush(g, [[0, 0], [0, 78]], 13, '#7a4a2c', { pow: 0.05 }); g.strokeStyle = I.ORG; g.lineWidth = 13; RR(g, -29, 78, 58, 54, 16); g.stroke(); g.restore(); }
    g.fillStyle = '#d9643a'; g.fillRect(-200, 1090, 1500, 300); g.fillStyle = '#b8a27a'; g.fillRect(-200, 1390, 1500, 900); g.fillStyle = '#a48e66'; g.fillRect(-200, 1390, 1500, 26);
    const go = u / 0.62; if (go < 1.5) { const x = lerp(500, 860, clamp(go) ** 1.6) + Math.max(0, go - 1) * 500; const st = Math.sin(t * 19); BD.figure(g, 'hood', x, 1592, 0.98, { ...BD.POSE.run, ll: [[-24, -322], [-60 + 16 * st, -180], [-46 + 30 * st, -18 - 16 * Math.max(0, st)]], rl: [[26, -322], [70 - 14 * st, -184], [92 - 30 * st, -20 - 16 * Math.max(0, -st)]], lf: [0.04, 1], rf: [0.1, 1], back: ['ll'] }, { face: { turn: -0.42, grin: 0.8 }, mid: (q) => WD.guitar(q, -92, -396, -0.86, 0.66, { snap: 1 }) }); }
    { const d = clamp((u - 0.5) / 0.3); if (d > 0) { const e = d < 1 ? d * d : 1; BD.heap(g, lerp(900, 742, d), lerp(1130, 1570, e), 0.95); } }
    brush(g, [[214, -60], [214, 1700]], 26, I.YEL, { pow: 0.05 });
    // the busker, in under your left arm and through the gap, bent double
    const d = clamp((u - 0.62) / (L - 0.62)), e = d * d * (3 - 2 * d); if (d > 0) BD.girl(g, lerp(60, 520, e) + Math.sin(d * 9) * 6, lerp(1990, 1130, e ** 0.8) + 90 * Math.sin(Math.PI * d), lerp(1.12, 0.74, e), { rot: lerp(0.5, 0.06, e), a: 0.7, sway: Math.sin(d * 9) * 3 });
    // the two leaves
    for (const q of [-1, 1]) { const e = q < 0 ? a : b, x0 = q < 0 ? e - 760 : e; g.fillStyle = I.TEA; g.fillRect(x0, -200, 760, 2500); g.fillStyle = WD.dk(I.TEA, 0.2); g.fillRect(q < 0 ? x0 : x0 + 640, -200, 120, 2500); const wx = q < 0 ? e - 372 : e + 62; RR(g, wx - 13, 430, 336, 640, 56); fill(g, I.YEL); g.save(); RR(g, wx, 443, 310, 614, 44); g.clip(); g.fillStyle = '#31557e'; g.fillRect(wx, 443, 310, 614); g.fillStyle = '#3f6c97'; g.fillRect(wx, 443, 310, 230); g.fillStyle = '#5a7d98'; g.fillRect(wx, 1000, 310, 60); brush(g, [[wx + (q < 0 ? 40 : 250), 1010], [wx + (q < 0 ? 40 : 250), 640]], 11, '#6f93b4', { pow: 0.1 });
      if (q < 0 && u < 0.75) { const r = mj(clamp((u - 0.02) / 0.7)); g.save(); g.globalAlpha *= 0.8; BD.figure(g, 'her', wx + lerp(20, 330, r), 1040, 0.42, BD.POSE.dash, { face: { op: 0.4, brows: 1, turn: 0.55 }, shadow: false }); g.restore(); }
      g.save(); g.tex = 0; g.globalAlpha *= 0.22; poly(g, [[wx + 40, 443], [wx + 130, 443], [wx + 10, 1057], [wx - 80, 1057]]); fill(g, '#ffffff'); g.restore(); g.restore();
      g.fillStyle = WD.CREAM; g.fillRect(x0, 1190, 760, 34); g.fillStyle = '#1c2236'; g.fillRect(q < 0 ? e - 30 : e, -200, 30, 2500); g.fillStyle = '#39456b'; g.fillRect(q < 0 ? e - 30 : e + 22, -200, 8, 2500); }
    // your hands
    const reach = 1 - (1 - clamp((u - 0.12) / 0.26)) ** 3; if (reach > 0) { BD.handDoor(g, a + strain, lerp(2060, 1190, reach) - 60 * f2, 0.86, -1); BD.handDoor(g, b - strain, lerp(2100, 1230, reach) - 60 * f2, 0.86, 1); }
    g.restore();
  }

  // ------------------------------------------------------------------ 3 · the carriage: one shot, from the conductor's first word to his way out
  const SEAT = { B: [140, 308, 476, 644], F: [530, 744] }, SIX = { B: ['a6', 'a3', 'a5', 'a1'], F: ['a2', 'a4'] }, SEATS = '#d9643a';
  const BOARD = (g, m, o = {}) => WD.board(g, m, 515, 376, 780, 178, o), FACES = 'LOOK AT\nTHEIR FACES';
  // a passenger at rest: a blink of his own, a breath, a drifting glance; he always comes back to you
  function idle(id, t) { const n = id.charCodeAt(0) * 7 + id.charCodeAt(1), p = 3.1 + jit(n, 0.8), ph = ((t + jit(n + 5, 3)) % p + p) % p, away = sstep(0.55, 0.62, ((t * 0.21 + jit(n + 2, 1)) % 1 + 1) % 1) * (1 - sstep(0.7, 0.77, ((t * 0.21 + jit(n + 2, 1)) % 1 + 1) % 1)); return { close: ph < 0.13 ? Math.sin(ph / 0.13 * Math.PI) : 0, dy: Math.sin(t * 1.5 + n) * 1.6 + Math.sin(t * 7.3) * 0.7, tilt: Math.sin(t * 0.9 + n) * 0.012, lookAway: away * jit(n + 8, 0.6) }; }
  function man(g, id, x, y, s, t, o = {}) { const q = idle(id, t), R = MEN[id].rest || {}, turn = (o.turn ?? 0) + q.lookAway * 0.12, th = (R.turn ?? 0) + turn; PP.person(g, MEN[id], x, y + (o.bdy ?? 0), s, { bot: 700, close: q.close, dy: q.dy, tilt: q.tilt + (o.sway ?? 0), look: [-th * 1.5 + q.lookAway, -(R.nod ?? 0) * 1.3], ...o, turn, ...(o.at != null ? { look: [lerp(o.look[0], -th * 1.5, o.at), lerp(o.look[1], -(R.nod ?? 0) * 1.3, o.at)] } : {}), ...(o.sway != null && o.tilt == null ? { tilt: q.tilt + o.sway } : {}) }); }
  // how far the train has come: steady, then braking into the station
  const V = 760, BRAKE = 1.5; const far = (t) => { const s0 = times().stop - BRAKE, u = clamp((t - s0) / BRAKE); return 900 + V * Math.min(t, s0) + V * BRAKE * (u - u * u / 2); };
  const lurch = (t) => { const TT = times(), a = t - TT.hum, b = t - TT.stop; return (a > 0 ? 0.03 * Math.exp(-a * 2.6) * Math.sin(a * 9) : 0) + (b > -0.4 ? -0.05 * sstep(-0.4, 0, b) * Math.exp(-Math.max(0, b) * 4) * Math.cos(Math.max(0, b) * 9) : 0); };       // every head sways with it
  const guard = (t, o = {}) => (q, x, y) => BD.conductor(q, x, y, 0.42, { kind: 1, op: mouthFor(t, ...VOICE), smile: 0.35, brows: 0.25, ...o });
  // o: front (the near row's still below the frame), hem (nothing of the men shows below this line), act(id) what a man's doing, skip(id)
  function carriage(g, t, o = {}) {
    const stop = far(times().stop), sw = lurch(t), act = o.act || (() => ({})), cl = o.cl ?? 0, cf = o.cf ?? cl, XB = SEAT.B, XF = SEAT.F.map((x, i) => x - [122, 88][i] * cf);
    WD.carriageBack(g, far(t), { guitar: o.guitar, gpos: o.gpos, shade: o.shade, stn: stop - 260, inDoor: o.inDoor || guard(t, { tilt: sw }) });
    const fy = o.front ?? 0; WD.bench(g, XB, 838, SEATS, 0.8);
    g.save(); if (o.hem != null) { const c = g.real || g, m = c.getTransform(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(-9, -9, W + 18, o.hem + 9); c.clip(); c.setTransform(m); }
    SIX.B.forEach((id, i) => { if (!o.skip || !o.skip(id)) man(g, id, XB[i], 744, 0.6 * (1 + 0.1 * cl), t, { bot: 1260, sway: sw, ...act(id) }); }); g.restore(); if (o.between) o.between(g);
    if (fy < 900) { WD.bench(g, XF, 1246 + fy, SEATS, 1.04); SIX.F.forEach((id, i) => man(g, id, XF[i], 1156 + 8 * cf + fy, 0.7 * (1 + 0.1 * cf), t, { sway: sw, ...act(id) })); WD.rail(g, fy); }
  }
  const NEAR = 348, near = (g, k, t) => cam(g, 1.058 + k, 515, 300, 515 + Math.sin(t * 1.7) * 2, NEAR, lurch(t) * 0.12);
  function pushIn(t) { const TT = times(), u = Math.max(0, t - TT.back), D = TT.stand - TT.back, f = (1 - Math.exp(-2.6 * u)) / (1 - Math.exp(-2.6 * D)), e = 0.78 * f + 0.22 * clamp(u / D); return { e, f, s: Math.exp(lerp(Math.log(1.2), Math.log(1.43), e)), fx: lerp(30, 40, e), fy: 482, tx: 0, ty: lerp(522, 385, e) }; }
  // the board hangs from the ceiling between you and them: step in and it goes up over your head, still lit (never a dark sign in the picture)
  const over = (f) => -640 * Math.pow(f, 1.25);
  function hung(g, m, y, k = 0) { const z = lerp(1 - y / 1500, 1, k), Y = lerp(376 + y, 376, k); if (Y + 105 * z < 0) return; g.save(); g.translate(515, Y); g.scale(z, z); WD.board(g, m, 0, 0, 780, 178); g.restore(); }
  const ticketIn = (g, t, y = 0) => BD.handTicket(g, 902, 1566 + y + Math.sin(t * 7.3) * 1.2, 0.8, { rot: 0.03 });
  function board3(t, list) { let m = ''; for (const [t0, s] of list) if (t >= t0) m = s; return m; }
  // the girl, beside you at the bottom of the frame: k = how far she's turned to look at you (0 the back of her head .. 1 over her shoulder)
  const GY0 = 1284;
  function girl(g, t, k = 0, o = {}) {
    const x = o.x ?? 215, y = (o.y ?? GY0) + Math.sin(t * 1.6) * 2.5 + 20 * k, s = o.s ?? 0.95, q = { sway: Math.sin(t * 2.1) * 0.5, tilt: (o.tilt ?? 0) + Math.sin(t * 0.8) * 0.01, a: o.a ?? 0, strap: o.strap };
    if (k < 0.45) BD.girl(g, x + 16 * k, y, s, { ...q, tw: k, a: (o.a ?? 0) + k * 2.4, tilt: q.tilt + k * 0.12 }); else BD.girl(g, x + 13 * (1 - k), y, s, { ...q, tw: k, look: 'you', face: { turn: lerp(0.56, 0.42, sstep(0.42, 0.9, k)), tilt: 0.05, look: [-0.8, -0.1], ...o.face } });
  }
  const glance = (t, t0, t1) => sstep(t0, t0 + 0.2, t) * (1 - sstep(t1, t1 + 0.22, t));

  function beats(q, K, d = 0.1) {
    const out = {}; for (let i = 0; i < K.length; i++) { const [t0, P] = K[i]; if (q < t0) break; const e = i ? mj(clamp((q - t0) / d)) : 1; for (const k in P) { const a = P[k], b = out[k] ?? (Array.isArray(a) ? [0, 0] : 0); out[k] = Array.isArray(a) ? [lerp(b[0], a[0], e), lerp(b[1], a[1], e)] : lerp(b, a, e); } } return out;
  }
  function faces(id, t) {
    const TT = times(), q = t - TT.back, h = TT.hum - TT.back, L = TT.him - TT.back + 0.06, B = TT.see - TT.back + 0.04, S = TT.stand - TT.back, away = (x, y, turn, o) => ({ at: 0, look: [x, y], turn, ...o }), you = (o) => ({ at: 1, look: [0, 0], turn: 0, ...o });
    if (id === 'a1') return { ...beats(q, [[0, you({ brows: 0.5 })], [0.12, away(1.3, 0, 0.16, { brows: 0.9 })], [0.36, away(-1.35, 0, -0.34, { brows: 0.9 })], [0.6, you({ brows: 1.1 })], [L, away(-0.4, 1.1, -0.2, { brows: 1.2, angry: -0.6 })], [B, you({ brows: 1.0 })]]), gulp: q > 0.68 ? Math.sin(Math.PI * clamp((q - 0.68) / 0.27)) : 0, dy: 18 * Math.sin(Math.PI * clamp((q - 0.68) / 0.27)), sweat: clamp((q - 0.5) / 1.9), close: 0 };      // the nervous one: eyes right, left, a gulp, a bead of sweat
    if (id === 'a2') return beats(q, [[0, you({ brows: 0 })], [0.3, away(-1.35, -0.15, -0.04, { brows: 0.8 })], [1.32, away(0.95, 0, 0, { brows: 0.7 })], [1.56, you({ brows: 0.2 })], [L, away(1.3, -0.1, 0.3, { brows: 0.6 })], [B, you({ brows: 0.3 })]]);                                                    // caught your eye, and looks away
    if (id === 'a4') return { ...beats(q, [[0, you({ angry: 0, brows: 0 })], [0.62, you({ angry: 1, brows: -0.5, nod: 0.05 })], [L, away(-1.35, -0.1, -0.12, { angry: 0.9, brows: -0.5 })], [B, you({ angry: 1, brows: -0.4 })]], 0.16), dy: 12 * sstep(0.62, 1.6, q), close: 0 };                                       // the one who holds your eye too long: not one blink
    if (id === 'a5') return beats(q, [[0, you({ brows: 0 })], [1.7, away(-1.4, 0.05, -0.17, { brows: 0, browR: 1.1 })], [L + 0.5, away(-1.4, 0.05, -0.17, { browR: 1.1 })], [B, you({ brows: 0.2, browR: 0 })]]);                                                                                                       // he looks at the man in denim, sideways
    if (id === 'a6') return { ...beats(q, [[0, you({ close: 1, nod: 0.2, brows: -0.3 })], [h + 0.04, away(1.1, -0.2, 0, { close: 0, nod: -0.12, brows: 1.3 })], [h + 0.42, you({ close: 0, nod: 0, brows: 0.5 })], [L, away(1.2, 0, 0.32, { brows: 0.8 })], [B, you({ brows: 0.3 })]]) };        // asleep, until the string hums
    if (id === 'a3') return beats(q, [[0, you({ brows: 0, smile: 0 })], [h + 0.1, away(-0.15, -1.15, 0, { brows: 0.5, nod: -0.1 })], [h + 0.46, you({ brows: 0, nod: 0, smile: 0.35 })], [L, away(1.3, 0, 0.2, { brows: 0.7, smile: 0 })], [B, you({ brows: 0, smile: 0.2 })], [S - 0.36, away(-0.1, -1.15, 0, { nod: -0.12, brows: 0.5, smile: 0.5 })]]);   // the thief: one look up when it hums; then, when they all blame each other, so does he
    return {};
  }
  // you hold up his empty hoodie, and past it the conductor's talking to you; it comes down, and there they are. Then you look at their faces
  function shotCar(g, t) {
    const TT = times(); if (t >= TT.stand) return shotLift(g, t); if (t >= TT.close && t < TT.back) return shotTell(g, t); if (t >= TT.back) return shotQuiet(g, t);
    const k = mj(clamp((t - TT.drop) / 0.92)), z = Math.exp(lerp(Math.log(2.45), Math.log(1.058), k)), u = (z - 1.058) / (2.45 - 1.058), on = mouthFor(t, ...VOICE), d = clamp((t - TT.drop) / 0.6), e = d * d * (3 - 2 * d), hy = lerp(330, 1990, e) + Math.sin(t * 5) * 5, hs = 1.16 + 0.2 * e;
    const gl = glance(t, TT.drop + 0.16, TT.drop + 0.46);                                                             // her eyes go to the man in denim, for a blink, as the picture pulls back
    g.save(); cam(g, z, lerp(515, 856, u), lerp(300, 742, u), lerp(515, 748, u) + Math.sin(t * 1.7) * 2, lerp(NEAR, 812, u));
    carriage(g, t, { hem: d < 1 ? hy + 806 * hs : null, front: 900 * (1 - mj(clamp((t - TT.drop + 0.02) / 0.6))), inDoor: guard(t, { tilt: 0.05 * (1 - k), brows: 0.35 + on * 0.5, smile: 0.4, ...(gl > 0 ? { look: [-1.5 * gl, 0.1 * gl], turn: -0.16 * gl, close: 0 } : {}) }) });
    g.restore(); ticketIn(g, t, 500 * (1 - mj(clamp((t - TT.drop - 0.3) / 0.5)))); if (k > 0) { g.save(); g.translate(0, -570 * (1 - k)); BOARD(g, 'PICK ONE'); g.restore(); }
    const rise = mj(clamp((t - TT.drop - 0.05) / 0.7)); girl(g, t, glance(t, TT.ask, 1e9), { x: lerp(452, 215, rise), y: lerp(1540, GY0, rise), a: 0.7 * (1 - rise), tilt: 0.05 * (1 - rise), face: { op: mouthFor(t, 'g01'), smile: -0.5, brows: 1.1, angry: -1 } });
    if (d < 1) BD.emptyHoodie(g, 262 + e * 40, hy, hs, 0.04 * Math.sin(t * 4.2) + 0.1 * e);
  }
  // "Look at their faces." Her, close: you see the words come out of her mouth, and her hand shows you where
  function shotTell(g, t) {
    const TT = times(), u = t - TT.close, sh = mj(clamp((u - 0.06) / 0.34)), z = 2.72 + 0.12 * mj(clamp(u / 1.6));
    g.save(); cam(g, z, 846, 690, 640 + Math.sin(t * 1.7) * 2, 852, lurch(t) * 0.12); WD.carriageBack(g, far(t), { inDoor: (q, x, y) => BD.conductor(q, x, y, 0.42, { kind: 1, show: sh, op: mouthFor(t, 'n04'), smile: 0.55, brows: 0.45 + 0.35 * sh, tilt: 0.04 - 0.07 * sh }) }); WD.bench(g, [644], 838, SEATS, 0.8); g.restore();
    BOARD(g, FACES); girl(g, t, 0, { x: 170, y: 1496, a: lerp(1.1, -0.9, mj(clamp((u - 0.4) / 0.4))), tilt: lerp(0.06, -0.05, mj(clamp((u - 0.4) / 0.4))) });
  }
  // the quiet: you look at their faces. The picture goes in on them, slowly, with the guitar along the top of it; the board goes dark before
  // the picture leaves it behind (nothing to read above the safe line)
  function shotQuiet(g, t) {
    const q = pushIn(t); g.save(); cam(g, q.s, q.fx, q.fy, q.tx + Math.sin(t * 1.7) * 2, q.ty, lurch(t) * 0.12); const gone = 150 * mj(clamp((t - times().back - 0.12) / 0.55));                       // she's told you where to look, and she steps away
    carriage(g, t, { cl: 1, act: (id) => faces(id, t), inDoor: (c, x, y) => { if (gone < 149) guard(t, { tilt: lurch(t), smile: 0.6 })(c, x + gone, y); } }); g.restore();
    hung(g, FACES, over(q.f)); ticketIn(g, t, 460 * sstep(0, 0.5, q.f)); quietGirl(g, t, q.e);
  }
  // her head goes from man to man, as yours does
  function quietGirl(g, t, e) { const TT = times(), h = beats(t - TT.back, [[0, { a: 0 }], [0.34, { a: 0.7 }], [0.9, { a: -0.5 }], [1.5, { a: 0.5 }], [TT.him - TT.back + 0.06, { a: -0.7 }], [TT.see - TT.back, { a: 0.2 }]], 0.2); girl(g, t, 0, { x: lerp(215, 132, e), y: lerp(GY0, 1500, e), s: lerp(0.95, 1.18, e), a: h.a, tilt: lurch(t) + 0.05 * h.a }); }
  // "...the guitar?" He stands up under it, takes it off the rack, grins, and he's past you; and she's after him
  const carry = (g, G = [-70, 500, -0.48, 1.24], strum = true) => { BD.tube(g, [204, 418], [404, 540], [284, 388], [128, 112, 84], WD.dk(I.DEN, 0.1), { r: 0.3 }); WD.guitar(g, ...G, { snap: 1, curl: false }); if (strum) { BD.tube(g, [-206, 420], [-352, 610], [-136, 600], [128, 112, 86], I.DEN, { r: 0.3 }); BD.hand(g, 'rest', -140, 596, 0.1, 1.2, 'light', 1); } BD.hand(g, 'fret', 288, 392, -1.94, 1.25, 'light', 1); };
  // a gold tooth catching the light: u 0..1
  function glint(g, x, y, u, s) { if (u <= 0 || u >= 1) return; const k = Math.sin(Math.PI * Math.min(1, u * 1.1)) * s; g.save(); g.tex = 0; g.translate(x, y); g.rotate(0.2 + u * 0.5); for (const [a, l] of [[0, 62], [Math.PI / 2, 62], [Math.PI / 4, 28], [-Math.PI / 4, 28]]) brush(g, [[-Math.cos(a) * l * k, -Math.sin(a) * l * k], [Math.cos(a) * l * k, Math.sin(a) * l * k]], 15 * k, '#fff3b8', { pow: 1.1, k0: 0, k1: 1 }); ell(g, 0, 0, 9 * k, 9 * k); fill(g, '#ffffff'); g.restore(); }
  function shotLift(g, t) {
    const TT = times(), u = t - TT.stand, st = mj(clamp(u / 0.3)), reach = mj(clamp((u - 0.04) / 0.27)), pull = mj(clamp((u - 0.4) / 0.24)), down = mj(clamp((u - 0.66) / 0.36)), tw = mj(clamp((u - 0.76) / 0.34)), CUT = TT.right - TT.stand, w1 = clamp((u - 0.98) / 0.5), e = u < CUT ? 0.24 * mj(clamp((u - 0.94) / (CUT - 0.94))) : lerp(0.84, 1, mj(clamp((u - CUT) / 0.34))), G = TT.go - TT.stand, w2 = clamp((u - G) / 0.42), run = w2 * w2;               // G: when he goes, on "the whole time"
    const up = mj(clamp((u - 0.06) / 0.34)) * (1 - mj(clamp((u - 0.72) / 0.4))), Q = pushIn(TT.stand), bk = mj(clamp((u - 0.72) / 0.5)), Z = { s: lerp(Q.s, 1.088, bk), fx: lerp(Q.fx, 515, bk), fy: lerp(Q.fy, 300, bk), tx: lerp(Q.tx, 515, bk), ty: lerp(Q.ty, NEAR, bk) }, cl = 1 - bk, s = lerp(Z.s, 1.5, up), fr = [lerp(Z.fx, 356, up), lerp(Z.fy, 486, up), lerp(Z.tx, 540, up), lerp(Z.ty, 706, up)];
    // where he is, and where it is: along the rack, over his head, down past his face, into the crook of his arm
    const x = lerp(lerp(lerp(308, 322, st), 600, e), 1900, run), y = lerp(lerp(lerp(744, 652 + 17 * cl, st), 690, down), 900, e), sc = lerp(0.6 * (1 + 0.1 * cl), 1.36, e), b = Math.abs(Math.sin(t * 9)) * -15 * sc * (w1 > 0 && (w1 < 1 || w2 > 0) ? 1 : 0), R = [...WD.GRACK, 0.62], P0 = [338, 440, -0.07, 0.64], P1 = [336, 880, -0.2, 0.74], arc = Math.sin(Math.PI * down), GG = [x - 70 * sc, y + b + 500 * sc, -0.48, 1.24 * sc].map((v, i) => lerp(lerp(lerp(R[i], P0[i], pull), P1[i], down) + [150, 0, -0.25, 0][i] * arc, v, tw));
    const act = (id) => { const k = sstep(0.12, 0.34, u) * (1 - sstep(G - 0.05, G + 0.25, u)), L = { a6: [1.1, -0.7], a5: [-1, -0.6], a1: [-1.3, -0.5], a2: [-0.7, -0.6], a4: [-0.9, -0.8] }[id]; const dk = (id === 'a2' || id === 'a4') && u >= CUT ? 1 - sstep(G + 0.1, G + 0.4, u) : 0; const gz = sstep(G + 0.02, G + 0.22, u); return { look: [lerp(L[0] * k, 1.3, gz), L[1] * k], brows: 0.9 * Math.max(k, gz), op: 0.22 * Math.max(k, gz), turn: (id === 'a5' ? 0.04 : 0.12) * Math.sign(L[0]) * k, close: 0, dy: 300 * dk, dx: (id === 'a2' ? -40 : 70) * dk, bdy: 210 * dk }; };
    const him = () => { const hold = tw < 0.5; man(g, 'a3', x, y + b, sc, t, { nod: -0.24 * reach * (1 - down), grin: u < CUT ? 0 : 0.25 + 0.75 * mj(clamp((u - CUT) / 0.2)), brows: 0.3 + 0.3 * reach, bot: 1900, look: [0.05, -0.9 * reach * (1 - down)], turn: 0.3 * run, close: 0 }); if (pull >= 1 && hold) WD.guitar(g, ...GG, { snap: 1, curl: false }); g.save(); g.translate(x, y + b); g.scale(sc, sc);
      if (hold) { const P = (px, py) => { const X = GG[0] + (Math.cos(GG[2]) * px - Math.sin(GG[2]) * py) * GG[3], Y = GG[1] + (Math.sin(GG[2]) * px + Math.cos(GG[2]) * py) * GG[3]; return [(X - x) / sc, (Y - y - b) / sc]; }, sl = sstep(0.62, 0.86, u), a1 = P(lerp(92, -150, sl), lerp(-44, 40, sl)), b1 = P(lerp(330, 236, sl), 6), A = [lerp(-250, a1[0], reach), lerp(700, a1[1], reach)], B = [lerp(250, b1[0], reach), lerp(700, b1[1], reach)], el = lerp(lerp(620, 60, reach), 540, down);
        BD.tube(g, [-190, 390], [-346, el], A, [116, 98, 74], WD.dk(I.DEN, 0.1)); BD.hand(g, 'grip', A[0], A[1], lerp(1.4, -1.15, reach), 1.12, 'light', 1); BD.tube(g, [190, 390], [354, el], B, [116, 98, 74], WD.dk(I.DEN, 0.1)); BD.hand(g, 'grip', B[0], B[1], lerp(1.6, -1.85, reach), 1.12, 'light', -1); }
      else carry(g, [(GG[0] - x) / sc, (GG[1] - y - b) / sc, GG[2], GG[3] / sc], u >= CUT); g.restore(); glint(g, x + 28 * sc, y + b + 130 * sc, (u - G + 0.6) / 0.42, 1.25); };
    const far1 = u < CUT;                         // he's still between the seats; then, on the cut, he's on our side of everybody
    g.save(); cam(g, s, fr[0], fr[1], fr[2] + Math.sin(t * 1.7) * 2, fr[3], lurch(t) * 0.12);
    carriage(g, t, { cl, cf: 1 - mj(clamp((u - 0.03) / 0.27)), guitar: pull < 1 ? undefined : false, gpos: GG.slice(0, 3), shade: 1 - sstep(0.3, 0.6, u), skip: (id) => id === 'a3', act, between: () => far1 && him(), inDoor: () => {} });
    const spark = up * (1 - sstep(0.56, 0.68, u)); if (spark > 0.15) { const [cx, cy] = [lerp(360, GG[0] + 90, pull), GG[1]]; for (let i = 0; i < 14; i++) { const a = i / 14 * PP.TAU + 0.2, rx = 268, ry = 118, w = (26 + (i % 3) * 9) * spark; if (Math.sin(a) > 0.12 || (Math.cos(a) < -0.55 && Math.sin(a) > -0.45)) continue; brush(g, [[cx + Math.cos(a) * rx, cy + Math.sin(a) * ry], [cx + Math.cos(a) * (rx + w), cy + Math.sin(a) * (ry + w)]], 12 * spark, i % 2 ? I.ORG : I.RED, { pow: 0.3 }); } }
    g.restore(); hung(g, t >= TT.right ? 'RIGHT OVER\nHIS HEAD' : 'THE GUITAR?', -640, mj(clamp((u - 0.06) / 0.34)));
    // her: her head snaps up with yours, comes down with it, and then she's off
    const lift = mj(clamp((u - 0.1) / 0.28)), low = mj(clamp((u - 0.78) / 0.4)), go = clamp((u - G - 0.09) / 0.52), gx = lerp(lerp(132, 236, lift), 1640, go * go), her = () => { if (lift <= 0.08) quietGirl(g, t, 1); else BD.girl(g, gx, lerp(1500, GY0 - 14, lift) + Math.sin(t * 1.6) * 2.5 - Math.abs(Math.sin(go * 9)) * 40, lerp(1.18, 1.02, lift) + 0.16 * go, { look: 'up', up: lerp(0.46 * lift, -0.02, low), op: lerp(0.8 * sstep(0.3, 0.9, lift), 0.55, low), reach: mj(clamp((u - G + 0.05) / 0.2)), rot: 0.16 * mj(clamp((u - G) / 0.2)), sway: go * 3 }); };
    her(); if (!far1) { g.save(); near(g, 0.03, t); him(); g.restore(); if (go > 0.1) her(); }
  }

  // ------------------------------------------------------------------ 4 · the doors, from inside: the two of them out on the platform, the girl and you shut in
  // the platform outside, dx how far it has slid (the train pulling out)
  function outside(g, t, dx, who) {
    g.fillStyle = '#48b3df'; g.fillRect(-20, 380, 1120, 420); g.fillStyle = WD.SKY; g.fillRect(-20, 640, 1120, 260); g.fillStyle = WD.SKY2; g.fillRect(-20, 850, 1120, 300);
    g.save(); g.translate(dx * 0.12, 0); WD.cloud(g, 240, 640, 0.8); WD.cloud(g, 800, 590, 0.62); WD.cloud(g, -340, 600, 0.8); g.restore();
    g.save(); g.translate(dx * 0.3, 0); smooth(g, [[-1600, 1300, 1], [-1600, 990], [-1100, 930], [-620, 1000], [-200, 940], [160, 980], [520, 925], [860, 985], [1180, 950], [1180, 1300, 1]]); fill(g, WD.HILL[1]); for (const [x, y, z] of [[-900, 990, 0.9], [-420, 1000, 0.7], [90, 1000, 0.9], [470, 985, 0.6], [1000, 1000, 0.8]]) WD.tree(g, x, y, z, WD.HILL[3]); g.restore();
    g.save(); g.translate(dx, 0); g.fillStyle = WD.SAND; g.fillRect(-2600, 1150, 4200, 700); g.fillStyle = '#fff6e0'; g.fillRect(-2600, 1140, 4200, 14); for (let i = 0; i < 46; i++) { const x = -2500 + i * 86; RR(g, x, 1010, 30, 146, 6); fill(g, '#fffaf0'); } g.fillStyle = '#fffaf0'; g.fillRect(-2600, 1050, 4200, 20); g.fillRect(-2600, 1106, 4200, 20);
    g.strokeStyle = 'rgba(180,140,80,0.34)'; g.lineWidth = 4; for (const y of [1230, 1360, 1540]) { g.beginPath(); g.moveTo(-2600, y); g.lineTo(1600, y); g.stroke(); } g.fillStyle = I.YEL; g.fillRect(-2600, 1660, 4200, 46); WD.scooter(g, -390, 1216, 1.34); if (who) who(); g.restore();
  }
  function shotOut(g, t) {
    const TT = times(), v = t - TT.out, sl = clamp((t - TT.mind - 0.3) / (TT.slam - TT.mind - 0.3)), open = 1 - sl * sl * (1.7 - 0.7 * sl), sh = shake(t, TT.slam - 0.02, 15), p = Math.max(0, t - TT.pull), dx = 760 * p * p + 40 * p, A = 486 * open, on = mouthFor(t, 'n08', 'n09');
    // him: out backwards, still grinning, her guitar held up by the neck for you to see. The conductor: she was out there first
    const h = mj(clamp(v / 0.5)), sw = 0.16 * Math.sin(t * 5.2) * (1 + 0.8 * sstep(0, 0.4, p)), hx = lerp(560, 432, h), hs = lerp(1.95, 1.5, h), hy = lerp(2200, 1748, h) - Math.abs(Math.sin(h * Math.PI * 2)) * 34, J = BD.mixJ(BD.POSE.dangle, BD.POSE.dangle, 0); J.head = [J.head[0], J.head[1] + Math.sin(t * 5.2) * 4, 0.05 * Math.sin(t * 5.2)];
    const thumb = mj(clamp((t - TT.told - 0.32) / 0.26)) * (1 - mj(clamp((t - TT.pull + 0.02) / 0.2))), low = mj(clamp((t - TT.look - 0.18) / 0.4)), tip = mj(clamp((t - TT.pull - 0.02) / 0.26)), wry = sstep(TT.told - 0.1, TT.told + 0.3, t);
    const who = () => { const she = () => BD.conductor(g, 772, 772, 0.66, { legs: 1, kind: wry < 0.5, mic: 1 - low, thumb: tip > 0 ? 0 : thumb, tip, op: on, smile: 0.35 + 0.55 * wry, brows: 0.25 + 0.35 * wry, browR: 0.5 * wry, tilt: 0.05 * wry }); if (t < TT.slam) she(); const H0 = J.la[2]; BD.figure(g, 'thief', hx, hy, hs, J, { shadow: false, mid: (q) => WD.guitar(q, H0[0] + Math.sin(sw) * 232, H0[1] + Math.cos(sw) * 232 + 14, -Math.PI / 2 - sw, 0.6, { snap: 1, curl: false }), face: { grin: 0.95, brows: 0.5, turn: 0.02 } }); if (t >= TT.slam) she(); };
    // the camera drifts in on the two of them while it sinks in (from the slam to the pull-out), about the board's own top edge, so the board stays clear
    const z = 1 + 0.115 * mj(clamp((t - TT.slam - 0.2) / (TT.pull - TT.slam)));
    g.save(); g.translate(642, 287); g.scale(z, z); g.translate(-642, -287);
    g.save(); g.translate(sh[0], sh[1]); outside(g, t, dx, who);
    // the two leaves: teal, a tall pane in each, a dark rubber lip where they meet
    if (open < 0.995) layer(g, (q) => { for (const d of [-1, 1]) { const x0 = d < 0 ? 54 - A : 540 + A; q.fillStyle = I.TEA; q.fillRect(x0, 500, 486, 1300); q.fillStyle = WD.dk(I.TEA, 0.2); q.fillRect(d < 0 ? x0 : x0 + 430, 500, 56, 1300); q.fillStyle = WD.CREAM; q.fillRect(x0, 1560, 486, 26); RR(q, x0 + (d < 0 ? 24 : 20), 566, 442, 874, 52); fill(q, I.YEL); q.fillStyle = '#1c2236'; q.fillRect(d < 0 ? x0 + 466 : x0, 500, 20, 1300); } }, (a, own, m) => { a.setTransform(m); a.globalCompositeOperation = 'destination-out'; a.fillStyle = '#000'; for (const d of [-1, 1]) { const x0 = d < 0 ? 54 - A : 540 + A; a.beginPath(); a.roundRect(x0 + (d < 0 ? 39 : 35), 582, 412, 842, 38); a.fill(); } a.globalCompositeOperation = 'source-over'; for (const d of [-1, 1]) { const x0 = d < 0 ? 54 - A : 540 + A; a.save(); a.beginPath(); a.roundRect(x0 + (d < 0 ? 39 : 35), 582, 412, 842, 38); a.clip(); a.fillStyle = 'rgba(150,215,240,0.13)'; a.fillRect(x0 + 30, 582, 430, 842); a.fillStyle = 'rgba(255,255,255,0.13)'; for (const [q, w] of [[70, 70], [176, 26]]) { a.beginPath(); a.moveTo(x0 + 60 + q + 230, 582); a.lineTo(x0 + 60 + q + 230 + w, 582); a.lineTo(x0 + 60 + q - 40 + w, 1424); a.lineTo(x0 + 60 + q - 40, 1424); a.closePath(); a.fill(); } a.restore(); } });
    // the inside of the train round them: wall, a rail of loops, the sill
    g.fillStyle = '#e9d3a4'; g.fillRect(-40, -40, 1160, 546); g.fillStyle = '#fff3d6'; g.fillRect(-40, -40, 1160, 250); g.fillStyle = '#d8bb80'; g.fillRect(-40, 204, 1160, 16); for (const x of [150, 540, 930]) { ell(g, x, 118, 100, 24); fill(g, '#fffdf2'); g.strokeStyle = '#ecd9b0'; g.lineWidth = 8; g.stroke(); } for (const x of [-40, 1026]) { g.fillStyle = '#d9a43a'; g.fillRect(x, 490, 94, 1300); } g.fillStyle = '#b9832a'; g.fillRect(-40, 490, 1160, 18); g.fillStyle = '#3a4560'; g.fillRect(-40, 1786, 1160, 24); g.fillStyle = '#b8a27a'; g.fillRect(-40, 1806, 1160, 200);
    g.restore(); BOARD(g, board3(t, [[TT.out, 'MIND THE\nDOORS'], [TT.told + 0.12, 'WHO TOLD\nYOU'], [TT.look, FACES + '?']]));
    // the girl: flat out for the gap, and then it isn't there
    const q = clamp((v - 0.04) / (TT.slam - TT.out - 0.04)), qe = q * q * (2.2 - 1.2 * q), hit = t - TT.slam, bang = hit > 0 ? Math.exp(-hit * 7) * Math.sin(hit * 34) * 12 + (Math.sin(t * 9) > 0.6 && t < TT.pull ? 5 : 0) : 0, pm = mj(clamp((t - TT.slam + 0.2) / 0.24)), rs = mj(clamp((t - TT.slam + 0.62) / 0.42)); BD.girl(g, lerp(150, 540, qe) + sh[0], lerp(2060, 1290, qe) - Math.abs(Math.sin(q * 11)) * 44 * (1 - pm) + bang, lerp(1.34, 1.0, qe), pm > 0.02 ? { palms: pm, tilt: 0.03 * Math.sin(t * 4) } : { reach: mj(clamp((v - 0.1) / 0.25)), raise: rs, tilt: 0.05 * (1 - rs), sway: Math.sin(t * 12) * 3 });
    g.restore();
  }

  // ------------------------------------------------------------------ 5 · the last station: frame 0 again, him in her place, the conductor collecting; and her behind him
  function shotLast(g, t) {
    const TT = times(), b = t * 6.4, bad = Math.sin(b) + 0.5 * Math.sin(b * 1.7 + 1), N = 7, D = 0.285, up = clamp((t - TT.rise) / (N * D)), here = TT.rise + N * D, see = here + 0.1, stop = t > see, w = clamp((t - TT.twang) / 0.24), e = mj(clamp(w * 1.15)), sh = shake(t, TT.twang, 16), k = mj(clamp((t - TT.last - 0.12) / (N * D + 0.02))), k2 = mj(clamp((t - see) / 1.1)), z = lerp(1, 1.62, k) + 0.08 * k2, say = mouthFor(t, 'g02');
    g.save(); cam(g, z, lerp(540, 516, k) + 12 * k2 + 128 * e, lerp(960, 832, k) - 10 * k2, 540 + sh[0], lerp(960, 930, k) + sh[1]); WD.station(g, { t, sea: true, near: false });
    // the girl: already on her way out of that dark doorway, on tiptoe, right up behind him, her hands held up and well clear of it
    const tip = BD.tiptoe(BD.mixJ(BD.POSE.creep0, BD.POSE.creep, sstep(0.3, 1, up) * 0.4), t, TT.rise, D, N, 45, 0.96), dim = 0.7 * (1 - sstep(TT.rise + 0.1, TT.rise + 0.55, t)), J2 = w > 0 ? BD.mixJ(tip.J, BD.POSE.snatch, e) : tip.J, hx = 953 - tip.gone + 30 * e, face = sstep(see, see + 0.2, t), kh = sstep(0.4, 1, up);
    { const H = J2.head, ln = face * (1 - e); J2.head = [H[0] - 40 * ln, H[1] + 10 * ln, (H[2] || 0) - 0.09 * ln]; }                                    // she leans in to whisper: both her eyes clear of the app's buttons
    if (w <= 0) { J2.la = [J2.la[0], [lerp(J2.la[1][0], -172, kh), lerp(J2.la[1][1], -546, kh)], [lerp(J2.la[2][0], -262, kh), lerp(J2.la[2][1], -640, kh)]]; J2.lh = ['claw', lerp(J2.lh[1], 2.45, kh), -1]; J2.ra = [J2.ra[0], [lerp(J2.ra[1][0], -86, kh), lerp(J2.ra[1][1], -458, kh)], [lerp(J2.ra[2][0], -176, kh), lerp(J2.ra[2][1], -552, kh)]]; J2.rh = ['claw', lerp(J2.rh[1], 2.55, kh), -1]; }
    // both hands come down on the neck just before she pulls, and stay on it
    const af = Math.max(0, t - TT.twang - 0.2), sv = w >= 0.8 ? Math.exp(-af * 6) * Math.sin(af * 34) : 0, GP = [lerp(-430, -286, e) + 5 * sv, lerp(-322, -452, e) - 9 * sv, lerp(-0.3, 0.1, e) + 0.07 * sv, 0.62 / 0.96], pre = mj(clamp((t - TT.twang + 0.13) / 0.12)); if (pre > 0) Object.assign(J2, onNeck(J2, GP, e, pre));
    const sx = J2.chest[0] - tip.J.chest[0], sy = J2.chest[1] - tip.J.chest[1], strapBit = (q) => brush(q, [[-62 + sx, -516 + sy], [-58 + sx - 26 * e, -446 + sy], [-72 + sx - 58 * e, -380 + sy - 14 * e]], 17, STRAP, { pow: 0.14 }),           // what's left of her strap; it flies out as she pulls
      wink = t > TT.nothing + 1.12 && t < TT.twang - 0.3 ? 1 : 0;
    const her = () => BD.figure(g, 'her', hx, LINE, 0.96, J2, { over: strapBit, between: w > 0 ? (q) => WD.guitar(q, ...GP, { snap: 1, ring: 1, t }) : null, face: { turn: lerp(-0.42, -0.04, face) - 0.3 * e, smile: 0.7, op: say, grin: say > 0.02 ? 0.1 : stop ? 0.7 * face * (wink || w > 0 ? 1 : 0.35) : 0.12, winkR: wink, browR: 0.4, browL: 0.8, look: stop ? undefined : [-0.9, 0.35], tilt: stop ? 0.1 * face * (1 - e) : 0 } });
    if (w <= 0) { if (dim > 0) darkened(g, her, '#6e5262', dim * 1.15); else her(); }
    // the conductor, cap off and held out, eyes shut, delighted; him, lost in it, until it leaves his hands
    BD.conductor(g, 118 - 60 * k, 744 + Math.sin(b * 0.5) * 3, 0.42, { legs: 1, coins: 1, close: w > 0 ? 0 : 1, happy: true, smile: 0.9, op: w > 0 ? 0.4 : 0, tilt: 0.05 * Math.sin(b * 0.5), look: w > 0 ? [1, 0] : undefined });
    const P = playing(t, 2.9); P.head = [P.head[0] + bad * 4 - 10, P.head[1] - 4, -0.16 + bad * 0.05]; const J = w > 0 ? BD.mixJ(P, { ...BD.POSE.robbed, head: [44, -654, 0.08] }, mj(clamp(w * 1.3))) : P;
    BD.figure(g, 'thief', HX, HY, 1, J, { mid: w > 0 ? null : (q) => WD.guitar(q, ...GT, 0.62, { snap: 1, ring: 1, t }), face: w > 0 ? { close: 0, op: 0.5, brows: 1.6, turn: 0.36 * e, look: [0.9, -0.1] } : { close: 1, op: 0.62 + 0.3 * Math.sin(b * 1.3), grin: 0.45, brows: 1.1, nod: -0.16, turn: -0.1 } });
    WD.scooter(g, 172, 1486, 0.96);
    if (w > 0) her(); else if (k < 1) { g.save(); g.globalAlpha *= 1 - k; g.translate(330, 0); sour(g, t); g.restore(); }
    g.save(); g.translate(1160, 30 + 60 * k + 300 * sstep(0.7, 1, k)); g.scale(-1, 1); dog(g, 560, 1490, 1.05, t); g.restore(); g.restore(); BOARD(g, t >= TT.nothing ? 'YOU SAW\nNOTHING' : 'LAST STOP', { hang: 'long' }); BD.handTicket(g, 902, 1506 + 620 * k * k + Math.sin(t * 1.5) * 4, 0.84, { rot: -0.04 });
  }
  // notes that have gone off, falling out of the guitar
  function sour(g, t) { for (let i = 0; i < 4; i++) { const u = ((t * 0.55 + i * 0.25) % 1 + 1) % 1, x = 210 - u * 150 + Math.sin(i * 3 + t * 3) * 14, y = 900 - u * 190 + u * u * 130; g.save(); g.globalAlpha *= Math.sin(u * Math.PI); g.translate(x, y); g.rotate(Math.sin(t * 5 + i * 2) * 0.5); ell(g, 0, 0, 17, 12, -0.4); fill(g, WD.CREAM); brush(g, [[14, -3], [8, -34], [18, -62]], 7, WD.CREAM, { pow: 0.15 }); brush(g, [[18, -62], [34, -46], [22, -30]], 9, WD.CREAM, { pow: 0.3 }); g.restore(); } }
  // a small white dog who can't bear it
  function dog(g, x, y, s, t) { const h = Math.sin(t * 5) * 0.05; g.save(); g.translate(x, y); g.scale(s, s); g.save(); g.tex = 0; g.globalAlpha *= 0.22; ell(g, 26, 8, 78, 12); fill(g, INK); g.restore(); const c = '#fbf3e2', d = '#d8c9ab'; brush(g, [[52, -14], [84, -34], [88, -64]], 17, c, { pow: 0.25 }); smooth(g, [[-34, 4, 1], [-44, -48], [-30, -104], [6, -118], [36, -84], [58, -30], [54, 4, 1]]); fill(g, c); brush(g, [[30, -90], [48, -34], [44, 2]], 30, d, { pow: 0.3 }); for (const [a, b] of [[-24, c], [4, d]]) brush(g, [[a, -56], [a - 4, 0]], 20, b, { pow: 0.12 }); g.translate(-14, -112); g.rotate(-0.62 + h); smooth(g, [[-22, 14], [-30, -14], [-8, -36], [22, -32], [66, -20], [72, -10], [64, -2], [34, 2], [16, 18]]); fill(g, c); smooth(g, [[30, 4], [62, 8], [58, 18], [28, 18]]); fill(g, d); smooth(g, [[32, 0], [60, 0], [56, 9], [32, 9]]); fill(g, '#b5434a'); ell(g, 71, -14, 8, 7); fill(g, INK); brush(g, [[12, -16], [20, -20], [27, -16]], 5, INK); brush(g, [[-12, -20], [-34, -6], [-34, 26]], 22, '#a8683f', { pow: 0.35 }); g.restore(); }

  // ------------------------------------------------------------------ the film
  C.scene({ name: 'film', from: 'hook', to: 'end', build(root, S) { S.g = C.canvas(root); },
    run(t, b, S) {
      const TT = times(), r = S.g; clear(r); r.save(); const g = PAINT.wrap(r);
      if (t < TT.face) shotPlatform(g, t); else if (t < TT.her) shotFace(g, t); else if (t < TT.doors) shotRobbed(g, t); else if (t < TT.inside) shotDoors(g, t);
      else if (t < TT.out) shotCar(g, t); else if (t < TT.last) shotOut(g, t); else shotLast(g, t);
      r.restore(); PAINT.paper(r, 0.2);
    } });
  window.TIMES = times;                                                              // tools/times.mjs, cues.py
  UI.endcard();
  C.start();
})();
