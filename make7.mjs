import fs from 'node:fs'
import {execFileSync}from'node:child_process'
import{root,mitral,repair}from'./dist/valves.mjs'
import{draw}from'./dist/render.mjs'
for(let [key,list,pitch,yaw,z,span] of [['a',root(),.36,0,9,55],['b',mitral(),-.65,.32,-12,58],['c',repair({stitches:[[347,1244],[439,1336],[531,1428]]}).out,.08,0,0,64]]){
 let {data}=draw(list,810,yaw,pitch,184/span,false,'',1e4,true,{center:[0,0,z],two:true})
 execFileSync('convert',['-size','810x810','-depth','8','rgba:-','-background','#192d3c','-alpha','remove','-resize','320x320','/tmp/'+key+'.jpg'],{input:data})
}
