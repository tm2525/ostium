// A course entry links a regional reference, two illustrative stages and a reading list.
export const paths=[
['Root enlargement',4,0,5,1,4,'his memb lm cx','root','00 24 311','root','Identify the hinge lines and the fibrous curtain. Sketch the patch outline and compare enlargement techniques.'],
['Valve replacement',4,49,3,49,11,'his memb lm rcap','root','00 24 311','root','Trace the basal ring. Examine the relationship of the conduction axis to the proposed suture line.'],
['Bicuspid morphology',4,174,1,174,3,'his memb lm rcap','root','02 311','root','Compare fusion patterns and identify each coronary origin separately.'],
['Root infection',6,53,1,54,5,'his memb curt lm','root','24 314','root','Trace extension from the septum towards the intervalvular fibrosa. What is missing from a surface model?'],
['Root replacement',4,3,3,3,6,'lm rcap his','root','06 27','root','Compare the coronary buttons with the graft. Plot their courses without assuming tension can be inferred.'],
['Valve preservation',4,47,3,47,6,'lm rcap his memb','root','08 24','root','Compare the basal reference and the reimplanted root. Where would you reassess cusp geometry?'],
['Mitral prolapse',3,55,0,55,3,'cx cs','lab laa','015 25 312','mitral','Identify P2, mark the proposed triangle and compare the repaired edge.'],
['Chordal repair',3,5,4,5,5,'cx cs','lv','016 25 312','mitral','Trace from a papillary head to the leaflet margin. Try local traction and describe how the free edge moves.'],
['Restricted mitral valve',3,58,0,58,1,'cx cs','lab laa','019 25 312','mitral','Compare leaflet and subvalvular involvement. Contrast restriction with prolapse.'],
['Coronary grafts',1,4,5,4,9,'d1 d2 ladm','lv','024 28 316','cabg','Follow the LAD past its diagonals, then sketch and compare a graft route.'],
['Arch dissection',11,75,2,79,9,'rln lsa lcca bca','arch','010 27 315','arch','Identify the flap and branch origins before examining a hemiarch reconstruction.'],
['Frozen elephant trunk',11,80,2,80,11,'rln lsa lcca bca','arch','011 27 315','arch','Map the branch vessels relative to the distal reconstruction.'],
['Post-infarct remodelling',8,136,3,141,5,'ladm ladd','lv','030 29','support','Trace the apical contour and compare the coronary course with the reconstruction.'],
['LV assist device',8,145,1,145,5,'ladd pmpm alpm','lv','317 210','support','Mark the apex and sketch an inflow direction. Compare the inflow and outflow models.'],
['VA-ECMO',0,148,1,148,3,'ra svc ivc','ra','38 39','support','Follow drainage and return separately, then compare the circulation in the support lab.'],
['Tetralogy of Fallot',9,115,1,116,10,'his rcap ladp','rv','222 220','congenital','Locate the outflow obstruction and VSD. Relate the coronary course to the operative view.'],
['Superior sulcus tumour',19,217,0,217,2,'bplw phr rsa','rul','129 130','lung','Compare anterior and posterior relationships at the inlet. Which structures are obscured?'],
['Mediastinal dissection',20,38,1,166,2,'rln phr vag tdu','arch','15 16','lung','Map nodal tissue against the nerve and duct courses.'],
...['Right upper','Right middle','Right lower','Left upper','Left lower'].map((n,i)=>[n+' lobectomy',i<3?15:16,160+i,0,8+i,3,i<3?'phr bi rpa rspv ripv':'phr rln lpa lspv lipv',['rul','rml','rll','lul','lll'][i],'1'+(8+2*i)+' 1'+(9+2*i),'lung','Follow the bronchus, artery and veins individually. Identify structures supplying the remaining lobes.']),
['Right S6 segmentectomy',15,162,0,13,2,'rs10b rs10v rs6v','rll','122 123','lung','Trace the superior segmental pedicle and identify neighbouring basal branches.'],
['Right S10 segmentectomy',15,162,1,19,2,'rs6b rs9v rs10v','rll','122 123','lung','Compare a posterior view with the segmental tree. Which veins delineate the plane?'],
['Left upper division',16,163,0,20,2,'ls4b ls5b ls4a ls5a','lul','124 125','lung','Separate upper division structures from lingular branches.']
]
export const refs={
root:[['ESC/EACTS · Valve disease 2025','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/all-esc-practice-guidelines/valvular-heart-disease/'],['Membranous septum and valve','2053041']],
mitral:[['Annulus and circumflex','32307241'],['Chordal mechanics','9386184']],
cabg:[['STS · Arterial conduits','https://www.sts.org/sites/default/files/documents/Guidelines_Arterial%20Conduits%20for%20CABG_Final.pdf'],['Myocardial bridging','21467656']],
arch:[['MMCTS · Root and partial arch case','https://mmcts.org/tutorial/2055']],
support:[['EACTS / ELSO / STS / AATS · Post-cardiotomy support','33036737'],['ECLS-SHOCK · Infarct-related shock, different population','37634145']],
lung:[['Thoracoscopic S10 case','36239739'],['CTSNet · Right middle lobectomy','https://www.ctsnet.org/article-video/vats-right-middle-lobe-lobectomy/']],
congenital:[['Ventricular septum anatomy','2053041']]}
export const stepURL=(i,j)=>'anatomy.html?case='+i+'&step='+j
export const ctURL=m=>'lab.html?sample='+(/^[rl][uml]l$/.test(m)?'lung':'heart')+'&mask='+encodeURIComponent(m)+'#volume'
export const labels=['Master Techniques · Cardiac','Master Techniques · Thoracic','Safeguards & Pitfalls','Key Questions']
