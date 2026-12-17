// Reel 82 Your Car Is Sinking. One canvas, one clock: every shot is a pure function of t, keyed to the placed words
// (window.WORDS), so a re-voice moves the picture with it. Frame 0: the driver's seat, the lake over the bonnet, the
// headline, four chips and a stopwatch. The pick, the answer, three tinted what-ifs told while the window goes down,
// then the escape to the bank and a wordless hold on the headlights sinking away.
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, D = window.D82, W = window.W82, P = window.P82, PE = window.PE82;
  const { key, stepKey, mj, io, out3, span, rr, poly, ell, limb, ik, hand, mixc } = D;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 64px Bahn', '600 semi-condensed 64px Bahn'];

  // ---------------------------------------------------------------- the clock, from the placed words
  const has = (p) => K.words(p).length > 0;
  const V8 = has('v08') ? 'v08' : 'v08b';
  const V11 = ['v11', 'v11e', 'v11b', 'v11c'].find(has);
  const PS = (p) => K.pStart(p), PEd = (p) => K.pEnd(p), WT = (p, i) => K.words(p)[Math.min(i, K.words(p).length - 1)].t0;
  const END = C.bt('end');
  const T = {};
  T.belt0 = PEd('v01') - 0.38;                   // your hand drops to the buckle during "sinking"
  T.click = PEd('v01') + 0.04;                   // and the belt goes in the gap before "You've got about a minute"
  T.whip1 = WT('v03', 0) - 0.04;                 // the head turns to her
  T.whip2 = PS('v04') - 0.26;                    // and back
  T.pick = PEd('v04');                           // the question is out: the pick
  T.lurch = T.pick + 1.35;                       // the car lurches in the gap
  T.chip = WT('v06', 1);                         // "window": the chip lights
  T.handGo = T.chip - 0.1, T.press = T.handGo + 0.62;
  T.side = WT('v06', 4) - 0.1;                   // "still above…": the side-on cutaway, in real colour
  T.buckle = PS('v07') - 0.2;                    // what-if 1: her belt still opens in a minute
  T.sect = PS(V8) - 0.15;                        // what-if 2 and 3: the window held shut, then the door
  T.door = PS('v09') - 0.1;
  T.call = PS('v10') - 0.15;                     // what-if 4: the call
  T.real = PEd('v10') + 0.15;                    // back in real colour: the window is down
  T.unclip = T.real + 0.8;                       // the open window holds for 0.8 s, then the back seat
  T.esc = PS(V11) - 0.05;                      // outside: her out first, then you
  T.youOut = T.esc + 1.05;
  T.swim = PEd(V11) + 0.55;
  T.bank = PS('v12') - 2.0;
  T.phone = PS('v12') - 0.35;
  window.T82 = T;

  // ---------------------------------------------------------------- overlays
  const NAVY = '#0f1a2a', YEL = '#ffd23f', GREEN = '#58d96b';
  window.SAFE_HITS = [];
  function txt(g, s, x, y, size, fill, o = {}) {
    K.font(g, size, o.weight || 700, o.stretch || 'condensed');
    g.textAlign = o.align || 'left'; g.lineJoin = 'round';
    if (window.SAFE_ON && !o.inPicture && g.globalAlpha > 0.02) {
      const m = g.measureText(s), w = m.width, x0 = o.align === 'center' ? x - w / 2 : x, pad = (o.lw || size * 0.16) / 2;
      const T0 = g.getTransform(), top = y - size * 0.74 - pad, bot = y + pad, x1 = x0 + w + pad;
      const ty = (yy) => T0.d * yy + T0.f, tx = (xx) => T0.a * xx + T0.e;
      if (ty(top) < 269 || ty(bot) > 1536 || tx(x1) > 950 || tx(x0 - pad) < 0) window.SAFE_HITS.push({ s, top: Math.round(ty(top)), bot: Math.round(ty(bot)), right: Math.round(tx(x1)) });
    }
    if (o.stroke !== false) { g.strokeStyle = o.strokeCol || NAVY; g.lineWidth = o.lw || size * 0.16; g.strokeText(s, x, y); }
    g.fillStyle = fill; g.fillText(s, x, y);
  }
  function headline(g, a, y0 = 0) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a;
    g.shadowColor = 'rgba(10,30,50,0.35)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
    txt(g, 'YOUR CAR', 80, 392 + y0, 124, '#ffffff', { lw: 18 });
    txt(g, 'IS SINKING', 76, 556 + y0, 172, YEL, { lw: 22 });
    txt(g, 'WHAT DO YOU DO?', 82, 628 + y0, 52, '#ffffff', { lw: 12, stretch: 'semi-condensed' });
    g.restore();
  }
  // the four choices, 2×2, all alike until the answer
  const CHIPS = [['CALL', 'FOR HELP', 'phone'], ['UNBUCKLE', 'YOUR SISTER', 'buckle'], ['OPEN', 'THE DOOR', 'door'], ['OPEN', 'THE WINDOW', 'window']];
  const CHIP_XY = [[80, 648], [522, 648], [80, 790], [522, 790]], CW = 428, CH = 128;
  function icon(g, kind, x, y, s, col) {
    g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 7; g.lineJoin = 'round'; g.lineCap = 'round';
    if (kind === 'phone') { rr(g, -20, -36, 40, 72, 9); g.stroke(); g.fillRect(-6, 24, 12, 5); }
    else if (kind === 'buckle') { rr(g, -30, -18, 60, 36, 9); g.stroke(); g.fillRect(-12, -8, 24, 16); g.beginPath(); g.moveTo(-30, 0); g.lineTo(-44, 0); g.stroke(); }
    else if (kind === 'door') { poly(g, [[-30, -34], [22, -34], [30, -6], [30, 36], [-30, 36]]); g.stroke(); g.beginPath(); g.moveTo(4, 8); g.lineTo(18, 8); g.stroke(); }
    else if (kind === 'window') { poly(g, [[-32, 4], [-18, -30], [30, -30], [30, 4]]); g.stroke(); g.beginPath(); g.moveTo(0, 12); g.lineTo(0, 40); g.moveTo(-12, 28); g.lineTo(0, 40); g.lineTo(12, 28); g.stroke(); }
    g.restore();
  }
  function chips(g, st) {
    if (st.a <= 0) return;
    CHIPS.forEach(([l1, l2, ic], i) => {
      const [x, y] = CHIP_XY[i];
      const lit = st.lit === i ? st.litU : 0, dim = st.lit != null && st.lit !== i ? st.dimU : 0;
      const pulse = 1 + 0.045 * Math.sin(Math.PI * clamp(st.pulse || 0)) ;
      const pop = st.pop != null ? st.pop : 1;
      g.save(); g.globalAlpha = st.a * (1 - 0.62 * dim);
      g.translate(x + CW / 2, y + CH / 2); g.scale(pulse * pop, pulse * pop); g.translate(-(x + CW / 2), -(y + CH / 2));
      g.shadowColor = 'rgba(10,30,50,0.3)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
      rr(g, x, y, CW, CH, 28); g.fillStyle = lit > 0 ? mixc('#ffffff', '#e8ffe9', lit) : '#ffffff'; g.fill();
      g.shadowColor = 'rgba(0,0,0,0)';
      g.lineWidth = 7 + 5 * lit; g.strokeStyle = lit > 0 ? mixc(NAVY, '#1f9e3a', lit) : NAVY; g.stroke();
      g.fillStyle = lit > 0 ? mixc(NAVY, '#1f9e3a', lit) : NAVY; ell(g, x + 62, y + CH / 2, 44, 44); g.fill();
      icon(g, ic, x + 62, y + CH / 2, 0.82, '#ffffff');
      txt(g, l1, x + 122, y + 60, 50, NAVY, { stroke: false });
      txt(g, l2, x + 122, y + 112, 50, NAVY, { stroke: false });
      g.restore();
    });
  }
  // a stopwatch: white face, a crown on top, the time left as a blue sector with a red hand (no digits)
  function stopwatch(g, x, y, r, left, a = 1) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a;
    g.shadowColor = 'rgba(10,30,50,0.35)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
    g.fillStyle = NAVY; rr(g, x - 16, y - r - 30, 32, 22, 6); g.fill(); rr(g, x - 26, y - r - 40, 52, 16, 6); g.fill();
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = NAVY; rr(g, -9, -r - 22, 18, 18, 5); g.fill(); g.restore();
    ell(g, x, y, r, r); g.fillStyle = '#ffffff'; g.fill();
    g.shadowColor = 'rgba(0,0,0,0)';
    const f = clamp(left), a0 = -Math.PI / 2, ah0 = a0 + (1 - f) * Math.PI * 2;
    if (f > 0) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r - 10, ah0, a0 + Math.PI * 2); g.closePath(); g.fillStyle = '#2b9be0'; g.fill(); }
    g.lineWidth = 9; g.strokeStyle = NAVY; ell(g, x, y, r, r); g.stroke();
    const ah = ah0; g.strokeStyle = '#ff3b2f'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ah) * (r - 14), y + Math.sin(ah) * (r - 14)); g.stroke();
    g.fillStyle = NAVY; ell(g, x, y, 9, 9); g.fill();
    g.restore();
  }
  const RING = [872, 440, 66];
  const ringLeft = (t) => 1 - clamp((t - PS('v02')) / 60);
  // what-if header: a navy band with the chip's words, a question mark, then a red cross
  function header(g, text, a, cross = 0, sub = 'WHAT IF…', good = 0) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a;
    rr(g, 70, 286, 720, 120, 26); g.fillStyle = 'rgba(15,26,42,0.92)'; g.fill();
    txt(g, sub, 102, 334, 42, '#ffffff', { stroke: false, stretch: 'semi-condensed', weight: 700 });
    txt(g, text, 102, 390, 56, '#ffd23f', { stroke: false });
    if (cross > 0) { g.save(); g.translate(735, 346); g.scale(0.6 + 0.4 * out3(cross), 0.6 + 0.4 * out3(cross)); g.strokeStyle = '#ff3b2f'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(-30, -30); g.lineTo(30, 30); g.moveTo(30, -30); g.lineTo(-30, 30); g.stroke(); g.restore(); }
    if (good > 0) tick(g, 735, 346, 0.9 * (0.6 + 0.4 * out3(good)), 1, true);
    g.restore();
  }
  function tag(g, text, x, y, size, col, a = 1, o = {}) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; txt(g, text, x, y, size, col, { align: o.align || 'center', lw: o.lw || size * 0.18 }); g.restore();
  }
  function tick(g, x, y, s, a, good) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
    ell(g, 0, 0, 40, 40); g.fillStyle = good ? '#1f9e3a' : '#e0352b'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); if (good) { g.moveTo(-18, 2); g.lineTo(-5, 15); g.lineTo(19, -12); } else { g.moveTo(-14, -14); g.lineTo(14, 14); g.moveTo(14, -14); g.lineTo(-14, 14); } g.stroke();
    g.restore();
  }

  // ---------------------------------------------------------------- the state of the floating car (real time)
  const lurchK = (t) => { const u = t - T.lurch; return u < 0 ? 0 : Math.exp(-u * 2.6) * Math.sin(u * 12); };
  function carState(t) {
    const L = clamp((t - T.lurch) / 0.5);
    return {
      t, pitch: 0.35 * Math.sin(t * 0.8) + 1.9 * mj(L) + 0.5 * span(t, 14, 40),
      roll: 0.9 * Math.sin(t * 0.9 + 0.4) + 4.2 * lurchK(t),
      water: lerp(0.10, 0.035, span(t, 0, 31)) - 0.02 * mj(L),
      bonnetWater: lerp(0.62, 0.86, span(t, 0, 30)) + 0.06 * mj(L),
    };
  }
  // your hands in the driver's seat at t (before the turn round)
  function handsFront(t) {
    const H = P.HOLD;
    // right: the wheel, down to the buckle (click), back up to the wheel
    const R = { hand: key(t, [[T.belt0, H.R], [T.belt0 + 0.36, H.buckle], [T.click + 0.12, H.buckle], [T.click + 0.6, H.R]]),
      pose: t > T.belt0 + 0.06 && t < T.click + 0.4 ? 'pinch' : 'grip' };
    // left: the wheel, then (the answer) the switch: press
    const go = span(t, T.handGo, T.press - 0.08);
    const swp = [H.sw[0], H.sw[1] + (t > T.press ? 10 * Math.sin(Math.PI * span(t, T.press, T.press + 0.3)) : 0)];
    const L = { hand: t < T.handGo ? H.L : [lerp(H.L[0], swp[0], mj(go)), lerp(H.L[1], swp[1], mj(go)) - 28 * Math.sin(Math.PI * mj(go))],
      pose: t < T.handGo ? 'grip' : t < T.press - 0.2 ? 'open' : 'press', dir: t > T.press - 0.2 ? Math.PI * 0.62 : undefined };
    if (t < T.handGo) L.dir = undefined;
    return { L, R };
  }

  // ---------------------------------------------------------------- shots
  function shotFront(g, t, o = {}) {
    const st = carState(t);
    const k = lurchK(t), sh = 22 * k;
    const push = 1 + 0.045 * mj(span(t, T.pick, T.chip)) * (1 - span(t, T.chip, T.chip + 0.3));
    g.save(); g.translate(540, 1150); g.scale(push, push); g.translate(-540, -1150); g.translate(sh * 0.6, sh);
    P.outside(g, { ...st, thief: o.thief ? 1010 : 0 });
    const gl = o.glass ?? clamp((t - T.press) / 2.6);
    P.cabin(g, { t, water: st.water, glass: gl, pitch: st.pitch, roll: st.roll, lit: o.lit || 0 });
    P.wheel(g);
    P.beltRelease(g, span(t, T.click, T.click + 0.45));
    P.arms(g, o.hands || handsFront(t));
    W.splash(g, 130, 1150, t, T.lurch + 0.05, 1.3, 13);
    g.restore();
  }
  // the whip pan between the front and the back seat: a fast sideways slide with streaks, cut at its middle
  function whip(g, t, t0, from, to, dir = -1) {
    const u = (t - t0) / 0.22;
    const first = u < 0.5, e = first ? io(u * 2) * 0.5 : 0.5 + io((u - 0.5) * 2) * 0.5;
    g.save(); g.translate(dir * (first ? e : e - 1) * 1300, 0);
    (first ? from : to)(g);
    g.restore();
    const s = Math.sin(Math.PI * clamp(u));
    g.fillStyle = `rgba(255,255,255,${0.18 * s})`;
    for (let i = 0; i < 26; i++) { const y = (i * 83 + 40) % 1920; g.fillRect(0, y, 1080, 10 + (i % 3) * 8); }
  }
  function shotBack(g, t, o = {}) {
    P.backSeat(g, { t, fear: o.fear ?? 1, belted: o.belted ?? 1, lean: o.lean || 0, breath: 1, grip: o.grip, blink: o.blink || 0 });
  }
  // the side-on cutaway, real colour: the lake a hand's width under the glass; the glass going down
  function shotSide(g, t, o = {}) {
    const s = 2.05, pitch = 6 + 0.5 * Math.sin(t * 0.8);
    const th = -pitch * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th);
    const M = (lx, ly) => [cx + c * lx * s - sn * ly * s, cy + sn * lx * s + c * ly * s];
    const lx0 = -100 * s, ly0 = -185 * s;
    const cx = 600 - (c * lx0 - sn * ly0), cy = 1060 - (sn * lx0 + c * ly0);
    const wl = 1060 + 0.09 * 225 * s + Math.sin(t * 1.4) * 3;    // a hand's width under the bottom of the glass
    W.sky(g, 0, wl); W.farBank(g, wl - 380, { s: 1.0 }); W.lake(g, wl - 380, wl + 6, t);
    const win = o.open ? 1 : clamp((t - T.press) / 2.6);
    const people = (gg) => {
      gg.fillStyle = '#7d4fb5'; D.rr(gg, -170, -250, 150, 130, 50); gg.fill();
      gg.fillStyle = '#b9805a'; ell(gg, -95, -262, 34, 40); gg.fill(); gg.fillStyle = '#1f1813'; ell(gg, -98, -284, 38, 26); gg.fill();
      gg.fillStyle = '#ffc93a'; D.rr(gg, 150, -235, 110, 90, 40); gg.fill();
      gg.fillStyle = '#c28a62'; ell(gg, 205, -250, 26, 30); gg.fill(); gg.fillStyle = '#231a16'; ell(gg, 205, -268, 28, 18); gg.fill(); ell(gg, 232, -248, 10, 18); gg.fill(); ell(gg, 178, -248, 10, 18); gg.fill();
    };
    W.carSide(g, cx, cy, s, t, { pitch, win, people });
    // the lake over everything below the surface: the door is seen through it
    g.save(); W.wavePath(g, -20, 1100, wl, 1960, t, 5, 0.02, 1.4); g.clip();
    g.fillStyle = 'rgba(26,138,178,0.66)'; g.fillRect(0, 0, 1080, 1960);
    const dg = g.createLinearGradient(0, wl, 0, 1920); dg.addColorStop(0, 'rgba(8,60,100,0)'); dg.addColorStop(1, 'rgba(3,28,55,0.88)');
    g.fillStyle = dg; g.fillRect(0, wl, 1080, 1960 - wl);
    W.bubbles(g, 300, 1500, t, 10, 500, 90, 21, 1.3);
    g.restore();
    g.strokeStyle = 'rgba(240,252,255,0.95)'; g.lineWidth = 6; g.beginPath();
    for (let x = -20; x <= 1100; x += 12) { const y = wl + Math.sin(x * 0.02 + t * 1.4) * 5 + Math.sin(x * 0.046 - t * 1.82) * 2; x === -20 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    if (o.open) {
      // fresh air: two birds over the lake, and a tick by the open window
      for (let i = 0; i < 2; i++) { const bx = 120 + (t - T.real) * 260 + i * 90, by = 380 + i * 40 + Math.sin(t * 9 + i) * 6, f = Math.sin(t * 18 + i * 2) * 14;
        g.strokeStyle = '#2a3440'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx - 22, by - f); g.quadraticCurveTo(bx - 10, by - 8, bx, by); g.quadraticCurveTo(bx + 10, by - 8, bx + 22, by - f); g.stroke(); }
      const A = M(-60, -250);
      tick(g, A[0] + 60, A[1] - 150, 1.5, span(t, T.real + 0.08, T.real + 0.3), true);
      return;
    }
    // the dry gap between the glass and the lake, lit yellow; then the words
    const u = span(t, T.side + 0.05, T.side + 0.4);
    if (u > 0) {
      const A = M(-226, -185), B = M(20, -185);
      g.save(); g.globalAlpha = 0.55 * u; g.fillStyle = '#ffd23f'; poly(g, [A, B, [B[0], wl - 2], [A[0], wl - 2]]); g.fill(); g.restore();
      g.save(); g.globalAlpha = u; g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.restore();
    }
  }
  function overSide(g, t) {
    const u = span(t, T.side + 0.05, T.side + 0.4);
    tag(g, 'STILL ABOVE', 80, 470, 112, '#ffffff', u, { align: 'left' }); tag(g, 'THE WATER', 80, 580, 112, YEL, u, { align: 'left' });
    tick(g, 640, 532, 1.2, u, true);
  }

  // ---------------------------------------------------------------- the what-ifs (drawn on their own canvas, then tinted)
  // 1. her belt, under water a minute from now: it still opens
  const W7 = (i) => WT('v07', i), W8 = (i) => WT(V8, i), W9 = (i) => WT('v09', i), W10 = (i) => WT('v10', i);
  function cardBuckle(g, t) {
    W.underwater(g, 0, 1920, t, { top: '#2ea5c6', bottom: '#0c5683' });
    g.fillStyle = '#2f8f8f'; rr(g, -40, 560, 1160, 1500, 90); g.fill();
    g.fillStyle = '#21706f'; rr(g, -40, 560, 1160, 60, 30); g.fill();
    const pop = out3(span(t, W7(4) - 0.05, W7(4) + 0.25));
    // the webbing into the tongue, the buckle with its red release
    g.save(); g.translate(-260 * pop, -150 * pop); g.rotate(-0.2 * pop);
    g.fillStyle = P.IN.belt; poly(g, [[60, 300], [250, 260], [560, 1010], [390, 1060]]); g.fill();
    g.fillStyle = '#c9ced6'; rr(g, 360, 980, 230, 170, 26); g.fill(); g.fillStyle = '#9aa1ab'; rr(g, 420, 1030, 110, 60, 12); g.fill();
    g.restore();
    g.fillStyle = '#2b2d33'; rr(g, 470, 1020, 420, 300, 50); g.fill();
    g.fillStyle = '#e23a2c'; rr(g, 540, 1080, 280, 170, 34); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.28)'; rr(g, 560, 1094, 240, 40, 16); g.fill();
    // your thumb on the release
    const k = mj(span(t, W7(1), W7(3) + 0.05)), press = Math.sin(Math.PI * span(t, W7(3) + 0.05, W7(4) + 0.1));
    const hx = lerp(980, 760, k), hy = lerp(1720, 1210 + 14 * press, k);
    const J = ik([1260, 2300], [hx, hy], 640, 560, 1);
    D.arm(g, J, { pose: 'pinch', dir: -Math.PI * 0.68, hs: 1.7, ru: 90, rf0: 74, rf1: 56 });
    W.bubbles(g, 640, 1000, t, 14, 700, 110, 41, 1.6);
  }
  function overBuckle(g, t) {
    const u = span(t, W7(4), W7(4) + 0.25);
    tag(g, 'STILL OPENS', 540, 1388, 120, '#ffffff', u); tag(g, 'IN A MINUTE', 540, 1488, 84, YEL, span(t, W7(6), W7(6) + 0.2));
    tick(g, 870, 960, 1.6, u, true);
  }
  // 2 + 3. the car end-on, cut through the front seats. The lake reaches the glass (held shut); then the car goes down
  // and fills, and only when it's full does the door give. Arrows = the push of the lake outside less the water inside.
  const SEC = { HW: 380, BELT: -300, REDGE: -520, RTOP: -548, FL: 1330 };
  function sideX(y) {                                   // the outer skin of the left side at height y (local)
    const P1 = [[0, -350], [-40, -380], [-150, -398], [-300, -392], [-520, -300]];
    for (let i = 1; i < P1.length; i++) { const [y0, x0] = P1[i - 1], [y1, x1] = P1[i]; if (y >= y1) return lerp(x0, x1, (y - y0) / (y1 - y0)); }
    return -300;
  }
  function section(g, t) {
    const { HW, BELT, REDGE, RTOP, FL } = SEC;
    const inV9 = t >= W9(0) - 0.25;
    const surfRel = !inV9 ? lerp(BELT + 80, BELT - 4, mj(span(t, T.sect + 0.2, W8(8)))) : lerp(BELT - 4, -1750, io(span(t, W9(0) - 0.2, W9(8))));
    const inRel = !inV9 ? lerp(0, -16, span(t, T.sect, W8(16))) : lerp(-16, RTOP - 6, mj(span(t, W9(2), W9(8) + 0.1)));
    const deep = span(surfRel, BELT - 4, -1750);
    const surfY = FL + surfRel;
    // the world: sky above the surface, water below, darker the deeper the car goes
    W.sky(g, Math.min(-60, surfY - 1000), Math.max(surfY, -40));
    W.underwater(g, Math.max(surfY, -20), 1940, t, { top: mixc('#36aed0', '#0f6596', deep), bottom: mixc('#0b5585', '#021b30', deep) });
    if (surfY > -20 && surfY < 1940) { g.strokeStyle = 'rgba(240,252,255,0.95)'; g.lineWidth = 7; g.beginPath(); for (let x = -20; x <= 1100; x += 12) { const y = surfY + Math.sin(x * 0.02 + t * 1.6) * 7; x === -20 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    g.save(); g.translate(540, FL); g.scale(-1, 1);            // drawn as the left, shown mirrored: left-hand drive faces us with the driver on the right
    const outline = [];
    for (let y = 0; y >= REDGE; y -= 10) outline.push([sideX(y), y]);
    for (let x = -300; x <= 300; x += 20) outline.push([x, REDGE - (RTOP - REDGE) * -1 * (1 - (x / 300) ** 2)]);
    for (let y = REDGE; y <= 0; y += 10) outline.push([-sideX(y), y]);
    // the cabin: its shadow, the seats, you at the wheel
    g.fillStyle = '#3b3e47'; poly(g, outline); g.fill();
    g.fillStyle = '#4a4f5c'; rr(g, -300, -330, 210, 320, 44); g.fill(); rr(g, 90, -330, 210, 320, 44); g.fill();
    g.fillStyle = '#3c404b'; rr(g, -270, -420, 150, 100, 36); g.fill(); rr(g, 120, -420, 150, 100, 36); g.fill();
    g.fillStyle = '#7d4fb5'; rr(g, -285, -300, 190, 200, 70); g.fill();
    g.fillStyle = '#9c6744'; rr(g, -215, -330, 50, 40, 16); g.fill();
    g.fillStyle = '#b9805a'; ell(g, -190, -385, 56, 64); g.fill();
    g.fillStyle = '#1f1813'; g.beginPath(); g.ellipse(-190, -404, 60, 48, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#ffffff'; ell(g, -210, -382, 10, 9); g.fill(); ell(g, -170, -382, 10, 9); g.fill();
    g.fillStyle = '#2a1a12'; ell(g, -210, -380, 5, 6); g.fill(); ell(g, -170, -380, 5, 6); g.fill();
    g.strokeStyle = '#5c2a22'; g.lineWidth = 6; g.beginPath(); g.moveTo(-205, -350); g.lineTo(-175, -350); g.stroke();
    g.strokeStyle = '#2c2e35'; g.lineWidth = 16; ell(g, -190, -240, 86, 24); g.stroke();
    // your fist on the glass, twice, while the lake holds it
    const f1 = Math.sin(Math.PI * span(t, W8(14) - 0.1, W8(14) + 0.15)), f2 = Math.sin(Math.PI * span(t, W8(14) + 0.3, W8(14) + 0.55));
    const fist = !inV9 && t > W8(12) - 0.3;
    if (fist) { const gx = sideX(BELT - 12) + 46; const J = ik([-255, -235], [gx - 14 * (f1 + f2), BELT - 12], 140, 130, -1); D.arm(g, J, { pose: 'fist', hs: 0.7, ru: 30, rf0: 26, rf1: 20, dir: Math.PI, sleeveCol: '#7d4fb5' }); }
    // the water inside
    if (inRel < -2) { g.save(); poly(g, outline); g.clip(); W.wavePath(g, -HW - 40, HW + 40, inRel, 30, t, 5, 0.05, 2.2); g.fillStyle = 'rgba(30,128,172,0.86)'; g.fill(); g.restore(); }
    // the shell: the doors (the left one swings out when the car is full), the glass, the roof and the floor
    const open = mj(span(t, W9(8) + 0.15, W9(8) + 0.5));
    const doorPts = [];
    for (let y = 0; y >= BELT; y -= 15) doorPts.push([sideX(y), y]);
    for (let y = BELT; y <= 0; y += 15) doorPts.push([sideX(y) + 28, y]);
    if (open < 0.02) { g.fillStyle = W.PAL.car; poly(g, doorPts); g.fill(); }
    else {
      // the left door swings out towards us about its front edge: we see more and more of its face (door and window frame)
      const w = 250 * open, lean = 40 * open;
      const face = [[sideX(0) + 10, 0], [sideX(0) + 10 - w, 30 * open], [sideX(REDGE) - w - lean, REDGE + 40 * open], [sideX(REDGE), REDGE]];
      g.fillStyle = W.PAL.car; poly(g, face); g.fill();
      g.fillStyle = W.PAL.carD; poly(g, [[sideX(0) + 10, 0], [sideX(0) + 10 - w, 30 * open], [sideX(-60) - w * 0.98, -60 + 28 * open], [sideX(-60) + 10, -60]]); g.fill();
      g.fillStyle = 'rgba(25,40,55,0.85)'; poly(g, [[sideX(BELT - 20) - 6, BELT - 20], [sideX(BELT - 20) - w * 0.92, BELT - 10 + 34 * open], [sideX(REDGE + 24) - w * 0.92 - lean, REDGE + 30 + 38 * open], [sideX(REDGE + 24) - 6, REDGE + 24]]); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 5; poly(g, face); g.stroke();
    }
    g.fillStyle = W.PAL.car; poly(g, doorPts.map(([x, y]) => [-x, y])); g.fill();
    const glassL = [[sideX(BELT), BELT], [-300, REDGE], [-274, REDGE], [sideX(BELT) + 26, BELT]];
    g.fillStyle = 'rgba(180,225,245,0.62)'; poly(g, glassL); g.fill(); poly(g, glassL.map(([x, y]) => [-x, y])); g.fill();
    const roof = []; for (let x = -306; x <= 306; x += 17) roof.push([x, REDGE - 28 * (1 - (x / 306) ** 2)]); for (let x = 280; x >= -280; x -= 20) roof.push([x, REDGE + 24 - 28 * (1 - (x / 280) ** 2)]);
    g.fillStyle = W.PAL.car; poly(g, roof); g.fill();
    g.fillStyle = '#2a2c33'; rr(g, -360, -10, 720, 34, 14); g.fill();
    // the push: on both sides, from the surface down, as long as the outside depth less the inside depth
    g.strokeStyle = '#ffd23f'; g.fillStyle = '#ffd23f'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let y = REDGE + 30; y <= -14; y += 52) {
      if (y < surfRel + 6) continue;
      // once the cabin is full (no air left) the water inside carries the lake's own pressure: the push is gone
      const full = inRel <= RTOP + 12, head = full ? surfRel : inRel;
      const outD = y - surfRel, inD = y > head ? y - head : 0, net = Math.max(0, outD - inD);
      const len = Math.min(150, 40 + net * 0.4); if (net < 8) continue;
      for (const sgn of [-1, 1]) {
        const x0 = sgn * (sideX(y) - 8), x1 = x0 + sgn * len * -1 * -1 * (sgn < 0 ? 1 : -1) * -1;
        const xa = sgn < 0 ? x0 - len : x0 + len;
        g.lineWidth = 12; g.beginPath(); g.moveTo(xa, y); g.lineTo(x0 + (sgn < 0 ? -22 : 22), y); g.stroke();
        g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + (sgn < 0 ? -40 : 40), y - 24); g.lineTo(x0 + (sgn < 0 ? -40 : 40), y + 24); g.closePath(); g.fill();
      }
    }
    if (inV9 && t > W9(2)) W.bubbles(g, 0, RTOP - 40, t, 18, 900, 180, 61, 1.7);
    g.restore();
  }
  function overSection(g, t) {
    const inV9 = t >= W9(0) - 0.25;
    if (!inV9) {
      const u = span(t, W8(10) - 0.05, W8(10) + 0.2);
      tag(g, 'HELD SHUT', 540, 650, 140, '#ffffff', u);
      tag(g, 'ALMOST IMPOSSIBLE', 540, 746, 76, YEL, span(t, W8(13), W8(13) + 0.2)); tag(g, 'TO BREAK', 540, 826, 76, YEL, span(t, W8(13), W8(13) + 0.2));
    } else {
      const uf = span(t, W9(8) - 0.08, W9(8) + 0.15);
      tag(g, 'ONLY WHEN', 540, 650, 110, '#ffffff', uf); tag(g, 'IT\u2019S FULL', 540, 760, 120, YEL, uf);
      tag(g, 'AND DEEP UNDER', 540, 1478, 84, YEL, span(t, W9(10), W9(10) + 0.2));
    }
    g.save(); g.globalAlpha = 0.8; K.font(g, 26, 600, 'semi-condensed'); g.fillStyle = '#dbe8f2'; g.textAlign = 'center';
    g.fillText('McDonald & Giesbrecht, Aviat Space Environ Med, 2013', 540, 1526); g.restore();
  }
  // 4. the call: a phone ringing out while help is still far down the road
  function cardCall(g, t) {
    const u = span(t, T.call, PEd('v10'));
    g.fillStyle = '#9ed36f'; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#3aa6d0'; ell(g, 330, 1330, 300, 210); g.fill();
    g.strokeStyle = '#8d8f94'; g.lineWidth = 36; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-40, 1100); g.bezierCurveTo(400, 1060, 700, 1130, 760, 1340); g.bezierCurveTo(820, 1560, 960, 1650, 1120, 1720); g.stroke();
    g.fillStyle = '#e2432f'; ell(g, 590, 1250, 26, 26); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 6; ell(g, 590, 1250, 26, 26); g.stroke();
    const ax = lerp(860, 840, u), ay = lerp(1470, 1462, u);
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 7; g.setLineDash([18, 16]); g.beginPath(); g.moveTo(ax - 70, ay - 30); g.bezierCurveTo(760, 1420, 700, 1330, 625, 1268); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(ax, ay); g.fillStyle = '#ffffff'; rr(g, -64, -40, 128, 74, 14); g.fill(); g.fillStyle = '#e8403a'; g.fillRect(-64, -4, 128, 14);
    g.fillStyle = '#2b9be0'; rr(g, -22, -56, 44, 18, 6); g.fill(); g.fillStyle = '#9fd6ee'; rr(g, 26, -32, 30, 26, 6); g.fill(); g.fillStyle = '#1d2026'; ell(g, -36, 36, 14, 14); g.fill(); ell(g, 38, 36, 14, 14); g.fill(); g.restore();
    g.save(); g.translate(540, 620); g.rotate(-0.05);
    g.fillStyle = '#1d2026'; rr(g, -200, -330, 400, 680, 56); g.fill();
    g.fillStyle = '#0f3d5c'; rr(g, -176, -300, 352, 620, 40); g.fill();
    txt(g, 'CALLING…', 0, -170, 64, '#ffffff', { stroke: false, align: 'center', inPicture: true });
    const sec = Math.floor(clamp(t - T.call, 0, 9));
    txt(g, `0:0${sec}`, 0, -86, 56, '#9fd6ee', { stroke: false, align: 'center', stretch: 'semi-condensed', weight: 600, inPicture: true });
    for (let i = 0; i < 3; i++) { const p = ((t * 1.4 + i / 3) % 1); g.strokeStyle = `rgba(120,220,140,${1 - p})`; g.lineWidth = 8; ell(g, 0, 90, 60 + p * 110, 60 + p * 110); g.stroke(); }
    ell(g, 0, 90, 56, 56); g.fillStyle = '#3ccf5a'; g.fill(); icon(g, 'phone', 0, 90, 0.7, '#ffffff');
    g.restore();
  }
  function overCall(g, t) {
    tag(g, 'HELP TAKES LONGER', 540, 1386, 90, '#ffffff', span(t, W10(2), W10(2) + 0.2));
    tag(g, 'THAN A MINUTE', 540, 1486, 90, YEL, span(t, W10(4), W10(4) + 0.2));
  }
  // the tint: what-ifs are desaturated, cooled and framed, with the stopwatch still running in the corner
  function tinted(g, off, draw, over, t, label, cross, sub, good) {
    K.clear(off); off.save(); draw(off, t); off.restore();
    g.save(); g.filter = 'saturate(0.35) brightness(0.94) contrast(0.97)'; g.drawImage(off.canvas, 0, 0); g.restore();
    g.fillStyle = 'rgba(50,80,110,0.24)'; g.fillRect(0, 0, 1080, 1920);
    const vg = g.createRadialGradient(540, 960, 600, 540, 960, 1250); vg.addColorStop(0, 'rgba(10,20,30,0)'); vg.addColorStop(1, 'rgba(10,20,30,0.55)');
    g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 6; g.setLineDash([26, 18]); rr(g, 34, 250, 1012, 1320, 40); g.stroke(); g.setLineDash([]);
    header(g, label, 1, cross, sub, good);
    if (over) over(g, t);
  }

  // ---------------------------------------------------------------- outside: out of the window, the swim, the bank
  // the escape, at the waterline beside the door: her out first (whole key poses), the splash, then you
  function shotEscape(g, t) {
    const u = t - T.esc, s = 2.3, pitch = 5;
    const th = -pitch * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th);
    const lx0 = -100 * s, ly0 = -245 * s, cx = 600 - (c * lx0 - sn * ly0), cy = 700 - (sn * lx0 + c * ly0);
    const M = (lx, ly) => [cx + c * lx * s - sn * ly * s, cy + sn * lx * s + c * ly * s];
    const sill = M(-100, -185)[1], wl = sill + 26 + Math.sin(t * 1.6) * 5 - 10 * span(u, 0, 2.5);
    W.sky(g, 0, wl); W.farBank(g, wl - 260, { s: 1.2 }); W.lake(g, wl - 260, wl + 6, t);
    W.carSide(g, cx, cy, s, t, { pitch, win: 1, people: (gg) => { gg.fillStyle = '#2b2d35'; gg.fillRect(-470, -340, 940, 200); } });
    // inside the window (clipped to it): her face, then you
    const winPts = W.CAR.frontWin.map(([x, y]) => M(x, y));
    const hp = stepKey(u, [[-9, 0], [0.45, 1], [0.8, -1]]);
    g.save(); poly(g, winPts); g.clip();
    if (hp === 0) PE.herFront(g, 560, 660, 0.7, { t, fear: 0.9, arms: [[[-120, 170], [-160, 300], 1, 'open'], [[120, 170], [170, 300], -1, 'open']] });
    const yp = stepKey(u, [[-9, -1], [1.05, 0], [1.45, 1], [1.75, -1]]);
    if (yp === 0) PE.youBack(g, 590, 680, 0.7, { noBody: true });
    g.restore();
    // out over the sill, towards you
    if (hp === 1) {
      // your arm from inside the window, your hand on her shoulder, pushing her out first
      const sh = [700, sill - 95];
      g.save(); poly(g, winPts); g.clip(); PE.youBack(g, 760, sill - 230, 0.62, { noBody: true }); PE.adultArm(g, [860, sill - 330], sh, -1, 'none', 0, 0.62); g.restore();
      PE.herFront(g, 560, sill - 150, 0.95, { t, fear: 0.75, tilt: 0.1, arms: [[[-120, 170], [-230, 330], 1, 'open'], [[120, 170], [210, 340], -1, 'open']] });
      D.hand(g, 'grab', sh[0], sh[1], Math.PI * 0.62, 0.62, false, PE.YOU.skin);
    }
    if (yp === 1) { PE.youBack(g, 640, sill - 70, 0.92, { tilt: 0.12 }); }
    // after the splash: her in the water at the left, holding the sill; then you beside her, an arm round her
    if (u >= 0.8) {
      const bob = Math.sin(t * 3) * 6, hx = 330, hy = wl - 120 + bob;
      PE.herFront(g, hx, hy, 0.78, { t, wet: true, fear: 0.45, arms: [[[-100, 160], [40, (sill - hy) / 0.78 + 30], 1, 'grip', -Math.PI / 2], [[100, 160], [190, (sill - hy) / 0.78 + 20], -1, 'grip', -Math.PI / 2]] });
    }
    if (u >= 1.75) {
      const bob = Math.sin(t * 3 + 1) * 6;
      PE.youBack(g, 720, wl - 60 + bob, 0.8, { wet: true, tilt: -0.18 });
      PE.adultArm(g, [620, wl + bob], [430, wl - 20], 1, 'grab', Math.PI, 0.52);
    }
    // the lake over everything below the surface
    g.save(); W.wavePath(g, -20, 1100, wl, 1960, t, 8, 0.02, 1.8); g.clip();
    g.fillStyle = 'rgba(24,128,170,0.78)'; g.fillRect(0, 0, 1080, 1960);
    const dg = g.createLinearGradient(0, wl, 0, 1920); dg.addColorStop(0, 'rgba(8,60,100,0)'); dg.addColorStop(1, 'rgba(3,28,55,0.85)'); g.fillStyle = dg; g.fillRect(0, wl, 1080, 1960 - wl);
    g.restore();
    g.strokeStyle = 'rgba(240,252,255,0.95)'; g.lineWidth = 7; g.beginPath(); for (let x = -20; x <= 1100; x += 12) { const y = wl + Math.sin(x * 0.02 + t * 1.8) * 8; x === -20 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    W.splash(g, 520, wl, t, T.esc + 0.76, 1.5, 5);
    W.splash(g, 660, wl, t, T.esc + 1.72, 1.6, 7);
  }
  // the swim, side-on at the water's level, close: you breaststroke for the bank (left) with her on your back. Each
  // stroke your shoulders lift for a breath and your hand skims forward along the surface; the car sinks behind you.
  function shotSwim(g, t) {
    g.save(); g.translate(1080, 0); g.scale(-1, 1);              // mirrored: she stays on your left, as on the bank
    const u = span(t, T.swim, T.bank), cyc = (t * 0.85) % 1;
    const lift = Math.sin(Math.PI * clamp((cyc - 0.15) / 0.5)) * (cyc > 0.15 && cyc < 0.65 ? 1 : 0);   // the breath
    const wl = 990 + Math.sin(t * 2.3) * 7;
    W.sky(g, 0, wl); W.farBank(g, wl - 360, { s: 1.2 }); W.lake(g, wl - 360, wl + 8, t);
    // the car behind you on the right: big, nose down towards the lake bed, the window open, going under
    const pitch = 20 + 12 * u, cyy = wl + 120 + 160 * u;
    g.save(); g.beginPath(); g.rect(0, 0, 1080, wl - 2); g.clip(); W.carSide(g, 990, cyy, 1.15, t, { pitch, win: 1 }); g.restore();
    W.bubbles(g, 860, wl - 6, t, 14, 160, 70, 71, 1.4);
    const up = 34 * lift, hx = 430 - 30 * mj(u), hy = wl - 40 - up;
    // your near arm, under the water: reach forward along the surface, sweep out and back, tuck under your chest
    const S = [hx + 60, hy + 70];
    const REACH = [hx - 260, wl + 10], SWEEP = [hx - 60, wl + 120], TUCK = [hx + 30, wl + 90];
    const lerp2 = (A, B, e) => [lerp(A[0], B[0], e), lerp(A[1], B[1], e)];
    const Hd = cyc < 0.35 ? lerp2(TUCK, REACH, mj(cyc / 0.35)) : cyc < 0.7 ? lerp2(REACH, SWEEP, mj((cyc - 0.35) / 0.35)) : lerp2(SWEEP, TUCK, mj((cyc - 0.7) / 0.3));
    PE.adultArm(g, S, Hd, -1, 'open', Math.PI, 0.78, 1.3);
    // you: shoulders and the back of your head, turned to the bank; her on your back, her face over your shoulder
    g.fillStyle = '#6a4199'; D.rr(g, hx - 40, hy + 40, 300, 200, 90); g.fill(); g.strokeStyle = PE.OUT; g.lineWidth = 5; g.stroke();
    P.sisHead(g, hx + 190, hy - 95 + up * 0.3, 0.62, { fear: 0.3, t, wet: true });
    PE.youBack(g, hx, hy, 0.72, { wet: true, noBody: true, tilt: -0.55 });
    PE.kidArm(g, [hx + 150, hy + 10], [hx + 20, hy + 96], 1, 'open', Math.PI * 0.8, 1.05);
    // the lake over everything under the surface
    g.save(); W.wavePath(g, -20, 1100, wl, 1960, t, 7, 0.02, 1.9); g.clip();
    g.fillStyle = 'rgba(24,128,170,0.76)'; g.fillRect(0, 0, 1080, 1960);
    const dg = g.createLinearGradient(0, wl, 0, 1920); dg.addColorStop(0, 'rgba(8,60,100,0)'); dg.addColorStop(1, 'rgba(3,28,55,0.85)'); g.fillStyle = dg; g.fillRect(0, wl, 1080, 1960 - wl);
    g.restore();
    g.strokeStyle = 'rgba(240,252,255,0.95)'; g.lineWidth = 7; g.beginPath(); for (let x = -20; x <= 1100; x += 12) { const y = wl + Math.sin(x * 0.02 + t * 1.9) * 7; x === -20 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    // your hand breaking the surface as it reaches; the bow wave in front of you; a splash at each reach
    if (cyc > 0.22 && cyc < 0.42) D.hand(g, 'open', Hd[0], wl - 4, Math.PI, 0.78, false, PE.YOU.skin);
    g.strokeStyle = 'rgba(240,252,255,0.8)'; g.lineWidth = 6; g.beginPath(); g.moveTo(hx - 120, wl - 2); g.quadraticCurveTo(hx - 40, wl - 18 - up * 0.3, hx + 40, wl - 6); g.stroke();
    const k0 = Math.floor((t - 0.3 / 0.85) * 0.85); for (let i = k0 - 1; i <= k0 + 1; i++) W.splash(g, hx - 250, wl, t, (i + 0.3) / 0.85 + 0.12, 0.75, 40 + ((i % 7) + 7) % 7);
    g.restore();
  }

  // the bank: the two of you from behind, side by side on the grass, arms round each other, the phone at your ear,
  // the headlights sinking away under the calm lake
  function shotBank(g, t) {
    const u = span(t, T.bank, END), hy = 620;
    W.sky(g, 0, hy); W.farBank(g, hy, { s: 0.9 });
    W.lake(g, hy, 1500, t, { near: '#1b8fbc' });
    const roof = 1 - mj(span(t, T.bank, T.bank + 1.9));
    if (roof > 0.01) { g.save(); g.beginPath(); g.rect(0, 0, 1080, 880); g.clip(); W.carSide(g, 600, 880 + 150 * (1 - roof) + 30, 0.34, t, { pitch: 24, win: 1 }); g.restore(); }
    W.bubbles(g, 600, 878, t, 14, 70, 50, 81, 1.2 * (1 - u * 0.6));
    const glow = (1 - span(t, PEd('v12') + 0.4, END - 0.15)) * span(t, T.bank + 1.0, T.bank + 1.8), gy = 930 + 80 * u;
    if (glow > 0) for (const gx of [545, 655]) { const rg = g.createRadialGradient(gx, gy, 2, gx, gy, 130); rg.addColorStop(0, `rgba(240,255,170,${0.9 * glow})`); rg.addColorStop(0.35, `rgba(150,230,140,${0.5 * glow})`); rg.addColorStop(1, 'rgba(60,160,140,0)'); g.fillStyle = rg; ell(g, gx, gy, 130, 96); g.fill(); }
    g.strokeStyle = 'rgba(240,252,255,0.5)'; g.lineWidth = 4; ell(g, 600, 880, 100 + 40 * Math.sin(t * 2), 11); g.stroke();
    g.fillStyle = W.PAL.mud; poly(g, [[-20, 1380], [400, 1340], [1100, 1360], [1100, 1430], [-20, 1450]]); g.fill();
    g.fillStyle = W.PAL.grass; poly(g, [[-20, 1430], [500, 1390], [1100, 1410], [1100, 1960], [-20, 1960]]); g.fill();
    g.fillStyle = W.PAL.grassD; for (let i = 0; i < 46; i++) { const x = (i * 97) % 1100, y = 1470 + (i * 53) % 450; poly(g, [[x, y], [x + 8, y - 30], [x + 14, y]]); g.fill(); }
    const br = Math.sin(t * 3.2) * 4, br2 = Math.sin(t * 3.9 + 1) * 3;
    // her, at your left: a wet yellow back, sitting; her head turned to you, cheek on your shoulder, eyes shut
    g.fillStyle = '#e9b21f'; D.rr(g, 250, 1250 + br2, 250, 330, 100); g.fill(); g.strokeStyle = PE.OUT; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#d29d16'; D.rr(g, 350, 1270 + br2, 40, 300, 20); g.fill();
    // you, at her right: shoulders, a wet back, the back of your head
    PE.youBack(g, 650, 1150 + br, 1.0, { wet: true });
    P.sisHeadBack(g, 420, 1135 + br2, 0.62, { t });
    // her arm across the back of your neck to your far shoulder; your arm across her back to her far shoulder
    PE.kidArm(g, [455, 1275 + br2], [760, 1230 + br], 1, 'open', 0.15, 1.15);
    PE.adultArm(g, [545, 1265 + br], [300, 1290 + br2], -1, 'open', Math.PI * 0.92, 0.62, 0.95);
    // your right arm: the phone to your ear on "Now call for help." (elbow out, a hand round the phone)
    const ph = mj(span(t, T.phone, T.phone + 0.7));
    const H = [lerp(880, 772, ph), lerp(1540, 1132 + br, ph)];
    PE.adultArm(g, [800, 1270 + br], H, 1, ph > 0.55 ? 'phone' : 'open', -Math.PI / 2 - 0.15, 1.0, 1.0);
  }

  // ---------------------------------------------------------------- the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); S.off = canvas(root); S.off.canvas.style.display = 'none'; },
    run(t, b, S) {
      const g = S.g; K.clear(g); g.save();
      const front = (gg) => shotFront(gg, t, { thief: true });
      const back = (gg) => shotBack(gg, t);
      // 1. frame 0 to the question, the turn round and back, the pick, the answer
      if (t < T.whip1) front(g);
      else if (t < T.whip1 + 0.22) whip(g, t, T.whip1, front, back, -1);
      else if (t < T.whip2) back(g);
      else if (t < T.whip2 + 0.22) whip(g, t, T.whip2, back, front, 1);
      else if (t < T.side) shotFront(g, t, { thief: true, lit: span(t, T.press - 0.1, T.press + 0.1) });
      else if (t < T.buckle) { shotSide(g, t); overSide(g, t); }
      else if (t < T.sect) tinted(g, S.off, cardBuckle, overBuckle, t, 'HER BELT', 0, 'A MINUTE FROM NOW…', span(t, W7(4), W7(4) + 0.25));
      else if (t < T.door) tinted(g, S.off, section, overSection, t, 'THE WINDOW', span(t, W8(10), W8(10) + 0.25), 'A MINUTE FROM NOW…');
      else if (t < T.call) tinted(g, S.off, section, overSection, t, 'YOU OPEN THE DOOR', span(t, T.door, T.door + 0.2));
      else if (t < T.real) tinted(g, S.off, cardCall, overCall, t, 'YOU CALL FOR HELP', span(t, T.call, T.call + 0.2));
      // 2. back in real colour: the window is down; turn round, unclip her, pull her to you
      else if (t < T.unclip) shotSide(g, t, { open: true });
      else if (t < T.esc) shotUnclip(g, t);
      // 3. outside: her first, then you; the swim; the bank
      else if (t < T.swim) shotEscape(g, t);
      else if (t < T.bank) shotSwim(g, t);
      else shotBank(g, t);
      // the white dip back into real colour
      const dip = Math.max(0, 1 - Math.abs(t - T.real) / 0.12);
      if (dip > 0) { g.fillStyle = `rgba(255,255,255,${dip})`; g.fillRect(0, 0, 1080, 1920); }
      // overlays: the headline and chips until the answer has landed; the stopwatch until you're out
      const inBack = t >= T.whip1 + 0.11 && t < T.whip2 + 0.11;
      const hA = 1 - span(t, T.side - 0.12, T.side);
      headline(g, hA);
      const chipA = (inBack ? 0 : 1) * hA, pop = t >= T.whip2 + 0.11 ? 0.6 + 0.4 * out3(span(t, T.whip2 + 0.11, T.whip2 + 0.4)) : 1;
      chips(g, { a: chipA, pop: t < T.whip1 ? 1 : pop, pulse: span(t, PS('v04'), PS('v04') + 0.5), lit: t >= T.chip ? 3 : null, litU: span(t, T.chip - 0.05, T.chip + 0.2), dimU: span(t, T.chip, T.chip + 0.25) });
      const ringA = t < T.side ? 1 : t < T.real ? 1 : 1 - span(t, T.youOut + 0.6, T.youOut + 0.9);
      stopwatch(g, RING[0], RING[1], RING[2], ringLeft(t), ringA);
      g.restore();
    },
  });
  // the unclip: your right arm in from the bottom left, the click, the strap gone, your hand round her wrist, the pull
  function shotUnclip(g, t) {
    const u = t - T.unclip, dur = T.esc - T.unclip;          // about a second
    const k1 = 0.28 * dur, k2 = 0.42 * dur, k3 = 0.62 * dur;  // at the buckle, the click done, at her wrist
    const belted = 1 - mj(span(u, k1, k2));
    const lean = mj(span(u, k3, dur + 0.05));
    shotBack(g, t, { fear: 0.85, belted, lean, grip: u > k2 });
    const sc = (1 + 0.28 * lean) * 0.94, at = (lx, ly) => [540 + (lx - 540) * sc, 1160 + 140 * lean + (ly - 1250) * sc];
    const buckle = at(705, 1590), wrist = at(790, 1440);
    const H = u < k2 ? key(u, [[0, [380, 2150]], [k1, buckle]]) : u < k3 ? key(u, [[k2, buckle], [k3, wrist]]) : wrist;
    const J = ik([-40, 2320], H, 700, 640, 1);
    if (u > k2) PE.kidArm(g, at(640, 1200), wrist, -1, 'open', Math.PI * 0.35, sc * 1.15);
    D.arm(g, J, { pose: u < k2 ? 'pinch' : u < k3 - 0.06 ? 'open' : 'grab', hs: 1.35, ru: 80, rf0: 64, rf1: 46, sleeveCol: '#7d4fb5', dir: u >= k3 - 0.06 ? -Math.PI * 0.32 : undefined });
  }

  U.endcard();
  C.start();
})();
