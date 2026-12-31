// The lettering, painted into the picture itself (a layer on top of WebGL can lag a frame behind in the cloud).
import * as THREE from 'three';
import { drawText } from './type.js';
export function lettering(N, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; N.P.tText.value = t; let sig = null;
  return (o) => { const k = JSON.stringify(o ?? 0); N.P.uText.value = o ? 1 : 0; if (k === sig) return; sig = k; g.clearRect(0, 0, W, H); if (o) for (const q of Array.isArray(o) ? o : [o]) q.lines.forEach((l, i) => { g.globalAlpha = q.o ?? 1; drawText(g, l, q.x ?? 540, q.y + i * (q.lead ?? q.size * 1.18), { size: q.size, align: q.align ?? 'center', col: q.col ?? '#f7f9fa', track: q.track, weight: q.weight }); }); t.needsUpdate = true; };
}
