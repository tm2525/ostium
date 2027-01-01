const inGroup=(m,ids)=>ids.split(' ').some(id=>m.path.includes(id))
const sources='heart vessels lungs branches mediastinum wall'
const trunk='aao arch bca lcca lsa pt rpa lpa svc ivc lspv lipv rspv ripv'
const cardiac=m=>m.file=='heart'&&!['cond','fat'].includes(m.col)||inGroup(m,trunk)
const airway=m=>m.col=='air'
const limb=m=>m.file=='branches'
const thorax=m=>cardiac(m)||m.file=='lungs'||m.file=='mediastinum'&&!['peri','effu','pleu'].includes(m.col)||m.col=='bone'
const presets=[
['Heart & great vessels','heart vessels',cardiac,.26,.08,[20,1318,14],236],
['Coronary arteries','heart',m=>inGroup(m,'cor'),.35,.18],
['Cardiac veins','heart',m=>inGroup(m,'cv'),2.7,-.2],
['Mitral apparatus','heart',m=>inGroup(m,'mv alpm pmpm cx'),-2.27,.48],
['Aortic root','heart vessels',m=>inGroup(m,'av aotr aotl aotn lm rcap stj vaj crown his memb'),-1.55,1.01],
['Tricuspid apparatus','heart',m=>inGroup(m,'tv apmr ppmr spmr koch avn his'),-1.5,.25],
['Valve relationships','heart',m=>inGroup(m,'valves trigr trigl curt'),0,1.47],
['Conduction pathways','heart',m=>inGroup(m,'cond valves memb koch'),.2,.45],
['Left ventricle','heart',m=>inGroup(m,'lv mv av'),-.6,.5],
['Right ventricle','heart',m=>inGroup(m,'rv tv pv'),-.3,.4],
['Atria & septum','heart',m=>inGroup(m,'ra la ias'),3.14,.1],
['Aorta & branches','vessels',m=>inGroup(m,'aao arch dta bca lcca rcca lsa rsa'),.1,.12],
['Whole thorax',sources,thorax,.38,.11],
['Bronchopulmonary segments','lungs',m=>m.col.startsWith('seg')||airway(m),.23,.06],
['Pulmonary hila','lungs vessels branches',m=>limb(m)||airway(m)||['pa','pv'].includes(m.col),.12,.05],
['Right hilum','lungs vessels branches',m=>inGroup(m,'rul rml rll rmb bi rpa rpai ta rspv ripv')&&!m.col.startsWith('seg'),-1.5,.08],
['Left hilum','lungs vessels branches',m=>inGroup(m,'lul lll lmb lpa lpai lspv lipv')&&!m.col.startsWith('seg'),1.5,.08],
['Bronchial tree','lungs branches',airway,.18,.12],
['Pulmonary circulation','vessels branches',m=>['pv','pa'].includes(m.col),.5,.07],
['Mediastinum','vessels lungs mediastinum',m=>inGroup(m,'tr rmb lmb aao arch dta svc lbcv rbcv pt rpa lpa')||m.file=='mediastinum'&&!['peri','pleu','effu'].includes(m.col),-.4,.15],
['Lymph node stations','lungs mediastinum vessels',m=>m.col=='node'||inGroup(m,'tr rmb lmb bi arch svc eso'),.1,.09],
['Nerves & duct','mediastinum vessels lungs',m=>['nrv','lym'].includes(m.col)||inGroup(m,'eso tr arch lsa rmb lmb'),-.54,.1],
['Thoracic skeleton','wall',m=>['bone','cart'].includes(m.col),.29,.05],
['Chest wall & access','wall vessels',m=>m.file=='wall'&&m.col!='inc'||inGroup(m,'ima itv'),.24,.04],
['Lung subsegments','x_lg',m=>m.col.startsWith('seg')||airway(m)||m.col=='pa',.24,.05],
['Cardiac innervation','x_nx heart',m=>m.file=='x_nx'||inGroup(m,'cond'),.2,.17],
['Pericardial spaces','mediastinum heart vessels',m=>inGroup(m,'peri pref tsin osin effs aao svc pt ivc efat'),-.28,.15],
['Systemic arteries','vessels',m=>m.col=='art'||m.id=='la_',0,.05],
['Systemic veins','vessels',m=>m.col=='vein',3.14,.08],
['Diaphragm & pleura','wall mediastinum',m=>inGroup(m,'dia pleu diac iplg phr'),-.2,-.52],
['Lymphatic drainage','x_lg mediastinum lungs',m=>m.id.startsWith('lyx')||m.id.startsWith('lyp')||m.col=='node'||m.col=='air'&&m.file=='lungs',-.2,.09],
['Coronary origins','heart vessels',m=>inGroup(m,'av lm ladp cx rcap aotr aotl aotn stj'),-.58,.6],
['Aortic isthmus','vessels mediastinum lungs',m=>inGroup(m,'arch la_ lpa pt rln vag lmb'),1.32,.13]
]
export const regions=presets.map(([title,files,accept,yaw=0,pitch=0,center,span])=>({title,files:files.split(' '),accept,yaw,pitch,center,span}))
export const baseFiles=sources.split(' ').concat(['x_lg','x_nx'])
export function group(m){
 let c=m.col
 if(c.startsWith('seg'))return 'Segments'
 return ({art:'Arteries',pa:'Pulmonary arteries',vein:'Veins',pv:'Pulmonary veins',cond:'Conduction',valve:'Leaflets',air:'Airways',fib:'Fibrous tissue',nrv:'Nerves',node:'Nodes',lym:'Lymphatics',chord:'Chordae',pap:'Papillary muscles',bone:'Bone',cart:'Cartilage',atr:'Atria',myo:'Myocardium',sept:'Septum',mus:'Muscle',pleu:'Pleura'})[c]||'Other'
}
export const hues={sega:[197,100,86],segb:[214,158,111],segc:[177,108,150],segd:[130,146,191],sege:[197,171,99],bone:[220,198,165],cart:[157,184,193],node:[151,190,123],lym:[120,212,148],nrv:[246,197,62],cond:[249,192,56],oes:[179,83,79],peri:[218,194,169],pleu:[131,168,194]}
export function bounds(list){
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity)
 for(let m of list){
 if(!m.bounds){
 let l=[Infinity,Infinity,Infinity],h=l.map(()=>-Infinity)
 for(let i=0;i<m.v.length;i+=7)for(let j=0;j<3;j++){let x=m.v[i+j];l[j]=Math.min(l[j],x);h[j]=Math.max(h[j],x)}
 m.bounds=[l,h];m.mid=l.map((x,j)=>(x+h[j])/2)}
 for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],m.bounds[0][j]);hi[j]=Math.max(hi[j],m.bounds[1][j])}}
 return {center:lo.map((x,i)=>(x+hi[i])/2),span:Math.hypot(...hi.map((x,i)=>x-lo[i]))*.97}
}
// Coarser mesh only during gestures. Full triangles return when the pointer lifts.
export function coarse(m){
 if(m.ix.length<7000)return m
 if(m.proxy)return m.proxy
 let v=[],ix=[],map=new Map(),p=m.v,q=new Uint32Array(p.length/7),step=Math.max(.35,Math.cbrt(m.ix.length/9000)*.78)
 for(let i=0;i<p.length;i+=7){
 let id=Math.round(p[i]/step)*1e8+Math.round(p[i+1]/step)*1e4+Math.round(p[i+2]/step)
 if(!map.has(id)){map.set(id,v.length/7);for(let j=0;j<7;j++)v.push(p[i+j])}
 q[i/7]=map.get(id)}
 for(let i=0;i<m.ix.length;i+=3){let a=q[m.ix[i]],b=q[m.ix[i+1]],c=q[m.ix[i+2]];if(a!=b&&b!=c&&a!=c)ix.push(a,b,c)}
 return m.proxy={...m,v:new Float32Array(v),ix:new Uint32Array(ix)}
}
