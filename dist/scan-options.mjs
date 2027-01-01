export function options(type){
 let common=[['Aortic root','root'],['Thoracic aorta','root aot arch dta'],['Arch','arch'],['Ascending aorta','aot'],['Superior vena cava','svc'],['Aortic arch branches','bca lcca lsa'],['Caval and brachiocephalic veins','svc ivc rbcv lbcv'],['Oesophagus','eso'],['Sternum','ster'],['Trachea and main bronchi','tr rmb lmb bi'],['Central pulmonary arteries','pt rpa lpa rpai lpai'],['Pulmonary veins','rspv ripv lspv lipv']]
 let heart=[['LV free wall','lv'],['Ventricular septum','ivs'],['RV wall','rv'],['Right atrium','ra'],['Left atrium','lab laa'],['Left coronary tree','lm ladp ladm cx'],['Right coronary segments','rcap rcad'],['Left atrial appendage','laa']]
 let chest=[['Right upper lobe','rul'],['Right middle lobe','rml'],['Right lower lobe','rll'],['Left upper lobe','lul'],['Left lower lobe','lll'],['Heart outline','heartw']]
 let result=common.concat(type==='heart'?heart:chest)
 for(let [i,[key,nn]]of [['rul',[1,2,3]],['rml',[4,5]],['rll',[6,7,8,9,10]],['lul',type==='heart'?[12,3,4,5]:[1,2,3,4,5]],['lll',[6,78,9,10]]].entries()){
 let segments=nn.map(n=>key[0]+'s'+n)
 result.push([chest[i][0]+' · bronchi',[key+'b',...segments.map(n=>n+'b')].join(' ')],[chest[i][0]+' · arterial branches',segments.map(n=>n+'a').join(' ')],[chest[i][0]+' · venous branches','v_'+key])
 }
 return result
}
