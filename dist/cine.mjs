// Bounded reader for Part 10 ultrasound clips. Skip sequences and never expose patient metadata.
export function ultrasound(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u=i=>v.getUint16(i,true),l=i=>v.getUint32(i,true),text=(p,n)=>new TextDecoder().decode(bytes.subarray(p,p+n)).replaceAll('\0','').trim()
 if(text(128,4)!=='DICM')throw Error('Choose a Part 10 ultrasound DICOM file or browser video.')
 let p=132,ts='',explicit=true,depth=0,t={},pix,frames=[],budget=200000
 const E='1.2.840.10008.1.2',bad=()=>{throw Error('Incomplete or unsupported ultrasound data. Use an anonymised video export.')}
 while(p+8<=bytes.length&&--budget){
 let g=u(p),k=g*65536+u(p+2)
 if(g!==2){if(![E,E+'.1',E+'.4.50'].includes(ts))throw Error('Supported DICOM encodings are little endian native and JPEG Baseline.');explicit=ts!==E}
 if(g===65534){let n=l(p+4);p+=8;if(k===0xfffee000){if(n===0xffffffff)depth++;else p+=n}else depth--;if(depth<0)bad();continue}
 let vr=explicit?text(p+4,2):'',long=/^(OB|OD|OF|OL|OV|OW|SQ|SV|UC|UN|UR|UT|UV)$/.test(vr),n=!explicit?l(p+4):long?l(p+8):u(p+6)
 p+=long?12:8
 if(!depth&&k===0x7fe00010){pix={p,n};break}
 if(n===0xffffffff){depth++;continue}
 if(p+n>bytes.length)bad()
 if(!depth&&n<=128){
 if(k===0x20010)ts=text(p,n)
 if([0x280010,0x280011,0x280002,0x280006,0x280100,0x280101,0x280103].includes(k))t[k]=u(p)
 if([0x80060,0x280004,0x280008,0x181063,0x180040].includes(k))t[k]=text(p,n)
 }
 p+=n
 }
 if(!pix||t[0x80060]!=='US')throw Error('Expected an ultrasound series (US).')
 const w=t[0x280011],h=t[0x280010],count=Number(t[0x280008]||1),samples=t[0x280002],colour=t[0x280004],size=w*h,step=size*samples,jpeg=ts===E+'.4.50'
 if(!w||!h||size>10000000||!Number.isInteger(count)||count<1||count>10000||t[0x280100]!==8||t[0x280101]!==8||t[0x280103]||!(samples===1&&['MONOCHROME2','MONOCHROME1'].includes(colour)||samples===3&&(colour==='RGB'||jpeg&&['YBR_FULL','YBR_FULL_422'].includes(colour))))bad()
 if(jpeg){
 if(pix.n!==0xffffffff||l(p)!==0xe000fffe)bad()
 p+=8+l(p+4)
 while(p+8<=bytes.length&&l(p)===0xe000fffe){
 let n=l(p+4);p+=8;if(!n||p+n>bytes.length||frames.length>=count||bytes[p]!==255||bytes[p+1]!==216)bad()
 frames.push(bytes.subarray(p,p+n));p+=n}
 if(frames.length!==count)bad()
 }else if(pix.n<step*count||pix.p+pix.n>bytes.length)bad()
 const fps=+t[0x181063]>0?1000/+t[0x181063]:+t[0x180040]||25
 return {w,h,count,fps:Math.min(120,Math.max(1,fps)),estimated:!(+t[0x181063]>0||+t[0x180040]>0),async render(ctx,i){
 if(!Number.isInteger(i)||i<0||i>=count)bad()
 if(jpeg){let img=await createImageBitmap(new Blob([frames[i]],{type:'image/jpeg'}));if(img.width!==w||img.height!==h){img.close();bad()}ctx.drawImage(img,0,0);img.close();return}
 let image=ctx.createImageData(w,h),d=image.data,b=pix.p+i*step,planar=t[0x280006]===1
 for(let x=0;x<size;x++){
 if(samples===1)d[x*4]=d[x*4+1]=d[x*4+2]=colour==='MONOCHROME1'?255-bytes[b+x]:bytes[b+x]
 else for(let c=0;c<3;c++)d[x*4+c]=bytes[b+(planar?x+size*c:3*x+c)]
 d[4*x+3]=255
 }ctx.putImageData(image,0,0)
 }}
}
