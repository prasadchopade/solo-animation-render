// The look: real shapes, hard light, and only three tones on anything. One key light from above throws hard shadows; a second
// can stand in the doorway. Drawn ink (eyes, brows, seams) is laid on by a texture; a last pass draws the contours.
import * as THREE from 'three';

export const HEX = (h) => { const c = new THREE.Color(); c.setStyle(h, THREE.LinearSRGBColorSpace); return c; };   // colours are used as painted: no conversion
const V3 = (a) => new THREE.Vector3(...a);

export class Noir {
  constructor(o) {
    const { W, H } = o; this.W = W; this.H = H; this.SS = o.ss ?? 2; this.SM = o.sm ?? 4096;
    const r = this.r = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(W, H, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.setOpaqueSort((a, b) => a.renderOrder - b.renderOrder || a.z - b.z || a.id - b.id);
    const depthTarget = () => { const t = new THREE.WebGLRenderTarget(this.SM, this.SM, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
      t.depthTexture = new THREE.DepthTexture(this.SM, this.SM, THREE.UnsignedIntType); t.depthTexture.compareFunction = THREE.LessEqualCompare;
      t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.LinearFilter; return t; };
    this.shadowA = depthTarget(); this.shadowB = depthTarget();
    for (const t of [this.shadowA, this.shadowB]) { r.setRenderTarget(t); r.clear(true, true, true); }   // both exist before anything samples them
    r.setRenderTarget(null);
    this.main = new THREE.WebGLRenderTarget(W * this.SS, H * this.SS, { count: 2, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
    this.main.textures[1].type = THREE.HalfFloatType; this.main.textures[1].minFilter = this.main.textures[1].magFilter = THREE.NearestFilter;
    const U = this.U = {
      uLA: { value: new THREE.Vector3(0, 260, 0) }, uMA: { value: new THREE.Matrix4() }, uSA: { value: this.shadowA.depthTexture }, uAon: { value: 1 },
      uLB: { value: new THREE.Vector3() }, uMB: { value: new THREE.Matrix4() }, uSB: { value: this.shadowB.depthTexture }, uBon: { value: 0 },
      uDirA: { value: 0 }, uDirB: { value: 0 },                      // 1: a parallel light, uLA is a direction
      uFill: { value: new THREE.Vector3(-0.75, 0.1, 0.65).normalize() }, uRimD: { value: new THREE.Vector3(0.9, -0.2, -0.3).normalize() }, uCam: { value: new THREE.Vector3() },
      uGlow: { value: new THREE.Vector4(0, 0, 0, 0) }, uRing: { value: 0 }, uTexel: { value: 1 / this.SM }, uSoft: { value: 5 }, uLift: { value: 0 },
    };
    this.depthMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
    this.camA = new THREE.PerspectiveCamera(125, 1, 5, 700); this.camB = new THREE.PerspectiveCamera(60, 1, 20, 1600);
    this.orthoA = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000); this.orthoB = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000);
    // the last pass: contours, a breath of tooth, the picture's shiver, the lettering
    this.P = { tC: { value: this.main.textures[0] }, tG: { value: this.main.textures[1] }, tText: { value: null }, uText: { value: 0 }, uRes: { value: new THREE.Vector2(W * this.SS, H * this.SS) },
      uInk: { value: HEX('#07090c') }, uEnc: { value: new THREE.Matrix3() }, uLine: { value: 1 }, uWhip: { value: new THREE.Vector3(0, 1, 1) }, uShiver: { value: 0 }, uGhost: { value: 0 }, uFade: { value: 0 }, uLidT: { value: 0 }, uLidB: { value: 0 }, uGrain: { value: 0.012 }, uSeed: { value: 0 }, uVig: { value: 0.0 } };
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.P, depthTest: false, depthWrite: false, vertexShader: 'out vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: POST }));
    this.postScene = new THREE.Scene(); this.postScene.add(quad); this.postCam = new THREE.Camera(); quad.frustumCulled = false;
  }
  // o: lit, mid, dark, rim (hex) · t1, t2 the two thresholds · cast 0..1 how dark a thrown shadow is (0 = dark, 1 = mid) · map: ink texture, box: [x0, y0, x1, y1] in the part's own cm
  mat(o = {}) {
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: o.side ?? THREE.DoubleSide, vertexShader: VERT, fragmentShader: FRAG,
      defines: { ...(o.map ? { MAP: 1 } : {}), ...(o.hair ? { HAIR: 1 } : {}), ...(o.steel ? { STEEL: 1 } : {}), ...(o.skin ? { SKIN: 1 } : {}), ...(o.emit ? { EMIT: 1 } : {}), ...(o.cav ? { CAV: 1 } : {}) },
      uniforms: { ...this.U, uLit: { value: HEX(o.lit ?? '#eef2f4') }, uMid: { value: HEX(o.mid ?? '#8a97a2') }, uDark: { value: HEX(o.dark ?? '#0c1014') }, uRimC: { value: HEX(o.rim ?? o.dark ?? '#0c1014') },
        uT: { value: new THREE.Vector2(o.t1 ?? 0.3, o.t2 ?? 0.42) }, uCast: { value: o.cast ?? 0 }, uHi: { value: 0 }, uId: { value: o.id ?? 1 }, uRough: { value: o.rough ?? 0.008 }, uFreq: { value: o.freq ?? 1.2 },
        uMap: { value: o.map ?? null }, uJaw: { value: 0 }, uFloor: { value: o.floor ?? 0 }, uDoor: { value: o.door ?? 0 }, uBox: { value: new THREE.Vector4(...(o.box ?? [-8, -13, 8, 9])) }, uZ: { value: o.zmin ?? -100 }, uLine: { value: o.line ?? 1 }, uCav: { value: new THREE.Vector2(...(Array.isArray(o.cav) ? o.cav : [0.55, 0.72])) } } });
    m.userData.noir = o; return m;
  }
  aim(cam, pos, target, o) { cam.position.set(...pos); cam.up.set(0, Math.abs(pos[0] - target[0]) + Math.abs(pos[2] - target[2]) < 1e-3 ? 0 : 1, Math.abs(pos[0] - target[0]) + Math.abs(pos[2] - target[2]) < 1e-3 ? 1 : 0); cam.lookAt(...target); Object.assign(cam, o); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
  shadow(scene, cam, target, M) {
    const r = this.r, hidden = []; scene.traverse((q) => { if (q.isMesh && q.userData.noShadow && q.visible) { q.visible = false; hidden.push(q); } });
    r.setRenderTarget(target); r.setViewport(0, 0, this.SM, this.SM); r.clear(true, true, true); scene.overrideMaterial = this.depthMat; r.render(scene, cam); scene.overrideMaterial = null; for (const q of hidden) q.visible = true;
    M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); M.premultiply(new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1));
  }
  // s: { scene, camera, a: { pos, at, fov } or { dir, at, size }, b: same or null, bg }
  render(s) {
    this.U.uSoft.value = s.soft ?? 5;
    this.U.uFill.value.set(...(s.fill ?? [-0.75, 0.1, 0.65])).normalize(); this.U.uRimD.value.set(...(s.rim ?? [0.9, -0.2, -0.3])).normalize();
    const { r, U } = this, set = (l, p, o, on, L, dir, tgt, M) => {
      U[on].value = l ? l.k ?? 1 : 0; if (!l) return;
      if (l.pos) { this.aim(p, l.pos, l.at, { fov: l.fov ?? 125, near: l.near ?? 5, far: l.far ?? 900 }); U[L].value.set(...l.pos); U[dir].value = 0; this.shadow(s.scene, p, tgt, M); }
      else { const d = V3(l.dir).normalize(), c = V3(l.at), q = c.clone().addScaledVector(d, l.dist ?? 900), z = l.size; Object.assign(o, { left: -z, right: z, top: z, bottom: -z }); this.aim(o, q.toArray(), l.at, { near: 1, far: (l.dist ?? 900) * 2 }); U[L].value.copy(d); U[dir].value = 1; this.shadow(s.scene, o, tgt, M); }
    };
    s.scene.updateMatrixWorld(true);
    set(s.a, this.camA, this.orthoA, 'uAon', 'uLA', 'uDirA', this.shadowA, U.uMA.value);
    set(s.b, this.camB, this.orthoB, 'uBon', 'uLB', 'uDirB', this.shadowB, U.uMB.value);
    s.camera.updateMatrixWorld(true); U.uCam.value.setFromMatrixPosition(s.camera.matrixWorld);
    r.setRenderTarget(this.main); r.setViewport(0, 0, this.W * this.SS, this.H * this.SS); r.setClearColor(HEX(s.bg ?? '#0a0d10'), 1); r.clear(true, true, true);
    const gone = []; for (const q of s.ghosts || []) if (q.visible) { q.visible = false; gone.push(q); }                 // the sculpted people only throw the shadows: the ones you see are drawn
    r.render(s.scene, s.camera); for (const q of gone) q.visible = true;
    r.setRenderTarget(null); r.setViewport(0, 0, this.W, this.H); r.render(this.postScene, this.postCam);
  }
}

const VERT = `
in float aS; uniform float uJaw; out vec3 vN; out vec3 vP; out vec3 vO; out float vS; out float vD; out vec3 vNO;
#ifdef USE_SKINNING
#include <common>
#endif
#include <skinning_pars_vertex>
void main() {
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vO = position; vNO = normal; vS = aS;
  if (uJaw > 0.) { float j = uJaw * smoothstep(-6.8, -8.2, position.y) * smoothstep(-3., 4., position.z) * smoothstep(-13.5, -11.5, position.y + 0.); transformed.y -= j; transformed.z -= j * .3; }
  vec4 w = modelMatrix * vec4(transformed, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * objectNormal);
  vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv;
}`;

const FRAG = `
precision highp float; precision highp sampler2DShadow;
layout(location = 0) out vec4 oC; layout(location = 1) out vec4 oG;
in vec3 vN; in vec3 vP; in vec3 vO; in float vS; in float vD; in vec3 vNO;
uniform vec3 uLA, uLB, uRimD, uFill, uCam, uLit, uMid, uDark, uRimC; uniform mat4 uMA, uMB; uniform sampler2DShadow uSA, uSB; uniform float uAon, uBon, uDirA, uDirB, uTexel, uSoft, uCast, uId, uRough, uFreq, uRing, uZ, uLine;
uniform float uHi; uniform vec2 uT, uCav; uniform sampler2D uMap; uniform vec4 uBox, uGlow;
float h31(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z) * 2. - 1.; }
float sh(sampler2DShadow m, mat4 M, vec3 p, vec3 n, float ndl, float t) {
  if (ndl < t - .14) return 0.;
  vec4 q = M * vec4(p + n * (.28 + .5 * (1. - clamp(ndl, 0., 1.))), 1.); q.xyz /= q.w; if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1. || q.w < 0.) return 1.;
  float s = 0., z = q.z - .00005; vec2 e = vec2(uTexel) * uSoft;
  s += textureLod(m, vec3(q.xy, z), 0.) * .16;
  float r = textureLod(m, vec3(q.xy + vec2(0., 1.) * e, z), 0.) + textureLod(m, vec3(q.xy + vec2(.866, -.5) * e, z), 0.) + textureLod(m, vec3(q.xy + vec2(-.866, -.5) * e, z), 0.); if (s + r < 1e-4) return 0.; if (s + r > 3.1599) return 1.;
  for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; vec2 d = vec2(cos(a), sin(a)); s += textureLod(m, vec3(q.xy + d * e * .5, z), 0.) * .07; s += textureLod(m, vec3(q.xy + d.yx * e, z), 0.) * .07; }
  return s; }
float cut(float a, float v) { float w = max(fwidth(v) * .75, 1e-4); return smoothstep(a - w, a + w, v); }
#ifdef STEEL
uniform float uFloor, uDoor;
float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h31(vec3(i, 7., 3.)), h31(vec3(i + 1., 7., 3.)), f); }
vec3 steel(vec3 N, vec3 V, float lit, float mid) {
  vec3 a = abs(N), P = vP, C = uCam; float u, v, cu; bool flat_ = a.y > .5;
  if (flat_) { u = P.x; v = P.z; cu = C.x; } else if (a.x > .5) { u = P.z; v = P.y; cu = C.z; } else { u = P.x; v = P.y; cu = C.x; }
  float pw = 70., ph = flat_ ? 1e4 : (uDoor > .5 ? 1e4 : 92.), iu = floor(u / pw), iv = floor((v + 2.) / ph), h = h31(vec3(iu * 3.1, iv * 7.7, a.x * 5. + a.z * 11.));
  float r = u + (u - cu) * .5 + (flat_ ? 0. : (v - 120.) * .42);   // the bars lean, and slide as you move
  float k = .47 + (h - .5) * .2 + (flat_ ? 0. : .2 * smoothstep(20., 236., v) - .1) - (1. - lit) * .3;
  float bar = smoothstep(.0, .012, sin(r * .062 + h * 6.) - .80) + smoothstep(.0, .01, sin(r * .062 + h * 6. + .62) - .975);
  k += bar * (flat_ ? .1 : .26) * lit; float w1 = max(fwidth(k), 1e-4);
  vec3 c = mix(uDark, uMid, smoothstep(.34 - w1, .34 + w1, k)); c = mix(c, uLit, smoothstep(.64 - w1, .64 + w1, k));
  if (!flat_) { float e = fwidth(v) * .7 + .001, q = abs(fract(u / pw + .0) - .5) * pw, qv = uDoor > .5 ? 99. : abs(fract((v + 2.) / ph) - .5) * ph; q = pw * .5 - q; qv = ph * .5 - qv; float m = uDoor > .5 ? 99. : min(q, qv);
    c = mix(c, uLit, 1. - smoothstep(1.05 - e, 1.05 + e, m)); c = mix(c, vec3(.05, .065, .08), 1. - smoothstep(.42 - e, .42 + e, m)); }                                // the gaps, with a lit edge
  return c; }
#endif
void main() {
  vec3 N = normalize(vN), V = normalize(uCam - vP); if (dot(N, V) < 0. && !gl_FrontFacing) N = -N;
  float rough = uRough > 0. ? uRough * n3(vO * uFreq * 3.1) : 0., t1 = uT.x + uRing * .5 + rough, t2 = uT.y + uRing * .5 + rough;
  #ifdef HAIR
    float st = n3(vec3(vS * 9., vO.y * .05, 3.)) * .6 + n3(vec3(vS * 23., vO.y * .12, 9.)) * .4; t1 += st * .46; t2 += st * .62;
  #endif
  float lit = 0., mid = 0.;
  vec4 ink = vec4(0.);
  #ifdef MAP
    vec2 uv = (vO.xy - uBox.xy) / (uBox.zw - uBox.xy); if (vO.z > uZ && uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) ink = texture(uMap, uv);
    if (abs(vO.x) < 1.9 && vO.y < -3.4 && vO.y > -6.2) ink.r *= smoothstep(-.94, -.72, normalize(vNO).y);          // nothing painted on the underside of a nose: seen from below it would only smear
    t1 += ink.b * .9; 
  #endif
  if (uAon > 0.) { vec3 L = uDirA > .5 ? uLA : normalize(uLA - vP); float d = dot(N, L), s = cut(.5, sh(uSA, uMA, vP, N, d, t1)); lit = max(lit, cut(max(t1, uHi), d) * s * uAon); mid = max(mid, cut(t1, d) * max(uCast, uHi > 0. ? s : 0.) * uAon); }
  if (uBon > 0.) { vec3 L = uDirB > .5 ? uLB : normalize(uLB - vP); float d = dot(N, L), s = cut(.5, sh(uSB, uMB, vP, N, d, t1)); lit = max(lit, cut(t1, d) * s * uBon); mid = max(mid, cut(t1, d) * uCast * uBon); }
  mid = max(mid, cut(t2 + ink.b * .5, dot(N, uFill)));
  if (uGlow.w > 0.) { vec3 g = uGlow.xyz - vP; float l = length(g), d = dot(N, g / l) / (1. + pow(l / uGlow.w, 2.)); mid = max(mid, cut(.22, d)); lit = max(lit, cut(.46, d)); }
  #ifdef MAP
    mid = max(mid, smoothstep(.12, .2, ink.g) * (1. - smoothstep(.3, .4, ink.g)));
  #endif
  vec3 c = mix(uDark, uRimC, cut(.62, dot(N, uRimD)));
  c = mix(c, uMid, mid); c = mix(c, uLit, lit);
  #ifdef STEEL
    c = steel(N, V, lit, mid);
  #endif
  #ifdef EMIT
    c = uLit;
  #endif
  #ifdef MAP
    vec3 paper = mix(mix(uMid, uLit, .55), vec3(.97, .98, .985), max(lit, mid * .6)); c = mix(c, paper * (.55 + .45 * step(.75, ink.g) ), smoothstep(.36, .56, ink.g)); c = mix(c, vec3(.028, .035, .045), ink.r);
  #endif
  #ifdef CAV
    c = mix(c, vec3(.028, .035, .045), smoothstep(uCav.x, uCav.y, vS));
  #endif
  oC = vec4(c, 1.); oG = vec4(uId, vD, uLine, 1.);
}`;

const POST = `
precision highp float; in vec2 v; layout(location = 0) out vec4 oC; uniform sampler2D tC, tG, tText; uniform vec2 uRes; uniform vec3 uInk; uniform mat3 uEnc; uniform vec3 uWhip; uniform float uLine, uGhost, uShiver, uFade, uLidT, uLidB, uGrain, uSeed, uText, uVig;
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 one(vec2 uv) {
  vec4 g = textureLod(tG, uv, 0.); vec3 c = textureLod(tC, uv, 0.).rgb; float e = 0.;
  if (uLine > 0.) for (int k = 0; k < 12; k++) {
    float a = float(k) * .523599; vec2 dir = vec2(cos(a), sin(a));
    vec4 q = textureLod(tG, uv + dir * 2.2 / uRes, 0.);
    float lz = min(q.z, 1.), w = clamp(430. / max(q.y, 20.), 2., 10.) * uLine * lz * (1. + .62 * dot(dir, normalize(vec2(-.35, 1.))));                          // nearer things have a heavier line
    q = textureLod(tG, uv + dir * w / uRes, 0.);
    if (q.z > 0. && ((abs(q.x - g.x) > .4 && q.y < g.y - .2) || q.y < g.y - (q.z > 1.5 ? .9 : 5.))) e = 1.;
  }
  return mix(c, uInk, e);
}
void main() {
  vec2 px = 1. / uRes, uv = v; vec3 c;
  if (uGhost > .5) { vec2 d = vec2(uShiver, uShiver * .25) * px; c = (one(uv + d) + one(uv - d)) * .5; }                       // struck, like the bell: two edges where there was one
  else if (abs(uWhip.x) > .006) {                                                                                                  // a head turning fast: what it swept past while the eye was open, in streaks
    vec2 q = (uv * 2. - 1.) * uWhip.yz; float j = h21(vec2(floor(uv.y * uRes.y / 5.), 3.)); c = vec3(0.);
    for (int i = 0; i < 28; i++) { float a = uWhip.x * (float(i) + j) / 28., s = sin(a), k = cos(a); c += one(clamp(vec2(q.x * k + s, q.y) / max(k - q.x * s, .2) / uWhip.yz * .5 + .5, .002, .998)); }
    c /= 28.; }
  else c = (one(uv + px * vec2(-.5, -.5)) + one(uv + px * vec2(.5, -.5)) + one(uv + px * vec2(-.5, .5)) + one(uv + px * vec2(.5, .5))) * .25;
  if (uText > 0.) { vec4 t = texture(tText, v); c = mix(c, t.rgb / max(t.a, 1e-4), t.a * uText); }
  c += (h21(floor(v * uRes / 2.) + uSeed) - .5) * uGrain;
  c = mix(c, vec3(0.), uFade);
  oC = vec4(clamp(uEnc * c, 0., 1.), 1.);
}`;
