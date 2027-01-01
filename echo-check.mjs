import fs from 'node:fs'
import assert from 'node:assert/strict'
import {diagram} from './dist/echo-map.mjs'
const els={},$=s=>els[s]??={replaceChildren(){},getContext(){return {putImageData(){}}}}
globalThis.document={querySelector:$,querySelectorAll:()=>[]}
globalThis.window=globalThis
globalThis.history={replaceState(){}}
globalThis.location={hash:'#echo'}
globalThis.fetch=async url=>({ok:true,json:()=>JSON.parse(fs.readFileSync('dist/'+url))})
globalThis.matchMedia=()=>({matches:true})
globalThis.cancelAnimationFrame=()=>{}
globalThis.ImageData=class{constructor(data){assert(data.some(x=>x>0));this.data=data}}
await import('./dist/skills.mjs')
await new Promise(r=>setImmediate(r))
let all=new Set()
for(let j=0;j<28;j++){
 $('#view').onchange({target:{value:j}})
 let svg=$('#map').innerHTML
 assert(svg.includes('<svg')&&!svg.includes('NaN'))
 assert(!diagram(j,0,false,0).includes('<text'))
 assert(svg!==diagram(j,.5,true,0))
 all.add(svg)
 await $('#model').ontoggle({target:{open:true}})
 assert.equal($('#organ').width,520)
 $('#organ').width=0
}
assert.equal(all.size,28)
console.log('28 distinct maps, label hiding, phase changes and 3D render calls passed')
