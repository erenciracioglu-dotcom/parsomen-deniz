import*as T from'three';
// Yerel eksenler: x pruva, y yukarı, z yan
export function shipGeo(){const P=[],N=[],U=[],F=[],I=[],Y=[];const RP=[],RT=[],RW=[],RF=[],RI=[],RY=[];let ys=0;
  const quadGrid=(nu,nv,fn)=>{const b=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const r=fn(i/nu,j/nv);P.push(...r.p);U.push(...r.uv);F.push(r.f||0);Y.push(ys);N.push(0,0,0)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}};
  let rid=1;const rib=(pts,w,f=0,taper=0)=>{const n=pts.length;let l=0;const id=rid++*7.3;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];const t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...t)||1;if(i)l+=Math.hypot(pts[i][0]-a[0],pts[i][1]-a[1],pts[i][2]-a[2]);const W=w*(1-taper*Math.abs(i/(n-1)*2-1)**3);for(const s of[-1,1]){RP.push(...pts[i]);RT.push(t[0]/L,t[1]/L,t[2]/L,l*9+id);RW.push(s,W);RY.push(ys);RF.push(typeof f=='function'?f(i/(n-1)):f)}if(i){const k=RP.length/3-4;RI.push(k,k+1,k+2,k+1,k+3,k+2)}}};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const sheer=u=>.20+.40*Math.pow(1-u,3.2)+.20*Math.pow(u,3.4),keel=u=>-.17+.16*Math.pow(Math.abs(2*u-1),5),hb=u=>.27*Math.pow(Math.sin(Math.PI*Math.min(1,.17+u*.83)),.62);
  const X=(u,v)=>-1+1.82*u+.26*u*u*u*v-.12*(1-u)**3*v;
  const H=(u,v,s)=>{const b=hb(u)*Math.pow(Math.max(v,.0),.42)*(1-.16*Math.max(0,v-.6)*(1+(1-u)));return[X(u,v),lerp(keel(u),sheer(u),v),s*b]};
  for(const s of[-1,1])quadGrid(40,12,(u,v)=>({p:H(u,v,s),uv:[u*.5,.5+v*.44+.002]}));
  quadGrid(2,10,(a,v)=>{const p=H(0,v,a*2-1);p[2]=H(0,v,1)[2]*(a*2-1);return{p,uv:[.02+a*.12,.5+v*.44]}}); // kıç ayna
  quadGrid(30,2,(u,a)=>{const v=.78,p=H(u,v,1);return{p:[p[0],p[1],p[2]*(a*2-1)*.98],uv:[.26+u*.23,.02+a*.2]}});
  quadGrid(8,2,(u,a)=>{const p=H(u*.26,.97,1);return{p:[p[0],p[1]-.02,p[2]*(a*2-1)*.98],uv:[.26+u*.2,.02+a*.2]}});
  const row=(v,w,f=0,u0=0,u1=1)=>{for(const s of[-1,1])rib(Array.from({length:41},(_,i)=>{const p=H(lerp(u0,u1,i/40),v,s);p[2]*=1.02;return p}),w,f)};
  row(1,.020);row(.86,.008);row(.72,.013);row(.5,.007,0,.03,.97);row(.02,.014);
  for(const s of[-1,1])rib(Array.from({length:14},(_,i)=>H(0,i/13,s)),.017);rib(Array.from({length:14},(_,i)=>H(1,i/13,1)),.02);
  for(let i=1;i<8;i++)for(const s of[-1,1])rib([.55,.78,1].map(v=>H(i*.035,v,s)),.006);
  // küpeşte dikmeleri
  for(let i=0;i<9;i++)for(const s of[-1,1]){const a=H(i*.03,1,s);rib([a,[a[0],a[1]+.05,a[2]]],.008)}for(const s of[-1,1])rib(Array.from({length:12},(_,i)=>{const a=H(i/11*.25,1,s);a[1]+=.05;return a}),.011);
  const mast=(x,y0,y1,r,lean=0)=>{quadGrid(6,6,(a,v)=>{const t=a*6.2832,q=r*(1-.45*v);return{p:[x+lean*v+Math.cos(t)*q,lerp(y0,y1,v),Math.sin(t)*q],uv:[.28+a*.05,.02+v*.2]}});rib([[x-r,y0,0],[x-r*.6+lean,y1,0]],.009);rib([[x+r,y0,0],[x+r*.6+lean,y1,0]],.007);
    const y=lerp(y0,y1,.80);quadGrid(8,1,(a,v)=>{const t=a*6.2832,q=.045+.02*v;return{p:[x+lean*.8+Math.cos(t)*q,y+v*.05,Math.sin(t)*q],uv:[.3+a*.1,.05+v*.1]}});rib(Array.from({length:13},(_,i)=>{const t=i/12*6.2832;return[x+lean*.8+Math.cos(t)*.066,y+.05,Math.sin(t)*.066]}),.008)};
  mast(.06,.05,1.78,.026);mast(.62,.12,1.32,.02,.04);mast(-.62,.3,1.22,.018,-.05);
  rib([[.8,.3,0],[1.42,.62,0]],.026);
  const sail=(x,y0,y1,w0,w1,ang,bul,ux,us,vy0,vys,ph)=>{const c=Math.cos(ang),s=Math.sin(ang);ys=y1;const f=(a,b)=>{const w=lerp(w0,w1,b),d=(a-.5)*w,B=bul*Math.max(0,Math.sin(Math.PI*a))**.8*Math.sin(Math.PI*(.12+.80*b))+.02,fl=Math.sin(Math.PI*a)*.6+.5*(1-b);const y=lerp(y0,y1,b)+(1-b)*.07*Math.sin(Math.PI*a);return{p:[x+d*c+B*s,y,d*s*-1+B*c*.55],uv:[ux+a*us,vy0+b*vys],f:fl*(1-b*.85)}};
    quadGrid(16,14,f);const e=(g,w)=>{const q=Array.from({length:17},(_,i)=>f(...g(i/16)));rib(q.map(r=>r.p),w,t=>q[Math.round(t*16)].f)};e(t=>[0,t],.013);e(t=>[1,t],.013);e(t=>[t,0],.017);
    ys=0;const l=f(-.05,1).p,r=f(1.05,1).p;rib([l,f(.5,1).p.map((v,i)=>i==1?v+.012:v),r],.024,0,.6);return f};
  const m=sail(.09,.52,1.42,1.02,.86,.62,.30,.502,.496,.004,.99),fo=sail(.66,.5,1.06,.62,.5,.62,.2,.004,.24,.01,.48);sail(.07,1.46,1.70,.5,.34,.62,.1,.004,.24,.01,.48);
  // mizana: latin yelken
  {const A=[-.98,.62,0],B=[-.36,1.42,.02],C=[-1.06,.66,.02],G=[-.52,.52,.10];const f=(a,b)=>{const t0=[lerp(A[0],B[0],a),lerp(A[1],B[1],a),0],bot=[lerp(-1.02,-.42,a),lerp(.60,.62,a),.05];const p=t0.map((v,i)=>lerp(bot[i],v,b));p[2]+=.12*Math.sin(Math.PI*b)*Math.sin(Math.PI*a);return{p,uv:[.004+a*.24,.01+b*.48],f:(1-b)*.7}};quadGrid(12,10,f);const e=(g,w)=>{const q=Array.from({length:13},(_,i)=>f(...g(i/12)));rib(q.map(r=>r.p),w,t=>q[Math.round(t*12)].f)};e(t=>[1,t],.012);e(t=>[t,0],.013);rib([[-1.06,.5,0],[-.30,1.5,0]],.022,0,.6)}
  // sancaklar
  const flg=(x,y,L,h)=>{const f=(a,b)=>({p:[x-a*L,y+(b-.5)*h*(1-.55*a)+.05*Math.sin(a*5)*a,.03*Math.sin(a*6)],uv:[.27+a*.22,.27+b*.21],f:a*1.6});quadGrid(12,3,f);for(const b of[0,1]){const q=Array.from({length:13},(_,i)=>f(i/12,b));rib(q.map(r=>r.p),.009,t=>t*1.6)}};flg(.05,1.80,.42,.14);flg(.65,1.34,.26,.09);flg(-.68,1.26,.22,.08);
  // halatlar
  const rope=(a,b,s=.0)=>rib(Array.from({length:7},(_,i)=>{const t=i/6;return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-s*Math.sin(Math.PI*t),lerp(a[2],b[2],t)]}),.0045);
  for(const s of[-1,1])for(let i=0;i<5;i++){rope([-.10+i*.075,.27,s*.265],[.06,1.44,0]);if(i<3){rope([.50+i*.07,.28,s*.2],[.66,1.1,0]);rope([-.72+i*.06,.42,s*.2],[-.66,1.05,0])}}
  for(const s of[-1,1])for(let k=1;k<8;k++){const t=k/9,q=i=>[lerp(-.10+i*.075,.06,t),lerp(.27,1.44,t),lerp(s*.265,0,t)];rib([q(0),q(2),q(4)],.0035)}
  rope([1.40,.61,0],[.66,1.28,0],.02);rope([1.1,.46,0],[.06,1.68,0],.04);rope([-.62,1.18,0],[.05,1.5,0],.05);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('aF',new T.Float32BufferAttribute(F,1));g.setAttribute('aS',new T.Float32BufferAttribute(Y,1));g.setIndex(I);g.computeVertexNormals();
  g.setAttribute('aR',new T.Float32BufferAttribute(new Float32Array(P.length/3*4),4));g.setAttribute('aW',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));
  const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(RP,3));r.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(RP.length),3));r.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(RP.length/3*2),2));r.setAttribute('aF',new T.Float32BufferAttribute(RF,1));r.setAttribute('aR',new T.Float32BufferAttribute(RT,4));r.setAttribute('aW',new T.Float32BufferAttribute(RW,2));r.setAttribute('aS',new T.Float32BufferAttribute(RY,1));r.setIndex(RI);return{g,r}}

// Balina: baş +x, sırt +y
export const whaleR=u=>.72*Math.pow(u+.02,.40)*Math.pow(1.02-u,1.05);
export const whaleTop=x=>{const u=(1-x)/2;return whaleR(u)-.10*u*u};
export function whaleGeo(){const P=[],U=[],I=[],nu=64,nv=26;for(const s of[-1,1]){const b=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=(i/nu)**1.25,f=j/nv*Math.PI,r=whaleR(u);P.push(1-2*u,r*Math.cos(f)*(1+.05*Math.sin(u*9))-.10*u*u,s*r*.86*Math.sin(f)**.9);U.push(.004+u*.99,1-j/nv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}
  const g=new T.BufferGeometry(),n=P.length/3;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));for(const[k,c]of[['aF',1],['aS',1],['aR',4],['aW',2]])g.setAttribute(k,new T.Float32BufferAttribute(new Float32Array(n*c),c));g.setIndex(I);g.computeVertexNormals();
  // sırt konturu
  const p=[],d=[],w=[],ix=[];const L=[];for(let i=0;i<=70;i++){const u=i/70,r=whaleR(u);L.push([1-2*u,r*(1+.05*Math.sin(u*9))-.10*u*u+.002,0])}L.forEach((q,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(70,i+1)];const t=[b[0]-a[0],b[1]-a[1],0],l=Math.hypot(...t);for(const s of[-1,1]){p.push(...q);d.push(t[0]/l,t[1]/l,0,i*.4);w.push(s,.0085)}if(i){const k=p.length/3-4;ix.push(k,k+1,k+2,k+1,k+3,k+2)}});
  const r=new T.BufferGeometry(),m=p.length/3;r.setAttribute('position',new T.Float32BufferAttribute(p,3));r.setAttribute('aR',new T.Float32BufferAttribute(d,4));r.setAttribute('aW',new T.Float32BufferAttribute(w,2));for(const[k,c]of[['aF',1],['aS',1],['normal',3],['uv',2]])r.setAttribute(k,new T.Float32BufferAttribute(new Float32Array(m*c),c));r.setIndex(ix);return{g,r}}
