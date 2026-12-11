// draw.js — reel 74's drawings. Every function is a pure function of its arguments (the seek(t) contract): no state
// between frames, no Math.random (seeded noise only), every drawing sealed in g.save()/g.restore().
(() => {
  const C = window.C;
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2;

  // ------------------------------------------------------------------ palette: a cold tube-light world and a warm day
  const P = {
    night: '#081a21', wall: '#0f2e38', wallHi: '#17414d', wallLo: '#0a2129',
    shutter: '#2a5563', shutterHi: '#3d7381', shutterLo: '#183842', rail: '#0c2830',
    tube: '#f2fffb', cold: '#bfeee2', coldGlow: '157, 255, 226',
    table: '#6d5a48', tableTop: '#84705a', tableHi: '#a08a70', tableEdge: '#3e3126', tableFace: '#55463a',
    plate: '#2e3b3f', slot: '#071114',
    blade: '#cfe0e2', bladeHi: '#ffffff', bladeMid: '#9fb7bb', bladeLo: '#62797e', tooth: '#e3eef0', tip: '#58666b',
    wood: '#c08752', woodHi: '#d9a774', woodLo: '#8e5a30', woodEnd: '#e6bf8e',
    skin: '#a8693f', skinHi: '#c2814f', skinLo: '#80492a', nail: '#d9a888',
    you: '#2f6fae', youLo: '#235586', youHi: '#4a8ccc',               // your sleeve: a plain blue shirt
    unc: '#5f7189', uncLo: '#46566b', uncHi: '#8296ae', uncLine: '#8fa3bb',   // his: a grey-blue check
    apron: '#6b4428', apronLo: '#4e301b',
    hair: '#1c1918', hairGrey: '#8a8580', moust: '#211c1a', brow: '#1c1716',
    sun: '#ffc24a', sunHi: '#fff0c2', sunWarm: '#ff8a3d', sky: '#8fd6f2', skyHi: '#d8f3ff',
    field: '#d8b75a', fieldLo: '#b8953e', tree: '#6f8a3c', haze: '#f3e1b0',
    heli: '#f4f1ea', heliLo: '#c9c4b8', heliWin: '#1d3a48', heliDark: '#2b2f33', stripe: '#e0533a',
    ink: '#ffffff', accent: '#ffe14d', danger: '#ff4b3a', paper: '#f4efe6',
  };

  // ------------------------------------------------------------------ small maths
  const ss = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const sm = (a, b, x) => ss((x - a) / (b - a));
  const eIO = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const eOut = (x) => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
  const eIn = (x) => { x = clamp(x); return x * x * x; };
  // ease out with a small overshoot that settles (a hand landing, a head stopping)
  const back = (x, s = 1.35) => { x = clamp(x); const u = x - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
  // minimum-jerk 0→1 (hands moving between key poses)
  const mj = (x) => { x = clamp(x); return x * x * x * (10 - 15 * x + 6 * x * x); };
  // keys: [[t, value, ease?], ...] → value at t (holds before the first and after the last key)
  function key(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i], [t0, v0] = keys[i - 1];
      if (t < t1) {
        const u = (t - t0) / (t1 - t0), k = (e || mj)(u);
        if (typeof v0 === 'number') return lerp(v0, v1, k);
        const o = {}; for (const n of Object.keys(v0)) o[n] = lerp(v0[n], v1[n] ?? v0[n], k); return o;
      }
    }
    return keys[keys.length - 1][1];
  }
  function hx(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(a, b, k) { const A = hx(a), B = hx(b); k = clamp(k); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; }
  const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${clamp(a)})`; };
  const rnd = (seed) => C.mulberry32(seed);
  const N1 = C.noise1(74), N2 = C.noise1(741), N3 = C.noise1(7411);

  function rrect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function poly(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
  // a capsule between two points, radii r0 → r1 (limbs, fingers)
  function capsule(g, x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1e-6, a = Math.atan2(dy, dx);
    const s = Math.asin(clamp((r0 - r1) / L, -0.99, 0.99));
    g.beginPath();
    g.arc(x0, y0, r0, a + Math.PI / 2 + s, a + Math.PI * 1.5 - s);
    g.arc(x1, y1, r1, a - Math.PI / 2 - s, a + Math.PI / 2 + s);
    g.closePath();
  }

  // ------------------------------------------------------------------ text (canvas): bold, kinetic
  function font(g, size, weight = 700, fam = 'Bahn', stretch = 'condensed') {
    g.font = `${weight} ${size}px ${fam}`; g.fontStretch = stretch; g.textBaseline = 'alphabetic';
  }
  // a word block: x, y = left baseline; opts: size, color, plate (rgba), align, track (letter spacing em)
  function label(g, str, x, y, o = {}) {
    const size = o.size || 96;
    g.save();
    font(g, size, o.weight || 700, o.fam || 'Bahn', o.stretch || 'condensed');
    g.textAlign = o.align || 'left';
    if (o.track) g.letterSpacing = `${o.track}em`;
    const w = g.measureText(str).width;
    const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    if (o.plate) {
      const px = o.padX ?? size * 0.22, py = o.padY ?? size * 0.12;
      g.fillStyle = o.plate; rrect(g, x0 - px, y - size * 0.84 - py, w + 2 * px, size * 1.0 + 2 * py, o.radius ?? size * 0.12); g.fill();
    }
    if (o.shadow) { g.shadowColor = o.shadow; g.shadowBlur = o.shadowBlur ?? size * 0.18; g.shadowOffsetY = o.shadowY ?? size * 0.04; }
    g.fillStyle = o.color || P.ink;
    g.fillText(str, x, y);
    g.restore();
    return w;
  }
  function measure(g, str, size, weight = 700, fam = 'Bahn', stretch = 'condensed') {
    g.save(); font(g, size, weight, fam, stretch); const w = g.measureText(str).width; g.restore(); return w;
  }

  // ------------------------------------------------------------------ the workshop (POV at the saw, looking down at the table)
  // o: { day 0..1 (warm light from the open shutter), open 0..1 (shutter raised), t, heli: {x,y,s}, vis }
  function room(g, o) {
    const day = o.day || 0, t = o.t || 0;
    g.save();
    // back wall
    const wg = g.createLinearGradient(0, 0, 0, 1100);
    wg.addColorStop(0, mix(P.wallLo, '#5b4a35', day * 0.5)); wg.addColorStop(0.55, mix(P.wall, '#7a6448', day * 0.6)); wg.addColorStop(1, mix(P.wallHi, '#9a7d55', day * 0.6));
    g.fillStyle = wg; g.fillRect(-300, -200, 1980, 1500);           // wide: the view pans right as your hand goes round the blade
    // the shutter opening, behind the saw: x 140..940, y 300..1000 (its bottom edge is the floor line behind the table)
    const X0 = 430, X1 = 1010, Y0 = 330, Y1 = 800;
    const top = lerp(Y1, Y0 - 40, o.open || 0);                 // the shutter's bottom bar rises from the floor to the lintel
    // outside, seen through the opening (only where the shutter has risen)
    if ((o.open || 0) > 0.001) {
      g.save(); g.beginPath(); g.rect(X0, top, X1 - X0, Y1 - top); g.clip();
      outside(g, X0, Y0, X1, Y1, t, o.heli);
      g.restore();
    }
    // shutter slats from the lintel down to the bottom bar
    g.save(); g.beginPath(); g.rect(X0, Y0 - 60, X1 - X0, top - (Y0 - 60)); g.clip();
    const sg = g.createLinearGradient(0, Y0, 0, Y1);
    sg.addColorStop(0, mix(P.shutterLo, '#6d6150', day * 0.5)); sg.addColorStop(1, mix(P.shutter, '#8d7c62', day * 0.5));
    g.fillStyle = sg; g.fillRect(X0, Y0 - 60, X1 - X0, top - Y0 + 60);
    const slat = 26;
    for (let y = top - slat; y > Y0 - 60; y -= slat) {
      g.fillStyle = `rgba(${Math.round(lerp(61, 196, day * 0.5))}, ${Math.round(lerp(115, 173, day * 0.5))}, ${Math.round(lerp(129, 133, day * 0.5))}, 0.55)`; g.fillRect(X0, y, X1 - X0, 3);
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(X0, y + slat - 5, X1 - X0, 5);
    }
    // the bottom bar
    g.fillStyle = mix(P.rail, '#3b3226', day * 0.4); g.fillRect(X0 - 6, top - 14, X1 - X0 + 12, 16);
    g.restore();
    // daylight slits under a closed shutter (thin, faint, far from the saw)
    if ((o.open || 0) < 0.02) {
      const k = 0.55 + 0.1 * N1(t * 0.7);
      g.fillStyle = `rgba(255, 214, 140, ${0.5 * k})`; g.fillRect(X0 + 10, Y1 - 6, X1 - X0 - 20, 3);
      g.fillStyle = `rgba(255, 214, 140, ${0.18 * k})`; g.fillRect(X0 + 40, Y1 - 120, 120, 2);
    }
    // the frame of the opening (steel channels)
    g.fillStyle = mix(P.rail, '#2e281f', day * 0.4);
    g.fillRect(X0 - 22, Y0 - 70, 22, Y1 - Y0 + 70); g.fillRect(X1, Y0 - 70, 22, Y1 - Y0 + 70); g.fillRect(X0 - 22, Y0 - 92, X1 - X0 + 44, 26);
    // floor behind the table
    const fg = g.createLinearGradient(0, Y1, 0, 1300);
    fg.addColorStop(0, mix('#14303a', '#a88552', day)); fg.addColorStop(1, mix('#0b2129', '#7a5f3a', day));
    g.fillStyle = fg; g.fillRect(-300, Y1, 1980, 400);
    g.restore();
  }
  function switchBox(g, x, y, off, day) {
    g.save();
    g.fillStyle = mix('#1e3c44', '#6b5a40', day * 0.6); rrect(g, x - 34, y - 58, 68, 116, 8); g.fill();
    g.fillStyle = mix('#2c535d', '#8a7452', day * 0.6); rrect(g, x - 26, y - 50, 52, 100, 6); g.fill();
    // a lever: up = on, down = off
    const a = lerp(-0.55, 0.55, off);
    g.translate(x, y); g.rotate(a);
    g.fillStyle = '#c23b2b'; rrect(g, -8, -40, 16, 40, 6); g.fill();
    g.restore();
  }
  // the field outside, the sky, and the helicopter climbing away (seen by eye: its rotor a blur)
  function outside(g, X0, Y0, X1, Y1, t, heli) {
    const sky = g.createLinearGradient(0, Y0, 0, Y1);
    sky.addColorStop(0, P.sky); sky.addColorStop(0.75, P.skyHi); sky.addColorStop(1, P.haze);
    g.fillStyle = sky; g.fillRect(X0, Y0 - 60, X1 - X0, Y1 - Y0 + 60);
    // far trees and the field
    g.fillStyle = P.tree;
    for (let i = 0; i < 9; i++) { const x = X0 + i * 100 - 20, h = 34 + 18 * ((i * 37) % 5) / 5; g.beginPath(); g.ellipse(x + 50, Y1 - 150, 70, h, 0, 0, TAU); g.fill(); }
    g.fillStyle = P.field; g.fillRect(X0, Y1 - 150, X1 - X0, 150);
    g.fillStyle = P.fieldLo; g.fillRect(X0, Y1 - 60, X1 - X0, 60);
    if (heli) helicopter(g, heli.x, heli.y, heli.s, { blur: 1, t, tilt: heli.tilt || -0.06 });
  }

  // ------------------------------------------------------------------ the tube light (a batten on the back wall)
  // o: { x, y, w, on 0..1 (brightness), pulse 0..1 (a flash in the slowed-down explanation) }
  function tube(g, x, y, w, o = {}) {
    const on = o.on ?? 1, b = clamp(on);
    g.save();
    // glow on the wall
    if (b > 0.01) {
      const gr = g.createRadialGradient(x, y + 10, 10, x, y + 40, w * 0.75);
      gr.addColorStop(0, `rgba(${P.coldGlow}, ${0.34 * b})`); gr.addColorStop(1, `rgba(${P.coldGlow}, 0)`);
      g.fillStyle = gr; g.fillRect(x - w, y - w * 0.6, w * 2, w * 1.4);
    }
    // the batten
    g.fillStyle = '#c9d6d4'; rrect(g, x - w / 2 - 14, y - 10, w + 28, 26, 6); g.fill();
    g.fillStyle = '#8fa2a0'; g.fillRect(x - w / 2 - 14, y + 10, w + 28, 6);
    // the tube
    g.fillStyle = mix('#5f7a78', P.tube, b); rrect(g, x - w / 2, y - 22, w, 20, 10); g.fill();
    if (b > 0.01) { g.shadowColor = `rgba(${P.coldGlow}, ${0.9 * b})`; g.shadowBlur = 30 * b; g.fillStyle = `rgba(255,255,255,${0.9 * b})`; rrect(g, x - w / 2 + 6, y - 18, w - 12, 8, 4); g.fill(); }
    g.restore();
  }

  // ------------------------------------------------------------------ the table saw (side-on: the blade faces you)
  // Geometry for the POV shots. The table top is a trapezoid; the blade rises through a slot at yT.
  const SAW = { cx: 520, cy: 1330, R: 470, yT: 1105, n: 60 };
  function table(g, o = {}) {
    const day = o.day || 0;
    g.save();
    // top surface
    const near = 1760, far = 790;
    const tg = g.createLinearGradient(0, far, 0, near);
    tg.addColorStop(0, mix(P.tableTop, '#b48a58', day)); tg.addColorStop(1, mix(P.table, '#8f6a42', day));
    g.fillStyle = tg; poly(g, [[-120, far], [1600, far], [1900, near], [-420, near]]); g.fill();
    // wood grain, very faint
    g.strokeStyle = rgba('#000000', 0.06); g.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const u = i / 13, y = lerp(far + 18, near - 10, u * u); g.beginPath(); g.moveTo(-400, y); g.lineTo(1880, y + 8); g.stroke(); }
    // the steel insert round the blade, and its slot
    g.fillStyle = mix(P.plate, '#6b6156', day * 0.5); poly(g, [[SAW.cx - 500, SAW.yT - 30], [SAW.cx + 500, SAW.yT - 30], [SAW.cx + 530, SAW.yT + 36], [SAW.cx - 530, SAW.yT + 36]]); g.fill();
    g.fillStyle = P.slot; g.fillRect(SAW.cx - 470, SAW.yT - 5, 940, 11);
    // front face of the table (thickness)
    g.fillStyle = mix(P.tableFace, '#6a4d30', day); poly(g, [[-420, near], [1900, near], [1900, near + 70], [-420, near + 70]]); g.fill();
    g.restore();
  }
  // the blade: a = rotation (radians, the teeth's phase), smear = angle swept during one look (radians):
  // 0 crisp; one tooth (TAU/n) or more and the teeth melt into a band (what an eye sees under steady light at speed)
  function blade(g, o = {}) {
    const cx = o.cx ?? SAW.cx, cy = o.cy ?? SAW.cy, R = o.R ?? SAW.R, n = o.n ?? SAW.n, yT = o.yT ?? SAW.yT;
    const a = o.a || 0, smear = Math.max(0, o.smear || 0), day = o.day || 0, lit = o.lit ?? 1;
    const sp = TAU / n, r0 = R * 0.915, ga = g.globalAlpha;
    g.save();
    g.beginPath(); g.rect(cx - R - 60, cy - R - 60, 2 * R + 120, (o.clipTable === false ? 2 * R + 120 : yT - (cy - R - 60))); g.clip();
    // body: a steel disc, lit from above
    const bg = g.createLinearGradient(cx, cy - R, cx, cy + R * 0.2);
    bg.addColorStop(0, mix(P.bladeHi, P.sunHi, day * 0.6)); bg.addColorStop(0.35, mix(P.blade, '#f3dcb0', day * 0.6)); bg.addColorStop(1, mix(P.bladeMid, '#b8a07a', day * 0.6));
    g.globalAlpha = ga * lit;
    g.fillStyle = bg; g.beginPath(); g.arc(cx, cy, r0, 0, TAU); g.fill();
    // concentric grinding rings (round: they look the same at any angle)
    g.strokeStyle = 'rgba(80,110,115,0.16)'; g.lineWidth = 2;
    for (let i = 1; i < 9; i++) { g.beginPath(); g.arc(cx, cy, r0 * (0.32 + i * 0.075), 0, TAU); g.stroke(); }
    // the teeth
    const k = smear / sp;                      // teeth swept per look
    if (k >= 1.2) {
      // the teeth average into a soft, see-through rim (what a spinning blade looks like to an eye)
      const [br, bgc, bb] = day > 0.5 ? [255, 226, 176] : [190, 214, 216];
      const band = g.createRadialGradient(cx, cy, r0 - 4, cx, cy, R * 1.015);
      band.addColorStop(0, `rgba(${br},${bgc},${bb},${0.9 * lit})`); band.addColorStop(0.55, `rgba(${br},${bgc},${bb},${0.5 * lit})`); band.addColorStop(1, `rgba(${br},${bgc},${bb},0)`);
      g.fillStyle = band; g.beginPath(); g.arc(cx, cy, R * 1.015, 0, TAU); g.arc(cx, cy, r0 - 4, 0, TAU, true); g.fill('evenodd');
      // spin arcs just outside the rim: thin tails sweeping the way the top runs (a drawn cue that it's turning)
      if (o.swoosh) {
        const sw = o.swoosh;
        g.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const a0 = -sw * TAU * 0.9 + i * TAU / 4, rr = R * (1.06 + 0.035 * (i % 2));
          const gr = g.createLinearGradient(cx + Math.cos(a0) * rr, cy + Math.sin(a0) * rr, cx + Math.cos(a0 + 0.9) * rr, cy + Math.sin(a0 + 0.9) * rr);
          gr.addColorStop(0, `rgba(255,240,205,${0.85 * lit})`); gr.addColorStop(1, 'rgba(255,240,205,0)');
          g.strokeStyle = gr; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, rr, a0, a0 + 0.9); g.stroke();
        }
      }
      // the steel's sheen smeared round into fine circles (they stay put: they are reflections, not marks)
      g.lineWidth = 2.5;
      for (let i = 0; i < 16; i++) {
        const rr = r0 * (0.3 + i * 0.043), a0 = -2.6 + 0.37 * ((i * 7) % 5), len = 0.9 + 0.5 * ((i * 3) % 4) / 4;
        g.strokeStyle = `rgba(255,255,255,${(0.16 + 0.1 * ((i * 5) % 3)) * lit})`;
        g.beginPath(); g.arc(cx, cy, rr, a0, a0 + len); g.stroke();
      }
    } else {
      const S = k < 0.02 ? 1 : Math.min(18, Math.ceil(k * 14) + 1);
      g.globalAlpha = ga * lit * (S === 1 ? 1 : 1.6 / S);
      for (let s = 0; s < S; s++) {
        const off = S === 1 ? 0 : -smear * (s / (S - 1) - 0.5);
        teeth(g, cx, cy, R, r0, n, a + off, day);
      }
    }
    g.globalAlpha = ga;
    // a fixed highlight (the light's reflection doesn't turn with the blade)
    g.save(); g.beginPath(); g.arc(cx, cy, r0, 0, TAU); g.clip();
    const hg = g.createLinearGradient(cx - R, cy - R * 0.9, cx + R * 0.4, cy);
    hg.addColorStop(0.35, 'rgba(255,255,255,0)'); hg.addColorStop(0.5, `rgba(255,255,255,${0.32 + 0.2 * day})`); hg.addColorStop(0.62, 'rgba(255,255,255,0)');
    g.fillStyle = hg; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    g.restore();
    g.restore();
  }
  // 60 hooked teeth; motion is toward smaller angles (the top of the blade runs left), so the cutting face leads that way
  function teeth(g, cx, cy, R, r0, n, a, day) {
    const sp = TAU / n;
    g.fillStyle = mix(P.tooth, '#f4e2bd', day * 0.6);
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const f = a + i * sp;
      const p = (ang, r) => [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
      const A = p(f + 0.48 * sp, r0 - 2), B = p(f - 0.12 * sp, R), Cc = p(f - 0.2 * sp, r0 + (R - r0) * 0.25), D = p(f - 0.5 * sp, r0 - 2);
      if (i === 0) g.moveTo(A[0], A[1]); else g.lineTo(A[0], A[1]);
      g.lineTo(B[0], B[1]); g.lineTo(Cc[0], Cc[1]); g.lineTo(D[0], D[1]);
    }
    g.closePath(); g.fill();
    // carbide tips
    g.fillStyle = mix(P.tip, '#6e6252', day * 0.5);
    for (let i = 0; i < n; i++) {
      const f = a + i * sp, p = (ang, r) => [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
      const q = [p(f - 0.12 * sp, R), p(f + 0.08 * sp, R - (R - r0) * 0.18), p(f - 0.02 * sp, R - (R - r0) * 0.55), p(f - 0.19 * sp, r0 + (R - r0) * 0.3)];
      poly(g, q); g.fill();
    }
  }
  // the blade's phase at time t for a steady speed (turns a second): exact on whole teeth when rps × n / fps is whole
  const turns = (t, rps) => (rps * t) % 1;

  // a plank on the table behind the blade (drawn before the blade)
  function plank(g, o = {}) {
    const day = o.day || 0;
    g.save();
    const x = o.x ?? 330, y = o.y ?? 930, w = o.w ?? 300, h = o.h ?? 46;
    g.fillStyle = mix(P.wood, '#e1a466', day); poly(g, [[x, y], [x + w, y - 8], [x + w + 10, y + h - 8], [x + 10, y + h]]); g.fill();
    g.fillStyle = mix(P.woodLo, '#a8703f', day); poly(g, [[x + 10, y + h], [x + w + 10, y + h - 8], [x + w + 10, y + h + 10], [x + 10, y + h + 18]]); g.fill();
    g.fillStyle = mix(P.woodEnd, '#f5d3a2', day); poly(g, [[x + w, y - 8], [x + w + 22, y - 2], [x + w + 30, y + h + 4], [x + w + 10, y + h - 8]]); g.fill();
    g.strokeStyle = rgba('#5a3418', 0.25); g.lineWidth = 2;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x + 18, y + i * h / 4); g.lineTo(x + w, y - 8 + i * h / 4); g.stroke(); }
    g.restore();
  }

  // ------------------------------------------------------------------ the dust the blade throws (the fair clue)
  // A plume off the back of the blade (its right side, where the teeth rise), curling up and away. Pure function of t.
  // amt 0..1 scales it (0 once the blade has stopped); frozen: t0 (the moment a photo was taken) holds the particles still.
  function dust(g, t, o = {}) {
    const amt = o.amt ?? 1; if (amt <= 0.001) return;
    const day = clamp(o.day || 0), size = o.size || 1, spd = o.speed || 1, { cx, cy, R } = SAW;
    const col = [lerp(214, 255, day), lerp(236, 226, day), lerp(226, 170, day)].map(Math.round).join(',');   // cold in the tube light, warm in the sun
    g.save();
    const life = 1.5, N = 76, r = rnd(77);
    const seeds = Array.from({ length: N }, () => [r(), r(), r(), r(), r()]);
    for (let i = 0; i < N; i++) {
      const [s0, s1, s2, s3, s4] = seeds[i];
      const age = ((t + s0 * life) % life) / life;            // 0..1
      // where it leaves the rim: the teeth rising out of the table, upper right; it flies off along their path (up and
      // a little left, the way the top runs) and outward, slowing, then lifts and curls on the air
      const phi = -0.56 - 0.44 * s2 * s2;
      const px = cx + Math.cos(phi) * (R + 6), py = cy + Math.sin(phi) * (R + 6);
      const out = 0.3 + 0.2 * s3, vx = Math.sin(phi) * 0.72 + Math.cos(phi) * out, vy = -Math.cos(phi) * 0.72 + Math.sin(phi) * out;
      const sp = (380 + 240 * s1) * spd, d = sp * (1 - Math.exp(-age * 2.6)) / 2.6;
      const curl = 30 * age * N2(s4 * 30 + t * 1.3 + age * 2);
      const x = Math.min(942, px + vx * d + curl * 0.6), y = py + vy * d - 40 * age * age + curl * 0.4;
      const a = amt * (age < 0.08 ? age / 0.08 : 1) * (1 - age) * (0.55 + 0.4 * s4);
      const rad = (2 + 3.4 * s2 + 6 * age * s1) * size;
      g.fillStyle = `rgba(${col}, ${a * 0.85})`;
      g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
    }
    // a faint haze along the path
    const hz = g.createRadialGradient(840, 960, 10, 840, 960, 130);
    hz.addColorStop(0, `rgba(${col},${0.14 * amt})`); hz.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = hz; g.fillRect(700, 820, 250, 280);
    // grains skittering on the table in front of the blade's end
    for (let i = 0; i < 18; i++) {
      const [s0, s1, s2] = seeds[i];
      const age = ((t * 0.9 + s0 * 2) % 2) / 2;
      const x = 930 - 170 * age - 20 * s1, y = SAW.yT + 22 + 90 * s2 + 8 * Math.sin(age * 9 + s1 * 6);
      g.fillStyle = `rgba(222,200,160,${amt * 0.6 * (1 - age)})`; g.fillRect(x, y, 4, 3);
    }
    g.restore();
  }

  // ------------------------------------------------------------------ arms and hands
  // two-bone IK: shoulder S, target T, lengths a (upper), b (fore); bend: +1 / -1 picks the elbow side. Never stretches:
  // a target out of reach is pulled in along the line; the elbow never bends past ~165°.
  function ik(S, T, a, b, bend = 1) {
    let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy);
    const dMax = (a + b) * 0.995, dMin = Math.abs(a - b) + 4;
    const dc = clamp(d, dMin, dMax), ux = dx / (d || 1), uy = dy / (d || 1);
    const W = [S[0] + ux * dc, S[1] + uy * dc];
    const cosA = clamp((a * a + dc * dc - b * b) / (2 * a * dc), -1, 1), A = Math.acos(cosA);
    const base = Math.atan2(uy, ux), ang = base + bend * A;
    const E = [S[0] + Math.cos(ang) * a, S[1] + Math.sin(ang) * a];
    return { S, E, W };
  }
  // a right hand, palm down, seen from above (the back of the hand): wrist W, pointing along dir (radians), scale s.
  // poses: 'reach' (fingers out, a little spread and curled), 'flat', 'grip' (fingers wrapped round something under it), 'fist'
  // The thumb sits on the left of the pointing direction (a right hand seen from above).
  function hand(g, W, dir, s, pose, skin = P.skin, o = {}) {
    const c = Math.cos(dir), si = Math.sin(dir);
    const L = (u, v) => [W[0] + c * u * s - si * v * s, W[1] + si * u * s + c * v * s];   // u along, v to the right
    const shade = o.shade ?? 0;
    g.save();
    const sk = skin, lo = o.skinLo || P.skinLo;
    // fingers first (under the back of the hand where they bend down)
    const fingers = pose === 'grip' ? [[-0.42, 0.55], [-0.14, 0.62], [0.14, 0.6], [0.4, 0.5]] : [[-0.42, 0.96], [-0.14, 1.08], [0.14, 1.04], [0.4, 0.86]];
    fingers.forEach(([v, len], i) => {
      let p0 = L(0.95, v * 0.9), p1;
      if (pose === 'reach') p1 = L(0.95 + len, v * (1.02 + 0.03 * i));
      else if (pose === 'flat') p1 = L(0.95 + len, v * 1.0);
      else if (pose === 'fist') p1 = L(1.15, v * 0.9);
      else p1 = L(0.95 + len * 0.55, v * 0.95 + 0.05);   // grip: short, they curl under and out of sight
      g.fillStyle = i === 3 ? mix(sk, '#000000', 0.06) : sk;
      capsule(g, p0[0], p0[1], p1[0], p1[1], 0.19 * s, 0.165 * s); g.fill();
      if (pose === 'reach' || pose === 'flat') { const n0 = L(0.95 + len - 0.14, v * (pose === 'reach' ? 1.02 + 0.03 * i : 1.0)); g.fillStyle = P.nail; g.beginPath(); g.ellipse(n0[0], n0[1], 0.09 * s, 0.065 * s, dir, 0, TAU); g.fill(); }
    });
    // the back of the hand
    g.fillStyle = sk;
    const pts = [L(0, -0.36), L(0.25, -0.5), L(1.02, -0.58), L(1.08, 0.58), L(0.25, 0.48), L(0, 0.34)];
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath(); g.fill();
    // knuckle line, a soft shade
    g.strokeStyle = rgba('#000000', 0.12); g.lineWidth = 0.05 * s;
    g.beginPath(); const k0 = L(0.92, -0.5), k1 = L(0.95, 0.5); g.moveTo(k0[0], k0[1]); g.lineTo(k1[0], k1[1]); g.stroke();
    // thumb on the left
    const t0 = L(0.25, -0.46), t1 = pose === 'grip' ? L(0.78, -0.62) : pose === 'fist' ? L(0.7, -0.5) : L(0.85, -0.95);
    g.fillStyle = mix(sk, '#000000', 0.04); capsule(g, t0[0], t0[1], t1[0], t1[1], 0.22 * s, 0.17 * s); g.fill();
    if (shade > 0) { g.globalAlpha = shade; g.fillStyle = '#000'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); }
    g.restore();
  }

  // his hand clamping your wrist, seen from above: W = the point on your forearm, F = your forearm's direction (radians),
  // aw = your forearm's width there, from = the side his hand comes from (+1: from the left of F, -1: from the right), s scale
  function gripOver(g, W, F, aw, s, o = {}) {
    const ux = Math.cos(F), uy = Math.sin(F), nx = -uy * (o.from ?? 1), ny = ux * (o.from ?? 1);   // n points from his side across your arm
    const at = (u, v) => [W[0] + ux * u * s + nx * v * s, W[1] + uy * u * s + ny * v * s];
    const sk = o.skin || P.skin, dk = mix(sk, '#000000', 0.18), half = aw / 2 / s;
    g.save();
    // the back of his hand, on his side of your arm, a little up the arm
    g.fillStyle = sk;
    const back = [at(-0.62, -half - 0.95), at(0.58, -half - 0.9), at(0.66, -half + 0.05), at(-0.6, -half + 0.08)];
    g.beginPath(); g.moveTo(back[0][0], back[0][1]); for (let i = 1; i < 4; i++) g.lineTo(back[i][0], back[i][1]); g.closePath(); g.fill();
    // four fingers lying across your arm, their tips curling round the far side
    const fu = [-0.46, -0.15, 0.16, 0.45];
    fu.forEach((u, i) => {
      const a = at(u, -half + 0.02), b = at(u * 0.96 + 0.03, half - 0.08), c = at(u * 0.94 + 0.05, half + 0.12);
      g.fillStyle = i === 3 ? mix(sk, '#000000', 0.07) : sk;
      capsule(g, a[0], a[1], b[0], b[1], 0.19 * s, 0.17 * s); g.fill();
      g.fillStyle = dk; capsule(g, b[0], b[1], c[0], c[1], 0.16 * s, 0.13 * s); g.fill();      // the curled tip, in shade
    });
    // knuckles: a soft line where the fingers leave the hand
    g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 0.06 * s; g.lineCap = 'round';
    const k0 = at(-0.58, -half + 0.04), k1 = at(0.6, -half + 0.04); g.beginPath(); g.moveTo(k0[0], k0[1]); g.lineTo(k1[0], k1[1]); g.stroke();
    // his thumb, on his side, wrapping under your arm (its tip just showing)
    const t0 = at(-0.7, -half - 0.55), t1 = at(-0.95, -half + 0.05);
    g.fillStyle = dk; capsule(g, t0[0], t0[1], t1[0], t1[1], 0.22 * s, 0.17 * s); g.fill();
    g.restore();
    return at(0, -half - 0.95);                                       // where his wrist joins the hand
  }

  // an arm seen from above in POV: shoulder off-screen, upper arm and forearm in a sleeve to the cuff, skin to the hand
  // o: { S, T, a, b, bend, w (upper arm width), sleeve colours, cuff (0..1 along the forearm), pose, handDir (radians, defaults to the forearm), s (hand scale) }
  // the outline of a limb through points with half-widths: one smooth tapered shape (no ball at the joint)
  function limbPath(g, pts, hw) {
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q0 = pts[Math.max(0, i - 1)], q1 = pts[Math.min(pts.length - 1, i + 1)];
      let dx = q1[0] - q0[0], dy = q1[1] - q0[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      L.push([p[0] - dy * hw[i], p[1] + dx * hw[i]]); R.push([p[0] + dy * hw[i], p[1] - dx * hw[i]]);
    }
    g.beginPath(); g.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < L.length; i++) g.lineTo(L[i][0], L[i][1]);
    const e = pts[pts.length - 1], a1 = Math.atan2(R[R.length - 1][1] - e[1], R[R.length - 1][0] - e[0]), a0 = Math.atan2(L[L.length - 1][1] - e[1], L[L.length - 1][0] - e[0]);
    g.arc(e[0], e[1], hw[hw.length - 1], a0, a1, true);
    for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    g.closePath();
  }
  function arm(g, o) {
    const J = ik(o.S, o.T, o.a, o.b, o.bend ?? 1);
    const fdir = Math.atan2(J.W[1] - J.E[1], J.W[0] - J.E[0]);
    const w0 = o.w || 120, w1 = w0 * 0.78, w2 = w0 * 0.56;
    const cuff = o.cuff ?? 0.78;
    const Cp = [lerp(J.E[0], J.W[0], cuff), lerp(J.E[1], J.W[1], cuff)];
    // points along the arm: shoulder, mid upper arm, elbow, mid forearm, cuff; the elbow gets a gentle bulge
    const M1 = [lerp(J.S[0], J.E[0], 0.5), lerp(J.S[1], J.E[1], 0.5)], M2 = [lerp(J.E[0], Cp[0], 0.5), lerp(J.E[1], Cp[1], 0.5)];
    g.save();
    // forearm skin from just inside the cuff to the wrist (nothing of it can show along the sleeve)
    g.fillStyle = o.skin || P.skin;
    const c0 = Math.max(0, cuff - 0.12), A0 = [lerp(J.E[0], J.W[0], c0), lerp(J.E[1], J.W[1], c0)];
    limbPath(g, [A0, [lerp(A0[0], J.W[0], 0.5), lerp(A0[1], J.W[1], 0.5)], J.W], [lerp(w1, w2, c0) / 2 * 0.86, lerp(w1, w2, (c0 + 1) / 2) / 2 * 0.86, w2 / 2]); g.fill();
    // the sleeve: one smooth shape from the shoulder to the cuff
    g.fillStyle = o.sleeve;
    limbPath(g, [J.S, M1, J.E, M2, Cp], [w0 / 2, w0 / 2 * 0.95, w1 / 2 * 1.04, w1 / 2 * 0.98, lerp(w1, w2, cuff) / 2 * 1.12]); g.fill();
    if (o.check) {                                   // a check pattern on his sleeve
      g.save(); limbPath(g, [J.S, M1, J.E, M2, Cp], [w0 / 2, w0 / 2 * 0.95, w1 / 2 * 1.04, w1 / 2 * 0.98, lerp(w1, w2, cuff) / 2 * 1.12]); g.clip();
      g.strokeStyle = o.check; g.lineWidth = 7; g.globalAlpha = 0.45;
      const ang = Math.atan2(J.E[1] - J.S[1], J.E[0] - J.S[0]);
      g.translate(J.E[0], J.E[1]); g.rotate(ang);
      for (let i = -16; i <= 16; i++) { g.beginPath(); g.moveTo(i * 38, -700); g.lineTo(i * 38, 700); g.stroke(); g.beginPath(); g.moveTo(-900, i * 38); g.lineTo(900, i * 38); g.stroke(); }
      g.restore();
    }
    // the cuff: a band where the sleeve ends (rolled)
    g.fillStyle = o.sleeveLo;
    const ca = [lerp(J.E[0], J.W[0], cuff - 0.06), lerp(J.E[1], J.W[1], cuff - 0.06)];
    limbPath(g, [ca, Cp], [lerp(w1, w2, cuff - 0.06) / 2 * 1.16, lerp(w1, w2, cuff) / 2 * 1.16]); g.fill();
    // a soft fold line inside the elbow
    g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(lerp(J.E[0], M1[0], 0.25), lerp(J.E[1], M1[1], 0.25)); g.quadraticCurveTo(J.E[0], J.E[1], lerp(J.E[0], M2[0], 0.3), lerp(J.E[1], M2[1], 0.3)); g.stroke();
    if (!o.noHand) hand(g, J.W, o.handDir ?? fdir, o.s || 70, o.pose || 'reach', o.skin || P.skin, { skinLo: o.skinLo, shade: o.shade });
    g.restore();
    return J;
  }

  // ------------------------------------------------------------------ the uncle's face (three-quarter view, facing right)
  // o: { x, y (chin), s, mouth: 0 shut, 1 'oh', 2 'ah' (wide), 3 'ee'; eyes: 1 wide, 0.6 normal; brow: lift 0..1; blink 0..1 }
  function uncleHead(g, o) {
    const s = o.s || 1, mouth = o.mouth || 0, eyes = o.eyes ?? 0.7, brow = o.brow ?? 0, blink = o.blink || 0;
    g.save(); g.translate(o.x, o.y); g.scale(s, s); g.rotate(o.tilt || 0);
    // neck and collar
    g.fillStyle = P.skinLo; g.fillRect(-46, -40, 92, 110);
    g.fillStyle = P.unc; poly(g, [[-190, 160], [-60, 10], [0, 60], [70, 8], [200, 160]]); g.fill();
    g.fillStyle = P.uncLo; poly(g, [[-60, 10], [0, 60], [-20, 90], [-80, 40]]); g.fill(); poly(g, [[70, 8], [0, 60], [20, 90], [90, 38]]); g.fill();
    // head
    g.fillStyle = P.skin;
    g.beginPath(); g.moveTo(-95, -330); g.bezierCurveTo(-140, -250, -135, -110, -95, -40); g.bezierCurveTo(-60, 10, 40, 20, 85, -30);
    g.bezierCurveTo(118, -70, 128, -150, 122, -210); g.bezierCurveTo(116, -300, 70, -350, -10, -355); g.bezierCurveTo(-50, -355, -80, -345, -95, -330); g.fill();
    // hair: short, dark, greying at the side, a solid shape locked to the skull. A low hairline with a side parting,
    // the forehead clear (so it never reads as a cap), the hair cut close above the ear.
    g.fillStyle = P.hair;
    g.beginPath(); g.moveTo(-124, -170); g.bezierCurveTo(-142, -262, -102, -350, -10, -362); g.bezierCurveTo(62, -370, 116, -330, 124, -262);
    g.bezierCurveTo(108, -284, 82, -296, 52, -298);                                   // the hairline over the forehead, right side
    g.bezierCurveTo(20, -300, -6, -292, -24, -276);                                   // the parting dips the hairline a little
    g.bezierCurveTo(-56, -282, -84, -262, -98, -228); g.bezierCurveTo(-104, -210, -104, -190, -100, -172); g.closePath(); g.fill();
    // a few strands' worth of shape: the parting line and the comb lines, drawn into the solid shape
    g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-24, -278); g.bezierCurveTo(-40, -320, -60, -344, -84, -340); g.stroke();
    for (const k of [0.2, 0.45, 0.7]) { g.beginPath(); g.moveTo(lerp(-20, 100, k), lerp(-300, -282, k)); g.bezierCurveTo(lerp(-30, 90, k), lerp(-340, -322, k), lerp(-50, 60, k), -352, lerp(-60, 30, k), -356); g.stroke(); }
    // a little grey at the temple
    g.fillStyle = P.hairGrey; g.beginPath(); g.moveTo(-118, -196); g.bezierCurveTo(-122, -218, -116, -236, -106, -248); g.lineTo(-100, -232); g.bezierCurveTo(-106, -220, -108, -206, -106, -194); g.closePath(); g.fill();
    // the pencil, tucked behind the ear (its tip in the hair, clear of the brow), then the ear over the hair's edge
    g.save(); g.translate(-120, -238); g.rotate(-0.62); g.fillStyle = '#e2b13a'; g.fillRect(-54, -7, 88, 14); g.fillStyle = '#f5d9a8'; poly(g, [[34, -7], [50, 0], [34, 7]]); g.fill(); g.fillStyle = '#d05a4a'; g.fillRect(-60, -7, 7, 14); g.restore();
    g.fillStyle = P.skin; g.beginPath(); g.ellipse(-114, -182, 24, 40, -0.2, 0, TAU); g.fill();
    g.fillStyle = P.skinLo; g.beginPath(); g.ellipse(-110, -180, 12, 24, -0.2, 0, TAU); g.fill();
    // brows (thick), lifted with alarm
    const by = -232 - 16 * brow;
    g.fillStyle = P.brow;
    g.save(); g.translate(-8, by); g.rotate(-0.08 - 0.12 * brow); rrect(g, -42, -9, 74, 18, 9); g.fill(); g.restore();
    g.save(); g.translate(84, by + 2); g.rotate(0.1 + 0.08 * brow); rrect(g, -30, -8, 52, 16, 8); g.fill(); g.restore();
    // eyes: white, iris looking at you (to the right and a little down)
    const eh = 22 * eyes * (1 - blink) + 1.5;
    for (const [ex, ew] of [[-6, 30], [80, 22]]) {
      g.fillStyle = '#f7f3ec'; g.beginPath(); g.ellipse(ex, -190, ew, eh, 0, 0, TAU); g.fill();
      if (eh > 6) { g.save(); g.beginPath(); g.ellipse(ex, -190, ew, eh, 0, 0, TAU); g.clip(); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(ex + ew * 0.28, -188, 12, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + ew * 0.28 + 4, -192, 3.5, 0, TAU); g.fill(); g.restore(); }
    }
    // nose (three-quarter, pointing right)
    g.fillStyle = P.skinLo; g.beginPath(); g.moveTo(52, -180); g.bezierCurveTo(70, -140, 96, -112, 88, -100); g.bezierCurveTo(74, -92, 56, -98, 44, -104); g.closePath(); g.fill();
    // mouth (under the moustache): 0 shut line, 1 'oh', 2 'ah', 3 'ee'
    const mx = 34, my = -50;
    g.fillStyle = '#3a1612';
    if (mouth === 0) { g.fillRect(mx - 34, my - 3, 62, 6); }
    else if (mouth === 1) { g.beginPath(); g.ellipse(mx, my + 6, 20, 26, 0, 0, TAU); g.fill(); }
    else if (mouth === 2) { g.beginPath(); g.ellipse(mx - 2, my + 10, 36, 34, 0, 0, TAU); g.fill(); g.fillStyle = '#efe7da'; g.fillRect(mx - 30, my - 18, 56, 10); }
    else { g.beginPath(); g.ellipse(mx - 2, my + 2, 34, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#efe7da'; g.fillRect(mx - 28, my - 8, 52, 7); }
    // moustache: one solid shape, locked to the face
    g.fillStyle = P.moust;
    g.beginPath(); g.moveTo(-30, -88); g.bezierCurveTo(0, -104, 60, -108, 96, -88); g.bezierCurveTo(104, -78, 100, -62, 86, -66);
    g.bezierCurveTo(60, -78, 20, -76, -10, -64); g.bezierCurveTo(-30, -60, -40, -78, -30, -88); g.fill();
    // a little stubble shade on the jaw (attached, never sliding)
    g.fillStyle = 'rgba(40,25,18,0.18)'; g.beginPath(); g.moveTo(-90, -110); g.bezierCurveTo(-80, -40, -20, 0, 50, -8); g.bezierCurveTo(90, -14, 112, -60, 116, -110); g.bezierCurveTo(80, -40, -40, -30, -90, -110); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ the uncle seen from behind, against daylight (a silhouette)
  // o: { x (feet centre), y (floor), s, lift 0..1 (arms from the bar at waist to overhead), reach 0..1 (left hand to the switch) }
  function uncleBack(g, o) {
    const s = o.s || 1, lift = o.lift || 0, reach = o.reach || 0, rim = o.rim ?? 0.6;
    g.save(); g.translate(o.x, o.y); g.scale(s, s);
    const body = '#20211f', rimC = `rgba(255,214,140,${rim})`;
    // legs
    g.fillStyle = body; g.fillRect(-46, -330, 40, 330); g.fillRect(8, -330, 40, 330);
    // trunk (rises a little as he lifts)
    const ty = -330 - 20 * lift;
    g.beginPath(); g.moveTo(-74, ty); g.lineTo(76, ty); g.lineTo(86, ty - 300); g.bezierCurveTo(60, ty - 330, -60, ty - 330, -84, ty - 300); g.closePath(); g.fill();
    // head
    g.beginPath(); g.ellipse(0, ty - 372, 50, 60, 0, 0, TAU); g.fill();
    // arms: right hand on the shutter's bar (rises with lift); left hand to the switch on the right
    const sh = [[-70, ty - 270], [72, ty - 270]];
    const barY = lerp(ty - 120, ty - 520, eOut(lift));
    const rH = [-40, barY], lH = reach > 0 && lift < 0.05 ? [lerp(30, 250, eIO(reach)), lerp(ty - 120, ty - 330, eIO(reach))] : [40, barY];
    for (const [S, T, bend] of [[sh[0], rH, -1], [sh[1], lH, 1]]) {
      const J = ik(S, T, 150, 140, bend);
      g.strokeStyle = body; g.lineCap = 'round'; g.lineWidth = 44; g.beginPath(); g.moveTo(J.S[0], J.S[1]); g.lineTo(J.E[0], J.E[1]); g.lineTo(J.W[0], J.W[1]); g.stroke();
      g.fillStyle = body; g.beginPath(); g.ellipse(J.W[0], J.W[1], 26, 22, 0, 0, TAU); g.fill();
    }
    // rim light on the edges (the daylight behind him)
    g.strokeStyle = rimC; g.lineWidth = 5; g.beginPath(); g.ellipse(0, ty - 372, 52, 62, 0, -1.1, 1.1); g.stroke();
    g.restore();
  }

  // ------------------------------------------------------------------ the helicopter (generic, no markings)
  // side view facing right; x, y = the hub of the main rotor; s scale; o: { rotor (turns: the rotor's phase), blur 0..1, tilt, t }
  function helicopter(g, x, y, s, o = {}) {
    const blur = o.blur || 0;
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.tilt || 0);
    // tail boom and fin
    g.fillStyle = P.heliLo; poly(g, [[-40, 70], [-330, 52], [-340, 66], [-40, 100]]); g.fill();
    g.fillStyle = P.heli; poly(g, [[-310, 58], [-350, 0], [-372, 4], [-352, 70]]); g.fill();
    // tail rotor: a small disc (always a blur at this size)
    g.fillStyle = 'rgba(40,45,50,0.35)'; g.beginPath(); g.ellipse(-356, 40, 34, 34, 0, 0, TAU); g.fill();
    // body
    g.fillStyle = P.heli; g.beginPath(); g.moveTo(-90, 40); g.bezierCurveTo(-60, -10, 80, -14, 140, 30); g.bezierCurveTo(176, 58, 172, 118, 120, 132);
    g.lineTo(-60, 132); g.bezierCurveTo(-110, 128, -120, 80, -90, 40); g.fill();
    g.fillStyle = P.stripe; g.fillRect(-96, 96, 250, 14);
    // windows
    g.fillStyle = P.heliWin; g.beginPath(); g.moveTo(60, 20); g.bezierCurveTo(110, 18, 150, 48, 158, 80); g.lineTo(70, 80); g.closePath(); g.fill();
    g.fillRect(-30, 36, 70, 40);
    // skids
    g.strokeStyle = P.heliDark; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-70, 132); g.lineTo(-80, 172); g.moveTo(90, 132); g.lineTo(100, 172); g.moveTo(-130, 174); g.lineTo(150, 174); g.stroke();
    // mast
    g.fillStyle = P.heliDark; g.fillRect(-8, -8, 16, 26);
    // main rotor: five blades on a flattened circle (seen from a little above), or a blur
    const RX = 330, RY = 46;
    if (blur > 0.01) {
      g.fillStyle = `rgba(60,66,72,${0.22 * blur})`; g.beginPath(); g.ellipse(0, -8, RX, RY, 0, 0, TAU); g.fill();
      g.strokeStyle = `rgba(60,66,72,${0.35 * blur})`; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -8, RX, RY, 0, 0, TAU); g.stroke();
    }
    if (blur < 0.99) {
      const ph = (o.rotor || 0) * TAU;
      g.globalAlpha = 1 - blur;
      for (let i = 0; i < 5; i++) {
        const a = ph + i * TAU / 5, ex = Math.cos(a) * RX, ey = -8 + Math.sin(a) * RY;
        const w = 10 * (0.55 + 0.45 * Math.abs(Math.sin(a)));
        const nx = -Math.sin(a) * w * 0.5, ny = Math.cos(a) * w * 0.12;
        g.fillStyle = Math.sin(a) > 0 ? '#3a4046' : '#24282c';
        poly(g, [[nx * 0.5, -8 + ny * 0.5], [ex + nx, ey + ny], [ex - nx, ey - ny], [-nx * 0.5, -8 - ny * 0.5]]); g.fill();
      }
      g.globalAlpha = 1;
    }
    g.fillStyle = P.heliDark; g.beginPath(); g.ellipse(0, -10, 16, 8, 0, 0, TAU); g.fill();
    g.restore();
  }

  // a small person in a crowd (a back or three-quarter silhouette with one colour accent); cap: maroon with a brim (the season's thief)
  function villager(g, x, y, s, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = o.body || '#5a6b7a'; rrect(g, -16, -64, 32, 50, 10); g.fill();
    g.fillStyle = o.legs || '#3a3530'; g.fillRect(-13, -16, 10, 22); g.fillRect(3, -16, 10, 22);
    g.fillStyle = o.skin || P.skin; g.beginPath(); g.arc(0, -78, 13, 0, TAU); g.fill();
    if (o.cap) {               // maroon cap with a brim, his hand holding it on
      g.fillStyle = '#7a1f2b'; g.beginPath(); g.arc(0, -84, 13.5, Math.PI, 0); g.fill(); g.fillRect(4, -86, 15, 5);
      g.strokeStyle = o.skin || P.skin; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, -54); g.lineTo(22, -72); g.lineTo(8, -92); g.stroke();
    } else if (o.scarf) {      // a scarf blowing out in the downwash
      g.fillStyle = o.scarf; poly(g, [[-10, -66], [-44 - 8 * (o.flap || 0), -74], [-40, -60], [-8, -58]]); g.fill();
      if (o.hair) { g.fillStyle = P.hair; g.beginPath(); g.arc(0, -82, 13.5, Math.PI * 1.05, -0.05); g.fill(); }
    } else { g.fillStyle = P.hair; g.beginPath(); g.arc(0, -82, 13.5, Math.PI * 1.05, -0.05); g.fill(); }
    g.restore();
  }

  // ------------------------------------------------------------------ a phone (our own, no brand), its screen clipped to a callback
  function phone(g, x, y, w, h, drawScreen) {
    g.save();
    g.fillStyle = '#111417'; rrect(g, x - 16, y - 16, w + 32, h + 32, 64); g.fill();
    g.strokeStyle = '#2b3036'; g.lineWidth = 4; rrect(g, x - 16, y - 16, w + 32, h + 32, 64); g.stroke();
    g.save(); rrect(g, x, y, w, h, 50); g.clip(); drawScreen(g, x, y, w, h); g.restore();
    g.fillStyle = '#111417'; rrect(g, x + w / 2 - 70, y + 14, 140, 34, 17); g.fill();   // the camera notch
    g.restore();
  }

  // a film strip of frames: (x, y) its left-top, fw, fh one frame, n frames, gap; drawFrame(g, i, fx, fy, fw, fh)
  function strip(g, x, y, fw, fh, n, gap, drawFrame, o = {}) {
    g.save();
    const W = n * (fw + gap) + gap, H = fh + 2 * 38;
    g.fillStyle = o.base || '#15181b'; rrect(g, x, y, W, H, 10); g.fill();
    g.fillStyle = o.hole || '#e9e2d3';
    for (let i = 0; i < n * 4 + 1; i++) { const hx0 = x + gap + i * (fw + gap) / 4; rrect(g, hx0, y + 12, 18, 14, 3); g.fill(); rrect(g, hx0, y + H - 26, 18, 14, 3); g.fill(); }
    for (let i = 0; i < n; i++) {
      const fx = x + gap + i * (fw + gap), fy = y + 38;
      g.save(); g.beginPath(); g.rect(fx, fy, fw, fh); g.clip(); drawFrame(g, i, fx, fy, fw, fh); g.restore();
    }
    g.restore();
    return { W, H };
  }

  // ------------------------------------------------------------------ the window on the back wall, left of the shutter
  // closed: two wooden leaves with thin bright cracks; open 0..1: the right-hand leaf swings in toward the wall (hinged left)
  const WIN = { x0: 150, x1: 398, y0: 360, y1: 740 };
  function windowLeft(g, o = {}) {
    const open = clamp(o.open || 0), t = o.t || 0;
    const { x0, x1, y0, y1 } = WIN, xm = (x0 + x1) / 2;
    g.save();
    // the opening: outside (sky, field, far helicopter) once a leaf moves
    g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
    const sky = g.createLinearGradient(0, y0, 0, y1); sky.addColorStop(0, P.sky); sky.addColorStop(0.7, P.skyHi); sky.addColorStop(1, P.haze);
    g.fillStyle = sky; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = P.tree; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x0 + 30 + i * 70, y1 - 70, 52, 30, 0, 0, TAU); g.fill(); }
    g.fillStyle = P.field; g.fillRect(x0, y1 - 62, x1 - x0, 62);
    if (o.heli) helicopter(g, o.heli.x, o.heli.y, o.heli.s, { blur: 1, tilt: -0.08 });
    g.restore();
    // the leaves: left leaf stays shut; right leaf folds toward the right jamb as it opens (its visible width shrinks)
    const leaf = (lx0, lx1, dark) => {
      g.fillStyle = dark; g.fillRect(lx0, y0, lx1 - lx0, y1 - y0);
      g.fillStyle = 'rgba(0,0,0,0.22)'; for (let i = 1; i < 5; i++) g.fillRect(lx0, y0 + i * (y1 - y0) / 5, lx1 - lx0, 4);
      g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 3; g.strokeRect(lx0 + 8, y0 + 8, lx1 - lx0 - 16, y1 - y0 - 16);
    };
    const wood = mix('#24414a', '#6e5236', o.day || 0), woodDk = mix('#1c353d', '#5a4229', o.day || 0);
    const fold = Math.cos(eOut(open) * Math.PI * 0.47);                      // each leaf folds toward its outer jamb
    const wl = (xm - x0) * fold, wr = (x1 - xm) * fold;
    if (wl > 2) leaf(x0, x0 + wl, open > 0.02 ? woodDk : wood);
    if (wr > 2) leaf(x1 - wr, x1, open > 0.02 ? woodDk : wood);
    // cracks of light while shut
    if (open < 0.02) { g.fillStyle = 'rgba(255,214,140,0.55)'; g.fillRect(xm - 2, y0 + 6, 4, y1 - y0 - 12); g.fillRect(x0 + 6, y1 - 3, x1 - x0 - 12, 3); }
    // the frame
    g.strokeStyle = mix('#0b2228', '#3b2b1c', o.day || 0); g.lineWidth = 16; g.strokeRect(x0 - 8, y0 - 8, x1 - x0 + 16, y1 - y0 + 16);
    g.restore();
  }
  // the sunbeam through the open leaf, down and right across the table to the blade. Returns its polygon (for clipping).
  function beamPoly(open) {
    const { x0, x1, y0, y1 } = WIN, xm = (x0 + x1) / 2, k = eOut(clamp(open));
    const xa = lerp(xm - 4, x0, k), xb = lerp(xm + 4, x1, k);              // the opening grows from the seam
    const dl = 0.46, dr = 0.8, Y = 1960;                                   // the light falls down and to the right, fanning a little
    return [[xa, y1], [xa, y0 + 20], [xb, y0], [xb + dr * (Y - y0), Y], [xa + dl * (Y - y1), Y]];
  }
  function beam(g, open, t, o = {}) {
    if (open <= 0.001) return;
    const pts = beamPoly(open);
    g.save();
    g.globalCompositeOperation = 'lighter';
    const bg = g.createLinearGradient(WIN.x1, WIN.y0, 900, 1300);
    bg.addColorStop(0, `rgba(255,205,120,${0.42 * open})`); bg.addColorStop(1, `rgba(255,170,80,${0.16 * open})`);
    g.fillStyle = bg; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-over';
    // dust motes drifting in the beam, settling (o.settle 0..1)
    g.save(); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.clip();
    const r = rnd(4242);
    for (let i = 0; i < 90; i++) {
      const sx = r(), sy = r(), sz = r(), sp = r();
      const x = 320 + sx * 900 + 30 * N3(i * 3.1 + t * 0.4), y = 500 + ((sy * 1200 + t * (18 + 30 * sp) * (o.settle ?? 1)) % 1200);
      g.fillStyle = `rgba(255,236,190,${0.55 * open * (0.4 + 0.6 * sz)})`; g.beginPath(); g.arc(x, y, 1.5 + 2.5 * sz, 0, TAU); g.fill();
    }
    g.restore();
    g.restore();
  }
  // the saw's push-button station on the wall, left of the window: green start over a red stop, its conduit running
  // down to the saw. pressed 0..1 (the red button pushed in)
  function station(g, x, y, pressed = 0, day = 0) {
    g.save();
    g.fillStyle = mix('#0b2228', '#3a2e22', day); g.fillRect(x - 5, y + 62, 10, 790 - (y + 62));
    g.fillStyle = mix('#3b4448', '#5a4c3c', day); rrect(g, x - 38, y - 66, 76, 132, 10); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.25)'; rrect(g, x - 30, y - 58, 60, 116, 8); g.fill();
    g.fillStyle = '#15191b'; g.beginPath(); g.arc(x, y - 30, 13, 0, TAU); g.fill();                                  // start: black, flush
    g.fillStyle = '#d23a2c'; g.beginPath(); g.arc(x, y + 22 + 2 * pressed, 25 - 4 * pressed, 0, TAU); g.fill();     // stop: a red mushroom
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(x - 7, y + 14 + 2 * pressed, 8, 0, TAU); g.fill();
    g.restore();
  }
  // the saw's stop button on the table's front face (bottom left): pressed 0..1
  function stopButton(g, x, y, pressed, day = 0) {
    g.save();
    g.fillStyle = mix('#1d2a2e', '#4a3a2a', day); rrect(g, x - 70, y - 44, 140, 88, 12); g.fill();
    g.fillStyle = '#3aa35a'; g.beginPath(); g.arc(x - 30, y, 20, 0, TAU); g.fill();         // green: start
    g.fillStyle = '#d23a2c'; g.beginPath(); g.arc(x + 30, y + 3 * pressed, 24 - 3 * pressed, 0, TAU); g.fill();   // red: stop
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(x + 24, y - 6 + 3 * pressed, 8, 0, TAU); g.fill();
    g.restore();
  }


  // ------------------------------------------------------------------ four teeth, close (the explanation's slow motion)
  // o: { shift (teeth moved since the start, fractional), lit 0..1, mark (index of the marked tooth, or null), y (tips' line) }
  function teethClose(g, o) {
    const lit = clamp(o.lit ?? 1), shift = o.shift || 0, tipY = o.y ?? 860;
    const SP = 300, HK = 330;                                                   // a tooth every 300 px, 330 px tall
    const steel = mix('#3f5559', '#eaf5f5', lit), steelLo = mix('#2b3b3e', '#a9c0c3', lit), tip = mix('#1f2b2e', '#4b5a5e', lit);
    g.save();
    // the body: brushed steel below the gullets, a bright band near the edge, darker toward the hub
    const bg = g.createLinearGradient(0, tipY, 0, tipY + 1200);
    bg.addColorStop(0, mix('#6d878b', '#ffffff', lit)); bg.addColorStop(0.18, steel); bg.addColorStop(0.45, mix('#2f4246', '#c2d6d8', lit)); bg.addColorStop(1, steelLo);
    g.fillStyle = bg;
    g.beginPath(); g.moveTo(-200, tipY + 1400);
    // the edge: for each tooth, gullet → straight back rising to the tip (to the left) → a steep hooked face → gullet
    const x0 = 540 - SP * 4.45 - (shift % 1) * SP;                             // teeth run left as shift grows
    for (let i = -1; i < 8; i++) {
      const xb = x0 + i * SP;                                                 // gullet bottom, right side of tooth i
      g.lineTo(xb + SP, tipY + HK * 0.82);
      g.lineTo(xb + SP * 0.36, tipY);                                          // up the back to the tip
      g.lineTo(xb + SP * 0.30, tipY + HK * 0.42);                              // down the hooked face
      g.quadraticCurveTo(xb + SP * 0.18, tipY + HK * 0.95, xb, tipY + HK * 0.82);   // round the gullet
    }
    g.lineTo(1300, tipY + 1400); g.closePath(); g.fill();
    g.strokeStyle = mix('#0b1d22', '#5b7377', lit); g.lineWidth = 6; g.stroke();
    // brushed lines in the steel (straight across: the blade's arc is too big to see here)
    g.save(); g.clip(); g.strokeStyle = `rgba(255,255,255,${0.08 + 0.1 * lit})`; g.lineWidth = 2;
    for (let i = 0; i < 26; i++) { const yy = tipY + HK * 0.9 + i * 34 + (i % 3) * 7; g.beginPath(); g.moveTo(-50, yy); g.lineTo(1130, yy + 6); g.stroke(); }
    g.restore();
    // carbide tips (darker), and a bright edge on each back
    for (let i = -1; i < 8; i++) {
      const xb = x0 + i * SP;
      g.fillStyle = tip; poly(g, [[xb + SP * 0.36, tipY], [xb + SP * 0.5, tipY + HK * 0.1], [xb + SP * 0.4, tipY + HK * 0.42], [xb + SP * 0.30, tipY + HK * 0.42]]); g.fill();
      g.strokeStyle = `rgba(255,255,255,${0.55 * lit})`; g.lineWidth = 5; g.beginPath(); g.moveTo(xb + SP * 0.5, tipY + HK * 0.1); g.lineTo(xb + SP * 0.96, tipY + HK * 0.78); g.stroke();
    }
    g.restore();
    if (o.mark == null) return null;
    // the marked tooth: tooth index o.mark counted from the one at the centre when shift = 0
    const xb = 540 + (o.mark - shift) * SP - SP * 0.45;                         // the marked tooth moves with the whole shift
    return [xb + SP * 0.38, tipY + HK * 0.22];
  }

  window.D = { P, SAW, WIN, ss, sm, eIO, eOut, eIn, back, mj, key, mix, rgba, rrect, poly, capsule, font, label, measure,
    room, switchBox, outside, tube, table, blade, teeth, turns, plank, dust, ik, hand, arm, uncleHead, uncleBack,
    helicopter, villager, phone, strip, windowLeft, beamPoly, beam, stopButton, station, teethClose, limbPath, gripOver, N1, N2, N3, TAU };
})();
