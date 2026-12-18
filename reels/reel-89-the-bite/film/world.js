// film/world.js: the places and the snake. Flat, bright, saturated daylight (the look of reels 20 and 48).
(() => {
  const { clamp, lerp, span, TAU, E, key, rng, noise, polar, ang, dist, mixp, rrect, circle, ellipse, blob, curve, tube, txt } = window.L;

  const COL = {
    sky0: '#4FB3F2', sky1: '#9ED8FA', sky2: '#D2EEFB', far: '#9ACDA8', farD: '#86C097', mid: '#6CBD5C', midD: '#58A84B',
    meadow: '#8CC84B', meadow2: '#7AB842', near: '#6FAE3C', dirt: '#E6BD7E', dirtD: '#CFA062', dirtL: '#F0CF98', pebble: '#C79A5E',
    grass: '#5FA634', grassL: '#9CCB4E', gold: '#D7C75A', tree: '#3E8E3A', treeD: '#2F7330', trunk: '#7A5233',
  };

  // ---------------------------------------------------------------- sky and hills (shared by the trail, the valley and the descent)
  function sky(g, horizon = 700) {
    const gr = g.createLinearGradient(0, 0, 0, horizon);
    gr.addColorStop(0, COL.sky0); gr.addColorStop(0.75, COL.sky1); gr.addColorStop(1, COL.sky2);
    g.fillStyle = gr; g.fillRect(-400, -200, 2900, horizon + 260);
    const sun = g.createRadialGradient(150, 110, 10, 150, 110, 420);
    sun.addColorStop(0, 'rgba(255,253,228,0.95)'); sun.addColorStop(0.18, 'rgba(255,248,205,0.55)'); sun.addColorStop(1, 'rgba(255,248,205,0)');
    g.fillStyle = sun; g.fillRect(-300, -200, 1200, 900);
  }
  function cloud(g, x, y, s) {
    g.fillStyle = 'rgba(255,255,255,0.92)';
    for (const [dx, dy, r] of [[0, 0, 38], [40, -16, 46], [88, -4, 40], [124, 8, 30], [-34, 10, 28]]) { circle(g, x + dx * s, y + dy * s, r * s); g.fill(); }
    rrect(g, x - 60 * s, y + 4 * s, 210 * s, 34 * s, 17 * s); g.fill();
  }
  // a rolling ridge: y(x) = base + sum of sines; filled down to `bottom`
  function ridge(g, base, amps, col, bottom = 2100, x0 = -400, x1 = 2900) {
    g.beginPath(); g.moveTo(x0, bottom);
    for (let x = x0; x <= x1; x += 20) { let y = base; for (const [a, f, p] of amps) y += a * Math.sin(x * f + p); g.lineTo(x, y); }
    g.lineTo(x1, bottom); g.closePath(); g.fillStyle = col; g.fill();
  }
  const ridgeY = (x, base, amps) => { let y = base; for (const [a, f, p] of amps) y += a * Math.sin(x * f + p); return y; };
  function tree(g, x, y, s) {
    g.fillStyle = COL.trunk; g.fillRect(x - 4 * s, y - 6 * s, 8 * s, 22 * s);
    g.fillStyle = COL.treeD; circle(g, x + 4 * s, y - 18 * s, 22 * s); g.fill();
    g.fillStyle = COL.tree; circle(g, x - 3 * s, y - 22 * s, 20 * s); g.fill();
  }

  // ---------------------------------------------------------------- the trail (frame 0's world; screen = world at camera 1)
  const FAR_AMPS = [[14, 0.004, 0.5], [8, 0.011, 2]], MID_AMPS = [[22, 0.0032, 1.6], [10, 0.009, 0.2]];
  // the trail's edges as a function of y: a gentle bend, wide at the bottom, narrow at the meadow's far edge (y 760)
  function trailEdges(y) {
    const k = clamp((y - 760) / (1920 - 760)), c = 560 + 90 * Math.sin(k * 2.2) - 60 * k, w = lerp(70, 1150, Math.pow(k, 1.25));
    return [c - w / 2, c + w / 2];
  }
  const R1 = rng(89);
  const PEBBLES = Array.from({ length: 70 }, () => { const y = 790 + Math.pow(R1(), 0.8) * 1130, [a, b] = trailEdges(y); return [lerp(a + 20, b - 20, R1()), y, 2 + R1() * 6 * (y / 1920), R1()]; });
  const TUFTS = Array.from({ length: 120 }, () => { const y = 760 + Math.pow(R1(), 0.7) * 1180; return [R1(), y, R1(), R1()]; });
  const FLOWERS = Array.from({ length: 160 }, () => { const y = 740 + Math.pow(R1(), 0.85) * 1200; return [R1() * 1300 - 110, y, Math.floor(R1() * 4), R1()]; });
  const TALL = Array.from({ length: 70 }, () => [R1(), R1(), R1(), R1()]);           // the tall grass where the snake goes

  function grassTuft(g, x, y, s, sway, col) {
    g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = 3.2 * s;
    for (let i = -2; i <= 2; i++) {
      g.beginPath(); g.moveTo(x + i * 4 * s, y);
      g.quadraticCurveTo(x + i * 7 * s + sway * 4, y - 16 * s, x + i * 11 * s + sway * 9, y - (24 + (2 - Math.abs(i)) * 7) * s); g.stroke();
    }
  }
  function flower(g, x, y, s, kind) {
    const cols = ['#FFFFFF', '#FFE15A', '#FF8FB1', '#B79CFF'];
    g.fillStyle = cols[kind];
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circle(g, x + Math.cos(a) * 4.2 * s, y + Math.sin(a) * 4.2 * s, 3.6 * s); g.fill(); }
    g.fillStyle = kind === 1 ? '#F29B21' : '#FFD23F'; circle(g, x, y, 2.6 * s); g.fill();
  }

  // the trail world, back to front up to (not including) the people; t drives the breeze
  function trailBack(g, t) {
    sky(g, 720);
    cloud(g, 760, 210, 1.0); cloud(g, 120, 600, 0.75); cloud(g, 930, 620, 0.6);
    ridge(g, 690, FAR_AMPS, COL.far);
    for (const [x, s] of [[80, 0.7], [140, 0.8], [690, 0.7], [760, 0.9], [1000, 0.75]]) tree(g, x, ridgeY(x, 690, FAR_AMPS) + 8, s);
    ridge(g, 760, MID_AMPS, COL.mid);
    ridge(g, 790, [[10, 0.004, 0.3]], COL.meadow);
    // the meadow darkens a little toward us
    const mg = g.createLinearGradient(0, 790, 0, 1920); mg.addColorStop(0, COL.meadow); mg.addColorStop(1, COL.near);
    g.fillStyle = mg; g.fillRect(-400, 800, 2900, 1200);
    // the trail
    g.beginPath();
    for (let y = 760; y <= 1960; y += 20) { const [a] = trailEdges(y); y === 760 ? g.moveTo(a, y) : g.lineTo(a, y); }
    for (let y = 1960; y >= 760; y -= 20) { const [, b] = trailEdges(y); g.lineTo(b, y); }
    g.closePath();
    const tg = g.createLinearGradient(0, 760, 0, 1920); tg.addColorStop(0, COL.dirtL); tg.addColorStop(1, COL.dirt);
    g.fillStyle = tg; g.fill();
    g.save(); g.clip();
    // worn ruts and pebbles
    g.strokeStyle = 'rgba(190,140,80,0.35)'; g.lineWidth = 6; g.lineCap = 'round';
    for (const off of [-0.18, 0.2]) { g.beginPath(); for (let y = 780; y <= 1920; y += 30) { const [a, b] = trailEdges(y); const x = lerp(a, b, 0.5 + off); y === 780 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    for (const [x, y, r, k] of PEBBLES) { g.fillStyle = k < 0.5 ? COL.pebble : '#B8884F'; ellipse(g, x, y, r * 1.4, r * 0.8); g.fill(); }
    g.restore();
    // grass and flowers along the edges and the meadow
    for (const [u, y, k, ph] of TUFTS) {
      const [a, b] = trailEdges(y), s = 0.5 + 1.4 * ((y - 760) / 1160);
      const x = u < 0.5 ? a - 10 - k * 120 * s : b + 10 + k * 120 * s;
      grassTuft(g, x, y, s, Math.sin(t * 1.6 + ph * 6) * 0.8, ph < 0.5 ? COL.grass : COL.grassL);
    }
    for (const [x, y, kind, ph] of FLOWERS) {
      const [a, b] = trailEdges(y); if (x > a - 8 && x < b + 8) continue;
      flower(g, x + Math.sin(t * 1.3 + ph * 9) * 1.5, y, 0.5 + 1.3 * ((y - 740) / 1180), kind);
    }
  }
  // the tall grass at the trail's right edge (drawn over the snake, so it slips in behind it)
  function trailFront(g, t) {
    for (const [u, v, w, ph] of TALL) {
      const x = 935 + u * 230, y = 1250 + v * 120, h = 90 + w * 120, sway = Math.sin(t * 1.7 + ph * 7) * 7;
      g.strokeStyle = ph < 0.33 ? COL.gold : ph < 0.66 ? COL.grassL : COL.grass; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sway * 0.4 - 8, y - h * 0.55, x + sway - 18 + w * 20, y - h); g.stroke();
    }
  }

  // ---------------------------------------------------------------- the snake: a body that follows its head's path
  // The head travels along a path (arc length h); every body point is where the head was, so the body bends through
  // the same S-curves (no sliding cut-out). Key poses are keys on h.
  function pathOf(pts) {
    const segs = []; let total = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = dist(pts[i], pts[i + 1]); segs.push([total, l]); total += l; }
    const at = (s) => {
      if (s <= 0) { const a = ang(pts[1], pts[0]); return [polar(pts[0], a, -s), a + Math.PI]; }
      for (let i = 0; i < segs.length; i++) {
        const [s0, l] = segs[i];
        if (s <= s0 + l || i === segs.length - 1) { const k = (s - s0) / l; return [mixp(pts[i], pts[i + 1], k), ang(pts[i], pts[i + 1])]; }
      }
    };
    return { at, total };
  }
  // smooth the control points into a dense path first (Catmull-Rom)
  function dense(pts, n = 12) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)];
      for (let j = 0; j < n; j++) {
        const u = j / n, u2 = u * u, u3 = u2 * u;
        out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3)));
      }
    }
    out.push(pts[pts.length - 1]); return out;
  }
  const SNAKE_PATH = pathOf(dense([[470, 1262], [560, 1238], [640, 1262], [722, 1236], [800, 1206], [866, 1222], [930, 1196], [1000, 1170], [1080, 1150], [1170, 1122], [1260, 1100]]));
  const SNAKE_LEN = 560;
  // h(t): the head's place on the path. Frame 0: the head already leaving, the body in an S across the dirt.
  const snakeH = (t) => key(t, [[0, 400], [0.5, 470, E.out], [0.8, 482, E.io], [2.5, 1040, E.io], [3.2, 1180, E.out]]);
  function snake(g, t, o = {}) {
    const h = o.h ?? snakeH(t), P = o.path || SNAKE_PATH, Ls = o.len || SNAKE_LEN, N = 70;
    const pts = [], wid = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, s = h - Ls + u * Ls; pts.push(P.at(s)[0]);
      // tail thin → body → a narrower neck → the head
      wid.push(u < 0.75 ? lerp(6, 42, Math.pow(u / 0.75, 0.6)) : u < 0.93 ? lerp(42, 29, (u - 0.75) / 0.18) : 30);
    }
    g.save();
    // shadow on the dirt
    g.globalAlpha *= 0.25; tube(g, pts.map((p) => [p[0] + 5, p[1] + 9]), wid.map((w) => w * 0.95), '#7A5A2A'); g.globalAlpha /= 0.25;
    tube(g, pts, wid.map((w) => w + 5), '#3A3016');            // outline
    tube(g, pts, wid, '#8E7C3C');                              // body
    tube(g, pts.map((p, i) => [p[0], p[1] + wid[i] * 0.22]), wid.map((w) => w * 0.42), '#BBA766');   // a lighter flank
    // blotches ride the body (they belong to body arc length, so they move with it)
    for (let i = 4; i < N - 8; i += 5) {
      const p = pts[i], q = pts[i + 1], a = ang(p, q), w = wid[i];
      g.fillStyle = '#4A3E19'; ellipse(g, p[0], p[1] - w * 0.08, w * 0.36, w * 0.3, a); g.fill();
    }
    // the head: a broad triangle along the path's direction at the front
    const [hp, ha] = P.at(h);
    g.translate(hp[0], hp[1]); g.rotate(ha); g.scale(1.15, 1.15);
    g.fillStyle = '#3A3016'; blob(g, [[-14, -19], [16, -17], [34, -8], [38, 0], [34, 8], [16, 17], [-14, 19]]); g.fill();
    g.fillStyle = '#8E7C3C'; blob(g, [[-11, -15.5], [15, -14], [31, -6.5], [34, 0], [31, 6.5], [15, 14], [-11, 15.5]]); g.fill();
    g.fillStyle = '#4A3E19'; ellipse(g, 4, 0, 10, 6); g.fill();
    // the eye (yellow, a slit pupil) on the side we see
    g.fillStyle = '#F2D23A'; circle(g, 17, -8, 5.2); g.fill(); g.fillStyle = '#1B1607'; ellipse(g, 17, -8, 1.3, 4.2); g.fill();
    // the tongue flicks (two quick flicks, key-posed)
    const fl = Math.max(0, Math.sin(span(t, 0.3, 0.75) * Math.PI)) + Math.max(0, Math.sin(span(t, 1.6, 1.95) * Math.PI));
    if (fl > 0.02 && !o.noTongue) {
      g.strokeStyle = '#D23A3A'; g.lineWidth = 2.4; g.lineCap = 'round';
      const L1 = 38 + 22 * fl;
      g.beginPath(); g.moveTo(36, 0); g.lineTo(L1, 0); g.lineTo(L1 + 8, -5); g.moveTo(L1, 0); g.lineTo(L1 + 8, 5); g.stroke();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- the valley (the glance down to the car park)
  function valley(g, t) {
    sky(g, 700);
    cloud(g, 300, 230, 0.9); cloud(g, 820, 520, 0.7);
    ridge(g, 660, [[18, 0.0035, 2.1], [9, 0.01, 0.4]], COL.far);
    ridge(g, 760, [[30, 0.003, 0.9], [12, 0.008, 1.7]], COL.farD);
    // the valley floor, far below, and the slope we stand on falling to it
    g.fillStyle = '#A6D98A'; g.fillRect(-400, 1080, 2900, 900);
    g.beginPath(); g.moveTo(-400, 760); g.bezierCurveTo(200, 760, 420, 1020, 760, 1120); g.bezierCurveTo(900, 1160, 1100, 1180, 1500, 1190); g.lineTo(1500, 2100); g.lineTo(-400, 2100); g.closePath();
    g.fillStyle = COL.mid; g.fill();
    // the trail zigzagging down the slope to the car park
    g.strokeStyle = COL.dirtL; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); [[120, 1880], [520, 1650], [180, 1470], [560, 1320], [330, 1210], [640, 1150], [780, 1168]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    for (const [x, y, s] of [[40, 1500, 1.3], [660, 1420, 1.1], [90, 1260, 0.9], [720, 1270, 0.8], [960, 1210, 0.7], [880, 1080, 0.6]]) tree(g, x, y, s);
    // the car park and the car (tiny)
    g.fillStyle = '#B9B4A6'; rrect(g, 740, 1150, 130, 44, 8); g.fill();
    g.fillStyle = '#2E6FD8'; rrect(g, 786, 1158, 34, 15, 5); g.fill(); g.fillStyle = '#9FD3F5'; rrect(g, 794, 1154, 18, 8, 3); g.fill();
    g.fillStyle = '#222'; circle(g, 792, 1173, 3.4); g.fill(); circle(g, 814, 1173, 3.4); g.fill();
  }

  // ---------------------------------------------------------------- the descent (the stretcher shot's background)
  // seen from the trail as it drops round a bend; u = how far we've walked (scrolls the ground)
  function descent(g, t, u) {
    sky(g, 640);
    cloud(g, 820, 330, 0.8);
    ridge(g, 640, [[16, 0.004, 1.2], [8, 0.012, 3]], COL.far);
    for (const [x, s] of [[200, 0.7], [520, 0.6], [940, 0.75]]) tree(g, x, ridgeY(x, 640, [[16, 0.004, 1.2], [8, 0.012, 3]]) + 8, s);
    ridge(g, 720, [[26, 0.003, 0.4]], COL.mid);
    const mg = g.createLinearGradient(0, 730, 0, 1920); mg.addColorStop(0, COL.meadow); mg.addColorStop(1, COL.near);
    g.fillStyle = mg; g.fillRect(-400, 740, 2900, 1300);
    // the far switchback (where the cameo stands) and our trail coming down toward us
    g.strokeStyle = COL.dirtL; g.lineWidth = 16; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-50, 905); g.bezierCurveTo(300, 880, 620, 930, 900, 905); g.lineTo(1200, 890); g.stroke();
    g.beginPath(); g.moveTo(700, 800); g.bezierCurveTo(850, 860, 1000, 870, 1150, 880); g.stroke();
    g.fillStyle = COL.dirt;
    g.beginPath(); g.moveTo(330, 960); g.bezierCurveTo(500, 950, 640, 960, 760, 980); g.lineTo(1300, 1960); g.lineTo(-300, 1960); g.bezierCurveTo(0, 1500, 200, 1100, 330, 960); g.closePath(); g.fill();
    // pebbles scroll past as we walk
    const r = rng(7);
    for (let i = 0; i < 40; i++) {
      const x0 = r(), y0 = r(), sz = r();
      const y = 980 + ((y0 * 980 + u * 260) % 980), k = (y - 980) / 980, x = lerp(560, lerp(-200, 1250, x0), k);
      g.fillStyle = sz < 0.5 ? COL.pebble : '#B8884F'; ellipse(g, x, y, (3 + sz * 8) * (0.4 + k), (2 + sz * 5) * (0.4 + k)); g.fill();
    }
    for (let i = 0; i < 26; i++) {
      const x0 = r(), y0 = r(), side = r() < 0.5 ? -1 : 1;
      const y = 960 + ((y0 * 1000 + u * 260) % 1000), k = (y - 960) / 1000;
      grassTuft(g, side < 0 ? lerp(300, -260, k) - x0 * 120 : lerp(800, 1340, k) + x0 * 120, y, 0.6 + k * 1.6, Math.sin(t * 1.5 + x0 * 9) * 0.7, x0 < 0.5 ? COL.grass : COL.grassL);
    }
  }

  // ---------------------------------------------------------------- the hospital entrance (the epilogue)
  function hospital(g, t, open) {
    g.fillStyle = '#EAF0F4'; g.fillRect(-200, -200, 1500, 2400);
    g.fillStyle = '#DCE5EC'; g.fillRect(-200, 1180, 1500, 40);
    // the sign (decorative, above the doors)
    g.fillStyle = '#1F6FB8'; rrect(g, 340, 286, 400, 90, 14); g.fill();                         // inside the top safe line (269)
    txt(g, 'HOSPITAL', 540, 352, { size: 60, align: 'center', color: '#FFFFFF', weight: 700, scenery: true });
    // the doorway, its frame and the sliding glass
    g.fillStyle = '#8D9AA6'; g.fillRect(170, 380, 740, 840);
    g.fillStyle = '#DDEFF7'; g.fillRect(190, 400, 700, 800);
    const k = E.io(open), w = 350;
    for (const side of [-1, 1]) {
      const x = side < 0 ? 190 - k * w * 0.95 : 540 + k * w * 0.95;
      g.fillStyle = 'rgba(150,205,230,0.55)'; g.fillRect(x, 400, w, 800);
      g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.moveTo(x + 40, 420); g.lineTo(x + 110, 420); g.lineTo(x + 40, 560); g.closePath(); g.fill();
      g.fillStyle = '#7E8B97'; g.fillRect(x + (side < 0 ? w - 10 : 0), 400, 10, 800);
    }
    // the pavement outside
    const pg = g.createLinearGradient(0, 1200, 0, 1920); pg.addColorStop(0, '#D7CFC1'); pg.addColorStop(1, '#C9C0B0');
    g.fillStyle = pg; g.fillRect(-200, 1220, 1500, 800);
    g.strokeStyle = 'rgba(150,140,125,0.35)'; g.lineWidth = 3;
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(540 + (i - 4) * 60, 1220); g.lineTo(540 + (i - 4) * 260, 1920); g.stroke(); }
    for (const y of [1290, 1420, 1600, 1830]) { g.beginPath(); g.moveTo(-200, y); g.lineTo(1300, y); g.stroke(); }
    g.fillStyle = '#5C6670'; rrect(g, 330, 1225, 420, 46, 10); g.fill();        // the doormat
  }

  window.WD = { COL, sky, cloud, ridge, tree, trailEdges, trailBack, trailFront, grassTuft, flower, snake, snakeH, SNAKE_PATH, pathOf, dense, valley, descent, hospital };
})();
