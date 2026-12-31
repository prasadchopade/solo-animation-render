// umb.js: the red umbrella as a real object, so it can tumble: ribs, panels, a pole and a crook, flat-shaded in the reds.
// Upside down it's a bird. The ribs at the sides grow long and lift (wings), the front ones stay short (a breast), and the crook is a neck
// and a head. Turn it over and it's an umbrella. Nothing is swapped.
(() => {
  const P = window.PAINT, { mix } = P, { N } = window.FIG, { lerp, clamp } = window.C, INK = '#07090b';
  const OUT = ['#7d1610', '#a81b12', '#c5241a', '#d9281b', '#ec3a28'], IN = ['#4d0d09', '#6a110c', '#85160f', '#9c1c13', '#b32318'];
  const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  /**
   * o: x y (the crown on screen) · s (a rib's length, px) · A [x, y, z] from the crown towards the handle (x right, y down, z at us) · U (which way the wings lie) · roll (degrees, about A)
   *    n ribs · open 0..1 · bend 1 a dome .. -1 blown inside out · wing 0..1, flap -1..1, span, breast, lift, curl · pole (length, in ribs) · nk 0 a pole .. 1 a neck · Q (which way the crook turns)
   *    glow 0..1 (lit from below) · persp
   */
  function umb(g, o) {
    const { x = 540, y = 900, s = 300, roll = 0, open = 1, bend = 1, wing = 0, flap = 0, pole = 1.62, persp = .16, glow = 0, n = 10, nk = 0 } = o, lamp = norm(o.lamp || [-.62, -.52, .58]), A = norm(o.A || [0, 1, 0]), S = (g, x, y) => 0;
    let U = norm(cross(Math.abs(A[2]) > .98 ? [0, 1, 0] : [0, 0, 1], A)); if (o.U) U = norm(o.U.map((v, i) => v - A[i] * dot(o.U, A))); const V = cross(A, U), cr = Math.cos(roll * Math.PI / 180), sr = Math.sin(roll * Math.PI / 180), U2 = U.map((v, i) => v * cr + V[i] * sr), V2 = V.map((v, i) => v * cr - U[i] * sr);
    const pt = (r, z, ph) => { const c = Math.cos(ph), k = Math.sin(ph); return [0, 1, 2].map((i) => (U2[i] * c + V2[i] * k) * r + A[i] * z); }, pr = (p) => { const f = s / (1 - p[2] * persp); return [x + p[0] * f, y + p[1] * f]; };
    const M = 9, rib = (ph) => {
      const c = Math.cos(ph), k = Math.pow(Math.abs(c), 1.6), out = [[0, 0]], wl = lerp(o.breast ?? .62, o.span ?? 1.75, k); let r = 0, z = 0;
      for (let i = 0; i < M; i++) { const u = (i + .5) / M, dome = 90 - 76 * u * bend, wg = lerp(90 - 96 * u, 90 - (o.lift ?? 58) * Math.sin(Math.min(1, u * 1.25) * 2.2) + (o.curl ?? 10) * u * u - flap * 34 * u, k), a0 = lerp(dome, wg, wing), a = lerp(4 + 3 * u, a0, open) * Math.PI / 180, L = lerp(1, wl, wing) / M; r += Math.sin(a) * L; z += Math.cos(a) * L; out.push([r, z]); }
      return out.map(([r, z]) => pt(r, z, ph));
    };
    const off = 0, R = []; for (let i = 0; i < n; i++) R.push(rib(i / n * Math.PI * 2 + off));
    const panels = R.map((a, i) => { const b = R[(i + 1) % n], ph = (i + .5) / n * Math.PI * 2 + off, m = [0, 1, 2].map((k) => (a[M][k] + b[M][k]) / 2), inn = [0, 1, 2].map((k) => (a[M - 2][k] + b[M - 2][k]) / 2), hem = m.map((v, k) => lerp(v, inn[k], o.hem ?? .62)), e1 = a[5].map((v, k) => v - a[0][k]), e2 = b[5].map((v, k) => v - a[0][k]); return { a, b, hem, N: norm(cross(e1, e2)), z: (a[5][2] + b[5][2] + m[2]) / 3, i }; });
    // the pole and its crook. nk 1: as something in the dark sees them, a neck and a head
    const Q0 = o.Q || [1, 0, 0], Q = norm(Q0.map((v, i) => v - A[i] * dot(Q0, A))), hk = lerp(.13, .2, nk);
    const stick = (from = 0) => {
      if (!pole) return; const C0 = []; for (let i = 0; i <= 10; i++) { const u = i / 10; C0.push(A.map((v, k) => v * lerp(nk > .5 ? .07 : from, pole, u) + Q[k] * Math.sin(u * 3.14) * -.1 * nk)); } if (o.crook !== false) for (let i = 1; i <= 12; i++) { const an = i / 12 * Math.PI * lerp(1.06, .92, nk); C0.push(A.map((v, k) => v * (pole + Math.sin(an) * hk) + Q[k] * (1 - Math.cos(an)) * hk)); }
      const p = C0.map(pr), m = p.length - 1, L = [], Rr = []; let sL = 0, sR = 0;
      for (let i = 0; i <= m; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, u = i / m, w = s * lerp((o.pw ?? .034) / 2, u < .5 ? lerp(.15, .062, Math.pow(u / .5, .7)) : u < .86 ? lerp(.062, .092, (u - .5) / .36) : lerp(.092, .004, Math.pow((u - .86) / .14, .8)), nk); L.push([p[i][0] + nx * w, p[i][1] + ny * w]); Rr.push([p[i][0] - nx * w, p[i][1] - ny * w]); if (i < 9) { sL += L[i][0]; sR += Rr[i][0]; } }
      const sh = () => { g.beginPath(); L.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); [...Rr].reverse().forEach((q) => g.lineTo(...q)); g.closePath(); }, lit = sL < sR ? L : Rr;
      g.lineJoin = 'round'; g.lineCap = 'round'; sh(); g.fillStyle = o.poleC || INK; g.fill(); g.strokeStyle = o.poleC || INK; g.lineWidth = 1.5; g.stroke(); g.save(); sh(); g.clip(); g.strokeStyle = o.poleL || N.cream; g.lineWidth = s * lerp((o.pw ?? .034) * .7, .05, nk); g.beginPath(); lit.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); g.restore();
      if (nk > .3) { const e = p[Math.round(m * .8)]; g.fillStyle = N.cream; g.beginPath(); g.arc(e[0], e[1], s * .026 * nk, 0, 7); g.fill(); }
    };
    const spike = () => { const a = pr([0, 0, 0]), b = pr(A.map((v) => v * -.13)); g.strokeStyle = INK; g.lineWidth = (o.pw ?? .034) * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
    const tips = (f) => { g.fillStyle = o.tipC || INK; for (const r of R) if (f(r[M][2])) { const e = pr(r[M]); g.beginPath(); g.arc(e[0], e[1], Math.max(1.6, s * .012), 0, 7); g.fill(); } };      // the far ribs' ends are behind the near cloth
    if (A[2] > 0) spike(); panels.sort((p, q) => p.z - q.z); let done = false;      // far cloth, then the pole, then the near cloth
    for (const p of panels) {
      if (!done && p.z > .05) { tips((z) => z <= .05); stick(); done = true; }
      // the outside and the inside each have their own light; a panel that turns edge-on goes from one to the other, never in one frame
      const out = dot(p.N, A) < 0 ? p.N : p.N.map((v) => -v), side = (Nn, pal) => { let l = clamp(dot(Nn, lamp) * .62 + .4); if (glow) l = lerp(l, clamp(Nn[1] * .5 + .66 + .2 * Math.sin(p.i * 2.4 + .6)), glow); const f = l * (pal.length - 1); return mix(pal[Math.floor(f)], pal[Math.min(pal.length - 1, Math.floor(f) + 1)], f % 1); };
      const e0 = clamp(out[2] / .24 + .5), ew = e0 * e0 * (3 - 2 * e0), inn = wing > 0 ? OUT.map((c, i) => mix(c, IN[i], lerp(1, .55, clamp(wing * 1.6)))) : IN, c = ew >= 1 ? side(out, OUT) : ew <= 0 ? side(out.map((v) => -v), inn) : mix(side(out.map((v) => -v), inn), side(out, OUT), ew);
      g.beginPath(); p.a.forEach((q, i) => { const e = pr(q); i ? g.lineTo(...e) : g.moveTo(...e); }); const t2 = pr(p.b[M]), h = pr(p.hem), t1 = pr(p.a[M]); g.quadraticCurveTo(h[0] * 2 - (t1[0] + t2[0]) / 2, h[1] * 2 - (t1[1] + t2[1]) / 2, t2[0], t2[1]); [...p.b].reverse().forEach((q) => g.lineTo(...pr(q))); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = c; g.lineWidth = 1.4; g.stroke();
      g.strokeStyle = 'rgba(30,8,8,.6)'; g.lineWidth = Math.max(1.6, s * .008); g.lineJoin = 'round'; for (const rr of [p.a, p.b]) { g.beginPath(); rr.forEach((q, i) => { const e = pr(q); i ? g.lineTo(...e) : g.moveTo(...e); }); g.stroke(); }
    }
    tips((z) => z > .05);
    if (!done) { tips((z) => z <= .05); stick(); } if (A[2] <= 0) spike();
    return { pr, A, at: (u) => pr(A.map((v) => v * u)) };
  }
  window.UMB = { umb };
})();
