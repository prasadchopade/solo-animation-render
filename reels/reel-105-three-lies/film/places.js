// THREE LIES · the other places and the props. Each returns { uni, set, light } for STAGE.def. Units and materials as in cast.js.
(() => {
  const S = window.SETS;
  // a wall close behind somebody: a pool of lamplight, and (bars) the shadow of the banisters across it. wl: distance, bars, pool x, y
  S.wall = () => ({ hatch: 'if(ob==40.) dH=vec3(.62,.03,.08);', uni: 'uniform vec4 wl;', set: 'vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); return vec2(p.z+wl.x,13.); }',
    light: `float gobo(vec3 p){ if(p.z>-wl.x+.05) return 1.; float d=length((p.xy-wl.zw)*vec2(1.,.82)); float b=smoothstep(.13,.19,abs(fract((p.x*.66+p.y*.24)*1.05)-.5)); return smoothstep(4.3,1.5,d)*1.35*mix(1.,b,wl.y); }` });

  // the altar: one tall window behind the vicar, two candles, and his book
  S.altar = () => ({ uni: 'uniform vec4 bk;', set: `
    float archD(vec2 q,float w,float h){ float c=w*.75; if(q.y<h) return max(abs(q.x)-w,-q.y); return length(vec2(abs(q.x)+c,q.y-h))-(w+c); }
    vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec2 r=vec2(p.z+6.2,13.); { vec2 q=p.xy-vec2(0.,-2.6); float a=archD(q,2.15,4.3); if(a<0.){ r.y=12.; if(abs(fract((q.x+q.y)*.78)-.5)<.045||abs(fract((q.x-q.y)*.78)-.5)<.045||abs(q.x)<.055||a>-.10) r.y=6.; } else if(a<.34) f.x=step(.26,a); if(a>=.34&&abs(p.x)>3.4&&abs(abs(p.x)-4.1)<.05) f.x=1.; }
      for(int i=0;i<2;i++){ float sx=float(i)*2.-1.; vec3 q=p-vec3(sx*3.05,0.,-4.6); float st=max(length(q.xz)-.10-.06*step(abs(q.y+1.2),.12),abs(q.y+2.2)-2.5); if(st<r.x){ r=vec2(st,9.); f=vec4(0.); } float ca=max(length(q.xz)-.15,abs(q.y-.95)-.65); if(ca<r.x){ r=vec2(ca,2.); f=vec4(0.); } float fl=sdEll(q-vec3(0.,1.92,0.),vec3(.10,.26,.10)); if(fl<r.x){ r=vec2(fl,12.); f=vec4(0.); } }
      { vec3 q=p-bk.xyz; q.yz*=rot(.62); for(int i=0;i<2;i++){ float sx=float(i)*2.-1.; vec3 k=q-vec3(sx*.50,0.,0.); k.xy*=rot(sx*.20); float pg=sdBox(k,vec3(.49,.06,.66),.03), co=sdBox(k-vec3(0.,-.10,0.),vec3(.54,.035,.71),.02); if(co<r.x){ r=vec2(co,3.); f=vec4(0.); } if(pg<r.x){ r=vec2(pg,2.); f=vec4(0.); if(k.y>0.&&abs(k.x)<.36&&abs(k.z)<.50&&abs(fract(k.z*6.5)-.5)<.14) f.x=1.; } } }
      return r; }` });

  // the congregation: everybody, in rows, looking the same way. cr: yaw before, yaw after, how far the turn has gone, pitch
  S.crowd = () => ({ uni: 'uniform vec4 cr;', set: `
    vec2 sitter(vec3 q, float h, float h2, float him, out vec4 f){ f=vec4(0.); float b=length(q-vec3(0.,-.5,0.))-2.1; if(b>.5) return vec2(b+.3,0.);
      vec3 w=q; float yw=mix(cr.x,cr.y,smoothstep(0.,1.,cr.z*1.8-h*.8))+(h2-.5)*.16; float c=cos(yw), s=sin(yw); q=vec3(c*q.x-s*q.z, q.y, s*q.x+c*q.z); float cp=cos(cr.w), sp=sin(cr.w); q=vec3(q.x, cp*q.y-sp*q.z, sp*q.y+cp*q.z); vec3 a=vec3(abs(q.x),q.yz);
      float d=smin(sdEll(q-vec3(0.,.24,-.08),vec3(.68,.74,.80)), sdEll(q-vec3(0.,-.26,.10),vec3(.50+.08*h2,.74,.56)), .2); d=smin(d, sdCone(q,vec3(0.,.06,.60),vec3(0.,-.24,.80+.08*h),.05,.085), .06); d=smin(d, sdCone(q,vec3(0.,-.6,-.1),vec3(0.,-1.4,-.15),.32,.36), .12); vec2 r=vec2(d,1.);
      if(q.z>.2){ float e=length((a.xy-vec2(.25,.02))/vec2(.125,.075)); if(e<1.) r.y= length(a.xy-vec2(.25,.02))<.062?6.:5.; if(abs(e-1.)<.22) f.x=1.; float br=max(abs(q.y-.20-.10*h+.14*abs(a.x-.25))-.026,abs(a.x-.26)-.15); if(br<0.) f.x=1.; float mo=max(abs(q.y+.50-.05*(h-.5)*q.x*q.x*20.)-.022,a.x-.15); if(mo<0.) f.x=1.; }
      if(him>.5){ if(q.z>.15&&length((q.xy-vec2(.33,-.21)))<.062) r.y=6.; float t=sdEll(q-vec3(0.,.38,-.08),vec3(.80,.70,.94)); t=max(t,-(q.y-.34)); t=min(t, sdEll(q-vec3(0.,.35,.86),vec3(.54,.060,.56))); if(t<r.x){ r=vec2(t,3.); f=vec4(0.); if(abs(q.y-.40)<.018) f.x=1.; } }
      else if(h<.20){ float t=sdEll(a-vec3(.66,.06,-.26),vec3(.16,.34,.44)); if(t<r.x){ r=vec2(t,10.); f=vec4(0.); } }
      else if(h<.44){ float t=sdEll(q-vec3(0.,.32,-.16),vec3(.76,.80,.88)); t=max(t,-(q.y-.50+.95*smoothstep(.5,-.1,q.z))); if(t<r.x){ r=vec2(t,4.); f=vec4(0.); } }
      else if(h<.64){ float t=sdEll(q-vec3(0.,.40,-.06),vec3(.82,.74,.92)); t=max(t,-(q.y-.20-.12*q.x)); if(t<r.x){ r=vec2(t,h2<.5?3.:2.); f=vec4(0.); if(abs(q.y-.34-.12*q.x)<.05) f.x=1.; } }
      else if(h<.82){ float t=sdEll(q-vec3(0.,.28,-.20),vec3(.84,.86,.90)); t=max(t,-(q.y-.46+1.1*smoothstep(.45,-.05,q.z))); t=min(t,length(q-vec3(0.,.55,-.95))-.36); if(t<r.x){ r=vec2(t,h2<.4?10.:4.); f=vec4(0.); } }
      else { float t=min(max(length(q.xz)-1.12,abs(q.y-.46-.10*q.x)-.045), sdEll(q-vec3(0.,.62,-.02),vec3(.66,.50,.70))); if(t<r.x){ r=vec2(t,3.); f=vec4(0.); if(abs(q.y-.62-.10*q.x)<.055) r.y=2.; } }
      float bo=sdEll(w-vec3(0.,-2.05,-.1),vec3(1.20,1.0,.74)); if(bo<r.x){ r=vec2(bo,3.); f=vec4(0.); if(w.z>0.&&abs(w.x)<.26*(w.y+2.0)&&w.y<-.8) r.y=2.; if(h2>.6&&w.z>0.&&abs(w.x)<.07&&w.y<-1.15) r.y=3.; } return r; }
    vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec2 r=vec2(1e3,0.); float row=clamp(floor(-p.z/3.1+.5),0.,6.);
      for(int a=-1;a<=1;a++){ float k=row+float(a); if(k<0.||k>6.) continue; float off=mod(k,2.)*1.30, col=floor((p.x-off)/2.6+.5); vec2 id=vec2(col,k); float h=h21(id*1.71+vec2(5.3,2.1)), h2=h21(id*3.37+9.7); vec4 g; float him=(k==1.&&col==0.)?1.:0.; vec2 q=sitter(p-vec3(col*2.6+off+(h2-.5)*.3, k*1.12+(h-.5)*.4, -k*3.1), h, h2, him, g); if(q.x<r.x){ r=q; f=g; }
        float pw=sdBox(p-vec3(0.,k*1.12-2.45,-k*3.1+1.15),vec3(40.,.62,.10),.05); if(pw<r.x){ r=vec2(pw,14.); f=vec4(0.); if(abs(p.y-(k*1.12-1.98))<.03) f.x=1.; } }
      r.x*=.8; return r; }` });

  // the big house, far off in the rain. hz: distance, doorway open (0..1), somebody standing in it (0..1), x of the door
  S.house = () => ({ uni: 'uniform vec4 hz; uniform float hy;', set: `
    vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec2 r=vec2(p.z+hz.x,3.); vec2 q=p.xy-vec2(hz.w,hy); float roof=min(6.6-abs(q.x+5.2)*.85, 0.)*0.; float g1=7.4-abs(q.x+5.6)*1.05, g2=6.4-abs(q.x-5.2)*1.05, fl=4.4; float top=max(max(abs(q.x+5.6)<2.9?g1:-9.,abs(q.x-5.2)<2.4?g2:-9.), abs(q.x)<8.5?fl:-9.); float ch=max(abs(q.x+2.1)-.42,q.y-6.6);
      if(q.y>top&&ch>0.){ r=vec2(1e3,0.); return r; }
      float e=top-q.y; if(e<.09&&ch>.0) f.x=1.; if(abs(ch)<.05&&q.y>fl) f.x=1.;
      // windows, two of them lit
      vec2 c=vec2(floor(q.x/2.6+.5),floor((q.y-.6)/2.9+.5)); vec2 w=q-vec2(c.x*2.6,c.y*2.9+.6); if(abs(c.x)<3.5&&abs(c.y)<1.5&&!(abs(c.x)<.5&&c.y<.5)){ vec2 a=abs(w)-vec2(.55,.86); float d=max(a.x,a.y); bool lit=(c.x==-2.&&c.y==1.)||(c.x==2.&&c.y==0.); if(d<0.){ r.y=lit?12.:3.; if(min(abs(w.x),abs(w.y-.15))<.045) r.y=6.; } if(abs(d)<.055&&!lit) f.x=1.; }
      // the front door, its step, and whoever's in it
      { vec2 d=q-vec2(0.,-1.6); vec2 a=abs(d)-vec2(.92,1.75); float b=max(a.x,a.y); if(b<0.){ r.y=hz.y>.5?12.:3.; if(hz.z>.5){ vec2 m=d-vec2(.05,0.); float man=min(length(m-vec2(0.,.62))-.23, min(max(abs(m.x)-.40+.10*smoothstep(-.2,.35,m.y),abs(m.y+.35)-.72), max(abs(abs(m.x)-.16)-.13,abs(m.y+1.35)-.45))); man=min(man, max(abs(m.y-.78)-.03,abs(m.x)-.34)); man=min(man, max(abs(m.x)-.19,abs(m.y-.93)-.15)); if(man<0.) r.y=6.; } } if(abs(b)<.07) f.x=1.; if(abs(d.y+1.90)<.10&&abs(d.x)<1.5) f.x=1.; if(hz.y>.5&&d.y<-1.95&&abs(d.x)<.95+.62*(-1.95-d.y)){ float st=abs(fract((d.y+.02*sin(d.x*9.))*2.3)-.5); if(st>.17+.05*(-1.95-d.y)) r.y=12.; } if(hz.y>.5&&length(vec2(d.x,(d.y-2.35)*1.3))<.24) r.y=12.; }
      return r; }` });

  // a stopwatch. dl: place and size, then its three rows; dh: the hand's angle in turns
  S.dial = (more = '') => ({ uni: 'uniform vec4 dl[4]; uniform float dh, press;', set: `
    vec2 dialMap(vec3 p, out vec4 f){ f=vec4(0.); vec3 q=(p-dl[0].xyz)/dl[0].w; q=vec3(dot(dl[1].xyz,q),dot(dl[2].xyz,q),dot(dl[3].xyz,q)); float bd=length(q)-1.9; if(bd>.5) return vec2((bd+.2)*dl[0].w,0.); vec2 r=vec2(1e3,0.); float R=length(q.xy);
      float ca=max(R-1.17,abs(q.z)-.15); ca=smax(ca,-max(R-1.03,.08-q.z),.02); if(ca<r.x) r=vec2(ca,9.); float fa=max(R-1.05,abs(q.z-.05)-.03); if(fa<r.x){ r=vec2(fa,12.); float a=atan(q.x,q.y)/6.28318; float m=abs(fract(a*60.+.5)-.5)/60.*6.28318*R, M=abs(fract(a*12.+.5)-.5)/12.*6.28318*R; if((R>.90&&R<.985&&m<.014)||(R>.80&&R<.985&&M<.030)) r.y=6.;
        float ha=dh*6.28318; vec2 hd=vec2(sin(ha),cos(ha)); float al=dot(q.xy,hd), pe=abs(dot(q.xy,vec2(hd.y,-hd.x))); if((al>-.20&&al<.84&&pe<.034-.020*max(al,0.))||R<.075) r.y=6.; }
      float cr=max(length(q.xz)-.15-.012*sin(atan(q.z,q.x)*14.),abs(q.y-1.40+press*.07)-.13); if(cr<r.x) r=vec2(cr,9.); float nk=max(length(q.xz)-.09,abs(q.y-1.22)-.10); if(nk<r.x) r=vec2(nk,9.); float rg=length(vec2(length(q.xy-vec2(0.,1.50))-.30,q.z))-.040; if(rg<r.x) r=vec2(rg,9.); r.x*=dl[0].w*.85; return r; }
    ${more || 'vec2 setMap(vec3 p, out vec4 f){ return dialMap(p,f); }'}` });

  // the same stopwatch, held up in the hall: the stairs, the sheet and the slippers behind it
  S.dialHall = () => { const h = S.hall(true); return { uni: 'uniform vec4 dl[4]; uniform float dh, press;' + h.uni, set: h.set.replace('vec2 setMap(', 'vec2 hallMap(') + S.dial('vec2 setMap(vec3 p, out vec4 f){ vec4 g; vec2 a=dialMap(p,f), b=hallMap(p,g); if(b.x<a.x){ a=b; f=g; } return a; }').set }; };

  // a police car, side on and close: its flank, its roof, and one window, wound down
  S.window = () => ({ uni: '', set: `
    vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec3 q=p-vec3(0.,-.55,1.0); float top=q.y-2.05+.035*q.x*q.x; float bo=smax(abs(q.z)-.16,top,.25); vec2 h=q.xy-vec2(0.,.20); h.x+=.10*h.y; vec2 hb=abs(h)-vec2(1.70,1.02); float ho=length(max(hb,0.))+min(max(hb.x,hb.y),0.)-.36; vec2 r=vec2(smax(bo,-ho,.05),3.);
      if(q.z>.0){ if(abs(ho-.13)<.024) f.x=1.; if(abs(q.y+1.70)<.022||abs(q.y+1.84)<.014) f.x=1.; if(q.y<-1.70&&abs(abs(q.x)-2.62)<.020) f.x=1.; }
      float hd=sdBox(q-vec3(1.62,-2.12,.24),vec3(.44,.085,.10),.05); if(hd<r.x){ r=vec2(hd,9.); f=vec4(0.); }
      float st=sdBox(p-vec3(.2,-2.6,-3.0),vec3(2.6,2.6,.5),.4); if(st<r.x){ r=vec2(st,18.); f=vec4(0.); if(abs(fract(p.x*.8)-.5)<.03) f.x=1.; } return r; }` });

  // the front door from inside: dr: half-width, top, how far the leaf is open (radians), distance
  S.door = (extra = '') => ({ uni: 'uniform vec4 dr;', set: `
    vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); float zw=p.z+dr.w; float re=max(abs(p.x)-dr.x,p.y-dr.y); float wa=max(abs(zw)-.18,-re); vec2 r=vec2(wa,13.); float tr=max(abs(re)-.20,abs(zw)-.30); if(tr<r.x){ r=vec2(tr,14.); if(abs(abs(re)-.10)<.02&&zw>0.) f.x=1.; }
      vec3 q=p-vec3(-dr.x,0.,-dr.w+.18); q.xz*=rot(-dr.z); float le=sdBox(q-vec3(dr.x,dr.y-6.,0.),vec3(dr.x,6.,.10),.03); if(le<r.x){ r=vec2(le,14.); f=vec4(0.); vec2 u=vec2(abs(q.x-dr.x)-.62*dr.x*.5-.18, abs(fract((q.y-dr.y)*.36)-.5)/.36-.95); float pn=max(abs(abs(q.x-dr.x)-dr.x*.46)-dr.x*.30,u.y); if(abs(pn)<.035) f.x=1.; }
      ${extra} return r; }`,
    light: 'float gobo(vec3 p){ if(p.z>-dr.w+.4) return 1.; return smoothstep(7.5,2.6,length(p.xy-vec2(0.,.4)))*1.25; }' });

  // the police car, close: its flank, its roof, one door open. ca: where, and the door's angle
  S.car = () => ({ uni: 'uniform vec4 ca;', set: `
    vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec3 k=p-ca.xyz; vec2 r=vec2(1e3,0.); float b=sdBox(k-vec3(0.,-1.5,0.),vec3(6.5,1.75,1.7),.7); b=smin(b,sdBox(k-vec3(.6,.95,-.1),vec3(3.6,1.55,1.45),.85),.35); float wi=max(sdBox(k-vec3(.9,1.05,1.4),vec3(2.7,.80,.5),.30), -.0-k.z+.0); b=smax(b,-wi,.05);
      if(b<r.x){ r=vec2(b,3.); if(abs(k.y+.12)<.035&&k.z>1.2) f.x=1.; } float in_=sdBox(k-vec3(.9,1.05,.6),vec3(2.8,.9,.4),.1); if(in_<r.x){ r=vec2(in_,6.); f=vec4(0.); }
      for(int i=0;i<2;i++){ vec3 w=k-vec3(float(i)*8.6-4.1,-3.0,1.35); float ty=max(length(w.xy)-1.25,abs(w.z)-.34); if(ty<r.x){ r=vec2(ty,3.); f=vec4(0.); if(abs(length(w.xy)-.72)<.05) f.x=1.; if(length(w.xy)<.40) r.y=9.; } }
      vec3 d=k-vec3(-1.6,-.2,1.75); d.xz*=rot(ca.w); vec3 e=d-vec3(-1.15,0.,0.); float dw=sdBox(e,vec3(1.15,2.3,.09),.06); dw=max(dw,-sdBox(e-vec3(0.,1.25,0.),vec3(.88,.80,.4),.12)); if(dw<r.x){ r=vec2(dw,3.); f=vec4(0.); if(abs(e.y+.12)<.03) f.x=1.; }
      float g=p.y+7.4; if(g<r.x){ r=vec2(g,3.); f=vec4(0.); } r.x*=.85; return r; }` });

  // a medicine bottle. bo: place and size, then its three rows; it stands along its own y
  const BOTTLE = `vec2 bottle(vec3 p, out vec4 f){ f=vec4(0.); vec3 q=(p-bo[0].xyz)/bo[0].w; q=vec3(dot(bo[1].xyz,q),dot(bo[2].xyz,q),dot(bo[3].xyz,q)); float bd=length(q-vec3(0.,.2,0.))-1.6; if(bd>.4) return vec2((bd+.2)*bo[0].w,0.); float R=length(q.xz); float b=max(R-.46,abs(q.y+.14)-.72)-.04; b=smin(b,sdCone(q,vec3(0.,.58,0.),vec3(0.,.86,0.),.30,.13),.14); b=smin(b,max(R-.14,abs(q.y-1.00)-.22),.05); b=min(b,max(R-.20,abs(q.y-1.22)-.065)); vec2 r=vec2(b,16.);
      if(gQ>.5){ float an=atan(q.x,q.z); if(abs(q.y+.16)<.40&&abs(an)<1.05) r.y=12.; else if(abs(an+1.12)<.085&&q.y>-.72&&q.y<.52) f.x=1.; else if(abs(q.y-1.155)<.022) f.x=1.; } r.x*=bo[0].w*.85; return r; }`;
  S.bottleWall = () => ({ uni: 'uniform vec4 wl, bo[4];', set: BOTTLE + 'vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec2 r=vec2(p.z+wl.x,13.); vec4 g; vec2 q=bottle(p,g); if(q.x<r.x){ r=q; f=g; } return r; }', light: S.wall().light });

  // the chocolate bar in its paper, bitten
  S.bar = () => ({ uni: 'uniform vec4 bar[4];', set: `vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); if(bar[0].w<=0.) return vec2(1e3,0.); vec3 q=(p-bar[0].xyz)/bar[0].w; q=vec3(dot(bar[1].xyz,q),dot(bar[2].xyz,q),dot(bar[3].xyz,q)); vec2 r=vec2(1e3,0.);
    float gx=abs(fract(q.x/.36+.5)-.5)*.36, gy=abs(fract(q.y/.36+.5)-.5)*.36; float sq=max(abs(q.x)-.36,abs(q.y-.35)-1.02); float d=max(sq, abs(q.z)-.10-.045*smoothstep(.17,.13,max(gx,gy))); d=max(d, .30-length(q.xy-vec2(.38,1.42))); d=max(d, .25-length(q.xy-vec2(-.02,1.52))); d=max(d,.22-length(q.xy-vec2(-.36,1.40)));
    if(d<r.x){ r=vec2(d,17.); if(max(gx,gy)>.158&&q.z>0.) f.x=1.; } float pa=max(max(abs(q.x)-.42,abs(q.y+.30)-.42-.05*sin(q.x*21.)), abs(q.z)-.15); if(pa<r.x){ r=vec2(pa,2.); f=vec4(0.); if(abs(q.y+.06+.04*sin(q.x*21.))<.014) f.x=1.; } r.x*=bar[0].w*.8; return r; }` });
})();
