// head.js: one head, sculpted from soft solids, with every number in one recipe. Head space: metres, y up, z out of the
// face, x to the person's left; the origin sits between the ears. face: 1 is a whole face, 0 is the same skull and the
// same cheeks and chin with nothing on them. A mouth, a brow or an eyelid moves by changing its number and sculpting
// the head again, so there are no blend shapes.
import { Solid } from './sdf.js';

export const HEAD = {
  face: 1,
  w: 1, jaw: 1, chin: 1, chinF: 0, cheek: 1, bone: 1, brow: 1, long: 0,
  noseL: 1, noseW: 1, noseF: 0, noseUp: 0, bridge: 1, lips: 1, mouthW: 1,
  ears: 1, neck: 1, sterno: 1, adam: 0, folds: 0, bags: 0, fat: 0,
  // expression
  open: 0, wide: 0, smile: 0, press: 0, browUp: 0, browIn: 0, lidU: 0.72, lidL: 0.80, sneer: 0,
};
export const EYE = { x: 0.0315, y: 0.004, z: 0.0705, r: 0.0122 };

export function headSolid(o = {}) {
  const p = { ...HEAD, ...o }, s = new Solid(), F = p.face, L = p.long;
  const both = (f) => { f(1); f(-1); };
  // the skull, the forehead, the mass of the face
  s.ell([0, 0.032, -0.018], [0.0735 * p.w, 0.0870, 0.0930], 0.01);
  s.ell([0, 0.046, 0.030], [0.0600 * p.w, 0.0540, 0.0480], 0.045);
  s.ell([0, -0.026 - L * 0.5, 0.028], [0.0575 * p.w, 0.0720 + L * 0.5, 0.0520], 0.035);
  both((q) => {
    s.cap([q * 0.0480 * p.jaw * p.w, -0.054 - L * 0.6, 0.000], [q * 0.0150 * p.jaw, -0.0960 - L, 0.0610 + p.chinF], 0.0175, 0.0145, 0.030);
    if (F >= 0.02) { s.ell([q * 0.0465 * p.w, -0.0130, 0.0540], [0.0170, 0.0125 * p.bone, 0.0175 * p.bone], 0.024); s.ell([q * 0.0355 * p.w, -0.0440 - L * 0.4, 0.0545], [0.0205, 0.0240, 0.0165 * p.cheek], 0.026); }
    if (p.fat) s.ell([q * 0.0480, -0.0600, 0.0300], [0.0240, 0.0260, 0.0300].map((v) => v * (0.6 + 0.4 * p.fat)), 0.03);
  });
  s.ell([0, -0.0990 - L, 0.0665 + p.chinF], [0.0185 * p.chin, 0.0150 * p.chin, 0.0130 * p.chin], 0.020);
  if (p.fat) s.ell([0, -0.1080, 0.0350], [0.0420, 0.0200 * p.fat, 0.0360], 0.03);
  // the neck
  const nk = 0.0480 * p.neck;
  s.cap([0, -0.060, -0.016], [0, -0.205, -0.030], nk, nk * 1.10, 0.022);
  both((q) => s.cap([q * 0.0500 * p.neck, -0.050, -0.022], [q * 0.0130, -0.196, 0.0160], 0.0095 * p.sterno, 0.0085 * p.sterno, 0.024));
  if (p.adam) s.ell([0, -0.1380, 0.0235], [0.0090, 0.0140, 0.0110 * p.adam], 0.016);
  if (p.ears) both((q) => {
    const B = [[0.94, 0, 0.34 * q], [0, 0.97, -0.24], [-0.34 * q, 0.24, 0.91]];
    s.ell([q * 0.0745 * p.w, -0.0040, -0.0130], [0.0070, 0.0300, 0.0175], 0.006, { basis: B });
    s.ell([q * 0.0712 * p.w, -0.0300, -0.0045], [0.0065, 0.0095, 0.0085], 0.006);
    s.ell([q * 0.0830 * p.w, -0.0010, -0.0090], [0.0068, 0.0200, 0.0105], 0.004, { basis: B, cut: true });
    s.ell([q * 0.0790 * p.w, -0.0070, 0.0000], [0.0050, 0.0080, 0.0050], 0.003, { cut: true });
  });
  if (F < 0.02) {
    // nothing there: the brow rolls straight down into the cheeks and the chin, one quiet surface
    s.ell([0, 0.0060, 0.0170], [0.0665 * p.w, 0.0980, 0.0690], 0.050);
    s.ell([0, -0.0480, 0.0330], [0.0500 * p.w, 0.0580, 0.0475], 0.045);
    return s;
  }
  // the brow, the sockets, the lids
  both((q) => {
    const by = 0.0235 + p.browUp * 0.006;
    s.cap([q * (0.0110 - p.browIn * 0.003), by - p.browIn * 0.004, 0.0850], [q * 0.0450 * p.w, by + 0.0010, 0.0640], 0.0078 * p.brow, 0.0060 * p.brow, 0.016);
    s.ell([q * 0.0310, 0.0035, 0.0930], [0.0195, 0.0125, 0.0150], 0.014, { cut: true });
  });
  // eyelids: a shell over each eyeball with an almond cut through it; lidU and lidL open and shut it
  both((q) => {
    const E = EYE;
    s.ell([q * E.x, E.y, E.z], [E.r * 1.16, E.r * 1.14, E.r * 1.15], 0.0045);
    const lu = 0.0058 * p.lidU, ll = 0.0046 * p.lidL, cx = q * E.x;
    s.raw((x, y, z, d) => {
      if (z < E.z) return d;
      const ex = (x - cx) * q, ey = y - E.y, n = ex / 0.0142; if (n < -1.25 || n > 1.25) return d;
      const c = 1 - n * n, a = ey - (lu * c + 0.10 * ex), b = -ll * c + 0.06 * ex - ey, e = -(a > b ? a : b), k = 0.0014, w = k - Math.abs(d - e);
      return (d > e ? d : e) + (w > 0 ? w * w / (4 * k) : 0);
    }, [cx, E.y, E.z + 0.006], 0.020);
    if (p.bags) s.ell([q * 0.0310, -0.0125, 0.0765], [0.0150, 0.0045, 0.0050 * p.bags], 0.008);
  });
  // the nose
  const nl = p.noseL, nw = p.noseW, tipY = -0.0040 - 0.0255 * nl + p.noseUp * 0.004, tipZ = 0.1040 + p.noseF;
  s.cap([0, 0.0175, 0.0850], [0, tipY + 0.006, tipZ - 0.0015], 0.0058 * p.bridge, 0.0078 * nw, 0.012);
  s.ell([0, tipY, tipZ], [0.0098 * nw, 0.0082, 0.0090], 0.007);
  both((q) => {
    s.ell([q * 0.0112 * nw, tipY - 0.0030, tipZ - 0.0110], [0.0066, 0.0060, 0.0084], 0.0060);
    s.ell([q * 0.0056 * nw, tipY - 0.0088, tipZ - 0.0065], [0.0030, 0.0034, 0.0046], 0.0022, { cut: true });
  });
  // the mouth: a soft muzzle, two lips that follow it round, the line between them
  const my = -0.0600 - L * 0.5, sm = p.smile, mw = 0.0240 * p.mouthW * (1 + 0.12 * p.wide + 0.16 * sm - 0.16 * p.press), op = p.open;
  s.ell([0, my + 0.001, 0.0690], [0.0320, 0.0240, 0.0180], 0.020);
  const cy = my + sm * 0.0056 - 0.0004, cz = 0.0800 - sm * 0.0030, lt = 0.0043 * p.lips * (1 - 0.45 * p.press);
  both((q) => {
    s.cap([q * 0.0042, my + 0.0040 + op * 0.0030, 0.0882], [q * mw * 0.62, my + 0.0026 + op * 0.002 + sm * 0.0016, 0.0866], lt, lt * 0.86, 0.0040, { tag: 1 });
    s.cap([q * mw * 0.62, my + 0.0026 + op * 0.002 + sm * 0.0016, 0.0866], [q * mw, cy, cz], lt * 0.86, lt * 0.35, 0.0030, { tag: 1 });
    s.cap([0, my - 0.0056 - op * 0.0130, 0.0876 - op * 0.002], [q * mw * 0.55, my - 0.0050 - op * 0.0105 + sm * 0.0014, 0.0858], lt * 1.28, lt * 1.12, 0.0040, { tag: 1 });
    s.cap([q * mw * 0.55, my - 0.0050 - op * 0.0105 + sm * 0.0014, 0.0858], [q * mw * 0.98, cy - 0.0010, cz], lt * 1.10, lt * 0.35, 0.0030, { tag: 1 });
    s.ell([q * (mw + 0.0030), cy - 0.0006, cz + 0.0025], [0.0028, 0.0036, 0.0036], 0.0060, { cut: true });
    if (p.folds) s.cap([q * 0.0190, tipY - 0.002, 0.0905], [q * (mw + 0.0070), cy - 0.004, 0.0820], 0.0012 * p.folds, 0.0012 * p.folds, 0.0070, { cut: true });
    s.cap([q * mw * 0.94, cy, cz + 0.0052], [0, my - 0.0004 - op * 0.004, 0.0945], 0.0009 + op * 0.003, 0.0010 + op * 0.0080, 0.0016, { cut: true });
  });
  s.ell([0, my + 0.0155, 0.0925], [0.0026, 0.0070, 0.0040], 0.0050, { cut: true });
  return s;
}
