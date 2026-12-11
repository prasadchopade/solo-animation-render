// film/film.js — reel 77, The Quiet Heart Attack. One canvas, one shot at a time, every shot a pure function of t.
// The clock is the placed voice (film/words.js): each shot starts and ends on its line's words, so a re-voice re-times the
// picture by itself. People are drawn by film/people.js, places by film/world.js.
// Safe zones: key content inside x 80–950, y 269–1536.
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, PP = window.PEOPLE, WD = window.WORLD;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn', '400 30px Bahn', '600 30px Mono', '600 42px Mono'];
  const TAU = Math.PI * 2, PI = Math.PI;

  // ---------------------------------------------------------------- the voice's clock
  const W = (pid) => K.words(pid);
  const ph = (pid) => W(pid)[0].t0;                                  // a line's first word
  const pe = (pid) => W(pid)[W(pid).length - 1].t1;                  // its end
  const wt = (pid, i) => W(pid)[Math.min(i, W(pid).length - 1)].t0;  // its word number i
  const we = (pid, i) => W(pid)[Math.min(i, W(pid).length - 1)].t1;
  // a mouth for a speaking character: open on each word's vowels, closed between words (3 shapes + closed, never in-between)
  function mouth(t, pid) {
    for (const w of W(pid)) {
      if (t < w.t0 - 0.02 || t > w.t1) continue;
      const d = w.t1 - w.t0, n = Math.max(1, Math.round(d / 0.17)), u = (t - w.t0) / d * n, f = u - Math.floor(u);
      const o = Math.sin(PI * clamp(f * 1.35)) * (0.55 + 0.45 * ((Math.floor(u) * 7 + w.w.length) % 3) / 2);
      return o;
    }
    return 0;
  }
  const mouthShape = (o) => (o < 0.15 ? 'closed' : o < 0.55 ? 'small' : 'wide');

  // ---------------------------------------------------------------- motion: key poses with minimum-jerk eases, holds, settles
  const mj = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
  const ease = (a, b, t) => mj((t - a) / (b - a));
  // keys: [[t, value], ...] (numbers or arrays): holds between keys, a minimum-jerk move into each key over `dur` before it
  function key(t, keys, dur = 0.45) {
    let v = keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [tk, vk] = keys[i], d = keys[i][2] ?? dur, u = ease(tk - d, tk, t);
      if (u <= 0) break;
      v = Array.isArray(v) ? v.map((x, j) => lerp(x, vk[j], u)) : lerp(v, vk, u);
    }
    return v;
  }
  // a small overshoot and settle after a move lands at t0 (amp in the value's units)
  const settle = (t, t0, amp, f = 3.2, damp = 7) => (t < t0 ? 0 : amp * Math.sin(TAU * f * (t - t0)) * Math.exp(-damp * (t - t0)));
  // blinks: a seeded schedule per person, each blink three frames
  function blink(t, seed) {
    const r = C.mulberry32(seed); let x = r() * 2;
    while (x < t + 1) { if (t >= x && t < x + 0.1) return 1 - Math.sin(PI * (t - x) / 0.1); x += 2.4 + r() * 2.6; }
    return 1;
  }

  // ---------------------------------------------------------------- the story's times (from the voice)
  const T = {};
  function times() {
    T.door0 = wt('n02', 7) - 0.1; T.door1 = pe('n02') + 0.28;   // "Find them" over the four; "before the doors close" on the doors
    T.doorsOpen = T.door0 + 0.3;                        // the doors part in the door shot
    T.ring0 = T.doorsOpen + 0.35; T.ring1 = pe('n03') + 0.95;   // the ring runs from the doors opening to the pick
    T.stu0 = T.door1; T.fan0 = ph('f01b') - 0.62; T.aun0 = ph('a01') - 0.22; T.girl0 = pe('a01') + 0.12; T.pick0 = ph('n03') - 0.3;
    T.in0 = T.ring1 + 0.05;                            // inside, the doors closing
    T.wide0 = T.ring1 + 1.05;                          // the carriage: all four aboard, the train pulling out
    T.dec0 = ph('n05') - 0.08; T.decFan = wt('n05', 9) - 0.06; T.six = pe('n05') + 0.08; T.decGirl = ph('n06') - 0.1;
    T.rev0 = pe('n06') + 0.12; T.strip0 = pe('n07') + 0.2; T.signs0 = pe('n08') + 0.18; T.win0 = pe('n09') + 0.22;
    T.dbl0 = pe('n10') + 0.15; T.ex0 = pe('n11') + 0.12; T.ex1 = pe('a02') + 0.08; T.call0 = pe('f04f') + 0.08; T.stn0 = T.call0 + 1.0;
    T.last0 = T.stn0 + 0.6; T.end = C.bt('end');
  }

  // ---------------------------------------------------------------- type on the canvas
  const probeBox = (kind, x0, y0, x1, y1) => { if (window.PROBE) window.PROBE.push({ kind, x0, y0, x1, y1 }); };
  function title(g, lines, x, y, size, o = {}) {
    g.save(); g.font = `700 condensed ${size}px Bahn`; g.textBaseline = 'alphabetic'; g.fillStyle = o.col || '#fbfaf6';
    lines.forEach((ln, i) => probeBox('title', x, y + i * size * 0.96 - size * 0.74, x + g.measureText(ln).width, y + i * size * 0.96 + size * 0.05));
    g.shadowColor = 'rgba(8,10,20,0.6)'; g.shadowBlur = size * 0.18; g.shadowOffsetY = size * 0.03;
    lines.forEach((ln, i) => g.fillText(ln, x, y + i * size * 0.96));
    g.restore();
  }
  // a quote under its speaker: white on a dark rounded plate, inside the safe area (x 80–950)
  function quote(g, text, cx, y, size = 50, a = 1) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.font = `600 semi-condensed ${size}px Bahn`; g.textBaseline = 'middle';
    const w = g.measureText(text).width, pad = size * 0.42, x0 = clamp(cx - w / 2 - pad, 80, 950 - w - 2 * pad);
    probeBox('quote', x0, y - size * 0.72, x0 + w + 2 * pad, y + size * 0.72);
    g.fillStyle = 'rgba(12,14,24,0.82)'; g.beginPath(); g.roundRect(x0, y - size * 0.72, w + 2 * pad, size * 1.44, size * 0.3); g.fill();
    g.fillStyle = '#fbfaf6'; g.fillText(text, x0 + pad, y + size * 0.04);
    g.restore();
  }
  // a number in a white ring above a head
  function tag(g, n, x, y, R = 34, a = 1) {
    if (a <= 0) return;
    probeBox('tag', x - R * 1.07, y - R * 1.07, x + R * 1.07, y + R * 1.07);
    g.save(); g.globalAlpha = a;
    g.beginPath(); g.arc(x, y, R, 0, TAU); g.fillStyle = 'rgba(14,16,26,0.78)'; g.fill(); g.lineWidth = R * 0.14; g.strokeStyle = '#fbfaf6'; g.stroke();
    g.font = `700 condensed ${R * 1.35}px Bahn`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fbfaf6'; g.fillText(String(n), x, y + R * 0.06);
    g.restore();
  }
  // the doors' ring: it drains clockwise from the doors opening to the pick; a door glyph in the middle
  function ring(g, t, x, y, R) {
    const u = clamp((t - T.ring0) / (T.ring1 - T.ring0)), left = 1 - u;
    g.save();
    g.beginPath(); g.arc(x, y, R, 0, TAU); g.fillStyle = 'rgba(14,16,26,0.78)'; g.fill();
    g.lineWidth = R * 0.2; g.strokeStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.arc(x, y, R * 0.82, 0, TAU); g.stroke();
    const warn = left < 0.3 ? 0.5 + 0.5 * Math.sin(TAU * 3 * t) : 0;
    g.strokeStyle = left < 0.3 ? `rgb(255,${Math.round(120 - 60 * warn)},80)` : '#ffd23e'; g.lineCap = 'round';
    if (left > 0.002) { g.beginPath(); g.arc(x, y, R * 0.82, -PI / 2, -PI / 2 + TAU * left); g.stroke(); }
    // the glyph: a doorway with two leaves, each with a window, sliding shut as the time runs out (two plain bars read as pause)
    const fw = R * 0.86, fh = R * 0.98, open = clamp(left * 1.15), lw = Math.max(1.5, R * 0.05);
    g.lineWidth = lw; g.strokeStyle = '#fbfaf6'; g.strokeRect(x - fw / 2, y - fh / 2, fw, fh);
    g.fillStyle = 'rgba(255,210,62,0.35)'; g.fillRect(x - fw / 2 + lw, y - fh / 2 + lw, fw - 2 * lw, fh - 2 * lw);   // the lit gap between the leaves
    const leaf = (fw / 2 - lw) * (1 - 0.72 * open);
    for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? x - fw / 2 + lw : x + fw / 2 - lw - leaf;
      g.fillStyle = '#fbfaf6'; g.fillRect(x0, y - fh / 2 + lw, leaf, fh - 2 * lw);
      g.fillStyle = '#1c2233'; g.fillRect(x0 + leaf * 0.22, y - fh / 2 + fh * 0.16, leaf * 0.56, fh * 0.3);
    }
    g.restore();
  }

  // ---------------------------------------------------------------- the four, posed (shared by the shots)
  const SK = { student: 860, fan: 770, aunty: 780, girl: 860 };
  // the student: runs in over the first second, skids, folds over with a hand on his chest, panting
  function studentPose(t, o = {}) {
    const stop = 1.05, fold = ease(stop - 0.05, stop + 0.5, t);
    const runK = 1 - ease(stop - 0.35, stop + 0.05, t), ph0 = t * TAU * 2.6;
    const pant = t > stop ? 0.5 + 0.5 * Math.sin(TAU * 2.2 * t) : 0;
    const sw = Math.sin(ph0);
    // the folded pose's hand targets, resolved to numbers, so the hands travel continuously from the run into the fold
    const base = { bow: 0.45, dip: 0.12 }, B = PP.body(PP.CAST.student, base);
    const chestT = [B.A.chest[0] - 0.03, B.A.chest[1]], kneeT = [B.A.kneeR[0], B.A.kneeR[1] + 0.05];
    const runL = [-0.1 - 0.03 * sw, 0.98 + 0.2 * sw], runR = [0.11 - 0.03 * sw, 0.98 - 0.2 * sw];
    const f2 = mj(fold);
    return {
      bow: lerp(0.2, 0.45, fold) + 0.03 * pant + settle(t, stop + 0.5, 0.04), dip: lerp(0.04, 0.12, fold), lean: lerp(0.05 * Math.sin(ph0), 0, fold),
      hands: { l: [lerp(runL[0], chestT[0], f2), lerp(runL[1], chestT[1], f2)], r: [lerp(runR[0], kneeT[0], f2), lerp(runR[1], kneeT[1], f2)] },
      hz: { l: lerp(0.08 + 0.26 * Math.sin(ph0), 0.16, fold), r: lerp(0.08 - 0.26 * Math.sin(ph0), 0.3, fold) },
      hp: { l: fold > 0.5 ? 'flat' : 'fist', r: fold > 0.5 ? 'open' : 'fist' },
      flush: 1, mouth: 0.55 + 0.35 * pant, shape: o.shape || (pant > 0.5 ? 'wide' : 'small'),
      eyes: blink(t, 11) * (0.8 - 0.15 * pant), nod: lerp(-0.1, -0.35, fold), brow: 0.25, look: o.look ?? 0,
      runK, ph0,
    };
  }
  function fanPose(t, o = {}) {
    const shake = o.shake ? 0.09 * Math.sin(TAU * 4.5 * (t - o.shake)) * clamp(1 - (t - o.shake) / 1.0) * (t > o.shake ? 1 : 0) : 0;
    return {
      hands: { l: ['chest', -0.1, 0.1], r: ['heartR', 0, 0.01] }, hz: { l: 0.3, r: 0.13 }, hp: { l: 'fist', r: 'fist' }, tele: 'l',
      squint: o.squint ?? 1, shape: o.shape || 'grit', brow: -0.6, look: 0.12, tilt: shake, eyes: 1, mouth: o.mouth || 0,
    };
  }
  function auntyPose(t, o = {}) {
    const rub = 0.012, toJaw = o.jaw || 0;
    const chest = ['chest', rub * Math.cos(t * 2.1), 0.02 + rub * Math.sin(t * 2.1)];
    const jaw = ['jawR', 0.045, -0.02];
    const hr = toJaw > 0 ? [lerp(PP.body(PP.CAST.aunty, {}).A.chest[0], 0, 0), 0] : null;
    return {
      hands: { l: ['earL', -0.035, -0.085], r: toJaw > 0.5 ? jaw : chest }, pole: { l: [0.35, 0.8, -0.3] }, hz: { l: 0.04, r: toJaw > 0.5 ? 0.1 : 0.14 },
      hp: { l: 'fist', r: 'strip' }, phoneEar: 'l', thumb: { r: 1 },
      sweat: o.sweat ?? 0.8, pale: 0.9, palePalm: 0.3, look: -0.1, eyes: blink(t, 23) * 0.72, brow: -0.3,
      mouth: o.mouth || 0, shape: o.shape, smile: o.smile ?? -0.1,
    };
  }
  // her hand goes from her chest to her jaw (u 0..1) on an arc, the strip still in it: the elbow drops and swings out to her side
  // (the default pole folded it across her body into an X), and the wrist turns so the strip sticks out away from her face
  function jawMove(p, u, arc = 0.07) {
    const B = PP.body(PP.CAST.aunty, p), a0 = B.A.chest, a1 = B.A.jawR;
    p.hands.r = [lerp(a0[0] + 0.01, a1[0] + 0.02, u) + arc * Math.sin(PI * u), lerp(a0[1] + 0.02, a1[1] - 0.03, u)];
    p.hz = { ...p.hz, r: lerp(0.14, 0.1, u) };
    p.pole = { ...(p.pole || {}), r: [0.65, 0.95, -0.12] };
    p.haTo = { r: [-0.35, mj(u)] };
    p.hp = { ...p.hp, r: 'strip' };
  }
  function girlPose(t, o = {}) {
    // a sob: a quick catch of breath, then a slow fall, every couple of seconds
    const k = ((t * 0.55) % 1), sob = k < 0.12 ? Math.sin(PI * k / 0.12) : 0;
    return {
      sit: 0.3, sitFloor: 1, feet: { l: [-0.14, 0], r: [0.16, 0] },
      hands: { l: ['heartL', 0.0, 0.1 + 0.01 * sob], r: ['kneeR', -0.03, 0.07] }, hz: { l: 0.16, r: 0.34 }, hp: { l: 'flat', r: 'fist' }, tele: 'r',
      tears: 1, brow: -0.8, eyes: blink(t, 41) * 0.6, look: 0.1, nod: 0.5 - 0.08 * sob, mouth: 0.1 + 0.25 * sob, shape: sob > 0.3 ? 'small' : 'closed', smile: -0.4,
      at: [0, -6 * sob],
    };
  }
  // the 2x2 group: back row the fan (2) and the aunty (3), front row the student (1) and the girl (4)
  const GROUP = { fan: [296, 768], aunty: [762, 778], student: [262, 1208], girl: [796, 1232] };
  function group(g, t, o = {}) {
    const zoom = o.zoom || 1, cx = 540, cy = 1000;
    const Z = (p) => [cx + (p[0] - cx) * zoom, cy + (p[1] - cy) * zoom];
    const fan = fanPose(t), aun = auntyPose(t), gl = girlPose(t);
    PP.draw(g, 0, 0, SK.fan * zoom, 'fan', { ...fan, at: Z(GROUP.fan) });
    PP.draw(g, 0, 0, SK.aunty * zoom, 'aunty', { ...aun, at: Z(GROUP.aunty) });
    const st = studentPose(t);
    // coming up the last stairs at a run (the stairwell is right in front of you, bottom left): he rises into the frame,
    // arms pumping, and arrives at his place by 1.05 s
    const arrive = ease(-0.6, 1.05, t), sp = 1, sx = lerp(300, GROUP.student[0], arrive), sy = lerp(1455, GROUP.student[1], arrive) - (st.runK > 0 ? 16 * Math.abs(Math.sin(st.ph0)) : 0);
    PP.draw(g, 0, 0, SK.student * zoom * sp, 'student', { ...st, at: Z([sx, sy]) });
    if (o.rail !== false) WD.stairRail(g, zoom);
    PP.draw(g, 0, 0, SK.girl * zoom, 'girl', { ...gl, at: Z([GROUP.girl[0], GROUP.girl[1] + gl.at[1]]) });
    if (o.tags !== false) {
      const a = o.tagA ?? 1, R = 34;
      const hr = (who, k = 1) => 0.083 * PP.CAST[who].h * SK[who] * zoom * k;
      const at = (who, x, y, sd, k = 1) => Z([x + sd * hr(who, k) * 0.78, y - hr(who, k) * 0.98]);
      tag(g, 1, ...at('student', sx, sy, -1, sp), R, a); tag(g, 2, ...at('fan', GROUP.fan[0], GROUP.fan[1], -1), R, a);
      tag(g, 3, ...at('aunty', GROUP.aunty[0], GROUP.aunty[1], 1), R, a); tag(g, 4, ...at('girl', GROUP.girl[0], GROUP.girl[1], 1), R, a);
    }
  }

  // ---------------------------------------------------------------- shot 1: frame 0 and the train arriving behind you
  function shotGroup(g, t) {
    WD.platform(g, { horizon: 1000, stairX: 300, stairs: false, boardX: 580, boardY: 505, boardMsg: t < T.doorsOpen ? 'TRAIN ARRIVING' : 'DOORS OPEN' });
    group(g, t);
    // the train's headlight sweeps across from behind you, then its windows flicker past as it slows
    const arr0 = 1.4, arr1 = T.doorsOpen - 0.35;
    if (t > arr0 - 0.3 && t < arr1 + 0.4) {
      const u = clamp((t - arr0) / 0.9), slow = clamp((t - arr0) / (arr1 - arr0));
      const strobe = slow < 1 ? Math.max(0, Math.sin(TAU * lerp(7, 1.2, slow) * (t - arr0))) * (1 - slow) : 0;
      WD.trainLight(g, u, strobe, 1 - clamp((t - arr1) / 0.4));
    }
    title(g, ["WHO'S HAVING A", 'HEART ATTACK?'], 80, 380, 104);
  }

  // ---------------------------------------------------------------- shot 2: the doors open; the ring starts; far down, the thief
  function shotDoors(g, t) {
    const u = t - T.door0;
    WD.doors(g, t, { open: ease(T.doorsOpen - 0.2, T.doorsOpen + 0.45, t), push: u * 0.02 });
    // the thief at the platform's far end: half the size of anyone else, soft, under a lamp, sipping (a cameo, never named)
    const sip = key(t, [[0, 0], [T.door0 + 0.35, 1, 0.3], [T.door0 + 0.8, 0, 0.3]]);
    WD.soft(g, 1.6, (c2) => PP.draw(c2, 0, 0, 92, 'thief', { at: [858, 1046], hands: { r: ['jawR', -0.03 - 0.05 * (1 - sip), -0.02 - 0.1 * (1 - sip)] }, hz: { r: 0.12 }, hp: { r: 'fist' }, look: -0.3, eyes: 1 }), 'thief');
    // the ring appears round the door's light, then holds its place for the rest of the countdown
    const k = ease(T.doorsOpen, T.doorsOpen + 0.3, t);
    if (k > 0) { g.save(); g.globalAlpha = k; ring(g, t, 410, 640, 96 * lerp(0.7, 1, k)); g.restore(); }
    title(g, ['FIND THEM BEFORE', 'THE DOORS CLOSE'], 80, 360, 88);
  }


  // ---------------------------------------------------------------- the close-ups: one person each, the platform soft behind
  function softPlatform(g, t, o = {}) {
    WD.soft(g, 7, (c2) => { const dx = clamp(o.dx || 0, -120, 120); c2.translate(540, 960); c2.scale(1.42, 1.42); c2.translate(-540 + dx, -960 + (o.dy || 0)); WD.platform(c2, { horizon: 1000, stairs: false, board: false }); }, 'bg');
  }
  const push = (t, t0, t1, a = 1, b = 1.05) => lerp(a, b, ease(t0, t1 + 0.6, t));
  function shotStudent(g, t) {
    softPlatform(g, t, { dx: 120 });
    const k = push(t, T.stu0, T.fan0), st = studentPose(t + 2);   // he has been panting for a few seconds
    const look = key(t, [[T.stu0, -0.1], [ph('s01') - 0.05, 0.05, 0.3]]);
    const o = mouth(t, 's01'), grin = t > ph('s01') - 0.08 && t < pe('s01') + 0.2;
    PP.draw(g, 0, 0, 1500 * k, 'student', { ...st, at: [520, 930 + (grin ? -20 * ease(ph('s01') - 0.1, ph('s01') + 0.2, t) : 0)],
      nod: grin ? -0.25 : -0.35, look, shape: grin ? (o > 0.15 ? mouthShape(o) : 'grin') : st.shape, mouth: grin ? o : st.mouth });
    WD.stairRail(g, 1.6);
    tag(g, 1, 300, 640, 40);
    quote(g, '“Made it, made it!”', 520, 1478, 56, ease(ph('s01') - 0.1, ph('s01') + 0.1, t));
  }
  function shotFan(g, t) {
    softPlatform(g, t, { dx: 300 });
    const k = push(t, T.fan0, T.aun0);
    const o = mouth(t, 'f01b'), speaking = t > ph('f01b') - 0.05 && t < pe('f01b') + 0.1;
    const press = key(t, [[T.fan0, 0], [ph('f01b'), 0.03, 0.25], [pe('f01b'), 0.03]]);
    const p = fanPose(t, { shake: T.fan0 + 0.05, squint: speaking ? 0.6 : 1, shape: speaking && o > 0.15 ? mouthShape(o) : 'grit', mouth: o });
    p.hands.r = ['heartR', -0.01, 0.01 - press];
    PP.draw(g, 0, 0, 1450 * k, 'fan', { ...p, at: [545, 760] });
    tag(g, 2, 300, 620, 40);
    quote(g, '“My heart can’t take this!”', 515, 1478, 52, ease(ph('f01b') - 0.1, ph('f01b') + 0.1, t));
  }
  function shotAunty(g, t) {
    softPlatform(g, t, { dx: -260 });
    const k = push(t, T.aun0, T.girl0);
    const o = mouth(t, 'a01'), speaking = t > ph('a01') - 0.05 && t < pe('a01') + 0.1;
    // her hand drifts up from her chest to her jaw as she says "samosa"
    const jaw = ease(wt('a01', 4) - 0.1, wt('a01', 4) + 0.45, t);
    const p = auntyPose(t, { mouth: o, shape: speaking && o > 0.15 ? 'small' : 'closed', smile: speaking ? 0.2 : -0.1, sweat: 0.85 });
    if (jaw > 0) jawMove(p, jaw, 0.06);
    PP.draw(g, 0, 0, 1500 * k, 'aunty', { ...p, at: [535, 900] });
    tag(g, 3, 790, 625, 40);
    quote(g, '“No, no, I’m fine. Must be that samosa.”', 515, 1478, 52, ease(ph('a01') - 0.1, ph('a01') + 0.1, t));
  }
  function shotGirl(g, t) {
    softPlatform(g, t, { dx: -120 });
    const k = push(t, T.girl0, T.pick0);
    const p = girlPose(t + 0.35);
    PP.draw(g, 0, 0, 1450 * k, 'girl', { ...p, at: [540, 860 + p.at[1] * 1.6] });
    tag(g, 4, 790, 600, 40);
  }
  function shotPick(g, t) {
    WD.platform(g, { horizon: 1000, stairs: false, boardX: 580, boardY: 505, boardMsg: 'DOORS OPEN' });
    group(g, t, { zoom: lerp(1, 1.03, ease(T.pick0, T.ring1, t)) });
    title(g, ['WHO IS IT?'], 80, 420, 128);
  }


  // ---------------------------------------------------------------- inside: the doors shut, the train moves
  // how far the train has gone (px of the near city layer) and how fast, from the doors shutting to the next station
  function travel(t) {
    const t0 = T.in0 + 0.9, t1 = T.stn0 - 0.2;                     // pulls out, runs, brakes into the next station
    if (t < t0) return { x: 0, v: 0 };
    const acc = 1.4, dec = 1.6, vmax = 1;
    const tt = t - t0, D = t1 - t0;
    const v = tt < acc ? tt / acc : tt > D - dec ? Math.max(0, (D - tt) / dec) : vmax;
    // distance: integral of the trapezoid speed (px: 900 a second at full speed)
    let x = 0;
    if (tt < acc) x = 0.5 * tt * tt / acc;
    else if (tt < D - dec) x = 0.5 * acc + (tt - acc);
    else { const r = Math.min(dec, tt - (D - dec)); x = 0.5 * acc + (D - dec - acc) + (r - 0.5 * r * r / dec); }
    return { x: x * 900, v };
  }
  function shotDoorsShut(g, t) {
    const close = ease(T.ring1 - 0.05, T.ring1 + 0.55, t), tr = travel(t);
    const jolt = settle(t, T.in0 + 0.9, 6, 2.2, 5);
    g.save(); g.translate(jolt, 0);
    WD.doorsInside(g, t, { close, travel: tr.x * 0.6 });
    g.restore();
    label(g, "TIME'S UP", 540, 380, ease(T.ring1 - 0.05, T.ring1 + 0.2, t));
  }
  // the carriage's people: who sits or stands where, posed for time t (shared by the inside shots)
  const SEATV = 0.47;
  function carriageWide(g, t, o = {}) {
    const tr = travel(t), cam = o.cam || { x: 0, k: 1 };
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: cam.k, x: cam.x, at: o.stopAt ?? 0.4 });
  }
  // all four aboard, as the train pulls out: the student at a pole, the girl and the aunty on the bench, the fan by the door
  function shotAboard(g, t) {
    const tr = travel(t), lurch = settle(t, T.in0 + 0.9, 10, 1.6, 4);
    g.save(); g.translate(lurch, 0);
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: 1, x: 0, poles: [] });
    const sw = 1 + 0.03 * ease(T.wide0, T.dec0, t);
    // seated at the wall (smaller), standing in the aisle (nearer, bigger)
    PP.draw(g, 0, 0, 520, 'girl', { sit: SEATV, feet: { l: [-0.11, 0], r: [0.11, 0] }, at: [372, 840], hands: { l: ['lap', -0.04, 0.1], r: ['lap', 0.06, 0.12] }, hz: { l: 0.3, r: 0.3 }, hp: { l: 'fist', r: 'fist' }, tele: 'r', nod: 0.45, eyes: 0.6, tears: 0.6, brow: -0.6 });
    PP.draw(g, 0, 0, 520, 'aunty', { ...auntySeat(t, { eyes: 0.4, tilt: 0.08 }), at: [622, 846] });
    const pS = { at: [150, 790], hands: { l: [-0.3, 1.75], r: ['chest', 0.06, -0.12] }, hz: { l: 0.12, r: 0.28 }, hp: { r: 'fist' }, tele: 'r', behind: { l: 1 }, noHand: { l: 1 }, mouth: 0.25, shape: 'small', flush: 0.4, look: 0.2 };
    poleAt(g, 'student', pS, 600 * sw, 'l', 22);
    const R1 = PP.draw(g, 0, 0, 600 * sw, 'student', pS);
    poleGrip(g, R1.arms.l.W, 'student', 600 * sw, 1);
    const pF = { at: [848, 790], hands: { l: ['chest', -0.1, 0.06], r: [0.03, 1.8] }, hz: { l: 0.3, r: 0.12 }, hp: { l: 'fist' }, tele: 'l', behind: { r: 1 }, noHand: { r: 1 }, look: -0.1, nod: 0.3, gazeY: 0.8 };
    poleAt(g, 'fan', pF, 600 * sw, 'r', 22);
    const R2 = PP.draw(g, 0, 0, 600 * sw, 'fan', pF);
    poleGrip(g, R2.arms.r.W, 'fan', 600 * sw, -1);
    tag(g, 1, 150, 640, 34); tag(g, 4, 372, 720, 34); tag(g, 3, 622, 726, 34); tag(g, 2, 848, 640, 34);
    g.restore();
  }
  // a pole behind a person, at the x their raised hand will reach (drawn before them), and the hand round it (after them)
  function poleAt(g, who, pose, s, side, w = 26) {
    const B = PP.body(PP.CAST[who], pose), tg = pose.hands[side], x = pose.at[0] + (tg[0] - B.headU) * s;
    g.fillStyle = PP.INK; g.fillRect(x - w / 2, -10, w, 1940); g.fillStyle = WD.PAL.pole; g.fillRect(x - w / 2 + 4, -10, w - 8, 1940); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x - w / 2 + 8, -10, 4, 1940);
  }
  function poleGrip(g, W, who, s, thumb) {
    PP.hand(g, W[0], W[1], -PI / 2 + 0.1 * thumb, 0.033 * PP.CAST[who].h * s, 'fist', thumb, PP.CAST[who].skin, PP.lwFor(s));
  }
  function shotRunner(g, t) {
    const tr = travel(t);
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: 1.55, x: -380, poles: [] });
    const laugh = 0.5 + 0.5 * Math.sin(TAU * 3 * t);
    const pR = { at: [520, 820], hands: { l: [-0.3, 1.7], r: ['chest', 0.06, -0.12] }, hz: { l: 0.12, r: 0.28 },
      hp: { l: 'fist', r: 'fist' }, tele: 'r', look: 0.15, eyes: 0.4, mouth: 0.45 + 0.3 * laugh, shape: 'grin', flush: 0.25, nod: 0.15, behind: { l: 1 }, noHand: { l: 1 } };
    poleAt(g, 'student', pR, 1250, 'l', 34);                    // the pole he holds, behind him; his fist round it
    const R = PP.draw(g, 0, 0, 1250, 'student', pR);
    poleGrip(g, R.arms.l.W, 'student', 1250, 1);
    tag(g, 1, 300, 560, 40);
    label(g, 'RAN FOR THE TRAIN', 520, 1460, ease(T.dec0 + 0.1, T.dec0 + 0.35, t));
  }
  function phoneScreen(g, x, y, w, h, draw) {
    g.save(); g.beginPath(); g.roundRect(x - 10, y - 10, w + 20, h + 20, 34); g.fillStyle = '#1b1f2a'; g.fill(); g.lineWidth = 5; g.strokeStyle = PP.INK; g.stroke();
    g.beginPath(); g.roundRect(x, y, w, h, 26); g.clip(); draw(g); g.restore();
  }
  // a phone in someone's two hands, seen as they see it: forearms in from below (nearer, wider), palms behind the phone with
  // their edges round its sides, thumbs on the glass. land: held sideways (both ends gripped); else upright, typing
  function povPhone(g, x, y, w, h, o, draw) {
    const lw = 4, sk = o.skin, sides = [-1, 1];
    const wrist = (sd) => o.land ? [sd < 0 ? x - 6 : x + w + 6, y + h * 0.86] : [sd < 0 ? x + w * 0.1 : x + w * 0.9, y + h + 26];
    const elbow = (sd) => o.land ? [sd < 0 ? x - 330 : x + w + 330, 2060] : [sd < 0 ? x - 300 : x + w + 300, 2100];
    for (const sd of sides) {                                   // forearms, then their cuffs
      const W2 = wrist(sd), E2 = elbow(sd), M = [lerp(E2[0], W2[0], 0.5), lerp(E2[1], W2[1], 0.5)];
      PP.limb(g, E2, M, W2, 230, 170, 116, o.sleeve, lw);
      const a = Math.atan2(W2[1] - E2[1], W2[0] - E2[0]), cx = W2[0] - Math.cos(a) * 46, cy = W2[1] - Math.sin(a) * 46;
      g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.roundRect(-22, -66, 44, 132, 14); g.fillStyle = o.cuff; g.fill(); g.lineWidth = lw; g.strokeStyle = PP.INK; g.stroke(); g.restore();
    }
    for (const sd of sides) {                                   // palms behind the phone: only their edges show round it
      const [px, py] = o.land ? [sd < 0 ? x + 8 : x + w - 8, y + h * 0.56] : [sd < 0 ? x + 26 : x + w - 26, y + h * 0.8];
      PP.blob(g, px, py, o.land ? 64 : 74, o.land ? 112 : 120, sk, lw);
    }
    phoneScreen(g, x, y, w, h, draw);
    for (const sd of sides) {                                   // thumbs on the glass, pointing in and up
      const [tx, ty, ta] = o.land ? [sd < 0 ? x + 30 : x + w - 30, y + h * 0.74, sd < 0 ? -0.75 : -PI + 0.75] : [sd < 0 ? x + 34 : x + w - 40, y + h * (sd < 0 ? 0.86 : 0.97), sd < 0 ? -0.95 : -PI + 0.6];
      g.save(); g.translate(tx, ty); g.rotate(ta);
      g.beginPath(); g.roundRect(-14, -27, 104, 54, 27); g.fillStyle = sk; g.fill(); g.lineWidth = lw; g.strokeStyle = PP.INK; g.stroke();
      g.beginPath(); g.roundRect(56, -16, 26, 32, 10); g.fillStyle = PP.mix(sk, '#ffffff', 0.35); g.fill();   // the nail
      g.restore();
    }
  }
  function shotFanSix(g, t) {
    const tr = travel(t), six = T.six;
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: 1.5, x: 300 });
    if (t < six + 0.05) {
      // the match on his phone, as he sees it (our own drawing: no channel, no logo): his grey sleeves, the check shirt's cuffs
      const X = 240, Y = 820, Wd = 600, Hd = 345;
      povPhone(g, X, Y, Wd, Hd, { land: 1, skin: PP.CAST.fan.skin, sleeve: PP.CAST.fan.top, cuff: PP.CAST.fan.collar }, (c) => {
        c.translate(X, Y); c.scale(Wd / 660, Hd / 380);
        c.fillStyle = '#3f8f3a'; c.fillRect(0, 0, 660, 380);
        c.fillStyle = '#5aa64f'; for (let i = 0; i < 6; i++) c.fillRect(i * 120, 0, 60, 380);
        c.fillStyle = '#d9c79a'; c.fillRect(290, 80, 80, 260);
        const ball = ease(T.decFan, six, t);
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(lerp(350, 630, ball), lerp(200, 20, ball) - 120 * Math.sin(PI * ball), 12, 0, TAU); c.fill();
        c.fillStyle = 'rgba(10,14,30,0.8)'; c.fillRect(0, 320, 660, 60);
        c.font = '600 34px Mono'; c.fillStyle = '#ffffff'; c.fillText('IND 248/6   NEED 4 OFF 2', 60, 362);
        const sx = ease(six - 0.35, six - 0.2, t);
        if (sx > 0) { c.save(); c.globalAlpha = sx; c.font = '700 condensed 170px Bahn'; c.fillStyle = '#ffd23e'; c.strokeStyle = '#1b1f2a'; c.lineWidth = 10; c.textAlign = 'center';
          c.strokeText('SIX!', 330, 240); c.fillText('SIX!', 330, 240); c.restore(); }
      });
      label(g, 'WATCHING THE CRICKET', 520, 1450, ease(T.decFan + 0.05, T.decFan + 0.3, t));
    } else {
      const up = ease(six - 0.15, six + 0.15, t);
      PP.draw(g, 0, 0, 1300, 'fan', { at: [520, 880 - 30 * up], hands: { l: ['chest', -0.12, 0.1], r: ['earR', 0.04, 0.02 + 0.16 * up] }, hz: { l: 0.3, r: 0.2 }, pole: { r: [0.3, 0.1, 0.1] },
        hp: { l: 'fist', r: 'fist' }, tele: 'l', eyes: 0.5, shape: 'grin', mouth: 0.9, brow: 0.6, look: 0 });
      tag(g, 2, 300, 560, 40);
    }
  }
  function shotGirlHeart(g, t) {
    const tr = travel(t);
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: 1.5, x: -120 });
    // her phone, as she sees it, in her hands (denim sleeves, the cream hoodie's cuffs): a message that ends it, and the reply she types
    const X = 330, Y = 640, Wd = 420, Hd = 538;
    povPhone(g, X, Y, Wd, Hd, { skin: PP.CAST.girl.skin, sleeve: PP.CAST.girl.top, cuff: PP.CAST.girl.inner }, (c) => {
      c.translate(X, Y); c.scale(Wd / 500, Hd / 640);
      c.fillStyle = '#f3f1ee'; c.fillRect(0, 0, 500, 640);
      c.fillStyle = '#e1dcd5'; c.beginPath(); c.roundRect(30, 80, 340, 100, 26); c.fill();
      c.font = '600 semi-condensed 40px Bahn'; c.fillStyle = '#20232c'; c.fillText('it’s over. sorry.', 56, 144);
      brokenHeart(c, 250, 320, 92);
      const typed = 'fine. whatever.'.slice(0, Math.floor(clamp((t - T.decGirl - 0.2) / 0.9) * 15));
      c.fillStyle = '#4f6fa8'; c.beginPath(); c.roundRect(180, 440, 290, 90, 26); c.fill();
      c.font = '600 semi-condensed 38px Bahn'; c.fillStyle = '#ffffff'; c.fillText(typed, 202, 498);
    });
    label(g, 'HEARTBROKEN', 520, 1450, ease(T.decGirl + 0.05, T.decGirl + 0.3, t));
  }
  // the reveal: she sits by the door, eyes shut, head back against the partition; a slow push in
  function auntySeat(t, o = {}) {
    return { sit: SEATV, feet: { l: [-0.12, 0], r: [0.12, 0] }, hands: { l: ['lap', -0.08, 0.06], r: o.r || ['chest', 0.01 * Math.cos(t * 1.7), 0.02 + 0.01 * Math.sin(t * 1.7)] },
      hz: { l: 0.25, r: 0.14 }, hp: { l: 'open', r: o.hpR || 'strip' }, thumb: { r: 1 },
      eyes: o.eyes ?? 0, sweat: o.sweat ?? 0.9, pale: 0.9, palePalm: 0.3, tilt: o.tilt ?? 0.12, nod: -0.25, brow: -0.35, look: -0.15, smile: -0.15 };
  }
  function shotReveal(g, t) {
    const tr = travel(t), u = ease(T.rev0, T.strip0 + 0.4, t);
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: lerp(2.5, 2.8, u), x: 175 });
    const s = lerp(1500, 1720, u), p = auntySeat(t);
    const B = PP.body(PP.CAST.aunty, p);
    PP.draw(g, 0, 0, s, 'aunty', { ...p, at: [530, lerp(820, 800, u)] });
    const a = ease(ph('n07') + 0.05, ph('n07') + 0.4, t);
    if (a > 0) { tag(g, 3, 820, 430, 46, a); label(g, 'THE HEART ATTACK', 520, 1356, a, '#ff6b4a'); }
    label(g, 'NOTHING LIKE THE FILMS', 520, 1476, ease(wt('n07', 13) - 0.05, wt('n07', 13) + 0.15, t));
  }
  // a heart broken in two, drawn (an emoji font differs between machines)
  function brokenHeart(c, x, y, R) {
    const heart = (dx, side) => {
      c.save(); c.translate(dx, 0); c.beginPath();
      c.moveTo(x, y + R * 0.95);
      c.bezierCurveTo(x - R * 1.25, y + R * 0.1, x - R * 0.95, y - R * 0.95, x, y - R * 0.35);
      c.bezierCurveTo(x + R * 0.95, y - R * 0.95, x + R * 1.25, y + R * 0.1, x, y + R * 0.95);
      c.closePath(); c.save(); c.clip();
      // the crack: each half keeps its own side of a zigzag
      c.beginPath(); const zz = [[x + R * 0.05, y - R * 0.4], [x - R * 0.12, y - R * 0.05], [x + R * 0.1, y + R * 0.25], [x - R * 0.04, y + R]];
      if (side < 0) { c.moveTo(x - 2 * R, y - 2 * R); zz.forEach((p) => c.lineTo(...p)); c.lineTo(x - 2 * R, y + 2 * R); }
      else { c.moveTo(x + 2 * R, y - 2 * R); zz.forEach((p) => c.lineTo(...p)); c.lineTo(x + 2 * R, y + 2 * R); }
      c.closePath(); c.fillStyle = '#e0344a'; c.fill(); c.restore(); c.restore();
    };
    heart(-R * 0.08, -1); heart(R * 0.08, 1);
  }
  // a label: a key word on screen (muted viewers follow the story)
  function label(g, text, cx, y, a = 1, col = '#fbfaf6', size = 76) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.font = `700 condensed ${size}px Bahn`; g.textBaseline = 'middle';
    const w = g.measureText(text).width, pad = size * 0.34, hh = size * 0.68, x0 = clamp(cx - w / 2 - pad, 80, 950 - w - 2 * pad);
    probeBox('label', x0, y - hh, x0 + w + 2 * pad, y + hh);
    g.fillStyle = 'rgba(12,14,24,0.85)'; g.beginPath(); g.roundRect(x0, y - hh, w + 2 * pad, 2 * hh, size * 0.24); g.fill();
    g.fillStyle = col; g.fillText(text, x0 + pad, y + size * 0.05);
    g.restore();
  }


  // ---------------------------------------------------------------- her signs, close
  // place a person so a body anchor lands on a screen point (scale s)
  function placeAt(who, pose, s, anchor, x, y) {
    const B = PP.body(PP.CAST[who], pose), A = typeof anchor === 'string' ? B.A[anchor] : anchor;
    return [x - (A[0] - B.headU) * s, y + (A[1] - B.headV) * s];
  }
  function shotStrip(g, t) {
    const tr = travel(t);
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: 3.4, x: 150 });
    // her face and her hand with the strip in one frame: the face clear of the top bar
    const k = lerp(1, 1.04, ease(T.strip0, T.signs0, t)), s = 1900 * k;
    const p = auntySeat(t, {});
    p.hands.r = ['chest', 0.012 * Math.cos(t * 2.1), 0.03 + 0.012 * Math.sin(t * 2.1)];
    PP.draw(g, 0, 0, s, 'aunty', { ...p, at: placeAt('aunty', p, s, 'chest', 520, 1250) });
    const a = ease(wt('n08', 8) - 0.05, wt('n08', 8) + 0.15, t);
    label(g, 'ACIDITY?', 540, 1440, a);
  }
  // a ring round a sign as it is named, and its word beside it
  function signRing(g, x, y, R, a, text, lx, ly) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a;
    g.lineWidth = 9; g.strokeStyle = '#ffd23e'; g.setLineDash([]); g.beginPath(); g.arc(x, y, R * lerp(1.25, 1, a), 0, TAU); g.stroke();
    g.restore();
    label(g, text, lx, ly, a, '#ffd23e');
  }
  function shotSigns(g, t) {
    const tr = travel(t);
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: 2.6, x: 175 });
    // her face, lower in the frame, the three signs' words stacked above her head as each is named, a ring on each sign
    const s = 1900, jawT = wt('n09', 21), toJaw = ease(jawT - 0.4, jawT + 0.1, t);
    const p = auntySeat(t, { eyes: 0.15, sweat: 1 });
    if (toJaw > 0) jawMove(p, toJaw, 0.06);
    const at = [530, 905];
    const R = PP.draw(g, 0, 0, s, 'aunty', { ...p, at });
    const r = 0.083 * PP.CAST.aunty.h * s, hand = R.arms.r.W;
    signRing(g, at[0] - r * 0.02, at[1] - r * 0.42, r * 0.56, ease(wt('n09', 8) - 0.05, wt('n09', 8) + 0.15, t), 'SWEATING', 515, 340);
    signRing(g, at[0] - r * 0.1, at[1] + r * 0.36, r * 0.44, ease(wt('n09', 15) - 0.05, wt('n09', 15) + 0.15, t), 'GREY', 515, 452);
    signRing(g, hand[0] - r * 0.05, hand[1] - r * 0.12, r * 0.44, ease(jawT - 0.05, jawT + 0.15, t), 'JAW', 515, 564);
  }
  // she leans her head on the window, eyes shut; the route map: nine stops to hers
  function shotWindow(g, t) {
    const tr = travel(t);
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: 2.1, x: 120, stops: 9, at: 1 });
    const s = 1800, p = auntySeat(t, { tilt: 0.28, sweat: 0.9 });
    PP.draw(g, 0, 0, s, 'aunty', { ...p, at: [600, 975] });
    // the route map, big, top: her stop at the far end; the nine stops under it; what waiting costs, at "the longer she waits"
    g.save(); g.translate(130, 330); WD.routeMap(g, 0, 0, 820, 9, 1, t); g.restore();
    g.save(); g.font = '600 30px Mono'; g.fillStyle = '#fbfaf6'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; g.fillText('HOME', 860, 470); g.restore();
    label(g, '9 STOPS TO LIE DOWN', 515, 556, ease(T.win0 + 0.2, T.win0 + 0.45, t));
    const lk = ease(wt('n10', 8) - 0.1, wt('n10', 8) + 0.12, t), lk2 = ease(wt('n10', 11) - 0.1, wt('n10', 11) + 0.12, t);
    label(g, 'THE LONGER SHE WAITS,', 515, 1378, lk, '#fbfaf6', 64);
    label(g, 'THE MORE HEART SHE CAN LOSE', 515, 1478, lk2, '#ff6b4a', 64);
  }
  // the fan looks up from the match at her, back down, and up again: and the phone comes down
  function shotDouble(g, t) {
    const tr = travel(t);
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: 1.6, x: -60 });
    // four key poses: down at the match; a glance at her; back down; up again, and this time he holds it, and the phone comes down
    const t0 = T.dbl0, D = T.ex0 - t0;
    const k1 = t0 + 0.25, k2 = t0 + Math.min(0.75, D * 0.25), k3 = t0 + Math.min(1.3, D * 0.45), k4 = t0 + Math.min(1.75, D * 0.6);
    const look = key(t, [[t0, 0.1], [k1, 0.1], [k2, -0.55, 0.22], [k3, 0.1, 0.22], [k4, -0.62, 0.16]]);
    const nod = key(t, [[t0, 0.35], [k1, 0.35], [k2, -0.05, 0.22], [k3, 0.35, 0.22], [k4, -0.1, 0.16]]);
    const gazeY = key(t, [[t0, 0.8], [k1, 0.8], [k2, 0, 0.2], [k3, 0.8, 0.2], [k4, 0, 0.14]]);
    const wide = ease(k4 - 0.05, k4 + 0.15, t), down = ease(k4 + 0.2, k4 + 0.7, t);
    const pD = { at: [560, 840], hands: { l: ['chest', -0.08, lerp(0.08, -0.14, down)], r: [0.2, 1.78] } };
    poleAt(g, 'fan', pD, 1350, 'r', 34);
    const R = PP.draw(g, 0, 0, 1350, 'fan', { at: [560, 840], hands: { l: ['chest', -0.08, lerp(0.08, -0.14, down)], r: [0.2, 1.78] }, hz: { l: lerp(0.3, 0.2, down), r: 0.12 },
      hp: { l: 'fist', r: 'fist' }, tele: 'l', look, nod, gaze: look * 1.4, gazeY, eyes: lerp(0.8, 1, wide), brow: lerp(-0.05, 0.6, wide) + settle(t, k4 + 0.1, 0.08),
      mouth: 0.18 * wide, shape: wide > 0.5 ? 'small' : 'closed', smile: lerp(0.1, -0.15, wide), behind: { r: 1 }, noHand: { r: 1 } });
    poleGrip(g, R.arms.r.W, 'fan', 1350, -1);
    tag(g, 2, 300, 560, 40);
  }
  // the exchange: over his shoulder as he crouches by her; then his face
  function shotAsk(g, t) {
    const tr = travel(t);
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: 2.2, x: 150 });
    const open = ease(ph('f03') + 0.2, ph('f03') + 0.5, t), o = mouth(t, 'a02');
    const p = auntySeat(t, { eyes: open * 0.7, sweat: 0.9, tilt: lerp(0.12, 0.04, open) });
    p.look = lerp(-0.15, 0.35, open); p.gaze = 0.5; p.mouth = o; p.shape = o > 0.15 ? 'small' : 'closed'; p.smile = 0.05;
    PP.draw(g, 0, 0, 1900, 'aunty', { ...p, at: [600, 820] });
    PP.draw(g, 0, 0, 2300, 'fan', { at: [150, 1330], back: 1 });
    quote(g, '“Aunty, you okay?”', 515, 1478, 52, ease(ph('f03') - 0.08, ph('f03') + 0.1, t) * (1 - ease(ph('a02') - 0.15, ph('a02') - 0.05, t)));
    quote(g, '“Just acidity.”', 515, 1478, 52, ease(ph('a02') - 0.05, ph('a02') + 0.1, t));
  }
  function shotTell(g, t) {
    const tr = travel(t);
    // he is crouched by her seat (her eye line): the bench across the aisle sits behind his shoulders; the phone is put away
    WD.carriage(g, t, { travel: tr.x, speed: tr.v, k: 1.8, x: -200, y: 70 });
    const o = Math.max(mouth(t, 'f04a'), mouth(t, 'f04f'));
    PP.draw(g, 0, 0, 1700, 'fan', { at: [520, 820], lean: 0.06, look: -0.25, gaze: -0.4, eyes: 1, brow: -0.55, mouth: o, shape: o > 0.15 ? mouthShape(o) : 'closed', smile: -0.15 });
    tag(g, 2, 300, 520, 40);
    const a1 = ease(ph('f04a') - 0.05, ph('f04a') + 0.1, t), a2 = ease(ph('f04f') - 0.05, ph('f04f') + 0.1, t);
    quote(g, '“That’s not acidity.”', 515, 1388, 52, a1);
    quote(g, '“My brother said the same thing, Aunty.”', 515, 1486, 44, a2);
  }
  // his phone: calling 112 (our own call screen)
  function shotCall(g, t) {
    const tr = travel(t);
    WD.soft(g, 8, (c2) => WD.carriage(c2, t, { travel: tr.x, speed: tr.v, k: 1.8, x: 100 }), 'bg');
    const u = ease(T.call0, T.call0 + 0.3, t);
    g.save(); g.translate(540, 1000 + 80 * (1 - u)); g.rotate(-0.05);
    // his right hand round the phone: the forearm in from below, the palm behind it, four fingertips round its left edge, the thumb
    // along its right edge
    const sk = PP.CAST.fan.skin, lw = 4;
    PP.limb(g, [420, 1100], [300, 760], [150, 470], 240, 200, 160, PP.CAST.fan.top, lw);
    g.save(); g.translate(170, 520); g.rotate(Math.atan2(470 - 760, 150 - 300)); g.beginPath(); g.roundRect(-26, -86, 52, 172, 16); g.fillStyle = PP.CAST.fan.collar; g.fill(); g.lineWidth = lw; g.strokeStyle = PP.INK; g.stroke(); g.restore();
    g.beginPath(); g.roundRect(-262, 40, 520, 440, 120); g.fillStyle = sk; g.fill(); g.lineWidth = lw; g.strokeStyle = PP.INK; g.stroke();
    phoneScreen(g, -230, -420, 460, 840, (c) => {
      c.fillStyle = '#1d2433'; c.fillRect(-240, -430, 480, 860);
      c.font = '600 34px Mono'; c.fillStyle = '#9fb0c8'; c.textAlign = 'center'; c.fillText('CALLING', 0, -230);
      c.font = '700 condensed 190px Bahn'; c.fillStyle = '#ffffff'; c.fillText('112', 0, -60);
      const dots = Math.floor(((t - T.call0) * 3) % 4); c.font = '600 40px Mono'; c.fillStyle = '#9fb0c8'; c.fillText('·'.repeat(dots), 0, 10);
      c.beginPath(); c.arc(0, 250, 70, 0, TAU); c.fillStyle = '#e0473e'; c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(-38, 238, 76, 24, 12); c.fill();
    });
    for (const [fy, fw] of [[70, 40], [150, 44], [230, 44], [310, 40]]) {          // fingertips curled round the left edge
      g.beginPath(); g.roundRect(-256, fy, fw + 26, 66, 30); g.fillStyle = sk; g.fill(); g.lineWidth = lw; g.strokeStyle = PP.INK; g.stroke();
    }
    PP.limb(g, [262, 470], [238, 330], [176, 214], 84, 70, 58, sk, lw);           // the thumb along the right edge
    g.beginPath(); g.ellipse(184, 228, 16, 22, -0.5, 0, TAU); g.fillStyle = PP.mix(sk, '#ffffff', 0.35); g.fill();
    g.restore();
  }
  // the next station: the doors open; then you, on the platform, with her strip in your hand
  function shotStation(g, t) {
    const open = 1 - ease(T.stn0 + 0.1, T.stn0 + 0.6, t);
    WD.doorsInside(g, t, { close: open, travel: 0, msg: 'NEXT STATION', time: '18:47' });
  }
  function shotLast(g, t) {
    const tr0 = T.last0, go = clamp((t - tr0 - 0.3) / 3);
    // everything behind your hand is soft: the platform, the train pulling out, the bench, the three of them
    WD.soft(g, 2.4, (c) => {
      WD.platform(c, { horizon: 1000, stairs: false, board: false });
      WD.trainSide(c, 0, 640, 1080, 520, 300 * go * go);
      const ps = 520;
      PP.draw(c, 0, 0, ps * 0.86, 'guard', { at: [800, 700], lean: -0.12, hands: { l: [-0.3, 1.05], r: [0.18, 0.86] }, hz: { l: 0.3, r: 0.05 }, hp: { l: 'open', r: 'open' }, look: -0.55, gaze: -0.8, brow: -0.25 });
      WD.bench(c, 560, 1180, 640);
      PP.draw(c, 0, 0, ps, 'aunty', { ...auntySeat(t, { eyes: 0.6, sweat: 0.7, tilt: 0.05, r: ['lap', 0.08, 0.06], hpR: 'open' }), at: [460, 842] });
      PP.draw(c, 0, 0, ps, 'fan', { at: [672, 838], sit: SEATV, feet: { l: [-0.13, 0], r: [0.13, 0] }, hands: { l: ['kneeL', 0.03, 0.06], r: ['earR', 0.035, -0.085] }, hz: { l: 0.2, r: 0.04 },
        pole: { r: [0.0, 0.62, -0.42] }, phoneEar: 'r', hp: { l: 'open' }, look: -0.45, gaze: -0.6, brow: -0.45 });
    }, 'bg');
    // your hand, close and sharp: her strip, one tablet gone
    yourHandStrip(g, 560, 1390, t);
    title(g, ['NOW YOU’VE', 'SEEN ONE TOO.'], 80, 390, 110);
  }
  function yourHandStrip(g, x, y, t) {
    const lift = ease(T.last0, T.last0 + 0.5, t);
    g.save(); g.translate(x, y + 140 * (1 - lift));
    // the sleeve from the bottom right, the hand open, palm up, pointing up and to the left
    PP.limb(g, [430, 560], [300, 330], [120, 120], 200, 185, 165, '#4d5a3a', 5);
    PP.hand(g, 60, 70, -2.25, 95, 'open', 1, '#b07a52', 5);
    // the strip lying across the palm: five pockets, the first torn open and empty
    g.save(); g.translate(-40, -50); g.rotate(-0.6);
    g.beginPath(); g.roundRect(-150, -52, 300, 104, 12); g.fillStyle = PP.INK; g.fill();
    g.beginPath(); g.roundRect(-144, -46, 288, 92, 10); g.fillStyle = '#dfe5ea'; g.fill();
    for (let k = 0; k < 5; k++) {
      const bx = -104 + k * 52;
      if (k === 0) { PP.blob(g, bx, 0, 20, 24, '#aeb8c2', 3); g.strokeStyle = '#6e7882'; g.lineWidth = 4; g.beginPath(); g.moveTo(bx - 13, -10); g.lineTo(bx + 4, 2); g.lineTo(bx - 6, 14); g.stroke(); }
      else PP.blob(g, bx, 0, 20, 24, '#f6f8fa', 3);
    }
    g.restore();
    g.restore();
  }

  // ---------------------------------------------------------------- the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); times(); },
    run(t, b, S) {
      const g = S.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#10131c'; g.fillRect(0, 0, 1080, 1920); g.save();
      if (t < T.door0) shotGroup(g, t);
      else if (t < T.door1) shotDoors(g, t);
      else if (t < T.fan0) shotStudent(g, t);
      else if (t < T.aun0) shotFan(g, t);
      else if (t < T.girl0) shotAunty(g, t);
      else if (t < T.pick0) shotGirl(g, t);
      else if (t < T.ring1) shotPick(g, t);
      else if (t < T.wide0) shotDoorsShut(g, t);
      else if (t < T.dec0) shotAboard(g, t);
      else if (t < T.decFan) shotRunner(g, t);
      else if (t < T.decGirl) shotFanSix(g, t);
      else if (t < T.rev0) shotGirlHeart(g, t);
      else if (t < T.strip0) shotReveal(g, t);
      else if (t < T.signs0) shotStrip(g, t);
      else if (t < T.win0) shotSigns(g, t);
      else if (t < T.dbl0) shotWindow(g, t);
      else if (t < T.ex0) shotDouble(g, t);
      else if (t < T.ex1) shotAsk(g, t);
      else if (t < T.call0) shotTell(g, t);
      else if (t < T.stn0) shotCall(g, t);
      else if (t < T.last0) shotStation(g, t);
      else shotLast(g, t);
      g.restore();
      // the ring, small, top right, from the doors opening until the pick (not over the doors shot, which has its own)
      if (t >= T.door1 && t < T.ring1 + 0.4) { g.save(); g.globalAlpha = 1 - clamp((t - T.ring1 - 0.15) / 0.25); ring(g, t, 872, 372, 62); g.restore(); }
    },
  });

  U.endcard();
  // no film grain: per-frame grain made a flat-colour final run ~290 MB at crf 18 (reel 76 hit the same: 121 MB with grain, 14 MB without)
  C.start();
})();
