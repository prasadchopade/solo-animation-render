// stage.js: the light. The street is a real 3D set, and the signs are its only lamps. A frame is the average of N passes:
// in each pass the camera is nudged by part of a pixel (smooth edges), one lit letter out of all of them casts its light
// and its shadows (so every letter owns a part of the street), and one direction of the night sky fills the dark a little,
// with its own shadows (the darkness in corners). The nudges are the same on every frame: nothing flickers, and a frame
// depends on t alone. What comes out is linear light; paint.js turns it into a painting.
import * as THREE from 'three';

export const W = 1080, H = 1920;

// low-discrepancy sequences: well spread for any N
const R2 = (k, off = 0) => { const g = 1.32471795724474602596, a1 = 1 / g, a2 = 1 / (g * g); return [(0.5 + off + a1 * (k + 1)) % 1, (0.5 + off * 1.7 + a2 * (k + 1)) % 1]; };
const vdc = (k, base = 2) => { let f = 1, r = 0, i = k + 1; while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base); } return r; };
export const QUAD_VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

/** what the ground picks up when it's wet: shared by every paint({ wet }) */
export const WET = { tex: { value: null }, res: { value: new THREE.Vector2(W, H) }, on: { value: 1 } };
export function wetten(m, k, puddle = 0.6) {
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uRefl: WET.tex, uRes: WET.res, uOn: WET.on, uWet: { value: k }, uPud: { value: puddle } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; uniform sampler2D uRefl; uniform vec2 uRes; uniform float uOn, uWet, uPud;
      float wh(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float wn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1, 0)), f.x), mix(wh(i + vec2(0, 1)), wh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <opaque_fragment>', `{ vec2 wq = gl_FragCoord.xy / uRes; float n1 = wn(vWp.xz * vec2(1.1, 2.6) + 3.0) * 0.65 + wn(vWp.xz * vec2(3.1, 7.0) + 9.0) * 0.35, pud = smoothstep(0.40, 0.66, n1); wq += vec2(wn(vWp.xz * vec2(9.0, 26.0)) - 0.5, wn(vWp.xz * vec2(7.0, 21.0) + 5.0) - 0.5) * vec2(0.010, 0.006);
        vec3 rf = min(texture2D(uRefl, wq).rgb, vec3(3.0)); outgoingLight = outgoingLight * mix(1.0, 0.62, pud * uPud * uOn) + rf * uOn * uWet * mix(1.0 - uPud, 1.0, pud); }
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'wet'; return m;
}

export function makeStage(root, o = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  canvas.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
  root.appendChild(canvas);
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setSize(W, H, false);
  R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.BasicShadowMap; R.autoClear = true;

  const mk = (w, h, depth = false) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: depth, stencilBuffer: false, generateMipmaps: false });
  const rtPass = mk(W, H, true), RW = W >> 1, RH = H >> 1, rtP2 = mk(RW, RH, true), rtR = mk(RW, RH), rtR2 = mk(RW, RH); WET.tex.value = rtR.texture;

  const qScene = new THREE.Scene(), qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false; qScene.add(quad);
  const blit = (mat, target) => { quad.material = mat; R.setRenderTarget(target); R.render(qScene, qCam); };
  const mAdd = new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: 'uniform sampler2D t; uniform float w; varying vec2 vUv; void main() { gl_FragColor = vec4(min(texture2D(t, vUv).rgb, vec3(40.0)) * w, 1.0); }',
    uniforms: { t: { value: null }, w: { value: 1 } }, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });

  const mSmear = new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main() { vec3 c = vec3(0.0); float s = 0.0; for (int i = -9; i <= 9; i++) { float x = float(i) / 9.0, w = exp(-x * x * 2.6); c += texture2D(t, vUv + d * x).rgb * w; s += w; } gl_FragColor = vec4(c / s, 1.0); }', uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false });
  // the lights: one group, lent to whichever set is being drawn
  const rig = new THREE.Group();
  const sky = new THREE.DirectionalLight(0xffffff, 1); sky.castShadow = true; sky.shadow.mapSize.set(o.skyMap || 1024, o.skyMap || 1024); sky.shadow.bias = -0.0008; sky.shadow.normalBias = 0.03; sky.shadow.radius = 2; rig.add(sky, sky.target);
  const lamp = new THREE.PointLight(0xffffff, 1, 0, 2); lamp.castShadow = true; lamp.shadow.mapSize.set(o.lampMap || 640, o.lampMap || 640); lamp.shadow.bias = -0.0012; lamp.shadow.normalBias = 0.02; lamp.shadow.radius = 1.4; lamp.shadow.camera.near = 0.04; lamp.shadow.camera.far = 40; rig.add(lamp);
  const halo = new THREE.PointLight(0xffffff, 0, 0, 2); rig.add(halo);          // the same letter's own glow on the board behind it (no shadow)
  const amb = new THREE.HemisphereLight(0xffffff, 0x888888, 0.3); rig.add(amb);
  const D = new THREE.Vector3(), CT = new THREE.Vector3();

  /**
   * The street as linear light, averaged into `out` (a half-float target).
   * L: { sky: {color: [r,g,b], power, arc}, amb: {sky, ground, power}, lamps: [{p, color, power, r, halo, h}], center, half, depth }
   *    pan: { objs, dx }: what slides past the camera, and how far while the shutter's open (m): the passes are spread along it
   *    lamp.p: where the light comes from; r: how far the point wanders (softer shadows); h: {x,y,z} of the halo light
   */
  function light(scene, cam, L, N, out) {
    if (L.wet !== false) {
      const g = []; scene.traverseVisible((m) => { if (m.userData.ground) g.push(m); }); g.forEach((m) => { m.visible = false; });
      scene.scale.y = -1; scene.position.y = -0.12; scene.updateMatrixWorld(true); expose(scene, cam, L, Math.max(5, Math.round(N / 4)), rtR, rtP2); scene.scale.y = 1; scene.position.y = 0; g.forEach((m) => { m.visible = true; }); scene.updateMatrixWorld(true);
      mSmear.uniforms.t.value = rtR.texture; mSmear.uniforms.d.value.set(0, 46 / RH); blit(mSmear, rtR2); mSmear.uniforms.t.value = rtR2.texture; mSmear.uniforms.d.value.set(5 / RW, 0); blit(mSmear, rtR); WET.on.value = 1;
    } else WET.on.value = 0;
    expose(scene, cam, L, N, out, rtPass);
  }
  function expose(scene, cam, L, N, out, rtPass) {
    scene.add(rig);
    const center = L.center || CT.set(0, 2.2, 1), half = L.half || 7, depth = L.depth || 26;
    R.setRenderTarget(out); R.setClearColor(0x000000, 1); R.clear();
    amb.color.setRGB(...L.amb.sky); amb.groundColor.setRGB(...L.amb.ground); amb.intensity = L.amb.power;
    // every lamp gets its share of the passes, and never fewer than one: a small light close to a face matters
    const lamps = (L.lamps || []).filter((l) => l.power > 1e-5), wt = lamps.map((l) => l.w ?? Math.sqrt(l.power)), sw = wt.reduce((s, w) => s + w, 0) || 1, cnt = wt.map((w) => Math.max(1, Math.round((N * w) / sw))), M = lamps.length ? cnt.reduce((s, c) => s + c, 0) : N, order = [], got = cnt.map(() => 0);
    for (let k = 0; k < M && lamps.length; k++) { let b = 0, e = -1e9; for (let j = 0; j < cnt.length; j++) { const d = (cnt[j] * (k + 1)) / M - got[j]; if (d > e) { e = d; b = j; } } got[b]++; order.push(b); }
    lamp.decay = halo.decay = L.decay ?? 2; const persp = cam.projectionMatrix.clone();
    const c = sky.shadow.camera; if (c.right !== half) { c.left = c.bottom = -half; c.right = c.top = half; c.near = 0.1; c.far = depth * 2; c.updateProjectionMatrix(); }
    const pan = L.pan, px = pan ? pan.objs.map((q) => q.position.x) : null;
    for (let k = 0; k < M; k++) {
      if (pan) { const f = (k * 0.6180339 + 0.5) % 1 - 0.5; pan.objs.forEach((q, i) => { q.position.x = px[i] + f * pan.dx; }); }
      const [u1, u2] = R2(k), [s1, s2] = R2(k, 0.71), tent = (x) => (x < 0.5 ? Math.sqrt(2 * x) - 1 : 1 - Math.sqrt(2 - 2 * x));
      cam.projectionMatrix.copy(persp);
      cam.projectionMatrix.elements[8] += (tent(u1) * 1.2) / W; cam.projectionMatrix.elements[9] += (tent(u2) * 1.2) / H;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const h = 0.08 + 0.92 * s1, az = (s2 - 0.5) * Math.PI * (L.sky.arc ?? 1.1), cc = Math.sqrt(1 - h * h);
      D.set(Math.sin(az) * cc, h, Math.cos(az) * cc); sky.position.copy(center).addScaledVector(D, depth); sky.target.position.copy(center);
      sky.color.setRGB(...L.sky.color); sky.intensity = L.sky.power;
      if (lamps.length) {
        const j = order[k], I = (lamps[j].power * M) / cnt[j];
        const l = lamps[j], [j1, j2] = R2(k, 0.13), r = l.r ?? 0.06;
        lamp.position.set(l.p.x + (j1 - 0.5) * 2 * r * 1.8, l.p.y + (j2 - 0.5) * r, l.p.z + (j1 * j2 - 0.25) * r); lamp.color.setRGB(...l.color); lamp.intensity = I;
        const g = l.h || l.p; halo.position.set(g.x + (j1 - 0.5) * 0.3, g.y + (j2 - 0.5) * 0.3, g.z); halo.color.setRGB(...l.color); halo.intensity = I * (l.halo ?? 0.02);
      } else { lamp.intensity = 0; halo.intensity = 0; }
      rig.updateMatrixWorld(true);
      R.setRenderTarget(rtPass); R.setClearColor(L.bg ?? 0x000000, 1); R.render(scene, cam);
      mAdd.uniforms.t.value = rtPass.texture; mAdd.uniforms.w.value = 1 / M; R.autoClear = false; blit(mAdd, out); R.autoClear = true;
    }
    if (pan) { pan.objs.forEach((q, i) => { q.position.x = px[i]; }); scene.updateMatrixWorld(true); }
    cam.projectionMatrix.copy(persp); cam.projectionMatrixInverse.copy(persp).invert();
    scene.remove(rig);
  }
  return { R, canvas, light, blit, mk, W, H };
}

/** A camera that looks dead straight at the house fronts, with a shifted lens, so upright things stay upright.
 *  px: pixels per metre at z = 0; ground: the pixel row of the pavement at z = 0; x: the metre in the middle of the frame; hgt, dist: where the eye is */
export function frontCam({ px = 232, ground = 1440, x = 0, hgt = 4.2, dist = 22, cx = W / 2 } = {}) {
  const cam = new THREE.PerspectiveCamera(20, W / H, 1, 90); cam.position.set(x, hgt, dist); cam.updateMatrixWorld(true);
  const f = px * dist, hor = ground - (f * hgt) / dist, n = 1, fa = 90;       // the focal length in pixels, and the row of the horizon
  const P = cam.projectionMatrix.elements; P.fill(0);
  P[0] = (2 * f) / W; P[5] = (2 * f) / H; P[8] = 1 - (2 * cx) / W; P[9] = (2 * hor) / H - 1; P[10] = -(fa + n) / (fa - n); P[11] = -1; P[14] = (-2 * fa * n) / (fa - n);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.userData = { px, ground, x, hgt, dist, f, hor, cx };
  cam.project = (X, Y, Z = 0) => { const s = f / (dist - Z); return [cx + (X - x) * s, hor + (hgt - Y) * s, s]; };   // where a point of the street lands on the frame
  return cam;
}
export { THREE };
