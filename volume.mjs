import{options}from'./scan-options.mjs'
import {draw} from './render.mjs'
import {download} from './solid.mjs'
import {unproject} from './craft.mjs'
import {raster,grow,occupancy,tint,midpoint} from './masks.mjs'
import {loadFiles,loadSample,ctPlane,drawCT,pixel,WIN,_t} from './ct.js'
const $=s=>document.querySelector(s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
export function reconstruct(v,limit){
 const [X,Y,Z]=v.n,{W,d,o,c,K}=v,L=X*Y,T=Array.from({length:256},(_,i)=>_t.dec(i,K)).findIndex(h=>h>=limit)
 if(T<0)return new Float32Array()
 let pts=new Float32Array(7*850000),n=0,count=0
 const basis=W.map(r=>r.map((x,i)=>x/(W[0][i]**2+W[1][i]**2+W[2][i]**2)))
 for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1,k=z*L+y*X+1;x<X-1;x++,k++){
 if(d[k]<T||d[k-1]>=T&&d[k+1]>=T&&d[k-X]>=T&&d[k+X]>=T&&d[k-L]>=T&&d[k+L]>=T)continue
 let i=count++<850000?n++:Math.floor(Math.random()*count);if(i>=850000)continue
 let a=d[k-1]-d[k+1],b=d[k-X]-d[k+X],e=d[k-L]-d[k+L],s=0
 for(let j=0;j<3;j++){
 let r=W[j],h=basis[j];pts[i*7+j]=o[j]+r[0]*x+r[1]*y+r[2]*z-c[j]
 let m=h[0]*a+h[1]*b+h[2]*e;pts[i*7+3+j]=m;s+=m*m}
 s=Math.sqrt(s)||1;for(let j=3;j<6;j++)pts[i*7+j]/=s;pts[i*7+6]=d[k]
 }
 return pts.subarray(0,n*7)
}
export function volume(){
 const stage=$('section'),side=$('aside')
 stage.className='plots'
 stage.innerHTML='<div class=tiles><div><small>3D surface · drag to rotate</small><canvas id=surface width=500 height=500 style="touch-action:none"></canvas></div>'+['Axial','Coronal','Sagittal'].map((n,i)=>'<div><small>'+n+'</small><canvas id="plane'+i+'" width=440 height=440></canvas></div>').join('')+'</div>'
 side.innerHTML='<small>Reconstruction</small><h1>Volume lab</h1><p>Choose a teaching scan or open a de-identified CT locally. The viewer processes files in memory. Do not use identifiable data.</p><div class=row><button id=cardiac>Heart</button><button id=chest>Chest</button><button id=remove>Clear</button></div><label>Local CT · DICOM series, ZIP, NIfTI or NRRD<input type=file multiple id=files></label><p id=note aria-live=polite></p><label>Surface threshold · approximate HU<output id=level></output><input type=range id=hu min=-600 max=1100 value=250 step=10></label><label>Clip from front<input type=range id=clip min=-100 max=100 value=100></label><label>3D zoom<input type=range id=zoom min=1 max=4 step=.1 value=1></label><label>Window<select id=win>'+Object.keys(WIN).map(k=>'<option value="'+k+'">'+WIN[k][0]+'</option>').join('')+'</select></label><p>Tap a plane or the surface to move the linked cursor. Mark two positions for a straight-line distance.</p><button id=mark>Mark A</button> <button id=reset>Clear marks</button><div id=distance class=box></div><footer>Compressed intensity threshold surface. Unrelated structures can merge. Registered outlines are precomputed for the two teaching scans only. Mask volumes describe the selection, not organ function. No diagnostic use. Select one CT series at a time.</footer>'
 $('#note').insertAdjacentHTML('afterend',`<div class=box><small>Segmentation practice</small><div id=registered><label>Registered teaching masks<select id=part></select></label><button class="primary full" id=extract>Show structure</button></div>
<p class=hint id=maskStatus>Choose a structure or place the cursor on a CT slice.</p>
<details><summary>Grow or edit at the crosshair</summary>
<p class=hint>Connected voxels within the chosen intensity range and radius are included. Check for spread into adjacent structures.</p>
<label>Tolerance · ± HU<input type=number id=tolerance min=1 max=600 value=70></label><label>Radius · mm<input type=number id=radius min=1 max=100 value=25></label>
<div class=row><button id=replace>Grow</button><button id=addMask>Add</button><button id=subMask>Subtract</button></div></details>
<div class=row><button id=undoMask>Undo</button><button id=clearMask>Clear mask</button></div></div>
<div class=box><small>Surface reconstruction</small><p>Choose or grow a mask above. Check the outline on all three slices. Smoothing changes boundaries and may merge nearby surfaces.</p>
<label>Surface<select id=blend><option value=3>Light smoothing</option><option value=0>Voxel faces</option><option value=7>Extra smoothing</option></select></label>
<div class=row><button id=buildMesh disabled>Build mesh</button><button id=pointsOnly disabled>Points</button><button id=stl disabled>Local STL ↓</button></div><p id=meshInfo aria-live=polite></p>
<div class=row><button id=pinMesh disabled>Keep layer</button><button id=emptyLayers>Clear layers</button></div><div id=meshLayers></div><p class=hint>Keep up to three additional meshes from the same scan. Retained layers reappear with the next mesh. Only the current selection is tinted on the slices and exported.</p><details><summary>Reconstruction references</summary><p>Master Techniques · Thoracic, PDF 329 and 370–371. Compare the airway, arteries and veins separately. Registered masks are teaching approximations. Small branches may be absent, disconnected or merged.</p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5179351/">3D CT bronchography and angiography ↗</a><br><a href="https://slicer.readthedocs.io/en/latest/user_guide/modules/segmentations.html">3D Slicer · segmentation concepts ↗</a></details><p class=hint>Millimetres relative to scan centre. STL contains geometry only. Anatomy can be identifying. Keep files private. No implant sizing or clinical use.</p></div>
<label>Slice position<select id=axis><option>Axial</option><option>Coronal</option><option>Sagittal</option></select><input type=range min=0 max=1000 id=slice></label>`)
 let mask=null,prior=null,tag='',model=null,job=0
 function install(m,name,centre=false){
 if(m&&!m.some(Boolean)){ $('#maskStatus').textContent='No filled voxels. Try another selection.';return }
 prior={mask,tag};mask=m;tag=name
 if(centre)center=midpoint(v,mask)
 rebuild()}
 $('#extract').onclick=async()=>{
 if(!v?.sample)return
 let j=++job,r=$('#part'),ids=r.value.split(' '),name=r.selectedOptions[0].textContent
 $('#maskStatus').textContent='Mapping registered anatomy…'
 try{let source=model||await fetch('data/x_pt'+(v.sample=='heart'?1:2)+'.json').then(r=>r.json())
 if(j!=job||!cv.isConnected)return;model=source;install(raster(v,model,ids),name,true)}
 catch{if(j==job&&cv.isConnected)$('#maskStatus').textContent='Could not load this teaching mask.'}}
 for(let action of ['replace','addMask','subMask'])$('#'+action).onclick=()=>{
 if(!v)return;job++
 try{let tol=+$('#tolerance').value,rad=+$('#radius').value
 if(tol<1||tol>600||rad<1||rad>100)throw Error('Use 1–600 HU and 1–100 mm.')
 if(!mask&&action=='subMask')throw Error('Create a mask before subtracting.')
 let m=grow(v,center,tol,rad)
 if(mask&&action!='replace')for(let i=0;i<m.length;i++)m[i]=action=='addMask'?mask[i]|m[i]:mask[i]&&!m[i]?1:0
 install(m,action=='replace'?'Connected region':'Edited mask')}
 catch(e){$('#maskStatus').textContent=e.message}}
 $('#undoMask').onclick=()=>{if(!prior||!v)return;job++;mask=prior.mask;tag=prior.tag;prior=null;rebuild()}
 $('#clearMask').onclick=()=>{if(v){job++;install(null,'')}}
 function position(){if(!v)return;let axis=[1,2,0][$('#axis').selectedIndex];$('#slice').value=500+(center[axis]-v.c[axis])/v.e[axis]*1000}
 $('#axis').onchange=position
 $('#slice').oninput=()=>{if(!v)return;let axis=[1,2,0][$('#axis').selectedIndex];center[axis]=v.c[axis]+v.e[axis]*($('#slice').value/1000-.5);planes();surface()}
 let v,pts,hit,center,marks=[],a=.3,t=.12,run=0,drag,cv=$('#surface')
 let solid,worker,projection,kept=[],focus=[0,0,0],width=1
 function layers(){
 $('#meshLayers').replaceChildren()
 for(let m of kept){let b=document.createElement('button');b.textContent=m.id+' ×';b.style.color='rgb('+m.rgb.join(',')+')';b.onclick=()=>{kept=kept.filter(a=>a!==m);layers();surface()};$('#meshLayers').append(b)}
 $('#pinMesh').disabled=!solid||kept.length>=3||kept.includes(solid)
 $('#emptyLayers').disabled=!kept.length
 if(!solid)return
 let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
 for(let m of [...kept,solid])for(let i=0;i<m.v.length;i+=7)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],m.v[i+j]);hi[j]=Math.max(hi[j],m.v[i+j])}
 focus=hi.map((x,j)=>(x+lo[j])/2);width=Math.max(5,Math.hypot(...hi.map((x,j)=>x-lo[j])))
 }
 $('#pinMesh').onclick=()=>{if(!solid||kept.includes(solid))return;solid.rgb=[[244,156,108],[123,175,254],[240,213,114]].find(c=>!kept.some(m=>m.rgb[0]===c[0]));kept.push(solid);layers();surface()}
 $('#emptyLayers').onclick=()=>{kept=[];if(solid)solid.rgb=[77,195,175];layers();surface()}
 function invalidate(){
 worker?.terminate();worker=null;solid=projection=null;layers()
 $('#meshInfo').textContent='';$('#stl').disabled=$('#pointsOnly').disabled=true;$('#buildMesh').disabled=!mask
 }
 $('#buildMesh').onclick=()=>{
 if(!v||!mask)return
 invalidate();surface();$('#buildMesh').disabled=true;$('#meshInfo').textContent='Triangulating the mask…'
 const done=({m,error})=>{
 worker?.terminate();worker=null;if(!cv.isConnected)return
 $('#buildMesh').disabled=false
 if(error){$('#meshInfo').textContent=error;return}
 solid=m;solid.id=tag;layers();$('#zoom').value=1;$('#clip').value=100;$('#meshInfo').textContent=(m.ix.length/3).toLocaleString()+' faces · '+(m.v.length/7).toLocaleString()+' vertices'+(m.edge?' · Mask reaches the scan edge. Surface is truncated.':'')
 $('#stl').disabled=$('#pointsOnly').disabled=false;surface()
 }
 try{worker=new Worker(new URL('./solid-worker.mjs',import.meta.url),{type:'module'})
 worker.onmessage=e=>done(e.data);worker.onerror=()=>done({error:'Mesh unavailable. Try a smaller region.'})
 let {n,W,o,c}=v;worker.postMessage({v:{n,W,o,c},mask,cycles:+$('#blend').value})}catch(e){done({error:'Worker unavailable on this device.'})}
 }
 $('#blend').onchange=()=>{invalidate();surface()}
 $('#pointsOnly').onclick=()=>{invalidate();surface()}
 $('#stl').onclick=()=>{if(solid)download([solid])}
 function empty(){kept=[];invalidate();$('#buildMesh').disabled=true;job++;mask=prior=model=null;tag='';$('#registered').hidden=true;$('#maskStatus').textContent='No mask';$('#hu').disabled=false;v=pts=hit=center=null;marks=[];$('#files').value='';$('#mark').textContent='Mark A';$('#distance').textContent='No points';stage.querySelectorAll('canvas').forEach(c=>c.width=c.width)}
 async function load(type,files){
 let id=++run;empty();$('#note').textContent='Loading volume…'
 try{
 let data=files?await loadFiles(files,24000000):await loadSample(type)
 if(id!=run||!cv.isConnected)return
 if(data.warn)throw Error('Choose a CT series.')
 v=data;$('#registered').hidden=!v.sample;$('#part').innerHTML=options(v.sample).map(([n,k])=>'<option value="'+k+'">'+n+'</option>').join('');center=v.c.slice();$('#hu').value=type=='lung'?380:250;$('#win').value=type=='lung'?'lung':'ves';$('#clip').value=100;$('#zoom').value=1;rebuild()
 }catch(e){if(id==run&&cv.isConnected){empty();$('#note').textContent='Unable to reconstruct. Choose one supported de-identified CT series.'}}
 }
 function rebuild(){if(!v)return;invalidate();$('#hu').disabled=!!mask;$('#undoMask').disabled=!prior;$('#clearMask').disabled=!mask
 if(mask){
 const {count,ml}=occupancy(v,mask)
 $('#maskStatus').textContent=tag+' · '+count.toLocaleString()+' voxels · '+ml.toFixed(1)+' mL mask volume. Inspect all planes before interpreting.'
 let binary=new Uint8Array(mask.length);for(let i=0;i<mask.length;i++)binary[i]=mask[i]*255
 pts=reconstruct({...v,d:binary,K:null},0)
 }else{$('#maskStatus').textContent='Select a teaching mask or grow from the crosshair.';pts=reconstruct(v,+$('#hu').value)}
 $('#level').textContent=$('#hu').value;$('#note').textContent=v.n.join(' × ')+' voxels · '+(pts.length/7).toLocaleString()+' surface samples';planes();surface()}
 function planes(){position();
 if(!v)return
 ;['ax','cor','sag'].forEach((k,i)=>{
 let axis=[1,2,0][i],p=ctPlane(v,k,.5+(center[axis]-v.c[axis])*(i==2?1:-1)/v.e[axis],false)
 p.size=Math.max(...v.e)*1.03
 let c=$('#plane'+i),N=c.width,g=c.getContext('2d');drawCT(c,v,p,$('#win').value);if(mask)tint(c,v,p,mask)
 let q=center.map((x,j)=>x-p.o[j]),x=N*(.5+dot(q,p.u)/p.size),y=N*(.5+dot(q,p.b)/p.size)
 g.strokeStyle='#65ffe9bc';g.beginPath();g.moveTo(x,0);g.lineTo(x,N);g.moveTo(0,y);g.lineTo(N,y);g.stroke()
 c.onclick=e=>{if(!v)return;let r=c.getBoundingClientRect();center=pixel(p,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height).map((x,j)=>v.c[j]+Math.min(v.e[j]/2,Math.max(-v.e[j]/2,x-v.c[j])));planes();surface()}
 })
 }
 function surface(){
 if(!pts)return
 let N=cv.width,g=cv.getContext('2d'),im=g.createImageData(N,N),pixels=new Uint32Array(im.data.buffer),depth=new Float32Array(N*N).fill(-1e4),s=Math.sin(a),c=Math.cos(a),w=Math.sin(t),u=Math.cos(t),span=solid?width:Math.max(...v.e),sc=N*.89*$('#zoom').value/span,clip=span*$('#clip').value/200,r=Math.min(6,Math.max(1,Math.round(sc*Math.max(...v.e.map((x,i)=>x/v.n[[0,2,1][i]]))*.55)))
 if(solid){
 projection=draw([...new Set([...kept,solid])],N,a,t,sc*184/N,false,'',clip,true,{center:focus,two:true})
 im.data.set(projection.data)
 }else{
 hit=new Int32Array(N*N).fill(-1)
 for(let i=0;i<pts.length;i+=7){
 let x=pts[i],y=pts[i+1],z=pts[i+2],h=x*s+z*c,Z=h*u+y*w
 if(Z>clip)continue
 let X=(N/2+sc*(x*c-z*s))|0,Y=(N/2-sc*(y*u-h*w))|0
 if(X<r||Y<r||X>=N-r||Y>=N-r)continue
 let nx=pts[i+3],ny=pts[i+4],nz=pts[i+5],b=nx*s+nz*c
 let light=.3+.7*Math.max(0,-.48*(nx*c-nz*s)+.52*(ny*u-b*w)+.7*(b*u+ny*w)),q=(light*(180+pts[i+6]*.28))|0
 let color=mask?(0xff000000|((q*.90|0)<<16)|(q<<8)|(q*.47|0)):0xff000000|((q*.71|0)<<16)|((q*.84|0)<<8)|q
 for(let j=-r;j<=r;j++)for(let l=-r;l<=r;l++){
 let k=X+l+(Y+j)*N;if(Z<=depth[k]||j*j+l*l>r*r+1)continue
 depth[k]=Z;hit[k]=i;pixels[k]=color}
 }
 }
 g.putImageData(im,0,0)
 for(let [i,p] of [center,...marks].entries()){let [x,y,z]=p.map((n,j)=>n-v.c[j]-(solid?focus[j]:0));g.beginPath();g.arc(N/2+sc*(x*c-z*s),N/2-sc*(y*u-(x*s+z*c)*w),i?6:9,0,Math.PI*2);g.lineWidth=2;g.strokeStyle=i?'#ffbd77':'#65ffdf';g.stroke()}
 }
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,a,t]}
 cv.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(Math.hypot(dx,dy)<4)return;drag[4]=1;a=drag[2]-dx*.012;t=drag[3]+dy*.012;surface()}
 cv.onpointercancel=()=>{drag=null;surface()}
 cv.onpointerup=e=>{let d=drag;drag=null;if(!d||d[4]||!hit){surface();return}
 if(solid&&projection){let b=cv.getBoundingClientRect(),N=cv.width,x=Math.floor(N*(e.clientX-b.left)/b.width),y=Math.floor(N*(e.clientY-b.top)/b.height),k=x+N*y
 if(projection.ids[k]){center=unproject((x-N/2)/projection.scale,(N/2-y)/projection.scale,projection.depth[k],{center:v.c.map((x,i)=>x+focus[i]),yaw:a,pitch:t});planes();surface()}return}
 let b=cv.getBoundingClientRect(),i=hit[Math.floor(cv.width*(e.clientX-b.left)/b.width)+cv.width*Math.floor(cv.height*(e.clientY-b.top)/b.height)];if(i>=0){center=v.c.map((x,j)=>x+pts[i+j]);planes();surface()}}
 $('#mark').onclick=()=>{if(!v)return;if(marks.length==2)marks=[];marks.push(center.slice());$('#mark').textContent=marks.length==1?'Mark B':'New distance';$('#distance').textContent=marks.length==1?'Move the cursor to B':Math.hypot(...marks[0].map((x,i)=>x-marks[1][i])).toFixed(1)+' mm · straight line';surface()}
 $('#reset').onclick=()=>{marks=[];$('#mark').textContent='Mark A';$('#distance').textContent='No points';surface()}
 $('#files').onchange=e=>{let files=Array.from(e.target.files);if(files.length)load('local',files)}
 $('#remove').onclick=()=>{run++;empty();$('#note').textContent='Volume cleared'}
 $('#cardiac').onclick=()=>load('heart');$('#chest').onclick=()=>load('lung')
 $('#hu').onchange=rebuild;$('#hu').oninput=()=>$('#level').textContent=$('#hu').value
 $('#clip').oninput=$('#zoom').oninput=surface;$('#win').onchange=planes
 const query=new URLSearchParams(location.search);load(query.get('sample')==='lung'?'lung':'heart').then(()=>{let part=$('#part');if(v&&part&&[...part.options].some(o=>o.value===query.get('mask'))){part.value=query.get('mask');$('#extract').click()}})
}
