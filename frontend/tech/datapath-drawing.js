import {NODES,ROUTES} from './datapath-reference.js?v=2';
// Editable circuit geometry; the user's illustration is a layout reference only.
export function drawCircuit(element){
 const g=element('g',{'class':'circuit-base','aria-hidden':'true'});
 const add=(tag,a)=>element(tag,a,g);
 function text(x,y,lines,{size=17,anchor='start',color='#344454',bold=false}={}){
  const t=add('text',{x,y,'font-size':size,'text-anchor':anchor,fill:color,'font-weight':bold?650:400});
  String(lines).split('|').forEach((line,i)=>{const s=element('tspan',{x,dy:i?size*1.12:0},t);s.textContent=line;});return t;
 }
 const defs=element('defs',{},g),marker=element('marker',{id:'wire-arrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:5,markerHeight:5,orient:'auto'},defs);
 element('path',{d:'M0 0 L10 5 L0 10 Z',fill:'#70808c'},marker);
 for(const [id,pts] of Object.entries(ROUTES))add('path',{d:pts.map(([x,y],i)=>`${i?'L':'M'}${x} ${y}`).join(' '),fill:'none',stroke:id.startsWith('ctrl')||id==='aluDecode'?'#285fa9':'#70808c','stroke-width':id==='ctrlALUOp'?3:1.8,'marker-end':'url(#wire-arrow)'});
 for(const [id,x,y,w,h] of NODES){
  const a={fill:'#fff',stroke:['control','aluctrl','branch'].includes(id)?'#285fa9':'#53636f','stroke-width':1.8};
  if(['control','aluctrl','extend','shift','jumpShift'].includes(id))add('ellipse',{...a,cx:x+w/2,cy:y+h/2,rx:w/2,ry:h/2});
  else if(['regdst','alusrc','wb','nextpc','jumpmux'].includes(id))add('rect',{...a,x,y,width:w,height:h,rx:w/2});
  else if(['alu','plus4','target'].includes(id))add('path',{...a,d:`M${x} ${y} L${x+w} ${y+h*.25} L${x+w} ${y+h*.75} L${x} ${y+h} L${x} ${y+h*.62} L${x+16} ${y+h*.5} L${x} ${y+h*.38} Z`});
  else if(id==='branch')add('path',{...a,d:`M${x} ${y} L${x+w*.4} ${y} C${x+w*1.2} ${y} ${x+w*1.2} ${y+h} ${x+w*.4} ${y+h} L${x} ${y+h} Z`});
  else add('rect',{...a,x,y,width:w,height:h});
  if(['regdst','alusrc','wb','nextpc','jumpmux'].includes(id)){
   text(x+w/2,y+18,id==='jumpmux'?'1':'0',{anchor:'middle',size:15});text(x+w/2,y+h-9,id==='jumpmux'?'0':'1',{anchor:'middle',size:15});text(x+w/2,y+h/2-9,'M|u|x',{anchor:'middle',size:12});
  }
 }
 text(91,570,'PC',{anchor:'middle',bold:true,size:20});
 text(148,560,'Read|address');text(245,616,'Instruction|[31–0]',{anchor:'end'});text(196,691,'Instruction|memory',{anchor:'middle',bold:true});
 text(230,229,'Add',{anchor:'middle',bold:true});text(142,277,'4',{size:19});
 text(421,148,'Shift|left 2',{anchor:'middle',bold:true});text(693,309,'Shift|left 2',{anchor:'middle'});
 text(799,271,'Add',{anchor:'middle'});text(847,252,'ALU|result',{anchor:'end',size:16});
 text(467,421,'Control',{anchor:'middle',bold:true,color:'#285fa9'});
 text(484,548,'Read|register 1');text(484,601,'Read|register 2');text(484,656,'Write|register');text(484,710,'Write|data');
 text(619,574,'Read|data 1',{anchor:'end'});text(619,650,'Read|data 2',{anchor:'end'});text(618,733,'Registers',{anchor:'end',bold:true});
 text(820,646,'ALU|result',{anchor:'middle'});text(834,611,'Zero',{anchor:'middle',size:16,color:'#285fa9'});text(777,620,'ALU',{anchor:'middle',bold:true,size:16});
 text(887,652,'Address',{size:16});text(1002,636,'Read|data',{anchor:'end'});text(889,746,'Write|data');text(1002,735,'Data|memory',{anchor:'end',bold:true});
 text(564,808,'Sign-|extend',{anchor:'middle',bold:true});text(735,818,'ALU|control',{anchor:'middle',bold:true,color:'#285fa9'});
 for(const [label,y] of [['RegDst',314],['Jump',339],['Branch',362],['MemRead',384],['MemtoReg',407],['ALUOp',431],['MemWrite',453],['ALUSrc',477],['RegWrite',503]])text(516,y,label,{color:'#285fa9',size:17});
 for(const [label,x,y] of [['Instruction [25–0]',232,141],['Jump address [31–0]',464,140],['PC + 4 [31–28]',529,196],['Instruction [31–26]',276,402],['Instruction [25–21]',279,539],['Instruction [20–16]',279,593],['Instruction [15–11]',279,679],['Instruction [15–0]',279,801],['Instruction [5–0]',477,900]])text(x,y,label,{size:16});
 for(const [x,y,n] of [[370,188,'26'],[456,188,'28'],[492,800,'16'],[615,800,'32']])text(x,y,n,{size:16});
 for(const [x,y] of [[118,563],[259,629],[273,629],[273,551],[273,606],[273,687],[350,222],[690,210],[640,653],[856,648],[474,813]])add('circle',{cx:x,cy:y,r:4,fill:'#53636f'});
 return g;
}
