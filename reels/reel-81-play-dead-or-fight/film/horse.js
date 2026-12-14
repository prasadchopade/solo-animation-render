// horse.js — the racehorse and its jockey for the photo finish, built like the bears (r3.js primitives, drawn flat),
// galloping by the same paw-target gait idea: each hoof is planted while the body passes over it, then swung forward.
(() => {
  const { V, M, ellPts, sphPts, capPts, ik2 } = window.R3;
  const PI = Math.PI;
  const H = {
    chest: { c: [0.55, 1.24, 0], r: [0.36, 0.33, 0.27] },
    mid: { c: [0.0, 1.22, 0], r: [0.44, 0.31, 0.3] },
    rump: { c: [-0.56, 1.3, 0], r: [0.35, 0.33, 0.29] },
    fl: { root: [0.55, 1.04, 0.15], l: [0.4, 0.42], cannon: 0.3, r: [0.12, 0.07, 0.05, 0.042], bend: -1, rest: [0.6, 0.33] },
    hl: { root: [-0.62, 1.08, 0.15], l: [0.5, 0.46], cannon: 0.32, r: [0.17, 0.085, 0.05, 0.042], bend: 1, rest: [-0.72, 0.35] },
  };
  const COL = { coat: '#7a3f1d', coatTop: '#97552b', coatSh: '#5e2f14', far: '#4c2510', mane: '#1d1411', hoof: '#2a2420', blaze: '#f1ece2' };
  const LEGS = ['fl', 'fr', 'hl', 'hr'];
  const OFF = { hl: 0.0, hr: 0.1, fl: 0.5, fr: 0.6 }, DUTY = 0.3, SWEEP = 1.0, LIFT = 0.34;

  function legTargets(phase) {
    const out = {};
    for (const L of LEGS) {
      const D = L[0] === 'f' ? H.fl : H.hl;
      let u = (((phase - OFF[L]) % 1) + 1) % 1;
      const rx = D.rest[0] + (L[1] === 'r' ? (L[0] === 'f' ? -0.05 : 0.05) : 0), ry = D.rest[1];
      if (u < DUTY) { const k = u / DUTY; out[L] = { x: rx + SWEEP * (0.5 - k), y: ry, fold: 0 }; }
      else { const k = (u - DUTY) / (1 - DUTY), e = k * k * (3 - 2 * k); out[L] = { x: rx + SWEEP * (-0.5 + e), y: ry + LIFT * Math.sin(PI * k), fold: Math.sin(PI * k) }; }
    }
    return out;
  }

  // P: { pos, phase, size, frozen }
  function build(P) {
    const pos = P.pos || [0, 0, 0], sz = P.size ?? 1, ph = P.phase || 0;
    const w = 2 * PI * ph, bob = 0.05 * Math.sin(w - 0.5), pitch = 0.05 * Math.sin(w + 0.3);
    const Rb = M.rz(pitch);
    const W = (p) => V.add(pos, M.ap(Rb, V.mul([p[0], p[1] + bob, p[2]], sz)));
    const items = [];
    const ell = (E) => ellPts([0, 0, 0], E.r, M.I, 110).map((p) => W(V.add(E.c, p)));
    items.push({ pts: [...ell(H.chest), ...ell(H.mid), ...ell(H.rump)], grad: [[0, COL.coatTop], [0.45, COL.coat], [1, COL.coatSh]], anchor: W([0, 1.2, 0]) });
    // neck stretched forward, head low and long (racing)
    const n0 = W([0.72, 1.42, 0]), n1 = W([1.18, 1.72, 0]);
    items.push({ pts: capPts(n0, 0.21 * sz, n1, 0.13 * sz, 50), fill: COL.coat, anchor: W([0.95, 1.55, 0]) });
    const h0 = W([1.16, 1.76, 0]), h1 = W([1.6, 1.56, 0]);
    items.push({ pts: [...capPts(h0, 0.12 * sz, h1, 0.075 * sz, 40), ...sphPts(W([1.22, 1.68, 0]), 0.12 * sz, 30)], fill: COL.coat, anchor: W([1.35, 1.65, 0.02]) });
    items.push({
      anchor: W([1.4, 1.65, 0.2]), draw(g, cam) {
        const pr = (p) => R3.proj(cam, W(p));
        // mane along the top of the neck, ears, the blaze, eye, nostril
        g.fillStyle = COL.mane;
        g.beginPath(); const m = [[0.7, 1.62], [0.88, 1.75], [1.05, 1.86], [1.17, 1.92], [1.12, 1.82], [0.95, 1.7], [0.78, 1.58]].map(([x, y]) => pr([x, y, 0.05]));
        g.moveTo(m[0].x, m[0].y); m.forEach((q) => g.lineTo(q.x, q.y)); g.closePath(); g.fill();
        for (const dz of [-0.04, 0.04]) { const b = pr([1.12, 1.88, dz]), t = pr([1.1, 2.02, dz]); g.fillStyle = dz > 0 ? COL.coat : COL.far; g.beginPath(); g.moveTo(b.x - 6, b.y); g.lineTo(t.x, t.y); g.lineTo(b.x + 6, b.y); g.closePath(); g.fill(); }
        const bl = [[1.3, 1.72], [1.58, 1.6], [1.56, 1.55], [1.3, 1.67]].map(([x, y]) => pr([x, y, 0.1]));
        g.fillStyle = COL.blaze; g.beginPath(); g.moveTo(bl[0].x, bl[0].y); bl.forEach((q) => g.lineTo(q.x, q.y)); g.closePath(); g.fill();
        const e = pr([1.27, 1.78, 0.1]); g.fillStyle = '#120c09'; g.beginPath(); g.arc(e.x, e.y, 0.022 * e.k * sz, 0, 2 * PI); g.fill();
        const n = pr([1.58, 1.58, 0.06]); g.beginPath(); g.ellipse(n.x, n.y, 0.018 * n.k * sz, 0.012 * n.k * sz, 0.4, 0, 2 * PI); g.fill();
      },
    });
    // tail streaming back
    items.push({ anchor: W([-0.95, 1.3, -0.05]), draw(g, cam) {
      const pr = (p) => R3.proj(cam, W(p));
      const a = pr([-0.92, 1.45, 0]), b = pr([-1.3, 1.25 + 0.06 * Math.sin(w), 0]), c = pr([-1.55, 1.05 + 0.08 * Math.sin(w + 1), 0]);
      g.fillStyle = COL.mane; g.beginPath(); g.moveTo(a.x, a.y - 8); g.quadraticCurveTo(b.x, b.y - 14, c.x, c.y); g.quadraticCurveTo(b.x + 10, b.y + 16, a.x + 6, a.y + 12); g.closePath(); g.fill();
    } });
    // legs: upper (IK), lower, cannon down to the hoof
    const T = legTargets(ph);
    for (const L of LEGS) {
      const front = L[0] === 'f', near = L[1] === 'l', D = front ? H.fl : H.hl;
      const z = D.root[2] * (near ? 1 : -1);
      const tgt = T[L];
      const { mid, end } = ik2([D.root[0], D.root[1]], [tgt.x, tgt.y], D.l[0], D.l[1], D.bend);
      // the cannon hangs from the fetlock-end; folded back in the swing
      const fa = -PI / 2 + (front ? -1 : 0.6) * tgt.fold * 1.2;
      const hoof = [end[0] + Math.cos(fa) * D.cannon, end[1] + Math.sin(fa) * D.cannon];
      const P3 = (q) => V.add(pos, M.ap(Rb, V.mul([q[0], q[1] + bob, z], sz)));
      const j0 = P3(D.root), j1 = P3(mid), j2 = P3(end), j3 = P3(hoof);
      items.push({ hulls: [capPts(j0, D.r[0] * sz, j1, D.r[1] * sz, 32), capPts(j1, D.r[1] * sz, j2, D.r[2] * sz, 32), capPts(j2, D.r[2] * sz, j3, D.r[3] * sz, 28)], fill: near ? COL.coat : COL.far, anchor: j1 });
      items.push({ pts: sphPts(j3, 0.055 * sz, 20), fill: COL.hoof, anchor: j3, zBias: 0.001 });
    }
    // the jockey, crouched over the withers in magenta and yellow silks
    items.push(...jockey(W, sz, ph));
    return items;
  }

  function jockey(W, sz, ph) {
    const bounce = 0.03 * Math.sin(2 * PI * ph * 2);
    const J = (p) => W([p[0], p[1] + bounce, p[2]]);
    const hip = J([0.15, 1.85, 0]), sh = J([0.55, 2.02, 0]), head = J([0.72, 2.14, 0]);
    const items = [];
    for (const s of [1, -1]) {
      const knee = J([0.45, 1.78, 0.2 * s]), foot = J([0.36, 1.48, 0.22 * s]);
      items.push({ hulls: [capPts(J([0.15, 1.85, 0.1 * s]), 0.09 * sz, knee, 0.07 * sz, 24), capPts(knee, 0.07 * sz, foot, 0.05 * sz, 24)], fill: s > 0 ? '#f4f1ea' : '#cfcac0', anchor: knee });
      items.push({ pts: capPts(foot, 0.05 * sz, J([0.46, 1.45, 0.22 * s]), 0.045 * sz, 16), fill: '#1c1714', anchor: foot, zBias: 0.01 });
      // arms forward to the reins at the neck
      const shs = J([0.55, 2.0, 0.14 * s]), hand = J([1.0, 1.82, 0.1 * s]);
      const { mid: el, end } = window.PEOPLE.ik3(shs, hand, 0.27, 0.26, J([0.7, 1.65, 0.3 * s]));
      items.push({ hulls: [capPts(shs, 0.055 * sz, el, 0.048 * sz, 20), capPts(el, 0.048 * sz, end, 0.04 * sz, 20)], fill: s > 0 ? '#ffd23f' : '#e0b52e', anchor: el, zBias: 0.02 });
      items.push({ pts: sphPts(end, 0.04 * sz, 16), fill: '#f6f2e8', anchor: end, zBias: 0.03 });
    }
    items.push({ pts: capPts(hip, 0.12 * sz, sh, 0.13 * sz, 40), fill: '#ff3d7f', anchor: J([0.35, 1.95, 0.02]) });
    items.push({ pts: sphPts(head, 0.1 * sz, 40), fill: '#a8714c', anchor: head, zBias: 0.01 });
    items.push({ pts: ellPts(V.add(head, [0.01, 0.045 * sz, 0]), [0.115 * sz, 0.075 * sz, 0.11 * sz], M.I, 40), fill: '#ffd23f', anchor: V.add(head, [0, 0.1, 0]), zBias: 0.02 });
    // the reins
    items.push({ anchor: J([1.1, 1.8, 0.2]), draw(g, cam) {
      const a = R3.proj(cam, J([1.0, 1.82, 0.1])), b = R3.proj(cam, W([1.42, 1.62, 0.09]));
      g.strokeStyle = '#3a2a1e'; g.lineWidth = Math.max(1.5, 0.012 * a.k * sz); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 8, b.x, b.y); g.stroke();
    } });
    return items;
  }

  window.HORSE = { build };
})();
