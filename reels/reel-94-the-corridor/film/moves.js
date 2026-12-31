// moves.js — how things move. Everything's a pure function of time (seconds), so any frame can be painted on its own.
//   K(t, [t0, v0], [t1, v1, 'io'], …)   key frames, numbers or lists; the ease is the one on the way IN to that key
//   follow(f, t)                        something loose hung on something that moves (f: t → number): it comes late, goes past, settles
//   lag(f, t)                           how far behind it is
//   blink(t, 1.2, 3.4)                  1 = open; shuts for a moment at each time
//   jit(t, seed, hz)                    a tremble, -1..1
(() => {
  const C = window.C, { clamp, lerp } = C;
  const E = { lin: (x) => x, in: (x) => x * x * x, in2: (x) => x * x, out: (x) => 1 - Math.pow(1 - x, 3), out2: (x) => 1 - (1 - x) * (1 - x), io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), sine: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x),
    back: (x) => { const c = 1.6, y = x - 1; return 1 + (c + 1) * y * y * y + c * y * y; }, iob: (x) => x * x * (3 - 2 * x) + 0.13 * Math.sin(Math.PI * clamp((x - 0.5) / 0.5)) * (x < 1 ? 1 : 0),      // something with weight: slow to start, a little too far, and back
    hop: (x) => Math.sin(Math.PI * x), hold: () => 0 };
  const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : typeof a === 'object' && a ? Object.fromEntries(Object.keys(a).map((n) => [n, mix(a[n], b[n] ?? a[n], k)])) : lerp(a, b, k));
  function K(t, ...ks) { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) { const [t1, v1, e] = ks[i], [t0, v0] = ks[i - 1]; if (t < t1) return mix(v0, v1, E[e || 'io']((t - t0) / (t1 - t0))); } return ks[ks.length - 1][1]; }
  function follow(f, t, o = {}) { const w = o.w ?? 16, z = o.z ?? 0.30, T = o.T ?? 1.0, n = Math.round(T * 120), h = T / n; let x = f(t - T), v = 0; for (let i = 1; i <= n; i++) { v += (w * w * (f(t - T + i * h) - x) - 2 * z * w * v) * h; x += v * h; } return x; }
  const lag = (f, t, o) => follow(f, t, o) - f(t);
  const blink = (t, ...ts) => { let k = 1; for (const b of ts) { const u = t - b; if (u > -0.07 && u < 0.13) k = Math.min(k, u < 0 ? -u / 0.07 : u < 0.03 ? 0 : (u - 0.03) / 0.10); } return k; };
  const N = {}; const jit = (t, seed = 1, hz = 12) => (N[seed] ??= C.noise1(seed))(t * hz + seed * 3.7);
  // a camera that moves in and out evenly: { x, y, z }, its zoom eased on a log scale
  const cam = (t, ...ks) => { const q = K(t, ...ks.map(([a, c, e]) => [a, [c.x, c.y, Math.log(c.z)], e])); return { x: q[0], y: q[1], z: Math.exp(q[2]) }; };
  // a swing that dies away: 0 until t0, then ±a at f Hz
  const swing = (t, t0, a, f = 1.4, d = 1.6) => (t <= t0 ? 0 : a * Math.exp(-d * (t - t0)) * Math.sin((t - t0) * f * Math.PI * 2));
  // a paper picture seen through a camera { x, y, z }: the pieces, the lights, and whatever's laid over them
  const through = (S, c, f) => { S.save(); S.tr(540, 960); S.scale(c.z); S.rot(c.a ?? 0); S.tr(-c.x, -c.y); f(); S.restore(); };
  const over = (g, c, f) => { g.save(); g.translate(540, 960); g.scale(c.z, c.z); g.rotate(c.a ?? 0); g.translate(-c.x, -c.y); f(); g.restore(); };
  const lit = (L, c) => { const X = (x) => 540 + (x - c.x) * c.z, Y = (y) => 960 + (y - c.y) * c.z, m = (T) => (T ? { ...T, x: X(T.x), y: Y(T.y), reach: T.reach * c.z, ...(T.aim ? { aim: [X(T.aim[0]), Y(T.aim[1]), T.aim[2] * c.z, T.aim[3] * c.z] } : {}) } : T); return { ...L, torch: m(L.torch), lamp: m(L.lamp) }; };
  window.MV = { through, over, lit, K, E, follow, lag, blink, jit, cam, swing, mix, boil: (t, n = 3) => Math.floor(t * 8) % n };
})();
