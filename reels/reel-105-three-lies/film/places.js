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
    vec2 sitter(vec3 q, float h, float h2, float him, out vec4 f){ f=vec4(0.); float b=length(q-vec3(0.,-.4,0.))-2.5; if(b>.5) return vec2(b+.3,0.);
      float h3=fract(h*7.31+h2*3.77), h4=fract(h*13.7+h2*5.13), cat=him>.5?9.:floor(h*8.); bool man=cat<2.||cat==4.||cat==5.||cat==9.;
      vec3 w=q; float yw=mix(cr.x,cr.y,smoothstep(0.,1.,cr.z*1.8-h*.8))+(h2-.5)*.30; float c=cos(yw), s=sin(yw); q=vec3(c*q.x-s*q.z, q.y, s*q.x+c*q.z); float pt=cr.w+(h3-.5)*.22, cp=cos(pt), sp=sin(pt); q=vec3(q.x, cp*q.y-sp*q.z, sp*q.y+cp*q.z); float rl=(h4-.5)*.24; q.xy*=rot(rl);
      vec3 u=q; q.x/=mix(.84,1.14,h3); q.y=(q.y+.1)/mix(.90,1.16,h4)-.1; vec3 a=vec3(abs(q.x),q.yz);
      float d=smin(sdEll(q-vec3(0.,.24,-.08),vec3(.68,.74,.80)), sdEll(q-vec3(0.,-.26,.10),vec3(mix(.44,.62,h2),.74,.56)), .2); d=smin(d, sdEll(q-vec3(0.,mix(-.66,-.84,h4),.36),vec3(.20,.16,.20)), .16); d=smin(d, sdCone(q,vec3(0.,.06,.62),vec3(0.,mix(-.14,-.32,h4),mix(.80,.98,h3)),.05,mix(.065,.115,h2)), .07); d=smin(d, sdCone(q,vec3(0.,-.5,-.12),vec3(0.,-1.5,-.18),.38,.44), .14); vec2 r=vec2(d,1.);
      if(gQ>.5&&q.z>.15){ float ey=.02+.03*(h3-.5), op=h2>.6?.045:.078; float e=length((a.xy-vec2(.25,ey))/vec2(.125,op)); if(h3<.42){ if(length((a.xy-vec2(.25,ey))/vec2(.052,.066))<1.) r.y=6.; if(abs(q.y-ey-.085+.5*(a.x-.25)*(a.x-.25)*4.)<.012&&abs(a.x-.25)<.11) f.x=1.; } else if(h3<.74){ if(abs(q.y-ey-.02)<.017&&abs(a.x-.25)<.125) r.y=6.; if(length((a.xy-vec2(.25,ey-.012))/vec2(.055,.045))<1.) r.y=6.; if(abs(q.y-ey+.085)<.009&&abs(a.x-.25)<.09) f.x=1.; } else { if(e<1.) r.y= length((a.xy-vec2(.25,ey))*vec2(1.,.9))<.064?6.:5.; if(abs(e-1.)<.20) f.x=1.; } float br=max(abs(q.y-.20-.10*h+(.34*h4-.10)*abs(a.x-.25))-mix(.020,.045,man?1.:.0),abs(a.x-.26)-.16); if(br<0.) f.x=1.;
        float cu=(h3-.55)*2.6, mw=mix(.10,.20,h2), my=-.50; float mo=max(abs(q.y-my-cu*q.x*q.x)-(man?.020:.032*(1.-q.x*q.x*20.)),a.x-mw); if(mo<0.) r.y=6.; float ck=max(abs(a.x-.30-.10*(q.y+.45))-.014,abs(q.y+.44)-.10); if(h4>.45&&ck<0.) f.x=1.;
        if(h2<.13&&abs(length(a.xy-vec2(.27,ey))-.185)<.020) r.y=6.; if(h2<.13&&abs(q.y-ey-.02)<.016&&a.x>.44) r.y=6.;
        if(man&&h4<.42){ float mu=max(abs(q.y+.375+.5*a.x*a.x)-.062*(1.-a.x*1.6),a.x-.30); if(mu<0.) r.y=h3>.5?6.:10.; if(h3>.5&&h3<.7&&mu<0.) f.x=0.; }
        if(man&&h4>.86&&q.y<-.36-.5*a.x*a.x+.30*smoothstep(.2,.5,a.x)&&abs(q.y+.50)>.055) r.y=4.; }
      { float nk=mix(-.86,-1.04,h4); if(r.y==1.&&(q.y<nk||(q.z<.14&&q.y<nk+.16+.55*(.14-q.z)))) r.y=6.; }
      q=u; a=vec3(abs(q.x),q.yz); float t;
      if(cat==9.){ if(q.z>.15&&length((q.xy-vec2(.33,-.21)))<.066) r.y=6.; t=sdEll(q-vec3(0.,.38,-.08),vec3(.82,.72,.96)); t=max(t,-(q.y-.34)); t=min(t, sdEll(q-vec3(0.,.35,.88),vec3(.56,.060,.58))); if(t<r.x){ r=vec2(t,3.); f=vec4(0.); if(abs(q.y-.40)<.020) f.x=1.; } }
      else if(cat==0.){ t=sdEll(a-vec3(.58,-.02,-.30),vec3(.17,.34,.52)); t=smin(t,sdEll(q-vec3(0.,-.04,-.70),vec3(.62,.38,.26)),.3); if(t<r.x){ r=vec2(t,h2<.5?10.:4.); f=vec4(0.); } }
      else if(cat==1.){ t=sdEll(q-vec3(0.,.32,-.16),vec3(.76,.80,.88)); t=max(t,-(q.y-.50+.95*smoothstep(.5,-.1,q.z)+.25*(q.x*(h3-.5)))); if(t<r.x){ r=vec2(t,4.); f=vec4(0.); if(q.z>0.&&abs(q.x-.22)<.016) f.x=1.; } }
      else if(cat==2.){ t=sdEll(q-vec3(0.,.40,-.06),vec3(.86,.78,.96)); t=max(t,-(q.y-.18-.12*q.x)); t=min(t,max(abs(length(q.xz*vec2(1.,.92))-.92)-.10,abs(q.y-.19-.12*q.x)-.03)); if(t<r.x){ r=vec2(t,h2<.5?3.:2.); f=vec4(0.); if(abs(q.y-.36-.12*q.x)<.06) f.x=1.; } }
      else if(cat==3.){ t=sdEll(q-vec3(0.,.28,-.20),vec3(.82,.84,.90)); t=max(t,-(q.y-.46+1.1*smoothstep(.45,-.05,q.z)+.5*abs(q.x)*.4)); t=min(t,length(q-vec3(0.,.62,-.92))-.40); if(t<r.x){ r=vec2(t,h2<.4?10.:4.); f=vec4(0.); } t=sdEll(a-vec3(.70,-.34,-.02),vec3(.055,.10,.055)); if(t<r.x){ r=vec2(t,2.); f=vec4(0.); } }
      else if(cat==4.){ t=min(max(length(q.xz)-1.16,abs(q.y-.44-.10*q.x-.05*q.x*q.x)-.045), sdEll(q-vec3(0.,.60,-.02),vec3(.68,.54,.74))); if(t<r.x){ r=vec2(t,3.); f=vec4(0.); if(abs(q.y-.60-.10*q.x)<.06) r.y=2.; } }
      else if(cat==5.){ t=min(max(length(q.xz)-1.02,abs(q.y-.46-.06*q.x)-.04), max(length(q.xz)-.68+.05*(q.y-.5),abs(q.y-.98)-.52)); if(t<r.x){ r=vec2(t,3.); f=vec4(0.); if(abs(q.y-.62)<.055) f.x=1.; } }
      else if(cat==6.){ vec3 z=q-vec3(.10,.52,0.); z.xy*=rot(-.20); t=min(max(length(z.xz)-1.17-.05*sin(atan(z.z,z.x)*7.),abs(z.y+.05*z.x*z.x)-.045), sdEll(z-vec3(0.,.16,0.),vec3(.62,.42,.64))); for(int i=0;i<4;i++){ float an=float(i)*.62-.9; t=min(t,length(z-vec3(sin(an)*.66,.16,cos(an)*.66))-.17); } if(t<r.x){ r=vec2(t,h3<.6?2.:3.); f=vec4(0.); if(abs(length(z.xz)-1.00)<.02&&z.y>0.) f.x=1.; } }
      else { t=sdEll(q-vec3(0.,.16,-.12),vec3(.84,.98,.96)); float fc=length((q.xy-vec2(0.,-.10))/vec2(.56,.74)); if(q.z>0.) t=smax(t,(1.-fc)*.6,.04); t=min(t,sdCone(q,vec3(0.,-.86,.42),vec3(.18,-1.22,.52),.11,.06)); if(t<r.x){ r=vec2(t,h2<.5?13.:3.); f=vec4(0.); if(q.z>0.&&abs(fc-1.10)<.045) f.x=1.; if(length(fract(q.xy*3.1)-.5)<.17) f.x=1.; } }
      float bo=sdEll(w-vec3(0.,-2.05,-.1),vec3(mix(1.15,1.45,h4),1.05,.78)); bo=smin(bo,sdEll(vec3(abs(w.x),w.yz)-vec3(.95,-1.72,-.1),vec3(.50,.42,.52)),.3); if(bo<r.x){ r=vec2(bo,3.); f=vec4(0.); if(man){ if(w.z>0.&&abs(w.x)<.26*(w.y+2.1)&&w.y<-.8) r.y=2.; if(w.z>0.&&abs(w.x)<.07&&w.y<-1.15) r.y=3.; if(w.z>0.&&abs(abs(w.x)-.30*(w.y+2.3))<.022&&w.y<-1.0) f.x=1.; } else { if(h3>.5&&w.z>0.&&abs(length(w.xy-vec2(0.,-.95))-.55)<.045&&w.y<-1.0) r.y=2.; if(h3<.5&&w.z>0.&&length(w.xy-vec2(.52,-1.55))<.13) r.y=2.; } } return r; }
    vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec2 r=vec2(1e3,0.); float row=clamp(floor(-p.z/3.1+.5),0.,6.);
      for(int a=-1;a<=1;a++){ float k=row+float(a); if(k<0.||k>6.) continue; float off=mod(k,2.)*1.30, col=floor((p.x-off)/2.75+.5); vec2 id=vec2(col,k); float h=h21(id*1.71+vec2(5.3,2.1)), h2=h21(id*3.37+9.7); vec4 g; float him=(k==1.&&col==0.)?1.:0.; vec2 q=sitter(p-vec3(col*2.75+off+(h2-.5)*.3, k*1.12+(h-.5)*.4, -k*3.1), h, h2, him, g); if(q.x<r.x){ r=q; f=g; }
        float pw=sdBox(p-vec3(0.,k*1.12-2.45,-k*3.1+1.15),vec3(40.,.62,.10),.05); if(pw<r.x){ r=vec2(pw,14.); f=vec4(0.); if(abs(p.y-(k*1.12-1.98))<.03) f.x=1.; } }
      r.x*=.8; return r; }` });

  // the big house, far off in the rain. hz: distance, doorway open (0..1), somebody standing in it (0..1), x of the door
  S.house = () => ({ uni: 'uniform vec4 hz; uniform float hy;', set: `
    vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec2 r=vec2(p.z+hz.x,6.); vec2 q=p.xy-vec2(hz.w,hy); float roof=min(6.6-abs(q.x+5.2)*.85, 0.)*0.; float g1=7.4-abs(q.x+5.6)*1.05, g2=6.4-abs(q.x-5.2)*1.05, fl=4.4; float top=max(max(abs(q.x+5.6)<2.9?g1:-9.,abs(q.x-5.2)<2.4?g2:-9.), abs(q.x)<8.5?fl:-9.); float ch=max(abs(q.x+2.1)-.42,q.y-6.6);
      if(q.y>top&&ch>0.){ r=vec2(1e3,0.); return r; }
      float e=top-q.y; if(e<.09&&ch>.0) f.x=1.; if(abs(ch)<.05&&q.y>fl) f.x=1.;
      // windows, two of them lit
      vec2 c=vec2(floor(q.x/2.6+.5),floor((q.y-.6)/2.9+.5)); vec2 w=q-vec2(c.x*2.6,c.y*2.9+.6); if(abs(c.x)<3.5&&abs(c.y)<1.5&&!(hz.z>.5&&hz.z<1.5)&&!(abs(c.x)<.5&&c.y<.5)){ vec2 a=abs(w)-vec2(.55,.86); float d=max(a.x,a.y); bool lit=(c.x==-3.&&c.y==1.)||(c.x==3.&&c.y==1.); if(d<0.){ r.y=lit?12.:6.; if(min(abs(w.x),abs(w.y-.15))<.045) r.y=6.; } if(abs(d)<.055&&!lit) f.x=1.; }
      // the front door, its step, and whoever's in it
      { vec2 d=q-vec2(0.,-1.6); vec2 a=abs(d)-vec2(.92,1.75); float b=max(a.x,a.y); if(b<0.){ r.y=hz.y>.5?12.:6.; if(hz.z>.5){ vec2 m=d-vec2(.05,0.); float man=min(min((length((m-vec2(.05,.72))/vec2(.145,.195))-1.)*.15, (length((m-vec2(.065,.81))/vec2(.165,.145))-1.)*.15), max(abs(m.x-.03)-.07,abs(m.y-.50)-.10)); man=min(man,max(abs(m.x)-.27-.05*smoothstep(-.2,-.75,m.y)+.16*smoothstep(.30,.48,m.y),max(m.y-.48,-.80-m.y))); man=min(man,max(abs(m.x+.01)-.24+.04*smoothstep(-1.0,-1.7,m.y),max(m.y+.70,-1.74-m.y))); man=max(man,-max(abs(m.x-.01)-.022-.03*smoothstep(-1.2,-1.75,m.y),m.y+1.02)); man=min(man,max(abs(abs(m.x-.01)-.16)-.13,abs(m.y+1.72)-.045)); { vec2 e0=vec2(-.22,.34), e1=vec2(-.60,.02), e2=vec2(-.84,.52); vec2 a0=m-e0,b0=e1-e0,a1=m-e1,b1=e2-e1; man=min(man,min(length(a0-b0*clamp(dot(a0,b0)/dot(b0,b0),0.,1.)),length(a1-b1*clamp(dot(a1,b1)/dot(b1,b1),0.,1.)))-.072); }
if(hz.z>1.5){ man=max((length((m-vec2(0.,.86))/vec2(.215,.34))-1.)*.2,.86-m.y); man=min(man,max(abs(m.y-.845)-.030,abs(m.x)-.27)); man=min(man,(length((m-vec2(0.,.66))/vec2(.15,.20))-1.)*.15); man=min(man,max(abs(m.x)-.30+.10*smoothstep(-.1,-.55,m.y)+.16*smoothstep(.36,.50,m.y),max(m.y-.50,-.62-m.y))); man=min(man,max(abs(abs(m.x)-.375)-.062,abs(m.y+.06)-.44)); man=min(man,max(abs(abs(m.x)-.135)-.095,abs(m.y+1.15)-.62)); } if(man<0.) r.y=6.; if(hz.z>.5&&hz.z<1.5){ if(length((m-vec2(.065,.81))/vec2(.165,.145))<.80&&m.y>.775+.35*(m.x-.065)) r.y=12.; if(m.y>.10&&m.y<.46&&abs(m.x-.005)<.085*(m.y-.10)/.36) r.y=12.; }  if(hz.z>1.5){ if(length(m-vec2(0.,1.03))<.055) r.y=12.; if(abs(m.y+.40)<.030&&abs(m.x)<.24) r.y=12.; if(abs(m.x)<.022&&abs(fract(m.y*6.)-.5)<.16&&m.y>-.30&&m.y<.42) r.y=12.; } } } if(abs(b)<.07) f.x=1.; if(abs(d.y+1.90)<.10&&abs(d.x)<1.5) f.x=1.; if(hz.y>.5&&d.y<-1.95&&abs(d.x)<.95+.62*(-1.95-d.y)){ float st=abs(fract((d.y+.02*sin(d.x*9.))*2.3)-.5); if(st>.17+.05*(-1.95-d.y)) r.y=12.; } if(hz.y>.5&&length(vec2(d.x,(d.y-2.35)*1.3))<.24) r.y=12.; }
      return r; }` });

  // a stopwatch. dl: place and size, then its three rows; dh: the hand's angle in turns
  S.dial = (more = '') => ({ uni: 'uniform vec4 dl[4]; uniform float dh, press;', set: `
    vec2 dialMap(vec3 p, out vec4 f){ f=vec4(0.); vec3 q=(p-dl[0].xyz)/dl[0].w; q=vec3(dot(dl[1].xyz,q),dot(dl[2].xyz,q),dot(dl[3].xyz,q)); float bd=length(q)-1.9; if(bd>.5) return vec2((bd+.2)*dl[0].w,0.); vec2 r=vec2(1e3,0.); float R=length(q.xy);
      float ca=max(R-1.17,abs(q.z)-.15); ca=smax(ca,-max(R-1.03,.08-q.z),.02); if(ca<r.x) r=vec2(ca,9.); float fa=max(R-1.05,abs(q.z-.05)-.03); if(fa<r.x){ r=vec2(fa,12.); float a=atan(q.x,q.y)/6.28318; float m=abs(fract(a*60.+.5)-.5)/60.*6.28318*R, M=abs(fract(a*12.+.5)-.5)/12.*6.28318*R; if((R>.90&&R<.985&&m<.014)||(R>.80&&R<.985&&M<.030)) r.y=6.;
        float ha=dh*6.28318; vec2 hd=vec2(sin(ha),cos(ha)); float al=dot(q.xy,hd), pe=abs(dot(q.xy,vec2(hd.y,-hd.x))); if((al>-.20&&al<.84&&pe<.034-.020*max(al,0.))||R<.075) r.y=6.; }
      float cr=max(length(q.xz)-.15-.012*sin(atan(q.z,q.x)*14.),abs(q.y-1.40+press*.07)-.13); if(cr<r.x) r=vec2(cr,9.); float nk=max(length(q.xz)-.09,abs(q.y-1.22)-.10); for(int i=0;i<2;i++){ vec2 e=vec2(float(i)*2.-1.,1.)*vec2(.643,.766); float al2=dot(q.xy,e)-1.33, pe2=length(vec2(dot(q.xy,vec2(e.y,-e.x)),q.z)); float bu2=min(max(pe2-.060,abs(al2+.05)-.14),max(pe2-.125,abs(al2-.05)-.065)); if(bu2<r.x) r=vec2(bu2,9.); } if(nk<r.x) r=vec2(nk,9.); float rg=length(vec2(length(q.xy-vec2(0.,1.50))-.30,q.z))-.040; if(rg<r.x) r=vec2(rg,9.); r.x*=dl[0].w*.85; return r; }
    ${more || 'vec2 setMap(vec3 p, out vec4 f){ return dialMap(p,f); }'}` });

  // the same stopwatch, held up at the foot of the stairs: white treads climbing into the dark, and the old man under his sheet
  S.dialStairs = () => { const Y = SETS.yard().set, FT = Y.slice(Y.indexOf('for(int i=0;i<2;i++){ float sg=float(i)*2.-1.; vec3 q=c-vec3(sg*.66'), Y.indexOf('{ vec3 q=c-vec3(-.62,1.72,.34)'));
    // his bare feet stick out of the sheet towards us, the same two feet as in the van later on
    const SH = `{ vec3 c=(p-vec3(.42,.02,5.7))/1.02; float bd=sdBox(c-vec3(0.,1.3,-3.3),vec3(3.7,2.9,5.4),.1); if(bd<.6){ vec2 rr=vec2(1e3,0.); vec4 ff=vec4(0.); ${FT}
        float m=smin(sdCone(c,vec3(-.64,.52,-1.5),vec3(-.66,.72,-4.3),.58,.88), sdCone(c,vec3(.64,.52,-1.5),vec3(.66,.72,-4.3),.58,.88), .55); m=smin(m, sdEll(c-vec3(0.,1.0,-5.5),vec3(1.95,1.75,1.9)), .8); m-=.045*sin(c.x*5.+c.z*2.)+.035*sin(c.x*9.);
        float hz=c.z+1.10+.17*sin(c.x*3.7+.6)+.09*sin(c.x*8.3); float dp=max(abs(c.x)-2.45-.18*sin(c.z*2.9)-.10*sin(c.z*6.7), max(c.y-.16-.10*sin(c.x*4.1+c.z*2.), hz)); m=smax(smin(m,dp,.50),hz-.05,.08);
        if(m<rr.x){ rr=vec2(m*.66,2.); ff=vec4(0.); if(gQ>.5){ vec2 g=c.xz; float fo=min(min(cut2(g,vec2(-.05,-1.35),vec2(.06,-2.5),vec2(-.04,-3.7),.055), cut2(g,vec2(-1.55,-1.25),vec2(-1.30,-2.3),vec2(-1.55,-3.6),.045)), min(cut2(g,vec2(1.60,-1.3),vec2(1.34,-2.2),vec2(1.62,-3.4),.045), min(cut2(g,vec2(-2.25,-2.1),vec2(-1.95,-3.1),vec2(-2.2,-4.4),.045), cut2(g,vec2(2.2,-2.0),vec2(2.0,-3.2),vec2(2.3,-4.3),.045)))); fo=min(fo, min(cut2(g,vec2(-.95,-1.2),vec2(-.80,-1.7),vec2(-.92,-2.2),.040), cut2(g,vec2(.62,-1.2),vec2(.74,-1.8),vec2(.60,-2.5),.040))); if(fo<0.) ff.x=1.; } }
        rr.x*=1.02; if(rr.x<r.x){ r=rr; f=ff; } } else { bd*=1.02; if(bd<r.x) r=vec2(bd,2.); } }`;
    return { uni: 'uniform vec4 dl[4], sl[2]; uniform float dh, press, sheetZ;', set: `
    vec2 stairMap(vec3 p, out vec4 f){ f=vec4(0.); vec2 r=vec2(p.y,11.); { vec2 t=floor((p.xz+vec2(100.,100.))/2.7); if(mod(t.x+t.y,2.)<.5) r.y=3.; }
      if(p.z<1.5){ float zz=-p.z-1.6; const float N=14.; float k0=clamp(floor(zz/1.45),0.,N-1.); for(int j=-1;j<=1;j++){ float k=clamp(k0+float(j),0.,N-1.); float h=(k+1.)*1.02; vec3 q=vec3(p.x, p.y-h*.5, zz-(k+.5)*1.45); float b=sdBox(q,vec3(4.6,h*.5,.73),.04); if(b<r.x){ r=vec2(b,6.); f=vec4(0.); if(q.y>h*.5-.13) r.y=12.; if(q.y>h*.5-.13&&abs(abs(p.x)-2.35)<.05) r.y=6.; if(q.y>h*.5-.13&&abs(p.x)<2.3) r.y=abs(abs(p.x)-2.02)<.05?12.:13.; }
          vec3 bp=vec3(abs(p.x)-4.75, p.y-h, zz-(k+.5)*1.45); float ba=max(length(bp.xz)-.085,abs(bp.y-1.5)-1.55); if(ba<r.x){ r=vec2(ba,12.); f=vec4(0.); } }
        vec3 a=vec3(abs(p.x),p.yz); float hr=sdCap(a,vec3(4.75,3.95,-1.7),vec3(4.75,3.95+1.02*N,-1.7-1.45*N),.20); if(hr<r.x){ r=vec2(hr,12.); f=vec4(0.); }
        float nw=min(sdBox(a-vec3(4.75,2.3,-1.35),vec3(.34,2.4,.34),.05), length(a-vec3(4.75,5.15,-1.35))-.52); if(nw<r.x){ r=vec2(nw,13.); f=vec4(0.); }
        float wa=min(9.5-abs(p.x), p.z+24.); if(wa<r.x){ r=vec2(wa,6.); f=vec4(0.); } }
      ${SH} return r; }` + S.dial('vec2 setMap(vec3 p, out vec4 f){ vec4 g; vec2 a=dialMap(p,f), b=stairMap(p,g); if(b.x<a.x){ a=b; f=g; } { vec3 ax=normalize(sl[1].xyz-sl[0].xyz); float al=dot(p-sl[0].xyz,ax), sv=smax(sdCone(p,sl[0].xyz,sl[1].xyz,sl[0].w,sl[1].w),-al,.03); if(sv<a.x){ a=vec2(sv,3.); f=vec4(0.); if(abs(al-.26)<.020) f.x=1.; } vec3 up=normalize(cross(ax,normalize(ro-p))); float bt=length(p-sl[0].xyz-ax*.13-normalize(ro-sl[0].xyz)*sl[0].w*.96)-.065; if(bt<a.x){ a=vec2(bt,2.); f=vec4(0.); } } return a; }').set }; };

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
  const BOTTLE = `vec2 bottle(vec3 p, out vec4 f){ f=vec4(0.); vec3 q=(p-bo[0].xyz)/bo[0].w; q=vec3(dot(bo[1].xyz,q),dot(bo[2].xyz,q),dot(bo[3].xyz,q)); float bd=length(q-vec3(0.,.35,0.))-1.75; if(bd>.4) return vec2((bd+.2)*bo[0].w,0.); float R=length(q.xz), an=atan(q.x,q.z);
      float b=max(R-.44,abs(q.y+.14)-.70)-.05; b=smin(b,sdCone(q,vec3(0.,.56,0.),vec3(0.,.80,0.),.30,.15),.14); b=smin(b,max(R-.17,abs(q.y-.90)-.10),.05); vec2 r=vec2(b,16.);
      if(gQ>.5){ if(abs(q.y+.16)<.47&&abs(an)<1.05) r.y=12.; else if(abs(an+1.20)<.10&&q.y>-.74&&q.y<.50) r.y=12.; else if(abs(an-1.27)<.05&&q.y>-.70&&q.y<.45) r.y=12.; else if(abs(an+.50)<.20&&q.y>.58&&q.y<.80) r.y=12.; else if(abs(q.y+.70)<.018) r.y=12.; }
      float ca=max(R-.255-.012*step(.5,fract(an*3.5)),abs(q.y-1.03)-.13); if(ca<r.x){ r=vec2(ca,12.); if(gQ>.5&&fract(an*3.5)<.30) r.y=6.; }
      float bu=smin(sdEll(q-vec3(0.,1.44,0.),vec3(.185,.30,.185)),max(R-.16,abs(q.y-1.19)-.05),.06); if(bu<r.x){ r=vec2(bu,16.); if(gQ>.5&&abs(an+.55)<.22&&q.y>1.28&&q.y<1.62) r.y=12.; }
      r.x*=bo[0].w*.85; return r; }`;
  S.bottleWall = () => ({ uni: 'uniform vec4 wl, bo[4];', set: BOTTLE + 'vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); vec2 r=vec2(p.z+wl.x,13.); vec4 g; vec2 q=bottle(p,g); if(q.x<r.x){ r=q; f=g; } return r; }', light: S.wall().light });

  // the chocolate bar in its paper, bitten
  S.bar = () => ({ uni: 'uniform vec4 bar[4];', set: `vec2 setMap(vec3 p, out vec4 f){ f=vec4(0.); if(bar[0].w<=0.) return vec2(1e3,0.); vec3 q=(p-bar[0].xyz)/bar[0].w; q=vec3(dot(bar[1].xyz,q),dot(bar[2].xyz,q),dot(bar[3].xyz,q)); vec2 r=vec2(1e3,0.);
    float gx=abs(fract(q.x/.36+.5)-.5)*.36, gy=abs(fract(q.y/.36+.5)-.5)*.36; float sq=max(abs(q.x)-.36,abs(q.y-.35)-1.02); float d=max(sq, abs(q.z)-.10-.045*smoothstep(.17,.13,max(gx,gy))); d=max(d, .30-length(q.xy-vec2(.38,1.42))); d=max(d, .25-length(q.xy-vec2(-.02,1.52))); d=max(d,.22-length(q.xy-vec2(-.36,1.40)));
    if(d<r.x){ r=vec2(d,17.); if(max(gx,gy)>.158&&q.z>.085) f.x=1.; } float pa=max(max(abs(q.x)-.42,abs(q.y+.30)-.42-.05*sin(q.x*21.)), abs(q.z)-.15); if(pa<r.x){ r=vec2(pa,2.); f=vec4(0.); if(abs(q.y+.06+.04*sin(q.x*21.))<.014) f.x=1.; } r.x*=bar[0].w*.8; return r; }` });
})();
