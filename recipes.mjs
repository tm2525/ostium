import fs from 'node:fs'
import {tours,views,depth} from './dist/scenes.js'
process.chdir(new URL('./dist/',import.meta.url).pathname)
let get=f=>JSON.parse(fs.readFileSync('data/'+f+'.json')),nodes=Object.fromEntries(get('nodes').nodes.map(n=>[n.id,n])),files={},paths={},op=get('opd')
for(let f of fs.readdirSync('data').filter(f=>/^(heart|vessels|lungs|branches|mediastinum|wall|extras|x_(?!pt|rc))/.test(f)).map(f=>f.split('.')[0])){
 let a=get(f);if(!Array.isArray(a))continue
 for(let o of a){
 let id=o.node;if(!nodes[id]||!o.d||!o.lo)continue
 files[id]=f;let p=paths[id]=[]
 for(let i=id;i&&nodes[i]&&!p.includes(i);i=nodes[i].p)p.push(i)
 if(/^[rl]s\d+[bav]$/.test(id))p.push('@branches','@'+id[0].toUpperCase())
 }}
let list=Object.keys(files),k=0,seen=new Set()
const arr=x=>Array.isArray(x)?x:x?[x]:[]
const result=tours.map(({n,h,d,s})=>({n,h,d,s:s.map(a=>{
let v=a.v?views.flatMap(x=>x[1]).find(x=>x.n===a.v):a.i!=null?depth[a.i]:a
let match=(id,x)=>arr(x).some(k=>paths[id].includes(k)),hot=[a.sel,...arr(a.hot)].filter(Boolean)
let ids=list.filter(id=>hot.includes(id)||match(id,v.show)&&!match(id,v.hide)&&(!match(id,v.ghost)||match(id,hot)))
if(!ids.length)throw Error(n)
ids.forEach(i=>seen.add(i))
let o=op[n],detail=a.nx!=null?o?.x?.[a.nx]:o?.s?.[a.n]
if(detail?.risk)k++
return {n:a.n,t:a.t,sel:a.sel,ids,focus:arr(v.focus),dir:v.dir,risk:detail?.risk,ok:detail?.ok}
})}))
console.log(list.length,seen.size,k)
fs.writeFileSync('recipes.json',JSON.stringify({files,tours:result}))
