// town.js: the six shops, the bins, the whole street. A shop is { G, sign, drop, before: […], after: […], lamps(), act(q) }:
// `before` is what's there while the sign is whole, `after` what's there once it isn't. x = 0 is the middle of its front.
import * as THREE from 'three';
import { paint, shine, mesh, board, wall, tube, lathe, ball, cyl, group, letter, word, lampsOf, stand, rnd, col, lerp, clamp, smooth, GLASS, ground } from './kit3.js';
import { front, sign, door, ladder, salmon, dryer, iceBed, ghost, wallWords, endWall, heap, HW } from './shops.js';
import * as A from './cast.js';
import { sph, ell, cap, rope, box, melt, cut, both, grow, gown, wob, skin, lin, mixc } from './sdf.js';
import { ez, spring, keys, legs, TAU } from './act.js';

const F = (hex, f = 1) => paint(hex, { g: { fine: f } }), H0 = (hex) => paint(hex, { g: { dir: 0 } });
const show = (list, on) => list.forEach((q) => { q.visible = on; });
/** the parts every shop shares: its sign, the letter that goes, the thief on the ladder */
function shop(G, text, key, drop, o = {}) {
  const S = { G, key, drop, before: [], after: [] }; S.sign = o.sign || sign(text, { drop, cap: o.cap ?? 0.90, track: 0.105, ...GLASS[key] }); if (!o.sign) G.add(S.sign); S.word = S.sign.word || S.sign;
  S.stolen = S.word.letters[drop]; S.word.remove(S.stolen); G.add(S.stolen); S.kept = [...S.word.letters.filter((l) => l && l !== S.stolen), ...(o.more || [])];
  S.homeAt = [S.word.position.x + S.stolen.home + (S.sign === S.word ? 0 : S.sign.position.x), S.word.position.y, S.word.position.z];
  const lx = S.homeAt[0], foot = o.foot || [lx + (o.side ?? 1) * 0.95, 0, 1.18]; S.ladder = stand(ladder(3.62), foot, [lx + (o.side ?? 1) * 0.10, 3.42, 0.62]); G.add(S.ladder); S.foot = foot; S.top = [lx + (o.side ?? 1) * 0.10, 3.42, 0.62];
  S.lamps = (kp = 1) => [...lampsOf(S.kept, (o.power ?? 9) * 1.25 * kp, { at: o.at || [0, -0.06, 0.98], halo: 0.030 }), ...(S.stolen.visible ? lampsOf([S.stolen], 5, { at: S.held ? S.heldAt || [0, 0.42, 0.70] : [0, -0.05, S.stolen.dep + 0.06] }) : [])];
  /** gap: 0 whole word … 1 closed up; on: 'before' | 'after' */
  S.slide = (t, clack, dur = 0.24) => slideLetters(S.word.letters.filter((l) => l && l !== S.stolen), S.drop, S.word.letters, t, clack, dur);
  S.set = (gap, on) => { if (gap != null) S.word.letters.forEach((l) => { if (l && l !== S.stolen) { l.position.x = lerp(l.home, l.shut, gap); l.rotation.z = 0; } }); show(S.before, on === 'before'); show(S.after, on === 'after'); };
  return S;
}
/** the gap closes. they start slowly, arrive all at once, and the knock runs out to the ends of the word */
export function slideLetters(ls, drop, all, t, clack, dur = 0.24) {
  const u = clamp((t - (clack - dur)) / dur), g = u * u * (0.6 + 0.4 * u), v = t < clack && u > 0 ? (2 * u * 0.6 + 1.2 * u * u) : 0;
  for (const l of ls) { const i = all.indexOf(l), side = i < drop ? 1 : -1, n = Math.abs(i - drop) - 1, lag = clack + 0.022 * n, x = t - lag, kick = x > 0 ? Math.exp(-x * 15) * Math.sin(x * 46) * 0.020 * Math.exp(-n * 0.25) : 0, sw = x > 0 ? Math.exp(-x * 5.5) * Math.cos(x * 21) * 0.085 : 0; l.position.x = lerp(l.home, l.shut, g) - side * kick; l.rotation.z = side * (0.060 * v * 0.7) - side * sw * (x > 0 ? 1 : 0); }
}
/** the thief on a shop's ladder: u = how far up the ladder their feet are (0–1), hug: 0 arms up at the letter … 1 the letter in their arms */
export function onLadder(S, th, u, hug = 1, o = {}) {
  const at = [lerp(S.foot[0], S.top[0], u), lerp(0, S.top[1], u), lerp(S.foot[2], S.top[2], u) + 0.07], yaw = o.yaw ?? (S.foot[0] > 0 ? -0.10 : 0.10), L = S.stolen; S.held = hug > 0.02;
  const hold = [at[0] - 0.02, at[1] + 0.13, at[2] + 0.165], up = S.homeAt, lp = up.map((v, i) => lerp(v, hold[i], hug)); lp[2] += 0.12 * Math.sin(Math.PI * clamp(hug));
  L.position.set(...lp); L.rotation.set(0, lerp(0, yaw * 0.6, hug), 0); L.scale.z = lerp(1, 0.55, hug);
  // up on the sign it's held by its sides; on the way down the arms go round it, and the sleeves end on its face
  const w0 = L.width / 2, stem = L.ch === 'L' ? -w0 + 0.125 * L.cap : w0, hy = lerp(0.12, 0.60, hug), rel = (sx) => { const X = lp[0] + lerp(sx * (w0 + 0.012), sx < 0 ? -w0 + 0.030 : stem - 0.030, hug) - at[0], Y = lp[1] + hy + (sx < 0 ? 0.03 : -0.02) * hug - at[1], Z = lp[2] + lerp(0.02, L.dep * 0.55 + 0.030, hug) - at[2], c = Math.cos(-yaw), s = Math.sin(-yaw); return [X * c + Z * s, Y, -X * s + Z * c]; };
  const free = L.ch === 'L' ? hug : 0, ry = at[1] + 0.985, rq = ry / S.top[1], rl = [lerp(S.foot[0], S.top[0], rq) + 0.205 - at[0], ry - at[1], lerp(S.foot[2], S.top[2], rq) + 0.05 - at[2]], rc = Math.cos(-yaw), rs = Math.sin(-yaw), onRail = [rl[0] * rc + rl[2] * rs, rl[1], -rl[0] * rs + rl[2] * rc];
  th.pose({ at, yaw, lean: 0.05 - 0.10 * (1 - hug), footL: { to: [0.08, o.stepL ?? 0, 0.0], dir: [0.25, 0, 1] }, footR: { to: [-0.08, o.stepR ?? 0, 0.0], dir: [-0.25, 0, 1] }, handL: { to: rel(1).map((v, i) => lerp(v, onRail[i], free)), pole: [1, -0.5, -0.45 + 0.5 * free], kind: 'grip', palm: [-1, 0, 0] }, handR: { to: rel(-1), pole: [-1, -0.5, -0.45], kind: 'grip', palm: [1, 0, 0] }, head: { pitch: lerp(-0.25, 0.16, hug), yaw: o.look ?? 0.05 } });
}
/** coming down the ladder with the letter under one arm, the other hand on the rail. big: a little larger than life, being nearer */
export function carryDown(S, th, u, o = {}) {
  const K2 = o.big ?? 1.14, on = (y, sd = 0, z = 0) => { const q = y / S.top[1], dx = S.top[0] - S.foot[0], L2 = Math.hypot(dx, S.top[1]); return [lerp(S.foot[0], S.top[0], q) + (sd * S.top[1]) / L2, y - (sd * dx) / L2, lerp(S.foot[2], S.top[2], q) + z]; };
  // d: how far down, in rungs. each foot waits on its rung while the other passes it
  const d = (0.26 + 0.29 * 4 - S.top[1] * u) / 0.29, low = Math.floor(d), f = d - low, rung = (n) => Math.max(0, 0.26 + 0.29 * (4 - n)) + (n >= 5 ? 0 : 0.017), odd = ((low % 2) + 2) % 2, step = f * f * (3 - 2 * f), hold = rung(low), move = lerp(rung(low - 1), rung(low + 1), step), yb = lerp(rung(low), rung(low + 1), step);
  const at = on(yb, 0, 0.10), L = S.stolen, tilt = o.tilt ?? 0.15, sw = 0.035 * Math.sin(Math.PI * f) * (odd ? 1 : -1), yaw = o.yaw ?? 0.04, loc = (p) => { const X = (p[0] - at[0]) / K2, Y = (p[1] - at[1]) / K2, Z = (p[2] - at[2]) / K2, C = Math.cos(-yaw), Q = Math.sin(-yaw); return [X * C + Z * Q, Y, -X * Q + Z * C]; }; S.held = true;
  const fA = on(hold, odd ? 0.10 : -0.10, 0.05), fB = on(move, odd ? -0.10 : 0.10, 0.05 + 0.12 * Math.sin(Math.PI * step)), hy = 0.26 + 0.29 * (Math.floor((at[1] + 0.98 - 0.26) / 0.29)) + 0.12;
  L.rotation.set(0, -0.08, tilt + sw); L.position.set(at[0] + 0.50, at[1] + 0.20, at[2] + 0.06);
  const P = { at, scale: K2, yaw, lean: 0.05, side: -0.06 + sw, hip: [0.01, -0.02, 0.02], footL: { to: loc(odd ? fA : fB), dir: [0.18, -0.12, 1] }, footR: { to: loc(odd ? fB : fA), dir: [-0.18, -0.12, 1] },
    handL: { to: [0.300, 0.905, 0.245], pole: [1, 0.5, -0.2], kind: 'rest', palm: [0, -0.2, -1], point: [0.45, -0.75, 0.15] }, handR: { to: loc(on(hy, -0.215, 0.02)), pole: [-1, -0.5, 0.3], kind: 'grip', palm: [0.8, 0, -0.5], point: [0.1, 1, 0.1] }, head: { pitch: 0.02, yaw: o.look ?? 0.10, roll: -0.03 } }; th.pose(P); return P;
}
/** the lamp post by every shop, and what its little sign says */
let DE = null;
export function post(x, z = 2.0) {
  const G = new THREE.Group(), m = F('#1a2623', 0.6), pl = F('#0f1f1d'); if (!DE) { const c = document.createElement('canvas'); c.width = 512; c.height = 176; const g = c.getContext('2d'); g.fillStyle = '#c9c3a4'; g.fillRect(0, 0, 512, 176); g.fillStyle = '#1b2a26'; g.fillRect(10, 10, 492, 156); g.fillStyle = '#d8d1b0'; g.font = '700 104px Sign'; g.textBaseline = 'middle'; g.fillText('DEAD END', 28, 94); g.beginPath(); g.moveTo(412, 77); g.lineTo(448, 77); g.lineTo(448, 54); g.lineTo(488, 90); g.lineTo(448, 126); g.lineTo(448, 103); g.lineTo(412, 103); g.fill(); DE = new THREE.CanvasTexture(c); DE.colorSpace = THREE.SRGBColorSpace; DE.anisotropy = 8; }
  G.add(cyl(0.045, 0.035, 5.2, m, x, 0, z, 12), cyl(0.085, 0.06, 0.5, m, x, 0, z, 12)); const p = mesh(new THREE.BoxGeometry(0.62, 0.213, 0.02), [pl, pl, pl, pl, new THREE.MeshLambertMaterial({ map: DE }), pl], x + 0.33, 2.72, z + 0.02); p.material[4].userData.g = { fine: 1, sharp: 0.85 }; G.add(p); return G;
}

// ---------------------------------------------------------------- SALMON → SALON
export function salmonShop() {
  const G = new THREE.Group(); G.add(front({ holes: [[-2.02, 0.80, 2.60, 2.14], [0.84, 0, 0.92, 2.94]], wood: '#2a6b57', inside: '#d6d09c', dado: '#4f7f70', depth: 1.7 }), door(0.84, 0.92));
  G.add(board(2.60, 0.12, 0.98, H0('#cfd4cb'), -2.02, 0.80, -1.18), iceBed(2.60, 0.96, -2.02, 0.90, -1.16));
  const S = shop(G, 'SALMON', 'salmon', 3, { foot: [1.06, 0, 1.18] }), P = '#d9738c', B = '#5fb0aa', Y = '#e6b84a'; G.add(ghost(S.stolen, S.homeAt[0], S.homeAt[1], 0.086, '#13332a'));
  const who = [{ x: -1.64, z: -0.52, nod: 0, lid: 0.45, hues: [P, B, P, B], towel: '#cfe0d2' }, { x: -1.06, z: -0.72, nod: 0.50, lid: 0.55, mag: true, hues: [Y, Y, P, Y], towel: '#e7c9bd', s: 0.95 }, { x: -0.46, z: -0.52, nod: -0.62, lid: 1, gape: 0.8, hues: [B, B, B, P], towel: '#e6dfc4' }, { x: 0.10, z: -0.70, nod: 0.04, lid: 0.02, flip: true, hues: [P, Y, P, Y], towel: '#cfe0d2', s: 0.97 }];
  S.fish = who.map((w, i) => { const g = salmon({ ...w, seed: 5 + i }), k = (w.s ?? 1) * 0.97, f = w.flip ? -1 : 1; g.position.set(w.x, 1.00, w.z); g.yaw = w.flip ? Math.PI - 0.40 : 0.40; g.rotation.y = g.yaw; g.scale.setScalar(k); const hx = w.x + f * (-0.08 + (w.nod > 0.3 ? -0.03 : w.nod < -0.3 ? 0.10 : 0)), hy = 1.0 + (w.nod > 0.3 ? 1.22 : w.nod < -0.3 ? 1.36 : 1.30) * k, d = dryer({ color: ['#9fc9b4', '#e0a6a0', '#9fc9b4', '#e0a6a0'][i] }); d.position.set(hx, hy, w.z); d.rotation.z = f * (0.16 + (w.nod > 0.3 ? 0.22 : w.nod < -0.3 ? -0.42 : 0)); g.dryer = d; g.who = w; const ch = F('#8d9a94', 0.8); const px = w.x + f * 0.335; G.add(g, d, tube([[px, 0.9, -0.98], [px, hy + 0.20, -0.98]], 0.019, ch), tube([[px, hy + 0.20, -0.98], [px, hy + 0.30, -0.96], [px - f * 0.06, hy + 0.33, -0.86], [hx + f * 0.12, hy + 0.26, w.z - 0.10]], 0.019, ch, 14), ball(0.032, ch, px, hy + 0.20, -0.98)); return g; });
  return S;
}

// ---------------------------------------------------------------- BEARDS → BEARS
export function beardShop() {
  const G = new THREE.Group(); G.add(front({ holes: [[-1.98, 0.62, 3.96, 2.32]], wood: '#5b2a2c', dark: '#341719', fascia: '#2a1315', inside: '#a9b79a', dado: '#3f5f57', brick: '#3b332c' }));
  const S = shop(G, 'BEARDS', 'beards', 4, { foot: [1.86, 0, 1.18], power: 9.5 });
  // the striped pole
  const pole = new THREE.Group(), c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 64, 256); for (let i = -2; i < 6; i++) { g.fillStyle = i % 2 ? '#a8322b' : '#2f5d78'; g.beginPath(); g.moveTo(0, i * 64); g.lineTo(64, i * 64 - 64); g.lineTo(64, i * 64 - 36); g.lineTo(0, i * 64 + 28); g.fill(); } const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.MeshLambertMaterial({ map: tx }); pm.userData.g = { fine: 1, sharp: 0.4, dir: 0.8 };
  pole.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.86, 18), pm, 0, 0, 0), ball(0.092, F('#c9b27a'), 0, 0.47, 0), ball(0.092, F('#c9b27a'), 0, -0.47, 0)); pole.position.set(-2.14, 2.05, 0.26); G.add(pole); S.pole = tx;
  // three chairs, three capes, three heads
  const capeM = paint('#eee8d6', { g: { fine: 0.5 } }), geo = A.capeGeo(1, 0), arm = F('#6e2f28', 0.6); S.heads = []; S.capes = [];
  [[-1.40, '#b4582a', '#8a4524'], [-0.34, '#2a211c', '#4a3022'], [0.72, '#c9c0a8', '#b59a72']].forEach(([x, bc, fur], i) => {
    const q = new THREE.Group(), K2 = 1.36; q.position.set(x, 0.66, -0.66); q.scale.setScalar(K2); G.add(q); const cp = mesh(geo, capeM, 0, 0.05, 0); S.capes.push(cp); q.add(cp, board(0.80, 0.22, 0.42, arm, -0.40, -0.03, -0.30), board(0.42, 0.62, 0.10, arm, -0.21, 0.30, -0.36), ball(0.13, arm, 0, 0.93, -0.33, 1.2, 0.8, 0.5));
    const man = A.townsman({ noTorso: true, noArms: true, noLegs: true, seed: 20 + i, h: 1.75, beard: 'full', beardCol: bc, hair: i === 1 ? 'short' : 'bald', hairCol: bc, wide: 1 + 0.06 * i, nose: 1.1 + 0.2 * i }); man.beard.scale.set(1.75, 1.95, 1.65); man.beard.position.set(0, 0.052, -0.030); man.pose({ at: [0, -0.80, 0.03] }); man.face({ lid: 0.25 + 0.1 * i }); q.add(man); S.before.push(man);
    const b = A.bearHead({ kind: ['brown', 'black', 'polar'][i] }); b.position.set(0, 0.80, 0.04); q.add(b); S.after.push(b); S.heads.push({ x, man, bear: b });
  });
  const bb = S.barber = A.barber(); A.hold(bb, scissors(), 'hdL', [0.0, 0.14, 0.02], [0, 0, 0]); G.add(bb); S.barberPose = (o = {}) => bb.pose({ at: [-0.87, 0.36, -1.30], yaw: 0.25, handL: { to: [0.16 + 0.006 * (o.snip || 0), 1.44, 0.44 + 0.008 * (o.snip || 0)], kind: 'grip', point: [-0.3, 0.7, 0.8], palm: [-1, 0, 0] }, handR: { to: [-0.18, 1.34, 0.42], kind: 'grip', point: [0.3, 0.5, 0.9], palm: [1, 0, 0] }, head: { pitch: 0.08, yaw: 0.1, ...(o.head || {}) } }); S.barberPose(); return S;
}
function scissors() { const m = shine('#9aa6a2', { shine: 60 }), G = new THREE.Group(); for (const s of [-1, 1]) { const b = board(0.012, 0.13, 0.006, m, -0.006, 0.02, 0); b.rotation.z = s * 0.22; G.add(b); const t = mesh(new THREE.TorusGeometry(0.020, 0.005, 6, 14), m, s * 0.022, -0.02, 0); G.add(t); } return G; }

// ---------------------------------------------------------------- BREAD → BRAD
const loafG = {};
function loaf(kind) { if (!loafG[kind]) { const crust = lin('#b8742e'), pale = lin('#e8c27c'), dk = lin('#7a4318'); const f = kind === 'tin' ? melt(0.04, box(0, 0.075, 0, 0.17, 0.075, 0.085, 0.03), ell(0, 0.155, 0, 0.185, 0.070, 0.098)) : kind === 'round' ? ell(0, 0.10, 0, 0.165, 0.115, 0.15) : ell(0, 0.065, 0, 0.26, 0.068, 0.075); const cuts = kind === 'round' ? [cap([-0.09, 0.225, 0.02], [0.09, 0.225, 0.02], 0.012), cap([0, 0.225, -0.09], [0, 0.225, 0.11], 0.012)] : [-1, 0, 1].map((i) => cap([i * 0.09 - 0.03, kind === 'tin' ? 0.232 : 0.140, 0.03], [i * 0.09 + 0.04, kind === 'tin' ? 0.232 : 0.140, -0.03], 0.013)); loafG[kind] = skin(cut(0.008, both(0.01, f, (x, y) => -y), ...cuts), [-0.29, -0.01, -0.18], [0.29, 0.26, 0.18], 0.010, (x, y, z, a, b) => { const top = smooth((b - 0.1) / 0.7); let c = mixc(pale, crust, top); for (const q of cuts) if (q(x, y, z) < 0.012) c = pale; return mixc(c, dk, 0.35 * smooth((y - 0.15) / 0.08)); }); } return mesh(loafG[kind], paint('#ffffff', { vc: true, g: { fine: 0.8 } })); }
export function breadShop() {
  const G = new THREE.Group(); G.add(front({ holes: [[-1.98, 0.62, 3.96, 2.32]], wood: '#7d5128', dark: '#442a14', fascia: '#2c1a0c', inside: '#d8b878', dado: '#8a5a2c', brick: '#4a3627', depth: 1.9 }));
  const S = shop(G, 'BREAD', 'bread', 2, { side: -1, foot: [-1.72, 0, 1.18], cap: 0.94, power: 9 });
  // before: three shelves of loaves. after: one cake stand, one paper doily, one baker, one price
  const sh = H0('#8a6231'), kinds = ['tin', 'round', 'long']; for (const y of [0.98, 1.60, 2.22]) { const q = board(3.96, 0.04, 0.5, sh, -1.98, y, -0.95); G.add(q); S.before.push(q); }
  [1.02, 1.64, 2.26].forEach((y, j) => { for (let i = 0; i < 7; i++) { const l = loaf(kinds[(i + j) % 3]); l.position.set(-1.70 + i * 0.565 + (j % 2 ? 0.06 : -0.03), y, -0.70); l.rotation.y = 0.2 * Math.sin(i * 7 + j); G.add(l); S.before.push(l); } });
  const st = new THREE.Group(), gl = F('#e9efe6', 0.6); st.add(lathe([[0.0001, 0], [0.24, 0], [0.23, 0.025], [0.05, 0.05], [0.04, 0.12], [0.07, 0.145], [0.44, 0.155], [0.45, 0.185], [0.43, 0.185], [0.0001, 0.18]], gl, 40)); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; st.add(ball(0.030, F('#fbf7ea'), Math.cos(a) * 0.40, 0.188, Math.sin(a) * 0.40, 1, 0.25, 1, 10)); } st.add(mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.008, 36), F('#fbf7ea'), 0, 0.186, 0)); st.position.set(0.16, 0.64, -0.62); G.add(st); S.after.push(st);
  const c = document.createElement('canvas'); c.width = 256; c.height = 150; const g = c.getContext('2d'); g.fillStyle = '#f7efd6'; g.fillRect(0, 0, 256, 150); g.strokeStyle = '#a8322b'; g.lineWidth = 7; g.strokeRect(10, 10, 236, 130); g.fillStyle = '#2a211c'; g.font = '700 104px Sign'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1.20', 128, 82); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.MeshLambertMaterial({ map: tx }); pm.userData.g = { sharp: 0.9 };
  const card = new THREE.Group(), bk0 = F('#cbbf9d'); card.add(mesh(new THREE.BoxGeometry(0.30, 0.176, 0.008), [bk0, bk0, bk0, bk0, pm, bk0], 0, 0, 0)); card.position.set(0.16, 0.755, -0.155); card.rotation.x = -0.12; G.add(card); S.after.push(card);
  const bk = S.baker = A.baker(); G.add(bk); S.after.push(bk); S.bakerPose = (o = {}) => { bk.pose({ at: [0.16, 0.835, -0.62], yaw: 0, footL: { to: [0.085, 0, 0], dir: [0.12, 0, 1] }, footR: { to: [-0.085, 0, 0], dir: [-0.12, 0, 1] }, handL: { to: [0.27, 0.90, 0.08] }, handR: { to: [-0.27, 0.90, 0.08] }, ...o }); }; S.bakerPose();
  // the queue, with its baskets: they came for bread
  const q1 = A.townswoman({ top: '#8c3f35', skirtCol: '#6b2f29', hair: 'bob', hairCol: '#6a3a1e' }), q2 = A.townsman({ top: '#33484f', legs: '#2d3230', hairCol: '#2a201a' }), q3 = A.townswoman({ top: '#b08a3c', skirtCol: '#46503a', hair: 'bun', hairCol: '#c7b48a', seed: 7, h: 1.58 }); S.queue = [q1, q2, q3]; for (const p of S.queue) { A.hold(p, basket(), 'hdR', [0, 0.13, 0.03], [Math.PI, 0, 0]); G.add(p); }
  /** star: 0 choosing a loaf … 1 staring at him; near: the first one leans in to look closer */
  /** star: they look up at the sign; near: and in at him; peer: the last one leans out to see; tilt: none of them waves back */
  S.queuePose = (star, near = 0, peer = 0, tilt = 0, t = 0) => { [[1.02, 1.06, -1.95], [1.47, 0.98, -1.75], [1.92, 1.08, -1.60]].forEach(([x, z, y], i) => { const p = S.queue[i], k = p.k, up = star * (1 - near), sway = 0.012 * Math.sin(t * 2.1 + i * 2), scr = i === 1 ? 0.010 * Math.sin(t * 15) * near : 0; p.pose({ at: [x - (i === 0 ? 0.05 * near : 0), 0, z], yaw: y + (i === 2 ? 0.10 * peer : 0), lean: 0.02 + (i ? 0 : 0.12 * near), hip: [sway + (i === 2 ? 0.05 * peer : 0), 0, i ? 0 : -0.05 * near], side: [0.02, -0.03, 0.03][i] - (i === 2 ? 0.17 * peer : 0) + sway, handR: { to: [-0.24, 0.80 * k, 0.16], kind: 'grip', palm: [1, 0, 0], point: [0, -1, 0] }, handL: i === 1 ? { to: [0.05 + scr, 1.42 * k + scr, 0.22], kind: 'rest', palm: [0, 0.2, -1], point: [-0.4, 0.9, 0] } : {}, head: { yaw: lerp([0.10, 0.25, -0.15][i], [0.18, 0.12, 0.10][i], star), pitch: lerp([0.10, -0.12, 0.04][i], -0.34, up) - 0.10 * near, roll: [-0.16, 0.06, 0.12][i] * tilt } }); p.face({ look: [0.2 * star, 0.35 * up], lid: lerp(0.35, 0.02, star), brow: 0.8 * star + 0.5 * tilt }); }); }; S.queuePose(0); return S;
}
function basket() { const G = new THREE.Group(), m = F('#9a6c34'); G.add(mesh(new THREE.CylinderGeometry(0.13, 0.10, 0.13, 16), m, 0, -0.02, 0), mesh(new THREE.TorusGeometry(0.11, 0.009, 6, 18, Math.PI), m, 0, 0.045, 0)); G.children[0].scale.set(1.2, 1, 0.8); return G; }

// ---------------------------------------------------------------- CHEAP FLIGHTS → CHEAP FIGHTS
export function flightShop() {
  const G = new THREE.Group(); G.add(front({ holes: [[-1.98, 0.62, 3.96, 2.32]], wood: '#234a63', dark: '#122a3a', fascia: '#0e2230', inside: '#8fb0ae', dado: '#4a7a80', brick: '#33383a' }));
  const sg = new THREE.Group(), big = sign('FLIGHTS', { drop: 1, cap: 0.80, track: 0.10, y: 3.26, ...GLASS.flights }), small = sign('CHEAP', { cap: 0.42, track: 0.16, y: 4.20, ...GLASS.flights }); G.add(big, small);
  const S = shop(G, 'FLIGHTS', 'flights', 1, { sign: big, side: -1, foot: [-1.86, 0, 1.18], more: small.letters, power: 7.5 }); S.small = small;
  // before: a globe, a model plane, two desks, two people who'd love to help. after: ropes, gloves
  const plane = new THREE.Group(), w = F('#e9e4d2', 0.7), r = F('#b8402f', 0.8); plane.add(mesh(skin(melt(0.04, cap([-0.62, 0, 0], [0.58, 0.02, 0], 0.075, 0.105), ell(0.68, 0.015, 0, 0.10, 0.085, 0.085)), [-0.75, -0.16, -0.16], [0.85, 0.18, 0.16], 0.016), w), mesh(skin(ell(0.06, 0.02, 0, 0.16, 0.022, 0.72, 0.05), [-0.2, -0.06, -0.75], [0.3, 0.1, 0.75], 0.016), r), mesh(skin(ell(-0.60, 0.16, 0, 0.09, 0.16, 0.018, -0.35), [-0.8, -0.02, -0.05], [-0.4, 0.36, 0.05], 0.012), r), mesh(skin(ell(-0.58, 0.03, 0, 0.08, 0.018, 0.24), [-0.7, -0.03, -0.27], [-0.45, 0.08, 0.27], 0.012), r)); plane.position.set(0.0, 2.44, -0.75); plane.rotation.set(0.10, -0.35, 0.10); G.add(plane); S.before.push(plane); S.plane = plane;
  const globe = new THREE.Group(); globe.add(ball(0.19, paint('#4a8a94', { g: { fine: 0.8 } }), 0, 0.30, 0, 1, 1, 1, 24), ball(0.10, F('#7fa05c'), -0.06, 0.36, 0.12, 1, 1.2, 0.8), ball(0.08, F('#7fa05c'), 0.08, 0.22, 0.13, 1.2, 1, 0.7), cyl(0.09, 0.03, 0.12, F('#6a4a2a'), 0, 0, 0)); globe.position.set(0, 1.10, -0.62); G.add(globe); S.before.push(globe);
  const desk = H0('#7a5a38'), dk = [board(3.5, 0.05, 0.62, desk, -1.75, 1.05, -0.95), board(3.4, 0.45, 0.05, desk, -1.70, 0.60, -0.40)]; G.add(...dk); S.before.push(...dk);
  const m1 = S.m1 = A.townsman({ boxing: false, top: '#e8e2cf', legs: '#2c3338', hair: 'short', hairCol: '#3a2618', seed: 41, waist: '#33505c', tie: '#a5352a' }), f1 = S.f1 = A.townswoman({ top: '#3f6d78', skirtCol: '#2f5560', hair: 'bun', hairCol: '#3a2118', seed: 42 }); const m2 = S.m2 = A.townsman({ boxing: true, glove: '#a5352a', top: '#e8e2cf', legs: '#2c3338', hair: 'short', hairCol: '#3a2618', seed: 41, tie: '#a5352a' }), f2 = S.f2 = A.townswoman({ boxing: true, glove: '#a5352a', top: '#3f6d78', skirtCol: '#2f5560', hair: 'bun', hairCol: '#3a2118', seed: 42 }); G.add(m1, f1, m2, f2); S.before.push(m1, f1); S.after.push(m2, f2);
  const rope3 = [1.12, 1.52, 1.92].map((y, i) => tube([[-1.98, y, -0.16], [0, y - 0.015, -0.14], [1.98, y, -0.16]], 0.022, F(['#b8402f', '#ece4cf', '#3d7f9c'][i]), 12)); const posts = [-1.86, 1.86].map((x) => cyl(0.05, 0.05, 1.55, F(x < 0 ? '#b8402f' : '#3d7f9c'), x, 0.62, -0.18)), pads = [-1.86, 1.86].map((x) => board(0.16, 0.34, 0.14, F('#ece4cf'), x - 0.08, 1.35, -0.22)); G.add(...rope3, ...posts, ...pads); S.after.push(...rope3, ...posts, ...pads);
  const bell = mesh(new THREE.SphereGeometry(0.13, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), shine('#c9a64e', { shine: 70 }), 0, 2.48, -0.5); G.add(bell); S.after.push(bell);
  S.agents = (o = {}) => { m1.pose({ at: [-0.85, 0.30, -1.20], yaw: 0.2, handL: { to: [0.14, 0.98, 0.34], kind: 'rest' }, handR: { to: [-0.14, 0.98, 0.34], kind: 'rest' } }); m1.face({ smile: 1, lid: 0.1 }); f1.pose({ at: [0.85, 0.36, -1.20], yaw: -0.2, handL: { to: [0.14, 0.94, 0.32], kind: 'rest' }, handR: { to: [-0.14, 0.94, 0.32], kind: 'rest' } }); f1.face({ smile: 1, lid: 0.1 }); const see = o.stare ?? 0, j = (o.jab ?? 0) * (1 - see), b = (o.bob ?? 0) * (1 - see); m2.pose({ at: [-0.60 + b * 0.05, 0.58, -0.72], yaw: lerp(1.10, 0.62, see), lean: lerp(0.12, 0.03, see), twist: -0.35 * see, hip: [0, -0.05 - 0.02 * b, 0], handL: { to: [0.13, 1.34, 0.36 + 0.26 * j], palm: [-1, 0, 0], point: [0, 1 - 0.8 * j, 0.25 + j] }, handR: { to: [-0.12, 1.30, 0.26], palm: [1, 0, 0], point: [0, 1, 0.2] }, footL: { to: [0.10, 0, 0.18] }, footR: { to: [-0.12, 0, -0.16] }, head: { pitch: lerp(0.10, -0.16, see), yaw: -0.95 * see } }); m2.face({ look: [-0.5 * see, 0.25 * see], lid: lerp(0.25, -0.05, see), brow: 1.2 * see, worry: -0.9 * (1 - see), smile: -0.2 }); f2.pose({ at: [0.56 + b * 0.05, 0.62, -0.72], yaw: -1.10, lean: 0.12, hip: [0, -0.05 + 0.02 * b, 0], handL: { to: [0.12, 1.24, 0.25], palm: [-1, 0, 0], point: [0, 1, 0.2] }, handR: { to: [-0.13, 1.28, 0.34], palm: [1, 0, 0], point: [0, 1, 0.25] }, head: { pitch: lerp(0.10, -0.14, see), yaw: 0.28 * see } }); f2.face({ look: [0.2 * see, 0.25 * see], lid: lerp(0.25, -0.05, see), brow: 1.2 * see, worry: -0.9 * (1 - see), smile: -0.2 }); }; S.agents(); return S;
}

// ---------------------------------------------------------------- PANTS → ANTS
let ANT = null;
/** a pair of trousers with nobody in them, and knees that bend all the same */
function trousers(hex) { const p = A.townsman({ noHead: true, noTorso: true, noArms: true, noShoes: true, legs: hex, seed: 50, h: 1.72, wideLegs: 1.12 }), k = p.k; const w = mesh(new THREE.TorusGeometry(0.150, 0.017, 8, 28).rotateX(Math.PI / 2), F('#2a1d16')), h = mesh(new THREE.CylinderGeometry(0.146, 0.146, 0.01, 28), F('#120c0a')), G = new THREE.Group(); w.scale.z = h.scale.z = 0.80; h.position.y = 0.004; G.add(w, h); p.wear(G, 'pelvis', [0, 1.028 * k, 0]); return p; }
export function ant(o = {}) {
  if (!ANT) ANT = skin(melt(0.012, ell(-0.075, 0.052, 0, 0.052, 0.032, 0.034), sph(-0.010, 0.050, 0, 0.018), ell(0.028, 0.050, 0, 0.030, 0.020, 0.018), ell(0.078, 0.058, 0, 0.027, 0.023, 0.025)), [-0.14, 0.0, -0.05], [0.12, 0.10, 0.05], 0.0065);
  const G = new THREE.Group(), m = paint('#4b2616', { g: { fine: 1, sharp: 0.45 } }); G.add(mesh(ANT, m)); G.legs = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = tube([[0, 0.050, 0], [(i - 1) * 0.030, 0.085, s * 0.040], [(i - 1) * 0.055, 0.0, s * 0.075]], 0.0048, m, 6, 5); l.position.set(0.010 + (i - 1) * 0.022, 0, s * 0.008); l.k = i * 2.1 + (s > 0 ? 0 : 3.14); G.add(l); G.legs.push(l); } for (const s of [-1, 1]) G.add(tube([[0.095, 0.070, s * 0.010], [0.125, 0.100, s * 0.024], [0.150, 0.088, s * 0.034]], 0.0035, m, 6, 5)); return G;
}
export function pantsShop() {
  const G = new THREE.Group(); G.add(front({ holes: [[-1.98, 0.62, 2.86, 2.32], [1.14, 0, 0.84, 2.94]], wood: '#5a3f6b', dark: '#31213d', fascia: '#23172d', inside: '#b9a8b4', dado: '#6a5670', brick: '#3d3436' }));
  const S = shop(G, 'PANTS', 'pants', 0, { side: -1, foot: [-1.98, 0, 1.18], cap: 0.94, power: 10 }), hues = ['#4a5f6a', '#8c4a34', '#6a6f4a', '#c3a56a']; S.pairs = []; G.add(board(2.86, 0.05, 0.9, H0('#7a5a30'), -1.98, 0.62, -1.12));
  hues.forEach((h, i) => { const t = trousers(h); t.pose({ at: [-1.52 + i * 0.68, 0.70, -0.66], yaw: 0.16, scale: 1.14, footL: { to: [0.10, 0, 0.01], dir: [0, -1, 0.4] }, footR: { to: [-0.10, 0, 0.0], dir: [0, -1, 0.4] } }); G.add(t); S.before.push(t); const u = trousers(h); G.add(u); S.pairs.push(u); S.after.push(u); });
  G.add(door(1.14, 0.84, { color: '#3d2a4b', dark: '#261a30' })); S.ants = []; const r = rnd(8); for (let i = 0; i < 24; i++) { const a = ant(); a.scale.setScalar(1.42); a.off = r(); G.add(a); S.ants.push(a); S.after.push(a); }
  /** they walk off, stepping on ants. q: metres gone. three ants to a foot, and six out in front who know the way */
  S.parade = (q) => { let n = 0; const put = (x, z, y, turn, ph) => { const a = S.ants[n++]; if (!a) return; a.position.set(x, y, z); a.rotation.y = turn; a.legs.forEach((l) => { l.rotation.y = 0.42 * Math.sin(ph * 62 + l.k + n); }); };
    S.pairs.forEach((u, i) => { const x = 1.30 - i * 0.92 + q, d = q + i * 0.31, L = legs(d, 0.86, { w: 0.095, lift: 0.075 }), yaw = Math.PI / 2 - 0.30, up = 0.150; u.pose({ at: [x, up, 1.42], yaw, hip: [0, L.bob, 0], side: 0.05 * L.sway, footL: L.footL, footR: L.footR }); for (const [f, e] of [[L.footL, 1], [L.footR, -1]]) for (let j = 0; j < 2; j++) { const fx = f.to[0], fz = f.to[2] + (j ? 0.165 : -0.165); put(x + fx * Math.cos(yaw) + fz * Math.sin(yaw), 1.42 + e * 0.10, f.to[1] * 0.35, 0.05 * Math.sin(n * 5), q + n * 0.13); } });
    for (let j = 0; j < 8; j++) put(1.98 + j * 0.44 + q * 1.04, 1.46, 0, 0.08 * Math.sin(j * 4), q + j * 0.2); }; S.parade(0); return S;
}

// ---------------------------------------------------------------- the bins
export function binSet() {
  const G = new THREE.Group(), stone = H0('#8f9080'), sl = 1.16; G.add(board(12, 8, 0.2, paint('#6b4f42', { g: { dir: 0.02 } }), -6, 0, -0.2), board(12, 0.5, 0.06, paint('#3d2d27'), -6, 0, 0)); for (let j = 0; j < 9; j++) G.add(board(12, 0.012, 0.01, F('#4b372f', 0.5), -6, 0.8 + j * 0.62, 0));
  G.add(ground(3));
  const S = { G, bins: [] }; [-0.36, 0.26, 0.88, 1.50, 2.08].forEach((x, i) => { const b = bin({ color: ['#6f807a', '#5d6d68', '#7a8a82', '#66766f', '#6f807a'][i] }); b.position.set(x, 0, 1.02 + 0.05 * Math.sin(i * 3)); b.scale.setScalar(1.12); G.add(b); S.bins.push(b); });
  const c = S.cast = { baker: A.baker(), b1: A.bear({ kind: 'black' }), b2: A.bear({ kind: 'polar' }), fish: salmon({ lid: 0.02, hues: ['#d9738c', '#5fb0aa', '#d9738c', '#e6b84a'] }), tax: A.townsman({ top: '#23282a', seed: 31, beard: 'tache', beardCol: '#3a2a1c', hair: 'short', hairCol: '#3a2a1c', nose: 1.3 }) }; A.onHead(c.tax, A.bowler(), 0.055, 0); for (const k of Object.keys(c)) G.add(c[k]);
  // they're all crouching; look = where every pair of eyes goes (−1 left … 1 right), up = how far they've come up
  S.pose = (o = {}) => { const up = (o.up ?? 0) + 0.07, L = o.look ?? -0.8, hy = o.turn ?? -0.75; c.baker.pose({ at: [-0.10, -0.62 + up, 0.52], yaw: hy * 0.6, head: { yaw: hy * 0.5, pitch: 0.02 } }); c.baker.face({ look: [L, 0], lid: 0.02, brow: 0.8 }); c.b1.pose({ at: [0.52, -0.66 + up, 0.46], yaw: hy * 0.6, head: { yaw: hy * 0.6 } }); c.fish.position.set(1.14, 0.03 + up, 0.52); c.fish.rotation.y = 0.30; c.b2.pose({ at: [1.74, -0.70 + up, 0.46], yaw: hy * 0.6, head: { yaw: hy * 0.7 } }); c.tax.pose({ at: [2.22, -0.60 + up, 0.56], yaw: hy * 0.6, head: { yaw: hy * 0.5 } }); c.tax.face({ look: [L, 0], lid: 0.02 }); }; S.pose();
  const p = post(-0.95, 0.35); p.scale.setScalar(1.0); G.add(p); const big = p.children[2]; big.scale.set(2.1, 2.1, 1); big.position.set(-0.95 + 0.66, 2.95, 0.40); S.plate = big; return S;
}
/** the thief on foot, the ladder on one shoulder, a letter under the other arm. d: metres walked; x: where */
export function onFoot(th, lad, l, x, d, o = {}) {
  const run = o.run ?? 0, g = legs(d, lerp(0.72, 1.30, run), { run, w: 0.055 }), z = o.z ?? 1.55, yaw = Math.PI / 2 + (o.yaw ?? 0), hb = g.bob * (o.still ? 0 : 1), at = [x, 0, z], f = (q) => (o.still ? { to: [q.to[0], 0, q === g.footL ? 0.05 : -0.05] } : q);
  th.pose({ at, yaw, hip: [0, hb - 0.03 * run, 0], lean: lerp(0.05, 0.30, run), side: 0.03 * g.sway, footL: f(g.footL), footR: f(g.footR), handR: { to: [-0.345, 0.665 + hb, 0.055], pole: [-1, 0.6, 0], kind: 'grip', palm: [1, 0, 0], point: [0.1, -1, 0.2] }, handL: { to: [0.23, 0.66 + hb, 0.14], pole: [1, -0.2, -0.8], kind: 'grip', palm: [-1, 0, 0], point: [0, -0.5, 1] }, head: { pitch: lerp(0.06, -0.10, run), yaw: o.look ?? 0 } });
  if (lad) { lad.visible = true; lad.position.set(x - (o.back ?? 2.75), 0.70 + hb + (o.back ?? 2.75) * 0.03, z - 0.25); lad.quaternion.setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2 + 0.05 + (o.still ? 0 : 0.03 * g.sway) + (o.rock ?? 0))); }
  if (l) { l.scale.z = 0.55; l.rotation.set(0, 0.04, -0.06 + (o.still ? 0 : 0.04 * g.sway) + (o.rock ?? 0)); l.position.set(x - 0.005, 0.13 + hb, z + 0.165); }     // an arm through the hole of it
}
export function bin(o = {}) { const G = new THREE.Group(), m = shine(o.color || '#5f6f6a', { spec: '#6a7a74', shine: 18, g: { fine: 0.55 } }); const p = []; for (let i = 0; i <= 24; i++) { const u = i / 24; p.push([lerp(0.225, 0.265, u) + 0.006 * Math.cos(u * 28), u * 0.72]); } G.add(lathe(p, m, 30)); G.lid = new THREE.Group(); G.lid.add(lathe([[0.285, 0], [0.285, 0.03], [0.22, 0.065], [0.10, 0.085], [0.0001, 0.09]], m, 30), tube([[-0.06, 0.08, 0], [-0.045, 0.125, 0], [0.045, 0.125, 0], [0.06, 0.08, 0]], 0.012, m, 10)); G.lid.position.y = 0.72; G.add(G.lid); return G; }
export { show, shop };
