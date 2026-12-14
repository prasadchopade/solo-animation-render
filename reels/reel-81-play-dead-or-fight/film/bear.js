// bear.js — the reel's bears, as 3D bodies drawn flat (r3.js). One model per species, posed by key poses and a gait,
// so a bear can stand side-on (frame 0's clue), turn, charge at the lens, loom over you and be seen from above.
// The clue is built into the construction, never painted on:
//   black bear: no hump (the rump sits higher than the shoulders), tall pointed ears, skull and snout in ONE hull (a
//   straight face line), short dark claws, a tan muzzle;
//   grizzly: a hump of muscle over the shoulders (the highest point of the back), small round ears, skull and snout in
//   TWO hulls (the dip of a dished face), long pale claws.
(() => {
  const { V, M, ellPts, sphPts, capPts, discPts, ik2, mix, shade, key } = window.R3;
  const PI = Math.PI;

  // ------------------------------------------------------------------ species (metres; body frame: x forward, y up, z the bear's left)
  const SPECIES = {
    black: {
      scale: 1,
      chest: { c: [0.33, 0.645, 0], r: [0.28, 0.26, 0.29] },
      mid: { c: [-0.02, 0.625, 0], r: [0.33, 0.272, 0.3] },
      rump: { c: [-0.37, 0.725, 0], r: [0.255, 0.265, 0.27] },
      hump: null,
      neck: { a: [0.47, 0.77, 0], ra: 0.17, b: [0.67, 0.82, 0], rb: 0.145 },
      headAt: [0.75, 0.835, 0],
      tail: { c: [-0.6, 0.86, 0], r: 0.034 },
      // head (head frame, origin at the pivot)
      cranium: { c: [0.02, 0.035, 0], r: [0.145, 0.145, 0.14] },
      forehead: null,
      jowls: { c: [0.085, -0.035, 0], r: [0.125, 0.105, 0.135] },
      muzzle: { a: [0.14, -0.005, 0], ra: 0.085, b: [0.35, -0.034, 0], rb: 0.047 },
      oneHull: true,                       // skull + snout in one hull: the straight profile
      nose: { c: [0.376, -0.031, 0], r: 0.035 },
      eye: { c: [0.16, 0.056, 0.078], r: 0.0145 },
      ear: { c: [-0.045, 0.165, 0.085], w: 0.054, h: 0.09, point: 0.8, n: [0.62, 0.1, 0.78] },
      jaw: { a: [0.12, -0.08, 0], ra: 0.055, b: [0.31, -0.082, 0], rb: 0.031, hinge: [0.055, -0.055, 0] },
      // legs: root joint, rest paw (wrist / heel), segment lengths and radii
      fl: { root: [0.35, 0.62, 0.18], rest: [0.39, 0.066], l: [0.29, 0.3], foot: 0.135, r: [0.11, 0.086, 0.06, 0.053], bend: -1, farDx: -0.07 },
      hl: { root: [-0.4, 0.66, 0.17], rest: [-0.49, 0.062], l: [0.35, 0.335], foot: 0.19, r: [0.16, 0.098, 0.066, 0.055], bend: 1, farDx: 0.08 },
      claw: { len: 0.035, w: 0.014 },
    },
  };
  // the grizzly: bigger, a hump over the shoulders, a lower rump, a broad dished face, small round ears, long pale claws
  SPECIES.grizzly = {
    ...SPECIES.black,
    scale: 1.2,
    chest: { c: [0.36, 0.63, 0], r: [0.31, 0.29, 0.27] },
    mid: { c: [-0.02, 0.61, 0], r: [0.37, 0.27, 0.29] },
    rump: { c: [-0.42, 0.63, 0], r: [0.27, 0.255, 0.26] },
    hump: { c: [0.22, 0.9, 0], r: [0.28, 0.15, 0.21] },
    neck: { a: [0.5, 0.78, 0], ra: 0.19, b: [0.72, 0.8, 0], rb: 0.165 },
    headAt: [0.8, 0.8, 0],
    tail: { c: [-0.68, 0.74, 0], r: 0.035 },
    cranium: { c: [0.0, 0.035, 0], r: [0.15, 0.135, 0.155] },
    forehead: { c: [0.085, 0.095, 0], r: [0.075, 0.07, 0.1] },
    jowls: { c: [0.06, -0.035, 0], r: [0.125, 0.105, 0.15] },
    muzzle: { a: [0.16, -0.014, 0], ra: 0.072, b: [0.3, -0.036, 0], rb: 0.05 },
    oneHull: false,                      // snout apart from the skull: the dish between the eyes and the snout
    nose: { c: [0.322, -0.032, 0], r: 0.035 },
    eye: { c: [0.13, 0.055, 0.085], r: 0.012 },
    ear: { c: [-0.065, 0.155, 0.105], w: 0.042, h: 0.042, point: 0, n: [0.62, 0.1, 0.78] },
    jaw: { a: [0.12, -0.08, 0], ra: 0.052, b: [0.26, -0.078, 0], rb: 0.03, hinge: [0.05, -0.055, 0] },
    fl: { root: [0.38, 0.6, 0.16], rest: [0.42, 0.07], l: [0.27, 0.28], foot: 0.14, r: [0.14, 0.1, 0.075, 0.06], bend: -1, farDx: -0.07 },
    hl: { root: [-0.43, 0.58, 0.15], rest: [-0.48, 0.066], l: [0.29, 0.28], foot: 0.2, r: [0.165, 0.11, 0.075, 0.06], bend: 1, farDx: 0.08 },
    claw: { len: 0.075, w: 0.016 },
  };

  // coats: base, top light, belly shade, far legs, muzzle, inner ear, claws
  const COATS = {
    brown: { base: '#8a5634', top: '#a8714a', belly: '#6c4126', far: '#5a361f', muzzle: '#c9a079', ear: '#5e3b26', claw: '#2b211b', nose: '#2a1b14' },
    black: { base: '#2b2522', top: '#3d3531', belly: '#1f1a18', far: '#171311', muzzle: '#b38a63', ear: '#2a2220', claw: '#1a1513', nose: '#140f0d' },
    cinnamon: { base: '#a65a2a', top: '#c2743e', belly: '#874620', far: '#713a1b', muzzle: '#d1a27a', ear: '#7a4425', claw: '#2b211b', nose: '#2a1b14' },
    blond: { base: '#cfa468', top: '#e2bd84', belly: '#b08850', far: '#9b7644', muzzle: '#e7cfa3', ear: '#a07a48', claw: '#3a2e24', nose: '#2a1b14' },
    white: { base: '#ece5d6', top: '#fbf6ec', belly: '#d3cab7', far: '#bfb5a1', muzzle: '#f1e6cf', ear: '#cfc4ae', claw: '#4a3f35', nose: '#2a2220' },
    // grizzlies: silver tips on the hump and back
    grizzly: { base: '#6a4d39', top: '#b8a189', belly: '#4f3829', far: '#3f2c20', muzzle: '#8b6d54', ear: '#4a3527', claw: '#ddd1bb', nose: '#1d1512' },
    darkGrizzly: { base: '#2f2621', top: '#8a7c6c', belly: '#221b17', far: '#1a1411', muzzle: '#4b3c31', ear: '#2a201b', claw: '#d6cab3', nose: '#120d0b' },
  };

  // ------------------------------------------------------------------ gaits (paw targets in the body frame)
  // returns { fl, fr, hl, hr } with { x, y, curl } and the body's { bob, pitch, flex } for the phase
  const LEGS = ['fl', 'fr', 'hl', 'hr'];
  function restLegs(S) {
    return {
      fl: { x: S.fl.rest[0], y: S.fl.rest[1], curl: 0 }, fr: { x: S.fl.rest[0] + (S.fl.farDx || 0), y: S.fl.rest[1], curl: 0 },
      hl: { x: S.hl.rest[0], y: S.hl.rest[1], curl: 0 }, hr: { x: S.hl.rest[0] + (S.hl.farDx || 0), y: S.hl.rest[1], curl: 0 },
    };
  }
  const GAITS = {
    // lateral-sequence walk: LH, LF, RH, RF; duty 0.66
    walk: { duty: 0.66, off: { hl: 0, fl: 0.25, hr: 0.5, fr: 0.75 }, sweep: 0.42, lift: 0.085, bob: 0.018, pitch: 0.015, flex: 0 },
    // rotary gallop, simplified: hinds strike then fronts; duty 0.24
    gallop: { duty: 0.24, off: { hl: 0.0, hr: 0.09, fr: 0.46, fl: 0.56 }, sweep: 0.62, lift: 0.17, bob: 0.07, pitch: 0.09, flex: 0.09 },
  };
  function gait(S, name, phase, amp = 1) {
    const G = GAITS[name], R = restLegs(S), out = {};
    for (const L of LEGS) {
      let u = (((phase - G.off[L]) % 1) + 1) % 1;
      const r = R[L], sw = G.sweep * amp, lift = G.lift * amp;
      if (u < G.duty) {
        const k = u / G.duty;
        out[L] = { x: r.x + sw * (0.5 - k), y: r.y, curl: 0 };
      } else {
        const k = (u - G.duty) / (1 - G.duty), e = k * k * (3 - 2 * k);
        out[L] = { x: r.x + sw * (-0.5 + e), y: r.y + lift * Math.sin(PI * k), curl: Math.sin(PI * k) * (L[0] === 'f' ? 0.9 : -0.7) };
      }
    }
    // body: gallop flexes (gathered when the hinds come forward) and rocks; the walk bobs twice a cycle
    const w = 2 * PI * phase;
    out.body = name === 'gallop'
      ? { bob: G.bob * amp * Math.sin(w - 0.6), pitch: G.pitch * amp * Math.sin(w + 0.4), flex: G.flex * amp * Math.cos(w) }
      : { bob: G.bob * amp * Math.cos(2 * w), pitch: G.pitch * amp * Math.sin(2 * w), flex: 0 };
    return out;
  }

  // ------------------------------------------------------------------ the model
  // P: { kind, coat, pos, yaw, pitch, roll, size, rear, flex, bob, breathe,
  //      head: { yaw, pitch, roll, jaw, ears }, legs: { fl, fr, hl, hr: {x, y, curl} } }
  function build(P) {
    const S = SPECIES[P.kind || 'black'], CO = COATS[P.coat || (P.kind === 'grizzly' ? 'grizzly' : 'brown')];
    const sz = (P.size ?? 1) * S.scale;
    const Rb = M.mul(M.ry(P.yaw || 0), M.mul(M.rz(P.pitch || 0), M.rx(P.roll || 0)));
    const pos = P.pos || [0, 0, 0];
    const bob = P.bob || 0, rear = P.rear || 0, flex = P.flex || 0, br = P.breathe || 0;
    // the body frame → world; 'rear' pitches the trunk up about the hips (front lifts), flex moves the chest along the spine
    const hipPivot = [-0.42, 0.56, 0];
    const Rrear = M.rz(rear * 0.2);
    const W = (p, front = 0) => {
      let q = p;
      if (front) q = [q[0] + flex * front, q[1], q[2]];
      if (rear) { const d = V.sub(q, hipPivot); q = V.add(hipPivot, M.ap(Rrear, d)); }
      q = [q[0], q[1] + bob, q[2]];
      return V.add(pos, M.ap(Rb, V.mul(q, sz)));
    };
    const fr = (x) => Math.max(0, Math.min(1, (x + 0.1) / 0.6));     // how far forward a torso point is (chest moves with flex)
    const items = [];
    const ell = (E, f = 1, n = 110) => ellPts([0, 0, 0], [E.r[0] * f, E.r[1] * f, E.r[2] * f], M.I, n).map((p) => W(V.add(E.c, p), fr(E.c[0])));
    // torso: one hull (convex): chest, middle, rump (+ hump)
    const breatheK = 1 + br * 0.035;
    const torsoPts = [...ell(S.chest, breatheK), ...ell(S.mid, 1 + br * 0.02), ...ell(S.rump)];
    if (S.hump) torsoPts.push(...ell(S.hump));
    items.push({ pts: torsoPts, grad: [[0, CO.top], [0.38, CO.base], [0.78, CO.base], [1, CO.belly]], anchor: W([0, 0.6, 0]) });
    // tail
    items.push({ pts: sphPts(W(S.tail.c), S.tail.r * sz, 24), fill: CO.base, anchor: W([S.tail.c[0], S.tail.c[1], 0]), zBias: -0.01 });

    // ---- head: pivot carried by the neck; head rotation relative to the body
    const H = P.head || {};
    const Rh = M.mul(M.ry(H.yaw || 0), M.mul(M.rz(H.pitch || 0), M.rx(H.roll || 0)));
    const hp = S.headAt;
    const HW = (p) => W(V.add(hp, M.ap(Rh, p)), 1);              // head frame → world
    const neckB = V.add(hp, M.ap(Rh, [-0.07, -0.01, 0]));
    items.push({ pts: [...capPts(W(S.neck.a, 1), S.neck.ra * sz, W(neckB, 1), S.neck.rb * sz, 56)], fill: CO.base, anchor: W([0.6, 0.75, 0], 1) });
    items.push(headItem(S, CO, sz, H, HW, P));

    // ---- legs
    const L = P.legs || restLegs(S);
    for (const name of LEGS) {
      const front = name[0] === 'f', near = name[1] === 'l';
      const D = front ? S.fl : S.hl;
      const side = near ? 1 : -1;
      const root = [D.root[0], D.root[1], D.root[2] * side];
      const tgt = L[name];
      // the root rides with the trunk ('rear' lifts the shoulders): solve in the trunk-posed frame
      const rootP = posedLocal(root, front, flex, rear, hipPivot);
      const { mid, end } = ik2([rootP[0], rootP[1]], [tgt.x, tgt.y], D.l[0], D.l[1], D.bend);
      const ang = (tgt.curl || 0);
      const fdir = front ? [Math.cos(-ang * 1.1), Math.sin(-ang * 1.1)] : [Math.cos(ang * 0.9), Math.sin(ang * 0.9)];
      // the paw: forward along the ground, bent by curl (fronts flip the toes back, hinds point them down)
      const toe = front ? [end[0] + D.foot * fdir[0], end[1] - 0.018 + D.foot * fdir[1] * 0.6]
        : [end[0] + D.foot * fdir[0], end[1] - 0.012 + D.foot * fdir[1] * 0.6];
      const z = root[2];
      const P3 = (q) => V.add(pos, M.ap(Rb, V.mul([q[0], q[1] + bob, z], sz)));
      const j0 = P3(rootP), j1 = P3(mid), j2 = P3(end), j3 = P3(toe);
      const col = near ? CO.base : CO.far;
      const hulls = [capPts(j0, D.r[0] * sz, j1, D.r[1] * sz, 40), capPts(j1, D.r[1] * sz, j2, D.r[2] * sz, 40), capPts(j2, D.r[2] * sz, j3, D.r[3] * sz, 32)];
      items.push({ hulls, fill: col, anchor: V.lerp(j1, j2, 0.5), zBias: near ? 0.0 : 0 });
      // claws: short strokes off the toe, forward and down
      items.push(clawItem(j2, j3, D, S, CO, sz, near, front, Rb));
    }
    return items;
  }
  // a leg root in the trunk-posed body frame (before the body rotation)
  function posedLocal(p, front, flex, rear, hipPivot) {
    let q = p;
    if (front) q = [q[0] + flex, q[1], q[2]];
    if (rear) { const d = V.sub(q, hipPivot); q = V.add(hipPivot, M.ap(M.rz(rear * 0.2), d)); }
    return q;
  }

  function clawItem(j2, j3, D, S, CO, sz, near, front, Rb) {
    return {
      anchor: V.lerp(j2, j3, 0.9),
      zBias: 0.001,
      draw(g, cam) {
        const a = R3.proj(cam, j2), b = R3.proj(cam, j3);
        const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
        // the toe's front: the paw's direction; claws hang off its tip, curved down
        const ux = dx / l, uy = dy / l, k = b.k * sz;
        const len = S.claw.len * k * (front ? 1 : 0.7), w = S.claw.w * k;
        if (len < 1.2) return;
        g.fillStyle = near ? CO.claw : shade(CO.claw.startsWith('#') ? CO.claw : '#333333', 0.8);
        const r = D.r[3] * k;
        for (let i = 0; i < 3; i++) {
          const off = (i - 1) * r * 0.5;
          const bx = b.x + ux * r * 0.55 - uy * off * 0.3, by = b.y + uy * r * 0.55 + Math.abs(off) * 0.15 + r * 0.25;
          g.beginPath();
          g.moveTo(bx - uy * w * 0.5, by + ux * w * 0.5);
          g.quadraticCurveTo(bx + ux * len * 0.9, by + uy * len * 0.9 - len * 0.1, bx + ux * len, by + len * 0.45);
          g.quadraticCurveTo(bx + ux * len * 0.5, by + uy * len * 0.5 + w * 0.6, bx + uy * w * 0.5, by - ux * w * 0.5);
          g.closePath(); g.fill();
        }
      },
    };
  }

  // the head as one drawing, painted in its own order: far ear, head, tan muzzle, open mouth, jaw, nose, eyes, near ear
  function headItem(S, CO, sz, H, HW, P) {
    const anchor = HW([0.05, 0, 0]);
    return {
      anchor,
      draw(g, cam) {
        const pr = (p) => R3.proj(cam, p);
        const hullOf = (pts) => R3.hull(pts.map(pr));
        const E = (e, n = 90, f = 1) => ellPts([0, 0, 0], e.r.map((v) => v * f), M.I, n).map((p) => HW(V.add(e.c, p)));
        const cap = (c, n = 44) => [...sphPts([0, 0, 0], c.ra, n).map((p) => HW(V.add(c.a, p))), ...sphPts([0, 0, 0], c.rb, n).map((p) => HW(V.add(c.b, p)))];
        const jawAng = -(H.jaw || 0) * 0.55;
        const RJ = M.rz(jawAng);
        const jawPts = () => [...sphPts([0, 0, 0], S.jaw.ra, 40).map((p) => HW(V.add(S.jaw.hinge, M.ap(RJ, V.add(V.sub(S.jaw.a, S.jaw.hinge), p))))),
          ...sphPts([0, 0, 0], S.jaw.rb, 40).map((p) => HW(V.add(S.jaw.hinge, M.ap(RJ, V.add(V.sub(S.jaw.b, S.jaw.hinge), p)))))];
        // ears: discs; 'ears' 0 = up and forward, 1 = pinned back and flat
        const eb = H.ears || 0;
        const earPts = (side) => {
          // a thick oval ear: its broad face turned half forward, half out; 'ears' folds it back and down
          const e = S.ear, c = [e.c[0] - eb * 0.035, e.c[1] - eb * 0.04, e.c[2] * side];
          const N = V.norm(M.ap(M.rz(eb * 1.1), [e.n[0], e.n[1], e.n[2] * side]));
          const up0 = M.ap(M.rz(eb * 1.1), [-0.12, 1, 0]);
          const U = V.norm(V.sub(up0, V.mul(N, V.dot(up0, N)))), Rr = V.cross(U, N);
          const hh = e.h * (1 - eb * 0.2), out = [];
          for (const d of R3.dirs(60)) {
            const top = d[1] > 0 ? d[1] : 0;
            const q = V.add(V.add(V.mul(N, d[0] * 0.028), V.mul(U, d[1] * hh * (1 + e.point * 0.12 * top))), V.mul(Rr, d[2] * e.w * (1 - e.point * 0.22 * top)));
            out.push(HW(V.add(c, q)));
          }
          return out;
        };
        const zOf = (p) => R3.toCam(cam, p)[2];
        const nearSide = zOf(HW([0, 0, 0.1])) > zOf(HW([0, 0, -0.1])) ? 1 : -1;
        const fill = (polys, col) => { g.beginPath(); polys.forEach((h) => R3.smoothPath(g, h)); g.fillStyle = col; g.fill(); };
        // far ear
        fill([hullOf(earPts(-nearSide))], CO.ear);
        // head mass
        const headHulls = [];
        if (S.oneHull) headHulls.push(hullOf([...E(S.cranium), ...E(S.jowls), ...cap(S.muzzle)]));
        else {
          headHulls.push(hullOf([...E(S.cranium), ...E(S.jowls), ...(S.forehead ? E(S.forehead) : [])]));
          headHulls.push(hullOf(cap(S.muzzle)));
        }
        // jaw (open): drawn under the head so the gap shows as the mouth
        const jawOpen = (H.jaw || 0) > 0.02;
        const jawHull = hullOf(jawPts());
        if (jawOpen) {
          // mouth interior: between the snout's underside and the dropped jaw
          const mouth = hullOf([...cap({ a: S.jaw.a, ra: S.jaw.ra * 0.9, b: S.jaw.b, rb: S.jaw.rb * 0.9 }), ...jawPts()]);
          fill([mouth], '#5a1e1c');
          fill([jawHull], CO.muzzle);
        }
        const ys = headHulls.flat().map((q) => q.y), y0 = Math.min(...ys), y1 = Math.max(...ys);
        const gr = g.createLinearGradient(0, y0, 0, y1);
        gr.addColorStop(0, CO.top); gr.addColorStop(0.45, CO.base); gr.addColorStop(1, CO.belly);
        g.beginPath(); headHulls.forEach((h) => R3.smoothPath(g, h)); g.fillStyle = gr; g.fill();
        if (window.__boxes) {
          const m = g.getTransform(), Q = headHulls.flat().map((q) => [m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]);
          window.__boxes.push([Math.min(...Q.map((p) => p[0])), Math.min(...Q.map((p) => p[1])), Math.max(...Q.map((p) => p[0])), Math.max(...Q.map((p) => p[1])), (P.kind || 'black') + ' bear head', g.globalAlpha]);
        }
        // muzzle colour over the snout
        fill([hullOf(cap({ a: [Math.max(S.muzzle.a[0] + 0.02, S.eye.c[0] + 0.07), S.muzzle.a[1] - 0.008, 0], ra: S.muzzle.ra * 0.9, b: S.muzzle.b, rb: S.muzzle.rb }))], CO.muzzle);
        if (!jawOpen) fill([jawHull], CO.muzzle);
        // teeth when open: a canine at each side of each jaw (in a head-on view they stand apart, not in one stack)
        if (jawOpen) {
          const kk = (H.jaw || 0);
          g.fillStyle = '#f4efe4';
          for (const sd of [-1, 1]) {
            const up = pr(HW([S.muzzle.b[0] - 0.035, S.muzzle.b[1] - S.muzzle.rb * 0.75, 0.026 * sd]));
            const lo = pr(HW(V.add(S.jaw.hinge, M.ap(RJ, V.sub([S.jaw.b[0] - 0.04, S.jaw.b[1] + S.jaw.rb * 0.6, 0.022 * sd], S.jaw.hinge)))));
            for (const [p, dir] of [[up, 1], [lo, -1]]) {
              const k = p.k * 0.012 * sz;
              g.beginPath(); g.moveTo(p.x - k, p.y); g.lineTo(p.x + k, p.y); g.lineTo(p.x, p.y + dir * k * 2.4 * Math.min(1, kk * 1.5)); g.closePath(); g.fill();
            }
          }
        }
        // nose
        const nz = pr(HW(S.nose.c));
        g.beginPath(); g.ellipse(nz.x, nz.y, S.nose.r * nz.k * sz * 1.05, S.nose.r * nz.k * sz * 0.82, 0, 0, 2 * PI); g.fillStyle = CO.nose; g.fill();
        // eyes: drawn when their side faces the camera
        for (const side of [1, -1]) {
          const ec = [S.eye.c[0], S.eye.c[1], S.eye.c[2] * side];
          const facing = zOf(HW(V.add(ec, [0, 0, 0.03 * side]))) - zOf(HW(ec));
          if (facing < -0.002 * sz) continue;
          const e = pr(HW(ec)), r = S.eye.r * e.k * sz;
          g.beginPath(); g.ellipse(e.x, e.y, r * 1.1, r, 0, 0, 2 * PI); g.fillStyle = '#17100c'; g.fill();
          g.beginPath(); g.arc(e.x + r * 0.35, e.y - r * 0.35, r * 0.32, 0, 2 * PI); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill();
        }
        // near ear (with its inner colour)
        const ne = hullOf(earPts(nearSide));
        fill([ne], CO.base);
        const cx = ne.reduce((s, q) => s + q.x, 0) / ne.length, cy = ne.reduce((s, q) => s + q.y, 0) / ne.length;
        fill([ne.map((q) => ({ x: cx + (q.x - cx) * 0.55, y: cy + (q.y - cy) * 0.55 + 1 }))], CO.ear);
      },
    };
  }

  // a soft ground shadow under a bear (draw before it)
  function shadow(g, cam, P, k = 1) {
    const S = SPECIES[P.kind || 'black'], sz = (P.size ?? 1) * S.scale;
    const Rb = M.ry(P.yaw || 0), pos = P.pos || [0, 0, 0];
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 2 * PI;
      pts.push(R3.proj(cam, V.add(pos, M.ap(Rb, [Math.cos(a) * 0.62 * sz - 0.03, 0.002, Math.sin(a) * 0.3 * sz]))));
    }
    g.save(); g.globalAlpha *= 0.2 * k; g.fillStyle = '#1d2b12';
    g.beginPath(); R3.smoothPath(g, pts); g.fill(); g.restore();
  }

  function headPoint(P, p) {
    const S = SPECIES[P.kind || 'black'], sz = (P.size ?? 1) * S.scale;
    const Rb = M.mul(M.ry(P.yaw || 0), M.mul(M.rz(P.pitch || 0), M.rx(P.roll || 0)));
    const pos = P.pos || [0, 0, 0], bob = P.bob || 0, rear = P.rear || 0, flex = P.flex || 0;
    const H = P.head || {};
    const Rh = M.mul(M.ry(H.yaw || 0), M.mul(M.rz(H.pitch || 0), M.rx(H.roll || 0)));
    let q = V.add(S.headAt, M.ap(Rh, p));
    q = [q[0] + flex, q[1], q[2]];
    if (rear) { const hp = [-0.42, 0.56, 0]; q = V.add(hp, M.ap(M.rz(rear * 0.2), V.sub(q, hp))); }
    q = [q[0], q[1] + bob, q[2]];
    return V.add(pos, M.ap(Rb, V.mul(q, sz)));
  }
  // the near ear's outline in screen space (the same ear the head drawing paints), for tracing on the plate
  function earOutline(P, cam) {
    const S = SPECIES[P.kind || 'black'], e = S.ear, eb = (P.head && P.head.ears) || 0;
    const zOf = (p) => R3.toCam(cam, p)[2];
    const side = zOf(headPoint(P, [0, 0, 0.1])) > zOf(headPoint(P, [0, 0, -0.1])) ? 1 : -1;
    const c = [e.c[0] - eb * 0.035, e.c[1] - eb * 0.04, e.c[2] * side];
    const N = V.norm(M.ap(M.rz(eb * 1.1), [e.n[0], e.n[1], e.n[2] * side]));
    const up0 = M.ap(M.rz(eb * 1.1), [-0.12, 1, 0]);
    const U = V.norm(V.sub(up0, V.mul(N, V.dot(up0, N)))), Rr = V.cross(U, N);
    const hh = e.h * (1 - eb * 0.2), pts = [];
    for (const d of R3.dirs(60)) {
      const top = d[1] > 0 ? d[1] : 0;
      const q = V.add(V.add(V.mul(N, d[0] * 0.028), V.mul(U, d[1] * hh * (1 + e.point * 0.12 * top))), V.mul(Rr, d[2] * e.w * (1 - e.point * 0.22 * top)));
      pts.push(R3.proj(cam, headPoint(P, V.add(c, q))));
    }
    return R3.hull(pts);
  }
  window.BEAR = { SPECIES, COATS, build, gait, restLegs, shadow, headPoint, earOutline };
})();
