import*as T from'three';
import*as G from'./geo.js';import*as A from'./art.js';import{shipGeo}from'./ship.js';import*as S from'./glsl.js';import{figures,whaleTex}from'./art2.js';import{world}from'./world.js';import{audio}from'./audio.js';import{ui}from'./ui.js';
const Q=new URLSearchParams(location.search),SHOT=Q.has('shot');
let tier=+(Q.get('q')??2);const TIER=tier;// 0 düşük, 1 orta, 2 yüksek
const rnd=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:SHOT});
rnd.setPixelRatio(1);rnd.autoClear=false;document.body.prepend(rnd.domElement);const el=rnd.domElement;
rnd.debug.onShaderError=(gl,p,v,f)=>console.error('SHADER',gl.getShaderInfoLog(v),gl.getShaderInfoLog(f));
const v2=(x,y)=>new T.Vector2(x,y),v3=(x,y,z)=>new T.Vector3(x,y,z);
async function boot(){try{await document.fonts.load('100px PDA','بحر محيط اندلس مغرب')}catch{}
// ---------- dokular
const geo=G.build(),NX=1216,NZ=1632;
const s1=G.sdf(geo.lands.map(l=>l.P),NX,NZ),s2=G.sdf(geo.sheet,NX,NZ);
const half=(d,w,h,ch,rep)=>{const o=new Uint16Array(d.length);for(let i=0;i<d.length;i++)o[i]=T.DataUtils.toHalfFloat(d[i]);const t=new T.DataTexture(o,w,h,ch==2?T.RGFormat:T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t};
const sd=new Float32Array(NX*NZ*2);for(let i=0;i<NX*NZ;i++){sd[i*2]=s1[i];sd[i*2+1]=s2[i]}
const tSdf=half(sd,NX,NZ,2),nz=G.noise(),tNoise=half(nz.d,512,512,4,true);tNoise.generateMipmaps=true;tNoise.minFilter=T.LinearMipmapLinearFilter;
const ct=(c,srgb,pm)=>{const t=new T.CanvasTexture(c);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;t.premultiplyAlpha=!!pm;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t};
const[ac,am]=A.atlas(4096),[sc,sm]=A.shipTex();const tArt=ct(ac,1,1),tMat=ct(am),tShip=ct(sc,1),tShipM=ct(sm),tRose=ct(A.rose(2048)),[fc,fm]=figures(4096),[hc,hm]=whaleTex(),tFig=ct(fc,1,1),tFigM=ct(fm),tWh=ct(hc,1),tWhM=ct(hm),tName=ct(A.names()),tWash=ct(A.wash(geo.lands,G.DX,G.DZ,1216,1632),1);
// parşömen fırını: gözenek, lif, damar, leke, kırışık
const fsq=new T.BufferGeometry();fsq.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const fcam=new T.Camera();
const VQ='out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(f,u)=>{const m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VQ,fragmentShader:'precision highp float;in vec2 vUv;out vec4 o;'+f,uniforms:u,depthTest:false,depthWrite:false});const s=new T.Scene(),q=new T.Mesh(fsq,m);q.frustumCulled=false;s.add(q);return{m,go(t){rnd.setRenderTarget(t);rnd.render(s,fcam)}}};
const HN=`uint h(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;return v.x^(v.y>>13u);}
vec2 h2(ivec2 p,int s){uint a=h(uvec2(p)+uint(s)*uvec2(7919u,104729u)),b=h(uvec2(p.yx)+uint(s)*uvec2(1299709u,15485863u));return vec2(a&65535u,b&65535u)/65535.;}
float vn(vec2 p,int P,int s){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 #define H(a,b) h2(((i+ivec2(a,b))%P+P)%P,s).x
 return mix(mix(H(0,0),H(1,0),f.x),mix(H(0,1),H(1,1),f.x),f.y);}
float fb(vec2 u,int P,int s){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*vn(u*float(P),P,s+i);P*=2;a*=.5;}return r/.97;}
vec3 vor(vec2 p,int P,int s){ivec2 i=ivec2(floor(p));vec2 f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 g=ivec2(x,y);vec2 o=h2(((i+g)%P+P)%P,s);float d=length(vec2(g)+o*.9-f);if(d<a){b=a;a=d;id=o.x;}else if(d<b)b=d;}return vec3(a,b,id);}`;
const rt=(w,h,rep,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,wrapS:rep?1000:1001,wrapT:rep?1000:1001,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:8,...o});
const rD=rt(2048,2048,1),rM=rt(1300,1820,0);
pass(HN+`void main(){vec2 u=vUv;vec2 w=vec2(fb(u,4,1),fb(u,4,9))-.5;
 float fib=fb(vec2(u.x+w.x*.05,u.y*4.+w.y*.2),16,21)*.5+fb(vec2(u.x*4.+w.x*.2,u.y),16,31)*.5;
 vec3 v1=vor(u*150.+w*3.,150,41);float pore=smoothstep(.20,.05,v1.x)*step(.45,v1.z);vec3 v2=vor(u*64.+w*2.,64,43);pore=max(pore,smoothstep(.16,.05,v2.x)*step(.62,v2.z));
 float r1=1.-abs(fb(u+w*.10,5,51)*2.-1.)*1.;float vein=smoothstep(.955,.995,r1);float r2=1.-abs(fb(u+w*.06,11,57)*2.-1.);vein=max(vein,smoothstep(.965,.997,r2)*.55);vein*=smoothstep(.35,.6,fb(u,6,61));
 o=vec4(sat_(fib),pore,vein,1.);}`.replace('sat_(fib)','clamp((fib-.5)*1.9+.5,0.,1.)'),{}).go(rD);
pass(HN+`void main(){vec2 u=vUv*vec2(1.,1.4);vec2 w=vec2(fb(u,5,3),fb(u,5,8))-.5;
 float cr=0.;for(int i=0;i<3;i++){float a=.4+float(i)*1.05;vec2 q=u+w*(.18+.05*float(i));float l=dot(q,vec2(cos(a),sin(a)))*(5.+float(i)*3.);float r=abs(fract(l+fb(u,4,70+i)*1.6)-.5);cr+=(1.-smoothstep(0.,.10,r))*smoothstep(.45,.62,fb(u,4,80+i))*(.5-.1*float(i));}
 float fold=0.;for(int i=1;i<4;i++){float y=abs(vUv.y-float(i)*.25+.004*sin(vUv.x*30.));fold+=smoothstep(.007,0.,y)*.55;}fold+=smoothstep(.006,0.,abs(vUv.x-.5+.004*sin(vUv.y*24.)))*.5;
 float st=fb(u+w*.25,3,90)*.65+fb(u,14,94)*.35;vec3 v=vor(u*5.+w*1.2,64,97);float ring=smoothstep(.05,.0,abs(v.x-.36))*step(.72,v.z)*.35+smoothstep(.36,.30,v.x)*step(.72,v.z)*.14;
 float r1=1.-abs(fb(u+w*.2,3,51)*2.-1.);float vn_=smoothstep(.975,.998,r1);
 o=vec4(fb(u,7,99)*.10+cr*.13-fold*.17,clamp(st+ring*.5+fold*.15,0.,1.),vn_,1.);}`,{}).go(rM);
// ---------- sahne
const FOC=v2(-7.2,-6.2);
const U={tSdf:{value:tSdf},tNoise:{value:tNoise},tMacro:{value:rM.texture},tDetail:{value:rD.texture},tWash:{value:tWash},tRose:{value:tRose},tCloud:{value:tArt},uLT:{value:0},uTime:{value:0},uWave:{value:0},uLand:{value:0},uSky:{value:0},uWet:{value:0},uLampI:{value:4},uPx:{value:1},uDist:{value:1},uFocus:{value:FOC},uLamp:{value:v3(-66,17,-36)},uCam:{value:v3()},uRight:{value:v3(1,0,0)},uRes:{value:v2(1,1)},uSea:{value:1},uEdge:{value:0},uStorm:{value:new T.Vector4(1,0,0,0)},uRing:{value:new T.Vector4()},uTint:{value:v3(1,1,1)},uAmb:{value:v3(1,1,1)},tWake:{value:null},tName:{value:tName},uPl:{value:[0,1,2,3].map(()=>new T.Vector4(-1,0,-99,0))},
  uRose:{value:[[-1.5,-13.5,3.9,46],[-13,27.5,0.01,.02],[12.5,28.5,4.6,46],[1.5,5.5,1.5,30],[-23.5,-13,.01,.02]].map(a=>new T.Vector4(...a))},uRoseA:{value:[0,.1,0,.05,0]}};
U.uRose.value[1].set(6.8,-40.3,1.35,30);U.uRose.value[4].set(1.8,34.2,1.15,24);
const mat=(v,f,u={},o={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...U,...u},vertexShader:S.COMMON+v,fragmentShader:S.COMMON+S.LIGHT+f,side:T.DoubleSide,...o});
const sc0=new T.Scene();const add=(g,m,o=0)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=o;sc0.add(q);return q};
const grid=(a,b)=>{const p=new Float32Array((a+1)*(b+1)*3),I=new Uint32Array(a*b*6);let k=0;for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){p[k++]=i/a*2-1;p[k++]=j/b*2-1;k++}k=0;for(let j=0;j<b;j++)for(let i=0;i<a;i++){const q=j*(a+1)+i;I[k++]=q;I[k++]=q+a+1;I[k++]=q+1;I[k++]=q+1;I[k++]=q+a+1;I[k++]=q+a+2}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(I,1));return g};
const gs=[[420,560],[560,740],[720,960]][TIER];
const sheet=add(grid(...gs),mat(S.SHEET_V,S.SHEET_F,{},{alphaToCoverage:true}),1);
{const g=new T.PlaneGeometry(700,700);g.rotateX(-Math.PI/2);g.translate(0,-.75,0);const m=add(g,mat('out vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',S.TABLE_F),0);sc0.userData.table=m}
// figür yerleşimi
const land=(x,z)=>{const i=Math.floor((x+38)/76*NX),j=Math.floor((z+51)/102*NZ);return i<0||j<0||i>=NX||j>=NZ?-9:s1[j*NX+i]},inside=(x,z)=>s2[Math.floor((z+51)/102*NZ)*NX+Math.floor((x+38)/76*NX)];
const cards=[],R=G.rng(404);const put=(x,z,c,w,h=w,y=0)=>cards.push({x,z,c,w:w,h,s:R(),y:y+(R()-.5)*.10,f:R()<.5?-1:1});
const free=(x,z,r)=>cards.every(q=>Math.hypot(q.x-x,(q.z-z)*1.3)>r+q.w*.28);
[[-17.9,-16.2,1,2.7],[-16.9,-14.7,0,2.3],[-18.3,-13,2,2.9],[-17.2,-11.2,1,2.3],[-18.2,-9.3,0,2.6],[-17.6,-7.9,2,1.9]].forEach(q=>put(q[0],q[1],q[2],q[3]));put(-15.9,-12.1,6,2.5);put(-16.3,-9.4,8,1.5);
[[-16.1,-14.2],[-16.0,-10.6],[-15.8,-8.6],[-17,-7]].forEach(q=>put(q[0],q[1],5,1.25));
put(-12.4,-4.5,5,1.4);put(-11.8,-4.8,5,1.05);put(-12.8,-4.4,4,.8);put(-11.7,-10.8,2,1);put(-11.4,-10.6,5,.95);put(-13.2,-15.5,5,.9);
// Güney Amerika sıradağları
[[-27,10],[-24.6,12.6],[-21.8,14.8],[-18.6,16.8],[-16,19.6],[-14,22.8],[-13.2,26.4],[-14.4,30],[-16.4,33.6],[-14,37.4],[-9.6,41],[-3,42]].forEach((q,i)=>{put(q[0],q[1],i%3,3.6+R()*.8);put(q[0]-2.4+R(),q[1]+1.7,(i+1)%3,2.5+R()*.6)});
// İber ve Afrika
put(20.6,-30.4,6,3.6);put(23.6,-38.9,7,2.4);put(24.6,-33.4,7,2.6);put(19,-27.6,8,1.7);put(26.2,-29,0,2.4);put(22.6,-34.3,2,2);
put(20.7,-27.3,6,3.0);put(23.6,-26.9,7,2.2);put(24.4,-19.4,6,3.0);put(21.6,-17.2,8,1.7);put(26,-21.6,7,2.0);put(19.6,-7,6,3.1);put(23.6,-2,1,3.2);put(21,1.4,2,2.6);put(14.6,4.6,7,2.5);put(18.4,9.6,0,2.8);put(24.4,8.4,1,3);put(23.6,13.6,8,1.9);put(-29.4,-15,0,2.2);put(-29.8,-10,2,2);
let gd=0;while(cards.length<(TIER?230:150)&&gd++<9000){const x=-31+R()*58,z=-43+R()*86,l=land(x,z);if(l<.45||inside(x,z)<2.2||!free(x,z,.75))continue;const afr=x>5&&z>-24;put(x,z,x>5&&!afr?(R()<.6?3:4):R()<(afr?.6:.35)?5:R()<.75?4:3,1+R()*.6)}
let g2=0,nT=cards.length;while(cards.length<nT+(TIER?260:120)&&g2++<9000){const x=-31+R()*58,z=-43+R()*86,l=land(x,z);if(l<.18||inside(x,z)<1.8)continue;cards.push({x,z,c:11,w:.34+R()*.25,h:.26+R()*.2,s:R(),y:0,f:1})}
const cg=new T.InstancedBufferGeometry();{const p=[],I=[],n=3,m=7;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.push(i/n-.5,j/m,0);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;I.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}cg.setAttribute('position',new T.Float32BufferAttribute(p,3));cg.setIndex(I)}
const iA=new T.InstancedBufferAttribute(new Float32Array(cards.length*4),4),iB=new T.InstancedBufferAttribute(new Float32Array(cards.length*4),4);cg.setAttribute('iA',iA);cg.setAttribute('iB',iB);cg.instanceCount=cards.length;
const sortCards=()=>{const c=cam.position;for(const q of cards){const m=1-U.uLand.value;q.d=((q.x-c.x)**2+(q.z-c.z)**2)*(1-m)+m*(9e3-q.z*50)}cards.sort((a,b)=>b.d-a.d);cards.forEach((q,i)=>{iA.array.set([q.x,q.z,q.w,q.h],i*4);iB.array.set([q.c,q.s,q.y,q.f],i*4);if(q.c==11&&q.s>cardCut)iA.array[i*4+2]=0});iA.needsUpdate=iB.needsUpdate=true};
const PM={transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,depthWrite:false};
const cu={tArt:{value:tArt},tMat:{value:tMat}};
add(cg,mat(S.CARD_V,S.CARD_F,{...cu,uShadow:{value:1}},{...PM}),2);
add(cg,mat(S.CARD_V,S.CARD_F,{...cu,uShadow:{value:0}},{...PM,depthWrite:true}),4);
// ---------- gemiler
const sg=shipGeo(),ships=[];U.uFurlP={value:1};U.uFillP={value:0};
const mkShip=(x,z,sz,yaw,dir)=>{const pl=!ships.length,k={value:0},su={uKind:{value:0},uEye:{value:0},uFurl:pl?U.uFurlP:{value:1},uFill:pl?U.uFillP:{value:.55},uK:k,tArt:{value:tShip},tMat:{value:tShipM}};const a=add(sg.g,mat(S.SHIP_V,S.SHIP_F,{...su,uRib:{value:0}}),5),b=add(sg.r,mat(S.SHIP_V,S.SHIP_F,{...su,uRib:{value:1}}),6);a.matrixAutoUpdate=b.matrixAutoUpdate=false;ships.push({x,z,sz,yaw,dir,k,a,b,seed:x*3.1+z})};
mkShip(-8.6,-6.0,.62,2.62,-1);mkShip(-12.6,-12.6,.42,.5,-1);
mkShip(.2,-2.6,.42,2.2,1);mkShip(21.4,-23.3,.42,0,1);mkShip(12.4,-20.4,.40,2,-1);
[[7.5,-9.5,1.5,-1],[1.2,-23.4,1.5,-1],[5.8,12.6,1.55,1],[4.6,24.4,1.3,-1],[12.2,-31.5,1.4,-1],[-24.4,-28.8,1.3,1],[-3.4,-36.8,1.35,-1],[17.5,33,1.1,1]].forEach(q=>mkShip(q[0],q[1],q[2],0,q[3]));
// CPU dalga (shader ile aynı)
const nS=(u,v,c)=>G.samp(nz,u,v,c),sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const lin=(x,z)=>{const fx=(x+38)/76*NX-.5,fz=(z+51)/102*NZ-.5,i=Math.floor(fx),j=Math.floor(fz),a=fx-i,b=fz-j;const q=(o,p)=>s1[(j+p)*NX+i+o]??-9;return(q(0,0)*(1-a)+q(1,0)*a)*(1-b)+(q(0,1)*(1-a)+q(1,1)*a)*b};
const waveJS=(x,z)=>{const lt=U.uLT.value,l=lin(x,z);const mx=x/31+.004*lt,mz=z/31+.002*lt;const env=sst(.36,.62,nS(mx,mz,2)*.55+nS(mx,mz,0)*.45);const f=(x*.955+z*.296)*2.05+(nS(x/47,z/47,0)-.5)*9.5+(nS(x/13,z/13,1)-.5)*2.2-lt*.95,c=.5+.5*Math.cos(f);let h=(c**1.7-.32)*(.10+.42*env)+.075*Math.sin(x*1.3-z*2.1+(nS(x/29,z/29,2)-.5)*8-lt*1.3)+.03*Math.sin(x*3.9+z*2.2-lt*2.1+f);const a=sst(-.05,1.7,-l);return h*a-.05*a};
const nzB=(()=>{const N=64,d=new Float32Array(N*N*4);for(let j=0;j<512;j++)for(let i=0;i<512;i++)for(let c=0;c<4;c++)d[((j>>3)*N+(i>>3))*4+c]+=nz.d[(j*512+i)*4+c]/64;return{N,d}})(),nSb=(u,v,c)=>G.samp(nzB,u,v,c);
const baseJS=(x,z)=>{let w=(nSb(x/83,z/83,0)-.5)*2.6+(nSb(x/57+.31,z/57+.31,1)-.5)*.9;w*=1-.78*U.uWave.value;const ins=inside(x,z),ea=U.uEdge.value*sst(15,22,x);return .35+w*.55+Math.exp(-Math.max(0,ins)/2.2)*.7*(1-.85*U.uWave.value)-ea*(2.1*Math.exp(-Math.max(0,ins)/1.05)+.35*(1-sst(0,4,ins)))};
// ---------- mürekkep damlaları
const ND=410,dg=new T.InstancedBufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));dg.setIndex([0,1,2,0,2,3]);const iD=new T.InstancedBufferAttribute(new Float32Array(ND*4),4);dg.setAttribute('iD',iD);const iE=new T.InstancedBufferAttribute(new Float32Array(ND*4).fill(.012),4);dg.setAttribute('iE',iE);dg.instanceCount=ND;
add(dg,mat(`in vec4 iD;in vec4 iE;out vec2 q;out vec3 vW,vC;void main(){q=position.xy;vC=iE.rgb;vec4 v=viewMatrix*vec4(iD.xyz,1.);v.xy+=q*iD.w*vec2(1.,1.55);vW=iD.xyz;gl_Position=projectionMatrix*v;}`,`in vec2 q;in vec3 vW,vC;out vec4 o;void main(){float w=.72*(1.-smoothstep(-.2,1.,q.y)*.92);vec2 p=vec2(q.x/w,q.y/.95);float d=length(p);float a=1.-smoothstep(.9-fwidth(d),.9+fwidth(d),d);if(a<.01)discard;float hl=smoothstep(.26,.10,length(p-vec2(-.35,-.22)))+.35*smoothstep(.75,.9,d);vec3 c=vC*(.7+.3*uSky)+vec3(1.,.62,.3)*hl*uLampI*.35;o=vec4(c*a,a);}`,{},{...PM}),7);
const dr=Array.from({length:150},(_,i)=>({u:R(),v:R(),t:R(),s:R(),b:i%2,i:i%5<3?0:i%5-2}));
// ---------- altın tozu
const NG=[120,240,420][TIER],gg=new T.InstancedBufferGeometry();gg.setAttribute('position',dg.getAttribute('position'));gg.setIndex(dg.index);gg.setAttribute('iG',new T.InstancedBufferAttribute(new Float32Array(NG*4).map(()=>R()),4));gg.instanceCount=NG;
add(gg,mat(`in vec4 iG;out vec2 q;out float a;void main(){q=position.xy;vec3 c=vec3(iG.x,iG.y,iG.z)*vec3(24.,7.,24.);c.x+=uTime*.09*(.5+iG.w);c.y+=sin(uTime*.23+iG.w*40.)*.3;c.z+=sin(uTime*.17+iG.x*30.)*.4;c=mod(c-vec3(uCam.x,0.,uCam.z),vec3(24.,7.,24.))-vec3(12.,-.5,12.);c.xz+=uCam.xz;vec4 v=viewMatrix*vec4(c,1.);float tw=uTime*(.8+iG.w*1.5)+iG.w*60.;float s=.010+.014*iG.w*iG.w;v.xy+=mat2(cos(tw),sin(tw),-sin(tw),cos(tw))*(q*vec2(s,s*abs(sin(tw*.9))+.001));a=uSky*(.25+pow(abs(sin(tw*1.3)),6.)*3.)*smoothstep(1.2,3.2,-v.z)*smoothstep(12.,7.,-v.z);gl_Position=projectionMatrix*v;}`,`in vec2 q;in float a;out vec4 o;void main(){float d=max(abs(q.x)*.9+abs(q.y)*.4,abs(q.y));float k=1.-smoothstep(.7,1.,d);o=vec4(vec3(1.,.66,.22)*a*k*.9,0.);}`,{},{...PM,depthWrite:false}),8);
// ---------- kamera yolu
const cam=new T.PerspectiveCamera(38,1,.05,600);
const st={t:0,tt:0,az:0,pt:0,taz:0,tpt:0,pan:v2(0,0),tpan:v2(0,0),photo:false};
const cur=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],P=K[i-1]||a,N=K[i+2]||b,h=b[0]-a[0],u=Math.min(1,Math.max(0,(t-a[0])/h));
  return a.slice(1).map((_,j)=>{j++;const d=(b[j]-a[j])/h,dp=(a[j]-P[j])/((a[0]-P[0])||1),dn=(N[j]-b[j])/((N[0]-b[0])||1);const m0=i&&dp*d>0?2*dp*d/(dp+d):0,m1=K[i+2]&&dn*d>0?2*dn*d/(dn+d):0,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*b[j]+(u3-u2)*h*m1})};
// t, ln uzaklık, eğim°, yön°, hedef x,y,z, fov
const KEY=[[0,Math.log(166),42,37,.8,0,3,27],[.22,Math.log(52),46,35,-4.5,0,-4,35],[.40,Math.log(8.2),50,36,-8.4,.5,-6.6,40],[.52,Math.log(6.4),42,42,-8.8,.5,-7.0,41],[.70,Math.log(6.9),25,52,-8.8,.7,-7.7,43],[.86,Math.log(5.4),12,59,-8.5,1.0,-7.8,45],[1,Math.log(4.9),4.6,62,-8.45,1.2,-7.65,46]];
const ph=(a,b)=>sst(a,b,st.t);
let W,HUD;const SND=audio();
st.kc=(x,z)=>{const d=Math.hypot(x-FOC.x,z-FOC.y),nx=(x-FOC.x)/(d||1),nz=(z-FOC.y)/(d||1);const ax=nx>0?28-FOC.x+U.uEdge.value*(42+FOC.x):31.6+FOC.x,az=nz>0?44.3-FOC.y:44.4+FOC.y;const qx=(Math.abs(nx)/ax)**3,qz=(Math.abs(nz)/az)**3,Re=(qx+qz)**(-1/3),r0=st.r0=Math.min(15.5,Re*.8);let k=Math.min(1,Math.max(0,U.uLand.value*2.4-d/34));k=k*k*(3-2*k);return k*(1-U.uSky.value*sst(0,1.5,d-r0+.5))};
function pose(){const k=cur(KEY,st.t),P=W.ship,w=ph(.42,.9);let d=Math.exp(k[0])*(1+(W.zf-1)*w)*(st.pz||1);const el_=Math.min(1.5,Math.max(st.t>.8?-.12:.12,(k[1]+W.el*w+st.pt)*Math.PI/180));
  let da=((W.az-k[2]+540)%360+360)%360-180;const azd=k[2]+da*w+st.az,az=azd*Math.PI/180,dl=(azd-k[2])*w*Math.PI/180;st.azd=azd;
  const asp=cam.aspect,fitK=st.t<.3?Math.max(1,1.35/asp)**(1-st.t/.3):1;const D=d*fitK;const g=ph(.06,.38);
  const pk=Math.min(1,Math.max(0,(1.35-asp)/.8))*ph(.45,.72);let rx=(k[3]+8.6)*(1-pk*.95),rz=(k[5]+6)*(1-pk*.95);const cx=rx*Math.cos(dl)+rz*Math.sin(dl),cz=-rx*Math.sin(dl)+rz*Math.cos(dl);
  const sx=W.shx*w*(1-pk);const tx=-8.6+(P.x-P.x0)*g+rx+(cx-rx)*w+Math.cos(az)*sx+st.pan.x,tz=-6+(P.z-P.z0)*g+rz+(cz-rz)*w-Math.sin(az)*sx+st.pan.y,ty=k[4]+W.ty*w+pk*.2;
  cam.position.set(tx+Math.sin(az)*Math.cos(el_)*D,ty+Math.sin(el_)*D,tz+Math.cos(az)*Math.cos(el_)*D);
  const c=cam.position;if(st.t>.3&&Math.hypot(c.x-FOC.x,c.z-FOC.y)<30){const l=land(c.x,c.z);const fl=baseJS(c.x,c.z)+U.uWave.value*(.42+Math.max(0,waveJS(c.x,c.z)))+.12+U.uLand.value*sst(-.4,.6,l)*.75;st.fl=(st.fl??fl)+(fl-(st.fl??fl))*.12;c.y=Math.max(c.y,st.fl)}
  cam.fov=k[6]+W.boost*3*w;cam.near=Math.max(.05,D*.012);cam.far=D*6+260;cam.updateProjectionMatrix();cam.lookAt(tx,ty,tz);cam.updateMatrixWorld();U.uDist.value=D}
const Xf=v3(),Yf=v3(),Zf=v3(),mA=new T.Matrix4(),qA=new T.Quaternion(),qB=new T.Quaternion(),qC=new T.Quaternion(),eu=new T.Euler();
function state(dt){U.uWet.value=ph(.24,.46);U.uWave.value=ph(.36,.62);U.uLand.value=ph(.46,.80);U.uSky.value=ph(.60,.97);U.uTime.value+=dt;U.uLT.value+=dt*ph(.28,.45);
  st.alive=sst(.72,.96,st.t);if(!W)W=mkWorld();FOC.set(Math.min(25.5,W.ship.x+1.4),W.ship.z-.2);W.step(dt);U.uLampI.value=4.6+(2.0-4.6)*U.uSky.value;U.uLamp.value.set(-66,30-17.5*U.uSky.value,-36);
  pose();U.uCam.value.copy(cam.position);const e=cam.matrixWorld.elements;U.uRight.value.set(e[0],0,e[2]).normalize();
  ships.forEach((s,i)=>{const t=U.uTime.value,pl=i==0;const dF=Math.hypot(s.x-FOC.x,s.z-FOC.y);const near=pl||dF<17;const k=near?sst(0,1,(st.t-.56-(i%4)*.03)/.24)*(pl?1:st.kc(s.x,s.z)):0;s.k.value=k;if(!pl){s.hx??=s.x;s.hz??=s.z;if(k>.9){s.th=(s.th??s.seed)+dt*.11;s.g=Math.min(1,(s.g||0)+dt*.08);const L=1.5*s.g;s.x=s.hx+Math.cos(s.th)*L;s.z=s.hz+Math.sin(s.th)*L;s.yaw=s.th+Math.PI/2;const P=W.ship,dx=s.x-P.x,dz=s.z-P.z,d=Math.hypot(dx,dz)||1;if(d<3.4){s.hx+=dx/d*(3.4-d)*dt*1.5;s.hz+=dz/d*(3.4-d)*dt*1.5}}else if(k<.01)s.sz0??=s.sz}let y=baseJS(s.x,s.z);const w=U.uWave.value;const f=[Math.cos(s.yaw),Math.sin(s.yaw)];s.sz1=s.sz;
    const wf=waveJS(s.x+f[0]*s.sz*.6,s.z+f[1]*s.sz*.6),wb=waveJS(s.x-f[0]*s.sz*.6,s.z-f[1]*s.sz*.6),wl=waveJS(s.x-f[1]*s.sz*.4,s.z+f[0]*s.sz*.4),wr=waveJS(s.x+f[1]*s.sz*.4,s.z-f[0]*s.sz*.4),wa=(wf+wb+wl+wr)/4;
    if(pl){s.dirT??=s.dir;s.dv??=s.dir;s.dv+=Math.max(-dt*5,Math.min(dt*5,s.dirT-s.dv));if(k<.02||!s.k0)s.dir=s.dv<0?-1:1}
    Xf.set(s.dir,0,0);Yf.set(0,0,-1);Zf.crossVectors(Xf,Yf);mA.makeBasis(Xf,Yf,Zf);qA.setFromRotationMatrix(mA);
    Xf.set(f[0],0,f[1]);Yf.set(0,1,0);Zf.crossVectors(Xf,Yf);mA.makeBasis(Xf,Yf,Zf);qB.setFromRotationMatrix(mA);
    eu.set((pl?W.roll:0)+(wl-wr)/(s.sz*.8)*.35*w+.07*Math.sin(t*.7+i),0,(wf-wb)/(s.sz*1.2)*.6*w,'YXZ');qC.setFromEuler(eu);qB.multiply(qC);qA.slerp(qB,k);
    const near0=1-.0,lift=Math.sin(Math.PI*Math.min(1,k*1.05))*.9*s.sz*2*(near?1:0);const sz=s.sz*(s.sz<1?1.5:1-.5*k)*(pl?1:1-U.uSky.value*sst(-1.4,-.3,dF-st.r0));
    const yy=y+.07*(1-k)+lift+(w*wa*k+.13*k*s.sz)+(w*wa*(1-k));mA.compose(Xf.set(s.x,yy,s.z),qA,Yf.set(sz*(pl?1-(1-k)*(1-Math.max(.05,Math.abs(s.dv))):1),sz,sz*(.015+.985*sst(.05,.8,k))));s.a.matrix.copy(mA);s.b.matrix.copy(mA);s.a.matrixWorld.copy(mA);s.b.matrixWorld.copy(mA);s.y=yy;s.w=y+wa*w});
  // damlalar: ilerlemenin fonksiyonu, geri sarılabilir
  dr.forEach((d,i)=>{const s=ships[d.i],k=s.k.value,q=(k*1.25-d.t*.8)/.34,on=k>.03&&k<1&&q>0&&q<1;let r=0,x=0,y=0,z=0;if(on){const L=(d.u-.5)*1.7*s.sz*1.5,H=Math.max(0,s.y-s.w);x=s.x+Math.cos(s.yaw)*L*(.3+.7*k)+(d.v-.5)*.3*s.sz;z=s.z+Math.sin(s.yaw)*L*(.3+.7*k)+(d.s-.5)*.3*s.sz;y=s.y+(d.v*.5-.1)*s.sz*k-q*q*(H+.5*s.sz*k+.05);r=(.016+.034*d.s*d.s)*(s.sz*1.4)*Math.min(1,q*7);if(y<s.w-.03)r=0}iD.array.set([x,y,z,r],i*4)});W.dp.forEach((d,i)=>{const q=150+i;iD.array.set([d.x||0,d.y||0,d.z||0,d.r],q*4);if(d.r)iE.array.set([...W.DC[d.c],0],q*4)});iD.needsUpdate=iE.needsUpdate=true;
  sortCards()}
// ---------- görüntü sonrası
let RTm,RTa,B=[],sW,sH;
const BR='uniform sampler2D a;uniform vec2 p;';const mk=(f,u={})=>pass(f,{a:{value:null},p:{value:v2(1,1)},...u});
const pDn=mk(BR+`uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 s=min(texture(a,vUv+vec2(x,y)*p).rgb,vec3(14.));float k=(2.-abs(float(x)))*(2.-abs(float(y)));k/=1.+max(s.r,s.g)*.25;c+=s*k;w+=k;}c/=w;float l=max(c.r,max(c.g,c.b));c*=th>0.?smoothstep(th,th*2.6,l):1.;o=vec4(c,1.);}`,{th:{value:0}});
const pUp=mk(BR+`uniform sampler2D b;uniform float k;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture(a,vUv+vec2(x,y)*p).rgb*(2.-abs(float(x)))*(2.-abs(float(y)));o=vec4(c/16.*k+texture(b,vUv).rgb,1.);}`,{b:{value:null},k:{value:.8}});
const pF=mk(BR+`uniform sampler2D b,dT;uniform float nr,fr,fd,ap,sky,tm,ex;uniform vec2 rs;
float Z(vec2 u){float d=texture(dT,u).r*2.-1.;return 2.*nr*fr/(fr+nr-d*(fr-nr));}
float coc(float z){return clamp(ap*(z-fd)/z*(z<fd?1.3:1.),-1.,1.);}
vec3 tone(vec3 x){x*=ex;const mat3 m=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),n=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=m*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(n*x,0.,1.);}
void main(){float z=Z(vUv),c0=coc(z);vec3 c=texture(a,vUv).rgb;float w=1.;float mr=rs.y*.0075;
 for(int i=0;i<22;i++){float r=sqrt((float(i)+.5)/22.),t=float(i)*2.39996;vec2 of=vec2(cos(t),sin(t))*r*mr;vec2 q=vUv+of/rs;float zz=Z(q),cc=coc(zz);float k=max(zz<z?abs(cc):0.,min(abs(cc),abs(c0)));float ww=smoothstep(r-.18,r+.18,k)*step(.05,k);vec3 s=min(texture(a,q).rgb,vec3(9.));c+=s*ww;w+=ww;}
 c/=w;c+=texture(b,vUv).rgb*.05;vec2 v=(vUv-.5)*vec2(1.,.9);c*=1.-smoothstep(.12,.85,dot(v,v)*2.)*mix(.72,.42,sky);
 c=tone(c);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));float g=fract(sin(dot(gl_FragCoord.xy+fract(tm)*61.,vec2(12.9898,78.233)))*43758.5);c+=(g-.5)*.012;o=vec4(c,1.);}`,{b:{value:null},dT:{value:null},nr:{value:.1},fr:{value:1},fd:{value:1},ap:{value:0},sky:{value:0},tm:{value:0},ex:{value:1},rs:{value:v2(1,1)}});
let cardCut=1,prMul=1;function size(){const pr=Math.min(2,devicePixelRatio||1)*prMul*[.7,.9,1][tier];sW=Math.max(2,Math.round(innerWidth*pr));sH=Math.max(2,Math.round(innerHeight*pr));rnd.setSize(sW,sH,false);[RTm,...B].forEach(t=>{t?._t?.dispose();t?.dispose()});RTm?.depthTexture?.dispose();
  RTm=new T.WebGLRenderTarget(sW,sH,{type:T.HalfFloatType,samples:tier==2?4:2,depthTexture:new T.DepthTexture(sW,sH,T.UnsignedIntType)});B=[2,4,8,16,32,64].map(q=>new T.WebGLRenderTarget(Math.max(2,sW/q|0),Math.max(2,sH/q|0),{type:T.HalfFloatType,depthBuffer:false}));cam.aspect=sW/sH;U.uRes.value.set(sW,sH)}
size();addEventListener('resize',size);
function draw(){rnd.setRenderTarget(RTm);rnd.setClearColor(0x020101,1);rnd.clear();sc0.userData.table.visible=U.uSky.value<.999;rnd.render(sc0,cam);
  let src=RTm;B.forEach((t,i)=>{const u=pDn.m.uniforms;u.a.value=src.texture;u.p.value.set(1/src.width,1/src.height);u.th.value=i?0:.95;pDn.go(t);src=t});
  // yukarı: B[i] += blur(B[i+1])
  for(let i=B.length-2;i>=0;i--){const u=pUp.m.uniforms;u.a.value=B[i+1].texture;u.p.value.set(1/B[i+1].width,1/B[i+1].height);u.b.value=B[i].texture;const t=B[i]._t||(B[i]._t=new T.WebGLRenderTarget(B[i].width,B[i].height,{type:T.HalfFloatType,depthBuffer:false}));pUp.go(t);const o=B[i];B[i]=t;t._t=o}
  const u=pF.m.uniforms;u.a.value=RTm.texture;u.b.value=B[0].texture;u.dT.value=RTm.depthTexture;u.nr.value=cam.near;u.fr.value=cam.far;const D=U.uDist.value;u.fd.value=D*(st.t<.3?1:1);u.ap.value=.9*(1-ph(.0,.35))*.55+.55*ph(.3,.45)*(1-ph(.62,.9))+.16*ph(.8,1);u.sky.value=U.uSky.value;u.tm.value=SHOT?.3:U.uTime.value;u.ex.value=1.25;u.rs.value.set(sW,sH);pF.go(null)}
// ---------- kontrol
const hint=document.getElementById('h');let used=false;const use=()=>{SND.start();if(!used){used=true;hint.classList.remove('on');document.body.classList.add('used')}};
const wheel=d=>{use();if(st.photo){st.pz=Math.min(2.5,Math.max(.35,(st.pz||1)*(1-d*4)));return}if(W.tour){W.stopTour()}if(W.travel)return;st.tt=Math.min(1,Math.max(0,st.tt+d))};
el.addEventListener('wheel',e=>{e.preventDefault();const p=e.deltaY*(e.deltaMode==1?33:e.deltaMode==2?400:1);wheel(-Math.max(-160,Math.min(160,p))*.00042)},{passive:false});
el.addEventListener('contextmenu',e=>e.preventDefault());const pts=new Map();let pin=0;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button});pin=0});
const upP=e=>{pts.delete(e.pointerId);pin=0};el.addEventListener('pointerup',upP);el.addEventListener('pointercancel',upP);
const lim=()=>{st.tpt=Math.max(-40,Math.min(45,st.tpt));const m=st.photo?6:26*(1-st.t)+3;st.tpan.x=Math.max(-m,Math.min(m,st.tpan.x));st.tpan.y=Math.max(-m,Math.min(m,st.tpan.y))};
const panBy=(dx,dy)=>{const k=U.uDist.value*.0011,a=st.azd*Math.PI/180;st.tpan.x-=(dx*Math.cos(a)+dy*Math.sin(a)*1.3)*k;st.tpan.y-=(-dx*Math.sin(a)+dy*Math.cos(a)*1.3)*k;lim()};
el.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(pts.size==1){if(p.b==2)panBy(dx,dy);else{use();W.sinceDrag=0;st.taz-=dx*.22;st.tpt+=dy*.16;lim()}}else if(pts.size==2){const[a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pin)wheel((d-pin)*.0016);pin=d;panBy(dx/2,dy/2)}});
const KM={KeyW:'w',KeyS:'s',KeyA:'a',KeyD:'d'};
const reset=()=>{if(st.photo)HUD.photo();W.stopTour();W.travel=null;st.tt=0;st.tpt=0;st.taz=st.tpan.x=st.tpan.y=0};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;if(KM[c]){use();W.key[KM[c]]=true;return}if(e.repeat&&!c.startsWith('Arrow'))return;if(/^(Digit|Numpad)[1-5]$/.test(c)){use();if(st.photo)HUD.photo();W.stopTour();W.go(+c.slice(-1))}
  if(c=='KeyR')reset();if(c=='KeyH')document.body.classList.toggle('nohud');if(c=='KeyF'){use();HUD.photo()}if(c=='KeyM'){SND.mute();HUD.lab()}if(c=='KeyT'){use();HUD.tour()}if(c=='KeyN')HUD.note();if(c=='KeyL')HUD.lang();if(c=='KeyQ'){setTier((tier+2)%3);HUD.lab()}if(st.photo&&c=='Enter')save();if(c=='Escape'&&st.photo)HUD.photo();if(c=='ArrowUp')wheel(.03);if(c=='ArrowDown')wheel(-.03)});
addEventListener('keyup',e=>{if(KM[e.code])W.key[KM[e.code]]=false});addEventListener('blur',()=>{W.key={}});
const save=()=>{draw();el.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='parsomen-deniz.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)})};
function setTier(t){tier=t;prMul=1;gg.instanceCount=Math.min(NG,[90,240,420][t]);W.vd.geometry.instanceCount=Math.min(W.vdN,[900,1600,2400][t]);cardCut=[.55,.85,1][t];size()}
function mkWorld(){return world({U,mat,add,rnd,st,ships,cards,land,inside,waveJS,baseJS,sst,R,SND,geo,PM,quad:pass,TIER,tWh,tWhM,cu2:{tArt:{value:tFig},tMat:{value:tFigM}},ui:()=>HUD?.lab()})}
let last=0,acc=0,nf=0,slow=0;
function step(dt){const a=1-Math.exp(-dt*3.2),b=1-Math.exp(-dt*7);st.t+=(st.tt-st.t)*a;if(Math.abs(st.tt-st.t)<1e-5)st.t=st.tt;st.az+=(st.taz-st.az)*b;st.pt+=(st.tpt-st.pt)*b;st.pan.lerp(st.tpan,b);if(st.photo){pose();U.uCam.value.copy(cam.position);const e=cam.matrixWorld.elements;U.uRight.value.set(e[0],0,e[2]).normalize();sortCards()}else state(dt);HUD?.tick(dt);if(!step.dry)draw()}
window.PD={st,U,step,set(t,time=6,o={}){Object.assign(st,{t,tt:t,az:o.az||0,pt:o.pt||0,taz:o.az||0,tpt:o.pt||0});U.uTime.value=time;U.uLT.value=time*ph(.2,.45);state(0);draw()},get W(){return W},SND,sim(n,dt=.05){step.dry=1;for(let i=0;i<n;i++)step(dt);step.dry=0},draw,fps:0,cards,rnd,cam,size};
st.t=st.tt=0;state(0);HUD=ui({st,W,SND,use:()=>use(),tier:()=>tier,setTier,save,photoEnd:()=>{st.pz=1;st.tpan.set(0,0)}});
if(!SHOT){setTimeout(()=>{if(!used)hint.classList.add('on')},4200);
  const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.05,(n-last)/1000||0);acc+=(n-last)||0;nf++;last=n;if(acc>1000){PD.fps=nf*1000/acc;acc=nf=0;if(PD.fps<42&&document.visibilityState=='visible'){if(++slow>=3){slow=0;if(gg.instanceCount>60){gg.instanceCount=60;W.vd.geometry.instanceCount=900;cardCut=.4}else if(prMul>.5){prMul*=.85;size()}}}else slow=0}step(dt)};requestAnimationFrame(loop)}

}boot().catch(e=>console.error(e));
