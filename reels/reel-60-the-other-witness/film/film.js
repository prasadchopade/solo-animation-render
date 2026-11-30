// Reel 60 · The Other Witness (working title, never public: it names the twist). Tests desk.
// Frame 0 is your face, wide-eyed, a kulhad of chai at your chest: "You're the only witness." Over your shoulder at a bus
// stop a man in a blue denim shirt looks you in the eye, lifts a woman's pink bag and steps onto the bus behind her; she
// spins round and stares at you; the bus pulls away with him at the door's glass. "Now pick him. Whoever you pick goes to
// prison." Six faces. "You picked one, didn't you?" (reel 20's line) "So did she." Her finger on photo 4: you. Her spin
// from her side lands on frame 0: she saw him for a blink and you for three seconds. Bars. "Blue. Just like yours." You're
// number four. Herman Atkins lost twelve years. "She's sure it was you. So. Which one was he?" (number 2: a gold hoop in
// his left ear, a long straight nose). Facts: docs/research.md. Our own drawings; no real person's likeness. 30 fps.
(() => {
  const { W, H, scene, canvas, clamp, lerp, mulberry32 } = C;
  const D = window.D60, K = window.KIT, S = window.SETS60;
  const { ell, rr, blob, poly, fillInk, ink, fs, ss, shade, head, CAST, INK, feat, mugshot, arm, hand, bagShape, ga, bg } = D;
  const { hit, tb, words } = K;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn', '400 30px Mono', '700 30px Mono'];
  const TAU = Math.PI * 2;
  const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const outq = (x) => 1 - Math.pow(1 - clamp(x), 3);
  // keyed values on smooth segments: key(t, [[t0, v0], [t1, v1], ...])
  function key(t, ks) {
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; const u = ease((t - a) / (b - a)); return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], u)) : lerp(va, vb, u); }
    return ks[ks.length - 1][1];
  }

  // ------------------------------------------------------------------ the clock: every cue from the placed words
  // Until the voice is placed the estimates stand in (each line's span; a word inside it is placed by its index).
  const EST = { w11b: [33.2, 33.8], w11e: [34.4, 35.5], v01: [0.1, 1.25], v02: [1.6, 2.45], v03: [6.4, 7.1], v04: [7.4, 9.0], v05: [13.4, 14.7], v06: [15.0, 15.7], w07: [16.1, 18.7],
    v08: [19.1, 19.7], v09: [20.1, 23.3], v09b: [23.6, 26.4], v10: [26.8, 28.6], v11: [29.0, 31.2], w11b: [31.6, 32.8], v11c: [33.2, 36.4],
    v12: [36.9, 38.1], v12b: [38.4, 43.4], v12c: [43.7, 45.0], v12d: [45.5, 46.8], v13: [47.3, 47.6], v13b: [48.1, 49.2] };
  const TXT = { w07: "Number four. I'll never forget that face.", v09: 'She saw him for a blink, and you for three whole seconds.', v11c: "You're not the witness any more. You're number four.", v12b: "A woman picked Herman Atkins after she'd seen his face on a wanted poster from another case." };
  const has = (p) => words(p).length > 0;
  const at = (p) => (has(p) ? words(p)[0].t0 : EST[p][0]);
  const en = (p) => { if (has(p)) { const w = words(p); return w[w.length - 1].t1; } return EST[p][1]; };
  // the start of a word in a line (by its text, lower-case, the nth match)
  function wt(p, word, nth = 0) {
    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
    if (has(p)) { const ws = words(p).filter((w) => norm(w.w) === word); return (ws[nth] || ws[0] || words(p)[0]).t0; }
    const list = (TXT[p] || '').split(/\s+/).map(norm), i = Math.max(0, list.indexOf(word)), n = Math.max(1, list.length);
    return lerp(EST[p][0], EST[p][1], i / n);
  }
  let T = null;
  function times() {
    if (T) return T;
    const ots = Math.max(1.22, en('v01') + 0.04);
    T = { ots, v02: at('v02') };
    // the crime, keyed to the cut: he walks in, looks at you, lifts the bag; she spins; he boards; the doors; the bus goes
    T.busIn = ots - 1.6; T.busStop = ots - 0.4; T.doorsOpen = ots - 0.04;
    T.thIn = ots - 0.05; T.look = ots + 0.62; T.lookEnd = ots + 1.3; T.reach = ots + 1.4; T.lift = ots + 1.62; T.board = ots + 1.77; T.inside = ots + 2.37;
    T.spin = T.lift + 0.06; T.spinEnd = T.spin + 0.42; T.point = T.spinEnd + 0.08; T.doorsShut = ots + 2.55; T.busGo = ots + 2.9;
    T.lineup = at('v03') - 0.02; T.whoever = at('v04'); T.ring0 = en('v04') + 0.15; T.ring1 = Math.min(T.ring0 + 4.0, at('v05') - 0.2);
    T.v05 = at('v05'); T.desk = at('v06') - 0.1; T.four = wt('w07', 'number'); T.never = wt('w07', "i'll"); T.v08 = at('v08');
    T.spinShot = wt('v09', 'him') - 0.04; T.whip = wt('v09', 'blink') - 0.02; T.blink = wt('v09', 'blink'); T.three = wt('v09', 'three'); T.memory = at('v09b') - 0.1;
    T.bars = en('v09b') + 0.02; T.table = at('v11') - 0.12; T.blue = at('w11b'); T.board4 = wt('v11c', 'number'); T.v11c = at('v11c'); T.mug = wt('v11c', "you're", 1) - 0.1;
    T.atkins = at('v12') - 0.15; T.poster = at('v12b'); T.twelve = at('v12c'); T.sure = at('v12d') - 0.12; T.last = at('v13') - 0.12; T.which = at('v13b');
    T.end = tb('end');
    return T;
  }

  // ------------------------------------------------------------------ type
  function txt(g, s, x, y, size, color = '#fffaf0', o = {}) {
    feat(g, o.feat || `text ${s}`, () => {
      g.save();
      g.font = `700 condensed ${size}px Bahn`; g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
      ga(g, o.a ?? 1);
      if (o.fit) { const w = g.measureText(s).width; if (w > o.fit) { size *= o.fit / w; g.font = `700 condensed ${size}px Bahn`; } }
      if (o.stroke !== false) { ss(g, o.stroke || INK); g.lineWidth = size * (o.sw ?? 0.16); g.strokeText(s, x, y); }
      fs(g, color); g.fillText(s, x, y);
      g.restore();
    });
  }
  // a line of type that lands with a little drop (hit at t0)
  function land(g, t, t0, s, x, y, size, color, o = {}) {
    if (t < t0 - 0.03) return;
    const k = clamp(hit(t, t0, 'snappy'));
    g.save(); g.translate(x, y); g.scale(lerp(1.1, 1, k), lerp(1.1, 1, k));
    txt(g, s, 0, 0, size, color, { ...o, a: (o.a ?? 1) * clamp((t - t0 + 0.03) * 12) });
    g.restore();
  }

  // ------------------------------------------------------------------ you
  const HOOD = { body: '#4f78b8', shade: '#3c5f96', inside: '#35548a' };
  const CUP = { clay: '#c4663a', shade: '#a14f2a', rim: '#8a4a22', chai: '#c98b4e' };
  // you from the front, chest up (head units): the hoodie, a kulhad of chai in your right hand at your chest
  function youFront(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const L = CAST.you, br = Math.sin((o.breath ?? 0) * TAU) * 5;
    feat(g, 'you body', () => {
      const body = () => { g.beginPath(); g.moveTo(-430, 1300); g.lineTo(-410, 480 + br); g.bezierCurveTo(-400, 340 + br, -260, 272 + br, -112, 254 + br); g.lineTo(112, 254 + br); g.bezierCurveTo(260, 272 + br, 400, 340 + br, 410, 480 + br); g.lineTo(430, 1300); g.closePath(); };
      body(); fillInk(g, HOOD.body, 6); shade(g, body, () => ell(g, -480, 760, 230, 620), HOOD.shade);
      g.beginPath(); g.moveTo(-196, 264 + br); g.bezierCurveTo(-250, 340, -170, 430, 0, 440 + br); g.bezierCurveTo(170, 430, 250, 340, 196, 264 + br); g.bezierCurveTo(120, 304, -120, 304, -196, 264 + br); fillInk(g, HOOD.inside, 6);
      for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 62, 338 + br); g.quadraticCurveTo(k * 72, 440, k * 58, 530 + br); ink(g, 5); ell(g, k * 58, 540 + br, 9, 14); fillInk(g, '#f4efe4', 4); }
      if (o.board) board4(g, 0, o.boardY ?? (760 + br), 1.0, o.board);
      if (o.board && o.boardHands) for (const k of [-1, 1]) {
        const hx = k * 232, hy = (o.boardY ?? 760) + 40 + br;
        D.limb(g, [k * 330, hy + 560], [hx, hy + 70], 112, 94, HOOD.body);
        hand(g, [hx, hy + 24], -Math.PI / 2, L.skin, 'grip', { side: -k, size: 1.25 });
      }
    });
    g.beginPath(); g.moveTo(-74, 140); g.lineTo(-80, 290 + br); g.quadraticCurveTo(0, 330 + br, 80, 290 + br); g.lineTo(74, 140); g.closePath(); fillInk(g, L.skin, 6);
    feat(g, 'you head', () => head(g, L, { yaw: o.yaw ?? 0, look: o.look || [0, 0], open: o.open ?? 0, brow: o.brow ?? 0, blink: o.blink ?? 0, frown: o.frown ?? 0, smile: o.smile ?? 0 }));
    // the right forearm up from the elbow, the hand round the kulhad at the chest
    if (o.cup !== false) { g.save(); g.scale(-1, 1); cupHand(g, -150, 466 + br, L); g.restore(); }
    if (o.hands) feat(g, 'you hands', () => o.hands(g, L));
    g.restore();
  }
  function cupHand(g, x, y, L) {
    const arm_ = () => { g.beginPath(); g.moveTo(x - 300, y + 520); g.bezierCurveTo(x - 260, y + 300, x - 170, y + 120, x - 82, y + 60); g.lineTo(x, y + 160); g.bezierCurveTo(x - 70, y + 240, x - 140, y + 400, x - 170, y + 560); g.closePath(); };
    feat(g, 'you body', () => { arm_(); fillInk(g, HOOD.body, 6); shade(g, arm_, () => ell(g, x - 270, y + 420, 120, 240), HOOD.shade); });
    feat(g, 'you cup', () => cupOnly(g, x, y, L));
  }
  function cupOnly(g, x, y, L) {
    g.save(); g.translate(x, y);
    const cup = () => { g.beginPath(); g.moveTo(-78, -120); g.lineTo(78, -120); g.lineTo(52, 60); g.quadraticCurveTo(0, 74, -52, 60); g.closePath(); };
    cup(); fillInk(g, CUP.clay, 6); shade(g, cup, () => ell(g, 70, 0, 40, 160), CUP.shade);
    ell(g, 0, -120, 78, 18); fillInk(g, CUP.rim, 5); ell(g, 0, -116, 66, 12); fs(g, CUP.chai); g.fill();
    const sk = L.skin, skD = L.skinD;
    blob(g, [[-118, -70], [-84, -96], [-60, -60], [-56, 40], [-90, 96], [-128, 60]]); fillInk(g, sk, 5);
    for (let i = 0; i < 4; i++) {
      const yy = -62 + i * 34, len = 92 - i * 10;
      g.beginPath(); g.moveTo(-84, yy - 14); g.bezierCurveTo(-40, yy - 20, -84 + len, yy - 16, -84 + len, yy + 2); g.bezierCurveTo(-84 + len, yy + 18, -40, yy + 18, -84, yy + 16); g.closePath(); fillInk(g, sk, 4.5);
      g.beginPath(); g.moveTo(-84 + len - 16, yy - 8); g.quadraticCurveTo(-84 + len - 4, yy + 2, -84 + len - 14, yy + 12); ss(g, skD); g.lineWidth = 3; g.stroke();
    }
    g.beginPath(); g.moveTo(-100, -86); g.bezierCurveTo(-90, -150, -30, -150, -10, -122); g.bezierCurveTo(-4, -110, -20, -100, -34, -108); g.bezierCurveTo(-50, -124, -70, -112, -76, -84); g.closePath(); fillInk(g, sk, 4.5);
    g.restore();
  }
  // the board with the 4 on it, held at the chest (k: 0..1 how far up it has come)
  function board4(g, x, y, s, k = 1) {
    g.save(); g.translate(x, y + (1 - k) * 600); g.scale(s, s);
    feat(g, 'board 4', () => {
      rr(g, -230, -120, 460, 240, 14); fillInk(g, '#1d1915', 7);
      g.font = '700 condensed 210px Bahn'; g.textAlign = 'center'; fs(g, '#fffaf0'); g.fillText('4', 0, 84);
    });
    g.restore();
  }
  // you from behind, close to the lens: the back of the beanie, short dark hair, the hoodie's shoulders; o.point 0..1 lifts
  // your right arm (screen right of your head) to point at o.at (screen px, before the transform)
  function youBack(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const L = CAST.you, br = Math.sin((o.breath ?? 0) * TAU) * 5;
    feat(g, 'you body', () => {
      const body = () => { g.beginPath(); g.moveTo(-460, 1200); g.lineTo(-430, 480 + br); g.bezierCurveTo(-420, 340 + br, -270, 274 + br, -112, 256 + br); g.lineTo(112, 256 + br); g.bezierCurveTo(270, 274 + br, 420, 340 + br, 430, 480 + br); g.lineTo(460, 1200); g.closePath(); };
      body(); fillInk(g, HOOD.body, 7); shade(g, body, () => ell(g, 500, 720, 250, 620), HOOD.shade);
      g.beginPath(); g.moveTo(-206, 266 + br); g.bezierCurveTo(-270, 430, -160, 620, 0, 630 + br); g.bezierCurveTo(160, 620, 270, 430, 206, 266 + br); g.bezierCurveTo(120, 306, -120, 306, -206, 266 + br); fillInk(g, HOOD.shade, 7);
    });
    g.beginPath(); g.moveTo(-74, 120); g.lineTo(-80, 296 + br); g.quadraticCurveTo(0, 324 + br, 80, 296 + br); g.lineTo(74, 120); g.closePath(); fillInk(g, L.skin, 7);
    feat(g, 'you head', () => {
      head(g, L, { yaw: Math.PI + (o.turn || 0) });
      g.beginPath(); g.moveTo(-180, -110); g.bezierCurveTo(-188, 20, -122, 150, -52, 178); g.quadraticCurveTo(0, 152, 52, 178); g.bezierCurveTo(122, 150, 188, 20, 180, -110); g.closePath(); fillInk(g, L.hair, 6);
    });
    feat(g, 'beanie', () => D.beanie(g, L, Math.PI, 6.5, true));
    // the pointing arm, from your right shoulder (screen right) up toward the bus
    if ((o.point ?? 0) > 0.01) feat(g, 'you arm', () => {
      const S0 = [330, 420 + br], aim = o.aim || [900, -700], rest = [380, 1200];
      const a0 = Math.atan2(rest[1] - S0[1], rest[0] - S0[0]), a1 = Math.atan2(aim[1] - S0[1], aim[0] - S0[0]), ang = lerp(a0, a1, o.point);
      const P = [S0[0] + 680 * Math.cos(ang), S0[1] + 680 * Math.sin(ang)];
      arm(g, S0, P, { a: 360, b: 340, bend: -1, sleeve: HOOD.body, skin: L.skin, cuff: 0.86, pose: o.point > 0.6 ? 'point' : 'open', handSize: 1.4 });
    });
    g.restore();
  }

  // ------------------------------------------------------------------ the thief, from the hips up (head units)
  const DENIM = { body: '#4a7fbf', shade: '#3a6699' };
  // o.yaw turns his head (0 to the lens), o.back draws him from behind (he turns away to the bag and the bus), o.hand: his
  // right hand's target (head units) and o.pose its shape, o.bag 1 when the bag is in his hand
  function thief(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const L = CAST.thief, back = !!o.back, bob = o.bob || 0;
    g.translate(0, bob);
    let farW = null;
    feat(g, 'thief body', () => {
      const far = back ? [270, 380] : [-260, 380];
      farW = arm(g, far, o.farHand || [back ? 320 : -320, 960], { a: 300, b: 290, bend: back ? -1 : 1, sleeve: DENIM.shade, skin: L.skinD, cuff: 0.8, pose: o.farPose || 'open', side: back ? 1 : -1 }).w;
      for (const k of [-1, 1]) { rr(g, k * 152 - 128, 1588, 256, 78, 34); fillInk(g, '#2b211c', 6); }                      // his shoes
      for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 16, 1040); g.lineTo(k * 284, 1040); g.lineTo(k * 268, 1620); g.lineTo(k * 36, 1620); g.closePath(); fillInk(g, '#2d3b58', 6); }   // the jeans
      const body = () => { g.beginPath(); g.moveTo(-302, 1092); g.lineTo(-292, 480); g.bezierCurveTo(-294, 334, -200, 282, -100, 262); g.lineTo(100, 262); g.bezierCurveTo(200, 282, 294, 334, 292, 480); g.lineTo(302, 1092); g.quadraticCurveTo(0, 1126, -302, 1092); g.closePath(); };
      body(); fillInk(g, DENIM.body, 6); shade(g, body, () => ell(g, back ? 380 : -380, 820, 200, 680), DENIM.shade);
      if (!back) {
        g.beginPath(); g.moveTo(-96, 262); g.lineTo(-30, 470); g.lineTo(30, 470); g.lineTo(96, 262); g.closePath(); fillInk(g, '#f5f2ea', 5);
        for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 100, 262); g.lineTo(k * 160, 300); g.lineTo(k * 56, 430); g.closePath(); fillInk(g, DENIM.body, 5); }
        g.beginPath(); g.moveTo(0, 470); g.lineTo(0, 1106); ink(g, 4); for (let i = 0; i < 5; i++) { ell(g, 24, 540 + i * 120, 9, 9); fillInk(g, '#f5f2ea', 3); }
        rr(g, -236, 570, 130, 140, 10); ink(g, 4);
      } else {
        g.beginPath(); g.moveTo(-240, 470); g.quadraticCurveTo(0, 520, 240, 470); ink(g, 4);                       // the yoke seam
        g.beginPath(); g.moveTo(-112, 262); g.quadraticCurveTo(0, 316, 112, 262); g.lineTo(98, 244); g.quadraticCurveTo(0, 292, -98, 244); g.closePath(); fillInk(g, DENIM.shade, 5);   // the collar
      }
    });
    g.beginPath(); g.moveTo(-72, 120); g.lineTo(-78, 290); g.quadraticCurveTo(0, 318, 78, 290); g.lineTo(72, 120); g.closePath(); fillInk(g, back ? L.skinD : L.skin, 6);
    feat(g, 'thief head', () => head(g, L, { yaw: o.yaw ?? 0, look: o.look || [0, 0], smile: o.smile || 0, brow: o.brow || 0, blink: o.blink || 0, blank: o.blank }));
    feat(g, 'thief body', () => {
      const near = back ? [-270, 380] : [262, 380];
      const H0 = o.hand || [back ? -320 : 320, 960];
      const w = arm(g, near, H0, { a: 300, b: 290, bend: o.bend ?? (back ? 1 : -1), sleeve: DENIM.body, skin: L.skin, cuff: 0.8, pose: o.pose || 'open', side: back ? -1 : 1 }).w;
      const bw = o.bagFar ? farW : w;
      if ((o.bag ?? 0) > 0 && o.bagHeld) { g.beginPath(); g.moveTo(bw[0] - 44, bw[1] + 74); g.quadraticCurveTo(bw[0], bw[1] - 26, bw[0] + 44, bw[1] + 74); ss(g, D.BAG.strap); g.lineWidth = 16; g.stroke(); bagShape(g, bw[0], bw[1] + 150, 1.0, 0.05); }
      else if ((o.bag ?? 0) > 0) { g.beginPath(); g.moveTo(bw[0], bw[1]); g.quadraticCurveTo(bw[0] + 20, bw[1] + 160, bw[0] + 10, bw[1] + 230); ss(g, D.BAG.strap); g.lineWidth = 18; g.stroke(); bagShape(g, bw[0] + 10, bw[1] + 300, 1.0, 0.1); }
    });
    g.restore();
  }

  // ------------------------------------------------------------------ an officer and the season's thief (background)
  function officer(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const L = OFFICER;
    feat(g, 'officer body', () => {
      const body = () => { g.beginPath(); g.moveTo(-400, 1200); g.lineTo(-380, 470); g.bezierCurveTo(-370, 330, -250, 272, -110, 256); g.lineTo(110, 256); g.bezierCurveTo(250, 272, 370, 330, 380, 470); g.lineTo(400, 1200); g.closePath(); };
      body(); fillInk(g, '#c7a978', 6); shade(g, body, () => ell(g, -460, 760, 220, 620), '#ad8f5f');
      for (const k of [-1, 1]) { rr(g, k * 300 - 50, 300, 100, 40, 8); fillInk(g, '#ad8f5f', 4); }
      g.beginPath(); g.moveTo(-90, 258); g.lineTo(0, 380); g.lineTo(90, 258); ink(g, 5);
      g.beginPath(); g.moveTo(0, 380); g.lineTo(0, 1200); ink(g, 4); for (let i = 0; i < 4; i++) { ell(g, 0, 460 + i * 150, 10, 10); fillInk(g, '#e8c45a', 3); }
      rr(g, 120, 520, 150, 46, 6); fillInk(g, '#1d1915', 4); g.font = '700 condensed 30px Bahn'; g.textAlign = 'center'; fs(g, '#fffaf0'); g.fillText('POLICE', 195, 554);
    });
    g.beginPath(); g.moveTo(-72, 130); g.lineTo(-78, 290); g.quadraticCurveTo(0, 318, 78, 290); g.lineTo(72, 130); g.closePath(); fillInk(g, L.skin, 6);
    feat(g, 'officer head', () => head(g, L, { yaw: o.yaw ?? 0, look: o.look || [0, 0], brow: o.brow || 0, frown: o.frown || 0, blink: o.blink || 0 }));
    g.restore();
  }
  const OFFICER = { skin: D.SKIN.b[0], skinD: D.SKIN.b[1], hair: '#2a2420', shape: { crown: 1.04, cheek: 1.06, jaw: 1.18, chin: 1.2 }, nose: 'wide', ew: 40, eh: 22, ir: 16, brow: 16, browY: 46, mw: 46, crease: true,
    hairFront: D.hairCap({ height: 10, puff: 4, line: -200, side: -90 }), must: (g, L, yaw, lw, mx, my) => { const c = 0.55 + 0.45 * Math.cos(yaw); g.save(); g.translate(mx, my - 22); blob(g, [[-70 * c, 14], [-40 * c, -8], [0, -4], [40 * c, -8], [70 * c, 14], [30 * c, 22], [0, 12], [-30 * c, 22]]); fillInk(g, '#2a2420', lw * 0.7); g.restore(); },
    hat: (g, L, yaw, lw) => { const sh = Math.sin(yaw) * 20; feat(g, 'officer cap', () => { g.beginPath(); g.moveTo(-200 + sh, -150); g.bezierCurveTo(-210 + sh, -300, 210 + sh, -300, 200 + sh, -150); g.closePath(); fillInk(g, '#7a5a34', lw); rr(g, -210 + sh, -170, 420, 46, 10); fillInk(g, '#5e4426', lw); g.beginPath(); g.moveTo(-190 + sh, -128); g.quadraticCurveTo(sh, -90, 190 + sh, -128); g.lineTo(150 + sh, -110); g.quadraticCurveTo(sh, -80, -150 + sh, -110); g.closePath(); fillInk(g, '#2c2218', lw); ell(g, sh, -220, 26, 26); fillInk(g, '#e8c45a', lw * 0.7); }); } };
  // the season's thief: the maroon cap with its brim, the mole on his left cheek (screen right), a glass of chai (small)
  const MOLE = { skin: D.SKIN.b[0], skinD: D.SKIN.b[1], hair: '#1a130e', shape: { crown: 1.0, cheek: 1.0, jaw: 1.05, chin: 1.0 }, nose: 'straight', ew: 42, eh: 24, ir: 17, brow: 14, browY: 48, mw: 42, mole: [0.55, 50],
    must: (g, L, yaw, lw, mx, my) => { const c = 0.55 + 0.45 * Math.cos(yaw); g.save(); g.translate(mx, my - 24); blob(g, [[-52 * c, 10], [-30 * c, -6], [0, -2], [30 * c, -6], [52 * c, 10], [0, 8]]); fillInk(g, '#1a130e', lw * 0.7); g.restore(); },
    hat: (g, L, yaw, lw) => { const sh = Math.sin(yaw) * 22; g.beginPath(); g.moveTo(-196 + sh, -130); g.bezierCurveTo(-206 + sh, -300, 206 + sh, -300, 196 + sh, -130); g.closePath(); fillInk(g, '#7c1f2d', lw); g.beginPath(); g.moveTo(-196 + sh, -136); g.quadraticCurveTo(sh, -170, 196 + sh, -136); g.quadraticCurveTo(220 + sh * 2, -100, 150 + sh * 2, -86); g.quadraticCurveTo(sh, -112, -150 + sh * 2, -86); g.quadraticCurveTo(-220 + sh * 2, -100, -196 + sh, -136); g.closePath(); fillInk(g, '#4a111b', lw); } };
  function moleGuy(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    feat(g, 'mole guy', () => {
      const body = () => { g.beginPath(); g.moveTo(-300, 900); g.lineTo(-290, 470); g.bezierCurveTo(-290, 330, -200, 280, -100, 262); g.lineTo(100, 262); g.bezierCurveTo(200, 280, 290, 330, 290, 470); g.lineTo(300, 900); g.closePath(); };
      body(); fillInk(g, '#8a9a5e', 7);
      g.beginPath(); g.moveTo(-72, 130); g.lineTo(-78, 290); g.quadraticCurveTo(0, 318, 78, 290); g.lineTo(72, 130); g.closePath(); fillInk(g, MOLE.skin, 7);
      head(g, MOLE, { yaw: o.yaw ?? 0.35, look: [0.3, 0.2], blink: o.blink || 0, inkScale: 0.8 });
      // the glass of chai at his lips
      g.save(); g.translate(90, 160 + (o.sip || 0) * -30); rr(g, -50, -70, 100, 140, 12); fillInk(g, '#c98b4e', 7); g.restore();
    });
    g.restore();
  }

  // ------------------------------------------------------------------ the shots
  // 1 · frame 0: your face as she saw it when she spun round (the twist shows it again as her view)
  function face0(g, t, o = {}) {
    bg(g, S.pavement());
    const z = o.z ?? (1 + 0.025 * sstep(0, 1.3, t));
    g.save(); g.translate(540, 980); g.scale(z, z); g.translate(-540, -980);
    youFront(g, 520, 900, 1.08, { open: 0.48, brow: 0.9, look: [0.04, 0], breath: t * 0.4, blink: 0 });
    g.restore();
  }
  function shotFace0(g, t) {
    const TT = times();
    face0(g, t);
    // the claim, on frame 0 (on screen from the first frame; it lifts out at the cut)
    txt(g, "YOU'RE THE", 515, 386, 118, '#fffaf0', { feat: 'claim' });
    txt(g, 'ONLY WITNESS', 515, 528, 156, '#ffcc1a', { feat: 'claim', fit: 860 });
  }

  // 2 · the crime, over your shoulder
  function shotCrime(g, t) {
    const TT = times(), r = t - TT.ots;
    const drift = [3 * Math.sin(t * 0.9), 2 * Math.sin(t * 1.3)], z = 1 + 0.03 * sstep(TT.spinEnd, TT.spinEnd + 2.2, t);
    g.save(); g.translate(540 + drift[0], 900 + drift[1]); g.scale(z, z); g.translate(-540, -900);
    bg(g, S.road());
    // the bus: in from the right, stops, the rear door opens, he boards, it shuts, the bus pulls away to the left
    const busX = (() => {
      const stop = -620;
      if (t < TT.busStop) { const u = clamp((t - TT.busIn) / (TT.busStop - TT.busIn)); return stop + 1500 * Math.pow(1 - u, 2.2); }
      if (t < TT.busGo) return stop;
      const d = t - TT.busGo; return stop - 0.5 * 620 * d * d;
    })();
    const doors = t < TT.doorsShut ? sstep(TT.doorsOpen, TT.doorsOpen + 0.3, t) : 1 - sstep(TT.doorsShut, TT.doorsShut + 0.2, t);
    const thiefInBus = t >= TT.inside;
    const faces = thiefInBus ? [{ x: 1230, L: CAST.thief, shirt: DENIM.body, bag: true, look: [0.5, 0], yaw: 0.35, smile: 0.45 * sstep(TT.doorsShut, TT.doorsShut + 0.3, t), feat: 'thief at the door', clip: 'door' }] : [];
    D.bus(g, busX, 1150, 1.15, { doors, faces, doorFaces: true });
    S.stopSign(g, 930, 760, 0.62);
    // the woman at the kerb: her back, the bag; the spin; her stare
    const spin = sstep(TT.spin, TT.spinEnd, t), yaw = Math.PI + Math.PI * spin;
    const grab = sstep(TT.spinEnd - 0.1, TT.spinEnd + 0.25, t), jolt = t >= TT.lift ? 10 * Math.exp(-(t - TT.lift) * 9) * Math.sin((t - TT.lift) * 40) : 0;
    // him: in from the left toward you, a look into the lens, then the bag, and behind her to the bus door
    const thiefNow = () => {
      if (!(t >= TT.thIn && !thiefInBus) || window.__COVER) return;
      const walk = (a) => Math.sin(a * TAU * 1.7) * 10;
      let x, y, s, o;
      if (t < TT.reach) {
        const u = clamp((t - TT.thIn) / (TT.reach - TT.thIn));
        x = lerp(30, 220, outq(u)); y = lerp(560, 640, u); s = lerp(0.52, 0.72, outq(u));
        const lookK = sstep(TT.look - 0.15, TT.look + 0.15, t) * (1 - sstep(TT.lookEnd, TT.lookEnd + 0.2, t));
        o = { yaw: lerp(0.95, 0.06, lookK), look: [lerp(0.5, 0.0, lookK), 0], bob: walk(t) * (1 - lookK * 0.6), hand: [330, 960], farHand: [-340 + 40 * Math.sin(t * 10), 940] };
      } else {
        x = key(t, [[TT.reach, 220], [TT.lift, 236], [TT.lift + 0.10, 400], [TT.lift + 0.24, 740], [TT.inside, 800]]); y = key(t, [[TT.reach, 640], [TT.lift, 600], [TT.lift + 0.10, 610], [TT.lift + 0.24, 560], [TT.inside, 520]]);
        s = key(t, [[TT.reach, 0.72], [TT.lift, 0.56], [TT.lift + 0.12, 0.45], [TT.inside, 0.45]]);
        const reachK = sstep(TT.reach, TT.lift, t), lifted = t >= TT.lift;
        // her bag hangs at her left hip (screen left from behind): his hand goes to the strap there
        const up = sstep(TT.lift, TT.lift + 0.18, t);
        o = { back: true, yaw: Math.PI - 0.3, bob: walk(t) * 0.6, bag: lifted ? 1 : 0, bagFar: true, farPose: 'grip', hand: [-320, 960],
          farHand: lifted ? [lerp(340, 180, up), lerp(700, 600, up) + 220 * sstep(TT.lift + 0.18, TT.board + 0.2, t)] : [lerp(320, 340, reachK), lerp(960, 720, reachK)] };
      }
      thief(g, x, y, s, o);
    };
    const behind = t >= TT.lift + 0.05;
    if (behind) thiefNow();
    const blinkHer = Math.max(0, 1 - Math.abs(t - (TT.spinEnd + 1.45)) / 0.07);
    D.her(g, 560 + jolt, 600, 0.45, { yaw, bag: t < TT.lift ? 1 : 0, grab, breath: t * 0.3, open: spin > 0.6 ? 0.42 : 0, brow: spin > 0.6 ? 0.9 : 0, frown: spin > 0.8 ? 0.4 : 0, look: [0, 0.05], blink: blinkHer });
    if (!behind) thiefNow();
    g.restore();
    // you, over the shoulder (outside the drift, close to the lens), your arm up to point at the bus once she has turned
    const point = sstep(TT.point, TT.point + 0.4, t) * (1 - sstep(TT.busGo + 0.85, TT.busGo + 1.45, t));
    const doorX = busX + 1230 * 1.15;                                     // the bus door's glass, where he stands
    youBack(g, 170, 1330, 1.05, { breath: t * 0.35, point, aim: [clamp((doorX - 170) / 1.05, -220, 840), -610] });
    if (window.__COVER) { txt(g, "YOU'RE THE", 515, 386, 118, '#fffaf0', { feat: 'claim' }); txt(g, 'ONLY WITNESS', 515, 528, 156, '#ffcc1a', { feat: 'claim', fit: 860 }); }
  }

  // 3 · the lineup
  const MINE = ['f1', 'thief', 'f3', 'f4', 'f5', 'f6'];
  const CARD = { w: 278, h: 380, x0: 84, y0: 600, gx: 12, gy: 18 };
  const cardXY = (i) => [CARD.x0 + (i % 3) * (CARD.w + CARD.gx), CARD.y0 + Math.floor(i / 3) * (CARD.h + CARD.gy)];
  function lineup(g, t, keys, o = {}) {
    keys.forEach((k, i) => {
      const [x, y] = cardXY(i), pop = o.pop != null ? clamp(hit(t, o.pop + i * 0.05, 'snappy')) : 1;
      if (pop <= 0.001) return;
      const bl = 0, glance = 0;                                            // still photographs: no blinks, no sideways eyes
      g.save(); const cx = x + CARD.w / 2, cy = y + CARD.h / 2; g.translate(cx, cy); g.scale(lerp(0.6, 1, pop), lerp(0.6, 1, pop)); g.translate(-cx, -cy);
      ga(g, clamp(pop * 3));
      mugshot(g, CAST[k], x, y, CARD.w, CARD.h, i + 1, { s: 0.66, dy: 18, blink: bl, look: [glance, 0], feat: `card ${i + 1} face`, frown: 0.12 });
      g.restore();
    });
  }
  function ring(g, t, t0, t1, x, y, rad) {
    const left = clamp(1 - (t - t0) / (t1 - t0));
    feat(g, 'ring', () => {
      g.save(); g.lineCap = 'round';
      ell(g, x, y, rad, rad); ss(g, 'rgba(29,25,21,0.18)'); g.lineWidth = 22; g.stroke();
      if (left > 0.002) { g.beginPath(); g.arc(x, y, rad, -Math.PI / 2, -Math.PI / 2 + TAU * left); ss(g, left < 0.3 ? '#e2412f' : '#1d1915'); g.lineWidth = 22; g.stroke(); }
      g.restore();
    });
  }
  function shotLineup(g, t) {
    const TT = times();
    fs(g, '#f3ecdd'); g.fillRect(0, 0, W, H);
    const zl = 1 + 0.012 * sstep(TT.lineup, TT.desk, t);                // one slow push; the right column's edge stays inside 950
    g.save(); g.translate(505, 980); g.scale(zl, zl); g.translate(-505, -980);
    lineup(g, t, MINE, { pop: TT.lineup + 0.02, stare: true });
    g.restore();
    txt(g, 'WHO TOOK HER BAG?', 84, 470, 96, '#1d1915', { align: 'left', stroke: false, feat: 'header' });
    if (t >= TT.ring0 - 0.2 && t < TT.v05) ring(g, t, TT.ring0, TT.ring1, 878, 436, 50);
    if (t >= TT.whoever - 0.05) txt(g, 'WHOEVER YOU PICK GOES TO PRISON.', 515, 1468, 66, '#e2412f', { stroke: false, fit: 860, a: clamp((t - TT.whoever + 0.05) * 8), feat: 'whoever you' });
  }

  // 4 · she picks: at the desk, her finger on photo 4, then in on your face
  const HERS = ['h1', 'h2', 'h3', 'you', 'h5', 'h6'];
  function shotDesk(g, t) {
    const TT = times();
    if (t < TT.four - 0.25) {
      // her at the desk, looking down at the six photos; the season's thief on a bench at the back (small, soft)
      bg(g, S.station());
      if (!D.MASK.on) { g.save(); g.filter = 'blur(2.5px)'; moleGuy(g, 150, 930, 0.2, { sip: 0.5 + 0.5 * Math.sin(t * 0.8) }); g.restore(); } else moleGuy(g, 150, 930, 0.2, {});
      D.her(g, 560, 720, 0.86, { yaw: TAU, bag: 0, legs: false, look: [0, 1], blink: 0.42, frown: 0.4, brow: -0.2, breath: t * 0.3 });
      fs(g, '#a8733f'); g.fillRect(0, 1300, W, 620); ss(g, INK); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 1300); g.lineTo(W, 1300); g.stroke();
      // the photos on the desk, seen low and in perspective
      for (let i = 0; i < 6; i++) { const col = i % 3, row = Math.floor(i / 3), x = 230 + col * 210 + row * 0, y = 1350 + row * 90;
        feat(g, `desk photo ${i + 1}`, () => { g.save(); g.translate(x, y); g.transform(1, 0, -0.18 + col * 0.18, 0.42, 0, 0); rr(g, -80, 0, 160, 210, 6); fillInk(g, '#f2efe6', 4); g.restore(); }); }
      return;
    }
    // the desk from above: six photos; her hand comes down on 4; then the lens pushes in on your face
    const push = sstep(TT.never - 0.1, TT.never + 1.0, t);
    const [x4, y4] = cardXY(3), cx = x4 + CARD.w / 2, cy = y4 + CARD.h * 0.47;
    const e = ease(push), z = lerp(1, 2.55, e);
    g.save(); g.translate(lerp(cx, 540, e), lerp(cy, 900, e)); g.scale(z, z); g.translate(-cx, -cy);
    fs(g, '#b07a4a'); g.fillRect(-200, -200, W + 400, H + 400);
    if (!D.MASK.on) { ss(g, 'rgba(60,30,10,0.25)'); g.lineWidth = 4; for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(-200, i * 80 - 100); g.bezierCurveTo(300, i * 80 - 70, 700, i * 80 - 130, 1300, i * 80 - 90); g.stroke(); } }
    lineup(g, t, HERS, { stare: true });
    // her right hand, down from the top of the frame onto photo 4
    const land_ = clamp((t - (TT.four - 0.3)) / 0.32), lift = sstep(TT.never + 0.25, TT.never + 0.7, t);
    if (lift < 1) {
      const hx = cx + 30, hy = lerp(-200, y4 + 90, outq(land_)) - 500 * lift;
      feat(g, 'her hand', () => arm(g, [hx + 220, hy - 1450], [hx, hy], { a: 760, b: 740, bend: -1, sleeve: D.KURTA.body, skin: CAST.her.skin, cuff: 0.86, pose: 'point', handSize: 1.3, twist: 0 }));
    }
    g.restore();
    if (t >= TT.four - 0.05 && t < TT.never) land(g, t, TT.four, 'NUMBER FOUR.', 515, 420, 120, '#fffaf0', { feat: 'number four' });
  }
  // the close on photo 4: "That's you."
  function shotYou4(g, t) {
    const TT = times(), [x4, y4] = cardXY(3), cx = x4 + CARD.w / 2, cy = y4 + CARD.h * 0.47;
    g.save(); g.translate(540, 900); g.scale(2.55, 2.55); g.translate(-cx, -cy);
    fs(g, '#b07a4a'); g.fillRect(-200, -200, W + 400, H + 400);
    lineup(g, t, HERS, { stare: true });
    g.restore();
  }

  // 5 · her side of the bus stop: what she saw. Him for a blink (his blue back at the bus door, her bag in his hand,
  // from "him"), then her spin whips the street away on "blink" and lands on you, held for "and you for three whole seconds"
  function shotSpin(g, t) {
    const TT = times();
    const w0 = TT.whip, w1 = w0 + 0.42;
    const u = sstep(w0, w1, t);
    if (u < 1) {
      const off = u * W;
      g.save(); g.translate(off, 0); bg(g, S.road());
      D.bus(g, -700, 1150, 1.15, { doors: 1 });
      if (u < 0.3) thief(g, 722, 520, 0.46, { back: true, yaw: Math.PI - 0.3, bag: 1, bagFar: true, farPose: 'grip', farHand: [250, 820], hand: [-320, 960] });
      land(g, t, TT.spinShot + 0.03, 'HIM: A BLINK', 515, 440, 124, '#fffaf0', { feat: 'a blink', fit: 800 });
      g.restore();
      g.save(); g.translate(off - W, 0); face0(g, t, { z: 1.0 }); g.restore();
      if (u > 0.06 && u < 0.94 && !D.MASK.on) { const r = mulberry32(Math.round(t * 30)); g.fillStyle = 'rgba(255,255,255,0.22)'; for (let i = 0; i < 14; i++) { const y = r() * H; g.fillRect(0, y, W, 6 + r() * 30); } }
    } else face0(g, t, { z: 1 + 0.03 * sstep(w1, w1 + 2.0, t) });
    if (t >= TT.three - 0.05) land(g, t, TT.three, 'YOU: 3 WHOLE SECONDS', 515, 440, 120, '#ffcc1a', { feat: 'three seconds', fit: 800 });
  }
  // her memory: the man she glimpsed, his blue back, and your face on him
  function shotMemory(g, t) {
    const TT = times(), u = sstep(TT.memory + 0.5, TT.memory + 1.6, t);
    fs(g, '#e8eef2'); g.fillRect(0, 0, W, H);
    if (!D.MASK.on) { g.fillStyle = 'rgba(80,110,140,0.14)'; for (let i = 0; i < 6; i++) { ell(g, 540, 900, 900 - i * 120, 1100 - i * 140); g.fill(); } }
    // him from the front, his face swapped for yours (the beanie and all) as she remembers it
    const zm = 1 + 0.08 * sstep(TT.memory, TT.bars, t);
    g.save(); g.translate(540, 700); g.scale(zm, zm);
    const s = 0.9;
    thief(g, 0, 0, s, { yaw: 0, look: [0, 0], hand: [150, 540], bend: 1, bag: 1, bagHeld: true, pose: 'grip', blank: true });
    // your face lands on his shoulders
    if (u > 0) {
      g.save(); g.scale(s, s); ga(g, clamp(u * 1.5));
      g.translate(0, lerp(-120, 0, outq(u)));
      fs(g, CAST.you.skin); g.beginPath(); g.moveTo(-72, 120); g.lineTo(-78, 290); g.quadraticCurveTo(0, 318, 78, 290); g.lineTo(72, 120); g.closePath(); g.fill();
      feat(g, 'you head', () => head(g, CAST.you, { open: 0.0, brow: 0.2, look: [0, 0] }));
      g.restore();
    }
    g.restore();
  }
  // 6 · the bars over photo 4
  function bars(g, k) {
    if (k <= 0) return;
    feat(g, 'bars', () => {
      g.save(); g.translate(0, lerp(-H, 0, k));
      for (let i = 0; i < 8; i++) { const x = 40 + i * 140; rr(g, x - 22, -40, 44, H + 80, 10); fillInk(g, '#3b3f46', 5); if (D.soft(g, 'rgba(255,255,255,0.25)')) g.fillRect(x - 12, -40, 8, H + 80); }
      for (const y of [300, 1580]) { rr(g, -10, y - 26, W + 20, 52, 8); fillInk(g, '#3b3f46', 5); }
      g.restore();
    });
  }
  function shotBars(g, t) {
    const TT = times();
    shotYou4(g, t);
    const k = clamp(hit(t, TT.bars + 0.06, 'heavy'));
    if (!D.MASK.on && k > 0) { g.fillStyle = `rgba(10,10,12,${0.3 * k})`; g.fillRect(0, 0, W, H); }
    bars(g, k);
    if (t >= wt('v10', 'whoever') - 0.05) land(g, t, wt('v10', 'whoever'), 'WHOEVER SHE PICKS', 515, 420, 118, '#fffaf0', { feat: 'whoever she', fit: 800 });
    if (t >= wt('v10', 'goes') - 0.05) land(g, t, wt('v10', 'goes'), 'GOES TO PRISON.', 515, 1490, 118, '#e2412f', { feat: 'whoever she', fit: 800 });
  }
  // 7 · across the desk: you, the officer, her. "Blue. Just like yours." You're number four.
  function shotTable(g, t) {
    const TT = times();
    bg(g, S.station());
    const blue = sstep(TT.blue - 0.15, TT.blue + 0.25, t);
    officer(g, 540, 700, 0.5, { yaw: lerp(-0.2, -0.45, blue), look: [lerp(-0.4, -0.3, blue), lerp(0, 0.7, blue)], frown: 0.3, blink: ((t + 0.7) % 2.9) < 0.11 ? 1 : 0 });
    youFront(g, 230, 860, 0.62, { yaw: 0.45, look: [0.4, 0], open: t < TT.blue ? 0.35 + 0.2 * Math.sin(t * 9) : 0.15, brow: 0.6, cup: false, breath: t * 0.4 });
    D.her(g, 800, 740, 0.52, { yaw: TAU - 0.55, bag: 0, legs: false, look: [-0.5, lerp(0, 0.5, blue)], frown: 0.5, brow: -0.2, point: blue, pointAt: [-900, 600], breath: t * 0.3 });
    fs(g, '#a8733f'); g.fillRect(0, 1360, W, 560); ss(g, INK); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 1360); g.lineTo(W, 1360); g.stroke();
    if (t >= TT.blue - 0.05 && t < at('w11e') - 0.05) land(g, t, TT.blue, 'BLUE.', 515, 1490, 120, '#fffaf0', { feat: 'blue' });
    if (t >= at('w11e') - 0.05 && t < TT.v11c) land(g, t, at('w11e'), 'BLUE. JUST LIKE YOURS.', 515, 1490, 120, '#fffaf0', { feat: 'blue', fit: 800 });
  }
  // 7b · "You're number four": you against the lineup's height chart, the board at your chest; the flash on "four"
  function shotMug(g, t) {
    const TT = times(), four = wt('v11c', 'four');
    fs(g, '#eef0ea'); g.fillRect(0, 0, W, H);
    ss(g, 'rgba(29,25,21,0.28)'); g.lineWidth = 4; for (let k = 1; k < 14; k++) { const yy = 200 + k * 110; g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); }
    const z = 1 + 0.035 * sstep(TT.mug, TT.mug + 2.0, t);
    g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
    const up = clamp(hit(t, TT.mug + 0.05, 'default'));
    youFront(g, 515, 820, 0.98, { look: [0, 0], open: 0, frown: 0.25, brow: 0.15, cup: false, board: 1, boardY: 560, boardHands: true, breath: t * 0.35, blink: Math.max(0, 1 - Math.abs(t - (TT.mug + 1.2)) / 0.07) });
    g.restore();
    // the flash, on "four"
    if (!D.MASK.on && t >= four - 0.05) { const f = Math.exp(-(t - four + 0.05) * 9); g.fillStyle = `rgba(255,255,255,${0.85 * f})`; g.fillRect(0, 0, W, H); }
  }

  // 8 · Herman Atkins: a photo lineup of six empty outlines in the film's own cards (no likeness), one picked; the wanted
  // poster she'd seen, from another case; twelve years. In the order the words come.
  function outlineCard(g, x, y, w, h, n, ringed, k) {
    g.save(); ga(g, k);
    feat(g, `atkins card ${n}`, () => {
      rr(g, x, y, w, h, 10); fs(g, '#2a2e35'); g.fill(); ink(g, 5);
      const cx = x + w / 2, cy = y + h * 0.44;
      ell(g, cx, cy, w * 0.24, w * 0.3); ss(g, '#8a95a3'); g.lineWidth = 6; g.setLineDash([14, 10]); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.moveTo(cx - w * 0.38, y + h); g.quadraticCurveTo(cx, y + h * 0.66, cx + w * 0.38, y + h); g.stroke();
      rr(g, x + 12, y + h - 70, 58, 58, 8); fs(g, '#0d0f12'); g.fill(); g.font = '700 condensed 50px Bahn'; g.textAlign = 'center'; fs(g, '#e9e2cf'); g.fillText(String(n), x + 41, y + h - 24);
      if (ringed) { ell(g, cx, cy + 10, w * 0.44, h * 0.46); ss(g, '#e2412f'); g.lineWidth = 10; g.stroke(); }
    });
    g.restore();
  }
  function shotAtkins(g, t) {
    const TT = times(), picked = wt('v12b', 'picked'), poster = wt('v12b', 'poster'), years = en('v12c');
    fs(g, '#121418'); g.fillRect(0, 0, W, H);
    const z = 1 + 0.05 * sstep(TT.atkins, TT.twelve + 1.5, t);
    g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
    txt(g, 'HERMAN ATKINS', 515, 400, 120, '#fffaf0', { stroke: false, feat: 'atkins name' });
    txt(g, 'CALIFORNIA, 1986', 515, 480, 58, '#a9b1ba', { stroke: false, feat: 'atkins place' });
    const p = sstep(poster - 0.15, poster + 0.25, t), ty = sstep(TT.twelve - 0.2, TT.twelve + 0.2, t);
    if (ty < 1) {
      // the photo lineup: six cards, appearing from "It's happened for real", one ringed on "picked"
      for (let i = 0; i < 6; i++) {
        const k = sstep(TT.atkins + 0.35 + i * 0.07, TT.atkins + 0.6 + i * 0.07, t) * (1 - ty);
        if (k <= 0.01) continue;
        const cw = 250, ch = 320, x = 100 + (i % 3) * (cw + 30), y = 600 + Math.floor(i / 3) * (ch + 30);
        outlineCard(g, x, y, cw, ch, i + 1, i === 2 && t >= picked + 0.2, k * (i === 2 ? 1 : 1 - 0.6 * p));
      }
      // the wanted poster she had seen, from another case, over the lineup
      if (p > 0) {
        g.save(); ga(g, p * (1 - ty)); g.translate(300, lerp(1150, 1060, outq(p))); g.rotate(-0.05); g.scale(0.7, 0.7);
        feat(g, 'poster', () => {
          rr(g, -230, -320, 460, 560, 6); fillInk(g, '#efe6cf', 7);
          g.font = '700 condensed 110px Bahn'; g.textAlign = 'center'; fs(g, '#1d1915'); g.fillText('WANTED', 0, -205);
          ell(g, 0, -30, 104, 126); ss(g, '#1d1915'); g.lineWidth = 7; g.setLineDash([16, 12]); g.stroke(); g.setLineDash([]);
          g.beginPath(); g.moveTo(-150, 220); g.quadraticCurveTo(0, 86, 150, 220); g.stroke();
        });
        g.restore();
        // the face she knew from the poster, to the face she picked
        const ar = sstep(poster + 0.25, poster + 0.6, t) * (1 - ty);
        if (ar > 0.01) { g.save(); ga(g, ar); feat(g, 'poster arrow', () => {
          const x0 = 390, y0 = 1010, x1 = 760, y1 = 800, cx = 640, cy = 1010;
          g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, lerp(x0, x1, ar), lerp(y0, y1, ar)); ss(g, '#e2412f'); g.lineWidth = 10; g.lineCap = 'round'; g.setLineDash([22, 16]); g.stroke(); g.setLineDash([]);
          if (ar > 0.95) { g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y1 - cy, x1 - cx)); g.beginPath(); g.moveTo(10, 0); g.lineTo(-30, -22); g.lineTo(-30, 22); g.closePath(); fs(g, '#e2412f'); g.fill(); g.restore(); }
        }); g.restore(); }
      }
    }
    if (ty > 0) {
      g.save(); ga(g, ty);
      // twelve marks, drawn in the gap after "years"
      feat(g, 'tally', () => { ss(g, '#e9e2cf'); g.lineWidth = 12; g.lineCap = 'round'; const n = Math.round(clamp((t - years) / 0.5) * 12);
        for (let m = 0; m < n; m++) { const gi = Math.floor(m / 5), k = m % 5, gx = 250 + gi * 220; g.beginPath(); if (k < 4) { g.moveTo(gx + k * 36, 760); g.lineTo(gx + k * 36, 980); } else { g.moveTo(gx - 22, 940); g.lineTo(gx + 132, 800); } g.stroke(); } });
      txt(g, '12 YEARS', 515, 1220, 160, '#ffcc1a', { stroke: false, feat: 'twelve years' });
      txt(g, 'CLEARED BY DNA', 515, 1330, 72, '#e9e2cf', { stroke: false, feat: 'cleared' });
      g.restore();
    }
    g.restore();
  }
  // 9 · her, sure
  function shotSure(g, t) {
    const TT = times();
    bg(g, S.station());
    const z = 1 + 0.04 * sstep(TT.sure, TT.sure + 1.6, t);
    g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
    D.her(g, 540, 820, 1.55, { yaw: TAU, bag: 0, legs: false, look: [0, 0], frown: 0.62, brow: -0.45, breath: t * 0.3 });
    g.restore();
  }
  // 10 · the last picture: your six again. Which one was he?
  function shotLast(g, t) {
    const TT = times();
    fs(g, '#f3ecdd'); g.fillRect(0, 0, W, H);
    lineup(g, t, MINE, { stare: true });
    if (t >= TT.which - 0.05) land(g, t, TT.which, 'WHICH ONE WAS HE?', 515, 440, 112, '#1d1915', { stroke: false, feat: 'which one', fit: 860 });
  }

  // ================================================================ the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S_) { S_.g = canvas(root); },
    run(t, b, S_) {
      const g = S_.g, TT = times();
      K.clear(g); g.save();
      if (t < TT.ots) shotFace0(g, t);
      else if (t < TT.lineup) shotCrime(g, t);
      else if (t < TT.desk) shotLineup(g, t);
      else if (t < TT.v08 - 0.05) shotDesk(g, t);
      else if (t < TT.spinShot) shotYou4(g, t);
      else if (t < TT.memory) shotSpin(g, t);
      else if (t < TT.bars) shotMemory(g, t);
      else if (t < TT.table) shotBars(g, t);
      else if (t < TT.mug) shotTable(g, t);
      else if (t < TT.atkins) shotMug(g, t);
      else if (t < TT.sure) shotAtkins(g, t);
      else if (t < TT.last) shotSure(g, t);
      else shotLast(g, t);
      g.restore();
    },
  });
  window.FILM60 = { times, shots: () => {
    const TT = times();
    return [['face0', 0, TT.ots], ['crime', TT.ots, TT.lineup], ['lineup', TT.lineup, TT.desk], ['desk', TT.desk, TT.v08 - 0.05], ['you4', TT.v08 - 0.05, TT.spinShot],
      ['spin', TT.spinShot, TT.memory], ['memory', TT.memory, TT.bars], ['bars', TT.bars, TT.table], ['table', TT.table, TT.mug], ['mug', TT.mug, TT.atkins], ['atkins', TT.atkins, TT.sure],
      ['sure', TT.sure, TT.last], ['last', TT.last, TT.end]].map(([id, a, to]) => ({ id, a, to }));
  } };

  window.UI.endcard();
  window.UI.grain(0.06);
  C.start();
})();
