// THREE LIES · who's who: one recipe (cast.js), eight faces. The girl, the bride and the detective share a skull, a nose,
// brows and a fringe: plainly the same person at six, twenty-five and fifty-one.
(() => {
  // a bob cut straight across the brow and at the jaw. y0: where the fringe ends; y1: where the hair ends; w: how full
  const bob = (y0, y1, w = 1, streak = 0, nar = .10) => `
  { vec3 h0=p-vec3(0.,.40,-.16); float an=atan(p.x,p.z+.16), hs=sdEll(h0, vec3(${(.90 * w).toFixed(3)},.90,1.0)); hs=smin(hs, sdEll(p-vec3(0.,-.10,-.20), vec3(${(.95 * w).toFixed(3)},.98,.88)), .25);
    hs-=.012*sin(an*19.)+.010*sin(an*43.+2.);
    float he=${y1.toFixed(3)}-.13*smoothstep(.45,.95,p.z)+.035*sin(an*13.+.7)+.022*sin(an*31.); hs=smax(hs, -(p.y-he), .035);
    float fy=${y0.toFixed(3)}+.030*sin(p.x*17.+1.3)+.022*sin(p.x*37.)+.10*smoothstep(.30,.60,abs(p.x))*-1.; float wn=max(max(abs(p.x)-.60+${nar.toFixed(3)}*smoothstep(-.10,-.62,p.y), p.y-fy), .02-p.z); hs=smax(hs,-wn,.035);
    if(hs<r.x){ r=vec2(hs,4.); ft.x=0.; ${streak ? `{ float g=an*8.5+.30*sin(p.y*3.1+an*4.)+.3, k=floor(g); if(h21(vec2(k,3.))>.50&&abs(fract(g)-.5)<.075+.12*h21(vec2(k,7.))-.05*smoothstep(-.1,-.6,p.y)) r.y=12.; }` : ''} } }`;
  const HER = { saw: .9, noseP: .085, jawW: .405, chinR: .150, faceW: .625, noseL: .84, noseW: .74, noseHook: .08, browT: .046, ears: 0, neckR: .37 };

  const P = {};
  P.girl = { ...HER, jawW: .34, jawY: -.40, chinY: -.735, chinZ: .47, chinR: .13, faceW: .665, cheek: .35, cheekY: -.27, noseL: .60, noseW: .74, noseHook: 0, eyeR: .150, eyeX: .300, mouthY: -.505, browT: .018, lipT: .040, lipM: 1, neckR: .23, skullH: .86,
    hair: bob(.36, -.52, 1.05, 0, -.04),
    // chocolate: one big smear round one side of the mouth and down the chin, and a thumb's worth on the cheek
    lines: `if(r.y!=5.&&p.z>.2){ vec2 mp=vec2(p.x,p.y+jd*.6)-vec2(.0,-.505); float an=atan(mp.y,mp.x+.13);
        float e1=length((mp-vec2(-.15,-.03))*vec2(1.,1.16))-.185-.030*sin(an*5.+.6)-.016*vn(mp*21.), e2=length((mp-vec2(.03,-.12))*vec2(1.,1.25))-.135-.018*vn(mp*24.+5.), e3=length((mp-vec2(.20,.0))*vec2(1.4,1.))-.050-.012*vn(mp*30.), e4=1e3;
        float ch=min(min(e1,e2),min(e3,e4)); ch=max(ch, mp.y-.10); ch=min(ch, max(e4, -1.));
        bool lipz=abs(p.x)<mw*1.02&&abs(p.y-cy)<.040*cu+.006&&M.x<.05; if(ch<0.&&r.y!=6.&&!lipz) r.y=15.;}` };
  P.bride = { ...HER, noseL: .84, noseHook: .1, eyeR: .172, neckR: .33, hair: bob(.36, -.62, .98),
    extra: `{ vec3 v0=p-vec3(0.,.35,-.28); float ve=sdEll(v0, vec3(1.12,1.10,1.12)); ve=smax(ve, -sdEll(v0,vec3(1.08,1.06,1.08)), .02); float dr=sdCone(p, vec3(0.,.3,-.65), vec3(0.,-3.2,-1.1), 1.08, 1.55); dr=max(dr,-(dr+.05)); ve=smin(ve, dr, .16); ve=smax(ve, p.z+.10-.22*p.y, .03);
        if(ve<r.x){ r=vec2(ve,12.); ft.x=0.; if(gQ>.5){ float an=atan(p.x,-p.z+.10), c=an*4.2+.25*sin(p.y*2.1)+.12*sin(p.y*5.3+an*3.); if(abs(fract(c)-.5)<.030+.055*smoothstep(.4,-2.4,p.y)) ft.x=1.; } } for(int i=0;i<5;i++){ float a=-.75+.375*float(i); vec3 c=vec3(sin(a)*.98,.62+cos(a)*.52,.12+.35*cos(a)*.6); float b=length(p-c)-.135-.02*sin(atan(p.y-c.y,p.x-c.x)*5.); if(b<r.x){ r=vec2(b,2.); ft.x=0.; } } }` };
  P.her = { ...HER, hair: bob(.36, -.64, 1.0, 1),
    lines: `if(r.y==1.&&p.z>.2){ float a=cut2(s.xy, vec2(.205,-.37), vec2(.29,-.46), vec2(.305,-.58), .014), e=cut2(s.xy, vec2(.185,-.165), vec2(.31,-.225), vec2(.45,-.15), .013), c=min(cut2(s.xy, vec2(.51,.035), vec2(.57,.075), vec2(.63,.09), .010), cut2(s.xy, vec2(.51,-.03), vec2(.57,-.045), vec2(.63,-.07), .010)); if(min(a,min(e,c))<0.) ft.x=1.; }` };
  P.groom = { saw: .8, shade: 'side', jawW: .52, jawY: -.58, chinY: -.96, chinR: .20, faceW: .68, cheek: .5, noseL: .92, noseW: 1.05, browT: .044, neckR: .46, lipM: 1,
    // fair, curly, parted by his mother
    hair: `{ float cu=.045*sin(p.x*15.+p.y*6.)*sin(p.y*14.+p.z*9.)+.030*sin(p.z*21.+p.x*11.); float hs=sdEll(p-vec3(0.,.46,-.14), vec3(.90,.90,1.02))-cu; float hl=.60+.14*sin(p.x*2.6+1.)+.05*sin(p.x*13.); hs=smax(hs, -(p.y-hl+.95*smoothstep(.55,-.1,p.z)+.10*(1.-smoothstep(.62,.80,abs(p.x)))), .05); hs=smax(hs,-(p.y+.14),.03); if(hs<r.x){ r=vec2(hs,10.); ft.x=0.; if(gQ>.5){ r.y=12.; float v=p.z>.05? length(p.xy*vec2(1.,.8)-vec2(-.35,.2))*4.2+.5*sin(p.x*7.) : p.y*3.0+.55*sin(p.x*6.5+1.)+.25*sin(p.x*13.); if(abs(fract(v)-.5)<.075) ft.x=1.; } } }` };
  P.nephew = { saw: 1.3, noseP: .04, shade: 'gaunt', jawW: .36, jawY: -.66, chinY: -1.16, chinZ: .46, chinR: .12, faceW: .535, cheek: -1.2, noseL: 1.12, noseW: .84, noseHook: .2, browT: .034, neckR: .37, skullW: .73, eyeR: .172, eyeX: .285, mouthY: -.72, lipM: 1,
    hair: `{ float hs=sdEll(p-vec3(0.,.40,-.18), vec3(.82,.86,1.0)); hs=smax(hs, -(p.y-.60-.10*abs(p.x)+1.0*smoothstep(.55,-.1,p.z)), .04); hs=smax(hs,-(p.y+.16),.03); if(hs<r.x){ r=vec2(hs,4.); ft.x=0.; } }`,
    lines: `if(r.y==1.||r.y==7.){ float a=sdArc(s, vec3(.03,-.60,.88), vec3(.17,-.612,.86), vec3(.30,-.668,.72), .018); if(a<.010) r.y=6.; }` };
  P.doctor = { noseP: .04, shade: 'side', jawW: .50, jawY: -.56, chinY: -.95, chinR: .20, faceW: .68, cheek: .6, cheekY: -.24, noseL: .84, noseW: 1.10, browT: .062, whiteBrow: 1, fine: 1, neckR: .43, skullW: .80, lipM: 1,
    // white hair, short back and sides, a parting and a wave at the front that never quite stays down
    hair: `{ float px0=p.x+.34, an=atan(p.x,p.z+.20), hl=.60+.10*exp(-px0*px0*60.)-.05*smoothstep(.1,.6,p.x)+.03*sin(p.x*17.)+.02*sin(p.x*41.);
        float hs=sdEll(p-vec3(.015,.42,-.14), vec3(.845,.875,.985)); hs=smin(hs, sdEll(p-vec3(.16,.98,.44), vec3(.50,.20,.30)), .20); hs-=.026*sin(p.x*9.+p.z*4.+1.)*smoothstep(.5,.9,p.y)+.014*sin(p.x*23.-p.z*17.)*smoothstep(.2,.6,p.y)+.008*sin(an*33.)*sin(p.y*29.);
        float front=p.y-hl+.86*smoothstep(.62,-.05,p.z), side=p.y-.16+.34*smoothstep(.12,-.45,p.z)+.05*sin(p.z*19.); hs=smax(hs, -front, .035); hs=smax(hs, -side, .035);
        if(hs<r.x){ r=vec2(hs,12.); ft.x=0.; if(gQ>.5){ float top=smoothstep(.30,.52,p.y+.12*p.z); if(top>.5){ float v=(p.y*.85+(px0>0.?.62:1.3)*px0*px0-.62*p.z)*3.9+.30*sin(p.x*5.+p.z*3.+.6), br=.5+.5*sin(p.x*7.3+floor(v)*2.4+p.z*3.); if(abs(fract(v)-.5)<.075*smoothstep(.12,.55,br)*top) ft.x=1.; }
            else { float c=an*10.5, k=floor(c); if(abs(fract(c)-.5)<.085&&abs(fract(p.y*3.1+k*.41)-.5)<.24) ft.x=1.; } } }
        float mv=.050*M.x+.018*M.y; float mo=sdArc(s, vec3(-.03,-.50+mv,.92), vec3(.17,-.503+mv*1.1,.89), vec3(.35,-.615+mv*1.7,.74), .080)+.006*sin(s.x*52.); if(mo<r.x){ r=vec2(mo,12.); ft.x=0.; if(gQ>.5){ float u=s.x*12.+(s.y+.55)*7.; if(gPx<.0030) u=s.x*(21.+3.*sin(s.y*40.))+(s.y+.55)*9.+.35*sin(s.y*60.+s.x*9.); if(abs(fract(u)-.5)<(gPx<.0030? .085+.10*smoothstep(-.50,-.62,s.y) : .10*smoothstep(-.02,.10,s.x)+.02)&&s.y<(gPx<.0030?-.44:-.47)+mv-.35*s.x) ft.x=1.; } } }`,
    lines: `if(r.y==1.&&p.z>.1){ float b=cut2(p.xy, vec2(-.25,.46), vec2(.0,.49), vec2(.25,.46), .012), c=min(cut2(s.xy, vec2(.57,.05), vec2(.63,.10), vec2(.69,.12), .011), min(cut2(s.xy, vec2(.58,-.02), vec2(.64,-.02), vec2(.70,-.03), .011), cut2(s.xy, vec2(.57,-.09), vec2(.63,-.13), vec2(.68,-.17), .011))); c=min(c,cut2(s.xy, vec2(.215,-.37), vec2(.335,-.47), vec2(.385,-.64), .012)); if(min(b,c)<0.) ft.x=1.;
      if(gPx<.0030){ float w=min(min(cut2(s.xy, vec2(.15,-.395), vec2(.31,-.425), vec2(.50,-.345), .0085), cut2(s.xy, vec2(.47,-.185), vec2(.545,-.235), vec2(.615,-.235), .007)), min(cut2(s.xy, vec2(.44,-.50), vec2(.505,-.64), vec2(.47,-.80), .0095), cut2(s.xy, vec2(.50,-.44), vec2(.565,-.58), vec2(.545,-.72), .007)));
        w=min(w,min(cut2(s.xy, vec2(.050,.19), vec2(.062,.12), vec2(.045,.05), .007), min(cut2(p.xy, vec2(-.27,.36), vec2(.02,.385), vec2(.29,.35), .0075), cut2(p.xy, vec2(-.16,.545), vec2(.03,.565), vec2(.20,.54), .006))));
        if(w<0.) ft.x=1.; } }`,
    // half-moons, for reading, low on his nose: he looks at you over the top of them
    extra: `{ vec3 g0=s-vec3(.300,-.150,.835); g0.xz*=rot(.22); float ar=g0.y<0.?abs(length(g0.xy)-.215):length(vec2(abs(g0.x)-.215,g0.y)), ba=length(vec2(max(abs(g0.x)-.215,0.),g0.y)); float rg=length(vec2(min(ar,ba),g0.z))-.0150; float br=sdArc(s, vec3(.0,-.095,.985), vec3(.045,-.100,.965), vec3(.092,-.145,.900), .0145); float te=min(sdCap(s, vec3(.505,-.145,.770), vec3(.640,-.060,.50), .014), sdCap(s, vec3(.640,-.060,.50), vec3(.815,.03,.00), .014)); float gl=min(rg,min(br,te)); if(gl<r.x){ r=vec2(gl,16.); ft.x=0.; } }` };
  P.maid = { saw: .7, shade: 'side', jawW: .52, jawY: -.52, chinY: -.90, chinR: .17, faceW: .69, cheek: .5, cheekY: -.24, noseL: .80, noseW: 1.10, browT: .026, eyeR: .150, eyeX: .335, neckR: .37, lipM: 1, lipT: .044,
    hair: `{ float hs=sdEll(p-vec3(0.,.40,-.18), vec3(.86,.87,.98)); hs=smax(hs, -(p.y-.55+.25*abs(p.x)*2.2+.6*smoothstep(.5,-.1,p.z)), .05); hs=smax(hs,-(p.y+.40),.05); float bu=length(p-vec3(0.,.30,-1.18))-.36; hs=min(hs,bu); if(hs<r.x){ r=vec2(hs,10.); ft.x= abs(p.x)<.014&&p.z>0.?1.:0.; }
        float lo=min(sdArc(p,vec3(-.52,.62,.58),vec3(-.70,.28,.60),vec3(-.60,-.02,.62),.020), sdArc(p,vec3(.50,.64,.58),vec3(.60,.40,.66),vec3(.72,.16,.52),.017)); if(lo<r.x){ r=vec2(lo,4.); ft.x=0.; }
        vec3 c0=p-vec3(0.,.80,.02); c0.yz*=rot(.38); float ca=sdEll(c0-vec3(0.,.06,0.), vec3(.80,.52,.62)); ca=smax(ca,-(c0.y+.02),.03); float ag=atan(c0.z,c0.x), ru=sdEll(c0-vec3(0.,.02+.018*sin(ag*17.),.0), vec3(.90,.115,.72)); ca=min(ca,ru); if(ca<r.x){ r=vec2(ca,2.); ft.x= abs(c0.y-.125)<.014&&c0.z>0.?1.:0.; } }`,
    lines: `if(r.y==1.&&p.z>.2){ float a=cut2(s.xy, vec2(.225,-.40), vec2(.285,-.47), vec2(.300,-.555), .010), e=cut2(s.xy, vec2(.21,-.160), vec2(.33,-.215), vec2(.46,-.145), .011); if(min(a,e)<0.) ft.x=1.; }` };
  P.police = { saw: 1.15, shade: 'side', jawW: .50, jawY: -.60, chinY: -1.0, chinR: .19, faceW: .67, cheek: .3, noseL: 1.0, noseW: 1.25, browT: .062, neckR: .50, skullW: .82, lipM: 1,
    hair: `{ float hs=min(sdEll(s-vec3(.70,.10,-.25), vec3(.20,.34,.55)), smax(sdEll(p-vec3(0.,.10,-.22), vec3(.86,.78,.88)), p.z+.12, .05)); if(hs<r.x){ r=vec2(hs,4.); ft.x=0.; } float mv=.050*M.x+.022*M.y; float mo=sdArc(s, vec3(.0,-.485+mv,.92), vec3(.22,-.50+mv*1.1,.90), vec3(.46,-.70+mv*2.0,.68), .115)+.010*sin(s.x*40.); if(mo<r.x){ r=vec2(mo,4.); ft.x=0.; } }`,
    extra: `{ vec3 c0=p-vec3(0.,.52,-.06); c0.yz*=rot(-.05); float he=sdEll(c0, vec3(.93,1.32,1.10)); he=smax(he,-(c0.y+.02),.05); float bri=sdEll(c0-vec3(0.,-.02,.06), vec3(1.10,.10,1.36)); he=smin(he,bri,.07); float kn=length(c0-vec3(0.,1.34,0.))-.10; he=smin(he,kn,.05); if(he<r.x){ r=vec2(he,3.); ft.x= abs(c0.y-.17)<.018||abs(c0.y-.30)<.018 ? 1.:0.; if(length(c0.xy-vec2(0.,.60))<.20+.045*cos(atan(c0.y-.60,c0.x)*8.)&&c0.z>0.) r.y=9.; } }` };
  P.vicar = { saw: 1.25, noseP: .05, shade: 'side', jawW: .43, jawY: -.60, chinY: -1.10, chinR: .16, faceW: .60, cheek: -.8, noseL: 1.08, noseW: 1.12, noseHook: .2, browT: .046, neckR: .41, skullW: .78, lipM: 1, mouthY: -.69,
    hair: `{ float hs=smin(sdEll(s-vec3(.77,.06,-.28), vec3(.16,.36,.46)), sdEll(p-vec3(0.,-.02,-.76), vec3(.68,.50,.30)), .2)+.015*sin(p.y*19.+p.x*5.); if(hs<r.x){ r=vec2(hs,12.); ft.x=0.; if(gQ>.5){ float c=p.y*6.5+2.2*p.z+.5*sin(p.z*9.+p.y*4.), k=floor(c); if(abs(fract(c)-.5)<.11&&fract(p.z*2.3+k*.37)<.72) ft.x=1.; } } }`,
    lines: `if(r.y==1.&&p.z>.1){ float a=cut2(s.xy, vec2(.21,-.40), vec2(.33,-.52), vec2(.35,-.78), .017), b=min(cut2(p.xy, vec2(-.26,.45), vec2(.0,.48), vec2(.26,.45), .013), cut2(p.xy, vec2(-.20,.58), vec2(.0,.605), vec2(.20,.58), .011)), c=cut2(s.xy, vec2(.18,-.17), vec2(.31,-.24), vec2(.46,-.15), .014); if(min(a,min(b,c))<0.) ft.x=1.; }` };
  window.PEOPLE = P;
})();
