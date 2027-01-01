import {mesh} from './render.mjs'
import {_t} from './ct.js'
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const voxel=(v,p)=>v.V.map(r=>dot(r,p.map((x,i)=>x-v.o[i])))
export const world=(v,p)=>v.W.map((r,i)=>dot(r,p)+v.o[i])
export function occupancy(v,mask){
 const [[a,b,c],[d,e,f],[g,h,i]]=v.W
 let vol=Math.abs(a*(e*i-h*f)-b*(d*i-g*f)+c*(d*h-e*g)),n=0
 for(let x of mask)n+=x
 return {count:n,ml:n*vol/1000}
}
// Intersect parallel rays through voxel centres with the registered triangle mesh.
// Process each solid separately so overlapping parts form a union.
export function raster(v,model,ids){
 const [X,Y,Z]=v.n,L=X*Y,mask=new Uint8Array(L*Z),{A,t}=model.link
 for(const o of model.parts){
 if(!ids.includes(o.id))continue
 let m=mesh({...o,node:o.id},{[o.id]:{col:o.c}}),points=[],rows=new Map()
 for(let j=0;j<m.v.length;j+=7){
 let delta=t.map((a,k)=>m.v[j+k]-a)
 let w=[0,1,2].map(k=>delta[0]*A[0][k]+delta[1]*A[1][k]+delta[2]*A[2][k])
 points.push(voxel(v,w))}
 for(let j=0;j<m.ix.length;j+=3){
 const [a,b,c]=[points[m.ix[j]],points[m.ix[j+1]],points[m.ix[j+2]]]
 let x=b[0]-a[0],y=b[1]-a[1],u=c[0]-a[0],w=c[1]-a[1],D=x*w-y*u
 if(Math.abs(D)<1e-8)continue
 let left=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),right=Math.min(X-1,Math.ceil(Math.max(a[0],b[0],c[0])))
 let top=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),bottom=Math.min(Y-1,Math.ceil(Math.max(a[1],b[1],c[1])))
 for(let r=top;r<=bottom;r++)for(let k=left;k<=right;k++){
 let dx=k+.000117-a[0],dy=r+.000231-a[1],B=(dx*w-dy*u)/D,C=(dy*x-dx*y)/D
 if(B<0||C<0||B+C>1)continue
 let i=k+r*X;if(!rows.has(i))rows.set(i,[])
 rows.get(i).push(a[2]*(1-B-C)+b[2]*B+c[2]*C)
 }}
 for(let [i,row] of rows){
 row.sort((a,b)=>a-b)
 for(let j=0;j+1<row.length;j+=2)for(let z=Math.max(0,Math.ceil(row[j]));z<Math.min(Z,row[j+1]);z++)mask[i+z*L]=1
 }}
 return mask
}
export function grow(v,p,tolerance,radius){
 let [X,Y,Z]=v.n,L=X*Y,[x,y,z]=voxel(v,p).map(Math.round)
 if(x<0||y<0||z<0||x>=X||y>=Y||z>=Z)throw Error('Move the crosshair inside the scan.')
 let first=x+X*y+L*z,hu=_t.dec(v.d[first],v.K),ok=Uint8Array.from({length:256},(_,i)=>Math.abs(_t.dec(i,v.K)-hu)<=tolerance)
 let mask=new Uint8Array(v.d.length),q=new Uint32Array(Math.min(mask.length,4000000)),end=1,head=0
 q[0]=first;mask[first]=1
 const d=v.W.map((_,j)=>v.W.reduce((s,r)=>s+r[j]**2,0))
 function add(i,x1,y1,z1){
 if(mask[i]||!ok[v.d[i]]||d[0]*(x1-x)**2+d[1]*(y1-y)**2+d[2]*(z1-z)**2>radius*radius)return
 if(end>=q.length)throw Error('Region too large. Reduce radius or tolerance.')
 mask[i]=1;q[end++]=i}
 while(head<end){
 let i=q[head++],a=i%X,b=Math.floor(i/X)%Y,c=Math.floor(i/L)
 if(a)add(i-1,a-1,b,c);if(a<X-1)add(i+1,a+1,b,c)
 if(b)add(i-X,a,b-1,c);if(b<Y-1)add(i+X,a,b+1,c)
 if(c)add(i-L,a,b,c-1);if(c<Z-1)add(i+L,a,b,c+1)}
 return mask
}
export function tint(cv,v,p,mask){
 let N=cv.width,g=cv.getContext('2d'),im=g.getImageData(0,0,N,N),d=im.data,[X,Y,Z]=v.n
 let a=voxel(v,p.o),u=v.V.map(r=>dot(r,p.u)*p.size/N),b=v.V.map(r=>dot(r,p.b)*p.size/N)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 let s=i+.5-N/2,t=j+.5-N/2,x=Math.round(a[0]+s*u[0]+t*b[0]),y=Math.round(a[1]+s*u[1]+t*b[1]),z=Math.round(a[2]+s*u[2]+t*b[2])
 if(x<0||x>=X||y<0||y>=Y||z<0||z>=Z||!mask[x+X*(y+Y*z)])continue
 let k=4*(j*N+i);d[k]*=.55;d[k+1]=d[k+1]*.55+108;d[k+2]=d[k+2]*.55+90}
 g.putImageData(im,0,0)
}
export function midpoint(v,mask){
 let [X,Y]=v.n,sx=0,sy=0,sz=0,n=0
 for(let i=0;i<mask.length;i++)if(mask[i]){sx+=i%X;sy+=Math.floor(i/X)%Y;sz+=Math.floor(i/(X*Y));n++}
 return n?world(v,[sx/n,sy/n,sz/n]):v.c.slice()
}
