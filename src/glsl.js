export const COMMON=/*glsl*/`
precision highp float;precision highp sampler2D;
uniform sampler2D tSdf,tNoise,tMacro,tDetail;
uniform float uLT,uTime,uWave,uLand,uSky,uWet,uLampI,uPx,uDist;
uniform float uSea,uEdge;uniform vec4 uStorm,uRing;uniform vec3 uTint,uAmb;uniform vec2 uFocus;uniform vec3 uLamp,uCam;
#define PI 3.14159265
vec4 NZ(vec2 u){return texture(tNoise,u);}
vec2 SD(vec2 p){return texture(tSdf,(p+vec2(38.,51.))/vec2(76.,102.)).rg;}
float sat(float x){return clamp(x,0.,1.);}
float sheetBase(vec2 p,float e){
  float w=(textureLod(tNoise,p/83.,3.).r-.5)*2.6+(textureLod(tNoise,p/57.+.31,3.).g-.5)*.9;
  w=mix(w,w*.22,uWave);
  float n=NZ(p/55.+.7).g;
  float c=mix(.30,1.,smoothstep(12.,24.,p.x))*exp(-max(e,0.)/2.2)*(.25+1.5*smoothstep(.35,.7,n))*1.1;
  c+=0.;c+=2.6*exp(-length(p-vec2(27.,-44.))/6.)+2.*exp(-length(p-vec2(-31.,44.))/5.)+1.5*exp(-length(p-vec2(24.,43.))/5.);
  c+=1.2*exp(-abs(p.x-27.)/3.)*smoothstep(.45,.75,NZ(p/37.+.12).r);
  return .35+w*.55+c*(1.-.85*uWave);}
// ana dalganın fazı: hem yüksekliği hem fırça çizgilerini aynı alan belirler
const vec2 D1=vec2(.955,.296);
float phase(vec2 p,out float al,out float env){
  vec4 n=NZ(p/47.);vec4 m=NZ(p/31.+vec2(.004,.002)*uLT);
  al=dot(p,vec2(-D1.y,D1.x))+(n.g-.5)*7.;
  env=smoothstep(.36,.62,m.b*.55+m.r*.45);
  return dot(p,D1)*2.05+(n.r-.5)*9.5+(NZ(p/13.).g-.5)*2.2-uLT*.95;}
float waveH(vec2 p,float land,out float cr){
  float al,env;float f=phase(p,al,env);
  float c=.5+.5*cos(f);cr=env*pow(c,3.);
  float a=smoothstep(-.05,1.7,-land);
  float h=(pow(c,1.7)-.32)*(.10+.42*env);
  h+=.075*sin(dot(p,vec2(1.3,-2.1))+(NZ(p/29.).b-.5)*8.-uLT*1.3)+.03*sin(dot(p,vec2(3.9,2.2))-uLT*2.1+f);
  h*=uSea;if(uRing.w>0.){float rr=length(p-uRing.xy),q=rr-uRing.z*3.2;h+=uRing.w*exp(-q*q*.35)*cos(q*2.1)*exp(-uRing.z*.33)*smoothstep(0.,.5,uRing.z);}
  return h*a+ -.05*a;}
float landK(vec2 p){float d=length(p-uFocus);return smoothstep(0.,1.,uLand*1.9-d/42.*.9);}
float tri(float x){return abs(fract(x)-.5)*2.;}
float landH(vec2 p,float l){float k=landK(p);if(l<0.)return 0.;
  float j=l+(NZ(p/19.).b-.5)*.8;
  return k*(smoothstep(0.,.09,l)*.2+smoothstep(.55,.66,j)*.13+smoothstep(1.25,1.38,j)*.13+smoothstep(.6,2.,l)*.3*(1.-tri(j*.42)));}
float edgeR(vec2 n){vec2 a=vec2(n.x>0.?mix(28.-uFocus.x,70.,uEdge):31.6+uFocus.x,n.y>0.?44.3-uFocus.y:44.4+uFocus.y);
  vec2 q=abs(n)/a;q*=q*q;return pow(q.x*1.+q.y,-1./3.);}
// parşömenin gökyüzüne kıvrılması
vec3 bendP(vec3 P,out float s){s=0.;vec2 d=P.xz-uFocus;float r=length(d);vec2 n=d/max(r,1e-4);
  float Re=edgeR(n),r0=min(15.5,Re*.8);if(r<=r0)return P;
  s=min((r-r0)/(Re-r0),1.25);float e=1.42*pow(s,1.55)/(1.+.25*pow(max(s-.8,0.),2.));
  float R=r0+17.*s*(1.-.35*s);
  vec3 T=vec3(uFocus.x+n.x*cos(e)*R,0.,uFocus.y+n.y*cos(e)*R);T.y=sin(e)*R;
  vec3 up=normalize(mix(vec3(0,1,0),vec3(-n.x,.25,-n.y),smoothstep(0.,.6,s)));T+=up*P.y;
  float k=smoothstep(0.,1.,uSky*1.7-.7*(1.-s));k=k*k*(3.-2.*k);k*=1.-uEdge*smoothstep(-.42,.12,n.x);
  vec3 o=mix(P,T,k);o.y+=sin(k*PI)*3.*s;s*=k;return o;}
vec3 surf(vec2 p,out float cr,out float s,out float land){vec2 d=SD(p);land=d.x;cr=0.;
  float far=length(p-uFocus);float h=sheetBase(p,d.y)+landH(p,land);
  float wk=uWave*smoothstep(1.,.0,(far-10.)/16.*(1.-.45*uWave)-.0);
  wk=uWave*(1.-smoothstep(11.,30.,far));
  if(wk>0.){float w=waveH(p,land,cr);h+=w*wk;cr*=wk;}
  if(uEdge>0.){float ea=uEdge*smoothstep(15.,22.,p.x);h-=ea*2.1*exp(-max(d.y,0.)/1.05);h-=ea*.35*smoothstep(4.,0.,d.y);}
  return bendP(vec3(p.x,h,p.y),s);}
`;
export const LIGHT=/*glsl*/`
float flick(){return 1.+.035*sin(uTime*2.3)+.03*sin(uTime*5.1+1.)+.02*sin(uTime*11.7);}
vec3 shade(vec3 alb,vec3 N,vec3 V,vec3 wp,float wet,float gold,float trans,float thick,float sky){
  vec3 Lv=uLamp-wp;float d=length(Lv);vec3 L=Lv/d;float at=1./(1.+pow(d/92.,2.6));
  float in_=uSky;at=mix(at,.62,in_);
  float I=uLampI*flick()*at;vec3 lc=vec3(1.,.60,.27);lc=mix(lc,vec3(1.,.70,.38),in_);
  float ndl=dot(N,L);float df=mix(max(ndl,0.),max(ndl*.62+.38,0.),in_*.9);
  lc*=uTint;vec3 amb=uAmb*mix(vec3(.040,.031,.028),vec3(.25,.185,.13)+vec3(.12,.07,.02)*max(N.y,0.),max(in_,uWave*.30));
  amb+=vec3(1.,.80,.5)*uStorm.w*.7;vec3 c=alb*(lc*I*df+amb);
  // deri ışık geçirir: arkadan amber
  float bk=max(-ndl,0.)*.75+.25*max(ndl,0.);float fw=pow(sat(dot(-V,L)),3.);
  c+=alb*alb*vec3(1.5,.70,.20)*trans*thick*(bk*.8+fw*1.5)*I;
  vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),vis=smoothstep(-.12,.2,ndl);
  c+=lc*I*wet*(pow(nh,110.)*mix(.7,1.5,in_)+pow(nh,14.)*.05)*vis;
  if(gold>.01){vec3 g=vec3(1.,.68,.24);vec3 R=reflect(-V,N);float e=.25+.75*smoothstep(-.4,1.,R.y)+.8*pow(sat(dot(R,L)),2.);
    vec3 gc=g*(lc*I*max(ndl,0.)*.85+lc*I*(pow(nh,34.)*3.2+pow(nh,6.)*.85)*vis+amb*2.2*e+lc*I*.13*e);c=mix(c,gc,gold);}
  return c;}
vec3 bump(vec3 wp,vec3 N,float h,float k){vec3 sx=dFdx(wp),sy=dFdy(wp);vec3 r1=cross(sy,N),r2=cross(N,sx);float det=dot(sx,r1);
  vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*N-k*g);}
`;
export const SHEET_V=/*glsl*/`
out vec2 vP;out vec3 vW,vN;out float vS,vCr;uniform vec4 uGrid;
float gx(float u,float c,float a,float b){float k=.22;float g=k*abs(u)+(1.-k)*abs(u*u*u);return u<0.?c-(c-a)*g:c+(b-c)*g;}
void main(){vec2 f=clamp(uFocus,vec2(-30.,-43.),vec2(26.,43.));
  vec2 p=vec2(gx(position.x,f.x,-32.6,31.5),gx(position.y,f.y,-45.4,45.4));
  float c,s,l,c2,s2,l2;vec3 a=surf(p,c,s,l);float e=.05;vec3 bx=surf(p+vec2(e,0.),c2,s2,l2),bz=surf(p+vec2(0.,e),c2,s2,l2);
  vN=normalize(cross(bz-a,bx-a));vP=p;vW=a;vS=s;vCr=c;gl_Position=projectionMatrix*viewMatrix*vec4(a,1.);}`;
export const SHEET_F=/*glsl*/`
in vec2 vP;in vec3 vW,vN;in float vS,vCr;uniform sampler2D tWash,tRose,tCloud;uniform sampler2D tWake,tName;uniform vec4 uRose[5];uniform float uRoseA[5];uniform vec4 uPl[4];
out vec4 o;
const vec3 PAR=vec3(.80,.60,.35),INKC=vec3(.016,.010,.007);
float aa(float d,float w){float f=fwidth(d);return 1.-smoothstep(w-f*.75,w+f*.75,d);}
// ekranda sabit incelikte kalan çizgi: uzakta kalınlık yerine saydamlık düşer
float ln(float d,float w){float f=max(fwidth(d),1e-5);float W=max(w,f*.72);return (1.-smoothstep(W-f*.6,W+f*.6,abs(d)))*min(1.,w/(f*.62)*1.3+.18);}
void main(){vec2 p=vP;vec2 sd=SD(p);float land=sd.x,sh=sd.y;
  vec4 n1=NZ(p/9.),n2=NZ(p/2.3);
  float tear=sh+((n2.a-.5)*.22+(n1.a-.5)*.18)*mix(.18,1.,smoothstep(17.,25.,p.x));tear+=14.*uSky*uSky*smoothstep(0.,.08,vS)*(1.-uEdge);
  float ea=sat(tear/max(fwidth(tear),1e-4)+.5);if(ea<=.01)discard;
  bool front=gl_FrontFacing;
  vec3 V=normalize(uCam-vW);vec3 N=normalize(vN);if(dot(N,V)<0.&&!front)N=-N;
  float px=length(fwidth(p));
  // --- gökyüzü koordinatı
  vec3 dir=normalize(vW-vec3(uFocus.x,.0,uFocus.y));vec2 st=dir.xz/(1.05+dir.y);
  float sk=smoothstep(.02,.16,vS);
  // --- DERİ
  vec4 ma=texture(tMacro,(p+vec2(32.5,45.5))/vec2(65.,91.));
  vec4 d1=texture(tDetail,p/7.),d2=texture(tDetail,p.yx/1.45+.37);
  if(sk>0.){vec4 s1=texture(tDetail,st*2.3),s2=texture(tDetail,st*7.);d1=mix(d1,s1,sk);d2=mix(d2,s2,sk);d1.r=mix(d1.r,.5,sk*.65);d1.b*=1.-.35*sk;ma=mix(ma,vec4(ma.r,s1.b*.6+ma.g*.3,NZ(st*.9).r,ma.a),sk);}
  float stain=ma.g,vein=max(ma.b*.7,d1.b*.8);
  vec3 col=PAR*(1.-.38*smoothstep(.45,.85,stain))*(.86+.28*d1.r)*(1.-.20*vein);
  col=mix(col,col*vec3(1.08,1.03,.92),n1.g);
  col*=1.-.30*d2.g;
  float edge=exp(-max(tear,0.)*1.15);col*=mix(vec3(1.),vec3(.52,.37,.24),edge*(.55+.45*n1.r));
  float bh=ma.r*.42+d1.r*.016+d2.r*.0022-vein*.010-d2.g*.0022;
  float stm=0.,star=0.,ink=0.,gold=0.,wet=.03,dens=0.;vec3 T=vec3(1.);
  float sea=smoothstep(.02,-.05,land)*(1.-sk);
  // --- DENİZ: fırça çizgili dalgalar
  float al,env;float f=phase(p,al,env);float seaA=sea*smoothstep(-.05,.5,-land)*smoothstep(.4,2.2,sh);
  float life=max(uWet,.0);
  float fade=1.-smoothstep(18.,34.,length(p-uFocus))*uSky;seaA*=fade;
  float u=f/(2.*PI)+.5;float du=(fract(u)-.5);float wv=floor(u);
  float dphi=max(length(vec2(dFdx(f),dFdy(f)))/(2.*PI),1e-5);
  float sa=al*3.3+wv*1.7+(n1.g-.5)*5.;float sc1=pow(abs(sin(sa)),.75),sc2=pow(abs(sin(sa*3.+.6)),.7);
  float bord=(.028+.105*sc1+.030*sc2)*smoothstep(.10,.75,env);
  float side=du>0.?1.:.55;float fd=abs(du)-bord*side;
  float df_=max(fwidth(du<-.45||du>.45?0.:du),dphi);
  float foam=(1.-smoothstep(-df_,df_,fd))*step(.02,bord);
  // yıkama: taban indigo, sırtta çıplak deri
  float tone=smoothstep(.02,.5,abs(du))*.65+.35;tone*=.65+.7*n1.r;tone=mix(tone,.55,sat(dphi*2.2-.3));
  float washD=seaA*mix(.30,1.15,life)*tone*(1.-foam*.96);
  washD*=.8+.45*d1.r; washD*=1.+.55*(1.-smoothstep(0.,1.6,-land))*life;
  T*=exp(-washD*vec3(1.62,.98,.42));
  // çizgiler: ekran yoğunluğuna göre katlanan taramalar
  float lv=log2(1./(dphi*7.*mix(15.,11.,life)));float L0=clamp(floor(lv),-3.,3.),fr=clamp(lv-L0,0.,1.);
  float lines=0.;
  for(int i=0;i<2;i++){float nl=7.*exp2(L0+float(i));float q=(u+(n1.b-.5)*.05/(1.+float(i)))*nl;float id=floor(q+.5);float g=abs(fract(q)-.5);
    vec4 r=textureLod(tNoise,vec2(al*.021+id*.137,id*.271),1.);vec4 r2=textureLod(tNoise,vec2(al*.09,id*.171),1.);
    float br=smoothstep(.40,.55,r.b);float w=(.05+.17*sat(r2.g*1.5-.25))*br;float fw=max(dphi*nl,1e-4);
    float dry=mix(1.,smoothstep(.30,.62,d1.r+br*.35),.6);
    float ll=smoothstep(w+fw*.8,w-fw*.8,.5-g)*step(.001,w)*dry;
    lines=max(lines,ll*(i==0?1.:smoothstep(.35,1.,fr)));}
  lines*=1.-smoothstep(.35,.8,dphi*1.4);
  float oc=(1.-smoothstep(0.,1.,(abs(fd)-.010-.012*n2.b)/max(df_,.004)+.0))*step(.03,bord)*smoothstep(.04,.12,bord)*(1.-smoothstep(.1,.35,dphi));
  float fi=abs(abs(du)-bord*side*.55);float inner=(1.-smoothstep(0.,1.,(fi-.004)/max(df_,.003)))*step(.09,bord)*smoothstep(.35,.7,sc1)*(1.-smoothstep(.03,.1,dphi));
  float e2=abs(fd-.030-.012*sc1),e3=abs(fd-.058-.02*sc1);float eg=max(df_,.003);float echo=((1.-smoothstep(.0,1.,(e2-.005)/eg))*.8+(1.-smoothstep(0.,1.,(e3-.003)/eg))*.55)*step(.05,bord)*(1.-smoothstep(.05,.16,dphi))*smoothstep(.36,.5,n1.b);
  float sline=max(max(lines*(1.-foam)*smoothstep(.0,.05,fd)*.72,oc),max(echo,inner*.6))*seaA;
  vec3 slC=mix(vec3(.09,.15,.20),vec3(.014,.022,.036),life);
  col*=T;float sA=sline*mix(.72,.94,life);col=mix(col,slC,sA);ink=max(ink,sline*mix(.5,1.,life));
  wet=max(wet,sA*life*.9+washD*(.05+.22*uSky)*life);
  // --- ŞELALE AĞZI: çizgiler kenara doğru akar
  if(uEdge>0.&&p.x>14.){float fz=uEdge*smoothstep(3.6,.8,sh)*smoothstep(15.,20.,p.x)*sea;if(fz>.01){float a1=(p.y+(NZ(vec2(p.y*.08,sh*.10+uTime*.05)).r-.5)*1.6)*3.1;float id=floor(a1+.5);vec4 r=textureLod(tNoise,vec2(id*.137,sh*.11+uTime*.16),1.);float w=.30*smoothstep(.42,.62,r.b);float f=max(fwidth(a1),1e-3);float l1=smoothstep(w+f,w-f,abs(fract(a1+.5)-.5))*step(.01,w);
    float a2=a1*2.7;float i2=floor(a2+.5);vec4 q2=textureLod(tNoise,vec2(i2*.091,sh*.16+uTime*.24),1.);float w2=.22*smoothstep(.46,.60,q2.g);float l2=smoothstep(w2+f*2.7,w2-f*2.7,abs(fract(a2+.5)-.5))*step(.01,w2);
    col=mix(col,PAR*(.8+.3*d1.r),smoothstep(.56,.68,q2.b)*fz*.75);col=mix(col,vec3(.013,.022,.036),max(l1,l2*.7)*fz*.93);ink=max(ink,l1*fz);wet=max(wet,l1*fz*.8);}}
  // --- KERTE HATLARI + PUSULA GÜLLERİ
  vec2 rp=p+ (N.xz)*.05*uWave;float rose=0.;
  for(int i=0;i<5;i++){vec4 R=uRose[i];vec2 q=rp-R.xy;float r=length(q);float a=atan(q.x,-q.y)+uRoseA[i]*0.;
    float k=32.;float t=a/(2.*PI)*k;float dd=(fract(t+.5)-.5)*2.*PI/k*r;float hot=0.;float tid=mod(floor(t+.5)+32.,32.);for(int j=0;j<4;j++){vec4 q4=uPl[j];if(abs(q4.x-float(i))<.5&&abs(tid-q4.y)<.5){float tt=uTime-q4.z,dr=abs(r-q4.w);float am=exp(-tt*1.25)*exp(-dr*.10);dd+=.13*am*cos((r-q4.w)*2.4)*sin(tt*24.);hot+=am;}}float fd2=max(fwidth(length(rp)),1e-4);
    float w=.0085;float W=max(w,px*mix(.62,.42,life));W*=1.+hot*1.6;float ray=(1.-smoothstep(W*.6,W*1.25,abs(dd)))*min(1.,w/W+.22+.30*(1.-life)+hot);star+=hot*ray*sea*1.4;
    ray*=smoothstep(R.z*.98,R.z*1.02,r)*(1.-smoothstep(R.w*.8,R.w,r))*sea*smoothstep(.38,.5,textureLod(tNoise,vec2(r*.05+float(i)*.3,floor(t+.5)*.13),1.).b+.12);
    float m=mod(floor(t+.5)+32.,4.);vec3 rc=m<.5?vec3(.05,.03,.02):m<1.5||m>2.5?vec3(.38,.05,.025):vec3(.10,.17,.06);
    col=mix(col,rc,ray*mix(.62,.35,life));ink=max(ink,ray*.6);gold=max(gold,ray*life*.42*(1.-foam));}
  for(int i=0;i<5;i++){vec4 R=uRose[i];vec2 q=rp-R.xy;float r=length(q);if(r<R.z*1.06){float a=uRoseA[i];q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
    vec2 uv=q/R.z*.47;vec4 t=textureGrad(tRose,vec2(.5+uv.x,.5-uv.y),dFdx(rp)/R.z*.47,dFdy(rp)/R.z*.47);
    float in2=1.-smoothstep(.98,1.0,r/R.z);vec3 wc=r<R.z*.3?vec3(.55,.09,.04):vec3(.14,.27,.33);if(r>R.z*.8)wc=vec3(.50,.085,.04);
    float cv=mix(1.,.72,life*(1.-foam*.3));
    col=mix(col,wc*(.8+.5*n2.r),t.b*in2*.85*cv);
    float fl=smoothstep(.30,.40,n2.a*.55+n1.a*.45+d2.r*.1);gold=max(gold,t.g*in2*fl*cv);col=mix(col,vec3(.45,.22,.08),t.g*in2*(1.-fl)*.6);
    gold*=1.-t.r*in2;col=mix(col,INKC,t.r*in2*.92);ink=max(ink,t.r*in2);bh+=(t.g*.006+t.r*.003)*in2;}}
  // --- SIĞLIKLAR: kumluk kırmızı, kayalık siyah nokta
  if(land<-.2&&land>-2.4&&sk<.5){vec2 g=p*6.2;vec2 c=floor(g);vec4 r=texelFetch(tNoise,ivec2(mod(c*vec2(17.,31.)+3.,512.)),0);vec2 q=fract(g)-.5-(fract(r.rg*37.)-.5)*.6;float rr=length(q)*(1.+.25*sin(atan(q.y,q.x)*3.+r.b*30.)*.4);
    float zr=smoothstep(.60,.65,NZ(p/27.+.6).g)*smoothstep(-1.6,-1.2,land)*step(land,-.38),zk=smoothstep(.63,.67,NZ(p/23.+.2).b)*smoothstep(-2.3,-1.7,land);
    float dt=1.-smoothstep(.13+.10*fract(r.a*19.)-fwidth(rr),.13+.10*fract(r.a*19.)+fwidth(rr),rr);dt*=1.-smoothstep(.08,.16,px);
    float a=dt*max(zr,zk);col=mix(col,zk>zr?INKC:vec3(.45,.045,.02),a*.92);ink=max(ink,a);}
  // --- ISLAK İZ: deriye yayılıp solan mürekkep
  {vec4 w=texture(tWake,(p+vec2(32.5,45.5))/vec2(65.,91.));float wm=max(w.r,max(w.g,w.b))*(1.-sk);if(wm>.004){float wb=wm+(n2.r-.5)*.10*smoothstep(0.,.3,wm)+(d1.r-.5)*.12*wm;
    float e1=abs(fract(wb*3.4+.12)-.5)/max(fwidth(wb*3.4),.02);float ed=(1.-smoothstep(.4,1.6,e1))*smoothstep(.05,.14,wm)*(1.-smoothstep(.9,1.5,wm));
    vec3 tc=exp(-w.rgb/max(wm,.01)*2.9)*PAR*1.15;float rim=smoothstep(.025,.06,wb)*(1.-smoothstep(.07,.13,wb));col=mix(col,PAR*(.85+.3*d1.r),rim*.20*smoothstep(.02,.08,wm));col=mix(col,tc,smoothstep(.12,.42,wb+(d1.r-.5)*.16+(n2.b-.5)*.22*smoothstep(.05,.2,wm))*.84);col=mix(col,col*.35,ed*.45);wet=max(wet,smoothstep(.25,.9,wm)*.9);ink=max(ink,sat(wm*.5));foam*=1.-sat(wm);}}
  // --- YER ADLARI
  for(int i=0;i<3;i++){vec4 R=i==0?vec4(-1.2,8.3,5.2,.20):i==1?vec4(22.6,-31.7,2.5,.05):vec4(20.2,-12.2,2.7,-.12);vec2 q=p-R.xy;float cs=cos(R.w),sn=sin(R.w);q=vec2(cs*q.x-sn*q.y,sn*q.x+cs*q.y);vec2 uv=vec2(q.x/R.z*.5+.5,.5-q.y/R.z*2.);
    if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.&&sk<.5){float t=textureGrad(tName,vec2(uv.x,(uv.y+float(2-i))/3.),dFdx(p)/R.z*vec2(.5,.66),dFdy(p)/R.z*vec2(.5,.66)).r;t=smoothstep(.25,.65,t+(d2.r-.5)*.25);col=mix(col,i==0?vec3(.42,.05,.02):INKC,t*.85*(i==0?1.-.5*life:1.));ink=max(ink,t*.8);}}
  // --- KARA
  if(land>-1.2){vec3 wt=texture(tWash,(p+vec2(38.,51.))/vec2(76.,102.)*vec2(1.,-1.)+vec2(0.,1.)).rgb;float lm=smoothstep(-.012,.012,land+(n2.a-.5)*.04)*(1.-sk*.0);
    float band=exp(-max(land,0.)/.62)*1.15+.34;band*=.62+.7*n1.r;
    vec3 lt=mix(vec3(1.),wt*1.5,sat(band)*.95);col=mix(col,PAR*(.82+.3*d1.r)*(1.-.18*vein)*lt,lm);
    // kıyıdan içeri tarama ve katlı kâğıt yivleri
    float j=land+(NZ(p/19.).b-.5)*.8;float kl=landK(p);
    float ly=max(ln(j-.6,.012),ln(j-1.31,.012))*kl*lm*.8;col=mix(col,INKC*2.,ly);
    float hb=NZ(p/3.).a;float ht=ln((fract((p.x*.7+p.y*.72+hb*.25)*3.6)-.5)/3.6,.010*smoothstep(.75,.2,land)+.001)*smoothstep(.62,.12,land+hb*.4)*lm*(1.-sk)*(1.-smoothstep(.03,.09,px));col=mix(col,INKC*1.5,ht*.55);ink=max(ink,ht*.6);
    float cut=smoothstep(.80,.45,normalize(vN).y)*lm*kl*(1.-sk);float lyr=.5+.5*sin(vW.y*150.+n1.r*6.);col=mix(col,PAR*vec3(1.05,.98,.88)*(.62+.38*smoothstep(.2,.5,lyr)),cut*.9);ink*=1.-cut;
    // ana kıyı çizgisi: kalın, eli titreyen
    float cw=.045+.045*smoothstep(.35,.7,n1.b)+.02*(n2.a-.5);float cd=land+.012*(n2.r-.5);
    float co=ln(cd,max(cw,px*.85));float co2=ln(cd+.17+.05*(n1.r-.5),.013)*smoothstep(.42,.5,n1.g)*(1.-lm);
    float co3=ln(cd+.32+.06*(n1.r-.5),.009)*smoothstep(.5,.56,n1.b)*(1.-lm);
    co*=1.-.88*cut*smoothstep(.004,.02,land);float cc=max(co,max(co2*.8,co3*.6));cc*=mix(1.,.6+.4*smoothstep(.2,.5,d2.r),.5);
    col=mix(col,INKC,cc*.95);ink=max(ink,cc);gold*=1.-cc;wet=max(wet,cc*.35);}
  bh+=ink*mix(.0035,.0010,sea*life);
  // --- YALDIZ: gökte yıldız, haritada serpme
  {vec2 g=mix(p*.55,st*17.,step(.5,sk));vec2 c=floor(g);vec2 fr2=fract(g)-.5;vec4 r=texelFetch(tNoise,ivec2(mod(c*vec2(17.,31.)+vec2(3.,7.),512.)),0);vec4 r3=texelFetch(tNoise,ivec2(mod(c.yx*vec2(41.,13.)+9.,512.)),0);
    float pres=step(.5,fract(r.a*37.3));vec2 of=(fract(vec2(r.r,r3.g)*53.7)-.5)*.6;vec2 q=fr2-of;float an=atan(q.y,q.x);float sz=(.018+.06*pow(fract(r3.a*71.),3.));sz*=mix(.55,1.,sk);
    float R=length(q)*(1.+.35*sin(an*5.+r.r*40.)+.2*sin(an*9.+r.g*50.));float fk=aa(R,sz*1.25)*pres*smoothstep(.06,.25,vS)*step(.5,sk);star=fk*(.55+.75*pow(abs(sin(uTime*.5+r.r*90.+R*20.)),3.));gold=max(gold,fk);
    // büyük yıldızlar: ince altın ışınlı
    }
  // --- sınır cetveli: kenarda altın + mürekkep çizgi
  {float bx=min(p.x+31.6,min(p.y+44.6,44.4-p.y));float b1=ln(bx-1.15+(n1.a-.5)*.12,.045),b2=ln(bx-1.5+(n1.a-.5)*.12,.016),b3=ln(bx-.86+(n1.a-.5)*.12,.016);
    float fl=smoothstep(.3,.42,n2.a*.6+n1.a*.4);gold=max(gold,b1*fl);float bi=max(b2,b3);col=mix(col,INKC*2.,bi*.85);ink=max(ink,bi);col=mix(col,vec3(.42,.2,.08),b1*(1.-fl)*.6);}
  // --- Çin bulutları gökte
  if(sk>0.){for(int i=0;i<7;i++){float a=-2.75+float(i)*.93+.25*sin(float(i)*4.1),el=.15+.10*fract(float(i)*.618)+.02*float(i%3);vec2 c=vec2(sin(a),cos(a));vec2 d=normalize(dir.xz);float da=atan(d.x,d.y)-a;da=mod(da+PI,2.*PI)-PI;
      float sz=.30+.16*fract(float(i)*.37);vec2 uv=vec2(da/sz+.5,(asin(dir.y)-el)/sz+.5);if(i%2==1)uv.x=1.-uv.x;if(uv.x>0.&&uv.x<1.&&uv.y>.0&&uv.y<1.){vec4 c4=textureLod(tCloud,vec2((uv.x+(i%3==0?1.:2.))/4.,(uv.y+1.)/4.),log2(max(length(fwidth(asin(dir.y)))/sz*1024.,1.)));
        float rv=smoothstep(.0,.35,sk*1.3*uSky-.75-n1.r*.0+.2);col=mix(col,col*mix(vec3(1.),c4.rgb/max(c4.a,.01)*1.35,.9),c4.a*rv*.75);float dk=c4.a*(1.-smoothstep(.02,.12,dot(c4.rgb,vec3(.33))));col=mix(col,INKC*3.,dk*rv*.8);ink=max(ink,dk*rv);}}}
  // --- FIRTINA: göğe dökülen mürekkep, altın çatlak şimşek
  if(sk>0.){vec2 hd=normalize(dir.xz+1e-5);float el=asin(clamp(dir.y,-1.,1.));float ca=clamp(dot(hd,uStorm.xy),-1.,1.);float ang=acos(ca);float sg=hd.x*uStorm.y-hd.y*uStorm.x;float da=sg>0.?ang:-ang;
    float nn=NZ(vec2(da*.32,el*.5)).b*.7+NZ(st*.55+.3).r*.5+NZ(st*1.7).g*.16;float rc=mix(.16,2.9,uStorm.z);float dd=ang-rc*(.25+1.05*(nn-.18))+max(el-.28-uStorm.z*1.2,0.)*1.5-max(NZ(vec2(da*2.6,.3)).a-.5,0.)*.5*smoothstep(.5,.0,el);
    stm=smoothstep(.10,-.16,dd)*sk;float rim=smoothstep(.09,.0,abs(dd))*sk;col*=exp(-stm*vec3(2.5,2.15,1.75)*(.75+.6*n1.r));col*=1.-rim*.30;
    float rn=ln((fract(da*46.+el*7.+NZ(vec2(da*3.,el)).a)-.5)/46.,.0006)*stm*smoothstep(.55,.1,el)*smoothstep(.45,.6,NZ(vec2(da*4.,el*2.-uTime*.5)).a);col=mix(col,vec3(.30,.24,.16),rn*.6);
    if(uStorm.w>.01){float sd=floor(uTime*.6);for(int b=0;b<3;b++){float fb=float(b);float x0=(fract(sd*.377+fb*.41)-.5)*rc*.9;float wv=(NZ(vec2(el*.42+fb*.3,sd*.13)).g-.5)*.75+(NZ(vec2(el*.8,sd*.21+fb*.17)).a-.5)*.10;float ld=da-x0-wv*(1.-el*.3);float w2=.0045*(1.-.5*fb*.5);
      float bt=ln(ld,w2)*step(el,.95-.2*fb)*stm;star+=bt*uStorm.w*5.;star+=exp(-abs(ld)*26.)*uStorm.w*.22*stm;}}}
  // --- IŞIK
  float bk=(1.-smoothstep(.04,.6,px)*.6);
  N=bump(vW,N,bh*1.,mix(1.,.30,uSky)*mix(1.,.0,sk));
  float thick=.55+.75*(1.-vein)*(1.-.5*stain);
  if(!front){col*=vec3(.75,.62,.5);gold=0.;}
  float trans=mix(.05,1.,uSky);float crest=vCr;
  float tr=mix(.03*uSky+crest*1.25*uSky*(1.-ink*.7),1.*(1.-ink*.85),sk);
  vec3 c=shade(col,N,V,vW,wet,gold,tr,thick,sk);
  // gökte kandil: derinin arkasından
  if(sk>0.){vec3 L=normalize(uLamp-uCam);float g=sat(dot(-V,L));float core=pow(g,1500.)*9.+pow(g,160.)*1.9+pow(g,22.)*.95+pow(g,4.)*.52;
    vec3 am=mix(vec3(1.,.34,.05),vec3(1.,.62,.22),sat(pow(g,18.)*1.2));float vv=1.-.55*texture(tDetail,st*3.1).b-.25*d2.b;
    c+=uTint*am*core*thick*vv*(1.-ink*.75)*(1.-.93*stm)*sk*uLampI*flick()*.30*mix(vec3(1.),col/PAR,.9);
    c*=mix(1.,mix(1.,.42,smoothstep(.25,1.,dir.y)),sk);}
  c+=vec3(1.5,.95,.36)*star*uSky*1.5;
  // su üstünde kandil yolu
  if(uSky>0.&&sk<1.){vec3 L=normalize(uLamp-vW);vec3 R=reflect(-V,N);float g=sat(dot(normalize(R*vec3(1.,.55,1.)),normalize(L*vec3(1.,.55,1.))));
    c+=vec3(1.,.60,.24)*(pow(g,26.)*.34+pow(g,160.)*1.2)*(washD*.8+sline*.8)*uSky*(1.-sk)*uLampI*.5*smoothstep(-.03,-.3,land);}
  o=vec4(max(c,0.),ea);}`;
export const TABLE_F=/*glsl*/`
in vec3 vW;out vec4 o;
void main(){vec2 p=vW.xz;vec4 n=NZ(p*vec2(.006,.05)),m=NZ(p*vec2(.03,.35)),k=NZ(p/30.);
  float pl=p.y/15.+.35;float id=floor(pl);float gap=smoothstep(.012,.004,abs(fract(pl)-.5));
  n=NZ(p*vec2(.006,.05)+id*.37);
  float rings=fract((n.r*5.+n.g*3.)*2.2);float gl=smoothstep(.5,.0,abs(rings-.5)*2.)*.5;
  vec3 col=mix(vec3(.075,.040,.022),vec3(.150,.080,.042),n.b*.7+m.a*.5);col*=1.-.5*gl;col*=1.-.35*smoothstep(.55,.7,m.r);col*=1.-.85*gap;
  vec3 Lv=uLamp-vW;vec3 L=normalize(Lv);vec2 of=L.xz/max(L.y,.05);
  float s=0.;for(int i=0;i<10;i++){float h=.25+float(i)*.26;float q=SD(p+of*h).y;s+=smoothstep(-.35-h*.35,.35+h*.35,q);}s/=10.;s=pow(s,.75);
  float c0=smoothstep(-1.6,.5,SD(p).y);
  vec3 N=bump(vW,vec3(0,1,0),m.a*.05+gl*.02-gap*.2,1.);
  vec3 c=shade(col,N,normalize(uCam-vW),vW,.0,0.,0.,1.,0.);
  c*=1.-.90*s;c*=1.-.5*c0;o=vec4(c*(1.-uSky),1.);}`;
// Açılan kâğıt figürler
export const CARD_V=/*glsl*/`
in vec4 iA;in vec4 iB;uniform float uShadow;uniform vec3 uRight;
out vec2 vUv,vQ;out vec3 vW,vN;out float vK,vS;
void main(){vec2 b=iA.xy;float cr,s,l;vec2 d=b-uFocus;float dist=length(d);
  float k0=sat(uLand*2.4-dist/34.-iB.y*.35);if(iA.z<.01){gl_Position=vec4(2.,2.,2.,1.);return;}float k=k0*k0*(3.-2.*k0);k+=.10*sin(k0*PI*2.)*(1.-k0);
  vec2 n=d/max(dist,.01);float Re=edgeR(n),r0=min(15.5,Re*.8);k*=1.-uSky*smoothstep(0.,1.5,dist-r0+.5);
  float yaw=iB.z;vec3 rt=normalize(mix(vec3(cos(yaw),0.,sin(yaw)),uRight,sat(k)));vec3 bkv=vec3(rt.z,0.,-rt.x);
  vec2 q=vec2(position.x*iA.z*(iB.w),position.y*iA.w);vQ=q;
  float a=k*(1.5+.05*sin(uTime*.7+iB.y*20.)*0.);float hh=q.y;
  // önce alttan bükülür, sonra dikilir
  float cu=(1.-sat(k))*sat(k)*1.6;float ang=a+cu*(1.-position.y);
  vec2 pf=b+rt.xz*q.x+bkv.xz*hh*max(cos(ang),0.);float up=hh*sin(min(ang,1.62));
  vec2 pb=b+rt.xz*q.x;float s2;vec3 g=surf(pf,cr,s,l);
  if(k>.02){vec3 g0=surf(b+rt.xz*q.x*.0,cr,s2,l);g=mix(g,vec3(pf.x,g0.y,pf.y),sat(k*3.));}
  vec3 P=g+vec3(0,1,0)*(.045+up);
  if(k>.02&&k<1.){P.y+=0.;}
  float sway=sin(uTime*1.1+iB.y*30.+b.x)*.018*position.y*position.y*iA.w*sat(k)*iB.x*0.;P+=rt*sway;
  if(uShadow>.5){vec3 L=normalize(uLamp-P);float H=max(P.y-g.y-.045,0.);vec2 o2=-L.xz/max(L.y,.16)*H;vec2 pp=P.xz+o2;float c3,s3,l3;vec3 gg=surf(pp,c3,s3,l3);P=gg+vec3(0.,.035,0.);}
  float c=iB.x;vUv=(vec2(mod(c,4.),3.-floor(c/4.))+vec2(.03)+.94*vec2(position.x+.5,position.y))/4.;
  vW=P;vK=sat(k);vS=s;vec3 up3=vec3(0.,1.,0.);vN=normalize(mix(up3,-bkv,sin(min(a,1.57))));
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  gl_Position.z-=.0006*gl_Position.w*(1.-vK)*step(uShadow,.5);}`;
export const CARD_F=/*glsl*/`
in vec2 vUv,vQ;in vec3 vW,vN;in float vK,vS;uniform sampler2D tArt,tMat;uniform float uShadow;out vec4 o;
void main(){if(uShadow>.5){float b=textureLod(tMat,vUv,3.2).b;o=vec4(0.,0.,0.,b*mix(.52,.34,uSky)*vK);return;}
  vec4 t=texture(tArt,vUv);vec3 m=texture(tMat,vUv).rgb;vec4 d=texture(tDetail,vQ/1.45);vec4 d0=texture(tDetail,vQ/5.);
  float body=smoothstep(.4,.6,m.b)*smoothstep(.0,.3,vK);
  vec3 par=vec3(.86,.66,.40)*(.86+.28*d0.r)*(1.-.22*d.g);
  float A=t.a+body*(1.-t.a);if(A<max(.01,.30*step(.6,vK)))discard;
  vec3 art=t.rgb*(.90+.2*d0.r)*(1.-.12*d.g);vec3 col=(art+par*body*(1.-t.a))/A;col=mix(col,col*vec3(.9,.8,.62),(1.-vK)*.6);
  vec3 V=normalize(uCam-vW);vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;
  float ln_=m.g;float fl=smoothstep(.28,.38,NZ(vQ*.8).a*.6+NZ(vQ*.23).a*.4);
  N=bump(vW,N,ln_*.0035+m.r*.004+d.r*.0018,1.);
  float dens=dot(col,vec3(.33));
  vec3 c=shade(col,N,V,vW,ln_*.25,m.r*fl,vK*mix(.25,.8,uSky)*(1.-ln_*.9),1.,0.);
  o=vec4(c*A,A);}`;
export const BENDPT=/*glsl*/`uniform float uFlat;`;
// Gemi: haritada yan duran düz çizim; kalkınca hacim kazanır
export const SHIP_V=/*glsl*/`
in float aF;in float aS;in vec4 aR;in vec2 aW;uniform float uK,uRib,uFurl,uFill,uKind;uniform vec2 uRes;out vec2 vUv;out vec3 vW,vN;out float vK,vA;
vec3 loc(vec3 q,float f){if(uKind>.5){float u=(1.-q.x)*.5;q.z+=sin(uTime*1.1-u*4.)*.05*u*u*uK;q.y+=sin(uTime*.9-u*3.)*.03*u*u*uK;return q;}
  if(aS>0.){q.y=aS-(aS-q.y)*mix(.15,1.,uFurl);q.x+=f*(uFill*.13-(1.-uFurl)*.08);}float t=uTime*mix(1.3,1.9,uK);float w=sin(t+q.y*3.+q.x*2.)*.5+sin(t*1.7+q.y*5.)*.3;q.x+=f*w*mix(.055,.05,uK);q.z+=f*w*.05;q.y+=f*w*.012*(1.-uK);return q;}
vec4 wpos(vec3 q){vec4 w=modelMatrix*vec4(q,1.);float s;if(uK<.02||uSky>0.)w.xyz=bendP(w.xyz,s);if(uK<.3){float c,l;vec3 g=surf(w.xz,c,s,l);if(s<.001)w.y=mix(g.y+.075+uDist*.0016,w.y,smoothstep(0.,.3,uK));}return w;}
void main(){vec3 q=loc(position,aF);vec4 w=wpos(q);vW=w.xyz;vK=uK;vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vA=aR.w;
  gl_Position=projectionMatrix*viewMatrix*w;
  if(uRib>.5){vec3 q2=loc(position+aR.xyz*.02,aF);vec4 c2=projectionMatrix*viewMatrix*wpos(q2);vec2 a=gl_Position.xy/gl_Position.w*uRes,b=c2.xy/c2.w*uRes;vec2 d=b-a;d/=max(length(d),1e-4);
    float wd=aW.y*length(modelMatrix[0].xyz)*projectionMatrix[1][1]*uRes.y*.5/gl_Position.w;wd*=.75+.5*NZ(vec2(aR.w*.11,aW.y*40.)).a;
    vA=pow(min(1.,wd/.62),1.4);wd=max(wd,.62);gl_Position.xy+=vec2(-d.y,d.x)*aW.x*wd*2./uRes*gl_Position.w;gl_Position.z-=.0012*gl_Position.w;}
  gl_Position.z-=.0008*gl_Position.w*(1.-uK);}`;
export const SHIP_F=/*glsl*/`
in vec2 vUv;in vec3 vW,vN;in float vK,vA;uniform sampler2D tArt,tMat;uniform float uRib,uKind,uEye;out vec4 o;
void main(){vec3 V=normalize(uCam-vW);if(uRib>.5){vec3 c=shade(mix(vec3(.30,.19,.10),vec3(.022,.013,.009),vA),normalize(uCam-vW),V,vW,.10,0.,0.,1.,0.);o=vec4(c,1.);return;}
  vec4 t=texture(tArt,vUv);vec3 m=texture(tMat,vUv).rgb;vec4 d=texture(tDetail,vUv*2.);vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;
  if(vK<.5)N=normalize(mix(vec3(0,1,0),N,vK*2.));
  N=bump(vW,N,m.g*.0025+d.r*.0012+m.r*.003,1.);bool sail=uKind<.5&&(vUv.x>.5||(vUv.x<.25&&vUv.y<.5)||vUv.y<.5&&vUv.y>.25);
  if(uKind>.5){vec2 e=(vUv-vec2(.148,.65))/vec2(.036,.060);float r=length(e);float lid=sqrt(max(0.,1.-e.x*e.x))*uEye;float fw=fwidth(r);
    vec3 lc2=vec3(.20,.29,.32);if(r<1.12){t.rgb=mix(lc2,t.rgb,smoothstep(1.02,1.12,r));float in_=step(abs(e.y),lid)*step(r,1.);float ir=length((e-vec2(.10,.0))*vec2(.62,1.));
      vec3 ec=vec3(.86,.76,.52);ec=mix(ec,vec3(.75,.42,.07),1.-smoothstep(.52-fw,.52+fw,ir));ec=mix(ec,vec3(.02,.013,.01),max(1.-smoothstep(.26-fw,.26+fw,ir),smoothstep(.06+fw,.02,abs(ir-.52))));ec=mix(ec,vec3(1.),1.-smoothstep(.07,.12,length(e-vec2(.0,.22))));
      t.rgb=mix(t.rgb,ec,in_);float ln2=smoothstep(.10+fw,.05,abs(abs(e.y)-lid))*step(r,1.06);t.rgb=mix(t.rgb,vec3(.018,.012,.009),max(ln2,smoothstep(.09,.03,abs(r-1.02))*.9));m.r=0.;}}
  vec3 c=shade(t.rgb*(.88+.24*d.r)*(1.-.15*d.g),N,V,vW,m.g*.3,m.r*smoothstep(.25,.35,NZ(vUv*3.).a),(sail?1.15:.12)*uSky*vK*(1.-m.g*.85),1.,0.);
  o=vec4(c,1.);}`;

export const PUP_V=/*glsl*/`
in vec4 iP;in vec4 iM;in vec4 iT;in vec4 iC;uniform vec3 uRight;out vec2 vUv,vQ;out vec3 vW,vN;out float vK,vF;
void main(){vec2 c=vec2(position.x+.5,position.y);vec2 q=vec2(iM.x*c.x+iM.z*c.y,iM.y*c.x+iM.w*c.y)+iT.xy;vQ=q;vF=iT.w;float cr,s,l,k;
  vec3 up=vec3(0,1,0);vec3 P;vec3 rt;
  if(iP.w<.5){vec2 d=iP.xz-uFocus;float dist=length(d);float k0=sat(uLand*2.4-dist/34.);k=k0*k0*(3.-2.*k0);vec2 n=d/max(dist,.01);float Re=edgeR(n),r0=min(15.5,Re*.8);k*=1.-uSky*smoothstep(0.,1.5,dist-r0+.5);}else k=iP.w-1.;
  rt=normalize(mix(vec3(1.,0.,0.),uRight,k));vec3 bk=vec3(rt.z,0.,-rt.x);float a=k*1.5;vec2 pf=iP.xz+rt.xz*q.x+bk.xz*q.y*max(cos(a),0.);
  if(iP.w<.5){vec3 g=surf(pf,cr,s,l);if(k>.02){vec3 g0=surf(iP.xz,cr,s,l);g=mix(g,vec3(pf.x,g0.y,pf.y),sat(k*3.));}P=g+up*(.05+q.y*sin(a));}
  else{P=vec3(pf.x,iP.y+.06+q.y*sin(a),pf.y);if(k<.02)P=bendP(P,s);}
  vUv=vec2(iC.x+iC.z*(.03+.94*c.x),1.-(iC.y+iC.z)+iC.z*(.03+.94*c.y));vW=P;vK=k;vN=normalize(mix(up,-bk,sin(min(a,1.57))));
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);gl_Position.z-=(iT.z*.00012+.0010*(1.-k)+.0004)*gl_Position.w;}`;
export const PUP_F=/*glsl*/`
in vec2 vUv,vQ;in vec3 vW,vN;in float vK,vF;uniform sampler2D tArt,tMat;out vec4 o;
void main(){vec4 t=texture(tArt,vUv);vec3 m=texture(tMat,vUv).rgb;vec4 d=texture(tDetail,vQ/1.45);
  float body=smoothstep(.4,.6,m.b)*smoothstep(.0,.3,vK);vec3 par=vec3(.80,.60,.36)*(.93+.14*d.r);
  float A=t.a+body*(1.-t.a);if(A<max(.01,.30*step(.6,vK)))discard;vec3 col=(t.rgb*(.93+.14*d.r)+par*body*(1.-t.a))/A;
  {float lm=dot(col,vec3(.33));col=max(mix(vec3(lm),col,1.30)*mix(1.,.80,vK),0.);}
  col=mix(col,mix(par*1.02,vec3(.02,.013,.009),smoothstep(.35,.9,m.g)*.9),vF);
  vec3 V=normalize(uCam-vW);vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;N=bump(vW,N,m.g*.003+m.r*.003,1.);
  vec3 c=shade(col,N,V,vW,m.g*.25,m.r*(1.-vF),vK*mix(.25,.75,uSky)*(1.-m.g*.9),1.,0.);o=vec4(c*A,A);}`;
// Yırtık kenardan boşluğa dökülen deniz
export const FALL_V=/*glsl*/`
in vec2 aE;in vec2 aV;out vec2 vV;out vec3 vW,vN;out float vZ;
void main(){float c,s,l;vec3 a=surf(aE,c,s,l);float v=aV.y;float b=NZ(vec2(aE.y*.05,.3)).g;vec3 P=a;float t=v*v;P.x+=.10+1.5*sqrt(v)*(.6+b)+.12*sin(aE.y*2.3+v*5.-uTime*2.);P.y-=v*1.2+13.*t*(.7+.6*b);P.z+=.25*sin(v*6.+aE.y*1.7-uTime*1.6)*v;
  vV=vec2(aV.x,v);vZ=aE.y;vW=P;vN=normalize(vec3(.8,.35-.3*v,.15*sin(aE.y*3.)));gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
export const FALL_F=/*glsl*/`
in vec2 vV;in vec3 vW,vN;in float vZ;out vec4 o;
void main(){float y=sqrt(vV.y);vec4 a=NZ(vec2(vZ*.21,y*.34-uTime*.10)),b=NZ(vec2(vZ*.9,y*.55-uTime*.17));vec2 q=vec2(vZ+(a.r-.5)*.8,y);
  float u=q.x*2.6;float g=abs(fract(u)-.5);float id=floor(u+.5);float w=.10+.22*smoothstep(.35,.7,textureLod(tNoise,vec2(id*.137,y*.6-uTime*.12),1.).b);float f=max(fwidth(u),1e-3);float ln_=smoothstep(w+f,w-f,.5-g);
  float g2=abs(fract(u*2.7+.3)-.5);float l2=smoothstep(.12+f*2.7,.12-f*2.7,.5-g2)*smoothstep(.45,.6,b.r);
  float den=1.-smoothstep(.28,.95,y+ (b.g-.5)*.9+(a.b-.5)*.8);float hole=smoothstep(.36,.46,a.a*.4+b.b*.6+ (1.-y)*.35);float A=den*hole*uEdge;if(A<.01)discard;
  float foam=smoothstep(.56,.66,b.r)*(1.-y*.5);vec3 col=mix(vec3(.10,.17,.21),vec3(.80,.60,.35),foam);col=mix(col,vec3(.014,.020,.034),max(ln_,l2*.7)*.92);
  vec3 V=normalize(uCam-vW);vec3 c=shade(col,normalize(vN),V,vW,.7*max(ln_,.2),0.,.25,1.,0.);o=vec4(c*A*.9,A);}`;
export const GOLD_V=/*glsl*/`
in vec3 aD;in vec3 aW;uniform vec2 uRes;uniform float uRev;out float vA,vS2,vT;
void main(){vec4 a=projectionMatrix*viewMatrix*vec4(position,1.),b=projectionMatrix*viewMatrix*vec4(position+aD*.05,1.);vec2 d=b.xy/b.w*uRes-a.xy/a.w*uRes;d/=max(length(d),1e-4);float w=aW.y*projectionMatrix[1][1]*uRes.y*.5/a.w;w=max(w*(.7+.6*NZ(vec2(aW.z*.13,.2)).a),.7);a.xy+=vec2(-d.y,d.x)*aW.x*w*2./uRes*a.w;gl_Position=a;vA=aW.z;vS2=aW.x;vT=0.;}`;
export const GOLD_F=/*glsl*/`
in float vA,vS2,vT;uniform float uRev;out vec4 o;float win(float u){float c=fract(uTime*.045);float d=c*1.5-u;return smoothstep(0.,.03,d)*(1.-smoothstep(.34,.62,d));}
void main(){float u=fract(vA*.00001)+0.;float w=win(floor(vA)/1000.);float fl=smoothstep(.28,.4,NZ(vec2(vA*3.7,.4)).a);float hd=smoothstep(.06,0.,abs(fract(uTime*.045)*1.5-floor(vA)/1000.));o=vec4(vec3(1.35,.74,.17)*(w*(.22+1.15*fl)+hd*2.2)*uEdge*uRev,0.);}`;
export const VOID_V=/*glsl*/`
in vec4 iA;in vec4 iB;out vec2 q;out float vG,vF;float win(float u){float c=fract(uTime*.045);float d=c*1.5-u;return smoothstep(-.10,.02,d)*(1.-smoothstep(.36,.66,d));}
uniform float uRev;void main(){q=position.xy;vec3 f=iA.xyz+.35*vec3(sin(uTime*.21+iA.w*50.),sin(uTime*.17+iA.w*90.),sin(uTime*.19+iA.w*70.));float w=win(iB.w)*uRev;w=w*w*(3.-2.*w);vec3 P=mix(f,iB.xyz,w);vG=w;float r=(.030+.13*pow(iA.w,4.))*mix(1.,.42,w);vec4 v=viewMatrix*vec4(P,1.);v.xy+=q*r*vec2(1.,1.35-.35*w);vF=smoothstep(.0,1.5,-v.z);gl_Position=projectionMatrix*v;}`;
export const VOID_F=/*glsl*/`
in vec2 q;in float vG,vF;out vec4 o;void main(){float w=.78*(1.-smoothstep(-.2,1.,q.y)*.85*(1.-vG));float d=length(vec2(q.x/w,q.y/.95));float a=1.-smoothstep(.85-fwidth(d),.85+fwidth(d),d);a*=uEdge*vF;if(a<.01)discard;
  float hl=smoothstep(.30,.08,length(q-vec2(-.28,-.18)));vec3 ik=vec3(.010,.012,.020)+vec3(1.,.60,.28)*(hl*1.5+.55*smoothstep(.40,.85,d)*smoothstep(.6,-.7,q.x));vec3 gd=vec3(1.4,.90,.30);o=vec4(mix(ik,gd,vG)*a,a);}`;
