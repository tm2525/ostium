export function trace(){
 const pts=Array.from({length:172},(_,i)=>{
 let t=i*.005,y=0
 for(let k of [-.86,0,.86]){
 let g=(p,w,a)=>a*Math.exp(-.5*((t+k-p)/w)**2)
 y+=g(.705,.024,.13)+g(-.036,.007,-.11)+g(-.014,.0105,1)+g(.01,.0085,-.24)+g(.235,.045,.26)}
 return (48+574*i/172)+','+(46-y*37)
 }).join(' ')
 return '<svg viewBox="0 0 650 61"><text x="3" y="42" font-size="13" fill="#a1b1c0">ECG</text><polyline points="'+pts+'" stroke="#93e2ac" stroke-width="2" fill="none"/><path stroke="white" id="ecgLine"/></svg><p class=hint id=valveEvent></p>'
}
export function dual(n,central,lung,circuit){
 let native=Math.max(0,n.co+n.vent),total=native+n.pump,f=total?native/total:0
 let tint=o=>'hsl('+(218+(o-55)*3.2)+' 72% 62%)'
 let l=tint(lung),r=tint(circuit),split=central?0:f*100
 return '<small>Oxygenation exercise</small><h3>'+(central?'Central return':'Femoral return')+'</h3><svg viewBox="0 0 600 117"><defs><linearGradient id="stream"><stop stop-color="'+l+'" offset="'+Math.max(0,split-5)+'%"/><stop stop-color="'+r+'" offset="'+Math.min(100,split+5)+'%"/></linearGradient></defs><g font-size="16" fill="#cedade"><text x="12" y="23">Native + LV assist</text><text x="588" text-anchor="end" y="23">Circuit</text><text x="15" y="103">'+native.toFixed(1)+' L/min · '+lung+'%</text><text x="585" y="103" text-anchor="end">'+n.pump.toFixed(1)+' L/min · '+circuit+'%</text></g>'+(central?'<path d="M20 46 H580" stroke="'+l+'" stroke-width="10"/><path d="M20 66 H580" stroke="'+r+'" stroke-width="10"/>':'<rect x="20" y="40" width="560" height="32" rx="16" fill="'+(n.pump<=0?l:native<=0?r:'url(#stream)')+'"/>')+'</svg><p>'+(!n.pump?'No circuit contribution.':!native?'No net forward contribution from the LV.':central?'Central return introduces circuit flow proximally. The two streams are shown separately.':lung<circuit-5?'The lower saturation of native output illustrates how proximal and distal oxygenation can differ despite maintained total flow.':'Vary native oxygenation and contractility to compare the contributions.')+'</p><p class=hint>The bar compares flow shares. It cannot locate an aortic mixing zone or predict regional saturation. Return site changes this schematic only. Saturations are assigned inputs.</p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC13883256/">Dual circulation review ↗</a>'
}
