import {fields} from './dist/fields.mjs'
import {mesh,draw} from './dist/render.mjs'
import {bounds} from './dist/regions.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
let get=x=>JSON.parse(fs.readFileSync('dist/'+x+'.json')),{tours,files}=get('recipes'),nodes=Object.fromEntries(get('data/nodes').nodes.map(n=>[n.id,n])),cache={},count=0
for(let t of tours)for(let s of t.s){
 assert(nodes[s.sel],s.sel);assert(s.ids.some(k=>{while(k){if(k===s.sel)return true;k=nodes[k].p}}),s.sel)
 for(let k of s.ids)assert(nodes[k]&&files[k],k)
 count++
}
for(let f of fields){
 assert(tours[f.i].s[f.j])
 let ms=[...new Set(f.ids.map(k=>files[k]))].flatMap(x=>cache[x]??=get('data/'+x).filter(m=>nodes[m.node]).map(m=>mesh(m,nodes))).filter(m=>f.ids.includes(m.id))
 let [x,y,z]=f.dir,b=bounds(ms.filter(m=>f.chain.includes(m.id)))
 for(let k of f.chain){
 let a=ms.filter(m=>m.id===k)
 assert(a.length,k)
 let hit=draw(a,420,Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z)),184/Math.max(42,b.span*1.24),false,'',3000,true,{center:b.center})
 assert(hit.ids.some(Boolean),k)
 }
}
console.log(count,'steps checked,',fields.length*4,'landmarks rendered')
