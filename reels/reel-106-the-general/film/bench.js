import * as I from './ink.js'; import * as Gn from './general.js';
const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920), dpr = devicePixelRatio;
const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; c.style.cssText = `width:${W}px;height:${H}px`; document.body.appendChild(c); const g = c.getContext('2d'); g.scale(dpr, dpr);
const N = (k, d) => (Q.has(k) ? +Q.get(k) : d);
window.READY = (async () => {
  const what = Q.get('what');
  if (what === 'letters') { I.rect(g, 0, 0, W, H, I.CREAM); ['NOBODY', 'CAN KILL HIM', 'ABCDEFGHIJ', 'KLMNOPQRS', 'TUVWXYZ?', "0 1 2,.'", 'BE NICE TO', 'YOUR MOM', "IT DOESN'T", 'TAKE MUCH', 'I CALLED IN', 'SICK'].forEach((s, i) => I.word(g, s, 40, 40 + i * 150, 120, i % 2 ? I.RED : I.BLACK)); }
  else if (what === 'bust') { I.rect(g, 0, 0, W, H, I.RED); const s = N('s', 1.2); I.spikes(g, W / 2, H * 0.34, 36, 120, 1250, 820, 110, I.GOLD, 0.04); I.at(g, W / 2, N('y', 760), 0, s, () => { Gn.neck(g); Gn.chest(g); Gn.head(g, { turn: N('turn', 0), lid: N('lid', 0.35), smile: N('smile', 1), open: N('open', 0), kiss: N('kiss', 0), lookX: N('lx', 0) }); }); }
  else if (what === 'shot') { const { SHOTS } = await import('./shots.js'); const ts = (Q.get('strip') || Q.get('t') || '0').split(',').map(Number), cols = N('cols', ts.length), k = W / cols / 1080; ts.forEach((t, i) => { g.save(); g.translate((i % cols) * W / cols, Math.floor(i / cols) * 1920 * k); g.scale(k, k); g.beginPath(); g.rect(0, 0, 1080, 1920); g.clip(); SHOTS[Q.get('id')](g, t); g.restore(); }); }
  return true;
})();
import { hand, HANDS } from './hands.js'; import { side, FACES } from './side.js';
if (Q.get('what') === 'hands') { I.rect(g, 0, 0, W, H, I.RED); Object.keys(HANDS).forEach((k, i) => { const x = 60 + (i % 2) * 500, y = 220 + Math.floor(i / 2) * 420; I.rect(g, x - 60, y - 60 * 1.6 + 48, 80, 100, I.BLACK); hand(g, k, x + 20, y, 0, 2.2, { over: k === 'hold' ? () => { I.rect(g, 30, -22, 190, 12, I.CREAM); } : null }); hand(g, k, x + 60, y + 190, 0, 1.1, { skin: I.CREAM }); hand(g, k, x + 300, y + 190, 0, 1.1, { skin: I.GOLD, light: I.CREAM }); }); }
if (Q.get('what') === 'faces') { I.rect(g, 0, 0, W, H, I.RED); Object.keys(FACES).forEach((k, i) => { I.at(g, 220 + (i % 2) * 480, 420 + Math.floor(i / 2) * 480, 0, 1.4, () => side(g, { face: k, mouth: ['flat', 'frown', 'blow', 'smile', 'open'][i], brow: [0, 1, 0, 1, 0][i], shade: I.BLACK })); }); }
