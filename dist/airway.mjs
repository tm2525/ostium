// Schematic centre lines in model coordinates. The lumen is a union of tapered capsules.
const paths=[
['Trachea',-1,[0,105,9,10],[0,0,0,9]],
['Right main bronchus',0,[-16,-14,-2,7]],
['Right upper lobe',1,[-38,-10,-1,5]],
['Bronchus intermedius',1,[-29,-44,-4,5.8]],
['Middle lobe',3,[-42,-52,10,3.8]],
['Right lower lobe',3,[-39,-71,-9,4]],
['Left main bronchus',0,[37,-34,-7,6.2]],
['Left upper lobe',6,[58,-19,-3,4.6]],
['Left lower lobe',6,[55,-60,-16,4.3]]]
const end=i=>paths[i].at(-1),begin=i=>i?end(paths[i][1]):paths[0][2]
const unit=p=>{let d=Math.hypot(...p)||1;return p.map(x=>x/d)},cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
const seg=paths.map((p,i)=>{let [x,y,z,r]=begin(i),[a,b,c,s]=end(i),u=a-x,v=b-y,w=c-z;return {x,y,z,r,u,v,w,k:1/(u*u+v*v+w*w),dr:s-r}})
function dist(x,y,z){
 let d=999
 for(let i=0;i<seg.length;i++){
 let s=seg[i],a=x-s.x,b=y-s.y,c=z-s.z,t=Math.min(1,Math.max(0,(a*s.u+b*s.v+c*s.w)*s.k));a-=s.u*t;b-=s.v*t;c-=s.w*t
 let h=Math.sqrt(a*a+b*b+c*c)-s.r-s.dr*t
 let v=Math.max(0,1.4-Math.abs(h-d));d=Math.min(d,h)-v*v/5.6}
 return -d}
export function airway(){
const $=s=>document.querySelector(s),stage=$('section'),side=$('aside')
stage.className=''
stage.innerHTML='<canvas id=scope width=420 height=420 style="border-radius:50%;width:min(94%,67dvh);background:#010407"></canvas><div class=over><small>Virtual bronchoscopy</small><button id=home>Carina</button></div><div class=tools><div class=hint>Drag to look around · Patient right on screen left at entry</div></div>'
side.innerHTML='<small>Airway rehearsal</small><h1 id=branch></h1><p>Navigate the main and lobar bronchi. This schematic uses approximate paths and sealed endpoints.</p><label>Advance through branch<input id=depth type=range min=5 max=98 value=86></label><div id=options></div><div id=map></div><p class=hint>Choose a branch to enter it. The map shows the route in an anterior projection.</p><a class=line href="lab.html#lung">Review on chest CT</a><a class=line href="atlas.html#theatre">VATS & robotic views</a>'
let id=0,dx=0,dy=0,drag,cv=$('#scope')
function render(low){
 let N=cv.width=cv.height=low?170:480,g=cv.getContext('2d'),im=g.createImageData(N,N),s=seg[id],t=+$('#depth').value/100,X=s.x+t*s.u,Y=s.y+t*s.v,Z=s.z+t*s.w
 let f=unit([s.u,s.v,s.w]),r=unit(cross([0,0,1],f)),u=cross(f,r)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 let a=2*i/N-1,b=1-2*j/N,R=a*a+b*b;if(R>=1)continue
 a=a*1.22+dx;b=b*1.22+dy
 let x=f[0]+a*r[0]+b*u[0],y=f[1]+a*r[1]+b*u[1],z=f[2]+a*r[2]+b*u[2],l=1/Math.sqrt(x*x+y*y+z*z);x*=l;y*=l;z*=l
 let h=0,k=0
 for(;k<45;k++){let d=dist(X+x*h,Y+y*h,Z+z*h);if(d<.07||h>105)break;h+=.82*d}
 let m=4*(j*N+i),p=X+x*h,q=Y+y*h,w=Z+z*h
 let ripple=.92+.05*Math.sin(q*1.8+p*.25)+.03*Math.sin(4*w+q+Math.sin(p*2))
 let v=ripple*(1-.26*R)*Math.exp(-h/(id?12:19))*1.55
 let spec=60*Math.pow(Math.max(0,1-R),4)*v
 im.data[m]=240*v+spec;im.data[m+1]=118*v+spec;im.data[m+2]=101*v+spec;im.data[m+3]=255}
 g.putImageData(im,0,0)
}
function choose(i){
 id=i;dx=dy=0;$('#depth').value=i?40:86;$('#branch').textContent=paths[i][0]
 $('#options').innerHTML=paths.map(([n,p],j)=>p===id?'<button class=line data-i="'+j+'">'+n+'</button>':'').join('')+(id?'<button data-i="'+paths[i][1]+'">‹ Withdraw</button>':'')
 $('#map').innerHTML='<svg width="100%" height="185" viewBox="-80 -120 160 210">'+paths.map((p,j)=>'<path stroke-linecap="round" stroke="'+(id===j?'#71e2cc':'#51687c')+'" stroke-width="'+end(j)[3]+'" d="M'+begin(j)[0]+' '+(-begin(j)[1])+'L'+end(j)[0]+' '+(-end(j)[1])+'"/>').join('')+'</svg>'
 render(false)}
 $('#options').onclick=e=>{if(e.target.dataset.i!=null)choose(+e.target.dataset.i)}
 $('#home').onclick=()=>choose(0);$('#depth').oninput=()=>render(true);$('#depth').onchange=()=>render(false)
 cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,dx,dy];cv.setPointerCapture(e.pointerId)}
 cv.onpointermove=e=>{if(!drag)return;dx=drag[2]+(drag[0]-e.clientX)/160;dy=drag[3]+(e.clientY-drag[1])/160;render(true)}
 cv.onpointercancel=cv.onpointerup=()=>{drag=null;render(false)}
 choose(0)}
