// Reel 91 · the places and the things in them: the train's LED board, her red guitar, the carriage (side on, windows behind the men, the
// luggage rack over them, the door the conductor stands behind), and the hills going past. Painted through paint.js; pure functions.
(() => {
  const { clamp, lerp, mulberry32 } = C, { brush } = PAINT, { smooth, fill, RR, ell, poly, mix, INK, sstep } = PP, I = WHO.INKS, TAU = Math.PI * 2;
  const SKY = '#6cc5e8', SKY2 = '#a9dff0', HILL = ['#8fc77a', '#5fae62', '#3b9156', '#2a774c'], SAND = '#f4e2bd', SAND2 = '#e3c794', CREAM = '#fbf0d8';
  const dk = (c, u = 0.3) => mix(c, INK, u), lt = (c, u = 0.25) => mix(c, '#fff4dc', u);

  // ------------------------------------------------------------------ the board: a 5 x 7 dot matrix, our own letters
  const GL = { A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000', G: '01110 10001 10000 10111 10001 10001 01110', H: '10001 10001 10001 11111 10001 10001 10001', I: '111 010 010 010 010 010 111', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 11001 10101 10011 10011 10001', O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 11011 10001', Y: '10001 10001 01010 00100 00100 00100 00100', "'": '11 11 01 00 00 00 00', ' ': '000 000 000 000 000 000 000', '?': '01110 10001 00001 00110 00100 00000 00100', '1': '010 110 010 010 010 010 111', '2': '01110 10001 00001 00110 01000 10000 11111', '^': '0001000 0011100 0111110 1111111 0011100 0011100 0011100' };
  const G5 = Object.fromEntries(Object.entries(GL).map(([k, v]) => [k, v.split(' ')]));
  const cols = (s) => [...s].reduce((n, ch) => n + (G5[ch] || G5[' '])[0].length + 1, -1);
  // x, y the board's centre, w its width, h its height. o: on (0..1 the message's light), bar (0..1, what's left of the clock), dark (the room's off)
  function board(g, s, x, y, w, h, o = {}) {
    g.save(); g.translate(x, y);
    if (o.hang !== false) { g.fillStyle = '#3a4560'; const L = o.hang === 'long' ? 620 : 94; g.fillRect(-w * 0.32, -h / 2 + 4 - L, 12, L); g.fillRect(w * 0.32 - 12, -h / 2 + 4 - L, 12, L); }
    RR(g, -w / 2 - 13, -h / 2 - 13, w + 26, h + 26, 24); fill(g, o.dark ? '#11131d' : '#2b3350'); RR(g, -w / 2, -h / 2, w, h, 13); g.save(); g.tex = 0.12; fill(g, '#0d0e14'); g.restore();
    const G = g.real || g, LN = (s || ' ').split('\n'), nl = LN.length, n = Math.max(...LN.map(cols)), rows = 7 * nl + 2.4 * (nl - 1), d = Math.min((w - 54) / n, (h - (o.bar != null ? 34 : 28)) / rows, o.max ?? 17), y00 = -rows * d / 2 + (o.bar != null ? -5 : 0);
    G.save(); G.fillStyle = 'rgba(255,190,80,0.07)'; const gx = Math.floor((w - 24) / d), gy = Math.floor((h - 18) / d); for (let i = 0; i < gx; i++) for (let j = 0; j < gy; j++) G.fillRect(-gx * d / 2 + i * d + d * 0.2, -gy * d / 2 + j * d + d * 0.2, d * 0.55, d * 0.55);
    if (s) PP.log(g, 'board ' + s.replace('\n', ' '), -w / 2 - 13, -h / 2 - 13, w / 2 + 13, h / 2 + 13);
    if (s && (o.on ?? 1) > 0) { const lit = []; LN.forEach((ln, li) => { let cx = 0; const x0 = -cols(ln) * d / 2, y0 = y00 + li * 9.4 * d; for (const ch of ln) { const q = G5[ch] || G5[' ']; q.forEach((r, j) => [...r].forEach((b, i) => { if (b === '1') lit.push([x0 + (cx + i) * d, y0 + j * d]); })); cx += q[0].length + 1; } });
      G.globalAlpha *= o.on ?? 1; G.fillStyle = 'rgba(255,150,20,0.22)'; for (const [a, b] of lit) { G.beginPath(); G.arc(a + d / 2, b + d / 2, d * 1.15, 0, TAU); G.fill(); } G.fillStyle = o.col || '#ffb52b'; for (const [a, b] of lit) { G.beginPath(); G.roundRect(a + d * 0.05, b + d * 0.05, d * 0.9, d * 0.9, d * 0.28); G.fill(); } G.fillStyle = 'rgba(255,245,200,0.75)'; for (const [a, b] of lit) { G.beginPath(); G.arc(a + d * 0.42, b + d * 0.4, d * 0.2, 0, TAU); G.fill(); } }
    if (o.bar != null) { G.globalAlpha = 1; G.fillStyle = 'rgba(255,190,80,0.16)'; G.fillRect(-w / 2 + 24, h / 2 - 16, w - 48, 7); G.fillStyle = o.bar < 0.3 ? '#ff5b36' : '#ffb52b'; G.fillRect(-w / 2 + 24, h / 2 - 16, (w - 48) * clamp(o.bar), 7); }
    G.restore(); g.restore();
  }

  // ------------------------------------------------------------------ her guitar: red, cream-edged, a daisy by the bridge. Its body's centre at the origin, the neck along +x
  // o: snap (0..1: the top string gone, curling off the head), shade (0..1: up in the rack's shadow, its cream edge gone dull)
  function guitar(g, x, y, rot, s, o = {}) {
    const sd = o.shade ?? 0, Q = (c, k = 1) => (sd ? mix(c, '#4a2f33', sd * k) : c);
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); PP.log(g, 'guitar', -200, -118, 530, 118); const R = Q(I.RED, 0.4), D = dk(R, 0.34), body = (k = 0) => [[-196 - k, 0], [-176 - k * 0.8, -82 - k * 0.6], [-108, -112 - k], [-40, -86 - k], [14, -64 - k * 0.7], [70, -84 - k], [116 + k * 0.4, -70 - k * 0.7], [136 + k, -4], [116 + k * 0.4, 66 + k * 0.7], [70, 80 + k], [14, 62 + k * 0.7], [-40, 86 + k], [-108, 112 + k], [-176 - k * 0.8, 82 + k * 0.6]];
    // the neck and head (behind the body's edge)
    RR(g, 96, -16, 330, 32, 4); fill(g, Q('#5a3420', 0.4)); g.fillStyle = Q('#ead9b0', 0.75); for (let i = 0; i < 9; i++) g.fillRect(140 + i * 33, -15, 3.5, 30);
    smooth(g, [[416, -17, 1], [436, -30], [520, -34, 1], [530, 0], [520, 34, 1], [436, 30], [416, 17, 1]]); fill(g, D); for (let i = 0; i < 3; i++) for (const q of [-1, 1]) { ell(g, 446 + i * 27, q * 41, 9, 11); fill(g, Q('#ffdf9a', 0.6)); }
    smooth(g, body(9)); fill(g, sd ? mix('#ffe7b0', D, sd) : '#ffe7b0'); smooth(g, body()); fill(g, R); g.save(); smooth(g, body()); g.clip(); brush(g, [[-200, 66], [-100, 104], [20, 70], [130, 60]], 62, D, { pow: 0.3 }); brush(g, [[-168, -58], [-108, -88], [-48, -68]], 15, lt(R, 0.4)); g.restore();
    ell(g, 26, 0, 41, 41); fill(g, Q(CREAM, 0.6)); ell(g, 26, 0, 33, 33); fill(g, '#3a1a14'); RR(g, -112, -34, 24, 68, 6); fill(g, '#5a3420');
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; ell(g, -52 + Math.cos(a) * 15, 60 + Math.sin(a) * 13, 9, 9); fill(g, Q('#fffaf0', 0.45)); } ell(g, -52, 60, 8, 8); fill(g, Q(I.YEL, 0.3));
    g.strokeStyle = Q('#fff6e0', 0.7); g.lineCap = 'round'; g.lineWidth = 2.6; for (let i = 0; i < 4; i++) { if (o.snap && i === 0) continue; const q = -11 + i * 7.4, wob = (o.ring ?? 0) * Math.sin(i * 2 + (o.t ?? 0) * 60) * 4; g.beginPath(); g.moveTo(-100, q); g.quadraticCurveTo(150, q + wob, 440 + i * 12, q * 1.2); g.stroke(); }
    if (o.snap) { const k = o.snap; g.lineWidth = 3.4; if (o.curl !== false) { g.beginPath(); g.moveTo(500, 20); g.bezierCurveTo(560, 30 + 40 * k, 610, 10 + 70 * k, 600, 10 + 10 * k); g.bezierCurveTo(592, -26 * k, 556, 2, 580, 30 * k); g.stroke(); } g.beginPath(); g.moveTo(-100, -11); g.bezierCurveTo(-70, -11 - 70 * k, -8, -20 - 96 * k, 12, -30 - 40 * k); g.stroke(); }
    g.restore();
  }

  // ------------------------------------------------------------------ the country going by: v = how far the train has come, in px of the near hedge
  function country(g, x, y, w, h, v, o = {}) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (o.tunnel) { g.fillStyle = '#10121c'; g.fillRect(x, y, w, h); const p = 620, off = ((-v * 1.6) % p + p) % p; for (let i = -1; i < w / p + 2; i++) { brush(g, [[x + off + i * p, y + h * 0.07], [x + off + i * p + 130, y + h * 0.066]], 20, '#f0a33a', { pow: 0.3 }); } g.restore(); return; }
    g.fillStyle = SKY2; g.fillRect(x, y, w, h); g.fillStyle = SKY; g.fillRect(x, y, w, h * 0.34);
    const cl = ((-v * 0.05) % 900 + 900) % 900; for (const [cx, cy, k] of [[120, 0.24, 1], [560, 0.14, 0.8]]) { const X = x + ((cx + cl) % 900) - 120; for (const [a, b, r] of [[0, 0, 40], [44, 9, 34], [-42, 12, 30], [86, 18, 22]]) { ell(g, X + a * k, y + h * cy + b * k, r * k * 1.2, r * k * 0.72); fill(g, '#fffaf0'); } }
    const lay = (sp, y0, amp, per, col, tr) => { const off = v * sp, P = [[x - 40, y + h + 40, 1]]; for (let i = 0; i <= 16; i++) { const X = x - 40 + (w + 80) * i / 16, u = (X + off) / per; P.push([X, y + h * y0 - (Math.sin(u) * 0.6 + Math.sin(u * 2.3 + 1) * 0.4) * amp]); } P.push([x + w + 40, y + h + 40, 1]); smooth(g, P); fill(g, col); if (tr) { const p = tr, o2 = ((-off) % p + p) % p; for (let i = -1; i < w / p + 1; i++) { const n = Math.floor((v * sp) / p) + i, q = ((n * 73) % 17 + 17) % 17, X = x + o2 + i * p + q * 6, u = (X + off) / per, Y = y + h * y0 - (Math.sin(u) * 0.6 + Math.sin(u * 2.3 + 1) * 0.4) * amp; ell(g, X, Y - 15, 17 + q, 24 + q); fill(g, dk(col, 0.22)); } } };
    lay(0.12, 0.5, 38, 210, HILL[0]); lay(0.26, 0.64, 32, 170, HILL[1], 190); lay(0.55, 0.8, 22, 230, HILL[2], 260); lay(1, 0.95, 10, 160, HILL[3]);
    if (o.poles !== false) { const p = 900, off = ((-v) % p + p) % p; for (let i = -1; i < w / p + 1; i++) { const X = x + off + i * p; g.fillStyle = '#46536f'; g.fillRect(X, y - 10, 13, h + 20); g.fillRect(X + 6, y + 44, 96, 8); brush(g, [[X + 6, y + 8], [X + 92, y + 46]], 7, '#46536f', { pow: 0.1 }); brush(g, [[X + 84, y + 50], [X + 84, y + 66]], 9, '#c98a4a', { pow: 0.2 }); } }
    g.restore();
  }

  // a country station going by the windows, near to: a cream wall with a teal foot, windows, flower baskets, a scalloped canopy, a lamp
  function stationWall(g, x) {
    if (x > 1000 || x < -2600) return; g.fillStyle = '#f3dfb0'; g.fillRect(x, 560, 2400, 440); g.fillStyle = '#d9643a'; g.fillRect(x, 846, 2400, 160); g.fillStyle = '#fff6e0'; g.fillRect(x, 838, 2400, 14);
    for (let i = 0; i < 8; i++) { const X = x + 70 + i * 300; RR(g, X, 672, 120, 170, 12); fill(g, '#fff6e0'); RR(g, X + 11, 683, 98, 148, 7); fill(g, '#31557e'); g.fillStyle = '#fff6e0'; g.fillRect(X + 56, 683, 8, 148); const b = X + 214; brush(g, [[b, 640], [b, 716]], 7, '#2f3a58', { pow: 0.1 }); for (const [dx, dy, r, c] of [[-20, 0, 21, HILL[2]], [16, 4, 22, HILL[1]], [0, -10, 20, HILL[2]]]) { ell(g, b + dx, 728 + dy, r, r * 0.8); fill(g, c); } for (const [dx, dy, c] of [[-22, -6, I.RED], [-4, 4, '#fffaf0'], [14, -8, I.RED], [26, 6, I.YEL]]) { ell(g, b + dx, 728 + dy, 8, 8); fill(g, c); } }
    g.fillStyle = I.TEA; g.fillRect(x - 40, 560, 2480, 74); for (let i = 0; i < 40; i++) { ell(g, x - 10 + i * 62, 634, 31, 20); fill(g, i % 2 ? '#fff6e0' : I.TEA); }
  }

  // ------------------------------------------------------------------ the luggage on the rack
  function suitcase(g, x, y, w, h, c) { RR(g, x + w * 0.36, y - h - 15, w * 0.28, 22, 9); g.strokeStyle = dk(c, 0.45); g.lineWidth = 8; g.stroke(); RR(g, x, y - h, w, h, 13); fill(g, c); g.save(); g.clip(); brush(g, [[x + w * 0.9, y - h - 6], [x + w * 0.95, y + 6]], w * 0.24, dk(c), { pow: 0.3 }); g.fillStyle = lt(c, 0.4); g.fillRect(x, y - h * 0.62, w, 7); g.fillStyle = dk(c, 0.35); g.fillRect(x + w * 0.2, y - h, 11, h); g.fillRect(x + w * 0.72, y - h, 11, h); g.restore(); }
  function duffel(g, x, y, w, h, c) { smooth(g, [[x + 6, y - 2, 1], [x - 4, y - h * 0.5], [x + 16, y - h * 0.92], [x + w * 0.5, y - h], [x + w - 16, y - h * 0.92], [x + w + 4, y - h * 0.5], [x + w - 6, y - 2, 1]]); fill(g, c); g.save(); g.clip(); brush(g, [[x + w, y - h], [x + w - 4, y]], w * 0.36, dk(c), { pow: 0.3 }); brush(g, [[x + 16, y - h * 0.66], [x + w * 0.5, y - h * 0.74], [x + w - 16, y - h * 0.66]], 7, dk(c, 0.4), { pow: 0.2 }); g.restore(); brush(g, [[x + w * 0.24, y - h * 0.7], [x + w * 0.36, y - h * 1.18], [x + w * 0.64, y - h * 1.18], [x + w * 0.76, y - h * 0.7]], 9, dk(c, 0.4), { pow: 0.15 }); }

  // ------------------------------------------------------------------ the carriage, side on. v the train's distance; o: tunnel, guitar (on the rack), cond (what the conductor's doing), dim
  const RACK = 556, DOOR = [772, 480, 168, 900], GRACK = [204, 482, -0.025];
  function carriageBack(g, v, o = {}) {
    const wall = CREAM, wd = '#ecd9b0';
    g.fillStyle = '#fff6e2'; g.fillRect(-60, -60, 1200, 420); g.fillStyle = wall; g.fillRect(-60, 300, 1200, 1400);
    g.fillStyle = '#f1dfb8'; g.fillRect(-60, 262, 1200, 26);                                        // the ceiling's edge
    for (const x of [150, 540, 930]) { ell(g, x, 150, 92, 24); fill(g, o.lamps === false ? '#c9b98f' : '#fffdf2'); g.strokeStyle = wd; g.lineWidth = 8; ell(g, x, 150, 96, 27); g.stroke(); }
    // two wide windows
    for (const [x, w] of [[26, 352], [404, 340]]) { RR(g, x - 13, 582, w + 26, 384, 48); fill(g, '#d9a43a'); g.save(); RR(g, x, 595, w, 358, 38); g.clip(); country(g, x - 6, 589, w + 12, 370, v + x, { tunnel: o.tunnel }); if (o.stn != null) stationWall(g, o.stn - v); if (!o.tunnel) { g.save(); g.tex = 0; g.globalAlpha *= 0.2; poly(g, [[x + w * 0.1, 570], [x + w * 0.34, 570], [x + w * 0.1, 960], [x - w * 0.14, 960]]); fill(g, '#ffffff'); g.restore(); } g.restore(); }
    // the way through to the next carriage: an open doorway, and whoever stands in it (o.inDoor); a brass pole beyond it
    { const [x, y, w, h] = DOOR; g.fillStyle = '#b9832a'; g.fillRect(x - 16, y - 16, w + 32, h + 32); g.fillStyle = o.tunnel ? '#c08a45' : '#e0b064'; g.fillRect(x, y, w, h); g.fillStyle = o.tunnel ? '#a87434' : '#cb974d'; g.fillRect(x, y + h * 0.42, w, h); g.fillStyle = o.tunnel ? '#d09c55' : '#f0ca86'; g.fillRect(x + 26, y, w - 58, h * 0.16);
      g.fillStyle = '#e0ad48'; g.fillRect(x - 11, y - 11, 9, h + 20); g.fillRect(x - 11, y - 11, w + 20, 9); g.fillStyle = '#8f6220'; g.fillRect(x + w - 4, y, 8, h);
      g.fillStyle = '#c98f2c'; g.fillRect(996, 262, 20, 1300); g.fillStyle = '#f0c25a'; g.fillRect(999, 262, 6, 1300); }
    // the rack: a brass rail and a net of slats over the windows, with what's on it
    if (o.rack !== false) {
      { g.save(); g.tex = 0; g.globalAlpha *= 0.13; RR(g, -60, 400, 824, RACK - 398, 6); fill(g, '#5a3420'); g.restore(); } const lug = (c) => mix(c, '#4a2f33', 0.26 * (o.dull ?? 1)); if (o.guitar !== false) guitar(g, ...(o.gpos || GRACK), 0.62, { snap: 1, curl: false, shade: o.shade ?? 1 }); suitcase(g, 10, RACK, 172, 108, lug(I.TEA));  duffel(g, 640, RACK, 122, 82, lug('#b57a3e'));
      g.fillStyle = '#b9832a'; g.fillRect(-60, RACK - 2, 826, 13); g.fillStyle = '#e8b64a'; g.fillRect(-60, RACK - 4, 826, 5); for (const x of [8, 388, 752]) { smooth(g, [[x - 8, RACK, 1], [x + 8, RACK, 1], [x + 6, RACK + 34], [x + 2, RACK + 46, 1], [x - 6, RACK + 34]]); fill(g, '#b9832a'); }
    }
    if (o.inDoor) o.inDoor(g, DOOR[0] + DOOR[2] * 0.46, DOOR[1] + 190);
  }
  // the benches: a run of seat backs with cream headrests; the men sit in front of them
  function bench(g, xs, y, c, k = 1) { for (const x of xs) { smooth(g, [[x - 118 * k, y + 420, 1], [x - 122 * k, y + 40], [x - 104 * k, y + 4], [x, y - 7], [x + 104 * k, y + 4], [x + 122 * k, y + 40], [x + 118 * k, y + 420, 1]]); fill(g, c); g.save(); g.clip(); brush(g, [[x + 104 * k, y - 10], [x + 114 * k, y + 420]], 56 * k, dk(c, 0.24), { pow: 0.2 }); g.restore(); smooth(g, [[x - 86 * k, y + 60, 1], [x - 88 * k, y + 8], [x, y - 1], [x + 88 * k, y + 8], [x + 86 * k, y + 60, 1]]); fill(g, CREAM); } }
  // in front of you: the panel by the doors, and the yellow rail you're holding on to
  function rail(g, dy = 0) { g.save(); g.translate(0, dy); g.fillStyle = dk(I.TEA, 0.12); g.fillRect(-60, 1438, 1200, 544); g.fillStyle = dk(I.TEA, 0.3); g.fillRect(-60, 1452, 1200, 22); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { ell(g, 40 + i * 98 + (j % 2) * 49, 1580 + j * 92, 17, 17); fill(g, dk(I.TEA, 0.24)); } brush(g, [[-80, 1436], [540, 1433], [1160, 1436]], 40, '#e0961a', { pow: 0.05 }); brush(g, [[-80, 1427], [540, 1424], [1160, 1427]], 16, '#ffd45e', { pow: 0.05 }); g.restore(); }

  // ------------------------------------------------------------------ the station: sun from the left, hills, a train standing on the right
  const VP = [300, 884], side = (x) => { const u = (1140 - x) / 710; return [lerp(372, 806, u), lerp(1566, 936, u), 1 - u * 0.66]; };   // the train's roof line, its foot, and the scale there
  // a stretch of the train's side between two x's, from fraction a to b of its height
  const slab = (g, x0, x1, a, b, c) => { const [t0, f0] = side(x0), [t1, f1] = side(x1); poly(g, [[x0, lerp(t0, f0, a)], [x1, lerp(t1, f1, a)], [x1, lerp(t1, f1, b)], [x0, lerp(t0, f0, b)]]); fill(g, c); };
  function cloud(g, x, y, k) { for (const [a, b, r] of [[-86, 10, 34], [-40, -10, 46], [18, -24, 54], [74, -2, 42], [116, 14, 28]]) { ell(g, x + a * k, y + b * k, r * k * 1.15, r * k * 0.82); fill(g, '#fffaf0'); } g.fillStyle = '#fffaf0'; RR(g, x - 118 * k, y + 8 * k, 262 * k, 34 * k, 17 * k); g.fill(); }
  function tree(g, x, y, s, c) { brush(g, [[x, y], [x + 2 * s, y - 60 * s]], 13 * s, '#6b4630', { pow: 0.2 }); ell(g, x, y - 92 * s, 42 * s, 50 * s); fill(g, c); g.save(); g.clip(); brush(g, [[x + 34 * s, y - 140 * s], [x + 36 * s, y - 44 * s]], 44 * s, dk(c), { pow: 0.3 }); g.restore(); }
  // o: t (clouds drift), doors (0 shut .. 1 open), cond(g, x, y, s): whoever stands in the far door
  function station(g, o = {}) {
    const t = o.t ?? 0; g.save(); g.ang = 0.02; g.fillStyle = '#48b3df'; g.fillRect(-300, -300, 1700, 900); g.fillStyle = SKY; g.fillRect(-300, 420, 1700, 300); g.fillStyle = SKY2; g.fillRect(-300, 690, 1700, 300);
    cloud(g, 150 + t * 5, 640, 0.95); cloud(g, 640 + t * 4, 590, 0.62); cloud(g, -90 + t * 5, 250, 1.1); cloud(g, 930 + t * 3, 230, 0.9);
    if (o.sea) { g.fillStyle = '#2f9fc4'; g.fillRect(-300, 806, 1700, 130); for (let i = 0; i < 16; i++) { const X = ((i * 137 + t * 9) % 900) - 160, Y = 826 + (i * 53) % 78; brush(g, [[X, Y], [X + 40 + (i % 4) * 14, Y]], 6, '#a9e2ee', { pow: 0.4 }); } smooth(g, [[-300, 830, 1], [-300, 770], [-150, 740], [10, 766], [70, 812], [90, 830, 1]]); fill(g, HILL[1]); g.save(); g.translate(150 + t * 1.5, 812); smooth(g, [[-4, -76, 1], [-4, -8, 1], [-46, -8, 1]]); fill(g, '#fff6e2'); smooth(g, [[4, -66, 1], [4, -8, 1], [36, -8, 1]]); fill(g, I.ORG); smooth(g, [[-48, -4, 1], [44, -4, 1], [28, 14, 1], [-32, 14, 1]]); fill(g, '#c8321f'); g.restore(); }
    else { smooth(g, [[-300, 900, 1], [-300, 800], [-120, 762], [60, 790], [220, 752], [400, 800], [560, 780], [760, 830], [900, 900, 1]]); fill(g, HILL[0]); smooth(g, [[-300, 960, 1], [-300, 852], [-60, 826], [120, 846], [300, 822], [470, 860], [620, 850], [620, 960, 1]]); fill(g, HILL[1]);
    for (const [x, y, s] of [[-30, 900, 0.9], [58, 886, 0.62], [196, 884, 0.5], [390, 888, 0.42]]) tree(g, x, y, s, x > 150 ? HILL[2] : HILL[3]); }
    g.ang = 0.5;
    // the platform, running away to the hills; its yellow line; paving
    poly(g, [[-300, 1010], [VP[0] - 190, 906], [VP[0] + 150, 906], [1500, 1700], [1500, 2300], [-300, 2300]]); fill(g, SAND); poly(g, [[-300, 1010], [VP[0] - 190, 906], [VP[0] + 150, 906], [VP[0] + 150, 918], [VP[0] - 190, 918], [-300, 1030]]); fill(g, '#fff6e0');
    g.save(); poly(g, [[-300, 1030], [VP[0] - 190, 918], [VP[0] + 150, 918], [1500, 1700], [1500, 2300], [-300, 2300]]); g.clip(); g.strokeStyle = 'rgba(180,140,80,0.34)'; g.lineWidth = 4; for (const x of [-2100, -1300, -700, -260, 110, 470, 860, 1300]) { g.beginPath(); g.moveTo(VP[0] + (x - VP[0]) * 0.02, VP[1] + 20); g.lineTo(x, 2000); g.stroke(); } for (const y of [946, 990, 1052, 1140, 1262, 1430, 1660]) { g.beginPath(); g.moveTo(-300, y); g.lineTo(1500, y); g.stroke(); }
    poly(g, [[VP[0] + 118, 912], [VP[0] + 126, 912], [1130, 1700], [1666, 2300], [1461, 2300], [1010, 1700]]); fill(g, I.YEL); g.restore();
    // the train
    g.ang = -0.42; slab(g, 1240, 424, 0, 1, I.TEA); slab(g, 1240, 424, -0.02, 0.07, dk(I.TEA, 0.34)); slab(g, 1240, 424, 0.075, 0.1, CREAM); slab(g, 1240, 424, 0.64, 0.7, CREAM); slab(g, 1240, 424, 0.9, 1, dk(I.TEA, 0.5));
    for (const [a, b] of [[1240, 1080], [796, 714], [698, 630], [614, 556]]) { slab(g, a, b, 0.18, 0.54, '#ffc22b'); const m = (a - b) * 0.07; slab(g, a - m, b + m, 0.2, 0.52, '#31557e'); g.save(); g.tex = 0; g.globalAlpha *= 0.35; const [t0, f0] = side(a - m), [t1, f1] = side(b + m); poly(g, [[a - m, lerp(t0, f0, 0.2)], [lerp(a, b, 0.5), lerp(t0, f0, 0.2)], [lerp(a, b, 0.24), lerp(t0, f0, 0.52)], [a - m, lerp(t0, f0, 0.52)]]); fill(g, '#bfe6f2'); g.restore(); }
    for (const [a, b, k] of [[1064, 812, 1], [536, 462, 2]]) { slab(g, a, b, 0.12, 0.93, '#ffc22b'); const m = (a - b) * 0.06, d = o.doors ?? 1; slab(g, a - m, b + m, 0.14, 0.93, '#6a4a3a'); slab(g, a - m, b + m, 0.14, 0.5, '#8a6a4e'); if (k === 2 && o.cond) { const [t0, f0, s0] = side((a + b) / 2); g.save(); const [ta, fa] = side(a - m), [tb, fb] = side(b + m); g.beginPath(); g.moveTo(a - m, lerp(ta, fa, 0.14)); g.lineTo(b + m, lerp(tb, fb, 0.14)); g.lineTo(b + m, lerp(tb, fb, 0.92)); g.lineTo(a - m, lerp(ta, fa, 0.92)); g.closePath(); g.clip(); o.cond(g, (a + b) / 2, lerp(t0, f0, 0.93), (f0 - t0)); g.restore(); }
      const w = (a - b) * 0.5 * (1 - d * 0.76); slab(g, a - m, a - m - w, 0.14, 0.93, lt(I.TEA, 0.12)); slab(g, b + m + w, b + m, 0.14, 0.93, lt(I.TEA, 0.12)); }
    g.ang = 1.5;
    // the near side: a lamp, a bench, a tub of flowers
    if (o.near !== false) { brush(g, [[62, 1180], [62, 700]], 17, '#2f3a58', { pow: 0.1 }); brush(g, [[62, 706], [66, 664], [104, 652]], 13, '#2f3a58', { pow: 0.15 }); smooth(g, [[92, 654, 1], [128, 654, 1], [150, 694, 1], [70, 694, 1]]); fill(g, o.sea ? I.BLU : I.RED); ell(g, 110, 697, 30, 9); fill(g, '#fff3c4'); RR(g, 34, 1164, 56, 26, 6); fill(g, '#2f3a58');
      for (const [x, y, r, c] of [[-6, 1126, 30, HILL[2]], [30, 1112, 34, HILL[3]], [66, 1128, 26, HILL[2]]]) { ell(g, x + 120, y + 6, r, r * 0.9); fill(g, c); } for (const [x, y, c] of [[112, 1108, I.RED], [140, 1096, I.YEL], [166, 1112, I.RED], [184, 1130, I.YEL], [126, 1130, '#fffaf0']]) { ell(g, x, y, 9, 9); fill(g, o.sea ? (c === I.YEL ? '#c86bd0' : '#fffaf0') : c); } smooth(g, [[96, 1136, 1], [206, 1136, 1], [192, 1206, 1], [110, 1206, 1]]); fill(g, o.sea ? '#e9e2d2' : '#c8623c'); }
    g.restore();
  }
  // hand lettering for her card: each letter a few strokes of a fat marker, in a 100-high box
  const MK = { T: [54, [[4, 8], [52, 4]], [[28, 6], [26, 98]]], I: [16, [[10, 6], [9, 98]]], C: [56, [[52, 20], [34, 4], [10, 22], [6, 58], [22, 94], [52, 84]]], K: [56, [[8, 4], [8, 98]], [[50, 8], [12, 54], [54, 96]]], E: [48, [[46, 6], [8, 8], [8, 94], [48, 94]], [[10, 50], [40, 48]]], H: [58, [[8, 4], [8, 98]], [[52, 4], [52, 96]], [[10, 52], [50, 48]]], O: [64, [[34, 4], [8, 26], [8, 72], [34, 97], [58, 72], [58, 26], [32, 5]]], M: [74, [[8, 97], [12, 5], [38, 60], [62, 4], [68, 96]]] };
  function marker(g, txt, x, y, h, w, col) { const k = h / 100; let W = -14; for (const ch of txt) W += (MK[ch]?.[0] ?? 26) + 14; let cx = x - W * k / 2, i = 0; for (const ch of txt) { const L = MK[ch]; if (L) for (const st of L.slice(1)) brush(g, st.map(([a, b]) => [cx + a * k, y + (b + ((i * 37) % 7) - 3) * k]), w, col, { pow: 0.16, k0: 0.04, k1: 0.92 }); cx += ((L?.[0] ?? 26) + 14) * k; i++; } }
  // her open guitar case, flat on the ground: black outside, plum plush inside, a few coins, and the card propped up in it. (x, y) its
  // front edge's middle, a guitar's outline seen from a standing eye
  function openCase(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s); g.ang = 0.03; const O = (k, dy = 0, q = 0.6) => [[-296 - k, 0], [-276 - k * 0.8, -62 - k], [-206, -88 - k], [-128, -72 - k], [-74, -52 - k], [-18, -70 - k], [44, -62 - k], [78, -34 - k], [130, -26 - k], [236, -25 - k], [292 + k, -30 - k], [304 + k, 0], [292 + k, 30 + k], [236, 25 + k], [130, 26 + k], [78, 34 + k], [44, 62 + k], [-18, 70 + k], [-74, 52 + k], [-128, 72 + k], [-206, 88 + k], [-276 - k * 0.8, 62 + k]].map(([a, b]) => [a, b * q - 62 + dy]);
    g.save(); g.tex = 0; g.globalAlpha *= 0.24; smooth(g, O(24, 26).map(([a, b]) => [a + 26, b])); fill(g, INK); g.restore();
    smooth(g, O(17, 15)); fill(g, '#191425'); smooth(g, O(17)); fill(g, '#2e2740'); smooth(g, O(2, 2)); fill(g, '#8f2f50'); g.save(); smooth(g, O(2, 2)); g.clip(); smooth(g, O(-4, 16)); fill(g, '#c24a6c'); brush(g, [[-250, -26], [-190, -14], [-120, -22]], 20, '#d9688a', { pow: 0.4 }); g.restore(); for (const a of [-232, -60, 60]) { RR(g, a, -2, 30, 17, 5); fill(g, '#d9a43a'); }
    for (const [a, b, c] of [[-232, -70, '#ffc22b'], [-196, -52, '#e2e6ea'], [-172, -74, '#ffc22b'], [-226, -40, '#ffc22b'], [-150, -48, '#e2e6ea']]) { ell(g, a, b + 4, 15, 8); fill(g, dk(c, 0.35)); ell(g, a, b, 15, 8); fill(g, c); }
    if (o.card !== false) { g.save(); g.translate(96, -84); g.rotate(-0.035); RR(g, -166, -66, 332, 142, 4); fill(g, dk('#e0b878', 0.35)); RR(g, -170, -74, 332, 142, 4); fill(g, '#ecc88a'); marker(g, 'TICKET', -4, -60, 58, 13, '#1c2a55'); marker(g, 'HOME', -4, 6, 52, 13, '#c8321f'); g.restore(); }
    g.restore(); }
  // your ticket: cream card, a punched hole, a little train and an arrow
  function ticket(g, x, y, rot, s) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); smooth(g, [[-118, -66, 1], [118, -66, 1], [118, -16, 1], [106, 0], [118, 16, 1], [118, 66, 1], [-118, 66, 1], [-118, 16, 1], [-106, 0], [-118, -16, 1]]); fill(g, '#ffe9b8'); g.fillStyle = I.ORG; g.fillRect(-118, -66, 236, 27); smooth(g, [[-92, -18, 1], [-6, -18], [20, -4], [32, 22, 1], [-92, 22, 1]]); fill(g, I.TEA); g.fillStyle = '#fff6e2'; for (let i = 0; i < 3; i++) g.fillRect(-84 + i * 25, -9, 17, 14); smooth(g, [[-8, -9, 1], [4, -7], [16, 5, 1], [-8, 5, 1]]); fill(g, '#fff6e2'); for (const a of [-80, -58, -22, 4]) { ell(g, a, 27, 6, 6); fill(g, INK); } brush(g, [[-100, 37], [40, 37]], 5, INK, { pow: 0.1 }); brush(g, [[46, 4], [86, 4]], 10, I.RED, { pow: 0.15 }); smooth(g, [[78, -14, 1], [102, 4, 1], [78, 22, 1]]); fill(g, I.RED); g.restore(); }

  // their getaway: a little scooter in the railway's own colours, two helmets on it. (x, y) = the ground between its wheels, facing right
  function scooter(g, x, y, s) {
    const c = CREAM, d = mix('#e2d3ae', '#7a5a3a', 0.12), t = I.TEA, k = '#232a44'; g.save(); g.translate(x, y); g.scale(s, s);
    g.save(); g.tex = 0; g.globalAlpha *= 0.24; ell(g, 6, 2, 176, 13); fill(g, '#2a1d3a'); g.restore();
    for (const w of [-104, 112]) { ell(g, w, -38, 39, 39); fill(g, k); ell(g, w, -38, 19, 19); fill(g, '#d9d2c2'); ell(g, w, -38, 7, 7); fill(g, k); }
    brush(g, [[108, -40], [92, -128], [80, -214]], 17, '#4a5272', { pow: 0.05 });                                                                              // fork and steering
    smooth(g, [[-168, -62, 1], [-166, -112], [-118, -146], [-44, -142], [-8, -104], [6, -56, 1], [-50, -50], [-66, -78], [-104, -92], [-142, -76]]); fill(g, c); smooth(g, [[-150, -100], [-104, -126], [-50, -122], [-26, -98], [-70, -106], [-112, -106]]); fill(g, t);   // the back
    smooth(g, [[-20, -74, 1], [58, -74], [70, -92], [82, -190, 1], [106, -186, 1], [104, -110], [92, -58], [60, -48], [-16, -48, 1]]); fill(g, c); brush(g, [[92, -178], [88, -110], [72, -68]], 9, t, { pow: 0.1 });                                              // floor and leg shield
    smooth(g, [[66, -58, 1], [80, -88], [116, -94], [150, -74], [158, -48, 1], [140, -62], [112, -70], [84, -62]]); fill(g, d);                                             // mudguard
    smooth(g, [[-140, -142, 1], [-134, -164], [-60, -166], [-34, -148], [-36, -138, 1]]); fill(g, '#8a4630');                                                                 // seat
    ell(g, 104, -206, 17, 15, 0.1); fill(g, '#ffe9a0'); g.strokeStyle = '#4a5272'; g.lineWidth = 6; g.stroke(); brush(g, [[84, -214], [66, -232], [48, -230]], 11, k, { pow: 0.1 });
    // two helmets: hers in teal, his in blue
    const helmet = (hx, hy, col, r) => { g.save(); g.translate(hx, hy); g.rotate(r); smooth(g, [[-40, 0, 1], [-42, -26], [-22, -54], [16, -56], [40, -30], [42, 0, 1]]); fill(g, col); g.fillStyle = I.YEL; g.fillRect(-41, -13, 82, 9); brush(g, [[26, -10], [56, -4]], 10, dk(col), { pow: 0.2 }); g.restore(); };
    helmet(-96, -164, t, 0); helmet(56, -196, '#4c7fc4', 0.5); g.restore();
  }
  window.WD = { scooter, GRACK, stationWall, SKY, SKY2, HILL, SAND, SAND2, CREAM, RACK, DOOR, dk, lt, board, guitar, country, suitcase, duffel, carriageBack, bench, rail, cols, VP, side, station, openCase, ticket, marker, tree, cloud };
})();
