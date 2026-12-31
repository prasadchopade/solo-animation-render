// film.js: which shot is on screen when, and what people say, written where they are. The shots are in shots.js, the times in
// timeline.json (seconds; one beat is half a second, so the marks there are doubled).
import { Painter } from './paint.js';
import * as F from './shots.js';
const C = window.C, { scene, put, reg, el, bt, TL } = C;
await Promise.all(["700 100px Bahn", "600 60px Say", "600 60px Pen"].map((f) => document.fonts.load(f, 'WHO DID I KILL? 0123456789')));

// the cut: [mark, shot]; each runs until the next
const CUT = F.CUT.filter(([m]) => m in TL.marks);
await Promise.all([...new Set(CUT.map(([, S]) => S.set))].map(F.loadLight));

scene({
  name: 'film', from: 'hook', to: 'end',
  build(root, S) {
    const c = el('canvas', { style: 'position:absolute;left:0;top:0;width:1080px;height:1920px' }, root); S.P = new Painter(c, 1080, 1920); window.PAINTER = S.P;
    S.says = F.SAY.filter((q) => q.at in TL.marks || typeof q.at === 'number').map((q) => ({ q, e: reg(el('div', { class: 'say', style: `left:${q.x}px;top:${q.y}px;${q.size ? `font-size:${q.size}px;` : ''}${q.w ? 'text-align:center;transform-origin:50% 50%;' : ''}` }, root, q.html), { hide: true }) }));
  },
  run(t, b, S) {
    let i = 0; while (i + 1 < CUT.length && t >= bt(CUT[i + 1][0]) - 1e-6) i++;
    const t0 = bt(CUT[i][0]), t1 = i + 1 < CUT.length ? bt(CUT[i + 1][0]) : bt('end'); CUT[i][1].render(S.P, t - t0, { t, len: t1 - t0, T: (m) => bt(m) - t0 });
    for (const { q, e } of S.says) { const a = bt(q.at) + (q.dt || 0), z = q.to ? bt(q.to) + (q.dz || 0) : a + (q.dur || 1.4); put(e, { hide: !(t >= a && t < z) }); }
  },
});
window.UI.endcard();
C.start();
