import {diagram} from './echo-map.mjs'
import {motion} from './motion.mjs'
import {draw,mesh} from './render.mjs'
import {bounds,hues} from './regions.mjs'
import {loadSample,drawCT,ctPlane} from './ct.js'
import {ultrasound} from './cine.mjs'
const $=s=>document.querySelector(s),work=$('#work'),guide=$('#guide'),e=s=>String(s??'').replace(/‹[^›]*›/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const opt=(list,j)=>list.map((x,i)=>'<option value="'+i+'" '+(j===i?'selected':'')+'>'+e(x)+'</option>').join('')
const get=async k=>{let r=await fetch(k+'.json');if(!r.ok)throw Error('Offline');return r.json()}
const link=(url,label)=>'<a href="'+e(url)+'" target="_blank" rel="noopener">'+e(label)+' ↗</a>'
const box=(k,x,w=false)=>'<div class="call '+(w?'warn':'')+'"><small>'+e(k)+'</small><p>'+e(x)+'</p></div>'
let stop=()=>{},version=0,ct,recipes,nodes
function go(){
 stop();stop=()=>{};let n=++version
 let [k,id]=location.hash.slice(1).split('/')
 if(!['motion','echo','pathology','review'].includes(k))k='motion'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+k))
 work.innerHTML='<p>Loading study material…</p>';guide.replaceChildren();guide.scrollTop=0
 Promise.resolve(({motion:sutures,echo,pathology,review})[k](n,+id||0)).catch(err=>{if(version===n){console.error(err);work.innerHTML='Unable to open this module. Reconnect and reload.'}})
}
function orbit(canvas,cam,render){
 let d
 canvas.onpointerdown=ev=>{canvas.setPointerCapture(ev.pointerId);d=[ev.clientX,ev.clientY,cam.y,cam.p]}
 canvas.onpointermove=ev=>{if(!d)return;cam.y=d[2]-(ev.clientX-d[0])*.011;cam.p=d[3]+(ev.clientY-d[1])*.011;render(true)}
 canvas.onpointercancel=canvas.onpointerup=()=>{d=null;render(false)}
 canvas.onwheel=ev=>{ev.preventDefault();cam.z=Math.max(.4,Math.min(3,cam.z*Math.exp(-ev.deltaY*.001)));render(false)}
}
function plot(cv,{list,center,span},cam,N,cut=3000){
 let r=draw(list,N,cam.y,cam.p,184*cam.z/span,false,'',cut,true,{center,two:true})
 cv.width=cv.height=N;cv.getContext('2d').putImageData(new ImageData(r.data,N,N),0,0)
 return r
}
async function sutures(n,m){
 if(m<0||m>2||!Number.isInteger(m))m=0
 let titles=['End-to-end vascular join','End-to-side bypass','Mitral ring seating'],descriptions=[
 ['Follow the two lumens as the gap closes. Turn the model end-on to inspect their alignment.','What would you miss from the outside?','A smooth outer contour alone cannot confirm lumen calibre or exclude a stitch across the back wall.'],
 ['Rotate from heel to toe. Compare the oblique graft opening with the recipient vessel.','Where is the opposite wall?','Look through the recipient lumen. The far wall lies deep to the opening and may be hidden from the external view.'],
 ['Compare the ring plane, leaflet edges and subvalvular apparatus. Rotate below the annulus during seating.','What does a seated ring leave untested?','Leaflet coaptation, valve gradient and systolic anterior motion require assessment beyond this static geometry.']
 ],cameras=[[.5,.30],[.25,.63],[.18,.52]],cam={},t=.23,playing=false,raf,last=0,speed=1
 work.innerHTML='<small>01　/　3D skills</small><select aria-label="Reconstruction" id=mode>'+opt(titles,m)+'</select><div class=frame><canvas aria-label="Rotatable animated reconstruction"></canvas><output></output></div><input aria-label="Animation position" type=range id=scrub min=0 max=1000 value=230><div class=row><button id=play class=primary>Play</button><button id=home>Reset</button><button id=minus aria-label="Zoom out">−</button><button id=plus aria-label="Zoom in">+</button><select aria-label="Speed" id=speed><option value=".25">¼ speed</option><option value=".5">½ speed</option><option value="1" selected>1× speed</option><option value="2">2× speed</option></select></div><p class=minor>Drag to rotate. Scrub to examine a single moment.</p>'
 let stages=['Separate surfaces','Needle and thread','Suture distribution','Apposition','Final relationship'],points=[.04,.23,.57,.84,1]
 guide.innerHTML='<small>Geometry study</small><h1>'+titles[m]+'</h1><p>'+descriptions[m][0]+'</p><div class=stack>'+stages.map((x,i)=>'<button data-t="'+points[i]+'">'+(i+1)+'　'+x+'</button>').join('')+'</div><h3>'+descriptions[m][1]+'</h3><details><summary>Check your answer</summary><p>'+descriptions[m][2]+'</p></details>'+box('Schematic sequence','Needle path, stitch count, spacing, scale and tension are illustrative. No knot mechanics, blood flow or valve function are simulated.',true)+'<div class=stack><a href="./#op/'+['3/7','4/6','5/7'][m]+'">Related operative step →</a><a href="reconstruction.html#'+(m===2?'mitral':'repair')+'">Reconstruction lab →</a></div>'
 const cv=$('canvas'),buttons=[...guide.querySelectorAll('button')]
 function paint(low){
 let idx=t<.1?0:t<.35?1:t<.70?2:t<.95?3:4
 plot(cv,motion(m,t),cam,low||playing?364:780)
 $('output').textContent=stages[idx]+' · '+Math.round(100*t)+'%';$('#scrub').value=Math.round(t*1000);buttons.forEach((b,i)=>b.classList.toggle('on',idx===i))
 }
 function halt(){playing=false;cancelAnimationFrame(raf);$('#play').textContent='Play'}
 function loop(now){if(!playing)return
 if(last)t=Math.min(1,t+(now-last)*speed/13500);last=now
 if(t===1)halt();paint(false);if(playing)raf=requestAnimationFrame(loop)}
 function reset(){Object.assign(cam,{y:cameras[m][0],p:cameras[m][1],z:1});paint(false)}
 $('#play').onclick=()=>{if(playing){halt();paint(false);return}if(t>=1)t=0;last=0;playing=true;$('#play').textContent='Pause';raf=requestAnimationFrame(loop)}
 $('#mode').onchange=ev=>location.hash='motion/'+ev.target.value
 $('#scrub').oninput=ev=>{halt();t=+ev.target.value/1000;paint(true)};$('#scrub').onchange=()=>paint(false)
 $('#speed').onchange=ev=>speed=+ev.target.value
 $('#home').onclick=()=>{halt();t=0;reset()}
 $('#plus').onclick=()=>{cam.z=Math.min(3,cam.z*1.25);paint(false)}
 $('#minus').onclick=()=>{cam.z=Math.max(.4,cam.z/1.25);paint(false)}
 buttons.forEach(b=>b.onclick=()=>{halt();t=+b.dataset.t;paint(false)})
 orbit(cv,cam,paint);reset();stop=halt
}
async function echo(n,k){
 let [views,examples]=await Promise.all([get('toe'),get('cine-links').catch(()=>[])]);if(n!==version)return
 if(!views[k])k=0
 work.innerHTML='<small>02　/　TOE cine</small><h1>TOE view atlas</h1><select id=view aria-label="TOE view">'+opt(views.map((a,i)=>(i+1)+' · '+a.level+' · '+a.name),k)+'</select><div class="row dial"><small id=angle></small><small>Animated schematic</small><span id=phase></span></div><div id=map></div><div id=controls><input id=cycle type=range min=0 max=100 aria-label="Cardiac cycle"><div class="row dial"><button id=motionToggle>Pause</button><button id=tags>Hide labels</button><button id=backView aria-label="Previous view">‹</button><span id=position></span><button id=nextView aria-label="Next view">›</button></div></div><div id=examples hidden><label>Mitral motion study<select id=pattern><option value=0>Normal closure</option><option value=1>P2 prolapse · before repair</option><option value=2>Ring and coaptation · after repair</option></select></label><p class=minor>Conceptual comparison only. The mint line indicates regurgitation direction or the repair ring. Assess residual flow with Doppler.</p><a target=_blank rel=noopener href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10750467/">P2 repair · operative video ↗</a></div><p class=minor>Landmark map · simplified motion and spacing, not a clinical scan. Blue indicates right heart or pulmonary arteries. Coral indicates left heart or systemic arteries.</p><div id=studylinks></div><details id=recall></details><details id=model><summary>Explore this region in 3D</summary><div id=anatomy></div></details><details><summary>Clinical images and cine loops</summary><p><a href="https://www.pie.med.utoronto.ca/TEE/TEE_content/TEE_standardViews_intro.html" target=_blank rel=noopener>Toronto Virtual TEE · 20 views ↗</a></p><p><a href="https://www.asecho.org/wp-content/uploads/2025/04/2013_Performing-Comprehensive-TEE.pdf#page=13" target=_blank rel=noopener>ASE/SCA · standard view plates ↗</a></p></details><details><summary>Add a local comparison clip</summary><div class=video id=screen hidden></div><div id=transport></div><div id=marks class=row></div><label for=file>Open a de-identified teaching clip</label><input type=file id=file accept=".dcm,.dicom,application/dicom,video/*"><p class=minor>Local playback only. Remove identifiers including burned-in text first. Clips and frame marks are discarded when leaving this module.</p><details><summary>Supported files</summary><p>Browser-compatible video or ultrasound DICOM Part 10. Supports 8-bit native little-endian greyscale or RGB and JPEG Baseline with one fragment per frame. No vendor 3D volumes, spectral calculations or diagnostic measurements. Maximum 300 MB.</p></details></details>'
 const map=$('#map'),controls=$('#controls')
 let frame,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,labels=true,t=0,mode=0,last=0
 function paintMap(){
 map.innerHTML=diagram(k,t,labels,mode)
 $('#cycle').value=t*100
 $('#phase').textContent=t<.25||t>.75?'Diastole':'Systole'
 }
 function tick(now){
 if(now-last>48){t=(t+Math.min(100,now-last)/1850)%1;last=now;paintMap()}
 if(playing)frame=requestAnimationFrame(tick)
 }
 function play(p){cancelAnimationFrame(frame);playing=p;$('#motionToggle').textContent=p?'Pause':'Play';if(p)frame=requestAnimationFrame(tick)}
 function refresh(){
 $('#studylinks').innerHTML='<div class=row><a class=button href="lab12.html#toe/'+k+'">Linked 3D plane</a><a class=button href="lab12.html#pair">Before &amp; after</a></div><details><summary>Clinical resources for this view · '+(examples[k]?.length||0)+'</summary>'+(examples[k]||[]).map(a=>link(a.url,a.title)+'<p class=minor>'+e(a.note)+'</p>').join('')+'</details>'
 $('#recall').innerHTML='<summary>Test yourself</summary><p>'+e(views[k].question)+'</p><details><summary>Check answer</summary><p>'+e(views[k].answer)+'</p></details>';$('#recall').open=false
 mode=0;$('#pattern').value=0;$('#examples').hidden=k!==2
 $('#angle').textContent=views[k].angle
 $('#position').textContent=(k+1)+' / 28'
 $('#model').open=false;$('#anatomy').replaceChildren();paintMap()
 history.replaceState(null,'','#echo/'+k)
 }
 for(let [id,d] of [['#backView',-1],['#nextView',1]])$(id).onclick=()=>{$('#view').value=(k+28+d)%28;$('#view').onchange({target:$('#view')})}
 $('#pattern').onchange=ev=>{mode=+ev.target.value;t=.5;play(false);paintMap()}
 $('#motionToggle').onclick=()=>play(!playing)
 $('#cycle').oninput=ev=>{play(false);t=ev.target.value/100;paintMap()}
 $('#tags').onclick=ev=>{labels=!labels;ev.target.textContent=labels?'Hide labels':'Show labels';paintMap()}
 let models,baseMeshes
 $('#model').ontoggle=async ev=>{
 if(!ev.target.open)return
 const dest=$('#anatomy'),j=k
 dest.textContent='Loading heart and great vessels…'
 try{
 const [data,h,v]=await(models??=Promise.all([nodes??=get('data/nodes'),get('data/heart'),get('data/vessels')]))
 if(version!==n||j!==k)return
 const by=Object.fromEntries(data.nodes.map(x=>[x.id,x]))
 let focus=['anna annm annt','annm annt','p1 p2 p3 a2','annm laa','anna annm','anna stj','aot rpa','aot svc pt','rspv ripv','anna rcc ncc lcc','annt rvout','annt ivcj','svcj ivcj','lspv lipv','laa lspv','annm','alpm pmpm','lv17','annt','rvout annt','anna lv17','alpm pmpm annm','annt apmr','anna annm','dta','dta','arch lsa','arch pt'][j].split(' ')
 baseMeshes??=h.concat(v).filter(o=>by[o.node]&&(/^(lv\d+|lab|laa|rab|rvap|rvin|rvout|a[123]|p[123]|[aplrs]tl|[lrn]cc|ann[amt]|[ap]l?pm|stj|aot.|aot|arch|pt|svc|ivc|[lr][si]pv|[lr]pa|lsa|dta|[si]vcj)$/.test(o.node)||focus.includes(o.node))).map(o=>{return mesh(o,by)})
 const list=baseMeshes.map(m=>focus.includes(m.id)?{...m,rgb:[91,248,199]}:m)
 let {center}=bounds(list.filter(m=>focus.includes(m.id)))
 let obj={list,center,span:j>=24?180:155}
 dest.innerHTML='<div class=frame><canvas id=organ style="touch-action:none"></canvas></div><label>Section depth<input id=slice type=range min=-65 max=75 value=12></label><label>Plane rotation<input id=degree type=range min=0 max=180></label><button id=restore>Reset orientation</button><p class=minor>Drag to orbit. Mint highlights selected landmarks. This is a free atlas cut through the target region. Rotation is illustrative and does not predict the ultrasound image.</p>'
 let cam={z:1},cv=$('#organ')
 const redraw=low=>plot(cv,obj,cam,low?260:520,+$('#slice').value)
 function reset(){
 $('#degree').value=parseInt(views[j].angle)
 cam.y=j>=15&&j<=23?1:Math.PI
 cam.p=j>=15&&j<=23?-.95:0
 $('#slice').value=12;rotate()
 }
 function rotate(){cam.y=(j>=15&&j<=23?1:Math.PI)+$('#degree').value*Math.PI/180;redraw(false)}
 $('#restore').onclick=reset;$('#degree').oninput=rotate;$('#slice').oninput=()=>redraw(false);orbit(cv,cam,redraw);reset()
 }catch(err){models=null;dest.textContent='Model unavailable. Reconnect and reopen.';console.error(err)}
 }
 let token=0,release=()=>{},screen=$('#screen'),transport=$('#transport'),marks=$('#marks')
 function clear(){token++;release();release=()=>{};screen.replaceChildren();screen.hidden=true;transport.replaceChildren();marks.replaceChildren()}
 stop=()=>{cancelAnimationFrame(frame);clear()};clear();play(playing)
 function study(){refresh();
 let a=views[k];guide.innerHTML='<small>'+e(a.level)+' · '+e(a.angle)+'</small><h1>'+e(a.name)+'</h1>'+box('Look for',a.landmarks)+(a.orientation?box('Orientation',a.orientation):'')+'<h3>'+e(a.question)+'</h3><details><summary>Reveal answer</summary><p>'+e(a.answer)+'</p></details>'+box('Pitfall',a.pitfall,true)+(a.plane?'<button id=ct>Show CT anatomy reference</button><div id=ctref></div>':'')+'<p class=minor>Typical angles vary. View labels are selected manually. CT references use a different subject and cannot reproduce a probe position, Doppler or acoustic window.</p>'+link(a.url,a.source)
 guide.scrollTop=0
 if(a.plane)$('#ct').onclick=async ev=>{
 let out=$('#ctref');if(out.childElementCount){out.replaceChildren();ev.target.textContent='Show CT anatomy reference';return}
 out.textContent='Preparing CT…'
 try{ct??=await loadSample('heart');if(!out.isConnected)return
 out.innerHTML='<small>CT anatomy only · '+e(a.plane.toUpperCase())+'</small><canvas id=ref width=448 height=448></canvas><input aria-label="CT reference level" id=ctlevel type=range min=0 max=100 value="'+({15:19,16:50,17:78}[k]??50)+'">'
 let draw=()=>drawCT($('#ref'),ct,ctPlane(ct,a.plane,+$('#ctlevel').value/100,true),'ves')
 $('#ctlevel').oninput=draw;draw();ev.target.textContent='Hide reference'}catch{out.textContent='Sample unavailable. Reconnect to load CT.'}
 }
 }
 $('#view').onchange=ev=>{k=+ev.target.value;study()};study()
 $('#file').onchange=async ev=>{
 let file=ev.target.files[0];ev.target.value='';if(!file)return
 clear();screen.hidden=false;play(false);let seq=token;screen.textContent='Reading locally…'
 function fail(err){if(seq===token){clear();screen.hidden=false;screen.textContent=err.message||'Unable to read clip.'}}
 if(file.size>300*1024*1024)return fail(Error('Choose a smaller clip (300 MB maximum).'))
 transport.innerHTML='<div class=row><button id=mark>Mark this view</button><button id=discard>Clear clip</button></div>'
 $('#discard').onclick=clear;$('#mark').disabled=true
 function mark(read,seek){$('#mark').disabled=false;$('#mark').onclick=()=>{let pos=read(),j=k,b=document.createElement('button');b.textContent=views[j].name+' · '+pos[1];b.onclick=()=>{k=j;$('#view').value=j;study();seek(pos[0])};marks.append(b)}}
 if(file.type.startsWith('video/')||/\.(mp4|mov|webm|m4v)$/i.test(file.name)){
 let video=document.createElement('video'),url=URL.createObjectURL(file)
 video.controls=true;video.playsInline=true;video.muted=true;video.src=url;screen.replaceChildren(video)
 release=()=>{video.onerror=null;video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url)}
 video.onerror=()=>fail(Error('Unsupported video. Try an H.264 MP4 export.'))
 video.onloadedmetadata=()=>{if(seq===token)mark(()=>[video.currentTime,video.currentTime.toFixed(2)+' s'],x=>{video.pause();video.currentTime=x})};return}
 try{
 let bytes=new Uint8Array(await file.arrayBuffer());if(seq!==token)return
 let clip=ultrasound(bytes),i=0,timer,playing=false,rendering=false,cv=document.createElement('canvas')
 cv.width=clip.w;cv.height=clip.h;screen.replaceChildren(cv)
 transport.insertAdjacentHTML('afterbegin','<input id=frame type=range aria-label="Frame" min=0 max="'+(clip.count-1)+'" value=0><div class=row><button id=play>Play</button><button id=prev>←</button><button id=next>→</button><span id=status></span></div>')
 const play=$('#play'),slider=$('#frame')
 function pause(){clearTimeout(timer);playing=false;play.textContent='Play'}
 release=pause
 async function show(){
 if(rendering)return
 rendering=true;let current=i
 try{await clip.render(cv.getContext('2d'),current)}catch(err){fail(err);return}
 if(seq!==token)return
 rendering=false;if(current!==i)return show()
 slider.value=i;$('#status').textContent=(i+1)+' / '+clip.count+' · '+clip.fps.toFixed(1)+' fps'+(clip.estimated?' assumed':' nominal')
 if(playing)timer=setTimeout(()=>{i=(i+1)%clip.count;show()},1000/clip.fps)
 }
 function jump(x){pause();i=x;show()}
 play.disabled=clip.count===1
 play.onclick=()=>{if(playing)return pause();playing=true;play.textContent='Pause';show()}
 $('#prev').onclick=()=>jump(Math.max(i-1,0));$('#next').onclick=()=>jump(Math.min(i+1,clip.count-1))
 slider.oninput=()=>jump(+slider.value);mark(()=>[i,'frame '+(i+1)],jump);show()
 }catch(err){fail(err)}
 }
}
import {diseases} from './diseases.mjs'
async function pathology(n,k){
 if(!diseases[k])k=0
 const [{tours,files},data]=await Promise.all([recipes??=get('recipes'),nodes??=get('data/nodes')])
 if(version!==n)return
 const by=Object.fromEntries(data.nodes.map(x=>[x.id,x])),[title,i,steps,task]=diseases[k],topic=tours[i],names=steps.map(j=>topic.s[j].n),cache=new Map()
 work.innerHTML='<small>03　/　Comparative anatomy</small><select aria-label="Disease group" id=disease>'+opt(diseases.map(x=>x[0]),k)+'</select><div class=row><select aria-label="First model" id=a>'+opt(names,0)+'</select><select aria-label="Second model" id=b>'+opt(names,1)+'</select></div><div class="frames"><div class=frame><canvas id=one></canvas><output>A</output></div><div class=frame><canvas id=two></canvas><output>B</output></div></div><div id=feedback class=minor></div><div class=row><button id=reset>Original angle</button><button id=iso>Isolate both</button><button id=stack>Stack</button></div><label for=cut>Section depth</label><input id=cut type=range min=-55 max=100 value=100><p class=minor>Drag either model to rotate both. Shared camera direction and scale. Each pair shows selected teaching states, not a time series from a patient.</p>'
 let cam={},seq=0,scenes=[],isolated=false
 function paint(low){
 if(scenes.length!==2)return
 let parts=scenes.map(x=>isolated?x.focus:x.ms),{center,span}=bounds(parts.flat())
 for(let i=0;i<2;i++){
 let {focus}=scenes[i],list=parts[i].map(m=>focus.includes(m)?{...m,rgb:[255,178,77]}:m),N=low?245:620
 let cv=i?$('#two'):$('#one'),limit=+$('#cut').value
 let r=plot(cv,{list,center,span:span*1.04},cam,N,limit===100?3000:span*limit/140)
 cv.parentElement.querySelector('output').textContent=(i?'B':'A')+(r.ids.some(x=>x&&focus.includes(parts[i][x-1]))?'':' · obscured')
 }}
 function reset(){let d=scenes[0]?.s.dir,[x,y,z]=Array.isArray(d)?d:d==='mitral'?[-.65,.55,-.5]:[-.6,1,.12];Object.assign(cam,{y:Math.atan2(x,z),p:Math.atan2(y,Math.hypot(x,z)),z:1});$('#cut').value=100;paint(false)}
 async function update(){
 let ticket=++seq;$('#feedback').textContent='Preparing pair…';scenes=[]
 let pair=await Promise.all([$('#a'),$('#b')].map(async el=>{
 let j=steps[+el.value],s=topic.s[j],ms=(await Promise.all([...new Set(s.ids.map(x=>files[x]))].map(f=>{
 if(!cache.has(f))cache.set(f,get('data/'+f).then(r=>r.filter(o=>by[o.node]).map(o=>{let m=mesh(o,by);if(hues[m.col])m.rgb=hues[m.col];return m})))
 return cache.get(f)}))).flat().filter(m=>s.ids.includes(m.id))
 let focus=ms.filter(m=>{for(let id=m.id;id;id=by[id]?.p)if(id===s.sel)return true})
 return {j,s,ms,focus}
 }))
 if(version!==n||ticket!==seq)return
 scenes=pair;$('#feedback').textContent='Amber marks the selected structure in each view.'
 guide.innerHTML='<small>Compare the landmarks</small><h1>'+e(title)+'</h1><p>'+e(task)+'</p>'+pair.map(({s,j},l)=>'<div class=call><small>'+(l?'B':'A')+'　'+e(s.n)+'</small><h3>'+e(by[s.sel].n)+'</h3><p>'+e(s.t)+'</p><a href="./#op/'+i+'/'+j+'">Inspect in the atlas →</a></div>'+((s.sources||[]).length?'<details><summary>Source locators</summary>'+(s.sources||[]).map(([label,url])=>'<p>'+(url?.startsWith('https://')?link(url,label):e(label))+'</p>').join('')+'</details>':'')).join('')
 reset()
 }
 $('#disease').onchange=ev=>location.hash='pathology/'+ev.target.value
 $('#a').onchange=$('#b').onchange=()=>update().catch(()=>$('#feedback').textContent='Reconnect to refresh models.')
 $('#reset').onclick=reset;$('#iso').onclick=ev=>{isolated=!isolated;ev.target.textContent=isolated?'Show context':'Isolate both';paint(false)}
 $('#stack').onclick=ev=>ev.target.textContent=$('.frames').classList.toggle('stacked')?'Side by side':'Stack'
 $('#cut').oninput=()=>paint(true);$('#cut').onchange=()=>paint(false)
 orbit($('#one'),cam,paint);orbit($('#two'),cam,paint);await update()
}
async function review(n,k){
 let [cases,ev]=await Promise.all([get('operative'),get('evidence')]);if(version!==n)return
 if(!cases[k])k=0
 let store={}
 try{store=JSON.parse(localStorage.getItem('ostium-check-10')||'{}')}catch{}
 work.innerHTML='<small>04　/　Evidence register</small><h1>Exposure review</h1><p class=minor>47 relationships checked against selected sources. This register covers the exposure notes, not every step or model in the atlas. Independent clinical review is outstanding.</p><select id=filter aria-label="Filter review"><option>All exposures</option><option>Unreviewed locally</option><option>Flagged locally</option><option>Article passage reviewed</option><option>Abstract reviewed</option><option>Published excerpt reviewed</option></select><div class="scroll stack"></div><div class=row><button id=export>Export local notes</button><span id=count></span></div>'
 function list(){
 let f=$('#filter').selectedIndex
 $('.scroll').innerHTML=cases.map((c,j)=>f===1&&store[j]||f===2&&store[j]?.status!=='Flagged'||f>=3&&ev[j].status!==$('#filter').value?'':'<button class="'+(k===j?'on':'')+'" data-row="'+j+'">'+e(c.title)+'<em>'+e(store[j]?.status||'Open')+'</em></button>').join('')||'No matching cases.'
 $('#count').textContent=Object.keys(store).length+' local records'
 }
 function detail(){
 let c=cases[k],v=ev[k]
 guide.innerHTML='<small>'+e(v.status)+'</small><h1>'+e(c.title)+'</h1>'+box('Anatomical relationship',c.relationship)+box('Evidence note',v.note)+'<p>'+link(v.url,v.source)+'</p><p><a href="./#field/'+(k+22)+'/0">Inspect 3D exposure →</a></p><label for=notes>Local review note</label><textarea id=notes rows=4 maxlength=1800 placeholder="Describe a discrepancy, missing variant or page reference. No patient information."></textarea><div class=row><button id=flag>Flag for correction</button><button id=read>Record reading</button></div><p class=minor id=msg>Stored on this browser only. Reading a card does not confer specialist approval.</p>'
 $('#notes').value=store[k]?.note||''
 function save(status){store[k]={status,note:$('#notes').value,date:new Date().toISOString()};try{localStorage.setItem('ostium-check-10',JSON.stringify(store));$('#msg').textContent='Saved locally · '+status}catch{$('#msg').textContent='Storage unavailable. Export before leaving.'}list()}
 $('#flag').onclick=()=>save('Flagged');$('#read').onclick=()=>save('Read')
 }
 work.onclick=ev=>{let b=ev.target.closest('[data-row]');if(b){k=+b.dataset.row;list();detail();guide.scrollTop=0;guide.scrollIntoView({block:'nearest'})}}
 stop=()=>work.onclick=null
 $('#filter').onchange=list
 $('#export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(cases.map((c,i)=>({title:c.title,evidence:ev[i],local:store[i]||null})),null,2)],{type:'application/json'}));a.download='Ostium-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 list();detail()
}
window.onhashchange=go;go()
