// Reel 79 · Which Hand? You're the only witness to a slow bump at a sunny crossroads. A woman drives at you singing, both hands on the
// wheel; a man rolls in from the right with his phone at his ear, bumps her, slips the phone into his back pocket and points at her.
// The officer, who was writing a parking ticket, asks you: "Which hand was her phone in?" She never touched her phone. Loftus & Palmer
// (1974): a third of the people who heard "smashed" instead of "hit" remembered broken glass that wasn't there (docs/research.md).
// One world (draw.js), drawn on a world clock tw; every shot is a camera on it and a mapping from film time t to tw, so a replay is
// the same pixels as the first pass. Pure function of t. 30 fps, no motion blur.
(() => {
  const { W, H, clamp, lerp } = C;
  const K = window.KIT, D = window.D;
  const { words, tb, clear } = K;
  const { sstep, mj, key, jolt, R, ell, lg, rg, poly, txt } = D;
  C.fonts = ['700 condensed 100px Bahn', '700 semi-condensed 46px Bahn', '600 semi-condensed 64px Bahn', '700 60px Round', '700 30px Mono'];
  const NAVY = '#13213a', SUN = '#ffd23f', RED = '#e2301a', CREAM = '#fbf7ec';

  // ------------------------------------------------------------------ the clock, from the placed narration
  const at = (p) => words(p)[0].t0;
  const wi = (p, i) => words(p)[Math.min(i, words(p).length - 1)].t0;
  const wt1 = (p, i) => words(p)[Math.min(i, words(p).length - 1)].t1;
  const en = (p) => { const w = words(p); return w[w.length - 1].t1; };
  let T = null;
  function times() {
    if (T) return T;
    const bump = en('n01') + 0.05;          // the crunch in the gap after "crash." (never under a word)
    T = {
      bump, titleOut: bump + 0.12, punch: bump + 0.55,
      close: at('o01') - 0.42, pick: en('o01') + 0.06, sure: at('n04'),
      twist: at('n05') - 0.45, she: at('n05') - 0.05, herPh: wi('n05', 3) - 0.05, win: at('n06') - 0.16, tick: en('n06') - 0.12, whatPhone: wi('n06', 3) - 0.05, pocket: at('n07') - 0.18, told: wi('n07', 10) - 0.12,
      ticket: at('n08') - 0.22, bubble: at('n09') - 0.28, herPhone: wi('n09', 4), y1974: at('n10') - 0.1, smashed: wi('n10', 4), glassAt: wi('n10', 7) - 0.05,
      noglass: at('n11') - 0.06, last: en('n11') + 0.15, ask: at('n12') - 0.05, ask2: wi('n12', 3) - 0.05, end: tb('end'),
    };
    T.ringEnd = T.pick + 4.0; T.stake = wi('n03', 3) - 0.05;
    return T;
  }

  // ------------------------------------------------------------------ the world, at world time tw (impact at tw = B)
  // Her car: perspective depth z falls linearly to the impact (scale 1/z); the pickup crawls in from the right, its driver on the phone.
  function world(g, tw, o = {}) {
    const TT = times(), B = TT.bump;
    D.scenery(g, tw, { mole: o.mole !== false && tw < B + 3.6 });
    // ---- the officer on your side of the street, at the car he's ticketing (its back half), facing you, head down, writing
    D.parkedCar(g, -110, 1344, 0.95);
    // ---- her car
    const p = clamp(tw / B), z = lerp(2.05, 1, p), sc = 1 / z;
    const X1 = 300, Y1 = 1214;
    const push = sstep(B, B + 0.18, tw) * 12;
    const cx = D.VP[0] + (X1 - D.VP[0]) * sc - push, cy = D.VP[1] + (Y1 - D.VP[1]) * sc;
    const rockH = jolt(tw, B, 3.2, 5.5);
    // her performance
    const sing = 1 - sstep(B - 0.02, B + 0.04, tw);
    const shock = sstep(B, B + 0.12, tw) * (1 - sstep(B + 1.6, B + 2.4, tw));
    const handsUp = o.handsUp ?? key(tw, [[B + 0.55, 0], [B + 1.05, 1], [B + 3.4, 1], [B + 3.9, 0.15]]);
    const shake = Math.sin((tw - B - 1.1) * 9.5) * sstep(B + 1.05, B + 1.3, tw) * (1 - sstep(B + 2.5, B + 2.8, tw));
    const songOp = sing * (0.22 + 0.3 * Math.max(0, Math.sin(tw * 9.4)) * (0.6 + 0.4 * Math.sin(tw * 3.1)));
    const sad = o.sad ?? 0;
    const herO = {
      tw, sing, jolt: rockH, op: o.herOp ?? lerp(songOp, 0.32 * shock + (handsUp > 0.5 ? 0.12 + 0.1 * Math.abs(Math.sin(tw * 7)) : 0), 1 - sing),
      close: lerp(0.45 * sing, 0, 1 - sing) + sad * 0.55, happy: false, smile: sing * 0.5, brows: shock * 1 - sad * 0.4,
      look: sing > 0.5 ? [0, -2] : [14 * (1 - sstep(B + 1.0, B + 1.4, tw)), 0], handsUp: handsUp * (1 - sad), shake: shake * 1.0 + 0, phoneIn: o.phoneIn ?? 0,
      notes: sing, dent: sstep(B, B + 0.06, tw), rock: rockH, ticket: o.ticket ?? false,
    };
    if (sad > 0) { herO.look = [0, 16]; herO.op = 0; herO.smile = -0.4; }
    // ---- his pickup (front bumper position), stopped by the bump with a small rebound
    const fx = tw < B ? lerp(648, 492, tw / B) : 492 + 9 * sstep(B, B + 0.16, tw) - 3 * sstep(B + 0.16, B + 0.4, tw);
    const leave = o.leave ?? 0;
    const pkx = fx + leave * 760, pky = 1178;
    const doorK = o.door ?? (tw >= B + 0.55 ? 1 : 0);
    const out = tw >= B + 0.55 && !o.inside;
    const onPhone = !o.inside && tw < B + 0.55 ? 1 : 0;
    const himTalk = (tw < B ? 0.25 + 0.25 * Math.max(0, Math.sin(tw * 8.3)) : 0);
    // draw order: her car (further up the road at first) and the pickup by depth; then the people on your side
    const drawHer = () => D.herCar(g, cx, cy, sc, herO);
    const drawPickup = () => D.pickup(g, pkx, pky, 1.0, { tw, out, door: o.inside ? (o.door ?? 0) : doorK, dent: sstep(B, B + 0.06, tw), phoneUp: onPhone ? 1 : 0, op: himTalk, jolt: jolt(tw, B, 3, 6) });
    if (cy < pky) { drawHer(); drawPickup(); } else { drawPickup(); drawHer(); }
    // ---- him on his feet: out from behind the door, the phone from his ear to his back pocket, then the point and the talk
    if (out) {
      const step = sstep(B + 0.6, B + 1.2, tw);
      const mx = pkx + 100 - step * 40, my = 1276;
      // ear -> past his hip -> pocket over 0.9 s (it read as a two-frame flick at 0.6 s), then the point
      const phoneK = o.himPhone ?? key(tw, [[B + 0.85, 0], [B + 1.75, 1]]);
      const point = o.point ?? key(tw, [[B + 1.8, 0], [B + 2.3, 1], [B + 3.2, 1], [B + 3.6, 0.55]]);     // his hand eases off the pocket
      const talk = tw > B + 1.6 ? 0.18 + 0.32 * Math.max(0, Math.sin(tw * 11.5)) * (0.5 + 0.5 * Math.sin(tw * 2.7)) : 0;
      const claim = key(tw, [[B + 2.2, 0], [B + 2.45, 1], [B + 4.0, 1], [B + 4.3, 0]]) * (o.claimK ?? 1);
      D.himStanding(g, mx, my, 0.95, { walking: step > 0 && step < 1 ? 1 : 0, walk: tw * 1.6, phone: phoneK, point, op: o.himOp ?? talk, lean: point * 0.4, brow: point * 0.6, claim });
    }
    // ---- the officer: writing, startled, turns his back to look, listens, then turns to you
    const B0 = B;
    const face = o.copFace ?? key(tw, [[B0 + 0.2, 1], [B0 + 0.8, 0], [B0 + 2.5, 0], [B0 + 3.2, 1]]);    // turns: 0.6 s away, 0.7 s back to you
    const startle = jolt(tw, B0 + 0.05, 2.5, 7) * 10;
    const copX = o.copX ?? 150, copY = o.copY ?? 1400;
    D.copStanding(g, copX, copY - startle, 1.0, { face, write: tw < B0 ? tw : (o.copWrite ? tw : 0), down: tw < B0 || o.copWrite ? 1 : 0, look: face > 0.5 ? (tw < B0 || o.copWrite ? [0, 24] : [0, 0]) : [0, 0], headTurn: key(tw, [[B0 + 0.7, 0], [B0 + 1.0, 0.45], [B0 + 2.3, 0.45], [B0 + 2.5, 0]]), op: 0, ticket: o.copTicket ?? 0, held: o.copHeld ?? true });
    return { cx, cy, sc, pkx, pky };
  }

  // ------------------------------------------------------------------ helpers for the shots
  function cam(g, s, fx, fy, tx = 540, ty = 960, sx = 0, sy = 0) {    // put world point (fx, fy) at screen (tx, ty), scaled s
    g.setTransform(s, 0, 0, s, tx - s * fx + sx, ty - s * fy + sy);
  }
  function shakeAt(t, t0, amp = 14) {
    const a = amp * Math.exp(-Math.max(0, t - t0) * 9) * sstep(t0, t0 + 1 / 30, t);
    if (a < 0.2) return [0, 0];
    const k = Math.round(t * 30);
    return [Math.sin(k * 12.9898) * a, Math.cos(k * 78.233) * a];
  }
  function ring(g, x, y, r, k, col = SUN, lw = 12) {
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(19,33,58,0.35)'; g.lineWidth = lw + 6; g.beginPath(); g.arc(x, y, r, 0, D.TAU); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, 0, D.TAU); g.stroke();
    if (k > 0) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + D.TAU * k); g.stroke(); }
  }
  // a line of big type that lands with a spring
  function land(g, t, t0, draw) {
    if (t < t0) return;
    const u = clamp((t - t0) / 0.28), s = 1 + 0.06 * Math.exp(-u * 6) * Math.cos(u * 9) * (1 - u);
    g.save(); g.globalAlpha *= sstep(0, 0.12, t - t0); g.translate(540, 0); g.scale(s, s); g.translate(-540, 0); draw(); g.restore();
  }

  // a line of big type whose words land one by one, each on the voice's own word: list [[word, time, colour?], ...]
  function wordsLine(g, t, list, x, y, size, color, o = {}) {
    g.save(); g.font = D.font(size, o.kind || 'cond'); if ('letterSpacing' in g) g.letterSpacing = '0px';
    const sp = g.measureText(' ').width, ws = list.map(([w]) => g.measureText(w).width);
    const total = ws.reduce((a, b) => a + b, 0) + sp * (list.length - 1), k = o.fit && total > o.fit ? o.fit / total : 1;
    g.restore();
    let cx = o.align === 'right' ? x - total * k : x - total * k / 2;
    list.forEach(([w, t0, col], i) => {
      if (t >= t0) { const u = clamp((t - t0) / 0.18); txt(g, w, cx, y + (1 - mj(u)) * 16 * k, size * k, col || color, { ...o, fit: undefined, align: 'left', a: (o.a ?? 1) * sstep(0, 1, u) }); }
      cx += (ws[i] + sp) * k;
    });
  }
  const W_ = (p, i) => wi(p, i) - 0.04;          // a word's landing time: just on it

  // ------------------------------------------------------------------ shots
  function shotStreet(g, t) {
    const TT = times();
    const sh = shakeAt(t, TT.bump, 22);
    if (t < TT.punch) {
      const k = mj(clamp(t / (TT.bump + 0.1)));                 // the camera leans in on the two cars as they come together
      cam(g, 1 + 0.35 * k, lerp(580, 548, k), lerp(1150, 1092, k), 540 + sh[0], lerp(1150, 1110, k) + sh[1]);
    } else { const v = t - TT.punch; cam(g, 1.6 + 0.05 * sstep(0, TT.close - TT.punch, v), 400, 1140, 540, 1110); }
    world(g, t);
    // your table and your coffee (the coffee jumps at the bump)
    g.setTransform(1, 0, 0, 1, 0, 0);
    D.table(g);
    D.coffeeHand(g, 770, 1630 + jolt(t, TT.bump, 4, 8) * 6, 0.86, { rot: -0.12, slosh: jolt(t, TT.bump, 5, 7) });
    // the impact: a quick white burst where the bumpers meet (a cartoon "bump", no glass)
    if (t >= TT.bump && t < TT.bump + 0.3 && t < TT.punch) {
      const u2 = (t - TT.bump) / 0.3, k2 = mj(clamp((t / (TT.bump + 0.1)))), sc2 = 1 + 0.35 * k2;
      const px = 540 + (494 - lerp(580, 548, k2)) * sc2, py = lerp(1150, 1110, k2) + (1140 - lerp(1150, 1092, k2)) * sc2;
      g.save(); g.translate(px, py); g.scale(0.6 + u2 * 0.8, 0.6 + u2 * 0.8); g.globalAlpha *= 1 - u2;
      g.fillStyle = '#ffffff'; g.strokeStyle = 'rgba(255,200,60,0.9)'; g.lineWidth = 6; g.beginPath();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * D.TAU, r = i % 2 ? 34 : 78; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.fill(); g.stroke(); g.restore();
    }
    // frame 0's headline and the WATCH ring that closes on the bump
    const out = sstep(TT.titleOut, TT.titleOut + 0.35, t);
    g.save(); g.translate(0, -out * 60); g.globalAlpha *= 1 - out;
    txt(g, 'YOU ARE THE', 82, 384, 92, '#ffffff', { stroke: NAVY, sw: 0.16, shadow: 'rgba(19,33,58,0.35)', sy: 6 });
    txt(g, 'ONLY WITNESS', 76, 520, 150, SUN, { stroke: NAVY, sw: 0.14, shadow: 'rgba(19,33,58,0.35)', sy: 8 });
    g.restore();
    const rk = clamp(t / TT.bump), rOut = sstep(TT.bump + 0.05, TT.bump + 0.35, t);
    if (rOut < 1) {
      g.save(); g.translate(860, 344); g.scale(1 - rOut * 0.4, 1 - rOut * 0.4); g.globalAlpha *= 1 - rOut;
      ring(g, 0, 0, 54, rk, SUN, 13);
      txt(g, 'WATCH', 0, 10, 28, '#ffffff', { align: 'center', kind: 'semi', stroke: NAVY, sw: 0.2 });
      g.restore();
    }
  }
  // the officer at your table, leaning in: his face fills the frame, the notepad comes up, he asks
  function shotOfficer(g, t) {
    const TT = times(), u = t - TT.close;
    // the street behind him, soft
    g.save(); g.filter = 'blur(14px)'; cam(g, 1.5, 470, 1100); world(g, TT.bump + 3.4, { copX: -400 }); g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = 'rgba(255,248,230,0.18)'; g.fillRect(0, 0, W, H);
    const lean = mj(clamp(u / 0.55));
    const talk = mouthFor(t, 'o01');
    const blink = (Math.abs(u - 1.9) < 0.07) ? 1 : 0;
    D.copBust(g, 540, lerp(820, 790, lean), lerp(1.12, 1.3, lean), { op: talk, look: [0, 2], brows: 0.25 + 0.2 * Math.sin(u * 2), close: blink, tilt: -0.03 * lean });
    // the notepad and pen rising into the bottom of the frame
    const pad = mj(clamp((u - 0.45) / 0.6));
    notepad(g, 540, lerp(2300, 1640, pad), 0.8, 0, { blank: true });
    // his question, word by word as he asks it (the test, for a viewer with the sound off), over his chest
    const sh = { stroke: NAVY, sw: 0.15, shadow: 'rgba(19,33,58,0.35)', sy: 6 };
    wordsLine(g, t, [['WHICH', W_('o01', 3)], ['HAND', W_('o01', 4)], ['WAS', W_('o01', 5)]], 540, 1352, 104, '#ffffff', sh);
    wordsLine(g, t, [['HER', W_('o01', 6)], ['PHONE', W_('o01', 7)], ['IN?', W_('o01', 8)]], 540, 1478, 116, SUN, sh);
  }
  // the mouth open amount from the word timings of a phrase (a syllable-ish wobble while each word is spoken)
  function mouthFor(t, pid) {
    for (const w of words(pid)) if (t >= w.t0 && t < w.t1) { const u = (t - w.t0) / (w.t1 - w.t0); return 0.15 + 0.55 * Math.sin(u * Math.PI) * (0.7 + 0.3 * Math.sin(w.t0 * 13)); }
    return 0;
  }
  // the notepad (cream, ruled, a spiral at the top). (x, y) its top centre, s scale.
  function notepad(g, x, y, s, rot, o = {}) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.fillStyle = 'rgba(19,33,58,0.28)'; R(g, -446, 16, 900, 1240, 22); g.fill();
    g.fillStyle = CREAM; R(g, -450, 0, 900, 1240, 20); g.fill();
    g.strokeStyle = 'rgba(80,140,220,0.28)'; g.lineWidth = 3; for (let i = 0; i < 17; i++) { g.beginPath(); g.moveTo(-430, 120 + i * 66); g.lineTo(430, 120 + i * 66); g.stroke(); }
    g.strokeStyle = 'rgba(226,48,26,0.35)'; g.beginPath(); g.moveTo(-360, 40); g.lineTo(-360, 1220); g.stroke();
    g.fillStyle = '#1d2b44'; for (let i = 0; i < 14; i++) { R(g, -410 + i * 62, -26, 18, 52, 9); g.fill(); }
    g.restore();
  }
  // the hands on the pick's cards: a hand held up, palm to us, a phone in it (mirrored for the other hand)
  function cardHand(g, x, y, s, side) {
    g.save(); g.translate(x, y); g.scale(s * side, s);
    const sk = '#c68a5e', skD = '#9b6440', skH = '#dfa77b';
    g.fillStyle = lg(g, -60, 120, 60, 320, [0, skH], [1, skD]); R(g, -46, 90, 92, 230, 40); g.fill();              // wrist and forearm
    g.fillStyle = '#d94a8c'; R(g, -70, -156, 140, 232, 24); g.fill(); g.fillStyle = '#1b1f27'; R(g, -64, -150, 128, 220, 20); g.fill();
    g.fillStyle = '#7fd3ff'; R(g, -52, -136, 104, 190, 12); g.fill(); g.fillStyle = 'rgba(255,255,255,0.45)'; R(g, -40, -120, 40, 10, 5); g.fill();
    g.fillStyle = lg(g, -80, -20, 80, 140, [0, skH], [1, sk]);
    R(g, -78, 0, 156, 130, 50); g.fill();                                                                           // palm
    for (let i = 0; i < 4; i++) { R(g, 64, -96 + i * 40, 46, 34, 17); g.fill(); }                                   // fingertips round the far edge
    g.save(); g.translate(-62, 40); g.rotate(-0.6); R(g, -20, -96, 40, 120, 20); g.fill(); g.restore();             // the thumb on the near edge
    g.fillStyle = 'rgba(90,40,20,0.16)'; ell(g, 0, 70, 44, 30); g.fill();
    g.restore();
  }
  function shotPick(g, t, o = {}) {
    const TT = times(), u = t - TT.pick;
    g.fillStyle = lg(g, 0, 0, 0, H, [0, '#7ecbf2'], [1, '#bfe6fa']); g.fillRect(0, 0, W, H);
    // the push: 1.0 -> 1.05 through the clock, a little more after it; after the twist it creeps on only to 1.058, the most that
    // keeps his cap under 269 and the RIGHT card inside 950 (1.085 put them at 260 and 957)
    const push = o.win ? 1.05 + 0.008 * mj(clamp((t - TT.win) / (TT.pocket - TT.win))) : 1 + 0.05 * mj(clamp(u / (TT.ringEnd - TT.pick))) + 0.012 * clamp((t - TT.ringEnd) / 2);
    g.translate(540, 1010); g.scale(push, push); g.translate(-540, -1010);
    // the officer's eyes and cap over the notepad's top edge, looking at you
    D.copBust(g, 540, 582 - 5 * Math.sin(u * 1.4), 0.72, { op: 0, look: [0, 4], brows: o.win ? 0.9 : 0.35, close: (Math.abs(((u + 0.6) % 3.1) - 1.5) < 0.06) ? 1 : 0 });
    const pad = o.win ? 1 : mj(clamp(u / 0.35 + 0.6));
    notepad(g, 540, lerp(760, 640, pad), 1, -0.01);
    g.save(); g.translate(0, lerp(140, 0, pad));
    // the question, in his block capitals
    txt(g, 'WHICH HAND WAS', 540, 756, 84, NAVY, { align: 'center', kind: 'round', fit: 700 });
    txt(g, 'HER PHONE IN?', 540, 846, 84, NAVY, { align: 'center', kind: 'round', fit: 700 });
    const cardsA = o.win ? 1 - 0.6 * sstep(TT.win, TT.win + 0.3, t) : 1;
    g.save(); g.globalAlpha *= cardsA;
    for (const [i, side, label] of [[0, 1, 'LEFT'], [1, -1, 'RIGHT']]) {
      const x = 334 + i * 412, pop = o.win ? 1 : mj(clamp((u - 0.08 - i * 0.12) / 0.3));
      const bob = Math.sin(u * 2.2 + i * 1.7) * 4;
      g.save(); g.translate(x, 1096 + bob); g.scale(pop, pop);
      g.fillStyle = 'rgba(19,33,58,0.18)'; R(g, -172, -190, 352, 392, 28); g.fill();
      g.fillStyle = '#ffffff'; R(g, -176, -198, 352, 392, 28); g.fill(); g.strokeStyle = NAVY; g.lineWidth = 7; g.stroke();
      cardHand(g, 0, -34, 0.64, side);
      txt(g, label, 0, 168, 76, NAVY, { align: 'center' });
      g.restore();
    }
    g.restore();
    if (!o.win) {
      // the clock: a ring that runs out (no numbers), and what's at stake
      const k = 1 - clamp((t - TT.pick) / (TT.ringEnd - TT.pick));
      if (t < TT.ringEnd + 0.25) { g.save(); g.globalAlpha *= 1 - sstep(TT.ringEnd, TT.ringEnd + 0.25, t); ring(g, 540, 1350, 40, k, k < 0.26 ? RED : SUN, 11); g.restore(); }
      wordsLine(g, t, [['HOW', W_('n04', 0)], ['SURE', W_('n04', 1)], ['ARE', W_('n04', 2)], ['YOU?', W_('n04', 3)]], 540, 1452, 84, NAVY, { kind: 'semi' });
      const stakeA = 1 - sstep(TT.ringEnd, TT.ringEnd + 0.3, t);       // the stake gives way to the next line once the clock is out
      wordsLine(g, t, [['YOUR', W_('n03', 3)], ['ANSWER', W_('n03', 4)], ['DECIDES', W_('n03', 5)]], 540, 1440, 54, RED, { kind: 'semi', fit: 700, a: stakeA });
      wordsLine(g, t, [['WHO', W_('n03', 6)], ['PAYS', W_('n03', 7)], ['FOR', W_('n03', 8)], ['BOTH', W_('n03', 9)], ['CARS.', W_('n03', 10)]], 540, 1500, 54, RED, { kind: 'semi', fit: 700, a: stakeA });
    } else {
      // your answer, in your handwriting: WHAT PHONE? and a tick
      const w = sstep(TT.whatPhone, TT.whatPhone + 0.55, t);
      g.save(); g.beginPath(); g.rect(110, 1320, 860 * w + 10, 200); g.clip();
      txt(g, 'WHAT PHONE?', 476, 1462, 92, '#1d3fa6', { align: 'center', kind: 'round', rot: -0.04 });
      g.restore();
      const tk = sstep(TT.tick, TT.tick + 0.25, t);
      if (tk > 0) { g.strokeStyle = '#1ea05a'; g.lineWidth = 22; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(800, 1436); g.lineTo(800 + 22 * Math.min(1, tk * 2), 1436 + 26 * Math.min(1, tk * 2)); if (tk > 0.5) g.lineTo(822 + 46 * (tk - 0.5) * 2, 1462 - 70 * (tk - 0.5) * 2); g.stroke(); }
    }
    g.restore();
  }
  // the twist: the crash rewinds, then replays slowly, close on her windscreen: both hands on the wheel, singing
  function shotTwist(g, t) {
    const TT = times(), B = TT.bump, u = t - TT.twist;
    const rw = 0.42;
    let tw;
    if (u < rw) tw = lerp(B + 1.2, B - 1.0, mj(u / rw));
    else tw = B - 1.0 + (u - rw) * 0.42;
    tw = Math.min(tw, B - 0.02);
    // the camera finds her windscreen (where her car is at tw)
    const p = clamp(tw / B), z = lerp(2.05, 1, p), sc = 1 / z;
    const cx = D.VP[0] + (300 - D.VP[0]) * sc, cy = D.VP[1] + (1214 - D.VP[1]) * sc;
    const fx = cx + 52 * sc, fy = cy - 250 * sc;
    const zoomK = mj(clamp((u - 0.1) / 0.5));
    const s = lerp(1.15, 3.3 / Math.max(sc, 0.5) * 0.62, zoomK);
    cam(g, s, lerp(540, fx, zoomK), lerp(1150, fy, zoomK), 540, 1040);
    world(g, tw, { copX: 40 });      // the officer a step further off: the pull-out brought his face up under the bottom line (y 1600)
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (zoomK < 1) { g.save(); g.translate(0, zoomK * 640); D.table(g); D.coffeeHand(g, 770, 1630, 0.86, { rot: -0.12 }); g.restore(); }
    // a rewind tint and chip while it runs backwards
    if (u < rw + 0.05) { g.fillStyle = 'rgba(19,33,58,0.16)'; g.fillRect(0, 0, W, H); txt(g, '◀◀', 940, 330, 64, '#ffffff', { align: 'right', kind: 'semi', stroke: NAVY, sw: 0.15 }); }
    else { txt(g, 'REPLAY', 940, 330, 44, '#ffffff', { align: 'right', kind: 'semi', stroke: NAVY, sw: 0.18, a: 0.85 }); }
    wordsLine(g, t, [['SHE', W_('n05', 0)], ['NEVER', W_('n05', 1)], ['TOUCHED', W_('n05', 2)]], 540, 468, 118, '#ffffff', { stroke: NAVY, sw: 0.15, shadow: 'rgba(19,33,58,0.35)', fit: 740 });
    wordsLine(g, t, [['HER', W_('n05', 3)], ['PHONE.', W_('n05', 4)]], 540, 610, 150, SUN, { stroke: NAVY, sw: 0.14, shadow: 'rgba(19,33,58,0.35)' });
  }
  // his back pocket as he got out (the phone, still on a call), then him pointing at her for the officer
  function shotPocket(g, t) {
    const TT = times(), B = TT.bump, u = t - TT.pocket;
    const split = TT.told - TT.pocket;
    let tw, s, fx, fy;
    const tSplit = B + 1.75 + split * 0.2;
    if (u < split) { tw = B + 1.75 + u * 0.2; s = 2.9; fx = 604; fy = 1150; }
    else { const v = u - split; tw = tSplit + v * 0.55; s = lerp(2.9, 1.6, mj(clamp(v / 0.6))); fx = lerp(604, 400, mj(clamp(v / 0.6))); fy = lerp(1150, 1110, mj(clamp(v / 0.6))); }
    cam(g, s, fx, fy, 540, 1050);
    world(g, tw, { claimK: u < split ? 1 : sstep(0.5, 0.75, u - split) });     // his claim waits for the pull-out (close in, it rose past 269)
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (u >= split) { const k = mj(clamp((u - split) / 0.6)); g.save(); g.translate(0, (1 - k) * 500); D.table(g); D.coffeeHand(g, 770, 1630, 0.86, { rot: -0.12 }); g.restore(); }
    txt(g, 'REPLAY', 940, 330, 44, '#ffffff', { align: 'right', kind: 'semi', stroke: NAVY, sw: 0.18, a: 0.85 });
    // the call still running on the screen in his pocket
    if (u < split + 0.12) {
      const k = sstep(0.35, 0.6, u) * (1 - sstep(split, split + 0.12, u));      // gone fast once the camera pulls back (it floated free)
      g.save(); g.globalAlpha *= k;
      g.strokeStyle = 'rgba(19,33,58,0.88)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(620, 1186); g.lineTo(500, 1018); g.stroke();
      g.fillStyle = '#9fe3ff'; ell(g, 494, 1006, 9, 9); g.fill();
      R(g, 560, 1186, 370, 96, 26); g.fillStyle = 'rgba(19,33,58,0.88)'; g.fill();
      txt(g, 'STILL ON A CALL', 745, 1250, 48, '#9fe3ff', { align: 'center', kind: 'semi', fit: 330 });
      g.restore();
    }
  }
  // the ticket under her wiper; her head goes down; his pickup drives off up the road
  function shotTicket(g, t) {
    const TT = times(), B = TT.bump, u = t - TT.ticket;
    const tw = B + 4.2 + u;                               // after the scene: the song gone, everyone where they ended up
    // the slip peels off his pad at u 0.0-0.1, just after the tear's sound (cues.py: ticket - 0.03); placed under the wiper on "hand"
    const tuck = key(u, [[-0.1, 0], [0.5, 1], [0.8, 1], [1.15, 0]]);
    const on = u > 0.55;
    const sad = sstep(0.65, 1.25, u);
    const inside = true, door = 0;
    const leave = 1;
    // three pictures for the line (a still wide for 3 s lost viewers): the ticket goes on, wide; on "she", close on her and the
    // ticket (AT FAULT readable); on "while", back out and a slow push up the road after his pickup, driving off in its lane
    const cutClose = W_('n08', 4) - TT.ticket, cutAway = W_('n08', 9) - TT.ticket;
    const close = u >= cutClose && u < cutAway, kAway = u >= cutAway ? mj(clamp((u - cutAway) / 1.6)) : 0;
    if (close) cam(g, lerp(2.5, 2.75, clamp((u - cutClose) / (cutAway - cutClose))), 326, 968, 540, 1040);   // a slow push: it sat dead still      // her and the ticket only: with him in it, his pad and hands sat under 1536
    else cam(g, lerp(1.32, 1.9, kAway), lerp(500, D.VP[0] + 40, kAway), lerp(1150, 900, kAway), 540, lerp(1060, 1000, kAway));
    // he stands a step left of her windscreen, so the slip in his fingers meets the ticket's spot under the wiper (it opens out
    // there from the slip's size) and the ticket sits clear of his cap
    world(g, tw, { mole: false, copX: close ? -999 : 156, copY: 1330, copFace: 1, copTicket: tuck, copHeld: !on, ticket: on ? lerp(0.45, 1, sstep(0.55, 0.73, u)) : 0, handsUp: 0, sad, inside, door, leave, point: 0, himPhone: 1 });
    if (!close) { const d = mj(clamp(u / 3.8)), sc = lerp(0.62, 0.34, d); pickupRear(g, D.VP[0] + 90 * sc, lerp(1010, 820, d), sc); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (!close) { g.save(); g.translate(0, kAway * 560); D.table(g); D.coffeeHand(g, 770, 1630, 0.86, { rot: -0.12 }); g.restore(); }
  }
  // the memory: a thought bubble over your table replays her at the wheel; the question's words drift in and a phone draws itself in
  function bubble(g, x, y, rx, ry) {
    g.beginPath();
    const n = 14;
    for (let i = 0; i <= n; i++) { const a = (i / n) * D.TAU, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; if (i === 0) g.moveTo(px, py); else { const a0 = ((i - 0.5) / n) * D.TAU; g.quadraticCurveTo(x + Math.cos(a0) * rx * 1.12, y + Math.sin(a0) * ry * 1.12, px, py); } }
    g.closePath();
  }
  function shotBubble(g, t) {
    const TT = times(), B = TT.bump, u = t - TT.bubble;
    // your table under a soft street
    g.save(); g.filter = 'blur(10px)'; cam(g, 1.0, 540, 1150); world(g, B + 6, { mole: false, copX: 120, copY: 1330, copFace: 1, ticket: true, sad: 1, leave: 1, inside: true, door: 0 }); g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(255,250,236,0.35)'; g.fillRect(0, 0, W, H);
    D.table(g); D.coffeeHand(g, 770, 1630, 0.86, { rot: -0.12 });
    const k = mj(clamp(u / 0.4));
    for (const [cx0, cy0, r] of [[700, 1420, 20], [640, 1340, 30]]) { ell(g, cx0, cy0, r * k, r * k); g.fillStyle = '#ffffff'; g.fill(); }
    g.save(); g.translate(540, 880); g.scale(k, k); g.translate(-540, -880);
    bubble(g, 540, 880, 388, 360); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = 'rgba(19,33,58,0.25)'; g.lineWidth = 6; g.stroke();   // its rim inside 950, with room
    g.save(); bubble(g, 540, 880, 360, 334); g.clip();
    // inside: her windscreen at the moment before the bump, close
    const tw = B - 0.6;
    const p = clamp(tw / B), z = lerp(2.05, 1, p), sc = 1 / z;
    const cx = D.VP[0] + (300 - D.VP[0]) * sc, cy = D.VP[1] + (1214 - D.VP[1]) * sc;
    g.translate(540, 960); g.scale(2.6, 2.6); g.translate(-(cx + 52 * sc), -(cy - 250 * sc));
    const phoneIn = sstep(TT.herPhone + 0.1, TT.herPhone + 0.7, t);
    D.scenery(g, tw, { mole: false });
    D.herCar(g, cx, cy, sc, { tw, sing: 0.6, op: 0.25, close: 0.3, smile: 0.4, notes: 0, phoneIn });
    g.restore(); g.restore();
    wordsLine(g, t, [['ONE', W_('n09', 0)], ['QUESTION', W_('n09', 1)], ['PUT', W_('n09', 2)]], 540, 352, 74, '#ffffff', { stroke: NAVY, sw: 0.15 });
    wordsLine(g, t, [['A', W_('n09', 3)], ['PHONE', W_('n09', 4)], ['IN', W_('n09', 5)], ['HER', W_('n09', 6)], ['HAND.', W_('n09', 7)]], 540, 434, 74, SUN, { stroke: NAVY, sw: 0.15, fit: 800 });
    // the officer's words drifting into the bubble
    const wk = sstep(TT.bubble + 0.35, TT.herPhone + 0.2, t);
    if (wk < 1) { g.save(); g.globalAlpha *= sstep(0, 0.2, wk) * (1 - sstep(0.85, 1, wk)); txt(g, 'HER PHONE', lerp(690, 600, wk), lerp(1300, 880, wk), lerp(92, 52, wk), NAVY, { align: 'center', kind: 'round' }); g.restore(); }
  }
  // 1974: HIT and SMASHED, and glass appearing in a memory bubble, then wiped away
  const SHARDS = (() => { const r = C.mulberry32(74); return Array.from({ length: 16 }, () => ({ x: (r() - 0.5) * 520, y: 20 + (r() - 0.5) * 120, w: 14 + r() * 30, h: 16 + r() * 30, a: r() * 6 })); })();
  function oldCar(g, x, y, s, flip, col) {
    g.save(); g.translate(x, y); g.scale(s * flip, s);
    g.fillStyle = col; R(g, -150, -70, 300, 60, 22); g.fill(); R(g, -84, -124, 170, 64, 26); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.7)'; R(g, -66, -110, 60, 40, 10); g.fill(); R(g, 6, -110, 60, 40, 10); g.fill();
    g.fillStyle = '#2b2f38'; ell(g, -90, -8, 30, 30); g.fill(); ell(g, 90, -8, 30, 30); g.fill();
    g.restore();
  }
  function shot1974(g, t) {
    const TT = times(), u = t - TT.y1974;
    g.fillStyle = lg(g, 0, 0, 0, H, [0, '#f5ead2'], [1, '#eadcbd']); g.fillRect(0, 0, W, H);
    // a test, said outright (IN 1974 alone could read as a real case, and "the question" as the officer's)
    land(g, t, TT.y1974, () => txt(g, 'IN A 1974 TEST', 540, 382, 88, NAVY, { align: 'center', fit: 760 }));
    wordsLine(g, t, [['THE', W_('n10', 1)], ['QUESTION', W_('n10', 2)], ['SAID', W_('n10', 3)]], 540, 450, 52, '#5a6478', { kind: 'semi' });
    // the word, swapped: HIT, crossed out; SMASHED written over it, on its word
    const hitA = sstep(W_('n10', 2), W_('n10', 2) + 0.2, t), cross = sstep(TT.smashed - 0.3, TT.smashed - 0.06, t), sm = sstep(TT.smashed - 0.04, TT.smashed + 0.22, t);
    txt(g, 'HIT', 540, 560, 132, '#5a6478', { align: 'center', a: hitA * (1 - sm * 0.3) });      // struck but still readable
    if (cross > 0) { g.strokeStyle = RED; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(424, 548); g.lineTo(424 + 232 * cross, 548 - 76 * cross); g.stroke(); }   // a diagonal strike: level, it ran along the H's crossbar and HIT read IIIT
    if (sm > 0) { g.save(); g.globalAlpha *= sm; g.translate(540, 676); g.rotate(-0.04); g.scale(lerp(1.3, 1, sm), lerp(1.3, 1, sm)); txt(g, 'SMASHED', 0, 0, 150, RED, { align: 'center' }); g.restore(); }
    // the memory bubble, two cars bumped, and the glass that draws itself in (and wipes away)
    const by = 1050;
    bubble(g, 540, by, 390, 280); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = 'rgba(19,33,58,0.25)'; g.lineWidth = 7; g.stroke();   // its rim inside 950
    for (const [cx0, cy0, r] of [[842, 1352, 18], [886, 1392, 11]]) { ell(g, cx0, cy0, r, r); g.fillStyle = '#ffffff'; g.fill(); }   // clear of GLASS
    g.save(); bubble(g, 540, by, 368, 262); g.clip();
    g.fillStyle = '#c9ccd2'; g.fillRect(80, by + 46, 920, 260);
    oldCar(g, 386, by + 120, 1.05, 1, '#8d96a8'); oldCar(g, 692, by + 120, 1.05, -1, '#a8a08d');
    const gl = sstep(TT.glassAt, TT.glassAt + 0.45, t) * (1 - sstep(TT.noglass, TT.noglass + 0.4, t));
    for (const sd of SHARDS) {
      if (gl <= 0) break;
      g.save(); g.translate(540 + sd.x * 1.25 * gl, by + 70 + sd.y * 1.4 * gl); g.rotate(sd.a); g.globalAlpha *= gl; g.scale(1.5, 1.5);
      poly(g, [[0, -sd.h / 2], [sd.w / 2, sd.h / 3], [-sd.w / 3, sd.h / 2]]); g.fillStyle = 'rgba(160,215,255,0.95)'; g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke();
      g.restore();
    }
    g.restore();
    // one in three: three people, one lit
    const pk = sstep(W_('n10', 6), W_('n10', 6) + 0.25, t);
    g.save(); g.globalAlpha *= pk;
    for (let i = 0; i < 3; i++) {
      const x = 196 + i * 92, lit = i === 0;
      g.fillStyle = lit ? RED : '#9aa3b2'; ell(g, x, 1392, 24, 24); g.fill(); R(g, x - 31, 1422, 62, 66, 24); g.fill();
    }
    g.restore();
    // they said yes to "Did you see any broken glass?": they "saw" it (there wasn't any)
    wordsLine(g, t, [['1', W_('n10', 6)], ['IN', W_('n10', 6)], ['3', W_('n10', 6)], ['“SAW”', W_('n10', 9)], ['GLASS', W_('n10', 9)]], 930, 1466, 70, NAVY, { align: 'right', fit: 500 });
    wordsLine(g, t, [["THERE", W_('n11', 0)], ["WASN'T", W_('n11', 1)], ['ANY.', W_('n11', 2)]], 540, 892, 66, RED, {});
    // the source, and the baseline the card would otherwise hide: with "hit", 7 of 50 said yes too (Table 2)
    txt(g, 'LOFTUS & PALMER, 1974 · WITH “HIT”: 1 IN 7', 540, 1524, 32, '#5a6478', { align: 'center', kind: 'mono', a: pk, fit: 840 });
  }
  // the last question: his pickup far up the road from behind, the junction settling back to frame 0's view
  function pickupRear(g, x, y, s, brake = 0) {
    g.save(); g.translate(x, y); g.scale(s, s);
    if (brake > 0) { g.save(); g.globalAlpha *= brake; for (const k of [-1, 1]) { ell(g, k * 117, -110, 70, 60); g.fillStyle = rg(g, k * 117, -110, 0, 70, [0, 'rgba(255,60,40,0.75)'], [1, 'rgba(255,60,40,0)']); g.fill(); } g.restore(); }
    g.fillStyle = 'rgba(30,40,60,0.25)'; ell(g, 0, 2, 140, 12); g.fill();
    g.fillStyle = '#1d1f25'; R(g, -130, -40, 40, 44, 10); g.fill(); R(g, 90, -40, 40, 44, 10); g.fill();
    g.fillStyle = '#2f6fd6'; R(g, -136, -150, 272, 120, 14); g.fill();
    g.fillStyle = '#1f4fa6'; R(g, -96, -230, 192, 86, 18); g.fill();
    g.fillStyle = '#34465e'; R(g, -76, -218, 152, 56, 10); g.fill();
    g.fillStyle = '#e2301a'; R(g, -130, -130, 26, 40, 6); g.fill(); R(g, 104, -130, 26, 40, 6); g.fill();
    g.fillStyle = '#d7dbe3'; R(g, -140, -40, 280, 20, 8); g.fill();
    g.restore();
  }
  function shotLast(g, t) {
    const TT = times(), B = TT.bump, u = t - TT.last;
    const s = lerp(1.08, 1.0, mj(clamp(u / 1.2)));
    cam(g, s, 540, 1150, 540, 1150);
    // the street goes on (not a frozen frame): the officer back at his parking ticket, head down, writing (the pen's sound is in
    // cues.py); his pickup waits at the far lights, brakes on, and once the question's been asked it pulls away up the road
    world(g, B + 6 + u, { mole: false, copX: 150, copY: 1400, copFace: 1, copWrite: true, ticket: true, sad: 1, leave: 1, inside: true, door: 0 });
    { const go = clamp((t - en('n12') - 0.2) / 2.0), d = go * go, sc = lerp(0.34, 0.2, d);
      pickupRear(g, D.VP[0] + 90 * sc, lerp(828, 733, d), sc, 1 - sstep(0, 0.12, go)); }     // in his own lane, right of the centre line
    g.setTransform(1, 0, 0, 1, 0, 0);
    D.table(g); D.coffeeHand(g, 770, 1630, 0.86, { rot: -0.12 });
    wordsLine(g, t, [['SO,', W_('n12', 0)], ['WHICH', W_('n12', 1)], ['HAND', W_('n12', 2)]], 540, 430, 120, '#ffffff', { stroke: NAVY, sw: 0.15, shadow: 'rgba(19,33,58,0.35)' });
    // HIS in his pickup's blue (HER, in the officer's question, was in her car's yellow)
    wordsLine(g, t, [['WAS', W_('n12', 3)], ['HIS', W_('n12', 4), '#4f93ff'], ['PHONE', W_('n12', 5)], ['IN?', W_('n12', 6)]], 540, 566, 132, SUN, { stroke: NAVY, sw: 0.14, shadow: 'rgba(19,33,58,0.35)', fit: 800 });
  }

  // ------------------------------------------------------------------ the film: one canvas, one shot at a time
  C.scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = C.canvas(root); },
    run(t, b, S) {
      const g = S.g, TT = times();
      clear(g);
      g.save();
      if (t < TT.close) shotStreet(g, t);
      else if (t < TT.pick) shotOfficer(g, t);
      else if (t < TT.twist) shotPick(g, t);
      else if (t < TT.win) shotTwist(g, t);
      else if (t < TT.pocket) shotPick(g, t, { win: true });
      else if (t < TT.ticket) shotPocket(g, t);
      else if (t < TT.bubble) shotTicket(g, t);
      else if (t < TT.y1974) shotBubble(g, t);
      else if (t < TT.last) shot1974(g, t);
      else shotLast(g, t);
      g.restore();
    },
  });

  UI.endcard();
  C.start();
})();
