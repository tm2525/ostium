const books=['Master Techniques · Cardiac Surgery','Master Techniques · Thoracic Surgery','Khonsari · Safeguards and Pitfalls, 5th ed.','Key Questions in Cardiac Surgery']
const readings=[
['Guideline','ESC/EACTS · Valvular heart disease','2025 · Review patient selection and intervention recommendations separately from operative technique.','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/All-ESC-Practice-Guidelines/Valvular-Heart-Disease'],
['Consensus','EACTS / ELSO / STS / AATS · Post-cardiotomy ECLS','2020 · Adult post-cardiotomy support. Compare the consensus population with the trial population below.','https://pubmed.ncbi.nlm.nih.gov/33036737/'],
['Guideline','STS · Arterial conduits in CABG','Review conduit choice and graft strategy.','https://www.sts.org/sites/default/files/documents/Guidelines_ArterialConduitsforCABG.pdf'],
['Technique','MMCTS · Root and arch reconstruction','A case of chronic dissection with valve-sparing root and partial arch replacement.','https://submit.mmcts.org/tutorial/2055'],
['Technique','CTSNet · Mitral repair','Folding leaflet and neochordal repair in Barlow disease.','https://www.ctsnet.org/article-video/folding-leaflet-technique-neochordal-repair-barlows-syndrome-step-step/'],
['Trial','NEJM · ECLS-SHOCK','Thiele et al., 2023 · The randomised population had infarct-related shock. Why would extrapolation to postcardiotomy failure be uncertain?','https://pubmed.ncbi.nlm.nih.gov/37634145/'],
['Trial','NEJM · CALGB 140503','Altorki et al., 2023 · In selected peripheral NSCLC ≤2 cm with intraoperative confirmation of node-negative disease, sublobar resection was noninferior for disease-free survival. Which staging details constrain generalisation?','https://pubmed.ncbi.nlm.nih.gov/36780674/'],
['Review','LV unloading during VA-ECMO','Compare echocardiographic signs of LV loading with the variables missing from this simulation.','https://pmc.ncbi.nlm.nih.gov/articles/PMC10278569/']]
const tracks=[
['Aortic root','How would you distinguish cusp pathology from root geometry before considering preservation?','Compare the cusp free margins, commissures and root dimensions. Explain why changing a virtual diameter alone cannot establish repairability.','Cardiac pp. 176, 180 · Safeguards pp. 69, 72','root',[0,3]],
['Mitral repair','What else would you inspect after identifying a displaced P2?','Describe the annulus, both leaflets, commissures, chordae and papillary muscles. Contrast focal prolapse with a ventricular mechanism.','Cardiac pp. 313, 318 · Safeguards pp. 131, 134 · Key Questions pp. 302, 304','mitral',[0,4]],
['Bypass and VA-ECMO','What changes when the model moves volume from the venous to the arterial compartment?','Pin a baseline, increase support and compare LV filling, forward valve flow and pulse pressure. Explain how a circuit can support systemic flow while the native LV ejects less.','Key Questions p. 218 · Safeguards chapter 2, p. 34','support',[1,5,7]],
['Right upper lobe','What would you look for on CT before comparing lobar and segmental resection?','Identify the airway and vascular relationships, lesion location and nodal context. Discuss whether the trial population matches the case.','Thoracic pp. 165, 167, 343','lung',[6]],
['Coronary bypass','Can you follow a target branch across projections?','Select the same vessel in two views. Describe foreshortening and overlap before discussing possible conduits.','Safeguards chapter 9, p. 222 · Key Questions chapter 17, p. 368','coronary',[2]]]
export function guide(i){
let [title,q,a,p,r,refs]=tracks[i]
return '<details><summary>'+title+' · reading & viva</summary><h3>'+q+'</h3><details><summary>Discussion points</summary><p>'+a+'</p></details><p class=hint>PDF pages · '+p+'</p><a class=line href="lab.html#'+r+'">Open exercise</a>'+refs.map(j=>'<a class=line href="'+readings[j][3]+'">'+readings[j][1]+'</a>').join('')+'</details>'}
export async function reading(){
let stage=document.querySelector('section'),side=document.querySelector('aside')
stage.className='plots'
side.innerHTML='<small>Reading room</small><h1>Study rounds</h1><p>Try the question before opening the discussion.</p>'+tracks.map((_,i)=>guide(i)).join('')+'<footer>Page numbers refer to your PDF files. The books remain in your library. Check the relevant guidance before applying historical textbook material.</footer>'
stage.innerHTML='<small>Evidence & references</small><h1>Reading desk</h1><input type=search placeholder="Search books, chapters and studies" id=search><div id=results></div>'
let data=await fetch('chapters.json').then(r=>r.json()),field=document.querySelector('#search');if(!field)return
function update(){
let query=field.value.toLowerCase().trim(),match=s=>s.toLowerCase().includes(query)
let html=books.map((b,i)=>{let list=data[i].filter(([t])=>match(b+' '+t));return !list.length?'':'<details '+(query?'open':'')+'><summary>'+b+' · '+list.length+'</summary>'+list.map(([t,p])=>'<p><small>PDF '+p+'</small>　'+t.replaceAll('<','&lt;')+'</p>').join('')+'</details>'}).join('')
document.querySelector('#results').innerHTML=html+readings.filter(r=>match(r.join(' '))).map(([k,n,t,u])=>'<a class=box href="'+u+'" target="_blank" rel="noopener"><small>'+k+' ↗</small><h3>'+n+'</h3><p>'+t+'</p></a>').join('')||'No matching chapters or studies.'}
field.oninput=update;update()
}
