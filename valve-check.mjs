import {root,mitral,repair} from './dist/valves.mjs'
import {shell,stl} from './dist/solid.mjs'
import {draw} from './dist/render.mjs'
import assert from 'node:assert/strict'
for(let fn of [root,mitral])for(let open of [0,.5,1])for(let drop of [0,6]){
 let ms=fn({open,dilate:drop,drop})
 for(let m of ms){assert(m.v.every(Number.isFinite));assert(m.ix.every(k=>k<m.v.length/7))}
 for(let pitch of [0,1.57,Math.PI])assert(draw(ms,210,0,pitch,3,false,'',1e4,true,{center:[0,0,0],two:true}).ids.some(Boolean))
}
let m=repair({length:0});assert(m.max<.001)
let n=repair(),k=repair({stitches:[[347,1244],[439,1336],[531,1428]]});assert(n.max>k.max)
for(let length of [0,2,18,32])for(let stretch of [0,2,4])assert(repair({length,stretch}).V.flat().every(Number.isFinite))
for(let f of [-1,1]){
let m=shell({n:[1,1,1],W:[[1,0,0],[0,2,0],[0,0,3*f]],o:[0,0,0],c:[0,0,0]},new Uint8Array([1]),0);assert.equal(m.ix.length,36);let v=new DataView(stl([m]));assert.equal(v.getUint32(80,true),12)
for(let i=84;i<v.byteLength;i+=50)assert([0,4,8].reduce((a,j)=>a+v.getFloat32(i+j,true)*v.getFloat32(i+12+j,true),0)>0)
}
console.log('Valve surface, projection, seam release, suture and STL checks passed')
