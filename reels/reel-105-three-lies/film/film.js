// THREE LIES · the film. One canvas. Everything in black steps on threes (ten drawings a second); the orange moves on ones.
// timeline.json "proof": [...] turns the whole film into a strip of test pictures, one per frame, for the cloud to print:
//   { "at": 12.3 } a moment of the film · { "test": "cast" } a sheet from tests.js. timeline.json "q" sets the sculpture's resolution.
(() => {
  const { scene, canvas, bt } = C, TL = C.TL, W = 1080, H = 1920;
  PRESS.init(+(new URLSearchParams(location.search).get('q')) || TL.q || .8);
  const OC = document.createElement('canvas'); OC.width = W; OC.height = H; const O = OC.getContext('2d');
  const clearO = () => { O.setTransform(1, 0, 0, 1, 0, 0); O.globalCompositeOperation = 'source-over'; O.fillStyle = '#000'; O.fillRect(0, 0, W, H); O.globalCompositeOperation = 'lighter'; };
  window.PAGE3 = { O, OC, clearO };
  // the renderer paints twice before the first real frame (at load, and a warm-up): nothing is sculpted for those
  let idle = 2;

  // the film at time t: find the shot, march its sculpture once per drawing, print it with this frame's fire and words on top
  function frame(g, t) {
    if (idle > 0) { idle--; return; }
    const list = window.SHOTS || []; let s = list[0]; for (const k of list) if (t >= k.from - 1e-6) s = k; if (!s) return;
    const d = Math.floor(t * 10 + 1e-4), td = Math.max(s.from, d / 10), st = s.pose(td, d);
    STAGE.shoot(st.def || s.def, st, s.id + JSON.stringify(st));          // a pose that hasn't changed isn't sculpted again
    clearO(); const pr = s.print ? s.print(t, st, O, d) || {} : {};
    // the cut lines breathe slowly: one picture holds for three drawings, unless the shot moves everything anyway
    STAGE.pull(g, { over: OC, seed: 1.37 + .61 * (Math.floor(d / (pr.boil || 3)) % 4), rs: 1.37 + .377 * (d % 23), ...pr });
  }

  if (TL.proof) {
    scene({ name: 'proof', from: 0, to: 'end', build(root, S) { S.g = canvas(root); }, run(t, b, S) {
      const it = TL.proof[Math.min(TL.proof.length - 1, Math.round(t * C.FPS))]; S.g.globalCompositeOperation = 'source-over'; S.g.setTransform(1, 0, 0, 1, 0, 0);
      if (it.test) { if (idle > 0) { idle--; return; } TESTS[it.test](S.g, it); } else frame(S.g, it.at);
    } });
  } else {
    scene({ name: 'film', from: 0, to: 'end', build(root, S) { S.g = canvas(root); }, run(t, b, S) { frame(S.g, t); } });
    UI.endcard();
  }
  // a first picture can take longer than a page is allowed to load: start once it has loaded
  if (document.readyState === 'complete') C.start(); else addEventListener('load', () => setTimeout(C.start, 0));
})();
