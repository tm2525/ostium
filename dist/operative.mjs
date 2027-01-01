const anterior=[.05,.22,1],right=[-1,.14,.25],left=[1,.14,.25],atrial=[-.68,.58,-.54],root=[-.52,1,.22]
const valve='anna rcc lcc ncc aotr aotl aotn triln trirn trirl trigl trigr vaj curt a2 annm memb his lm rcap',mitral='annm a1 a2 a3 p1 p2 p3 chm pmpm alpm cs cx curt laa lab lspv lipv'
const rows=[
[0,2,'onic ncc curt a2','a2 annm',valve,root],
[0,4,'oman triln curt a2','a2 lab',valve,root],
[0,6,'okon rvout memb his','his rcap rbb pvra',valve+' rbb pvla pvp',anterior],
[1,0,'oyan triln trigl trigr','his lm annm',valve,root],
[3,3,'obut lm rcap stj','lm rcap',valve+' odac pt',anterior],
[5,3,'p1 p2 p3 a2','cx cs',mitral,atrial],
[5,5,'chm alpm pmpm onec','p2 a2',mitral,atrial],
[5,8,'cx p1 annm cs','cx cs',mitral+' obnd',atrial],
[37,2,'koch avn his memb','avn his',valve+' stl todaro cs fossa annt',right],
[153,4,'ster hfrsa hfrsg lbcv','hfrsg lbcv rvout', 'rvin rvout aot svc raa pt',anterior],
[4,0,'ladm aiv d1 sep','aiv rvap','ladp ladd efat lv1 lv7 lv13 rvap d2',anterior],
[63,9,'ima glim ladm phr','phr aiv','ster ribs aiv ladp ladd lsa peri rvout',anterior],
[7,3,'baor aot rab raa','rpa pt','rpa svc ivc pt rcap arch',anterior],
[148,3,'hfecr hfecp hfpva hfpvv','hfpvv hfecp','hfecd',anterior],
[70,4,'phr peri rspv lab','phr rspv','adrlt adwrl annm svc ivc rab ripv',right],
[46,0,'tsin aot pt rpa','rpa svc laa','svc lab laa raa lpa',right],
[57,1,'admac annm cx cs','cx cs',mitral,atrial],
[53,2,'adab2 curt memb his','his annm',valve+' adveg',root],
[75,2,'aoxdf aoxdl aoxdt aoxde','aoxdt','aoxdc aoxdr',anterior]
]
const levels=['r1','r2','r3','r4','r5','r6','r7','r8','r9','r10','l1','l3','l4','l5','l6','l78','l9','l10']
for(let [k,l] of levels.entries()){
 const side=l[0],R=side==='r',idx=+l.slice(1),base=side+'s',s=base+idx,upper=idx<6,
 nearby=['2','3','2','5','4','10','8','9','10','9','3','2','5','4','10','9','10','9'][k],
 neighbour=base+nearby,vein=side+(upper?'spv':'ipv'),artery=side+'pai',bronchus=side+(upper?(R&&idx>=4?'mb':'ulb'):'llb')
 let [a,b]=[[193,3],[194,2],[195,3],[9,0],[9,0],[13,2],[197,3],[197,2],[198,4],[19,3],[200,3],[201,3],[202,3],[202,4],[203,2],[204,4],[204,3],[204,2]][k]
 let branch=k===6?[s+'b',s,'rs8b',vein]:k===7?[s+'b',s+'a',s,vein]:[s+'b',s+'a',s+'v',s]
 let adjacent=neighbour+'b '+neighbour+'a '+vein
 rows.push([a,b,branch.join(' '),[neighbour+'b',vein].join(' '),[bronchus,artery,adjacent,neighbour,side+'pa',side+'mb',R?'bi':'lulb',k===10?'ls2b ls2a ls2v ls2':'',R?'ta':'',k===6?'rs8a':''].join(' '),[R?-1:1,.22,[1,2,6,9,10].includes(idx)?-.56:.56]])
}
rows.push(
 [210,6,'rmb rulb bi thslr','rpa ba','rpa ba ta azy rllb rs4b',right],
 [211,6,'lmb thsll thsla lllb','lpa ls6a','lpa ls6a lulb lpai lipv',left],
 [8,2,'rspv ta rulb rs2a','rs4v bi','rpa rs4v bi rs1 rs2 rs3 azy phr',right],
 [20,0,'lulb ls3b ls4b ls5b','ls4a ls5v','lspv ls4a ls5v ls1b ls2b lpai',left],
 [166,0,'n2 n4 azy svc','vag rln','tr rmb vag rln rpa lbcv',right],
 [38,0,'n2 n4 arch rln','rln vag','tr lmb vag lpa la_',left],
 [166,2,'n5 n6 la_ arch','phr rln','lpa rln vag phr',left],
 [166,1,'n7 rmb lmb eso','eso vag','tr rpa vag azy lab',[-1,.12,-.54]],
 [166,4,'n8 n9 iplg eso','vag ripv','ripv lipv vag dta dia',right],
 [38,4,'n10 n11 rulb bi','rpa ta','rpa rmb ta rspv rllb',right])
export function build(cards){
 if(cards.length!==rows.length)throw Error('Card count')
 return rows.map(([i,j,c,h,g,dir],k)=>{
 const card=cards[k],chain=c.split(' '),risk=h.split(' '),ids=[...new Set((c+' '+h+' '+g).trim().split(/\s+/))]
 let note=k>=19&&k<=21?'Venous tributaries V1b, V2a and V2c are not delineated individually.':k===13?'The model shows large access vessels and cannulae. It does not simulate flow or the mixing point.':k===10?'The coronary course is schematic. A muscle bridge is not separately segmented.':k===18?'The model shows the flap and lumens. See Compare related anatomy for branch obstruction.':k===25?'The right S7 artery and vein are not individually modelled. The S8 artery is a neighbouring landmark.':k===26?'The right S8 vein is not separately modelled. The inferior vein is a reference only.':k===29?'S1 and S2 are drawn separately here. Inspect both sets of branches.':k===12?'Central landmarks use a bypass cannula as a surrogate. The full ECMO circuit is not shown.':k>=41?'Station markers are schematic. The selected side is a viewing direction.':''
 return {...card,i,j,chain,risk,ids,dir,n:card.title,t:card.relationship,note,lung:k>=19,category:k<19?'Cardiac':k<37?'Segments':k<41?'Thoracic':'Nodes',q:'Which relationship changes the risk in this exposure?',answer:card.danger}
 })
}
export function comparisons(k){
 if(k<0||!Number.isInteger(k))return []
 if(k<=3)return [[0,2],[0,4],[0,5],[0,6],[178,2]]
 if(k===4)return [[25,0],[26,0],[3,6]]
 if([5,6].includes(k))return [[181,1],[181,2],[181,6],[55,0]]
 if([7,16].includes(k))return [[170,0],[170,2],[170,5],[57,1]]
 if(k===8)return [[177,4],[177,5],[178,2],[178,4]]
 if(k===9)return [[153,5],[153,6],[186,0]]
 if(k===10)return [[172,0],[172,1],[172,3]]
 if(k===11)return [[187,0],[187,1],[64,2]]
 if(k<=13)return [[148,1],[148,3],[148,4],[148,11]]
 if(k<=15)return [[59,0],[59,2],[59,5],[59,7]]
 if(k===17)return [[53,1],[53,2],[53,5]]
 if(k===18)return [[78,3],[78,4],[78,6]]
 if(k<=21||k===37||k===39)return [[205,0],[205,1],[205,7]]
 if(k<=23)return [[180,2],[205,2],[180,3]]
 if(k<=28||k>=33&&k<=36)return [[205,3],[205,4],[165,0]]
 if(k<=40)return [[180,1],[205,6],[180,3]]
 return [[38,0],[38,1],[38,2],[38,3],[38,4],[39,2]]
}
