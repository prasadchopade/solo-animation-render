// THREE LIES · fire: the one colour. A line burns like a fuse: a hot front, tongues of flame cut with a knife, a few sparks,
// and a thread of smoke. Flame and sparks move on ones (blue channel of the overlay = the orange block); smoke is cut white on threes.
(() => {
  const h = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const ns = (x, k) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (h(i + k * 57) * (1 - u) + h(i + 1 + k * 57) * u) * 2 - 1; };
  // one tongue: a curved blade from a base, leaning and licking
  function tongue(g, x, y, w, len, lean, t, k) {
    const n = 7, L = [], R = []; for (let i = 0; i <= n; i++) { const u = i / n, sway = lean * u * u * len + ns(t * 7 + u * 1.6, k) * len * .16 * u, ww = w * Math.pow(1 - u, .8) * (1 + .22 * ns(t * 9 - u * 3, k + 9)) * (u < .18 ? .55 + 2.5 * u : 1); L.push([x + sway - ww / 2, y - u * len]); R.push([x + sway + ww / 2, y - u * len]); }
    g.beginPath(); g.moveTo(...L[0]); for (const p of L) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); g.fill();
  }
  // the flame at a burning front: s = size in px, k = 0..1 how strong
  function flame(g, x, y, s, k, t, core = 1) {
    if (k <= 0) return; g.save(); const fl = .82 + .18 * ns(t * 11, 3);
    // the key block's outline first: the same tongues, a little bigger, in solid ink
    for (const [c, m] of [['#0f0', 1], ['#00f', 0]]) { g.fillStyle = c; const e = m * s * .13;
      tongue(g, x - s * .02, y + s * .10, s * .50 * k + e, s * 1.75 * k * fl + e * 2.0, .16 + .12 * ns(t * 3, 1), t, 11);
      tongue(g, x + s * .15, y + s * .09, s * .30 * k + e, s * .98 * k * (.85 + .3 * ns(t * 9, 7)) + e * 1.6, .46, t, 37);
      tongue(g, x - s * .15, y + s * .09, s * .24 * k + e, s * .62 * k * (.85 + .4 * ns(t * 8, 5)) + e * 1.5, -.40, t, 23);
      g.beginPath(); g.ellipse(x, y + s * .07, s * .27 * k + e * .6, s * .13 * k + e * .6, 0, 0, 7); g.fill(); }
    // the hot heart: cut right down to the paper
    g.fillStyle = '#f00'; tongue(g, x, y + s * .07, s * .21 * k * core, s * .70 * k * fl * (.4 + .6 * core), .12 + .08 * ns(t * 4, 2), t, 51); g.restore();
  }
  // sparks: thrown from a front since t0; each is a short tapered cut that flies up and falls
  function sparks(g, at, t, t0, t1, n, s, seed = 1) {
    g.save(); g.fillStyle = '#00f';
    for (let i = 0; i < n; i++) {
      const b = t0 + (t1 - t0) * h(i * 3.1 + seed), a = t - b, life = .35 + .5 * h(i * 7.7 + seed); if (a < 0 || a > life) continue;
      const [x0, y0] = typeof at === 'function' ? at(b) : at, an = -Math.PI / 2 + (h(i * 5.3 + seed) - .5) * 2.1, v = s * (2.2 + 3.2 * h(i * 9.1 + seed));
      const px = x0 + Math.cos(an) * v * a, py = y0 + Math.sin(an) * v * a + s * 3.4 * a * a, vx = Math.cos(an) * v, vy = Math.sin(an) * v + s * 6.8 * a, sp = Math.hypot(vx, vy) || 1, l = s * .16 * (1 - a / life) + 3, w = Math.max(1.6, s * .035 * (1 - a / life));
      const ux = vx / sp, uy = vy / sp; g.beginPath(); g.moveTo(px + ux * l, py + uy * l); g.lineTo(px - uy * w, py + ux * w); g.lineTo(px - ux * l, py - uy * l); g.lineTo(px + uy * w, py - ux * w); g.closePath(); g.fill();
    }
    g.restore();
  }
  // two threads of smoke cut white: age in s since it started, d = the drawing number (steps on threes), lean = how far it drifts as it climbs
  function smoke(g, x, y, s, age, d, k = 1, lean = .5, curl = 1, fat = 1, tall = 1) {
    if (age <= 0 || k <= 0) return; const n = 30, H = s * Math.min(1, age / 1.0) * 4.6 * tall, tt = d * .1;
    for (const [j, off, sz] of [[0, 0, 1.75]]) {
      const P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push([x + s * (off * (1 - u) + lean * 2.4 * Math.pow(u, 1.35) + Math.sin(u * (6.2 + j + 3.2 * (curl - 1)) - tt * 4.2 + j * 2.1) * .36 * curl * u + ns(u * 3.5 - tt * 1.6 + j * 9, 5) * .22 * u), y - u * H * (1 - .18 * j)]); }
      const L = [], Rr = []; for (let i = 0; i <= n; i++) { const u = i / n, a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = s * .078 * fat * sz * k * Math.pow(1 - u, .55) * Math.min(1, .05 + u * 6) * (.45 + .75 * Math.abs(ns(u * 7 + d * .31 + j * 5, 8))); L.push([P[i][0] + nx * w, P[i][1] + ny * w]); Rr.push([P[i][0] - nx * w, P[i][1] - ny * w]); }
      g.save(); g.beginPath(); g.moveTo(...L[0]); L.forEach((p) => g.lineTo(...p)); Rr.reverse().forEach((p) => g.lineTo(...p)); g.closePath(); g.strokeStyle = '#0f0'; g.lineJoin = 'round'; g.lineWidth = 7; g.stroke(); g.fillStyle = '#f00'; g.fill(); g.restore();
    }
  }
  // a burning line on a wrist, drawn on the overlay: hand h, line i, front f (0..1), direction dir, camera c
  function wrist(g, c, h, i, f, dir, t, k = 1, s0 = 1, core = 1) {
    const s = dir < 0 ? 1 - f : f, P = CAST.linePoint(h, i, s, .02), p = STAGE.project(c, P), px = 540 / (c.fov * p[2]) * (h.s || 1);   // px per hand unit
    flame(g, p[0], p[1], px * .20 * s0, k, t + i, core); return [p[0], p[1], px];
  }
  window.FIRE = { wrist, flame, sparks, smoke, ns, h };
})();
