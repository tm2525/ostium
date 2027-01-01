import {loadSample,drawCT,ctPlane,labelsIn,WIN} from './ct.js'
import {mesh,draw} from './render.mjs'
const $=s=>document.querySelector(s),stage=$('section'),side=$('aside')
let generation=0,nodes
const fetchData=f=>fetch('data/'+f+'.json').then(r=>r.json())
const name=id=>nodes[id]?.n||id
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const opt=(v,n)=>'<option value="'+v+'">'+n+'</option>'
const footer='<footer>Teaching views only · No diagnostic use. <a href="README.md">Credits</a></footer>'
export async function imaging(which){
let gen=++generation
stage.className='plots';stage.innerHTML='<h2>Loading teaching views…</h2>';side.oninput=null;side.innerHTML=''
if(!nodes)nodes=Object.fromEntries((await fetchData('nodes')).nodes.map(n=>[n.id,n]))
if(which=='coronary')return coronary(gen)
let v=await loadSample(which)
if(gen!=generation||location.hash!='#'+which)return
let pos=v.c.slice(),keys=['ax','cor','sag'],ids=[1,2,0],labs=v.lab
stage.innerHTML='<div class=tiles>'+['Axial','Coronal','Sagittal'].map((n,i)=>'<div><small>'+n+'</small><canvas width=460 height=460 id="c'+i+'"></canvas></div>').join('')+'<div class=box><small>Linked crosshair</small><h3 id=focus></h3><p>Tap any plane to move the crosshair in all three views.</p><div id=near></div></div></div>'
side.innerHTML='<small>Sample CT · 3D Slicer</small><h1>'+v.name+'</h1><label>Display window</label><select id=win>'+Object.entries(WIN).map(([k,s])=>opt(k,s[0])).join('')+'</select><label>Jump to landmark</label><select id=land><option value="">Choose structure</option>'+labs.map(([id],i)=>opt(i,name(id))).join('')+'</select>'+['Superior ↔ inferior','Anterior ↔ posterior','Right ↔ left'].map((s,i)=>'<label>'+s+'</label><input type=range id=l'+i+' min=0 max=1000>').join('')+'<button id=reset>Centre scan</button><p class=hint>Approximate landmarks on cropped, compressed CT. One sample at a time.</p><a href="lab.html#'+(which=='heart'?'lung':'heart')+'">Switch to '+(which=='heart'?'lung':'heart')+' CT</a><a href="atlas.html#scan">WebGL scan & model ↗</a>'+footer
$('#win').value=which=='heart'?'ves':'lung'
function paint(){
let near=new Set()
keys.forEach((k,i)=>{
let axis=ids[i],a=i==2?1:-1,lev=.5+a*(pos[axis]-v.c[axis])/v.e[axis],p=ctPlane(v,k,lev,false),cv=$('#c'+i),ctx=cv.getContext('2d'),N=cv.width
$('#l'+i).value=lev*1000;drawCT(cv,v,p,$('#win').value)
let delta=pos.map((x,j)=>x-p.o[j]),x=N*(.5+dot(delta,p.u)/p.size),y=N*(.5+dot(delta,p.b)/p.size)
ctx.strokeStyle='#61ffddb0';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,N);ctx.moveTo(0,y);ctx.lineTo(N,y);ctx.stroke()
for(let [id,l,t] of labelsIn(v,p)){if(Math.hypot(l*N-x,t*N-y)<24)near.add(id)}
cv.onclick=e=>{let r=cv.getBoundingClientRect(),u=(e.clientX-r.left)/r.width-.5,b=(e.clientY-r.top)/r.height-.5;pos=p.o.map((n,j)=>v.c[j]+Math.max(-v.e[j]*.499,Math.min(v.e[j]*.499,n-v.c[j]+p.size*(p.u[j]*u+p.b[j]*b))));paint()}
})
$('#near').textContent=Array.from(near).map(name).join(' · ')||'No labelled point nearby'
$('#focus').textContent=pos.map(x=>x.toFixed(0)).join(' / ')+' mm'}
side.oninput=e=>{let id=e.target.id;if(id=='land'&&e.target.value!==''){let path=labs[+e.target.value][1];pos=path[path.length>>1].slice()}else if(/^l\d/.test(id)){let i=+id[1],j=ids[i];pos[j]=v.c[j]+(i==2?1:-1)*(e.target.value/1000-.5)*v.e[j];$('#land').value=''}paint()}
$('#reset').onclick=()=>{pos=v.c.slice();$('#land').value='';paint()};paint()
}
async function coronary(gen){
let heart=(await fetchData('heart')).filter(o=>['myo','art','atr','sept'].includes(nodes[o.node].col)).map(o=>mesh(o,nodes))
if(gen!=generation||location.hash!='#coronary')return
let arteries=heart.filter(m=>m.col=='art'),selected='lm'
stage.innerHTML='<div class=tiles><div><small>Anterior anatomy</small><canvas width=540 height=540 id=an></canvas></div><div><small>Projected vessels</small><canvas width=540 height=540 id=ang></canvas></div></div><div class=box id=desc></div>'
side.innerHTML='<small>Linked coronary anatomy</small><h1>Projection lab</h1><label>Branch</label><select id=branch>'+[...new Set(arteries.map(m=>m.id))].map(id=>opt(id,name(id))).join('')+'</select><label id=az></label><input id=yaw type=range min=-90 max=90 value=40><label id=el></label><input id=pitch type=range min=-60 max=60 value=-25><button id=reset>Reset projection</button><p>Tap either image to identify a vessel on both. These are orthographic mesh projections. Overlapping structures can obscure one another.</p><a href="atlas.html?op=Coronary%20circulation#operations">Coronary tour ↗</a>'+footer
function paint(){
let a=+$('#yaw').value,b=+$('#pitch').value
$('#az').textContent=(a>=0?'LAO ':'RAO ')+Math.abs(a)+'°';$('#el').textContent=(b>=0?'Cranial ':'Caudal ')+Math.abs(b)+'°'
$('#branch').value=selected
for(let [cv,list,y,p] of [[$('#an'),heart,.2,.16],[$('#ang'),arteries,a*Math.PI/180,b*Math.PI/180]]){
let N=cv.width,r=draw(list,N,y,p,1.03,false,selected,999)
if(cv.id=='ang')for(let i=0;i<r.ids.length;i++){
let m=list[r.ids[i]-1];if(m?.id==selected)continue
let g=m?32:196;r.data.set([g,g+3,g+7,255],4*i)}
cv.getContext('2d').putImageData(new ImageData(r.data,N,N),0,0)
cv.onclick=e=>{let b=cv.getBoundingClientRect(),m=list[r.ids[Math.floor((e.clientY-b.top)*N/b.height)*N+Math.floor((e.clientX-b.left)*N/b.width)]-1];if(m?.col=='art'){selected=m.id;paint()}}
}
$('#desc').innerHTML='<h2>'+name(selected)+'</h2>';$('#desc').append(nodes[selected].d||'')}
side.oninput=e=>{if(e.target.id=='branch')selected=e.target.value;paint()};$('#reset').onclick=()=>{$('#yaw').value=40;$('#pitch').value=-25;paint()};paint()
}
