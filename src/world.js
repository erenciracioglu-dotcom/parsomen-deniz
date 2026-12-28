// Yolculuk: gemi, duraklar, kuklalar, balina, kuşlar, fırtına, boşluk
import*as T from'three';import*as S from'./glsl.js';import{CELL}from'./art2.js';import{whaleGeo,whaleTop}from'./ship.js';
export const STOPS=[null,
 {p:[17.0,-21.9],yaw:.12,az:286,zf:1.22,el:4,ty:.40,sh:[.9,0],mood:[[1.16,.86,.62],[1.05,.86,.74]]},
 {p:[-4.6,-27.6],yaw:3.35,az:78,zf:1.62,el:3.2,ty:.75,sh:[1.1,.0],mood:[[.98,.97,.92],[.80,.98,1.16]]},
 {p:[-7.5,-.3],yaw:2.95,az:80,zf:1.18,el:2,ty:.45,sh:[.4,0],mood:[[1.10,1.02,.86],[1.12,1.06,.92]]},
 {p:[-2.9,9.4],yaw:2.9,az:165,zf:1.12,el:3,ty:.50,sh:[1.35,0],mood:[[1.06,.94,.74],[.98,1.02,.86]]},
 {p:[22,28],yaw:.15,az:290,zf:1.85,el:8,ty:1.1,sh:[1.9,0],mood:[[.80,.74,.78],[.46,.52,.70]]},
 {p:[2.0,12.4],yaw:.4,az:252}];
if(typeof window!="undefined")window.__S=STOPS;
export function world(X){const{U,mat,add,rnd,st,ships,cards,land,inside,waveJS,baseJS,sst,R,cu2,SND,geo,PM,quad}=X;
  const W={ship:ships[0],v:0,sail:.0,rud:0,roll:0,rollV:0,wind:-.35,windT:-.35,catchT:-9,stop:0,seen:0,travel:null,tour:null,az:62,w:0,zf:1,el:0,ty:0,shx:0,shy:0,sinceInput:9,key:{},boost:0,fov:0};
  const P=W.ship;P.x0=P.x;P.z0=P.z;
  // yırtık kenar durağı: deri sınırına göre
  {let x=30;while(inside(x,28)<4.1)x-=.05;STOPS[5].p[0]=x}
  const V=(x,z)=>[x,z];
  // ---------------- ıslak mürekkep izi
  const rt=()=>new T.WebGLRenderTarget(1040,1456,{type:T.HalfFloatType,depthBuffer:false});let wa=rt(),wb=rt();
  const wc=new T.Camera(),fq=quad(`uniform sampler2D a;uniform float k;void main(){vec2 p=1./vec2(1040.,1456.);vec4 c=texture(a,vUv);vec4 b=(texture(a,vUv+vec2(p.x,0.))+texture(a,vUv-vec2(p.x,0.))+texture(a,vUv+vec2(0.,p.y))+texture(a,vUv-vec2(0.,p.y)))*.25;o=max(mix(c,b,.10*k)*(1.-.0013*k)-.00010*k,0.);}`,{a:{value:null},k:{value:1}});
  const NS=80,sg=new T.InstancedBufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));sg.setIndex([0,1,2,0,2,3]);const iS=new T.InstancedBufferAttribute(new Float32Array(NS*4),4),iC=new T.InstancedBufferAttribute(new Float32Array(NS*4),4);sg.setAttribute('iS',iS);sg.setAttribute('iC',iC);sg.instanceCount=0;
  const sm=new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,vertexShader:`in vec4 iS;in vec4 iC;out vec2 q;out vec3 c;void main(){q=position.xy;c=iC.rgb;vec2 u=(iS.xy+q*iS.zw+vec2(32.5,45.5))/vec2(65.,91.);gl_Position=vec4(u*2.-1.,0.,1.);}`,fragmentShader:`precision highp float;in vec2 q;in vec3 c;out vec4 o;void main(){float d=dot(q,q);o=vec4(c*exp(-d*3.5)*smoothstep(1.,.7,d),1.);}`});
  const ss=new T.Scene(),sq=new T.Mesh(sg,sm);sq.frustumCulled=false;ss.add(sq);let stamps=[],wacc=0;
  const stamp=(x,z,r,c)=>{if(stamps.length<NS)stamps.push([x,z,r,c])};const BLK=[1,.94,.84];
  const wakePass=dt=>{wacc+=dt;if(wacc<1/45&&!stamps.length)return;fq.m.uniforms.a.value=wa.texture;fq.m.uniforms.k.value=Math.min(4,wacc*60);wacc=0;fq.go(wb);[wa,wb]=[wb,wa];if(stamps.length){stamps.forEach(([x,z,r,c],i)=>{iS.array.set([x,z,r,r],i*4);iC.array.set([...c,0],i*4)});iS.needsUpdate=iC.needsUpdate=true;sg.instanceCount=stamps.length;const ac=rnd.autoClear;rnd.autoClear=false;rnd.setRenderTarget(wa);rnd.render(ss,wc);rnd.autoClear=ac;stamps=[]}U.tWake.value=wa.texture};
  rnd.setRenderTarget(wa);rnd.clear();rnd.setRenderTarget(wb);rnd.clear();U.tWake.value=wa.texture;
  W.wakeDbg=(x,z)=>{const T2=T.DataUtils,b=new Uint16Array(4*41*41);rnd.readRenderTargetPixels(wa,Math.round((x+32.5)/65*1040)-20,Math.round((z+45.5)/91*1456)-20,41,41,b);let m=0;for(let i=0;i<b.length;i+=4)m=Math.max(m,T2.fromHalfFloat(b[i]));return m};
  // ---------------- damla havuzu
  const ND=260,dp=Array.from({length:ND},()=>({r:0}));let di=0;const drop=(x,y,z,vx,vy,vz,r,c)=>{const d=dp[di=(di+1)%ND];Object.assign(d,{x,y,z,vx,vy,vz,r,c,t:0})};W.dp=dp;
  const COL=[[.10,1.0,1.15],[.9,.25,1.0],[1.1,.55,.18],[1,.94,.84],[-.0,.0,.0]],DC=[[.62,.05,.02],[.10,.24,.05],[.05,.16,.34],[.012,.012,.016],[.85,.66,.40]];
  // ---------------- kuklalar
  const NP=420,pg=new T.InstancedBufferGeometry();{const p=[],I=[],n=2,m=4;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.push(i/n-.5,j/m,0);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;I.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}pg.setAttribute('position',new T.Float32BufferAttribute(p,3));pg.setIndex(I)}
  const at={};for(const k of['iP','iM','iT','iC']){at[k]=new T.InstancedBufferAttribute(new Float32Array(NP*4),4);at[k].setUsage(T.DynamicDrawUsage);pg.setAttribute(k,at[k])}pg.instanceCount=0;
  add(pg,mat(S.PUP_V,S.PUP_F,cu2,{...PM,depthWrite:true}),4.5);
  let pq=[];const mul=(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];
  // parça: ebeveyn uzayında (jx,jy) eklemine, hücredeki (px,py) mili oturur
  const part=(M,jx,jy,px,py,rot,sx,sy=sx)=>{const c=Math.cos(rot),s=Math.sin(rot);const A=[c*sx,s*sx,-s*sy,c*sy,0,0];A[4]=jx-(A[0]*px+A[2]*py);A[5]=jy-(A[1]*px+A[3]*py);return mul(M,A)};
  const pup=(base,k)=>{const g={d:0,b:base,k,L:[]};pq.push(g);return(cell,M,fade=0)=>g.L.push([cell,M,fade])};
  const root=(sx,sy=sx,flip=1,rot=0,ox=0,oy=0)=>{const c=Math.cos(rot),s=Math.sin(rot);return[c*sx*flip,s*sx*flip,-s*sy,c*sy,ox-(c*.5*sx*flip),oy-(s*.5*sx*flip)]};
  const flush=()=>{const c=U.uCam.value;for(const g of pq)g.d=(g.b[0]-c.x)**2+(g.b[1]-c.y)**2*.2+(g.b[2]-c.z)**2;pq.sort((a,b)=>b.d-a.d);let n=0;for(const g of pq){let l=0;for(const[cell,M,f]of g.L){if(n>=NP)break;const q=CELL[cell],i=n*4;at.iP.array.set([g.b[0],g.b[1],g.b[2],g.k==null?0:1+g.k],i);at.iM.array.set([M[0],M[1],M[2],M[3]],i);at.iT.array.set([M[4],M[5],l++,f],i);at.iC.array.set([q[0]/8,q[1]/8,q[2]/8,0],i);n++}}for(const k in at)at[k].needsUpdate=true;pg.instanceCount=n;pq=[]};
  // figür konumları
  const CR={bl:[-8.2,12.5],mk:[-7.1,12.75],dg:[-5.2,13.55],m2:[-4.2,13.75],un:[-10.6,12.5]};
  for(const c of cards)for(const k in CR){const d=Math.hypot(c.x-CR[k][0],(c.z-CR[k][1]));if(d<.95+c.w*.33&&c.z>CR[k][1]-1.6)c.w=0}
  const S1=Math.sin;
  function puppets(t){const a=st.alive;
    {const s=1.5,b=S1(t*1.5)*.02,g=pup([CR.bl[0],0,CR.bl[1]]);const M=root(s,s*(1+b),1,S1(t*.8)*.03,0,.42);g('bL',part(M,.40,.10,.5,.93,.10+S1(t*.8)*.04,.50));g('bL',part(M,.62,.10,.5,.93,-.06+S1(t*.8)*.04,.50));g('bA',part(M,.24,.70,.5,.93,-.30+S1(t*1.5)*.10,.50));g('bT',M);g('bA',part(M,.77,.70,.5,.93,a*(2.2+S1(t*4.2)*.35*Math.max(0,S1(t*.5)))+.25,.50))}
    {const s=.98,h=Math.abs(S1(t*2.6))*.10*a*Math.max(0,S1(t*.45+1)),g=pup([CR.mk[0],0,CR.mk[1]]);const M=root(s,s,-1,S1(t*1.7)*.05,0,.20+h);g('mT',part(M,.70,.16,.5,.06,S1(t*2.1)*.22-.5,.62));g('mL',part(M,.38,.12,.5,.93,-.25,.42));g('mL',part(M,.62,.12,.5,.93,.20,.42));g('mB',M);g('mA',part(M,.28,.42,.5,.93,-.5-S1(t*2)*.12,.44));g('mA',part(M,.72,.42,.5,.93,a*(1.7+S1(t*3.1)*.3)+.3,.44))}
    {const B=t*4.6,s=1.5,h=Math.abs(S1(B/2))*.10*a,r=S1(B/2)*.10*a,g=pup([CR.dg[0],0,CR.dg[1]]);const M=root(s,s,1,r,S1(B/4)*.08,.36+h);g('dL',part(M,.42,.12,.5,.93,-.15+S1(B/2)*.45*a,.42));g('dL',part(M,.60,.12,.5,.93,.10+S1(B/2+Math.PI)*.45*a,.42));g('dA',part(M,.30,.86,.5,.93,-(.4+2.0*a)-S1(B)*.22*a,.48));g('dT',M);g('dH',part(M,.5,.95,.44,.14,S1(B/2+.6)*.14*a,.60));g('dA',part(M,.70,.86,.5,.93,.4+1.15*a+S1(B)*.18*a,.48));
      const g2=pup([CR.m2[0],0,CR.m2[1]]),s2=1.02,h2=Math.abs(S1(B/2+1))*.14*a;const N=root(s2,s2,-1,-r*1.2,S1(B/4)*.08,.24+h2);g2('mT',part(N,.70,.16,.5,.06,S1(B/2)*.4-.4,.62));g2('mL',part(N,.38,.12,.5,.93,-.2+S1(B/2)*.6*a,.44));g2('mL',part(N,.62,.12,.5,.93,.15-S1(B/2)*.6*a,.44));g2('mB',N);g2('mA',part(N,.28,.42,.5,.93,-.4-2.1*a+S1(B)*.25,.46));g2('mA',part(N,.72,.42,.5,.93,.4+1.6*a+S1(B)*.2,.46))}
    {const w=S1(t*.16),dir=Math.cos(t*.16)>0?1:-1,sp=Math.abs(Math.cos(t*.16))*a,B=t*5*Math.min(1,sp*2+.0),s=1.7,x=CR.un[0]+w*.75*a,z=CR.un[1]+w*.45*a,g=pup([x,0,z]);const hB=Math.abs(S1(t*5))*.04*sp;const M=root(s,s,dir,S1(t*5)*.02*sp,0,.26+hB);const q=(j,p)=>part(M,j,.30,.5,.93,S1(t*5+p)*.42*sp,.40);g('uL',q(.80,2.6));g('uL',q(.27,.6));g('uT',part(M,.13,.50,.14,.66,Math.PI+.5+S1(t*2.2)*.25,.42,-.42));g('uB',M);g('uL',q(.70,0));g('uL',q(.18,3.6));g('uH',part(M,.80,.42,.24,.10,S1(t*2.5)*.06+(S1(t*.31)>.6?-.35:0)*a,.72))}}
  // ---------------- balina
  const wg=whaleGeo(),wk={value:0},we={value:0},wu={uK:wk,uEye:we,tArt:{value:X.tWh},tMat:{value:X.tWhM},uKind:{value:1},uFurl:{value:1},uFill:{value:0}};const wA=add(wg.g,mat(S.SHIP_V,S.SHIP_F,{...wu,uRib:{value:0}}),4.4),wR=add(wg.r,mat(S.SHIP_V,S.SHIP_F,{...wu,uRib:{value:1}}),4.45);for(const m of[wA,wR])m.matrixAutoUpdate=false;
  const WH={x:-10.6,z:-32.2,s:4.7,t:-1,dive:0,eye:0};W.WH=WH;const qF=new T.Quaternion(),qU=new T.Quaternion(),q3=new T.Quaternion(),mA=new T.Matrix4(),v=new T.Vector3(),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),eu=new T.Euler();
  mA.makeBasis(v1.set(1,0,0),v2.set(0,0,-1),v3.set(0,1,0));qF.setFromRotationMatrix(mA);
  function whale(t,dt){const dd=Math.hypot(P.x-WH.x,P.z-WH.z),k=sst(.52,.86,st.t)*sst(19,14,dd);wk.value=k;
    if(WH.t<0){if(k>.98&&st.t>.93&&dd<8.6&&!W.travel)WH.arm=(WH.arm||0)+dt;else WH.arm=0;if(WH.arm>5.5){WH.t=0;SND.whale()}}else{const p=WH.t;WH.t+=dt;if(p<5.2&&WH.t>=5.2){SND.splash(.7);U.uRing.value.set(WH.x+.6,WH.z-1.5,0,.0);WH.ring=1}if(WH.t>22&&(dd>13||WH.t>75)){WH.t=-1;WH.ring=0;U.uRing.value.w=0}}
    const T0=WH.t;WH.eye=T0<0?Math.max(0,.10*S1(t*.4)-.06):sst(0,1.8,T0)*(1-.0);if(T0>0&&Math.abs(T0-2.9)<.16)WH.eye=.1;we.value=WH.eye;
    const dv=T0<0?0:sst(4.4,13.5,T0),back=T0>20?0:0;WH.dive=dv;const ring=U.uRing.value;if(WH.ring){ring.z=T0-5.2;ring.w=.42*sst(0,1.2,T0-5.2)}
    const br=S1(t*.55)*.10,pit=-dv*.62+(T0>0?.05*sst(2,4.4,T0)*(1-dv):0);const yw=1.22;eu.set(.10*S1(t*.4)*0,yw,pit,'YXZ');qU.setFromEuler(eu);q3.copy(qF).slerp(qU,k);
    const y0=baseJS(WH.x,WH.z);v.set(WH.x+dv*1.0,y0+.08*(1-k)+k*(.42+br*.7-dv*5.6),WH.z-dv*2.6);const s=WH.s;mA.compose(v,q3,v1.set(s,s,s*(.015+.985*sst(.05,.8,k))));for(const m of[wA,wR]){m.matrix.copy(mA);m.matrixWorld.copy(mA);m.visible=!(T0>16)}
    // kuyruk
    const on=(x,h=0)=>{v2.set(x,whaleTop(x)+h,0).applyMatrix4(mA);return[v2.x,v2.y,v2.z]};
    if(T0>5&&T0<16){const f=sst(6.5,9.5,T0)*(1-sst(11.5,15,T0));const g=pup([WH.x-1.0,y0-.3,WH.z+2.9],1);g('flk',root(4.6,4.6,1,S1(t*1.3)*.09,0,-4.4+f*4.4));if(R()<dt*30)drop(WH.x-1+(R()-.5)*1.2,y0+f*3.4,WH.z+2.9+(R()-.5)*3.4*f,(R()-.5)*.8,.3,(R()-.5)*.8,.03+.05*R(),3)}
    if(T0>4.6&&T0<9&&R()<dt*60)drop(WH.x+1.2+R()*1.2,y0+.3,WH.z+(R()-.6)*8,(R()-.5)*1.5,1.5+R()*3,(R()-.2)*1.5,.03+.06*R(),R()<.4?4:3);
    if(T0>=0&&T0<4.5&&T0>1.6){const g=pup(on(.62,0),1);g('wT',root(1.7*sst(1.6,2.1,T0),1.7*sst(1.6,2.2,T0)*(1-sst(3.6,4.5,T0)),1,S1(t*6)*.03))}
    // sırtındaki ada: ağaç, ateş, denizciler
    if(!(T0>9)){const kk=k,fl=Math.floor(t*7)%2?'f0':'f1';let g=pup(on(-.02),kk);if(T0<4.5){const e=T0>0?1-sst(3.8,4.5,T0):1;g(fl,root(.95*e+.01,1.1*e*(1+.1*S1(t*13))+.01));g('smk',root(1.0,2.0,1,S1(t)*.06,.04,.8))}
      const sail=[[-.20,.55,0],[.15,.55,1],[-.36,.5,2]];sail.forEach(([x,s0,i])=>{const T1=T0-2.4-i*.25,j=T0<0?0:sst(0,1.5,T1);const a=on(x),bx=WH.x+3.0,bz=WH.z+1.0+i*.42,by=y0+.32+waveJS(bx,bz)*k;const px=a[0]+(bx-a[0])*j,py=a[1]+(by-a[1])*j+S1(j*Math.PI)*1.4,pz=a[2]+(bz-a[2])*j;W.saved=j>=1;const h=pup([px,py,pz],kk);const up=T0>.8&&T1<3.5;h(up?'su':'sl',root(s0*1.7,s0*1.7,i==1?-1:1,S1(t*(up?9:1.6)+i)*(up?.12:.04)+j*(1-j)*6*(i==1?-1:1)))})}
    {const j=T0<0?0:1,bx=WH.x+3.05,bz=WH.z+1.4,g=pup([bx+Math.max(0,T0-9)*.05,y0+.02+waveJS(bx,bz)*k,bz+Math.max(0,T0-9)*.12],k);g('rb',root(2.3,2.3,1,S1(t*1.1)*.06,0,-.44));if(T0>9){for(let i=0;i<3;i++)g('su',root(.85,.85,1,S1(t*3+i)*.08,-.45+i*.42,.06))}}}
  // ---------------- papağanlar
  const perch=cards.filter(c=>(c.c==5||c.c==4)&&c.w>.7&&Math.hypot(c.x+10.8,(c.z-.4)*.9)<6.4);const BD=[];for(let i=0;i<34;i++){const c=perch[i%Math.max(1,perch.length)]||{x:-10,z:0,w:1,h:1};BD.push({c,i,col:i%3,ox:(R()-.5)*c.w*.75,h:c.h*(.52+R()*.30),d:R()*1.6,s:R(),r:1.3+R()*2.4,p:R()*6.28})}W.bt=-1;
  function birds(t,dt){const near=Math.hypot(P.x+8.6,P.z-.2)<4.2&&st.t>.95&&!W.travel;if(W.bt<0){W.arm=near?(W.arm||0)+dt:0;if(W.arm>3.2){W.bt=0;SND.birds()}}else{W.bt+=dt;if(W.bt>46)W.bt=-1}
    for(const b of BD){const T0=W.bt-b.d,up=W.bt<0?0:sst(0,2.2,T0)*(1-sst(24,30,T0)),fade=W.bt<0?0:sst(3,13,T0)*(1-sst(31,38,T0));const gx=b.c.x+b.ox,gz=b.c.z+.05,gy=null;const a=b.p+Math.max(0,T0)*(.55+.25*b.s),r=b.r+Math.max(0,T0)*.05;
      const cx=P.x-2.2,cz=P.z-.6;const fx=cx+Math.cos(a)*r*1.35,fz=cz+Math.sin(a)*r,fy=1.9+b.s*1.7+S1(T0*1.3+b.p)*.35;const k=st.kc(b.c.x,b.c.z);const ph=baseJS(b.c.x,b.c.z)+.25*k+b.h*k;const e=up;const x=gx+(fx-gx)*e,z=(gz-b.h*(1-k))+(fz-gz)*e,y=ph+(fy-ph)*e;const dir=e>.05?(-(Math.sin(a))*U.uRight.value.x+Math.cos(a)*U.uRight.value.z>0?-1:1):(b.i%2?1:-1);
      const cq=U.uCam.value,cd=Math.hypot(x-cq.x,y-cq.y,z-cq.z),s=.36*(e>.05?sst(1.4,3.2,cd):1);if(s<.02)continue;const g=pup([x,y,z],k),flap=e>.03?S1(t*17+b.p*3):-.0;const M=root(s,s,dir,e>.03?-.35:S1(t*1.5+b.p)*.08,0,-.10);const C=b.col;if(e>.03)g('w'+C,part(M,.42,.66,.12,.80,.5,.95,.95*(flap*.8-.15)),fade);g('p'+C,M,fade);g('w'+C,part(M,.36,.64,.12,.82,e>.03?.35:-.12,e>.03?1.0:.62,e>.03?1.0*(flap*.85+.2):.62),fade);
      if(e>.9&&fade>.02&&fade<.98&&R()<dt*1.7)drop(x,y-.1,z,(R()-.5)*.2,-.2,(R()-.5)*.2,.028+.035*R(),C)}}
  // ---------------- yunuslar
  const DO=[0,1,2].map(i=>({i,t:9+i*.8}));function dolphins(t,dt){if(st.t<.95||W.w5>.4)return;for(const d of DO){d.t+=dt;if(d.t>6.5){d.t=0;const f=P.yaw,s=d.i%2?1:-1,q=2.6+R()*1.8;d.x=P.x+Math.cos(f)*(1.6+R()*2+W.v)-Math.sin(f)*q*s;d.z=P.z+Math.sin(f)*(1.6+R()*2+W.v)+Math.cos(f)*q*s;d.y=f;d.ok=land(d.x,d.z)<-1.1&&land(d.x+Math.cos(f)*2,d.z+Math.sin(f)*2)<-1.1&&inside(d.x,d.z)>4&&Math.hypot(d.x-WH.x,d.z-WH.z)>5.5}
      const u=d.t/1.5;if(!d.ok||u>1)continue;const x=d.x+Math.cos(d.y)*2.2*u,z=d.z+Math.sin(d.y)*2.2*u,h=S1(u*Math.PI)*.95-.42,y=baseJS(x,z)+waveJS(x,z)+h;const sc=Math.cos(d.y)*U.uRight.value.x+Math.sin(d.y)*U.uRight.value.z>0?-1:1;const g=pup([x,y,z],1);g('dol',root(1.05,1.05,sc,Math.atan2(Math.cos(u*Math.PI)*.95*Math.PI,2.2)*(-sc),0,-.4));if((u<.16||u>.86)&&R()<dt*40)drop(x,baseJS(x,z)+.15,z,(R()-.5)*1.1,1+R()*1.6,(R()-.5)*1.1,.018+.03*R(),R()<.5?4:3);if(u>.9&&!d.sp){d.sp=1;SND.splash(.08)}if(u<.5)d.sp=0}}
  // ---------------- yırtık kenar: dökülen deniz + kayıp dünya
  {const E=geo.sheet[0].filter(p=>p[0]>14&&p[1]>18.5&&p[1]<44.3),p=[],e=[],vv=[],I=[],m=16;const D=[];for(let i=1;i<E.length;i++){const a=E[i-1],b=E[i];for(let k=0;k<2;k++)D.push([a[0]+(b[0]-a[0])*k/2-.12,a[1]+(b[1]-a[1])*k/2])}D.forEach((q,i)=>{for(let j=0;j<=m;j++){p.push(0,0,0);e.push(q[0],q[1]);vv.push(i/D.length,j/m);if(i&&j){const a=(i-1)*(m+1)+j-1,b=i*(m+1)+j-1;I.push(a,b,a+1,b,b+1,a+1)}}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aE',new T.Float32BufferAttribute(e,2));g.setAttribute('aV',new T.Float32BufferAttribute(vv,2));g.setIndex(I);W.fall=add(g,mat(S.FALL_V,S.FALL_F,{},{...PM}),3)}
  const rev={value:0};{// doğu: e, kuzey: n
    const L=[[[-1,9.5],[2,9],[3.6,7],[4,3],[5,-1],[5.6,-6],[7,-11],[9,-12.6],[11,-11],[13,-6],[15,-2],[17,3],[19.5,7.5],[17,8.6],[15.4,11],[14.6,13.6]],[[-1,20.4],[2,21.4],[5,21.8],[7,20],[9,19],[12,18.2],[14,17.6],[14.8,19.4],[15,21.4],[12.8,22],[11.6,23.4],[14,24],[17,24.4],[19,23.6]],[[-1,25.6],[1.6,25],[3.4,25.4],[5,23.4],[6.2,22.6],[5.6,24.6],[7.6,25.6],[8.6,23],[9.6,21.8],[10,23.6],[11,24.8],[11.6,26.4],[14,27.6],[17,27.4],[18.6,26]],[[15.2,16.6],[16.6,13],[18.6,9.6],[21,10.4],[23.6,12.6],[22,14.4],[20.4,14.6],[19.4,16.8]],[[22.4,15.6],[24.6,14.8],[26.4,14],[27.6,10],[29,5.6],[30.4,9],[32,12.6],[34,14],[35.4,11],[36.2,7],[37.4,3.4],[38.2,7],[40,10],[42,12.6],[44,17],[43,21]],[[17.6,-4],[18.8,-2],[18.4,-7],[17,-8],[17.6,-4]],[[30.6,4.8],[31.4,4],[30.8,3],[30.2,4],[30.6,4.8]],[[20,25.6],[21.4,27],[22.6,24],[23,20.8],[21.4,20.6],[21,23],[20,25.6]],[[36,-1],[38,.6],[40,-2],[42,-3.4]],[[41,1],[43,2.6],[44,-.6],[42,-1],[41,1]]];
    const cx=25,cy=-3,ro=[];for(const r of[4.2,3.7,1.1])ro.push(Array.from({length:49},(_,i)=>[cx+Math.cos(i/48*6.2832)*r,cy+S1(i/48*6.2832)*r]));for(let i=0;i<16;i++){const a=i/16*6.2832,b=a+.16,c=a-.16;ro.push([[cx+Math.cos(b)*1.2,cy+S1(b)*1.2],[cx+Math.cos(a)*3.6,cy+S1(a)*3.6],[cx+Math.cos(c)*1.2,cy+S1(c)*1.2]])}for(let i=0;i<32;i++){const a=i/32*6.2832;ro.push([[cx+Math.cos(a)*4.4,cy+S1(a)*4.4],[cx+Math.cos(a)*(i%2?11:19),cy+S1(a)*(i%2?11:19)]])}
    const th=.50,at3=(e,n)=>[34+e*Math.cos(th)*.72,-6.5+e*Math.sin(th)*.72,23-(n-7)*.80];const all=[...L.map(l=>{const o=[];for(let i=0;i<l.length-1;i++){const g=j=>l[Math.max(0,Math.min(l.length-1,j))],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let k=0;k<14;k++){const t=k/14,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)+(R()-.5)*.16))}}o.push(l[l.length-1]);return{o,w:.060}}),...ro.map((o,i)=>({o,w:i<3?.052:i<19?.036:.014}))];
    const p=[],d=[],w=[],I=[],TG=[];let tot=0,acc=0;const len=l=>{let s=0;for(let i=1;i<l.length;i++)s+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);return s};
    for(const{o,w:wd}of all){const Q=o.map(q=>at3(q[0],q[1]));const e0=Math.min(1,Math.max(0,(o[0][0]+1)/46));Q.forEach((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],u=Math.min(.98,Math.max(0,(o[i][0]+1)/46))*1000;const t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...t)||1;for(const s of[-1,1]){p.push(...q);d.push(t[0]/l,t[1]/l,t[2]/l);w.push(s,wd,u+(i%2)*.37)}if(i){const k=p.length/3-4;I.push(k,k+1,k+2,k+1,k+3,k+2)}if(wd>.05)TG.push([...q,u/1000])})}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aD',new T.Float32BufferAttribute(d,3));g.setAttribute('aW',new T.Float32BufferAttribute(w,3));g.setIndex(I);W.gold=add(g,mat(S.GOLD_V,S.GOLD_F,{uRev:rev},{...PM}),3.2);
    const N=X.TIER?2400:1200,h=new T.InstancedBufferGeometry();h.setAttribute('position',sg.getAttribute('position'));h.setIndex(sg.index);const a=new Float32Array(N*4),b=new Float32Array(N*4);for(let i=0;i<N;i++){const q=TG[Math.floor(R()*TG.length)];const x=29+R()**1.4*34;a.set([x,-7+R()*17,8+R()*40,R()],i*4);b.set([q[0]+(R()-.5)*.10,q[1]+(R()-.5)*.10,q[2]+(R()-.5)*.10,q[3]],i*4)}h.setAttribute('iA',new T.InstancedBufferAttribute(a,4));h.setAttribute('iB',new T.InstancedBufferAttribute(b,4));h.instanceCount=N;W.vd=add(h,mat(S.VOID_V,S.VOID_F,{uRev:rev},{...PM}),3.4);W.vdN=N}
  // ---------------- kerte telleri
  let last={},pi=0;const strings=()=>{if(st.t<.9)return;U.uRose.value.forEach((r,i)=>{const dx=P.x-r.x,dz=P.z-r.y,d=Math.hypot(dx,dz);if(d<r.z||d>r.w){last[i]=null;return}const t=Math.atan2(dx,-dz)/6.28318*32,f=Math.floor(t);if(last[i]!=null&&last[i]!==f&&W.v>.12){const id=((Math.max(last[i],f))%32+32)%32;U.uPl.value[pi=(pi+1)%4].set(i,id,U.uTime.value,d);SND.string(id,.25+.2*Math.min(1,W.v))}last[i]=f})};
  const rv=[0,0,0,0,0];const roses=dt=>{U.uRose.value.forEach((r,i)=>{const on=st.t>.9&&Math.hypot(P.x-r.x,P.z-r.y)<r.z*1.05;rv[i]+=((on?.30:0)-rv[i])*dt*.7;U.uRoseA.value[i]+=rv[i]*dt;if(on){let d=P.yaw-W.wind;d=Math.atan2(S1(d),Math.cos(d));W.wind+=d*dt*.22;if(rv[i]>.1&&R()<dt*1.4)SND.burst(1400,6,.03,.08)}})};
  // ---------------- gemi fiziği
  const inp=()=>{const k=W.key;return[(k.w?1:0)-(k.s?1:0),(k.d?1:0)-(k.a?1:0)]};
  function sail(dt,t){const live=st.t>.86&&!W.travel;let[th,rd]=inp();if(th||rd){W.sinceInput=0;if(st.t<.86&&th>0&&!W.travel)st.tt=1;if(W.tour)W.stopTour()}else W.sinceInput+=dt;
    if(W.tour){th=0;rd=W.auto?.[1]||0;W.sail+=((W.auto?.[0]??.0)-W.sail)*dt*.8}else W.sail=Math.min(1,Math.max(0,W.sail+th*dt*.55));if(!live){W.v*=Math.exp(-dt*2);W.sail*=Math.exp(-dt*.6)}
    W.rud+=(rd-W.rud)*dt*1.9;const al=Math.cos(P.yaw-W.wind),wf=.42+.58*sst(-.6,.75,al);const inZone=al>.55&&W.sail>.45;if(inZone&&!W.zone&&t-W.catchT>9&&live){W.catchT=t;W.boost=1;SND.sailSnap()}W.zone=inZone;W.boost*=Math.exp(-dt*.42);
    const vm=2.35*W.sail*wf*(1+.35*W.boost);W.v+=(vm-W.v)*dt*(vm>W.v?.42+.5*W.boost:.30);P.yaw+=W.rud*(.10+.42*Math.min(1,W.v/1.4))*dt*(live?1:0);
    const lean=-W.rud*Math.min(1,W.v/1.2)*.24+S1(W.wind-P.yaw)*W.sail*.12;W.rollV+=((lean-W.roll)*7-W.rollV*2.3)*dt;W.roll+=W.rollV*dt;
    if(live&&W.v>.002){let dx=Math.cos(P.yaw)*W.v*dt,dz=S1(P.yaw)*W.v*dt,x=P.x+dx,z=P.z+dz;const e=.12,f=(x,z)=>{const l=-.72-land(x,z),i=inside(x,z)-(x>17&&z>18?3.3:4.2);let w=Math.hypot((x-WH.x)*1.7,z-WH.z)-(WH.dive>.6?0:5.4);return Math.min(l,i,w)};let m=f(x,z);if(m<.55){let gx=f(x+e,z)-f(x-e,z),gz=f(x,z+e)-f(x,z-e),g=Math.hypot(gx,gz)||1;gx/=g;gz/=g;const n=dx*gx+dz*gz;if(n<0){const q=sst(.55,.05,m);dx-=gx*n*q;dz-=gz*n*q;W.v*=Math.exp(-dt*q*1.1)}if(m<0){dx+=gx*Math.min(.05,-m*.2);dz+=gz*Math.min(.05,-m*.2)}}P.x+=dx;P.z+=dz}
    // iz
    if(live&&W.v>.06){W.wt=(W.wt||0)+W.v*dt;while(W.wt>.055){W.wt-=.055;const f=[Math.cos(P.yaw),S1(P.yaw)],q=Math.min(1,W.v/1.6),L=P.sz*1.5;stamp(P.x-f[0]*L*.95,P.z-f[1]*L*.95,.15+.07*q,BLK.map(c=>c*.30*(.4+q)));for(const s of[-1,1])stamp(P.x+f[0]*L*.55-f[1]*s*L*.34,P.z+f[1]*L*.55+f[0]*s*L*.34,.055+.03*q,BLK.map(c=>c*.26*q))}}
    if(live&&W.v>1.1&&R()<dt*(8+26*W.boost)){const f=[Math.cos(P.yaw),S1(P.yaw)],s=R()<.5?-1:1;drop(P.x+f[0]*.85-f[1]*s*.12,P.y+.02,P.z+f[1]*.85+f[0]*s*.12,f[0]*W.v*.7-f[1]*s*.7,.7+R()*1.1,f[1]*W.v*.7+f[0]*s*.7,.010+.022*R(),R()<.55?4:3)}
    U.uFurlP.value+=(((st.t<.9||W.travel)?1:.12+.88*W.sail)-U.uFurlP.value)*dt*1.6;U.uFillP.value+=(W.sail*wf*(1+.5*W.boost)-U.uFillP.value)*dt*1.5}
  // ---------------- duraklar arası: haritaya yüksel, mürekkep yolu çizerek kay, yeniden in
  W.go=(n,fast)=>{const s=STOPS[n];if(!s)return;if(st.t<.3&&!W.travel){}const path=route(P.x,P.z,s.p[0],s.p[1]);W.travel={n,t:0,path,yaw:P.yaw,d:path[path.length-1][2],from:st.t};W.v=0;W.az0=W.az;st.taz=st.tpt=0;st.tpan.set(0,0);W.sinceInput=0;SND.pen()};
  function travel(dt){const T0=W.travel;if(!T0)return;const s=STOPS[T0.n];T0.t+=dt;const near=T0.d<1.2;const A=near?0:T0.from>.5?2.6:.4,D=near?.6:2.6+T0.d*.045;if(T0.t<A)st.tt=near?1:.30;const u=sst(A*.75,A*.75+D,T0.t);const ox=P.x,oz=P.z;
    const L=T0.path,q=u*T0.d;let i=T0.i||0;while(i<L.length-2&&L[i+1][2]<q)i++;T0.i=i;const a=L[i],b=L[i+1],f=Math.min(1,Math.max(0,(q-a[2])/((b[2]-a[2])||1)));P.x=a[0]+(b[0]-a[0])*f;P.z=a[1]+(b[1]-a[1])*f;
    if(!near&&u>.01&&u<.97){const c=L[Math.min(L.length-1,i+6)],e=c[0]-a[0];if(Math.abs(e)>.45*Math.hypot(e,c[1]-a[1])+.05)P.dirT=Math.sign(e)}
    let dy=s.yaw-T0.yaw;dy=Math.atan2(S1(dy),Math.cos(dy));P.yaw=T0.yaw+dy*u;
    let da=s.az-W.az0;da=((da+540)%360)-180;W.az=W.az0+da*u;const mv=Math.hypot(P.x-ox,P.z-oz);T0.w=(T0.w||0)+mv;while(T0.w>.12){T0.w-=.12;T0.q=(T0.q||0)+1;if(T0.q%7<5)stamp(P.x,P.z,.11,[.55,.9,.85])}
    if(T0.t>A*.75+D){st.tt=1;if(st.t>.97){W.travel=null;W.wind=s.yaw+.4}}}
  // ---------------- deniz rotası: kıyıya sokulmadan en kısa yol (A*), sonra elle çizilmiş gibi yumuşatılır
  const GX=126,GZ=182,GS=.5,X0=-32,Z0=-45.5,clr=(x,z)=>Math.min(-land(x,z),inside(x,z)-1.6);W.clr=clr;let CL=null;
  const route=(x0,z0,x1,z1)=>{if(!CL){CL=new Float32Array(GX*GZ);for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++)CL[j*GX+i]=clr(X0+i*GS,Z0+j*GS)}
    for(const lim of[1.05,.8,.55]){const snap=(x,z)=>{let b=-1,m=1e9;for(let k=0;k<CL.length;k++)if(CL[k]>=lim){const d=(X0+k%GX*GS-x)**2+(Z0+Math.floor(k/GX)*GS-z)**2;if(d<m){m=d;b=k}}return b};const a=snap(x0,z0),b=snap(x1,z1);if(a<0||b<0)continue;
      const g=new Float32Array(CL.length).fill(1e9),from=new Int32Array(CL.length).fill(-1),done=new Uint8Array(CL.length),bx=b%GX,bz=Math.floor(b/GX),H=k=>Math.hypot(k%GX-bx,Math.floor(k/GX)-bz);
      const hp=[];const push=(f,k)=>{let i=hp.length;hp.push([f,k]);while(i){const p=(i-1)>>1;if(hp[p][0]<=hp[i][0])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}},pop=()=>{const r=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=hp.length)break;if(c+1<hp.length&&hp[c+1][0]<hp[c][0])c++;if(hp[i][0]<=hp[c][0])break;[hp[c],hp[i]]=[hp[i],hp[c]];i=c}}return r};
      g[a]=0;push(H(a),a);while(hp.length){const k=pop()[1];if(done[k])continue;done[k]=1;if(k===b)break;const i=k%GX,j=Math.floor(k/GX);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){if(!u&&!v)continue;const x=i+u,z=j+v;if(x<0||z<0||x>=GX||z>=GZ)continue;const n=z*GX+x;if(done[n]||CL[n]<lim)continue;const c=g[k]+Math.hypot(u,v)*(1+.9*Math.max(0,2-CL[n]));if(c<g[n]){g[n]=c;from[n]=k;push(c+H(n),n)}}}
      if(from[b]<0&&a!==b)continue;let R=[];for(let k=b;k>=0;k=from[k])R.push([X0+k%GX*GS,Z0+Math.floor(k/GX)*GS]);R.reverse();R=[[x0,z0],...R,[x1,z1]];
      for(let t=0;t<90;t++)for(let i=1;i<R.length-1;i++){const p=R[i],nx=(R[i-1][0]+R[i+1][0])/2,nz=(R[i-1][1]+R[i+1][1])/2,c=clr(nx,nz);if(c>=lim||c>=clr(p[0],p[1]))R[i]=[nx,nz]}
      let l=0;return R.map((p,i)=>{if(i)l+=Math.hypot(p[0]-R[i-1][0],p[1]-R[i-1][1]);return[p[0],p[1],l]})}
    return[[x0,z0,0],[x1,z1,Math.hypot(x1-x0,z1-z0)]]};W.route=route;
  // ---------------- Seyret: ~3 dakika
  W.startTour=()=>{W.tour={t:0,i:-1};st.tt=0;st.taz=st.tpt=0;st.tpan.set(0,0);W.travel=null};W.stopTour=()=>{W.tour=null;W.auto=null;X.ui?.()};
  const TS=[[0,'z'],[7,'d'],[24,'s'],[33,3],[58,4],[83,2],[111,1],[133,6],[153,5],[185,'e'],[195,'x']];
  function tour(dt){const q=W.tour;if(!q)return;q.t+=dt;let i=q.i;while(i+1<TS.length&&q.t>=TS[i+1][0]){i++;const a=TS[i][1];if(a=='d')q.dive=1;if(a=='s')W.auto=[.55,.25];if(typeof a=='number'){W.go(a);W.auto=[0,0]}if(a=='e'){st.tt=0;W.auto=[0,0]}if(a=='x'){P.x=P.x0;P.z=P.z0;P.yaw=2.62;W.az=62;st.taz=0;q.i=i;W.stopTour();return}}q.i=i;if(q.t>7&&q.t<24&&!W.travel)st.tt=sst(7,23,q.t);
    const c=TS[Math.max(0,q.i)],e=q.t-c[0];if(typeof c[1]=='number'&&!W.travel){W.auto=[[0,.22,0,.22,.02,.0,.30][c[1]],c[1]==1?.10:0];st.taz+=dt*(c[1]==2?1.1:c[1]==5?-.5:.8)*(c[1]%2?1:-1)}}
  // ---------------- her kare
  W.near=n=>Math.hypot(P.x-STOPS[n].p[0],P.z-STOPS[n].p[1]);const mood=[0,1,2].map(()=>1);const tl=[1,1,1],ta=[1,1,1];
  W.step=dt=>{const t=U.uTime.value;tour(dt);travel(dt);sail(dt,t);roses(dt);strings();const al=sst(.6,.95,st.t);
    // en yakın durak ağırlığı
    let bw=0,bn=0;for(let n=1;n<6;n++){const w=sst(n==5?8.5:7.5,n==5?3.5:3,W.near(n));if(w>bw){bw=w;bn=n}}W.stop=bw>.35&&st.t>.93&&!W.travel?bn:0;if(W.stop&&!(W.seen>>W.stop&1)){W.seen|=1<<W.stop;SND.layers=W.seen>>1;SND.pen()}
    const s=STOPS[bn],q=bw*al,L=(k,v)=>W[k]+=(v-W[k])*(1-Math.exp(-dt*1.4));L('zf',1+((s?.zf||1)-1)*q+.10*Math.min(1,W.v/2)*(1-q));L('el',(s?.el||0)*q);L('ty',(s?.ty||0)*q);L('shx',(s?.sh[0]||0)*q);
    const sw=sst(9,5,Math.hypot(P.x-6.5,P.z-15.5))*al;const vis=al;W.storm=(W.storm||0)+((sw)-(W.storm||0))*dt*.6;const dx=6.5-P.x,dz=15.5-P.z,dl=Math.hypot(dx,dz)||1;W.sx=(W.sx??dx/dl)+(dx/dl-(W.sx??0))*Math.min(1,dt*.8);W.sz=(W.sz??dz/dl)+(dz/dl-(W.sz??0))*Math.min(1,dt*.8);const sl=Math.hypot(W.sx,W.sz)||1;
    W.w5=sst(9.5,4,W.near(5));const e5=W.w5*sst(.45,.8,st.t);U.uEdge.value=e5;rev.value+=(sst(3.4,1.2,W.near(5))*e5-rev.value)*Math.min(1,dt*.5);
    let fl=0;if(W.storm>.04&&e5<.5){const c=t*.6,f=c%1,id=Math.floor(c);const on=(Math.sin(id*78.233)*43758.5)%1;if(Math.abs(on)>.45){fl=Math.max(0,1-f*3.2)*(.55+.45*S1(f*70));if(W.lf!=id){W.lf=id;if(W.storm>.25)setTimeout(()=>SND.thunder(),500+R()*900)}}}U.uStorm.value.set(W.sx/sl,W.sz/sl,Math.min(1,W.storm)*(1-e5),fl*(1-e5)*al*(.25+.75*W.storm));
    for(let i=0;i<3;i++){const a=1+((s?.mood[0][i]??1)-1)*q,b=1+((s?.mood[1][i]??1)-1)*q;tl[i]+=(a-tl[i])*Math.min(1,dt*1.2);ta[i]+=(b-ta[i])*Math.min(1,dt*1.2)}U.uTint.value.set(...tl).multiplyScalar(1-.55*W.storm*al*(1-e5));U.uAmb.value.set(...ta).multiplyScalar(1-.38*W.storm*al*(1-e5));
    U.uSea.value+=((1+.45*W.storm*(1-e5)-.42*e5-.25*(bn==2?q:0)-.2*(bn==4?q:0))-U.uSea.value)*Math.min(1,dt*.7);
    W.fall.visible=W.gold.visible=W.vd.visible=e5>.01;
    whale(t,dt);puppets(t);birds(t,dt);dolphins(t,dt);flush();
    for(const d of dp){if(!d.r)continue;d.vy-=3.6*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.t+=dt;const y=baseJS(d.x,d.z)+waveJS(d.x,d.z)*U.uWave.value;if(d.y<y||d.t>6){if(d.c<4)stamp(d.x,d.z,d.r*(d.c<3?6.5:4),COL[d.c].map(v=>v*(d.c<3?.75:.35)));d.r=0}}
    wakePass(dt);
    // kamera geminin arkasına süzülür
    if(st.t>.9&&!W.travel&&!W.tour){const m=W.v>.25&&W.sinceDrag>3.5&&W.sinceInput<14;if(m){let wa=90-P.yaw*180/Math.PI+180+22;let d=wa-(W.az+st.taz);d=((d+540)%360+360)%360-180;W.az+=d*dt*.32*Math.min(1,W.v)*(1-.75*q)}}W.sinceDrag=(W.sinceDrag??9)+dt;
    SND.tick({alive:al,speed:Math.min(1,W.v/2),storm:W.storm,edge:e5,dt:Math.abs(st.tt-st.t)*3,gdt:dt})};
  W.DC=DC;return W}
