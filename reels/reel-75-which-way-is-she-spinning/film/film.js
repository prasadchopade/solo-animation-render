// Reel 75 · Which Way Is She Spinning?
// The film is a pure function of t (engine/core.js): no timers, no Math.random, nothing kept between frames.
// The dancer is film/dancer.js: a 3D model drawn orthographically, as a shadow or lit.
(() => {
  const { put, scene, canvas, clamp, lerp, ease } = C;
  const K = window.KIT, U = window.UI, D = window.DANCER;
  const { clear } = K;
  const DEG = Math.PI / 180;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn', '400 30px Bahn'];

  // ------------------------------------------------------------------ the clock (seconds; set from the placed voice later)
  const T = {
    friendTurn: 3.25, friendSay: 3.6, friendBack: 5.05,
    icons: 9.2, pickEnd: 12.6,
    lights: 13.15,
  };
  const ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

  // ------------------------------------------------------------------ the hall from the front row
  const LIP = 1310;                       // the stage's edge on screen (the floor she stands on)
  const MOON = { x: 540, y: 860, r: 520 };
  const FRONT = { cx: 540, cy: LIP, k: 4.05, yc: 0, phi: -15 * DEG };
  const PAL = {
    wall: '#120f24', wallHi: '#1d1838', moon: '#f6ecd3', moonEdge: '#eadbb8', shadow: '#07060c',
    stage: '#0b0a13', stageEdge: '#2c2440', lamp: '#ffcf7a',
    hair: '#141019', skin: '#9c6b49', skinLit: '#c48a5e', shirt: '#2c4766', shirtLit: '#3f6390', rim: '#f6ecd3',
    ink: '#ece8e1', gold: '#e2ab3e',
  };

  function drawHall(g, o = {}) {
    const lit = o.lit ?? 0;             // 0: only the moon; 1: the stage lights on
    // the back wall, with the moon's glow on it
    g.fillStyle = PAL.wall; g.fillRect(0, 0, C.W, C.H);
    const glow = g.createRadialGradient(MOON.x, MOON.y, MOON.r * 0.9, MOON.x, MOON.y, MOON.r * 1.5);
    glow.addColorStop(0, `rgba(246,236,211,${0.22 * (1 - 0.7 * lit)})`); glow.addColorStop(1, 'rgba(246,236,211,0)');
    g.fillStyle = glow; g.fillRect(0, 0, C.W, C.H);
    // the moon: a flat disc, a touch warmer at its rim
    const mg = g.createRadialGradient(MOON.x, MOON.y - 80, MOON.r * 0.2, MOON.x, MOON.y, MOON.r);
    const dim = 1 - 0.62 * lit;
    mg.addColorStop(0, shade(PAL.moon, dim)); mg.addColorStop(1, shade(PAL.moonEdge, dim));
    g.fillStyle = mg; g.beginPath(); g.arc(MOON.x, MOON.y, MOON.r, 0, 2 * Math.PI); g.fill();
    // the stage's front face, below its edge, and its footlights
    g.fillStyle = PAL.stage; g.fillRect(0, LIP, C.W, C.H - LIP);
    g.fillStyle = PAL.stageEdge; g.fillRect(0, LIP, C.W, 5);
    for (let i = 0; i < 9; i++) {
      const x = 60 + i * 120, y = LIP + 22;
      const lg = g.createRadialGradient(x, y, 0, x, y, 46);
      lg.addColorStop(0, 'rgba(255,207,122,0.55)'); lg.addColorStop(1, 'rgba(255,207,122,0)');
      g.fillStyle = lg; g.fillRect(x - 46, y - 46, 92, 92);
      g.fillStyle = PAL.lamp; g.beginPath(); g.ellipse(x, y, 13, 6, 0, 0, 2 * Math.PI); g.fill();
    }
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
    return `rgb(${Math.round(r * k)},${Math.round(gg * k)},${Math.round(b * k)})`;
  }

  // ------------------------------------------------------------------ your friend: a rim-lit silhouette in the front row
  // A 3D head, neck and shoulders drawn as one black shape with the moon's light on its edge. He watches the stage
  // (seen from behind), turns into profile to say his line (his lips move in outline), and turns back.
  // yaw: 0 = facing you, 90 = facing screen right, 180 = facing the stage. Hair is one solid volume locked to the skull.
  const FR = { x: 236, y: 1452, R: 96 };
  function friendPose(t) {
    const a = T.friendTurn, b = T.friendBack;
    const antic = Math.sin(clamp((t - (a - 0.14)) / 0.14) * Math.PI) * 4;             // a small move the other way first
    const inn = ss(a, a + 0.34, t), out = ss(b, b + 0.4, t);
    const settle = Math.sin(clamp((t - (a + 0.34)) / 0.26) * Math.PI) * 4 * (1 - out);  // overshoot, then settle
    const yaw = lerp(162, 98, inn) + lerp(0, 64, out) + antic - settle;
    const pitch = lerp(13, 4, inn * (1 - out));                                         // looking up at her; level to talk
    return { yaw, pitch };
  }
  // his profile in his own mid-plane [y, z] (× R): forehead, nose, lips, chin; the jaw opens with the mouth shape
  function profilePts(open) {
    const j = [0, 0.035, 0.085, 0.06][open];
    return [[0.62, 0.6], [0.66, 0.84], [0.42, 0.93], [0.2, 0.92], [0.02, 1.08], [-0.08, 1.12], [-0.14, 0.98], [-0.22, 0.97],
      [-0.27 - j * 0.4, 0.99], [-0.3 - j, 0.94], [-0.33 - j, 0.98], [-0.38 - j, 0.95], [-0.46 - j, 0.9], [-0.56 - j, 0.84],
      [-0.64 - j, 0.62], [-0.6, 0.3]];
  }
  function friendShapes(t, pose) {
    const { yaw, pitch } = pose, ya = yaw * DEG, pa = pitch * DEG, sy = yaw * 0.22 * DEG;
    const { x: cx, y: cy, R } = FR;
    const rotH = (p) => {                    // head: yaw, then pitch (tilt back to look up)
      let [x, y, z] = p;
      const c = Math.cos(ya), sn = Math.sin(ya);
      [x, z] = [x * c + z * sn, -x * sn + z * c];
      const cp = Math.cos(pa), sp = Math.sin(pa);
      [y, z] = [y * cp + z * sp * 0 - 0, z];                                                // (pitch shown by the profile's tilt below)
      return [x, y, z];
    };
    const tilt = (q) => { const c = Math.cos(pa), sn = Math.sin(pa); return [q[0] * c - q[1] * sn * Math.sign(Math.sin(ya) || 1), q[1] * c + q[0] * sn * Math.sign(Math.sin(ya) || 1)]; };
    const scr = (p) => { const q = tilt(rotH(p)); return [cx + q[0] * R, cy - q[1] * R]; };
    const shapes = [];
    // skull and hair: hulls of their points
    const ell = (r, o) => { const pts = []; for (let i = 1; i < 16; i++) for (let j = 0; j < 32; j++) { const v = (i / 16) * Math.PI, a = (j / 32) * 2 * Math.PI; pts.push(scr([o[0] + Math.sin(v) * Math.sin(a) * r[0], o[1] + Math.cos(v) * r[1], o[2] + Math.sin(v) * Math.cos(a) * r[2]])); } return hull2(pts); };
    shapes.push(ell([0.78, 1.0, 0.9], [0, 0, 0]));
    shapes.push(ell([0.84, 0.98, 0.96], [0, 0.12, -0.08]));                     // the hair's volume, up and back
    // the profile slab (his face in outline), ± a little either side of his mid-plane
    const prof = profilePts(mouthAt(t));
    for (const sx of [-0.14, 0.14]) shapes.push(prof.map(([y, z]) => scr([sx, y, z])));
    for (let i = 0; i < prof.length; i++) { const j = (i + 1) % prof.length; shapes.push([scr([-0.14, ...prof[i]]), scr([-0.14, ...prof[j]]), scr([0.14, ...prof[j]]), scr([0.14, ...prof[i]])]); }
    // ears
    for (const s of [-1, 1]) shapes.push(ell([0.07, 0.2, 0.14], [s * 0.76, -0.02, -0.06]));
    // neck and shoulders (the body turns about a fifth as much as the head)
    const rb = (p) => { const c = Math.cos(sy), sn = Math.sin(sy); return [cx + (p[0] * c + p[2] * sn) * R, cy - p[1] * R]; };
    const neck = []; for (let j = 0; j < 24; j++) { const a = (j / 24) * 2 * Math.PI; neck.push(rb([Math.sin(a) * 0.4, -0.55, Math.cos(a) * 0.4])); neck.push(rb([Math.sin(a) * 0.46, -1.35, Math.cos(a) * 0.46])); }
    shapes.push(hull2(neck));
    const body = []; for (let j = 0; j < 40; j++) { const a = (j / 40) * 2 * Math.PI; body.push(rb([Math.sin(a) * 1.05, -1.25, Math.cos(a) * 0.62])); body.push(rb([Math.sin(a) * 2.35, -1.75, Math.cos(a) * 1.1])); body.push(rb([Math.sin(a) * 2.5, -4.2, Math.cos(a) * 1.2])); }
    shapes.push(hull2(body));
    return shapes;
  }
  function hull2(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function wound(g, pts) {                   // one winding for every piece, so the nonzero union never cancels
    let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    const sq = a >= 0 ? pts : pts.slice().reverse();
    g.moveTo(sq[0][0], sq[0][1]); for (let i = 1; i < sq.length; i++) g.lineTo(sq[i][0], sq[i][1]); g.closePath();
  }
  function drawFriend(g, t, o = {}) {
    const shapes = friendShapes(t, o.pose || friendPose(t));
    const path = (dx, dy) => { g.beginPath(); for (const sh of shapes) wound(g, sh.map(([x, y]) => [x + dx, y + dy])); };
    // the moon's light on his edge (it's up and to the right, behind the dancer), then the black shape
    path(2.6, -3.2); g.fillStyle = 'rgba(246,236,211,0.85)'; g.fill('nonzero');
    path(0, 0); g.fillStyle = PAL.shadow; g.fill('nonzero');
  }
  // four mouth shapes: 0 closed, 1 a little open, 2 open, 3 round; per syllable of "Loser buys biryani" (timed from his line later)
  const SYL = [[0.00, 3], [0.17, 1], [0.32, 2], [0.47, 1], [0.62, 2], [0.80, 1], [0.95, 0]];
  function mouthAt(t) {
    const u = t - T.friendSay; if (u < 0 || u > 1.4) return 0;
    let s = 0; for (const [a, m] of SYL) if (u >= a * 1.35) s = m; return s;
  }

  // ------------------------------------------------------------------ the pick's icons: her seen from above, with an arrow
  function drawIcon(g, x, y, dir, a, hi) {
    const r = 62;
    g.save(); g.globalAlpha = a; g.translate(x, y);
    // her from above: the bell of her skirt as a ring, her two arms, her head and bun
    const ink = '#241d45';
    g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, r * 0.62, 0, 2 * Math.PI); g.stroke();
    g.strokeStyle = ink; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-6, -4); g.lineTo(-r * 0.58, -r * 0.18); g.stroke();
    g.beginPath(); g.moveTo(6, -4); g.lineTo(r * 0.3, -r * 0.42); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.arc(0, 0, 12, 0, 2 * Math.PI); g.fill();
    g.beginPath(); g.arc(0, 13, 6, 0, 2 * Math.PI); g.fill();
    // the arrow round it
    const col = hi ? '#c4122f' : ink;
    g.strokeStyle = col; g.lineWidth = 9; g.lineCap = 'round';
    const a0 = -0.35 * Math.PI, a1 = a0 + dir * 1.55 * Math.PI;
    g.beginPath(); g.arc(0, 0, r, a0, a1, dir < 0); g.stroke();
    const ax = Math.cos(a1) * r, ay = Math.sin(a1) * r, tx = -Math.sin(a1) * dir, ty = Math.cos(a1) * dir;
    g.fillStyle = col; g.beginPath();
    g.moveTo(ax + tx * 22, ay + ty * 22); g.lineTo(ax - ty * 16 - tx * 4, ay + tx * 16 - ty * 4); g.lineTo(ax + ty * 16 - tx * 4, ay - tx * 16 - ty * 4); g.closePath(); g.fill();
    g.restore();
  }
  function label(g, text, x, y, size, a, col = PAL.ink) {
    g.save(); g.globalAlpha = a; K.font(g, size, 700, 'condensed'); g.textAlign = 'center'; g.fillStyle = col; g.fillText(text, x, y); g.restore();
  }
  // text that reads on both grounds: light over the dark wall, dark where it crosses the moon
  function knockout(g, text, x, y, size, a, dark = '#120f24', light = PAL.ink) {
    label(g, text, x, y, size, a, light);
    g.save(); g.beginPath(); g.arc(MOON.x, MOON.y, MOON.r, 0, 2 * Math.PI); g.clip(); label(g, text, x, y, size, a, dark); g.restore();
  }

  // ------------------------------------------------------------------ 1 · the front row: the shadow, the bet, the pick
  scene({
    name: 'front', from: 'hook', to: 'lights',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g);
      drawHall(g, { lit: 0 });
      g.save(); D.draw(g, { ...FRONT, theta: D.turn(t), mode: 'shadow', color: PAL.shadow }); g.restore();
      drawFriend(g, t);
      // frame 0's question, gone by ~3 s
      const qa = 1 - ss(2.4, 3.0, t);
      if (qa > 0) { knockout(g, 'WHICH WAY IS', 540, 392, 112, qa); knockout(g, 'SHE SPINNING?', 540, 494, 112, qa); }
      // LOSER BUYS BIRYANI by your friend
      const la = ss(T.friendSay, T.friendSay + 0.15, t) * (1 - ss(T.friendBack + 1.2, T.friendBack + 1.6, t));
      if (la > 0) { label(g, 'LOSER BUYS', 640, 1420, 66, la); label(g, 'BIRYANI', 640, 1484, 66, la, PAL.gold); }
      // the pick: two icons and a bar that shrinks from both ends
      const ia = ss(T.icons, T.icons + 0.25, t);
      if (ia > 0) {
        drawIcon(g, 214, 1000, 1, ia, false); drawIcon(g, 850, 1000, -1, ia, false);
        label(g, 'CLOCKWISE', 214, 1112, 44, ia, '#241d45'); label(g, 'ANTICLOCKWISE', 822, 1112, 44, ia, '#241d45');
        const left = 1 - clamp((t - (T.icons + 0.4)) / (T.pickEnd - T.icons - 0.4));
        g.globalAlpha = ia; g.fillStyle = PAL.ink; const w = 640 * left; K.rrect(g, 540 - w / 2, 300, w, 10, 5); g.fill(); g.globalAlpha = 1;
      }
    },
  });

  U.endcard();
  C.start();
})();
