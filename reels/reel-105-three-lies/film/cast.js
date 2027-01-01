// THREE LIES · the cast: people sculpted as signed-distance fields (GLSL), one head recipe with a different face for each.
// Units: a head is about 2.2 tall, eyes at y = 0, looking down +z. x is to the viewer's right when she faces us.
// Materials (the G-buffer's id): 0 nothing (ink) · 1 skin · 2 white cloth · 3 dark cloth · 4 hair · 5 eye white · 6 iris ·
// 7 lips · 8 wood · 9 metal/glass · 10 white hair · 11 plaster/stone · 12 paper-white, flat
(() => {
  const OPS = `
  float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
  float smax(float a,float b,float k){ return -smin(-a,-b,k); }
  float sdEll(vec3 p, vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
  float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
  float sdCone(vec3 p, vec3 a, vec3 b, float ra, float rb){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(ra,rb,h); }
  float sdBox(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
  float sdCyl(vec3 p, float h, float r, float e){ vec2 d=vec2(length(p.xz)-r+e, abs(p.y)-h+e); return min(max(d.x,d.y),0.)+length(max(d,0.))-e; }
  float sdTor(vec3 p, float R, float r){ return length(vec2(length(p.xy)-R,p.z))-r; }
  // a bent stroke in the plane of the face: distance to a quadratic arc a-b-c (sampled as two capsules, tapered)
  float sdArc(vec3 p, vec3 a, vec3 b, vec3 c, float r){ vec3 m0=mix(a,b,.6), m1=mix(c,b,.6); vec3 mm=mix(m0,m1,.5); return min(min(sdCone(p,a,m0,r*.35,r), sdCone(p,m0,mm,r,r)), min(sdCone(p,mm,m1,r,r), sdCone(p,m1,c,r,r*.35))); }
  float cut2(vec2 p, vec2 a, vec2 b, vec2 c, float r){ return sdArc(vec3(p,0.),vec3(a,0.),vec3(b,0.),vec3(c,0.),r); }
  // the black shapes of a face are drawn, not lit: polygons in the head's own space. gQ is 1 only when a point is being
  // coloured (not while a ray is still travelling); gK is how far that point is from the edge of the black (negative: inside it)
  float gQ=0., gK=9., gPx=1.;
  float sdP10(vec2 p, vec2 v[10]){ float d=dot(p-v[0],p-v[0]), s=1.; for(int i=0,j=9;i<10;j=i,i++){ vec2 e=v[j]-v[i], w=p-v[i]; vec2 b=w-e*clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s*=-1.; } return s*sqrt(d); }
  float sdP19(vec2 p, vec2 v[19]){ float d=dot(p-v[0],p-v[0]), s=1.; for(int i=0,j=18;i<19;j=i,i++){ vec2 e=v[j]-v[i], w=p-v[i]; vec2 b=w-e*clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s*=-1.; } return s*sqrt(d); }
  float sdP6(vec2 p, vec2 v[6]){ float d=dot(p-v[0],p-v[0]), s=1.; for(int i=0,j=5;i<6;j=i,i++){ vec2 e=v[j]-v[i], w=p-v[i]; vec2 b=w-e*clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s*=-1.; } return s*sqrt(d); }
  mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
  vec2 mn(vec2 a, vec2 b){ return a.x<b.x?a:b; }
  `;

  // ---------------------------------------------------------------------------------------------- the head recipe
  // F: the face's fixed shape (numbers baked into the shader). Pose arrives as uniforms h<N>[..]:
  //   0 pos.xyz scale · 1..3 the rotation's rows (world → head) · 4 mouth: open, smile, wide, pucker
  //   5 brows: raise L, raise R, frown, sad · 6 lids: upper L, upper R, lower, squeeze · 7 gaze x, y, –, –
  const f = (x) => { const s = String(+(+x).toFixed(5)); return /[.e]/.test(s) ? s : s + '.'; };
  const v3 = (a) => `vec3(${a.map(f).join(',')})`;
  // three ways of cutting a face, on the landmarks of whoever it is. x > 0 is the dark side (the shot says which that is)
  function shadeOf(o) {
    const n = o.noseL, m = o.mouthY, c = o.chinY, k = o.noseW, w = o.faceW / .64, P = (a) => { while (a.length < 16) a.push(a[a.length - 1]); return a; };
    const half = P([[.62, 1.4], [.60, .92], [.46, .64], [.24, .47], [.115, .36], [.165, .24], [.075, .12], [.040, -.10], [.082 * k, -.29 * n], [.015, -.415 * n], [.09 * k, -.475 * n], [.165 * k, -.44 * n], [.15, m + .115], [.21, m + .02], [.135, m - .11], [.09, c + .15]]);
    half.push([.0, c - .10], [1.0, c - .5], [1.3, 1.4]);
    const side = P([[.70 * w, 1.4], [.735 * w, .80], [.62 * w, .50], [.50 * w, .36], [.55 * w, .16], [.51 * w, .02], [.575 * w, -.13], [.50 * w, -.28], [.40 * w, -.40], [.455 * w, -.53], [.36 * w, m - .07], [.235, c + .10], [.05, c - .10], [1.0, c - .5], [1.3, 1.4]]);
    while (side.length < 19) side.push(side[side.length - 1]);
    const cheek = [[.165, -.085], [.235, -.125], [.33 * w, -.135], [.43 * w, -.108], [.52 * w, -.05], [.545 * w, -.13], [.50 * w, Math.max(-.26, m + .30)], [.42 * w, Math.max(-.385, m + .215)], [.32 * w, Math.min(m + .15, Math.max(-.385, m + .215) - .02)], [.235, Math.max(-.30, m + .255)]];
    const kinds = {
      half: { B: half, W: cheek, t: 0 },
      gaunt0: { B: half, W: cheek.map(([x, y], q) => [q > 4 && q < 9 ? x * .88 : x, y * (q > 5 && q < 9 ? .86 : 1)]), H: [[-.555 * w, -.27], [-.40 * w, -.40], [-.255 * w, m + .13], [-.31 * w, m - .02], [-.43 * w, m + .10], [-.50 * w, -.46]], t: 0 },
      gaunt: { B: half, W: cheek.map(([x, y], q) => [q > 4 && q < 9 ? x * .90 : x, y * (q > 5 && q < 9 ? .88 : 1)]), t: 0 },
      side: { B: side, N: [[.050, .09], [.080 * k, -.17], [.178 * k, -.345 * n], [.150 * k, -.440 * n], [.085 * k, -.425 * n], [.070 * k, -.28 * n]], t: 0 },
    };
    return { ...kinds[o.shade || 'half'], ...(o.cutout || {}) };
  }
  const arr = (a) => `vec2[${a.length}](${a.map((v) => `vec2(${f(v[0])},${f(v[1])})`).join(',')})`;
  function head(id, F = {}) {
    const o = { jawW: .46, jawY: -.58, chinY: -.98, chinZ: .52, chinR: .17, faceW: .64, cheek: .16, cheekY: -.2, noseL: 1, noseW: 1, noseHook: 0, noseP: 0, saw: 1, brow: .09, browT: .042, eyeR: .165, eyeX: .31, lipT: .055, lipM: 7, ears: 1, old: 0, neckR: .34, skullW: .8, skullH: .80, mouthY: -.655, hair: '', extra: '', lines: '', ...F }, K = shadeOf(o);
    return `
    uniform vec4 h${id}[8];
    vec2 head${id}(vec3 wp, out vec4 ft){            // ft: feature (0..1), local hatch y, –, –
      vec4 A=h${id}[0]; vec3 p0=(wp-A.xyz)/A.w; ft=vec4(0.);
      float bd=length(p0-vec3(0.,-.1,0.))-1.95; if(bd>.6) return vec2((bd+.35)*A.w, 0.);
      vec3 p=vec3(dot(h${id}[1].xyz,p0), dot(h${id}[2].xyz,p0), dot(h${id}[3].xyz,p0));
      vec4 M=h${id}[4], B=h${id}[5], L=h${id}[6], Z=h${id}[7];
      float sd = p.x<0.?0.:1.;
      vec3 s=vec3(abs(p.x),p.yz);
      // the jaw drops: everything below the lips slides down as the mouth opens
      float jd=M.x*.30*smoothstep(${f(o.mouthY + .155)},${f(o.mouthY - .085)},p.y)*smoothstep(-.35,.25,p.z);
      vec3 j=vec3(p.x,p.y+jd,p.z), js=vec3(s.x,j.y,j.z);
      // skull, face, jaw, chin, cheekbones, brow
      float d=sdEll(p-vec3(0.,.36,-.10), vec3(${f(o.skullW)},${f(o.skullH)},.94));
      d=smin(d, sdEll(j-vec3(0.,-.22,.12), vec3(${f(o.faceW)},.82,.64)), .22);
      d=smin(d, sdCone(js, vec3(${f(o.jawW + .10)},${f(o.jawY + .14)},-.02), vec3(.10,${f(o.chinY + .05)},${f(o.chinZ - .06)}), .13, .15), .20);
      d=smin(d, length(j-vec3(0.,${f(o.chinY)},${f(o.chinZ)}))-${f(o.chinR)}, .16);
      d=smin(d, sdEll(s-vec3(.42,${f(o.cheekY)},.44+.03*M.y), vec3(.21,.13+.02*M.y,.20))+(${f(.02 - o.cheek * .12)}), .16);
      d=smin(d, sdArc(s, vec3(-.02,.20,.70), vec3(.30,.27,.70), vec3(.56,.14,.46), ${f(o.brow)}), .11);
      // sockets
      d=smax(d, -sdEll(s-vec3(${f(o.eyeX)},.0,.86), vec3(.215,.135,.21)), .13);
      // the nose: bridge, tip, wings; nostrils cut from below
      d=smin(d, sdCone(p, vec3(0.,.13,.72), vec3(0.,${f(-.30 * o.noseL)},${f(.93 + .05 * o.noseL - o.noseP)}), .055, ${f(.085 * o.noseW)}), .085);
      ${o.noseHook ? `d=smin(d, length(p-vec3(0.,-.08,${f(.90 - o.noseP * .6)}))-${f(.07 + .03 * o.noseHook)}, .08);` : ''}
      d=smin(d, length((p-vec3(0.,${f(-.345 * o.noseL)},${f(.94 + .04 * o.noseL - o.noseP)}))*vec3(1.,1.12,1.))-${f(.098 * o.noseW)}, .06);
      d=smin(d, sdEll(s-vec3(${f(.105 * o.noseW)},${f(-.365 * o.noseL)},${f(.865 - o.noseP * .5)}), vec3(.066,.06,.085)), .045);
      d=smin(d, sdCone(p, vec3(0.,.02,.70), vec3(0.,${f(-.33 * o.noseL)},.83), .06, ${f(.080 * o.noseW)}), .05);
      // the muzzle and the lips
      d=smin(d, sdEll(j-vec3(0.,${f(o.mouthY - .005)},.62), vec3(.27,.20,.17)), .16);
      float mw=.245+.075*M.z+.045*M.y-.12*M.w, my=${f(o.mouthY)};
      // the line of the mouth: corners rise with a smile, and it curves round the teeth
      float cx=clamp(p.x/mw,-1.,1.), cy=my+ (.085*M.y)*cx*cx - .012*(1.-cx*cx), cz=.80-.16*cx*cx+.05*M.w;
      float op=M.x*.175*(1.-cx*cx*.48);
      float cu=1.-cx*cx, bow=.012*exp(-pow(p.x/.045,2.));
      float up=length(vec3((p.x-cx*mw)*1., (p.y-(cy+.034+.012*M.w-bow))*1.0, (p.z-cz)*.9));
      float dn=length(vec3((p.x-cx*mw*.90), (p.y-(cy-.046-op*1.55)), (p.z-(cz-.015-op*.25))));
      float lipU=up-${f(o.lipT)}*(.22+.78*cu), lipD=dn-${f(o.lipT * 1.2)}*(.12+.88*cu);
      float skin=d; float lip=min(lipU,lipD);
      d=smin(d, lip, .045);
      // the hole of the mouth
      float hole=1e3; if(M.x>.02){ hole=sdEll(p-vec3(0.,cy-op*.70,cz-.02), vec3(mw*.86, .012+op*.86, .30)); d=smax(d,-hole,.03); }
      // the ears
      ${o.ears ? `{ vec3 e=s-vec3(${f(o.skullW - .02)},-.10,-.06); e.xz*=rot(.42); float ea=sdEll(e, vec3(.055,.215,.135)); ea=smax(ea,-sdEll(e-vec3(.05,.02,.03),vec3(.045,.13,.075)),.03); d=smin(d,ea,.05); }` : ''}
      // the neck
      d=smin(d, sdCone(p, vec3(0.,-.55,-.12), vec3(0.,-1.75,-.20), ${f(o.neckR)}, ${f(o.neckR * 1.08)}), .14);
      vec2 r=vec2(d,1.);
      if(gQ>.5){ if(p.z>.45 && abs(p.x)<mw && ${f(o.lipM)}==7.){ float hu=${f(o.lipT * 1.55)}*(.10+.90*cu)-bow*1.4, hd=${f(o.lipT * 2.0)}*(.04+.96*pow(cu,1.3)); if(p.y>cy && p.y<cy+hu+.012*M.w) r.y=7.; if(p.y<cy-op*1.0 && p.y>cy-op*1.62-hd) r.y=7.; if(M.x<.05 && abs(p.y-cy)<.0085*cu+.001) r.y=1.; }
      if(p.z>.45 && ${f(o.lipM)}==1. && d<.04){ float un=abs(p.y-(cy-op*1.6-.118))-.008*cu; if(abs(p.x)<mw*.34 && un<0.) ft.x=1.; } }
      if(hole<.012){ r.y=6.; float te=smoothstep(.16,.36,M.x)*(.040+.055*M.x)*(1.-.55*cx*cx)*(1.-smoothstep(.06,.22,M.w)); if(p.y<cy+.03 && p.y>cy-te && abs(p.x)<mw*.78 && p.z>.30) r.y=12.; if(gQ>.5&&M.x>.58&&M.w<.2){ float to=length((p.xy-vec2(.0,cy-op*2.05))/vec2(mw*.52,.050+.06*M.x)); if(to<1.&&p.z>.25) r.y=abs(p.x)<.010?6.:12.; } }
      // the eyes and their lids
      vec3 ec=vec3(${f(o.eyeX)},.0,.575); float eR=${f(o.eyeR)};
      vec3 q=s-ec; float ball=length(q)-eR;
      float uo=mix(L.x,L.y,sd), lo_=L.z;                                             // 0 shut .. 1 open
      float ua=mix(-.42,.46,uo)-.03*L.w, la=mix(-.42,-.62,lo_)+.20*L.w;
      float lid=length(q)-eR-.026;
      float upl=smax(lid, -(q.y-tan(ua)*max(q.z,.02)*1.0-.05*q.x*0.), .012);           // above this plane: upper lid
      float lol=smax(lid,  (q.y-tan(la)*max(q.z,.02)), .012);
      float lids=min(upl,lol);
      if(ball<r.x){ r=vec2(ball,5.); }
      r.x=min(r.x, 1e3);
      float ds=smin(lids, d, .035); if(ds<r.x){ r.x=ds; if(r.y==5.||r.y==6.) r.y= (hole<.012?6.:1.); }
      if(r.y==5.){                                                                   // the iris: where the gaze goes
        vec3 g=normalize(vec3((sd*2.-1.)*Z.x+.04,Z.y,1.)); vec3 qn=normalize(q);
        float ir=acos(clamp(dot(qn,g),-1.,1.)); if(ir<.50) r.y=6.; if(q.y-tan(ua)*max(q.z,.02)>-.036) r.y=6.;
        if(length((qn.xy-g.xy-vec2(-.15,.15))*vec2(1.,1.15))<.135 && ir<.50) r.y=5.;
      }
      // the lash line, the crease, the brow (features: a ridge in the light, a cut in the dark)
      float lash=abs(q.y-tan(ua)*max(q.z,.02))-.017*(1.+.5*q.x/eR); if(length(q)-eR<.05 && q.z>.02 && lash<0.) ft.x=1.;
      float br=mix(B.x,B.y,sd);
      vec3 b0=vec3(.10,.205+.10*br-.11*B.z+.09*B.w,.78), b1=vec3(.33,.300+.12*br-.02*B.z,.74), b2=vec3(.56,.205+.08*br+.03*B.z-.09*B.w,.52);
      ${o.whiteBrow ? `vec3 bz=vec3(0.,.0,.055); float bw=sdArc(s, b0+bz+vec3(.015,0.,0.), b1+bz+vec3(.0,.015,.0), b2+bz*1.5+vec3(-.02,-.01,0.), ${f(o.browT)}*(1.+.16*sin(s.x*47.)+.10*sin(s.x*83.+1.))); if(bw<r.x){ r=vec2(bw,12.); ft.x=0.; if(gQ>.5&&abs(fract(s.x*13.+s.y*6.)-.5)<.11) ft.x=1.; }` : `if(p.z>.15 && r.y==1.){ float bw=sdArc(vec3(s.xy,0.), vec3(b0.xy,0.), vec3(b1.xy,0.), vec3(b2.xy,0.), ${f(o.browT)}); if(bw<.004) ft.x=1.; }`}
      // nostrils, and the line between the lips
      if(gQ>.5 && (r.y==1.||r.y==7.)){
        float no=sdEll(s-vec3(${f(.075 * o.noseW)},${f(-.435 * o.noseL)},.89), vec3(.042,.028,.07)); if(no<.0) r.y=6.;
        float ml=abs(p.y-cy)-.017*(1.-.72*cx*cx); if(M.x<.05 && ml<0. && abs(p.x)<mw*1.05 && p.z>.45 && ${f(o.lipM)}==1.) r.y=6.;
      }
      if(gQ>.5){ ${o.lines}
        // the black of the face
        gK=9.; if(r.y==1.){ vec2 q2=vec2(p.x*Z.z, p.y+jd*.75); const vec2 PB[19]=${arr(K.B)}; float k=sdP19(q2+vec2(.010*sin(q2.y*31.)+.006*sin(q2.y*67.),0.),PB);
          { float cu=(q2.y+.30*q2.x)*${f(8.2 * o.saw)}+1.1*sin(q2.y*4.3+${f(o.saw * 7.3)}), ce=floor(cu), sp=pow(1.-abs(fract(cu)-.5)*2.,1.7)*(.012+${f(.150 / Math.sqrt(o.saw))}*pow(h11(ce*1.7+${f(o.saw * 11.1)}),1.6)); float ma=${K.N ? 'smoothstep(-.02,.10,abs(q2.y+.10))' : 'smoothstep(.40,.56,q2.y)+smoothstep(-.44,-.62,q2.y)*smoothstep(-.02,.10,abs(q2.y-('+f(o.mouthY)+')))'}; k+=sp*clamp(ma,0.,1.); ${o.fine ? 'if(gPx<.0030){ float c2=(q2.y+.55*q2.x)*23.+.9*sin(q2.y*9.), e2=floor(c2); k+=pow(1.-abs(fract(c2)-.5)*2.,2.4)*.16*pow(h11(e2*2.3+4.),2.2)*clamp(ma,0.,1.); }' : ''} }
          ${K.W ? `const vec2 PW[10]=${arr(K.W)}; float wi=sdP10(q2,PW); { float cu=(q2.y-.35*q2.x)*13.+.6*sin(q2.x*9.), sp=pow(1.-abs(fract(cu)-.5)*2.,1.8)*(.012+.060*h11(floor(cu)*2.3+7.)); wi-=sp*smoothstep(.36,.46,q2.x)*smoothstep(-.10,-.20,q2.y); } ${K.t ? `{ vec2 a=vec2(${f(K.W[2][0])},${f(K.W[2][1])}), b=vec2(${f(K.W[4][0])},${f(K.W[4][1])}), dr=normalize(b-a); float al=dot(q2-a,dr)/length(b-a), ac=dot(q2-a,vec2(-dr.y,dr.x)); float tw=abs(fract(al*4.6)-.5)*2.; if(al>.02&&al<1.05) wi=min(wi, max(abs(ac)-.13*(1.-.45*al), (.62-tw)*.055)); }` : ''} k=max(k,-wi);` : ''}
          if(Z.w<.5) k=max(k,.05);
          ${K.N ? `const vec2 PN[6]=${arr(K.N)}; k=min(k,sdP6(q2,PN));` : ''}
          ${K.H ? `const vec2 PH[6]=${arr(K.H)}; if(p.z>.0) k=min(k,sdP6(q2,PH));` : ''}
          // the far cheek and the ear on the dark side; the neck under the jaw
          if(p.z<.12) k = q2.x>0. ? min(k, .30-q2.x) : max(k, .05);
          if(Z.w<.5){ float jl=${f(o.chinY - .05)}+(${f(o.chinZ)}-p.z)*${f((o.jawY - o.chinY + .05) / (o.chinZ + .10))}, cu=p.z*13.+.7*sin(p.z*5.), nl=${f(o.chinY - .44)}+(.28-p.z)*1.5-pow(1.-abs(fract(cu)-.5)*2.,1.7)*(.02+.13*h11(floor(cu)*1.7+5.)); ${o.neckDark ? 'float cn=p.y*11.+.6*sin(p.y*5.), sa=pow(1.-abs(fract(cn)-.5)*2.,1.7)*(.02+.12*h11(floor(cn)*1.7+5.)); k=min(k,max(q2.y-jl,-.42+sa-p.z));' : `if(p.z>-.50&&p.z<${f(o.chinZ - .04)}) k=min(k,max(q2.y-jl,nl-q2.y));`}
            // from behind: the shadow of the hair falls across the neck, away from the lamp
            if(Z.w<-.5&&p.z<-.02&&p.y<-.25){ float bx=-p.x*Z.z, cv=p.y*12.+.7*sin(p.y*4.), sv=pow(1.-abs(fract(cv)-.5)*2.,1.7)*(.02+.12*h11(floor(cv)*1.9+2.)); k=min(k,-.22+(-.62-p.y)*.80-sv-bx); } } else { float un=(${f(o.chinY + .16)}-q2.y)-.9*max(p.z-${f(o.chinZ - .30)},0.); if(un>0.&&p.z>-.10&&p.z<${f(o.chinZ - .10)}) k=min(k, max(-un, -.17-.05*sin(q2.y*8.+1.)-.11*pow(1.-abs(fract(q2.y*7.+.3*sin(q2.y*5.))-.5)*2.,1.8)-q2.x)); }
          ${o.ears ? 'if(s.x>.66&&p.z<.10){ vec2 eq=(vec2(p.z+.06,p.y+.10))/vec2(.135,.215); float e1=length(eq); if(abs(e1-.93)<.085||(abs(length(eq-vec2(.10,.06))-.50)<.085&&eq.x<.25)) ft.x=1.; }' : ''}
          ${o.ears ? 'if(Z.w>.5&&q2.x>.60&&p.z<.14&&abs(p.y+.10)<.27&&length(p.xz)>.66) r.y=15.;' : ''}
          { vec2 lq=vec2(q.x/.205,(q.y+.005)/.118); if(uo<.30&&q.z>-.02&&dot(lq,lq)<1.) k=max(k,.05); }          // a shut lid is never black: that's an eyepatch
          gK=k; } }
      ${o.hair}
      ${o.extra}
      ft.y=p.y; ft.z=p.x;
      r.x*=A.w*.82; return r;
    }`;
  }

  // ---------------------------------------------------------------------------------------------- a hand and its forearm
  // Local space: the wrist at the origin, fingers along +y, the palm facing +z. JS works out the finger bones from a pose
  // (handPose), the shader dresses them. n<ID>[0] = wrist position, scale; [1..3] = world → hand rows; [4..23] = joints
  // (xyz, radius), 4 per finger, thumb first; [24] = forearm: length, wrist half-width, elbow half-width, thickness ratio;
  // [25] = the lines: how many are left as black (bit pattern), –, chub, –
  function hand(id, F = {}) {
    const o = { palm: 1, chub: 0, sleeve: 0, line: 1, tendon: 1, veins: 0, ...F };
    return `
    uniform vec4 n${id}[26];
    vec2 hand${id}(vec3 wp, out vec4 ft){             // ft.x feature, ft.y a lie's line: index + 1 (0 none), ft.z how far along it
      vec4 A=n${id}[0]; vec3 p0=(wp-A.xyz)/A.w; ft=vec4(0.);
      vec3 p=vec3(dot(n${id}[1].xyz,p0), dot(n${id}[2].xyz,p0), dot(n${id}[3].xyz,p0));
      vec4 FA=n${id}[24], LN=n${id}[25];
      float bd=min(length(p-vec3(0.,.75,.15))-1.25, sdCap(p,vec3(0.),vec3(0.,-FA.x,0.),FA.z+.05)); if(bd>.45) return vec2((bd+.1)*A.w,0.);
      // the forearm: an oval that swells towards the elbow
      float yy=clamp(-p.y/FA.x,0.,1.), sw=smoothstep(0.,.75,yy); float a=mix(FA.y,FA.z,sw), b=a*mix(FA.w,.92,sw);
      float d=(length(p.xz/vec2(a,b))-1.)*b; d=smax(d, -p.y-FA.x, .05); d=smax(d, p.y-.12, .10);
      ${o.tendon ? `for(int i=0;i<2;i++){ float sx=float(i)*.10-.035; d=smin(d, sdCap(p, vec3(sx,.05,b*.93), vec3(sx*1.6,-.9,b*1.0), .020), .055); }
      d=smin(d, length(p-vec3(-FA.y*.86,-.12,-b*.55))-.055, .10);` : ''}
      // the palm: four bones from the wrist to the knuckles, the pad of the thumb, the heel of the hand
      float pm=1e3; for(int i=1;i<5;i++){ vec4 k=n${id}[4+i*4]; pm=smin(pm, sdCone(p, vec3(k.x*.52,.04,-.01), k.xyz, .130, k.w*1.38), .11); }
      vec4 t0=n${id}[4], t1=n${id}[5];
      pm=smin(pm, sdCone(p, vec3(t0.x*.45,.10,.05), mix(t0.xyz,t1.xyz,.55), .15, .125), .11);
      pm=smin(pm, sdEll(p-vec3(-t0.x*.95,.33,.055), vec3(.135,.30,.125)), .10);
      d=smin(d, pm, .11);
      // the fingers
      float fg=1e3, f2=1e3, nail=1e3, kn=1e3; for(int i=0;i<5;i++){ vec4 a0=n${id}[4+i*4],a1=n${id}[5+i*4],a2=n${id}[6+i*4],a3=n${id}[7+i*4];
        float s1=sdCone(p,a0.xyz,a1.xyz,a0.w,a1.w), s2=sdCone(p,a1.xyz,a2.xyz,a1.w*1.03,a2.w), s3=sdCone(p,a2.xyz,a3.xyz,a2.w*1.02,a3.w);
        float fi=smin(smin(s1,s2,.028),s3,.024); if(fi<fg){ f2=fg; fg=fi; } else f2=min(f2,fi);
        if(gQ>.5){ // the back of the finger: away from the way it curls
        vec3 ax3=normalize(a3.xyz-a2.xyz), bk=a1.xyz-a0.xyz-(a3.xyz-a1.xyz); bk=i==0? vec3(0.,.1,1.)*-1. : normalize(cross(cross(ax3,vec3(0.,0.,-1.)+1e-3),ax3)); vec3 nq=p-(mix(a2.xyz,a3.xyz,.80)+bk*a3.w*.95); float al=dot(nq,ax3); vec3 sdv=nq-ax3*al-bk*dot(nq,bk); nail=min(nail, max(abs(length(vec2(length(sdv)/ (a3.w*.72), al/(a3.w*1.05)))-1.)*a3.w*.7-.010, abs(dot(nq,bk))-a3.w*.55));
        for(int k=0;k<2;k++){ vec3 jn=k==0?a1.xyz:a2.xyz; float jr=k==0?a1.w:a2.w; vec3 dq=p-(jn+bk*jr*.8); float ja=dot(dq,ax3); kn=min(kn, max(abs(ja-.022*float(k*2-1))-.0085, max(length(dq-ax3*ja)-jr*.62, 0.)));} } }
      d=smin(d, fg, .040);
      vec2 r=vec2(d,1.);
      if(gQ>.5 && d<.04){ if(f2-fg<.026 && f2<.050) ft.x=1.; ${o.nails === 0 ? '' : 'if(nail<0. && fg<.02) ft.x=1.;'}
        float sg=n${id}[4].x>0.?1.:-1.; vec2 hp=vec2(p.x*sg,p.y); if(fg>.012&&p.y>.10){ if(p.z<-.02){ for(int i=1;i<5;i++){ vec2 k=n${id}[4+i*4].xy; k.x*=sg; vec2 e=hp-k, dr=normalize(vec2(k.x*.50,.02)-k); float al=dot(e,dr), ac=abs(dot(e,vec2(-dr.y,dr.x))); ${o.back === 1 ? '' : 'if((i==2||i==3)&&al>.14&&al<.37&&ac<.018*(1.-(al-.14)/.23)+.003) ft.x=1.;'} if(abs(length(e*vec2(1.,1.25)-vec2(0.,-.02))-.088)<.013&&e.y>.012) ft.x=1.; } }
          else if(p.z>.03){ if(min(cut2(hp,vec2(-.27,.60),vec2(-.02,.55),vec2(.13,.74),.019), cut2(hp,vec2(.17,.66),vec2(-.02,.46),vec2(.035,.13),.021))<0.) ft.x=1.; } } ${o.knuckles ? 'if(kn<0. && fg<.02) ft.x=1.;' : ''} }
      ${o.veins ? 'if(gQ>.5&&d<.05&&p.z<-.01){ float sg=n' + id + '[4].x>0.?1.:-1.; vec2 h=vec2(p.x*sg,p.y); float ve=min(min(cut2(h,vec2(-.10,.62),vec2(.01,.38),vec2(-.03,.10),.011),cut2(h,vec2(.13,.62),vec2(.10,.44),vec2(.00,.30),.010)),min(cut2(h,vec2(-.03,-.02),vec2(.06,-.34),vec2(-.03,-.70),.010),cut2(h,vec2(.12,-.10),vec2(.10,-.42),vec2(.16,-.95),.009))); if(ve<0.) ft.x=1.; }' : ''}
      ${o.line ? `if(d<.05 && p.y<-.15 && p.y>-1.0){ float an=mod(atan(p.x/a, p.z/b)-LN.y+3.14159,6.28318)-3.14159; for(int i=0;i<3;i++){ float ly=-.36-(LN.x>0.?LN.x:.150)*float(i);
          float yc=p.y-ly-.012*sin(an*2.3+float(i)*2.); float w=(LN.w>0.?LN.w:.033)*(.86+.14*smoothstep(1.3,.4,abs(an))); if(abs(yc)<w){ ft.y=float(i)+1.; ft.z=(an+1.02)/2.04; ft.w=yc/w; } } }` : ''}
      r.x*=A.w*.86; return r;
    }`;
  }
  // bones from a pose: curl per finger [mcp, pip, dip] in radians, spread; thumb [out, across, mcp, ip]
  const L3 = { i: [.45, .28, .205], m: [.50, .32, .215], r: [.46, .30, .21], p: [.355, .215, .185] };
  function handPose(P = {}, chub = 0) {
    const q = { side: 1, curl: [[.1, .15, .1], [.1, .15, .1], [.12, .18, .1], [.15, .2, .1]], spread: [.10, .02, -.06, -.16], thumb: [.75, .35, .25, .25], ...P };
    const s = q.side, R = 1 + .16 * chub, S = 1 - .16 * chub, out = [];
    const base = [[.265, .84, .0], [.085, .90, .02], [-.10, .86, .01], [-.265, .75, -.02]], len = [L3.i, L3.m, L3.r, L3.p], rad = [.076, .080, .075, .066];
    // the thumb: from the base of the palm, swung out (z-rot) and across (towards the palm, +z)
    const [o, c, m1, m2] = q.thumb; let p = [.20, .22, .07], az = o, ay = c;
    const dir = (a, b) => [Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)];
    const tl = [.40, .33, .25], tr = [.120, .092, .082, .060]; const T = [p];
    for (let i = 0; i < 3; i++) { const d = dir(az, ay); p = [p[0] + d[0] * tl[i] * S, p[1] + d[1] * tl[i] * S, p[2] + d[2] * tl[i] * S]; T.push(p); az -= (i ? m2 : m1); ay += (i ? m2 : m1) * .35; }
    T.forEach((v, i) => out.push([v[0] * s, v[1], v[2], tr[i] * R]));
    base.forEach((b, k) => {
      let a = 0, v = [...b]; const F = [v], sp = q.spread[k], cu = q.curl[k];
      for (let i = 0; i < 3; i++) { a += cu[i]; const l = len[k][i] * S, d = [Math.sin(sp) * Math.cos(a), Math.cos(sp) * Math.cos(a), Math.sin(a)]; v = [v[0] + d[0] * l, v[1] + d[1] * l, v[2] + d[2] * l]; F.push(v); }
      F.forEach((v, i) => out.push([v[0] * s, v[1], v[2], rad[k] * [1.10, 1.06, .90, .70][i] * R]));
    });
    if (q.wr) { const [fx, dv] = q.wr, c = Math.cos(fx), n = Math.sin(fx), cd = Math.cos(dv), sd = Math.sin(dv); return out.map(([x, y, z, r]) => { const y1 = y * c - z * n, z1 = y * n + z * c; return [x * cd + y1 * sd, -x * sd + y1 * cd, z1, r]; }); }
    return out;
  }

  // ---------------------------------------------------------------------------------------------- a body in its clothes
  // b<ID>[0] = the pit of the neck, scale; [1..3] = world → body rows; [4..6] left arm: shoulder, elbow, cuff (world, radius);
  // [7..9] right arm. kind: suit · coat · dress · tunic · gown · pinafore
  function body(id, B = {}) {
    const o = { kind: 'suit', sw: 1.62, chest: 1.28, depth: .92, waist: 1.06, hip: 1.12, len: 4.6, cloth: 3, arms: 2, cuff: 1, extra: '', bow: 0, collar: 1, colH: .42, legs: 0, mitt: [0, 0], cape: 0, belt: 0, stance: .55, ...B };
    if (o.kind === 'coat') o.belt = o.belt || 1;
    const D2 = o.cape ? 2.35 : o.depth + (o.legs ? .9 : .4), SW = Math.max(o.sw + .5, o.cape ? 2.45 : 0, o.legs === 'boots' ? 2.0 : 0);
    const V = (w, y0, y1) => `mix(${f(w)},0.,clamp((${f(y0)}-p.y)/${f(y0 - y1)},0.,1.))`;
    const front = {
      suit: `if(p.z>.1){ float vw=${V(.50, -.22, -2.35)}; if(abs(p.x)<vw && p.y>-2.35){ r.y=2.; ${o.bow ? '' : 'if(abs(p.x)<.105+.02*(-p.y) && p.y<-.42) r.y=3.;'} }
          float le=abs(abs(p.x)-vw-.012)-.018; if(p.y>-2.35&&p.y<-.2&&le<0.) ft.x=1.; float ou=abs(p.x)-(vw+.36*smoothstep(-2.4,-1.0,p.y)*(1.-.35*smoothstep(-.9,-.3,p.y))); if(p.y>-2.3&&p.y<-.5&&abs(ou)<.018) ft.x=1.;
          if(abs(p.x+.02)<.013&&p.y<-2.35) ft.x=1.; for(int i=0;i<2;i++){ if(length(p.xy-vec2(.10,-2.65-.62*float(i)))<.055) r.y=9.; } }`,
      coat: `if(p.z>.1){ float vw=${V(.40, -.10, -1.9)}; if(abs(p.x)<vw && p.y>-1.9){ r.y=2.; float nl=length((p.xy-vec2(0.,.10))*vec2(1.,.92)); if(abs(nl-.66)<.020||(abs(p.x)<.013&&p.y<-.54)||length(vec2(p.x-.075,fract((p.y+.10)*2.2)/2.2-.22))<.034&&p.y<-.62) ft.x=1.; } float le=abs(abs(p.x)-vw-.012)-.018; if(p.y>-1.9&&le<0.) ft.x=1.;
          float ou=abs(p.x)-(vw+.52*smoothstep(-2.1,-.9,p.y)); if(p.y>-2.0&&p.y<-.4&&abs(ou)<.018) ft.x=1.; if(abs(p.x-.30)<.013&&p.y<-1.9) ft.x=1.;
          for(int i=0;i<2;i++){ if(length(vec2(abs(p.x-.02)-.34,p.y+2.30+.70*float(i)))<.070) r.y=9.; } }`,
      dress: `if(p.z>.05){ float ap=abs(p.x)-(.62+.10*(-p.y-1.2)); if(p.y<-1.05 && ap<0.) r.y=2.; if(abs(ap)<.02&&p.y<-1.05) ft.x=1.; if(p.y<-1.02&&p.y>-1.10&&ap<0.) ft.x=1.; float st=abs(abs(p.x)-.52+.10*(p.y+.6))-.10; if(p.y>-1.05&&p.y<-.42&&st<0.) r.y=2.; }
          if(p.y>-.62-.10*cos(p.x*9.)*.3 && length(p.xz)<${f(o.collarR || .98)}) r.y=2.;`,
      tunic: `if(p.z>.05){ if(abs(p.x)<.014) ft.x=1.; for(int i=0;i<5;i++){ if(length(p.xy-vec2(0.,-.75-.70*float(i)))<.075) r.y=9.; } float po=max(abs(abs(p.x)-.72)-.30,abs(p.y+1.55)-.30); if(abs(po)<.016) ft.x=1.; if(max(abs(abs(p.x)-.72)-.30,abs(p.y+1.36)-.012)<0.) ft.x=1.; if(length(vec2(abs(p.x)-.72,p.y+1.52))<.05) r.y=9.; if(abs(p.y+3.35)<.15) ft.x=step(.115,abs(p.y+3.35)); }`,
      cassock: `if(p.z>.05&&abs(p.x)<.012) ft.x=1.;`,
      gown: `r.y=2.; if(p.z>0.){ float n0=length(p.xy-vec2(0.,.35)); if(n0<.92) r.y=1.; if(abs(n0-.92)<.022) ft.x=1.; }`,
      pinafore: `if(p.z>0.){ if(abs(p.x)<.014&&p.y<-.55) ft.x=1.; for(int i=0;i<4;i++){ if(length(p.xy-vec2(.07,-.85-.5*float(i)))<.05) r.y=9.; } }`,
    }[o.kind];
    const collar = {
      suit: `{ float c=max(abs(length(p.xz*vec2(1.,1.06)-vec2(0.,-.05))-.50)-.035, abs(p.y+.06)-.17); c=smax(c,-(.012+.12*smoothstep(-.16,-.24,p.y)-abs(p.x)-step(p.z,0.)*9.),.01); if(c<r.x){ r=vec2(c,2.); ft.x=0.; } ${o.bow ? `float w=min(sdEll(s-vec3(.20,-.28,.60),vec3(.20,.125,.075)), length(p-vec3(0.,-.28,.64))-.075); if(w<r.x){ r=vec2(w,${f(o.bow)}); ft.x=0.; }` : ''} }`,
      coat: `{ vec3 c0=p-vec3(0.,.02,-.12); c0.yz*=rot(-.16); float R=.66+.22*smoothstep(-.35,.45,c0.y); float c=smax(abs(length(c0.xz*vec2(1.,1.05))-R)-.045, abs(c0.y-(-.36+${f(o.colH)}))-${f(o.colH)}, .03); c=smax(c, -(.34+.55*smoothstep(-.35,.45,c0.y)-abs(c0.x)+step(c0.z,0.)*9.), .04); if(c<r.x){ r=vec2(c,3.); ft.x=0.; } }`,
      cassock: `{ float c=max(abs(length(p.xz*vec2(1.,1.06)-vec2(0.,-.05))-.47)-.05, abs(p.y+.02)-.16); if(c<r.x){ r=vec2(c,2.); ft.x=0.; } }`,
      dress: '', gown: '', pinafore: `{ vec3 c0=p-vec3(0.,-.16,-.02); float R=length(c0.xz*vec2(1.,1.12)); float c=smax(abs(c0.y+.52*(R-.40)+.0)-.035, max(R-.80,.34-R), .03); c=smax(c,.045-abs(c0.x)-step(c0.z,0.)*9.,.02); if(c<r.x){ r=vec2(c,2.); ft.x=0.; } }`,
      tunic: `{ float c=max(abs(length(p.xz*vec2(1.,1.06)-vec2(0.,-.05))-.54)-.05, abs(p.y+.08)-.20); if(c<r.x){ r=vec2(c,3.); ft.x=0.; if(abs(p.x)<.014&&p.z>0.) ft.x=1.; } }`,
    }[o.kind + (o.collar ? '' : '-')] || '';
    const arm = (k, mi) => `{ vec4 a=b${id}[${k}],e=b${id}[${k + 1}],c=b${id}[${k + 2}]; if(a.w>0.){ float ar=smin(sdCone(wp,a.xyz,e.xyz,a.w,e.w), sdCone(wp,e.xyz,c.xyz,e.w,c.w), .10*A.w);
        vec3 ax=normalize(c.xyz-e.xyz); float cut=dot(wp-c.xyz,ax); ar=smax(ar,cut,.02*A.w); ${o.cuff ? `vec3 cp=wp-c.xyz; float rr=length(cp-ax*cut); float cf=max(abs(rr-c.w*.93)-.035*A.w, abs(cut-.02*A.w)-.13*A.w); if(cf<ar&&cf<w0){ w0=cf; m0=2.; }` : ''}
        if(ar<w0){ w0=ar; m0=${f(o.cloth)}; f0=0.; al0=10.+cut/A.w+dot(wp-e.xyz,normalize(e.xyz-a.xyz))*.35/A.w*step(dot(wp-e.xyz,ax),0.); ${o.kind === 'coat' ? `if(gQ>.5&&abs(cut+.30*A.w)<.020*A.w) f0=1.;` : ''} } ${o.kind === 'coat' ? `{ vec3 q1=wp-c.xyz; vec3 sd1=normalize(cross(ax,vec3(0.,1.,.15))); sd1*=sd1.z<0.?-1.:1.; float bt=length((q1+ax*.15*A.w-sd1*c.w*.97))-.075*A.w; if(bt<w0){ w0=bt; m0=2.; f0=0.; } }` : ''} ${mi ? `{ vec3 q0=wp-c.xyz; float al=dot(q0,ax)/A.w; if(al<1.6&&length(q0)<1.9*A.w){ vec3 sd=normalize(cross(ax,vec3(0.,0.,1.))), fw=cross(sd,ax); float sx=dot(q0,sd)/A.w, sz=dot(q0,fw)/A.w; vec3 h=vec3(sx,al,sz);
          float mt=smin(sdCone(h,vec3(0.,-.1,0.),vec3(0.,.22,.02),.17,.19), sdEll(h-vec3(0.,.40,.03),vec3(.245,.32,.15)), .10); for(int i=0;i<4;i++){ float fx=-.18+.12*float(i), L=.92+.10*sin(float(i)*1.4+.5); mt=smin(mt, min(sdCone(h,vec3(fx*.95,.58,.03),vec3(fx,L*.86,.10),.078,.070), sdCone(h,vec3(fx,L*.86,.10),vec3(fx*.95,L*1.10,.24),.070,.055)), .030); }
          mt=smin(mt, sdCone(h,vec3(.15*${mi < 0 ? '-1.' : '1.'},.22,.10),vec3(.24*${mi < 0 ? '-1.' : '1.'},.62,.24),.095,.062), .05); mt*=A.w*.9; if(mt<w0){ w0=mt; m0=1.; } } }` : ''} } }`;
    return `
    uniform vec4 b${id}[10];
    vec2 body${id}(vec3 wp, out vec4 ft){
      vec4 A=b${id}[0]; vec3 p0=(wp-A.xyz)/A.w; ft=vec4(0.);
      vec3 p=vec3(dot(b${id}[1].xyz,p0), dot(b${id}[2].xyz,p0), dot(b${id}[3].xyz,p0)); vec3 s=vec3(abs(p.x),p.yz);
      float w0=1e3, m0=0., f0=0., al0=0.;          // al0: how far along a sleeve, for the cuts that wrap round it
      ${o.arms > 0 ? arm(4, o.mitt[0]) : ''}${o.arms > 1 ? arm(7, o.mitt[1]) : ''}
      vec2 r=vec2(1e3,${f(o.cloth)});
      float bd=sdBox(p-vec3(0.,-${f((o.legs ? 11.9 : Math.max(o.len, o.cape ? 5.1 : 0)) / 2)},0.), vec3(${f(SW)},${f((o.legs ? 11.9 : Math.max(o.len, o.cape ? 5.1 : 0)) / 2 + .6)},${f(D2)}), .1);
      if(bd<.5){
        float d=sdCone(s, vec3(0.,-.10,-.10), vec3(${f(o.sw - .38)},-.72,-.12), .40, .43);
        d=smin(d, sdEll(p-vec3(0.,-1.75,-.05), vec3(${f(o.chest)},1.55,${f(o.depth)})), .55);
        d=smin(d, sdEll(p-vec3(0.,-3.35,.0), vec3(${f(o.waist)},1.7,${f(o.depth * .92)})), .5);
        d=smin(d, sdCone(p, vec3(0.,-3.9,0.), vec3(0.,-${f(o.len)},0.), ${f(o.hip * .92)}, ${f(o.hip * 1.12)}), .4);
        r=vec2(d,${f(o.cloth)});
        if(d<.04){ ${front} }
        ${o.legs === 'trousers' ? `{ float sd1=p.x<0.?-1.:1., fw=${f(o.stance)}*sd1*smoothstep(-4.6,-11.,p.y); vec3 l0=vec3(s.x-.10*(1.-sd1)*smoothstep(-5.,-11.,p.y),p.y,p.z-fw); float lg=sdCone(l0, vec3(.50,-4.5,0.), vec3(.50,-7.7,.10), .68,.50); lg=smin(lg, sdCone(l0, vec3(.50,-7.7,.10), vec3(.52,-11.05,-.02), .50,.45), .15); lg=smin(lg,smax(d,p.y+3.6,.1),.5); if(lg<r.x){ r=vec2(lg,${f(o.cloth)}); if(abs(l0.x-.52-.05*sin(p.y*1.7))<.016&&l0.z>0.&&p.y<-6.) ft.x=1.; }
            { float hm=max(abs(length(p.xz*vec2(1.,1.10))-${f(o.hip * 1.22)}-.10*smoothstep(-4.,-6.2,p.y))-.05, max(p.y+4.2,-(p.y+6.15+.10*sin(p.x*3.)))); hm=smax(hm,(.10+.34*smoothstep(-4.6,-6.2,p.y))-abs(p.x-.05)-step(p.z,0.)*9.,.05); if(${o.kind === 'suit' || o.kind === 'tunic' ? 'hm<r.x' : 'false'}){ r=vec2(hm,${f(o.cloth)}); ft.x=abs(p.y+6.05+.10*sin(p.x*3.))<.030?1.:0.; } }
            vec3 f0_=l0-vec3(.56,-11.36,.10); f0_.xz*=rot(.38); float sh=smin(sdEll(f0_-vec3(0.,.0,.42), vec3(.33,.24,.72)), sdEll(f0_-vec3(0.,.08,-.10), vec3(.32,.32,.42)), .16); sh=smax(sh, -(p.y+11.62), .03); if(sh<r.x){ r=vec2(sh,3.); ft.x=abs(p.y+11.52)<.022?1.:0.; } }` : ''}
        ${o.legs === 'skirt' ? `{ float R=mix(1.05,1.75,smoothstep(-4.,-9.6,p.y))+.07*sin(atan(p.z,p.x)*11.)*smoothstep(-4.5,-8.,p.y); float sk=max(length(p.xz*vec2(1.,1.12))-R, max(p.y+4.0,-(p.y+9.7)))*.8; sk=smin(sk,d,.35); if(sk<r.x){ r=vec2(sk,${f(o.cloth)}); ft.x=0.; if(p.z>0.){ float ap=abs(p.x)-(1.02-.02*(p.y+4.)); if(ap<0.&&p.y>-8.6) r.y=2.; if((abs(ap)<.022&&p.y>-8.6)||(abs(p.y+8.6)<.022&&ap<0.)||(abs(p.y+3.75)<.03&&ap<0.)) ft.x=1.; } }
            float lg=sdCone(s, vec3(.42,-9.,0.), vec3(.42,-11.1,0.), .30,.20); if(lg<r.x){ r=vec2(lg,3.); ft.x=0.; } float sh=smax(sdEll(s-vec3(.44,-11.4,.26), vec3(.31,.36,.74)), -(p.y+11.62), .04); if(sh<r.x){ r=vec2(sh,18.); ft.x=0.; } }` : ''}
        ${o.belt ? `{ float c=max(abs(length(p.xz*vec2(1.,1.10))-${f(o.beltR || o.waist * .985)})-.050, abs(p.y+3.42)-.17); if(c<r.x){ r=vec2(c,3.); ft.x=step(.135,abs(p.y+3.42)); } float bu=max(sdBox(p-vec3(.10,-3.42,${f(o.depth * .98)}),vec3(.24,.25,.10),.03), -sdBox(p-vec3(.10,-3.42,${f(o.depth * .98)}),vec3(.13,.14,.3),.02)); if(bu<r.x){ r=vec2(bu,9.); ft.x=0.; } }` : ''}
        ${o.legs === 'boots' ? `{ float an=atan(p.z,p.x), R=mix(1.02,1.68,smoothstep(-3.5,-8.3,p.y))+(.060*sin(an*6.+.6)+.035*sin(an*13.))*smoothstep(-4.2,-7.4,p.y), he=-8.30+.12*sin(an*4.+1.)+.05*sin(an*9.); float sk=max(length(p.xz*vec2(1.,1.10))-R, max(p.y+3.4,he-p.y))*.78; sk=smax(sk, .06+.16*smoothstep(-5.,-8.,p.y)-abs(p.x-.16)-step(p.z,0.)*9.-step(-4.6,p.y)*9., .05); sk=smin(sk,d,.28);
            if(sk<r.x){ r=vec2(sk,${f(o.cloth)}); ft.x=0.; if(p.y<he+.17&&p.y>he+.10) ft.x=1.; if(p.z>0.&&abs(p.x-.16)<.05+.16*smoothstep(-5.,-8.,p.y)&&p.y<-3.7) ft.x=max(ft.x,step(.02,.03-abs(abs(p.x-.16)-.04))); }
            float bt=smin(sdCone(s, vec3(.44,-7.9,0.), vec3(.47,-10.85,-.02), .40,.29), smax(sdEll(s-vec3(.50,-11.28,.32), vec3(.33,.40,.80)), -(p.y+11.62), .04), .18); if(bt<r.x){ r=vec2(bt,18.); ft.x= abs(p.y+9.1)<.025||abs(p.y+9.25)<.02?1.:0.; } }` : ''}
        ${collar}
        ${o.cape ? `{ float yy=clamp(-(p.y-.05)/4.9,0.,1.), an=atan(p.z,p.x), R=mix(.60,2.02,pow(yy,.60))+(.055*sin(an*8.)+.03*sin(an*17.+1.))*yy, he=-4.80-.10*sin(an*5.); float c=max(abs(length(p.xz*vec2(1.,1.20)+vec2(0.,.04))-R)-.055, max(p.y-.05,he-p.y))*.8; c=smax(c, (.06+${f(o.cape)}*yy)-abs(p.x)-step(p.z,0.)*9., .05); if(c<r.x){ r=vec2(c,3.); ft.x= p.y<he+.17&&p.y>he+.10?1.:0.; } float cl=length(p-vec3(0.,-.02,.60))-.10; if(cl<r.x){ r=vec2(cl,9.); ft.x=0.; } }` : ''}
        ${o.extra}
      } else r.x=bd;
      r.x*=A.w*.88; w0*=.9; ft.z=0.; ft.w=0.; if(w0<r.x){ r=vec2(w0,m0); ft=vec4(m0==${f(o.cloth)}?f0:0.,0.,al0,m0==${f(o.cloth)}?1.:0.); }
      return r;
    }`;
  }
  function bodyU({ at = [0, 0, 0], s = 1, yaw = 0, pit = 0, rol = 0, arms = [], sw = 1.62 } = {}) {
    const R = mul(mul(RY(yaw), RX(-pit)), RZ(-rol)), out = [[...at, s], ...rowsOf(R)];
    for (let k = 0; k < 2; k++) {
      const a = arms[k], sg = k ? 1 : -1;
      if (!a) { out.push([0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]); continue; }
      const sh = a.sh || apply(R, [sg * (sw - .34), -.80, -.10]).map((v, i) => at[i] + v * s);
      out.push([...sh, (a.r0 || .43) * s], [...a.el, (a.r1 || .35) * s], [...a.cu, (a.r2 || .31) * s]);
    }
    return out;
  }

  // ---------------------------------------------------------------------------------------------- rotations (JS side)
  const mul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const RX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
  const RY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
  const RZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
  const rowsOf = (R) => [0, 1, 2].map((j) => [R[0][j], R[1][j], R[2][j], 0]);          // world → local, as three rows
  const apply = (R, v) => R.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);

  // the uniform arrays for one head and one hand
  function headU({ at = [0, 0, 0], s = 1, yaw = 0, pit = 0, rol = 0, mouth = [0, 0, 0, 0], brow = [0, 0, 0, 0], lid = [.8, .8, .5, 0], gaze = [0, 0], dark = 1, half = null } = {}) {
    const R = mul(mul(RY(yaw), RX(-pit)), RZ(-rol));
    return [[...at, s], ...rowsOf(R), mouth, brow, lid, [gaze[0], gaze[1], dark, half ?? ((q) => (q > 2.2 ? -1 : q > .70 ? 0 : 1))(Math.abs(Math.atan2(Math.sin(yaw), Math.cos(yaw))))]];
  }
  function handU({ at = [0, 0, 0], s = 1, rot = null, yaw = 0, pit = 0, rol = 0, pose = {}, arm = [2.6, .27, .40, .70], lines = 7, chub = 0, turn = 0, lw = 0, gap = 0 } = {}) {
    const R = rot || mul(mul(RZ(-rol), RX(-pit)), RY(yaw));
    return [[...at, s], ...rowsOf(R), ...handPose(pose, chub), arm, [gap, turn, chub, lw]];
  }

  // where a point on one of the wrist's lines is in the world: i = 0 (nearest the hand) .. 2, s = 0..1 along it
  function linePoint(h, i, s, lift = 0) {
    const { at = [0, 0, 0], s: sc = 1, arm = [2.6, .27, .40, .70] } = h, R = h.rot || mul(mul(RZ(-(h.rol || 0)), RX(-(h.pit || 0))), RY(h.yaw || 0));
    const y = -.36 - (h.gap || .15) * i, yy = Math.min(1, -y / arm[0]), u = Math.min(1, yy / .75), sw = u * u * (3 - 2 * u), a = arm[1] + (arm[2] - arm[1]) * sw, b = a * (arm[3] + (.92 - arm[3]) * sw), an = s * 2.04 - 1.02 + (h.turn || 0);
    return apply(R, [(a + lift) * Math.sin(an), y, (b + lift) * Math.cos(an)]).map((v, k) => at[k] + v * sc);
  }
  window.CAST = { linePoint, OPS, head, hand, body, handPose, headU, handU, bodyU, RX, RY, RZ, mul, apply, f, v3 };
})();
