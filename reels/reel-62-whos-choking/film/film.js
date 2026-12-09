// Reel 62 · Who's Choking? A family dinner in a warm linocut print. Frame 0: the table from your seat, five numbered people,
// WHO'S CHOKING? Ten seconds on a ring; under Dad's coughing fit Mom (4) slips out through the door behind her chair; the
// freeze finds four at the table. The table rushes Dad; the quiet one snores; chair four is empty; the hallway; the boy; the
// back blows; her breath. Every scene is a pure function of t (seek(t) in any order); every frame sealed in save/restore.
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const U = window.UI, K = window.KIT;
  const { PAL, H32, cutPath, cutPoly, block, stroke, gouge, ringGouge, paper, finish, cutText, soundWord, setBoil } = window.PR;
  const { head, arm, torso, hand } = window.PPL;
  const FAM = window.FAM;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn'];
  const TAU = Math.PI * 2;

  // ---------------------------------------------------------------- the clock of the film (seconds). TIMING (film/timing.js,
  // written by place_vo.py from the placed voice) overrides these estimates.
  const T = Object.assign({
    n01: [0.12, 5.5], ring0: 3.9, ring1: 13.9, c01: [5.8, 8.1], c02: [8.4, 9.8], fit0: 10.0, fit1: 13.4, momUp: 10.9, momOut: 13.3,
    frz0: 13.95, frz1: 16.5, fit0: 10.0, fit1: 13.5, n02: [14.3, 16.1], n03: [16.7, 21.0], c03: [21.3, 23.0], n04: [23.4, 24.5], snore: 25.3,
    n05: [27.2, 32.8], n06: [33.1, 34.5], hall: 35.0, c04: [35.7, 37.2], nod: 37.3, c05: [37.7, 38.2], blow1: 38.7, blow2: 39.2,
    pop: 39.45, gasp: 39.9, light: 40.2, n07: [40.6, 43.0],
  }, window.TIMING || {});
  const FRZ = T.frz1 - T.frz0;
  const wt = (t) => (t < T.frz0 ? t : t < T.frz1 ? T.frz0 : t - FRZ);       // world time: it stops for the freeze
  const W_ = (tr) => (tr >= T.frz1 ? tr - FRZ : tr);                          // a real time after the freeze, in world time

  // ---------------------------------------------------------------- easing and keys
  const ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * u * (u * (u * 6 - 15) + 10); };   // minimum-jerk-like
  function key(t, ks) {                                    // [[t, v], ...] eased between keys (smootherstep), held outside
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], sm(ks[i - 1][0], ks[i][0], t));
    return ks[ks.length - 1][1];
  }
  const N = (seed) => C.noise1(seed);
  const NZ = [N(101), N(102), N(103), N(104), N(105), N(106), N(107), N(108), N(109), N(110), N(111), N(112)];
  const breath = (t, rate, ph) => 0.5 + 0.5 * Math.sin(t * TAU * rate + ph);
  function blink(t, i, per = 3.7) { const u = ((t + i * 1.31 + 0.4) % per + per) % per; return u < 0.07 ? ss(0, 0.07, u) : u < 0.16 ? 1 - ss(0.09, 0.16, u) : 0; }
  // an impulse: a sharp move that settles with one overshoot (a cough's jerk, a back blow)
  function jolt(t, t0, dur = 0.42) { if (t < t0 - 0.03 || t > t0 + dur) return 0; const u = (t - t0 + 0.03) / (dur + 0.03); return Math.sin(Math.min(u * 5, 1) * Math.PI / 2) * Math.exp(-u * 4.2) * Math.cos(u * 7.5) * (u < 0.2 ? u / 0.2 : 1); }
  // mouth flap while a line plays: open amount driven by the words (WORDS from the placed voice when there; else syllable-rate noise)
  function talk(t, span, seed = 1) {
    if (!span || t < span[0] || t > span[1]) return 0;
    const ws = window.WORDS || [];
    const u = t - span[0], env = ss(0, 0.06, u) * (1 - ss(span[1] - span[0] - 0.08, span[1] - span[0], u));
    return env * clamp(0.35 + 0.65 * Math.abs(Math.sin(u * 13.5 + seed)) * (0.7 + 0.3 * NZ[seed % 12](u * 3)));
  }

  // ---------------------------------------------------------------- the room, the table, the food (screen space at camera scale 1)
  const VP = [540, 610];                                   // the vanishing point: the back wall's centre
  const BW = [262, 430, 818, 800];                         // the back wall: x0, y0, x1, y1
  function room(g, t, lit = 1) {
    // ceiling, side walls, back wall: warm plaster, the far wall in shadow at the corners
    block(g, () => cutPoly(g, [[-300, -300], [1380, -300], [BW[2], BW[1]], [BW[0], BW[1]]], 1, 201), '#efc27e', { lw: 0 });
    block(g, () => cutPoly(g, [[-300, -300], [BW[0], BW[1]], [BW[0], BW[3]], [-300, 2400]], 1, 202), PAL.wallD, { lw: 0 });
    block(g, () => cutPoly(g, [[1380, -300], [BW[2], BW[1]], [BW[2], BW[3]], [1380, 2400]], 1, 203), PAL.wallD, { lw: 0 });
    block(g, () => cutPoly(g, [[BW[0], BW[1]], [BW[2], BW[1]], [BW[2], BW[3]], [BW[0], BW[3]]], 1, 204), PAL.wall, { lw: 0 });
    // the corners and the cornice, cut lines
    g.strokeStyle = PAL.ink; g.lineWidth = 5; g.lineCap = 'round';
    for (const [a, b] of [[[BW[0], BW[1]], [BW[0], BW[3]]], [[BW[2], BW[1]], [BW[2], BW[3]]], [[BW[0], BW[1]], [BW[2], BW[1]]], [[BW[0], BW[1]], [-300, -300]], [[BW[2], BW[1]], [1380, -300]]]) {
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    }
    // wallpaper: carved vertical stripes on the side walls (perspective), dots on the back wall
    gouge(g, () => cutPoly(g, [[-300, -300], [BW[0], BW[1]], [BW[0], BW[3]], [-300, 2400]], 0, 202), [-300, 0, BW[0], 1900], { ang: 1.5, gap: 34, len: 60, w: 3, dens: 0.6, seed: 205, col: '#caa877' });
    gouge(g, () => cutPoly(g, [[1380, -300], [BW[2], BW[1]], [BW[2], BW[3]], [1380, 2400]], 0, 203), [BW[2], 0, 1380, 1900], { ang: 1.5, gap: 34, len: 60, w: 3, dens: 0.6, seed: 206, col: '#caa877' });
    g.fillStyle = '#ebb874';
    for (let y = BW[1] + 30; y < BW[3]; y += 42) for (let x = BW[0] + 26 + ((y / 42) % 2) * 21; x < BW[2]; x += 42) { g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); }
    holiday(g, t);
    // the window on the left wall, far back: night outside, a string of lights (the street where the season's thief walks past)
    windowL(g, t);
    // a framed print on the back wall, right of centre: a little sailing boat (kept plain)
    block(g, () => cutPoly(g, [[600, 470], [700, 470], [700, 560], [600, 560]], 1, 207), PAL.wood, { lw: 5 });
    block(g, () => cutPoly(g, [[612, 482], [688, 482], [688, 548], [612, 548]], 1, 208), PAL.cloth, { lw: 3 });
    block(g, () => cutPath(g, [[630, 530], [672, 530], [664, 540], [638, 540]], 0.6, 209), PAL.blue, { lw: 2.5 });
    block(g, () => cutPath(g, [[650, 494], [650, 528], [668, 528]], 0.6, 210), PAL.red, { lw: 2.5 });
    // the hall door in the right wall, just behind Mom's chair: a dark gap when open, its edge lit from the hall
    door(g, t);
    // the pendant lamp over the table, and its glow
    const gl = g.createRadialGradient(540, 560, 10, 540, 560, 520);
    gl.addColorStop(0, `rgba(255,226,150,${0.7 * lit})`); gl.addColorStop(1, 'rgba(248,213,133,0)');
    g.fillStyle = gl; g.fillRect(0, 200, 1080, 900);
    g.strokeStyle = PAL.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(540, -300); g.lineTo(540, 470); g.stroke();
    block(g, () => cutPath(g, [[492, 520], [508, 478], [540, 468], [572, 478], [588, 520]], 1, 211), PAL.green, { lw: 5 });
    g.beginPath(); g.ellipse(540, 522, 46, 9, 0, 0, TAU); g.fillStyle = PAL.goldL; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 3.5; g.stroke();
  }
  // holiday dressing: a string of lights along the back wall's cornice, a wreath with a red bow, a garland over the print
  function holiday(g, t) {
    g.strokeStyle = PAL.greenD; g.lineWidth = 3;
    g.beginPath(); g.moveTo(BW[0] + 6, BW[1] + 18);
    for (let i = 1; i <= 8; i++) { const x = lerp(BW[0] + 6, BW[2] - 6, i / 8), xm = lerp(BW[0] + 6, BW[2] - 6, (i - 0.5) / 8); g.quadraticCurveTo(xm, BW[1] + 46, x, BW[1] + 18); }
    g.stroke();
    const cols = [PAL.red, PAL.gold, PAL.green, '#3f7fc4'];
    for (let i = 0; i < 16; i++) {
      const u = (i + 0.5) / 16, x = lerp(BW[0] + 6, BW[2] - 6, u), seg = u * 8 - Math.floor(u * 8), y = BW[1] + 18 + 28 * 4 * seg * (1 - seg) * 0.9;
      const tw = 0.55 + 0.45 * Math.sin(t * 2.6 + i * 1.9);
      g.save(); g.globalAlpha = 0.35 * tw; g.beginPath(); g.arc(x, y + 6, 13, 0, TAU); g.fillStyle = PAL.goldL; g.fill(); g.restore();
      g.beginPath(); g.ellipse(x, y + 7, 5, 8, 0, 0, TAU); g.fillStyle = cols[i % 4]; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 2; g.stroke();
    }
    // the wreath, left of the lamp
    g.save(); g.translate(380, 545);
    g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.strokeStyle = PAL.ink; g.lineWidth = 28; g.stroke(); g.strokeStyle = PAL.green; g.lineWidth = 21; g.stroke();
    for (let i = 0; i < 10; i++) { const a = i * 0.63; g.beginPath(); g.arc(Math.cos(a) * 44, Math.sin(a) * 44, 5, 0, TAU); g.fillStyle = PAL.red; g.fill(); }
    block(g, () => cutPath(g, [[-24, 34], [0, 44], [24, 34], [16, 56], [0, 48], [-16, 56]], 0.6, 213), PAL.red, { lw: 3.5 });
    g.restore();
    // a garland over the framed print
    g.strokeStyle = PAL.green; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(592, 470); g.quadraticCurveTo(650, 500, 708, 470); g.stroke();
  }
  function windowL(g, t) {
    const P = [[96, 430], [206, 462], [206, 668], [96, 690]];
    block(g, () => cutPoly(g, P, 1, 220), PAL.blueD, { lw: 0 });
    // the thief's walk past (a cameo, half the size of anyone at the table, from ~17 to ~22 s real time)
    thiefCameo(g, t);
    // string lights
    for (let i = 0; i < 6; i++) {
      const x = 106 + i * 18, y = 452 + i * 5 + Math.sin(i * 1.7) * 4, on = 0.5 + 0.5 * Math.sin(t * 2.3 + i * 2.1);
      g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fillStyle = i % 2 ? `rgba(234,168,58,${0.6 + 0.4 * on})` : `rgba(224,112,94,${0.6 + 0.4 * on})`; g.fill();
    }
    block(g, () => cutPoly(g, P, 1, 220), null, { lw: 7 });
    g.strokeStyle = PAL.wood; g.lineWidth = 8;
    g.beginPath(); g.moveTo(151, 446); g.lineTo(151, 679); g.moveTo(96, 560); g.lineTo(206, 565); g.stroke();
    g.strokeStyle = PAL.ink; g.lineWidth = 3; g.stroke();
    // curtains
    block(g, () => cutPath(g, [[70, 410], [112, 420], [104, 560], [116, 710], [66, 716]], 1.2, 221), PAL.red, { lw: 5 });
    block(g, () => cutPath(g, [[196, 446], [228, 438], [232, 690], [190, 680], [204, 560]], 1.2, 222), PAL.red, { lw: 5 });
  }
  function thiefCameo(g, t) {
    const t0 = 16.9, t1 = 22.4;                         // real time (the walk goes on after the freeze)
    if (t < t0 || t > t1) return;
    const u = (t - t0) / (t1 - t0), x = lerp(84, 222, u), y = 600 + Math.abs(Math.sin(u * 22)) * -2.5;
    g.save();
    g.beginPath(); g.moveTo(96, 430); g.lineTo(206, 462); g.lineTo(206, 668); g.lineTo(96, 690); g.closePath(); g.clip();
    g.translate(x, y); g.scale(0.42, 0.42);
    // shoulders in a dark jacket, his head in three-quarter, the maroon cap with its brim (the brim always shows)
    g.fillStyle = '#2b2530'; g.beginPath(); g.ellipse(0, 80, 54, 40, 0, 0, TAU); g.fill();
    g.fillStyle = '#b07a55'; g.beginPath(); g.ellipse(0, 18, 28, 34, 0, 0, TAU); g.fill();
    g.fillStyle = '#6e1f2a'; g.beginPath(); g.ellipse(0, -8, 31, 20, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(22, -6, 24, 7, 0.08, 0, TAU); g.fill();
    g.fillStyle = PAL.ink; g.beginPath(); g.arc(-9, 30, 3, 0, TAU); g.fill();     // the mole on his left cheek (he faces screen-left)
    g.restore();
  }
  // the hall door: in the right wall, a panel that swings in; open k 0..1
  const DOOR = [[858, 520], [930, 498], [930, 830], [858, 806]];
  function door(g, t) {
    const k = doorOpen(t);
    block(g, () => cutPoly(g, [[850, 510], [940, 484], [940, 840], [850, 814]], 1, 230), PAL.wood, { lw: 5 });   // frame
    block(g, () => cutPoly(g, DOOR, 0.8, 231), '#3b2a22', { lw: 3.5 });                                         // the dark hall beyond
    // a sliver of warm light down the hall when it's open
    if (k > 0.02) { g.fillStyle = `rgba(234,168,58,${0.55 * k})`; g.beginPath(); g.moveTo(870, 560); g.lineTo(900, 552); g.lineTo(900, 800); g.lineTo(870, 798); g.fill(); }
    // the door leaf, hinged at the far edge, swinging into the hall
    const hx = 930, wid = lerp(72, 14, k);
    block(g, () => cutPoly(g, [[hx - wid, 520 + (1 - wid / 72) * -16], [hx, 498], [hx, 830], [hx - wid, 806 + (1 - wid / 72) * 10]], 0.8, 232), '#8d5a36', { lw: 4.5 });
    if (wid > 30) { g.beginPath(); g.arc(hx - wid + 10, 660, 4.5, 0, TAU); g.fillStyle = PAL.gold; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 2.5; g.stroke(); }
  }
  const doorOpen = (t) => { const w = wt(t); return key(w, [[T.momUp + 1.0, 0], [T.momUp + 1.6, 0.92], [T.momOut + 0.4, 0.92], [T.momOut + 1.6, 0.6]]); };

  // the table in one-point perspective: far edge y 860, near edge below the frame
  const TB = { fy: 880, fx0: 360, fx1: 720, ny: 2050, nx0: -400, nx1: 1480 };
  const tx = (u, y) => { const k = (y - TB.fy) / (TB.ny - TB.fy); return lerp(lerp(TB.fx0, TB.nx0, k), lerp(TB.fx1, TB.nx1, k), u); };
  function table(g, t) {
    const top = () => cutPoly(g, [[TB.fx0, TB.fy], [TB.fx1, TB.fy], [TB.nx1, TB.ny], [TB.nx0, TB.ny]], 1, 240);
    block(g, top, PAL.cloth, { lw: 6 });
    // the cloth's fall over the far edge
    block(g, () => cutPoly(g, [[TB.fx0 - 8, TB.fy], [TB.fx1 + 8, TB.fy], [TB.fx1 + 10, TB.fy + 34], [TB.fx0 - 10, TB.fy + 34]], 1, 241), PAL.clothD, { lw: 4.5 });
    // a red runner down the middle
    block(g, () => cutPoly(g, [[tx(0.36, TB.fy), TB.fy], [tx(0.64, TB.fy), TB.fy], [tx(0.62, TB.ny), TB.ny], [tx(0.38, TB.ny), TB.ny]], 1, 242), PAL.red, { lw: 4 });
    gouge(g, () => cutPoly(g, [[tx(0.36, TB.fy), TB.fy], [tx(0.64, TB.fy), TB.fy], [tx(0.62, TB.ny), TB.ny], [tx(0.38, TB.ny), TB.ny]], 0, 242), [300, 860, 800, 2000], { ang: 0.0, gap: 22, len: 30, w: 3, dens: 0.45, seed: 243, col: PAL.redD });
    // the cloth's weave, carved light
    gouge(g, top, [0, 860, 1080, 2000], { ang: 0.04, gap: 26, len: 50, w: 2.2, dens: 0.35, seed: 244, col: PAL.clothD });
  }
  // a plate with food at a seat: x, y on the cloth, scale (by depth), how much is eaten
  function plate(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s * 0.5);
    g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fillStyle = '#fbf6ea'; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 6; g.stroke();
    g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.strokeStyle = PAL.blue; g.lineWidth = 4; g.stroke();
    g.restore();
    g.save(); g.translate(x, y); g.scale(s, s);
    if (!o.empty) {
      block(g, () => cutPath(g, [[-30, -6], [-8, -16], [10, -10], [6, 6], [-22, 8]], 1, 251 + (o.seed || 0)), '#a2552f', { lw: 3.5 });    // roast slices
      if (o.bite) { g.beginPath(); g.arc(4, -12, 7, 0, TAU); g.fillStyle = '#fbf6ea'; g.fill(); }
      block(g, () => cutPath(g, [[12, -4], [30, -8], [36, 4], [20, 10]], 1, 253 + (o.seed || 0)), PAL.green, { lw: 3.5 });               // greens
      g.beginPath(); g.ellipse(-8, 10, 12, 7, 0, 0, TAU); g.fillStyle = PAL.goldL; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 3; g.stroke();   // a potato
    }
    g.restore();
  }
  function centrepiece(g, t) {
    // the roast on its platter, the potatoes, a gravy boat, two candles
    g.save(); g.translate(540, 1110);
    g.save(); g.scale(1, 0.5); g.beginPath(); g.ellipse(0, 0, 150, 120, 0, 0, TAU); g.fillStyle = '#fbf6ea'; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 7; g.stroke(); g.restore();
    const rp = () => cutPath(g, [[-96, 8], [-90, -40], [-50, -72], [10, -78], [64, -60], [96, -22], [92, 14], [40, 28], [-40, 28]], 1.4, 261);
    block(g, rp, '#a2552f', { lw: 6 });
    ringGouge(g, rp, -4, 40, 40, 120, { gap: 15, seed: 262, col: '#d08b52', a0: Math.PI * 1.05, a1: Math.PI * 1.95, dens: 0.6 });
    for (const sd of [-1, 1]) { block(g, () => cutPath(g, [[sd * 88, -20], [sd * 122, -44], [sd * 132, -36], [sd * 98, -4]], 1, 263 + sd), '#c7834c', { lw: 5 }); g.beginPath(); g.arc(sd * 130, -42, 9, 0, TAU); g.fillStyle = PAL.cloth; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 3.5; g.stroke(); }
    g.restore();
    // a bowl of potatoes on the left, gravy on the right
    g.save(); g.translate(410, 1230);
    g.save(); g.scale(1, 0.45); g.beginPath(); g.arc(0, 0, 66, 0, TAU); g.fillStyle = PAL.green; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 6; g.stroke(); g.restore();
    for (const [x, y] of [[-26, -14], [4, -20], [26, -10], [-10, -4], [14, -2]]) { g.beginPath(); g.ellipse(x, y, 17, 12, 0.3, 0, TAU); g.fillStyle = PAL.goldL; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 3.5; g.stroke(); }
    g.restore();
    g.save(); g.translate(680, 1240);
    block(g, () => cutPath(g, [[-44, -8], [-30, -30], [30, -30], [58, -40], [44, -8], [24, 12], [-24, 12]], 1, 266), '#fbf6ea', { lw: 5 });
    g.beginPath(); g.ellipse(0, -26, 28, 6, 0, 0, TAU); g.fillStyle = '#7a3f1e'; g.fill();
    g.restore();
    // candles in brass holders, flames moving
    for (const [x, y, sd] of [[462, 990, 1], [618, 990, 2]]) {
      g.save(); g.translate(x, y);
      block(g, () => cutPoly(g, [[-9, -86], [9, -86], [9, 0], [-9, 0]], 0.6, 270 + sd), PAL.cloth, { lw: 4 });
      g.beginPath(); g.ellipse(0, 2, 20, 7, 0, 0, TAU); g.fillStyle = PAL.gold; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 3.5; g.stroke();
      const fl = NZ[sd](t * 3.1) * 3, h = 22 + NZ[sd + 3](t * 4.3) * 3;
      g.beginPath(); g.moveTo(0, -88); g.quadraticCurveTo(-10, -98, fl, -88 - h); g.quadraticCurveTo(10, -98, 0, -88); g.fillStyle = PAL.goldL; g.fill(); g.strokeStyle = PAL.goldD; g.lineWidth = 2.5; g.stroke();
      g.restore();
    }
  }
  // glasses of water at each place (Dad's rattles in his fit)
  function glass(g, x, y, s, fill = 0.7, shake = 0) {
    g.save(); g.translate(x + shake, y); g.scale(s, s);
    g.beginPath(); g.moveTo(-20, -70); g.lineTo(20, -70); g.lineTo(16, 0); g.lineTo(-16, 0); g.closePath();
    g.fillStyle = 'rgba(214,230,232,0.55)'; g.fill();
    g.save(); g.clip(); g.fillStyle = 'rgba(122,170,190,0.55)'; g.fillRect(-24, -70 * fill, 48, 70); g.restore();
    g.strokeStyle = PAL.ink; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.moveTo(-10, -60); g.lineTo(-8, -10); g.strokeStyle = '#fbf6ea'; g.lineWidth = 3; g.stroke();
    g.restore();
  }

  // ---------------------------------------------------------------- the people at the table, posed by world time
  // seat anchors (screen, camera scale 1): the head's centre and its size (s: head width / 100)
  const SEAT = {
    dad: { x: 150, y: 1190, s: 2.0 }, girl: { x: 298, y: 812, s: 1.45 }, gpa: { x: 540, y: 716, s: 1.3 },
    mom: { x: 782, y: 812, s: 1.45 }, boy: { x: 832, y: 1222, s: 1.85 },
  };
  function place(g, S, fn) { g.save(); g.translate(S.x, S.y); g.scale(S.s, S.s); fn(); g.restore(); }
  const ARM = { L1: 82, L2: 76, w: 30, hs: 0.78 };
  // a dining chair's back, seen from the front (behind whoever sits in it)
  function chairBack(g, x, y, s, seed) {
    g.save(); g.translate(x, y); g.scale(s, s);
    for (const sd of [-1, 1]) block(g, () => cutPoly(g, [[sd * 96 - 9, -10], [sd * 96 + 9, -14], [sd * 96 + 10, 110], [sd * 96 - 10, 110]], 0.8, seed + sd), PAL.wood, { lw: 4.5 });
    for (const x of [-44, 0, 44]) block(g, () => cutPoly(g, [[x - 7, 4], [x + 7, 4], [x + 7, 110], [x - 7, 110]], 0.6, seed + 20 + x), PAL.wood, { lw: 4 });
    block(g, () => cutPoly(g, [[-104, 96], [104, 96], [104, 114], [-104, 114]], 0.6, seed + 30), PAL.woodD, { lw: 4 });
    block(g, () => cutPath(g, [[-112, -4], [-60, -30], [0, -38], [60, -30], [112, -4], [104, 26], [0, 10], [-104, 26]], 1, seed + 5), PAL.wood, { lw: 4.5 });
    gouge(g, () => cutPath(g, [[-112, -4], [-60, -30], [0, -38], [60, -30], [112, -4], [104, 26], [0, 10], [-104, 26]], 0, seed + 5), [-115, -40, 115, 30], { ang: 0.05, gap: 9, len: 30, w: 2.2, dens: 0.5, seed: seed + 6, col: PAL.woodD });
    g.restore();
  }

  // Dad (1): small coughs from frame 0, then the big fit; the rush; "Wrong pipe! I'm fine!"
  const COUGHS = T.coughs || [-0.12, 2.4, 5.6, 9.9, 10.05, 10.45, 10.85, 11.3, 11.7, 12.2, 12.75, 13.35];   // world times of each cough
  const BIG = T.bigCoughs || [10.05, 10.85, 11.7, 12.75];
  function dadPose(t) {
    const w = wt(t);
    let j = 0, lastC = -9;
    for (const c of COUGHS) { j += jolt(w, c, 0.4) * (c >= T.fit0 - 0.01 ? 1.25 : 0.7); if (c <= w) lastC = c; }
    const fit = ss(T.fit0 - 0.4, T.fit0 + 0.1, w) * (1 - ss(T.fit1 - 0.1, T.fit1 + 1.0, w));
    const sinceC = w - lastC, inCough = sinceC < 0.34 && sinceC >= -0.02;
    const fine = W_(T.c03[0]);
    const calm = ss(fine - 0.3, fine + 1.0, w);
    return {
      lean: 0.04 + fit * 0.14 + j * 0.08 - calm * 0.04, dy: j * 12 + fit * 14, turn: 0.4 - fit * 0.12 - j * 0.1,
      eyes: inCough || (fit > 0.5 && w < T.fit1 + 0.2) ? 'squeeze' : 1, brow: 0.2, knit: 0.6 + fit * 0.4 - calm * 0.6,
      mouth: inCough ? { open: 0.95, kind: 'o', wide: 0.6 } : { open: talk(t, T.c03, 3) * 0.9 + (fit > 0.3 && w < T.fit1 + 0.2 ? 0.3 : 0.08), kind: 'talk', wide: 0.6, smile: calm * 0.5 },
      flush: 0.6 + fit * 0.35 - calm * 0.3, wave: ss(fine - 0.1, fine + 0.4, w) * (1 - ss(fine + 1.6, fine + 2.2, w)),
      look: [0.6, 0.3],
    };
  }
  function drawDad(g, t) {
    const P = FAM.dad, S = SEAT.dad, D = dadPose(t), w = wt(t), br = breath(w, 0.28, 0.3);
    place(g, S, () => {
      g.save(); g.translate(0, D.dy); g.rotate(D.lean);
      // his far arm (screen right) on the table, a fork in his hand: behind his body, only the hand and cuff show
      const fork = (gg) => { gg.fillStyle = '#9aa3a8'; gg.fillRect(-3.5, 22, 7, 58); for (const k of [-5, 0, 5]) gg.fillRect(k - 1.2, 78, 2.4, 14); gg.strokeStyle = PAL.ink; gg.lineWidth = 2; gg.strokeRect(-3.5, 22, 7, 58); };
      arm(g, { sx: 60, sy: 130, tx: 150, ty: 150, bend: -1, L1: 92, L2: 86, w: 36, hand: 'hold', side: -1, habs: -0.2, hs: 0.85, held: fork }, P);
      torso(g, P, { sw: 196, bot: 480, br });
      g.save(); g.translate(0, -4); head(g, P, { turn: D.turn, eyes: D.eyes, brow: D.brow, knit: D.knit, mouth: D.mouth, flush: D.flush, look: D.look, tilt: -0.04 - D.lean * 0.4 }); g.restore();
      // his near arm: a fist on his chest while he coughs; a wave ("I'm fine") afterwards
      const wv = D.wave, hx = lerp(6, 120, wv) + 10 * Math.sin(w * 10) * wv, hy = lerp(176, 70, wv);
      arm(g, { sx: -86, sy: 118, tx: hx, ty: hy, bend: 1, L1: 92, L2: 86, w: 38, hand: wv > 0.5 ? 'open' : 'fist', side: 1, ...(wv > 0.5 ? { habs: -1.3 } : { ha: -0.6 }), hs: 0.85 }, P);
      g.restore();
    });
  }

  // the daughter (2): laughing at her phone, a hand over her mouth; turns to Dad in the fit; in the rush she reaches to thump his back
  function girlPose(t) {
    const w = wt(t), fit = ss(T.fit0, T.fit0 + 0.6, w) * (1 - ss(T.ring1 - 0.1, T.ring1 + 0.7, w));
    const rush = ss(W_(T.n03[0]) - 0.1, W_(T.n03[0]) + 0.5, w) * (1 - ss(W_(T.c03[0]) + 0.6, W_(T.c03[0]) + 1.4, w));
    const say = talk(t, T.c02, 5);
    const laughing = (w < T.fit0 - 0.1 || w > W_(T.n05[0]) - 1) ? 1 : 0;
    const shake = laughing * Math.sin(w * 21) * (0.6 + 0.4 * NZ[4](w * 2));
    return { turn: lerp(0.45, 0.85, Math.max(fit, rush)), eyes: laughing && say < 0.05 ? 'smile' : 1, shake, say,
      mouth: say > 0 ? { open: 0.3 + say * 0.6, kind: 'laugh', wide: 0.6, smile: 0.7 } : laughing ? { open: 0.5 + 0.2 * Math.abs(shake), kind: 'laugh', wide: 0.7, smile: 0.8 } : { open: 0.05, smile: 0.05 },
      brow: laughing ? 0.35 : 0.5, knit: fit > 0.5 ? 0.35 : 0,
      handUp: laughing ? (1 - ss(T.fit0 - 0.2, T.fit0 + 0.3, w)) + ss(W_(T.n05[0]) - 1, W_(T.n05[0]) - 0.5, w) : 0, rush, fit };
  }
  function drawGirl(g, t) {
    const P = FAM.girl, S = SEAT.girl, D = girlPose(t), w = wt(t), br = breath(w, 0.3, 1.2);
    chairBack(g, S.x, S.y + 128 * S.s, S.s, 330);
    place(g, S, () => {
      g.save(); g.rotate(D.shake * 0.025 + D.rush * 0.1); g.translate(D.rush * 26, D.shake * 2.5);
      torso(g, P, { sw: 168, bot: 236, br });
      const phone = (gg) => { gg.save(); gg.rotate(0.15); block(gg, () => cutPoly(gg, [[-17, 8], [17, 8], [17, 66], [-17, 66]], 0.6, 281), PAL.ink, { lw: 3 }); gg.fillStyle = '#8fb4c9'; gg.fillRect(-12, 14, 24, 46); gg.restore(); };
      // the phone in her far hand (screen right), held up at her chest, tipped towards her face
      arm(g, { sx: 70, sy: 112, tx: lerp(58, 96, D.rush), ty: lerp(178, 226, D.rush), bend: -1, ...ARM, hand: 'hold', side: -1, ha: -2.7, held: phone }, P);
      head(g, P, { turn: D.turn, eyes: D.eyes, mouth: D.mouth, brow: D.brow, knit: D.knit, tailSwing: D.shake * 0.4, look: D.fit > 0.3 || D.rush > 0.3 ? [-1, 0.5] : [0.4, 0.8], tilt: D.shake * 0.03 });
      // her near hand over her mouth while she laughs; down on the table otherwise; reaching for Dad in the rush
      const hu = D.handUp;
      arm(g, { sx: -70, sy: 112, tx: lerp(lerp(-40, -14, hu), -150, D.rush), ty: lerp(lerp(226, 64, hu), 200, D.rush), bend: 1, ...ARM, hand: 'flat', side: 1, habs: hu > 0.5 ? -1.2 : D.rush > 0.5 ? 2.6 : 1.4 }, P);
      g.restore();
    });
  }

  // Grandpa (3), at the head of the table, behind its far edge: asleep, head back, mouth open, his chest rising; the snore
  function drawGpa(g, t) {
    const P = FAM.gpa, S = SEAT.gpa, w = wt(t), br = breath(w, 0.2, 0);
    const sn = W_(T.snore), snk = ss(sn - 0.15, sn + 0.15, w) * (1 - ss(sn + 1.2, sn + 1.8, w)), j = jolt(w, sn, 0.6);
    chairBack(g, S.x, S.y + 100 * S.s, S.s * 1.05, 340);
    place(g, S, () => {
      g.save(); g.translate(0, -br * 4);
      torso(g, P, { sw: 176, bot: 230, br: br * 1.8 });
      g.save(); g.translate(0, -6 - br * 4 - j * 8); g.rotate(j * 0.05);
      head(g, P, { pitch: 0.55 - j * 0.2, eyes: 'shut', brow: snk * 0.6, knit: 0.1, mouth: { open: 0.36 + br * 0.14 + snk * 0.5, kind: 'o', wide: 0.3 }, turn: 0.04, tilt: 0.06 });
      g.restore(); g.restore();
    });
  }

  // Mom (4): still, fingers at her collar, a tight smile and a rising flush; under Dad's fit she lifts one finger, stands, and goes
  function momPose(t) {
    const w = wt(t), up = T.momUp;
    return {
      collar: key(w, [[0, 1], [2.2, 1], [3.0, 0.1], [up - 0.6, 0.1], [up - 0.2, 0.0]]),
      finger: key(w, [[up - 0.35, 0], [up + 0.05, 1], [up + 0.85, 1], [up + 1.15, 0]]),
      rise: sm(up + 0.3, up + 1.0, w), turnAway: sm(up + 0.65, up + 1.15, w), walk: sm(up + 1.0, T.momOut, w),
      flush: key(w, [[0, 0.4], [6, 0.55], [12, 0.75]]),
      smile: key(w, [[T.c01[1] - 0.6, 0.25], [T.c01[1] - 0.2, 0.8], [T.c01[1] + 1.0, 0.8], [T.c01[1] + 1.6, 0.35]]),
      look: w > T.c01[1] - 0.6 && w < T.c01[1] + 1.4 ? [1, 0.5] : [-0.4, 0.1],
      gone: w > T.momOut,
    };
  }
  function drawMom(g, t) {
    const P = FAM.mom, M = momPose(t), w = wt(t), S = SEAT.mom;
    chairBack(g, S.x, S.y + 128 * S.s, S.s, 350);
    if (M.gone) { napkin(g, S.x + 18, S.y + 96 * S.s, S.s); return; }
    const br = breath(w, 0.6, 0.7) * 0.25;               // hardly breathing: a small, fast, shallow rise
    const x = S.x + M.walk * 120 + M.turnAway * 18, y = S.y - M.rise * 62 - M.walk * 18, s = S.s * (1 - M.walk * 0.1);
    g.save();
    if (M.walk > 0) { g.beginPath(); g.rect(-400, -400, 940 + 400, 3000); g.clip(); }     // through the door: the wall nearer us hides her
    g.translate(x, y); g.scale(s, s); g.rotate(M.turnAway * 0.05);
    torso(g, P, { sw: 162, bot: 236 + M.rise * 60, br });
    // her far hand (screen right) by her plate, until she stands
    if (M.rise < 0.4) arm(g, { sx: 66, sy: 112, tx: 40, ty: 232, bend: -1, ...ARM, hand: 'flat', side: -1, habs: 1.9 }, P);
    head(g, P, { turn: lerp(-0.45, 0.6, M.turnAway), back: ss(0.35, 0.8, M.turnAway), eyes: 1, wide: 0.6, brow: 0.5, knit: 0.6, mouth: { kind: 'tight', smile: M.smile }, flush: M.flush, look: M.look });
    // her near hand: fingertips at her collar, then down by her plate; up with one finger ("one sec") as she stands
    const c = M.collar, f = M.finger;
    arm(g, { sx: -66, sy: 112, tx: lerp(lerp(-36, -26, c), -96, f), ty: lerp(lerp(236, 126, c), 34, f), bend: 1, ...ARM,
      hand: f > 0.5 ? 'one' : c > 0.5 ? 'cup' : 'flat', side: 1, habs: f > 0.5 ? -1.62 : c > 0.5 ? -1.15 : 1.3 }, P);
    g.restore();
  }
  function napkin(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    // her napkin, dropped over the back of her chair: folded over the rail, hanging down in front of the slats
    block(g, () => cutPoly(g, [[-38, -8], [36, -10], [40, 40], [46, 88], [-30, 96], [-40, 44]], 1, 361), PAL.cloth, { lw: 4.5 });
    g.strokeStyle = PAL.red; g.lineWidth = 5; g.beginPath(); g.moveTo(-40, 56); g.quadraticCurveTo(0, 50, 40, 58); g.stroke();
    g.strokeStyle = PAL.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-38, 10); g.lineTo(38, 8); g.moveTo(6, 14); g.lineTo(10, 90); g.stroke();
    g.restore();
  }

  // the boy (5): talking ("Grandpa's asleep, so can I have his potatoes?"), fork pointed at Grandpa's plate; in the rush he grabs Dad's glass
  function drawBoy(g, t) {
    const P = FAM.boy, S = SEAT.boy, w = wt(t), br = breath(w, 0.32, 2.1);
    const say = talk(t, T.c01, 7), fit = ss(T.fit0, T.fit0 + 0.5, w) * (1 - ss(T.ring1 - 0.1, T.ring1 + 0.7, w));
    const rush = ss(W_(T.n03[0]), W_(T.n03[0]) + 0.6, w) * (1 - ss(W_(T.c03[0]) + 0.6, W_(T.c03[0]) + 1.4, w));
    const lean = key(w, [[T.c01[0] - 0.4, 0], [T.c01[0] + 0.2, 1], [T.c01[1] + 0.1, 1], [T.c01[1] + 0.7, 0]]);
    const laugh = ss(W_(T.snore) + 0.2, W_(T.snore) + 0.5, w) * (1 - ss(W_(T.snore) + 2.0, W_(T.snore) + 2.6, w));
    place(g, S, () => {
      g.save(); g.rotate(-lean * 0.06 - rush * 0.08); g.translate(-lean * 18 - rush * 20, lean * 4);
      torso(g, P, { sw: 158, bot: 440, br });
      head(g, P, { turn: lerp(-0.45, -0.7, Math.max(fit, rush)), eyes: laugh > 0.5 ? 'smile' : 1, wide: fit * 0.5, brow: 0.45 + fit * 0.4, knit: 0,
        mouth: laugh > 0.3 ? { open: 0.6, kind: 'laugh', smile: 0.8 } : { open: say, kind: 'talk', wide: 0.5, smile: 0.25 }, look: [-1, lean > 0.5 ? -0.2 : 0.1] });
      const fork = (gg) => { gg.fillStyle = '#9aa3a8'; gg.fillRect(-3.5, 22, 7, 58); for (const k of [-5, 0, 5]) gg.fillRect(k - 1.2, 78, 2.4, 14); gg.strokeStyle = PAL.ink; gg.lineWidth = 2; gg.strokeRect(-3.5, 22, 7, 58); };
      // his far arm (screen left) out over the table, the fork pointing at Grandpa's plate as he asks; grabbing Dad's glass in the rush
      arm(g, { sx: -70, sy: 112, tx: lerp(-120, -170, lean) - rush * 70, ty: lerp(150, 70, lean) + rush * 40, bend: -1, L1: 84, L2: 78, w: 32, hand: 'hold', side: -1, habs: lerp(-2.0, -2.5, lean), hs: 0.8, held: rush > 0.4 ? waterGlass : fork }, P);
      g.restore();
    });
  }

  function waterGlass(gg) { gg.save(); gg.translate(0, 40); gg.scale(0.7, 0.7); gg.rotate(Math.PI); gg.beginPath(); gg.moveTo(-20, -70); gg.lineTo(20, -70); gg.lineTo(16, 0); gg.lineTo(-16, 0); gg.closePath(); gg.fillStyle = 'rgba(160,200,215,0.8)'; gg.fill(); gg.strokeStyle = PAL.ink; gg.lineWidth = 4; gg.stroke(); gg.restore(); }
  // ---------------------------------------------------------------- overlays: the title (with the clock in it), the tags
  function titleCard(g, t) {
    const a = 1 - ss(T.frz1 - 0.2, T.frz1 + 0.35, t);
    if (a <= 0.01) return;
    g.save(); g.globalAlpha = a;
    block(g, () => cutPoly(g, [[78, 292], [942, 296], [936, 420], [84, 424]], 1.6, 301), PAL.red, { lw: 6 });
    cutText(g, "WHO'S CHOKING?", 572, 394, 110, { col: PAL.paper, lw: 0 });
    ring(g, t, 144, 358);
    g.restore();
  }
  // the clock: a paper disc in the banner's left end, a red wedge that runs out from ring0 to ring1
  function ring(g, t, x, y) {
    const k = 1 - clamp((t - T.ring0) / (T.ring1 - T.ring0)), R = 44;
    const inK = ss(T.ring0 - 0.35, T.ring0, t);
    g.beginPath(); g.arc(x, y, R + 10, 0, TAU); g.fillStyle = PAL.paper; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 5; g.stroke();
    if (inK > 0) {
      g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * inK, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.closePath(); g.fillStyle = PAL.red; g.fill();
      const secs = Math.max(0, Math.ceil(k * 10 - 1e-6));
      cutText(g, String(secs), x, y + 20, 58, { col: PAL.paper, lw: 4.5, shadow: false });
    } else cutText(g, '10', x, y + 20, 52, { col: PAL.ink, shadow: false });
  }
  // number tags over the heads: on at frame 0, off as the clock starts, back at the freeze over whoever is still there
  function tags(g, t, c) {
    const on0 = 1 - ss(T.ring0 + 0.3, T.ring0 + 0.8, t), onF = ss(T.frz0 + 0.05, T.frz0 + 0.3, t) * (1 - ss(T.frz1 - 0.2, T.frz1 + 0.2, t));
    const k = Math.max(on0, onF);
    if (k < 0.01) return;
    const frozen = onF > on0;
    const L = [['dad', 1, 30, -175], ['girl', 2, 0, -108], ['gpa', 3, 0, -112], ['mom', 4, 0, -108], ['boy', 5, -10, -148]];
    for (const [who, n, dx, dy] of L) {
      if (frozen && who === 'mom') continue;
      const S = SEAT[who];
      const x = c.x + c.s * (S.x + dx), y = c.y + c.s * (S.y + dy);
      g.save(); g.translate(x, y); g.scale(k, k);
      block(g, () => cutPath(g, [[-30, -32], [30, -32], [34, 20], [8, 24], [0, 40], [-8, 24], [-34, 20]], 1, 310 + n), PAL.paper, { lw: 5 });
      cutText(g, String(n), 0, 15, 56, { col: PAL.ink, shadow: false });
      g.restore();
    }
  }

  // ---------------------------------------------------------------- the camera for the dining room (real time)
  function camAt(t) {
    const ks = [[0, 1, 540, 960], [T.n03[0] - 0.2, 1, 540, 960], [T.n03[0] + 1.2, 1.3, 330, 1060], [T.c03[1] + 0.2, 1.32, 320, 1060],
      [T.n04[0] + 0.1, 1.32, 320, 1060], [T.n04[0] + 1.3, 1.75, 540, 790], [T.n05[0] + 0.3, 1.75, 540, 790], [T.n06[0] - 0.2, 1.62, 780, 930], [T.n06[0] + 0.7, 1.9, 800, 940], [T.n06[1] + 0.6, 1.95, 800, 940]];
    let s = 1, fx = 540, fy = 960;
    if (t <= ks[0][0]) [, s, fx, fy] = ks[0];
    else {
      let i = 1; while (i < ks.length && t >= ks[i][0]) i++;
      if (i >= ks.length) [, s, fx, fy] = ks[ks.length - 1];
      else { const a = ks[i - 1], b = ks[i], u = sm(a[0], b[0], t); s = lerp(a[1], b[1], u); fx = lerp(a[2], b[2], u); fy = lerp(a[3], b[3], u); }
    }
    const fr = t > T.frz0 && t < T.frz1 ? 0 : 1, d = K.drift(t, 4 * fr, 0.3);
    return { s, x: 540 - fx * s + d.x, y: 960 - fy * s + d.y };
  }

  // ---------------------------------------------------------------- scene 1: the dining room
  scene({
    name: 'table', from: 0, to: T.hall / 0.5, cut: true,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; g.save(); K.clear(g); setBoil(t);
      paper(g);
      const c = camAt(t), w = wt(t);
      g.save(); g.setTransform(c.s, 0, 0, c.s, c.x, c.y);
      room(g, t);
      drawGpa(g, t);
      table(g, t);
      plate(g, 540, 935, 0.8, { seed: 2 });
      drawGirl(g, t); drawMom(g, t);
      plate(g, 398, 1010, 0.95, { seed: 1 }); plate(g, 684, 1010, 0.95, { seed: 3, bite: true });
      glass(g, 352, 1060, 0.85); glass(g, 730, 1066, 0.85, 0.6);
      centrepiece(g, t);
      plate(g, 300, 1420, 1.5, { seed: 4 }); plate(g, 790, 1450, 1.4, { seed: 5 });
      const rattle = w > T.fit0 && w < T.fit1 + 0.2 ? Math.sin(w * 60) * 3 * ss(T.fit0, T.fit0 + 0.3, w) : 0;
      glass(g, 438, 1460, 1.25, 0.75, rattle);
      drawDad(g, t); drawBoy(g, t);
      soundWords(g, t);
      g.restore();
      titleCard(g, t); tags(g, t, c);
      finish(g, t);
      g.restore();
    },
  });
  function soundWords(g, t) {
    const w = wt(t);
    for (const c of COUGHS) {
      const isBig = BIG.includes(c);
      const u = w - c; if (u < 0 || u > 0.55) continue;
      const k = (u < 0.08 ? u / 0.08 : 1) * (1 - ss(0.38, 0.55, u));
      soundWord(g, 'HACK!', 345 + (H32(5, c * 100 | 0, 0) - 0.5) * 30, 1150 - (isBig ? 20 : 0), isBig ? 78 : 48, { k: k * (1 + 0.15 * (1 - k)), rot: -0.18 + H32(7, c * 100 | 0, 0) * 0.2, seed: (c * 100 | 0) + 300 });
    }
    const sn = W_(T.snore), u = w - sn;
    if (u > -0.05 && u < 1.6) { const k = ss(-0.05, 0.12, u) * (1 - ss(1.2, 1.6, u)); soundWord(g, 'SNNRK!', 540, 560, 58, { k, rot: 0.08, seed: 77, bg: PAL.cloth, col: PAL.blue }); }
  }

  // ---------------------------------------------------------------- scene 2: the hallway
  // From the dining room's hall door, looking down a dark hall to the lit bathroom door. Mom bent in the doorway, in silhouette,
  // both hands at her throat. The boy comes in with Dad's glass: "Mom? Are you choking?" She nods. The glass drops. "DAD!"
  // Dad comes past us, bends her forward, two back blows; the piece flies out; her breath; the hall light comes on.
  const HV = [540, 700];                                   // the hall's vanishing point
  const DW = [372, 470, 708, 1010];                        // the bathroom doorway: x0, y0, x1, y1
  function hallRoom(g, t, lit) {
    const dark = PAL.ink, wallL = lit > 0 ? mix('#2a2433', PAL.wall, lit) : '#2a2433', wallR = lit > 0 ? mix('#241f2d', PAL.wallD, lit) : '#241f2d';
    // the end wall around the door, the side walls, the floor, the ceiling
    block(g, () => cutPoly(g, [[300, 400], [780, 400], [780, 1080], [300, 1080]], 1, 401), lit > 0 ? mix('#302a3a', PAL.wall, lit) : '#302a3a', { lw: 0 });
    block(g, () => cutPoly(g, [[-300, -300], [300, 400], [300, 1080], [-300, 2600]], 1, 402), wallL, { lw: 0 });
    block(g, () => cutPoly(g, [[1380, -300], [780, 400], [780, 1080], [1380, 2600]], 1, 403), wallR, { lw: 0 });
    block(g, () => cutPoly(g, [[-300, 2600], [300, 1080], [780, 1080], [1380, 2600]], 1, 404), lit > 0 ? mix('#1c1822', PAL.wood, lit) : '#1c1822', { lw: 0 });
    block(g, () => cutPoly(g, [[-300, -300], [1380, -300], [780, 400], [300, 400]], 1, 405), lit > 0 ? mix('#16131c', '#c7a26f', lit) : '#16131c', { lw: 0 });
    g.strokeStyle = PAL.ink; g.lineWidth = 5;
    for (const [a, b] of [[[300, 400], [-300, -300]], [[780, 400], [1380, -300]], [[300, 1080], [-300, 2600]], [[780, 1080], [1380, 2600]], [[300, 400], [300, 1080]], [[780, 400], [780, 1080]]]) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    // carved texture on the walls (lighter cuts when it's dark, so the hall reads as a space)
    gouge(g, () => cutPoly(g, [[-300, -300], [300, 400], [300, 1080], [-300, 2600]], 0, 402), [-300, 0, 300, 2000], { ang: 1.5, gap: 30, len: 60, w: 2.6, dens: 0.5, seed: 406, col: lit > 0.5 ? '#caa877' : '#3d3549' });
    gouge(g, () => cutPoly(g, [[1380, -300], [780, 400], [780, 1080], [1380, 2600]], 0, 403), [780, 0, 1380, 2000], { ang: 1.5, gap: 30, len: 60, w: 2.6, dens: 0.5, seed: 407, col: lit > 0.5 ? '#caa877' : '#3d3549' });
    // a runner down the floor, lit from the doorway
    block(g, () => cutPoly(g, [[420, 1080], [660, 1080], [900, 2600], [180, 2600]], 1, 408), lit > 0 ? mix('#5a1d18', PAL.red, lit) : '#5a1d18', { lw: 4 });
    // the light spilling from the doorway onto the floor (gone once the hall light is on)
    g.save(); g.globalAlpha = 0.85 * (1 - lit * 0.6);
    g.beginPath(); g.moveTo(DW[0], DW[3]); g.lineTo(DW[2], DW[3]); g.lineTo(DW[2] + 260, 1700); g.lineTo(DW[0] - 200, 1700); g.closePath();
    const lg = g.createLinearGradient(0, DW[3], 0, 1700); lg.addColorStop(0, 'rgba(248,213,133,0.75)'); lg.addColorStop(1, 'rgba(248,213,133,0)'); g.fillStyle = lg; g.fill();
    g.restore();
    // the doorway: bright inside, a frame round it
    block(g, () => cutPoly(g, [[DW[0], DW[1]], [DW[2], DW[1]], [DW[2], DW[3]], [DW[0], DW[3]]], 1, 409), PAL.goldL, { lw: 0 });
    g.fillStyle = PAL.gold; g.fillRect(DW[0], DW[1] + 330, DW[2] - DW[0], DW[3] - DW[1] - 330);     // the bathroom's floor, warmer
    // inside: a basin and a mirror (where the piece lands)
    block(g, () => cutPoly(g, [[400, 560], [470, 560], [470, 690], [400, 690]], 1, 410), '#cfe0e3', { lw: 4.5 });
    block(g, () => cutPath(g, [[384, 760], [490, 760], [480, 800], [394, 800]], 1, 411), PAL.cloth, { lw: 4.5 });
    block(g, () => cutPoly(g, [[DW[0] - 18, DW[1] - 18], [DW[2] + 18, DW[1] - 18], [DW[2] + 18, DW[3]], [DW[2], DW[3]], [DW[2], DW[1]], [DW[0], DW[1]], [DW[0], DW[3]], [DW[0] - 18, DW[3]]], 1, 412), lit > 0 ? mix('#3a2e2a', PAL.wood, lit) : '#3a2e2a', { lw: 4.5 });
    // a light switch by us; framed photos on the walls (seen when the light comes on)
    if (lit > 0.05) {
      g.save(); g.globalAlpha = lit;
      for (const [x, y, w, h, sd] of [[60, 560, 120, 150, 420], [170, 700, 80, 100, 421], [880, 600, 110, 140, 422]]) {
        block(g, () => cutPoly(g, [[x, y], [x + w, y + 6], [x + w, y + h], [x, y + h - 6]], 1, sd), PAL.wood, { lw: 4 });
        block(g, () => cutPoly(g, [[x + 12, y + 14], [x + w - 12, y + 18], [x + w - 12, y + h - 14], [x + 12, y + h - 18]], 1, sd + 5), PAL.cloth, { lw: 3 });
      }
      g.restore();
    }
  }
  function mix(a, b, k) {
    const p = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k))).join(',')})`;
  }
  // a figure in side view, cut as one dark shape: F = { hx, hy (hips), h (height, head to feet), bend (0 upright .. 1 bent double),
  // dir (-1 facing left), kind ('mom' | 'dad' | 'boy'), neck (head tip), armNear/armFar: [[elbow], [hand]] in world space }.
  // Drawn twice: a rim of the doorway's light first (offset towards the light), then the ink.
  function sideFigure(g, F) {
    const rim = F.rim ?? 1;
    if (rim > 0) { g.save(); g.translate(F.rimDx ?? 0, F.rimDy ?? -5); g.globalAlpha = rim; silhouette(g, F, PAL.goldL, true); g.restore(); }
    return silhouette(g, F, F.col || PAL.ink, false);
  }
  function silhouette(g, F, col, rimPass) {
    const { hx, hy, h, bend, dir } = F, k = h / 1000, kind = F.kind || 'mom';
    const wide = kind === 'dad' ? 1.35 : kind === 'boy' ? 0.85 : 1;
    const tl = (kind === 'boy' ? 300 : 330) * k, a = -Math.PI / 2 + dir * bend * 1.2;
    const sx = hx + Math.cos(a) * tl, sy = hy + Math.sin(a) * tl;
    const ux = Math.cos(a), uy = Math.sin(a), nx = -uy * dir, ny = ux * dir;              // along the spine; n: towards the back
    const ha = a + dir * (F.neck || 0.15), hr = (kind === 'boy' ? 74 : 62) * k;
    const hxh = sx + Math.cos(ha) * (hr + 22 * k), hyh = sy + Math.sin(ha) * (hr + 22 * k);
    g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
    const limb = (pts, w0, w1 = w0) => {                  // a tapered limb through the points
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], f0 = i / (pts.length - 1), f1 = (i + 1) / (pts.length - 1);
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = lerp(w0, w1, (f0 + f1) / 2); g.stroke();
      }
    };
    const fy = hy + 470 * k;
    // legs, shoes
    const kneeF = [hx + dir * 30 * k, hy + 240 * k], kneeB = [hx - dir * 18 * k, hy + 240 * k];
    limb([[hx + dir * 10 * k, hy], kneeF, [hx + dir * 18 * k, fy]], 64 * k * wide, 40 * k * wide);
    limb([[hx - dir * 14 * k, hy], kneeB, [hx - dir * 40 * k, fy]], 64 * k * wide, 40 * k * wide);
    for (const fx of [hx + dir * 18 * k, hx - dir * 40 * k]) { g.beginPath(); g.ellipse(fx + dir * 22 * k, fy, 40 * k, 18 * k, 0, 0, TAU); g.fill(); }
    if (F.armFar) limb([[sx, sy], ...F.armFar], 44 * k * wide, 34 * k * wide);
    // the body: a smooth shape from the hips to the shoulders, fuller at the back of the chest; a skirt for Mom
    const P = (s, n) => [hx + ux * s * tl + nx * n * k * wide, hy + uy * s * tl + ny * n * k * wide];
    const body = [P(-0.12, -70), P(0.2, -60), P(0.55, -62), P(0.85, -58), P(1.02, -30), P(1.06, 10), P(1.0, 56), P(0.75, 70), P(0.4, 62), P(0.05, 74), P(-0.15, 60)];
    g.beginPath(); const n = body.length;
    g.moveTo((body[n - 1][0] + body[0][0]) / 2, (body[n - 1][1] + body[0][1]) / 2);
    for (let i = 0; i < n; i++) { const p = body[i], q = body[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    g.fill();
    if (kind === 'mom') {                                 // the dress's skirt to the knee
      g.beginPath(); g.moveTo(hx - 74 * k, hy - 10 * k); g.lineTo(hx + 74 * k, hy - 10 * k); g.lineTo(hx + 96 * k + dir * 20 * k, hy + 250 * k); g.lineTo(hx - 92 * k + dir * 10 * k, hy + 256 * k); g.closePath(); g.fill();
    }
    // neck and head
    limb([[sx + ux * -10 * k, sy + uy * -10 * k], [hxh - Math.cos(ha) * hr * 0.6, hyh - Math.sin(ha) * hr * 0.6]], 40 * k);
    g.beginPath(); g.arc(hxh, hyh, hr, 0, TAU); g.fill();
    const fx = Math.cos(ha + dir * Math.PI / 2), fyy = Math.sin(ha + dir * Math.PI / 2);   // the face's side
    // nose and chin bump on the face side
    g.beginPath(); g.ellipse(hxh + fx * hr * 0.95 + Math.cos(ha) * -8 * k, hyh + fyy * hr * 0.95 + Math.sin(ha) * -8 * k, 14 * k, 10 * k, ha, 0, TAU); g.fill();
    if (kind === 'mom') {                                 // shoulder-length waves at the back
      g.beginPath(); g.ellipse(hxh - fx * hr * 0.45 - Math.cos(ha) * hr * 0.35, hyh - fyy * hr * 0.45 - Math.sin(ha) * hr * 0.35, hr * 0.95, hr * 1.2, ha, 0, TAU); g.fill();
    } else if (kind === 'dad') {                          // the beard along the jaw
      g.beginPath(); g.ellipse(hxh + fx * hr * 0.4 - Math.cos(ha) * hr * 0.55, hyh + fyy * hr * 0.4 - Math.sin(ha) * hr * 0.55, hr * 0.75, hr * 0.55, ha, 0, TAU); g.fill();
    } else {                                              // the boy's cowlick
      const cx = hxh + Math.cos(ha) * hr * 0.95, cy = hyh + Math.sin(ha) * hr * 0.95;
      g.beginPath(); g.moveTo(cx - 16 * k, cy + 4 * k); g.lineTo(cx + Math.cos(ha) * 40 * k - fx * 10 * k, cy + Math.sin(ha) * 40 * k); g.lineTo(cx + 14 * k, cy + 2 * k); g.fill();
    }
    if (F.throat) {                                       // a hand at her own throat: under the chin, the elbow down and forward
      const mx = (sx + hxh) / 2 + fx * hr * 0.55, my = (sy + hyh) / 2 + fyy * hr * 0.55;
      F.armNear = [[sx + fx * 70 * k + 30 * k * dir, sy + 70 * k], [mx, my]];
    }
    if (F.armNear) {
      limb([[sx, sy], ...F.armNear], 46 * k * wide, 36 * k * wide);
      const [hx2, hy2] = F.armNear[F.armNear.length - 1]; g.beginPath(); g.arc(hx2, hy2, 26 * k * wide, 0, TAU); g.fill();
    }
    if (F.armFar) { const [hx2, hy2] = F.armFar[F.armFar.length - 1]; g.beginPath(); g.arc(hx2, hy2, 24 * k * wide, 0, TAU); g.fill(); }
    return { sx, sy, hxh, hyh, hr };
  }

  scene({
    name: 'hall', from: T.hall / 0.5, to: 'end', cut: true,
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; g.save(); K.clear(g); setBoil(t);
      paper(g);
      const lit = ss(T.light, T.light + 0.25, t);
      // the camera: a slow push down the hall; after the light, a closer frame on the three of them
      const push = sm(T.hall, T.light, t) * 0.12, close = sm(T.light + 0.1, T.light + 1.6, t);
      const s = lerp(1.32 + push, 1.55, close), fx = lerp(520, 540, close), fy = lerp(800, 820, close);
      const kk = K.kick(t, T.blow1, 6), k2 = K.kick(t, T.blow2, 6);
      g.save(); g.setTransform(s, 0, 0, s, 540 - fx * s + kk.x + k2.x, 960 - fy * s + kk.y + k2.y);
      hallRoom(g, t, lit);
      hallPeople(g, t, lit);
      g.restore();
      finish(g, t);
      g.restore();
    },
  });

  // Dad's striking arm: wound up behind his head, down onto her upper back on each blow (the heel of the hand, between the shoulder blades)
  function strikeArm(hx, hy, h, sh, t) {
    const k = h / 1000, sx = hx + 30 * k, sy = hy - 330 * k;
    let st = 0; for (const tb of [T.blow1, T.blow2]) { const u = t - tb; st = Math.max(st, u > -0.16 && u < 0 ? ss(-0.16, -0.02, u) : u >= 0 && u < 0.22 ? 1 - ss(0.05, 0.22, u) : 0); }
    const wind = ss(T.blow1 - 0.5, T.blow1 - 0.2, t);
    const wx = sx + 60 * k, wy = sy - 70 * k * wind - 40 * k, tx = sh.sx + 28 * k, ty = sh.sy - 22 * k;
    const x = lerp(wx, tx, st), y = lerp(wy, ty, st);
    return [[(sx + x) / 2 + 60 * k, (sy + y) / 2 - 20 * k], [x, y]];
  }
  function hallPeople(g, t, lit) {
    const col = lit > 0.5 ? null : PAL.ink;
    // the beats
    const nod = jolt(t, T.nod, 0.5) + jolt(t, T.nod + 0.35, 0.5) * 0.8;
    const dadIn = sm(T.c05[0] + 0.15, T.blow1 - 0.12, t);                  // Dad from past us to behind her
    const b1 = jolt(t, T.blow1, 0.36), b2 = jolt(t, T.blow2, 0.36);
    const out = t > T.pop, gasp = ss(T.gasp - 0.05, T.gasp + 0.35, t);
    const bendMom = lerp(0.55, 0.85, ss(T.blow1 - 0.35, T.blow1 - 0.05, t)) - gasp * 0.5 + (b1 + b2) * 0.08;
    if (lit < 0.5) {
      // Mom, in the doorway, facing left, bent forward, a hand on the frame, a hand at her throat
      const M = { kind: 'mom', hx: 612, hy: 772, h: 480, bend: bendMom + nod * 0.05, dir: -1, neck: 0.25 - nod * 0.35, rimDx: 0, rimDy: -6 };
      const sh = sideFigure(g, { ...M, throat: gasp < 0.5, armNear: gasp >= 0.5 ? [[600, 700], [560, 700]] : null, armFar: [[520, 720], [DW[0] + 16, 650]],
        hair: (gg, x, y, r) => { gg.beginPath(); gg.ellipse(x + 12, y + 18, r * 0.9, r * 1.1, -0.3, 0, TAU); gg.fillStyle = PAL.ink; gg.fill(); } });
      // the piece, flying out on the second blow, to the mirror; then on the basin
      if (out) {
        const u = clamp((t - T.pop) / 0.32);
        const x = lerp(sh.hxh - 30, 436, u), y = lerp(sh.hyh + 10, 640, u) - Math.sin(u * Math.PI) * 60;
        g.beginPath(); g.ellipse(x, u < 1 ? y : lerp(640, 778, ss(0, 0.3, t - T.pop - 0.32)), 9, 7, 0.4, 0, TAU); g.fillStyle = '#7a3f1e'; g.fill();
        if (u >= 1 && t - T.pop < 0.6) soundWord(g, 'PLIK', 470, 600, 30, { k: 1 - ss(0.4, 0.6, t - T.pop), burst: false, col: PAL.ink, seed: 431 });
      }
      // Dad: past the camera and down the hall, then behind her; his arm swings for each blow
      if (dadIn > 0) {
        const hx = lerp(1000, 742, dadIn), hy = lerp(1500, 772, dadIn), h = lerp(1500, 520, dadIn);
        const sw = b1 + b2;
        sideFigure(g, { kind: 'dad', hx, hy, h, bend: 0.25 + dadIn * 0.2, dir: -1, neck: 0.2, rimDx: -6, rimDy: -4,
          armFar: dadIn > 0.85 ? [[sh.sx + 40 * h / 1000, sh.sy + 150 * h / 1000], [sh.sx - 50 * h / 1000, sh.sy + 110 * h / 1000]] : [[hx - 40 * h / 520, hy - 120 * h / 520], [hx - 70 * h / 520, hy - 50 * h / 520]],
          armNear: dadIn > 0.85 ? strikeArm(hx, hy, h, sh, t) : [[hx - 40 * h / 520, hy - 120 * h / 520], [hx - 60 * h / 520, hy - 40 * h / 520]] });
        if (dadIn > 0.85) for (const [tb, j] of [[T.blow1, b1], [T.blow2, b2]]) if (t > tb && t < tb + 0.4) soundWord(g, 'THUD', sh.sx + 70, sh.sy - 110, 34, { k: 1 - ss(0.25, 0.4, t - tb), rot: -0.1, burst: false, col: PAL.goldL, seed: 440 + (tb * 10 | 0) });
      }
      // the boy, from our side of the hall with Dad's glass; stops; asks; drops it; turns and shouts
      const bIn = sm(T.hall - 0.2, T.c04[0] - 0.1, t);
      const turnBack = ss(T.c05[0] - 0.25, T.c05[0], t);
      const bx = lerp(300, 440, bIn) - turnBack * 10, by = lerp(1300, 905, bIn), bh = lerp(700, 380, bIn);
      const glassOn = t < T.nod + 0.05;
      const bs = sideFigure(g, { kind: 'boy', hx: bx, hy: by, h: bh, bend: 0.05, dir: 1, neck: 0.1, rimDx: 6, rimDy: -4,
        armNear: glassOn ? [[bx + 40 * bh / 380, by - 210 * bh / 380], [bx + 70 * bh / 380, by - 250 * bh / 380]] : [[bx + 30, by - 200 * bh / 380], [bx + 40, by - 130 * bh / 380]],
        hair: (gg, x, y, r) => { gg.beginPath(); gg.moveTo(x - r * 0.2, y - r); gg.lineTo(x + r * 0.1, y - r * 1.45); gg.lineTo(x + r * 0.35, y - r * 0.9); gg.fillStyle = PAL.ink; gg.fill(); } });
      if (glassOn) { g.save(); g.translate(bx + 76 * bh / 380, by - 262 * bh / 380); g.scale(bh / 380 * 0.5, bh / 380 * 0.5); g.beginPath(); g.moveTo(-20, -70); g.lineTo(20, -70); g.lineTo(16, 0); g.lineTo(-16, 0); g.closePath(); g.fillStyle = 'rgba(214,230,232,0.6)'; g.fill(); g.strokeStyle = PAL.paper; g.lineWidth = 4; g.stroke(); g.restore(); }
      else if (t < T.nod + 0.9) {                         // the glass falls and breaks on the runner
        const u = clamp((t - T.nod - 0.05) / 0.3), gx = bx + 76, gy = lerp(by - 250, by + 170, u * u);
        if (u < 1) { g.save(); g.translate(gx, gy); g.rotate(u * 2.2); g.scale(0.5, 0.5); g.beginPath(); g.moveTo(-20, -70); g.lineTo(20, -70); g.lineTo(16, 0); g.lineTo(-16, 0); g.closePath(); g.strokeStyle = PAL.paper; g.lineWidth = 4; g.stroke(); g.restore(); }
        else for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 20 + (t - T.nod - 0.35) * 260 * (0.5 + H32(9, i, 0)); stroke(g, gx + Math.cos(a) * r, gy + Math.sin(a) * r * 0.3, gx + Math.cos(a) * (r + 14), gy + Math.sin(a) * (r + 14) * 0.3, 4, PAL.paper); }
      }
      if (t > T.c05[0] - 0.05 && t < T.c05[1] + 0.4) soundWord(g, 'DAD!', bs.hxh - 90, bs.hyh - 90, 56, { k: 1 - ss(T.c05[1], T.c05[1] + 0.4, t), rot: -0.12, seed: 450 });
    } else {
      // the light is on: the three of them, close, in colour. Mom upright, a hand on her chest, breathing hard; Dad's hand on her
      // back; the boy holding her round the waist.
      const br = 0.5 + 0.5 * Math.sin((t - T.light) * TAU * 0.9), calm = ss(T.light + 2.8, T.light + 5.5, t);
      const P = FAM.mom, D = FAM.dad, B = FAM.boy;
      // Dad behind her, on the right
      g.save(); g.translate(690, 640); g.scale(1.25, 1.25);
      torso(g, D, { sw: 196, bot: 520, br: 0 });
      head(g, D, { turn: -0.45, eyes: 1, wide: 0.3, brow: 0.6, knit: 0.5, mouth: { open: 0.05, smile: 0.1 }, flush: 0.3, look: [-1, 0.4] });
      g.restore();
      // Mom
      g.save(); g.translate(520, 690); g.scale(1.25, 1.25);
      torso(g, P, { sw: 162, bot: 520, br: br * (1 - calm * 0.5) * 2 });
      head(g, P, { turn: 0.05, eyes: lerp(0.55, 0.8, calm), brow: 0.6, knit: 0.4, mouth: { open: lerp(0.55, 0.25, calm) * (0.7 + 0.3 * br), kind: 'o', wide: 0.45 }, flush: lerp(0.65, 0.35, calm), look: [0.2, 0.3], tilt: -0.05 + br * 0.02 });
      arm(g, { sx: -66, sy: 112, tx: -10, ty: 170, bend: 1, ...ARM, hand: 'flat', side: 1, habs: -0.6 }, P);
      g.restore();
      // the boy, at her side, his arms round her
      g.save(); g.translate(330, 980); g.scale(1.15, 1.15);
      torso(g, B, { sw: 158, bot: 440, br: 0 });
      head(g, B, { turn: 0.5, eyes: 1, wide: 0.6, brow: 0.7, knit: 0.4, mouth: { open: 0.15, kind: 'o' }, look: [1, -0.6], tilt: 0.12 });
      arm(g, { sx: 70, sy: 112, tx: 150, ty: 96, bend: -1, L1: 84, L2: 78, w: 32, hand: 'flat', side: -1, habs: 0.4, hs: 0.8 }, B);
      g.restore();
    }
  }

  U.endcard();
  C.start();
})();
