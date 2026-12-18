// Reel 90 What Could Kill Her?: the film. Every scene is a pure function of t: no timers, no Math.random.
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const U = window.UI, R = window.ROOM, KD = window.KID, CD = window.CARDS;
  const { ease, easeOut } = CD;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn'];
  const TAU = Math.PI * 2;

  // ------------------------------------------------------------------ the clock (seconds). Overridden by film/timing.js from the placed voice.
  const TM = Object.assign({
    ringStart: 3.3, ringEnd: 11.4,
    ans: 11.9, wBattery: 12.4, wRemote: 13.4, resume: 17.2, cut1: 19.15,
    v04: 19.0, wi0: 20.6, diag0: 23.6, wThroat: 24.3, wBurn: 25.0, wHours: 26.0, wFine: 27.5,
    adv0: 29.5, wWait: 30.6, wHosp: 32.6, honey0: 34.7, wSlow: 38.2, endA: 40.7,
  }, window.TIMING || {});
  const seg01 = (t, a, b) => clamp((t - a) / (b - a));
  const tw = (t) => (t < TM.ringEnd ? t : t < TM.resume ? TM.ringEnd : t - (TM.resume - TM.ringEnd));   // world time: frozen from ringEnd to resume

  // ------------------------------------------------------------------ camera: world (cx, cy) at the frame's centre, scale s
  function setCam(g, v) { g.setTransform(v.s, 0, 0, v.s, 540 - v.s * v.cx, 960 - v.s * v.cy); }
  const toScreen = (v, p) => [540 + v.s * (p[0] - v.cx), 960 + v.s * (p[1] - v.cy)];
  const V0 = { s: 1, cx: 540, cy: 960 };
  const V_ANS = { s: 2.5, cx: 648, cy: 1318 };
  const V_RACE = { s: 1.62, cx: 500, cy: 1250 };
  const lerpV = (a, b, u) => ({ s: lerp(a.s, b.s, u), cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u) });
  function roomView(t) {
    if (t < TM.ans) return V0;
    if (t < TM.resume) {
      const u = ease(seg01(t, TM.ans, TM.ans + 1.6));
      const v = lerpV(V0, V_ANS, u);
      return { ...v, s: v.s * (1 + 0.025 * seg01(t, TM.ans + 1.6, TM.resume)) };
    }
    const u = ease(seg01(t, TM.resume + 0.42, TM.resume + 0.86));   // she turns out of shot first, then we pull back to the race
    return lerpV({ ...V_ANS, s: V_ANS.s * 1.025 }, V_RACE, u);
  }

  // ------------------------------------------------------------------ where she is
  const G0 = [468, 1300], G1 = [352, 1262], G2 = [478, 1318];
  const depthS = (gy) => 1.3 + (gy - 1300) * 0.0011;
  const T_CRAWL1 = [4.15, 6.05], T_CRAWL2 = [TM.resume + 0.52, TM.resume + 1.42];
  const D1 = Math.hypot(G1[0] - G0[0], G1[1] - G0[1]) / depthS(1281), D2 = Math.hypot(G2[0] - G1[0], G2[1] - G1[1]) / depthS(1292);
  const BLINKS = [1.9, 5.2, 9.6, 16.0, 20.4, 22.2];
  const blinkAt = (t) => (BLINKS.some((b) => t >= b && t < b + 0.12) ? 1 : 0);

  // a profile state: { mode: 'profile', P, hip, dir, s } or a front state: { mode: 'front', F, hip, s }
  function kidState(tReal) {
    const t = tReal >= TM.ringEnd && tReal < TM.resume ? TM.ringEnd - 1e-4 : tReal;
    const Pz = KD.POSES;
    // 0 – 3.4 s: sitting, block held up in front, looking at the gate
    if (t < 3.62) {
      const P = { ...Pz.sitHold, blink: blinkAt(t) };
      P.hipY += Math.sin(t * TAU / 2.8) * 0.8;                     // a breath
      if (t >= 3.4) { P.nHand = 'open'; P.fHand = 'open'; P.block = null; const u = ease(seg01(t, 3.4, 3.62)); P.nh = [lerp(58, 50, u), lerp(-36, -20, u)]; P.fh = [lerp(56, 46, u), lerp(-42, -22, u)]; }
      return profileAt(P, G0, -1);
    }
    // 3.62 – 4.15: tuck, then onto hands and knees
    if (t < 4.15) {
      const P = t < 3.9 ? KD.mix({ ...Pz.sitHold, nHand: 'open', fHand: 'open', block: null, nh: [50, -20], fh: [46, -22] }, Pz.tuck, ease(seg01(t, 3.62, 3.9)))
        : KD.mix(Pz.tuck, KD.crawlPose(0), ease(seg01(t, 3.9, 4.15)));
      return profileAt(P, G0, -1);
    }
    // 4.15 – 6.05: the crawl to the gate (distance-driven, so hands and knees stay planted)
    if (t < T_CRAWL1[1]) {
      const u = crawlU(t, T_CRAWL1), d = u * D1;
      const gp = [lerp(G0[0], G1[0], u), lerp(G0[1], G1[1], u)];
      const P = KD.crawlPose(d); P.blink = blinkAt(t);
      return profileAt(P, gp, -1);
    }
    // 6.05 – 6.5: up onto her knees, hands to the bars
    if (t < 6.5) return profileAt(KD.mix(KD.crawlPose(D1), Pz.kneelGrip, ease(seg01(t, 6.05, 6.5))), G1, -1);
    // 6.5 – 7.6: two rattles
    if (t < 7.6) {
      const P = { ...Pz.kneelGrip, blink: blinkAt(t) };
      const r = rattle(t);
      P.nh = [P.nh[0] - r, P.nh[1]]; P.fh = [P.fh[0] - r, P.fh[1]];   // her hands pull back toward her
      P.torsoA -= r * 0.006; P.mouth = r > 4 || JOLTS.some((j) => t >= j && t < j + 0.25) ? 'open' : 'closed';
      return profileAt(P, G1, -1);
    }
    // 7.6 – 7.82: she drops back onto her bottom (profile), then on the bump turns to face us
    if (t < 7.72) return profileAt(KD.mix(Pz.kneelGrip, { ...Pz.sitRest, nHand: 'open', fHand: 'open' }, ease(seg01(t, 7.6, 7.72))), G1, -1);
    // the turn: her head comes round to us first (three frames), then her body follows
    if (t < 7.82) return profileAt({ ...Pz.sitRest, nHand: 'open', fHand: 'open', frontHead: true, lookUp: 0.25, blink: 0 }, G1, -1);
    // 7.82 – 11.4 (and through the freeze), and the first 0.27 s after it: facing us under the shelf, reaching for the tea
    if (t < TM.resume + 0.27) return frontGate(t);
    // then she turns and crawls for the battery
    if (t < T_CRAWL2[0]) return profileAt(KD.mix(Pz.tuck, KD.crawlPose(0), ease(seg01(t, TM.resume + 0.27, T_CRAWL2[0]))), G1, 1);
    if (t < T_CRAWL2[1]) {
      const u = crawlU(t, T_CRAWL2, true), d = u * D2;
      const gp = [lerp(G1[0], G2[0], u), lerp(G1[1], G2[1], u)];
      return profileAt(KD.crawlPose(d), gp, 1);
    }
    // her near hand reaches for the disc and lands on the empty rug a beat after yours took it
    const base = KD.crawlPose(D2);
    const u = ease(seg01(t, T_CRAWL2[1], T_CRAWL2[1] + 0.22));
    const P = { ...base };
    P.nh = [lerp(base.nh[0], 96, u), base.groundY - 2 - Math.sin(Math.PI * u) * 16]; P.nHand = u > 0.98 ? 'flat' : 'open';
    P.headA = lerp(base.headA, 0.35, ease(seg01(t, T_CRAWL2[1] + 0.25, T_CRAWL2[1] + 0.45)));   // she looks down at her empty hand
    return profileAt(P, G2, 1);
  }
  const crawlU = (t, [a, b], fast) => { const x = seg01(t, a, b); return fast ? x * x * (3 - 2 * x) * 0.15 + x * 0.85 : x * x * (3 - 2 * x); };
  // the rattle: two clear jolts. Each is a hard pull toward her (the gate's panel comes with her hands), then a ringing wobble.
  const JOLTS = [6.72, 7.22];
  function jolt(t, t0) {
    const x = t - t0;
    if (x < 0 || x > 0.42) return 0;
    if (x < 0.05) return Math.sin((x / 0.05) * Math.PI / 2);
    const y = x - 0.05;
    return Math.cos(y * TAU / 0.12) * Math.exp(-y * 9);
  }
  const rattle = (t) => 18 * (jolt(t, JOLTS[0]) + jolt(t, JOLTS[1]));      // > 0: pulled toward her
  function profileAt(P, gp, dir) {
    const s = depthS(gp[1]);
    return { mode: 'profile', P, hip: [gp[0], gp[1] + P.hipY * s], dir, s, ground: gp };
  }
  // facing us under the shelf
  function frontGate(t) {
    const s = depthS(G1[1]);
    const hip = [G1[0] - 6, G1[1] - 24 * s];
    const F = { face: 'neutral', blink: blinkAt(t), hands: ['fist', 'fist'] };
    const land = seg01(t, 7.82, 8.05);
    F.bounce = -Math.sin(Math.PI * land) * 6;                      // the bump of landing
    const up = ease(seg01(t, 7.95, 8.4)), reach = ease(seg01(t, 8.2, 8.6));
    const down = t >= TM.resume ? ease(seg01(t, TM.resume, TM.resume + 0.25)) : 0;
    F.lookUp = up * (1 - down);
    const k = reach * (1 - down);
    // gimme: the hands open and close in turn, and the arms bob a little with them
    const ph = (t - 8.6) * 2.4;
    const lOpen = Math.sin(ph * TAU) > 0, rOpen = Math.sin(ph * TAU + Math.PI) > 0;
    const bobL = k * Math.sin(ph * TAU) * 5, bobR = k * Math.sin(ph * TAU + Math.PI) * 5;
    F.lh = [lerp(-44, -84, k), lerp(0, -168, k) + bobL];
    F.rh = [lerp(44, 84, k), lerp(0, -168, k) + bobR];
    F.hands = k > 0.6 ? [lOpen ? 'open' : 'fist', rOpen ? 'open' : 'fist'] : ['fist', 'fist'];
    F.face = k > 0.6 ? (Math.sin(ph * TAU * 0.5) > 0.2 ? 'o' : 'neutral') : 'neutral';
    if (t >= 8.6 && t < TM.ringEnd) F.bounce += Math.max(0, Math.sin((t - 8.6) * TAU * 1.2)) * -3;
    return { mode: 'front', F, hip, s };
  }

  // ------------------------------------------------------------------ the dropped block: from her hands to the rug, a bounce and a tumble
  function blockA(g, t) {
    const t0 = 3.4;                                                  // the frame her hands open, the block leaves them
    if (t < t0) return;   // in her hands (drawn by the rig)
    const st0 = kidState(3.399), s = st0.s;
    const held = [st0.hip[0] - 72 * s, st0.hip[1] - 44 * s];
    const rest = [446, 1398];                                       // it bounces toward us, out of her way
    const x = t - t0;
    let p, r;
    if (x < 0.34) { const u = x / 0.34; p = [lerp(held[0], rest[0] - 14, u), lerp(held[1], rest[1], u * u)]; r = 0.5 * u; }
    else if (x < 0.62) { const u = (x - 0.34) / 0.28; p = [lerp(rest[0] - 14, rest[0], u), rest[1] - Math.sin(Math.PI * u) * 18]; r = lerp(0.5, 0.12, u); }
    else { p = rest; r = 0.12; }
    R.block(g, p[0], p[1], 52 * s, '#ff5a5f', 'A', r);
  }

  // ------------------------------------------------------------------ the room, drawn for world time
  function drawRoom(g, t, o = {}) {
    const tt = tw(t);
    R.wall(g);
    R.windowView(g, tt);
    R.curtains(g);
    R.tv(g, tt, o.tvThief ? 'thief' : 'ball');
    R.shelf(g, tt, o.shelfExtra);
    R.socket(g);
    R.floor(g);
    R.stairs(g);
    const dogInfo = R.dog(g, tt);
    R.counter(g, tt);
    R.rug(g);
    R.sunPatches(g);
    R.stacker(g, 236, 1386);
    R.block(g, 340, 1392, 58, '#3d8bff', 'B', -0.12);
    R.ball(g, 812, 1262, 32);
    if (!o.noRemote) R.remote(g, R.L.remote.x, R.L.remote.y, R.L.remote.rot, { tray: 1 });
    if (!o.noBattery) R.battery(g);
    R.gate(g, tt, o.gateDx || 0, (o.gateDx || 0) * 0.0016);
    return dogInfo;
  }
  function glints(g, t, dogInfo, o = {}) {
    const tt = tw(t), L = R.L;
    R.glint(g, ...R.knifePos(), 15, tt, 2.9, 0.1);
    R.glint(g, ...R.latchPos(o.gateDx || 0), 14, tt, 3.3, 0.55);
    R.glint(g, L.shelf.x + 38, L.shelf.y - 46, 13, tt, 3.1, 0.8);
    R.glint(g, ...dogInfo.tag, 12, tt, 3.7, 0.3);
    if (!o.noBattery) R.glint(g, L.batt.x - 6, L.batt.y - 5, 14, tt, 3.0, 0.42);
  }
  function drawKid(g, st, o = {}) {
    if (!st) return;
    if (st.mode === 'profile') {
      const P = { ...st.P };
      if (P.block) P.drawBlock = (gg) => R.block(gg, 0, 0, 52, '#ff5a5f', 'A', 0);
      KD.drawProfile(g, P, st.hip, st.dir, st.s);
    } else KD.drawFront(g, { ...st.F, held: o.held }, st.hip, st.s);
  }

  // ------------------------------------------------------------------ frame 0's line and the ring
  function banner(g, a) {
    if (a <= 0.001) return;
    g.save(); g.globalAlpha *= a;
    const l1 = 'ONE THING IN THIS ROOM', l2 = 'COULD KILL HER.';
    g.font = '700 condensed 70px Bahn'; const w1 = g.measureText(l1).width;
    g.font = '700 condensed 118px Bahn'; const w2 = g.measureText(l2).width;
    const x = 54, y = 292, pad = 22, w = Math.max(w1, w2) + pad * 2, h = 70 + 118 + 34;
    CD.safe(g, 'banner', x, y, x + w, y + h);
    g.fillStyle = 'rgba(0,0,0,0.16)'; R.rr(g, x + 6, y + 8, w, h, 16); g.fill();
    g.fillStyle = '#ffffff'; R.rr(g, x, y, w, h, 16); g.fill();
    g.textBaseline = 'alphabetic';
    g.font = '700 condensed 70px Bahn'; g.fillStyle = '#1b2430'; g.fillText(l1, x + pad, y + 76);
    g.font = '700 condensed 118px Bahn'; g.fillStyle = '#e8382b'; g.fillText(l2, x + pad, y + 76 + 120);
    g.restore();
  }
  function ringAt(g, t, a) {
    if (a <= 0.001) return;
    const u = clamp((t - TM.ringStart) / (TM.ringEnd - TM.ringStart));
    g.save(); g.globalAlpha *= a;
    CD.stopwatch(g, 872, 412, 58, u);
    g.restore();
  }

  // ------------------------------------------------------------------ the race: your hand from the bottom-right corner
  const T_HAND = { in: TM.resume + 0.9, at: TM.resume + 1.26, pinch: TM.resume + 1.32, lift: TM.resume + 1.42, out: TM.resume + 1.85 };
  function handRace(g, t, v) {
    if (t < T_HAND.in || t > T_HAND.out + 0.1) return;
    const B = R.L.batt;
    const corner = [v.cx + 560 / v.s, v.cy + 1000 / v.s];          // just past the frame's bottom-right corner
    const atW = [B.x + 34, B.y + 30];
    let wr, pose = 'open';
    if (t < T_HAND.at) { const u = easeOut(seg01(t, T_HAND.in, T_HAND.at)); wr = [lerp(corner[0] - 40, atW[0], u), lerp(corner[1], atW[1], u)]; }
    else if (t < T_HAND.lift) { wr = atW; pose = t < T_HAND.pinch ? 'open' : 'pinch'; }
    else { const u = ease(seg01(t, T_HAND.lift, T_HAND.out)); wr = [lerp(atW[0], corner[0] + 60, u), lerp(atW[1], corner[1] + 40, u)]; pose = 'pinch'; }
    const from = [wr[0] + 260, wr[1] + 330];
    const holding = pose === 'pinch' ? (gg) => { gg.save(); gg.translate(60, -4); gg.rotate(-0.3); R.battery(gg, 0, 0, 0.75); gg.restore(); } : null;
    CD.yourHand(g, wr, from, pose, 1.05, { holding });
  }

  // ------------------------------------------------------------------ the close-up: her pout, your block, her grin
  function closeUp(g, t) {
    const s = depthS(G2[1]);
    const hip = [G2[0] + 6, G2[1] - 24 * s];
    const v = { s: 2.9, cx: hip[0] + 24, cy: hip[1] - 82 };
    setCam(g, v);
    drawRoom(g, t, { noBattery: true });
    const give = TM.cut1 + 0.45, take = TM.cut1 + 0.95;
    const F = { face: 'pout', blink: blinkAt(t), hands: ['fist', 'fist'], lookUp: 0.55, lh: [-44, 0], rh: [44, 0] };
    if (t >= take) { F.face = t > take + 0.12 ? 'grin' : 'o'; F.hands = ['grip', 'grip']; const u = ease(seg01(t, take, take + 0.3)); F.lh = [lerp(-44, -24, u), lerp(0, -40, u)]; F.rh = [lerp(44, 24, u), lerp(0, -40, u)]; F.lookUp = lerp(0.55, 0.3, u); }
    const held = t >= take ? (gg) => { const u = ease(seg01(t, take, take + 0.3)); R.block(gg, 0, lerp(-10, -52, u), 50, '#ff5a5f', 'A', 0); } : null;
    KD.drawFront(g, { ...F, held }, hip, s);
    // your hand brings the block in from the bottom-right and lets go
    if (t >= give && t < take + 0.45) {
      const u = easeOut(seg01(t, give, take)), out = ease(seg01(t, take + 0.05, take + 0.45));
      const target = [hip[0] + 4 * s, hip[1] - 14 * s];
      const start = [v.cx + 480 / v.s, v.cy + 980 / v.s];
      const wr = [lerp(start[0], target[0] + 46, u) + out * 140, lerp(start[1], target[1] + 40, u) + out * 200];
      const holding = t < take ? (gg) => { R.block(gg, 64, -6, 48, '#ff5a5f', 'A', 0.1); } : null;
      CD.yourHand(g, wr, [wr[0] + 170, wr[1] + 260], t < take ? 'hold' : 'open', 0.62, { holding });
    }
    return v;
  }

  // ------------------------------------------------------------------ the what-if tint (cool, a little desaturated)
  function tint(g, a = 1) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a;
    g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,0.55)'; g.fillRect(0, 0, 1080, 1920);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#9fc2ff'; g.fillRect(0, 0, 1080, 1920);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(40,80,160,0.10)'; g.fillRect(0, 0, 1080, 1920);
    g.restore();
  }

  // she plays, happy (the what-if's first picture, and the inset)
  function playing(g, t, hip, s) {
    const ph = (t - TM.wi0) * 1.6;
    const bang = Math.max(0, Math.sin(ph * TAU));
    const F = { face: Math.sin(ph * TAU) > 0.4 ? 'grin' : 'smile', blink: blinkAt(t), hands: ['grip', 'grip'], lh: [-30, 4 - bang * 22], rh: [30, 4 - bang * 22], lookUp: 0 };
    const held = (gg) => R.block(gg, 0, -6 - bang * 22, 46, '#ff5a5f', 'A', 0);
    KD.drawFront(g, { ...F, held }, hip, s);
  }

  function whatIfA(g, t) {
    const s = depthS(G2[1]);
    const hip = [G2[0] + 6, G2[1] - 24 * s];
    setCam(g, { s: 2.4, cx: hip[0] + 8, cy: hip[1] - 96 });
    drawRoom(g, t, { noBattery: true });
    playing(g, t, hip, s);
    g.setTransform(1, 0, 0, 1, 0, 0);
    tint(g);
    CD.header(g, "WHAT IF SHE'D SWALLOWED IT?", 300);
  }

  function whatIfB(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#5f86c9'); bg.addColorStop(1, '#3d5f9e');
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    CD.header(g, "WHAT IF SHE'D SWALLOWED IT?", 300);
    const a = easeOut(seg01(t, TM.diag0, TM.diag0 + 0.3));
    const slide = ease(seg01(t, TM.wThroat - 0.35, TM.wThroat + 0.45));
    const burn = ease(seg01(t, TM.wBurn, TM.wHours + 1.4)) * 0.9;
    g.save(); g.globalAlpha = a;
    CD.diagram(g, 420, 930, lerp(1.0, 1.08, a), { u: slide, burn, spark: t >= TM.wBurn ? t : -1, throatLabel: seg01(t, TM.wThroat, TM.wThroat + 0.2) });
    g.restore();
    // the stopwatch to 2 hours (its hand runs clockwise: one turn an hour)
    if (t >= TM.wBurn - 0.2) {
      const u = ease(seg01(t, TM.wBurn, TM.wHours + 0.6));
      CD.stopwatch(g, 826, 590, 80, u, { fillTo: true, fillCol: '#ff8a3d', handTurns: u * 2 });
      CD.label(g, [{ t: '2 HOURS', size: 62 }], 826, 700, { align: 'center', a: seg01(t, TM.wHours - 0.1, TM.wHours + 0.05) });
    }
    CD.label(g, [{ t: 'SERIOUS BURNS IN 2 HOURS', size: 74, c: '#e8382b' }], 540, 1330, { align: 'center', a: seg01(t, TM.wHours - 0.1, TM.wHours + 0.05) });
    // she may seem fine: her, playing, in a circle
    if (t >= TM.wFine - 0.25) {
      const k = easeOut(seg01(t, TM.wFine - 0.25, TM.wFine + 0.1));
      g.save();
      const cx = 776, cy = 990, r = 150 * k;
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.arc(cx + 6, cy + 8, r + 8, 0, TAU); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, r + 8, 0, TAU); g.fill();
      g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip();
      const s = depthS(G2[1]), hip = [G2[0] + 6, G2[1] - 24 * s];
      const vv = { s: 1.35 * k + 0.01, cx: hip[0], cy: hip[1] - 80 };
      g.setTransform(vv.s, 0, 0, vv.s, cx - vv.s * vv.cx, cy - vv.s * vv.cy);
      drawRoom(g, t, { noBattery: true });
      playing(g, t, hip, s);
      g.restore();
      tint(g, 0.0);
      CD.label(g, [{ t: 'SHE MAY SEEM FINE', size: 56 }], 716, 1160, { align: 'center', a: seg01(t, TM.wFine, TM.wFine + 0.15) });
    }
  }

  // IF YOU THINK SHE HAS: you lift her up, then the hospital
  function advice(g, t) {
    const t2 = TM.wHosp - 0.3;
    if (t < t2) {
      // you scoop her up: your arms from the bottom corners, elbows bent out, hands under her arms; she comes up toward you,
      // her legs dangling, her weight tipping her toward you
      const s0 = depthS(G2[1]);
      const reach = easeOut(seg01(t, TM.adv0, TM.adv0 + 0.35));            // your hands come in under her arms
      const lift = ease(seg01(t, TM.adv0 + 0.4, TM.adv0 + 1.15));           // and up she comes
      const settle = Math.sin(Math.PI * seg01(t, TM.adv0 + 1.15, TM.adv0 + 1.5)) * 0.04;
      const s = s0 * (1 + 0.16 * lift - settle * 0.5);                       // nearer the lens as she comes up
      const hip = [G2[0] + 6, G2[1] - 24 * s0 - lift * 190 + settle * 40];
      const v = { s: 1.75, cx: G2[0] + 6, cy: G2[1] - 230 };
      setCam(g, v); drawRoom(g, t, { noBattery: true });
      KD.drawFront(g, { face: 'o', blink: 0, hands: ['open', 'open'], lh: [lerp(-60, -74, reach), lerp(-10, -128, reach)], rh: [lerp(60, 74, reach), lerp(-10, -122, reach)],
        lookUp: -0.1 * lift, headTilt: 0.03 * Math.sin(t * 7) * lift, dangle: lift, lean: 0 }, hip, s);
      // her armpits, on screen
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (const sx of [-1, 1]) {
        const pit = toScreen(v, [hip[0] + sx * 40 * s, hip[1] - 52 * s]);
        const wr = [pit[0] + sx * 34 + (1 - reach) * sx * 120, pit[1] + 14 + (1 - reach) * 160];
        const sh = [sx < 0 ? -420 : 1500, 1960];                                   // your shoulders, beyond the frame's sides
        const el = [sx < 0 ? lerp(70, 110, lift) : lerp(1010, 970, lift), lerp(1700, 1610, lift)];   // elbows bent, out by the corners
        CD.yourArm(g, sh, el, wr, sx);
      }
      g.setTransform(1, 0, 0, 1, 0, 0); tint(g);
    } else {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#bfe3ff'; g.fillRect(0, 0, 1080, 1920);
      g.fillStyle = '#9fd28a'; g.fillRect(0, 1340, 1080, 580);
      const k = easeOut(seg01(t, t2, t2 + 0.35));
      CD.hospital(g, 540, 1010, lerp(0.92, 1.0, k), t);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    CD.header(g, 'IF YOU THINK SHE HAS:', 300);
    CD.label(g, [{ t: "DON'T WAIT TO SEE.", size: 84, c: '#e8382b' }], 540, 440, { align: 'center', a: seg01(t, TM.wWait - 0.05, TM.wWait + 0.1) });
    CD.label(g, [{ t: 'GO TO THE HOSPITAL, NOW.', size: 76 }], 540, 1400, { align: 'center', a: seg01(t, TM.wHosp, TM.wHosp + 0.12) });
  }

  // OVER 1 YEAR OLD? honey on the way
  function honeyCard(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#fff3d6'; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#ffe3a3'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(120 + i * 120, 1700 + (i % 2) * 40, 70, 0, TAU); g.fill(); }
    CD.header(g, 'OVER 1 YEAR OLD?', 300);
    const k = easeOut(seg01(t, TM.honey0, TM.honey0 + 0.35));
    const slow = seg01(t, TM.wSlow - 0.2, TM.wSlow + 0.1);
    CD.honeyJar(g, 300, 740 - (1 - k) * 40, 1.15);
    const dip = (t - TM.honey0) % 2.2, f = dip < 0.6 ? ease(dip / 0.6) : dip < 1.6 ? 1 : 1 - ease((dip - 1.6) / 0.6);
    if (slow < 1) {
      g.save(); g.globalAlpha *= 1 - slow;
      CD.teaspoon(g, 600, 600 + f * 30, 1.7, 0.5, f);
      CD.stopwatch(g, 800, 900, 66, 0, { fillTo: true, fillCol: '#ffb627', handTurns: ((t - TM.honey0) / 3) % 1 });
      CD.label(g, [{ t: 'EVERY 10 MIN', size: 46 }], 800, 985, { align: 'center' });
      g.restore();
    }
    if (slow > 0) {
      g.save(); g.globalAlpha *= slow;
      const burn = 0.25 + 0.12 * seg01(t, TM.wSlow, TM.wSlow + 2);
      CD.diagram(g, 770, 800, 0.62, { u: 1, burn, honey: seg01(t, TM.wSlow - 0.1, TM.wSlow + 0.5), spark: -1 });
      g.restore();
      CD.label(g, [{ t: 'CAN SLOW THE BURN', size: 52 }], 716, 1035, { align: 'center', a: seg01(t, TM.wSlow + 0.1, TM.wSlow + 0.25) });
    }
    CD.label(g, [{ t: '2 TEASPOONS OF HONEY', size: 80 }, { t: 'EVERY 10 MINUTES, ON THE WAY', size: 56, c: '#9a5a1a' }], 540, 1110, { align: 'center', a: seg01(t, TM.honey0 + 0.25, TM.honey0 + 0.45) });
    CD.label(g, [{ t: 'NEVER INSTEAD OF THE HOSPITAL', size: 54, c: '#e8382b' }, { t: 'Up to 6 times, within 12 hours of swallowing', size: 38, w: 600, stretch: 'semi-condensed' }, { t: "US Poison Control's guideline", size: 32, w: 600, stretch: 'semi-condensed', c: '#55606c' }], 540, 1300, { align: 'center', a: seg01(t, TM.honey0 + 0.6, TM.honey0 + 0.8) });
  }

  // ------------------------------------------------------------------ the ending: the tape, the shelf, her grin (no words)
  function ending(g, t) {
    const tA = TM.endA, tB = TM.endA + 1.25, tC = TM.endA + 1.95;
    const tapeU = ease(seg01(t, tA + 0.25, tA + 0.9));
    if (t < tB) {
      setCam(g, { s: 3.4, cx: 700, cy: 1330 }); drawRoom(g, t, { noBattery: true });
      R.remote(g, 700, 1330, -0.12, { tray: 0, batt: true, tape: tapeU });
      const wr = [lerp(820, 768, tapeU), lerp(1420, 1338, tapeU)];
      CD.yourHand(g, wr, [wr[0] + 120, wr[1] + 160], 'flat', 0.42);
    } else if (t < tC) {
      setCam(g, { s: 2.6, cx: 300, cy: 650 });
      const put = ease(seg01(t, tB, tB + 0.45));
      const rp = [lerp(290, 258, put), lerp(760, 642, put)];
      drawRoom(g, t, { noBattery: true, noRemote: true });
      R.remote(g, rp[0], rp[1], lerp(0.3, 0, put), { tray: 0, batt: true, tape: 1 });
      const wr = [rp[0] + 70, rp[1] + 40];
      const away = ease(seg01(t, tB + 0.45, tB + 0.6));
      if (t < tB + 0.6) CD.yourHand(g, [wr[0] + away * 80, wr[1] + away * 120], [wr[0] + 160, wr[1] + 300], put > 0.95 ? 'open' : 'hold', 0.48);
    } else {
      // she sits on the rug: the shelf (the tea and the taped remote) up on the left, the TV (the little thief waves) on the right
      const push = ease(seg01(t, tC + 1.25, tC + 2.4));            // a slow push in on her grin; the shelf stays in the top-left
      setCam(g, { s: lerp(1.38, 1.7, push), cx: lerp(540, 480, push), cy: lerp(1000, 1150, push) });
      drawRoom(g, t, { noBattery: true, noRemote: true, tvThief: true, shelfExtra: (gg) => R.remote(gg, 258, 642, 0, { tray: 0, batt: true, tape: 1 }) });
      const s = depthS(1318);
      const hip = [556, 1318 - 24 * s];
      const reach = ease(seg01(t, tC + 0.05, tC + 0.35)), give = ease(seg01(t, tC + 0.95, tC + 1.2)), show = ease(seg01(t, tC + 1.25, tC + 1.6));
      const ph = (t - tC) * 2.4;
      const kk = reach * (1 - give);
      const F = { face: kk > 0.6 ? 'o' : 'neutral', blink: 0, lookUp: kk, headTilt: -0.12 * kk, hands: kk > 0.6 ? [Math.sin(ph * TAU) > 0 ? 'open' : 'fist', Math.sin(ph * TAU) > 0 ? 'fist' : 'open'] : ['fist', 'fist'] };
      F.lh = [lerp(-44, -96, kk), lerp(0, -160, kk)]; F.rh = [lerp(44, 60, kk), lerp(0, -170, kk)];
      let held = null;
      if (show > 0) {
        F.face = show > 0.5 ? 'grin' : 'smile'; F.hands = ['grip', 'grip']; F.lookUp = 0; F.headTilt = 0;
        F.lh = [-30, lerp(4, -30, show)]; F.rh = [30, lerp(4, -30, show)];
        held = (gg) => R.block(gg, 0, lerp(-6, -40, show), 46, '#ff5a5f', 'A', 0);
      } else held = (gg) => R.block(gg, 70, 20, 50, '#ff5a5f', 'A', 0.1);
      KD.drawFront(g, { ...F, held }, hip, s);
    }
  }

  // ------------------------------------------------------------------ the scene
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
      g.save();
      if (t < TM.cut1) {
        const v = roomView(t);
        setCam(g, v);
        const st = kidState(t);
        const gateDx = t >= 6.5 && t < 7.7 ? rattle(t) * 1.25 * st.s : 0;     // the panel comes toward her with her hands
        const dogInfo = drawRoom(g, t, { noBattery: t >= T_HAND.pinch, gateDx });
        blockA(g, tw(t));
        drawKid(g, st);
        glints(g, t, dogInfo, { noBattery: t >= T_HAND.pinch, gateDx });
        // each jolt rattles the gate: three short shake marks by its top rail for a moment
        for (const j of JOLTS) {
          const k = seg01(t, j, j + 0.18);
          if (t < j || k >= 1) continue;
          g.save(); g.strokeStyle = `rgba(31,39,51,${0.85 * (1 - k)})`; g.lineWidth = 7; g.lineCap = 'round';
          const gx = R.L.gate.x1 + 20 + gateDx, gy = R.L.gate.top + 30;
          for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(gx + 6 + i * 4, gy - 30 + i * 26); g.lineTo(gx + 26 + i * 4, gy - 36 + i * 26); g.stroke(); }
          for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(R.L.gate.x0 - 30 + gateDx, gy - 30 + i * 26); g.lineTo(R.L.gate.x0 - 10 + gateDx, gy - 36 + i * 26); g.stroke(); }
          g.restore();
        }
        handRace(g, t, v);
        g.setTransform(1, 0, 0, 1, 0, 0);
        const outA = 1 - ease(seg01(t, TM.ans, TM.ans + 0.3));
        banner(g, outA); ringAt(g, t, outA);
        // the answer's label, by the disc
        if (t >= TM.wBattery - 0.1 && t < TM.resume + 0.15) {
          const p = toScreen(v, [R.L.batt.x, R.L.batt.y]);
          const a = seg01(t, TM.wBattery - 0.1, TM.wBattery + 0.05) * (1 - seg01(t, TM.resume, TM.resume + 0.15));
          const L1 = [{ t: 'BUTTON BATTERY', size: 72, c: '#e8382b' }];
          if (t >= TM.wRemote) L1.push({ t: 'FELL OUT OF THE REMOTE', size: 40 });
          const box = CD.label(g, L1, Math.max(70, p[0] - 330), Math.max(300, p[1] - 330), { a });
          if (box && a > 0.5) {
            g.save(); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.lineCap = 'round';
            g.beginPath(); g.moveTo(box.x + box.w * 0.45, box.y + box.h); g.lineTo(p[0] - 14, p[1] - 30); g.stroke(); g.restore();
          }
        }
      } else if (t < TM.wi0) closeUp(g, t);
      else if (t < TM.diag0) whatIfA(g, t);
      else if (t < TM.adv0) whatIfB(g, t);
      else if (t < TM.honey0) advice(g, t);
      else if (t < TM.endA) honeyCard(g, t);
      else ending(g, t);
      g.restore();
    },
  });

  U.endcard();
  C.start();
})();
