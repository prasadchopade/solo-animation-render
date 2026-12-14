// film/pov.js — you, seen through your own eyes: the front of your red jacket at the bottom of the frame, its zip, and your
// two bare hands on forearms that come in from below with their cuffs (reel 77's lesson: forearms in from below, cuffs and
// thumbs that read as your own right and left hands; reel 63's: a right hand seen from above has its thumb on its left).
// The hands are fixed drawings swapped whole (HQ, story gate: "paw, slip, paw again"), never morphed; the arms are two
// bones each (shoulder below the frame, elbow, wrist) with the reach capped so a forearm never stretches, and their moves
// are keyed in film.js with minimum-jerk eases. Everything here is a pure function of its arguments.
// The cold: the hands are pale with grey knuckles (the NHS: pale, cold skin; easier to see on the palms on darker skin).
(() => {
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2, PI = Math.PI;
  const INK = '#1c2233';
  const mix = (a, b, k) => window.PEOPLE.mix(a, b, k);

  const SKIN = '#dba57f', ASH = '#a6a7a6';
  const RED = '#d8382e', REDD = '#a92820', REDL = '#ea5a4c', FLEECE = '#55705a', FLEECED = '#46604b', RIB = '#4a6450', NECK = '#b98563';

  const probe = (kind, x0, y0, x1, y1) => { if (window.PROBE) window.PROBE.push({ kind, x0, y0, x1, y1 }); };

  // ---------------------------------------------------------------- the jacket front (the bib)
  // zy: the zip slider's height on screen; open 0..1: the two halves spread apart below the slider (the jacket falling open)
  // cx: the zip's x; top: the collar's top edge. The jacket fills the frame below.
  function bib(g, o) {
    const cx = o.cx ?? 540, top = o.top ?? 1445, zy = o.zy ?? 1490, open = clamp(o.open || 0), sc = o.s || 1;
    const lw = 3.2 * sc;
    // the fleece behind the collar's V and the open zip
    // a forest-green knit under the jacket, ribbed (final 3's review: slate read as a path; final 4's: oatmeal was your
    // skin's colour, so your bare hands, the clue, stood out only by their outline)
    g.fillStyle = FLEECE; g.beginPath(); g.moveTo(cx - 140 * sc, top - 6 * sc); g.lineTo(cx + 140 * sc, top - 6 * sc); g.lineTo(cx + 300 * sc, 2000); g.lineTo(cx + 300 * sc, 2700); g.lineTo(cx - 300 * sc, 2700); g.lineTo(cx - 300 * sc, 2000); g.closePath(); g.fill();
    g.save(); g.clip(); g.strokeStyle = RIB; g.lineWidth = 4 * sc; for (let k = -16; k <= 16; k++) { g.beginPath(); g.moveTo(cx + k * 22 * sc, top); g.lineTo(cx + k * 22 * sc * 1.6, 2700); g.stroke(); } g.restore();
    g.fillStyle = FLEECED; g.beginPath(); g.ellipse(cx, top + 18 * sc, 110 * sc, 34 * sc, 0, 0, PI); g.fill();
    const vY = zy - 10 * sc, spread = open * 230 * sc;
    for (const sd of [-1, 1]) {
      const edgeTop = cx + sd * 112 * sc, edgeV = cx + sd * (6 * sc + spread * 0.25), edgeBot = cx + sd * (8 * sc + spread);
      // the half: in from the shoulder (falling away to the frame's corner) to the zip
      g.beginPath();
      g.moveTo(edgeTop, top);
      g.quadraticCurveTo(cx + sd * 56 * sc, (top + vY) / 2, edgeV, vY);
      g.quadraticCurveTo(edgeV + sd * spread * 0.4, (vY + 1960) / 2, edgeBot, 1960);
      g.lineTo(edgeBot, 2700); g.lineTo(cx + sd * 760 * sc, 2700);   // on below the frame: the push-ins showed its hem (final 2)
      g.lineTo(cx + sd * 760 * sc, top + 420 * sc);
      g.quadraticCurveTo(cx + sd * 430 * sc, top + 70 * sc, cx + sd * 270 * sc, top + 4 * sc);   // the shoulder, sloping away
      g.quadraticCurveTo(cx + sd * 190 * sc, top - 22 * sc, edgeTop, top);
      g.closePath();
      g.fillStyle = RED; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
      g.save(); g.clip();
      g.strokeStyle = REDD; g.lineWidth = 3 * sc;
      for (let k = 0; k < 5; k++) { const y = top + 70 * sc + k * 100 * sc; g.beginPath(); g.moveTo(cx + sd * 20 * sc, y + 8 * sc); g.quadraticCurveTo(cx + sd * 260 * sc, y - 4 * sc, cx + sd * 760 * sc, y + 150 * sc); g.stroke(); }
      g.fillStyle = REDL; g.globalAlpha = 0.3; g.beginPath(); g.ellipse(cx - 230 * sc, top + 160 * sc, 110 * sc, 220 * sc, 0.5, 0, TAU); g.fill();
      g.restore();
      g.strokeStyle = '#3a3f4c'; g.lineWidth = 5 * sc; g.setLineDash([5 * sc, 5 * sc]);
      g.beginPath(); g.moveTo(edgeV, vY + 6 * sc); g.quadraticCurveTo(edgeV + sd * spread * 0.4, (vY + 1960) / 2, edgeBot, 1960); g.lineTo(edgeBot, 2700); g.stroke();
      g.setLineDash([]);
    }
    if (open < 0.02) {
      g.strokeStyle = '#3a3f4c'; g.lineWidth = 7 * sc; g.setLineDash([5 * sc, 4 * sc]);
      g.beginPath(); g.moveTo(cx, zy + 18 * sc); g.lineTo(cx, 2700); g.stroke(); g.setLineDash([]);
    }
    // the collar's stand-up band
    for (const sd of [-1, 1]) {
      g.beginPath(); g.moveTo(cx + sd * 112 * sc, top); g.quadraticCurveTo(cx + sd * 180 * sc, top - 40 * sc, cx + sd * 262 * sc, top - 28 * sc);
      g.lineTo(cx + sd * 272 * sc, top + 2 * sc); g.quadraticCurveTo(cx + sd * 180 * sc, top - 4 * sc, cx + sd * 124 * sc, top + 28 * sc); g.closePath();
      g.fillStyle = REDD; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    }
  }
  // the slider and its pull tab: (x, y) the slider; tab 0..1 how far the tab hangs down (it swings when let go)
  function slider(g, x, y, swing = 0, sc = 1) {
    g.save(); g.translate(x, y);
    g.beginPath(); g.roundRect(-13 * sc, -12 * sc, 26 * sc, 26 * sc, 5 * sc); g.fillStyle = '#c9ccd3'; g.fill(); g.lineWidth = 2.5 * sc; g.strokeStyle = INK; g.stroke();
    g.rotate(swing);
    g.beginPath(); g.roundRect(-9 * sc, 6 * sc, 18 * sc, 46 * sc, 6 * sc); g.fillStyle = '#e6e8ec'; g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-4 * sc, 30 * sc, 8 * sc, 16 * sc, 3 * sc); g.fillStyle = '#9aa0ab'; g.fill();
    g.restore();
  }

  // ---------------------------------------------------------------- an arm from below the frame
  // shoulder S (off the frame, low), hand target Hd; upper and fore bones L1, L2; bend: which way the elbow goes (+1/-1).
  // Returns {S, E, W}: the reach stops short of straight, so a forearm never stretches.
  function solve(S, T, L1, L2, bend) {
    let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy);
    const maxD = (L1 + L2) * 0.97;
    if (d > maxD) { T = [S[0] + dx / d * maxD, S[1] + dy / d * maxD]; dx = T[0] - S[0]; dy = T[1] - S[1]; d = maxD; }
    d = Math.max(d, Math.abs(L1 - L2) + 1);
    const a = Math.atan2(dy, dx), c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), off = Math.acos(c) * bend;
    return { S, E: [S[0] + Math.cos(a + off) * L1, S[1] + Math.sin(a + off) * L1], W: T };
  }
  // the sleeve: one tapered shape from the shoulder through the elbow to the cuff (wider near the lens), then the cuff band
  function sleeve(g, A, wS, wE, wW, col, colD) {
    const P = window.PEOPLE;
    P.limb(g, A.S, A.E, A.W, wS, wE, wW, col, 3.2);
    const ang = Math.atan2(A.W[1] - A.E[1], A.W[0] - A.E[0]);
    const cx = A.W[0] - Math.cos(ang) * wW * 0.32, cy = A.W[1] - Math.sin(ang) * wW * 0.32;
    g.save(); g.translate(cx, cy); g.rotate(ang);
    g.beginPath(); g.roundRect(-wW * 0.32, -wW * 0.58, wW * 0.42, wW * 1.16, wW * 0.2); g.fillStyle = colD; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    g.restore();
    return ang;
  }

  // ---------------------------------------------------------------- your hand, seen from above (its back to you)
  // (x, y) the wrist; ang the forearm's direction (the hand points along it); u the scale (the palm's half-width);
  // side 'r' or 'l' (a right hand seen from above has its thumb on its left); pose one of:
  //   'paw'   fingers together and curled, reaching at the tab        'pinch' thumb and index pinched on the tab
  //   'slip'  thumb and index apart, the other fingers loose            'reach' open, fingers forward and a little apart
  //   'grip'  a fist gripping the jacket's edge                         'limp'  relaxed, half curled
  //   'hold'  curled round a cup (the cup is drawn by the caller between the passes: o.under, o.over)
  // pale 0..1: the cold's grey over the skin; the knuckles go greyer still
  function hand(g, x, y, ang, u, side, pose, pale = 0.6, o = {}) {
    const skin = mix(SKIN, ASH, pale * 0.62), knk = mix(skin, '#7f8496', 0.35 + 0.25 * pale), shade = mix(skin, '#5b4a46', 0.28);
    const th = side === 'r' ? -1 : 1;                       // the thumb's side, across the hand from its little finger
    { const cx = x + Math.cos(ang) * 1.35 * u, cy = y + Math.sin(ang) * 1.35 * u, rr = 1.75 * u;
      if (window.PROBE) { const m = g.getTransform(), a = m.transformPoint(new DOMPoint(cx - rr, cy - rr)), b = m.transformPoint(new DOMPoint(cx + rr, cy + rr));
        window.PROBE.push({ kind: 'pov-hand', x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) }); } }
    g.save(); g.translate(x, y); g.rotate(ang);
    const parts = [];
    const add = (f) => parts.push(f);
    // the back of the hand: a rounded trapezoid from the wrist to the knuckles
    add(() => { g.moveTo(-0.1 * u, -0.78 * u); g.quadraticCurveTo(0.6 * u, -1.02 * u, 1.25 * u, -0.9 * u); g.quadraticCurveTo(1.42 * u, 0, 1.25 * u, 0.9 * u); g.quadraticCurveTo(0.6 * u, 1.02 * u, -0.1 * u, 0.78 * u); g.closePath(); });
    // four fingers from the knuckles, index on the thumb's side; finger k: lateral offset, length factor, curl
    const F = {
      paw: [[0.62, 0.95, 0.55], [0.2, 1.05, 0.55], [-0.22, 1.0, 0.55], [-0.62, 0.82, 0.55]],
      pinch: [[0.66, 0.78, 0.9], [0.2, 0.7, 1.0], [-0.22, 0.66, 1.0], [-0.6, 0.58, 1.0]],
      slip: [[0.72, 1.05, 0.25], [0.24, 0.92, 0.6], [-0.2, 0.88, 0.65], [-0.6, 0.76, 0.65]],
      reach: [[0.7, 1.18, 0.05], [0.24, 1.3, 0.0], [-0.22, 1.24, 0.02], [-0.66, 1.02, 0.08]],
      grip: [[0.62, 0.6, 1.0], [0.2, 0.62, 1.0], [-0.22, 0.6, 1.0], [-0.6, 0.55, 1.0]],
      limp: [[0.64, 0.9, 0.45], [0.2, 0.98, 0.4], [-0.22, 0.94, 0.42], [-0.62, 0.8, 0.45]],
      hold: [[0.66, 0.72, 0.85], [0.22, 0.78, 0.9], [-0.2, 0.76, 0.9], [-0.58, 0.68, 0.9]],
    }[pose] || [[0.62, 0.95, 0.5], [0.2, 1.05, 0.5], [-0.22, 1.0, 0.5], [-0.62, 0.82, 0.5]];
    const fw = 0.4 * u;
    const fingerPath = (k) => {
      const [lat, len, curl] = F[k], ly = th * -lat * u;     // the index sits on the thumb's side
      const L = len * 1.15 * u * (1 - 0.42 * curl);           // a curled finger shows shorter from above
      return () => g.roundRect(1.05 * u, ly - fw / 2, L + 0.2 * u, fw, fw * 0.5);
    };
    for (let k = 0; k < 4; k++) add(fingerPath(k));
    // the thumb: along the side, out toward the index for a pinch
    const thumbOut = pose === 'pinch' ? 0.55 : pose === 'slip' ? 1.05 : pose === 'reach' ? 0.95 : pose === 'grip' || pose === 'hold' ? 0.6 : 0.75;
    add(() => g.ellipse(0.75 * u, th * (0.95 + 0.25 * thumbOut) * u, 0.62 * u, 0.26 * u, th * (0.5 + 0.35 * thumbOut), 0, TAU));
    if (o.under) o.under(g, u);
    g.lineJoin = 'round';
    g.beginPath(); parts.forEach((f) => f()); g.lineWidth = 2 * Math.max(2, 0.09 * u); g.strokeStyle = INK; g.stroke();
    g.beginPath(); parts.forEach((f) => f()); g.fillStyle = skin; g.fill();
    // knuckles: greyer dots across the back, the finger joints as short lines (a curled finger shows its middle knuckle)
    for (let k = 0; k < 4; k++) {
      const [lat, , curl] = F[k], ly = th * -lat * u;
      g.fillStyle = knk; g.beginPath(); g.ellipse(1.12 * u, ly, 0.17 * u, 0.15 * u, 0, 0, TAU); g.fill();
      if (curl > 0.4) { g.strokeStyle = shade; g.lineWidth = Math.max(1, 0.07 * u); g.beginPath(); g.moveTo(1.48 * u, ly - fw * 0.35); g.lineTo(1.48 * u, ly + fw * 0.35); g.stroke(); }
    }
    // tendons on the back of the hand, faint
    g.strokeStyle = mix(skin, '#ffffff', 0.25); g.lineWidth = Math.max(1, 0.06 * u);
    for (const k of [-0.3, 0.05, 0.4]) { g.beginPath(); g.moveTo(0.1 * u, th * k * u * 0.9); g.lineTo(0.95 * u, th * k * u * 1.15); g.stroke(); }
    if (o.over) o.over(g, u);
    g.restore();
  }

  window.POV = { SKIN, RED, REDD, bib, slider, solve, sleeve, hand };
})();
