// THREE LIES · the sets: a hall at night with a staircase, a yard in the rain, the inside of a van. GLSL setMap()s for the stage.
(() => {
  const HALL = `
  // stairs climbing to the left along the back wall: origin at the foot (x0,y=0), run/rise per step
  vec2 stairs(vec3 p, out vec4 f){ f=vec4(0.);
    const float run=1.55, rise=1.05, N=13.; vec2 q=vec2(5.6-p.x, p.y); float L=length(vec2(run,rise)); vec2 d=vec2(run,rise)/L;
    float zf=-5.6; float k0=clamp(floor(dot(q,d)/L),0.,N-1.); vec2 r=vec2(1e3,0.);
    for(int j=-1;j<=1;j++){ float k=clamp(k0+float(j),0.,N-1.); vec2 c=q-vec2(run,rise)*k;
      float b=sdBox(vec3(c.x-run*.5, c.y-rise+6., p.z+7.7), vec3(run*.5,6.,2.1), .03); if(b<r.x){ r=vec2(b, 8.); f=vec4(0.); if(c.y>rise-.16&&p.z>zf-.05) f.x=step(abs(c.y-rise+.16),.03); }
      float ru=sdBox(vec3(c.x-run*.5+.02, c.y-rise-.03, p.z+7.7), vec3(run*.5+.03,.06,1.15), .03); if(ru<r.x){ r=vec2(ru,3.); f=vec4(0.); }
      vec3 bc=vec3(c.x-run*.5, c.y-rise, p.z-zf+.28); float ba=max(length(bc.xz)-.095-.05*smoothstep(.5,.0,abs(fract(bc.y*.42)-.5)), abs(bc.y-1.55)-1.60); if(ba<r.x){ r=vec2(ba,14.); f=vec4(0.); } }
    vec2 a=vec2(run*.2,rise+3.05), b2=vec2(run*N,rise*N+3.05); vec2 pa=vec2(q.x,q.y)-a, ba=b2-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); vec2 hd=pa-ba*h; float hr=length(vec2(length(hd), p.z-zf+.28))-.21; if(hr<r.x){ r=vec2(hr,14.); f=vec4(0.); }
    vec3 np=p-vec3(5.6+.35,0.,zf-.28); float nw=min(sdBox(np-vec3(0.,2.3,0.), vec3(.34,2.35,.34), .05), length(np-vec3(0.,5.05,0.))-.46); if(nw<r.x){ r=vec2(nw,14.); f=vec4(0.); }
    return r; }
  vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec4 g; vec2 r=vec2(p.y,11.), q;
    { vec2 t=floor((p.xz+vec2(100.,100.))/2.7); if(mod(t.x+t.y,2.)<.5) r.y=3.; if(pud.z>0.){ vec2 pu=(p.xz-pud.xy)/vec2(2.5,1.9); float rp=length(pu)+.08*sin(atan(pu.y,pu.x)*5.); for(int i=0;i<4;i++){ vec2 st=(p.xz-pud.xy-vec2(3.0+1.9*float(i),.9*(mod(float(i),2.)-.5)))/vec2(.85,.40); rp=min(rp,length(st)+.25); } if(rp<1.) r.y=6.; if(abs(rp-1.)<.07||abs(rp-.62)<.03) f.x=1.; } }
    float wa=p.z+9.9; if(wa<r.x){ r=vec2(wa,13.); f=vec4(0.); if(p.y<.55||abs(p.y-.62)<.05) f.x=step(abs(p.y-.62),.05); }
    if(p.z<-3.){ q=stairs(p,g); if(q.x<r.x){ r=q; f=g; } }
    // the clock
    { vec3 c=p-vec3(9.6,0.,-8.9); float b=sdBox(c-vec3(0.,4.6,0.),vec3(1.05,4.6,.75),.06); b=min(b,sdBox(c-vec3(0.,10.6,.1),vec3(1.35,1.5,.9),.10)); b=min(b,sdEll(c-vec3(0.,12.15,.05),vec3(1.2,.55,.75))); if(b<r.x){ r=vec2(b,14.); f=vec4(0.); if(c.z>.7){ vec2 d=c.xy-vec2(0.,10.6); float R=length(d); if(R<1.02) r.y=12.; if(abs(R-1.02)<.05) f.x=1.; vec2 mh=sheetZ<-100.?vec2(-.866,-.50):vec2(.866,.50), hh=sheetZ<-100.?vec2(-.643,.766):vec2(-.819,.574);          // ten past ten, and then twenty to eleven
      float a1=abs(dot(d,vec2(mh.y,-mh.x))), a2=dot(d,mh); if(R<.80&&a1<.05&&a2>0.) r.y=6.; float b1=abs(dot(d,vec2(hh.y,-hh.x))), b2=dot(d,hh); if(R<.52&&b1<.065&&b2>0.) r.y=6.; if(R<.94&&R>.82&&abs(sin(atan(d.y,d.x)*6.))<.16) r.y=6.; if(abs(c.x)>.70&&abs(c.x)<.76&&c.y<8.4&&c.y>.9) f.x=1.; } } }
    ${''}
    BODYHERE
    return r; }`;
  // the old man under his sheet, across the front of the picture, and his slippers
  // inside the van, looking out of its back doors past the old man's feet; the yard, the car and its headlamps beyond
  const VAN = `
  vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec2 r=vec2(1e3,0.);
    if(p.z>-9.){
      vec3 q=p-vec3(0.,6.2,6.5); vec3 e=abs(q)-vec3(5.5,6.4,9.); float inn=-max(max(e.x,e.y),(p.z<-1.?-1e3:-1e3)); inn=min(5.5-abs(q.x), min(p.y+.2, 12.6-p.y)); float ribs=.10*smoothstep(.75,.95,abs(sin(p.z*1.05)))*step(5.,abs(q.x)); inn-=ribs; float sh=max(inn, -(p.z+1.2)); if(p.z>-1.6){ sh=inn; if(p.z<-1.2) sh=max(inn,-1.2-p.z); r=vec2(max(sh,.0005+0.*p.x),14.); if(p.z<-1.2) r.x=length(vec2(max(inn,0.),-1.2-p.z)); } else r.x=length(vec2(max(inn,0.),-1.2-p.z));
      // the open doors, seen edge on
      float dr=min(sdBox(p-vec3(-6.4,6.2,-4.2),vec3(.16,6.3,3.),.05), sdBox(p-vec3(6.4,6.2,-4.2),vec3(.16,6.3,3.),.05)); if(dr<r.x) r=vec2(dr,14.);
    }
    // the sheet: feet towards the doors
    if(p.z>-3.){ vec3 c=p-vec3(vanX,0.,0.); for(int i=0;i<2;i++){ float sg=float(i)*2.-1.; vec3 q=c-vec3(sg*.72,1.62,1.25); q.xy*=rot(sg*.20); q.yz*=rot(-.10); float fo=smin(sdCone(q,vec3(0.,-.05,1.4),vec3(0.,.0,.15),.42,.40), sdCone(q,vec3(0.,-.02,.05),vec3(.0,1.32,.04),.40,.40), .22); fo=smax(fo, -(sdEll(q-vec3(-sg*.42,.62,-.10),vec3(.20,.40,.34))), .16);
          for(int k=0;k<5;k++){ float u=float(k)/4.; vec3 to=vec3(-sg*(.34-.66*u), 1.72-.30*u*u, .02); float tr=mix(.185,.095,smoothstep(0.,.35,u)); fo=smin(fo, sdCap(q, vec3(to.x*.94,1.30-.12*u,.04), to, tr), .055); }
          if(fo<r.x){ r=vec2(fo*.8,1.); f=vec4(0.); } }
        { vec3 q=c-vec3(-.98,2.22,.62); q.xy*=rot(.22); q.yz*=rot(-.25); float tg=sdBox(q-vec3(0.,-.36,0.),vec3(.25,.40,.018),.01); if(tg<r.x){ r=vec2(tg,2.); f=vec4(0.); if(q.z>0.&&(abs(q.y+.30)<.018||abs(q.y+.42)<.018||abs(q.y+.54)<.018)&&abs(q.x)<.17) f.x=1.; } float st=sdCap(c,vec3(-.98,2.20,.62),vec3(-.62,3.02,1.02),.022); if(st<r.x){ r=vec2(st,2.); f=vec4(0.); } }
        float m=sdCone(c,vec3(-.62,1.70,2.9),vec3(-.6,1.75,8.),.72,.95); m=smin(m, sdCone(c,vec3(.66,1.70,2.9),vec3(.6,1.75,8.),.72,.95), .55); m=smin(m, sdEll(c-vec3(0.,1.9,10.5),vec3(1.7,1.35,3.6)), .7);
      float fo=.075*sin(c.z*2.1+c.x*2.6+1.6*sin(c.z*.9))+.05*sin(c.x*5.5+c.z*1.1); m-=fo; float dp=max(abs(c.x)-2.0-.12*sin(c.z*3.), max(abs(c.y-1.05)-.85, -c.z+2.25+.12*sin(c.x*4.))); m=smin(m, dp, .5); if(m<r.x){ r=vec2(m*.7,2.); f=vec4(0.); }
      float st=sdBox(c-vec3(0.,.55,7.),vec3(2.05,.10,6.6),.05); if(st<r.x){ r=vec2(st,9.); f=vec4(0.); } }
    // the yard
    if(p.z<-1.){ float g=p.y+3.4+.03*sin(p.x*2.1)*sin(p.z*1.7); if(g<r.x){ r=vec2(g*.9,3.); f=vec4(0.); }
      vec3 k=p-vec3(-15.,-3.4,-108.); if(length(k)<26.){ float b=sdBox(k-vec3(0.,4.2,0.),vec3(4.6,1.9,9.5),1.); b=smin(b,sdBox(k-vec3(0.,7.6,2.4),vec3(4.1,2.2,5.6),1.1),.4); for(int i=0;i<2;i++){ float sx=float(i)*2.-1.; b=min(b,length((k-vec3(sx*4.4,2.,6.2))*vec3(1.6,1.,1.))-2.1); float hl=length(k-vec3(sx*3.1,5.0,10.2))-1.05; if(hl<r.x){ r=vec2(hl,12.); f=vec4(0.); } } if(b<r.x){ r=vec2(b,3.); f=vec4(0.); } } }
    return r; }`;
  // the yard, side on: the van's open back at the right with the old man's bare feet and their label; the car and its lamps far off left
  const YARD = `
  vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec2 r=vec2(1e3,0.);
    float g=p.y+.85+.04*sin(p.x*1.9+sin(p.z*.7))*sin(p.z*1.3); r=vec2(g*.9,3.); { vec2 pu=(p.xz-vec2(-.6,.6))/vec2(3.4,2.6); float rp=length(pu)+.06*sin(atan(pu.y,pu.x)*5.); if(rp<1.) r.y=6.; if(abs(rp-1.)<.035||abs(rp-.72)<.020||abs(rp-.40)<.018) f.x=1.; }
    // the van: a box with its back open
    { vec3 q=p-vec3(6.9,8.6,-12.4); float bx=sdBox(q,vec3(5.6,6.0,8.),.25); if(bx<2.5){ float ho=sdBox(q-vec3(0.,.35,3.),vec3(5.05,5.05,8.),.12); float sh=max(bx,-ho); if(sh<r.x){ r=vec2(sh,14.); f=vec4(0.); } float rb=max(abs(fract(p.z*.42)-.5)*2.38-.22, sdBox(q-vec3(0.,.35,0.),vec3(5.2,5.2,7.6),.1)); rb=max(rb,-sdBox(q-vec3(0.,.35,3.),vec3(4.85,4.85,8.),.1)); if(rb<r.x){ r=vec2(rb,14.); f=vec4(0.); } } else if(bx<r.x) r=vec2(bx,14.);
      float bu=sdBox(p-vec3(6.9,2.5,-4.1),vec3(5.9,.32,.32),.12); if(bu<r.x){ r=vec2(bu,18.); f=vec4(0.); } }
    // the stretcher, the sheet, the feet
    { vec3 c=(p-vec3(feet.x,feet.y,feet.z))/feet.w; float bd=sdBox(c-vec3(0.,.6,-3.),vec3(2.6,2.4,5.),.1); if(bd<.6){ vec2 rr=vec2(1e3,0.); vec4 ff=vec4(0.);
        for(int i=0;i<2;i++){ float sg=float(i)*2.-1.; vec3 q=c-vec3(sg*.66,.40,0.); q.xy*=rot(-sg*.20); q.yz*=rot(.10); vec2 e=vec2(-sg*q.x,q.y);          // e.x: + is the big toe's side
          float ba=length((e-vec2(.02,1.0))/vec2(1.38,1.))-.315; float so=smin(length(e-vec2(-.01,.02))-.315, max(abs(e.x-(-.07))-.215,abs(e.y-.5)-.5), .16); so=smin(so,ba,.16); so=smax(so,-(length(e-vec2(.55,.46))-.33),.10);
          float tt=1e3; vec2 tc[5]=vec2[5](vec2(.285,1.50),vec2(.045,1.575),vec2(-.125,1.50),vec2(-.265,1.395),vec2(-.385,1.265)); float tr[5]=float[5](.165,.108,.098,.090,.082);
          for(int k=0;k<5;k++){ vec2 b0=vec2(tc[k].x*.93,tc[k].y-.27), pa=e-b0, bb=tc[k]-b0; float h=clamp(dot(pa,bb)/dot(bb,bb),0.,1.); tt=min(tt, length(pa-bb*h)-tr[k]*mix(.80,1.,h)); }
          float d2=min(so,tt); vec2 w=vec2(d2+.09, abs(q.z+.02)-.17); float fo=min(max(w.x,w.y),0.)+length(max(w,0.))-.09; fo=smin(fo, sdCone(q,vec3(0.,.0,-.25),vec3(0.,.10,-1.9),.30,.44), .16);
          if(fo<rr.x){ rr=vec2(fo,1.); ff=vec4(0.); if(q.z>0.&&tt<.02&&so<.10&&abs(tt-so)<.030) ff.x=1.; if(q.z>0.&&e.y>1.30){ float n2=1e3,n1a=1e3; for(int k=0;k<5;k++){ float dd=length((e-tc[k])*vec2(1.,.6))-tr[k]; if(dd<n1a){ n2=n1a; n1a=dd; } else n2=min(n2,dd); } if(n2-n1a<.030) ff.x=1.; } } }
        { vec3 q=c-vec3(-.62,1.72,.34); q.xy*=rot(-.20); q.yz*=rot(-.12); float tg=sdBox(q-vec3(0.,-.50,0.),vec3(.27,.40,.016),.01); if(tg<rr.x){ rr=vec2(tg,2.); ff=vec4(0.); if(q.z>0.&&abs(q.x)<.18&&(abs(q.y+.38)<.02||abs(q.y+.52)<.02||abs(q.y+.66)<.02)) ff.x=1.; } float st=sdCap(c,vec3(-.62,1.62,.35),vec3(-.44,1.86,.27),.024); st=min(st, sdCap(c,vec3(-.44,1.86,.27),vec3(-.24,1.80,.22),.026)); st=min(st, sdCap(c,vec3(-.44,1.86,.27),vec3(-.62,1.90,.18),.026)); if(st<rr.x){ rr=vec2(st,2.); ff=vec4(0.); } }
        float m=sdCone(c,vec3(-.62,.62,-1.4),vec3(-.6,.7,-7.),.62,.95); m=smin(m, sdCone(c,vec3(.62,.62,-1.4),vec3(.6,.7,-7.),.62,.95), .6); m-=.05*sin(c.x*5.+c.z*2.)+.04*sin(c.x*9.); float dp=max(abs(c.x)-1.75-.10*sin(c.y*5.+c.z*3.), max(abs(c.y-.02)-.72, c.z+.95+.10*sin(c.x*5.))); m=smin(m,dp,.35); if(m<rr.x){ rr=vec2(m*.75,2.); ff=vec4(0.); }
        float st2=sdBox(c-vec3(0.,-.34,-3.2),vec3(1.95,.09,3.1),.04); if(st2<rr.x){ rr=vec2(st2,9.); ff=vec4(0.); }
        rr.x*=feet.w; if(rr.x<r.x){ r=rr; f=ff; } } else { bd=bd*feet.w; if(bd<r.x) r=vec2(bd,2.); } }
    // the police car, side on, with somebody sitting in the back of it
    { vec3 k=p-vec3(car.x,-.85,car.z); float bb=sdBox(k-vec3(0.,5.4,0.),vec3(10.5,6.,5.5),.5); if(bb<1.){ k.xz*=rot(car.w); float b=sdBox(k-vec3(0.,3.5,0.),vec3(9.4,2.1,3.3),1.0); b=smin(b,sdBox(k-vec3(.9,7.2,0.),vec3(5.6,2.3,2.9),1.5),.5); if(b<r.x){ r=vec2(b,3.); f=vec4(0.); if(k.z>1.){ vec2 w1=abs(k.xy-vec2(3.6,7.2))-vec2(2.0,1.25), w2=abs(k.xy-vec2(-1.5,7.2))-vec2(2.1,1.25); float a1=max(w1.x,w1.y), a2=max(w2.x,w2.y); if(a1<0.){ r.y=12.; vec2 m=k.xy-vec2(3.7,6.9); float he=min(min(length((m-vec2(0.,.42))/vec2(.50,.60))-1., length((m-vec2(0.,-1.02))/vec2(1.28,.90))-1.), min(max(abs(m.x)-.25,abs(m.y+.25)-.4), length((m-vec2(.04,.95))/vec2(.62,.21))-1.)); if(he<0.) r.y=6.; } if(a2<0.) r.y=6.; if(abs(a2)<.09||abs(k.y-4.5)<.07||(abs(k.x-1.05)<.07&&k.y<8.4&&k.y>1.9)) f.x=1.; } }
        float wh=max(length(vec2(abs(k.x)-5.7,k.y-1.55))-1.55,abs(k.z-2.6)-.9); if(wh<r.x){ r=vec2(wh,3.); f=vec4(0.); if(abs(length(vec2(abs(k.x)-5.7,k.y-1.55))-.80)<.09) f.x=1.; } float la=sdBox(k-vec3(.8,9.85,0.),vec3(.75,.42,.5),.15); if(la<r.x){ r=vec2(la,12.); f=vec4(0.); } float hl=length(k-vec3(-9.3,4.3,1.9))-.62; if(hl<r.x){ r=vec2(hl,12.); f=vec4(0.); } } else if(bb<r.x) r=vec2(bb,3.); }
    return r; }`;
  // the old man under his sheet, his bare feet out of the end of it, soles towards us and toes apart: the same feet as in the van
  const FT = YARD.slice(YARD.indexOf('for(int i=0;i<2;i++){ float sg=float(i)*2.-1.; vec3 q=c-vec3(sg*.66'), YARD.indexOf('{ vec3 q=c-vec3(-.62,1.72,.34)')).replace('vec3 q=c-vec3(sg*.66,.40,0.); q.xy*=rot(-sg*.20);', 'vec3 q=c-vec3(sg*.56,.40,0.); q.xy*=rot(sg*.24);');
  const LYING = (at, sc) => `{ vec3 c=(p-${at})/${sc}; float bd=sdBox(c-vec3(0.,1.3,-3.3),vec3(3.7,2.9,5.4),.1); if(bd<.6){ vec2 rr=vec2(1e3,0.); vec4 ff=vec4(0.); ${FT}
        float m=smin(sdCone(c,vec3(-.64,.52,-1.5),vec3(-.66,.72,-4.3),.58,.88), sdCone(c,vec3(.64,.52,-1.5),vec3(.66,.72,-4.3),.58,.88), .55); m=smin(m, sdEll(c-vec3(0.,1.0,-5.5),vec3(1.95,1.75,1.9)), .8); m-=.045*sin(c.x*5.+c.z*2.)+.035*sin(c.x*9.);
        float hz=c.z+1.10+.17*sin(c.x*3.7+.6)+.09*sin(c.x*8.3); float dp=max(abs(c.x)-2.45-.18*sin(c.z*2.9)-.10*sin(c.z*6.7), max(c.y-.16-.10*sin(c.x*4.1+c.z*2.), hz)); m=smax(smin(m,dp,.50),hz-.05,.08);
        if(m<rr.x){ rr=vec2(m*.66,2.); ff=vec4(0.); if(gQ>.5){ vec2 g=c.xz; float fo=min(min(cut2(g,vec2(-.05,-1.35),vec2(.06,-2.5),vec2(-.04,-3.7),.055), cut2(g,vec2(-1.55,-1.25),vec2(-1.30,-2.3),vec2(-1.55,-3.6),.045)), min(cut2(g,vec2(1.60,-1.3),vec2(1.34,-2.2),vec2(1.62,-3.4),.045), min(cut2(g,vec2(-2.25,-2.1),vec2(-1.95,-3.1),vec2(-2.2,-4.4),.045), cut2(g,vec2(2.2,-2.0),vec2(2.0,-3.2),vec2(2.3,-4.3),.045)))); fo=min(fo, min(cut2(g,vec2(-.95,-1.2),vec2(-.80,-1.7),vec2(-.92,-2.2),.040), cut2(g,vec2(.62,-1.2),vec2(.74,-1.8),vec2(.60,-2.5),.040))); if(fo<0.) ff.x=1.; } }
        rr.x*=${sc}; if(rr.x<r.x){ r=rr; f=ff; } } else { bd*=${sc}; if(bd<r.x) r=vec2(bd,2.); } }`;
  window.SETS = { lying: LYING, yard: (b = 0) => ({ uni: 'uniform vec4 feet, car;', set: b ? YARD.replace('vec3 q=c-vec3(sg*.66,.40,0.); q.xy*=rot(-sg*.20);', 'vec3 q=c-vec3(sg*.60,.40,0.); q.xy*=rot(sg*.22);').replace('vec3 q=c-vec3(-.62,1.72,.34); q.xy*=rot(-.20);', 'vec3 q=c-vec3(-.60,1.50,.37); q.xy*=rot(-.06);').replace('sdCap(c,vec3(-.62,1.62,.35),vec3(-.44,1.86,.27),.024)', 'sdCap(c,vec3(-.60,1.42,.37),vec3(-.64,1.74,.30),.024)').replace('sdCap(c,vec3(-.44,1.86,.27),vec3(-.24,1.80,.22),.026)', 'sdCap(c,vec3(-.64,1.74,.30),vec3(-.46,1.84,.22),.026)').replace('sdCap(c,vec3(-.44,1.86,.27),vec3(-.62,1.90,.18),.026)', 'sdCap(c,vec3(-.64,1.74,.30),vec3(-.84,1.80,.20),.026)').replace('c.z+.95+.10*sin(c.x*5.)', 'c.z+1.45+.10*sin(c.x*5.)') : YARD }), van: () => ({ uni: 'uniform float vanX;', set: VAN }), hall: (body = true) => ({ uni: 'uniform float sheetZ; uniform vec3 pud;', set: HALL.replace('BODYHERE', body ? LYING('vec3(1.75,.02,sheetZ)', '1.06') : `for(int i=0;i<2;i++){ vec3 s=p-vec3(6.1+1.15*float(i),0.,sheetZ+1.6-.7*float(i)); s.xz*=rot(.55-.9*float(i)); float so=sdEll(s-vec3(0.,.22,0.),vec3(.48,.24,1.15)); so=min(so,smax(sdEll(s-vec3(0.,.36,.38),vec3(.50,.50,.82)),-sdEll(s-vec3(0.,.45,-.25),vec3(.34,.42,.75)),.05)); if(so<r.x){ r=vec2(so*.8,3.); f=vec4(0.); if(s.y>.5&&s.z<.1) r.y=2.; } }`) }) };
})();
