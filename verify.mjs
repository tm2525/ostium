import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {solve} from './dist/circuit.mjs'
import {STATES} from './dist/states.js'
import {mesh} from './dist/render.mjs'
import {grasp} from './dist/tissue.mjs'
import {projected} from './dist/ppm.mjs'
import {reconstruct} from './dist/volume.mjs'
const read=s=>JSON.parse(readFileSync('dist/'+s+'.json'))
let runs=0
for(const s of Object.values(STATES))for(let pump of [0,3,6])for(let vent of [0,4])for(let balloon of [false,true]){
 const a=solve({...s.o,pump,vent,balloon})
 assert(Object.values(a.num).every(Number.isFinite))
 assert(a.num.pump<=pump+.001&&a.num.vent<=vent+.001)
 assert(a.num.edv>=a.num.esv)
 runs++
}
const n=Object.fromEntries(read('data/nodes').nodes.map(m=>[m.id,m]))
for(let m of read('data/heart').filter(o=>['p1','p2','p3','a2','lcc','rcc','ncc'].includes(o.node))){
 let a=mesh(m,n),g=grasp(a,[a.v[0]-21,a.v[1]-1318,a.v[2]-15])
 g.update([9,6,2]);assert(a.v.every(Number.isFinite))
 assert(Math.abs(Math.hypot(...[0,1,2].map(i=>a.v[i]-g.rest[i]))-9)<.001)
}
for(let [ob,x,y] of [[false,.65,.85],[true,.55,.70]])for(let [i,c] of [[x,'Severe'],[x+.01,'Moderate'],[y,'Moderate'],[y+.01,'No']])assert(projected(i*1.8,1.8,ob).includes(c))
const d=new Uint8Array(125);d[62]=255
let pts=reconstruct({d,n:[5,5,5],W:[[1,0,0],[0,1,0],[0,0,1]],o:[0,0,0],c:[2,2,2]},200)
assert.equal(pts.length,7)
for(let p of read('assets'))assert(existsSync('dist/'+p))
for(let t of read('tour'))assert(t.s.length>0)
for(let q of read('data/cases').flatMap(c=>c.q))assert(q.a||n[q.find])
console.log(runs+' model checks, mesh traction, projected PPM, volume, assets and learning checks passed')
