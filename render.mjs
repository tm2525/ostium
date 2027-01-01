const sinNoise=(z,u,v)=>Math.sin(z*3+Math.sin(v)+u)*3;let palette={myo:'bf5848',sept:'a94a3c',atr:'cd7868',art:'ed4939',vein:'527cc3',pa:'547cb9',pv:'ce5848',fat:'efbb73',lung:'cf8476',air:'ebd2ab',fib:'e1d5bb',mus:'ae5040',valve:'eddabf',chord:'f8eac7'}
export function mesh(o,nodes){
let b=Uint8Array.from(atob(o.d),c=>c.charCodeAt(0)).buffer,n=o.v,q=new Uint16Array(b,0,n*3),oc=new Int8Array(b,n*6,n*2),ao=new Uint8Array(b,n*8,n),ix=new Uint16Array(b.slice(n*(o.w?10:9),n*(o.w?10:9)+o.f*6)),v=new Float32Array(n*7),col=nodes[o.node].col,rgb=(palette[col]||'ce8874').match(/../g).map(x=>parseInt(x,16))
for(let i=0;i<n;i++){
let x=oc[i]/127,y=oc[n+i]/127,z=1-Math.abs(x)-Math.abs(y);if(z<0){let t=x;x=(1-Math.abs(y))*Math.sign(t);y=(1-Math.abs(t))*Math.sign(y)}
let l=Math.hypot(x,y,z)
v.set([o.lo[0]+q[i]*o.s,o.lo[1]+q[i+n]*o.s,o.lo[2]+q[i+n*2]*o.s,x/l,y/l,z/l,ao[i]/255],7*i)}
return {v,ix,rgb,id:o.node,col}
}
export function draw(list,N,yaw,pitch,zoom,lung,sel,cut,lab=false,view=null){
const eye=view?.eye||0;let data=new Uint8ClampedArray(N*N*4),depth=new Float32Array(N*N).fill(-999),ids=new Uint16Array(N*N),c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),w=Math.sin(pitch),scale=N*zoom/(lung?330:184)
for(let m=0;m<list.length;m++){
let {v,ix,rgb,id,heat}=list[m],p=new Float32Array(v.length/7*5)
let [ox,oy,oz]=view?view.center:[lung?0:21,lung?1310:1318,lung?0:15]
if(view&&list[m].offset){let q=list[m].offset;ox-=q[0];oy-=q[1];oz-=q[2]}
let fibre=view?.material&&/^(myo|mus|atr|fat|lung|seg|fib|art|pa|pv|vein|valve)/.test(list[m].col),fat=list[m].col==="fat",wall=/^(art|pa|pv|vein)$/.test(list[m].col)
let [R,G,B]=sel===id?[45,217,187]:rgb
for(let i=0,j=0;i<v.length;i+=7,j+=5){
let X=v[i]-ox,Y=v[i+1]-oy,Z=v[i+2]-oz,z=X*s+Z*c
p[j]=N/2+scale*(X*c-Z*s);p[j+1]=N/2-scale*(Y*u-z*w);p[j+2]=z*u+Y*w
if(eye){let f=eye/(eye-p[j+2]);p[j]=N/2+(p[j]-N/2)*f;p[j+1]=N/2+(p[j+1]-N/2)*f}
let a=v[i+3],b=v[i+4],d=v[i+5],h=a*s+d*c,x=a*c-d*s,y=b*u-h*w,t=h*u+b*w
let L=Math.max(0,(-.49*x+.6*y+.63*t)*(view?.two&&t<0?-1:1))
p[j+3]=(.41+.78*L)*(.39+.61*v[i+6])
p[j+4]=64*Math.pow(Math.max(0,-.27*x+.33*y+.904*t),32)+Math.max(0,.38*x+.25*y-.38*t)*108}
for(let i=0;i<ix.length;i+=3){
let a=5*ix[i],b=5*ix[i+1],d=5*ix[i+2],x=p[a],y=p[a+1],X=p[b],Y=p[b+1],U=p[d],V=p[d+1],r=X-x,t=Y-y,H=U-x,K=V-y,D=r*K-t*H
if(!D||eye&&Math.max(p[a+2],p[b+2],p[d+2])>eye*.965)continue
let l=Math.max(0,Math.ceil(Math.min(x,X,U))),right=Math.min(N-1,Math.max(x,X,U)),bot=Math.min(N-1,Math.max(y,Y,V))
for(let j=Math.max(0,Math.ceil(Math.min(y,Y,V)));j<=bot;j++)for(let k=l;k<=right;k++){
let f=((k-x)*K-(j-y)*H)/D,g=((j-y)*r-(k-x)*t)/D,e=1-f-g
if(e<0||g<0||f<0)continue
if(eye){
 if((k-N/2)**2+(j-N/2)**2>N*N*.243)continue
 e/=eye-p[a+2];f/=eye-p[b+2];g/=eye-p[d+2];let total=e+f+g;e/=total;g/=total;f/=total
}
let I=j*N+k,z=e*p[a+2]+f*p[b+2]+g*p[d+2]
if(depth[I]>=z||z>cut)continue;let height=(N*.5-j)*u/scale+z*w;if((view?.crop||!view&&!lab&&!lung)&&(height>82||height< -80))continue
depth[I]=z;ids[I]=m+1
let L=e*p[a+3]+f*p[b+3]+g*p[d+3],A=e*p[a+4]+f*p[b+4]+g*p[d+4]+(Math.random()-.5)*7
if(lab){
let u=k/scale,v=j/scale
L*=1+(view?.009:.026)*Math.sin(u*11+v*5+Math.sin(v*2+z)+sinNoise(z,u,v))
}
if(view&&N>500){
let rim=Math.max(0,.7-L),soft=.009*Math.sin(z*1.7+Math.sin(k*.078)+j*.15)
L+=soft;A+=rim*17
}
if(fibre&&N>500){
 let horizontal=(k-N*.5)/scale,vertical=(N*.5-j)/scale,U=horizontal*c+(z*u-vertical*w)*s+ox,V=vertical*u+z*w+oy,W=(z*u-vertical*w)*c-horizontal*s+oz
 let ripple=Math.sin(U*.62+Math.sin(V*.7)+W*.42),fold=Math.sin(V*2.6+W*1.4+ripple*2)
 L+=fat?.055*ripple+.042*fold:wall?.016*fold:.024*fold+.017*Math.sin((V+U*.33)*9+3*ripple+W)
 A+=wall?5*ripple+3:1.7*ripple
}
if(eye){let rho=((k-N/2)**2+(j-N/2)**2)/(N*N*.25);L*=(1-.56*rho*rho)*Math.max(.68,Math.min(1.28,1+.44*z/eye));A*=1-rho*.68}
if(view?.studio&&N>500){
 // Cool reflected highlights over a broad warm wrap light.
 const sheen=Math.min(1,A/120),diffuse=Math.max(0,1-L)
 L+=.055*diffuse
 A+=sheen*sheen*18
 if(fibre&&!wall){data[4*I]=R*L+14*diffuse+A;data[4*I+1]=G*L+A;data[4*I+2]=B*L+4*sheen+A;data[4*I+3]=255;continue}
}
if(heat){
let q=Math.min(1,(e*heat[ix[i]]+f*heat[ix[i+1]]+g*heat[ix[i+2]])/9)
data[4*I]=(40+215*Math.min(1,2*q))*L+A;data[4*I+1]=(111+122*Math.sin(q*Math.PI))*L+A;data[4*I+2]=(209-155*q)*L+A;data[4*I+3]=255;continue}
data[4*I]=R*L+A;data[4*I+1]=G*L+A;data[4*I+2]=B*L+A;data[4*I+3]=255
}}}
if(N>500){
let offsets=[1,2,4,8].flatMap(d=>[d,-d,N*d,-N*d,(N+1)*d,-(N+1)*d,(N-1)*d,-(N-1)*d])
for(let i=0;i<depth.length;i++)if(ids[i]){
let oc=0
for(let j=0;j<offsets.length;j++){
let diff=(depth[i+offsets[j]]-depth[i])*scale
if(diff>1+(1<<(j>>3))&&diff<42)oc+=1-diff/42
}
let factor=1-Math.min(.46,oc*.033)
data[i*4]*=factor;data[i*4+1]*=factor;data[i*4+2]*=factor
}}
return {data,depth,ids,scale}}
