// Reel 64 Who Started It?: the picture (docs/script.md). Every event hangs off the placed voice (film/timing.js,
// written by place_vo.py). Two "videos" are drawn as functions of their own recording time u, each into its own
// full frame: yours, from right behind the man in blue (renderYours), and hers, side on from across the road
// (renderSide). The shots show them full screen, pause them, put them in a phone or in a corner, and replay them.
// The phones' interface is drawn over the videos, clean. Every frame is a pure function of t.
(() => {
  const { scene, canvas, clamp, lerp, noise1 } = C;
  const K = window.KIT, U = window.UI, M = window.Motion, D = window.D64;
  const { ell, rr, poly, blob, ink, fillInk, shade, line, mixHex, hand } = D;
  const TAU = Math.PI * 2;
  C.fonts = ['700 60px Bahn', '600 44px Bahn', '600 42px Mono'];
  const T = window.T64 || { lines: {}, marks: {} };
  const Ln = (id) => T.lines[id] || [0, 0];
  const Mk = (id) => T.marks[id] ?? 0;
  const W = 1080, H = 1920;
  const ramp = (t, a, b) => clamp((t - a) / (b - a));
  const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  // a value along keys [[t, v], ...]: minimum-jerk moves between them
  function key(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t < keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; const u = (t - t0) / (t1 - t0); return v0 + (v1 - v0) * (u * u * u * (10 - 15 * u + 6 * u * u)); }
    }
    return keys[keys.length - 1][1];
  }
  const keyP = (t, keys) => [key(t, keys.map(([a, p]) => [a, p[0]])), key(t, keys.map(([a, p]) => [a, p[1]]))];
  const bump = (t, a, b, c) => (t < a || t > c ? 0 : t < b ? sm((t - a) / (b - a)) : 1 - sm((t - b) / (c - b)));
  // 0 before a, up by b, held to c, down by d
  const hold = (t, a, b, c, d) => (t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : 1 - sm((t - c) / (d - c)));

  // ------------------------------------------------------------------ the clock (seconds)
  const E = {};
  E.n01 = Ln('n01'); E.y01 = Ln('y01'); E.b01 = Ln('b01'); E.y02 = Ln('y02');
  E.elbow = Mk('elbow');                                  // the elbow lands
  E.fight = Mk('fight');
  E.jab = E.fight + 0.16; E.shove = E.fight + 0.62; E.lurch = E.shove + 0.06; E.whip = E.shove + 0.42; E.sat = E.whip + 0.5;
  E.recStop = Mk('fight_end') - 0.2;                      // REC stops: your video's last frame
  E.o01 = Ln('o01'); E.pick = Mk('pick'); E.pickEnd = Mk('pick_end');
  E.o02 = Ln('o02'); E.y01p = Ln('y01p'); E.watchEnd = Mk('watch_end');
  E.y03 = Ln('y03'); E.o03 = Ln('o03'); E.n02 = Ln('n02');
  E.her = E.o03[1] + 0.18;
  E.hervid = Mk('hervid'); E.hervidEnd = Mk('hervid_end');
  E.n03 = Ln('n03'); E.b02 = Ln('b02'); E.n04 = Ln('n04'); E.n05 = Ln('n05');
  E.busEnd = Mk('hervid_end') + 2.5;
  E.lie = E.b02[0] - 0.3; E.car = E.n04[0] - 0.25; E.box = E.n04[0] + 2.9; E.last = E.n05[0] - 0.25;
  const ARMBEND = 1;                                       // yellow's left arm in your video: the elbow bends outward
  const HER_OFF = 5;                                       // her timer = yours + 5: she was filming first
  // the replay at the end: your video's time u for film time t (from 3.6 s; slows round the elbow; then holds)
  const RP0 = E.last + 0.12, RPslow = RP0 + 0.9, RPu0 = E.elbow - 1.15, RPuS = RPu0 + 0.9, RPuF = E.elbow - 0.02, RPk = 0.2;   // keep cues.py and score.py in step
  const RPfreeze = RPslow + (RPuF - RPuS) / RPk;
  const replayU = (t) => (t < RPslow ? RPu0 + (t - RP0) : t < RPfreeze ? RPuS + (t - RPslow) * RPk : RPuF);
  E.ring = RPfreeze - 0.35;
  // the elbow's point: how far it shows past his back (0..1), as a function of your video's time
  const elbowOut = (u) => hold(u, E.elbow - 0.1, E.elbow - 0.04, E.elbow + 0.06, E.elbow + 0.13);

  // ------------------------------------------------------------------ the cast's other faces
  const HER = Object.assign({ seed: 61, hair: '#1b1411', iris: '#2b190f', brow: 10, ew: 33, eh: 20, mw: 38, jaw: 0.92, cheek: 0.95, lash: true }, D.SKIN.her, { coat: '#2f8a86', coatD: '#226663', coatL: '#4fb0aa' });
  HER.hairSideBehind = (g, L, lw, seed) => { blob(g, D.jit([[-150, -40], [-200, 40], [-236, 170], [-214, 250], [-170, 210], [-150, 120], [-120, 40]], seed + 4)); fillInk(g, L.hair, lw); };
  HER.hairSide = (g, L, lw, seed) => { blob(g, D.jit([[104, -168], [40, -228], [-60, -238], [-150, -186], [-190, -80], [-176, 30], [-120, 52], [-104, -40], [-60, -120], [10, -150], [70, -140]], seed + 5)); fillInk(g, L.hair, lw); };
  const YOU = Object.assign({ seed: 71, hair: '#231a15', iris: '#2b190f', brow: 11 }, D.SKIN.you, { coat: '#8b9096', coatD: '#6c7178', coatL: '#a9aeb4', pants: '#3a3f47', shoe: '#2b2522' }, D.hairFade('#231a15', '#3b302a'));
  const YELLOW = Object.assign({}, D.YELLOW, { pants: '#a08a68', shoe: '#5a3b2a', toggles: true });
  const BLUE = Object.assign({}, D.BLUE, { pants: '#26282c', shoe: '#e9e6df' });
  const OFFICER = D.OFFICER;
  const THIEF = Object.assign({ seed: 81, hair: '#1a1410', iris: '#2b190f', brow: 12, ew: 32, eh: 18, mw: 40, mole: [0.6, 72] }, { skin: '#a8714b', skinD: '#86553a' });
  THIEF.cap = (g, L, yaw, lw, seed) => {                                 // the maroon cap, brim and all
    const s = Math.sin(yaw);
    blob(g, D.jit([[-160, -120], [-150, -220], [-70, -270], [60, -272], [150, -224], [162, -120], [0, -112]], seed).map(([x, y]) => [x + s * 26, y])); fillInk(g, '#7a1f2b', lw);
    blob(g, [[-150, -128], [150, -128], [196, -96], [60, -78], [-60, -78], [-176, -96]].map(([x, y]) => [x + s * 46, y])); fillInk(g, '#5e1620', lw);
  };
  const CROWD = [
    { L: Object.assign({ seed: 91, hair: '#9a948c', brow: 9, mw: 38, lash: true }, { skin: '#c99a76', skinD: '#a77b5a' }, D.hairWavy('#9a948c', '#6f6a63')), shirt: '#8e6fa8' },
    { L: Object.assign({ seed: 92, hair: '#1c1512', brow: 11, mw: 42 }, { skin: '#7b4f36', skinD: '#5f3b28' }, D.hairFade('#1c1512', '#3a2d25')), shirt: '#4e7f52' },
    { L: Object.assign({ seed: 93, hair: '#2a201a', brow: 12, mw: 44 }, { skin: '#d2a07e', skinD: '#b0815f' }, D.hairFade('#2a201a', '#4a3b31')), shirt: '#8a7a55' },
    { L: Object.assign({ seed: 94, hair: '#3a2a22', brow: 10, mw: 38, lash: true }, { skin: '#a5694a', skinD: '#844f35' }, D.hairWavy('#3a2a22', '#5a463a')), shirt: '#c45a4a' },
  ];
  function bystander(g, c, o = {}) {
    g.save(); g.scale(o.s ?? 0.3, o.s ?? 0.3);
    blob(g, [[-260, 1300], [-250, 420], [-190, 300], [-80, 262], [80, 262], [190, 300], [250, 420], [260, 1300]]); fillInk(g, c.shirt, 9);
    D.headFront(g, c.L, { yaw: o.yaw ?? 0, look: o.look || [0, 0], lw: 9, mouth: o.mouth, raise: o.raise ?? 0, blink: o.blink ?? 0 });
    g.restore();
  }

  // ------------------------------------------------------------------ layers (offscreen, cleared and redrawn every frame)
  const layers = {};
  function layer(name) {
    if (!layers[name]) { const c = document.createElement('canvas'); c.width = W; c.height = H; layers[name] = c.getContext('2d'); }
    const g = layers[name]; K.clear(g); return g;
  }
  function blit(g, src, blur = 0, alpha = 1) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; if (blur > 0) g.filter = `blur(${blur}px)`;
    g.drawImage(src.canvas, 0, 0); g.restore();
  }
  const HX = noise1(301), HY = noise1(302), HR = noise1(303), JX = noise1(304), JY = noise1(305);
  function handheld(u, amp = 1) {
    return { x: (HX(u * 0.45) * 14 + JX(u * 2.1) * 2.5) * amp, y: (HY(u * 0.4 + 7) * 12 + JY(u * 2.3) * 2.5 + Math.sin(u * 1.6) * 3) * amp, r: HR(u * 0.3) * 0.012 * amp };
  }
  function applyCam(g, c) {
    g.translate(540 + (c.x || 0), 960 + (c.y || 0)); g.rotate(c.r || 0); g.scale(c.s || 1, c.s || 1); g.translate(-540 + (c.px || 0), -960 + (c.py || 0));
  }

  // ------------------------------------------------------------------ your video: the street behind them
  function streetYours(g) {
    const sky = g.createLinearGradient(0, 0, 0, 900); sky.addColorStop(0, '#dde7ea'); sky.addColorStop(1, '#f3efe4'); g.fillStyle = sky; g.fillRect(-400, -400, 1900, 1500);
    // shops along your side, behind the queue
    g.fillStyle = '#c98f62'; g.fillRect(-300, 160, 520, 920); g.fillStyle = '#a8704a'; g.fillRect(-300, 520, 520, 40);
    g.fillStyle = '#e9d9b8'; for (let i = 0; i < 3; i++) g.fillRect(-260 + i * 170, 290, 110, 170);
    g.fillStyle = '#8fb0a6'; g.fillRect(-300, 600, 520, 440);
    g.fillStyle = '#d9c9a6'; g.fillRect(220, 100, 430, 980); g.fillStyle = '#c1ac84'; for (let i = 0; i < 4; i++) g.fillRect(250 + i * 98, 170, 66, 130);
    g.fillStyle = '#b5a07a'; g.fillRect(220, 560, 430, 30);
    // the road, and the far side across it: a café, and her bus stop up the street, between the two men's heads
    g.fillStyle = '#625e5a'; poly(g, [[560, 800], [1500, 820], [1500, 1400], [690, 1400]]); g.fill();
    g.fillStyle = '#e8e2d6'; g.fillRect(780, 560, 740, 250);
    g.fillStyle = '#c4533b'; for (let i = 0; i < 8; i++) g.fillRect(780 + i * 70, 530, 35, 64); g.fillStyle = '#efe5cf'; for (let i = 0; i < 8; i++) g.fillRect(815 + i * 70, 530, 35, 64);
    g.fillStyle = '#3a4a52'; g.fillRect(800, 640, 190, 160);
    g.fillStyle = '#ddd3c2'; g.fillRect(440, 600, 360, 200);
    g.fillStyle = 'rgba(178,212,210,0.6)'; g.fillRect(452, 650, 150, 140); g.fillStyle = '#5f7e79'; g.fillRect(444, 640, 166, 12); g.fillRect(452, 650, 7, 150); g.fillRect(596, 650, 7, 150);
    g.fillStyle = '#d6cfc2'; g.fillRect(440, 790, 1100, 22);
    // her, small and far, at her stop: a teal coat, a white phone held up (the second phone is there from the first frame)
    g.save(); g.translate(512, 722); g.scale(0.13, 0.13);
    blob(g, [[-170, 560], [-160, 240], [-70, 190], [70, 190], [160, 240], [170, 560]]); g.fillStyle = HER.coat; g.fill();
    ell(g, 0, 40, 120, 140); g.fillStyle = HER.skin; g.fill(); ell(g, -10, -50, 165, 132); g.fillStyle = HER.hair; g.fill();
    rr(g, 104, -150, 140, 236, 20); g.fillStyle = '#ffffff'; g.fill(); ell(g, 150, 96, 56, 44); g.fillStyle = HER.skin; g.fill();
    g.restore();
    // a tree on the far left, a lamp post
    g.fillStyle = '#6a8f54'; ell(g, -40, 300, 220, 170); g.fill(); g.fillStyle = '#56784a'; ell(g, 20, 380, 160, 90); g.fill();
    g.fillStyle = '#4a4f55'; g.fillRect(782, 300, 14, 720); ell(g, 789, 296, 34, 16); g.fill();
    // the pavement on your side
    g.fillStyle = '#cfc6b6'; poly(g, [[-400, 1000], [690, 940], [880, 1920], [-400, 1920]]); g.fill();
    // the shelter behind the queue
    g.fillStyle = 'rgba(178,212,210,0.55)'; g.fillRect(60, 520, 360, 520); g.fillStyle = '#5f7e79'; g.fillRect(40, 500, 400, 22); g.fillRect(56, 520, 12, 540); g.fillRect(408, 520, 12, 540);
    // the queue behind him
    for (const [x, y, s, ci, yaw] of [[330, 800, 0.3, 0, 0.1], [640, 790, 0.27, 2, -0.15], [180, 830, 0.32, 3, 0.2]]) { g.save(); g.translate(x, y); bystander(g, CROWD[ci], { s, yaw, look: [0.7, 0.1] }); g.restore(); }
  }

  // ------------------------------------------------------------------ your video, recording time u, into a full frame
  // Returns { g, face: [x, y, size] } (where the phone's face box goes) for the interface drawn over it.
  function renderYours(u, o = {}) {
    const bst = D.boilState(); D.boil(u);
    const name = o.layer || 'vidY';
    const out = layer(name), far = layer(name + 'F'), mid = layer(name + 'M'), near = layer(name + 'N');
    const pre = u < E.whip + 0.15;
    const cam = handheld(u, 1);
    const kick = K.kick(u, E.lurch, 30), flinch = bump(u, E.y01[0], E.y01[0] + 0.14, E.y01[0] + 0.6);
    cam.x += kick.x; cam.y += kick.y - flinch * 12; cam.s = 1 - flinch * 0.014;
    { const sh = bump(u, E.whip - 0.04, E.whip + 0.1, E.whip + 0.34); cam.x += Math.sin(u * 83) * 16 * sh; cam.y += Math.cos(u * 67) * 12 * sh; cam.r += Math.sin(u * 59) * 0.012 * sh; }   // the whip's shake: sharp frames, no blur
    const wp = sm(ramp(u, E.whip, E.whip + 0.28));
    let face = null, elbowAt = null;
    if (pre) {
      const pan = { ...cam, px: -wp * 260, py: -wp * 700 };
      far.save(); applyCam(far, pan); streetYours(far); far.restore();
      const lurch = sm(ramp(u, E.lurch, E.whip + 0.08));
      const talk = bump(u, E.b01[0] - 0.05, E.b01[0] + 0.1, E.b01[1]) + (u < E.n01[1] ? Math.max(0, Math.sin(u * 7.3)) * 0.12 : 0);
      const drop = hold(u, E.elbow - 0.24, E.elbow - 0.12, E.elbow + 0.04, E.elbow + 0.28);
      const swing = hold(u, E.elbow - 0.2, E.elbow - 0.1, E.elbow + 0.1, E.elbow + 0.32);   // his right arm goes in front of him
      const eo = elbowOut(u);
      const bx = 262 - lurch * 140 + Math.sin(u * 0.8) * 3, by = 772 + lurch * 300 + drop * 8;
      const bs = 1.12 * (1 + lurch * 0.5), brot = -lurch * 0.06 + drop * 0.02;
      // ---------------------------------------------------------- the man in yellow
      const shout = hold(u, E.y01[0] - 0.06, E.y01[0] + 0.08, E.y01[1] - 0.06, E.y01[1] + 0.16), sayIt = talkOf(u, 'y01'), hey = talkOf(u, 'y02');
      const hit = bump(u, E.elbow + 0.01, E.elbow + 0.08, E.elbow + 0.7), mad = ramp(u, E.y02[1] - 0.15, E.y02[1] + 0.15);
      const hurt = hold(u, E.elbow + 0.01, E.elbow + 0.05, E.elbow + 0.3, E.elbow + 0.4);              // the face of the blow: > < and a grimace
      const listen = bump(u, E.b01[0] - 0.1, E.b01[0] + 0.1, E.b01[1] + 0.05);
      const shoveP = sm(ramp(u, E.shove - 0.16, E.shove)), jabP = bump(u, E.jab, E.jab + 0.1, E.jab + 0.34);
      const lunge = shout * 16 + mad * 8 + shoveP * 22;
      const fold = hold(u, E.elbow + 0.03, E.elbow + 0.2, E.y02[1] - 0.05, E.y02[1] + 0.2);       // doubled over, as in her clip
      const yx = 712 + Math.sin(u * 0.9) * 4 - hit * 18 - shoveP * 26, yy = 800 + Math.sin(u * 4.2) * 3 * (1 - hit) + hit * 20 + fold * 120;
      const ys = 0.95 * (1 + lunge * 0.0025);
      mid.save(); applyCam(mid, pan);
      mid.translate(yx, yy); mid.scale(ys, ys);
      const yaw = -0.2 + hit * 0.1 + Math.sin(u * 0.7) * 0.03;
      D.jacketFront(mid, YELLOW, { yaw, lw: 6.4, hunch: Math.max(hit, fold) });
      // his left arm (screen right): down; out into the shove
      {
        const sh = [252, 360 + hit * 20];
        // (it stays at his side when the elbow lands: crossing to his ribs it knotted with the other arm, the elbow bent in)
        const tgt = keyP(u, [[0, [226, 740]], [E.elbow + 0.02, [226, 740]], [E.elbow + 0.14, [232, 760]], [E.y02[1], [236, 770]], [E.shove - 0.2, [240, 780]], [E.shove, [-150, 560]], [E.whip + 0.2, [-190, 600]]]);   // at his hip (hanging, his hand sat below 1536)
        const { e, w } = D.ik(sh, tgt, 300, 290, ARMBEND); const ang = Math.atan2(w[1] - e[1], w[0] - e[0]);
        const cuff = [w[0] - Math.cos(ang) * 32, w[1] - Math.sin(ang) * 32];
        hand(mid, w[0], w[1], ang, YELLOW.skin, YELLOW.skinD, shoveP > 0.4 ? 'palm' : 'relax', { side: -1, lw: 5.5 });
        D.limb(mid, sh, e, cuff, 82, 72, 62, YELLOW.coat, 6.4, YELLOW.coatD);
      }
      D.headFront(mid, YELLOW, {
        yaw, lw: 6.2, look: [-0.6 + hit * 0.5, 0.1 + hit * 0.6 + fold * 0.3], blink: bump(u, 1.6, 1.66, 1.75) + bump(u, 6.75, 6.8, 6.88),
        // the blow: > < and a grimace (a squint and an open mouth read first as 'ooh', then as laughing); then angry for "Hey!"
        anger: clamp(0.82 + shout * 0.18 + mad * 0.3 + hey * 0.3 - hurt * 0.8 - listen * 0.2), hurt, squint: mad * 0.15, flush: clamp(0.6 + shout * 0.3 + mad * 0.4 + hurt * 0.2),
        raise: listen * 0.3, mouth: { open: shout * (0.45 + 0.55 * sayIt) + hurt * 0.3 + hey * 0.6 + jabP * 0.55 + shoveP * 0.4 * (1 - sm(ramp(u, E.shove + 0.2, E.whip))), wide: shout * 0.85 + jabP * 0.5, teeth: clamp(shout * 0.85 + jabP + shoveP * 0.8 + hey * 0.5) },
      });
      // his right arm (screen left): the finger up at blue on the shout; to his ribs at the elbow; the jab; the shove
      {
        const sh = [-252, 360 + hit * 20];
        // the elbow lands on his right ribs: his right hand comes down the outside (not across his face) to clutch them; the jab
        // goes to blue's chest at shoulder height (by blue's ear it read as a punch to the head)
        const tgt = keyP(u, [[0, [-300, 880]], [E.y01[0] - 0.12, [-300, 880]], [E.y01[0] + 0.14, [-30, 330]], [E.y01[1] + 0.25, [-34, 324]], [E.elbow - 0.02, [-36, 332]],
          [E.elbow + 0.13, [-70, 530]], [E.y02[1], [-90, 560]], [E.jab - 0.1, [-190, 232]], [E.jab + 0.08, [-215, 200]], [E.jab + 0.3, [-200, 215]], [E.shove - 0.14, [-250, 420]], [E.shove, [-330, 600]], [E.whip + 0.2, [-330, 640]]]);
        const { e, w } = D.ik(sh, tgt, 300, 290, -1); const ang = Math.atan2(w[1] - e[1], w[0] - e[0]);   // the elbow down at his side (bent the other way it swung up across his face)
        const cuff = [w[0] - Math.cos(ang) * 32, w[1] - Math.sin(ang) * 32];
        const pointing = (u > E.y01[0] && u < E.elbow + 0.04) || (u > E.jab - 0.12 && u < E.jab + 0.36);
        const pose = pointing ? 'point' : (shoveP > 0.4 ? 'palm' : (hit > 0.3 ? 'grip' : 'relax'));
        const aim = u < E.elbow + 0.04 ? -Math.PI / 2 - 0.6 : Math.PI - 0.15;          // a finger up at him, in front of his chest (by his face it read as a hand to his ear); then jabbed at his chest
        D.limb(mid, sh, e, cuff, 82, 72, 62, YELLOW.coat, 6.4, YELLOW.coatD);
        hand(mid, w[0], w[1], pointing ? aim : ang, YELLOW.skin, YELLOW.skinD, pose, { side: 1, lw: 5.5 });
      }
      mid.restore();
      face = [yx + cam.x - wp * 260, yy + cam.y - wp * 700 - 20, 340 * ys / 0.95];
      mid.save(); applyCam(mid, pan); mid.translate(bx, by); mid.scale(bs, bs); mid.rotate(brot);
      { const P = mid.getTransform().transformPoint(new DOMPoint(412, 452)); elbowAt = [P.x, P.y]; }
      if (eo > 0.01) {
        const ax = 300 + eo * 112, ay = 452;
        const wedge = () => poly(mid, [[290, 386], [ax - 42, 404], [ax - 3, ay - 9], [ax, ay], [ax - 3, ay + 9], [ax - 38, 502], [294, 526]]);
        wedge(); mid.fillStyle = BLUE.coat; mid.fill(); mid.lineJoin = 'round'; mid.strokeStyle = D.INK; mid.lineWidth = 7; mid.stroke();
        shade(mid, wedge, () => { mid.beginPath(); mid.moveTo(280, 470); mid.lineTo(ax + 10, ay + 2); mid.lineTo(ax, 560); mid.lineTo(280, 560); mid.closePath(); }, BLUE.coatD);
        D.line(mid, [[300, 398], [ax - 46, 414]], 6, BLUE.coatL);                                          // the light along its top
        D.curve(mid, [[ax - 74, 444], [ax - 44, 448], [ax - 16, ay]], 4.5);                                 // the sleeve's crease into the point
        D.curve(mid, [[ax - 80, 474], [ax - 58, 470], [ax - 40, 464]], 4);
        if (eo > 0.6) {                                                                                      // his jacket dents where it lands
          mid.strokeStyle = YELLOW.coatD; mid.lineWidth = 6; mid.lineCap = 'round';
          for (const [a0, a1] of [[-1.0, -0.45], [0.45, 1.0]]) { mid.beginPath(); mid.arc(ax - 4, ay, 30, a0, a1); mid.stroke(); }
        }
      }
      mid.restore();
      // ---------------------------------------------------------- the man in blue, close, his back to you
      near.save(); applyCam(near, pan);
      near.translate(bx, by); near.scale(bs, bs); near.rotate(brot);
      { const sh = [-252, 330], { e, w } = D.ik(sh, [-318, 900], 300, 290, 1); D.limb(near, sh, e, w, 86, 76, 66, BLUE.coat, 6.5, BLUE.coatD); }
      { const sh = [252, 330 + drop * 40], tg = [lerp(318, 150, swing), lerp(900, 560, swing)], { e, w } = D.ik(sh, tg, 300, 290, -1); D.limb(near, sh, e, w, 86, 76, 66, BLUE.coat, 6.5, BLUE.coatD); }
      D.jacketBack(near, BLUE, { lw: 6.5, rightShoulder: drop * 0.8, hunch: talk * 0.4 });
      near.save(); near.translate(0, -talk * 6 - drop * 6); near.rotate(talk * 0.02 + drop * 0.04 - lurch * 0.1);
      D.headBack(near, BLUE, { lw: 6.5 });
      near.restore();
      near.restore();
      blit(out, far, 5); blit(out, mid, 0); blit(out, near, 2.4);
    } else {
      // ---------------------------------------------------------- the kerb: blue on the ground, yellow over him
      const k = sm(ramp(u, E.whip + 0.2, E.sat + 0.3));
      const c2 = { ...cam, x: cam.x + (1 - wp) * -160, y: cam.y + (1 - wp) * 520 };
      far.save(); applyCam(far, c2);
      // the phone tipped down at the same street (a different street read as a different place): the queue's shelter and the shops
      // high in frame, then the pavement in perspective running to the kerb, the gutter with a drain, the road
      far.save(); far.translate(0, -380); streetYours(far); far.restore();
      far.fillStyle = '#cfc6b6'; far.fillRect(-300, 700, 1700, 700);
      far.strokeStyle = '#bcb2a1'; far.lineWidth = 5;
      for (let i = -8; i <= 8; i++) { const x0 = 540 + i * 330; far.beginPath(); far.moveTo(x0, 1300); far.lineTo(lerp(x0, 540, 0.7), 700); far.stroke(); }
      for (const yy of [1160, 980, 850, 760, 708]) { far.beginPath(); far.moveTo(-300, yy - 10); far.lineTo(1400, yy + 20); far.stroke(); }
      far.fillStyle = '#ada392'; poly(far, [[-300, 1250], [1400, 1330], [1400, 1410], [-300, 1330]]); far.fill();
      far.fillStyle = '#8c8273'; poly(far, [[-300, 1330], [1400, 1410], [1400, 1452], [-300, 1372]]); far.fill();
      far.fillStyle = '#5f5b58'; poly(far, [[-300, 1372], [1400, 1452], [1400, 2400], [-300, 2400]]); far.fill();
      far.save(); far.translate(250, 1470); far.rotate(0.047); far.fillStyle = '#3a3735'; far.fillRect(-100, -14, 200, 50);
      far.strokeStyle = '#232120'; far.lineWidth = 5; for (let i = -84; i <= 84; i += 21) { far.beginPath(); far.moveTo(i, -10); far.lineTo(i, 32); far.stroke(); } far.restore();
      far.restore();
      mid.save(); applyCam(mid, c2);
      // yellow, standing over him: breathing hard, fists, looking down at him
      const pant = 0.5 + 0.5 * Math.sin(u * 7);
      mid.save(); mid.translate(660, 640); mid.scale(0.78, 0.78);
      D.jacketFront(mid, YELLOW, { yaw: -0.22, lw: 7 });
      for (const k2 of [-1, 1]) { const sh = [k2 * 252, 360 + pant * 8], tg = [k2 * 250, 800 - 40 * (1 - k)]; const { e, w } = D.ik(sh, tg, 300, 290, k2); const a = Math.atan2(w[1] - e[1], w[0] - e[0]); const cf = [w[0] - Math.cos(a) * 32, w[1] - Math.sin(a) * 32]; hand(mid, w[0], w[1], a, YELLOW.skin, YELLOW.skinD, 'fist', { side: k2, lw: 6.5 }); D.limb(mid, sh, e, cf, 82, 72, 62, YELLOW.coat, 7, YELLOW.coatD); }
      D.headFront(mid, YELLOW, { yaw: -0.24, lw: 7, look: [-0.55, 0.85], anger: 0.8, flush: 1, squint: 0.1, mouth: { open: 0.3 + pant * 0.2, teeth: 0.5, wide: 0.2 } });
      mid.restore();
      // blue, sitting hard against the kerb: his back to you, his face turned in pain, his right wrist held in his left hand
      mid.save(); mid.translate(250, 1236 + (1 - k) * 140); mid.scale(0.66, 0.66); mid.rotate(-0.06);
      { const sh = [252, 330]; const { e, w } = D.ik(sh, [120, 420], 300, 290, -1); D.limb(mid, sh, e, w, 86, 76, 66, BLUE.coat, 8, BLUE.coatD); hand(mid, w[0], w[1], Math.atan2(w[1] - e[1], w[0] - e[0]) , BLUE.skin, BLUE.skinD, 'relax', { lw: 7 }); hand(mid, w[0] - 30, w[1] + 40, -2.4, BLUE.skin, BLUE.skinD, 'grip', { lw: 7, s: 1 }); }
      D.jacketBack(mid, BLUE, { lw: 8, hunch: 1, leftShoulder: 0.3, rightShoulder: -0.25 });
      mid.save(); mid.translate(-20, 10); mid.rotate(-0.1); D.headSide(mid, BLUE, { lw: 8, dir: 1, wince: 0.5, anger: 0.3, open: 0.32 + 0.1 * Math.sin(u * 9), tilt: 0.1 }); mid.restore();
      mid.restore();
      mid.restore();
      face = [660 - 0.78 * 26 + c2.x, 640 - 14 + c2.y, 270];
      blit(out, far, 3.5); blit(out, mid, 0);
    }
    // (no smear on the whip-pan: the user's direction, 10 Dec, is no motion blur; it's a fast pan of sharp frames with a shake)
    D.finish(out);
    D.boilRestore(bst);
    return { g: out, face, elbowAt, faceA: pre ? (u < 0.3 ? 0 : sm(ramp(u, 0.3, 0.6))) * (1 - wp) : sm(ramp(u, E.whip + 0.4, E.whip + 0.7)) };
  }

  // ------------------------------------------------------------------ her video: the queue side on, from across the road
  function streetSide(g) {
    const sky = g.createLinearGradient(0, 0, 0, 900); sky.addColorStop(0, '#d8e2e6'); sky.addColorStop(1, '#eef0ea'); g.fillStyle = sky; g.fillRect(-500, -400, 2100, 1400);
    const shops = [[-260, '#c98f62'], [120, '#9fb59a'], [480, '#d9b77a'], [840, '#b98a8a']];
    for (const [x, c] of shops) { g.fillStyle = c; g.fillRect(x, 120, 360, 920); g.fillStyle = mixHex(c, '#000000', 0.2); g.fillRect(x, 520, 360, 36); g.fillStyle = '#e8dcc0'; g.fillRect(x + 40, 250, 120, 170); g.fillRect(x + 200, 250, 120, 170); g.fillStyle = '#3d4b52'; g.fillRect(x + 40, 610, 280, 430); }
    g.fillStyle = 'rgba(178,212,210,0.5)'; g.fillRect(-80, 560, 720, 560); g.fillStyle = '#5f7e79'; g.fillRect(-100, 540, 780, 24); g.fillRect(-80, 560, 14, 620); g.fillRect(626, 560, 14, 620);
    g.fillStyle = '#cfc6b6'; g.fillRect(-500, 1080, 2100, 450);
    g.fillStyle = '#a99f90'; g.fillRect(-500, 1510, 2100, 46);
    g.fillStyle = '#5f5b58'; g.fillRect(-500, 1556, 2100, 800);
    g.fillStyle = '#e9e4d8'; for (let i = 0; i < 6; i++) g.fillRect(-300 + i * 340, 1760, 180, 18);
    for (const [x, ci] of [[800, 0], [900, 3]]) { g.save(); g.translate(x, 840); bystander(g, CROWD[ci], { s: 0.36, yaw: -0.5, look: [-0.8, 0] }); g.restore(); }
  }
  // the three of them: you (left, phone up), blue (facing right), yellow (facing left), close
  function peopleSide(g, u) {
    const S = 0.62;
    const wind = bump(u, E.elbow - 0.3, E.elbow - 0.12, E.elbow - 0.02), strike = bump(u, E.elbow - 0.12, E.elbow, E.elbow + 0.4);
    const fold = hold(u, E.elbow + 0.03, E.elbow + 0.2, E.y02[1] - 0.05, E.y02[1] + 0.2);
    const jabP = bump(u, E.jab, E.jab + 0.1, E.jab + 0.34), shoveP = hold(u, E.shove - 0.16, E.shove, E.whip - 0.1, E.whip + 0.25), shoveX = sm(ramp(u, E.shove - 0.16, E.shove));
    const back = sm(ramp(u, E.shove - 0.02, E.whip + 0.1)), down = sm(ramp(u, E.whip - 0.05, E.sat));
    const squareUp = hold(u, E.b01[0] - 0.15, E.b01[0] + 0.1, E.elbow + 0.1, E.elbow + 0.4), fingerUp = hold(u, E.y01[0] - 0.05, E.y01[0] + 0.12, E.elbow - 0.25, E.elbow - 0.05);
    // you, a step behind blue, the phone up; a step back when he comes at you
    g.save(); g.translate(172 - back * 110, 1000); g.scale(S, S);
    // you: filming with the phone held up high in your far hand, over blue's head (both hands up in front hid your face, and your
    // near hand rested on blue's shoulder: a possible third man); your near arm down
    const YH = [230, -930];
    D.figureSide(g, YOU, { lw: 11, lean: -0.03 - back * 0.08, head: { tilt: -0.04 - back * 0.06, open: 0.22 },
      armN: { hand: [60, 40], bend: 1, pose: 'relax' }, armF: { hand: YH, bend: -1, pose: 'hold' },
      legN: { foot: [50 - back * 200, 760], bend: 1 }, legF: { foot: [-70 - back * 120, 760], bend: 1 } });
    { const sh = [-16, -496], reach = D.ik(sh, YH, 280, 260, -1).w;                        // your phone, where your far hand reaches
      g.save(); g.translate(reach[0] + 6, reach[1] - 70); g.rotate(0.06); rr(g, -38, -128, 76, 150, 12); fillInk(g, '#1d2024', 9); rr(g, -26, -110, 52, 112, 7); g.fillStyle = '#3c4650'; g.fill(); g.restore(); }
    g.restore();
    // blue: the elbow (his near arm, his right), then knocked back, down to the kerb
    const recoil = hold(u, E.elbow + 0.04, E.elbow + 0.3, E.shove - 0.3, E.shove);
    const bT = [445 + strike * 30 - recoil * 45 - back * 100 - down * 10, 1000 + down * 330, -back * 0.18 + down * 0.12];
    g.save(); g.translate(bT[0], bT[1]); g.scale(S, S); g.rotate(bT[2]);
    const elbowPt = [lerp(lerp(30, -70, wind), 252, strike), lerp(lerp(-260, -430, wind), -436, strike)];
    const handPt = [lerp(lerp(40, 20, wind), 70, strike), lerp(lerp(-60, -520, wind), -650, strike)];
    // shoved, his arms go back to break the fall (lifted toward yellow's hands they tangled with them)
    const armN = (wind > 0 || strike > 0) ? { hand: handPt, elbow: elbowPt, pose: 'fist' } : { hand: [lerp(40, -190, back), lerp(20, -250, back) + down * 150], bend: 1, pose: down > 0.5 ? 'open' : 'relax' };
    const bJ = D.figureSide(g, BLUE, { lw: 11, lean: 0.04 + squareUp * 0.03 - wind * 0.04 - shoveP * 0.3 - back * 0.1, head: { anger: 0.5 + strike * 0.4, tilt: strike * 0.06 - back * 0.1, wince: down * 0.8 },
      armN, armF: { hand: [lerp(10, -230, back), lerp(30, -220, back) + down * 150], bend: 1 },
      // knees forward all the way (the bend used to flip mid-fall: a knee thrust like a dance squat); sitting, both feet forward and apart
      legN: { foot: [70 - back * 200 * (1 - down) + down * 330, lerp(760, 400, down)], bend: 1 }, legF: { foot: [-50 - back * 120 * (1 - down) + down * 200, lerp(760, 440, down)], bend: 1 } });
    g.restore();
    // yellow: folded over by the elbow; then the jab, and the shove
    g.save(); g.translate(785 - fingerUp * (1 - fold) * 8 + fold * 185 - shoveX * 70, 1000 + fold * 60); g.scale(S, S);
    // the finger up in front of him, between them (at his own head it read as a temple tap); the jab at blue's chest (it reached his chin)
    const FU = [180, -430], FUe = [20, -380];                                                      // pointing at his chest, a gap short of him (at his chin it touched his beard); back before the elbow
    const armHands = shoveP > 0.02 ? [[lerp(140, 400, shoveP), -540], [lerp(120, 380, shoveP), -500]]
      : jabP > 0.02 ? [[lerp(140, 390, jabP), -520], [60, -200]]
        : fold > 0.02 ? [[lerp(lerp(70, FU[0], fingerUp), 110, fold), lerp(lerp(-80, FU[1], fingerUp), -290, fold)], [lerp(60, 120, fold), lerp(-60, -270, fold)]]
          : [[lerp(60, FU[0], fingerUp), lerp(-80, FU[1], fingerUp)], [40, -70]];
    D.figureSide(g, YELLOW, { dir: -1, lw: 11, lean: fold * 0.55 + shoveP * 0.16 + jabP * 0.06, head: { wince: fold, open: fold * 0.75 + jabP * 0.7 + shoveP * 0.5, anger: clamp(0.7 + shoveP * 0.3 - fold), flush: 0.8 - fold * 0.55, tilt: fold * 0.85 },
      armN: { hand: armHands[0], bend: -1, elbow: fingerUp > 0.5 && fold < 0.3 && jabP < 0.02 && shoveP < 0.02 ? FUe : undefined, pose: shoveP > 0.3 ? 'palm' : (jabP > 0.02 || (fingerUp > 0.5 && fold < 0.3) ? 'point' : (fold > 0.3 ? 'grip' : 'relax')) },
      armF: { hand: armHands[1], bend: -1, pose: shoveP > 0.3 ? 'palm' : 'relax' },
      legN: { foot: [-20 + shoveP * 60, 760], bend: 1 }, legF: { foot: [60, 760], bend: 1 } });
    g.restore();
    // blue's striking arm again, over yellow: it's on the near side, the elbow's point first into his ribs
    if (wind > 0.02 || strike > 0.02) {
      g.save(); g.translate(bT[0], bT[1]); g.scale(S, S); g.rotate(bT[2]);
      const sh = bJ.shoulder, el = bJ.elbowN, hd = bJ.handN, a = Math.atan2(hd[1] - el[1], hd[0] - el[0]);
      const cf = [hd[0] - Math.cos(a) * 26, hd[1] - Math.sin(a) * 26];
      D.limb(g, sh, el, cf, 78, 68, 58, BLUE.coat, 11, BLUE.coatD);
      hand(g, hd[0], hd[1], a, BLUE.skin, BLUE.skinD, 'fist', { s: 0.95, side: 1, lw: 9.4 });
      if (strike > 0.3) {
        const u1 = [el[0] - sh[0], el[1] - sh[1]], l1 = Math.hypot(u1[0], u1[1]) || 1, u2 = [el[0] - hd[0], el[1] - hd[1]], l2 = Math.hypot(u2[0], u2[1]) || 1;
        let bx = u1[0] / l1 + u2[0] / l2, by = u1[1] / l1 + u2[1] / l2; const lb = Math.hypot(bx, by) || 1; bx /= lb; by /= lb;
        const k = clamp((strike - 0.3) / 0.4), tip = [el[0] + bx * (44 + 20 * k), el[1] + by * (44 + 20 * k)], px = -by, py = bx;
        const wp = [[el[0] + px * 46, el[1] + py * 46], tip, [el[0] - px * 46, el[1] - py * 46]];
        poly(g, wp); g.fillStyle = BLUE.coat; g.fill(); poly(g, wp, false); g.lineJoin = 'round'; g.strokeStyle = D.INK; g.lineWidth = 11; g.stroke();   // outer edges only (a full outline stamped a triangle on his sleeve)
      }
      g.restore();
    }
  }
  function renderSide(u, o = {}) {
    const bst = D.boilState(); D.boil(u + 0.05);
    const name = o.layer || 'vidS';
    const out = layer(name), far = layer(name + 'F'), pg = layer(name + 'P');
    const cam = handheld(u + 40, 0.7); cam.s = o.zoom ?? 1; cam.px = o.px ?? 0; cam.py = o.py ?? 0;
    far.save(); applyCam(far, cam); streetSide(far); far.restore();
    pg.save(); applyCam(pg, cam); peopleSide(pg, u); pg.restore();
    blit(out, far, 4); blit(out, pg, 0.5);
    out.save(); out.globalCompositeOperation = 'soft-light'; out.fillStyle = 'rgba(120,170,205,0.4)'; out.fillRect(0, 0, W, H); out.restore();
    D.finish(out, { warm: 0.28 });
    D.boilRestore(bst);
    return out;
  }

  // ------------------------------------------------------------------ text, tags, the ring
  function title(g, text, x, y, size, a = 1, col = '#fff') {
    if (a <= 0.01) return;
    g.save(); g.globalAlpha *= a; g.font = `700 ${size}px Bahn`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(20,14,10,0.92)'; g.lineWidth = size * 0.16; g.strokeText(text, x, y); g.fillStyle = col; g.fillText(text, x, y);
    g.restore();
  }
  function tag(g, text, x, y, col, ink2, a = 1) {
    if (a <= 0.01) return;
    g.save(); g.globalAlpha *= a; g.font = '700 66px Bahn'; const w = g.measureText(text).width + 60;
    rr(g, x - w / 2, y - 54, w, 88, 44); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1b1410'; g.stroke();
    g.fillStyle = ink2; g.textAlign = 'center'; g.fillText(text, x, y + 12);
    g.restore();
  }
  function ringTimer(g, cx, cy, r, p) {
    g.save(); g.lineCap = 'round';
    g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.strokeStyle = 'rgba(20,14,10,0.6)'; g.lineWidth = 18; g.stroke();
    g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - p)); g.strokeStyle = '#fff'; g.lineWidth = 11; g.stroke();
    g.restore();
  }
  function phoneFrame(g) { g.save(); g.fillStyle = '#0b0b0c'; g.beginPath(); g.rect(0, 0, W, H); g.roundRect(14, 14, W - 28, H - 28, 64); g.fill('evenodd'); g.restore(); }
  // mouth movement from the placed words of a line
  function talkOf(t, id) {
    const ws = K.words(id); if (!ws.length) return 0;
    for (const w of ws) if (t >= w.t0 - 0.03 && t <= w.t1 + 0.02) { const u = (t - w.t0) / Math.max(0.08, w.t1 - w.t0); const n = Math.max(1, Math.round((w.t1 - w.t0) / 0.16)); return 0.3 + 0.7 * Math.abs(Math.sin(u * Math.PI * n)); }
    return 0;
  }
  function streetSoft(g, cam) {
    g.save(); applyCam(g, cam);
    const sky = g.createLinearGradient(0, 0, 0, 1000); sky.addColorStop(0, '#dde7ea'); sky.addColorStop(1, '#f1ede2'); g.fillStyle = sky; g.fillRect(-400, -400, 1900, 1500);
    g.fillStyle = '#c98f62'; g.fillRect(-400, 200, 700, 900); g.fillStyle = '#9fb59a'; g.fillRect(300, 160, 520, 940); g.fillStyle = '#d9b77a'; g.fillRect(820, 220, 600, 880);
    g.fillStyle = '#e8dcc0'; g.fillRect(-300, 300, 140, 180); g.fillRect(360, 280, 140, 180); g.fillRect(900, 320, 140, 180);
    g.fillStyle = 'rgba(178,212,210,0.55)'; g.fillRect(80, 520, 520, 560); g.fillStyle = '#5f7e79'; g.fillRect(60, 500, 560, 22);
    g.fillStyle = '#cfc6b6'; g.fillRect(-400, 1080, 1900, 1200);
    g.restore();
  }
  function officerBust(g, o = {}) {
    g.save(); g.translate(o.x ?? 540, o.y ?? 760); g.scale(o.s ?? 1, o.s ?? 1);
    D.jacketFront(g, Object.assign({}, OFFICER, { radio: true, collar: '#2b2f34' }), { yaw: o.yaw ?? 0, lw: 6 });
    if (o.arm) o.arm(g);
    const talk = o.talk ?? 0;
    D.headFront(g, OFFICER, { yaw: o.yaw ?? 0, lw: 6, look: o.look || [0, 0], blink: o.blink ?? 0, raise: o.raise ?? 0.1, mouth: { open: talk * 0.5, teeth: talk * 0.45, smile: -0.35 } });   // serious (at rest her mouth read as a smile)
    g.restore();
  }

  // a forearm in a coat sleeve up to a hand's wrist (hands with no arm read as floating)
  function sleeve(g, from, hx, hy, ang, col, colD, w = 70, lw = 6.5) {
    const wr = [hx - Math.cos(ang) * 30, hy - Math.sin(ang) * 30], mid = [(from[0] + wr[0]) / 2, (from[1] + wr[1]) / 2];
    D.limb(g, from, mid, wr, w * 1.12, w, w * 0.9, col, lw, colD);
  }

  // ------------------------------------------------------------------ the shots
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; K.clear(g); g.save(); D.boil(t);
      g.fillStyle = '#111'; g.fillRect(0, 0, W, H);
      if (t < E.recStop + 0.12) shotYours(g, t);
      else if (t < E.pick) shotLower(g, t);
      else if (t < E.pickEnd) shotPick(g, t);
      else if (t < E.watchEnd + 0.08) shotWatch(g, t);
      else if (t < E.her) shotCuffs(g, t);
      else if (t < E.hervid) shotHerPhone(g, t);
      else if (t < E.hervidEnd) shotHerVideo(g, t);
      else if (t < E.busEnd) shotBus(g, t);
      else if (t < E.lie) shotEvidence(g, t);
      else if (t < E.car) shotLie(g, t);
      else if (t < E.box) shotWindow(g, t);
      else if (t < E.last) shotBox(g, t);
      else shotLast(g, t);
      g.restore();
    },
  });

  // 1 · your video, recording (0 → REC stops)
  function shotYours(g, t) {
    const u = Math.min(t, E.recStop);
    const V = renderYours(u);
    g.drawImage(V.g.canvas, 0, 0);
    if (V.face) D.faceBox(g, V.face[0], V.face[1], V.face[2], V.faceA);
    phoneFrame(g);
    D.recUI(g, t, { sec: u, rec: t < E.recStop });
    title(g, 'WHO STARTED IT?', 505, 520, 104, 1 - sm(ramp(t, E.n01[1] - 0.2, E.n01[1] + 0.3)));   // inside x 950 with its outline (118 px put the ? at 958-1017)
  }
  // 2 · you lower the phone: the officer is right there
  function shotLower(g, t) {
    const p = sm(ramp(t, E.recStop + 0.12, E.recStop + 0.6));
    const cam = handheld(t, 0.35);
    const bgL = layer('bgO'); streetSoft(bgL, cam); blit(g, bgL, 8);
    const ws = K.words('o01'), q = ws.length > 3 ? ws[3].t0 : E.o01[0] + 1.0;          // "who started it?"
    const ask = hold(t, q - 0.15, q + 0.1, E.o01[1] + 0.2, E.o01[1] + 0.6), push = sm(ramp(t, E.recStop + 0.3, E.pick));
    const lean = Math.sin((t - E.recStop) * 1.3) * 0.03;
    officerBust(g, { x: 540 + cam.x, y: 830 + cam.y - push * 20, s: 1.0 + push * 0.09, yaw: 0.06 + lean + ask * 0.06, talk: talkOf(t, 'o01'), look: [-lean * 3, 0.12 - ask * 0.08], raise: 0.1 + ask * 0.55, blink: bump(t, E.o01[1] + 0.3, E.o01[1] + 0.36, E.o01[1] + 0.44) });
    // (no hand: pointing down at a phone that had left the frame read as 'at the ground', an open hand as a wave or a hand on
    // her heart; the push-in, her raised brows and the line carry the question)
    D.finish(g);
    const V = renderYours(E.recStop, { layer: 'vidY' });
    const s = lerp(1, 0.4, p), y = lerp(0, 1560, p);
    g.save(); g.translate(540, 960 + y); g.scale(s, s); g.translate(-540, -960);
    g.save(); rr(g, 0, 0, W, H, 70); g.clip(); g.drawImage(V.g.canvas, 0, 0); D.recUI(g, t, { sec: E.recStop, rec: false, button: false }); g.restore();
    rr(g, -20, -20, W + 40, H + 40, 92); ink(g, 40, '#0b0b0c');
    g.restore();
  }
  // 3 · the pick: your video's last frame, two tags, a ring
  function shotPick(g, t) {
    const V = renderYours(E.recStop);
    g.drawImage(V.g.canvas, 0, 0);
    g.save(); g.fillStyle = 'rgba(10,8,6,0.16)'; g.fillRect(0, 0, W, H); g.restore();
    phoneFrame(g);
    D.recUI(g, t, { sec: E.recStop, rec: false });
    const a = sm(ramp(t, E.pick, E.pick + 0.25));
    title(g, 'WHO STARTED IT?', 500, 436, 100, a);
    tag(g, 'YELLOW', 760, 1130, '#f2b632', '#1b1410', a);                  // its box 601-919 (at 790 it touched x 950)
    tag(g, 'BLUE', 250, 1462, '#2f5fd0', '#ffffff', a);                   // its box ends at 1496 (it touched 1536)
    ringTimer(g, 540, 1440, 84, clamp((t - (E.pick + 0.2)) / (E.pickEnd - E.pick - 0.25)));
  }
  // 4 · "Show me." She takes your phone, watches it (it plays tinny), and looks up at him
  function shotWatch(g, t) {
    const cam = handheld(t, 0.3);
    const bgL = layer('bgO'); streetSoft(bgL, { ...cam, s: 1.1 }); blit(g, bgL, 9);
    if (t < E.o02[1] + 0.3) {
      const take = sm(ramp(t, E.o02[0] + 0.1, E.o02[1] + 0.3));
      officerBust(g, { x: 540 + cam.x, y: 820 + cam.y, s: 1.02, yaw: 0.06, talk: talkOf(t, 'o02'), look: [0, 0.35] });
      // your phone in your hand, paused on your video's last frame (a blank slab read as a different device); her arm comes
      // down from her shoulder, an elbow and all (one straight tube read as a stump), to take it by its top corner
      const V = renderYours(E.recStop, { layer: 'vidY' }), ps = 0.3, pw = W * ps, ph = H * ps, pcx = 540 + cam.x * 0.4, pcy = 1250 + take * 20 + cam.y * 0.4;
      g.save(); g.translate(pcx, pcy); g.rotate(-0.04);
      rr(g, -pw / 2 - 16, -ph / 2 - 16, pw + 32, ph + 32, 44); fillInk(g, '#0b0b0c', 6);
      g.save(); rr(g, -pw / 2, -ph / 2, pw, ph, 30); g.clip(); g.drawImage(V.g.canvas, -pw / 2, -ph / 2, pw, ph); g.translate(-pw / 2, -ph / 2); g.scale(ps, ps); D.recUI(g, t, { sec: E.recStop, rec: false }); g.restore();
      g.restore();
      { const yhx = pcx - pw / 2 + 30, yhy = pcy + ph / 2 - 20; sleeve(g, [yhx - 150, 1960], yhx, yhy, -Math.PI / 2 + 0.35, YOU.coat, YOU.coatD, 96, 7); hand(g, yhx, yhy, -Math.PI / 2 + 0.35, YOU.skin, YOU.skinD, 'hold', { s: 1.5, side: 1, lw: 7 }); }   // your hand holds it
      { const hx = lerp(810, pcx + pw / 2 - 20, take) + cam.x * 0.4, hy = lerp(880, pcy - ph / 2 + 30, take) + cam.y * 0.4, a = Math.PI / 2 + 0.6;
        const sh = [800 + cam.x, 1150 + cam.y], wr = [hx - Math.cos(a) * 30, hy - Math.sin(a) * 30], el = [lerp(940, 920, take) + cam.x, lerp(1120, 1060, take) + cam.y];
        D.limb(g, sh, el, wr, 92, 80, 70, OFFICER.coat, 7, OFFICER.coatD);
        hand(g, hx, hy, a, OFFICER.skin, OFFICER.skinD, 'open', { s: 1.5, side: -1, lw: 7 }); }
    } else {
      const lookUp = sm(ramp(t, E.y01p[1] - 0.05, E.y01p[1] + 0.3));
      officerBust(g, { x: 520 + cam.x, y: 780 + cam.y, s: 1.32, yaw: -0.06 + lookUp * 0.22, look: [lookUp * 0.75, lerp(0.9, -0.05, lookUp)], raise: 0.2 + lookUp * 0.2 });
      // the screen's cool light on her face, fading as she looks up
      g.save(); g.globalCompositeOperation = 'soft-light'; const gl = g.createRadialGradient(540, 1400, 60, 540, 1100, 760); gl.addColorStop(0, `rgba(160,205,255,${0.75 * (1 - lookUp * 0.6)})`); gl.addColorStop(1, 'rgba(160,205,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); g.restore();
      // your phone's back, in her hands
      for (const k of [-1, 1]) { const hx = 540 + k * 214 + cam.x, hy = 1350 + cam.y, a = k < 0 ? 0.2 : Math.PI - 0.2, wr = [hx - Math.cos(a) * 30, hy - Math.sin(a) * 30]; D.limb(g, [520 + k * 330 + cam.x, 1190 + cam.y], [540 + k * 380 + cam.x, 1560 + cam.y], wr, 110, 96, 84, OFFICER.coat, 7, OFFICER.coatD); }
      g.save(); g.translate(540 + cam.x, 1480 + cam.y); g.rotate(-0.05); rr(g, -200, -270, 400, 720, 48); fillInk(g, '#17191c', 7); ell(g, -116, -190, 44, 44); g.fillStyle = '#2a2d31'; g.fill(); ink(g, 5); ell(g, -116, -190, 22, 22); g.fillStyle = '#0d0f11'; g.fill(); g.restore();
      for (const k of [-1, 1]) hand(g, 540 + k * 214 + cam.x, 1350 + cam.y, k < 0 ? 0.2 : Math.PI - 0.2, OFFICER.skin, OFFICER.skinD, 'hold', { s: 1.45, side: k < 0 ? 1 : -1, lw: 7 });
    }
    D.finish(g);
  }
  // 5 · the cuffs: "He hit me first!" "Not on this video."
  function shotCuffs(g, t) {
    const cam = handheld(t, 0.35);
    const bgL = layer('bgO'); streetSoft(bgL, { ...cam, s: 1.05, px: -120 }); blit(g, bgL, 8);
    const plead = talkOf(t, 'y03'), off = talkOf(t, 'o03');
    g.save(); g.translate(588 + cam.x, 600 + cam.y); g.scale(0.98, 0.98);
    D.jacketFront(g, YELLOW, { yaw: -0.25, lw: 6.4 });
    for (const k of [-1, 1]) { const sh = [k * 252, 360], tg = [k * 82 - 10, 840]; const { e, w } = D.ik(sh, tg, 300, 290, k); const a = Math.atan2(w[1] - e[1], w[0] - e[0]); const cf = [w[0] - Math.cos(a) * 34, w[1] - Math.sin(a) * 34]; hand(g, w[0], w[1], a, YELLOW.skin, YELLOW.skinD, 'fist', { side: -k, lw: 5.5 }); D.limb(g, sh, e, cf, 82, 72, 62, YELLOW.coat, 6.4, YELLOW.coatD); }
    D.cuffs(g, -10, 790, 0.95);
    D.headFront(g, YELLOW, { yaw: -0.3, lw: 6.2, look: [-0.75, 0], anger: 0.85, pain: 0.2, flush: 0.9, raise: 0, mouth: { open: 0.2 + plead * 0.6, wide: 0.6, teeth: 0.7, smile: -0.7 }, blink: bump(t, E.y03[1] + 0.2, E.y03[1] + 0.26, E.y03[1] + 0.34) });   // indignant (relaxed-looking before)
    g.restore();
    // the officer in profile at the left, holding your phone up beside her face
    g.save(); g.translate(150 + cam.x, 770 + cam.y); g.scale(0.9, 0.9);
    D.jacketFront(g, Object.assign({}, OFFICER, { radio: true, collar: '#2b2f34' }), { yaw: 0.7, lw: 6.5 });
    D.headSide(g, OFFICER, { lw: 6.5, open: off * 0.5, dir: 1, anger: 0.25 });
    g.restore();
    g.save(); g.translate(300 + cam.x, 1080 + cam.y); g.rotate(0.12); rr(g, -74, -150, 148, 300, 24); fillInk(g, '#17191c', 6); g.restore();
    sleeve(g, [190 + cam.x, 1520 + cam.y], 286 + cam.x, 1220 + cam.y, -Math.PI / 2 + 0.15, OFFICER.coat, OFFICER.coatD, 70, 6);
    hand(g, 286 + cam.x, 1220 + cam.y, -Math.PI / 2 + 0.15, OFFICER.skin, OFFICER.skinD, 'hold', { s: 1.15, lw: 6 });
    D.finish(g);
  }
  // 6 · across the road: her phone, over her shoulder (her screen shows the queue before the elbow)
  function shotHerPhone(g, t) {
    const u = (E.elbow - 1.2) - (E.hervid - t);                                                  // her clip runs on into the cut: no freeze, no jump
    const cam = handheld(t + 20, 0.4);
    const big = renderSide(u, { layer: 'vidS2', zoom: 0.92, px: 40, py: 60 }); blit(g, big, 10);
    // her bus stop: the shelter's glass and post at the left, the bench under her, her bag on it
    g.fillStyle = 'rgba(178,212,210,0.38)'; g.fillRect(0, 0, 250, 1620); g.fillStyle = '#5f7e79'; g.fillRect(236, 0, 30, 1700);
    rr(g, -30, 1610, W + 60, 70, 14); fillInk(g, '#8d9497', 6); g.fillStyle = '#6f7679'; g.fillRect(-30, 1650, W + 60, 30);
    rr(g, 90, 1470, 230, 160, 34); fillInk(g, '#6b4a33', 6); line(g, [[140, 1470], [170, 1400], [250, 1400], [280, 1470]], 9, '#4a3324');
    // her phone (white), her hand, her bracelet
    const px = 600 + cam.x, py = 900 + cam.y, ps = 0.52;
    const V = renderSide(u, { layer: 'vidS' });
    g.save(); g.translate(px, py); g.rotate(0.03);
    rr(g, -W * ps / 2 - 24, -H * ps / 2 - 24, W * ps + 48, H * ps + 48, 72); fillInk(g, '#f1f1ef', 7);
    g.save(); rr(g, -W * ps / 2, -H * ps / 2, W * ps, H * ps, 52); g.clip(); g.drawImage(V.canvas, -W * ps / 2, -H * ps / 2, W * ps, H * ps);
    g.translate(-W * ps / 2, -H * ps / 2); g.scale(ps, ps); D.herUI(g, t, { sec: u + HER_OFF }); g.restore();
    g.restore();
    sleeve(g, [px + 560, py + 900], px + 270, py + 470, Math.PI + 0.55, HER.coat, HER.coatD, 96, 7);
    hand(g, px + 270, py + 470, Math.PI + 0.55, HER.skin, HER.skinD, 'hold', { s: 1.7, side: 1, lw: 7 });
    D.finish(g, { paper: 0.35 });
  }
  // 7 · her video: the elbow, plain (a push in on it, then back out for the shove)
  function shotHerVideo(g, t) {
    const u = (E.elbow - 1.2) + (t - E.hervid);
    const z = bump(u, E.elbow - 0.6, E.elbow - 0.05, E.elbow + 0.9);
    const V = renderSide(u, { zoom: 1 + z * 0.12, px: -z * 16, py: z * 24 });
    g.drawImage(V.canvas, 0, 0);
    phoneFrame(g);
    D.herUI(g, t, { sec: u + HER_OFF });
  }
  // 8 · her bus takes her, and her video, away; across the road the police car is at your stop
  function shotBus(g, t) {
    const t0 = E.hervidEnd, arrive = sm(ramp(t, t0 - 0.15, t0 + 0.6)), leave = sm(ramp(t, t0 + 1.55, t0 + 2.5));
    const bgL = layer('bgB');
    // the whole shot sits 260 px higher than it did, so she boards inside the safe area (she was all below 1536)
    bgL.save(); applyCam(bgL, { s: 0.74, y: -520 });
    streetSide(bgL);
    D.policeCar(bgL, 300, 1530, 0.5, { light: t * 1.6, glow: true });
    // the season's thief, once, in the crowd across the road (the brief); in a bus window, mid-frame, he pulled the eye from her
    // boarding and could read as part of the plot
    for (const [x, c, yaw] of [[220, { L: OFFICER, shirt: OFFICER.coat }, 0.4], [880, { L: THIEF, shirt: '#6b4a2e' }, -0.4]]) { bgL.save(); bgL.translate(x, 1120); bystander(bgL, c, { s: 0.3, yaw }); bgL.restore(); }
    bgL.restore();
    blit(g, bgL, 3);
    g.fillStyle = '#d6cebf'; g.fillRect(0, 1380, W, 700); g.fillStyle = '#bdb4a4'; g.fillRect(0, 1380, W, 14);
    const bx = lerp(1250, -60, arrive) - leave * 2300;
    const faces = [
      { x: 470, draw: D.passengerBust(CROWD[2].L, CROWD[2].shirt, { yaw: 0.3, look: [0.8, 0.1] }) },
      { x: 860, draw: D.passengerBust(CROWD[1].L, CROWD[1].shirt, { yaw: -0.12, look: [0.8, 0.2], extra: (gg) => { rr(gg, 130, 140, 64, 96, 10); gg.fillStyle = 'rgba(244,236,218,0.95)'; gg.fill(); ink(gg, 8); gg.fillStyle = '#b8743a'; gg.fillRect(137, 168, 50, 62); } }) },
      { x: 1250, draw: D.passengerBust(CROWD[0].L, CROWD[0].shirt, { yaw: -0.3, look: [-0.8, 0.1] }) },
    ];
    D.bus(g, bx, 1400, 1.0, { doors: hold(t, t0 + 0.5, t0 + 0.66, t0 + 1.3, t0 + 1.46), faces });
    const walk = sm(ramp(t, t0 + 0.35, t0 + 1.25));
    if (t < t0 + 1.3) {
      // she glances back over her shoulder at the scene as she reaches the door: the woman across the road gets a face
      const look = hold(t, t0 + 0.55, t0 + 0.68, t0 + 1.1, t0 + 1.22);
      const inn = sm(ramp(t, t0 + 1.1, t0 + 1.3));                                         // she steps up into the door and is gone (she vanished in one frame)
      g.save(); g.globalAlpha *= 1 - inn; g.translate(lerp(760, 300, walk) - inn * 30, 1500 - walk * 60 - inn * 40); g.scale(0.7 * (1 - inn * 0.12), 0.7 * (1 - inn * 0.12));
      blob(g, [[-150, -60], [150, -60], [176, 430], [-176, 430]]); fillInk(g, HER.coat, 9);
      shade(g, () => blob(g, [[-150, -60], [150, -60], [176, 430], [-176, 430]]), () => { g.beginPath(); g.rect(-200, -60, 120, 500); }, HER.coatD);
      if (look > 0.5) { g.save(); g.translate(-14, -196); g.scale(0.66, 0.66); D.headSide(g, HER, { lw: 13, dir: -1, look: 0.5, tilt: -0.12 }); g.restore(); }
      else { ell(g, 0, -190, 118, 126); fillInk(g, HER.hair, 9); }
      rr(g, 112, -40, 72, 210, 22); fillInk(g, '#6b4a33', 7);
      g.restore();
    }
    D.finish(g);
  }
  // 8b · "...the police will ever see": the officer at the car, your phone held up, your video's last frame on it
  function shotEvidence(g, t) {
    const cam = handheld(t, 0.3), p = sm(ramp(t, E.busEnd, E.lie));
    const bgL = layer('bgE'); bgL.save(); streetSoft(bgL, { s: 1.04 }); D.policeCar(bgL, 420, 1330, 0.7, { light: t * 1.6, glow: true }); bgL.restore(); blit(g, bgL, 8);
    g.save(); g.translate(230 + cam.x, 690 + cam.y); g.scale(1.02, 1.02);
    D.jacketFront(g, Object.assign({}, OFFICER, { radio: true, collar: '#2b2f34' }), { yaw: 0.7, lw: 6.5 });
    D.headSide(g, OFFICER, { lw: 6.5, dir: 1, look: 0.6, tilt: 0.06, anger: 0.25 });
    g.restore();
    const V = renderYours(E.recStop, { layer: 'vidY' });
    const pw = 340, ph = 604, px = 650 + cam.x, py = 1010 + cam.y - p * 14;
    g.save(); g.translate(px, py); g.rotate(-0.05);
    rr(g, -pw / 2 - 16, -ph / 2 - 16, pw + 32, ph + 32, 46); fillInk(g, '#0b0b0c', 6);
    g.save(); rr(g, -pw / 2, -ph / 2, pw, ph, 30); g.clip(); g.drawImage(V.g.canvas, -pw / 2, -ph / 2, pw, ph); g.restore();
    g.restore();
    sleeve(g, [px - 420, py + 470], px - 168, py + 210, -0.15, OFFICER.coat, OFFICER.coatD, 74, 6);
    hand(g, px - 168, py + 210, -0.15, OFFICER.skin, OFFICER.skinD, 'hold', { s: 1.25, side: 1, lw: 6 });
    D.finish(g);
  }
  // 9 · "He just went for me."
  function shotLie(g, t) {
    const cam = handheld(t, 0.3);
    const bgL = layer('bgL'); bgL.save(); streetSoft(bgL, { s: 1 });
    D.policeCar(bgL, 420, 1330, 0.66, { light: t * 1.6, rear: (gg) => { gg.save(); gg.translate(700, -300); gg.scale(0.34, 0.34); D.headFront(gg, YELLOW, { yaw: -0.3, lw: 12, anger: 0.4, pain: 0.4, flush: 0.5 }); gg.restore(); } });
    bgL.restore(); blit(g, bgL, 7);
    const talk = talkOf(t, 'b02');
    g.save(); g.translate(580 + cam.x, 760 + cam.y);
    D.jacketFront(g, BLUE, { yaw: -0.32, lw: 6.4, collar: BLUE.rib });
    // his right forearm across his chest, an ice pack on the wrist, his left hand holding it there
    const iy = 600;
    { const sh = [-252, 360]; const lift = 0.5 + 0.5 * sm(ramp(t, E.lie, E.lie + 0.5));
      const e = [-196, 690], w = [lerp(-120, -24, lift), lerp(640, 450, lift)], a = Math.atan2(w[1] - e[1], w[0] - e[0]);
      D.limb(g, sh, e, [w[0] - Math.cos(a) * 30, w[1] - Math.sin(a) * 30], 82, 72, 62, BLUE.coat, 6.4, BLUE.coatD);
      hand(g, w[0], w[1], a, BLUE.skin, BLUE.skinD, 'relax', { lw: 5.5, side: 1 });
      // a blue gel ice pack lying on the wrist: crimped ends, a snowflake (a pale wrap round the arm read as a plaster cast)
      g.save(); g.translate(w[0] - Math.cos(a) * 78, w[1] - Math.sin(a) * 78); g.rotate(a + Math.PI / 2 + 0.12);
      rr(g, -104, -62, 208, 124, 22); fillInk(g, '#7cc0ea', 6.4);
      g.fillStyle = 'rgba(70,150,215,0.55)'; ell(g, -30, 18, 46, 26); g.fill(); ell(g, 44, -16, 36, 20); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.55)'; rr(g, -76, -46, 70, 16, 8); g.fill();
      for (const x0 of [-104, 104]) { g.strokeStyle = D.INK; g.lineWidth = 3.5; g.beginPath(); for (let i = 0; i <= 8; i++) { const yy = -56 + i * 14; g.lineTo(x0 - Math.sign(x0) * (i % 2 ? 10 : 2), yy); } g.stroke(); }
      g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const an = k * Math.PI / 3, c = Math.cos(an) * 34, sn = Math.sin(an) * 34; g.beginPath(); g.moveTo(-c, -sn); g.lineTo(c, sn); g.stroke(); }
      g.restore(); }
    D.headFront(g, BLUE, { yaw: -0.36, lw: 6.2, look: [-0.85, 0.05], pain: 0.3, raise: 0.55, mouth: { open: talk * 0.55, teeth: 0.4 }, blink: bump(t, E.b02[1] + 0.1, E.b02[1] + 0.16, E.b02[1] + 0.24) });
    g.restore();
    g.save(); g.filter = 'blur(7px)'; blob(g, [[-120, 860], [240, 940], [290, 1400], [300, 2000], [-120, 2000]]); g.fillStyle = OFFICER.coat; g.fill(); g.restore();
    D.finish(g);
  }
  // 10 · yellow in the back of the police car, looking out at you as it pulls away
  function shotWindow(g, t) {
    const go = sm(ramp(t, E.car + 2.0, E.box + 0.1));
    const bgL = layer('bgW'); streetSoft(bgL, { s: 1.15, y: 120 }); blit(g, bgL, 9);
    g.save(); g.translate(go * 1100, 0);
    // more of the car, and the officer driving in front: with only the rear slope in frame it read as a windscreen, yellow as the driver
    D.policeCar(g, -705, 1600, 1.5, { light: t * 1.6, front: (gg) => {
      gg.save(); gg.translate(1012, -276); gg.scale(0.4, 0.4);
      blob(gg, [[-250, 900], [-240, 390], [-130, 300], [120, 300], [230, 390], [240, 900]]); fillInk(gg, OFFICER.coat, 15);
      D.headSide(gg, OFFICER, { lw: 15, dir: 1 }); gg.restore();
    }, rear: (gg) => {
      gg.save(); gg.translate(705, -284); gg.scale(0.45, 0.45);
      blob(gg, [[-300, 900], [-280, 420], [-200, 300], [-90, 260], [90, 260], [200, 300], [280, 420], [300, 900]]); fillInk(gg, YELLOW.coat, 14);
      D.headFront(gg, YELLOW, { yaw: 0.08, lw: 14, look: [0.05, 0.05], anger: 0.2, pain: 0.6, flush: 0.35, raise: 0.25, blink: bump(t, E.car + 1.4, E.car + 1.47, E.car + 1.56) });
      gg.restore();
    } });
    g.restore();
    D.finish(g);
    const w1 = (K.words('n04')[1] || { t0: E.car + 0.6 }).t0;
    const a = sm(ramp(t, w1 - 0.1, w1 + 0.2));
    title(g, 'CAMERA', 540, 410, 112, a); title(g, 'PERSPECTIVE BIAS', 540, 520, 90, a);   // 98 px touched x 950
  }
  // 11 · your phone, lowered in your hand: the face your camera found, boxed
  function shotBox(g, t) {
    const p = sm(ramp(t, E.box, E.last));
    const bgL = layer('bgX'); streetSoft(bgL, { s: 1.2, y: 200 }); blit(g, bgL, 10, 1);
    D.finish(g);
    const V = renderYours(E.y01[0] + 0.45, { layer: 'vidY' });
    const s = lerp(0.62, 1.55, sm(p)), fx = V.face[0], fy = V.face[1];
    g.save(); g.translate(lerp(540, 540, p), lerp(930, 900, p)); g.rotate(-0.03 * (1 - p)); g.scale(s, s); g.translate(-lerp(540, fx, sm(p)), -lerp(960, fy, sm(p)));
    rr(g, -26, -26, W + 52, H + 52, 98); fillInk(g, '#0b0b0c', 10);
    g.save(); rr(g, 0, 0, W, H, 72); g.clip(); g.drawImage(V.g.canvas, 0, 0);
    const pulse = 1 + 0.05 * Math.sin((t - E.box) * 6);
    D.faceBox(g, V.face[0], V.face[1], V.face[2] * pulse, 1); D.recUI(g, t, { sec: E.y01[0] + 0.45, rec: false, button: false });
    g.restore(); g.restore();
  }
  // 12 · the last picture: your video again, hers in the corner, synced; the elbow's point in yours, ringed
  function shotLast(g, t) {
    const u = replayU(t);
    const V = renderYours(u);
    const zf = 1 + 0.09 * sm(ramp(t, RPfreeze, E.last + 6.6)), zc = V.elbowAt || [540, 960];          // a slow push in on the ring while it holds
    g.save(); g.translate(zc[0], zc[1]); g.scale(zf, zf); g.translate(-zc[0], -zc[1]);
    g.drawImage(V.g.canvas, 0, 0);
    if (V.face) D.faceBox(g, V.face[0], V.face[1], V.face[2], V.faceA);
    g.restore();
    phoneFrame(g);
    D.recUI(g, t, { sec: u, rec: t < RPfreeze });
    { const fl = clamp(1 - (t - E.last) / 0.3); if (fl > 0) { g.save(); g.globalAlpha = 0.5 * fl * fl; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); } }   // a flash that fades (a flat hold read as a glitch)
    // hers, small, inside the safe lines
    const bx = 72, by = 990, bw = 300, bh = 534;                 // over blue's back, low left (on his head his ears stuck out either side)
    const S2 = renderSide(u, { zoom: 1.35, px: -60, py: 100 });
    g.save(); rr(g, bx - 9, by - 9, bw + 18, bh + 18, 32); fillInk(g, '#f1f1ef', 6);
    rr(g, bx, by, bw, bh, 22); g.clip(); g.drawImage(S2.canvas, bx, by, bw, bh); g.restore();
    g.save(); rr(g, bx + bw / 2 - 66, by + 16, 132, 40, 20); g.fillStyle = 'rgba(28,28,30,0.62)'; g.fill(); g.font = '600 28px Mono'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`00:${String(Math.floor(u + HER_OFF)).padStart(2, '0')}`, bx + bw / 2, by + 37); g.restore();
    // the ring round the elbow's point in yours
    const rp = sm(ramp(t, E.ring, E.ring + 0.45));
    if (rp > 0 && V.elbowAt) {
      const [ex, ey] = V.elbowAt;                                                       // (the push in is about this point, so it stays put)
      g.save(); g.lineCap = 'round'; g.beginPath(); g.arc(ex, ey, 108, -Math.PI / 2, -Math.PI / 2 + TAU * rp); g.strokeStyle = '#ff3b30'; g.lineWidth = 13; g.stroke(); g.restore();
    }
  }

  U.endcard();
  U.grain(0.05);
  C.start();
})();
