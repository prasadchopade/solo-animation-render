// move.js — how things move here. Drawings change fifteen times a second (twos), as in hand-drawn film; the camera, the rain and anything very fast run on every frame.
// A move is: something small the other way, the move itself with most of it in the first third, past the mark, and back. Loose things (hair, moustache, apron) come after.
(() => {
  const TM = window.TIMING, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
  const E = { lin: (x) => x, io: (x) => x * x * (3 - 2 * x), in: (x) => x * x * x, out: (x) => 1 - Math.pow(1 - x, 3), snap: (x) => 1 - Math.pow(1 - x, 5),
    back: (x) => { const c = 1.9, y = x - 1; return 1 + (c + 1) * y * y * y + c * y * y; }, big: (x) => { const c = 3.4, y = x - 1; return 1 + (c + 1) * y * y * y + c * y * y; }, hold: (x) => (x >= 1 ? 1 : 0) };
  const mix = (a, b, k) => (typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a && typeof a === 'object' ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((q) => [q, q in a && q in b ? mix(a[q], b[q], k) : (q in a ? a[q] : b[q])])) : (k < 0.5 ? a : b));
  // key(t, [[t0, v0], [t1, v1, 'snap'], …]): the ease belongs to the move that ends on that key
  function key(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [t0, a] = K[i - 1], [t1, b, e] = K[i]; return mix(a, b, E[e || 'io']((t - t0) / (t1 - t0))); } return K[K.length - 1][1]; }
  const twos = (d, fps = 15) => Math.floor(d * fps + 1e-3) / fps;
  const ring = (d, t0, amp, f = 4, k = 7) => (d < t0 ? 0 : amp * Math.exp(-k * (d - t0)) * Math.cos(TAU * f * (d - t0)));
  const rnd = (i, s = 1) => { let h = (Math.imul(i | 0, 374761393) + Math.imul(s, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (((h ^ (h >>> 16)) >>> 0) / 4294967296) * 2 - 1; };
  // a camera knocked by a blow: every frame somewhere else, less and less
  const jolt = (d, t0, amp, k = 10) => { if (d < t0) return [0, 0]; const i = Math.floor((d - t0) * 30 + 1e-3), a = amp * Math.exp(-k * (d - t0)) * (i % 2 ? -1 : 1); return [a * (0.5 + 0.5 * Math.abs(rnd(i, 3))), a * (0.6 + 0.4 * Math.abs(rnd(i, 7)))]; };
  // two bones: where the elbow is. side 1 or -1
  function ik(S, W, l1, l2, side = 1) { const dx = W[0] - S[0], dy = W[1] - S[1], D = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.5), a = Math.atan2(dy, dx), c = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), b = a + side * Math.acos(c); return [S[0] + Math.cos(b) * l1, S[1] + Math.sin(b) * l1]; }
  const deg = (A, B) => Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
  // eyes shut for two drawings, at each of these moments
  const blink = (d, T) => { for (const t0 of T) { const x = d - t0; if (x >= -0.001 && x < 0.066) return 0.45; if (x >= 0.066 && x < 0.133) return 0; if (x >= 0.133 && x < 0.199) return 0.6; } return 1; };
  const cut = (n) => TM.cut[n] / 30, when = (k) => { const [n, d] = TM.ev[k]; return cut(n) + d; };
  // a line of dialogue at film time t: chars written, how far the mouth is open, a nod for every syllable
  function speak(id, t) {
    const L = TM.lines[id], d = t - cut(L.shot) - L.at; let chars = 0, jaw = 0, nod = 0, prev = 0, k = -1;
    for (const [s0, len, upto, , vel] of L.syl) { const x = d - s0; if (x >= -1e-3) { k++; chars = prev + (upto - prev) * clamp((x + 0.034) / 0.075); if (x < len + 0.05) { const u = clamp(x / len); jaw = Math.max(jaw, (0.45 + 0.55 * vel) * (u < 0.25 ? u / 0.25 * 0.7 + 0.3 : u < 0.6 ? 1 : Math.max(0, 1 - (u - 0.6) / 0.42))); } nod += 0.055 * vel * Math.exp(-9 * x) * Math.cos(9 * x); prev = upto; } }
    return { chars: Math.max(0, chars), jaw, nod, k, on: d > -0.03, done: k === L.syl.length - 1 };
  }
  window.MOVE = { E, mix, key, twos, ring, rnd, jolt, ik, deg, blink, cut, when, speak, clamp, lerp, TAU };
})();
