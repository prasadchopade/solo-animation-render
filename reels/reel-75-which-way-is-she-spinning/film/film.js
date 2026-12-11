// Reel 75 · Which Way Is She Spinning?
// The film is a pure function of t (engine/core.js): no timers, no Math.random, nothing kept between frames.
// The dancer is film/dancer.js: a 3D model drawn orthographically, as a silhouette or lit. She turns anticlockwise (seen
// from above) the whole film; the front row sees her from 15 deg below.
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, D = window.DANCER;
  const { clear } = K;
  const DEG = Math.PI / 180;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn', '400 30px Bahn'];

  // ------------------------------------------------------------------ the clock: from the placed voice (film/words.js),
  // with estimates until the voice is placed. Every beat of the picture is keyed to a word.
  const EST = {
    n01: [0.12, 4.0], f01: [4.25, 5.45], n02: [5.8, 9.0], n03: [9.35, 11.1], n04: [12.7, 14.3], n05: [14.6, 16.5],
    n06: [16.8, 19.0], n07: [19.6, 23.7], n08: [24.1, 28.9], n08b: [29.2, 32.7], n09: [33.1, 37.1], n10: [37.6, 42.5],
  };
  const TEXT = {
    n01: "You and your friend have front-row seats, and a bet on which way she's spinning.", f01: 'Loser buys biryani.',
    n02: "You see her going one way. He swears she's going the other.", n03: 'Clockwise, or anticlockwise?',
    n04: 'Then the stage lights come on.', n05: "She's been turning anticlockwise all along.", n06: "If you saw clockwise, the biryani's on you.",
    n07: 'But a silhouette has no front or back, so it never shows which way it turns.',
    n08: 'So if you saw clockwise, your brain filled it in as if you were looking down at her.',
    n08b: 'Most brains do, because most things we look at sit below our eyes.',
    n09: 'But you were in the front row, looking up, so it filled her in backwards.',
    n10: 'Up in the balcony, looking down, your brain would have got her right, and won you the biryani.',
  };
  const WD = window.WORDS || [];
  function words(pid) {
    const w = WD.filter((x) => x.p === pid);
    if (w.length) return w;
    const [a, b] = EST[pid], ws = TEXT[pid].split(' '), n = ws.length;
    return ws.map((x, i) => ({ w: x, t0: a + ((b - a) * i) / n, t1: a + ((b - a) * (i + 1)) / n }));
  }
  const PS = (pid) => words(pid)[0].t0, PE = (pid) => words(pid).slice(-1)[0].t1;
  const AT = (pid, word, k = 0) => { const w = words(pid).filter((x) => x.w.toLowerCase().replace(/[^a-z']/g, '') === word); return (w[k] || w[0] || words(pid)[0]).t0; };
  const T = {
    friendTurn: PS('f01') - 0.42, friendSay: PS('f01'), friendBack: PE('f01') + 0.18,
    icons: PS('n03') - 0.15, pickEnd: PE('n03') + 1.45,
    lights: PS('n04') - 0.25,                                      // the clunk lands in the silence before the line (hit, then say)
    ring: AT('n05', 'anticlockwise'), cost: AT('n06', 'clockwise'),
    why: PS('n07') - 0.35, noFront: AT('n07', 'front'), noBack: AT('n07', 'back'), never: AT('n07', 'never'),
    eyeUp: AT('n08', 'brain'), fillGuess: AT('n08', 'looking'), below: AT('n08b', 'below'),
    split: PS('n09'), seat: AT('n09', 'looking'), drain: AT('n09', 'backwards') - 0.1,
    rise: PS('n10') - 0.3, down: AT('n10', 'down'), won: AT('n10', 'won'),
  };
  T.lock = Math.max(T.drain + 0.55, PE('n09') + 0.06);              // the lock lands after the line has finished
  window.CLOCK = T;
  const ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eo = (a, b, x) => { const u = clamp((x - a) / (b - a)); return 1 - Math.pow(1 - u, 3); };

  // ------------------------------------------------------------------ the hall from the front row
  const LIP = 1310;
  const MOON = { x: 540, y: 860, r: 520 };
  const FRONT = { cx: 540, cy: LIP, k: 4.05, yc: 0, phi: -15 * DEG };
  const PAL = {
    wall: '#120f24', moon: '#f6ecd3', moonEdge: '#eadbb8', cream: '#f3e9d2', shadow: '#07060c',
    stage: '#0b0a13', stageEdge: '#2c2440', lamp: '#ffcf7a', ink: '#ece8e1', gold: '#e2ab3e', red: '#c4122f',
  };
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.round(((n >> 16) & 255) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`; }
  function drawHall(g, o = {}) {
    const lit = o.lit ?? 0;
    g.fillStyle = PAL.wall; g.fillRect(0, 0, C.W, C.H);
    if (lit > 0) { const wash = g.createLinearGradient(0, 0, 0, LIP); wash.addColorStop(0, `rgba(255,214,150,${0.08 * lit})`); wash.addColorStop(1, `rgba(255,190,120,${0.22 * lit})`); g.fillStyle = wash; g.fillRect(0, 0, C.W, LIP); }
    const glow = g.createRadialGradient(MOON.x, MOON.y, MOON.r * 0.9, MOON.x, MOON.y, MOON.r * 1.5);
    glow.addColorStop(0, `rgba(246,236,211,${0.22 * (1 - 0.7 * lit)})`); glow.addColorStop(1, 'rgba(246,236,211,0)');
    g.fillStyle = glow; g.fillRect(0, 0, C.W, C.H);
    const mg = g.createRadialGradient(MOON.x, MOON.y - 80, MOON.r * 0.2, MOON.x, MOON.y, MOON.r), dim = 1 - 0.28 * lit;
    mg.addColorStop(0, shade(PAL.moon, dim)); mg.addColorStop(1, shade(PAL.moonEdge, dim));
    g.fillStyle = mg; g.beginPath(); g.arc(MOON.x, MOON.y, MOON.r, 0, 2 * Math.PI); g.fill();
    if (lit > 0) {                                    // the front lights: a warm pool on her from above
      const sp = g.createRadialGradient(540, 900, 80, 540, 900, 620);
      sp.addColorStop(0, `rgba(255,206,140,${0.32 * lit})`); sp.addColorStop(1, 'rgba(255,206,140,0)');
      g.fillStyle = sp; g.fillRect(0, 200, C.W, LIP - 200);
    }
    // the stage's front face, warm from the footlights' spill just under its edge
    const sf = g.createLinearGradient(0, LIP, 0, C.H);
    sf.addColorStop(0, '#4a3640'); sf.addColorStop(0.22, '#2a2033'); sf.addColorStop(0.6, '#14101e'); sf.addColorStop(1, '#0b0912');
    g.fillStyle = sf; g.fillRect(0, LIP, C.W, C.H - LIP);
    if (lit > 0) { g.fillStyle = `rgba(110,74,58,${0.35 * lit})`; g.fillRect(0, LIP, C.W, C.H - LIP); }
    g.fillStyle = PAL.stageEdge; g.fillRect(0, LIP, C.W, 5);
    for (let i = 0; i < 9; i++) {
      const x = 60 + i * 120, y = LIP + 22, lg = g.createRadialGradient(x, y, 0, x, y, 46);
      lg.addColorStop(0, 'rgba(255,207,122,0.55)'); lg.addColorStop(1, 'rgba(255,207,122,0)');
      g.fillStyle = lg; g.fillRect(x - 46, y - 46, 92, 92);
      g.fillStyle = PAL.lamp; g.beginPath(); g.ellipse(x, y, 13, 6, 0, 0, 2 * Math.PI); g.fill();
    }
  }

  // ------------------------------------------------------------------ your friend: a rim-lit silhouette in the front row
  // A 3D head, neck and shoulders drawn as one shape with the moon's light on its edge. He watches the stage (seen from
  // behind), turns into profile to say his line (his lips move in outline), and turns back. yaw: 0 = facing you,
  // 90 = facing screen right, 180 = facing the stage. Hair is one solid volume locked to the skull.
  const FR = { x: 214, y: 1378, R: 94 };
  function friendPose(t) {
    const a = T.friendTurn, b = T.friendBack;
    const antic = Math.sin(clamp((t - (a - 0.14)) / 0.14) * Math.PI) * 4;             // a small move the other way first
    const inn = ss(a, a + 0.34, t), out = ss(b, b + 0.4, t);
    const settle = Math.sin(clamp((t - (a + 0.34)) / 0.26) * Math.PI) * 4 * (1 - out);  // overshoot, then settle
    const lightsLook = ss(T.lights, T.lights + 0.3, t) * (1 - ss(T.lights + 1.6, T.lights + 2.2, t));
    const yaw = lerp(162, 98, inn) + lerp(0, 64, out) + antic - settle;
    const pitch = lerp(13, 4, inn * (1 - out)) - 5 * lightsLook;                         // he flinches a little at the lights
    return { yaw, pitch };
  }
  function profilePts(open) {                // his profile in his own mid-plane [y, z] (× R); the jaw opens with the mouth
    const j = [0, 0.035, 0.085, 0.06][open];
    return [[0.62, 0.6], [0.66, 0.84], [0.42, 0.93], [0.2, 0.92], [0.02, 1.08], [-0.08, 1.12], [-0.14, 0.98], [-0.22, 0.97],
      [-0.27 - j * 0.4, 0.99], [-0.3 - j, 0.94], [-0.33 - j, 0.98], [-0.38 - j, 0.95], [-0.46 - j, 0.9], [-0.56 - j, 0.84],
      [-0.64 - j, 0.62], [-0.6, 0.3]];
  }
  function hull2(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function wound(g, pts) {                   // one winding for every piece, so a nonzero union never cancels
    let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    const sq = a >= 0 ? pts : pts.slice().reverse();
    g.moveTo(sq[0][0], sq[0][1]); for (let i = 1; i < sq.length; i++) g.lineTo(sq[i][0], sq[i][1]); g.closePath();
  }
  function friendShapes(t, pose) {
    const { yaw, pitch } = pose, ya = yaw * DEG, pa = pitch * DEG, sy = yaw * 0.22 * DEG;
    const { x: cx, y: cy, R } = FR;
    const sgn = Math.sign(Math.sin(ya)) || 1;
    const scr = (p) => {                      // head: yaw about the vertical, then a tilt in the picture (looking up)
      const c = Math.cos(ya), sn = Math.sin(ya);
      const x = p[0] * c + p[2] * sn, y = p[1];
      const ct = Math.cos(pa), st = Math.sin(pa) * sgn;
      return [cx + (x * ct - y * st) * R, cy - (y * ct + x * st) * R];
    };
    const shapes = [];
    const ell = (r, o) => { const pts = []; for (let i = 1; i < 16; i++) for (let j = 0; j < 32; j++) { const v = (i / 16) * Math.PI, a = (j / 32) * 2 * Math.PI; pts.push(scr([o[0] + Math.sin(v) * Math.sin(a) * r[0], o[1] + Math.cos(v) * r[1], o[2] + Math.sin(v) * Math.cos(a) * r[2]])); } return hull2(pts); };
    shapes.push(ell([0.78, 1.0, 0.9], [0, 0, 0]));
    shapes.push(ell([0.85, 0.99, 0.97], [0, 0.13, -0.08]));                     // the hair's volume, up and back
    shapes.push(ell([0.5, 0.36, 0.5], [0.05, 0.82, -0.12]));                    // a tuft of hair on the crown
    const prof = profilePts(mouthAt(t));
    for (const sx of [-0.14, 0.14]) shapes.push(prof.map(([y, z]) => scr([sx, y, z])));
    for (let i = 0; i < prof.length; i++) { const j = (i + 1) % prof.length; shapes.push([scr([-0.14, ...prof[i]]), scr([-0.14, ...prof[j]]), scr([0.14, ...prof[j]]), scr([0.14, ...prof[i]])]); }
    for (const s of [-1, 1]) shapes.push(ell([0.07, 0.2, 0.14], [s * 0.76, -0.02, -0.06]));
    // neck, and shoulders that slope and round off (the body turns about a fifth as much as the head)
    const bx = (x, z) => { const c = Math.cos(sy), sn = Math.sin(sy); return x * c + z * sn; };
    const neck = []; for (let j = 0; j < 24; j++) { const a = (j / 24) * 2 * Math.PI; neck.push([cx + bx(Math.sin(a) * 0.4, Math.cos(a) * 0.4) * R, cy + 0.55 * R]); neck.push([cx + bx(Math.sin(a) * 0.46, Math.cos(a) * 0.46) * R, cy + 1.4 * R]); }
    shapes.push(hull2(neck));
    const half = 2.45, sh = [];
    for (let i = 0; i <= 32; i++) {          // the shoulder line: a gentle slope from the neck that rounds over each shoulder
      const u = i / 32, x = lerp(-half, half, u), q = Math.abs(x) / half;
      const y = 1.2 + 0.34 * q * q + 0.55 * Math.pow(Math.max(0, q - 0.78) / 0.22, 2);
      sh.push([cx + bx(x * (1 - 0.06 * Math.pow(Math.max(0, q - 0.78) / 0.22, 2)), 0) * R, cy + y * R]);
    }
    sh.push([cx + bx(half, 0) * R + 10, C.H + 40], [cx + bx(-half, 0) * R - 10, C.H + 40]);
    shapes.push(sh);
    return shapes;
  }
  function drawFriend(g, t, o = {}) {
    const shapes = friendShapes(t, o.pose || friendPose(t)), lit = o.lit ?? 0;
    const path = (dx, dy) => { g.beginPath(); for (const sh of shapes) wound(g, sh.map(([x, y]) => [x + dx, y + dy])); };
    path(3.6, -4.4); g.fillStyle = `rgba(250,238,210,${0.95 * (1 - 0.45 * lit)})`; g.fill('nonzero');
    path(0, 0); g.fillStyle = lit > 0 ? `rgb(${Math.round(7 + 30 * lit)},${Math.round(6 + 22 * lit)},${Math.round(12 + 26 * lit)})` : PAL.shadow; g.fill('nonzero');
  }
  const SYL = [[0.00, 3], [0.17, 1], [0.32, 2], [0.47, 1], [0.62, 2], [0.80, 1], [0.95, 0]];
  function mouthAt(t) {                      // four shapes, per syllable of "Loser buys biryani", spread over his line
    const a = T.friendSay, b = PE('f01'), u = (t - a) / Math.max(0.6, b - a);
    if (u < 0 || u > 1) return 0;
    let s = 0; for (const [p, m] of SYL) if (u >= p) s = m; return s;
  }

  // ------------------------------------------------------------------ the thief, hidden once (lit hall only)
  function drawThief(g, x, y, s, a) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#5d6168'; g.beginPath(); g.moveTo(-26, 150); g.quadraticCurveTo(-30, 70, -18, 52); g.lineTo(18, 52); g.quadraticCurveTo(30, 70, 26, 150); g.closePath(); g.fill();   // his shirt
    g.fillStyle = '#9a6a48'; g.beginPath(); g.ellipse(0, 26, 17, 21, 0, 0, 2 * Math.PI); g.fill();                     // his head
    g.fillStyle = '#7b1e2e'; g.beginPath(); g.ellipse(0, 12, 18.5, 11, 0, Math.PI, 2 * Math.PI); g.fill();            // the maroon cap
    g.fillStyle = '#5c1522'; g.beginPath(); g.ellipse(-14, 13, 14, 4.2, -0.08, 0, 2 * Math.PI); g.fill();             // its brim
    g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(7, 32, 1.8, 0, 2 * Math.PI); g.fill();                              // the mole
    g.fillStyle = '#9a6a48'; g.beginPath(); g.ellipse(-12, 84, 7, 6, 0, 0, 2 * Math.PI); g.fill();                    // his hand
    g.fillStyle = 'rgba(220,230,235,0.75)'; g.fillRect(-19, 68, 13, 17); g.fillStyle = '#8a5a2e'; g.fillRect(-18, 73, 11, 11);   // a glass of chai
    g.restore();
  }

  // ------------------------------------------------------------------ the pick's icons: her seen from above, with an arrow
  const INK = '#241d45';
  function drawIcon(g, x, y, dir, a, o = {}) {
    if (a <= 0) return;
    const r = 62 * (o.s ?? 1);
    g.save(); g.globalAlpha = a; g.translate(x, y);
    const ink = o.light ? PAL.ink : INK;
    g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, r * 0.62, 0, 2 * Math.PI); g.stroke();
    g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-6, -4); g.lineTo(-r * 0.58, -r * 0.18); g.stroke();
    g.beginPath(); g.moveTo(6, -4); g.lineTo(r * 0.3, -r * 0.42); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.arc(0, 0, 12, 0, 2 * Math.PI); g.fill(); g.beginPath(); g.arc(0, 13, 6, 0, 2 * Math.PI); g.fill();
    const col = o.hi ? (o.light ? '#ff5a6e' : PAL.red) : ink;
    g.strokeStyle = col; g.lineWidth = o.hi ? 11 : 9;
    const a0 = -0.35 * Math.PI, a1 = a0 + dir * 1.55 * Math.PI;
    g.beginPath(); g.arc(0, 0, r, a0, a1, dir < 0); g.stroke();
    const ax = Math.cos(a1) * r, ay = Math.sin(a1) * r, tx = -Math.sin(a1) * dir, ty = Math.cos(a1) * dir;
    g.fillStyle = col; g.beginPath();
    g.moveTo(ax + tx * 22, ay + ty * 22); g.lineTo(ax - ty * 16 - tx * 4, ay + tx * 16 - ty * 4); g.lineTo(ax + ty * 16 - tx * 4, ay - tx * 16 - ty * 4); g.closePath(); g.fill();
    g.restore();
  }
  function label(g, text, x, y, size, a, col = PAL.ink, weight = 700) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; K.font(g, size, weight, 'condensed'); g.textAlign = 'center'; g.fillStyle = col; g.fillText(text, x, y); g.restore();
  }
  function labelR(g, text, x, y, size, a, col = PAL.ink) {            // right-aligned (its right edge at x)
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; K.font(g, size, 700, 'condensed'); g.textAlign = 'right'; g.fillStyle = col; g.fillText(text, x, y); g.restore();
  }
  // the lit dancer drawn whole on a canvas of its own, then laid down faded (or tinted), so no part shows through another
  const OFF = (() => { const c = document.createElement('canvas'); c.width = C.W; c.height = C.H; return c.getContext('2d'); })();
  function litFaded(g, o, a, tint) {
    if (a <= 0) return;
    OFF.setTransform(1, 0, 0, 1, 0, 0); OFF.globalAlpha = 1; OFF.globalCompositeOperation = 'source-over'; OFF.clearRect(0, 0, C.W, C.H);
    D.draw(OFF, { ...o, mode: 'lit' });
    if (tint) { OFF.globalCompositeOperation = 'source-atop'; OFF.fillStyle = tint; OFF.fillRect(0, 0, C.W, C.H); OFF.globalCompositeOperation = 'source-over'; }
    g.save(); g.globalAlpha = a; g.drawImage(OFF.canvas, 0, 0); g.restore();
  }
  const GUESS_TINT = 'rgba(60,105,200,0.42)';                         // your brain's guess: a cool, imagined version of her
  function knockout(g, text, x, y, size, a, dark = '#120f24', light = PAL.ink) {
    label(g, text, x, y, size, a, light);
    g.save(); g.beginPath(); g.arc(MOON.x, MOON.y, MOON.r, 0, 2 * Math.PI); g.clip(); label(g, text, x, y, size, a, dark); g.restore();
  }
  // a word that rises into place and leaves (one label at a time)
  function title(g, text, x, y, size, t, tin, tout, col = INK, edge = null) {
    const a = ss(tin, tin + 0.18, t) * (1 - ss(tout, tout + 0.2, t)); if (a <= 0) return;
    const dy = 26 * (1 - eo(tin, tin + 0.3, t));
    if (edge) {                               // a plate of the ground's colour behind the words, so no line runs through them
      g.save(); g.globalAlpha = a; K.font(g, size, 700, 'condensed');
      const w = g.measureText(text).width, cap = size * 0.72, pad = size * 0.14;
      g.fillStyle = edge; g.fillRect(x - w / 2 - pad, y + dy - cap - pad, w + 2 * pad, cap + 2 * pad); g.restore();
    }
    label(g, text, x, y + dy, size, a, col);
  }

  // ------------------------------------------------------------------ the eye: big, simple, looking down (1) or up (-1)
  function drawEye(g, x, y, w, look, a, o = {}) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.translate(x, y);
    const h = w * 0.42, col = o.col || INK;
    const lids = () => { g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(0, -h * 1.25, w / 2, 0); g.quadraticCurveTo(0, h * 1.25, -w / 2, 0); g.closePath(); };
    g.fillStyle = '#fbf6ea'; lids(); g.fill();
    g.save(); lids(); g.clip();
    const iy = look * h * 0.42, ir = h * 0.62;
    g.fillStyle = o.iris || '#2f5d8a'; g.beginPath(); g.arc(0, iy, ir, 0, 2 * Math.PI); g.fill();
    g.fillStyle = '#0d0b14'; g.beginPath(); g.arc(0, iy, ir * 0.48, 0, 2 * Math.PI); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-ir * 0.28, iy - ir * 0.3, ir * 0.16, 0, 2 * Math.PI); g.fill();
    g.restore();
    g.strokeStyle = col; g.lineWidth = w * 0.05; g.lineJoin = 'round'; g.lineCap = 'round'; lids(); g.stroke();
    for (let i = -2; i <= 2; i++) { const u = 0.5 + i * 0.17, px = lerp(-w / 2, w / 2, u), py = -h * 1.25 * 2 * u * (1 - u) * 0.98; g.beginPath(); g.moveTo(px, py); g.lineTo(px + i * w * 0.02, py - w * 0.09); g.stroke(); }
    g.restore();
  }
  function sightLine(g, x0, y0, x1, y1, a, t, col = INK) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a * 0.8; g.strokeStyle = col; g.lineWidth = 6; g.lineCap = 'round';
    g.setLineDash([2, 18]); g.lineDashOffset = -t * 60;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore();
  }

  // ------------------------------------------------------------------ 1 · the front row: the silhouette, the bet, the pick
  scene({
    name: 'front', from: 'hook', to: 'lights',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g);
      drawHall(g, { lit: 0 });
      D.draw(g, { ...FRONT, theta: D.turn(t), mode: 'shadow', color: PAL.shadow });
      drawFriend(g, t);
      const qa = 1 - ss(2.6, 3.2, t);
      if (qa > 0) { knockout(g, 'WHICH WAY IS', 540, 392, 112, qa); knockout(g, 'SHE SPINNING?', 540, 494, 112, qa); }
      const la = ss(T.friendSay, T.friendSay + 0.15, t) * (1 - ss(T.friendBack + 1.0, T.friendBack + 1.4, t));
      if (la > 0) { label(g, 'LOSER BUYS', 640, 1420, 66, la); label(g, 'BIRYANI', 640, 1484, 66, la, PAL.gold); }
      const ia = ss(T.icons, T.icons + 0.25, t);
      if (ia > 0) {
        drawIcon(g, 214, 1025, 1, ia); drawIcon(g, 850, 1025, -1, ia);
        label(g, 'CLOCKWISE', 214, 1128, 40, ia, INK); labelR(g, 'ANTICLOCKWISE', 944, 1128, 40, ia, INK);
        const left = 1 - clamp((t - (T.icons + 0.4)) / (T.pickEnd - T.icons - 0.4));
        g.globalAlpha = ia; g.fillStyle = PAL.ink; const w = 640 * left; if (w > 1) { K.rrect(g, 540 - w / 2, 300, w, 10, 5); g.fill(); } g.globalAlpha = 1;
      }
    },
  });

  // ------------------------------------------------------------------ 2 · the lights: the answer
  scene({
    name: 'lights', from: 'lights', to: 'why',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g);
      const on = ss(T.lights, T.lights + 0.14, t) * (1 - ss(T.why - 0.4, T.why - 0.05, t));   // on with a clunk; down before the why
      drawHall(g, { lit: on });
      D.draw(g, { ...FRONT, theta: D.turn(t), mode: 'shadow', color: PAL.shadow });
      litFaded(g, { ...FRONT, theta: D.turn(t), ring: { r: 37, y: 113, dir: 1, alpha: ss(T.ring, T.ring + 0.3, t), w: 1.7, head: 6.5 } }, on);
      drawFriend(g, t, { lit: on });
      drawThief(g, 905, 1296, 1.0, on * (1 - ss(T.why - 0.3, T.why, t)));
      // the pick's icons: anticlockwise lights up; clockwise dims; the cost under it
      const hi = ss(T.ring, T.ring + 0.25, t), fade = 1 - ss(T.why - 0.25, T.why, t);
      drawIcon(g, 214, 1025, 1, fade * (1 - 0.65 * hi));
      drawIcon(g, 850, 1025, -1, fade, { hi: hi > 0.5, s: 1 + 0.12 * hi });
      label(g, 'CLOCKWISE', 214, 1128, 40, fade * (1 - 0.65 * hi), INK);
      labelR(g, 'ANTICLOCKWISE', 944, 1128, 40, fade, hi > 0.5 ? PAL.red : INK);
      // the bet's punchline, where its setup was: on the dark stage front
      const ca = ss(T.cost, T.cost + 0.2, t) * fade;
      if (ca > 0) { label(g, 'SAW CLOCKWISE?', 640, 1404, 54, ca); label(g, "BIRYANI'S ON YOU", 640, 1476, 66, ca, PAL.gold); }
    },
  });

  // ------------------------------------------------------------------ 3 · the why: one silhouette, your brain's guess, your seat
  // Her silhouette alone on the moon's cream; an eye above (your brain's guess) colours it in as a dancer seen from above,
  // turning clockwise; the real her, seen from below, steps out beside it with an eye below (your seat); both drain to
  // black and lock into one shape: the same silhouette.
  const BIG = { cx: 540, cy: 1296, k: 5.15, yc: 0 };          // her dupatta's tip (77 cm out) stays inside x 950 at the push's end          // the push-in on her silhouette
  const MID = { cx: 540, cy: 1350, k: 4.6, yc: 0 };           // room for the eye above, and the words below her hem
  const L2 = { cx: 290, cy: 1262, k: 3.1, yc: 0 }, R2 = { cx: 708, cy: 1262, k: 3.1, yc: 0 };
  const LOCK = { cx: 540, cy: 1275, k: 3.85, yc: 0 };
  const lerpCam = (A, B, u) => ({ cx: lerp(A.cx, B.cx, u), cy: lerp(A.cy, B.cy, u), k: lerp(A.k, B.k, u), yc: 0 });
  // into the why: the moon grows until its cream fills the frame (the hall slides away under it)
  function drawWhyGround(g, t) {
    const into = eo(T.why, T.why + 0.75, t);
    g.fillStyle = PAL.cream; g.fillRect(0, 0, C.W, C.H);
    if (into < 1) {
      const sc = lerp(1, 2.9, into);
      g.save(); g.translate(MOON.x, MOON.y); g.scale(sc, sc); g.translate(-MOON.x, -MOON.y); drawHall(g, { lit: 0 }); g.restore();
    }
    const vg = g.createRadialGradient(540, 860, 300, 540, 860, 1200); vg.addColorStop(0, 'rgba(255,250,236,0.6)'); vg.addColorStop(1, 'rgba(200,180,140,0.25)');
    g.save(); g.globalAlpha = into; g.fillStyle = vg; g.fillRect(0, 0, C.W, C.H); g.restore();
    return into;
  }
  scene({
    name: 'why', from: 'why', to: 'balcony',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g);
      const th = D.turn(t);
      const into = drawWhyGround(g, t);
      const toMid = eo(T.eyeUp - 0.3, T.eyeUp + 0.4, t), split = eo(T.split - 0.05, T.split + 0.75, t), lock = eo(T.drain + 0.15, T.lock + 0.05, t);
      const push = { ...BIG, k: BIG.k + 0.15 * ss(T.why + 0.7, T.eyeUp - 0.3, t), cy: BIG.cy + 8 * ss(T.why + 0.7, T.eyeUp - 0.3, t) };   // a slow push-in while the line runs
      const camA = lerpCam(lerpCam(FRONT, push, into), MID, toMid);
      const guessCam = lock > 0 ? lerpCam(L2, LOCK, lock) : lerpCam(camA, L2, split);
      const seatCam = lock > 0 ? lerpCam(R2, LOCK, lock) : lerpCam(camA, R2, split);
      const fill = ss(T.fillGuess - 0.05, T.fillGuess + 0.45, t);                 // her silhouette colours in as the guess
      const drain = ss(T.drain, T.drain + 0.35, t);                                // both drain back to black
      // the eyes and their sight lines
      const eyeA = ss(T.eyeUp - 0.1, T.eyeUp + 0.25, t) * (1 - ss(T.lock + 0.6, T.lock + 0.9, t));
      const ex = lerp(540, 290, split), ey = lerp(432, 348, split), ew = lerp(250, 180, split);
      drawEye(g, ex, ey, ew, 1, eyeA);
      sightLine(g, ex, ey + ew * 0.3, guessCam.cx, guessCam.cy - 178 * guessCam.k, eyeA * (1 - drain), t);
      const seatA = ss(T.seat - 0.1, T.seat + 0.25, t) * (1 - ss(T.drain, T.drain + 0.3, t));
      drawEye(g, 708, 1478, 180, -1, seatA, { iris: '#7a4a24' });
      // the seat's line runs up to her in two pieces, around YOUR SEAT (never through it)
      if (split < 0.98) sightLine(g, 708, 1478 - 180 * 0.3, seatCam.cx, seatCam.cy - 30, seatA * (1 - drain), t);
      else { sightLine(g, 708, 1478 - 180 * 0.3, 708, 1408, seatA * (1 - drain), t); sightLine(g, 708, 1298, seatCam.cx, seatCam.cy - 30, seatA * (1 - drain), t); }
      // the real her, seen from below (your seat), stepping out to the right
      const seatIn = ss(T.split + 0.15, T.split + 0.6, t);
      if (seatIn > 0) {
        g.save(); g.globalAlpha = seatIn;
        D.draw(g, { ...seatCam, theta: th, phi: -15 * DEG, mode: 'shadow', color: PAL.shadow });
        g.restore();
        if (drain < 1) litFaded(g, { ...seatCam, theta: th, phi: -15 * DEG, ring: { r: 37, y: 113, dir: 1, w: 1.9, head: 7 } }, seatIn * (1 - drain));
      }
      // her silhouette, coloured in as your brain's guess: her mirror twin, turning clockwise, seen from above
      D.draw(g, { ...guessCam, theta: th, phi: -15 * DEG, mode: 'shadow', color: PAL.shadow });
      if (fill > 0 && drain < 1) litFaded(g, { ...guessCam, theta: -th, phi: 15 * DEG, twin: true, ring: { r: 37, y: 113, dir: -1, w: 1.9, head: 7, alpha: ss(T.fillGuess + 0.3, T.fillGuess + 0.6, t) } }, fill * (1 - drain), GUESS_TINT);
      // the lock: a pulse round the one silhouette
      const pulse = clamp((t - T.lock) / 0.6);
      if (pulse > 0 && pulse < 1) { g.save(); g.globalAlpha = (1 - pulse) * 0.7; g.strokeStyle = PAL.red; g.lineWidth = 10 * (1 - pulse) + 2; g.beginPath(); g.ellipse(540, 915, 300 + 80 * pulse, 420 + 40 * pulse, 0, 0, 2 * Math.PI); g.stroke(); g.restore(); }   // inside the safe box, clear of the words
      // one label at a time
      title(g, 'NO FRONT.', 540, 1452, 92, t, T.noFront - 0.05, T.eyeUp - 0.2);
      title(g, 'NO BACK.', 540, 1530, 92, t, T.noBack - 0.05, T.eyeUp - 0.2);
      // "never shows which way it turns": the pick's two arrows come back beside her, neither one lit
      const both = ss(T.never - 0.05, T.never + 0.25, t) * (1 - ss(T.eyeUp - 0.35, T.eyeUp - 0.1, t));
      drawIcon(g, 196, 1120, 1, both, { s: 0.85 }); drawIcon(g, 884, 1120, -1, both, { s: 0.85 });
      title(g, "YOUR BRAIN'S GUESS", 540, 338, 86, t, T.eyeUp + 0.1, T.below - 0.15);
      title(g, 'MOST THINGS SIT', 540, 1462, 78, t, T.below - 0.05, T.split - 0.1);
      title(g, 'BELOW OUR EYES', 540, 1532, 78, t, T.below + 0.05, T.split - 0.1);
      title(g, 'YOUR SEAT', 708, 1385, 92, t, T.seat + 0.05, T.drain);
      title(g, 'SAME SILHOUETTE', 540, 1486, 100, t, T.lock - 0.05, T.rise + 0.2, PAL.red);
    },
  });

  // ------------------------------------------------------------------ 4 · the balcony: the same silhouette, seen from above
  // The camera rises with her lit: from 15 deg below to 20 deg above, and the hall appears below it. On "looking down"
  // the stage lights go down: her silhouette keeps turning, seen from above now. ↺ lights only after a full turn.
  const BAL = { cx: 540, cy: 1000, k: 2.3, yc: 0 };
  function drawBalcony(g, a, dark, crowdA = 1) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a;
    g.fillStyle = '#0f0c1f'; g.fillRect(-C.W, -C.H, 3 * C.W, 3 * C.H);
    const mg = g.createRadialGradient(540, 560, 60, 540, 560, 470); mg.addColorStop(0, '#f6ecd3'); mg.addColorStop(1, '#e8d8b2');
    g.fillStyle = mg; g.beginPath(); g.arc(540, 560, 470, 0, 2 * Math.PI); g.fill();
    g.fillStyle = '#e4d4ad'; g.beginPath(); g.moveTo(150, 930); g.lineTo(930, 930); g.lineTo(1060, 1130); g.lineTo(20, 1130); g.closePath(); g.fill();
    g.fillStyle = '#2a2240'; g.fillRect(20, 1130, 1040, 30);
    g.globalAlpha = a * crowdA;
    for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) {      // the stalls below, seen from above and behind
      const y = 1196 + r * 74, x = 84 + i * 114 + (r % 2) * 50, s = 0.95 + r * 0.17;
      g.fillStyle = '#2d2647'; g.beginPath(); g.ellipse(x, y + 30 * s, 44 * s, 19 * s, 0, 0, 2 * Math.PI); g.fill();     // shoulders
      g.fillStyle = '#16111f'; g.beginPath(); g.ellipse(x, y, 21 * s, 23 * s, 0, 0, 2 * Math.PI); g.fill();               // hair
      g.fillStyle = '#3a2c3a'; g.beginPath(); g.ellipse(x - 8 * s, y - 8 * s, 7 * s, 5 * s, -0.5, 0, 2 * Math.PI); g.fill();   // the stage light on the hair
    }
    if (dark > 0) { g.globalAlpha = a * 0.5 * dark; g.fillStyle = '#05040a'; g.fillRect(-C.W, 1160, 3 * C.W, 2 * C.H); }
    g.restore();
  }
  // the balcony itself, in the foreground: its parapet and the row of heads you're sitting among, in silhouette with the
  // stage's light on their top edges. It rises into place as the camera pulls back (it's nearer, so it moves more).
  const BHEADS = [
    { x: 70, y: 1700, r: 74, kind: 'short' }, { x: 248, y: 1676, r: 66, kind: 'bun' }, { x: 430, y: 1712, r: 80, kind: 'flat' },
    { x: 612, y: 1690, r: 70, kind: 'braid' }, { x: 790, y: 1724, r: 58, kind: 'kid' }, { x: 962, y: 1684, r: 76, kind: 'dupatta' },
  ];
  function headShape(g, h, dy) {
    const { x, r, kind } = h, y = h.y + dy;
    g.moveTo(x + r * 2.1, C.H + 50); g.lineTo(x + r * 2.1, y + r * 1.7); g.quadraticCurveTo(x + r * 1.9, y + r * 1.15, x + r * 0.6, y + r * 1.05);
    g.lineTo(x + r * 0.42, y + r * 0.7); g.lineTo(x - r * 0.42, y + r * 0.7); g.lineTo(x - r * 0.6, y + r * 1.05);
    g.quadraticCurveTo(x - r * 1.9, y + r * 1.15, x - r * 2.1, y + r * 1.7); g.lineTo(x - r * 2.1, C.H + 50); g.closePath();
    g.moveTo(x + r * 0.82, y); g.ellipse(x, y, r * 0.82, r, 0, 0, 2 * Math.PI);
    if (kind === 'bun') { g.moveTo(x + r * 0.36, y - r * 0.92); g.arc(x, y - r * 0.92, r * 0.36, 0, 2 * Math.PI); }
    if (kind === 'flat') { g.moveTo(x - r * 0.86, y - r * 0.38); g.quadraticCurveTo(x, y - r * 1.32, x + r * 0.86, y - r * 0.38); g.closePath(); }
    if (kind === 'braid') { g.moveTo(x + r * 0.2, y + r * 0.5); g.quadraticCurveTo(x + r * 0.45, y + r * 1.4, x + r * 0.1, y + r * 2.1); g.lineTo(x - r * 0.15, y + r * 2.0); g.quadraticCurveTo(x + r * 0.15, y + r * 1.3, x - r * 0.1, y + r * 0.5); g.closePath(); }
    if (kind === 'dupatta') { g.moveTo(x - r * 0.95, y + r * 0.2); g.quadraticCurveTo(x - r * 1.05, y - r * 1.25, x, y - r * 1.12); g.quadraticCurveTo(x + r * 1.05, y - r * 1.25, x + r * 0.95, y + r * 0.2); g.lineTo(x + r * 1.5, y + r * 1.4); g.lineTo(x - r * 1.5, y + r * 1.4); g.closePath(); }
  }
  function drawBalconyFront(g, dy, dark) {
    // the parapet: a dark rail with the stage's warm light along its top edge
    const ry = 1492 + dy;
    g.fillStyle = '#2a1d1a'; g.fillRect(0, ry, C.W, C.H - ry + 50);
    g.fillStyle = dark ? '#5d4433' : '#7a5a42'; g.fillRect(0, ry, C.W, 7);
    g.fillStyle = '#1c1312'; for (let x = 30; x < C.W; x += 90) g.fillRect(x, ry + 14, 10, 54);       // its balusters
    // the row of heads in front of you, then the light on their top edges
    g.beginPath(); for (const h of BHEADS) headShape(g, h, dy - 3); g.fillStyle = 'rgba(246,236,211,0.55)'; g.fill('nonzero');
    g.beginPath(); for (const h of BHEADS) headShape(g, h, dy); g.fillStyle = '#07060c'; g.fill('nonzero');
  }
  scene({
    name: 'balcony', from: 'balcony', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g);
      const th = D.turn(t);
      const litIn = ss(T.rise, T.rise + 0.35, t), rise = eo(T.rise + 0.1, T.rise + 1.7, t), dark = ss(T.down - 0.05, T.down + 0.2, t);
      const pull = eo(T.rise, T.rise + 1.7, t), zoom = lerp(1.8, 1, pull), crowdA = ss(0.3, 0.75, pull);
      g.fillStyle = PAL.cream; g.fillRect(0, 0, C.W, C.H);
      g.save(); g.translate(540, 1000); g.scale(zoom, zoom); g.translate(-540, -1000); drawBalcony(g, 1, dark, crowdA); g.restore();
      const cam = lerpCam(LOCK, BAL, rise), phi = lerp(-15, 20, rise) * DEG;
      D.draw(g, { ...cam, theta: th, phi, mode: 'shadow', color: PAL.shadow });
      const lit = litIn * (1 - dark);
      litFaded(g, { ...cam, theta: th, phi }, lit);
      drawBalconyFront(g, 620 * (1 - pull), dark > 0.5);
      title(g, 'FROM THE BALCONY', 540, 338, 84, t, T.rise + 0.45, 999, INK, null);
      // SAME SILHOUETTE stays on as the camera starts to rise, then leaves
      label(g, 'SAME SILHOUETTE', 540, 1486, 100, 1 - ss(T.rise - 0.05, T.rise + 0.25, t), PAL.red);
      // the pick's icons come back; anticlockwise lights after one full turn as a silhouette from up here
      const back = ss(T.down + 0.2, T.down + 0.6, t), hi = ss(T.down + 2.0, T.down + 2.25, t);
      drawIcon(g, 214, 1330, 1, back * (1 - 0.6 * hi), { light: true });
      drawIcon(g, 850, 1330, -1, back, { light: true, hi: hi > 0.5, s: 1 + 0.12 * hi });
      label(g, 'CLOCKWISE', 214, 1442, 44, back * (1 - 0.6 * hi));
      label(g, 'ANTICLOCKWISE', 818, 1442, 44, back, hi > 0.5 ? '#ff5a6e' : PAL.ink);
    },
  });

  U.endcard();
  C.start();
})();
