// Blood drawn as particles. Each one carries a volume label. It passes a valve when the volume that has gone through that valve
// reaches its label, so the crowd moves with the modelled flows and stops when the valves shut.
import * as T from 'three';
import {BU,BEAT_V,ST} from './live.js';
import {at} from './phys.js';
const RR=.86;
const N=172;
export async function makeFlow(quality){
 const J=await(await fetch('./data/flow.json')).json(),P={};
 for(const k in J){const a=J[k],n=a.length/4;P[k]={n,p:a,L:0}}
 const pos=(k,w,o)=>{const q=P[k],x=Math.max(0,Math.min(.9999,w))*(q.n-1),i=x|0,f=x-i,a=q.p,j=i*4;for(let c=0;c<4;c++)o[c]=a[j+c]*(1-f)+a[j+4+c]*f;for(let c=0;c<3;c++)o[4+c]=a[j+4+c]-a[j+c];return o};
 const n=quality?2600:1300,NJ=quality?420:240,tot=n+NJ,xyz=new Float32Array(tot*3),prev=new Float32Array(tot*3),col=new Float32Array(tot*3),siz=new Float32Array(tot),spd=new Float32Array(tot),vel=new Float32Array(tot*3);
 const rnd=(s=>()=>(s=Math.imul(s^s>>>15,2246822519)^Math.imul(s^s>>>13,3266489917),((s^=s>>>16)>>>0)/4294967296))(7);
 const pt=[];for(let i=0;i<n;i++){const L=i%2,r=rnd(),v=rnd();pt.push({L,u:rnd(),inn:L?(['lspv','lipv','rspv','ripv'][v*4|0]):(v<.36?'svc':'ivc'),out:L?'ao':(r<.54?'rpa':'lpa'),a:rnd()*6.283,q:Math.sqrt(rnd()),w:rnd()*2-1})}
 const G=new T.BufferGeometry(),A=(k,a,s)=>{const b=new T.BufferAttribute(a,s);b.setUsage(T.DynamicDrawUsage);G.setAttribute(k,b);return b};const ap=A('position',xyz,3),ac=A('color',col,3),as=A('sz',siz,1),av=A('vel',vel,3);G.setAttribute('vd',new T.BufferAttribute(new Float32Array(tot*4),4));G.boundingSphere=new T.Sphere(new T.Vector3(15,1310,15),200);
 const u={...BU,uH:{value:800},uPn:{value:new T.Vector4(0,0,0,0)}};
 const mat=new T.ShaderMaterial({uniforms:u,transparent:false,vertexShader:BEAT_V+'attribute vec3 color;attribute float sz;uniform float uH;uniform vec4 uPn;varying vec3 vC;varying float vK;void main(){vC=color;vec3 q=beat(position);vK=1.;if(dot(uPn.xyz,uPn.xyz)>.5&&dot(uPn.xyz,q)+uPn.w<0.)vK=0.;vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=vK*sz*uH*projectionMatrix[1][1]/-m.z;if(sz<=0.||vK<.5)gl_Position=vec4(2.,2.,2.,1.);}',
  fragmentShader:'varying vec3 vC;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float z=sqrt(1.-r),l=.42+.58*max(0.,dot(vec3(p.x,-p.y,z),normalize(vec3(.35,.6,.75))));gl_FragColor=vec4(vC*l+pow(l,12.)*.22,1.);\n#include <colorspace_fragment>\n}'});
 const mesh=new T.Points(G,mat);mesh.frustumCulled=false;mesh.renderOrder=1;
 // the same particles as colour Doppler in the scan picture: red comes toward the probe, blue goes away
 const du={...BU,uPl:{value:new T.Vector4()},uO:{value:new T.Vector3()},uS:{value:4},uBd:{value:new T.Vector3()},uLn:{value:150}},dm=new T.ShaderMaterial({uniforms:du,transparent:true,depthTest:false,depthWrite:false,vertexShader:BEAT_V+'attribute vec3 vel;attribute float sz;uniform vec4 uPl;uniform vec3 uO;uniform float uS,uLn;uniform vec3 uBd;varying float vV,vA;void main(){vec3 q=beat(position);float d=abs(dot(uPl.xyz,q)+uPl.w);vec3 b=normalize(q-uO);vV=-dot(vel,b);vA=(1.-smoothstep(3.,6.5,d))*smoothstep(12.,45.,length(vel));if(dot(b,uBd)<cos(.73)||distance(q,uO)>uLn)vA=0.;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);gl_PointSize=uS;if(sz<=0.||vA<.02)gl_Position=vec4(2.,2.,2.,1.);}',
  fragmentShader:'varying float vV,vA;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float s=clamp(abs(vV)/260.,0.,1.);vec3 c=vV>0.?mix(vec3(.45,.02,.0),vec3(1.,.75,.1),s):mix(vec3(.02,.06,.5),vec3(.25,.85,1.),s);if(abs(vV)>420.)c=fract(gl_PointCoord.x*3.+vV)>.5?vec3(.3,1.,.4):vec3(1.,.9,.2);gl_FragColor=vec4(c,vA*(1.-r)*.75);\n#include <colorspace_fragment>\n}'}),dop=new T.Points(G,dm),ds=new T.Scene();dop.frustumCulled=false;ds.add(dop);
 let C=null,src=null;const cum=()=>{const s=ST.sol;if(src==s)return;src=s;const mk=(q)=>{const a=new Float32Array(N+1);for(let i=0;i<N;i++)a[i+1]=a[i]+Math.max(0,q[i])*RR/N;return{a,s:a[N]||1}};C={av0:mk(s.Qtv),sl0:mk(s.Qpv),v0:mk(s.Qvv),av1:mk(s.Qmv),sl1:mk(s.Qav),v1:mk(s.Qpvv)};const f0=C.sl0.s,f1=C.sl1.s;C.sv=[f0,f1];C.mr=mk(s.Qmv.map(x=>-x));C.ar=mk(s.Qav.map(x=>-x))};
 const K=(c,b,t,sv)=>{const x=t/RR*N,i=Math.min(N-1,x|0);return (b+(c.a[i]+(c.a[i+1]-c.a[i])*(x-i))/c.s)*sv};
 const o=[0,0,0,0,0,0,0],RED=[.86,.08,.06],BLU=[.12,.22,.62];let lastT=-1;
 const side=(d,a,q,R)=>{// scatter across the lumen
  const l=Math.hypot(d[4],d[5],d[6])||1,tx=d[4]/l,ty=d[5]/l,tz=d[6]/l;let ax=ty*.93-tz*.2,ay=tz*.3-tx*.93,az=tx*.2-ty*.3;const m=Math.hypot(ax,ay,az)||1;ax/=m;ay/=m;az/=m;const bx=ty*az-tz*ay,by=tz*ax-tx*az,bz=tx*ay-ty*ax,c=Math.cos(a)*q*R,s=Math.sin(a)*q*R;d[0]+=ax*c+bx*s;d[1]+=ay*c+by*s;d[2]+=az*c+bz*s};
 return{mesh,update(b,t,dt){cum();if(!C)return;const T_=b*RR+t,ST_=ST.id;
  const F=[[K(C.v0,b,t,C.sv[0]),K(C.av0,b,t,C.sv[0]),K(C.sl0,b,t,C.sv[0])],[K(C.v1,b,t,C.sv[1]),K(C.av1,b,t,C.sv[1]),K(C.sl1,b,t,C.sv[1])]];const jump=lastT<0||Math.abs(T_-lastT)>.2||T_<=lastT;const idt=jump?0:1/(T_-lastT);lastT=T_;
  for(let i=0;i<n;i++){const p=pt[i],f=F[p.L],sv=C.sv[p.L],Vres=p.L?ST.sol.num.esv*.75+20:ST.sol.num.resv*.75+20,down=p.L?165:95,up=120,span=up+sv+Vres+down;
   // label measured from the valve count, wrapped so that the crowd never runs out
   let lab=f[1]+up-((f[1]+up-p.u*span)%span+span)%span;const c1=f[1]-lab;let key,w,spread=.72;
   if(c1<0){const r1=-c1,far=lab-f[0],k=Math.max(0,Math.min(1,1-r1/75)),r=Math.max(0,r1*k+Math.max(0,far)*(1-k));w=1-Math.min(1,r/up);w=Math.pow(w,.85);key=p.inn}
   else{const r=lab+Vres-f[2];if(r>0){w=c1/(c1+r);w=w<.5?.5*Math.pow(w*2,.8):w;key=p.L?'lv':'rv'}else{const e=-r;w=Math.min(1,e/down);key=p.out}}
   pos(key,w,o);side(o,p.a+p.w*T_*1.4,p.q*spread,o[3]);const j=i*3;let dx=(o[0]-prev[j])*idt,dy=(o[1]-prev[j+1])*idt,dz=(o[2]-prev[j+2])*idt,s=Math.hypot(dx,dy,dz);if(s>2500){dx=dy=dz=s=0}
   vel[j]=vel[j]*.5+dx*.5;vel[j+1]=vel[j+1]*.5+dy*.5;vel[j+2]=vel[j+2]*.5+dz*.5;prev[j]=xyz[j]=o[0];prev[j+1]=xyz[j+1]=o[1];prev[j+2]=xyz[j+2]=o[2];
   const fade=w<.03&&key==p.inn?w/.03:key==p.out&&w>.94?(1-w)/.06:1;siz[i]=1.55*Math.max(0,fade);const B=p.L?RED:BLU,h=Math.min(1,s/900)*.55;for(let c=0;c<3;c++)col[j+c]=B[c]+(1-B[c])*h*(c==2?.35:.7)}
  // leaks: a separate spray through the closed valve
  const qmr=Math.max(0,-at(ST.sol.Qmv,t)),qar=Math.max(0,-at(ST.sol.Qav,t)),J0=JET[ST_]||JET.mrc,J_=(ST_=='vsd'||ST_=='vsr')&&at(ST.sol.Qvs,t)<0?[J0[2],J0[1],J0[0]]:J0,q=ST_=='ar'?qar:qmr,hole=JET[ST_]&&(ST_=='vsd'||ST_=='vsr'),qv=hole?at(ST.sol.Qvs,t):0,amt=hole?Math.min(1,Math.abs(qv)/230):Math.min(1,q/(ST_=='hocm'||ST_=='dcm'?90:170));
  for(let k=0;k<NJ;k++){const i=n+k,j=i*3,g=(k*.6180339)%1,ph=(T_*3.1+g)%1,on=amt>.04&&(k/NJ)<amt*1.2+.1;if(!on){siz[i]=0;continue}const a=k*2.4,sp=(1.2+ph*11)*Math.sqrt((k*.754877)%1);for(let c=0;c<3;c++)o[c]=J_[0][c]*(1-ph)*(1-ph)+2*J_[1][c]*ph*(1-ph)+J_[2][c]*ph*ph;o[4]=J_[2][0]-J_[0][0];o[5]=J_[2][1]-J_[0][1];o[6]=J_[2][2]-J_[0][2];side(o,a+ph*2.,1,sp);const l=Math.hypot(o[4],o[5],o[6]);xyz[j]=o[0];xyz[j+1]=o[1];xyz[j+2]=o[2];for(let c=0;c<3;c++){prev[j+c]=o[c];vel[j+c]=o[4+c]/l*520*(1-ph*.6)}siz[i]=1.25*(1-ph*.35);const m=k%3;col[j]=m==0?1:m==1?.95:.25;col[j+1]=m==0?.82:m==1?.35:.85;col[j+2]=m==0?.1:m==1?.05:.45}
  for(const b_ of[ap,ac,as,av])b_.needsUpdate=true},
  clip(pl){const v=u.uPn.value;pl?v.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant):v.set(0,0,0,0)},height(h){u.uH.value=h*.5},
  doppler(R,cam,pl,o,px,bd,ln){du.uBd.value.copy(bd);du.uLn.value=ln;du.uPl.value.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);du.uO.value.copy(o);du.uS.value=px;R.render(ds,cam)},
  dispose(){G.dispose();mat.dispose();dm.dispose()}}}
// leak paths: from, bend, to
const JET={mr:[[25,1295,-4],[21,1309,-6],[8,1327,2]],mrc:[[25,1299,-1],[22,1306,-12],[24,1318,-20]],vsd:[[23,1306,20],[13,1310,27],[-2,1306,40]],vsr:[[50,1286,38],[40,1284,48],[23,1290,57]],ar:[[22,1316,20],[27,1305,20],[33,1299,14]]};
