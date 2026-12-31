/* Andronicus scenes: the living backdrop of every game, drawn on the graphics card (WebGL).
 * One shader per zone gives the short intro and the calm background that stays behind the game,
 * so the intro melts into the game instead of cutting to it.
 *
 *   AndScenes.intro({ zone, title, panel })  2.4 s, click / key to skip
 *   AndScenes.ambient(panel, zone)           quiet backdrop: movement at the sides only
 *   AndScenes.burst(zone, element, power)    a right answer: leaves, droplets, sparks, stars…
 *   AndScenes.shower(zone)                   a finished round: the same, over the whole screen
 *
 * No WebGL or "reduce motion" switched on: the plain zone colours are used and nothing moves.
 */
(function () {
  "use strict";

  var COMMON =
    "precision highp float;uniform vec2 R;uniform float T,P,A;" +
    "float h1(float n){return fract(sin(n*127.1)*43758.5453);}" +
    "float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}" +
    "vec2 h22(vec2 p){return vec2(h2(p),h2(p+37.3));}" +
    "float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);" +
    "return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}" +
    "float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}" +
    "float ss(float a,float b,float x){return smoothstep(a,b,x);}" +
    "float ez(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}" +
    "vec3 C(float r,float g,float b){return vec3(r,g,b)/255.;}";

  /* p is 0→1 during the intro and stays at 1 in the backdrop. */
  var FRAG = {
    /* ---- Vocabulary: a misty conifer forest, layer behind layer, with light falling through it ---- */
    forest:
      "float tree(vec2 u,float s,float fr,float seed,float ht){" +
      " float x=u.x*fr+seed;float d=0.;" +
      " for(int k=-1;k<=1;k++){float c=floor(x)+float(k);if(ns(vec2(c/fr*1.5,seed*2.3))<s)continue;float r=h1(c+seed*7.);" +
      "  float cx=c+.5+(r-.5)*.7;float H=ht*(.55+.65*h1(c*3.1+seed));" +
      "  float y=(u.y)/H;if(y<0.||y>1.)continue;float dx=abs(x-cx)/fr;" +
      "  float br=fract(y*(9.+4.*r)+.08*sin(c*9.));" +
      "  float w=H*.21*(1.-y)*(.55+.6*(1.-br))+.0016;" +
      "  w*=.86+.3*ns(vec2(x*60./fr+c,y*46.));" +
      "  d=max(d,ss(.0035,-.0015,dx-w));" +
      "  d=max(d,step(dx,.0032*H*6.)*step(y,.16));}" +
      " return d;}" +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){" +
      " float z=mix(1.55,1.,ez(p));float up=mix(-.12,0.,ez(p));" +
      " vec3 sky=mix(C(208.,224.,200.),C(226.,236.,220.),ss(.15,.9,uv.y));" +
      " vec2 sun=vec2(.34,.36);float sd=length(q-sun);" +
      " vec3 c=sky+C(255.,240.,196.)*.20*exp(-sd*3.6);" +
      " for(int i=0;i<6;i++){float f=float(i)/5.;" +
      "  float zz=mix(1.,z,.25+.9*f);vec2 u=q/zz;u.x+=(1.-p)*.10*f+.004*sin(t*.12+f*4.);" +
      "  float gy=mix(.06,-.47,f)+up*f+.05*ns(vec2(u.x*2.3+f*9.,f*5.))-.02;" +
      "  vec3 tc=mix(C(188.,211.,184.),C(38.,82.,58.),pow(f,1.25));" +
      "  float hs=mix(.17,.62,f*f);float tr=tree(vec2(u.x+.0022*f*sin(t*.7+u.x*7.)*ss(gy,gy+hs,u.y),u.y-gy),0.,mix(17.,4.6,f),f*13.7+2.,hs);" +
      "  float gr=ss(.004,-.004,u.y-gy-.012*ns(vec2(u.x*90.,f)));" +
      "  float m=max(tr,gr);tc=mix(tc,tc+C(70.,72.,30.)*.55,ss(.5,0.,length(u-sun))*(.3+.7*tr));" +
      "  float mist=.62*(1.-f)*fb(vec2(u.x*2.2+t*.03*(1.+f),u.y*5.+f*4.));" +
      "  c=mix(c,mix(tc,C(233.,241.,226.),ss(gy+hs*.75,gy-.03,u.y)*.55*(1.-f*.7)+mist*.5),m);" +
      "  c=mix(c,C(240.,246.,233.),.14*(1.-f)*fb(vec2(u.x*1.7-t*.04,u.y*4.+f*8.)));}" +
      " float a=atan(q.y-.62,q.x-.44);float ray=fb(vec2(a*9.,t*.09))*fb(vec2(a*23.+3.,t*.05));" +
      " c+=C(255.,249.,214.)*ss(.15,.55,ray)*.24*ss(-.55,.55,q.y);" +
      " for(int i=0;i<22;i++){float k=float(i);vec2 s=vec2(h1(k)*2.4-1.2+.05*sin(t*.4+k),fract(h1(k+9.)+t*(.012+.012*h1(k+3.)))-.5);" +
      "  float d=length(q-s);c+=C(255.,250.,210.)*.55*exp(-d*d*(26000.-16000.*h1(k+5.)))*(.5+.5*sin(t*1.3+k*2.));}" +
      " return c;}",

    /* ---- Word wheel: under the surface, with caustics, light shafts, bubbles and a shoal ---- */
    ocean:
      "float cau(vec2 p,float t){p=mod(p*6.2831,6.2831)-250.;vec2 i=p;float c=1.;" +
      " for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));" +
      "  i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));" +
      "  c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}" +
      " c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}" +
      "vec4 fish(vec2 u,float t,float k){float wag=sin(t*9.+k*5.)*.16;u.y+=wag*ss(.15,-1.05,u.x)*(u.x-.1)*.6;" +
      " float b=u.x>-.62?.33*sqrt(max(0.,1.-pow((u.x-.12)/.86,2.)))*(1.-.38*ss(.1,-.62,u.x)):0.;" +
      " float body=ss(.03,-.02,abs(u.y)-b);" +
      " float tl=ss(.03,-.02,abs(u.y)-(.06+(-u.x-.55)*.72))*step(u.x,-.55)*ss(-1.08,-.98,u.x+.16*abs(u.y));" +
      " float fin=ss(.03,-.02,abs(u.y-.3)-.13*(1.-abs(u.x-.02)*2.4))*step(0.,u.y);" +
      " float s=u.y/max(b,.05);vec3 a=mix(C(20.,102.,122.),C(238.,116.,92.),step(.62,h1(k*3.7)));" +
      " vec3 lo=mix(C(214.,242.,238.),C(255.,222.,200.),step(.62,h1(k*3.7)));" +
      " vec3 c=mix(lo,a,ss(-.55,.5,s));c+=.24*ss(.12,.0,abs(s-.38));" +
      " float sc=ss(.35,.5,length(fract(vec2(u.x*11.+.5*step(1.,mod(u.y*15.,2.)),u.y*15.))-.5));c-=.07*sc*body;" +
      " c=mix(c,a*.72,max(tl,fin)*(1.-body)*(.7+.3*sin(u.y*60.)));" +
      " c=mix(c,a*.5,ss(.035,.0,abs(length((u-vec2(.42,0.))*vec2(1.2,.75))-.27))*step(u.x,.42)*body*.6);" +
      " float e=length(u-vec2(.62,.06));c=mix(c,vec3(1.),ss(.085,.07,e));c=mix(c,C(12.,34.,44.),ss(.055,.04,e));" +
      " return vec4(c,max(body,max(tl,fin)*.92));}" +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){" +
      " float line=mix(-.62,.95,ez(p/.62))+.022*sin(q.x*9.+t*2.6)+.013*sin(q.x*21.-t*3.7)+.05*(fb(vec2(q.x*3.+t*.6,t*.4))-.5);" +
      " float dep=line-q.y;vec3 air=mix(C(224.,244.,241.),C(247.,252.,250.),uv.y);" +
      " vec2 w=q+.006*vec2(sin(q.y*30.+t*1.7),cos(q.x*26.+t*1.4));" +
      " vec3 c=mix(C(66.,170.,172.),C(214.,243.,238.),ss(-.55,.52,w.y));" +
      " vec2 cp=vec2(w.x*1.1,w.y*1.5+.25*w.x)/(1.+.35*(w.y+.5));c+=cau(cp*.62,t*.42)*C(200.,255.,246.)*.42*ss(.5,-.5,w.y);" +
      " float a=(w.x-.2)/(1.55-w.y);float ray=fb(vec2(a*7.+t*.05,t*.07))*fb(vec2(a*19.-t*.04,2.));c+=ss(.16,.62,ray)*.26*ss(-.62,.5,w.y);" +
      " for(int i=0;i<3;i++){float f=float(i);vec2 g=vec2(w.x*(5.+f*4.),w.y*(5.+f*4.)-t*(.45+.2*f));vec2 id=floor(g);vec2 o=h22(id+f*17.);" +
      "  if(o.x>.86){vec2 d=fract(g)-.5-(o-.5)*.5-vec2(.09*sin(t*2.+o.y*9.),0.);float r=.07+.13*o.y;float l=length(d);" +
      "   c+=.42*ss(r,r-.012,l)*ss(r-.05,r,l)+.05*ss(r,r-.012,l);c+=.8*ss(.03,.0,length(d-vec2(-r*.38,r*.4)));}}" +
      " float go=p*2.3;for(int i=0;i<13;i++){float k=float(i);float sp=.07+.05*h1(k+2.);float dir=k<8.?1.:-1.;" +
      "  float x=fract(h1(k)*1.+t*sp*.55+(k<8.?go*.24:go*.05))*3.4-1.7;x*=dir;" +
      "  float y=(k<8.?-.17+.26*(h1(k+4.)-.5)+.03*sin(t*.9+k):-.42+.8*h1(k+6.))+.05*sin(x*2.+k);" +
      "  float sz=(k<8.?.062:.036)*(.75+.5*h1(k+8.));vec2 u=(w-vec2(x,y))/sz;u.x*=dir;" +
      "  if(abs(u.x)<1.3&&abs(u.y)<.7){vec4 fc=fish(u,t,k);c=mix(c,mix(fc.rgb,C(120.,200.,198.),k<8.?.1:.42),fc.a);}}" +
      " c=mix(c,vec3(1.),ss(.035,.0,abs(dep))*.8*(.6+.6*fb(vec2(q.x*26.,t*2.))));" +
      " c+=.22*ss(.16,.0,dep)*step(0.,dep);return mix(air,c,ss(-.002,.003,dep));}",

    /* ---- Flashcards: real-looking fire, simulated with drifting noise ---- */
    fire:
      "vec3 scene(vec2 uv,vec2 q,float t,float p){" +
      " float surge=p<1.?1.35*ss(.06,.42,p)*(1.-ss(.58,.98,p)):0.;" +
      " float side=pow(abs(uv.x-.5)*2.,3.2);float H=.13+.40*side*(1.-min(1.,surge))+surge*(.62+.2*sin(q.x*3.+2.));" +
      " vec3 c=mix(C(253.,226.,204.),C(255.,247.,238.),ss(0.,.75,uv.y));" +
      " c+=C(255.,160.,80.)*.20*exp(-uv.y*(4.2-2.4*surge))*(.85+.15*sin(t*7.));" +
      " vec2 u=vec2(q.x*4.2,q.y*1.9-t*1.15);vec2 wp=vec2(fb(u*1.3+t*.2),fb(u*1.3+7.));" +
      " float n=fb(u+1.5*wp+vec2(0.,-t*.5));float n2=fb(u*2.7+2.*wp-vec2(0.,t*1.2));" +
      " float f=(H-uv.y)/H+(n-.5)*1.35+(n2-.5)*.6;f*=ss(H*1.9,H*.2,uv.y);" +
      " c=mix(c,C(214.,62.,40.),ss(.12,.34,f)*.86);c=mix(c,C(238.,104.,44.),ss(.3,.62,f));" +
      " c=mix(c,C(252.,168.,72.),ss(.55,.95,f));c=mix(c,C(255.,232.,170.),ss(.9,1.45,f));" +
      " for(int i=0;i<26;i++){float k=float(i);float l=fract(h1(k)+t*(.10+.13*h1(k+1.)));" +
      "  float sx=(h1(k+3.)<.5?-1.:1.)*(R.x/R.y*.5)*(.72+.27*h1(k+4.));sx=mix(sx,(h1(k+6.)-.5)*1.7,step(.01,surge)*step(.5,h1(k+7.)));" +
      "  vec2 s=vec2(sx+.05*sin(l*9.+k)*l,-.5+l*(.5+.55*h1(k+5.)));vec2 d=q-s;d.y*=.6;" +
      "  c=mix(c,mix(C(255.,236.,170.),C(226.,74.,40.),l),exp(-dot(d,d)*(90000.-50000.*h1(k+8.)))*(1.-l));}" +
      " return c;}",

    /* ---- Dictation: five strings, really vibrating, with engraved notes riding on them ---- */
    music:
      "float str(float x,float i,float t,float p){float w=0.;float L=R.x/R.y;float u=x/L+.5;" +
      " float at=p<1.?p*2.4-.12*i-.1:t*.33+i*.37;float ph=p<1.?at:fract(at)*3.;float d=ph<0.?0.:exp(-ph*(p<1.?1.5:1.9));" +
      " float am=p<1.?.055:.013;for(int k=1;k<5;k++){float n=float(k);w+=sin(3.14159*n*u)*cos(ph*(13.+i)*n)/(n*n)*(k==2?-1.:1.);}" +
      " return am*d*w;}" +
      "float base(float x,float i,float t){return (i-2.)*.052+.05*sin(x*1.5+.6)+.012*sin(t*.25+x);}" +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float en=ez(p*1.5);" +
      " vec3 c=mix(C(222.,212.,243.),C(248.,245.,254.),ss(0.,.9,uv.y));" +
      " c=mix(c,C(236.,206.,238.),.55*fb(q*1.4+t*.03)*ss(.2,-.5,q.y));" +
      " vec2 g=q*3.4;float m=3.+sin(t*.05),n=5.+cos(t*.041);" +
      " float ch=cos(n*g.x)*cos(m*g.y)-cos(m*g.x)*cos(n*g.y);float sand=ss(.16,.0,abs(ch))*ss(.45,.75,ns(q*420.));" +
      " c=mix(c,C(122.,92.,196.),sand*.19);" +
      " float yo=mix(0.,-.30,ez((p-.55)*2.2));vec2 v=q-vec2(0.,yo);float px=1.6/R.y;" +
      " for(int i=0;i<5;i++){float k=float(i);float dr=ss(k*.05,k*.05+.3,p*1.4-(uv.x)*.25);" +
      "  float y=base(v.x,k,t)+str(v.x,k,t,p);float d=abs(v.y-y);float bl=abs(str(v.x,k,t,p))*.35;" +
      "  c=mix(c,C(82.,54.,158.),dr*.75*ss(px*1.3+bl,px*.2,d));c+=C(180.,130.,255.)*.10*dr*exp(-d*70.);}" +
      " float L=R.x/R.y;for(int i=0;i<9;i++){float k=float(i);float x=mod(h1(k*2.3)*.12+k*.36+t*.035+p*.5,3.2)-1.6;" +
      "  float ln=floor(h1(k+1.7)*7.)*.5+.5;float y=base(x,ln,t)+str(x,floor(ln),t,p);vec2 d=v-vec2(x,y);" +
      "  float ca=.94,sa=.34;vec2 r=vec2(ca*d.x+sa*d.y,-sa*d.x+ca*d.y);float hd=length(r/vec2(.031,.021));" +
      "  float up=ln<2.2?1.:-1.;vec2 st=d-vec2(.027*up,0.);float stem=ss(.0035,.0015,abs(st.x))*step(0.,st.y*up)*step(st.y*up,.165);" +
      "  float hollow=step(.7,h1(k+5.));float nt=ss(1.05,.93,hd)*(1.-hollow*ss(.72,.6,length(r/vec2(.031,.0135))));" +
      "  float fl=0.;if(hollow<.5&&h1(k+8.)>.45){vec2 e=st-vec2(0.,.165*up);e.y*=-up;float cx=.052*sin(clamp(e.y/.11,0.,1.)*2.6);fl=ss(.004,.001,abs(e.x-cx)-.007*(1.-e.y/.12))*step(0.,e.y)*step(e.y,.115);}" +
      "  c=mix(c,C(52.,32.,112.),max(nt,max(stem,fl))*ss(.1,.4,p)*ss(L*.5,L*.5-.16,abs(x)));}" +
      " return c;}",

    /* ---- Grammar: a spiral galaxy in daylight colours, with a ringed planet ---- */
    space:
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float e=ez(p);" +
      " vec3 c=mix(C(226.,222.,246.),C(247.,245.,254.),ss(0.,1.,uv.y));" +
      " vec2 o=q-vec2(mix(0.,-.12,e),mix(0.,.06,e));o*=mix(3.1,1.,e);" +
      " float rt=-.45;o=mat2(cos(rt),-sin(rt),sin(rt),cos(rt))*o;o.y*=1.75;float r=length(o);float a=atan(o.y,o.x);" +
      " float sw=a*2.+log(r+.03)*5.2-t*.10-e*2.6;float n=fb(vec2(cos(a),sin(a))*r*5.+vec2(t*.02,0.)+3.);" +
      " float arm=pow(.5+.5*cos(sw+n*2.4),2.4);float dn=arm*exp(-r*1.9)*(.45+1.1*n);" +
      " vec3 gc=mix(C(196.,72.,164.),C(92.,86.,206.),ss(.05,.42,r));gc=mix(gc,C(46.,164.,190.),ss(.38,.95,r));" +
      " c=mix(c,gc,clamp(dn*1.35,0.,.82));" +
      " float dust=pow(.5+.5*cos(sw+n*2.4+1.1),6.)*exp(-r*2.2);c=mix(c,C(70.,52.,132.),dust*.30*n);" +
      " c=mix(c,C(255.,238.,228.),clamp(1.25*exp(-r*r*62.)+.42*exp(-r*7.),0.,1.));" +
      " for(int l=0;l<3;l++){float f=float(l);float s=9.+f*9.;vec2 g=q*s*mix(.45,1.,e)+f*13.;vec2 id=floor(g);vec2 h=h22(id);" +
      "  if(h.x>.62){vec2 d=fract(g)-.5-(h-.5)*.6;float tw=.55+.45*sin(t*(1.+h.y*2.)+h.x*40.);float br=(.4+h.y);" +
      "   float s1=exp(-dot(d,d)*(500.-f*120.))*br;float cr=(exp(-abs(d.x)*90.)*exp(-abs(d.y)*13.)+exp(-abs(d.y)*90.)*exp(-abs(d.x)*13.))*step(.86,h.y);" +
      "   vec3 sc=h.x>.84?C(66.,44.,150.):vec3(1.);c=mix(c,sc,clamp((s1+cr)*tw,0.,1.));}}" +
      " float L=R.x/R.y*.5;vec2 pc=vec2(L-mix(-.3,.15,e),-.5+mix(-.4,.17,e));vec2 d=q-pc;float pr=.115;" +
      " float ta=-.32;vec2 rr=mat2(cos(ta),-sin(ta),sin(ta),cos(ta))*d;float rg=length(rr*vec2(1.,3.7));" +
      " float ring=ss(pr*1.38,pr*1.44,rg)*ss(pr*2.18,pr*2.1,rg)*(.55+.45*sin(rg*260.))*(1.-ss(.004,.0,abs(rg-pr*1.8)));" +
      " vec3 rc=mix(C(150.,120.,206.),C(232.,196.,226.),.5+.5*sin(rg*90.));float bk=step(0.,rr.y);" +
      " c=mix(c,rc,ring*bk*.85);float pd=length(d);if(pd<pr){vec3 nn=vec3(d/pr,sqrt(max(0.,1.-pd*pd/pr/pr)));" +
      "  float li=clamp(dot(nn,normalize(vec3(-.6,.62,.5))),0.,1.);float bd=rr.y/pr;float wb=fb(vec2(rr.x*16.+t*.12,bd*7.));" +
      "  vec3 pcol=mix(C(124.,104.,214.),C(206.,150.,214.),ss(.3,.7,fract(bd*2.3+wb*.45)));pcol=mix(pcol,C(238.,214.,236.),.4*ss(.55,.7,wb));" +
      "  pcol*=.36+.86*li;pcol+=.35*pow(1.-nn.z,3.)*C(190.,190.,255.);pcol*=1.-.35*ss(.02,.0,abs(rr.y-.028))*step(abs(rr.x),pr);" +
      "  c=mix(c,pcol,ss(pr,pr-.003,pd));}c=mix(c,rc,ring*(1.-bk)*.95);return c;}",

    /* ---- Tenses & verbs: wind-carved dunes, crisp ridges and blowing sand ---- */
    desert:
      "float rid(float x,float f){return .16*ns(vec2(x*1.15+f*5.3,f*3.1))+.055*ns(vec2(x*2.9+f*9.,f))+.03*sin(x*2.1+f*4.);}" +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float e=ez(p);" +
      " vec3 c=mix(C(251.,221.,212.),C(243.,232.,240.),ss(-.1,.5,q.y));c=mix(c,C(255.,240.,226.),.5*exp(-pow((q.y+.02)*6.,2.)));" +
      " vec2 s=vec2(min(.62,R.x/R.y*.5-.12),mix(-.12,.25,e));float sd=length(q-s);float hz=.0016*sin(q.y*150.+t*4.);sd=length(q+vec2(hz,0.)-s);" +
      " c+=C(255.,170.,140.)*.34*exp(-sd*4.6);c=mix(c,mix(C(250.,150.,128.),C(255.,206.,176.),ss(-.08,.1,q.y-s.y)),ss(.083,.079,sd));" +
      " c=mix(c,C(255.,244.,240.),.42*ss(.5,.78,fb(vec2(q.x*1.6+t*.012,q.y*9.)))*ss(.02,.3,q.y));" +
      " for(int i=0;i<5;i++){float f=float(i)/4.;float x=q.x*mix(1.5,.62,f)+(1.-e)*(.12+.55*f)+t*.0015*(1.+f)+f*2.7;" +
      "  float b=mix(-.02,-.56,f)-(1.-e)*.12*f;float y=b+rid(x,f)*(1.+.6*f);float d=y-q.y;if(d>-.02){" +
      "   float sl=(rid(x+.012,f)-rid(x-.012,f))/.024;float edge=.10*(1.+f)*ns(vec2(x*2.2+f*3.,d*6.));" +
      "   float lit=ss(-.10,.16,sl+.55*(ns(vec2(x*3.+d*3.5,f*7.+d*2.))-.5)+.10);" +
      "   vec3 hi=mix(C(246.,212.,204.),C(240.,176.,160.),f);vec3 lo=mix(C(222.,176.,180.),C(168.,92.,104.),f);" +
      "   vec3 dc=mix(lo,hi,lit);float rp=sin((d*(210.-120.*f)+3.2*ns(vec2(x*9.,d*16.))+x*14.));dc+=.028*f*rp*lit*ss(.0,.05,d);" +
      "   dc+=.035*(ns(q*R.y*.7)-.5);dc=mix(dc,C(251.,226.,218.),.35*(1.-f));dc+=.09*ss(.007,.0,abs(d))*lit;" +
      "   c=mix(c,dc,ss(-.0015,.0015,d));}" +
      "  float pl=ss(.05,.0,-d)*step(d,0.)*fb(vec2(x*9.-t*(1.1+2.*(1.-e)),q.y*46.));c=mix(c,C(255.,236.,228.),pl*(.55+.5*(1.-e))*ss(.3,.6,pl*2.));}" +
      " float st=fb(vec2(q.x*2.4-t*2.2,q.y*62.));c=mix(c,C(255.,240.,234.),ss(.6,.8,st)*.65*(1.-ss(.5,1.,p))*ss(.35,-.3,q.y));return c;}",

    /* ---- Blown Away: high cloud, sunlight and long threads of wind ---- */
    wind:
      "float cl(vec2 u,float t){vec2 w=vec2(fb(u*1.2+t*.05),fb(u*1.2+5.));return fb(u*vec2(1.,1.7)+w*.9);}" +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float go=t*.10+p*p*1.1;" +
      " vec3 c=mix(C(206.,232.,248.),C(112.,184.,234.),ss(-.1,1.,uv.y));vec2 u=vec2(q.x*1.5-go,q.y*2.3);" +
      " float d=cl(u,t);float d2=cl(u+vec2(-.11,.16),t);float m=ss(.40,.66,d);" +
      " vec3 cc=mix(C(166.,196.,222.),vec3(1.),clamp(.62+(d-d2)*3.4,0.,1.));c=mix(c,cc,m*.95);" +
      " for(int i=0;i<9;i++){float k=float(i);float ph=fract(h1(k)+p*1.25+t*.06);float x0=mix(-1.9,1.9,ph);" +
      "  float y=(h1(k+2.)-.5)*.86+.05*sin(q.x*2.6+k*2.)+.02*sin(q.x*7.+k);float ln=.34+.3*h1(k+4.);float r=(x0-q.x)/ln;" +
      "  float curl=0.;vec2 cc2=vec2(x0,(h1(k+2.)-.5)*.86+.05*sin(x0*2.6+k*2.)+.02*sin(x0*7.+k)+.045);vec2 dv=q-cc2;float an=atan(dv.x,-dv.y);an=an<0.?an+6.2831:an;" +
      "  float rad=.045*(1.-.11*an);curl=ss(.0042,.0012,abs(length(dv)-rad))*step(an,5.2);" +
      "  float th=ss(.0045,.0010,abs(q.y-y))*step(0.,r)*pow(max(0.,1.-r),1.4);c=mix(c,vec3(1.),max(th,curl)*.92*ss(0.,.08,ph)*ss(1.,.86,ph));}" +
      " return c;}",

    /* ---- Leaderboard: open grassland at first light ---- */
    zoo:
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float e=ez(p);" +
      " vec3 c=mix(C(246.,226.,222.),C(228.,234.,230.),ss(-.1,.5,q.y));vec2 s=vec2(.1,mix(-.2,-.01,e));float sd=length(q-s);" +
      " c+=C(255.,186.,160.)*.20*exp(-sd*3.4);c=mix(c,C(255.,238.,222.),ss(.105,.10,sd)*.95);" +
      " c=mix(c,vec3(1.),.4*ss(.5,.8,fb(vec2(q.x*1.3-t*.01,q.y*8.+2.)))*ss(.0,.3,q.y));" +
      " for(int i=0;i<3;i++){float f=float(i)/2.;float x=q.x+(1.-e)*.12*f;float y=mix(-.08,-.26,f)+.09*ns(vec2(x*1.4+f*7.,f))+.012*ns(vec2(x*14.,f));" +
      "  vec3 hc=mix(C(210.,206.,204.),C(142.,160.,142.),f);float tr=0.;for(int k=-1;k<=1;k++){float g=floor(x*1.6+f*3.)+float(k);if(h1(g+f*5.)>.42){" +
      "   vec2 o=vec2(x-(g+.5+(h1(g*3.)-.5)*.6-f*3.)/1.6,q.y-y+.03);float H=.085+.05*f;float cr=length((o-vec2(0.,H))/vec2(H*.95,H*.27))+.35*(ns(o*170.)-.5);" +
      "   tr=max(tr,ss(1.,.9,cr)*step(H*.84+.01*ns(o*120.),o.y));float br=abs(abs(o.x)-max(0.,o.y-H*.35)*.62);tr=max(tr,ss(.0036,.0014,br)*step(0.,o.y)*step(o.y,H*.95));}}" +
      "  c=mix(c,hc*.86,tr);c=mix(c,hc,ss(.002,-.002,q.y-y));c=mix(c,C(248.,234.,228.),.30*(1.-f)*ss(y+.03,y-.10,q.y)*step(q.y,y));}" +
      " for(int j=0;j<4;j++){float f=float(j);float fr=34.-f*6.;float x=(q.x+(1.-e)*.08*f)*fr+f*7.3;vec3 gc=mix(C(150.,170.,140.),C(66.,98.,74.),f/3.);float gy=-.40-f*.035;" +
      "  for(int k=-2;k<=2;k++){float g=floor(x)+float(k);float r=h1(g+f*31.);float H=(.09+.13*r)*(1.+.18*f);float yy=(q.y-gy)/H;if(yy<0.||yy>1.)continue;" +
      "   float bend=(r-.5)*1.7+.55*sin(t*.9+g*.35+f)+(1.-e)*.9;float xx=g+.5+bend*yy*yy*1.3;float w=.22*(1.-yy)+.02+.5*exp(-yy*11.);c=mix(c,gc*(.82+.36*yy),ss(w,w-.09,abs(x-xx)));}" +
      "  c=mix(c,gc*.82,ss(.001,-.001,q.y-gy));}" +
      " for(int i=0;i<9;i++){float k=float(i);vec2 b=vec2(-1.1+1.5*e+t*.02+.07*k-.02*h1(k)*k,.27+.05*abs(k-4.)*.5-.02*k*h1(k+1.)+.01*sin(t+k));b.x=mod(b.x+1.4,2.8)-1.4;" +
      "  vec2 d=q-b;float fl=.55+.5*sin(t*7.+k*1.7);float w=abs(d.y-abs(d.x)*fl+abs(d.x)*abs(d.x)*22.*fl);c=mix(c,C(66.,54.,74.),ss(.0028,.0008,w)*step(abs(d.x),.017)*.85);}" +
      " return c;}",
    /* ---- Weeds: a flower meadow in spring, hills behind it ---- */
    meadow:
      "vec3 petal(float k){return k<.24?C(226.,78.,92.):k<.46?C(240.,150.,184.):k<.66?C(252.,246.,250.):k<.84?C(104.,116.,206.):C(196.,120.,206.);}" +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float e=ez(p);" +
      " vec3 c=mix(C(238.,246.,240.),C(168.,212.,234.),ss(-.05,.55,q.y));" +
      " float cl=fb(vec2(q.x*1.6+t*.012,q.y*4.));c=mix(c,vec3(1.),ss(.48,.76,cl)*.85*ss(.02,.25,q.y));" +
      " for(int i=0;i<5;i++){float f=float(i)/4.;float x=q.x+(1.-e)*.16*f+f*3.7;float y=mix(.12,-.30,f)+mix(.05,.09,f)*sin(x*mix(2.6,1.5,f)+f*8.)+.02*ns(vec2(x*5.,f));" +
      "  float d=y-q.y;vec3 g=mix(C(176.,208.,186.),C(112.,168.,84.),f);" +
      "  float hx=x*mix(26.,12.,f);float hid=floor(hx);float hr=h1(hid*1.7+f*9.);float tr=ss(1.,.8,length(vec2(fract(hx)-.5,(q.y-y-.006)*mix(26.,12.,f))/vec2(.42+.1*hr,.30+.35*hr)))*step(.62,hr)*step(f,.8);" +
      "  c=mix(c,g*(.66+.22*ns(vec2(x*70.,q.y*70.))),tr);" +
      "  if(d>0.){vec3 k=g*(1.06-.55*min(d,.4))+.05*(ns(vec2(x*8.,d*30.))-.5);k=mix(k,k*vec3(1.08,1.03,.86),ss(.45,.7,ns(vec2(x*1.6+4.,d*7.+f*5.))));" +
      "   vec2 sp=vec2(x*mix(60.,30.,f),d*mix(170.,64.,f));vec2 id=floor(sp);float r=h2(id+f*17.);if(f>.4&&r>.86)k=mix(k,petal(h1(r*91.)),ss(.34,.16,length(fract(sp)-.5))*.85);" +
      "   c=mix(c,k,ss(0.,.003,d));}}" +
      " for(int j=0;j<4;j++){float f=float(j)/3.;float fr=mix(15.,5.6,f);float x=(q.x+(1.-e)*.10*(1.+f))*fr+f*13.3;float gy=mix(-.45,-.58,f)-(1.-e)*.35;" +
      "  float gx=x*5.;for(int k=-1;k<=1;k++){float g=floor(gx)+float(k);float r=h1(g+f*31.);float H=(.10+.12*r)*(1.+.9*f);float yy=(q.y-gy)/H;if(yy<0.||yy>1.)continue;" +
      "   float bend=(r-.5)*1.8+.35*sin(t*.9+g*.3);float w=.30*(1.-yy)+.03;c=mix(c,mix(C(88.,142.,70.),C(150.,194.,96.),yy)*mix(1.08,.84,f),ss(w,w-.10,abs(gx-g-.5-bend*yy*yy)));}" +
      "  for(int k=-1;k<=1;k++){float g=floor(x)+float(k);float r=h1(g*2.3+f*7.);if(r<.30)continue;float H=(.16+.20*h1(g+5.))*(1.+.75*f);float yy=(q.y-gy)/H;" +
      "   float cx=g+.5+(r-.5)*.6;float sw=(r-.5)*.9+.16*sin(t*.8+g);if(yy>0.&&yy<1.){float w=.018*fr/6.;c=mix(c,C(86.,134.,66.),ss(w,w*.4,abs(x-cx-sw*yy*yy*.5)));}" +
      "   vec2 d=vec2((x-cx-sw*.5)/fr,q.y-gy-H);float an=atan(d.y,d.x)+r*6.+.05*sin(t+g);float R0=(.021+.012*h1(g+8.))*(1.+.9*f);float rr=length(d*vec2(1.,1.12));float np=r<.6?8.:5.;" +
      "   float lobe=abs(cos(an*np*.5));float ed=R0*(.62+.40*sqrt(lobe));float m=ss(ed,ed-.0022,rr);vec3 pc=petal(h1(g*5.1+f*3.));pc*=.80+.26*rr/R0+.10*lobe;pc*=1.-.10*abs(sin(an*np*2.));" +
      "   c=mix(c,pc,m);c=mix(c,mix(C(84.,64.,60.),C(238.,214.,120.),step(.5,r)),ss(R0*.27,R0*.21,rr));}}" +
      " return c;}",

    /* ---- Conversations: painted houses along the water ---- */
    town:
      "vec3 wallc(float k){return k<.18?C(214.,120.,104.):k<.34?C(238.,222.,208.):k<.50?C(126.,162.,186.):k<.64?C(232.,172.,160.):k<.80?C(168.,186.,166.):C(206.,206.,218.);}" +
      "vec3 street(vec2 q,float t,float e){vec3 c=mix(C(250.,228.,224.),C(164.,198.,226.),ss(-.12,.5,q.y));" +
      " float cl=fb(vec2(q.x*1.5+t*.012,q.y*4.2+3.));c=mix(c,C(255.,250.,248.),ss(.45,.74,cl)*.85);" +
      " for(int i=0;i<2;i++){float f=float(i);float fr=mix(7.4,4.6,f);float x=(q.x+(1.-e)*.22*(1.+f))*fr+f*3.4+20.;float id=floor(x);float u=fract(x);float r=h1(id*1.9+f*13.),r2=h1(id*3.7+f*5.);" +
      "  float gy=mix(-.10,-.16,f);float H=mix(.30,.36,f)*(.78+.42*r);float y=q.y-gy;" +
      "  float fl=floor(3.+r2*2.);float rh=.075*(.6+.8*r2);float gable=step(.45,r);float top=H+rh*(gable>.5?1.-abs(u-.5)*2.:ss(0.,.13,min(u,1.-u)));" +
      "  vec3 w=wallc(h1(id*7.3+f*2.));w*=1.-.10*ss(.3,1.,u)+.05*(ns(vec2(x*30.,y*fr*30.))-.5);" +
      "  if(r2>.6)w*=.95+.08*step(.12,fract(y*110.));" +
      "  float chx=abs(u-.8);float ch=step(chx,.055)*step(H*.8,y)*step(y,H+rh*.9+.045);c=mix(c,mix(C(176.,110.,96.),C(120.,104.,112.),r)*(u>.8?.84:1.),ch);" +
      "  if(y<top&&y>0.){vec3 k=w;if(y>H){k=mix(C(112.,112.,134.),C(158.,98.,90.),step(.55,r2))*(u>.5?.86:1.04);k*=.92+.12*step(.35,fract(y*120.));}" +
      "   else{float fy=y/H*fl;float fi=floor(fy);vec2 wv=vec2(fract(u*3.)-.5,fract(fy)-.52);float gd=step(1.,fi);" +
      "    vec2 aw=abs(wv);float fm=ss(.255,.235,aw.x)*ss(.345,.325,aw.y);float gl=ss(.205,.19,aw.x)*ss(.300,.285,aw.y);float bar=max(step(aw.x,.016),step(abs(wv.y+.02),.013));" +
      "    vec3 gc=mix(C(92.,118.,146.),C(190.,212.,226.),clamp(.5+wv.y*1.2+wv.x*.6,0.,1.));gc=mix(gc,C(255.,226.,170.),step(.80,h1(floor(u*3.)+fi*7.+id*11.))*.8);" +
      "    vec3 wn=mix(C(250.,248.,246.),gc,gl*(1.-bar));k=mix(k,wn,fm*gd);k*=1.-.12*gd*ss(.40,.345,aw.y)*ss(-.30,-.40,wv.y)*step(aw.x,.29);" +
      "    if(gd<.5){float dx=abs(u-(r>.5?.26:.74));float dr=ss(.125,.118,dx)*step(fract(fy),.80);float ar=ss(.125,.118,length(vec2(u-(r>.5?.26:.74),(fract(fy)-.80)*.40)))*step(.80,fract(fy));" +
      "     vec3 dc=r2<.25?C(190.,52.,58.):r2<.5?C(38.,86.,132.):r2<.75?C(42.,112.,86.):C(92.,58.,120.);float fr2=ss(.155,.148,dx)*step(fract(fy),.82);k=mix(k,C(246.,244.,242.),max(fr2,ss(.155,.148,length(vec2(dx,(fract(fy)-.80)*.40)))*step(.80,fract(fy))));" +
      "     float pn=step(abs(dx-.055),.034)*step(.12,abs(fract(fract(fy)*2.5)-.5))*0.;k=mix(k,dc*(.92+.16*pn),dr);k=mix(k,C(204.,222.,232.),ar);k=mix(k,C(236.,214.,160.),step(length(vec2(u-(r>.5?.34:.66),(fract(fy)-.42)*.4)),.012));" +
      "     float sx=u-(r>.5?.69:.31);float sh=ss(.245,.238,abs(sx))*step(.16,fract(fy))*step(fract(fy),.84);vec3 sc=mix(C(124.,156.,176.),C(222.,232.,236.),ss(.1,.9,fract(fy)+sx));k=mix(k,mix(C(250.,248.,246.),sc,ss(.225,.218,abs(sx))*step(.20,fract(fy))*step(fract(fy),.80)),sh);" +
      "     k=mix(k,dc*1.05,step(abs(sx),.262)*step(.80,fract(fy)));}}" +
      "   k*=1.-.32*ss(.018,.0,min(u,1.-u));k=mix(k,C(222.,220.,232.),.36*(1.-f));c=k;}}" +
      " float qy=ss(-.158,-.162,q.y);c=mix(c,C(188.,180.,184.)*(.9+.14*ns(vec2(q.x*40.,q.y*90.))),qy);" +
      " return c;}" +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float e=ez(p);q.y-=(1.-e)*.10;float hz=-.185;if(q.y>hz)return street(q,t,e);float d=hz-q.y;" +
      " float a=fb(vec2(q.x*3./(d+.25),d*46.-t*.5)),b=fb(vec2(q.x*7./(d+.25)+t*.2,d*88.+t*.35));" +
      " vec3 r=street(vec2(q.x+(a-.5)*.05*(1.+5.*d),2.*hz-q.y+(b-.5)*.05-.02),t,e);vec3 c=mix(r*.90,C(104.,142.,166.),.28+.9*d);" +
      " c+=.16*ss(.60,.76,b)*(.4+d);c=mix(c,C(120.,112.,118.)*.9,ss(.012,.0,d));return c;}",

    /* ---- Summit: alpine ranges at first light ---- */
    peak:
      "float rg(float x,float s){float r=0.,a=.55;vec2 m=vec2(x,s);for(int k=0;k<6;k++){r+=a*(1.-abs(2.*ns(m)-1.));m=m*2.07+1.7;a*=.47;}return r;}" +
      "float rr(vec2 m){float r=0.,a=.5;for(int k=0;k<5;k++){float n=1.-abs(2.*ns(m)-1.);r+=a*n*n;m=mat2(1.7,1.1,-1.1,1.7)*m+3.7;a*=.5;}return r;}" +
      "vec3 mount(vec3 c,vec2 q,float x,float s,float y,float f,float sn,vec3 haze,float hz){float r=rg(x,s);float d=y+r*mix(.20,.40,f)-q.y;if(d<0.)return c;" +
      " vec2 v=vec2(x*3.1+.35*ns(vec2(x*4.,d*5.)),d*4.6+r*1.5+s);float h0=rr(v),hx=rr(v+vec2(.05,.0)),hy=rr(v+vec2(.0,.05));" +
      " float lit=clamp(.50+(hx-h0)*2.6+(h0-hy)*1.1,0.,1.);lit=ss(.12,.88,lit);vec3 rock=mix(C(66.,74.,112.),C(186.,164.,174.),lit);vec3 snow=mix(C(142.,162.,214.),C(255.,247.,244.),ss(.18,.72,lit));" +
      " float line=ss(sn+.05,sn-.04,d+(h0-.5)*-.34+.10*(ns(vec2(x*15.,d*20.))-.5));vec3 k=mix(rock,snow,line);k=mix(k,haze,hz*(.45+.55*ss(.0,.42,d)));return mix(c,k,ss(0.,.0035,d));}" +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float e=ez(p);vec3 lo=C(252.,226.,226.),hi=C(150.,176.,226.);" +
      " vec3 c=mix(lo,hi,ss(-.1,.52,q.y));vec2 s=vec2(-.42,.12);c+=C(255.,206.,176.)*.34*exp(-length(q-s)*3.2);" +
      " c=mix(c,vec3(1.),ss(.5,.8,fb(vec2(q.x*1.1-t*.012,q.y*7.)))*.55*ss(.0,.3,q.y));" +
      " for(int i=0;i<4;i++){float f=float(i)/3.;float x=q.x*mix(2.5,1.25,f)+(1.-e)*.22*f+f*6.3+1.2;" +
      "  c=mount(c,q,x,f*9.+2.,mix(-.03,-.52,f)-(1.-e)*.30*f,f,mix(.24,.20,f),mix(lo,C(214.,214.,240.),f),mix(.78,.10,f));" +
      "  float m=fb(vec2(q.x*2.+t*.025*(1.+f)+f*4.,q.y*7.));c=mix(c,C(250.,238.,242.),ss(.38,.8,m)*.55*(1.-f*.6)*ss(mix(.02,-.30,f),mix(-.12,-.46,f),q.y));}" +
      " return c;}",
  };

  /* ---- Two panoramas drawn inside a game: the stepping-stone river and the Blown Away flight ----
   * Here P is how far the player has travelled, so the banks slide past in depth as they move on. */
  var TREE = FRAG.forest.slice(0, FRAG.forest.indexOf("vec3 scene("));
  var PANO = {
    /* A: 0 day, 1 dusk, 2 night */
    river:
      TREE +
      "vec3 bank(vec2 q,float t,float hz){float dk=ss(0.,1.,A),nt=ss(1.,2.,A);float y=q.y-hz;" +
      " vec3 top=mix(mix(C(132.,190.,222.),C(150.,152.,196.),dk),C(66.,88.,136.),nt),low=mix(mix(C(236.,242.,226.),C(250.,206.,178.),dk),C(134.,150.,184.),nt);" +
      " vec3 c=mix(low,top,ss(0.,.62,y));vec2 s=vec2(R.x/R.y*.5-.42,.36);float sd=length(vec2(q.x,y)-s);" +
      " c+=mix(C(255.,244.,200.),C(210.,220.,255.),nt)*(.42*exp(-sd*5.)+.9*ss(.075,.068,sd));" +
      " float cl=fb(vec2(q.x*1.5+P*.02+t*.012,y*5.+2.));c=mix(c,mix(vec3(1.),C(255.,222.,206.),dk)*(1.-.45*nt),ss(.5,.75,cl)*.75*ss(.1,.35,y));" +
      " for(int i=0;i<4;i++){float f=float(i)/3.;float x=q.x+P*mix(.02,.17,f)+f*5.;float gy=mix(.16,.02,f)+.07*(1.-f)*ns(vec2(x*2.2,f*8.));" +
      "  vec3 g=mix(C(150.,184.,158.),C(48.,98.,66.),f);g=mix(g,g*vec3(1.05,.82,.86),dk*.6);g=mix(g,g*vec3(.42,.52,.78),nt);" +
      "  float hs=mix(.10,.40,f);float tr=tree(vec2(x,y-gy+.02),.30,mix(13.,5.,f),f*11.+3.,hs);" +
      "  float gr=ss(.006,-.004,y-gy-.02*ns(vec2(x*60.,f)));vec3 lit=g*(.86+.34*ns(vec2(x*22.,y*30.)));" +
      "  c=mix(c,mix(lit,low,.34*(1.-f)+.18*ss(gy+hs*.6,gy,y)),max(tr,gr));}" +
      " return c;}" +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float hz=.07;float nt=ss(1.,2.,A);if(q.y>hz)return bank(q,t,hz);" +
      " float d=hz-q.y;float z=.16/(d+.05);float x=q.x*z*3.2+P*.55;" +
      " vec2 w=vec2(x*1.4,z*9.+t*.5);float a=fb(w*vec2(1.,1.3)+vec2(t*.35,0.)),b=fb(w*2.7-vec2(t*.5,t*.2));" +
      " vec2 n=vec2(a-.5,b-.5)*(.02+.17*d);vec3 rf=bank(vec2(q.x+n.x*.8,2.*hz-q.y*.92+n.y*1.1),t,hz);" +
      " vec3 dp=mix(C(38.,112.,116.),C(24.,48.,92.),nt);vec3 c=mix(rf*.92,dp,clamp(.16+d*1.02,0.,.8));" +
      " float sp=ss(.64,.78,fb(w*vec2(1.1,2.8)+vec2(t*.8,t*.3)));c+=sp*mix(vec3(.42),C(120.,140.,190.),nt)*(.35+d);" +
      " float ca=ss(.44,.5,abs(fract(a*3.+b*1.4)-.5));c+=ca*.09*ss(.1,.5,d);" +
      " c=mix(c,c*.55+C(20.,50.,44.)*.4,ss(.03,.0,d));" +
      " float gx=(q.x+P*.72)*26.;for(int k=-1;k<=1;k++){float g=floor(gx)+float(k);float r=h1(g*1.7);if(r<.42)continue;float H=.10+.26*r*r;float yy=(q.y+.5)/H;" +
      "  if(yy<1.){float xx=g+.5+(r-.7)*1.9*yy*yy+.28*sin(t*1.1+g)*yy;float wd=.055+.12*(1.-yy);c=mix(c,mix(C(58.,104.,58.),C(138.,172.,92.),yy)*(1.-.5*nt),ss(wd,wd-.08,abs(gx-xx)));" +
      "   if(r>.86&&yy>.74)c=mix(c,C(104.,66.,48.)*(1.-.4*nt),ss(.30,.20,abs(gx-xx)));}}" +
      " return c;}",

    /* P: how far across (0…1). Dunes slide past behind the caravan. */
    sands:
      FRAG.desert.slice(0, FRAG.desert.indexOf("vec3 scene(")) +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float L=R.x/R.y;" +
      " vec3 c=mix(C(252.,220.,208.),C(226.,206.,226.),ss(-.2,.5,q.y));vec2 s=vec2(L*.5-.75,.20);float sd=length(q-s);" +
      " c+=C(255.,176.,150.)*.30*exp(-sd*3.4);c=mix(c,mix(C(248.,146.,128.),C(255.,212.,190.),ss(-.12,.14,q.y-s.y)),ss(.150,.143,sd));" +
      " c=mix(c,C(255.,240.,236.),.5*ss(.52,.8,fb(vec2(q.x*.9+t*.015,q.y*6.)))*ss(.0,.3,q.y));" +
      " for(int i=0;i<4;i++){float f=float(i)/3.;float x=q.x*mix(.62,.36,f)+P*mix(.25,1.5,f)+f*3.1+1.;float y=mix(.06,-.60,f)+rid(x,f)*(1.3+.5*f);if(i==3)y=min(y,-.36+.03*sin(x*2.));float d=y-q.y;if(d<=0.)continue;" +
      "  float sl=(rid(x+.012,f)-rid(x-.012,f))/.024;float lit=ss(-.10,.16,sl+.5*(ns(vec2(x*3.+d*2.5,f*7.+d*1.6))-.5)+.08);" +
      "  vec3 dc=mix(mix(C(214.,164.,176.),C(158.,84.,100.),f),mix(C(247.,212.,204.),C(238.,170.,156.),f),lit);" +
      "  dc+=.03*f*sin(d*(120.-50.*f)+3.*ns(vec2(x*9.,d*9.))+x*16.)*lit*ss(0.,.05,d);dc+=.1*ss(.012,.0,d)*lit+.03*(ns(q*R.y*.7)-.5);c=mix(c,dc,ss(0.,.004,d));}" +
      " float st=fb(vec2(q.x*1.6-t*1.1,q.y*34.));c=mix(c,C(255.,238.,232.),ss(.62,.82,st)*.35*ss(.1,-.4,q.y));return c;}",

    /* P: how far across (0…1). A comet on its way to a ringed planet. */
    comet:
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float L=R.x/R.y;" +
      " vec3 c=mix(C(214.,208.,244.),C(240.,236.,252.),uv.y);vec2 w=vec2(q.x*.8+P*.5,q.y*1.3);float n=fb(w*1.6+fb(w*2.2+t*.02)*1.2);" +
      " c=mix(c,C(178.,160.,232.),ss(.42,.78,n)*.75);c=mix(c,C(236.,178.,216.),ss(.52,.86,fb(w*1.3+7.))*.6);c=mix(c,C(158.,212.,226.),ss(.55,.85,fb(w*1.7+13.))*.55);" +
      " for(int l=0;l<3;l++){float f=float(l);vec2 g=(q+vec2(P*(.3+.35*f),0.))*(5.+f*5.)+f*11.;vec2 id=floor(g),h=h22(id);if(h.x>.6){vec2 d=fract(g)-.5-(h-.5)*.6;float tw=.55+.45*sin(t*(1.+2.*h.y)+h.x*40.);" +
      "   float s1=exp(-dot(d,d)*(620.-120.*f))*(.5+h.y);float cr=(exp(-abs(d.x)*80.)*exp(-abs(d.y)*13.)+exp(-abs(d.y)*80.)*exp(-abs(d.x)*13.))*step(.84,h.y);c=mix(c,h.x>.82?C(74.,50.,156.):vec3(1.),clamp((s1+cr)*tw,0.,1.));}}" +
      " vec2 d=q-vec2(L*.5-.52,.04);float pr=.25,ta=-.30;vec2 rr=mat2(cos(ta),-sin(ta),sin(ta),cos(ta))*d;float rg=length(rr*vec2(1.,3.9)),pd=length(d);" +
      " float ring=ss(pr*1.30,pr*1.36,rg)*ss(pr*1.98,pr*1.90,rg)*(.62+.38*sin(rg*130.));vec3 rc=mix(C(134.,104.,196.),C(236.,200.,230.),.5+.5*sin(rg*46.));c=mix(c,rc,ring*step(0.,rr.y)*.9);" +
      " if(pd<pr){vec3 nn=vec3(d/pr,sqrt(max(0.,1.-pd*pd/pr/pr)));float li=clamp(dot(nn,normalize(vec3(-.62,.55,.5))),0.,1.),bd=rr.y/pr,wb=fb(vec2(rr.x*7.+t*.10,bd*6.));" +
      "  vec3 k=mix(C(118.,96.,210.),C(210.,148.,214.),ss(.25,.75,fract(bd*2.1+wb*.5)));k=mix(k,C(242.,216.,238.),.45*ss(.52,.7,wb));k*=.40+.84*li;k+=.4*pow(1.-nn.z,3.)*C(190.,190.,255.);c=mix(c,k,ss(pr,pr-.008,pd));}" +
      " c=mix(c,rc,ring*step(rr.y,0.));" +
      " vec2 h=q-vec2(-L*.5+.30+P*(L-1.18),-.02+.09*sin(P*6.28+.6)+.012*sin(t*1.6));float sl=cos(P*6.28+.6)*.32;vec2 u=vec2(h.x+h.y*sl,h.y-h.x*sl);float bx=-u.x;" +
      " if(bx>-.1){float wd=.020+.075*max(bx,0.);float fl=fb(vec2(bx*5.-t*3.2,u.y*22.+7.)),f2=fb(vec2(bx*13.-t*6.,u.y*46.));float ln=1.15+.25*L;float tail=exp(-pow(u.y/wd,2.)*1.6)*exp(-max(bx,0.)*3.4/ln)*(.35+1.1*fl)*step(0.,bx);" +
      "  c=mix(c,C(112.,86.,220.),clamp(tail*.85,0.,.8));float core=exp(-pow(u.y/(wd*.42),2.)*1.7)*exp(-max(bx,0.)*5.4/ln)*(.5+.9*f2)*step(0.,bx);c=mix(c,C(255.,246.,255.),clamp(core*1.2,0.,.96));" +
      "  float dust=ss(.70,.86,ns(vec2(bx*30.-t*9.,u.y*70.)))*exp(-pow(u.y/(wd*1.7),2.))*exp(-max(bx,0.)*2.4)*step(.02,bx);c=mix(c,C(214.,90.,176.),dust*.8);}" +
      " float hd=length(h);c=mix(c,C(150.,124.,240.),.55*exp(-hd*17.));c=mix(c,vec3(1.),clamp(exp(-hd*hd*1500.)*1.4+.5*exp(-hd*34.),0.,1.));return c;}",

    /* P: height climbed in km. A: 0 full daylight … 1 the sun has set. The climber stands at 34% across. */
    ascent:
      TREE +
      FRAG.peak.slice(0, FRAG.peak.indexOf("vec3 scene(")) +
      "float gr(float w){return .10*ns(vec2(w*1.3,3.))+.045*ns(vec2(w*4.1,8.))+.014*ns(vec2(w*13.,5.))+.005*ns(vec2(w*41.,2.));}" +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float L=R.x/R.y,dk=clamp(A,0.,1.),hi=ss(1.,6.5,P);" +
      " vec3 lo=mix(C(226.,240.,248.),C(255.,196.,166.),ss(.25,.85,dk));lo=mix(lo,C(206.,150.,186.),ss(.85,1.,dk));vec3 up=mix(mix(C(120.,180.,232.),C(58.,112.,196.),hi),C(104.,96.,170.),ss(.3,1.,dk));" +
      " vec3 c=mix(lo,up,ss(-.35,.5,q.y));vec2 s=vec2(L*.5-.55,mix(.34,-.34,dk));float sd=length(q-s);" +
      " c+=mix(C(255.,244.,214.),C(255.,150.,110.),dk)*(.40*exp(-sd*4.2)+.95*ss(.060,.054,sd));" +
      " float cl=fb(vec2(q.x*1.3+P*.10+t*.012,q.y*4.+P*.4));c=mix(c,mix(vec3(1.),C(255.,206.,196.),dk),ss(.52,.76,cl)*.8*(1.-.7*hi)*ss(-.1,.25,q.y));" +
      " vec3 hz=mix(lo,vec3(.93,.95,.98),.3);for(int i=0;i<3;i++){float f=float(i)/2.;float x=q.x*mix(1.9,1.1,f)+P*mix(.03,.16,f)+f*6.3+1.2;float y=mix(-.10,-.24,f)-ss(0.,8.8,P)*mix(.24,.34,f);" +
      "  vec3 b=c;c=mount(c,q,x,f*9.+2.,y,f,mix(.20,.17,f),hz,mix(.70,.26,f));c=mix(c,c*mix(vec3(1.),vec3(.86,.72,.82),dk),step(.001,length(c-b)));}" +
      " float cs=ss(1.4,2.6,P);float cy=mix(-.62,-.20,ss(1.4,3.4,P))-.10*ss(4.,8.8,P);float cw=fb(vec2(q.x*2.1+P*.5+t*.03,(q.y-cy)*6.));float cd=cy+.10*cw-q.y;" +
      " vec3 cc=mix(mix(C(196.,212.,232.),C(206.,150.,176.),dk),mix(vec3(1.),C(255.,214.,196.),dk),clamp(cw*1.5-.15-cd*.8,0.,1.));c=mix(c,cc,cs*ss(-.03,.05,cd));" +
      " float xc=(.34-.5)*L,yc=-.13;float w=(q.x-xc)*.9+P*3.4;float g0=gr(P*3.4);float y=yc+(q.x-xc)*.40+(gr(w)-g0)*1.5;float al=P+(q.x-xc)*.10-(y-q.y)*.12;float d=y-q.y;" +
      " float tl=1.-ss(1.15,1.75,al);if(tl>0.){float tr=tree(vec2(w,q.y-y+.012),mix(1.,.40,tl),9.,2.,.17);float bd=ss(.075,.14,abs(q.x-xc));c=mix(c,mix(C(44.,92.,66.),C(82.,60.,88.),dk*.6)*(.84+.4*ns(vec2(w*40.,q.y*60.))),tr*bd);}" +
      " if(d>0.){vec2 rv=vec2(w*2.4+d*1.2,d*5.2);float rel=(rr(rv+vec2(.05,.0))-rr(rv))*1.5+(rr(rv)-rr(rv+vec2(.0,.05)))*.5;float fine=ns(vec2(w*34.,d*52.))-.5;" +
      "  float st=ns(vec2(w*3.+d*2.,d*30.+w*4.));vec3 gs=mix(C(84.,140.,74.),C(150.,188.,98.),ns(vec2(w*5.,d*9.)))*(1.05-.9*min(d,.45)+rel*.35+fine*.12);" +
      "  vec3 rk=mix(C(96.,100.,122.),C(178.,172.,178.),clamp(.5+rel*1.2+(st-.5)*.55+fine*.35,0.,1.))*(1.04-.55*min(d,.5));" +
      "  vec3 sn=mix(C(170.,192.,228.),vec3(1.),clamp(.62+rel*1.1-d*.5+fine*.10,0.,1.));float nb=(ns(vec2(w*6.,d*8.))-.5)*1.1+(st-.5)*.5;" +
      "  vec3 k=mix(gs,rk,ss(1.35,2.05,al+nb*.9));k=mix(k,sn,ss(2.7,3.7,al+nb*1.3-d*2.2));k=mix(k,k*1.14,ss(.016,.0,d));k*=mix(vec3(1.),C(236.,178.,190.),dk*.75);c=mix(c,k,ss(0.,.004,d));}" +
      " float wind=ss(3.,6.,P);for(int i=0;i<16;i++){float k=float(i);vec2 o=vec2(mod(h1(k)*3.-t*(.35+.3*h1(k+2.)),L+.4)-L*.5-.2,fract(h1(k+5.)-t*.10*(1.+h1(k)))-.5);c=mix(c,vec3(1.),.8*wind*ss(.0050,.0015,length((q-o)*vec2(.6,1.))));}" +
      " return c;}",

    /* P: distance flown in km (0 village … 7 open sea) */
    flight:
      TREE +
      "vec3 scene(vec2 uv,vec2 q,float t,float p){float mt=ss(3.5,4.3,P)*ss(6.2,5.7,P),sea=ss(5.7,6.2,P);" +
      " vec3 c=mix(C(222.,238.,246.),C(104.,176.,230.),ss(-.2,.55,q.y));vec2 u=vec2(q.x*.9+P*.16+t*.02,q.y*2.1);" +
      " float d=fb(u*1.25+fb(u*1.4+4.)*.8),d2=fb((u+vec2(-.09,.14))*1.25+fb((u+vec2(-.09,.14))*1.4+4.)*.8);" +
      " c=mix(c,mix(C(170.,198.,222.),vec3(1.),clamp(.62+(d-d2)*3.6,0.,1.)),ss(.46,.68,d)*.95*ss(-.2,.05,q.y));" +
      " for(int i=0;i<3;i++){float f=float(i)/2.;float x=q.x*(1.7-.5*f)+P*(.3+.35*f)+f*7.;float r=0.,a=.5;vec2 m=vec2(x,f*3.);for(int k=0;k<5;k++){r+=a*(1.-abs(2.*ns(m)-1.));m=m*2.1+1.7;a*=.5;}" +
      "  float H=mix(.03,mix(.30,.20,f),mt)*(1.-sea);float y=-.24+H*r*1.25-.03*f;float k2=y-q.y;if(k2>0.){float sl=ns(vec2(x*7.+k2*8.,f+k2*5.))-ns(vec2(x*7.+.25+k2*8.,f+k2*5.));" +
      "   vec3 rk=mix(C(150.,172.,196.),C(98.,120.,140.),f)*(1.+sl*.9);float sn=ss(.10,.16,q.y+.24-.02*f+.05*(ns(vec2(x*16.,q.y*30.))-.5))*mt;rk=mix(rk,vec3(.97,.985,1.)*(.93+sl*.6),sn);" +
      "   c=mix(c,mix(rk,C(206.,224.,234.),.42*(1.-f)+.3*ss(.16,.0,k2*.0+q.y+.26)),ss(0.,.004,k2));}}" +
      " for(int i=0;i<4;i++){float f=float(i)/3.;float x=q.x+P*mix(.8,3.6,f)+f*3.7;float gy=mix(-.24,-.41,f)+(.05+.03*mt)*ns(vec2(x*1.6,f*6.))*(1.-sea);" +
      "  float ck=floor(x*3.1+2.*ns(vec2(x*.7,q.y*9.)))+f*9.;float kind=ss(.12,.32,P)*(1.-ss(.9,1.3,P))+.25*(1.-ss(.1,.3,P));" +
      "  vec3 fld=mix(C(122.,168.,96.),mix(C(196.,190.,120.),C(150.,184.,92.),h1(ck)),kind*step(.35,h1(ck+3.)));fld=mix(fld,C(96.,136.,92.),mt);fld*=mix(1.12,.80,f);" +
      "  fld*=.93+.14*sin(x*90.+q.y*30.*(1.+h1(ck)))*kind;fld=mix(fld,C(206.,224.,226.),.38*(1.-f));" +
      "  float hs=mix(.055,.16,f);float dens=mix(.60,.20,ss(.85,1.4,P)*(1.-ss(3.8,4.5,P)));float tr=tree(vec2(x,q.y-gy+.006),dens,mix(20.,8.,f),f*9.+1.,hs)*(1.-ss(5.5,5.9,P));" +
      "  vec3 tc=mix(C(120.,160.,140.),C(36.,84.,58.),f);" +
      "  float vl=0.;vec3 vc=vec3(0.);if(f>.2&&f<.9){float hx=x*mix(9.,6.,f);float id=floor(hx);float on=step(.46,h1(id*1.3+f*4.))*step(P,h1(id*2.9)*.5+.22);vec2 o=vec2(fract(hx)-.5,(q.y-gy)*mix(9.,6.,f)+.05);" +
      "   float ww=.29+.1*h1(id+2.),wh=.21+.09*h1(id+4.);float wall=ss(ww+.012,ww-.012,abs(o.x))*step(0.,o.y)*step(o.y,wh);float roof=ss(.012,-.012,abs(o.x)*.95+(o.y-wh)*1.15-(ww+.05)*.95)*step(wh-.01,o.y);" +
      "   vec3 wl=mix(C(238.,232.,220.),C(222.,206.,190.),h1(id+7.))*(o.x>ww*.35?.80:1.);vec2 wi=vec2(fract((o.x+ww)/(ww*.67))-.5,fract(o.y/(wh*.5))-.5);wl=mix(wl,C(92.,116.,138.),step(abs(wi.x),.16)*step(abs(wi.y),.24)*step(abs(o.x),ww*.94));" +
      "   vec3 rf=mix(C(176.,92.,76.),C(112.,104.,116.),step(.6,h1(id+9.)))*(o.x>0.?.80:1.02)*(.94+.1*step(.5,fract(o.y*22.)));vl=on*max(wall,roof);vc=mix(wl,rf,roof*(1.-wall));vc=mix(vc,C(206.,224.,226.),.22*(1.-f));}" +
      "  c=mix(c,tc*(.86+.3*ns(vec2(x*40.,q.y*60.))),tr*(1.-vl));c=mix(c,vc,vl);c=mix(c,fld,ss(.003,-.003,q.y-gy)*(1.-sea));}" +
      " if(sea>0.){float dd=-.17-q.y;if(dd>0.){float z=.1/(dd+.03);vec2 w=vec2(q.x*z*4.+P*6.,z*12.+t*.5);float a=fb(w),b=fb(w*2.6+t*.4);vec3 s=mix(C(150.,204.,222.),C(24.,104.,146.),ss(0.,.3,dd));" +
      "   s+=.35*ss(.58,.8,a*.6+b*.5)*ss(0.,.06,dd);s=mix(s,vec3(1.),ss(.66,.74,b)*ss(.52,.66,a)*.7);c=mix(c,s,sea);}}" +
      " return c;}",
  };
  Object.keys(PANO).forEach(function (k) {
    FRAG[k] = PANO[k];
  });

  /* Colour the middle of the backdrop fades to, so text always sits on something calm. */
  var CALM = {
    forest: [[231, 240, 225], [244, 248, 239], 0.35],
    ocean: [[176, 226, 220], [222, 245, 241], 0.3],
    fire: [[253, 233, 216], [255, 247, 239], 0.1],
    music: [[234, 226, 248], [247, 244, 253], 0.25],
    space: [[234, 230, 249], [246, 244, 253], 0.3],
    desert: [[249, 225, 218], [246, 234, 238], 0.3],
    wind: [[190, 224, 246], [140, 200, 240], 0.5],
    zoo: [[232, 236, 230], [240, 238, 236], 0.3],
    peak: [[232, 230, 244], [226, 232, 246], 0.3],
    meadow: [[232, 242, 224], [240, 247, 243], 0.38],
    town: [[240, 236, 238], [246, 242, 244], 0.3],
  };

  var VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

  function reduced() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function program(gl, zone) {
    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(zone + ": " + gl.getShaderInfoLog(s));
      return s;
    }
    var c = CALM[zone] || CALM.forest;
    function v(a) {
      return "vec3(" + (a[0] / 255).toFixed(4) + "," + (a[1] / 255).toFixed(4) + "," + (a[2] / 255).toFixed(4) + ")";
    }
    var main =
      "void main(){vec2 uv=gl_FragCoord.xy/R;vec2 q=(gl_FragCoord.xy-.5*R)/R.y;" +
      "float ed=R.x<R.y?1.32:.99;float mid=ss(ed,ed-.38,abs(uv.x-.5)*2.)*ss(.0," + c[2].toFixed(2) + ",uv.y+.12);mid*=.88*A;" +
      "vec3 k=mix(" + v(c[0]) + "," + v(c[1]) + ",uv.y);vec3 s=mid>.985?k:scene(uv,q,T,P);" +
      "vec3 o=mix(s,k,mid);o+=(h2(gl_FragCoord.xy+fract(T))-.5)/200.;gl_FragColor=vec4(o,1.);}";
    if (PANO[zone]) main = "void main(){vec2 uv=gl_FragCoord.xy/R;vec2 q=(gl_FragCoord.xy-.5*R)/R.y;gl_FragColor=vec4(scene(uv,q,T,P),1.);}";
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, COMMON + FRAG[zone] + main));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(zone + ": link");
    return p;
  }

  /** A canvas running one zone's shader. Returns null when the device can't do it. */
  function painter(zone) {
    if (!FRAG[zone]) return null;
    var cv = document.createElement("canvas");
    cv.className = "and-scene__cv";
    var gl = null;
    try {
      gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power", preserveDrawingBuffer: false });
      if (!gl) return null;
      var p = program(gl, zone);
      gl.useProgram(p);
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(p, "a");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      var U = {};
      ["R", "T", "P", "A"].forEach(function (n) {
        U[n] = gl.getUniformLocation(p, n);
      });
    } catch (e) {
      if (window.console && console.warn) console.warn("[Andronicus] scene", e.message);
      return null;
    }
    return {
      canvas: cv,
      size: function (w, h, scale) {
        var W = Math.max(2, Math.round(w * scale));
        var H = Math.max(2, Math.round(h * scale));
        if (cv.width !== W || cv.height !== H) {
          cv.width = W;
          cv.height = H;
          gl.viewport(0, 0, W, H);
        }
      },
      draw: function (t, prog, amb) {
        if (gl.isContextLost()) return false;
        gl.uniform2f(U.R, cv.width, cv.height);
        gl.uniform1f(U.T, t);
        gl.uniform1f(U.P, prog);
        gl.uniform1f(U.A, amb);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return true;
      },
      free: function () {
        var x = gl.getExtension("WEBGL_lose_context");
        if (x) x.loseContext();
      },
    };
  }

  var clock0 = performance.now();
  function now() {
    return ((performance.now() - clock0) / 1000 + 20) % 3600;
  }

  /* ---------------------------------------------------------------- backdrop */
  var backdrop = null; // only one game is on screen at a time, so only one backdrop runs

  function stopBackdrop() {
    if (fx) fx.list.length = 0; // nothing from one world drifts into the next
    if (!backdrop) return;
    cancelAnimationFrame(backdrop.raf);
    window.removeEventListener("resize", backdrop.onSize);
    if (backdrop.host.parentNode) backdrop.host.parentNode.removeChild(backdrop.host);
    backdrop.paint.free();
    backdrop = null;
  }

  function ambient(panel, zone) {
    if (!panel) return;
    if (backdrop && backdrop.panel === panel && backdrop.host.isConnected) return;
    stopBackdrop();
    var paint = painter(zone);
    if (!paint) return;
    var host = document.createElement("div");
    host.className = "and-scene and-scene--" + zone;
    host.setAttribute("aria-hidden", "true");
    host.appendChild(paint.canvas);
    panel.insertBefore(host, panel.firstChild);
    var me = { panel: panel, host: host, paint: paint, raf: 0, last: 0, cost: 0, n: 0, onSize: null, still: false };
    var scale = window.innerWidth < 700 ? 0.75 : 0.6;
    function fit() {
      paint.size(window.innerWidth, window.innerHeight, scale);
      me.last = 0;
      if (me.still) paint.draw(now(), 1, 1);
    }
    me.onSize = fit;
    window.addEventListener("resize", fit);
    backdrop = me;
    fit();
    me.still = reduced();
    if (me.still) {
      paint.draw(now(), 1, 1);
      return;
    }
    function loop(ts) {
      if (backdrop !== me) return;
      if (!host.isConnected || panel.classList.contains("hidden") || !panel.getClientRects().length) {
        stopBackdrop();
        return;
      }
      me.raf = requestAnimationFrame(loop);
      if (document.hidden || ts - me.last < 40) return; // about 24 pictures a second is plenty here
      if (me.last && me.n < 40) {
        me.cost += ts - me.last;
        me.n += 1;
        if (me.n === 40 && me.cost / 40 > 95) {
          // Slow device: keep the picture, stop the movement.
          me.still = true;
          cancelAnimationFrame(me.raf);
          var watch = setInterval(function () {
            if (backdrop !== me) return clearInterval(watch);
            if (!panel.getClientRects().length) {
              clearInterval(watch);
              stopBackdrop();
            }
          }, 1000);
          return;
        }
      }
      me.last = ts;
      paint.draw(now(), 1, 1);
    }
    me.raf = requestAnimationFrame(loop);
  }

  /* ---------------------------------------------------------------- panoramas */
  /**
   * Fills `box` with a panorama. go(x): travel there smoothly.
   * It only exists while it is on screen: made when it scrolls into view, freed when it leaves.
   */
  function panorama(box, zone, opts) {
    opts = opts || {};
    var pos = opts.at || 0;
    var goal = pos;
    var paint = null;
    var failed = false;
    var raf = 0;
    var last = 0;
    function loop(ts) {
      if (!paint) return;
      if (!box.isConnected) return stop();
      raf = requestAnimationFrame(loop);
      var moving = Math.abs(goal - pos) > 0.0005;
      if (document.hidden || !box.clientWidth || ts - last < (moving ? 14 : 38)) return;
      var dt = Math.min(0.1, (ts - last) / 1000);
      last = ts;
      pos = moving ? pos + (goal - pos) * (1 - Math.exp(-dt * (opts.ease || 5))) : goal;
      var r = Math.min(window.devicePixelRatio || 1, 1.6);
      paint.size(box.clientWidth, box.clientHeight, box.clientWidth > 900 ? Math.min(r, 1) : r);
      paint.draw(reduced() ? 40 : now(), pos, opts.mode || 0);
    }
    function start() {
      if (paint || failed) return;
      paint = painter(zone);
      if (!paint) {
        failed = true;
        return;
      }
      paint.canvas.classList.add("and-pano");
      box.insertBefore(paint.canvas, box.firstChild);
      last = 0;
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      if (!paint) return;
      cancelAnimationFrame(raf);
      paint.canvas.remove();
      paint.free();
      paint = null;
    }
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (seen) {
        if (seen[seen.length - 1].isIntersecting) start();
        else stop();
      }).observe(box);
    } else start();
    return {
      go: function (x, instantly) {
        goal = x;
        if (instantly || reduced()) pos = x;
      },
      /** Changes the light (0 day, 1 dusk…) while the panorama is on screen. */
      mode: function (x) {
        opts.mode = x;
      },
    };
  }

  /** Real-looking river stones: a bumpy surface lit from the upper left, drawn once and reused. */
  var rocks = null;
  function rockImages() {
    if (rocks) return rocks;
    rocks = [];
    function hash(x, y) {
      var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return n - Math.floor(n);
    }
    function noise(x, y) {
      var i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j;
      f = f * f * (3 - 2 * f);
      g = g * g * (3 - 2 * g);
      return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - g) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * g;
    }
    function fbm(x, y) {
      return noise(x, y) * 0.5 + noise(x * 2.1 + 5, y * 2.1) * 0.26 + noise(x * 4.3, y * 4.3 + 9) * 0.14 + noise(x * 9, y * 9) * 0.1;
    }
    for (var k = 0; k < 4; k += 1) {
      var W = 176, H = 116;
      var cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      var c = cv.getContext("2d");
      var img = c.createImageData(W, H);
      var ht = function (x, y) {
        var u = (x / W) * 2 - 1, v = (y / H) * 2 - 1;
        var a = Math.atan2(v, u);
        var edge = 0.86 + 0.13 * (noise(Math.cos(a) * 1.5 + k * 7 + 9, Math.sin(a) * 1.5 + 4) - 0.35);
        var r = Math.pow(Math.pow(Math.abs(u), 2.5) + Math.pow(Math.abs(v), 2.5), 1 / 2.5) / edge;
        if (r >= 1) return -1;
        return Math.pow(1 - Math.pow(r, 3.2), 0.5) * 0.9 + 0.2 * fbm(u * 2.6 + k * 11, v * 2.1);
      };
      for (var y = 0; y < H; y += 1) {
        for (var x = 0; x < W; x += 1) {
          var h = ht(x, y);
          var o = (y * W + x) * 4;
          if (h < 0) continue;
          var hx = ht(x + 1.6, y), hy = ht(x, y + 1.6);
          var nx = -((hx < 0 ? 0 : hx) - h) * 15, ny = -((hy < 0 ? 0 : hy) - h) * 13;
          var l = Math.sqrt(nx * nx + ny * ny + 1);
          var lit = Math.max(0, (nx * -0.45 + ny * -0.72 + 0.62) / l);
          var g = fbm(x / 19 + k * 5, y / 17);
          var speck = hash(x * 3 + k, y * 7) > 0.93 ? -16 : 0;
          var base = 74 + lit * 128 + (g - 0.5) * 46 + speck;
          var moss = Math.max(0, Math.min(1, (fbm(x / 26 + k * 3, y / 20 + 6) - 0.5) * 6)) * Math.max(0, 1 - y / H * 1.5) * 0.75;
          var cr = Math.abs(noise(x / 24 + k * 9, y / 15 + k) - 0.5) < 0.004 ? -16 : 0;
          img.data[o] = (base + cr) * (1 - moss) + (62 + lit * 74) * moss;
          img.data[o + 1] = (base * 1.01 + cr + 2) * (1 - moss) + (92 + lit * 92) * moss;
          img.data[o + 2] = (base * 0.98 + cr + 5) * (1 - moss) + (44 + lit * 40) * moss;
          img.data[o + 3] = Math.min(255, h * 1500);
        }
      }
      c.putImageData(img, 0, 0);
      rocks.push("url(" + cv.toDataURL("image/png") + ")");
    }
    return rocks;
  }

  /* ---------------------------------------------------------------- intro */
  var LENGTH = 2300;
  var running = null;

  function intro(opts) {
    if (running) running.finish();
    if (reduced()) return;
    var zone = opts.zone;
    var panel = opts.panel;
    var paint = painter(zone);
    var o = document.createElement("div");
    o.className = "and-intro and-intro--" + zone;
    o.setAttribute("aria-hidden", "true");
    if (paint) o.appendChild(paint.canvas);
    if (opts.extra) o.appendChild(opts.extra);
    var word = document.createElement("p");
    word.className = "and-intro__word";
    var words = String(opts.title || "").split(" ");
    var n = 0;
    words.forEach(function (w, wi) {
      var box = document.createElement("span");
      box.className = "and-intro__w";
      Array.from(w).forEach(function (ch) {
        var s = document.createElement("span");
        s.textContent = ch;
        s.style.setProperty("--i", String(n));
        n += 1;
        box.appendChild(s);
      });
      word.appendChild(box);
      if (wi < words.length - 1) word.appendChild(document.createTextNode(" "));
    });
    o.appendChild(word);
    document.body.appendChild(o);
    if (panel) panel.classList.add("and-waiting");

    var start = 0;
    var raf = 0;
    var done = false;
    var scale = Math.min(window.devicePixelRatio || 1, 1.5) * (window.innerWidth > 1300 ? 0.7 : 0.85);
    if (paint) paint.size(window.innerWidth, window.innerHeight, scale);

    function frame(ts) {
      if (done) return;
      if (!start) start = ts;
      raf = requestAnimationFrame(frame);
      if (paint) paint.draw(now(), Math.min(1, (ts - start) / LENGTH), 0);
    }
    raf = requestAnimationFrame(frame);
    function reveal() {
      if (!panel || !panel.classList.contains("and-waiting")) return;
      panel.classList.remove("and-waiting");
      panel.classList.add("and-arrive");
      setTimeout(function () {
        panel.classList.remove("and-arrive");
      }, 700);
    }
    var t1 = setTimeout(function () {
      o.classList.add("is-leaving");
      reveal();
    }, LENGTH - 150);
    var t2 = setTimeout(finish, LENGTH + 450);
    function finish() {
      if (done) return;
      done = true;
      clearTimeout(t1);
      clearTimeout(t2);
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", finish);
      if (o.parentNode) o.parentNode.removeChild(o);
      if (paint) paint.free();
      reveal();
      if (running === me) running = null;
    }
    var me = { finish: finish };
    running = me;
    o.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
  }

  /* ---------------------------------------------------------------- bursts
   * Drawn on one 2D canvas laid over the page. Each zone has its own matter, with weight,
   * air resistance and spin, so leaves flutter, water falls and sparks fly up. */
  var fx = null;

  function leafShape(c, s, col, dark) {
    c.beginPath();
    c.moveTo(0, -s);
    c.bezierCurveTo(s * 0.75, -s * 0.55, s * 0.7, s * 0.45, 0, s);
    c.bezierCurveTo(-s * 0.7, s * 0.45, -s * 0.75, -s * 0.55, 0, -s);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = dark;
    c.lineWidth = Math.max(0.5, s * 0.07);
    c.beginPath();
    c.moveTo(0, -s * 0.9);
    c.lineTo(0, s * 1.25);
    for (var i = -2; i <= 2; i += 1) {
      var y = i * s * 0.3;
      c.moveTo(0, y + s * 0.16);
      c.lineTo(s * 0.4, y - s * 0.08);
      c.moveTo(0, y + s * 0.16);
      c.lineTo(-s * 0.4, y - s * 0.08);
    }
    c.stroke();
  }
  function petalShape(c, s, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, s);
    c.bezierCurveTo(-s * 1.05, s * 0.2, -s * 0.7, -s, 0, -s * 0.72);
    c.bezierCurveTo(s * 0.7, -s, s * 1.05, s * 0.2, 0, s);
    c.fill();
    c.strokeStyle = "rgba(70,20,50,0.18)";
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(0, s * 0.8);
    c.quadraticCurveTo(s * 0.12, 0, 0, -s * 0.5);
    c.stroke();
  }
  function starShape(c, s, col) {
    c.fillStyle = col;
    c.beginPath();
    for (var i = 0; i < 8; i += 1) {
      var a = (i / 8) * Math.PI * 2;
      var r = i % 2 ? s * 0.26 : s;
      c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
  }
  function noteShape(c, s, col) {
    c.fillStyle = col;
    c.strokeStyle = col;
    c.save();
    c.rotate(-0.35);
    c.beginPath();
    c.ellipse(0, s * 0.7, s * 0.52, s * 0.36, 0, 0, 7);
    c.fill();
    c.restore();
    c.lineWidth = s * 0.13;
    c.beginPath();
    c.moveTo(s * 0.68, s * 0.55);
    c.lineTo(s * 0.68, -s * 1.1);
    c.stroke();
    c.beginPath();
    c.moveTo(s * 0.68, -s * 1.1);
    c.quadraticCurveTo(s * 1.4, -s * 0.5, s * 1.1, s * 0.05);
    c.quadraticCurveTo(s * 1.15, -s * 0.4, s * 0.68, -s * 0.62);
    c.fill();
  }
  function dropShape(c, s) {
    var g = c.createRadialGradient(-s * 0.3, -s * 0.35, s * 0.1, 0, 0, s);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.35, "rgba(160,226,226,0.75)");
    g.addColorStop(0.85, "rgba(40,146,156,0.75)");
    g.addColorStop(1, "rgba(20,110,124,0.85)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, s, 0, 7);
    c.fill();
  }
  function sparkShape(c, s, p) {
    var v = Math.min(18, Math.hypot(p.vx, p.vy) * 0.035);
    c.rotate(-p.rot + Math.atan2(p.vy, p.vx));
    var g = c.createLinearGradient(-v - s * 2, 0, s, 0);
    g.addColorStop(0, "rgba(214,62,40,0)");
    g.addColorStop(0.6, "rgba(236,104,44,0.9)");
    g.addColorStop(1, "rgba(255,226,150,1)");
    c.strokeStyle = g;
    c.lineWidth = s * 0.7;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-v - s * 2, 0);
    c.lineTo(s, 0);
    c.stroke();
  }
  function paperShape(c, s, col, p) {
    var f = Math.cos(p.age * p.spin * 1.3);
    c.scale(1, f);
    c.fillStyle = col;
    c.fillRect(-s * 0.8, -s * 0.5, s * 1.6, s);
    if (f < 0) {
      c.fillStyle = "rgba(20,20,50,0.18)";
      c.fillRect(-s * 0.8, -s * 0.5, s * 1.6, s);
    }
  }
  var LEAF = [["#5b9a55", "#37683a"], ["#3f7a45", "#28532f"], ["#8bb35f", "#5d8240"], ["#c26a45", "#8c4429"], ["#a9bf62", "#7a8d3d"]];
  var MATTER = {
    forest: { g: 260, drag: 1.7, size: [6, 11], up: 330, draw: function (c, p) { var l = LEAF[p.k % 5]; leafShape(c, p.s, l[0], l[1]); }, flutter: 70 },
    ocean: { g: 780, drag: 0.35, size: [2, 6], up: 330, draw: function (c, p) { dropShape(c, p.s); } },
    fire: { g: -120, drag: 1.4, size: [1.6, 3.4], up: 340, draw: function (c, p) { sparkShape(c, p.s, p); }, flutter: 60 },
    music: { g: -60, drag: 1.5, size: [6, 10], up: 220, draw: function (c, p) { noteShape(c, p.s, ["#6a46c2", "#9a4fb0", "#4a3a9c"][p.k % 3]); }, flutter: 46, calmSpin: true },
    space: { g: 0, drag: 1.9, size: [4, 9], up: 0, draw: function (c, p) { starShape(c, p.s, ["#6d5bd0", "#c2468f", "#3fa6be", "#4a38a0"][p.k % 4]); } },
    desert: { g: 420, drag: 1.2, size: [1.2, 2.9], up: 260, many: 2.4, draw: function (c, p) { c.fillStyle = ["#c9727a", "#e09a8c", "#a8505c", "#f0bfae"][p.k % 4]; c.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); }, flutter: 40 },
    wind: { g: 90, drag: 1.5, size: [5, 9], up: 240, draw: function (c, p) { var l = LEAF[p.k % 5]; leafShape(c, p.s, l[0], l[1]); }, flutter: 120, blow: 220 },
    school: { g: 340, drag: 1.5, size: [5, 8], up: 330, draw: function (c, p) { paperShape(c, p.s, ["#d9483b", "#2d5ea8", "#f4f1e6", "#4a8f63"][p.k % 4], p); }, flutter: 60 },
    peak: { g: 60, drag: 1.6, size: [1.6, 3.6], up: 260, many: 1.8, draw: function (c, p) { c.fillStyle = ["#ffffff", "#dbe6fa", "#a9bfe8"][p.k % 3]; c.beginPath(); c.arc(0, 0, p.s, 0, 6.3); c.fill(); }, flutter: 50 },
    meadow: { g: 190, drag: 1.9, size: [6, 11], up: 320, draw: function (c, p) { petalShape(c, p.s, ["#e24e5c", "#f096b8", "#fbf2f7", "#6874ce", "#c478ce"][p.k % 5]); }, flutter: 90 },
    town: { g: 300, drag: 1.5, size: [5, 8], up: 320, draw: function (c, p) { paperShape(c, p.s, ["#be343a", "#265684", "#2a7056", "#f4eee9", "#d67868"][p.k % 5], p); }, flutter: 60 },
    zoo: { g: 260, drag: 1.7, size: [6, 10], up: 330, draw: function (c, p) { var l = LEAF[p.k % 5]; leafShape(c, p.s, l[0], l[1]); }, flutter: 70 },
  };

  function fxLayer() {
    if (fx && fx.cv.isConnected) return fx;
    var cv = document.createElement("canvas");
    cv.className = "and-fx";
    cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    fx = { cv: cv, c: cv.getContext("2d"), list: [], raf: 0, last: 0 };
    return fx;
  }
  function fxLoop(ts) {
    var f = fx;
    var dt = Math.min(0.04, (ts - f.last) / 1000 || 0.016);
    f.last = ts;
    var r = Math.min(2, window.devicePixelRatio || 1);
    var W = window.innerWidth;
    var H = window.innerHeight;
    if (f.cv.width !== Math.round(W * r) || f.cv.height !== Math.round(H * r)) {
      f.cv.width = Math.round(W * r);
      f.cv.height = Math.round(H * r);
    }
    f.c.setTransform(r, 0, 0, r, 0, 0);
    f.c.clearRect(0, 0, W, H);
    f.list = f.list.filter(function (p) {
      p.age += dt;
      if (p.age < 0) return true;
      if (p.age > p.life || p.y > H + 40) return false;
      var m = p.m;
      var k = Math.exp(-m.drag * dt);
      p.vx = p.vx * k + (m.blow || 0) * dt;
      p.vy = p.vy * k + m.g * dt;
      if (m.flutter) p.vx += Math.sin(p.age * 5 + p.k) * m.flutter * dt * 4;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      f.c.save();
      f.c.globalAlpha = Math.min(1, (p.life - p.age) / (p.life * 0.35), p.age * 14 + 0.2);
      f.c.translate(p.x, p.y);
      f.c.rotate(p.rot);
      m.draw(f.c, p);
      f.c.restore();
      return true;
    });
    if (f.list.length) f.raf = requestAnimationFrame(fxLoop);
    else {
      f.raf = 0;
      f.cv.remove();
      fx = null;
    }
  }
  function add(zone, x, y, ang, speed, delay, life) {
    var m = MATTER[zone] || MATTER.school;
    var f = fxLayer();
    if (f.list.length > 420) return;
    f.list.push({
      m: m, x: x, y: y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
      rot: m.calmSpin ? (Math.random() - 0.5) * 0.6 : Math.random() * 6.28,
      spin: (Math.random() - 0.5) * (m.calmSpin ? 1.2 : 9),
      s: m.size[0] + Math.random() * (m.size[1] - m.size[0]),
      k: Math.floor(Math.random() * 60), age: -(delay || 0), life: life,
    });
    if (!f.raf) {
      f.last = performance.now();
      f.raf = requestAnimationFrame(fxLoop);
    }
  }

  function burst(zone, target, power) {
    if (reduced() || !target || !target.getBoundingClientRect) return;
    var r = target.getBoundingClientRect();
    if (!r.width) return;
    var m = MATTER[zone] || MATTER.school;
    var n = Math.round((16 + 6 * (power || 1)) * (m.many || 1));
    for (var i = 0; i < n; i += 1) {
      // Thrown from along the edge of what was tapped, not from one dot in the middle.
      var u = Math.random();
      var x = r.left + r.width * u;
      var y = r.top + (Math.random() < 0.7 ? 0 : r.height);
      var a = Math.atan2(y - (r.top + r.height / 2) - 14, x - (r.left + r.width / 2)) + (Math.random() - 0.5) * 0.9;
      add(zone, x, y, m.up ? a * 0.45 - Math.PI * 0.275 : a, 110 + Math.random() * (m.up || 260), 0, 0.8 + Math.random() * 0.8);
    }
  }

  function shower(zone) {
    if (reduced()) return;
    var W = window.innerWidth;
    var H = window.innerHeight;
    for (var i = 0; i < 110; i += 1) {
      var left = i % 2 === 0;
      add(zone, left ? -10 : W + 10, H * (0.75 + Math.random() * 0.25),
        left ? -Math.PI * (0.22 + Math.random() * 0.22) : -Math.PI * (0.56 + Math.random() * 0.22),
        Math.min(1500, H * 1.25) * (0.55 + Math.random() * 0.75), Math.random() * 0.7, 2.2 + Math.random() * 1.6);
    }
  }

  window.AndScenes = { intro: intro, ambient: ambient, stop: stopBackdrop, burst: burst, shower: shower, panorama: panorama, rocks: rockImages, zones: Object.keys(FRAG), _painter: painter };
})();
