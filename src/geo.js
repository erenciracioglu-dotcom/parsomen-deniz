// Harita geometrisi: kıyılar, yırtık deri kenarı, işaretli uzaklık alanı
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const DX=38,DZ=51; // sdf alanı yarı boyları; deri: 64 x 90
function spline(P,step,closed=true){const o=[],n=P.length;for(let i=0;i<(closed?n:n-1);i++){const g=j=>closed?P[(j+n)%n]:P[Math.max(0,Math.min(n-1,j))];
  const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);const L=Math.hypot(c[0]-b[0],c[1]-b[1]);const m=Math.max(1,Math.ceil(L/step));
  for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3))) }}return o}
const area=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
// Portolan kıyısı: art arda küçük koylar, denize bakan sivri burunlar
function portolan(P,R,mn,mx,dep){if(area(P)<0)P.reverse();const o=[];let i=0;const n=P.length;
  while(i<n){const L=mn+R()*(mx-mn);let j=i,l=0;while(l<L&&j<n){const a=P[j%n],b=P[(j+1)%n];l+=Math.hypot(b[0]-a[0],b[1]-a[1]);j++}
    const a=P[i],b=P[j%n],dx=b[0]-a[0],dz=b[1]-a[1],D=Math.hypot(dx,dz)||1;const d=dep*D*(.35+R()*1.0)*(R()<.13?-1.1:1),sk=.7+R()*.6;const m=9;
    for(let k=0;k<m;k++){const t=k/m,base=P[Math.min(n-1,i+Math.round(t*(j-i)))%n];const h=Math.pow(Math.sin(Math.PI*Math.pow(t,sk)),.8)*d;o.push([base[0]-dz/D*h+(R()-.5)*.025*D,base[1]+dx/D*h+(R()-.5)*.025*D])}
    i=j}return o}
const blob=(x,z,a,b,rot,R,w=.25)=>{const o=[],n=9;for(let i=0;i<n;i++){const t=i/n*6.283,r=1+(R()-.5)*w*2;const X=Math.cos(t)*a*r,Z=Math.sin(t)*b*r;o.push([x+X*Math.cos(rot)-Z*Math.sin(rot),z+X*Math.sin(rot)+Z*Math.cos(rot)])}return o};
export function build(){const R=rng(1513);const lands=[];
  const cont=(P,c)=>lands.push({P:portolan(spline(P,.12),R,.5,1.7,.2),c,big:1});
  cont([[14,-48],[14.6,-44],[17,-42],[20.5,-41],[23,-38.5],[23.6,-36],[21,-35.6],[17.6,-35.4],[16.6,-33],[17.4,-29.5],[16.7,-26.4],[19.4,-25.8],[21.8,-25.2],[24.4,-23.6],[27,-24.5],[31,-26],[40,-27],[40,-48]],'iber');
  cont([[40,-23],[30,-22.6],[25.2,-22.2],[22.4,-19.6],[20.4,-15.6],[18.4,-12.2],[15.4,-9],[13.2,-5],[11.8,-.6],[10,3.4],[9,6.4],[10.6,9.4],[12.8,12.2],[15.6,15.2],[19,17.6],[23.4,18.6],[28,18.2],[40,18.6]],'afr');
  cont([[-40,2],[-29,1.6],[-26,4.4],[-22,4],[-18.6,6.6],[-14.6,7.6],[-10.4,10.6],[-5.4,12.8],[-1.2,15.8],[1.6,19.6],[.8,23.8],[-1.8,27],[-3.8,30.6],[-5.8,33.6],[-5,36.6],[-1,38.2],[4,38.6],[9,40.2],[15,39.8],[20,42],[23,48],[-40,55]],'amer');
  cont([[-40,-27],[-29.6,-25],[-27,-21],[-28.4,-16.4],[-26.4,-12.4],[-27.8,-7.6],[-30,-4.6],[-40,-3]],'ant');
  const isl=(x,z,a,b,r,c,w)=>lands.push({P:portolan(spline(blob(x,z,a,b,r,R,w),.07),R,.22,.75,.2),c});
  isl(-17.4,-12.4,2.5,5.6,.08,'grn',.2);              // Hispanyola: dikine
  isl(-12.2,-4.6,1.25,.75,.2,'red');isl(-11.7,-10.9,.85,.62,.6,'och');isl(-13.2,-15.6,.6,.8,0,'blu');
  [[-10.4,-1.6],[-10.9,.6],[-12,2.4],[-13.6,3.9],[-20.8,-3.4],[-22.4,-8.6],[-21.8,-17.4],[-14.8,-20.6],[-17.6,-22.6],[-21,-23.2]].forEach((q,i)=>isl(q[0],q[1],.42+R()*.3,.36+R()*.3,R()*3,['red','och','grn','blu'][i%4]));
  isl(-17.6,2.2,1,.8,0,'red');
  [[2.4,-29],[3.9,-28],[5.2,-27.6],[1,-30.4],[-.8,-31]].forEach((q,i)=>isl(q[0],q[1],.55,.36,R()*3,['grn','red','och'][i%3])); // Asorlar
  isl(9.6,-18.4,.8,.45,.5,'grn');isl(10.9,-17.4,.3,.25,0,'red'); // Madeira
  [[15,-13.6],[13.7,-13],[12.6,-12],[11.4,-12.4],[10.7,-11.2]].forEach((q,i)=>isl(q[0],q[1],.45,.4,R()*3,['red','och','grn'][i%3])); // Kanarya
  [[3.4,3],[4.6,4.2],[3,5.2],[1.8,4],[4.3,6]].forEach((q,i)=>isl(q[0],q[1],.42,.36,R()*3,['och','red','grn'][i%3])); // Yeşil Burun
  isl(12,-39.4,1.5,1,.3,'och');
  // deri: batı/kuzey/güney kesik, doğu yırtık
  const S=[];const jag=(f)=>{let s=0;for(let o=0;o<5;o++)s+=Math.sin(f*(1.3*2**o)+o*7.1)*.5**o;return s};
  for(let x=-31.6;x<27;x+=.25)S.push([x,-44.6+jag(x*.21)*.16]);
  let e=[];for(let z=-44.6;z<44.4;z+=.13){const f=z*.23;let x=28.6+jag(f)*1.5+Math.max(0,Math.sin(z*.41+1))**6*-3.2+Math.max(0,Math.sin(z*.173-1.3))**10*-4+(R()-.5)*.34;x+=z>30?-(z-30)*.25:0;e.push([x,z+(R()-.5)*.12])}S.push(...e);
  for(let x=e[e.length-1][0];x>-31.6;x-=.25)S.push([x,44.5+jag(x*.19+4)*.2]);
  for(let z=44.4;z>-44.5;z-=.25)S.push([-31.7+jag(z*.17+2)*.17,z]);
  const holes=[blob(24.6,31.5,.34,.2,.4,R,.4),blob(21.8,-6.8,.16,.24,.1,R,.4),blob(-28.6,41,.4,.26,.8,R,.4)].map(b=>spline(b,.06));
  return{lands,sheet:[S,...holes]}}
export function sdf(polys,NX,NZ){const seg=[];for(const P of polys)for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];seg.push(a[0],a[1],b[0],b[1])}
  const S=new Float64Array(seg),ns=S.length/4,cx=2*DX/NX,cz=2*DZ/NZ,D=new Float32Array(NX*NZ).fill(1e9),I=new Int32Array(NX*NZ).fill(-1);
  const d2=(s,x,z)=>{s*=4;const ax=S[s],az=S[s+1],bx=S[s+2]-ax,bz=S[s+3]-az,px=x-ax,pz=z-az;let t=(px*bx+pz*bz)/(bx*bx+bz*bz+1e-12);t=t<0?0:t>1?1:t;const ex=px-bx*t,ez=pz-bz*t;return ex*ex+ez*ez};
  const tr=(i,j,s)=>{if(i<0||j<0||i>=NX||j>=NZ||s<0)return;const q=j*NX+i;if(I[q]===s)return;const d=d2(s,(i+.5)*cx-DX,(j+.5)*cz-DZ);if(d<D[q]){D[q]=d;I[q]=s}};
  for(let s=0;s<ns;s++){const ax=S[s*4],az=S[s*4+1],bx=S[s*4+2],bz=S[s*4+3],m=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/cx));for(let k=0;k<=m;k++){const i=Math.floor((ax+(bx-ax)*k/m+DX)/cx),j=Math.floor((az+(bz-az)*k/m+DZ)/cz);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)tr(i+u,j+v,s)}}
  for(let r=0;r<2;r++){for(let j=0;j<NZ;j++){for(let i=0;i<NX;i++){const q=j*NX+i;if(i)tr(i,j,I[q-1]);if(j){tr(i,j,I[q-NX]);if(i)tr(i,j,I[q-NX-1]);if(i<NX-1)tr(i,j,I[q-NX+1])}}for(let i=NX-2;i>=0;i--)tr(i,j,I[j*NX+i+1])}
    for(let j=NZ-1;j>=0;j--){for(let i=NX-1;i>=0;i--){const q=j*NX+i;if(i<NX-1)tr(i,j,I[q+1]);if(j<NZ-1){tr(i,j,I[q+NX]);if(i)tr(i,j,I[q+NX-1]);if(i<NX-1)tr(i,j,I[q+NX+1])}}for(let i=1;i<NX;i++)tr(i,j,I[j*NX+i-1])}}
  for(let j=0;j<NZ;j++){const z=(j+.5)*cz-DZ,X=[];for(let s=0;s<ns;s++){const a=S[s*4+1],b=S[s*4+3];if((a<=z)!==(b<=z))X.push(S[s*4]+(z-a)/(b-a)*(S[s*4+2]-S[s*4]))}X.sort((a,b)=>a-b);let c=0;
    for(let i=0;i<NX;i++){const x=(i+.5)*cx-DX;while(c<X.length&&X[c]<x)c++;const q=j*NX+i;D[q]=Math.sqrt(D[q])*(c&1?1:-1)}}
  return D}
// CPU+GPU ortak gürültü (512², 4 kanal)
export function noise(N=512){const o=new Float32Array(N*N*4),cells=[6,8,12,40];for(let c=0;c<4;c++){let amp=.5;for(let k=0;k<4;k++){const C=cells[c]*2**k,R=rng(77+c*13+k*131),G=new Float32Array(C*C*2);for(let i=0;i<C*C;i++){const a=R()*6.2832;G[i*2]=Math.cos(a);G[i*2+1]=Math.sin(a)}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*C,y=(j+.5)/N*C,X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
    const g=(a,b)=>{const q=((Y+b)%C*C+(X+a)%C)*2;return G[q]*(fx-a)+G[q+1]*(fy-b)};const n=(g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v;o[(j*N+i)*4+c]+=n*amp*1.5}amp*=.48}}
  for(let i=0;i<o.length;i++)o[i]=Math.min(1,Math.max(0,o[i]+.5));return{N,d:o}}
export function samp(T,u,v,c){const N=T.N;u=u*N-.5;v=v*N-.5;const i=Math.floor(u),j=Math.floor(v),fx=u-i,fy=v-j,g=(a,b)=>T.d[(((b%N)+N)%N*N+((a%N)+N)%N)*4+c];return(g(i,j)*(1-fx)+g(i+1,j)*fx)*(1-fy)+(g(i,j+1)*(1-fx)+g(i+1,j+1)*fx)*fy}
