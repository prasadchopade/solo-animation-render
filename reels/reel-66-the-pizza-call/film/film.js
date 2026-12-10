// Reel 66 The Pizza Call: the picture. Every frame is a pure function of t: no timers, no Math.random, nothing mutated in run().
// Sets: A, your 911 console (the call's notes, the line keys, your hand, the MIC lamp); B, her kitchen (her at the counter,
// the doorway's TV light, his shoulder and hand); the line across the town between them; C, Mill Road at night (the patrol
// car, its lights going dark) and her porch. Every time comes from the placed words (film/words.js).
// The look's one rule: the call is a drawn line, amber, and it's never cut until she's safe.
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, P = window.PP;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn', '400 30px Bahn', '400 30px Mono', '700 30px Mono'];
  const TAU = Math.PI * 2;
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10));     // minimum jerk
  const ramp = (t, a, b) => ease(clamp((t - a) / (b - a)));
  const lin = (t, a, b) => clamp((t - a) / (b - a));
  const outE = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const inE = (x) => Math.pow(clamp(x), 3);
  function keys(t, KS) {                                                // poses held between keys, minimum jerk between them
    if (t <= KS[0][0]) return KS[0][1].slice();
    for (let i = 1; i < KS.length; i++) if (t < KS[i][0]) { const u = ease((t - KS[i - 1][0]) / (KS[i][0] - KS[i - 1][0])); return KS[i - 1][1].map((v, j) => lerp(v, KS[i][1][j], u)); }
    return KS[KS.length - 1][1].slice();
  }
  const N1 = C.noise1(5), N2 = C.noise1(17), N3 = C.noise1(29), N4 = C.noise1(43);
  const blink = (t) => { const ph = (t * 0.31 + 0.37) % 1; return ph < 0.045 ? Math.sin(Math.PI * ph / 0.045) : 0; };

  // ------------------------------------------------------------------ the clock, from the placed words
  const WD = (p) => K.words(p);
  const at = (p) => WD(p)[0].t0;
  const en = (p) => { const w = WD(p); return w[w.length - 1].t1; };
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
  function wd(p, word, k = 0, end = false) { let n = 0; for (const w of WD(p)) if (norm(w.w).startsWith(word) && n++ === k) return end ? w.t1 : w.t0; throw new Error(`no "${word}" in ${p}`); }
  const T = {};
  function times() {
    T.addr = wd('c01', 'fourteen') - 0.05; T.addrE = en('c01');
    T.mic1 = [at('n02') - 0.05, en('n02') + 0.05];
    T.prank = at('c03') + 0.05;
    T.cough = en('c03') + 0.2;
    T.pick = at('n03') - 0.35;                                        // the push down to the keys; your hand comes up
    T.ring0 = en('n03') - 0.1; T.ring1 = at('n04') - 0.12;
    T.back = at('n04') - 0.12;                                        // back up to the notes
    T.strike = wd('n04', 'prank') + 0.05;
    T.dive0 = at('n05') - 0.15;                                       // down the line…
    T.code = wd('n05', 'pizza') - 0.05;
    T.kitchen = wd('n05', "he's") - 0.35;                             // …and in through her window
    T.m01 = at('m01'); T.c04 = at('c04');
    T.keep = wd('n06', 'keep');                                       // his hand leaves the frame, the shoulder turns to her
    T.cut2 = at('n07') - 0.2;                                         // back to your console
    T.right = wd('n07', 'right') - 0.1;                               // your finger off HANG UP, onto her line
    T.steady = wd('n07', 'talking');
    T.mic2 = [at('n08') - 0.05, en('n08') + 0.05];
    T.cut3 = at('c05') - 0.3;                                         // her kitchen: the phone laid down
    T.down0 = wd('c05', 'bye') - 0.1;
    T.cut4 = wd('n09', 'to', 1) - 0.1;                                // your screen: LINE OPEN, on "To you, it's not."
    T.pacing = en('n09') + 0.25;
    T.cut5 = wd('n10', 'send') - 0.2;                                 // Mill Road, on "send a car"
    T.siren = wd('n10', 'siren') - 0.3;
    T.cut6 = en('n10') + 0.3;                                         // her porch; the knock
    T.knock = T.cut6 + 0.15;
    T.dark = T.cut5 + 0.27 * (T.cut6 - T.cut5);                       // the lights go dark as the car turns into her street
    T.door = at('c06') + 0.15;
    T.cut7 = en('c06') + 0.9;                                         // the record
    T.end = C.bt('end');
  }

  // ------------------------------------------------------------------ the palette
  const PAL = {
    room0: '#0d141d', room1: '#070a0f', desk0: '#1d2631', desk1: '#10151c',
    scr: '#0a1b20', scrHi: '#d9f4ee', scrDim: '#5d8c88', amber: '#ffb547', red: '#ff4632', green: '#43d98d',
    line: '#ffb547', wait: '#cfe0ff',
    lamp: '#ffd28e', wallLit: '#b9804f', wallDark: '#3a2317', cab: '#5a3a25', counter: '#d6bd95', tv: '#79a2ff',
    her: { skin: '#b07b57', hair: { col: '#1c1411', style: 'neat', vol: 1.18, part: 1, seed: 3 }, top: '#3e6f6a', shirt: '#e8dfd2' },
    man: '#2f362f', manSkin: '#9b6b4a',
    sky0: '#0f1a30', sky1: '#22355a', house: '#17223a', win: '#ffcf7a', sodium: '#ffae55',
    cop: '#1a2232', copSkin: '#8e5f42',
  };

  // ------------------------------------------------------------------ text: the console's typed letters (Mono); the film's hand-lettered words (amber)
  function typed(g, s, x, y, size, col, prog = 1, o = {}) {
    g.save(); g.font = `${o.weight || 700} ${size}px Mono`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = col;
    const n = Math.floor(s.length * clamp(prog) + 1e-6), shown = s.slice(0, n);
    g.fillText(shown, x, y);
    if (o.cursor && n < s.length + 1) { const w = g.measureText(shown).width; if (o.cursor > 0.5) g.fillRect(x + w + 4, y - size * 0.42, size * 0.5, size * 0.84); }
    g.restore();
    return x + (() => { g.save(); g.font = `${o.weight || 700} ${size}px Mono`; const w = g.measureText(shown).width; g.restore(); return w; })();
  }
  function lettered(g, text, x, y, size, seed, col = PAL.line, prog = 1, align = 'left', fade = 1) {
    const r = C.mulberry32(seed);
    g.save(); g.font = `700 ${size}px Bahn`; g.fontStretch = 'condensed'; g.textBaseline = 'middle';
    const ws = [...text].map((ch) => g.measureText(ch).width * 0.9 + (ch === ' ' ? 4 : 2));
    const total = ws.reduce((a, b) => a + b, 0);
    let cx = align === 'center' ? x - total / 2 : x;
    const n = text.length;
    [...text].forEach((ch, i) => {
      const jy = (r() - 0.5) * size * 0.06, jr = (r() - 0.5) * 0.08, k = clamp(prog * n - i);
      if (k > 0) {
        g.save(); g.translate(cx + ws[i] / 2, y + jy + (1 - outE(k)) * size * 0.25); g.rotate(jr); g.globalAlpha = outE(k) * fade;
        g.textAlign = 'center';
        g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(8,6,4,0.85)'; g.lineJoin = 'round'; g.strokeText(ch, 0, 0);
        g.fillStyle = col; g.fillText(ch, 0, 0); g.restore();
      }
      cx += ws[i];
    });
    g.restore();
  }
  const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  function glow(g, x, y, r, col, a) {
    if (a <= 0.001) return;
    const gg = g.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, col); gg.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.fillStyle = gg; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
  }
  const clock = (s) => { s = Math.max(0, Math.floor(s)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

  // ================================================================== SET A: your console
  const SCR = { x: 140, y: 312, w: 760, h: 568, bar: 84 };
  const KEY = { l1: [196, 1110, 236, 160], hang: [462, 1110, 236, 160], l2: [728, 1110, 146, 72], l3: [728, 1198, 146, 72] };   // LINE 2/3 end at 874: inside 950 up to a 1.2 push
  const MIC = [176, 912];
  // your hand: [wrist x, wrist y, finger x, finger y, size]
  const HAND = {
    rest: [742, 1400, 600, 1355, 150],
    hover: [458, 1380, 447, 1236, 160],
    onLine1: [370, 1370, 314, 1210, 158],
  };
  function yourHand(g, pose, kind, t = 0) {                           // reel 63's yourHand: an arm from below (right at rest, straight up to point)
    const br = 3 * Math.sin(t * 1.3), [wx, wy, fx, fy, sz] = [pose[0], pose[1] + br, pose[2], pose[3] + br, pose[4]], ang = Math.atan2(fy - wy, fx - wx);
    const up = clamp((wy - fy) / 200), S = [wx + lerp(380, 150, up), wy + 640], E = [wx + lerp(190, 70, up), wy + 330];
    P.arm(g, [S, E, [wx, wy]], { w0: 210, w1: 132, col: '#2a3446', cuff: '#9fb4ca', skin: '#9c6a4c', hand: { size: sz * 0.62, kind, ang, flip: false, curl: 0.25 } });
  }

  // the call's notes on the screen, as they stand at t
  function notesAt(t) {
    const N = [];
    N.push({ s: 'PIZZA??', p: 1, col: PAL.scrHi, size: 104 });
    if (t >= T.prank) N.push({ s: 'PRANK?', p: lin(t, T.prank, T.prank + 0.45), col: PAL.amber, size: 104, strike: lin(t, T.strike, T.strike + 0.3) });
    if (t >= T.pacing) N.push({ s: 'MALE PACING', p: lin(t, T.pacing, T.pacing + 0.4), col: PAL.scrHi, size: 56, dy: -30 });   // tucked under PRANK? so the screen's edge doesn't cut it
    return N;
  }
  function screen(g, t, v) {
    g.save();
    rrect(g, SCR.x, SCR.y, SCR.w, SCR.h, 10); g.clip();
    const bg = g.createLinearGradient(0, SCR.y, 0, SCR.y + SCR.h); bg.addColorStop(0, '#0d2228'); bg.addColorStop(1, PAL.scr);
    g.fillStyle = bg; g.fillRect(SCR.x, SCR.y, SCR.w, SCR.h);
    // scan lines, faint
    g.fillStyle = 'rgba(255,255,255,0.018)'; for (let y = SCR.y; y < SCR.y + SCR.h; y += 6) g.fillRect(SCR.x, y, SCR.w, 2);
    // the bar: the line's badge (911, big), its state, the MIC chip while you speak, the call's timer
    g.fillStyle = '#081418'; g.fillRect(SCR.x, SCR.y, SCR.w, SCR.bar);
    const on = v.lineOn ?? 1;
    g.fillStyle = on > 0.5 ? PAL.red : '#3a2522'; rrect(g, SCR.x + 16, SCR.y + 10, 176, 64, 10); g.fill();
    g.font = '700 58px Mono'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = on > 0.5 ? '#fff3ee' : '#8b6c66'; g.fillText('911', SCR.x + 104, SCR.y + 44);
    g.textAlign = 'left'; g.font = '700 30px Mono'; g.fillStyle = v.open > 0 ? PAL.green : PAL.scrDim;
    if (v.open > 0) { g.globalAlpha = clamp(v.open * 3); g.fillStyle = PAL.green; rrect(g, SCR.x + 206, SCR.y + 14, 250, 58, 29); g.fill();
      g.fillStyle = '#04150b'; g.beginPath(); g.arc(SCR.x + 236, SCR.y + 43, 11, 0, TAU); g.fill(); g.font = '700 34px Mono'; g.fillText('LINE OPEN', SCR.x + 256, SCR.y + 45); g.globalAlpha = 1; }
    else g.fillText('LINE 1', SCR.x + 212, SCR.y + 44);
    const m = v.mic || 0;
    if (m > 0.01) { g.globalAlpha = clamp(m * 2); g.fillStyle = PAL.red; rrect(g, SCR.x + 420, SCR.y + 20, 128, 46, 23); g.fill();
      g.fillStyle = '#fff1ec'; g.beginPath(); g.arc(SCR.x + 446, SCR.y + 43, 9, 0, TAU); g.fill(); g.font = '700 30px Mono'; g.fillText('MIC', SCR.x + 464, SCR.y + 44); g.globalAlpha = 1; }
    g.textAlign = 'right'; g.font = '700 42px Mono'; g.fillStyle = PAL.scrHi; g.fillText(clock(v.secs ?? t + 4), SCR.x + SCR.w - 22, SCR.y + 44);
    // the fields
    g.textAlign = 'left';
    g.font = '700 26px Mono'; g.fillStyle = PAL.scrDim; g.fillText('LOCATION', SCR.x + 30, SCR.y + 126);
    if (v.addr > 0) typed(g, '14 MILL RD', SCR.x + 30, SCR.y + 176, 58, PAL.scrHi, v.addr);
    g.font = '700 26px Mono'; g.fillStyle = PAL.scrDim; g.fillText('NOTES', SCR.x + 30, SCR.y + 246);
    let y = SCR.y + 326;
    for (const n of v.notes) {
      y += n.dy || 0;
      const x1 = typed(g, n.s, SCR.x + 30, y, n.size, n.col, n.p);
      if (n.strike > 0) {                                              // struck out by hand
        g.strokeStyle = PAL.scrHi; g.lineWidth = 9; g.lineCap = 'round';
        g.beginPath(); g.moveTo(SCR.x + 22, y + 4); g.lineTo(lerp(SCR.x + 22, x1 + 10, outE(n.strike)), y - 6 + 8 * Math.sin(outE(n.strike) * 3)); g.stroke();
      }
      y += n.size * 1.12;
    }
    if (v.cursor) { const c = Math.floor(t * 2.2) % 2; if (c) { g.fillStyle = PAL.scrHi; g.fillRect(SCR.x + 30, y - 40, 30, 64); } }
    g.restore();
  }
  function monitor(g, t, v) {                                          // reel 63's monitor: a bezel round the screen
    g.fillStyle = '#1a2028'; rrect(g, SCR.x - 26, SCR.y - 26, SCR.w + 52, SCR.h + 70, 18); g.fill();
    g.fillStyle = '#252d37'; rrect(g, SCR.x - 20, SCR.y - 20, SCR.w + 40, SCR.h + 58, 14); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(SCR.x - 20, SCR.y - 20, SCR.w + 40, 3);
    g.fillStyle = '#0b0e12'; g.fillRect(SCR.x - 4, SCR.y - 4, SCR.w + 8, SCR.h + 8);
    screen(g, t, v);
    const gl = g.createLinearGradient(0, SCR.y, 0, SCR.y + SCR.h);
    gl.addColorStop(0, 'rgba(255,255,255,0.06)'); gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,0.05)');
    g.fillStyle = gl; g.fillRect(SCR.x, SCR.y, SCR.w, SCR.h);
    // the screen lights the room a little
    glow(g, SCR.x + SCR.w / 2, SCR.y + SCR.h * 0.6, 760, 'rgba(70,150,150,0.5)', 0.22);
  }
  function key(g, r, label, col, lit, o = {}) {
    const [x, y, w, h] = r, pr = o.press || 0;
    g.fillStyle = '#0a0d11'; rrect(g, x - 6, y - 4, w + 12, h + 14, 16); g.fill();
    const base = lit > 0.02 ? col : '#2b333d';
    g.fillStyle = K.mixHex ? K.mixHex('#2b333d', col, 0.25 + 0.75 * lit) : base; rrect(g, x, y + 6 * pr, w, h, 12); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)'; rrect(g, x + 6, y + 6 + 6 * pr, w - 12, h * 0.32, 8); g.fill();
    glow(g, x + w / 2, y + h / 2, Math.max(w, h) * 0.95, col, 0.55 * lit);
    g.font = `700 ${o.size || 40}px Mono`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = lit > 0.4 ? '#0b0f12' : '#c9d2db'; g.fillText(label, x + w / 2, y + h / 2 + 2 + 6 * pr);
  }
  function panel(g, t, v) {
    const top = SCR.y + SCR.h + 60;
    const dg = g.createLinearGradient(0, top, 0, 1920); dg.addColorStop(0, PAL.desk0); dg.addColorStop(1, PAL.desk1);
    g.fillStyle = dg; g.fillRect(-300, top, 1680, 1920 - top + 400);
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(-300, top, 1680, 3);
    // the phone panel
    g.fillStyle = '#161c24'; rrect(g, 150, 1052, 744, 268, 22); g.fill();
    g.fillStyle = '#1f2731'; rrect(g, 156, 1056, 732, 258, 20); g.fill();
    key(g, KEY.l1, 'LINE 1', PAL.line, v.l1 ?? 1, { size: 44 });
    key(g, KEY.hang, 'HANG UP', PAL.red, v.hang || 0.15, { size: 44 });
    const f2 = v.wait2 ?? 0, f3 = v.wait3 ?? 0;
    key(g, KEY.l2, 'LINE 2', PAL.wait, f2, { size: 30 });
    key(g, KEY.l3, 'LINE 3', PAL.wait, f3, { size: 30 });
    // the ring that drains round the two keys
    if (v.ring > 0) {
      const cx = KEY.hang[0] - 15, cy = KEY.l1[1] + KEY.l1[3] / 2, R = 296;
      g.save(); g.lineCap = 'round';
      g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 10; g.beginPath(); g.ellipse(cx, cy, R, R * 0.55, 0, 0, TAU); g.stroke();
      g.strokeStyle = PAL.scrHi; g.lineWidth = 10; g.globalAlpha = clamp(v.ringA ?? 1);
      g.beginPath(); g.ellipse(cx, cy, R, R * 0.55, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(v.ring)); g.stroke();
      g.restore();
    }
  }
  function room(g) {
    const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, PAL.room0); bg.addColorStop(1, PAL.room1);
    g.fillStyle = bg; g.fillRect(-400, -400, 1880, 2720);
    // the wall's acoustic panels and a second screen's glow at the right edge
    g.fillStyle = 'rgba(255,255,255,0.025)';
    for (let i = 0; i < 6; i++) g.fillRect(-60 + i * 210, 60, 190, 200);
    glow(g, 1120, 520, 420, 'rgba(90,170,190,0.5)', 0.35);
  }
  function consoleSet(g, t, v) {
    room(g); monitor(g, t, v); panel(g, t, v);
    yourHand(g, v.hand, v.handKind || 'flat', t);
  }

  // ================================================================== SET B: her kitchen
  // her, at the counter, three-quarter toward the doorway on the right; the phone at her ear until she lays it down
  const HER = { x: 380, y: 820, R: 104 };
  const DOOR = { x: 610, y: 300, w: 270, h: 980 };
  const SLEEVE = '#355f5a';                                             // her sleeves, a shade under the jacket, so an arm over her body still reads                     // its right edge stays inside 950 at the kitchen's closest push
  function kitchenRoom(g, t, v) {
    // the wall, warm under the lamp, dark at the edges
    g.fillStyle = PAL.wallDark; g.fillRect(-300, -300, 1700, 2600);
    const wl = g.createRadialGradient(360, 380, 40, 360, 520, 900); wl.addColorStop(0, PAL.wallLit); wl.addColorStop(0.55, '#6e4630'); wl.addColorStop(1, PAL.wallDark);
    g.fillStyle = wl; g.fillRect(-300, -300, 1400, 2000);
    // upper cabinets
    g.fillStyle = PAL.cab; g.fillRect(-120, 140, 560, 300);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-120, 410, 560, 30);
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 6; for (const x of [70, 250]) { g.beginPath(); g.moveTo(x, 150); g.lineTo(x, 400); g.stroke(); }
    // the fridge at the left, the pizza menu on its door
    g.fillStyle = '#cfc8bd'; rrect(g, -160, 470, 300, 1000, 18); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(-160, 760, 300, 8);
    g.save(); g.translate(50, 560); g.rotate(-0.05);
    g.fillStyle = '#f2ead8'; g.fillRect(-58, -70, 116, 150); g.fillStyle = '#c4382b'; g.fillRect(-58, -70, 116, 30);
    g.fillStyle = 'rgba(40,30,20,0.5)'; for (let i = 0; i < 6; i++) g.fillRect(-46, -26 + i * 16, 70 + (i % 3) * 10, 5);
    g.fillStyle = '#2a7a4a'; g.beginPath(); g.arc(0, -82, 10, 0, TAU); g.fill();
    g.restore();
    // the doorway on the right: the next room, dark but for a TV we can't see (inside, not the night)
    const D = DOOR;
    g.fillStyle = '#4a2c1d'; g.fillRect(D.x - 26, D.y - 26, D.w + 52, D.h + 26);
    g.fillStyle = '#17110d'; g.fillRect(D.x, D.y, D.w, D.h);
    const fl = 0.55 + 0.25 * N1(t * 3.1) + 0.2 * N2(t * 7.3);           // the TV's flicker
    const tg = g.createLinearGradient(D.x + D.w, 0, D.x, 0); tg.addColorStop(0, `rgba(121,162,255,${0.42 * fl})`); tg.addColorStop(1, 'rgba(121,162,255,0.02)');
    g.fillStyle = tg; g.fillRect(D.x, D.y, D.w, D.h);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(D.x, D.y + D.h - 160, D.w, 160);          // the next room's floor, in shadow
    g.fillStyle = `rgba(150,180,255,${0.12 * fl})`; g.fillRect(D.x + D.w - 90, D.y + 120, 60, 90);   // a picture frame catching the TV
    // the man: the side of his head, his neck and shoulder, dark against the TV light; never his face
    const hold = v.manHold ?? 1, turn = v.manTurn || 0;
    g.save(); g.beginPath(); g.rect(D.x, D.y, D.w, D.h); g.clip();
    const sx = D.x + D.w - 40 - 70 * turn, sy = 600;
    const sil = (dx, col) => {
      g.fillStyle = col;
      g.beginPath(); g.ellipse(sx + dx + 30, sy + 360, 160, 290, -0.06 - 0.1 * turn, 0, TAU); g.fill();       // his back
      g.beginPath(); g.ellipse(sx + dx + 24, sy + 140, 190, 92, -0.08 - 0.08 * turn, 0, TAU); g.fill();       // his shoulders
      g.beginPath(); g.roundRect(sx + dx - 6, sy - 30, 76, 120, 30); g.fill();                              // the neck
      g.beginPath(); g.ellipse(sx + dx + 18 - 10 * turn, sy - 60, 66, 78, -0.15 * turn, 0, TAU); g.fill();   // the back and side of his head
      g.beginPath(); g.ellipse(sx + dx - 40 - 14 * turn, sy - 50, 16, 24, 0, 0, TAU); g.fill();            // an ear
      if (hold < 0.5) { g.beginPath(); g.ellipse(sx + dx - 172 + 10 * turn, sy + 330, 42, 190, 0.08, 0, TAU); g.fill(); }   // the arm at his side, clear of his body, once it's off the frame
    };
    sil(8, `rgba(121,162,255,${0.55 * fl})`);                          // the TV's light along his edge
    sil(0, PAL.man);
    g.restore();
    if (hold > 0.02) {                                                   // his arm out to the frame, the hand round its near edge; it pulls back
      const hx = lerp(sx - 10, D.x + 34, ease(hold)), hy = lerp(sy + 260, 640, ease(hold));
      P.arm(g, [[sx - 120, sy + 110], [lerp(sx - 150, lerp(sx - 150, hx, 0.45), ease(hold)), lerp(sy + 260, sy + 130, ease(hold))], [hx + 8, hy]], { w0: 110, w1: 70, col: PAL.man, skin: PAL.manSkin, hand: { size: 54, kind: 'hold', ang: Math.PI * 0.96 } });
    }
    // the door frame's near edge, over him
    g.fillStyle = '#5a3624'; g.fillRect(D.x - 26, D.y - 26, 26, D.h + 26);
    // the pendant lamp over the counter
    g.strokeStyle = '#1b120d'; g.lineWidth = 4; g.beginPath(); g.moveTo(330, -40); g.lineTo(330, 210); g.stroke();
    g.fillStyle = '#2b1d14'; g.beginPath(); g.moveTo(270, 260); g.lineTo(390, 260); g.lineTo(360, 210); g.lineTo(300, 210); g.closePath(); g.fill();
    glow(g, 330, 270, 420, 'rgba(255,208,142,0.85)', 0.55);
    g.fillStyle = PAL.lamp; g.beginPath(); g.ellipse(330, 262, 50, 10, 0, 0, TAU); g.fill();
  }
  function counter(g, t, v) {
    // the counter in front of her: its top and its face
    g.fillStyle = PAL.counter; g.beginPath(); g.moveTo(-200, 1240); g.lineTo(1280, 1240); g.lineTo(1280, 1300); g.lineTo(-200, 1300); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,240,210,0.35)'; g.fillRect(-200, 1240, 1480, 6);
    g.fillStyle = '#5b3a25'; g.fillRect(-200, 1300, 1480, 700);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-200, 1300, 1480, 24);
    // the cabinet doors under the counter, their handles catching the lamp
    for (let i = 0; i < 6; i++) {
      const x = -150 + i * 230;
      g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 6; g.strokeRect(x, 1350, 206, 520);
      g.fillStyle = 'rgba(255,220,170,0.05)'; g.fillRect(x + 6, 1356, 194, 60);
      g.fillStyle = '#c9b48d'; rrect(g, x + (i % 2 ? 20 : 170), 1440, 14, 90, 6); g.fill();
    }
    // a mug
    g.fillStyle = '#e6dccb'; rrect(g, 610, 1170, 70, 78, 8); g.fill(); g.strokeStyle = '#e6dccb'; g.lineWidth = 10; g.beginPath(); g.arc(682, 1206, 20, -1.2, 1.2); g.stroke();
  }
  // her: the bun at the back of her head (screen left: she faces right), then her head and shoulders, behind the counter
  function herBack(g, t, v) {
    const { x, y, R } = HER, br = Math.sin(t * 1.6) * 3, up = v.phoneUp ?? 1;
    const hx = x + 14, hy = y + br * 0.4 + (1 - up) * 6;
    P.torso(g, { x: x + 10, y: y + R * 1.5, W: R * 3.9, H: 620, yaw: 0.35, coat: PAL.her.top, shirt: PAL.her.shirt, kind: 'coat', breath: br });
    g.fillStyle = PAL.her.hair.col; g.beginPath(); g.arc(hx - R * 0.74, hy - R * 0.52, R * 0.36, 0, TAU); g.fill();       // her bun
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.arc(hx - R * 0.8, hy - R * 0.62, R * 0.14, 0, TAU); g.fill();
    P.head(g, { x: hx, y: hy, R, yaw: 0.42 + (v.look || 0) * 0.1, pitch: 0.06 + (1 - up) * 0.06, skin: PAL.her.skin, hair: PAL.her.hair, lids: Math.max(0.3 - 0.1 * (v.alert || 0), blink(t)), look: [0.85, 0.05], mouth: v.mouth || 0, neck: 1.5, browW: 0.05, lashes: true, lips: '#8e3b3a' });
    if (up < 0.6) {                                                      // her far ear and its hoop, once the phone's down
      g.fillStyle = PAL.her.skin; g.beginPath(); g.ellipse(hx - R * 0.9, hy + R * 0.24, R * 0.11, R * 0.2, 0.1, 0, TAU); g.fill();
      g.fillStyle = 'rgba(90,40,20,0.35)'; g.beginPath(); g.ellipse(hx - R * 0.88, hy + R * 0.25, R * 0.05, R * 0.11, 0.1, 0, TAU); g.fill();
    }
  }
  // her arms over the counter: the near one resting on it, the far one with the phone at her ear or laying it face down
  function herFront(g, t, v) {
    const { x, y, R } = HER, br = Math.sin(t * 1.6) * 3, up = v.phoneUp ?? 1;
    const hx = x + 14, hy = y + br * 0.4 + (1 - up) * 6;
    P.arm(g, [[x + R * 1.65, y + R * 2.15], [x + R * 2.15, y + R * 3.9], [x + R * 1.45, 1236]], { w0: 104, w1: 70, col: SLEEVE, skin: PAL.her.skin, hand: { size: 52, kind: 'flat', ang: Math.PI - 0.12 } });
    const ear = [hx - R * 0.92, hy + R * 0.28], desk = [x - R * 1.25, 1236];
    const ph = [lerp(desk[0], ear[0], up), lerp(desk[1], ear[1], up) - 90 * Math.sin(Math.PI * (1 - up))];
    const rot = lerp(Math.PI / 2 - 0.05, 0.28, up), wrist = [ph[0] - 6 * up - 30 * (1 - up), ph[1] + 70 * up + 8 * (1 - up)];
    const elbow = [lerp(x - R * 2.0, x - R * 2.15, up), lerp(1178, y + R * 3.5, up)];               // above the counter's edge as she lays it down
    P.arm(g, [[x - R * 1.5, y + R * 2.1], elbow, wrist], { w0: 104, w1: 70, col: SLEEVE, skin: PAL.her.skin });
    g.save(); g.translate(ph[0], ph[1]); g.rotate(rot); g.scale(1, lerp(0.5, 1, up));        // the phone
    g.fillStyle = '#15181d'; rrect(g, -28, -64, 56, 128, 12); g.fill();
    g.fillStyle = up > 0.5 ? '#232a33' : '#0e1013'; rrect(g, -23, -58, 46, 116, 9); g.fill();
    g.restore();
    // her hand round the phone: the palm on its lower half, fingers over the far edge, the thumb on the near one
    P.hand(g, wrist, { size: 50, kind: 'hold', ang: Math.atan2(ph[1] - wrist[1], ph[0] - wrist[0]) + 0.2 }, PAL.her.skin);
    if (up < 0.6) { g.strokeStyle = '#e8c46a'; g.lineWidth = 4; g.beginPath(); g.arc(hx - R * 0.9, hy + R * 0.5, 9, 0, TAU); g.stroke(); }   // the hoop
  }
  function herFigure(g, t, v) { herBack(g, t, v); herFront(g, t, v); }
  function kitchenSet(g, t, v) { kitchenRoom(g, t, v); herBack(g, t, v); counter(g, t, v); herFront(g, t, v); }

  // her mouth: opened only by her own words (never under the narrator's)
  function herMouth(t) {
    let m = 0;
    for (const p of ['c04', 'c05', 'c06']) for (const w of WD(p)) {
      if (t > w.t0 - 0.02 && t < w.t1 + 0.04) { const u = (t - w.t0) / Math.max(0.08, w.t1 - w.t0); m = Math.max(m, 0.55 * Math.sin(Math.PI * clamp(u)) * (0.7 + 0.3 * Math.abs(N3(t * 9)))); }
    }
    return m;
  }

  // ================================================================== the line across the town (the twist's one move)
  // a strip of rooftops; the call is an amber line from the call centre's window to her kitchen window
  const LINE = [[160, 1100], [420, 1010], [700, 1040], [980, 960], [1260, 1000], [1540, 930], [1820, 980], [2100, 900], [2380, 960], [2620, 1060]];
  const HERWIN = [2700, 1110, 150, 120];
  function linePt(u) {
    const n = LINE.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
    return [lerp(LINE[i][0], LINE[i + 1][0], k), lerp(LINE[i][1], LINE[i + 1][1], k) + 26 * Math.sin(Math.PI * k)];   // each span sags
  }
  function town(g, t, u) {
    const sg = g.createLinearGradient(0, 300, 0, 1500); sg.addColorStop(0, PAL.sky0); sg.addColorStop(1, '#243655');
    g.fillStyle = sg; g.fillRect(-1000, -1000, 5200, 4000);
    glow(g, 2300, 330, 360, 'rgba(200,215,255,0.6)', 0.35); g.fillStyle = '#e9eefb'; g.beginPath(); g.arc(2300, 330, 46, 0, TAU); g.fill();   // the moon, clear of the title
    // far roofs
    g.fillStyle = '#0d1422';
    for (let i = 0; i < 26; i++) { const x = -200 + i * 130, h = 160 + 90 * Math.abs(N4(i * 0.7)); g.fillRect(x, 1180 - h, 120, h + 900); }
    // near houses, a lit window here and there
    for (let i = 0; i < 12; i++) {
      const x = -100 + i * 260, w = 220, h = 300 + 60 * Math.abs(N1(i * 1.3)), y = 1260 - h;
      g.fillStyle = PAL.house; g.fillRect(x, y, w, h + 800);
      g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + w / 2, y - 110); g.lineTo(x + w + 14, y); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(180,200,240,0.22)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + w / 2, y - 110); g.stroke();
      if (i % 3 !== 1) { g.fillStyle = 'rgba(255,207,122,0.8)'; g.fillRect(x + 40, y + 90, 50, 60); glow(g, x + 65, y + 120, 90, 'rgba(255,200,120,0.6)', 0.35); }
      if (i % 2 === 0) { g.fillStyle = 'rgba(255,207,122,0.55)'; g.fillRect(x + 130, y + 180, 46, 56); }
    }
    // the poles
    g.strokeStyle = '#05080f'; g.lineWidth = 12;
    for (const p of LINE.slice(1, -1)) { g.beginPath(); g.moveTo(p[0], p[1] - 30); g.lineTo(p[0], 1700); g.stroke(); g.beginPath(); g.moveTo(p[0] - 40, p[1] - 10); g.lineTo(p[0] + 40, p[1] - 10); g.stroke(); }
    // her house at the end of the line, its kitchen window lit
    const [wx, wy, ww, wh] = HERWIN;
    g.fillStyle = '#151e2e'; g.fillRect(wx - 160, wy - 220, 460, 1200);
    g.beginPath(); g.moveTo(wx - 180, wy - 220); g.lineTo(wx + 70, wy - 360); g.lineTo(wx + 320, wy - 220); g.closePath(); g.fill();
    g.fillStyle = PAL.lamp; g.fillRect(wx, wy, ww, wh);
    glow(g, wx + ww / 2, wy + wh / 2, 260, 'rgba(255,200,130,0.7)', 0.6);
    g.strokeStyle = '#151e2e'; g.lineWidth = 8; g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.moveTo(wx, wy + wh / 2); g.lineTo(wx + ww, wy + wh / 2); g.stroke();
    // the line itself: drawn up to where the camera rides it, a bright head travelling on it
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(255,181,71,0.25)'; g.lineWidth = 6; g.beginPath();
    for (let k = 0; k <= 200; k++) { const p = linePt(k / 200); if (k) g.lineTo(...p); else g.moveTo(...p); } g.stroke();
    g.strokeStyle = PAL.line; g.lineWidth = 11; g.beginPath();
    for (let k = 0; k <= 200 * u; k++) { const p = linePt(k / 200); if (k) g.lineTo(...p); else g.moveTo(...p); } g.stroke();
    const hp = linePt(u); glow(g, hp[0], hp[1], 120, 'rgba(255,190,90,0.95)', 0.9);
    g.restore();
  }

  // ================================================================== SET C: Mill Road, the car; her porch
  function street(g, t, v) {
    const sg = g.createLinearGradient(0, 300, 0, 1300); sg.addColorStop(0, PAL.sky0); sg.addColorStop(1, '#263a5c');
    g.fillStyle = sg; g.fillRect(-400, -400, 1880, 2720);
    glow(g, 820, 420, 300, 'rgba(200,215,255,0.6)', 0.35); g.fillStyle = '#e9eefb'; g.beginPath(); g.arc(820, 420, 38, 0, TAU); g.fill();
    // houses along the far side; hers, number 14, with its porch light on
    const hs = [[-180, 520], [160, 560], [520, 540], [860, 520]];
    hs.forEach(([x, w], i) => {
      const y = 760, h = 420;
      g.fillStyle = i === 2 ? '#1b2536' : PAL.house; g.fillRect(x, y, w - 30, h);
      g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x + (w - 30) / 2, y - 150); g.lineTo(x + w - 10, y); g.closePath(); g.fill();
      if (i !== 0) { g.fillStyle = i === 2 ? PAL.lamp : 'rgba(255,207,122,0.55)'; g.fillRect(x + 60, y + 120, 90, 80);
        if (i === 2) { g.strokeStyle = '#1b2536'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 105, y + 120); g.lineTo(x + 105, y + 200); g.moveTo(x + 60, y + 160); g.lineTo(x + 150, y + 160); g.stroke(); glow(g, x + 105, y + 160, 140, 'rgba(255,200,130,0.7)', 0.45); } }
    });
    // the phone line on its poles, amber, running to her house (the dive's line)
    g.strokeStyle = '#05080f'; g.lineWidth = 10;
    for (const px of [20, 470, 960]) { g.beginPath(); g.moveTo(px, 600); g.lineTo(px, 1190); g.stroke(); g.beginPath(); g.moveTo(px - 34, 618); g.lineTo(px + 34, 618); g.stroke(); }
    g.strokeStyle = PAL.line; g.lineWidth = 5; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(-200, 640); g.quadraticCurveTo(245, 690, 470, 622); g.quadraticCurveTo(620, 664, 662, 860); g.stroke(); g.globalAlpha = 1;
    g.fillStyle = '#d8d0c0'; g.beginPath(); g.arc(662, 862, 7, 0, TAU); g.fill();                    // where the line meets her wall
    // her door and porch light (house i = 2)
    g.fillStyle = '#3b2a1e'; g.fillRect(820, 980, 90, 200);
    glow(g, 865, 960, 160, 'rgba(255,214,150,0.9)', 0.7);
    g.fillStyle = '#ffe2a8'; g.beginPath(); g.arc(865, 965, 9, 0, TAU); g.fill();
    // the street sign at the corner
    g.fillStyle = '#4c5563'; g.fillRect(126, 900, 8, 420);
    g.fillStyle = '#1f7a4a'; rrect(g, 56, 880, 160, 46, 6); g.fill();
    g.font = '700 30px Mono'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#eef6f0'; g.fillText('MILL RD', 136, 904);
    // the road, a streetlight's pool
    g.fillStyle = '#0d121c'; g.fillRect(-400, 1180, 1880, 900);
    g.fillStyle = '#1b2230'; g.fillRect(-400, 1180, 1880, 14);
    glow(g, 360, 1260, 420, 'rgba(255,174,85,0.55)', 0.5);
    g.strokeStyle = '#2a3340'; g.lineWidth = 10; g.beginPath(); g.moveTo(360, 1190); g.lineTo(360, 700); g.lineTo(420, 690); g.stroke();
    glow(g, 424, 700, 120, 'rgba(255,174,85,0.9)', 0.6);
    // the car
    car(g, v.carX, 1290, v.lights, t);
  }
  function car(g, x, y, lights, t) {
    g.save(); g.translate(x, y);
    // body, side-on, facing right
    g.fillStyle = '#0d0f12'; rrect(g, -250, -70, 500, 96, 26); g.fill();
    g.fillStyle = '#e8eaec'; rrect(g, -90, -70, 200, 92, 10); g.fill();                 // the white door panel
    g.fillStyle = '#0d0f12'; g.beginPath(); g.moveTo(-150, -70); g.lineTo(-90, -140); g.lineTo(120, -140); g.lineTo(190, -70); g.closePath(); g.fill();
    g.fillStyle = '#26364a'; g.beginPath(); g.moveTo(-130, -76); g.lineTo(-84, -130); g.lineTo(20, -130); g.lineTo(20, -76); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(34, -76); g.lineTo(34, -130); g.lineTo(114, -130); g.lineTo(168, -76); g.closePath(); g.fill();
    // the light bar: red and blue, alternating at about 1.5 Hz, then dark
    const ph = Math.floor(t * 3) % 2, L = clamp(lights);
    g.fillStyle = '#1a1d22'; rrect(g, -60, -164, 140, 24, 6); g.fill();
    g.fillStyle = L > 0.02 && ph === 0 ? '#ff3b3b' : '#3a1414'; rrect(g, -56, -160, 64, 16, 4); g.fill();
    g.fillStyle = L > 0.02 && ph === 1 ? '#3b7bff' : '#14203a'; rrect(g, 12, -160, 64, 16, 4); g.fill();
    if (L > 0.02) glow(g, ph === 0 ? -24 : 44, -152, 170, ph === 0 ? 'rgba(255,60,60,0.9)' : 'rgba(60,120,255,0.9)', 0.6 * L);
    // wheels, turning with the distance
    for (const wx of [-150, 150]) {
      g.fillStyle = '#050608'; g.beginPath(); g.arc(wx, 26, 44, 0, TAU); g.fill();
      g.fillStyle = '#5d6570'; g.beginPath(); g.arc(wx, 26, 20, 0, TAU); g.fill();
      g.strokeStyle = '#2b3038'; g.lineWidth = 5; const a = -x / 44;
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(wx, 26); g.lineTo(wx + 18 * Math.cos(a + k * 2.1), 26 + 18 * Math.sin(a + k * 2.1)); g.stroke(); }
    }
    // headlights off on the approach: only a dull lens
    g.fillStyle = '#3a3f47'; rrect(g, 228, -50, 22, 18, 4); g.fill();
    g.restore();
  }
  function porch(g, t, v) {
    g.fillStyle = '#0c111b'; g.fillRect(-400, -400, 1880, 2720);
    // the house front, the door frame, the porch light
    g.fillStyle = '#1b2536'; g.fillRect(-200, 120, 1480, 1300);
    const op = v.door || 0;
    const D = { x: 330, y: 470, w: 380, h: 820 };
    g.fillStyle = '#2a1d14'; g.fillRect(D.x - 30, D.y - 30, D.w + 60, D.h + 30);
    // the light inside, spilling out as the door opens
    const il = g.createLinearGradient(D.x, 0, D.x + D.w, 0); il.addColorStop(0, '#f0b877'); il.addColorStop(1, '#a66d43');
    g.fillStyle = il; g.fillRect(D.x, D.y, D.w, D.h);
    // her, inside, coming to the door: drawn before the door, so the door hides her until it swings open
    const st = v.step || 0;
    { const hx = D.x + D.w * 0.52 + 16 * st, hy = D.y + 250 + 150 * st, R = 60 + 24 * st;
      P.torso(g, { x: hx, y: hy + R * 1.5, W: R * 4.0, H: 620, yaw: -0.1, coat: PAL.her.top, shirt: PAL.her.shirt, kind: 'coat' });
      g.fillStyle = PAL.her.hair.col; g.beginPath(); g.arc(hx + R * 0.62, hy - R * 0.6, R * 0.34, 0, TAU); g.fill();        // her bun (she faces a little left)
      P.head(g, { x: hx, y: hy, R, yaw: -0.15, pitch: 0.05, skin: PAL.her.skin, hair: PAL.her.hair, lids: Math.max(0.2, blink(t)), look: [-0.3, 0.1], mouth: v.mouth || 0, neck: 1.5, browW: 0.05, lashes: true, lips: '#8e3b3a' });
      g.strokeStyle = '#e8c46a'; g.lineWidth = 3; for (const sd of [-1, 1]) { g.beginPath(); g.arc(hx + sd * R * 0.93, hy + R * 0.52, 7, 0, TAU); g.stroke(); } }
    // the door, swinging in (narrower as it opens)
    const dw = D.w * (1 - 0.82 * op);
    g.fillStyle = '#4a3020'; g.fillRect(D.x, D.y, dw, D.h);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(D.x + dw - 8, D.y, 8, D.h);
    g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(D.x + dw - 30, D.y + D.h * 0.52, 9, 0, TAU); g.fill();
    glow(g, D.x + D.w / 2, D.y - 70, 300, 'rgba(255,214,150,0.9)', 0.65);
    g.fillStyle = '#ffe2a8'; g.beginPath(); g.arc(D.x + D.w / 2, D.y - 70, 12, 0, TAU); g.fill();
    // light on the steps
    if (op > 0) { g.save(); g.globalAlpha = 0.5 * op; g.fillStyle = '#f0b877'; g.beginPath(); g.moveTo(D.x, D.y + D.h); g.lineTo(D.x + D.w, D.y + D.h); g.lineTo(D.x + D.w + 220, 1700); g.lineTo(D.x - 220, 1700); g.closePath(); g.fill(); g.restore(); }
    g.fillStyle = '#2a3242'; g.fillRect(-200, D.y + D.h, 1480, 80); g.fillStyle = '#222938'; g.fillRect(-200, D.y + D.h + 80, 1480, 700);
    // two officers in the foreground, backs to us
    officer(g, 170, 1720, 1.6, 0, 1); officer(g, 790, 1760, 1.65, 0, -1);
  }
  function officer(g, x, y, s, side, lit = 1) {                                 // seen from behind: a rounded back in a dark uniform, a collar, short hair, a cap
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = PAL.cop;
    g.beginPath(); g.moveTo(-170, 260); g.quadraticCurveTo(-190, -120, -120, -270); g.quadraticCurveTo(0, -330, 120, -270); g.quadraticCurveTo(190, -120, 170, 260); g.closePath(); g.fill();
    g.fillStyle = '#141b29'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 168, -60, 40, 200, sd * 0.06, 0, TAU); g.fill(); }   // his arms, down his sides
    g.fillStyle = 'rgba(255,230,190,0.05)'; g.beginPath(); g.ellipse(150 * lit, -120, 22, 150, 0.06 * lit, 0, TAU); g.fill();         // the porch light along the nearer arm
    g.fillStyle = '#26324a'; g.beginPath(); g.ellipse(side * 20, -318, 84, 30, 0, 0, TAU); g.fill();                // the collar
    g.fillStyle = PAL.copSkin; g.beginPath(); g.ellipse(side * 20, -350, 44, 30, 0, 0, TAU); g.fill();               // the neck
    for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(side * 20 + sd * 58, -392, 12, 20, 0, 0, TAU); g.fill(); }   // ears
    g.fillStyle = '#17100c'; g.beginPath(); g.ellipse(side * 20, -396, 58, 66, 0, 0, TAU); g.fill();               // the back of the head: short hair
    g.fillStyle = '#0f1522'; g.beginPath(); g.ellipse(side * 20, -446, 78, 44, 0, Math.PI, TAU); g.fill();          // the cap, from behind
    g.fillRect(side * 20 - 80, -450, 160, 18);
    g.restore();
  }


  // ================================================================== the shots
  function camAt(g, t) { const d = K.drift(t, 4, 0.3); return d; }
  function draw(g, t) {
    g.save();
    const dr = camAt(g, t);
    if (t < T.dive0) shotConsoleA(g, t, dr);
    else if (t < T.kitchen + 0.55) shotDive(g, t);
    else if (t < T.cut2) shotKitchenA(g, t, dr);
    else if (t < T.cut3) shotConsoleB(g, t, dr);
    else if (t < T.cut4) shotKitchenB(g, t, dr);
    else if (t < T.cut5) shotConsoleC(g, t, dr);
    else if (t < T.cut6) shotStreet(g, t, dr);
    else if (t < T.cut7) shotPorch(g, t, dr);
    else shotRecord(g, t, dr);
    g.restore();
    overlays(g, t);
  }
  // the words a muted viewer needs, in screen space, each line typed in on its own first word (never ahead of it):
  // the narrator's key words and your lines in white (the narrator speaks for you), hers in amber, his in the TV's blue; quotes for what's said on the call
  const CW = { you: '#f3efe6', her: PAL.line, him: '#8fb0ff' };
  function overlays(g, t) {
    const L = (text, a, b, x, y, size, col, seed) => ({ text, a, b, x, y, size, col, seed });
    const Q = [
      L('"A LARGE, TO', at('c01') - 0.04, en('c01') + 0.3, 540, 1010, 54, CW.her, 3),
      L('FOURTEEN MILL ROAD."', wd('c01', 'fourteen') - 0.04, en('c01') + 0.3, 540, 1068, 54, CW.her, 4),
      L('"THIS LINE IS', wd('n02', 'this') - 0.04, en('n02') + 0.2, 540, 1010, 54, CW.you, 7),
      L('FOR EMERGENCIES."', wd('n02', 'for') - 0.04, en('n02') + 0.2, 540, 1068, 54, CW.you, 8),
      L('"YES."', at('c02') - 0.04, en('c03') + 0.3, 540, 996, 72, CW.her, 9),
      L('"AND EXTRA OLIVES."', at('c03') - 0.04, en('c03') + 0.3, 540, 1068, 56, CW.her, 10),
      L('HANG UP AND FREE THE LINE?', at('n03') - 0.04, en('n03') + 0.5, 540, 1004, 50, CW.you, 11),
      L('OR KEEP HER TALKING?', wd('n03', 'or') - 0.04, en('n03') + 0.5, 540, 1060, 50, CW.you, 13),
      L('SHE SAID YES', wd('n04', 'she') - 0.04, en('n04') + 0.3, 540, 1040, 80, CW.you, 12),
      L('PIZZA IS NOT', wd('n05', 'pizza') - 0.04, T.kitchen + 0.3, 540, 330, 96, CW.you, 66),
      L('A SECRET CODE', wd('n05', 'secret') - 0.04, T.kitchen + 0.3, 540, 430, 96, CW.you, 67),
      L('"WHO ARE YOU', at('m01') - 0.04, en('m01') + 0.3, 742, 352, 54, CW.him, 21),
      L('TALKING TO?"', wd('m01', 'talking') - 0.04, en('m01') + 0.3, 742, 409, 54, CW.him, 22),
      L('"THE PIZZA PLACE."', at('c04') - 0.04, en('c04') + 0.35, 300, 540, 58, CW.her, 33),
      L('"CAN YOU PUT THE PHONE DOWN,', wd('n08', 'can') - 0.04, en('n08') + 0.25, 540, 1000, 50, CW.you, 38),
      L('WITHOUT HANGING UP?"', wd('n08', 'without') - 0.04, en('n08') + 0.25, 540, 1054, 50, CW.you, 39),
      L('"YES. THANKS. BYE."', at('c05') - 0.04, en('c05') + 0.4, 300, 540, 58, CW.her, 40),
      L('"WHO\'S THAT?"', at('m02') - 0.04, en('m02') + 0.05, 520, 780, 60, CW.him, 41),
      L('"THAT\'S THE PIZZA."', at('c06') - 0.04, en('c06') + 0.55, 540, 340, 66, CW.her, 44),
    ];
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (const q of Q) { const kin = lin(t, q.a, q.a + 0.3), kout = 1 - lin(t, q.b, q.b + 0.25); if (kin > 0 && kout > 0) lettered(g, q.text, q.x, q.y, q.size, q.seed, q.col, kin * 1.4, 'center', kout); }
    g.restore();
  }

  // A1: frame 0 to the pick and back to the notes
  function shotConsoleA(g, t, dr) {
    const push = ramp(t, 0, 2.6) * 0.06;
    const toKeys = ramp(t, T.pick, T.pick + 0.9) * (1 - ramp(t, T.back, T.back + 0.7));
    const s = 1.04 + push + 0.02 * toKeys, oy = lerp(640, 820, toKeys);
    K.cam(g, { s, ox: 540, oy, x: dr.x + lerp(0, -20, toKeys), y: dr.y + lerp(0, 40, toKeys) });      // the whole screen, the keys and your hand inside the safe lines
    const flash = (k) => (t > T.pick - 0.2 ? 0.25 + 0.75 * (0.5 + 0.5 * Math.sin((t - T.pick) * TAU * 1.2 + k)) : 0);
    const v = {
      lineOn: 1, secs: 3 + t, addr: lin(t, T.addr, T.addrE),
      notes: notesAt(t), cursor: t > T.prank + 0.5 && t < T.pick,
      mic: ramp(t, T.mic1[0], T.mic1[0] + 0.12) * (1 - ramp(t, T.mic1[1], T.mic1[1] + 0.2)),
      l1: 1, hang: 0.15, wait2: flash(0), wait3: flash(1.7),
      ring: t > T.ring0 - 0.6 ? 1 - lin(t, T.ring0, T.ring1) : 0, ringA: ramp(t, T.ring0 - 0.6, T.ring0 - 0.3) * (1 - ramp(t, T.ring1, T.ring1 + 0.15)),
      hand: keys(t, [[T.pick - 0.1, HAND.rest], [T.pick + 0.75, HAND.hover], [T.back, HAND.hover], [T.back + 0.8, HAND.rest]]),
      handKind: t > T.pick && t < T.back + 0.4 ? 'point' : 'flat',
    };
    consoleSet(g, t, v);
  }

  // the dive: your console → the line light → over the town on the line → in through her kitchen window
  function shotDive(g, t) {
    const a = T.dive0, b = T.kitchen, d = b - a;
    const u1 = lin(t, a, a + 0.5);                                          // into the line light
    if (t < a + 0.5) {
      const s = 1.36 + 2.8 * inE(u1);
      K.cam(g, { s, ox: KEY.l1[0] + KEY.l1[2] / 2, oy: KEY.l1[1] + KEY.l1[3] / 2, x: 540 - (KEY.l1[0] + KEY.l1[2] / 2), y: 960 - (KEY.l1[1] + KEY.l1[3] / 2) });
      consoleSet(g, t, { lineOn: 1, secs: 3 + t, addr: 1, notes: notesAt(t), l1: 1, hang: 0.15, wait2: 0.6, wait3: 0.6, hand: HAND.rest });
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,181,71,${0.85 * inE(u1)})`; g.fillRect(0, 0, 1080, 1920);
      return;
    }
    const u = ease(lin(t, a + 0.5, b - 0.05));                              // along the line
    const p = linePt(u);
    const zin = ramp(t, b - 0.95, b + 0.5);                                 // and in through the window
    const W = HERWIN, wc = [W[0] + W[2] / 2, W[1] + W[3] / 2];
    const zp = outE(zin), cx = lerp(p[0], wc[0], zp), cy = lerp(p[1] + 60, wc[1], zp), s = lerp(1.15, 9, inE(zin));
    K.cam(g, { s, ox: cx, oy: cy, x: 540 - cx, y: 960 - cy });
    town(g, t, u);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (t < a + 0.65) { g.fillStyle = `rgba(255,181,71,${0.85 * (1 - lin(t, a + 0.5, a + 0.65))})`; g.fillRect(0, 0, 1080, 1920); }
    // the kitchen comes up through the window's light
    const kf = lin(t, b + 0.05, b + 0.5);
    if (kf > 0) { g.save(); g.globalAlpha = kf; kitchenFrame(g, t, 1.25 - 0.25 * kf); g.restore(); }
  }
  function codeTitle() {}                                              // the code's words are in the overlays now

  function kitchenFrame(g, t, s, v = {}) {
    const dr = K.drift(t, 4, 0.3);
    K.cam(g, { s, ox: 520, oy: 860, x: dr.x, y: dr.y });
    kitchenSet(g, t, { manHold: 1, mouth: herMouth(t), ...v });
  }

  // B1: her kitchen: the man asks, she answers him; the costs
  function shotKitchenA(g, t, dr) {
    const push = ramp(t, T.kitchen + 0.5, T.cut2) * 0.08;
    const hold = 1 - ramp(t, T.keep, T.keep + 0.6), turn = ramp(t, T.keep + 0.2, T.keep + 1.4);
    kitchenFrame(g, t, 1.0 + push, { manHold: hold, manTurn: turn, look: ramp(t, T.m01, T.m01 + 0.4) * (1 - ramp(t, T.c04 + 0.6, T.c04 + 1.2)), alert: turn });
    codeTitle(g, t);
  }

  // A2: your console: off HANG UP, onto her line; the other lines taken at the next desk; you speak to her
  function shotConsoleB(g, t, dr) {
    const s = 1.12, oy = 856;
    K.cam(g, { s, ox: 540, oy, x: dr.x, y: dr.y + 33 });                     // the MIC chip below 269, your hand above 1536
    const flash = (k) => 0.25 + 0.75 * (0.5 + 0.5 * Math.sin((t - T.pick) * TAU * 1.2 + k));
    const steady = ramp(t, T.steady, T.steady + 0.5);
    const v = {
      lineOn: 1, secs: 3 + t, addr: 1, notes: notesAt(t),
      mic: ramp(t, T.mic2[0], T.mic2[0] + 0.12) * (1 - ramp(t, T.mic2[1], T.mic2[1] + 0.2)),
      l1: 1, hang: 0.15, wait2: lerp(flash(0), 0.35, steady), wait3: lerp(flash(1.7), 0.35, steady),
      hand: keys(t, [[T.cut2, HAND.hover], [T.right, HAND.hover], [T.right + 0.8, HAND.onLine1]]), handKind: 'point',
    };
    consoleSet(g, t, v);
  }

  // B2: she lays the phone face down, still connected
  function shotKitchenB(g, t, dr) {
    const down = ramp(t, T.down0, T.down0 + 0.9);
    kitchenFrame(g, t, 1.12, { manHold: 0, manTurn: 1, phoneUp: 1 - down, alert: 1 });
  }

  // A3: your screen, the line open: you listen, and type what you hear
  function shotConsoleC(g, t, dr) {
    const s = 1.12;
    K.cam(g, { s, ox: 540, oy: 856, x: dr.x, y: dr.y + 33 });
    consoleSet(g, t, { lineOn: 1, open: lin(t, T.cut4 + 0.1, T.cut4 + 0.4), secs: 3 + t + 70 * ramp(t, T.cut4, T.cut5), addr: 1, notes: notesAt(t), l1: 1, hang: 0.15, wait2: 0.35, wait3: 0.35, hand: HAND.onLine1, handKind: 'point' });
  }

  // C1: Mill Road: the car comes round the corner, its lights go dark, it rolls in silent
  function shotStreet(g, t, dr) {
    K.cam(g, { s: 1.05, ox: 483, oy: 960, x: 5 + dr.x * 0.5, y: dr.y * 0.5 });                       // the MILL RD sign to her door, inside 80..950
    const u = lin(t, T.cut5, T.cut6 - 0.1);
    const carX = lerp(-420, 480, outE(u));                             // its nose stops inside 950
    street(g, t, { carX, lights: 1 - ramp(t, T.dark, T.dark + 0.25) });
    const k = lin(t, T.siren, T.siren + 0.5);
    if (k > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); lettered(g, 'NO SIREN', 540, 420, 110, 31, CW.you, k * 1.4, 'center'); g.restore(); }
  }

  // C2: her porch: the knock (heard through her phone), "Who's that?", "That's the pizza.", she steps out to the officers
  function shotPorch(g, t, dr) {
    K.cam(g, { s: 1.0, x: dr.x, y: dr.y });
    const door = ramp(t, T.door, T.door + 0.7), step = ramp(t, T.door + 0.5, T.door + 1.4);
    let m = 0; for (const w of WD('c06')) if (t > w.t0 - 0.02 && t < w.t1 + 0.04) m = Math.max(m, 0.5 * Math.sin(Math.PI * clamp((t - w.t0) / Math.max(0.08, w.t1 - w.t0))));
    porch(g, t, { door, step, mouth: door > 0.2 ? m : 0, inside: lin(t, T.door + 0.9, T.door + 2.2) });
  }

  // A4: the record: it reads like a pizza order; the timer stops; her line goes dark
  function shotRecord(g, t, dr) {
    K.cam(g, { s: 1.12, ox: 540, oy: 856, x: dr.x, y: dr.y + 33 });
    const dark = T.end - 0.8, secs = 3 + T.cut5 + 70 + 260 + (Math.min(t, dark) - T.cut7);   // minutes after the open line; it stops as her line goes dark
    const rec = [
      { s: '1 LARGE', p: 1, col: PAL.scrHi, size: 72 },
      { s: 'EXTRA OLIVES', p: 1, col: PAL.scrHi, size: 72 },
      { s: 'UNIT 12 ON SCENE', p: lin(t, T.cut7 + 0.15, T.cut7 + 0.55), col: PAL.green, size: 56, dy: -12 },
      { s: '1 IN CUSTODY', p: lin(t, T.cut7 + 0.55, T.cut7 + 0.9), col: PAL.green, size: 56, dy: -16 },
    ];
    consoleSet(g, t, { lineOn: 1 - ramp(t, dark, dark + 0.3), secs, addr: 1, notes: rec, l1: 1 - ramp(t, dark, dark + 0.3), hang: 0.15, wait2: 0.35, wait3: 0.35, hand: HAND.onLine1, handKind: 'point' });
  }

  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); times(); },
    run(t, b, S) { const g = S.g; K.clear(g); g.save(); draw(g, t); g.restore(); },
  });

  // every reel ends with the Root Cause end card ('end' → 'done', 3.0 s, engine/endcard)
  U.endcard();
  U.grain(0.05);
  C.start();
})();
