// Reel 62 · Who's Choking?: the five at the table, each with their own look (no shared characters: the studio's rule).
// 1 Dad (big, bearded, a red holiday sweater), 2 his teenage daughter (a ponytail, a green hoodie, her phone),
// 3 Grandpa at the head (a full shock of white hair, bushy brows, a mustard cardigan; no glasses, no stick: the desk's note on
// an old man who read as a famous one), 4 Mom (shoulder-length dark waves, a blue dress, a small gold necklace),
// 5 the boy (a cowlick, a striped sweater). One family, one skin.
(() => {
  const { PAL, cutPath, block, stroke, gouge } = window.PR;
  const { SKIN } = window.PPL;
  const TAU = Math.PI * 2;

  const darkHair = '#2a1c16', brownHair = '#4a2e1c';
  const FAM = {};

  FAM.dad = {
    seed: 11, jaw: 1.15, shirt: PAL.red, sleeve: PAL.red, browW: 7,
    hair(g, P, layer, E) {
      if (layer !== 'front') return;
      const tw = E.turn || 0;
      block(g, () => cutPath(g, [[-52, -20], [-50, -48], [-30, -68], [0, -72], [32, -68], [52, -46], [53, -18], [44, -34], [20, -50], [-8, -48], [-34, -40], [-46, -24]].map(([x, y]) => [x + tw * 5, y]), 1, 12), darkHair, { lw: 5 });
      gouge(g, () => cutPath(g, [[-50, -48], [-30, -68], [0, -72], [32, -68], [52, -46], [20, -50], [-8, -48], [-34, -40]], 0, 12), [-55, -75, 55, -30], { ang: -0.3, gap: 9, len: 16, w: 2.4, dens: 0.5, seed: 12 });
    },
    under(g, P, E, fx, fy) {                     // a full beard, cut around the mouth
      const m = (E.mouth && E.mouth.open) || 0;
      const pts = [[-50, 0], [-44, 34], [-26, 62 + m * 8], [0, 74 + m * 10], [26, 62 + m * 8], [44, 34], [50, 0], [40, 10], [30, 22], [14, 24], [0, 22], [-14, 24], [-30, 22], [-40, 10]];
      const bp = () => cutPath(g, pts.map(([x, y]) => [x + fx * 0.9, y + fy * 0.5]), 1.2, 13);
      block(g, bp, darkHair, { lw: 4.5 });
      gouge(g, bp, [-55, 0, 55, 80], { ang: 1.35, gap: 8, len: 14, w: 2.2, dens: 0.55, seed: 14 });
    },
    over(g, P, E, fx, fy) {                      // the moustache over the lip
      block(g, () => cutPath(g, [[-24, 26], [-10, 20], [0, 23], [10, 20], [24, 26], [12, 31], [0, 29], [-12, 31]].map(([x, y]) => [x + fx * 0.9, y + fy * 0.6]), 0.8, 15), darkHair, { lw: 3.5 });
    },
    shirtFx(g, P, T, tp) {                       // the holiday sweater: a cream zigzag band across the chest
      g.save(); tp(); g.clip();
      const y0 = 190, sw = T.sw;
      g.beginPath(); g.rect(-sw, y0 - 18, sw * 2, 36); g.fillStyle = PAL.cloth; g.fill();
      g.beginPath(); for (let x = -sw; x <= sw; x += 24) { g.lineTo(x, y0 + ((x / 24) % 2 ? -10 : 10)); }
      g.strokeStyle = PAL.green; g.lineWidth = 7; g.stroke();
      for (const yy of [y0 - 18, y0 + 18]) { g.beginPath(); g.moveTo(-sw, yy); g.lineTo(sw, yy); g.strokeStyle = PAL.ink; g.lineWidth = 3.5; g.stroke(); }
      gouge(g, tp, [-sw * 0.6, 100, sw * 0.6, 400], { ang: 1.45, gap: 16, len: 22, w: 3, dens: 0.35, seed: 16, col: PAL.redD });
      g.restore();
    },
  };

  FAM.girl = {
    seed: 21, jaw: 0.85, shirt: PAL.green, sleeve: PAL.green, browW: 5,
    hair(g, P, layer, E) {
      const tw = E.turn || 0;
      if (layer === 'back') {                     // the ponytail, swinging out behind on the right
        const sw = E.tailSwing || 0;
        block(g, () => cutPath(g, [[30, -50], [62, -62], [82 + sw * 10, -40], [86 + sw * 16, 0], [76 + sw * 18, 40], [64 + sw * 10, 10], [52, -20]], 1.2, 22), darkHair, { lw: 5 });
        return;
      }
      block(g, () => cutPath(g, [[-53, -6], [-54, -40], [-36, -64], [-4, -72], [30, -68], [52, -46], [54, -10], [46, -30], [26, -48], [-2, -46], [-26, -40], [-44, -24]].map(([x, y]) => [x + tw * 5, y]), 1, 23), darkHair, { lw: 5 });
      g.beginPath(); g.moveTo(-30 + tw * 5, -60); g.quadraticCurveTo(0, -50, 34 + tw * 5, -60); g.strokeStyle = PAL.paper; g.lineWidth = 2.5; g.stroke();
      // a hair tie
      g.beginPath(); g.ellipse(56, -50, 7, 9, 0.6, 0, TAU); g.fillStyle = PAL.red; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 3; g.stroke();
    },
    collar(g, P, T, top) {                        // the hoodie's neckline and strings
      g.beginPath(); g.moveTo(-40, top - 2); g.quadraticCurveTo(0, top + 34, 40, top - 2); g.strokeStyle = PAL.ink; g.lineWidth = 6; g.stroke();
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 14, top + 20); g.lineTo(sd * 16, top + 76); g.strokeStyle = PAL.cloth; g.lineWidth = 5; g.stroke(); }
    },
    shirtFx(g, P, T, tp) { gouge(g, tp, [-T.sw * 0.6, 100, T.sw * 0.6, 400], { ang: 1.5, gap: 15, len: 24, w: 3, dens: 0.3, seed: 26, col: PAL.greenD }); },
  };

  FAM.gpa = {
    seed: 31, jaw: 0.95, shirt: PAL.gold, sleeve: PAL.gold, browW: 9, browCol: '#efe9de',
    hair(g, P, layer, E) {
      if (layer !== 'front') return;
      const tw = E.turn || 0, p = E.pitch || 0;
      // a full shock of white hair swept back, thick at the sides
      block(g, () => cutPath(g, [[-55, -4], [-60, -36], [-44, -66], [-12, -80 + p * 6], [22, -80 + p * 6], [50, -64], [60, -32], [55, -2], [46, -26], [24, -50], [-4, -54], [-30, -48], [-48, -26]].map(([x, y]) => [x + tw * 5, y]), 1.4, 32), '#f4efe4', { lw: 5 });
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-36 + i * 14 + tw * 5, -50); g.quadraticCurveTo(-30 + i * 14, -70, -18 + i * 13, -76 + p * 6); g.strokeStyle = '#b9ad98'; g.lineWidth = 2.4; g.stroke(); }
    },
    under(g, P, E, fx, fy) {                      // lines of age: crow's feet, the cheek folds
      g.strokeStyle = PAL.ink; g.lineWidth = 2.4; g.lineCap = 'round';
      for (const sd of [-1, 1]) {
        g.beginPath(); g.moveTo(fx + sd * 36, -6 + fy); g.lineTo(fx + sd * 44, -12 + fy); g.moveTo(fx + sd * 36, -2 + fy); g.lineTo(fx + sd * 45, -1 + fy); g.stroke();
        g.beginPath(); g.moveTo(fx + sd * 16, 24 + fy); g.quadraticCurveTo(fx + sd * 26, 36 + fy, fx + sd * 22, 46 + fy); g.stroke();
      }
    },
    collar(g, P, T, top) {                        // a blue shirt collar under the cardigan, and its buttons
      g.beginPath(); g.moveTo(-34, top - 4); g.lineTo(0, top + 60); g.lineTo(34, top - 4); g.closePath(); g.fillStyle = PAL.blue; g.fill();
      g.strokeStyle = PAL.ink; g.lineWidth = 4.5; g.stroke();
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, top + 2); g.lineTo(sd * 30, top - 2); g.lineTo(sd * 22, top + 26); g.closePath(); g.fillStyle = PAL.cloth; g.fill(); g.stroke(); }
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(sdBtn(i), top + 86 + i * 46, 6, 0, TAU); g.fillStyle = PAL.woodD; g.fill(); }
      function sdBtn() { return 4; }
    },
    shirtFx(g, P, T, tp) {
      g.save(); tp(); g.clip();
      g.beginPath(); g.moveTo(0, T.top + 56); g.lineTo(0, 420); g.strokeStyle = PAL.ink; g.lineWidth = 5; g.stroke();
      g.restore();
      gouge(g, tp, [-T.sw * 0.6, 100, T.sw * 0.6, 400], { ang: 1.2, gap: 14, len: 18, w: 2.8, dens: 0.4, seed: 36, col: PAL.goldD });
    },
  };

  FAM.mom = {
    seed: 41, jaw: 0.88, shirt: PAL.blue, sleeve: PAL.blue, browW: 5,
    hair(g, P, layer, E) {
      const tw = E.turn || 0;
      if (layer === 'back') {                     // shoulder-length waves, behind the head and down to the shoulders (not round the face)
        block(g, () => cutPath(g, [[-56, -30], [-64, 14], [-68, 50], [-58, 70], [-44, 62], [44, 62], [58, 70], [68, 50], [64, 14], [56, -30]].map(([x, y]) => [x + tw * 4, y]), 1.4, 42), darkHair, { lw: 5 });
        return;
      }
      block(g, () => cutPath(g, [[-54, 4], [-56, -36], [-38, -64], [-6, -74], [28, -70], [52, -50], [56, -12], [54, 6], [44, -24], [22, -44], [10, -50], [-12, -42], [-36, -34], [-48, -14]].map(([x, y]) => [x + tw * 5, y]), 1.2, 43), darkHair, { lw: 5 });
      g.beginPath(); g.moveTo(-26 + tw * 5, -62); g.quadraticCurveTo(4, -64, 20 + tw * 5, -44); g.strokeStyle = PAL.paper; g.lineWidth = 2.4; g.stroke();
      // small gold earrings
      for (const sd of [-1, 1]) { if (sd * tw < -0.4) continue; g.beginPath(); g.arc(sd * 52 + tw * 4, 20, 4.5, 0, TAU); g.fillStyle = PAL.gold; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 2.5; g.stroke(); }
    },
    backHair(g, P, E) {                           // the back of her head: dark waves over the whole skull, an ear's edge
      block(g, () => cutPath(g, [[-58, -30], [-50, -60], [-20, -76], [20, -76], [50, -60], [60, -30], [64, 20], [66, 58], [44, 68], [0, 64], [-44, 68], [-62, 56], [-62, 16]], 1.3, 44), darkHair, { lw: 5 });
      for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-36 + i * 18, -62); g.quadraticCurveTo(-30 + i * 18, 0, -40 + i * 20, 56); g.strokeStyle = '#4a3528'; g.lineWidth = 2.4; g.stroke(); }
    },
    collar(g, P, T, top) {                        // a round neckline and a fine gold chain with a small pendant
      g.beginPath(); g.moveTo(-40, top - 2); g.quadraticCurveTo(0, top + 30, 40, top - 2); g.strokeStyle = PAL.ink; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(-26, top - 10); g.quadraticCurveTo(0, top + 18, 26, top - 10); g.strokeStyle = PAL.gold; g.lineWidth = 3.5; g.stroke();
      g.beginPath(); g.arc(0, top + 10, 5, 0, TAU); g.fillStyle = PAL.gold; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 2.5; g.stroke();
    },
    shirtFx(g, P, T, tp) { gouge(g, tp, [-T.sw * 0.6, 100, T.sw * 0.6, 400], { ang: 1.4, gap: 15, len: 26, w: 3, dens: 0.35, seed: 46, col: PAL.blueD }); },
  };

  FAM.boy = {
    seed: 51, jaw: 0.8, shirt: PAL.cloth, sleeve: PAL.cloth, browW: 5,
    hair(g, P, layer, E) {
      if (layer !== 'front') return;
      const tw = E.turn || 0;
      block(g, () => cutPath(g, [[-52, -10], [-55, -42], [-36, -66], [-6, -74], [12, -86], [18, -72], [36, -66], [54, -44], [54, -10], [44, -30], [26, -44], [8, -38], [-10, -46], [-30, -36], [-44, -22]].map(([x, y]) => [x + tw * 5, y]), 1.3, 52), brownHair, { lw: 5 });
      gouge(g, () => cutPath(g, [[-40, -40], [-30, -64], [0, -72], [36, -62], [40, -40], [8, -40]], 0, 53), [-50, -80, 50, -30], { ang: -1.0, gap: 9, len: 14, w: 2.2, dens: 0.5, seed: 54 });
      // freckles
      g.fillStyle = PAL.dark || '#8a5235';
    },
    under(g, P, E, fx, fy) { g.fillStyle = '#8a5235'; for (const [x, y] of [[-30, 14], [-24, 20], [-34, 22], [30, 14], [24, 20], [34, 22]]) { g.beginPath(); g.arc(x + fx, y + fy, 2.2, 0, TAU); g.fill(); } },
    shirtFx(g, P, T, tp) {                        // green stripes across a cream sweater
      g.save(); tp(); g.clip();
      for (let y = 120; y < 420; y += 44) { g.fillStyle = PAL.green; g.fillRect(-T.sw, y, T.sw * 2, 18); }
      g.restore();
    },
    stripes: true,
  };

  window.FAM = FAM;
})();
