import {downloads} from './download.mjs'
import {projected} from './ppm.mjs'
import {guide} from './reading.mjs'
import {examiner} from './exam.mjs'
import {mesh,draw} from './render.mjs'
const $=x=>document.querySelector(x),cv=$('canvas'),panel=$('article'),get=f=>fetch(f+'.json').then(r=>r.json()),pages=['Explore','Operate','Measure','Imaging','Physiology','Learn','Cases'],html=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replace(/‹(.*?)›/g,'<sup> [$1]</sup>'),btn=(s,f,k='line')=>'<button class="'+k+'" data-f="'+f+'">'+html(s)+'</button>',link=(s,h,k='line')=>'<a class="'+k+'" href="atlas.html'+h+'">'+s+'</a>',title=(a,b)=>'<small>'+a+'</small><h1>'+html(b)+'</h1>',oplink=(n,i=1)=>'?op='+encodeURIComponent(n)+'&step='+i+'#operations'
let nodes={},list=[],all=[],result,mode=0,yaw=.24,pitch=.12,zoom=.92,sel='',cut=200,drag,frame,points=[],page=0,tours=[],ops={},cases=[],op='Valve-sparing root: David',ci=9,qi=0,reveal=false,steps=0,deadline=0,stats=JSON.parse(localStorage.getItem('ostium-study')||'{}'),grade='',test='',msg='',learn=false
function paint(low=false){
if(!all.length)return
let N=low?340:Math.min(1150,Math.round(cv.clientWidth*devicePixelRatio)||800)
list=all.filter(m=>mode==1||!m.lung).filter(m=>mode!=2||['art','vein','pa','pv'].includes(m.col)).filter(m=>mode!=3||['valve','chord','fib','pap'].includes(m.col))
result=draw(list,N,yaw,pitch,zoom,mode==1,sel,cut)
cv.width=cv.height=N;cv.getContext('2d').putImageData(new ImageData(result.data,N,N),0,0)
$('#status').textContent=nodes[sel]?.n||['Cardiac anatomy','Thorax','Vasculature','Valve apparatus'][mode]
$('#region').textContent=['01 / Heart','02 / Lungs & heart','03 / Vessels','04 / Valves'][mode]
$('#marks').innerHTML='<svg width="100%" height="100%" viewBox="0 0 100 100" style="position:absolute"><polyline fill="none" stroke="#82fff0" stroke-width=".4" points="'+points.map(p=>p[0]*100+','+p[1]*100).join(' ')+'"/></svg>'+points.map(p=>'<i class=dot style="left:'+p[0]*100+'%;top:'+p[1]*100+'%"></i>').join('')
}
function move(){points=[];cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>paint());if(page==2)readout()}
function reset(){yaw=.24;pitch=.12;zoom=mode==3?1.7:.92;sel='';cut=200;move();render()}
$('#reset').onclick=reset
$('#front').onclick=()=>{yaw=pitch=0;move()};$('#back').onclick=()=>{yaw=Math.PI;pitch=0;move()}
function scale(f){zoom=Math.max(.45,Math.min(5,zoom*f));move()}
$('#plus').onclick=()=>scale(1.2);$('#minus').onclick=()=>scale(.83)
cv.onwheel=e=>{e.preventDefault();scale(e.deltaY>0?.91:1.1)}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch,false]}
cv.onpointermove=e=>{if(!drag)return;let x=e.clientX-drag[0],y=e.clientY-drag[1];if(Math.abs(x)+Math.abs(y)<4&&!drag[4])return;drag[4]=true;yaw=drag[2]-x*.01;pitch=Math.max(-1.56,Math.min(1.56,drag[3]+y*.01));points=[];cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>paint(true))}
cv.onpointercancel=()=>{drag=null;move()}
cv.onpointerup=e=>{if(!drag)return;let d=drag;drag=null;if(d[4]||!result)return move()
let r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,N=cv.width,I=Math.floor(y*N)*N+Math.floor(x*N),m=list[result.ids[I]-1];if(!m)return
sel=m.id;if(test&&page==5){msg=sel==test?'Correct · '+nodes[test].n:'You selected '+nodes[sel].n+'. Try again.';if(sel==test)test=''}
if(page==2){points.push([x,y,x*N/result.scale,y*N/result.scale,result.depth[I]]);readout()}else if(page==0||page==5)render();paint()}
function readout(){if(!$('#out'))return;let sum=0;points.slice(1).forEach((p,i)=>sum+=Math.hypot(...p.slice(2).map((a,j)=>a-points[i][j+2])));$('#out').textContent=points.length<2?points.length?'Select the next landmark':'Select two surface landmarks':sum.toFixed(1)+' mm · '+points.length+' points';if(points.length===3){let [a,b,c]=points.map(p=>p.slice(2)),u=a.map((x,i)=>x-b[i]),v=c.map((x,i)=>x-b[i]),d=Math.hypot(...u)*Math.hypot(...v);if(d){let angle=Math.acos(Math.max(-1,Math.min(1,u.reduce((t,x,i)=>t+x*v[i],0)/d)));$('#out').textContent+=' · '+(angle*180/Math.PI).toFixed(1)+'° · triangle '+(.5*d*Math.sin(angle)).toFixed(1)+' mm²'}}}
async function init(){
let [n,t,c,o]=await Promise.all([get('data/nodes'),get('tour'),get('data/cases'),get('data/opd')]);nodes=Object.fromEntries(n.nodes.map(x=>[x.id,x]));tours=t;cases=c;ops=o;route()
let [h,v,l]=await Promise.all(['heart','vessels','lungs'].map(x=>get('data/'+x)))
all=h.concat(v.filter(o=>'arch bca lcca lsa pt rpa lpa svc ivc lspv lipv rspv ripv aot aotr aotl aotn'.split(' ').includes(o.node))).filter(o=>nodes[o.node].col!='cond').map(o=>mesh(o,nodes)).concat(l.filter(o=>/^seg|air|lung/.test(nodes[o.node].col)).map(o=>({...mesh(o,nodes),lung:true})));paint()}
function layers(){return '<div class=row>'+['Heart','Lungs','Vessels','Valves'].map((n,i)=>btn(n,'mode'+i,i==mode?'active':'')).join('')+'</div><br><label>Section depth</label><input aria-label="Section depth" type=range min=-140 max=200 value='+cut+' id=cut>'}
function explore(){let n=nodes[sel];return title('Anatomy studio',n?.n||'Explore anatomy')+'<p>'+html(n?.d||'Rotate the model and select a structure to inspect its anatomy.')+'</p>'+(n?link('Isolate in atlas','?part='+sel+'#explore'):'')+layers()+'<a class="primary full" href="anatomy.html#'+[0,13,11,6][mode]+'">Explore the surgical atlas</a>'+'<hr><small>Quick access</small><a class="line" href="anatomy.html">Surgical atlas · 33 views</a><a class=line href="lab.html#root">Virtual aortic replacement</a><a class=line href="lab.html#mitral">Mitral repair lab</a><a class=line href="lab.html#support">VA-ECMO simulator</a>'+btn('15-minute theatre prep','prep')+link('Compare operative approaches','#compare')+btn('Test my anatomy','test')}
function picker(arr,i,id){return '<select aria-label="Choose topic" id='+id+'>'+arr.map((v,j)=>'<option value='+j+(j===i?' selected':'')+'>'+html(v)+'</option>').join('')+'</select>'}
function operate(){
let ti=tours.findIndex(t=>t.n==op),t=tours[ti],o=ops[op]||{},s=t.s[steps],a=s[2]!=null?o.x?.[s[2]]:o.s?.[s[0]],b=o.b||{}
return title('Operative rehearsal',op)+'<a class=line href="lab.html#'+(/mitral/i.test(op)?'mitral':/ECMO/i.test(op)?'support':/aortic|root/i.test(op)?'root':'flow')+'">Open simulation lab</a>'+picker(tours.map(t=>t.n),ti,'op')+'<a class="primary full" href="anatomy.html?case='+ti+'&step='+steps+'">Dissect this step</a>'+link('Open 3D walkthrough',oplink(op,steps+1),'primary full')+btn(deadline?'End session':'Start 15-minute prep','timer','full')+'<div class=clock></div><p>'+html(t.d)+'</p>'+(/mitral/i.test(op)?guide(1):/aortic valve|root/i.test(op)?guide(0):/ecmo|bypass set/i.test(op)?guide(2):/right upper/i.test(op)?guide(3):/coronary bypass/i.test(op)?guide(4):'')+Object.entries(b).map(([k,v])=>'<details><summary>'+({when:'Indications',plan:'Planning',pos:'Position',in:'Access',by:'Bypass',kit:'Equipment'}[k]||k)+'</summary>'+html(v)+'</details>').join('')+'<div class=box><small>Step '+(steps+1)+' / '+t.s.length+'</small><h2>'+html(s[0])+'</h2><p>'+html(s[1])+'</p>'+(a?.do||[]).map(x=>'<p>'+html(x)+'</p>').join('')+(a?.risk?'<p class=flag>At risk · '+html(a.risk)+'</p>':'')+(a?.bad?'<p class=flag>Risk · '+html(a.bad)+'</p>':'')+(a?.ok?'<p>Check · '+html(a.ok)+'</p>':'')+'<div class=row>'+(steps?btn('Previous','prev',''):'')+(steps<t.s.length-1?btn('Next step','next','primary'):btn('Finish','done','primary'))+'</div></div>'+Object.entries(o.e||{}).map(([k,v])=>'<details><summary>'+({chk:'Final checks',close:'Closure',post:'Postoperative care',comp:'Complications',alt:'Alternatives'}[k]||k)+'</summary>'+html(v)+'</details>').join('')+link('Theatre simulation','#theatre')+btn('Practise a viva','cases')+'<details><summary>References & source codes</summary>'+(o.R||[]).map((r,i)=>'<p>'+(i+1)+'. '+html(r[0])+'</p>').join('')+'</details>'}
function measure(){return title('Model geometry','Measure')+'<p>Tap points on the model to trace a 3D path. Three points give the included angle and triangle area. Changing the view clears the path.</p><div class=box><h2 id=out></h2>'+btn('Undo','undo','')+' '+btn('Clear','clear','')+' '+btn('Save','save','')+'</div>'+layers()+link('LV measurements & disease stages','#measure')+'<a class=line href="lab.html#root">Virtual prosthesis comparison</a><hr><h2>Projected indexed EOA</h2><label>EOA in cm²</label><input type=number id=eo step=.01 placeholder="Reference EOA"><label>BSA in m²</label><input type=number id=bs step=.01 placeholder="Body surface area"><label>BMI category</label><select id=bmi><option value="">Select BMI category</option><option value="0">Under 30 kg/m²</option><option value="1">30 kg/m² or above</option></select><label>Second reference EOA · optional</label><input type=number id=eo2 step=.01 placeholder="Comparison EOA"><div id=idx></div><p class=hint>Use published effective orifice areas for each device and size. Geometric area and stent diameter cannot substitute for EOA. Classification uses unrounded values.</p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12047503/">VARC-3 definitions ↗</a>'+link('Root enlargement comparison',oplink('Root enlargement compared'))+'<h3>Saved paths</h3>'+html((stats.paths||[]).join(' · '))}
function imaging(){return title('Imaging suite','Scan & correlate')+'<a class="primary full" href="lab.html#heart">Linked CT planes</a><a class=line href="lab.html#scope">Virtual bronchoscopy</a><a class=line href="lab.html#volume">Reconstruct a CT volume</a><a class=line href="lab.html#coronary">Coronary projection lab</a><p>Follow the anatomy from cross-section to surgical exposure. Interactive scans require WebGL2.</p>'+link('CT & simulated echo','#scan','primary full')+link('CT levels',oplink('CT levels'))+link('Coronary projections',oplink('Coronary circulation'))+link('TAVI landmarks',oplink('Transcatheter aortic valve: what CT measures'))+'<hr><small>Operative comparison</small><h2>Aortic exposure</h2><img style="width:100%" alt="Hemi-sternotomy model" src="data/cmp/avr-hemi-0.webp"><img style="width:100%" alt="Anterior thoracotomy model" src="data/cmp/avr-rant-0.webp">'+link('Compare all approaches','#compare')}
function phys(){return title('Cardiac cycle','Physiology')+'<a class="primary full" href="lab.html#support">VA-ECMO & unloading</a><a class=line href="lab.html#flow">Pressure–volume simulator</a><p>Adjust pump support, contractility, valve disease and vascular resistance. Pin a baseline and scrub through the same beat on both graphs.</p>'+link('Open beating heart','#physiology')+link('Valve disease stages','#measure')+link('Explore cannulation',oplink('ECMO cannulae'))}
function due(){return Object.entries(stats.cards||{}).filter(([k,v])=>v<=Date.now()).map(([k])=>k)}
function study(){return title('Active recall','Learn')+'<a class=line href="lab.html#reading">Textbooks, guidelines & trials</a>'+'<div class=box><small>On this device</small><h2>'+Object.keys(stats.cards||{}).length+' / 438 questions reviewed</h2><p>'+due().length+' due · '+(stats.done||[]).length+' walkthroughs completed</p>'+btn(due().length?'Review due cards':'Start a viva','due','primary')+'</div><h2>Identify on the model</h2><p>'+html(msg)+'</p>'+(test?'<h3>Find '+html(nodes[test].n)+'</h3>':'')+btn('New anatomy challenge','test')+link('Step drills & anatomy quiz','#learn')+btn('Choose a clinical case','cases')}
function viva(){let c=cases[ci],q=c.q[qi],v=q.v||{sel:q.find};return title(c.h,c.n)+picker(cases.map(x=>x.h+' · '+x.n),ci,'case')+'<p>'+html(c.stem)+'</p><div class=box><small>Question '+(qi+1)+' / '+c.q.length+'</small><h2>'+html(q.q)+'</h2>'+(reveal?'<ul>'+(q.a||[nodes[q.find]?.n||q.find]).map(x=>'<li>'+html(x)+'</li>').join('')+'</ul>'+(v.t?link('Show related anatomy',oplink(v.t,v.i)):v.sel?link('Show structure','?part='+v.sel+'#explore'):'')+'<p>Review again in</p><div class=row>'+btn('10 min','again','')+btn('1 day','day','')+btn('7 days','week','primary')+'</div>':btn('Reveal answer','reveal','primary'))+'</div>'+btn('Next question','skip')+btn('Learning progress','learn')}
function render(){
panel.innerHTML=[explore,operate,measure,imaging,phys,study,viva][page]()
$('nav').innerHTML=pages.map((n,i)=>btn(n,'go'+i,page===i?'active':'')).join('')
$('main').classList.toggle('reading',[1,3,4,6].includes(page))
if($('#cut'))$('#cut').oninput=e=>{cut=+e.target.value;move()}
if(page==2){readout();$('#eo').oninput=$('#eo2').oninput=$('#bmi').oninput=$('#bs').oninput=()=>{let b=+$('#bs').value,category=$('#bmi').value;$('#idx').innerHTML=['eo','eo2'].map((id,i)=>{let a=+$('#'+id).value;return a>0&&b>0?'<p>'+('AB'[i])+' · '+(category===''?(a/b).toFixed(3)+' cm²/m²':projected(a,b,category==='1'))+'</p>':''}).join('')}}
if(page==1)$('#op').onchange=e=>{op=tours[+e.target.value].n;steps=0;render()}
if(page==5){panel.insertAdjacentHTML('beforeend','<hr><div id=downloadPanel></div>');downloads($('#downloadPanel'))}
if(page==6&&!reveal){let c=cases[ci],q=c.q[qi];panel.querySelector('[data-f=reveal]').before(examiner(c,q,q.a||[nodes[q.find]?.n||q.find]))}
if(page==6)$('#case').onchange=e=>{ci=+e.target.value;qi=0;reveal=false;render()}
}
function route(){points=[];page=Math.max(0,pages.map(n=>n.toLowerCase()).indexOf(location.hash.slice(1)));render();$('aside').scrollTop=0;window.scrollTo(0,0);requestAnimationFrame(()=>paint())}
function go(i){let h='#'+pages[i].toLowerCase();if(location.hash===h)route();else location.hash=h}
function persist(){localStorage.setItem('ostium-study',JSON.stringify(stats))}
function next(){if(++qi>=cases[ci].q.length){ci=(ci+1)%cases.length;qi=0}reveal=false}
document.onclick=e=>{
let f=e.target.closest('button')?.dataset.f;if(!f)return
if(f.startsWith('go'))return go(+f.slice(2))
if(f.startsWith('mode')){mode=+f.slice(4);return reset()}
if(f=='prep'){location.href='lab.html#prep';return}
if(f=='timer'){location.href='lab.html?topic='+encodeURIComponent(op)+'#prep';return}
if(f=='prev')steps--
if(f=='next')steps++
if(f=='done'){stats.done=[...new Set([...(stats.done||[]),op])];persist();deadline=0;return go(5)}
if(f=='learn')return go(5)
if(f=='cases'){if(page==1){let r=/root|aortic valve|ross/i.test(op)?9:/coronary/i.test(op)?0:cases.findIndex(c=>c.h.toLowerCase().includes(op.split(' ')[0].toLowerCase()));if(r>=0)ci=r;qi=0;reveal=false}return go(6)}
if(f=='test'){mode=0;reset();paint();let pool=[...new Set(result?.ids||[])].filter(i=>i&&['arch','pt','svc','ivc','raa','laa','aot','ladm','rab','rvin','rvout'].includes(list[i-1].id));if(pool.length)test=list[pool[Math.floor(Math.random()*pool.length)]-1].id;msg=test?'Tap the requested structure.':'Wait for the model, then retry.';return go(5)}
if(f=='due'){if(due().length)[ci,qi]=due()[0].split('-').map(Number);reveal=false;return go(6)}
if(f=='skip')next()
if(f=='reveal')reveal=true
if(['again','day','week'].includes(f)){stats.cards??={};stats.cards[ci+'-'+qi]=Date.now()+({again:600000,day:86400000,week:604800000}[f]);persist();next()}
if(f=='save'&&points.length>=2){stats.paths=[nodes[sel].n+' '+$('#out').textContent,...stats.paths||[]];persist()}
if(f=='undo'||f=='clear'){points=f=='undo'?points.slice(0,-1):[];paint();readout();return}
render();if(f=='next'||f=='prev')$('.box').scrollIntoView({block:'nearest'})
}
setInterval(()=>{let el=$('.clock');if(!el||!deadline)return;let s=Math.max(0,Math.ceil((deadline-Date.now())/1000));el.textContent=s?Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' · '+(s>660?'Review anatomy and access':s>240?'Rehearse steps and risks':'Viva and debrief'):'Session complete'},500)
window.onhashchange=route
init().catch(e=>{$('#status').textContent='Model unavailable · Try Operate or Cases';console.error(e)})
