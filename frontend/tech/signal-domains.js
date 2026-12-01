export const NOTATION={fs:['x(t)','X[k]'],ft:['x(t)','X(jω)'],dtfs:['x[n]','X[k]'],dtft:['x[n]','X[e^(jω)]']};
export const notationMarkup=s=>s.replaceAll('e^(jω)','e<sup>jω</sup>');
export function spectrum(id,w){
 if(id==='dtft')return {re:1+Math.cos(w)+Math.cos(2*w),im:-Math.sin(w)-Math.sin(2*w)};
 if(id==='ft')return {re:Math.abs(w)<1e-10?1:2*Math.sin(w/2)/w,im:0};
 const k=id==='dtfs'?((Math.round(w)%8)+8)%8:Math.round(w);
 return {re:Math.abs(k)===1||id==='dtfs'&&k===7?.5:0,im:k===2?-.25:k===-2||id==='dtfs'&&k===6?.25:0};
}
