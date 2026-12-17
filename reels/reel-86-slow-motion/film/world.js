// world.js: reel 86's drawing kit. Pure functions of their arguments; no state kept between frames.
// People are two-bone rigs (shoulder→elbow→wrist, hip→knee→ankle) solved toward targets that are clamped to reach, so a
// limb never stretches; hands are a few fixed poses swapped whole; hair and beards are solid shapes locked to the head.
(() => {
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const mix = (p, q, k) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k) });
  const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
  const ease = {
    io: (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; },
    o: (k) => { k = clamp(k); return 1 - Math.pow(1 - k, 3); },
    i: (k) => { k = clamp(k); return k * k * k; },
    lin: (k) => clamp(k),
    // overshoot then settle (back-out), for flung moves that land past the mark and come back
    back: (k, s = 1.6) => { k = clamp(k); const c = s + 1; return 1 + c * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); },
  };
  // keyframes: [[t, value, easeName?], ...] → value at t (numbers or {x,y} objects); ease applies INTO that key
  function kf(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i];
      if (t <= t1) {
        const [t0, v0] = keys[i - 1];
        const k = (ease[e || 'io'])((t - t0) / (t1 - t0));
        if (typeof v0 === 'number') return lerp(v0, v1, k);
        const o = {};
        for (const key in v0) o[key] = typeof v0[key] === 'number' ? lerp(v0[key], v1[key], k) : (k < 0.5 ? v0[key] : v1[key]);
        return o;
      }
    }
    return keys[keys.length - 1][1];
  }
  // a discrete choice that holds (hand poses, mouth shapes): [[t, value], ...]
  function hold(t, keys) { let v = keys[0][1]; for (const [t0, v0] of keys) if (t >= t0) v = v0; return v; }

  const rot = (v, a) => ({ x: v.x * Math.cos(a) - v.y * Math.sin(a), y: v.x * Math.sin(a) + v.y * Math.cos(a) });
  const add = (p, v) => ({ x: p.x + v.x, y: p.y + v.y });
  const dist = (p, q) => Math.hypot(q.x - p.x, q.y - p.y);

  // two-bone IK: from root p toward target t with bone lengths a, b; the joint takes the solution nearer the pole.
  // The target is pulled in to 99.5 % of full reach (and out past the fold), so the limb never stretches or snaps.
  function ik2(p, t, a, b, pole) {
    let dx = t.x - p.x, dy = t.y - p.y, d = Math.hypot(dx, dy) || 1e-6;
    const dmax = (a + b) * 0.995, dmin = Math.abs(a - b) + 0.02 * (a + b);
    const dc = clamp(d, dmin, dmax);
    const ux = dx / d, uy = dy / d;
    const end = { x: p.x + ux * dc, y: p.y + uy * dc };
    const along = (a * a - b * b + dc * dc) / (2 * dc), h = Math.sqrt(Math.max(0, a * a - along * along));
    const mx = p.x + ux * along, my = p.y + uy * along;
    const j1 = { x: mx - uy * h, y: my + ux * h }, j2 = { x: mx + uy * h, y: my - ux * h };
    const j = dist(j1, pole) < dist(j2, pole) ? j1 : j2;
    return { j, end };
  }

  // ---------------------------------------------------------------- shapes
  function capsule(g, p, q, w0, w1, fill, line, lw = 0) {
    const a = Math.atan2(q.y - p.y, q.x - p.x), n = { x: -Math.sin(a), y: Math.cos(a) };
    g.beginPath();
    g.moveTo(p.x + n.x * w0 / 2, p.y + n.y * w0 / 2);
    g.lineTo(q.x + n.x * w1 / 2, q.y + n.y * w1 / 2);
    g.arc(q.x, q.y, w1 / 2, a + Math.PI / 2, a - Math.PI / 2, true);
    g.lineTo(p.x - n.x * w0 / 2, p.y - n.y * w0 / 2);
    g.arc(p.x, p.y, w0 / 2, a - Math.PI / 2, a + Math.PI / 2, true);
    g.closePath();
    g.fillStyle = fill; g.fill();
    if (lw) { g.lineWidth = lw; g.strokeStyle = line; g.stroke(); }
  }
  function ell(g, x, y, rx, ry, fill, r = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), r, 0, TAU); g.fillStyle = fill; g.fill(); }
  function poly(g, pts, fill) { g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) g.lineTo(p.x, p.y); g.closePath(); g.fillStyle = fill; g.fill(); }
  function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function hex(c, k) {           // shade a #rrggbb colour: k < 0 darker, k > 0 lighter
    const n = parseInt(c.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return `rgb(${f(r)},${f(gg)},${f(b)})`;
  }

  // ---------------------------------------------------------------- hands: one cartoon hand, a few poses, swapped whole
  // drawn at the wrist w, pointing along angle a (the forearm's direction); s = hand length; side = ±1 mirrors the thumb
  function hand(g, w, a, s, pose, skin, side = 1) {
    g.save(); g.translate(w.x, w.y); g.rotate(a); g.scale(1, side);
    const sk = skin, line = hex(skin, -0.32), lw = Math.max(0.8, 0.035 * s);
    const finish = () => { g.fillStyle = sk; g.fill(); g.strokeStyle = line; g.lineWidth = lw; g.stroke(); };
    g.lineJoin = 'round'; g.lineCap = 'round';
    if (pose === 'fist') {
      g.beginPath(); g.moveTo(-0.02 * s, -0.22 * s); g.quadraticCurveTo(0.5 * s, -0.36 * s, 0.6 * s, -0.04 * s); g.quadraticCurveTo(0.62 * s, 0.26 * s, 0.24 * s, 0.26 * s); g.quadraticCurveTo(-0.02 * s, 0.26 * s, -0.04 * s, 0.1 * s); g.closePath(); finish();
      g.beginPath(); for (let i = 1; i < 4; i++) { g.moveTo(0.46 * s, -0.2 * s + i * 0.1 * s); g.lineTo(0.58 * s, -0.19 * s + i * 0.1 * s); } g.stroke();
      g.beginPath(); g.moveTo(0.08 * s, -0.2 * s); g.quadraticCurveTo(0.3 * s, -0.32 * s, 0.44 * s, -0.16 * s); g.stroke();
    } else if (pose === 'push') {
      // palm out, fingers up: the hand bent back square to the forearm, as in a shove
      g.rotate(-1.35);
      g.beginPath(); g.moveTo(-0.05 * s, -0.24 * s); g.lineTo(0.62 * s, -0.24 * s); g.quadraticCurveTo(0.86 * s, -0.22 * s, 0.86 * s, -0.04 * s);
      g.lineTo(0.86 * s, 0.1 * s); g.quadraticCurveTo(0.84 * s, 0.22 * s, 0.62 * s, 0.22 * s); g.lineTo(0.3 * s, 0.22 * s);
      g.quadraticCurveTo(0.24 * s, 0.42 * s, 0.08 * s, 0.38 * s); g.quadraticCurveTo(-0.04 * s, 0.32 * s, -0.05 * s, 0.14 * s); g.closePath(); finish();
      g.beginPath(); for (let i = 1; i < 4; i++) { g.moveTo(0.5 * s, -0.24 * s + i * 0.115 * s); g.lineTo(0.84 * s, -0.24 * s + i * 0.115 * s); } g.stroke();
    } else if (pose === 'point') {
      g.beginPath(); g.moveTo(-0.04 * s, -0.2 * s); g.lineTo(0.42 * s, -0.22 * s); g.lineTo(0.95 * s, -0.2 * s); g.quadraticCurveTo(1.02 * s, -0.14 * s, 0.95 * s, -0.08 * s);
      g.lineTo(0.5 * s, -0.08 * s); g.quadraticCurveTo(0.6 * s, 0.22 * s, 0.26 * s, 0.24 * s); g.quadraticCurveTo(-0.02 * s, 0.24 * s, -0.04 * s, 0.1 * s); g.closePath(); finish();
      g.beginPath(); for (let i = 1; i < 3; i++) { g.moveTo(0.42 * s, -0.04 * s + i * 0.09 * s); g.lineTo(0.52 * s, -0.04 * s + i * 0.09 * s); } g.stroke();
    } else { // 'open': a relaxed mitten, fingers together, thumb apart
      g.beginPath(); g.moveTo(-0.04 * s, -0.2 * s); g.lineTo(0.6 * s, -0.22 * s); g.quadraticCurveTo(0.9 * s, -0.2 * s, 0.9 * s, -0.02 * s);
      g.quadraticCurveTo(0.88 * s, 0.16 * s, 0.6 * s, 0.18 * s); g.lineTo(-0.04 * s, 0.18 * s); g.closePath(); finish();
      g.beginPath(); for (let i = 1; i < 4; i++) { g.moveTo(0.52 * s, -0.2 * s + i * 0.095 * s); g.lineTo(0.84 * s, -0.2 * s + i * 0.095 * s); } g.stroke();
      g.beginPath(); g.moveTo(0.06 * s, -0.16 * s); g.quadraticCurveTo(0.2 * s, -0.44 * s, 0.4 * s, -0.36 * s); g.quadraticCurveTo(0.42 * s, -0.24 * s, 0.24 * s, -0.17 * s); g.closePath(); finish();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- heads
  // H: head centre; r: head radius; dir: ±1 the way the face points (a three-quarter view toward dir)
  function head(g, H, r, o) {
    const dir = o.dir, skin = o.skin, ink = '#1b1e24';
    const fx = (v) => H.x + dir * v * r;                    // x across the face, toward its front
    g.save();
    if (o.tilt) { g.translate(H.x, H.y + 0.6 * r); g.rotate(o.tilt); g.translate(-H.x, -H.y - 0.6 * r); }
    const shade = hex(skin, -0.14);
    // ear on the back side, then the skull and the jaw as one shape
    ell(g, fx(-0.72), H.y + 0.06 * r, 0.17 * r, 0.24 * r, shade);
    g.beginPath();
    g.moveTo(fx(-0.86), H.y + 0.1 * r);
    g.bezierCurveTo(fx(-1.0), H.y - 1.12 * r, fx(0.95), H.y - 1.18 * r, fx(0.97), H.y - 0.05 * r);
    g.bezierCurveTo(fx(0.98), H.y + 0.62 * r, fx(0.55), H.y + 1.02 * r, fx(0.12), H.y + 1.02 * r);
    g.bezierCurveTo(fx(-0.42), H.y + 1.0 * r, fx(-0.78), H.y + 0.62 * r, fx(-0.86), H.y + 0.1 * r);
    g.closePath(); g.fillStyle = skin; g.fill();
    // beard: a solid shape along the jaw, with a moustache; the mouth is drawn over it
    if (o.beard) {
      g.beginPath();
      g.moveTo(fx(-0.8), H.y + 0.05 * r);
      g.bezierCurveTo(fx(-0.76), H.y + 0.72 * r, fx(-0.42), H.y + 1.14 * r, fx(0.14), H.y + 1.14 * r);
      g.bezierCurveTo(fx(0.62), H.y + 1.12 * r, fx(0.96), H.y + 0.72 * r, fx(0.98), H.y + 0.24 * r);
      g.bezierCurveTo(fx(0.84), H.y + 0.34 * r, fx(0.66), H.y + 0.36 * r, fx(0.52), H.y + 0.32 * r);   // under the nose
      g.bezierCurveTo(fx(0.3), H.y + 0.3 * r, fx(0.08), H.y + 0.36 * r, fx(-0.06), H.y + 0.36 * r);
      g.bezierCurveTo(fx(-0.34), H.y + 0.36 * r, fx(-0.52), H.y + 0.12 * r, fx(-0.6), H.y - 0.06 * r);
      g.closePath(); g.fillStyle = o.beard; g.fill();
    }
    // hair: solid caps locked to the head
    if (o.hair === 'short') {
      g.beginPath();
      g.moveTo(fx(-0.9), H.y + 0.06 * r);
      g.bezierCurveTo(fx(-1.08), H.y - 1.0 * r, fx(0.35), H.y - 1.42 * r, fx(0.98), H.y - 0.5 * r);
      g.bezierCurveTo(fx(0.7), H.y - 0.66 * r, fx(0.42), H.y - 0.62 * r, fx(0.2), H.y - 0.58 * r);
      g.bezierCurveTo(fx(-0.2), H.y - 0.52 * r, fx(-0.48), H.y - 0.42 * r, fx(-0.56), H.y - 0.02 * r);
      g.lineTo(fx(-0.66), H.y + 0.16 * r);
      g.closePath(); g.fillStyle = o.hairCol; g.fill();
    } else if (o.hair === 'bob') {
      g.beginPath();
      g.moveTo(fx(-1.02), H.y + 0.7 * r);
      g.bezierCurveTo(fx(-1.25), H.y - 1.1 * r, fx(0.55), H.y - 1.45 * r, fx(1.04), H.y - 0.36 * r);
      g.bezierCurveTo(fx(0.7), H.y - 0.62 * r, fx(0.3), H.y - 0.62 * r, fx(0.02), H.y - 0.5 * r);
      g.bezierCurveTo(fx(-0.4), H.y - 0.3 * r, fx(-0.52), H.y + 0.2 * r, fx(-0.5), H.y + 0.7 * r);
      g.closePath(); g.fillStyle = o.hairCol; g.fill();
    } else if (o.hair === 'bald') {
      g.beginPath();                                          // a short band round the back, above the ear
      g.moveTo(fx(-0.88), H.y + 0.12 * r);
      g.bezierCurveTo(fx(-0.98), H.y - 0.3 * r, fx(-0.9), H.y - 0.52 * r, fx(-0.7), H.y - 0.6 * r);
      g.bezierCurveTo(fx(-0.62), H.y - 0.36 * r, fx(-0.6), H.y - 0.1 * r, fx(-0.56), H.y + 0.08 * r);
      g.closePath(); g.fillStyle = o.hairCol; g.fill();
      g.save(); g.globalAlpha *= 0.4; ell(g, fx(0.18), H.y - 0.72 * r, 0.34 * r, 0.13 * r, '#ffffff', dir * -0.2); g.restore();
    } else if (o.hair === 'cap') {
      // the maroon cap: a crown and a brim that stays visible from behind (the season's thief)
      g.beginPath(); g.ellipse(H.x, H.y - 0.32 * r, r * 1.0, r * 0.78, 0, Math.PI, Math.PI * 2); g.fillStyle = '#7a1f2b'; g.fill();
      g.beginPath(); g.ellipse(fx(0.7), H.y - 0.3 * r, r * 0.7, r * 0.17, 0, 0, Math.PI * 2); g.fillStyle = '#5e1520'; g.fill();
    } else if (o.hair === 'grey') {
      g.beginPath();
      g.moveTo(fx(-0.9), H.y + 0.06 * r);
      g.bezierCurveTo(fx(-1.06), H.y - 0.9 * r, fx(0.3), H.y - 1.3 * r, fx(0.96), H.y - 0.52 * r);
      g.bezierCurveTo(fx(0.5), H.y - 0.66 * r, fx(-0.3), H.y - 0.5 * r, fx(-0.6), H.y + 0.1 * r);
      g.closePath(); g.fillStyle = o.hairCol; g.fill();
    }
    // eyes (whites and pupils, the pupils follow the gaze), brows, nose, mouth: a three-quarter face toward dir
    const ey = H.y - 0.06 * r, eBack = fx(0.02), eFront = fx(0.62);
    const gz = o.gaze || { x: dir, y: 0 };
    const eyeR = 0.15 * r;
    const blink = !!o.blink;
    for (const [ex, w] of [[eBack, 1], [eFront, 0.78]]) {
      if (blink) { g.strokeStyle = ink; g.lineWidth = Math.max(1, 0.05 * r); g.beginPath(); g.moveTo(ex - eyeR * w, ey + 0.02 * r); g.lineTo(ex + eyeR * w, ey + 0.02 * r); g.stroke(); continue; }
      ell(g, ex, ey, eyeR * w, eyeR * 1.18, '#ffffff');
      ell(g, ex + gz.x * eyeR * 0.48 * w, ey + gz.y * eyeR * 0.5, eyeR * 0.6 * w, eyeR * 0.7, ink);
    }
    const bw = o.brows || 'neutral';
    g.lineCap = 'round'; g.strokeStyle = o.browCol || ink; g.lineWidth = Math.max(1.4, 0.1 * r);
    const by = ey - 0.32 * r;
    // inner = the end nearer the nose (between the eyes). angry: inner end down; shock: both up; worry: inner end up
    const dIn = { angry: 0.13, shock: -0.16, worry: -0.12, neutral: 0, sad: -0.08 }[bw] ?? 0;
    const dOut = { angry: -0.07, shock: -0.14, worry: 0.05, neutral: 0, sad: 0.06 }[bw] ?? 0;
    const brow = (ex, w, innerSide) => {
      g.beginPath();
      g.moveTo(ex - dir * innerSide * 0.17 * r * w, by + dOut * r);
      g.lineTo(ex + dir * innerSide * 0.17 * r * w, by + dIn * r);
      g.stroke();
    };
    brow(eBack, 1, 1); brow(eFront, 0.8, -1);
    // nose: between the eyes, its tip a little toward dir
    g.beginPath(); g.moveTo(fx(0.36), ey + 0.02 * r); g.quadraticCurveTo(fx(0.58), ey + 0.34 * r, fx(0.36), ey + 0.38 * r);
    g.strokeStyle = hex(skin, -0.3); g.lineWidth = Math.max(1, 0.075 * r); g.stroke();
    // mouth shapes: closed, grim, open, wide, o, shout (3–4 used for speech, in step with the words)
    const mx = fx(0.32), my = H.y + 0.58 * r, mouth = o.mouth || 'closed';
    g.strokeStyle = '#3a1416'; g.lineWidth = Math.max(1.2, 0.065 * r);
    const dark = '#5a1f24', teeth = '#f4f1ec';
    if (mouth === 'closed') { g.beginPath(); g.moveTo(mx - 0.22 * r, my); g.quadraticCurveTo(mx, my + 0.04 * r, mx + 0.2 * r, my - 0.01 * r); g.stroke(); }
    else if (mouth === 'grim') { g.beginPath(); g.moveTo(mx - 0.24 * r, my + 0.05 * r); g.quadraticCurveTo(mx, my - 0.05 * r, mx + 0.22 * r, my + 0.06 * r); g.stroke(); }
    else if (mouth === 'open') { ell(g, mx, my + 0.03 * r, 0.17 * r, 0.12 * r, dark); }
    else if (mouth === 'wide') { ell(g, mx, my + 0.05 * r, 0.25 * r, 0.17 * r, dark); ell(g, mx, my - 0.06 * r, 0.19 * r, 0.045 * r, teeth); }
    else if (mouth === 'o') { ell(g, mx, my + 0.05 * r, 0.11 * r, 0.16 * r, dark); }
    else if (mouth === 'shout') { ell(g, mx, my + 0.08 * r, 0.23 * r, 0.22 * r, dark); ell(g, mx, my - 0.07 * r, 0.18 * r, 0.05 * r, teeth); }
    else if (mouth === 'smile') { g.beginPath(); g.moveTo(mx - 0.22 * r, my - 0.02 * r); g.quadraticCurveTo(mx, my + 0.14 * r, mx + 0.22 * r, my - 0.03 * r); g.stroke(); }
    if (o.mole) ell(g, fx(-0.3), H.y + 0.3 * r, 0.06 * r, 0.06 * r, '#2a1d17');
    g.restore();
  }

  // ---------------------------------------------------------------- a whole person, side-on / three-quarter
  // P: { x, y: ground; h: height; dir: ±1 facing; lean: torso angle (rad, + tips toward dir); hipX: hip offset;
  //      feet: {f:{x,y}, b:{x,y}}; arms: {f, b} wrist targets (null = hanging); hands: {f, b} poses; skin, top, sleeve,
  //      pants, shoes, build; head: {tilt, gaze, mouth, brows, blink}; hair, hairCol, beard, stain, hoodie, collar }
  // The hip rides the straighter leg: it sits as high as the farther foot allows, so a standing leg is straight and only
  // the nearer leg bends. Limbs are solved by ik2 and never stretch.
  const PROP = { leg: 0.47, thigh: 0.245, shin: 0.235, torso: 0.28, ua: 0.165, fa: 0.145, hand: 0.085, headR: 0.085 };
  function joints(P) {
    const h = P.h, dir = P.dir, bw = P.build || 1;
    const L = (PROP.thigh + PROP.shin) * h * 0.99;
    const feet = P.feet || { f: { x: P.x + dir * 0.05 * h, y: P.y }, b: { x: P.x - dir * 0.04 * h, y: P.y } };
    const hx = P.x + (P.hipX || 0);
    const ankle = (f) => ({ x: f.x, y: f.y - 0.03 * h });
    const hipYFor = (f) => { const a = ankle(f), dx = a.x - hx; return a.y - Math.sqrt(Math.max(0, L * L - dx * dx)); };
    const hy = Math.max(hipYFor(feet.f), hipYFor(feet.b)) + (P.hipY || 0);
    const hip = { x: hx, y: hy };
    const lean = P.lean || 0, up = (v) => rot(v, lean * dir);
    const neck = add(hip, up({ x: 0, y: -PROP.torso * h }));
    const shF = add(neck, up({ x: dir * 0.055 * h * bw, y: 0.03 * h }));
    const shB = add(neck, up({ x: -dir * 0.04 * h * bw, y: 0.025 * h }));
    const tilt = (P.head && P.head.tilt || 0) * dir;
    const hd = add(neck, rot({ x: dir * 0.01 * h, y: -0.105 * h }, lean * dir + tilt));
    const chest = add(neck, up({ x: dir * 0.1 * h * bw, y: 0.08 * h }));     // the front of the chest, where a shove lands
    const ua = PROP.ua * h, fa = PROP.fa * h;
    const restArm = (sh, side) => ({ x: sh.x + dir * (side > 0 ? 0.035 : -0.05) * h, y: sh.y + (ua + fa) * 0.95 });   // the far arm hangs behind the body, so its hand never floats alone
    const pole = (sh, side) => (P.elbowPole ? P.elbowPole(sh, side) : { x: sh.x - dir * 0.3 * h, y: sh.y + 0.55 * h });
    const arms = P.arms || {};
    const aF = ik2(shF, arms.f || restArm(shF, 1), ua, fa, pole(shF, 1));
    const aB = ik2(shB, arms.b || restArm(shB, -1), ua, fa, pole(shB, -1));
    return { h, dir, bw, feet, hip, lean, up, neck, shF, shB, hd, chest, tilt, elF: aF.j, wrF: aF.end, elB: aB.j, wrB: aB.end };
  }
  function person(g, P) {
    const J = joints(P), { h, dir, bw, feet, hip, up, neck, shF, shB, hd } = J;
    const skin = P.skin, top = P.top, pants = P.pants, dk = (c, k = -0.16) => hex(c, k);
    const thigh = PROP.thigh * h, shin = PROP.shin * h, ua = PROP.ua * h, fa = PROP.fa * h, handS = PROP.hand * h;
    const legW0 = 0.085 * h * Math.sqrt(bw), legW1 = 0.06 * h;
    const armW0 = 0.068 * h * Math.sqrt(bw), armW1 = 0.05 * h;
    const hpF = add(hip, { x: dir * 0.035 * h * bw, y: 0 }), hpB = add(hip, { x: -dir * 0.03 * h * bw, y: 0 });
    const legSolve = (hp, ft) => ik2(hp, { x: ft.x, y: ft.y - 0.03 * h }, thigh, shin, { x: hp.x + dir * h, y: hp.y + 0.25 * h });

    const drawLeg = (hp, ft, shade) => {
      const s = legSolve(hp, ft), k = s.j, an = s.end, c = shade ? dk(pants) : pants;
      capsule(g, hp, k, legW0, legW1 * 1.06, c);
      capsule(g, k, an, legW1 * 1.06, legW1 * 0.9, c);
      const sx = an.x + dir * 0.04 * h, sy = an.y + 0.024 * h;
      g.beginPath(); g.ellipse(sx, sy, 0.068 * h, 0.032 * h, 0, 0, Math.PI * 2); g.fillStyle = shade ? dk(P.shoes, -0.12) : P.shoes; g.fill();
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(sx - 0.068 * h, sy + 0.012 * h, 0.136 * h, 0.012 * h);
    };
    const drawArm = (sh, side, pose, shade) => {
      const el = side > 0 ? J.elF : J.elB, wr = side > 0 ? J.wrF : J.wrB;
      const shirt = shade ? dk(top) : top, sk = shade ? hex(skin, -0.1) : skin;
      const a = Math.atan2(wr.y - el.y, wr.x - el.x);
      if (P.sleeve === 'short') {
        capsule(g, mix(sh, el, 0.45), wr, armW1 * 1.0, armW1 * 0.84, sk);           // bare forearm and lower upper arm
        capsule(g, sh, mix(sh, el, 0.62), armW0 * 1.12, armW1 * 1.28, shirt);      // the sleeve over the shoulder
      } else {
        capsule(g, sh, el, armW0, armW1 * 1.12, shirt);
        capsule(g, el, wr, armW1 * 1.12, armW1 * 1.02, shirt);
        capsule(g, add(wr, rot({ x: -0.045 * h, y: 0 }, a)), add(wr, rot({ x: -0.004 * h, y: 0 }, a)), armW1 * 1.18, armW1 * 1.12, dk(top, -0.24));   // cuff
      }
      hand(g, wr, a, handS, pose || 'open', sk, dir * side);
      return { el, wr };
    };

    g.save();
    if (!P.noShadow) { g.save(); g.globalAlpha *= 0.2; ell(g, P.x, P.y + 0.008 * h, 0.21 * h * bw, 0.034 * h, '#1f2f49'); g.restore(); }
    const hands = P.hands || {};
    drawLeg(hpB, feet.b, true);
    if (!P.armsFront) drawArm(shB, -1, hands.b, true);
    drawLeg(hpF, feet.f, false);          // both legs before the torso, so the shirt's hem covers the tops of the thighs
    // torso: shoulders to hips, a soft trapezoid
    const tw = 0.125 * h * bw, hw = 0.1 * h * Math.sqrt(bw);
    const sL = add(neck, up({ x: -tw, y: 0.035 * h })), sR = add(neck, up({ x: tw, y: 0.035 * h }));
    const hL = add(hip, up({ x: -hw, y: 0.02 * h })), hR = add(hip, up({ x: hw, y: 0.02 * h }));
    const mid = (p, q, k, dx) => add(mix(p, q, k), up({ x: dx, y: 0 }));
    g.beginPath();
    g.moveTo(sL.x, sL.y);
    g.quadraticCurveTo(neck.x, neck.y - 0.012 * h, sR.x, sR.y);
    const rM = mid(sR, hR, 0.5, 0.02 * h * bw), lM = mid(sL, hL, 0.5, -0.02 * h * bw);
    g.quadraticCurveTo(rM.x, rM.y, hR.x, hR.y);
    g.lineTo(hL.x, hL.y);
    g.quadraticCurveTo(lM.x, lM.y, sL.x, sL.y);
    g.closePath(); g.fillStyle = top; g.fill();
    // waistband
    g.beginPath(); g.moveTo(hL.x, hL.y); g.lineTo(hR.x, hR.y); g.strokeStyle = dk(P.hoodie ? top : pants, -0.25); g.lineWidth = Math.max(1, 0.014 * h); g.stroke();
    if (P.hoodie) {
      ell(g, neck.x - dir * 0.03 * h, neck.y + 0.02 * h, 0.085 * h, 0.04 * h, dk(top, -0.22));           // the hood, down
      g.strokeStyle = '#f3f1eb'; g.lineWidth = Math.max(1, 0.007 * h); g.lineCap = 'round';
      for (const s of [-1, 1]) { const a0 = add(neck, up({ x: dir * 0.02 * h + s * 0.018 * h, y: 0.03 * h })), a1 = add(neck, up({ x: dir * 0.02 * h + s * 0.022 * h, y: 0.1 * h })); g.beginPath(); g.moveTo(a0.x, a0.y); g.lineTo(a1.x, a1.y); g.stroke(); }
      const pc = add(hip, up({ x: dir * 0.015 * h, y: -0.065 * h }));
      g.save(); g.translate(pc.x, pc.y); g.rotate(J.lean * dir); rrect(g, -0.07 * h, -0.032 * h, 0.14 * h, 0.064 * h, 0.022 * h); g.fillStyle = dk(top, -0.12); g.fill(); g.restore();
    }
    if (P.collar) {
      const c0 = add(neck, up({ x: dir * 0.012 * h, y: 0.012 * h }));
      poly(g, [add(c0, up({ x: -0.05 * h, y: -0.006 * h })), add(c0, up({ x: 0.0, y: 0.045 * h })), add(c0, up({ x: 0.055 * h, y: -0.006 * h }))], hex(top, -0.1));
      for (let i = 0; i < 4; i++) { const b = add(neck, up({ x: dir * 0.014 * h, y: 0.075 * h + i * 0.05 * h })); ell(g, b.x, b.y, 0.0055 * h + 0.4, 0.0055 * h + 0.4, '#c5bfb3'); }
    }
    if (P.stain) {          // the coffee: one irregular splash across the chest and a single short run, nothing finger-like
      const s0 = add(neck, up({ x: dir * 0.04 * h, y: 0.11 * h }));
      g.save(); g.translate(s0.x, s0.y); g.rotate(J.lean * dir); g.fillStyle = 'rgba(132,84,44,0.8)';
      g.beginPath();
      const pts = [[0, -0.05], [0.04, -0.045], [0.062, -0.012], [0.05, 0.03], [0.066, 0.05], [0.03, 0.062], [0.006, 0.05], [-0.03, 0.064], [-0.056, 0.036], [-0.048, 0.004], [-0.064, -0.022], [-0.03, -0.04]];
      pts.forEach(([x, y], i) => { const px = x * h, py = y * h; i ? g.lineTo(px, py) : g.moveTo(px, py); });
      g.closePath(); g.fill();
      capsule(g, { x: 0.004 * h, y: 0.055 * h }, { x: 0.008 * h, y: 0.092 * h }, 0.02 * h, 0.014 * h, 'rgba(132,84,44,0.8)');
      g.restore();
    }
    // neck + head
    capsule(g, add(neck, up({ x: 0, y: 0.02 * h })), add(neck, up({ x: dir * 0.006 * h, y: -0.035 * h })), 0.058 * h, 0.052 * h, hex(skin, -0.06));
    const H = P.head || {};
    head(g, hd, PROP.headR * h, { dir: H.dir || dir, skin, hair: P.hair, hairCol: P.hairCol, beard: P.beard, gaze: H.gaze, mouth: H.mouth, brows: H.brows, tilt: J.tilt, blink: H.blink, mole: P.mole });
    if (P.armsFront) drawArm(shB, -1, hands.b, true);
    if (!P.noFrontArm) drawArm(shF, 1, hands.f, false);
    g.restore();
    return J;
  }

  window.W86 = { TAU, clamp, lerp, mix, smooth, ease, kf, hold, rot, add, dist, ik2, capsule, ell, poly, rrect, hex, hand, head, person, joints, PROP };
})();
