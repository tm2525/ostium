// "This patient in 3D": the anatomy of the person in a sample scan, as meshes made from that scan by computer (pt/ folder), shown at true size in the place of the model.
// Data: data/x_pt1.json (heart scan), data/x_pt2.json (lung scan). Meshes are already turned into the model's frame, 1 unit = 1 mm of the patient.
const F={heart:'x_pt1',lung:'x_pt2'},LAY=[['heart','Heart'],['cor','Coronaries'],['ves','Great vessels'],['pul','Lung vessels'],['air','Airway'],['lung','Lungs'],['nod','Nodules'],['bone','Bones'],['oth','Oesophagus']];
const PLANES=[['','Whole'],[0,'Axial cut'],[1,'Coronal cut'],[2,'Sagittal cut']],PX='pt:';
export function makePatient(A){
 const{T,$,esc,rc,sc}=A,P={on:null,key:''};let D=null,mode='pt',cutI='',lay=new Set(),clear=1,lines=1,save=null,rings=null,row=-1,job=0,busy='',lic=0;const data={};
 const mine=()=>A.parts.filter(p=>p.pt),ids=()=>D.parts.reduce((s,o)=>s.add(o.id),new Set());
 P.has=n=>!!F[n];P.busy=()=>busy;
 // ---------- opening: the scan stays as it is underneath and comes back on closing
 P.open=async name=>{if(!F[name]||P.on==name)return;const j=++job;busy='Loading this patient';A.renderTab();
  try{if(!data[name]){const r=await fetch(`./data/${F[name]}.json`);if(!r.ok)throw Error('patient');data[name]=await r.json()}}catch(e){console.error(e);if(j==job){busy='This patient could not be loaded. Check the connection and try again.';A.renderTab()}return}
  if(j!=job||rc.s!=name||!rc.v?.sample||!A.scan)return void(busy='');
  if(P.on)P.close(1);A.quiet();D=data[name];const v=rc.v;save={pos:A.cam.position.clone(),tgt:A.C.target.clone(),up:A.cam.up.clone(),link:v.link,vis:A.parts.map(p=>[p,p.vis,p.ghost]),sel:A.sel,on:rc.on,lev:rc.lev,i:sc.i,big:$('#scan').classList.contains('big'),win:rc.win,zoom:rc.zoom,lab:rc.lab};
  v.link=D.link;const reg=o=>{const id=PX+o.id;if(A.by[id])return;const b=A.by[o.id],r=b?b.root:A.by[o.r||'heart'];A.by[id]={...(b||{}),id,p:b?b.p:o.r||'heart',n:o.n||b.n,k:o.k||b?.k||'',col:o.c||b?.col,kids:[],par:null,root:r,line:r.line,refs:undefined,_l:undefined,q:o.q||'',v:undefined,i:undefined,f:undefined,pt:o.t||'',base:b?o.id:'',src:'P',x:b?.x,lay:o.l,tw:o.tw||(b?[o.id]:[]),d:b?.d||o.a||''}};
  for(let i=0;i<D.parts.length;i++){const o=D.parts[i];reg(o);A.add({...o,node:PX+o.id,name:o.m||RCN()});const p=A.parts.at(-1);p.pt=1;tint(p);const k=A.base.indexOf(p);if(k>=0)A.base.splice(k,1);if(i%25==24){await new Promise(r=>setTimeout(r));if(j!=job)return void drop()}}
  P.on=name;busy='';mode='pt';cutI='';row=-1;lay=new Set(D.open);clear=D.clear??1;rc.on=null;A.sel=null;A.hist();A.beatLock(1);$('#scan').classList.remove('big');$('#scan').classList.add('pt');show();A.setUp(new T.Vector3(0,1,0));A.info();view(D.dir||[.25,.1,1]);A.renderTab();$('#panel').scrollTop=0};
 // in the lifelike look, lung arteries (blue-grey) and veins (red) are set further apart than on the model, because here they are followed far out side by side
 const TINT={pa:'#7f86b4',pv:'#c4534b'},tint=p=>{const c=TINT[p.n.col],u=p.m.material.userData,f=u.look;if(!c)return;u.look=v=>{f(v);if(v)p.m.material.color.set(c)};u.look(A.life)};
 const RCN=()=>rc.v.name+', this patient';
 function drop(){const out=A.parts.filter(p=>p.pt);for(const p of out){A.S.remove(p.m);p.m.geometry.dispose();p.m.material.dispose();p.cap?.material.dispose();p.idm?.dispose()}A.parts=A.parts.filter(p=>!p.pt);for(const k in A.by)if(k.startsWith(PX))delete A.by[k];ring(-1);busy=''}
 // quiet: another view is taking over, so the scan view is not drawn again
 P.close=quiet=>{job++;busy='';if(!P.on)return;$('#scan').classList.remove('pt');const s=save;P.on=null;P.key='';drop();save=null;if(rc.v)rc.v.link=s.link;A.hist();A.beatLock(0);if(A.sel?.startsWith?.(PX))A.sel=null;for(const[p,v,g]of s.vis){p.vis=v;p.ghost=g}rc.on=null;Object.assign(rc,{win:s.win,zoom:s.zoom,lab:s.lab,lev:s.lev});sc.i=s.i;A.rekey();
  if(quiet)return;A.scanSet(1);for(const[p,v,g]of s.vis){p.vis=v;p.ghost=g}if(s.on&&A.by[s.on]){rc.on=s.on;A.sel=s.on}$('#scan').classList.toggle('big',s.big);A.apply();A.name();A.info();A.cam.up.copy(s.up);A.setUp(s.up);A.goto(s.pos,s.tgt);A.renderTab()};
 // ---------- what is on show
 const twin=id=>(A.by[PX+id]?.tw||[]).flatMap(A.leafs);// the same structure in the model
 function show(){const me=new Set(),L=A.by;for(const p of A.parts){if(p.pt){const on=mode!='model'&&lay.has(p.n.lay);p.vis=+on;p.ghost=+(on&&p.n.lay=='lung'&&clear);continue}p.vis=0;p.ghost=0}
  if(mode!='pt'){for(const id of ids())if(lay.has(L[PX+id].lay))for(const n of twin(id))me.add(n);for(const p of A.parts)if(!p.pt&&me.has(p.n)){p.vis=1;p.ghost=+(mode=='both'||p.n.root.id=='lung'&&!/air|pa|pv/.test(p.n.col)&&clear)}}
  if(A.sel&&!A.parts.some(p=>p.vis&&p.n.id==A.sel)){A.sel=null;A.info()}P.key=[P.on,mode,cutI,[...lay],lines,clear].join();P.plane()}
 P.plane=()=>{A.plane(cutI!=='');A.apply();A.offset()};
 // frame what is on show; when cut, only what the cut leaves
 function view(dir,now){const v=A.parts.filter(p=>p.vis),h=cutI===''?[]:v.filter(p=>p.pt&&/heart|lung/.test(p.n.lay)),k=h.length?h:v.filter(p=>p.pt&&!p.ghost&&p.n.lay!='bone'),b=new T.Box3(),q=new T.Vector3(),pl=cutI===''?null:A.cutPlane();for(const p of k.length?k:v){if(!pl){b.union(p.m.geometry.boundingBox);continue}const a=p.m.geometry.attributes.position;for(let i=0;i<a.count;i+=5){q.fromBufferAttribute(a,i);if(pl.distanceToPoint(q)>=0)b.expandByPoint(q)}}if(!b.isEmpty())A.look(new T.Vector3(...dir),b,now)}
 // the cut face looks at the viewer: from the feet, from the front, from the patient's left
 function cutTo(i,l){cutI=i;if(i===''){show();return view(D.dir||[.25,.1,1])}sc.i=i;rc.lev=l??D.lev?.[i]??.5;show();view([[.12,-1,.5],[.3,.22,1],[1,.2,.35]][i])}
 // ---------- lines of the 3D surfaces on the scan picture, so that the fit can be judged
 P.lines=(x,S)=>{if(rc.on&&!A.sel){rc.on=null;A.name()}if(!lines||cutI===''&&$('#scan').hidden)return;const g=A.geom(),n=g.u.clone().cross(g.b),f=S/g.size;x.lineWidth=Math.max(1,S/330);
  for(const p of A.parts){if(!p.pt||!p.vis)continue;const s=p.m.geometry.boundingSphere;if(Math.abs(n.dot(s.center)-n.dot(g.o))>s.radius)continue;const a=p.m.geometry.attributes.position.array,ix=p.m.geometry.index.array,m=a.length/3,d=new Float32Array(m);for(let i=0;i<m;i++)d[i]=(a[i*3]-g.o.x)*n.x+(a[i*3+1]-g.o.y)*n.y+(a[i*3+2]-g.o.z)*n.z;
   x.beginPath();const e=(i,j)=>{const t=d[i]/(d[i]-d[j]),X=a[i*3]+(a[j*3]-a[i*3])*t-g.o.x,Y=a[i*3+1]+(a[j*3+1]-a[i*3+1])*t-g.o.y,Z=a[i*3+2]+(a[j*3+2]-a[i*3+2])*t-g.o.z;return[(X*g.u.x+Y*g.u.y+Z*g.u.z)*f+S/2,(X*g.b.x+Y*g.b.y+Z*g.b.z)*f+S/2]};
   for(let i=0;i<ix.length;i+=3){const A_=ix[i],B=ix[i+1],C_=ix[i+2],q=(d[A_]>0)+(d[B]>0)*2+(d[C_]>0)*4;if(!q||q==7)continue;const r=q==1||q==6?[A_,B,A_,C_]:q==2||q==5?[B,A_,B,C_]:[C_,A_,C_,B],u=e(r[0],r[1]),w=e(r[2],r[3]);x.moveTo(u[0],u[1]);x.lineTo(w[0],w[1])}
   x.strokeStyle=p.n.id==A.sel?'#ffd400':A.COL[p.n.col]?.[0]||'#fff';x.stroke()}};
 // ---------- tapping
 P.label=()=>{const k=rc.on&&PX+rc.on;A.sel=k&&A.by[k]&&A.parts.some(p=>p.n.id==k&&p.vis)?k:null;A.mode(A.sel?'info':'panel');A.info();A.apply()};
 P.focus=id=>{const n=A.by[id];if(!lay.has(n.lay)||mode=='model'){lay.add(n.lay);if(mode=='model')mode='pt';show()}const b=new T.Box3();A.parts.filter(p=>p.n.id==id).forEach(p=>b.union(p.m.geometry.boundingBox));A.pick(id,RCN());const s=b.getSize(new T.Vector3()).length();A.look(null,b.expandByScalar(Math.max(10,s*.3)));A.renderTab()};
 function ring(i){if(rings){A.S.remove(rings);rings.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});rings=null}row=i;const m=i>=0&&D.meas[i];if(!m?.g){A.draw();return}rings=new T.Group();
  for(const l of m.g){const g=new T.TubeGeometry(new T.CatmullRomCurve3(l.map(q=>new T.Vector3(...q)),!m.open),Math.max(24,l.length*2),.7,6,!m.open);const k=new T.Mesh(g,new T.MeshBasicMaterial({color:'#00c2b0',depthTest:false,transparent:true,toneMapped:false}));k.renderOrder=9;k.raycast=()=>{};rings.add(k)}A.S.add(rings);A.draw()}
 function measure(i){if(i==row)return ring(-1),A.renderTab();const m=D.meas[i];if(mode=='model')mode='pt';if(m.l)lay=new Set(m.l);cutI='';show();ring(i);if(m.g){const b=new T.Box3();m.g.flat().forEach(q=>b.expandByPoint(new T.Vector3(...q)));const n=b.getSize(new T.Vector3()).length();A.look(new T.Vector3(...(m.d||[.3,.15,1])),b.expandByScalar(Math.max(35,n*.5)))}A.renderTab()}
 // ---------- the panel
 P.button=()=>rc.v?.sample&&F[rc.v.sample]?`<p style="margin:10px 0"><button class="pill solid ptb" data-pt="open">This patient in 3D</button></p>${busy?`<p class="lead" role="status">${esc(busy)}</p>`:''}`:'';
 P.tab=el=>{const b=(k,v,l,on)=>`<button class="pill" data-pt="${k}" data-pv="${v}" aria-pressed="${!!on}">${l}</button>`,W=A.wide();
  el.innerHTML=`<div class="seg">${Object.entries(A.SCANS).map(([k,s])=>b('scan',k,s.n,k==P.on)).join('')}<button class="pill" data-pt="close">Close 3D</button></div>
 <div class="depth"><h2>${esc(D.title)}</h2><p style="min-height:0">${esc(D.sub)}</p></div>
 <div class="seg ptw" role="group" aria-label="Compare with the model">${b('mode','pt','Patient',mode=='pt')}${b('mode','both','Compare with the model',mode=='both')}${b('mode','model','Model only',mode=='model')}</div>
 ${mode=='pt'?'':`<p class="lead">${mode=='both'?'The patient is solid and the model is see-through. Both are at true size, turned to match by landmarks.':'The model, from the same side. Switch back and forth to see what differs.'}</p>`}
 <div class="seg" role="group" aria-label="Cut">${PLANES.map(([k,l])=>b('cut',k,l,cutI===k)).join('')}</div>
 ${cutI===''?'':`<label class="sl">Level<input type="range" id="ptl" min="0" max="1000" value="${(1-rc.lev)*1000}"></label>`}
 <div class="seg ptw" role="group" aria-label="Layers">${LAY.filter(l=>D.parts.some(o=>o.l==l[0])).map(([k,l])=>b('lay',k,l,lay.has(k))).join('')}</div>
 <div class="seg">${lay.has('lung')?b('clear',1,'See-through lungs',clear):''}${cutI===''?'':b('lines',1,'Outlines on the scan',lines)}</div>
 ${D.find?.length?`<h3 class="pth">What is different here</h3><ul class="fl">${D.find.map((f,i)=>`<li><b>${esc(f.n)}.</b> ${esc(f.t)}${f.id?` <button class="lnk" data-pt="go" data-pv="${i}">Show</button>`:''}</li>`).join('')}</ul>`:''}
 <h3 class="pth">Measured in this patient</h3><table class="ptm"><thead><tr><th scope="col">Measure</th><th scope="col">Patient</th><th scope="col">Model</th></tr></thead><tbody>${D.meas.map((m,i)=>`<tr${i==row?' aria-selected="true"':''}><th scope="row">${m.g?`<button data-pt="row" data-pv="${i}">${esc(m.n)}</button>`:esc(m.n)}</th><td>${esc(m.p)}</td><td>${esc(m.m||'–')}</td></tr>${i==row&&m.how?`<tr class="how"><td colspan="3">${esc(m.how)}</td></tr>`:''}`).join('')}</tbody></table>
 <p class="src">Tap a measure to see where it was taken. ${esc(D.mnote||'')}</p>
 <h3 class="pth">What to trust</h3><p class="lead">${esc(D.trust)}</p>
 <p class="src">An automatic segmentation, not checked by a radiologist. One patient, not a normal range. Not for diagnosis or planning.</p>
 <p class="src">${esc(D.cred)} <button data-pt="lic" style="text-decoration:underline" aria-expanded="${!!lic}">Sources and licences</button></p>${lic?`<p class="src">${D.lic.map(esc).join('<br>')}</p>`:''}`;
  const e=el.querySelector('#ptl');if(e){e.style.setProperty('--p',e.value/10+'%');e.oninput=()=>{rc.lev=1-e.value/1000;e.style.setProperty('--p',e.value/10+'%');P.plane()}}};
 $('#panel').addEventListener('click',e=>{const b=e.target.closest('[data-pt]');if(!b)return;const k=b.dataset.pt,v=b.dataset.pv;if(k=='open'){P.open(rc.v.sample);return}if(!P.on)return;
  if(k=='close')return P.close();if(k=='scan'){if(v!=P.on)A.swap(v);return}if(k=='mode'){mode=v;ring(-1);show()}if(k=='cut'){ring(-1);cutTo(v===''?'':+v)}
  if(k=='lay'){lay.has(v)?lay.delete(v):lay.add(v);show()}if(k=='clear'){clear=+!clear;show()}if(k=='lines'){lines=+!lines;show()}if(k=='lic')lic=+!lic;if(k=='row')return measure(+v);
  if(k=='go'){const f=D.find[+v];ring(-1);if(f.l)lay=new Set(f.l);if(mode=='model')mode='pt';if(f.cut!=null){cutTo(f.cut,f.lev)}else{cutI='';show()}P.focus(PX+f.id);if(f.gh){for(const p of A.parts)if(p.pt&&p.vis&&p.n.id!=PX+f.id)p.ghost=1;A.apply()}if(f.d)A.turn(new T.Vector3(...f.d));return}
  const st=$('#panel').scrollTop;A.renderTab();$('#panel').scrollTop=st});
 P._t={get D(){return D},cutTo,show,measure,get lay(){return lay},set:o=>{if('mode'in o)mode=o.mode;if('clear'in o)clear=o.clear;if(o.lay)lay=new Set(o.lay);show();A.renderTab()},view,mine};
 return P}
