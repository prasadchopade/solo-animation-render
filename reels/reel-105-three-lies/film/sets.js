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
    { vec2 t=floor((p.xz+vec2(100.,100.))/2.7); if(mod(t.x+t.y,2.)<.5) r.y=3.; }
    float wa=p.z+9.9; if(wa<r.x){ r=vec2(wa,13.); f=vec4(0.); if(p.y<.55||abs(p.y-.62)<.05) f.x=step(abs(p.y-.62),.05); }
    if(p.z<-3.){ q=stairs(p,g); if(q.x<r.x){ r=q; f=g; } }
    // the clock
    { vec3 c=p-vec3(-7.6,0.,-8.9); float b=sdBox(c-vec3(0.,4.6,0.),vec3(1.05,4.6,.75),.06); b=min(b,sdBox(c-vec3(0.,10.6,.1),vec3(1.35,1.5,.9),.10)); b=min(b,sdEll(c-vec3(0.,12.15,.05),vec3(1.2,.55,.75))); if(b<r.x){ r=vec2(b,14.); f=vec4(0.); if(c.z>.7){ vec2 d=c.xy-vec2(0.,10.6); float R=length(d); if(R<1.02) r.y=12.; if(abs(R-1.02)<.05) f.x=1.; float a1=abs(dot(d,vec2(.80,-.60))), a2=dot(d,vec2(.60,.80)); if(R<.80&&a1<.05&&a2>0.) r.y=6.; float b1=abs(dot(d,vec2(-.50,-.866))), b2=dot(d,vec2(.866,-.50)); if(R<.52&&b1<.065&&b2>0.) r.y=6.; if(R<.94&&R>.82&&abs(sin(atan(d.y,d.x)*6.))<.16) r.y=6.; if(abs(c.x)>.70&&abs(c.x)<.76&&c.y<8.4&&c.y>.9) f.x=1.; } } }
    ${''}
    BODYHERE
    return r; }`;
  // the old man under his sheet, across the front of the picture, and his slippers
  const SHEET = `{ vec3 c=p-vec3(0.3,0.,sheetZ); float m=sdEll(c-vec3(-4.1,.95,0.),vec3(1.0,.95,.95)); m=smin(m,sdEll(c-vec3(-1.6,.85,0.),vec3(2.5,1.25,1.75)),.7); m=smin(m,sdEll(c-vec3(1.6,.65,0.),vec3(2.7,.95,1.4)),.8); m=smin(m,sdEll(c-vec3(4.7,.95,.35),vec3(.42,1.0,.48)),.35); m=smin(m,sdEll(c-vec3(4.7,.95,-.45),vec3(.42,1.0,.48)),.35);
      m-=.10*sin(c.x*2.3+c.z*1.7+sin(c.z*3.))+.06*sin(c.x*5.1-c.z*2.4); m=smin(m, p.y+.02+.0*c.x, .5)+.0; float sk=max(length(c.xz*vec2(.62,1.25))-3.9-.25*sin(atan(c.z,c.x)*9.),p.y-.9); m=max(m,sk*.6); if(m<r.x-.01){ r=vec2(m*.72,2.); f=vec4(0.); }
      for(int i=0;i<2;i++){ vec3 s=p-vec3(6.1+1.15*float(i),0.,sheetZ+1.6-.7*float(i)); s.xz*=rot(.55-.9*float(i)); float so=sdEll(s-vec3(0.,.22,0.),vec3(.48,.24,1.15)); so=min(so,smax(sdEll(s-vec3(0.,.36,.38),vec3(.50,.50,.82)),-sdEll(s-vec3(0.,.45,-.25),vec3(.34,.42,.75)),.05)); if(so<r.x){ r=vec2(so*.8,3.); f=vec4(0.); if(s.y>.5&&s.z<.1) r.y=2.; } } }`;
  // inside the van, looking out of its back doors past the old man's feet; the yard, the car and its headlamps beyond
  const VAN = `
  vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec2 r=vec2(1e3,0.);
    if(p.z>-9.){
      vec3 q=p-vec3(0.,6.2,6.5); vec3 e=abs(q)-vec3(5.5,6.4,9.); float inn=-max(max(e.x,e.y),(p.z<-1.?-1e3:-1e3)); inn=min(5.5-abs(q.x), min(p.y+.2, 12.6-p.y)); float ribs=.10*smoothstep(.75,.95,abs(sin(p.z*1.05)))*step(5.,abs(q.x)); inn-=ribs; float sh=max(inn, -(p.z+1.2)); if(p.z>-1.6){ sh=inn; if(p.z<-1.2) sh=max(inn,-1.2-p.z); r=vec2(max(sh,.0005+0.*p.x),14.); if(p.z<-1.2) r.x=length(vec2(max(inn,0.),-1.2-p.z)); } else r.x=length(vec2(max(inn,0.),-1.2-p.z));
      // the open doors, seen edge on
      float dr=min(sdBox(p-vec3(-6.4,6.2,-4.2),vec3(.16,6.3,3.),.05), sdBox(p-vec3(6.4,6.2,-4.2),vec3(.16,6.3,3.),.05)); if(dr<r.x) r=vec2(dr,14.);
    }
    // the sheet: feet towards the doors
    if(p.z>-3.){ vec3 c=p-vec3(vanX,0.,0.); float m=sdEll(c-vec3(-.55,2.35,1.0),vec3(.46,.92,.62)); m=min(m,sdEll(c-vec3(.62,2.30,1.15),vec3(.46,.90,.62))); m=smin(m, sdCone(c,vec3(-.5,1.75,1.5),vec3(-.6,1.75,8.),.62,.95), .55); m=smin(m, sdCone(c,vec3(.55,1.75,1.5),vec3(.6,1.75,8.),.62,.95), .55); m=smin(m, sdEll(c-vec3(0.,1.9,10.5),vec3(1.7,1.35,3.6)), .7);
      float fo=.075*sin(c.z*2.1+c.x*2.6+1.6*sin(c.z*.9))+.05*sin(c.x*5.5+c.z*1.1); m-=fo; float dp=max(abs(c.x)-2.0-.12*sin(c.z*3.), max(abs(c.y-1.05)-.85, -c.z+.35)); m=smin(m, dp, .5); if(m<r.x){ r=vec2(m*.7,2.); f=vec4(0.); }
      float st=sdBox(c-vec3(0.,.55,7.),vec3(2.05,.10,6.6),.05); if(st<r.x){ r=vec2(st,9.); f=vec4(0.); } }
    // the yard
    if(p.z<-1.){ float g=p.y+3.4+.03*sin(p.x*2.1)*sin(p.z*1.7); if(g<r.x){ r=vec2(g*.9,3.); f=vec4(0.); }
      vec3 k=p-vec3(-15.,-3.4,-108.); if(length(k)<26.){ float b=sdBox(k-vec3(0.,4.2,0.),vec3(4.6,1.9,9.5),1.); b=smin(b,sdBox(k-vec3(0.,7.6,2.4),vec3(4.1,2.2,5.6),1.1),.4); for(int i=0;i<2;i++){ float sx=float(i)*2.-1.; b=min(b,length((k-vec3(sx*4.4,2.,6.2))*vec3(1.6,1.,1.))-2.1); float hl=length(k-vec3(sx*3.1,5.0,10.2))-1.05; if(hl<r.x){ r=vec2(hl,12.); f=vec4(0.); } } if(b<r.x){ r=vec2(b,3.); f=vec4(0.); } } }
    return r; }`;
  window.SETS = { van: () => ({ uni: 'uniform float vanX;', set: VAN }), hall: (body = true) => ({ uni: 'uniform float sheetZ;', set: HALL.replace('BODYHERE', body ? SHEET : `for(int i=0;i<2;i++){ vec3 s=p-vec3(6.1+1.15*float(i),0.,sheetZ+1.6-.7*float(i)); s.xz*=rot(.55-.9*float(i)); float so=sdEll(s-vec3(0.,.22,0.),vec3(.48,.24,1.15)); so=min(so,smax(sdEll(s-vec3(0.,.36,.38),vec3(.50,.50,.82)),-sdEll(s-vec3(0.,.45,-.25),vec3(.34,.42,.75)),.05)); if(so<r.x){ r=vec2(so*.8,3.); f=vec4(0.); if(s.y>.5&&s.z<.1) r.y=2.; } }`) }) };
})();
