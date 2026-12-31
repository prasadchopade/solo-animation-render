// ink.js: how this film is drawn. Flat shapes with hard edges, and nothing else: no shading, no outlines, no texture.
// His country is printed in four inks (cream paper, red, black, a dirty gold); every shadow is one of the four.
// Her kitchen has its own ordinary colours. Every function is a pure function of its arguments.
export const TAU = Math.PI * 2, DEG = Math.PI / 180;
// the studio's renderer (scripts/render.mjs) converts colours with one matrix and labels them with another, so strong ones arrive
// shifted. In the film, but not in test stills (?raw), every ink is mixed so that it arrives as itself
const FIX = typeof window !== 'undefined' && !!window.C && !new URLSearchParams(location.search).has('raw');
export const ink = (h) => { if (!FIX) return h; const [R, G, B] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), y = 0.2126 * R + 0.7152 * G + 0.0722 * B, r = y + 1.402 * (R - y) / 1.5748, b = y + 1.772 * (B - y) / 1.8556, g = (y - 0.299 * r - 0.114 * b) / 0.587; return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); };
export const CREAM = ink('#f2e5c8'), RED = ink('#d23a22'), BLACK = ink('#1b1614'), GOLD = ink('#c6963c');
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, out3 = (x) => 1 - Math.pow(1 - clamp(x), 3), in2 = (x) => clamp(x) ** 2, inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
// the same place in the film's time, on twos (or threes): people move at 15 pictures a second and hold still between
export const twos = (t, n = 2) => Math.floor(t * 30 / n + 1e-4) * n / 30;
// how shut an eye is: `base`, and every few seconds a blink two pictures long
export const blink = (t, base, seed = 0, every = 2.9) => ((t + seed) % every < 0.09 ? 1 : base);
export const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const cache = new Map();
export const path = (d) => { if (typeof d !== 'string') return d; let p = cache.get(d); if (!p) { p = new Path2D(d); if (cache.size > 4000) cache.clear(); cache.set(d, p); } return p; };
export const fill = (g, d, c, rule = 'nonzero') => { g.fillStyle = c; g.fill(path(d), rule); };
export const line = (g, d, w, c, cap = 'butt', join = 'miter') => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.lineJoin = join; g.stroke(path(d)); };
export const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
export const oval = (g, x, y, rx, ry, c, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, TAU); g.fill(); };
export const poly = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
// one place, turned and sized; s can be [sx, sy]
export const at = (g, x, y, a, s, fn) => { g.save(); g.translate(x, y); if (a) g.rotate(a); if (Array.isArray(s)) g.scale(s[0], s[1]); else if (s !== 1) g.scale(s, s); fn(g); g.restore(); };
export const clip = (g, d, fn, rule = 'nonzero') => { g.save(); g.clip(path(d), rule); fn(g); g.restore(); };
export const both = (g, fn) => { fn(g, 1); g.save(); g.scale(-1, 1); fn(g, -1); g.restore(); };
// a straight limb between two points, wider at one end; ends are flat unless round
export function bar(g, a, b, wa, wb, c, round = false) { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; poly(g, [[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2], [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], c); if (round) { disc(g, ...a, wa / 2, c); disc(g, ...b, wb / 2, c); } }
// two bones: shoulder S to hand W, lengths a and b, the elbow on one side (+1 or -1)
export function elbow(S, W, a, b, side) { let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1; const m = (a + b) * 0.999; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), ux = dx / d, uy = dy / d; return { E: [S[0] + ux * x - uy * h * side, S[1] + uy * x + ux * h * side], W: [S[0] + dx, S[1] + dy] }; }
// rays out of one point, to beyond the picture. n rays, each `k` of its share wide
export function rays(g, x, y, n, k, c, a0 = 0, R = 2600, r0 = 0) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, h = (TAU / n) * k / 2; g.moveTo(x + Math.cos(a - h) * r0, y + Math.sin(a - h) * r0); g.lineTo(x + Math.cos(a - h) * R, y + Math.sin(a - h) * R); g.lineTo(x + Math.cos(a + h) * R, y + Math.sin(a + h) * R); g.lineTo(x + Math.cos(a + h) * r0, y + Math.sin(a + h) * r0); g.closePath(); } g.fill(); }
// his rays: gold spikes, long and short, thick where they start and nothing at the tip, like the frame of a sunburst mirror
export function spikes(g, x, y, n, r0, R1, R2, w, c, a0 = 0) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, R = i % 2 ? R2 : R1, ww = i % 2 ? w * 0.62 : w, nx = -Math.sin(a), ny = Math.cos(a), cx = Math.cos(a), cy = Math.sin(a); g.moveTo(x + cx * r0 + nx * ww / 2, y + cy * r0 + ny * ww / 2); g.lineTo(x + cx * R, y + cy * R); g.lineTo(x + cx * r0 - nx * ww / 2, y + cy * r0 - ny * ww / 2); g.closePath(); } g.fill(); }
// the thing behind him in every picture: a ring, long tapering spikes, and rods with a ball on the end. It's the frame of his
// mirror. Inside the ring it's cream: never red and never black (both are somebody's flag)
export function sunburst(g, x, y, R, c, o = {}) { if (o.inner !== null) disc(g, x, y, R, o.inner || CREAM); const n = o.n ?? 20, w = o.w ?? R * 0.16, L = R * (o.long ?? 3.2), S = R * (o.short ?? 1.62), a0 = o.a ?? -Math.PI / 2; spikes(g, x, y, n, R * 0.98, L, L * 0.72, w, c, a0); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = o.rod ?? R * 0.022; for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) / n * TAU, cx = Math.cos(a), cy = Math.sin(a); g.beginPath(); g.moveTo(x + cx * R, y + cy * R); g.lineTo(x + cx * S, y + cy * S); g.stroke(); g.beginPath(); g.arc(x + cx * S, y + cy * S, o.ball ?? R * 0.052, 0, TAU); g.fill(); } g.lineWidth = o.ring ?? R * 0.075; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); if (o.line !== false) { g.lineWidth = R * 0.012; g.beginPath(); g.arc(x, y, R * 0.92, 0, TAU); g.stroke(); } }
// keyed poses: K = [[time, {numbers}], ...]; each move takes `d` seconds and ends on its own time. Everything between is a hold
export function pose(t, K, d = 0.2) { let i = 0; while (i + 1 < K.length && t >= K[i + 1][0] - (K[i + 1][2] ?? d)) i++; const A = K[Math.max(0, i - 1)][1], B = K[i][1]; if (i === 0) return { ...B }; const dd = K[i][2] ?? d, u = inOut((t - (K[i][0] - dd)) / dd), o = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[k] ?? B[k], b = B[k] ?? A[k]; o[k] = typeof b === 'number' && typeof a === 'number' ? lerp(a, b, u) : (u < 0.5 ? a : b); } return o; }

// ---------------------------------------------------------------- the lettering: heavy blocks with narrow slits, like a comb
const GL = {
  A: [56, 'M0 100V22L14 0H42L56 22V100H34V68H22V100ZM22 24V50H34V24Z'], B: [56, 'M0 0H42L54 11V39L47 49L56 59V88L44 100H0ZM22 18V41H33V18ZM22 58V82H34V58Z'], C: [55, 'M12 0H43L55 12V36H34V18H22V82H34V64H55V88L43 100H12L0 88V12Z'],
  D: [56, 'M0 0H42L56 14V86L42 100H0ZM22 18V82H34V18Z'], E: [48, 'M0 0H48V18H22V41H44V58H22V82H48V100H0Z'], F: [47, 'M0 0H47V18H22V42H43V59H22V100H0Z'], G: [56, 'M12 0H44L56 12V33H34V18H22V82H34V63H29V47H56V100H42L38 95L32 100H12L0 88V12Z'],
  H: [57, 'M0 0H22V40H35V0H57V100H35V58H22V100H0Z'], I: [22, 'M0 0H22V100H0Z'], J: [48, 'M26 0H48V88L36 100H12L0 88V66H20V82H26Z'], K: [59, 'M0 0H22V40L36 0H59L41 47L59 100H36L22 58V100H0Z'], L: [45, 'M0 0H22V82H45V100H0Z'],
  M: [84, 'M0 0H25L42 46L59 0H84V100H63V44L50 80H34L21 44V100H0Z'], N: [58, 'M0 0H22L37 50V0H58V100H37L21 50V100H0Z'], O: [56, 'M12 0H44L56 12V88L44 100H12L0 88V12ZM22 18V82H34V18Z'], P: [55, 'M0 0H43L55 12V51L43 63H22V100H0ZM22 18V46H33V18Z'],
  Q: [56, 'M12 0H44L56 12V88L60 104H40L36 100H12L0 88V12ZM22 18V82H34V18Z'], R: [57, 'M0 0H43L55 12V46L47 55L57 65V100H35V64H22V100H0ZM22 18V47H33V18Z'], S: [55, 'M12 0H43L55 12V31H34V18H22V36L55 54V88L43 100H12L0 88V68H21V82H33V65L0 47V12Z'],
  T: [54, 'M0 0H54V18H38V100H16V18H0Z'], U: [56, 'M0 0H22V82H34V0H56V88L44 100H12L0 88Z'], V: [59, 'M0 0H22L29.5 64L37 0H59L42 100H17Z'], W: [88, 'M0 0H21L28 60L36 14H52L60 60L67 0H88L75 100H52L44 56L36 100H13Z'], X: [59, 'M0 0H24L30 26L36 0H59L41 49L59 100H35L29 72L23 100H0L18 49Z'],
  Y: [58, 'M0 0H22L29 38L36 0H58L40 60V100H18V60Z'], Z: [50, 'M0 0H50V20L25 82H50V100H0V80L25 18H0Z'], '0': [56, 'M12 0H44L56 12V88L44 100H12L0 88V12ZM22 18V82H34V18Z'], '1': [34, 'M10 0H34V100H12V22H0V12Z'], '2': [54, 'M12 0H42L54 12V44L24 82H54V100H0V78L32 38V18H22V34H0V12Z'], '3': [54, 'M12 0H42L54 12V40L46 49L54 58V88L42 100H12L0 88V68H21V82H33V59H18V41H33V18H21V32H0V12Z'], '4': [57, 'M20 0H46V56H57V74H46V100H24V74H0V56ZM24 34L14 56H24Z'], '5': [54, 'M0 0H52V18H21V36H42L54 48V88L42 100H12L0 88V70H21V82H33V54H0Z'], '6': [55, 'M12 0H46V18H22V38H43L55 50V88L43 100H12L0 88V12ZM22 55V82H34V55Z'], '7': [52, 'M0 0H52V20L32 100H9L29 18H0Z'], '8': [56, 'M12 0H44L55 11V40L47 49L56 58V88L44 100H12L0 88V58L9 49L1 40V11ZM22 17V41H34V17ZM22 58V83H34V58Z'], '9': [55, 'M12 0H43L55 12V88L43 100H9V82H33V62H12L0 50V12ZM21 18V45H33V18Z'], ',': [18, 'M0 80H20V100L10 118H0L6 100H0Z'], '.': [20, 'M0 80H20V100H0Z'], ':': [20, 'M0 24H20V46H0ZM0 72H20V94H0Z'], "'": [18, 'M0 0H18V16L10 34H0L4 18H0Z'], '?': [54, 'M12 0H42L54 12V42L38 58V70H17V50L33 38V18H21V34H0V12ZM17 80H38V100H17Z'], ' ': [22, ''], '-': [30, 'M0 41H30V58H0Z'],
};
export const wordW = (s, h, gap = 7) => { let w = 0; for (const ch of s) w += (GL[ch] || GL[' '])[0] + gap; return (w - gap) * h / 100; };
// letters are set by their height; k: how far through they have dropped in (0..1), one after another
export function word(g, s, x, y, h, c, o = {}) { const gap = o.gap ?? 7, a = o.align === 'c' ? -wordW(s, h, gap) / 2 : o.align === 'r' ? -wordW(s, h, gap) : 0; g.save(); g.translate(x + a, y); g.scale(h / 100, h / 100); if (o.edge) { g.save(); g.lineJoin = 'round'; g.lineWidth = (o.edgeW ?? 11) * 200 / h; g.strokeStyle = o.edge; for (const ch of s) { const G = GL[ch] || GL[' ']; if (G[1]) g.stroke(path(G[1])); g.translate(G[0] + gap, 0); } g.restore(); }
  let i = 0; for (const ch of s) { const G = GL[ch] || GL[' ']; if (G[1]) fill(g, G[1], c, 'evenodd'); g.translate(G[0] + gap, 0); i++; } g.restore(); return wordW(s, h, gap); }
// a line of lettering that exactly fills a width
export const fit = (g, s, x, y, w, c, o = {}) => { const h = 100 * w / wordW(s, 100, o.gap ?? 7); word(g, s, x, y, h, c, o); return h; };
