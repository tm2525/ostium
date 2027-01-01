import{normals}from'./solid.mjs'
const {cos,sin,PI:pi,sqrt,abs,exp}=Math,tau=pi*2
const sub=(a,b)=>a.map((v,i)=>v-b[i]),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),unit=a=>a.map(v=>v/(Math.hypot(...a)||1)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const ivory=[236,199,155],rim=[255,215,146],wall=[181,68,58],muscle=[172,67,54],silk=[71,224,212],blue=[78,164,211]
function grid(name,n,m,color,fn,skip){
 let v=new Float32Array((n+1)*(m+1)*7),ix=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 let u=i/n,t=j/m,k=j*(n+1)+i
 v.set(fn(u,t),k*7);v[k*7+6]=.93+.04*sin(32*u+2*sin(13*t))+.026*cos(78*u-12*t)
 if(i<n&&j<m&&!skip?.((i+.5)/n,(j+.5)/m))ix.push(k,k+1,k+n+1,k+n+1,k+1,k+n+2)
 }
 return normals({id:name,v,ix:new Uint32Array(ix),rgb:color})
}
function tube(name,fn,r,color,n=44,N=10){
 let f=[]
 for(let i=0;i<=n;i++){
 let s=i/n,z=unit(sub(fn(Math.min(1,s+.0001)),fn(Math.max(0,s-.0001)))),x=unit(cross(z,abs(z[2])>.96?[0,1,0]:[0,0,1]))
 f.push([fn(s),x,cross(z,x)])
 }
 return grid(name,n,N,color,(s,t)=>{let [p,x,y]=f[Math.round(n*s)],w=typeof r==='function'?r(s):r;return p.map((v,i)=>v+w*(x[i]*cos(tau*t)+y[i]*sin(tau*t)))})
}
function oval(name,c,r,col){
 return grid(name,24,16,col,(u,t)=>[c[0]+cos(u*tau)*sin(pi*t)*r[0],c[1]+sin(u*tau)*sin(pi*t)*r[1],c[2]-cos(t*pi)*r[2]])
}
const polar=(a,r,z)=>[r*cos(a),r*sin(a),z]
export function root({open=0,dilate=0,drop=0}={}){
 let out=[],top=12.4+dilate,rad=(u,t)=>12+(top-12)*t+(4+dilate*.6)*sin(pi*t)*sin(pi*u)**2
 for(let i=0;i<3;i++){
 let name=['Right coronary','Left coronary','Non-coronary'][i],angle=u=>pi/6+i*tau/3+(u-.5)*tau/3,hinge=u=>.06+.94*(2*u-1)**2
 let sinus=(u,t)=>polar(angle(u),rad(u,t),t*18)
 out.push(grid(name+' sinus',84,56,wall,(u,t)=>sinus(u,hinge(u)+(1-hinge(u))*t),(u,t)=>i<2&&((u-.5)*34)**2+((hinge(u)+(1-hinge(u))*t-.68)*18)**2<2.1**2))
 out.push(grid('Interleaflet tissue',46,20,[220,146,111],(u,t)=>sinus(u,hinge(u)*t)))
 out.push(tube('Crown-shaped attachment',u=>sinus(u,hinge(u)),.32,rim,80))
 function cusp(u,t){
 let h=sinus(u,hinge(u)),v=abs(2*u-1),end=polar(angle(u<.5?0:1),top*v,10+8*v**2)
 let margin=mix(end,polar(angle(u),top*.82+top*.18*v,13+5*v*v),open)
 let p=mix(h,margin,t),b=sin(pi*t)*(1-v**2)
 p[2]-=3.7*b+(i===0?drop*t*(1-v**2):0)
 return p.map((q,j)=>q+[cos(angle(u)),sin(angle(u)),0][j]*b*1.4)
 }
 out.push(grid(name+' cusp',80,32,[[246,202,151],[238,179,141],[242,210,177]][i],cusp))
 out.push(tube('Free margins',u=>cusp(u,1),.18,ivory,84),oval('Central nodules',cusp(.5,1),[.55,.55,.55],rim))
 out.push(oval('Commissures',sinus(0,1),[.76,.76,.85],silk))
 if(i<2){let origin=sinus(.5,.68),a=angle(.5)
 out.push(tube(name+' origin',s=>origin.map((x,j)=>x+[cos(a)*10*s-sin(a)*3*s*s,sin(a)*10*s+cos(a)*3*s*s,2*s-5*s*s][j]),2.05,[219,80,61],28,24))
 out.push(tube('Coronary ostial rims',s=>sinus(.5+.059*cos(tau*s),.68+.112*sin(tau*s)),.24,rim))
 }
 }
 out.push(tube('Sinotubular junction',u=>polar(tau*u,top,18),.46,[231,135,88],100),tube('Virtual basal ring',u=>polar(tau*u,rad(.5,.06),1.08),.23,blue,100))
 return out
}
export function mitral({open=0,dilate=0,drop=0}={}){
 let out=[],edge=(x,ant)=>{
 let a=ant?pi/2-x*pi/3:-pi/2+2*x*pi/3
 return [18*cos(a),14*sin(a)-(ant?0:dilate*(1-x*x)),2.6-5*cos(a)**2]
 }
 let flap=(x,t,ant)=>{
 let h=edge(x,ant),w=sqrt(Math.max(0,1-x*x)),middle=exp(-((x/.28)**4)),fold=ant?0:1.32*Math.cos(3*pi*x)*t*t*(1-t)*4
 let p=[9*sqrt(3)*x,-3.4+10.4*x*x+w*(ant?8:-7)*open,-1.15-w*(4.3+open*(ant?13:8))]
 let result=mix(h,p,t)
 result[2]+=w*(sin(t*pi)*1.6+fold+(ant?0:drop*middle*t*t))
 result[1]+=w*(fold*.45+(ant?0:drop*.35*middle*t*t)+sin(t*pi)*(.24*sin(25*x)))
 return result
 }
 for(let ant of [true,false]){
 let fn=x=>edge(2*x-1,ant)
 out.push(tube('Saddle annulus',fn,.69,[216,113,84],100))
 for(let i=0;i<3;i++){
 let part=(u,t)=>flap((i+u)*2/3-1,t,ant),name=(ant?'A':'P')+(i+1)
 out.push(grid(name,38,35,ant?[244,202,158]:[232,173,134],part))
 out.push(tube('Free margins',u=>part(u,1),.16,rim,32))
 }
 }
 for(let sign of [-1,1]){
 let side=sign<0?'Anterolateral':'Posteromedial',head=[sign*11,-1,-24]
 out.push(tube(side+' papillary muscle',u=>[sign*(14-3*u),1-2*u,-37+13*u],u=>3.2-1.45*u,muscle))
 for(let k of [-1,1]){
 let h=[head[0]+k*1.4,head[1]+k*.6,-22]
 out.push(oval(side+' papillary heads',h,[1.9,1.55,3.5],muscle))
 for(let ant of [true,false])for(let j=0;j<4;j++){
 let x=sign*(.04+j*.117+(k+1)*.226),tip=flap(x,1,ant),fork=mix(h,tip,.65)
 out.push(tube('Marginal chordae',u=>mix(h,fork,u),.125,ivory,5,6))
 for(let d of [-.034,.034])out.push(tube('Marginal chordae',u=>mix(fork,flap(x+d,1,ant),u),.082,ivory,5,6))
 if(j%2===1)out.push(tube('Secondary chordae',u=>mix(h,flap(x,.59,ant).map((v,i)=>i===2?v-.1:v),u),.21,rim,6,8))
 }
 }
 }
 return out
}
// Two triangulated sheets share equality constraints until the incision releases them.
export function repair({length=18,stretch=2,tension=.8,stitches=[],pending=null}={}){
 let N=22,M=38,out=[],edges=[],anchors=[],V=[],rest=[],gap=0,max=0,free=[]
 let id=(s,i,j)=>(s*(M+1)+j)*(N+1)+i
 function bar(a,b,d,f){edges.push([a,b,d,f])}
 for(let s=0;s<2;s++){
 let sign=s?1:-1
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
 let k=id(s,i,j),x=i*sign,y=M/2-j,z=-.005*y*y+.003*x*x
 V.push([x+sign*stretch*i/N,y,z]);free.push(i===N?0:1)
 if(i)bar(k,k-1,1,.8)
 if(j)bar(k,k-N-1,1,.79)
 if(i&&j){bar(k,k-N-2,Math.SQRT2,.43);bar(k-1,k-N-1,Math.SQRT2,.43)}
 if(i>1)bar(k,k-2,2,.26)
 if(j>1)bar(k,k-2*N-2,2,.26)
 }
 }
 let seam=[],ties=[]
 for(let j=0;j<=M;j++){
 if(abs(M/2-j)>=length/2)seam.push([id(0,0,j),id(1,0,j),0,1])
 else{let width=stretch*sqrt(1-((j-M/2)/(length/2))**2)
 for(let s=0;s<2;s++)V[id(s,0,j)][0]=(s?1:-1)*width}
 }
 for(let [a,b]of stitches){
 let x=a-a%(N+1),y=b-b%(N+1)
 ties.push([a,b,Math.hypot(...sub(V[a],V[b]))*(1-.32*tension),.52*tension])
 ties.push([x,y,Math.max(.12,Math.hypot(...sub(V[x],V[y]))*(1-tension)),tension])
 }
 function solve([a,b,l,f]){
 let r=V[a],t=V[b],x=r[0]-t[0],y=r[1]-t[1],z=r[2]-t[2],d=Math.sqrt(x*x+y*y+z*z)||1e-7,g=(1-l/d)*f/((free[a]+free[b])||1)
 if(free[a]){r[0]-=x*g;r[1]-=y*g;r[2]-=z*g}
 if(free[b]){t[0]+=x*g;t[1]+=y*g;t[2]+=z*g}
 }
 for(let n=0;n<90;n++){
 if(n%2)for(let e=edges.length-1;e>=0;e--)solve(edges[e]);else for(let e=0;e<edges.length;e++)solve(edges[e])
 ties.forEach(solve);seam.forEach(solve)
 }
 for(let j=0;j<=M;j++)max=Math.max(max,Math.hypot(...sub(V[id(0,0,j)],V[id(1,0,j)])))
 for(let s=0;s<2;s++){
 let m=grid(s?'Right sheet':'Left sheet',N,M,[195,108,94],(u,v)=>V[id(s,Math.round(u*N),Math.round(v*M))])
 m.first=id(s,0,0);out.push(m)
 if(length>0)out.push(tube('Incision margins',u=>{
 let j=M/2-length/2+u*length,t=Math.floor(j);return mix(V[id(s,0,t)],V[id(s,0,t+1)],j-t)
 },.23,[132,39,39],length))
 }
 for(let [a,b] of stitches){
 out.push(tube('Approximation sutures',u=>{let p=mix(V[a],V[b],u);p[2]+=.4+1.6*sin(pi*u);return p},.17,silk,24))
 for(let k of [a,b])out.push(oval('Purchase points',V[k],[.48,.48,.5],silk))
 }
 if(pending!=null)out.push(oval('First point',V[pending],[.65,.65,.65],rim))
 return {out,max,V,N,M}
}
