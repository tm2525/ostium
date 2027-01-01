const CACHE='ostium-assets-v4'
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),base=new URL(self.registration.scope),path=url.pathname.slice(base.pathname.length)
 if(req.method!='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(base.pathname)||!/^\/(?:[a-z0-9_.-]+|(?:data|vendor|plates|stages|spot)\/[a-z0-9_./-]+)?$/i.test('/'+path))return
 // Online requests always respect the server response, including authentication failures.
 event.respondWith(fetch(req).catch(async()=>{
 let c=await caches.open(CACHE),r=await c.match(new URL(path||'index.html',base).href)
 if(!r&&await caches.has('ostium-assets-v3'))r=await (await caches.open('ostium-assets-v3')).match(new URL(path||'index.html',base).href)
 return r||new Response('This view was not downloaded for offline study.',{status:503})
 }))
})
