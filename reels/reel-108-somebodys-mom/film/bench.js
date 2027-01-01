// bench.js: any piece of the film, for looking at it (tools/still.mjs)
import * as P from './pen.js'; import * as L from './letters.js';
const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920), dpr = devicePixelRatio, N = (k, d) => (Q.has(k) ? +Q.get(k) : d);
const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; c.style.cssText = `width:${W}px;height:${H}px`; document.body.appendChild(c); const g = c.getContext('2d'); g.scale(dpr, dpr);
const WHAT = {
  pen: () => P.sheet(g, W, H, (k) => { L.type(k, 'STATEMENT No.', 80, 120, 54); L.rule(k, 80, 140, 1000, 140); }, (k) => {
    ['B', 'K', 'R', 'G'].forEach((i, n) => { const x = 60 + n * 250; P.line(k, [[x, 200], [x + 90, 240], [x + 200, 190]], { ink: i, seed: n + 1 }); P.line(k, [[x + 100, 320]].concat(P.oval(x + 100, 330, 70).slice(1)), { ink: i, closed: true, seed: n + 9 }); P.hatch(k, P.box(x, 440, 210, 200), { ink: i, seed: n + 3 }); P.solid(k, P.box(x, 680, 210, 160), { ink: i, seed: n + 5 }); P.curls(k, P.oval(x + 100, 950, 95), { ink: i, seed: n + 2 }); });
    L.write(k, "SOMEBODY'S MOM", 60, 1090, 100, { ink: 'R', bold: 6, fat: 15, w: 5 }); L.write(k, 'ABCDEFGHIJKLM', 60, 1250, 80, { ink: 'K' }); L.write(k, 'NOPQRSTUVWXYZ', 60, 1370, 80, { ink: 'K' }); L.write(k, "0123456789 .,:'?!-", 60, 1490, 80, { ink: 'K' }); L.write(k, 'abcdefghijklmnopq', 60, 1610, 80); L.write(k, 'rstuvwxyz my mom', 60, 1740, 80); }),
};
window.READY = (async () => { await Promise.all([document.fonts.load('700 condensed 60px Bahn'), document.fonts.load('600 semi-condensed 60px Bahn')]); const w = Q.get('what'); P.boil(N('boil', 0)); if (WHAT[w]) await WHAT[w](); else { const m = await import('./bench2.js'); await m.default[w](g, { W, H, N, Q }); } return true; })();
