// One frame of the film at time T: which shot, what's said, the picture, the lettering. Used by film.js and by the lab's contact sheets.
import * as THREE from 'three';
import { Noir } from './noir.js';
import { buildWorld } from './world.js';
import { S } from './shots.js';
import { CUTS, END, MARK, SAY, push, air } from './plan.js';
import { SAID } from './said.js';
import { drawText } from './type.js';
import { Sheet } from './sheets.js';
import { D } from './drawn.js';
export async function makeFilm(o) {
  const { W, H } = o, N = new Noir({ canvas: o.canvas, W, H, ss: o.ss ?? 2, sm: o.sm ?? 4096 }), w = await buildWorld(N, { base: o.base });
  // the renderer's encoder turns a strong red orange and a strong blue green (greys don't move). For the film, the picture leans the other way first
  if (o.enc) N.P.uEnc.value.set(0.91360, 0.07848, 0.00792, -0.10504, 1.17217, -0.06713, 0.00958, 0.03222, 0.95820);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.NoColorSpace; tx.premultiplyAlpha = true; tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; N.P.tText.value = tx; let sig = null;
  // how open a mouth is while a line is being said: the loudness of the line, a word at a time
  const voice = (id, T) => { const s = SAID[id]; if (!s || T < s.t0 || T > s.t1) return { o: 0 }; const x = (T - s.t0) * s.rate, i = Math.floor(x), f = x - i, e = s.env; return { o: Math.min(1, (e[i] ?? 0) * (1 - f) + (e[i + 1] ?? 0) * f) }; };
  const speaker = new THREE.Vector3(29.6, 224.5, 189), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v0 = new THREE.Vector3();
  function letter(f, T) {
    const D = f.ding >= 0 && f.ding < 1.5 ? f.ding : -1, k = JSON.stringify([f.text ?? 0, D]); N.P.uText.value = f.text || D >= 0 ? 1 : 0; if (k === sig) return; sig = k; g.clearRect(0, 0, W, H);
    if (f.text) for (const q of Array.isArray(f.text) ? f.text : [f.text]) q.lines.forEach((l, i) => { g.globalAlpha = q.o ?? 1; drawText(g, l, q.x ?? 540, q.y + i * (q.lead ?? q.size * 1.18), { size: q.size, align: q.align ?? 'center', col: q.col ?? '#f7f9fa', track: q.track, weight: q.weight, edge: q.col ? null : '#0b0f13' }); });
    if (D >= 0) { w.cam.updateMatrixWorld(true); const p = speaker.clone().project(w.cam), x = (p.x * 0.5 + 0.5) * W, y = (0.5 - p.y * 0.5) * H, a = Math.exp(-D * 2.1); g.lineCap = 'round'; g.strokeStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const r = 74 + i * 46 + D * 90, wob = Math.sin(D * 75 + i) * 4 * a; g.globalAlpha = a * (1 - i * 0.22); g.lineWidth = 13 - i * 2.5; for (const s of [0, Math.PI]) { g.beginPath(); g.arc(x + wob, y, r, s - 0.62, s + 0.62); g.stroke(); } } g.globalAlpha = 1; }
    tx.needsUpdate = true;
  }
  function paint(f, T) { const sh = f.shiver > 0.02 ? f.shiver : 0; N.P.uShiver.value = sh ? Math.sin(T * 81) * sh * 13 : 0; N.P.uGhost.value = sh ? 1 : 0; letter(f, T); N.render({ scene: w.scene, camera: w.cam, bg: '#0a0d10', ...f }); }
  // the drawn people of a shot: where the camera stood when each was drawn (ref), then every sheet at its distance
  const sheets = [], eyes = [];
  function plan(name, t, m) {
    for (const s of sheets) s.m.visible = false; const d = !F.old && D[name]; if (!d) return null; const L = d.sheets(t, m, w); eyes.length = 0;
    for (const q of L) { const r = q.ref ?? d.ref; if (!eyes.find((e) => e.r === r)) { S[name](w, r, m); w.cam.updateMatrixWorld(true); eyes.push({ r, M: w.cam.matrixWorld.clone(), fov: w.cam.fov }); } } return L;
  }
  function hangAll(name, L, t, m, f) {
    const d = D[name]; while (sheets.length < L.length) sheets.push(new Sheet(w.scene, o.sheet ?? 1.4));
    L.forEach((q, i) => { const e = eyes.find((k) => k.r === (q.ref ?? d.ref)); sheets[i].hang(e, q.z, q.line ?? 1); sheets[i].draw(q.draw); }); const keep = d.keep || [];
    return { ...f, ...(d.over ? d.over(f, t, m) : {}), ghosts: [...Object.keys(w.A).filter((k) => !keep.includes(k)).map((k) => w.A[k].root), ...Object.keys(w.P).filter((k) => w.P[k].isObject3D && !keep.includes(k) && !['n1', 'n2', 'sock'].includes(k)).map((k) => w.P[k]), ...(d.gone ? d.gone(w) : [])] };
  }
  function draw(T) {
    let i = 0; while (i < CUTS.length - 1 && T >= CUTS[i + 1][1] - 1e-6) i++; const [name, t0] = CUTS[i], t = T - t0, m = { voice: (id, a) => voice(id, t0 + a), push: (a) => push(t0 + a), sinceBell: t0 - MARK.bell }; for (const k in MARK) m[k] = MARK[k] - t0; for (const k in SAY) m[k] = SAY[k] - t0;
    w.air = (a) => air(t0 + a);
    // her head whips round twice: how far it turned in the last sixtieth of a second is how far the picture smears
    let turn = 0; if ((name === 'back' || name === 'turn') && t > 1 / 60) { S[name](w, t - 1 / 60, m); w.cam.updateMatrixWorld(true); q0.copy(w.cam.quaternion); }
    const L = plan(name, t, m); let f = S[name](w, t, m); if (L) f = hangAll(name, L, t, m, f);
    if ((name === 'back' || name === 'turn') && t > 1 / 60) { w.cam.updateMatrixWorld(true); v0.set(0, 0, -1).applyQuaternion(q0).applyQuaternion(q1.copy(w.cam.quaternion).invert()); turn = Math.atan2(v0.x, -v0.z); if (Math.abs(turn) < 0.03) turn = 0; }
    const tv = Math.tan(w.cam.fov * Math.PI / 360); N.P.uWhip.value.set(turn, tv * w.cam.aspect, tv); paint(f, T); return name;
  }
  const F = { N, w, draw, paint, CUTS, END }; return F;
}
