// THREE LIES · the stage: puts sculpted people and a set into one lit scene and hands it to the press.
//
//   STAGE.def(name, { heads: [F, …], hands: [F, …], bodies: [B, …], set, uni, light })   a scene's sculpture (compiled on first use)
//   STAGE.shoot(name, state, key)      raymarch it into the G-buffer (cached: the same key is never marched twice in a row)
//   STAGE.pull(g, print)               carve + print, drawn on the film's 2D canvas (every frame: the orange block moves on ones)
//
// state: { cam: { ro, ta, fov, roll }, key: { p, I, k }, rim: { p, I }, fill, hot: { p, I }, hs, heads: […headU], hands: […handU],
//          bodies: […bodyU], u: { extra uniforms } }
(() => {
  const { gl, COMMON, compile, pass, P, T, W, H, INK, PAPER } = PRESS;
  const { OPS, head, hand, headU, handU, body, bodyU } = CAST;
  const DEFS = {};
  const ORANGE = [0.957, 0.373, 0.055];

  function build(name) {
    const D = DEFS[name], nh = (D.heads || []).length, na = (D.hands || []).length, nb = (D.bodies || []).length;
    const parts = [...(D.heads || []).map((F, i) => head(i, F)), ...(D.hands || []).map((F, i) => hand(i, F)), ...(D.bodies || []).map((B, i) => body(i, B))].join('\n');
    const calls = [];
    for (let i = 0; i < nh; i++) calls.push(`gK=9.; q=head${i}(p,f); if(q.x<r.x){ r=q; gF=vec4(f.x,0.,0.,0.); gO=${i + 1}.; kq=gK; }`);
    for (let i = 0; i < na; i++) calls.push(`q=hand${i}(p,f); if(q.x<r.x){ r=q; gF=vec4(f.x,f.y>0.?f.y+${i * 4}.:0.,f.z,f.w); gO=${i + 10}.; }`);
    for (let i = 0; i < nb; i++) calls.push(`q=body${i}(p,f); if(q.x<r.x){ r=q; gF=vec4(f.x,0.,f.z,f.w); gO=${i + 20}.; }`);
    const centre = [];
    for (let i = 0; i < nh; i++) centre.push(`if(o==${i + 1}.) return h${i}[0].xyz;`);
    for (let i = 0; i < na; i++) centre.push(`if(o==${i + 10}.) return n${i}[0].xyz;`);
    for (let i = 0; i < nb; i++) centre.push(`if(o==${i + 20}.) return b${i}[0].xyz;`);
    const local = []; for (let i = 0; i < nh; i++) local.push(`if(o==${i + 1}.){ vec3 q=p-h${i}[0].xyz; return vec3(dot(h${i}[1].xyz,q),dot(h${i}[2].xyz,q),dot(h${i}[3].xyz,q)); }`);
    for (let i = 0; i < nb; i++) local.push(`if(o==${i + 20}.){ vec3 q=p-b${i}[0].xyz; return vec3(dot(b${i}[1].xyz,q),dot(b${i}[2].xyz,q),dot(b${i}[3].xyz,q)); }`);
    const fs = COMMON + OPS + parts + `
    uniform vec3 ro, ta, keyP, rimP, hotP; uniform float hotFace, fov, roll, pxW, keyI, keyK, rimI, fill, hotI, hotF, hs, far, amb, pre, facet, wet, wetWho, flatSkin, cutout, handFill, inkWho, hotCloth; uniform sampler2D ST; in vec2 uv;
    layout(location=0) out vec4 G0; layout(location=1) out vec4 G1; layout(location=2) out vec4 G2;
    vec4 gF; float gO;
    ${D.uni || ''}
    ${D.set || 'vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); return vec2(1e3,0.); }'}
    vec2 map(vec3 p){ vec2 r=vec2(1e3,0.), q; vec4 f; float kq=9.; gF=vec4(0.); gO=0.;
      q=setMap(p,f); if(q.x<r.x){ r=q; gF=f; gO=40.; }
      ${calls.join('\n      ')}
      gK=kq; return r; }
    vec3 localOf(float o, vec3 p){ ${local.join(' ')} return p; }
    vec3 centreOf(float o){ ${centre.join(' ')} return vec3(0.); }
    vec3 nor(vec3 p, float e){ vec3 n=vec3(0.); for(int i=0;i<4;i++){ vec3 k=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=k*map(p+e*k).x; } return normalize(n); }
    float shadow(vec3 o, vec3 d, float md, float k){ float r=1., t=${(D.sMin || .02).toFixed(3)}*2.; for(int i=0;i<${D.shadowSteps || 44};i++){ float h=map(o+d*t).x; r=min(r,k*h/t); t+=clamp(h,${(D.sMin || .02).toFixed(3)},${(D.sMax || .6).toFixed(3)}); if(r<.005||t>md) break; } return clamp(r,0.,1.); }
    float ao(vec3 p, vec3 n){ float a=0., w=1.; for(int i=1;i<4;i++){ float d=.09*float(i); a+=w*(d-map(p+n*d).x); w*=.6; } return clamp(1.-2.2*a,0.,1.); }
    // how much of the lamp each material gives back
    vec3 chisel(vec3 n, float k, float a){ vec3 c=normalize(n+1e-4)*k, i=floor(c), best=n; float d=1e9;
      for(int z=0;z<2;z++) for(int y=0;y<2;y++) for(int x=0;x<2;x++){ vec3 g=i+vec3(x,y,z); vec3 o=g+.5*(vec3(h21(g.xy+g.z*7.1),h21(g.yz+g.x*3.7+11.),h21(g.zx+g.y*5.3+23.))-.5); vec3 m=normalize(o+1e-4); float e=distance(m*k,c); if(e<d){ d=e; best=m; } } return normalize(mix(n,best,a)); }
    float alb(float m){ return m==1.?1.: m==2.?1.12: m==3.?.140: m==4.?.185: m==5.?1.3: m==6.?0.: m==7.?.16: m==8.?.34: m==9.?.9: m==10.?.46: m==11.?.92: m==12.?1.2: m==13.?.30: m==14.?.30: m==15.?0.: m==16.?.02: m==17.?.12: m==18.?.10: m==19.?.86: .8; }
    ${D.light || 'float gobo(vec3 p){ return 1.; }'}
    void main(){
      vec2 q=(uv-.5)*vec2(1.,${(H / W).toFixed(6)})*2.; float cr=cos(roll), sr=sin(roll); q=vec2(cr*q.x-sr*q.y, sr*q.x+cr*q.y);
      vec3 w=normalize(ta-ro), u=normalize(cross(w,vec3(0,1,0))), v=cross(u,w); vec3 rd=normalize(q.x*u*fov+q.y*v*fov+w);
      float t=${(D.near || .5).toFixed(3)}; vec2 r=vec2(0.); bool hit=false;
      if(pre>.5){ float cr=pre*pxW*.75; for(int i=0;i<70;i++){ float d=map(ro+rd*t).x-cr*t; if(d<.004*t) break; t+=d; if(t>far) break; } G0=vec4(t); G1=vec4(0.); G2=vec4(0.); return; }
      { ivec2 sz=textureSize(ST,0), c=ivec2(uv*vec2(sz)); float m=1e9; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) m=min(m, texelFetch(ST, clamp(c+ivec2(x,y), ivec2(0), sz-1), 0).r); t=max(t, m*.985-.05); }
      for(int i=0;i<${D.steps || 110};i++){ r=map(ro+rd*t); if(r.x<max(.0006,.55*pxW*t)){ hit=true; break; } t+=r.x; if(t>far) break; }
      if(!hit&&t<far&&r.x<.004*t) hit=true;          // ran out of steps right beside something: that's it
      if(!hit){ G0=vec4(0.,-1000.,0.,0.); G1=vec4(0.,0.,99.,0.); G2=vec4(0.); return; }
      vec3 p=ro+rd*t; gPx=pxW*t; gQ=1.; gK=9.; vec2 rr=map(p); float kB=gK; gQ=0.; vec4 ft=gF; float ob=gO, m=rr.y; vec3 n=nor(p, max(.0022, 1.3*pxW*t));
      vec3 ng=n, nb=n; if(facet>0.&&m!=5.&&m!=6.&&ob<40.) { nb=chisel(n, m==1.?2.6:m==10.||m==4.?2.2:1.9, 1.); n=chisel(n, m==1.?2.6:m==10.||m==4.?2.2:1.9, facet*(m==1.?.80:.62)); }
      vec3 L=keyP-p; float ld=length(L); vec3 l=L/ld; float nl=dot(n,l);
      bool fl=m==12.||m==6.||m==15.||(m==1.&&ob<20.&&ob>0.);          // drawn or flat: no shadow falls on these, so none is worked out
      float sh=cutout>.2&&m==13.?1.:!fl&&nl>0.&&dot(ng,l)>-.12? shadow(p+ng*(.006+.0012*t),l,ld,keyK):0.;
      float a=alb(m), tone=a*keyI*max(nl,0.)*sh*gobo(p);
      vec3 rl=normalize(rimP-p); float fr=pow(1.-max(dot(n,-rd),0.),2.6); tone+=a*rimI*fr*max(dot(n,rl),0.);
      tone+=a*fill*(.55+.45*n.y)*ao(p,n)+a*amb*max(dot(n,-rd),0.);
      if(m==18.||(wet>0.&&t<62.&&(m==3.||m==4.)&&(wetWho<0.||ob==1.+wetWho||ob==20.+wetWho))){ vec3 hv=normalize(l-rd); float sp=pow(max(dot(ng,hv),0.),m==18.?26.:16.); tone+=(m==18.?1.5:wet)*sp*(sh>0.?sh:.0)*keyI; vec3 hr=normalize(rl-rd); tone+=(m==18.?.5:wet)*pow(max(dot(ng,hr),0.),18.)*rimI; }
      bool drawn=false; if(m==1.&&ob<10.){ tone=clamp(.34+kB*10.,0.,1.1); drawn=true; } if(m==1.&&ob>=10.&&ob<20.){ float sd=.62*dot(ng,normalize(l*vec3(1.,1.,.55)))+.38*dot(ng,-rd); tone=clamp(.34+(sd-.27+handFill)*8.,0.,1.1); drawn=true; }
      if(m==1.&&ob==40.){ tone=max(tone,.27); if(flatSkin>.5){ tone=clamp(.34+(tone-.40)*7.,0.,1.1); drawn=true; } } if(m==2.&&ob>=20.&&ob<40.) tone=max(tone,cutout>.2&&cutout<.5?.64:.262); if(m==3.&&ob>=20.&&ob<40.&&ft.w>.5&&wet<=0.) tone*=smoothstep(.25,1.5,10.-ft.z); if(m==6.||m==15.) tone=0.; if(m==12.) tone=1.2; if(m==5.&&ob>0.&&ob<10.) tone=max(tone,.95);
      if(cutout>.5&&ob==40.&&(m==1.||m==2.)){ tone=max(tone,m==1.?1.:.70); drawn=true; } if(cutout>.5&&ob>0.&&ob<40.){ if(m==3.||m==4.||m==18.){ tone=0.; ft.x=0.; } else if(m==2.||m==9.){ tone=1.; drawn=true; } }
      if(inkWho>0.){ float who=ob<10.?ob-1.:ob>=20.&&ob<40.?ob-20.:-1.; if(who>=0.&&mod(floor(inkWho/pow(2.,who)),2.)>.5){ tone=0.; drawn=true; } }
      float hot=0.; if(hotI>0.){ vec3 O=hotP-p; float od=length(O); vec3 ol=O/od; float on=dot(n,ol); float osh=on>0.? shadow(p+n*(.006+.0012*t),ol,od,10.):0.; hot=min(1.,a+.25)*hotI*max(on,0.)*osh/(1.+od*od*hotF); if(ob>0.&&ob<10.) hot*=hotFace; if(ob>=20.&&ob<40.&&ft.w<.5) hot*=hotCloth; if(m==15.) hot=0.; }
      vec3 co=centreOf(ob); vec3 kl= ob>0.&&ob<40.? normalize(keyP-co): l;
      // the gouge runs along planes that hold the light and (nearly) the eye, so the cuts bend round the form
      vec3 dH=normalize(cross(kl,-w)+.36*(-w)+.0001); vec3 lp=p-co; float sp=hs*pxW*t;
      if(m==4.||m==10.) dH=normalize(cross(vec3(0.,1.,.12),-w)+.45*(-w));
      if(m==13.) sp*=1.45; if(ob==40.){ dH= abs(n.y)>.7? normalize(vec3(.25,0.,1.)) : normalize(vec3(.18,1.,.18)); }
      if(facet>0.&&ob<40.&&m!=4.&&m!=10.){ vec3 cr=cross(nb,kl); if(dot(cr,dH)<0.) cr=-cr; dH=normalize(dH+facet*(m==1.?.75:.95)*cr/max(length(cr),.35)); }
      ${D.hatch || ''}
      if((m==3.||m==2.)&&ob>=20.&&ob<40.) sp*=m==2.?1.25:1.55; float U=dot(lp,dH)/sp, V=dot(lp,normalize(cross(dH,n)+1e-4))/(sp*4.);
      // cloth: down the coat, following the fall of it, and round and round a sleeve
      if((m==3.||m==2.)&&ob>=20.&&ob<40.){ vec3 q=localOf(ob,p); if(ft.w>.5&&m==3.){ U=(ft.z*.92+.20*sin(ft.z*1.7+ob*1.3)+.10*sin(ft.z*4.1))/sp+.9*sin(dot(q,vec3(1.3,.4,.9))); V=dot(lp,normalize(cross(vec3(0.,1.,.2),n)+1e-4))/(sp*4.); } else { U=(atan(q.x,q.z+.25)*1.55+.16*sin(q.y*.9+q.x)+.10*q.y*q.x)/sp; V=q.y/(sp*5.); } }
      // hair is cut in strands, from the crown to the hem, whichever way the head turns
      if(ob<10.&&ob>0.&&(m==4.||m==10.)){ vec3 q=localOf(ob,p); U=atan(q.x,q.z+.18)*1.02/sp; V=q.y/(sp*4.); }
      if(m==12.||drawn) U=-1000.;
      G0=vec4(tone,U,V,ob*20.+m); G1=vec4(m==6.||m==7.||m==15.?.0:1.,hot,t,ft.x); G2=vec4(ft.y,ft.z,ft.w,m);
    }`;
    D.prog = compile(fs, name); return D;
  }

  const def = (name, D) => { DEFS[name] = D; };
  let lastKey = null;
  function shoot(name, S, key) {
    if (key != null && key === lastKey) return; lastKey = key;
    const D = DEFS[name]; if (!D) throw new Error('no scene ' + name); if (!D.prog) build(name);
    const c = S.cam, U = {
      ro: c.ro, ta: c.ta, fov: c.fov, roll: c.roll || 0, pxW: 2 * c.fov / W, far: S.far || 60,
      keyP: S.key.p, keyI: S.key.I ?? 1.15, keyK: S.key.k ?? 14, rimP: (S.rim || {}).p || [5, 3, -4], rimI: (S.rim || {}).I ?? 0, fill: S.fill || 0, amb: S.amb || 0,
      hotP: (S.hot || {}).p || [0, 0, 0], hotI: (S.hot || {}).I || 0, hotF: (S.hot || {}).f ?? .35, hotFace: (S.hot || {}).face ?? 1, hs: S.hs || 15, facet: S.facet ?? 1, wet: S.wet || 0, wetWho: S.wetWho ?? -1, flatSkin: S.flatSkin || 0, cutout: S.cutout || 0, handFill: S.handFill || 0, inkWho: S.inkWho || 0, hotCloth: S.hotCloth ?? 1, ...(S.u || {}),
    };
    (S.heads || []).forEach((h, i) => { U['h' + i] = headU(h); });
    (S.hands || []).forEach((h, i) => { U['n' + i] = handU(h); });
    (S.bodies || []).forEach((b, i) => { U['b' + i] = bodyU(b); });
    pass(D.prog, T.s, { ...U, pre: 8 / T.q }, {});          // coarse: one ray for each 8×8 block
    // in strips, so no single draw is long enough for the browser to think its painter has hung
    const n = S.strips || 8; gl.enable(gl.SCISSOR_TEST);
    for (let i = 0; i < n; i++) { const a = Math.floor(T.gh * i / n), b = Math.floor(T.gh * (i + 1) / n); gl.scissor(0, a, T.gw, b - a); pass(D.prog, T.g, { ...U, pre: 0 }, { ST: T.s.ts[0] }); gl.flush(); }
    gl.disable(gl.SCISSOR_TEST);
  }

  // carve + print. pr: { seed, over: a 2D canvas (R white cut, G black plate, B orange), burn: [[line, front, glow], …] per hand, hot, rain }
  function pull(g, pr = {}) {
    const b = new Float32Array(16); (pr.burn || []).forEach((x, i) => { b[i * 4] = x[0]; b[i * 4 + 1] = x[1]; b[i * 4 + 2] = x[2] || 0; b[i * 4 + 3] = x[3] ?? 7; });
    if (!pr.burn) for (let i = 0; i < 4; i++) b[i * 4 + 3] = 7;
    if (pr.over) { gl.bindTexture(gl.TEXTURE_2D, T.over); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, pr.over); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); }
    pass(P.carve, T.c, { gres: [T.gw, T.gh], seed: pr.seed ?? 1.37, rs: pr.rs ?? 1.37, rough: pr.rough ?? 1, lo: pr.lo ?? .16, hi: pr.hi ?? .52, edgeW: pr.edge ?? 3.2, rimW: pr.rimW ?? 1, chat: pr.chat ?? 1, chatW: pr.chatW ?? 1, burn: b, hot: pr.hot || 0,
      rain: pr.rain || [0, 0, 0, 0], rainO: pr.rainO || [0, 0, 0, 0], hasOver: pr.over ? 1 : 0, time: pr.time || 0, sweep: pr.sweep ?? -1, cutA: pr.cut ?? 3.4 }, { G0: T.g.ts[0], G1: T.g.ts[1], G2: T.g.ts[2], OV: T.over });
    pass(P.print, null, { seed: 1.37, grain: pr.grain ?? 1, inkC: INK, papC: PAPER, orC: ORANGE }, { C: T.c.ts[0] });
    g.drawImage(PRESS.cv, 0, 0);
  }

  // project a world point to the page (px), for sparks, smoke and type that must sit on something
  function project(c, p) {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const w = nrm(sub(c.ta, c.ro)), u = nrm(cross(w, [0, 1, 0])), v = cross(u, w), d = sub(p, c.ro), z = dot(d, w);
    let x = dot(d, u) / z / c.fov, y = dot(d, v) / z / c.fov; const cr = Math.cos(c.roll || 0), sr = Math.sin(c.roll || 0);   // inverse of the shader's roll
    [x, y] = [cr * x + sr * y, -sr * x + cr * y];
    return [(x * .5 + .5) * W, H * .5 - y * .5 * W, z];
  }

  window.STAGE = { def, shoot, pull, project, build, DEFS, ORANGE, reset: () => { lastKey = null; } };
})();
