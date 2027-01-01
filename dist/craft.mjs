import{grasp}from'./tissue.mjs'
let lastSolver
export function project(p,s,k){
 let [x,y,z]=p.map((v,i)=>v-s.center[i]),c=Math.cos(s.yaw),a=Math.sin(s.yaw),b=Math.sin(s.pitch),u=Math.cos(s.pitch),h=x*a+z*c
 return [50+k*(x*c-z*a),50-k*(y*u-h*b),h*u+y*b]
}
export function unproject(x,y,z,s,k){
 let c=Math.cos(s.yaw),a=Math.sin(s.yaw),b=Math.sin(s.pitch),u=Math.cos(s.pitch),h=z*u-y*b
 return [x*c+h*a,y*u+z*b,h*c-x*a].map((v,i)=>s.center[i]+v)
}
export function metrics(p,closed){
 const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i])),n=p.length
 if(n<2)return ''
 let l=p.slice(1).reduce((d,b,i)=>d+dist(p[i],b),0)
 if(closed&&n>2)l+=dist(p[0],p[n-1])
 let out=l.toFixed(1)+' mm '+(closed&&n>2?'perimeter':'path')
 if(n==3){let a=dist(p[0],p[1]),b=dist(p[1],p[2]),c=dist(p[0],p[2]);if(a*b)out+=' · '+Math.round(Math.acos(Math.max(-1,Math.min(1,(a*a+b*b-c*c)/(2*a*b))))*180/Math.PI)+'° at 2'}
 if(n>2&&closed){let v=[0,0,0];p.forEach((a,i)=>{let b=p[(i+1)%n];for(let j=0;j<3;j++)v[j]+=a[(j+1)%3]*b[(j+2)%3]-a[(j+2)%3]*b[(j+1)%3]});out+=' · '+(Math.hypot(...v)/2).toFixed(1)+' mm² vector area'}
 return out
}
export function deform(m,s){
 if(s.shape?.id===m.id&&s.shape.amount){
 let v=m.v.slice(),c=s.shape.center
 for(let i=0;i<v.length;i+=7)for(let j=0;j<3;j++)v[i+j]+=(v[i+j]-c[j])*s.shape.amount/100
 m={...m,v}
 }
 let act=s.pull,hot=s.risks?.includes(m.id)
 if(!hot&&(!act||!s.force||act.id!==m.id))return m
 let a={...m,rgb:hot?[255,174,25]:m.rgb}
 if(act&&s.force&&act.id===m.id){
 let radius=s.radius||12
 if(lastSolver?.model!==m||lastSolver?.act!==act||lastSolver?.radius!==radius){
 let work={...m,v:m.v.slice()}
 lastSolver={model:m,act,radius,solver:grasp(work,act.p.map((v,i)=>v-[21,1318,15][i]),radius)}
 }
 let sim=lastSolver.solver
 sim.update(act.dir.map(v=>v*s.force));a.v=sim.m.v
 }
 return a
}
const sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>a.map(v=>v/(Math.hypot(...a)||1)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
function tube(id,name,pairs,width,col,desc,nodes){
 let v=[],ix=[],N=12
 for(let [a,b] of pairs){
 let z=unit(sub(b,a)),x=unit(cross(z,Math.abs(z[0])<.8?[1,0,0]:[0,1,0])),y=cross(z,x),start=v.length/7
 for(let k=0;k<=10;k++)for(let i=0;i<N;i++){
 let t=k/10,f=i*2*Math.PI/N,normal=x.map((q,j)=>q*Math.cos(f)+y[j]*Math.sin(f)),r=width*(.84+.16*Math.sin(t*Math.PI))
 v.push(...normal.map((q,j)=>a[j]*(1-t)+b[j]*t+q*r),...normal,1)
 if(k){let l=start+(k-1)*N+i,h=start+(k-1)*N+(i+1)%N;ix.push(l,h,l+N,h,h+N,l+N)}
 }}
 nodes[id]={id,n:name,col,d:desc+' Illustrative construction from surface landmarks. Attachments and dimensions are schematic.',p:col==='chord'?'mv':'cor'}
 return {id,v:new Float32Array(v),ix:new Uint16Array(ix),col,rgb:col==='chord'?[253,223,171]:[196,82,70],type:'Teaching overlays',path:[id],file:'sketch'}
}
function vertices(models,id){
 let p=[];for(let m of models.filter(m=>m.id===id))for(let i=0;i<m.v.length;i+=7)p.push(Array.from(m.v.slice(i,i+3)))
 return p
}
function nearest(list,p){return list.reduce((a,b)=>Math.hypot(...sub(a,p))<Math.hypot(...sub(b,p))?a:b)}
export function additions(models,nodes,i){
 if(i===1){
 let p=nearest(vertices(models,'ladm'),[52,1309,60])
 return [tube('demoBridge','Myocardial bridge · example',[[[p[0]-6,p[1]+1,p[2]+1],[p[0]+6,p[1]-1,p[2]+1]]],2.6,'myo','A short muscle band crossing the mid LAD. Compare the visible surface course with the segment under the band.',nodes)]
 }
 if(i!==3)return []
 let heads=['alpm','pmpm'].map(id=>nearest(vertices(models,id),[26,1300,2])),edge=[],body=[],base=[],wall=vertices(models,'lv5')
 for(let id of ['a1','a2','a3','p1','p2','p3']){
 let pts=vertices(models,id),mid=models.find(m=>m.id===id).mid
 for(let j of id[1]==2?[0,1]:[id[1]==1?0:1]){
 let h=heads[j],free=nearest(pts,h),insert=nearest(pts,mid)
 edge.push([h,free],[h,nearest(pts,free.map((v,k)=>v+[j?3:-3,2,0][k]))]);body.push([h,insert])
 if(id[0]=='p'){let b=nearest(pts,[mid[0],mid[1],-25]);base.push([nearest(wall,b),b])}
 }}
 return [tube('demoEdge','Marginal chordae',edge,.24,'chord','Trace each line to a free edge.',nodes),tube('demoBody','Secondary chordae',body,.46,'chord','Compare insertion into the leaflet body.',nodes),tube('demoBase','Basal chordae',base,.35,'chord','Posterior basal attachments shown towards the ventricular wall.',nodes)]
}
