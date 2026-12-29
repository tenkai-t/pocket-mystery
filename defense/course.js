'use strict'
// Practice-only map editor. The saved draft is separate from the active run.
let plan,editingSites=false,undoStack=[],stroke,planMessage=''
const copyPlan=p=>({w:p.w,cells:p.cells.slice(),blocked:p.blocked.slice()})
function openEditor(){
 clearGesture();close()
 b=null;view='editor';screenEl.hidden=true;screenEl.innerHTML=''
 canvas.setAttribute('aria-label','道づくり。上の列から下の列までマスをつないでください')
 plan=save.plan?copyPlan(save.plan):{w:0,cells:[],blocked:[]}
 editingSites=false;undoStack=[];stroke=null;planMessage=''
 editHud();paintEditor(now)
}
function savePlan(){
 stroke=null
 save.plan=copyPlan(plan)
 persist()
}
function rememberPlan(){
 undoStack.push(copyPlan(plan))
 if(undoStack.length>80)undoStack.shift()
}
function editAction(action){
 clearGesture()
 switch(action){
 case 'back':savePlan();worldSelect('free');return
 case 'prev':case 'next':
  plan.w=(plan.w+(action==='prev'?11:1))%12;break
 case 'path':case 'sites':editingSites=action==='sites';break
 case 'undo':if(undoStack.length)plan=undoStack.pop();break
 case 'clear':rememberPlan();plan.cells=[];plan.blocked=[];editingSites=false;break
 case 'play':case 'replace':
  if(!validRoute(plan.cells,plan.blocked))return
  if(save.run&&action==='play'){
   sheet(title('中断中の防衛があります')+'<p>演習を始めると中断中の戦闘が終了します。作った道は保存されています。</p>'+
    btn('resume','中断中の防衛を再開','full')+btn('edit:replace','この道で演習を始める','full hot')+btn('close','編集に戻る','full'))
   return
  }
  savePlan();openBattle(beginRun(plan.w*10,'free',save,plan));return
 }
 planMessage='';savePlan();editHud()
}
function editCell(n,first){
 const {cells,blocked}=plan
 if(first)stroke={saved:false,block:!blocked.includes(n),seen:new Set()}
 if(!stroke)return
 function change(){
  if(!stroke.saved){rememberPlan();stroke.saved=true}
 }
 function hint(msg){planMessage=msg;editHud()}
 if(editingSites){
  if(stroke.seen.has(n))return
  stroke.seen.add(n)
  if(cells.includes(n))return hint('道の上に仲間は置けません')
  let k=blocked.indexOf(n)
  if(stroke.block&&k<0){
   if(cells.length+blocked.length>=CELLS-1)return hint('配置マスを1つ以上残してください')
   change();blocked.push(n)
  }else if(!stroke.block&&k>=0){change();blocked.splice(k,1)}
  return hint('')
 }
 if(!cells.length&&row(n)!==0)return hint('いちばん上の列から始めてください')
 let index=cells.indexOf(n)
 if(index>=0){
  if(index===cells.length-1)return
  if(!first&&index!==cells.length-2)return hint('同じマスは通れません')
  change();cells.length=index+1;return hint('')
 }
 let a=cells.at(-1),line=[]
 if(a===undefined)line.push(n)
 else{
  if(first&&col(a)!==col(n)&&row(a)!==row(n))return hint('道の先から縦か横につないでください')
  // Interpolate missed pointer samples using only four-way steps.
  while(a!==n){
   const dx=col(n)-col(a),dy=row(n)-row(a)
   a+=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*COLS
   if(cells.includes(a))return hint('すでに道があるマスは通れません')
   line.push(a)
  }
 }
 const rest=blocked.filter(k=>!line.includes(k))
 if(cells.length+line.length+rest.length>=CELLS)return hint('配置マスを1つ以上残してください')
 change();plan.blocked=rest;cells.push(...line);hint('')
}
function editHud(){
 const {cells,w,blocked}=plan,ready=validRoute(cells,blocked)
 const msg=planMessage||(editingSites?'配置を禁止するマスをなぞります。もう一度なぞると戻ります。':
  !cells.length?'いちばん上の列で入口を選び、下の列まで道をなぞろう。':
  ready?'お城に到着！ 配置マスを調整して演習を始められます。':
  '縦か横に道をつなごう。道の途中をタップするとそこまで戻れます。')
 patch('head','<div class="line courseTop">'+btn('edit:back','‹ 戻る')+
  '<div class="center"><small>道づくり　'+(w+1)+' / 12</small><div class="title">'+worldNames[w]+'</div></div>'+
  '<div class="row">'+btn('edit:prev','‹')+btn('edit:next','›')+'</div></div>')
 patch('dock','<div class="courseTools"><div class="line"><b>道　'+cells.length+' マス</b><span>配置　'+(CELLS-cells.length-blocked.length)+' マス</span></div>'+
  '<div class="tabs">'+btn('edit:path','道を引く',editingSites?'':'chosen')+btn('edit:sites','配置マス',editingSites?'chosen':'')+'</div>'+
  '<div class="courseHint" role="status">'+msg+'</div>'+
  '<div class="row">'+btn('edit:undo','元に戻す','',!undoStack.length)+btn('edit:clear','全消し','',!cells.length&&!blocked.length)+
  btn('edit:play','この道で演習','hot',!ready)+'</div></div>')
}
function paintEditor(t){
 const {w,cells,blocked}=plan,id=maps[w],last=cells.at(-1),ready=validRoute(cells,blocked)
 g=canvas.getContext('2d');g.setTransform(2,0,0,2,0,0);g.lineJoin='round';g.lineCap='round'
 background(id,t,false,null,true)
 if(!image('t'+id).naturalWidth)return
 box(0,0,560,700,'#120d2630')
 pave([cells],id)
 for(let n of allCells){
  const [x,y]=center(n)
  if(cells.includes(n))continue
  if(blocked.includes(n)){
   box(x-32,y-32,64,64,'#10132d61',4)
   if(editingSites)for(let k of [-1,1])line([[x-9,y-9*k],[x+9,y+9*k]],'#ffe8c7bd',3)
   continue
  }
  const next=!editingSites&&(last==null?row(n)===0:adjacent(n,last))
  siteFrame(x,y,editingSites,next||hoverCell===n,false,!next&&!editingSites)
  if(next)spark(x,y,8+Math.sin(t*4)*2,gold,'#815122')
 }
 if(cells.length){
  const [x,y]=center(cells[0])
  line([[x-9,y-8],[x,y+1],[x+9,y-8]],'#542636',7)
  line([[x-9,y-8],[x,y+1],[x+9,y-8]],'#fff1a4',4)
  if(ready)fort(last,id,t)
  else{const [a,d]=center(last);oval(a,d,19,19,'#432454a1',gold);star(a,d,13,gold)}
 }
}

