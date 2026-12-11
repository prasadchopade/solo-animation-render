// film/world.js — reel 77's places: an elevated metro station at dusk in winter (the platform, seen from its edge with your
// back to the track; the stairs up from the concourse; the city behind the back wall), the train's doors, the carriage inside,
// and the next station. Our own design: no real metro's livery, signs or logos. Flat colour, one ink line, as people.js.
(() => {
  const { clamp, lerp } = C;
  const TAU = Math.PI * 2;
  const PP = window.PEOPLE, INK = PP.INK;
  const PAL = {
    sky0: '#1f2347', sky1: '#5a4b7c', sky2: '#c9826f',            // dusk: deep blue to violet to a warm band at the horizon
    city: '#2a2c4a', cityLit: '#ffd27a', cityLit2: '#ffe9b8',
    roof: '#2b3040', roofD: '#1f2330', strip: '#f2f6ff',
    wall: '#d7dbe2', wallD: '#b9bfc9', glass: 'rgba(40,46,80,0.55)', frame: '#8e97a6',
    floor: '#b6bcc6', floorD: '#9aa1ad', floorL: '#cfd4db', tactile: '#f0c330',
    stair: '#a9b0bb', stairD: '#8b929e', rail: '#c9ced6',
    board: '#151a24', boardText: '#ffb43c', boardText2: '#e8ecf2',
    train: '#d9dde3', trainD: '#aab1bb', stripe: '#1f8f8a', door: '#c9ced6', doorD: '#9aa1ab',
    seat: '#3f7fb0', seatD: '#2f6690', pole: '#d6dae0', floorIn: '#8d939c', ceilIn: '#e9ecf0', win: '#1c2140',
  };

  // ---------------------------------------------------------------- caches: static pictures drawn once, then copied
  // (a canvas filter blurs every draw call on its own: the city's two thousand windows each blurred took minutes a frame)
  const CACHE = {};
  function cached(key, w, h, draw) {
    if (!CACHE[key]) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')); CACHE[key] = cv; }
    return CACHE[key];
  }
  // draw something soft: into a scratch canvas, then copied once through the blur (deterministic: the scratch is cleared)
  const SCRATCH = {};
  function soft(g, px, draw, slot = 'a') {
    const cv = SCRATCH[slot] || (SCRATCH[slot] = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920, _soft: true }));
    const c2 = cv.getContext('2d'); c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, 1080, 1920);
    draw(c2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${px}px)`; g.drawImage(cv, 0, 0); g.restore();
  }

  // ---------------------------------------------------------------- the dusk city behind the platform
  function city(g, x0, y0, w, h, t, seed = 7) {
    const sky = g.createLinearGradient(0, y0, 0, y0 + h);
    sky.addColorStop(0, PAL.sky0); sky.addColorStop(0.55, PAL.sky1); sky.addColorStop(1, PAL.sky2);
    g.fillStyle = sky; g.fillRect(x0, y0, w, h);
    const rnd = C.mulberry32(seed);
    // two layers of blocks, the far one paler
    for (const layer of [0, 1]) {
      let x = x0 - 20;
      while (x < x0 + w + 20) {
        const bw = 40 + rnd() * 90, bh = (layer ? 0.18 : 0.3) * h + rnd() * h * (layer ? 0.25 : 0.35);
        const top = y0 + h - bh;
        g.fillStyle = layer ? '#34365a' : '#4a4a72'; g.fillRect(x, top, bw - 4, bh);
        // lit windows: a fixed pattern per block (seeded), a few flicker off and on slowly
        const cols = Math.floor((bw - 12) / 14), rows = Math.floor((bh - 16) / 18);
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const u = rnd();
          if (u < (layer ? 0.5 : 0.62)) continue;
          g.fillStyle = u > 0.93 ? PAL.cityLit2 : PAL.cityLit;
          g.globalAlpha = layer ? 0.95 : 0.7;
          g.fillRect(x + 6 + i * 14, top + 8 + j * 18, 7, 9);
        }
        g.globalAlpha = 1;
        x += bw;
      }
    }
  }

  // ---------------------------------------------------------------- the platform, from its edge (your back to the track)
  // cam: { s (px per metre at the people's depth), sway }. Light: the canopy's white strips; lightT: the train's headlights
  // sweeping across from behind you (0..1 across the frame, null when none); strobe 0..1: carriage windows passing.
  function platform(g, o = {}) {
    const key = `plat:${o.horizon ?? 980}:${o.stairX ?? 300}:${o.stairs !== false}`;
    g.drawImage(cached(key, 1080, 1920, (c2) => platformStatic(c2, o)), 0, 0);
    if (o.board !== false) board(g, o.boardX ?? 120, o.boardY ?? 560, o.boardMsg || 'TRAIN ARRIVING', o.boardTime);
  }
  function platformStatic(g, o = {}) {
    const W = 1080, H = 1920, hz = o.horizon ?? 980;                 // the eye line (1.6 m) on screen
    // the city through the back wall's glass
    city(g, 0, 0, W, hz + 40, o.t || 0);
    // the back wall: a low parapet with tall glass panes above it, between steel posts
    const wallTop = hz - 330, wallBase = hz + 90;
    g.fillStyle = PAL.glass; g.fillRect(0, wallTop, W, wallBase - wallTop);
    g.fillStyle = PAL.wall; g.fillRect(0, hz + 20, W, wallBase - (hz + 20));            // the parapet
    g.fillStyle = PAL.wallD; g.fillRect(0, hz + 20, W, 10);
    for (let x = -40; x < W + 80; x += 210) { g.fillStyle = PAL.frame; g.fillRect(x, wallTop, 16, wallBase - wallTop); g.fillStyle = '#6f7888'; g.fillRect(x + 11, wallTop, 5, wallBase - wallTop); }
    g.fillStyle = PAL.frame; g.fillRect(0, wallTop + 120, W, 7);
    // the canopy overhead
    g.fillStyle = PAL.roof; g.fillRect(0, 0, W, wallTop);
    g.fillStyle = PAL.roofD; for (let y = 60; y < wallTop; y += 90) g.fillRect(0, y, W, 14);
    g.fillStyle = PAL.strip; g.globalAlpha = 0.95;
    for (const [x, y, w] of [[60, 120, 300], [560, 120, 300], [160, 215, 220], [680, 215, 220]]) g.fillRect(x, y, w, 12);
    g.globalAlpha = 1;
    // the floor: tiles in perspective toward the back wall
    const fl = g.createLinearGradient(0, wallBase, 0, H);
    fl.addColorStop(0, PAL.floorD); fl.addColorStop(1, PAL.floorL);
    g.fillStyle = fl; g.fillRect(0, wallBase, W, H - wallBase);
    g.strokeStyle = 'rgba(80,88,100,0.25)'; g.lineWidth = 2;
    for (let k = 0; k < 14; k++) { const y = wallBase + Math.pow(k / 13, 1.8) * (H - wallBase); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (let k = -8; k <= 8; k++) { g.beginPath(); g.moveTo(540 + k * 70, wallBase); g.lineTo(540 + k * 260, H); g.stroke(); }
    // the stairwell: an opening in the floor at the back, with rails, the stairs going down to the concourse
    if (o.stairs !== false) {
      const sx = o.stairX ?? 300, sw = 300;
      g.fillStyle = '#5d6470'; g.beginPath(); g.moveTo(sx - sw / 2, wallBase + 6); g.lineTo(sx + sw / 2, wallBase + 6); g.lineTo(sx + sw / 2 + 30, wallBase + 70); g.lineTo(sx - sw / 2 - 30, wallBase + 70); g.closePath(); g.fill();
      for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? PAL.stairD : PAL.stair; g.fillRect(sx - sw / 2 - 8 * k, wallBase + 12 + k * 14, sw + 16 * k, 10); }
      g.strokeStyle = PAL.rail; g.lineWidth = 6; g.lineCap = 'round';
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sx + sd * (sw / 2 + 20), wallBase - 60); g.lineTo(sx + sd * (sw / 2 + 40), wallBase + 60); g.stroke(); }
      g.lineWidth = 4; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sx + sd * (sw / 2 + 20), wallBase - 60); g.lineTo(sx + sd * (sw / 2 + 20), wallBase + 6); g.stroke(); }
    }
  }
  function board(g, x, y, msg, time = '18:42') {
    const w = 360, h = 104;
    g.strokeStyle = '#3b4150'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 40, y); g.lineTo(x + 40, y - 120); g.moveTo(x + w - 40, y); g.lineTo(x + w - 40, y - 120); g.stroke();
    g.fillStyle = PAL.board; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); g.lineWidth = 3; g.strokeStyle = '#3b4150'; g.stroke();
    g.font = '600 42px Mono'; g.textBaseline = 'middle';
    g.fillStyle = PAL.boardText2; g.fillText(time, x + 22, y + 32);
    g.fillStyle = PAL.boardText; g.fillText('7°C', x + w - 22 - g.measureText('7°C').width, y + 32);
    g.font = '600 30px Mono'; g.fillStyle = PAL.boardText; g.fillText(msg, x + 22, y + 76);
  }
  // the train's light on the scene: a soft bright band at fraction u across the frame (from behind you), and the flicker of
  // windows passing (strobe 0..1)
  function trainLight(g, u, strobe = 0, k = 1) {
    if (u == null) return;
    g.save(); g.globalCompositeOperation = 'screen';
    const x = lerp(-300, 1380, u), gr = g.createRadialGradient(x, 1300, 40, x, 1300, 700);
    gr.addColorStop(0, `rgba(255,244,214,${0.2 * k})`); gr.addColorStop(1, 'rgba(255,244,214,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    if (strobe > 0) { g.fillStyle = `rgba(255,250,235,${0.05 * strobe})`; g.fillRect(0, 0, 1080, 1920); }
    g.restore();
  }


  // ---------------------------------------------------------------- the train's doors, from the platform, looking along it
  // open 0..1 (the leaves slide apart), push: a slow camera push. The platform runs away to the right, where its far end sits
  // under a lamp (the thief's place). The door's light is at (410, 640) on screen: the ring forms round it.
  function doors(g, t, o = {}) {
    const W = 1080, H = 1920, k = 1 + (o.push || 0), open = clamp(o.open || 0);
    g.save(); g.translate(540, 960); g.scale(k, k); g.translate(-540, -960);
    // dusk beyond the far end of the platform
    g.drawImage(cached('city11', 1080, 1000, (c2) => city(c2, 0, 0, 1080, 1000, 0, 11)), 0, 0);
    // the canopy
    g.fillStyle = PAL.roof; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 700); g.lineTo(760, 860); g.lineTo(0, 470); g.closePath(); g.fill();
    g.fillStyle = PAL.strip; for (const [x0, y0, x1, y1] of [[640, 300, 980, 470], [720, 520, 960, 640]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x1, y1 + 10); g.lineTo(x0, y0 + 10); g.fill(); }
    // the platform floor running away to the right
    g.fillStyle = PAL.floor; g.beginPath(); g.moveTo(560, H); g.lineTo(780, 1065); g.lineTo(W, 1055); g.lineTo(W, H); g.closePath(); g.fill();
    g.fillStyle = PAL.tactile; g.beginPath(); g.moveTo(560, H); g.lineTo(780, 1065); g.lineTo(800, 1065); g.lineTo(640, H); g.closePath(); g.fill();
    // posts down the platform, and the lamp at its far end
    for (const [x, y0, y1, w] of [[1020, 520, 1080, 26], [930, 760, 1068, 14], [880, 860, 1066, 9]]) { g.fillStyle = PAL.frame; g.fillRect(x, y0, w, y1 - y0); }
    const lamp = g.createRadialGradient(860, 960, 4, 860, 960, 160); lamp.addColorStop(0, 'rgba(255,236,190,0.55)'); lamp.addColorStop(1, 'rgba(255,236,190,0)');
    g.fillStyle = lamp; g.fillRect(680, 800, 360, 340);
    // the train's side, receding to the right
    const top = (x) => lerp(430, 860, x / 800), bot = (x) => lerp(1880, 1095, x / 800);
    g.fillStyle = PAL.train; g.beginPath(); g.moveTo(-10, top(-10)); g.lineTo(790, top(790)); g.lineTo(790, bot(790)); g.lineTo(-10, bot(-10)); g.closePath(); g.fill();
    g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    // its stripe
    g.fillStyle = PAL.stripe; g.beginPath(); g.moveTo(-10, lerp(top(-10), bot(-10), 0.62)); g.lineTo(790, lerp(top(790), bot(790), 0.62)); g.lineTo(790, lerp(top(790), bot(790), 0.67)); g.lineTo(-10, lerp(top(-10), bot(-10), 0.69)); g.closePath(); g.fill();
    // windows further down the train
    for (const x of [640, 715]) { g.fillStyle = PAL.win; const y0 = lerp(top(x), bot(x), 0.18), y1 = lerp(top(x), bot(x), 0.5); g.fillRect(x, y0, 48, y1 - y0); g.fillStyle = 'rgba(255,240,200,0.5)'; g.fillRect(x + 4, y0 + 4, 40, (y1 - y0) * 0.5); }
    // the doorway: warm light inside as the leaves part
    const dx0 = 215, dx1 = 605, dy0 = 720, dy1 = 1640;
    const inside = g.createLinearGradient(0, dy0, 0, dy1); inside.addColorStop(0, '#fff3d6'); inside.addColorStop(1, '#e8d9b8');
    g.fillStyle = inside; g.fillRect(dx0, dy0, dx1 - dx0, dy1 - dy0);
    // a pole and a seat edge seen through the open doors
    g.fillStyle = PAL.pole; g.fillRect(390, dy0, 18, dy1 - dy0); g.fillStyle = PAL.seat; g.fillRect(dx0, 1240, 160, 60);
    const half = (dx1 - dx0) / 2, slide = open * half * 0.98;
    for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? dx0 - slide : dx0 + half + slide, x1 = x0 + half;
      g.save(); g.beginPath(); g.rect(sd < 0 ? dx0 - half : dx0 + half, dy0, half * 2, dy1 - dy0); g.clip();
      g.fillStyle = PAL.door; g.fillRect(x0, dy0, half, dy1 - dy0);
      g.fillStyle = PAL.win; g.fillRect(x0 + 34, dy0 + 70, half - 68, 360);
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x0 + 40, dy0 + 76, (half - 80) * 0.4, 348);
      g.strokeStyle = PAL.doorD; g.lineWidth = 4; g.strokeRect(x0 + 2, dy0 + 2, half - 4, dy1 - dy0 - 4);
      g.restore();
    }
    g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(dx0, dy0, dx1 - dx0, dy1 - dy0);
    // the door's light above it: lit while the doors are open
    g.beginPath(); g.arc(410, 640, 22, 0, TAU); g.fillStyle = open > 0.05 ? '#ffd23e' : '#6b6f78'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    g.restore();
  }

  // the top of the stairs right in front of you, bottom left: a steel handrail on two posts running down out of the frame
  function stairRail(g, zoom = 1) {
    g.save(); g.translate(540, 1000); g.scale(zoom, zoom); g.translate(-540, -1000);
    g.lineCap = 'round';
    for (const [w, col] of [[30, INK], [22, PAL.rail]]) {
      g.strokeStyle = col; g.lineWidth = w;
      g.beginPath(); g.moveTo(-20, 1470); g.lineTo(150, 1520); g.quadraticCurveTo(200, 1535, 230, 1580); g.lineTo(470, 1960); g.stroke();
      g.lineWidth = w * 0.7; g.beginPath(); g.moveTo(150, 1525); g.lineTo(150, 1700); g.moveTo(330, 1745); g.lineTo(330, 1960); g.stroke();
    }
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-20, 1464); g.lineTo(150, 1513); g.stroke();
    g.restore();
  }


  // ---------------------------------------------------------------- inside the train
  // the night outside a window: the city at dusk sliding past (x shift = distance travelled, px), lamps streaking by
  function outside(g, x0, y0, w, h, travel, o = {}) {
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
    const sky = g.createLinearGradient(0, y0, 0, y0 + h); sky.addColorStop(0, '#171b38'); sky.addColorStop(1, '#3e3566');
    g.fillStyle = sky; g.fillRect(x0, y0, w, h);
    // far blocks (slow), near blocks (fast): each layer a cached strip 4000 px long, scrolled; lamps (fastest) streak by
    for (const [k, col, lit, hh, seed] of [[0.25, '#2b2d52', 0.55, 0.55, 3], [0.6, '#3a3a66', 0.75, 0.35, 5]]) {
      const strip = cached(`strip${seed}:${h}`, 4000, h, (c2) => {
        const rnd = C.mulberry32(seed); let x = 0;
        while (x < 4000) {
          const bw = 50 + rnd() * 90, bh = (0.25 + rnd() * hh) * h, sb = rnd();
          c2.fillStyle = col; c2.fillRect(x, h - bh, bw - 3, bh);
          const r2 = C.mulberry32(Math.floor(sb * 1e6));
          for (let i = 0; i < Math.floor((bw - 10) / 13); i++) for (let j = 0; j < Math.floor((bh - 12) / 17); j++) {
            if (r2() > lit * 0.5) continue; c2.fillStyle = PAL.cityLit; c2.globalAlpha = 0.85; c2.fillRect(x + 5 + i * 13, h - bh + 6 + j * 17, 6, 8); c2.globalAlpha = 1;
          }
          x += bw;
        }
      });
      const off = ((travel * k) % 4000 + 4000) % 4000;
      g.drawImage(strip, x0 - off, y0); g.drawImage(strip, x0 - off + 4000, y0);
    }
    const speed = o.speed ?? 1;
    if (speed > 0.05) {                                         // passing lamps: streaks as long as the train is fast
      const rnd = C.mulberry32(9);
      for (let i = 0; i < 9; i++) {
        const lx = ((rnd() * 2600 - travel * 1.6) % 2600 + 2600) % 2600 - 300, ly = y0 + h * (0.55 + rnd() * 0.3);
        if (lx < x0 - 400 || lx > x0 + w) continue;
        const L = 30 + 260 * speed, gr = g.createLinearGradient(x0 + lx, 0, x0 + lx + L, 0);
        gr.addColorStop(0, 'rgba(255,214,140,0)'); gr.addColorStop(0.7, 'rgba(255,214,140,0.85)'); gr.addColorStop(1, 'rgba(255,240,210,0.95)');
        g.fillStyle = gr; g.fillRect(x0 + lx, ly, L, 6);
      }
    }
    g.restore();
  }
  // the carriage's side wall, seen across the aisle: windows, the long bench, poles, the door at the right with the route map
  // over it. cam: { x (px pan), k (zoom about the centre) }; travel: how far the train has gone (px); speed 0..1
  function carriage(g, t, o = {}) {
    const k = o.k || 1, cx = o.x || 0, cy = o.y || 0;
    g.save(); g.translate(540, 960); g.scale(k, k); g.translate(-540 - cx, -960 - cy);
    // the ceiling and its light strip
    g.fillStyle = PAL.ceilIn; g.fillRect(-600, -200, 2400, 560);
    g.fillStyle = '#ffffff'; g.fillRect(-600, 180, 2400, 34); g.fillStyle = '#cfd5dd'; g.fillRect(-600, 214, 2400, 8);
    // the wall
    g.fillStyle = '#e3e6eb'; g.fillRect(-600, 360, 2400, 900);
    // windows with the night outside
    for (const wx of [-520, -80, 360]) {
      g.fillStyle = INK; g.beginPath(); g.roundRect(wx - 6, 494, 412, 382, 34); g.fill();
      outside(g, wx, 500, 400, 370, o.travel || 0, { speed: o.speed ?? 1 });
      g.save(); g.beginPath(); g.roundRect(wx, 500, 400, 370, 30); g.clip(); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(wx, 500, 160, 370); g.restore();
    }
    // the door at the right: two leaves, the route map above
    const dx = 820, dw = 300;
    g.fillStyle = PAL.door; g.fillRect(dx, 360, dw, 1300); g.fillStyle = PAL.doorD; g.fillRect(dx + dw / 2 - 3, 360, 6, 1300);
    for (const lx of [dx + 30, dx + dw / 2 + 24]) { g.fillStyle = INK; g.fillRect(lx - 4, 496, 104, 380); outside(g, lx, 500, 96, 372, (o.travel || 0) + lx, { speed: o.speed ?? 1 }); }
    g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(dx, 360, dw, 1300);
    routeMap(g, dx - 40, 250, 380, o.stops ?? 9, o.at ?? 0, t);
    // the bench along the wall, and a partition by the door
    g.fillStyle = PAL.seatD; g.fillRect(-600, 1180, 1420, 40);
    g.fillStyle = PAL.seat; g.beginPath(); g.roundRect(-600, 1100, 1420, 96, 18); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#c5cbd3'; g.fillRect(-600, 1220, 1420, 60);
    g.fillStyle = '#d0d5dc'; g.beginPath(); g.roundRect(770, 700, 44, 560, 16); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    // the floor
    g.fillStyle = PAL.floorIn; g.fillRect(-600, 1280, 2400, 900);
    // poles
    for (const px of o.poles || [-200, 640]) { g.fillStyle = INK; g.fillRect(px - 13, 200, 26, 1900); g.fillStyle = PAL.pole; g.fillRect(px - 9, 200, 18, 1900); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(px - 5, 200, 4, 1900); }
    g.restore();
  }
  // the route map over the door: a line of stops, the one the train is at lit, hers at the far end (a little house)
  function routeMap(g, x, y, w, n, at, t) {
    g.fillStyle = '#f7f8fa'; g.beginPath(); g.roundRect(x, y, w, 84, 10); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = PAL.stripe; g.lineWidth = 8; g.beginPath(); g.moveTo(x + 26, y + 42); g.lineTo(x + w - 26, y + 42); g.stroke();
    for (let i = 0; i <= n; i++) {
      const sx = x + 26 + (w - 52) * i / n;
      const here = Math.abs(i - at) < 0.5, blinkOn = here && Math.sin(TAU * 1.6 * t) > -0.2;
      g.beginPath(); g.arc(sx, y + 42, here ? 13 : 9, 0, TAU); g.fillStyle = here ? (blinkOn ? '#ff8a3d' : '#ffd2b0') : '#ffffff'; g.fill(); g.lineWidth = 3; g.strokeStyle = PAL.stripe; g.stroke();
    }
  }
  // the doors from inside, closing on the platform (close 0..1); the platform outside starts to slide once they shut
  function doorsInside(g, t, o = {}) {
    const close = clamp(o.close || 0), slide = o.travel || 0;
    g.fillStyle = '#e3e6eb'; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = PAL.ceilIn; g.fillRect(0, 0, 1080, 300); g.fillStyle = '#ffffff'; g.fillRect(0, 220, 1080, 26);
    const dx0 = 150, dx1 = 930, dy0 = 380, dy1 = 1760;
    // the platform outside the doorway
    g.save(); g.beginPath(); g.rect(dx0, dy0, dx1 - dx0, dy1 - dy0); g.clip();
    g.translate(-slide, 0);
    g.drawImage(cached('city21', 2000, 520, (c2) => city(c2, 0, 0, 2000, 520, 0, 21)), dx0 - 400, dy0);
    g.fillStyle = PAL.wall; g.fillRect(dx0 - 400, dy0 + 520, 2400, 160);
    g.fillStyle = PAL.floor; g.fillRect(dx0 - 400, dy0 + 680, 2400, dy1);
    g.fillStyle = PAL.tactile; g.fillRect(dx0 - 400, dy1 - 120, 2400, 46);
    for (let x = dx0 - 300; x < dx0 + 2000; x += 330) { g.fillStyle = PAL.frame; g.fillRect(x, dy0, 22, 700); }
    board(g, dx0 + 240, dy0 + 200, o.msg || 'DOORS CLOSING', o.time);
    g.restore();
    // the leaves
    const half = (dx1 - dx0) / 2, gap = (1 - close) * half * 0.95;
    for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? dx0 - gap : dx0 + half + gap;
      g.save(); g.beginPath(); g.rect(dx0, dy0, dx1 - dx0, dy1 - dy0); g.clip();
      g.fillStyle = PAL.door; g.fillRect(x0, dy0, half, dy1 - dy0);
      g.fillStyle = INK; g.fillRect(x0 + 50, dy0 + 120, half - 100, 520); g.fillStyle = 'rgba(30,36,70,0.85)'; g.fillRect(x0 + 56, dy0 + 126, half - 112, 508);
      g.strokeStyle = PAL.doorD; g.lineWidth = 5; g.strokeRect(x0 + 2, dy0 + 2, half - 4, dy1 - dy0 - 4);
      g.restore();
    }
    g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(dx0, dy0, dx1 - dx0, dy1 - dy0);
    // the door's light over the doorway (the ring sits round it)
    g.beginPath(); g.arc(540, 312, 22, 0, TAU); g.fillStyle = close < 0.98 ? '#ff6a3d' : '#6b6f78'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  }


  // the train's side from the platform, sliding away (shift px to the left as it leaves)
  function trainSide(g, x0, y0, w, h, shift) {
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
    const L = 3000, sx = x0 - shift;
    g.fillStyle = PAL.train; g.fillRect(sx - 200, y0, L, h);
    g.fillStyle = PAL.stripe; g.fillRect(sx - 200, y0 + h * 0.66, L, h * 0.08);
    for (let x = sx - 120; x < sx + L; x += 260) { g.fillStyle = INK; g.fillRect(x - 4, y0 + h * 0.16 - 4, 168, h * 0.34 + 8); g.fillStyle = '#f2e6c8'; g.fillRect(x, y0 + h * 0.16, 160, h * 0.34); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x, y0 + h * 0.16, 60, h * 0.34); }
    g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(sx - 200, y0, L, h);
    g.restore();
  }
  // a steel bench on the platform
  function bench(g, x, y, w) {
    g.fillStyle = INK; g.fillRect(x - w / 2 - 4, y - 4, w + 8, 44); g.fillStyle = '#c6ccd4'; g.fillRect(x - w / 2, y, w, 36);
    for (const lx of [x - w / 2 + 40, x + w / 2 - 60]) { g.fillStyle = INK; g.fillRect(lx - 3, y + 36, 26, 130); g.fillStyle = '#9aa1ab'; g.fillRect(lx, y + 36, 20, 126); }
  }

  window.WORLD = { trainSide, bench, PAL, city, platform, platformStatic, board, trainLight, doors, stairRail, outside, carriage, routeMap, doorsInside, cached, soft };
})();
