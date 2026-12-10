// Reel 65 · Who Was Driving? Tests desk. You're at a petrol pump at night when a car swerves in, clips a delivery rider and
// stops against a canopy pole, its headlights in your eyes; in those four seconds of glare the two inside swap seats. The world
// (the forecourt, the car, the lights) is film/world.js; the bodies are reel 42's rig (film/rig.js); the voice's placed lines
// set the picture's clock (film/timing.js, written by place_vo.py). Our own drawings; nobody real. 30 fps. Every frame is a
// pure function of t, sealed in save()/restore(); no randomness, hashed noise only.
(() => {
  const { W, H, scene, canvas, clamp, lerp } = C;
  const R = window.RIG, WD = window.WORLD, U = window.UI, { sstep, mix, rgba, TAU } = R, PI = Math.PI;
  const { add, sub, mul, dot, nrm, pose, at, dirOf, toLocal, css, lit } = WD;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn', '600 semi-condensed 64px Bahn', '700 30px Mono', '700 60px Mono'];
  const T = Object.assign({
    n01: 0.12, hit: 3.5, n02: 4.55, sw0: 5.45, sw1: 7.05, hand0: 4.0, step0: 8.25, step1: 9.15, rev1: 10.05,
    out: 10.05, s01: 10.35, kneel: 11.4, he0: 10.6, he1: 12.0,
    pol: 12.4, o01: 12.85, pick: 14.35, n03: 14.6, stand: 18.4, s02: 18.85, br0: 21.0, beep: 22.25, br1: 23.0,
    n04: 23.15, gl0: 25.7, strip0: 27.35, n05: 27.6, strip1: 31.55, walk0: 31.55, n06: 31.75, belt0: 35.2, n07: 35.4, mark0: 38.1,
    rp0: 40.2, n08: 40.45, snap: 45.4, end: 47.5,
  }, window.TIMING || {});
  const END = window.TIMING ? T.end : C.bt('end');

  // ------------------------------------------------------------------ motion helpers (reel 42's film.js, as the desk's checklist names them: key, life, armTrack and what they stand on)
  const mj = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
  const ease = (a, b, t) => mj((t - a) / (b - a));
  const win = (t, a, b, c, d) => ease(a, b, t) * (1 - ease(c, d, t));
  const key = (t, ks) => {                            // through [t, v0, v1, ...]: a monotone cubic (as scipy's pchip)
    const n = ks.length; if (t <= ks[0][0]) return ks[0].slice(1); if (t >= ks[n - 1][0]) return ks[n - 1].slice(1);
    let i = 0; while (i < n - 2 && t > ks[i + 1][0]) i++;
    const a = ks[i], b = ks[i + 1], h = b[0] - a[0]; if (h <= 1e-9) return b.slice(1);
    const u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u, out = [];
    const slope = (k, j) => {
      if (k <= 0 || k >= n - 1) return 0;
      const h0 = ks[k][0] - ks[k - 1][0], h1 = ks[k + 1][0] - ks[k][0]; if (h0 <= 1e-9 || h1 <= 1e-9) return 0;
      const d0 = (ks[k][j] - ks[k - 1][j]) / h0, d1 = (ks[k + 1][j] - ks[k][j]) / h1;
      if (d0 * d1 <= 0) return 0;
      const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / d0 + w2 / d1);
    };
    for (let j = 1; j < a.length; j++) out.push((2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * h * slope(i, j) + (-2 * u3 + 3 * u2) * b[j] + (u3 - u2) * h * slope(i + 1, j));
    return out;
  };
  const k1 = (t, ks) => key(t, ks)[0];
  function life(seed, t, k = 1) {
    const s = (hz, ph) => Math.sin(TAU * (hz * t + ph));
    const b = s(0.26, seed * 0.37), w1 = s(0.09, seed * 0.71), w2 = s(0.14, seed * 0.29 + 0.2), h1 = s(0.19, seed * 0.53), h2 = s(0.31, seed * 0.17 + 0.4);
    return { shrug: 0.009 * b * k, lean: (0.011 * b + 0.015 * w1) * k, twist: 0.04 * w2 * k, headYaw: (0.045 * h1 + 0.02 * h2) * k, headPitch: (0.024 * h2 - 0.014 * b) * k, headTilt: 0.028 * w1 * k };
  }
  function blink(t, seed) {
    const P = 3.5, x = t + seed * 7.3, n = Math.floor(x / P), h = (Math.abs(Math.sin(n * 12.9898 + seed * 78.233)) * 43758.5453) % 1, u = x - n * P - (0.3 + 2.6 * h);
    return u < 0 || u > 0.15 ? 0 : u < 0.07 ? sstep(0, 0.07, u) : 1 - sstep(0.08, 0.15, u);
  }
  const hsh = (n) => { const x = Math.sin(n * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

  // ------------------------------------------------------------------ the night's tones on the bodies
  R.setTones('#e6edfb', '#0f1529', '206,222,255');
  R.setSun([0.18, 1.0, -0.3]);                         // the canopy's panels, overhead and a little in front of whoever you face

  // ------------------------------------------------------------------ the people (all new; everyone in one skin range; nobody in saffron or green)
  const LOOK = {
    her: { fem: true, headK: 0.15, handK: 0.056, skin: '#c4906c', skinD: '#9a6649', skinH: '#dcac86', hair: '#2b1a12', style: 'sleek', pony: true, ponySide: 1, earring: '#d8b45c', tie: '#3c5a7a', brow: 0.07, browTilt: 0.02, girth: 0.9,
      shirt: '#dccfb6', sleeve: 'long', zip: true, leg: '#2c3443', shoe: '#7d828c', sole: '#5d616a', ew: 0.265, eh: 0.155 },
    him: { headK: 0.152, handK: 0.058, skin: '#a9765a', skinD: '#7f5440', skinH: '#c79576', hair: '#130e0b', style: 'puffy', brow: 0.085, browTilt: 0.03,
      shirt: '#4b6585', sleeve: 'short', tee: true, leg: '#3b3631', shoe: '#2b2622', sole: '#8a7a68' },
    rider: { headK: 0.15, handK: 0.058, skin: '#a3714f', skinD: '#7b5139', skinH: '#c28e6b', hair: '#16110d', style: 'short', helmet: '#e9e5dc', brow: 0.08,
      shirt: '#2c333f', sleeve: 'long', zip: true, leg: '#2a2d33', shoe: '#18181a', sole: '#3a3a3e' },
    officer: { headK: 0.152, handK: 0.058, skin: '#b17f5f', skinD: '#875a40', skinH: '#cd9d7c', hair: '#17110d', style: 'buzz', must: 0.15, brow: 0.095, browTilt: 0.05,
      shirt: '#1e2b44', sleeve: 'long', bands: [0.5, 0.7], leg: '#18202e', shoe: '#0e0e10', sole: '#26262a', girth: 1.06 },
    ghost: { headK: 0.15, handK: 0.058, skin: '#9fb3d8', skinD: '#7d90b6', skinH: '#c4d2ec', hair: '#9fb3d8', style: 'buzz', brow: 0.0001, shirt: '#9fb3d8', sleeve: 'long', leg: '#8aa0c8', shoe: '#8aa0c8', sole: '#8aa0c8' },
    thief: { headK: 0.15, handK: 0.058, skin: '#b27a54', skinD: '#8a583a', skinH: '#cf9a72', hair: '#15100c', style: 'short', cap: true, must: 0.07, stub: 0.55, mole: [0.44, -0.48], brow: 0.08, browTilt: 0.03,
      shirt: '#6a717c', leg: '#20262f', shoe: '#141414', sole: '#d8d0c0' },
  };
  const STY = {
    her: R.style({ stride: 1.15, cad: 1.05, arm: 0.36, lean: 0.06, stepH: 0.06, headStab: 0.85 }),
    him: R.style({ stride: 0.98, cad: 0.88, arm: 0.22, lean: 0.03, slump: 0.25, headFwd: 0.02, stepH: 0.04, pelRoll: 0.07, sway: 0.03 }),
    still: R.style({ stride: 0.5, cad: 1 }),
    officer: R.style({ stride: 1.1, cad: 0.92, arm: 0.12, chestYaw: 0.05, lean: -0.01, headStab: 0.92 }),
  };

  // ------------------------------------------------------------------ the car's path: off the road, too fast, a swerve, the pole
  const CAR_END = { x: 0.1, z: 5.73, h: PI + 0.15 };   // its front right corner against the pole of your island (−1.35, 3.9)
  // [t, x, z, heading] through the turn in off the road, straight at you, the swerve that clips the scooter, the pole
  const CAR_KEYS = [[0, -1.7, 14.4, 2.6], [0.8, -0.9, 12.3, 2.98], [1.6, -0.25, 10.3, PI - 0.05], [2.3, 0.25, 8.9, PI - 0.06],
    [2.95, 0.85, 7.7, PI - 0.3], [T.hit - 0.05, 0.42, 6.15, PI + 0.22], [T.hit, CAR_END.x + 0.04, CAR_END.z + 0.1, CAR_END.h + 0.05], [T.hit + 0.25, CAR_END.x, CAR_END.z, CAR_END.h]];
  const carKeys = CAR_KEYS.map((k) => k.slice());
  function carState(t) {
    const [x, z, h] = key(Math.min(t, T.hit + 0.25), carKeys);
    const dt = t - T.hit;
    let pitch = 0, roll = 0;
    if (dt > 0) {                                      // the nose dives into the pole and comes back; it rocks on its springs
      pitch = -0.075 * Math.exp(-dt * 3.0) * Math.cos(dt * 8.6) * sstep(0, 0.06, dt);
      roll = 0.038 * Math.exp(-dt * 2.2) * Math.sin(dt * 7.2 + 0.4);
    } else if (t > 2.6) {                              // the swerve leans it out
      const v = sstep(2.6, 3.0, t) * (1 - sstep(3.1, T.hit, t)); roll = -0.05 * v + 0.035 * sstep(3.1, T.hit - 0.05, t);
      pitch = 0.012 * sstep(2.2, 2.6, t) * (1 - sstep(3.0, T.hit, t));
    }
    // the swap rocks it: weight thrown across the cabin, one side and then the other
    const su = (t - T.sw0) / (T.sw1 - T.sw0);
    if (su > -0.1 && su < 1.4) { const k = Math.sin(clamp(su) * PI); roll += 0.024 * k * Math.sin(su * PI * 2.6) + 0.012 * Math.exp(-Math.max(0, su - 1) * 4) * Math.sin(su * 13); pitch += 0.008 * k * Math.sin(su * 11); }
    const P = pose([x, 0, z], h, pitch, roll);
    // the wheels: rolled distance from the path's length so far
    let dist = 0; for (let i = 0; i < 40; i++) { const a = key(Math.min(t, T.hit + 0.25) * i / 40, carKeys), b = key(Math.min(t, T.hit + 0.25) * (i + 1) / 40, carKeys); dist += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    const steer = t < T.hit ? clamp((key(Math.min(t + 0.2, T.hit), carKeys)[2] - h) * 2.2, -0.5, 0.5) : 0.18;
    const P0 = pose([x, 0, z], h);
    return { P, P0, spin: -dist / WD.CAR.wr, steer, hl: 1, lamps: WD.lampsOf(P), brake: t > 2.9 ? 1 : 0 };
  }
  // the occupants' seats: z (its own left: + the driver's side), and the swap between them
  const SEATS = { him: { z0: 0.37, z1: -0.37 }, her: { z0: -0.37, z1: 0.37 }, ghost: { z0: 0.37, z1: 0.37 } };
  function swapU(t, slow) { const a = slow ? slow.a : T.sw0, b = slow ? slow.b : T.sw1; return clamp((t - a) / (b - a)); }

  // ------------------------------------------------------------------ the scooter and the rider
  const SC0 = { x: -0.9, z: 7.6 }, SC_HIT = { x: 1.45, z: 6.2 };
  function scooterState(t) {
    const th = T.hit - 0.42;                         // he's crossing left to right in front of the car when it clips his back wheel
    if (t < th) { const u = (t - th); return { P: pose([SC_HIT.x + u * 3.4, 0, SC_HIT.z + u * 0.4], PI / 2 - 0.12), down: 0 }; }
    const d = t - th, slide = 1 - Math.exp(-d * 3.2);
    const x = SC_HIT.x + 2.3 * slide, z = SC_HIT.z - 0.9 * slide, down = sstep(0, 0.45, d);
    return { P: pose([x, 0.18 * down * 0, z], PI / 2 + 0.6 * slide, 0, -down * 1.38), down };
  }
  // the rider: thrown clear to the right, rolls, sits up holding his left arm; she kneels by him
  const RIDER_REST = { x: 1.95, z: 6.7 };

  // ------------------------------------------------------------------ cameras
  function camPump(t) {                              // where you stand, at the pump; a held phone's sway, a flinch at the hit
    const sw = 0.006 * Math.sin(t * 1.7) + 0.004 * Math.sin(t * 2.9 + 1), dt = t - T.hit;
    const fl = dt > 0 ? Math.exp(-dt * 6) * Math.sin(dt * 31) : 0;
    const look = t < T.hit ? lerp(-0.1, -0.02, sstep(0.3, 2.6, t)) : -0.02 + 0.2 * sstep(T.hit + 0.15, T.hit + 1.0, t);
    return R.camera({ x: 0 + 0.02 * fl, y: 1.62 - 0.03 * fl, z: 0, yaw: look + sw * 0.6 + 0.012 * fl, pitch: -0.07 + sw * 0.5 + 0.02 * fl, roll: 0.004 * Math.sin(t * 1.3) + 0.01 * fl, f: 1250 });
  }
  const STEP_TO = { x: 1.3, y: 1.6, z: 2.35 };
  function camStep(t) {                              // you step right, out of the beam, towards the rider, and look back at the wheel
    const u = mj((t - T.step0) / (T.step1 - T.step0)), bob = Math.sin(clamp((t - T.step0) / (T.step1 - T.step0)) * PI * 2) * 0.02;
    const x = lerp(0, STEP_TO.x, u), z = lerp(0, STEP_TO.z, u), y = lerp(1.62, STEP_TO.y, u) - Math.abs(bob);
    const drv = at(carState(t).P0, [-0.2, 1.12, 0.37]), yaw = Math.atan2(drv[0] - x, drv[2] - z), pitch = Math.atan2(drv[1] - y, Math.hypot(drv[0] - x, drv[2] - z));
    const f = lerp(1250, 2100, mj((t - T.step0 - 0.25) / (T.step1 - T.step0 + 0.35)));
    return R.camera({ x, y, z, yaw: lerp(-0.02, yaw, u), pitch: lerp(-0.07, pitch, u), roll: 0.01 * bob, f });
  }
  function camWide(t) {                              // from by the rider: the car, her running to him, him on the far side
    const sw = 0.005 * Math.sin(t * 1.5), u = mj((t - T.out) / 1.2);
    return R.camera({ x: 2.6, y: 1.6, z: 2.0 + 0.15 * u, yaw: lerp(-0.42, -0.47, u) + sw, pitch: -0.1 + sw * 0.5, roll: 0.006 * Math.sin(t * 1.1), f: 950 });
  }

  // ------------------------------------------------------------------ the world, painted for a camera at a moment
  function stOf(t, extra = {}) {
    const car = carState(t);
    const pol = clamp((t - T.pol) / 0.5);
    return { t, car, canopy: 1, kiosk: 1, police: pol * 0.85, polPh: t * 1.6, shadows: [], ...extra };
  }
  function world(g, cam, t, st, o = {}) {
    WD.sky(g, cam);
    const items = [];
    WD.farSide(g, cam, st, items);
    WD.traffic(cam, t, items);
    WD.groundLayer(g, cam, st);
    WD.canopyItems(cam, st, items);
    WD.kioskItems(cam, st, items);
    items.push(...WD.faceItems(cam, WD.forecourtFaces(st)));
    // the car, as one item at its middle
    const cq = cam.toCam(...st.car.P.p); if (cq[2] > 0.12 && !o.noCar) items.push({ d: cq[2], fn: () => WD.drawCar(g, cam, st, { P: st.car.P, spin: st.car.spin, steer: st.car.steer, hl: st.car.hl, brake: st.car.brake, glassK: o.glassK || 0, door: o.door || 0, clear: o.clear || 0 }) });
    const ss = scooterState(t), sq = cam.toCam(...ss.P.p); if (sq[2] > 0.12) items.push({ d: sq[2], fn: () => WD.drawScooter(g, cam, st, ss.P) });
    if (o.people) o.people(items);
    WD.drawItems(g, cam, items, st);
  }

  // ------------------------------------------------------------------ the glare: what the headlights do to your eyes
  function glare(g, cam, st, k = 1) {
    const c = st.car; if (!c || !(c.hl > 0)) return 0;
    let total = 0;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const L of c.lamps) {
      const s = cam.P(...L.o); if (!s) continue;
      const toCam = nrm(sub([cam.x, cam.y, cam.z], L.o)), ca = dot(toCam, L.d), dist = WD.len(sub([cam.x, cam.y, cam.z], L.o));
      const aim = sstep(0.55, 0.995, ca), near = 1 / (1 + dist * dist * 0.02), kk = clamp(aim * near * k * c.hl * 1.1);
      total += kk;
      const r0 = (22 + 110 * kk) * (cam.f / 900), r1 = (150 + 560 * kk) * (cam.f / 900);
      let gr = g.createRadialGradient(s[0], s[1], 0, s[0], s[1], r1);
      gr.addColorStop(0, `rgba(255,248,232,${(0.7 * kk).toFixed(3)})`); gr.addColorStop(0.15, `rgba(255,240,214,${(0.3 * kk).toFixed(3)})`); gr.addColorStop(0.45, `rgba(255,232,200,${(0.07 * kk).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,230,200,0)');
      g.fillStyle = gr; g.fillRect(s[0] - r1, s[1] - r1, r1 * 2, r1 * 2);
      gr = g.createRadialGradient(s[0], s[1], 0, s[0], s[1], r0);
      gr.addColorStop(0, `rgba(255,255,255,${Math.min(1, 0.4 + kk).toFixed(3)})`); gr.addColorStop(0.5, `rgba(255,252,240,${(0.5 * kk).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,250,236,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(s[0], s[1], r0, 0, TAU); g.fill();
      // the streak, sideways: anamorphic, a thin bright line with a blue edge
      const sl = (500 + 1600 * kk), sh = 4 + 16 * kk;
      g.save(); g.translate(s[0], s[1]); g.scale(1, sh / sl);
      gr = g.createRadialGradient(0, 0, 0, 0, 0, sl); gr.addColorStop(0, `rgba(240,248,255,${(0.75 * kk).toFixed(3)})`); gr.addColorStop(0.35, `rgba(170,200,255,${(0.28 * kk).toFixed(3)})`); gr.addColorStop(1, 'rgba(150,180,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, sl, 0, TAU); g.fill(); g.restore();
    }
    // the veil: light scattered in your eye over everything, strongest round the lamps
    const v = clamp(total * 0.5);
    if (v > 0.002) { g.fillStyle = `rgba(255,246,230,${(0.16 * v * v).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    g.restore();
    return v;
  }
  function steam(g, cam, st, t, k) {                // from under the bonnet after the hit: soft white puffs that rise and drift
    if (k <= 0.01) return;
    const P = st.car.P;
    for (let i = 0; i < 14; i++) {
      const ph = (t * 0.32 + hsh(i) * 1.0) % 1, rise = ph * 1.3, sx = (hsh(i + 5) - 0.5) * 1.1, sz = (hsh(i + 9) - 0.5) * 0.6;
      const p = at(P, [1.75 + sz * 0.3, 0.86 + rise, sx + 0.25 * Math.sin(t * 0.8 + i)]), s = cam.P(...p); if (!s) continue;
      const r = (0.18 + 0.45 * ph) * s[2], a = 0.22 * k * Math.sin(ph * PI);
      const gr = g.createRadialGradient(s[0], s[1], 0, s[0], s[1], r); gr.addColorStop(0, `rgba(235,240,248,${a.toFixed(3)})`); gr.addColorStop(1, 'rgba(235,240,248,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(s[0], s[1], r, 0, TAU); g.fill();
    }
  }

  // ------------------------------------------------------------------ the two shapes behind the white windscreen
  // Over the glass after the glare is drawn, so the white never swallows them: each a head and shoulders, about a third darker
  // than the white round them (multiply ~0.66), soft at the edges. His head is round with his hair; hers carries the ponytail.
  // On a pause they can be found; at full speed the car's rocking, the steam and the bloom's flicker hide them.
  function swapShapes(g, cam, st, t, u, k) {
    if (k <= 0.01) return;
    const P = st.car.P, ws = [[1.05, 0.97, -0.79], [1.05, 0.97, 0.79], [0.42, 1.44, 0.64], [0.42, 1.44, -0.64]].map((v) => at(P, v));
    const q = ws.map((p) => cam.P(...p)); if (q.some((v) => !v)) return;
    g.save(); g.beginPath(); q.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); g.clip();
    g.globalCompositeOperation = 'multiply'; g.filter = 'blur(5px)';
    const c = Math.round(255 * (1 - 0.34 * k)), col = `rgb(${c},${c},${Math.min(255, c + 6)})`;
    for (const who of ['him', 'her']) {
      const tr = seated(t, who, { u, car: st.car }), base = [tr.x, tr.y, tr.z], h = add(base, [0, 0.86, 0]), sh = add(base, [0, 0.56, 0]);
      const hs = cam.P(...h), ss = cam.P(...sh); if (!hs || !ss) continue;
      const sc = hs[2], hr = (who === 'him' ? 0.135 : 0.105) * sc, lean = (who === 'him' ? -1 : 1) * 0.25 * tr.arc;
      g.fillStyle = col; g.beginPath(); g.ellipse(hs[0], hs[1], hr, hr * 1.12, lean, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(ss[0], ss[1] + 0.06 * sc, 0.24 * sc, 0.16 * sc, lean * 0.5, 0, TAU); g.fill();
      if (who === 'her') { const px = hs[0] - 0.13 * sc * Math.cos(0.6 + lean), py = hs[1] - 0.02 * sc; g.beginPath(); g.ellipse(px, py + 0.05 * sc, 0.05 * sc, 0.12 * sc, 0.4 + lean, 0, TAU); g.fill(); }
    }
    g.restore();
  }

  // ------------------------------------------------------------------ your hand (POV): on the nozzle, then up against the light
  function yourHand(g, t) {
    const up = mj((t - T.hand0) / 0.45) * (1 - mj((t - T.step0 + 0.1) / 0.45)), rest = 1 - up;
    const flinch = t > T.hit ? Math.exp(-(t - T.hit) * 5) * Math.sin((t - T.hit) * 24) : 0;
    // the nozzle in your hand at the bottom left, the hose curling off the frame
    if (rest > 0.01) {
      g.save(); g.globalAlpha = clamp(rest * 1.4);
      const x = 140 - 260 * up, y = 1470 + 300 * up + 14 * flinch;
      g.translate(x, y); g.rotate(-0.25);
      g.fillStyle = '#121214'; g.beginPath(); g.roundRect(-40, -60, 250, 76, 26); g.fill();                 // the nozzle's body
      g.fillStyle = '#2a2b2f'; g.beginPath(); g.roundRect(160, -48, 140, 26, 10); g.fill();                  // its spout
      g.strokeStyle = '#121214'; g.lineWidth = 40; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, 0); g.bezierCurveTo(-120, 80, -160, 220, -60, 340); g.stroke();
      handShape(g, 40, -38, 1.0, 'grip');
      g.restore();
    }
    if (up > 0.01) {                                   // raised against the glare: the palm out, the fingers a little apart
      g.save(); const x = lerp(-160, 225, up), y = lerp(2000, 1560, up) + 10 * Math.sin(t * 2.2);
      g.translate(x, y); g.rotate(lerp(0.6, -0.12, up));
      handShape(g, 0, 0, 1.75, 'open');
      g.restore();
    }
  }
  function handShape(g, x, y, k, pose) {             // your own hand, back towards you: a sleeve, the hand, four fingers and a thumb
    g.save(); g.translate(x, y); g.scale(k, k);
    const skin = '#b07a58', skinD = '#7e5139', sleeve = '#2a2d34';
    g.fillStyle = sleeve; g.beginPath(); g.moveTo(-150, 220); g.quadraticCurveTo(-120, 90, -40, 60); g.lineTo(40, 80); g.quadraticCurveTo(10, 160, 30, 260); g.closePath(); g.fill();
    const gr = g.createLinearGradient(-40, 80, 60, -80); gr.addColorStop(0, skinD); gr.addColorStop(1, skin);
    g.fillStyle = gr;
    if (pose === 'open') {
      g.beginPath(); g.moveTo(-42, 64); g.quadraticCurveTo(-70, -10, -40, -60); g.quadraticCurveTo(0, -78, 40, -60); g.quadraticCurveTo(58, 0, 38, 76); g.closePath(); g.fill();
      const fing = [[-34, -58, -0.32, 70], [-12, -70, -0.1, 84], [12, -70, 0.08, 86], [34, -60, 0.28, 72]];
      g.lineCap = 'round'; for (const [fx, fy, a, l] of fing) { g.strokeStyle = skin; g.lineWidth = 21; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.sin(a) * l, fy - Math.cos(a) * l); g.stroke(); g.strokeStyle = 'rgba(80,45,28,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx + Math.sin(a) * l * 0.45 - 8, fy - Math.cos(a) * l * 0.45); g.lineTo(fx + Math.sin(a) * l * 0.45 + 8, fy - Math.cos(a) * l * 0.45); g.stroke(); }
      g.strokeStyle = skin; g.lineWidth = 24; g.beginPath(); g.moveTo(42, 20); g.quadraticCurveTo(80, -6, 92, -44); g.stroke();
    } else {
      g.beginPath(); g.ellipse(0, 0, 70, 48, -0.2, 0, TAU); g.fill();
      g.lineCap = 'round'; g.strokeStyle = skin; for (let i = 0; i < 4; i++) { g.lineWidth = 22; g.beginPath(); g.moveTo(-40 + i * 26, -26); g.quadraticCurveTo(-46 + i * 26, -64, -20 + i * 26, -70); g.stroke(); }
      g.strokeStyle = 'rgba(80,45,28,0.4)'; g.lineWidth = 2.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-50 + i * 26, -40); g.lineTo(-32 + i * 26, -40); g.stroke(); }
    }
    g.restore();
  }

  // ------------------------------------------------------------------ the people's places and poses over time
  // seated in the car: the rig's walker placed at the seat, its hips sunk to the cushion, its feet forward under the dash
  function seated(t, who, o = {}) {
    const car = o.car || carState(t), P = car.P, u = o.u ?? (who === 'him' ? swapU(t) : swapU(t)), seat = SEATS[who];
    const arc = Math.sin(u * PI), z = lerp(seat.z0, seat.z1, mj(u)), lift = who === 'him' ? 0.16 * arc : -0.06 * arc, fwd = who === 'him' ? 0.08 * arc : -0.02 * arc;
    const base = at(P, [-0.12 + fwd, 0.26 + lift, z]), h = Math.atan2(P.F[0], P.F[2]);
    const lf = life(who === 'him' ? 3 : 7, t, 0.6);
    const pose = { sink: 0.36 - lift * 0.4, sit: 0.06, lean: -0.1 + 0.35 * arc + (o.lean || 0), feet: { l: [0.42, 0, 0], r: [0.42, 0, 0], wl: 1, wr: 1 }, headYaw: lf.headYaw + (o.headYaw || 0), headPitch: lf.headPitch + (o.headPitch || 0) - 0.12 * arc, headTilt: lf.headTilt + (who === 'him' ? -0.25 : 0.2) * arc, twist: (who === 'him' ? -0.3 : 0.3) * arc };
    return { x: base[0], z: base[2], y: base[1], h, tg: 0, pose, arc };
  }
  function drawSeated(g, cam, t, who, o = {}) {
    const tr = seated(t, who, o), Wk = { S: STY.still, look: LOOK[who], track: () => tr };
    const u = o.u ?? swapU(t), driver = (who === 'her' && u > 0.5) || (who === 'him' && u <= 0.5);
    let arms, hp;
    if (driver && tr.arc < 0.15) { arms = wheelArms(who, tr.arc); hp = { l: 'grip', r: 'grip' }; }
    else if (tr.arc >= 0.15) arms = wheelArms(who, tr.arc);
    else if (who === 'him' && t > T.hit + 0.4) arms = { r: { wrist: [0.06, 0.08, 0.16], pole: [0, -1, -0.5], w: 1 }, l: { wrist: [0.25, -0.3, 0.08], pole: [0, -1, 0.5], w: 0.8 } };   // a hand on his shoulder
    else arms = { l: { wrist: [0.24, -0.3, 0.12], pole: [0, -1, 0.5], w: 0.8 }, r: { wrist: [0.26, -0.32, -0.1], pole: [0, -1, -0.5], w: 0.8 } };
    const face = { lid: o.lid ?? 0.1, close: blink(t, who === 'her' ? 2 : 5), look: o.look || [0, 0], wide: o.wide || 0, op: o.op || 0, browY: o.browY || 0, pony: 0.3 + 0.25 * tr.arc };
    R.figure(g, cam, Wk, t, { pose: { ...tr.pose, arms }, handPose: hp, face, near: 1, rim: 0.4 });
  }

  // ------------------------------------------------------------------ shots
  // 1 · the pump: the car comes in off the road; the hit; the glare (your hand up, the rider getting up, the steam)
  function shotPump(g, t) {
    const cam = camPump(t), st = stOf(t);
    const glareK = sstep(T.hit - 0.6, T.hit + 0.15, t);
    st.cabin = cabinPeople(t, { night: t < T.hit + 0.3 ? 0.97 : 0.5 });          // dark on the way in: nobody can be seen at the wheel
    world(g, cam, t, st, { glassK: 0.55 + 0.3 * glareK, people: (items) => {
      riderItem(g, cam, t, st, items);
      thiefItem(g, cam, t, st, items);
    } });
    const v = glare(g, cam, st, 0.55 + 0.45 * glareK + 0.15 * Math.sin(t * 9) * glareK);
    swapShapes(g, cam, st, t, swapU(t), sstep(T.hit + 0.2, T.hit + 0.6, t));
    steam(g, cam, st, t, sstep(T.hit, T.hit + 0.8, t));
    yourHand(g, t);
    return v;
  }
  // cabin people, through the glass (the world's car calls st.cabin)
  function cabinPeople(t, o = {}, skip = {}) {
    return (g, cam, P, items) => {
      for (const who of ['him', 'her']) {
        if ((who === 'her' && skip.skipHer) || (who === 'him' && skip.skipHim)) continue;
        const tr = seated(t, who, o), p = [tr.x, tr.y + 0.9, tr.z], q = cam.toCam(...p);
        if (q[2] > 0.12) items.push({ d: q[2] - 0.05, fn: () => (o.night ? lightFig(g, (x) => drawSeated(x, cam, t, who, o), [`rgba(7,9,15,${o.night.toFixed(3)})`]) : drawSeated(g, cam, t, who, o)) });
      }
    };
  }
  function riderItem(g, cam, t, st, items) {
    const rp = riderPose(t); if (!rp) return;
    const q = cam.toCam(rp.tr.x, 0.5, rp.tr.z); if (q[2] < 0.12) return;
    items.push({ d: q[2], fn: () => { R.figure(g, cam, { S: STY.still, look: LOOK.rider, track: () => rp.tr }, t, { J: rp.J, near: 1, rim: 0.5, face: { close: rp.close ?? 0.3, lid: 0.3, op: rp.op || 0 } }); } });
  }
  // the rider: riding (seated on the scooter), thrown, lying, rolling over, sitting up holding his arm
  function riderPose(t) {
    const th = T.hit - 0.42, ss = scooterState(t);
    if (t < th + 0.05) {                               // riding: astride, hands on the bars
      const P = ss.P, base = at(P, [-0.18, 0.28, 0]), h = Math.atan2(P.F[0], P.F[2]);
      const J = R.skel(STY.still, 0, { sink: 0.2, sit: 0.05, lean: 0.12, feet: { l: [0.35, 0.18, 0], r: [0.35, 0.18, 0], wl: 1, wr: 1 }, arms: { l: { wrist: [0.42, 0.02, 0.28], pole: [0, -1, 0.5], w: 1 }, r: { wrist: [0.42, 0.02, -0.28], pole: [0, -1, -0.5], w: 1 } } });
      return { tr: { x: base[0], z: base[2], y: base[1], h, tg: 0 }, J };
    }
    // thrown clear to his right: a flight, then on the ground; then he rolls onto his back, then sits up
    const d = t - th, fly = clamp(d / 0.55), land = { x: RIDER_REST.x + 0.35, z: RIDER_REST.z + 0.5 };
    const x = lerp(SC_HIT.x, land.x, mj(fly)) + (d > 0.55 ? -0.35 * mj((t - (T.hit + 1.6)) / 1.2) : 0), z = lerp(SC_HIT.z, land.z, mj(fly)) + (d > 0.55 ? -0.5 * mj((t - (T.hit + 1.6)) / 1.2) : 0);
    const yUp = 0.55 * Math.sin(fly * PI);
    const sit = mj((t - (T.hit + 2.0)) / 1.3), lie = 1 - sit;
    const J0 = R.skel(STY.still, 0, { sink: lerp(0.55, 0.62, sit), sit: 0.18, lean: lerp(-0.2, -0.32, sit), feet: { l: [0.62, 0, 0], r: [0.7, 0, 0], wl: 1, wr: 1 },
      arms: { l: { wrist: [0.22, -0.12, -0.1], pole: [0, -1, 0.3], w: 1 }, r: { wrist: [0.1, -0.3, -0.22], pole: [0, -1, -0.4], w: sit } }, headPitch: -0.1 * sit, headYaw: 0.3 * sit - 0.2 });
    // lying: tip the whole body back about the hips (pitch), and roll it onto its side while thrown
    const tip = lerp(-1.25, 0, sit) * (fly >= 1 ? 1 : fly), side = (1 - clamp((t - (T.hit + 1.2)) / 0.8)) * 1.1 * Math.sin(fly * PI * 0.5);
    const J = {};
    const c = Math.cos(tip), s = Math.sin(tip), cr = Math.cos(side), sr = Math.sin(side), pel = J0.pel;
    for (const k of Object.keys(J0)) {
      const v = J0[k]; if (!Array.isArray(v) || v.length !== 3) { J[k] = v; continue; }
      let f = v[0] - pel[0], u2 = v[1] - pel[1], l = v[2] - pel[2];
      const f1 = f * c - u2 * s, u1 = f * s + u2 * c; f = f1; u2 = u1;      // tip back (feet forward, head down)
      const u3 = u2 * cr - l * sr, l3 = u2 * sr + l * cr; u2 = u3; l = l3;     // over onto a side
      J[k] = [pel[0] + f, pel[1] + u2 * (1 - 0.0) + (lie > 0.5 ? -pel[1] * 0.6 * lie * (fly >= 1 ? 1 : 0) : 0), pel[2] + l];
    }
    const hRider = -PI / 2 - 0.5;                        // he ends facing back towards the car, at an angle to you
    return { tr: { x, z, y: yUp, h: hRider, tg: 0 }, J, close: lie > 0.5 ? 0.6 : 0.2, op: sit > 0.5 ? 0.15 * (1 + Math.sin(t * 3)) : 0 };
  }
  // the season's thief: in the kiosk's window, small and soft, with a paper cup; gone from the film after the opening
  function thiefItem(g, cam, t, st, items) {          // behind the kiosk's glass, at the counter, sipping from a paper cup; only in the opening
    void items; if (t > T.hit + 0.3) return;
    st.kioskFn = (x, cm) => {
      const tr = { x: -6.3, z: 13.4, h: PI - 0.25 + 0.1 * Math.sin(t * 0.7), tg: 0 }, sip = win(t, 0.6, 0.9, 1.6, 1.9);
      R.figure(x, cm, { S: STY.still, look: LOOK.thief, track: () => tr }, t, { pose: { headPitch: -0.1 * sip, arms: { r: { wrist: [0.18, 0.18 + 0.22 * sip, -0.06], pole: [0, -1, -0.6], w: 1 } } }, hold: { r: cupHold }, handPose: { r: 'grip' }, face: { lid: 0.3, look: [0.1, 0] }, near: 1, rim: 0.2 });
      x.fillStyle = 'rgba(255,226,180,0.18)'; x.fillRect(0, 0, W, H);     // softened by the glass and the shop's warm light
    };
  }
  function cupHold(x, el, wr) {                       // a plain paper cup in his hand
    const u = wr[2], ang = Math.atan2(wr[1] - el[1], wr[0] - el[0]), cx = wr[0] + Math.cos(ang) * 0.06 * u, cy = wr[1] + Math.sin(ang) * 0.06 * u;
    x.fillStyle = '#f1ece2'; x.beginPath(); x.moveTo(cx - 0.035 * u, cy - 0.06 * u); x.lineTo(cx + 0.035 * u, cy - 0.06 * u); x.lineTo(cx + 0.027 * u, cy + 0.05 * u); x.lineTo(cx - 0.027 * u, cy + 0.05 * u); x.closePath(); x.fill();
    x.fillStyle = '#a8743f'; x.fillRect(cx - 0.032 * u, cy - 0.02 * u, 0.064 * u, 0.025 * u);
  }

  // the driver's hands: on the wheel at ten to two (the seat she's in, after the swap)
  function wheelArms(who, arc) {
    if (arc > 0.15) return { l: { wrist: [0.16, -0.26, 0.27], pole: [0, -1, 0.4], w: 1 }, r: { wrist: [0.3, -0.14, -0.3], pole: [0, -1, -0.4], w: 1 } };
    return { l: { wrist: [0.43, 0.08, 0.17], pole: [0, -1, 0.7], w: 1 }, r: { wrist: [0.43, 0.08, -0.17], pole: [0, -1, -0.7], w: 1 } };
  }
  // a figure drawn with an extra light on it: the police lights, a torch (over its own shading, inside its own shape)
  let FX = null;
  function lightFig(g, draw, tint) {
    if (!FX) { const c = document.createElement('canvas'); c.width = W; c.height = H; FX = { c, x: c.getContext('2d') }; }
    const x = FX.x; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.save(); draw(x); x.restore();
    if (tint) { x.save(); x.globalCompositeOperation = 'source-atop'; for (const t2 of tint) { x.fillStyle = t2; x.fillRect(0, 0, W, H); } x.restore(); }
    g.drawImage(FX.c, 0, 0);
  }
  const polTint = (t, k) => { const ph = Math.sin(t * 1.6 * TAU), bl = Math.max(0, ph) ** 2, rd = Math.max(0, -ph) ** 2; return k > 0.01 ? [`rgba(40,90,255,${(0.2 * k * bl).toFixed(3)})`, `rgba(255,40,50,${(0.18 * k * rd).toFixed(3)})`] : []; };
  function polWash(g, t, k) {                         // the light bar's colour on everything, from behind you
    if (k <= 0.01) return; const ph = Math.sin(t * 1.6 * TAU), bl = Math.max(0, ph) ** 2, rd = Math.max(0, -ph) ** 2;
    g.save(); g.globalCompositeOperation = 'lighter';
    let q = g.createLinearGradient(0, 0, W, 0); q.addColorStop(0, `rgba(30,70,255,${(0.16 * k * bl).toFixed(3)})`); q.addColorStop(1, 'rgba(30,70,255,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    q = g.createLinearGradient(W, 0, 0, 0); q.addColorStop(0, `rgba(255,30,40,${(0.14 * k * rd).toFixed(3)})`); q.addColorStop(1, 'rgba(255,30,40,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.restore();
  }
  // ------------------------------------------------------------------ her, out of the car: to the rider, kneeling, standing
  const DOOR_OUT = () => at(pose([CAR_END.x, 0, CAR_END.z], CAR_END.h), [0.3, 0, 1.3]);
  const KNEEL = { x: 1.52, z: 6.95 };                  // by the rider, on the car's side of him, facing him and you
  function herTrack(t) {
    const d0 = DOOR_OUT(), u = mj((t - T.out) / 1.15), x = lerp(d0[0], KNEEL.x, u), z = lerp(d0[2], KNEEL.z, u);
    const hRun = Math.atan2(KNEEL.x - d0[0], KNEEL.z - d0[2]), hK = 1.25;
    const h = u < 0.85 ? hRun : lerp(hRun, hK, mj((u - 0.85) / 0.15)), walk = Math.sin(clamp(u) * PI);
    const kn = mj((t - T.out - 1.0) / 0.45) * (1 - mj((t - T.stand) / 0.7));
    return { x, z, h, tg: (t - T.out) * 1.3, walk, kn };
  }
  function herFigure(g, cam, t, o = {}) {
    const tr = herTrack(t), lf = life(7, t, 0.8);
    const kn = tr.kn, pose = { walk: tr.walk * 0.9, sink: 0.42 * kn, sit: 0.12 * kn, lean: 0.12 * kn + lf.lean, feet: kn > 0.02 ? { l: [0.28, 0, 0], r: [-0.3, 0, 0], wl: kn, wr: kn } : undefined,
      headPitch: lf.headPitch + (o.headPitch ?? -0.25 * kn), headYaw: lf.headYaw + (o.headYaw || 0), headTilt: lf.headTilt,
      arms: kn > 0.05 && !o.armsFree ? { l: { wrist: [0.3, -0.34, 0.12], pole: [0, -1, 0.6], w: kn }, r: { wrist: [0.32, -0.36, -0.12], pole: [0, -1, -0.6], w: kn } } : o.arms };   // hands on her knees
    const Wk = { S: STY.her, look: LOOK.her, track: () => ({ x: tr.x, z: tr.z, h: o.h ?? tr.h, tg: tr.tg }) };
    const face = { close: blink(t, 2), look: o.look || [0, 0], wide: o.wide ?? 0.25, op: o.op || 0, pony: 0.25 + 0.2 * Math.sin(t * 3.1) * tr.walk, browY: o.browY || 0 };
    return R.figure(g, cam, Wk, t, { pose, face, near: 1, rim: 0.5 });
  }
  // him, on the far side: he gets out, rubs his shoulder, leans on the roof
  const HIM_OUT = () => at(pose([CAR_END.x, 0, CAR_END.z], CAR_END.h), [-0.05, 0, -1.25]);
  function himFigure(g, cam, t, o = {}) {
    const p = o.p || HIM_OUT(), rise = mj((t - T.he0) / 1.1), lf = life(3, t, 0.9), rub = 0.5 + 0.5 * Math.sin(t * 5.2);
    const h = o.h ?? Math.atan2(cam.x - p[0], cam.z - p[2]) + 0.25;
    const pose = { sink: 0.5 * (1 - rise), lean: 0.25 * (1 - rise) + 0.08 + lf.lean, headPitch: 0.12 + lf.headPitch, headYaw: lf.headYaw - 0.3, headTilt: 0.1 + lf.headTilt,
      arms: o.arms || { r: { wrist: [0.06 + 0.02 * rub, 0.1, 0.16], pole: [0, -1, -0.5], w: 1 }, l: { wrist: [0.25, 0.05, 0.42], pole: [0, -1, 0.6], w: 0.9 * rise } } };
    const Wk = { S: STY.still, look: LOOK.him, track: () => ({ x: p[0], z: p[2], h, tg: 0, y: o.y || 0 }) };
    return R.figure(g, cam, Wk, t, { pose: { ...pose, ...(o.pose || {}) }, face: { close: blink(t, 5) * 0.6 + 0.25, lid: 0.35, look: [0.05, -0.02] }, near: 1, rim: 0.4 });
  }

  // 2 · the step: out of the beam; the glare slides off the glass, and there she is at the wheel, her hands on it
  function shotStep(g, t) {
    const cam = camStep(t), st = stOf(t);
    const off = mj((t - T.step0) / (T.step1 - T.step0));
    st.cabin = cabinPeople(t, { u: 1, look: [0.06, 0], wide: 0.5, lid: 0 });
    world(g, cam, t, st, { glassK: 0.85 * (1 - off), people: (items) => { riderItem(g, cam, t, st, items); } });
    steam(g, cam, st, t, 1);
    glare(g, cam, st, 1);
  }
  // 3 · from where you stopped: her door opens and she runs to the rider; he gets out on the far side
  function shotWide(g, t) {
    const cam = camWide(t), st = stOf(t);
    st.cabin = cabinPeople(t, { u: 1 }, { skipHer: t > T.out + 0.05, skipHim: t > T.he0 });
    world(g, cam, t, st, { door: mj((t - T.out + 0.25) / 0.4), people: (items) => {
      riderItem(g, cam, t, st, items);
      const hp = herTrack(t), q = cam.toCam(hp.x, 1, hp.z); if (q[2] > 0.12) items.push({ d: q[2], fn: () => herFigure(g, cam, t, { op: speak(t, 's01') }) });
      const mp = HIM_OUT(), qm = cam.toCam(mp[0], 1, mp[2]); if (t > T.he0 && qm[2] > 0.12) items.push({ d: qm[2], fn: () => himFigure(g, cam, t) });
    } });
    steam(g, cam, st, t, 0.7);
    glare(g, cam, st, 0.6);
    polWash(g, t, clamp((t - T.pol) / 0.5) * 0.8);
  }
  // a mouth that moves while a line is said (the line's placed start and end, from timing.js when there is one)
  const LINE = Object.assign({ s01: [T.s01, T.s01 + 1.6], s02: [T.s02, T.s02 + 1.9] }, (window.TIMING && window.TIMING.lines) || {});
  function speak(t, id) { const L = LINE[id]; if (!L || t < L[0] || t > L[1]) return 0; return 0.12 + 0.3 * Math.abs(Math.sin((t - L[0]) * 11.5)) * (0.6 + 0.4 * Math.sin((t - L[0]) * 3.7)); }
  // 4 · the question: close on her face, looking up at you; him small and soft behind at the car; the police lights
  let BG = null;
  function blurLayer(g, px, draw) {
    if (!BG) { const c = document.createElement('canvas'); c.width = W; c.height = H; BG = { c, x: c.getContext('2d') }; }
    const x = BG.x; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.save(); draw(x); x.restore();
    g.save(); g.filter = `blur(${px}px)`; g.drawImage(BG.c, 0, 0); g.restore();
  }
  function camPick(t) {                              // you, standing by the rider, looking down at her; the car behind her, him beyond it
    const k = KNEEL, toYou = nrm([1.0, 0, -0.18]), c = [k.x + toYou[0] * 1.15, 1.58, k.z + toYou[2] * 1.15];
    const head = [k.x, 0.98, k.z], yaw = Math.atan2(head[0] - c[0], head[2] - c[2]) - 0.1, pitch = Math.atan2(head[1] - c[1], Math.hypot(head[0] - c[0], head[2] - c[2])) + 0.05;
    const push = 0.05 * mj((t - T.pol) / 4);
    return R.camera({ x: c[0] + toYou[0] * -push, y: c[1], z: c[2] + toYou[2] * -push, yaw: yaw + 0.004 * Math.sin(t * 1.3), pitch: pitch + 0.003 * Math.sin(t * 1.7), roll: 0.006 * Math.sin(t * 0.9), f: 1150 });
  }
  function shotPick(g, t) {
    const cam = camPick(t), st = stOf(t), pk = clamp((t - T.pol) / 0.5);
    st.torch = { o: [cam.x + 0.4, 1.3, cam.z - 0.9], d: nrm(sub([KNEEL.x, 0.9, KNEEL.z], [cam.x + 0.4, 1.3, cam.z - 0.9])), k: pk };
    st.cabin = () => {};
    blurLayer(g, 6, (x) => world(x, cam, t, st, { door: 1, people: (items) => {
      const mp = HIM_OUT(), qm = cam.toCam(mp[0], 1, mp[2]); if (qm[2] > 0.12) items.push({ d: qm[2], fn: () => himFigure(x, cam, t) });
      officerItem(x, cam, t, items, pk);
    } }));
    // her, sharp: down at the rider, then up at you when the officer asks
    const up = mj((t - T.o01 + 0.1) / 0.5);
    lightFig(g, (x) => herFigure(x, cam, t, { headPitch: lerp(-0.2, 0.22, up), headYaw: lerp(0.55, -0.1, up), look: [lerp(0.08, 0.02, up), lerp(-0.08, 0.06, up)], wide: 0.45 * up, browY: 0.04 * up }), polTint(t, pk));
    torchSpot(g, cam, [KNEEL.x, 1.0, KNEEL.z], pk);
    polWash(g, t, pk * 0.9);
    const tb = clamp((t - T.pol) / 0.12) * (1 - clamp((t - T.stand + 0.3) / 0.3));   // from the shot's start: it also keeps her knees down in the dark
    if (tb > 0.01) { const q = g.createLinearGradient(0, 1080, 0, 1920); q.addColorStop(0, 'rgba(4,6,10,0)'); q.addColorStop(0.2, `rgba(4,6,10,${(0.74 * tb).toFixed(3)})`); q.addColorStop(1, `rgba(4,6,10,${(0.9 * tb).toFixed(3)})`); g.fillStyle = q; g.fillRect(0, 1080, W, 840); }
  }
  // the officer: behind your left shoulder in the close, out of focus, his torch on her
  function officerItem(x, cam, t, items, k) {
    if (k <= 0.01) return;
    const fwd = [Math.sin(cam.yaw), 0, Math.cos(cam.yaw)], left = [-Math.cos(cam.yaw), 0, Math.sin(cam.yaw)];
    const p = [cam.x + fwd[0] * 0.7 + left[0] * 0.82, 0, cam.z + fwd[2] * 0.7 + left[2] * 0.82], h = Math.atan2(KNEEL.x - p[0], KNEEL.z - p[2]);
    const q = cam.toCam(p[0], 1.2, p[2]); if (q[2] < 0.12) return;
    items.push({ d: q[2], fn: () => R.figure(x, cam, { S: STY.officer, look: LOOK.officer, track: () => ({ x: p[0], z: p[2], h, tg: 0 }) }, t, { pose: { headPitch: -0.3, arms: { r: { wrist: [0.22, -0.32, -0.16], pole: [0, -1, -0.5], w: 1 } } }, handPose: { r: 'grip' }, face: { lid: 0.3 }, near: 1, rim: 0.4 }) });
  }
  // the proof's driver: a figure in the seat with no face of its own, pale and see-through: anyone at that wheel
  function ghostDriver(x, cm, t, P) {
    lightFig(x, (y) => { y.globalAlpha = 0.75; drawSeated(y, cm, t, 'ghost', { u: 0, car: { P }, lid: 0.3 }); }, ['rgba(176,198,236,0.88)']);
  }
  function torchSpot(g, cam, p, k) {
    const s = cam.P(...p); if (!s || k <= 0.01) return;
    g.save(); g.globalCompositeOperation = 'lighter'; const r = 0.55 * s[2], gr = g.createRadialGradient(s[0], s[1], 0, s[0], s[1], r);
    gr.addColorStop(0, `rgba(255,246,225,${(0.22 * k).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,246,225,0)'); g.fillStyle = gr; g.fillRect(s[0] - r, s[1] - r, 2 * r, 2 * r); g.restore();
  }
  // 5 · she stands: "It was me. I was driving."
  function shotStand(g, t) {
    const u = mj((t - T.stand) / 0.8), cam0 = camPick(t);
    const cam = R.camera({ x: cam0.x, y: cam0.y, z: cam0.z, yaw: cam0.yaw, pitch: lerp(cam0.pitch, 0.02, u), roll: cam0.roll, f: lerp(1150, 1050, u) });
    const st = stOf(t); st.cabin = () => {}; st.torch = { o: [cam.x + 0.4, 1.3, cam.z - 0.9], d: nrm(sub([KNEEL.x, 1.3, KNEEL.z], [cam.x + 0.4, 1.3, cam.z - 0.9])), k: 1 };
    blurLayer(g, 6, (x) => world(x, cam, t, st, { door: 1, people: (items) => {
      const mp = HIM_OUT(), qm = cam.toCam(mp[0], 1, mp[2]); if (qm[2] > 0.12) items.push({ d: qm[2], fn: () => himFigure(x, cam, t) });
    } }));
    lightFig(g, (x) => herFigure(x, cam, t, { headPitch: lerp(0.22, 0.02, u), headYaw: -0.12, look: [0.02, 0.02], wide: 0.2, op: speak(t, 's02'), armsFree: true }), polTint(t, 1));
    torchSpot(g, cam, [KNEEL.x, lerp(1.0, 1.5, u), KNEEL.z], 1);
    polWash(g, t, 0.9);
  }
  // 6 · the breath test: she blows; the meter reads 0.00
  function shotBreath(g, t) {
    const st = stOf(t); st.cabin = () => {};
    const k = KNEEL, face = [k.x, 1.58, k.z], cam = R.camera({ x: k.x + 0.78, y: 1.55, z: k.z - 0.42, yaw: Math.atan2(face[0] - k.x - 0.78, face[2] - k.z + 0.42) + 0.12, pitch: 0.0, roll: 0.004 * Math.sin(t), f: 1500 });
    blurLayer(g, 10, (x) => world(x, cam, t, st, { door: 1 }));
    const blow = win(t, T.br0 + 0.35, T.br0 + 0.5, T.beep - 0.05, T.beep + 0.15);
    let Fh = null; lightFig(g, (x) => { Fh = herFigure(x, cam, t, { h: Math.atan2(cam.x - k.x, cam.z - k.z) - 0.75, headPitch: 0.04, headYaw: 0.1, look: [0.1, 0.02], op: 0.1 * blow, armsFree: true }); }, polTint(t, 1));
    const mo = Fh && Fh.mouth ? Fh.mouth : { x: 520, y: 980 }, mx = lerp(1350, mo.x + 150, mj((t - T.br0) / 0.4)), my = mo.y + 6;
    g.save(); g.translate(mx, my); g.rotate(-0.1);
    g.fillStyle = '#e9e7e1'; g.beginPath(); g.roundRect(-150, -20, 120, 40, 12); g.fill();                    // the mouthpiece
    g.fillStyle = '#23262c'; g.beginPath(); g.roundRect(-40, -110, 300, 220, 42); g.fill();                     // the meter: no brand
    g.fillStyle = '#0d1a12'; g.beginPath(); g.roundRect(10, -70, 200, 100, 14); g.fill();
    g.font = '700 78px Mono'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (t > T.beep) { g.fillStyle = 'rgba(150,255,170,0.95)'; g.fillText('0.00', 110, -18); } else { g.fillStyle = 'rgba(150,255,170,0.45)'; g.fillText('-.--', 110, -18); }
    g.fillStyle = '#3a3e46'; g.beginPath(); g.arc(70, 70, 16, 0, TAU); g.fill();
    g.fillStyle = '#141519'; g.beginPath(); g.roundRect(120, 40, 200, 120, 50); g.fill(); g.fillStyle = '#1e2b44'; g.beginPath(); g.roundRect(250, 50, 300, 130, 30); g.fill();
    g.restore();
    polWash(g, t, 0.9);
  }
  // 7 · her face at the wheel, as you saw it; it slides back into the white glare
  const MEMO = new Map();
  function frameOf(id, draw) {                         // a whole frame of the film, made once (the same every time: a pure function of its time)
    if (MEMO.has(id)) return MEMO.get(id);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.save(); draw(x); x.restore(); MEMO.set(id, c); return c;
  }
  const SEEN = () => frameOf('seen', (x) => shotStep(x, T.out - 0.25));
  const WHITE = (k) => frameOf('white' + k, (x) => { shotPump(x, T.sw0 + 0.25 + k * 0.42); x.fillStyle = 'rgba(250,250,252,0.78)'; x.fillRect(0, 0, W, H); });
  function shotMemory(g, t) {
    const z = 1 + 0.05 * mj((t - T.n04) / 3), seen = SEEN();
    g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2); g.drawImage(seen, 0, 0); g.restore();
    const vg = g.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1100); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    const w = mj((t - T.gl0) / 0.9);                   // the glare comes back over it, from the lamps outward
    if (w > 0) { g.save(); g.globalAlpha = w; g.drawImage(WHITE(1), 0, 0); g.restore(); }
  }
  // 8 · the strip of frames: in, the hit, four white, her; her frame copies itself back over the white ones
  const THUMBS = () => [frameOf('in', (x) => shotPump(x, 1.2)), frameOf('hit', (x) => shotPump(x, T.hit - 0.08)), WHITE(0), WHITE(1), WHITE(2), WHITE(3), SEEN()];
  function shotStrip(g, t) {
    // behind the strip, the glare itself, dark and soft, so the frame is never an empty half
    g.save(); g.filter = 'blur(14px)'; g.drawImage(WHITE(1), 0, 0); g.restore(); g.fillStyle = 'rgba(5,7,11,0.78)'; g.fillRect(0, 0, W, H);
    const th = THUMBS(), fw = 360, fh = 640, gap = 24, n = th.length, total = n * (fw + gap) - gap;
    const c0 = T.strip0 + 1.6, zoom = 1 + 0.16 * mj((t - c0 + 0.2) / 1.4);
    const pan = lerp(60, 880 - total, mj((t - T.strip0) / (T.strip1 - T.strip0 - 1.0))), y0 = 640;
    g.save(); g.translate(W / 2, H / 2); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2);
    g.fillStyle = '#121418'; g.fillRect(pan - 34, y0 - 80, total + 68, fh + 160);
    for (let i = -2; i < (total + 68) / 48; i++) { g.fillStyle = '#05060a'; g.beginPath(); g.roundRect(pan - 20 + i * 48, y0 - 60, 26, 34, 5); g.fill(); g.beginPath(); g.roundRect(pan - 20 + i * 48, y0 + fh + 26, 26, 34, 5); g.fill(); }
    for (let i = 0; i < n; i++) {                       // then the copying, right to left: 5, 4, 3, 2
      const x = pan + i * (fw + gap);
      g.drawImage(th[i], 0, 0, W, H, x, y0, fw, fh);
      if (i >= 2 && i <= 5) {
        const k = mj((t - (c0 + (5 - i) * 0.34)) / 0.32);
        if (k > 0) { g.save(); g.globalAlpha = k; g.drawImage(th[6], 0, 0, W, H, x + (1 - k) * (fw + gap) * (6 - i), y0, fw, fh); g.restore(); }
      }
      g.strokeStyle = i === 6 ? 'rgba(255,90,60,0.9)' : 'rgba(255,255,255,0.14)'; g.lineWidth = i === 6 ? 5 : 2; g.strokeRect(x, y0, fw, fh);
    }
    g.restore();
  }
  // 9 · the officer writes her name; behind, he walks off past the pumps, towards you
  const WALK = [[0, -1.25, 6.3], [1.4, -2.35, 5.0], [5.6, -2.35, 0.9]];
  function shotWalk(g, t) {
    const tt = t - T.walk0, [px, pz] = key(tt, WALK), [qx, qz] = key(tt + 0.1, WALK), h = Math.atan2(qx - px, qz - pz);
    const [fx, fz] = key(tt - 0.35, WALK), cam = R.camera({ x: 1.2, y: 1.6, z: 0.6, yaw: Math.atan2(fx - 1.2, fz - 0.6) + 0.16, pitch: -0.07, roll: 0.004 * Math.sin(t), f: 1050 });   // you follow him with your eyes
    const st = stOf(t); st.cabin = () => {};
    world(g, cam, t, st, { door: 1, people: (items) => {
      const q = cam.toCam(px, 1, pz); if (q[2] > 0.12) items.push({ d: q[2], fn: () => {
        R.figure(g, cam, { S: STY.him, look: LOOK.him, track: () => ({ x: px, z: pz, h, tg: tt * 0.95 }) }, t, { pose: { headPitch: 0.1, arms: { r: { wrist: [0.06, 0.1, 0.16], pole: [0, -1, -0.5], w: 0.75 * (0.5 + 0.5 * Math.sin(tt * 1.3)) } } }, face: { lid: 0.4, look: [0, -0.05] }, near: 1, rim: 0.5 });
      } });
    } });
    polWash(g, t, 0.8);
    // the notebook and the pen, close, at the bottom of the frame
    g.save(); g.translate(250, 1390); g.scale(0.72, 0.72); g.rotate(-0.08);
    g.fillStyle = '#e9e4d6'; g.beginPath(); g.roundRect(-260, -170, 520, 360, 10); g.fill();
    g.strokeStyle = 'rgba(70,100,160,0.35)'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-230, -110 + i * 44); g.lineTo(230, -110 + i * 44); g.stroke(); }
    const wr = clamp((t - T.walk0 - 0.3) / 2.6); g.strokeStyle = '#1b2236'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= 60 * wr; i++) { const xx = -200 + i * 6, yy = -64 + 9 * Math.sin(i * 1.3) * Math.sin(i * 0.37); if (i === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy); } g.stroke();
    const ppx = -200 + 60 * wr * 6, ppy = -64; g.translate(ppx, ppy);
    g.fillStyle = '#1e2b44'; g.beginPath(); g.moveTo(40, 30); g.lineTo(360, 220); g.lineTo(420, 120); g.lineTo(110, -40); g.closePath(); g.fill();      // his sleeve
    g.fillStyle = '#b17f5f'; g.beginPath(); g.ellipse(60, 0, 62, 44, 0.55, 0, TAU); g.fill();                                                          // his hand
    g.strokeStyle = '#b17f5f'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(30, -20); g.lineTo(2, -8); g.stroke();
    g.strokeStyle = '#2a2e38'; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); g.lineTo(90, -70); g.stroke();                                         // the pen
    g.restore();
  }
  // 10 · the belt: a driver in the seat, the belt across this shoulder; then the same diagonal on his skin, in the same place
  const BELT_P = () => pose([CAR_END.x, 0, CAR_END.z], CAR_END.h);
  function camBelt(t) {
    const P0 = BELT_P(), eye = at(P0, [1.55, 1.62, 0.2]), look = at(P0, [-0.25, 1.0, 0.2]);
    return R.camera({ x: eye[0], y: eye[1], z: eye[2], yaw: Math.atan2(look[0] - eye[0], look[2] - eye[2]), pitch: Math.atan2(look[1] - eye[1], Math.hypot(look[0] - eye[0], look[2] - eye[2])), roll: 0, f: 1080 + 100 * mj((t - T.belt0) / 3) });
  }
  function beltPts(cam, P, sd) {
    const z = sd * WD.CAR.seatZ, a = at(P, [-0.42, 1.36, z + sd * 0.28]), b = at(P, [-0.28, 1.08, z + sd * 0.12]), c = at(P, [-0.18, 0.62, z - sd * 0.2]);
    return [cam.P(...a), cam.P(...b), cam.P(...c)];
  }
  function shotBelt(g, t) {
    const P0 = BELT_P(), cam = camBelt(t);
    const st = stOf(t); st.car = { ...carState(T.end), P: P0, hl: 0, lamps: [] }; st.canopy = 1.15; st.seatCol = '#58616f';
    const m = mj((t - T.mark0) / 0.7);
    if (m < 1) {
      st.cabin = (x, cm, P, items) => {
        const q = cm.toCam(...at(P, [-0.2, 1.1, 0.37])); items.push({ d: q[2] - 0.05, fn: () => {
          ghostDriver(x, cm, t, P);
          beltLine(x, cm, P, 1, clamp((t - T.belt0 - 0.4) / 0.9), 1);
          beltLine(x, cm, P, -1, clamp((t - T.belt0 - 1.4) / 0.9), 0.5);
        } });
      };
      world(g, cam, t, st, { glassK: 0, clear: 1, people: () => {} });
    }
    if (m > 0) { g.save(); g.globalAlpha = m; markShot(g, t); g.restore(); }
  }
  function beltLine(x, cam, P, sd, u, k) {             // a seat's shoulder belt: from the pillar by its door, across the shoulder, down to the buckle inboard
    if (u <= 0) return;
    const [pa, pb, pc] = beltPts(cam, P, sd); if (!pa || !pb || !pc) return;
    const L1 = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]), L2 = Math.hypot(pc[0] - pb[0], pc[1] - pb[1]), Lu = (L1 + L2) * u;
    x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
    const hot = sd > 0, cols = hot ? [[70, `rgba(255,110,60,${(0.22 * k).toFixed(3)})`], [30, `rgba(255,140,80,${(0.95 * k).toFixed(3)})`], [9, `rgba(255,236,214,${(0.95 * k).toFixed(3)})`]] : [[22, `rgba(150,170,205,${(0.5 * k).toFixed(3)})`], [8, `rgba(205,215,235,${(0.7 * k).toFixed(3)})`]];
    for (const [w, col] of cols) {
      x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(pa[0], pa[1]);
      if (Lu <= L1) x.lineTo(lerp(pa[0], pb[0], Lu / L1), lerp(pa[1], pb[1], Lu / L1)); else { x.lineTo(pb[0], pb[1]); const v = (Lu - L1) / L2; x.lineTo(lerp(pb[0], pc[0], v), lerp(pb[1], pc[1], v)); }
      x.stroke();
    }
    x.restore();
  }
  function markShot(g, t) {                           // him under the last light, towards you; his collar pulled aside: the same diagonal, red, on his skin, where the belt was
    const cam = R.camera({ x: -0.2, y: 1.55, z: -0.4, yaw: 0.02, pitch: -0.02, roll: 0, f: 1500 });
    const st = stOf(t); st.cabin = () => {}; st.car = { ...carState(T.end), hl: 0, lamps: [] };
    blurLayer(g, 8, (x) => world(x, cam, t, st, { door: 1 }));
    const [pa, pb, pc] = beltPts(camBelt(T.mark0), BELT_P(), 1);
    const p = [-0.2 + 0.02 * Math.sin(t), 0, 1.5 - 0.12 * mj((t - T.mark0) / 2.5)];
    if (!FX) { const c = document.createElement('canvas'); c.width = W; c.height = H; FX = { c, x: c.getContext('2d') }; }
    const x = FX.x; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    const F = R.figure(x, cam, { S: STY.still, look: LOOK.him, track: () => ({ x: p[0], z: p[2], h: PI + 0.06, tg: 0 }) }, t, { pose: { headPitch: 0.1, headYaw: 0.3, headTilt: -0.08 }, face: { lid: 0.45, look: [0.06, -0.04] }, near: 1, rim: 0.6 });
    if (!F || !pa || !pb || !pc) { g.drawImage(FX.c, 0, 0); return; }
    const P = F.P, col = [lerp(P.neck[0], P.shL[0], 0.55), lerp(P.neck[1], P.shL[1], 0.55) + 0.02 * P.shL[2]], dx = pb[0] - col[0], dy = pb[1] - col[1];
    g.drawImage(FX.c, dx, dy);                        // his collar's place lands where the belt crossed the shoulder
    const s = P.shL[2], ux = pa[0] - pb[0], uy = pa[1] - pb[1], ul = Math.hypot(ux, uy) || 1, vx = pc[0] - pb[0], vy = pc[1] - pb[1], vl = Math.hypot(vx, vy) || 1;
    const A = [pb[0] + ux / ul * 0.075 * s, pb[1] + uy / ul * 0.075 * s], B = [pb[0] + vx / vl * 0.06 * s, pb[1] + vy / vl * 0.06 * s];
    const nx = -(B[1] - A[1]), ny = B[0] - A[0], nl = Math.hypot(nx, ny) || 1, w = 0.05 * s, ox = nx / nl * w, oy = ny / nl * w;
    const slip = mj((t - T.mark0 - 0.1) / 0.5);
    g.save(); g.globalAlpha *= slip;
    g.fillStyle = LOOK.him.skin; g.beginPath(); g.moveTo(A[0] + ox, A[1] + oy); g.lineTo(B[0] + ox, B[1] + oy); g.lineTo(B[0] - ox, B[1] - oy); g.lineTo(A[0] - ox, A[1] - oy); g.closePath(); g.fill();
    g.strokeStyle = LOOK.him.shirt; g.lineWidth = Math.max(3, 0.02 * s); g.beginPath(); g.moveTo(A[0] - ox, A[1] - oy); g.lineTo(B[0] - ox, B[1] - oy); g.stroke();   // the pulled collar's edge
    g.lineCap = 'round'; g.strokeStyle = 'rgba(214,50,40,0.35)'; g.lineWidth = Math.max(8, 0.05 * s); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke();
    g.strokeStyle = 'rgba(200,40,34,0.9)'; g.lineWidth = Math.max(4, 0.024 * s); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke();
    g.restore();
  }
  // 11 · the glare again, slowed and thinned: the swap; then full speed, white, in a blink
  function shotReplay(g, t) {
    const snap = t >= T.snap, c0 = camPump(5.2), push = snap ? 0 : mj((t - T.rp0) / 0.8), wc = at(carState(5.2).P, [0.55, 1.18, 0]);   // pushed in on the windscreen
    const wy = Math.atan2(wc[0] - c0.x, wc[2] - c0.z), wp = Math.atan2(wc[1] - c0.y, Math.hypot(wc[0] - c0.x, wc[2] - c0.z)) - 0.02;
    const cam = R.camera({ x: c0.x, y: c0.y, z: c0.z, yaw: lerp(c0.yaw, wy, push), pitch: lerp(c0.pitch, wp, push), roll: c0.roll, f: lerp(1250, 2300, push) }), st = stOf(5.2);
    const slow = { a: T.rp0 + 0.6, b: T.snap - 0.5 }, u = snap ? clamp((t - T.snap - 0.15) / 0.8) : swapU(t, slow);
    st.car = carState(5.2);
    st.cabin = cabinPeople(t, { u, lid: 0.2 });
    const k = snap ? 1 : 0.35;
    world(g, cam, t, st, { glassK: snap ? 0.85 : 0.22, people: (items) => riderItem(g, cam, 6.8, st, items) });
    if (!snap) canRoll(g, cam, st, u);
    glare(g, cam, st, k);
    if (snap) swapShapes(g, cam, st, t, u, 1);
    steam(g, cam, st, t, 0.8);
    if (!snap) { g.fillStyle = 'rgba(10,14,24,0.12)'; g.fillRect(0, 0, W, H); }
  }
  function canRoll(g, cam, st, u) {                    // an empty can on the dash rolls as he climbs over: his
    const P = st.car.P, z = lerp(0.42, -0.1, mj(u)), p = at(P, [0.84, 0.95, z]), s = cam.P(...p); if (!s) return;
    const r = 0.035 * s[2], l = 0.12 * s[2], a = u * 9;
    g.save(); g.translate(s[0], s[1]); g.rotate(0.05);
    g.fillStyle = '#c9ced6'; g.beginPath(); g.roundRect(-l / 2, -r, l, 2 * r, r * 0.4); g.fill();
    g.fillStyle = '#b4453a'; g.fillRect(-l * 0.2 + Math.sin(a) * l * 0.1, -r, l * 0.35, 2 * r);
    g.restore();
  }

  // ------------------------------------------------------------------ the film
  const SHOTS = [
    { a: 0, draw: shotPump },
    { a: T.step0, draw: shotStep },
    { a: T.out, draw: shotWide },
    { a: T.pol, draw: shotPick },
    { a: T.stand, draw: shotStand },
    { a: T.br0, draw: shotBreath },
    { a: T.n04 - 0.1, draw: shotMemory },
    { a: T.strip0, draw: shotStrip },
    { a: T.walk0, draw: shotWalk },
    { a: T.belt0, draw: shotBelt },
    { a: T.rp0, draw: shotReplay },
  ];
  const shotAt = (t) => { let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].a) k = i; return SHOTS[k]; };
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S0) {
      S0.g = canvas(root);
      S0.t1 = U.line(root, 'WHO WAS', { x: 92, y: 300, size: 150 });
      S0.t2 = U.line(root, 'DRIVING?', { x: 88, y: 438, size: 220 });
      S0.q1 = U.line(root, 'WHO WAS', { x: 92, y: 1196, size: 120 });
      S0.q2 = U.line(root, 'DRIVING?', { x: 88, y: 1306, size: 180 });
      // the key words, for those watching with the sound off
      S0.k1 = U.line(root, '4 SECONDS', { x: 92, y: 300, size: 150 });
      S0.k2 = U.line(root, 'TOO LATE', { x: 88, y: 438, size: 190, color: 'var(--accent)' });
      S0.k3 = U.line(root, "DRIVER'S BELT", { x: 372, y: 300, size: 110 });
      S0.k6 = U.line(root, '“IT WAS ME.”', { x: 92, y: 300, size: 150 });
      S0.k7 = U.line(root, 'THE NEXT FACE', { x: 92, y: 300, size: 132, color: 'var(--accent)' });
      S0.k8 = U.line(root, "HE'D BEEN DRINKING", { x: 92, y: 1310, size: 112 });
      S0.k4 = U.line(root, 'HIS SHOULDER', { x: 92, y: 300, size: 132, color: 'var(--accent)' });
      S0.k5 = U.line(root, 'THEY SWAPPED', { x: 92, y: 1310, size: 150 });
      for (const L of [S0.t1, S0.t2, S0.q1, S0.q2, S0.k1, S0.k2, S0.k3, S0.k4, S0.k5, S0.k6, S0.k7, S0.k8]) L.el.style.textShadow = '0 3px 14px rgba(4,6,10,0.85), 0 0 4px rgba(4,6,10,0.8)';
    },
    run(t, b, S0) {
      const g = S0.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
      g.save();
      g.fillStyle = '#06080c'; g.fillRect(0, 0, W, H);
      shotAt(t).draw(g, t);
      g.restore();
      U.rise(t, S0.t1, [-0.4, -0.35], T.hit - 0.25);
      U.rise(t, S0.t2, [-0.4, -0.35], T.hit - 0.22);
      U.rise(t, S0.q1, [T.o01 - 0.06, T.o01], T.stand - 0.1);              // with the officer's question, not after it
      U.rise(t, S0.q2, [T.o01 + 0.12, T.o01 + 0.18], T.stand - 0.08);
      { const NV = 1e9;                               // a title with no time yet is never shown
        const w4 = T.w_four ?? NV, wl = T.w_late ?? NV, wb = T.w_belt ?? NV, wh = T.w_his ?? NV, ws = T.w_swapped ?? NV, wn = T.w_next ?? NV, s2 = (T.lines && T.lines.s02) ? T.lines.s02[0] : NV, n8 = (T.lines && T.lines.n08) ? T.lines.n08[0] : NV;
        const out = (tin, o) => (tin < NV ? o : null);   // a title that isn't cued has no exit either (an exit before its entry would show it)
        U.rise(t, S0.k1, [w4 - 0.06, w4 + 0.08], out(w4, T.strip0 - 0.12));
        U.rise(t, S0.k2, [wl - 0.3, wl - 0.06], out(wl, T.strip0 - 0.1));
        U.rise(t, S0.k3, [wb - 0.3, wb - 0.06], out(wb, T.mark0 - 0.05));
        U.rise(t, S0.k4, [wh < NV ? T.mark0 : NV, wh - 0.06], out(wh, T.rp0 - 0.12));
        U.rise(t, S0.k5, [ws - 0.3, ws - 0.06], out(ws, T.snap - 0.06));
        U.rise(t, S0.k6, [s2 - 0.05, s2 + 0.25, s2 + 0.45], out(s2, T.br0 - 0.1));   // her quote
        U.rise(t, S0.k7, [wn - 0.06, wn + 0.1, wn + 0.25], out(wn, T.strip1 - 0.1));
        U.rise(t, S0.k8, [n8 - 0.05, n8 + 0.12, n8 + 0.3], out(n8, ws - 0.38));
      }
    },
  });

  U.endcard();
  U.grain(0.05);
  C.start();
  window.DEBUG = { T, carState };
})();
