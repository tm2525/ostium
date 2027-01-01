import {loadSample,drawCT,ctPlane,linked,SCANS} from './ct.js'
const dot=(x,y)=>x.reduce((s,c,i)=>s+c*y[i],0),cache=new Map()
export function section(ms,p){
 const {u,b,o,size}=p,n=u.map((_,i)=>u[(i+1)%3]*b[(i+2)%3]-u[(i+2)%3]*b[(i+1)%3]),lines=[]
 for(let m of ms){
 let {v,ix}=m,segments=[],d=new Float32Array(v.length/7)
 for(let i=0;i<v.length;i+=7)d[i/7]=(v[i]-o[0])*n[0]+(v[i+1]-o[1])*n[1]+(v[i+2]-o[2])*n[2]
 for(let j=0;j<ix.length;j+=3){
 let x=ix[j],y=ix[j+1],z=ix[j+2]
 if((d[x]>=0)===(d[y]>=0)&&(d[x]>=0)===(d[z]>=0))continue
 for(let k=0;k<3;k++){
 let a=ix[j+k],c=ix[j+(k+1)%3]
 if((d[a]>=0)===(d[c]>=0))continue
 let t=d[a]/(d[a]-d[c]),q=o.map((r,i)=>v[a*7+i]*(1-t)+v[c*7+i]*t-r)
 segments.push(.5+dot(q,u)/size,.5+dot(q,b)/size)
 }}
 if(segments.length)lines.push([m,segments])
 }
 return lines
}
export function correlate(el,ms,id,lung,choose,names){
 const key=lung?'lung':'heart',N=460
 el.innerHTML='<select id=plane aria-label="Imaging view">'+Object.entries({ax:'Axial CT',cor:'Coronal CT',sag:'Sagittal CT',...lung?{}:{a4c:'Four-chamber CT',lax:'Long-axis CT',sax:'Short-axis CT'}}).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><div class=scans><div><small>Sample CT</small><canvas id=scan width=460 height=460></canvas></div><div><small>Model section</small><canvas id=model width=460 height=460></canvas></div></div><div class=minor id=level>Preparing sample CT…</div><input type=range id=at min=0 max=1000 value=500 aria-label="Plane level"><div class=pair><button id=centre>Find selection</button><button id=enlarge>Enlarge</button><a href="lab.html#'+key+'">Full CT</a></div><p class=minor>Different subjects. Estimated alignment error '+SCANS[key].fit+'. Section uses original anatomy before edits. The green line marks the model selection only.</p><div id=matches></div>'
 const $=s=>el.querySelector(s),cv=$('#model'),ctx=cv.getContext('2d'),at=$('#at'),sel=$('#plane')
 let v,raf
 function paint(){
 if(!el.isConnected||!v)return
 let k=sel.value,l=at.value/1000,p=ctPlane(v,k,l,false),P=linked(v,p)
 ctx.clearRect(0,0,N,N);$('#matches').innerHTML=''
 drawCT($('#scan'),v,p,SCANS[key].win)
 let lines=section(ms,P).sort(([a],[b])=>Number(a.id===id)-Number(b.id===id)),seen=new Set()
 for(let [m,a]of lines){
 ctx.beginPath();for(let i=0;i<a.length;i+=4){ctx.moveTo(N*a[i],N*a[i+1]);ctx.lineTo(N*a[i+2],N*a[i+3])}
 ctx.strokeStyle=m.id===id?'#56ffcf':'rgb('+m.rgb.join(',')+')';ctx.lineWidth=m.id===id?5:2.4;ctx.stroke()
 if(seen.has(m.id))continue
 seen.add(m.id);let b=document.createElement('button');b.className='chip'+(m.id===id?' on':'');b.textContent=names(m.id);b.onclick=()=>{id=m.id;choose(m.id);paint()};$('#matches').append(b)
 }
 $('#level').textContent='Plane '+Math.round(l*100)+'% · '+(seen.has(id)?names(id):'selection outside section')
 }
 function find(){
 if(!v)return
 let a=ms.find(m=>m.id===id);if(!a)return paint()
 let K=sel.value,p=linked(v,ctPlane(v,K,0,false)),q=linked(v,ctPlane(v,K,1,false)),axis=q.o.map((x,i)=>x-p.o[i])
 let b=a.mid,idx=0,min=Infinity
 for(let k=0;k<a.v.length;k+=7){let d=(b[0]-a.v[k])**2+(b[1]-a.v[k+1])**2+(b[2]-a.v[k+2])**2;if(d<min){min=d;idx=k}}
 at.value=1000*dot(b.map((x,i)=>a.v[idx+i]-p.o[i]),axis)/dot(axis,axis)
 paint()
 }
 at.oninput=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)}
 sel.onchange=find;$('#centre').onclick=find
 $('#enlarge').onclick=()=>{$('#enlarge').textContent=$('.scans').classList.toggle('large')?'Pair':'Enlarge'}
 if(!cache.has(key))cache.set(key,loadSample(key))
 cache.get(key).then(data=>{v=data;if(el.isConnected)find()}).catch(()=>{cache.delete(key);$('#level').textContent='Scan unavailable. Reconnect to load it.'})
}
