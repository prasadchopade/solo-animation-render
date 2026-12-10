// Reel 69 Is It a Yes? — the film. One canvas, a pure function of t: every shot is painted from scratch each frame.
// The clock comes from the placed narration (window.WORDS via KIT.words): change a take and the picture follows.
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI;
  const { PAL, ease, spring, prog, mark, setFont, wrap, layout, cursor, balloon, paperBubble, tag, phone, mailHeader,
    summariseButton, trainBanner, sticky, handsBehind, thumbs, rr, TAU } = window.D;
  C.fonts = ['400 30px Bahn', '600 30px Bahn', '700 condensed 100px Bahn', '700 semi-condensed 40px Bahn'];

  // ------------------------------------------------------------------ the clock, from the placed words
  const S = (p) => K.pStart(p), E = (p) => K.pEnd(p), WT = (p, i) => K.wordT(p, i);
  const T = {};
  T.tap = E('n01') + 0.1;                 // your thumb taps "Summarise with Claude"
  T.pop = T.tap + 0.1;                    // Claude pops out of the button
  T.grab = WT('a02', 2) - 0.05;           // on "He's": Claude has the knot
  T.deflate = [T.grab + 0.05, T.grab + 1.0];
  T.tagUp = T.grab + 0.9;                 // the tag in Claude's hand, carried to the top
  T.push = [T.tap - 0.2, S('n03') + 0.6]; // the camera moves in on the screen
  T.banner = S('n03') - 0.1;              // the train app: one seat left
  T.tick1 = E('n03') + 0.2; T.tick2 = E('n03') + 0.62;
  T.mark = [S('n05') + 0.05, E('n05')];   // the marker runs along the no
  T.burst = E('n05') + 0.32;              // silence, then the tag bursts
  T.split = S('n06') - 0.22;              // the frame splits into his phone and yours

  // ------------------------------------------------------------------ his reply (what his AI wrote)
  const REPLY = [
    'Hi,',
    'Thank you so much for letting me know, and congratulations to your whole family! What a wonderful occasion. I really appreciate the notice, and I\'m always happy to support your time off.',
    'As you know, the launch lands that same week and the team is stretched thin. Would it be possible to look at dates after the 20th instead? I\'m sure we can find a window that works for everyone.',
    'Wishing you all a beautiful celebration!',
    'Warm regards, Sam',
  ];
  const NO_FROM = 'Would', NO_TO = 'instead?';

  let G = null;   // the main canvas context (set in build)

  // ------------------------------------------------------------------ the office behind you (soft)
  function officeBack(g, t, o = {}) {
    const wall = g.createLinearGradient(0, 0, 0, 1920);
    wall.addColorStop(0, '#dbe8df'); wall.addColorStop(0.5, '#cfdfe9'); wall.addColorStop(1, '#c4d2e2');
    g.fillStyle = wall; g.fillRect(-400, -400, 1880, 2720);
    // big windows with late light
    for (let i = 0; i < 4; i++) {
      const x = -60 + i * 300, y = 120, w = 250, h = 560;
      const wg = g.createLinearGradient(x, y, x + w, y + h);
      wg.addColorStop(0, '#fff6d1'); wg.addColorStop(1, '#ffe7a3');
      g.fillStyle = wg; rr(g, x, y, w, h, 10); g.fill();
      g.fillStyle = 'rgba(150, 170, 190, 0.35)'; g.fillRect(x + w / 2 - 4, y, 8, h);
      // the city behind the glass: soft blocks
      g.fillStyle = 'rgba(160, 175, 205, 0.45)';
      for (let k = 0; k < 3; k++) { const bh = 140 + ((i * 3 + k) * 53) % 160; g.fillRect(x + 20 + k * 74, y + h - bh, 56, bh); }
    }
    // the floor and a row of desks
    g.fillStyle = '#dde3ec'; g.fillRect(-400, 760, 1880, 1600);
    for (let i = 0; i < 5; i++) {
      const x = -120 + i * 280, y = 760;
      g.fillStyle = PAL.desk; rr(g, x, y, 240, 40, 8); g.fill();
      g.fillStyle = PAL.leg; g.fillRect(x + 14, y + 40, 10, 120); g.fillRect(x + 216, y + 40, 10, 120);
      g.fillStyle = '#2b3040'; rr(g, x + 70, y - 110, 120, 80, 8); g.fill();
      g.fillStyle = '#e9ecf6'; rr(g, x + 76, y - 104, 108, 68, 5); g.fill();
    }
    if (o.him !== false) himBack(g, 880, 690, 0.62, t);
  }
  // him, small and soft at a far desk, head down over his phone (the plant: frame 0)
  function himBack(g, x, y, k, t) {
    g.save(); g.translate(x, y); g.scale(k, k);
    g.fillStyle = PAL.shirtHim; rr(g, -70, -40, 140, 170, 50); g.fill();
    g.fillStyle = PAL.skinHim; g.beginPath(); g.ellipse(0, -95, 46, 54, 0.15, 0, TAU); g.fill();
    g.fillStyle = PAL.hairHim; g.beginPath(); g.ellipse(-4, -118, 48, 36, 0.15, Math.PI * 0.95, Math.PI * 2.05); g.fill();
    g.fillStyle = PAL.phone; rr(g, -18, 10, 36, 56, 6); g.fill();
    g.fillStyle = PAL.skinHim; g.beginPath(); g.ellipse(-26, 48, 18, 14, 0, 0, TAU); g.ellipse(26, 48, 18, 14, 0, 0, TAU); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ shot A: your phone, the summary, the pick
  const PH = { x: 540, y: 1010, w: 500, h: 1000 };
  const SCR = { x: PH.x - PH.w / 2 + 18, y: PH.y - PH.h / 2 + 18, w: PH.w - 36, h: PH.h - 36 };
  const BAL = { x: 540, y: 930, rx: 290, ry: 330, kx: -0.34 };
  const BTN = { x: 540, y: SCR.y + SCR.h - 62 };
  const TAG = { x: 470, y: 782 };
  let BODY = null;   // the reply laid out on your screen (words with their final places), made in build

  function confettiWords(g, t, o) {
    // every word of the reply flies out of the knot and settles into its line under the tag
    const [k0, k1] = o.knot, t0 = T.deflate[0];
    setFont(g, 25, 400); g.textAlign = 'left';
    BODY.words.forEach((w, i) => {
      const r = C.mulberry32(500 + i), d0 = t0 + 0.75 * (i / BODY.words.length) + 0.05 * r();
      const u = t - d0; if (u <= 0) return;
      const fly = clamp(u / 0.45), settle = ease.io(prog(t, d0 + 0.32, d0 + 1.05));
      const ang = -Math.PI / 2 + (r() - 0.5) * 2.2, sp = 260 + 380 * r();
      const fx = k0 + Math.cos(ang) * sp * ease.out(fly), fy = k1 + Math.sin(ang) * sp * ease.out(fly) + 300 * fly * fly;
      const x = lerp(fx, w.x, settle), y = lerp(fy, w.y, settle), rot = (r() - 0.5) * 1.6 * (1 - settle);
      const isNo = w.no && t >= T.mark[0];
      g.save(); g.translate(x, y); g.rotate(rot);
      g.fillStyle = settle > 0.98 ? (o.dim ? PAL.ink2 : PAL.uiInk) : '#5a3f9c';
      g.fillText(w.w, 0, 0); g.restore();
    });
  }
  function markNo(g, t) {
    // the marker runs along the words of the no, line by line
    const k = prog(t, T.mark[0], T.mark[1]); if (k <= 0) return;
    const ws = BODY.words.filter((w) => w.no);
    const total = ws.reduce((s, w) => s + w.wd + 7, 0); let acc = 0;
    g.fillStyle = PAL.marker;
    for (const w of ws) {
      const take = clamp((k * total - acc) / (w.wd + 7)); acc += w.wd + 7;
      if (take > 0) g.fillRect(w.x - 3, w.y - 22, (w.wd + 7) * ease.out(take), 30);
    }
  }

  function shotA(g, t) {
    // camera: wide at frame 0, then in on the screen for the summary and the pick
    const push = ease.io(prog(t, T.push[0], T.push[1]));
    const creep = 0.035 * ease.out(prog(t, 0, T.push[0] + 0.4)) * (1 - push);     // frame 0 is never still
    const dr = K.drift(t, 5);
    const sc = lerp(1, 1.2, push) + creep, oy = lerp(1010, 1110, push), ox = lerp(540, 470, push);
    g.save();
    g.translate(ox + dr.x * (1 - push), oy + dr.y * (1 - push)); g.scale(sc, sc); g.translate(-ox, -oy);
    g.save(); g.filter = 'blur(5px)'; officeBack(g, t); g.restore();
    // the desk edge under your hands
    g.fillStyle = '#eef0f5'; g.fillRect(-200, 1560, 1480, 600);
    // the phone, its screen, and what's on it
    const scr = (g, sx, sy, sw, sh) => {
      const hb = mailHeader(g, sx, sy, sw);
      if (t >= T.deflate[0]) { markNo(g, t); confettiWords(g, t, { knot: S_KNOT(t), dim: true });
        if (t > T.deflate[1] + 0.9) mark(g, SCR.x + 24, 836, SCR.w - 48, BODY.bottom - 836, 'email'); }
      summariseButton(g, BTN.x, BTN.y, { press: t > T.tap - 0.05 && t < T.tap + 0.18 ? 1 : 0, alpha: 1 - prog(t, T.deflate[1], T.deflate[1] + 0.3) * 0.65 });
    };
    // the sticky note on the back of the phone, peeking out at the top-left
    sticky(g, 200, 516, { r: -0.2, ring: prog(t, T.mark[0] + 0.1, T.mark[1] + 0.1) });
    handsBehind(g, PH.x, PH.y, PH.w, PH.h);
    phone(g, PH.x, PH.y, { w: PH.w, h: PH.h, case: PAL.caseYou, screen: scr });
    // his reply, bulging out of the screen as a glossy balloon, until Claude lets the air out
    const def = prog(t, T.deflate[0], T.deflate[1]);
    const bs = def <= 0 ? 1 : Math.max(0, 1 - ease.in(def) * 0.92 - 0.04 * Math.sin(def * 18) * (1 - def));
    const knot = S_KNOT(t);
    if (def < 1) {
      g.save();
      // shrink toward the knot, which Claude holds
      g.translate(knot[0], knot[1]); g.scale(bs, bs); g.translate(-knot[0], -knot[1]);
      balloon(g, BAL.x, BAL.y, 1, { rx: BAL.rx, ry: BAL.ry, kx: BAL.kx, t, text: REPLY, fs: 24, wob: 0.6, seed: 2, alpha: 1 - clamp((def - 0.85) / 0.15) });
      g.restore();
    }
    // the tag: Claude's one line, carried up to the top of the screen
    const tg = prog(t, T.tagUp - 0.2, T.tagUp + 0.55), tgs = spring(t, T.tagUp - 0.2, 1, 0.5);
    const burst = t >= T.burst ? prog(t, T.burst, T.burst + 0.18) : 0;
    if (t >= T.tagUp - 0.2 && burst < 1) {
      const tx = lerp(knot[0] + 40, TAG.x, ease.io(tg)), ty = lerp(knot[1] - 40, TAG.y, ease.io(tg));
      tag(g, tx, ty, 'He\'s happy to support your time off!', { s: clamp(tgs, 0, 1.2) * (1 + 0.5 * burst), alpha: 1 - burst, fs: 30, maxW: 300 });
    }
    // the train app's last seat
    const bn = spring(t, T.banner, 0.9, 0.55);
    if (t >= T.banner) trainBanner(g, 540, lerp(SCR.y - 80, SCR.y + 150, clamp(bn, 0, 1.1)), 430, { pulse: Math.max(0, Math.sin((t - T.banner) * 6)) * (t < T.burst ? 1 : 0) });
    // Claude
    claudeA(g, t, knot);
    // your hands
    thumbs(g, PH.x, PH.y, PH.w, PH.h, { tap: [BTN.x + 120, BTN.y + 10, t < T.tap ? prog(t, T.tap - 0.45, T.tap) : 1 - prog(t, T.tap + 0.05, T.tap + 0.45)] });
    g.restore();
    // the burst: a few shards and a flash
    if (burst > 0) {
      const p = burst;
      g.fillStyle = `rgba(255,255,255,${0.9 * p})`; g.fillRect(0, 0, 1080, 1920);
    }
  }
  // where the balloon's knot is (Claude's grip): fixed until the tag goes up
  function S_KNOT(t) { return [BAL.x + BAL.rx * BAL.kx, BAL.y + BAL.ry * 1.16 + 6]; }

  function claudeA(g, t, knot) {
    if (t < T.pop) return;
    const up = spring(t, T.pop, 1.1, 0.42);
    const home = [BTN.x - 150, BTN.y - 40];                    // out of the button's icon
    const atKnot = [knot[0] + 36, knot[1] + 74];               // under the knot, holding it
    const byTag = [TAG.x + 236, TAG.y + 8];                    // beside the tag, proud
    const hop1 = ease.mj(prog(t, T.pop + 0.35, T.grab));
    const hop2 = ease.mj(prog(t, T.tagUp - 0.1, T.tagUp + 0.55));
    let x = lerp(home[0], atKnot[0], hop1), y = lerp(home[1] - 60 * clamp(up, 0, 1.2), atKnot[1], hop1);
    x = lerp(x, byTag[0], hop2); y = lerp(y, byTag[1], hop2);
    y -= 40 * Math.sin(Math.PI * hop1) + 70 * Math.sin(Math.PI * hop2);       // hops on arcs
    const squash = 0.35 * Math.sin(Math.PI * hop1) - 0.25 * Math.sin(Math.PI * prog(t, T.deflate[0], T.deflate[0] + 0.25)) + 0.2 * (1 - clamp(up));
    // blinks: one on arrival, and the two ticks at the pick
    const bl = (t0) => Math.max(0, 1 - Math.abs(t - t0) / 0.09);
    const blink = Math.max(bl(T.pop + 0.5), bl(T.tick1), bl(T.tick2));
    const talking = t > S('a02') && t < E('a02') ? 0.4 + 0.4 * Math.abs(Math.sin((t - S('a02')) * 17)) : 0;
    const look = t < T.grab ? [-0.6, -0.5] : t < T.tagUp ? [-0.7, 0.4] : t < T.mark[0] ? [-0.9, 0] : [-0.6, 0.6];
    const holding = t >= T.grab - 0.08 && t < T.tagUp + 0.5;
    const arms = holding ? { l: hop2 < 0.5 ? [knot[0] - x, knot[1] - y] : [-64, 10], r: [30, 38] } : { l: [-46, 48], r: [46, 48] };
    if (t >= T.tagUp + 0.5) arms.l = [-60, 6];
    cursor(g, x, y, { h: 150, squash, blink, look, mouth: talking, arms, glow: 0.6 * clamp(up), alpha: t < T.burst ? 1 : 1 - prog(t, T.burst, T.burst + 0.2) });
  }

  // ------------------------------------------------------------------ shot B: the split, both phones, the replay
  const { bossFace, composeBox, office, HIS, YOURS, heldAt } = window.OFFICE;
  T.typeYou = [S('n06') + 0.25, WT('n06', 6)];          // your own message, typed fast, then sent
  T.claude2 = S('n06b') - 0.04;                          // both cursors pop up at once
  T.across = [S('n07') - 0.1, WT('n07', 2) + 0.1];       // your message flies to his phone
  T.read = [T.across[1], WT('n07', 4)];                  // his Claude reads every word
  T.tuck = [WT('n07', 4), WT('n07', 6)];                 // ...tucks it away, hands him the dates
  T.drop = WT('n07', 4) + 0.1;                           // the line about your sister falls out of his phone
  T.typeHim = WT('n07', 9);                              // his thumbs start
  T.oc = S('a09');                                       // his Claude: "Of course!"
  T.inflate = [S('n10') - 0.1, WT('n10', 5)];            // the six words blown into the big balloon
  T.float = [WT('n10', 5), WT('n10', 8) + 0.05];         // it crosses to your phone
  T.letdown = [WT('n10', 8) + 0.05, WT('n10', 13)];      // your Claude lets the air out
  T.congrats = WT('n11', 2) - 0.05;                      // "congratulations" lights up on his side
  T.pull = [S('n12') - 0.15, E('n12') + 0.1];            // the two phones pull back into two hands
  T.rise = [T.pull[1], S('a14') - 0.5];                  // the camera keeps rising over the office
  T.tickAll = T.rise[0] + 0.75;                          // every cursor blinks at once (after a hold on the twelve steps)
  T.final = S('a14') - 0.5;                              // two screens, two cursors

  const PL = { x: 300, y: 1030 }, PR = { x: 742, y: 1030 }, PW = 372, PHH = 900;   // the two phones in the split
  const scrOf = (P) => ({ x: P.x - PW / 2 + 16, y: P.y - PHH / 2 + 16, w: PW - 32, h: PHH - 32 });
  const YOUR_MSG = ['Hi Sam, my little sister is getting married on the 14th and I really want to be there for all of it. Could I take the 12th to the 16th off? I\'ll hand everything over before I go. Thank you!!'];
  const SIX = 'no. too busy. say it nicely';

  function panelBack(g, x, w, warm) {
    const bg = g.createLinearGradient(0, 0, 0, 1920);
    if (warm) { bg.addColorStop(0, '#fff0c9'); bg.addColorStop(1, '#ffe2a8'); } else { bg.addColorStop(0, '#dcebf2'); bg.addColorStop(1, '#c7dbea'); }
    g.fillStyle = bg; g.fillRect(x, 0, w, 1920);
  }
  function headerMini(g, sx, sy, sw, name, sub, av) {
    setFont(g, 20, 600); g.fillStyle = PAL.ink2; g.textAlign = 'left'; g.fillText('4:52', sx + 30, sy + 40);
    g.fillStyle = av; g.beginPath(); g.arc(sx + 50, sy + 96, 24, 0, TAU); g.fill();
    setFont(g, 24, 600); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(name[0], sx + 50, sy + 105);
    g.textAlign = 'left'; setFont(g, 27, 600); g.fillStyle = PAL.uiInk; g.fillText(name, sx + 86, sy + 92);
    setFont(g, 20, 400); g.fillStyle = PAL.ink2; g.fillText(sub, sx + 86, sy + 118);
    g.strokeStyle = PAL.screenEdge; g.lineWidth = 2; g.beginPath(); g.moveTo(sx + 18, sy + 140); g.lineTo(sx + sw - 18, sy + 140); g.stroke();
  }

  // the split's camera: world point F held at screen point Q, scale s; each push takes 0.45 s
  const CAMS = {
    wide: { F: [540, 960], Q: [540, 960], s: 1 },
    hisTop: { F: [300, 950], Q: [500, 960], s: 1.8 },      // his Claude reads your message, hands him the dates
    hisFace: { F: [300, 470], Q: [500, 640], s: 1.8 },     // his face as he types the six words
    hisLow: { F: [300, 1250], Q: [500, 1000], s: 1.6 },    // his Claude: "Of course!", and blows them up
    yourTop: { F: [742, 960], Q: [500, 960], s: 1.7 },     // your Claude lets it down: the tag
    hisSent: { F: [300, 1060], Q: [500, 900], s: 1.9 },    // "congratulations to your whole family!"
    hisPeek: { F: [300, 1330], Q: [500, 1050], s: 1.7 },   // the message it kept
  };
  function splitCam(t) {
    const keys = [[T.split, 'wide'], [T.across[1] + 0.1, 'hisTop'], [S('m08') - 0.4, 'hisFace'], [S('a09') - 0.35, 'hisLow'],
      [T.float[0] - 0.05, 'wide'], [T.letdown[0] - 0.15, 'yourTop'], [S('n11') - 0.3, 'hisSent'], [WT('n11', 4) - 0.25, 'hisPeek'],
      [S('n12') - 0.6, 'wide']];
    let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    const cur = CAMS[keys[i][1]], prev = CAMS[keys[Math.max(0, i - 1)][1]], u = ease.io(prog(t, keys[i][0], keys[i][0] + 0.45));
    const L = (a, b) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    return i === 0 ? cur : { F: L(prev.F, cur.F), Q: L(prev.Q, cur.Q), s: lerp(prev.s, cur.s, u) };
  }

  function shotSplit(g, t) {
    const pull = ease.io(prog(t, T.pull[0], T.pull[1]));
    const dr = K.drift(t + 3, 4);
    // the camera pulls back from the two desks: the office comes in behind the split, which fades
    if (pull > 0) officeView(g, t);
    const cm = splitCam(t);
    g.save(); g.translate(dr.x * (1 - pull), dr.y * (1 - pull));
    g.translate(cm.Q[0], cm.Q[1]); g.scale(cm.s, cm.s); g.translate(-cm.F[0], -cm.F[1]);
    g.save(); g.globalAlpha = 1 - clamp(pull / 0.3);
    panelBack(g, -600, 1138, false); panelBack(g, 546, 1134, true);
    g.fillStyle = '#ffffff'; g.fillRect(538, -400, 8, 2720);
    g.restore();
    // each phone flies back to the phone its owner holds in the office, and lands on it exactly
    const fly = ease.io(prog(t, T.pull[0], T.pull[1] - 0.12));
    const ph = flyTo(PL, HIS, fly, t), py = flyTo(PR, YOURS, fly, t);
    g.save(); g.globalAlpha = 1 - clamp((fly - 0.82) / 0.18);
    drawHisPhone(g, t, ph);
    drawYourPhone(g, t, py);
    g.restore();
    // your message flying across, and the balloon crossing back (over both panels), with the two Claudes in front
    crossingMessage(g, t);
    crossingBalloon(g, t);
    if (pull <= 0) { hisClaude(g, t, scrOf(PL), true); yourClaude(g, t, scrOf(PR), true); }
    // his face, top of his panel
    if (pull < 1) {
      g.save(); g.globalAlpha = 1 - clamp(pull * 2);
      const talk = t > S('m08') && t < E('m08') ? 0.3 + 0.7 * Math.abs(Math.sin((t - S('m08')) * 14)) : 0;
      const bl = Math.max(0, 1 - Math.abs(t - (T.split + 1.4)) / 0.08, 1 - Math.abs(t - (T.typeHim + 0.6)) / 0.08);
      bossFace(g, 300, 418, 118, { talk, blink: bl, sigh: t > T.tuck[1] && t < E('m08') ? 0.8 : 0.3, look: t > T.congrats ? [0.2, 0.9] : [0, 0.6] });
      // your side's marker: the same sticky note
      sticky(g, 742, 418, { r: 0.06 });
      g.restore();
    }
    g.restore();
    bigCompose(g, t);
    bothCaption(g, t);
  }
  // CLAUDE DID BOTH: the twist's line and the name, for muted viewers (HQ, motion test 2), word by word on the voice,
  // in the title's lettering, low across both phones while the camera is wide; it leaves as the camera pushes in
  function bothCaption(g, t) {
    if (window.NO_OVERLAYS) return;
    const ws = K.words('n06b'); if (!ws.length) return;
    const out = prog(t, T.across[1] + 0.1, T.across[1] + 0.35);
    if (t < ws[0].t0 - 0.06 || out >= 1) return;
    const W = ['CLAUDE', 'DID', 'BOTH'];
    g.save(); g.globalAlpha = 1 - out;
    setFont(g, 112, 700, 'condensed'); g.textAlign = 'left'; g.lineJoin = 'round';
    const sp = g.measureText(' ').width, widths = W.map((w) => g.measureText(w).width);
    const total = widths.reduce((a, b) => a + b, 0) + sp * 2;
    let x = 475 - total / 2; const y = 1470;
    W.forEach((w, i) => {
      const k = spring(t, ws[Math.min(i, ws.length - 1)].t0 - 0.06, 1.3, 0.55);
      if (k <= 0) { x += widths[i] + sp; return; }
      g.save(); g.translate(x + widths[i] / 2, y); g.scale(clamp(k, 0, 1.15), clamp(k, 0, 1.15)); g.translate(-widths[i] / 2, 0);
      g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.strokeText(w, 0, 0);
      g.fillStyle = PAL.ink; g.fillText(w, 0, 0);
      g.restore();
      x += widths[i] + sp;
    });
    mark(g, 475 - total / 2 - 8, y - 92, total + 16, 108, 'caption');
    g.restore();
  }
  // his six words, big, as he types them (the line people quote): a giant compose box under his face
  function bigCompose(g, t) {
    const a = prog(t, S('m08') - 0.3, S('m08') + 0.05) * (1 - prog(t, S('a09') - 0.35, S('a09') - 0.05));
    if (a <= 0.003) return;
    const n = typedChars(t), txt = SIX.slice(0, n), l1 = txt.slice(0, 13), l2 = txt.length > 14 ? txt.slice(14) : '';
    g.save(); g.globalAlpha = a;
    const x = 90, y = 1010, w = 800, h = 270;
    g.fillStyle = 'rgba(20, 24, 40, 0.16)'; rr(g, x + 6, y + 12, w, h, 40); g.fill();
    g.fillStyle = '#ffffff'; g.strokeStyle = '#d6d9e6'; g.lineWidth = 4; rr(g, x, y, w, h, 40); g.fill(); g.stroke();
    mark(g, x, y, w, h, 'six');
    setFont(g, 84, 600); g.fillStyle = PAL.uiInk; g.textAlign = 'left';
    g.fillText(l1, x + 54, y + 112); if (l2) g.fillText(l2, x + 54, y + 220);
    if (Math.floor(t * 2.4) % 2 === 0 && t < E('m08') + 0.2) {
      const last = l2 || l1, tw = g.measureText(last).width;
      g.fillStyle = PAL.cursor; g.fillRect(x + 62 + tw, (l2 ? y + 150 : y + 42), 8, 86);
    }
    g.restore();
  }
  // a split phone's place on its way to the held phone in the office (seen through the office camera at time t)
  function flyTo(P, d, u, t) {
    const h = heldAt(d), c = officeCam(t);
    const x = c.A[0] + (h.x - c.W0[0]) * c.s, y = c.A[1] + (h.y - c.W0[1]) * c.s, k = (h.h * c.s) / PHH;
    return { x: lerp(P.x, x, u), y: lerp(P.y, y, u), k: lerp(1, k, u), r: h.r * u };
  }

  function drawHisPhone(g, t, P) {
    g.save(); g.translate(P.x, P.y); g.rotate(P.r || 0); g.scale(P.k, P.k); g.translate(-PL.x, -PL.y);
    const sc = scrOf(PL);
    phone(g, PL.x, PL.y, { w: PW, h: PHH, case: PAL.caseHim, screen: (g, sx, sy, sw, sh) => {
      headerMini(g, sx, sy, sw, 'Inbox', 'Leave request', '#a2b3cc');
      // your message, arrived: his Claude reads it all, then tucks it away behind itself; on "So Claude congratulated
      // you…" it slides it out into the empty foot of his screen and shows it to you (drawn over the sent reply)
      const tuckedMsg = () => {
        const arr = prog(t, T.across[0], T.across[1]);
        const tuck = ease.io(prog(t, T.tuck[0], T.tuck[1]));
        if (arr < 1) return;
        const peek = Math.sin(Math.PI * prog(t, S('n11') + 0.1, E('n11') + 0.35));
        const bx = lerp(sx + sw / 2, sx + sw - 64, tuck) - 140 * peek, by = lerp(sy + 360, sy + sh - 250, tuck) + 70 * peek, bs = lerp(0.86, 0.3, tuck) + 0.5 * peek;
        paperBubble(g, bx, by, 300, 330, { text: YOUR_MSG, fs: 23, s: bs, tail: 'l', seed: 5, alpha: 1 - 0.45 * tuck + 0.45 * peek,
          hi: t > T.read[0] + 0.5 ? /sister/ : null, hiCol: 'rgba(255, 170, 200, 0.75)' });
      };
      if (t < T.letdown[0]) tuckedMsg();
      // the dates: all he's handed
      if (t >= T.tuck[1] - 0.15) tag(g, sx + sw / 2 - 10, sy + 230, 'Leave request: 12–16 Dec.', { s: clamp(spring(t, T.tuck[1] - 0.15, 1, 0.5), 0, 1.15), fs: 23 });
      // the sent reply, small, with the congratulations lit
      if (t >= T.letdown[0]) {
        const a = prog(t, T.letdown[0], T.letdown[0] + 0.4);
        g.save(); g.globalAlpha *= a;
        g.fillStyle = 'rgba(200, 178, 255, 0.35)'; rr(g, sx + 20, sy + 380, sw - 40, 300, 22); g.fill();
        setFont(g, 21, 600); g.fillStyle = '#6b55a8'; g.textAlign = 'left'; g.fillText('SENT', sx + 40, sy + 412);
        setFont(g, 23, 400); let yy = sy + 448;
        for (const ln of ['Thank you so much for letting', 'me know, and congratulations', 'to your whole family! What a', 'wonderful occasion. I really', 'appreciate the notice, and…']) {
          if (t >= T.congrats && /congratulations|your whole family/.test(ln)) {
            const k = prog(t, T.congrats, T.congrats + 0.4), wd = g.measureText(ln).width;
            g.fillStyle = PAL.marker; g.fillRect(sx + 38, yy - 20, wd * ease.out(k) + 4, 27);
          }
          g.fillStyle = PAL.uiInk; g.fillText(ln, sx + 40, yy); yy += 30;
        }
        g.restore();
      }
      if (t >= T.letdown[0]) tuckedMsg();
      // what he typed
      const n = typedChars(t);
      composeBox(g, sx + 16, sy + sh - 108, sw - 32, SIX.slice(0, n), { caret: t > T.typeHim - 0.3 && t < T.oc + 0.1 && Math.floor(t * 2.2) % 2 === 0, alpha: t < T.inflate[0] + 0.3 ? 1 : 1 - prog(t, T.inflate[0] + 0.3, T.inflate[0] + 0.6) });
    } });
    g.restore();
  }
  function typedChars(t) {
    if (t < T.typeHim) return 0;
    const ws = K.words('m08'), cuts = [0, 3, 7, 13, 17, 20, 27];       // "no. | too | busy. | say | it | nicely"
    let n = Math.min(3, Math.floor((t - T.typeHim) / 0.12));
    ws.forEach((w, i) => { if (t >= w.t0 - 0.05) n = Math.max(n, cuts[i + 1]); });
    return n;
  }
  function hisClaude(g, t, sc, front) {
    if (t < T.claude2) return;
    const up = spring(t, T.claude2, 1.1, 0.42);
    const readAt = [sc.x + sc.w - 70, sc.y + 560], restAt = [sc.x + sc.w - 70, sc.y + sc.h - 190];
    const settle = ease.mj(prog(t, T.tuck[0], T.tuck[1]));
    let x = lerp(readAt[0], restAt[0], settle), y = lerp(readAt[1], restAt[1], settle);
    // reading: it leans over your message and its eyes run along the lines
    const reading = t > T.read[0] && t < T.tuck[0];
    const peeking = t > S('n11') + 0.1 && t < E('n11') + 0.2;
    const look = reading ? [Math.sin((t - T.read[0]) * 9) * 0.9, 0.2] : peeking ? [-0.2, 0.1] : t < T.read[0] ? [-0.4, -0.2] : [-0.6, 0.3];
    if (t > T.inflate[0]) { const k = ease.mj(prog(t, T.inflate[0], T.inflate[0] + 0.4)) * (1 - ease.mj(prog(t, T.float[1], T.float[1] + 0.5)));
      x = lerp(x, sc.x + 96, k); y = lerp(y, sc.y + sc.h - 150, k); }
    const ocJump = t > T.oc - 0.1 ? Math.sin(Math.PI * prog(t, T.oc - 0.1, T.oc + 0.35)) : 0;
    y -= 36 * ocJump;
    const talking = (t > S('a09') && t < E('a09')) ? 0.5 + 0.5 * Math.abs(Math.sin((t - S('a09')) * 18)) : 0;
    const smile = (t > T.read[0] + 0.5 && t < T.tuck[1]) || peeking ? 0.2 : 0;
    const bl = (t0) => Math.max(0, 1 - Math.abs(t - t0) / 0.09);
    const blow = t > T.inflate[0] + 0.3 && t < T.inflate[1];
    cursor(g, x, y, { h: 130, squash: 0.3 * ocJump - (blow ? 0.25 + 0.1 * Math.sin(t * 20) : 0) + 0.2 * (1 - clamp(up)),
      blink: bl(T.claude2 + 0.45), look, mouth: Math.max(talking, smile, blow ? 0.9 : 0), glow: 0.6 * clamp(up),
      arms: blow ? { l: [-40, -10], r: [40, -10] } : reading ? { l: [-50, -30], r: [34, 40] } : { l: [-40, 40], r: [40, 40] } });
  }

  function drawYourPhone(g, t, P) {
    g.save(); g.translate(P.x, P.y); g.rotate(P.r || 0); g.scale(P.k, P.k); g.translate(-PR.x, -PR.y);
    const sc = scrOf(PR);
    phone(g, PR.x, PR.y, { w: PW, h: PHH, case: PAL.caseYou, screen: (g, sx, sy, sw, sh) => {
      headerMini(g, sx, sy, sw, 'Sam', 'Re: Leave request', '#7d8fd6');
      // your message, typed by you, then sent
      const ty = prog(t, T.typeYou[0], T.typeYou[1]), gone = prog(t, T.across[0], T.across[1]);
      if (ty > 0 && gone <= 0) {
        const all = YOUR_MSG[0], n = Math.floor(all.length * ease.out(ty));
        paperBubble(g, sx + sw / 2, sy + 360, 300, 330, { text: [all.slice(0, n)], fs: 23, tail: 'r', seed: 7 });
      }
      // the tag your Claude hands you
      if (t >= T.letdown[1] - 0.25) tag(g, sx + sw / 2 - 16, sy + 230, 'He\'s happy to support your time off!', { s: clamp(spring(t, T.letdown[1] - 0.25, 1, 0.5), 0, 1.15), fs: 23, maxW: 230 });
    } });
    g.restore();
  }
  function yourClaude(g, t, sc, front) {
    if (t < T.claude2) return;
    const up = spring(t, T.claude2, 1.1, 0.42);
    let x = sc.x + sc.w - 64, y = sc.y + sc.h - 190;
    const catching = t > T.float[0] && t < T.letdown[1] + 0.2;
    if (catching) { const k = ease.mj(prog(t, T.float[0], T.letdown[0])); x = lerp(x, sc.x + 110, k); y = lerp(y, sc.y + 620, k); }
    if (t >= T.letdown[1] + 0.2) { const k = ease.mj(prog(t, T.letdown[1] + 0.2, T.letdown[1] + 0.7)); x = lerp(sc.x + 110, sc.x + sc.w - 64, k); y = lerp(sc.y + 620, sc.y + 400, k); }
    const bl = (t0) => Math.max(0, 1 - Math.abs(t - t0) / 0.09);
    cursor(g, x, y, { h: 130, squash: 0.2 * (1 - clamp(up)), blink: bl(T.claude2 + 0.45), look: catching ? [-0.5, -0.6] : [-0.5, 0.2], glow: 0.6 * clamp(up),
      arms: catching ? { l: [-30, -50], r: [30, -50] } : { l: [-40, 40], r: [40, 40] } });
  }

  // your own message, sent: it flies from your phone over the gap to his
  function crossingMessage(g, t) {
    const k = prog(t, T.across[0], T.across[1]); if (k <= 0 || k >= 1) return;
    const a = scrOf(PR), b = scrOf(PL), e = ease.io(k);
    const x = lerp(a.x + a.w / 2, b.x + b.w / 2, e), y = lerp(a.y + 360, b.y + 360, e) - 120 * Math.sin(Math.PI * e);
    paperBubble(g, x, y, 300, 330, { text: YOUR_MSG, fs: 23, tail: 'r', seed: 7, s: lerp(1, 0.86, e), r: -0.12 * Math.sin(Math.PI * e) });
  }
  // the six words, blown up on his phone, carried across to yours, let down there
  function crossingBalloon(g, t) {
    if (t < T.inflate[0] || t > T.letdown[1] + 0.1) return;
    const inf = ease.out(prog(t, T.inflate[0], T.inflate[1]));
    const fl = ease.io(prog(t, T.float[0], T.float[1]));
    const dn = prog(t, T.letdown[0], T.letdown[1]);
    const s = 0.08 + 0.42 * inf - 0.38 * ease.in(dn);
    const sx = scrOf(PL), sy2 = scrOf(PR);
    const x0 = sx.x + sx.w / 2, y0 = sx.y + sx.h - 330, x1 = sy2.x + sy2.w / 2 + 10, y1 = sy2.y + 520;
    const x = lerp(x0, x1, fl), y = lerp(y0, y1, fl) - 160 * Math.sin(Math.PI * fl);
    const REP = ['Thank you so much for letting me know, and congratulations to your whole family!', 'Would it be possible to look at dates after the 20th instead?'];
    balloon(g, x, y, s, { rx: 300, ry: 340, kx: -0.3, t, text: inf > 0.6 ? REP : [SIX], fs: 30, wob: 0.9, seed: 4 });
    // while it swells: "launch" and "20th" from his calendar, "congratulations" from the message it tucked away
    if (t < T.inflate[1]) {
      const chips = [['launch', sx.x + 60, sx.y + 160], ['20th', sx.x + 140, sx.y + 160], ['congratulations', sx.x + sx.w - 80, sx.y + 260]];
      chips.forEach(([w, cx, cy], i) => {
        const k = prog(t, T.inflate[0] + 0.15 + i * 0.18, T.inflate[0] + 0.6 + i * 0.18); if (k <= 0 || k >= 1) return;
        setFont(g, 24, 600); g.fillStyle = '#5a3f9c'; g.textAlign = 'center';
        g.fillText(w, lerp(cx, x, ease.io(k)), lerp(cy, y, ease.io(k)) - 30 * Math.sin(Math.PI * k));
      });
    }
    // as it's let down on your phone, the plain line about the 20th squirts out and falls
    if (dn > 0.2) {
      const k = prog(t, T.letdown[0] + 0.15, T.letdown[1] + 0.9);
      setFont(g, 22, 400); g.fillStyle = PAL.ink2; g.textAlign = 'left';
      g.save(); g.translate(lerp(x - 150, 600, k), y + 150 + 700 * k * k); g.rotate(0.5 * k);
      g.fillText('…dates after the 20th instead?', 0, 0); mark(g, 0, -22, g.measureText('…dates after the 20th instead?').width, 28, 'line20'); g.restore();
    }
  }

  // ------------------------------------------------------------------ shot C: the office from above, rising
  // the office camera: world point W0 (between the two desks) is held at screen point A, at scale s. It starts close in
  // on the two desks and pulls back (the pull), then keeps rising over the floor (the rise).
  function officeCam(t) {
    const p = ease.io(prog(t, T.pull[0], T.pull[1])), r = ease.io(prog(t, T.rise[0] + 0.45, T.rise[1]));
    const W0 = [(HIS.x + YOURS.x) / 2, 1130];
    return { W0, A: [540, lerp(lerp(1180, 1320, p), 1300, r)], s: lerp(lerp(2.0, 1.0, p), 0.84, r) };
  }
  function officeView(g, t) {
    const c = officeCam(t);
    g.save(); g.translate(c.A[0], c.A[1]); g.scale(c.s, c.s); g.translate(-c.W0[0], -c.W0[1]);
    const tick = Math.max(0, 1 - Math.abs(t - T.tickAll) / 0.1);
    office(g, t, { blink: tick, steps: prog(t, S('n12') + 0.4, E('n12')) });
    thiefCameo(g, t);
    g.restore();
  }
  // the season's thief, small at the far back, walking off with a balloon of somebody's words
  function thiefCameo(g, t) {
    const u = prog(t, T.pull[0], T.final), x = lerp(-120, 300, u), y = 236;
    g.save(); g.translate(x, y); g.scale(0.42, 0.42);
    g.strokeStyle = '#6b6f80'; g.lineWidth = 3; g.beginPath(); g.moveTo(40, -60); g.quadraticCurveTo(70, -160, 60, -230); g.stroke();
    balloon(g, 60, -300, 0.2, { rx: 300, ry: 340, t, seed: 9 });
    g.fillStyle = '#5a4a3a'; rr(g, -26, -40, 52, 110, 20); g.fill();
    const step = Math.sin(t * 9) * 8;
    g.fillStyle = '#3a3330'; g.fillRect(-16 + step, 66, 12, 40); g.fillRect(4 - step, 66, 12, 40);
    g.fillStyle = '#a8714f'; g.beginPath(); g.arc(0, -66, 26, 0, TAU); g.fill();
    g.fillStyle = '#7a1f2b'; g.beginPath(); g.arc(0, -74, 27, Math.PI, 0); g.fill();       // the maroon cap
    g.fillRect(-2, -78, 40, 8);                                                            // its brim
    g.fillStyle = '#3a2418'; g.beginPath(); g.arc(-12, -60, 3, 0, TAU); g.fill();          // the mole
    g.restore();
  }

  // ------------------------------------------------------------------ shot D: two screens, two cursors
  function shotFinal(g, t) {
    panelBack(g, 0, 475, false); panelBack(g, 485, 595, true);
    g.fillStyle = '#ffffff'; g.fillRect(475, 0, 10, 1920);
    // the exchange (the user's pick): the left one turns and says it, the right one turns and answers
    const EX = K.words('a14b').length > 0, last = EX ? 'a14b' : 'a14';
    const turnL = ease.io(prog(t, T.final + 0.08, S('a14') - 0.05));
    const turnR = EX ? ease.io(prog(t, E('a14') - 0.15, S('a14b') - 0.03)) : turnL;
    const mouth = (p) => (t > S(p) && t < E(p) ? 0.5 + 0.5 * Math.abs(Math.sin((t - S(p)) * 18)) : 0);
    const blinkT = E(last) + 0.6, bl = Math.max(0, 1 - Math.abs(t - blinkT) / 0.1);
    const push = ease.out(prog(t, T.final, T.final + 3.5));                 // a slow push while they talk
    for (const [cx, side] of [[262, 1], [705, -1]]) {
      const turn = side > 0 ? turnL : turnR, talk = side > 0 ? mouth('a14') : mouth(EX ? 'a14b' : 'a14');
      // the screen: a big white glass with a thin bezel
      const w = 380 + 16 * push, h = 1150 + 40 * push, x = cx - w / 2, y = 340 - 20 * push;
      g.fillStyle = side > 0 ? PAL.caseHim : PAL.caseYou; rr(g, x - 14, y - 14, w + 28, h + 28, 66); g.fill();
      g.fillStyle = PAL.phone; rr(g, x - 6, y - 6, w + 12, h + 12, 60); g.fill();
      g.fillStyle = PAL.screen; rr(g, x, y, w, h, 54); g.fill();
      mark(g, x, y, w, h, 'screen');
      cursor(g, cx + side * 52 * turn, y + h / 2 + 40 - 18 * Math.sin(Math.PI * clamp(talk)), { h: 560 + 20 * push, look: [side * turn, 0], mouth: talk || 0.15 * turn, blink: bl,
        glow: 0.5, lean: side * 0.08 * turn, arms: { l: [-110, 120], r: [110, 120] } });
    }
  }

  // ------------------------------------------------------------------ the title on frame 0 (an overlay)
  function titleA(g, t) {
    const out = prog(t, T.tap - 0.6, T.tap);
    if (out >= 1) return;
    g.save(); g.globalAlpha = 1 - out;
    setFont(g, 128, 700, 'condensed'); g.textAlign = 'center';
    g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.strokeText('IS IT A YES?', 515, 372);
    g.fillStyle = PAL.ink; g.fillText('IS IT A YES?', 515, 372);
    { const w = g.measureText('IS IT A YES?').width; mark(g, 515 - w / 2 - 8, 372 - 100, w + 16, 116, 'title'); }
    g.restore();
  }

  // ------------------------------------------------------------------ the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root) {
      G = canvas(root); window.FILM_CANVAS = G.canvas;
    },
    run(t) {
      const g = G; K.clear(g);
      if (!BODY) {      // measured once, after the fonts are in (the same layout on every frame)
        setFont(g, 25, 400);
        BODY = layout(g, REPLY, SCR.x + 30, 858, SCR.w - 56, 33);
        let on = false;
        for (const w of BODY.words) { if (w.w === NO_FROM) on = true; w.no = on; if (w.w === NO_TO) on = false; }
      }
      g.fillStyle = '#cfdfe9'; g.fillRect(0, 0, 1080, 1920);
      if (t < T.split) shotA(g, t);
      else if (t < T.rise[0]) shotSplit(g, t);
      else if (t < T.final) officeView(g, t);
      else shotFinal(g, t);
      if (!window.NO_OVERLAYS) titleA(g, t);
    },
  });

  U.endcard();
  C.start();
})();
