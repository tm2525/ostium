// Local position-based deformation with mesh-edge constraints. World units are mm.
const off=[21,1318,15]
export function grasp(m,point,radius=12){
 const rest=m.v.slice(),v=m.v,n=v.length/7,weight=new Float32Array(n),edges=[],dists=[],lock=new Float32Array(n)
 let min=Infinity,closest=0
 for(let i=0;i<n;i++){let j=i*7,d=Math.hypot(...point.map((x,k)=>rest[j+k]-off[k]-x));dists[i]=d;if(d<min){min=d;closest=i}}
 // Measure travel along connected triangles so a fold cannot pull an unrelated nearby surface.
 const graph=Array.from({length:n},()=>[]),seen=new Set()
 for(let k=0;k<m.ix.length;k+=3)for(let j=0;j<3;j++){
 let a=m.ix[k+j],b=m.ix[k+(j+1)%3],id=Math.min(a,b)*n+Math.max(a,b)
 if(seen.has(id))continue
 seen.add(id);let i=a*7,l=b*7,length=Math.hypot(rest[i]-rest[l],rest[i+1]-rest[l+1],rest[i+2]-rest[l+2])
 graph[a].push([b,length]);graph[b].push([a,length])}
 dists.fill(Infinity);dists[closest]=0
 let queue=[closest]
 for(let k=0;k<queue.length;k++){
 let a=queue[k];for(let [b,d] of graph[a]){
 let L=dists[a]+d;if(L<radius&&L+1e-6<dists[b]){dists[b]=L;queue.push(b)}}}
 for(let i=0;i<n;i++){let d=dists[i];weight[i]=Math.exp(-d*d/(20*(radius/12)**2));lock[i]=d>=radius?0:1-weight[i]}
 for(let a=0;a<n;a++)for(let [b,length] of graph[a])if(a<b&&(lock[a]||lock[b]))edges.push([a*7,b*7,length,lock[a],lock[b]])
 const shift=new Float32Array(n)
 const target=point.slice()
 return {target,source:point,rest,m,shift,update(delta){
 let magnitude=Math.hypot(...delta),f=Math.min(1,9/(magnitude||1))
 delta=delta.map((x,k)=>{target[k]=point[k]+x*f;return x*f})
 for(let i=0;i<n;i++)for(let j=0;j<3;j++)v[7*i+j]=rest[7*i+j]+weight[i]*delta[j]
 for(let s=0;s<9;s++){
 for(let [i,j,d,u,w] of edges){
 let a=v[i]-v[j],b=v[i+1]-v[j+1],c=v[i+2]-v[j+2],L=Math.hypot(a,b,c)||.001
 let t=.73*(L-d)/L/(u+w);v[i]-=t*a*u;v[i+1]-=t*b*u;v[i+2]-=t*c*u;v[j]+=t*a*w;v[j+1]+=t*b*w;v[j+2]+=t*c*w}
 for(let j=0;j<3;j++)v[closest*7+j]=rest[closest*7+j]+delta[j]}
 for(let i=0;i<n;i++){let j=i*7;shift[i]=Math.hypot(v[j]-rest[j],v[j+1]-rest[j+1],v[j+2]-rest[j+2])}
 normals(m);return Math.hypot(...delta)
 }}
}
function normals(m){
 const v=m.v,ix=m.ix,n=new Float32Array(v.length)
 for(let i=0;i<ix.length;i+=3){
 let a=ix[i]*7,b=ix[i+1]*7,c=ix[i+2]*7,x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],w=v[c+1]-v[a+1],r=v[c+2]-v[a+2]
 for(let j of [a,b,c]){n[j]+=y*r-z*w;n[j+1]+=z*u-x*r;n[j+2]+=x*w-y*u}}
 for(let i=0;i<v.length;i+=7){let d=Math.hypot(n[i],n[i+1],n[i+2]);if(d)for(let j=0;j<3;j++)v[i+j+3]=n[i+j]/d}
}
export function jaws(point,surface,angle,tilt){
 let res=[]
 for(let side of [-1,1]){
 let metal=surface('Forceps',[150,179,201],(u,v)=>{
 let w=2*Math.PI*v,l=u*43,r=.17+.63*Math.min(1,u*6),x=l*.58+side*(.36+1.7*Math.sin(Math.PI*u))+.81*r*Math.cos(w),y=l*.65-.58*r*Math.cos(w),z=l*.55+r*Math.sin(w)
 let a=z*Math.cos(tilt)-y*Math.sin(tilt)
 return [point[0]+x*Math.cos(angle)+a*Math.sin(angle),point[1]+y*Math.cos(tilt)+z*Math.sin(tilt),point[2]+a*Math.cos(angle)-x*Math.sin(angle)]
 },48,14)
 res.push(metal)}
 return res
}
