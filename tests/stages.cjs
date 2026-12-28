// Start a static server at :8321 or set PM_URL. Requires Playwright + Chromium.
// Use a fresh browser context. No writes to stage flags, positions, gates or answers.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.PM_URL||'http://127.0.0.1:8321/';
async function main(){
 const proxy=process.env.PM_URL&&(process.env.HTTPS_PROXY||process.env.https_proxy);
 const browser=await chromium.launch({executablePath:process.env.PM_CHROME||undefined,proxy:proxy?{server:proxy}:undefined});
 try{
  const page=await browser.newPage({viewport:{width:+process.env.PM_WIDTH||390,height:844},hasTouch:true,serviceWorkers:'block',ignoreHTTPSErrors:!!proxy});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('console',m=>{if(m.text().startsWith('PASS '))console.log(m.text())});
  assert.ok((await page.goto(url,{timeout:90000})).ok());
  await page.locator('#startBtn').click();
  await page.locator('[data-m="explore"]').click();
  const result=await page.evaluate(run,{dt:+process.env.PM_STEP||80,subset:process.env.PM_STAGES||''});
  console.log(url, result);
  if(!process.env.PM_STAGES){
   assert.deepEqual(result.clears,[40,40,30,10]);
   assert.equal(result.stars,360);
   await page.reload({timeout:90000});
   assert.deepEqual(await page.evaluate(()=>[Object.keys(AREAS).filter(n=>clearedStage(+n)).length,Pocket.stars(),Pocket.data.ending]),[120,360,true]);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS save reload and browser errors');
 }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1});

function run({dt,subset}){
 const $=id=>document.getElementById(id),all=selector=>[...document.querySelectorAll(selector)];
 const box=$('handbook');
 let task='',checks=0,frames=0;
 function verify(ok,msg){
  if(!ok)throw Error([AREA,AREAS[AREA].name,task,msg,leader().x,leader().y,nearest()?.id,dlg?.pages[dlg.i],box.open&&box.innerText.slice(0,250)].join(' | '));
 }
 const frame=(ms=dt)=>{exUpdate(ms);frames++};
 function dialogue(...answers){
  for(let i=0;dlg&&i<28;i++){
   let bs=all('#dlg button');
   if(bs.length){
    let choice=answers.shift(),b=bs.find(el=>el.textContent===choice||el.firstChild?.src===GLYPH[choice]&&el.firstChild?.src);
    verify(b,'missing '+choice+' in '+JSON.stringify(dlg.choices));b.click();
   }else $('dlg').click();
  }
  verify(!dlg&&!answers.length,'unconsumed choice '+answers);
  for(let i=0;fly&&i<100;i++)frame();
  verify(!fly,'flight stuck');
 }
 function tap(t){
  let b=all('#handbook button').find(b=>b.textContent===t);
  verify(box.open&&b&&!b.disabled,'missing '+t);b.click();
 }
 function lead(c){
  if(c===order[0])return;
  if(!order.includes(c)){
   $('pbtn').click();
   for(const who of ['astra',c]){
    const button=all('#pty button').find(b=>b.textContent.startsWith(NAMES2[who]));
    verify(button,'missing member '+who);button.click();
   }
   $('pbtn').click();
  }
  let {x,y}=leader();all('#lead button')[order.indexOf(c)].click();
  verify(order[0]===c&&leader().x===x&&leader().y===y,'leader moved');
 }
 const point=(x,y)=>[x*TS+HT,y*TS+FT];
 function walk(x,y){
  let [a,b]=point(x,y),l=leader(),dist=()=>Math.hypot(l.x-a,l.y-b);
  verify(!dlg&&!box.open&&!fly,'cannot start walk');
  if(dist()<4)return;
  const started=Pocket.walk(a,b);
  if(!started&&Math.floor(l.x/TS)===x&&Math.floor(l.y/TS)===y)return;
  verify(started,'no path to '+x+','+y);
  for(let i=0;i<2500;i++){
   frame();
   if(dlg||dist()<4){frame();return}
  }
  verify(false,'walk stalled to '+x+','+y)
 }
 function face(x,y,n=1){
  dir={x,y};for(let i=0;i<n;i++)frame(n===1?4:10);
  dir={x:0,y:0};
 }
 function near(id){
  task=id;
  let o=OBJ.find(o=>o.id===id);
  verify(o&&objOn(o),'object not present');
  let {x,y}=o;
  if(canStand(...point(x,y)))walk(x,y);
  else{
   const options=[[0,1],[-1,0],[1,0],[0,-1]];
   if(id==='ledge'||id==='bush')options.reverse();
   const off=options.find(([i,j])=>canStand(...point(x+i,y+j)));
   verify(off,'no approach');
   walk(x+off[0],y+off[1]);face(-off[0],-off[1],3);
  }
  verify(nearest()?.id===id||(/^sec[234]$/.test(id)&&nearest()?.id==='sec'+(+id[3]-1)),'wrong focus');
 }
 function use(id,...picks){
  near(id);$('dA').click();dialogue(...picks);
 }
 function pond(x,y,dx){
  task='shore';
  walk(x,y);face(dx,0,11);verify(['pond','shore'].includes(nearest()?.id),'shore not detected');
  $('dA').click();dialogue();verify(isleF(),'not on island');
 }
 function original(n){
  lead('witch');
  switch(n){
  case 1:
   use('tablet','あお→ピンク→きいろ');verify(!EX.f.blue,'incorrect accepted');
   use('tablet','ピンク→きいろ→あお');lead('kohaku');use('bush');use('fragP');
   lead('witch');pond(10,12,1);use('fragY');use('fragY','もどる');
   use('ped0','あけぼののかけら');use('ped1','ひるのかけら');use('ped2','よるのかけら');break;
  case 2:
   use('tablet2','16');lead('kohaku');use('crack');use('keyc');
   lead('witch');use('chasm');use('dial','16');break;
  case 3:
   use('tablet3','重い方が さがる');lead('kohaku');use('spot1');
   lead('witch');use('chasm');lead('kohaku');use('spot2');use('stone3');
   lead('witch');use('ledge','もどる');use('scale','しかくい石','まるい石');use('scale','さんかくの石','まるい石');
   use('chasm');use('pedS','さんかくの石');break;
  case 4:
   use('tablet4','切れ目のない 輪に つなぐ');use('bat');lead('kohaku');use('wireSpot');
   lead('witch');use('chasm');use('bulbB');use('bulb');
   for(let bulb of ['われた電球','豆電球']){
    use('slot0','電池');use('slot1','導線');use('slot2',bulb);
    verify(gateOpen()===(bulb==='豆電球'),'circuit');
   }break;
  case 5:
   use('tablet5','北（きた）');use('sign5');lead('kohaku');use('dig1');use('sign5');use('dig2');
   lead('witch');pond(8,12,-1);use('mk3','もどる');use('bigtree','南（みなみ）');break;
  case 6:
   use('tablet6','鉄の くぎ');lead('kohaku');use('sandSpot');use('sortSpot','鉄の くぎ');
   lead('witch');use('chasm');use('magSpot');use('lock6');break;
  case 7:
   use('tablet7','さくら');lead('kohaku');
   ['cd_sakura','hs_tanpopo','cd_himawari','cd_suika','cd_momiji','hs_tonbo','cd_kotatsu','hs_mikan'].forEach((id,i)=>{
    use(id);use('sec'+(Math.floor(i/2)+1));verify(!EX.f.carry7,'card rejected');
   });
   use('chest7','なつ');break;
  case 8:
   use('tablet8','氷に なる');lead('kohaku');use('lakeSpot');use('iceFlower');lead('astra');use('iceWall');use('chest8');break;
  case 9:
   use('tablet9','紫（むらさき）');use('colR');lead('kohaku');use('spotB');
   lead('witch');use('chasm');use('colY');use('spring9','赤','青');use('spring9','青','黄');use('spring9','赤','黄');break;
  case 10:
   use('tablet10','bun');use('bldSchool');use('bldPost');pond(11,12,1);use('bldShrine');use('bldShrine','もどる');use('board10','fire');break;
  case 11:
   use('tablet11');use('tap11');lead('kohaku');use('grass11');use('gemR');use('gstStar');
   use('grass11');use('gstMoon');use('gemG');use('gstSun');lead('witch');
   use('picMoon');use('picCloud');use('chasm');use('picStar');use('ledge','もどる');use('picSun');
   for(let id of ['Moon','Cloud','Sun','Star'])use('ped'+id);
   use('chest11');break;
  case 17:
   use('tablet17');use('mirror17');for(let id of 'abcde')use('vase17'+id);
   lead('puppet');use('door17rock','通り抜ける');use('shadow17x');use('chest17');break;
  case 18:
   use('tablet18');for(let id of 'abcd')use('slab18'+id);
   use('stn18R');use('ped18');use('stn18G');use('ped18');
   for(let id of 'abcde'){use('n18'+id);use('pan18L')}
   use('scale18','石を 戻す');use('n18a');use('pan18L');use('n18b');use('pan18L');use('n18c');use('pan18R');use('chest18');break;
  case 19:
   use('tablet19');use('mural19');for(let id of 'acabeb')use('ped19'+id);
   use('lever19');use('music19');
   const flashed=[];
   for(let i=0;bellPlay&&i<300;i++){
    frame();if(bellFlashT>0&&flashed.length<bellPlay?.i){exDraw(i*dt);flashed.push(bellFlash)}
   }
   verify(flashed.join('')==='20312','incorrect bell cues');
   for(let id of 'cadbc')use('bell19'+id);
   use('chest19');break;
  case 20:
   use('tablet20');use('piece20a');
   ['fish','cat','turtle','bird'].forEach((animal,i)=>{use('st20'+animal);use('silP20'+'abcd'[i])});
   use('chasm');use('piece20b');
   // Walk the two halves row by row, using the empty aisles between stars.
   for(let [x,y] of [[6,3],[6,2],[7,2],[8,2],[8,3],[9,3],[9,4],[8,4],[7,4],[7,5],[11,5],[11,4],[13,4],[12,4],[12,2],[11,2]])walk(x,y);
   dialogue();verify(EX.f.star20done,'wrong star chart '+EX.f.star20);use('chest20');break;
  default:{
   const [a,b,c,d]=[
    ['キャンベラ','皮膚（ひふ）','夏目漱石','1582年'],
    ['1600年','1789年','1969年','1989年'],
    ['木星','-273.15℃','Au','206本'],
    ['オタワ','ブラジリア','マリアナ海溝','グリーンランド'],
    ['レオナルド・ダ・ヴィンチ','芥川龍之介','葛飾北斎','ベートーヴェン']
   ][n-12];
   use('tablet'+n,a);use('sign'+n,b);lead('kohaku');use('grass'+n);
   lead('witch');use('chasm');use('sign'+n+'b',c);use('chest'+n,d);
  }}
 }

 // Solutions are independent fixtures. Use the labels on the controls, not the
 // answer or solution fields of the game's question bank.
 const solutions=[
  '9:00','water',2,'北 東 南 西 北','beam','②','梅 村 校','ミ ド ソ レ ミ',14,2,'かき','卯 午 酉 子',
  '4',21,'紫 藍 青 緑 黄 橙 赤',6,'木の影','南','左 進 進 右 進',3,'きちに',2,14,14,
  'ド レ ミ ソ ミ レ ド','昌','9:50',50,'△ ○ ◆','9:05',
  '滝の裏','↓ ← ↑ ←','アカ','◆◇○◆◇','夜 星 の 旅','新月 上弦 満月 下弦','木 火 水','11:45',
  '３色すべて','鍵 足音 停電 窓 雨','時計','月 星 雲 太陽',
  3,653,'きよた','青と黄','左','すずめ',3,'クウ ネネ ユキ ハナ',3,'ソ ド ド ソ ド ソ',
  '鍵 地図 手紙','○ △ □ □ △ ○','7:25',28,'→ ↓ ← ← ↑ ↑ → → →',8,18,25,
  '青 赤 白','日',7,74,49,
  '本能寺 関ヶ原 江戸開府 明治維新','Au Ag Fe Cu','アジア 北米 南米','蒸気機関車',243,'３分の２',
  '北海道','オリオン座','7:30','北極圏 北回帰線 赤道 南回帰線','松尾芭蕉','草枕',
  'マンモス アンモナイト 三葉虫','アルカリ性',4,'水星 金星 地球 火星',225,'レオナルド・ダ・ヴィンチ',120,
  '明治 大正 昭和 平成 令和','赤 黄 緑 紫','青銅','源氏物語',30,'2000年',
  ['ミケ','三角の肉球の跡'],['時計のオルゴール','突起のついた円筒'],['ソウ','港から塔まで10分'],
  ['東の郵便局','青い袋の消印'],['鏡の反射','斜めの銀色の板'],['カイ','雪が積もっていない跡'],
  ['3m','部屋２つの合計９m'],['左','写真を撮った方角'],['赤い灯台','12は３で割り切れる'],['ホシノ','３語の頭文字']
 ];
 function enter(value){
  const field=box.querySelector('input');verify(field,'missing numeric field');
  field.value=String(value).replace(/\d/g,d=>String.fromCharCode(65296+ +d));
  field.dispatchEvent(new Event('input',{bubbles:true}));tap('錠を開ける')
 }
 function reject(){
  checks++;verify(box.open&&!gateOpen()&&$('pmtip').textContent.includes('まだ違う'),'wrong answer passed')
 }
 function more(n){
  use('pmA');use('pmB');use('pmLock');
  let solution=solutions[n-21];
  verify(box.open&&solution,'puzzle did not open');
  let cards=all('.pm-body .pm-card');
  verify(cards.length>=2&&cards[0].textContent&&cards[1].textContent,'clues missing');
  if(n===51){
   const initials=cards.slice(0,2).flatMap(b=>b.textContent.split('\n')).map(s=>s[0]).join('');
   verify(initials==='たきのうら','incorrect acrostic')
  }
  const labels=all('.pm-body button').map(b=>b.textContent);
  verify(new Set(labels).size===labels.length,'duplicate choice');
  if(Array.isArray(solution)){
   const [guess,proof]=solution;
   tap(labels.slice(0,3).find(t=>t!==guess));tap(proof);reject();
   tap(guess);tap(labels.slice(3).find(t=>t!==proof));reject();tap(proof)
  }else if(typeof solution==='number'){
   enter(9999);reject();enter(solution)
  }else if(solution==='water'){
   tap('大きなつぼを渡す');reject();
   ['大を満タン','大→小','小を空に','大→小','大を満タン','大→小','大きなつぼを渡す'].forEach(tap)
  }else if(solution==='beam'){
   tap('光を送る');reject();tap('左を回す');tap('光を送る')
  }else if(solution.includes(':')){
   tap('針を止める');reject();
   let [h,m]=solution.split(':').map(Number);
   for(let i=1;i<h;i++)tap('時 ＋');
   for(let i=0;i<m;i+=5)tap('分 ＋');
   tap('針を止める')
  }else if(solution.includes(' ')){
   const seq=solution.split(' ');
   tap(seq[0]);tap('決定');reject();tap('１つ戻す');
   seq.forEach(tap);tap('決定')
  }else{
   tap(labels.find(t=>t!==solution));reject();tap(solution)
  }
  verify(!box.open&&gateOpen()&&dlg?.pages[0].includes('封印がとけた'),'solution rejected');
  dialogue()
 }
 const seenBonus=new Set();
 // Solve from the displayed text, without consulting the game's answer key.
 function solveBonus(t){
  const [x,y,z]=t.match(/\d+/g).map(Number);
  if(t.startsWith('★')){
   const stars=t.split('＝')[0].split('＋').length;
   verify(x%stars===0,'fractional star');return [y-x/stars,'']
  }
  if(t.includes('□')){
   verify(z-y===y-x,'inconsistent intervals');return [2*z-y,'']
  }
  if(t.includes('時計')){
   let v=x;
   for(let i=0;i<y;i++)v=t.includes('時間前')?(v===1?12:v-1):(v===12?1:v+1);
   return [v,'時']
  }
  if(t.includes('正方形'))return [x*4*(y||1)-2*x*(y?y-1:0),'cm'];
  if(t.includes('長方形'))return [x+y+x+y,'cm'];
  if(t.includes('段目'))return [(x+(x+y-1))*y/2,'個'];
  if(t.includes('カード'))return [x/2,'回'];
  if(t.includes('赤組'))return [x*y,'回'];
  if(t.includes('握手')||t.includes('記録係')){
   const skip=t.includes('記録係')?1:0;
   let pairs=0;
   for(let i=skip;i<x;i++)for(let j=i+1;j<x;j++)pairs++;
   return [pairs-(y||0),skip?'通り':'回']
  }
  throw Error('unknown bonus '+t)
 }
 function checkExplanation(t,v,unit){
  const [answer,proof]=all('#handbook .pm-card').map(el=>el.textContent);
  verify(box.querySelector('.pm-caption').textContent===t,'question changed');
  verify(answer==='答え　'+v+unit&&proof.endsWith('＝'+v+unit+'。'),'incomplete solution');
  // Steps use left-to-right products/quotients, sums, or (height + width) × 2.
  const steps=[...proof.matchAll(/([（\d][\d＋−×÷（）]+)＝(\d+)/g)];
  verify(steps.length===proof.split('＝').length-1,'unparsed step');
  for(const [,expr,rhs] of steps){
   const [first,...rest]=expr.replace(/[（）]/g,'').split(/([＋−×÷])/);
   let result=Number(first);
   for(let i=0;i<rest.length;i+=2){
    const x=Number(rest[i+1]);
    switch(rest[i]){
     case '＋':result+=x;break;
     case '−':result-=x;break;
     case '×':result*=x;break;
     case '÷':result/=x;break
    }
   }
   verify(result===Number(rhs),'incorrect step '+expr+'＝'+rhs)
  }
  return proof
 }
 function bonus(id){
  task='bonus';
  const [a,b]=Pocket.hidden();walk(Math.floor(a/TS),Math.floor(b/TS));
  Pocket.medals();tap('宝物を探す');verify(Pocket.data.gems[id],'unreachable treasure');
  Pocket.medals();tap('特別問題に挑戦');
  const t=box.querySelector('.pm-caption').textContent;
  verify(!seenBonus.has(t),'duplicate bonus '+t);seenBonus.add(t);
  const [v,unit]=solveBonus(t),before=Pocket.stars();
  verify(Number.isInteger(v)&&v>0,'bad bonus '+t);
  enter(v+1);reject();
  verify(!Pocket.data.bonus[id]&&Pocket.stars()===before,'reward for wrong answer');
  enter(v);
  verify(Pocket.data.bonus[id]&&Pocket.stars()===before+1,'bonus rejected '+v+' for '+t);
  const proof=checkExplanation(t,v,unit);
  tap('探偵ライセンスに戻る');tap('特別問題の解説を見る');
  verify(checkExplanation(t,v,unit)===proof&&Pocket.stars()===before+1,'bonus review changed');
  tap('閉じる')
 }

 const modes=Object.values(MODES);
 const ids=subset?subset.split(',').map(Number):modes.flatMap(m=>m.areas);
 for(let id of ids){
  if(subset)doStageJump(id);
  else if(id!==AREA){
   $('stgbtn').click();
   all('#stgTabs button')[Object.keys(MODES).indexOf(modeOfArea(id))].click();
   const b=all('.stgB')[stageNoOf(id)-1];verify(b&&!b.disabled,'locked '+id);b.click()
  }
  verify(AREA===id&&!clearedStage(id)&&!gateOpen(),'expected unsolved '+id);
  exDraw(100);
  if(!subset)bonus(id);
  if(id<=20)original(id);else more(id);
  verify(gateOpen(),'closed '+hintText());
  task='exit';exDraw(2200);walk(9,0);
  verify(dlg&&clearedStage(id),'gate not crossed');
  const last=stageNoOf(id)===MODES[modeOfArea(id)].areas.length;
  dialogue(subset||last?(id<10?'ここにのこる':'ここに残る'):(id<10?'つぎのせかいへ':'次へ'));
  if(last||subset)console.log('PASS '+id+' '+AREAS[id].name);
 }
 if(!subset){
  verify(seenBonus.size===120,'expected 120 unique bonus problems');
  console.log('PASS 120 unique problems, solutions and reviews');
  task='final chapter';
  Pocket.starMap();
  verify(box.textContent.includes('12 / 12'),'missing tablets');
  tap('２階に振り子時計を飾り、時計に触れる');
  const clock=all('.pm-body button').find(b=>b.textContent.includes('振り子時計'));
  verify(clock&&!clock.disabled,'clock missing');clock.click();roomDraw();
  const room=$('room'),r=room.getBoundingClientRect();
  for(const type of ['pointerdown','pointerup'])room.dispatchEvent(new PointerEvent(type,{pointerId:0,clientX:r.left+r.width*330/384,clientY:r.top+r.height*60/336}));
  verify(Pocket.data.clock,'clock secret');Pocket.starMap();tap('王国の門へ');
  for(let i=0;i<8;i++)tap('時 ＋');tap('針を止める');
  for(let i of [0,2,4,7])all('.pm-body .pm-grid button')[i].click();
  verify(Pocket.data.ending&&box.textContent.includes('おしまい'),'no ending');
  console.log('PASS 12 tablets and ending');
 }

 return {clears:modes.map(m=>m.areas.filter(clearedStage).length),checks,frames,stars:Pocket.stars()};
}
