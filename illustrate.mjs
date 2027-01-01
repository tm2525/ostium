import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {regions,baseFiles,hues,bounds} from './dist/regions.mjs'
import {mesh,draw} from './dist/render.mjs'
process.chdir(new URL('./dist/',import.meta.url).pathname)
let data=f=>JSON.parse(fs.readFileSync('data/'+f+'.json')),nodes=Object.fromEntries(data('nodes').nodes.map(n=>[n.id,n]))
const library=baseFiles.flatMap(file=>data(file).map(o=>{let m=mesh(o,nodes);m.file=file;m.rgb=hues[m.col]||m.rgb;m.path=[];for(let i=m.id;i;i=nodes[i].p)m.path.push(i);return m}))
let keys=[]
for(let [index,r] of regions.entries()){
 let models=library.filter(m=>r.files.includes(m.file)&&r.accept(m)),b=bounds(models),N=1250,center=r.center||b.center,span=r.span||b.span
 let {ids,depth,data:rgba}=draw(models,N,r.yaw,r.pitch,184/span,false,'',1e4,true,{center,crop:index===0})
 const map=new Map()
 for(let i=0;i<ids.length;i++)if(ids[i]){
 let m=models[ids[i]-1],x=i%N,y=i/N|0,p=map.get(m.id)
 if(!p){p={id:m.id,n:0,x:0,y:0};map.set(m.id,p)}p.n++;p.x+=x;p.y+=y
 let edge=0
 for(let k of [i+1,i-1,i+N,i-N])if(ids[k]!=ids[i]||Math.abs(depth[i]-depth[k])>span*.009)edge++
 let hatch=rgba[i*4]<113&&((x+y*2)%9==0)
 for(let k=0;k<3;k++)rgba[i*4+k]=(rgba[i*4+k]*.98+7)*(edge?.59:hatch?.81:1)
 }
 let marks=[]
 for(let p of [...map.values()].sort((a,b)=>b.n-a.n)){
 if(marks.length===9||p.n<120)break
 let best=Infinity,pos
 for(let k=0;k<ids.length;k+=3)if(ids[k]&&models[ids[k]-1].id===p.id){
 let x=k%N,y=k/N|0,d=Math.hypot(x-p.x/p.n,y-p.y/p.n)
 if(d>=best||marks.some(m=>Math.hypot(x-m.x*N,y-m.y*N)<113))continue
 let cost=d+[8,-8,8*N,-8*N].filter(h=>ids[k+h]!=ids[k]).length*19
 if(cost<best){best=cost;pos={id:p.id,x:x/N,y:y/N}}}
 if(pos)marks.push(pos)
 }
 keys.push({title:r.title,marks:marks.sort((a,b)=>a.y-b.y),count:new Set(models.map(m=>m.id)).size})
 execFileSync('convert',['-size',N+'x'+N,'-depth','8','rgba:-','-quality','92','plates/'+index+'.webp'],{input:rgba})
}
console.log(keys.flatMap(p=>p.marks).length);fs.writeFileSync('plates/index.json',JSON.stringify(keys))
