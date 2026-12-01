// Reel 61 Sent by Mistake: the picture (docs/script.md). One scene and one canvas: your phone at night, held above your
// face in bed under the ceiling fan, and everything on it (our own messenger, the fake credit text, the call, the pay
// screen and PIN pad, the reveal, our own bank app); one cut off the screen to Papa in the next room; then the end card.
// Every frame is a pure function of t (nothing kept between frames) and is sealed in g.save()/g.restore().
// Phone space: the screen is 720 x 1560 units; the camera maps a point of it to the frame (see cam()).
(() => {
  const { scene, canvas, clamp, lerp, noise1 } = C;
  const K = window.KIT, U = window.UI, M = window.Motion;
  const { clear, rrect, words } = K;
  C.fonts = ['400 44px Bahn', '600 44px Bahn', '700 40px Fred', '600 60px Brico', '700 60px Brico'];
  const TAU = Math.PI * 2;
  const st = (t, t0, p = 'default') => M.step(t - t0, p);
  const ramp = (t, a, b) => clamp((t - a) / (b - a));
  const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const win = (t, a, b, fi = 0.12, fo = 0.12) => clamp(Math.min((t - a) / fi + 1, (b - t) / fo + 1));   // 1 inside [a, b]

  // ---------------------------------------------------------------- the clock: every event hangs off the placed words
  const ws = (pid, i = 0) => { const w = words(pid); return w[Math.min(i, w.length - 1)].t0; };
  const we = (pid, i) => { const w = words(pid); return w[i == null ? w.length - 1 : Math.min(i, w.length - 1)].t1; };
  const END = C.bt('end');
  const E = {};
  E.b3 = we('v01') + 0.1;                        // ARRE I typed 50000 by mistake!!!
  E.typ1 = ws('v02', 3);                         // his "typing…" (from "dad's")
  E.b4 = ws('v02', 7) - 0.05;                    // Pls send back 45000 beta, urgent (during line 2, at "and he typed…")
  E.up = we('v02') + 0.35;                       // the notification slides up into the shade (HQ: up through v02)
  E.b5 = we('v02') + 0.05;                       // Beta?? pls, and the buzz, in the gap after line 2
  E.call = ws('v03', 2);                         // "wants": he calls
  E.decl = we('v03') - 0.05;                     // your thumb declines
  E.pay = E.decl + 0.32;                         // the pay screen
  E.pin = ws('v04') + 0.12;                      // the PIN pad rises on "Do you send it?"
  E.ring2 = we('v04') + 0.05;                    // he calls again: a banner whose ring runs out
  E.rev = ws('v05') - 0.18;                      // silence, then the shade comes down
  E.ring = ws('v05', 1);                         // "who": the red ring draws
  E.win = ws('v06', 6);                          // "win": the ring flares
  E.hdr = ws('v07', 1);                          // "bank": the real header beside the number
  E.bank = ws('v07', 9) - 0.12;                  // "your balance": the bank app
  E.chat = ws('v08') - 0.3;                      // back to his chat
  E.type0 = ws('v08', 1); E.type1 = ws('v09', 2);    // your reply types in…
  E.sent = ws('v09', 3);                         // …and sends on "call"
  E.t1 = E.sent + 0.4; E.t2 = E.t1 + 0.5; E.t3 = E.t2 + 0.25; E.t4 = E.t3 + 0.35;   // his typing… on, off, on, off
  E.papa = Math.max(E.t4 + 0.05, we('v09') + 0.3);   // Papa's chat; your question sends
  E.cut = E.papa + 1.15;                         // off the screen: Papa in the next room (after a second to read your question)
  E.back = Math.min(E.cut + 1.8, END - 1.9);     // back to the phone: "Who?", held at least 1.9 s before the card
  window.EV = E;                                 // for the stills and the reviews

  // ---------------------------------------------------------------- palette and type
  const P = {
    scr: '#0e121a', hdr: '#121722', ink: '#f2eee6', ink2: '#9ba3b1', ink3: '#5d6575', line: '#232a37',
    inB: '#262d3d', outB: '#ffd0a1', outInk: '#1e1a15',
    card: '#f6f3ec', cardInk: '#14161b', cardInk2: '#596070',
    red: '#ff3b1f', amber: '#f2a33a', leaf: '#2f6b3f', paper: '#f4f1ea',
    skin: '#8a573a', skinHi: '#c48b65', skinLo: '#4e2f1f',
  };
  const F = (g, size, w = 400, fam = 'Bahn') => { g.font = `${w} ${size}px ${fam}`; g.fontStretch = 'normal'; g.textBaseline = 'alphabetic'; };
  const NUM_SMS = '+91 58201 77345';            // the fake credit text's sender: a phone number (no Indian mobile starts with 5)
  const NUM_VIN = '+91 59930 52618';            // his chat
  const HDR = 'AX-NEEMBK-S';                    // how our invented bank's alerts are sent (TRAI's header format)

  // ---------------------------------------------------------------- our own emojis (no emoji font: drawn, like everything)
  function face(g, cx, cy, r) {
    const gr = g.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
    gr.addColorStop(0, '#ffe58a'); gr.addColorStop(1, '#f3b22a');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  }
  function eyes(g, cx, cy, r, dy = -0.18) {
    g.fillStyle = '#4a2c0e'; g.beginPath();
    g.ellipse(cx - r * 0.33, cy + r * dy, r * 0.1, r * 0.16, 0, 0, TAU); g.ellipse(cx + r * 0.33, cy + r * dy, r * 0.1, r * 0.16, 0, 0, TAU); g.fill();
  }
  const EMO = {
    plead(g, cx, cy, r) {                                        // a pleading face: big shiny eyes, raised brows, a small frown
      face(g, cx, cy, r);
      for (const sx of [-1, 1]) {
        g.fillStyle = '#3a220c'; g.beginPath(); g.ellipse(cx + sx * r * 0.34, cy - r * 0.02, r * 0.24, r * 0.3, 0, 0, TAU); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx + sx * r * 0.34 - r * 0.07, cy - r * 0.12, r * 0.09, r * 0.11, 0, 0, TAU); g.fill();
        g.strokeStyle = '#6a4210'; g.lineWidth = r * 0.08; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + sx * r * 0.18, cy - r * 0.42); g.lineTo(cx + sx * r * 0.5, cy - r * 0.52); g.stroke();
      }
      g.strokeStyle = '#4a2c0e'; g.lineWidth = r * 0.1; g.beginPath(); g.arc(cx, cy + r * 0.62, r * 0.2, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke();
    },
    smile(g, cx, cy, r) {
      face(g, cx, cy, r); eyes(g, cx, cy, r);
      g.strokeStyle = '#4a2c0e'; g.lineWidth = r * 0.12; g.lineCap = 'round';
      g.beginPath(); g.arc(cx, cy + r * 0.02, r * 0.5, 0.22 * Math.PI, 0.78 * Math.PI); g.stroke();
    },
    sweat(g, cx, cy, r) {
      face(g, cx, cy, r);
      g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip();
      const gb = g.createLinearGradient(0, cy - r, 0, cy + r * 0.1);
      gb.addColorStop(0, 'rgba(70,130,230,0.95)'); gb.addColorStop(1, 'rgba(70,130,230,0)');
      g.fillStyle = gb; g.fillRect(cx - r, cy - r, 2 * r, r * 1.1); g.restore();
      eyes(g, cx, cy, r, -0.1);
      g.fillStyle = '#4a2c0e'; g.beginPath(); g.ellipse(cx, cy + r * 0.45, r * 0.22, r * 0.17, 0, 0, TAU); g.fill();
      g.fillStyle = '#7fc4ff'; g.beginPath(); g.moveTo(cx + r * 0.78, cy - r * 0.55);
      g.quadraticCurveTo(cx + r * 1.08, cy - r * 0.1, cx + r * 0.9, cy + r * 0.02); g.quadraticCurveTo(cx + r * 0.6, cy - r * 0.05, cx + r * 0.78, cy - r * 0.55); g.fill();
    },
    heart(g, cx, cy, r) {
      g.fillStyle = '#e8304a'; g.beginPath(); g.moveTo(cx, cy + r * 0.85);
      g.bezierCurveTo(cx - r * 1.35, cy - r * 0.1, cx - r * 0.6, cy - r * 1.05, cx, cy - r * 0.38);
      g.bezierCurveTo(cx + r * 0.6, cy - r * 1.05, cx + r * 1.35, cy - r * 0.1, cx, cy + r * 0.85); g.fill();
    },
    pray(g, cx, cy, r) {                                         // two hands pressed at the fingertips, wrists apart
      r *= 1.12;
      for (const s of [-1, 1]) {
        const gr = g.createLinearGradient(cx + s * r * 0.7, 0, cx, 0);
        gr.addColorStop(0, s < 0 ? '#f4bd38' : '#e6a224'); gr.addColorStop(1, s < 0 ? '#ffd968' : '#f5b934');
        g.fillStyle = gr; g.beginPath();
        g.moveTo(cx, cy - r * 0.98);
        g.quadraticCurveTo(cx + s * r * 0.52, cy - r * 0.72, cx + s * r * 0.64, cy + r * 0.2);
        g.lineTo(cx + s * r * 0.38, cy + r * 0.52); g.lineTo(cx + s * r * 0.05, cy + r * 0.02); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(140,80,6,0.75)'; g.lineWidth = r * 0.07;
        g.beginPath(); g.moveTo(cx + s * r * 0.14, cy - r * 0.7); g.lineTo(cx + s * r * 0.32, cy - r * 0.08); g.stroke();
        g.fillStyle = '#4b9be0'; g.beginPath();
        g.moveTo(cx + s * r * 0.64, cy + r * 0.2); g.lineTo(cx + s * r * 0.84, cy + r * 0.46); g.lineTo(cx + s * r * 0.54, cy + r * 0.8); g.lineTo(cx + s * r * 0.32, cy + r * 0.54); g.closePath(); g.fill();
      }
    },
  };
  // text with inline emoji tokens: "beta {plead}"
  const toks = (s) => s.split(/(\{\w+\})/).filter(Boolean);
  const isEmo = (s) => /^\{(\w+)\}$/.exec(s);
  function richW(g, s, size) { let w = 0; for (const k of toks(s)) { const m = isEmo(k); w += m ? size * 1.1 : g.measureText(k).width; } return w; }
  function rich(g, s, x, y, size) {
    for (const k of toks(s)) {
      const m = isEmo(k);
      if (m) { g.save(); EMO[m[1]](g, x + size * 0.55, y - size * 0.34, size * 0.46); g.restore(); x += size * 1.1; }   // sealed: an emoji never changes the text's colour
      else { g.fillText(k, x, y); x += g.measureText(k).width; }
    }
  }
  function wrapRich(g, s, maxW, size) {
    const out = []; let line = '';
    for (const w of s.split(' ')) { const t2 = line ? line + ' ' + w : w; if (richW(g, t2, size) > maxW && line) { out.push(line); line = w; } else line = t2; }
    if (line) out.push(line); return out;
  }

  // ---------------------------------------------------------------- the phone's screens (phone units)
  const SW = 720, SH = 1560;
  const BAL = '₹61,240.50';                                               // your balance: before, and after the fake "credit"
  function statusBar(g, dark) {
    const c = dark ? '#ece8e0' : '#1b1d22';
    F(g, 30, 600); g.fillStyle = c; g.fillText('11:47', 52, 42);
    g.fillStyle = c;                                                       // signal bars, wifi, battery
    for (let i = 0; i < 4; i++) g.fillRect(520 + i * 13, 40 - 8 - i * 6, 9, 8 + i * 6);
    g.strokeStyle = c; g.lineWidth = 3; rrect(g, 600, 18, 62, 28, 8); g.stroke(); g.fillRect(604, 22, 38, 20); g.fillRect(664, 27, 5, 10);
  }
  function avatar(g, x, y, r, kind) {
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    if (kind === 'papa') {                                                 // a small photo of Papa: glasses and a moustache
      g.fillStyle = '#6d8fa8'; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      g.fillStyle = '#5e5d45'; g.beginPath(); g.ellipse(x, y + r * 1.05, r * 0.95, r * 0.62, 0, 0, TAU); g.fill();
      g.fillStyle = '#8a573a'; g.beginPath(); g.ellipse(x, y - r * 0.02, r * 0.44, r * 0.54, 0, 0, TAU); g.fill();
      g.fillStyle = '#b9b7b2'; g.beginPath(); g.ellipse(x - r * 0.42, y - r * 0.2, r * 0.1, r * 0.22, 0, 0, TAU); g.ellipse(x + r * 0.42, y - r * 0.2, r * 0.1, r * 0.22, 0, 0, TAU); g.fill();
      g.strokeStyle = '#1d1d1f'; g.lineWidth = r * 0.07; rrect(g, x - r * 0.36, y - r * 0.14, r * 0.3, r * 0.2, r * 0.06); g.stroke(); rrect(g, x + r * 0.06, y - r * 0.14, r * 0.3, r * 0.2, r * 0.06); g.stroke();
      g.fillStyle = '#8f8a82'; g.beginPath(); g.ellipse(x, y + r * 0.2, r * 0.26, r * 0.08, 0, 0, TAU); g.fill();
      g.fillStyle = '#a7a39c'; g.beginPath(); g.ellipse(x, y - r * 0.5, r * 0.3, r * 0.1, 0, Math.PI, TAU); g.fill();
    } else {                                                               // an unsaved number: a plain silhouette
      g.fillStyle = '#3a4357'; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      g.fillStyle = '#8994aa'; g.beginPath(); g.arc(x, y - r * 0.18, r * 0.36, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(x, y + r * 0.78, r * 0.68, r * 0.5, 0, 0, TAU); g.fill();
    }
    g.restore();
  }
  function chatHeader(g, name, sub, kind) {
    g.fillStyle = P.hdr; g.fillRect(0, 0, SW, 210);
    g.strokeStyle = P.ink2; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(58, 112); g.lineTo(38, 132); g.lineTo(58, 152); g.stroke();
    avatar(g, 124, 132, 46, kind);
    F(g, 44, 600); g.fillStyle = P.ink; rich(g, name, 190, 128, 44);
    if (sub) { F(g, 27, 400); g.fillStyle = P.ink2; g.fillText(sub, 190, 172); }
    g.fillStyle = P.line; g.fillRect(0, 208, SW, 2);
  }
  function stackH(g, t, msgs) {                                            // how tall a list of messages stands at t
    let h = 0;
    for (const m of msgs) {
      if (t < m.at - 0.001) continue;
      if (m.chip) { h += 64; continue; }
      F(g, BSZ, m.side === 'out' ? 600 : 400); h += wrapRich(g, m.text, BMAX, BSZ).length * BLH + 40 + 18;
    }
    return h;
  }
  // a chat's messages: [{side, text, at} or {chip, at}]; returns the y below the last one shown
  const BSZ = 44, BLH = 54, BMAX = 500;
  function bubbles(g, t, msgs, y0) {
    let y = y0;
    for (const m of msgs) {
      if (t < m.at - 0.001) continue;
      if (m.chip) { F(g, 26, 600); g.fillStyle = P.ink3; const cw = g.measureText(m.chip).width; g.fillText(m.chip, SW / 2 - cw / 2, y + 38); y += 64; continue; }
      F(g, BSZ, m.side === 'out' ? 600 : 400);
      const lines = wrapRich(g, m.text, BMAX, BSZ);
      const tw = Math.max(...lines.map((l) => richW(g, l, BSZ)));
      const w = tw + 56, h = lines.length * BLH + 40;
      const x = m.side === 'out' ? SW - 28 - w : 28;
      const p = m.at <= 0 ? 1 : st(t, m.at, 'snappy');
      const s = lerp(0.82, 1, p), a = clamp(p * 3) * (m.fade ?? 1);
      g.save(); g.globalAlpha *= a;
      const ax = m.side === 'out' ? x + w : x, ay = y;
      g.translate(ax, ay); g.scale(s, s); g.translate(-ax, -ay);
      g.fillStyle = m.side === 'out' ? P.outB : P.inB;
      rrect(g, x, y, w, h, 30); g.fill();
      g.beginPath();                                                       // the tail
      if (m.side === 'out') { g.moveTo(x + w - 26, y); g.lineTo(x + w + 14, y); g.lineTo(x + w - 6, y + 26); }
      else { g.moveTo(x + 26, y); g.lineTo(x - 14, y); g.lineTo(x + 6, y + 26); }
      g.fill();
      g.fillStyle = m.side === 'out' ? P.outInk : P.ink;
      lines.forEach((l, i) => rich(g, l, x + 28, y + 20 + BSZ * 0.82 + i * BLH, BSZ));
      g.restore();
      y += h + 18;
    }
    return y;
  }
  function typingDots(g, t, x, y, a = 1) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a;
    g.fillStyle = P.inB; rrect(g, x, y, 132, 74, 30); g.fill();
    for (let i = 0; i < 3; i++) {
      const b = 0.5 + 0.5 * Math.sin(t * 7 - i * 0.9);
      g.fillStyle = `rgba(242,238,230,${0.35 + 0.55 * b})`; g.beginPath(); g.arc(x + 38 + i * 28, y + 37 - b * 6, 9, 0, TAU); g.fill();
    }
    g.restore();
  }
  function inputBar(g, typed, caret) {
    g.fillStyle = P.hdr; g.fillRect(0, 1420, SW, 140);
    g.fillStyle = '#1d2330'; rrect(g, 24, 1440, 560, 92, 46); g.fill();
    F(g, 38, typed ? 600 : 400); g.fillStyle = typed ? P.ink : P.ink3;
    g.save(); rrect(g, 24, 1440, 560, 92, 46); g.clip();
    const txt = typed || 'Message';
    const w = richW(g, txt, 38), x = Math.min(58, 560 - 30 - w);
    rich(g, txt, x, 1499, 38);
    if (caret) { g.fillStyle = '#ffd0a1'; g.fillRect(x + w + 4, 1462, 4, 48); }
    g.restore();
    g.fillStyle = typed ? P.outB : '#2b3344'; g.beginPath(); g.arc(655, 1486, 46, 0, TAU); g.fill();
    g.fillStyle = typed ? P.outInk : P.ink2; g.beginPath(); g.moveTo(636, 1466); g.lineTo(680, 1486); g.lineTo(636, 1506); g.lineTo(643, 1486); g.closePath(); g.fill();
  }
  // the credit text, as a notification card (in the heads-up banner and in the shade)
  const SMS_BODY = 'Rs.50,000.00 credited to your A/c XX4821 by UPI.';
  const SMS_REAL = 'Rs.10.00 debited from A/c XX4821 to Raju Tea Stall. Avl Bal Rs.61,240.50';   // your bank's real last text
  function smsCard(g, x, y, w, o = {}) {
    const pad = 30, sz = o.size || 44, tsz = o.tsize || 46;
    const sender = o.sender || NUM_SMS, body = o.body || SMS_BODY;
    F(g, sz, 400); const lines = wrapRich(g, body, w - 2 * pad, sz);
    const h = pad + 34 + 14 + tsz + 12 + lines.length * (sz * 1.22) + pad - 6;
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 30; g.shadowOffsetY = 10;
    g.fillStyle = P.card; rrect(g, x, y, w, h, 34); g.fill(); g.restore();
    g.fillStyle = P.amber; rrect(g, x + pad, y + pad - 2, 40, 40, 11); g.fill();               // our messages app's icon
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + pad + 20, y + pad + 16, 12, 9, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(x + pad + 13, y + pad + 21); g.lineTo(x + pad + 9, y + pad + 30); g.lineTo(x + pad + 20, y + pad + 24); g.fill();
    F(g, 28, 400); g.fillStyle = P.cardInk2; g.fillText(o.when || 'Messages  ·  now', x + pad + 56, y + pad + 28);
    const ty = y + pad + 34 + 14 + tsz * 0.8;
    F(g, tsz, 600); g.fillStyle = P.cardInk; g.fillText(sender, x + pad, ty);
    const tw = g.measureText(sender).width;
    F(g, sz, 400); g.fillStyle = '#272b33';
    lines.forEach((l, i) => rich(g, l, x + pad, ty + 12 + sz * 1.05 + i * sz * 1.22, sz));
    return { h, tx: x + pad, ty, tw, tsz };
  }
  const KB_H = 520;
  const KBU = (t) => st(t, E.type0 - 0.4, 'snappy') * (1 - st(t, E.sent + 0.2, 'snappy'));   // how far the keyboard is up
  function vinodChat(g, t, o = {}) {
    g.fillStyle = P.scr; g.fillRect(0, 0, SW, SH);
    const kb = o.reply ? KBU(t) : 0;
    g.save(); g.beginPath(); g.rect(0, 210, SW, SH); g.clip();            // the messages live below the header: nothing of them can show above it
    g.translate(0, -330 * kb);                                            // they scroll up while the keyboard is up
    F(g, 26, 600); g.fillStyle = P.ink3; const tw = g.measureText('TODAY').width; g.fillText('TODAY', SW / 2 - tw / 2, 262);
    const msgs = [
      { side: 'in', text: 'Beta, Vinod uncle here {smile} papa\'s friend', at: 0 },
      { side: 'in', text: 'I owe papa 5000, he said send it to you', at: 0 },
      { side: 'in', text: 'ARRE I typed 50000 by mistake!!! {sweat}', at: E.b3 },
      { side: 'in', text: 'Pls send back 45000 beta {plead}{plead} urgent', at: E.b4 },
      { side: 'in', text: 'Beta?? pls', at: E.b5 },
      ...(o.reply ? [{ side: 'out', text: 'Uncle, please call your bank {smile}', at: E.sent }] : []),
    ];
    const y = bubbles(g, t, msgs, 300);
    const typ = o.reply ? Math.max(win(t, E.t1, E.t2, 0.1, 0.1), win(t, E.t3, E.t4, 0.1, 0.1)) : Math.max(win(t, E.typ1, E.b4 - 0.05, 0.12, 0.05), win(t, E.b4 + 0.35, E.b5 - 0.05, 0.1, 0.05));
    typingDots(g, t, 28, y, typ);
    g.restore();
    chatHeader(g, 'Vinod', NUM_VIN + '  ·  not in contacts', 'unsaved');
    if (o.reply) {
      const n = clamp((t - E.type0) / (E.type1 - E.type0));
      const full = 'Uncle, please call your bank {smile}'; const parts = full.split(' ');
      const typed = t < E.sent ? parts.slice(0, Math.round(n * parts.length)).join(' ') : '';
      g.save(); g.translate(0, -KB_H * kb); inputBar(g, typed, t < E.sent && Math.floor(t * 2.5) % 2 === 0); g.restore();
      keyboard(g, kb);
    } else inputBar(g, '', false);
  }
  const KROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], KW = 64, KH = 92;
  const keyAt = (ch) => {                                                  // a key's centre with the keyboard up
    for (let ri = 0; ri < 3; ri++) { const row = KROWS[ri], i = row.indexOf(ch); if (i < 0) continue;
      const x0 = (SW - (row.length * KW + (row.length - 1) * 8)) / 2; return { x: x0 + i * (KW + 8) + KW / 2, y: SH - KB_H + 24 + ri * (KH + 14) + KH / 2 }; }
    return { x: SW / 2, y: SH - KB_H + 24 + 3 * (KH + 14) + KH / 2 };
  };
  function keyboard(g, kb) {
    if (kb <= 0.001) return;
    const y0 = SH - KB_H * kb;
    g.fillStyle = '#181c25'; g.fillRect(0, y0, SW, KB_H + 40);
    F(g, 38, 400);
    KROWS.forEach((row, ri) => {
      const x0 = (SW - (row.length * KW + (row.length - 1) * 8)) / 2;
      [...row].forEach((ch, ci) => {
        const x = x0 + ci * (KW + 8), y = y0 + 24 + ri * (KH + 14);
        g.fillStyle = '#323a4b'; rrect(g, x, y, KW, KH, 12); g.fill();
        g.fillStyle = '#e9e5dd'; const w = g.measureText(ch).width; g.fillText(ch, x + KW / 2 - w / 2, y + KH / 2 + 13);
      });
    });
    const yb = y0 + 24 + 3 * (KH + 14);
    const y3 = y0 + 24 + 2 * (KH + 14);                                    // shift and backspace either side of z…m
    g.fillStyle = '#262c39'; rrect(g, 16, y3, 86, KH, 12); g.fill(); rrect(g, SW - 102, y3, 86, KH, 12); g.fill();
    F(g, 40, 600); g.fillStyle = '#c4bfb5'; g.fillText('⇧', 46, y3 + 62); g.fillText('⌫', SW - 78, y3 + 62);
    g.fillStyle = '#262c39'; rrect(g, 16, yb, 110, KH, 12); g.fill(); rrect(g, SW - 126, yb, 110, KH, 12); g.fill();
    g.fillStyle = '#323a4b'; rrect(g, 136, yb, 72, KH, 12); g.fill(); rrect(g, 218, yb, SW - 436, KH, 12); g.fill(); rrect(g, SW - 208, yb, 72, KH, 12); g.fill();
    F(g, 30, 600); g.fillStyle = '#c4bfb5'; g.fillText('?123', 38, yb + 58);
    F(g, 40, 600); g.fillText(',', 164, yb + 56); g.fillText('.', SW - 180, yb + 56); g.fillText('⏎', SW - 92, yb + 60);
  }
  function papaChat(g, t) {
    g.fillStyle = P.scr; g.fillRect(0, 0, SW, SH);
    const msgs = [
      { chip: 'YESTERDAY', at: 0 },
      { side: 'in', text: 'Fees paid na?', at: 0 },
      { side: 'out', text: 'Yes papa', at: 0 },
      { chip: 'TODAY', at: 0 },
      { side: 'in', text: 'Did you eat, beta?', at: 0 },
      { side: 'out', text: 'Yes papa {smile}', at: 0 },
      { side: 'out', text: 'Papa, who\'s Vinod uncle?', at: E.papa + 0.25 },
      { side: 'in', text: 'Who?', at: E.back },
    ];
    const typ = win(t, E.back + 0.9, END + 1, 0.12, 0.1);               // and he's typing again
    const y0 = 1400 - stackH(g, t, msgs) - (t > E.back + 0.9 ? 92 : 0);
    g.save(); g.beginPath(); g.rect(0, 210, SW, SH); g.clip();
    const yb = bubbles(g, t, msgs, y0);
    typingDots(g, t, 28, yb, typ);
    g.restore();
    chatHeader(g, 'Papa {heart}', 'online', 'papa');
    inputBar(g, '', false);
  }
  function callScreen(g, t) {
    const gr = g.createLinearGradient(0, 0, 0, SH); gr.addColorStop(0, '#202839'); gr.addColorStop(1, '#0c0f16');
    g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
    F(g, 30, 600); g.fillStyle = P.ink2; const l = 'Incoming call'; g.fillText(l, SW / 2 - g.measureText(l).width / 2, 250);
    F(g, 60, 600); g.fillStyle = P.ink; const nw = g.measureText(NUM_VIN).width; g.fillText(NUM_VIN, SW / 2 - nw / 2, 340);
    F(g, 34, 400); g.fillStyle = P.ink2; const ml = 'Mobile  ·  India'; g.fillText(ml, SW / 2 - g.measureText(ml).width / 2, 400);
    for (let k = 0; k < 3; k++) {                                         // the ring pulses outward
      const ph = ((t - E.call) * 0.85 + k / 3) % 1;
      g.strokeStyle = `rgba(160,190,255,${(1 - ph) * 0.4})`; g.lineWidth = 6; g.beginPath(); g.arc(SW / 2, 700, 130 + ph * 190, 0, TAU); g.stroke();
    }
    avatar(g, SW / 2, 700, 130, 'unsaved');
    for (const [x, c, rot, lab] of [[230, '#2fb067', 2.36, 'Accept'], [490, '#e8423a', 0, 'Decline']]) {
      g.fillStyle = c; g.beginPath(); g.arc(x, 1300, 76, 0, TAU); g.fill();
      g.save(); g.translate(x, 1300); g.rotate(rot); phoneGlyph(g, 30); g.restore();
      F(g, 30, 400); g.fillStyle = P.ink2; g.fillText(lab, x - g.measureText(lab).width / 2, 1430);
    }
  }
  function phoneGlyph(g, r) {                                              // a handset
    g.fillStyle = '#fff'; g.beginPath();
    g.moveTo(-r, -r * 0.35); g.quadraticCurveTo(0, -r * 0.9, r, -r * 0.35); g.lineTo(r, -r * 0.05); g.lineTo(r * 0.55, r * 0.15); g.lineTo(r * 0.45, -r * 0.22);
    g.quadraticCurveTo(0, -r * 0.4, -r * 0.45, -r * 0.22); g.lineTo(-r * 0.55, r * 0.15); g.lineTo(-r, -r * 0.05); g.closePath(); g.fill();
  }
  function payScreen(g, t) {                                               // (the status bar is drawn over it, fixed: it doesn't slide with the sheet)
    g.fillStyle = P.paper; g.fillRect(0, 0, SW, SH);
    g.fillStyle = P.leaf; g.fillRect(0, 0, SW, 210);
    F(g, 44, 600, 'Brico'); g.fillStyle = '#fff'; g.fillText('Pay', 96, 150);
    g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(58, 112); g.lineTo(38, 132); g.lineTo(58, 152); g.stroke();
    avatar(g, SW / 2, 300, 62, 'unsaved');
    F(g, 42, 600); g.fillStyle = '#1b1e24'; const pn = 'VINOD KUMAR'; g.fillText(pn, SW / 2 - g.measureText(pn).width / 2, 414);   // the bank-registered name a pay screen shows
    F(g, 30, 400); g.fillStyle = '#6b7280'; g.fillText(NUM_VIN, SW / 2 - g.measureText(NUM_VIN).width / 2, 456);
    F(g, 124, 700, 'Brico'); g.fillStyle = '#121418'; const a = '₹45,000'; g.fillText(a, SW / 2 - g.measureText(a).width / 2, 700);
    F(g, 30, 400); g.fillStyle = '#6b7280'; const fr = 'from Neem Bank  ··4821'; g.fillText(fr, SW / 2 - g.measureText(fr).width / 2, 758);
    g.strokeStyle = '#d6d2c8'; g.lineWidth = 3; rrect(g, 60, 830, SW - 120, 96, 24); g.stroke();
    F(g, 34, 400); g.fillStyle = '#9aa0a9'; g.fillText('Add a note', 96, 890);
    g.fillStyle = P.leaf; rrect(g, 60, 1300, SW - 120, 120, 60); g.fill();
    F(g, 44, 600, 'Brico'); g.fillStyle = '#fff'; const pb = 'Pay ₹45,000'; g.fillText(pb, SW / 2 - g.measureText(pb).width / 2, 1376);
  }
  function askLabel(g, t) {                                                // "Do you send it?": the question on screen for anyone muted, in the marker
    const a = clamp((t - ws('v04') + 0.02) / 0.2) * (1 - clamp((t - E.rev + 0.12) / 0.12));
    if (a <= 0) return;
    F(g, 60, 700, 'Fred'); const q = 'Do you send it?';
    g.save(); g.globalAlpha *= a; g.translate(SW / 2, 556); g.rotate(-0.03); g.fillStyle = P.red; g.fillText(q, -g.measureText(q).width / 2, 0); g.restore();
  }
  function pinPad(g, t, k) {
    if (k <= 0) return;
    const y0 = lerp(SH + 20, 800, k);
    g.save(); g.shadowColor = 'rgba(0,0,0,0.25)'; g.shadowBlur = 40; g.fillStyle = '#ffffff'; rrect(g, 0, y0, SW, SH - y0 + 80, 44); g.fill(); g.restore();
    F(g, 38, 600); g.fillStyle = '#1b1e24'; const l = 'Enter UPI PIN'; g.fillText(l, SW / 2 - g.measureText(l).width / 2, y0 + 82);
    for (let i = 0; i < 6; i++) { g.strokeStyle = '#9aa1ad'; g.lineWidth = 4; g.beginPath(); g.arc(SW / 2 - 175 + i * 70, y0 + 150, 15, 0, TAU); g.stroke(); }
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'];
    keys.forEach((kk, i) => {
      const cx = 140 + (i % 3) * 220, cy = y0 + 270 + Math.floor(i / 3) * 140;
      g.fillStyle = '#f1f2f4'; rrect(g, cx - 90, cy - 56, 180, 112, 26); g.fill();
      F(g, 52, 600); g.fillStyle = '#1b1e24'; g.fillText(kk, cx - g.measureText(kk).width / 2, cy + 18);
    });
  }
  function callBanner(g, t) {                                              // he calls again over the PIN pad, a heads-up banner, until it rings out
    const k = st(t, E.ring2, 'snappy') * (1 - st(t, E.rev - 0.1, 'snappy'));
    if (k <= 0.001) return;
    const y = lerp(-200, 24, k);
    g.save(); g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 24; g.fillStyle = '#20283a'; rrect(g, 20, y, SW - 40, 150, 34); g.fill(); g.restore();
    avatar(g, 92, y + 75, 44, 'unsaved');
    F(g, 38, 600); g.fillStyle = P.ink; g.fillText(NUM_VIN, 156, y + 68);
    F(g, 28, 400); g.fillStyle = P.ink2; g.fillText('Incoming call', 156, y + 112);
    g.fillStyle = '#2fb067'; g.beginPath(); g.arc(548, y + 75, 40, 0, TAU); g.fill();
    g.save(); g.translate(548, y + 75); g.rotate(2.36); phoneGlyph(g, 17); g.restore();
    g.fillStyle = '#e8423a'; g.beginPath(); g.arc(640, y + 75, 40, 0, TAU); g.fill();
    g.save(); g.translate(640, y + 75); phoneGlyph(g, 17); g.restore();
  }
  function bankApp(g, t) {
    g.fillStyle = P.paper; g.fillRect(0, 0, SW, SH);
    g.fillStyle = P.leaf; g.fillRect(0, 0, SW, 230);
    statusBar(g, true);
    leaf(g, 76, 142, 30);
    F(g, 46, 600, 'Brico'); g.fillStyle = '#fff'; g.fillText('Neem Bank', 124, 158);
    g.fillStyle = '#ffffff'; rrect(g, 28, 270, SW - 56, 330, 34); g.fill();
    F(g, 32, 400); g.fillStyle = '#6b7280'; g.fillText('Savings  ··4821', 62, 336); g.fillText('Available balance', 62, 420);
    F(g, 100, 700, 'Brico'); g.fillStyle = '#121418'; g.fillText(BAL, 58, 540);
    F(g, 30, 600); g.fillStyle = '#6b7280'; g.fillText('RECENT', 40, 680);
    const rows = [['Raju Tea Stall', 'Today, 7:42 pm', '−₹10.00'], ['Mobile recharge', 'Yesterday', '−₹299.00'], ['College canteen', 'Yesterday', '−₹60.00']];
    rows.forEach(([a, b, c], i) => {
      const y = 720 + i * 150;
      g.fillStyle = '#ffffff'; rrect(g, 28, y, SW - 56, 132, 26); g.fill();
      F(g, 38, 600); g.fillStyle = '#1b1e24'; g.fillText(a, 62, y + 58);
      F(g, 28, 400); g.fillStyle = '#7b8290'; g.fillText(b, 62, y + 100);
      F(g, 38, 600); g.fillStyle = '#1b1e24'; g.fillText(c, SW - 62 - g.measureText(c).width, y + 76);
    });
  }
  function leaf(g, x, y, r) {                                              // Neem Bank's mark: a neem leaf
    g.save(); g.translate(x, y); g.rotate(-0.6);
    g.fillStyle = '#d9f0c9'; g.beginPath(); g.moveTo(0, -r * 1.3);
    g.quadraticCurveTo(r * 0.9, -r * 0.2, 0, r * 1.3); g.quadraticCurveTo(-r * 0.9, -r * 0.2, 0, -r * 1.3); g.fill();
    g.strokeStyle = P.leaf; g.lineWidth = r * 0.12; g.beginPath(); g.moveTo(0, -r); g.lineTo(0, r * 1.1); g.stroke();
    g.restore();
  }

  // ---------------------------------------------------------------- the red marker (hand-drawn: wobbly, drawn on)
  function ring(g, cx, cy, rx, ry, p, seed = 1) {
    if (p <= 0) return;
    g.save(); g.strokeStyle = P.red; g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round';
    const a0 = -2.5, tot = TAU * 1.1, n = 90; g.beginPath();
    for (let i = 0; i <= Math.ceil(n * p); i++) {
      const u = Math.min(i / n, p), a = a0 + tot * u, wob = 1 + 0.035 * Math.sin(u * 9 + seed) + 0.05 * u;
      const x = cx + Math.cos(a) * rx * wob, y = cy + Math.sin(a) * ry * wob;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke(); g.restore();
  }
  function stroke(g, pts, p, w = 10, col = P.red) {                                     // a polyline drawn on over p
    if (p <= 0) return;
    let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let left = L * p; g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]);
    for (let i = 1; i < pts.length && left > 0; i++) { const k = Math.min(1, left / seg[i - 1]); g.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)); left -= seg[i - 1]; }
    g.stroke(); g.restore();
  }
  const tick = (g, x, y, s, p, col = '#2fbf62') => stroke(g, [[x, y], [x + s * 0.36, y + s * 0.4], [x + s, y - s * 0.55]], p, 11, col);
  const cross = (g, x, y, s, p) => { stroke(g, [[x, y], [x + s, y + s]], clamp(p * 2), 11); stroke(g, [[x + s, y], [x, y + s]], clamp(p * 2 - 1), 11); };

  // ---------------------------------------------------------------- the shade: the credit text comes back, and the reveal
  function shadeReveal(g, t) {
    const k = st(t, E.rev - 0.08, 'default');
    if (k <= 0.001) return;
    g.save();
    g.fillStyle = `rgba(9,11,17,${k})`; g.fillRect(0, 0, SW, lerp(0, SH, k));
    const y = lerp(-420, 150, k);
    const c = smsCard(g, 26, y, SW - 52, { size: 46, tsize: 52, when: 'Messages  ·  11:46 pm' });
    // under it in the shade, the last text your bank really sent: the chai at 7:42 pm, from its name, with your balance
    const lift = st(t, E.hdr, 'snappy');                                 // dim until "Your bank…": the fake is the one to look at
    g.save(); g.globalAlpha *= lerp(0.42, 1, lift);
    const ry = y + c.h + 96;                                              // a gap for the green label
    const r = smsCard(g, 26, ry, SW - 52, { size: 46, tsize: 52, when: 'Messages  ·  7:42 pm', sender: HDR, body: SMS_REAL });
    g.restore();
    // "Look who sent that text.": the ring round the sender
    const pr = clamp((t - E.ring) / 0.55);
    const rcx = c.tx + c.tw / 2, rcy = c.ty - c.tsz * 0.3;
    const flare = t > E.win ? Math.exp(-(t - E.win) * 2.2) : 0;           // "you win": the ring flares and goes over itself again
    if (flare > 0.01) {
      g.save(); g.shadowColor = 'rgba(255,90,50,0.9)'; g.shadowBlur = 40 * flare; g.globalAlpha = 0.9 * flare;
      ring(g, rcx, rcy, c.tw / 2 + 56, c.tsz * 0.74, 1, 5); g.restore();
    }
    ring(g, rcx, rcy, c.tw / 2 + 50, c.tsz * 0.66, sm(pr), 2);
    ring(g, rcx, rcy, c.tw / 2 + 60, c.tsz * 0.76, sm(clamp((t - E.win) / 0.5)), 6);
    const aw = clamp((t - E.win + 0.05) / 0.25) * (1 - clamp((t - E.hdr - 0.25) / 0.2));  // "you win!", gold, in the gap below the fake, until its green label takes the spot
    if (aw > 0) { F(g, 54, 700, 'Fred'); g.save(); g.globalAlpha *= aw; g.fillStyle = '#ffbf2e'; g.fillText('spotted it? you win!', 52, ry - 22); g.restore(); }
    // the words, for anyone watching muted: with the ring, "a phone number" just above the fake's sender
    const a1 = clamp((t - E.ring - 0.3) / 0.3);
    if (a1 > 0) {
      F(g, 54, 700, 'Fred'); g.save(); g.globalAlpha *= a1; g.fillStyle = P.red; g.fillText('a phone number', 52, y - 30); g.restore();
    }
    // "Your bank never texts from a phone number": a cross by the phone number; a tick by the bank's name, and its words
    if (t > E.hdr) {
      cross(g, rcx + c.tw / 2 + 90, rcy - 24, 46, sm(clamp((t - E.hdr) / 0.4)));
      tick(g, r.tx + r.tw + 40, r.ty - 22, 58, sm(clamp((t - E.hdr - 0.35) / 0.35)));
      const a2 = clamp((t - E.hdr - 0.45) / 0.3);
      F(g, 54, 700, 'Fred'); g.save(); g.globalAlpha *= a2; g.fillStyle = '#2fbf62'; g.fillText("your bank's name", 52, ry - 22); g.restore();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- the hand (phone units: it moves with the phone)
  // The room is dark and the screen lights the hand from in front, so the skin facing you sits in shade, rimmed cool
  // where the glass lights it, and nails catch the light.
  const SK = { deep: '#3a2217', base: '#5c3826', mid: '#7a4a32', lit: '#9d6647', rim: 'rgba(185,208,255,0.6)', nail: '#c19a88', nailHi: '#e2c4b6' };
  function fingertips(g) {                                                 // your fingers round the phone's left edge, in shadow
    g.fillStyle = '#1c100a';                                               // the back of your hand beyond the edge
    g.beginPath(); g.moveTo(-22, 700); g.bezierCurveTo(-118, 730, -152, 940, -132, 1180); g.lineTo(-22, 1180); g.closePath(); g.fill();
    for (const [y, w, over, tilt] of [[748, 96, 14, -0.06], [842, 100, 20, -0.02], [940, 96, 15, 0.03], [1034, 84, 7, 0.08]]) {
      g.save(); g.translate(-22, y + w / 2); g.rotate(tilt);
      const gr = g.createLinearGradient(-100, 0, over, 0); gr.addColorStop(0, '#26150d'); gr.addColorStop(0.72, SK.base); gr.addColorStop(1, SK.mid);
      g.fillStyle = gr; rrect(g, -104, -w / 2, 104 + over, w, w / 2); g.fill();
      g.strokeStyle = 'rgba(14,7,4,0.55)'; g.lineWidth = 3;                // the last knuckle's crease
      g.beginPath(); g.moveTo(-50, -w * 0.34); g.quadraticCurveTo(-44, 0, -50, w * 0.34); g.stroke();
      g.strokeStyle = SK.rim; g.lineWidth = 3; g.beginPath(); g.arc(over - w / 2, 0, w / 2 - 2, -1.05, 1.05); g.stroke();   // the screen's light on the tip
      g.restore();
    }
  }
  function palm(g) {                                                       // the heel of your hand under the phone's lower right
    const gr = g.createLinearGradient(700, 1400, 980, 1900); gr.addColorStop(0, SK.base); gr.addColorStop(1, SK.deep);
    g.fillStyle = gr; g.beginPath(); g.moveTo(560, 1700); g.bezierCurveTo(640, 1520, 760, 1400, 880, 1330);
    g.bezierCurveTo(990, 1290, 1050, 1420, 1060, 1560); g.lineTo(1120, 2200); g.lineTo(520, 2200); g.closePath(); g.fill();
    g.strokeStyle = SK.rim; g.lineWidth = 4; g.beginPath(); g.moveTo(700, 1470); g.bezierCurveTo(780, 1390, 860, 1340, 900, 1325); g.stroke();
  }
  function thumb(g, tip, press) {                                          // in from the phone's right edge: two joints and a nail
    const B = { x: 830, y: 1380 };                                         // where it leaves the edge and joins the palm
    const dx = tip.x - B.x, dy = tip.y - B.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const Kx = B.x + dx * 0.48 + nx * 16, Ky = B.y + dy * 0.48 + ny * 16;  // the knuckle, bowed a little up
    const r0 = 80, rk = 68, r1 = 62;                                       // half-widths: base, knuckle, tip
    const side = (s) => [[B.x + nx * r0 * s, B.y + ny * r0 * s], [Kx + nx * rk * s, Ky + ny * rk * s], [tip.x + nx * r1 * s, tip.y + ny * r1 * s]];
    const up = side(1), dn = side(-1);
    g.save();
    const gr = g.createLinearGradient(tip.x + nx * r1, tip.y + ny * r1, tip.x - nx * r1, tip.y - ny * r1);
    gr.addColorStop(0, SK.lit); gr.addColorStop(0.45, press ? SK.base : SK.mid); gr.addColorStop(1, SK.deep);
    g.fillStyle = gr; g.beginPath(); g.moveTo(...up[0]);
    g.quadraticCurveTo(up[1][0], up[1][1], (up[1][0] + up[2][0]) / 2, (up[1][1] + up[2][1]) / 2); g.quadraticCurveTo(up[2][0], up[2][1], up[2][0], up[2][1]);
    const a = Math.atan2(ny, nx); g.arc(tip.x, tip.y, r1, a, a + Math.PI, true);
    g.quadraticCurveTo(dn[1][0], dn[1][1], dn[0][0], dn[0][1]); g.closePath(); g.fill();
    g.strokeStyle = SK.rim; g.lineWidth = 4; g.beginPath(); g.moveTo(...up[1]); g.quadraticCurveTo(up[2][0], up[2][1], tip.x + ux * r1 * 0.6 + nx * r1 * 0.75, tip.y + uy * r1 * 0.6 + ny * r1 * 0.75); g.stroke();
    g.strokeStyle = 'rgba(30,14,8,0.45)'; g.lineWidth = 3;                // the crease at the knuckle
    g.beginPath(); g.moveTo(Kx + nx * rk * 0.6, Ky + ny * rk * 0.6); g.quadraticCurveTo(Kx + ux * 10, Ky + uy * 10, Kx - nx * rk * 0.5, Ky - ny * rk * 0.5); g.stroke();
    g.fillStyle = SK.base; g.beginPath(); g.ellipse(B.x, B.y, r0 * 1.02, r0 * 0.94, Math.atan2(uy, ux), 0, TAU); g.fill();   // the base, rounded into the palm
    const cx = tip.x - ux * 34, cy = tip.y - uy * 34;                      // the nail
    g.translate(cx, cy); g.rotate(Math.atan2(uy, ux));
    g.fillStyle = SK.nail; g.beginPath(); g.ellipse(0, 0, 50, 40, 0, 0, TAU); g.fill();
    g.fillStyle = SK.nailHi; g.beginPath(); g.ellipse(10, -12, 20, 10, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(60,30,20,0.45)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 50, 40, 0, 0, TAU); g.stroke();
    g.restore();
  }
  // where the thumb's tip is: resting low on the right, reaching for what you press
  const REST = { x: 600, y: 1290 };
  const TAPS = ['u', 'l', 'p', 'l', 'y', 'o', 'b', 'n', 'k'];             // the keys your thumb visits while typing
  const TAPDT = (E.type1 - E.type0) / TAPS.length;
  function thumbAt(t) {
    const keys = [
      [0, { x: 630, y: 1110 }],                            // resting on the screen's lower right while you read: in shot as the camera pulls back
      [E.decl - 0.45, { x: 490, y: 1300 }],                // to Decline
      [E.decl + 0.25, { x: 600, y: 1330 }],
      [E.pay + 0.1, { x: 470, y: 1372 }],                  // to Pay…
      [E.pin + 0.25, { x: 400, y: 1240 }],                 // …then over the PIN pad, not pressing
      [E.rev - 0.55, { x: 660, y: 1430 }],                 // "no": the thumb pulls back off the pad before the shade
      [E.chat + 0.2, REST],
      ...TAPS.map((ch, i) => [E.type0 + i * TAPDT - 0.07, keyAt(ch)]),    // typing: a tap on each of these keys
      [E.sent - 0.3, { x: 655, y: 1486 - KB_H }],          // to Send, above the keyboard
      [E.sent + 0.3, REST],
      [E.papa - 0.3, { x: 655, y: 1486 }],                 // Papa's chat: Send (no keyboard), and it stays down there, off the new messages
    ];
    const x = M.track(t, keys.map(([a, v]) => [a, v.x, 'default'])), y = M.track(t, keys.map(([a, v]) => [a, v.y, 'default']));
    const hov = t > E.pin && t < E.rev - 0.55 ? 1 : 0;               // hesitation: a small tremor while it hovers
    const n = noise1(77);
    return { x: x + hov * n(t * 3.1) * 7, y: y + hov * n(t * 2.7 + 4) * 6 };
  }
  function pressAt(t) { for (const a of [E.decl, E.pin - 0.06, E.sent, E.papa + 0.2, ...TAPS.map((c, i) => E.type0 + i * TAPDT + 0.02)]) if (t > a - 0.06 && t < a + 0.12) return true; return false; }

  // ---------------------------------------------------------------- the camera on the phone
  // where the camera looks (phone units) and how close: the credit text and the chat at first, down the chat as it grows,
  // the call, the pay screen; for the decision it pulls back to show the whole phone (his second call's ring running out over
  // the amount, the PIN pad, your thumb); in close on the reveal; the bank app; his chat; Papa's chat
  const CY = [[0, 300], [E.b3 - 0.2, 400, 'heavy'], [E.b4 - 0.3, 560, 'heavy'], [E.b5, 660, 'heavy'], [E.call - 0.1, 820],
    [E.pay, 820], [E.pin, 940], [E.ring2 - 0.1, 700, 'heavy'], [E.rev, 420, 'heavy'], [E.hdr, 455], [E.bank, 600], [E.chat, 845], [E.sent + 0.25, 915], [E.papa - 0.1, 840], [E.back - 0.05, 840]];
  const CS = [[0, 1.12], [E.call - 0.1, 1.0], [E.pay, 1.06], [E.ring2 - 0.1, 0.9, 'heavy'], [E.rev, 1.38, 'heavy'], [E.hdr, 1.12], [E.bank, 1.1], [E.chat, 1.0], [E.papa - 0.1, 1.1]];
  const CX = [[0, 360], [E.rev, 366, 'heavy'], [E.hdr, 360]];        // the reveal: the ring clear of the left edge, the body text inside 950
  const OPEN = (t) => 1 - sm(clamp((t - 0.5) / 2.1));                 // 1 on frame 0, 0 by 2.6 s: the close opening
  const NX = noise1(11), NY = noise1(23), NR = noise1(37);
  function buzz(t) {
    let x = 0, y = 0;
    for (const t0 of [0, E.b5, E.call, E.call + 0.9, E.ring2]) {
      const u = t - t0; if (u < 0 || u > 0.5) continue;
      const e = Math.exp(-u * 5) * clamp((0.5 - u) / 0.12);
      x += Math.sin(u * TAU * 24) * 7 * e; y += Math.sin(u * TAU * 19 + 1) * 5 * e;
    }
    return { x, y };
  }
  function cam(t) {
    const b = buzz(t);
    return {
      cx: M.track(t, CX, 'default') + 40 * sm(clamp((t - E.back - 0.25) / 1.6)), cy: M.track(t, CY, 'default') + 60 * sm(clamp((t - E.back - 0.25) / 1.6)) - 15 * OPEN(t),
      s: M.track(t, CS, 'default') + 0.33 * OPEN(t) + 0.1 * sm(clamp((t - E.back - 0.25) / 1.6)) + 0.04 * sm(clamp((t - E.ring) / 3)) * (1 - st(t, E.hdr, 'default')),
      r: -0.018 + NR(t * 0.22) * 0.006,
      fx: 548 + NX(t * 0.3) * 7 + b.x, fy: 900 + NY(t * 0.3 + 5) * 7 + Math.sin(t * TAU / 4.4) * 5 + b.y,
    };
  }
  function setCam(g, c) {
    const co = Math.cos(c.r) * c.s, si = Math.sin(c.r) * c.s;
    g.setTransform(co, si, -si, co, c.fx - (co * c.cx - si * c.cy), c.fy - (si * c.cx + co * c.cy));
  }
  const toFrame = (c, x, y) => { const co = Math.cos(c.r) * c.s, si = Math.sin(c.r) * c.s; return { x: c.fx + co * (x - c.cx) - si * (y - c.cy), y: c.fy + si * (x - c.cx) + co * (y - c.cy) }; };
  window.FILM_DEBUG = { cam: (t) => cam(t), E, SW, SH };            // for tools/safe_scan.mjs: where the screen is, frame by frame

  // ---------------------------------------------------------------- the room: the ceiling, the fan and its shadow
  function room(g, t, c, lum) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#1a2340'); gr.addColorStop(0.55, '#111830'); gr.addColorStop(1, '#090d1a');
    g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    const sl = g.createRadialGradient(1160, -60, 40, 1160, -60, 1250);   // the streetlight through the window, warm
    sl.addColorStop(0, 'rgba(255,176,96,0.32)'); sl.addColorStop(1, 'rgba(255,176,96,0)'); g.fillStyle = sl; g.fillRect(0, 0, 1080, 1920);
    const pc = toFrame(c, 360, 520);                                       // the fan hangs above the phone; it slides less (it's far)
    const hx = 520 + (pc.x - 540) * 0.25, hy = 150 + (pc.y - 900) * 0.3 - 120;
    const ang = t * TAU * 0.55;
    const shape = () => { g.beginPath(); g.moveTo(70, -30); g.lineTo(560, -50); g.quadraticCurveTo(606, 0, 560, 50); g.lineTo(70, 30); g.closePath(); };
    for (const [ox, oy, col, a0, smear, edge] of [[150, -40, 'rgba(6,8,16,0.3)', 0.4, 0.14, false], [0, 0, '#0b0f1d', 0, 0.3, true]]) {
      for (let b = 0; b < 3; b++) {
        const a = a0 + ang + b * TAU / 3;
        g.save(); g.translate(hx + ox, hy + oy); g.scale(1, 0.42); g.rotate(a);
        g.fillStyle = `rgba(11,15,29,${smear})`; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 575, -0.42, 0); g.closePath(); g.fill();   // its smear
        g.fillStyle = col; shape(); g.fill();
        if (edge) { g.strokeStyle = 'rgba(255,190,120,0.28)'; g.lineWidth = 6; g.beginPath(); g.moveTo(80, 30); g.lineTo(560, 50); g.stroke(); }
        g.restore();
      }
    }
    g.fillStyle = '#0b0f1d'; g.beginPath(); g.ellipse(hx, hy, 76, 36, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,190,120,0.22)'; g.lineWidth = 5; g.beginPath(); g.ellipse(hx, hy, 60, 26, 0, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(150,175,255,0.2)'; g.beginPath(); g.ellipse(hx, hy + 10, 66, 22, 0, 0, Math.PI); g.fill();
    quilt(g, 1840 - (c.cy - 300) * 0.38 * c.s);                            // your quilt, rising into view as you look down the phone
    const pg = g.createRadialGradient(pc.x, pc.y + 300, 100, pc.x, pc.y + 300, 1100);   // the screen's light on the room
    pg.addColorStop(0, `rgba(170,195,255,${0.2 * lum})`); pg.addColorStop(1, 'rgba(170,195,255,0)'); g.fillStyle = pg; g.fillRect(0, 0, 1080, 1920);
  }
  function quilt(g, top) {                                                 // a block-printed cotton razai, indigo with rust and mustard
    if (top > 1940) return;
    g.save();
    const qg = g.createLinearGradient(0, top, 0, top + 500); qg.addColorStop(0, '#2b3260'); qg.addColorStop(1, '#141a35');
    g.fillStyle = qg; g.beginPath(); g.moveTo(-20, top + 50); g.bezierCurveTo(260, top - 40, 520, top + 30, 700, top + 4); g.bezierCurveTo(860, top - 18, 980, top + 30, 1100, top - 6);
    g.lineTo(1100, 1960); g.lineTo(-20, 1960); g.closePath(); g.fill(); g.clip();
    for (let row = 0; row < 7; row++) for (let col = -1; col < 9; col++) {
      const x = col * 150 + (row % 2) * 75 + 40, y = top + 60 + row * 100;
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + row * 0.3;
        g.fillStyle = (row + col) % 2 ? 'rgba(178,84,62,0.72)' : 'rgba(196,148,56,0.72)';
        g.beginPath(); g.ellipse(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 13, 7, a, 0, TAU); g.fill();
      }
      g.fillStyle = 'rgba(236,224,196,0.7)'; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill();
    }
    const lg = g.createLinearGradient(0, top - 20, 0, top + 380); lg.addColorStop(0, 'rgba(170,195,255,0.22)'); lg.addColorStop(1, 'rgba(10,14,30,0.45)');
    g.fillStyle = lg; g.fillRect(-20, top - 60, 1120, 500);
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 18; g.beginPath(); g.moveTo(140, top + 120); g.bezierCurveTo(260, top + 200, 300, top + 320, 280, top + 460); g.stroke();   // a fold
    g.restore();
  }

  // ---------------------------------------------------------------- the phone and what's on it
  function screenAt(g, t) {
    // the base screen: his chat, then the call, the pay screen, the bank app, his chat again, Papa's chat
    if (t < E.call) { vinodChat(g, t); return 'dark'; }
    if (t < E.pay) {
      vinodChat(g, t);
      const k = st(t, E.call, 'snappy'), fade = 1 - clamp((t - E.decl - 0.03) / 0.18);   // in from below; declined, it fades
      if (fade > 0) { g.save(); g.globalAlpha *= fade; g.translate(0, (1 - k) * SH); callScreen(g, t); g.restore(); }
      statusBar(g, true);                                                  // the status bar stays put over whatever slides
      return 'dark';
    }
    if (t < E.bank) {
      const k = st(t, E.pay, 'snappy');                                    // the pay sheet slides up over his chat
      if (k < 0.999) vinodChat(g, t);
      g.save(); g.translate(0, (1 - k) * SH); payScreen(g, t); askLabel(g, t); g.restore();
      statusBar(g, true);
      pinPad(g, t, st(t, E.pin, 'default')); callBanner(g, t);
      shadeReveal(g, t);
      return 'light';
    }
    if (t < E.chat) {
      bankApp(g, t);
      const u = clamp((t - E.bank) / 0.35);                                // "your balance never moved": the marker underlines it
      F(g, 100, 700, 'Brico'); const bw = g.measureText(BAL).width; stroke(g, [[56, 562], [62 + bw, 556]], sm(clamp((t - E.bank - 0.45) / 0.4)), 9);
      const an = clamp((t - E.bank - 0.8) / 0.3);                          // the note: what the balance proves
      if (an > 0) { F(g, 54, 700, 'Fred'); g.save(); g.globalAlpha *= an; g.translate(380, 662); g.rotate(-0.05); g.fillStyle = P.red; g.fillText('no +₹50,000', 0, 0); g.restore(); }
      const k = st(t, E.bank, 'snappy'); if (k < 0.999) { g.save(); g.globalAlpha = 1 - k; g.fillStyle = '#090b11'; g.fillRect(0, 0, SW, SH); g.restore(); }
      return u >= 0 ? 'light' : 'dark';
    }
    if (t < E.papa) { vinodChat(g, t, { reply: true }); return 'dark'; }
    papaChat(g, t); return 'dark';
  }
  function notifBanner(g, t) {                                             // the credit text, up from frame 0 until E.up
    const k = 1 - st(t, E.up, 'snappy');
    if (k <= 0.001) return;
    g.save(); g.translate(0, (1 - k) * -380);
    smsCard(g, 18, 22, SW - 36);
    g.restore();
  }
  function phone(g, t, c) {
    setCam(g, c);
    palm(g);
    g.save(); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 50;
    g.fillStyle = '#1a1d23'; rrect(g, -22, -22, SW + 44, SH + 44, 92); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 3; rrect(g, -20, -20, SW + 40, SH + 40, 90); g.stroke();
    g.save(); rrect(g, 0, 0, SW, SH, 72); g.clip();
    const mode = screenAt(g, t);
    if (t < E.call) { statusBar(g, true); notifBanner(g, t); }
    else if (t >= E.chat) statusBar(g, true);
    // a tap's ripple where the thumb presses
    for (const a of [E.decl, E.pin - 0.06, E.sent, E.papa + 0.2]) { const u = t - a; if (u > 0 && u < 0.4) { const p = thumbAt(a); g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - u / 0.4)})`; g.lineWidth = 5; g.beginPath(); g.arc(p.x, p.y, 40 + u * 160, 0, TAU); g.stroke(); } }
    const sh = g.createLinearGradient(0, 0, SW, SH);                       // the glass
    sh.addColorStop(0, 'rgba(255,255,255,0.05)'); sh.addColorStop(0.4, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, SW, SH);
    g.restore();
    const tp = thumbAt(t);
    thumb(g, tp, pressAt(t));
    return mode;
  }

  // ---------------------------------------------------------------- off the screen: Papa in the next room
  // Through your door: the living room by the TV's flicker and a lamp. Papa on the sofa gets your message, reads it, and looks
  // up at your door, puzzled. Drawn in frame space.
  function papaShot(g, t) {
    const u = t - E.cut;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const z = 1 + 0.14 * sm(clamp(u / 1.8));
    g.translate(560, 800); g.scale(z, z); g.translate(-560, -800);
    const fl = 0.8 + 0.2 * (0.5 + 0.5 * Math.sin(u * 21)) * (0.6 + 0.4 * Math.sin(u * 6.3 + 1));   // the TV's flicker
    g.fillStyle = '#272d3c'; g.fillRect(-60, -60, 1200, 2040);                                     // the back wall
    // the free calendar from the corner shop on its nail (December, Sundays in red), and a clock at 11:47
    g.strokeStyle = '#1a1712'; g.lineWidth = 2; g.beginPath(); g.moveTo(292, 362); g.lineTo(335, 330); g.lineTo(378, 362); g.stroke();
    g.fillStyle = '#2a241d'; g.beginPath(); g.arc(335, 330, 4, 0, TAU); g.fill();
    g.fillStyle = '#ece5d6'; rrect(g, 250, 360, 170, 250, 6); g.fill();
    g.fillStyle = '#b8392e'; g.fillRect(250, 366, 170, 48);
    F(g, 15, 700); g.fillStyle = '#fff4e0'; const sh1 = 'GUPTA GENERAL STORE'; g.fillText(sh1, 335 - g.measureText(sh1).width / 2, 386);
    F(g, 12, 400); const sh2 = 'Kirana · Dairy · 2026'; g.fillText(sh2, 335 - g.measureText(sh2).width / 2, 405);
    F(g, 22, 700); g.fillStyle = '#2b2620'; const mo = 'DECEMBER'; g.fillText(mo, 335 - g.measureText(mo).width / 2, 444);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { g.fillStyle = c === 0 ? '#c4473a' : '#8d8576'; g.fillRect(263 + c * 21, 458 + r * 28, 14, 16); }
    g.fillStyle = '#e8e2d4'; g.beginPath(); g.arc(800, 470, 46, 0, TAU); g.fill();
    g.strokeStyle = '#3b3328'; g.lineWidth = 6; g.stroke();
    const ha = ((11 + 47 / 60) / 12) * TAU - Math.PI / 2, ma = (47 / 60) * TAU - Math.PI / 2;
    g.lineWidth = 6; g.beginPath(); g.moveTo(800, 470); g.lineTo(800 + Math.cos(ha) * 24, 470 + Math.sin(ha) * 24); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(800, 470); g.lineTo(800 + Math.cos(ma) * 36, 470 + Math.sin(ma) * 36); g.stroke();
    // the lamp on the right
    g.fillStyle = '#3a2f26'; g.fillRect(866, 930, 10, 230); g.fillStyle = '#4a3b2c'; rrect(g, 836, 1150, 70, 20, 6); g.fill();
    g.fillStyle = '#f0b26a'; g.beginPath(); g.moveTo(830, 930); g.lineTo(912, 930); g.lineTo(892, 850); g.lineTo(850, 850); g.closePath(); g.fill();
    // the sofa: mustard, a crochet doily on its back
    g.fillStyle = '#8c6a30'; rrect(g, 170, 960, 690, 250, 46); g.fill();
    g.fillStyle = '#7a5b28'; rrect(g, 150, 1170, 730, 190, 34); g.fill();
    g.fillStyle = '#6c5023'; rrect(g, 120, 1060, 90, 300, 30); g.fill(); rrect(g, 820, 1060, 90, 300, 30); g.fill();
    for (const dx of [262, 765]) {                                                                  // crochet covers on its back
      g.fillStyle = '#e6decb'; rrect(g, dx - 60, 962, 120, 52, 8); g.fill();
      for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(dx - 50 + k * 20, 1013, 10, 0, Math.PI); g.fill(); }        // the scalloped edge
      g.fillStyle = 'rgba(140,106,48,0.55)';
      for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(dx - 42 + k * 20 + r * 4, 978 + r * 18, 4, 0, TAU); g.fill(); }   // its holes
    }
    g.fillStyle = '#5a4532'; rrect(g, 800, 1150, 150, 22, 6); g.fill(); g.fillRect(812, 1170, 14, 190); g.fillRect(924, 1170, 14, 190);   // a side table
    g.fillStyle = '#e9e4da'; rrect(g, 852, 1104, 46, 48, 8); g.fill(); g.fillStyle = '#9a5f34'; g.fillRect(856, 1108, 38, 10);     // a cup of chai
    g.strokeStyle = 'rgba(230,230,240,0.35)'; g.lineWidth = 3;                                                                     // its steam
    for (const k of [0, 1]) { const o = Math.sin(u * 4 + k * 2) * 5; g.beginPath(); g.moveTo(866 + k * 18, 1098); g.bezierCurveTo(860 + k * 18 + o, 1070, 880 + k * 18 - o, 1050, 870 + k * 18, 1020); g.stroke(); }
    g.save(); g.translate(-70, 0); g.translate(500, 1280); g.rotate(-0.025); g.translate(-500, -1280); papa(g, u); g.restore();   // Papa, a little left, leaning
    // the light: the TV's from the left, flickering; the lamp's, warm, from the right
    g.save(); g.globalCompositeOperation = 'soft-light';
    const tv = g.createLinearGradient(100, 0, 780, 0); tv.addColorStop(0, `rgba(110,160,255,${0.85 * fl})`); tv.addColorStop(1, 'rgba(110,160,255,0)');
    g.fillStyle = tv; g.fillRect(-60, -60, 1200, 2040);
    const lamp = g.createRadialGradient(870, 900, 20, 870, 900, 600); lamp.addColorStop(0, 'rgba(255,165,80,0.9)'); lamp.addColorStop(1, 'rgba(255,165,80,0)');
    g.fillStyle = lamp; g.fillRect(-60, -60, 1200, 2040);
    g.globalCompositeOperation = 'multiply';                                 // the room's dark edges
    const vg = g.createRadialGradient(560, 820, 200, 560, 820, 900); vg.addColorStop(0, 'rgba(255,255,255,1)'); vg.addColorStop(1, 'rgba(70,80,110,1)');
    g.fillStyle = vg; g.fillRect(-60, -60, 1200, 2040);
    g.restore();
    // your doorway: the dark frame you look through, its edges catching a little light
    const dg = g.createLinearGradient(0, 0, 170, 0); dg.addColorStop(0, '#120d0a'); dg.addColorStop(1, '#2b2017');   // your door, open into your room
    g.fillStyle = dg; g.beginPath(); g.moveTo(-80, -80); g.lineTo(168, 40); g.lineTo(168, 1790); g.lineTo(-80, 2100); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 4; g.strokeRect(28, 180, 108, 640); g.strokeRect(28, 920, 108, 700);   // its panels
    g.fillStyle = 'rgba(130,165,230,0.35)'; g.fillRect(164, 40, 6, 1750);                                                   // its edge, lit by the TV
    g.fillStyle = '#b08a4a'; g.beginPath(); g.arc(140, 1010, 15, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,230,170,0.7)'; g.beginPath(); g.arc(136, 1005, 5, 0, TAU); g.fill();
    g.fillStyle = '#0d1018'; g.fillRect(1004, -80, 160, 2200); g.fillRect(-80, -80, 1240, 124);          // the doorframe
    g.fillStyle = 'rgba(255,170,90,0.18)'; g.fillRect(1000, 44, 5, 2100); g.fillStyle = 'rgba(255,190,120,0.12)'; g.fillRect(118, 40, 886, 5);
  }
  function papa(g, u) {
    const lit = clamp((u - 0.02) / 0.08);                                  // your message lands: his phone lights
    const read = sm(clamp((u - 0.06) / 0.2)), look = sm(clamp((u - 0.95) / 0.3));   // he reads it (lids down, eyes on the phone), then looks up at your door
    const puz = sm(clamp((u - 1.05) / 0.25)), blink = Math.abs(u - 1.62) < 0.05 ? 0.12 : 1;
    const down = read * (1 - look);
    // legs, then the body in a cardigan over a cream shirt
    g.fillStyle = '#474b54'; rrect(g, 380, 1240, 170, 260, 60); g.fill(); rrect(g, 560, 1240, 170, 260, 60); g.fill();
    for (const fx of [450, 650]) {                                         // his feet in chappals
      g.fillStyle = '#7a4c34'; g.beginPath(); g.ellipse(fx, 1512, 56, 24, 0, 0, TAU); g.fill();
      g.fillStyle = '#3a2a1e'; rrect(g, fx - 66, 1522, 132, 18, 8); g.fill();
      g.strokeStyle = '#2a1d14'; g.lineWidth = 8; g.beginPath(); g.moveTo(fx - 30, 1500); g.lineTo(fx + 30, 1500); g.stroke();
    }
    g.fillStyle = '#4c5644'; g.beginPath(); g.moveTo(366, 1280); g.bezierCurveTo(352, 1060, 390, 940, 560, 910); g.bezierCurveTo(730, 940, 768, 1060, 754, 1280); g.closePath(); g.fill();
    g.save(); g.clip();
    g.strokeStyle = 'rgba(30,38,26,0.35)'; g.lineWidth = 3; for (let x = 380; x < 760; x += 16) { g.beginPath(); g.moveTo(x, 900); g.lineTo(x + (x - 560) * 0.04, 1290); g.stroke(); }
    const cs = g.createLinearGradient(360, 0, 760, 0); cs.addColorStop(0, 'rgba(120,160,240,0.25)'); cs.addColorStop(0.35, 'rgba(0,0,0,0)'); cs.addColorStop(0.75, 'rgba(0,0,0,0.12)'); cs.addColorStop(1, 'rgba(255,170,90,0.28)');
    g.fillStyle = cs; g.fillRect(340, 880, 440, 420); g.restore();
    g.fillStyle = '#e4dcc6'; g.beginPath(); g.moveTo(512, 914); g.lineTo(560, 1040); g.lineTo(608, 914); g.closePath(); g.fill();
    g.fillStyle = '#d2c9b0'; g.beginPath(); g.moveTo(512, 914); g.lineTo(540, 950); g.lineTo(560, 916); g.closePath(); g.fill(); g.beginPath(); g.moveTo(608, 914); g.lineTo(580, 950); g.lineTo(560, 916); g.closePath(); g.fill();
    g.strokeStyle = '#3e4737'; g.lineWidth = 5; g.beginPath(); g.moveTo(560, 1040); g.lineTo(560, 1270); g.stroke();
    g.fillStyle = '#c8c0a8'; for (const y of [1080, 1150, 1220]) { g.beginPath(); g.arc(568, y, 7, 0, TAU); g.fill(); }
    g.fillStyle = '#7a4c34'; rrect(g, 526, 852, 68, 76, 22); g.fill();     // the neck
    // his right arm up, the phone in his hand by his chest; the left hand on his knee
    g.strokeStyle = '#4c5644'; g.lineWidth = 78; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(412, 980); g.lineTo(392, 1150); g.lineTo(470, 1080); g.stroke();
    g.beginPath(); g.moveTo(712, 980); g.lineTo(748, 1170); g.lineTo(676, 1262); g.stroke();
    g.fillStyle = '#7a4c34'; g.beginPath(); g.ellipse(668, 1270, 40, 30, 0.3, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(40,22,14,0.5)'; g.lineWidth = 3; for (const k of [-14, 0, 14]) { g.beginPath(); g.moveTo(650 + k, 1286); g.lineTo(662 + k, 1298); g.stroke(); }
    const py = 1010 - down * 6;
    g.fillStyle = '#16181d'; rrect(g, 452, py - 70, 66, 118, 11); g.fill();
    g.fillStyle = '#2a2d34'; rrect(g, 462, py - 60, 20, 20, 5); g.fill();   // its camera: we see the phone's back
    if (lit > 0) { g.strokeStyle = `rgba(205,222,255,${0.55 * lit})`; g.lineWidth = 3; rrect(g, 452, py - 70, 66, 118, 11); g.stroke(); }
    g.fillStyle = '#7a4c34'; g.beginPath(); g.ellipse(486, py + 26, 44, 32, -0.2, 0, TAU); g.fill();   // his fingers round it
    g.strokeStyle = 'rgba(40,22,14,0.5)'; g.lineWidth = 3; for (const k of [-14, 0, 14]) { g.beginPath(); g.moveTo(462, py + 22 + k); g.lineTo(508, py + 16 + k); g.stroke(); }
    // the head: turned down to the phone, then round and up to your door
    const hx = 560 - down * 6, hy = 752 + down * 14, tilt = -0.11 * puz + 0.05 * down;   // puzzled, his head cocks
    const fx = lerp(-16, 0, look);
    g.save(); g.translate(hx, hy); g.rotate(tilt);
    if (look > 0.5) { g.fillStyle = '#6e432e'; g.beginPath(); g.ellipse(-96, 8, 17, 30, 0.1, 0, TAU); g.fill(); }
    g.fillStyle = '#6e432e'; g.beginPath(); g.ellipse(96 - look * 6, 8, 19, 32, -0.1, 0, TAU); g.fill();   // the ear
    g.strokeStyle = 'rgba(50,26,16,0.6)'; g.lineWidth = 3; g.beginPath(); g.arc(98 - look * 6, 8, 11, -1.4, 1.6); g.stroke();
    const face = g.createLinearGradient(-100, 0, 100, 0); face.addColorStop(0, '#9a6849'); face.addColorStop(0.6, '#875538'); face.addColorStop(1, '#6f432d');
    g.fillStyle = face; g.beginPath(); g.moveTo(0, -128);
    g.bezierCurveTo(70, -128, 102, -76, 98, -10); g.bezierCurveTo(96, 52, 70, 104, 22 + fx * 0.3, 124);
    g.bezierCurveTo(4, 132, -24, 130, -42 + fx * 0.3, 118); g.bezierCurveTo(-82, 96, -100, 48, -98, -10); g.bezierCurveTo(-100, -76, -70, -128, 0, -128); g.fill();
    g.fillStyle = '#aaa7a1';                                               // grey round the sides and back, thin on top
    g.beginPath(); g.moveTo(-100, -6); g.bezierCurveTo(-112, -90, -60, -134, 0, -136); g.bezierCurveTo(60, -134, 112, -90, 100, -6);
    g.lineTo(88, -20); g.bezierCurveTo(90, -84, 50, -106, 0, -104); g.bezierCurveTo(-50, -106, -90, -84, -88, -20); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(190,186,178,0.6)'; g.lineWidth = 3; for (const k of [-30, -6, 18]) { g.beginPath(); g.moveTo(k - 20, -116); g.quadraticCurveTo(k, -126, k + 22, -114); g.stroke(); }
    const ex = fx, ey = -8 + 4 * down;
    for (const sx of [-40, 40]) {                                          // the eyes: lids lowered over the phone; puzzled, one narrows
      const ry = 11 * blink * (sx > 0 ? 1 - 0.3 * puz : 1 + 0.08 * puz), lid = ey - ry + 2 * ry * 0.55 * down;
      g.save(); g.beginPath(); g.ellipse(ex + sx, ey, 17, ry, 0, 0, TAU); g.clip();
      g.fillStyle = '#efe8db'; g.fillRect(ex + sx - 18, ey - 13, 36, 26);
      g.fillStyle = '#20140e'; g.beginPath(); g.arc(ex + sx - 4 * down + 2 * puz, ey + 5 * down, 8, 0, TAU); g.fill();
      if (down > 0.02) { g.fillStyle = '#7f5038'; g.fillRect(ex + sx - 18, ey - 13, 36, lid - (ey - 13)); }
      g.restore();
      if (down > 0.02) { g.strokeStyle = `rgba(30,16,10,${0.85 * down})`; g.lineWidth = 3; g.beginPath(); g.moveTo(ex + sx - 17, lid); g.quadraticCurveTo(ex + sx, lid + 3, ex + sx + 17, lid); g.stroke(); }
    }
    g.strokeStyle = '#1f1f22'; g.lineWidth = 5;                            // glasses, a glint of the TV on the lenses
    rrect(g, ex - 76, ey - 26, 68, 50, 15); g.stroke(); rrect(g, ex + 8, ey - 26, 68, 50, 15); g.stroke();
    g.beginPath(); g.moveTo(ex - 8, ey - 6); g.quadraticCurveTo(ex, ey - 12, ex + 8, ey - 6); g.stroke();
    g.beginPath(); g.moveTo(ex + 76, ey - 6); g.lineTo(92 - look * 6, ey - 2); g.stroke();
    g.strokeStyle = 'rgba(160,195,255,0.5)'; g.lineWidth = 4; for (const sx of [-60, 24]) { g.beginPath(); g.moveTo(ex + sx, ey + 10); g.lineTo(ex + sx + 20, ey - 14); g.stroke(); }
    g.fillStyle = '#7d7a74';                                               // brows: knit while he reads; puzzled, one up and one down
    const bL = -down * 4 - puz * 20, bR = -down * 2 + puz * 5, kn = down * 8 + puz * 6;
    g.beginPath(); g.moveTo(ex - 78, ey - 40 + bL * 0.4); g.quadraticCurveTo(ex - 46, ey - 56 + bL, ex - 14, ey - 38 + bL + down * 8); g.lineTo(ex - 16, ey - 30 + bL + down * 8); g.quadraticCurveTo(ex - 46, ey - 46 + bL, ex - 78, ey - 32 + bL * 0.4); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(ex + 14, ey - 38 + bR + kn); g.quadraticCurveTo(ex + 46, ey - 56 + bR, ex + 78, ey - 42 + bR * 0.4); g.lineTo(ex + 78, ey - 34 + bR * 0.4); g.quadraticCurveTo(ex + 46, ey - 46 + bR, ex + 16, ey - 30 + bR + kn); g.closePath(); g.fill();
    g.fillStyle = '#6a4029'; g.beginPath(); g.moveTo(ex - 4, ey + 4); g.quadraticCurveTo(ex + 22 - look * 14, ey + 46, ex + 12 - look * 8, ey + 56); g.quadraticCurveTo(ex - 6, ey + 62, ex - 20, ey + 54); g.closePath(); g.fill();   // nose
    g.fillStyle = '#3d3834';                                               // the moustache, salt and pepper
    g.beginPath(); g.moveTo(ex - 52, ey + 84); g.bezierCurveTo(ex - 36, ey + 56, ex - 8, ey + 60, ex, ey + 66); g.bezierCurveTo(ex + 8, ey + 60, ex + 36, ey + 56, ex + 54, ey + 84);
    g.bezierCurveTo(ex + 32, ey + 90, ex + 12, ey + 84, ex, ey + 80); g.bezierCurveTo(ex - 12, ey + 84, ex - 30, ey + 90, ex - 52, ey + 84); g.fill();
    g.strokeStyle = 'rgba(150,145,138,0.55)'; g.lineWidth = 2.5; for (const k of [-34, -16, 14, 32]) { g.beginPath(); g.moveTo(ex + k, ey + 68); g.lineTo(ex + k * 1.12, ey + 82); g.stroke(); }
    g.strokeStyle = 'rgba(70,38,24,0.55)'; g.lineWidth = 3.5;                // folds by the nose, lines under the eyes
    g.beginPath(); g.moveTo(ex - 30, ey + 50); g.quadraticCurveTo(ex - 50, ey + 74, ex - 58, ey + 96); g.stroke();
    g.beginPath(); g.moveTo(ex + 30, ey + 50); g.quadraticCurveTo(ex + 50, ey + 74, ex + 58, ey + 96); g.stroke();
    g.lineWidth = 2.5; for (const sx of [-40, 40]) { g.beginPath(); g.moveTo(ex + sx - 14, ey + 18); g.quadraticCurveTo(ex + sx, ey + 24, ex + sx + 14, ey + 18); g.stroke(); }
    g.strokeStyle = '#3b2016'; g.lineWidth = 6; g.lineCap = 'round';      // the mouth: shut; puzzled, a small frown pulled to one side ("hm?")
    g.beginPath(); g.moveTo(ex - 16 + 12 * puz, ey + 100 + puz); g.quadraticCurveTo(ex + 10 * puz, ey + 102 - 7 * puz, ex + 15 + 4 * puz, ey + 99 + 6 * puz); g.stroke();
    g.save(); g.beginPath(); g.moveTo(0, -128);                            // rims: the TV's blue on his left, the lamp's warmth on his right
    g.bezierCurveTo(70, -128, 102, -76, 98, -10); g.bezierCurveTo(96, 52, 70, 104, 22 + fx * 0.3, 124);
    g.bezierCurveTo(4, 132, -24, 130, -42 + fx * 0.3, 118); g.bezierCurveTo(-82, 96, -100, 48, -98, -10); g.bezierCurveTo(-100, -76, -70, -128, 0, -128); g.clip();
    const rl = g.createLinearGradient(-100, 0, 100, 0); rl.addColorStop(0, 'rgba(130,170,255,0.42)'); rl.addColorStop(0.22, 'rgba(130,170,255,0)'); rl.addColorStop(0.8, 'rgba(255,160,80,0)'); rl.addColorStop(1, 'rgba(255,160,80,0.35)');
    g.fillStyle = rl; g.fillRect(-110, -140, 220, 280);
    if (lit > 0 && look < 1) {                                             // the phone's light on his face from below
      const fg = g.createRadialGradient(-30, 140, 10, -10, 60, 170); fg.addColorStop(0, `rgba(200,220,255,${0.28 * lit * (1 - look * 0.6)})`); fg.addColorStop(1, 'rgba(200,220,255,0)');
      g.fillStyle = fg; g.fillRect(-120, -140, 240, 290);
    }
    g.restore();
    g.restore();
  }

  // ---------------------------------------------------------------- the film
  scene({
    name: 'film', from: 'hook', to: 'end',
    build(root, S) { S.g = canvas(root); },
    run(t, b, S) {
      const g = S.g; clear(g);
      g.save();
      if (t >= E.cut && t < E.back) papaShot(g, t);
      else {
        const c = cam(t);
        const lum = t >= E.pay && t < E.chat ? 1.6 : 1;
        room(g, t, c, lum);
        phone(g, t, c);
        g.setTransform(1, 0, 0, 1, 0, 0);                                 // a vignette: the room is dark, the screen is the light
        const vg = g.createRadialGradient(540, 960, 500, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
        g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
      }
      g.restore();
    },
  });

  U.endcard();
  U.grain(0.07);
  C.start();
})();
