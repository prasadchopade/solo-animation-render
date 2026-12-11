// draw.js — reel 76's own drawing kit: shapes, a pencil mode, people on a jointed rig, props, labels.
// Every function is a pure function of its arguments (the render contract): no state survives between frames,
// except the read-only tables built once at load.
(() => {
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;

  // ------------------------------------------------------------------ palette (no chain's colours: no red with yellow)
  const P = {
    ink: '#231f1c', ink2: '#4a433d', paper: '#f4ede1', paperD: '#e6dccb', graphite: '#3d3a37',
    wall: '#e4d8c4', wallD: '#d3c3aa', panel: '#cdb796', wood: '#9b6a44', woodD: '#74492c', woodL: '#bf8d5e', woodLL: '#d9ab7b',
    teal: '#2f6e6a', tealD: '#21514e', tealL: '#5f9d97', orange: '#e2602b', orangeD: '#b8461a',
    coffee: '#5b361d', coffeeL: '#8a5a34', cupW: '#f7f4ee', cupS: '#ddd6ca', lid: '#e9e5de', lidS: '#c9c2b7',
    sky: '#c3dde8', skyL: '#dcecf2', asphalt: '#7b7f83', asphaltD: '#666a6e', line: '#f1efe9',
    car: '#6d8fa8', carD: '#56758c', carL: '#8fb0c6', glass: '#bcd3df', glassD: '#93b1c2', tyre: '#2b2b2d', rim: '#a7adb2',
    sweat: '#a3a7ab', sweatD: '#868a8f', cardigan: '#8e7fae', cardiganD: '#73658f', hairW: '#eeebe6', hairWD: '#cfc9c1',
    hosp: '#d9e8e4', hospD: '#bcd3cd', sheet: '#f7f8f6', blanket: '#9fc2d0', blanketD: '#7fa7b8',
    cheque: '#d7e9de', chequeD: '#b6d1c1', letter: '#fbf7ee', letterD: '#e9e1d0', pen: '#2f4a7a',
    tvBlue: '#7fb2d9', lamp: '#f3c98b',
  };
  const SKIN = {
    her: ['#f0c6a8', '#d9a17f', '#f7d6bf'], j1: ['#c98f68', '#a9704d', '#dca582'], j2: ['#7a4a2e', '#5e3720', '#946044'],
    j3: ['#f1cbae', '#d8a888', '#f9dcc6'], grandson: ['#e6b28d', '#c58d68', '#f0c6a6'],
  };

  // ------------------------------------------------------------------ pencil mode: the same drawings, as graphite on paper
  // Every shape is closed with paint(g, colour): in colour mode it fills; in pencil mode it fills with paper and strokes in
  // graphite twice (a fixed offset, so the line looks drawn and never boils). One flag, so a shot exists in both looks.
  const MODE = { pencil: false };
  function paint(g, col, o = {}) {
    if (!MODE.pencil) { g.fillStyle = col; g.fill(); if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = o.ew || 3; g.stroke(); } return; }
    if (!o.noFill) { g.fillStyle = o.paperCol || P.paper; g.fill(); }
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.save(); g.translate(0.9, 0.6); g.strokeStyle = 'rgba(61,58,55,0.35)'; g.lineWidth = (o.pw || 4.2) * 0.8; g.stroke(); g.restore();
    g.strokeStyle = 'rgba(61,58,55,0.92)'; g.lineWidth = o.pw || 4.2; g.stroke();
  }
  // a line (not a shape): colour in colour mode, graphite in pencil mode
  function stroke(g, col, w, o = {}) {
    g.lineCap = o.cap || 'round'; g.lineJoin = 'round';
    if (!MODE.pencil) { g.strokeStyle = col; g.lineWidth = w; g.stroke(); return; }
    g.strokeStyle = 'rgba(61,58,55,0.9)'; g.lineWidth = Math.max(3, Math.min(w, 6)); g.stroke();
  }

  // ------------------------------------------------------------------ shapes
  function rr(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); }
  function poly(g, pts, close = true) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (close) g.closePath(); }
  function smooth(g, pts, close = true) {          // a closed curve through the midpoints (quadratic), for soft shapes
    const n = pts.length, m = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
    g.beginPath(); const s = m(close ? n - 1 : 0); g.moveTo(close ? s[0] : pts[0][0], close ? s[1] : pts[0][1]);
    for (let i = close ? 0 : 1; i < (close ? n : n - 1); i++) { const q = m(i); g.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); }
    if (close) g.closePath(); else g.lineTo(pts[n - 1][0], pts[n - 1][1]);
  }
  // the outline round two circles: one piece of a limb (from reel 41's rig, `hull`)
  function hull(g, a, ra, b, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    g.beginPath();
    if (d < 1e-3 || d <= Math.abs(ra - rb)) { g.arc(a[0], a[1], Math.max(ra, rb), 0, TAU); return; }
    const an = Math.atan2(dy, dx), al = Math.acos(clamp((ra - rb) / d, -0.999, 0.999));
    g.arc(a[0], a[1], ra, an + al, an + TAU - al); g.arc(b[0], b[1], rb, an - al, an + al); g.closePath();
  }
  function mix(a, b, k) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join('');
  }

  // ------------------------------------------------------------------ motion: key poses with easing
  const EZ = {
    io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    out: (x) => 1 - Math.pow(1 - x, 3),
    in: (x) => x * x * x,
    lin: (x) => x,
    // a small overshoot and settle (about 6 %)
    back: (x) => { const c1 = 1.2, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    sine: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x),
  };
  // keys: [[t, value, ease?], ...] — value a number or an array; between keys the ease of the LATER key (default io)
  function key(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i];
      if (t < t1) {
        const [t0, v0] = keys[i - 1], u = (EZ[e || 'io'] || EZ.io)((t - t0) / (t1 - t0));
        return Array.isArray(v0) ? v0.map((a, j) => lerp(a, v1[j], u)) : lerp(v0, v1, u);
      }
    }
    return keys[keys.length - 1][1];
  }
  // a point on an arc from p0 to p1 (bend: the control point's offset to the left of the chord, as a fraction of it)
  function arcPt(p0, p1, bend, u) {
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const c = [mx - dy * bend, my + dx * bend];
    return [(1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * c[0] + u * u * p1[0], (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * c[1] + u * u * p1[1]];
  }
  // a blink: eyes 1 open → 0 shut and back over 4 frames, at each time in `at`
  function blink(t, at) {
    let o = 1;
    for (const b of at) { const u = (t - b) * 30; if (u > -0.01 && u < 5) o = Math.min(o, u < 2 ? 1 - u / 2 : u < 3 ? 0 : (u - 3) / 2); }
    return clamp(o);
  }
  // a breath: a slow, small rise of the shoulders (px), never a sway
  const breath = (t, ph = 0, amp = 2.2) => amp * (0.5 - 0.5 * Math.cos(TAU * (t / 3.6 + ph)));

  // ------------------------------------------------------------------ two-bone arms (never stretched, never straight-locked)
  // S shoulder, T wrist target, L1 upper arm, L2 forearm; bend +1/-1 picks the elbow on the left/right of the line S→T.
  function ik(S, T, L1, L2, bend) {
    const dx = T[0] - S[0], dy = T[1] - S[1];
    const d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 0.12 * Math.min(L1, L2), (L1 + L2) * 0.97);
    const a = Math.atan2(dy, dx), cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), A = Math.acos(cosA);
    const t1 = a - bend * A, E = [S[0] + L1 * Math.cos(t1), S[1] + L1 * Math.sin(t1)];
    const W = [S[0] + d * Math.cos(a), S[1] + d * Math.sin(a)];
    return { E, W, ua: t1, la: Math.atan2(W[1] - E[1], W[0] - E[0]) };
  }
  // an arm in one sleeve colour, tapered: upper arm wU wide at the shoulder, wE at the elbow, wW at the wrist
  function arm(g, S, T, o) {
    const A = ik(S, T, o.L1, o.L2, o.bend);
    const wS = o.wS || 26, wE = o.wE || 20, wW = o.wW || 15;
    hull(g, S, wS, A.E, wE); paint(g, o.col);
    hull(g, A.E, wE, A.W, wW); paint(g, o.col2 || o.col);
    if (o.cuff) { const c = [A.W[0] - Math.cos(A.la) * 10, A.W[1] - Math.sin(A.la) * 10]; hull(g, c, wW + 3, A.W, wW + 2); paint(g, o.cuff); }
    return A;
  }

  // ------------------------------------------------------------------ hands: one mitten with a thumb, a few fixed poses
  // In the hand's own frame the wrist is at the origin and the fingers point along +x; the thumb is on the -y side
  // (mirror with flip). L is the hand's length (wrist to fingertip, open).
  function hand(g, x, y, ang, pose, o) {
    const L = o.L || 60, sk = o.skin[0], skD = o.skin[1], fl = o.flip ? -1 : 1;
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(1, fl);
    const thumb = (a, len, w = 0.2) => { const b = [L * 0.2, -L * 0.17], e = [b[0] + Math.cos(a) * L * len, b[1] + Math.sin(a) * L * len]; hull(g, b, L * w * 0.62, e, L * w * 0.5); paint(g, sk, { edge: skD, ew: 2 }); };
    if (pose === 'open') {
      thumb(-0.85, 0.42);
      rr(g, -L * 0.05, -L * 0.22, L * 1.0, L * 0.44, L * 0.2); paint(g, sk, { edge: skD, ew: 2 });
      g.beginPath(); for (const fy of [-0.07, 0.07]) { g.moveTo(L * 0.62, fy * L); g.lineTo(L * 0.92, fy * L); } stroke(g, skD, 2);
    } else if (pose === 'relax') {
      thumb(-0.45, 0.36);
      smooth(g, [[-L * 0.05, -L * 0.21], [L * 0.55, -L * 0.24], [L * 0.86, -L * 0.1], [L * 0.86, L * 0.14], [L * 0.5, L * 0.24], [-L * 0.05, L * 0.2]]); paint(g, sk, { edge: skD, ew: 2 });
    } else if (pose === 'grip' || pose === 'fist') {
      smooth(g, [[-L * 0.05, -L * 0.22], [L * 0.5, -L * 0.25], [L * 0.66, -L * 0.04], [L * 0.6, L * 0.24], [L * 0.2, L * 0.27], [-L * 0.05, L * 0.2]]); paint(g, sk, { edge: skD, ew: 2 });
      g.beginPath(); for (const fx of [0.36, 0.48]) { g.moveTo(L * fx, -L * 0.2); g.lineTo(L * (fx + 0.05), L * 0.06); } stroke(g, skD, 2);
      if (pose === 'grip') thumb(0.15, 0.32, 0.19); else { hull(g, [L * 0.2, -L * 0.17], L * 0.11, [L * 0.42, -L * 0.02], L * 0.09); paint(g, sk, { edge: skD, ew: 2 }); }
    } else if (pose === 'point') {
      smooth(g, [[-L * 0.05, -L * 0.2], [L * 0.45, -L * 0.22], [L * 0.6, -L * 0.02], [L * 0.52, L * 0.22], [L * 0.15, L * 0.25], [-L * 0.05, L * 0.2]]); paint(g, sk, { edge: skD, ew: 2 });
      hull(g, [L * 0.42, -L * 0.13], L * 0.1, [L * 1.0, -L * 0.13], L * 0.085); paint(g, sk, { edge: skD, ew: 2 });
      hull(g, [L * 0.2, -L * 0.17], L * 0.11, [L * 0.42, -L * 0.02], L * 0.09); paint(g, sk, { edge: skD, ew: 2 });
    }
    g.restore();
  }

  // ------------------------------------------------------------------ heads (three-quarter): hair is part of the head, so it turns with it
  // o: x, y (the skull's centre), r, yaw (-1..1: the way the face points; +1 to screen right), tilt (radians), skin [base, shade, light],
  //    hair {style, col, colD}, eyes (0 shut..1 open), look [dx, dy] (fractions of r), brow (-1 frown..1 raised), mouth ('flat' | 'down' |
  //    'o' | 'smile' | 'tight'), mo (open amount 0..1 for 'o'), glasses, age (0..1: lines), shut (eyes drawn as closed arcs)
  function head(g, o) {
    const r = o.r, y = clamp(o.yaw ?? 0.45, -0.95, 0.95), s = y >= 0 ? 1 : -1, ay = Math.abs(y), sk = o.skin;
    g.save(); g.translate(o.x, o.y); g.rotate(o.tilt || 0);
    const H = o.hair || {};
    if (HAIR[H.style]) HAIR[H.style](g, r, s, ay, H, 'back');
    // the ear, on the side away from the face
    const ex = -s * r * (0.74 + 0.1 * (1 - ay)), eyy = r * 0.1;
    ell(g, ex, eyy, r * 0.13, r * 0.19); paint(g, sk[0], { edge: sk[1], ew: 2 });
    // the skull and the jaw: a soft shape, the chin toward the face's side
    const cx = s * ay * r * 0.16;
    smooth(g, [[-r * 0.92 + cx * 0.3, -r * 0.15], [-r * 0.86, -r * 0.82], [0, -r * 1.02], [r * 0.86, -r * 0.82], [r * 0.92 + cx * 0.3, -r * 0.1],
      [r * 0.78 + cx, r * 0.55], [cx + s * r * 0.12, r * 1.0], [cx - s * r * 0.3, r * 0.98], [-r * 0.78 + cx, r * 0.55]]);
    paint(g, sk[0]);
    // a soft shade on the back of the head
    if (!MODE.pencil) { g.save(); g.clip(); ell(g, -s * r * 0.95, r * 0.15, r * 0.42, r * 1.2); g.fillStyle = 'rgba(120,60,30,0.10)'; g.fill(); g.restore(); }
    // the face's axis
    const fx = s * ay * r * 0.42;
    const eyeY = -r * 0.04 + (o.look ? o.look[1] * r * 0.02 : 0);
    const nearX = fx - s * r * (0.21 + 0.05 * (1 - ay)), farX = fx + s * r * (0.2 - 0.06 * ay);
    const nearW = r * 0.085, farW = r * 0.085 * (1 - 0.38 * ay), eh = r * 0.11;
    const open = clamp(o.eyes ?? 1), lk = o.look || [0, 0];
    // eyes
    for (const [X, w] of [[nearX, nearW], [farX, farW]]) {
      if (o.shut || open < 0.08) { g.beginPath(); g.moveTo(X - w * 1.1, eyeY + eh * 0.1); g.quadraticCurveTo(X, eyeY + eh * 0.75, X + w * 1.1, eyeY + eh * 0.1); stroke(g, P.ink, Math.max(2.5, r * 0.035)); continue; }
      ell(g, X + lk[0] * w * 0.5, eyeY + lk[1] * eh * 0.3, w, eh * open); paint(g, P.ink);
      if (!MODE.pencil) { ell(g, X + lk[0] * w * 0.5 - w * 0.3, eyeY - eh * 0.35 * open, w * 0.28, w * 0.28); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); }
    }
    // brows
    const bw = o.brow ?? 0;
    for (const [X, w, side] of [[nearX, nearW, -s], [farX, farW, s]]) {
      const by = eyeY - eh * 1.55 - bw * r * 0.06, inner = side * -1;
      g.beginPath(); g.moveTo(X - w * 1.3, by + (inner < 0 ? -bw * r * 0.03 : bw * r * 0.05) * 0); g.quadraticCurveTo(X, by - r * 0.04, X + w * 1.3, by + (o.frown ? r * 0.05 * (inner > 0 ? 1 : -1) : 0));
      stroke(g, (H.brow || P.ink2), Math.max(3, r * 0.045));
    }
    // the nose: on the face's side of the axis
    g.beginPath(); g.moveTo(fx + s * r * 0.02, eyeY + r * 0.06); g.quadraticCurveTo(fx + s * r * 0.17, r * 0.24, fx + s * r * 0.03, r * 0.27);
    stroke(g, sk[1], Math.max(3, r * 0.05));
    // the mouth
    const mx = fx + s * r * 0.02, my = r * 0.5, mw = r * (0.2 - 0.04 * ay);
    const m = o.mouth || 'flat';
    if (m === 'o') { ell(g, mx, my + r * 0.02, mw * 0.4 * (0.6 + 0.4 * (o.mo ?? 1)), r * 0.09 * (o.mo ?? 1) + 2); paint(g, '#5b2a22'); }
    else {
      const c = m === 'down' ? r * 0.06 : m === 'smile' ? -r * 0.07 : m === 'tight' ? r * 0.015 : 0;
      g.beginPath(); g.moveTo(mx - mw, my + c); g.quadraticCurveTo(mx, my - c * 1.2, mx + mw, my + c); stroke(g, '#7a3b2e', Math.max(3, r * 0.045));
    }
    // age: two soft lines from the nose, and under the eyes
    if (o.age && !MODE.pencil) {
      g.globalAlpha = 0.5 * o.age;
      g.beginPath(); g.moveTo(fx + s * r * 0.18, r * 0.3); g.quadraticCurveTo(fx + s * r * 0.3, r * 0.45, fx + s * r * 0.25, r * 0.58);
      g.moveTo(fx - s * r * 0.2, r * 0.32); g.quadraticCurveTo(fx - s * r * 0.3, r * 0.45, fx - s * r * 0.26, r * 0.58); stroke(g, sk[1], r * 0.03);
      g.globalAlpha = 1;
    }
    // cheeks
    if (!MODE.pencil) { ell(g, nearX - s * r * 0.08, r * 0.3, r * 0.12, r * 0.07); g.fillStyle = 'rgba(214,110,90,0.18)'; g.fill(); }
    // glasses (a thin round frame; the far lens narrower; the arm back to the ear)
    if (o.glasses) {
      const gc = o.glasses === true ? '#3a3633' : o.glasses;
      g.beginPath(); ell(g, nearX, eyeY, r * 0.17, r * 0.16); stroke(g, gc, Math.max(3, r * 0.035));
      g.beginPath(); ell(g, farX, eyeY, r * 0.17 * (1 - 0.38 * ay), r * 0.16); stroke(g, gc, Math.max(3, r * 0.035));
      g.beginPath(); g.moveTo(nearX + s * r * 0.17, eyeY - r * 0.02); g.lineTo(farX - s * r * 0.17 * (1 - 0.38 * ay), eyeY - r * 0.02);
      g.moveTo(nearX - s * r * 0.17, eyeY - r * 0.02); g.lineTo(ex + s * r * 0.05, eyy - r * 0.08); stroke(g, gc, Math.max(3, r * 0.03));
    }
    if (HAIR[H.style]) HAIR[H.style](g, r, s, ay, H, 'front');
    g.restore();
  }
  // hair styles, in the head's frame: solid shapes, drawn behind ('back') and over ('front') the face
  const HAIR = {
    curly(g, r, s, ay, H, layer) {        // a short white curl, fuller at the back
      const c = H.col, d = H.colD;
      if (layer === 'back') {
        smooth(g, [[-s * r * 1.05, r * 0.25], [-s * r * 1.12, -r * 0.45], [-s * r * 0.75, -r * 1.05], [0, -r * 1.2], [s * r * 0.75, -r * 1.0], [s * r * 0.95, -r * 0.35], [s * r * 0.7, -r * 0.2], [-s * r * 0.6, r * 0.55]]);
        paint(g, c);
        if (!MODE.pencil) for (const [x, y, rr2] of [[-0.85, -0.2, 0.22], [-0.95, 0.15, 0.18], [-0.6, -0.85, 0.2], [0.1, -1.02, 0.18]]) { ell(g, s * x * r, y * r, rr2 * r, rr2 * r * 0.8); g.fillStyle = d; g.fill(); }
        return;
      }
      // the fringe: soft curls along the hairline
      smooth(g, [[-s * r * 0.95, -r * 0.3], [-s * r * 0.8, -r * 0.92], [0, -r * 1.14], [s * r * 0.8, -r * 0.88], [s * r * 0.9, -r * 0.45], [s * r * 0.5, -r * 0.52], [s * r * 0.15, -r * 0.62], [-s * r * 0.3, -r * 0.55], [-s * r * 0.6, -r * 0.35]]);
      paint(g, c);
      if (!MODE.pencil) { g.beginPath(); for (const x of [-0.5, -0.1, 0.3, 0.62]) { g.moveTo(s * (x - 0.12) * r, -r * 0.62); g.quadraticCurveTo(s * x * r, -r * 0.5, s * (x + 0.12) * r, -r * 0.64); } stroke(g, d, r * 0.035); }
    },
    bob(g, r, s, ay, H, layer) {          // a smooth bob to the jaw
      if (layer === 'back') { smooth(g, [[-s * r * 1.08, r * 0.72], [-s * r * 1.12, -r * 0.5], [-s * r * 0.7, -r * 1.08], [s * r * 0.4, -r * 1.12], [s * r * 0.98, -r * 0.55], [s * r * 0.96, r * 0.5], [s * r * 0.7, r * 0.7], [-s * r * 0.6, r * 0.85]]); paint(g, H.col); return; }
      smooth(g, [[-s * r * 1.0, r * 0.1], [-s * r * 0.85, -r * 0.95], [s * r * 0.3, -r * 1.12], [s * r * 0.98, -r * 0.6], [s * r * 0.92, -r * 0.1], [s * r * 0.75, -r * 0.4], [s * r * 0.1, -r * 0.62], [-s * r * 0.55, -r * 0.42]]);
      paint(g, H.col);
    },
    short(g, r, s, ay, H, layer) {        // short hair, a side parting
      if (layer === 'back') { smooth(g, [[-s * r * 0.98, r * 0.25], [-s * r * 1.0, -r * 0.6], [-s * r * 0.5, -r * 1.06], [s * r * 0.5, -r * 1.04], [s * r * 0.92, -r * 0.55], [s * r * 0.8, -r * 0.2], [-s * r * 0.5, r * 0.2]]); paint(g, H.col); return; }
      smooth(g, [[-s * r * 0.92, -r * 0.2], [-s * r * 0.82, -r * 0.88], [s * r * 0.2, -r * 1.08], [s * r * 0.9, -r * 0.62], [s * r * 0.85, -r * 0.42], [s * r * 0.2, -r * 0.68], [-s * r * 0.5, -r * 0.55], [-s * r * 0.78, -r * 0.3]]);
      paint(g, H.col);
    },
    bun(g, r, s, ay, H, layer) {          // hair pulled back into a bun at the crown: the bun stays visible from the side
      if (layer === 'back') {
        ell(g, -s * r * 0.45, -r * 1.05, r * 0.36, r * 0.32); paint(g, H.col);
        smooth(g, [[-s * r * 1.02, r * 0.35], [-s * r * 1.06, -r * 0.55], [-s * r * 0.6, -r * 1.05], [s * r * 0.4, -r * 1.07], [s * r * 0.95, -r * 0.5], [s * r * 0.8, -r * 0.2], [-s * r * 0.55, r * 0.3]]); paint(g, H.col); return;
      }
      smooth(g, [[-s * r * 0.95, -r * 0.1], [-s * r * 0.8, -r * 0.92], [s * r * 0.25, -r * 1.06], [s * r * 0.92, -r * 0.55], [s * r * 0.75, -r * 0.6], [s * r * 0.1, -r * 0.78], [-s * r * 0.55, -r * 0.6], [-s * r * 0.8, -r * 0.3]]);
      paint(g, H.col);
    },
  };

  // ------------------------------------------------------------------ labels (Barlow Condensed, upper case), kept inside the safe area
  const SAFE = { x0: 80, x1: 950, y0: 290, y1: 1520 };
  function font(g, size, w = 700, fam = 'Bahn', stretch = 'condensed') { g.font = `${w} ${size}px ${fam}`; g.fontStretch = stretch; g.textBaseline = 'alphabetic'; }
  // a chip: text on a rounded block. o: size, col, bg, x align ('l'|'c'|'r'), pad, alpha, scale (from the anchor), w (weight)
  function chip(g, text, x, y, o = {}) {
    let size = o.size || 64; font(g, size, o.w || 700, o.fam || 'Bahn', o.stretch || 'condensed');
    const maxW = SAFE.x1 - SAFE.x0 - 4;
    for (let k = 0; k < 40 && g.measureText(text).width + 2 * (o.pad ?? size * 0.32) > maxW; k++) { size *= 0.97; font(g, size, o.w || 700, o.fam || 'Bahn', o.stretch || 'condensed'); }
    const tw = g.measureText(text).width, pad = o.pad ?? size * 0.32, h = size * 1.12 + pad * 0.7, w = tw + pad * 2;
    let x0 = o.align === 'c' ? x - w / 2 : o.align === 'r' ? x - w : x;
    x0 = Math.max(SAFE.x0, Math.min(SAFE.x1 - w, x0));
    const sc = o.scale ?? 1, a = o.alpha ?? 1;
    if (a <= 0.001) return { x: x0, y, w, h };
    g.save(); g.globalAlpha = a; g.translate(x0 + w / 2, y + h / 2); g.scale(sc, sc); g.rotate(o.rot || 0); g.translate(-(x0 + w / 2), -(y + h / 2));
    if (o.bg !== null) { rr(g, x0, y, w, h, o.r ?? size * 0.18); g.fillStyle = o.bg || P.ink; g.fill(); }
    g.fillStyle = o.col || P.paper; g.fillText(text, x0 + pad, y + h / 2 + size * 0.36);
    g.restore();
    return { x: x0, y, w, h };
  }
  // text whose words appear as they are spoken: ws = [{w, t0}], wrapped to width, centred on cx
  function spoken(g, t, words, cx, y, o = {}) {
    const size = o.size || 60; font(g, size, o.w || 700, o.fam || 'Bahn', o.stretch || 'condensed');
    const maxW = o.width || 820, lines = [[]]; let lw = 0;
    const sp = g.measureText(' ').width;
    for (const w of words) { const ww = g.measureText(w.w).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, ww }); lw += ww + sp; if (w.br) { lines.push([]); lw = 0; } }
    if (!lines[lines.length - 1].length) lines.pop();
    const lh = size * 1.12;
    lines.forEach((L, i) => {
      const tot = L.reduce((a, w) => a + w.ww, 0) + sp * (L.length - 1); let x = Math.max(SAFE.x0, Math.min(SAFE.x1 - tot, cx - tot / 2));
      for (const w of L) {
        const u = clamp((t - (w.t0 - 0.06)) / 0.14);
        if (u > 0) { g.save(); g.globalAlpha = EZ.out(u) * (o.alpha ?? 1); g.fillStyle = o.col || P.ink; g.fillText(w.w, x, y + i * lh + (1 - EZ.out(u)) * size * 0.25); g.restore(); }
        x += w.ww + sp;
      }
    });
    return lines.length * lh;
  }

  // ------------------------------------------------------------------ props
  // a paper cup with a plain lid (no brand, no pattern), standing on its base at (x, y), height h, tilt about the base
  function cup(g, x, y, h, o = {}) {
    const w0 = h * 0.62, w1 = h * 0.44;
    g.save(); g.translate(x, y); g.rotate(o.tilt || 0);
    poly(g, [[-w1 / 2, 0], [w1 / 2, 0], [w0 / 2, -h * 0.9], [-w0 / 2, -h * 0.9]]); paint(g, P.cupW);
    if (!MODE.pencil) { poly(g, [[w1 / 2 - h * 0.08, 0], [w1 / 2, 0], [w0 / 2, -h * 0.9], [w0 / 2 - h * 0.1, -h * 0.9]]); g.fillStyle = P.cupS; g.fill(); }
    // a plain sleeve band
    poly(g, [[-w1 / 2 - h * 0.02, -h * 0.28], [w1 / 2 + h * 0.02, -h * 0.28], [w0 / 2 * 0.97, -h * 0.62], [-w0 / 2 * 0.97, -h * 0.62]]); paint(g, o.sleeve || '#c9a77f');
    if (!o.noLid) {
      const lo = o.lidOff || 0;   // 0 on, 1 off (lifted toward -x and up)
      g.save(); g.translate(-lo * h * 0.25, -lo * h * 0.3); g.rotate(-lo * 0.5);
      rr(g, -w0 / 2 - h * 0.04, -h * 1.0, w0 + h * 0.08, h * 0.12, h * 0.05); paint(g, P.lid);
      rr(g, -w0 * 0.32, -h * 1.06, w0 * 0.64, h * 0.08, h * 0.03); paint(g, P.lidS);
      g.restore();
    }
    if (o.fill && !MODE.pencil) { ell(g, 0, -h * 0.9, w0 / 2 * 0.92, h * 0.05); g.fillStyle = P.coffee; g.fill(); }
    g.restore();
  }
  // steam: three soft wisps rising from (x, y); deterministic in t
  function steam(g, t, x, y, h, a = 0.7) {
    if (MODE.pencil) return;
    g.save(); g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.6 + i / 3) % 1, yy = y - ph * h, al = a * Math.sin(Math.PI * ph);
      g.strokeStyle = `rgba(255,255,255,${al.toFixed(3)})`; g.lineWidth = h * 0.06;
      g.beginPath(); const x0 = x + (i - 1) * h * 0.18;
      for (let k = 0; k <= 8; k++) { const u = k / 8, xx = x0 + Math.sin(u * 5 + t * 2 + i) * h * 0.06, yk = yy + h * 0.35 - u * h * 0.35; k ? g.lineTo(xx, yk) : g.moveTo(xx, yk); }
      g.stroke();
    }
    g.restore();
  }
  function rand(seed) { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // handwriting: a squiggled line from x0 to x1 at y (unreadable, fixed by its seed)
  function scribble(g, x0, x1, y, seed, o = {}) {
    const r = rand(seed), amp = o.amp || 9; g.beginPath(); g.moveTo(x0, y);
    let x = x0; while (x < x1) { const w = 8 + r() * 14; const up = r() > 0.35; g.quadraticCurveTo(x + w * 0.5, y - (up ? amp * (0.6 + r() * 0.9) : -amp * 0.4), x + w, y + (r() - 0.5) * 3); x += w; if (r() < 0.12) { x += 10; g.moveTo(x, y); } }
    stroke(g, o.col || P.pen, o.w || 3.2);
  }

  window.D = { TAU, clamp, lerp, P, SKIN, MODE, paint, stroke, rr, ell, poly, smooth, hull, mix, EZ, key, arcPt, blink, breath, ik, arm, hand, head, HAIR, SAFE, font, chip, spoken, cup, steam, rand, scribble };
})();
