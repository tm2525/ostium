import {grasp} from './tissue.mjs'
import {unproject} from './craft.mjs'
export function split(m,p,r,axis){
 const v=[],ix=[],a=m.v,weld=new Map()
 function point(i){let q=Array.from(a.subarray(i*7,i*7+7));q.push(p.reduce((s,x,j)=>s+(q[j]-x)*axis[j],0));q.key=i;return q}
 const dist=q=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])
 function add(poly,s){
 let ids=[]
 for(let q of poly){
 let d=Math.max(0,1-(dist(q)/r)**2),w=d*d*Math.exp(-4*Math.abs(q[7])/r)
 let key=String(q.key)+(Math.abs(q[7])<1e-6&&w>0?'/'+s:'')
 if(weld.has(key)){ids.push(weld.get(key));continue}
 weld.set(key,v.length/7);ids.push(v.length/7)
 for(let j=0;j<3;j++)v.push(q[j]+axis[j]*s*w*r*.19)
 v.push(q[3],q[4],q[5],q[6]*(1-.46*w))}
 for(let i=2;i<poly.length;i++)if(new Set([ids[0],ids[i-1],ids[i]]).size===3)ix.push(ids[0],ids[i-1],ids[i])
 }
 for(let i=0;i<m.ix.length;i+=3){
 let tri=[0,1,2].map(j=>point(m.ix[i+j]))
 if(tri.every(q=>dist(q)>r)){add(tri,1);continue}
 for(let s of [-1,1]){
 let poly=[]
 for(let j=0;j<3;j++){
 let x=tri[j],y=tri[(j+1)%3],u=x[7]*s>=0,b=y[7]*s>=0
 if(u)poly.push(x)
 if(u!==b){let q=x.map((c,k)=>c+(y[k]-c)*x[7]/(x[7]-y[7]))
 q.key=Math.abs(x[7])<1e-6?x.key:Math.abs(y[7])<1e-6?y.key:Math.min(x.key,y.key)+'_'+Math.max(x.key,y.key);poly.push(q)}
 }
 if(poly.length>=3)add(poly,s)
 }}
 return {...m,proxy:null,v:new Float32Array(v),ix:new Uint32Array(ix)}
}
export function modify(m,angle,x,y,z,scale,mode,dx,dy,r){
 let p=unproject(x,y,z,angle,1),world=(x,y)=>unproject(x,y,0,{...angle,center:[0,0,0]},1)
 if(mode==='split')return split(m,p,r,world(1,0))
 let q={...m,proxy:null,v:m.v.slice()}
 grasp(q,p.map((x,j)=>x-[21,1318,15][j]),r).update(world(dx/scale,-dy/scale))
 return q
}
