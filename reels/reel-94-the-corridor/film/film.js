// On Monday It Grew Teeth: the whole film, shot by shot. One stage of paper, one sheet of card over it, and what's on them when.
(() => {
  const { scene, canvas } = C; C.fonts = ['700 condensed 100px Bahn', '600 semi-condensed 64px Bahn'];
  // every shot keeps its own clock, from the first motion test ([its old start, what's on]); how long each one lasts now is in timeline.json (tools/retime.py)
  const BASE = { monday: [0, NIGHT.monday], one: [1.8, DAY.one], tuesday: [3.1, NIGHT.tuesday], two: [4.4, DAY.two], wednesday: [5.2, NIGHT.wednesday], three: [8.5, DAY.three], drawing: [9.2, DAY.drawing], plaster: [10.2, DAY.plaster], colander: [10.7, DAY.colander], thursday: [11.3, NIGHT.thursday], stairs: [13.1, NIGHT.stairs],
    kitchen: [16.5, HOUSE.kitchen], mom: [18.4, HOUSE.mom], hide: [19.3, HOUSE.hide], hand: [20.0, HOUSE.hand], both: [22.5, HOUSE.both], climb: [25.4, HOUSE.climb], wall: [27.0, HOUSE.wall], open: [28.8, FRI.open], breath: [30.5, FRI.breath], row: [32.1, FRI.row], sees: [0, FRI.sees], end: [0, FRI.end] };
  const SHOTS = []; let T = 0; for (const [n, len] of C.TL.shots) { const [b, f] = BASE[n]; SHOTS.push({ n, f, shift: T - b, to: T + len }); T += len; }
  scene({ name: 'film', from: 0, to: 'end', build(root, S) { S.P = PAPER.stage(root); S.g = canvas(root); }, run(t, b, S) { KIT.clear(S.g); const q = SHOTS.find((s) => t + 1e-4 < s.to) || SHOTS[SHOTS.length - 1]; q.f(t - q.shift, S.g, S.P); } });
  UI.endcard();
  C.start();
  window.CUTS = SHOTS.map((s) => +s.to.toFixed(4)); window.SHOTS = SHOTS;
})();
