// Reel 75 · the dancer: a 3D model drawn with an orthographic camera, as a pure shadow or lit.
//
// Our own figure (not Kayahara's): a Kathak dancer in a wide anarkali, both feet hidden under the skirt, her right arm
// curved up over her head, her left arm out at shoulder height with the hand flat and upright (pataka), hair in a bun
// with jasmine.
//
// Units are centimetres; y is up from the floor. In her own frame her front is +z and her left is +x.
// World: she turns about +y by theta. Increasing theta is ANTICLOCKWISE seen from above (right-hand rule about +y).
// Camera: orthographic, elevation phi (radians; + = above, looking down). Screen x = world x; screen up = y cos phi − z sin phi;
// depth toward the camera = z cos phi + y sin phi.
//
// The ambiguity, exactly: a shadow is drawn from projected geometry only, and
//   image(R(theta) p, phi) == image(R(-theta) D p, -phi),   D = mirror her own front and back (z → −z).
// So DANCER.draw(g, {theta, phi}) and DANCER.draw(g, {theta: -theta, phi: -phi, twin: true}) give the same shadow
// (checked to the pixel at 76 angles, 11 Dec: docs/research.md).
//
// Pure functions of their arguments: no state, no randomness, so any frame can be painted in any order.
(() => {
  const DEG = Math.PI / 180;

  // ---------------------------------------------------------------- the model (her own frame)
  // skirt: a bell from the waist to the hem, rings [y, r, fold depth]
  const SKIRT = [[100, 12.4, 0], [95, 15.6, 0.003], [87, 20.8, 0.008], [76, 27.0, 0.014], [63, 33.2, 0.02], [49, 39.0, 0.025], [35, 43.8, 0.03], [22, 47.4, 0.033], [12, 49.6, 0.035], [7.5, 50.4, 0.036]];
  const FOLDS = 8, FOLD_PH = 0.6;           // the hem's folds turn with her
  // torso (a fitted blouse) and neck as lofts of ellipses [y, half-width (x), half-depth (z), z offset]
  const TORSO = [[99, 11.4, 8.6, 0], [104, 11.2, 8.6, 0.4], [111, 12.4, 9.6, 1.0], [117, 14.0, 11.4, 2.0], [123, 15.2, 12.2, 2.6], [129, 16.2, 11.0, 1.8], [135, 17.2, 9.4, 0.6], [139.5, 15.0, 8.0, 0.2], [143, 7.0, 5.8, 0]];
  const NECK = [[143, 4.6, 4.5, 0.4], [152, 4.3, 4.2, 0.8]];
  const HEAD_C = [0, 161, 0.6], HEAD_R = [9.2, 11.4, 10.2];   // an ellipsoid
  const BUN_C = [0, 165.5, -10.4], BUN_R = 5.6;
  // arms: chains of [x, y, z, radius] from the shoulder to the wrist; her right arm (−x) curves up over her head,
  // her left arm (+x) is out at the shoulder
  // the raised arm is a soft arc that also curves forward, so side-on it's a curve, not a spike
  const ARM_R = [[-14.6, 136.5, 0, 4.2], [-21.0, 146.5, -1.4, 3.8], [-24.6, 157.5, -1.2, 3.4], [-23.4, 168.0, 1.0, 3.0], [-18.4, 176.6, 3.6, 2.6], [-11.6, 181.4, 6.0, 2.3]];
  // the outstretched arm reaches out and a little forward
  const ARM_L = [[14.6, 136.5, 0, 4.2], [26.0, 136.8, 3.6, 3.7], [37.0, 136.6, 7.4, 3.3], [47.6, 137.0, 11.0, 2.8], [57.6, 138.0, 14.4, 2.3]];
  // hands: one fixed pose (pataka: flat, fingers together, thumb along the palm) as an outline in the hand's own plane,
  // [u along the fingers, v across the palm] in cm from the wrist
  const HAND = [[0, -2.2], [1.8, -3.1], [6.5, -3.5], [9.5, -3.4], [13.0, -3.0], [15.6, -2.1], [16.7, -0.8], [16.9, 0.3], [16.4, 1.4],
    [14.8, 2.4], [11.0, 3.0], [8.6, 3.2], [8.9, 4.0], [7.6, 4.6], [5.6, 4.4], [3.6, 3.6], [1.6, 2.8], [0, 2.2]];
  // [wrist, finger direction, a direction across the palm] in her frame; the palm of the raised hand faces forward and
  // a little down over her head, the outstretched hand stands upright with its palm out and forward
  const HAND_R = [ARM_R[ARM_R.length - 1], [0.86, 0.16, 0.48], [-0.22, 0.96, 0.14]];
  const HAND_L = [ARM_L[ARM_L.length - 1], [0.24, 0.96, 0.12], [-0.56, 0.08, 0.82]];
  const HAND_T = 1.05;                       // half the hand's thickness (cm): a flat hand edge-on is still a hand
  // legs inside the skirt (churidar) and feet: seen only from below, through the hem
  const LEG_R = [[-6.5, 92, 0, 6.0], [-7.2, 50, 1.0, 4.6], [-7.0, 10, 0, 3.4]];
  const LEG_L = [[6.5, 92, 0, 6.0], [7.2, 50, 1.0, 4.6], [7.0, 10, 0, 3.4]];
  const FOOT_R = [[-7.0, 4.5, 0.5, 3.0], [-7.4, 2.6, 9.0, 2.2]];
  const FOOT_L = [[7.0, 4.5, 0.5, 3.0], [7.4, 2.6, 9.0, 2.2]];
  // the dupatta: a ribbon from the back of her right shoulder, streaming out and behind her turn (she turns toward +azimuth,
  // so it trails toward −azimuth). Fixed in her frame. Centre line [azimuth deg, radius cm, height cm], width (vertical) cm
  // keys [azimuth deg, radius cm, height cm, width cm]: it hangs from the back of the shoulder, then streams out low and back
  const DUP_KEYS = [[-158, 12, 138, 9], [-166, 15, 128, 11], [-178, 24, 119, 13], [-194, 37, 112, 15], [-210, 50, 107, 15], [-226, 61, 104, 14], [-240, 69, 103, 12], [-252, 74, 104, 9], [-262, 77, 106, 4]];
  // a smooth centre line through the keys (Catmull–Rom), 4 steps a key
  const DUP = (() => {
    const out = [], K = DUP_KEYS, n = K.length;
    for (let i = 0; i < n - 1; i++) for (let s = 0; s < 4; s++) {
      const u = s / 4, p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(n - 1, i + 2)];
      out.push(p1.map((_, c) => 0.5 * ((2 * p1[c]) + (-p0[c] + p2[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u * u + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * u * u * u)));
    }
    out.push(K[n - 1]);
    return out;
  })();
  const DUP_T = 0.6;
  // her profile: forehead, nose, lips, chin, as an outline [y, z] in her mid-plane, made a slab ±PROF_T wide;
  // it lies inside the head's outline from the front and shows only from the side
  const PROFILE = [[166.5, 4.0], [168.4, 8.4], [165.6, 10.1], [162.6, 10.0], [160.0, 11.4], [158.3, 12.5], [157.4, 11.6], [156.8, 10.6],
    [155.8, 11.0], [154.9, 10.4], [154.0, 10.9], [152.9, 10.0], [151.6, 9.7], [150.2, 10.1], [149.0, 8.8], [148.6, 6.0], [150.5, 2.0]];
  const PROF_T = 1.6;
  // face marks on the head (her frame): [x, y, kind]
  const FACE = [[-3.6, 162.2, 'eye'], [3.6, 162.2, 'eye'], [-3.8, 165.4, 'brow'], [3.8, 165.4, 'brow'], [0, 166.8, 'bindi'], [0, 158.8, 'nose'], [0, 155.2, 'lips']];

  const N_AZ = 64;         // skirt segments round
  const N_AZ_T = 40;       // torso, neck segments round
  const HEAD_RINGS = 18, HEAD_AZ = 48;

  // ---------------------------------------------------------------- maths
  const rotY = (p, th) => { const c = Math.cos(th), s = Math.sin(th); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
  function project(p, cam) {                 // world point → [sx, sy, depth]
    const cp = Math.cos(cam.phi), sp = Math.sin(cam.phi);
    const up = p[1] * cp - p[2] * sp, dz = p[2] * cp + p[1] * sp;
    return [cam.cx + cam.k * p[0], cam.cy - cam.k * (up - cam.yc), dz];
  }
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  // a point of her body in the world: her frame → (twin: mirror front/back) → turn by theta
  function toWorld(p, o) { const q = o.twin ? [p[0], p[1], -p[2]] : p; return rotY(q, o.theta); }
  function nToWorld(n, o) { const q = o.twin ? [n[0], n[1], -n[2]] : n; return rotY(q, o.theta); }
  const viewDir = (cam) => [0, Math.sin(cam.phi), Math.cos(cam.phi)];   // toward the camera

  // ---------------------------------------------------------------- geometry
  // the flare: the hem swings out and up a little on the trailing side (her own azimuth FLARE_A), fixed in her frame
  const FLARE_A = -100 * DEG, FLARE = 0.07;
  function skirtRing(k, a) {
    const [y, r, f] = SKIRT[k];
    const u = (SKIRT[0][0] - y) / (SKIRT[0][0] - SKIRT[SKIRT.length - 1][0]);           // 0 at the waist, 1 at the hem
    const sw = Math.cos(a - FLARE_A), lift = FLARE * u * u * Math.max(0, sw);
    const rr = r * (1 + f * Math.sin(FOLDS * a + FOLD_PH)) * (1 + lift);
    return [rr * Math.sin(a), y + 9 * u * u * lift / FLARE * 0.5 * Math.max(0, sw), rr * Math.cos(a)];
  }
  function skirtNormal(k, a) {               // outward, from the ring's slope
    const k0 = Math.max(0, k - 1), k1 = Math.min(SKIRT.length - 1, k + 1);
    const dy = SKIRT[k1][0] - SKIRT[k0][0], dr = SKIRT[k1][1] - SKIRT[k0][1];
    const nr = -dy, ny = dr;
    const n = norm([nr * Math.sin(a), ny, nr * Math.cos(a)]);
    return n[0] * Math.sin(a) + n[2] * Math.cos(a) >= 0 ? n : [-n[0], -n[1], -n[2]];
  }
  function ellRing(row, a) { const [y, hw, hd, zo] = row; return [hw * Math.sin(a), y, zo + hd * Math.cos(a)]; }
  function ellNormal(row, a) { const [, hw, hd] = row; return norm([Math.sin(a) / hw, 0, Math.cos(a) / hd]); }
  function headPt(i, a) {                    // i: 0 (bottom) .. HEAD_RINGS (top)
    const v = Math.PI * (1 - i / HEAD_RINGS), sv = Math.sin(v), cv = Math.cos(v);
    return [HEAD_C[0] + HEAD_R[0] * sv * Math.sin(a), HEAD_C[1] + HEAD_R[1] * cv, HEAD_C[2] + HEAD_R[2] * sv * Math.cos(a)];
  }
  function headNormal(i, a) {
    const v = Math.PI * (1 - i / HEAD_RINGS), sv = Math.sin(v), cv = Math.cos(v);
    return norm([sv * Math.sin(a) / HEAD_R[0], cv / HEAD_R[1], sv * Math.cos(a) / HEAD_R[2]]);
  }
  function onHead(x, y) {                    // the head's front surface point at (x, y), and its normal
    const u = (x - HEAD_C[0]) / HEAD_R[0], w = (y - HEAD_C[1]) / HEAD_R[1];
    const zz = Math.sqrt(Math.max(0, 1 - u * u - w * w));
    return { p: [x, y, HEAD_C[2] + HEAD_R[2] * zz], n: norm([u / HEAD_R[0], w / HEAD_R[1], zz / HEAD_R[2]]) };
  }
  // hair: the back and the crown of the head (her frame normal); a hairline that dips at the temples
  // (the nape is hair; under the jaw is skin)
  const isHair = (n) => (n[2] < 0.12 && n[1] > -0.5) || n[1] > 0.6 - 0.25 * Math.abs(n[0]) || (n[1] > 0.3 && n[2] < 0.55);
  // the hand as a slab: its outline on both faces of the palm (u, v in the palm's plane, ± HAND_T along its normal)
  function handPts(H) {
    const [w, U0, V0] = H, U = norm(U0);
    const d = dot(V0, U), V = norm([V0[0] - d * U[0], V0[1] - d * U[1], V0[2] - d * U[2]]);
    const N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
    const face = (h) => HAND.map(([u, v]) => [w[0] + U[0] * u + V[0] * v + N[0] * h, w[1] + U[1] * u + V[1] * v + N[1] * h, w[2] + U[2] * u + V[2] * v + N[2] * h]);
    return [face(HAND_T), face(-HAND_T)];
  }
  const HAND_PTS_R = handPts(HAND_R), HAND_PTS_L = handPts(HAND_L);

  // ---------------------------------------------------------------- 2D paths (every piece wound the same way, so a
  // nonzero fill of many pieces is their union and never cancels)
  function polyPath(g, pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    const seq = a >= 0 ? pts : pts.slice().reverse();
    g.moveTo(seq[0][0], seq[0][1]);
    for (let i = 1; i < seq.length; i++) g.lineTo(seq[i][0], seq[i][1]);
    g.closePath();
  }
  function discPath(g, c, r) {
    const n = Math.max(24, Math.min(72, Math.round(r * 1.2))), pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI; pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); }
    polyPath(g, pts);
  }
  function capPath(g, a, b, ra, rb) {        // a tapered capsule: two discs and the band between their outer tangents
    discPath(g, a, ra); discPath(g, b, rb);
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    if (L <= Math.abs(ra - rb) + 1e-6) return;
    const ux = dx / L, uy = dy / L, s = (ra - rb) / L, c = Math.sqrt(Math.max(0, 1 - s * s));
    const n1 = [ux * s - uy * c, uy * s + ux * c], n2 = [ux * s + uy * c, uy * s - ux * c];
    polyPath(g, [[a[0] + n1[0] * ra, a[1] + n1[1] * ra], [b[0] + n1[0] * rb, b[1] + n1[1] * rb], [b[0] + n2[0] * rb, b[1] + n2[1] * rb], [a[0] + n2[0] * ra, a[1] + n2[1] * ra]]);
  }
  // convex hull (monotone chain) of 2D points
  function hull(pts) {
    const P = pts.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }

  // ---------------------------------------------------------------- the pieces, in screen space
  function build(o) {
    const cam = o.cam, P = (p) => project(toWorld(p, o), cam), NW = (n) => nToWorld(n, o), V = viewDir(cam);
    const S = { cam, quads: [], parts: [] };
    function loft(ringFn, nFn, nRings, nAz, part, cull) {
      const pts = [], ns = [];
      for (let k = 0; k < nRings; k++) {
        const row = [], nrow = [];
        for (let j = 0; j < nAz; j++) { const a = (j / nAz) * 2 * Math.PI; row.push(P(ringFn(k, a))); nrow.push(nFn(k, a)); }
        pts.push(row); ns.push(nrow);
      }
      for (let k = 0; k < nRings - 1; k++) for (let j = 0; j < nAz; j++) {
        const j1 = (j + 1) % nAz;
        const q = [pts[k][j], pts[k][j1], pts[k + 1][j1], pts[k + 1][j]];
        const nl = norm([ns[k][j][0] + ns[k + 1][j1][0], ns[k][j][1] + ns[k + 1][j1][1], ns[k][j][2] + ns[k + 1][j1][2]]);
        const nw = NW(nl), facing = dot(nw, V);
        if (cull && facing < -0.02) { S.quads.push({ pts: q, part, skip: true }); continue; }
        S.quads.push({ pts: q, depth: (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4, part, ring: k, nRings, n: nw, nl, facing });
      }
      return pts;
    }
    loft(skirtRing, skirtNormal, SKIRT.length, N_AZ, 'skirt', false);
    const torsoPts = loft((k, a) => ellRing(TORSO[k], a), (k, a) => ellNormal(TORSO[k], a), TORSO.length, N_AZ_T, 'torso', true);
    // the shoulders' top: a cap over the last ring
    const top = torsoPts[TORSO.length - 1];
    S.quads.push({ pts: top, depth: top.reduce((s, p) => s + p[2], 0) / top.length, part: 'torso', ring: TORSO.length, nRings: TORSO.length, n: NW([0, 1, 0]), nl: [0, 1, 0], facing: dot(NW([0, 1, 0]), V), cap: true });
    loft((k, a) => ellRing(NECK[k], a), (k, a) => ellNormal(NECK[k], a), NECK.length, N_AZ_T, 'neck', true);
    // the head: its outline (a hull), the front-facing hair patches, the face marks; one piece at the head's depth
    const hp = [], hairQ = [], skinQ = [];
    const ring = [];
    for (let i = 0; i <= HEAD_RINGS; i++) { const row = []; for (let j = 0; j < HEAD_AZ; j++) { const a = (j / HEAD_AZ) * 2 * Math.PI; const s = P(headPt(i, a)); row.push(s); hp.push(s); } ring.push(row); }
    for (let i = 0; i < HEAD_RINGS; i++) for (let j = 0; j < HEAD_AZ; j++) {
      const j1 = (j + 1) % HEAD_AZ, a0 = (j / HEAD_AZ) * 2 * Math.PI, a1 = (j1 / HEAD_AZ) * 2 * Math.PI;
      const nl = norm([headNormal(i, a0)[0] + headNormal(i + 1, a1)[0], headNormal(i, a0)[1] + headNormal(i + 1, a1)[1], headNormal(i, a0)[2] + headNormal(i + 1, a1)[2]]);
      const nw = NW(nl), facing = dot(nw, V);
      if (facing < 0) continue;
      const q = [ring[i][j], ring[i][j1], ring[i + 1][j1], ring[i + 1][j]];
      (isHair(nl) ? hairQ : skinQ).push({ pts: q, n: nw, facing });
    }
    const marks = FACE.map(([x, y, kind]) => { const { p, n } = onHead(x, y); return { c: P(p), facing: dot(NW(n), V), kind }; });
    const hc = P(HEAD_C);
    const prof = [PROFILE.map(([y, z]) => P([PROF_T, y, z])), PROFILE.map(([y, z]) => P([-PROF_T, y, z]))];
    S.parts.push({ kind: 'head', depth: hc[2], outline: hull(hp), prof, hairQ, skinQ, marks, z: toWorld(HEAD_C, o)[2] });
    // the bun (a sphere: a disc in any orthographic view) with jasmine
    const bc = P(BUN_C);
    S.parts.push({ kind: 'bun', depth: bc[2], c: bc, r: BUN_R * cam.k, z: toWorld(BUN_C, o)[2] });
    // arms with their hands, each one piece
    const limb = (chain, handPtsLocal, part) => {
      const pts = chain.map((j) => P(j)), radii = chain.map((j) => j[3] * cam.k);
      const hand = handPtsLocal ? handPtsLocal.map((face) => face.map((p) => P(p))) : null;
      // z: how far in front of her the forearm's middle is (horizontal, toward the camera): in front of the body or behind
      const n = chain.length, mid = [(chain[n - 2][0] + chain[n - 1][0]) / 2, (chain[n - 2][1] + chain[n - 1][1]) / 2, (chain[n - 2][2] + chain[n - 1][2]) / 2];
      const z = toWorld(mid, o)[2];
      S.parts.push({ kind: 'limb', part, pts, radii, hand, depth: (pts[n - 2][2] + pts[n - 1][2]) / 2, z });
    };
    // the dupatta: quads between cross-sections (both faces, as a thin slab), each with a depth
    const dsec = DUP.map(([ad, r, y, w]) => { const a = ad * DEG; return { c: [r * Math.sin(a), y, r * Math.cos(a)], w, a }; });
    const dq = [];
    for (let i = 0; i < dsec.length - 1; i++) {
      const A = dsec[i], B = dsec[i + 1];
      const pa = (S0, dy) => P([S0.c[0], S0.c[1] + dy, S0.c[2]]);
      const quad = [pa(A, A.w / 2), pa(B, B.w / 2), pa(B, -B.w / 2), pa(A, -A.w / 2)];
      const mid = [(A.c[0] + B.c[0]) / 2, (A.c[1] + B.c[1]) / 2, (A.c[2] + B.c[2]) / 2];
      dq.push({ pts: quad, z: toWorld(mid, o)[2], depth: (quad[0][2] + quad[2][2]) / 2 });
    }
    S.parts.push({ kind: 'dupatta', quads: dq });
    limb(ARM_R, HAND_PTS_R, 'armR');
    limb(ARM_L, HAND_PTS_L, 'armL');
    for (const [chain, part] of [[LEG_R, 'legR'], [LEG_L, 'legL'], [FOOT_R, 'footR'], [FOOT_L, 'footL']]) limb(chain, null, part);
    return S;
  }

  // a limb's union path: capsules between joints, and the hand as a slab (both faces and the walls between them)
  function handPath(g, H) {
    const [A, B] = H, n = A.length;
    polyPath(g, A); polyPath(g, B);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; polyPath(g, [A[i], A[j], B[j], B[i]]); }
  }
  function limbPath(g, L, grow = 0) {
    for (let i = 0; i < L.pts.length - 1; i++) capPath(g, L.pts[i], L.pts[i + 1], L.radii[i] + grow, L.radii[i + 1] + grow);
    if (!L.hand) return;
    if (grow > 0) {   // the outline: the hand's points pushed out from its centre
      const all = L.hand[0].concat(L.hand[1]);
      const cx = all.reduce((s, p) => s + p[0], 0) / all.length, cy = all.reduce((s, p) => s + p[1], 0) / all.length;
      const push = (F) => F.map((p) => { const dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1; return [p[0] + (dx / d) * grow, p[1] + (dy / d) * grow]; });
      handPath(g, [push(L.hand[0]), push(L.hand[1])]);
    } else handPath(g, L.hand);
  }

  /** The shadow: every part filled as one path, one colour, no depth. */
  function drawShadow(g, o) {
    const S = build(o);
    g.save();
    g.beginPath();
    for (const q of S.quads) polyPath(g, q.pts);
    for (const p of S.parts) {
      if (p.kind === 'head') { polyPath(g, p.outline); handPath(g, p.prof); }
      else if (p.kind === 'dupatta') for (const q of p.quads) polyPath(g, q.pts);
      else if (p.kind === 'bun') discPath(g, p.c, p.r);
      else if (p.kind === 'limb') limbPath(g, p);
    }
    g.fillStyle = o.color || '#000';
    g.fill('nonzero');
    g.restore();
  }

  // ---- the lit dancer
  const PAL = {
    skirt: '#b3122e', skirtIn: '#4a0814', skirtInLo: '#2a040b', gold: '#e2ab3e', top: '#a00f2b',
    skin: '#b97c52', skinLo: '#99623e', line: '#6e3f22', hair: '#18110e',
    jasmine: '#f6f2e6', eye: '#1b1210', lips: '#8e2b31', bindi: '#d3183a', churidar: '#5c0a1b', ghungroo: '#d9a640',
    dupatta: '#e8b64a', dupattaBack: '#c99630', dupattaEdge: '#a8741c',
  };
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const rgb = (c, k) => `rgb(${Math.round(Math.min(255, c[0] * k))},${Math.round(Math.min(255, c[1] * k))},${Math.round(Math.min(255, c[2] * k))})`;
  const LIGHT = norm([0.35, 0.55, 1.0]);      // the stage's front lights, from the audience side and above (world)
  const tone3 = (nw) => { const d = dot(nw, LIGHT); return d > 0.62 ? 1.0 : d > 0.2 ? 0.82 : 0.64; };
  function quadColour(q, cam) {
    if (q.part === 'skirt') {
      if (q.facing < 0) return rgb(hex(q.ring >= q.nRings - 3 ? PAL.skirtIn : PAL.skirtInLo), 1);   // its inside, from below
      const band = q.ring >= q.nRings - 3 || q.ring === 0 ? PAL.gold : PAL.skirt;
      return rgb(hex(band), tone3(q.n));
    }
    if (q.part === 'torso') {
      if (q.cap || q.ring >= q.nRings - 2) return rgb(hex(PAL.skin), tone3(q.n) > 0.7 ? 1 : 0.86);
      return rgb(hex(q.ring === q.nRings - 3 ? PAL.gold : PAL.top), tone3(q.n));
    }
    if (q.part === 'neck') return rgb(hex(PAL.skin), dot(q.n, LIGHT) > 0.25 ? 1 : 0.86);
    return '#f0f';
  }
  function drawLimb(g, L, k) {
    const isLeg = L.part.startsWith('leg') || L.part.startsWith('foot');
    g.beginPath(); limbPath(g, L, Math.max(1, 0.45 * k)); g.fillStyle = isLeg ? '#2a040b' : PAL.line; g.fill('nonzero');
    g.beginPath(); limbPath(g, L, 0); g.fillStyle = isLeg ? PAL.churidar : PAL.skin; g.fill('nonzero');
    if (L.part.startsWith('foot')) {          // ghungroo at the ankle
      g.fillStyle = PAL.ghungroo; const a = L.pts[0];
      for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(a[0] + (i - 2) * 0.9 * k, a[1] - 0.6 * k, 0.55 * k, 0, 2 * Math.PI); g.fill(); }
    }
    if (!isLeg) {                             // gold bangles just above the wrist
      const a = L.pts[L.pts.length - 2], b = L.pts[L.pts.length - 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], Ln = Math.hypot(dx, dy) || 1, ux = dx / Ln, uy = dy / Ln;
      const r = L.radii[L.radii.length - 1] * 1.08;
      g.strokeStyle = PAL.gold; g.lineWidth = Math.max(1, 0.9 * k); g.lineCap = 'round';
      for (const off of [-2.6, -1.4, -0.2]) {
        const cx = b[0] + ux * off * k, cy = b[1] + uy * off * k;
        g.beginPath(); g.moveTo(cx - uy * r, cy + ux * r); g.lineTo(cx + uy * r, cy - ux * r); g.stroke();
      }
    }
  }
  function drawHead(g, H, k) {
    g.beginPath(); polyPath(g, H.outline); handPath(g, H.prof); g.fillStyle = PAL.skin; g.fill('nonzero');
    if (H.hairQ.length) { g.beginPath(); for (const q of H.hairQ) polyPath(g, q.pts); g.fillStyle = PAL.hair; g.fill('nonzero'); g.strokeStyle = PAL.hair; g.lineWidth = 0.6; g.stroke(); }
    for (const m of H.marks) {
      if (m.facing < 0.2) continue;
      g.globalAlpha = Math.min(1, (m.facing - 0.2) / 0.25);
      const [x, y] = m.c;
      if (m.kind === 'eye') { g.fillStyle = PAL.eye; g.beginPath(); g.ellipse(x, y, 1.15 * k, 0.72 * k, 0, 0, 2 * Math.PI); g.fill(); }
      else if (m.kind === 'brow') { g.strokeStyle = PAL.eye; g.lineWidth = 0.55 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 1.5 * k, y + 0.3 * k); g.quadraticCurveTo(x, y - 0.55 * k, x + 1.5 * k, y + 0.3 * k); g.stroke(); }
      else if (m.kind === 'bindi') { g.fillStyle = PAL.bindi; g.beginPath(); g.arc(x, y, 0.6 * k, 0, 2 * Math.PI); g.fill(); }
      else if (m.kind === 'nose') { g.fillStyle = PAL.skinLo; g.beginPath(); g.ellipse(x, y, 0.75 * k, 0.45 * k, 0, 0, 2 * Math.PI); g.fill(); }
      else if (m.kind === 'lips') { g.fillStyle = PAL.lips; g.beginPath(); g.ellipse(x, y, 1.55 * k, 0.62 * k, 0, 0, 2 * Math.PI); g.fill(); }
      g.globalAlpha = 1;
    }
  }
  function drawBun(g, B, k) {
    g.beginPath(); discPath(g, B.c, B.r); g.fillStyle = PAL.hair; g.fill();
    g.fillStyle = PAL.jasmine;               // a string of jasmine round it
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI; g.beginPath(); g.arc(B.c[0] + Math.cos(a) * B.r * 0.95, B.c[1] + Math.sin(a) * B.r * 0.95, 0.85 * k, 0, 2 * Math.PI); g.fill(); }
  }
  // quads of one part, filled one colour at a time as single paths (no hairline seams between them)
  function fillQuads(g, qs, cam) {
    const by = new Map();
    for (const q of qs) { const c = quadColour(q, cam); if (!by.has(c)) by.set(c, []); by.get(c).push(q); }
    // back to front by the colour group's mean depth, so a nearer band never sits under a farther one
    const groups = [...by.entries()].map(([c, list]) => ({ c, list, d: list.reduce((s, q) => s + q.depth, 0) / list.length }));
    groups.sort((a, b) => a.d - b.d);
    for (const G of groups) { g.beginPath(); for (const q of G.list) polyPath(g, q.pts); g.fillStyle = G.c; g.fill('nonzero'); g.strokeStyle = G.c; g.lineWidth = 0.5; g.stroke(); }
  }
  function drawLit(g, o) {
    const S = build(o), k = S.cam.k, cam = S.cam;
    const Q = (part, f) => S.quads.filter((q) => !q.skip && q.part === part && f(q));
    const part = (kind, name) => S.parts.find((p) => p.kind === kind && (!name || p.part === name));
    const limbs = S.parts.filter((p) => p.kind === 'limb');
    const legs = limbs.filter((L) => /^(leg|foot)/.test(L.part)), arms = limbs.filter((L) => /^arm/.test(L.part)).sort((a, b) => a.z - b.z);
    const head = part('head'), bun = part('bun'), dup = part('dupatta');
    const dupFill = (front) => {
      const qs = dup.quads.filter((q) => (q.z >= 0) === front); if (!qs.length) return;
      g.beginPath(); for (const q of qs) polyPath(g, q.pts);
      g.strokeStyle = PAL.dupattaEdge; g.lineWidth = Math.max(1.5, 0.7 * k); g.lineJoin = 'round'; g.stroke();
      g.fillStyle = front ? PAL.dupatta : PAL.dupattaBack; g.fill('nonzero');
    };
    const ring = o.ring ? ringArcs(o, cam) : null;
    g.save(); g.lineJoin = 'round';
    if (ring) drawRing(g, ring.back, o.ring, k, false);
    fillQuads(g, Q('skirt', (q) => q.facing < 0), cam);          // 1 · the inside of the skirt (seen from below)
    for (const L of legs) drawLimb(g, L, k);                     // 2 · her legs and feet, inside it
    dupFill(false);                                              // the dupatta where it streams behind her
    for (const A of arms) if (A.z < 0) drawLimb(g, A, k);        // 3 · an arm behind her body
    fillQuads(g, Q('torso', () => true), cam);                   // 4 · the blouse, then the skirt over its waist
    fillQuads(g, Q('skirt', (q) => q.facing >= 0), cam);
    fillQuads(g, Q('neck', () => true), cam);                    // 5 · neck, head and bun (the bun behind or in front)
    if (bun.z < head.z) drawBun(g, bun, k);
    drawHead(g, head, k);
    if (bun.z >= head.z) drawBun(g, bun, k);
    dupFill(true);                                               // the dupatta where it streams in front of her
    for (const A of arms) if (A.z >= 0) drawLimb(g, A, k);       // 6 · an arm in front of her
    if (ring) drawRing(g, ring.front, o.ring, k, true);
    g.restore();
  }
  // a ring-arrow round her waist, fixed in the world: its far half is drawn behind her, its near half in front, with the
  // arrowhead on the near half pointing the way she turns (dir +1: anticlockwise seen from above)
  function ringArcs(o, cam) {
    const R0 = o.ring.r ?? 36, y = o.ring.y ?? 112, n = 72, back = [], front = [];
    for (let i = 0; i <= n; i++) {
      const A = (i / n) * 2 * Math.PI, w = [R0 * Math.sin(A), y, R0 * Math.cos(A)];
      const sp = project(w, cam);
      (w[2] < 0 ? back : front).push({ s: sp, A, near: w[2] >= 0 });
    }
    return { back, front };
  }
  function drawRing(g, pts, R, k, isFront) {
    if (pts.length < 2) return;
    const a = R.alpha ?? 1; if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.strokeStyle = R.color || '#e2ab3e'; g.lineWidth = (R.w ?? 1.6) * k; g.lineCap = 'round';
    // the near half runs left to right across the front; sort by screen x so the stroke is continuous
    const seq = pts.slice().sort((p, q) => p.s[0] - q.s[0]);
    g.beginPath(); g.moveTo(seq[0].s[0], seq[0].s[1]); for (const p of seq) g.lineTo(p.s[0], p.s[1]); g.stroke();
    if (isFront) {
      // the arrowhead, two thirds of the way along the near half, pointing the way the front moves (dir +1: to the right)
      const dir = R.dir ?? 1, i = Math.round(seq.length * (dir > 0 ? 0.72 : 0.28));
      const p = seq[Math.max(1, Math.min(seq.length - 2, i))], q = seq[Math.max(1, Math.min(seq.length - 2, i)) + dir];
      const dx = q.s[0] - p.s[0], dy = q.s[1] - p.s[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = (R.head ?? 6) * k;
      g.fillStyle = R.color || '#e2ab3e'; g.beginPath();
      g.moveTo(p.s[0] + ux * h, p.s[1] + uy * h); g.lineTo(p.s[0] - uy * h * 0.6, p.s[1] + ux * h * 0.6); g.lineTo(p.s[0] + uy * h * 0.6, p.s[1] - ux * h * 0.6); g.closePath(); g.fill();
    }
    g.restore();
  }

  /**
   * DANCER.draw(g, o)
   *   o.theta  her turn (radians; increasing = anticlockwise seen from above)
   *   o.phi    camera elevation (radians; + above)
   *   o.cx, o.cy  screen point for her height o.yc (cm), o.k  pixels per cm
   *   o.twin   draw her front/back mirror (the other reading)
   *   o.mode   'shadow' | 'lit';  o.color for the shadow
   */
  function draw(g, o) {
    const cam = { phi: o.phi, cx: o.cx, cy: o.cy, k: o.k, yc: o.yc ?? 95 };
    const oo = { ...o, cam };
    if (o.mode === 'lit') drawLit(g, oo); else drawShadow(g, oo);
  }
  const SPIN = 180;                           // deg per second: one turn every two seconds
  const turn = (t, t0 = 0, ph = 0) => (ph + SPIN * (t - t0)) * DEG;

  window.DANCER = { draw, turn, SPIN, DEG, build, project, toWorld };
})();
