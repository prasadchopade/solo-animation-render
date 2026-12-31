// Reel 91 · the hand-made surface. PAINT.wrap(ctx) returns a drawing context that paints like gouache on rough paper: every filled or
// clipped shape gets a hand-cut edge (a slow, seeded wobble locked to the object, so nothing boils), then a dry-brush streak and a
// speckle inside it. The rest of the 2D context passes straight through, so any drawing code works on it unchanged.
// Pure: the same path and the same seed always give the same pixels.
(() => {
  const { mulberry32, clamp } = C;
  const N = 128, noise = (seed) => { const r = mulberry32(seed), v = Float32Array.from({ length: N * N }, () => r() * 2 - 1); return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy), a = (yi & 127) * N, b = ((yi + 1) & 127) * N, x0 = xi & 127, x1 = (xi + 1) & 127; return (v[a + x0] * (1 - u) + v[a + x1] * u) * (1 - w) + (v[b + x0] * (1 - u) + v[b + x1] * u) * w; }; };
  const nx = noise(11), ny = noise(29), mx = noise(41), my = noise(57);
  // tiles: bristle streaks along x, and a paper speckle, as light/dark greys round 50 % (laid on with soft-light)
  function tile(size, f) { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), im = x.createImageData(size, size); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const v = clamp(f(i, j), 0, 255), k = (j * size + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); return c; }
  const wrapN = (n, S) => (x, y, fx, fy) => { // a tileable blend of a noise over an S x S tile
    const u = x / S, v = y / S; const a = n(x * fx, y * fy), b = n((x - S) * fx, y * fy), c = n(x * fx, (y - S) * fy), d = n((x - S) * fx, (y - S) * fy); return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v; };
  let STREAK = null, SPECK = null;
  function tiles() {
    if (STREAK) return; const S = 384, w1 = wrapN(noise(71), S), w2 = wrapN(noise(83), S), w3 = wrapN(noise(97), S), r = mulberry32(5), g1 = Float32Array.from({ length: S * S }, () => r());
    STREAK = tile(S, (i, j) => { const a = w1(i, j, 0.012, 0.42), b = w2(i, j, 0.03, 0.9), c = w3(i, j, 0.014, 0.02); let v = 128 + a * 58 + b * 34 + c * 40; if (a + b * 0.5 > 0.62) v += 46; const p = w1(i, j, 0.22, 0.22), q = w2(i, j, 0.5, 0.5); return v + p * 17 + q * 20 + (g1[j * S + i] - 0.5) * 50; });
    SPECK = tile(S, (i, j) => { const a = w1(i, j, 0.22, 0.22), b = w2(i, j, 0.5, 0.5); return 128 + a * 26 + b * 30 + (g1[(j * S + i * 7) % (S * S)] - 0.5) * 60; });
  }
  // flatten a recorded path into polylines about 7 local px a step
  function flatten(cmds, step) {
    const subs = []; let cur = null, x = 0, y = 0, sx = 0, sy = 0; const add = (px, py) => { cur.p.push(px, py); x = px; y = py; };
    const start = (px, py) => { cur = { p: [px, py], closed: false }; subs.push(cur); x = sx = px; y = sy = py; };
    const line = (px, py) => { if (!cur) return start(px, py); const d = Math.hypot(px - x, py - y), n = Math.max(1, Math.min(400, Math.round(d / step))), x0 = x, y0 = y; for (let i = 1; i <= n; i++) add(x0 + (px - x0) * i / n, y0 + (py - y0) * i / n); };
    for (const c of cmds) switch (c[0]) {
      case 'M': start(c[1], c[2]); break;
      case 'L': line(c[1], c[2]); break;
      case 'Q': { if (!cur) start(c[1], c[2]); const x0 = x, y0 = y, d = Math.hypot(c[1] - x0, c[2] - y0) + Math.hypot(c[3] - c[1], c[4] - c[2]), n = Math.max(3, Math.min(200, Math.round(d / step))); for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; add(v * v * x0 + 2 * v * u * c[1] + u * u * c[3], v * v * y0 + 2 * v * u * c[2] + u * u * c[4]); } } break;
      case 'C': { if (!cur) start(c[1], c[2]); const x0 = x, y0 = y, d = Math.hypot(c[1] - x0, c[2] - y0) + Math.hypot(c[3] - c[1], c[4] - c[2]) + Math.hypot(c[5] - c[3], c[6] - c[4]), n = Math.max(4, Math.min(260, Math.round(d / step))); for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; add(v * v * v * x0 + 3 * v * v * u * c[1] + 3 * v * u * u * c[3] + u * u * u * c[5], v * v * v * y0 + 3 * v * v * u * c[2] + 3 * v * u * u * c[4] + u * u * u * c[6]); } } break;
      case 'E': { const [, ex, ey, rx, ry, rot, a0, a1, ccw] = c; let da = a1 - a0; if (ccw && da > 0) da -= Math.PI * 2; if (!ccw && da < 0) da += Math.PI * 2; const full = Math.abs(da) >= Math.PI * 2 - 1e-6, n = Math.max(10, Math.min(200, Math.round(Math.abs(da) * Math.max(rx, ry) / step))), co = Math.cos(rot), si = Math.sin(rot); for (let i = 0; i <= n; i++) { const a = a0 + da * i / n, px = Math.cos(a) * rx, py = Math.sin(a) * ry, X = ex + px * co - py * si, Y = ey + px * si + py * co; if (i === 0) { if (cur && !cur.closed && !full) line(X, Y); else start(X, Y); } else add(X, Y); } if (full) cur.closed = true; } break;
      case 'Z': if (cur) { line(sx, sy); cur.closed = true; const ox = sx, oy = sy; cur = null; x = ox; y = oy; } break;
    }
    return subs;
  }
  function wrap(ctx, O = {}) {
    tiles(); const st = [{ amp: O.amp ?? 3.2, tex: O.tex ?? 0.34, ang: 0, wl: O.wl ?? 1 }]; let cmds = []; const S = () => st[st.length - 1], pat = ctx.createPattern(STREAK, 'repeat');
    function build(amp0) {                      // the recorded path, wobbled, on the real context
      const s = S(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const subs = flatten(cmds, 7); for (const q of subs) for (let i = 0; i < q.p.length; i += 2) { const a = q.p[i], b = q.p[i + 1]; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
      const dim = Math.min(x1 - x0, y1 - y0), big = Math.max(x1 - x0, y1 - y0), amp = Math.min(amp0 ?? s.amp, 0.35 + dim * 0.035 + big * 0.004), k1 = 0.0135 / s.wl, k2 = 0.05 / s.wl;
      ctx.beginPath(); for (const q of subs) { const p = q.p; for (let i = 0; i < p.length; i += 2) { const X = p[i], Y = p[i + 1], dx = amp * (nx(X * k1 + 7, Y * k1) + 0.45 * mx(X * k2, Y * k2 + 3)), dy = amp * (ny(X * k1, Y * k1 + 5) + 0.45 * my(X * k2 + 9, Y * k2)); i ? ctx.lineTo(X + dx, Y + dy) : ctx.moveTo(X + dx, Y + dy); } if (q.closed) ctx.closePath(); }
      return { dim, big };
    }
    const g = {
      real: ctx,
      set amp(v) { S().amp = v; }, get amp() { return S().amp; }, set tex(v) { S().tex = v; }, get tex() { return S().tex; }, set ang(v) { S().ang = v; }, set wl(v) { S().wl = v; },
      save() { ctx.save(); st.push({ ...S() }); }, restore() { ctx.restore(); if (st.length > 1) st.pop(); },
      beginPath() { cmds = []; }, moveTo(x, y) { cmds.push(['M', x, y]); }, lineTo(x, y) { cmds.push(['L', x, y]); }, quadraticCurveTo(a, b, c, d) { cmds.push(['Q', a, b, c, d]); }, bezierCurveTo(a, b, c, d, e, f) { cmds.push(['C', a, b, c, d, e, f]); }, closePath() { cmds.push(['Z']); },
      ellipse(x, y, rx, ry, r, a0, a1, cc) { cmds.push(['E', x, y, rx, ry, r, a0, a1, cc]); }, arc(x, y, r, a0, a1, cc) { cmds.push(['E', x, y, r, r, 0, a0, a1, cc]); }, rect(x, y, w, h) { cmds.push(['M', x, y], ['L', x + w, y], ['L', x + w, y + h], ['L', x, y + h], ['Z']); },
      roundRect(x, y, w, h, r) { r = Math.min(Array.isArray(r) ? r[0] : r, Math.abs(w) / 2, Math.abs(h) / 2); if (r <= 0) return g.rect(x, y, w, h); cmds.push(['M', x + r, y], ['L', x + w - r, y], ['Q', x + w, y, x + w, y + r], ['L', x + w, y + h - r], ['Q', x + w, y + h, x + w - r, y + h], ['L', x + r, y + h], ['Q', x, y + h, x, y + h - r], ['L', x, y + r], ['Q', x, y, x + r, y], ['Z']); },
      fill() { const { dim, big } = build(); ctx.fill(); const s = S(); if (s.tex > 0 && dim > 9 && big > 24) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha *= s.tex; ctx.fillStyle = pat; if (s.ang) { pat.setTransform(new DOMMatrix().rotate(s.ang * 57.29578)); ctx.fill(); pat.setTransform(new DOMMatrix()); } else ctx.fill(); ctx.restore(); } },
      stroke() { build(Math.min(S().amp, 1.6)); ctx.stroke(); }, clip() { build(); ctx.clip(); },
      fillRect(x, y, w, h) { const k = cmds; cmds = []; g.rect(x, y, w, h); g.fill(); cmds = k; },
    };
    // everything else goes straight to the real context
    for (const k in ctx) { if (k in g) continue; const d = ctx[k]; if (typeof d === 'function') g[k] = (...a) => ctx[k](...a); else Object.defineProperty(g, k, { get: () => ctx[k], set: (v) => { ctx[k] = v; } }); }
    return g;
  }
  // a tapered brush stroke through points: w = its widest, ends pointed, one side dry (a few bristle lines run past the paint)
  function brush(g, pts, w, col, o = {}) {
    const n = 26, P = []; const at = (u) => { const m = pts.length - 1, f = u * m, i = Math.min(m - 1, Math.floor(f)), t = f - i, p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(m, i + 2)], c = (a, b, d, e) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]; };
    for (let i = 0; i <= n; i++) P.push(at(i / n)); const prof = (u) => Math.pow(Math.sin(Math.PI * clamp(u * (o.k1 ?? 0.94) + (o.k0 ?? 0.03))), o.pow ?? 0.62), L = [], R = [];
    for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = w / 2 * prof(i / n); L.push([P[i][0] - dy / d * h, P[i][1] + dx / d * h]); R.push([P[i][0] + dy / d * h, P[i][1] - dx / d * h]); }
    g.fillStyle = col; g.beginPath(); L.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); for (let i = n; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); g.fill();
    if (o.dry) { const e = P[n], q = P[n - 3], dx = e[0] - q[0], dy = e[1] - q[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; g.lineCap = 'round'; g.strokeStyle = col; for (let k = -2; k <= 2; k++) { const off = k * w * 0.13, len = o.dry * (0.6 + 0.4 * ((k * 37 + 101) % 7) / 7), bx = P[n - 5][0] - uy * off, by = P[n - 5][1] + ux * off; g.lineWidth = Math.max(1.2, w * 0.07); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + ux * len, by + uy * len); g.stroke(); } }
  }
  // the paper: a static fibre over the whole finished frame
  function paper(ctx, a = 0.22) { tiles(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = a; ctx.fillStyle = ctx.createPattern(SPECK, 'repeat'); ctx.fillRect(0, 0, C.W, C.H); ctx.restore(); }
  window.PAINT = { wrap, brush, paper, noise };
})();
