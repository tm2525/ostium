// Learning: viva cases, step drills, spaced repetition, and scores for operations in Theatre. Everything is kept in this browser.
const KEY='hilum-learn',DAY=864e5,GAP=[0,1,3,7,16,35,90];
let D={q:{},o:{},d:{}};try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.q)D={q:{},o:{},d:{},...x}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch{}},today=()=>Math.floor(Date.now()/DAY);
export const data=()=>D;
// box 1 to 6. A good answer moves up, a poor one goes back to the first box.
export function grade(k,f){const q=D.q[k]||{b:0};q.b=f>=.8?Math.min(6,q.b+1):f>=.5?Math.max(1,q.b):1;q.s=f;q.due=today()+GAP[q.b];q.n=(q.n||0)+1;D.q[k]=q;save()}
export const due=k=>{const q=D.q[k];return q&&q.due<=today()};
export const seen=k=>D.q[k];
export function best(op,sc){const o=D.o[op]||{n:0,b:0};o.n++;o.b=Math.max(o.b,sc);o.l=sc;D.o[op]=o;save();return o}
export function reset(){D={q:{},o:{},d:{}};save()}
let C=null;export const cases=()=>C;export async function load(){if(!C)C=await fetch('./data/cases.json').then(r=>{if(!r.ok)throw Error('cases');return r.json()});return C}
export const caseKey=(c,i)=>c.id+'.'+i;
export function status(c){const n=c.q.length,s=c.q.map((_,i)=>D.q[caseKey(c,i)]).filter(Boolean);if(!s.length)return{t:'New',k:0};const d=c.q.filter((_,i)=>due(caseKey(c,i))).length,p=Math.round(s.reduce((a,x)=>a+x.s,0)/n*100);return{t:d?`${d} due, last ${p}%`:`${p}%`,k:d?1:2}}
// everything that is due: viva questions first, then step drills
export function dueList(tours){const o=[];for(const c of C||[])c.q.forEach((_,i)=>{const k=caseKey(c,i);if(due(k))o.push({c,i,k,d:D.q[k].due})});tours.forEach((t,i)=>{const k='t:'+t.n;if(due(k))o.push({t,ti:i,k,d:D.q[k].due})});return o.sort((a,b)=>a.d-b.d)}
export const next=()=>{const f=Object.values(D.q).map(q=>q.due).filter(d=>d>today()).sort((a,b)=>a-b)[0];return f?f-today():0};
// ---------- Theatre as an exam. What must be in place before a step is safe.
const PRE={tst:['aoc'],svcc:['aoc'],ivcc:['aoc'],vent:['aoc','tst','svcc','ivcc'],clamp:['aoc','tst','svcc','ivcc','ant'],ant:[],aot:['clamp','ant'],latr:['clamp','ant','peri'],ratr:['svcc','ivcc','peri'],lad:['clamp','ant'],xdta:[]};
export const missing=(id,steps,put)=>(PRE[id]||[]).filter(k=>steps.includes(k)&&!put[k]);
export function score(steps,put,ex,name){const l=[];for(const e of ex.err)l.push([15,`${name(e.id)} before ${e.miss.map(m=>name(m).toLowerCase()).join(' and ')}. Not safe in that order.`]);
 for(const s of steps){const p=put[s];if(!p)continue;for(const r of p.res)if(r.bad)l.push([r.d<1?12:6,`${name(s)}: ${r.d<1?'touches':Math.round(r.d)+' mm from'} the ${ex.nm(r.id)}. ${r.why}`]);for(const x of p.say)l.push([/oblique/i.test(x)?4:8,`${name(s)}: ${x}`])}
 if(ex.wrong)l.push([Math.min(20,ex.wrong*3),`${ex.wrong} ${ex.wrong==1?'tap':'taps'} on the wrong structure.`]);const t=Math.round((Date.now()-ex.t0)/1000);return{sc:Math.max(0,100-l.reduce((a,x)=>a+x[0],0)),l,t}}
// Points the source check could not settle. Shown in the Review list for a consultant to decide.
export const OPENQ=[
 ['Retrograde cardioplegia pressure','Key Questions gives 30 to 50 mmHg for delivery and 20 to 30 mmHg to confirm position. The app uses both, each for its own purpose.'],
 ['Vent through the right superior pulmonary vein','Khonsari places it after the clamp, or with the heart fibrillating, to avoid air. Other sources give no order.'],
 ['Distance from the phrenic nerve when opening the pericardium','No source gives a figure. The 15 mm warning in Theatre is an estimate.'],
 ['Cryo line to the tricuspid ring','Kirklin says both 2 o’clock and the middle of the posterior leaflet. The app ends it at 2 o’clock.'],
 ['Septal course of the left main','The Cath Handbook calls it benign. Wilcox expects compression.'],
 ['How far to free the right coronary button','Textbooks and one MMCTS author disagree. Both are given.'],
 ['Order of joins in the Ross operation','MMCTS: coronaries, homograft, then distal autograft. Khonsari finishes the aortic side first.'],
 ['Block after myectomy with old right bundle branch block','34% in the Mayo series, 77% (10 of 13) in a series quoted by Kirklin.'],
 ['Papillary muscle rupture, posteromedial to anterolateral','3 to 1 in Kirklin, 6 to 12 to 1 in a 2022 review.'],
 ['Septal rupture','Early or delayed repair is unsettled.'],
 ['Bundle in tetralogy of Fallot','Kirklin: on the edge or slightly to its left. Wilcox: usually some way down the left side. The model draws it on the edge.'],
 ['Complete AVSD with tetralogy','Raja gives Rastelli type A for all. Kirklin, Wilcox and Key Questions give type C.'],
 ['Rastelli tunnel in corrected transposition','Kirklin warns about the lower back edge of the hole. Wilcox puts the bundle at the upper front edge.'],
 ['Space for a clamshell in trauma','Third to fifth in different protocols. The app gives the fourth.'],
 ['Groove of the second rib','Key Questions, Thoracic says none. Many texts describe a faint one.'],
 ['Nodes to sample by lobe','The app follows a paper that uses the Japan Lung Cancer Society definition. ESTS asks for systematic dissection whatever the lobe.']];
