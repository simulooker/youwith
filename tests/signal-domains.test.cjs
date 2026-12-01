const {test}=require('node:test');const assert=require('node:assert/strict');
test('DTFT is defined between integer frequency ticks and repeats after 2π',async()=>{
 const {spectrum}=await import('../frontend/tech/signal-domains.js');
 for(const w of [.37*Math.PI,-2.13,1.211]){const a=spectrum('dtft',w),b=spectrum('dtft',w+2*Math.PI);assert.ok(Math.abs(a.re-b.re)<1e-12);assert.ok(Math.abs(a.im-b.im)<1e-12);}
 assert.notDeepEqual(spectrum('dtft',.370*Math.PI),spectrum('dtft',.371*Math.PI));
});
test('DTFT inverse integral reproduces its discrete time sequence including zero samples',async()=>{
 const {spectrum}=await import('../frontend/tech/signal-domains.js');const count=4096;
 for(let n=-2;n<=5;n++){let re=0,im=0;for(let i=0;i<count;i++){const w=-Math.PI+2*Math.PI*(i+.5)/count,z=spectrum('dtft',w);re+=(z.re*Math.cos(w*n)-z.im*Math.sin(w*n))/count;im+=(z.re*Math.sin(w*n)+z.im*Math.cos(w*n))/count;}assert.ok(Math.abs(re-(n>=0&&n<=2?1:0))<1e-10);assert.ok(Math.abs(im)<1e-10);}
});
test('FS and DTFS coefficients reconstruct their examples; FT has correct DC and zeros',async()=>{
 const {spectrum}=await import('../frontend/tech/signal-domains.js');
 for(const family of ['fs','dtfs'])for(const t of [0,1,2,3,4,5,6,7]){let value=0;for(let k=family==='fs'?-4:0;k<=(family==='fs'?4:7);k++){const z=spectrum(family,k),angle=k*t*(family==='fs'?1:2*Math.PI/8);value+=z.re*Math.cos(angle)-z.im*Math.sin(angle);}const a=t*(family==='fs'?1:2*Math.PI/8);assert.ok(Math.abs(value-Math.cos(a)-.5*Math.sin(2*a))<1e-10);}
 assert.equal(spectrum('ft',0).re,1);assert.ok(Math.abs(spectrum('ft',2*Math.PI).re)<1e-10);
});
