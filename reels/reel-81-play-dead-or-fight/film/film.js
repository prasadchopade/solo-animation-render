// Reel 81 Run, Play Dead or Fight? — film. Every scene is a pure function of t (seek-safe); each frame is sealed in
// g.save()/g.restore(). Times are seconds; scenes are placed in beats (120 bpm: a beat is 0.5 s).
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI;
  const { clear } = K;
  const { camera, key, V, M } = R3;
  const PI = Math.PI;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn'];
  const B = (s) => s * 2;
  const sm = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
  const ramp = (t, a, b) => sm((t - a) / (b - a));

  // ------------------------------------------------------------------ the clock (seconds; set from the placed voice)
  const T = Object.assign({
    turnHead: 1.45, huff: 3.05, rear: 4.85, slam: 5.42, clack1: 5.85, clack2: 6.1, headDown: 6.3, charge: 6.55,
    countFrom: 3.75, impact: 8.75,
    race: 9.45, finish: 10.3, playDead: 11.7, twistCut: 14.32, stamp: 15.6,
    flip: 16.85, flipEnd: 19.05, yosemite: 19.1,
    compare: 19.75, trace1: 22.25, trace2: 22.8, trace3: 23.5, chips: 24.6,
    fight: 25.3, kick: 28.02, lunge: 28.95, punch: 30.5, swing: 31.0, swat: 31.25, turnAway: 31.6,
    wide: 32.6, treeStop: 33.7, lookBack: 34.1, tilt: 34.6, grizzlyUp: 35.4, question: 36.6,
  }, window.TIMES || {});
  // the hits that land on words come from times.py (film/times.js): one clock for the picture and the sound

  // ------------------------------------------------------------------ type
  // safe-zone probe: with window.__boxes set, each overlay pushes its drawn box (screen px, outline included)
  function probe(g, x0, y0, x1, y1, label) {
    if (!window.__boxes) return;
    const m = g.getTransform(), pts = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
    window.__boxes.push([Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])), label, g.globalAlpha]);
  }
  function txt(g, s, x, y, size, o = {}) {
    g.save();
    g.font = `700 ${size}px Bahn`; g.fontStretch = o.stretch || 'condensed'; g.textBaseline = 'alphabetic';
    g.textAlign = o.align || 'left';
    if (o.alpha != null) g.globalAlpha *= o.alpha;
    g.lineJoin = 'round'; g.miterLimit = 2;
    if (o.shadow !== false) { g.shadowColor = 'rgba(20,14,10,0.35)'; g.shadowOffsetY = size * 0.05; g.shadowBlur = size * 0.08; }
    g.strokeStyle = o.stroke || '#1c140f'; g.lineWidth = o.lw ?? size * 0.12; g.strokeText(s, x, y);
    g.shadowColor = 'rgba(0,0,0,0)';
    g.fillStyle = o.fill || '#ffffff'; g.fillText(s, x, y);
    if (window.__boxes) {
      const mt = g.measureText(s), lw = (o.lw ?? size * 0.12) / 2, al = o.align || 'left';
      const x0 = al === 'center' ? x - mt.width / 2 : al === 'right' ? x - mt.width : x;
      probe(g, x0 - lw, y - mt.actualBoundingBoxAscent - lw, x0 + mt.width + lw, y + mt.actualBoundingBoxDescent + lw, s);
    }
    g.restore();
  }
  function chip(g, label, x, y, o = {}) {
    g.save();
    const size = o.size || 58;
    g.font = `700 ${size}px Bahn`; g.fontStretch = 'condensed';
    const w = g.measureText(label).width + size * 0.9, h = size * 1.5;
    if (o.alpha != null) g.globalAlpha *= o.alpha;
    g.translate(x, y); if (o.s != null) { g.translate(w / 2, h / 2); g.scale(o.s, o.s); g.translate(-w / 2, -h / 2); }
    g.shadowColor = 'rgba(20,14,10,0.35)'; g.shadowOffsetY = 6; g.shadowBlur = 12;
    K.rrect(g, 0, 0, w, h, h / 2); g.fillStyle = o.bg || '#ffffff'; g.fill();
    g.shadowColor = 'rgba(0,0,0,0)';
    g.lineWidth = 5; g.strokeStyle = o.edge || '#1c140f'; g.stroke();
    g.fillStyle = o.ink || '#1c140f'; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillText(label, w / 2, h / 2 + size * 0.05);
    probe(g, -3, -3, w + 3, h + 3, 'chip ' + label);
    g.restore();
    return w;
  }
  function ring(g, x, y, r, frac, label, o = {}) {
    g.save();
    if (o.alpha != null) g.globalAlpha *= o.alpha;
    g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fillStyle = 'rgba(28,20,15,0.72)'; g.fill();
    g.lineWidth = r * 0.2; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, r * 0.8, 0, 2 * PI); g.strokeStyle = 'rgba(255,255,255,0.18)'; g.stroke();
    if (frac > 0.002) { g.beginPath(); g.arc(x, y, r * 0.8, -PI / 2, -PI / 2 + frac * 2 * PI); g.strokeStyle = o.col || '#ffffff'; g.stroke(); }
    g.font = `700 ${r * 1.05}px Bahn`; g.fontStretch = 'condensed'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = o.col || '#ffffff'; g.fillText(label, x, y + r * 0.06);
    probe(g, x - r, y - r, x + r, y + r, 'ring');
    g.restore();
  }
  // a pop-in: 0 → overshoot → 1 over ~0.3 s
  const pop = (t, t0) => { const u = (t - t0) / 0.32; if (u <= 0) return 0; if (u >= 1) return 1; return 1 + Math.sin(u * PI) * 0.18 * (1 - u) - Math.pow(1 - u, 3); };
  const fadeIn = (t, t0, d = 0.12) => clamp((t - t0) / d);

  // dust: soft puffs from a strike, deterministic from (seed, age)
  function dust(g, x, y, k, age, seed = 1, n = 7, spread = 1) {
    if (age < 0 || age > 0.9) return;
    const r = C.mulberry32(seed);
    g.save();
    for (let i = 0; i < n; i++) {
      const a = PI + r() * PI, sp = (0.25 + r() * 0.5) * spread, rr = (0.06 + r() * 0.08) * k;
      const e = 1 - Math.exp(-age * 5);
      const px = x + Math.cos(a) * sp * k * e * 0.9, py = y + Math.sin(a) * sp * k * e * 0.35 - age * 0.25 * k;
      g.globalAlpha = 0.5 * (1 - age / 0.9);
      g.fillStyle = '#e8d2ae';
      g.beginPath(); g.arc(px, py, rr * (0.6 + e), 0, 2 * PI); g.fill();
    }
    g.restore();
  }

  // ------------------------------------------------------------------ the trail camera and frame 0's bear
  const TRAIL_CAM = (o = {}) => camera({ pos: o.pos || [0, 1.6, 0], f: o.f || 1800, cx: o.cx ?? 540, cy: o.cy ?? 700, pitch: o.pitch || 0, roll: o.roll || 0, yaw: o.yaw || 0 });
  const BEAR0 = { kind: 'black', coat: 'brown', pos: [-0.1, 0, -5.6], yaw: 0, size: 1.1 };
  const breath = (t, rate = 2.3) => 0.5 + 0.5 * Math.sin(t * rate);

  // the bear through the opening: stand and sniff, look at you, huff, slam, clack, head down, wheel and charge
  function trailBear(t) {
    const P = { ...BEAR0, head: {}, legs: BEAR.restLegs(BEAR.SPECIES.black) };
    const pump = Math.exp(-Math.pow((t - T.huff - 0.1) / 0.1, 2)) + 0.7 * Math.exp(-Math.pow((t - T.huff - 0.4) / 0.09, 2));
    P.breathe = breath(t) + 2.2 * pump;
    const sniff = 0;
    P.head.yaw = key(t, [[T.turnHead, 0], [T.turnHead + 0.55, -0.95, 'smooth'], [T.headDown, -0.95], [T.headDown + 0.35, -1.15, 'smooth']]);
    P.head.pitch = key(t, [[0, -0.02], [T.turnHead, -0.02], [T.turnHead + 0.55, 0.02, 'smooth'], [T.huff, 0.02], [T.huff + 0.1, -0.3, 'snap'], [T.huff + 0.3, 0.05, 'smooth'], [T.huff + 0.42, -0.22, 'snap'], [T.huff + 0.75, 0.0, 'smooth'],
      [T.rear, 0.0], [T.rear + 0.3, 0.12, 'out'], [T.slam, -0.05, 'in'], [T.slam + 0.25, 0.0, 'smooth'], [T.headDown, 0.0], [T.headDown + 0.35, -0.38, 'smooth']]) + sniff;
    P.head.ears = key(t, [[T.headDown, 0], [T.headDown + 0.3, 1, 'smooth']]);
    // jaw: two clacks
    const clack = (t0) => { const u = (t - t0) / 0.16; return u <= 0 || u >= 1 ? 0 : Math.sin(u * PI); };
    const toss = clack(T.clack1) + clack(T.clack2);
    P.head.jaw = 0.14 * (1 - ramp(t, T.turnHead, T.turnHead + 0.4)) + 0.35 * pump + toss * 1.25;
    P.head.pitch += 0.24 * toss;
    // rear up on the front legs, then slam both paws down
    P.rear = key(t, [[T.rear, 0], [T.rear + 0.6, 1.15, 'out'], [T.slam - 0.06, 1.2], [T.slam, -0.14, 'in'], [T.slam + 0.3, 0, 'smooth']]);
    const lift = key(t, [[T.rear, 0], [T.rear + 0.6, 1, 'out'], [T.slam - 0.06, 1.05], [T.slam, 0, 'in']]);
    for (const L of ['fl', 'fr']) { P.legs[L] = { ...P.legs[L], x: P.legs[L].x + 0.07 * lift, y: P.legs[L].y + 0.22 * lift, curl: 0.5 * lift }; }
    // pawing the dirt during the question: the near front paw lifts, scrapes back along the ground, twice
    const pw = (t0) => { const u = (t - t0) / 0.42; return u <= 0 || u >= 1 ? null : u; };
    for (const t0 of [T.paw, T.paw + 0.44]) {
      const u = pw(t0); if (u == null) continue;
      const L0 = P.legs.fl;
      P.legs.fl = { ...L0, x: L0.x + 0.1 - 0.24 * u, y: L0.y + 0.1 * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (u < 0.6 ? 1 : 0), curl: 0.6 * Math.sin(Math.PI * u) };
    }
    // the charge: wheel toward the lens while gathering, then gallop straight at it
    if (t > T.charge) {
      const u = t - T.charge, turnD = 0.55;
      const turn = ramp(t, T.charge, T.charge + turnD);
      P.yaw = -PI / 2 * turn;
      P.head.yaw = lerp(P.head.yaw, 0, ramp(t, T.charge, T.charge + turnD * 0.8));
      P.head.pitch = lerp(P.head.pitch, -0.08, turn);
      const dur = T.impact - T.charge;
      const s = 4.15 * Math.pow(clamp(u / dur), 1.55);
      P.pos = [lerp(BEAR0.pos[0], 0.05, turn), 0, BEAR0.pos[2] + s];
      const ph = 0.15 + s / 1.35 + u * 0.4;
      const G = BEAR.gait(BEAR.SPECIES.black, 'gallop', ph, 0.55 + 0.45 * ramp(t, T.charge, T.charge + 0.9));
      P.legs = G; P.bob = G.body.bob; P.pitch = G.body.pitch; P.flex = G.body.flex;
      P.head.jaw = 0.35 + 0.25 * Math.sin(ph * 2 * PI);
      // the last stride: it rears up into you, head high, jaws open
      const lunge = ramp(t, T.impact - 0.32, T.impact);
      P.rear = 1.2 * lunge; P.head.pitch = lerp(P.head.pitch, 0.25, lunge); P.head.jaw = lerp(P.head.jaw, 1, lunge);
    }
    return P;
  }

  // ------------------------------------------------------------------ 1 · the trail: frame 0, the warning, the charge
  scene({
    name: 'trail', from: 0, to: B(T.impact),
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g); g.save();
      // camera: still, a jolt on the slam, footfalls in the charge
      let sx = 0, sy = 0;
      const kk = K.kick(t, T.slam, 14); sx += kk.x; sy += kk.y;
      if (t > T.charge + 0.5) { const ph = (t - T.charge) / 0.3; const j = Math.pow(Math.abs(Math.sin(ph * PI)), 6) * 7 * ramp(t, T.charge + 0.5, T.impact); sy += j; sx += Math.sin(ph * 2.1) * j * 0.4; }
      g.translate(sx, sy);
      const cam = TRAIL_CAM({ pitch: -0.2 * ramp(t, T.charge + 0.5, T.impact) });
      WORLD.trailBack(g, cam, { t });
      const P = trailBear(t);
      // the huff blows dust off the trail under its nose; the pawing kicks up scuffs
      if (t >= T.huff && t < T.huff + 1) { const nose = BEAR.headPoint(P, [0.38, -0.04, 0]); const p = R3.proj(cam, [nose[0] + 0.05, 0.02, nose[2]]); dust(g, p.x, p.y, p.k * 0.9, t - T.huff, 41, 8, 1.0); }
      for (const t0 of [T.paw + 0.18, T.paw + 0.62]) if (t >= t0 && t < t0 + 0.9) { const p = R3.proj(cam, [BEAR0.pos[0] + 0.3, 0, BEAR0.pos[2] + 0.2]); dust(g, p.x, p.y, p.k * 0.7, t - t0, Math.round(t0 * 10), 6, 0.8); }
      if (t > T.charge + 0.2) {
        for (let i = 0; i < 7; i++) {
          const ts = T.charge + 0.35 + i * 0.27; if (t < ts) break;
          const u = ts - T.charge, s = 4.15 * Math.pow(clamp(u / (T.impact - T.charge)), 1.55);
          const p = R3.proj(cam, [0.05 + (i % 2 ? 0.18 : -0.18), 0, BEAR0.pos[2] + s - 0.5]);
          dust(g, p.x, p.y, p.k * 0.6, t - ts, 20 + i, 5, 0.8);
        }
      }
      BEAR.shadow(g, cam, P, 1 - ramp(t, T.charge + 0.3, T.charge + 1.2));
      R3.render(g, cam, BEAR.build(P));
      // dust: the slam at both front paws; the charge's footfalls
      if (t >= T.slam && t < T.slam + 1) {
        const pz = BEAR0.pos[2];
        for (const [dx, sd] of [[0.48, 3], [0.38, 5]]) { const p = R3.proj(cam, [BEAR0.pos[0] + dx * 1.1, 0, pz + (sd === 3 ? 0.17 : -0.17)]); dust(g, p.x, p.y, p.k, t - T.slam, sd, 9, 1.2); }
      }
      WORLD.trailFront(g, cam);
      g.restore();
      // the question, the countdown, the choices (they stay put while the world shakes)
      g.save();
      txt(g, "IT'S ABOUT TO", 86, 420, 128);
      txt(g, 'CHARGE YOU.', 86, 560, 150, { fill: '#ffd23f' });
      const left = T.impact - t, frac = t < T.countFrom ? 1 : clamp(left / (T.impact - T.countFrom));
      const n = t < T.countFrom ? 5 : Math.max(1, Math.ceil(left - 1e-6));
      const beat = t < T.countFrom ? Math.pow(Math.max(0, Math.sin(PI * ((t * 1.25) % 1))), 8) : 0;
      g.save(); g.translate(862, 372); g.scale(1 + 0.09 * beat, 1 + 0.09 * beat); g.translate(-862, -372);
      ring(g, 862, 372, 66, frac, String(n), { col: left < 2 ? '#ff5a3c' : '#ffffff' });
      g.restore();
      let x = 104;
      x += chip(g, 'RUN', x, 1336) + 26;
      x += chip(g, 'PLAY DEAD', x, 1336) + 26;
      chip(g, 'FIGHT BACK', x, 1336);
      g.restore();
      // the white of the hit starts two frames early, over the bear's last stride
      const pre = clamp((t - (T.impact - 0.11)) / 0.09);
      if (pre > 0) { g.save(); g.globalAlpha = pre * 0.95; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1080, 1920); g.restore(); }
    },
  });

  // ------------------------------------------------------------------ the looking-up view (on your back)
  function skyUp(g) {
    const gr = g.createLinearGradient(0, 0, 0, 1920);
    gr.addColorStop(0, '#3f9fe6'); gr.addColorStop(0.6, '#79c4f2'); gr.addColorStop(1, '#bfe6fa');
    g.fillStyle = gr; g.fillRect(-300, -300, 1680, 2520);
    const sg = g.createRadialGradient(170, 330, 10, 170, 330, 460);
    sg.addColorStop(0, 'rgba(255,253,235,0.9)'); sg.addColorStop(0.2, 'rgba(255,248,210,0.4)'); sg.addColorStop(1, 'rgba(255,245,210,0)');
    g.fillStyle = sg; g.fillRect(-300, -300, 1680, 2520);
    // pine tops leaning in from the edges toward the sky's centre
    const tops = [[-80, 1500, 820, 0.95], [40, 2050, 640, 0.7], [1160, 1550, 860, 1.0], [1080, 2100, 650, 0.7], [-120, 700, 560, 0.5], [1200, 760, 600, 0.55], [540, 2150, 520, 0.4]];
    const zx = 540, zy = 640;
    for (const [bx, by, len, w] of tops) {
      const dx = zx - bx, dy = zy - by, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
      const tipx = bx + ux * len, tipy = by + uy * len;
      g.fillStyle = '#2b6e44';
      g.beginPath(); g.moveTo(bx + nx * 220 * w, by + ny * 220 * w);
      const steps = 6;
      for (let i = 1; i <= steps; i++) {
        const u = i / steps, cx = bx + ux * len * u, cy = by + uy * len * u, ww = 220 * w * (1 - u * 0.92);
        g.lineTo(cx + nx * ww * 1.25, cy + ny * ww * 1.25); g.lineTo(cx + nx * ww * 0.6 + ux * 30, cy + ny * ww * 0.6 + uy * 30);
      }
      g.lineTo(tipx, tipy);
      for (let i = steps; i >= 1; i--) {
        const u = i / steps, cx = bx + ux * len * u, cy = by + uy * len * u, ww = 220 * w * (1 - u * 0.92);
        g.lineTo(cx - nx * ww * 0.6 + ux * 30, cy - ny * ww * 0.6 + uy * 30); g.lineTo(cx - nx * ww * 1.25, cy - ny * ww * 1.25);
      }
      g.lineTo(bx - nx * 220 * w, by - ny * 220 * w); g.closePath(); g.fill();
    }
  }
  const UP_CAM = (o = {}) => camera({ pos: o.pos || [0, 0.32, 0], f: o.f || 1250, cx: 540, cy: o.cy ?? 1180, pitch: o.pitch ?? 0.34, roll: o.roll || 0, yaw: o.yaw || 0 });
  // the bear standing over you: facing you (+z), head down to your face
  function overBear(t, o = {}) {
    const P = { kind: 'black', coat: 'brown', size: 1.1, yaw: -PI / 2, pos: o.pos || [0.05, 0, -2.25], legs: BEAR.restLegs(BEAR.SPECIES.black) };
    P.breathe = breath(t, 3.2);
    P.head = { yaw: o.hyaw || 0, pitch: o.hpitch ?? -0.55, roll: o.hroll || 0, jaw: o.jaw ?? 0.25, ears: o.ears ?? 1 };
    P.pitch = o.pitch || 0; P.rear = o.rear || 0;
    if (o.legs) P.legs = o.legs;
    return P;
  }

  // ------------------------------------------------------------------ 2 · impact: the flash, and you go over backwards
  // the trail camera tips back to the sky as you fall; the bear's lunging bulk sweeps down out of the frame
  scene({
    name: 'impact', from: B(T.impact), to: B(T.race),
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g); g.save();
      const u = t - T.impact, fall = 1 - Math.pow(1 - clamp(u / 0.55), 3);
      const cam = TRAIL_CAM({ pos: [0, lerp(1.6, 0.35, fall), lerp(0, 0.4, fall)], pitch: lerp(0.1, 1.25, fall), roll: lerp(0, 0.38, fall), cy: 760 });
      WORLD.trailBack(g, cam, { t });
      // under the flash the bear drops onto you: down out of the frame as the view goes over to the sky
      const P = { kind: 'black', coat: 'brown', size: 1.1, yaw: -PI / 2, pos: [0.05, 0, -2.4 + 0.3 * fall], legs: BEAR.restLegs(BEAR.SPECIES.black),
        head: { pitch: -0.45, jaw: 0.6, ears: 1 }, breathe: breath(t, 3.4) };
      R3.render(g, cam, BEAR.build(P));
      WORLD.trailFront(g, cam);
      // flat on your back: the sky, ringed by pine tops
      const up = ramp(t, T.impact + 0.18, T.impact + 0.42);
      if (up > 0) { g.save(); g.globalAlpha = up; g.translate(540, 960); g.rotate(0.38 * (1 - up) * 0.5); g.translate(-540, -960); skyUp(g); g.restore(); }
      g.restore();
      const fl = 1 - clamp(u / 0.26);
      if (fl > 0) { g.save(); g.globalAlpha = fl; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1080, 1920); g.restore(); }
    },
  });

  // ------------------------------------------------------------------ 3 · if you ran: a photo finish with a racehorse
  scene({
    name: 'race', from: B(T.race), to: B(T.playDead),
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g); g.save();
      const frozen = t >= T.finish, tt = Math.min(t, T.finish);
      const speed = 9.0, X = (tt - T.finish) * speed - 0.65;        // the noses reach the post (x = 0) at the finish
      const cam = camera({ ortho: true, f: 225, cx: 540, cy: 1395, pos: [X - 0.3, 1.3, 4], pitch: -0.25 });
      const gr = g.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, '#62b8f0'); gr.addColorStop(1, '#cdeefb');
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      const par = (x, k) => 540 + (x - (X - 0.3)) * 225 * k;
      // the grandstand (slow parallax), its roof and its crowd
      const gx = par(-6, 0.35);
      g.fillStyle = '#e9e2d4'; g.fillRect(gx - 900, 470, 2400, 330);
      g.fillStyle = '#c94f3d'; g.beginPath(); g.moveTo(gx - 950, 470); g.lineTo(gx + 1550, 470); g.lineTo(gx + 1500, 420); g.lineTo(gx - 900, 420); g.closePath(); g.fill();
      const rr = C.mulberry32(77), cols = ['#3f6fb6', '#e0612c', '#ffd23f', '#2f8f63', '#7a5ab5', '#d94b6b', '#f1ece2', '#4a4a52'];
      for (let row = 0; row < 5; row++) for (let i = 0; i < 46; i++) {
        const cx = gx - 880 + i * 52 + (row % 2) * 26, cy = 515 + row * 58;
        const c1 = cols[Math.floor(rr() * cols.length)], c2 = ['#a8714c', '#7e5238', '#c99470', '#5c3b28'][Math.floor(rr() * 4)];
        if (row === 2 && i === 27) continue;                                 // his seat
        g.fillStyle = c1; g.beginPath(); g.ellipse(cx, cy + 22, 17, 15, 0, PI, 2 * PI); g.fill(); g.fillRect(cx - 17, cy + 22, 34, 12);
        g.fillStyle = c2; g.beginPath(); g.arc(cx, cy + 6, 9, 0, 2 * PI); g.fill();
      }
      const sip = 0.5 + 0.5 * Math.sin((t - T.race) * 2.2);
      PEOPLE.thief(g, gx - 880 + 27 * 52, 515 + 2 * 58 - 2, 1.05, sip);
      // infield green and the white rail
      g.fillStyle = '#7fbf3e'; g.fillRect(0, 800, 1080, 140);
      const rx0 = par(0, 0.8);
      g.fillStyle = '#ffffff'; g.fillRect(0, 900, 1080, 12);
      for (let i = -12; i < 12; i++) { const px = ((rx0 + i * 110) % 1100 + 1100) % 1100 - 10; g.fillRect(px, 900, 8, 60); }
      const tg = g.createLinearGradient(0, 940, 0, 1920); tg.addColorStop(0, '#c9935c'); tg.addColorStop(1, '#b07a45');
      g.fillStyle = tg; g.fillRect(0, 940, 1080, 980);
      // the finish post
      const fp = par(0, 1);
      g.fillStyle = '#ffffff'; g.fillRect(fp - 10, 620, 20, 680); g.fillStyle = '#e03a2f'; for (let i = 0; i < 7; i++) g.fillRect(fp - 10, 620 + i * 90, 20, 45);
      g.beginPath(); g.arc(fp, 610, 34, 0, 2 * PI); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = '#e03a2f'; g.lineWidth = 8; g.stroke();
      // the horse (far) and the bear (near), neck and neck
      const ph = (tt - T.finish) * 2.35 + 0.28;                     // the photo catches the stride stretched out
      const horse = HORSE.build({ pos: [X - 0.95, 0, -3.7], phase: ph, size: 1.0 });
      const bearP = { kind: 'black', coat: 'brown', size: 1.2, yaw: 0, pos: [X - 0.74, 0, 0.4] };
      const G = BEAR.gait(BEAR.SPECIES.black, 'gallop', ph + 0.3, 1);
      Object.assign(bearP, { legs: G, bob: G.body.bob, pitch: G.body.pitch, flex: G.body.flex, head: { pitch: -0.1, jaw: 0.35, ears: 0.6 } });
      R3.render(g, cam, [...horse, ...BEAR.build(bearP)]);
      g.restore();
      if (frozen) {
        const fl = 1 - clamp((t - T.finish) / 0.25);
        g.save(); g.globalAlpha = fl * 0.9; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1080, 1920); g.restore();
        const k = fadeIn(t, T.finish, 0.15);
        g.save(); g.globalAlpha = k; g.lineWidth = 36; g.strokeStyle = '#f7f4ee'; g.strokeRect(18, 18, 1044, 1884); g.restore();
      }
      const rk = fadeIn(t, T.race + 0.05, 0.12);
      if (rk > 0) {
        const w = chip(g, 'RUN', 80, 286, { alpha: rk, size: 56 });
        g.save(); g.globalAlpha *= rk; g.strokeStyle = '#ff4a3a'; g.lineWidth = 9; g.lineCap = 'round';
        const sw = ramp(t, T.race + 0.15, T.race + 0.4);
        g.beginPath(); g.moveTo(80 - 6, 286 + 42); g.lineTo(80 - 6 + (w + 12) * sw, 286 + 42); g.stroke(); g.restore();
      }
      txt(g, 'AS FAST AS', 540, 452, 108, { align: 'center', alpha: fadeIn(t, T.race + 0.25) });
      txt(g, 'A RACEHORSE', 540, 566, 108, { align: 'center', fill: '#ffd23f', alpha: fadeIn(t, T.race + 0.25) });
    },
  });

  // ------------------------------------------------------------------ 4 · if you played dead: from above
  scene({
    name: 'playdead', from: B(T.playDead), to: B(T.twistCut),
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g); g.save();
      const u = t - T.playDead;
      const cam = camera({ pos: [-0.05, 2.6 - u * 0.04, 2.9 - u * 0.05], f: 1500, cx: 650, cy: 1040, pitch: -0.62 });
      WORLD.trailBack(g, cam, { t });
      // you, face-down along the trail's edge; the bear stands beyond you, nose down at your neck
      const sniffP = 0.5 + 0.5 * Math.sin(u * 5);
      const you = PEOPLE.lyingYou({ pos: [-0.35, 0, 0.35], breathe: Math.sin(t * 2), yaw: -PI / 2 });
      const legs0 = BEAR.restLegs(BEAR.SPECIES.black);
      const step = ramp(t, T.playDead + 1.0, T.playDead + 1.45);
      legs0.fl = { ...legs0.fl, x: legs0.fl.x + 0.16 * step, y: legs0.fl.y + 0.12 * Math.sin(Math.PI * step), curl: 0.5 * Math.sin(Math.PI * step) };
      const bear = { kind: 'black', coat: 'brown', size: 1.1, yaw: -0.5, pos: [-0.75 + u * 0.05, 0, -0.62], legs: legs0,
        head: { yaw: -0.3 - 0.18 * Math.sin(u * 1.7), pitch: -0.72 + 0.06 * sniffP, jaw: 0.08 * sniffP, ears: 0.2 }, breathe: breath(t, 3) };
      BEAR.shadow(g, cam, bear);
      R3.render(g, cam, [...you, ...BEAR.build(bear)]);
      g.restore();
      const k = fadeIn(t, T.playDead + 0.2, 0.2);
      txt(g, '"IF IT\'S BROWN,', 540, 392, 110, { align: 'center', alpha: k });
      txt(g, 'LIE DOWN."', 540, 510, 110, { align: 'center', fill: '#ffd23f', alpha: k });
    },
  });

  // ------------------------------------------------------------------ 5 · the twist, then the coat flipping in place
  const FLIP = ['black', 'cinnamon', 'blond', 'brown'];
  scene({
    name: 'twist', from: B(T.twistCut), to: B(T.compare),
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g); g.save();
      const push = ramp(t, T.flip - 0.3, T.flip + 0.6), creep = 0.045 * ramp(t, T.twistCut, T.flip - 0.3);
      const cam = TRAIL_CAM({ f: 1800 * (1 + creep + 0.32 * push), cy: 700 - 80 * push, cx: 540 - 110 * push - 40 * creep / 0.045 });
      const ks = K.kick(t, T.stamp, 16);
      g.translate(ks.x, ks.y);
      WORLD.trailBack(g, cam, { t });
      const P = { ...BEAR0, legs: BEAR.restLegs(BEAR.SPECIES.black), head: { yaw: 0, pitch: -0.02, roll: 0, jaw: 0.14, ears: 0 }, breathe: breath(t) };
      let coat = 'brown';
      if (t >= T.flip && t < T.flipEnd) coat = FLIP[Math.min(FLIP.length - 1, Math.floor((t - T.flip) / ((T.flipEnd - T.flip) / FLIP.length)))];
      P.coat = coat;
      BEAR.shadow(g, cam, P);
      R3.render(g, cam, BEAR.build(P));
      WORLD.trailFront(g, cam);
      g.restore();
      if (t >= T.stamp - 0.05) {
        const p = pop(t, T.stamp - 0.05), up = ramp(t, T.flip - 0.25, T.flip + 0.2);
        g.save();
        const s = (1.05 - 0.05 * Math.min(1, (t - T.stamp + 0.05) / 0.18)) * (1 - 0.42 * up);
        g.translate(540, lerp(500, 345, up)); g.rotate(-0.04 * (1 - up)); g.scale(s, s);
        txt(g, "IT'S A", 0, -68, 120, { align: 'center', alpha: clamp(p * 4) * clamp(1 - up * 2.5) });
        txt(g, 'BLACK BEAR.', 0, 80, 158, { align: 'center', fill: '#ffd23f', alpha: clamp(p * 4) });
        g.restore();
      }
    },
  });

  // ------------------------------------------------------------------ 6 · side by side with a grizzly: the shape, traced
  const GR_ROW = { ground: 905, cx: 480 }, BB_ROW = { ground: 1488, cx: 520 };
  const plateCam = (row, f = 330, t = 0) => camera({ ortho: true, f: f * (1 + 0.025 * ramp(t, T.compare, T.fight)), cx: row.cx, cy: row.ground, pos: [0, 0, 20] });
  function traceLine(g, pts, prog, col = '#ffe14d', w = 12) {
    if (prog <= 0) return;
    const L = [];
    let tot = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); L.push(d); tot += d; }
    const rem = tot * clamp(prog);
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [lw, c] of [[w + 10, 'rgba(28,20,15,0.85)'], [w, col]]) {
      g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
      let r = rem;
      for (let i = 1; i < pts.length && r > 0; i++) {
        const d = L[i - 1], k = Math.min(1, r / d);
        g.lineTo(pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k, pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k); r -= d;
      }
      g.stroke();
    }
    g.restore();
  }
  function landmarks(cam, P) {
    const S = BEAR.SPECIES[P.kind], sz = (P.size ?? 1) * S.scale;
    const W = (p) => R3.proj(cam, V.add(P.pos, V.mul(p, sz)));
    const hp = S.headAt, pitch = (P.head && P.head.pitch) || 0, Rh = M.rz(pitch);
    const HW = (p) => W(V.add(hp, M.ap(Rh, p)));
    const back = S.hump
      ? [W([S.rump.c[0] - 0.05, S.rump.c[1] + S.rump.r[1] + 0.02, 0]), W([S.hump.c[0] - 0.12, S.hump.c[1] + S.hump.r[1] + 0.005, 0]), W([S.hump.c[0] + 0.05, S.hump.c[1] + S.hump.r[1] + 0.02, 0]), W([S.neck.b[0], S.neck.b[1] + S.neck.rb + 0.01, 0])]
      : [W([S.rump.c[0] - 0.05, S.rump.c[1] + S.rump.r[1] + 0.02, 0]), W([S.chest.c[0], S.chest.c[1] + S.chest.r[1] + 0.02, 0]), W([S.neck.b[0], S.neck.b[1] + S.neck.rb + 0.012, 0])];
    const ear = HW([S.ear.c[0], S.ear.c[1] + S.ear.h * 0.15, 0]);
    const face = S.oneHull
      ? [HW([S.cranium.c[0] + 0.03, S.cranium.c[1] + S.cranium.r[1] + 0.015, 0]), HW([S.muzzle.b[0] + 0.02, S.muzzle.b[1] + S.muzzle.rb + 0.012, 0])]
      : [HW([S.forehead.c[0], S.forehead.c[1] + S.forehead.r[1] + 0.012, 0]), HW([S.muzzle.a[0] + 0.015, S.muzzle.a[1] + S.muzzle.ra - 0.005, 0]), HW([S.muzzle.b[0] + 0.02, S.muzzle.b[1] + S.muzzle.rb + 0.012, 0])];
    return { back, ear, earR: (S.ear.h + 0.03) * sz * ear.k, face, earPath: BEAR.earOutline(P, cam) };
  }
  scene({
    name: 'compare', from: B(T.compare), to: B(T.fight),
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g); g.save();
      const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#7cc6f2'); gr.addColorStop(0.55, '#c9ecfb'); gr.addColorStop(1, '#e9f7fd');
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      for (const row of [GR_ROW, BB_ROW]) {
        g.fillStyle = '#9fd35a'; g.fillRect(0, row.ground - 6, 1080, 90);
        g.fillStyle = '#86c447'; g.fillRect(0, row.ground + 60, 1080, 30);
      }
      const walkEnd = T.compare + 1.25, wu = clamp((t - T.compare) / 1.25);
      const gx = lerp(-2.6, 0, 1 - Math.pow(1 - wu, 2.2));
      const camG = plateCam(GR_ROW, 310, t), camB = plateCam(BB_ROW, 332, t);
      const grz = { kind: 'grizzly', coat: 'grizzly', size: 1.0, yaw: 0, pos: [gx, 0, 0], head: { pitch: 0.05 + 0.04 * Math.sin(t * 1.1 + 2), yaw: -0.06 * Math.sin(t * 0.6) }, breathe: breath(t) };
      if (t < walkEnd + 0.2) {
        const G = BEAR.gait(BEAR.SPECIES.grizzly, 'walk', (gx + 2.6) / 0.95, 1 - ramp(t, walkEnd - 0.25, walkEnd + 0.15));
        Object.assign(grz, { legs: G, bob: G.body.bob, pitch: G.body.pitch });
      }
      const blk = { kind: 'black', coat: 'brown', size: 1.0, yaw: 0, pos: [0, 0, 0], head: { pitch: 0.12 + 0.04 * Math.sin(t * 1.3), yaw: -0.08 * Math.sin(t * 0.7 + 1) }, breathe: breath(t + 1) };
      BEAR.shadow(g, camG, grz); R3.render(g, camG, BEAR.build(grz));
      BEAR.shadow(g, camB, blk); R3.render(g, camB, BEAR.build(blk));
      const lk = fadeIn(t, T.compare + 0.3, 0.2);
      txt(g, 'BROWN BEAR', 80, 462, 96, { alpha: lk, lw: 11 });
      txt(g, '(GRIZZLY)', 82, 516, 46, { alpha: lk, lw: 7 });
      txt(g, 'BLACK BEAR', 80, 1046, 96, { alpha: lk, fill: '#ffd23f', lw: 11 });
      // what to look for, word by word as it's said (muted viewers get it too)
      const W = (re) => { const w = (window.WORDS || []).find((x) => x.p === 'v07' && re.test(x.w.toLowerCase())); return w ? w.t0 : 1e9; };
      const parts = [['NO HUMP', W(/^no$/)], ['TALL EARS', W(/^tall$/)], ['STRAIGHT FACE', W(/^straight$/)]];
      g.save(); g.font = '700 46px Bahn'; g.fontStretch = 'condensed';
      const sep = ' · ', wSep = g.measureText(sep).width, widths = parts.map(([p]) => g.measureText(p).width);
      g.restore();
      let px = 540 - (widths.reduce((a, b) => a + b, 0) + wSep * 2) / 2;
      parts.forEach(([p, t0], i) => {
        if (t >= t0 - 0.05) txt(g, (i ? sep : '') + p, px - (i ? wSep : 0), 1530, 46, { alpha: fadeIn(t, t0 - 0.05, 0.12), fill: '#ffe14d', lw: 7 });
        px += widths[i] + wSep;
      });
      const LG = landmarks(camG, grz), LB = landmarks(camB, blk);
      const p1 = ramp(t, T.trace1 - 0.05, T.trace1 + 0.45), p2 = ramp(t, T.trace2 - 0.05, T.trace2 + 0.35), p3 = ramp(t, T.trace3 - 0.05, T.trace3 + 0.4);
      for (const Lm of [LG, LB]) {
        traceLine(g, Lm.back, p1);
        if (p2 > 0 && Lm.earPath.length > 2) { const E = Lm.earPath; traceLine(g, [...E, E[0]], p2, '#ffe14d', 7); }
        traceLine(g, Lm.face, p3, '#ffe14d', 10);
      }
      // frame 0's chips come back as the answers, each beside its own bear's name
      const c1 = pop(t, T.chips), c2 = pop(t, T.chips + 0.18);
      // each chip starts a gap after its bear's name (measured, so a longer name never runs under it)
      const nameW = (s0) => { g.save(); g.font = '700 104px Bahn'; g.fontStretch = 'condensed'; const w = g.measureText(s0).width; g.restore(); return w; };
      // the condition first (NPS: "if a … bear charges and attacks you"), then each bear's answer beside its name
      if (c1 > 0) txt(g, 'IF IT ATTACKS:', 80, 350, 66, { alpha: clamp(c1 * 3), lw: 9 });
      const nw = (s0) => { g.save(); g.font = '700 96px Bahn'; g.fontStretch = 'condensed'; const w = g.measureText(s0).width; g.restore(); return w; };
      if (c1 > 0) chip(g, 'PLAY DEAD', 80 + nw('BROWN BEAR') + 30, 380, { s: c1, alpha: clamp(c1 * 3), size: 64 });
      if (c2 > 0) chip(g, 'FIGHT BACK', 80 + nw('BLACK BEAR') + 30, 964, { s: c2, alpha: clamp(c2 * 3), bg: '#ffd23f', size: 64 });
      g.restore();
    },
  });

  // ------------------------------------------------------------------ 7 · back on the trail: fight back (a low three-quarter view)
  const FIGHT_CAM = (t) => camera({ pos: [1.75, 0.95, 2.05], f: 1700, cx: 520, cy: 1180, yaw: 0.66, pitch: -0.2 });
  scene({
    name: 'fight', from: B(T.fight), to: B(T.wide),
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g); g.save();
      let sx = 0, sy = 0;
      for (const [t0, a] of [[T.kick, 16], [T.punch, 12], [T.swat, 6]]) { const k = K.kick(t, t0, a); sx += k.x; sy += k.y; }
      g.translate(sx, sy);
      const cam = FIGHT_CAM(t);
      WORLD.trailBack(g, cam, { t });
      // the bear over your legs, facing your head (+x): lowers its head, takes the boot, lunges, takes the fist,
      // backs off, swats, turns and bolts
      const hp = key(t, [[T.fight, -0.3], [T.kick - 0.3, -0.72, 'smooth'], [T.kick + 0.14, 0.22, 'snap'], [T.lunge - 0.25, 0.05, 'smooth'], [T.lunge, -0.68, 'in'], [T.punch, -0.6], [T.punch + 0.14, 0.15, 'snap'], [T.turnAway, 0.05, 'smooth']]);
      const hyaw = key(t, [[T.punch, 0], [T.punch + 0.14, -0.5, 'snap'], [T.punch + 0.6, -0.15, 'smooth'], [T.turnAway, 0]]);
      const back = key(t, [[T.fight, 0], [T.kick, 0], [T.kick + 0.18, 0.22, 'out'], [T.lunge - 0.2, 0.12, 'smooth'], [T.lunge, -0.05, 'in'], [T.punch + 0.18, 0.3, 'out'], [T.swat + 0.3, 0.55, 'smooth']]);
      const jaw = key(t, [[T.fight, 0.2], [T.kick, 0.25], [T.kick + 0.1, 0.95, 'snap'], [T.kick + 0.6, 0.35, 'smooth'], [T.punch + 0.08, 0.95, 'snap'], [T.punch + 0.6, 0.3, 'smooth'], [T.swat, 0.65, 'smooth'], [T.turnAway, 0.2]]);
      const turn = ramp(t, T.turnAway, T.turnAway + 0.6);
      const legs = BEAR.restLegs(BEAR.SPECIES.black);
      const sw = key(t, [[T.swat - 0.25, 0], [T.swat - 0.05, 1, 'out'], [T.swat + 0.15, -0.5, 'in'], [T.swat + 0.45, 0, 'smooth']]);
      const swA = Math.max(0, sw), swD = Math.max(0, -sw);
      legs.fl = { x: legs.fl.x + 0.22 * swA + 0.12 * swD, y: legs.fl.y + 0.42 * swA + 0.18 * swD, curl: 0.8 * (swA + swD) };
      const away = Math.pow(ramp(t, T.turnAway + 0.3, T.wide + 0.4), 1.3);
      const P = { kind: 'black', coat: 'brown', size: 1.1, yaw: turn * PI * 0.92, pos: [-1.0 - back - away * 6, 0, -0.15 - away * 3.5], legs,
        head: { yaw: hyaw, pitch: hp, jaw, ears: 1 }, breathe: breath(t, 3.4) };
      if (turn > 0) { const G = BEAR.gait(BEAR.SPECIES.black, 'gallop', (t - T.turnAway) * 2.6, turn); P.legs = G; P.bob = G.body.bob; P.pitch = G.body.pitch; P.flex = G.body.flex; }
      // you on your back: brace, kick into its muzzle, guard, punch its nose
      const nose = BEAR.headPoint(P, [0.36, -0.02, 0]);
      const kick = key(t, [[T.fight, -0.25], [T.kick - 0.32, -0.75, 'smooth'], [T.kick, 1, 'in'], [T.kick + 0.4, 0.15, 'smooth'], [T.kick + 0.9, -0.3, 'smooth']]);
      const punch = key(t, [[T.fight, 0], [T.punch - 0.36, -0.8, 'smooth'], [T.punch, 1, 'in'], [T.punch + 0.13, 1], [T.punch + 0.55, 0.0, 'smooth']]);
      const you = PEOPLE.backYou({ pos: [0, 0, 0], mirror: -1, lift: 0.35 + 0.15 * Math.max(0, kick), kick, kickAt: V.add(nose, [-0.04, -0.1, 0]), punch, punchAt: V.add(nose, [0.0, 0.02, 0.1]) });
      BEAR.shadow(g, cam, P, 1 - away);
      R3.render(g, cam, [...BEAR.build(P), ...you]);
      g.restore();
    },
  });

  // ------------------------------------------------------------------ 8 · the wide end: it stops at the trees; then the camera finds a second bear
  scene({
    name: 'wide', from: B(T.wide), to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g); g.save();
      // the turn: from the trail ahead to the grizzly on the meadow at the left, zooming in to frame it like frame 0
      const tilt = ramp(t, T.tilt, T.tilt + 1.25);
      const creep = 1 + 0.07 * ramp(t, T.tilt + 1.25, C.bt('end'));
      const cam = TRAIL_CAM({ pos: [0.3, 1.55, 3.2], f: lerp(1750, 4010, tilt) * creep, cy: lerp(760, 758, tilt), yaw: lerp(0.0, 0.431, tilt), pitch: lerp(-0.035, 0, tilt) });
      WORLD.trailBack(g, cam, { t, treeZ: -13, skip: (T0) => T0.x < -1.2 && T0.z > -44 });
      // the black bear: gallops up the trail, slows, stops side-on by the trees on the right, looks back at you
      const run = clamp((t - T.wide) / (T.treeStop - T.wide));
      const e = 1 - Math.pow(1 - run, 1.7);
      const P = { kind: 'black', coat: 'brown', size: 1.1, yaw: lerp(1.39, 0, ramp(t, T.treeStop - 0.45, T.treeStop + 0.15)), pos: [lerp(-0.1, 1.0, e), 0, lerp(-2.2, -8.5, e)], head: { yaw: key(t, [[T.lookBack, 0], [T.lookBack + 0.45, -1.0, 'smooth']]), pitch: 0.08, ears: 0.15 }, breathe: breath(t, 3.2) };
      if (t < T.treeStop + 0.3) { const G = BEAR.gait(BEAR.SPECIES.black, 'gallop', (t - T.wide) * 2.5, 1 - ramp(t, T.treeStop - 0.45, T.treeStop + 0.2)); Object.assign(P, { legs: G, bob: G.body.bob, pitch: G.body.pitch, flex: G.body.flex }); }
      // the grizzly on the meadow to the left: grazing, then lifts its head; side-on, facing left
      const flick = (() => { const u = (t - T.earFlick) / 0.28; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u); })();
      const gz = { kind: 'grizzly', coat: 'darkGrizzly', size: 1.0, yaw: 0, pos: [-5.4, 0, -9.2],
        head: { pitch: key(t, [[T.grizzlyUp, -0.75], [T.grizzlyUp + 0.6, 0.06, 'smooth'], [T.grizzlyLook, 0.06], [T.grizzlyLook + 0.35, 0.2, 'smooth'], [T.grizzlyLook + 0.9, 0.04, 'smooth']]), yaw: -0.12 * ramp(t, T.grizzlyLook, T.grizzlyLook + 0.8), ears: 0.45 * flick, jaw: 0.12 * ramp(t, T.grizzlyLook, T.grizzlyLook + 0.4) * (1 - ramp(t, T.grizzlyLook + 0.6, T.grizzlyLook + 1.0)) },
        breathe: 0.5 + 0.5 * Math.sin(t * 2.6) };
      BEAR.shadow(g, cam, gz, 0.8);
      R3.render(g, cam, BEAR.build(gz));
      BEAR.shadow(g, cam, P);
      R3.render(g, cam, BEAR.build(P));
      // you, sitting up, from behind, small at the lower left
      if (tilt < 0.6) R3.render(g, cam, PEOPLE.sittingYou({ pos: [0.6, 0, -0.45], breathe: Math.sin(t * 3) }));
      g.restore();
      if (t >= T.question) {
        const p = pop(t, T.question);
        g.save(); g.translate(540, 480); g.scale(0.9 + 0.1 * p, 0.9 + 0.1 * p);
        txt(g, 'AND THAT ONE?', 0, 0, 132, { align: 'center', fill: '#ffd23f', alpha: clamp(p * 4) });
        g.restore();
      }
    },
  });

  U.endcard();
  C.start();
})();
