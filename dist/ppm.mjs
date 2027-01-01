export function projected(eoa,bsa,obese){
if(!(eoa>0&&bsa>0&&Number.isFinite(eoa/bsa)))return ''
const indexed=eoa/bsa,lo=obese?.55:.65,hi=obese?.70:.85
return indexed.toFixed(3)+' cm²/m² · '+(indexed<=lo+1e-10?'Severe projected PPM':indexed<=hi+1e-10?'Moderate projected PPM':'No projected PPM')
}
