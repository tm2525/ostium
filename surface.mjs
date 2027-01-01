// One level of Phong tessellation. Endpoints retained, bounded blend on smooth edges only.
export function refine(m){
 const v=m.v,a=m.ix,N=v.length/7
 if(m.cut||m.original||a.length>33000||!a.length)return m
 if(m.refined)return m.refined
 const arr=Array.from(v),ix=new Uint32Array(a.length*4),edges=new Map()
 function mid(i,j){
 const key=Math.min(i,j)*N+Math.max(i,j)
 if(edges.has(key))return edges.get(key)
 let x=i*7,y=j*7,out=arr.length/7,dot=0,h=0,g=0
 for(let k=0;k<3;k++){dot+=v[x+k+3]*v[y+k+3];h+=(v[y+k]-v[x+k])*v[x+k+3];g+=(v[y+k]-v[x+k])*v[y+k+3]}
 const scale=dot>.55?.125:0
 for(let k=0;k<3;k++){
 let u=(v[x+k]+v[y+k])*.5,bend=scale*(g*v[y+k+3]-h*v[x+k+3])
 arr.push(u+Math.max(-.12,Math.min(.12,bend)))}
 let L=Math.hypot(v[x+3]+v[y+3],v[x+4]+v[y+4],v[x+5]+v[y+5])
 for(let k=3;k<6;k++)arr.push(L>.001?(v[x+k]+v[y+k])/L:v[x+k])
 arr.push((v[x+6]+v[y+6])*.5);edges.set(key,out);return out
 }
 for(let k=0;k<a.length;k+=3){let x=a[k],y=a[k+1],z=a[k+2],b=mid(x,y),c=mid(y,z),d=mid(z,x);ix.set([x,b,d,b,y,c,d,c,z,b,c,d],4*k)}
 return m.refined={...m,v:new Float32Array(arr),ix}
}
