// look2.js — more test pages: the busts, the hands, what moves in a face (not part of the film)
(() => {
  const I = window.INKS, M = window.MEN, C = window.CAST, P = window.PROPS, { paper, ln, brush, PAPER, INK } = I, L = window.LOOK;
  // the film at a second:  node tools/look.mjs film:12.4
  L.film = (g, t) => window.FILM.paint(g, t);
  // the cover: the first blow, with the title as wide as the picture. Everything that matters is inside the grid's 3:4 (y 240 to 1680)
  L.cover = (g) => { paper(g); g.save(); g.translate(0, 26); window.ACT1.opening(g, 0.0333); g.restore(); const o = { w: 0.225, cond: 0.98, track: 0.12 }; window.LET.line(g, 'ONLY ONE', 72, 414, 146, { ...o, seed: 3 }); window.LET.line(g, 'OF THEM', 72, 580, 146, { ...o, seed: 9 }); window.LET.line(g, 'CAN PAY.', 72, 746, 146, { ...o, seed: 14 }); };
  L.faces = (g) => { paper(g);
    const T = [{ jaw: 0 }, { jaw: 0.5 }, { jaw: 1 }, { mouth: 'flat', eyes: 'open', jaw: 0.6 }, { eyes: 'open', lid: 0.5 }, { eyes: 'open', lid: 0.1 }, { sq: 0.12, shx: 14, hx: -20, hy: 10 }, { gl: 0.8, hx: 16, hy: -8 }];
    T.forEach((e, i) => M.tallQ(g, 150 + (i % 4) * 260, 200 + Math.floor(i / 4) * 300, 1.05, { seed: 1, e }));
    const R = [{ jaw: 0 }, { jaw: 0.5 }, { jaw: 1 }, { mouth: 'flat', eyes: 'open', jaw: 0.7 }, { eyes: 'open', lid: 0.5, mouth: 'flat' }, { mu: 1 }, { sq: 0.12, shx: 14, hx: -14, hy: 12 }, { hx: 14, hy: -14 }];
    R.forEach((e, i) => M.roundQ(g, 150 + (i % 4) * 260, 800 + Math.floor(i / 4) * 300, 1.0, { seed: 1, e }));
    [{ lid: 1 }, { lid: 0.4 }, { lid: 0.1 }, { eyes: 'open', brow: 1, mouth: 'smile' }].forEach((e, i) => M.waiterF(g, 150 + i * 260, 1410, 0.95, { seed: 1, e }));
    M.handSlap(g, 60, 1660, 1.2, { fa: [-0.2, 0, 0, 0.1], fl: [1, 0.7, 0.8, 1] }); M.handSlap(g, 400, 1660, 1.2, { fl: [0.6, 0.6, 0.6, 0.6], ta: 0.3 }); M.handSlap(g, 740, 1660, 1.2, { chub: 1, spread: 0.2, ta: 0.25 }); window.LET.line(g, 'HALF OF IT', 60, 1880, 80, { chars: 6.5 }); };
})();
