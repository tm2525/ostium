import {ultrasound} from './dist/cine.mjs'
import {motion} from './dist/motion.mjs'
import {diseases} from './dist/diseases.mjs'
import {mesh,draw} from './dist/render.mjs'
import {bounds} from './dist/regions.mjs'
import {split} from './dist/exposure.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
function clip(rgb=false,planar=false){
 let data=Array(128).fill(0),str=s=>Array.from(Buffer.from(s)),us=n=>[n&255,n>>8],tag=(g,t,vr,d)=>{if(d.length%2)d.push(32);data.push(...us(g),...us(t),...str(vr),...(vr==='OB'?[0,0,...us(d.length),0,0]:us(d.length)),...d)}
 data.push(...str('DICM'));tag(2,16,'UI',str('1.2.840.10008.1.2.1'));tag(8,96,'CS',str('US'))
 for(let [t,v] of [[2,rgb?3:1],[6,+planar],[16,1],[17,2],[256,8],[257,8],[259,0]])tag(40,t,'US',us(v))
 tag(40,4,'CS',str(rgb?'RGB':'MONOCHROME2'));tag(40,8,'IS',str('2'));tag(32736,16,'OB',rgb?[1,2,3,4,5,6,7,8,9,10,11,12]:[1,2,3,4])
 return new Uint8Array(data)
}
for(let [rgb,planar,out] of [[false,false,[3,3,3,255]],[true,false,[7,8,9,255]],[true,true,[7,9,11,255]]]){
 let c=ultrasound(clip(rgb,planar));assert.equal(c.count,2)
 await c.render({createImageData:()=>({data:new Uint8Array(8)}),putImageData:d=>assert.deepEqual([...d.data.slice(0,4)],out)},1)
}
assert.throws(()=>ultrasound(clip().slice(0,-2)))
const get=x=>JSON.parse(fs.readFileSync('dist/'+x+'.json')),nodes=Object.fromEntries(get('data/nodes').nodes.map(x=>[x.id,x])),{files,tours}=get('recipes'),cache={}
for(let [,i,steps]of diseases)for(let j of steps){
 let s=tours[i].s[j],ms=[...new Set(s.ids.map(k=>files[k]))].flatMap(f=>cache[f]??=get('data/'+f).filter(m=>nodes[m.node]).map(m=>mesh(m,nodes))).filter(m=>s.ids.includes(m.id))
 let focus=ms.filter(m=>{for(let k=m.id;k;k=nodes[k].p)if(k===s.sel)return true})
 assert(focus.length,s.n)
 let {center,span}=bounds(focus)
 let r=draw(focus,240,.25,.2,184/span,false,'',3000,true,{center,eye:span})
 assert(r.ids.some(Boolean),s.sel)
}
for(let m=0;m<3;m++)for(let t of [0,.1,.23,.57,.84,1]){
 let {list,center,span}=motion(m,t)
 let a=draw(list,300,.3,.4,184/span,false,'',3000,true,{center,two:true});assert(a.ids.some(Boolean))
}
assert.equal(get('toe').length,28);assert.equal(get('evidence').length,47)
for(let a of [...get('toe'),...get('evidence')])assert(a.url.startsWith('https://'))
console.log('Native ultrasound cine, invalid input, disease targets, perspective rendering, motion and evidence checks passed.')
import {refine} from './dist/surface.mjs'
let m=cache.heart.find(m=>m.id==='a2'),r=refine(m)
assert(r.ix.length===4*m.ix.length&&r.v.every(Number.isFinite)&&r.ix.every(x=>x<r.v.length/7))
let q=split(m,Array.from(m.v.slice(0,3)),8,[1,0,0])
assert(q.v.length/7<q.ix.length)
console.log('Surface tessellation and shared incision vertices passed')
