// world.js (reel 73): the places and the car, drawn in true perspective with the pen of film/light.js, so one call
// paints the daylight colours, the 589-nm reflectances and the light falling on each shape. World units are metres:
// X right, Y up, Z away from the camera.
(() => {
  const C = window.C, { clamp, lerp } = C, LT = window.LIGHT, M = LT.mat;
  const TAU = Math.PI * 2;

  // ------------------------------------------------------------------ the camera
  // a pinhole camera at (x0, h, z0) looking down +Z; screen = (vx + f·(X − x0)/z, hy + f·(h − Y)/z)
  function camera(o) {
    const c = { vx: o.vx ?? 400, hy: o.hy ?? 700, f: o.f ?? 950, h: o.h ?? 1.6, x0: o.x0 ?? 0, z0: o.z0 ?? 0 };
    c.p = (X, Y, Z) => { const z = Math.max(0.05, Z - c.z0); return [c.vx + c.f * (X - c.x0) / z, c.hy + c.f * (c.h - Y) / z]; };
    c.s = (Z) => c.f / Math.max(0.05, Z - c.z0);            // px per metre at depth Z
    return c;
  }
  function quad(pen, cam, pts) { pen.beginPath(); pts.forEach(([X, Y, Z], i) => { const [x, y] = cam.p(X, Y, Z); i ? pen.lineTo(x, y) : pen.moveTo(x, y); }); pen.closePath(); }

  // ------------------------------------------------------------------ light falling on the world
  // the street lamps: low-pressure sodium heads; the ATM: white light from its glass front; both fall off with distance
  // (a lamp's pool: I0·h³/(h²+d²)^1.5 on the ground, the cosine law for a lamp at height h)
  // light levels for a pool: a geometric series fine enough to read as a smooth falloff
  const levels = (lo, hi, n = 64) => Array.from({ length: n }, (_, i) => lo * Math.pow(hi / lo, i / (n - 1)));
  // the light point lamps put on the ground plane (y = 0): E = I0·h³/(h²+d²)^1.5 (the cosine law, normalised so the
  // ground right under the lamp gets I0), drawn as projected rings, one per level, the brightest last ('lighten')
  function groundLight(cam, lamps, o = {}) {
    const base = o.base ?? 0.04;
    return (g) => {
      g.fillStyle = LT.lightGrey(base); g.fillRect(-2000, -2000, 6000, 6000);
      g.globalCompositeOperation = 'lighten';
      for (const L of lamps) {
        const h = Math.max(0.6, L.Y), I0 = L.I ?? 1.6;
        for (const lev of levels(o.lo ?? 0.03, I0 * 0.999)) {
          const d = h * Math.sqrt(Math.pow(I0 / lev, 2 / 3) - 1);
          g.beginPath();
          for (let i = 0; i <= 56; i++) { const a = (i / 56) * TAU, X = L.X + d * Math.cos(a), Z = Math.max(cam.z0 + 0.25, L.Z + d * Math.sin(a)); const [x, y] = cam.p(X, 0, Z); i ? g.lineTo(x, y) : g.moveTo(x, y); }
          g.closePath(); g.fillStyle = LT.lightGrey(lev); g.fill();
        }
      }
      g.globalCompositeOperation = 'source-over';
    };
  }
  // on a wall (the plane X = Xw): E = I0·h²·dx/(dx²+dy²+dz²)^1.5, rings round the wall point nearest the lamp
  function wallLight(cam, lamps, Xw, o = {}) {
    const base = o.base ?? 0.03, k = o.k ?? 1;
    return (g) => {
      g.fillStyle = LT.lightGrey(base); g.fillRect(-2000, -2000, 6000, 6000);
      g.globalCompositeOperation = 'lighten';
      for (const L of lamps) {
        const dx = Math.max(0.4, Math.abs(Xw - L.X)), h = Math.max(0.6, L.Y), I0 = (L.I ?? 1.6) * k, peak = I0 * h * h / (dx * dx);
        for (const lev of levels(o.lo ?? 0.03, Math.min(1.9, peak) * 0.999)) {
          const r2 = Math.pow(I0 * h * h * dx / lev, 2 / 3) - dx * dx;
          if (r2 <= 0) continue;
          const r = Math.sqrt(r2);
          g.beginPath();
          for (let i = 0; i <= 44; i++) { const a = (i / 44) * TAU, Z = Math.max(cam.z0 + 0.25, L.Z + r * Math.cos(a)), Y = L.Y + r * Math.sin(a); const [x, y] = cam.p(Xw, Y, Z); i ? g.lineTo(x, y) : g.moveTo(x, y); }
          g.closePath(); g.fillStyle = LT.lightGrey(lev); g.fill();
        }
      }
      g.globalCompositeOperation = 'source-over';
    };
  }
  // the light at a point from point lamps (for things drawn with one light value: cars, people, signs)
  function lightAt(lamps, X, Y, Z) {
    let a = 0;
    for (const L of lamps) { const h = Math.max(0.6, L.Y), d2 = (X - L.X) ** 2 + (Z - L.Z) ** 2 + Math.max(0, Y) * 0; a += (L.I ?? 1.6) * Math.pow(h * h / (h * h + d2), 1.5); }
    return a;
  }

  // ------------------------------------------------------------------ materials (daylight colour; n = reflectance at 589 nm)
  const MAT = {
    asphalt: M('#3d3f42'), pave: M('#8d877c'), paveDark: M('#77716a'), kerb: M('#a19c93'),
    paint: M('#ebe8df'), wallA: M('#b98e68'), wallB: M('#c9bba2'), wallC: M('#8f6f58'), wallD: M('#a7a193'), wallE: M('#7f8a86'),
    shutter: M('#76838a'), shutterLine: M('#566168'), window: M('#252b31'), sill: M('#e3dccd'),
    pole: M('#5a5e61'), lampHead: M('#47494c'),
    stopRed: M('#bc0e2b', 0.09), stopWhite: M('#f4f1ea'),
    atmGlass: M('#a8bfcc'), atmFrame: M('#c9ced2'), atmBlue: M('#1f5fa8'), atmMachine: M('#d5dade'), atmScreen: M('#1b2a3a'),
    tree: M('#2e5a33'), trunk: M('#5b4632'),
    shelter: M('#3d454b'), shelterRoof: M('#556068'),
    shadow: M('#0a0b0c', 0.005), tyre: M('#17181a', 0.01), rim: M('#8c9093'), glass: M('#1b2127', 0.03), glassHi: M('#56616b', 0.12),
    bumper: M('#1f2123', 0.015), plate: M('#eeeae2'), plateInk: M('#2a2a2a'), tailGlass: M('#6a1014', 0.03), tag: M('#f3efe6'), tagInk: M('#1d1d1f'),
  };
  // the four cars: one model, four paints that reflect the same 9 % at 589 nm (docs/research.md)
  const PAINT = { grey: M('#545557', 0.09), red: M('#b61419', 0.09), brown: M('#694222', 0.09), blue: M('#366bb1', 0.09) };
  const shade = (m, k) => { const d = m.d.map((v) => v * k), n = m.n * k; return { day: LT.hex(...d), n, lamp: LT.hex(n, n, n), d }; };

  // ------------------------------------------------------------------ the car, from behind (a plain hatchback of our own)
  // (X, Z) = the middle of its rear bumper on the ground. Drawn flat-on to the camera at that depth; o.side (-1..1) shows
  // a sliver of its side when it's off the camera's axis. 1.70 m wide, 1.50 m tall. Its light comes from pen.light.
  function carRear(pen, cam, X, Z, paint, o = {}) {
    const s = cam.s(Z), [x, y] = cam.p(X, 0, Z), w = 1.70 * s;
    const side = o.side ?? 0;
    pen.save(); pen.translate(x, y); if (o.rot) pen.rotate(o.rot);
    pen.beginPath(); pen.ellipse(0, -0.02 * s, w * 0.6, 0.15 * s, 0, 0, TAU); pen.fill(MAT.shadow);
    if (Math.abs(side) > 0.01) {
      const sx = side * 0.42 * s, sg = Math.sign(side);
      pen.beginPath(); pen.moveTo(sg * w / 2, -0.30 * s); pen.lineTo(sg * w / 2 + sx, -0.34 * s); pen.lineTo(sg * w / 2 + sx * 0.8, -1.28 * s); pen.lineTo(sg * (w / 2 - 0.12 * s), -1.42 * s); pen.closePath();
      pen.fill(shade(paint, 0.55));
    }
    for (const sx of [-1, 1]) { pen.beginPath(); pen.roundRect(sx * w * 0.37 - 0.13 * s, -0.36 * s, 0.26 * s, 0.36 * s, 0.05 * s); pen.fill(MAT.tyre); }
    const body = () => {
      pen.beginPath();
      pen.moveTo(-w / 2, -0.30 * s); pen.lineTo(-w / 2, -0.86 * s);
      pen.quadraticCurveTo(-w / 2, -0.97 * s, -w * 0.47, -1.01 * s);
      pen.lineTo(-w * 0.40, -1.42 * s); pen.quadraticCurveTo(-w * 0.38, -1.50 * s, -w * 0.30, -1.50 * s);
      pen.lineTo(w * 0.30, -1.50 * s); pen.quadraticCurveTo(w * 0.38, -1.50 * s, w * 0.40, -1.42 * s);
      pen.lineTo(w * 0.47, -1.01 * s); pen.quadraticCurveTo(w / 2, -0.97 * s, w / 2, -0.86 * s);
      pen.lineTo(w / 2, -0.30 * s); pen.closePath();
    };
    body(); pen.fill(paint);
    // one flat step of shade on the lower body
    pen.save(); body(); pen.clip(); pen.beginPath(); pen.rect(-w, -0.62 * s, 2 * w, 0.34 * s); pen.fill(shade(paint, 0.78)); pen.restore();
    // rear window and its reflection band
    pen.beginPath(); pen.moveTo(-w * 0.40, -1.06 * s); pen.lineTo(-w * 0.35, -1.40 * s); pen.lineTo(w * 0.35, -1.40 * s); pen.lineTo(w * 0.40, -1.06 * s); pen.closePath(); pen.fill(MAT.glass);
    pen.beginPath(); pen.moveTo(-w * 0.20, -1.40 * s); pen.lineTo(-w * 0.09, -1.40 * s); pen.lineTo(-w * 0.17, -1.06 * s); pen.lineTo(-w * 0.29, -1.06 * s); pen.closePath(); pen.fill(MAT.glassHi);
    if (o.tag != null) {
      pen.beginPath(); pen.roundRect(-0.16 * s, -1.36 * s, 0.32 * s, 0.25 * s, 0.03 * s); pen.fill(MAT.tag);
      pen.text(String(o.tag), 0, -1.235 * s, `700 ${Math.round(0.21 * s)}px Bahn`, MAT.tagInk);
    }
    pen.beginPath(); pen.roundRect(-w / 2 - 0.02 * s, -0.48 * s, w + 0.04 * s, 0.20 * s, 0.06 * s); pen.fill(MAT.bumper);
    pen.beginPath(); pen.roundRect(-0.26 * s, -0.68 * s, 0.52 * s, 0.13 * s, 0.015 * s); pen.fill(MAT.plate);
    for (const k of [-1, 0, 1]) { pen.beginPath(); pen.rect(k * 0.13 * s - 0.04 * s, -0.63 * s, 0.08 * s, 0.03 * s); pen.fill(MAT.plateInk); }
    for (const sx of [-1, 1]) { pen.beginPath(); pen.roundRect(sx * w * 0.43 - 0.12 * s, -0.98 * s, 0.24 * s, 0.17 * s, 0.03 * s); pen.fill(MAT.tailGlass); }
    pen.restore();
    return { x, y, w, s, tails: [-1, 1].map((sx) => [x + sx * w * 0.43, y - 0.895 * s]) };
  }


  // ------------------------------------------------------------------ the morning street: four cars parked nose-in along a garden
  // wall, seen from the street (their backs to you), houses behind the wall, one street lamp in the middle over the row.
  // light: { W, A } for the world, or functions; o.k (0 day, 1 night) is the caller's business. Returns the cars' screen boxes.
  const ROW = { Z: 9.8, X: [-3.225, -1.075, 1.075, 3.225], wallZ: 13.4, lamp: { X: 0, Y: 5.6, Z: 10.4, pole: 13.7, I: 1.7 } };
  const MAT2 = {
    street: M('#5b5d60'), paving: M('#b7ad9c'), wall: M('#e4d8c0'), wallTop: M('#c9b99b'), gate: M('#3f6c64'),
    houseA: M('#e8c98f'), houseB: M('#cfe0d8'), houseC: M('#f0d6cf'), roof: M('#a6553c'), win: M('#33505e'), winFrame: M('#f3ede1'),
    balcony: M('#d6cbb6'), leaf: M('#4f8a3f'), leafD: M('#3b6f31'), trunk: M('#6a4c35'), kerb: M('#c9c3b7'),
  };
  function streetRow(pen, cam, liEnv, carLight, paints, o = {}) {
    const Q = (pts, m, li = liEnv) => { quad(pen, cam, pts); pen.fill(m, li); };
    // houses behind the wall (far to near), their windows and balconies
    const HZ = o.houseZ ?? 15;
    const houses = [[-14, -5.0, 11.0, MAT2.houseA], [-4.8, 3.6, 9.6, MAT2.houseB], [3.8, 13, 10.6, MAT2.houseC]];
    for (const [x0, x1, h, m] of houses) {
      Q([[x0, 0, HZ], [x1, 0, HZ], [x1, h, HZ], [x0, h, HZ]], m);
      Q([[x0 - 0.3, h, HZ], [x1 + 0.3, h, HZ], [x1 + 0.3, h + 0.35, HZ], [x0 - 0.3, h + 0.35, HZ]], MAT2.roof);
      for (let x = x0 + 0.9; x < x1 - 1.4; x += 2.3) for (const y of [3.4, 5.9, 8.4]) if (y + 1.4 < h) {
        Q([[x - 0.08, y - 0.08, HZ], [x + 1.28, y - 0.08, HZ], [x + 1.28, y + 1.48, HZ], [x - 0.08, y + 1.48, HZ]], MAT2.winFrame);
        Q([[x, y, HZ], [x + 1.2, y, HZ], [x + 1.2, y + 1.4, HZ], [x, y + 1.4, HZ]], MAT2.win);
      }
    }
    // a tree each side, behind the wall
    for (const [tx, r] of [[-6.4, 2.9], [6.6, 3.1]]) {
      Q([[tx - 0.2, 0, 14.6], [tx + 0.2, 0, 14.6], [tx + 0.15, 3.4, 14.6], [tx - 0.15, 3.4, 14.6]], MAT2.trunk);
      const [cx, cy] = cam.p(tx, 4.9, 14.6), rr = r * cam.s(14.6);
      pen.beginPath(); pen.ellipse(cx, cy, rr, rr * 0.86, 0, 0, Math.PI * 2); pen.fill(MAT2.leafD, liEnv);
      pen.beginPath(); pen.ellipse(cx - rr * 0.18, cy - rr * 0.16, rr * 0.78, rr * 0.66, 0, 0, Math.PI * 2); pen.fill(MAT2.leaf, liEnv);
    }
    // the ground: the street, the kerb, the paving where the cars stand, the wall
    Q([[-30, 0, 0.5], [30, 0, 0.5], [30, 0, 8.6], [-30, 0, 8.6]], MAT2.street);
    Q([[-30, 0.02, 8.6], [30, 0.02, 8.6], [30, 0.02, 8.85], [-30, 0.02, 8.85]], MAT2.kerb);
    Q([[-30, 0, 8.85], [30, 0, 8.85], [30, 0, ROW.wallZ], [-30, 0, ROW.wallZ]], MAT2.paving);
    Q([[-30, 0, ROW.wallZ], [30, 0, ROW.wallZ], [30, 1.45, ROW.wallZ], [-30, 1.45, ROW.wallZ]], MAT2.wall);
    Q([[-30, 1.45, ROW.wallZ], [30, 1.45, ROW.wallZ], [30, 1.6, ROW.wallZ], [-30, 1.6, ROW.wallZ]], MAT2.wallTop);
    Q([[5.6, 0, ROW.wallZ], [6.9, 0, ROW.wallZ], [6.9, 1.4, ROW.wallZ], [5.6, 1.4, ROW.wallZ]], MAT2.gate);
    // the lamp post: behind the row, in the middle, its arm reaching out over the cars
    const L = ROW.lamp, [bx, by] = cam.p(L.X, 0, L.pole), [tx, ty] = cam.p(L.X, L.Y + 0.5, L.pole), [hx, hy] = cam.p(L.X, L.Y, L.Z), s = cam.s(L.pole);
    pen.beginPath(); pen.moveTo(bx - 0.08 * s, by); pen.lineTo(bx + 0.08 * s, by); pen.lineTo(tx + 0.05 * s, ty); pen.lineTo(tx - 0.05 * s, ty); pen.closePath(); pen.fill(MAT.pole, liEnv);
    pen.beginPath(); pen.moveTo(tx, ty); pen.quadraticCurveTo(tx, hy - 0.4 * cam.s(L.Z), hx, hy - 0.12 * cam.s(L.Z)); pen.lineWidth = Math.max(2, 0.09 * s); pen.lineCap = 'round'; pen.stroke(MAT.pole, liEnv);
    const sh = cam.s(L.Z);
    pen.beginPath(); pen.ellipse(hx, hy - 0.04 * sh, 0.6 * sh, 0.17 * sh, 0, Math.PI, Math.PI * 2); pen.closePath(); pen.fill(MAT.lampHead, liEnv);
    pen.beginPath(); pen.ellipse(hx, hy - 0.02 * sh, 0.46 * sh, 0.07 * sh, 0, 0, Math.PI * 2); pen.fill(MAT.lampHead, liEnv);
    // the four cars, each in its own light (carLight(i) → {W, A}), tagged 1..4
    const boxes = [];
    ROW.X.forEach((X, i) => { if (o.skip && o.skip.includes(i)) { boxes.push(null); return; } pen.under(carLight(i), () => { boxes.push(carRear(pen, cam, X, ROW.Z, paints[i], { tag: o.tags === false ? null : i + 1 })); }); });
    return { boxes, lampHead: [hx, hy, sh] };
  }


  // ------------------------------------------------------------------ the car side on (the same hatchback), driving to screen right
  // (x, y): the ground under its middle, s px per metre; o.wheel: wheel turn (radians); length 3.8 m, height 1.5 m.
  function carSide(pen, x, y, s, paint, o = {}) {
    const k = (v) => v * s;
    pen.save(); pen.translate(x, y); if (o.dir === -1) pen.scale(-1, 1);
    pen.beginPath(); pen.ellipse(0, -k(0.02), k(2.0), k(0.13), 0, 0, Math.PI * 2); pen.fill(MAT.shadow);
    const body = () => {
      pen.beginPath();
      pen.moveTo(-k(1.9), -k(0.32)); pen.lineTo(-k(1.92), -k(0.78)); pen.quadraticCurveTo(-k(1.9), -k(0.95), -k(1.7), -k(1.0));
      pen.lineTo(-k(1.45), -k(1.44)); pen.quadraticCurveTo(-k(1.35), -k(1.52), -k(1.15), -k(1.52));
      pen.lineTo(k(0.35), -k(1.5)); pen.quadraticCurveTo(k(0.55), -k(1.48), k(0.7), -k(1.36));
      pen.lineTo(k(1.25), -k(0.98)); pen.quadraticCurveTo(k(1.88), -k(0.9), k(1.9), -k(0.7));
      pen.lineTo(k(1.9), -k(0.32)); pen.closePath();
    };
    body(); pen.fill(paint);
    pen.save(); body(); pen.clip(); pen.beginPath(); pen.rect(-k(2.2), -k(0.6), k(4.4), k(0.3)); pen.fill(shade(paint, 0.78)); pen.restore();
    // windows: rear quarter, rear door, front door (one band of glass with two pillars)
    pen.beginPath(); pen.moveTo(-k(1.36), -k(1.02)); pen.lineTo(-k(1.18), -k(1.42)); pen.lineTo(k(0.32), -k(1.40)); pen.lineTo(k(0.62), -k(1.02)); pen.closePath(); pen.fill(MAT.glass);
    pen.beginPath(); pen.moveTo(-k(0.2), -k(1.42)); pen.lineTo(-k(0.12), -k(1.42)); pen.lineTo(-k(0.12), -k(1.02)); pen.lineTo(-k(0.2), -k(1.02)); pen.closePath(); pen.fill(shade(paint, 0.6));
    pen.beginPath(); pen.moveTo(-k(0.95), -k(1.40)); pen.lineTo(-k(0.85), -k(1.40)); pen.lineTo(-k(0.92), -k(1.02)); pen.lineTo(-k(1.02), -k(1.02)); pen.closePath(); pen.fill(shade(paint, 0.6));
    pen.beginPath(); pen.moveTo(-k(0.05), -k(1.39)); pen.lineTo(k(0.12), -k(1.39)); pen.lineTo(k(0.02), -k(1.04)); pen.lineTo(-k(0.15), -k(1.04)); pen.closePath(); pen.fill(MAT.glassHi);
    // door lines, handles, the lamps' glass (the glow is light, drawn by the scene)
    pen.beginPath(); pen.rect(-k(0.16), -k(1.0), k(0.03), k(0.62)); pen.fill(shade(paint, 0.62));
    pen.beginPath(); pen.rect(-k(1.0), -k(1.0), k(0.03), k(0.62)); pen.fill(shade(paint, 0.62));
    for (const hx of [-k(0.55), k(0.3)]) { pen.beginPath(); pen.roundRect(hx, -k(0.86), k(0.16), k(0.04), k(0.02)); pen.fill(shade(paint, 0.55)); }
    pen.beginPath(); pen.roundRect(k(1.74), -k(0.86), k(0.16), k(0.1), k(0.03)); pen.fill(MAT.plate);
    pen.beginPath(); pen.roundRect(-k(1.93), -k(0.9), k(0.08), k(0.16), k(0.03)); pen.fill(MAT.tailGlass);
    pen.beginPath(); pen.roundRect(-k(1.95), -k(0.44), k(3.9), k(0.14), k(0.05)); pen.fill(MAT.bumper);
    for (const wx of [-k(1.25), k(1.22)]) {
      pen.beginPath(); pen.arc(wx, -k(0.31), k(0.31), 0, Math.PI * 2); pen.fill(MAT.tyre);
      pen.beginPath(); pen.arc(wx, -k(0.31), k(0.18), 0, Math.PI * 2); pen.fill(MAT.rim);
      const a = o.wheel || 0;
      for (let i = 0; i < 5; i++) { const q = a + i * Math.PI * 2 / 5; pen.beginPath(); pen.moveTo(wx, -k(0.31)); pen.lineTo(wx + Math.cos(q) * k(0.16), -k(0.31) + Math.sin(q) * k(0.16)); pen.lineWidth = k(0.035); pen.stroke(shade(MAT.rim, 0.6)); }
    }
    pen.restore();
    return { tail: [x + (o.dir === -1 ? 1 : -1) * k(1.89), y - k(0.82)], head: [x + (o.dir === -1 ? -1 : 1) * k(1.82), y - k(0.81)] };
  }
  // a police jeep side on (white and blue, the word POLICE on its door), parked facing screen left
  const JEEP = { white: M('#eef0ee'), blue: M('#1f4f9a'), black: M('#1b1c1e', 0.012), glass: M('#22303a', 0.03) };
  function jeepSide(pen, x, y, s) {
    const k = (v) => v * s;
    pen.save(); pen.translate(x, y);
    pen.beginPath(); pen.ellipse(0, -k(0.02), k(2.1), k(0.13), 0, 0, Math.PI * 2); pen.fill(MAT.shadow);
    pen.beginPath(); pen.moveTo(-k(2.0), -k(0.4)); pen.lineTo(-k(2.0), -k(1.0)); pen.lineTo(-k(1.5), -k(1.05)); pen.lineTo(-k(1.25), -k(1.85)); pen.lineTo(k(1.9), -k(1.85)); pen.lineTo(k(1.95), -k(0.4)); pen.closePath(); pen.fill(JEEP.white);
    pen.beginPath(); pen.rect(-k(2.0), -k(0.95), k(3.95), k(0.16)); pen.fill(JEEP.blue);
    pen.beginPath(); pen.moveTo(-k(1.18), -k(1.78)); pen.lineTo(-k(0.2), -k(1.78)); pen.lineTo(-k(0.2), -k(1.12)); pen.lineTo(-k(1.42), -k(1.12)); pen.closePath(); pen.fill(JEEP.glass);
    pen.beginPath(); pen.rect(-k(0.05), -k(1.78), k(1.0), k(0.66)); pen.fill(JEEP.glass);
    pen.beginPath(); pen.rect(k(1.05), -k(1.78), k(0.75), k(0.66)); pen.fill(JEEP.glass);
    pen.text('POLICE', -k(0.6), -k(0.62), `700 ${Math.round(k(0.3))}px Bahn`, JEEP.blue);
    pen.beginPath(); pen.rect(-k(1.0), -k(2.0), k(0.7), k(0.15)); pen.fill(MAT.tailGlass);
    pen.beginPath(); pen.rect(-k(2.05), -k(0.48), k(4.05), k(0.12)); pen.fill(JEEP.black);
    for (const wx of [-k(1.3), k(1.3)]) { pen.beginPath(); pen.arc(wx, -k(0.38), k(0.38), 0, Math.PI * 2); pen.fill(MAT.tyre); pen.beginPath(); pen.arc(wx, -k(0.38), k(0.2), 0, Math.PI * 2); pen.fill(MAT.rim); }
    pen.restore();
  }

  window.WORLD = { camera, quad, lightAt, lampAt: lightAt, groundLight, wallLight, MAT, MAT2, PAINT, shade, carRear, ROW, streetRow, carSide, jeepSide, JEEP };
})();
