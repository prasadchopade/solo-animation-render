// Reel 73, The Getaway Car: the film. One scene per shot, each a pure function of t (seconds). The clock (TM) is provisional
// until the voice is placed; place_vo.py will write film/timing.js and these times will follow the words.
(() => {
  const { put, scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, LT = window.LIGHT, WD = window.WORLD;
  const { MAT, PAINT, quad } = WD;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn'];
  const TAU = Math.PI * 2;
  const TM = Object.assign({ hit: 3.0, cyc: 5.0, morn: 6.2, off: 9.6, row: 10.9, pick: 12.6, pickEnd: 15.1, reveal: 15.2, demo: 16.9,
    beam: 21.0, stop: 24.6, replay: 28.0, door: 35.5, jeep: 38.6, final: 44.1, end: 48.6 }, window.TIMING || {});
  const D = window.DRAW;
  // when a word starts (from the placed voice's word list), so a move can land on it
  const wordAt = (p, w) => { const x = (window.WORDS || []).find((q) => q.p === p && q.w.toLowerCase().replace(/[^a-z']/g, '') === w); return x ? x.t0 : null; };

  // ------------------------------------------------------------------ the junction (metres; X right, Z away from you)
  // You stand at a bus stop on the left pavement. The main road runs away from you; a cross street crosses it at
  // Z 10.6–17.4. A STOP sign stands on the near-left corner. The far-left corner building is cut at 45° and the
  // ATM is in that cut, so its white light falls into the junction, where the car swerves after the hit.
  const cam = WD.camera({ vx: 380, hy: 905, f: 1000, h: 1.5 });
  const CAM0 = { vx: 380, hy: 905, f: 1000 }, CAM1 = { vx: 318, hy: 1010, f: 1520 }, CAM2 = { vx: 150 };
  // frame 0's view, then a slow zoom onto the junction as the car rolls toward it (your eyes on it), held from 2.7 s
  function setCam(t, o = {}) {
    const u = o.u ?? (t => { const x = clamp((t - 0.5) / 2.2); return x * x * x * (10 - 15 * x + 6 * x * x); })(t);
    cam.vx = lerp(CAM0.vx, CAM1.vx, u); cam.hy = lerp(CAM0.hy, CAM1.hy, u); cam.f = lerp(CAM0.f, CAM1.f, u);
    // after the hit your eyes follow the car to the right, toward the ATM
    const p = (x => x * x * x * (10 - 15 * x + 6 * x * x))(clamp((t - T_HIT - 0.45) / 0.9));
    cam.vx = lerp(cam.vx, CAM2.vx, p);
    return u;
  }
  // a frame-0 screen point under the same zoom (for things drawn in screen space, like the shelter)
  const zoomPt = (x, y) => [cam.vx + (x - CAM0.vx) * cam.f / CAM0.f, cam.hy + (y - CAM0.hy) * cam.f / CAM0.f];
  const ROAD = { L: 0.45, R: 7.6 }, BL = -2.0, BR = 10.0;          // kerbs; building lines
  const CROSS = [10.6, 17.4], FAR = 19.4;                          // the cross street's kerbs; the far buildings' line
  const LAMPS = [
    { X: 1.8, Y: 6.4, Z: 6.2, pole: 8.0, I: 1.7 },      // over the road in front of you (its pole on the far side)
    { X: 6.0, Y: 6.4, Z: 25.0, pole: 8.0, I: 1.6 },     // past the junction, right (clear of the ATM's light)
    { X: 1.9, Y: 6.4, Z: 33, pole: 0.2, I: 1.6 },
    { X: 5.6, Y: 6.4, Z: 48, pole: 8.0, I: 1.6 },
  ];
  // the ATM: in the far-right corner's 45° cut, from (X 8.4, Z 17.6) to (X 10.2, Z 19.4), 2.9 m tall, facing the junction
  const ATM = { a: [ROAD.R + 0.8, CROSS[1] + 0.2], b: [BR + 0.2, FAR], H: 2.9 };
  const ATMLIGHT = [{ X: 7.4, Y: 2.2, Z: 17.9, I: 2.6 }];
  const STOP = { X: -0.55, Z: 9.4, Y: 2.3, r: 0.56 };

  const atmAt = (X, Z) => WD.lightAt(ATMLIGHT, X, 1.0, Z);
  const lampAt = (X, Z) => WD.lightAt(LAMPS, X, 1.0, Z);

  function ground(pen) {
    const li = { W: WD.groundLight(cam, ATMLIGHT, { base: 0, lo: 0.04 }), A: WD.groundLight(cam, LAMPS) };
    const Q = (pts, m) => { quad(pen, cam, pts); pen.fill(m, li); };
    Q([[BL - 6, 0, 0.4], [ROAD.L, 0, 0.4], [ROAD.L, 0, CROSS[0]], [BL - 6, 0, CROSS[0]]], MAT.pave);
    Q([[ROAD.L, 0, 0.4], [ROAD.R, 0, 0.4], [ROAD.R, 0, 90], [ROAD.L, 0, 90]], MAT.asphalt);
    Q([[-40, 0, CROSS[0]], [40, 0, CROSS[0]], [40, 0, CROSS[1]], [-40, 0, CROSS[1]]], MAT.asphalt);
    Q([[-40, 0, CROSS[1]], [ROAD.L, 0, CROSS[1]], [ROAD.L, 0, 90], [-40, 0, 90]], MAT.pave);
    Q([[ROAD.R, 0, 0.4], [BR + 6, 0, 0.4], [BR + 6, 0, CROSS[0]], [ROAD.R, 0, CROSS[0]]], MAT.pave);
    Q([[ROAD.R, 0, CROSS[1]], [40, 0, CROSS[1]], [40, 0, 90], [ROAD.R, 0, 90]], MAT.pave);
    for (const [x0, x1, z0, z1] of [[ROAD.L - 0.15, ROAD.L, 0.4, CROSS[0]], [ROAD.L - 0.15, ROAD.L, CROSS[1], 90], [ROAD.R, ROAD.R + 0.15, 0.4, CROSS[0]], [ROAD.R, ROAD.R + 0.15, CROSS[1], 90]])
      Q([[x0, 0.01, z0], [x1, 0.01, z0], [x1, 0.01, z1], [x0, 0.01, z1]], MAT.kerb);
    Q([[-40, 0.01, CROSS[1]], [ROAD.L, 0.01, CROSS[1]], [ROAD.L, 0.01, CROSS[1] + 0.15], [-40, 0.01, CROSS[1] + 0.15]], MAT.kerb);
    Q([[ROAD.R, 0.01, CROSS[1]], [40, 0.01, CROSS[1]], [40, 0.01, CROSS[1] + 0.15], [ROAD.R, 0.01, CROSS[1] + 0.15]], MAT.kerb);
    // the stop line across your lane, and the centre dashes
    Q([[ROAD.L, 0.01, 10.0], [4.0, 0.01, 10.0], [4.0, 0.01, 10.35], [ROAD.L, 0.01, 10.35]], MAT.paint);
    for (let z = 1.0; z < 10; z += 3) Q([[3.94, 0.01, z], [4.08, 0.01, z], [4.08, 0.01, z + 1.6], [3.94, 0.01, z + 1.6]], MAT.paint);
    for (let z = 18.4; z < 90; z += 3) Q([[3.94, 0.01, z], [4.08, 0.01, z], [4.08, 0.01, z + 1.6], [3.94, 0.01, z + 1.6]], MAT.paint);
  }
  // a building face in the plane X = const (along the main road) or Z = const (along the cross street)
  function wallX(pen, X, Z0, Z1, H, m, o = {}) {
    const li = { W: WD.wallLight(cam, ATMLIGHT, X, { base: 0, lo: 0.04 }), A: WD.wallLight(cam, LAMPS, X, { k: 0.8 }) };
    const Q = (pts, mm) => { quad(pen, cam, pts); pen.fill(mm, li); };
    Q([[X, 0, Z0], [X, 0, Z1], [X, H, Z1], [X, H, Z0]], m);
    if (o.win) for (let z = Z0 + 0.9; z < Z1 - 1.3; z += 2.5) for (let y = 3.8; y < H - 0.9; y += 3.1) Q([[X, y, z], [X, y, z + 1.2], [X, y + 1.5, z + 1.2], [X, y + 1.5, z]], MAT.window);
    if (o.shut) for (let z = Z0 + 0.5; z < Z1 - 2.2; z += 3.4) {
      Q([[X, 0, z], [X, 0, z + 2.8], [X, 2.7, z + 2.8], [X, 2.7, z]], MAT.shutter);
      for (let y = 0.3; y < 2.7; y += 0.3) Q([[X, y, z], [X, y, z + 2.8], [X, y + 0.05, z + 2.8], [X, y + 0.05, z]], MAT.shutterLine);
    }
  }
  function wallZ(pen, Z, X0, X1, H, m, o = {}) {
    const li = { W: 0.02, A: 0.35 };
    const Q = (pts, mm) => { quad(pen, cam, pts); pen.fill(mm, li); };
    Q([[X0, 0, Z], [X1, 0, Z], [X1, H, Z], [X0, H, Z]], m);
    if (o.win) for (let x = X0 + 0.8; x < X1 - 1.3; x += 2.5) for (let y = 3.8; y < H - 0.9; y += 3.1) Q([[x, y, Z], [x + 1.2, y, Z], [x + 1.2, y + 1.5, Z], [x, y + 1.5, Z]], MAT.window);
  }
  function stopSign(pen) {
    const [px, py] = cam.p(STOP.X, 0, STOP.Z), [sx, sy] = cam.p(STOP.X, STOP.Y, STOP.Z), sr = STOP.r * cam.s(STOP.Z);
    const li = { W: 0, A: lampAt(STOP.X, STOP.Z) * 0.9 };
    pen.beginPath(); pen.rect(px - 4, sy, 8, py - sy); pen.fill(MAT.pole, li);
    const oct = (r) => { pen.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; i ? pen.lineTo(sx + r * Math.cos(a), sy + r * Math.sin(a)) : pen.moveTo(sx + r * Math.cos(a), sy + r * Math.sin(a)); } pen.closePath(); };
    oct(sr); pen.fill(MAT.stopWhite, li); oct(sr * 0.88); pen.fill(MAT.stopRed, li);
    pen.text('STOP', sx, sy + sr * 0.04, `700 ${Math.round(sr * 0.66)}px Bahn`, MAT.stopWhite, li);
  }
  function lampPost(pen, L) {
    const li = { W: 0, A: 0.3 };
    const [bx, by] = cam.p(L.pole, 0, L.Z), [tx, ty] = cam.p(L.pole, L.Y + 0.4, L.Z), [hx, hy] = cam.p(L.X, L.Y, L.Z), s = cam.s(L.Z);
    pen.beginPath(); pen.moveTo(bx - 0.08 * s, by); pen.lineTo(bx + 0.08 * s, by); pen.lineTo(tx + 0.05 * s, ty); pen.lineTo(tx - 0.05 * s, ty); pen.closePath(); pen.fill(MAT.pole, li);
    pen.beginPath(); pen.moveTo(tx, ty); pen.quadraticCurveTo(tx, hy - 0.45 * s, hx + Math.sign(tx - hx) * 0.5 * s, hy - 0.12 * s); pen.lineWidth = Math.max(2, 0.09 * s); pen.lineCap = 'round'; pen.stroke(MAT.pole, li);
    // the head: a low shoe-shaped housing with the glowing lens under it
    pen.beginPath(); pen.ellipse(hx, hy - 0.04 * s, 0.6 * s, 0.17 * s, 0, Math.PI, TAU); pen.closePath(); pen.fill(MAT.lampHead, li);
    pen.beginPath(); pen.ellipse(hx, hy - 0.02 * s, 0.46 * s, 0.07 * s, 0, 0, TAU); pen.fill(MAT.lampHead, li);
    pen.glow('#ffd27a');
    const eg = pen.eg, gr = eg.createRadialGradient(hx, hy, 0, hx, hy, 2.8 * s);
    gr.addColorStop(0, 'rgba(255,170,55,0.5)'); gr.addColorStop(0.3, 'rgba(255,128,22,0.16)'); gr.addColorStop(1, 'rgba(255,110,0,0)');
    pen.beginPath(); pen.arc(hx, hy, 2.8 * s, 0, TAU); pen.glow(gr);
  }
  function atmBooth(pen) {
    const li = { W: 0.35, A: 0.25 }, [ax, az] = ATM.a, [bx, bz] = ATM.b, H = ATM.H;
    const Q = (pts, m, l = li) => { quad(pen, cam, pts); pen.fill(m, l); };
    const at = (u, Y) => [lerp(ax, bx, u), Y, lerp(az, bz, u)];
    Q([at(0, 0), at(1, 0), at(1, H), at(0, H)], MAT.atmFrame);
    // the lit glass: drawn as a surface under strong white light, plus its own glow
    quad(pen, cam, [at(0.07, 0.05), at(0.93, 0.05), at(0.93, H - 0.62), at(0.07, H - 0.62)]); pen.fill(MAT.atmGlass, { W: 1.6, A: 0.1 });
    const [c0x, c0y] = cam.p(...at(0.5, 1.15)), s = cam.s((az + bz) / 2), eg = pen.eg;
    const gg = eg.createRadialGradient(c0x, c0y, 0, c0x, c0y, 0.9 * s); gg.addColorStop(0, 'rgba(240,248,255,0.65)'); gg.addColorStop(1, 'rgba(220,235,255,0.15)');
    pen.glow(gg);
    // the machine inside (a pale box with a dark screen), seen through the glass
    quad(pen, cam, [at(0.38, 0.05), at(0.62, 0.05), at(0.62, 1.55), at(0.38, 1.55)]); pen.fill(MAT.atmMachine, { W: 1.4, A: 0.05 });
    quad(pen, cam, [at(0.42, 1.05), at(0.58, 1.05), at(0.58, 1.38), at(0.42, 1.38)]); pen.fill(MAT.atmScreen, { W: 1.0, A: 0 }); pen.glow('rgba(80,150,255,0.35)');
    Q([at(0, H - 0.55), at(1, H - 0.55), at(1, H), at(0, H)], MAT.atmBlue, { W: 1.1, A: 0.1 });
    const [lx, ly] = cam.p(...at(0.5, H - 0.27));
    pen.text('ATM', lx, ly, `700 ${Math.round(0.34 * s)}px Bahn`, MAT.stopWhite, { W: 1.4, A: 0.1 });
    // the light spilling out (a halo in the air)
    const [hx, hy] = cam.p(ATMLIGHT[0].X, 1.3, ATMLIGHT[0].Z), hg = eg.createRadialGradient(hx, hy, 0, hx, hy, 3.2 * s);
    hg.addColorStop(0, 'rgba(225,238,255,0.22)'); hg.addColorStop(1, 'rgba(210,225,255,0)');
    pen.beginPath(); pen.arc(hx, hy, 3.2 * s, 0, TAU); pen.glow(hg);
  }
  function shelter(pen) {
    // the bus stop you're standing in: its post on the left edge and the end of its roof overhead
    const li = { W: 0, A: 0.55 }, k = cam.f / CAM0.f;
    const R0 = (x, y, w, h, m, l) => { const [a, b] = zoomPt(x, y); pen.beginPath(); pen.rect(a, b, w * k, h * k); pen.fill(m, l); };
    R0(-20, -20, 110, 1960, MAT.shelter, li);
    R0(-20, -400, 1120, 530, MAT.shelterRoof, { W: 0, A: 0.4 });
    R0(-20, 120, 1120, 22, MAT.shelter, li);
  }

  function nightWorld(pen, t, car, cy) {
    ground(pen);
    // far buildings (beyond the cross street, along the main road), then the far corners facing you, then the near sides
    wallX(pen, BL, FAR + 1.8, 75, 12, MAT.wallB, { win: true, shut: true });
    wallX(pen, BR, FAR, 75, 13, MAT.wallD, { win: true, shut: true });
    for (const L of LAMPS.slice(1)) lampPost(pen, L);
    wallZ(pen, FAR, -40, BL, 11, MAT.wallA, { win: true });
    wallZ(pen, FAR, BR + 0.2, 40, 12, MAT.wallC, { win: true });
    atmBooth(pen);
    wallX(pen, BL, 1.5, CROSS[0], 10, MAT.wallE, { win: true, shut: true });
    wallX(pen, BR, 0.4, CROSS[0], 12, MAT.wallE, { win: true, shut: true });
    stopSign(pen);
    // the cyclist (behind the car's front, on the cross street): a drawing, lit by the lamps where he is
    const drawCyclist = () => {
      const s = cam.s(CY.Z), [x, y] = cam.p(cy.X, 0, CY.Z), bw = 4.2 * s, bh = 3.0 * s, x0 = x - bw / 2, y0 = y - bh + 0.4 * s;
      pen.sprite(x0, y0, bw, bh, (gg) => { gg.translate(x - x0, y - y0); gg.scale(-1, 1); window.DRAW.cyclist(gg, 0, 0, s, cy.P); }, { W: atmAt(cy.X, CY.Z), A: lampAt(cy.X, CY.Z) });
    };
    // you see the car from behind: its back (nearer than him) hides him until it has driven past his line
    if (car.Zr <= CY.Z) drawCyclist();
    const li = { W: atmAt(car.X, car.Zr + 1.9), A: lampAt(car.X, car.Zr + 1.9) };
    let C0 = null;
    pen.under(li, () => { C0 = WD.carRear(pen, cam, car.X, car.Zr, PAINT.red, {}); });
    // its tail lights glow red: their own light (brighter while it brakes)
    for (const [tx, ty] of C0.tails) {
      const r = (0.2 + 0.12 * car.brake) * C0.s, eg = pen.eg, rg = eg.createRadialGradient(tx, ty, 0, tx, ty, r);
      rg.addColorStop(0, 'rgba(255,70,45,1)'); rg.addColorStop(0.35, `rgba(255,30,15,${0.45 + 0.4 * car.brake})`); rg.addColorStop(1, 'rgba(255,0,0,0)');
      pen.beginPath(); pen.arc(tx, ty, r, 0, TAU); pen.glow(rg);
    }
    if (car.Zr > CY.Z) drawCyclist();
    lampPost(pen, LAMPS[0]);
    shelter(pen);
  }
  function sky(g) {
    g.globalCompositeOperation = 'destination-over';
    const sk = g.createLinearGradient(0, 150, 0, cam.hy + 20);
    sk.addColorStop(0, '#040507'); sk.addColorStop(0.55, '#120c07'); sk.addColorStop(1, '#33200d');
    g.fillStyle = sk; g.fillRect(0, 0, C.W, C.H);
    g.globalCompositeOperation = 'source-over';
  }

  // ------------------------------------------------------------------ the hit: who is where, second by second (provisional
  // times, before the voice is placed). The car rolls toward the junction, clips the cyclist's back wheel at T_HIT, brakes,
  // then floors it, swerving right past the ATM's light (its real colour for ~10 frames) and away.
  const T_HIT = TM.hit;
  const mj = (u) => { u = clamp(u); return u * u * u * (10 - 15 * u + 6 * u * u); };
  function carAt(t) {
    let Zr, X = 1.35, brake = 0;
    if (t <= T_HIT) Zr = 4.2 + 1.65 * t;
    else if (t <= T_HIT + 0.25) { Zr = 4.2 + 1.65 * T_HIT + 0.12 * mj((t - T_HIT) / 0.25); brake = 1; }
    else { const d = t - T_HIT - 0.25; Zr = 4.2 + 1.65 * T_HIT + 0.12 + 1.2 * d + 0.5 * 8 * d * d; brake = clamp(1 - d / 0.15); }
    const u = clamp((Zr - 9.3) / (24 - 9.3));
    X = 1.35 + 4.4 * Math.sin(Math.PI * u) ** 1.2;                        // the swerve: out to the right lane by the ATM, back
    return { X, Zr, brake };
  }
  const CY = { Z: 13.2, v: 2.8, X0: 1.5 };                                // the cyclist rides right → left along the cross street
  // his fall happens behind the car's body (you're behind it): what shows is his helmet dropping out of sight, the bike
  // sliding out past the car's left side, and then, once the car pulls away, him lying in the road. Keys in his own frame
  // (facing his way: +x is forward, which is screen left).
  const FALL = [
    [T_HIT + 0.00, { x: -0.18, y: 0.88, rot: 0.62, hip: [0.9, 1.4], knee: [1.6, 1.4], sh: [1.2, 1.2], el: [-0.4, -0.4] }],
    [T_HIT + 0.16, { x: 0.3, y: 0.55, rot: 1.2, hip: [-1.5, -1.2], knee: [1.2, 1.0], sh: [-0.5, 0.6], el: [0.2, -0.3] }],
    [T_HIT + 0.42, { x: 1.0, y: 0.2, rot: 1.62, hip: [-2.7, -2.885], knee: [0.8, 0.95], sh: [-1.93, -0.37], el: [0.3, -0.72] }],
  ];
  function lerpPose(a, b, u) { const o = {}; for (const k of Object.keys(a)) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], u)) : lerp(a[k], b[k], u); return o; }
  function cyclistAt(t) {
    if (t <= T_HIT) return { X: CY.X0 + CY.v * (T_HIT - t), P: { ph: t * 1.05 } };
    let i = 0; while (i < FALL.length - 1 && t >= FALL[i + 1][0]) i++;
    const [t0, p0] = FALL[i], nxt = FALL[Math.min(i + 1, FALL.length - 1)];
    const pose = nxt === FALL[i] ? p0 : lerpPose(p0, nxt[1], mj((t - t0) / (nxt[0] - t0)));
    const b = mj((t - T_HIT) / 0.55);
    // the bike skids out to his front (screen left) and goes down on its side
    return { X: CY.X0, P: { ph: T_HIT * 1.05, bikeDX: 0.55 * b, bikeDY: 0, bikeRot: 0.18 * Math.sin(Math.PI * b), lie: b, bent: t > T_HIT + 0.1, fall: pose } };
  }

  scene({
    name: 'night', from: 'hook', to: TM.cyc * 2,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g, pen = LT.begin();
      setCam(t);
      const car = carAt(t), cy = cyclistAt(t);
      // the camera: still, with a small knock at the hit
      const kick = K.kick(t, T_HIT, 9);
      pen.setTransform(1, 0, 0, 1, kick.x, kick.y);
      nightWorld(pen, t, car, cy);
      LT.end(g); sky(g);
      const tout = 2.4, a = clamp(1 - (t - tout) / 0.3);
      if (window.THUMB) {          // the thumbnail only (tools/thumb.mjs sets it; a render never does): the hook in two big lines
        g.font = '700 215px Bahn'; g.fontStretch = 'condensed'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 36; g.fillStyle = '#f6efe2'; g.fillText('REMEMBER', 540, 520); g.fillText('THIS CAR', 540, 728); g.shadowBlur = 0;
      } else if (a > 0) {
        g.globalAlpha = a; g.font = '700 110px Bahn'; g.fontStretch = 'condensed'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = 28; g.fillStyle = '#f6efe2'; g.fillText('REMEMBER THIS CAR', 540, 430); g.shadowBlur = 0; g.globalAlpha = 1;
      }
    },
  });

  // ------------------------------------------------------------------ shared: a soft copy of a scene behind a close-up
  const soft = (() => { let c = null; return () => { if (!c) { c = document.createElement('canvas'); c.width = C.W; c.height = C.H; } return c; }; })();
  function blurBehind(g, drawInto, px = 10, dim = 0) {
    const c = soft(), sg = c.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, C.W, C.H);
    drawInto(sg);
    g.save(); g.filter = `blur(${px}px)`; g.drawImage(c, 0, 0); g.restore();
    if (dim) { g.fillStyle = `rgba(0,0,0,${dim})`; g.fillRect(0, 0, C.W, C.H); }
  }
  // a line of display type, centred, with a soft shadow (key words only)
  function title(g, text, y, size, a = 1, color = '#f6efe2') {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.font = `700 ${size}px Bahn`; g.fontStretch = 'condensed'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 26; g.fillStyle = color; g.fillText(text, 540, y); g.restore();
  }
  const fadeIn = (t, t0, d = 0.18) => clamp((t - t0) / d);
  const fadeOut = (t, t1, d = 0.18) => clamp((t1 - t) / d);

  // ------------------------------------------------------------------ B · the cyclist, sitting up in the road (night, close)
  scene({
    name: 'cyclist', from: TM.cyc * 2, to: TM.morn * 2,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g, pen = LT.begin(), u = t - TM.cyc;
      // behind him: the road under the lamp, the kerb, the lamp's glow, out of focus
      pen.beginPath(); pen.rect(0, 0, 1080, 1920); pen.fill(MAT.asphalt, { W: 0, A: (gg) => { const gr = gg.createRadialGradient(760, 300, 50, 760, 300, 1300); gr.addColorStop(0, LT.lightGrey(1.5)); gr.addColorStop(1, LT.lightGrey(0.25)); gg.fillStyle = gr; gg.fillRect(0, 0, 1080, 1920); } });
      pen.beginPath(); pen.moveTo(0, 520); pen.lineTo(1080, 430); pen.lineTo(1080, 470); pen.lineTo(0, 565); pen.closePath(); pen.fill(MAT.kerb, { W: 0, A: 1.2 });
      pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(1080, 0); pen.lineTo(1080, 430); pen.lineTo(0, 520); pen.closePath(); pen.fill(MAT.pave, { W: 0, A: 1.1 });
      // his bike behind him, down on its side, its back wheel bent
      pen.beginPath(); pen.ellipse(830, 1268, 260, 34, 0, 0, TAU); pen.fill(MAT.shadow, { W: 0, A: 1.0 });                     // its shadow on the road
      pen.sprite(560, 1000, 520, 300, (gg) => { gg.translate(260, 262); gg.rotate(-0.06); gg.scale(1, 0.42); D.bicycle(gg, 300, { bent: true, ph: 0.2 }); }, { W: 0, A: 1.0 });
      // close on him sitting up in the road: his face and shoulders (his hands below the frame), helmet knocked crooked,
      // wincing, looking down; his shoulders rise and fall with fast breaths that slow
      const L = D.life(3, t, 1.2), sit = D.mj(u / 0.45), cx = 520, cy = 800 + 40 * (1 - sit), br = Math.sin(u * 7.5) * Math.exp(-u * 0.8);
      pen.sprite(0, 0, 1080, 1920, (gg) => {
        const s = 1.15, f = { look: [4, 26], close: 0.66, browIn: 2.3, browUp: 0.15, frown: 1.2, op: 0.11, yaw: 0.12 + L.headYaw, tilt: 0.14 + L.headTilt, knock: 0.38, scrape: true };
        D.cyBust(gg, cx, cy - 10 * br, s, f, { lean: -0.03 + L.lean });
      }, { W: 0, A: 1.35 });
      LT.end(g);
    },
  });

  // ------------------------------------------------------------------ the morning street (C, E, F, G): the four cars
  const cam2base = { vx: 488, hy: 1170, f: 1000, h: 1.5 };          // the cars at the lower middle, the street of houses above them
  const camRow = WD.camera({ ...cam2base });                        // (vx 488: car 4's right side inside x 950)
  // the row's camera at time t: the morning wide comes in slowly from higher and wider (a crane down onto the four cars), and
  // the night row drifts sideways a little while the voice explains (parallax: the cars move more than the houses)
  function CAM_ROW(t) {
    let vx = cam2base.vx, hy = cam2base.hy, f = cam2base.f, x0 = 0;
    if (t < TM.off) { const u = D.mj((t - TM.morn) / (TM.off - TM.morn)); hy = lerp(1360, cam2base.hy, u); f = lerp(900, cam2base.f, u); }
    else if (t >= (TM.lampOn ?? TM.demo + 1.45) && t < TM.stop) { const u = clamp((t - (TM.lampOn ?? TM.demo + 1.45)) / (TM.stop - (TM.lampOn ?? TM.demo + 1.45))); x0 = lerp(0, 0.25, D.mj(u)); hy = lerp(cam2base.hy, cam2base.hy - 60, D.mj(u)); }
    camRow.vx = vx; camRow.hy = hy; camRow.f = f; camRow.x0 = x0; return camRow;
  }
  const OFFCAM = WD.camera({ vx: 300, hy: 1500, f: 700, h: 1.5 });   // behind the officer: the street of houses, looking up a little (no cars in shot)
  const ROWZ = 8.43;
  WD.ROW.Z = ROWZ; WD.ROW.X = [-2.82, -0.94, 0.94, 2.82];   // parked close (18 cm apart) so the four fill the width
  const PAINTS = [PAINT.grey, PAINT.red, PAINT.brown, PAINT.blue];
  const ROWLAMP = WD.ROW.lamp;
  // day = 1 is full daylight; night = 1 is the lamp on in the dark; beam: x of a passing car's headlights (metres) or null
  function rowFrame(g, t, o = {}) {
    const pen = LT.begin(), day = o.day ?? 1, night = o.night ?? 0, cam2 = o.cam || CAM_ROW(t);
    const beamW = (X) => (o.beam == null ? 0 : 1.6 * Math.exp(-Math.pow((X - o.beam) / 1.1, 2)));
    const lampA = (X, Z) => night * WD.lightAt([ROWLAMP], X, 1, Z);
    const liEnv = {
      W: (gg) => { gg.fillStyle = LT.lightGrey(day); gg.fillRect(-2000, -2000, 6000, 6000); if (o.beam != null) { const [bx, by] = cam2.p(o.beam, 0.8, ROWZ + 0.5), r = 1.3 * cam2.s(ROWZ); const gr = gg.createRadialGradient(bx, by, 0, bx, by, r * 2.2); gr.addColorStop(0, LT.lightGrey(day + 1.2)); gr.addColorStop(1, LT.lightGrey(day)); gg.fillStyle = gr; gg.fillRect(-2000, -2000, 6000, 6000); } },
      A: night > 0 ? WD.groundLight(cam2, [{ ...ROWLAMP, I: ROWLAMP.I * night }], { base: 0.03 * night }) : 0,
    };
    const dimK = (i) => 1 - 0.68 * ((o.dim && o.dim[i]) || 0);         // a car dimmed by its own light (no boxes over the wall)
    const R = WD.streetRow(pen, cam2, liEnv, (i) => ({ W: (day + beamW(WD.ROW.X[i])) * dimK(i), A: lampA(WD.ROW.X[i], ROWZ + 1) * dimK(i) }), PAINTS, o);
    if (night > 0.05) { const [hx, hy, sh] = R.lampHead; pen.beginPath(); pen.ellipse(hx, hy - 0.02 * sh, 0.42 * sh, 0.06 * sh, 0, 0, TAU); pen.glow(`rgba(255,210,122,${night})`); const eg = pen.eg, gr = eg.createRadialGradient(hx, hy, 0, hx, hy, 2.6 * sh); gr.addColorStop(0, `rgba(255,170,55,${0.45 * night})`); gr.addColorStop(1, 'rgba(255,110,0,0)'); pen.beginPath(); pen.arc(hx, hy, 2.6 * sh, 0, TAU); pen.glow(gr); }
    // the season's thief, small and soft on a balcony behind the wall, far right, a glass of chai (a cameo, far from car 2)
    if (o.thief) {
      const [tx, ty] = cam2.p(6.0, 3.9, 14.6), ts = 0.055;
      pen.sprite(tx - 40, ty - 40, 80, 100, (gg) => { gg.translate(40, 40); gg.scale(ts, ts); gg.fillStyle = D.MEN.thief.shirt; gg.beginPath(); gg.roundRect(-300, 230, 600, 900, 160); gg.fill(); D.head(gg, D.MEN.thief, { look: [-8, 4], yaw: -0.3 }); }, { W: day, A: lampA(6.1, 15.5) * 0.3 });
    }
    LT.end(g);
    // the sky, behind everything
    g.save(); g.globalCompositeOperation = 'destination-over';
    const sk = g.createLinearGradient(0, 0, 0, 900);
    const top = `rgb(${Math.round(lerp(8, 136, day))},${Math.round(lerp(8, 190, day))},${Math.round(lerp(10, 228, day))})`, bot = `rgb(${Math.round(lerp(24, 196, day))},${Math.round(lerp(16, 224, day))},${Math.round(lerp(12, 240, day))})`;
    sk.addColorStop(0, top); sk.addColorStop(1, bot); g.fillStyle = sk; g.fillRect(0, 0, C.W, C.H); g.restore();
    return R;
  }
  const numCanvas = (() => { let c = null; return () => { if (!c) { c = document.createElement('canvas'); c.width = C.W; c.height = C.H; } return c; }; })();
  function numbers(g, R, a = 1, hi = -1) {
    if (a <= 0) return;
    const c = numCanvas(), ng = c.getContext('2d'); ng.setTransform(1, 0, 0, 1, 0, 0); ng.clearRect(0, 0, C.W, C.H);
    ng.font = '700 112px Bahn'; ng.textAlign = 'center'; ng.textBaseline = 'alphabetic';
    R.boxes.forEach((bx, i) => { if (!bx) return; ng.lineWidth = 12; ng.lineJoin = 'round'; ng.strokeStyle = 'rgba(10,10,12,0.75)'; ng.fillStyle = hi === i ? '#ffffff' : '#f6efe2'; ng.strokeText(String(i + 1), bx.x, bx.y - 1.72 * bx.s); ng.fillText(String(i + 1), bx.x, bx.y - 1.72 * bx.s); });
    g.save(); g.globalAlpha = a; g.drawImage(c, 0, 0); g.restore();
  }
  // C · "And by morning, the police have found four cars just like it."
  scene({
    name: 'morning', from: TM.morn * 2, to: TM.off * 2,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) { rowFrame(S.g, t, { thief: false }); },
  });
  // D · the officer: "Which one was it?" (her open hand toward the row behind her, softened)
  // mouth: how open her mouth is at time t, from the placed voice's loudness when it exists (window.MOUTH), else a stand-in
  const mouthAt = (id, t, t0, t1) => {
    const M = (window.MOUTH || {})[id];
    if (M) { const i = Math.floor((t - M.t0) * M.fps); return i >= 0 && i < M.v.length ? M.v[i] : 0; }
    return t > t0 && t < t1 ? 0.18 + 0.32 * Math.abs(Math.sin((t - t0) * 13)) : 0;
  };
  scene({
    name: 'officer', from: TM.off * 2, to: TM.row * 2,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g, u = t - TM.off;
      K.clear(g);
      blurBehind(g, (sg) => { rowFrame(sg, t, { thief: false, cam: OFFCAM, skip: [0, 1, 2, 3] }); }, 8, 0.06);
      g.save();                    // sealed (see the arrest scene)
      const L = D.life(5, t, 1), s = 0.86, cx = 735, cy = 760;
      const op = mouthAt('o04', t, TM.off + 0.15, TM.off + 1.25);
      D.ofBust(g, cx, cy, s, { yaw: -0.32 + L.headYaw, look: [-10, 0], op, browUp: 0.25, tilt: -0.03 + L.headTilt }, { lean: L.lean });
      // her right hand (screen left) opens toward the cars as she asks, holds, then drops back
      const S0 = [cx - 300 * s, cy + 470 * s];
      // the move starts before the cut (her hand is already rising on the first frame, above the caption line) and lands
      // as she asks; the open hand stays inside the frame, palm out, thumb up, presenting the four cars behind her
      const keys = [[TM.off - 1, S0[0] + 10, S0[1] + 560, 1.6, 'rest'], [TM.off - 0.5, S0[0] + 10, S0[1] + 560, 1.6, 'rest'],
        [TM.off + 0.3, S0[0] - 262, S0[1] + 236, Math.PI - 0.22, 'open'], [TM.off + 1.5, S0[0] - 262, S0[1] + 236, Math.PI - 0.22, 'open']];
      const H = D.keyArm(t, keys, { arc: 0.14, over: 0.04 });
      const A = D.armBones(g, S0, [H.x, H.y], 330 * s, -1, { skin: D.MEN.of.skin, long: true, sleeve: D.MEN.of.khaki, w0: 48 * s, w1: 39 * s, w2: 29 * s });
      D.handK(g, A.Wr[0], A.Wr[1], A.ang, 205 * s, H, { skin: D.MEN.of.skin, left: true });
      title(g, '“WHICH ONE WAS IT?”', 1500, 100, fadeIn(t, TM.off + 0.1));
      g.restore();
    },
  });
  // E · the four cars: "Whoever owns it gets arrested." and the pick (a ring that runs out)
  scene({
    name: 'row', from: TM.row * 2, to: TM.reveal * 2,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g, R = rowFrame(g, t, { thief: false });
      numbers(g, R, fadeIn(t, TM.row + 0.1));
      // the ring: a circle that empties over the pick
      const u = clamp((t - TM.pick) / (TM.pickEnd - TM.pick));
      if (t >= TM.pick - 0.2) {
        const a = fadeIn(t, TM.pick - 0.2), cx = 488, cy = 1450, r = 62;
        g.save(); g.globalAlpha = a; g.lineWidth = 16; g.strokeStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
        g.strokeStyle = '#f6efe2'; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - u)); if (u < 1) g.stroke(); g.restore();
      }
    },
  });
  // F · "It was the red one."
  scene({
    name: 'reveal', from: TM.reveal * 2, to: TM.demo * 2,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const out = fadeOut(t, TM.demo, 0.28), k = D.mj((t - TM.reveal) / 0.3) * out;
      // the other three dim (by their own light), then everything settles back before night falls
      const g = S.g, R = rowFrame(g, t, { thief: false, dim: [k, 0, k, k] });
      numbers(g, R, (1 - D.mj((t - TM.reveal) / 0.3) * 0.7) * out, 1);
      title(g, 'IT WAS RED', 1500, 140, fadeIn(t, TM.reveal + 0.05) * out, '#ff4a3a');
    },
  });
  // G · night falls on the row: the lamp comes on and the four are one brown; a passing car's headlights show each colour
  scene({
    name: 'demo', from: TM.demo * 2, to: TM.stop * 2,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g, lampOn = TM.lampOn ?? TM.demo + 1.45, u = D.mj((t - TM.demo) / (lampOn - TM.demo)), on = D.mj((t - lampOn) / 0.2);
      const bd = TM.beamDur ?? 1.0, bu = clamp((t - TM.beam) / bd), beam = t >= TM.beam && t < TM.beam + bd ? lerp(-6.5, 6.5, D.mj(bu)) : null;   // a car's headlights sweep the row, right after "the same brown"
      const R = rowFrame(g, t, { day: 1 - u, night: on, beam });
      title(g, 'ONE COLOUR OF LIGHT', 1500, 104, fadeIn(t, TM.demo + 2.2) * fadeOut(t, TM.stop - 0.1));
    },
  });

  // ------------------------------------------------------------------ H · the STOP sign at night: brown, until headlights hit it
  scene({
    name: 'stop', from: TM.stop * 2, to: TM.replay * 2,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g, pen = LT.begin(), u = t - TM.stop;
      const tYouW = wordAt('n09', 'you') ?? TM.stop + 2.2, head = D.mj((t - (tYouW - 0.15)) / 0.55);   // a car's headlights reach it over "you know it's red"
      pen.beginPath(); pen.rect(0, 0, 1080, 1920); pen.fill(MAT.wallE, { W: 0.05 * head, A: 0.35 });
      const cx = 540, cy = 860, r = 300;
      pen.beginPath(); pen.rect(cx - 14, cy, 28, 1100); pen.fill(MAT.pole, { W: 0.6 * head, A: 0.9 });
      const oct = (rr) => { pen.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; i ? pen.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)) : pen.moveTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } pen.closePath(); };
      const li = { W: 1.5 * head, A: 1.1 };
      oct(r); pen.fill(MAT.stopWhite, li); oct(r * 0.88); pen.fill(MAT.stopRed, li);
      pen.text('STOP', cx, cy + r * 0.04, `700 ${Math.round(r * 0.66)}px Bahn`, MAT.stopWhite, li);
      LT.end(g);
      { const zz = 1 + 0.07 * D.mj(u / Math.max(0.5, TM.replay - TM.stop)); if (zz > 1.0005) { const c = soft(), sg = c.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, C.W, C.H); sg.drawImage(g.canvas, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, C.W, C.H); g.translate(540, 860); g.scale(zz, zz); g.translate(-540, -860); g.drawImage(c, 0, 0); g.restore(); } }   // a slow push in
      // the glare of the headlights coming in from below
      if (head > 0) {
        g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(540, 1900, 0, 540, 1900, 1300); gr.addColorStop(0, `rgba(255,255,245,${0.35 * head})`); gr.addColorStop(1, 'rgba(255,255,245,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
        // the two headlamps themselves, coming up at the bottom of the frame (below the sign, under the caption line)
        for (const hx of [330, 750]) { const hg = g.createRadialGradient(hx, 1760, 0, hx, 1760, 260); hg.addColorStop(0, `rgba(255,255,248,${0.95 * head})`); hg.addColorStop(0.18, `rgba(255,252,235,${0.6 * head})`); hg.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = hg; g.fillRect(hx - 260, 1500, 520, 420); }
        g.restore();
      }
    },
  });

  // ------------------------------------------------------------------ I · the replay: the getaway again, slowed, at the ATM
  scene({
    name: 'replay', from: TM.replay * 2, to: TM.door * 2,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g, pen = LT.begin(), u = t - TM.replay;
      // replay time: 0.5 s of rewind (from the cyclist on the road back to just before the hit), then the getaway slowed to
      // reach the ATM's light on "passed the ATM", where it holds
      const tFlash = TM.hit + 1.4, t0 = TM.hit - 0.3, rw = 0.5, slowEnd = (TM.replayFlash ?? TM.replay + 4.0) - TM.replay;
      const tr = u < rw ? lerp(TM.hit + 1.8, t0, D.mj(u / rw)) : Math.min(tFlash, t0 + (u - rw) * (tFlash - t0) / (slowEnd - rw));
      setCam(tr);
      const car = carAt(tr), cy = cyclistAt(tr);
      nightWorld(pen, tr, car, cy);
      LT.end(g); sky(g);
      // during the hold, a slow push in toward the car in the ATM's light (centred at the ATM's right edge, which stays put)
      const zt = clamp((u - slowEnd) / Math.max(0.5, TM.door - TM.replay - slowEnd)), zz = 1 + 0.07 * D.mj(zt), [zcx, zcy] = [940, cam.p(car.X, 0.75, car.Zr)[1]];
      if (zz > 1.0005) { const c = soft(), sg = c.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, C.W, C.H); sg.drawImage(g.canvas, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, C.W, C.H); g.translate(zcx, zcy); g.scale(zz, zz); g.translate(-zcx, -zcy); g.drawImage(c, 0, 0); g.restore(); }
      // a slow, quiet ring round the car once it's held in the light
      if (tr >= tFlash) {
        const s = cam.s(car.Zr + 1) * zz, [x0r, y0r] = cam.p(car.X, 0.75, car.Zr), x = zcx + (x0r - zcx) * zz, y = zcy + (y0r - zcy) * zz, a = fadeIn(t, TM.replay + slowEnd);
        g.save(); g.globalAlpha = a; g.lineWidth = 10; g.strokeStyle = '#f6efe2'; g.beginPath(); g.ellipse(x, y, 1.45 * s, 1.15 * s, 0, 0, TAU); g.stroke(); g.restore();
      }
      // replay frame: bars and, while it rewinds, the rewind mark and scan lines
      g.fillStyle = '#000000'; g.fillRect(0, 0, 1080, 300); g.fillRect(0, 1620, 1080, 300);
      if (u < 0.55) {
        g.fillStyle = 'rgba(255,255,255,0.07)'; for (let y = (u * 2400) % 24; y < 1920; y += 24) g.fillRect(0, y, 1080, 3);
        g.fillStyle = '#f6efe2'; g.globalAlpha = 0.9;
        for (const dx of [0, 58]) { g.beginPath(); g.moveTo(480 + dx, 420); g.lineTo(540 + dx, 385); g.lineTo(540 + dx, 455); g.closePath(); g.fill(); }
        g.globalAlpha = 1;
      }
    },
  });

  // ------------------------------------------------------------------ J · "Say brown, and this is the man they wake up."
  const DOOR = { wall: LT.mat('#e7d3a8'), door: LT.mat('#7a4a2e'), frame: LT.mat('#f1e9d8'), dark: LT.mat('#2a2321'), step: LT.mat('#bdb3a2') };
  scene({
    name: 'door', from: TM.door * 2, to: TM.jeep * 2,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g, u = t - TM.door;
      K.clear(g);
      // a slow push in on the doorway over the shot
      const z = 1 + 0.07 * D.mj(u / (TM.jeep - TM.door)); g.save(); g.translate(540, 880); g.scale(z, z); g.translate(-540, -880);
      g.fillStyle = DOOR.wall.day; g.fillRect(-100, -100, 1280, 2120);
      // the doorway (it runs on below the frame: we're close, at his height); the door swings open (its visible width shrinks) at 0.5 s
      const open = D.mj((u - 0.45) / 0.55), dx0 = 250, dx1 = 830, dy0 = 380, dy1 = 2100;
      g.fillStyle = DOOR.frame.day; g.fillRect(dx0 - 40, dy0 - 40, dx1 - dx0 + 80, dy1 - dy0 + 40);
      g.fillStyle = DOOR.dark.day; g.fillRect(dx0, dy0, dx1 - dx0, dy1 - dy0);
      // the owner, in the dark doorway: he steps into the light as it opens, blinking
      if (open > 0.05) {
        const L = D.life(7, t, 1), s = 0.92, tW = wordAt('n12', 'wake') ?? TM.jeep - 0.45;
        // a yawn on "wake up": the mouth opens wide, the eyes squeeze shut, the head tips back, then he blinks at you, heavy-lidded
        const yu = clamp((t - (tW - 0.35)) / 1.0), yawn = Math.sin(Math.PI * yu) ** 1.4, blink = (u > 1.2 && u < 1.33) ? 1 : 0;
        const lids = Math.max(blink, 0.52 + 0.45 * yawn);
        D.owBust(g, 470, 820 + 30 * (1 - open), s, { close: lids, browUp: 0.15 + 0.35 * yawn, look: [0, 6], yaw: L.headYaw, tilt: L.headTilt - 0.07 * yawn, op: 0.72 * yawn }, { lean: L.lean - 0.02 * yawn });
      }
      // the door leaf, swinging in (its edge moves right as it opens)
      const leafW = (dx1 - dx0) * (1 - open * 0.9), edge = dx1 - leafW;
      g.fillStyle = DOOR.door.day; g.fillRect(edge, dy0, leafW, dy1 - dy0);
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(edge, dy0, 16, dy1 - dy0);
      g.restore();
    },
  });

  // ------------------------------------------------------------------ K · at the row: he points at his brown car; they take him; the red car drives past
  // The morning street from the road, by the row: car 2's place is empty (the red car has pulled out), his brown car (3) is
  // behind him. He protests with his open hand toward it; on "They take him" the officer's hand comes onto his shoulder and they
  // lean away (to the jeep, off the frame's right); on "the red car drives right past" it comes out from behind them and drives
  // past his car, out of the frame.
  const camJ = WD.camera({ vx: 200, hy: 900, f: 900, h: 1.5 });
  scene({
    name: 'jeep', from: TM.jeep * 2, to: TM.final * 2,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g, pen = LT.begin(), day = { W: 1, A: 0 };
      const tTake = wordAt('n14', 'they') ?? TM.jeep + 2.25, tRed = wordAt('n14', 'red') ?? TM.jeep + 3.66, tPast = wordAt('n14', 'past') ?? TM.jeep + 4.84;
      WD.streetRow(pen, camJ, day, () => day, PAINTS, { skip: [1] });
      // the season's thief at an upstairs window across the way, watching (a cameo; the pick is long over)
      { const [x0, y0] = camJ.p(-1.6, 7.3, 15), [x1, y1] = camJ.p(-0.4, 5.9, 15), ts = 0.046;
        pen.sprite(x0, y0, x1 - x0, y1 - y0, (gg) => { gg.translate((x1 - x0) / 2, (y1 - y0) * 0.5); gg.scale(ts, ts); gg.fillStyle = D.MEN.thief.shirt; gg.beginPath(); gg.roundRect(-300, 230, 600, 900, 160); gg.fill(); D.head(gg, D.MEN.thief, { look: [8, 6], yaw: 0.25 }); }, day); }
      // the red car: out from behind them, along the front of the row, past his car and away
      const cu = (t - (tRed - 0.45)) / ((tPast + 0.45) - (tRed - 0.45)), Zc = 6.4;
      if (cu > 0 && cu < 1) { const [px, py] = camJ.p(lerp(5.2, -6.0, cu), 0, Zc); pen.under(day, () => { WD.carSide(pen, px, py, camJ.s(Zc), PAINT.red, { dir: -1, wheel: -cu * 40 }); }); }
      LT.end(g);
      g.save(); g.globalCompositeOperation = 'destination-over'; const sk = g.createLinearGradient(0, 0, 0, 900); sk.addColorStop(0, 'rgb(136,190,228)'); sk.addColorStop(1, 'rgb(196,224,240)'); g.fillStyle = sk; g.fillRect(0, 0, C.W, C.H); g.restore();
      g.save();                    // sealed: the figures' arms set line and fill state that must not leak into the next frame
      // the two of them: she stands just behind his left shoulder (smaller, further back); from "They take him" her right hand
      // is on his shoulder (her arm behind him) and they lean away; his face goes from protest to worry
      const L = D.life(11, t, 1), talk = mouthAt('w13', t, TM.jeep + 0.2, TM.jeep + 1.85), s = 0.5, sf = 0.42;
      const take = D.mj((t - tTake - 0.05) / 0.45), away = D.mj((t - tTake - 0.3) / 1.4), land = D.mj((t - tTake) / 0.16);
      const ox = 600 + 30 * away, oy = 900, fx = 792 + 10 * away, fy = oy + 14;
      D.ofBust(g, fx, fy, sf, { yaw: -0.45 + 0.15 * take, look: [-10 + 4 * take, 2], frown: 0.45, browUp: -0.3 }, { lean: 0.02 * away });
      // her left arm (screen right), hanging at her side, inside the frame
      { const S1 = [fx + 300 * sf, fy + 470 * sf], H = { x: S1[0] + 14 * sf, y: S1[1] + 600 * sf, pose: 'rest' };
        const A = D.armBones(g, S1, [H.x, H.y], 330 * sf, -1, { skin: D.MEN.of.skin, long: true, sleeve: D.MEN.of.khaki, w0: 48 * sf, w1: 39 * sf, w2: 29 * sf });
        D.hand(g, A.Wr[0], A.Wr[1], A.ang, 205 * sf, 'rest', { skin: D.MEN.of.skin }); }
      D.owBust(g, ox, oy, s, { yaw: lerp(0.25, -0.62, take) + L.headYaw, look: [lerp(9, -10, take), 0], op: talk, browUp: 0.45, browIn: lerp(0.35, 1.9, take), frown: lerp(0.1, 1.0, take) }, { lean: L.lean + 0.04 * away });
      // his left arm (screen right), hanging
      { const S1 = [ox + 300 * s, oy + 470 * s], H = { x: S1[0] - 14 * s, y: S1[1] + 590 * s };
        const A = D.armBones(g, S1, [H.x, H.y], 330 * s, -1, { skin: D.MEN.ow.skin, sleeve: D.MEN.ow.shirt, cut: 0.5, w0: 64 * s, w1: 52 * s, w2: 40 * s });
        D.hand(g, A.Wr[0], A.Wr[1], A.ang, 210 * s, 'rest', { skin: D.MEN.ow.skin }); }
      // his right hand (screen left): out toward his car as he protests, open, then down at his side when she takes him
      const S0 = [ox - 300 * s, oy + 470 * s];
      const rest = [S0[0] + 30 * s, S0[1] + 560 * s, 1.68, 'rest'], point = [S0[0] - 380 * s, S0[1] + 130 * s, Math.PI - 0.16, 'open'];   // elbow down at his side, forearm out to his car: "this one"
      const keys = [[TM.jeep - 1, ...rest], [TM.jeep + 0.2, ...rest], [TM.jeep + 0.75, ...point], [tTake - 0.1, ...point], [tTake + 0.5, ...rest]];
      const H2 = D.keyArm(t, keys, { arc: 0.1, over: 0.04 });
      const A2 = D.armBones(g, S0, [H2.x, H2.y], 330 * s, -1, { skin: D.MEN.ow.skin, sleeve: D.MEN.ow.shirt, cut: 0.5, w0: 64 * s, w1: 52 * s, w2: 40 * s });
      D.handK(g, A2.Wr[0], A2.Wr[1], A2.ang, 210 * s, H2, { skin: D.MEN.ow.skin, left: true });
      // her right hand comes down onto his left shoulder from behind it (the wrist at his shoulder's top line, her arm behind him)
      if (land > 0) D.hand(g, ox + 115, oy + 190 - 34 * (1 - land), Math.PI / 2 + 0.12, 230 * sf, 'open', { skin: D.MEN.of.skin });
      const q = fadeIn(t, TM.jeep + 0.3) * fadeOut(t, TM.jeep + 2.4);
      title(g, '“IT’S BEEN PARKED', 1395, 92, q); title(g, 'HERE ALL NIGHT!”', 1492, 92, q);   // two lines: one would cross the right safe edge
      g.restore();
    },
  });

  // ------------------------------------------------------------------ L · that night: it passes you again, red in the ATM's light, brown in yours
  // A tracking shot beside the car: it holds the middle of the frame while the street slides past behind it. The ATM's white
  // light goes by first (red), then the orange of your lamp reaches it, front to back (brown), on "you'll still see brown".
  scene({
    name: 'final', from: TM.final * 2, to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g, pen = LT.begin(), u = t - TM.final;
      // the camera rides beside the car at a steady speed (eased in over the first 0.9 s): the street slides past behind it, the
      // ATM's white light first (red), then the lamps (brown), one after another, and it's still driving when the film ends
      const V = 359, x9 = clamp(u / 0.9), camX = u < 0.9 ? V * 0.9 * (2.5 * x9 ** 4 - 3 * x9 ** 5 + x9 ** 6) : V * (u - 0.45);
      const ATMX = 380 - camX, LAMPS_X = [1650 - camX, 2750 - camX], LAMPX = LAMPS_X[0], yG = 1210;
      const wAt = (x) => 1.9 * Math.exp(-Math.pow((x - ATMX) / 300, 2));
      const aAt = (x) => LAMPS_X.reduce((acc, lx) => acc + 1.7 * Math.exp(-Math.pow((x - lx) / 460, 2)), 0.1);
      const lightFn = (f) => (gg) => { const gr = gg.createLinearGradient(0, 0, 1080, 0); for (let i = 0; i <= 12; i++) gr.addColorStop(i / 12, LT.lightGrey(f(i * 90))); gg.fillStyle = gr; gg.fillRect(-100, -100, 1300, 2200); };
      const env = { W: lightFn(wAt), A: lightFn(aAt) };
      // behind: a shuttered shop front, the ATM's lit glass, the lamp post; the pavement; the road
      pen.beginPath(); pen.rect(-50, 0, 1180, yG - 150); pen.fill(MAT.wallE, env);
      for (let x = -400 - (camX % 380); x < 1200; x += 380) { pen.beginPath(); pen.rect(x, 640, 300, yG - 150 - 640); pen.fill(MAT.shutter, env); }
      pen.beginPath(); pen.rect(ATMX - 150, 560, 300, yG - 150 - 560); pen.fill(MAT.atmFrame, env);
      pen.beginPath(); pen.rect(ATMX - 128, 640, 256, yG - 160 - 640); pen.fill(MAT.atmGlass, { W: 1.8, A: 0.1 }); pen.glow('rgba(235,245,255,0.55)');
      pen.beginPath(); pen.rect(ATMX - 150, 560, 300, 70); pen.fill(MAT.atmBlue, { W: 1.2, A: 0.1 });
      pen.text('ATM', ATMX, 597, '700 52px Bahn', MAT.stopWhite, { W: 1.6, A: 0.1 });
      for (const LX of LAMPS_X) {
        if (LX < -500 || LX > 1600) continue;
        pen.beginPath(); pen.rect(LX - 12, 300, 24, yG - 150 - 300); pen.fill(MAT.pole, env);
        pen.beginPath(); pen.ellipse(LX - 60, 300, 90, 26, 0, Math.PI, TAU); pen.closePath(); pen.fill(MAT.lampHead, { W: 0, A: 0.3 });
        pen.beginPath(); pen.ellipse(LX - 60, 304, 70, 12, 0, 0, TAU); pen.fill(MAT.lampHead, { W: 0, A: 0.3 }); pen.glow('#ffd27a');
        { const eg = pen.eg, gr = eg.createRadialGradient(LX - 60, 310, 0, LX - 60, 310, 380); gr.addColorStop(0, 'rgba(255,170,55,0.45)'); gr.addColorStop(1, 'rgba(255,110,0,0)'); pen.beginPath(); pen.arc(LX - 60, 310, 380, 0, TAU); pen.glow(gr); }
      }
      pen.beginPath(); pen.rect(-50, yG - 150, 1180, 120); pen.fill(MAT.pave, env);
      pen.beginPath(); pen.rect(-50, yG - 30, 1180, 30); pen.fill(MAT.kerb, env);
      pen.beginPath(); pen.rect(-50, yG, 1180, 800); pen.fill(MAT.asphalt, env);
      // the car, its light sampled along its length
      const s = 210, xc = 520, x0 = xc - 1.95 * s, x1 = xc + 1.95 * s, N = 9, smp = (f) => Array.from({ length: N }, (_, i) => f(x0 + (x1 - x0) * i / (N - 1)));
      pen.under({ W: [x0, 0, x1, 0, ...smp(wAt)], A: [x0, 0, x1, 0, ...smp(aAt)] }, () => { WD.carSide(pen, xc, yG + 150, s, PAINT.red, { wheel: camX / (0.31 * s) }); });   // wheels roll with the ground
      { const tx = xc - 1.89 * s, ty = yG + 150 - 0.82 * s, eg = pen.eg, gr = eg.createRadialGradient(tx, ty, 0, tx, ty, 55); gr.addColorStop(0, 'rgba(255,60,40,0.95)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); pen.beginPath(); pen.arc(tx, ty, 55, 0, TAU); pen.glow(gr); }
      LT.end(g);
    },
  });

  U.endcard();
  C.start();
})();
