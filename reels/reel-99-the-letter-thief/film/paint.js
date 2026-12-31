// paint.js: turns the lit street into a painting, stroke by stroke. Four layers of brush strokes, from a house-painter's
// brush down to a pointed one. Each stroke takes one colour from the lit picture where it lands, lies along the edge or
// the surface it's on, and stops at the edge of a shadow or a shape, the way a hand would. The strokes sit still: only
// what moves gets repainted. When a letter goes, the shop is painted over, stroke by stroke, from the sign down (`swap`).
import { THREE, W, H, QUAD_VS } from './stage.js';

const rnd = (seed) => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---------------------------------------------------------------- the brush: 8 marks. R streaks of the bristles, G cover, B ridge of paint
function brushTex() {
  const BW = 512, BH = 64, N = 8, d = new Uint8Array(BW * BH * N * 4), r = rnd(991);
  for (let k = 0; k < N; k++) {
    const noise1 = (n) => { const v = Array.from({ length: n + 2 }, () => r()); return (x) => { const i = Math.min(n, Math.floor(x * n)), f = x * n - i, u = f * f * (3 - 2 * f); return v[i] + (v[i + 1] - v[i]) * u; }; };
    const br = noise1(26), br2 = noise1(9), a0 = noise1(14), a1 = noise1(18), a2 = noise1(40), gap = noise1(30), wav = noise1(4), along = Array.from({ length: 27 }, () => noise1(7)), press = noise1(3);
    const dry = 0.25 + 0.6 * r();
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
      const u = x / (BW - 1), v0 = (y + 0.5) / BH, v = v0 + (wav(u) - 0.5) * 0.07, e = Math.abs(v - 0.5) * 2;
      const bi = Math.max(0, Math.min(26, Math.floor(v * 26))), st = br(Math.max(0, Math.min(1, v))) * 0.5 + br2(Math.max(0, Math.min(1, v))) * 0.25 + along[bi](u) * 0.25;
      const s0 = 0.02 + 0.075 * a0(v0) + 0.03 * e, s1 = 0.98 - 0.13 * a1(v0) - 0.05 * a2(v0) - 0.04 * e * e;
      const edge = 0.9 - 0.12 * a2(u), side = 1 - THREE.MathUtils.smoothstep(e, edge - 0.16, edge);
      let c = THREE.MathUtils.smoothstep(u, s0 - 0.012, s0 + 0.02) * (1 - THREE.MathUtils.smoothstep(u, s1 - 0.03, s1 + 0.012)) * side;
      const tail = THREE.MathUtils.smoothstep(u, 0.62, 0.98) * dry; c *= 1 - tail * (gap(Math.max(0, Math.min(1, v))) > 0.52 ? 0.85 : 0.1);
      const ridge = Math.exp(-(((e - (edge - 0.17)) / 0.09) ** 2)) * 0.8 + 0.5 * Math.exp(-(((u - s0 - 0.03) / 0.03) ** 2));
      const i = ((k * BH + y) * BW + x) * 4; d[i] = 255 * Math.min(1, Math.max(0, st)); d[i + 1] = 255 * Math.min(1, Math.max(0, c)); d[i + 2] = 255 * Math.min(1, 0.45 * st + ridge * 0.55 * (0.7 + 0.6 * press(u))); d[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(d, BW, BH * N, THREE.RGBAFormat); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

// ---------------------------------------------------------------- the guide: which way the brush goes on each surface, how fine, how crisp
const guideCache = new Map();
function guideMat(g = {}, side = THREE.FrontSide, am = null) {
  const key = [g.dir ?? 'a', g.cap ?? 0, g.sharp ?? 0, side, am ? am.uuid : ''].join(); if (guideCache.has(key)) return guideCache.get(key);
  const m = new THREE.ShaderMaterial({ side, uniforms: { uDir: { value: g.dir ?? -9 }, uFine: { value: g.cap ?? 0 }, uSharp: { value: g.sharp ?? 0 }, uA: { value: am }, uHas: { value: am ? 1 : 0 } },
    vertexShader: `varying vec3 vN; varying vec2 vU;
      #include <common>
      #include <skinning_pars_vertex>
      void main() {
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
        vN = normalize(transformedNormal); vU = uv;
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
      }`,
    fragmentShader: `uniform float uDir, uFine, uSharp, uHas; uniform sampler2D uA; varying vec3 vN; varying vec2 vU;
      void main() { if (uHas > 0.5 && texture2D(uA, vU).g < 0.4) discard; vec3 n = normalize(vN); float th = 1.36;
        if (uDir > -8.0) th = uDir; else if (abs(n.y) > 0.62) th = 0.03; else if (abs(n.x) > 0.62) th = 1.5708;
        gl_FragColor = vec4(0.5 + 0.5 * cos(2.0 * th), 0.5 + 0.5 * sin(2.0 * th), uFine, uSharp); }` });
  guideCache.set(key, m); return m;
}

export function makePainter(S) {
  const { R, blit, mk } = S;
  const shader = (fs, uniforms) => new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
  const U = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));

  // light → paint: exposure, a shoulder, flat planes of value, and a small palette (green-black, bottle green, olive, straw, cream)
  const mTone = shader(`uniform sampler2D t; uniform float expo, planes, unify, sat, lift; uniform vec3 r0, r1, r2, r3, r4; varying vec2 vUv;
    vec3 curve(vec3 x) { x = max(vec3(0.0), x); return (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); }
    vec3 ramp(float l) { float x = clamp(l, 0.0, 1.0) * 4.0; return x < 1.0 ? mix(r0, r1, x) : x < 2.0 ? mix(r1, r2, x - 1.0) : x < 3.0 ? mix(r2, r3, x - 2.0) : mix(r3, r4, x - 3.0); }
    void main() {
      vec3 c = texture2D(t, vUv).rgb * expo;
      c = pow(clamp(curve(c * 0.62), 0.0, 1.0), vec3(1.0 / 2.2));
      float l = dot(c, vec3(0.30, 0.59, 0.11));
      const float n = 8.0; float q = l * n, f = fract(q); float s = (floor(q) + smoothstep(0.24, 0.76, f)) / n;
      c *= mix(1.0, s / max(l, 0.004), planes * smoothstep(0.03, 0.12, l)); l = dot(c, vec3(0.30, 0.59, 0.11));
      c = mix(vec3(l), c, sat);
      vec3 p = ramp(l); c = mix(c, p, unify);
      c = c * (1.0 - lift) + lift * r0;
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`, { ...U({ t: null, expo: 1, planes: 0.6, unify: 0.35, sat: 1, lift: 0.0 }), r0: { value: new THREE.Vector3() }, r1: { value: new THREE.Vector3() }, r2: { value: new THREE.Vector3() }, r3: { value: new THREE.Vector3() }, r4: { value: new THREE.Vector3() } });
  const mFlat = shader(`uniform sampler2D t, ga, tb, gb, ov; uniform float swapOn, swapT, wetW, fadeA, ovOn; uniform vec4 swapO; uniform vec3 fade, wetC; uniform float expo, lev, hard, tooth, unify, sat, grain; uniform vec3 r0, r1, r2, r3, r4; uniform vec2 off; varying vec2 vUv;
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    vec3 curve(vec3 x) { x = max(vec3(0.0), x); return (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); }
    vec3 ramp(float l) { float x = clamp(l, 0.0, 1.0) * 4.0; return x < 1.0 ? mix(r0, r1, x) : x < 2.0 ? mix(r1, r2, x - 1.0) : x < 3.0 ? mix(r2, r3, x - 2.0) : mix(r3, r4, x - 3.0); }
    vec3 shade(vec3 x) { return pow(clamp(curve(x * expo * 0.62), 0.0, 1.0), vec3(1.0 / 2.2)); }
    void main() {
      vec2 q = gl_FragCoord.xy + off; bool B = false; float wet = 0.0, row = 0.0;
      if (swapOn > 0.5) { const float H1 = 1920.0; float y = (H1 - gl_FragCoord.y) - swapO.y + (vn(q * vec2(0.006, 0.020)) - 0.5) * 70.0, i = floor(y / swapO.w), dirn = mod(i, 2.0) < 0.5 ? 1.0 : 0.0, x = mix(1080.0 - gl_FragCoord.x, gl_FragCoord.x, dirn);
        float br = (vn(vec2(q.x * 0.004, q.y * 0.16)) - 0.5) * 210.0 + (vn(vec2(q.x * 0.010, q.y * 0.55) + 3.0) - 0.5) * 120.0; float since = swapT - (i < 0.0 ? 0.0 : i * swapO.z + (x + br + 80.0) / (1240.0 / swapO.x)); B = since > 0.0; row = i;
        // a wide brush, loaded with the shop's own colour: the paint goes on, and lets go streak by streak, and the new shop is what's under it
        float hair = vn(vec2(q.x * 0.0030 + i * 17.0, q.y * 0.20)) * 0.62 + vn(vec2(q.x * 0.011 + i * 5.0, q.y * 0.62)) * 0.38; wet = i >= 0.0 && B && since < wetW * (0.30 + 1.35 * hair) ? 1.0 : 0.0; }      // the new shop is brushed over the old one, from the sign down
      vec4 gd = B ? texture2D(gb, vUv) : texture2D(ga, vUv); vec3 lit = B ? texture2D(tb, vUv).rgb : texture2D(t, vUv).rgb; if (gd.b > 0.02) lit *= min(1.0, gd.b / max(1e-4, dot(lit, vec3(0.30, 0.59, 0.11)) * expo));
      vec3 c = shade(lit); float l = dot(c, vec3(0.30, 0.59, 0.11));
      float n = (vn(q * vec2(0.045, 0.30)) * 0.5 + vn(q * vec2(0.012, 0.085) + 7.0) * 0.5 - 0.5) + (vn(q * 0.42) - 0.5) * 0.5;      // a dry brush, dragged sideways: only the edge of a plane shows it
      float g = pow(l, 0.80) * lev + n * tooth, f = fract(g), s = pow((floor(g) + smoothstep(0.5 - hard, 0.5 + hard, f)) / lev, 1.25);
      float keep = gd.a; c *= mix(max(s, 0.012) / max(l, 0.012), 1.0, keep * 0.75); l = dot(c, vec3(0.30, 0.59, 0.11));
            l = dot(c, vec3(0.30, 0.59, 0.11)); c = mix(vec3(l), c, sat); c = mix(c, ramp(l), unify); c *= 1.0 + (hash(q + 3.1) - 0.5) * grain + (vn(q * vec2(0.9, 0.9)) - 0.5) * grain * 1.2; if (wet > 0.5) { float tn = vn(vec2(q.x * 0.0022 + row * 3.0, q.y * 0.115)) * 0.6 + vn(vec2(q.x * 0.009, q.y * 0.46 + row)) * 0.4; c = wetC * (0.66 + 0.24 * floor(tn * 3.4)) * (1.0 + (hash(q + 3.1) - 0.5) * grain); } if (ovOn > 0.5) { vec4 o = texture2D(ov, vUv); c = mix(c, o.rgb, o.a); } c = mix(c, fade, fadeA); gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`, { swapO: { value: new THREE.Vector4() }, fade: { value: new THREE.Vector3() }, wetC: { value: new THREE.Vector3() }, ...U({ t: null, ga: null, tb: null, gb: null, ov: null, ovOn: 0, swapOn: 0, swapT: 0, wetW: 0, fadeA: 0, expo: 1.55, lev: 6, hard: 0.07, tooth: 0.34, unify: 0.18, sat: 1.05, grain: 0.05 }), off: { value: new THREE.Vector2() }, r0: { value: new THREE.Vector3() }, r1: { value: new THREE.Vector3() }, r2: { value: new THREE.Vector3() }, r3: { value: new THREE.Vector3() }, r4: { value: new THREE.Vector3() } });
  /** the flat way: straight from the light to cut planes of colour */
  const FLAT = { expo: 1.55, lev: 6, hard: 0.07, tooth: 0.34, unify: 0.18, sat: 1.05, grain: 0.05 };
  function flat(a, b, o = {}) { const u = mFlat.uniforms, P = { ...FLAT, ...o }, sw = o.swap; b = b || a; u.t.value = a.lin.texture; u.ga.value = a.G.texture; u.tb.value = b.lin.texture; u.gb.value = b.G.texture; for (const k of Object.keys(FLAT)) u[k].value = P[k]; u.off.value.set(...(o.scroll || [0, 0])); for (const k of ['r0', 'r1', 'r2', 'r3', 'r4']) u[k].value.set(...((o.ramp || RAMP)[k])); u.swapOn.value = sw ? 1 : 0; if (sw) { const D = sw.dur ?? 0.7; u.swapT.value = sw.t; u.swapO.value.set(0.26 * D, sw.top ?? 752, 0.15 * D, sw.band ?? 296); u.wetW.value = 0.145 * D; const h = parseInt((sw.color || '#d9a441').slice(1), 16); u.wetC.value.set((h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255); } u.ovOn.value = o.over ? 1 : 0; u.ov.value = o.over || null; u.fadeA.value = o.fadeA ?? 0; u.fade.value.set(...(o.fade || [0, 0, 0])); blit(mFlat, o.target ?? null); }
  const mDown = shader(`uniform sampler2D t; uniform vec2 px; varying vec2 vUv; void main() { vec3 c = texture2D(t, vUv).rgb * 4.0;
    c += 2.0 * (texture2D(t, vUv + vec2(px.x, 0.0) * 1.5).rgb + texture2D(t, vUv - vec2(px.x, 0.0) * 1.5).rgb + texture2D(t, vUv + vec2(0.0, px.y) * 1.5).rgb + texture2D(t, vUv - vec2(0.0, px.y) * 1.5).rgb);
    c += texture2D(t, vUv + px * 1.5).rgb + texture2D(t, vUv - px * 1.5).rgb + texture2D(t, vUv + vec2(px.x, -px.y) * 1.5).rgb + texture2D(t, vUv + vec2(-px.x, px.y) * 1.5).rgb; gl_FragColor = vec4(c / 16.0, 1.0); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
  // which way the edges run: the structure tensor of the picture, smoothed
  const mTen = shader(`uniform sampler2D t; uniform vec2 px; varying vec2 vUv; vec3 s(float x, float y) { return texture2D(t, vUv + vec2(x, y) * px).rgb; }
    void main() { vec3 gx = (s(1., -1.) + 2. * s(1., 0.) + s(1., 1.) - s(-1., -1.) - 2. * s(-1., 0.) - s(-1., 1.)) * 0.25, gy = (s(-1., 1.) + 2. * s(0., 1.) + s(1., 1.) - s(-1., -1.) - 2. * s(0., -1.) - s(1., -1.)) * 0.25;
      gl_FragColor = vec4(dot(gx, gx), dot(gy, gy), dot(gx, gy), 1.0); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
  const mBlur = shader(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main() { vec4 c = texture2D(t, vUv) * 0.227; c += (texture2D(t, vUv + d * 1.385) + texture2D(t, vUv - d * 1.385)) * 0.316; c += (texture2D(t, vUv + d * 3.231) + texture2D(t, vUv - d * 3.231)) * 0.0703; gl_FragColor = c; }`, { t: { value: null }, d: { value: new THREE.Vector2() } });

  const makeRef = () => {
    const T = mk(W, H), B = [2, 4, 8, 16].map((k) => mk(Math.ceil(W / k), Math.ceil(H / k))), J = mk(W >> 2, H >> 2), J2 = mk(W >> 2, H >> 2), G = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, generateMipmaps: false }), lin = mk(W, H);
    return { lin, T, B, J, J2, G };
  };
  const refs = [makeRef(), makeRef()];

  const RAMP = { r0: [0.034, 0.068, 0.070], r1: [0.125, 0.245, 0.225], r2: [0.43, 0.49, 0.37], r3: [0.88, 0.79, 0.54], r4: [1.0, 0.970, 0.87] };
  /** from linear light (ref.lin) to the reference picture, its blurred copies and the way its edges run */
  function prepare(ref, P = {}) {
    const u = mTone.uniforms; u.t.value = ref.lin.texture; u.expo.value = P.expo ?? 1.55; u.planes.value = P.planes ?? 0.6; u.unify.value = P.unify ?? 0.32; u.sat.value = P.sat ?? 1.0; u.lift.value = P.lift ?? 0.0;
    for (const k of ['r0', 'r1', 'r2', 'r3', 'r4']) u[k].value.set(...((P.ramp || RAMP)[k]));
    blit(mTone, ref.T);
    let src = ref.T; for (const b of ref.B) { mDown.uniforms.t.value = src.texture; mDown.uniforms.px.value.set(1 / src.width, 1 / src.height); blit(mDown, b); src = b; }
    mTen.uniforms.t.value = ref.B[0].texture; mTen.uniforms.px.value.set(2 / W, 2 / H); blit(mTen, ref.J);
    for (let i = 0; i < 2; i++) { mBlur.uniforms.t.value = ref.J.texture; mBlur.uniforms.d.value.set((1 + i * 0.6) / ref.J.width, 0); blit(mBlur, ref.J2); mBlur.uniforms.t.value = ref.J2.texture; mBlur.uniforms.d.value.set(0, (1 + i * 0.6) / ref.J.height); blit(mBlur, ref.J); }
  }
  /** the guide of a set, drawn once per frame with each surface's own brush direction */
  function guide(scene, cam, ref) {
    const swap = []; scene.traverseVisible((m) => { if (!m.isMesh) return; swap.push([m, m.material]); const mats = Array.isArray(m.material) ? m.material : [m.material], g = m.userData.g || {}; const gm = mats.map((q) => guideMat({ ...g, ...(q.userData?.g || {}) }, q.side, q.alphaMap || null)); m.material = Array.isArray(m.material) ? gm : gm[0]; });
    const sh = R.shadowMap.enabled; R.shadowMap.enabled = false; R.setRenderTarget(ref.G); R.setClearColor(0x7f7f00, 0); R.render(scene, cam); R.shadowMap.enabled = sh;
    for (const [m, q] of swap) m.material = q;
  }

  // ---------------------------------------------------------------- the strokes
  const brush = brushTex();
  const VS = `precision highp float; precision highp int; precision highp sampler2D;
    in vec3 position; in vec2 cell; in vec4 rnd;
    uniform vec2 res, grid, scroll; uniform float pat, gLo, sp, len, wid, thr, dLo, dHi, dMin, angN, jitC, amt, wob, edgeK;
    uniform sampler2D aRef, aFine, aClip, aJ, aG, bRef, bFine, bClip, bJ, bG; uniform float swapT, swapOn; uniform vec4 swapO;   // swapO: x, y of the letter (px), px per second, spread
    out vec2 vB; out vec3 vC; out float vA; flat out float vVar;
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float df(vec3 a, vec3 b) { vec3 d = abs(a - b); return max(max(d.r, d.g), d.b) * 0.5 + dot(d, vec3(0.17)); }
    bool B;
    vec4 tR(vec2 u) { return B ? textureLod(bRef, u, 0.0) : textureLod(aRef, u, 0.0); }
    vec4 tF(vec2 u) { return B ? textureLod(bFine, u, 0.0) : textureLod(aFine, u, 0.0); }
    vec4 tC(vec2 u) { return B ? textureLod(bClip, u, 0.0) : textureLod(aClip, u, 0.0); }
    vec4 tJ(vec2 u) { return B ? textureLod(bJ, u, 0.0) : textureLod(aJ, u, 0.0); }
    vec4 tG(vec2 u) { return B ? textureLod(bG, u, 0.0) : textureLod(aG, u, 0.0); }
    void main() {
      vec2 span = grid * sp, home = (cell + 0.5 + (rnd.xy - 0.5) * 0.95) * sp, p = mod(home + scroll, span) - 0.5 * (span - res), uv = p / res;
      B = false; float fresh = 1.0;
      if (swapOn > 0.5) { float dl = length((p - swapO.xy) * vec2(1.0, 0.82)) / swapO.z + (hash(home * 0.37) - 0.35) * swapO.w; B = swapT > dl; fresh = B ? clamp((swapT - dl) / 0.10, 0.0, 1.0) : 1.0; }
      vec4 g = tG(uv); vec2 gd = g.rg * 2.0 - 1.0; if (dot(gd, gd) < 0.05) gd = vec2(1.0, 0.0);
      float w = (vn(p * 0.0052 + 7.0) + vn(p * 0.013 + 31.0) * 0.6 - 0.8) * wob; w += (hash(floor((p + 70.0 * vec2(vn(p * 0.011), vn(p * 0.011 + 9.0))) / 132.0) + 3.7) - 0.5) * pat * mix(1.0, 0.22, smoothstep(0.80, 0.98, gd.x)); gd = mat2(cos(w), sin(w), -sin(w), cos(w)) * normalize(gd);
      vec3 J = tJ(uv).rgb; vec2 jd = vec2(J.x - J.y, 2.0 * J.z); float mg = length(jd), k = smoothstep(0.010, 0.045, sqrt(mg)) * edgeK;
      vec2 d2 = mix(gd, -jd / max(mg, 1e-7), k); float th = 0.5 * atan(d2.y, d2.x) + (rnd.z - 0.5) * angN * (1.0 - 0.75 * k);
      if (rnd.w > 0.5) th += 3.14159265;
      vec2 dir = vec2(cos(th), sin(th)), nr = vec2(-dir.y, dir.x);
      vec3 c0 = tR(uv).rgb, cf = tF(uv).rgb;
      float need = max(df(cf, c0), sqrt(max(J.x + J.y, 0.0)) * 0.55), a = mix(dMin, 1.0, smoothstep(dLo, dHi, need)); a = max(a, smoothstep(gLo, gLo + 0.2, g.b) * 0.92); a *= amt;
      vec3 cc = mix(c0, cf, 0.65);
      float la = 1.0, lb = 1.0, ws = 1.0;
      for (int i = 1; i <= 4; i++) { float s = float(i) * 0.25;
        la = min(la, mix(1.0, max(0.12, s - 0.25), smoothstep(thr * 0.6, thr * 1.4, df(tC((p + dir * s * len * 0.5) / res).rgb, cc))));
        lb = min(lb, mix(1.0, max(0.12, s - 0.25), smoothstep(thr * 0.6, thr * 1.4, df(tC((p - dir * s * len * 0.5) / res).rgb, cc)))); }
      float e1 = df(tC((p + nr * wid * 0.42) / res).rgb, cc), e2 = df(tC((p - nr * wid * 0.42) / res).rgb, cc);
      ws = mix(1.0, 0.42, smoothstep(thr * 0.6, thr * 1.4, max(e1, e2)));
      float sz = 0.8 + 0.45 * fract(rnd.w * 7.31); la *= sz; lb *= sz;
      float x = position.x, along = mix(-lb, la, x) * 0.5 * len, bend = (fract(rnd.z * 9.7) - 0.5) * 0.10 * len * (1.0 - k) * (4.0 * (x - 0.5) * (x - 0.5) - 0.5) * min(la, lb);
      vec2 q = p + dir * along + nr * (position.y * wid * ws * (0.85 + 0.4 * fract(rnd.x * 5.3)) + bend);
      if (swapOn > 0.5 && B) q = mix(p - dir * lb * 0.5 * len, q, 0.25 + 0.75 * fresh);
      gl_Position = vec4(q / res * 2.0 - 1.0, 0.0, 1.0); if (a < 0.02) gl_Position = vec4(3.0, 3.0, 0.0, 1.0);
      float l = dot(cc, vec3(0.3, 0.59, 0.11)); vec3 jj = (vec3(hash(home + 3.1), hash(home + 17.7), hash(home + 41.3)) - 0.5) * 2.0;
      vC = clamp(cc + (jj.x * 0.85 + jj * 0.20) * jitC * (0.10 + 0.95 * pow(l, 0.8)), 0.0, 1.0); vA = a; vB = vec2(x, position.y + 0.5); vVar = floor(rnd.y * 7.999);
    }`;
  const FS = `precision highp float; precision highp sampler2D; in vec2 vB; in vec3 vC; in float vA; flat in float vVar; uniform sampler2D brush; uniform float streak, cover;
    layout(location = 0) out vec4 oC; layout(location = 1) out vec4 oH;
    void main() { vec4 b = texture(brush, vec2(vB.x, (vVar + 0.02 + vB.y * 0.96) / 8.0)); float a = b.g * vA * cover; if (a < 0.012) discard;
      float l = dot(vC, vec3(0.3, 0.59, 0.11)); vec3 c = vC + (b.r - 0.5) * streak * (0.02 + 0.72 * pow(l, 0.8)) * mix(vec3(1.0), vC / max(l, 0.05), 0.5);
      oC = vec4(c, a); oH = vec4(vec3(b.b), a); }`;
  const mkLayer = (seed, o) => {
    const nx = Math.ceil(W / o.sp) + Math.ceil((o.len * 1.6) / o.sp), ny = Math.ceil(H / o.sp) + Math.ceil((o.len * 1.6) / o.sp), n = nx * ny, r = rnd(seed);
    const g = new THREE.InstancedBufferGeometry(), SEG = 3, pos = [], idx = [];
    for (let i = 0; i <= SEG; i++) pos.push(i / SEG, -0.5, 0, i / SEG, 0.5, 0); for (let i = 0; i < SEG; i++) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const ord = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    const cell = new Float32Array(n * 2), rn = new Float32Array(n * 4); ord.forEach((c, i) => { cell[i * 2] = c % nx; cell[i * 2 + 1] = Math.floor(c / nx); for (let j = 0; j < 4; j++) rn[i * 4 + j] = r(); });
    g.setAttribute('cell', new THREE.InstancedBufferAttribute(cell, 2)); g.setAttribute('rnd', new THREE.InstancedBufferAttribute(rn, 4)); g.instanceCount = n;
    const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: FS, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { res: { value: new THREE.Vector2(W, H) }, grid: { value: new THREE.Vector2(nx, ny) }, scroll: { value: new THREE.Vector2() }, brush: { value: brush }, swapO: { value: new THREE.Vector4(0, 0, 2000, 0.1) },
        ...U({ aRef: null, aFine: null, aClip: null, aJ: null, aG: null, bRef: null, bFine: null, bClip: null, bJ: null, bG: null, swapT: 0, swapOn: 0, amt: 1, cover: o.cover ?? 0.96, streak: o.streak ?? 0.2, gLo: o.gLo ?? 9, pat: o.pat ?? 0, sp: o.sp, len: o.len, wid: o.wid, thr: o.thr, dLo: o.dLo, dHi: o.dHi, dMin: o.dMin, angN: o.angN, jitC: o.jitC, wob: o.wob, edgeK: o.edgeK ?? 1 }) } });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; const sc = new THREE.Scene(); sc.add(mesh); return { sc, m, o, n };
  };
  const cam0 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const LAY = [
    mkLayer(11, { sp: 23, len: 150, wid: 40, thr: 0.075, dLo: 0, dHi: 0, dMin: 1, angN: 0.75, jitC: 0.050, wob: 0.9, pat: 2.3, streak: 0.26, ref: 2, fine: 2, clip: 1 }),
    mkLayer(12, { sp: 13.5, len: 78, wid: 20, thr: 0.060, dLo: 0.006, dHi: 0.030, dMin: 0.42, angN: 0.7, jitC: 0.040, wob: 0.8, pat: 1.7, streak: 0.22, gLo: 0.1, ref: 1, fine: 1, clip: 1 }),
    mkLayer(13, { sp: 7.2, len: 34, wid: 9, thr: 0.050, dLo: 0.014, dHi: 0.050, dMin: 0.0, angN: 0.5, jitC: 0.028, wob: 0.6, streak: 0.17, gLo: 0.3, ref: 0, fine: 0, clip: 0 }),
    mkLayer(14, { sp: 4.0, len: 15, wid: 4.6, thr: 0.045, dLo: 0.040, dHi: 0.100, dMin: 0.0, angN: 0.3, jitC: 0.014, wob: 0.4, streak: 0.08, gLo: 0.72, ref: -1, fine: -1, clip: -1 }),
  ];
  const P0 = new THREE.WebGLRenderTarget(W, H, { count: 2, type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
  const mUnder = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: 'precision highp float; in vec3 position; in vec2 uv; out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'precision highp float; uniform sampler2D t; in vec2 vUv; layout(location = 0) out vec4 a; layout(location = 1) out vec4 b; void main() { a = vec4(texture(t, vUv).rgb, 1.0); b = vec4(0.3); }', uniforms: { t: { value: null } } });
  // the finished surface: the light rakes over the ridges of the paint, a trace of canvas, and the signs' own crisp edges
  const mOut = shader(`uniform sampler2D c, h, ta, ga, tb, gb; uniform vec2 px; uniform float edge, relief, weave, sharpK, swapOn, swapT, gain, fadeA; uniform vec3 fade; uniform vec4 swapO; varying vec2 vUv;
    float H(vec2 o) { return texture2D(h, vUv + o * px).r; }
    void main() { vec3 col = texture2D(c, vUv).rgb; vec2 q = gl_FragCoord.xy;
      float e = (H(vec2(-1.2, 1.2)) - H(vec2(1.2, -1.2))) + 0.5 * (H(vec2(-2.4, 2.4)) - H(vec2(2.4, -2.4)));
      float sel = 0.0; if (swapOn > 0.5) { float dl = length((q - swapO.xy) * vec2(1.0, 0.82)) / swapO.z; sel = smoothstep(dl, dl + 0.12, swapT); }
      vec4 g = mix(texture2D(ga, vUv), texture2D(gb, vUv), sel); vec3 t = mix(texture2D(ta, vUv).rgb, texture2D(tb, vUv).rgb, sel);
      vec3 gx = texture2D(ta, vUv + vec2(1.4, 0.0) * px).rgb - texture2D(ta, vUv - vec2(1.4, 0.0) * px).rgb, gy = texture2D(ta, vUv + vec2(0.0, 1.4) * px).rgb - texture2D(ta, vUv - vec2(0.0, 1.4) * px).rgb;
      vec3 gX = texture2D(ta, vUv + vec2(3.0, 0.0) * px).rgb - texture2D(ta, vUv - vec2(3.0, 0.0) * px).rgb, gY = texture2D(ta, vUv + vec2(0.0, 3.0) * px).rgb - texture2D(ta, vUv - vec2(0.0, 3.0) * px).rgb;
      float eg = max(length(gx) + length(gy), 0.8 * (length(gX) + length(gY))); col = mix(col, t, edge * smoothstep(0.07, 0.24, eg) * (1.0 - sel * step(0.01, 1.0 - sel)));
      float ks = g.a * sharpK, in1 = 1.0 - smoothstep(0.02, 0.10, length(t - col)); col = mix(col, mix(t, col, mix(0.10, 0.62, in1)), ks);
      float l = dot(col, vec3(0.3, 0.59, 0.11)); col *= 1.0 - relief * e * (0.40 + 0.75 * smoothstep(0.02, 0.9, l)); col -= relief * e * 0.010;
      float wv = (sin(q.x * 1.5708 + sin(q.y * 0.21) * 0.5) * sin(q.y * 1.5708 + sin(q.x * 0.17) * 0.5)); col *= 1.0 + wv * weave;
      col = mix(col * gain, fade, fadeA); gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0); }`,
    { px: { value: new THREE.Vector2(1 / W, 1 / H) }, swapO: { value: new THREE.Vector4() }, fade: { value: new THREE.Vector3() }, ...U({ c: null, h: null, ta: null, ga: null, tb: null, gb: null, relief: 0.16, edge: 0.85, weave: 0.0, sharpK: 1, swapOn: 0, swapT: 0, gain: 1, fadeA: 0 }) });

  /** paint the picture. o: { scroll: [x, y] px, swap: { t: seconds since it began, x, y: px from the top left, speed, spread } | null, relief, weave, target, layers } */
  function paint(a, b, o = {}) {
    const sw = o.swap, pick = (ref, i) => (i < 0 ? ref.T : ref.B[i]).texture; b = b || a;
    mUnder.uniforms.t.value = (sw && sw.t > 0.35 ? b : a).B[2].texture; blit(mUnder, P0);
    R.autoClear = false;
    LAY.forEach((L, i) => {
      if (o.layers != null && i >= o.layers) return; const u = L.m.uniforms, q = L.o;
      u.aRef.value = pick(a, q.ref); u.aFine.value = pick(a, q.fine); u.aClip.value = pick(a, q.clip); u.aJ.value = a.J.texture; u.aG.value = a.G.texture;
      u.bRef.value = pick(b, q.ref); u.bFine.value = pick(b, q.fine); u.bClip.value = pick(b, q.clip); u.bJ.value = b.J.texture; u.bG.value = b.G.texture;
      u.scroll.value.set(...(o.scroll || [0, 0])); u.swapOn.value = sw ? 1 : 0; if (sw) { u.swapT.value = sw.t; u.swapO.value.set(sw.x, H - sw.y, sw.speed ?? 2600, sw.spread ?? 0.16); }
      R.setRenderTarget(P0); R.render(L.sc, cam0);
    });
    R.autoClear = true;
    const u = mOut.uniforms; u.c.value = P0.textures[0]; u.h.value = P0.textures[1]; u.ta.value = a.T.texture; u.ga.value = a.G.texture; u.tb.value = b.T.texture; u.gb.value = b.G.texture;
    u.relief.value = o.relief ?? 0.16; u.weave.value = o.weave ?? 0.0; u.edge.value = o.edge ?? 0.85; u.sharpK.value = o.sharp ?? 1; u.swapOn.value = sw ? 1 : 0; if (sw) { u.swapT.value = sw.t; u.swapO.value.set(sw.x, H - sw.y, sw.speed ?? 2600, sw.spread ?? 0.16); }
    u.gain.value = o.gain ?? 1; u.fadeA.value = o.fadeA ?? 0; u.fade.value.set(...(o.fade || [0, 0, 0])); blit(mOut, o.target ?? null);
  }
  const mCopy = shader('uniform sampler2D t; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.0); }', { t: { value: null } });
  const show = (tex) => { mCopy.uniforms.t.value = tex; blit(mCopy, null); };
  return { refs, prepare, guide, paint, flat, show, LAY };
}
