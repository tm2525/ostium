// Beating heart, activation wave, and simulated echo and CT planes.
import * as T from 'three';
import {STATES,bumps,INFARCT} from './states.js';
import {solve,at} from './phys.js';

// ---------- motion shared by every material: two displacement fields (systole, atrial contraction) and the valve leaflets
const dummy=()=>{const t=new T.Data3DTexture(new Uint16Array(4),1,1,1);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.needsUpdate=true;return t};
export const BU={tBd:{value:dummy()},tBa:{value:dummy()},uFo:{value:new T.Vector3()},uFn:{value:new T.Vector3(1,1,1)},uFg:{value:1},uBt:{value:new T.Vector4(0,0,0,0)},uLf:{value:new T.Vector4(0,0,0,0)},uEt:{value:new T.Vector2(-999,-999)},uSt:{value:0},uMi:{value:new T.Vector4(0,0,0,0)},uMk:{value:new T.Vector4(0,0,0,0)},uBc:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,1))},uBv:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,0))}};
export const BEAT_V=`uniform highp sampler3D tBd,tBa;uniform vec3 uFo,uFn;uniform float uFg;uniform vec4 uBt,uLf,uMi,uMk;uniform float uSt;uniform vec4 uBc[3],uBv[3];attribute vec4 vd;
vec3 beat(vec3 p){if(uBt.x<.5||vd.w>4.5)return p;p+=vd.xyz*(vd.w<.5?0.:vd.w<1.5?uLf.x:vd.w<2.5?uLf.y:vd.w<3.5?uLf.z:uLf.w);vec3 c=((p-uFo)/uFg+.5)/uFn;if(any(lessThan(c,vec3(0.)))||any(greaterThan(c,vec3(1.))))return p;vec3 D=textureLod(tBd,c,0.).xyz*uBt.y,q=p;if(uSt>.5){if(uMi.w>.5){vec3 e=p-uMi.xyz;float g=exp(-dot(e,e)*dot(e,e)/pow(uMi.w,4.));D=mix(D,D*uMk.w,g)+uMk.xyz*g*max(uBt.y,0.);}for(int i=0;i<3;i++){float k=uBv[i].w;if(k<-.5)continue;bool mi=vd.w>1.2&&vd.w<1.5;if((k>.5&&k<1.5&&!mi)||(k>2.5&&mi))continue;vec3 e=p-uBc[i].xyz;float g;if(k>2.5){vec3 n=normalize(uBv[i].xyz);float h=dot(e,n);g=exp(-(dot(e,e)-h*h)/(uBc[i].w*uBc[i].w))*smoothstep(-10.,-1.,h)*exp(-pow(max(h,0.)/7.,2.));}else g=exp(-dot(e,e)/(uBc[i].w*uBc[i].w));q+=uBv[i].xyz*g;}}return q+D+textureLod(tBa,c,0.).xyz*uBt.z;}`;
export function patchBeat(m,key){const old=m.onBeforeCompile,k0=m.customProgramCacheKey?.();m.onBeforeCompile=(s,r)=>{old?.call(m,s,r);Object.assign(s.uniforms,BU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+BEAT_V).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=beat(transformed);')};m.customProgramCacheKey=()=>'beat'+(key||'')+(k0||'');return m}
// A depth material whose clones keep the patch (three clones it for clipped shadows)
export function beatDepth(){const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});patchBeat(m,'d');m.clone=function(){const c=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});patchBeat(c,'d');c.clone=m.clone;return c};return m}

let F=null;// field on the CPU, for labels and picking
export async function loadField(){const j=await(await fetch('./data/beat.json')).json(),b=Uint8Array.from(atob(j.d),c=>c.charCodeAt(0)),s=new Int8Array(b.buffer),[nx,ny,nz]=j.n,n=nx*ny*nz,h=T.DataUtils.toHalfFloat,D=new Uint16Array(n*4),A=new Uint16Array(n*4);
 // file order is x slowest, texture order is x fastest
 for(let x=0,k=0;x<nx;x++)for(let y=0;y<ny;y++)for(let z=0;z<nz;z++,k+=8){const o=(z*ny*nx+y*nx+x)*4;for(let i=0;i<3;i++){D[o+i]=h(s[k+i]/127*j.ks);A[o+i]=h(s[k+3+i]/127*j.ka)}D[o+3]=h(s[k+6]);A[o+3]=h(s[k+7])}
 const tx=d=>{const t=new T.Data3DTexture(d,nx,ny,nz);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.ClampToEdgeWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t};
 BU.tBd.value=tx(D);BU.tBa.value=tx(A);BU.uFo.value.set(...j.lo);BU.uFn.value.set(nx,ny,nz);BU.uFg.value=j.g;F={...j,s,nx,ny,nz};return F}
export function moved(p,out=p){if(!F||BU.uBt.value.x<.5)return out.copy(p);const c=[0,1,2].map(i=>(p.getComponent(i)-F.lo[i])/F.g),i=c.map(Math.round),N=F.n;if(i.some((v,k)=>v<0||v>=N[k]))return out.copy(p);const k=(i[0]*F.ny*F.nz+i[1]*F.nz+i[2])*8,V=BU.uBt.value.y,A=BU.uBt.value.z;return out.set(...[0,1,2].map(q=>p.getComponent(q)+F.s[k+q]/127*F.ks*V+F.s[k+3+q]/127*F.ka*A))}

// ---------- valve leaflets: how far each point travels between the scanned position and fully closed (atrioventricular) or fully open (arterial)
export function leaflets(parts,by){
 const V=p=>p.m.geometry.attributes.position.array,leafs=id=>{const n=by[id];return n?[n,...n.kids.flatMap(k=>leafs(k.id))]:[]},ps=ids=>{const s=new Set(ids.flatMap(leafs));return parts.filter(p=>s.has(p.n)&&p.n.col=='valve')};
 const set=(p,f,w)=>{const v=V(p),n=v.length/3,o=new Float32Array(n*4),a=new T.Vector3(),d=new T.Vector3();for(let i=0;i<n;i++){a.set(v[i*3],v[i*3+1],v[i*3+2]);d.set(0,0,0);f(a,d);o[i*4]=d.x;o[i*4+1]=d.y;o[i*4+2]=d.z;o[i*4+3]=w}p.m.geometry.setAttribute('vd',new T.BufferAttribute(o,4))};
 const ringOf=id=>{const q=parts.filter(p=>p.n.id==id),pts=[];q.forEach(p=>{const v=V(p);for(let i=0;i<v.length;i+=9)pts.push(new T.Vector3(v[i],v[i+1],v[i+2]))});return pts},mean=P=>P.reduce((a,b)=>a.add(b),new T.Vector3()).divideScalar(P.length);
 const plane=P=>{const c=mean(P);let xx=0,xy=0,xz=0,yy=0,yz=0,zz=0;for(const p of P){const x=p.x-c.x,y=p.y-c.y,z=p.z-c.z;xx+=x*x;xy+=x*y;xz+=x*z;yy+=y*y;yz+=y*z;zz+=z*z}const dx=yy*zz-yz*yz,dy=xx*zz-xz*xz,dz=xx*yy-xy*xy,n=dx>=dy&&dx>=dz?new T.Vector3(dx,xz*yz-xy*zz,xy*yz-xz*yy):dy>=dz?new T.Vector3(xz*yz-xy*zz,dy,xy*xz-yz*xx):new T.Vector3(xy*yz-xz*yy,xy*xz-yz*xx,dz);return{c,n:n.normalize()}};
 // atrioventricular valves: free edges travel toward the point midway to the opposite edge
 const av=(ids,ann,w)=>{const L=ps(ids),R=ringOf(ann);if(!L.length||!R.length)return[];const{c,n}=plane(R),rad=mean(R.map(p=>new T.Vector3(p.distanceTo(c),0,0))).x,down=L.reduce((s,p)=>s+p.c.clone().sub(c).dot(n),0)<0?-1:1;n.multiplyScalar(down);// n points into the ventricle
  // free edges, with the leaflet that each belongs to (thin sheets have two faces, so sample both)
  const near=a=>{let m=1e9;for(let i=0;i<R.length;i+=2){const q=(a.x-R[i].x)**2+(a.y-R[i].y)**2+(a.z-R[i].z)**2;if(q<m)m=q}return Math.sqrt(m)};
  const E=[];for(const p of L){const v=V(p),q=[];for(let i=0;i<v.length;i+=9){const a=new T.Vector3(v[i],v[i+1],v[i+2]);q.push([near(a),a])}q.sort((x,y)=>y[0]-x[0]);const z=q.slice(0,Math.max(12,q.length*.22|0)),st=Math.max(1,z.length/36);for(let i=0;i<z.length;i+=st)E.push([p.n.id,z[i|0][1]])}
  for(const p of L)set(p,(a,d)=>{let m=1e9;for(let i=0;i<R.length;i+=2){const q=(a.x-R[i].x)**2+(a.y-R[i].y)**2+(a.z-R[i].z)**2;if(q<m)m=q}const f=Math.min(1,Math.sqrt(m)/(rad*.62));const b=new T.Vector3();let W=0;for(const[id,q]of E)if(id!=p.n.id){const e=Math.exp(-a.distanceTo(q)/3.5);b.addScaledVector(q,e);W+=e}if(!W)return;const r=b.divideScalar(W).sub(a);r.addScaledVector(n,-r.dot(n)*.7);d.copy(r).multiplyScalar(.52*Math.pow(f,1.25)).addScaledVector(n,-1.5*f)},w);return L};
 // arterial valves: free edges swing out toward the sinus wall
 const sl=(ids,w)=>{const L=ps(ids);if(L.length<3)return;const cs=L.map(p=>p.c.clone()),c=mean(cs.map(q=>q.clone())),n=cs[1].clone().sub(cs[0]).cross(cs[2].clone().sub(cs[0])).normalize();let R=0,lo=1e9,hi=-1e9;for(const p of L){const v=V(p),a=new T.Vector3();for(let i=0;i<v.length;i+=6){a.set(v[i],v[i+1],v[i+2]).sub(c);const h=a.dot(n);lo=Math.min(lo,h);hi=Math.max(hi,h);R=Math.max(R,a.addScaledVector(n,-h).length())}}
  // the free edges meet on the arterial side: find which end is nearer the axis
  let s=0;for(const p of L){const v=V(p),a=new T.Vector3();for(let i=0;i<v.length;i+=6){a.set(v[i],v[i+1],v[i+2]).sub(c);const h=a.dot(n),r=a.addScaledVector(n,-h).length();if(r<R*.25)s+=h}}if(s<0)n.negate();
  for(const p of L)set(p,(a,d)=>{const r=a.clone().sub(c),h=r.dot(n);r.addScaledVector(n,-h);const q=r.length()/R,k=Math.pow(Math.max(0,1-q/.92),.7);const e=p.c.clone().sub(c);e.addScaledVector(n,-e.dot(n)).normalize();d.copy(e).multiplyScalar(R*.80*k).addScaledVector(n,R*.22*k)},w)};
 const M=av(['mv'],'annm',1.3),Tr=av(['tv'],'annt',2);sl(['rcc','lcc','ncc'],3);sl(['pvla','pvra','pvp'],4);
 // chordae follow the edge that they hold
 for(const [id,L,w] of [['chm',M,1.3],['cht',Tr,2]])for(const p of parts.filter(p=>p.n.id==id)){const pts=[];for(const l of L){const v=V(l),o=l.m.geometry.attributes.vd.array;for(let i=0;i<v.length/3;i+=5)pts.push([v[i*3],v[i*3+1],v[i*3+2],o[i*4],o[i*4+1],o[i*4+2]])}set(p,(a,d)=>{let m=1e9,b;for(const q of pts){const e=(a.x-q[0])**2+(a.y-q[1])**2+(a.z-q[2])**2;if(e<m){m=e;b=q}}if(b)d.set(b[3],b[4],b[5]).multiplyScalar(Math.exp(-m/70))},w)}}

// ---------- one beat. Seconds from the start of ventricular contraction (close to the R wave). Intervals are drawn from published normal ranges.
export const RR=.86,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export const PHASES=[[0,.05,'Isovolumic contraction','All four valves shut. Pressure rises, volume does not.'],[.05,.345,'Ejection','Aortic and pulmonary valves open. The base is pulled toward an almost still apex as the ventricle twists.'],[.345,.43,'Isovolumic relaxation','All four valves shut again. The ventricle untwists before the mitral valve opens.'],[.43,.58,'Rapid filling','Mitral and tricuspid valves wide open. Most of the filling happens here.'],[.58,RR-.15,'Diastasis','Little flow. The mitral leaflets float half shut. Shortens first as the rate rises.'],[RR-.15,RR,'Atrial contraction','The atria empty, the base rises a few millimetres, and the mitral leaflets open again.']];
export function setPhase(t){t=((t%RR)+RR)%RR;const V=ss(.03,.33,t)*.97+.03*ss(.3,.36,t)-ss(.37,.55,t)*.82-ss(.52,.72,t)*.18,A=ss(RR-.15,RR-.02,t)+(t<.2?1-ss(0,.10,t):0),L=BU.uLf.value;
 L.x=L.y=t<.43?1-ss(.425,.43,t):0;const mo=ss(.42,.47,t)*(1-.72*ss(.55,.66,t))+.5*ss(RR-.15,RR-.09,t),cl=t<.42?1:ss(RR-.045,RR+.0,t);L.x=cl*1-(1-cl)*mo*1.6;if(t<.42)L.x=1;L.y=L.x;
 L.z=ss(.048,.085,t)*(1-.18*ss(.15,.3,t))*(1-ss(.315,.345,t));L.w=L.z;BU.uBt.value.y=V;BU.uBt.value.z=A;
 const v0=t>RR-.05?(t-(RR-.05))*1000:t*1000+50,a0=t>.4?(t-(RR-.21))*1000:999;BU.uEt.value.set(v0,a0);applyState(t);return t}
// the condition on show: its pressures and volumes come from the model in phys.js, and the volume of the left ventricle drives the walls
export const ST={id:'normal',sol:null,adj:{fill:1,load:1,squeeze:1}};
export function setState(id,adj,k){const Z=STATES[id];if(Z.sub)ST.k=k??(ST.id==id&&ST.k!=null?ST.k:Z.k0);else ST.k=null;ST.sub=Z.sub?.[ST.k]||null;ST.id=id;if(adj)ST.adj=adj;const o={...(ST.sub?ST.sub.o:Z.o)},d=ST.adj;const B={vol:850,Rs:.96,El:2.7,Er:.62};o.vol=(o.vol??B.vol)*d.fill;o.Rs=(o.Rs??B.Rs)*d.load;o.El=(o.El??B.El)*d.squeeze;o.Er=(o.Er??B.Er)*(.5+.5*d.squeeze);ST.o=o;ST.sol=solve(o);const same=id=='normal'&&d.fill==1&&d.load==1&&d.squeeze==1;ST.plain=same;const u=BU;u.uSt.value=id=='normal'?0:1;u.uMi.value.set(0,0,0,0);if(id=='mi'){u.uMi.value.set(...INFARCT.c,INFARCT.r);u.uMk.value.set(-.15*INFARCT.out,.75*INFARCT.out,.6*INFARCT.out,INFARCT.keep)}else if(Z.inf){u.uMi.value.set(...Z.inf);u.uMk.value.set(0,0,0,INFARCT.keep)}return ST.sol}
function applyState(t){if(!ST.sol||ST.plain)return;const S=ST.sol,L=BU.uLf.value,A=BU.uBt.value.z,x=at(S.Vlv,t)-15*A*.8;let v=x<110?(110-x)/56:-(x-110)/86;if(ST.id=='mi')v*=1.15;BU.uBt.value.y=Math.max(-1.45,Math.min(1.22,v));
 const Q=ST.sub;if(ST.id=='as'&&!Q?.fix)L.z*=Q?.lz??.3;if(ST.id=='ms'&&!(t<.05||t>.345&&t<.43)&&t>.43)L.x=1-(1-L.x)*.38;
 if(ST.id=='ar'&&!Q?.fix&&(t<.045||t>.345))L.z=Q?.lz??.17;
 const b=Q?.fix?[]:bumps(ST.id=='fwr'?'tamp':ST.id,t);for(let i=0;i<3;i++){const q=b[i];if(!q){BU.uBv.value[i].w=-1;continue}BU.uBc.value[i].set(...q[0],q[1]);BU.uBv.value[i].set(...q[2],q[3])}}
export const fluid=()=>ST.id=='tamp'||ST.id=='fwr'&&!ST.sub?.fix;
export const phaseAt=t=>PHASES.find(p=>t>=p[0]&&t<p[1])||PHASES[0];
// surface ECG, drawn from Gaussians
const G=(t,m,s,a)=>a*Math.exp(-(((t-m)/s)**2));
export const ecg=t=>{let y=0;for(const k of[-RR,0,RR]){const x=t+k;y+=G(x,RR-.155,.024,.13)+G(x,RR-.036,.007,-.11)+G(x,RR-.014,.0105,1)+G(x,RR+.010,.0085,-.24)+G(x,.235,.045,.26)}return y};
// which piece of the conduction system is firing (id -> time window in seconds)
export const FIRE=[['san',RR-.225,RR-.18],['bach',RR-.18,RR-.12],['avn',RR-.17,RR-.097],['his',RR-.097,RR-.08],['lbb',RR-.082,RR-.055],['rbb',RR-.082,RR-.05]];

// ---------- simulated slice: an orthographic picture of the plane, coloured by what the tissue does to sound or X-rays
const W={echo:{myo:.46,atr:.44,sept:.46,sep:.52,pap:.5,mus:.42,valve:.86,chord:.6,fib:.9,cond:.46,art:.03,vein:.03,pa:.03,pv:.03,air:.0,lung:.62,oes:.4,fat:.55,peri:.8,thy:.4,node:.35,bone:.9,cart:.6,blood:.02,out:.20,pros:1,graft:.9,pat:.85,def:.05,inc:.6,can:1,lym:.03,nrv:.4,pleu:.7,effu:.025},
 ct:{myo:.52,atr:.5,sept:.52,sep:.46,pap:.52,mus:.47,valve:.5,chord:.5,fib:.5,cond:.5,art:.93,vein:.74,pa:.86,pv:.9,air:.0,lung:.055,oes:.45,fat:.27,peri:.44,thy:.40,node:.46,bone:.98,cart:.62,blood:.9,out:.24,pros:1,graft:.95,pat:.6,def:.7,inc:.5,can:1,lym:.42,nrv:.42,pleu:.3,effu:.33}};
const HW=new Set(['myo','atr','sept']),G1=new Set(['myo','atr','sept','pap','lung','oes','thy','fat','mus','cart']),G2=new Set(['art','vein','pa','pv','air','bone','node','graft','pros']),INB=new Set(['pap','valve','chord']);
const cls=c=>/^seg/.test(c)?'lung':c;
export function makeSlice(R,parts){
 const S=new T.Scene(),cam=new T.OrthographicCamera(-80,80,80,-80,0,600),RT=new T.WebGLRenderTarget(512,512,{stencilBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false}),U={uPn:{value:new T.Vector3()},uPc:{value:0},uZ:{value:0},uB:{value:0},uO:{value:0}},cache={};
 let mode='echo';
 const mk=(kind,c)=>cache[kind+c]||(cache[kind+c]=(()=>{const u={...BU,...U,uC:{value:0}},m=new T.ShaderMaterial({uniforms:u,side:kind=='slab'?T.DoubleSide:/^f|^sf/.test(kind)?T.FrontSide:T.BackSide,glslVersion:null,
  vertexShader:BEAT_V+'attribute float tw;varying float vT;varying vec3 vW;void main(){vT=tw;vec4 w=modelMatrix*vec4(beat(position),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying float vT;varying vec3 vW;uniform vec3 uPn;uniform float uPc,uZ,uC,uB,uO;void main(){float d=dot(uPn,vW)+uPc;if(d<0.)discard;${kind=='slab'?'if(d>1.1)discard;gl_FragDepth=uZ-.0004;':kind=='w1'?'gl_FragDepth=uZ+(gl_FragCoord.z-uZ)*.0005;':kind=='w2'?'gl_FragDepth=uZ-.0002+(gl_FragCoord.z-uZ)*.0002;':'gl_FragDepth=gl_FragCoord.z+.001;'}gl_FragColor=vec4(${kind=='fh'?'vT<-.02?uB:uO':kind=='fb'?'uB':kind=='fo'?'uO':'uC'},1.,${kind=='fh'?'vT<-.02?1.:0.':kind=='fb'?'1.':kind=='w2'?({art:'.2',pa:'.4',vein:'.6',pv:'.8'}[c]||'0.'):'0.'},1.);}`});
  if(kind=='sb'||kind=='sf'){Object.assign(m,{colorWrite:false,depthWrite:false,depthTest:false,stencilWrite:true,stencilFunc:T.AlwaysStencilFunc,stencilZPass:kind=='sf'?T.DecrementWrapStencilOp:T.IncrementWrapStencilOp});m.stencilFail=m.stencilZFail=m.stencilZPass}
  if(kind[0]=='w')Object.assign(m,{stencilWrite:true,stencilFunc:T.NotEqualStencilFunc,stencilRef:0});m.userData.c=c;return m})());
 const add=(p,kind,o)=>{const q=new T.Mesh(p.m.geometry,mk(kind,cls(p.n.col)));q.renderOrder=o;q.frustumCulled=false;q.userData.p=p;S.add(q);return q};
 const z0=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}',colorWrite:false,depthWrite:false,depthTest:false,stencilWrite:true,stencilFunc:T.AlwaysStencilFunc,stencilZPass:T.ZeroStencilOp}));z0.frustumCulled=false;z0.renderOrder=2;S.add(z0);
 // closed solids are found by counting surfaces through the stencil, first tissue, then the vessels, airways and bone that run inside it
 const z1=new T.Mesh(z0.geometry,z0.material);z1.frustumCulled=false;z1.renderOrder=11;S.add(z1);
 const fm=new T.ShaderMaterial({uniforms:{...BU,...U},side:T.BackSide,depthTest:false,depthWrite:false,transparent:true,stencilWrite:true,stencilFunc:T.NotEqualStencilFunc,stencilRef:0,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.ZeroFactor,vertexShader:'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vW;uniform vec3 uPn;uniform float uPc;void main(){if(dot(uPn,vW)+uPc<0.)discard;gl_FragColor=vec4(0.);}'});
 let built=0;const build=()=>{for(;built<parts.length;built++){const p=parts[built],c=cls(p.n.col);if(c=='effu'){const q=new T.Mesh(p.m.geometry,fm);q.renderOrder=13;q.frustumCulled=false;S.add(q);p.sl=[add(p,'sb',12),add(p,'sf',12),q]}else if(G1.has(c)||G2.has(c)){const g=G1.has(c)?0:3;p.sl=[add(p,'sb',g),add(p,'sf',g),add(p,g?'w2':'w1',g+1),add(p,HW.has(c)?'fh':INB.has(c)?'fb':'fo',7)]}else p.sl=[add(p,'slab',6),...(INB.has(c)?[add(p,'fb',7)]:[])]}};
 const post=new T.ShaderMaterial({uniforms:{tS:{value:RT.texture},uM:{value:0},uT:{value:0},uD:{value:1},uFl:{value:0},uOt:{value:0}},transparent:true,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D tS;uniform float uM,uT,uD,uFl,uOt;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float g(vec2 q){vec4 t=texture2D(tS,clamp(q,0.002,.998));return t.a<.5&&abs(t.r-uOt)<.05?uFl:t.r;}
float id(vec2 q){return texelFetch(tS,ivec2(clamp(q,0.002,.998)*512.),0).b;}
float wall(vec2 q){float a=id(q),m=0.;if(a>.9)return 0.;for(int i=0;i<8;i++){float t=float(i)*.7854,b=id(q+vec2(sin(t),cos(t))*uD);if(b<.9&&abs(a-b)>.1)m+=1.;}return min(1.,m/3.);}
void main(){
 if(uM>.5){float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=g(v+vec2(i,j)/512.*.9);s/=9.;s+=(n(v*430.)-.5)*.045;gl_FragColor=vec4(vec3(s),1.);return;}
 vec2 a=vec2(.5,1.02),d=v-a;float r=length(d),t=atan(d.x,-d.y);if(abs(t)>.76||r>1.01||r<.035){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 float s=0.,w=0.;for(int i=-5;i<=5;i++){float k=exp(-float(i*i)*.10),q=t+float(i)*(.0032+.0030*r);vec2 e=a+vec2(sin(q),-cos(q))*r;s+=g(e)*k;w+=k;}s/=w;s=max(s,wall(v)*.42);
 vec2 u=d/r;float e1=g(v+u*.006)-g(v-u*.006),sp=max(0.,abs(e1)-.05);
 float k=n(vec2(t*150./(.35+r),r*165.)+uT*7.)*.62+n(vec2(t*330.,r*420.)+uT*11.)*.38;
 float b=s*(.42+1.25*k*k*1.5)+sp*(.55+.6*k)*(1.-.35*r);b*=mix(1.06,.72,r);b+=.028*k;b*=smoothstep(.035,.075,r);b=pow(clamp(b,0.,1.),.92);
 gl_FragColor=vec4(b*vec3(1.,.985,.95),1.);}`});
 const q=new T.Mesh(new T.PlaneGeometry(2,2),post),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;qs.add(q);
 return{setMode(m){mode=m},
  // pl: {o (top centre for echo, centre for CT), u (screen right), b (screen down), size (mm)}
  draw(pl,use,rect,time,over){build();const u=pl.u,b=pl.b,nf=u.clone().cross(b.clone().negate()).normalize(),c=mode=='echo'?pl.o.clone().addScaledVector(b,pl.size/2):pl.o.clone(),h=pl.size/2;
   cam.left=-h;cam.right=h;cam.top=h;cam.bottom=-h;cam.near=0;cam.far=400;cam.position.copy(c).addScaledVector(nf,1);cam.up.copy(b).negate();cam.lookAt(c);cam.updateProjectionMatrix();cam.updateMatrixWorld();
   U.uPn.value.copy(nf).negate();U.uPc.value=nf.dot(c);U.uZ.value=1/400;const w=W[mode];U.uB.value=w.blood;U.uO.value=w.out;
   for(const k in cache)cache[k].uniforms.uC.value=w[cache[k].userData.c]??.45;
   for(const p of parts){const v=use(p);for(const m of p.sl)m.visible=v}
   const cc=new T.Color();R.getClearColor(cc);const ca=R.getClearAlpha(),ac=R.autoClear,sh=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(RT);R.setClearColor(new T.Color().setRGB(w.out,w.out,w.out,T.LinearSRGBColorSpace),1);R.autoClear=true;R.clear();R.render(S,cam);R.setRenderTarget(null);R.setClearColor(cc,ca);
   post.uniforms.uM.value=mode=='ct'?1:0;post.uniforms.uFl.value=w.effu;post.uniforms.uOt.value=w.out;post.uniforms.uT.value=time;post.uniforms.uD.value=.8/pl.size;R.autoClear=false;R.setScissorTest(true);R.setViewport(...rect);R.setScissor(...rect);R.render(qs,qc);if(over){cam.position.addScaledVector(nf,40);cam.updateMatrixWorld();R.clearDepth();over(cam,nf,c)}R.setScissorTest(false);const z=R.getSize(new T.Vector2());R.setViewport(0,0,z.x,z.y);R.setScissor(0,0,z.x,z.y);R.shadowMap.autoUpdate=sh;R.autoClear=ac},cam,RT}}
