// The film: one canvas, painted by run.js as a pure function of the time, then the Root Cause end card.
import { makeFilm } from './run.js';
const canvas = document.createElement('canvas'); canvas.width = C.W; canvas.height = C.H; canvas.style.cssText = `width:${C.W}px;height:${C.H}px`;
const F = await makeFilm({ canvas, W: C.W, H: C.H, ss: +(new URLSearchParams(location.search).get('ss') || C.TL.ss || 2), base: 'mesh/', enc: 1 });
if (Math.abs(F.END - C.bt('end')) > 1e-6) throw new Error(`plan.js ends at ${F.END}, timeline.json at ${C.bt('end')}`);
C.scene({ name: 'lift', from: 'hook', to: 'end', build(root) { root.appendChild(canvas); }, run(t) { F.draw(t); } });
C.scene({ name: 'endcard', from: 'end', to: 'done', build(root, S) { ENDCARD.build(root, S); }, run(t, b, S) { ENDCARD.run(t - C.bt('end'), S); } });
C.start();
