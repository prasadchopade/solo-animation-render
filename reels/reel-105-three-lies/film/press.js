// THREE LIES · the press: how every picture in this film is made.
//
//   1. SCENE   a scene is sculpted as a signed-distance field (GLSL, film/cast.js and film/sets.js) and lit by one hard lamp.
//              Raymarched once per DRAWING (on threes) into a G-buffer: how much light falls here, which way the gouge
//              runs here, what this is, how far away it is.
//   2. CARVE   the page starts as solid ink. Where light falls, a gouge cuts the ink away: broad cuts where it's bright,
//              tapering wedges where it fades. Where dark meets dark, a thin line is cut so the shape still reads.
//   3. PRINT   the ink spreads a hair, the paper's grain shows through it, and the second block prints the one colour:
//              orange, only where a lie is burning. That block moves on every frame; the black one steps on threes.
//
// Deterministic: a picture is a function of (scene, pose, light, drawing number). No state between frames except a cache
// of the last G-buffer, keyed by everything that made it.
(() => {
  const W = 1080, H = 1920;
  const INK = [0.086, 0.071, 0.063], PAPER = [0.945, 0.910, 0.835];

  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL2 is needed');
  gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');

  const VS = `#version 300 es
  in vec2 a; out vec2 uv; void main(){ uv = a*.5+.5; gl_Position = vec4(a,0.,1.); }`;
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  function compile(fs, name) {
    const mk = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(s) || '', ln = src.split('\n');
        const m = /0:(\d+)/.exec(log), n = m ? +m[1] : 0;
        console.error(`shader ${name}: ${log}\n` + ln.slice(Math.max(0, n - 4), n + 3).map((l, i) => `${Math.max(0, n - 4) + i + 1}: ${l}`).join('\n'));
        throw new Error('shader ' + name);
      }
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link ' + name + ': ' + gl.getProgramInfoLog(p));
    const loc = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i), nm = u.name.replace(/\[0\]$/, ''); loc[nm] = { l: gl.getUniformLocation(p, u.name), t: u.type, n: u.size }; }
    return { p, loc, name };
  }
  function setU(P, U) {
    for (const k in U) {
      const q = P.loc[k]; if (!q) continue; const v = U[k];
      switch (q.t) {
        case gl.FLOAT: Array.isArray(v) || v instanceof Float32Array ? gl.uniform1fv(q.l, v) : gl.uniform1f(q.l, v); break;
        case gl.FLOAT_VEC2: gl.uniform2fv(q.l, v.flat ? v.flat() : v); break;
        case gl.FLOAT_VEC3: gl.uniform3fv(q.l, v.flat ? v.flat() : v); break;
        case gl.FLOAT_VEC4: gl.uniform4fv(q.l, v.flat ? v.flat() : v); break;
        case gl.FLOAT_MAT3: gl.uniformMatrix3fv(q.l, false, v.flat ? v.flat() : v); break;
        case gl.INT: case gl.SAMPLER_2D: gl.uniform1i(q.l, v); break;
        default: throw new Error('uniform type ' + k);
      }
    }
  }
  function tex(w, h, fmt = gl.RGBA16F, filter = gl.LINEAR) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  function target(w, h, n = 1, fmt = gl.RGBA16F, filter = gl.LINEAR) {
    const f = gl.createFramebuffer(), ts = []; gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    for (let i = 0; i < n; i++) { const t = tex(w, h, fmt, filter); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); ts.push(t); }
    gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return { f, ts, w, h };
  }
  function pass(P, dst, U, T = {}) {
    gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : W, dst ? dst.h : H);
    let i = 0; for (const k in T) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[k]); if (P.loc[k]) gl.uniform1i(P.loc[k].l, i); i++; }
    setU(P, U); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    for (let k = 0; k < i; k++) { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, null); }   // let go: the next pass may write to one of these
  }

  // ------------------------------------------------------------------------------------------------- GLSL shared by all
  const COMMON = `#version 300 es
  precision highp float; precision highp int;
  float h11(float n){ n = fract(n*.1031); n *= n+33.33; n *= n+n; return fract(n); }
  float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y)*2.-1.; }
  float ns1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h11(i),h11(i+1.),f)*2.-1.; }
  `;

  // the carve: how much black ink stays (r), where the orange block prints (g), and how hot it is there (b)
  const CARVE = COMMON + `
  uniform sampler2D G0, G1, G2, OV; uniform vec2 gres; uniform float chat, chatW, rs, seed, rough, lo, hi, edgeW, rimW, hot, hasOver, time, sweep, cutA; uniform vec4 burn[4], rain, rainO;
  out vec4 o;
  const vec2 SZ = vec2(${W}.,${H}.);
  vec4 g0(vec2 p){ return texture(G0, p/SZ); }
  vec4 g1(vec2 p){ return texture(G1, p/SZ); }
  ivec2 ip(vec2 p){ return ivec2(clamp(p/SZ,0.,.9999)*gres); }
  vec4 g0n(vec2 p){ return texelFetch(G0, ip(p), 0); }
  vec4 g1n(vec2 p){ return texelFetch(G1, ip(p), 0); }
  // one field of rain: long thin cuts, slanted; a new set on every drawing
  float rainF(vec2 x, float scale, float dens, float k, float slant){
    vec2 q=vec2(x.x+x.y*slant, x.y)/scale; vec2 c=vec2(44.,250.); vec2 i=floor(q/c+vec2(0.,h11(floor(q.x/c.x)+k*7.)*7.)); vec2 f=q-(i-vec2(0.,h11(floor(q.x/c.x)+k*7.)*7.))*c;
    float r=h21(i+k*31.7+rs*17.); if(r>dens) return 0.; float cx=c.x*(.2+.6*h21(i+k*3.1+rs*5.)), y0=c.y*.12*h21(i+9.+rs), len=c.y*(.45+.42*h21(i+4.+rs*3.)); float u=(f.y-y0)/len; if(u<0.||u>1.) return 0.;
    float w=2.7*pow(sin(3.14159*u),.6); return smoothstep(w+.55,w-.25,abs(f.x-cx)); }
  vec2 knife(vec2 p, float s){ vec2 i=floor(p), f=fract(p); vec2 a=vec2(h21(i+s),h21(i+s+41.)), b=vec2(h21(i+vec2(1,0)+s),h21(i+vec2(1,0)+s+41.)), c=vec2(h21(i+vec2(0,1)+s),h21(i+vec2(0,1)+s+41.)), d=vec2(h21(i+1.+s),h21(i+1.+s+41.)); return (f.x>f.y ? a+(b-a)*f.x+(d-b)*f.y : a+(c-a)*f.y+(d-c)*f.x)*2.-1.; }
  void main(){
    vec2 x = gl_FragCoord.xy;
    // the hand: a knife line is never quite straight, and it's a new line on every drawing
    vec2 w = vec2(vn(x/46.+seed*7.1), vn(x/46.+31.7+seed*5.3))*2.1 + vec2(vn(x/11.+seed*3.7), vn(x/11.+9.1+seed*2.9))*.95 + knife(x/62.+17.3, 3.)*cutA + knife(x/27.+5.1, floor(seed*31.))*cutA*.42;
    float calm = smoothstep(-.45,.55, vn(x/210.+4.7)+.45*vn(x/83.+seed*.6)); vec2 q = x + w*rough*mix(.22,1.35,calm);
    vec4 a = g0(q), n = g0n(q), b = g1(q), m = g1n(q), L = texelFetch(G2, ip(q), 0);
    float t = a.r, on = step(.5, n.a);
    // the gouge: n.g counts cuts across the form (one per unit), n.b runs along them
    float u = n.g + .10*ns1(n.b*2.3+floor(n.g)*17.) + .42*ns1(n.g*.62+n.a*3.1) + .20*ns1(n.g*1.7+n.a), k = floor(u), f = fract(u);
    float r1 = h11(k*1.7+seed*13.+n.a*7.), r2 = ns1(n.b*1.4 + k*5.1 + seed*3.);
    float tri = 1.-abs(2.*f-1.);
    float thr = mix(hi, lo, pow(tri, .82)) + (r1-.5)*.26*(hi-lo)/.4 + r2*.07;
    if (n.g < -900.) thr = .5*(lo+hi);
    float aa = max(fwidth(t), .012)*.75 + .006;
    float white = on * smoothstep(-aa, aa, t-thr);
    // a few ridges the gouge left standing, in big cleared places; never on a face
    { float ob=floor(n.a/20.), ma=mod(n.a,20.); bool flat12=abs(ma-12.)<.5; if(chat>0.&&on>.5&&white>.5&&ma<14.5&&!(ob>.5&&ob<9.5)&&!(flat12&&ob<40.)){ float fw=fwidth(n.g); if(fw>1e-4&&fw<.35){ float rid=smoothstep(.5-1.5*fw*chatW,.5-.7*fw*chatW,abs(f-.5)), run=vn(vec2(k*2.7+floor(seed*31.)*3.1, n.b*1.15/max(1.,chatW*.85)+k*.7)), cl=vn(x/165.+7.3+n.a); white*=1.-chat*rid*smoothstep(.50,.60,run)*smoothstep(.02,.14,cl); } } }
    // the orange block: what the burning line lights up
    float ho = m.g*hot, aah = max(fwidth(b.g*hot), .012)*.75+.006; float thr2 = mix(hi, lo*.8, pow(tri,.82)) + (r1-.5)*.08 + r2*.05;
    float org = on * smoothstep(-aah, aah, b.g*hot-thr2); org *= 1.-white;
    // features (brows, lash lines, wrinkles, a seam): a ridge left standing in the light, a thin cut in the dark
    float lit = max(smoothstep(lo+.030, lo+.044, t+.02*vn(x/70.)), smoothstep(.16,.24, b.g*hot)), fe = smoothstep(.42,.58,b.a);
    white = mix(white, 1.-lit, fe); org = mix(org, 0., fe*lit);
    // edges: dark against dark gets a thin cut, light against light keeps a ridge
    float near = 0., farT = 0., wob = .62 + .95*smoothstep(-.7,.8,vn(x/64.+n.a*5.+floor(seed*31.)*.13));
    for (int i=0;i<12;i++){ float an = 6.2831853*float(i)/12.; vec2 e = q + edgeW*wob*vec2(cos(an),sin(an)); vec4 s0=g0n(e), s1=g1n(e); float dd = s1.b - m.b; float mb = mod(s0.a,20.); if (dd > .035*m.b + .02 || (abs(s0.a-n.a)>.5 && dd > -.02 && abs(mb-15.)>.5 && abs(mb-6.)>.5 && abs(mb-7.)>.5)) { near += 1.; farT += max(s0.r, s1.g*hot)*step(.5,s0.a); } }
    if (near > .5 && on > .5) {
      farT /= near; float mt = max(t, b.g*hot), mine = smoothstep(lo, hi, mt), yours = smoothstep(lo, hi, farT);
      float bothDark = (1.-mine)*(1.-yours), bothLight = mine*yours;
      float br = smoothstep(-.34, .06, vn(x/84.+seed*1.3+n.a)+.35*vn(x/19.)), cover = smoothstep(.5+1.6*max(0.,vn(x/120.+n.a*3.)), 2.6+1.6*max(0.,vn(x/120.+n.a*3.)), near);
      white = mix(white, 1., bothDark*rimW*br*cover*m.r);
      white = mix(white, 0., bothLight*cover); org = mix(org, 0., bothLight*cover);
    }
    // the lies: black lines on a wrist. Behind the front they're gone; at the front they burn
    float glow = 0.;
    if (L.r > .5) {
      int hnd = int(floor((L.r-1.)/4.)); float ix = mod(L.r-1., 4.); vec4 B = burn[hnd]; float s = B.z < 0. ? 1.-L.g : L.g; B.z = abs(B.z); float bit = floor(mod(B.w/pow(2.,ix), 2.));
      float isB = B.x-1. == ix ? 1. : 0.; float edge = s + .035*vn(x/9.+seed*5.) ;
      float gone = isB*step(edge, B.y), blk = max(bit, isB)*(1.-gone);
      white = mix(white, 0., blk); org = mix(org, 0., blk);
      float em = isB*smoothstep(.16*B.z+.0001, 0., abs(edge-B.y+.02))*step(.001,B.z); glow = em; if (em > .25) { white = 0.; org = 1.; }
    }
    // rain: in front of whatever stands behind its layer
    if (rain.x > 0.) { float z = m.b, wr = 0.; if (z > rain.z) wr = max(wr, rainF(x, 1.25, .46*rain.x, 1., rain.y)); if (z > rain.z) wr = max(wr, rainF(x+311., .90, .50*rain.x, 2., rain.y)); if (z > rain.w) wr = max(wr, rainF(x+97., .68, .46*rain.x, 3., rain.y));
      float nr = rainO.z > 0. ? smoothstep(rainO.z, rainO.z*.35, distance(x, rainO.xy)+40.*vn(x/60.+seed)) : 0.; float isO = step(.5, nr*wr*1.2);
      white = max(white, wr*(1.-isO)); org = mix(org, 0., wr*(1.-isO)); org = max(org, wr*isO); }
    // what's drawn on top: letters and smoke cut white (r), a plate of solid ink under them (g), sparks and flame in orange (b)
    if (hasOver > .5) { vec4 v = texture(OV, (x + w*rough*.8)/SZ), vs = texture(OV, x/SZ); float pl = smoothstep(.35,.65,v.g); white = mix(white, 0., pl); org = mix(org, 0., pl); float fl = smoothstep(.35,.65,vs.b); org = max(org, fl); white *= 1.-fl; float le = smoothstep(.38,.62,v.r); white = max(white, le); org *= 1.-le; }
    o = vec4(1.-max(white, org), org, glow, 1.);
  }`;

  // the print: a hair of ink spread, the paper, the grain, and the orange block under the black
  const PRINT = COMMON + `
  uniform sampler2D C; uniform float seed, grain; uniform vec3 inkC, papC, orC;
  out vec4 o;
  const vec2 SZ = vec2(${W}.,${H}.);
  void main(){
    vec2 x = gl_FragCoord.xy;
    vec3 s = texture(C, x/SZ).rgb*.28; for (int i=0;i<8;i++){ float a=6.2831853*float(i)/8.; s += texture(C, (x+1.5*vec2(cos(a),sin(a)))/SZ).rgb*.09; }
    float k = smoothstep(.30,.70,s.r), og = smoothstep(.22,.6,s.g/max(1.-s.r,.15));
    // the roller never covers quite evenly, and the paper's own grain keeps small specks dry
    float sp = h21(floor(x)+floor(seed*97.)*13.), cl = vn(x/90.+seed*2.)*.5+.5, fi = vn(x/3.1+seed*41.);
    float dry = step(1.-.0016*grain*(.35+1.3*cl), sp) + step(1.-.006*grain*cl, sp)*step(.5,fi);
    float mott = 1.-.05*vn(x/260.+3.)-.035*vn(x/37.);
    vec3 paper = papC*(1.-.018*vn(x/vec2(140.,9.))-.02*vn(x/3.3)-.015*vn(x/420.+7.));
    vec3 inkc = inkC*mott + vec3(.012)*vn(x/2.3+seed*11.);
    vec3 orange = orC*(1.-.05*vn(x/3.3+seed*7.)-.05*vn(x/60.)); orange = mix(orange, vec3(1.,.80,.42), smoothstep(.45,.95,s.b));
    vec3 base = mix(paper, orange, og);
    vec3 c = mix(base, mix(inkc, base, clamp(dry,0.,1.)*.60), k);
    o = vec4(c, 1.);
  }`;

  const P = { carve: null, print: null };
  const T = {};
  function init(q = 0.5) {
    if (T.q === q) return; T.q = q; T.gw = Math.round(W * q); T.gh = Math.round(H * q);
    T.g = target(T.gw, T.gh, 3, gl.RGBA32F, gl.LINEAR); T.s = target(Math.ceil(T.gw / 8), Math.ceil(T.gh / 8), 3, gl.RGBA32F, gl.NEAREST); T.c = target(W, H, 1, gl.RGBA8); T.over = T.over || tex(W, H, gl.RGBA8);
    P.carve = P.carve || compile(CARVE, 'carve'); P.print = P.print || compile(PRINT, 'print');
  }

  window.PRESS = { W, H, INK, PAPER, cv, gl, compile, pass, target, tex, setU, COMMON, P, T, init };
})();
