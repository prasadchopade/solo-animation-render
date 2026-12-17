// Reel 83 · the drawing kit, part 2: the cars and the car park. Cars are drawn front-on from a little above (we see the bonnet,
// the windscreen and the roof), with their insides behind the glass: far things (the rear seat, its headrests) sit higher up the
// windscreen than near ones (the front seats, the dashboard). Number 1, the minivan, is parked nose-in, so it shows its back.
// Units: a car's local frame has its origin on the ground under the middle of its front (or back) bumper, x right, y up negative;
// at s = 1 a hatchback is about 390 wide. All pure functions of their arguments.
(() => {
  const { clamp, lerp } = C;
  const { TAU, sstep, mj, R, ell, lg, rg, poly, txt, babyFace, headFront, PEOPLE } = D;

  // the body shapes: the front face's top (yF), the windscreen's base (yB) and top (yT), the roof's top (yR), half-widths
  const SHAPE = {
    hatch:  { w: 188, yF: -92, wF: 186, yB: -136, wB: 168, yT: -316, wT: 134, yR: -338, wR: 126, wheel: 54 },
    saloon: { w: 190, yF: -84, wF: 188, yB: -146, wB: 168, yT: -314, wT: 130, yR: -334, wR: 122, wheel: 52 },
    suv:    { w: 200, yF: -116, wF: 198, yB: -168, wB: 178, yT: -330, wT: 144, yR: -356, wR: 136, wheel: 60 },
  };
  const NAVY = '#13213a';

  // ------------------------------------------------------------------ a car from the front
  // spec: { type, body, bodyD, bodyH, inside(g, geo, o) }, o: { tw, shade (sunshade), rumble, grey (eliminated), plate }
  function carFront(g, x, y, s, spec, o = {}) {
    const S = SHAPE[spec.type];
    g.save(); g.translate(x, y + (o.rumble ?? 0)); g.scale(s, s);
    const B = spec.body, BD = spec.bodyD, BH = spec.bodyH;
    // the shadow on the ground, cast down and to the right by a morning sun up on the left
    g.fillStyle = 'rgba(28,36,56,0.26)'; g.beginPath(); g.moveTo(-S.w + 10, -6); g.lineTo(S.w + 6, -6); g.lineTo(S.w + 62, 24); g.lineTo(-S.w + 70, 30); g.closePath(); g.fill();
    // wheels
    g.fillStyle = '#1b1d23'; R(g, -S.w + 6, -S.wheel - 4, 46, S.wheel + 6, 14); g.fill(); R(g, S.w - 52, -S.wheel - 4, 46, S.wheel + 6, 14); g.fill();
    // the side mirrors
    for (const k of [-1, 1]) { g.fillStyle = BD; ell(g, k * (S.wB + 26), S.yB + 4, 26, 16, k * -0.2); g.fill(); g.fillStyle = '#20232b'; ell(g, k * (S.wB + 30), S.yB + 6, 14, 9, k * -0.2); g.fill(); }
    // the roof and the pillars round the windscreen
    g.fillStyle = lg(g, 0, S.yR, 0, S.yT, [0, BH], [1, B]);
    g.beginPath(); g.moveTo(-S.wB - 10, S.yB); g.lineTo(-S.wT - 8, S.yT); g.quadraticCurveTo(-S.wR, S.yR, -S.wR + 18, S.yR); g.lineTo(S.wR - 18, S.yR); g.quadraticCurveTo(S.wR, S.yR, S.wT + 8, S.yT); g.lineTo(S.wB + 10, S.yB); g.closePath(); g.fill();
    // the glass and what's behind it
    const glass = () => { g.beginPath(); g.moveTo(-S.wB, S.yB); g.lineTo(-S.wT, S.yT + 4); g.quadraticCurveTo(0, S.yT - 6, S.wT, S.yT + 4); g.lineTo(S.wB, S.yB); g.closePath(); };
    g.save(); glass(); g.fillStyle = '#33414f'; g.fill(); g.clip();
    const geo = { S, H: S.yB - S.yT, yB: S.yB, yT: S.yT, wB: S.wB, wT: S.wT };
    if (!o.shade) { interiorBase(g, geo, spec, o); if (spec.inside) spec.inside(g, geo, o); interiorFront(g, geo, spec, o); }
    else sunshade(g, geo, o);
    // the glass itself: a faint sky tint and one soft band of glare on the passenger side, clear of the middle
    g.fillStyle = 'rgba(190,228,255,0.10)'; g.fillRect(-S.wB - 10, S.yT - 10, (S.wB + 10) * 2, geo.H + 20);
    if (!o.shade) { g.fillStyle = 'rgba(255,255,255,0.16)'; poly(g, [[-S.wB + 8, S.yB], [-S.wB + 52, S.yB], [-S.wT + 26, S.yT], [-S.wT - 4, S.yT]]); g.fill(); }
    g.restore();
    // the bonnet, catching the sun
    g.fillStyle = lg(g, 0, S.yB, 0, S.yF, [0, BH], [1, B]);
    g.beginPath(); g.moveTo(-S.wB - 12, S.yB); g.lineTo(S.wB + 12, S.yB); g.lineTo(S.wF, S.yF); g.lineTo(-S.wF, S.yF); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.08)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-60, S.yB + 6); g.lineTo(-74, S.yF - 4); g.moveTo(60, S.yB + 6); g.lineTo(74, S.yF - 4); g.stroke();
    // the wiper blades along the bottom of the glass
    g.strokeStyle = '#1d1f25'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-S.wB + 30, S.yB - 4); g.lineTo(-20, S.yB - 12); g.moveTo(16, S.yB - 4); g.lineTo(S.wB - 50, S.yB - 12); g.stroke();
    // the front face: lights, grille, bumper, a blank plate
    g.fillStyle = lg(g, 0, S.yF, 0, -10, [0, B], [1, BD]);
    g.beginPath(); g.moveTo(-S.wF, S.yF); g.lineTo(S.wF, S.yF); g.lineTo(S.w, -40); g.quadraticCurveTo(S.w - 4, -14, S.w - 30, -12); g.lineTo(-S.w + 30, -12); g.quadraticCurveTo(-S.w + 4, -14, -S.w, -40); g.closePath(); g.fill();
    for (const k of [-1, 1]) { ell(g, k * (S.w - 52), S.yF + 26, 32, 18, k * 0.08); g.fillStyle = '#f7f1dc'; g.fill(); ell(g, k * (S.w - 52), S.yF + 26, 18, 10, k * 0.08); g.fillStyle = '#ffe9a8'; g.fill(); }
    g.fillStyle = '#262a33'; R(g, -64, S.yF + 22, 128, 22, 10); g.fill();
    g.fillStyle = '#d9dde4'; R(g, -S.w + 4, -44, (S.w - 4) * 2, 20, 10); g.fill();
    g.fillStyle = '#f5f6f2'; R(g, -40, -42, 80, 20, 4); g.fill(); g.fillStyle = 'rgba(40,50,70,0.35)'; for (let i = 0; i < 5; i++) g.fillRect(-31 + i * 13.5, -37, 8, 10);
    if (o.grey) { g.fillStyle = `rgba(240,242,245,${0.55 * o.grey})`; g.fillRect(-S.w - 40, S.yR - 10, (S.w + 40) * 2, -S.yR + 20); }
    g.restore();
    return { top: y + S.yR * s };
  }
  // the inside, far to near: the rear window's light, the rear seat and its three headrests, then (after the car's own things)
  // the front seats, their headrests, the dashboard and the wheel (a left-hand-drive car: the wheel on our right)
  function interiorBase(g, geo) {
    const { yB, yT, H, wT, wB } = geo;
    g.fillStyle = '#cfe6f4'; g.fillRect(-wB, yT - 10, wB * 2, H * 0.1 + 10);                     // the rear window, daylight
    g.fillStyle = '#4b596b'; g.fillRect(-wB, yT + H * 0.1, wB * 2, H * 0.4);                       // the rear seat's back
    g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = -2; i <= 2; i++) g.fillRect(i * wT * 0.36 - 2, yT + H * 0.12, 4, H * 0.36);
    for (const k of [-1, 0, 1]) { R(g, k * wT * 0.62 - 22, yT + H * 0.06, 44, H * 0.13, 10); g.fillStyle = '#56667a'; g.fill(); }
    g.fillStyle = '#3e4a5a'; g.fillRect(-wB, yT + H * 0.48, wB * 2, H * 0.1);                      // the rear cushion's edge
  }
  function interiorFront(g, geo, spec, o) {
    const { yB, yT, H, wB } = geo;
    for (const k of [-1, 1]) {
      const x = k * wB * 0.47;
      if (o.driverIn && k === 1) continue;                                                        // the man's seat is drawn with him
      g.fillStyle = '#56667a'; R(g, x - 30, yT + H * 0.46, 60, H * 0.12, 12); g.fill();           // headrest
      g.fillStyle = '#4b596b'; R(g, x - 48, yT + H * 0.6, 96, H * 0.42, 18); g.fill();            // seat back
      g.fillStyle = 'rgba(255,255,255,0.06)'; R(g, x - 36, yT + H * 0.64, 72, H * 0.3, 12); g.fill();
    }
    if (spec.extraFront) spec.extraFront(g, geo, o);
    g.fillStyle = '#20252e'; R(g, -wB - 10, yB - H * 0.12, (wB + 10) * 2, H * 0.14, 6); g.fill();   // the dashboard
    g.strokeStyle = '#15181e'; g.lineWidth = 9; ell(g, wB * 0.47, yB - H * 0.13, 40, 13); g.stroke(); // the wheel's rim
    g.fillStyle = '#15181e'; R(g, -4, yT - 6, 8, H * 0.03, 3); g.fill(); R(g, -20, yT + H * 0.0, 40, 9, 4); g.fill();   // the rear-view mirror, small, at the very top
  }
  function sunshade(g, geo) {
    const { yB, yT, H, wB } = geo;
    for (let i = -10; i < 10; i++) {                                       // an accordion of silver folds
      g.fillStyle = i % 2 ? '#d9dee6' : '#b3bac5';
      g.fillRect(i * wB * 0.1, yT - 10, wB * 0.1 + 1, H + 20);
    }
    g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = -10; i < 10; i += 2) g.fillRect(i * wB * 0.1 + 2, yT, 3, H);
    g.fillStyle = '#9aa2ae'; R(g, -30, yT - 10, 60, H * 0.2, 14); g.fill();                    // the notch round the mirror's stalk
  }

  // ------------------------------------------------------------------ what's inside each car
  // 4: the rear-facing infant seat in the middle of the back, its grey shell facing us, its teal canopy up; on the middle
  // headrest above it, the baby mirror, and in the mirror, Mia's face. o.miaMode, o.flush, o.sweat
  function insideMia(g, geo, o) {
    const { yT, H, wT } = geo;
    // the mirror, strapped to the middle headrest (bigger than the headrest, as baby mirrors are)
    mirrorMia(g, 0, yT + H * 0.245, 1, o);
    // the shell's back and the canopy, just below the mirror
    g.fillStyle = '#7d8794'; R(g, -50, yT + H * 0.36, 100, H * 0.24, 24); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)'; R(g, -40, yT + H * 0.39, 34, H * 0.16, 14); g.fill();
    g.fillStyle = '#2aa79b'; g.beginPath(); g.moveTo(-54, yT + H * 0.39); g.quadraticCurveTo(0, yT + H * 0.33, 54, yT + H * 0.39); g.lineTo(50, yT + H * 0.43); g.quadraticCurveTo(0, yT + H * 0.37, -50, yT + H * 0.43); g.closePath(); g.fill();
    g.fillStyle = '#5b6573'; R(g, -56, yT + H * 0.56, 112, 10, 5); g.fill();                    // the base
  }
  // the baby mirror: a soft, rounded frame on two straps, and in it (reversed, as a mirror is) her face against the canopy's teal
  function mirrorMia(g, x, y, k, o = {}) {
    g.save(); g.translate(x, y); g.scale(k, k);
    g.fillStyle = '#56667a'; R(g, -34, -58, 68, 44, 12); g.fill();                              // the headrest it's strapped to
    g.strokeStyle = '#1e2229'; g.lineWidth = 6; g.beginPath(); g.moveTo(-46, -12); g.lineTo(-34, -40); g.moveTo(46, -12); g.lineTo(34, -40); g.stroke();   // its straps round the headrest
    g.fillStyle = '#3a3f48'; R(g, -47, -33, 94, 66, 24); g.fill();                              // a dark, soft frame
    g.save(); R(g, -40, -26, 80, 52, 19); g.clip();
    g.fillStyle = '#86aeb9'; g.fillRect(-48, -34, 96, 68);                                        // the reflected canopy and seat
    g.fillStyle = '#2aa79b'; g.beginPath(); g.moveTo(-48, -26); g.quadraticCurveTo(0, -40, 48, -26); g.lineTo(48, -18); g.quadraticCurveTo(0, -31, -48, -18); g.closePath(); g.fill();
    g.save(); g.translate(0, 7); g.scale(0.172, 0.172); g.scale(-1, 1); babyFace(g, { mode: o.miaMode || 'sleep', flush: o.flush ?? 0.6, sweat: o.sweat }); g.restore();
    g.fillStyle = 'rgba(255,255,255,0.16)'; poly(g, [[-36, -28], [-20, -28], [-40, 24], [-48, 24]]); g.fill();
    g.restore();
    g.restore();
  }
  // 3: a forward-facing child seat behind the passenger with a teddy strapped in, a knitted hat on its head
  function insideTeddy(g, geo, o) {
    const { yT, H, wT } = geo, x = -wT * 0.58, y = yT + H * 0.3;
    g.fillStyle = '#d6393a'; R(g, x - 40, y - 34, 80, 96, 22); g.fill();                          // the seat's red shell
    g.fillStyle = '#a82a2b'; R(g, x - 30, y - 22, 60, 80, 16); g.fill();
    teddy(g, x, y + 4, 1, o);
  }
  function teddy(g, x, y, k, o = {}) {
    g.save(); g.translate(x, y); g.scale(k, k);
    g.fillStyle = '#9a6a3e'; R(g, -24, 6, 48, 40, 16); g.fill();                                // body
    g.strokeStyle = '#2a2f38'; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, 6); g.lineTo(-12, 44); g.moveTo(14, 6); g.lineTo(12, 44); g.stroke();   // harness
    for (const kx of [-1, 1]) { ell(g, kx * 18, -20, 9, 9); g.fillStyle = '#9a6a3e'; g.fill(); ell(g, kx * 18, -20, 4.5, 4.5); g.fillStyle = '#7a4e2a'; g.fill(); }   // round ears
    ell(g, 0, -4, 22, 20); g.fillStyle = '#a8764a'; g.fill();                                    // head
    ell(g, 0, 3, 10, 7); g.fillStyle = '#e3c3a0'; g.fill(); ell(g, 0, 0, 4, 3); g.fillStyle = '#2a1a12'; g.fill();   // snout and nose
    for (const kx of [-1, 1]) { ell(g, kx * 8, -8, 3.2, 3.2); g.fillStyle = '#111'; g.fill(); }  // button eyes
    // the knitted hat: stripes and a bobble
    g.fillStyle = '#3f7fd0'; g.beginPath(); g.moveTo(-21, -12); g.quadraticCurveTo(-20, -34, 0, -36); g.quadraticCurveTo(20, -34, 21, -12); g.closePath(); g.fill();
    g.fillStyle = '#f2f2f2'; g.fillRect(-21, -19, 42, 4); g.fillRect(-19, -27, 38, 3);
    ell(g, 0, -38, 6, 6); g.fillStyle = '#f2f2f2'; g.fill();
    g.restore();
  }
  // 5: a man asleep at the wheel with the engine on for the air conditioning: head back and to one side, mouth open, cap
  function insideNapper(g, geo, o) {
    const { yB, yT, H, wB } = geo, x = wB * 0.47, L = PEOPLE.napper, tw = o.tw ?? 0;
    // his reclined seat
    g.fillStyle = '#56667a'; R(g, x - 32, yT + H * 0.36, 64, H * 0.13, 12); g.fill();
    g.fillStyle = '#4b596b'; R(g, x - 50, yT + H * 0.5, 100, H * 0.5, 18); g.fill();
    // shoulders and chest, breathing
    const br = Math.sin(tw * TAU * 0.25) * 2;
    g.fillStyle = L.shirt; g.beginPath(); g.moveTo(x - 50, yB); g.bezierCurveTo(x - 52, yT + H * 0.62 - br, x - 30, yT + H * 0.56 - br, x, yT + H * 0.56 - br); g.bezierCurveTo(x + 30, yT + H * 0.56 - br, x + 52, yT + H * 0.62 - br, x + 50, yB); g.closePath(); g.fill();
    // the head, tipped back and to our left (his right), a nod at 7 s that drops it further
    const nod = o.nod ?? 0, awake = o.awake ?? 0;
    g.save(); g.translate(x - 4 - nod * 4, yT + H * 0.42 + nod * 6); g.rotate(-0.32 - nod * 0.14 + awake * 0.32); g.scale(0.15, 0.15);
    const op = awake > 0.5 ? 0 : 0.28 + 0.06 * Math.sin(tw * TAU * 0.25);
    headFront(g, { ...L, brow: 12, ew: 40, eh: 22 }, { op, close: awake > 0.5 ? 0 : 1, helmet: false, turn: 0, smile: awake > 0.5 ? 0.6 : 0 });
    // his cap (on top of the short hair)
    g.fillStyle = L.cap; g.beginPath(); g.moveTo(-190, -150); g.bezierCurveTo(-200, -300, 200, -300, 190, -150); g.closePath(); g.fill();
    g.fillStyle = '#243a62'; g.beginPath(); g.moveTo(-200, -150); g.quadraticCurveTo(0, -120, 200, -150); g.quadraticCurveTo(210, -110, 150, -104); g.quadraticCurveTo(0, -126, -150, -104); g.quadraticCurveTo(-210, -110, -200, -150); g.closePath(); g.fill();
    g.restore();
  }
  // 6: nothing but a navy jacket over the passenger seat
  function insideJacket(g, geo) {
    const { yT, H, wB } = geo, x = -wB * 0.47;
    g.fillStyle = '#2a3a5c'; g.beginPath(); g.moveTo(x - 44, yT + H * 0.62); g.quadraticCurveTo(x, yT + H * 0.56, x + 44, yT + H * 0.62); g.lineTo(x + 40, yT + H * 0.84); g.quadraticCurveTo(x, yT + H * 0.9, x - 40, yT + H * 0.84); g.closePath(); g.fill();
    g.strokeStyle = '#1b2742'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, yT + H * 0.58); g.lineTo(x - 4, yT + H * 0.86); g.stroke();
  }

  // ------------------------------------------------------------------ number 1: the minivan, nose-in, from the back
  function vanRear(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const B = '#e8463a', BD = '#b8302a', BH = '#ff7a64';
    g.fillStyle = 'rgba(28,36,56,0.26)'; g.beginPath(); g.moveTo(-190, -6); g.lineTo(196, -6); g.lineTo(256, 26); g.lineTo(-130, 32); g.closePath(); g.fill();
    g.fillStyle = '#1b1d23'; R(g, -194, -66, 46, 66, 14); g.fill(); R(g, 148, -66, 46, 66, 14); g.fill();
    // the body: a tall box with a rounded roof
    g.fillStyle = lg(g, 0, -350, 0, -20, [0, BH], [0.35, B], [1, BD]);
    g.beginPath(); g.moveTo(-198, -30); g.lineTo(-196, -282); g.quadraticCurveTo(-190, -338, -140, -342); g.lineTo(140, -342); g.quadraticCurveTo(190, -338, 196, -282); g.lineTo(198, -30); g.closePath(); g.fill();
    // the back window and what's behind it: the last row's backs, toys on the shelf, the back of a child seat
    g.save(); g.beginPath(); g.moveTo(-164, -184); g.lineTo(-156, -304); g.quadraticCurveTo(-150, -320, -130, -320); g.lineTo(130, -320); g.quadraticCurveTo(150, -320, 156, -304); g.lineTo(164, -184); g.closePath(); g.fillStyle = '#3a4757'; g.fill(); g.clip();
    g.fillStyle = '#cfe6f4'; g.fillRect(-170, -330, 340, 34);                                     // light through the windscreen beyond
    g.fillStyle = '#58687b'; R(g, -150, -282, 136, 70, 16); g.fill(); R(g, 14, -282, 136, 70, 16); g.fill();   // the last row's seat backs
    g.fillStyle = '#5b6370'; R(g, -112, -300, 70, 44, 18); g.fill();                              // the child seat's back, above them
    g.fillStyle = '#4a515c'; R(g, -102, -292, 50, 30, 12); g.fill();
    // toys along the shelf: a giraffe, a ball, a truck
    g.fillStyle = '#f4b630'; R(g, 40, -236, 14, 34, 6); g.fill(); ell(g, 54, -240, 14, 9); g.fill();
    g.fillStyle = '#8a5a20'; for (const [px, py] of [[44, -226], [48, -214]]) { ell(g, px, py, 3, 3); g.fill(); }
    g.fillStyle = '#3aa0e8'; ell(g, 94, -204, 15, 15); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(80, -206, 28, 4);
    g.fillStyle = '#29b36a'; R(g, -40, -212, 40, 18, 5); g.fill(); g.fillStyle = '#1b1d23'; ell(g, -32, -194, 5, 5); g.fill(); ell(g, -8, -194, 5, 5); g.fill();
    g.fillStyle = '#2d3a49'; g.fillRect(-170, -196, 340, 14);                                     // the shelf
    g.fillStyle = 'rgba(190,228,255,0.12)'; g.fillRect(-170, -330, 340, 160);
    g.fillStyle = 'rgba(255,255,255,0.15)'; poly(g, [[110, -320], [140, -320], [90, -184], [60, -184]]); g.fill();
    g.restore();
    // the BABY ON BOARD diamond, on the inside of the glass, lower left
    g.save(); g.translate(-104, -224); g.rotate(Math.PI / 4);
    g.fillStyle = '#ffd400'; R(g, -32, -32, 64, 64, 6); g.fill(); g.strokeStyle = '#1b1d23'; g.lineWidth = 4; R(g, -28, -28, 56, 56, 4); g.stroke();
    g.restore();
    txt(g, 'BABY', -104, -230, 15, '#1b1d23', { align: 'center', kind: 'semi' }); txt(g, 'ON BOARD', -104, -214, 11, '#1b1d23', { align: 'center', kind: 'semi' });
    // tail lights (they blink at o.blink), the tailgate's handle, bumper and plate
    const bl = o.blink ?? 0;
    for (const k of [-1, 1]) {
      R(g, k * 186 - (k > 0 ? 22 : 0), -250, 22, 120, 8); g.fillStyle = '#c51f22'; g.fill();
      R(g, k * 186 - (k > 0 ? 22 : 0), -150, 22, 30, 6); g.fillStyle = bl > 0 ? '#ffb020' : '#e08a2a'; g.fill();
      if (bl > 0) { g.save(); g.globalAlpha *= bl; ell(g, k * 175, -136, 46, 34); g.fillStyle = rg(g, k * 175, -136, 0, 46, [0, 'rgba(255,190,60,0.9)'], [1, 'rgba(255,190,60,0)']); g.fill(); g.restore(); }
    }
    g.fillStyle = BD; R(g, -40, -170, 80, 14, 7); g.fill();
    g.fillStyle = '#d9dde4'; R(g, -194, -56, 388, 26, 10); g.fill();
    g.fillStyle = '#f5f6f2'; R(g, -44, -96, 88, 26, 4); g.fill(); g.fillStyle = 'rgba(40,50,70,0.35)'; for (let i = 0; i < 5; i++) g.fillRect(-34 + i * 15, -90, 9, 13);
    if (o.grey) { g.fillStyle = `rgba(240,242,245,${0.55 * o.grey})`; g.fillRect(-220, -350, 440, 360); }
    g.restore();
    return { top: y - 342 * s };
  }

  // ------------------------------------------------------------------ the six, and where they stand
  const CARS = {
    1: { kind: 'van' },
    2: { type: 'hatch', body: '#ffc928', bodyD: '#e0a10c', bodyH: '#ffe27a', shade: true },
    3: { type: 'saloon', body: '#2f6fd6', bodyD: '#1f4fa6', bodyH: '#5b93ee', inside: insideTeddy },
    4: { type: 'hatch', body: '#22a873', bodyD: '#168055', bodyH: '#55cf9a', inside: insideMia },
    5: { type: 'suv', body: '#6b7380', bodyD: '#4c535e', bodyH: '#949ca8', inside: insideNapper, driverIn: true },
    6: { type: 'saloon', body: '#f1f2f4', bodyD: '#c9ced6', bodyH: '#ffffff', inside: insideJacket },
  };
  // bay centres (x) and the ground line under each front (y), in frame 0's coordinates
  const BAY = { 1: [300, 852], 2: [740, 852], 3: [300, 1182], 4: [740, 1182], 5: [300, 1512], 6: [740, 1512] };
  const CAR_S = 1.03;

  function drawCar(g, n, o = {}) {
    const [x, y] = BAY[n], c = CARS[n];
    if (c.kind === 'van') return vanRear(g, x, y, CAR_S, o);
    return carFront(g, x, y, CAR_S, c, { ...o, shade: c.shade, driverIn: c.driverIn });
  }
  // a number tag: a white disc with a navy number (o.grey: eliminated)
  function tag(g, x, y, n, o = {}) {
    const gr = o.grey ?? 0, lit = o.lit ?? 0;
    g.save(); g.translate(x, y); const k = 1 + 0.18 * lit; g.scale(k, k);
    g.fillStyle = 'rgba(19,33,58,0.3)'; ell(g, 2, 5, 33, 33); g.fill();
    g.fillStyle = gr > 0 ? `rgb(${lerp(255, 196, gr)},${lerp(255, 200, gr)},${lerp(255, 208, gr)})` : '#ffffff'; ell(g, 0, 0, 33, 33); g.fill();
    g.lineWidth = 4; g.strokeStyle = lit > 0 ? '#ffd23f' : 'rgba(19,33,58,0.9)'; ell(g, 0, 0, 33, 33); g.stroke();
    txt(g, String(n), 0, 16, 48, gr > 0 ? '#8a93a3' : NAVY, { align: 'center' });
    g.restore();
  }
  // where each tag sits: on the roof's top edge
  function tagAt(n) { const [x, y] = BAY[n], c = CARS[n]; if (c.kind === 'van') return [x, y - 146 * CAR_S]; const S = SHAPE[c.type]; return [x, y + (S.yB + S.yF) / 2 * CAR_S - 2]; }

  // ------------------------------------------------------------------ the place
  // the ground, the bay lines, and at the top the supermarket's front with the office block behind it (under the title)
  function ground(g) {
    g.fillStyle = lg(g, 0, 505, 0, 2000, [0, '#b9b8b4'], [1, '#a9a8a4']); g.fillRect(-200, 505, 1480, 1700);
    const r = C.mulberry32(5);
    for (let i = 0; i < 30; i++) { const x = r() * 1200 - 60, y = 540 + r() * 1400, w = 60 + r() * 200; g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(40,44,52,0.035)'; ell(g, x, y, w, w * 0.35); g.fill(); }
    for (let i = 0; i < 7; i++) { const x = r() * 1000 + 40, y = 600 + r() * 1200; g.fillStyle = 'rgba(40,40,48,0.07)'; ell(g, x, y, 24 + r() * 26, 8 + r() * 7); g.fill(); }
    // along the bottom: the walkway's zebra crossing, a kerb, planting
    g.fillStyle = 'rgba(250,250,246,0.92)'; for (let i = 0; i < 9; i++) g.fillRect(70 + i * 108, 1640, 62, 110);
    g.fillStyle = '#ffd23f'; g.fillRect(-200, 1780, 1480, 12);
    g.fillStyle = '#6cc24a'; g.fillRect(-200, 1792, 1480, 200); g.fillStyle = '#4ea53a'; for (let i = 0; i < 18; i++) { ell(g, -150 + i * 80, 1800, 46, 22); g.fill(); }
    // the bay lines: white, between and beside the cars of each row
    g.fillStyle = '#f4f4f0';
    for (const yb of [852, 1182, 1512]) for (const x of [86, 520, 958]) { g.save(); g.translate(x, yb); g.transform(1, 0, -0.06, 1, 0, 0); g.fillRect(-5, -300, 10, 300); g.restore(); }
    for (const yb of [852, 1182, 1512]) { g.fillStyle = 'rgba(244,244,240,0.9)'; g.fillRect(80, yb + 6, 880, 8); }
  }
  function backdrop(g, o = {}) {
    // the sky
    g.fillStyle = lg(g, 0, -400, 0, 420, [0, '#5ec2ff'], [1, '#bfe8ff']); g.fillRect(-200, -400, 1480, 820);
    g.fillStyle = 'rgba(255,255,255,0.85)'; for (const [x, y, w] of [[160, 120, 120], [820, 70, 160], [520, 180, 90]]) { ell(g, x, y, w, w * 0.32); g.fill(); ell(g, x + w * 0.4, y - 12, w * 0.6, w * 0.3); g.fill(); }
    // the office block behind, on the left: tall, glass, a grid of windows
    g.fillStyle = '#d7dee6'; g.fillRect(-60, -60, 460, 520);
    g.fillStyle = '#7fb4dc'; for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) g.fillRect(-36 + c * 72, -40 + r * 70, 56, 52);
    g.fillStyle = 'rgba(255,255,255,0.25)'; for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) g.fillRect(-36 + c * 72, -40 + r * 70, 14, 52);
    // the supermarket: a long low front, a striped awning, glass doors and windows of shelves
    g.fillStyle = '#f3ede2'; g.fillRect(180, 250, 1000, 230);
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8463a'; g.fillRect(180 + i * 64, 250, 64, 54); }
    g.fillStyle = '#5c87a8'; g.fillRect(200, 320, 860, 150);
    g.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 12; i++) g.fillRect(210 + i * 72, 330, 18, 130);
    g.fillStyle = 'rgba(255,214,120,0.6)'; for (let i = 0; i < 10; i++) { g.fillRect(218 + i * 84, 360, 60, 10); g.fillRect(218 + i * 84, 400, 60, 10); }
    // the kerb and a strip of planting
    g.fillStyle = '#6cc24a'; g.fillRect(-200, 470, 1480, 36); g.fillStyle = '#4ea53a'; for (let i = 0; i < 18; i++) { ell(g, -150 + i * 80, 478, 46, 20); g.fill(); }
    g.fillStyle = '#ffd23f'; g.fillRect(-200, 500, 1480, 12);
  }
  // heat shimmer over the roofs: soft wavy bands drifting up (drawn after the cars)
  function shimmer(g, tw, amt = 1) {
    if (amt <= 0) return;
    g.save(); g.globalAlpha *= 0.12 * amt; g.strokeStyle = '#ffffff'; g.lineWidth = 3;
    for (const n of [1, 2, 3, 4, 5, 6]) {
      const [x, y] = BAY[n], top = y - 330 * CAR_S;
      for (let j = 0; j < 3; j++) {
        const ph = (tw * 0.6 + j / 3 + n * 0.13) % 1, yy = top - 6 - ph * 60;
        g.globalAlpha = 0.14 * amt * Math.sin(ph * Math.PI);
        g.beginPath(); for (let k = 0; k <= 16; k++) { const xx = x - 120 + k * 15, w = Math.sin(k * 0.9 + tw * 5 + j) * 4; k ? g.lineTo(xx, yy + w) : g.moveTo(xx, yy + w); } g.stroke();
      }
    }
    g.restore();
  }

  window.CARS = { SHAPE, CARS, BAY, CAR_S, carFront, vanRear, drawCar, tag, tagAt, ground, backdrop, shimmer, mirrorMia, teddy, insideMia };
})();
