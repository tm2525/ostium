const $=s=>document.querySelector(s),main=$('main'),get=s=>fetch(s+'.json').then(r=>r.json()),esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replace(/‹[^›]*›/g,''),num=i=>String(i+1).padStart(2,0)
const [plates,data,{tours}]=await Promise.all(['plates/index','data/nodes','recipes'].map(get)).catch(()=>{main.innerHTML='Reconnect to load the index or <a href="studio.html#learn">open study mode</a>.';throw Error('Index unavailable')})
const nodes=Object.fromEntries(data.nodes.map(n=>[n.id,n])),name=id=>nodes[id].n,topic=(i,j=0)=>'./#op/'+i+'/'+j
const study=[['Valve reconstructions','reconstruction.html','Inspect the crown, sinuses and leaflet attachments.'],['Incision and repair','reconstruction.html#repair','Release a seam and approximate the edges.'],
['Case preparation','round.html','Compare reference anatomy and operative illustrations.'],['Viva room','round.html#viva','Timed cases, image spotters and spaced review.'],['My revision','round.html#log','Track recall and revisit weak topics.'],['Rehearsal tools','anatomy.html?practice=1#3','Mark stitches, outline a patch or displace tissue.'],['Segmental anatomy','anatomy.html?practice=1#14','Follow bronchovascular branches by segment.'],['Pathology','round.html#pathology','Compare normal and diseased anatomy.'],
['Operative preparation','lab.html#prep','Rehearse a topic against the clock.'],['Viva cases','studio.html#cases','Reason through clinical scenarios.'],['Active recall','studio.html#learn','Review questions and download lessons.'],['Reading room','lab.html#reading','Textbook chapters, guidance and trials.'],['Aortic root','lab.html#root','Explore root geometry.'],['Mitral repair','lab.html#mitral','Study leaflet relationships.'],['VA-ECMO','lab.html#support','Explore flow and unloading.'],['Haemodynamics','lab.html#flow','Investigate pressure and flow.'],['Bronchoscopy','lab.html#scope','Navigate the branching airway.'],['Coronary anatomy','lab.html#coronary','Study vessel projections.'],['Imaging','studio.html#imaging','Compare cross-sections.'],['Physiology','studio.html#physiology','Follow the cardiac cycle.'],['Rehearsal','studio.html#operate','Read the detailed procedure notes.'],['Anatomy studio','studio.html#explore','Explore anatomical layers.']]
const scans=[['Aortic root','root'],['Arch','arch'],['LV free wall','lv'],['RV wall','rv'],['Ventricular septum','ivs'],['Right atrium','ra'],['Left atrium','lab laa'],['Right upper lobe','rul'],['Right middle lobe','rml'],['Right lower lobe','rll'],['Left upper lobe','lul'],['Left lower lobe','lll']]
const grid=items=>'<div class=grid>'+items.map(([n,h,d])=>'<a class=card href="'+h+'"><b>'+esc(n)+' ↗</b><p>'+esc(d)+'</p></a>').join('')+'</div>'
function directory(ops){
 let groups=ops?[...new Set(tours.map(t=>t.h))]:['Cardiac','Thoracic']
 let box=$('#directory')
 box.innerHTML='<div class=tools><input type=search aria-label="Search" placeholder="'+(ops?'Search topics or steps…':'Search plates or labels…')+'"><select aria-label="Filter"><option value="">All specialties</option>'+groups.map(g=>'<option>'+esc(g)+'</option>').join('')+'</select></div><div class=grid id=results></div>'
 function update(){
 let q=$('input').value.trim().toLowerCase(),g=$('select').value
 $('#results').innerHTML=(ops?tours:plates).map((t,i)=>{
 if(g&&g!==(ops?t.h:groups[i<12||[25,26,31].includes(i)?0:1]))return ''
 if(ops){
 let j=t.s.findIndex(a=>a.n.toLowerCase().includes(q))
 if((t.h+' '+t.n+' '+t.d).toLowerCase().includes(q))j=0
 if(j<0)return ''
 let done=t.s.filter((_,k)=>localStorage['review-'+i+'-'+k]).length
 return '<a class=card href="'+topic(i,j)+'"><small>'+esc(t.h)+'</small><b>'+esc(t.n)+'</b><p>'+(j?'Step '+(j+1)+' · '+esc(t.s[j].n):esc(t.d))+'</p><span>'+done+' / '+t.s.length+' reviewed</span><div class=progress><i style="width:'+100*done/t.s.length+'%"></i></div></a>'
 }
 let k=t.marks.findIndex(m=>name(m.id).toLowerCase().includes(q))
 if(!t.title.toLowerCase().includes(q)&&k<0)return ''
 return '<a class=card href="#plate-'+i+(k>=0&&q?'/'+k:'')+'"><img loading=lazy src="plates/'+i+'.webp" alt=""><small>Plate '+num(i)+' · '+t.count+' structures</small><b>'+esc(t.title)+'</b></a>'
 }).join('')||'No matches. Try a broader term.'
 }
 $('input').oninput=$('select').onchange=update;update()
}
function plate(i,active){
 let t=plates[i],marks=t.marks,order=[],quiz=false,wrong='',correct=0,miss=new Set()
 main.innerHTML='<div class=hero><div class=figure><div class=row><a class=btn aria-label="Previous plate" href="#plate-'+((i+32)%33)+'">←</a><small>Plate '+num(i)+' / 33</small><a class=btn aria-label="Next plate" href="#plate-'+((i+1)%33)+'">→</a></div><div class=art><img alt="'+esc(t.title)+'" src="plates/'+i+'.webp"><div id=pins></div></div><div class=row><button id=test>Test me</button><a class="btn cta" href="anatomy.html#'+i+'">Explore in 3D ↗</a></div></div><div><small>Cardiothoracic anatomy</small><h1>'+esc(t.title)+'</h1><div id=notes aria-live=polite></div></div></div><section><h2>All regions</h2><div id=directory></div></section>'
 function show(){
 let n=nodes[marks[active].id],target=order[0]
 $('#pins').innerHTML=marks.map((m,k)=>'<button aria-label="Landmark '+(k+1)+'" data-k="'+k+'" style="left:'+m.x*100+'%;top:'+m.y*100+'%" class="dot '+(!quiz&&active===k?'on':'')+'">'+(k+1)+'</button>').join('')
 $('#test').textContent=quiz?'End quiz':'Test me'
 if(quiz){
 $('#notes').innerHTML=order.length?'<small>'+correct+' / '+marks.length+' found</small><h2>Find '+esc(name(marks[target].id))+'</h2><p>'+(wrong||'Tap its number on the illustration.')+'</p><button id=reveal>Reveal answer</button>':'<h2>'+ (marks.length-miss.size)+' / '+marks.length+' first time</h2><p>'+([...miss].map(k=>esc(name(marks[k].id))).join(' · ')||'All landmarks identified.')+'</p><button id=again>Try again</button>'
 if($('#reveal'))$('#reveal').onclick=()=>{miss.add(target);wrong='Look at number '+(target+1)+'. Tap it to continue.';show()}
 if($('#again'))$('#again').onclick=start
 return
 }
 let related=tours.map((t,i)=>[t,i,t.s.findIndex(a=>a.sel===n.id)]).filter(a=>a[2]>=0).slice(0,4)
 $('#notes').innerHTML='<div class=row><a class=btn href="round.html#prep-'+([0,9,9,6,0,7,3,1,12,15,7,10,18,18,18,18,21,19,18,16,17,17,16,16,23,9,4,10,14,18,17,9,10][i])+'">Case comparison ↗</a><a class=btn href="anatomy.html?practice=1#'+i+'">Rehearse ↗</a></div><div class=labels>'+marks.map((m,k)=>'<button class="'+(active===k?'on':'')+'" data-k="'+k+'"><b>'+num(k)+'</b>'+esc(name(m.id))+'</button>').join('')+'</div><div class=note><h3>'+esc(n.n)+'</h3><p>'+esc(n.d)+'</p><a href="anatomy.html#'+i+'/'+n.id+'">Isolate in 3D ↗</a>'+[['Relationships',n.r||n.s],['Surgical relevance',n.c],['Variation',n.v],['Source codes',n.x]].map(([h,v])=>v?'<details><summary>'+h+'</summary>'+esc(v)+'</details>':'').join('')+(related.length?'<h3>Related lessons</h3>'+related.map(([t,i,j])=>'<a href="'+topic(i,j)+'">'+esc(t.n)+' · '+(j+1)+' ↗</a><br>').join(''):'')+(i==3?'<p><a href="https://pubmed.ncbi.nlm.nih.gov/32307241/">Torres et al. · Annulus and circumflex</a></p>':i==15?'<p><a href="https://www.ctsnet.org/article-video/vats-right-middle-lobe-lobectomy/">CTSNet · Right middle lobectomy</a></p>':'')+'</div>'
 }
 function start(){order=marks.map((_,k)=>k).sort(()=>Math.random()-.5);quiz=true;wrong='';correct=0;miss.clear();show()}
 $('#test').onclick=()=>{if(quiz){quiz=false;show()}else start()}
 $('.hero').onclick=e=>{let b=e.target.closest('[data-k]');if(!b)return;let k=+b.dataset.k
 if(quiz){if(!order.length)return;if(k===order[0]){correct++;wrong='';order.shift()}else{miss.add(order[0]);wrong='That is '+esc(name(marks[k].id))+'. Try again.'}}
 else active=k
 show()}
 show();directory(false)
}
function route(){
 let h=location.hash.slice(1),[p,k]=h.replace('plate-','').split('/').map(Number)
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(h.startsWith('plate')||!h?'plate-0':h)))
 if(h==='study')main.innerHTML='<small>Practice & reference</small><h1>Study room</h1>'+grid(study)+'<section><h2>CT reconstructions</h2><p>Open a registered teaching mask with three linked planes and a surface model.</p>'+grid(scans.map(([n,m],i)=>[n,'lab.html?sample='+(i<7?'heart':'lung')+'&mask='+encodeURIComponent(m)+'#volume',i<7?'Cardiac CT':'Chest CT']))+'</section>'
 else if(h==='library'||h==='operations'){let op=h==='operations';main.innerHTML='<small>'+(op?'235 topics · 1,780 steps':'33 illustrated plates')+'</small><h1>'+(op?'Operative anatomy':'All regions')+'</h1><div id=directory></div>';directory(op)}
 else plate(plates[p]?p:0,plates[p]?.marks[k]?k:0)
 scrollTo(0,0)
}
window.onhashchange=route;route()
