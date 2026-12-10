// people.js: your mum (beside you), the rider (his face at your window, his view down the road), the season's thief (a
// cameo at the tea stall). Flat colour, one light from the windscreen side, no outlines.
(() => {
  const D2R = Math.PI / 180;
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const ell = (g, x, y, rx, ry, rot, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, Math.PI * 2); g.fill(); };

  // ---------------------------------------------------------------- your mum
  // Seen from your seat, at the left of the frame. P: {x, y (head centre), s (scale), turn: her head's facing, in degrees:
  // 0 = towards you, 90 = straight ahead (her right profile), 160 = out of her window (away from you); talk 0..1 (mouth),
  // brows 0..1 (raised: fright), grip 0..1 (her hand reaching for your arm), lean (forward, px), flinch 0..1}
  const MUM = { skin: '#a8714f', skinD: '#8e5c3f', hair: '#cfcbc4', hairD: '#a9a49c', sari: '#5e3f86', sariB: '#c9a24a', card: '#868a92',
    cardD: '#6f737b', seat: '#38373d', seatD: '#2c2b30', env: '#cfae7f', envD: '#b8975f', film: '#1b2129', belt: '#26262b', glasses: '#3a2f2a' };
  function mum(g, P) {
    const s = P.s || 1, x = P.x + (P.lean || 0), y = P.y - (P.flinch || 0) * 10 * s;
    g.save(); g.translate(x, y); g.scale(s, s);
    // the seat back and headrest behind her
    rr(g, -175, -150, 300, 900, 60); g.fillStyle = MUM.seatD; g.fill();
    rr(g, -125, -175, 210, 170, 50); g.fillStyle = MUM.seat; g.fill();
    // body: cardigan over the sari, shoulders, lap with the envelope
    g.fillStyle = MUM.card; rr(g, -150, 120, 290, 520, 120); g.fill();
    g.fillStyle = MUM.sari; g.beginPath(); g.moveTo(-30, 150); g.quadraticCurveTo(60, 170, 95, 260); g.lineTo(80, 640); g.lineTo(-40, 640); g.closePath(); g.fill();
    g.fillStyle = MUM.sariB; g.beginPath(); g.moveTo(-30, 150); g.quadraticCurveTo(60, 170, 95, 260); g.lineTo(84, 268); g.quadraticCurveTo(52, 184, -30, 162); g.closePath(); g.fill();
    // the seat belt over her far (left) shoulder, down across her to the buckle by you
    g.strokeStyle = MUM.belt; g.lineWidth = 26; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-120, 120); g.lineTo(150, 520); g.stroke();
    // the envelope on her lap: a hospital X-ray showing at its mouth
    g.save(); g.translate(5, 640); g.rotate(-0.1);
    g.fillStyle = MUM.film; rr(g, -95, -120, 170, 120, 6); g.fill();
    g.strokeStyle = 'rgba(235,240,245,0.7)'; g.lineWidth = 5; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-60, -98 + i * 22); g.quadraticCurveTo(-10, -112 + i * 22, 40, -98 + i * 22); g.stroke(); }
    g.fillStyle = MUM.env; rr(g, -120, -60, 240, 170, 10); g.fill();
    g.fillStyle = MUM.envD; g.fillRect(-120, -60, 240, 16);
    g.restore();
    // her right hand on the envelope, or reaching for your arm
    if (!(P.grip > 0.01) && !(P.brace > 0.01)) mumArm(g, 0);
    // neck and head
    g.fillStyle = MUM.skinD; rr(g, -40, 30, 85, 110, 30); g.fill();
    head(g, P);
    g.restore();
  }
  // her head, drawn as three views that cross-fade inside a short window, so a turn never pops: her right profile
  // (looking ahead), three-quarter to you, three-quarter away (out of her window). P.turn: 90 profile, 25 to you, 150 away
  function head(g, P) {
    const turn = P.turn ?? 90;
    const toYou = Math.max(0, Math.min(1, (90 - turn) / 65)), away = Math.max(0, Math.min(1, (turn - 90) / 60));
    const sm = (x) => { const u = Math.max(0, Math.min(1, (x - 0.42) / 0.16)); return u * u * (3 - 2 * u); };
    const aYou = sm(toYou), aAway = sm(away);
    const shift = -18 * toYou + 14 * away;                     // the head turns about the neck: a small sideways move
    g.save(); g.translate(shift, 0);
    if (aYou < 1 && aAway < 1) { g.save(); g.globalAlpha = 1 - Math.max(aYou, aAway); headProfile(g, P); g.restore(); }
    if (aYou > 0) { g.save(); g.globalAlpha = aYou; headToYou(g, P); g.restore(); }
    if (aAway > 0) { g.save(); g.globalAlpha = aAway; headAway(g, P); g.restore(); }
    g.restore();
  }
  const pathOf = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const q = pts[i]; if (q.length === 4) g.quadraticCurveTo(q[0], q[1], q[2], q[3]); else g.lineTo(q[0], q[1]); } g.closePath(); };
  // her right profile, facing the frame's right
  function headProfile(g, P) {
    // the bun and the hair at the back
    ell(g, -96, 46, 44, 40, 0, MUM.hairD); ell(g, -100, 40, 30, 26, -0.3, MUM.hair);
    // skull and face in one silhouette: hairline, forehead, brow, nose, lips, chin, jaw, nape
    g.fillStyle = MUM.skin;
    pathOf(g, [[20, -112], [62, -96, 78, -46], [84, -24, 80, -14], [86, -4, 108, 30], [112, 38, 92, 42], [96, 50, 93, 56], [88, 61, 94, 68],
      [96, 82, 84, 96], [64, 118, 20, 116], [-20, 112, -40, 84], [-70, 40, -70, -10], [-62, -90, 20, -112]]);
    g.fill();
    // a soft shadow under the cheekbone and along the jaw
    g.fillStyle = MUM.skinD; pathOf(g, [[-40, 84], [-6, 110, 30, 112], [20, 100], [-10, 92, -38, 62]]); g.fill();
    // hair: over the top and back, down behind the ear, with a strand line
    g.fillStyle = MUM.hair;
    pathOf(g, [[30, -110], [58, -100, 66, -72], [40, -84, 10, -80], [-26, -70, -30, -20], [-34, 30, -54, 66], [-84, 70, -82, 20], [-86, -60, -40, -104], [0, -122, 30, -110]]);
    g.fill();
    g.strokeStyle = MUM.hairD; g.lineWidth = 3; g.beginPath(); g.moveTo(44, -100); g.quadraticCurveTo(0, -86, -40, -40); g.stroke();
    g.beginPath(); g.moveTo(10, -112); g.quadraticCurveTo(-40, -96, -64, -30); g.stroke();
    // ear and its gold stud
    ell(g, -10, 8, 15, 25, 0.1, MUM.skinD); ell(g, -8, 6, 8, 15, 0.1, MUM.skin); ell(g, -9, 32, 5, 5, 0, '#d8b24a');
    // the eye, the brow, the glasses and their arm
    if ((P.blink || 0) > 0.5) { g.strokeStyle = MUM.skinD; g.lineWidth = 3; g.beginPath(); g.moveTo(52, -13); g.quadraticCurveTo(62, -9, 73, -13); g.stroke(); }
    else { ell(g, 62, -14, 11, 6, 0, '#f2ece2'); ell(g, 67, -14, 5.5, 6, 0, '#2a1e18'); }
    g.strokeStyle = MUM.skinD; g.lineWidth = 3; g.beginPath(); g.moveTo(50, -22); g.quadraticCurveTo(62, -26, 74, -21); g.stroke();
    g.fillStyle = MUM.hairD; pathOf(g, [[46, -40], [62, -47, 78, -40], [62, -42, 46, -36]]); g.fill();
    g.strokeStyle = MUM.glasses; g.lineWidth = 3.5;
    g.beginPath(); g.ellipse(64, -14, 19, 17, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(45, -15); g.lineTo(-6, -6); g.stroke();
    // nostril, lips (they part when she talks), a crease at the cheek
    ell(g, 94, 34, 6, 3.5, 0.3, MUM.skinD);
    const mo = P.talk || 0;
    g.fillStyle = '#7a4232'; pathOf(g, [[80, 60], [88, 56, 93, 58], [90, 62 + mo * 8, 80, 62 + mo * 4]]); g.fill();
    if (mo > 0.05) ell(g, 86, 61 + mo * 3, 5, 2 + mo * 4, 0, '#3b1d17');
    g.strokeStyle = MUM.skinD; g.lineWidth = 2.5; g.beginPath(); g.moveTo(70, 40); g.quadraticCurveTo(64, 56, 70, 70); g.stroke();
    if (P.brows) { g.strokeStyle = MUM.skinD; g.lineWidth = 2; g.beginPath(); g.moveTo(58, -56); g.lineTo(76, -54); g.stroke(); }
  }
  // three-quarter towards you: both eyes behind round glasses, the nose to the right of centre
  function headToYou(g, P) {
    ell(g, -86, 30, 40, 36, 0, MUM.hairD);                                             // the bun, behind
    g.fillStyle = MUM.skin;
    pathOf(g, [[-6, -118], [70, -110, 84, -40], [90, 10, 80, 54], [70, 100, 30, 118], [-20, 124, -52, 92], [-84, 50, -80, -20], [-70, -100, -6, -118]]);
    g.fill();
    g.fillStyle = MUM.skinD; pathOf(g, [[-80, -10], [-84, 50, -52, 92], [-36, 106, -20, 110], [-50, 70, -60, 0]]); g.fill();   // the far cheek in shade
    ell(g, -78, 12, 12, 24, 0, MUM.skinD); ell(g, -79, 36, 4.5, 4.5, 0, '#d8b24a');      // her right ear, back on the far side
    // hair: a side parting, pulled back
    g.fillStyle = MUM.hair;
    pathOf(g, [[-84, 10], [-92, -96, -6, -122], [64, -122, 86, -56], [60, -88, 26, -88], [-10, -86, -46, -60], [-70, -30, -84, 10]]);
    g.fill();
    g.strokeStyle = MUM.hairD; g.lineWidth = 3; g.beginPath(); g.moveTo(20, -120); g.quadraticCurveTo(-10, -96, -50, -64); g.stroke();
    // eyes, brows, glasses (the near eye a little bigger)
    const look = P.eye || 0;
    for (const [ex, w] of [[-6, 13], [50, 15]]) {
      if ((P.blink || 0) > 0.5) { g.strokeStyle = MUM.skinD; g.lineWidth = 3; g.beginPath(); g.moveTo(ex - w, -11); g.quadraticCurveTo(ex, -7, ex + w, -11); g.stroke(); }
      else { ell(g, ex, -12, w, 6.5, 0, '#f2ece2'); ell(g, ex + 3 + look * 4, -12, 6, 6.5, 0, '#2a1e18'); }
      g.strokeStyle = MUM.glasses; g.lineWidth = 3.5; g.beginPath(); g.ellipse(ex, -12, w + 8, 17, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = MUM.hairD; pathOf(g, [[ex - w, -36 - (P.brows || 0) * 8], [ex, -44 - (P.brows || 0) * 8, ex + w, -38 - (P.brows || 0) * 8], [ex, -40 - (P.brows || 0) * 8, ex - w, -33 - (P.brows || 0) * 8]]); g.fill();
    }
    g.strokeStyle = MUM.glasses; g.lineWidth = 3.5; g.beginPath(); g.moveTo(15, -12); g.lineTo(27, -12); g.stroke();
    // nose, pointing a little to the right
    g.fillStyle = MUM.skinD; pathOf(g, [[30, -6], [44, 22, 46, 30], [38, 36, 26, 34]]); g.fill();
    // mouth
    const mo = P.talk || 0;
    ell(g, 26, 64, 22, 3 + mo * 9, 0, '#7a4232'); if (mo > 0.05) ell(g, 26, 65, 16, 1 + mo * 6, 0, '#3b1d17');
    g.strokeStyle = MUM.skinD; g.lineWidth = 2.5; g.beginPath(); g.moveTo(58, 40); g.quadraticCurveTo(62, 56, 54, 70); g.stroke();
  }
  // three-quarter away, looking out of her own window: hair, the bun, her ear and the line of her cheek
  function headAway(g, P) {
    const HAIR = '#b3aea6', HAIRD = '#8f8a82';
    g.fillStyle = MUM.skin;
    pathOf(g, [[0, -118], [80, -100, 86, -20], [90, 60, 50, 108], [10, 126, -40, 104], [-80, 60, -84, -20], [-80, -100, 0, -118]]);
    g.fill();
    g.fillStyle = HAIR;
    pathOf(g, [[60, -96], [90, -40, 70, 40], [50, 70, 30, 88], [-20, 110, -60, 80], [-92, 30, -86, -40], [-70, -110, 0, -122], [40, -120, 60, -96]]);
    g.fill();
    g.strokeStyle = HAIRD; g.lineWidth = 4;
    for (const dx of [-40, -10, 20]) { g.beginPath(); g.moveTo(dx, -116); g.quadraticCurveTo(dx + 10, -40, dx - 6, 30); g.stroke(); }
    ell(g, -6, 50, 52, 46, 0, '#7d786f'); ell(g, -10, 44, 36, 30, 0, HAIRD);          // the bun
    g.strokeStyle = '#6d6860'; g.lineWidth = 3; g.beginPath(); g.ellipse(-6, 50, 30, 26, 0, 0.4, 2.6); g.stroke();
    ell(g, 78, 14, 13, 24, 0, MUM.skinD); ell(g, 78, 38, 4.5, 4.5, 0, '#d8b24a');       // her right ear
    g.strokeStyle = MUM.glasses; g.lineWidth = 3.5; g.beginPath(); g.moveTo(80, -2); g.lineTo(92, -10); g.stroke();
  }
  // Her right arm (the one nearer you), in her own frame: shoulder → elbow → wrist with fixed lengths. b = 0: her hand
  // resting flat on the envelope, the elbow by her side; b = 1: braced flat on the dashboard, the elbow dropped to her
  // hip and the forearm swung up to it (the passenger's reflex). In between, the shoulder and elbow angles turn
  // smoothly from one pose to the other, so the arm never stretches and the elbow never flips over.
  const MA = { S: [100, 205], U: 205, F: 215, rest: [60, 600], brace: [250, 350] };
  function mumPose(W, side) {
    const { S, U, F } = MA;
    const dx = W[0] - S[0], dy = W[1] - S[1], d = Math.min(Math.hypot(dx, dy), U + F - 1);
    const a = Math.acos(Math.max(-1, Math.min(1, (U * U + d * d - F * F) / (2 * U * d)))), sa = Math.atan2(dy, dx) + side * a;
    const E = [S[0] + Math.cos(sa) * U, S[1] + Math.sin(sa) * U];
    return { sa, ea: Math.atan2(W[1] - E[1], W[0] - E[0]) };
  }
  const MA_REST = mumPose(MA.rest, -1), MA_BRACE = mumPose(MA.brace, 1);
  function mumArm(g, b = 0, sh = 0) {
    const { S, U, F } = MA;
    const sa = MA_REST.sa + (MA_BRACE.sa - MA_REST.sa) * b, ea = MA_REST.ea + (MA_BRACE.ea - MA_REST.ea) * b;
    const E = [S[0] + Math.cos(sa) * U, S[1] + Math.sin(sa) * U], Wr = [E[0] + Math.cos(ea) * F + sh, E[1] + Math.sin(ea) * F];
    const seg = (A, B, wa, wb, col) => {
      const ex = B[0] - A[0], ey = B[1] - A[1], l = Math.hypot(ex, ey) || 1, nx = -ey / l, ny = ex / l;
      g.fillStyle = col; g.beginPath(); g.moveTo(A[0] + nx * wa / 2, A[1] + ny * wa / 2); g.lineTo(B[0] + nx * wb / 2, B[1] + ny * wb / 2);
      g.arc(B[0], B[1], wb / 2, Math.atan2(ny, nx), Math.atan2(ny, nx) - Math.PI, true); g.lineTo(A[0] - nx * wa / 2, A[1] - ny * wa / 2);
      g.arc(A[0], A[1], wa / 2, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) - Math.PI, true); g.closePath(); g.fill();
    };
    seg(S, E, 76, 66, MUM.cardD); seg(E, Wr, 64, 50, MUM.card);
    // the hand: one flat pose (the back of the hand, four fingers together), turned along the forearm, laid a little
    // flatter as it comes down on the dashboard
    g.save(); g.translate(Wr[0], Wr[1]); g.rotate(ea - 0.4 - 0.5 * b);
    g.fillStyle = MUM.skin; rr(g, -6, -24, 58, 48, 22); g.fill();
    g.fillStyle = MUM.skinD; rr(g, 40, -20, 30, 40, 14); g.fill();
    g.restore();
  }
  // her hand braced on the dashboard in front of her, drawn over your wheel
  function mumGrip(g, P) {
    const br = P.brace || 0;
    if (br > 0.01) {
      const s = P.s || 1, sh = (P.shiver || 0) * Math.sin((P.t || 0) * 61) * 1.5;
      g.save(); g.translate(P.x + (P.lean || 0), P.y); g.scale(s, s);
      mumArm(g, br, sh);
      g.restore();
      return;
    }
    const gp = P.grip || 0; if (gp <= 0.01) return;
    const s = P.s || 1;
    g.save(); g.translate(P.x + (P.lean || 0), P.y); g.scale(s, s);
    const tx = (P.armX ?? 205) - P.x, ty = (P.armY ?? 1590) - P.y;              // your left forearm, in her frame
    const hx = 110 + gp * (tx - 110), hy = 520 + gp * (ty - 520);
    g.strokeStyle = MUM.card; g.lineWidth = 58; g.lineCap = 'round';
    g.beginPath(); g.moveTo(105, 360); g.quadraticCurveTo(150 + gp * 40, 520 + gp * 120, hx - 30, hy - 20); g.stroke();
    ell(g, hx, hy, 46, 32, 0.5, MUM.skin);
    for (let i = 0; i < 4; i++) ell(g, hx + 30 + i * 2, hy - 18 + i * 12, 17, 8, 0.4, MUM.skinD);
    g.restore();
  }

  // ---------------------------------------------------------------- the season's thief, small, at the tea stall
  // a billboard at a ground point (world metres); a sip lifts the glass. His mole is on his left cheek: the screen's right
  // when he faces you. Maroon cap with its brim.
  function thief(g, K, at, tw) {
    const base = K.P(at.x + 0.9, at.y - 0.9, 0); if (!base) return;
    const k = K.f / base[2];                                  // px per metre
    const sip = Math.max(0, Math.sin((tw - 1.0) * 1.4)) ** 3;
    const x = base[0], y = base[1];
    g.save();
    // legs and body (grey trousers, a cream shirt), facing you
    g.fillStyle = '#5c5f66'; g.fillRect(x - 0.16 * k, y - 0.85 * k, 0.13 * k, 0.85 * k); g.fillRect(x + 0.03 * k, y - 0.85 * k, 0.13 * k, 0.85 * k);
    g.fillStyle = '#e6dcc8'; rr(g, x - 0.22 * k, y - 1.48 * k, 0.44 * k, 0.68 * k, 0.12 * k); g.fill();
    // the arm with the glass
    const gx = x + 0.2 * k, gy = y - (1.05 + 0.45 * sip) * k;
    g.strokeStyle = '#e6dcc8'; g.lineWidth = 0.1 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 0.18 * k, y - 1.38 * k); g.lineTo(gx, gy + 0.05 * k); g.stroke();
    g.fillStyle = 'rgba(236,226,206,0.95)'; g.fillRect(gx - 0.035 * k, gy - 0.1 * k, 0.07 * k, 0.11 * k);
    // head, stubble, moustache, the mole (his left cheek = screen right), the maroon cap with its brim
    const hx = x, hy = y - 1.62 * k, hr = 0.115 * k;
    ell(g, hx, hy, hr, hr * 1.12, 0, '#a46b4b');
    ell(g, hx, hy + hr * 0.45, hr * 0.8, hr * 0.5, 0, 'rgba(60,40,32,0.35)');
    g.fillStyle = '#2a1f1a'; g.fillRect(hx - hr * 0.42, hy + hr * 0.3, hr * 0.84, hr * 0.15);
    ell(g, hx + hr * 0.42, hy + hr * 0.1, Math.max(0.8, hr * 0.1), Math.max(0.8, hr * 0.1), 0, '#2a1f1a');
    g.fillStyle = '#7a1f2b'; g.beginPath(); g.ellipse(hx, hy - hr * 0.45, hr * 1.05, hr * 0.7, 0, Math.PI, 0); g.fill();
    g.fillRect(hx - hr * 1.05, hy - hr * 0.5, hr * 2.4, hr * 0.22);                             // the brim, out to one side
    g.restore();
  }

  // ---------------------------------------------------------------- the rider at your window (the ending)
  // P: {x, y (helmet centre), s, visor 0 (down) .. 1 (up), breath 0..1, knock: arm 0..1 (raised), tap 0..1 (the knock), eyes: look x}
  const RIDER = { helmet: '#f0efe9', helmetD: '#d5d3cb', visor: '#1f2c38', visorHi: 'rgba(160,190,210,0.25)', skin: '#9b6a4c', skinD: '#82563c',
    jacket: '#2c3e66', jacketD: '#22314f', glove: '#1d1e21', hair: '#1c1714' };
  function riderFace(g, P) {
    const s = P.s || 1, b = P.breath || 0;
    g.save(); g.translate(P.x, P.y + b * 4); g.scale(s, s);
    // shoulders and jacket, below
    g.fillStyle = RIDER.jacket; rr(g, -260, 170, 520, 420, 160); g.fill();
    g.fillStyle = RIDER.jacketD; rr(g, -260, 300, 520, 300, 120); g.fill();
    // the helmet shell
    ell(g, 0, 0, 205, 228, 0, RIDER.helmet);
    ell(g, 40, 30, 165, 190, 0, RIDER.helmetD);
    ell(g, 10, 0, 190, 214, 0, RIDER.helmet);
    // the face opening and his face inside it
    g.save(); rr(g, -150, -95, 300, 250, 70); g.clip();
    g.fillStyle = RIDER.skin; g.fillRect(-160, -110, 320, 280);
    g.fillStyle = RIDER.skinD; g.fillRect(-160, 70, 320, 120);
    // eyes, brows, nose, moustache, mouth (breathing: a small open mouth)
    const ex = P.eyes || 0;
    for (const sd of [-1, 1]) {
      const op = 1 - (P.blink || 0);
      ell(g, sd * 58, -18, 30, 15 * op + 1.5, 0, '#f3eee6');
      if (op > 0.25) { ell(g, sd * 58 + ex * 12, -17, 13, 13.5 * op, 0, '#2b1d16'); ell(g, sd * 58 + ex * 12 + 4, -21, 3.5, 3.5 * op, 0, 'rgba(255,255,255,0.8)'); }
      if (op < 0.9) { g.fillStyle = RIDER.skinD; g.fillRect(sd * 58 - 31, -34, 62, 16 * (1 - op)); }
      g.fillStyle = RIDER.hair; g.save(); g.translate(sd * 58, -58 - (P.relief || 0) * 8); g.rotate(sd * (0.1 * (P.relief || 0))); rr(g, -34, -6, 68, 12, 6); g.fill(); g.restore();
    }
    g.fillStyle = RIDER.skinD; g.beginPath(); g.moveTo(-4, -8); g.lineTo(18, 48); g.lineTo(-14, 52); g.closePath(); g.fill();
    g.fillStyle = RIDER.hair; rr(g, -44, 70, 88, 14, 7); g.fill();
    const sm = P.smile || 0;
    if (sm > 0.05) { g.strokeStyle = '#5a2e25'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-26, 100); g.quadraticCurveTo(0, 100 + 12 * sm, 26, 100); g.stroke(); }
    else ell(g, 0, 104, 22 + 4 * (P.relief || 0), 6 + 7 * (0.5 + 0.5 * Math.sin((P.t || 0) * 5)) * b, 0, '#5a2e25');
    g.restore();
    // the visor: lifts by rotating up about the helmet's sides
    const v = P.visor || 0;
    g.save(); g.beginPath(); g.ellipse(10, 0, 192, 216, 0, 0, Math.PI * 2); g.clip();
    const top = -95 - v * 230;
    g.fillStyle = RIDER.visor; rr(g, -168, top, 336, 262 - v * 40, 80); g.fill();
    g.fillStyle = RIDER.visorHi; g.beginPath(); g.moveTo(-120, top + 20); g.lineTo(-40, top + 20); g.lineTo(-110, top + 200 - v * 40); g.lineTo(-160, top + 200 - v * 40); g.closePath(); g.fill();
    g.restore();
    // the visor's pivot studs
    ell(g, -178, 12, 14, 14, 0, '#9a9890'); ell(g, 196, 12, 14, 14, 0, '#9a9890');
    // his gloved hand: rises to knock on the pillar at the frame's left

    g.restore();
  }

  // a gloved fist seen knuckles-first, rapping on the glass: four knuckles across the front, the thumb tucked under
  function knuckles(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    ell(g, 0, 4, 62, 54, 0, RIDER.glove);
    for (let i = 0; i < 4; i++) ell(g, -36 + i * 24, -20, 15, 13, 0, '#34363b');
    for (let i = 0; i < 4; i++) ell(g, -36 + i * 24, -24, 8, 5, 0, '#4a4d53');
    ell(g, 6, 34, 34, 12, 0, '#2a2b2f');
    g.restore();
  }
  // a gloved hand pointing left with one finger, tapping (tp 0..1): the back of the hand, three fingers curled, the index out
  function pointTap(g, x, y, s, tp) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.strokeStyle = RIDER.jacket; g.lineWidth = 70; g.lineCap = 'round';
    g.beginPath(); g.moveTo(90, 160); g.quadraticCurveTo(70, 70, 40, 20); g.stroke();             // the forearm, from below
    ell(g, 30, 10, 52, 44, -0.25, RIDER.glove);                                                   // the back of the hand
    for (let i = 0; i < 3; i++) ell(g, 8 + i * 4, 26 + i * 15, 26, 13, -0.15, '#2a2b2f');            // three fingers curled
    g.save(); g.translate(-8, -8); g.rotate(-0.12 - 0.05 * tp);                                    // the index finger, pointing left
    g.fillStyle = RIDER.glove; rr(g, -78, -13, 86, 26, 13); g.fill();
    g.fillStyle = '#3a3c41'; rr(g, -74, -9, 20, 18, 9); g.fill();
    g.restore();
    ell(g, 46, -22, 18, 12, -0.6, '#2a2b2f');                                                     // the thumb, along the top
    g.restore();
  }
  function palmPat(g, x, y, s, tp) {
    const k = 1 + 0.1 * tp;                                                    // a pat: the palm comes towards the glass
    g.save(); g.translate(x, y); g.scale(s * k, s * k);
    // his forearm, from an elbow below and to his side (the shoulder is below the sill, out of sight)
    { const E = [70, 250], ex = 4 - E[0], ey = 70 - E[1], l = Math.hypot(ex, ey), nx = -ey / l, ny = ex / l;
      g.fillStyle = RIDER.jacket; g.beginPath(); g.moveTo(E[0] + nx * 44, E[1] + ny * 44); g.lineTo(4 + nx * 34, 70 + ny * 34);
      g.lineTo(4 - nx * 34, 70 - ny * 34); g.lineTo(E[0] - nx * 44, E[1] - ny * 44); g.closePath(); g.fill();
      g.fillStyle = RIDER.jacketD; g.beginPath(); g.ellipse(6, 72, 36, 16, Math.atan2(ey, ex) + Math.PI / 2, 0, Math.PI * 2); g.fill(); }
    const GL = '#454952', GD = '#343840';
    for (const [fx, fl, a] of [[-38, 70, -0.18], [-13, 84, -0.05], [12, 82, 0.05], [35, 68, 0.17]]) {
      g.save(); g.translate(fx, -26); g.rotate(a); g.fillStyle = GL; rr(g, -11, -fl, 22, fl + 10, 11); g.fill();
      g.fillStyle = GD; rr(g, -7, -fl + 10, 14, 5, 2.5); g.fill(); g.restore();               // a seam on each fingertip
    }
    g.save(); g.translate(-48, 18); g.rotate(-0.85); g.fillStyle = GL; rr(g, -11, -52, 22, 60, 11); g.fill(); g.restore();   // the thumb
    g.fillStyle = GL; g.beginPath(); g.ellipse(0, 6, 56, 52, 0, 0, Math.PI * 2); g.fill();      // the palm
    g.strokeStyle = GD; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(-34, -4); g.quadraticCurveTo(0, 10, 34, -8); g.stroke();             // palm creases
    g.beginPath(); g.moveTo(-26, 22); g.quadraticCurveTo(2, 30, 26, 18); g.stroke();
    g.restore();
  }
  window.PEOPLE = { mum, mumGrip, knuckles, pointTap, palmPat, thief, riderFace, MUM, RIDER, rr, ell };
})();
