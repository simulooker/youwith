import {signalFormula} from './signal-formulas.js?v=3';
import {NOTATION,notationMarkup,spectrum} from './signal-domains.js?v=2';

// Keep the pulse fixed; increase only the distance between periodic copies.
export function periodState(group,position){
 const discrete=group==='discrete',limit=Number(position)>=100;
 const period=limit?Infinity:discrete?Math.round(4*2**(Number(position)/20)):2*2**(Number(position)/20);
 return {group,discrete,limit,period,spacing:limit?0:2*Math.PI/period,id:discrete?(limit?'dtft':'dtfs'):(limit?'ft':'fs')};
}
export function pulseValue(state,t){
 if(state.discrete){if(!Number.isInteger(t))return undefined;const n=state.limit?t:((t%state.period)+state.period)%state.period;return n>=0&&n<=2?1:0;}
 const local=state.limit?t:t-Math.round(t/state.period)*state.period;
 return Math.abs(local)<.5?1:Math.abs(Math.abs(local)-.5)<1e-10?.5:0;
}
export function pulseTransform(state,w){return spectrum(state.discrete?'dtft':'ft',w);}
export function pulseCoefficient(state,k){
 if(state.limit||!Number.isInteger(k))throw new RangeError('A finite period and integer k are required');
 const z=pulseTransform(state,k*state.spacing);return {re:z.re/state.period,im:z.im/state.period};
}
const ns='http://www.w3.org/2000/svg';
function node(parent,tag,attributes={},content){const n=document.createElementNS(ns,tag);for(const [key,value]of Object.entries(attributes))n.setAttribute(key,value);if(content!==undefined)n.textContent=content;parent.append(n);return n;}
const mag=z=>Math.hypot(z.re,z.im),fmt=n=>Math.abs(n)<.00005?'0':Number(n.toFixed(3)).toString();

export function mountPeriodLab(host){
 host.innerHTML=`<div class="period-groups" role="group" aria-label="시간 신호 종류"><button type="button" data-period-group="continuous">연속 시간 <strong>FS ↔ FT</strong></button><button type="button" data-period-group="discrete">이산 시간 <strong>DTFS ↔ DTFT</strong></button></div><div class="period-control"><div><label for="period-position">반복 간격 늘리기</label><output id="period-value" for="period-position"></output></div><input id="period-position" type="range" min="0" max="100" step="1" value="0" aria-describedby="period-help"><div class="period-endpoints"><span>짧은 주기</span><span>긴 주기</span><span>∞ · 비주기</span></div><p id="period-help">파형 하나의 폭과 높이는 그대로 두고, 반복되는 파형 사이를 벌립니다.</p></div><div class="domain-heading"><strong id="domain-pair"></strong><span id="domain-summary"></span></div><div class="domain-plots"><section><h2 id="time-heading"></h2><svg id="time-plot" viewBox="0 0 600 260" role="img"></svg></section><section><h2 id="frequency-heading"></h2><svg id="frequency-plot" viewBox="0 0 600 260" role="img"></svg></section></div><div class="period-plot-notes"><p id="time-rule"></p><p id="frequency-rule"></p></div><label class="period-scale"><input id="period-scaled" type="checkbox" checked><span>급수 계수에 주기를 곱해 변환 그래프와 크기 맞추기</span></label><p id="period-normalization"></p><details class="period-probe"><summary>주파수 한 곳 살펴보기</summary><div class="frequency-probe"><label for="frequency-position">주파수 위치</label><input id="frequency-position" type="range"><output id="frequency-value" for="frequency-position"></output><p id="probe-explanation"></p></div></details>`;
 const $=id=>document.getElementById(id);let group='discrete',state=periodState(group,0),scheduled=0,scaled=true,axes,marker,dot;
 function axesFor(svg,range,max,title){
  svg.replaceChildren();svg.setAttribute('aria-label',title);
  const x=t=>52+(t-range[0])/(range[1]-range[0])*520,y=value=>180-value/max*125;
  node(svg,'path',{d:'M52 26V190 M52 180H580',class:'domain-axis'});
  node(svg,'text',{x:43,y:184,'text-anchor':'end'},'0');node(svg,'text',{x:43,y:59,'text-anchor':'end'},fmt(max));
  return {x,y,svg};
 }
 function ticks(a,values,unit,labels=values.map(String)){
  values.forEach((value,i)=>node(a.svg,'text',{x:a.x(value),y:218,'text-anchor':'middle'},labels[i]));node(a.svg,'text',{x:580,y:250,'text-anchor':'end'},unit);
 }
 function curve(a,points,className='domain-curve'){node(a.svg,'path',{d:points.map(([x,y],i)=>`${i?'L':'M'}${a.x(x)} ${a.y(y)}`).join(' '),class:className});}
 function stem(a,x,y){node(a.svg,'path',{d:`M${a.x(x)} 180V${a.y(y)}`,class:'domain-stem'});node(a.svg,'circle',{cx:a.x(x),cy:a.y(y),r:3,class:'domain-dot'});}
 function probe(){
  const input=$('frequency-position'),k=Number(input.value),w=state.limit?k*Math.PI:k*state.spacing,z=state.limit?pulseTransform(state,w):pulseCoefficient(state,k),shown=mag(z)*(scaled&&!state.limit?state.period:1);
  marker.setAttribute('d',`M${axes.x(w)} 30V190`);dot.setAttribute('cx',axes.x(w));dot.setAttribute('cy',axes.y(shown));
  $('frequency-value').innerHTML=notationMarkup(`${state.limit?'ω = '+fmt(k)+'π':'k = '+k+' · ω = '+fmt(w/Math.PI)+'π'}<br>${NOTATION[state.id][1]} = ${fmt(z.re)} ${z.im<0?'−':'+'} j${fmt(Math.abs(z.im))}`);
  $('probe-explanation').textContent=state.limit?'이제 ω를 실수로 선택합니다. 눈금 사이의 0.370π와 0.371π에서도 값이 있습니다.':'유한 주기에서는 k가 정수인 계수만 있습니다. 표시값은 주기를 곱하기 전의 원래 X[k]입니다.';
 }
 function render(){
  const previous=state;state=periodState(group,$('period-position').value);host.dataset.family=state.id;host.dataset.period=String(state.period);
  const symbol=state.discrete?'N':'T₀',periodText=state.limit?'∞':state.discrete?String(state.period):fmt(state.period),names=NOTATION[state.id];
  $('period-value').textContent=`${symbol} = ${periodText}${state.discrete?'':' s'} · ${state.id.toUpperCase()}`;
  $('period-position').setAttribute('aria-valuetext',`${symbol} ${periodText}, ${state.id.toUpperCase()}`);
  host.querySelectorAll('[data-period-group]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.periodGroup===group)));
  $('domain-pair').innerHTML=notationMarkup(`${state.id.toUpperCase()} : ${names[0]} ↔ ${names[1]}`);
  $('domain-summary').textContent=state.limit?'∞는 극한을 보여주는 위치입니다. 반복이 사라진 한 파형의 연속 스펙트럼을 표시합니다.':`주파수 간격 Δω = 2π/${symbol} = ${fmt(state.spacing/Math.PI)}π${state.discrete?' rad/sample':' rad/s'} · 아직 이산 계수입니다.`;
  $('time-heading').textContent=`시간 영역 · ${names[0]} · ${state.discrete?'점':'연속 파형'}`;
  $('frequency-heading').innerHTML=notationMarkup(`주파수 영역 · |${state.limit?names[1]:(scaled?symbol+' ':'')+'X[k]'}|`);
  $('time-rule').textContent=state.discrete?'N을 늘려도 n은 정수입니다. 시간 그래프는 끝까지 점으로 남습니다.':'펄스 폭 1초·높이 1은 일정합니다. T₀만 늘려 양옆의 반복 파형을 멀리 보냅니다.';
  $('frequency-rule').textContent=state.discrete?'주파수축은 두 주기를 표시합니다. DTFT가 되어도 2π 반복은 유지됩니다.':state.limit?'주파수 ω의 모든 실수 위치에 값이 정의됩니다.':'ω = kΔω에 계수를 놓았습니다. 주기가 커질수록 선 사이가 좁아집니다.';
  const tr=state.discrete?[-12,14]:[-12,12],ta=axesFor($('time-plot'),tr,1,names[0]+' 시간 신호');
  if(state.discrete){for(let n=tr[0];n<=tr[1];n++)stem(ta,n,pulseValue(state,n));ticks(ta,[-12,-6,0,6,12],'n · 정수');}
  else{
   const points=[[tr[0],pulseValue(state,tr[0])]],count=state.limit?0:Math.ceil(13/state.period);
   for(let m=-count;m<=count;m++){const center=state.limit?0:m*state.period;for(const [t,before,after]of [[center-.5,0,1],[center+.5,1,0]])if(t>tr[0]&&t<tr[1])points.push([t,before],[t,after]);}
   points.push([tr[1],pulseValue(state,tr[1])]);curve(ta,points);ticks(ta,[-12,-6,0,6,12],'t [s]');
  }
  const span=state.discrete?2:4,range=[-span*Math.PI,span*Math.PI];
  const basePeak=state.discrete?3:1;
  const frequencyMax=state.limit||scaled?basePeak:basePeak/periodState(group,0).period;
  axes=axesFor($('frequency-plot'),range,frequencyMax,`${state.id.toUpperCase()} ${state.limit?'연속 스펙트럼':scaled?'주기로 보정한 급수 계수':'원래 급수 계수'}`);
  const samples=Array.from({length:601},(_,i)=>{const w=range[0]+(range[1]-range[0])*i/600;return [w,mag(pulseTransform(state,w))];});
  if(state.limit)curve(axes,samples);
  else{if(scaled)curve(axes,samples,'period-envelope');const bound=Math.floor(span*Math.PI/state.spacing+1e-8);for(let k=-bound;k<=bound;k++)stem(axes,k*state.spacing,mag(pulseCoefficient(state,k))*(scaled?state.period:1));}
  ticks(axes,[-span,-span/2,0,span/2,span].map(n=>n*Math.PI),state.discrete?'ω [rad/sample]':'ω [rad/s]',[-span,-span/2,0,span/2,span].map(n=>n===0?'0':n+'π'));
  $('period-scaled').disabled=state.limit;
  $('period-normalization').textContent=state.limit?'연속 곡선은 변환의 크기입니다. 원래 신호를 복원할 때는 크기와 위상 모두를 사용합니다.':scaled?`실선·점: |${symbol}X[k]| · 점선: 한 파형의 변환 크기. 원래 계수는 1/${symbol} 비율로 작아지므로, 주기를 곱해 같은 높이로 비교합니다.`:`세로축 눈금을 고정해 원래 |X[k]|의 변화를 보여줍니다. 현재 최대 크기는 ${fmt(basePeak/state.period)}입니다.`;
  const input=$('frequency-position'),bound=state.limit?span:Math.floor(span*Math.PI/state.spacing+1e-8);input.min=-bound;input.max=bound;input.step=state.limit?'.001':'1';
  if(previous.limit!==state.limit||previous.group!==group)input.value=state.limit?'.37':'1';
  else input.value=String(Math.max(-bound,Math.min(bound,Number(input.value)||0)));
  marker=node(axes.svg,'path',{class:'probe-line'});dot=node(axes.svg,'circle',{r:5,class:'probe-dot'});probe();
  $('period-guide').innerHTML=`<h3>${state.discrete?'DTFS → DTFT':'FS → FT'}</h3><dl><dt>바꾸는 것</dt><dd>반복 간격 ${symbol}${state.discrete?' (정수)':''}</dd><dt>고정하는 것</dt><dd>${state.discrete?'높이 1인 세 표본 x[0], x[1], x[2]와 표본 간격':'펄스 하나의 폭 1초와 높이 1'}</dd><dt>현재 주파수 간격</dt><dd>${state.limit?'Δω → 0 · 연속 주파수':`Δω = 2π/${symbol} = ${fmt(state.spacing/Math.PI)}π`}</dd><dt>시간축</dt><dd>${state.discrete?'처음부터 끝까지 이산 시간 n':'처음부터 끝까지 연속 시간 t'}</dd></dl><h4>계수와 변환의 연결</h4><p class="period-relation">${state.discrete?'N X[k] = X[e<sup>jkΔω</sup>]':'T₀ X[k] = X(jkΔω)'}</p><p>오른쪽 X는 <strong>반복 전의 한 파형</strong>을 변환한 것입니다. 유한 주기의 계수는 그 곡선에서 Δω 간격으로 값을 가져와 ${symbol}으로 나눈 값입니다.</p><p>${state.limit?'반복 간격을 무한대로 보내면, 주파수의 합이 적분으로 이어집니다.':'아무리 큰 유한 주기라도 급수입니다. 맨 오른쪽 ∞에서 변환의 극한을 따로 보여줍니다.'}${state.discrete?' 시간의 점 사이가 채워지는 과정은 아닙니다.':''}</p><h4>${state.id.toUpperCase()} · 주파수 표현 구하기</h4><div class="signal-formula">${signalFormula(state.id,false)}</div><h4>${state.id.toUpperCase()} · 시간 신호 복원하기</h4><div class="signal-formula">${signalFormula(state.id,true)}</div><p class="reference"><a href="${state.discrete?'https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/cf3874410d609d71d6036e7572525222_MITRES_6_007S11_lec10.pdf':'https://sigproc.mit.edu/_static/fall25/lectures/Continuous-Time_Fourier_Transform-handout.pdf'}" target="_blank" rel="noopener noreferrer">MIT 강의 · 급수에서 변환으로</a></p>`;
 }
 function schedule(){if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;render();});}
 $('period-position').addEventListener('input',schedule);
 $('period-scaled').addEventListener('change',()=>{scaled=$('period-scaled').checked;render();});
 $('frequency-position').addEventListener('input',probe);
 host.querySelectorAll('[data-period-group]').forEach(b=>b.addEventListener('click',()=>{group=b.dataset.periodGroup;render();}));
 render();
}
