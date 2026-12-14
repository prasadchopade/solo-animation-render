// people.js — you (POV boot and fist; lying face-down from above; sitting up, from behind), the jockey and the season's
// thief, built like the bears: capsules in 3D, drawn flat. Arms and legs are two bones with an elbow or knee, solved by
// IK toward a target with a pole that keeps the joint on its natural side; hands are fixed poses swapped whole.
(() => {
  const { V, M, ellPts, sphPts, capPts } = window.R3;
  const PI = Math.PI;

  const SKIN = '#b07a55', SKIN_SH = '#93633f';
  const COL = {
    jacket: '#1f8a9a', jacketSh: '#176c79', pants: '#6f6a3e', pantsSh: '#585430', boot: '#3d4b5c', bootSole: '#1e242b', bootLace: '#d8c39a',
    pack: '#e0612c', packSh: '#b84d22', cap: '#2a6fb5', hair: '#2a1d16', sock: '#d9d2c3',
  };

  // two-bone IK in 3D: root a, target t, lengths l1 l2, pole p (where the middle joint should point)
  function ik3(a, t, l1, l2, pole) {
    let d = V.sub(t, a), dist = V.len(d);
    const maxd = (l1 + l2) * 0.999, mind = Math.abs(l1 - l2) + 1e-4;
    if (dist > maxd) { d = V.mul(V.norm(d), maxd); dist = maxd; }
    if (dist < mind) { d = V.mul(V.norm(d), mind); dist = mind; }
    const end = V.add(a, d), u = V.norm(d);
    const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    let pv = V.sub(pole, a); pv = V.sub(pv, V.mul(u, V.dot(pv, u)));
    const pn = V.len(pv) > 1e-6 ? V.norm(pv) : [0, 1, 0];
    return { mid: V.add(V.add(a, V.mul(u, x)), V.mul(pn, h)), end };
  }
  const cap = (a, ra, b, rb, n = 36) => capPts(a, ra, b, rb, n);

  // ---- POV: your right leg (kick). hip, boot target, pole: the knee points up and out
  function povLeg(hip, foot, pole, o = {}) {
    const { mid: knee, end } = ik3(hip, foot, 0.46, 0.45, pole);
    const dir = V.norm(V.sub(end, knee));
    const toe = V.add(end, V.mul(V.norm(V.add(V.mul(dir, 0.35), o.toeDir || [0, 0.9, -0.2])), 0.2));
    return [
      { hulls: [cap(hip, 0.11, knee, 0.085)], fill: COL.pants, anchor: V.lerp(hip, knee, 0.5) },
      { hulls: [cap(knee, 0.085, end, 0.06)], fill: COL.pantsSh, anchor: V.lerp(knee, end, 0.6) },
      // the boot: a heel block and the toe, with its sole facing out along the kick
      { hulls: [cap(V.lerp(knee, end, 0.86), 0.068, end, 0.074, 30), cap(end, 0.075, toe, 0.06, 30)], fill: COL.boot, anchor: V.lerp(end, toe, 0.5), zBias: 0.01 },
      { draw: soleDraw(end, toe), anchor: V.lerp(end, toe, 0.5), zBias: 0.02 },
    ];
  }
  function soleDraw(heel, toe) {
    return (g, cam) => {
      const a = R3.proj(cam, heel), b = R3.proj(cam, toe);
      const k = (a.k + b.k) / 2, w = 0.055 * k;
      const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      g.save(); g.fillStyle = COL.bootSole; g.globalAlpha *= 0.9;
      g.beginPath(); g.moveTo(a.x + nx * w, a.y + ny * w); g.lineTo(b.x + nx * w * 0.8, b.y + ny * w * 0.8);
      g.lineTo(b.x - nx * w * 0.8, b.y - ny * w * 0.8); g.lineTo(a.x - nx * w, a.y - ny * w); g.closePath(); g.fill();
      // tread lines
      g.strokeStyle = '#4b3a2c'; g.lineWidth = Math.max(1, w * 0.18);
      for (let i = 1; i < 5; i++) { const u = i / 5; const x = a.x + dx * u, y = a.y + dy * u; g.beginPath(); g.moveTo(x + nx * w * 0.8, y + ny * w * 0.8); g.lineTo(x - nx * w * 0.8, y - ny * w * 0.8); g.stroke(); }
      g.restore();
    };
  }

  // ---- POV: your right arm (punch / guard). shoulder, fist target, pole: the elbow points down and out
  function povArm(shoulder, fist, pole, o = {}) {
    const { mid: elbow, end } = ik3(shoulder, fist, 0.31, 0.29, pole);
    const fwd = V.norm(V.sub(end, elbow));
    const fc = V.add(end, V.mul(fwd, 0.045));
    return [
      { hulls: [cap(shoulder, 0.085, elbow, 0.068)], fill: COL.jacket, anchor: V.lerp(shoulder, elbow, 0.5) },
      { hulls: [cap(elbow, 0.068, V.lerp(elbow, end, 0.82), 0.056)], fill: COL.jacketSh, anchor: V.lerp(elbow, end, 0.5) },
      { hulls: [cap(V.lerp(elbow, end, 0.8), 0.04, end, 0.036, 24)], fill: SKIN_SH, anchor: V.lerp(elbow, end, 0.9) },
      { draw: fistDraw(fc, fwd), anchor: fc, zBias: 0.01 },
    ];
  }
  // a fist: a fixed pose (the knuckles toward the target, the thumb across), sized by distance
  function fistDraw(c, fwd) {
    return (g, cam) => {
      const p = R3.proj(cam, c), f2 = R3.proj(cam, V.add(c, V.mul(fwd, 0.05)));
      const k = p.k, r = 0.05 * k;
      const ang = Math.atan2(f2.y - p.y, f2.x - p.x);
      g.save(); g.translate(p.x, p.y); g.rotate(ang);
      // the fist block
      g.fillStyle = SKIN; g.beginPath(); K.rrect(g, -r * 0.9, -r * 0.95, r * 1.85, r * 1.9, r * 0.55); g.fill();
      // four knuckles on the front edge
      g.fillStyle = '#c48a62';
      for (let i = 0; i < 4; i++) { const y = -r * 0.72 + i * r * 0.48; g.beginPath(); g.ellipse(r * 0.82, y, r * 0.2, r * 0.22, 0, 0, 2 * PI); g.fill(); }
      // finger creases
      g.strokeStyle = SKIN_SH; g.lineWidth = Math.max(1, r * 0.07);
      for (let i = 1; i < 4; i++) { const y = -r * 0.95 + i * r * 0.48; g.beginPath(); g.moveTo(r * 0.15, y); g.lineTo(r * 0.92, y); g.stroke(); }
      // the thumb across the front
      g.fillStyle = '#a8724f'; g.beginPath(); g.ellipse(r * 0.35, r * 0.62, r * 0.5, r * 0.2, -0.25, 0, 2 * PI); g.fill();
      g.restore();
    };
  }
  const K = { rrect: (g, x, y, w, h, r) => window.KIT.rrect(g, x, y, w, h, r) };

  // ---- you, lying face-down in the play-dead pose (NPS): hands clasped behind the neck, legs spread, pack on.
  // origin = where your hips are; the body lies along -z (head toward -z) on the ground
  function lyingYou(o = {}) {
    const P = o.pos || [0, 0, 0], br = o.breathe || 0, Ry = M.ry(o.yaw || 0);
    const at = (x, y, z) => V.add(P, M.ap(Ry, [x, y, z]));
    const items = [];
    const torsoA = at(0, 0.11, 0.0), torsoB = at(0, 0.13 + br * 0.01, -0.5);
    const head = at(0, 0.12, -0.74);
    // legs spread in a V
    for (const s of [-1, 1]) {
      const hip = at(0.1 * s, 0.1, 0.05), knee = at(0.24 * s, 0.08, 0.48), ank = at(0.36 * s, 0.07, 0.9);
      items.push({ hulls: [cap(hip, 0.1, knee, 0.08), cap(knee, 0.08, ank, 0.06)], fill: COL.pants, anchor: knee });
      items.push({ hulls: [cap(ank, 0.065, at(0.39 * s, 0.09, 1.02), 0.06)], fill: COL.boot, anchor: ank });
    }
    items.push({ hulls: [cap(torsoA, 0.17, torsoB, 0.2)], fill: COL.jacket, anchor: V.lerp(torsoA, torsoB, 0.5) });
    // the pack on the back
    items.push({ pts: [...ellPts(at(0, 0.32, -0.28), [0.17, 0.13, 0.25], M.I, 80)], fill: COL.pack, anchor: at(0, 0.4, -0.28) });
    items.push({ pts: [...ellPts(at(0, 0.36, -0.12), [0.12, 0.08, 0.08], M.I, 40)], fill: COL.packSh, anchor: at(0, 0.46, -0.12) });
    // head (face down) with a cap
    items.push({ pts: sphPts(head, 0.115, 60), fill: COL.hair, anchor: at(0, 0.2, -0.74), probe: 'your head' });
    items.push({ pts: [...ellPts(at(0, 0.18, -0.76), [0.12, 0.06, 0.12], M.I, 50)], fill: COL.cap, anchor: at(0, 0.3, -0.76) });
    // arms: elbows out, forearms back, hands clasped on the back of the neck
    for (const s of [-1, 1]) {
      const sh = at(0.2 * s, 0.17, -0.55), el = at(0.36 * s, 0.2, -0.78), hand = at(0.05 * s, 0.24, -0.66);
      items.push({ hulls: [cap(sh, 0.07, el, 0.06), cap(el, 0.06, hand, 0.045)], fill: COL.jacketSh, anchor: el, zBias: 0.01 });
      items.push({ pts: sphPts(hand, 0.05, 30), fill: SKIN, anchor: V.add(hand, [0, 0.05, 0]), zBias: 0.02 });
    }
    return items;
  }

  // ---- you, on your back, fighting: origin at your hips, body along +x (head toward +x), face up.
  // kick: 0 rest → 1 boot at `kickAt`; punch: 0 guard → 1 fist at `punchAt`. Knee and elbow poles keep the joints natural.
  function backYou(o = {}) {
    const P = o.pos || [0, 0, 0], Ry = M.ry(o.yaw || 0), mz = o.mirror || 1;
    const at = (p) => V.add(P, M.ap(Ry, [p[0], p[1], p[2] * mz]));
    const items = [];
    const lift = o.lift || 0;                                            // shoulders off the ground (bracing)
    const hip = at([0, 0.13, 0]), chest = at([0.42, 0.17 + lift * 0.12, 0]), headC = at([0.66, 0.25 + lift * 0.24, 0]);
    // the pack, squashed under your shoulders
    items.push({ pts: ellPts(at([0.38, 0.09, 0]), [0.28, 0.08, 0.22], M.I, 60), fill: COL.packSh, anchor: at([0.38, 0.0, 0]) });
    // legs: the left one bent and planted; the right one kicks
    const lHip = at([0, 0.12, 0.11]), lFoot = at([-0.55, 0.06, 0.2]);
    const lk = ik3(lHip, lFoot, 0.44, 0.43, at([-0.2, 0.9, 0.25]));
    items.push({ hulls: [cap(lHip, 0.1, lk.mid, 0.08), cap(lk.mid, 0.08, lk.end, 0.06)], fill: COL.pantsSh, anchor: lk.mid });
    items.push({ hulls: [cap(lk.end, 0.066, at([-0.65, 0.06, 0.2]), 0.06)], fill: COL.boot, anchor: lk.end });
    const rHip = at([0, 0.12, -0.11]);
    const rest = at([-0.42, 0.42, -0.14]), kickT = o.kickAt || at([-0.6, 0.6, -0.12]);
    const kk = Math.max(0, Math.min(1, o.kick || 0)), wind = Math.max(0, -(o.kick || 0));
    const foot = V.add(V.lerp(rest, kickT, kk), at([0.18 * wind, 0.12 * wind, 0]).map((v, i) => v - P[i]));
    const rk = ik3(rHip, foot, 0.44, 0.43, at([0.1, 1.2, -0.3]));
    items.push({ hulls: [cap(rHip, 0.1, rk.mid, 0.08), cap(rk.mid, 0.08, rk.end, 0.06)], fill: COL.pants, anchor: rk.mid, zBias: 0.01 });
    const sole = V.add(rk.end, V.mul(V.norm(V.sub(rk.end, rk.mid)), 0.08));
    items.push({ hulls: [cap(rk.end, 0.068, sole, 0.072, 24), cap(V.lerp(rk.end, sole, 0.5), 0.06, V.add(V.lerp(rk.end, sole, 0.5), at([0, 0.13, 0]).map((v, i) => v - P[i])), 0.055, 24)], fill: COL.boot, anchor: sole, zBias: 0.02 });
    // torso, head with the cap on the ground behind it
    items.push({ hulls: [cap(hip, 0.16, chest, 0.19)], fill: COL.jacket, anchor: V.lerp(hip, chest, 0.5) });
    items.push({ pts: sphPts(headC, 0.11, 60), fill: SKIN, anchor: headC, zBias: 0.005, probe: 'your head' });
    // hair over the back and crown (away from the bear); the face, in profile, looks down your body at it
    const hd = (dx, dy, dz) => V.add(headC, M.ap(Ry, [dx, dy, dz * mz]));
    items.push({ pts: ellPts(hd(0.07, 0.035, 0), [0.07, 0.088, 0.108], M.I, 50), fill: COL.hair, anchor: hd(0.11, 0.0, 0), zBias: 0.004 });
    items.push({ anchor: hd(-0.05, 0.0, 0.2), zBias: 0.03, draw(g, cam) {
      const pr = (q) => R3.proj(cam, q);
      const zc = (q) => R3.toCam(cam, q)[2];
      const sd = zc(hd(0, 0, 0.1)) > zc(hd(0, 0, -0.1)) ? 1 : -1;            // the side of the face toward the lens
      const e = pr(hd(-0.07, 0.035, 0.055 * sd)), k = e.k;
      g.fillStyle = '#20150f'; g.beginPath(); g.ellipse(e.x, e.y, Math.max(1.6, 0.013 * k), Math.max(2, 0.016 * k), 0, 0, 2 * Math.PI); g.fill();
      const b0 = pr(hd(-0.05, 0.065, 0.05 * sd)), b1 = pr(hd(-0.095, 0.058, 0.045 * sd));
      g.strokeStyle = '#2a1d16'; g.lineWidth = Math.max(1.6, 0.011 * k); g.lineCap = 'round'; g.beginPath(); g.moveTo(b0.x, b0.y); g.lineTo(b1.x, b1.y); g.stroke();
      const n = pr(hd(-0.115, 0.0, 0.03 * sd)); g.fillStyle = SKIN_SH; g.beginPath(); g.arc(n.x, n.y, Math.max(1.6, 0.02 * k), 0, 2 * Math.PI); g.fill();
      const m0 = pr(hd(-0.1, -0.05, 0.04 * sd)), m1 = pr(hd(-0.08, -0.06, 0.06 * sd));
      g.strokeStyle = '#6b3d2c'; g.lineWidth = Math.max(1.6, 0.01 * k); g.beginPath(); g.moveTo(m0.x, m0.y); g.lineTo(m1.x, m1.y); g.stroke();
      const ear = pr(hd(0.0, 0.0, 0.105 * sd)); g.fillStyle = SKIN_SH; g.beginPath(); g.ellipse(ear.x, ear.y, Math.max(1.6, 0.02 * k), Math.max(2, 0.03 * k), 0, 0, 2 * Math.PI); g.fill();
    } });
    const capAt = at([0.9, 0.05, 0.2]);
    items.push({ pts: ellPts(capAt, [0.12, 0.055, 0.11], M.I, 40), fill: COL.cap, anchor: capAt });
    items.push({ pts: ellPts(V.add(capAt, [0.1, -0.03, 0]), [0.09, 0.015, 0.08], M.I, 30), fill: '#225c97', anchor: V.add(capAt, [0.1, -0.03, 0]), zBias: -0.01 });
    items.push({ pts: ellPts(V.add(headC, at([0.06, -0.045, 0]).map((v, i) => v - P[i])), [0.075, 0.07, 0.105], M.I, 40), fill: COL.hair, anchor: V.add(headC, at([0.1, -0.12, 0]).map((v, i) => v - P[i])), zBias: -0.02 });
    // arms: left guards the face (fist near the jaw), right punches
    const lSh = at([0.5, 0.22 + lift * 0.1, 0.17]), lFist = at([0.36, 0.5 + lift * 0.1, 0.16]);
    const la = ik3(lSh, lFist, 0.3, 0.28, at([0.4, 0.3, 0.5]));
    items.push({ hulls: [cap(lSh, 0.07, la.mid, 0.058), cap(la.mid, 0.058, la.end, 0.045)], fill: COL.jacketSh, anchor: la.mid, zBias: 0.02 });
    items.push({ draw: fistDraw(la.end, V.norm(V.sub(la.end, la.mid))), anchor: la.end, zBias: 0.03 });
    const rSh = at([0.5, 0.22 + lift * 0.1, -0.17]);
    const guard = at([0.38, 0.52 + lift * 0.1, -0.12]), punchT = o.punchAt || at([0.1, 0.9, -0.15]);
    const pk = Math.max(0, Math.min(1, o.punch || 0)), pw = Math.max(0, -(o.punch || 0));
    const fist = V.add(V.lerp(guard, punchT, pk), at([0.12 * pw, -0.06 * pw, -0.08 * pw]).map((v, i) => v - P[i]));
    const ra = ik3(rSh, fist, 0.3, 0.28, at([0.6, 0.1, -0.6]));
    items.push({ hulls: [cap(rSh, 0.07, ra.mid, 0.058), cap(ra.mid, 0.058, ra.end, 0.045)], fill: COL.jacket, anchor: ra.mid, zBias: 0.03 });
    items.push({ draw: fistDraw(V.add(ra.end, V.mul(V.norm(V.sub(ra.end, ra.mid)), 0.04)), V.norm(V.sub(ra.end, ra.mid))), anchor: ra.end, zBias: 0.04 });
    return items;
  }

  // ---- you, sitting up on the trail, seen from behind (the wide end). origin at your hips
  function sittingYou(o = {}) {
    const P = o.pos || [0, 0, 0], lean = o.lean ?? 0.25, br = o.breathe || 0;
    const at = (p) => V.add(P, p);
    const R = M.rx(-lean);                                     // leaning back: the shoulders come toward the camera (+z)
    const up = (p) => at(M.ap(R, p));
    const items = [];
    const hip = at([0, 0.12, 0]), sh = up([0, 0.55 + br * 0.006, 0]), headC = up([0, 0.78, -0.02]);
    // legs stretched ahead along the trail (-z)
    for (const s of [-1, 1]) {
      const h = at([0.11 * s, 0.1, 0]), kn = at([0.14 * s, 0.16, -0.42]), an = at([0.15 * s, 0.08, -0.82]);
      items.push({ hulls: [cap(h, 0.1, kn, 0.08), cap(kn, 0.08, an, 0.062)], fill: COL.pants, anchor: kn });
      items.push({ hulls: [cap(an, 0.065, at([0.16 * s, 0.13, -0.95]), 0.06)], fill: COL.boot, anchor: an });
    }
    items.push({ hulls: [cap(hip, 0.17, sh, 0.19)], fill: COL.jacket, anchor: V.lerp(hip, sh, 0.5) });
    // arms propped behind on the ground, elbows a little bent
    for (const s of [-1, 1]) {
      const shoulder = up([0.2 * s, 0.5, 0]), hand = at([0.3 * s, 0.04, 0.28]);
      const { mid: el, end } = ik3(shoulder, hand, 0.31, 0.29, at([0.6 * s, 0.4, 0.2]));
      items.push({ hulls: [cap(shoulder, 0.07, el, 0.058), cap(el, 0.058, end, 0.045)], fill: COL.jacketSh, anchor: el, zBias: 0.02 });
      items.push({ pts: [...ellPts(end, [0.05, 0.03, 0.06], M.I, 30)], fill: SKIN, anchor: end, zBias: 0.03 });
    }
    // pack, head, cap (brim forward)
    items.push({ pts: [...ellPts(up([0, 0.46, 0.17]), [0.19, 0.25, 0.12], M.I, 80)], fill: COL.pack, anchor: up([0, 0.46, 0.4]), zBias: 0.05 });
    items.push({ pts: sphPts(headC, 0.11, 60), fill: COL.hair, anchor: up([0, 0.78, 0.1]), zBias: 0.03, probe: 'your head' });
    items.push({ pts: [...ellPts(up([0, 0.83, 0.01]), [0.112, 0.07, 0.112], M.I, 50)], fill: COL.hair, anchor: up([0, 0.9, 0.12]), zBias: 0.04 });
    return items;
  }

  // ---- the season's thief, tiny in a crowd: maroon cap with its brim, a glass of chai going to his lips (2D, px)
  function thief(g, x, y, s, sip) {
    g.save(); g.translate(x, y); g.scale(s, s);
    // shoulders and shirt
    g.fillStyle = '#d9cfb8'; g.beginPath(); g.ellipse(0, 22, 15, 13, 0, Math.PI, 2 * Math.PI); g.fill(); g.fillRect(-15, 22, 30, 14);
    // face
    g.fillStyle = '#9a6a48'; g.beginPath(); g.ellipse(0, 4, 8.5, 10, 0, 0, 2 * Math.PI); g.fill();
    // the maroon cap with a brim
    g.fillStyle = '#7b1e2b'; g.beginPath(); g.ellipse(0, -3, 9.5, 6.5, 0, Math.PI, 2 * Math.PI); g.fill();
    g.fillRect(-9.5, -4, 19, 2.6); g.beginPath(); g.ellipse(6, -2.4, 9, 2.2, 0, 0, 2 * Math.PI); g.fill();
    // the mole
    g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(-3.6, 7.5, 0.9, 0, 2 * Math.PI); g.fill();
    // an arm raising a glass of chai (two bones: shoulder, elbow, hand)
    const sh = [9, 18], hand = [3 + 2 * (1 - sip), 10 + 10 * (1 - sip)];
    const el = [14, 20 - 4 * sip];
    g.strokeStyle = '#d9cfb8'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(sh[0], sh[1]); g.lineTo(el[0], el[1]); g.lineTo(hand[0], hand[1]); g.stroke();
    g.fillStyle = 'rgba(245,230,200,0.9)'; g.fillRect(hand[0] - 3, hand[1] - 7, 6, 8);
    g.fillStyle = '#b5773d'; g.fillRect(hand[0] - 3, hand[1] - 4, 6, 5);
    g.restore();
  }

  window.PEOPLE = { COL, SKIN, ik3, povLeg, povArm, lyingYou, backYou, sittingYou, thief };
})();
