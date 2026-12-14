// film/world.js — reel 80's place: a sunny snowy ridge under a deep blue sky. Flat colour with one ink line on the near
// things (the sign, the rock, the props), none on the far ones (peaks, sky). Every function is pure: it draws what its
// arguments say and keeps nothing between frames. Sizes are in screen pixels unless a function says otherwise.
(() => {
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2, PI = Math.PI;
  const PP = () => window.PEOPLE;
  const INK = '#1c2233';
  const SNOW = '#f7fbff', SNOW_B = '#dbe6f7', SNOW_S = '#c3d0ee', SNOW_L = '#a9b6e2';

  const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------------------------------------------------------------- sky and sun
  function sky(g, y0, y1) {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, '#1a4fd0'); gr.addColorStop(0.55, '#3f86ee'); gr.addColorStop(1, '#a8dcff');
    g.fillStyle = gr; g.fillRect(-400, y0 - 2000, 1880, y1 - y0 + 2000);
  }
  function sun(g, x, y, r, t) {
    const glow = g.createRadialGradient(x, y, r * 0.4, x, y, r * 4.2);
    glow.addColorStop(0, 'rgba(255,252,230,0.95)'); glow.addColorStop(0.25, 'rgba(255,248,215,0.45)'); glow.addColorStop(1, 'rgba(255,248,215,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(x, y, r * 4.2, 0, TAU); g.fill();
    g.save(); g.translate(x, y); g.rotate(t * 0.05);
    g.strokeStyle = 'rgba(255,250,225,0.55)'; g.lineWidth = r * 0.12; g.lineCap = 'round';
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35); g.lineTo(Math.cos(a) * r * (k % 2 ? 1.75 : 2.05), Math.sin(a) * r * (k % 2 ? 1.75 : 2.05)); g.stroke(); }
    g.restore();
    g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }

  // ---------------------------------------------------------------- mountains: flat facets, lit from the left (the sun)
  // a range: peaks as [x, y] tops along a base line; each peak gets a lit face and a shaded face
  function range(g, peaks, base, lit, shade, edge) {
    g.beginPath(); g.moveTo(-400, base);
    for (const [x, y] of peaks) g.lineTo(x, y);
    g.lineTo(1480, base); g.closePath(); g.fillStyle = lit; g.fill();
    for (let i = 0; i < peaks.length; i++) {
      const [x, y] = peaks[i], nx = i + 1 < peaks.length ? peaks[i + 1] : [x + 300, base];
      const vx = (x + nx[0]) / 2, vy = Math.max(y, nx[1]) + (base - Math.max(y, nx[1])) * 0.35;   // the valley between
      g.beginPath(); g.moveTo(x, y); g.lineTo(nx[0] * 0.15 + x * 0.85 + 40, base); g.lineTo(vx + 30, base); g.lineTo(vx, vy); g.closePath();
      g.fillStyle = shade; g.fill();
    }
    if (edge) { g.strokeStyle = edge; g.lineWidth = 2; g.beginPath(); g.moveTo(-400, base); for (const [x, y] of peaks) g.lineTo(x, y); g.lineTo(1480, base); g.stroke(); }
  }
  function mountains(g, hz) {
    // far: pale lavender, soft
    range(g, [[-120, hz - 120], [120, hz - 250], [330, hz - 150], [520, hz - 290], [700, hz - 170], [900, hz - 330], [1150, hz - 190]], hz + 10, '#d9e4fb', '#b7c5ee');
    // near: white with blue shadow faces, the ridge we stand on runs off to the right
    range(g, [[-200, hz - 30], [60, hz - 150], [260, hz - 60], [430, hz - 175], [610, hz - 55], [820, hz - 210], [1040, hz - 70], [1250, hz - 120]], hz + 40, '#f2f6ff', '#c9d4f1');
  }

  // ---------------------------------------------------------------- the snowfield
  function snowfield(g, hz, t) {
    const gr = g.createLinearGradient(0, hz, 0, 1960);
    gr.addColorStop(0, '#eef4ff'); gr.addColorStop(0.35, SNOW); gr.addColorStop(1, '#e4ecfa');
    g.fillStyle = gr; g.fillRect(-400, hz, 1880, 2400);
    // wind-carved drifts: long soft blue shadows
    g.fillStyle = 'rgba(169,182,226,0.28)';
    for (let k = 0; k < 7; k++) {
      const y = hz + 60 + k * k * 22, x = ((k * 233) % 900) - 120, w = 360 + k * 90;
      g.beginPath(); g.ellipse(x + w / 2, y, w / 2, 10 + k * 3, -0.03, 0, PI); g.fill();
    }
  }
  // the trodden trail: a band of packed, bluer snow from the far ridge to your feet, with boot prints
  function trail(g, hz) {
    g.fillStyle = 'rgba(195,208,238,0.55)';
    g.beginPath(); g.moveTo(600, hz + 30); g.lineTo(640, hz + 30); g.quadraticCurveTo(720, hz + 380, 820, 1960); g.lineTo(260, 1960); g.quadraticCurveTo(430, hz + 380, 600, hz + 30); g.fill();
    g.fillStyle = 'rgba(150,165,215,0.45)';
    for (let k = 0; k < 26; k++) {
      const u = k / 25, y = lerp(hz + 50, 1900, u * u), sp = lerp(10, 120, u), x = lerp(620, 540, u) + (k % 2 ? sp * 0.5 : -sp * 0.5);
      g.beginPath(); g.ellipse(x, y, lerp(5, 34, u), lerp(2, 14, u), 0, 0, TAU); g.fill();
    }
  }
  // sparkles on the snow: four-point glints that wink on and off, each at its own place and rhythm
  function sparkles(g, t, region, n = 26, seed = 7) {
    const [x0, y0, x1, y1] = region;
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, hash(seed + i * 3.1)), y = lerp(y0, y1, hash(seed + i * 5.7)), per = 1.6 + hash(seed + i) * 2.4;
      const ph = ((t + hash(seed + i * 9.3) * per) % per) / per, a = Math.max(0, Math.sin(ph * PI * 3)) * (ph < 0.33 ? 1 : 0);
      if (a < 0.05) continue;
      const s = (4 + 7 * hash(seed + i * 2.2)) * a;
      g.fillStyle = `rgba(255,255,255,${0.95 * a})`;
      g.beginPath(); g.moveTo(x, y - s * 2); g.quadraticCurveTo(x, y, x + s * 2, y); g.quadraticCurveTo(x, y, x, y + s * 2); g.quadraticCurveTo(x, y, x - s * 2, y); g.quadraticCurveTo(x, y, x, y - s * 2); g.fill();
    }
  }

  // ---------------------------------------------------------------- the trail sign: a post and two blank arrow boards
  function sign(g, x, yBase, s) {
    const lw = Math.max(2, s * 0.012);
    const post = '#8a5a34', postD = '#6c4426', board = '#c98d52', boardD = '#a46c38';
    g.beginPath(); g.roundRect(x - 0.06 * s, yBase - 1.75 * s, 0.12 * s, 1.75 * s, 0.03 * s); g.fillStyle = post; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    g.fillStyle = postD; g.fillRect(x + 0.015 * s, yBase - 1.72 * s, 0.035 * s, 1.68 * s);
    const arrow = (y, dir) => {
      const w = 0.62 * s, h = 0.2 * s, x0 = dir > 0 ? x - 0.06 * s : x + 0.06 * s;
      const pts = dir > 0 ? [[x0, y], [x0 + w, y], [x0 + w + 0.12 * s, y + h / 2], [x0 + w, y + h], [x0, y + h]]
        : [[x0, y], [x0 - w, y], [x0 - w - 0.12 * s, y + h / 2], [x0 - w, y + h], [x0, y + h]];
      PP().shape(g, pts, board, lw);
      g.strokeStyle = boardD; g.lineWidth = Math.max(1, lw * 0.7);
      g.beginPath(); g.moveTo(x0 + dir * 0.05 * s, y + h * 0.5); g.lineTo(x0 + dir * (w - 0.05 * s), y + h * 0.5); g.stroke();
      // snow along the top
      g.fillStyle = SNOW; g.beginPath(); g.moveTo(pts[0][0], y + 1); g.quadraticCurveTo((pts[0][0] + pts[1][0]) / 2, y - 0.07 * s, pts[1][0], y + 1); g.lineTo(pts[1][0], y + 0.035 * s); g.lineTo(pts[0][0], y + 0.035 * s); g.fill();
    };
    arrow(yBase - 1.62 * s, 1); arrow(yBase - 1.3 * s, -1);
    g.fillStyle = SNOW; g.beginPath(); g.ellipse(x, yBase - 1.75 * s, 0.1 * s, 0.045 * s, 0, PI, TAU); g.fill();       // a cap of snow on the post
    g.fillStyle = 'rgba(169,182,226,0.6)'; g.beginPath(); g.ellipse(x + 0.1 * s, yBase, 0.3 * s, 0.05 * s, 0, 0, TAU); g.fill();   // its shadow
  }

  // a boulder with a cap of snow (Max's seat); (x, y) the middle of its base, w its width
  function rock(g, x, y, w, h) {
    const lw = Math.max(2, w * 0.012);
    g.fillStyle = 'rgba(150,165,215,0.55)'; g.beginPath(); g.ellipse(x + w * 0.12, y + h * 0.02, w * 0.62, h * 0.12, 0, 0, TAU); g.fill();
    PP().rounded(g, [[x - w * 0.5, y], [x - w * 0.46, y - h * 0.62], [x - w * 0.18, y - h], [x + w * 0.3, y - h * 0.94], [x + w * 0.52, y - h * 0.5], [x + w * 0.5, y]], '#7d8597', lw);
    g.fillStyle = '#626a7c'; g.beginPath(); g.moveTo(x + w * 0.1, y - h * 0.9); g.lineTo(x + w * 0.48, y - h * 0.5); g.lineTo(x + w * 0.46, y - 2); g.lineTo(x + w * 0.05, y - 2); g.closePath(); g.fill();
    PP().rounded(g, [[x - w * 0.47, y - h * 0.6], [x - w * 0.2, y - h * 1.04], [x + w * 0.32, y - h * 0.98], [x + w * 0.5, y - h * 0.55], [x + w * 0.2, y - h * 0.72], [x - w * 0.15, y - h * 0.68]], SNOW, lw);
  }

  // ---------------------------------------------------------------- breath: a small cloud that leaves a mouth and fades
  // (x, y) the mouth, k 0..1 through one breath, size the cloud's radius at its fullest, dir its drift (-1 left, +1 right)
  function breath(g, x, y, k, size, dir = 1) {
    if (k <= 0 || k >= 1) return;
    const a = Math.sin(PI * k) * 0.85, grow = 0.35 + 0.65 * Math.sqrt(k);
    g.save(); g.globalAlpha = a * 0.9;
    for (let i = 0; i < 4; i++) {
      const ox = dir * size * (0.9 * k + 0.36 * i * grow), oy = -size * (0.2 * k + 0.08 * i), r = size * grow * (0.55 - 0.08 * i);
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + ox, y + oy, r, 0, TAU); g.fill();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- props
  // the thermos (upright), its centre (x, y), h its height in px, ang its tilt
  function thermos(g, x, y, h, ang = 0, capOn = 0) {
    const lw = Math.max(1.5, h * 0.025), w = h * 0.34;
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, w * 0.22); g.fillStyle = '#2f8f6a'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#257256'; g.fillRect(w * 0.12, -h / 2 + lw, w * 0.22, h - 2 * lw);
    g.beginPath(); g.roundRect(-w * 0.42, -h / 2 - h * 0.08, w * 0.84, h * 0.1, w * 0.1); g.fillStyle = '#c9ccd3'; g.fill(); g.stroke();
    if (capOn) { g.beginPath(); g.roundRect(-w * 0.48, -h / 2 - h * 0.28, w * 0.96, h * 0.22, w * 0.15); g.fillStyle = '#c9ccd3'; g.fill(); g.stroke(); }
    g.restore();
  }
  // the cup (the thermos's lid): (x, y) its middle, h its height, ang its tilt; steam rises from it (fill 0..1)
  function cup(g, x, y, h, ang, t, fill = 1, steam = 1) {
    const lw = Math.max(1.5, h * 0.05), w = h * 1.0;
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2, -h / 2); g.lineTo(w * 0.4, h / 2); g.lineTo(-w * 0.4, h / 2); g.closePath();
    g.fillStyle = '#c9ccd3'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    if (fill > 0) { g.beginPath(); g.ellipse(0, -h / 2 + lw, w / 2 - lw, h * 0.12, 0, 0, TAU); g.fillStyle = '#8a5a2e'; g.fill(); }
    g.restore();
    if (steam > 0) {
      g.save(); g.globalAlpha = 0.55 * steam; g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(2, h * 0.09); g.lineCap = 'round';
      for (let i = 0; i < 2; i++) {
        const ph = t * 1.3 + i * 0.5, sx = x + (i - 0.5) * w * 0.35;
        g.beginPath(); g.moveTo(sx, y - h * 0.6);
        for (let k = 1; k <= 6; k++) g.lineTo(sx + Math.sin(ph * 3 + k * 0.9) * h * 0.18, y - h * 0.6 - k * h * 0.22);
        g.stroke();
      }
      g.restore();
    }
  }
  // spilt tea on the snow: a brown stain that spreads, and steam off it (k 0..1 since the spill)
  function spill(g, x, y, w, k, t) {
    if (k <= 0) return;
    const s = clamp(k * 3);
    g.fillStyle = 'rgba(138,90,46,0.75)';
    g.beginPath(); g.ellipse(x, y, w * s, w * 0.28 * s, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(x + w * 0.5 * s, y + w * 0.04, w * 0.35 * s, w * 0.12 * s, 0.2, 0, TAU); g.fill();
    const st = clamp(1 - (k - 0.2) / 2.5);
    if (st > 0) {
      g.save(); g.globalAlpha = 0.5 * st; g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(2, w * 0.06); g.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const sx = x + (i - 1) * w * 0.4; g.beginPath(); g.moveTo(sx, y - 4); for (let j = 1; j <= 5; j++) g.lineTo(sx + Math.sin(t * 4 + i + j) * w * 0.08, y - 4 - j * w * 0.13); g.stroke(); }
      g.restore();
    }
  }
  // a glove lying on the snow, palm up: (x, y) its middle, len its length, ang its direction (fingers)
  function glove(g, x, y, len, ang, col = '#2b2f3a', cuff = '#c64a3c') {
    const lw = Math.max(1.5, len * 0.03), u = len * 0.18;
    if (window.PROBE) { const m = g.getTransform(), p0 = m.transformPoint(new DOMPoint(x - len * 0.6, y - len * 0.4)), p1 = m.transformPoint(new DOMPoint(x + len * 0.6, y + len * 0.4));
      window.PROBE.push({ kind: 'glove', x0: Math.min(p0.x, p1.x), x1: Math.max(p0.x, p1.x), y0: Math.min(p0.y, p1.y), y1: Math.max(p0.y, p1.y) }); }
    g.save(); g.translate(x, y); g.rotate(ang);
    g.fillStyle = 'rgba(150,165,215,0.5)'; g.beginPath(); g.ellipse(len * 0.05, u * 0.9, len * 0.55, u * 0.55, 0, 0, TAU); g.fill();
    const parts = [
      () => g.roundRect(-len * 0.5, -u * 1.3, len * 0.34, u * 2.6, u * 0.4),                  // the cuff
      () => g.roundRect(-len * 0.2, -u * 1.2, len * 0.42, u * 2.4, u * 0.8),                  // the palm
      () => { for (let k = 0; k < 4; k++) g.roundRect(len * 0.16, -u * 1.15 + k * u * 0.6, len * 0.3 + (k === 1 || k === 2 ? len * 0.06 : 0), u * 0.52, u * 0.26); },
      () => g.ellipse(0, -u * 1.45, u * 0.75, u * 0.38, -0.5, 0, TAU),                        // the thumb
    ];
    g.lineJoin = 'round';
    g.beginPath(); parts.forEach((f) => f()); g.lineWidth = 2 * lw; g.strokeStyle = INK; g.stroke();
    g.beginPath(); parts.forEach((f) => f()); g.fillStyle = col; g.fill();
    g.beginPath(); g.roundRect(-len * 0.5, -u * 1.3, len * 0.34, u * 2.6, u * 0.4); g.fillStyle = cuff; g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = Math.max(1, lw * 0.7);
    g.beginPath(); g.moveTo(-len * 0.1, -u * 0.6); g.lineTo(len * 0.12, -u * 0.6); g.stroke();
    // a dusting of snow on it
    g.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(-len * 0.2 + k * len * 0.12, -u * (0.2 + 0.3 * (k % 2)), u * 0.14, 0, TAU); g.fill(); }
    g.restore();
  }

  // a rescue helicopter, side on, small: (x, y) its body's middle, L its length, t for the rotor
  function helicopter(g, x, y, L, t) {
    const lw = Math.max(1.5, L * 0.02);
    g.save(); g.translate(x, y);
    g.beginPath(); g.ellipse(0, 0, L * 0.3, L * 0.14, 0, 0, TAU); g.fillStyle = '#e8463a'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(L * 0.22, -L * 0.03); g.lineTo(L * 0.7, -L * 0.06); g.lineTo(L * 0.7, L * 0.0); g.lineTo(L * 0.22, L * 0.06); g.closePath(); g.fillStyle = '#f3f1ea'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(-L * 0.12, -L * 0.03, L * 0.11, L * 0.075, 0, 0, TAU); g.fillStyle = '#9fd4ff'; g.fill(); g.stroke();
    g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.moveTo(-L * 0.18, L * 0.2); g.lineTo(L * 0.18, L * 0.2); g.stroke();
    g.beginPath(); g.moveTo(-L * 0.1, L * 0.13); g.lineTo(-L * 0.12, L * 0.2); g.moveTo(L * 0.1, L * 0.13); g.lineTo(L * 0.12, L * 0.2); g.stroke();
    // the rotor: a blur disc and one blade's flash
    g.fillStyle = 'rgba(40,46,60,0.22)'; g.beginPath(); g.ellipse(0, -L * 0.18, L * 0.55, L * 0.04, 0, 0, TAU); g.fill();
    const a = Math.sin(t * 40); g.strokeStyle = 'rgba(30,34,46,0.7)'; g.lineWidth = lw * 1.2; g.beginPath(); g.moveTo(-L * 0.55 * a, -L * 0.18); g.lineTo(L * 0.55 * a, -L * 0.18); g.stroke();
    g.beginPath(); g.moveTo(0, -L * 0.14); g.lineTo(0, -L * 0.18); g.stroke();
    g.beginPath(); g.arc(L * 0.7, -L * 0.03, L * 0.07, 0, TAU); g.strokeStyle = 'rgba(30,34,46,0.35)'; g.stroke();
    g.restore();
  }

  window.WORLD = { SNOW, SNOW_B, SNOW_S, SNOW_L, sky, sun, mountains, snowfield, trail, sparkles, sign, rock, breath, thermos, cup, spill, glove, helicopter, hash };
})();
