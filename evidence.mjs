import fs from'node:fs'
import {tours,REF}from'./dist/scenes.js'
import {paths}from'./dist/pathways.mjs'
process.chdir(new URL('./dist/',import.meta.url).pathname)
let get=f=>JSON.parse(fs.readFileSync(f+'.json')),r=get('recipes'),o=get('data/opd'),count=0,orig=get('data/nodes').nodes
for(let [i,t] of tours.entries())for(let [j,a]of t.s.entries()){
 let p=r.tours[i].s[j],op=o[t.n],d=a.nx!=null?op?.x?.[a.nx]:op?.s?.[a.n]
 if(!d)continue
 let nums=[...new Set([...(String(d.risk)+String(d.ok)+String(a.t)).matchAll(/‹([\d, ]+)›/g)].flatMap(m=>m[1].split(',').map(Number)).concat(Array.isArray(d.t)?d.t:[]))]
 let refs=nums.map(n=>op.R?.[n-1]).filter(Boolean).map(([key,url])=>url?[key,url]:[(REF[key[0]]?.[0]||key[0])+' · PDF '+key.slice(1)])
 if(refs.length){p.sources=refs;count++}
}
let risk={}
for(let [,p,,,,,ids]of paths)for(let k of ids.split(' ')){
 let target=k==='ra'?'rab':k
 if(!r.files[target])throw Error(k)
 risk[k]=[r.files[target],target]}
console.log('steps with source tags',count)
fs.writeFileSync('risk.json',JSON.stringify(risk))
fs.writeFileSync('recipes.json',JSON.stringify(r))
