const test=require('node:test'),assert=require('node:assert/strict');
test('sampled fields show position-dependent directions and magnitudes',async()=>{
 const {fieldSamples}=await import('../frontend/tech/integration-field.js');
 const rotation=fieldSamples('rotation');assert.equal(rotation.length,48);
 for(const {position:[x,y],value:[u,v],magnitude} of rotation){assert.ok(Math.abs(x*u+y*v)<1e-10);assert.ok(x*v-y*u>0);assert.ok(Math.abs(magnitude-Math.hypot(x,y))<1e-10);}
 const radial=fieldSamples('radial');assert.equal(radial.length,64);assert.ok(new Set(radial.map(s=>s.magnitude.toFixed(3))).size>1);
 for(const s of radial)assert.deepEqual(s.value,s.position);
 const gradient=fieldSamples('gradient'),heat=fieldSamples('heat');for(let i=0;i<gradient.length;i++)for(let k=0;k<3;k++)assert.equal(gradient[i].value[k]+heat[i].value[k],0);
 const uniform=fieldSamples('uniform');assert.equal(uniform.length,75);assert.ok(uniform.every(s=>s.magnitude===2&&s.value[2]===2));
});
test('arrows are batched into two instanced meshes with finite transforms',async()=>{
 const {drawVectorField}=await import('../frontend/tech/integration-field.js'),{THREE}=await import('../frontend/tech/lab-viewer.js');
 for(const kind of ['rotation','radial','uniform','gradient','heat']){const root=new THREE.Group(),count=drawVectorField(root,kind,{heightSurface:kind==='gradient'}),group=root.children[0];assert.equal(group.children.length,2);for(const mesh of group.children){assert.equal(mesh.count,count);assert.ok(Array.from(mesh.instanceMatrix.array).every(Number.isFinite));mesh.geometry.dispose();}group.children[0].material.dispose();}
});
