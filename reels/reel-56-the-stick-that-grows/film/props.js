// props.js: reel 56's story objects in three.js, built in code (no models, no images): the five sticks, the white cloth
// they're laid on, the boy's knife, the merchant's ruby necklace, its empty box, and the cook's string of drying red
// chillies with the necklace hidden among them. Flat colours, soft gradients, the toon look; the stage's ink pass
// outlines them.
// Sizes in metres. A stick is 0.36 m (a forearm): "a finger" (about 8.5 cm) is nearly a quarter of it, so a cut one
// reads short at phone size.
import { canvasTex, seeded } from 'stage3d';

export const STICK = 0.36, FINGER = 0.085;

export function makeProps(THREE) {
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
  const P = {};
  // the ink line on small things (the stage's depth edges miss a stick lying on a cloth): an inverted hull, drawn back
  // faces only in ink and pushed out in SCREEN space, so the line is about `px` pixels wide however near or far it is
  const { W: RW, H: RH } = window.C;
  const hullMat = (px) => {
    const m = new THREE.MeshBasicMaterial({ color: '#2a1c18', side: THREE.BackSide });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        vec4 clipN = projectionMatrix * modelViewMatrix * vec4(normal, 0.0);
        vec2 dir = length(clipN.xy) > 1e-6 ? normalize(clipN.xy) : vec2(0.0);
        gl_Position.xy += dir * vec2(${(2 / RW).toFixed(7)}, ${(2 / RH).toFixed(7)}) * ${'${PX}'} * gl_Position.w;`.replace('${PX}', px.toFixed(2)));
    };
    m.customProgramCacheKey = () => 'hull' + px.toFixed(2);
    return m;
  };
  P.ink = (obj, px = 2.6) => {
    const add = [];
    obj.traverse((o) => { if (o.isMesh && !o.userData.noInk) add.push(o); });
    for (const o of add) { const h = new THREE.Mesh(o.geometry, hullMat(px)); h.userData.noInk = true; h.castShadow = false; o.add(h); }
    return obj;
  };

  // ------------------------------------------------------------------ the sticks: peeled green wood, a knot or two
  const bark = (seed) => canvasTex(64, 512, (g, w, h) => {
    const r = seeded(seed);
    g.fillStyle = '#d9b77c'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(120,80,40,${0.05 + 0.08 * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 20 + r() * 80); }   // grain
    for (let k = 0; k < 2; k++) { const y = 80 + r() * 350; g.fillStyle = '#9b6b3a'; g.beginPath(); g.ellipse(r() * w, y, 5, 9, 0, 0, Math.PI * 2); g.fill(); }   // knots
  });
  P.stick = (len = STICK, seed = 1) => {
    const geo = new THREE.CylinderGeometry(0.011, 0.013, len, 10, 1); geo.translate(0, len / 2, 0);   // origin at the butt end
    const bk = bark(seed), m = new THREE.Mesh(geo, std('#ffffff', { map: bk, emissive: '#ffffff', emissiveMap: bk, emissiveIntensity: 0.3 }));
    // the cut end of a cut stick shows pale fresh wood
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.011, 12), std('#f3e2bd')); cap.rotation.x = -Math.PI / 2; cap.position.y = len + 0.0005; m.add(cap);
    m.castShadow = true; m.receiveShadow = true; cap.userData.noInk = true; return P.ink(m, 2.6);
  };

  // ------------------------------------------------------------------ the white cloth on the courtyard floor, softly folded
  P.cloth = (w = 0.9, d = 0.6) => {
    const geo = new THREE.PlaneGeometry(w, d, 24, 16); const pos = geo.attributes.position, r = seeded(7);
    const folds = [...Array(5)].map(() => [r() * w - w / 2, 0.15 + r() * 0.5, r() * 6]);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); let z = 0; for (const [fx, a, ph] of folds) z += 0.004 * Math.sin((x - fx) * 9 + ph) * Math.exp(-((x - fx) ** 2) / a); pos.setZ(i, z); }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, std('#f7f3ea', { roughness: 0.95 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
  };

  // ------------------------------------------------------------------ the knife: a small kitchen blade with a wooden grip
  P.knife = () => {
    const g = new THREE.Group();
    const bs = new THREE.Shape(); bs.moveTo(0, 0); bs.lineTo(0.12, 0.004); bs.quadraticCurveTo(0.15, 0.012, 0.155, 0.022); bs.lineTo(0, 0.024); bs.closePath();
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bs, { depth: 0.002, bevelEnabled: false }), std('#e6ecf0', { metalness: 0.15, roughness: 0.35, emissive: '#dfe6ec', emissiveIntensity: 0.35 }));
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.016), std('#7a4a26')); grip.position.set(-0.045, 0.012, 0.001);
    g.add(blade, grip); g.traverse((o) => { o.castShadow = true; }); return g;
  };

  // ------------------------------------------------------------------ the ruby necklace: a gold chain, rubies, one big drop
  const gold = std('#e7b54a', { metalness: 0.75, roughness: 0.32, emissive: '#5a3b08', emissiveIntensity: 0.25 });
  const ruby = std('#d4142e', { metalness: 0.1, roughness: 0.15, emissive: '#5c0010', emissiveIntensity: 0.5 });
  P.necklace = (s = 1) => {
    const g = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([...Array(13)].map((_, i) => { const a = Math.PI * (0.08 + 0.84 * i / 12); return new THREE.Vector3(Math.cos(a) * 0.09 * s, -Math.sin(a) * 0.11 * s, 0); }));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.0028 * s, 6), gold));
    for (let i = 1; i < 12; i++) {                                        // small rubies along the chain
      const p = curve.getPoint(i / 12), gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.008 * s), ruby);
      gem.position.copy(p); gem.scale.set(1, 1.2, 0.7); g.add(gem);
    }
    const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.022 * s), ruby);   // the big one at the bottom
    drop.position.set(0, -0.135 * s, 0); drop.scale.set(1, 1.35, 0.7); g.add(drop);
    const set = new THREE.Mesh(new THREE.TorusGeometry(0.024 * s, 0.004 * s, 6, 16), gold); set.position.copy(drop.position); g.add(set);
    g.userData.drop = drop; g.traverse((o) => { o.castShadow = true; }); return g;
  };

  // ------------------------------------------------------------------ the box: carved wood, red velvet, the necklace's shape pressed in it
  P.jewelBox = () => {
    const g = new THREE.Group(), wood = std('#6b3b1f', { roughness: 0.6 }), trim = gold;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.26), wood); base.position.y = 0.045; g.add(base);
    const velvet = canvasTex(256, 192, (q, w, h) => {
      q.fillStyle = '#8e1426'; q.fillRect(0, 0, w, h);
      q.strokeStyle = 'rgba(40,0,8,0.55)'; q.lineWidth = 7; q.beginPath(); q.ellipse(w / 2, h * 0.3, w * 0.26, h * 0.42, 0, 0.1 * Math.PI, 0.9 * Math.PI); q.stroke();   // the pressed shape
      q.fillStyle = 'rgba(40,0,8,0.55)'; q.beginPath(); q.ellipse(w / 2, h * 0.76, 14, 18, 0, 0, Math.PI * 2); q.fill();
    });
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.22), std('#ffffff', { map: velvet, roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.y = 0.0905; g.add(bed);
    const lid = new THREE.Group(); lid.position.set(0, 0.09, -0.13); g.add(lid);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.26), wood); top.position.set(0, 0.025, 0.13); lid.add(top);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.012, 0.012), trim); band.position.set(0, 0.03, 0.262); lid.add(band);
    g.userData.lid = lid; g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); return g;
  };

  // ------------------------------------------------------------------ the chilli string, with the necklace hidden in it
  const chilli = std('#c8231c', { roughness: 0.35, emissive: '#3a0402', emissiveIntensity: 0.3 });
  const stem = std('#3f6b2a');
  P.chilliString = (n = 26, withNecklace = true, seed = 3) => {
    const g = new THREE.Group(), r = seeded(seed), len = 0.8;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, len, 5), std('#d8c49a')); cord.position.y = -len / 2; g.add(cord);
    const pod = new THREE.ConeGeometry(0.012, 0.09, 8, 1); pod.translate(0, -0.045, 0);
    for (let i = 0; i < n; i++) {
      const y = -0.04 - (len - 0.08) * i / (n - 1), a = i * 2.4 + r() * 0.6;
      const c = new THREE.Mesh(pod, chilli); c.position.set(Math.cos(a) * 0.012, y, Math.sin(a) * 0.012);
      c.rotation.set(Math.sin(a) * 0.9, 0, Math.cos(a) * 0.9); c.scale.setScalar(0.85 + r() * 0.35); g.add(c);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.014, 5), stem); st.position.copy(c.position); g.add(st);
    }
    if (withNecklace) {                                                   // wound round the string about a third of the way down
      const nk = P.necklace(0.75); nk.position.set(0, -0.3, 0.018); nk.rotation.set(0.1, 0.3, 0.15); g.add(nk); g.userData.necklace = nk;
    }
    g.traverse((o) => { o.castShadow = true; }); return g;
  };

  // ------------------------------------------------------------------ the glint: a four-point star that flashes on a gem
  P.glint = () => {
    const tex = canvasTex(128, 128, (q, w, h) => {
      const rg = q.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.15, 'rgba(255,240,220,0.8)'); rg.addColorStop(1, 'rgba(255,220,200,0)');
      q.fillStyle = rg; q.beginPath(); q.arc(w / 2, h / 2, w * 0.18, 0, Math.PI * 2); q.fill();
      for (const [sx, sy] of [[1, 0.08], [0.08, 1]]) { q.save(); q.translate(w / 2, h / 2); q.scale(sx, sy); q.beginPath(); q.arc(0, 0, w / 2, 0, Math.PI * 2); q.restore(); q.fill(); }
    });
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffffff' }));
    m.scale.setScalar(0.06); return m;
  };
  return P;
}
