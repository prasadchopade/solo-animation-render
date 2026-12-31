// The film is one function of time, FILMPAINT.paint(g, t) in scenes.js, on one canvas from frame 0 to 'end'. Then the Root Cause end card.
(() => {
  const { scene, canvas } = C;
  C.fonts = [];                                     // the letters are cut by hand in print.js
  scene({ name: 'lake', from: 'hook', to: 'end', build(root, S) { S.g = canvas(root); }, run(t, b, S) { FILMPAINT.paint(S.g, t); } });
  UI.endcard();
  C.start();
})();
