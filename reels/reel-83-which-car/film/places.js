// Reel 83 · the drawing kit, part 4: the places and things. The office (its front, the dad's desk), the map of his morning,
// the green hatchback side-on (driving, parked, its back door open), Mia in her rear-facing seat seen from the side, the fire
// engine (plain: no lettering or badge), the clock and the thermometer, your phone. Pure functions of their arguments.
(() => {
  const { clamp, lerp } = C;
  const { TAU, sstep, mj, R, ell, lg, rg, poly, txt, limb, arm, hand, headFront, profileDad, babyFace, bubble, PEOPLE } = D;
  const NAVY = '#13213a', SUN = '#ffd23f', RED = '#e2301a';
  const GREEN = '#22a873', GREEND = '#168055', GREENH = '#55cf9a';

  // ------------------------------------------------------------------ the green hatchback, side-on, facing right
  // (x, y) = the ground under the car's middle; s: 1 = about 560 long. o: inside(g) drawn in the windows' clip, door (rear door
  // open 0..1), wheelTurn (radians), bounce, lights
  function carSide(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y + (o.bounce ?? 0)); g.scale(s, s);
    g.fillStyle = 'rgba(28,36,56,0.25)'; ell(g, 0, 4, 300, 18); g.fill();
    // the body
    const body = () => { g.beginPath(); g.moveTo(-282, -46); g.lineTo(-286, -120); g.quadraticCurveTo(-284, -150, -250, -156); g.lineTo(-170, -160);
      g.lineTo(-120, -262); g.quadraticCurveTo(-110, -274, -86, -274); g.lineTo(96, -274); g.quadraticCurveTo(122, -272, 134, -256); g.lineTo(196, -168);
      g.lineTo(262, -150); g.quadraticCurveTo(290, -140, 290, -110); g.lineTo(290, -46); g.closePath(); };
    body(); g.fillStyle = lg(g, 0, -274, 0, -40, [0, GREENH], [0.35, GREEN], [1, GREEND]); g.fill();
    // the windows: rear (left of the B-pillar) and front, Mia and him inside
    const win = () => { g.beginPath(); g.moveTo(-160, -164); g.lineTo(-114, -256); g.lineTo(-10, -256); g.lineTo(-10, -164); g.closePath();
      g.moveTo(4, -164); g.lineTo(4, -256); g.lineTo(92, -256); g.quadraticCurveTo(114, -254, 122, -240); g.lineTo(176, -164); g.closePath(); };
    g.save(); win(); g.fillStyle = '#3b4a5a'; g.fill(); g.clip();
    g.fillStyle = '#cfe6f4'; g.fillRect(-170, -262, 360, 20);
    if (o.inside) o.inside(g);
    g.fillStyle = 'rgba(190,228,255,0.10)'; g.fillRect(-170, -262, 360, 100);
    g.restore();
    g.fillStyle = GREEND; g.fillRect(-10, -258, 14, 96);                                         // the B-pillar
    // door seams, handles, mirror, lights
    g.strokeStyle = 'rgba(0,60,30,0.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-10, -160); g.lineTo(-14, -50); g.moveTo(180, -160); g.lineTo(176, -56); g.stroke();
    g.fillStyle = GREEND; R(g, -70, -140, 34, 9, 4); g.fill(); R(g, 100, -140, 34, 9, 4); g.fill();
    g.fillStyle = '#20232b'; R(g, 168, -186, 30, 22, 8); g.fill();
    g.fillStyle = '#fff3cf'; R(g, 268, -138, 22, 30, 8); g.fill();
    g.fillStyle = '#c51f22'; R(g, -288, -140, 14, 34, 5); g.fill();
    g.fillStyle = '#d9dde4'; R(g, -292, -64, 584, 18, 8); g.fill();
    // the rear door, swung open toward us (a panel hinged at its front edge)
    if ((o.door ?? 0) > 0) {
      const d = o.door, xr = -10 - 150 * Math.cos(d * 1.45), dy = 30 * d;
      g.fillStyle = '#26313d'; poly(g, [[-160, -160], [-12, -160], [-14, -52], [-150, -52]]); g.fill();            // the doorway
      if (o.doorway) o.doorway(g);
      g.fillStyle = lg(g, -10, -260, xr, -40, [0, GREENH], [1, GREEND]);
      poly(g, [[-10, -262], [xr, -262 - dy * 0.2], [xr - 4, -52 + dy], [-12, -52]]); g.fill();
      g.fillStyle = 'rgba(59,74,90,0.9)'; poly(g, [[-12, -256], [xr + 8, -256 - dy * 0.2], [xr + 6, -168 + dy * 0.3], [-12, -166]]); g.fill();
    }
    // wheels
    for (const wx of [-186, 190]) { g.fillStyle = GREEND; ell(g, wx, -50, 62, 58); g.fill(); g.fillStyle = '#1b1d23'; ell(g, wx, -44, 50, 50); g.fill();
      g.save(); g.translate(wx, -44); g.rotate(o.wheelTurn ?? 0); g.fillStyle = '#9aa3b2'; ell(g, 0, 0, 22, 22); g.fill(); g.fillStyle = '#6b7380'; for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); R(g, -3, -20, 6, 14, 3); g.fill(); } g.restore(); }
    g.restore();
  }
  // inside the car, side-on: the dad at the wheel (profile, facing right) and Mia in her rear-facing seat behind him
  function driveInside(g, o = {}) {
    const L = PEOPLE.dad, tw = o.tw ?? 0;
    // the rear seat and her seat: a grey shell facing the back of the car (to our left), its canopy over her, her face in profile
    g.fillStyle = '#4b596b'; R(g, -150, -250, 40, 110, 12); g.fill();                             // the rear seat's back (left)
    miaSide(g, -64, -186, 1, { mode: o.miaMode || 'sleep', tw });
    // the front seat and him
    g.fillStyle = '#4b596b'; R(g, 20, -246, 40, 96, 12); g.fill();
    g.fillStyle = lg(g, 0, -214, 0, -150, [0, L.shirt], [1, L.shirtD]); R(g, 34, -206, 74, 70, 24); g.fill();
    g.save(); g.translate(78, -244); g.scale(-0.2, 0.2); profileDad(g, L, { smile: 0.4, lookX: 0 }); g.restore();
    g.strokeStyle = '#1d1f25'; g.lineWidth = 8; g.beginPath(); g.moveTo(140, -214); g.lineTo(152, -168); g.stroke();     // the wheel, edge on
    arm(g, [70, -188], [140, -186], { a: 38, b: 36, side: 1, w: 15, sleeve: L.shirt, sleeveD: L.shirtD, skin: L.skin, skinD: L.skinD, pose: 'grip', rot: -1.4, hs: 0.5 });
  }
  // Mia in her rear-facing seat, side-on: the shell's curve, the canopy, her face in profile toward the back of the car
  function miaSide(g, x, y, s, o = {}) {
    const L = PEOPLE.mia;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#7d8794'; g.beginPath(); g.moveTo(54, -40); g.quadraticCurveTo(66, 40, 10, 52); g.lineTo(-56, 52); g.quadraticCurveTo(-70, 20, -56, 0); g.lineTo(40, -50); g.closePath(); g.fill();
    // her: a blanket over her body, her face toward our left (the car's back)
    g.fillStyle = L.suit; R(g, -40, 4, 70, 40, 18); g.fill();
    g.save(); g.translate(-30, -8); g.scale(0.17, 0.17);
    // a simple profile: the round head, an ear, a closed (or open) eye, nose and mouth facing left
    g.fillStyle = L.skin; ell(g, 0, 0, 150, 140); g.fill();
    g.fillStyle = L.skinD; ell(g, 50, 10, 26, 34); g.fill();
    g.fillStyle = L.hair; g.beginPath(); g.moveTo(-60, -120); g.bezierCurveTo(-10, -170, 100, -150, 130, -70); g.bezierCurveTo(70, -110, 20, -120, -60, -120); g.fill();
    g.strokeStyle = '#3a2218'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath();
    if ((o.mode || 'sleep') === 'beam') { g.moveTo(-104, -8); g.quadraticCurveTo(-80, -30, -56, -8); } else { g.moveTo(-104, -10); g.quadraticCurveTo(-80, 8, -56, -10); }
    g.stroke();
    g.fillStyle = 'rgba(236,90,90,0.35)'; ell(g, -80, 40, 40, 26); g.fill();
    g.fillStyle = L.skin; ell(g, -150, 22, 22, 20); g.fill();
    g.restore();
    g.fillStyle = '#2aa79b'; g.beginPath(); g.moveTo(-64, -10); g.quadraticCurveTo(-20, -74, 52, -44); g.lineTo(44, -34); g.quadraticCurveTo(-14, -58, -54, -2); g.closePath(); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ the office: its front (for the rise), and the desk
  function officeFront(g, o = {}) {
    // a block of glass and white concrete, many windows; the dad's (o.win) on the third floor
    g.fillStyle = '#e8edf2'; g.fillRect(-400, -1400, 1900, 1800);
    for (let r = 0; r < 10; r++) for (let c = 0; c < 8; c++) {
      const x = -340 + c * 220, y = -1320 + r * 170;
      g.fillStyle = '#86bce3'; g.fillRect(x, y, 170, 120);
      g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x, y, 34, 120); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + 60, y, 14, 120);
    }
    if (o.win) { const [x, y] = o.win; g.fillStyle = '#ffe7a8'; g.fillRect(x - 85, y - 60, 170, 120); g.fillStyle = 'rgba(40,60,90,0.65)'; ell(g, x + 6, y + 10, 26, 30); g.fill(); g.fillRect(x - 28, y + 30, 70, 40); }
  }
  // the dad's desk, from in front: his monitor to our left (turned to him), her photo, the phone, the keyboard, a plant, the window
  // to our right with the car park far below. o: typing, phone (0..1: on the desk .. at his ear), lit (the phone's screen), turn, ...
  function deskScene(g, o = {}) {
    const L = PEOPLE.dad, tw = o.tw ?? 0;
    g.fillStyle = lg(g, 0, 0, 0, 1920, [0, '#f2ede4'], [1, '#e2dacb']); g.fillRect(-900, -400, 2880, 2720);
    // the window, right: sky and, far below, the car park (green dot: his car)
    g.fillStyle = '#ffffff'; g.fillRect(640, 260, 420, 700);
    g.fillStyle = lg(g, 0, 280, 0, 940, [0, '#7cc8ff'], [1, '#cdeeff']); g.fillRect(664, 284, 372, 652);
    g.fillStyle = '#b9b8b4'; g.fillRect(664, 700, 372, 236);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { g.fillStyle = ['#e8463a', '#ffc928', '#2f6fd6', GREEN, '#6b7380', '#f1f2f4', '#ffc928', '#2f6fd6'][i * 2 + j]; R(g, 690 + i * 86, 740 + j * 90, 60, 34, 8); g.fill(); }
    if (o.engine) {                                                                                 // the fire engine by his car, lights going
      g.fillStyle = '#d8262a'; R(g, 820, 800, 120, 46, 8); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(830, 812, 100, 6);
      const fl = (Math.floor(tw * 6) % 2); g.fillStyle = fl ? '#ff3b30' : '#ffffff'; R(g, 846, 792, 22, 10, 4); g.fill(); g.fillStyle = fl ? '#ffffff' : '#ff3b30'; R(g, 890, 792, 22, 10, 4); g.fill();
      for (let k = 0; k < 4; k++) { ell(g, 810 + k * 16, 878, 6, 10); g.fillStyle = NAVY; g.fill(); }
    }
    g.fillStyle = '#ffffff'; g.fillRect(840, 260, 16, 700); g.fillRect(640, 610, 420, 14);
    // the desk's back edge (he sits behind it)
    // him
    PPL.dadDesk(g, 470, 940, 1.0, o);
    // the desk top, in front of him
    g.fillStyle = lg(g, 0, 1180, 0, 1920, [0, '#c99a6a'], [1, '#a87a4c']); g.fillRect(-900, 1180, 2880, 1200);
    g.fillStyle = '#b0855a'; g.fillRect(-900, 1180, 2880, 18);
    // the monitor, to our left, turned toward him (we see its back edge and side)
    g.fillStyle = '#2b2f38'; poly(g, [[60, 640], [330, 700], [330, 1040], [60, 1100]]); g.fill();
    g.fillStyle = '#3a3f4a'; poly(g, [[330, 700], [350, 706], [350, 1034], [330, 1040]]); g.fill();
    g.fillStyle = '#2b2f38'; R(g, 180, 1060, 40, 130, 6); g.fill(); R(g, 110, 1180, 180, 24, 8); g.fill();
    // her photo in a frame, facing us, beside the monitor
    g.save(); g.translate(250, 1300); g.rotate(-0.06);
    g.fillStyle = '#ffffff'; R(g, -80, -110, 160, 200, 10); g.fill(); g.fillStyle = '#f9d77a'; g.fillRect(-64, -94, 128, 150);
    g.save(); g.beginPath(); g.rect(-64, -94, 128, 150); g.clip(); g.translate(0, -10); g.scale(0.34, 0.34); babyFace(g, { mode: 'beam' }); g.restore();
    g.fillStyle = '#d9c3a0'; poly(g, [[-30, 90], [30, 90], [50, 130], [-50, 130]]); g.fill();
    g.restore();
    // the keyboard, and his hands on it (typing) unless the phone's in his hand
    g.fillStyle = '#e9ebef'; R(g, 300, 1240, 360, 90, 14); g.fill(); g.fillStyle = '#cdd1d8'; for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) { R(g, 316 + c * 34, 1254 + r * 24, 28, 18, 4); g.fill(); }
    // the phone, on the desk to our right (lit when it rings) or in his hand
    const ph = o.phone ?? 0;
    const phoneOnDesk = ph < 0.25;
    if (phoneOnDesk) {
      g.save(); g.translate(760, 1290); g.rotate(0.12);
      R(g, -44, -80, 88, 160, 14); g.fillStyle = '#1b1f27'; g.fill();
      R(g, -38, -72, 76, 144, 10); g.fillStyle = (o.lit ?? 0) > 0 ? '#2ecc71' : '#2a3140'; g.fill();
      if ((o.lit ?? 0) > 0) { txt(g, 'DAYCARE', 0, -20, 22, '#ffffff', { align: 'center', kind: 'semi' }); ell(g, 0, 30, 20, 20); g.fillStyle = '#ffffff'; g.fill(); }
      g.restore();
      if ((o.lit ?? 0) > 0) { const ring = (Math.sin(tw * TAU * 5) > 0) ? 1 : 0; g.strokeStyle = `rgba(46,204,113,${0.5 * ring})`; g.lineWidth = 6; ell(g, 760, 1290, 110, 110); g.stroke(); }
    }
    // his arms, from his shoulders: the upper arms down his sides, the elbows on the desk, the forearms forward to the keys,
    // hands palms down with the fingers forward. His left (our right) brings the phone up to his ear: the elbow stays low and
    // out, the forearm rises to the ear, the hand wraps the phone from behind with the thumb in front.
    const rise = o.rise ?? 0, dy = -rise * 120;
    const SL = [470 - 168, 912 + dy], SR = [470 + 168, 912 + dy];
    const typ = o.typing ?? 0, k1 = Math.sin(tw * 17) * 5 * typ, k2 = Math.sin(tw * 13 + 1) * 5 * typ;
    const fore = (S, E, W, pose, rot, flip) => {
      limb(g, S, E, 66, 58, L.shirt, L.shirtD);
      const M = [lerp(S[0], E[0], 0.7), lerp(S[1], E[1], 0.7)]; limb(g, M, E, 54, 52, L.skin, L.skinD);
      limb(g, E, W, 54, 46, L.skin, L.skinD);
      if (pose) hand(g, pose, W[0], W[1], 2.1, rot, { skin: L.skin, skinD: L.skinD, flip });
    };
    // his right arm (our left): always on the desk; typing, or resting flat during the call
    const restL = o.phone > 0.25 ? 1 : 0;
    fore(SL, [262, 1170 + dy * 0.2], [lerp(392, 380, restL) + k1 * 0.4, lerp(1268, 1290, restL) + k1 + dy * 0.1], 'spread', Math.PI / 2 + 0.25, -1);
    if (ph < 0.25) {
      // typing, or reaching to the phone on the desk
      const u = sstep(0, 0.25, ph);
      fore(SR, [680, 1170 + dy * 0.2], [lerp(560, 730, u) + k2 * 0.4, lerp(1268, 1300, u) + k2 + dy * 0.1], u > 0.5 ? 'grip' : 'spread', Math.PI / 2 - 0.25, 1);
    } else {
      const u = mj(sstep(0.25, 1, ph));
      const ear = [470 + 96, 726 + 2 + dy];                                     // his left ear (our right)
      const E = [lerp(680, 690, u), lerp(1170, 1020, u) + dy * 0.6];
      const W = [lerp(730, ear[0] + 4, u), lerp(1300, ear[1] + 74, u)];
      limb(g, SR, E, 66, 58, L.shirt, L.shirtD);
      const M = [lerp(SR[0], E[0], 0.7), lerp(SR[1], E[1], 0.7)]; limb(g, M, E, 54, 52, L.skin, L.skinD);
      limb(g, E, W, 54, 46, L.skin, L.skinD);
      // the phone, upright against the ear, its back to us
      const P = [lerp(W[0], ear[0] + 6, u), lerp(W[1] - 40, ear[1] + 4, u)];
      g.save(); g.translate(P[0], P[1]); g.rotate(lerp(0.4, -0.06, u));
      R(g, -26, -70, 52, 140, 12); g.fillStyle = '#1b1f27'; g.fill(); R(g, -18, -60, 10, 40, 4); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill();
      // the hand round it: the palm behind its lower half, four fingers curled round its back edge, the thumb up its front
      g.fillStyle = lg(g, -30, 0, 30, 0, [0, L.skin], [1, L.skinD]); R(g, -30, -6, 62, 78, 26); g.fill();
      g.fillStyle = L.skinD; for (let i = 0; i < 4; i++) { R(g, 18, -22 + i * 20, 26, 17, 8); g.fill(); }
      g.fillStyle = L.skin; R(g, -36, -46, 20, 62, 10); g.fill();
      g.restore();
    }
  }

  // ------------------------------------------------------------------ the map of his morning
  // o: build (0..1), car (0..1 along his usual way), plan (0..1, the plan's glow)
  function mapScene(g, o = {}) {
    g.fillStyle = '#eef4e6'; g.fillRect(0, 0, 1080, 1920);
    // the street grid, soft
    g.strokeStyle = '#ffffff'; g.lineWidth = 34; g.lineCap = 'round';
    for (const x of [170, 495, 820]) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x, 1500); g.stroke(); }
    for (const y of [380, 720, 1060, 1380]) { g.beginPath(); g.moveTo(80, y); g.lineTo(1000, y); g.stroke(); }
    g.fillStyle = 'rgba(108,194,74,0.35)'; for (const [x, y] of [[332, 550], [657, 1220], [332, 1220], [657, 550]]) { R(g, x - 115, y - 120, 230, 240, 30); g.fill(); }
    const HOME = [170, 1380], WORK = [495, 380], DAY = [820, 1060];
    const b = o.build ?? 1;
    // his everyday way: home, up, across to work, worn in (a thick dark line)
    const usual = [HOME, [170, 720], [495, 720], WORK];
    const plan = [HOME, [820, 1380], DAY, [820, 720], [495, 720], WORK];
    const pathLen = (P) => P.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - P[i][0], q[1] - P[i][1]), 0);
    const along = (P, u) => { let d = u * pathLen(P); for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l) return [lerp(P[i - 1][0], P[i][0], d / l), lerp(P[i - 1][1], P[i][1], d / l), Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; d -= l; } const n = P.length - 1; return [P[n][0], P[n][1], 0]; };
    const strokeTo = (P, u) => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); let d = u * pathLen(P); for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l) { g.lineTo(lerp(P[i - 1][0], P[i][0], d / l), lerp(P[i - 1][1], P[i][1], d / l)); break; } g.lineTo(P[i][0], P[i][1]); d -= l; } g.stroke(); };
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(70,78,92,0.85)'; g.lineWidth = 30; strokeTo(usual, sstep(0, 0.5, b));
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 8; g.setLineDash([2, 16]); strokeTo(usual, sstep(0, 0.5, b)); g.setLineDash([]);
    // this morning's plan: through the daycare, dashed, glowing yellow
    const pl = o.plan ?? 1;
    g.strokeStyle = `rgba(255,190,0,${0.95 * (0.35 + 0.65 * pl)})`; g.lineWidth = 16; g.setLineDash([30, 22]); strokeTo(plan, sstep(0.3, 0.8, b)); g.setLineDash([]);
    // the places
    const pin = (P, label, icon, col, a) => {
      if (a <= 0) return;
      g.save(); g.globalAlpha *= a; g.translate(P[0], P[1]);
      g.fillStyle = 'rgba(19,33,58,0.25)'; ell(g, 4, 8, 62, 62); g.fill();
      g.fillStyle = col; ell(g, 0, 0, 62, 62); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 8; ell(g, 0, 0, 62, 62); g.stroke();
      icon(); g.restore();
      txt(g, label, P[0], P[1] + 118, 60, NAVY, { align: 'center', a, stroke: '#ffffff', sw: 0.18 });
    };
    pin(HOME, 'HOME', () => { g.fillStyle = '#ffffff'; poly(g, [[-30, 2], [0, -28], [30, 2]]); g.fill(); g.fillRect(-22, 0, 44, 28); }, '#e8463a', sstep(0, 0.2, b));
    pin(WORK, 'WORK', () => { g.fillStyle = '#ffffff'; g.fillRect(-22, -32, 44, 60); g.fillStyle = '#2f6fd6'; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) g.fillRect(-14 + c * 18, -24 + r * 17, 10, 10); }, '#2f6fd6', sstep(0.1, 0.3, b));
    pin(DAY, 'DAYCARE', () => { for (const [x, y, c] of [[-16, 8, '#ffd23f'], [12, 8, '#e8463a'], [-2, -16, '#ffffff']]) { g.fillStyle = c; R(g, x - 12, y - 12, 24, 24, 4); g.fill(); } }, '#22a873', sstep(0.25, 0.45, b));
    // the car: along the usual way, a green dot with a windscreen
    const cu = o.car ?? 0;
    if (cu > 0) { const [x, y, a] = along(usual, cu); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(19,33,58,0.3)'; R(g, -36, -20, 76, 46, 14); g.fill(); g.fillStyle = GREEN; R(g, -40, -24, 80, 48, 16); g.fill(); g.fillStyle = '#cfe6f4'; R(g, 8, -18, 20, 36, 6); g.fill(); g.restore(); }
  }

  // ------------------------------------------------------------------ the clock and the thermometer
  function clockText(g, t0, t1, u, x, y, size) {
    // minutes from t0 to t1 ("8:45" to "9:15"), counted up as u goes 0..1
    const m0 = t0[0] * 60 + t0[1], m1 = t1[0] * 60 + t1[1], m = Math.round(lerp(m0, m1, mj(u)));
    const s = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    g.fillStyle = 'rgba(19,33,58,0.86)'; R(g, x - size * 1.5, y - size * 0.95, size * 3, size * 1.25, size * 0.24); g.fill();
    txt(g, s, x, y, size, '#ffffff', { align: 'center', kind: 'mono' });
  }
  function thermometer(g, x, y, h, k, o = {}) {
    // a tube and a bulb, red rising with k (0..1)
    g.save(); g.translate(x, y);
    g.fillStyle = '#ffffff'; R(g, -26, -h, 52, h + 10, 26); g.fill(); ell(g, 0, 30, 46, 46); g.fill();
    g.strokeStyle = NAVY; g.lineWidth = 7; R(g, -26, -h, 52, h + 10, 26); g.stroke(); ell(g, 0, 30, 46, 46); g.stroke();
    g.fillStyle = RED; ell(g, 0, 30, 32, 32); g.fill(); R(g, -12, -h * k + 4, 24, h * k + 20, 12); g.fill();
    g.strokeStyle = NAVY; g.lineWidth = 3; for (let i = 1; i < 6; i++) { const yy = -h + i * h / 6; g.beginPath(); g.moveTo(26, yy); g.lineTo(40, yy); g.stroke(); }
    g.restore();
  }

  // ------------------------------------------------------------------ your phone, your hand (POV), calling
  function phonePOV(g, x, y, s, o = {}) {
    const L = { skin: '#d3a07a', skinD: '#b07e5a' };
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot ?? -0.08);
    // the forearm from the bottom right, a sleeve
    limb(g, [360, 760], [250, 470], 150, 128, '#3a4a6a', '#2b3852'); limb(g, [270, 520], [210, 380], 122, 112, L.skin, L.skinD);
    // the phone
    g.fillStyle = 'rgba(19,33,58,0.3)'; R(g, -196, -404, 400, 800, 54); g.fill();
    g.fillStyle = '#1b1f27'; R(g, -200, -410, 400, 800, 54); g.fill();
    g.fillStyle = lg(g, 0, -380, 0, 370, [0, '#e2301a'], [1, '#a81d12']); R(g, -182, -390, 364, 760, 40); g.fill();
    txt(g, 'EMERGENCY', 0, -200, 76, '#ffffff', { align: 'center' });
    const dots = Math.floor((o.tw ?? 0) * 3) % 4;
    txt(g, 'Calling' + '.'.repeat(dots), 0, -130, 40, 'rgba(255,255,255,0.9)', { align: 'center', kind: 'semi' });
    // the pulsing call button
    const pu = ((o.tw ?? 0) * 1.4) % 1;
    g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - pu)})`; g.lineWidth = 8; ell(g, 0, 200, 70 + pu * 70, 70 + pu * 70); g.stroke();
    g.fillStyle = '#ffffff'; ell(g, 0, 200, 70, 70); g.fill();
    g.fillStyle = '#e2301a'; g.save(); g.translate(0, 200); g.rotate(-0.7); R(g, -36, -10, 72, 20, 10); g.fill(); R(g, -38, -22, 18, 30, 8); g.fill(); R(g, 20, -22, 18, 30, 8); g.fill(); g.restore();
    // your grip: the palm behind the phone's lower right, four fingertips curled round its left edge, the thumb up its right edge
    g.fillStyle = L.skinD; for (let i = 0; i < 4; i++) { R(g, -226, 40 + i * 62, 46, 50, 22); g.fill(); }
    g.fillStyle = lg(g, 150, 160, 260, 400, [0, L.skin], [1, L.skinD]); g.beginPath(); g.moveTo(200, 120); g.quadraticCurveTo(250, 130, 250, 220); g.lineTo(250, 420); g.lineTo(150, 440); g.closePath(); g.fill();
    g.fillStyle = L.skin; g.save(); g.translate(206, 260); g.rotate(-0.45); R(g, -26, -110, 52, 150, 26); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; R(g, -14, -100, 26, 22, 10); g.fill(); g.restore();
    g.restore();
  }

  // ------------------------------------------------------------------ the fire engine, side-on (plain red, white stripe, lights)
  function fireEngine(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(28,36,56,0.25)'; ell(g, 0, 4, 420, 20); g.fill();
    g.fillStyle = lg(g, 0, -360, 0, -40, [0, '#ff5a4e'], [1, '#c01d20']); R(g, -420, -330, 840, 290, 20); g.fill();
    g.fillStyle = '#ff5a4e'; R(g, 230, -380, 190, 120, 18); g.fill();
    g.fillStyle = '#3b4a5a'; R(g, 260, -362, 140, 80, 10); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(-420, -150, 840, 22);
    g.fillStyle = '#c9ced6'; for (let i = 0; i < 4; i++) R(g, -390 + i * 150, -300, 120, 120, 8), g.fill();
    g.fillStyle = '#9aa3b2'; R(g, -400, -360, 560, 18, 8); g.fill();                              // the ladder on top
    g.fillStyle = '#7a828e'; for (let i = 0; i < 10; i++) g.fillRect(-390 + i * 56, -362, 8, 22);
    const fl = Math.floor((o.tw ?? 0) * 6) % 2;
    g.fillStyle = fl ? '#ff2a2a' : '#ffffff'; R(g, 250, -400, 50, 20, 8); g.fill(); g.fillStyle = fl ? '#ffffff' : '#ff2a2a'; R(g, 340, -400, 50, 20, 8); g.fill();
    if (fl) { g.save(); g.globalAlpha *= 0.35; ell(g, 275, -390, 90, 50); g.fillStyle = rg(g, 275, -390, 0, 90, [0, 'rgba(255,60,60,1)'], [1, 'rgba(255,60,60,0)']); g.fill(); g.restore(); }
    for (const wx of [-280, 280]) { g.fillStyle = '#1b1d23'; ell(g, wx, -40, 66, 66); g.fill(); g.fillStyle = '#9aa3b2'; ell(g, wx, -40, 26, 26); g.fill(); }
    g.restore();
  }

  window.PL = { carSide, driveInside, miaSide, officeFront, deskScene, mapScene, clockText, thermometer, phonePOV, fireEngine, GREEN, GREEND, GREENH };
})();
