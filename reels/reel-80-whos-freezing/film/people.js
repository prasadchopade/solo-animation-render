// film/people.js — reel 80's people, flat colour with one steady ink line, faces made to read on a phone.
// The rig is reel 77's people.js (tag source/reel-77-the-quiet-heart-attack), which took its arms from reel 70 (solved in
// depth: the elbow sits on the circle its two bones allow, turned back, out and down, then projected, so it never points in
// at the spine and never flips; legs as two bones to planted feet) and its limbs and hands from reel 72 (one smooth tapered
// shape per limb, no seam at the joint; a cartoon hand from fixed poses, swapped whole). The cast and their winter clothes
// are reel 80's own: four friends on a snowy ridge, the season's thief far off, and you, seen from behind in the wide shot.
// Added for the cold: puffer jackets (quilting, a zip, a stand-up collar), a jacket worn open or tied round the waist,
// beanies and a bobble hat locked to the head, a scarf over the chin, frost on brows, lashes and scarf, a beard locked to
// the face, gloves, chattering teeth, and the cold's grey (pale) strong enough to read at phone size on any skin.
//
// PEOPLE.draw(g, X, Y, s, who, pose): a person with their feet at screen (X, Y), s px per metre. pose (all optional):
//   hands {l: [u, v], r: [u, v]}  hand targets in metres from the feet (u: screen right, v: up); arms hang when absent
//   hz {l, r}                     how far in front of the shoulders a hand is (m, default 0.12)
//   hp {l, r}                     hand poses: open · fist · point · grip · flat · phone (at the ear) · tele (held sideways) · strip
//   ha {l, r}                     a hand's angle override (rad), else it follows its forearm
//   behind {l: 1}                 that arm drawn behind the trunk
//   bow 0..1                      bent forward at the hips, toward us (doubled over)
//   sit (m)                       seated: the hips at this height, knees toward us; sitFloor: on something low, knees up
//   feet {l: [u, v], r: [u, v]}   where the feet stand (m)
//   lean (rad)                    the trunk leans about the hips (+ toward screen right)
//   look -1..1 · tilt (rad) · nod -1..1 · eyes 0..1 (1 open) · squint 0..1 · brow -1 (worried) .. 1 (surprised)
//   mouth 0..1 (open) · shape 'o' | 'grin' | 'grit' · smile -1..1 · tears 0..1 · sweat 0..1 · pale 0..1 · flush 0..1
// Every call is a pure function of its arguments: no state survives a frame.
(() => {
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const INK = '#1c2233';
  const HAIR = '#17120f', GREYHAIR = '#8f8a84';

  // ---------------------------------------------------------------- the cast (all new for this reel)
  const CAST = {
    // 1 · Ava: a yellow puffer, a red scarf over her chin, a cream bobble hat over long brown hair; frost on brows and scarf
    ava: { h: 1.66, skin: '#e9bd9b', lip: '#b95a55', top: '#f3c12b', topD: '#d39b10', bottom: '#3b4460', shoe: '#5b3b2a',
      hair: 'long', hairCol: '#6b4128', hat: 'bobble', hatCol: '#f1ebe0', hatD: '#d6cdbd', bobble: '#e2453c',
      scarf: '#e2453c', scarfD: '#b8302a', scarfUp: 0, glove: '#2f3b55', puffer: 1, build: 0.95 },
    // 2 · Max: an orange puffer, a navy beanie, a short beard; sits on a rock with the thermos
    max: { h: 1.80, skin: '#6f4429', lip: '#5a2f24', top: '#f07a2c', topD: '#c95b17', bottom: '#2f3647', shoe: '#3b2d24',
      hair: 'short', hat: 'beanie', hatCol: '#26324f', hatD: '#1b2440', beard: 1, glove: '#5d6878', puffer: 1, build: 1.14 },   // slate gloves: dark brown vanished into his beard
    // 3 · Leo: a thin teal shell (not a puffer: he's the one under-dressed), short black hair, no hat
    leo: { h: 1.76, skin: '#a8724c', lip: '#7f4636', top: '#1fa0a8', topD: '#147b83', bottom: '#3a3f50', shoe: '#2b2b31',
      hair: 'short', build: 0.9, shell: 1, glove: '#2c3446' },
    // 4 · Jo: a purple puffer over a pink top, a black ponytail over her shoulder; red from the climb
    jo: { h: 1.63, skin: '#ecc49c', lip: '#c4605a', top: '#7a4fcb', topD: '#5c37a4', inner: '#f491b2', innerD: '#d9738f', bottom: '#2c3142',
      shoe: '#ece6dc', hair: 'pony', hairCol: '#1d1714', glove: '#2b2b33', puffer: 1, build: 0.9 },
    // you, seen from behind in the wide shot: a red puffer, Leo's hat on your head at the end
    you: { h: 1.72, skin: '#d9a47e', lip: '#a65a50', top: '#d8382e', topD: '#ad2a22', bottom: '#30364a', shoe: '#3a2e26',
      hair: 'short', hairCol: '#4a3324', puffer: 1, build: 1 },
    // the season's thief, far off and tiny: a maroon cap with its brim, a brown coat, the mole on his left cheek
    thief: { h: 1.70, skin: '#a06a45', lip: '#7e4535', top: '#7b5a3c', topD: '#5f452e', bottom: '#3b342e', shoe: '#2a2522', hair: 'cap', mole: 1, build: 1 },
  };
  const EXTRAS = [];
  const lwFor = (s) => clamp(s * 0.012, 1.3, 6);

  // ---------------------------------------------------------------- colour helpers
  const hx = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
  // ashen skin: brown skin gone grey (the NHS: "pale, blue or grey skin"), never a cartoon green; pale 0..1
  const ASH = '#8f918c';
  const ashen = (skin, pale) => mix(skin, ASH, (pale || 0) * 0.66);

  // ---------------------------------------------------------------- the safe-zone probe (tools/safe_scan.mjs sets window.PROBE)
  function probe(g, kind, x, y, rx, ry = rx) {
    const P = window.PROBE; if (!P) return;
    const m = g.getTransform(), a = m.transformPoint(new DOMPoint(x - rx, y - ry)), b = m.transformPoint(new DOMPoint(x + rx, y + ry));
    P.push({ kind, x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y), soft: !!g.canvas._soft });
  }

  // ---------------------------------------------------------------- shapes with the ink line
  function blob(g, x, y, rx, ry, fill, lw, rot = 0) {
    g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, TAU);
    g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }
  }
  function shape(g, pts, fill, lw, close = true) {
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath();
    g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); }
  }
  // a closed shape with its corners rounded (a quadratic through each mid-point)
  function rounded(g, pts, fill, lw) {
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    g.beginPath();
    const m0 = mid(pts[n - 1], pts[0]); g.moveTo(...m0);
    for (let i = 0; i < n; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % n]); g.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
    g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); }
  }
  // a limb: two straight bones with a round joint, one smooth tapered shape (reel 72's limb), outlined once. Each piece is
  // filled on its own: one path of overlapping pieces cancels where their windings meet and leaves holes.
  function limbPieces(g, p0, p1, p2, w0, w1, w2, fill) {
    g.fillStyle = fill;
    const seg = (a, b, wa, wb) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1e-6, nx = -dy / n, ny = dx / n;
      g.beginPath();
      g.moveTo(a[0] + nx * wa / 2, a[1] + ny * wa / 2); g.lineTo(b[0] + nx * wb / 2, b[1] + ny * wb / 2);
      g.lineTo(b[0] - nx * wb / 2, b[1] - ny * wb / 2); g.lineTo(a[0] - nx * wa / 2, a[1] - ny * wa / 2); g.closePath(); g.fill();
    };
    seg(p0, p1, w0, w1); seg(p1, p2, w1, w2);
    for (const [p, w] of [[p0, w0], [p1, w1], [p2, w2]]) { g.beginPath(); g.arc(p[0], p[1], w / 2, 0, TAU); g.fill(); }
  }
  function limb(g, p0, p1, p2, w0, w1, w2, col, lw) {
    if (lw) limbPieces(g, p0, p1, p2, w0 + 2 * lw, w1 + 2 * lw, w2 + 2 * lw, INK);
    limbPieces(g, p0, p1, p2, w0, w1, w2, col);
  }

  // ---------------------------------------------------------------- solvers
  // two bones in the picture's plane (legs, and side views): from a toward b, bones L1 and L2; bend +1 puts the joint to the
  // right of a→b, -1 to the left. The reach stops at 99.5 %: a limb never stretches.
  function ik(ax, ay, bx, by, L1, L2, bend) {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
    const maxD = (L1 + L2) * 0.995;
    if (d > maxD) { bx = ax + dx / d * maxD; by = ay + dy / d * maxD; dx = bx - ax; dy = by - ay; d = maxD; }
    d = Math.max(d, Math.abs(L1 - L2) + 1e-3);
    const a = Math.atan2(dy, dx), c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), off = Math.acos(c) * bend;
    return { ex: ax + cos(a + off) * L1, ey: ay + sin(a + off) * L1, hx: bx, hy: by };
  }
  // an arm in depth (reel 70's ik25), in metres: shoulder (su, sv), hand (tu, tv) dz in front of it, two bones of L; out = the
  // screen side the arm is on (-1 left, +1 right). The elbow turns toward a point behind the shoulder, a little out and down.
  function arm3(su, sv, tu, tv, dzIn, L, out, H, pole) {
    const k0 = H / 1.7, pl = pole || [0.22, 0.45, 0.3];
    let dx = tu - su, dy = tv - sv, dz = dzIn, d = Math.hypot(dx, dy, dz);
    const maxD = 2 * L * 0.985;
    if (d > maxD) { const q = maxD / d; dx *= q; dy *= q; dz *= q; d = maxD; }
    const n = [dx / d, dy / d, dz / d], r = Math.sqrt(Math.max(0, L * L - d * d / 4)), c = [su + dx / 2, sv + dy / 2, dz / 2];
    let q = [su + out * pl[0] * k0 - c[0], sv - pl[1] * k0 - c[1], -pl[2] * k0 - c[2]];
    const qn = q[0] * n[0] + q[1] * n[1] + q[2] * n[2];
    q = [q[0] - qn * n[0], q[1] - qn * n[1], q[2] - qn * n[2]];
    const ql = Math.hypot(q[0], q[1], q[2]) || 1;
    return { e: [c[0] + r * q[0] / ql, c[1] + r * q[1] / ql, c[2] + r * q[2] / ql], h: [su + dx, sv + dy, dz] };
  }

  // ---------------------------------------------------------------- a cartoon hand from a fixed pose (reel 72's shapes)
  // at (x, y), pointing along `ang` (its forearm's direction), u = its palm's half-width; thumb: +1 or -1, the side the thumb
  // sits on as the hand points away along ang. Poses never morph: a change of pose is a cut or a two-frame swap.
  function hand(g, x, y, ang, u, pose, thumb, col, lw, o = {}) {
    probe(g, pose === 'strip' ? 'strip' : 'hand', x + Math.cos(ang) * u * (pose === 'strip' ? 1.6 : 0.8), y + Math.sin(ang) * u * (pose === 'strip' ? 1.6 : 0.8), u * (pose === 'strip' ? 1.9 : 1.25));
    const shade = mix(col, '#2a1b14', 0.3);
    g.save(); g.translate(x, y); g.rotate(ang);
    const paths = [];
    const P = (fn) => paths.push(fn);
    if (pose === 'open' || pose === 'flat') {
      P(() => g.roundRect(-0.15 * u, -0.78 * u, 1.25 * u, 1.56 * u, 0.62 * u));            // the palm
      P(() => g.roundRect(0.75 * u, -0.74 * u, 1.0 * u, 1.48 * u, 0.5 * u));               // four fingers, together
      P(() => g.ellipse(0.45 * u, thumb * 0.82 * u, 0.5 * u, 0.24 * u, thumb * 0.7, 0, TAU));
    } else {
      P(() => g.roundRect(-0.1 * u, -0.8 * u, 1.55 * u, 1.6 * u, 0.72 * u));                // a fist: palm and curled fingers in one
      if (pose === 'point') P(() => g.roundRect(1.0 * u, -thumb * 0.5 * u - 0.21 * u, 1.05 * u, 0.42 * u, 0.21 * u));
      P(() => g.ellipse(0.55 * u, thumb * 0.72 * u, 0.42 * u, 0.26 * u, thumb * 0.35, 0, TAU));
    }
    // a held thing, under the fingers
    if (pose === 'strip') {                                                                // the antacid strip, pinched, sticking out
      g.save(); g.rotate(-thumb * 0.5);
      g.beginPath(); g.roundRect(0.6 * u, -0.3 * u, 2.1 * u, 0.62 * u, 0.08 * u); g.fillStyle = INK; g.fill();
      g.beginPath(); g.roundRect(0.6 * u + lw * 0.6, -0.3 * u + lw * 0.6, 2.1 * u - lw * 1.2, 0.62 * u - lw * 1.2, 0.06 * u); g.fillStyle = '#dfe5ea'; g.fill();
      for (let k = 0; k < 4; k++) blob(g, 1.25 * u + k * 0.42 * u, 0.0, 0.14 * u, 0.17 * u, k === 3 ? '#b9c3cc' : '#f6f8fa', 0);
      g.restore();
    }
    if (pose === 'tele') {                                                                 // a phone held sideways, its back to us
      g.beginPath(); g.roundRect(0.1 * u, -1.1 * u, 1.3 * u, 2.2 * u, 0.25 * u); g.fillStyle = INK; g.fill();
      g.beginPath(); g.roundRect(0.1 * u + lw, -1.1 * u + lw, 1.3 * u - 2 * lw, 2.2 * u - 2 * lw, 0.2 * u); g.fillStyle = '#323848'; g.fill();
    }
    // outline pass, then fill pass: one silhouette with the ink line round its outside only
    g.lineJoin = 'round';
    if (lw) { g.beginPath(); for (const f of paths) f(); g.lineWidth = 2 * lw; g.strokeStyle = INK; g.stroke(); }
    g.beginPath(); for (const f of paths) f(); g.fillStyle = col; g.fill();
    // knuckle / finger lines
    g.strokeStyle = shade; g.lineCap = 'round'; g.lineWidth = Math.max(0.8, 0.08 * u);
    if (pose === 'open' || pose === 'flat') { for (const k of [-0.37, 0, 0.37]) { g.beginPath(); g.moveTo(1.15 * u, k * u); g.lineTo(1.65 * u, k * u); g.stroke(); } }
    else { g.beginPath(); g.moveTo(1.05 * u, -0.55 * u); g.quadraticCurveTo(1.3 * u, 0, 1.05 * u, 0.55 * u); g.stroke(); }
    if (o.pale) { g.globalAlpha = o.pale; g.beginPath(); for (const f of paths) f(); g.fillStyle = '#aeaca4'; g.fill(); g.globalAlpha = 1; }
    g.restore();
  }

  // ---------------------------------------------------------------- the head
  // (x, y) the head's centre, r its radius (px); look -1..1 turns it (the face slides round the ball, nothing pops); hair,
  // moustache and glasses are drawn in the head's own frame, so they turn and tilt with it and never slide.
  function head(g, x, y, r, c, o, lw) {
    probe(g, o.back ? 'head-back' : 'face', x, y, r * 1.0, r * 1.06);
    const look = clamp(o.look || 0, -1, 1), side = look, tilt = o.tilt || 0, nod = clamp(o.nod || 0, -1, 1);
    const skin = ashen(c.skin, o.pale), skinD = mix(skin, '#3a2418', 0.22);
    const hairC = c.hairCol || (c.hair === 'bun' ? mix(HAIR, GREYHAIR, 0.22) : HAIR);
    g.save(); g.translate(x, y); g.rotate(tilt);
    // the far side's hair behind the head (the bun, the ponytail's root)
    if (c.hair === 'bun') blob(g, -side * r * 0.62, -r * 0.7, r * 0.4, r * 0.34, mix(HAIR, GREYHAIR, 0.25), lw);
    // long hair falling behind the shoulders from under a hat: two locks, one each side, locked to the head
    if (c.hair === 'long' && !o.back) {
      for (const sg of [-1, 1]) {
        const x0 = sg * r * 0.82 - side * r * 0.1;
        shape(g, [[x0 - sg * r * 0.05, -r * 0.55], [x0 + sg * r * 0.3, -r * 0.2], [x0 + sg * r * 0.34, r * 0.9], [x0 + sg * r * 0.12, r * 1.45], [x0 - sg * r * 0.2, r * 1.3], [x0 - sg * r * 0.16, r * 0.3]], hairC, lw);
        if (o.frost) { g.save(); g.globalAlpha = clamp(o.frost); for (let k = 0; k < 6; k++) blob(g, x0 + sg * r * (0.05 + 0.04 * (k % 2)), r * (0.1 + k * 0.22), r * 0.06, r * 0.045, '#f7fbff', 0); g.restore(); }
      }
    }
    // ears
    for (const sg of [-1, 1]) {
      const vis = 1 - 0.6 * Math.max(0, sg * side);
      if (vis < 0.45) continue;
      blob(g, sg * r * 0.93 - side * r * 0.12, r * 0.1, r * 0.17 * vis, r * 0.25, skin, lw);
      if (c.studs) blob(g, sg * r * 0.93 - side * r * 0.12, r * 0.33, r * 0.05, r * 0.05, '#e9c25a', 0);
    }
    // the head: a little wider at the cheeks than the crown, a soft jaw
    g.beginPath();
    g.moveTo(0, -r * 1.05);
    g.bezierCurveTo(r * 0.62, -r * 1.05, r * 1.0, -r * 0.62, r * 0.99, -r * 0.05);
    g.bezierCurveTo(r * 0.98, r * 0.55, r * 0.62, r * 1.04, 0, r * 1.06);
    g.bezierCurveTo(-r * 0.62, r * 1.04, -r * 0.98, r * 0.55, -r * 0.99, -r * 0.05);
    g.bezierCurveTo(-r * 1.0, -r * 0.62, -r * 0.62, -r * 1.05, 0, -r * 1.05);
    g.closePath(); g.fillStyle = skin; g.fill();
    const headPath = new Path2D();
    headPath.moveTo(0, -r * 1.05);
    headPath.bezierCurveTo(r * 0.62, -r * 1.05, r * 1.0, -r * 0.62, r * 0.99, -r * 0.05);
    headPath.bezierCurveTo(r * 0.98, r * 0.55, r * 0.62, r * 1.04, 0, r * 1.06);
    headPath.bezierCurveTo(-r * 0.62, r * 1.04, -r * 0.98, r * 0.55, -r * 0.99, -r * 0.05);
    headPath.bezierCurveTo(-r * 1.0, -r * 0.62, -r * 0.62, -r * 1.05, 0, -r * 1.05);
    headPath.closePath();
    // the shaded side, away from the light (the light comes from screen left)
    g.save(); g.clip(headPath); blob(g, r * 1.15 - side * r * 0.2, r * 0.1, r * 0.42, r * 1.3, skinD, 0); g.restore();
    // hair, clipped to the head where it sits on it
    const fy = r * (0.06 + 0.1 * nod);                     // the face's centre line drops as the head nods down
    const fx = side * r * 0.42;
    g.save(); g.clip(headPath);
    g.fillStyle = hairC;
    if (c.hair === 'short') {
      g.beginPath(); g.ellipse(-side * r * 0.2, -r * 0.72, r * 1.2, r * 0.62, -side * 0.2, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(-r * 1.0, -r * 0.5); g.quadraticCurveTo(r * 0.1 + fx * 0.5, -r * 0.28, r * 0.95, -r * 0.62); g.lineTo(r, -r * 1.1); g.lineTo(-r, -r * 1.1); g.fill();
    } else if (c.hair === 'uncle') {                       // receding, a side part
      g.beginPath(); g.ellipse(-side * r * 0.15, -r * 0.86, r * 1.14, r * 0.5, 0, 0, TAU); g.fill();
      for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(sg * r * 0.92 - side * r * 0.1, -r * 0.3, r * 0.22, r * 0.5, 0, 0, TAU); g.fill(); }
      g.fillStyle = skin; g.beginPath(); g.ellipse(fx * 0.6 + r * 0.25, -r * 0.62, r * 0.45, r * 0.22, 0.2, 0, TAU); g.fill();   // the receding temple
    } else if (c.hair === 'bun') {                         // parted in the middle, combed back to the bun: the forehead shows
      const px = fx * 0.85, hl = -r * 0.62 + r * 0.1 * nod;                         // the parting's x; the hairline's top, at the parting
      g.beginPath(); g.moveTo(-r * 1.1, r * 0.1); g.lineTo(-r * 0.97, -r * 0.08);
      g.bezierCurveTo(-r * 0.84 + fx * 0.25, -r * 0.5, -r * 0.42 + fx * 0.6, hl - r * 0.06, px, hl);            // the hairline, sweeping up to the parting
      g.bezierCurveTo(r * 0.42 + fx * 0.6, hl - r * 0.06, r * 0.84 + fx * 0.25, -r * 0.5, r * 0.97, -r * 0.08);
      g.lineTo(r * 1.1, r * 0.1); g.lineTo(r * 1.1, -r * 1.2); g.lineTo(-r * 1.1, -r * 1.2); g.closePath(); g.fill();
      g.strokeStyle = mix(hairC, '#000000', 0.2); g.lineWidth = Math.max(0.8, r * 0.02);                         // combed lines, back from the hairline
      for (const sg of [-1, 1]) for (const k of [0.3, 0.6]) { g.beginPath(); g.moveTo(px + sg * r * k * 0.9, hl - r * 0.04 + r * k * 0.25); g.quadraticCurveTo(px + sg * r * (k + 0.12), -r * 0.9, px + sg * r * (k * 0.6), -r * 1.1); g.stroke(); }
      g.strokeStyle = skin; g.lineWidth = Math.max(1, r * 0.035);
      g.beginPath(); g.moveTo(px, hl + r * 0.02); g.quadraticCurveTo(px - r * 0.02, -r * 0.85, px - r * 0.05, -r * 1.1); g.stroke();   // the parting
      g.fillStyle = mix(GREYHAIR, '#ffffff', 0.1); g.globalAlpha = 0.7;
      g.beginPath(); g.ellipse(px - r * 0.42, hl + r * 0.02, r * 0.22, r * 0.07, -0.3, 0, TAU); g.fill(); g.globalAlpha = 1;   // grey at the temple
    } else if (c.hair === 'pony' || c.hair === 'long') {   // pulled back: a gathered crown
      g.beginPath(); g.ellipse(-side * r * 0.08, -r * 0.7, r * 1.16, r * 0.62, 0, 0, TAU); g.fill();
      for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(sg * r * 0.9 - side * r * 0.1, -r * 0.2, r * 0.2, r * 0.55, 0, 0, TAU); g.fill(); }
    } else if (c.hair === 'cap') {
      g.fillStyle = '#7a1f2b'; g.beginPath(); g.ellipse(0, -r * 0.42, r * 1.1, r * 0.78, 0, PI, TAU); g.lineTo(r, -r * 0.3); g.lineTo(-r, -r * 0.3); g.fill();
    }
    g.restore();
    g.lineWidth = lw; g.strokeStyle = INK; g.stroke(headPath);
    if (c.hair === 'cap') {                                // the brim, wider than the head: a cap, never a skullcap
      g.beginPath(); g.ellipse(side * r * 0.55, -r * 0.32, r * 1.05, r * 0.2, 0, 0, TAU); g.fillStyle = '#5e1520'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    }
    if (c.hair === 'bun') { g.beginPath(); g.moveTo(-r * 0.95, -r * 0.3); g.quadraticCurveTo(-r, -r * 0.9, 0, -r * 1.05); g.quadraticCurveTo(r, -r * 0.9, r * 0.95, -r * 0.3); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }
    // a knitted hat, in the head's own frame (it turns and tilts with the head and never slides): a dome over the crown,
    // a folded cuff across the forehead, ribs; the bobble hat adds its pompom
    const hatOn = o.hatOn ?? (c.hat ? 1 : 0);
    if (hatOn && (c.hat || o.hat)) {
      const kind = o.hat || c.hat, hc = o.hatCol || c.hatCol || '#26324f', hd = o.hatD || c.hatD || mix(hc, '#000000', 0.25);
      const cy = -r * 0.42 - r * 0.06 * nod;                 // the cuff's lower edge, just above the brows
      g.beginPath();
      g.moveTo(-r * 1.04, cy); g.bezierCurveTo(-r * 1.08, -r * 1.25, r * 1.08, -r * 1.25, r * 1.04, cy);
      g.closePath(); g.fillStyle = hc; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
      g.save(); g.clip(); g.strokeStyle = hd; g.lineWidth = Math.max(1, r * 0.04);
      for (let k = -4; k <= 4; k++) { const xx = k * r * 0.22 - side * r * 0.18; g.beginPath(); g.moveTo(xx, cy - r * 0.2); g.quadraticCurveTo(xx * 0.92, -r * 0.75, xx * 0.6, -r * 1.1); g.stroke(); }
      g.restore();
      g.beginPath(); g.roundRect(-r * 1.08, cy - r * 0.27, r * 2.16, r * 0.3, r * 0.12);   // the cuff
      g.fillStyle = hd; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
      if (o.frost) {                                          // rime along the cuff's lower edge
        g.save(); g.globalAlpha = clamp(o.frost);
        for (let k = 0; k < 11; k++) { const xx = -r + k * r * 0.2; blob(g, xx, cy + r * 0.01, r * 0.075, r * 0.05, '#f7fbff', 0); }
        g.restore();
      }
      if (kind === 'bobble') {
        const bx = -side * r * 0.12, by = -r * 1.18;
        g.fillStyle = o.bobble || c.bobble || '#e2453c';
        for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; blob(g, bx + Math.cos(a) * r * 0.17, by + Math.sin(a) * r * 0.14, r * 0.13, r * 0.12, o.bobble || c.bobble || '#e2453c', 0); }
        blob(g, bx, by, r * 0.22, r * 0.19, o.bobble || c.bobble || '#e2453c', lw);
      }
    }

    if (o.back) {                                           // seen from behind: the hair (or the cap) over the whole head
      g.save(); g.clip(headPath);
      g.fillStyle = c.hair === 'cap' ? '#7a1f2b' : hairC;
      if (c.hair === 'uncle') { g.beginPath(); g.ellipse(0, -r * 0.2, r * 1.1, r * 0.85, 0, 0, TAU); g.fill(); g.fillStyle = skin; g.beginPath(); g.ellipse(0, -r * 0.75, r * 0.45, r * 0.25, 0, 0, TAU); g.fill(); }
      else { g.beginPath(); g.ellipse(0, -r * 0.05, r * 1.12, r * 1.02, 0, 0, TAU); g.fill(); }
      g.restore(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(headPath);
    } else if (!o.noFace) face(g, r, c, o, fx, fy, side, skin, lw);
    g.restore();
  }

  function face(g, r, c, o, fx, fy, side, skin, lw) {
    const eyes = clamp(o.eyes ?? 1), squint = clamp(o.squint || 0), brow = clamp(o.brow || 0, -1, 1);
    const ex0 = r * 0.36 * (1 - 0.4 * Math.abs(side)), ey = fy - r * 0.04, er = r * 0.135;
    const lookX = (o.gaze ?? side) * er * 0.35, lookY = (o.gazeY || 0) * er * 0.3;
    // flush (the student's red face) and the blush of crying
    if (o.flush) { g.save(); g.globalAlpha = 0.45 * o.flush; for (const sg of [-1, 1]) blob(g, fx + sg * r * 0.5, fy + r * 0.32, r * 0.24, r * 0.15, '#e0563f', 0); g.restore(); }
    for (const sg of [-1, 1]) {
      if (Math.abs(side) > 0.78 && sg === -Math.sign(side)) continue;              // near profile: the far eye is behind the nose
      const ex = fx + sg * ex0 - side * r * 0.04;
      const open = eyes * (1 - squint);
      if (open > 0.12) {
        g.save(); g.beginPath(); g.ellipse(ex, ey, er * 1.12, er * 1.3 * open, 0, 0, TAU); g.fillStyle = '#fffdf8'; g.fill();
        const cx2 = -sg * clamp(o.cross || 0) * er * 0.5;       // cross-eyed: each pupil toward the nose (Ava looking at her own brows)
        g.clip(); blob(g, ex + lookX + cx2, ey + lookY, er * 0.74, er * 0.9, '#2b1d16', 0); blob(g, ex + lookX + cx2 - er * 0.2, ey + lookY - er * 0.28, er * 0.2, er * 0.2, '#ffffff', 0); g.restore();
        g.beginPath(); g.ellipse(ex, ey, er * 1.12, er * 1.3 * open, 0, 0, TAU); g.lineWidth = Math.max(1, lw * 0.8); g.strokeStyle = INK; g.stroke();
        // the upper lid line, heavier
        g.beginPath(); g.ellipse(ex, ey, er * 1.12, er * 1.3 * open, 0, PI * 1.08, PI * 1.92); g.lineWidth = Math.max(1.2, lw * 1.3); g.stroke();
      } else {
        // closed: a curve; screwed shut: a tight curve with a crease
        g.beginPath();
        if (squint > 0.5) { g.moveTo(ex - er, ey - er * 0.1); g.quadraticCurveTo(ex, ey + er * 0.45, ex + er, ey - er * 0.1); }
        else { g.moveTo(ex - er, ey); g.quadraticCurveTo(ex, ey + er * 0.55, ex + er, ey); }
        g.lineWidth = Math.max(1.2, lw * 1.3); g.strokeStyle = INK; g.lineCap = 'round'; g.stroke();
        if (squint > 0.5) { g.beginPath(); g.moveTo(ex + sg * er * 1.1, ey - er * 0.5); g.lineTo(ex + sg * er * 1.45, ey - er * 0.15); g.lineWidth = Math.max(1, lw * 0.8); g.stroke(); }
      }
      // brows: up for surprise, inner ends up for worry, down and in for strain
      const by = ey - r * (0.27 + 0.08 * Math.max(0, brow) + 0.04 * squint), inner = brow < 0 ? -brow * r * 0.1 : 0, pinch = squint * r * 0.05;
      g.beginPath();
      g.moveTo(ex - sg * r * 0.15, by - inner + pinch);                                // the inner end
      g.quadraticCurveTo(ex, by - r * 0.04, ex + sg * r * 0.16, by + r * 0.02);       // the outer end
      g.lineWidth = Math.max(1.4, r * 0.075); g.strokeStyle = c.hairCol ? mix(c.hairCol, '#2a2420', 0.35) : c.hair === 'bun' ? '#3a2c24' : HAIR; g.lineCap = 'round'; g.stroke();
      // frost: white rime thick along the brow and in spikes off it, and white tips on the upper lashes
      if (o.frost) {
        g.save(); g.globalAlpha = clamp(o.frost);
        g.lineWidth = Math.max(3, r * 0.15); g.strokeStyle = '#f7fbff'; g.stroke();
        g.lineWidth = Math.max(1, r * 0.03); g.strokeStyle = 'rgba(120,150,200,0.55)'; g.stroke();
        g.lineWidth = Math.max(1, r * 0.03);
        for (let k = 0; k < 5; k++) {
          const u = k / 4, bx = lerp(ex - sg * r * 0.15, ex + sg * r * 0.16, u), byy = lerp(by - inner + pinch, by + r * 0.02, u) - r * 0.01;
          g.beginPath(); g.moveTo(bx, byy); g.lineTo(bx + sg * r * 0.015 * (k % 2 ? 1 : -1), byy - r * (0.05 + 0.03 * (k % 2))); g.stroke();
        }
        if (open > 0.12) for (let k = -2; k <= 2; k++) {
          const lx = ex + k * er * 0.42, ly = ey - er * 1.25 * open;
          g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + k * er * 0.08, ly - er * 0.4); g.stroke();
        }
        g.restore();
      }
      // tears: a drop under the eye and a wet line down the cheek
      if (o.tears) {
        g.save(); g.globalAlpha = clamp(o.tears);
        g.strokeStyle = 'rgba(170,215,240,0.95)'; g.lineWidth = Math.max(1.5, r * 0.05);
        g.beginPath(); g.moveTo(ex + sg * er * 0.3, ey + er * 1.2); g.quadraticCurveTo(ex + sg * er * 0.6, ey + r * 0.35, ex + sg * er * 0.4, ey + r * 0.55); g.stroke();
        blob(g, ex + sg * er * 0.4, ey + r * 0.58, r * 0.05, r * 0.07, 'rgba(190,230,250,0.95)', 0);
        g.restore();
      }
    }
    // glasses, on the face's frame
    if (c.glasses) {
      g.lineWidth = Math.max(1.2, lw * 1.1); g.strokeStyle = '#2a2320';
      for (const sg of [-1, 1]) {
        if (Math.abs(side) > 0.78 && sg === -Math.sign(side)) continue;
        const ex = fx + sg * ex0 - side * r * 0.04;
        g.beginPath(); g.roundRect(ex - er * 1.55, ey - er * 1.25, er * 3.1, er * 2.4, er * 0.6); g.stroke();
      }
      g.beginPath(); g.moveTo(fx - ex0 + er * 1.55, ey - er * 0.3); g.quadraticCurveTo(fx, ey - er * 0.75, fx + ex0 - er * 1.55, ey - er * 0.3); g.stroke();
    }
    // the nose: a small curve toward where the face points
    g.beginPath(); g.moveTo(fx + side * r * 0.06, fy + r * 0.12); g.quadraticCurveTo(fx + side * r * 0.2 + r * 0.06, fy + r * 0.3, fx + side * r * 0.02, fy + r * 0.33);
    g.lineWidth = Math.max(1, r * 0.05); g.strokeStyle = INK; g.lineCap = 'round'; g.stroke();
    if (c.bindi) blob(g, fx, fy - r * 0.39, r * 0.055, r * 0.055, '#c0283a', 0);
    // the ill look: cool shadows under the eyes (pale 0..1)
    if (o.pale) {
      g.save(); g.globalAlpha = 0.4 * clamp(o.pale);
      for (const sg of [-1, 1]) { if (Math.abs(side) > 0.78 && sg === -Math.sign(side)) continue; const ex = fx + sg * ex0 - side * r * 0.04; g.beginPath(); g.ellipse(ex, ey + er * 1.35, er * 1.05, er * 0.42, 0, 0, PI); g.fillStyle = '#5d5a6a'; g.fill(); }
      g.restore();
    }
    if (c.mole) blob(g, fx + r * 0.5, fy + r * 0.3, r * 0.06, r * 0.06, '#3a2418', 0);   // his left cheek: the screen's right when he faces us
    // the mouth: four shapes (closed, small, wide, o) plus a grin and a gritted grimace; it never morphs between them in-between
    const mx = fx + side * r * 0.04, my = fy + r * 0.56, m = clamp(o.mouth || 0), smile = o.smile || 0;
    const lip = mix(c.lip || '#7e4535', '#8a8592', (o.pale || 0) * 0.9);
    // pale lips (the grey shows on lips as it does on palms): a full lower lip under the closed mouth's line
    if (o.pale && (o.shape || 'closed') === 'closed' && !(clamp(o.mouth || 0) >= 0.12 && !o.shape)) { g.beginPath(); g.ellipse(mx, my + r * 0.04, r * 0.16, r * 0.055, 0, 0, TAU); g.fillStyle = lip; g.fill(); }
    if (c.beard) {                                          // a short beard round the jaw and chin, cut away round the mouth, locked to the face
      g.save();
      const bc = c.hairCol || HAIR;
      g.beginPath();
      g.moveTo(-r * 0.92 + fx * 0.15, -r * 0.02); g.bezierCurveTo(-r * 0.9 + fx * 0.15, r * 0.6, -r * 0.5 + fx * 0.3, r * 1.08, fx * 0.4, r * 1.1);
      g.bezierCurveTo(r * 0.5 + fx * 0.3, r * 1.08, r * 0.9 + fx * 0.15, r * 0.6, r * 0.92 + fx * 0.15, -r * 0.02);
      g.lineTo(r * 0.78 + fx * 0.2, -r * 0.02); g.bezierCurveTo(r * 0.72 + fx * 0.2, r * 0.42, r * 0.42 + fx * 0.5, r * 0.5, mx + r * 0.26, my - r * 0.02);
      g.quadraticCurveTo(mx, my - r * 0.24, mx - r * 0.26, my - r * 0.02);
      g.bezierCurveTo(-r * 0.42 + fx * 0.5, r * 0.5, -r * 0.72 + fx * 0.2, r * 0.42, -r * 0.78 + fx * 0.2, -r * 0.02);
      g.closePath(); g.fillStyle = bc; g.fill();
      g.restore();
    }
    if (c.tache) {                                          // the moustache: one solid shape on the lip, locked to the face
      g.beginPath();
      g.moveTo(mx - r * 0.3, my - r * 0.08);
      g.quadraticCurveTo(mx - r * 0.2, my - r * 0.26, mx, my - r * 0.2);
      g.quadraticCurveTo(mx + r * 0.2, my - r * 0.26, mx + r * 0.3, my - r * 0.08);
      g.quadraticCurveTo(mx + r * 0.15, my - r * 0.06, mx, my - r * 0.1);
      g.quadraticCurveTo(mx - r * 0.15, my - r * 0.06, mx - r * 0.3, my - r * 0.08);
      g.closePath(); g.fillStyle = c.hairCol || HAIR; g.fill();
    }
    const shp = o.shape || (m < 0.12 ? 'closed' : m < 0.5 ? 'small' : 'wide');
    g.lineCap = 'round';
    if (shp === 'closed') {
      g.beginPath(); g.moveTo(mx - r * 0.17, my); g.quadraticCurveTo(mx, my + r * 0.14 * smile, mx + r * 0.17, my);
      g.lineWidth = Math.max(1.2, r * 0.06); g.strokeStyle = INK; g.stroke();
    } else if (shp === 'grin') {
      g.beginPath(); g.moveTo(mx - r * 0.24, my - r * 0.04); g.quadraticCurveTo(mx, my + r * 0.32, mx + r * 0.24, my - r * 0.04); g.closePath();
      g.fillStyle = '#5a2626'; g.fill(); g.lineWidth = Math.max(1, lw); g.strokeStyle = INK; g.stroke();
      g.save(); g.clip(); blob(g, mx, my - r * 0.02, r * 0.22, r * 0.07, '#fbf6ee', 0); g.restore();
    } else if (shp === 'chatter') {                         // chattering: both rows of teeth, the jaw a little apart (o.gap 0..1)
      const gp = clamp(o.gap || 0) * r * 0.09;
      g.beginPath(); g.roundRect(mx - r * 0.24, my - r * 0.09, r * 0.48, r * 0.18 + gp, r * 0.07);
      g.fillStyle = '#3a1c1c'; g.fill(); g.lineWidth = Math.max(1, lw); g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#fbf6ee';
      g.beginPath(); g.roundRect(mx - r * 0.21, my - r * 0.075, r * 0.42, r * 0.075, r * 0.03); g.fill();
      g.beginPath(); g.roundRect(mx - r * 0.21, my + gp + r * 0.005, r * 0.42, r * 0.07, r * 0.03); g.fill();
      g.strokeStyle = '#cfc6b8'; g.lineWidth = Math.max(0.7, lw * 0.5);
      for (const k of [-0.1, 0, 0.1]) { g.beginPath(); g.moveTo(mx + k * r, my - r * 0.075); g.lineTo(mx + k * r, my); g.stroke(); g.beginPath(); g.moveTo(mx + k * r, my + gp + r * 0.005); g.lineTo(mx + k * r, my + gp + r * 0.075); g.stroke(); }
      g.strokeStyle = INK; g.lineWidth = Math.max(1.2, lw * 1.1); g.lineCap = 'round';           // corners pulled down: cold, not a grin
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(mx + sd * r * 0.25, my + r * 0.02); g.quadraticCurveTo(mx + sd * r * 0.31, my + r * 0.1, mx + sd * r * 0.3, my + r * 0.2); g.stroke(); }
    } else if (shp === 'grit') {                            // teeth clenched, the corners pulled down
      g.beginPath(); g.roundRect(mx - r * 0.22, my - r * 0.07, r * 0.44, r * 0.15, r * 0.06);
      g.fillStyle = '#fbf6ee'; g.fill(); g.lineWidth = Math.max(1, lw); g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.moveTo(mx - r * 0.22, my + r * 0.005); g.lineTo(mx + r * 0.22, my + r * 0.005); g.lineWidth = Math.max(0.8, lw * 0.6); g.stroke();
    } else {
      const w = shp === 'o' ? r * 0.12 : shp === 'small' ? r * 0.15 : r * 0.21, h = shp === 'o' ? r * 0.15 : shp === 'small' ? r * 0.08 : r * 0.17;
      blob(g, mx, my + h * 0.2, w, h, '#5a2626', Math.max(1, lw * 0.9));
      if (shp === 'wide') { g.save(); g.beginPath(); g.ellipse(mx, my + h * 0.2, w, h, 0, 0, TAU); g.clip(); blob(g, mx, my - h * 0.7, w * 0.9, h * 0.45, '#fbf6ee', 0); g.restore(); }
    }
    // sweat on a cold night: a sheen on the forehead, beads on the forehead and temples, two at the upper lip's corners
    if (o.sweat) {
      g.save(); g.globalAlpha = 0.22 * clamp(o.sweat);
      g.beginPath(); g.ellipse(fx - r * 0.12, fy - r * 0.5, r * 0.3, r * 0.08, -0.15, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
      g.restore();
      g.save(); g.globalAlpha = clamp(o.sweat);
      const beads = [[-0.3, -0.47, 1], [0.1, -0.52, 0.9], [0.36, -0.42, 0.85], [-0.08, -0.4, 0.62], [-0.6, -0.2, 0.8], [0.62, -0.16, 0.7], [-0.2, 0.43, 0.5], [0.2, 0.44, 0.46]];
      for (const [bx, by, k] of beads) {
        const x = fx + bx * r, y = fy + by * r, s = r * 0.072 * k;
        g.beginPath(); g.moveTo(x, y - s * 1.6); g.quadraticCurveTo(x + s * 1.1, y + s * 0.2, x, y + s); g.quadraticCurveTo(x - s * 1.1, y + s * 0.2, x, y - s * 1.6);
        g.fillStyle = 'rgba(214,236,248,0.92)'; g.fill(); g.lineWidth = Math.max(0.7, s * 0.25); g.strokeStyle = 'rgba(80,110,130,0.55)'; g.stroke();
        blob(g, x - s * 0.3, y - s * 0.3, s * 0.3, s * 0.35, '#ffffff', 0);
      }
      g.restore();
    }
  }

  // ---------------------------------------------------------------- a body's landmarks (metres from the feet; u to screen right)
  function body(c, pose = {}) {
    const H = c.h, b = c.build || 1, r = 0.083 * H;
    const bow = clamp(pose.bow || 0), lean = pose.lean || 0, sitV = pose.sit;
    const hipV = sitV != null ? sitV + 0.08 : 0.5 * H - (pose.dip || 0);
    const trunk = (H - 2 * r - 0.04 * H) - 0.5 * H, trunkV = trunk * (1 - 0.62 * bow), shV = hipV + trunkV;
    const shW = 0.122 * H * b, hipW = 0.098 * H * b;
    const tilt = (v) => lean * (v - hipV);
    const headV = shV + (0.04 * H + r) * (1 - 0.8 * bow), headU = tilt(headV) + (pose.headDx || 0);
    const look = clamp(pose.look || 0, -1, 1);
    const A = {                                           // anchors for hands; 'l'/'r' variants are the screen's left/right
      chest: [tilt(shV - 0.1 * H), shV - 0.1 * H],
      heartR: [0.05 * H + tilt(shV - 0.11 * H), shV - 0.11 * H],          // the screen's right side of the chest (their left, facing us)
      heartL: [-0.05 * H + tilt(shV - 0.11 * H), shV - 0.11 * H],
      jawL: [headU - r * 0.62 + look * r * 0.3, headV - r * 0.62], jawR: [headU + r * 0.62 + look * r * 0.3, headV - r * 0.62],
      earL: [headU - r * 0.95 + look * r * 0.12, headV - r * 0.05], earR: [headU + r * 0.95 + look * r * 0.12, headV - r * 0.05],
      kneeL: [-hipW * 0.85, sitV != null ? (pose.sitFloor ? hipV + 0.24 : hipV - 0.02) : hipV * 0.5], kneeR: [hipW * 0.85, sitV != null ? (pose.sitFloor ? hipV + 0.24 : hipV - 0.02) : hipV * 0.5],
      lap: [0, hipV + 0.02], belly: [tilt(hipV + 0.12), hipV + 0.12],
    };
    return { H, b, r, bow, lean, sitV, hipV, shV, shW, hipW, tilt, headV, headU, A };
  }
  // a hand target: [u, v], or [anchor, du, dv]
  const target = (B, t) => (typeof t[0] === 'string' ? [B.A[t[0]][0] + (t[1] || 0), B.A[t[0]][1] + (t[2] || 0)] : t);

  // ---------------------------------------------------------------- the body
  function draw(g, X, Y, s, who, pose = {}) {   // (X, Y) the feet on screen, or pose.at puts the head there
    const c = typeof who === 'string' ? CAST[who] : who, lw = pose.lw ?? lwFor(s);
    const B = body(c, pose), { H, b, r, bow, lean, sitV, hipV, shV, shW, hipW, tilt } = B;
    // anchored by the head: pose.at = [x, y] puts the head's centre there and the feet wherever they fall (off the frame too)
    if (pose.at) { X = pose.at[0] - B.headU * s; Y = pose.at[1] + B.headV * s; }
    const P = (u, v) => [X + u * s, Y - v * s];
    const sh = { l: [-shW + tilt(shV), shV], r: [shW + tilt(shV), shV] };
    const hp = { l: [-hipW * 0.6, hipV], r: [hipW * 0.6, hipV] };
    const L = 0.18 * H;                                      // each arm bone
    g.save();

    // ---- legs, behind the trunk (a full sari hides them: only the feet show)
    const feet = pose.feet || { l: [-hipW * 0.7, 0], r: [hipW * 0.7, 0] };
    const legW0 = 0.091 * H * b * s, legW1 = 0.066 * H * s;
    if (sitV != null && !pose.sitFloor) {
      // seated, facing us: the thighs come toward us (short on screen), the knees a little apart, the shins down
      const kneeV = pose.sitFloor ? hipV + 0.22 : hipV - 0.02, kneeU = hipW * (pose.sitFloor ? 0.95 : 0.85);
      for (const sd of [-1, 1]) {
        const side = sd < 0 ? 'l' : 'r';
        const [fu, fv] = feet[side], hipP = P(sd * hipW * 0.6, hipV), kneeP = P(sd * kneeU, kneeV), footP = P(fu, fv);
        const col = c.sariFull ? c.sari : c.bottom;
        if (!c.sariFull) { limb(g, hipP, kneeP, footP, legW0 * 1.1, legW0, legW1 * 0.9, col, lw); blob(g, kneeP[0], kneeP[1], legW0 * 0.56, legW0 * 0.5, col, 0); }
        blob(g, footP[0] + sd * 0.02 * H * s, footP[1], 0.06 * H * s, 0.028 * H * s, c.shoe, lw);
      }
    } else if (!c.sariFull) {
      for (const side of ['l', 'r']) {
        const sd = side === 'l' ? -1 : 1, [hu, hv] = hp[side], [fu, fv] = feet[side];
        // seen from the front a knee bends toward us, not sideways: the leg is straight on screen, its knee a hair outward,
        // and a dip just shortens it (sideways bends crossed knees into an X or splayed them: reels 70 and 72)
        const hipP = P(hu, hv), footP = P(fu, fv), kneeP = [lerp(hipP[0], footP[0], 0.5) + sd * 0.006 * H * s, lerp(hipP[1], footP[1], 0.52)];
        limb(g, hipP, kneeP, footP, legW0, (legW0 + legW1) / 2, legW1, c.bottom, lw);
        blob(g, footP[0] + sd * 0.022 * H * s, footP[1], 0.062 * H * s, 0.03 * H * s, c.shoe, lw);
      }
    } else {
      for (const side of ['l', 'r']) { const [fu, fv] = feet[side]; const p = P(fu, fv); blob(g, p[0] + (side === 'l' ? -1 : 1) * 0.02 * H * s, p[1], 0.055 * H * s, 0.026 * H * s, c.shoe, lw); }
    }

    // ---- arms (solved in depth), drawn behind or in front of the trunk
    const handsT = pose.hands || {};
    const behindOf = (side) => !!(pose.behind && pose.behind[side]);
    const solved = {};
    for (const side of ['l', 'r']) {
      const [su, sv] = sh[side], out = side === 'l' ? -1 : 1;
      const t = handsT[side] ? target(B, handsT[side]) : [su + out * 0.05 * H, sv - 2 * L * 0.96];
      const dz = (pose.hz && pose.hz[side] != null) ? pose.hz[side] : (handsT[side] ? 0.12 * H / 1.7 : 0.02);
      solved[side] = arm3(su, sv, t[0], t[1], dz, L, out, H, pose.pole && pose.pole[side]);
    }
    const drawArm = (side) => {
      const [su, sv] = sh[side], j = solved[side], out = side === 'l' ? -1 : 1;
      const S = P(su, sv), E = P(j.e[0], j.e[1]), W = P(j.h[0], j.h[1]);
      const sleeve = (pose.tied || pose.jacketOff) ? c.inner : c.top, w0 = 0.082 * H * s * b * (c.puffer && !(pose.tied || pose.jacketOff) ? 1.12 : 1), w1 = 0.074 * H * s * (c.puffer && !(pose.tied || pose.jacketOff) ? 1.1 : 1), w2 = 0.062 * H * s;
      limb(g, S, E, W, w0, w1, w2, sleeve, lw);
      // the cuff at the wrist
      let ang = pose.ha && pose.ha[side] != null ? pose.ha[side] : Math.atan2(W[1] - E[1], W[0] - E[0]);
      if (pose.haTo && pose.haTo[side]) { const [a1, k] = pose.haTo[side], d = Math.atan2(Math.sin(a1 - ang), Math.cos(a1 - ang)); ang += d * clamp(k); }   // the wrist turns toward a1
      const cuff = [W[0] - cos(ang) * w2 * 0.35, W[1] - sin(ang) * w2 * 0.35];
      blob(g, cuff[0], cuff[1], w2 * 0.56, w2 * 0.56, (pose.tied || pose.jacketOff) ? (c.innerD || sleeve) : (c.topD || sleeve), lw * 0.8);
      if (pose.phoneEar === side || (pose.noHand && pose.noHand[side])) return { S, E, W, ang };
      const hpz = (pose.hp && pose.hp[side]) || 'open';
      const thumb = pose.thumb && pose.thumb[side] != null ? pose.thumb[side] : (side === 'l' ? -1 : 1);
      const gloved = c.glove && !(pose.bare && pose.bare[side]);
      hand(g, W[0], W[1], ang, 0.033 * H * s * (gloved ? 1.1 : 1), hpz, thumb, gloved ? c.glove : ashen(c.skin, pose.pale), lw, { pale: gloved ? 0 : pose.palePalm || 0 });
      return { S, E, W, ang };
    };
    const armOut = {};
    for (const side of ['l', 'r']) if (behindOf(side)) armOut[side] = drawArm(side);

    // ---- the trunk and its clothes
    const hemV = c.sariFull ? 0.05 : sitV != null ? hipV - 0.04 : hipV - 0.04 * H;
    const shL = P(sh.l[0] - 0.02 * H, sh.l[1] + 0.012 * H), shR = P(sh.r[0] + 0.02 * H, sh.r[1] + 0.012 * H);
    const waistV = hipV + 0.02;
    if (c.sariFull) {
      // the sari: from the waist to the feet, pleats in front, a gold border at the hem
      const skirtTop = hipV + 0.05, hw = hipW * 1.35;
      let sk;
      if (sitV != null) {
        // seated: the lap comes toward us (a wide band at the knees), then the sari falls to the ankles
        const kneeV = hipV - 0.02, ankle = 0.06;
        sk = [P(-hipW * 1.05 + tilt(skirtTop), skirtTop), P(hipW * 1.05 + tilt(skirtTop), skirtTop), P(hipW * 1.5, kneeV + 0.04), P(hipW * 1.42, kneeV - 0.06),
          P(hipW * 1.3, ankle), P(-hipW * 1.3, ankle), P(-hipW * 1.42, kneeV - 0.06), P(-hipW * 1.5, kneeV + 0.04)];
      } else sk = [P(-hipW * 1.05 + tilt(skirtTop), skirtTop), P(hipW * 1.05 + tilt(skirtTop), skirtTop), P(hw * 1.1, 0.04), P(-hw * 1.1, 0.04)];
      rounded(g, sk, c.sari, lw);
      g.save(); g.beginPath(); g.moveTo(...sk[0]); sk.slice(1).forEach((p) => g.lineTo(...p)); g.closePath(); g.clip();
      g.strokeStyle = c.sariD; g.lineWidth = Math.max(1, lw * 0.9);
      const hemV = sitV != null ? 0.06 : 0.04, pleatTop = sitV != null ? hipV - 0.05 : skirtTop - 0.12;
      for (const k of [-0.15, 0, 0.15]) { const a = P(k * hipW * 1.6, pleatTop), bb = P(k * hw * 1.4, hemV); g.beginPath(); g.moveTo(...a); g.lineTo(...bb); g.stroke(); }
      if (sitV != null) { g.beginPath(); g.moveTo(...P(-hipW * 1.35, hipV - 0.06)); g.quadraticCurveTo(...P(0, hipV - 0.1), ...P(hipW * 1.35, hipV - 0.06)); g.stroke(); }   // the knees' line
      g.fillStyle = c.border; g.fillRect(X - hw * 1.3 * s, Y - (hemV + 0.07) * s, hw * 2.6 * s, 0.06 * s);
      g.restore();
    }
    // the top (sweater, hoodie, jacket, blouse): a shirt's silhouette: sloping shoulders, straight sides, the hem
    {
      const fem = c.hair === 'bun' || c.hair === 'pony' || c.hair === 'long';
      const hemPv = c.sariFull ? hipV + 0.02 : hemV, waistV2 = lerp(hipV, shV, 0.28);
      const pt = (u, v) => P(u + tilt(v) * (v > hipV ? 1 : 0.3), v);
      const nkW = 0.05 * H, hemW = hipW + 0.03 * H, waistW = fem ? hipW + 0.0 : hipW + 0.02 * H;
      g.beginPath();
      g.moveTo(...pt(-nkW, shV + 0.025 * H));
      g.quadraticCurveTo(...pt(-shW * 0.7, shV + 0.022 * H), ...pt(-shW - 0.02 * H, shV - 0.005 * H));
      g.quadraticCurveTo(...pt(-shW - 0.045 * H, shV - 0.04 * H), ...pt(-shW - 0.035 * H, shV - 0.1 * H));
      g.lineTo(...pt(-waistW - 0.012 * H, waistV2));
      g.lineTo(...pt(-hemW, hemPv));
      g.quadraticCurveTo(...pt(0, hemPv - 0.012 * H), ...pt(hemW, hemPv));
      g.lineTo(...pt(waistW + 0.012 * H, waistV2));
      g.lineTo(...pt(shW + 0.035 * H, shV - 0.1 * H));
      g.quadraticCurveTo(...pt(shW + 0.045 * H, shV - 0.04 * H), ...pt(shW + 0.02 * H, shV - 0.005 * H));
      g.quadraticCurveTo(...pt(shW * 0.7, shV + 0.022 * H), ...pt(nkW, shV + 0.025 * H));
      g.quadraticCurveTo(...pt(0, shV + 0.005 * H), ...pt(-nkW, shV + 0.025 * H));
      g.closePath(); g.fillStyle = (pose.tied || pose.jacketOff) ? c.inner : c.top; g.fill(); g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke();
      // the shaded side, away from the light
      g.save(); g.clip(); g.fillStyle = (pose.tied || pose.jacketOff) ? (c.innerD || c.inner) : (c.topD || c.top); g.globalAlpha = 0.55;
      g.beginPath(); g.ellipse(...pt(shW * 1.1, lerp(hipV, shV, 0.5)), 0.12 * H * s, 0.4 * H * s, 0, 0, TAU); g.fill();
      g.globalAlpha = 1;
      // a puffer's quilting: soft horizontal seams across the body (the jacket only, never the top under it)
      if (c.puffer && !(pose.tied || pose.jacketOff)) {
        g.strokeStyle = c.topD || c.top; g.lineWidth = Math.max(1, lw * 0.9);
        for (let k = 1; k <= 4; k++) {
          const v = lerp(hemPv, shV, k / 5);
          g.beginPath(); g.moveTo(...pt(-hemW * 1.2, v + 0.006 * H)); g.quadraticCurveTo(...pt(0, v - 0.012 * H), ...pt(hemW * 1.2, v + 0.006 * H)); g.stroke();
        }
      }
      g.restore();
      // the open front: the top underneath shows between the jacket's two edges (open 0..1)
      const op = (pose.tied || pose.jacketOff || pose.back) ? 0 : clamp(pose.open || 0);   // seen from behind: no front
      if (op > 0 && c.inner) {
        const ow = 0.012 * H + 0.06 * H * op, ow2 = 0.016 * H + 0.085 * H * op;
        shape(g, [pt(-ow, shV + 0.015 * H), pt(ow, shV + 0.015 * H), pt(ow2, hemPv + 0.01 * H), pt(-ow2, hemPv + 0.01 * H)], c.inner, lw);
        g.strokeStyle = c.topD || c.top; g.lineWidth = Math.max(1.4, lw * 1.4);
        for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(...pt(sd * ow, shV + 0.015 * H)); g.lineTo(...pt(sd * ow2, hemPv + 0.01 * H)); g.stroke(); }
      } else if ((c.puffer || c.shell) && !(pose.tied || pose.jacketOff || pose.back)) {
        // the zip: a line down the front, the pull at its top
        g.strokeStyle = c.topD || INK; g.lineWidth = Math.max(1.2, lw * 1.2);
        g.beginPath(); g.moveTo(...pt(0, shV + 0.02 * H)); g.lineTo(...pt(0, hemPv + 0.006 * H)); g.stroke();
        const zp = pt(0, shV - 0.01 * H); blob(g, zp[0], zp[1], 0.008 * H * s, 0.014 * H * s, '#c9ccd3', Math.max(0.8, lw * 0.6));
      }
    }
    if (pose.tied && c.inner) {
      // the jacket tied round the waist: a band at the hips, the sleeves crossed in a knot in front, their ends hanging
      const tb = [P(-hipW * 1.25 + tilt(hipV + 0.05), hipV + 0.07), P(hipW * 1.25 + tilt(hipV + 0.05), hipV + 0.07),
        P(hipW * 1.35 + tilt(hipV - 0.05), hipV - 0.05), P(-hipW * 1.35 + tilt(hipV - 0.05), hipV - 0.05)];
      rounded(g, tb, c.top, lw);
      shape(g, [P(-0.02 * H + tilt(hipV), hipV + 0.04), P(0.035 * H + tilt(hipV), hipV + 0.03), P(0.05 * H + tilt(hipV - 0.2), hipV - 0.21), P(0.015 * H + tilt(hipV - 0.2), hipV - 0.2)], c.topD, lw);
      shape(g, [P(0.02 * H + tilt(hipV), hipV + 0.04), P(-0.035 * H + tilt(hipV), hipV + 0.03), P(-0.03 * H + tilt(hipV - 0.17), hipV - 0.18), P(0.0 * H + tilt(hipV - 0.17), hipV - 0.17)], c.top, lw);
      const kn = P(tilt(hipV + 0.02), hipV + 0.02); blob(g, kn[0], kn[1], 0.03 * H * s, 0.026 * H * s, c.topD, lw);
    }
    if (c.sariFull) {
      // the sari in the cardigan's open front: a teal panel from the neckline to the waist, the pallu's gold border across it
      // (a whole pallu over the cardigan read as a folder held to her chest)
      const fr = [P(-0.05 * H + tilt(shV), shV - 0.005), P(0.05 * H + tilt(shV), shV - 0.005), P(0.072 * H + tilt(hipV), hipV + 0.03), P(-0.072 * H + tilt(hipV), hipV + 0.03)];
      shape(g, fr, c.sari, lw);
      g.save(); g.beginPath(); fr.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.clip();
      g.strokeStyle = c.sariD; g.lineWidth = Math.max(1, lw * 0.8);
      for (const k of [0.25, 0.55]) { g.beginPath(); g.moveTo(...P(0.06 * H + tilt(shV), shV - k * 0.2)); g.lineTo(...P(-0.07 * H + tilt(shV), shV - 0.06 - k * 0.2)); g.stroke(); }   // soft folds
      g.strokeStyle = c.border; g.lineWidth = Math.max(1.5, 0.014 * H * s);
      g.beginPath(); g.moveTo(...P(0.07 * H + tilt(shV), shV - 0.03)); g.lineTo(...P(-0.08 * H + tilt(shV - 0.2), shV - 0.2)); g.stroke();
      g.restore();
      // the cardigan's open front edges, over the panel's sides
      g.strokeStyle = c.topD; g.lineWidth = Math.max(1.4, lw * 1.6);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(...P(sd * 0.05 * H + tilt(shV), shV - 0.005)); g.lineTo(...P(sd * 0.072 * H + tilt(hipV), hipV + 0.03)); g.stroke(); }
    }
    if (c.sash) {                                            // a reflective sash, shoulder to hip
      const sa = [P(-shW * 0.85 + tilt(shV), shV + 0.01), P(-shW * 0.45 + tilt(shV), shV + 0.01), P(hipW * 1.05 + tilt(hipV + 0.08), hipV + 0.12), P(hipW * 0.6 + tilt(hipV + 0.04), hipV + 0.06)];
      shape(g, sa, c.sash, lw);
      g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, 0.006 * H * s);
      g.beginPath(); g.moveTo(...P(-shW * 0.65 + tilt(shV), shV + 0.01)); g.lineTo(...P(hipW * 0.83 + tilt(hipV + 0.06), hipV + 0.09)); g.stroke();
    }
    if (c.inner && !c.puffer) {                              // the hoodie under the jacket: a cream panel down the front
      shape(g, [P(-0.05 * H + tilt(shV), shV - 0.005), P(0.05 * H + tilt(shV), shV - 0.005), P(0.07 * H + tilt(hemV) * 0.3, hemV + 0.03), P(-0.07 * H + tilt(hemV) * 0.3, hemV + 0.03)], c.inner, lw);
    }
    if (c.hood) {                                            // the hood lying behind the neck, and the drawstrings
      blob(g, ...P(tilt(shV), shV + 0.005), 0.085 * H * s, 0.04 * H * s, c.topD, lw);
      g.strokeStyle = '#f0ebe0'; g.lineWidth = Math.max(1.2, lw);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(...P(sd * 0.025 * H + tilt(shV), shV - 0.03)); g.lineTo(...P(sd * 0.03 * H + tilt(shV - 0.14), shV - 0.15)); g.stroke(); }
    }
    if (c.pack) {                                            // backpack straps over the shoulders
      g.strokeStyle = INK; g.lineWidth = 0.03 * H * s + 2 * lw;
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(...P(sd * 0.085 * H + tilt(shV), shV)); g.lineTo(...P(sd * 0.1 * H + tilt(hipV + 0.1), hipV + 0.12)); g.stroke(); }
      g.strokeStyle = c.pack; g.lineWidth = 0.03 * H * s;
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(...P(sd * 0.085 * H + tilt(shV), shV)); g.lineTo(...P(sd * 0.1 * H + tilt(hipV + 0.1), hipV + 0.12)); g.stroke(); }
    }
    if (c.collar) {                                          // the check shirt's collar at the neck
      for (const sd of [-1, 1]) shape(g, [P(tilt(shV), shV - 0.025), P(sd * 0.06 * H + tilt(shV), shV + 0.01), P(sd * 0.045 * H + tilt(shV), shV - 0.06)], c.collar, lw);
    }
    // the neck
    const neckTop = shV + 0.055 * H * (1 - bow), nk = P(tilt(shV), shV);
    const nw = 0.032 * H * s;
    const skinN = ashen(c.skin, pose.pale);
    if (!pose.back) { g.beginPath(); g.roundRect(nk[0] - nw, Y - neckTop * s, nw * 2, (neckTop - shV - 0.012 * H) * s, nw * 0.5); g.fillStyle = mix(skinN, '#3a2418', 0.18); g.fill(); }
    // the collar: the top's neckline over the neck's base
    if (!pose.back) {
      g.beginPath(); g.ellipse(nk[0], Y - (shV + 0.018 * H) * s, nw * 1.45, 0.016 * H * s, 0, 0, Math.PI);
      g.fillStyle = c.inner || c.top; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    }
    if (c.muffler) {                                         // the muffler round the neck, one end hanging
      rounded(g, [P(-0.07 * H + tilt(shV), shV + 0.04), P(0.07 * H + tilt(shV), shV + 0.04), P(0.08 * H + tilt(shV), shV - 0.03), P(-0.08 * H + tilt(shV), shV - 0.03)], c.muffler, lw);
      shape(g, [P(0.02 * H + tilt(shV), shV - 0.02), P(0.07 * H + tilt(shV), shV - 0.02), P(0.08 * H + tilt(shV - 0.3), shV - 0.3), P(0.035 * H + tilt(shV - 0.3), shV - 0.3)], c.muffler, lw);
      g.strokeStyle = c.mufflerD; g.lineWidth = Math.max(1, lw);
      for (const k of [0.1, 0.18]) { g.beginPath(); g.moveTo(...P(0.025 * H + tilt(shV), shV - 0.02 - k)); g.lineTo(...P(0.075 * H + tilt(shV), shV - 0.02 - k)); g.stroke(); }
    }
    if (c.hair === 'pony') {                                 // the ponytail over her left shoulder (the screen's right): one shape, locked to the head's side
      const ps = pose.back ? -1 : 1;                         // from behind, her left shoulder is the screen's left
      shape(g, [P(ps * 0.06 * H + tilt(neckTop), neckTop + 0.03), P(ps * 0.11 * H + tilt(neckTop), neckTop - 0.02), P(ps * 0.1 * H + tilt(shV - 0.16), shV - 0.18), P(ps * 0.06 * H + tilt(shV - 0.12), shV - 0.14)], HAIR, lw);
    }

    // ---- seated low with the knees up (on a bag on the floor): the thighs come at us, the knees sit in front of the body
    if (sitV != null && pose.sitFloor) {
      const col = c.bottom;
      for (const sd of [-1, 1]) {
        const side = sd < 0 ? 'l' : 'r', [fu, fv] = feet[side];
        const hipP = P(sd * hipW * 0.55, hipV), kneeP = P(sd * hipW * 0.85, hipV + 0.24), footP = P(fu, fv);
        limb(g, hipP, kneeP, footP, legW0 * 0.9, legW0 * 0.95, legW1 * 0.9, col, lw);
        blob(g, kneeP[0], kneeP[1], legW0 * 0.55, legW0 * 0.5, col, 0);
        blob(g, footP[0] + sd * 0.02 * H * s, footP[1], 0.06 * H * s, 0.03 * H * s, c.shoe, lw);
      }
    }

    // ---- the head
    const hc = P(B.headU, B.headV);
    const rs = r * s * (1 + bow * 0.1);
    head(g, hc[0], hc[1], rs, c, pose, lw);
    // a scarf wound round the neck and pulled up over the chin (Ava's), in front of the head; frost on it with o.frost
    if (c.scarf && !pose.back) {
      const lk = clamp(pose.look || 0, -1, 1), cx = hc[0] + lk * rs * 0.2, top = hc[1] + rs * (c.scarfUp ? 0.74 : 1.02) + (pose.nod || 0) * rs * 0.08;
      const sc = [[cx - rs * 1.0, top + rs * 0.05], [cx + rs * 1.0, top + rs * 0.05], [cx + rs * 1.12, top + rs * 0.62], [cx - rs * 1.12, top + rs * 0.62]];
      rounded(g, sc, c.scarf, lw);
      g.strokeStyle = c.scarfD; g.lineWidth = Math.max(1, lw);
      g.beginPath(); g.moveTo(cx - rs * 1.04, top + rs * 0.33); g.quadraticCurveTo(cx, top + rs * 0.42, cx + rs * 1.06, top + rs * 0.33); g.stroke();
      shape(g, [[cx + rs * 0.35, top + rs * 0.5], [cx + rs * 0.75, top + rs * 0.5], [cx + rs * 0.85, top + rs * 1.55], [cx + rs * 0.45, top + rs * 1.6]], c.scarf, lw);
      g.strokeStyle = c.scarfD; for (const k of [1.25, 1.4]) { g.beginPath(); g.moveTo(cx + rs * 0.45, top + rs * k); g.lineTo(cx + rs * 0.82, top + rs * (k - 0.02)); g.stroke(); }
      if (pose.frost) {                                       // breath frozen on the wool: white rime along its top edge
        g.save(); g.globalAlpha = clamp(pose.frost);
        for (let k = 0; k < 14; k++) { const u = k / 13; blob(g, lerp(cx - rs * 0.8, cx + rs * 0.8, u), top + rs * (0.08 + 0.05 * ((k * 7) % 3) / 2), rs * 0.07, rs * 0.045, '#f7fbff', 0); }
        g.restore();
      }
    }

    // ---- arms in front, then whatever the hands hold
    for (const side of ['l', 'r']) if (!behindOf(side)) armOut[side] = drawArm(side);
    if (pose.tele) {                                         // a phone held sideways in front of the chest, its back to us
      const side = pose.tele, a = armOut[side]; if (a) {
        const pw = 0.16 * H * s * 0.55, ph = 0.08 * H * s * 0.55, dir = side === 'l' ? 1 : -1;
        const px = a.W[0] + dir * pw * 0.42, py = a.W[1] - ph * 0.1;
        g.save(); g.translate(px, py); g.rotate(pose.teleRot || 0);
        g.beginPath(); g.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.18); g.fillStyle = '#262b36'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
        blob(g, -dir * pw * 0.32, -ph * 0.22, ph * 0.08, ph * 0.08, '#4a5060', 0);   // the camera
        g.restore();
        hand(g, a.W[0], a.W[1], a.ang, 0.033 * H * s, 'fist', side === 'l' ? -1 : 1, ashen(c.skin, pose.pale), lw);
      }
    }
    if (pose.phoneEar) {                                     // a phone at the ear: upright beside the cheek, the hand round its lower half
      const side = pose.phoneEar, a = armOut[side]; if (a) {
        const dir = side === 'l' ? -1 : 1, pw = 0.03 * H * s, ph = 0.1 * H * s;
        g.save(); g.translate(a.W[0] - dir * pw * 0.1, a.W[1] - ph * 0.38); g.rotate(dir * 0.12);
        const big = pose.phoneBig || 1;
        g.beginPath(); g.roundRect(-pw * big / 2, -ph * big / 2, pw * big, ph * big, pw * big * 0.35); g.fillStyle = pose.phoneCol || '#262b36'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
        g.restore();
        const gl = c.glove && !(pose.bare && pose.bare[side]);
        hand(g, a.W[0], a.W[1], -Math.PI / 2 + dir * 0.15, 0.033 * H * s * (gl ? 1.1 : 1), 'fist', -dir, gl ? c.glove : ashen(c.skin, pose.pale), lw);
      }
    }
    g.restore();
    return { head: hc, r: rs, arms: armOut, P, sh, hipV, shV, B };
  }

  window.PEOPLE = { CAST, EXTRAS, INK, draw, body, head, hand, limb, blob, shape, rounded, ik, arm3, lwFor, mix };
})();
