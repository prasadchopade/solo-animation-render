// On Monday It Grew Teeth: the whole film, shot by shot. One stage of paper, one sheet of card over it, and what's on them when.
(() => {
  const { scene, canvas } = C; C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn'];
  // [ends at, what's on, 'card' | 'paper']
  const SHOTS = [[1.8, NIGHT.monday], [3.1, DAY.one], [4.4, NIGHT.tuesday], [5.2, DAY.two], [8.5, NIGHT.wednesday], [9.2, DAY.three], [10.2, DAY.drawing], [10.7, DAY.plaster], [11.3, DAY.colander], [13.1, NIGHT.thursday], [16.5, NIGHT.stairs], [18.4, HOUSE.kitchen], [19.3, HOUSE.mom], [20.0, HOUSE.hide], [22.5, HOUSE.hand], [25.4, HOUSE.both], [27.0, HOUSE.climb], [28.8, HOUSE.wall], [30.5, FRI.open], [32.1, FRI.breath], [34.1, FRI.row], [41.2, FRI.end]];
  scene({ name: 'film', from: 0, to: 'end', build(root, S) { S.P = PAPER.stage(root); S.g = canvas(root); }, run(t, b, S) { KIT.clear(S.g); const q = SHOTS.find((s) => t + 1e-4 < s[0]) || SHOTS[SHOTS.length - 1]; q[1](t, S.g, S.P); } });
  UI.endcard();
  C.start();
  window.CUTS = [...SHOTS.map((s) => s[0])].sort((a, b) => a - b);
})();
