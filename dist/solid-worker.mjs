import{shell}from'./solid.mjs'
self.onmessage=e=>{try{let {v,mask,cycles}=e.data,m=shell(v,mask,cycles);postMessage({m},[m.v.buffer,m.ix.buffer])}catch(err){postMessage({error:err.message})}}
