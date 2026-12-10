// Reel 63 The Screener: the picture. Every frame is a pure function of t: no timers, no Math.random, nothing mutated in run().
// Sets: A, your desk (the hall, the X-ray monitor, the console, your hand); S, the supervisor; C, the tester across the desk,
// with two inserts (his notebook, the coffee on the log). Every time comes from the placed words (film/words.js).
(() => {
  const { scene, canvas, clamp, lerp } = C;
  const K = window.KIT, U = window.UI, X = window.XR, P = window.PP;
  C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn', '700 semi-condensed 46px Bahn', '400 30px Bahn', '400 30px Mono', '700 30px Mono'];
  const TAU = Math.PI * 2;
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10));     // minimum jerk
  const ramp = (t, a, b) => ease(clamp((t - a) / (b - a)));
  const lin = (t, a, b) => clamp((t - a) / (b - a));
  const outE = (x) => 1 - Math.pow(1 - clamp(x), 3);
  // poses held between keys, minimum jerk from one to the next: K = [[t, [v...]], ...]
  function keys(t, KS) {
    if (t <= KS[0][0]) return KS[0][1].slice();
    for (let i = 1; i < KS.length; i++) if (t < KS[i][0]) { const u = ease((t - KS[i - 1][0]) / (KS[i][0] - KS[i - 1][0])); return KS[i - 1][1].map((v, j) => lerp(v, KS[i][1][j], u)); }
    return KS[KS.length - 1][1].slice();
  }

  // ------------------------------------------------------------------ the clock, from the placed words
  const WD = (p) => K.words(p);
  const at = (p) => WD(p)[0].t0;
  const en = (p) => { const w = WD(p); return w[w.length - 1].t1; };
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
  function wd(p, word, k = 0, end = false) { let n = 0; for (const w of WD(p)) if (norm(w.w).startsWith(word) && n++ === k) return end ? w.t1 : w.t0; throw new Error(`no "${word}" in ${p}`); }
  const T = {};
  function times() {
    T.slam = 0.12;
    T.zoom0 = en('n01c') + 0.02; T.zoom1 = T.zoom0 + 0.85;
    T.tag = wd('n01b', 'hairdryer') + 0.08;
    T.go = wd('n01b', 'go') - 0.08;
    T.cutS = en('n01b') + 0.12; T.groan = T.cutS + 0.1;
    T.cutA = at('n02') - 0.22;
    T.six = at('n03') - 0.3;
    T.q = wd('n03', 'did');
    T.recall = at('n04a') - 0.3;
    T.rew0 = at('n04a') - 0.05; T.rew1 = at('n04c') - 0.02;
    T.lift = wd('n04c', 'bag') - 0.15;
    T.ring = wd('n04c', 'stopped') - 0.05;
    T.back = at('n05') - 0.05;
    T.dots0 = wd('n05', 'shape') - 0.1; T.dots1 = wd('n05', 'stopped');
    T.sos = wd('n05', 'sense') + 0.12; T.pulse = wd('n05', 'searching') + 0.05;
    T.cutC = en('n05') + 0.42; T.down = at('t01') - 0.32; T.badge = at('t01') + 0.12;
    T.cutN = at('n07') - 0.12; T.cutBag = wd('n07', 'and') - 0.15; T.bagIn = en('n07');
    T.cutEnd = at('n08a') - 0.32; T.white = at('n08a') + 0.12; T.red = at('n08c') - 0.06;
    T.end = C.bt('end');
  }

  // ------------------------------------------------------------------ set A: your desk (world px = screen px at s = 1)
  const SCR = { x: 112, y: 632, w: 816, h: 478, bar: 44 };             // the X-ray screen inside the monitor
  SCR.cx = SCR.x + SCR.w / 2; SCR.cy = SCR.y + SCR.bar + (SCR.h - SCR.bar) / 2;
  const BTN = { go: [330, 1352, 50], stop: [560, 1334, 78], recall: [808, 1356] };
  const D = 900;                                                       // bags on the belt, this far apart (image px)

  const LAY = {};
  function layer(draw, w, h, sc) {
    const c = document.createElement('canvas'); c.width = Math.ceil(w * sc); c.height = Math.ceil(h * sc);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.setTransform(sc, 0, 0, sc, (w / 2) * sc, (h / 2) * sc); g.globalCompositeOperation = 'multiply'; draw(g);
    return { c, w, h, sc };
  }
  function buildLayers() {
    if (LAY.base) return;
    const w = X.MAIN.w + 120, h = X.MAIN.h + 160;
    LAY.base = layer(X.mainBase, w, h, 3);
    LAY.dryer = layer(X.mainDryer, w, h, 3);
    LAY.night = X.NIGHT.map((b) => layer(b.draw, 820, 470, 1.5));
  }
  const putL = (g, L, x, y) => g.drawImage(L.c, x - L.w / 2, y - L.h / 2, L.w, L.h);
  const NBAG = () => X.NIGHT.length;
  // where an image point lands on the screen for a view
  const onScr = (v, ix, iy) => [SCR.cx + (ix - v.fx) * v.zoom, SCR.cy + (iy - v.fy) * v.zoom];

  // the belt's position (image px under the screen's centre), the screen's clock, the zoom: all from t
  function beltAt(t) {
    const N = NBAG(), endP = N * D + 860;
    if (t < T.go) return -26 * (1 - ease(clamp(t / 0.45)));                           // the belt jolts to a stop under the slam
    if (t < T.cutA) return D * 0.55 * Math.pow(clamp((t - T.go) / 1.1), 2) * 1.1;   // it starts again; the bag slides off
    if (t < T.six) return lerp(D - 350, endP, (t - T.cutA) / (T.six - T.cutA));   // the four hours: one bag after another, the same speed throughout
    if (t < T.rew0) return endP;
    if (t < T.rew1) return endP * (1 - outE(clamp((t - T.rew0) / (T.rew1 - T.rew0)) * 1.0));    // the night runs back, braking on the first bag
    return 0;
  }
  const MIN0 = 2 * 60 + 4, MIN1 = 6 * 60;
  function minutesAt(t) {
    if (t < T.cutA) return MIN0;
    if (t < T.six) return lerp(MIN0 + 2, MIN1, ease(clamp((t - T.cutA) / (T.six - T.cutA)) * 0.98 + 0.01));
    if (t < T.rew0) return MIN1;
    if (t < T.rew1) return lerp(MIN1, MIN0, outE((t - T.rew0) / (T.rew1 - T.rew0)));
    return MIN0;
  }
  const hhmm = (m) => { const h = Math.floor(m / 60), mm = Math.floor(m % 60); return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; };
  const dawnAt = (t) => (t < T.cutA ? 0 : t < T.six ? ease((t - T.cutA) / (T.six - T.cutA)) : t < T.rew0 ? 1 : t < T.rew1 ? 1 - outE((t - T.rew0) / (T.rew1 - T.rew0)) : 0);

  function screen(g, t, v) {
    g.save();
    g.beginPath(); g.rect(SCR.x, SCR.y, SCR.w, SCR.h); g.clip();
    g.fillStyle = '#f4f5f0'; g.fillRect(SCR.x, SCR.y, SCR.w, SCR.h);
    g.save();
    g.translate(SCR.cx, SCR.cy); g.scale(v.zoom, v.zoom); g.translate(-v.fx, -v.fy);
    g.globalCompositeOperation = 'multiply';
    if (v.blur) g.filter = `blur(${v.blur}px)`;
    const p = v.belt || 0;
    for (let i = 0; i <= NBAG(); i++) {
      const x = i * D - p;
      if (x < -1400 || x > 1400) continue;
      if (i === 0) { putL(g, LAY.base, x, 0); if ((v.lift ?? 0) < 1) putL(g, LAY.dryer, x, -(v.lift ?? 0) * 640); }
      else putL(g, LAY.night[i - 1], x, 0);
    }
    g.filter = 'none';
    g.restore();
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(0,0,0,0.03)';
    for (let y = SCR.y; y < SCR.y + SCR.h; y += 4) g.fillRect(SCR.x, y, SCR.w, 1);
    g.globalCompositeOperation = 'source-over';
    if (v.over) v.over(g);
    // the UI bar
    g.fillStyle = '#1b222b'; g.fillRect(SCR.x, SCR.y, SCR.w, SCR.bar);
    g.font = '700 26px Mono'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#9fb0c2';
    g.fillText('LANE 3', SCR.x + 16, SCR.y + SCR.bar / 2 + 1);
    if (v.clear > 0) {
      g.globalAlpha = clamp(v.clear * 3); g.fillStyle = '#3ee08f'; g.beginPath(); g.roundRect(SCR.x + 560, SCR.y + 5, 124, 34, 17); g.fill();
      g.fillStyle = '#04150b'; g.font = '800 26px Mono'; g.textAlign = 'center'; g.fillText('CLEAR', SCR.x + 622, SCR.y + SCR.bar / 2 + 1); g.globalAlpha = 1;
    }
    if (v.eyes > 0) { g.globalAlpha = clamp(v.eyes * 4); g.fillStyle = '#ffd640'; g.font = '700 26px Mono'; g.textAlign = 'left'; g.fillText('◉ YOUR EYES', SCR.x + 384, SCR.y + SCR.bar / 2 + 1); g.globalAlpha = 1; }
    if (v.rew > 0) { g.globalAlpha = clamp(v.rew * 4); g.fillStyle = '#ffb21f'; g.font = '700 26px Mono'; g.textAlign = 'left'; g.fillText('◀◀ RECALL', SCR.x + 384, SCR.y + SCR.bar / 2 + 1); g.globalAlpha = 1; }
    g.textAlign = 'right'; g.fillStyle = '#e7edf3'; g.font = '700 26px Mono'; g.fillText(v.clock || '02:04', SCR.x + SCR.w - 16, SCR.y + SCR.bar / 2 + 1);
    g.restore();
  }

  function monitor(g, t, v) {
    g.fillStyle = '#20262e'; g.beginPath(); g.roundRect(SCR.x - 24, SCR.y - 24, SCR.w + 48, SCR.h + 52, 18); g.fill();
    g.fillStyle = '#2b323b'; g.beginPath(); g.roundRect(SCR.x - 18, SCR.y - 18, SCR.w + 36, SCR.h + 40, 14); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(SCR.x - 18, SCR.y - 18, SCR.w + 36, 3);
    g.fillStyle = '#0c0f13'; g.fillRect(SCR.x - 4, SCR.y - 4, SCR.w + 8, SCR.h + 8);
    screen(g, t, v);
    const gl = g.createLinearGradient(0, SCR.y, 0, SCR.y + SCR.h);
    gl.addColorStop(0, 'rgba(255,255,255,0.06)'); gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,0.05)');
    g.fillStyle = gl; g.fillRect(SCR.x, SCR.y, SCR.w, SCR.h);
  }

  // the note taped to the monitor: hand-lettered, each letter a little off
  function note(g) {
    g.save(); g.translate(300, 646); g.rotate(-0.035);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(-184, -50, 372, 112, 4); g.fill();
    g.fillStyle = '#f3e7a2'; g.beginPath(); g.roundRect(-188, -56, 372, 110, 3); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.save(); g.rotate(0.3); g.fillRect(-210, -40, 64, 22); g.restore(); g.save(); g.rotate(-0.25); g.fillRect(150, -10, 64, 22); g.restore();
    lettered(g, 'STOP THE BELT', -168, -24, 46, 11);
    lettered(g, 'IF YOU SEE A GUN', -168, 26, 46, 23, [11, 15]);
    g.restore();
  }
  function lettered(g, text, x, y, size, seed, red = [], col = '#1d2a4a', prog = 1) {
    const r = C.mulberry32(seed);
    g.font = `700 ${size}px Bahn`; g.textBaseline = 'middle';
    let cx = x; const n = text.length;
    [...text].forEach((ch, i) => {
      const w = g.measureText(ch).width * 0.86, jy = (r() - 0.5) * 3, jr = (r() - 0.5) * 0.09;
      if (i < prog * n) {
        g.save(); g.translate(cx + w / 2, y + jy); g.rotate(jr);
        g.fillStyle = red.length && i >= red[0] && i <= red[1] ? '#c5281c' : col;
        g.textAlign = 'center'; g.fillText(ch, 0, 0); g.restore();
      }
      cx += w + (ch === ' ' ? 2 : 1);
    });
    return cx;
  }

  function lamp(g, x, y, col, on) {
    g.fillStyle = '#0d1014'; g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill();
    g.globalAlpha = 0.22 + 0.78 * on; g.fillStyle = col; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill();
    if (on > 0.01) { g.globalAlpha = 0.3 * on; g.beginPath(); g.arc(x, y, 24, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  }
  function cup(g, x, y, s = 1, tilt = 0, lid = true) {               // a paper cup, a brown sleeve round it
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
    g.fillStyle = '#f1efe9'; g.beginPath(); g.moveTo(-30, -44); g.lineTo(30, -44); g.lineTo(23, 44); g.lineTo(-23, 44); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.moveTo(8, -44); g.lineTo(30, -44); g.lineTo(23, 44); g.lineTo(6, 44); g.closePath(); g.fill();
    g.fillStyle = '#9b6a3f'; g.beginPath(); g.moveTo(-27.5, -14); g.lineTo(27.5, -14); g.lineTo(25.5, 18); g.lineTo(-25.5, 18); g.closePath(); g.fill();
    if (lid) { g.fillStyle = '#e2ddd3'; g.beginPath(); g.roundRect(-33, -52, 66, 11, 5); g.fill(); }
    g.restore();
  }

  function consoleDesk(g, t, v) {
    const top = SCR.y + SCR.h + 40;
    const dg = g.createLinearGradient(0, top, 0, 1920);
    dg.addColorStop(0, '#2c343e'); dg.addColorStop(0.4, '#232a33'); dg.addColorStop(1, '#151a20');
    g.fillStyle = dg; g.fillRect(-200, top, 1480, 1920 - top + 200);
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(-200, top, 1480, 3);
    // the supervisor's cups at the desk's back right, more as the night goes
    const n = v.cups ?? 1;
    for (let i = 0; i < 6; i++) {                                     // each new cup is set down: it drops in and settles
      const pc = clamp((n - i) * 4); if (pc <= 0) continue;
      g.save(); g.globalAlpha = clamp(pc * 2); cup(g, 908 - i * 50, 1206 - (i % 2) * 3 - 22 * (1 - ease(pc)), 0.72, (i % 2 ? 0.04 : -0.03), n - i < 1.25); g.restore();
    }
    // the panel
    g.fillStyle = '#1b2129'; g.beginPath(); g.roundRect(170, 1240, 760, 226, 22); g.fill();
    g.fillStyle = '#262e38'; g.beginPath(); g.roundRect(176, 1244, 748, 216, 20); g.fill();
    // GO: the green arrow
    const [gx, gy, gr] = BTN.go, gp = v.goDown || 0;
    g.fillStyle = '#0f1a14'; g.beginPath(); g.arc(gx, gy + 8, gr + 8, 0, TAU); g.fill();
    g.fillStyle = '#1e7a4a'; g.beginPath(); g.arc(gx, gy + 6 * gp, gr, 0, TAU); g.fill();
    g.fillStyle = '#34c27a'; g.beginPath(); g.arc(gx, gy - 4 + 6 * gp, gr - 6, 0, TAU); g.fill();
    g.fillStyle = '#eafff3'; g.beginPath(); g.moveTo(gx - 14, gy - 26 + 6 * gp); g.lineTo(gx + 22, gy - 4 + 6 * gp); g.lineTo(gx - 14, gy + 18 + 6 * gp); g.closePath(); g.fill();
    // STOP: a red mushroom on a yellow plate
    const [sx, sy, sr] = BTN.stop, sp = v.stopDown || 0;
    g.fillStyle = '#1a1406'; g.beginPath(); g.roundRect(sx - sr - 26, sy - sr - 70, 2 * sr + 52, 2 * sr + 104, 18); g.fill();
    g.fillStyle = '#e8b81e'; g.beginPath(); g.roundRect(sx - sr - 22, sy - sr - 74, 2 * sr + 44, 2 * sr + 96, 16); g.fill();
    g.font = '700 condensed 50px Bahn'; g.fillStyle = '#16110a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', sx, sy - sr - 34);
    g.fillStyle = '#7d1610'; g.beginPath(); g.ellipse(sx, sy + 16, sr + 4, sr * 0.96, 0, 0, TAU); g.fill();
    const capY = sy + 12 * sp, sq = 1 + 0.05 * sp;
    const cg = g.createRadialGradient(sx - sr * 0.35, capY - sr * 0.4, 4, sx, capY, sr);
    cg.addColorStop(0, '#ff7464'); cg.addColorStop(0.45, '#e2301f'); cg.addColorStop(1, '#a51b11');
    g.fillStyle = cg; g.beginPath(); g.ellipse(sx, capY, sr * sq, sr * 0.92 / sq, 0, 0, TAU); g.fill();
    g.font = '700 condensed 44px Bahn'; g.fillStyle = '#fff4ef'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', sx, capY + 2);
    // RECALL
    const [rx, ry] = BTN.recall, rp = v.recallDown || 0;
    g.fillStyle = '#12161b'; g.beginPath(); g.roundRect(rx - 78, ry - 36, 156, 80, 12); g.fill();
    g.fillStyle = v.recallLit ? '#6b5a2e' : '#4a5462'; g.beginPath(); g.roundRect(rx - 74, ry - 40 + 6 * rp, 148, 72, 10); g.fill();
    g.font = '700 26px Mono'; g.fillStyle = v.recallLit ? '#ffd37a' : '#cfd6de'; g.fillText('RECALL', rx, ry - 4 + 6 * rp);
    // the belt lamps: green while it runs, amber when it's stopped
    const am = v.amber ?? 0;
    lamp(g, 220, 1282, '#36c27a', 1 - am); lamp(g, 252, 1282, '#ffae1a', am);
    // the shift log, slid in at six, a pen on it
  }


  // ------------------------------------------------------------------ the hall behind the monitor: the clock, the window, the queue, the bench
  const SKIN = { sup: '#99634a', tester: '#b88660', you: '#8e5b3e', a: '#6e4430', b: '#c99a77', c: '#a66e4c', d: '#d2a582', e: '#7d5038', f: '#b37b55', thief: '#a87452' };
  const TESTER = { skin: SKIN.tester, hair: { col: '#1c1714', style: 'neat', grey: 0.22, part: 1 }, top: '#a8835a', shirt: '#dbe6ef', kind: 'coat', book: '#2f4f6f' };
  // the night's people: they come and go through the four hours; the tester is one of the first six, then on the bench
  const CROWD = [
    { skin: SKIN.a, hair: { col: '#161210', style: 'short' }, top: '#7d2f36', kind: 'hoodie' },
    { skin: SKIN.b, hair: { col: '#5b3b26', style: 'short', part: 1 }, top: '#3c6e8f', kind: 'tee' },
    TESTER,
    { skin: SKIN.c, hair: { col: '#231a14', style: 'short' }, top: '#5a5f68', kind: 'tee' },
    { skin: SKIN.d, hair: { col: '#8a8580', style: 'neat' }, top: '#6b4f7a', kind: 'coat', shirt: '#e6e2da' },
    { skin: SKIN.e, hair: { col: '#120e0c', style: 'short' }, top: '#2f5d50', kind: 'hoodie' },
    { skin: SKIN.f, hair: { col: '#2b1f18', style: 'neat', part: 1 }, top: '#8b6d3b', kind: 'tee' },
    { skin: SKIN.d, hair: { col: '#3a2a1e', style: 'short' }, top: '#40506a', kind: 'coat', shirt: '#d8dde4' },
    { skin: SKIN.a, hair: { col: '#0f0c0a', style: 'neat' }, top: '#a34d3a', kind: 'tee' },
    { skin: SKIN.c, hair: { col: '#4a3628', style: 'short', part: 1 }, top: '#55606e', kind: 'hoodie' },
  ];
  const THIEF = { skin: SKIN.thief, hair: { col: '#7a1f2b', style: 'cap' }, top: '#4c5560', kind: 'tee', mole: true };
  const SLOTS = [[268, 452, 1.12], [372, 432, 1.0], [462, 420, 0.92], [540, 408, 0.84], [606, 400, 0.78], [664, 394, 0.72]];   // x, the head's y, scale
  // who stands in slot i at time t (people change through the four hours; at six only two are left)
  // how far through the night the hall is: 0 at 02:04, 1 at six; on RECALL it runs back to 0 with the screen
  function lapAt(t) {
    if (t < T.cutA) return -1;
    if (t < T.six) return (t - T.cutA) / (T.six - T.cutA);
    if (t < T.rew0) return 1;
    if (t < T.rew1) return 1 - outE((t - T.rew0) / (T.rew1 - T.rew0));
    return -1;
  }
  function queueAt(t) {
    const out = [], lap = lapAt(t);
    SLOTS.forEach((sl, i) => {
      let who = i, alpha = 1;
      let phone = false;
      if (lap >= 0) {
        const step = Math.min(lap, 0.93) * 7 + i * 0.37 * Math.min(1, lap * 10), k = Math.floor(step), fr = step - k;
        if (k > 0) { who = (i + k * 3) % CROWD.length; if (who === 2) who = 7; alpha = fr < 0.12 ? fr / 0.12 : 1; }   // the tester has gone to the bench
        else if (i === 2) alpha = 1 - clamp(lap * 15);                                                                  // (he leaves the queue as he appears on the bench)
        const left = lerp(6, 2, clamp(lap / 0.93));                                                                   // thinning out toward six
        alpha *= clamp(left - i);
        if (lap > 0.93 && i < 2) { const u = clamp((lap - 0.93) / 0.03); who = u > 0.5 ? [8, 9][i] : who; alpha = Math.abs(u - 0.5) * 2; phone = u > 0.5; }   // the last two of the night, on their phones
      }
      out.push({ ...CROWD[who], sl, alpha, i, phone });
    });
    return out;
  }
  function personBust(g, q, t, o = {}) {                               // a queue member from the chest up
    const [x0, hy, sc] = q.sl, R = 30 * sc, x = x0 + (o.sway || 0);
    const up = (o.up || 0) * (o.phone ? 0.3 : 1), slump = o.slump || 0, yawn = o.yawn || 0;
    g.save(); g.globalAlpha = q.alpha ?? 1;
    if (o.blur) g.filter = `blur(${o.blur}px)`;
    P.torso(g, { x, y: hy + R * 1.55 + slump * R * 0.2, W: R * 4.2, H: R * 6, yaw: (q.i % 3 - 1) * 0.15, coat: q.top, shirt: q.shirt || '#dfe3e8', kind: q.kind, slump });
    P.head(g, { x: x + (q.i % 3 - 1) * R * 0.08, y: hy + slump * R * 0.3, R, yaw: (q.i % 3 - 1) * 0.3 + (o.yaw || 0), pitch: (q.book || o.phone ? 0.35 : 0.08) - up * 0.3 + slump * 0.4 - yawn * 0.25, skin: q.skin, hair: q.hair,
      lids: q.book || o.phone ? 0.6 : 0.25 + slump * 0.3 + yawn * 0.6, look: [0, q.book || o.phone ? 1 : -up], mole: q.mole, neck: 1.6, mouth: yawn * 0.95 });
    if (o.phone) {                                                     // a phone at the chest, its glow on the chin
      g.fillStyle = '#15191f'; g.beginPath(); g.roundRect(x - R * 0.36, hy + R * 2.15, R * 0.72, R * 1.15, 4); g.fill();
      g.fillStyle = '#8fb6e8'; g.fillRect(x - R * 0.29, hy + R * 2.24, R * 0.58, R * 0.92);
      P.hand(g, [x + R * 0.1, hy + R * 3.35], { size: R * 0.62, kind: 'hold', ang: -1.6 }, q.skin);
    }
    if (q.book) {                                                      // an open paperback at the chest
      g.fillStyle = q.book; g.beginPath(); g.roundRect(x - R * 1.0, hy + R * 2.0, R * 2.0, R * 1.2, 3); g.fill();
      g.fillStyle = '#f2eee4'; g.fillRect(x - R * 0.92, hy + R * 2.06, R * 1.84, R * 1.0);
      g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x - R * 0.04, hy + R * 2.06, R * 0.08, R * 1.0);
      for (const sd of [-1, 1]) P.hand(g, [x + sd * R * 1.1, hy + R * 3.05], { size: R * 0.62, kind: 'hold', ang: sd < 0 ? -1.2 : -1.94, flip: sd > 0 }, q.skin);
    }
    g.restore();
  }

  function hall(g, t, v) {
    const dawn = v.dawn || 0;
    const hg = g.createLinearGradient(0, 0, 0, 700);
    hg.addColorStop(0, P.mix('#1e2734', '#2e3e52', dawn)); hg.addColorStop(1, P.mix('#141b25', '#223040', dawn));
    g.fillStyle = hg; g.fillRect(-200, -200, 1480, 900);
    g.strokeStyle = 'rgba(255,255,255,0.03)'; g.lineWidth = 3;
    for (let x = 60; x < 1080; x += 190) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); }
    // the ceiling light
    g.fillStyle = 'rgba(210,228,255,0.9)'; g.fillRect(120, 150, 840, 14);
    const lg = g.createLinearGradient(0, 150, 0, 520); lg.addColorStop(0, 'rgba(160,190,230,0.2)'); lg.addColorStop(1, 'rgba(160,190,230,0)');
    g.fillStyle = lg; g.fillRect(-200, 150, 1480, 370);
    // the window: night, then dawn
    const wx = 716, wy = 286, ww = 360, wh = 250;
    g.fillStyle = '#0d1219'; g.fillRect(wx - 10, wy - 10, ww + 20, wh + 20);
    const sk = g.createLinearGradient(0, wy, 0, wy + wh);
    sk.addColorStop(0, P.mix('#0a1220', '#3d6696', dawn)); sk.addColorStop(0.7, P.mix('#132036', '#9fb6cf', dawn)); sk.addColorStop(1, P.mix('#1a2740', '#f2b384', dawn));
    g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 3 ? `rgba(255,190,90,${0.8 - 0.5 * dawn})` : `rgba(120,170,255,${0.8 - 0.5 * dawn})`; g.beginPath(); g.arc(wx + 20 + i * 38, wy + wh - 22 + (i % 2) * 6, 3, 0, TAU); g.fill(); }
    g.fillStyle = '#0d1219'; for (const mx of [wx + 120, wx + 240]) g.fillRect(mx - 4, wy, 8, wh);
    // the clock
    const m = v.minutes ?? MIN0;
    clock(g, 176, 352, 56, m);
    // the bench past the checkpoint, with whoever sits on it
    g.fillStyle = '#39424e'; g.fillRect(722, 588, 236, 16); g.fillRect(736, 604, 10, 40); g.fillRect(936, 604, 10, 40);
    if (v.bench) benchMan(g, t, v.bench);
    // the barrier and the queue
    const Q = v.queue || [];
    for (const q of Q.slice().reverse()) if ((q.alpha ?? 1) > 0.01) {
      const calm = !(t >= T.cutA && t < T.rew1);                        // between the four hours and the rewind, people come and go too fast to fidget
      personBust(g, q, t, { up: v.up || 0, slump: v.slump ? v.slump(q.i) : 0, blur: 1.2, sway: calm ? 3.5 * Math.sin(t * 0.8 + q.i * 1.9) : 0,
        phone: (calm && q.i === 3 && q.top === CROWD[3].top) || q.phone, yawn: calm && q.i === 5 ? Math.sin(Math.PI * clamp((t - 1.9) / 1.3)) + Math.sin(Math.PI * clamp((t - (T.cutEnd + 1.2)) / 1.3)) : 0 });
    }
    g.strokeStyle = '#6a5a3a'; g.lineWidth = 8; g.beginPath(); g.moveTo(230, 560); g.lineTo(700, 560); g.stroke();
    for (const px of [230, 465, 700]) { g.fillStyle = '#8f99a6'; g.fillRect(px - 5, 548, 10, 80); g.beginPath(); g.arc(px, 546, 8, 0, TAU); g.fill(); }
    if (v.thief) personBust(g, { ...THIEF, sl: [690, 452, 0.55], alpha: v.thief, i: 1 }, t, { blur: 2 });
    if (v.dim) { g.fillStyle = `rgba(6,9,14,${0.55 * v.dim})`; g.fillRect(-200, -200, 1480, 830); }
  }
  function clock(g, x, y, r, m) {
    g.fillStyle = '#0e1318'; g.beginPath(); g.arc(x, y, r + 7, 0, TAU); g.fill();
    g.fillStyle = '#e9e6df'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = '#2a2f36'; g.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); g.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); g.stroke(); }
    const ha = ((m / 60) % 12) / 12 * TAU - Math.PI / 2, ma = ((m % 60) / 60) * TAU - Math.PI / 2;
    g.lineCap = 'round'; g.strokeStyle = '#1b1f25'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ha) * r * 0.5, y + Math.sin(ha) * r * 0.5); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ma) * r * 0.76, y + Math.sin(ma) * r * 0.76); g.stroke();
    g.fillStyle = '#c5281c'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill();
  }
  function benchMan(g, t, a) {                                       // the tester, reading, small and soft, the whole night
    g.save(); g.globalAlpha = a * 0.78; g.filter = 'blur(3px)';
    const x = 830, y = 548, R = 19;
    g.fillStyle = '#2c3441'; g.beginPath(); g.roundRect(x - 26, y + 40, 58, 18, 6); g.fill(); g.fillRect(x + 18, y + 48, 14, 46);   // legs, crossed at the knee
    P.torso(g, { x, y: y + R * 1.5, W: R * 4.1, H: R * 3.2, yaw: -0.2, coat: TESTER.top, shirt: TESTER.shirt, kind: 'coat' });
    P.head(g, { x: x - 2, y, R, yaw: -0.3, pitch: 0.38, skin: TESTER.skin, hair: TESTER.hair, lids: 0.6, look: [0, 1], neck: 1.6 });
    g.fillStyle = TESTER.book; g.fillRect(x - 18, y + R * 2.2, 34, 22); g.fillStyle = '#f2eee4'; g.fillRect(x - 16, y + R * 2.2 + 2, 30, 17);
    const ph = (t * 0.8) % 1;                                          // a page turns
    if (ph < 0.22) { const w = 15 * Math.cos(Math.PI * ph / 0.22); g.fillStyle = '#ffffff'; g.fillRect(x - 1 + Math.min(0, w), y + R * 2.2 + 1, Math.abs(w), 19); }
    g.restore();
  }

  // ------------------------------------------------------------------ your hand (POV, from the bottom right) and the supervisor's (from the right)
  // a pose: [wrist x, y, fingertips x, y, size]
  const HAND = {
    up: [660, 1452, 532, 1262, 196], slam: [654, 1470, 530, 1296, 186], onStop: [656, 1476, 532, 1302, 184],
    lift: [560, 1470, 420, 1290, 190], onGo: [440, 1500, 318, 1330, 176], rest: [744, 1500, 640, 1414, 150], twitch: [650, 1486, 580, 1392, 160],
    nearRecall: [884, 1500, 820, 1380, 150], onRecall: [870, 1492, 806, 1368, 150],
  };
  function yourPose(t) {
    const KS = [[0, HAND.up], [T.slam, HAND.slam], [T.slam + 0.25, HAND.onStop],
      [T.go - 0.42, HAND.onStop], [T.go - 0.16, HAND.lift], [T.go, HAND.onGo], [T.go + 0.3, HAND.onGo], [T.go + 0.9, HAND.rest]];
    if (t < T.cutS) return keys(t, KS);
    if (t < T.six) {
      const r = keys(t, [[T.cutA, HAND.rest]]);
      for (const k of [1, 3]) {                                          // the hand twitches at the toy and at the glue gun
        const tc = decoyT(k), u = clamp((t - (tc - 0.12)) / 0.62);
        if (u > 0 && u < 1) { const w = Math.sin(Math.PI * Math.min(1, u * 1.6)) * (u < 0.62 ? 1 : 1 - (u - 0.62) / 0.38); return HAND.rest.map((v, j) => lerp(v, HAND.twitch[j], ease(w))); }
      }
      return r;
    }
    if (t > T.recall - 0.6 && t < T.recall + 0.75)                     // you press RECALL; it lights once your fingers are on it
      return keys(t, [[T.recall - 0.6, HAND.rest], [T.recall - 0.14, HAND.nearRecall], [T.recall - 0.04, HAND.onRecall], [T.recall + 0.2, HAND.onRecall], [T.recall + 0.75, HAND.rest]]);
    if (t < T.cutEnd) return HAND.rest;
    return HAND.onStop;
  }
  const decoyT = (k) => { const endP = NBAG() * D + 860; return T.cutA + ((k + 1) * D - (D - 350)) / (endP - (D - 350)) * (T.six - T.cutA); };
  function yourHand(g, pose, o = {}) {
    const [wx, wy, fx, fy, sz] = pose;
    const ang = Math.atan2(fy - wy, fx - wx);
    const S = [wx + 380, wy + 640], E = [wx + 190, wy + 330];
    const relax = clamp((176 - sz) / 30);                              // a resting hand lies flatter, its fingers curled a little
    P.arm(g, [S, E, [wx, wy]], { w0: 210, w1: 132, col: '#25324a', cuff: '#a9c0d8', skin: SKIN.you, hand: { size: sz * 0.62, kind: o.kind || 'flat', ang, flip: false, curl: 0.2 + 0.3 * relax } });
  }
  // ------------------------------------------------------------------ what's drawn over the image: the tag, the cursor, the dots, the ring, the outlines
  function tag(g, v, k, label = 'HAIRDRYER') {
    if (k <= 0) return;
    const [px, py] = onScr(v, ...X.MARK.coil);
    const a = clamp(k * 3), s = lerp(0.85, 1, outE(k * 2));
    g.save(); g.globalAlpha = a;
    g.strokeStyle = '#1b222b'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 40, py - 92); g.stroke();
    g.fillStyle = '#1b222b'; g.beginPath(); g.arc(px, py, 7, 0, TAU); g.fill();
    g.translate(px + 40, py - 92); g.scale(s, s);
    g.font = '700 34px Mono'; const tw = g.measureText(label).width;
    g.fillStyle = '#1b222b'; g.beginPath(); g.roundRect(-10, -30, tw + 26, 52, 9); g.fill();
    g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(label, 3, -3);
    g.restore();
  }
  function cursor(g, x, y, press = 0) {
    g.save(); g.translate(x, y); g.scale(1.5 - 0.15 * press, 1.5 - 0.15 * press);
    g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 24); g.lineTo(6, 18); g.lineTo(10, 28); g.lineTo(14, 26); g.lineTo(10, 16); g.lineTo(18, 16); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  // your search at 02:04, fixation by fixation (bag coordinates); it ends on your tag, one short of the grip
  const DOTS = [[-236, -92], [-130, 70], [224, -64], [-20, -44], [-150, -46], [-86, -42], [-6, -48], [40, -34], X.MARK.coil.slice()];
  DOTS[DOTS.length - 1] = [X.MARK.coil[0], X.MARK.coil[1]];
  function dots(g, v, k, last, t) {
    const n = DOTS.length, shown = k * n;
    g.save();
    for (let i = 0; i < n; i++) {
      const u = clamp(shown - i); if (u <= 0) break;
      const [x, y] = onScr(v, ...DOTS[i]);
      if (i > 0) { const [x0, y0] = onScr(v, ...DOTS[i - 1]); g.strokeStyle = 'rgba(20,26,54,0.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(lerp(x0, x, Math.min(1, u * 2)), lerp(y0, y, Math.min(1, u * 2))); g.stroke(); }
      const r = (i === n - 1 ? 20 : 14) * outE(u * 1.5);
      g.fillStyle = 'rgba(255,214,64,0.92)'; g.strokeStyle = '#141a36'; g.lineWidth = 3;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke();
      if (i === 0) {                                                      // what the dots are, said where they start
        g.save(); g.globalAlpha = clamp(u * 3); g.font = '700 34px Mono'; const tw = g.measureText('YOUR EYES').width;
        g.strokeStyle = '#141a36'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 12, y + 12); g.lineTo(x + 34, y + 44); g.stroke();
        g.fillStyle = '#141a36'; g.beginPath(); g.roundRect(x + 24, y + 44, tw + 26, 50, 9); g.fill();
        g.fillStyle = '#ffd640'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('YOUR EYES', x + 37, y + 70); g.restore();
      }
    }
    if (last > 0) {                                                      // where the next look would have gone: the grip
      const [gx, gy] = onScr(v, ...X.MARK.grip);
      const r = 62 * (1 + 0.3 * Math.sin(Math.PI * clamp((t - T.pulse) / 0.45)));
      g.globalAlpha = clamp(last * 3); g.setLineDash([18, 11]); g.lineCap = 'round';
      g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 14; g.beginPath(); g.arc(gx, gy, r, 0, TAU); g.stroke();
      g.strokeStyle = '#e8322a'; g.lineWidth = 7; g.beginPath(); g.arc(gx, gy, r, 0, TAU); g.stroke(); g.setLineDash([]);
    }
    g.restore();
  }
  // a hand-drawn ring round the pistol, drawn on; GUN beside it
  function ring(g, v, k, labelK) {
    if (k <= 0) return;
    const c = [X.GUN_AT.x - 82, X.GUN_AT.y + 84], [cx, cy] = onScr(v, ...c), rx = 168 * v.zoom, ry = 136 * v.zoom;
    g.save(); g.strokeStyle = '#e8322a'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath();
    const n = 80, a0 = -2.2;
    for (let i = 0; i <= n * k; i++) { const a = a0 + (i / n) * TAU * 1.06, w = 1 + 0.05 * Math.sin(i * 0.4); const x = cx + Math.cos(a) * rx * w, y = cy + Math.sin(a) * ry * w; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    if (labelK > 0) {
      g.globalAlpha = clamp(labelK * 3);
      g.font = '700 condensed 96px Bahn'; g.fillStyle = '#e8322a'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.lineWidth = 10; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.strokeText('GUN', cx + rx * 0.82, cy - ry * 0.9 + 12 * (1 - outE(labelK * 2)));
      g.fillText('GUN', cx + rx * 0.82, cy - ry * 0.9 + 12 * (1 - outE(labelK * 2)));
    }
    g.restore();
  }
  function outlines(g, v, kw, kr) {
    const draw = (path, at, k, col) => {
      if (k <= 0) return;
      g.save(); g.translate(SCR.cx, SCR.cy); g.scale(v.zoom, v.zoom); g.translate(-v.fx, -v.fy);
      const L = 2600;
      g.setLineDash([L * k, L]); g.lineJoin = 'round'; g.lineCap = 'round';
      if (col !== '#ffffff') { g.setLineDash([]); g.globalAlpha = 0.28 * k; g.fillStyle = col; g.fill(path); g.globalAlpha = 1; g.setLineDash([L * k, L]); }
      g.strokeStyle = '#0d1430'; g.lineWidth = 17 / v.zoom; g.stroke(path);
      g.strokeStyle = col; g.lineWidth = 9 / v.zoom; g.stroke(path);
      g.restore();
    };
    draw(X.MAIN_DRYER_OUT, X.DRY_AT, kw, '#ffffff');
    draw(X.MAIN_GUN_OUT, X.GUN_AT, kr, '#ff3b2a');
  }

  // set A, whole: v = { view (the screen), hall, desk, hand, sup }
  function setA(g, t, st) {
    hall(g, t, st.hall);
    monitor(g, t, st.view);
    note(g);
    consoleDesk(g, t, st.desk);
    if (st.hand) yourHand(g, st.hand);
  }

  // ------------------------------------------------------------------ set S: the supervisor, close, the queue soft behind him
  function setS(g, t) {
    const dawn = 0;
    const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#1b2431'); bg.addColorStop(1, '#10161e');
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = 'rgba(210,228,255,0.5)'; g.save(); g.filter = 'blur(6px)'; g.fillRect(-40, 300, 700, 16); g.restore();
    // the queue, far and soft: they groan (heads drop, shoulders sag, one after another)
    const gr = (i) => ramp(t, T.groan + i * 0.07, T.groan + 0.45 + i * 0.07);
    const back = [[120, 560, 1.35, 0], [250, 548, 1.25, 3], [370, 540, 1.15, 4], [480, 534, 1.05, 1], [575, 528, 0.95, 5]];
    for (const [x, y, s, who] of back) {
      const q = { ...CROWD[who], sl: [x, y, s], alpha: 1, i: who };
      g.save(); g.globalAlpha = 0.85; personBust(g, q, t, { blur: 4.5, slump: gr(who % 5) * 1.0, up: 0.3 * (1 - gr(who % 5)) }); g.restore();
    }
    g.fillStyle = 'rgba(10,14,20,0.35)'; g.fillRect(0, 0, 1080, 1920);
    // him: seated, turned toward your screen, eyes on his cup
    const br = Math.sin(t * 2.1) * 2.5;
    const talk = mouthAt(t, 's01');
    const hx = 600, hy = 800 + br * 0.3;
    P.torso(g, { x: hx + 20, y: hy + 196, W: 820, H: 1200, yaw: -0.3, coat: '#2b3a55', shirt: '#b9cbe0', kind: 'sweater', lanyard: '#3d4a5c', breath: br });
    const sip = 1 - ramp(t, T.cutS + 0.08, T.cutS + 0.55);
    P.head(g, { x: hx, y: hy, R: 150, yaw: -0.42, pitch: 0.2 - 0.18 * sip, skin: SKIN.sup, hair: { col: '#262120', style: 'recede', grey: 0.6, part: -1 }, lids: 0.62 + 0.3 * sip, bags: true, age: 0.9, jaw: 1.12,
      look: [-0.1, 0.9], mouth: talk, moustache: '#2c2622', neck: 1.0, light: -1 });
    // your screen's cold light on the side of his face
    g.save(); g.globalCompositeOperation = 'screen'; const sl = g.createRadialGradient(hx - 260, hy + 40, 20, hx - 260, hy + 40, 420);
    sl.addColorStop(0, 'rgba(120,150,190,0.28)'); sl.addColorStop(1, 'rgba(120,150,190,0)'); g.fillStyle = sl; g.fillRect(0, 0, 1080, 1920); g.restore();
    // the cup, held up at his chest; the forearm comes from below the frame
    const cx = lerp(330, hx - 150, sip) + br * 0.4, cy = lerp(1290, hy + 175, sip) + br;
    P.arm(g, [[hx - 300, 2200], [hx - 330 - 30 * sip, 1760 - 330 * sip], [cx + 30, cy + 70]], { w0: 190, w1: 130, col: '#3e5378', cuff: '#b9cbe0', skin: SKIN.sup, hand: null });
    cup(g, cx, cy, 1.7, -0.04 + 0.55 * sip);
    P.hand(g, [cx + 70, cy + 60], { size: 84, kind: 'hold', ang: Math.PI + 0.1, flip: false }, SKIN.sup);
  }
  // the mouth follows the words of a line: open on each word, shut between
  function mouthAt(t, p) {
    let m = 0;
    for (const w of WD(p)) { if (t >= w.t0 - 0.03 && t <= w.t1) { const u = (t - w.t0) / Math.max(0.08, w.t1 - w.t0); m = Math.max(m, 0.25 + 0.55 * Math.sin(Math.PI * clamp(u)) * (0.75 + 0.25 * Math.sin(w.t0 * 37))); } }
    return m;
  }
  const blink = (t, at) => { let b = 0; for (const a of at) { const u = (t - a) / 0.2; if (u > 0 && u < 1) b = Math.max(b, Math.sin(Math.PI * u)); } return b; };

  // ------------------------------------------------------------------ set C: the tester at your desk, and the two inserts
  function realDryer(g, x, y, s, rot) {                               // the same hairdryer, as it really looks
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    const D2 = X.DRYER;
    g.fillStyle = '#d9dde2'; g.fill(D2.handle);
    g.fillStyle = '#eef0f2'; g.fill(D2.rear); g.fill(D2.barrel);
    g.fillStyle = '#5e6670'; g.fill(D2.nozzle);
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(-262, 12, 266, 31);
    g.fillStyle = '#3c434c'; g.beginPath(); g.roundRect(-160, 58, 30, 40, 6); g.fill();
    g.strokeStyle = '#2a2f35'; g.lineWidth = 3; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(-4, i * 11); g.lineTo(2, i * 11); g.stroke(); }
    g.strokeStyle = '#1c1f24'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-118, 230); g.bezierCurveTo(-110, 300, -20, 300, 60, 290); g.stroke();
    g.restore();
  }
  function setC(g, t) {
    // the hall behind him at dawn, soft
    const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#2e3e52'); bg.addColorStop(1, '#1a2430');
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.filter = 'blur(8px)';
    const sk = g.createLinearGradient(0, 260, 0, 700); sk.addColorStop(0, '#5d82ad'); sk.addColorStop(1, '#f0b88e');
    g.fillStyle = sk; g.fillRect(620, 250, 520, 460);
    g.fillStyle = '#121820'; g.fillRect(760, 250, 14, 460); g.fillRect(900, 250, 14, 460);
    g.restore();
    // him, across the desk
    const k = ramp(t, T.cutC - 0.4, T.cutC + 0.5);                     // he has just stepped up
    const br = Math.sin(t * 2.0) * 2;
    const nod = 0.12 * Math.sin(Math.PI * clamp((t - wd('t01', 'good')) / 0.6));
    const hx = 560 + 30 * (1 - k), hy = 700 + br * 0.3;
    P.torso(g, { x: hx, y: hy + 188, W: 620, H: 900, yaw: 0.18, coat: TESTER.top, shirt: TESTER.shirt, kind: 'coat', breath: br });
    P.head(g, { x: hx, y: hy, R: 142, yaw: 0.22, pitch: 0.04 + nod, skin: TESTER.skin, hair: TESTER.hair, lids: 0.18 + 0.82 * blink(t, [T.badge + 1.4]), look: [-0.15, 0.1], mouth: mouthAt(t, 't01'), smile: 0.35, neck: 1.3 });
    // the hairdryer: carried in by its handle, set down on your desk; his hand behind it, fingers round the handle
    const dn = ramp(t, T.down - 0.55, T.down);
    const dx = lerp(420, 470, dn), dy = lerp(1150, 1300, dn), drot = lerp(-0.22, 0, dn), dsc = 0.8;
    const off = ramp(t, T.down + 0.05, T.down + 0.6);
    const hxp = dx + (-140 * dsc) * Math.cos(drot) - (110 * dsc) * Math.sin(drot), hyp = dy + (-140 * dsc) * Math.sin(drot) + (110 * dsc) * Math.cos(drot);   // the handle's middle
    const [wx, wy] = keys(off, [[0, [hxp + 6, hyp + 40]], [0.4, [hx - 200, 1322]], [1, [hx - 250, 1580]]]);   // up off the handle to the desk's edge, then down at his side
    const nearArm = () => P.arm(g, [[hx - 250, hy + 300], [hx - 300, hy + 560], [wx, wy]], { w0: 170, w1: 112, col: P.mix(TESTER.top, '#000000', 0.08), cuff: TESTER.shirt, skin: TESTER.skin, hand: { size: 60, kind: 'fist', ang: -1.75 } });
    if (off >= 0.4) nearArm();                                         // behind the desk now
    // the desk's far edge and the monitor's side: you're still in your chair
    const dg = g.createLinearGradient(0, 1340, 0, 1920); dg.addColorStop(0, '#2c343e'); dg.addColorStop(1, '#151a20');
    g.fillStyle = dg; g.fillRect(0, 1340, 1080, 580); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, 1340, 1080, 3);
    g.fillStyle = '#20262e'; g.fillRect(-20, 560, 120, 760);
    if (off < 0.4) nearArm();
    realDryer(g, dx, dy, dsc, drot);
    if (off < 0.5) {                                                    // his fingers round the front of the handle
      g.save(); g.globalAlpha = 1 - off * 2; g.translate(hxp, hyp); g.rotate(drot + 0.18);
      g.fillStyle = TESTER.skin; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-44, -30 + i * 19, 30, 17, 8); g.fill(); }
      g.fillStyle = 'rgba(60,24,12,0.25)'; for (let i = 0; i < 4; i++) g.fillRect(-44, -14 + i * 19, 30, 2);
      g.restore();
    }
    // the badge wallet in his other hand: up, and it flips open; his hand behind it, the thumb over its edge
    const up = ramp(t, T.badge - 0.5, T.badge - 0.1), open = ramp(t, T.badge - 0.08, T.badge + 0.24);
    const bx = lerp(800, 760, up), by = lerp(1210, 1010, up), WS = 1.45;
    P.arm(g, [[hx + 260, hy + 300], [hx + 300, hy + 560], [bx + 20 * WS, by + 150 * WS]], { w0: 170, w1: 112, col: P.mix(TESTER.top, '#000000', 0.16), cuff: TESTER.shirt, skin: TESTER.skin, hand: { size: 70, kind: 'fist', ang: -1.6 } });
    g.save(); g.translate(bx, by); g.scale(WS, WS); wallet(g, 0, 0, open);
    g.fillStyle = TESTER.skin; g.beginPath(); g.roundRect(-108, 84, 34, 60, 16); g.fill();
    g.fillStyle = 'rgba(60,24,12,0.22)'; g.beginPath(); g.roundRect(-108, 84, 34, 14, 7); g.fill();
    g.restore();
  }
  function wallet(g, x, y, open) {
    g.save(); g.translate(x, y);
    // the lower half: the card
    g.fillStyle = '#1a1714'; g.beginPath(); g.roundRect(-96, 0, 192, 132, 10); g.fill();
    g.fillStyle = '#eef1f4'; g.beginPath(); g.roundRect(-84, 12, 168, 108, 6); g.fill();
    g.fillStyle = '#1b2b45'; g.fillRect(-84, 12, 168, 30);
    g.fillStyle = '#ffffff'; g.font = '700 condensed 30px Bahn'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SECURITY TEST', 0, 28);
    g.fillStyle = '#9aa7b5'; g.fillRect(-72, 54, 44, 54); g.fillStyle = '#c3ccd6'; for (let i = 0; i < 3; i++) g.fillRect(-18, 58 + i * 16, 88, 7);
    // the upper half: folds up from covering the card to standing open with the badge
    const sy = lerp(-1, 1, open);
    g.save(); g.scale(1, sy);
    g.fillStyle = '#3a2a1e'; g.beginPath(); g.roundRect(-96, -132, 192, 132, 10); g.fill();
    g.strokeStyle = 'rgba(210,175,120,0.55)'; g.lineWidth = 2.5; g.setLineDash([7, 6]); g.beginPath(); g.roundRect(-86, -122, 172, 112, 7); g.stroke(); g.setLineDash([]);
    if (sy > 0) {
      g.fillStyle = '#c9a650'; g.beginPath();                        // a plain shield badge, no marks
      g.moveTo(0, -116); g.lineTo(48, -100); g.lineTo(44, -48); g.quadraticCurveTo(30, -20, 0, -12); g.quadraticCurveTo(-30, -20, -44, -48); g.lineTo(-48, -100); g.closePath(); g.fill();
      g.fillStyle = '#e8cf7f'; g.beginPath(); g.arc(0, -66, 18, 0, TAU); g.fill();
    }
    g.restore();
    g.restore();
  }
  function insertNote(g, t) {                                         // his notebook: LANE 3 · 02:04 · MISSED
    g.fillStyle = '#2a323c'; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.translate(540, 900); g.rotate(-0.06);
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(-330, -300, 680, 640);
    g.fillStyle = '#f5f1e6'; g.fillRect(-340, -310, 680, 640);
    g.strokeStyle = 'rgba(80,110,160,0.35)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-320, -200 + i * 64); g.lineTo(320, -200 + i * 64); g.stroke(); }
    g.fillStyle = '#80858c'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(-300 + i * 55, -300, 10, 0, TAU); g.fill(); }
    const a = lin(t, T.cutN + 0.12, T.cutN + 0.78), b = lin(t, T.cutN + 0.8, T.cutN + 1.12);
    const e1 = lettered(g, 'LANE 3 · 02:04', -280, -110, 86, 41, [], '#1f2d55', a);
    const e2 = lettered(g, 'MISSED', -280, 10, 118, 43, [], '#b8261c', b);
    if (t > T.cutN + 1.14) { g.strokeStyle = '#b8261c'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-284, 80); g.lineTo(lerp(-284, e2 - 10, ramp(t, T.cutN + 1.14, T.cutN + 1.3)), 74); g.stroke(); }
    // the pen and his hand, following the writing
    const px = b > 0 ? lerp(-280, e2, b) : lerp(-280, e1, a), py = b > 0 ? 40 : -80;
    // his arm comes onto the page from the lower right; the hand holds the pen, its tip on the line; the words stay clear
    const wr = [px + 150, py + 172], pang = Math.atan2(py - wr[1], px - wr[0]);
    P.arm(g, [[px + 980, py + 1240], [px + 470, py + 560], wr], { w0: 230, w1: 120, col: P.mix(TESTER.top, '#000000', 0.06), cuff: TESTER.shirt, skin: TESTER.skin,
      hand: { size: 84, kind: 'hold', ang: pang, flip: false } });
    g.strokeStyle = '#20283a'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(px + 6, py + 7); g.lineTo(px + 150, py + 124); g.stroke();
    g.fillStyle = '#c9ced6'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 11, py + 3); g.lineTo(px + 4, py + 13); g.closePath(); g.fill();
    g.restore();
  }
  // the next night: the first bag rides the belt into the X-ray's tunnel, LANE 3 over its mouth
  function insertBag(g, t) {
    const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#18202b'); bg.addColorStop(1, '#0c1117');
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(210,228,255,0.55)'; g.fillRect(80, 330, 920, 16); g.restore();
    // the housing round the tunnel
    const hg = g.createLinearGradient(0, 560, 0, 1260); hg.addColorStop(0, '#8b95a2'); hg.addColorStop(1, '#5c6672');
    g.fillStyle = hg; g.beginPath(); g.roundRect(120, 560, 840, 700, 34); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(150, 576, 780, 6);
    g.fillStyle = '#3e4651'; g.beginPath(); g.roundRect(266, 750, 548, 450, 14); g.fill();
    g.font = '700 64px Mono'; g.fillStyle = '#1d2229'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LANE 3', 540, 676);
    lamp(g, 840, 690, '#36c27a', 1);
    // the tunnel: dark, deeper toward its middle
    const tg = g.createRadialGradient(540, 990, 20, 540, 990, 320); tg.addColorStop(0, '#05070a'); tg.addColorStop(1, '#14181e');
    g.fillStyle = tg; g.fillRect(286, 770, 508, 420);
    // the belt, coming out to you; its ridges roll in toward the tunnel
    const Y = (z) => 1190 + 730 * Math.pow(1 - z, 1.8), XL = (z) => lerp(-120, 290, Math.pow(z, 0.7)), XR = (z) => lerp(1200, 790, Math.pow(z, 0.7));
    g.fillStyle = '#20252c'; g.beginPath(); g.moveTo(XL(1), Y(1)); g.lineTo(XR(1), Y(1)); g.lineTo(XR(0), Y(0)); g.lineTo(XL(0), Y(0)); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.07)';
    for (let k = 0; k < 14; k++) { const z = ((k / 14) + t * 0.32) % 1; g.lineWidth = 2 + 4 * (1 - z); g.beginPath(); g.moveTo(XL(z), Y(z)); g.lineTo(XR(z), Y(z)); g.stroke(); }
    g.fillStyle = '#4b5460'; g.beginPath(); g.moveTo(XL(1) - 18, Y(1)); g.lineTo(XL(1), Y(1)); g.lineTo(XL(0), Y(0)); g.lineTo(XL(0) - 90, Y(0)); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(XR(1), Y(1)); g.lineTo(XR(1) + 18, Y(1)); g.lineTo(XR(0) + 90, Y(0)); g.lineTo(XR(0), Y(0)); g.closePath(); g.fill();
    // the bag: near and big at first, small at the tunnel's mouth, then in and on into the dark
    const z = t < T.bagIn ? lerp(0.36, 1.0, ease(lin(t, T.cutBag + 0.05, T.bagIn))) : 1.0 + 0.6 * lin(t, T.bagIn, T.cutEnd + 0.1);   // it reaches the strips as the line ends
    const strips = () => {                                            // the lead strips: they part round the bag as it pushes through, then fall shut and swing
      const tin = T.bagIn + 0.2, after = t - tin;
      for (let i = 0; i < 11; i++) {
        const x0 = 290 + i * 46, mid = x0 + 23, d = Math.abs(mid - 540) / 230;
        const push = clamp((z - 0.97) / 0.05) * (1 - clamp((z - 1.12) / 0.1)) * clamp(1.15 - d);
        const swing = after > 0 ? Math.sin(after * 11 + i * 0.7) * 0.1 * Math.exp(-after * 2.5) * clamp(1.3 - d) : 0;
        g.save(); g.translate(mid, 772); g.rotate(swing); g.scale(1, 1 - 0.62 * push);
        g.fillStyle = 'rgba(52,58,66,0.92)'; g.fillRect(-21, 0, 42, 410); g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(-21, 0, 5, 410);
        g.restore();
      }
    };
    const zc = Math.min(z, 1), sc = lerp(1.0, 0.42, Math.pow(zc, 0.7)) * (z > 1 ? Math.max(0.6, 1 - (z - 1) * 0.6) : 1), by = Y(zc) - (z > 1 ? (z - 1) * 150 : 0), bx = 540;
    const bag = () => {
      g.save();
      if (z > 1) { g.globalAlpha = clamp(1 - (z - 1) / 0.5); }
      g.translate(bx, by); g.scale(sc, sc);
      g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(0, 6, 230, 34, 0, 0, TAU); g.fill();
      g.fillStyle = '#26292f'; g.beginPath(); g.roundRect(-200, -330, 400, 330, 34); g.fill();
      g.fillStyle = '#31353c'; g.beginPath(); g.roundRect(-180, -312, 360, 140, 24); g.fill();
      g.strokeStyle = '#4a4f57'; g.lineWidth = 6; g.beginPath(); g.roundRect(-186, -318, 372, 304, 28); g.stroke();
      g.fillStyle = '#5a606a'; g.fillRect(-70, -354, 140, 26); g.fillRect(-60, -360, 10, 34); g.fillRect(50, -360, 10, 34);
      g.fillStyle = '#0e1013'; for (const sx of [-150, 150]) { g.beginPath(); g.ellipse(sx, 0, 26, 16, 0, 0, TAU); g.fill(); }
      g.restore();
    };
    if (z < 0.97) { strips(); bag(); } else { bag(); strips(); }
  }

  // ------------------------------------------------------------------ the shots
  function stateA(t) {
    const st = { hall: {}, desk: {}, view: { zoom: 1, fx: 0, fy: 0, belt: beltAt(t), clock: hhmm(minutesAt(t)) } };
    const v = st.view, h = st.hall, d = st.desk;
    h.minutes = minutesAt(t); h.dawn = dawnAt(t);
    h.queue = queueAt(t); h.up = t < T.go ? ramp(t, T.slam + 0.1, T.slam + 0.5) : 0;
    { const lp = lapAt(t); h.bench = lp >= 0 ? clamp(lp * 15) : 0; }
    if (t >= T.cutA && t < T.six) { const u = (t - T.cutA) / (T.six - T.cutA); h.thief = u > 0.62 && u < 0.76 ? Math.min((u - 0.62) / 0.02, (0.76 - u) / 0.02, 1) : 0; }
    { const lp = lapAt(t); d.cups = lp >= 0 ? 1 + 3.95 * lp : 1; }
    // STOP: pressed at the slam, released when you send the bag on; pressed again in the last picture
    d.stopDown = t < T.slam ? 0 : t < T.go - 0.3 ? 1 - 0.35 * ramp(t, T.slam + 0.1, T.slam + 0.4) : t >= T.cutEnd ? 0.65 : 0;
    d.amber = t < T.slam ? 0 : t < T.go ? 1 : t >= T.six && t < T.rew0 ? 1 : t >= T.cutEnd ? 1 : 0;
    d.goDown = t > T.go - 0.04 && t < T.go + 0.3 ? 1 - lin(t, T.go + 0.12, T.go + 0.3) : 0;
    d.recallDown = ramp(t, T.recall - 0.07, T.recall - 0.02) * (1 - ramp(t, T.recall + 0.2, T.recall + 0.28)); d.recallLit = t >= T.recall && t < T.rew1 + 0.2;
    st.hand = yourPose(t);
    // the screen
    if (t < T.go) {                                                    // the zoom: a coil and a fan
      const z = ramp(t, T.zoom0, T.zoom1);
      v.zoom = lerp(1, 2.3, z); v.fx = lerp(0, X.MARK.coil[0] - 20, z); v.fy = lerp(0, X.MARK.coil[1] - 6, z);
      const tg = lin(t, T.tag, T.tag + 0.3);
      const cur = z > 0.6 ? 1 : 0;
      v.over = (g2) => {
        if (cur && t < T.go) { const [px, py] = onScr(v, ...X.MARK.coil); const mv = ramp(t, T.tag - 0.45, T.tag - 0.05); cursor(g2, lerp(SCR.x + SCR.w - 120, px + 4, mv), lerp(SCR.y + SCR.h - 80, py + 4, mv), t > T.tag - 0.05 && t < T.tag + 0.1 ? 1 : 0); }
        tag(g2, v, tg);
      };
    } else if (t < T.cutS) {                                           // GO: zoom back out as the bag slides off
      const z = 1 - ramp(t, T.go, T.go + 0.4);
      v.zoom = lerp(1, 2.3, z); v.fx = lerp(0, X.MARK.coil[0] - 20, z); v.fy = lerp(0, X.MARK.coil[1] - 6, z);
      v.clear = lin(t, T.go, T.go + 0.2) * (1 - lin(t, T.go + 0.8, T.go + 1.0));
      v.over = (g2) => tag(g2, v, 1 - lin(t, T.go, T.go + 0.15));
    }
    if (t >= T.rew0 && t < T.rew1) { const sp = Math.abs(beltAt(t + 0.02) - beltAt(t - 0.02)) / 0.04; v.blur = Math.min(10, sp / 600); v.rew = 1; }
    if (t >= T.lift - 0.3 && t < T.cutC) {                             // the twist, then your search, on the bag made bigger
      const z = ramp(t, T.rew1 - 0.1, T.lift);
      v.zoom = lerp(1, 1.42, z); v.fx = lerp(0, -30, z); v.fy = lerp(0, 10, z);
      v.lift = t < T.back ? ramp(t, T.lift, T.lift + 0.55) : 1 - ramp(t, T.back, T.back + 0.5);
      const rk = t < T.back ? lin(t, T.ring, T.ring + 0.45) : 1 - lin(t, T.back, T.back + 0.25);
      const dk = lin(t, T.dots0, T.dots1);
      v.eyes = lin(t, T.dots0 - 0.25, T.dots0);
      v.clear = t >= T.dots1 ? 1 : 0;
      v.over = (g2) => { ring(g2, v, rk, t < T.back ? lin(t, T.ring + 0.3, T.ring + 0.5) : 0); if (t >= T.dots0) dots(g2, v, dk, lin(t, T.dots1 + 0.08, T.dots1 + 0.3), t); };
      st.hall.dim = ramp(t, T.lift - 0.3, T.lift + 0.3);
    }
    if (t >= T.six && t < T.rew0 + 0.2) {                              // the empty belt and the question; it gives way as the night runs back
      const fadeQ = 1 - lin(t, T.rew0 - 0.02, T.rew0 + 0.18);
      const base = v.over;
      v.over = (g2) => { if (base) base(g2); g2.save(); g2.globalAlpha = fadeQ; question(g2, t); g2.restore(); };
      st.hall.dim = 0.6 * ramp(t, T.q - 0.2, T.q + 0.3) * fadeQ;
    }
    if (t >= T.cutEnd) {                                               // the last picture: frame 0, outlined
      v.over = (g2) => outlines(g2, v, ramp(t, T.white, T.white + 0.9), ramp(t, T.red, T.red + 0.8));
      st.hall.queue = queueAt(0); st.hall.bench = 0; st.hall.up = 1; st.hall.minutes = MIN0;
    }
    return st;
  }
  function question(g, t) {
    const k = lin(t, T.q - 0.05, T.q + 0.25);
    if (k <= 0) return;
    g.save(); g.globalAlpha = clamp(k * 3);
    g.font = '700 condensed 118px Bahn'; g.fillStyle = '#141a24'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const dy = 18 * (1 - outE(k * 2));
    g.fillText('DID A GUN', SCR.cx, SCR.cy - 62 + dy); g.fillText('GO PAST YOU?', SCR.cx, SCR.cy + 62 + dy);
    g.restore();
  }
  function sosLabel(g, t) {                                           // the name for it, shown, not said
    const k = lin(t, T.sos, T.sos + 0.35);
    if (k <= 0 || t >= T.cutC) return;
    g.save(); g.globalAlpha = clamp(k * 3);
    g.font = '700 condensed 92px Bahn'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const y = 452 + 14 * (1 - outE(k * 2));
    g.fillStyle = '#ffd640'; g.fillText('SATISFACTION', 520, y); g.fillStyle = '#ffffff'; g.fillText('OF SEARCH', 520, y + 92);
    g.restore();
  }

  // ------------------------------------------------------------------ the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); buildLayers(); times(); },
    run(t, b, S) {
      const g = S.g; K.clear(g);
      g.save();
      if (t >= T.cutS && t < T.cutA) setS(g, t);
      else if (t >= T.cutC && t < T.cutN) setC(g, t);
      else if (t >= T.cutN && t < T.cutBag) insertNote(g, t);
      else if (t >= T.cutBag && t < T.cutEnd) insertBag(g, t);
      else {
        if (t < T.cutS) K.cam(g, { s: 1 + 0.045 * ease(clamp(t / T.zoom0)), ox: 540, oy: 960 });   // a slow push in on the screen until the cut
        setA(g, t, stateA(t)); sosLabel(g, t);
      }
      g.restore();
    },
  });

  U.endcard();
  U.grain();
  C.start();
})();
