import{options}from'./dist/scan-options.mjs'
import {shell,stl}from'./dist/solid.mjs'
import {raster}from'./dist/masks.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>JSON.parse(fs.readFileSync('./dist/data/'+f+'.json'))
for(let i of [1,2]){
let j=read(i==1?'x_rct':'x_rcl'),model=read('x_pt'+i),[a,b,c]=j.s,v={n:j.n,o:j.o,c:[0,0,0],W:[[a,0,0],[0,0,c],[0,-b,0]],V:[[1/a,0,0],[0,0,-1/b],[0,1/c,0]]}
for(let [name,id] of options(i===1?'heart':'lung')){
let mask=raster(v,model,id.split(' ')),m=shell(v,mask,3);assert(m.v.every(Number.isFinite));assert(m.ix.every(k=>k<m.v.length/7));let b=stl([m]);assert.equal(b.byteLength,84+m.ix.length/3*50);console.log(i,id,m.ix.length/3)}}
