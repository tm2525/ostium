// A small closed-loop model of the circulation: four chambers whose stiffness changes through the beat, two circuits,
// four valves that can narrow or leak, and a pericardium. It gives pressures, volumes and flows that agree with each other.
// Units: mmHg, ml, seconds. Values are ordinary adult ones; the conditions are set to look like textbook examples, not a patient.
const RR=.86,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export const BASE={El:2.7,Al:.28,Bl:.0295,Er:.62,Ar:.30,Br:.0245,Ela:.36,Era:.30,Rs:.96,Rp:.055,Cas:1.55,Cvs:62,Cap:5.2,Cvp:13,
 Rmv:.011,Rtv:.008,Rav:.008,Rpv:.008,Gmr:0,Gar:0,Gvs:0,dyn:0,Vh:380,Kp:.030,eff:0,vol:850,V0l:4,V0r:8};
const N=172;// 5 ms per sample
export const ev=t=>{t=((t%RR)+RR)%RR;return t<.33?Math.pow(Math.sin(Math.PI/2*t/.33),1.3):t<.49?Math.pow(Math.cos(Math.PI/2*(t-.33)/.16),1.7):0};
const ea=t=>{t=((t-(RR-.15))%RR+RR)%RR;return t<.17?Math.sin(Math.PI*t/.17)**2:0};
export function solve(o={}){
 const p={...BASE,...o},dt=.0005,S=Math.round(RR/dt);let Vl=118,Vr=125,Va=55,Vb=55,Pas=88,Pvs=5,Pap=15,Pvp=9;
 // stressed volume is shared out at the start, the rest follows from the model
 const tot=p.vol;{const rest=tot-(Vl+Vr+Va+Vb+Pas*p.Cas+Pap*p.Cap);const c=p.Cvs+p.Cvp;Pvs=Math.max(1,rest*.86/p.Cvs);Pvp=Math.max(2,rest*.14/p.Cvp)}
 const keys=['Plv','Pao','Pla','Prv','Ppa','Pra','Vlv','Vrv','Vla','Vra','Qmv','Qav','Qtv','Qpv','Qvv','Qpvv','Ppc','Pao2','Qvs','Pump','Vent','Balloon'],out={};let qav=0,qpv=0,qmv=0,qtv=0,prev=0;
 const beats=60;for(const k of keys)out[k]=new Float32Array(N);
 for(let b=0;b<beats;b++){const last=b==beats-1;for(let i=0;i<S;i++){const t=i*dt,e=ev(t),a=ea(t);
  const Vt=Vl+Vr+Va+Vb,Ppc=Math.min(60,p.eff?p.eff*Math.exp(.0085*(Vt-290)):Math.exp(p.Kp*(Vt-p.Vh))-1);
  const Pl=e*p.El*(Vl-p.V0l)+(1-e)*p.Al*(Math.exp(p.Bl*Math.max(-20,Vl-p.V0l))-1)+Ppc,Pr=e*p.Er*(Vr-p.V0r)+(1-e)*p.Ar*(Math.exp(p.Br*Math.max(-20,Vr-p.V0r))-1)+Ppc;
  const Pla=a*p.Ela*(Va-6)+(1-a)*.55*(Math.exp(.044*(Va-6))-1)+Ppc,Pra=a*p.Era*(Vb-6)+(1-a)*.42*(Math.exp(.036*(Vb-6))-1)+Ppc;
  const Rout=p.Rav+(p.dyn?p.dyn*ss(98,52,Vl)*ss(.05,.14,t):0);
  // flows with a little inertia, so that pressures cross as they do in life
  const Lv=.0004,step=(q,dp,R,Gb)=>{if(q>0||dp>0){q+=(dp-R*q)/Lv*dt;if(q<0)q=0}return q};
  qav=step(qav,Pl-Pas,Rout+.05);qpv=step(qpv,Pr-Pap,p.Rpv+.028);qmv=step(qmv,Pla-Pl,p.Rmv);qtv=step(qtv,Pra-Pr,p.Rtv);
  const qmr=p.Gmr*(p.mrAll?1:ss(.03,.08,t))*Math.sqrt(Math.max(0,Pl-Pla))*(qmv>0?0:1),qar=p.Gar*Math.sqrt(Math.max(0,Pas-Pl))*(qav>0?0:1);
  const dv=Pl-Pr,qvs=p.Gvs?p.Gvs*Math.sign(dv)*Math.sqrt(Math.abs(dv)):0;// a hole between the ventricles, plus is left to right
  const Qs=(Pas-Pvs)/p.Rs,Qp=(Pap-Pvp)/p.Rp,Qv=(Pvs-Pra)/.012,Qpv=(Pvp-Pla)/.010;
  const pump=(p.pump||0)/.06*ss(-3,0,Pvs),vent=(p.vent||0)/.06*ss(18,55,Vl),balloon=p.balloon?25*(ss(.34,.405,t)-ss(.74,.85,t)):0;
  Pas+=(balloon-prev)/p.Cas;prev=balloon;
  Vl+=(qmv-vent-qav-qmr+qar-qvs)*dt;Vr+=(qtv-qpv+qvs)*dt;Va+=(Qpv-qmv+qmr)*dt;Vb+=(Qv-qtv)*dt;Pas+=(pump+vent+qav-qar-Qs)/p.Cas*dt;Pap+=(qpv-Qp)/p.Cap*dt;Pvs+=(Qs-pump-Qv)/p.Cvs*dt;Pvp+=(Qp-Qpv)/p.Cvp*dt;
  if(last&&i%10==0){const j=i/10,v=[Pl,Pas+qav*.05,Pla,Pr,Pap+qpv*.028,Pra,Vl,Vr,Va,Vb,qmv-qmr,qav-qar,qtv,qpv,Qv,Qpv,Ppc,Pas,qvs,pump*.06,vent*.06,balloon];keys.forEach((k,n)=>out[k][j]=v[n])}}}
 const mx=k=>Math.max(...out[k]),mn=k=>Math.min(...out[k]),av=k=>out[k].reduce((x,y)=>x+y,0)/N,sum=(k,s)=>out[k].reduce((x,y)=>x+Math.max(0,s*y),0)*.005;
 const fwd=sum('Qav',1)-sum('Qav',-1);let g=0,gn=0,gp=0;for(let j=0;j<N;j++)if(out.Qav[j]>20){const d=out.Plv[j]-out.Pao[j];g+=d;gn++;gp=Math.max(gp,d)}
 out.n=N;out.num={pump:av("Pump"),vent:av("Vent"),sys:mx('Pao'),dia:mn('Pao'),lvs:mx('Plv'),lved:out.Plv[N-1],la:av('Pla'),ra:av('Pra'),rvs:mx('Prv'),rved:out.Prv[N-1],pas:mx('Ppa'),pad:mn('Ppa'),edv:mx('Vlv'),esv:mn('Vlv'),sv:fwd,co:fwd*60/RR/1000,ef:(1-mn('Vlv')/mx('Vlv'))*100,mr:sum('Qmv',-1),ar:sum('Qav',-1),grad:gn?g/gn:0,gp,redv:mx('Vrv'),resv:mn('Vrv'),lr:sum('Qvs',1),rl:sum('Qvs',-1),pc:av('Ppc'),pam:av('Ppa')};
 return out}
