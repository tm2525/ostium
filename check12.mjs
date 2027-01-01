import fs from 'node:fs'
import assert from 'node:assert/strict'
let db={},fail=[],calls=0,drawn=0
const ctx={beginPath(){},lineTo(){drawn++},moveTo(){},closePath(){},fill(){},stroke(){},fillRect(){},fillText(){},measureText(){return {width:80}},putImageData(a){assert(a.data.some(x=>x));calls++}}
const $=id=>db[id]??={classList:{toggle(){}},value:0,replaceChildren(){},append(){},pause(){},getContext:()=>ctx,selectedIndex:0,getBoundingClientRect:()=>({left:0,top:0,width:640,height:640}),setPointerCapture(){}}
globalThis.document={getElementById:$,querySelectorAll:()=>[],createElement:$}
globalThis.window=globalThis;globalThis.location={hash:'#pair'}
globalThis.ImageData=class{constructor(data){this.data=data}}
globalThis.fetch=async url=>({ok:true,json:()=>JSON.parse(fs.readFileSync('dist/'+url))})
console.error=e=>{fail.push(e);console.log(String(e).slice(0,120))}
await import('./dist/lab12.mjs')
await new Promise(r=>setImmediate(r))
for(let [tab,n] of [['toe',28],['cases',21]])for(let i=0;i<n;i++){
 let prev=calls;drawn=0;location.hash='#'+tab+'/'+i;await window.onhashchange()
 if(!$('notes').innerHTML.includes(tab==='toe'?JSON.parse(fs.readFileSync('dist/toe.json'))[i].orientation.slice(0,12):JSON.parse(fs.readFileSync('dist/operative-cards.json'))[i].anatomy.slice(0,12)))throw Error('missing study notes '+location.hash); if(fail.length||prev===calls||tab==='toe'&&!drawn)throw Error(location.hash+' '+fail[0])
 if(tab==='cases'&&i===0){$('radius').value=15;for(let tool of ['split','pull']){$(tool).onclick();$('body').onpointerdown({clientX:320,clientY:320,pointerId:2});$('body').onpointerup({clientX:350,clientY:342,pointerId:2});console.log($('feedback').textContent);$('restart').onclick()}}
 console.log(location.hash,drawn)
}
