// Reel 78 · Stay or Switch? — the picture. Every frame is a pure function of t (seek(t) contract): no state between
// frames, seeded noise only, each frame sealed in save()/restore(). The clock is the narration: every event is keyed to a
// word in film/words.js (written by place_vo.py → plan_vo.py), so a new take re-times the film by itself.
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, D = window.D, P = D.P, TAU = Math.PI * 2;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 60px Bahn', '700 100px Fredoka', '600 60px Fraunces', '700 60px Fraunces', '400 30px Mono'];

  // ------------------------------------------------------------------ the voice clock
  const WBY = {};
  for (const w of window.WORDS || []) (WBY[w.p] = WBY[w.p] || []).push(w);
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const ps = (p) => WBY[p][0].t0, pe = (p) => WBY[p][WBY[p].length - 1].t1;
  function W(p, word, nth = 0, end = false) {
    let k = 0;
    for (const w of WBY[p]) if (norm(w.w) === norm(word)) { if (k === nth) return end ? w.t1 : w.t0; k++; }
    throw new Error(`no "${word}" (#${nth}) in ${p}`);
  }
  const END = C.bt('end');
  const mj = D.mj, key = D.key;
  const ramp = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));
  const sm = (t, a, b) => mj(ramp(t, a, b));
  const pop = (t, t0, dur = 0.42) => {                       // 0 → 1 with a small overshoot and settle (lands near t0 + 0.1)
    const u = (t - (t0 - 0.1)) / dur; if (u <= 0) return 0; if (u >= 1.4) return 1;
    return 1 - Math.exp(-6 * u) * Math.cos(8.5 * u);
  };

  // ------------------------------------------------------------------ the shots (hard cuts between them)
  const T = {
    stageEnd: ps('n13'),
    letterIn: W('n16', 'One'),
    goatReact: pe('n16') + 0.25,
    switchIn: ps('n17') - 1.1,
    audience: pe('n17') + 0.1,
    ending: ps('n18') - 0.15,
  };

  // ------------------------------------------------------------------ text: bold game-show type, drawn in canvas
  function label(g, text, x, y, size, o = {}) {
    const a = o.a ?? 1; if (a <= 0.002) return;
    g.save(); g.globalAlpha *= clamp(a);
    g.translate(x, y); if (o.s != null) g.scale(o.s, o.s); if (o.rot) g.rotate(o.rot);
    g.font = o.font || `700 ${size}px Fredoka`;
    g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (o.stroke !== false) { g.lineWidth = size * (o.sw ?? 0.16); g.strokeStyle = o.strokeCol || '#1a0838'; g.strokeText(text, 0, 0); }
    if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = size * 0.35; }
    g.fillStyle = o.col || P.gold; g.fillText(text, 0, 0);
    if (window.SCAN) {                                              // safe-zone scan: this label's drawn box, outline included
      const m = g.measureText(text), pad = (o.stroke !== false ? size * (o.sw ?? 0.16) / 2 : 0);
      const al = o.align || 'center', x0 = al === 'left' ? 0 : al === 'right' ? -m.width : -m.width / 2;
      const T = g.getTransform(), pts = [[x0 - pad, -size * 0.55 - pad], [x0 + m.width + pad, -size * 0.55 - pad], [x0 - pad, size * 0.5 + pad], [x0 + m.width + pad, size * 0.5 + pad]]
        .map(([px, py]) => [T.a * px + T.c * py + T.e, T.b * px + T.d * py + T.f]);
      window.SCAN.push({ text, a: g.globalAlpha, x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])), y0: Math.min(...pts.map((p) => p[1])), y1: Math.max(...pts.map((p) => p[1])) });
    }
    g.restore();
  }
  // kinetic type: pops in on t0, lifts out at t1
  function kin(g, t, text, x, y, size, t0, t1, o = {}) {
    const pin = pop(t, t0), out = t1 == null ? 0 : sm(t, t1 - 0.16, t1);
    if (pin <= 0.001 || out >= 0.999) return;
    label(g, text, x, y - out * 30, size, { ...o, s: lerp(0.6, 1, Math.min(1.1, pin)), a: clamp(pin * 3) * (1 - out) });
  }

  // ------------------------------------------------------------------ the stage's layout (stage space; camera s 1 = frame 0)
  const DW = 210, DH = 460, DY = 742, DX = [95, 340, 585], FLOOR = 1208;
  const doorC = (i) => ({ x: DX[i] + DW / 2, y: DY + DH / 2 });
  const knob3 = { x: DX[2] + DW * 0.86, y: DY + DH * 0.56 };
  const HOST = { x: 872, y: FLOOR + 10, s: 0.96 };

  // the goat's own life: chewing, blinks, an ear flick (pure functions of t)
  function goatLife(t, o = {}) {
    const chewOn = o.chewOn ?? 1;
    const ch = (Math.sin(t * TAU * 1.9) + 1) / 2;
    const bl = [0.9, 3.7, 6.2, 9.4, 13.1, 16.6, 20.3, 24.0, 27.9, 31.5, 35.2, 39.0, 42.6, 46.1, 50.0, 53.4, 57.3]
      .reduce((m, b) => Math.max(m, 1 - Math.abs(t - b) / 0.07), 0);
    const flick = [2.4, 8.8, 15.5, 22.7, 30.1, 37.9, 45.5, 52.8].reduce((m, b) => Math.max(m, Math.max(0, 1 - Math.abs(t - b) / 0.18)), 0);
    return { chew: ch * chewOn, chewPhase: t * 1.9, blink: clamp(bl), ear: 0.15 + 0.45 * flick, look: o.look ?? 0 };
  }

  // ------------------------------------------------------------------ shot A: the stage (setup, pick, twist, 100 doors, rows)
  const tA = {
    spot: 0.18, hostTurn: 0.45,
    kicker: W('n01', 'nearly'), kickOut: ps('n02') - 0.05,
    car: W('n02', 'car'), goats: W('n02', 'two'), carOut: ps('n03') + 0.25,
    handUp: ps('n03') - 0.45, handAt: W('n03', 'one'), handDown: W('n04', 'goat') - 0.05,
    knows: W('n04', 'knows'), reach0: W('n04', 'so'), grip: W('n04', 'opens') - 0.1, open: W('n04', 'goat') - 0.22,
    stay: W('h01', 'Stay'), sw: W('h01', 'switch'), ring0: pe('h01') + 0.05, ring1: ps('n05') - 0.3,
    q: ps('n05'), most: ps('n05') + 0.05, ff: W('n05', 'fifty-fifty'),
    odds: W('n07', 'two'), sw7: W('n07', 'switching'), oddsOut: W('n08', 'picture') - 0.25,
    grow0: W('n08', 'picture') - 0.15, grow1: W('n08', 'doors', 0, true) + 0.25,
    pick: W('n09', 'one'), cas0: W('n09', 'opens'), cas1: W('n09', 'goats', 0, true) - 0.05,
    blaze: ps('n10'), k99: ps('n10') - 0.2, k1: W('n10', 'your'), fold0: ps('n11') - 0.05, fold1: ps('n11') + 0.55,
    rows: ps('n11') + 0.25, first: W('n12', 'first'), wrong: W('n12', 'wrong'),
    hostOpen: W('n12', 'whenever'), hides: W('n12', 'hides'), carW: W('n12', 'car'), total: pe('n12') + 0.05,
  };
  // the hundred doors' grid (screen space)
  const G = { cols: 10, rows: 10, w: 60, h: 76, gx: 20, gy: 22, x0: 150, y0: 340 };
  const KEEP = 37, YOURS = 91;
  const gpos = (i) => ({ x: G.x0 + (i % G.cols) * (G.w + G.gx), y: G.y0 + Math.floor(i / G.cols) * (G.h + G.gy) });
  // the order the host opens them: a diagonal wave from the top left, skipping yours and the one he keeps
  const ORDER = [...Array(100).keys()].filter((i) => i !== YOURS && i !== KEEP)
    .sort((a, b) => ((a % 10) + Math.floor(a / 10)) - ((b % 10) + Math.floor(b / 10)) || a - b);
  const openAt = {}; ORDER.forEach((i, k) => { openAt[i] = lerp(tA.cas0, tA.cas1 - 0.35, k / (ORDER.length - 1)); });
  const FLY = 0.75;                                          // seconds for an opened door's light to reach the kept door

  function stageCam(t) {
    // frame 0 is already moving: a slow push, then toward door 3 and the host for the reveal, back for the question
    // (the host stays inside the right-hand safe line, x <= 950, at every key)
    const s = key(t, [[0, 1.0], [tA.reach0, 1.04], [tA.open + 0.4, 1.07], [tA.stay - 0.1, 1.03], [tA.ring1, 1.05], [tA.odds - 0.2, 1.085], [tA.odds + 0.6, 1.06], [tA.grow0, 1.06]]);
    const x = key(t, [[0, -4], [tA.reach0, -24], [tA.open + 0.4, -66], [tA.stay - 0.1, -22], [tA.ring1, -28], [tA.odds - 0.2, -44], [tA.grow0, -30]]);
    const y = key(t, [[0, 10], [tA.reach0, -6], [tA.grow0, -10]]);
    const d = K.drift(t, 3, 0.3);
    return { s, x: x + d.x, y: y + d.y };
  }
  function stageToScreen(cam, p) { return { x: 445 + cam.s * (p.x - 445) + cam.x, y: 990 + cam.s * (p.y - 990) + cam.y }; }

  function shotStage(g, t) {
    const grow = sm(t, tA.grow0, tA.grow1);                 // 0: three doors · 1: the hundred
    const fold = sm(t, tA.fold0, tA.fold1);                 // 0: the hundred · 1: the three rows
    const cam = stageCam(t);
    // the set behind (it recedes as the wall of doors grows)
    g.save();
    K.cam(g, { s: cam.s * lerp(1, 0.7, grow), x: cam.x * (1 - grow), y: cam.y - 120 * grow, ox: 445, oy: 990 });
    D.stageBack(g, { t, floorY: FLOOR, beams: 0.35 + 0.65 * sm(t, tA.spot, tA.spot + 0.25), bulbs: 1, archX: 445, archY: 1160, archR: 620 });
    // spotlights hit the doors on frame 0's first beat
    const hitA = sm(t, tA.spot, tA.spot + 0.12) * (1 - 0.5 * sm(t, tA.spot + 0.6, tA.spot + 1.6));
    if (hitA > 0.01 && grow < 0.99) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const c = doorC(i), rg = g.createRadialGradient(c.x, c.y + 120, 10, c.x, c.y + 120, 330);
        rg.addColorStop(0, D.hexA('#fff1c4', 0.35 * hitA * (1 - grow))); rg.addColorStop(1, 'rgba(255,240,200,0)');
        g.fillStyle = rg; g.fillRect(c.x - 340, c.y - 220, 680, 700);
      }
      g.restore();
    }
    if (grow < 0.98) marquee(g, t, 1 - grow);
    g.restore();

    if (grow < 0.999) threeDoors(g, t, cam, grow);
    if (grow > 0.001 && fold < 0.999) hundred(g, t, grow, fold);
    if (fold > 0.001) rowsProof(g, t, fold);
  }

  function marquee(g, t, a) {
    g.save(); g.globalAlpha = a;
    const x = 445, y = 532;
    g.fillStyle = '#2a0d4f'; K.rrect(g, x - 330, y - 72, 660, 144, 34); g.fill();
    g.strokeStyle = P.gold; g.lineWidth = 7; K.rrect(g, x - 330, y - 72, 660, 144, 34); g.stroke();
    for (let i = 0; i < 22; i++) {
      const u = i / 21, bx = lerp(x - 306, x + 306, u);
      D.bulb(g, bx, y - 72, 6, (Math.floor(t * 7) + i) % 2 ? 1 : 0.4); D.bulb(g, bx, y + 72, 6, (Math.floor(t * 7) + i + 1) % 2 ? 1 : 0.4);
    }
    label(g, 'STAY OR SWITCH?', x, y + 4, 84, { col: '#fff4c8', strokeCol: P.doorD, sw: 0.14, glow: 'rgba(255,190,60,0.9)' });
    g.restore();
  }

  // the host through the setup (arm targets are relative to his feet, in his own scale)
  function hostPose(t) {
    const toLocal = (p) => ({ x: (p.x - HOST.x) / HOST.s, y: (p.y - HOST.y) / HOST.s });
    // a gesture toward something far away keeps the elbow soft: the hand goes 120 px from the shoulder, toward it
    const SHR = { x: -44, y: -384 };
    const toward = (p, r = 120) => { const dx = p.x - SHR.x, dy = p.y - SHR.y, d = Math.hypot(dx, dy) || 1; return { x: SHR.x + dx / d * r, y: SHR.y + dy / d * r }; };
    const kn = toLocal(knob3), pulled = toLocal({ x: knob3.x + 14, y: knob3.y + 16 });   // lets go at the door's edge
    const rest = { x: -38, y: -246 };                                                       // at his side, clear of door 3 and the goat
    const d1 = toward(toLocal({ x: doorC(0).x, y: DY + 120 })), d2 = toward(toLocal({ x: doorC(1).x, y: DY + 120 }));   // above the goat's horns
    const keys = [[0, rest], [tA.reach0, rest], [tA.grip, kn],
      [tA.open + 0.3, pulled], [tA.open + 0.8, rest], [tA.stay - 0.35, rest], [tA.stay + 0.05, d1], [tA.sw - 0.05, d1], [tA.sw + 0.25, d2],
      [tA.ring1, d2], [tA.ring1 + 0.5, rest]];
    const r = { x: key(t, keys.map(([k, v]) => [k, v.x])), y: key(t, keys.map(([k, v]) => [k, v.y])) };
    const rPose = t >= tA.grip - 0.05 && t < tA.open + 0.35 ? 'grip' : 'open';
    // the mic comes up to just under his chin for his line, the arm along his side: it never crosses his face
    const micUp = sm(t, tA.stay - 0.45, tA.stay - 0.1) * (1 - sm(t, tA.ring1 + 0.2, tA.ring1 + 0.6));
    const l = { x: lerp(22, 28, micUp), y: lerp(-318, -342, micUp) };
    const turn = key(t, [[0, 0.55], [tA.hostTurn, 0.55], [tA.hostTurn + 0.45, -0.1], [tA.reach0, -0.1], [tA.grip, -0.35], [tA.open + 0.6, -0.2], [tA.stay - 0.3, -0.05]]);
    let mouth = 0;
    for (const w of WBY.h01) if (t >= w.t0 - 0.02 && t < w.t1) { const ph = (t - w.t0) / Math.max(0.05, w.t1 - w.t0); mouth = ph < 0.2 ? 1 : ph < 0.75 ? 3 : 2; }
    const wink = Math.max(0, 1 - Math.abs(t - (tA.knows + 0.12)) / 0.16);
    const blink = [1.6, 5.2, 9.9, 15.0, 19.6].reduce((m, b) => Math.max(m, 1 - Math.abs(t - b) / 0.07), 0);
    const look = t < tA.reach0 ? { x: -0.3, y: 0.1 } : t < tA.open + 0.5 ? { x: -0.8, y: 0 } : { x: -0.45, y: 0.1 };
    return { t, mic: true, lPose: 'grip', rPose, lArm: l, lFore: 0.6, rArm: r, headTurn: turn, turn: turn * 0.5, mouth, wink, blink: clamp(blink), look, brows: wink > 0 ? 0.6 : 0.15 };
  }

  function threeDoors(g, t, cam, grow) {
    if (grow < 0.001) {
      g.save();
      K.cam(g, { s: cam.s, x: cam.x, y: cam.y, ox: 445, oy: 990 });
      const open3 = sm(t, tA.open, tA.open + 0.42);
      const picked1 = sm(t, tA.handAt - 0.05, tA.handAt + 0.15);
      const oddsOn = sm(t, tA.odds, tA.odds + 0.4), glow1 = oddsOn * 0.16, glow2 = oddsOn * 0.9;
      for (let i = 0; i < 3; i++) {
        // while you decide, the goat looks from door 1 to door 2 and back to you (it's deciding too)
        const gl = key(t, [[0, -0.2], [tA.q + 0.4, -0.2], [tA.q + 0.75, -1], [tA.q + 1.9, -1], [tA.q + 2.25, -0.45], [tA.q + 3.4, -0.45], [tA.q + 3.75, 0], [tA.odds, 0]]);
        const inside = i === 2 ? (g2, x, y, w, h) => D.goat(g2, x + w / 2 + 6, y + h - 6, 0.9, goatLife(t, { look: gl })) : null;
        D.door(g, DX[i], DY, DW, DH, { num: i + 1, t, open: i === 2 ? open3 : 0, picked: i === 0 ? picked1 * (1 - oddsOn) : 0,
          glow: i === 0 ? glow1 : i === 1 ? glow2 : 0, inside });
      }
      D.host(g, HOST.x, HOST.y, HOST.s, hostPose(t));
      g.restore();
    } else if (grow < 0.15) {                                 // the doors start to fly: he fades out where he stood, before the wall forms
      g.save(); K.cam(g, { s: cam.s * lerp(1, 0.7, grow), x: cam.x * (1 - grow), y: cam.y - 120 * grow, ox: 445, oy: 990 });
      g.globalAlpha *= 1 - grow / 0.15; D.host(g, HOST.x, HOST.y, HOST.s, hostPose(t)); g.restore();
    }
    podium(g, t);
    // ---- overlays in screen space
    const a = 1 - sm(t, tA.grow0 - 0.1, tA.grow0 + 0.2);
    if (a <= 0.001) return;
    g.save(); g.globalAlpha = a;
    kin(g, t, 'NEARLY 1,000 PhDs GOT THIS WRONG', 520, 1352, 46, tA.kicker, tA.kickOut, { col: '#ffffff', font: '700 semi-condensed 48px Bahn', sw: 0.18 });
    kin(g, t, '1 CAR', 360, 1362, 96, tA.car, tA.carOut, { col: P.cyan });
    kin(g, t, '2 GOATS', 690, 1362, 96, tA.goats, tA.carOut, { col: '#ffffff' });
    const hk = stageToScreen(cam, { x: DX[2] + DW * 0.45, y: DY - 62 });
    kin(g, t, 'HE KNOWS', hk.x, hk.y, 64, tA.knows, tA.handDown + 0.9, { col: P.gold, rot: -0.06 });
    const out1 = tA.ring1 + 0.1;
    const s1 = stageToScreen(cam, { x: doorC(0).x, y: DY - 70 }), s2 = stageToScreen(cam, { x: doorC(1).x, y: DY - 70 });
    kin(g, t, 'STAY', s1.x, s1.y, 70, tA.stay, out1, { col: '#ffffff' });
    kin(g, t, 'SWITCH', s2.x, s2.y, 70, tA.sw, out1, { col: '#ffffff' });
    if (t > tA.ring0 - 0.1 && t < tA.ring1 + 0.15) {
      const u = ramp(t, tA.ring0, tA.ring1), inA = pop(t, tA.ring0 - 0.05), outA = 1 - sm(t, tA.ring1, tA.ring1 + 0.15);
      g.save(); g.translate(520, 1370); g.globalAlpha *= clamp(inA) * outA;
      g.lineWidth = 18; g.lineCap = 'round';
      g.strokeStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.arc(0, 0, 86, 0, TAU); g.stroke();
      g.strokeStyle = u > 0.7 ? P.pink : P.gold; g.beginPath(); g.arc(0, 0, 86, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - u)); g.stroke();
      label(g, '?', 0, 4, 96, { col: '#ffffff' });
      g.restore();
    }
    const qOut = tA.odds - 0.05;
    kin(g, t, '?', s1.x, s1.y, 110, tA.q, qOut, { col: P.gold });
    kin(g, t, '?', s2.x, s2.y, 110, tA.q + 0.08, qOut, { col: P.gold });
    kin(g, t, 'MOST PEOPLE STAY', 520, 1352, 78, tA.most, tA.ff - 0.12, { col: '#ffffff' });
    kin(g, t, '50 / 50 ?', 520, 1362, 104, tA.ff, tA.sw7 - 0.1, { col: P.gold });
    kin(g, t, 'THE PhDs THOUGHT SO TOO', 520, 1446, 48, W('n06', 'PhDs'), tA.sw7 - 0.1, { col: '#ffffff', font: '700 semi-condensed 48px Bahn', sw: 0.18 });
    kin(g, t, '1 IN 3', s1.x, s1.y, 64, tA.odds, tA.oddsOut, { col: '#ffd9a8' });
    kin(g, t, '2 IN 3', s2.x, s2.y - 6, 104, tA.odds + 0.1, tA.oddsOut, { col: P.gold, glow: 'rgba(255,200,80,0.9)' });
    kin(g, t, 'SWITCHING WINS 2 IN 3', 520, 1358, 72, tA.sw7, tA.oddsOut, { col: '#ffffff' });
    g.restore();
    handPoint(g, t, cam, doorC(0), tA.handUp, tA.handAt, tA.handDown);
  }

  // your podium, in front of you at the bottom of frame: dark wood, a gold rim, a lit nameplate
  function podium(g, t) {
    g.save();
    const top = 1600;
    const pg = g.createLinearGradient(0, top, 0, 1920); pg.addColorStop(0, '#3a1670'); pg.addColorStop(1, '#14062b');
    g.fillStyle = pg; g.beginPath(); g.moveTo(-40, 1960); g.lineTo(-40, top + 40); g.quadraticCurveTo(540, top - 60, 1120, top + 40); g.lineTo(1120, 1960); g.closePath(); g.fill();
    g.strokeStyle = P.gold; g.lineWidth = 12; g.beginPath(); g.moveTo(-40, top + 40); g.quadraticCurveTo(540, top - 60, 1120, top + 40); g.stroke();
    for (let i = 0; i < 14; i++) { const u = i / 13, x = lerp(30, 1050, u), y = top + 40 - 100 * 4 * u * (1 - u) * 0.5 + 34; D.bulb(g, x, y, 7, (Math.floor(t * 5) + i) % 3 ? 0.55 : 1); }
    g.fillStyle = '#1a0838'; K.rrect(g, 380, top + 70, 320, 110, 18); g.fill();
    g.strokeStyle = P.gold; g.lineWidth = 5; K.rrect(g, 380, top + 70, 320, 110, 18); g.stroke();
    label(g, 'YOU', 540, top + 126, 76, { col: '#fff4c8', glow: 'rgba(255,190,60,0.8)', sw: 0.1 });
    g.restore();
  }

  // the POV hand: rises on an arc to point at a target, holds with a breath, lowers away. (stage-space target)
  function handPoint(g, t, cam, target, tUp, tAt, tDown, o = {}) {
    if (t < tUp - 0.01 || t > tDown + 0.6) return;
    const tgt = o.screen ? target : stageToScreen(cam, { x: target.x, y: target.y + DH * 0.62 });
    const rest = { x: tgt.x + 260, y: 2150 };
    // minimum-jerk rise that lands ON the word, a small overshoot that settles, then a hold with a breath
    const rise = sm(t, tUp, tAt);
    const over = t > tAt ? Math.exp(-(t - tAt) * 9) * Math.sin((t - tAt) * 15) * 0.045 : 0;
    const down = sm(t, tDown, tDown + 0.45);
    const u = (rise + over) * (1 - down);
    const arc = Math.sin(Math.PI * clamp(rise)) * 40 * (1 - down);
    const breath = Math.sin(t * 2.2) * 3;
    const tip = { x: lerp(rest.x, tgt.x, u) - arc, y: lerp(rest.y, tgt.y + 40, u) + breath };
    const from = { x: tip.x + 240, y: tip.y + 820 };
    D.youHand(g, from, tip, 'point', o.size || 150);
  }

  // a big number on a dark plate, with a short pointer to the door it names
  // side: 'left' puts the plate left of the door it names, 'right' right of it, with a short pointer between
  function plateLabel(g, t, text, x, y, size, t0, col, to, glow, side) {
    const p = pop(t, t0); if (p <= 0.001) return;
    const k = lerp(0.7, 1, Math.min(1.08, p));
    if (x == null) { g.save(); g.font = `700 ${size}px Fredoka`; const pw = g.measureText(text).width + size * 0.7; g.restore();
      x = side === 'left' ? to.x - 46 - pw / 2 : to.x + 46 + pw / 2; }
    g.save(); g.globalAlpha *= clamp(p * 3);
    g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round';                  // the pointer, under the plate
    g.beginPath(); g.moveTo(x, y); g.lineTo(to.x, to.y); g.stroke();
    g.font = `700 ${size}px Fredoka`; const w = g.measureText(text).width + size * 0.7, h = size * 1.25;
    g.translate(x, y); g.scale(k, k);
    g.fillStyle = 'rgba(16,6,34,0.9)'; K.rrect(g, -w / 2, -h / 2, w, h, h * 0.3); g.fill();
    g.strokeStyle = col; g.lineWidth = 5; K.rrect(g, -w / 2, -h / 2, w, h, h * 0.3); g.stroke();
    g.restore();
    label(g, text, x, y + 2, size, { col, glow, s: k });
  }

  // ---- the hundred doors
  function hundred(g, t, grow, fold) {
    const a = 1 - fold;
    g.save(); g.globalAlpha = a;
    const flyMap = { [YOURS]: 0, [KEEP]: 1, 92: 2 };
    const camS = stageCam(t);
    let keptGlow = 0;
    for (const i of ORDER) if (t >= openAt[i] + FLY) keptGlow += 1 / ORDER.length;
    const keepPulse = t > tA.blaze ? 0.08 * Math.sin((t - tA.blaze) * 6) : 0;
    const back = sm(t, tA.grow0 + 0.3, tA.grow1);
    if (back > 0.01) { g.save(); g.globalAlpha *= back; g.fillStyle = 'rgba(18,6,38,0.94)'; K.rrect(g, G.x0 - 24, G.y0 - 24, 10 * (G.w + G.gx) - G.gx + 48, 10 * (G.h + G.gy) - G.gy + 48, 24); g.fill(); g.restore(); }
    for (let i = 0; i < 100; i++) {
      const gp = gpos(i);
      let x = gp.x, y = gp.y, w = G.w, h = G.h, al = 1;
      if (i in flyMap) {
        const from = stageToScreen(camS, { x: DX[flyMap[i]], y: DY }), fw = DW * camS.s, fh = DH * camS.s;
        x = lerp(from.x, gp.x, grow); y = lerp(from.y, gp.y, grow); w = lerp(fw, G.w, grow); h = lerp(fh, G.h, grow);
      } else {
        const c = gpos(KEEP), dist = Math.hypot(gp.x - c.x, gp.y - c.y) / 900;
        const p = pop(t, tA.grow0 + 0.35 + dist * 0.55, 0.35);
        if (p <= 0.001) continue;
        const k = Math.min(1.08, p); x = gp.x + G.w * (1 - k) / 2; y = gp.y + G.h * (1 - k) / 2; w = G.w * k; h = G.h * k; al = clamp(p * 3);
      }
      const opened = i in openAt ? sm(t, openAt[i], openAt[i] + 0.22) : 0;
      const baseGlow = 0.12 * sm(t, tA.grow1 - 0.2, tA.grow1 + 0.3);
      let glow;
      if (i === KEEP) glow = Math.min(1, baseGlow + keptGlow * 0.95 + keepPulse);
      else if (i === YOURS) glow = baseGlow;
      else glow = baseGlow * (1 - opened);
      const focus = sm(t, tA.k99 - 0.1, tA.k99 + 0.3);                     // the two doors that matter come forward
      g.save(); g.globalAlpha *= al * (i === KEEP || i === YOURS ? 1 : 1 - 0.55 * focus);
      const num = i in flyMap && grow < 0.6 ? flyMap[i] + 1 : i + 1;          // the three keep their own numbers in flight
      D.door(g, x, y, w, h, { num, numSize: w * 0.42, small: grow > 0.5 || !(i in flyMap), t, open: opened * 0.85, glow,
        picked: i === YOURS ? sm(t, tA.pick - 0.05, tA.pick + 0.15) : 0,
        inside: opened > 0 ? (g2, X, Y, Ww, Hh) => D.goatTiny(g2, X + Ww * 0.55, Y + Hh * 0.55, Ww * 0.26) : null });
      g.restore();
    }
    // the light of each opened door, flying into the one he keeps
    const kc = gpos(KEEP), kx = kc.x + G.w / 2, ky = kc.y + G.h / 2;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const i of ORDER) {
      const u = (t - openAt[i] - 0.08) / FLY; if (u <= 0 || u >= 1) continue;
      const gp = gpos(i), sx = gp.x + G.w / 2, sy = gp.y + G.h / 2;
      const e = mj(u), mx = (sx + kx) / 2 + (sy - ky) * 0.25, my = (sy + ky) / 2 - (sx - kx) * 0.25;
      for (let k = 0; k < 4; k++) {
        const ue = Math.max(0, e - k * 0.035), px = (1 - ue) * (1 - ue) * sx + 2 * (1 - ue) * ue * mx + ue * ue * kx, py = (1 - ue) * (1 - ue) * sy + 2 * (1 - ue) * ue * my + ue * ue * ky;
        const rg = g.createRadialGradient(px, py, 0, px, py, 14 - k * 2.5);
        rg.addColorStop(0, D.hexA(P.lightHi, 0.9 - k * 0.2)); rg.addColorStop(1, 'rgba(255,200,80,0)');
        g.fillStyle = rg; g.beginPath(); g.arc(px, py, 14 - k * 2.5, 0, TAU); g.fill();
      }
    }
    g.restore();
    // the tiny host at the bottom right, sweeping his arm as the doors open
    const hs = 0.42, hx = 880, hy = 1490;
    const sweep = sm(t, tA.cas0 - 0.3, tA.cas0) * (1 - sm(t, tA.cas1 + 0.2, tA.cas1 + 0.7));
    const swing = sm(t, tA.cas0, tA.cas1);
    g.save(); g.globalAlpha *= sm(t, tA.grow1 - 0.35, tA.grow1 + 0.05);       // he appears once the wall has formed
    D.host(g, hx, hy, hs, { t, mic: true, lPose: 'grip', lArm: { x: 22, y: -318 }, lFore: 0.6, rPose: 'open',
      rArm: { x: lerp(-64, lerp(-190, -150, swing), sweep), y: lerp(-250, lerp(-420, -300, swing), sweep) }, headTurn: -0.4, turn: -0.2,
      look: { x: -0.8, y: -0.4 }, blink: 0 });
    g.restore();
    kin(g, t, 'HE KNOWS', 742, 1398, 46, tA.cas0 - 0.1, tA.blaze + 0.2, { col: P.gold });   // under the wall, beside him
    const yp = gpos(YOURS);
    if (t > tA.pick - 0.5 && t < tA.cas0 + 0.7) handPoint(g, t, null, { x: yp.x + G.w / 2, y: yp.y + G.h + 6 }, tA.pick - 0.4, tA.pick, tA.cas0 + 0.1, { screen: true, size: 74 });
    kin(g, t, '100 DOORS', 540, 1440, 84, tA.grow1 - 0.25, tA.pick - 0.1, { col: '#ffffff' });
    // first the lit door he left shut, then your dim one: each number big, on a plate, beside its door
    plateLabel(g, t, '99 IN 100', null, ky, 104, tA.k99, P.gold, { x: kx - G.w / 2 - 8, y: ky }, 'rgba(255,200,80,0.9)', 'left');
    plateLabel(g, t, 'YOURS: 1 IN 100', null, yp.y + G.h / 2, 72, tA.k1, '#ffd9a8', { x: yp.x + G.w + 8, y: yp.y + G.h / 2 }, null, 'right');
    g.restore();
  }

  // ---- the three rows: every place the car can be, played one at a time
  function rowsProof(g, t, fold) {
    g.save(); g.globalAlpha = fold;
    g.fillStyle = 'rgba(14,5,30,0.8)'; g.fillRect(0, 0, 1080, 1920);
    // big enough to read on a phone: three doors per row fill the left two thirds, the verdict sits beside each row
    const RW = 176, RH = 236, RG = 32, RX = 80, RY = [392, 688, 984];
    const carAt = [0, 1, 2];                                 // row A: behind 1 · B: behind 2 · C: behind 3
    for (let r = 0; r < 3; r++) {
      const appear = pop(t, tA.rows + r * 0.32, 0.4);
      if (appear <= 0.001) continue;
      const y = RY[r];
      g.save(); g.globalAlpha *= clamp(appear * 2);
      g.translate(0, (1 - Math.min(1, appear)) * 40);
      const wrongRow = r > 0;
      const lit = sm(t, tA.wrong, tA.wrong + 0.3);
      g.globalAlpha *= wrongRow ? 1 : 1 - 0.35 * lit;
      const hostDoor = r === 2 ? 1 : 2;                        // a goat that isn't yours
      const opened = sm(t, tA.hostOpen + r * 0.06, tA.hostOpen + r * 0.06 + 0.3);
      for (let d = 0; d < 3; d++) {
        const x = RX + d * (RW + RG);
        const isCar = carAt[r] === d;
        const content = (g2, X, Y, Ww, Hh) => {
          if (isCar) D.car(g2, X + Ww / 2, Y + Hh - 26, 0.42, { bow: false }); else D.goatTiny(g2, X + Ww / 2, Y + Hh * 0.55, Ww * 0.25);
        };
        D.door(g, x, y, RW, RH, { num: d + 1, numSize: RW * 0.36, small: true, t, open: d === hostDoor ? opened * 0.9 : 0,
          picked: d === 0 ? sm(t, tA.first, tA.first + 0.2) : 0, inside: d === hostDoor ? content : null,
          glow: (d !== 0 && d !== hostDoor && wrongRow) ? sm(t, tA.hides, tA.hides + 0.3) * 0.9 : 0 });
        if (d !== hostDoor || opened < 0.05) {        // see-through: every case at once, until the host's door swings open
          g.save(); g.globalAlpha *= 0.62 * (d === hostDoor ? 1 - opened / 0.05 : 1);
          g.beginPath(); g.rect(x + 8, y + 8, RW - 16, RH - 16); g.clip();
          g.fillStyle = 'rgba(20,6,40,0.55)'; g.fillRect(x, y, RW, RH);
          content(g, x, y, RW, RH);
          g.restore();
        }
      }
      const vx = 804, vy = y + RH / 2;
      if (wrongRow) {
        const t0 = tA.hides + 0.1 + (r - 1) * 0.15;
        kin(g, t, 'SWITCH', vx, vy - 38, 70, t0, null, { col: '#7dffb0', strokeCol: '#0d3b22' });
        kin(g, t, 'WINS', vx, vy + 38, 70, t0 + 0.05, null, { col: '#7dffb0', strokeCol: '#0d3b22' });
      } else {
        kin(g, t, 'STAY', vx, vy - 36, 64, tA.carW + 0.15, null, { col: '#d9d3e6', strokeCol: '#2a2238' });
        kin(g, t, 'WINS', vx, vy + 36, 64, tA.carW + 0.2, null, { col: '#d9d3e6', strokeCol: '#2a2238' });
      }
      g.restore();
    }
    kin(g, t, 'YOUR PICK', RX + RW / 2, 342, 44, tA.first, tA.total + 0.3, { col: '#ffd9a8', font: '700 semi-condensed 44px Bahn' });
    kin(g, t, 'SWITCHING WINS', 540, 1316, 88, tA.total, null, { col: '#ffffff' });
    kin(g, t, '2 OF 3', 540, 1432, 136, tA.total + 0.12, null, { col: P.gold, glow: 'rgba(255,200,80,0.8)' });
    g.restore();
  }

  // ------------------------------------------------------------------ shot B: 1990, the page and the letters
  const tB = { name: W('n13', 'Marilyn'), env0: W('n14', 'About'), ten: W('n14', 'ten'), env1: pe('n14'), phd: ps('n15') };
  function shotMagazine(g, t) {
    g.fillStyle = '#2a1708'; g.fillRect(0, 0, 1080, 1920);
    const rg = g.createRadialGradient(540, 820, 60, 540, 900, 1100); rg.addColorStop(0, 'rgba(255,214,150,0.45)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
    g.save();
    const push = 1 + 0.1 * sm(t, T.stageEnd, tB.env0 + 0.4);
    const slide = sm(t, T.stageEnd, T.stageEnd + 0.4);
    g.translate(540 + (1 - slide) * 700, 880 + (1 - slide) * 60); g.scale(push, push); g.rotate(-0.035 + (1 - slide) * 0.18);
    // the page (our own made-up magazine: no title, no logo)
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-372, -512, 760, 1040);
    g.fillStyle = P.paper; g.fillRect(-380, -520, 760, 1040);
    g.fillStyle = P.paperInk; g.font = '400 26px Mono'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText('SUNDAY  ·  SEPTEMBER 1990', -330, -460);
    g.fillRect(-330, -440, 660, 3);
    g.font = '700 68px Fraunces'; g.fillText('Should you', -330, -360); g.fillText('switch?', -330, -290);
    for (let d = 0; d < 3; d++) {
      const x = -330 + d * 120, y = -230;
      g.strokeStyle = P.paperInk; g.lineWidth = 4; g.strokeRect(x, y, 90, 140);
      g.font = '700 40px Fraunces'; g.fillStyle = P.paperInk; g.fillText(String(d + 1), x + 33, y + 60);
      if (d === 2) { g.fillStyle = P.paperD; g.fillRect(x + 3, y + 3, 84, 134); D.goatTiny(g, x + 45, y + 76, 20); }
    }
    const hl = sm(t, W('n13', 'switch') - 0.25, W('n13', 'switch') + 0.35);
    if (hl > 0) { g.fillStyle = 'rgba(255,214,0,0.55)'; g.fillRect(-338, -40, 560 * hl, 56); }
    g.fillStyle = P.paperInk; g.font = '700 46px Fraunces'; g.fillText('Yes. You should switch.', -330, 0);
    const r = C.mulberry32(1990);
    g.fillStyle = 'rgba(29,26,23,0.5)';
    for (let k = 0; k < 13; k++) { const w = 560 + r() * 100; g.fillRect(-330, 50 + k * 34, w, 8); }
    g.restore();
    kin(g, t, 'MARILYN VOS SAVANT · 1990', 540, 1450, 58, tB.name - 0.1, tB.ten - 0.15, { col: '#ffffff', font: '700 semi-condensed 58px Bahn', sw: 0.16 });
    // the letters: a few, then a pour, until the page is buried
    const nEnv = 260, rr = C.mulberry32(78);
    for (let k = 0; k < nEnv; k++) {
      const ta = lerp(tB.env0, tB.env1 + 0.4, Math.pow(k / nEnv, 0.55));
      const x = 120 + rr() * 840, y = 360 + rr() * 1100, rot = (rr() - 0.5) * 1.1, w = 150 + rr() * 70, seed = k + 3, phd = rr() < 0.18;
      const f = (t - ta) / 0.32; if (f <= 0) continue;
      const e = mj(clamp(f)), fall = (1 - e) * -260, sc = lerp(1.35, 1, e);
      D.envelope(g, x, y + fall, w * sc, rot + (1 - e) * 0.6, { phd, seed });
      if (k % 9 === 4) {                                                  // some say it on the outside: WRONG!
        g.save(); g.translate(x, y + fall); g.rotate(rot + (1 - e) * 0.6 - 0.25);
        g.font = `700 ${Math.round(w * sc * 0.2)}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = '#d8343f'; g.fillText('WRONG!', 0, w * sc * 0.12); g.restore();
      }
    }
    const r2 = C.mulberry32(1000);
    for (let k = 0; k < 7; k++) {
      const ta = tB.phd - 0.1 + k * 0.09, x = 170 + r2() * 740, y = 560 + r2() * 700, rot = (r2() - 0.5) * 0.7;
      const f = (t - ta) / 0.4; if (f <= 0) continue;
      const e = mj(clamp(f));
      D.envelope(g, x, y - (1 - e) * 300, 300 * lerp(1.4, 1, e), rot, { phd: true, seed: 500 + k });
    }
    if (t > tB.ten - 0.1) {
      const n = Math.max(100, Math.round(10000 * sm(t, tB.ten, tB.env1 - 0.15) / 100) * 100);
      kin(g, t, `${n.toLocaleString('en-US')} LETTERS`, 540, 1440, 92, tB.ten, tB.phd - 0.15, { col: P.gold, glow: 'rgba(255,200,80,0.6)' });
    }
    kin(g, t, 'NEARLY 1,000 PhDs', 540, 1440, 82, tB.phd, null, { col: '#ffffff' });
  }

  // ------------------------------------------------------------------ shot C: the letter
  const tC = { you: W('n16', 'You'), goat: W('n16', 'goat') };
  function letterPage(g, t, o = {}) {
    // the page at (0, 0), 820 × 520
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-404, -244, 820, 520);
    g.fillStyle = '#fbf7ec'; g.fillRect(-410, -260, 820, 520);
    g.strokeStyle = 'rgba(70,120,200,0.25)'; g.lineWidth = 2;
    for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(-390, -200 + k * 54); g.lineTo(390, -200 + k * 54); g.stroke(); }
    const ink = o.ink || '#1b1520';
    D.scrawl(g, 'YOU ARE THE', -372, -200, 82, ink, o.rv1 ?? 1, 11);           // its right edge stays inside x 950 at 1.12×
    if (o.goatWord) o.goatWord(g, ink, o.rv2 ?? 1);
    else D.scrawl(g, 'GOAT!', -250, 0, 136, ink, o.rv2 ?? 1, 23, 0.66);
  }
  function shotLetter(g, t) {
    g.fillStyle = '#1d0e33'; g.fillRect(0, 0, 1080, 1920);
    const out = sm(t, T.letterIn - 0.05, tC.you - 0.05);            // the page slides up out of its envelope
    const k = 1.05 + 0.03 * sm(t, T.letterIn, T.goatReact);
    const envA = 1 - sm(t, tC.you - 0.2, tC.you + 0.15);
    if (envA > 0.01) { g.save(); g.globalAlpha = envA; D.envelope(g, 540, 1300 + (1 - envA) * 120, 900, 0.03, { seed: 9 }); g.restore(); }
    g.save(); g.translate(540, lerp(1240, 880, out)); g.rotate(-0.05 * out);
    g.scale(k, k);
    const per = (a, b, n) => [...Array(n).keys()].map((i) => sm(t, lerp(a, b, i / n), lerp(a, b, (i + 1) / n)));
    letterPage(g, t, { rv1: per(tC.you - 0.05, tC.goat - 0.12, 9), rv2: per(tC.goat - 0.05, tC.goat + 0.35, 5) });
    g.restore();
  }

  // ------------------------------------------------------------------ shot D: the goat hears it
  function shotGoatReact(g, t) {
    g.save();
    K.cam(g, { s: 2.05, x: -500, y: -140, ox: 445, oy: 990 });
    D.stageBack(g, { t, floorY: FLOOR, beams: 0.6, bulbs: 1 });
    D.door(g, DX[1], DY, DW, DH, { num: 2, t, open: 0 });
    D.door(g, DX[2], DY, DW, DH, { num: 3, t, open: 0.92 });
    const stop = sm(t, T.goatReact + 0.05, T.goatReact + 0.3);
    const L = goatLife(t, { chewOn: 1 - stop, look: 0 });
    D.goat(g, DX[2] + DW / 2 + 10, FLOOR + 18, 1.0, { ...L, ear: lerp(L.ear, -0.8, stop), brow: stop, tilt: 0.08 * stop });
    // the letter flutters down at its feet
    const fl = sm(t, T.goatReact + 0.1, T.switchIn - 0.1);
    const lx = lerp(DX[2] + 20, DX[2] - 40, fl) + Math.sin(fl * 9) * 30, ly = lerp(DY - 200, FLOOR + 30, fl);
    g.save(); g.translate(lx, ly); g.rotate(Math.sin(fl * 7) * 0.6 * (1 - fl) + 0.2); g.scale(0.16, 0.16 * (0.4 + 0.6 * Math.abs(Math.cos(fl * 6))));
    letterPage(g, t, {});
    g.restore();
    g.restore();
  }

  // ------------------------------------------------------------------ shot E: you switch, and door 2 opens on the car
  const tE = { point: ps('n17') - 0.8, open: ps('n17') - 0.5 };          // the door opens before the words; the cheer comes after them
  function shotSwitch(g, t) {
    const cam = { s: 1.04, x: -14, y: 0 };                                // the host's face and mic stay inside x 950
    g.save();
    K.cam(g, { s: cam.s, x: cam.x, y: cam.y, ox: 445, oy: 990 });
    D.stageBack(g, { t, floorY: FLOOR, beams: 1, bulbs: 1 });
    const open2 = sm(t, tE.open, tE.open + 0.4);
    const carIn = (g2, x, y, w, h) => {
      const rg = g2.createRadialGradient(x + w / 2, y + h * 0.6, 10, x + w / 2, y + h * 0.6, h * 0.7);
      rg.addColorStop(0, 'rgba(255,240,190,0.9)'); rg.addColorStop(1, 'rgba(255,200,80,0)');
      g2.fillStyle = rg; g2.fillRect(x, y, w, h);
      D.car(g2, x + w / 2, y + h - 18, 0.52, {});
    };
    D.door(g, DX[0], DY, DW, DH, { num: 1, t, picked: 1 - sm(t, tE.point - 0.1, tE.point + 0.1) });
    D.door(g, DX[1], DY, DW, DH, { num: 2, t, open: open2, inside: carIn, picked: sm(t, tE.point - 0.05, tE.point + 0.15) });
    D.door(g, DX[2], DY, DW, DH, { num: 3, t, open: 0.92 });
    D.goat(g, DX[2] + DW / 2 + 10, FLOOR + 18, 0.78, { ...goatLife(t, { chewOn: 1 }), look: -0.6 });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); confetti(g, t, tE.open + 0.05); g.restore();   // in front of the doors, behind the host
    const cheer = sm(t, tE.open, tE.open + 0.4);
    D.host(g, HOST.x, HOST.y, HOST.s, { t, mic: true, lPose: 'grip', lArm: { x: 22, y: -318 }, lFore: 0.6, rPose: 'open',
      rArm: { x: lerp(-64, -170, cheer), y: lerp(-250, -420, cheer) }, headTurn: -0.5, turn: -0.2,
      look: { x: -0.9, y: 0 }, mouth: t > tE.open + 0.1 ? 2 : 0, brows: 0.6 });
    g.restore();
    podium(g, t);
    handPoint(g, t, cam, doorC(1), T.switchIn - 0.05, tE.point, tE.open + 0.5);
  }
  function confetti(g, t, t0) {
    if (t < t0) return;
    const r = C.mulberry32(2026), cols = [P.gold, P.pink, P.cyan, '#ffffff', '#7dffb0'];
    for (let k = 0; k < 140; k++) {
      const x0 = r() * 1080, v = 380 + r() * 520, sway = 20 + r() * 50, ph = r() * TAU, sz = 9 + r() * 10, c = cols[k % cols.length], dl = r() * 0.4;
      const u = t - t0 - dl; if (u < 0) continue;
      const y = -40 + v * u, x = x0 + Math.sin(u * 3 + ph) * sway;
      if (y > 1980) continue;
      g.save(); g.translate(x, y); g.rotate(u * 5 + ph); g.scale(1, Math.cos(u * 7 + ph));
      g.fillStyle = c; g.fillRect(-sz / 2, -sz / 3, sz, sz * 0.66); g.restore();
    }
  }

  // ------------------------------------------------------------------ shot F: the audience on its feet (the season's thief sits)
  function person(g, x, y, s, o) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const up = o.up || 0, skin = o.skin, shirt = o.shirt;
    g.fillStyle = shirt; g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(-48, -88, 0, -94); g.quadraticCurveTo(48, -88, 46, 0); g.closePath(); g.fill();
    for (const sd of [-1, 1]) {
      const S = { x: sd * 36, y: -80 }, Tt = up > 0.01 ? { x: sd * lerp(52, 88, up), y: lerp(-10, -205, up) + Math.sin(o.t * 9 + sd + x) * 8 * up } : { x: sd * 50, y: -8 };
      const { E, W: Wr } = D.ik(S, Tt, 62, 58, sd > 0 ? -1 : 1);
      D.limb(g, S, E, 24, 20, shirt); D.limb(g, E, Wr, 20, 17, shirt);
      g.save(); g.translate(Wr.x, Wr.y); g.rotate(Math.atan2(Wr.y - E.y, Wr.x - E.x)); D.hand(g, 'open', 30, skin, D.mix(skin, '#000000', 0.25), sd > 0 ? -1 : 1); g.restore();
    }
    g.fillStyle = skin; g.beginPath(); g.ellipse(0, -124, 30, 36, 0, 0, TAU); g.fill();
    g.fillStyle = o.hair; g.beginPath(); g.ellipse(0, -146, 31, 20, 0, Math.PI, TAU); g.fill();
    g.fillStyle = '#1a1012'; for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 11, -126, 3.5, 0, TAU); g.fill(); }
    g.fillStyle = '#5a1f1f'; g.beginPath(); g.ellipse(0, -106, up > 0.3 ? 9 : 6, up > 0.3 ? 8 : 3, 0, 0, TAU); g.fill();
    g.restore();
  }
  function shotAudience(g, t) {
    g.fillStyle = '#12062a'; g.fillRect(0, 0, 1080, 1920);
    const rg = g.createRadialGradient(540, 300, 80, 540, 700, 1300); rg.addColorStop(0, 'rgba(255,120,200,0.35)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
    const skins = ['#8a5a3c', '#c58c63', '#e1b591', '#5e3b29', '#a8714c'], shirts = ['#2b6cb0', '#c53030', '#2f855a', '#b7791f', '#6b46c1', '#d53f8c', '#319795'], hairs = ['#1a1012', '#3b2416', '#0e0b0a', '#5a3a22'];
    const r = C.mulberry32(404);
    g.save(); g.filter = 'blur(1.2px)'; thief(g, 742, 610, 0.62, t); g.restore();
    for (const [row, y, s, n] of [[0, 640, 0.62, 7], [1, 900, 0.82, 6], [2, 1220, 1.08, 5], [3, 1600, 1.4, 4]]) {
      for (let k = 0; k < n; k++) {
        const x = 80 + (k + 0.5) * (920 / n) + (row % 2 ? 40 : -20);
        const lag = r() * 0.18;
        if (row === 0 && Math.abs(x - 742) < 70) continue;           // clear round the thief
        person(g, x, y, s, { t, up: sm(t, T.audience - 0.05 + lag, T.audience + 0.3 + lag), skin: skins[(k + row) % 5], shirt: shirts[(k * 3 + row) % 7], hair: hairs[(k + row * 2) % 4] });
      }
    }
    g.fillStyle = 'rgba(10,4,24,0.35)'; g.fillRect(0, 1500, 1080, 420);
  }
  function thief(g, x, y, s, t) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#5b5f66'; g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(-48, -88, 0, -94); g.quadraticCurveTo(48, -88, 46, 0); g.closePath(); g.fill();
    const sip = (Math.sin(t * 1.4) + 1) / 2;
    const S = { x: 34, y: -78 }, Tt = { x: 20, y: lerp(-70, -100, sip) };
    const { E, W: Wr } = D.ik(S, Tt, 60, 56, -1);
    D.limb(g, S, E, 24, 20, '#5b5f66'); D.limb(g, E, Wr, 20, 17, '#5b5f66');
    g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(Wr.x - 9, Wr.y - 26, 18, 24); g.fillStyle = '#b06a2c'; g.fillRect(Wr.x - 7, Wr.y - 18, 14, 14);
    g.save(); g.translate(Wr.x, Wr.y); g.rotate(-1.2); D.hand(g, 'grip', 28, '#b07a55', '#8a5a3c', -1); g.restore();
    g.fillStyle = '#b07a55'; g.beginPath(); g.ellipse(0, -124, 30, 36, 0, 0, TAU); g.fill();
    g.fillStyle = '#6e1a24'; g.beginPath(); g.ellipse(0, -150, 33, 18, 0, Math.PI, TAU); g.fill(); g.fillRect(-33, -152, 66, 8);
    g.beginPath(); g.ellipse(-30, -148, 26, 7, -0.15, 0, TAU); g.fill();
    g.fillStyle = '#1a1012'; for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 11, -126, 3.5, 0, TAU); g.fill(); }
    g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(14, -112, 3.2, 0, TAU); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ shot G: the compliment, and the goat eats the letter
  const tG = { comp: W('n18', 'compliment'), eat0: pe('n18') + 0.15 };
  function shotEnding(g, t) {
    g.save();
    K.cam(g, { s: 2.3, x: -470, y: -230, ox: 445, oy: 990 });
    D.stageBack(g, { t, floorY: FLOOR, beams: 0.8, bulbs: 1, archX: 445, archY: 1160, archR: 620 });
    g.restore();
    g.fillStyle = 'rgba(20,6,40,0.35)'; g.fillRect(0, 0, 1080, 1920);
    const re = sm(t, tG.comp - 0.35, tG.comp + 0.05);
    const eat = sm(t, tG.eat0 + 0.35, END - 0.35);
    const lift = sm(t, tG.eat0 + 0.35, tG.eat0 + 0.75);                    // the letter goes up into its mouth
    if (lift < 0.999) { g.save(); g.translate(lerp(540, 615, lift), lerp(1250, 1185, lift)); g.rotate(-0.08 + 0.35 * lift); g.scale(1.12 * (1 - lift * 0.87), 1.12 * (1 - lift * 0.91));
    letterPage(g, t, { goatWord: (g2, ink) => {
      const spread = 1 + 0.42 * re, h = 136, w = h * 0.66, gap = h * 0.22, x0 = -330;
      const col = D.mix(ink, '#d4a019', re);
      'GOAT'.split('').forEach((ch, i) => D.scrawl(g2, ch, x0 + i * (w + gap) * spread, 0, h, col, 1, 23 + i * 5, 0.66));
      if (re < 0.99) { g2.save(); g2.globalAlpha *= 1 - re; D.scrawl(g2, '!', x0 + 4 * (w + gap), 0, h, ink, 1, 43, 0.66); g2.restore(); }
      if (re > 0.01) for (let i = 0; i < 4; i++) {
        const dp = pop(t, tG.comp - 0.3 + i * 0.07, 0.35); if (dp <= 0) continue;
        g2.fillStyle = '#d4a019'; g2.beginPath(); g2.arc(x0 + i * (w + gap) * spread + w + (w + gap) * (spread - 1) * 0.5 + gap * 0.45, h * 0.97, 14 * Math.min(1.1, dp), 0, TAU); g2.fill();
      }
    } });
    g.restore(); }
    kin(g, t, 'G.O.A.T.', 520, 520, 150, tG.comp - 0.15, null, { col: P.gold, glow: 'rgba(255,200,80,0.9)' });
    kin(g, t, 'GREATEST OF ALL TIME', 520, 650, 64, tG.comp + 0.05, null, { col: '#ffffff' });
    // the goat's head comes down from the top right and takes the letter (head and neck only, close)
    const lean = sm(t, tG.eat0 - 0.15, tG.eat0 + 0.45);
    const chew = t > tG.eat0 + 0.5 ? (Math.sin(t * TAU * 2.2) + 1) / 2 : 0;
    const bleat = Math.max(0, 1 - Math.abs(t - (END - 0.6)) / 0.26);            // with the bleat's sound (cues.py: END - 0.86, 0.55 s)
    if (lean > 0.001) {
      D.goatHeadOnly(g, lerp(1260, 660, lean), lerp(1000, 960, lean), 2.3, { chew: Math.max(chew, bleat * 0.9), chewPhase: t * 2.2, blink: 0,
        ear: 0.2 + 0.4 * bleat, look: -0.4, bleat, tilt: lerp(0.5, 0.2, lean), neckX: 330, neckY: -120,
        inMouth: lift > 0.85 ? (g2) => { g2.save(); g2.rotate(0.3); const k = 0.13 * (1 - 0.55 * eat); g2.scale(k, k * (1 - 0.5 * eat)); letterPage(g2, t, { goatWord: () => {} }); g2.restore(); } : null });
    }
  }

  // ------------------------------------------------------------------ the one scene: each shot paints its own time
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; K.clear(g); g.save();
      if (window.SCAN) window.SCAN.length = 0;
      if (t < T.stageEnd) shotStage(g, t);
      else if (t < T.letterIn) shotMagazine(g, t);
      else if (t < T.goatReact) shotLetter(g, t);
      else if (t < T.switchIn) shotGoatReact(g, t);
      else if (t < T.audience) shotSwitch(g, t);
      else if (t < T.ending) shotAudience(g, t);
      else shotEnding(g, t);
      g.restore();
    },
  });

  window.SHOTS = T;
  U.endcard();
  U.grain(0.06);
  C.start();
})();
