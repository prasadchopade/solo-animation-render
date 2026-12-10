// people.js — reel 72's people: the crowd (simple rim-lit figures that leave their rows for the lobby doors and jam there),
// Pihu (a jointed rig: shoulder → elbow → wrist with joint limits, one hand drawn from fixed poses, hair locked to her head),
// and you (seen from behind). Pure functions of their arguments; no state survives a frame.
(() => {
  const C = window.C, WD = window.WORLD;
  const TAU = Math.PI * 2, PI = Math.PI;
  const clamp = C.clamp, lerp = C.lerp;
  const mj = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };   // minimum-jerk ease
  const ease = (a, b, t) => mj((t - a) / (b - a));
  const { HALL, rowZ, seatX, floorY, TOPY, TOPZ } = WD;

  // ------------------------------------------------------------------ the crowd
  // Every seat but yours (row C, seat 3) and Pihu's (seat 4) and a few empty ones holds someone. Each person leaves by the
  // aisle on their side, takes a place in the queue for the lobby door at its top, and stays there: the people from the back
  // rows reach the doors first, the front rows queue at the bottom of the aisles. After the side door opens (tOpen), the
  // queue's tail in the left aisle turns and comes back down toward it.
  const YOU = { row: 2, seat: 3 }, PIHU = { row: 2, seat: 4 };
  const SPACING = 0.56;
  function buildCrowd(T) {
    const rnd = C.mulberry32(7203);
    const people = [];
    for (let r = 0; r < HALL.rows; r++) for (let s = 0; s < HALL.seats; s++) {
      if (r === YOU.row && (s === YOU.seat || s === PIHU.seat)) continue;
      const u = rnd();
      if (u < 0.11) continue;                              // a few empty seats
      const x = seatX(s);
      people.push({
        id: people.length, row: r, seat: s, x0: x, z0: rowZ(r) + 0.12, side: x < -0.2 ? -1 : x > 0.2 ? 1 : (rnd() < 0.5 ? -1 : 1),
        h: 0.93 + rnd() * 0.15, w: 0.92 + rnd() * 0.2, hair: Math.floor(rnd() * 5), tone: rnd(), bob: rnd() * TAU, kid: rnd() < 0.08,
        jit: rnd(),
      });
    }
    // person 14 (row B) crossed the camera's line to the EXIT sign at 8.7–9.4 s, covering it as "Which way out?" lands (the
    // final's review): a child, whose head stays under that line. The sign must be findable on a pause through the pick.
    const p14 = people.find((p) => p.id === 14); if (p14) p14.kid = true;
    // order out of each row: nearest the aisle first; rows leave from the back first
    for (const side of [-1, 1]) {
      const mine = people.filter((p) => p.side === side);
      const aisleX = side < 0 ? -7.05 : 7.05;
      // the row's order
      for (let r = 0; r < HALL.rows; r++) {
        const inRow = mine.filter((p) => p.row === r).sort((a, b) => Math.abs(a.x0 - aisleX) - Math.abs(b.x0 - aisleX));
        inRow.forEach((p, k) => { p.k = k; p.aisleX = aisleX; });
      }
      // queue order: back rows first, then by place in the row
      mine.sort((a, b) => (b.row - a.row) || (a.k - b.k));
      // slots: a crowd packed round this side's lobby door, then along the top landing toward the aisle, then two files down it
      const slots = [], dx = side < 0 ? -2.3 : 2.3, dz = 21.55;
      for (let ring = 0; ring < 3; ring++) {
        const R = 0.42 + ring * 0.48, n = Math.max(1, Math.round((PI * R) / 0.46));
        for (let i = 0; i < n; i++) {
          const a = PI * (i + 0.5) / n, x = dx - Math.cos(a) * R * 1.25, z = dz - Math.sin(a) * R * 0.8;
          if (side < 0 ? x > -0.2 : x < 0.2) continue;
          if (z < TOPZ + 0.15) continue;
          slots.push([x, z]);
        }
      }
      for (let x = dx + side * 1.6; Math.abs(x) < 7.5; x += side * 0.5) for (const z of [21.15, 20.5]) slots.push([x, z]);
      slots.splice(30);                                     // the landing holds about thirty; everyone else queues down the aisle
      const seen = new Set(); const uniq = [];
      for (const q of slots) { const k = q[0].toFixed(1) + ',' + q[1].toFixed(1); if (!seen.has(k)) { seen.add(k); uniq.push(q); } }
      uniq.sort((a, b) => Math.hypot(a[0] - dx, (a[1] - dz) * 1.4) - Math.hypot(b[0] - dx, (b[1] - dz) * 1.4));
      slots.length = 0; slots.push(...uniq);
      for (let z = TOPZ - 0.3; z > 6.85; z -= SPACING) for (const xo of [-0.32, 0.32]) slots.push([aisleX + xo, z]);   // down to row C: below it, the way to the side door stays clear
      mine.forEach((p, q) => { p.q = q; p.qTail = mine.length - 1 - q; p.slot = slots[q] || null; });
    }
    // timing: everyone is on their feet within a second of tStand; each row's people file out one after another
    for (const p of people) {
      p.tUp = T.tStand + 0.15 + p.jit * 0.85 + (p.row < 3 ? 0.1 : 0);
      p.tGo = p.tUp + 0.6 + p.k * 0.62 + (p.row < 3 ? 0.3 : 0);
      p.v = 0.95 + p.jit * 0.25;                            // metres a second, in the aisle
      p.vRow = 0.5 + p.jit * 0.12;                          // shuffling sideways along a packed row
    }
    return people;
  }
  // where a person is at time t: { x, z, y (feet), stand 0..1, face (yaw the body faces: 0 = the screen, PI = the back), walk (stride phase), moving 0..1 }
  // distance walked after a start at speed v, with a smooth start and stop over `a` seconds, stopping at D
  function walked(tt, D, v, a = 0.4) {
    if (tt <= 0 || D <= 0) return 0;
    if (D < v * a) return D * mj(tt / (D / v + a));
    const tStop = D / v + a / 2;
    if (tt < a) return (v * tt * tt) / (2 * a);
    if (tt < tStop - a) return v * (tt - a / 2);
    if (tt < tStop) { const r = tStop - tt; return D - (v * r * r) / (2 * a); }
    return D;
  }
  function where(p, t, T) {
    const st = ease(p.tUp - 0.15, p.tUp + 0.45, t);
    const turnTo = p.side < 0 ? -PI / 2 : PI / 2;
    let x = p.x0, z = p.z0, face = lerp(0, turnTo, ease(p.tUp, p.tUp + 0.6, t)), moving = 0, s = 0;
    if (!p.slot) return { x, z, y: floorY(z), stand: st, face, walk: 0, moving: 0 };
    // the path: along the row to the aisle, up the aisle to the slot's z, across to the slot
    const d1 = Math.abs(p.aisleX - p.x0), zs = p.slot[1], d2 = Math.max(0, zs - p.z0), d3 = Math.abs(p.slot[0] - p.aisleX);   // the landing's slots sit at the top of the aisle, then across
    const D = d1 + d2 + d3, tt = t - p.tGo;
    const T1 = d1 / p.vRow + 0.3;                          // along the row (slow), then up the aisle
    s = tt < T1 ? walked(tt, d1, p.vRow, 0.3) : d1 + walked(tt - T1, D - d1, p.v);
    if (tt > 0) {
      if (s <= d1) { x = lerp(p.x0, p.aisleX, d1 ? s / d1 : 1); face = turnTo; }
      else if (s <= d1 + d2) { x = p.aisleX; z = p.z0 + (s - d1); face = lerp(turnTo, PI * Math.sign(turnTo), ease(0, 0.5, s - d1)); }
      else { x = lerp(p.aisleX, p.slot[0], d3 ? (s - d1 - d2) / d3 : 1); z = zs; face = PI * Math.sign(turnTo); }
      moving = s < D - 0.01 ? clamp((D - s) / 0.2) : 0;
    }
    // the jam: once in place, the queue surges forward a little and stops, again and again
    let surge = 0;
    if (tt > 0 && s >= D - 0.01) surge = 0.08 * Math.pow(Math.max(0, Math.sin(TAU * (t * 0.55) - z * 0.35 + p.jit * 0.5)), 3) * clamp((z - 8) / 6);
    // after the side door opens: the left aisle's queue, from its tail up, turns and comes back down toward it, crosses to the
    // door and goes out into the lane (z < 0.3 is outside)
    if (T.tOpen != null && p.side < 0 && tt > 0) {
      const t0 = T.tOpen + (T.peelDelay ?? 1.0) + p.qTail * 0.16 + 0.25 * p.jit;
      const turn = ease(t0 - 0.45, t0, t);
      if (turn > 0) face = lerp(face, 0, turn);
      const u = t - t0;
      if (u > 0) {
        const pts = [[x, z], [-7.05 + (p.jit - 0.5) * 0.4, 1.5], [-7.2 + (p.jit - 0.5) * 0.5, 0.3], [-7.4 + (p.jit - 0.5) * 2.4, -3.8 - p.jit * 2]];
        const segs = []; let tot = 0;
        for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(L); tot += L; }
        let d = walked(u, tot, 1.15 + p.jit * 0.2, 0.45), i = 0;
        while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
        const f = segs[i] ? clamp(d / segs[i]) : 1;
        x = lerp(pts[i][0], pts[i + 1][0], f); z = lerp(pts[i][1], pts[i + 1][1], f); moving = 1;
        face = Math.atan2(-(pts[i + 1][0] - pts[i][0]), -(pts[i + 1][1] - pts[i][1]));   // facing where they walk (0 = toward the screen)
        if (i === 0 && f < 0.1) face = lerp(PI * Math.sign(turnTo || -1), face, turn);
      }
    }
    const walk = (z + x) / 0.7 * PI;
    return { x, z: z + surge, y: z < 0.3 ? 0 : floorY(z + surge), stand: st, face, walk, moving, out: z < 0.3 };
  }

  // ------------------------------------------------------------------ drawing a crowd figure (screen space)
  // A figure is a head and a body to the waist (the seat rows hide the rest); seated, it sinks by 0.55 m. Lit two ways:
  // 'back' — seen against the screen: near-black with a cool rim on its upper edges; 'lit' — seen from the screen's side:
  // a cool mid-tone, a shadow side, and a warm rim from the lobby doors.
  const HAIR = ['#0f0c12', '#16110d', '#0c0b10', '#1a1512', '#100e14'];
  const CLOTH = ['#3d4c82', '#4b3f72', '#2f5470', '#5b3d5a', '#41505e', '#56506f', '#36456e', '#5a4a3e'];
  function figure(g, c, p, w, o = {}) {
    const H = (p.kid ? 1.18 : 1.66) * p.h, sitDrop = (p.kid ? 0.3 : 0.4) * (1 - w.stand);
    const bob = w.moving ? Math.abs(Math.sin(w.walk)) * 0.03 : 0;
    const top = w.y + H - sitDrop + bob;
    const P0 = c.P([w.x, top - 0.12, w.z]);              // the head's centre
    if (!P0 || P0.z < 0.3) return;
    const k = P0.k * (p.kid ? 0.78 : 1);
    // facing, relative to the camera: rel = 0 shows us their back, PI their front; side-on, the shoulders narrow and a profile shows
    const rel = w.face - (c.yaw || 0) + (o.flip ? PI : 0), side = Math.sin(rel), across = Math.abs(Math.cos(rel));
    const sw = 0.215 * p.w * (0.58 + 0.42 * across) * k;  // half the shoulders' width
    const x = P0.x, y = P0.y, hr = 0.1 * k;
    if (window.PROBE) {   // the scan's recorder (set only by tools): this head's box on screen
      const m = g.getTransform(), a = m.transformPoint(new DOMPoint(x - hr, y - hr * 1.08)), b = m.transformPoint(new DOMPoint(x + hr, y + hr * 1.08));
      window.PROBE.push({ kind: 'crowd', id: p.id, row: p.row, x0: a.x, y0: a.y, x1: b.x, y1: b.y });
    }
    const shY = y + 0.19 * k, waist = y + 0.75 * k, low = (o.mode === 'lit') ? y + 0.98 * k : y + 2.2 * k;
    const lean = w.moving ? 0.04 * k * side : 0;
    const outline = (dx, dy) => {
      g.beginPath();
      g.moveTo(x - 0.045 * k + dx + lean, y + 0.1 * k + dy);                       // the neck
      g.lineTo(x - 0.05 * k + dx + lean, shY - 0.04 * k + dy);
      g.quadraticCurveTo(x - sw * 0.65 + dx + lean, shY - 0.05 * k + dy, x - sw + dx + lean, shY + 0.05 * k + dy);   // the shoulder slopes
      g.quadraticCurveTo(x - sw - 0.03 * k + dx, shY + 0.14 * k + dy, x - sw - 0.01 * k + dx, shY + 0.3 * k + dy);    // round the shoulder
      g.lineTo(x - sw * 0.95 + dx, waist + dy);                                       // the arm at the side
      g.lineTo(x - sw * 0.9 + dx, low + dy);
      g.lineTo(x + sw * 0.9 + dx, low + dy);
      g.lineTo(x + sw * 0.95 + dx, waist + dy);
      g.lineTo(x + sw + 0.01 * k + dx, shY + 0.3 * k + dy);
      g.quadraticCurveTo(x + sw + 0.03 * k + dx, shY + 0.14 * k + dy, x + sw + dx + lean, shY + 0.05 * k + dy);
      g.quadraticCurveTo(x + sw * 0.65 + dx + lean, shY - 0.05 * k + dy, x + 0.05 * k + dx + lean, shY - 0.04 * k + dy);
      g.lineTo(x + 0.045 * k + dx + lean, y + 0.1 * k + dy);
      g.closePath();
      // the head, with a nose and chin in profile when side-on
      g.moveTo(x + lean + hr * 0.9 + dx, y + dy); g.ellipse(x + lean + dx, y + dy, hr * 0.9, hr * 1.08, 0, 0, TAU);
      if (Math.abs(side) > 0.35) {
        const sg = Math.sign(side) * (o.flip ? -1 : 1), q = Math.abs(side);
        g.moveTo(x + lean + dx + sg * hr * 0.8, y - hr * 0.1 + dy);
        g.quadraticCurveTo(x + lean + dx + sg * hr * (0.9 + 0.32 * q), y + hr * 0.18 + dy, x + lean + dx + sg * hr * 0.82, y + hr * 0.42 + dy);
        g.lineTo(x + lean + dx + sg * hr * 0.5, y + hr * 0.6 + dy); g.closePath();
      }
    };
    const rimW = Math.max(1.5, hr * 0.12);
    if ((o.mode || 'back') === 'back') {
      g.fillStyle = o.rim || WD.PAL.silRim; outline(0, -rimW); g.fill();
      g.fillStyle = o.col || WD.PAL.sil; outline(0, 0); g.fill();
      hairShape(g, p, x + lean, y, hr, rel, '#03040b');
    } else {
      // legs (seen from the screen's side): hips to feet, a stride when walking, knees that bend forward only
      const feet = c.P([w.x, w.y, w.z]);
      if (feet && feet.y > waist + 0.2 * k) {
        const hipY = waist + 0.18 * k, legW = 0.075 * k * p.w, legCol = o.leg || '#1b2142';
        const stride = w.moving ? Math.sin(w.walk) * 0.16 * k : 0;
        for (const sd of [-1, 1]) {
          const hx = x + sd * sw * 0.42, fx = x + sd * sw * 0.32 + sd * stride * 0.25, fy = feet.y - Math.max(0, sd * stride) * 0.25;
          // seen from behind, a knee bends toward or away from us, not sideways: the leg is straight on screen, its knee a hair
          // outward (the IK's sideways bend crossed the two knees into an X: the final's review)
          const kn = [lerp(hx, fx, 0.5) + sd * 0.008 * k, lerp(hipY, fy, 0.5)];
          window.CHARS.limb(g, [hx, hipY], kn, [fx, fy], legW * 1.25, legW, legW * 0.85, legCol);
          g.fillStyle = '#0b0d1a'; g.beginPath(); g.ellipse(fx, fy, legW * 0.9, legW * 0.45, 0, 0, TAU); g.fill();
        }
      }
      const tone = 0.5 + p.tone * 0.35;
      g.fillStyle = o.rim || WD.PAL.silRimW; outline((o.rimDx || 0) * rimW, -rimW * 1.3 * (o.rimDy ?? 1)); g.fill();
      g.fillStyle = o.col || CLOTH[(p.id * 7 + p.hair) % CLOTH.length]; outline(0, 0); g.fill();
      g.save(); outline(0, 0); g.clip(); g.fillStyle = 'rgba(6,8,22,0.34)'; g.fillRect(x + sw * 0.12, y - hr * 3, sw * 2, (low - y) + hr * 6);
      // the arms' inner edges: two soft lines down from the armpits
      g.strokeStyle = 'rgba(6,8,22,0.38)'; g.lineWidth = Math.max(1, 0.012 * k); g.lineCap = 'round';
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x + sd * sw * 0.72, shY + 0.16 * k); g.lineTo(x + sd * sw * 0.7, waist - 0.02 * k); g.stroke(); }
      g.restore();
      hairShape(g, p, x + lean, y, hr, rel, HAIR[p.hair]);
      // arms up in the press: reaching over the heads in front toward the door (some people, one arm or both)
      if (o.armsUp && o.armsUp(p)) {
        const lift = o.lift || 0, both = p.jit < 0.12;
        for (const sd of both ? [-1, 1] : [p.id % 2 ? 1 : -1]) {
          const sh = [x + sd * sw * 0.78, shY + 0.06 * k], up = 0.34 + 0.06 * lift;
          const to = [x + sd * sw * (0.35 + 0.25 * p.tone), y - up * k];
          const [el, wr] = window.CHARS.ikHint(sh, to, 0.31 * k, 0.29 * k, [x + sd * sw * 1.9, shY]);
          const cloth = o.col || CLOTH[(p.id * 7 + p.hair) % CLOTH.length];
          window.CHARS.limb(g, sh, el, wr, 0.11 * k, 0.095 * k, 0.085 * k, cloth);
          g.fillStyle = WD.PAL.silRimW; g.globalAlpha = 0.55; g.beginPath(); g.arc(wr[0], wr[1] - 0.05 * k, 0.05 * k, 0, TAU); g.fill(); g.globalAlpha = 1;
          window.CHARS.hand(g, wr[0], wr[1], Math.atan2(wr[1] - el[1], wr[0] - el[0]), 0.045 * k, 'open', sd, '#9a6a4a', '#6f4a34');
        }
      }
    }
  }
  function hairShape(g, p, x, y, hr, rel, col, front) {
    g.fillStyle = col;
    const back = Math.cos(rel);                            // 1 when we see the back of the head
    switch (p.hair) {
      case 1: // longer hair to the shoulders: one shape with the head (its crown on the head's own outline, so the rim light on
              // top stays), falling past the neck. A separate ellipse under the head read as a second head (the final's review).
        if (back > -0.2) {
          g.beginPath();
          g.ellipse(x, y, hr * 0.9, hr * 1.08, 0, PI, TAU);
          g.quadraticCurveTo(x + hr * 0.96, y + hr * 0.85, x + hr * 0.8, y + hr * 1.5);
          g.quadraticCurveTo(x, y + hr * 1.7, x - hr * 0.8, y + hr * 1.5);
          g.quadraticCurveTo(x - hr * 0.96, y + hr * 0.85, x - hr * 0.9, y);
          g.closePath(); g.fill();
        }
        break;
      case 2: // a bun
        g.beginPath(); g.arc(x - Math.sin(rel) * hr * 0.55, y - hr * 0.85, hr * 0.38, 0, TAU); g.fill();
        break;
      case 3: // a thick cap of hair
        g.beginPath(); g.ellipse(x, y - hr * 0.35, hr * 1.02, hr * 0.78, 0, PI, TAU); g.fill();
        break;
      default: break;
    }
  }

  window.CROWD = { YOU, PIHU, buildCrowd, where, figure, mj, ease };
})();
