// platform.js: the CCTV clip. One sunny outdoor platform, drawn for any clip time tc (seconds; tc = 0 is the big man's
// step in). Real speed, the slowed replay (each frame held four times) and every freeze call the same function at frame
// times, so every slowed frame is a real-speed frame. The camera never moves inside the clip: zooms and splits are 2D
// views of this one picture.
(() => {
  const { clamp, lerp, mix, kf, hold, ease, rot, add, capsule, ell, poly, rrect, hex, person, head, hand, joints } = window.W86;
  const FPS = 30;
  const VP = { x: 395, y: 610 };               // where the edge and the rails meet
  const EN = { x: 120, y: 1920 };               // the edge's near end
  const E = (k) => ({ x: lerp(VP.x, EN.x, k), y: lerp(VP.y, EN.y, k) });
  const kOfY = (y) => (y - VP.y) / (EN.y - VP.y);
  const HN = 922;                               // a person's height at k = 1
  const hk = (k) => HN * k;
  const drop = (k) => 0.57 * hk(k);             // the platform's height above the track bed, on screen
  const K_MEN = kOfY(1150);                     // the two men stand at this depth
  const GROUND = 1150;

  // the colours: bright, flat, saturated (the look of reels 20 and 48)
  const COL = {
    skyT: '#3ea8ee', skyB: '#a6dcf8', plat: '#e7dcc7', tile: '#d5c8b0', yellow: '#ffcf2e', coping: '#f6f1e6', lip: '#9b9182',
    gravel: '#8b7865', gravelD: '#76644f', sleeper: '#6a5644', rail: '#c7ccd3', railD: '#7f858d',
    roof: '#e2553f', roofD: '#b8402f', pillar: '#f4f1ea', shade: 'rgba(60,70,110,0.16)',
  };
  const Y_ = { skin: '#cf9a70', top: '#17a39d', pants: '#2f3e5c', shoes: '#f4f4f4', hair: 'short', hairCol: '#1d1714', hoodie: true, sleeve: 'long' };
  const B_ = { skin: '#b98257', top: '#f8f6f1', pants: '#646c78', shoes: '#4f3524', hair: 'bald', hairCol: '#2a201a', beard: '#2a201a', collar: true, stain: true, sleeve: 'short', build: 1.28 };

  // ---------------------------------------------------------------- the clip's clock: who does what, when (tc seconds)
  const F = (n) => n / FPS;                     // frames → seconds
  // the young man (Y), facing left; the big man (B), facing right; the edge is on B's left
  const HY = 380, HB = 400;
  function poseY(tc) {
    const x = 690;
    const lean = kf(tc, [[-9, 0.04], [F(10), 0.04], [F(13), 0.12, 'o'], [F(20), 0.08], [F(40), 0.02], [F(60), 0.0]]);
    // arms: the argument (gestures, then down at his sides before the step), the reflex rise from f3, the shove f10–f13,
    // arms held out, then both hands to his head
    const sh = { x: x - 8, y: GROUND - 0.48 * HY - 0.3 * HY * 0.95 };
    const side = (dx, dy) => ({ x: sh.x + dx, y: sh.y + dy });
    const armsKeys = [
      [-9, { fx: -60, fy: 150, bx: 20, by: 205 }],
      [-3.4, { fx: -60, fy: 150, bx: 20, by: 205 }],
      [-3.1, { fx: -125, fy: 70, bx: 15, by: 200 }, 'o'],      // "what?": open hand out
      [-2.4, { fx: -118, fy: 78, bx: 15, by: 200 }],
      [-2.0, { fx: -30, fy: 120, bx: -15, by: 125 }, 'io'],    // both hands at his chest: "me?"
      [-1.3, { fx: -35, fy: 118, bx: -12, by: 122 }],
      [-0.9, { fx: -8, fy: 214, bx: 22, by: 212 }, 'io'],       // down at his sides
      [F(3), { fx: -8, fy: 214, bx: 22, by: 212 }],
      [F(8), { fx: -70, fy: 120, bx: -40, by: 128 }, 'o'],      // the reflex: hands come up between them (from f3)
      [F(10), { fx: -112, fy: 92, bx: -92, by: 100 }, 'io'],    // palms reach his chest
      [F(13), { fx: -172, fy: 86, bx: -150, by: 92 }, 'o'],     // the shove
      [F(20), { fx: -160, fy: 92, bx: -140, by: 98 }],
      [F(30), { fx: -120, fy: 112, bx: -100, by: 118 }],
      [F(44), { fx: -10, fy: -40, bx: 12, by: -36 }, 'io'],     // hands to his head
      [9, { fx: -10, fy: -40, bx: 12, by: -36 }],
    ];
    const A = kf(tc, armsKeys);
    // from the moment his palms meet the big man's chest (f10) until the man is gone, they follow that chest
    const Bj = joints(poseB(Math.min(tc, F(13))));
    const onChest = clamp((tc - F(8)) / F(2)) * (1 - clamp((tc - F(14)) / F(4)));
    const cf = { x: Bj.chest.x + 6, y: Bj.chest.y + 4 }, cb = { x: Bj.chest.x + 16, y: Bj.chest.y + 26 };
    if (onChest > 0) {
      const fT = side(A.fx, A.fy), bT = side(A.bx, A.by);
      A.fx = lerp(fT.x, cf.x, onChest) - sh.x; A.fy = lerp(fT.y, cf.y, onChest) - sh.y;
      A.bx = lerp(bT.x, cb.x, onChest) - sh.x; A.by = lerp(bT.y, cb.y, onChest) - sh.y;
    }
    const pose = hold(tc, [[-9, ['open', 'open']], [-3.3, ['open', 'open']], [-0.9, ['open', 'open']], [F(9), ['push', 'push']], [F(22), ['open', 'open']], [F(36), ['open', 'open']]]);
    // gaze: at him; a flick to the train from f6 (it reaches the train's light by f8); back to him; down at the track
    const gaze = kf(tc, [[-9, { x: -1, y: 0 }], [F(6), { x: -1, y: 0 }], [F(8), { x: -0.3, y: -1.0 }, 'o'], [F(13), { x: -0.3, y: -1.0 }], [F(16), { x: -1, y: 0.2 }, 'io'], [F(30), { x: -0.8, y: 0.7 }], [9, { x: -0.8, y: 0.7 }]]);
    const tilt = kf(tc, [[-9, 0], [F(6), 0], [F(8), -0.26, 'o'], [F(13), -0.22], [F(17), 0.04, 'io'], [F(34), 0.12], [9, 0.12]]);
    // shouting during the argument (mouth shapes stepped on syllables), then open in shock
    const talk = (t) => { const s = Math.floor((t + 9) * 7.3) % 5; return ['shout', 'open', 'shout', 'closed', 'open'][s]; };
    const mouth = tc < -2.3 && tc > -3.5 ? talk(tc) : tc < -1.1 && tc > -1.9 ? talk(tc) : tc >= F(16) ? (tc < F(26) ? 'open' : 'o') : tc >= -0.6 ? 'grim' : 'closed';
    const brows = tc >= F(16) ? 'shock' : 'angry';
    return {
      x, y: GROUND, h: HY, dir: -1, lean, ...Y_, armsFront: tc >= F(6) && tc < F(34),
      arms: { f: side(A.fx, A.fy), b: side(A.bx, A.by) }, hands: { f: pose[0], b: pose[1] },
      feet: { f: { x: x - 30, y: GROUND }, b: { x: x + 34, y: GROUND } },
      head: { gaze, tilt, mouth, brows },
    };
  }
  function poseB(tc) {
    // the step in (f0–f6), the shove lands at f10, two steps back (f11–f19), over the edge from f19, gone by f24
    const xb = kf(tc, [[-9, 455], [0, 455], [F(6), 530, 'o'], [F(10), 532], [F(14), 470, 'o'], [F(19), 372, 'io'], [F(22), 318, 'i']]);
    const lean = kf(tc, [[-9, 0.05], [-0.5, 0.06], [0, 0.04], [F(6), 0.3, 'o'], [F(10), 0.27], [F(13), -0.18, 'o'], [F(17), -0.32], [F(20), -0.62, 'i'], [F(24), -1.2, 'i']]);
    const sh = { x: xb + 10, y: GROUND - 0.48 * HB - 0.3 * HB * 0.95 };
    const side = (dx, dy) => ({ x: sh.x + dx, y: sh.y + dy });
    const A = kf(tc, [
      [-9, { fx: 40, fy: 210, bx: -20, by: 212 }],
      [-3.7, { fx: 40, fy: 210, bx: -20, by: 212 }],
      [-3.45, { fx: 160, fy: 40, bx: -20, by: 212 }, 'back'],   // a finger jabbed at him
      [-2.8, { fx: 150, fy: 46, bx: -20, by: 212 }],
      [-2.5, { fx: 60, fy: 190, bx: -18, by: 212 }, 'io'],
      [-1.7, { fx: 162, fy: 36, bx: -16, by: 210 }, 'back'],    // and again
      [-1.0, { fx: 150, fy: 44, bx: -16, by: 210 }],
      [-0.5, { fx: 70, fy: 170, bx: -16, by: 210 }, 'io'],
      [0, { fx: 45, fy: 195, bx: -18, by: 205 }],
      [F(5), { fx: 28, fy: 205, bx: -16, by: 207 }, 'io'],       // fists down by his hips as he squares up, chest out
      [F(11), { fx: 28, fy: 205, bx: -16, by: 207 }],
      [F(14), { fx: 10, fy: 60, bx: -70, by: 90 }, 'o'],         // shoved: his arms start up as he goes back
      [F(18), { fx: 20, fy: -80, bx: -60, by: -60 }, 'o'],       // and fly up
      [F(24), { fx: -20, fy: -150, bx: -110, by: -110 }],
    ]);
    const hp = hold(tc, [[-9, ['open', 'open']], [-3.5, ['point', 'open']], [-2.6, ['open', 'open']], [-1.75, ['point', 'open']], [-0.6, ['fist', 'fist']], [F(12), ['open', 'open']]]);
    const ff = kf(tc, [[-9, 488], [0, 488], [F(6), 565, 'o'], [F(12), 560], [F(16), 440, 'io'], [F(19), 330, 'io']]);
    const fb = kf(tc, [[-9, 425], [F(2), 425], [F(6), 470, 'io'], [F(11), 470], [F(15), 380, 'io'], [F(19), 300, 'io']]);
    const lift = (x0, t0, t1) => -Math.sin(Math.PI * clamp((tc - t0) / (t1 - t0))) * 28;
    const feet = {
      f: { x: ff, y: GROUND + lift(0, 0, F(6)) + lift(0, F(12), F(16)) },
      b: { x: fb, y: GROUND + lift(0, F(2), F(6)) + lift(0, F(11), F(15)) + (tc > F(19) ? (tc - F(19)) * 900 : 0) },
    };
    const talk = (t) => { const s = Math.floor((t + 9) * 6.9) % 4; return ['shout', 'open', 'shout', 'open'][s]; };
    const mouth = tc < -2.6 && tc > -3.6 ? talk(tc) : tc < -0.8 && tc > -1.9 ? talk(tc) : tc >= F(12) ? 'o' : tc > -0.3 ? 'grim' : 'closed';
    const brows = tc >= F(12) ? 'shock' : 'angry';
    const gaze = tc >= F(14) ? { x: -0.3, y: -1 } : { x: 1, y: 0 };
    // past f19 the whole body tips back over the edge and drops: a pivot about his heels, then a fall
    const fall = clamp((tc - F(19)) / F(6));
    return {
      x: xb, y: GROUND, h: HB, dir: 1, lean, ...B_, feet, hipY: -10 * fall,
      arms: { f: side(A.fx, A.fy), b: side(A.bx, A.by) }, hands: { f: hp[0], b: hp[1] },
      head: { gaze, tilt: tc >= F(12) ? -0.15 : 0.04, mouth, brows }, fall,
    };
  }
  // the train: k along the track (0 at the far end). It comes on, brakes after the fall, stops short of him.
  const trainK = (tc) => kf(tc, [[-9, 0.004], [-4, 0.012], [F(8), 0.046, 'lin'], [F(26), 0.085, 'lin'], [2.9, 0.205, 'o'], [99, 0.205]]);

  // ---------------------------------------------------------------- the set
  function sky(g) {
    const gr = g.createLinearGradient(0, 0, 0, 700); gr.addColorStop(0, COL.skyT); gr.addColorStop(1, COL.skyB);
    g.fillStyle = gr; g.fillRect(0, 0, 1080, 760);
    // a few soft clouds
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [x, y, s] of [[150, 250, 1], [820, 180, 1.3], [560, 330, 0.8], [980, 420, 0.7]]) {
      g.beginPath(); g.ellipse(x, y, 70 * s, 26 * s, 0, 0, Math.PI * 2); g.ellipse(x + 50 * s, y - 14 * s, 50 * s, 30 * s, 0, 0, Math.PI * 2); g.ellipse(x - 52 * s, y - 6 * s, 42 * s, 22 * s, 0, 0, Math.PI * 2); g.fill();
    }
    // the town beyond the station: a low skyline, so the frame-0 line sits on clear sky
    const bl = [[0, 548, 110, '#f5c84c'], [95, 572, 90, '#ef7b8c'], [175, 538, 120, '#5a8de0'], [282, 590, 70, '#43b7a5'],
      [520, 560, 120, '#f39a4a'], [628, 526, 96, '#5a8de0'], [716, 572, 110, '#f5c84c'], [818, 540, 92, '#43b7a5'], [902, 566, 120, '#ef7b8c'], [1010, 548, 90, '#5a8de0']];
    for (const [x, y, w, c] of bl) {
      g.fillStyle = c; g.fillRect(x, y, w, 700 - y);
      g.fillStyle = 'rgba(255,255,255,0.55)';
      for (let yy = y + 18; yy < 660; yy += 30) for (let xx = x + 14; xx < x + w - 14; xx += 26) g.fillRect(xx, yy, 12, 16);
    }
  }
  function beyond(g) {
    // beyond the far rail: a grass bank and a low fence, under the town
    g.fillStyle = '#7cc46b'; g.beginPath(); g.moveTo(-10, 690); g.lineTo(VP.x, 690); g.lineTo(VP.x, VP.y + 4); g.lineTo(-10, 1100); g.closePath(); g.fill();
    g.fillStyle = '#69b25a'; g.beginPath(); g.moveTo(-10, 760); g.lineTo(VP.x - 10, 694); g.lineTo(VP.x - 10, 700); g.lineTo(-10, 800); g.closePath(); g.fill();
    g.strokeStyle = '#f4f1ea'; g.lineWidth = 3;
    for (let i = 0; i < 9; i++) { const x = 12 + i * 42, y0 = 700 + (VP.x - x) * 0.05; g.beginPath(); g.moveTo(x, y0 + 6); g.lineTo(x, y0 + 26); g.stroke(); }
    g.beginPath(); g.moveTo(0, 714 + VP.x * 0.05); g.lineTo(VP.x - 20, 704); g.stroke();
  }
  function trackBed(g) {
    // the track bed: a lower plane, left of the edge. Points at depth k sit 'drop(k)' below the edge's own point.
    const P = (k, off) => { const e = E(k); return { x: e.x + off * hk(k), y: e.y + drop(k) }; };
    g.fillStyle = COL.gravel;
    g.beginPath(); g.moveTo(VP.x, VP.y); g.lineTo(-400, 2600); g.lineTo(EN.x + 200, 2600); g.closePath(); g.fill();
    g.beginPath();
    const near = 3.2;
    g.moveTo(P(0, 0).x, P(0, 0).y); for (let k = 0; k <= near; k += 0.05) { const p = P(k, -2.2); g.lineTo(p.x, p.y); }
    for (let k = near; k >= 0; k -= 0.05) { const p = P(k, 0.2); g.lineTo(p.x, p.y); } g.closePath(); g.fill();
    // sleepers, then the two rails
    for (let i = 0; i < 70; i++) {
      const k = 0.02 * Math.pow(1.075, i); if (k > 1.4) break;
      const a = P(k, -0.38), b = P(k, -1.5);
      g.strokeStyle = COL.sleeper; g.lineWidth = Math.max(1, 0.05 * hk(k)); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }
    for (const off of [-0.5, -1.36]) {
      g.beginPath(); for (let k = 0; k <= 1.4; k += 0.02) { const p = P(k, off); k ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
      g.strokeStyle = COL.railD; g.lineWidth = 6; g.stroke(); g.strokeStyle = COL.rail; g.lineWidth = 3; g.stroke();
    }
    // gravel speckle (fixed, seeded)
    const r = mulberry(86);
    for (let i = 0; i < 600; i++) {
      const k = 0.05 + r() * 1.2, off = -2.1 + r() * 2.1, p = P(k, off), s = 1 + hk(k) * 0.006;
      g.fillStyle = r() < 0.5 ? COL.gravelD : '#a08c78'; g.fillRect(p.x, p.y, s * 2, s * 1.3);
    }
  }
  function platformSurface(g, clip) {
    g.save();
    if (clip) { g.beginPath(); g.rect(clip.x, clip.y, clip.w, clip.h); g.clip(); }
    // the platform: everything right of the edge line, from the far end down to the frame's foot
    g.beginPath(); g.moveTo(VP.x, VP.y - 2); g.lineTo(1200, VP.y - 2); g.lineTo(1200, 2000); g.lineTo(lerp(VP.x, EN.x, 1.06), 2000); g.closePath();
    g.fillStyle = COL.plat; g.fill();
    // tiles: lines along the platform toward the far end, and across it
    g.strokeStyle = COL.tile; g.lineWidth = 2;
    for (let i = 1; i < 14; i++) { const off = i * 0.18; g.beginPath(); g.moveTo(VP.x + 6, VP.y); g.lineTo(E(1.06).x + off * HN, 2000); g.stroke(); }
    for (let i = 0; i < 60; i++) { const k = 0.03 * Math.pow(1.09, i); if (k > 1.06) break; const e = E(k); g.lineWidth = Math.max(1, 0.004 * hk(k)); g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(1200, e.y + (1200 - e.x) * 0.02); g.stroke(); }
    // the yellow line, then the coping along the edge
    g.beginPath();
    for (let k = 0; k <= 1.06; k += 0.02) { const e = E(k); const p = { x: e.x + 0.42 * hk(k), y: e.y }; k ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
    for (let k = 1.06; k >= 0; k -= 0.02) { const e = E(k); const p = { x: e.x + 0.48 * hk(k), y: e.y }; g.lineTo(p.x, p.y); }
    g.closePath(); g.fillStyle = COL.yellow; g.fill();
    g.beginPath();
    for (let k = 0; k <= 1.06; k += 0.02) { const e = E(k); k ? g.lineTo(e.x, e.y) : g.moveTo(e.x, e.y); }
    for (let k = 1.06; k >= 0; k -= 0.02) { const e = E(k); g.lineTo(e.x + 0.16 * hk(k), e.y); }
    g.closePath(); g.fillStyle = COL.coping; g.fill();
    g.beginPath(); for (let k = 0; k <= 1.06; k += 0.02) { const e = E(k); k ? g.lineTo(e.x, e.y) : g.moveTo(e.x, e.y); }
    g.strokeStyle = COL.lip; g.lineWidth = 3; g.stroke();
    // the canopy's shade over the far part of the platform
    g.fillStyle = COL.shade;
    g.beginPath(); g.moveTo(560, 640); g.lineTo(1200, 640); g.lineTo(1200, 900); g.lineTo(700, 880); g.closePath(); g.fill();
    g.restore();
  }
  function canopy(g) {
    // pillars and a red roof over the far end of the platform, on the right
    for (const [x, y0, y1, w] of [[640, 650, 860, 12], [820, 640, 880, 15], [1010, 630, 905, 18]]) {
      g.fillStyle = COL.pillar; g.fillRect(x - w / 2, y0, w, y1 - y0); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x + w / 4, y0, w / 4, y1 - y0);
    }
    g.beginPath(); g.moveTo(560, 640); g.lineTo(1200, 602); g.lineTo(1200, 650); g.lineTo(560, 668); g.closePath(); g.fillStyle = COL.roof; g.fill();
    g.beginPath(); g.moveTo(560, 668); g.lineTo(1200, 650); g.lineTo(1200, 662); g.lineTo(560, 676); g.closePath(); g.fillStyle = COL.roofD; g.fill();
    // a timetable board under the roof
    g.fillStyle = '#26324a'; g.fillRect(700, 690, 90, 34); g.fillStyle = '#ffcf2e'; g.fillRect(708, 698, 50, 6); g.fillRect(708, 710, 36, 6);
  }
  function train(g, tc, braking) {
    const k = trainK(tc), e = E(k), h = hk(k);
    const w = 1.65 * h, ht = 2.25 * h;
    const base = { x: e.x - 0.95 * h, y: e.y + drop(k) };                       // front-bottom centre, on the rails
    const x0 = base.x - w / 2, y0 = base.y - ht;
    if (h < 2) return;
    // body, windscreen, stripe, headlights
    g.save();
    rrect(g, x0, y0, w, ht, 0.12 * h); g.fillStyle = '#ffcf2e'; g.fill();
    rrect(g, x0 + 0.1 * w, y0 + 0.12 * ht, 0.8 * w, 0.34 * ht, 0.06 * h); g.fillStyle = '#2b3b55'; g.fill();
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x0 + 0.14 * w, y0 + 0.15 * ht, 0.14 * w, 0.28 * ht);
    g.fillStyle = '#e2553f'; g.fillRect(x0, y0 + 0.58 * ht, w, 0.1 * ht);
    g.fillStyle = '#3a3f47'; g.fillRect(x0 + 0.06 * w, base.y - 0.08 * ht, 0.88 * w, 0.08 * ht);
    const glow = braking ? 1 : 0.85;
    for (const s of [-1, 1]) {
      const hx = base.x + s * 0.3 * w, hy = y0 + 0.78 * ht, r = Math.max(2.5, 0.07 * h);
      const gr = g.createRadialGradient(hx, hy, 0, hx, hy, r * 5); gr.addColorStop(0, `rgba(255,250,210,${0.9 * glow})`); gr.addColorStop(1, 'rgba(255,250,210,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, r * 5, 0, Math.PI * 2); g.fill();
      ell(g, hx, hy, r, r, '#fffbe6');
    }
    g.restore();
    return { x: base.x, y: y0 + 0.78 * ht };
  }
  // the light the prosecutor's line points at: the train's headlights, at clip time tc
  function trainLight(tc) { const k = trainK(tc), e = E(k), h = hk(k); return { x: e.x - 0.95 * h, y: e.y + drop(k) - 0.22 * 2.25 * h }; }

  // a waiting passenger: small, with one prop each; the season's thief among them, half their size, far from the two men
  function passengers(g, tc) {
    const run = (t0, t1) => ease.io(clamp((tc - t0) / (t1 - t0)));
    const ppl = [
      { x: 880, y: 905, h: 205, dir: -1, skin: '#8c5a3c', top: '#ef7b8c', pants: '#36435e', shoes: '#ffffff', hair: 'bob', hairCol: '#2a1d17', prop: 'bag' },
      { x: 960, y: 880, h: 190, dir: -1, skin: '#e8c1a0', top: '#5a8de0', pants: '#4a4f58', shoes: '#2d2a28', hair: 'short', hairCol: '#9a9a9a', prop: 'paper' },
      { x: 760, y: 860, h: 172, dir: 1, skin: '#c48b5f', top: '#f39a4a', pants: '#2f3e5c', shoes: '#ffffff', hair: 'short', hairCol: '#1d1714', prop: 'phones' },
    ];
    const runners = [0, 2];
    ppl.forEach((p, i) => {
      let x = p.x, y = p.y, h = p.h, dir = p.dir;
      if (runners.includes(i) && tc > F(26)) {
        const u = run(F(26) + i * 0.08, F(26) + 1.4 + i * 0.1);
        const tx = i === 0 ? 470 : 560, ty = i === 0 ? 1000 : 960;
        x = lerp(p.x, tx, u); y = lerp(p.y, ty, u); h = p.h * (1 + 0.32 * u); dir = -1;
      }
      const stride = Math.sin((tc - F(26)) * 12 + i) * (runners.includes(i) && tc > F(26) && tc < F(26) + 1.5 ? 1 : 0);
      person(g, {
        x, y, h, dir, lean: stride ? 0.12 : 0, skin: p.skin, top: p.top, pants: p.pants, shoes: p.shoes, hair: p.hair, hairCol: p.hairCol, sleeve: 'long',
        feet: { f: { x: x + dir * (0.06 + 0.1 * stride) * h, y }, b: { x: x - dir * (0.05 + 0.1 * stride) * h, y } },
        arms: p.prop === 'paper' ? { f: { x: x + dir * 0.16 * h, y: y - 0.62 * h }, b: { x: x + dir * 0.1 * h, y: y - 0.6 * h } } : null,
        head: { gaze: tc > F(24) ? { x: -1, y: 0.3 } : { x: dir, y: 0 }, mouth: tc > F(26) ? 'o' : 'closed', brows: tc > F(26) ? 'shock' : 'neutral' },
        noShadow: false,
      });
      if (p.prop === 'bag') { g.fillStyle = '#ffcf2e'; rrect(g, x - dir * 0.1 * h - 0.06 * h, y - 0.78 * h, 0.12 * h, 0.2 * h, 0.03 * h); g.fill(); }
      if (p.prop === 'paper') { g.fillStyle = '#f7f4ec'; g.fillRect(x + dir * 0.08 * h - 0.09 * h, y - 0.7 * h, 0.18 * h, 0.13 * h); g.fillStyle = '#b9b2a3'; g.fillRect(x + dir * 0.08 * h - 0.07 * h, y - 0.67 * h, 0.14 * h, 0.02 * h); }
    });
    // the season's thief: maroon cap with its brim, a glass of chai, at the far end by a pillar. He doesn't move.
    const th = 105, tx = 830, ty = 830;
    person(g, { x: tx, y: ty, h: th, dir: -1, skin: '#c48b5f', top: '#8a6a4a', pants: '#3b3631', shoes: '#2d2a28', hair: 'cap', hairCol: '#1d1714', sleeve: 'long',
      arms: { f: { x: tx - 0.12 * th, y: ty - 0.68 * th }, b: null }, hands: { f: 'fist' }, head: { gaze: { x: -1, y: 0.2 }, mouth: 'closed' } });
    ell(g, tx - 0.13 * th, ty - 0.72 * th, 0.03 * th, 0.04 * th, '#c98b4a');
    // the mole (a dot on the left cheek: his face is turned to our left)
    ell(g, tx - 0.03 * th, ty - 0.84 * th, 0.008 * th + 0.6, 0.008 * th + 0.6, '#2a1d17');
  }

  // the dropped cup and its splash, by the two men
  function cup(g) {
    g.fillStyle = 'rgba(126,78,40,0.55)'; g.beginPath(); g.ellipse(600, 1162, 46, 10, -0.08, 0, Math.PI * 2); g.fill();
    g.save(); g.translate(618, 1152); g.rotate(1.35); rrect(g, -12, -18, 24, 34, 5); g.fillStyle = '#ffffff'; g.fill(); g.fillStyle = '#2aa198'; g.fillRect(-12, -4, 24, 8); g.restore();
  }

  // the big man once he's over the edge: on the track bed, half under the platform's lip, alive (he moves an arm)
  // the fall: from f19 (heels off the edge) his pose is held and the whole body tips back about the hip and drops,
  // gravity-eased, to lie across the track with his legs under the platform's lip; later one hand lifts (he's alive)
  const HIP_LAND = { x: 236, y: 1368 };
  function falling(g, tc) {
    const t0 = F(19), u = clamp((tc - t0) / F(6));
    const P0 = poseB(t0), J0 = joints(P0);
    const lean0 = P0.lean, total = -1.62 - lean0 * 1;            // extra turn so the body ends flat, head to our left
    const phi = total * (u < 1 ? ease.io(u) : 1) + 0.03 * Math.sin(Math.PI * clamp((tc - F(25)) / F(5)));   // a small bounce on landing
    const hp = { x: lerp(J0.hip.x, HIP_LAND.x, ease.o(u)), y: lerp(J0.hip.y, HIP_LAND.y, ease.i(u)) };
    // arms: flung up while falling; on the ground, out to the sides; then the near hand lifts a little
    const lift = clamp((tc - 1.2) / 0.45);
    const sh = J0.shF, shb = J0.shB, h = HB;
    const fly = { f: { x: sh.x - 0.05 * h, y: sh.y - 0.3 * h }, b: { x: shb.x - 0.2 * h, y: shb.y - 0.24 * h } };
    const rest = { f: { x: sh.x + 0.22 * h + 0.16 * h * lift, y: sh.y - 0.12 * h - 0.3 * h * lift }, b: { x: shb.x - 0.28 * h, y: shb.y + 0.02 * h } };
    const k = clamp((tc - F(25)) / F(6));
    const arms = { f: mix(fly.f, rest.f, ease.io(k)), b: mix(fly.b, rest.b, ease.io(k)) };
    g.save();
    g.translate(hp.x, hp.y); g.rotate(phi); g.translate(-J0.hip.x, -J0.hip.y);
    person(g, { ...P0, arms, hands: { f: 'open', b: 'open' }, noShadow: true, head: { ...P0.head, tilt: -0.25 * lift, mouth: tc > F(30) ? 'open' : 'o', brows: tc > F(30) ? 'worry' : 'shock', gaze: { x: 0.3, y: -1 } } });
    g.restore();
  }

  function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------------------------------------------------------------- the whole clip at tc
  // o.only: draw just the two men (for close crops); o.noB: hide the big man; returns the anchor points the film needs
  function clip(g, tc, o = {}) {
    g.save();
    sky(g); beyond(g); trackBed(g);
    const braking = tc > F(25);
    train(g, tc, braking);
    const B = poseB(tc);
    const fallingBelow = tc >= F(19);
    if (fallingBelow) falling(g, tc);

    platformSurface(g);
    canopy(g);
    passengers(g, tc);
    cup(g);
    if (!fallingBelow) person(g, B);
    const Y = person(g, poseY(tc));
    g.restore();
    return { Y, light: trainLight(tc) };
  }

  // anchors for overlays: the young man's eyes and hands at tc (from his pose), and the train's light
  function anchors(tc) {
    const J = joints(poseY(tc)), r = 0.085 * HY;
    return { eyes: { x: J.hd.x - 0.32 * r, y: J.hd.y - 0.06 * r }, hands: { x: (J.wrF.x + J.wrB.x) / 2, y: (J.wrF.y + J.wrB.y) / 2 },
      wrF: J.wrF, wrB: J.wrB, light: trainLight(tc), head: J.hd };
  }
  const stampAt = (tc) => 7.4 + tc;     // the CCTV clock: 14:32:07.40 at the step in

  window.CLIP = { clip, anchors, trainLight, stampAt, poseY, poseB, F, FPS, GROUND, HY, HB, E, kOfY, hk, drop };
})();
