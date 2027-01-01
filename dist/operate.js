// Operative detail and the source of every line. The text is in data/opd.json (made from opd/*.json and opd/cites/*.json). ‹1,2› marks point into the numbered sources R.
let D=null,wait=null,REF={},used=new Set();export const refs=r=>REF=r;export const load=()=>D?Promise.resolve(D):wait||(wait=fetch('./data/opd.json').then(r=>r.json()).then(j=>D=j).catch(()=>{wait=null;return null}));
export const ready=()=>!!D,of=t=>D?.[t.n]||null,has=t=>!!D?.[t.n]?.b;
const B=[['when','When, and when not'],['plan','Know before you start'],['pos','Position and monitoring'],['in','Way in'],['by','Bypass or ventilation'],['kit','Kit']],F=[['chk','Before you close'],['close','Drains and closure'],['post','First two days'],['comp','Complications'],['alt','Other ways']],R=[['kit','Kit'],['risk','At risk'],['ok','Check'],['bad','If it goes wrong']];
export const ex=()=>D?.$ex,exList=(a,esc)=>`<ol class="rl">${a.map(n=>`<li value="${n}">${one(D.$ex.R[n-1],esc)}</li>`).join('')}</ol>`;
export const clear=()=>used=new Set();
const sup=a=>{a.forEach(n=>used.add(+n));return a.length?`<button class="cn" data-aud="1" aria-label="Source ${a.join(', ')}">${a.join(',')}</button>`:''};
const T=(x,esc)=>{const m=/^([^]*)‹([\d,]*)›$/.exec(x);return m?tie(m[1],sup(m[2].split(',').filter(Boolean)),esc):esc(x)};
const tie=(t,s,esc)=>{const i=t.lastIndexOf(' ')+1;return s?`${esc(t.slice(0,i))}<span class="nb">${esc(t.slice(i))}${s}</span>`:esc(t)};
const rows=(K,o,esc)=>K.filter(([k])=>o?.[k]).map(([k,l])=>`<dt class="k-${k}">${l}</dt><dd>${T(o[k],esc)}</dd>`).join('');
export const stepOf=(t,s)=>{const o=of(t);return o?.b?(s.nx!=null?o.x?.[s.nx]:o.s?.[s.n]):null};
export const line=(t,s)=>{const o=of(t);if(!o)return null;const a=o.b?stepOf(t,s)?.t:o.t?.[s.n];return a?tie(s.t,sup(a),ES):null};let ES=x=>x;export const setEsc=f=>ES=f;
export const how=(o,esc)=>o?`${o.do?.length?`<ol class="do">${o.do.map(d=>`<li>${T(d,esc)}</li>`).join('')}</ol>`:''}<dl class="od">${rows(R,o,esc)}</dl>`:'';
export const part=(t,k,esc)=>{const o=of(t);return o?`<dl class="od wide">${k=='set'?rows(B,o.b,esc):rows(F,o.e,esc)}</dl>`:''};
const one=(r,esc)=>r.length>1?`<a href="${r[1]}" target="_blank" rel="noopener">${esc(r[0])}</a>`:`${esc(REF[r[0][0]]?.[0]||r[0][0])}, PDF p. ${r[0].slice(1)}`;
export const count=()=>used.size;
export const list=(t,esc,every)=>{const o=of(t);if(!o?.R)return'';return`<ol class="rl">${o.R.map((r,i)=>every||used.has(i+1)?`<li value="${i+1}">${one(r,esc)}</li>`:'').join('')}</ol>`};
export const all=(t,i,esc)=>`<h3>Set-up</h3>${part(t,'set',esc)}${t.s.map((s,j)=>`<section class="os"><button data-oj="${j}" ${j==i?'aria-current="true"':''}><i>${j+1}</i><b>${esc(s.n)}</b><span>See it</span></button><p>${line(t,s)||esc(s.t)}</p>${how(stepOf(t,s),esc)}</section>`).join('')}<h3>Finish</h3>${part(t,'fin',esc)}<h3 id="allsrc">Sources</h3>${list(t,esc,1)}<p class="src">Page numbers are those of the PDF. Study aid, not a protocol: follow your consultant and your unit.</p>`;
