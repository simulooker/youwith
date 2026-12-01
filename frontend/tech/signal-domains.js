export const NOTATION={fs:['x(t)','X[k]'],ft:['x(t)','X(jω)'],dtfs:['x[n]','X[k]'],dtft:['x[n]','X[e^(jω)]']};
export const notationMarkup=s=>s.replaceAll('e^(jω)','e<sup>jω</sup>');
export function spectrum(id,w){
 if(id==='dtft')return {re:1+Math.cos(w)+Math.cos(2*w),im:-Math.sin(w)-Math.sin(2*w)};
 if(id==='ft')return {re:Math.abs(w)<1e-10?1:2*Math.sin(w/2)/w,im:0};
 const k=id==='dtfs'?((Math.round(w)%8)+8)%8:Math.round(w);
 return {re:Math.abs(k)===1||id==='dtfs'&&k===7?.5:0,im:k===2?-.25:k===-2||id==='dtfs'&&k===6?.25:0};
}
const ns='http://www.w3.org/2000/svg',pi=Math.PI;
function el(tag,a,parent){const n=document.createElementNS(ns,tag);Object.entries(a).forEach(([k,v])=>n.setAttribute(k,v));parent.append(n);return n;}
function txt(svg,x,y,s,anchor='start'){const n=el('text',{x,y,'text-anchor':anchor},svg);n.textContent=s;return n;}
export function mountDomains(host){
 host.innerHTML=`<div class="domain-heading"><strong id="domain-pair"></strong><span id="domain-summary"></span></div><div class="domain-plots"><section><h2 id="time-heading"></h2><svg id="time-plot" viewBox="0 0 600 240" role="img"></svg><p id="time-rule"></p></section><section><h2 id="frequency-heading"></h2><svg id="frequency-plot" viewBox="0 0 600 240" role="img"></svg><p id="frequency-rule"></p></section></div><div class="frequency-probe"><label for="frequency-position" id="frequency-label">주파수 위치 직접 움직이기</label><input id="frequency-position" type="range"><output id="frequency-value" for="frequency-position"></output><p id="probe-explanation"></p></div>`;
 const $=id=>host.querySelector('#'+id);let current='dtft',marker=null,dot=null,axisX=null,axisY=null;
 function plot(svg,points,discrete,range,max,title,bipolar=false){
  svg.replaceChildren();svg.setAttribute('aria-label',title);const x=a=>52+(a-range[0])/(range[1]-range[0])*520,baseline=bipolar?120:174,y=a=>baseline-a/max*(bipolar?78:123);
  el('path',{d:`M52 25V200 M52 ${baseline}H580`,class:'domain-axis'},svg);
  if(discrete){for(const [a,b] of points){el('path',{d:`M${x(a)} ${baseline}V${y(b)}`,class:'domain-stem'},svg);el('circle',{cx:x(a),cy:y(b),r:4,class:'domain-dot'},svg);}}
  else el('path',{d:points.map(([a,b],i)=>`${i?'L':'M'}${x(a)} ${y(b)}`).join(' '),class:'domain-curve'},svg);
  txt(svg,43,baseline+4,'0','end');txt(svg,43,y(max)+4,String(max),'end');return {x,y};
 }
 function probe(){
  const raw=Number($('frequency-position').value),discrete=['fs','dtfs'].includes(current),w=discrete?Math.round(raw):raw*pi,z=spectrum(current,w),mag=Math.hypot(z.re,z.im);
  marker.setAttribute('d',`M${axisX(w)} 28V195`);dot.setAttribute('cx',axisX(w));dot.setAttribute('cy',axisY(mag));
  const clean=n=>Math.abs(n)<.00005?'0':n.toFixed(3);
  $('frequency-value').textContent=`${discrete?'k = '+w:'ω = '+raw.toFixed(3)+'π'} · ${NOTATION[current][1]} = ${clean(z.re)} ${z.im<0?'−':'+'} j${clean(Math.abs(z.im))} · 크기 ${clean(mag)}`;
  $('probe-explanation').textContent=discrete?'k는 정수만 선택합니다. k=1.5라는 계수는 이 급수에 없습니다.':current==='dtft'?'n은 정수지만 ω는 실수입니다. 0.370π와 0.371π 모두 값을 가집니다. X[e^(j(ω+2π))] = X[e^(jω)]로 반복됩니다.':'ω는 실수입니다. 두 눈금 사이의 주파수에도 X(jω)가 정의됩니다.';
 }
 $('frequency-position').addEventListener('input',probe);
 function update(d,frequency){
  const changed=current!==d.id;current=d.id;const discreteTime=d.discrete,discreteFrequency=['fs','dtfs'].includes(d.id),pair=NOTATION[d.id];
  $('domain-pair').innerHTML=notationMarkup(`${d.title} : ${pair[0]} ↔ ${pair[1]}`);
  $('domain-summary').textContent='시간축의 연속·이산과 주파수축의 연속·이산은 별개입니다.';
  $('time-heading').textContent=`시간 영역 · ${pair[0]} · ${discreteTime?'이산':'연속'}`;
  $('frequency-heading').innerHTML=notationMarkup(`주파수 영역 · |${pair[1]}| · ${discreteFrequency?'이산 계수':'연속 주파수'}`);
  $('time-rule').textContent=discreteTime?'n=…−1, 0, 1, 2…에만 값이 있습니다. 점들을 선으로 잇지 않습니다.':'t는 실수입니다. t=0.3처럼 정수가 아닌 시간에도 값이 있습니다.';
  $('frequency-rule').textContent=discreteFrequency?(d.id==='dtfs'?'k는 정수 · X[k+8]=X[k] · 두 주기를 표시합니다.':'k는 정수 · ω=kω₀에 대응하는 계수입니다.'):d.id==='dtft'?'ω는 실수 · 2π마다 반복 · 두 주기를 표시합니다.':'ω는 실수 · 이 예제는 비주기 스펙트럼입니다.';
  const tr=[d.time[0],d.time.at(-1)],ta=plot($('time-plot'),d.time.map((t,i)=>[t,d.input[i]]),discreteTime,tr,1.5,pair[0]+' 시간 영역',true);
  const timeTicks=discreteTime?d.time.filter((_,i)=>d.time.length<=10||i%2===0):Array.from({length:5},(_,i)=>tr[0]+(tr[1]-tr[0])*i/4);for(const value of timeTicks)txt($('time-plot'),ta.x(value),218,discreteTime?String(value):value.toFixed(1),'middle');
  txt($('time-plot'),580,237,discreteTime?'n · 표본 번호':'t [s]','end');
  const range=d.id==='fs'?[-4,4]:d.id==='dtfs'?[-8,8]:d.id==='dtft'?[-2*pi,2*pi]:[-6*pi,6*pi];
  const points=discreteFrequency?Array.from({length:range[1]-range[0]+1},(_,i)=>range[0]+i):Array.from({length:641},(_,i)=>range[0]+(range[1]-range[0])*i/640);
  const fa=plot($('frequency-plot'),points.map(w=>{const z=spectrum(d.id,w);return [w,Math.hypot(z.re,z.im)];}),discreteFrequency,range,d.id==='dtft'?3:d.id==='ft'?1:.5,pair[1]+' 크기 스펙트럼');axisX=fa.x;axisY=fa.y;
  for(let i=0;i<=4;i++){const w=range[0]+(range[1]-range[0])*i/4;txt($('frequency-plot'),fa.x(w),218,discreteFrequency?String(w):(w/pi).toFixed(0)+'π','middle');}
  txt($('frequency-plot'),580,237,discreteFrequency?'k · 정수':d.id==='ft'?'ω [rad/s]':'ω [rad/sample]','end');
  marker=el('path',{class:'probe-line'},$('frequency-plot'));dot=el('circle',{r:5,class:'probe-dot'},$('frequency-plot'));
  const input=$('frequency-position');input.min=discreteFrequency?range[0]:range[0]/pi;input.max=discreteFrequency?range[1]:range[1]/pi;input.step=discreteFrequency?'1':'.001';if(changed||!input.dataset.initialized)input.value=discreteFrequency?'1':'.37';input.dataset.initialized='true';probe();
  host.dataset.focus=frequency?'frequency':'time';host.dataset.family=d.id;
 }
 return {update};
}
