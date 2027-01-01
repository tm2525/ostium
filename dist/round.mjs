import{STATES}from'./states.js'
import{paths,stepURL,ctURL,refs,labels}from'./pathways.mjs'
import{examiner}from'./exam.mjs'
const $=s=>document.querySelector(s),main=$('main'),get=f=>fetch(f+'.json').then(r=>r.json()),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replace(/‹[^›]*›/g,''),url=(h,n,c='line')=>'<a class="'+c+'" href="'+h+'">'+esc(n)+'</a>'
let [{tours},cases,{nodes:all},books,plates,cat]=await Promise.all(['recipes','data/cases','data/nodes','chapters','plates/index','catalogue'].map(get)).catch(()=>{main.textContent='Reconnect or refresh your offline copy from Study.';throw Error('Missing asset')})
let nodes=Object.fromEntries(all.map(n=>[n.id,n])),bank=cases.flatMap(c=>c.q.map((q,j)=>({c,q,j,id:c.id+'-'+j}))),groups=[...new Set(cases.map(c=>c.h))],log=JSON.parse(localStorage.ostiumRecall||'{}'),timer
const due=a=>log[a.id]?.due<=Date.now(),newCard=a=>!log[a.id],weak=a=>log[a.id]?.level===0
const nextPath=()=>paths.findIndex((_,i)=>!localStorage['roundDone'+i])
function prepare(index){
 let [n,p,i,j,k,l,r,m,book,ref,task]=paths[index],a=tours[i].s[j],b=tours[k].s[l],jump=(i,j)=>stepURL(i,j)+'&path='+index
 localStorage.ostiumRound=index
 let stages=[[plates[p].title,'plates/'+p,'anatomy.html?path='+index+'#'+p,'Reference anatomy','Inspect the normal relationships.'],...[ [i,j,a],[k,l,b] ].map(([t,s,v],ix)=>[v.n,'stages/'+t+'-'+s,jump(t,s),ix?'Comparison':'Focus',v.t])]
 main.innerHTML='<small>Operative preparation · '+(index+1)+' / '+paths.length+'</small><div class=row><select aria-label="Study path" id=choose>'+paths.map(([name],d)=>'<option value="'+d+'" '+(d===index?'selected':'')+'>'+(localStorage['roundDone'+d]?'✓ ':'')+name+'</option>').join('')+'</select>'+url('#prep-'+((index+1)%paths.length),'Next →','btn')+url('#viva-'+index,'Practise viva','btn go')+'</div><h1>'+n+'</h1><p>'+task+'</p><div class=grid>'+stages.map(([name,img,h,tag,t])=>'<figure><a href="'+h+'"><small>'+tag+' · 3D ↗</small><img src="'+img+'.webp" alt="'+esc(name)+'"><b>'+esc(name)+'</b></a><p>'+esc(t)+'</p></figure>').join('')+'</div><div class=split><div class=box><small>Rehearsal</small><h2>What is at risk?</h2><p>Find each landmark, then open the risk map. Amber highlights the mapped structures present in that view.</p>'+r.split(' ').map(id=>'<label><input type=checkbox data-key="check'+index+'-'+id+'" '+(localStorage['check'+index+'-'+id]?'checked':'')+'> '+esc(nodes[id]?.n||id)+'</label>').join('')+'<div class=row>'+url('anatomy.html?path='+index+'&risk=1#'+p,'Risk map','btn go')+url(jump(k,l),'Rehearse in 3D','btn')+'</div>'+[a,b].map(s=>s.risk||s.ok?'<details><summary>'+esc(s.n)+' · pitfalls</summary><p>'+esc(s.risk)+'</p><p>'+esc(s.ok)+'</p></details>':'').join('')+'<hr><small>Correlate</small>'+url(ctURL(m),'Teaching CT · '+({root:'root',arch:'arch',lv:'LV wall',rv:'RV wall',ra:'right atrium','lab laa':'left atrium'}[m]||m.toUpperCase())+' ↗')+'<p>Separate example scan. Compare landmarks only. The scan does not depict this surgical case.</p>'+url('atlas.html?op='+encodeURIComponent(tours[k].n)+'&step='+(l+1)+'#operations','Walkthrough with step references ↗')+url('atlas.html#compare','Compare access views ↗')+url('lab.html#'+({root:'root',mitral:'mitral',cabg:'coronary',support:'support',lung:'scope'}[ref]||'heart'),'Related lab ↗')+'</div><div class=box><small>Reading for this case</small><h2>Chapters & evidence</h2>'+book.split(' ').map(code=>{let h=+code[0],[title,page]=books[h][+code.slice(1)];return '<p><small>'+labels[h]+' · PDF '+page+'</small><br>'+esc(title)+'</p>'}).join('')+refs[ref].map(([n,h])=>url(h.startsWith('http')?h:'https://pubmed.ncbi.nlm.nih.gov/'+h+'/',n+' ↗')).join('')+'<p>Background reading by specialty. Check the scope of each source before applying it to a specific question.</p><label>Reflection<textarea id=notes rows=4 placeholder="What would I check next time? No patient information."></textarea></label><button id=done class=go></button><p>Study history and notes stay in this browser.</p></div></div>'
 $('#choose').onchange=e=>location.hash='prep-'+e.target.value
 $('#notes').value=localStorage['reflection'+index]||'';$('#notes').oninput=e=>localStorage['reflection'+index]=e.target.value
 document.querySelectorAll('[data-key]').forEach(el=>el.onchange=()=>localStorage[el.dataset.key]=el.checked?'1':'')
 let key='roundDone'+index,render=()=>$('#done').textContent=localStorage[key]?'✓ Reviewed · undo':'Mark reviewed'
 $('#done').onclick=()=>{localStorage[key]=localStorage[key]?'':'1';render()};render()
}
function viva(index){
 let topic=paths[index],h=topic?tours[topic[4]].h:'',pending=bank.filter(due)
 main.innerHTML='<div class=viva><small>FRCS CTh practice · self-assessed</small><h1>Viva room</h1><p>'+cases.length+' cases · '+bank.length+' prompts · '+pending.length+' due for review</p><div class=box><label>Specialty</label><select id=group><option value="">All specialties</option>'+groups.map(g=>'<option '+(g===h?'selected':'')+'>'+esc(g)+'</option>').join('')+'</select><label>Format</label><select id=format><option>Short case · 5 min</option><option>Long case · 15 min</option><option>Due and weak</option><option>Anatomy spotters</option><option>Mixed mock · 10 min</option></select><label>Case</label><select id=case></select><p id=count></p><button class=go id=start>Start session</button></div></div>'
 let pool,mode
 function refresh(){
 mode=$('#format').selectedIndex;pool=bank.filter(a=>(!$('#group').value||a.c.h===$('#group').value)&&(mode===2?due(a)||weak(a):mode===3?a.q.find:true))
 let list=[...new Set(pool.map(a=>a.c))]
 $('#case').innerHTML=list.map(c=>'<option value="'+c.id+'">'+esc(c.n)+'</option>').join('');$('#case').disabled=mode>=2
 $('#count').textContent=pool.length?'Available · '+pool.length+' prompts':'No matching prompts. Change format or specialty.';$('#start').disabled=!pool.length
 }
 $('#group').onchange=$('#format').onchange=refresh;refresh()
 $('#start').onclick=()=>{let a=mode<2?pool.filter(x=>x.c.id===$('#case').value):pool.slice().sort(()=>Math.random()-.5);if(mode===0)a=a.slice(0,3);session(a.slice(0,mode===1?a.length:10),[5,15,0,0,10][mode])}
}
function session(list,minutes){
 let end=Date.now()+minutes*60000,j=0,results=[]
 function finish(){
 clearInterval(timer)
 main.innerHTML='<div class=viva><small>Self-assessment</small><h1>Session review</h1><p>'+results.length+' / '+list.length+' answered · '+results.filter(a=>!a.g).length+' to repeat</p>'+results.map(({a,g})=>'<div class=box><small>'+['Again','Developing','Recalled'][g]+'</small><p>'+esc(a.q.q)+'</p>'+model(a.q)+'</div>').join('')+'<div class=row>'+url('#log','Progress','btn go')+'<button id=more>New session</button></div></div>';$('#more').onclick=()=>viva(-1)
 }
 function model(q){
 let i=tours.findIndex(t=>t.n===q.v?.t),v=cat[q.find]?.views[0]
 if(q.find==='thfil')return url(stepURL(11,5),'Review anatomy ↗');return i>=0?url(stepURL(i,q.v.i-1),'Review in 3D ↗'):q.find?url('anatomy.html#'+(v??10)+'/'+(q.find==='la'?'lab':q.find),'Review anatomy ↗'):''
 }
 function next(){
 if(j>=list.length)return finish()
 let a=list[j],{q,c}=a,points=q.a||[nodes[q.find]?.n||q.find]
 main.innerHTML='<div class=viva><div class=row><small>'+esc(c.h)+' · '+(j+1)+' / '+list.length+'</small><time class=clock></time><button id=finish>Finish</button></div><h2>'+esc(c.n)+'</h2><p>'+esc(c.stem)+'</p><div class=box><div class=prompt>'+esc(q.q)+'</div>'+(q.find?'<img src="spot/'+q.find+'.webp" alt="Identify the structure at the yellow marker" style="width:100%;max-height:360px;object-fit:contain"><p>Identify the marked structure. The view may be cropped or isolated.</p>':'')+'<div id=speak></div><button id=answer class=go>Reveal marking points</button><div id=answerText></div></div></div>'
 $('#speak').append(examiner(c,q,points));$('#finish').onclick=finish
 $('#answer').onclick=()=>{
 $('#answer').hidden=true;$('#answerText').innerHTML='<ul>'+points.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul><p class=tag>'+esc(q.w)+'</p><small>Rate your recall</small><div class=row><button>Again</button><button>Developing</button><button class=go>Recalled</button></div>'
 document.querySelectorAll('#answerText button').forEach((el,g)=>el.onclick=()=>{
 let old=log[a.id],days=g===2?Math.min(60,Math.max(3,(old?.days||1)*2)):g
 log[a.id]={days,due:Date.now()+(days?days*86400000:600000),level:g,attempts:(old?.attempts||0)+1};localStorage.ostiumRecall=JSON.stringify(log);results.push({a,g});j++;next()})
 };tick()
 }
 function tick(){if(!minutes)return;let t=Math.ceil((end-Date.now())/1000);if(t<=0)return finish();if($('time'))$('time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
 if(minutes)timer=setInterval(tick,1000);next()
}
function progress(){
 let complete=paths.filter((_,i)=>localStorage['roundDone'+i]).length,revisit=bank.filter(a=>due(a)||weak(a))
 main.innerHTML='<small>On this device</small><h1>My revision</h1><p>'+complete+' / '+paths.length+' paths · '+bank.filter(a=>!newCard(a)).length+' / '+bank.length+' prompts seen · '+revisit.length+' weak or due</p><div class=row>'+url('#prep-'+Math.max(0,nextPath()),'Next study path','btn go')+url('#viva','Viva room','btn')+'<button id=download>Export progress</button></div><div class=split><div class=box><h2>Recall by specialty</h2>'+groups.map(g=>{let a=bank.filter(x=>x.c.h===g),n=a.filter(x=>log[x.id]?.level===2).length;return '<label>'+g+' · '+n+' / '+a.length+' recalled<progress value="'+n+'" max="'+a.length+'"></progress></label>'}).join('')+'</div><div class=box><h2>Study paths</h2>'+paths.map(([n],i)=>url('#prep-'+i,(localStorage['roundDone'+i]?'✓ ':'')+n)).join('')+'</div></div>'
 $('#download').onclick=()=>{let data=Object.fromEntries(Object.keys(localStorage).filter(k=>/^(ostiumRecall|roundDone|check\d|reflection|ostium6:|review-)/.test(k)).map(k=>[k,localStorage[k]])),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='Ostium-local-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
}
function route(){
 clearInterval(timer);let [h,i]=location.hash.slice(1).split('-');document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(h==='prep'||!h?'prepare':h)))
 if(h==='pathology')pathology();else if(h==='viva')viva(+i);else if(h==='log')progress();else prepare(paths[i]?+i:+localStorage.ostiumRound||0);scrollTo(0,0)
}
window.onhashchange=route;route()
function pathology(){
 let map={normal:[0,0],mr:[3,6],hocm:[8,1],tamp:[26,14],mi:[1,12],as:[4,1],ar:[4,5],dcm:[8,13],ms:[3,8],vsd:[9,15],vsr:[8,12],fwr:[26,12]}
 main.innerHTML='<small>Pathology atlas</small><h1>Compare the cardiac cycle</h1><p>Open a moving model in the advanced WebGL2 viewer. Compare with normal at the same point in the cycle. In the flow lab, pin a baseline before varying severity. Values are synthetic.</p><div class=grid>'+Object.entries(STATES).map(([key,s])=>{
 let [p,i]=map[key],paired={hocm:51,tamp:155,vsd:24,vsr:134,fwr:136}
 return '<figure><small>Reference · '+esc(plates[p].title)+'</small><img src="plates/'+p+'.webp" alt="'+esc(plates[p].title)+'"><b>'+esc(s.n)+'</b><p>'+esc(s.d)+'</p>'+url('atlas.html?condition='+key+'#physiology','Moving model ↗','btn go')+(!['vsr','fwr'].includes(key)?url('lab.html?condition='+key+'#flow','Flow lab ↗'):'')+(paired[key]?url(stepURL(paired[key],0),'Anatomy lesson ↗'):url('#prep-'+i,'Related case ↗'))+'</figure>'
 }).join('')+'</div><h2>Structural pathology and variants</h2><div class=grid>'+[2,3,6,8,10,12,15,16].map(i=>url('#prep-'+i,paths[i][0],'btn')).join('')+'</div>'
}
