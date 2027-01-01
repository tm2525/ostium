import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {paths}from'./dist/pathways.mjs'
import {hues,bounds} from './dist/regions.mjs'
import {mesh,draw} from './dist/render.mjs'
process.chdir(new URL('./dist/',import.meta.url).pathname)
let read=f=>JSON.parse(fs.readFileSync(f+'.json')),nodes=Object.fromEntries(read('data/nodes').nodes.map(n=>[n.id,n])),{files,tours}=read('recipes'),lib={}
function get(f){return lib[f]??=read('data/'+f).filter(o=>nodes[o.node]).map(o=>{let m=mesh(o,nodes);m.rgb=hues[m.col]||m.rgb;m.path=[];for(let i=m.id;i;i=nodes[i].p)m.path.push(i);return m})}
import {regions}from'./dist/regions.mjs'
let cat=read('catalogue')
for(let id of new Set(read('data/cases').flatMap(c=>c.q).map(q=>q.find).filter(Boolean))){
 let k=id==='la'?'lab':id,r=regions[cat[k]?.views?.at(-1)],a=tours[11].s[5]
 let all=r?r.files.flatMap(f=>get(f).map(m=>({...m,file:f}))).filter(r.accept):[...new Set(a.ids.map(i=>files[i]))].flatMap(get).filter(m=>a.ids.includes(m.id))
 let target=all.filter(m=>m.id===k),b=bounds(target),span=Math.max(40,Math.min(320,b.span*2.2)),N=610
 let near=all.filter(m=>{bounds([m]);return m.bounds[0].every((x,j)=>x<b.center[j]+span&&m.bounds[1][j]>b.center[j]-span)})
 let render=(x,y,z)=>draw(near,z,x,y,184/span,false,'',span*.38,true,{center:b.center})
 let score=-1,angle
 for(let v of [[r?.yaw||0,r?.pitch||0],[0,0],[1.57,0],[-1.57,0],[3.14,0],[0,1.45],[0,-1.45]]){
 let n=render(...v,112).ids.reduce((s,i)=>s+Number(near[i-1]?.id===k),0);if(n>score){angle=v;score=n}
 if(n>460)break}
 if(score<8){near=target;console.log('isolated',id)}
 let {data,ids}=render(...angle,N)
 if(!ids.some(i=>near[i-1]?.id===k))throw Error(id)
 let pts=[]
 for(let i=0;i<ids.length;i++)if(near[ids[i]-1]?.id===k)pts.push(i)
 let anchor=pts[Math.floor(pts.length*.5)],X=anchor%N,Y=anchor/N|0
 for(let i=0;i<ids.length;i++){let d=Math.hypot(i%N-X,(i/N|0)-Y);if(d>13&&d<17||d<4)data.set([255,245,127,255],4*i)}
 execFileSync('convert',['-size',N+'x'+N,'-depth','8','rgba:-','-quality','91','spot/'+id+'.webp'],{input:data})
}
