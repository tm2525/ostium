import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {paths}from'./dist/pathways.mjs'
import {hues,bounds} from './dist/regions.mjs'
import {mesh,draw} from './dist/render.mjs'
process.chdir(new URL('./dist/',import.meta.url).pathname)
let read=f=>JSON.parse(fs.readFileSync(f+'.json')),nodes=Object.fromEntries(read('data/nodes').nodes.map(n=>[n.id,n])),{files,tours}=read('recipes'),lib={}
function get(f){return lib[f]??=read('data/'+f).filter(o=>nodes[o.node]).map(o=>{let m=mesh(o,nodes);m.rgb=hues[m.col]||m.rgb;m.path=[];for(let i=m.id;i;i=nodes[i].p)m.path.push(i);return m})}
for(let [n,,i,j,k,l] of paths){
 for(let a of [tours[i].s[j],tours[k].s[l]]){
 let models=[...new Set(a.ids.map(id=>files[id]))].flatMap(get).filter(m=>a.ids.includes(m.id)),b=bounds(models),focus=models.filter(m=>a.focus.some(id=>m.path.includes(id))),f=focus.length?bounds(focus):b,N=840
 let [x,y,z]=Array.isArray(a.dir)?a.dir:({aortic:[-.6,1,.12],mitral:[-.65,.55,-.5],tricuspid:[-1,.4,.1]}[a.dir]||[.12,.1,1])
 let {data,ids}=draw(models,N,Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z)),184/Math.min(b.span,Math.max(40,f.span*1.65)),false,a.sel,1e4,true,{center:f.center})
 if(!ids.some(Boolean))throw Error(n)
 let key=a===tours[i].s[j]?i+'-'+j:k+'-'+l
 execFileSync('convert',['-size',N+'x'+N,'-depth','8','rgba:-','-quality','89','stages/'+key+'.webp'],{input:data})
 }}
