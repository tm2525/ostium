import {project,unproject,metrics,additions,deform}from'./dist/craft.mjs'
import {paths}from'./dist/pathways.mjs'
import {mesh}from'./dist/render.mjs'
import {bounds}from'./dist/regions.mjs'
import fs from'node:fs'
import assert from'node:assert/strict'
const get=f=>JSON.parse(fs.readFileSync('dist/'+f+'.json')),nodes=Object.fromEntries(get('data/nodes').nodes.map(n=>[n.id,n])),assets=get('assets'),r=get('recipes'),books=get('chapters')
for(let [name,p,i,j,k,l,risk,ct,b] of paths){
 for(let [t,s]of [[i,j],[k,l]]){assert(r.tours[t].s[s]);assert(assets.includes('stages/'+t+'-'+s+'.webp'))}
 for(let n of risk.split(' '))assert(nodes[n],n)
 for(let code of b.split(' '))assert(books[+code[0]][+code.slice(1)])
}
for(let q of get('data/cases').flatMap(c=>c.q)){
 if(q.find)assert(assets.includes('spot/'+q.find+'.webp'))
 if(q.v?.t)assert(r.tours.find(t=>t.n===q.v.t).s[q.v.i-1])
}
let models=get('data/heart').map(o=>mesh(o,nodes));bounds(models)
for(let i of [1,3])for(let m of additions(models,nodes,i)){assert(m.v.every(Number.isFinite));assert(Math.max(...m.ix)<m.v.length/7)}
for(let i=0;i<100;i++){
 let s={center:[30,1300,1],yaw:i*.1,pitch:i*.03},p=[i,1320,44],q=project(p,s,1),b=unproject(q[0]-50,50-q[1],q[2],s)
 assert(Math.hypot(...b.map((v,i)=>v-p[i]))<1e-8)}
assert(metrics([[0,0,0],[3,0,0],[3,4,0]],true).includes('6.0 mm²'))
let m=models[0],p=Array.from(m.v.slice(0,3)),n=deform(m,{pull:{p,id:m.id,dir:[0,0,1]},force:4});assert(Math.abs(n.v[2]-m.v[2]-4)<.001)
console.log('Paths, spotters, chapters, mesh indices, projection, area and traction checks passed')
let risk=get('risk')
for(let [key,[f,id]] of Object.entries(risk)){
 assert(get('data/'+f).some(m=>m.node===id),key)
}
for(let t of r.tours)for(let a of t.s)if(a.risk)assert(a.sources?.length)
console.log('All risk structures and risk note reference tags present')
