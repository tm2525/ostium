import{root,mitral,repair}from'./valves.mjs'
import{draw}from'./render.mjs'
import{unproject}from'./craft.mjs'
const $=s=>document.querySelector(s),cv=$('canvas'),ctx=cv.getContext('2d'),names={root:'Aortic root',mitral:'Mitral apparatus',repair:'Incision & repair'}
let mode,params,models,shown,solver,result,sel,yaw,pitch,zoom,center,span,hidden,drag,frame,prior,solo=false
const hands=new Map(),distance=()=>{let [a,b]=hands.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
const range=(id,label,min,max,step,unit='')=>'<label>'+label+'<output id="'+id+'V">'+params[id]+unit+'</output><input type=range id="'+id+'" data-unit="'+unit+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+params[id]+'"></label>'
const refs=[
['Master Techniques in Surgery · Cardiac Surgery, PDF 78–80. Key Questions in Cardiac Surgery, PDF 33–35.','Compare the three low hinge points with the climbing leaflet insertions. The blue basal circle is a construction. The turquoise points mark the commissures. Hide the sinuses to inspect the crown.','Aortic root anatomy and TOE','https://pmc.ncbi.nlm.nih.gov/articles/PMC4121753/','round.html#prep-0'],
['Safeguards and Pitfalls, PDF 131, 142–145. Master Techniques · Cardiac Surgery, PDF 375–382.','Trace marginal and secondary attachments from the two papillary groups. A1–A3 describe regions on one anterior leaflet. The model uses simplified posterior indentations and does not represent every chord or cleft.','Annulus and subvalvular anatomy','https://pmc.ncbi.nlm.nih.gov/articles/PMC11163248/','round.html#prep-7'],
['Safeguards and Pitfalls, PDF 145 illustrates chordal repair. This separate practice sheet has no valve-specific mechanical calibration.','The centre seam releases constraints over the chosen length. Sutures link paired vertices and approximate the two margins. The solver uses stretch and shear constraints. It omits puncture damage, tearing, friction, pressure and perfusion.','Background on position-based cutting','https://pubmed.ncbi.nlm.nih.gov/28459669/','anatomy.html?practice=1#3']]
function init(){
 mode=Object.hasOwn(names,location.hash.slice(1))?location.hash.slice(1):'root'
 let patch=mode==='repair',mv=mode==='mitral',index=patch?2:mv?1:0
 params={open:0,dilate:0,drop:0,length:18,stretch:2,tension:.8,stitches:[],pending:null}
 hands.clear();drag=null;hidden=new Set();sel='';solo=false;prior=[];zoom=1;pitch=mv?-.65:patch?.08:.36;yaw=mv?.32:0;span=patch?64:mv?58:55;center=[0,0,mv?-12:patch?0:9]
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+mode))
 $('#tag').textContent=['01 / Root geometry','02 / Leaflet support','03 / Sheet mechanics'][index];$('h1').textContent=names[mode]
 $('#brief').textContent=patch?'Tap a point on each side of the opening to place a stitch. Change approximation and compare the widest gap. Drag to rotate.':'Tap a surface to identify it. Drag to rotate, pinch to zoom. The sliders change geometry independently of pressure and flow.'
 $('#controls').innerHTML=patch?range('length','Midline incision',0,32,2,' mm')+range('stretch','Boundary extension per side',0,4,.25,' mm')+range('tension','Approximation',0,1,.05)+'<div class=row><button id=demo>Place three pairs</button><button id=undo>Undo</button><button id=clear>Clear sutures</button></div><p>Changing incision length clears the sutures.</p>':range('open','Opening fraction',0,1,.01)+range('dilate',mv?'Posterior annular expansion':'Junction radial expansion',0,6,.25,' mm')+range('drop',mv?'P2 elevation':'Right cusp descent',0,6,.25,' mm')+'<div class=row><button id=closed>Closed</button><button id=opened>Open</button><button id=expose>'+(mv?'Show chordae alone':'Remove wall')+'</button></div>'
 $('#feedback').textContent='';$('#legend').innerHTML='';$('#layers').innerHTML=''
 let [book,note,title,url,related]=refs[index]
 $('#reading').innerHTML='<small>What to look for</small><p>'+note+'</p><details open><summary>Model references</summary><p>'+book+'</p><a class=line href="'+url+'" target="_blank" rel=noopener>'+title+' ↗</a></details><a class=line href="'+related+'">Related rehearsal ↗</a>'
 for(let el of document.querySelectorAll('#controls input')){
 el.oninput=()=>{params[el.id]=+el.value;$('#'+el.id+'V').value=el.value+el.dataset.unit;if(el.id==='length'){params.stitches=[];params.pending=null;prior=[]}queue(true)}
 el.onchange=()=>queue(false)
 }
 if(patch){
 $('#demo').onclick=()=>{if(params.length<6){$('#feedback').textContent='Increase the incision to at least 6 mm for this preset.';return}
 remember();params.pending=null;let gap=Math.max(1,Math.floor(params.length/4));params.stitches=[19-gap,19,19+gap].map(j=>[j*23+2,897+j*23+2]);refresh()}
 $('#clear').onclick=()=>{remember();params.stitches=[];params.pending=null;refresh()}
 $('#undo').onclick=()=>{if(prior.length)Object.assign(params,prior.pop());refresh()}
 }else{
 $('#opened').onclick=()=>setOpen(1);$('#closed').onclick=()=>setOpen(0)
 $('#expose').onclick=()=>{hidden=hidden.size?new Set():new Set(models.filter(m=>mv?!/chordae|papillary/.test(m.id):/sinus|Interleaflet/.test(m.id)).map(m=>m.id));solo=false;sel='';layers();render()}
 }
 refresh();layers()
}
function setOpen(v){$('#open').value=v;$('#open').oninput();queue(false)}
function remember(){prior.push(structuredClone({stitches:params.stitches,pending:params.pending}))}
function queue(low){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>refresh(low))}
function refresh(low=false){
 if(mode==='repair'){
 solver=repair(params);models=solver.out
 $('#feedback').textContent=params.stitches.length+(params.stitches.length===1?' pair':' pairs')+' · widest gap '+solver.max.toFixed(2)+' model mm'+(params.pending!=null?' · tap the opposite sheet':'')
 $('#undo').disabled=!prior.length
 }else models=(mode==='root'?root:mitral)(params)
 render(low)
}
function layers(){
 if(mode==='repair')return
 let ids=[...new Set(models.map(m=>m.id))]
 $('#legend').innerHTML='<small>Identify a component</small><div>'+ids.map((id,k)=>'<button data-part="'+k+'" class="'+(sel===id?'on':'')+'">'+id+'</button>').join('')+'</div>'
 $('#legend').onclick=e=>{let k=e.target.dataset.part;if(k===undefined)return;sel=sel===ids[k]?'':ids[k];hidden.delete(ids[k]);solo=false;layers();render()}
 $('#layers').innerHTML='<div class=row><button id=isolate '+(!sel?'disabled':'')+'>'+(solo?'Restore context':'Isolate')+'</button><button id=hide '+(!sel?'disabled':'')+'>Hide</button><button id=all>Show all</button></div>'
 $('#isolate').onclick=()=>{solo=!solo;layers();render()}
 $('#hide').onclick=()=>{hidden.add(sel);sel='';solo=false;layers();render()}
 $('#all').onclick=()=>{hidden.clear();sel='';solo=false;layers();render()}
 $('#expose').textContent=hidden.size?'Restore layers':mode==='root'?'Remove wall':'Show chordae alone'
}
function render(low=false){
 let N=low?360:Math.min(1380,Math.max(810,Math.floor(cv.clientWidth*1.8)))
 shown=models.filter(m=>!hidden.has(m.id)&&(!solo||m.id===sel))
 result=draw(shown,N,yaw,pitch,zoom*184/span,false,sel,1e4,true,{center,two:true})
 cv.width=cv.height=N;ctx.putImageData(new ImageData(result.data,N,N),0,0)
 $('#caption').textContent=sel||(mode==='repair'?'Practice sheet':shown.length?'Select anatomy':'Use Show all')
}
function place(m,i,x,y){
 if(mode!=='repair'){sel=m.id;layers();render();return}
 if(!params.length||m.first===undefined){$('#feedback').textContent='Open the seam and tap the sheet beside the gap.';return}
 let N=cv.width,p=unproject((x-N/2)/result.scale,(N/2-y)/result.scale,result.depth[i],{center,yaw,pitch}),min=Infinity,key
 for(let k=m.first;k<m.first+897;k++){
 let a=solver.V[k],d=Math.hypot(...a.map((v,j)=>v-p[j]));if(d<min){min=d;key=k}}
 let r=key-m.first
 if(r%23===22||Math.abs(Math.floor(r/23)-19)>=params.length/2){$('#feedback').textContent='Choose a point alongside the incision, inside the fixed boundary.';return}
 if(params.pending!==null&&(params.pending<897)===(key<897)){$('#feedback').textContent='Select the opposite side.';return}
 if(params.stitches.flat().includes(key)){$('#feedback').textContent='That vertex already carries a stitch.';return}
 remember()
 if(params.pending===null)params.pending=key
 else{params.stitches.push([params.pending,key]);params.pending=null}
 refresh()
}
function magnify(z,low=false){zoom=Math.min(4,Math.max(.55,z));render(low)}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);hands.set(e.pointerId,[e.clientX,e.clientY]);if(hands.size===1)drag={x:e.clientX,y:e.clientY,yaw,pitch};else if(drag){drag.d=distance()||1;drag.zoom=zoom;drag.moved=true}}
cv.onpointermove=e=>{
 if(!drag||!hands.has(e.pointerId))return
 hands.set(e.pointerId,[e.clientX,e.clientY])
 if(hands.size>1)return magnify(drag.zoom*distance()/drag.d,true)
 let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(drag.d||Math.hypot(x,y)<4)return
 drag.moved=true;yaw=drag.yaw-.009*x;pitch=drag.pitch+.009*y;render(true)
}
cv.onpointercancel=()=>{drag=null;hands.clear();render()}
cv.onpointerup=e=>{
 hands.delete(e.pointerId);if(!drag||hands.size)return
 let d=drag;drag=null;if(d.moved)return render()
 let b=cv.getBoundingClientRect(),N=cv.width,x=Math.floor((e.clientX-b.left)*N/b.width),y=Math.floor((e.clientY-b.top)*N/b.height),i=y*N+x,m=shown[result.ids[i]-1]
 if(m)place(m,i,x,y)
}
cv.onwheel=e=>{e.preventDefault();magnify(zoom*Math.exp(-.001*e.deltaY))}
$('#more').onclick=()=>magnify(zoom*1.25);$('#less').onclick=()=>magnify(zoom/1.25)
for(let [k,v]of [['above',0],['side',1.57],['below',Math.PI]])$('#'+k).onclick=()=>{pitch=v;yaw=0;render()}
$('#reset').onclick=init
$('#png').onclick=()=>{
 render();let c=document.createElement('canvas'),N=c.width=cv.width;c.height=N+74;let g=c.getContext('2d');g.fillStyle='#10202e';g.fillRect(0,0,N,N+74);g.drawImage(cv,0,0);g.fillStyle='white';g.font='22px system-ui';g.fillText(names[mode]+' · '+(sel||'Teaching model'),22,N+24);g.font='15px system-ui';g.fillText('Ostium · Simplified geometry · Educational use only',22,N+54)
 let a=document.createElement('a');a.href=c.toDataURL();a.download='Ostium-'+mode+'.png';a.click()
}
window.onhashchange=init;init()
