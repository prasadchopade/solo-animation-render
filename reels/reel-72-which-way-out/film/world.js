// world.js — reel 72's cinema: one hall in metres, seen through any camera, drawn in flat colour and lit by the screen.
// Pure functions of their arguments (the render contract): nothing here keeps state between frames.
//
// The hall: x to the right as you face the screen, y up, z from the screen wall (0) toward the back wall (22).
// The floor rakes up from z = 3 to the last row, then runs flat to the back doors at the top of the two side aisles.
(() => {
  const C = window.C;
  const TAU = Math.PI * 2;
  const clamp = C.clamp, lerp = C.lerp;

  // ------------------------------------------------------------------ palette (night, cool; the EXIT is the only green)
  const PAL = {
    deep: '#0b0f22', wall: '#192043', wallLit: '#232c58', wallHi: '#2e3a72', ceil: '#0e1229',
    seat: '#4b1b2c', seatLit: '#6e2a41', seatTop: '#8c3a55', seatDark: '#2c0f1b', floor: '#141a36', step: '#1d2548',
    sil: '#070a18', silRim: '#9db0ff', silRimW: '#ffcf96',
    screen: '#eef2ff', sky: '#7cc6ff', skyHi: '#aee0ff', sun: '#ffd860', cloud: '#ffffff', hill: '#d89a6a', hill2: '#b8774c',
    beam: 'rgba(214,226,255,0.075)',
    smoke: ['#3d4163', '#4b5076', '#5a5f88', '#6b709a'], smokeEdge: '#8d92bc',
    exit: '#1fd36c', exitHi: '#8dffb9', exitText: '#f2fff6', exitGlow: 'rgba(40,235,120,0.16)', door: '#121733', doorLit: '#1b2348', bar: '#7a86b8',
    lobby: '#ffe2b0', lobbyHi: '#fff3da', lobbyWarm: '#ffc77a',
    night: '#17295a', nightHi: '#24408a', street: '#ffe6a6',
  };

  // ------------------------------------------------------------------ the hall (metres)
  const HALL = {
    halfW: 8, back: 22, ceil: 10,
    screen: { x0: -6.2, x1: 6.2, y0: 0.55, y1: 6.2, z: 0.3 },
    exitDoor: { x0: -7.75, x1: -6.65, y0: 0, y1: 2.15, z: 0.3 },
    exitSign: { x0: -7.8, x1: -6.6, y0: 2.285, y1: 2.755, z: 0.27 },   // 1.3x the first cut's (HQ, motion test 1)
    rows: 14, row0: 4.0, rowGap: 1.1, seats: 13, seat0: -5.7, seatGap: 0.95,
    aisleL: [-7.95, -6.3], aisleR: [6.3, 7.95],
    backDoors: [{ x0: -3.1, x1: -1.5 }, { x0: 1.5, x1: 3.1 }],     // at the top of the cross-aisle, in the back wall
    doorH: 2.45,
  };
  const TOPZ = 19.2;                                     // the floor is flat from here to the back wall
  // a gentle rake in the front rows (so the heads in front sit against the screen), steepening toward the back doors
  const floorY = (z) => { z = Math.min(z, TOPZ); return z <= 3 ? 0 : z <= 8 ? (z - 3) * 0.12 : 0.6 + (z - 8) * 0.21; };
  const rowZ = (r) => HALL.row0 + r * HALL.rowGap;
  const seatX = (s) => HALL.seat0 + s * HALL.seatGap;
  const TOPY = floorY(TOPZ);

  // ------------------------------------------------------------------ camera: position, yaw (0 looks at the screen; + turns left), pitch, focal length (px)
  function camera(o) {
    const yaw = o.yaw || 0, pitch = o.pitch || 0, f = o.f || 700, cx = o.cx ?? 540, cy = o.cy ?? 960;
    const sY = Math.sin(yaw), cY = Math.cos(yaw), sP = Math.sin(pitch), cP = Math.cos(pitch);
    const F = [-sY * cP, sP, -cY * cP], R = [cY, 0, -sY], U = [sY * sP, cP, cY * sP];
    const toCam = (p) => {
      const dx = p[0] - o.x, dy = p[1] - o.y, dz = p[2] - o.z;
      return [dx * R[0] + dy * R[1] + dz * R[2], dx * U[0] + dy * U[1] + dz * U[2], dx * F[0] + dy * F[1] + dz * F[2]];
    };
    const scr = (q) => ({ x: cx + (q[0] * f) / q[2], y: cy - (q[1] * f) / q[2], k: f / q[2], z: q[2] });
    const P = (p) => { const q = toCam(p); return q[2] > 0.02 ? scr(q) : null; };
    return { ...o, yaw, pitch, f, cx, cy, toCam, scr, P };
  }
  // a world polygon, clipped at the near plane, as a canvas path; false when nothing is in front of the camera
  const NEAR = 0.05;
  function path(g, c, pts) {
    let q = pts.map(c.toCam), out = [];
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
      if (ia) out.push(a);
      if (ia !== ib) { const u = (NEAR - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), NEAR]); }
    }
    if (out.length < 3) return false;
    g.beginPath();
    out.forEach((v, i) => { const s = c.scr(v); i ? g.lineTo(s.x, s.y) : g.moveTo(s.x, s.y); });
    g.closePath();
    return true;
  }
  function fillW(g, c, pts, col) { if (path(g, c, pts)) { g.fillStyle = col; g.fill(); } }
  const quadX = (x, y0, y1, z0, z1) => [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]];

  // ------------------------------------------------------------------ the screen's picture: a sunny cartoon sky, then blank white
  function screenPicture(g, c, t, white) {
    const S = HALL.screen, pts = [[S.x0, S.y0, S.z], [S.x1, S.y0, S.z], [S.x1, S.y1, S.z], [S.x0, S.y1, S.z]];
    if (!path(g, c, pts)) return;
    if (white >= 1) { g.fillStyle = PAL.screen; g.fill(); return; }
    g.save(); g.clip();
    // the film: a cartoon evening sky with a hot-air balloon drifting up, drawn in screen-local metres (u across, v up)
    const at = (u, v) => c.P([lerp(S.x0, S.x1, u), lerp(S.y0, S.y1, v), S.z]);
    const bands = ['#ffb38a', '#ff9fa8', '#e98bc0', '#b98be0'];
    bands.forEach((col, i) => { const v0 = lerp(S.y0, S.y1, 1 - (i + 1) * 0.25) - 0.02, v1 = lerp(S.y0, S.y1, 1 - i * 0.25); fillW(g, c, [[S.x0 - 1, v0, S.z], [S.x1 + 1, v0, S.z], [S.x1 + 1, v1, S.z], [S.x0 - 1, v1, S.z]], col); });
    g.fillStyle = '#fff3e8';
    for (const [u0, v0, w] of [[0.1, 0.3, 0.14], [0.5, 0.16, 0.2], [0.82, 0.38, 0.13], [0.3, 0.62, 0.1]]) {
      const p = at(u0 - t * 0.006, v0), r = w * (S.x1 - S.x0) * p.k * 0.2;
      g.beginPath(); g.ellipse(p.x, p.y, r * 1.6, r * 0.55, 0, 0, TAU); g.ellipse(p.x - r * 0.7, p.y - r * 0.2, r * 0.8, r * 0.5, 0, 0, TAU); g.ellipse(p.x + r * 0.7, p.y - r * 0.15, r * 0.9, r * 0.45, 0, 0, TAU); g.fill();
    }
    const bp = at(0.33, 0.55 + t * 0.004), br = 0.75 * bp.k;
    const stripes = ['#ff4f5e', '#ffd34a', '#4f8dff', '#ff4f5e', '#ffd34a'];
    g.save(); g.beginPath(); g.ellipse(bp.x, bp.y, br, br * 1.12, 0, 0, TAU); g.clip();
    stripes.forEach((col, i) => { g.fillStyle = col; g.fillRect(bp.x - br + (i * 2 * br) / 5, bp.y - br * 1.2, (2 * br) / 5 + 1, br * 2.4); });
    g.restore();
    g.strokeStyle = '#6b4a3a'; g.lineWidth = Math.max(1, br * 0.04);
    g.beginPath(); g.moveTo(bp.x - br * 0.45, bp.y + br * 1.0); g.lineTo(bp.x - br * 0.2, bp.y + br * 1.45); g.moveTo(bp.x + br * 0.45, bp.y + br * 1.0); g.lineTo(bp.x + br * 0.2, bp.y + br * 1.45); g.stroke();
    g.fillStyle = '#8a5a3c'; g.beginPath(); g.roundRect(bp.x - br * 0.24, bp.y + br * 1.42, br * 0.48, br * 0.34, br * 0.05); g.fill();
    if (white > 0) { g.globalAlpha = clamp(white); g.fillStyle = PAL.screen; g.fillRect(-2000, -2000, 6000, 6000); g.globalAlpha = 1; }
    g.restore();
  }

  // ------------------------------------------------------------------ the front of the hall: walls, ceiling, the screen, the side exit
  // light: 0..1, how much of the screen's light reaches the walls (it dims a touch when the film cuts to white? no: white is brighter)
  function frontRoom(g, c, t, o = {}) {
    const S = HALL.screen, D = HALL.exitDoor, X = HALL.exitSign, hw = HALL.halfW;
    g.fillStyle = PAL.deep; g.fillRect(-50, -50, C.W + 100, C.H + 100);
    fillW(g, c, [[-hw, HALL.ceil, 0], [hw, HALL.ceil, 0], [hw, HALL.ceil, HALL.back], [-hw, HALL.ceil, HALL.back]], PAL.ceil);
    // side walls (their bottoms follow the rake)
    for (const x of [-hw, hw]) {
      const pts = [[x, 0, 0], [x, 0, 3], [x, floorY(8), 8], [x, TOPY, TOPZ], [x, TOPY, HALL.back], [x, HALL.ceil, HALL.back], [x, HALL.ceil, 0]];
      fillW(g, c, pts, PAL.wall);
      // the band of screen light on the wall near the screen
      fillW(g, c, [[x, 0, 0], [x, 0, 3], [x, 1.0, 6.5], [x, HALL.ceil * 0.82, 6.5], [x, HALL.ceil * 0.82, 0]], PAL.wallLit);
    }
    // the front wall
    fillW(g, c, [[-hw, 0, S.z], [hw, 0, S.z], [hw, HALL.ceil, S.z], [-hw, HALL.ceil, S.z]], PAL.wallLit);
    fillW(g, c, [[-hw, 0, S.z - 0.01], [hw, 0, S.z - 0.01], [hw, 0.45, S.z - 0.01], [-hw, 0.45, S.z - 0.01]], PAL.wall);
    // the screen's frame and picture
    fillW(g, c, [[S.x0 - 0.18, S.y0 - 0.18, S.z - 0.01], [S.x1 + 0.18, S.y0 - 0.18, S.z - 0.01], [S.x1 + 0.18, S.y1 + 0.18, S.z - 0.01], [S.x0 - 0.18, S.y1 + 0.18, S.z - 0.01]], '#05070f');
    screenPicture(g, c, t, o.white || 0);
    // the side exit: a plain door, a push bar, and its sign
    if (o.doorOpen > 0) doorway(g, c, t, o.doorOpen, o); else { fillW(g, c, [[D.x0, D.y0, D.z - 0.02], [D.x1, D.y0, D.z - 0.02], [D.x1, D.y1, D.z - 0.02], [D.x0, D.y1, D.z - 0.02]], PAL.door); pushBar(g, c, 0); }
    exitSign(g, c, o.signK ?? 1);
  }
  // the EXIT sign: a lit green box with white letters, and the faint green it throws on the wall right round it (its own light only)
  function exitSign(g, c, k = 1) {
    const X = HALL.exitSign, z = X.z;
    const a = c.P([X.x0, X.y1, z]), b = c.P([X.x1, X.y0, z]);
    if (!a || !b) return null;
    const w = b.x - a.x, h = b.y - a.y, cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    g.save();
    g.fillStyle = PAL.exitGlow; g.beginPath(); g.roundRect(a.x - w * 0.12, a.y - h * 0.3, w * 1.24, h * 1.6, h * 0.4); g.fill();
    g.fillStyle = '#0d3a22'; g.beginPath(); g.roundRect(a.x - w * 0.04, a.y - h * 0.08, w * 1.08, h * 1.16, h * 0.12); g.fill();
    g.fillStyle = PAL.exit; g.beginPath(); g.roundRect(a.x, a.y, w, h, h * 0.08); g.fill();
    g.fillStyle = PAL.exitText; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${(h * 0.78).toFixed(1)}px Bahn`; g.fontStretch = 'condensed';
    if (g.letterSpacing !== undefined) g.letterSpacing = `${(h * 0.08).toFixed(1)}px`;
    g.fillText('EXIT', cx, cy + h * 0.04);
    g.restore();
    if (window.PROBE) {   // the scan's recorder (set only by tools): the sign's box on screen
      const m = g.getTransform(), p0 = m.transformPoint(new DOMPoint(a.x, a.y)), p1 = m.transformPoint(new DOMPoint(b.x, b.y));
      window.PROBE.push({ kind: 'sign', x0: p0.x, y0: p0.y, x1: p1.x, y1: p1.y });
    }
    return { x: cx, y: cy, w, h };
  }

  // ------------------------------------------------------------------ the side exit, opening onto the lane at night
  // The door swings out around its hinge (its left edge) by open × 78°. Through the doorway: a narrow lane, the wall across it,
  // a streetlight; `o.lane(g, c, t)` draws whoever is out there (clipped to the doorway).
  const LANE = { far: -4.6, lampX: -6.0, lampY: 3.6 };
  function pushBar(g, c, ang) {
    const D = HALL.exitDoor, L = D.x1 - D.x0;
    const at = (u, y) => [D.x0 + Math.cos(ang) * L * u, y, D.z - 0.03 - Math.sin(ang) * L * u];
    fillW(g, c, [at(0.12, 0.98), at(0.9, 0.98), at(0.9, 1.08), at(0.12, 1.08)], PAL.bar);
  }
  function doorway(g, c, t, open, o = {}) {
    const D = HALL.exitDoor, z = D.z;
    const hole = [[D.x0, 0, z], [D.x1, 0, z], [D.x1, D.y1, z], [D.x0, D.y1, z]];
    if (!path(g, c, hole)) return;
    g.save(); g.clip();
    // the lane: night sky, the wall across, the ground, a streetlight and its pool
    g.fillStyle = '#132552'; g.fillRect(-100, -100, C.W + 200, C.H + 200);
    fillW(g, c, [[-14, 0, LANE.far], [2, 0, LANE.far], [2, 6.5, LANE.far], [-14, 6.5, LANE.far]], '#1f346e');
    for (const [wx, wy] of [[-9.2, 3.2], [-4.4, 3.4], [-2.2, 1.9]]) fillW(g, c, [[wx, wy, LANE.far + 0.01], [wx + 0.7, wy, LANE.far + 0.01], [wx + 0.7, wy + 0.9, LANE.far + 0.01], [wx, wy + 0.9, LANE.far + 0.01]], '#ffd27a');
    fillW(g, c, [[-14, 0, z], [2, 0, z], [2, 0, LANE.far], [-14, 0, LANE.far]], '#17244f');
    const lamp = c.P([LANE.lampX, LANE.lampY, LANE.far + 0.25]), pool = c.P([LANE.lampX, 0.01, LANE.far + 1.4]);
    if (lamp && pool) {
      const wallGlow = c.P([LANE.lampX, LANE.lampY - 0.9, LANE.far + 0.02]);
      if (wallGlow) { g.fillStyle = 'rgba(255,196,120,0.28)'; g.beginPath(); g.ellipse(wallGlow.x, wallGlow.y, 2.4 * wallGlow.k, 2.0 * wallGlow.k, 0, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(255,214,140,0.42)'; g.beginPath(); g.ellipse(pool.x, pool.y, 2.6 * pool.k, 0.9 * pool.k, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,232,180,0.35)'; g.beginPath(); g.ellipse(pool.x, pool.y, 1.4 * pool.k, 0.48 * pool.k, 0, 0, TAU); g.fill();
      fillW(g, c, [[LANE.lampX - 0.05, 0, LANE.far + 0.25], [LANE.lampX + 0.05, 0, LANE.far + 0.25], [LANE.lampX + 0.05, LANE.lampY, LANE.far + 0.25], [LANE.lampX - 0.05, LANE.lampY, LANE.far + 0.25]], '#0d1433');
      g.fillStyle = '#fff1c8'; g.beginPath(); g.ellipse(lamp.x, lamp.y, 0.22 * lamp.k, 0.12 * lamp.k, 0, 0, TAU); g.fill();
    }
    if (o.lane) o.lane(g, c, t);
    // the door panel, swung out into the lane
    const ang = open * 1.36, L = D.x1 - D.x0;
    const e = [D.x0 + Math.cos(ang) * L, z - 0.02 - Math.sin(ang) * L];
    fillW(g, c, [[D.x0, 0, z - 0.02], [e[0], 0, e[1]], [e[0], D.y1, e[1]], [D.x0, D.y1, z - 0.02]], PAL.doorLit);
    pushBar(g, c, ang);
    g.restore();
    // the night's cool light on the floor inside, through the open door
    g.save(); g.globalAlpha = 0.2 * clamp(open * 1.5);
    fillW(g, c, [[D.x0, 0.01, z], [D.x1, 0.01, z], [D.x1 + 1.6, 0.01, z + 3.2], [D.x0 + 0.2, 0.01, z + 3.6]], '#9db8ff');
    g.restore();
  }

  // ------------------------------------------------------------------ the projector's beam and the smoke under the ceiling
  // The beam comes from the projection window high in the back wall; smoke drifts through it.
  function beam(g, c, k = 1) {
    if (k <= 0) return;
    const S = HALL.screen, src = [0, 8.9, HALL.back];
    g.save(); g.globalAlpha = k;
    fillW(g, c, [src, [S.x0, S.y0, S.z], [S.x0, S.y1, S.z], src], PAL.beam);
    fillW(g, c, [src, [S.x0, S.y1, S.z], [S.x1, S.y1, S.z], src], PAL.beam);
    fillW(g, c, [src, [S.x1, S.y1, S.z], [S.x1, S.y0, S.z], src], PAL.beam);
    g.restore();
  }
  // Smoke: three flat layers in the camera's frame, each a band whose underside is a row of round billows of mixed sizes,
  // drifting sideways and rolling slowly; each billow's lower edge catches the screen's light (one flat lighter tone under a
  // flat darker one). `level` = the height of the smoke's underside in the hall (m), placed on screen where that height meets
  // a wall about `dist` metres away. No blur anywhere.
  const SMOKE = [['#24263f', '#34375a'], ['#2d304d', '#41456c'], ['#383b5c', '#52567f']];
  function smoke(g, c, t, level, o = {}) {
    const dist = o.dist ?? 7, k = o.k ?? 1;
    if (k <= 0) return;
    const base = c.cy - ((level - c.y) * c.f) / dist;
    g.save(); g.globalAlpha = k;
    // three rolls of smoke under the ceiling, back (darkest) to front (lowest, lit from below by the screen), sliding past each
    // other. Only the back one is filled solid up to the ceiling: when every layer was, the front one hid the two behind it and
    // the smoke read as one flat band with an even scalloped edge, a curtain's valance (the final's review). The puffs vary in
    // size, overlap enough to leave no gaps, and a few in front hang low.
    for (let i = 0; i < 3; i++) {
      const [dark, lit] = SMOKE[i], y0 = base - (2 - i) * 70, r0 = 78 - i * 8, drift = (o.drift ?? 1) * t * (12 + i * 8) * (i % 2 ? -1 : 1), step = r0 * 1.05;
      const blobs = [];
      const n0 = Math.floor((-drift - 260) / step) - 1;
      for (let j = n0; j * step + drift < C.W + 260; j++) {
        const h = Math.sin(j * 12.9898 + i * 78.233) * 43758.5453, rnd = h - Math.floor(h);
        const h2 = Math.sin(j * 4.1 + i * 9.7) * 1234.567, rnd2 = h2 - Math.floor(h2);
        const h3 = Math.sin(j * 7.3 + i * 3.1) * 2345.678, rnd3 = h3 - Math.floor(h3);
        const hang = i === 2 && rnd3 > 0.7 ? ((rnd3 - 0.7) / 0.3) * r0 * 0.75 : 0;
        blobs.push([j * step + drift, y0 + (rnd2 - 0.5) * r0 * 0.4 + hang + 3 * Math.sin(t * 0.55 + j * 2.1), r0 * (0.72 + 0.66 * rnd) * (1 + 0.06 * Math.sin(t * 0.8 + j * 1.3))]);
      }
      // the lit undersides, then the body of the roll over them, nudged up
      g.fillStyle = lit; g.beginPath(); for (const [x, y, r] of blobs) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill();
      g.fillStyle = dark; g.beginPath(); if (i === 0) g.rect(-60, -60, C.W + 120, y0 + 60 - r0 * 0.3); for (const [x, y, r] of blobs) { g.moveTo(x + r, y - r * 0.16); g.arc(x, y - r * 0.16, r * 0.98, 0, TAU); } g.fill();
    }
    g.restore();
    return base;
  }

  // ------------------------------------------------------------------ seat rows
  // side 'back': we see the backs of the seats (looking at the screen): one padded back per seat, a lighter top.
  // side 'front': we see their fronts (looking up the rake toward the back doors): the step's dark riser, then each seat's
  // back with its cushion folded up in front of it, a dark gap between seats.
  function seatRow(g, c, r, side, o = {}) {
    const z = rowZ(r), fy = floorY(z), top = fy + 1.0, zb = z + 0.32;
    if (side === 'back') {
      const x0 = seatX(0) - 0.45, x1 = seatX(HALL.seats - 1) + 0.45, bot = fy + 0.42;
      fillW(g, c, [[x0, fy, zb], [x1, fy, zb], [x1, top, zb], [x0, top, zb]], PAL.seatDark);
      for (let s = 0; s < HALL.seats; s++) {
        const x = seatX(s), a = c.P([x - 0.43, top + 0.04, zb]), b = c.P([x + 0.43, bot, zb]);
        if (!a || !b || a.z < 0.4) continue;
        const w = b.x - a.x, h = b.y - a.y; if (w < 1 || h < 1) continue;
        g.fillStyle = PAL.seat; g.beginPath(); g.roundRect(a.x, a.y, w, h, Math.min(w, h) * 0.32); g.fill();
        g.fillStyle = PAL.seatLit; g.beginPath(); g.roundRect(a.x + w * 0.04, a.y, w * 0.92, Math.max(2, h * 0.16), Math.min(w, h) * 0.2); g.fill();
      }
      return;
    }
    // the riser of this row's step, from the row in front's floor up to this one's
    const zf = z - 0.55, x0 = seatX(0) - 0.5, x1 = seatX(HALL.seats - 1) + 0.5;
    if (r > 0) fillW(g, c, [[x0, floorY(zf - 0.05), zf], [x1, floorY(zf - 0.05), zf], [x1, floorY(zf + 0.05), zf], [x0, floorY(zf + 0.05), zf]], PAL.step);
    fillW(g, c, [[x0, fy, zf], [x1, fy, zf], [x1, fy, zb], [x0, fy, zb]], PAL.floor);
    for (let s = 0; s < HALL.seats; s++) {
      const x = seatX(s);
      // the back, seen from the front
      const a = c.P([x - 0.42, top, zb]), b = c.P([x + 0.42, fy + 0.18, zb]);
      if (!a || !b) continue;
      if (a.z < 0.6 || b.z < 0.6) continue;
      const ax = Math.min(a.x, b.x), w = Math.abs(b.x - a.x), h = b.y - a.y; if (w < 1 || h < 1) continue;
      g.fillStyle = PAL.seat; g.beginPath(); g.roundRect(ax, a.y, w, h, Math.min(w, h) * 0.28); g.fill();
      g.fillStyle = PAL.seatTop; g.beginPath(); g.roundRect(ax + w * 0.05, a.y, w * 0.9, Math.max(1.5, h * 0.12), Math.min(w, h) * 0.2); g.fill();
      // the cushion, folded up against it (a little in front, a little lower)
      const ca = c.P([x - 0.38, fy + 0.86, zb - 0.14]), cb = c.P([x + 0.38, fy + 0.3, zb - 0.14]);
      if (ca && cb && Math.abs(cb.x - ca.x) > 1 && cb.y - ca.y > 1) { const cw = Math.abs(cb.x - ca.x); g.fillStyle = PAL.seatDark; g.beginPath(); g.roundRect(Math.min(ca.x, cb.x), ca.y, cw, cb.y - ca.y, cw * 0.16); g.fill(); }
    }
  }

  // ------------------------------------------------------------------ the back of the hall: the two lobby doors under the projection window
  function backRoom(g, c, t, o = {}) {
    const hw = HALL.halfW, Z = HALL.back;
    g.fillStyle = PAL.deep; g.fillRect(-50, -50, C.W + 100, C.H + 100);
    fillW(g, c, [[-hw, HALL.ceil, 0], [hw, HALL.ceil, 0], [hw, HALL.ceil, Z], [-hw, HALL.ceil, Z]], PAL.ceil);
    for (const x of [-hw, hw]) fillW(g, c, [[x, 0, 0], [x, 0, 3], [x, floorY(8), 8], [x, TOPY, TOPZ], [x, TOPY, Z], [x, HALL.ceil, Z], [x, HALL.ceil, 0]], PAL.wall);
    fillW(g, c, [[-hw, TOPY, Z], [hw, TOPY, Z], [hw, HALL.ceil, Z], [-hw, HALL.ceil, Z]], PAL.wallLit);
    // the top landing
    fillW(g, c, [[-hw, TOPY, TOPZ], [hw, TOPY, TOPZ], [hw, TOPY, Z], [-hw, TOPY, Z]], PAL.floor);
    // the projection window
    fillW(g, c, [[-0.6, 8.6, Z - 0.01], [0.6, 8.6, Z - 0.01], [0.6, 9.2, Z - 0.01], [-0.6, 9.2, Z - 0.01]], '#9fb0e8');
    // the doors: open, the lobby's light inside them, and its spill on the landing
    for (const d of HALL.backDoors) {
      const open = o.open ?? 1;
      fillW(g, c, [[d.x0, TOPY, Z - 0.01], [d.x1, TOPY, Z - 0.01], [d.x1, TOPY + HALL.doorH, Z - 0.01], [d.x0, TOPY + HALL.doorH, Z - 0.01]], open > 0.5 ? PAL.lobby : PAL.door);
      if (open > 0.5) {
        fillW(g, c, [[d.x0 + 0.25, TOPY + 1.2, Z - 0.02], [d.x1 - 0.25, TOPY + 1.2, Z - 0.02], [d.x1 - 0.25, TOPY + 2.1, Z - 0.02], [d.x0 + 0.25, TOPY + 2.1, Z - 0.02]], PAL.lobbyHi);
        g.save(); g.globalAlpha = 0.3;
        fillW(g, c, [[d.x0, TOPY + 0.01, Z], [d.x1, TOPY + 0.01, Z], [d.x1 + 1.1, TOPY + 0.01, Z - 3.6], [d.x0 - 1.1, TOPY + 0.01, Z - 3.6]], PAL.lobbyWarm);
        g.restore();
      }
    }
  }

  // ------------------------------------------------------------------ the aisle floors (lit a little by the lobby when its doors are open)
  function aisles(g, c, warm = 0) {
    for (const [a, b] of [HALL.aisleL, HALL.aisleR]) {
      for (let r = -1; r < HALL.rows; r++) {
        const z0 = r < 0 ? 0.3 : rowZ(r) + 0.55, z1 = r < HALL.rows - 1 ? rowZ(r + 1) + 0.55 : TOPZ, y = floorY((z0 + z1) / 2);
        fillW(g, c, [[a, y, z0], [b, y, z0], [b, y, z1], [a, y, z1]], PAL.floor);
        if (r >= 0) fillW(g, c, [[a, floorY(z0 - 0.05), z0], [b, floorY(z0 - 0.05), z0], [b, y, z0], [a, y, z0]], PAL.step);
      }
      if (warm > 0) { g.save(); g.globalAlpha = 0.16 * warm; fillW(g, c, [[a, 0.02, 0.3], [b, 0.02, 0.3], [b, TOPY + 0.02, TOPZ], [a, TOPY + 0.02, TOPZ]], PAL.lobbyWarm); g.restore(); }
    }
  }

  window.WORLD = { PAL, HALL, TOPZ, TOPY, LANE, floorY, rowZ, seatX, camera, path, fillW, quadX, frontRoom, backRoom, exitSign, screenPicture, beam, smoke, seatRow, aisles, doorway, pushBar };
})();
