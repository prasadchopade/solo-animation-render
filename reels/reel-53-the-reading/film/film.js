// Reel 53 · The Reading. Tests desk. You're next in the queue for a palm reader at a night fair; frame 0 sets the task: score him out
// of five. "Both hands, please." He reads your right palm, three things that fit almost everyone, and while he looks into your eyes
// his other hand takes your watch off your left wrist and up his cuff, in plain view. "So, honestly, what's his score?" Then the
// same words to the next man, the woman still quoting hers, the reason (v03), her bracelet, your bare wrist, the score line (v04), and
// the next person: "Both hands, please." His eyes lift to you. Script: docs/script.md (draft 3). Facts: docs/research.md.
// Every action is keyed to a placed word (film/words.js): the voice sets the clock. Drawings: film/draw.js.
// Copied from reel 49 (tag source/reel-49-the-con, film/film.js), by name: mj, key, k1, life, win, handShadow; the brief names
// reel 49's thiefFace, uncleRig and stall as the reference for the faces, arms and stall (redrawn here for a night fair).
// 30 fps. Every frame is a pure function of t, sealed in save()/restore().
(() => {
  const { W, H, scene, canvas, clamp, lerp, mulberry32 } = C;
  const K = window.KIT, D = window.DRAW, U = window.UI;
  const { TAU, PI, sstep, txt, paint, R, ell, lg, rg, mix, rgba, MEN } = D;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn', '600 semi-condensed 64px Bahn'];

  // ------------------------------------------------------------------ motion helpers (reel 49, from 42: mj, key, k1, life, win)
  const mj = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
  const key = (t, ks) => {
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
    const b = s(0.26, seed * 0.37), w1 = s(0.09, seed * 0.71), h1 = s(0.19, seed * 0.53), h2 = s(0.31, seed * 0.17 + 0.4);
    return { breath: b * k, lean: (0.011 * b + 0.015 * w1) * k, look: (h1 * 0.6 + h2 * 0.4) * k, tilt: 0.02 * w1 * k };
  }
  const win = (t, a, b, c, d) => mj((t - a) / (b - a)) * (1 - mj((t - c) / (d - c)));
  const settle = (u) => { u = clamp(u); return u >= 1 ? 1 : 1 - Math.exp(-5.5 * u) * Math.cos(7.5 * u) * (1 - u * 0.5); };
  const on2 = (t) => Math.floor(t * 15 + 1e-6) / 15;      // people are posed on twos; the camera moves on ones
  function handShadow(g, x, y, ang, s, a = 0.24) {        // reel 49: a soft shadow under a hand on a surface
    const cx = x + Math.cos(ang) * s * 0.42 + 8, cy = y + Math.sin(ang) * s * 0.42 + 12;
    g.save(); g.translate(cx, cy); g.rotate(ang); g.fillStyle = rg(g, 0, 0, 4, s * 0.5, [0, 'rgba(20,10,8,' + a + ')'], [1, 'rgba(20,10,8,0)']); g.scale(1, 0.55); g.beginPath(); g.arc(0, 0, s * 0.5, 0, TAU); g.fill(); g.restore();
  }
  const blink = (t, seed, every = 3.3) => { const ph = (t + seed * 1.37) % every; return ph < 0.06 ? ph / 0.06 : ph < 0.14 ? 1 - (ph - 0.06) / 0.08 : 0; };
  const path2 = (u, pts) => { const n = pts.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), v = f - i; return [lerp(pts[i][0], pts[i + 1][0], v), lerp(pts[i][1], pts[i + 1][1], v)]; };

  // ------------------------------------------------------------------ the clock: every action keyed to a placed word
  const WD = (p) => K.words(p);
  const at = (p, i = 0) => { const w = WD(p); return w.length ? w[Math.min(i, w.length - 1)].t0 : 0; };
  const en = (p) => { const w = WD(p); return w.length ? w[w.length - 1].t1 : 0; };
  const atW = (p, re, k = 0) => { const w = WD(p).filter((x) => re.test(x.w.toLowerCase())); return w.length ? w[Math.min(k, w.length - 1)].t0 : at(p); };
  // the mouth: open on each word, more on long ones
  function talk(t, pids) {
    let op = 0;
    for (const p of pids) for (const w of WD(p)) {
      if (t < w.t0 - 0.02 || t > w.t1 + 0.04) continue;
      const u = clamp((t - w.t0) / Math.max(0.08, w.t1 - w.t0)), len = w.w.replace(/[^a-z]/gi, '').length;
      op = Math.max(op, (0.16 + Math.min(0.2, len * 0.025)) * Math.sin(PI * u) + 0.03);
    }
    return op;
  }
  let T = null;
  function times() {
    if (T) return T;
    T = {};
    T.rise = 0.0;                                            // the woman rises from his rug (frame 0 is her half-risen)
    T.slip = 0.15;                                           // her bracelet slides up his cuff as she rises (in plain view)
    T.let = 0.9;                                             // he lets go of her hand
    T.walk = Math.max(1.7, at('w01') - 0.75);                // she comes toward you
    T.sit0 = en('w01') + 0.02;                               // you step forward and sit
    T.s2 = T.sit0 + 0.34;                                    // the reading
    T.both = at('p00') - 0.25;                               // his hands come up, palms up
    T.give = en('p00') + 0.02;                               // your hands go into his
    T.held = T.give + 0.5;
    T.trace = at('p01');
    T.ins0 = at('p01') - 0.12; T.ins1 = en('p01') + 0.14;   // the cut-in to your palm for his first line
    T.look = at('p02') - 0.12;                               // his eyes up to yours
    T.lift = at('p02') + 0.3;                                // his right hand to your watch, off, up his cuff
    T.back = T.lift + 1.15;                                  // his hand back on your hand
    T.down = en('p02') + 0.1;                                // eyes back down to your palm
    T.close = atW('p03', /choice/) - 0.1;                    // he folds your fingers over your palm
    T.leave = at('p03') + 0.2;                               // your left hand back to your lap, out of shot
    T.ask = at('v02') - 0.05;
    T.stand = en('v02') + 1.6;                               // 1.6 s to answer, then up
    T.s4 = T.stand + 0.12;                                   // the next man: a cut as you stand
    T.s5 = en('p01b') + 0.15;                                // the stall: the woman still quoting
    T.s6 = en('w02') + 0.2;                                  // the montage
    T.wfw = atW('v03', /^word/);                             // "word for word"
    T.s7 = en('v03') + 0.1;                                  // her cry
    T.s8 = en('w03') + 0.12;                                 // your wrist
    T.tilt = en('v04');                                      // your eyes back to the rug, once "watch" is said (the review: it fell on the blur)
    T.s9 = T.tilt + 0.75;
    T.eyes = atW('p00b', /please/) - 0.05;                   // his eyes lift to you
    T.end = K.tb('end');
    return T;
  }

  // ------------------------------------------------------------------ text: the task, his quotes, the pick
  function taskText(g, t, T) {
    const a = 1 - sstep(T.sit0 - 0.3, T.sit0 + 0.1, t);
    if (a <= 0) return;
    g.save(); g.globalAlpha = a;
    paint(g, 'SCORE HIM 0–5', 515, 400, 126, '#fff1d6', { edge: 'rgba(40,18,6,0.95)', sw: 0.11 });
    g.restore();
  }
  // a quote of his, a word at a time as he says it (o.full: all of it, for the montage, where he isn't heard)
  function quote(g, pid, t, o = {}) {
    const ws = WD(pid); if (!ws.length) return;
    const size = o.size || 62, maxW = 860, x0 = o.x ?? 515, y0 = o.y ?? 330;
    g.save(); g.font = `700 semi-condensed ${size}px Bahn`; g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = '0px';
    const items = ws.map((w, i) => ({ s: (i === 0 ? '“' : '') + w.w + (i === ws.length - 1 ? '”' : ''), t0: w.t0 }));
    const lines = [[]]; let lw = 0; const sp = g.measureText(' ').width;
    for (const it of items) { const w = g.measureText(it.s).width; if (lw + w > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...it, w }); lw += w + sp; }
    const lh = size * 1.12, fade = o.fade ?? 1;
    lines.forEach((ln, j) => {
      const tw = ln.reduce((s, it) => s + it.w, 0) + sp * (ln.length - 1); let x = x0 - tw / 2; const y = y0 + j * lh;
      for (const it of ln) {
        const u = o.full ? 1 : clamp((t - it.t0 + 0.06) / 0.16);
        if (u > 0) {
          g.globalAlpha = u * fade; const dy = (1 - mj(u)) * 14;
          g.fillStyle = 'rgba(8,6,20,0.65)'; g.fillText(it.s, x + 3, y + dy + 4);
          g.lineJoin = 'round'; g.strokeStyle = 'rgba(10,8,24,0.9)'; g.lineWidth = size * 0.12; g.strokeText(it.s, x, y + dy);
          g.fillStyle = '#fff3dc'; g.fillText(it.s, x, y + dy);
        }
        x += it.w + sp;
      }
    });
    g.restore();
  }
  function pickUI(g, t, T) {
    const u = clamp((t - T.ask) / 0.3); if (u <= 0) return;
    const out = 1 - sstep(T.stand - 0.1, T.stand + 0.2, t);
    g.save(); g.globalAlpha = mj(u) * out;
    paint(g, 'HIS SCORE?', 515, 360, 92, '#fff1d6', { edge: 'rgba(40,18,6,0.95)', sw: 0.11 });
    for (let i = 0; i <= 5; i++) {
      const x = 155 + i * 146, y = 490, d = clamp((t - T.ask - 0.05 * i) / 0.25);
      g.save(); g.translate(x, y + (1 - mj(d)) * 20); g.globalAlpha *= d;
      ell(g, 0, -34, 56, 56); g.fillStyle = 'rgba(30,18,10,0.55)'; g.fill(); g.strokeStyle = 'rgba(255,236,200,0.75)'; g.lineWidth = 4; g.stroke();
      paint(g, String(i), 0, 0, 92, '#ffe9bd', { edge: 'rgba(40,18,6,0.95)', sw: 0.1, seed: i });
      g.restore();
    }
    // the time to answer: a painted line that runs out from both ends to the middle
    const left = 1 - clamp((t - en('v02')) / 1.6), half = 360 * left;
    if (left > 0) { g.strokeStyle = 'rgba(255,233,189,0.85)'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(515 - half, 572); g.lineTo(515 + half, 572); g.stroke(); }
    g.restore();
  }

  // ------------------------------------------------------------------ the palm reader, seated, facing us: legs, body, head; the arms
  // and hands are drawn by each shot (they hold other people's hands). P: {x, y (the neck's base), s (scale), look, op, close, ...}
  function reader(g, P) {
    g.save(); g.translate(P.x, P.y); g.scale(P.s, P.s);
    D.crossLegs(g);
    D.readerBody(g, { k: P.breath || 0 });
    g.save(); g.translate(P.hx || 0, -292 + (P.hy || 0)); g.rotate(P.tilt || 0);
    D.readerHead(g, { op: P.op || 0, close: P.close || 0, look: P.look || [0, 0], smile: P.smile ?? 0.45, browUp: P.browUp || 0, glint: P.glint ?? 0.35, light: [-120, -160, 0.2] });
    g.restore();
    g.restore();
  }
  const RSK = MEN.reader.skin, YSK = '#a87452';
  const JK = '#2f6fd6', JKD = '#2558b0';                       // her cobalt jacket (HQ: yellow merged with his mustard at frame 0)
  // your own forearm (POV): denim, from the frame's bottom edge to the wrist
  const yourArm = (g, from, Wr, w0, w1) => D.armFront(g, from, [lerp(from[0], Wr[0], 0.5), lerp(from[1], Wr[1], 0.5)], Wr, w0, (w0 + w1) / 2, w1, { col: '#4a6c99', dk: '#2a3f5f', cuffCol: '#3f6090' });
  const toW = (P, p) => [P.x + p[0] * P.s, P.y + p[1] * P.s];     // his units to the screen
  // an arm of his: shoulder and elbow from his units, the wrist on the screen
  function hisArm(g, P, side, Wr, o = {}) {
    const S = toW(P, [side * 228, 70]), E = toW(P, [side * (300 + (o.out || 0)), 300 + (o.drop || 0)]);
    D.armFront(g, S, E, Wr, 50 * P.s / 0.74, 44 * P.s / 0.74, 40 * P.s / 0.74, { knit: true, open: o.open, litFirst: side < 0 });
  }
  // the mouth: who's talking, when
  // ------------------------------------------------------------------ the woman (new): legs, body, head; her arms by pose
  function woman(g, P, t) {
    const L = MEN.woman;
    g.save(); g.translate(P.x, P.y); g.scale(P.s * (P.sx ?? 1), P.s); g.rotate(P.lean || 0);
    if (P.legs !== false) D.legsStanding(g, P.stride || 0, { col: '#2f3e5c' });
    D.frontBody(g, { top: JK, open: true, tee: '#fbf6ee', skin: L.skin, w: 0.92 });
    g.save(); g.translate(0, -292); g.rotate(P.tilt || 0);
    D.head(g, L, { op: P.op || 0, close: P.close || 0, look: P.look || [0, 0], smile: P.smile ?? 0.8, browUp: P.browUp || 0, browIn: P.browIn || 0, frown: P.frown || 0, oh: P.oh || 0, light: [140, -120, 0.18] });
    g.restore();
    g.restore();
  }
  // her right hand on her heart (in her units)
  function heartHand(g, P) {
    g.save(); g.translate(P.x, P.y); g.scale(P.s * (P.sx ?? 1), P.s); g.rotate(P.lean || 0);
    D.tube(g, [-205, 70], [-250, 330], 46, 42); g.fillStyle = JKD; g.fill(); g.strokeStyle = 'rgba(10,30,80,0.5)'; g.lineWidth = 4; g.stroke();
    D.tube(g, [-250, 330], [-70, 230], 42, 36); g.fillStyle = JK; g.fill(); g.stroke();
    D.backHand(g, -60, 225, 0.75, 120, { skin: MEN.woman.skin, left: false, curl: 0.12, spread: 0.1 });
    g.restore();
  }

  // ------------------------------------------------------------------ the fair behind, for the wide shots (queue and last look)
  function fairWide(g, t, o = {}) {
    const far = D.fairFar(), px = o.px || 0;
    g.drawImage(far, -210 - px * 0.25, -260);
    g.save(); g.beginPath(); g.rect(0, 0, W, 905); g.clip(); g.globalAlpha = 0.9; D.ferris(g, 860 - px * 0.25, 520, 250, t * 0.06, t, 1); g.restore();
    D.bulbString(g, -40, 560, 620, 520, 40, 14, t, 1, 5);
    D.bulbString(g, 560, 500, 1120, 610, 45, 13, t, 3, 5);
  }
  function groundNear(g) {
    // wider than the frame on every side: the cameras zoom out and pan (the review: navy strips at the edges once the floor was
    // drawn in the reading shots)
    g.fillStyle = lg(g, 0, 1100, 0, 1920, [0, '#2a2026'], [1, '#141014']); g.fillRect(-700, 1100, W + 1400, 1500);
    g.fillStyle = rg(g, 540, 1280, 40, 600, [0, 'rgba(255,170,90,0.28)'], [1, 'rgba(255,170,90,0)']); g.fillRect(-700, 900, W + 1400, 1700);
  }

  // ================================================================ shot 1: the queue. Close on the two of them from frame 0: she's
  // just up from his rug, turning from him to you, hand on her heart; he keeps her hand a beat (her bracelet goes up his cuff); she
  // comes past you; you step forward and sit. The camera pushes in on him from the first frame.
  function shotQueue(g, t, T) {
    const sit = mj((t - T.sit0) / (T.s2 - T.sit0));
    const z = 1 + 0.12 * mj(t / Math.max(1, T.sit0)) + 0.5 * sit, fx = lerp(560, 620, mj(t / 3)), fy = lerp(1000, 1230, sit);
    g.save(); g.translate(540, 1000 + 100 * sit); g.scale(z, z); g.translate(-fx, -fy);
    g.save(); g.translate(540, 760); g.scale(1.3, 1.3); g.translate(-540, -760); fairWide(g, t); g.restore();
    groundNear(g);
    D.rug(g, [[40, 1640], [1060, 1640], [880, 1210], [230, 1210]]);
    // the sign: where frame 0 reads PALMS READ whole (at 830 it went behind his shoulder: the second review). It fades in the
    // first frames of the push to the reading, gone before its lettering could reach 950 (the first review: 990)
    g.save(); g.globalAlpha = 1 - clamp((sit - 0.05) / 0.2); D.board(g, 868, 1030, 0.46, -0.05); g.restore();
    // him
    const Lf = life(2, t), P = { x: 625, y: 995 + 2 * Lf.breath, s: 0.62, breath: Lf.breath, tilt: Lf.tilt };
    const lookUp = sstep(T.let + 0.25, T.let + 0.65, t);
    P.look = [lerp(-16, 0, lookUp) + 3 * Lf.look * lookUp, lerp(-2, 2, lookUp)];
    P.smile = 0.6; P.close = blink(t, 1.2, 3.8) * (t > 1.2 ? 1 : 0);
    reader(g, P);
    D.cushion(g, 799, 1443, 302, 109);                               // the cushion your palm will go on (where it is in the reading)
    // her: turned toward him at frame 0, round to the lens by 0.6 s; up from the rug; then toward you and past on your left
    const wk = clamp((t - T.walk) / (T.sit0 - T.walk)), turn = mj(t / 0.6);
    const Ws = 0.6 * (1 + 1.6 * Math.pow(wk, 2.0)), Wx = lerp(300, -120, Math.pow(wk, 1.5)), Wy = lerp(lerp(950, 905, mj(t / 0.8)), 1180, Math.pow(wk, 1.8));
    const Pw = { x: Wx, y: Wy + 5 * Math.abs(Math.sin(wk * PI * 4)) * (wk > 0 ? 1 : 0), s: Ws, lean: 0.02 * Math.sin(t * 0.9) + 0.05 * (1 - turn), tilt: 0.05 * Math.sin(t * 1.1) + 0.08 * (1 - turn), stride: wk > 0 ? Math.sin(wk * PI * 4) : 0, sx: lerp(0.8, 1, turn) };
    const awe = 1 - sstep(1.2, 1.8, t);                              // a held "oh" of wonder, not speech: the first line is the narrator's
    Pw.op = Math.max(talk(t, ['w01']), 0.1 * awe); Pw.oh = awe;
    Pw.smile = 0.8; Pw.browUp = 0.85 + 0.15 * win(t, at('w01') - 0.2, at('w01'), en('w01'), en('w01') + 0.3);
    Pw.look = wk > 0.15 ? [-12, 0] : [lerp(20, 0, turn), -2];
    Pw.close = blink(t, 3.1, 4.1) * (t > 1 ? 1 : 0);
    const rel = sstep(T.let, T.let + 0.4, t);                        // he lets go
    const herWr = toW(Pw, [lerp(150, 210, rel), lerp(470, 560, rel)]);
    const held = [lerp(512, 500, rel), lerp(1210, 1250, rel)];
    const herHand = [lerp(held[0] - 6, herWr[0], rel), lerp(held[1] - 4, herWr[1], rel)];
    const hisR = [lerp(herHand[0] + 16, 540, rel), lerp(herHand[1] + 22, 1300, rel)];
    woman(g, Pw, t);
    heartHand(g, Pw);
    if (wk < 0.3) {
      const sh = toW(Pw, [200, 70]), el = toW(Pw, [lerp(250, 240, rel), lerp(340, 330, rel)]);
      g.save(); D.tube(g, sh, el, 46 * Pw.s, 42 * Pw.s); g.fillStyle = JKD; g.fill(); g.strokeStyle = 'rgba(10,30,80,0.5)'; g.lineWidth = 2; g.stroke(); D.tube(g, el, herHand, 42 * Pw.s, 34 * Pw.s); g.fillStyle = JK; g.fill(); g.stroke(); g.restore();
      D.backHand(g, herHand[0], herHand[1], lerp(-2.4, -0.3, rel), 110 * Pw.s, { skin: MEN.woman.skin, left: true, curl: lerp(0.45, 0.2, rel), spread: 0.1 });
    }
    // the bracelet: round her wrist at frame 0, in his fingers, then up his cuff, all inside the first second
    const sl = clamp((t - T.slip) / 0.85);
    const bp0 = [herHand[0] + 2, herHand[1] + 4], bp1 = [hisR[0] + 22, hisR[1] + 36], bp2 = [hisR[0] - 6, hisR[1] - 10];
    const bq = sl < 0.55 ? [lerp(bp0[0], bp1[0], mj(sl / 0.55)), lerp(bp0[1], bp1[1], mj(sl / 0.55))] : [lerp(bp1[0], bp2[0], mj((sl - 0.55) / 0.45)), lerp(bp1[1], bp2[1], mj((sl - 0.55) / 0.45))];
    if (sl >= 0.55 && sl < 1) D.bracelet(g, bq[0], bq[1], 25 * (1 - 0.4 * sl), 13 * (1 - 0.4 * sl), -0.5);
    hisArm(g, P, -1, hisR, { open: true });
    D.backHand(g, hisR[0] + 8, hisR[1] + 10, lerp(-2.5, -3.0, rel), 88, { skin: RSK, left: false, curl: lerp(0.55, 0.3, rel), spread: 0.1 });
    if (sl < 0.55) D.bracelet(g, bq[0], bq[1], 25, 13, -0.5);
    hisArm(g, P, 1, [800, 1300]);
    D.backHand(g, 808, 1310, 2.85, 88, { skin: RSK, left: true, curl: 0.3, spread: 0.1 });
    D.lantern(g, 560, 560, 0.7, 0.04 * Math.sin(t * 1.3));
    g.restore();
    taskText(g, t, T);
  }

  // ================================================================ shot 2: the reading (and the pick). Seated, close.
  // At rest on the screen: his neck's base (540, 860), scale 0.74; the cushion on the rug by his left knee; your right palm up on
  // it, wrist (735, 1455); your left hand flat on his right knee, wrist (318, 1462), the watch on it; his right hand over the back
  // of your hand; his left hand reads, the index finger on your palm.
  const S2 = { yourR: [735, 1455], yourL: [318, 1362], cush: [748, 1395] };
  const PALM = { s: 182, fs: 0.84, ang: -0.12 };
  const palmPt = (wr, p) => { const ca = Math.cos(PALM.ang), sa = Math.sin(PALM.ang); return [wr[0] + (p[0] * ca - p[1] * PALM.fs * sa) * PALM.s, wr[1] + (p[0] * sa + p[1] * PALM.fs * ca) * PALM.s]; };
  const HEART = [[0.17, -0.84], [-0.02, -0.79], [-0.22, -0.77], [-0.4, -0.75]], LIFE = [[0.315, -0.553], [0.27, -0.52], [0.16, -0.32], [0.15, -0.1]];   // traced from a little way along the line: from its very start his hand went past 950
  function shotReading(g, t, T) {
    const Lf = life(5, t);
    // the camera: settle in, a slow push; up a touch for his look; in on your palm and his face for the third line; back and down for
    // the pick, so the score sits above his head
    const into = mj((t - T.s2) / 0.5), up = win(t, T.look - 0.2, T.look + 0.4, T.down - 0.1, T.down + 0.5), inn = win(t, at('p03') - 0.35, at('p03') + 1.25, T.ask - 0.4, T.ask + 0.2), pk = sstep(T.ask - 0.4, T.ask + 0.2, t);
    let z = lerp(0.94, 1, into) + 0.035 * sstep(T.trace, T.look, t) + 0.025 * up + 0.12 * inn - 0.1 * pk;
    // (the review: your palm's heel went 21 px under 1536 in the look and the third line, his hand to x 971: the frame sits higher
    // and further right there now)
    let fx = 555 + 110 * inn, fy = 1010 - 40 * up + 25 * inn - 110 * pk;
    if (t >= T.ins0 && t < T.ins1) { const u = (t - T.ins0) / (T.ins1 - T.ins0); z = 2.05 + 0.12 * u; fx = 712 - 10 * u; fy = 1296 - 8 * u; }   // the insert: your palm, his finger
    g.save(); g.translate(540, 1000); g.scale(z, z); g.translate(-fx, -fy);
    g.drawImage(D.bokeh(), -160 + 0.15 * (fx - 540), -160 + 0.15 * (fy - 1010));
    g.fillStyle = rg(g, 180, 380, 40, 900, [0, 'rgba(255,170,90,0.18)'], [1, 'rgba(255,170,90,0)']); g.fillRect(-200, -200, 1480, 2300);
    // him
    const P = { x: 540, y: 860 + 3 * on2(Lf.breath), s: 0.74, breath: Lf.breath, tilt: Lf.tilt * 0.6 };
    groundNear(g);
    D.rug(g, [[-159, 1630], [1059, 1630], [844, 1117], [69, 1117]]);   // the rug of the wide shots, under him here too
    const atYou = Math.max(win(t, T.both - 0.3, T.both, T.give, T.give + 0.3), win(t, T.look, T.look + 0.22, T.down, T.down + 0.3), sstep(T.ask - 0.3, T.ask, t));
    P.look = [2 * Lf.look * (1 - atYou) + 6 * (1 - atYou), lerp(14, -1, atYou)];     // down at your palm (screen right), not away from it
    P.hy = lerp(16, 0, atYou);
    P.op = talk(t, ['p00', 'p01', 'p02', 'p03']);
    P.smile = 0.5 + 0.15 * atYou - 0.25 * P.op;
    P.browUp = 0.15 * atYou + 0.3 * sstep(T.ask, T.ask + 0.4, t);
    P.close = blink(t, 0.7, 3.6) * (1 - win(t, T.look - 0.2, T.look, T.down, T.down + 0.2)) * (1 - sstep(T.ask - 0.2, T.ask, t));
    P.glint = 0.3 + 0.25 * Math.sin(t * 0.7);
    reader(g, P);
    D.cushion(g, S2.cush[0], S2.cush[1], 360, 130);
    // ---- phases
    const out = win(t, T.both, T.both + 0.45, T.give + 0.1, T.give + 0.4);            // his hands held out, palms up
    const inH = mj((t - T.give) / 0.55);                                               // yours arrive
    const leave = mj((t - T.leave) / 0.7);                                             // he lets go of your left; it goes to your lap
    const yR = [lerp(900, S2.yourR[0], inH), lerp(2150, S2.yourR[1], inH)];
    const yL = [lerp(lerp(160, S2.yourL[0], inH), 230, leave), lerp(lerp(2150, S2.yourL[1], inH), 2150, leave)];
    // the lift (keyed to p02): his right hand from the back of your hand down to the watch, a pinch, back up with it; the watch slides
    // up his cuff; his hand back on your hand
    const ph = t - T.lift, dn = mj(ph / 0.28), pinch = clamp((ph - 0.28) / 0.14), upU = mj((ph - 0.42) / 0.42), inCuff = mj((ph - 0.84) / 0.3), backU = mj((ph - 1.0) / 0.35);
    const tipOfHand = (w, a, s, fs = 0.86) => [w[0] + Math.sin(a) * 1.55 * s * fs, w[1] - Math.cos(a) * 1.55 * s * fs];
    // the watch's place on your wrist, wherever your left hand is: it comes in with your hand (the review: it sat on his knee
    // for 11 frames before your hand got there)
    const wristW = [yL[0] - Math.sin(0.36) * 0.1 * 170 * 0.86, yL[1] + Math.cos(0.36) * 0.1 * 170 * 0.86];
    // his hand turns as it slides back, so its fingertips come down on the watch and close on it there (the review: the watch
    // jumped 120 px to his fingertips in one frame)
    const restW = [262, 1218], pulledW = [236, 1196], hA0 = 2.02, hA2 = 2.6, tip2 = tipOfHand([0, 0], hA2, 150);
    const downW = [wristW[0] + 4 - tip2[0], wristW[1] - 10 - tip2[1]];
    let hW = restW, hA = hA0, hCurl = 0.12;
    if (inH < 1) { hW = [lerp(lerp(430, 410, out), restW[0], inH), lerp(lerp(1300, 1270, out), restW[1], inH)]; }
    if (ph > 0 && ph < 1.35) {
      if (ph < 0.28) { hW = [lerp(restW[0], downW[0], dn), lerp(restW[1], downW[1], dn)]; hA = lerp(hA0, hA2, dn); }
      else if (ph < 0.42) { hW = downW; hA = hA2; hCurl = 0.12 + 0.35 * pinch; }
      else if (ph < 1.0) { hW = [lerp(downW[0], pulledW[0], upU), lerp(downW[1], pulledW[1], upU)]; hA = lerp(hA2, hA0, upU); hCurl = 0.47; }
      else { hW = [lerp(pulledW[0], restW[0], backU), lerp(pulledW[1], restW[1], backU)]; hCurl = lerp(0.47, 0.12, backU); }
    }
    if (leave > 0) { hW = [lerp(restW[0], 330, leave), lerp(restW[1], 1150, leave)]; hA = lerp(2.02, 2.6, leave); hCurl = lerp(0.12, 0.35, leave); }
    const fingersAt = tipOfHand(hW, hA, 150);
    const taken = ph > 0.3, gone = ph > 1.12;
    // the watch's place: on your wrist; in his fingertips; up his cuff
    let wP = wristW, wK = 1;
    if (taken) wP = ph < 0.84 ? [fingersAt[0] - 4, fingersAt[1] + 10] : [lerp(fingersAt[0] - 4, hW[0], inCuff), lerp(fingersAt[1] + 10, hW[1] - 10, inCuff)];
    if (taken) wK = 1 - 0.25 * inCuff;
    // your left forearm and hand, flat on his knee (the watch on it until he takes it; the pale band after)
    if (leave < 1) {
      yourArm(g, [150, 2000], [yL[0] - 6, yL[1] + 30], 76, 62);
      handShadow(g, yL[0] + 40, yL[1] - 110, -1.2, 190, 0.22);
      D.backHand(g, yL[0], yL[1], 0.36, 170, { skin: YSK, left: true, curl: 0.12, spread: 0.12, band: gone ? 1 : 0 });
      if (!taken && inH > 0) D.watch(g, wristW[0], wristW[1], 0.36 + PI / 2, 170 * 0.6, { len: 0.72 });
    }
    // the watch going up his cuff: under the sleeve
    if (taken && ph >= 0.84 && ph < 1.2) D.watch(g, wP[0], wP[1], 0.2 + PI / 2, 170 * 0.6 * wK, { open: 1, len: 0.72 });
    // his right arm and hand
    if (out > 0.01 && inH < 0.5) {
      const w = [lerp(430, 405, out), lerp(1300, 1280, out)];
      hisArm(g, P, -1, [w[0] - 10, w[1] - 30], { open: true });
      D.palmUp(g, w[0], w[1], PI + 0.25, 140, { skin: RSK, left: true, fs: 0.8, lines: 0.5, curl: 0.12 });
    } else {
      hisArm(g, P, -1, [hW[0] + Math.sin(hA) * 12, hW[1] - Math.cos(hA) * 12], { open: true });
      D.backHand(g, hW[0], hW[1], hA, 150, { skin: RSK, left: false, curl: hCurl, spread: 0.08 });
    }
    // the watch in his fingertips
    if (taken && ph < 0.84) D.watch(g, wP[0], wP[1], 0.36 + PI / 2 - 0.5 * upU, 170 * 0.6, { open: pinch, len: 0.72 });
    // your right forearm and palm, on the cushion
    yourArm(g, [960, 2050], [yR[0] + 16, yR[1] + 34], 78, 64);
    D.palmUp(g, yR[0], yR[1], PALM.ang, PALM.s, { skin: YSK, fs: PALM.fs, lines: 1 });
    // his left hand: held out (p00), then reading: the index finger along your heart line (p01), resting through the look (p02), along
    // your life line (p03), then lifted off as he waits for your score
    if (out > 0.01 && inH < 0.5) {
      const w = [lerp(650, 675, out), lerp(1300, 1280, out)];
      hisArm(g, P, 1, [w[0] + 10, w[1] - 30], { open: true });
      D.palmUp(g, w[0], w[1], PI - 0.25, 140, { skin: RSK, left: false, fs: 0.8, lines: 0.5, curl: 0.12 });
    } else {
      let tip;
      const tr1 = clamp((t - T.trace - 0.1) / (en('p01') - T.trace - 0.1)), tr3 = clamp((t - at('p03') - 0.1) / (en('p03') - at('p03') - 0.3));
      const sw = mj(clamp((t - (at('p03') - 0.3)) / 0.4));        // across your palm to the life line, not a jump (the review: 13.24 s)
      if (t < en('p01')) tip = path2(mj(tr1), HEART);
      else if (t < at('p03') + 0.1) tip = [lerp(HEART[3][0], LIFE[0][0], sw), lerp(HEART[3][1], LIFE[0][1], sw)];
      else tip = path2(mj(tr3), LIFE);
      const lift = sstep(en('p03') + 0.1, en('p03') + 0.6, t);
      let scr = palmPt(yR, tip);
      const comeIn = mj((t - T.give) / 0.6);
      scr = [lerp(860, scr[0], comeIn) + 30 * lift, lerp(1120, scr[1], comeIn) - 110 * lift];
      const pa = -2.5 + 0.12 * Math.sin(t * 0.8) * 0, hs = 128;
      const tipOff = D.pointTip(0, 0, pa, hs, { left: true }), wr = [scr[0] - tipOff[0], scr[1] - tipOff[1]];
      hisArm(g, P, 1, [wr[0] + Math.sin(pa) * 14, wr[1] - Math.cos(pa) * 14], { open: true });
      D.pointHand(g, wr[0], wr[1], pa, hs, { skin: RSK, left: true, reach: lerp(0.82, 0.62, lift) });
    }
    g.restore();
    // his three lines, a word at a time, top of frame (the watch's path is low on the left)
    if (t < at('p02') - 0.15) quote(g, 'p01', t, { fade: 1 - sstep(en('p01') + 0.25, at('p02') - 0.15, t) });
    else if (t < at('p03') - 0.15) quote(g, 'p02', t, { fade: 1 - sstep(en('p02') + 0.25, at('p03') - 0.15, t) });
    else quote(g, 'p03', t, { fade: 1 - sstep(T.ask - 0.3, T.ask, t) });
    pickUI(g, t, T);
  }

  // ================================================================ shot 4: you stand and look back: the same words to the next man
  function shotNext(g, t, T) {
    const Lf = life(8, t), u = mj((t - T.stand) / 0.45);
    g.save();
    if (t < T.s4) { shotReading(g, t, T); g.restore(); return; }                         // a cut, not a rise (a rise showed the frame's empty edge)
    const z = 1 + 0.04 * sstep(T.s4, T.s5, t);
    g.translate(540, 1000); g.scale(z, z); g.translate(-540, -1000);
    g.drawImage(D.bokeh(), -160, -200);
    g.fillStyle = rg(g, 200, 400, 40, 900, [0, 'rgba(255,170,90,0.16)'], [1, 'rgba(255,170,90,0)']); g.fillRect(0, 0, W, H);
    // the season's thief, once, far back in the crowd of lights on the left: small and soft, his cap's brim to us. Here, where
    // nothing is taken or found (the review: in the last look he arrived 0.13 s after "…has your watch")
    g.save(); g.filter = 'blur(3px)'; g.globalAlpha = 0.85;                         // a far stall across the way: awning, lit back wall
    for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#f4f1ea' : '#3a78c8'; g.fillRect(28 + k * 46, 958, 46, 30); }
    g.fillStyle = lg(g, 0, 988, 0, 1100, [0, '#ffd9a0'], [1, '#b9714c']); g.fillRect(28, 988, 184, 112); g.restore();
    g.save(); g.filter = 'blur(3px)'; g.globalAlpha = 0.85; g.translate(118, 1062); g.scale(0.15, 0.15); D.frontBody(g, { top: '#2f8f7a', skin: MEN.thief.skin, w: 0.9 });
    g.translate(0, -292); D.head(g, MEN.thief, { look: [12, 0], smile: 0.3 });
    g.fillStyle = '#8e2433'; g.beginPath(); g.moveTo(-196, -150); g.bezierCurveTo(-200, -340, 200, -340, 196, -150); g.closePath(); g.fill(); g.fillStyle = '#5c1520'; ell(g, 50, -150, 200, 38, 0.08); g.fill();
    g.restore();
    groundNear(g);
    D.rug(g, [[62, 1583], [1017, 1583], [848, 1181], [241, 1181]]);
    const P = { x: 610, y: 980 + 2 * Lf.breath, s: 0.58, breath: Lf.breath, tilt: Lf.tilt, look: [3, 13], hy: 12, smile: 0.5, close: blink(t, 2.2, 3.4) };
    P.op = talk(t, ['p01b']);
    reader(g, P);
    // his reading finger on the man's palm; his other hand on the man's other wrist (the same method, for anyone who looks)
    D.cushion(g, 640, 1395, 250, 96);
    // the man's forearm, from his shoulder (behind his back, drawn below) to his wrist on the cushion (the review: his palm floated)
    D.armFront(g, [430, 1700], [540, 1560], [652, 1462], 74, 66, 58, { col: '#7b8794', dk: '#4f5965', cuffCol: '#6b7684' });
    D.palmUp(g, 640, 1430, -0.12, 132, { skin: '#6e4430', fs: 0.84, lines: 1 });
    const ca = Math.cos(-0.12), sa = Math.sin(-0.12), pp = (q) => [640 + (q[0] * ca - q[1] * 0.84 * sa) * 132, 1430 + (q[0] * sa + q[1] * 0.84 * ca) * 132];
    const tip = pp(path2(clamp((t - at('p01b')) / (en('p01b') - at('p01b'))), HEART)), pa = -2.5, hs = 96, off = D.pointTip(0, 0, pa, hs, { left: true }), wr = [tip[0] - off[0], tip[1] - off[1]];
    hisArm(g, P, 1, [wr[0] + Math.sin(pa) * 10, wr[1] - Math.cos(pa) * 10], { open: true });
    D.pointHand(g, wr[0], wr[1], pa, hs, { skin: RSK, left: true });
    hisArm(g, P, -1, [452, 1318], { open: true });
    D.backHand(g, 458, 1326, 2.3, 100, { skin: RSK, left: false, curl: 0.3, spread: 0.08 });
    // the next man, from behind, on the near side of the rug
    g.save(); g.translate(300, 1430); g.scale(0.62, 0.62); D.backPerson(g, { top: '#7b8794', hair: '#120e0c', skin: '#6e4430', hood: true }); g.restore();
    g.restore();
    quote(g, 'p01b', t, { fade: 1 - sstep(en('p01b') + 0.1, T.s5, t) });
  }

  // ================================================================ shots 5 and 7: the candy floss stall. The woman, still glowing,
  // tells her friend; then she reaches to pay and her fingers find a bare wrist.
  function stallBack(g, t, blur) {
    g.save(); if (blur) g.filter = `blur(${blur}px)`;
    g.drawImage(D.bokeh(), -200, -260);
    // the stall: pink and white awning, a lit counter, the machine's pink cloud
    for (let s = 0; s < 8; s++) { g.fillStyle = s % 2 ? '#fff2f4' : '#ff7eb0'; g.beginPath(); g.moveTo(s * 150 - 40, 230); g.lineTo((s + 1) * 150 - 40, 230); g.lineTo((s + 1) * 150 - 20, 400); g.lineTo(s * 150 - 20, 400); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 392, W, 16);
    for (let i = 0; i < 12; i++) D.bulb(g, 30 + i * 92, 420, 6, '#ffe2a0', 0.85 + 0.15 * Math.sin(t * 3 + i));
    g.fillStyle = lg(g, 0, 420, 0, 980, [0, '#ffd9a0'], [1, '#c77a52']); g.fillRect(0, 420, W, 560);
    g.fillStyle = '#5a2a3a'; g.fillRect(0, 900, W, 140);
    ell(g, 860, 760, 150, 110); g.fillStyle = 'rgba(255,170,210,0.9)'; g.fill(); ell(g, 820, 720, 90, 70); g.fillStyle = 'rgba(255,205,230,0.85)'; g.fill();
    g.fillStyle = '#e8e8f0'; R(g, 740, 820, 240, 120, 30); g.fill();
    g.restore();
  }
  function shotStall(g, t, T) {
    const Lf = life(11, t), close = t >= T.s7;
    g.save();
    const z = close ? 1.0 + 0.05 * sstep(T.s7, T.s8, t) : 1 + 0.1 * sstep(T.s5, T.s6, t), fxs = close ? 540 : lerp(600, 470, sstep(T.s5, T.s6, t));
    g.translate(540, 1000); g.scale(z, z); g.translate(-fxs, -1000);
    stallBack(g, t, close ? 5 : 2);
    if (!close) {
      // the friend, candy floss in hand, on the right
      const Pf = { x: 790, y: 1120 + 2 * Lf.breath, s: 0.64 };
      g.save(); g.translate(Pf.x, Pf.y); g.scale(Pf.s, Pf.s);
      D.frontBody(g, { top: '#e0543a', skin: MEN.friend.skin, w: 0.95 });
      g.save(); g.translate(0, -292); D.head(g, MEN.friend, { look: [-16, 2], smile: 0.55 + 0.25 * Math.sin(t * 2), close: blink(t, 4.2, 3.1), light: [-140, -120, 0.15] }); g.restore();
      D.tube(g, [-200, 70], [-250, 340], 44, 40); g.fillStyle = '#c94a32'; g.fill(); D.tube(g, [-250, 340], [-140, 250], 40, 34); g.fillStyle = '#e0543a'; g.fill();
      g.save(); g.translate(-140, 200); ell(g, 0, -190, 120, 100); g.fillStyle = '#ff9fcb'; g.fill(); ell(g, -34, -222, 66, 54); g.fillStyle = '#ffc8e2'; g.fill(); g.strokeStyle = '#efe6d0'; g.lineWidth = 12; g.beginPath(); g.moveTo(0, -90); g.lineTo(8, 60); g.stroke(); g.restore();
      D.backHand(g, -130, 250, -2.0, 120, { skin: MEN.friend.skin, left: false, curl: 0.7 });
      g.restore();
      // the woman: hand to her heart, then out, telling it
      const Pw = { x: 380, y: 1080 + 2 * Lf.breath, s: 0.78, tilt: 0.04 * Math.sin(t * 1.4), legs: false };
      Pw.op = talk(t, ['w02']); Pw.smile = 0.85 - 0.3 * Pw.op; Pw.browUp = 0.6; Pw.look = [16, -2]; Pw.close = blink(t, 1.9, 2.9);
      woman(g, Pw, t);
      g.save(); g.translate(Pw.x, Pw.y); g.scale(Pw.s, Pw.s);
      const k0 = atW('w02', /kinder/), gest = win(t, k0, k0 + 0.3, en('w02'), en('w02') + 0.4);
      const el = [lerp(-240, -320, gest), lerp(330, 300, gest)];     // the elbow out as she gestures, so her forearm shows (the review)
      D.tube(g, [-200, 70], el, 46, 42); g.fillStyle = JKD; g.fill();
      D.tube(g, el, [lerp(-60, -150, gest), lerp(220, 120, gest)], 42, 36); g.fillStyle = JK; g.fill();
      D.backHand(g, lerp(-50, -150, gest), lerp(215, 100, gest), lerp(0.75, -0.9, gest), 120, { skin: MEN.woman.skin, left: false, curl: lerp(0.12, 0.05, gest), spread: lerp(0.1, 0.5, gest) });
      // her left hand on her bag's strap: the wrist bare, for anyone who looks
      D.tube(g, [200, 70], [250, 340], 46, 42); g.fillStyle = JKD; g.fill(); D.tube(g, [250, 340], [170, 470], 42, 36); g.fillStyle = JK; g.fill();
      D.backHand(g, 160, 480, -0.5, 115, { skin: MEN.woman.skin, left: true, curl: 0.65 });
      g.restore();
    } else {
      // close: her face; her left hand up at her chest, the wrist bare; her right forefinger on the bare skin
      const Pw = { x: 540, y: 1010, s: 0.95, tilt: -0.04, legs: false };
      const shock = sstep(T.s7 - 0.1, at('w03') + 0.1, t);
      Pw.op = Math.max(talk(t, ['w03']) * 0.8, 0.12 * shock); Pw.oh = shock; Pw.smile = lerp(0.5, -0.3, shock); Pw.browUp = 1.1 * shock; Pw.browIn = 0.4 * shock; Pw.close = -0.28 * shock; Pw.look = [lerp(0, -9, shock), lerp(0, 12, shock)]; Pw.frown = 0.4 * shock;
      woman(g, Pw, t);
      const lift = mj((t - T.s7) / 0.3), J = JK, JD = JKD;
      const wr = [lerp(560, 445, lift), lerp(1640, 1330, lift)];
      D.limb(g, [728, 1080], [790, 1420], wr, 44, JD);
      D.backHand(g, wr[0] + 6, wr[1] - 4, -0.2, 160, { skin: MEN.woman.skin, left: true, curl: 0.3, spread: 0.12 });
      const fg = mj((t - T.s7 - 0.12) / 0.3), fw = [lerp(250, 312, fg), lerp(1700, 1465, fg)];
      D.limb(g, [352, 1080], [250, 1520], fw, 44, J);
      D.pointHand(g, fw[0], fw[1], 0.95, 150, { skin: MEN.woman.skin, reach: 0.62 });
    }
    g.restore();
    // her words on screen too, for anyone watching muted (the review: her quote is the twist's evidence, and had no text), on a
    // soft dark band: the awning's white stripes sit behind them
    g.fillStyle = lg(g, 0, 220, 0, 560, [0, 'rgba(10,8,24,0)'], [0.25, 'rgba(10,8,24,0.5)'], [0.7, 'rgba(10,8,24,0.5)'], [1, 'rgba(10,8,24,0)']); g.fillRect(0, 220, W, 340);
    if (!close) quote(g, 'w02', t, { fade: 1 - sstep(en('w02') + 0.05, T.s6, t) });
    else quote(g, 'w03', t);
  }

  // ================================================================ shot 6: hand after hand, palm up in his, all the same words
  const HANDS = [
    { skin: '#d8ae8c', sleeve: '#7a5a3a', ring: false, nail: null },          // an old man, a brown cardigan
    { skin: '#8a5a40', sleeve: '#e06fa0', ring: false, nail: '#3fc6b6' },     // a teenager, pink, teal nails
    { skin: '#5a3826', sleeve: '#2a2a30', ring: false, nail: null },          // a young man, black
    { skin: '#c4936e', sleeve: '#3f8a5a', ring: true, nail: '#c23a4a' },      // a woman, green, a ring
    { skin: '#6e4430', sleeve: '#f07a2a', ring: false, nail: null },          // a worker, a high-vis sleeve
  ];
  function shotMontage(g, t, T) {
    const n = HANDS.length, d = (T.s7 - T.s6) / n, i = Math.min(n - 1, Math.floor((t - T.s6) / d)), u = (t - T.s6 - i * d) / d, h = HANDS[i];
    g.save();
    const z = 1 + 0.06 * u; g.translate(540, 1000); g.scale(z, z); g.translate(-540, -1000);
    // the rug from above, soft
    g.fillStyle = '#1f5f63'; g.fillRect(0, 0, W, H);
    g.save(); g.filter = 'blur(3px)'; g.strokeStyle = 'rgba(240,228,200,0.4)'; g.lineWidth = 8; for (let a = 0; a < 5; a++) for (let b = 0; b < 7; b++) { g.save(); g.translate(120 + a * 220 + (b % 2) * 110, 200 + b * 260); g.rotate(PI / 4); g.strokeRect(-40, -40, 80, 80); g.restore(); } g.restore();
    g.fillStyle = rg(g, 540, 1000, 100, 900, [0, 'rgba(255,190,110,0.18)'], [1, 'rgba(0,0,0,0.35)']); g.fillRect(0, 0, W, H);
    // their palm up, their sleeve from the bottom; his reading finger on it, along the heart line
    const yR = [520 + (i % 2 ? 40 : -20), 1500], ps = 250;
    D.armFront(g, [yR[0] + 80, 2150], [yR[0] + 40, 1820], [yR[0] + 14, yR[1] + 40], 96, 90, 80, { col: h.sleeve, dk: mix(h.sleeve, '#000000', 0.35), cuffCol: mix(h.sleeve, '#000000', 0.1) });
    D.palmUp(g, yR[0], yR[1], -0.06, ps, { skin: h.skin, fs: 0.86, lines: 1 });
    if (h.ring) { const rp = [yR[0] - 0.11 * ps, yR[1] - 1.22 * ps * 0.86]; ell(g, rp[0], rp[1], 26, 9); g.strokeStyle = '#f2cf5e'; g.lineWidth = 9; g.stroke(); }
    if (h.nail) for (const f of [[-0.32, -0.93, 0.58], [-0.11, -1.0, 0.76], [0.11, -1.02, 0.84], [0.33, -0.97, 0.76]]) { ell(g, yR[0] + (f[0] + 0.0) * ps, yR[1] + (f[1] - f[2] + 0.06) * ps * 0.86, 13, 9); g.fillStyle = h.nail; g.fill(); }
    const ca = Math.cos(-0.06), sa = Math.sin(-0.06), pp = (q) => [yR[0] + (q[0] * ca - q[1] * 0.86 * sa) * ps, yR[1] + (q[0] * sa + q[1] * 0.86 * ca) * ps];
    const tip = pp(path2(u, HEART)), pa = -2.5, hs = 150, off = D.pointTip(0, 0, pa, hs, { left: true }), wr = [tip[0] - off[0], tip[1] - off[1]];
    D.armFront(g, [1180, 900], [1060, 1120], [wr[0] + Math.sin(pa) * 14, wr[1] - Math.cos(pa) * 14], 60, 54, 48, { knit: true, open: true });
    D.pointHand(g, wr[0], wr[1], pa, hs, { skin: RSK, left: true });
    g.restore();
    quote(g, 'p01', t, { full: true, y: 330 });
    // "word for word", stamped as she says it
    const ww = clamp((t - T.wfw + 0.26) / 0.2);           // lands 0.06 s before "word", in the comma, with the drum (score.py)
    if (ww > 0) { g.save(); const sc = lerp(1.1, 1, mj(ww)); g.translate(515, 760); g.scale(sc, sc); g.globalAlpha = mj(ww) * (1 - sstep(T.s7 - 0.25, T.s7, t)); paint(g, 'WORD FOR WORD', 0, 0, 128, '#ffd75e', { edge: 'rgba(40,18,6,0.95)', sw: 0.11 }); g.restore(); }
  }

  // ================================================================ shot 8: your own wrist, bare; then your eyes go back to the rug
  function shotWrist(g, t, T) {
    const up = mj((t - T.tilt) / 0.75);
    // a slow push-in on the bare band through the hold (HQ: the hold ran 4.5 s with little motion); the soft rug behind moves
    // less and is back at 1 when the tilt lands, so the cut to the last look doesn't jump
    const push = sstep(T.s8, T.tilt + 0.4, t), zb = 1 + 0.05 * push * (1 - up), zf = 1 + 0.2 * push;
    g.save();
    // behind: the last look's rug, soft, rising into view as you look up
    g.save(); g.translate(540, 1000); g.scale(zb, zb); g.translate(-540, -1000);
    g.translate(0, lerp(-700, 0, up)); g.filter = `blur(${lerp(10, 0, up)}px)`; shotLast(g, Math.max(t, T.s9), T, true); g.restore();
    // your left forearm across the frame, the wrist bare with its pale band
    g.translate(0, 1100 * up);
    g.translate(455 - 85 * push, 1150); g.scale(zf, zf); g.translate(-455, -1150);    // drifts left as it grows: the fingertips stay inside 950
    yourArm(g, [-160, 1330], [405, 1155], 96, 84);
    D.backHand(g, 500, 1145, 1.5 + 0.02 * Math.sin(t * 2), 280, { skin: YSK, left: true, band: 1, curl: 0.18, spread: 0.12 });
    g.restore();
    // the key words, stamped as the low hit lands (cues.py): muted, the pale band alone read as a cuff (the review)
    const st = clamp((t - T.s8) / 0.12), sOut = 1 - sstep(T.tilt - 0.05, T.tilt + 0.25, t);
    if (st > 0 && sOut > 0) {
      g.save(); const sc = lerp(1.1, 1, mj(st)); g.translate(515, 700); g.scale(sc, sc); g.globalAlpha = mj(st) * sOut;
      paint(g, 'YOUR WATCH?', 0, 0, 128, '#ffd75e', { edge: 'rgba(40,18,6,0.95)', sw: 0.11 }); g.restore();
    }
  }

  // ================================================================ shot 9: the last look. The next person sits; "Both hands, please."
  function shotLast(g, t, T, behind = false) {
    const Lf = life(13, t), tt = Math.max(t, T.s9);
    // the push in on his eyes: 1.25, not 1.42 (the review: his hands went under 1536 and the sign past 950)
    const m = behind ? 0 : mj((tt - T.eyes + 0.2) / 2.2), z = 1 + 0.25 * m, fx = 560, fy = lerp(1000, 940, m);   // his fingertips stay above 1536 (at 900 they reached 1570)
    g.save(); g.translate(540, 1000); g.scale(z, z); g.translate(-fx, -fy);
    fairWide(g, tt);
    groundNear(g);
    D.rug(g, [[150, 1520], [930, 1520], [790, 1190], [290, 1190]]);
    D.board(g, 790, 1065, 0.55, -0.06);
    const eyes = sstep(T.eyes, T.eyes + 0.35, tt);
    const P = { x: 560, y: 965 + 2 * Lf.breath, s: 0.42, breath: Lf.breath, tilt: Lf.tilt * (1 - eyes), look: [lerp(-10, 0, eyes), lerp(14, -1, eyes)], hy: lerp(10, 0, eyes), smile: 0.45 + 0.1 * eyes, close: eyes > 0.5 ? 0 : blink(tt, 5.1, 3.2) };
    P.op = talk(tt, ['p00b']);
    reader(g, P);
    D.cushion(g, 678, 1290, 204, 74);                                // the cushion, by his left knee, as in the reading
    // his hands: out to her, palms up, as they were to you ("Both hands, please.")
    const outH = mj((tt - at('p00b') + 0.25) / 0.45);
    for (const side of [-1, 1]) {
      const w = [lerp(560 + side * 70, 560 + side * 88, outH), lerp(1235, 1262, outH)];
      hisArm(g, P, side, [w[0] - side * 4, w[1] - 12], { open: true });
      if (outH > 0.3) D.palmUp(g, w[0], w[1], PI - side * 0.25, 62, { skin: RSK, left: side > 0 ? false : true, fs: 0.8, lines: 0.5, curl: 0.12 });
      else D.backHand(g, w[0], w[1] + 6, side < 0 ? 2.85 : -2.85, 62, { skin: RSK, left: side > 0, curl: 0.3, spread: 0.1 });
    }
    // the next person, from behind: a purple jacket, a ponytail
    g.save(); g.translate(380, 1470); g.scale(0.5, 0.5); D.backPerson(g, { top: '#6b4fa0', hair: '#24160f', skin: '#9c6a4a', tail: true }); g.restore();
    D.lantern(g, 540, 600, 0.62, 0.04 * Math.sin(tt * 1.3));
    g.restore();
  }

  // ================================================================ the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g, T = times();
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]); g.filter = 'none'; g.clearRect(0, 0, W, H);
      g.fillStyle = '#0b0d1a'; g.fillRect(0, 0, W, H);
      g.save();
      if (t < T.s2) shotQueue(g, t, T);
      else if (t < T.stand) shotReading(g, t, T);
      else if (t < T.s5) shotNext(g, t, T);
      else if (t < T.s6) shotStall(g, t, T);
      else if (t < T.s7) shotMontage(g, t, T);
      else if (t < T.s8) shotStall(g, t, T);
      else if (t < T.s9) shotWrist(g, t, T);
      else shotLast(g, t, T);
      g.restore();
    },
  });
  scene({
    name: 'fx', from: 'hook', to: 'end',
    build(root, S) {
      const cv = C.el('canvas', { width: W, height: H, style: `width:${W}px;height:${H}px;mix-blend-mode:overlay;opacity:0.05` }, root);
      S.g = cv.getContext('2d'); S.tiles = K.grainTiles();
    },
    run(t, b, S) {
      const f = Math.round(t * 30), r = mulberry32(1000 + f), g = S.g;
      K.clear(g);
      const pat = g.createPattern(S.tiles[f % 4], 'repeat'), ox = Math.floor(r() * 256), oy = Math.floor(r() * 256);
      g.save(); g.translate(-ox, -oy); g.fillStyle = pat; g.fillRect(0, 0, W + 256, H + 256); g.restore();
    },
  });

  // every reel ends with the Root Cause end card ('end' → 'done', 3.0 s, engine/endcard)
  U.endcard();
  C.start();
})();
