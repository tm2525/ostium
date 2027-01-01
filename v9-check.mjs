import {build} from './dist/operative.mjs'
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
fields.push(...build(get("operative")))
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
import {comparisons} from './dist/operative.mjs'
import {modify} from './dist/exposure.mjs'
import {section} from './dist/planes.mjs'
for(let [i,c] of get('operative').entries()){
 for(let [x,y] of comparisons(i))assert(tours[x].s[y])
 assert(c.url.startsWith('https://')&&c.danger&&c.relationship&&c.imaging)
 let f=fields[i+22];for(let k of f.risk)assert(cache[files[k]].find(m=>m.id===k))
}
for(let k of ['a2','rs2','ladm','n7']){
 let m=cache[files[k]].find(x=>x.id===k),p=Array.from(m.v.slice(0,3)),a={center:p,yaw:0,pitch:0}
 for(let mode of ['split','pull']){
 let q=modify(m,a,0,0,0,3,mode,8,7,10)
 assert(q.v.every(Number.isFinite));assert(q.ix.every(i=>i<q.v.length/7));assert(q.v.some((x,i)=>x!==m.v[i]))
 }
 let l=section([m],{u:[1,0,0],b:[0,0,1],o:bounds([m]).center,size:150})
 assert(l.length&&l[0][1].every(Number.isFinite))
}
console.log('Comparison links, adjacent structures, section intersections, incision and traction passed')
