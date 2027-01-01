const $=s=>document.querySelector(s),store='ostium-round-3',key='ostium-log-3'
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replace(/‹[^›]*›/g,'')
const button=(a,b,c='line')=>'<button class="'+c+'" data-do="'+a+'">'+esc(b)+'</button>'
export async function rounds(){
 const stage=$('section'),side=$('aside');stage.className='plots';stage.innerHTML='Loading sessions…';side.innerHTML=''
 let [topics,ops,cases]=await Promise.all(['tour','data/opd','data/cases'].map(f=>fetch(f+'.json').then(r=>r.json())))
 if(location.hash!='#prep')return
 let list=topics.filter(t=>t.s.length>0),past=read(key,[]),r=read(store,null),show=false
 function save(){localStorage.setItem(store,JSON.stringify(r))}
 function begin(i){show=false;
 let t=list[i],n=t.n,score=c=>{let text=(c.n+' '+c.stem+' '+c.h+' '+c.q.map(x=>x.q).join(' ')).toLowerCase();return c.q.reduce((v,q)=>v+(q.v?.t==n?100:0),0)+n.toLowerCase().split(/\W+/).filter(x=>x.length>3&&!['with','from','step','left','right','open','through'].includes(x)&&text.includes(x)).length}
 let pool=cases.map((c,j)=>[score(c),j]).sort((a,b)=>b[0]-a[0]).filter(x=>x[0]>0)
 let questions=pool.flatMap(([_,j])=>cases[j].q.map((q,k)=>q.a?[j,k]:null).filter(Boolean)).slice(0,5)
 let order=t.s.map((_,j)=>j)
 for(let j=order.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[order[j],order[k]]=[order[k],order[j]]}
 r={i,start:Date.now(),phase:0,at:0,errors:0,questions,good:0,order,missed:[]};save();render()
 }
 function tick(){if(!r||!$('#timer'))return;let s=Math.max(0,900-Math.floor((Date.now()-r.start)/1000));$('#timer').textContent=s?Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' remaining':'15 minutes elapsed · finish at your pace'}
 function render(){
 if(!r){stage.innerHTML='<small>15-minute rehearsal</small><h1>Prepare for theatre</h1><p>Choose a procedure to review the approach, test step order and practise recall.</p><input id=filter placeholder="Search procedures"><div id=choices></div>';side.innerHTML='<small>Local history</small><h1>'+past.length+' sessions</h1>'+past.slice(0,12).map(p=>'<div class=box>'+esc(p.n)+'<p>'+esc(p.d)+'</p>'+esc(p.summary)+'</div>').join('')
 const filter=()=>$('#choices').innerHTML=list.map((t,i)=>t.n.toLowerCase().includes($('#filter').value.toLowerCase())?button('start'+i,t.n):'').join('');$('#filter').oninput=filter;filter();return}
 let t=list[r.i],o=ops[t.n]||{},b=o.b||{},i=r.at,steps=t.s
 side.innerHTML='<small id=timer></small><h1>'+esc(t.n)+'</h1>'+['Approach · 4 min','Sequence · 7 min','Recall · 4 min','Debrief'].map((a,j)=>'<p class="'+(j===r.phase?'active':'')+'">'+(j+1)+'　'+a+'</p>').join('')+'<a class=line href="atlas.html?op='+encodeURIComponent(t.n)+'#operations">3D walkthrough</a><p class=hint>Resume here when you return. Time continues in the background.</p>'+button('cancel','Abandon session','')
 tick()
 if(!r.phase)stage.innerHTML='<small>01 / Access and planning</small><h1>'+esc(t.n)+'</h1><p>'+esc(t.d)+'</p>'+Object.entries(b).map(([k,v])=>'<details><summary>'+({when:'Indications',plan:'Planning',in:'Access',kit:'Equipment',by:'Support',pos:'Position'}[k]||k)+'</summary>'+esc(v)+'</details>').join('')+'<div class=box>Describe the operative field, two structures at risk and one reason to change your plan.</div>'+button('phase','Rehearse sequence','primary')
 if(r.phase==1){
 let last=steps[i-1],a=last&&(last[2]!=null?o.x?.[last[2]]:o.s?.[last[0]])
 stage.innerHTML='<small>02 / Step '+Math.min(i+1,steps.length)+' of '+steps.length+'</small><h1>'+(i==steps.length?'Sequence complete':'What comes next?')+'</h1><p>Use the order in this walkthrough. Other approaches may differ.</p>'+(last?'<div class=box><h3>'+esc(last[0])+'</h3>'+esc(last[1])+'<p class=flag>'+esc(a?.risk||a?.bad)+'</p></div>':'')+'<div id=feedback></div>'+(i==steps.length?button('phase','Start recall','primary'):r.order.filter(j=>j>=i).map(j=>button('step'+j,steps[j][0])).join('')+button('hint','Show next step',''))}
 if(r.phase==2){
 let item=r.questions[i],c=item&&cases[item[0]],q=item&&c.q[item[1]],alt=steps[Math.floor(i*steps.length/Math.min(5,steps.length))]
 stage.innerHTML='<small>03 / '+(item?'Related viva':'Operative recall')+'</small><h1>'+esc(c?.n||t.n)+'</h1><p>'+esc(c?.stem)+'</p><h2>'+esc(q?.q||'Explain this step in your own words — '+alt[0])+'</h2>'+(show?'<div class=box>'+((q?.a||[alt[1]]).map(a=>'<p>'+esc(a)+'</p>').join(''))+'</div>'+button('miss','Review again','')+' '+button('good','Recalled','primary'):button('show','Reveal answer','primary'))}
 if(r.phase==3)stage.innerHTML='<small>04 / Debrief</small><h1>Session summary</h1><p>'+summary()+'</p><h3>Revisit</h3>'+([...new Set(r.missed)].map(a=>'<p>'+esc(a)+'</p>').join('')||'<p>No flagged steps. Explain how you would adapt to a different anatomy.</p>')+button('finish','Save session','primary')
 stage.scrollTop=0;window.scrollTo(0,0)}
 function summary(){return r.errors+' sequence retries or hints · '+r.good+' of '+(r.questions.length||Math.min(5,list[r.i].s.length))+' self-rated as recalled'}
 stage.onclick=side.onclick=e=>{
 let a=e.target.dataset.do;if(!a)return
 if(a.startsWith('start'))return begin(+a.slice(5))
 if(a=='cancel'){show=false;if(e.target.textContent!='Confirm abandon'){e.target.textContent='Confirm abandon';return}r=null}
 if(a=='phase'){r.phase++;r.at=0}
 if(a.startsWith('step')||a=='hint'){let s=list[r.i].s[r.at]
 if(a=='hint'||+a.slice(4)!=r.at){r.errors++;r.missed.push(s[0]);save();$('#feedback').textContent=a=='hint'?s[0]:'Try again. Think about what needs to happen first.';return}r.at++}
 if(a=='show')show=true
 if(a=='good'||a=='miss'){if(a=='good')r.good++;else{let item=r.questions[r.at];r.missed.push(item?cases[item[0]].q[item[1]].q:list[r.i].n)}show=false;if(++r.at>=(r.questions.length||Math.min(5,list[r.i].s.length)))r.phase=3}
 if(a=='finish'){past.unshift({n:list[r.i].n,d:new Date().toLocaleDateString('en-GB'),summary:summary()});localStorage.setItem(key,JSON.stringify(past));r=null}
 save();render()}
 let requested=new URLSearchParams(location.search).get('topic'),index=list.findIndex(t=>t.n==requested);if(requested)history.replaceState(null,'',location.pathname+location.hash)
 if(!r&&index>=0)begin(index);else render()
 let id=setInterval(()=>{if(location.hash!='#prep')clearInterval(id);else tick()},500)
}
