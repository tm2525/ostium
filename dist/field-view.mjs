import {refine} from "./surface.mjs"
import {modify} from './exposure.mjs'
let eye=0,pull=null,mode='rotate',undo=[],hazards=[],clip=1
export function original(){return models.map(m=>m.original||m)}
export function lab(action,val){
 if(action==='lens')eye=val
 if(action==='mode')mode=val
 if(action==='danger')hazards=val
 if(action==='clip')clip=val
 if(action==='undo'&&undo.length){let [j,m]=undo.pop();if(j<0)flag.off.delete(m);else models[j]=m}
 if(action==='clear'&&models.length){models=original();undo=[];clip=1;hazards=[];mode='rotate';reset()}
 paint()
}
import{draw,mesh}from'./render.mjs'
import{bounds,hues,coarse,group}from'./regions.mjs'
const $=s=>document.querySelector(s),vp=$('#viewport'),cv=$('canvas'),ctx=cv.getContext('2d'),cache=new Map()
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
let files,nodes,models=[],shown=[],seq=0,scene,key,frame,hit,drag,hands=new Map(),angle,flag,selected,actions
export function configure(f,n,a){files=f;nodes=n;actions=a}
export function path(id){
 let a=[];while(id&&nodes[id]&&!a.includes(id)){a.push(id);id=nodes[id].p}return a
}
async function load(f){
 if(cache.has(f)){let p=cache.get(f);cache.delete(f);cache.set(f,p);return p}
 let p=fetch('data/'+f+'.json').then(r=>{if(!r.ok)throw Error(f);return r.json()}).then(a=>a.filter(o=>nodes[o.node]).map(o=>{
 let m=mesh(o,nodes);m.file=f;m.path=path(m.id);m.type=group(m);if(hues[m.col])m.rgb=hues[m.col];return m
 })).catch(e=>{cache.delete(f);throw e})
 cache.set(f,p);while(cache.size>11)cache.delete(cache.keys().next().value)
 return p
}
function fit(list,margin=1.1){
 let b=bounds(list);angle.center=b.center;angle.span=Math.max(7,b.span*margin);angle.zoom=1
}
function reset(){
 let d=scene.dir,[x,y,z]=Array.isArray(d)?d:({mitral:[-.65,.55,-.5],aortic:[-.6,1,.12],tricuspid:[-1,.4,.1]}[d]||[.18,.08,1])
 angle={yaw:Math.atan2(x,z),pitch:Math.atan2(y,Math.hypot(x,z)),zoom:1}
 let a=models.filter(m=>scene.focus?.some(k=>m.path.includes(k)))
 fit(models,.88)
 if(a.length){let b=bounds(a);angle.center=b.center;angle.span=Math.min(angle.span,Math.max(42,b.span*1.24))}
 if(key==='4/0'){angle.center=[20,1318,14];angle.span=192}
 flag={labels:true,reveal:false,isolate:false,off:new Set()}
}
export async function show(s,k,id){
 eye=0;pull=null;clip=1;mode="rotate";undo=[];hazards=[];let n=++seq;scene=s;key=k;models=[];hit=drag=null;hands.clear();cancelAnimationFrame(frame);cv.width=10
 $('#tags').replaceChildren();$('#leaders').replaceChildren();$('#loading').textContent='Loading anatomy…';$('#caption').textContent='';$('#orient').textContent=''
 selected=id
 try{
 let a=(await Promise.all([...new Set(s.ids.map(i=>files[i]))].map(load))).flat().filter(m=>s.ids.includes(m.id)&&files[m.id]===m.file)
 if(n!==seq)return
 if(!a.length)throw Error()
 models=a;bounds(a);reset();$('#loading').textContent=''
 paint()
 if(selected&&hit&&!hasTarget()){
 flag.reveal=true;paint()
 if(!hasTarget()){let a=models.filter(m=>m.path.includes(selected));if(a.length){fit(a,1.3);paint()}}
 }
 }catch(err){if(n===seq){$('#loading').innerHTML='3D requires a connection or the full offline pack.<br><a href="plates.html#library">Study illustrated plates →</a>';console.error(err)}}
}
function hasTarget(){return hit?.ids.some(i=>i&&shown[i-1].path.includes(selected))}
export function parts(){return [...new Map(models.map(m=>[m.id,m])).values()]}
export function isOff(id){return flag?.off.has(id)}
export function select(id){
 selected=id
 if(!models.length)return
 let matches=models.filter(m=>m.path.includes(id))
 matches.forEach(m=>flag.off.delete(m.id))
 if(flag.isolate&&matches.length)fit(matches,1.12)
 else if(matches.length&&(!hasTarget()||angle.zoom>1.6)){let b=bounds(matches);angle.center=b.center;angle.zoom=1;angle.span=clamp(b.span*1.6,Math.min(70,angle.span),Math.max(135,angle.span));flag.reveal=true}
 paint()
}
export function change(type,val){
 if(!models.length)return
 if(type==='reset')reset()
 else if(type==='zoom')angle.zoom=clamp(angle.zoom*val,.3,6)
 else if(type==='center'){let a=models.filter(m=>m.path.includes(selected));if(a.length){a.forEach(m=>flag.off.delete(m.id));fit(a,1.55);flag.reveal=!flag.isolate}}
 else if(type==='angle')[angle.yaw,angle.pitch]=val
 else if(type==='off'){flag.isolate=false;for(let id of val)flag.off.has(id)?flag.off.delete(id):flag.off.add(id)}
 else if(type==='restore'){flag.off.clear();flag.isolate=false;reset()}
 else if(type==='fit'){if(shown.length)fit(shown,.93)}
 else if(type==='isolate'){
 let a=models.filter(m=>m.path.includes(selected))
 if(!a.length)return
 if(flag.isolate){let labels=flag.labels;reset();flag.labels=labels;flag.reveal=true}
 else{a.forEach(m=>flag.off.delete(m.id));flag.isolate=true;fit(a)}
 }else flag[type]=!flag[type]
 paint()
}
function paint(low=false){
 if(!models.length)return
 let w=vp.clientWidth,h=vp.clientHeight,size=Math.min(w,h),N=low?295:clamp(Math.round(size*1.7),560,1150)
 if(!size)return
 cv.style.width=cv.style.height=size+'px'
 shown=models.filter(m=>!flag.off.has(m.id)&&(!flag.isolate||m.path.includes(selected)))
 let s=angle,focus=[],list=shown.map((m,j)=>{
 let a=low?coarse(m):m.path.includes(selected)&&!m.original?refine(m):m
 if(m.path.includes(selected)||hazards.includes(m.id)){focus.push(j);return {...a,rgb:hazards.includes(m.id)?[255,168,45]:[52,229,183]}}
 return a})
 let render=arr=>draw(arr,N,s.yaw,s.pitch,s.zoom*184/s.span,false,'',clip===1?3000:clip*s.span*.7,true,{eye:eye*s.span,material:!low,center:s.center,crop:key==='4/0'&&!flag.isolate&&s.center[1]===1318})
 hit=render(list)
 let {ids,data}=hit
 if((flag.reveal||hazards.length)&&focus.length&&!flag.isolate){
 let top=render(focus.map(i=>list[i]))
 for(let i=0;i<ids.length;i++){
 if(top.ids[i]){
 let j=focus[top.ids[i]-1],behind=hit.depth[i]>top.depth[i]+.2
 if(behind){for(let c=0;c<3;c++)data[4*i+c]=top.data[4*i+c]*.83+data[4*i+c]*.17;data[4*i+3]=255}
 ids[i]=j+1;hit.depth[i]=top.depth[i]
 }else if(ids[i])data[4*i+3]=105
 }}
 cv.width=cv.height=N;ctx.putImageData(new ImageData(data,N,N),0,0)
 $('#tags').replaceChildren();$('#leaders').replaceChildren()
 if(low)return
 $('#loading').textContent=ids.some(Boolean)?'':'Outside view · use reset or fit'
 let front=[Math.sin(s.yaw)*Math.cos(s.pitch),Math.sin(s.pitch),Math.cos(s.yaw)*Math.cos(s.pitch)],axis=front.map(Math.abs),idx=axis.indexOf(Math.max(...axis))
 $('#orient').textContent=(eye?'Scope · ':'')+[['Right','Left'],['Inferior','Superior'],['Posterior','Anterior']][idx][+(front[idx]>0)]+(axis[idx]<.97?' oblique':'')+' · '+Math.round(s.zoom*100)+'%'
 for(let k of ['labels','reveal','isolate']){$('#'+k).classList.toggle('on',flag[k]);$('#'+k).setAttribute('aria-pressed',flag[k])}
 $('#reveal').disabled=!focus.length||flag.isolate;$('#isolate').disabled=!models.some(m=>m.path.includes(selected))
 $('#caption').textContent=(nodes[selected]?.n||scene.n)+(flag.isolate?' · isolated':flag.reveal&&focus.length?' · through tissue':!focus.length?' · hidden':!hasTarget()?' · obscured':'')
 if(flag.labels&&mode==='rotate')annotate(w,h,size,N)
}
function annotate(w,h,size,N){
 let a=new Map(),chosen=scene.chain||[]
 for(let j=0;j<N*N;j+=3){
 let m=shown[hit.ids[j]-1];if(!m)continue
 let p=a.get(m.id);if(!p){p={id:m.id,sum:0,x:0,y:0,sel:m.path.includes(selected),near:Infinity};a.set(m.id,p)}
 p.x+=j%N;p.y+=Math.floor(j/N);p.sum++
 }
 let max=h<310?4:w<560?6:8,pins=[...a.values()].filter(p=>p.sum>18||p.sel).sort((a,b)=>Number(b.sel)-Number(a.sel)||Number(chosen.includes(b.id))-Number(chosen.includes(a.id))||b.sum-a.sum).slice(0,max)
 for(let p of pins){p.x/=p.sum;p.y/=p.sum}
 let set=new Map(pins.map(p=>[p.id,p]))
 for(let j=0;j<N*N;j+=3){let p=set.get(shown[hit.ids[j]-1]?.id);if(!p)continue
 let x=j%N,y=Math.floor(j/N),d=(x-p.x)**2+(y-p.y)**2
 if(d<p.near){p.near=d;p.X=(w-size)/2+x*size/N;p.Y=(h-size)/2+y*size/N}}
 let lines='',used=[[],[]]
 for(let p of pins){
 let side=+(p.X>w*.5);if(used[side].length>=max/2)side=1-side
 let ty=clamp(p.Y,18,h-(side?128:43)),step=h<310?28:36
 for(let d=0;d<12;d++){let v=ty+(d%2?1:-1)*Math.ceil(d/2)*step;if(v<15||v>h-(side?116:35)||used[side].some(y=>Math.abs(y-v)<step-1))continue;ty=v;break}
 if(used[side].some(y=>Math.abs(y-ty)<step-1))continue
 used[side].push(ty)
 let b=document.createElement('button');b.textContent=nodes[p.id].n;b.title=b.textContent;b.className=p.sel?'on':'';b.style[side?'right':'left']='9px';b.style.top=ty+'px';b.onclick=()=>actions.pick(p.id);$('#tags').append(b)
 let end=side?w-b.offsetWidth-9:b.offsetWidth+9,color=p.sel?'#84f9d7':'#c2d9e4'
 lines+='<path d="M'+p.X+' '+p.Y+' L'+(end+(side?-9:9))+' '+ty+' H'+end+'" fill="none" stroke="'+color+'" opacity=".7"/><circle cx="'+p.X+'" cy="'+p.Y+'" r="3.2" fill="'+color+'" stroke="#122430"/>'
 }
 $('#leaders').innerHTML=lines
}
import {grasp} from './tissue.mjs'
import {unproject} from './craft.mjs'
function startPull(e){
 if(!hit)return
 let b=cv.getBoundingClientRect(),N=cv.width,X=Math.floor((e.x-b.left)*N/b.width),Y=Math.floor((e.y-b.top)*N/b.height)
 if(X<0||Y<0||X>=N||Y>=N)return
 let index=X+Y*N,m=shown[hit.ids[index]-1]
 if(!m||m.v.length>1000000)return
 let z=hit.depth[index],scale=hit.scale/(eye?1-z/(eye*angle.span):1),p=unproject((X-N/2)/scale,(N/2-Y)/scale,z,angle,1)
 let q={...m,v:m.v.slice(),proxy:null,original:m.original||m},j=models.indexOf(m)
 pull={j,m,q,px:N/b.width/scale,solver:grasp(q,p.map((x,i)=>x-[21,1318,15][i]),Math.min(22,Math.max(5,angle.span/angle.zoom*.12)))}
}
function movePull(x,y){
 if(!pull)return
 let {j,q,px,solver}=pull,delta=unproject(px*x,-px*y,0,{...angle,center:[0,0,0]},1)
 solver.update(delta);q.proxy=null;models[j]=q
}
const distance=()=>{let [a,b]=hands.values();return Math.hypot(a.x-b.x,a.y-b.y)}
vp.onpointerdown=e=>{
 if(!models.length||e.target.closest('button,a'))return
 vp.setPointerCapture(e.pointerId);hands.set(e.pointerId,e)
 if(hands.size===1)drag={x:e.x,y:e.y,...angle}
 else if(drag){if(pull){models[pull.j]=pull.m;pull=null}drag.d=distance()||1;drag.zoom=angle.zoom;drag.moved=true}
}
vp.onpointermove=e=>{
 if(!drag||!hands.has(e.pointerId))return
 hands.set(e.pointerId,e);let x=e.x-drag.x,y=e.y-drag.y
 if(hands.size===1&&mode!=='rotate'&&!drag.d){
 if(mode==='pull'&&Math.hypot(x,y)>3){
 if(!pull)startPull(drag)
 if(pull){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{movePull(x,y);paint(true)})}}
 return}
 if(hands.size>1)angle.zoom=clamp(drag.zoom*distance()/drag.d,.3,6)
 else{if(drag.d||Math.hypot(x,y)<4)return;angle.yaw=drag.yaw-x*.009;angle.pitch=drag.pitch+y*.009}
 drag.moved=true;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>paint(true))
}
vp.onpointercancel=()=>{if(pull)models[pull.j]=pull.m;pull=null;drag=null;hands.clear();cancelAnimationFrame(frame);paint()}
vp.onpointerup=e=>{
 hands.delete(e.pointerId);if(!drag||hands.size)return
 let d=drag;drag=null;cancelAnimationFrame(frame);if(pull){
 movePull(e.x-d.x,e.y-d.y);undo.push([pull.j,pull.m]);if(undo.length>8)undo.shift();pull=null;paint();return
 }
 if(d.moved||d.d)return paint()
 if(!hit)return;let b=cv.getBoundingClientRect(),N=cv.width,x=Math.floor((e.x-b.left)*N/b.width),y=Math.floor((e.y-b.top)*N/b.height)
 if(x<0||x>=N||y<0||y>=N)return
 if(mode!=='rotate'){
 let X=Math.floor((d.x-b.left)*N/b.width),Y=Math.floor((d.y-b.top)*N/b.height),k=X+Y*N,m=shown[hit.ids[k]-1]
 if(!m||X<0||X>=N||Y<0||Y>=N)return
 if(mode==='remove'){flag.off.add(m.id);undo.push([-1,m.id]);paint();actions.message?.('Hidden · '+nodes[m.id].n);return}
 if(mode==='pull'&&Math.hypot(x-X,y-Y)<2)return
 if(m.v.length>1200000||m.cut&&mode==='split'){actions.message?.('Undo or reset before another cut');return}
 let scale=hit.scale/(eye?1-hit.depth[k]/(eye*angle.span):1),j=models.indexOf(m),q=modify(m,angle,(X-N/2)/scale,(N/2-Y)/scale,hit.depth[k],scale,mode,x-X,y-Y,Math.min(22,Math.max(5,angle.span/angle.zoom*.12)))
 q.cut=m.cut||mode==='split';q.original=m.original||m;undo.push([j,m]);if(undo.length>8)undo.shift()
 models[j]=q;paint();actions.message?.((mode==='split'?'Opened ':'Retracted ')+nodes[m.id].n);return
 }
 let m=shown[hit.ids[y*N+x]-1];if(m)actions.pick(m.id)
}
vp.onwheel=e=>{if(!angle)return;e.preventDefault();change('zoom',Math.exp(-e.deltaY*.001))}
let resize
new ResizeObserver(()=>{clearTimeout(resize);resize=setTimeout(()=>paint(),80)}).observe(vp)
