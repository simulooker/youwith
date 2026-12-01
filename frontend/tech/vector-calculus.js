import {drawVectorField} from './integration-field.js?v=1';
import {THREE,solid} from './lab-viewer.js?v=6';
const source=slug=>'https://openstax.org/books/calculus-volume-3/pages/'+slug;
const step=(title,why,watch)=>({title,why,watch});
export const VECTOR_LESSONS=[
 {id:'line',title:'선적분 · 일',formula:'W = ∮C F · dr = ∫₀²π 1 dθ = 2π J',local:'dr = r′(θ)dθ · ds = |r′(θ)|dθ',result:'2π J',source:source('6-2-line-integrals'),steps:[
 step('경로와 힘','반지름 1 m 원 위에서 F = (−y, x, 0) N인 힘을 받습니다. 좌표의 수치는 m 단위입니다.','하늘색 화살표는 힘, 금색 원은 이동 경로입니다.'),
 step('작은 이동 dr','dr은 방향을 가진 미소 변위입니다. ds는 그 길이입니다. 원의 접선 방향으로 이동합니다.','금색 화살표가 경로를 따라 움직입니다.'),
 step('방향이 같은 성분만','dW = F · dr = |F| cosθ ds. 이동에 수직인 힘은 일을 하지 않습니다. 이 예제에서는 힘과 이동이 나란합니다.','한 바퀴 도는 동안 작은 일들이 누적됩니다.'),
 step('선 전체에서 더하기','힘 1 N × 경로 길이 2π m = 2π J. 반대로 돌면 일의 부호가 바뀝니다.','밝아진 경로 전체가 적분 구간입니다.') ]},
 {id:'gradient',title:'Gradient · 기울기',formula:'T = x² + y²,   ∇T = (2x, 2y, 0)',local:'dT ≈ ∇T · dr · 열유속 q = −k∇T (k > 0)',result:'(1, 0)에서 ∇T = (2, 0, 0)',source:source('4-6-directional-derivatives-and-the-gradient'),steps:[
 step('값의 지도','예제 T는 위치마다 값이 다른 스칼라장입니다. 높이는 T를 나타내며 물체의 실제 높이일 필요는 없습니다.','동심원은 같은 값을 갖는 등고선입니다.'),
 step('가장 빨리 증가하는 방향','∇T는 값이 가장 빨리 증가하는 방향, 크기는 그 방향의 단위 거리당 변화율입니다.','하늘색 화살표가 등고선에 수직입니다.'),
 step('작은 이동과 변화량','점에서 바깥쪽으로 조금 이동할수록 T가 커집니다. dT는 미소 변화이고 유한한 이동에는 근사입니다.','금색 점이 바깥으로 올라갑니다.'),
 step('열은 반대 방향으로','T가 온도이고 등방성 열전도율 k가 양수라면 열유속은 −k∇T입니다. 기울기는 항상 유체의 이동 방향을 뜻하지 않습니다.','분홍 화살표는 낮은 온도를 향합니다.') ]},
 {id:'divergence',title:'Divergence · 발산',formula:'F = (x, y, z),   ∇ · F = 1 + 1 + 1 = 3',local:'발산 = 작은 부피의 순유출 / 부피의 극한',result:'발산 3 s⁻¹ (속도장 예제)',source:source('6-5-divergence-and-curl'),steps:[
 step('주변의 흐름','속도장 F = (x,y,z)에서 바깥으로 갈수록 유속이 커집니다. 계수는 1 s⁻¹입니다.','화살표는 각 위치의 속도입니다.'),
 step('작은 부피 추적','작은 유체 덩어리의 주변 입자들이 서로 멀어집니다. 발산은 국소적인 부피 팽창률입니다.','금색 입자로 만든 작은 상자가 커집니다.'),
 step('나감에서 들어옴을 빼기','작은 닫힌 면을 통해 나가는 양에서 들어오는 양을 빼고 부피로 나눕니다.','세 방향에서 모두 팽창합니다.'),
 step('양수·음수·0','이 예제는 양수 3입니다. F = −(x,y,z)는 −3, 균일한 평행 흐름은 0입니다. 0이어도 유체는 움직일 수 있습니다.','위치가 아니라 주변 속도의 차이를 읽으세요.') ]},
 {id:'curl',title:'Curl · 회전',formula:'F = (−y, x, 0),   ∇ × F = (0, 0, 2)',local:'국소 회전축: 오른손 법칙 · 각속도 = curl F / 2',result:'각속도 1 rad/s · curl 크기 2 s⁻¹',source:source('6-5-divergence-and-curl'),steps:[
 step('속도장 살펴보기','F = (−y,x,0)는 강체처럼 회전하는 속도장입니다. 계수는 1 s⁻¹입니다.','하늘색은 속도, 작은 금색 바람개비는 국소 회전입니다.'),
 step('작은 바람개비 놓기','curl은 작은 바람개비가 그 자리에서 도는 경향입니다. 입자의 경로가 휘어진다는 사실만으로 판단하지 않습니다.','바람개비의 중심을 고정해 회전만 관찰합니다.'),
 step('회전축과 크기','오른손 손가락이 도는 방향으로 감기면 엄지가 curl 방향입니다. 이 속도장의 curl은 각속도의 두 배입니다.','금색 축이 +z 방향을 가리킵니다.'),
 step('발산과 구분하기','이 장의 발산은 0이지만 curl은 2입니다. 회전과 팽창은 서로 다른 성질입니다. 균일한 평행 흐름은 curl도 0입니다.','바람개비는 회전하지만 크기는 커지지 않습니다.') ]},
 {id:'stokes',title:'스토크스 · 선 ↔ 면',formula:'∮∂S F · dr = ∬S (∇ × F) · n̂ dS = 2π',local:'단위원판 · F = (−y,x,0) · n̂ = +z',result:'경계 순환 2π = 면의 curl 합 2π',source:source('6-7-stokes-theorem'),steps:[
 step('면과 테두리','단위원판을 작은 면으로 나눕니다. 경계는 +z에서 볼 때 반시계 방향입니다.','평면의 작은 셀과 바깥 원을 비교합니다.'),
 step('작은 셀의 순환','각 셀에서 curl의 법선 성분 × 면적을 더합니다. 이 장에서는 2 × 작은 면적입니다.','각 작은 순환 화살표가 동시에 회전합니다.'),
 step('내부 경계는 상쇄','이웃 셀의 공유 변은 반대 방향으로 돌기 때문에 선적분이 상쇄됩니다.','내부 순환은 작아지고 바깥 경계가 남습니다.'),
 step('면의 합 = 경계의 합','충분히 매끄러운 장과 방향이 맞는 조각별 매끄러운 면에서 성립합니다. 이 예제는 2 × π = 2π입니다.','면적분과 선적분이 같은 결과를 줍니다.') ]},
 {id:'gauss',title:'발산정리 · 면 ↔ 공간',formula:'∯∂V F · n̂ dS = ∭V ∇ · F dV = 3',local:'V = [−½,½]³ · F = (x,y,z) · 바깥 법선',result:'경계 순유출 3 = 부피 1 × 발산 3',source:source('6-8-the-divergence-theorem'),steps:[
 step('닫힌 공간 나누기','단위 정육면체를 작은 부피로 나눕니다. 바깥 표면은 공간을 완전히 감싸는 닫힌 면입니다.','작은 상자들이 하나의 공간을 채웁니다.'),
 step('조각마다 순유출','각 조각의 발산 3에 작은 부피 dV를 곱합니다. 내부에서 나간 흐름은 옆 조각으로 들어옵니다.','안쪽 경계에서 반대 법선 두 개를 보세요.'),
 step('내부 면의 유량 상쇄','공유 면의 법선은 반대이므로 같은 흐름이 한쪽에는 유출, 다른 쪽에는 유입입니다.','내부 상자는 작아지고 바깥 면과 화살표가 남습니다.'),
 step('바깥 면만 계산해도 같다','매끄러운 장과 조각별 매끄러운 닫힌 경계에서 성립합니다. 여섯 면 각각의 바깥 유량은 ½입니다.','6개 면의 합 3 = 공간 전체 발산의 합 3입니다.') ]}
].map(d=>({...d,vectorLesson:true}));

// Coordinates map (x,y,z) to screen world (x,z,-y), a right-handed frame.
export function mountVectorLesson(v,root,id,step,label){
 const cyan=0x75d9df,gold=0xf0cb80,rose=0xf0a7bc,map=(x,y,z=0)=>new THREE.Vector3(x,z,-y),moving=[],cells=[];
 function arrow(pos,dir,color=cyan,length=.65){const a=new THREE.ArrowHelper(dir.clone().normalize(),pos,length,color,.16,.08);root.add(a);return a;}
 function line(points,color=cyan){const o=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color}));root.add(o);return o;}
 function circle(r,c=[0,0],color=cyan){return line(Array.from({length:97},(_,i)=>map(c[0]+r*Math.cos(i*Math.PI/48),c[1]+r*Math.sin(i*Math.PI/48))),color);}
 function box(size,pos,color,wire=false){if(!wire)return solid(root,new THREE.BoxGeometry(...size),color,pos);const geometry=new THREE.BoxGeometry(...size),edges=new THREE.EdgesGeometry(geometry);geometry.dispose();const box=new THREE.LineSegments(edges,new THREE.LineBasicMaterial({color,transparent:true,opacity:.65}));box.position.set(...pos);root.add(box);return box;}
 label('x',[3.7,0,0]);label('y',[0,0,-3.7]);label('z',[0,3.7,0]);
 for(const dir of [map(1,0),map(0,1),map(0,0,1)])arrow(new THREE.Vector3(),dir,0x8da5ba,3.4);
 let tick=()=>{};
 if(['line','curl','stokes'].includes(id)){
  v.canvas.dataset.fieldCount=String(drawVectorField(root,'rotation'));
  if(id==='stokes'){const disk=solid(root,new THREE.CircleGeometry(2.5,64),0x234e59,[0,-.025,0],{side:THREE.DoubleSide,transparent:true,opacity:.65});disk.rotation.x=-Math.PI/2;}
  if(id==='line'||id==='stokes'){
   const ring=circle(2.5,[0,0],gold);ring.geometry.setDrawRange(0,97);
   const ball=solid(root,new THREE.SphereGeometry(.12,12,8),gold,[2.5,0,0]);const tangent=arrow(map(2.5,0),map(0,1),gold,.8);
   tick=t=>{const a=t*Math.PI*2;ball.position.copy(map(2.5*Math.cos(a),2.5*Math.sin(a)));tangent.position.copy(ball.position);tangent.setDirection(map(-Math.sin(a),Math.cos(a)));ring.geometry.setDrawRange(0,step>=2?Math.max(2,Math.ceil(t*97)):97);};
   label('C : r(θ) = (cosθ, sinθ, 0)',[-2.8,-.7,2]);
  }
  if(id==='curl'||id==='stokes'){
   const centers=id==='curl'?[[0,0]]:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,0],[0,1],[1,-1],[1,0],[1,1]];
   for(const [x,y] of centers){const g=new THREE.Group();g.position.copy(map(x,y));root.add(g);for(let j=0;j<2;j++){const b=solid(g,new THREE.BoxGeometry(id==='curl'?1.5:.55,.08,.09),gold,[0,.1,0]);b.rotation.y=j*Math.PI/2;}cells.push(g);}
   arrow(map(0,0),map(0,0,1),gold,2.5);label('curl F → +z',[0,3,0]);const old=tick;tick=t=>{old(t);for(const g of cells){g.rotation.y=t*4;g.scale.setScalar(id==='stokes'&&step>=2?Math.max(.01,1-t):1);}};
  }
 }else if(id==='gradient'){
  for(const r of [.6,1.2,1.8,2.4]){const c=circle(r);c.position.y=r*r*.35;}
  v.canvas.dataset.fieldCount=String(drawVectorField(root,step===3?'heat':'gradient',{heightSurface:true,color:step===3?rose:cyan}));
  const b=solid(root,new THREE.SphereGeometry(.14,12,8),gold,[1,.35,0]);

  tick=t=>{const x=1+t;b.position.copy(map(x,0,x*x*.35));};label('등고선 · 같은 T',[-3,.1,1]);
 }else{
  v.canvas.dataset.fieldCount=String(drawVectorField(root,'radial'));
  if(id!=='gauss')for(let x of [-1,1])for(let y of [-1,1])for(let z of [-1,1]){const p=map(x,y,z);const b=solid(root,new THREE.SphereGeometry(.1,10,8),gold,p.toArray());moving.push({b,p});}
  if(id==='gauss'){
   box([4,4,4],[0,0,0],gold,true);
   for(const xyz of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const dir=map(...xyz),pos=dir.clone().multiplyScalar(2);arrow(pos,dir,gold,1);const b=solid(root,new THREE.SphereGeometry(.1,10,8),cyan,pos.toArray());moving.push({b,p:pos});}
   for(let x of [-1,1])for(let y of [-1,1])for(let z of [-1,1])cells.push(box([1.9,1.9,1.9],[x,y,z],cyan,true));
   if(step===1){arrow(new THREE.Vector3(0,.2,0),map(1,0),gold,1.2);arrow(new THREE.Vector3(0,-.2,0),map(-1,0),rose,1.2);}

   tick=t=>{cells.forEach(c=>c.scale.setScalar(step>=2?Math.max(.01,1-t):1));moving.forEach(({b,p})=>b.position.copy(p).multiplyScalar(1+t));};
  }else{const wire=box([2,2,2],[0,0,0],gold,true);tick=t=>{const scale=Math.exp(t*.55);wire.scale.setScalar(scale);moving.forEach(({b,p})=>b.position.copy(p).multiplyScalar(scale));};label('작은 유체 부피의 팽창',[-3,-2.5,0]);}
 }
 return {frame:t=>tick(step===0?0:t)};
}

export const SYMBOLS={
 dt:['dt · 작은 시간','시간축의 짧은 구간입니다. v dt의 단위는 (m/s)×s = m입니다.','displacement','길이'],
 dx:['dx · 작은 좌표 변화','x축 방향 좌표 변화입니다. 곡선의 실제 길이 ds와 일반적으로 다릅니다.','line','길이'],
 dr:['dr · 미소 변위 벡터','dr = (dx,dy,dz) = r′(t)dt. 금색 접선 화살표처럼 크기와 방향이 있습니다. F·dr은 작은 일입니다.','line','방향'],
 ds:['ds · 미소 호 길이','ds = |dr| = |r′(t)|dt (증가하는 매개변수). 방향 없는 길이입니다. ∫C λ ds는 가는 선의 질량입니다.','line','길이'],
 dA:['dA · 평면의 작은 면적','직교좌표 dA = dx dy. 극좌표에서는 r dr dθ입니다. 높이 f × dA는 작은 부피입니다.','volume','면'],
 dS:['dS · 곡면의 작은 넓이','곡면 위 패치의 실제 넓이입니다. z=g(x,y)이면 dS=√(1+gₓ²+gᵧ²)dA. 기울면 바닥의 dA보다 커집니다.','flux','면'],
 vectorS:['d𝐒 · 방향 있는 면적','d𝐒 = n̂ dS. 화살표는 면의 법선, 크기는 면적입니다. F·d𝐒는 수직 성분만 통과량에 기여합니다.','flux','법선'],
 dV:['dV · 공간의 작은 부피','직교좌표 dV=dx dy dz. 밀도 ρ×dV는 작은 질량입니다. 원통좌표는 r dr dθ dz, 구면좌표는 r²sinθ dr dθ dφ (θ는 극각)입니다.','mass','부피'],
 normal:['n̂ · 단위 법선','면에 수직인 길이 1의 벡터입니다. 닫힌 면에서는 바깥 방향을 씁니다. 뒤집으면 벡터 면적분 부호가 바뀝니다.','flux','법선'],
 dot:['· 내적','F·n̂=|F|cosθ는 법선 방향 성분입니다. 0°는 최대, 90°는 0, 180°는 음수입니다.','flux','법선'],
 nabla:['∇ · 나블라','(∂/∂x,∂/∂y,∂/∂z)라는 미분 연산자입니다. ∇T는 기울기, ∇·F는 발산, ∇×F는 회전입니다.','gradient','방향'],
 boundary:['∂S · 경계, ∮ · 닫힌 경로','∂S는 면 S의 테두리입니다. ∮는 닫힌 선을 한 바퀴 적분합니다. ∯는 닫힌 면 전체의 적분입니다. ∂f/∂x에서 ∂는 편미분 기호입니다.','stokes','길이']
};
export function mountElement(root,key){
 const g=new THREE.Group();root.add(g);g.position.set(0,1,0);const gold=0xf0cb80;
 if(['dA','dS','vectorS','normal','dot'].includes(key)){
  solid(g,new THREE.BoxGeometry(1.4,.05,1.1),gold,[0,0,0]);
  if(key!=='dA'){g.rotation.z=Math.PI/5;const projection=solid(root,new THREE.BoxGeometry(1.4*Math.cos(Math.PI/5),.025,1.1),0x75d9df,[0,.3,0],{wireframe:true});}
  if(['vectorS','normal','dot'].includes(key))g.add(new THREE.ArrowHelper(new THREE.Vector3(0,1,0),new THREE.Vector3(),1.4,gold,.2,.1));
 }else if(key==='dV')solid(g,new THREE.BoxGeometry(.9,.9,.9),gold,[0,0,0],{opacity:.85,transparent:true});
 else if(key==='dr'){g.position.set(2.5,0,0);g.add(new THREE.ArrowHelper(new THREE.Vector3(0,0,-1),new THREE.Vector3(),1.2,gold,.2,.1));}
 else if(key==='ds'){g.position.set(0,.08,0);const points=Array.from({length:21},(_,i)=>new THREE.Vector3(2.5*Math.cos(i*.025),0,-2.5*Math.sin(i*.025)));g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:gold})));}
 else g.add(new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(-.6,0,0),1.2,gold,.2,.1));
 return g;
}
