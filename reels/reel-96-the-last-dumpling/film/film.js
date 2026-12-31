// The film is one canvas: window.FILM.paint(g, t) in shots.js + act1–3.js, a pure function of t. Every cut and every syllable is in timing.js.
(() => {
  const { scene, canvas } = C, paint = window.FILM.paint;   // C.start() puts its own FILM on the window, so keep ours
  scene({ name: 'film', from: 'hook', to: 'end', build(root, S) { S.g = canvas(root); }, run(t, b, S) { S.g.save(); paint(S.g, t); S.g.restore(); } });
  window.UI.endcard();   // 'end' → 'done', 3.0 s, unchanged
  C.start();
})();
