import {regions,baseFiles,group} from './dist/regions.mjs'
import {mesh,draw} from './dist/render.mjs'
import {bounds} from './dist/regions.mjs'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {grow,occupancy,raster,world,voxel} from './dist/masks.mjs'
const read=f=>JSON.parse(readFileSync('dist/data/'+f+'.json')),n=Object.fromEntries(read('nodes').nodes.map(o=>[o.id,o]))
const parts=baseFiles.flatMap(file=>read(file).map(o=>{let m=mesh(o,n);m.file=file;m.type=group(m);m.path=[];for(let id=m.id;id;id=n[id].p)m.path.push(id);return m}))
const cat=JSON.parse(readFileSync('dist/catalogue.json'))
for(let [i,r] of regions.entries()){
 let p=parts.filter(m=>r.files.includes(m.file)&&r.accept(m)),b=bounds(p),span=r.span||b.span
 assert(p.length)
 for(let m of p)assert(cat[m.id].views.includes(i))
 let d=draw(p,260,r.yaw,r.pitch,184/span,false,'',999,true,{center:r.center||b.center,crop:i===0})
 let visible=d.ids.reduce((s,a)=>s+!!a,0)
 assert(visible>30,r.title)
 console.log(i,r.title,p.length,visible)}
assert(Object.values(cat).every(o=>o.views.length))
let d=new Uint8Array(125);d[62]=240;d[63]=240;d[112]=240
let v={d,n:[5,5,5],W:[[1,0,0],[0,2,0],[0,0,3]],V:[[1,0,0],[0,.5,0],[0,0,1/3]],o:[1,2,3]}
let p=world(v,[2,2,2]);assert.deepEqual(voxel(v,p),[2,2,2])
assert.deepEqual(occupancy(v,grow(v,p,10,10)),{count:2,ml:.012})
assert.equal(occupancy(v,grow(v,p,10,.5)).count,1)
for(let i of [1,2]){
let j=read(i==1?'x_rct':'x_rcl'),model=read('x_pt'+i),[a,b,c]=j.s,v={n:j.n,o:j.o,W:[[a,0,0],[0,0,c],[0,-b,0]],V:[[1/a,0,0],[0,0,-1/b],[0,1/c,0]]}
for(let id of ['root','aot','arch','dta','svc',...(i==1?['lv','ivs','rv','ra','lab','laa']:['rul','rml','rll','lul','lll','heartw'])]){
let mask=raster(v,model,[id]);assert(mask.some(Boolean),id)}}
console.log('Atlas and mask checks passed')
