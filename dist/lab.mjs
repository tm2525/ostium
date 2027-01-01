import {dual,trace} from './traces.mjs'
import {airway} from './airway.mjs'
import {rounds} from './rounds.mjs'
import {volume} from "./volume.mjs"
import {grasp,jaws} from './tissue.mjs'
let compare=false,hold,tool=[],history=[],lastPull=0
import {reading} from "./reading.mjs"
import {imaging} from "./imaging.mjs"
import {draw,mesh} from './render.mjs'
import {solve} from './circuit.mjs'
import {STATES} from './states.js'
const $=s=>document.querySelector(s),stage=$('section'),side=$('aside'),TAU=2*Math.PI,{sin,cos}=Math
const range=(id,name,min,max,v,step=1)=>'<label>'+name+'<output id="'+id+'V">'+v+'</output><input type=range id="'+id+'" min="'+min+'" max="'+max+'" value="'+v+'" step="'+step+'"></label>'
const pick=(id,name,arr,i=0)=>'<label>'+name+'</label><select id="'+id+'">'+arr.map((v,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+v+'</option>').join('')+'</select>'
const val=id=>+$('#'+id).value
let parts,nodes,mitral,angle,tilt,zoom,result,visible,selected,points,phase=0,play=false,base,output,h,route,raf,interval
const footer='<footer>Educational simulation · No clinical validation. Do not use for treatment, patient sizing or surgical planning.</footer>'
const V=(x,y,z)=>[x+21,y+1318,z+15],unit=a=>a.map(v=>v/Math.hypot(...a)),cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],dot=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0)
function orient(m){
let v=m.v.slice(),center=mitral?[24.7,1301.7,-2.9]:[23.5,1317.9,19.3],n=unit(mitral?[-.69,.44,-.58]:[-.53,.84,.01]),x=unit(cross([0,1,0],n)),y=cross(n,x)
for(let i=0;i<v.length;i+=7){
let p=center.map((a,j)=>v[i+j]-a),q=v.slice(i+3,i+6),X=dot(p,x),Y=dot(p,y),Z=dot(p,n),r=Math.hypot(X,Y)
if(mitral&&m.id=='p2')Z+=Math.max(0,1-(r/17)**2)*(val('flail')-val('repair'))
if(!mitral&&['anna','vaj','crown','stj','aotr','aotl','aotn'].includes(m.id)){let k=1+val('expand')/28*Math.max(0,1-Math.abs(Z)/14);X*=k;Y*=k}
v.set(V(X,Y,Z),i);v.set([dot(q,x),dot(q,y),dot(q,n)],i+3)}
return {...m,v}
}
function surface(id,color,fn,M=96,N=16){
let v=[],ix=[]
for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){
let a=i/M,b=j/N,p=fn(a,b),d=fn(a+.0001,b).map((x,k)=>x-p[k]),e=fn(a,b+.0001).map((x,k)=>x-p[k]),n=unit(cross(d,e))
v.push(...V(...p),...n,.97)
let k=i*(N+1)+j;if(i<M&&j<N)ix.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}
return {id,v:new Float32Array(v),ix:new Uint16Array(ix),rgb:color}}
function ring(id,r,thick,z,col,oval=1){return surface(id,col,(u,w)=>[(r+thick*cos(TAU*w))*cos(TAU*u),oval*(r+thick*cos(TAU*w))*sin(TAU*u),z+thick*sin(TAU*w)])}
function build(){
compare=false;
hold=null;tool=[];history=[];lastPull=0;
const allowed=(mitral?'annm a1 a2 a3 p1 p2 p3 chm alpm pmpm':'anna vaj crown stj lcc rcc ncc aotr aotl aotn').split(' '),risk=(mitral?'cx':'his avn memb lm rcap').split(' ')
let device=val('device'),size=val('size'),d=mitral?26+2*size:19+2*size,z=val('lift')
visible=parts.filter(m=>allowed.includes(m.id)&&!(device&&!mitral&&['lcc','rcc','ncc'].includes(m.id))||$('#risk').checked&&risk.includes(m.id)).map(orient)
visible.forEach(m=>{if(risk.includes(m.id))m.rgb=[255,148,40];if(m.id=='p2')m.rgb=[242,151,113]})
let ivory=[224,220,199],teal=[69,194,191],od=[25,27,29,32,34,36][size]
if(device){
if(mitral)visible.push(ring('Annuloplasty ring',d/2,1.4,z,teal,.83))
else{
let r=(d-1)/2,height=13+size
visible.push(ring('Sewing cuff',(od+d-1)/4,(od-d+1)/4,z,ivory))
visible.push(surface('Stent envelope',[115,170,180],(a,b)=>[r*cos(TAU*a),r*sin(TAU*a),z+b*height*(.54+.46*cos(1.5*TAU*a)**6)]))
let opening=val('open')/100
for(let l=0;l<3;l++){
visible.push(surface('Illustrative cusp '+(l+1),[238,182,135],(u,w)=>{
let t=u*TAU/3+l*TAU/3,a=2*u-1,edge=Math.pow(Math.abs(a),1.35),join=(u<.5?l:l+1)*TAU/3
let R=r*(.0001+.9999*edge+opening*.83*(1-edge)),T=join*(1-opening)+t*opening
let A=r*cos(t),B=r*sin(t)
return [(1-w)*A+w*R*cos(T),(1-w)*B+w*R*sin(T),z+height*(.54+.46*cos(1.5*TAU*u/3)**6+w*(1-edge)*.26-.22*sin(w*Math.PI)*(1-edge))]
},52,24))}
visible.push(ring('Inner diameter' ,r,.35,z+.5,teal))
}
}
points.forEach(([x,y,h],i)=>{let t=Math.atan2(y/(mitral?.83:1),x),r=mitral?d/2:(od+d-1)/4
visible.push(surface('Stitch '+(i+1),[80,221,246],(u,w)=>[x+(r*cos(t)-x)*u+.23*cos(w*TAU),y+(r*sin(t)*(mitral?.83:1)-y)*u+.23*sin(w*TAU),h+(z+1-h)*u+4*sin(u*Math.PI)],24,8))})
$('#spec').innerHTML=(mitral?'Illustrative elliptical ring · '+d+' mm':'Label '+d+' mm · stent ID '+(d-1)+' mm<br>Height '+(13+size)+' mm · cuff Ø '+od+' mm')+'<br>'+points.length+' practice stitches'
paint()
}
function paint(low=false){
let cv=$('canvas');if(!cv||!visible)return
if(!compare){$('#comparePull').textContent='Compare before pull';$('#comparePull').disabled=!hold}
$('#legend').hidden=!$('#heat').checked
for(let part of visible)part.heat=!compare&&$('#heat').checked&&part===hold?.m?hold.shift:null
let N=low?410:Math.max(650,Math.min(1300,cv.clientWidth*2|0))
result=draw(tool.length?[...visible,...tool]:visible,N,angle,tilt,zoom,false,selected,999,true);cv.width=cv.height=N;cv.getContext('2d').putImageData(new ImageData(result.data,N,N),0,0)
$('#status').textContent=hold?'Traction · '+lastPull.toFixed(1)+' mm':nodes[selected]?.n||selected||'Select a structure'
}
async function theatre(){
stage.className=''
stage.innerHTML='<canvas width=750 height=750></canvas><div class=over><div><small>Operative view</small><div id=status>Preparing anatomy…</div></div><button id=top>En face</button></div><div class=tools><div class=row><button id=less>−</button><button id=side>Profile</button><button id=more>+</button></div><div class=hint>Drag to rotate · Tap anatomy to identify</div></div>'
side.innerHTML='<small>Virtual theatre</small><h1>'+(mitral?'Mitral repair':'Aortic replacement')+'</h1>'+pick('device','Stage',mitral?['Native tissue','Add ring']:['Native root','Excise cusps & add frame'],1)+pick('size',mitral?'Generic ring · mm':'INSPIRIS RESILIA 11500A · mm',Array.from({length:6},(_,i)=>(mitral?26:19)+i*2),2)+range('lift','Implant elevation · mm',-3,18,8)+(mitral?range('flail','P2 displacement · mm',0,12,6)+range('repair','P2 reduction · mm',0,12,0):range('expand','Basal ring expansion · mm',0,8,0)+range('open','Illustrative leaflet opening · %',0,100,30,5))+'<div id=spec class=box></div><label><input id=risk type=checkbox style="width:auto"> Highlight nearby risk structures</label><p class=hint>'+(mitral?'Circumflex artery':'Coronary origins, membranous septum and conduction tissue')+' · orange</p><label><input type=checkbox id=sew style="width:auto"> Place practice stitches</label><p class=hint>Tap tissue to connect it to the virtual cuff. Paths are illustrative and do not assess safe placement.</p><button id=undo>Undo stitch</button> <button id=clear>Reset</button><hr><p>'+(mitral?'P2 motion is an imposed deformation. Chordal tension and regurgitation are not calculated.':'The frame uses nominal dimensions. The leaflet shapes and movement are illustrative. Expansion changes the model symmetrically and does not represent a specific incision. <a href="https://eifu.edwards.com/eifu/5d4dd5ad46e0fb0001c61ac7/DOC-0199650A.pdf">Edwards IFU · Table 1 ↗</a>')+'</p><a href="atlas.html?op='+(mitral?'Mitral%20repair':'Root%20enlargement%20compared')+'#operations">Review operative steps ↗</a>'+footer
side.querySelector('h1').insertAdjacentHTML('afterend','<div class=row><button id=rotate class=active>Rotate</button><button id=pull>Forceps</button><button id=release>Release</button></div><div class=hint id=idea>Drag to rotate. Choose Forceps to pull native tissue.</div>')
$('#idea').insertAdjacentHTML('afterend','<label><input id=heat style="width:auto" type=checkbox> Show displacement</label><div id=legend hidden><div style="height:6px;border-radius:5px;background:linear-gradient(90deg,#286fd1,#ffe982,#ff6f36)"></div><div style="display:flex;justify-content:space-between" class=hint><span>0 mm</span><span>4.5 mm</span><span>9 mm</span></div><p class=hint>Movement from the last grasp. Colours do not indicate force or injury risk.</p></div><button id=comparePull class=full>Compare before pull</button>')
let grasping=false
function changeTool(flag){grasping=flag;$('#pull').classList.toggle('active',flag);$('#rotate').classList.toggle('active',!flag);$('#idea').textContent=flag?'Drag tissue to retract it. Release restores the last pull. Changing implant settings resets traction. Simplified elasticity, no force prediction.':'Drag to rotate. Choose Forceps to pull native tissue.';if(flag)$('#sew').checked=false}
$('#pull').onclick=()=>changeTool(true);$('#rotate').onclick=()=>changeTool(false)
$('#release').onclick=()=>{compare=false;let q=history.pop();if(q)q.m.v.set(q.rest);tool=[];hold=null;selected='';paint()}
$('#comparePull').onclick=()=>{if(!hold)return;compare=!compare
 if(compare){let saved=hold.m.v;hold.m.v=hold.rest;hold.m.heat=null;let tools=tool;tool=[];paint();tool=tools;hold.m.v=saved;$('#comparePull').textContent='Return to traction';$('#status').textContent='Before last pull'}
 else paint()}
angle=0;tilt=.32;zoom=mitral?3.05:3.65;selected='';points=[]
if(!parts){let [j,o,g]=await Promise.all(['nodes','heart','vessels'].map(f=>fetch('data/'+f+'.json').then(r=>r.json())));nodes=Object.fromEntries(j.nodes.map(n=>[n.id,n]));parts=o.concat(g).filter(t=>'aotr aotl aotn annm a1 a2 a3 p1 p2 p3 chm alpm pmpm anna vaj crown stj lcc rcc ncc cx his avn memb lm rcap'.split(' ').includes(t.node)).map(t=>mesh(t,nodes))}
let cv=$('canvas'),drag;if(!cv)return
build()
side.oninput=e=>{compare=false;if(e.target.id=='heat'){paint();return}if(e.target.id=='sew'){changeTool(false);return}if(e.target.id=='device')points=[];update(e);build()}
$('#clear').onclick=theatre;$('#undo').onclick=()=>{points.pop();build()}
$('#top').onclick=()=>{compare=false;tilt=angle=0;paint()};$('#side').onclick=()=>{compare=false;tilt=1.46;paint()}
$('#less').onclick=()=>{compare=false;zoom=Math.max(1,zoom-.5);paint()};$('#more').onclick=()=>{compare=false;zoom=Math.min(9,zoom+.5);paint()}
cv.onpointerdown=e=>{if(compare){compare=false;paint()}cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,tilt]
if(grasping){
tool=[];hold=null;paint()
let b=cv.getBoundingClientRect(),N=cv.width,x=Math.floor((e.clientX-b.left)*N/b.width),y=Math.floor((e.clientY-b.top)*N/b.height),k=x+y*N,m=visible[result.ids[k]-1]
if(!m||!nodes[m.id]||['his','avn','cx','lm','rcap'].includes(m.id)){drag=null;$('#status').textContent='Select native tissue';return}
let X=(x-N/2)/result.scale,Y=(N/2-y)/result.scale,Z=result.depth[k],z=Z*cos(tilt)-Y*sin(tilt)
hold=grasp(m,[X*cos(angle)+z*sin(angle),Y*cos(tilt)+Z*sin(tilt),z*cos(angle)-X*sin(angle)])
selected=m.id;history.push(hold);if(history.length>25)history.shift()
drag[5]=184/(zoom*b.width);lastPull=0;tool=jaws(hold.target,surface,angle,tilt);paint(true)}}
cv.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(Math.hypot(dx,dy)<4)return;drag[4]=1;if(grasping&&hold){
let x=dx*drag[5],y=-dy*drag[5],z=.38*Math.hypot(x,y),a=z*cos(tilt)-y*sin(tilt)
lastPull=hold.update([x*cos(angle)+a*sin(angle),y*cos(tilt)+z*sin(tilt),a*cos(angle)-x*sin(angle)])
tool=jaws(hold.target,surface,angle,tilt);paint(true);return}angle=drag[2]-dx*.011;tilt=drag[3]+dy*.011;paint(true)}
cv.onpointercancel=()=>drag=null
cv.onpointerup=e=>{if(!drag)return;let moved=drag[4];drag=null;if(moved||grasping)return paint()
let b=cv.getBoundingClientRect(),N=cv.width,i=Math.floor((e.clientX-b.left)*N/b.width),j=Math.floor((e.clientY-b.top)*N/b.height),k=i+N*j,m=visible[result.ids[k]-1];if(!m)return;selected=m.id
if($('#sew').checked&&nodes[m.id]&&val('device')){
let X=(i-N/2)/result.scale,Y=(N/2-j)/result.scale,Z=result.depth[k],z=Z*cos(tilt)-Y*sin(tilt)
points.push([X*cos(angle)+z*sin(angle),Y*cos(tilt)+Z*sin(tilt),z*cos(angle)-X*sin(angle)])}
build()}
}
function update(e){let el=$('#'+e.target.id+'V');if(el)el.textContent=e.target.value}
const conditions=['normal','mi','dcm','as','ar','mr','ms','vsd','hocm','tamp']
function circulation(){
stage.className='plots';base=null;phase=0
stage.innerHTML='<div class=row><button id=play>▶ Play</button><button id=pin>Pin baseline</button><button id=drop>Clear baseline</button><small id=clock></small></div><input aria-label="Cardiac cycle" id=phase type=range min=0 max=171 value=0><div id=metrics class=metrics></div><div class=box><h3>Pressure · mmHg</h3><small>LV <span style="color:#ff927b">　Aorta</span><span style="color:#bbacff">　LA</span></small>'+trace()+'<div id=trace></div></div><div class=box><h3>LV pressure–volume loop</h3><div id=loop></div></div>'
side.innerHTML='<small>Closed-loop simulation</small><h1>'+(route=='support'?'VA-ECMO':'Haemodynamics')+'</h1>'+pick('condition','Case',conditions.map(k=>STATES[k].n),route=='support'?1:Math.max(0,conditions.indexOf(new URLSearchParams(location.search).get('condition'))))+range('severity','Disease expression · %',0,100,100,5)+range('pump','VA pump target · L/min',0,6,route=='support'?3:0,.1)+range('vent','LV to aorta assist · L/min',0,4,0,.1)+'<label><input style="width:auto" id=balloon type=checkbox> Balloon counterpulsation</label>'+range('lv','LV systolic elastance · %',30,150,100,5)+range('rv','RV systolic elastance · %',30,150,100,5)+range('svr','Systemic resistance · %',50,160,100,5)+range('pvr','Pulmonary resistance · %',50,350,100,10)+'<div class=row><button id=wean>Reduce pump by 0.5</button><button id=reset>Reset</button></div><div id=summary class=box></div><details><summary>How the model works</summary>Four time-varying chambers, four valves and two vascular beds. The VA circuit transfers systemic venous volume to the arterial bed. Assist transfers LV volume to the aorta. Both flows taper under low filling. The balloon displaces 25 mL in diastole. Curves show the last of 60 simulated beats at fixed rate. The model cannot resolve cannula position, mixing, regional oxygenation or suitability for weaning. Disease sliders interpolate model parameters, not clinical grades. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10278569/">LV unloading review ↗</a></details><a href="atlas.html?op=ECMO%20cannulae#operations">Cannulation anatomy ↗</a>'+footer
if(route=='support'){
stage.querySelector('.metrics').insertAdjacentHTML('afterend','<div id=mixbox class=box></div>')
side.querySelector('#summary').insertAdjacentHTML('beforebegin',pick('returnSite','Return site · illustration',['Femoral','Central'])+range('oxygen','Native oxygen saturation · %',55,100,81)+range('membrane','Circuit oxygen saturation · %',55,100,99))}
side.oninput=e=>{update(e);compute()}
$('#reset').onclick=()=>{clearInterval(interval);play=false;circulation()}
$('#wean').onclick=()=>{$('#pump').value=Math.max(0,val('pump')-.5);$('#pumpV').textContent=val('pump');compute()}
$('#pin').onclick=()=>{base=output;chart()};$('#drop').onclick=()=>{base=null;chart()}
$('#phase').oninput=()=>{phase=val('phase');cursor()}
$('#play').onclick=()=>{play=!play;$('#play').textContent=play?'Ⅱ Pause':'▶ Play';clearInterval(interval);if(play)interval=setInterval(()=>{phase=(phase+2)%172;$('#phase').value=phase;cursor()},40)}
compute()
}
import {BASE} from './circuit.mjs'
function compute(){
let p={...BASE},o=STATES[conditions[val('condition')]].o
for(let k in o)if(typeof o[k]=='number')p[k]=(p[k]??0)+(o[k]-(p[k]??0))*val('severity')/100
p.El*=val('lv')/100;p.Er*=val('rv')/100;p.Rs*=val('svr')/100;p.Rp*=val('pvr')/100;p.pump=val('pump');p.vent=val('vent');p.balloon=$('#balloon').checked
output=solve(p);chart()
}
let sx,sy
function chart(){
const n=output.num,arr=base?[base,output]:[output],max=Math.ceil(Math.max(100,...arr.flatMap(o=>[...o.Pao,...o.Plv,...o.Pla]))/20)*20,vol=Math.ceil(Math.max(...arr.flatMap(o=>[...o.Vlv]))/25)*25
let min=Math.min(0,Math.floor(Math.min(...arr.flatMap(o=>[...o.Plv,...o.Pla]))/10)*10)
sx=v=>48+574*v/vol;sy=p=>192-174*(p-min)/(max-min)
function graph(loop){
let s='<svg viewBox="0 0 650 225" font-size="13" fill="#abbcca">'
for(let i=0;i<=4;i++){let y=18+i*43.5;s+='<path stroke="#33414c" d="M48 '+y+'h574"/><text x="5" y="'+(y+4)+'">'+Math.round(max-i*(max-min)/4)+'</text><text text-anchor="middle" x="'+(48+143.5*i)+'" y="214">'+Math.round(i*(loop?vol:860)/4)+(i==4?loop?' mL':' ms':'')+'</text>'}
for(let o of arr)for(let [k,color] of Object.entries(loop?{Plv:'#71e2cc'}:{Plv:'#71e2cc',Pao:'#ff927b',Pla:'#bbacff'})){
let path=Array.from(o[k],(p,i)=>(loop?sx(o.Vlv[i]):48+574*i/172).toFixed(2)+','+sy(p).toFixed(2)).join(' ')
s+='<polyline points="'+path+'" fill="none" stroke="'+color+'" stroke-width="2.2" '+(o==base?'opacity=".45" stroke-dasharray="5 5"':'')+'/>'}
return s+(loop?'<circle fill="white" r="5" id="ball"/>':'<path id="needle" stroke="white" stroke-width="1.5"/>')+'</svg>'}
if($('#mixbox'))$('#mixbox').innerHTML=dual(n,val('returnSite'),val('oxygen'),val('membrane'));$('#trace').innerHTML=graph(false);$('#loop').innerHTML=graph(true)
$('#metrics').innerHTML=[['Native net L/min','co'],['Pump L/min','pump'],['Assist L/min','vent'],['LVEDV mL','edv'],['LVEDP mmHg','lved'],['Mean LA mmHg','la']].map(([label,k])=>'<div class=box><small>'+label+'</small><b>'+n[k].toFixed(1)+'</b>'+(base?'Pinned '+base.num[k].toFixed(1):'')+'</div>').join('')
$('#summary').innerHTML='<small>Model outputs</small><h2>'+Math.round(n.sys)+' / '+Math.round(n.dia)+' mmHg</h2>Net systemic inflow '+(n.co+n.pump+n.vent).toFixed(2)+' L/min<br>Forward AV flow for '+output.Qav.filter(q=>q>1).length*5+' ms per beat<br>Pulse pressure '+(n.sys-n.dia).toFixed(1)+' mmHg'+(base?'<p>Dashed curves show pinned state.</p>':'')+(n.ra<0||n.lved<0||n.sys<30||n.sys>220?'<p class=flag>Extreme model state. Interpret with caution.</p>':'')
cursor()}
function cursor(){
$('#clock').textContent=phase*5+' ms · LV '+output.Plv[phase].toFixed(0)+' mmHg · '+output.Vlv[phase].toFixed(0)+' mL'
$('#ecgLine').setAttribute('d','M'+(48+574*phase/172)+' 1v59')
$('#valveEvent').textContent='Illustrative ECG · '+(output.Qav[phase]>1?'Aortic forward flow':output.Qav[phase]<-1?'Aortic reverse flow':'Minimal aortic flow')+' · LV '+output.Plv[phase].toFixed(0)+' / Ao '+output.Pao[phase].toFixed(0)+' mmHg'
$('#needle').setAttribute('d','M'+(48+574*phase/172)+' 18v174');$('#ball').setAttribute('cx',sx(output.Vlv[phase]));$('#ball').setAttribute('cy',sy(output.Plv[phase]))}
function start(){
stage.onclick=null;side.onclick=null;history=[];tool=[];hold=null;
clearInterval(interval);play=false;side.oninput=null;route=location.hash.slice(1)||'root';mitral=route=='mitral';document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash=='#'+route));side.scrollTop=stage.scrollTop=0;window.scrollTo(0,0);document.querySelector('nav .active')?.scrollIntoView({block:'nearest',inline:'nearest'})
if(route=='prep')rounds();else if(route=='scope')airway();else if(route=='volume')volume();else if(route=='reading')reading();else if(['heart','lung','coronary'].includes(route))imaging(route).catch(e=>{console.error(e);stage.textContent='Image loading failed · Reload to retry.'});else if(['flow','support'].includes(route))circulation();else theatre().catch(e=>{console.error(e);stage.textContent='Unable to load model. Reload to retry.'})}
window.onhashchange=start;start()
