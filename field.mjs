import * as view from './field-view.mjs'
import {build,comparisons} from './operative.mjs'
import {correlate} from './planes.mjs'
import {fields} from './fields.mjs'
const $=s=>document.querySelector(s),e=x=>String(x??'').replace(/‹[^›]*›/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),num=n=>String(n+1).padStart(2,'0')
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{}},write=(k,x)=>{try{x?localStorage.setItem(k,JSON.stringify(x)):localStorage.removeItem(k)}catch{toast('Storage unavailable')}}
let timer
function toast(x){clearTimeout(timer);$('#toast').textContent=x;timer=setTimeout(()=>$('#toast').textContent='',2000)}
const dlg=$('dialog'),article=$('article'),res=$('#results')
const get=f=>fetch(f+'.json?v=12.1').then(r=>r.json())
const [{tours,files},{nodes:all},opd,tour,refs]=await Promise.all(['recipes','data/nodes','data/opd','tour','source-key'].map(get)).catch(err=>{$('#loading').innerHTML='Atlas unavailable · <a href="./">Retry</a> or <a href="plates.html">open plates</a>';throw err})
const cases=build(await get('operative')),first=fields.length
fields.push(...cases);$('#fields b').textContent=fields.length
let lens=0;let active='rotate',danger=false,depth=100,loadModel
const nodes=Object.fromEntries(all.map(a=>[a.id,a])),name=id=>nodes[id]?.n||id,inv=new Map(),saved=read('field-stars')||{},last=read('ostium-recent')
let i,j,t,s,f,index,pos,items,id,o,d,route,tab=0,prevTopic
const href=(a,b)=>'#op/'+a+'/'+b,fh=(a,b=0)=>'#field/'+a+'/'+b,at=p=>f?fh(index,p):href(i,p),review=p=>f?'dissect-'+index+'-'+p:'review-'+i+'-'+p
view.configure(files,nodes,{pick,message:toast})
for(let [a,u] of tours.entries())for(let [b,v] of u.s.entries()){
 let keys=new Set(v.ids.flatMap(view.path))
 for(let k of keys){if(!inv.has(k))inv.set(k,[]);inv.get(k)[v.sel===k?'unshift':'push']([a,b])}
}
function line(url,label,hint='›'){return '<a class="line" href="'+e(url)+'"><span>'+e(label)+'</span><em>'+e(hint)+'</em></a>'}
function btn(k,n,h='›'){return '<button class=line data-act="'+k+'"><span>'+e(n)+'</span><em>'+e(h)+'</em></button>'}
const chip=(url,n)=>'<a class=chip href="'+e(url)+'">'+e(n)+'</a>'
const open=(n,html='',filters='')=>{$('.head h2').textContent=n;$('#filters').innerHTML=filters;res.innerHTML=html;res.scrollTop=0;if(!dlg.open)dlg.showModal()}
function pick(k){if(!nodes[k])return;id=k;view.select(id);if(tab!==4){tab=0;render()}else {let el=$('#correlation');if(el?.childElementCount)el.replaceChildren();if($('#selection'))$('#selection').textContent=name(k)}star();dlg.close()}
function stars(){return at(pos)+(id===(f?f.chain[pos]:s.sel)?'':'/'+id)}
function star(){
 $('#star').textContent=saved[stars()]?'★':'☆';$('#star').setAttribute('aria-pressed',!!saved[stars()]);$('#saved b').textContent=Object.keys(saved).length
}
function side(){
 let count=items.filter((_,p)=>read(review(p))).length
 $('#title').innerHTML='<h1>'+e(f?.n||t.n)+'</h1><span class=minor>'+count+' of '+items.length+' reviewed</span><progress max="'+items.length+'" value="'+count+'"></progress>'
 $('#steps').innerHTML=items.map((n,p)=>'<a class="'+(p===pos?'active':'')+'" href="'+at(p)+'"><em class="'+(read(review(p))?'done':'')+'">'+(read(review(p))?'✓':num(p))+'</em>'+e(n)+'</a>').join('')
 $('#steps .active').scrollIntoView({block:'nearest'})
 $('#prev').disabled=!pos;$('#forward').textContent=pos<items.length-1?'Next →':f?'Procedure →':'Topics →'
 $('#review').textContent=read(review(pos))?'✓ Studied':'Mark studied';$('#review').classList.toggle('on',!!read(review(pos)))
 star()
}
function go(){
 dlg.close()
 let [k,a,b,z]=location.hash.slice(1).split('/')
 f=k==='field'&&fields[+a];index=+a
 i=f?f.i:k==='op'&&tours[+a]?+a:4;t=tours[i];j=f?f.j:t.s[+b]?+b:0;s=t.s[j]
 pos=f?f.chain[+b]?+b:0:j;items=f?f.chain.map(name):t.s.map(x=>x.n)
 let scene=f?{...f,focus:f.chain}:s
 id=z&&scene.ids.some(x=>view.path(x).includes(z))?z:f?f.chain[pos]:s.sel
 let code=f?'f'+index:'t'+i
 lens=0;active='rotate';danger=false;depth=100
 if(prevTopic!==code||z||f)tab=f?.risk?4:0
 prevTopic=code;route=at(pos);o=opd[t.n]||{}
 let nx=tour[i].s[j][2];d=(nx!=null?o.x?.[nx]:o.s?.[s.n])||{}
 $('#bread').innerHTML='<small>'+e(f?f.n:t.h)+' · '+num(pos)+' / '+items.length+'</small>'+e(items[pos])
 document.title=items[pos]+' · '+(f?.n||t.n)+' · Ostium'
 write('ostium-recent',[route,(f?.n||t.n)+' · '+items[pos]])
 side();loadModel=view.show(scene,f?'f/'+index:i+'/'+j,id);render()
}
const box=(h,x,w=false)=>x?'<div class="box '+(w?'warn':'')+'"><small>'+e(h)+'</small><p>'+e(x)+'</p></div>':''
const fold=(h,x)=>x?'<details><summary>'+e(h)+'</summary>'+x+'</details>':''
const para=x=>x?'<p>'+e(x)+'</p>':''
const group=(obj,dict)=>Object.entries(dict).map(([k,n])=>obj?.[k]?fold(n,para(obj[k])):'').join('')
function source([key,url]=[]){
 if(!key)return ''
 if(/^https:\/\//i.test(url))return '<a class=line target=_blank rel=noopener href="'+e(url)+'">'+e(key)+' ↗</a>'
 let m=String(key).match(/^([A-Z]+)([0-9].*)$/)
 if(m&&refs[m[1]])key=refs[m[1]][0]+' · PDF '+m[2]
 return '<div class=line>'+e(key)+'</div>'
}
function render(){
 let n=nodes[id]||{},p=nodes[n.p]||{},kin=fields.map((a,b)=>[a,b]).filter(([a])=>a!==f&&(a.i===i||a.chain.includes(id))),related=(inv.get(id)||[]).filter(([a,b])=>a!==i||b!==j)
 let more=kin.length?'<h3>Focused dissections</h3>'+kin.map(([a,b])=>chip(fh(b),a.n)).join(''):''
 let head='<small>'+e(f?'Linked operation · '+t.n:t.n)+'</small><h2>'+e(s.n)+'</h2>'
 let lead=i===4&&j===0?fields[0].t:s.t
 let facts='<small>'+e(p.n||'Selected structure')+'</small><h2>'+e(n.n)+'</h2>'+para(n.d||n.s)+para(n.r)+box('Surgical relevance',n.c||p.c)+box('Variation',n.v||p.v)+box('Imaging',n.i)
 let provenance={S:'BodyParts3D surface',D:'Computed subdivision of a scanned surface',M:'Modelled from landmarks · schematic position',P:'CT-derived surface · unverified'}[n.src]
 if(provenance)facts+='<p class=minor>'+e(provenance)+'</p>'
 let content=''
 if(tab===4){
 content=theatre(n,provenance)
 }else if(!tab){
 content=(f?'<small>Landmark '+num(pos)+' of 04</small>'+para(f.t):'')+facts+
 (n.q?fold('Measurements & observations',n.q.split('|').map(x=>para(x.replace('=',' · '))).join('')):'')+
 (f?'<div class=box><small>Test yourself</small>'+para(f.q)+fold('Reveal answer',para(f.answer))+'</div>':'<h3>'+e(s.n)+'</h3>'+para(lead))+
 '<div class=pair><button data-tab=1>Study this step →</button><button data-tab=2>Review risks</button></div>'+more+
 (related.length?fold('Other views with this structure · '+related.length,related.slice(0,24).map(([a,b])=>line(href(a,b)+'/'+id,tours[a].n,tours[a].s[b].n)).join('')+(related.length>24?btn('related','See all views'):' ')):'')
 }else if(tab===1){
 content=head+para(lead)+(d.do?.length?'<h3>Operative sequence</h3><ol>'+d.do.map(x=>'<li>'+e(x)+'</li>').join('')+'</ol>':box('Active recall','Identify '+name(id)+'. Which structures lie deep to it and how does the exposure change from the opposite side?'))+box('Instruments',d.kit)+
 '<div class=pair><button data-tab=2>Hazards & checks →</button></div>'+
 (o.b?'<h3>Before exposure</h3>'+group(o.b,{plan:'Planning',pos:'Position',in:'Access',by:'Bypass',kit:'Equipment'}):'')+
 (o.e?'<h3>Completion</h3>'+group(o.e,{chk:'Checks',close:'Closure',post:'Postoperative review',comp:'Complications',alt:'Alternatives'}):'')+more
 }else if(tab===2){
 content=box('Exposure',f?.danger,true)+head+box('Hazard',d.risk||s.risk,true)+box('Pitfall',d.bad,true)+box('Check against the source',d.ok||s.ok)+box(n.n,n.c||p.c||n.r||n.d)+box('Variation',n.v||p.v)+fold('Procedure complications',para(o.e?.comp))+more
 }else{
 let numbers=new Set([...(d.t||[]),...(o.t?.[s.n]||[])])
 for(let m of JSON.stringify([d,o.b,o.e]).matchAll(/‹([\d, ]+)›/g))m[1].split(',').forEach(x=>numbers.add(+x))
 let list=[...(s.sources||[]),...[...numbers].map(x=>o.R?.[x-1]).filter(Boolean)]
 let codes=[...new Set([n.x,p.x].filter(Boolean).join(';').split(';').filter(x=>x&&!x.startsWith('w:')))]
 content=(f?.url?source([f.source,f.url]):'')+head+box('Geometry · '+name(id),provenance)+(f?.ref?source(['Dissection reading · PMC'+f.ref,'https://pmc.ncbi.nlm.nih.gov/articles/PMC'+f.ref+'/']):'')+'<h3>'+e(n.n)+'</h3>'+codes.map(x=>source([x])).join('')+'<h3>Step & procedure</h3>'+[...new Set(list.map(x=>source(x)))].join('')+fold('Textbook key',Object.values(refs).map(a=>para(a[1])).join(''))+line('atlas.html?op='+encodeURIComponent(t.n)+'&step='+(j+1)+'#operations','Full reference viewer')+para('Page locators refer to the source PDFs. Notes summarise techniques from different editions. Check current guidance and local practice.')+para('Models include adapted BodyParts3D geometry © Database Center for Life Science, CC BY 4.0, and constructed teaching geometry. Reveal projects hidden anatomy through tissue.')
 }
 article.innerHTML='<a class=minor href="audit.html#op/'+i+'/'+j+'">Education only · Clinical review pending ↗</a>'+(f&&tab!==4?line(href(i,j),'← '+t.n,s.n):'')+content+line('audit.html#node/'+id,'Review structure and evidence')+line('anatomy.html?case='+i+'&step='+j,'Open rehearsal tools')+'<footer>For supervised study only. Schematic anatomy and historical technique notes are not clinical guidance or patient-specific planning.</footer>'
 article.scrollTop=0;if(tab===4)toolsState()
 $('#tabs').innerHTML=['Anatomy','Technique','Risks','Sources','Explore'].map((x,k)=>'<button data-tab="'+k+'" class="'+(tab===k?'active':'')+'">'+x+'</button>').join('')
}
const normal=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-/]/g,' ')
function browse(mode='All'){
 let cats=['All','Topics','Dissections','Structures','Steps',...new Set(tours.map(a=>a.h))]
 open('Search the atlas','','<input type=search placeholder="Topic, structure or step…" aria-label="Search atlas"><select aria-label="Filter">'+cats.map(c=>'<option>'+e(c)+'</option>').join('')+'</select>')
 let input=$('input'),sel=$('select');sel.value=mode
 function filter(){
 let keys=normal(input.value.trim()).split(/\s+/),v=sel.value,rows=[]
 function add(cat,url,label,hint,alias=''){
 let str=normal(label+' '+hint+' '+alias)
 if(keys.every(x=>str.includes(x)))rows.push([cat,url,label,hint])
 }
 if(['All','Dissections'].includes(v))fields.forEach((a,b)=>add('Dissections',fh(b),a.n,tours[a.i].n,a.chain.map(name).join(' ')))
 tours.forEach((a,b)=>{if(['All','Topics',a.h].includes(v))add('Topics',href(b,0),a.n,a.h+' · '+a.s.length,a.d)})
 if(['All','Structures'].includes(v))for(let [k,links] of inv){let [a,b]=links[0];add('Structures',href(a,b)+'/'+k,name(k),nodes[k].k||name(nodes[k].p)||'',k)}
 if(['All','Steps'].includes(v))tours.forEach((a,b)=>a.s.forEach((u,l)=>add('Steps',href(b,l),u.n,a.n)))
 let html='',cat='',limit=100
 function more(){let start=html.length;for(let [c,url,n,h] of rows.slice(limit-100,limit)){if(c!==cat){cat=c;html+='<small>'+c+'</small>'}html+=line(url,n,h)}
 res.insertAdjacentHTML('beforeend',html.slice(start));if(rows.length>limit){let b=document.createElement('button');b.className='line';b.textContent='Show more · '+(rows.length-limit)+' remaining';b.onclick=()=>{b.remove();limit+=100;more()};res.append(b)}}
 res.innerHTML=rows.length?'':'No matches. Try a shorter term or choose All.';res.scrollTop=0;more()
 }
 input.oninput=sel.onchange=filter;filter();if(mode==='All')input.focus();else sel.focus()
}
function layers(){
 let ms=view.parts(),groups=[...new Set(ms.map(m=>m.type))],y=dlg.open?res.scrollTop:0
 open('Anatomy layers',groups.map((g,l)=>{
 let parts=ms.filter(m=>m.type===g),on=parts.filter(m=>!view.isOff(m.id))
 return '<button class="line group" data-group="'+l+'">'+e(g)+'<em>'+(on.length?'Hide group':'Show group')+'</em></button>'+parts.map(m=>'<div class=line><button data-pick="'+m.id+'"><i style="background:rgb('+m.rgb.join(',')+')"></i>'+e(name(m.id))+'</button><button class=chip data-hide="'+m.id+'">'+(view.isOff(m.id)?'Show':'Hide')+'</button></div>').join('')
 }).join(''),'<div class=pair><button data-act=restore>Restore all</button><button data-act=fit>Fit visible</button></div>')
 res.scrollTop=y
 res.querySelectorAll('[data-group]').forEach((b,l)=>b.onclick=()=>{let a=ms.filter(m=>m.type===groups[l]),on=a.filter(m=>!view.isOff(m.id));view.change('off',(on.length?on:a).map(m=>m.id));layers()})
}
const views=[['Anterior',0,0],['Posterior',Math.PI,0],['Patient right',-Math.PI/2,0],['Patient left',Math.PI/2,0],['Superior',0,1.57],['Inferior',0,-1.57]]
const actions={
 theatre:()=>directory('Cardiac'),
 danger:()=>{danger=!danger;view.lab('danger',danger?f.risk:[]);toolsState()},
 undo:()=>view.lab('undo'),
 clear:()=>{active='rotate';danger=false;depth=100;view.lab('clear');toolsState();$('#depth').value=100},
 scanlink:async()=>{
 let el=$('#correlation');if(el.childElementCount){el.replaceChildren();return}
 el.textContent='Preparing images…';await loadModel;if(!el.isConnected)return
 correlate(el,view.original(),id,f?.lung??['Lung','Mediastinum','Airway','Chest wall and pleura','Oesophagus and diaphragm'].includes(t.h),k=>{id=k;view.select(k);star();$('#selection').textContent=name(k)},name)
 el.scrollIntoView({block:'nearest'})
 },
 choose:()=>browse('Topics'),fields:()=>browse('Dissections'),search:()=>browse(),layers,
 list:()=>open(f?.n||t.n,items.map((n,p)=>line(at(p),num(p)+'　'+n,p===pos?'Current':read(review(p))?'✓':'›')).join(''),'<div class=pair><button data-act=choose>All topics</button><button data-act=fields>Dissections</button><button data-act=saved>Saved</button></div>'),
 related:()=>open(name(id),inv.get(id).map(([a,b])=>line(href(a,b)+'/'+id,tours[a].n,tours[a].s[b].n)).join('')),
 saved:()=>open('Saved views',Object.entries(saved).map(([k,x])=>line(k,x)).join('')||'Use the star above the model to save a landmark or step.'),
 angle:()=>open('View direction',btn('center','Centre on '+name(id))+btn('reset','Original exposure')+views.map(([n],k)=>btn('v'+k,n)).join('')+btn('fit','Fit visible structures')),
 menu:()=>open('Ostium', (last&&/^#(op|field)\//.test(last[0])?line(last[0],last[1],'Resume'):'')+btn('theatre','Surgical exposures',cases.length)+line('lab12.html#cases/0','Surgical lab · 21 rehearsals')+line('lab12.html#toe/0','TOE · linked model sections')+line('lab12.html#pair','Before and after repair')+line('audit.html','Guidelines & evidence review')+line('skills.html','Skills lab · motion, TOE & pathology')+line('skills.html#review','Evidence & review')+btn('list','Current steps')+btn('choose','Browse topics',tours.length)+btn('fields','Focused dissections',fields.length)+btn('saved','Saved views',Object.keys(saved).length)+[
 ['plates.html#library','Illustrated plates'],['plates.html#operations','Operation index'],['plates.html#study','Study desk'],['round.html','Case preparation'],['round.html#viva','Viva practice'],['round.html#log','Study log'],['round.html#pathology','Pathology'],['reconstruction.html','Reconstruction'],['reconstruction.html#mitral','Mitral apparatus'],['reconstruction.html#repair','Repair lab'],['studio.html#measure','Measurements'],['lab.html#volume','Volume & segmentation'],['studio.html#learn','Learning library'],['lab.html#reading','Textbook reading'],['atlas.html','Advanced atlas'],['anatomy.html?case='+i+'&step='+j,'Operative rehearsal']].map(([u,n])=>line(u,n)).join('')+box('Model controls','Drag to rotate, pinch or scroll to zoom. Select a label or surface. Reveal shows the selected landmark through tissue. Use Layers to remove obstructing structures. Arrow keys change step.')),
 close:()=>dlg.close(),prev:()=>{if(pos)location.hash=at(pos-1)},forward:()=>{if(pos+1<items.length)location.hash=at(pos+1);else if(f)location.hash=href(i,j);else actions.choose()},
 review:()=>{write(review(pos),!read(review(pos)));side()},
 star:()=>{let k=stars();if(saved[k])delete saved[k];else saved[k]=[f?.n||t.n,items[pos],name(id)].filter((x,i,a)=>a.indexOf(x)===i).join(' · ');write('field-stars',saved);star();toast(saved[k]?'View saved':'View removed')},
 wide:()=>{let b=document.body.classList.toggle('wide');$('#wide').setAttribute('aria-label',b?'Exit expanded model':'Expand model');$('#wide').textContent=b?'×':'⛶'},
 plus:()=>view.change('zoom',1.28),minus:()=>view.change('zoom',1/1.28)
}
for(let k of ['center','reset','restore','fit','labels','reveal','isolate'])actions[k]=()=>{dlg.close();view.change(k)}
views.forEach(([,x,y],l)=>actions['v'+l]=()=>{view.change('angle',[x,y]);dlg.close()})
document.addEventListener('click',ev=>{
 let a=ev.target.closest('a,button');if(!a)return
 if(a.hash){dlg.close();if(a.hash===location.hash)go();if(document.body.classList.contains('wide'))actions.wide();return}
 let v=a.dataset
 if(v.tab!=null){if(tab===4&&+v.tab!==4){active='rotate';view.lab('mode',active);danger=false;view.lab('danger',[])}tab=+v.tab;render()}
 else if(v.tool){active=v.tool;view.lab('mode',active);toolsState()}
 else if(v.lens!=null){lens=+v.lens;view.lab('lens',lens);toolsState()}
 else if(v.cam){view.change('angle',v.cam.split(',').map(Number))}
 else if(v.groupname)directory(v.groupname)
 else if(v.target){pick(v.target)}
 else if(v.pick)pick(v.pick)
 else if(v.hide){view.change('off',[v.hide]);layers()}
 else actions[v.act||a.id]?.()
})
function directory(category){
 let labels=['Cardiac','Segments','Thoracic','Nodes']
 open('Surgical exposures',cases.map((c,k)=>c.category===category?line(fh(first+k),c.n,c.chain.every((_,p)=>read('dissect-'+(first+k)+'-'+p))?'✓':'›'):'').join(''),'<div class=pair>'+labels.map(x=>'<button class="chip '+(x===category?'on':'')+'" data-groupname="'+x+'">'+x+'</button>').join('')+'</div>')
}
const help={rotate:'Drag to rotate. Select a surface to inspect it.',remove:'Tap a visible surface to hide that layer.',split:'Tap a surface to open a short vertical slit. Rotate first to set the direction.',pull:'Drag tissue to retract it. Release to hold the position. Movement is limited to 9 mm.'}
function toolsState(){
 for(let el of document.querySelectorAll('[data-lens]')){el.classList.toggle('on',+el.dataset.lens===lens);el.setAttribute('aria-pressed',+el.dataset.lens===lens)}
 for(let a of document.querySelectorAll('[data-tool]')){a.classList.toggle('on',a.dataset.tool===active);a.setAttribute('aria-pressed',a.dataset.tool===active)}
 $('#hint').textContent=help[active]
 if($('#danger')){$('#danger').classList.toggle('on',danger);$('#danger').setAttribute('aria-pressed',danger);$('#danger').textContent=danger?'Hide amber overlay':'Show in amber'}
}
function theatre(n,provenance){
 let path=f?.chain||[s.sel],a=f?.risk,compare=f?.risk?comparisons(index-first):[]
 let imageLink=i===148&&j===3?'<p class=minor>The sample chest CT does not cover the femoral access site.</p>':'<div class=pair><button id=scanlink>Pair CT and model</button>'+((f?.lung||[8,9,10,11,12].includes(i))?'<a href="lab.html#lung">Lung CT</a>':'<a href="lab.html#coronary">Coronary projections</a>')+'</div><div id=correlation></div>'
 return '<small>'+e(f?.category||t.h)+' · Teaching model</small><h2>'+e(f?.n||s.n)+'</h2>'+
 '<div class=pair>'+path.map((k,l)=>f?chip(at(l),name(k)):'').join('')+'</div>'+
 para(f?.t||s.t)+box('Model limits',f?.note,true)+
 (a?'<div class="box warn"><small>At risk or adjacent</small>'+para(f.danger)+a.map(k=>'<button class=chip data-target="'+k+'">'+e(name(k))+'</button>').join('')+'<button class=chip id=danger>Show in amber</button><div class=minor>Projected through tissue. Hidden or clipped surfaces are excluded. Colour does not indicate distance.</div></div>':box('Hazard',d.risk||s.risk,true))+
 (compare.length?fold('Compare related anatomy',compare.map(([x,y])=>line(href(x,y),tours[x].s[y].n,tours[x].n)).join('')):'')+
 '<h3>Explore the exposure</h3><div class=pair><button class=chip data-lens=0>Atlas</button><button class=chip data-lens=1.2>Scope</button><button class=chip data-lens=.76>Close scope</button></div><div class=minor>Perspective teaching views. A close lens can clip near surfaces.</div><div class=minor id=selection>'+e(name(id))+'</div><div class=pair>'+['rotate','remove','split','pull'].map((k,l)=>'<button class=chip data-tool="'+k+'">'+['Rotate','Peel','Incise','Retract'][l]+'</button>').join('')+'</div><p class=minor id=hint></p><label class=minor for=depth>Section depth</label><input type=range min=-70 max=100 id=depth value="'+depth+'"><div class=pair><button id=undo>Undo edit</button><button id=clear>Reset exposure</button></div>'+
 '<div class=minor>Exploratory surface edits only. No tissue strength, flow, injury prediction or safe dissection margin is simulated.</div>'+
 fold('Viewing angles',Object.entries({'Sternal':'0,0.15','Right lateral':'-1.57,0.12','Left lateral':'1.57,0.12','Right anterior oblique':'-1,0.2','Left anterior oblique':'1,0.2','Atrial':'-2.25,0.63','Root':'-1.2,1.08'}).map(([x,y])=>'<button class=chip data-cam="'+y+'">'+x+'</button>').join('')+para('Approximate viewing axes. No physical port or endoscope calibration.'))+
 '<div class=pair><a href="skills.html#motion">Suture animation</a><a href="skills.html#echo">TOE cine</a><a href="skills.html#pathology">Pathology</a></div><h3>Check the images</h3>'+para(f?.imaging||n.i)+imageLink+
 (f?.url?line('skills.html#review/'+(index-first),'Review evidence')+'<h3>Related reading</h3>'+source([f.source,f.url]):'')+
 line(href(i,j),t.n,s.n)+btn('theatre','All surgical exposures',cases.length)
}
document.addEventListener('input',ev=>{if(ev.target.id==='depth'){depth=+ev.target.value;view.lab('clip',depth/100)}})
window.onhashchange=go
window.onkeydown=ev=>{if(ev.target.matches('input,select')||dlg.open||ev.metaKey||ev.ctrlKey||ev.altKey)return
 if(ev.key==='/'){ev.preventDefault();browse()}
 if(ev.key==='ArrowLeft')actions.prev()
 if(ev.key==='ArrowRight')actions.forward()
 if(ev.key==='Escape'&&document.body.classList.contains('wide'))actions.wide()
}
go()
