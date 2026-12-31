// THREE LIES · who's who: one recipe (cast.js), eight faces. The girl, the bride and the detective share a skull, a nose,
// brows and a fringe: plainly the same person at six, twenty-five and fifty-one.
(() => {
  // a bob cut straight across the brow and at the jaw. y0: where the fringe ends; y1: where the hair ends; w: how full
  const bob = (y0, y1, w = 1, streak = 0) => `
  { vec3 h0=p-vec3(0.,.40,-.16); float hs=sdEll(h0, vec3(${(.93 * w).toFixed(3)},.93,1.03)); hs=smin(hs, sdEll(p-vec3(0.,-.12,-.20), vec3(${(.99 * w).toFixed(3)},1.0,.90)), .25);
    hs=smax(hs, -(p.y+${(-y1).toFixed(3)}), .04);
    float wn=sdBox(p-vec3(0.,${(y0 - .90).toFixed(3)},1.0), vec3(.605,.90,1.06), .09); hs=smax(hs,-wn,.045);
    if(hs<r.x){ r=vec2(hs,4.); ft.x=0.; ${streak ? `if(abs(p.x-.34-.05*sin(p.y*3.))<.085 && p.y>-.2) r.y=10.;` : ''} } }`;
  const HER = { jawW: .45, faceW: .625, noseL: 1.02, noseW: .96, noseHook: .4, browT: .046, ears: 0 };

  const P = {};
  P.girl = { ...HER, jawW: .40, jawY: -.52, chinY: -.86, chinZ: .46, chinR: .15, faceW: .66, cheek: .5, cheekY: -.28, noseL: .74, noseW: .80, noseHook: 0, eyeR: .185, browT: .021, lipT: .046, lipM: 1, neckR: .27,
    hair: bob(.40, -.60, 1.02),
    lines: `if(r.y!=5.&&p.z>.25){ vec2 mp=vec2(p.x,p.y+jd*.6)-vec2(.02,-.635); float an=atan(mp.y,mp.x), R=length(mp/vec2(1.32,1.)); float bl=R-.185-.055*sin(an*3.+1.2)-.045*vn(mp*13.+4.)-.03*sin(an*7.+.5); float lips=min(abs(p.y-cy)-.030*cu-.004, 9.);
        if(bl<0.&&r.y!=6.&&!(abs(p.x)<mw&&abs(p.y-cy-.0)<.060*cu&&abs(p.y-cy)>.012)) r.y=15.;
        float sm=length((p.xy-vec2(-.40,-.40))*mat2(.9,.44,-.44,.9)*vec2(1.,2.1)); if(sm<.115+.03*vn(p.xy*19.)) r.y=15.; float s2=length((p.xy-vec2(-.33,-.50))*mat2(.9,.44,-.44,.9)*vec2(1.,2.4)); if(s2<.075+.02*vn(p.xy*23.)) r.y=15.; if(length((p.xy-vec2(.03,-.30))*vec2(1.,1.3))<.050+.02*vn(p.xy*21.)) r.y=15.; }` };
  P.bride = { ...HER, noseL: .96, noseHook: .2, eyeR: .172, neckR: .28, hair: bob(.36, -.62, .98),
    extra: `{ vec3 v0=p-vec3(0.,.35,-.28); float ve=sdEll(v0, vec3(1.12,1.10,1.12)); ve=smax(ve, -sdEll(v0,vec3(1.08,1.06,1.08)), .02); float dr=sdCone(p, vec3(0.,.3,-.65), vec3(0.,-3.2,-1.1), 1.08, 1.55); dr=max(dr,-(dr+.05)); ve=min(ve, dr); ve=smax(ve, p.z+.10-.22*p.y, .03);
        if(ve<r.x){ r=vec2(ve,13.); ft.x=0.; } for(int i=0;i<5;i++){ float a=-.75+.375*float(i); vec3 c=vec3(sin(a)*.98,.62+cos(a)*.52,.12+.35*cos(a)*.6); float b=length(p-c)-.135-.02*sin(atan(p.y-c.y,p.x-c.x)*5.); if(b<r.x){ r=vec2(b,2.); ft.x=0.; } } }` };
  P.her = { ...HER, hair: bob(.36, -.64, 1.0, 1),
    lines: `if(r.y==1.){ float a=sdArc(s, vec3(.21,-.37,.86), vec3(.33,-.50,.72), vec3(.36,-.66,.60), .016); float e=sdArc(s, vec3(.20,-.185,.78), vec3(.32,-.235,.76), vec3(.44,-.17,.62), .011); if(min(a,e)<.006) ft.x=1.; }` };
  P.groom = { jawW: .47, jawY: -.60, chinY: -1.0, chinR: .16, faceW: .64, noseL: 1.08, noseW: 1.05, browT: .055, neckR: .37, lipM: 1,
    hair: `{ float hs=sdEll(p-vec3(0.,.42,-.16), vec3(.87,.88,1.0)); float hl=.62+.16*sin(p.x*2.2+1.); hs=smax(hs, -(p.y-hl+.95*smoothstep(.55,-.1,p.z)+.10*(1.-smoothstep(.62,.80,abs(p.x)))), .05); hs=smax(hs,-(p.y+.12),.03); float pa=abs(p.x+.30-.12*(p.z-.3))-.018; if(hs<r.x){ r=vec2(hs,4.); ft.x= pa<0.&&p.z>-.2?1.:0.; } }` };
  P.nephew = { jawW: .42, jawY: -.62, chinY: -1.06, chinZ: .50, chinR: .14, faceW: .59, cheek: -.6, noseL: 1.16, noseW: .92, noseHook: .7, browT: .050, neckR: .33, skullW: .77, lipM: 1,
    hair: `{ float hs=sdEll(p-vec3(0.,.40,-.18), vec3(.82,.86,1.0)); hs=smax(hs, -(p.y-.60-.10*abs(p.x)+1.0*smoothstep(.55,-.1,p.z)), .04); hs=smax(hs,-(p.y+.16),.03); if(hs<r.x){ r=vec2(hs,4.); ft.x=0.; } }`,
    lines: `if(r.y==1.||r.y==7.){ float a=sdArc(s, vec3(.03,-.53,.88), vec3(.17,-.545,.86), vec3(.30,-.605,.72), .020); if(a<.010) r.y=6.; }` };
  P.doctor = { jawW: .49, jawY: -.56, chinY: -.95, chinR: .20, faceW: .68, cheek: .6, cheekY: -.24, noseL: 1.04, noseW: 1.22, browT: .066, whiteBrow: 1, neckR: .36, skullW: .82, lipM: 1,
    hair: `{ float hs=smin(sdEll(s-vec3(.80,.02,-.28), vec3(.20,.42,.50)), sdEll(p-vec3(0.,-.02,-.78), vec3(.72,.55,.32)), .2)+.022*sin(p.y*17.+p.x*5.); if(hs<r.x){ r=vec2(hs,10.); ft.x=0.; }
        float mo=sdArc(s, vec3(-.03,-.50,.93), vec3(.20,-.505,.90), vec3(.43,-.67,.68), .092)+.007*sin(s.x*52.); if(mo<r.x){ r=vec2(mo,10.); ft.x=0.; } }`,
    lines: `if(r.y==1.){ float a=sdArc(s, vec3(.25,-.33,.84), vec3(.42,-.44,.68), vec3(.47,-.68,.52), .015); float b=sdArc(s, vec3(.26,.49,.72), vec3(.0,.53,.80), vec3(-.2,.49,.72), .010); float c=sdArc(s, vec3(.22,.62,.62), vec3(.0,.65,.70), vec3(-.2,.62,.62), .009);
        float e1=sdArc(s, vec3(.55,.03,.56), vec3(.63,.09,.46), vec3(.70,.14,.34), .009), e2=sdArc(s, vec3(.55,-.03,.55), vec3(.63,-.05,.44), vec3(.70,-.07,.33), .009); if(min(min(a,min(b,c)),min(e1,e2))<.006) ft.x=1.; }`,
    extra: `{ vec3 g0=s-vec3(.315,-.015,.90); g0.xz*=rot(.16); float rg=length(vec2(length(g0.xy)-.262, g0.z))-.0155; float br=sdArc(s, vec3(.0,.05,1.0), vec3(.04,.06,1.0), vec3(.075,.03,.97), .015); float te=sdCap(s, vec3(.555,.02,.84), vec3(.82,.03,.05), .014); float gl=min(rg,min(br,te)); if(gl<r.x){ r=vec2(gl,16.); ft.x=0.; } }` };
  P.maid = { jawW: .43, jawY: -.58, chinY: -.96, chinR: .15, faceW: .60, cheek: -.8, noseL: .98, noseW: .9, browT: .036, neckR: .28, lipM: 1, lipT: .044,
    hair: `{ float hs=sdEll(p-vec3(0.,.40,-.18), vec3(.86,.87,.98)); hs=smax(hs, -(p.y-.55+.25*abs(p.x)*2.2+.6*smoothstep(.5,-.1,p.z)), .05); hs=smax(hs,-(p.y+.40),.05); float bu=length(p-vec3(0.,.30,-1.18))-.36; hs=min(hs,bu); if(hs<r.x){ r=vec2(hs,4.); ft.x= abs(p.x)<.014&&p.z>0.?1.:0.; }
        vec3 c0=p-vec3(0.,.80,.02); c0.yz*=rot(.38); float ca=sdEll(c0, vec3(.80,.40,.50)); ca=smax(ca,-(c0.y+.02),.03); float ru=sdEll(c0-vec3(0.,.03,.0), vec3(.93+.035*sin(atan(c0.z,c0.x)*26.),.085,.66)); ca=min(ca,ru); if(ca<r.x){ r=vec2(ca,2.); ft.x=0.; } }`,
    lines: `if(r.y==1.){ float a=sdArc(s, vec3(.20,-.37,.85), vec3(.31,-.50,.72), vec3(.34,-.64,.61), .014); float e=sdArc(s, vec3(.19,-.18,.78), vec3(.32,-.235,.76), vec3(.45,-.16,.62), .011); if(min(a,e)<.006) ft.x=1.; }` };
  P.police = { jawW: .50, jawY: -.60, chinY: -1.0, chinR: .19, faceW: .67, cheek: .3, noseL: 1.0, noseW: 1.25, browT: .062, neckR: .40, skullW: .82, lipM: 1,
    hair: `{ float hs=sdEll(s-vec3(.70,.10,-.25), vec3(.20,.34,.55)); if(hs<r.x){ r=vec2(hs,4.); ft.x=0.; } float mo=sdArc(s, vec3(.0,-.485,.92), vec3(.22,-.50,.90), vec3(.46,-.70,.68), .115)+.010*sin(s.x*40.); if(mo<r.x){ r=vec2(mo,4.); ft.x=0.; } }`,
    extra: `{ vec3 c0=p-vec3(0.,.52,-.06); c0.yz*=rot(-.05); float he=sdEll(c0, vec3(.93,1.32,1.10)); he=smax(he,-(c0.y+.02),.05); float bri=sdEll(c0-vec3(0.,-.02,.06), vec3(1.10,.10,1.36)); he=smin(he,bri,.07); float kn=length(c0-vec3(0.,1.34,0.))-.10; he=smin(he,kn,.05); if(he<r.x){ r=vec2(he,3.); ft.x= abs(c0.y-.17)<.018||abs(c0.y-.30)<.018 ? 1.:0.; if(length(c0.xy-vec2(0.,.60))<.20+.045*cos(atan(c0.y-.60,c0.x)*8.)&&c0.z>0.) r.y=9.; }
        float st=sdCap(s, vec3(.80,.42,.05), vec3(.34,-1.02,.40), .026); if(st<r.x){ r=vec2(st,3.); ft.x=0.; } }` };
  window.PEOPLE = P;
})();
