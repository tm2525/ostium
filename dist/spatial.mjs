import {bounds} from './regions.mjs'
export const targets=['anna annt annm lv17','annm annt lv17 lab rab','a2 p3 p1 annm','annm laa lv17 lab','anna annm lv17','anna stj annm','aot stj rpa','aot svc pt','lab rspv ripv svc','anna rcc lcc ncc','annt rvin pvla rvout','annt ivcj ias','rab ivcj svcj ias','lab lspv lipv','laa lab lspv','annm a2 p2','alpm pmpm lv10','lv17','annt atl ptl','rvin annt pvla','lv17 anna annt','annm alpm lv17','annt apmr rvap','anna annm lv17','dta','dta','arch lsa bca','arch pt']
export const plus=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]),unit=a=>a.map(x=>x/(Math.hypot(...a)||1)),cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
export const mid=a=>a.includes('–')?a.match(/\d+/g).map(Number).reduce((s,n)=>s+n)/2:parseInt(a)
export function slice(ms,i,angle,level){
 const ids=targets[i].split(' '),cent=id=>bounds(ms.filter(m=>m.id===id)).center
 let [o,q=[1,0,0],r=[0,1,0]]=ids.map(cent),x=[1,0,0],b=[0,0,1],size=i>=24?120:165
 if(i<24){
 x=unit(plus(q,o,-1));b=unit(plus(r,o,-1))
 if(i===9||i===15||i===16||i===17||i===18){
 let axis=unit(plus(cent(i===9?'stj':i===18?'rvap':'lv17'),cent(i===9?'anna':i===18?'annt':'annm'),-1))
 x=unit(cross(axis,[0,1,0]));b=unit(cross(axis,x))
 if(i===16)o=plus(o,plus(q,o,-1),.5)
 if(i===17)o=plus(o,plus(cent('annm'),o,-1),.02)
 }else if(i===7){b=[0,0,1];x=[1,0,0]}
 if(i===0||i===1||i===20||i===23)o=plus(o,plus(r,o,-1),.27)
 }else if(i===25||i===26)b=[0,-1,0]
 else if(i===27){x=[0,0,1];b=[0,-1,0]}
 if(i===21||i===22||i===23)b=b.map(v=>-v)
 let n=unit(cross(x,b));b=unit(b);x=unit(cross(b,n))
 let t=angle*Math.PI/180,u=plus(x.map(v=>v*Math.cos(t)),n,Math.sin(t))
 n=cross(u,b)
 return {o:plus(o,n,level),u,b,n,size}
}
