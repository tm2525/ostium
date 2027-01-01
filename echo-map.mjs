/* Landmark diagrams. Coordinates in illustration space, independent of the atlas. */
export function diagram(k,t,labels,mode){
 const s=(1-Math.cos(2*Math.PI*t))/2,open=1-s
 let art='',tags=''
 const red='#e49583',blue='#75b7df',gold='#ffe4a9'
 function path(d,c=gold,w=3,f='none'){art+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+f+'" stroke-linejoin="round" stroke-linecap="round"/>'}
 function tag(n,x,y){tags+='<text x="'+x+'" y="'+y+'">'+n+'</text>'}
 function oval(n,x,y,a,b,c=red,r=0){
 let z=/^([LR]V|Apex)$/.test(n)?1-.13*s:/^([LR]A)$/.test(n)?1+.06*s:1+.035*s
 art+='<ellipse transform="rotate('+r+' '+x+' '+y+')" cx="'+x+'" cy="'+y+'" rx="'+a*z+'" ry="'+b*z+'" fill="url(#'+(c===blue?'right':'left')+')" stroke="'+c+'" stroke-width="'+(z<1||n.endsWith('V')?6:4)+'"/>'
 if(n)tag(n,x,y+5)
 }
 function tube(d,c=red,w=32){path(d,c,w+7);path(d,'#102332',w)}
 function valve(x,y,w,flip=1,leak=false){
 let h=flip*(7+23*open),g=w*.6*open
 path('M'+(x-w)+' '+y+' Q'+(x-w*.58)+' '+(y+h*.75)+' '+(x-g)+' '+(y+h))
 path('M'+(x+w)+' '+y+' Q'+(x+w*.6)+' '+(y+(leak?-40*s:h*.75))+' '+(x+g+(leak?10*s:0))+' '+(y+(leak?h-19*s:h)))
 }
 if(k<2){
 oval('RV',139,190,45,62,blue,-22);oval('LV',246,194,49,74,red,14)
 oval('RA',134,95,45,36,blue);oval('LA',247,85,50,40)
 valve(139,133,33);valve(246,124,36);tag('TV',90,148);tag('MV',304,133)
 if(!k){tube('M211 166 Q180 136 190 78',red,22);valve(190,112,12,-1);tag('Ao',190,74);tag('LVOT',187,182)}
 }else if([2,3,4,5,21,22,23,20].includes(k)){
 let rev=k>=20,R=k===22,c=R?blue:red,x=[4,5].includes(k)?146:k===20||k===23?240:200
 let y=rev?171:116,f=rev?-1:1
 oval(R?'RV':'LV',x,y+f*71,68,77,c);oval(R?'RA':'LA',x,y-f*39,62,40,c)
 if([2,21,22].includes(k))for(let a of [-1,1]){
 let u=x+40*a,v=y+f*(82-7*s)
 path('M'+u+' '+(v+f*23)+' L'+u+' '+v,c,12)
 for(let b of [12,26,39])path('M'+u+' '+v+' L'+(x+a*b)+' '+(y+f*(8+21*open)),gold,1.3)
 }
 if(k===2){for(let [i,n] of ['P3','A2','P1'].entries())tag(n,x-43+43*i,y-11)}
 if(k===3){tube('M236 69 Q278 94 292 56',red,17);tag('LAA',313,50)}
 if(mode===2)path('M'+(x-50)+' '+y+'q50 10 100 0','#87ffdc',6)
 valve(x,y,48,f,mode===1)
 if(mode===1&&s>.4)path('M205 116 Q188 82 150 72','#8fead5',4*s)
 tag(R?'TV':'MV',x+(rev?81:-81),y+4)
 if([4,5,20,23].includes(k)){
 let a=rev?140:260
 tube(rev?'M211 122 Q135 125 140 193 L140 235':'M176 163 Q259 158 260 100 L260 49',red,37)
 valve(a,rev?188:105,19,-f);tag('Ao',a,rev?237:52);tag('AV',a+(rev?-41:41),rev?190:108);tag('LVOT',a,rev?118:167)
 if(k===5){path('M240 104 Q224 88 239 68 M280 104 Q296 88 281 68',red,4);tag('STJ',306,68)}
 if(k===20){oval('RV',297,117,29,56,blue);oval('RA',312,209,27,34,blue);valve(306,172,19,-1)}
 }
 }else if(k===6||k===7){
 tube('M96 129 Q210 105 290 148 L311 189',blue,28);tag('RPA',117,125)
 if(k===6){tube('M98 200 Q206 168 302 199',red,48+3*s);tag('Ascending Ao',200,192)}
 else{tube('M248 133 L302 100',blue,25);tag('LPA',302,104);oval('SVC',111,180,28,26,blue);oval('Ao',201,179,47,48);tag('PA',315,197)}
 }else if([8,13,14].includes(k)){
 oval('LA',200,121,71,55)
 if(k===14){tube('M224 156 Q246 213 296 203 L285 178',red,24);tube('M260 109 L313 144',red,23);tag('LSPV',308,144);tag('LAA',257,208);tag('Ridge',319,173)}
 else{tube('M151 143 L97 199');tube('M251 143 L303 199');tag(k===8?'RIPV':'Inf PV',97,205);tag(k===8?'RSPV':'Sup PV',303,205);if(k===8)oval('SVC',200,222,33,27,blue)}
 }else if(k===9){
 oval('RA',127,112,46,37,blue);oval('LA',220,81,55,35)
 tube('M112 194 Q192 290 284 193 L299 147',blue,26);tag('RVOT',223,243)
 oval('',200,164,46,46)
 for(let i=0;i<3;i++){let a=i*2*Math.PI/3-Math.PI/2,b=a+Math.PI/3
 path('M'+(200+45*Math.cos(a))+' '+(164+45*Math.sin(a))+' L'+(200+27*s*Math.cos(a))+' '+(164+27*s*Math.sin(a))+' L'+(200+27*s*Math.cos(b+Math.PI/3))+' '+(164+27*s*Math.sin(b+Math.PI/3)))}
 tag('AV',269,161)
 }else if([10,18,19].includes(k)){
 oval('RV',173,192,78,58,blue);oval('RA',122,114,43,37,blue)
 tube('M212 211 Q289 208 278 102',blue,36);tag('PA',278,103);tag('RVOT',276,207)
 if(k===18)oval('TV',138,151,32,17+9*open,blue)
 else{valve(135,150,32);tag('TV',88,164);valve(279,151,18,-1);tag('PV',319,155)}
 if(k===10)oval('Ao',207,120,31,32)
 }else if(k===11||k===12){
 oval('LA',200,94,58,41);oval('RA',187,185,66,48,blue);tube('M150 178 L88 151',blue);tag('IVC',89,156);path('M150 134 Q190 148 235 132');tag('IAS',261,130)
 if(k===12){tube('M228 176 L310 150',blue);tag('SVC',308,156)}
 else{oval('RV',286,212,44,48,blue);path('M245 175 l'+(23*open)+' 19 M245 223 l'+(23*open)+' -24');tag('TV',244,246)}
 }else if(k<18){
 oval('RV',131,155,45,66,blue);oval('',216,151,k===17?57:83,k===17?55:80)
 tag(k===17?'Apex':'LV',217,155)
 if(k===15){oval('',216,151,50,9+24*open);tag('MV',217,101)}
 if(k===16){for(let a of [-1,1]){oval('',216+a*42,177,11,18,red,a*28)}tag('Papillary muscles',215,254)}
 }else if(k===24||k===27){
 oval(k===24?'DTA':'Arch',200,129,57,55)
 if(k===27){tube('M109 199 Q200 248 293 196',blue,32);tag('PA',200,228)}
 else oval('Vein',287,185,24,22,blue)
 }else if(k===25){tube('M86 163 L314 163',red,63+4*s);tag('Descending Ao',200,168)}
 else{tube('M95 192 Q178 83 301 158',red,49+3*s);tube('M230 131 L251 68',red,22);tag('LSA',254,64);tag('Arch',184,144)}
 return '<svg viewBox="0 0 400 290" width="100%" style="height:auto;aspect-ratio:400/290" role="img" aria-label="Animated landmark map"><defs>'+['left','right'].map((n,i)=>'<radialGradient id="'+n+'"><stop stop-color="#08121c"/><stop offset="1" stop-color="'+(i?'#18394f':'#502e32')+'"/></radialGradient>').join('')+'</defs><path d="M200 4 L12 211 Q200 361 388 211Z" fill="#101f2b" stroke="#284455"/>'+art+'<g fill="white" stroke="#08111c" stroke-width="3" paint-order="stroke" font-size="16" font-weight="600" text-anchor="middle">'+(labels?tags:'')+'</g></svg>'
}
