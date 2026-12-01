const {test}=require('node:test');const assert=require('node:assert/strict');
test('only the explicit infinity endpoint is a transform; discrete periods stay integral',async()=>{
 const {periodState}=await import('../frontend/tech/signal-period.js');
 for(const group of ['continuous','discrete']){let last=0;for(let pos=0;pos<100;pos++){const s=periodState(group,pos);assert.ok(Number.isFinite(s.period)&&s.period>=last);assert.ok(s.spacing>0);assert.equal(s.id,group==='continuous'?'fs':'dtfs');if(s.discrete)assert.ok(Number.isInteger(s.period));last=s.period;}const s=periodState(group,100);assert.equal(s.period,Infinity);assert.equal(s.spacing,0);assert.equal(s.id,group==='continuous'?'ft':'dtft');}
});
test('periodic copies separate without changing pulse width, sample spacing or values',async()=>{
 const {periodState,pulseValue}=await import('../frontend/tech/signal-period.js');
 for(const pos of [0,20,60,99,100]){const c=periodState('continuous',pos),d=periodState('discrete',pos);assert.equal(pulseValue(c,0),1);assert.equal(pulseValue(c,.5),.5);assert.equal(pulseValue(c,.7),0);assert.equal(pulseValue(d,.5),undefined);for(const n of [0,1,2])assert.equal(pulseValue(d,n),1);assert.equal(pulseValue(d,3),0);if(!c.limit)assert.equal(pulseValue(c,c.period),1);if(!d.limit)assert.equal(pulseValue(d,d.period),1);}
});
test('finite-period coefficients agree with independently computed FS integral and DTFS sum',async()=>{
 const {periodState,pulseCoefficient,pulseTransform}=await import('../frontend/tech/signal-period.js');
 for(const group of ['continuous','discrete'])for(const pos of [0,20,60,99]){const s=periodState(group,pos);for(const k of [-3,-1,0,1,3]){let re=0,im=0;if(s.discrete){for(let n=0;n<=2;n++){re+=Math.cos(k*s.spacing*n)/s.period;im-=Math.sin(k*s.spacing*n)/s.period;}}else{const count=20000;for(let i=0;i<count;i++){const t=-.5+(i+.5)/count;re+=Math.cos(k*s.spacing*t)/count/s.period;im-=Math.sin(k*s.spacing*t)/count/s.period;}}const c=pulseCoefficient(s,k),z=pulseTransform(s,k*s.spacing);assert.ok(Math.abs(c.re-re)<1e-8);assert.ok(Math.abs(c.im-im)<1e-8);assert.ok(Math.abs(s.period*c.re-z.re)<1e-12);assert.ok(Math.abs(s.period*c.im-z.im)<1e-12);}}
});
test('DTFS reconstruction preserves samples and continuous DTFT remains 2π periodic',async()=>{
 const {periodState,pulseValue,pulseCoefficient,pulseTransform}=await import('../frontend/tech/signal-period.js');
 for(const pos of [0,40,80]){const s=periodState('discrete',pos);for(const n of [-1,0,1,2,3,s.period]){let value=0;for(let k=0;k<s.period;k++){const z=pulseCoefficient(s,k),a=k*s.spacing*n;value+=z.re*Math.cos(a)-z.im*Math.sin(a);}assert.ok(Math.abs(value-pulseValue(s,n))<1e-10);}}
 const s=periodState('discrete',100),a=pulseTransform(s,.371*Math.PI),b=pulseTransform(s,2.371*Math.PI);assert.ok(Math.abs(a.re-b.re)<1e-12&&Math.abs(a.im-b.im)<1e-12);
});
