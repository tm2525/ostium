import fs from 'node:fs'
import assert from 'node:assert/strict'
let dom={},cache={}
const get=id=>dom[id]??={style:{},value:'',before(){},after(){},scrollIntoView(){}}
globalThis.document={querySelector:get,createElement:get}
globalThis.history={replaceState(){}}
globalThis.location={hash:'#op/0/7'}
globalThis.fetch=async url=>({ok:true,json:()=>JSON.parse(fs.readFileSync('dist/'+url.split('?')[0]))})
globalThis.localStorage={getItem:()=>JSON.stringify(cache),setItem:(key,x)=>cache=JSON.parse(x)}
cache['op/0/7']={status:'Reviewer checked',notes:'old notes'}
await import('./dist/audit.mjs')
await new Promise(r=>setImmediate(r))
assert.match(get('#record').innerHTML,/Prior note retained/)
assert.match(get('#record').innerHTML,/0.55/)
get('#alias').value='test';get('#notes').value='test';get('#stage').value='Needs correction';get('#save').onclick()
assert(!get('#record').innerHTML.includes('Prior note retained'))
assert.equal(cache['op/0/7'].status,'Needs correction')
for(const [filter,n] of [['gap',7],['numeric',1096],['node',1644],['procedure',130],['op',1780],['cases',21],['toe',28]]){
 get('#coverage').value=filter;get('#coverage').onchange();assert.equal(get('#count').textContent,n+' matches')
}
console.log('Record selection, stale notes, save and filters passed')
