import {THREE} from './lab-viewer.js?v=6';

// Each arrow samples the actual field; one common length scale per scene.
export function fieldSamples(kind){
 const points=[],spatial=['radial','uniform'].includes(kind),levels=kind==='radial'?[-1.8,-.6,.6,1.8]:kind==='uniform'?[-1.6,0,1.6]:[0];
 const xy=kind==='radial'?levels:spatial?[-2,-1,0,1,2]:[-2.4,-1.6,-.8,0,.8,1.6,2.4];
 for(const x of xy)for(const y of xy)for(const z of levels){
  const value=kind==='uniform'?[0,0,2]:kind==='rotation'?[-y,x,0]:kind==='gradient'?[2*x,2*y,0]:kind==='heat'?[-2*x,-2*y,0]:[x,y,z];
  const magnitude=Math.hypot(...value);if(magnitude===0)continue;
  points.push({position:[x,y,z],value,magnitude});
 }
 return points;
}
export function drawVectorField(root,kind,{color=0x75d9df,heightSurface=false}={}){
 const samples=fieldSamples(kind),scale=kind==='uniform'?.3:kind==='gradient'||kind==='heat'?.14:.25;
 const material=new THREE.MeshStandardMaterial({color,roughness:.65,metalness:0});
 const shafts=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.018,1,6),material,samples.length);
 const tips=new THREE.InstancedMesh(new THREE.ConeGeometry(.075,1,7),material,samples.length);
 const group=new THREE.Group();group.name='sampled-vector-field';group.userData.sampleCount=samples.length;group.add(shafts,tips);root.add(group);
 const object=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),map=([x,y,z])=>new THREE.Vector3(x,z,-y);
 samples.forEach((s,i)=>{
  const length=s.magnitude*scale,head=Math.min(.2,length*.38),direction=map(s.value).normalize(),base=map(s.position);
  if(heightSurface)base.y=(s.position[0]**2+s.position[1]**2)*.35;
  object.quaternion.setFromUnitVectors(up,direction);
  object.position.copy(base).addScaledVector(direction,(length-head)/2);object.scale.set(1,length-head,1);object.updateMatrix();shafts.setMatrixAt(i,object.matrix);
  object.position.copy(base).addScaledVector(direction,length-head/2);object.scale.set(1,head,1);object.updateMatrix();tips.setMatrixAt(i,object.matrix);
 });
 shafts.instanceMatrix.needsUpdate=true;tips.instanceMatrix.needsUpdate=true;shafts.computeBoundingSphere();tips.computeBoundingSphere();
 return samples.length;
}
