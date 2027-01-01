// Original, dimensionless illustrations of apposition. Neither thread tension,
// needle size, stitch count nor placement is a prescription for surgery.
const {PI,sin,cos,sqrt,hypot,max,min,abs}=Math,TAU=2*PI
const add=(a,b,t=1)=>[a[0]+t*b[0],a[1]+t*b[1],a[2]+t*b[2]]
const sub=(a,b)=>add(a,b,-1),mix=(a,b,t)=>add(a,sub(b,a),t)
const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i]
const dot=([x,y,z],[i,j,k])=>x*i+y*j+z*k
const unit=p=>{let n=hypot(...p)||1;return [p[0]/n,p[1]/n,p[2]/n]}
const smooth=(x,l=0,h=1)=>{let t=min(1,max(0,(x-l)/(h-l)));return t*t*(3-2*t)}
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],red=[191,68,52],inside=[120,43,38],rim=[244,158,121],thread=[60,222,223],gold=[255,199,95],ivory=[240,202,165]
// Surface winding and smooth normals with wrapped circumferential derivatives.
function patch(id,rgb,A,B,F,flip=1,wrap=false,shade=null,col=''){
 let v=new Float32Array(7*(A+1)*(B+1)),ix=new Uint32Array(6*A*B),l=0
 const idx=(i,j)=>i*(B+1)+j
 for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){
 let k=idx(i,j)
 v.set(F(i/A,j/B,i,j),7*k);v[k*7+6]=shade?shade(i/A,j/B):.94
 if(i<A&&j<B){let b=k+B+1;ix[l++]=k;ix[l++]=b;ix[l++]=k+1;ix[l++]=k+1;ix[l++]=b;ix[l++]=b+1}
 }
 for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){
 let a=7*idx(max(i-1,0),j),b=7*idx(min(i+1,A),j),c=7*idx(i,j?j-1:wrap?B-1:0),d=7*idx(i,j<B?j+1:wrap?1:B)
 let x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[d]-v[c],w=v[d+1]-v[c+1],r=v[d+2]-v[c+2]
 let nx=y*r-z*w,ny=z*u-x*r,nz=x*w-y*u,k=7*idx(i,j),s=flip/(hypot(nx,ny,nz)||1)
 v[k+3]=nx*s;v[k+4]=ny*s;v[k+5]=nz*s
 }
 return {id,rgb,v,ix,col}
}
// Parallel-transport frames keep thread orientation continuous through bends.
function tube(id,color,f,r,n=32,m=8,mat=''){
 let p=[],a=[],b=[],prev
 for(let i=0;i<=n;i++)p.push(f(i/n))
 for(let i=0;i<=n;i++){
 let tangent=unit(sub(p[min(n,i+1)],p[max(i-1,0)]))
 if(!prev)prev=abs(tangent[2])>.82?Y:Z
 b[i]=unit(cross(tangent,prev));a[i]=prev=unit(cross(b[i],tangent))
 }
 return patch(id,color,n,m,(u,v,i)=>{
 let w=v*TAU,h=typeof r==='number'?r:r(u,v)
 return add(add(p[i],a[i],h*cos(w)),b[i],h*sin(w))
 },-1,true,null,mat)
}
const vesselShade=(u,v)=>.935+.026*cos(11*v*TAU+sin(u*6))+.018*sin(19*TAU*v-2*u)+.014*cos(62*u)
function end(list,gap){
 let mid=gap/2
 for(let side of [-1,1]){
 let nm=side<0?'Vessel A':'Vessel B'
 let F=(u,v,w)=>{
 let a=v*TAU,r=3.22-w*.49+.065*u*cos(5*a+5*u)+.045*sin(a*3+u*4)+.05*sin(PI*u)
 return [side*(mid+(10-mid)*u),r*cos(a)+.22*u*u,r*sin(a)+side*.28*u*u]
 }
 for(let w of [0,1])list.push(patch(nm+(w?' · lumen':''),w?inside:side>0?[204,83,66]:red,24,72,(u,v)=>F(u,v,w),side*(w?1:-1),true,vesselShade,'art'))
 for(let q of [0,1])list.push(patch(nm+' · cut edge',rim,4,72,(u,v)=>F(q,v,u),side*(q?-1:1),true))
 }
 return a=>({p:[0,2.98*cos(a),2.98*sin(a)],d:X,e:[0,cos(a),sin(a)],width:mid+.6,depth:.65})
}
function bypass(list,gap){
 // Host is a hollow tube with an elliptical fenestration in unrolled coordinates.
 let F=(x,a,w)=>[x,(3.1-.47*w)*cos(a),(3.1-.47*w)*sin(a)]
 let edge=(a,w=0)=>F(4*cos(a),.70*sin(a),w)
 for(let w of [0,1]){
 let color=w?inside:red,label=w?'Recipient lumen':'Recipient artery'
 // Each side of the hole extends to the opposite meridian.
 for(let s of [-1,1]){
 list.push(patch(label,color,76,52,(u,v)=>{
 let a=PI*u,h=.70*sin(a)
 return F(4*cos(a),s*(h+(PI-h)*v),w)
 },s*(w?-1:1),false,vesselShade,'art'))
 list.push(patch(label,color,16,104,(u,v)=>F(s*(4+7*u),TAU*v,w),s*(w?1:-1),true,vesselShade,'art'))
 if(!w)list.push(patch('Recipient cut edge',rim,4,104,(u,v)=>F(s*11,TAU*v,u),-s,true))
 }}
 list.push(patch('Arteriotomy rim',rim,4,104,(u,v)=>edge(TAU*v,u),1,true))
 // Distal graft follows the arteriotomy footprint, blending into a round oblique conduit.
 let graft=(u,v,w)=>{
 let a=v*TAU,r=2.13-.39*w,A=cos(a),B=sin(a),h=1-w
 let base=F((4+.53*h)*A,(.70+.18*h)*B,0)
 let blend=smooth(u,0,.8)
 return [base[0]*(1-blend)+blend*.79*r*A-5.6*u,gap+base[1]*(1-blend)+blend*(3.1+.61*r*A)+7.5*u,base[2]*(1-blend)+blend*r*B]
 }
 for(let w of [0,1])list.push(patch(w?'Graft lumen':'Bypass graft',w?inside:[210,102,74],38,104,(u,v)=>graft(u,v,w),w?-1:1,true,vesselShade,'art'))
 for(let q of [0,1])list.push(patch(q?'Proximal cut edge':'Graft mouth',rim,4,104,(u,v)=>graft(q,v,u),q?1:-1,true))
 return a=>{
 let n=[0,cos(.70*sin(a)),sin(.70*sin(a))],radial=unit([cos(a)/4,-sin(.70*sin(a))*sin(a)/2.17,cos(.70*sin(a))*sin(a)/2.17])
 let x=add(edge(a,.54),radial,.69),y=graft(.075,a/TAU,.55)
 let d=unit(sub(y,x)),tan=unit(cross(radial,n)),e=unit(cross(d,tan))
 if(dot(e,radial)<0)e=add([0,0,0],e,-1)
 return {p:mix(x,y,.5),d,e,width:hypot(...sub(x,y))*.5+.06,depth:.69}
 }
}
function annuloplasty(list,gap){
 const f=gap/6,shape=(a,q=0,r=0)=>{
 let c=cos(a),s=sin(a),h=s>0?s*(1-.29*s*s):s
 return [(6.7+q*.78+r)*c,(5.25+q*1.37+r)*h,-.52*cos(a*2)+.12*cos(3*a)]
 }
 let ring=a=>add(shape(a),Z,.71+gap)
 list.push(patch('Atrial collar',[164,76,69],15,100,(u,v)=>{
 let a=TAU*v,p=shape(a,f,.06+u*3.5)
 p[2]+=.16*u*sin(a*7+u*2)+1.14*u*u-.3
 return p
 },1,true,(u,v)=>.79+.12*sin(u*PI)+.04*sin(TAU*12*v),'atr'))
 list.push(tube('Mitral annulus',rim,u=>shape(u*TAU,f),.32,106,12))
 for(let p of [-1,1]){
 let leaflet=(u,v)=>{
 let a=.018+(PI-.036)*u,m=sin(a),q=shape(p*a,f),fold=p<0?.35*cos(6*a):.09*cos(4*a)
 let coapt=[6.62*cos(a),-1.14*m+p*(.19+f*.88)*m,-1.04-.64*m+fold*.23]
 let b=mix(q,coapt,v);b[2]+=m*(.36+fold)*sin(v*PI);return b
 }
 list.push(patch(p<0?'Posterior leaflet':'Anterior leaflet',p<0?[230,179,140]:ivory,76,23,leaflet,p,false,(u,v)=>.82+.09*v+.05*cos(95*u+2*v),'valve'))
 for(let j=0;j<12;j++){
 let u=.08+j*.84/11,end=leaflet(u,1),base=[u<.5?3.68:-3.68,-.42+p*.56,-6.8+.13*(j%3)]
 list.push(tube('Chordae',ivory,q=>add(mix(base,end,q),Y,.18*sin(q*PI)),.043,10,5))
 }
 }
 for(let p of [-1,1])list.push(patch('Papillary muscle',red,16,24,(u,v)=>{
 let r=.51+.63*u+.19*sin(u*PI)
 return [p*(3.68+.87*u)+r*cos(TAU*v),-.42+r*sin(TAU*v),-6.46-u*3]
 },1,true,null,'myo'))
 list.push(tube('Annuloplasty ring',[129,187,206],u=>ring(u*TAU),(u,v)=>.424+.014*sin(114*TAU*u+v*TAU*2),300,16))
 for(let a of [.2,PI-.2,1.5*PI])list.push(tube('Orientation mark',gold,u=>ring(a+.04*(u-.5)),.45,4,16))
 return a=>{
 let x=shape(a,f),y=ring(a),d=unit(sub(y,x)),z=unit(sub(shape(a+.001,f),x)),e=unit(sub(z,add([0,0,0],d,dot(z,d))))
 return {p:mix(x,y,.5),d,e,width:hypot(...sub(y,x))*.5+.54,depth:.47}
 }
}
function weave(list,frame,t,i,count,mode){
 let a=(mode===0?.36:mode===1?.47:-.42)*PI+TAU*i/count
 let {p,d,e,width,depth}=frame(a)
 let radius=width*1.12,w=width*.38
 let point=(x,y)=>add(add(p,d,x),e,y)
 let arc=q=>point(radius*cos(q),w+radius*sin(q))
 if(!i&&t>=.10&&t<.35){
 let q=smooth(t,.10,.35),tip=.70*PI+2.33*PI*q,tail=tip-.91*PI
 list.push(tube('Curved needle',[219,232,246],u=>arc(tail+.91*PI*u),u=>.099*(1-.982*smooth(u,.78,1)),36,10))
 list.push(tube('Trailing suture',gold,u=>{
 let a=tail-1.95*u,v=arc(a),reach=max(0,u-.52)
 return add(v,e,reach*reach*6)
 },.057,24))
 }
 let start=i?.35+.31*(i-1)/(count-1):.31
 if(t<=start)return
 let progress=smooth(t,start,start+.047),tighten=smooth(t,.68,.96),h=depth+(1-tighten)*.67
 // Loops indicate paired attachment points, not an executable sewing sequence.
 list.push(tube('Suture loop '+(i+1),i%3?thread:gold,u=>{
 let q=TAU*progress*u,r=cos(q),s=sin(q)
 return point(width*Math.sign(r)*abs(r)**.54,h*Math.sign(s)*abs(s)**.68)
 },mode===2?.069:.061,40,7))
 if(t>.95){
 let z=smooth(t,.95,1)
 list.push(tube('Thread ends',i%3?thread:gold,u=>mode===2?point(width+.56*z*abs(2*u-1),h*z*(2*u-1)):point(.41*z*(2*u-1),h+.31*z*abs(2*u-1)),.073,10,7))
 }
}
export function motion(mode,t){
 t=max(0,min(1,t))
 let list=[],gap=[3.85,3.15,6][mode]*(1-smooth(t,.70,.95))
 let frame=[end,bypass,annuloplasty][mode](list,gap)
 let count=[14,16,14][mode]
 for(let i=0;i<count;i++)weave(list,frame,t,i,count,mode)
 return {list,center:[[0,0,0],[0,4,0],[0,0,0]][mode],span:[23,26,24][mode]}
}
