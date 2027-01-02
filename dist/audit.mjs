import {WEB} from './scenes.js'
export const guides=[
[/mitral|aortic valve|tricuspid|annul|valvular|TAVI|SAVR|AVR|valve/i,'ESC / EACTS · 2025','Valvular heart disease','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/All-ESC-Practice-Guidelines/Valvular-Heart-Disease','Compare lesion mechanism, expected repair durability and lifetime management options before examining technique.'],
[/aort|arch|dissection|root|Bentall|David|elephant/i,'EACTS / STS · 2024','Aortic syndromes','https://www.eacts.org/clinical-practice-guideline/eacts-sts-guidelines-for-diagnosing-and-treating-acute-and-chronic-syndromes-of-the-aortic-organ/','Locate disease extent, branch involvement and malperfusion. Separate acute dissection guidance from elective aneurysm guidance.'],
[/bypass|CABG|graft|coronary|LIMA|LAD/i,'ESC · 2024','Chronic coronary syndromes','https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/chronic-coronary-syndromes','Distinguish stable disease from acute presentations. Which features inform a Heart Team revascularisation discussion?'],
[/vegetation|abscess|endocarditis|infection/i,'ESC · 2023','Endocarditis','https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/endocarditis','Compare the anatomy of local extension with heart failure, infection control and embolic risk as separate considerations.'],
[/lung|lobectomy|segment|thoracos|VATS|pulmonary vein/i,'ESTS consensus · 2023','Segmentectomy for primary lung cancer','https://pubmed.ncbi.nlm.nih.gov/37267148/','Review segmental boundaries, margins and nodal assessment. This technical consensus concerns segmentectomy, not every thoracic operation.'],
[/congenital|septal defect|VSD|ASD|coarct|Fallot|Fontan|Ebstein|anomalous|arterial switch/i,'ACC / AHA and partners · 2025','Adult congenital heart disease','https://professional.heart.org/en/science-news/2025-guideline-for-the-management-of-adults-with-congenital-heart-disease','Identify native anatomy, prior repairs and residual lesions. Adult guidance does not substitute for paediatric standards.'],
[/TOE|bicaval|oesophageal|transgastric/i,'ASE / SCA · 2013','Comprehensive TOE examination','https://www.asecho.org/guideline/comprehensive-tee/','Compare the illustrated plane with expected landmarks and adjacent views. A nominal angle alone cannot establish image orientation.'],
[/TOE|repair|replacement|mitral|aortic valve|valve sparing/i,'ASE / SCA / STS · 2020','Intraoperative TOE for surgical decisions','https://www.asecho.org/wp-content/uploads/2025/04/TEE-Surgical-Decision-Making_June2020.pdf','Compare pre-bypass mechanism with post-bypass findings. Check loading conditions and complementary views before interpreting residual lesions.'],
[/bypass|perfusion|pump|CPB|cannula|cardiopleg/i,'EACTS / EACTAIC / EBCP · 2024','Adult cardiopulmonary bypass','https://www.eacts.org/clinical-practice-guideline/2024-eacts-eactaic-ebcp-guidelines-on-cardiopulmonary-bypass-in-adult-cardiac-surgery/','Relate cannulation anatomy to circuit planning and perfusion monitoring. Check the local perfusion protocol separately.'],
[/anticoag|platelet|heparin|aspirin|medication/i,'EACTS · 2024','Adult cardiac perioperative medication','https://www.eacts.org/clinical-practice-guideline/2024-eacts-guidelines-on-perioperative-medication-in-adult-cardiac-surgery/','Compare the indication for each medication with bleeding and thrombosis considerations across the perioperative period.']
]
const secure=url=>{try{return new URL(url).protocol==='https:'}catch{return false}}
export function indexRecords({tours},tour,opd,toe,key,cards=[],links=[],{nodes=[]}={}){
const records=[]
function add(id,group,title,body,refs,unresolved,link){
 let sources=Array.from(new Map(refs.filter(a=>a?.[0]).map(([label,url])=>{
 let m=String(label).match(/^([A-Z]+)([0-9].*)$/)
 if(m&&key[m[1]])label=key[m[1]][0]+' · PDF '+m[2]
 if(url&&!secure(url))unresolved.push(String(url))
 return [label+'|'+(url||''),{label,url:secure(url)?url:null}]
 })).values())
 let type=id.split('/')[0],web=sources.some(s=>s.url),gap=!sources.length||!!unresolved.length
 let search=JSON.stringify([group,title,body,sources]).toLowerCase()
 let numeric=/\d\s*(?:mm|cm|mg|ml|°C|IU|units|Fr|mcg|µg|mmHg|kg|mL|min|seconds|hours|bpm)\b|\d\s*%/i.test(body.join(' '))
 records.push({numeric,id,type,group,title,body,sources,unresolved,link,web,gap,search})
}
tours.forEach((t,i)=>t.s.forEach((s,j)=>{
 const o=opd[t.n]||{},x=tour[i].s[j][2],d=(x!=null?o.x?.[x]:o.s?.[s.n])||{}
 const nums=new Set([...(d.t||[]),...(o.t?.[s.n]||[])])
 for(let m of JSON.stringify([s.t,s.risk,s.ok,d]).matchAll(/‹([\d, ]+)›/g))m[1].split(',').forEach(x=>nums.add(+x))
 let refs=[...(s.sources||[])],missing=[]
 for(let n of nums)if(o.R?.[n-1]?.[0])refs.push(o.R[n-1]);else missing.push('Reference '+n)
 let id='op/'+i+'/'+j
 add(id,t.n,(j+1)+' · '+s.n,[s.t,...(d.do||[]).map((x,k)=>'Sequence '+(k+1)+' · '+x),d.kit,d.risk||s.risk,d.bad,d.ok||s.ok].filter(Boolean),refs,missing,'./#'+id)
}))
const modelLinks=new Map()
tours.forEach((t,i)=>{
 t.s.forEach((s,j)=>{for(let id of s.ids||[])if(!modelLinks.has(id))modelLinks.set(id,'./#op/'+i+'/'+j+'/'+id)})
 const o=opd[t.n]||{},body=[],refs=[],missing=[],numbers=new Set()
 for(let [k,v] of Object.entries({...o.b,...o.e})){
 if(typeof v!=='string')continue
 body.push(k+' · '+v)
 for(let m of v.matchAll(/‹([\d, ]+)›/g))m[1].split(',').forEach(x=>numbers.add(+x))
 }
 for(let n of numbers)if(o.R?.[n-1]?.[0])refs.push(o.R[n-1]);else missing.push('Reference '+n)
 if(body.length)add('procedure/'+i,'Procedure overview',t.n,body,refs,missing,'./#op/'+i+'/0')
})
const pmc=(label,id)=>[label,'https://pmc.ncbi.nlm.nih.gov/articles/PMC'+id+'/']
const aorta=['EACTS/STS · Aortic organ guidelines (2024)','https://pubmed.ncbi.nlm.nih.gov/38416090/']
const mi=pmc('AHA · Mechanical complications of acute MI (2021)',9364424)
const readings={
 aoxabg:[['StatPearls · Abdominal aorta','https://www.ncbi.nlm.nih.gov/books/NBK525964/']],
 aoxal:[aorta],aoxrp:[aorta],hfmi:[mi],hfmr:[mi],
 hftx:[pmc('Heart Transplantation · §4.1 Orthotopic transplantation',10816008)],
 hfms:[pmc('Complications associated with mechanical circulatory support',7396259)],
 hfpg:[pmc('Pulmonary endarterectomy for CTEPH',8150486),['Acute pulmonary embolectomy','https://pubmed.ncbi.nlm.nih.gov/32273932/']]
}
nodes.forEach(n=>{
 const refs=[],missing=[]
 for(const code of (n.x||'').split(';').filter(Boolean)){
 let m=code.match(/^([A-Z]+)\d/)
 if(m&&key[m[1]])refs.push([code]);else if(code.startsWith('w:')&&WEB[code.slice(2)])refs.push(WEB[code.slice(2)]);else missing.push(code)
 }
 refs.push(...(readings[n.id]||[]))
 if(n.id==='ov21')refs.push(['Hahn & Pibarot · Table 1','https://pmc.ncbi.nlm.nih.gov/articles/PMC11148757/'])
 const body=[n.d,n.r,n.s,n.c,n.v,n.i,...(n.q||'').split('|')].filter(Boolean)
 if(!body.length)missing.push('No descriptive text')
 body.push('Geometry · '+({S:'BodyParts3D',D:'Computed subdivision',M:'Schematic',P:'CT derived'}[n.src]||'Origin unspecified')+' · unverified')
 add('node/'+n.id,'Anatomy · '+n.id,n.n,body,refs,missing,modelLinks.get(n.id))
})
toe.forEach((v,i)=>add('toe/'+i,'TOE · '+v.level,v.name,[v.angle,v.landmarks,v.orientation,v.pitfall,v.question,v.answer],[[v.source,v.url],...(links[i]||[]).map(a=>[a.title,a.url])],v.url?[]:['Missing web link'],'skills.html#echo/'+i))
cards.forEach((a,i)=>add('cases/'+i,a.group,a.title,[a.anatomy,...a.steps,a.pitfall,a.question,a.answer],a.sources.map(s=>[s.title,s.url]),[],'lab12.html#cases/'+i))
return records
}
const $=s=>document.querySelector(s)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const anchor=(u,l)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(l)+' ↗</a>'
const card=([,org,title,url,note])=>'<div class=item><small>'+esc(org)+'</small><br>'+anchor(url,title)+'<p>'+esc(note)+'</p></div>'
async function start(){
 $('#guides').innerHTML=guides.map(card).join('')
 const files=['recipes','tour','data/opd','toe','source-key','operative-cards','cine-links','data/nodes']
 const all=indexRecords(...await Promise.all(files.map(async f=>{let r=await fetch(f+'.json?v=12.1');if(!r.ok)throw Error(f);return r.json()})))
 const key='ostium-audit-v12',statuses=['Unreviewed','Author checked','Reviewer checked','Needs correction']
 let saved={},selected=location.hash.slice(1),rows=[],limit=50
 try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 const snapshot=a=>JSON.stringify([a.group,a.title,a.body,a.sources,a.unresolved])
 const status=a=>!saved[a.id]?statuses[0]:saved[a.id].snapshot!==snapshot(a)?'Recheck required':saved[a.id].status
 
 $('#stats').textContent=all.length+' records · '+all.filter(a=>a.type==='node').length+' anatomy entries · '+all.filter(a=>a.type==='procedure').length+' procedure overviews · '+all.filter(a=>a.type==='op').length+' operative steps · '+all.filter(a=>a.type==='toe').length+' TOE views · '+all.filter(a=>a.type==='cases').length+' rehearsals · '+all.filter(a=>a.gap).length+' records with missing or unresolved references.'
 function list(){
 const box=$('#list'),scroll=box.scrollTop
 box.innerHTML=rows.slice(0,limit).map(a=>'<button data-id="'+a.id+'" aria-current="'+(a.id===selected)+'"><small>'+esc(a.group)+'</small>'+esc(a.title)+'<small class="'+(a.gap?'amber':'')+'">'+(a.gap?'Check source':a.sources.length+' cited')+' · '+esc(status(a))+'</small></button>').join('')+(limit<rows.length?'<button id=more>Show next 50 ↓</button>':'')
 box.scrollTop=scroll
 $('#count').textContent=rows.length+' matches'
 }
 function detail(){
 let a=rows.find(r=>r.id===selected),box=$('#record')
 if(!a){box.textContent='No matches. Change a filter or clear your search.';return}
 history.replaceState(null,'','#'+a.id)
 let note=saved[a.id]||{},links=guides.filter(g=>g[0].test(a.group+' '+a.title))
 box.innerHTML='<small>'+esc(a.group)+'</small><h2>'+esc(a.title)+'</h2>'+(a.link?anchor(a.link,'View in atlas'):'No direct model link')+(a.numeric?'<p class=amber>Numerical statement detected. Check units, population, source context and exceptions.</p>':'')+(status(a)==='Recheck required'?'<p class=amber>Prior note retained. The text or references changed or the note predates version tracking. Check again before saving.</p>':'')+'<h3>Atlas text for review</h3>'+
 a.body.map(p=>'<p>'+esc(p)+'</p>').join('')+'<h3>Attached references</h3>'+
 (a.sources.length?'<ul>'+a.sources.map(s=>'<li>'+(s.url?anchor(s.url,s.label):esc(s.label))+'</li>').join('')+'</ul>':'<p class=amber>No direct reference attached. Check the underlying model or source before relying on this entry.</p>')+
 (a.unresolved.length?'<p class=amber>Unresolved · '+esc(a.unresolved.join(', '))+'</p>':'')+
 (links.length?'<details><summary>Related reading · keyword matches</summary>'+links.map(card).join('')+'</details>':'')+
 '<h3>Local review note</h3><p>Check orientation, landmarks, variants and the source edition. Record discrepancies and page numbers. No patient details. Entries stay in this browser and are self-reported, without authentication or clinical sign-off.</p><label>Stage<select id=stage>'+statuses.map(s=>'<option '+(s===status(a)?'selected':'')+'>'+s+'</option>').join('')+'</select></label><label>Reviewer initials or alias<input id=alias maxlength=40 value="'+esc(note.alias)+'"></label><label>Evidence and corrections<textarea id=notes maxlength=4000 rows=3>'+esc(note.notes)+'</textarea></label><div class=row><button class=save id=save>Save review</button><button id=next>Next record →</button></div>'
 $('#save').onclick=()=>{
 const item={snapshot:snapshot(a),edition:'12.1',status:$('#stage').value,alias:$('#alias').value.trim(),notes:$('#notes').value.trim(),updated:new Date().toISOString()}
 if(item.status!=='Unreviewed'&&(!item.alias||!item.notes)){msg.textContent='Add reviewer initials and an evidence note before changing status.';return}
 let next={...saved,[a.id]:item}
 try{localStorage.setItem(key,JSON.stringify(next))}catch{msg.textContent='Cannot save on this device.';return}
 saved=next;msg.textContent='Saved locally · '+a.title;filter()
 }
 $('#next').disabled=a===rows.at(-1)
 $('#next').onclick=()=>choose(rows[rows.indexOf(a)+1].id)
 }
 const msg=document.createElement('p');msg.role='status';$('#record').before(msg);msg.style.gridColumn='1/-1';msg.hidden=true
 $('#record').after(msg);msg.hidden=false
 function choose(id){selected=id;limit=Math.max(limit,rows.findIndex(a=>a.id===id)+1);list();detail();$('#record').scrollIntoView({block:'start'})}
 function filter(){
 let q=$('#q').value.trim().toLowerCase(),c=$('#coverage').value,s=$('#state').value
 rows=all.filter(a=>a.search.includes(q)&&(!s||status(a)===s)&&(!c||c===a.type||c==='numeric'&&a.numeric||c==='gap'&&a.gap||c==='web'&&a.web||c==='print'&&!a.web&&a.sources.length))
 if(!rows.some(a=>a.id===selected))selected=rows[0]?.id
 limit=Math.max(50,rows.findIndex(a=>a.id===selected)+1);list();detail()
 }
 $('#list').onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.id==='more'){limit+=50;list()}else choose(b.dataset.id)}
 $('#q').oninput=$('#coverage').onchange=$('#state').onchange=filter
 $('#export').disabled=false
 $('#export').onclick=()=>{
 let a=document.createElement('a')
 let report={edition:'Ostium 12.1',created:new Date().toISOString(),verification:'Local notes only. Independent review pending.',records:rows.map(({search,...r})=>({...r,review:{...saved[r.id],status:status(r)}}))}
 a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));a.download='Ostium-reference-audit.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 filter()
}
if(typeof document!=='undefined')start().catch(e=>{$('#stats').textContent='Could not load review data. Reconnect and refresh.';console.error(e)})
