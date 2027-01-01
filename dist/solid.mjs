export function normals(m){
 let {v,ix}=m
 for(let i=0;i<v.length;i+=7)v[i+3]=v[i+4]=v[i+5]=0
 for(let i=0;i<ix.length;i+=3){
 let a=ix[i]*7,b=ix[i+1]*7,c=ix[i+2]*7,x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],w=v[c+1]-v[a+1],t=v[c+2]-v[a+2]
 let X=y*t-z*w,Y=z*u-x*t,Z=x*w-y*u
 for(let l=i;l<i+3;l++){let k=ix[l]*7;v[k+3]+=X;v[k+4]+=Y;v[k+5]+=Z}
 }
 for(let k=3;k<v.length;k+=7){let r=Math.hypot(v[k],v[k+1],v[k+2])||1;for(let j=0;j<3;j++)v[k+j]/=r}
 return m
}
export function smooth(m,cycles){
 let {v,ix}=m,tmp=new Float32Array(v.length)
 for(let cycle=0;cycle<cycles;cycle++)for(let scale of [.51,-.53]){
 tmp.fill(0)
 for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
 let a=ix[i+j]*7,b=ix[i+(j+1)%3]*7
 for(let k=0;k<3;k++)tmp[a+k]+=v[b+k]
 tmp[a+3]++
 }
 for(let i=0;i<v.length;i+=7)if(tmp[i+3])for(let j=0;j<3;j++)v[i+j]+=scale*(tmp[i+j]/tmp[i+3]-v[i+j])
 }
 return normals(m)
}
export function shell({n,W,o,c},mask,cycles=3){
 let [X,Y,Z]=n,L=X*Y,row=X+1,plane=row*(Y+1),faces=0,edge=false
 const [[a,b,d],[e,f,g],[h,j,k]]=W,det=a*(f*k-g*j)-b*(e*k-g*h)+d*(e*j-f*h)
 if(!Number.isFinite(det)||Math.abs(det)<1e-10)throw Error('Invalid voxel transform.')
 function visit(emit){
 for(let z=0,i=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++,i++){
 if(!mask[i])continue
 if(!x||!y||!z||x===X-1||y===Y-1||z===Z-1)edge=true
 let t=z*plane+y*row+x
 if(!x||!mask[i-1])emit(t,plane,row)
 if(x===X-1||!mask[i+1])emit(t+1,row,plane)
 if(!y||!mask[i-X])emit(t,1,plane)
 if(y===Y-1||!mask[i+X])emit(t+row,plane,1)
 if(!z||!mask[i-L])emit(t,row,1)
 if(z===Z-1||!mask[i+L])emit(t+plane,1,row)
 }}
 visit(()=>faces++)
 if(!faces||faces>420000)throw Error('Choose a smaller, connected mask for this device.')
 let ix=new Uint32Array(faces*6),v=new Float32Array((faces*4)*7),map=new Map(),idx=0
 function vertex(t){
 let id=map.get(t);if(id!==undefined)return id
 id=map.size;map.set(t,id)
 let x=t%row-.5,y=(Math.floor(t/row)%(Y+1))-.5,z=Math.floor(t/plane)-.5
 for(let u=0;u<3;u++)v[id*7+u]=W[u][0]*x+W[u][1]*y+W[u][2]*z+o[u]-c[u]
 v[id*7+6]=1;return id}
 visit((t,u,w)=>{
 let A=vertex(t),B=vertex(t+u),C=vertex(t+u+w),D=vertex(t+w)
 if(det<0)[B,D]=[D,B]
 ix[idx++]=A;ix[idx++]=B;ix[idx++]=C;ix[idx++]=A;ix[idx++]=C;ix[idx++]=D})
 let points=v.slice(0,map.size*7);map.clear()
 return smooth({v:points,ix,id:'mask',rgb:[77,195,175],edge},cycles)
}
export function stl(list){
 let N=list.reduce((a,m)=>a+m.ix.length/3,0),buffer=new ArrayBuffer(84+50*N),view=new DataView(buffer),at=84
 new Uint8Array(buffer).set(new TextEncoder().encode('Ostium | educational geometry | mm | not for clinical use'))
 view.setUint32(80,N,true)
 function put(v){view.setFloat32(at,v,true);at+=4}
 for(let {v,ix} of list)for(let i=0;i<ix.length;i+=3){
 let a=ix[i]*7,b=ix[i+1]*7,c=ix[i+2]*7,x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],w=v[c+1]-v[a+1],t=v[c+2]-v[a+2]
 let X=y*t-z*w,Y=z*u-x*t,Z=x*w-y*u,r=Math.hypot(X,Y,Z)||1
 put(X/r);put(Y/r);put(Z/r)
 for(let p of [a,b,c]){put(v[p]);put(v[p+1]);put(v[p+2])}
 at+=2}
 return buffer
}
export function download(list){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([stl(list)],{type:'model/stl'}));a.download='Ostium-education-mm.stl';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
