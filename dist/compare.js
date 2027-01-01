// The same anatomy through different incisions, side by side. The pictures are taken from this app's own model by t/cmp.mjs, with the place of each numbered structure.
const P=(t,u)=>[t,u];
const LUNG=(s,R)=>({id:s,n:R?'Right lung':'Left lung',g:'Lung',st:['Lung deflated','Hilum'],
 views:[{a:R?'v3r':'v3l',op:R?'rulk':'lul',n:'VATS, three ports'},{a:R?'r4r':'r4l',op:R?'rulk':'lul',n:'Robotic'},{a:R?'v1r':'v1l',op:R?'rulk':'lul',n:'Uniportal VATS'},{a:R?'rpl':'lpl',op:R?'rul':'lul',n:'Open, posterolateral'}],
 key:R?[['rspv','Upper vein'],['ta','Truncus anterior'],['rulb','Upper lobe bronchus'],['ripv','Lower vein'],['azy','Azygos vein'],['phr','Phrenic nerve']]:[['lspv','Upper vein'],['lpa','Left pulmonary artery'],['lulb','Upper lobe bronchus'],['lipv','Lower vein'],['dta','Descending aorta'],['phr','Phrenic nerve']],
 rows:[
  ['Where your eye is',['Low and in front, 7th space. You look up and back at the hilum.','Low, 8th space, mid-axillary line. You look up along the fissure.','5th space, in front of the axilla. The scope and the instruments share one line.','5th space, from the side and behind. You look straight down on the lung.']],
  ['What you meet first',['The upper vein, with the phrenic nerve in front of it. The artery and bronchus are behind it.','With the lung drawn forward, the back of the hilum: ligament, lower vein, bronchus. With the lung drawn back, the veins.','The upper vein and the first artery branches, close to the lens.','Whatever you turn the lung toward. Forward shows the bronchus and vagus, back shows the veins, and between the lobes is the artery.']],
  ['How the lung looks',['Pink-grey, flat and folded. It fills the upper picture until it is held back through the posterior port.','The same, but larger on the screen. Where gas is used, it presses the lung and diaphragm away.','It hangs into the line of view and has to be held clear with the instruments beside the scope.','It lies in the wound. You hold it in the hand, turn it and feel it.']],
  ['Depth and size',['Usually a flat picture, magnified. You judge depth from movement.','Two lenses give true depth, magnified up to ten times. The camera does not shake.','Usually flat, magnified, with the instruments moving toward you.','True depth at life size. The far corners of the chest are dark without a headlight.']],
  ['Hands',['Straight instruments from two or three holes. Some touch through the instrument.','Wristed instruments. You go mostly by sight, with little or no sense of touch.','Straight or curved instruments, side by side, which can clash.','Your own hands, and any angle.']],
  ['Watch for',['Depth. On a flat screen it is hard to judge how far the artery lies behind the vein.','Force. You see the tissue stretch but hardly feel it.','Clashing instruments, and a stapler that comes from the same side as the lens.','Direction. Turning the lung swaps front and back in the wound.']]],
 x:'J133,312-314;V19-21;T290-291',
 src:[P('Robotic and VATS lobectomy compared with open, 2020','https://pmc.ncbi.nlm.nih.gov/articles/PMC7061192'),P('Robotic lobectomy, J Vis Surg','https://jovs.amegroups.org/article/view/16822/html'),P('Robotic lobectomy, posterior dissection first','https://pmc.ncbi.nlm.nih.gov/articles/PMC6462556'),P('Robotic left lower lobectomy, 2021','https://pmc.ncbi.nlm.nih.gov/articles/PMC8691657')],
 note:'Carbon dioxide in the chest can drop the blood pressure. Units that use it work at about 8 mmHg. The gas is not drawn.'});
export const CMP=[LUNG('lungr',1),LUNG('lungl',0),
 {id:'avr',n:'Aortic valve',g:'Heart',st:['First look','At the valve'],dist:'av',
 views:[{a:'ster',op:'avr',n:'Sternotomy'},{a:'hemi',op:'avr',n:'Upper hemisternotomy'},{a:'rant',op:'avrm',n:'Right anterior mini'}],
 key:[['aao','Ascending aorta'],['av','Aortic valve'],['raa','Right atrial appendage'],['rcap','Right coronary artery'],['pt','Pulmonary trunk'],['svc','Superior vena cava']],
 rows:[
  ['Where your eye is',['Straight down the midline.','The same line through the upper half.','Second or third space on the right, looking across to the left.']],
  ['What you see',['The whole heart and both great arteries.','Aorta, appendage and the top of the right ventricle. The apex and the inferior cava stay hidden.','The aorta and little else. It has to lie to the right of the midline and close to the wall.']],
  ['Going on bypass',['All in the chest.','Aorta in the chest. The venous line goes in the appendage or the groin.','Usually through the groin.']],
  ['Instruments',['Standard.','Standard or long.','Usually long, often with a knot pusher or fastener.']],
  ['De-airing and vent',['Apex and right superior vein in reach.','No hand on the apex. Air is watched for on TOE.','No hand on the heart. Gas in the wound, a root vent and TOE.']],
  ['If it goes wrong',['Everything is already in reach.','Extend down the sternum.','A new incision, usually a sternotomy.']]],
 x:'K297-298;H17-23',src:[P('Three approaches to the aortic valve, table, 2023','https://pmc.ncbi.nlm.nih.gov/articles/PMC10380690'),P('Right anterior mini-thoracotomy, 2024','https://pmc.ncbi.nlm.nih.gov/articles/PMC11619196'),P('Minimally invasive aortic valve techniques','https://pmc.ncbi.nlm.nih.gov/articles/pmid/26336491'),P('Who suits a right thoracotomy, 2021','https://pmc.ncbi.nlm.nih.gov/articles/PMC8024826')]},
 {id:'mv',n:'Mitral valve',g:'Heart',st:['First look','At the valve'],dist:'mv',
 views:[{a:'ster',op:'mv',n:'Sternotomy'},{a:'rlat',op:'mvm',n:'Right lateral mini'}],
 key:[['mv','Mitral valve'],['rspv','Right superior vein'],['svc','Superior vena cava'],['rab','Right atrium'],['phr','Phrenic nerve'],['aao','Ascending aorta']],
 rows:[
  ['Where your eye is',['Above the heart. The valve faces away from you, to the right and back.','Fourth space on the right. You look along the same line as the inflow, so the valve turns more toward you than from the front.']],
  ['Getting to the valve',['The heart is rolled to the left and the atrium lifted hard. The valve comes up at an angle.','The atrium is lifted forward by a blade through the chest wall, which brings the valve round further. The heart stays where it is.']],
  ['Pericardium',['Opened in the midline, far from both phrenic nerves.','Opened well in front of the right phrenic nerve, which runs between you and the atrium.']],
  ['Bypass and clamp',['In the chest.','Through the groin, with a clamp through the axilla or a balloon in the aorta.']],
  ['Instruments',['Standard. You can touch the valve.','Long shafts. By direct sight, scope or robot.']],
  ['Out of reach',['Little.','Coronary arteries, left ventricle and aortic root. A tear at the back is hard to reach.']]],
 x:'H134;I492',src:[P('Mitral surgery by right mini-thoracotomy, 2013','https://pmc.ncbi.nlm.nih.gov/articles/PMC3831832'),P('Mini-thoracotomy step by step, 2013','https://pmc.ncbi.nlm.nih.gov/articles/PMC3857044'),P('Minimally invasive mitral surgery, 2021','https://pmc.ncbi.nlm.nih.gov/articles/PMC8024816'),P('Clamp or balloon, 2018','https://pmc.ncbi.nlm.nih.gov/articles/PMC6288206')]},
 {id:'lad',n:'LAD graft',g:'Heart',st:['First look','At the artery'],dist:'ladm',
 views:[{a:'ster',op:'cabg',n:'Sternotomy'},{a:'lant',op:'midcab',n:'Left anterior mini'}],
 key:[['ladm','Anterior descending artery'],['d1','First diagonal'],['aiv','Great cardiac vein'],['pt','Pulmonary trunk'],['laa','Left atrial appendage']],
 rows:[
  ['Where your eye is',['Midline. The artery lies on the far side of the heart, to your left hand and down.','Fourth or fifth space on the left. The artery is in the floor of the wound.']],
  ['What you can graft',['Every territory.','The anterior descending and perhaps a diagonal.']],
  ['Bypass',['On or off pump.','Usually off pump. A stabiliser holds one patch still.']],
  ['Taking the mammary artery',['Full length, by direct sight.','Under the ribs with a special retractor, a scope or a robot.']],
  ['Easy to misread',['Little.','A diagonal can be taken for the anterior descending artery, because you see only a short piece.']]],
 x:'H17-23',src:[]}];
let D=null,loading=null;export const S={id:'lungr',st:1,hi:-1};
export const load=()=>D?Promise.resolve(D):loading||(loading=fetch('./data/cmp.json').then(r=>r.json()).then(j=>D=j).catch(()=>{loading=null;return null}));
export function html(esc,cite){const c=CMP.find(x=>x.id==S.id),m=D?.[c.id]||{};
 const pic=(v,i)=>{const q=m[v.a]?.[S.st];return`<figure><div class="cw"><button data-cv="${i}" aria-label="Open ${esc(v.n)} live">${q?`<img src="./data/cmp/${c.id}-${v.a}-${S.st}.webp" width="480" height="480" alt="${esc(c.n)} seen by ${esc(v.n.toLowerCase())}" loading="lazy">`:''}</button>${q?q.k.map(([n,x,y])=>`<i style="left:${x}%;top:${y}%" class="${S.hi<0?'':S.hi==n?'on':'off'}">${n+1}</i>`).join(''):''}</div><figcaption><b>${esc(v.n)}</b>${m[v.a]?.d&&S.st?`${m[v.a].d} mm from the wound${m[v.a].g!=null?`, ${m[v.a].g}° from straight on`:''}`:''}</figcaption></figure>`};
 return`<div class="ops one">${CMP.map(x=>`<button class="pill" data-cs="${x.id}" aria-pressed="${x==c}">${x.n}</button>`).join('')}</div><div class="ops one">${c.st.map((n,i)=>`<button class="pill" data-ct="${i}" aria-pressed="${S.st==i}">${n}</button>`).join('')}<button class="pill" data-cx="1">Close</button></div>
 <div class="cmp">${c.views.map(pic).join('')}</div><p class="src">Tap a picture to open that view and move around in it. The pictures are not to one scale.</p>
 <div class="ops ck" role="group" aria-label="Find a structure in every picture">${c.key.map(([id,n],i)=>`<button class="pill" data-ck="${i}" aria-pressed="${S.hi==i}"><i>${i+1}</i>${n}</button>`).join('')}</div>
 <p class="src">No number in a picture means that the structure is hidden from there.${c.dist?(c.id=='lad'?' Distance is measured on this model from the middle of the wound.':' Distance and angle are measured on this model at rest, along the best straight line that the wound allows.')+(c.id=='mv'?' 0° looks straight into the valve from the atrium. Over 90° means that you start from the wrong side, so the heart has to be rolled.':c.id=='avr'?' 0° looks straight down the aorta onto the valve.':''):''}</p>
 ${c.rows.map(([l,t])=>`<h3>${l}</h3><dl class="cr">${c.views.map((v,i)=>`<dt>${esc(v.n)}</dt><dd>${esc(t[i])}</dd>`).join('')}</dl>`).join('')}${c.note?`<p>${esc(c.note)}</p>`:''}
 <p class="src">Drawn from one adult model, with one common set-up for each approach. Port and rib space choices differ between units. ${c.x?esc(cite(c.x)):''}${c.src.length?' Papers: '+c.src.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('; ')+'.':''}</p>`}
