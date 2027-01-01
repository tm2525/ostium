import {mesh,draw} from './render.mjs'
import {section} from './planes.mjs'
import {bounds} from './regions.mjs'
import {modify} from './exposure.mjs'
import {targets,slice,plus,mid} from './spatial.mjs'
import {project} from './craft.mjs'
const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const get=async f=>{let r=await fetch(f+'.json');if(!r.ok)throw Error(f);return r.json()}
const link=a=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(a.url)+'">'+esc(a.title)+' ↗</a>'+(a.note?'<p>'+esc(a.note)+'</p>':'')
const option=(v,t)=>'<option value="'+v+'">'+esc(t)+'</option>'
const cache=new Map(),base='rab raa svcj ivcj ias fossa lab laa rvin rvap rvout modb apmr ppmr spmr alpm pmpm memb chm annm atl ptl stl cht annt rcc lcc ncc anna stj pvla pvra pvp trigr trigl lm cx ladp rcap a1 a2 a3 p1 p2 p3 curt arch dta bca lcca lsa pt rpa lpa svc ivc lspv lipv rspv ripv aot aotr aotl aotn'.split(' ').concat(Array.from({length:17},(_,i)=>'lv'+(i+1)))
let toe,cards,files,by,links,echo,k,focus,orig,ms,seq=0,selected='',mode='orbit',solo=false,labels=true,undo=[],cam={},hit,drag,ready=false
const cv=$('body'),other=$('plane'),cams=[[0,.12],[Math.PI,0],[0,1.45],[-1.57,.2],[1.57,.2],[-1,.47]]
async function objects(id){
 if(!cache.has(id))cache.set(id,get('data/'+id).then(os=>os.filter(o=>by[o.node]).map(o=>mesh(o,by))).catch(e=>{cache.delete(id);throw e}))
 return cache.get(id)
}
function button(id,fn){$(id).onclick=fn}
function chips(ids){
 $('chips').replaceChildren()
 for(let id of new Set(ids)){
 let el=document.createElement('button');el.textContent=by[id]?.n||id;el.className=selected===id?'on':'';el.onclick=()=>select(id);$('chips').append(el)
 }
}
function select(id){selected=selected===id?'':id;$('feedback').textContent=by[selected]?.n||'';paint()}
function view(list){return list.filter(m=>!solo||focus.includes(m.id))}
function model(canvas,list,N){
 let eye=cam.eye,key=[seq,N,cam.yaw,cam.pitch,cam.zoom,eye,selected,solo,$('cut').value].join('|')
 if(echo&&canvas.last?.key===key){canvas.getContext('2d').putImageData(canvas.last.image,0,0);return canvas.last.hit}
 let result=draw(list,N,cam.yaw,cam.pitch,184*cam.zoom/cam.span,false,selected,+$('cut').value===100?3000:+$('cut').value,true,{center:cam.center,eye,material:true,two:true,studio:true})
 canvas.width=canvas.height=N
 let image=new ImageData(result.data,N,N),frame={...result,N,list}
 canvas.getContext('2d').putImageData(image,0,0)
 canvas.last=echo?{image,key,hit:frame}:null
 return frame
}
function label(ctx,x,y,text){
 ctx.font='bold 20px system-ui';let w=ctx.measureText(text).width
 x=Math.max(9,Math.min(x,630-w));y=Math.max(26,Math.min(y,629))
 ctx.fillStyle='#08141ced';ctx.fillRect(x-5,y-20,w+10,27);ctx.fillStyle='#fff';ctx.fillText(text,x,y)
}
function paint(low=false){
 if(!ready)return
 let N=low?295:640,list=view(ms)
 hit=model(cv,list,N)
 if(!echo){
 if(!low)model(other,view(orig),N)
 chips(focus)
 if(labels&&!low){
 let ctx=cv.getContext('2d'),seen=[]
 for(let m of list.filter(m=>focus.includes(m.id)).sort((a,b)=>Number(b.id===selected)-Number(a.id===selected))){
 let i=list.indexOf(m)+1,j=hit.ids.indexOf(i)
 if(j===-1||seen.length>=6)continue
 let x=j%N,y=Math.floor(j/N)+17
 if(seen.some(p=>Math.abs(p-y)<31))continue
 label(ctx,x,y,by[m.id].n);seen.push(y)
 }}
 return
 }
 if(low)return
 let angle=+$('angle').value,level=+$('level').value
 $('angleText').textContent=angle+'°';$('levelText').textContent=level+' mm'
 let P=slice(ms,k,angle-mid(toe[k].angle),level),lines=section(list,P),ctx=cv.getContext('2d')
 let xy=q=>{let [x,y,z]=project(q,cam,hit.scale),f=cam.eye?cam.eye/(cam.eye-z):1;return [320+(x-50)*f,320+(y-50)*f]}
 ctx.beginPath()
 for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])ctx.lineTo(...xy(plus(plus(P.o,P.u,a*P.size/2),P.b,b*P.size/2)))
 ctx.closePath();ctx.fillStyle='#70edd526';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#91f6de';ctx.stroke()
 other.width=other.height=640
 let g=other.getContext('2d'),seen=[],ids=[]
 for(let [m,A] of lines.sort(([a],[b])=>Number(a.id===selected)-Number(b.id===selected))){
 let active=m.id===selected,colour=active?'#ffcd74':focus.includes(m.id)?'#8cf9d7':'rgb('+m.rgb.join(',')+')'
 g.beginPath();ctx.beginPath()
 let proj=(x,y)=>xy(plus(plus(P.o,P.u,(x-.5)*P.size),P.b,(y-.5)*P.size))
 let inside=false
 for(let j=0;j<A.length;j+=4){
 let x=A[j],y=A[j+1],u=A[j+2],v=A[j+3]
 if(x<0||x>1||y<0||y>1)continue
 inside=true;g.moveTo(x*N,y*N);g.lineTo(u*N,v*N)
 ctx.moveTo(...proj(x,y));ctx.lineTo(...proj(u,v))
 }
 if(!inside)continue
 ids.push(m.id);g.strokeStyle=colour;g.lineWidth=active?6:3;g.stroke()
 ctx.strokeStyle=active?colour:'#b8ffe9a6';ctx.lineWidth=active?4:1.1;ctx.stroke()
 }
 if(labels){
 for(let [m,A] of lines.slice().reverse()){
 if(!ids.includes(m.id)||(!focus.includes(m.id)&&m.id!==selected)||seen.some(a=>a[0]===m.id))continue
 for(let j=0;j<A.length;j+=8){
 let x=A[j]*N,y=A[j+1]*N
 if(x<10||x>630||y<28||y>610||seen.some(a=>Math.abs(a[1]-y)<33))continue
 label(g,x,y,by[m.id].k||by[m.id].n);seen.push([m.id,y]);break
 }}}
 chips(ids.sort((a,b)=>Number(focus.includes(b))-Number(focus.includes(a))))
 $('feedback').textContent=(selected?by[selected].n+(ids.includes(selected)?' · ':' outside section · '):'')+new Set(ids).size+' structures intersected'
}
function tool(id){mode=id;for(let v of ['orbit','pull','split'])$(v).classList.toggle('on',id===v)
 $('hint').textContent=echo?'Rotate the model by dragging. The mint plane and the section use the same coordinates. Tap a structure or a name to highlight it.':({orbit:'Start with the case structures isolated. Choose All layers for context. Drag the left model to orbit both views. Tap a surface to identify it.',pull:'Drag a surface on the left and release to deform it. Travel is limited to 9 model mm. The right side preserves baseline anatomy.',split:'Tap a surface on the left for a local vertical slit. Rotate first to orient the cut. Undo removes the latest edit.'})[id]}
function reset(){
 let [yaw,pitch]=cams[$('access').selectedIndex],scope=$('access').selectedIndex>=3
 cam={yaw,pitch,center:cam.center,span:cam.span,zoom:1,eye:scope?Math.max(220,cam.span*1.8):0}
 $('cut').value=100;paint()
}
function update(){ $('undo').disabled=!undo.length;$('restart').disabled=ms===orig;paint() }
function down(ev){
 if(!ready||drag)return
 cv.setPointerCapture(ev.pointerId)
 let rect=cv.getBoundingClientRect(),scale=Math.min(rect.width,rect.height),x=Math.floor(((ev.clientX-rect.left-rect.width/2)/scale+.5)*hit.N),y=Math.floor(((ev.clientY-rect.top-rect.height/2)/scale+.5)*hit.N)
 let h=y*hit.N+x,z=hit.depth[h],m=hit.list[hit.ids[h]-1]
 if(x<0||y<0||x>=hit.N||y>=hit.N)m=null
 drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,yaw:cam.yaw,pitch:cam.pitch,m,z,X:x-hit.N/2,Y:hit.N/2-y,scale:hit.scale,unit:hit.N/scale}
}
cv.onpointerdown=down
cv.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(mode==='orbit'){cam.yaw=drag.yaw-dx*.012;cam.pitch=Math.max(-1.55,Math.min(1.55,drag.pitch+dy*.012));paint(true)}
 else if(mode==='pull'&&drag.m)$('feedback').textContent='Release to retract '+by[drag.m.id].n
}
cv.onpointercancel=()=>{drag=null;paint()}
cv.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id)return
 let d=drag;drag=null
 let dx=e.clientX-d.x,dy=e.clientY-d.y
 if(!d.m||mode==='orbit'||(mode==='pull'&&Math.hypot(dx,dy)<3)){
 if(d.m&&Math.hypot(dx,dy)<4)select(d.m.id);else paint();return
 }
 let factor=cam.eye?1-d.z/cam.eye:1
 let next=modify(d.m,cam,d.X/d.scale*factor,d.Y/d.scale*factor,d.z,d.scale,mode,dx*d.unit*factor,dy*d.unit*factor,+$('radius').value)
 next.bounds=null;undo.push(ms);if(undo.length>10)undo.shift()
 ms=ms.map(m=>m===d.m?next:m);$('feedback').textContent=by[next.id].n+' · '+(mode==='pull'?'retracted':'slit applied');update()
}
async function show(){
 cv.last=null;hit=null;ms=orig=null;undo=[];
 let token=++seq;ready=false;drag=null;stopVideos()
 let [tab,num]=location.hash.slice(1).split('/')
 if(!['cases','pair','toe'].includes(tab))tab='toe'
 echo=tab==='toe';let paired=tab==='pair'
 document.querySelectorAll('nav a').forEach(el=>el.classList.toggle('on',el.hash.startsWith('#'+tab)))
 $('picker').hidden=paired;$('desk').hidden=true;$('compare').hidden=!paired;$('wait').hidden=paired
 if(paired)return
 $('wait').textContent='Loading anatomical surfaces…'
 const topics=echo?toe:cards
 k=topics[+num]?+num:0
 $('topic').innerHTML=topics.map((a,i)=>option(i,echo?(i+1)+' · '+a.level+' · '+a.name:a.group+' / '+a.title)).join('')
 $('topic').value=k
 const go=i=>location.hash=tab+'/'+((i+topics.length)%topics.length)
 $('topic').onchange=e=>go(+e.target.value)
 button('prev',()=>go(k-1));button('next',()=>go(k+1))
 let a=topics[k]
 focus=(echo?targets[k]:a.focus).split(' ')
 let sources=[...new Set(focus.map(id=>files[id]).concat(echo?['heart','vessels']:[]))]
 for(let name of cache.keys())if(!sources.includes(name))cache.delete(name)
 const parts=(await Promise.all(sources.map(objects))).flat()
 if(token!==seq)return
 let ids=new Set([...base,...focus])
 orig=parts.filter(m=>ids.has(m.id));ms=orig;undo=[];solo=!echo;selected='';labels=true
 $('feedback').textContent='';$('solo').textContent=solo?'All layers':'Isolate';$('names').textContent='Hide labels'
 $('probe').hidden=!echo;$('edit').hidden=echo
 $('left').textContent=echo?'01 / Spatial plane':'01 / Rehearsal'
 $('right').textContent=echo?'02 / Mesh section':'02 / Baseline'
 $('angle').value=echo?mid(a.angle):0;$('level').value=0
 let target=bounds(ms.filter(m=>focus.includes(m.id)))
 cam.center=echo?slice(ms,k,0,0).o:target.center
 cam.span=echo?200:Math.min(330,Math.max(target.span*1.25,74))
 $('access').selectedIndex=echo?0:([12,13,14].includes(k)?3:k===15?4:a.group==='Arch'?2:a.group==='Mitral'?1:0)
 $('notes').innerHTML=(echo?'<small>'+esc(a.level)+' · '+esc(a.angle)+'</small><h1>'+esc(a.name)+'</h1><p>'+esc(a.landmarks)+'</p><p>'+esc(a.orientation||'')+'</p><a href="skills.html#echo/'+k+'">Animated teaching diagram ↗</a><p class=warn>Landmark-based approximate plane. The angle is relative to this preset. This is a mesh intersection, without acoustic simulation or patient registration. Camera rotation is independent.</p>':'<small>'+esc(a.group)+'</small><h1>'+esc(a.title)+'</h1><p>'+esc(a.anatomy||'')+'</p><ol>'+a.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><p class=warn>Illustrative models. Scope presets change camera perspective only. Local mesh editing does not simulate tissue failure, flow or injury. Some models combine normal and variant surfaces.</p>')+
 '<h2>Watch for</h2><p>'+esc(a.pitfall)+'</p><details><summary>'+esc(a.question)+'</summary><p>'+esc(a.answer)+'</p></details><h2>'+(echo?'Clinical examples & references':'Sources')+'</h2>'+(echo?links[k].map(link).join('')+link({title:a.source,url:a.url})+'<a href="audit.html#toe/'+k+'">Review this entry →</a>':a.sources.map(link).join('')+'<a href="audit.html#cases/'+k+'">Review this rehearsal →</a>')+'<a href="#pair">Compare repair studies →</a>'
 $('desk').hidden=false;$('wait').hidden=true;ready=true;tool('orbit');reset()
 $('undo').disabled=$('restart').disabled=true
}
for(let id of ['orbit','pull','split'])button(id,()=>tool(id))
button('undo',()=>{ms=undo.pop()||orig;$('feedback').textContent='Last change removed';update()})
button('restart',()=>{ms=orig;undo=[];$('feedback').textContent='Baseline restored';update()})
button('layout',()=>{let stacked=$('pairpanels').classList.toggle('full');$('layout').textContent=stacked?'Side by side':'Stack views'})
button('home',reset);$('access').onchange=reset
button('solo',()=>{solo=!solo;$('solo').textContent=solo?'All layers':'Isolate';paint()})
button('names',()=>{labels=!labels;$('names').textContent=labels?'Hide labels':'Show labels';paint()})
for(let [id,f] of [['smaller',.8],['bigger',1.25]])button(id,()=>{cam.zoom=Math.max(.35,Math.min(cam.zoom*f,4));paint()})
for(let id of ['angle','level','cut']){
 let ticket
 $(id).oninput=()=>{cancelAnimationFrame(ticket);ticket=requestAnimationFrame(()=>paint())}
}
const videos=[$('before'),$('after')],urls=[]
function stopVideos(){videos.forEach(v=>v.pause());$('pairplay').textContent='Play together'}
function sync(t){$('pairtime').value=t*1000;$('pct').textContent=Math.round(t*100)+'%'}
function seek(t){sync(t);videos.forEach(v=>{if(Number.isFinite(v.duration))v.currentTime=v.duration*t})}
$('pairtime').oninput=e=>{stopVideos();seek(+e.target.value/1000)}
document.querySelectorAll('input[type=file]').forEach((el,i)=>el.onchange=()=>{
 let f=el.files[0];if(!f)return
 stopVideos();if(urls[i])URL.revokeObjectURL(urls[i])
 videos[i].src=urls[i]=URL.createObjectURL(f);el.value=''
 videos[i].onloadedmetadata=()=>{seek(0);$('pairmsg').textContent='Linked by relative duration only. Check phase and loading conditions independently.'}
 videos[i].onerror=()=>{$('pairmsg').textContent='Unsupported video. Use a browser-compatible teaching clip.'}
})
button('clear',()=>{stopVideos();videos.forEach((v,i)=>{v.onerror=v.onloadedmetadata=null;v.removeAttribute('src');v.load();if(urls[i])URL.revokeObjectURL(urls[i]);v.playbackRate=1});urls.length=0;sync(0);$('pairmsg').textContent='Videos cleared.'})
button('pairplay',async()=>{
 if(videos.some(v=>!v.paused))return stopVideos()
 if(!videos.every(v=>Number.isFinite(v.duration)&&v.duration>0)){$('pairmsg').textContent='Select two playable videos first.';return}
 seek(+$('pairtime').value>=999?0:+$('pairtime').value/1000)
 try{let max=Math.max(...videos.map(v=>v.duration));for(let v of videos)v.playbackRate=v.duration/max
 await Promise.all(videos.map(v=>v.play()));$('pairplay').textContent='Pause both'
 }catch{stopVideos();$('pairmsg').textContent='Use the linked slider for clips of very different lengths.'}
})
videos[0].ontimeupdate=()=>{if(videos[0].duration)sync(videos[0].currentTime/videos[0].duration)}
videos[0].onended=stopVideos
function fail(e){console.error(e);$('wait').hidden=false;$('wait').textContent='Unable to load this study. Check your connection and reload.'}
async function start(){
 let nodes,recipes
 ;[toe,cards,recipes,nodes,links]=await Promise.all(['toe','operative-cards','recipes','data/nodes','cine-links'].map(get))
 by=Object.fromEntries(nodes.nodes.map(o=>[o.id,o]));files=recipes.files
 $('pairlinks').innerHTML='<h2>Published case comparisons</h2>'+[...new Map(links.flat().filter(a=>a.title.startsWith('Before and after')||a.title.startsWith('Bicuspid')).map(a=>[a.url,a])).values()].map(link).join('')
 window.onhashchange=()=>show().catch(fail);await show()
}
start().catch(fail)
