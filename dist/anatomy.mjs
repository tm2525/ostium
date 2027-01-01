import {project,unproject,metrics,deform,additions} from './craft.mjs'
import {paths} from './pathways.mjs'
let query=new URLSearchParams(location.search),course=paths[Number(query.get('path')??-1)],overlay=[],currentKey=''
import {mesh,draw} from './render.mjs'
import {regions,baseFiles,group,hues,bounds,coarse} from './regions.mjs'
const $=s=>document.querySelector(s),canvas=$('canvas'),tags=$('#tags'),fetchFile=async f=>{let r=await fetch('data/'+f+'.json');if(!r.ok)throw Error(f);return r.json()},clean=t=>String(t||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replace(/‹[^›]*›/g,''),button=(id,n)=>'<button data-action="'+id+'">'+clean(n)+'</button>'
let catalogue={},nodes={},files={},models=[],visible=[],view=0,state,history=[],result,frame,seq=0,measuring=false,points=[],quiz='',status='',answered=0,previous='',labels=true,available=[],hiddenMode=false
const palette=m=>'rgb('+m.rgb.join(',')+')'
function path(id){let p=[];while(id&&nodes[id]&&!p.includes(id)){p.push(id);id=nodes[id].p}return p}
function load(f){return files[f]??=fetchFile(f).then(arr=>arr.filter(o=>nodes[o.node]).map(o=>{let m=mesh(o,nodes);if(hues[m.col])m.rgb=hues[m.col];m.file=f;m.path=path(m.id);m.type=group(m);return m})).catch(e=>{delete files[f];throw e})}
function reset(){let r=regions[view],b=bounds(models);state={center:r.center||b.center,span:r.span||b.span,yaw:r.yaw,pitch:r.pitch,zoom:1,off:[],only:'',sel:'',section:false,depth:0,spread:0,edits:[],exclude:overlay.map(m=>m.id)};points=[];quiz='';measuring=false;status='';hiddenMode=false
 if(r.step){
 let a=r.step,f=models.filter(m=>a.focus.some(id=>m.path.includes(id)))
 if(a.ids.includes(a.sel))state.sel=a.sel
 if(f.length){let b=bounds(f);state.center=b.center;state.span=Math.min(state.span,Math.max(40,b.span*1.6))}
 }}
async function open(i,part=''){
 const key=++seq;view=i;let r=regions[i];drag=null;fingers.clear();$('#view').value=i;$('#title').textContent=r.title;$('#count').textContent='Loading geometry';$('#message').textContent='';$('#search').value='';$('#matches').hidden=true;tags.innerHTML='';result=null;state=null;history=[];canvas.width=canvas.width
 for(let el of ['#info','#tree','#layer','#marks','#quiz'])$(el).innerHTML=''
 try{let a=(await Promise.all(r.files.map(load))).flat().filter(r.accept)
 if(seq!=key)return
 if(course&&query.has('risk')&&course[1]===i){
 let risk=await fetch('risk.json').then(r=>r.json()),refs=course[6].split(' ').map(id=>risk[id])
 for(let [f,id] of refs)if(!a.some(m=>m.id===id))a.push(...(await load(f)).filter(m=>m.id===id))
 if(seq!==key)return
 }
 models=a;bounds(models)
 overlay=additions([...models,...(i===3?(await load('heart')).filter(m=>m.id==='lv5'):[])],nodes,i)
 if(seq!==key)return
 models=models.concat(overlay)
 currentKey='ostium6:'+i+(r.query||'')+(course&&query.has('risk')?'risk'+paths.indexOf(course):'')
 $('#journal').value='';$('#feedback').textContent=''
 $('#teach').hidden=!overlay.length
 $('#restoreEdit').disabled=!localStorage[currentKey]
 $('#bench').open=query.has('practice')||!!course
 if(!a.length)throw Error('empty')
 reset();if(part&&a.some(m=>m.id===part)){state.sel=part;state.only=part;fit()}
 if(query.has('risk')&&course&&course[1]===i){state.risks=hazards();state.tool='risk';labels=false}
 setupParts()
 $('#lesson').hidden=i!==33
 if(i===33)window.history.replaceState(null,'',location.pathname+r.query+(course?'&path='+paths.indexOf(course):''))
 else window.history.replaceState(null,'',location.pathname+(course?'?path='+paths.indexOf(course)+(query.has('risk')?'&risk=1':''):query.has('practice')?'?practice=1':'')+'#'+i+(part?'/'+part:''))
 repaint();$('aside').scrollTop=0
 }catch(e){$('#count').textContent='Geometry unavailable';$('#message').textContent='Reconnect or choose another view.';console.error(e)}
}
function remember(){history.push(structuredClone(state));if(history.length>35)history.shift()}
function shown(m){return !state.exclude.includes(m.id)&&!state.off.includes(m.type)&&(!state.only||m.id===state.only)}
function fit(){let a=models.filter(shown);if(!a.length)return;let b=bounds(a);state.center=b.center;state.span=b.span;state.zoom=1;state.spread=0;state.section=false}
function render(low=false){
 if(!state)return
 const s=state,N=low?330:Math.min(1230,Math.max(680,Math.round(canvas.clientWidth*1.55))),ratio=s.zoom*184/s.span
 visible=models.filter(shown)
 for(let m of visible)m.offset=m.mid.map((x,j)=>(x-s.center[j])*s.spread/100)
 let list=low?visible.map(m=>{let a=coarse(m);a.offset=m.offset;return a}):visible
 list=list.map((m,i)=>s.pull?.id===m.id&&s.pull.part!==undefined&&models.filter(o=>o.id===m.id).indexOf(visible[i])!==s.pull.part?deform(m,{...s,pull:null}):deform(m,s));result=draw(list,N,s.yaw,s.pitch,ratio,false,quiz||s.risks?.length?'':s.sel,s.section?s.depth*s.span/100:2000,true,{...s,crop:view===0&&!s.only&&!s.spread&&s.center[1]===1318})
 canvas.width=canvas.height=N;canvas.getContext('2d').putImageData(new ImageData(result.data,N,N),0,0)
 tags.innerHTML='';if(!low)annotate();paintEdits()
}
function annotate(){
 let N=canvas.width,map=new Map()
 for(let y=1;y<N;y+=3)for(let x=1;x<N;x+=3){let m=visible[result.ids[x+y*N]-1];if(!m)continue;let p=map.get(m.id)
 if(!p){p={id:m.id,n:0,x:0,y:0};map.set(m.id,p)}
 p.n++;p.x+=x;p.y+=y}
 let entries=[...map.values()].sort((a,b)=>b.n-a.n);available=entries.filter(p=>p.n>38).map(p=>p.id)
 if(measuring){marks();return}
 if(quiz||!labels&&!state.sel)return
 let anchors=entries.filter(p=>p.n>14||p.id===state.sel).slice(0,labels?10:0)
 if(map.has(state.sel)&&!anchors.includes(map.get(state.sel)))anchors.unshift(map.get(state.sel))
 let links='',buttons=''
 for(let p of anchors){let X=p.x/p.n,Y=p.y/p.n,best=Infinity
 for(let y=1;y<N;y+=3)for(let x=1;x<N;x+=3){let d=(x-X)**2+(y-Y)**2;if(d<best&&visible[result.ids[x+y*N]-1]?.id===p.id){best=d;p.ax=x/N*100;p.ay=y/N*100}}}
 for(let side of [false,true]){
 let items=anchors.filter(p=>(p.ax>=50)===side).sort((a,b)=>a.ay-b.ay)
 let gap=Math.min(9,68/Math.max(items.length-1,1)),prev=14-gap
 items.forEach((p,i)=>{let y=Math.max(prev+gap,Math.min(p.ay,82-(items.length-1-i)*gap));prev=y
 let color=p.id===state.sel?'#77fadd':'#bacdd5',x=side?94:6
 links+='<path d="M'+p.ax+' '+p.ay+' L'+(side?82:18)+' '+y+' H'+x+'" fill="none" stroke="'+color+'" stroke-width=".15"/><circle cx="'+p.ax+'" cy="'+p.ay+'" r=".52" fill="'+color+'"/>'
 buttons+='<button data-id="'+p.id+'" class="'+(p.id===state.sel?'on':'')+'" style="'+(side?'right':'left')+':1%;top:'+y+'%">'+clean(p.id=='arch'?'Aortic arch':/^lv[0-9]+$/.test(p.id)?'LV '+nodes[p.id].k+' · '+nodes[p.id].n:nodes[p.id].k||nodes[p.id].n)+'</button>'})
 }
 tags.innerHTML='<svg viewBox="0 0 100 100">'+links+'</svg>'+buttons
}
function marks(){
 let sum=0
 points.slice(1).forEach((a,i)=>sum+=Math.hypot(...a.slice(2).map((x,j)=>x-points[i][j+2])))
 $('#marks').textContent=measuring?(points.length>1?sum.toFixed(1)+' mm · '+points.length+' surface points':'Tap two or more points. Rotation clears the path.'):''
 tags.innerHTML='<svg viewBox="0 0 100 100"><polyline stroke="#82f8da" stroke-width=".35" fill="none" points="'+points.map(p=>p[0]+','+p[1]).join(' ')+'"/>'+points.map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r=".75" fill="white"/>').join('')+'</svg>'
}
function tree(){
 if(!state)return
 let q=$('#search').value.trim().toLowerCase(),rows=[...new Map(models.map(m=>[m.id,m])).values()].filter(m=>q?(nodes[m.id].n+' '+nodes[m.id].k+' '+m.id).toLowerCase().includes(q):hiddenMode?!shown(m):true)
 $('#heading').textContent=(q?'Matches':hiddenMode?'Hidden':'Structures')+' · '+rows.length
 $('#tree').innerHTML=rows.map(m=>'<button data-id="'+m.id+'" class="'+(state.sel===m.id?'on':'')+'"><i style="background:'+palette(m)+'"></i>'+clean(nodes[m.id].n)+(shown(m)?'':' · hidden')+'</button>').join('')+(rows.length?'':'<p>No matching structures in this view.</p>')
 $('#browse').textContent=hiddenMode?'All structures':'Show hidden structures'
}
function panel(){
 controls()
 let s=state;if(!s)return
 let n=nodes[s.sel]
 $('#info').innerHTML=quiz?'':n?'<small>'+clean(nodes[n.p]?.n)+'</small><h1>'+clean(n.n)+'</h1><div class=row>'+button('solo',s.only?'Restore context':'Isolate')+button('hide','Hide')+button('close','Close')+'</div><p>'+clean(n.d)+'</p>'+(n.r||n.s?'<h3>Relationships</h3><p>'+clean(n.r||n.s)+'</p>':'')+(n.c?'<h3>Surgical relevance</h3><p>'+clean(n.c)+'</p>':'')+(n.v?'<h3>Variation</h3><p>'+clean(n.v)+'</p>':'')+(n.x?'<p class=sub>Source codes · '+clean(n.x)+'</p>':'')+'<a class=sub href="atlas.html?part='+s.sel+'#explore">Open in original viewer ↗</a><hr>':'<h1>'+regions[view].title+'</h1><p>Select a structure or label. Drag to rotate, pinch or scroll to zoom.</p>'
 if(n&&!quiz){
 let alternatives=catalogue[n.id]?.views||[]
 let lab=[3,10].includes(view)?'mitral':[4,6,31].includes(view)?'root':[1,2] .includes(view)?'coronary':view===17?'scope':view>=12?'lung':'heart'
 $('#info').insertAdjacentHTML('beforeend','<div class=row><a class=sub href="lab.html#'+lab+'">Open related lab</a>'+button('pin','Save view')+'</div><p class=sub>'+alternatives.filter(i=>i!==view).slice(0,4).map(i=>'<button data-jump="'+i+'" data-part="'+n.id+'">'+clean(regions[i].title)+'</button>').join(' ')+'</p>')
}
$('#quiz').innerHTML=quiz?'<small>Identify · '+answered+' found</small><h1>'+clean(nodes[quiz].n)+'</h1><p>'+clean(status)+'</p>'+button('reveal','Reveal')+' '+button('another','Next'):''
 $('#message').textContent=quiz?(status||'Find '+nodes[quiz].n):s.sel?(visible.some(m=>m.id===s.sel)?nodes[s.sel].n:'Selection hidden'):visible.length?'':'All layers hidden · reset to restore'
 $('#count').textContent=new Set(visible.map(m=>m.id)).size+(new Set(visible.map(m=>m.id)).size==1?' structure · ':' structures · ')+Math.round(visible.reduce((n,m)=>n+m.ix.length/3,0)/1000)+'k triangles'
 $('#title').textContent=quiz?'Find '+nodes[quiz].n:regions[view].title
 $('#layer').innerHTML=[...new Set(models.map(m=>m.type))].map(t=>'<button data-type="'+t+'" class="'+(s.off.includes(t)?'':'on')+'">'+t+'</button>').join('')
 $('#cut').classList.toggle('on',s.section);$('#labels').classList.toggle('on',labels);$('#measure').classList.toggle('on',measuring)
 $('#challenge').classList.toggle('on',!!quiz);$('#challenge').textContent=quiz?'End quiz':'Quiz';$('#slice').hidden=!s.section
 $('#explode').value=s.spread;$('#depth').value=s.depth;$('#undo').disabled=!history.length&&!points.length
 $('#marks').hidden=!measuring;$('#tree').hidden=$('#browse').hidden=!!quiz;tree()
}
function repaint(){if(!state)return;cancelAnimationFrame(frame);points=[];render();panel()}
function pick(id){
 if(quiz){if(quiz===id){answered++;status='Correct · '+nodes[id].n;nextQuestion()}else status='That is '+nodes[id].n+'. Try again.';panel();return}
 let m=models.find(x=>x.id===id);if(!m)return;remember()
 if(!shown(m)){state.only='';state.exclude=state.exclude.filter(i=>i!==id);state.off=state.off.filter(x=>x!==m.type);fit()}
 state.sel=id;repaint();$('aside').scrollTop=0
}
function nextQuestion(){
 state.tool='';state.risks=[];state.edits=[];
 measuring=false;points=[];if(!available.length){quiz='';$('#message').textContent='Reveal more anatomy before starting a quiz.';return}
 let pool=available.filter(i=>i!==quiz)
 if(!pool.length)pool=available
 quiz=pool[Math.floor(Math.random()*pool.length)];state.sel='';repaint()
}
$('#challenge').onclick=()=>{if(!state)return;status='';if(quiz){quiz='';repaint()}else{answered=0;nextQuestion()}}
$('#search').oninput=()=>{
 let q=$('#search').value.trim().toLowerCase(),el=$('#matches');el.hidden=!q
 if(!q)return
 let rows=Object.keys(catalogue).filter(id=>catalogue[id].views.length&&path(id).some(k=>[nodes[k].n,nodes[k].k,k].join(' ').toLowerCase().includes(q)))
 let score=id=>id===q||nodes[id].k?.toLowerCase()===q?0:nodes[id].n.toLowerCase().startsWith(q)?1:nodes[id].n.toLowerCase().includes(q)?2:3
 rows.sort((a,b)=>score(a)-score(b))
 el.innerHTML='<small>'+rows.length+' matching structures</small>'+rows.slice(0,80).map(id=>{let choices=catalogue[id].views,i=choices.includes(view)?view:choices.reduce((a,b)=>regions[a].files.length<=regions[b].files.length?a:b);return '<button data-jump="'+i+'" data-part="'+id+'" data-focus="1">'+clean(nodes[id].n)+'<span>'+clean(regions[i].title)+'</span></button>'}).join('')}
$('#search').onkeydown=e=>{if(e.key==='Escape')$('#matches').hidden=true;if(e.key==='Enter')$('#matches button')?.click()}
$('#search').onfocus=()=>$('#search').oninput()
$('#view').onchange=e=>open(+e.target.value)
$('#home').onclick=()=>{if(state){remember();reset();repaint()}}
$('#undo').onclick=()=>{if(points.length){points.pop();marks();return}if(history.length){state=history.pop();quiz='';repaint()}}
$('#labels').onclick=()=>{labels=!labels;repaint()}
$('#cut').onclick=()=>{if(!state)return;remember();state.section=!state.section;quiz='';repaint()}
$('#measure').onclick=()=>{if(!state)return;state.tool='';state.risks=[];measuring=!measuring;quiz='';if(measuring&&state.spread){state.spread=0;state.zoom=1}repaint()}
$('#browse').onclick=()=>{hiddenMode=!hiddenMode;tree()}
function zoom(q){if(!state)return;state.zoom=Math.max(.3,Math.min(8,state.zoom*q));repaint()}
$('#minus').onclick=()=>zoom(.8);$('#plus').onclick=()=>zoom(1.25)
for(let [id,k] of [['depth','depth'],['explode','spread']]){
 let e=$('#'+id);e.onpointerdown=()=>state&&remember();e.oninput=()=>{if(!state)return;state[k]=+e.value;measuring=false;quiz='';cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>render(true))};e.onchange=repaint}
document.onclick=e=>{
 let d=e.target.closest('button')?.dataset
 if(!e.target.closest('#matches,#search'))$('#matches').hidden=true
 if(d?.jump!=null){$('#search').blur();return open(+d.jump,d.focus?d.part:'').then(()=>{if(!d.focus&&state&&models.some(m=>m.id===d.part))pick(d.part)})}
 if(!state||!d)return
 if(d.id)return pick(d.id)
 if(d.type){remember();quiz='';state.only='';state.off=state.off.includes(d.type)?state.off.filter(x=>x!==d.type):[...state.off,d.type];state.sel='';repaint()}
 if(d.v!=null){remember();[state.yaw,state.pitch]=[[0,0],[Math.PI,0],[-Math.PI/2,0],[Math.PI/2,0],[0,Math.PI/2],[0,-Math.PI/2]][+d.v];quiz='';repaint()}
 if(d.action){
 if(d.action=='pin'){localStorage.setItem('ostium-view',JSON.stringify({view,state,query:location.search.split('&resume')[0]}));$('#message').textContent='View saved on this device';$('#resume').hidden=false;return}
 if(d.action=='another'){status='';return nextQuestion()}
 if(d.action=='reveal'){state.sel=quiz;quiz='';labels=true;return repaint()}
 remember()
 if(d.action=='solo'){state.only=state.only?'':state.sel;fit()}
 if(d.action=='hide'){state.exclude.push(state.sel);if(state.only){state.only='';fit()}state.sel=''}
 if(d.action=='close')state.sel=''
 repaint()}}
let fingers=new Map(),drag,resize
const dist=()=>{let [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.onpointerdown=e=>{
 if(!state||!result)return
 canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])
 if(fingers.size===1)drag={x:e.clientX,y:e.clientY,a:state.yaw,b:state.pitch}
 else if(drag){drag.d=dist()||1;drag.zoom=state.zoom;drag.moved=true}}
canvas.onpointermove=e=>{
 if(!drag||!state||!fingers.has(e.pointerId))return
 fingers.set(e.pointerId,[e.clientX,e.clientY]);let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(fingers.size>1)state.zoom=Math.min(8,Math.max(.3,drag.zoom*dist()/drag.d))
 else if(!drag.d){if(Math.hypot(x,y)<4)return;state.yaw=drag.a-x*.009;state.pitch=drag.b+y*.009}
 drag.moved=true;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>render(true))}
canvas.onpointercancel=()=>{drag=null;fingers.clear();repaint()}
canvas.onpointerup=e=>{
 fingers.delete(e.pointerId);if(!drag||fingers.size)return;let moved=drag.moved;drag=null
 if(moved){if(quiz)quiz='';return repaint()}
 let b=canvas.getBoundingClientRect(),N=canvas.width,x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height,i=Math.floor(y*N)*N+Math.floor(x*N),m=visible[result.ids[i]-1]
 if(!m)return
 if(state.tool&&!quiz&&!measuring)return editAt(m,x,y,i,N)
 if(measuring){points.push([x*100,y*100,x*N/result.scale,y*N/result.scale,result.depth[i]]);marks();$('#undo').disabled=false}else pick(m.id)}
canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.88:1.13)}
window.onresize=()=>{clearTimeout(resize);resize=setTimeout(()=>{if(state)repaint()},150)}
$('#view').innerHTML=regions.map((r,i)=>'<option value="'+i+'">'+r.title+'</option>').join('')
$('#browse').insertAdjacentHTML('afterend','<button id=resume style="margin:8px 0">Resume saved view</button>')
$('#resume').hidden=!localStorage.getItem('ostium-view')
$('#resume').onclick=async()=>{let saved=JSON.parse(localStorage.getItem('ostium-view'));if(saved.view===33)return location.href=saved.query+'&resume=1';await open(saved.view);if(state){state=saved.state;repaint()}}
let [hash,part]=location.hash.slice(1).split('/'),index=Number(hash)
Promise.all([fetchFile('nodes'),fetch('catalogue.json').then(r=>r.json())]).then(async ([j,c])=>{catalogue=c;nodes=Object.fromEntries(j.nodes.map(n=>[n.id,n]));if(await lesson())return;return open(regions[index]?index:0,part||'')}).catch(()=>$('#message').textContent='Connect to load anatomy.')

async function lesson(){
 let params=new URLSearchParams(location.search),i=Number(params.get('case')),j=Number(params.get('step'))||0
 if(!params.has('case'))return false
 let {files,tours}=await fetch('recipes.json').then(r=>r.json()),t=tours[i],a=t?.s[j]
 if(!a)return false
 let [x,y,z]=Array.isArray(a.dir)?a.dir:({aortic:[-.6,1,.12],mitral:[-.65,.55,-.5],tricuspid:[-1,.4,.1]}[a.dir]||[.12,.1,1])
 let url=k=>'?case='+i+'&step='+k
 regions.push({query:url(j),title:a.n,files:[...new Set(a.ids.map(k=>files[k]))],accept:m=>a.ids.includes(m.id)&&files[m.id]===m.file,yaw:Math.atan2(x,z),pitch:Math.atan2(y,Math.hypot(x,z)),step:a})
 $('#view').add(new Option(a.n,33))
 labels=false
 $('#lesson').innerHTML=(course?'<p><a href="round.html#prep-'+paths.indexOf(course)+'">← '+course[0]+'</a></p>':'')+'<a href="./#operations">← All topics</a><h2>'+clean(t.n)+'</h2><small>Step '+(j+1)+' of '+t.s.length+' · Model orientation</small><select style="display:block;width:100%;max-width:100%;margin:10px 0" aria-label="Jump to step" id=stages>'+t.s.map((b,k)=>'<option value="'+k+'" '+(k===j?'selected':'')+'>'+(k+1)+' · '+clean(b.n)+'</option>').join('')+'</select><p>'+clean(a.t)+'</p><div class=row>'+(j?'<a href="'+url(j-1)+'">← Previous</a>':'')+'<button id=reviewed></button>'+(j<t.s.length-1?'<a href="'+url(j+1)+'">Next →</a>':'<a href="./#operations">All topics</a>')+'</div>'+(a.risk||a.ok?'<details style="margin:16px 0"><summary>Risk & checks</summary>'+(a.risk?'<h3>Risk</h3><p>'+clean(a.risk)+'</p>':'')+(a.ok?'<h3>Check</h3><p>'+clean(a.ok)+'</p>':'')+'</details>':'')+'<p class=sub>Static teaching geometry. See the full walkthrough for procedural context and references.</p><a href="atlas.html?op='+encodeURIComponent(t.n)+'&step='+(j+1)+'#operations">Full walkthrough ↗</a><hr>'
 if(a.sources?.length)$('#lesson').insertAdjacentHTML('beforeend','<details><summary>Step sources · '+a.sources.length+'</summary><p class=sub>Page located means the uploaded PDF contained text at that page. It does not confirm the claim. Independent clinical review pending.</p>'+a.sources.map(([n,u])=>u?'<a style="display:block;margin:7px 0" href="'+encodeURI(u)+'" target="_blank" rel="noopener">'+clean(n)+' ↗</a>':'<p>'+clean(n)+'</p>').join('')+'</details><hr>')
 if(course)$('#lesson').querySelectorAll('a[href^="?case="]').forEach(link=>link.href+='&path='+paths.indexOf(course))
 $('#stages').onchange=e=>location.href=url(e.target.value)+(course?'&path='+paths.indexOf(course):'')
 let key='review-'+i+'-'+j,mark=()=>$('#reviewed').textContent=localStorage[key]?'✓ Reviewed':'Mark reviewed'
 mark();$('#reviewed').onclick=()=>{if(localStorage[key])localStorage.removeItem(key);else localStorage[key]=1;mark()}
 await open(33)
 if(params.has('resume')&&state){let saved=JSON.parse(localStorage.getItem('ostium-view'));if(saved?.query?.split('&path=')[0]===url(j)){state=saved.state;repaint()}}
 return true
}
function hazards(){
 let candidates=((course&&(view===33||course[1]===view)?course[6]:null)||'his avn memb cx lm rcap rln phr vag tdu bi lpa rpa eso').split(' ')
 return [...new Set(models.filter(m=>candidates.some(id=>m.path.includes(id))||(!course&&['cond','nrv'].includes(m.col))).map(m=>m.id))]
}
const tips={'':'Drag to rotate. Select a tool to practise on this view.',risk:'Amber marks selected landmarks to review in this scene. Hidden structures may need isolation. This list is incomplete and cannot establish safety.',pull:'Tap an exposed surface. Adjust displacement towards or away from the camera at placement. Local geometric deformation only.',remove:'Tap to hide a whole model component. This does not simulate a cut plane or margin.',stitch:'Tap successive purchase points. Paired points form illustrative stitches.',patch:'Tap the perimeter in order. Keep the outline approximately planar.',route:'Tap surface waypoints. Straight chords between points can pass through tissue.'}
function controls(){
 if(!state)return
 let s=state,t=s.tool||''
 $('#shape').hidden=!s.sel||!!quiz||!models.some(m=>m.id===s.sel)
 $('#morph').value=s.shape?.id===s.sel?s.shape.amount:0
 $('#shapeName').textContent=(nodes[s.sel]?.n||'')+' · '+(100+Number($('#morph').value))+'% size'
 $('#tool').value=t;$('#hint').textContent=tips[t]
 $('#traction').hidden=t!=='pull';$('#force').value=s.force||0;$('#radius').value=s.radius||12;$('#mm').textContent=(s.force||0)+' mm'
 $('#danger').innerHTML=t==='risk'?s.risks?.map(id=>'<button data-id="'+id+'">'+clean(nodes[id].n)+'</button>').join('')||'No mapped risk landmarks in this view.':''
 $('#teach').textContent=(overlay.some(m=>shown(m))?'Hide ':'Show ')+(view===3?'chordal classes':'example bridge')
 $('#backEdit').disabled=!history.length
}
function paintEdits(){
 let s=state,lines=s.edits||[],svg='',out=[]
 for(let l of lines){
 let q=l.p.map(p=>project(p,s,result.scale*100/canvas.width)),c=l.t==='route'?'#78eaff':l.t==='patch'?'#ffd085':'#afffa3'
 let pts=q.map(p=>p.slice(0,2).join(',')).join(' ')
 if(l.t!=='stitch')svg+='<'+(l.t==='patch'?'polygon':'polyline')+' points="'+pts+'" stroke="'+c+'" stroke-width="'+(l.t==='route'?1:.4)+'" fill="'+(l.t==='patch'?c+'44':'none')+'"/>'
 q.forEach(([x,y],i)=>{if(i%2&&l.t==='stitch')svg+='<path d="M'+q[i-1].slice(0,2).join(' ')+' Q '+(x+q[i-1][0])/2+' '+(Math.min(y,q[i-1][1])-4)+' '+x+' '+y+'" stroke="'+c+'" fill="none" stroke-width=".45"/>'
 svg+='<circle cx="'+x+'" cy="'+y+'" r=".72" fill="'+c+'" stroke="#15222d" stroke-width=".22"/>'})
 out.push(l.t==='stitch'?Math.floor(q.length/2)+' paired stitches'+(q.length%2?' · place second point':''):metrics(l.p,l.t==='patch')||'Add a point')
 }
 $('#ink').innerHTML=svg;$('#readout').textContent=out.join(' / ')+(lines.length?' · fixed marks · visible through tissue · re-place after deformation':'')
}
function editAt(m,x,y,i,N){
 let s=state,t=s.tool
 if(t==='risk')return pick(m.id)
 if(s.spread){$('#feedback').textContent='Return layer separation to zero.';return}
 let p=unproject((x-.5)*N/result.scale,(.5-y)*N/result.scale,result.depth[i],s)
 remember();s.sel=''
 if(t==='remove')s.exclude.push(m.id)
 else if(t==='pull'){s.pull={id:m.id,p,part:models.filter(x=>x.id===m.id).indexOf(m),dir:unproject(0,0,1,s).map((v,i)=>v-s.center[i])};s.force=+$('#force').value||4}
 else{let a=s.edits??=[],l=a.at(-1);if(!l||l.t!==t){l={t,p:[]};a.push(l)}l.p.push(p)}
 $('#feedback').textContent=nodes[m.id].n;repaint()
}
$('#tool').onchange=e=>{
 if(!state)return
 let t=e.target.value;quiz='';measuring=false;labels=false;state.tool=t;state.risks=t==='risk'?hazards():[];state.sel='';state.spread=0;$('#feedback').textContent='';repaint()
}
for(let id of ['force','radius']){
 let a=$('#'+id);a.onpointerdown=()=>remember();a.oninput=()=>{state[id]=+a.value;$('#mm').textContent=(state.force||0)+' mm';cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>render(true))};a.onchange=repaint
}
$('#teach').onclick=()=>{
 let hide=overlay.some(m=>shown(m));remember();state.only='';state.exclude=state.exclude.filter(i=>!overlay.some(m=>m.id===i));if(hide)state.exclude.push(...overlay.map(m=>m.id))
 if(view===3){state.exclude=state.exclude.filter(i=>i!=='chm');if(!hide)state.exclude.push('chm')}
 state.sel=hide?'':overlay[0].id;repaint()
}
$('#backEdit').onclick=()=>$('#undo').click()
$('#clearEdit').onclick=()=>{if(state){remember();reset();repaint()}}
$('#saveEdit').onclick=()=>{if(!state)return;try{localStorage[currentKey]=JSON.stringify({state,note:$('#journal').value});$('#restoreEdit').disabled=false;$('#feedback').textContent='Saved on this device for this scene.'}catch{$('#feedback').textContent='Storage unavailable.'}}
$('#restoreEdit').onclick=()=>{let a=JSON.parse(localStorage[currentKey]);remember();state=a.state;$('#journal').value=a.note;quiz='';measuring=false;repaint()}
$('#exportEdit').onclick=async()=>{
 if(!state)return
 render();let c=document.createElement('canvas'),w=c.width=canvas.width;c.height=w+86;let g=c.getContext('2d');g.fillStyle='#101b25';g.fillRect(0,0,w,c.height);g.drawImage(canvas,0,0)
 let img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+w+'" viewBox="0 0 100 100">'+$('#ink').innerHTML+'</svg>');await img.decode();g.drawImage(img,0,0)
 g.fillStyle='#fff';g.font='19px sans-serif';g.fillText(regions[view].title+' · '+(nodes[state.sel]?.n||'Teaching model'),16,w+22,w-32);g.font='14px sans-serif';g.fillText($('#readout').textContent,16,w+45,w-32);g.fillText('Ostium · Adapted BodyParts3D © DBCLS · CC BY 4.0 · Educational only',16,w+70,w-32)
 let a=document.createElement('a');a.download='Ostium-study.png';a.href=c.toDataURL();a.click()
}
function setupParts(){
 let ids=[...new Set(models.filter(m=>/^[rl]s\d+[abv]$/.test(m.id)).map(m=>m.id.slice(0,-1)))]
 $('#segment').hidden=!ids.length
 $('#territory').innerHTML='<option value="">Choose a segment</option>'+ids.map(id=>'<option value="'+id+'">'+id.toUpperCase()+' · '+clean(nodes[id].n)+'</option>').join('')
 $('#missing').textContent=''
}
function segment(alone){
 let id=$('#territory').value;if(!id)return
 remember();reset()
 let sub=models.filter(m=>m.id.startsWith(id)&&/^[abv]$/.test(m.id.slice(id.length))),omitted=['a','b','v'].filter(k=>!sub.some(m=>m.id===id+k))
 if(alone){state.exclude=models.filter(m=>!sub.includes(m)).map(m=>m.id);fit()}
 state.risks=sub.map(m=>m.id);state.sel=sub[0]?.id||'';labels=true
 $('#missing').textContent='Amber · '+sub.map(m=>nodes[m.id].n).join(', ')+(omitted.length?'. Not individually modelled here: '+omitted.map(k=>({a:'artery',b:'bronchus',v:'vein'}[k])).join(', '):'')
 repaint()
}
$('#territory').onchange=()=>segment(false)
$('#pedicle').onclick=()=>segment(true)
$('#context').onclick=()=>segment(false)
$('#morph').onpointerdown=()=>{if(state)remember()}
$('#morph').oninput=e=>{
 let id=state.sel,amount=+e.target.value
 state.shape={id,amount,center:bounds(models.filter(m=>m.id===id)).center}
 $('#shapeName').textContent=nodes[id].n+' · '+(100+amount)+'% size'
 cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>render(true))
}
$('#morph').onchange=repaint
