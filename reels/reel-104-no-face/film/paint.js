// paint.js: one sun, the light it throws around the room, and a brush. Everything in the film is drawn with these
// materials: a lit plane and a shadow plane with a firm edge between them, like a painting of a city before anyone is up.
// Then a brush pass repaints the frame in strokes: the places in broad ones, the people in small ones.
// Pure: a frame depends only on the uniforms it is given.
import * as THREE from 'three';

export { THREE };
export const lin = (hex) => new THREE.Color(hex);                       // sRGB hex → linear
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// shared by every material; a shot writes these before it draws
export const G = {
  uSunDir: { value: V3(-0.6, 0.5, 0.6).normalize() }, uSunCol: { value: V3(1, 1, 1) },
  uSunMat: { value: new THREE.Matrix4() }, uSunMap: { value: null }, uSunTex: { value: new THREE.Vector2(0.002, 0.002) }, uSunBias: { value: 0.004 }, uBlob: { value: Array.from({ length: 18 }, () => new THREE.Vector4(0, 0, 0, 0)) },
  uAmb: { value: Array.from({ length: 6 }, () => V3(0.3, 0.3, 0.3)) },
  uFillPos: { value: V3(0, 2, 0) }, uFillCol: { value: V3(0, 0, 0) }, uFillR: { value: 2.0 },
  uBake: { value: null }, uBakeOn: { value: 0 }, uBakeGain: { value: 1 }, uBakeTint: { value: V3(1, 1, 1) }, uSteps: { value: 0 }, uRes: { value: new THREE.Vector2(1080, 1920) },
  uExpo: { value: 1 }, uSat: { value: 1.08 }, uShadow: { value: V3(1, 1, 1) }, uLight: { value: V3(1, 1, 1) },
  uCam: { value: V3(0, 0, 0) }, uTime: { value: 0 },
  uCut: { value: 0.30 }, uForm: { value: new THREE.Vector4(0, 1, 0, 1) }, uShadeM: { value: V3(0.40, 0.45, 0.58) }, uLitM: { value: V3(1.20, 1.08, 0.90) }, uSunM: { value: V3(1.16, 1.10, 1.0) }, uFlatT: { value: new THREE.Vector2(0.16, 0.80) },
  uGobo: { value: new THREE.Vector4(0, 0, 0, 0) },                      // moving light through passing buildings: phase, scale, depth, axis
};

const COMMON = /* glsl */`
  uniform vec3 uSunDir, uSunCol, uFillPos, uFillCol, uShadow, uLight, uCam, uBakeTint; uniform float uSteps; uniform mat4 uSunMat; uniform sampler2D uSunMap, uBake;
  uniform vec2 uSunTex; uniform vec4 uBlob[18]; uniform vec3 uShadeM, uLitM, uSunM; uniform vec2 uFlatT; uniform float uCut; uniform float uSunBias, uFillR, uBakeOn, uBakeGain, uExpo, uSat, uTime; uniform vec3 uAmb[6]; uniform vec2 uRes; uniform vec4 uGobo;
  float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y),
               mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  // how much sun reaches a point: a soft-edged look-up in the sun's own picture of the scene
  float sunVis(vec3 wp, vec3 n){
    vec4 q = uSunMat * vec4(wp + n * uSunBias * 2.0, 1.); vec3 s = q.xyz / q.w * .5 + .5;
    if (s.x <= 0. || s.x >= 1. || s.y <= 0. || s.y >= 1.) return 1.;
    float v = 0.; for (int i = 0; i < 25; i++) { float r = sqrt((float(i) + .5) / 25.), th = float(i) * 2.39996; vec2 o = vec2(cos(th), sin(th)) * r * uSunTex;
      v += step(s.z - uSunBias, texture2D(uSunMap, s.xy + o).r); }
    return smoothstep(.10, .90, v / 25.); }
  // feet, chair legs, anybody sitting down: the floor is darker right where something rests on it
  float touch(vec3 wp){ float o = 1.; for (int i = 0; i < 18; i++) { if (uBlob[i].w <= 0.) break; vec3 d = (wp - uBlob[i].xyz) * vec3(1., 1.6, 1.); o *= 1. - .62 * exp(-dot(d, d) / (uBlob[i].w * uBlob[i].w)); } return o; }
  float gobo(vec3 wp){ if (uGobo.z <= 0.) return 1.; float x = (uGobo.w > .5 ? wp.x : wp.z) * uGobo.y + uGobo.x + wp.y * .35;
    float a = n2(vec2(x, 3.1)); return mix(1., smoothstep(.34, .42, a), uGobo.z); }
  vec3 ambient(vec3 n){ vec3 q = n * n; return q.x * (n.x > 0. ? uAmb[0] : uAmb[1]) + q.y * (n.y > 0. ? uAmb[2] : uAmb[3]) + q.z * (n.z > 0. ? uAmb[4] : uAmb[5]); }
  vec3 fill(vec3 wp, vec3 n){ vec3 d = uFillPos - wp; float l = length(d); float nd = max(dot(n, d / l) * .75 + .25, 0.); return uFillCol * nd / (1. + l * l / (uFillR * uFillR)); }
  vec3 grade(vec3 c){ c *= uExpo; c = c * (1. + c * .12) / (1. + c * .42);             // a gentle shoulder: the whites keep their colour
    float l = dot(c, vec3(.299, .587, .114)), pk = max(c.r, max(c.g, c.b)); c = mix(vec3(l), c, uSat); c = mix(c, vec3(pk) * vec3(1., .95, .80), .24 * smoothstep(.70, 1.7, pk)); c *= mix(uShadow, uLight, smoothstep(.02, .55, l));
    return pow(max(c, 0.), vec3(1. / 2.2)); }
`;

const VS = /* glsl */`
  attribute float ao; attribute float tag; attribute vec3 uvw;
  centroid varying vec3 vN, vW, vL, vU; centroid varying float vA, vT;
  void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vL = position; vU = uvw; vA = ao; vT = tag; vN = mat3(modelMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * w; }`;

const HEADV = /* glsl */`centroid varying vec3 vN, vW, vL, vU; centroid varying float vA, vT;`;
// one lit thing: base colour in, light and shadow planes out. wrap: how soft the turn of the form is
const LIGHT = /* glsl */`
  float edgeAt(float x, float v){ float w = max(fwidth(v) * .8, 1e-4); return smoothstep(x - w, x + w, v); }
  uniform vec4 uForm;
  vec3 lightIt(vec3 base, vec3 n, float ao, float edge, vec3 sss, float wob, out float litOut){
    float d = dot(n, uSunDir), vis = smoothstep(.40, .60, sunVis(vW, n)) * gobo(vW), lit = edgeAt(uFlatT.x, d) * vis, top = edgeAt(uFlatT.y, d) * vis; litOut = lit;
    vec3 sh = base * uShadeM * mix(1., uForm.w, 1. - edgeAt(0., dot(n, uForm.xyz))), c = mix(sh, base * uLitM * mix(vec3(1.), uSunM, top), lit); return mix(c, sh * .60, 1. - edgeAt(uCut, ao)); }
`;

const mats = [];
function make(fs, uniforms, o = {}) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...G, ...uniforms }, vertexShader: o.vs || VS, fragmentShader: COMMON + HEADV + LIGHT + fs, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true, vertexColors: !!o.vertexColors });
  mats.push(m); return m;
}

// ------------------------------------------------------------------ people
// cloth: a colour, optional stripes along the garment, a woven unevenness
export const cloth = (col, o = {}) => make(/* glsl */`
  uniform vec3 uCol, uStripe; uniform vec4 uSt; uniform float uRough, uEdge, uPat; uniform vec3 uTagCol, uCol2;
  void main(){ vec3 n = normalize(vN); vec3 b = uCol; b = mix(b, uTagCol, smoothstep(.4, .6, vT));
    if (uSt.x > 0.) { float a = atan(vU.z, vU.x) / 6.28318 * floor(length(vU.xz) + .5) * uSt.x + uSt.z; float s = abs(fract(a) - .5) * 2.; b = mix(b, uStripe, smoothstep(uSt.y - .10, uSt.y + .10, s) * uSt.w); }
    if (uPat > .5) { vec3 q = abs(n), g = vL; float u = q.x > max(q.y, q.z) ? g.z : g.x, v2 = q.y > max(q.x, q.z) ? g.z : g.y; float a = 0.;
      if (uPat < 1.5) { float x = smoothstep(.62, .70, abs(fract(u * 15.) - .5) * 2.), y = smoothstep(.62, .70, abs(fract(v2 * 15.) - .5) * 2.); a = (x + y) * .5; } else if (uPat < 2.5) a = smoothstep(.90, .96, abs(fract(u * 34.) - .5) * 2.) * .7; else a = step(.56, n3(vec3(g.x + g.y * .6, g.y - g.x * .6, g.z) * 210.)) * .55;
      b = mix(b, uCol2, a); }
    float w = 0.;
    float lit; vec3 c = lightIt(b, n, vA, uEdge, vec3(0.), w * .16, lit);
    gl_FragColor = vec4(grade(c), 1.); }`,
  { uCol: { value: lin(col) }, uStripe: { value: lin(o.stripe ?? col) }, uSt: { value: new THREE.Vector4(o.stripes ?? 0, o.stripeW ?? 0.6, o.stripeOff ?? 0, o.stripeA ?? 1) }, uRough: { value: o.rough ?? 0.16 }, uEdge: { value: o.edge ?? 0.16 }, uTagCol: { value: lin(o.tagCol ?? col) }, uPat: { value: o.pat ?? 0 }, uCol2: { value: lin(o.col2 ?? col) } }, o);

// skin: the same skin with or without a face. The features are painted in head space, so they stay crisp at any size
export const skin = (col, o = {}) => make(/* glsl */`
  uniform float vHead;   uniform vec3 uCol, uLip, uBrowC, uBlush, uMark; uniform vec4 uMouth, uLids, uBrow; uniform vec3 uPaint; uniform float uFace, uStub, uAge;
  float band(float x, float a, float b, float s){ return smoothstep(a - s, a + s, x) * (1. - smoothstep(b - s, b + s, x)); }
  void main(){ vec3 n = normalize(vN), b = uCol, p = vL; float dk = 0.;
    float ww = 0.; if (uFace < .5) b = mix(b, b * vec3(1.16, 1.00, .98) + vec3(.045, .028, .026), smoothstep(.4, .7, vT));
    if (uFace > .5) { float f = smoothstep(.030, .055, p.z), ax = abs(p.x);
      b = mix(b, b * uBlush, .55 * f * smoothstep(.030, .0, length((vec2(ax, p.y) - vec2(.043, -.022)) * vec2(1., 1.25))));      // cheeks
      b = mix(b, b * uBlush, .50 * f * smoothstep(.016, .002, length(vec2(p.x, p.y + .031))));                                   // nose
      if (uStub > 0.) { float j = smoothstep(-.028, -.060, p.y) * smoothstep(-.02, .02, p.z) + smoothstep(.010, .0, abs(p.y + .046)) * step(ax, .03) * f; b = mix(b, b * vec3(.62, .66, .72), clamp(j, 0., 1.) * uStub); }
      // lips
      float m = clamp(ax / uMouth.y, 0., 1.4), cy = mix(uMouth.x, uMouth.z, m * m);
      float top = cy + (.0074 + .0016 * smoothstep(.0, .22, m) - .0012 * smoothstep(.22, 0., m)) * (1. - pow(min(m, 1.), 1.7)) * uPaint.y + uMouth.w * .003;
      float bot = cy - (.0116 * uPaint.y + uMouth.w * .0125) * (1. - m * m);
      float lip = smoothstep(-.0012, .0012, top - p.y) * smoothstep(-.0016, .0016, p.y - bot) * step(m, 1.02) * smoothstep(.066, .072, p.z);
      b = mix(b, uLip, lip * uPaint.x);
      float line = smoothstep(.0013 + uMouth.w * .004, .0004, abs(p.y - (cy - .0002 - uMouth.w * .004 * (1. - m * m)))) * smoothstep(1.10, .98, m) * smoothstep(.066, .072, p.z);
      dk = max(dk, line * .72);
      // brows: short strokes along an arc
      float u = (ax - .0115) / .0385, by = .0215 + uBrow.x * .0060 + (.0062 * sin(clamp(u, 0., 1.) * 2.3) - .0035 * u * u) - uBrow.y * .0050 * (1. - u);
      float th = uBrow.z * mix(.0030, .0012, u) * smoothstep(-.06, .08, u) * smoothstep(1.06, .90, u), hair = n2(vec2(ax * 900. - p.y * 900., p.y * 120.));
      dk = max(dk, 0.); float bro = smoothstep(th * 1.25, th * .55, abs(p.y - by)) * step(.0001, th) * smoothstep(.045, .058, p.z) * (.72 + .28 * hair);
      b = mix(b, uBrowC, bro * uBrow.w);
      // lashes along the edge of the lids
      float ex = ax - .0315, nn = ex / .0142, cc = 1. - nn * nn, up = .004 + uLids.x * cc + .10 * ex, lo = .004 - uLids.y * cc + .06 * ex;
      float la = smoothstep(.0021 * uLids.z, .0007, abs(p.y - up - .0006)) * smoothstep(1.16, .92, abs(nn)), ll = smoothstep(.0011, .0003, abs(p.y - lo + .0004)) * smoothstep(1.08, .80, abs(nn));
      float inE = smoothstep(.062, .070, p.z); dk = max(dk, max(la * .90, ll * .40) * inE);
      b *= 1. - .16 * uAge * smoothstep(.0085, .002, abs(p.y + .0125 - .08 * abs(ex))) * smoothstep(.018, .006, abs(ex)) * f;     // tired eyes
    }
    else if (vHead > .5) { float f = smoothstep(.02, .035, p.z);
      if (uMark.y > 0.) { float j = edgeAt(0., -.030 - p.y + .010 * cos(p.x * 60.)) * edgeAt(-.012, p.z); b = mix(b, b * vec3(.70, .73, .80), j * uMark.y); }                     // stubble, straight across where a mouth would be
      if (uMark.x > 0.) { vec2 q = vec2(p.x + .034, p.y + .016); float cr = 0.; for (int i = 0; i < 3; i++) { float k = float(i); vec2 a = vec2(-.022 + k * .010, .020 - k * .004), d = vec2(.018 + k * .004, -.040 + k * .004); float h = clamp(dot(q - a, d) / dot(d, d), 0., 1.); vec2 g2 = q - a - d * h - vec2(.004 * sin(h * 3.1), 0.); cr = max(cr, edgeAt(-.0011 * sin(h * 3.14), -length(g2))); } b = mix(b, b * vec3(1.0, .66, .58), cr * f * uMark.x * .8); b = mix(b, b * vec3(.52, .36, .32), edgeAt(-.0019, -length(p.xy - vec2(.036, -.040))) * f); }  // the pillow's creases, and a mole
    }
    float lit; vec3 c = lightIt(b, n, vA, .13, vec3(.34, .07, .02), ww * .05, lit);
    c *= 1. - dk; gl_FragColor = vec4(grade(c), 1.); }`,
  { uCol: { value: lin(col) }, uLip: { value: lin(o.lip ?? 0xa8584c) }, uBrowC: { value: lin(o.brow ?? 0x2a1c14) }, uBlush: { value: V3(1.10, 0.80, 0.72) },
    uMouth: { value: new THREE.Vector4(-0.060, 0.024, -0.0604, 0) }, uLids: { value: new THREE.Vector4(0.0042, 0.0037, 1, 0) }, uBrow: { value: new THREE.Vector4(0, 0, o.browT ?? 1, o.browA ?? 0.92) },
    uPaint: { value: V3(o.lipA ?? 0.62, o.lipT ?? 1, 0) }, uCut: { value: o.cut ?? 0.30 }, uShadeM: { value: V3(...(o.shadeM || [0.56, 0.44, 0.44])) }, uFlatT: { value: new THREE.Vector2(o.edgeAt ?? 0.05, 0.86) }, vHead: { value: o.head ? 1 : 0 }, uForm: { value: new THREE.Vector4(...(o.form || [0, 1, 0, 1])) }, uMark: { value: V3(o.creases ?? 0, o.beard ?? 0, 0) }, uFace: { value: o.face ?? 0 }, uStub: { value: o.stubble ?? 0 }, uAge: { value: o.age ?? 0.4 } }, o);

export const eyeball = (iris, o = {}) => make(/* glsl */`
  uniform vec3 uIris, uGaze, uC, uWhite; uniform float uUp, uGlint;
  void main(){ vec3 n = normalize(vL - uC); float a = acos(clamp(dot(n, normalize(uGaze)), -1., 1.));
    vec3 b = mix(uWhite, uWhite * vec3(.83, .70, .68), smoothstep(.5, 1.1, a)); float ir = 1. - smoothstep(.50, .56, a);
    b = mix(b, uIris * (.55 + .8 * smoothstep(.10, .46, a)), ir); b = mix(b, uIris * .25, ir * smoothstep(.43, .52, a)); b = mix(b, vec3(.008), 1. - smoothstep(.20, .25, a));
    float lid = smoothstep(uUp - .0032, uUp, vL.y - uC.y);                                            // the shade of the upper lid on the ball
    float lit; vec3 c = lightIt(b, normalize(vN), 1., .4, vec3(0.), 0., lit) * (1. - .55 * lid);
    vec3 h = normalize(normalize(uCam - vW) + uSunDir + vec3(0., .35, 0.)); c += vec3(.75) * uGlint * smoothstep(.985, .995, dot(normalize(vN), h)) * (.35 + .65 * lit);
    gl_FragColor = vec4(grade(c), 1.); }`,
  { uIris: { value: lin(iris) }, uGaze: { value: V3(0, 0, 1) }, uC: { value: V3(0, 0, 0) }, uUp: { value: 0.0042 }, uWhite: { value: o.white ? lin(o.white) : V3(.60, .57, .53) }, uGlint: { value: o.glint ?? 1 } }, o);

// hair: a mass with strands running down it and one soft band of shine
export const dusk = (col, edge, o = {}) => make(/* glsl */`
  uniform vec3 uCol, uEdgeC; uniform float uAt;
  void main(){ vec3 n = normalize(vN); float d = dot(n, uSunDir), vis = smoothstep(.40, .60, sunVis(vW, n)), k = edgeAt(uAt, d) * vis; gl_FragColor = vec4(grade(mix(uCol, uEdgeC, k)), 1.); }`,
  { uCol: { value: lin(col) }, uEdgeC: { value: lin(edge) }, uAt: { value: o.at ?? 0.55 } }, o);
export const hair = (col, o = {}) => make(/* glsl */`
  uniform vec3 uCol, uShine; uniform float uStr;
  void main(){ vec3 n = normalize(vN); float a = atan(vL.x, vL.z - .02); vec3 q = vec3(a * uStr, vL.y * 7. + a * 1.5, length(vL.xz) * 12.);
    float s = n3(q) * .62 + n3(q * vec3(2.3, 1.4, 2.)) * .38; vec3 b = uCol * mix(.78, 1.25, step(.56, s));
    float lit; vec3 c = lightIt(b, normalize(n + vec3(0., (s - .5) * .5, 0.)), vA, .30, vec3(0.), (s - .5) * .35, lit);
    vec3 v = normalize(uCam - vW), h = normalize(v + uSunDir); float sh = pow(max(1. - abs(dot(h, normalize(vec3(n.x * .25, 1., n.z * .25)))), 0.), 5.);
    c = mix(c, c * 1.9 + uShine * .10, edgeAt(.42, sh * (.5 + .5 * s)) * (.15 + .85 * lit));
    gl_FragColor = vec4(grade(c), 1.); }`,
  { uCol: { value: lin(col) }, uShine: { value: lin(o.shine ?? 0x8a6a50) }, uStr: { value: o.strands ?? 26 } }, o);

// ------------------------------------------------------------------ places: vertex colours, or a pattern drawn on a canvas
export const place = (o = {}) => make(/* glsl */`
  centroid varying vec3 vC; centroid varying vec2 vUV; uniform sampler2D uTex; uniform mat3 uTexM; uniform float uTexOn, uGloss, uBrushy, uEmit, uNoSun;
  void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 b = vC; if (uTexOn > .5) { vec4 t = texture2D(uTex, (uTexM * vec3(vUV, 1.)).xy); b *= pow(t.rgb, vec3(2.2)); }
    vec3 st = abs(n.y) > .7 ? vec3(3.2, 1., 1.1) : vec3(1.4, 4.2, 1.4); float w = n3(vW * st * 1.3) * .5 + n3(vW * st * 5. + 7.) * .32 + n3(vW * st * 17. + 3.) * .18 - .5; b *= 1. + (uSteps > 0. ? step(.11, w) * .030 - step(.13, -w) * .030 : w * uBrushy * 1.5);
    if (uEmit > 0.) { gl_FragColor = vec4(grade(b * uEmit), 0.); return; }
    float d = dot(n, uSunDir), vis = uNoSun > .5 ? 0. : sunVis(vW, n) * gobo(vW), lit = smoothstep(0., .06, d) * vis;
    vec3 amb = uBakeOn > .5 ? pow(texture2D(uBake, gl_FragCoord.xy / uRes).rgb, vec3(2.2)) * uBakeGain * uBakeTint : ambient(n) * (.25 + .75 * vA) + fill(vW, n);
    amb *= touch(vW); vec3 c = b * (amb + uSunCol * lit * max(d, 0.));
    if (uGloss > 0.) { vec3 v = normalize(uCam - vW), h = normalize(v + uSunDir); float f = pow(1. - max(dot(n, v), 0.), 4.); c += uSunCol * uGloss * pow(max(dot(n, h), 0.), 60.) * lit * .8 + amb * f * uGloss * .5; }
    gl_FragColor = vec4(grade(c), 0.); }`,
  { uTex: { value: o.tex || null }, uTexM: { value: o.tex ? o.tex.matrix : new THREE.Matrix3() }, uTexOn: { value: o.tex ? 1 : 0 }, uGloss: { value: o.gloss ?? 0 }, uBrushy: { value: o.brushy ?? 0.16 }, uEmit: { value: o.emit ?? 0 }, uNoSun: { value: o.noSun ? 1 : 0 } },
  { ...o, vertexColors: true, vs: /* glsl */`attribute float ao; centroid varying vec3 vN, vW, vL, vU, vC; centroid varying vec2 vUV; centroid varying float vA, vT;
    void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vL = position; vU = vec3(0.); vC = color; vUV = uv; vA = ao; vT = 0.; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }` });

// ------------------------------------------------------------------ a mesh from sdf.js
export function solidGeo(m) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.nor, 3));
  g.setAttribute('ao', new THREE.BufferAttribute(m.ao, 1)); g.setAttribute('tag', new THREE.BufferAttribute(m.tag, 1)); g.setAttribute('uvw', new THREE.BufferAttribute(m.uvw, 3));
  g.setIndex(new THREE.BufferAttribute(m.idx, 1)); return g;
}

// ------------------------------------------------------------------ the painter: sun map, frame, brush
export class Painter {
  constructor(canvas, W, H) {
    this.W = W; this.H = H;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(W, H, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = true;
    const S = this.S = 4096;
    this.sun = new THREE.WebGLRenderTarget(S, S, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
    this.sun.depthTexture = new THREE.DepthTexture(S, S, THREE.UnsignedIntType); this.sun.depthTexture.minFilter = this.sun.depthTexture.magFilter = THREE.NearestFilter;
    G.uSunMap.value = this.sun.depthTexture;
    this.depthMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); this.sunR = this.sun.clone(); this.sunR.depthTexture = new THREE.DepthTexture(S, S, THREE.UnsignedIntType); this.sunR.depthTexture.minFilter = this.sunR.depthTexture.magFilter = THREE.NearestFilter;
    this.frame = new THREE.WebGLRenderTarget(W, H, { samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
    this.frame.texture.colorSpace = THREE.NoColorSpace; this.frame.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    this.air = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); this.air.texture.colorSpace = THREE.NoColorSpace;
    this.haze = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uSunMat: G.uSunMat, uSunMap: G.uSunMap, uSunCol: G.uSunCol, uCam: G.uCam, uTime: G.uTime, uGobo: G.uGobo, uIn: { value: this.frame.texture }, uDepth: { value: this.frame.depthTexture }, uInv: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2(W, H) }, uAmount: { value: 0 }, uTint: { value: V3(1, 1, 1) }, uLo: { value: V3(-99, -99, -99) }, uHi: { value: V3(99, 99, 99) }, uVeil: { value: V3(0, 0, 0) }, uPuff: { value: new THREE.Vector4(0, 0, 0, 0) } },
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: HAZE });
    this.sunCam = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 40);
    this.fs = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); this.fsScene = new THREE.Scene(); this.fsScene.add(this.fs); this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    G.uRes.value.set(W, H);
    this.brush = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uIn: { value: this.frame.texture }, uRes: { value: new THREE.Vector2(W, H) }, uMap: { value: null }, uMapOn: { value: 0 }, uRad: { value: 4 }, uCanvas: { value: 0.05 }, uSeed: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: BRUSH });
  }
  // aim the sun: dir points TO the sun; lo, hi: the box of the world it has to light; soft: how wide a shadow's edge is, in metres
  setSun(dir, col, lo, hi, soft = 0.012) {
    const d = V3(...dir).normalize(), k = this.sunCam, c = V3(0, 1, 2).set((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2); G.uSunDir.value.copy(d); G.uSunCol.value.set(...col);
    k.up.set(0, 1, 0); k.position.copy(c).addScaledVector(d, 20); k.lookAt(c); k.updateMatrixWorld(true); const m = k.matrixWorld.clone().invert(), b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let i = 0; i < 8; i++) { const v = V3(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]).applyMatrix4(m); [v.x, v.y, v.z].forEach((q, j) => { b[j] = Math.min(b[j], q); b[j + 3] = Math.max(b[j + 3], q); }); }
    k.left = b[0]; k.right = b[3]; k.bottom = b[1]; k.top = b[4]; k.near = Math.max(0.1, -b[5] - 6); k.far = -b[2] + 0.5; k.updateProjectionMatrix();
    G.uSunMat.value.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); G.uSunBias.value = 0.012 / (k.far - k.near); G.uSunTex.value.set(soft / (b[3] - b[0]), soft / (b[4] - b[1]));
  }
  blobs(list = []) { G.uBlob.value.forEach((v, i) => (list[i] ? v.set(...list[i]) : v.set(0, 0, 0, 0))); }
  // sheets: [{ lit, shade: canvases, z: how far away they stand (metres along the view), sun: 0 or 1, air: haze over them, tint }]
  drawn(sheets, cam) {
    const r = this.r; if (!this.card) { this.card = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, uniforms: { ...G, uLitT: { value: null }, uShT: { value: null }, uDepth: { value: this.frame.depthTexture }, uZ: { value: 1 }, uZs: { value: 1 }, uSunOn: { value: 1 }, uInvP: { value: new THREE.Matrix4() }, uCamM: { value: new THREE.Matrix4() }, uAirC: { value: new THREE.Vector4(0, 0, 0, 0) }, uTintP: { value: V3(1, 1, 1) }, uSunR: { value: this.sunR.depthTexture }, uMask: { value: null } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: CARD }); this.tex = []; }
    const u = this.card.uniforms; u.uInvP.value.copy(cam.projectionMatrixInverse); u.uCamM.value.copy(cam.matrixWorld);
    sheets.forEach((s, i) => { const T = this.tex[i] || (this.tex[i] = [0, 1].map(() => { const t = new THREE.CanvasTexture(document.createElement('canvas')); t.colorSpace = THREE.NoColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; })); [s.lit, s.shade || s.lit].forEach((c, k) => { T[k].image = c; T[k].needsUpdate = true; }); u.uLitT.value = T[0]; u.uShT.value = T[1]; u.uZ.value = s.z ?? 0; u.uZs.value = s.zs ?? s.z ?? 0; u.uSunOn.value = s.sun ?? 1; u.uAirC.value.set(...(s.air || [0, 0, 0, 0])); u.uTintP.value.set(...(s.tint || [1, 1, 1])); if (s.mask) { const m = T.mask || (T.mask = new THREE.CanvasTexture(s.mask)); m.colorSpace = THREE.NoColorSpace; m.generateMipmaps = false; m.minFilter = THREE.LinearFilter; m.image = s.mask; m.needsUpdate = true; u.uMask.value = m; u.uSunOn.value = 2; } this.fs.material = this.card; r.autoClear = false; r.render(this.fsScene, this.fsCam); r.autoClear = true; });
  }
  // o.still: the name of a room that isn't moving. It's painted once, with its light, its air and how far away everything is,
  // and kept until another name comes along; after that a frame is only the drawings laid over it, and the brush
  render(scene, cam, o = {}) {
    const r = this.r; cam.updateMatrixWorld(true); G.uCam.value.setFromMatrixPosition(cam.matrixWorld);
    if (!this.base) { this.base = new THREE.WebGLRenderTarget(this.W, this.H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); this.base.texture.colorSpace = THREE.NoColorSpace; this.copy = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uIn: { value: null } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v; uniform sampler2D uIn; void main(){ gl_FragColor = texture2D(uIn, v); }' }); }
    if (!o.still || this.kept !== o.still) { const src = this.room(scene, cam, o), b = this.brush.uniforms; b.uIn.value = src; b.uMap.value = o.map || null; b.uMapOn.value = o.map ? 1 : 0; b.uRad.value = o.rad ?? 4; b.uCanvas.value = o.canvas ?? 0.02; this.fs.material = this.brush; r.setRenderTarget(this.base); r.render(this.fsScene, this.fsCam); this.kept = o.still || null; }
    r.setRenderTarget(null); this.copy.uniforms.uIn.value = this.base.texture; this.fs.material = this.copy; r.render(this.fsScene, this.fsCam); if (o.sheets) this.drawn(o.sheets, cam);      // the brush paints the places; the people are drawn on top, as they are
  }
  room(scene, cam, o) {
    const r = this.r;
    const hidden = []; scene.traverse((m) => { if (m.isMesh && m.userData.noShadow && m.visible) { m.visible = false; hidden.push(m); } });
    const cast = [], out = []; scene.traverse((m) => { if (m.userData.castOnly) cast.push(m); if (m.userData.outside) out.push(m); }); for (const m of out) m.visible = true; scene.overrideMaterial = this.depthMat; r.setClearColor(0xffffff, 1);
    for (const m of cast) m.visible = false; r.setRenderTarget(this.sunR); r.clear(); r.render(scene, this.sunCam); for (const m of cast) m.visible = true;
    r.setRenderTarget(this.sun); r.clear(); r.render(scene, this.sunCam); scene.overrideMaterial = null; for (const m of [...cast, ...out]) m.visible = false;
    for (const m of hidden) m.visible = true;
    r.setRenderTarget(this.frame); r.setClearColor(o.bg ?? 0x000000, 0); r.clear(); r.render(scene, cam);
    if (!o.haze) return this.frame.texture;
    const h = this.haze.uniforms; h.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); h.uAmount.value = o.haze.amount ?? 0.1; h.uTint.value.set(...(o.haze.tint || [1, 1, 1])); h.uLo.value.set(...(o.haze.lo || [-99, -99, -99])); h.uHi.value.set(...(o.haze.hi || [99, 99, 99])); h.uVeil.value.set(...(o.haze.veil || [0, 0, 0])); h.uPuff.value.set(...(o.haze.puff || [0, 0, 0, 0]));
    this.fs.material = this.haze; r.setRenderTarget(this.air); r.render(this.fsScene, this.fsCam); return this.air.texture;
  }
}

// one drawn person: hidden by whatever stands in front of them, in the sun where the room lets the sun in
const CARD = /* glsl */`
  precision highp float; varying vec2 v; uniform sampler2D uLitT, uShT, uDepth, uSunR, uMask; uniform mat4 uSunMat, uInvP, uCamM; uniform float uZ, uZs, uSunOn; uniform vec4 uAirC; uniform vec3 uTintP; uniform vec2 uRes;
  void main(){ vec4 a = texture2D(uLitT, v), b = texture2D(uShT, v); if (a.a < .004) discard;
    float cov = 1.; if (uZ > 0.) { cov = 0.; for (int i = 0; i < 9; i++) { vec2 o = vec2(float(i - (i / 3) * 3) - 1., float(i / 3) - 1.) * .75 / uRes; vec4 q = uInvP * vec4((v + o) * 2. - 1., texture2D(uDepth, v + o).r * 2. - 1., 1.); cov += step(uZ, -q.z / q.w); } cov /= 9.; if (cov < .05) discard; }
    float s = 1.; if (uSunOn > 2.5) s = 1.; else if (uSunOn > 1.5) s = texture2D(uMask, v).r; else if (uSunOn > .5 && uZ > 0.) { vec4 e = uInvP * vec4(v * 2. - 1., 0., 1.); vec3 p = e.xyz / e.w; p *= uZs / -p.z; vec4 w = uSunMat * (uCamM * vec4(p, 1.)); vec3 m = w.xyz / w.w * .5 + .5; s = 0.; for (int i = 0; i < 16; i++) { float r = sqrt((float(i) + .5) / 16.) * .0016, h = float(i) * 2.39996; s += step(m.z - .0006, texture2D(uSunR, m.xy + vec2(cos(h), sin(h)) * r).r); } s = smoothstep(.38, .62, s / 16.); } else if (uSunOn < .5) s = 0.;
    vec3 c = mix(b.rgb, a.rgb, s) * uTintP; c = mix(c, uAirC.rgb, uAirC.a); gl_FragColor = vec4(c, a.a * cov); }`;

// air you can see: the sun picked up by dust (and, that morning, by something else) all the way along each line of sight
const HAZE = /* glsl */`
  precision highp float; varying vec2 v; uniform sampler2D uIn, uDepth, uSunMap; uniform mat4 uSunMat, uInv; uniform vec3 uSunCol, uCam, uTint, uLo, uHi, uVeil; uniform vec2 uRes; uniform float uAmount, uTime; uniform vec4 uPuff, uGobo;
  float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y), mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z); }
  void main(){ vec4 c = texture2D(uIn, v); float z = texture2D(uDepth, v).r; vec4 q = uInv * vec4(v * 2. - 1., z * 2. - 1., 1.); vec3 e = q.xyz / q.w, d = e - uCam; float L = min(length(d), 14.); d = normalize(d);
    float j = h31(vec3(floor(v * uRes), 3.)), s = 0.; const int N = 30;
    for (int i = 0; i < N; i++) { float t = L * (float(i) + j) / float(N); vec3 p = uCam + d * t; if (any(lessThan(p, uLo)) || any(greaterThan(p, uHi))) continue;
      vec4 w = uSunMat * vec4(p, 1.); vec3 m = w.xyz / w.w * .5 + .5; float lit = step(m.z - .0004, texture2D(uSunMap, m.xy).r);
      float den = .55 + .9 * n3(p * vec3(1.5, 2.2, 1.5) + vec3(uTime * .05, -uTime * .04, uTime * .06)); den += uPuff.w * exp(-dot(p - uPuff.xyz, p - uPuff.xyz) * 1.3) * n3(p * 5. + vec3(0., -uTime * .35, 0.)) * 3.;
      s += lit * den; }
    float a = 1. - exp(-s * L / float(N) * uAmount); vec3 g = uSunCol * uTint; g = g / (1. + max(g.r, max(g.g, g.b)) * .55);
    vec3 lit = pow(c.rgb, vec3(2.2)); lit = mix(lit, lit * .80 + g * .55, a) + uVeil * (1. - exp(-L * .10)); gl_FragColor = vec4(pow(lit, vec3(1. / 2.2)), c.a); }`;

// the brush: a Kuwahara filter with eight soft petals (it flattens a plane and keeps its edge, which is what a loaded brush
// does), over a stroke map that makes every stroke of the background one colour
const BRUSH = /* glsl */`
  precision highp float; varying vec2 v; uniform sampler2D uIn, uMap; uniform vec2 uRes; uniform float uMapOn, uRad, uCanvas, uSeed;
  float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  void main(){
    vec2 px = 1. / uRes, uv = v; vec4 here = texture2D(uIn, uv); float person = here.a; float bris = 0.;
    if (uMapOn > .5) { vec4 m = texture2D(uMap, v); vec2 off = (m.rg - .5) * 2. * 64.; uv += off * px * (1. - person); bris = (m.b - .5) * (1. - person); }
    float R = uRad; vec4 best = vec4(0.); float wsum = 0.;
    vec3 mean[8]; vec3 var[8]; float cnt[8]; for (int i = 0; i < 8; i++) { mean[i] = vec3(0.); var[i] = vec3(0.); cnt[i] = 0.; }
    for (int k = 0; k < 8; k++) { float a0 = float(k) * .7853982;
      for (int j = 0; j < 6; j++) { float r = j < 2 ? .42 * R : R * .92; float da = j < 2 ? (float(j) - .5) * .42 : (float(j - 2) - 1.5) * .26; vec2 o = vec2(cos(a0 + da), sin(a0 + da)) * r; vec3 c = texture2D(uIn, uv + o * px).rgb; mean[k] += c; var[k] += c * c; cnt[k] += 1.; }
      vec3 c0 = texture2D(uIn, uv).rgb; mean[k] += c0; var[k] += c0 * c0; cnt[k] += 1.; }
    vec3 acc = vec3(0.);
    for (int k = 0; k < 8; k++) { vec3 m = mean[k] / cnt[k]; vec3 s = abs(var[k] / cnt[k] - m * m); float sg = s.r + s.g + s.b; float w = pow(1. / (2e-4 + sg), 4.); acc += m * w; wsum += w; }
    vec3 c = acc / wsum;
    c *= 1. + bris * .16;
    vec2 q = v * uRes; float cv = n2(q * vec2(.42, .055)) * .5 + n2(q * vec2(.055, .42) + 9.) * .5 - .5; c *= 1. + cv * uCanvas;      // the weave it is painted on
    gl_FragColor = vec4(c, 1.); }`;

// ------------------------------------------------------------------ a room from geom.js, ready to draw; labels: { no12: '12' }
export function roomMeshes(room, o = {}) {
  const g = new THREE.Group();
  for (const [mat, p] of room.parts) {
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p.pos), 3)); b.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(p.nor), 3)); b.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(p.col), 3)); b.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from(p.uv), 2)); b.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(p.pos.length / 3).fill(1), 1)); b.setIndex(p.idx);
    const shade = mat.startsWith('shade'), base = shade ? mat.slice(5) : mat; const kind = mat === 'sky' ? { emit: o.sky ?? 1, brushy: 0.05 } : mat === 'glow' ? { emit: o.glow ?? 2.2, brushy: 0 } : base === 'gloss' ? { gloss: o.gloss ?? 0.35 } : base === 'tiles' ? { tex: TILES(), gloss: 0.5 } : mat.startsWith('no') || (o.tex && o.tex[mat]) ? { tex: (o.tex && o.tex[mat]) || sign(mat.slice(2)), ...(mat === 'paper' ? { brushy: 0, gloss: 0 } : {}) } : {};
    const m = new THREE.Mesh(b, place({ side: THREE.DoubleSide, brushy: 0.14, noSun: shade, ...kind })); if (mat === 'sky' || shade) m.userData.noShadow = true; if (mat === 'cast') m.userData.outside = true; m.name = mat; g.add(m);
  }
  return g;
}
export function canvasTex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
// glazed tiles, 0.15 m, each its own shade, with pale joints; the texture covers 1.2 m
let tilesT = null; const TILES = () => tilesT || (tilesT = (() => { const t = canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#e9f2e6'; g.fillRect(0, 0, w, w); let a = 7; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = 0.80 + 0.20 * r(), h = (r() - 0.5) * 14; g.fillStyle = `rgb(${255 * v + h},${255 * v},${255 * v - h})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(i * 128 + 8, j * 128 + 8, 112, 7); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 1.2, 1 / 1.2); t.updateMatrix(); return t; })());
const sign = (n) => canvasTex(264, 192, (g, w, h) => { g.fillStyle = '#f4f1e4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d2a3c'; g.lineWidth = 9; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#1d2a3c'; g.font = '700 142px Bahn, Arial Narrow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w / 2, h / 2 + 8); });
export function shotCam(c, W, H) { const k = new THREE.PerspectiveCamera(c.fov, W / H, c.near ?? 0.08, c.far ?? 40); k.position.set(...c.pos); k.lookAt(...c.look); k.updateProjectionMatrix(); k.projectionMatrix.elements[8] = c.shiftX || 0; k.projectionMatrix.elements[9] = c.shift || 0; k.projectionMatrixInverse.copy(k.projectionMatrix).invert(); return k; }

// words painted into the picture itself: a flat sheet in the scene, brushed over like everything else
export function lettering(w, h, px, paint, o = {}) {
  const t = canvasTex(Math.round(w * px), Math.round(h * px), paint), m = new THREE.ShaderMaterial({ transparent: true, depthTest: o.depth ?? false, depthWrite: false, uniforms: { t: { value: t }, uA: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform float uA; void main(){ vec4 c = texture2D(t, v); gl_FragColor = vec4(c.rgb / max(c.a, .001), c.a * uA); }', blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); g.renderOrder = 10; g.userData.noShadow = true; g.uA = m.uniforms.uA; return g;
}
