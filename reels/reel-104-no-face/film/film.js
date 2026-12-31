// film.js: which scene is on when, and what people say, written where they are. The scenes are in acts.js, the times in
// timeline.json (one beat is half a second). Everything is a pure function of the time.
import { Painter } from './paint.js';
import { loadLight } from './shots.js';
import { CUT, SAY } from './acts.js';
const C = window.C, { scene, put, reg, el, bt, TL } = C;
await Promise.all(['700 100px Bahn', '600 60px Say'].map((f) => document.fonts.load(f, 'WHO DID I KILL? OPERATION A SUCCESS 0123456789 beep')));
const made = new Map(), get = ([, S, o = {}]) => { const k = S.name + JSON.stringify(o); if (!made.has(k)) made.set(k, new S(o)); return made.get(k); };
for (const c of CUT) await loadLight(get(c).set);
const W = window.WORDS, line = (p) => { const w = W.filter((q) => q.p === p); return [w[0].t0 - 0.04, w[w.length - 1].t1 + 0.34]; };

scene({
  name: 'film', from: 'hook', to: 'end',
  build(root, S) {
    const c = el('canvas', { style: 'position:absolute;left:0;top:0;width:1080px;height:1920px' }, root); S.P = new Painter(c, 1080, 1920);
    S.says = SAY.map((q) => { const [a, z] = q.vo ? line(q.vo) : [bt(q.at) + q.dt, bt(q.at) + q.dt + q.dur]; return { a, z, e: reg(el('div', { class: 'say' + (q.dim ? ' dim' : ''), style: `left:${q.x}px;top:${q.y}px;font-size:${q.size}px;` }, root, q.html), { hide: true }) }; });
    S.says.forEach((q, i) => S.says.forEach((r, k) => { if (k !== i && SAY[k].vo && SAY[i].vo && SAY[k].x === SAY[i].x && r.a > q.a && r.a < q.z) q.z = r.a; }));
  },
  run(t, b, S) {
    let i = 0; while (i + 1 < CUT.length && t >= bt(CUT[i + 1][0]) - 1e-6) i++;
    get(CUT[i]).render(S.P, t - bt(CUT[i][0]) + (CUT[i][3] || 0), { abs: t });
    const t1 = i + 1 < CUT.length ? bt(CUT[i + 1][0]) : bt('end'), t0 = bt(CUT[i][0]);
    for (const { a, z, e } of S.says) put(e, { hide: !(t >= a && t < z && a >= t0 - 0.06 && a < t1) });
  },
});
window.UI.endcard();
C.start();
