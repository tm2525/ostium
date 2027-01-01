export function downloads(el){
if(!el)return
el.innerHTML='<h3>Offline study</h3><p>Store a copy of the teaching material on this browser, including the sample CTs. About 129 MB. Use a private device because anyone with this browser profile may be able to access the copy offline. Imported scans and your textbooks are excluded.</p><button id=lite>Study only · 14 MB</button> <button id=offline>Full · 129 MB</button> <button id=forget>Remove copy</button><p id=cacheState aria-live=polite></p>'
let lite=el.querySelector('#lite'),save=el.querySelector('#offline'),remove=el.querySelector('#forget'),msg=el.querySelector('#cacheState'),name='ostium-assets-v4'
if(!('serviceWorker' in navigator&&'caches' in window)){lite.disabled=save.disabled=remove.disabled=true;msg.textContent='Offline storage is unavailable in this browser.';return}
caches.has(name).then(async exists=>{if(exists&&await (await caches.open(name)).match('./index.html'))msg.textContent='Offline copy on this device.'}).catch(()=>{})
lite.onclick=save.onclick=async e=>{
 let small=e.target===lite;
 lite.disabled=save.disabled=remove.disabled=true;msg.textContent='Checking browser storage…'
 let last='';try{
 await navigator.serviceWorker.register('./offline.js')
 await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,12000))])
 let res=await fetch('assets.json'),files=await res.json(),cache=await caches.open(name),i=0
 if(small)files=files.filter(p=>!p.startsWith('vendor/')&&(!p.startsWith('data/')||['data/nodes.json','data/opd.json','data/cases.json'].includes(p)))
for(let p of files){last=p;
 let r=await fetch(p=='index.html'?'./':p,{cache:'reload'})
 if(!r.ok||r.redirected||(!p.endsWith('.html')&&r.headers.get('Content-Type')?.includes('text/html')))throw Error()
 await cache.put(p,r);msg.textContent='Saved '+(++i)+' of '+files.length+' assets'}
 if(!small)await caches.delete('ostium-assets-v3');msg.textContent=small?'Ready for offline study. Use Operate, Learn, Cases and Reading. Models and external links require a connection.':'Ready for offline study. External articles require a connection.'
 }catch(e){msg.textContent='Copy incomplete at '+last+'. '+e.name+'. Check free space and browser support, then retry.'}finally{lite.disabled=save.disabled=remove.disabled=false}}
remove.onclick=async()=>{await caches.delete(name);await caches.delete('ostium-assets-v3');msg.textContent='Offline teaching copy removed.'}
}
