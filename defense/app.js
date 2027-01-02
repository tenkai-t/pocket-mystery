'use strict';
const $=id=>document.getElementById(id),canvas=$('map'),screenEl=$('screen'),modal=$('modal'),key='pd:kingdom:1'
let save=fresh(),b=null,chosen=0,rangeOn=false,moving=false,tm,uiTick=0,last=0,now=0,accum=0,autoTime=0,lastSave=0,finished=false,view='home',soundCtx,queueImport=null
let offline=false,badSave=false,holding=false,details=false
const cash='<i class="coin"></i>',ruby='✦ ',portrait=(i,f=0)=>'<span aria-label="'+names[i]+'" class="sprite face'+i+'-'+(f===19?3:f>=13?2:f?1:0)+'"></span>'
function portraits(){
 const style=document.createElement('style')
 style.textContent=ids.map((id,i)=>[liveCast.front(id),'special','joy','sleep'].map((action,j)=>{
  const cv=liveCast.render(id,action,j?3:0).cv
  return '.face'+i+'-'+j+'{--sheet:url('+cv.toDataURL()+')}'
 }).join('')).join('')
 document.head.append(style)
}
const visitors=(host?.team||[]).map(c=>ids.indexOf(c)).filter(i=>i>=0)
const showMode=()=>btn('show','演出　'+['じっくり','短縮','シンプル'][save.show]+'　›','full')
const enemyIcon=i=>'<i class="mob" style="--x:'+i%8*100/7+'%;--y:'+Math.floor(i/8)*100/3+'%"></i>'
const btn=(act,label,cls='',disabled=false)=>'<button data-a="'+act+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const barEl=(p,c='')=>'<span class="meter '+c+'"><i style="width:'+clamp(p,0,100)+'%"></i></span>'
const title=(t,s='')=>'<div class="line"><h2>'+t+'</h2><span class="gold">'+s+'</span></div>'
const plural=arr=>arr.join('')
function numOK(q,a=0,z=100000000){return Number.isSafeInteger(q)&&q>=a&&q<=z}
function clean(data){
 if(data?.v===1){
  data.visitors=Array.isArray(data.visitors)?data.visitors.filter(n=>numOK(n,6,11)):[]
  if(data.team?.length===6)data.team=[...new Set([...data.team,12,15,13,14,16,17])].slice(0,8)
  for(let k of ['lv','style'])if(Array.isArray(data[k])&&data[k].length===12)data[k].push(...Array(6).fill(0))
 }
 if(data?.v!==1||!numOK(data.progress,0,120)||!numOK(data.dust)||!Array.isArray(data.team)||data.team.length!==8||new Set(data.team).size!==8||data.team.some(i=>!numOK(i,0,17)||!owned(data,i)))throw Error('save')
 let s=fresh();s.visitors=data.visitors;s.show=numOK(data.show,0,2)?data.show:0
 for(let k of ['progress','dust','tower','harvest','fruits','train','daily'])if(numOK(data[k],0,1e14))s[k]=data[k]
 for(let [k,len,max] of [['lv',18,10],['style',18,3],['boost',3,5],['team',8,17]])if(Array.isArray(data[k])&&data[k].length===len&&data[k].every(q=>numOK(q,0,max)))s[k]=data[k]
 for(let k of ['hard','stars','found','link','ach'])for(let [n,v] of Object.entries(data[k]||{}))if(/^[0-9-]{1,9}$/.test(n)&&numOK(v,0,3))s[k][n]=v
 for(let [n,list] of Object.entries(data.scores||{}))if((Object.hasOwn(modes,n)||/^daily\d+$/.test(n))&&Array.isArray(list))s.scores[n]=list.filter(a=>Array.isArray(a)&&a.length===4&&a.every(v=>numOK(v,0,1e14))).slice(0,10)
 s.sound=!!data.sound;s.speed=[1,2,3].includes(data.speed)?data.speed:1
 if(numOK(data.plan?.w,0,11)&&Array.isArray(data.plan.blocked)&&validRoute(data.plan.cells,data.plan.blocked,false)){
  s.plan={w:data.plan.w,cells:data.plan.cells,blocked:data.plan.blocked}
 }
 if(data.run){
 let r=data.run
 if(!Object.hasOwn(modes,r.mode)||!numOK(r.l,0,119)||!Array.isArray(r.team)||r.team.length>8||r.team.some(i=>!numOK(i,0,17))||!['prep','fight'].includes(r.state))throw Error('run')
 let base=beginRun(r.l,r.mode,s),old=r.layout==null
 const legacy=old||r.grid==null
 if(old)r.layout=base.layout
 if(r.grid!=null&&r.grid!==1)throw Error('grid')
 r.grid=1
 for(let [k,v] of Object.entries(base)){
 if(typeof v==='number'&&(!Number.isFinite(r[k])||Math.abs(r[k])>1e9))throw Error(k)
 if(typeof v==='boolean'&&typeof r[k]!=='boolean')throw Error(k)
 if(Array.isArray(v)&&!Array.isArray(r[k]))throw Error(k)
 }
 if((r.mode==='boss'?(!numOK(r.w,0,11)||r.map!==maps[r.w]):r.map!==base.map||r.w!==base.w)||!r.team.length||r.hero.length>8||r.foes.length>200||r.queue.length>200||r.queue.some(x=>!numOK(x,0,31)))throw Error('map')
 for(let v of [...r.hero,...r.foes])for(let [k,val] of Object.entries(v))if(typeof val!=='boolean'&&!Number.isFinite(val)&&!(k==='from'&&Array.isArray(val)&&val.every(Number.isFinite)))throw Error('state')
 const authored=!!r.custom
 if(authored&&(legacy||r.mode!=='free'||!Array.isArray(r.blocked)||!validRoute(r.custom,r.blocked)))throw Error('course')
 const lastPad=authored?CELLS-r.custom.length-r.blocked.length-1:25
 if(new Set(r.hero.map(u=>u.pad)).size!==r.hero.length||new Set(r.hero.map(u=>u.i)).size!==r.hero.length||
    r.hero.some(u=>!r.team.includes(u.i)||!numOK(u.pad,0,lastPad)||!numOK(u.lv,1,3))||
    r.foes.some(m=>!numOK(m.id,0,31)||!Number.isFinite(m.d))||[...r.buff,...r.level].some(x=>!numOK(x,0,10)))throw Error('unit')
 if(r.level.length===12)r.level.push(...Array(6).fill(0))
 if(legacy){
  r.layout=r.mode==='boss'?r.w%8:base.layout
  migrateBoard(r,old)
 }
 setLayout(r)
 for(let m of r.foes)[m.x,m.y,m.left]=at(pathFor(r,m),m.d)
 s.run=r
 }
 return s
}
try{let text=localStorage.getItem(key);if(text)save=clean(JSON.parse(text))}catch{badSave=true}
save.visitors=[...new Set([...(save.visitors||[]),...visitors.filter(i=>i>=6&&i<=11),...(host?.secret?[11]:[])])]
if(reduced)save.show=2
function persist(){
 try{if(badSave){let old=localStorage.getItem(key);if(old)localStorage.setItem(key+':backup',old);badSave=false}
 localStorage.setItem(key,JSON.stringify(save))}catch{toast('保存できません。設定から書き出してください')}
}
function toast(s){$('toast').textContent=s;$('toast').className='show';clearTimeout(tm);tm=setTimeout(()=>$('toast').className='',2300)}
function sheet(html){modal.innerHTML='<div class="sheet">'+html+'</div>';modal.hidden=false;modal.querySelector('.sheet').scrollTop=0}
function close(){modal.hidden=true;modal.innerHTML=''}
function page(name,caption,html,back='home'){
 close();view=name;screenEl.hidden=false;screenEl.innerHTML='<div class="page"><div class="line nav">'+btn(back,'‹ 戻る')+'<h2>'+caption+'</h2><b>✦ '+save.dust+'</b></div>'+html+'</div>';screenEl.scrollTop=0
}
function home(){
 if(b&&!finished){save.run=b;persist()}b=null;view='home';close();screenEl.hidden=false;screenEl.scrollTop=0
 screenEl.innerHTML='<canvas width="1120" height="2240" id="home"></canvas><div class="homeUI"><div><div class="line">'+btn('settings','⚙ 設定')+btn('backPM','‹ 本編へ')+btn('help','遊び方')+'</div><div class="cover"><div class="kicker">POCKET DEFENSE</div><h1>ポケットディフェンス</h1><p>星降る王国と18人の守護者</p></div></div><footer>'+btn(save.run?'resume':'start:'+Math.min(119,save.progress)+':story',save.run?'▶　つづきから　'+levelName(save.run.l):save.progress?'▶　冒険をつづける　'+levelName(Math.min(119,save.progress)):'▶　冒険をはじめる','hot')+'<div class="grid">'+btn('worlds','物語')+btn('party','仲間・編成')+btn('town','王国')+btn('extra','特別な防衛')+btn('book','図鑑')+btn('rank','ランキング')+'</div></footer></div>'
 paintHome(now)
}
function worldSelect(mode='story'){
 page('worlds',mode==='free'?'自由演習':'星を集める旅','<p class="dim">'+(mode==='free'?btn('editor','✧　マスをなぞって道をつくる','full hot')+'<br><br>全12マップで練習できます。物語の進行や育成には影響しません。':'クリア '+save.progress+' / 120　★ '+stars(save)+' / 360　'+btn('worlds:free','自由演習へ'))+'</p><div class="pages">'+plural(maps.map((m,w)=>{
 let locked=mode!=='free'&&w*10>save.progress
 return '<button class="mapcard" data-a="'+(mode==='free'?'start:'+w*10+':free':'levels:'+w)+'" style="background-image:linear-gradient(transparent,#15102bee),url('+url('m'+m)+')" '+(locked?'disabled':'')+'><span>'+(w+1)+'<br>'+worldNames[w]+'</span>'+(locked?'◆':enemyIcon(w+16))+'</button>'
 }))+'</div>')
}
function levels(w,mode='story'){
 const hard=mode==='hard'
 page('levels',worldNames[w],'<div class="mapcard" style="height:38cqw;border-radius:3cqw;background-image:linear-gradient(transparent,#100e2ccb),url('+url('m'+maps[w])+')">'+portrait(w%12,9)+'<span>'+mobNames[w+16]+'</span>'+enemyIcon(16+w)+'</div><p class="copy">'+tales[w]+'</p><p class="gold">✧ '+rules[w]+'</p><div class="tabs">'+btn('levels:'+w+':story','物語',hard?'':'hot')+btn('levels:'+w+':hard','ハード',hard?'hot':'')+'</div><br><div class="pages">'+plural(Array.from({length:10},(_,i)=>{
 let l=w*10+i,ok=l<save.progress+(hard?0:1)
 return btn('start:'+l+':'+mode,levelName(l)+(i===9?' 王':i===4?' 強敵':'')+'<br><span class="'+(ok?'gold':'dim')+'">'+(ok?'★'.repeat((hard?save.hard:save.stars)[l]||0)||'挑戦':'未開放')+'</span>',ok&&l===save.progress?'chosen':'',!ok)
 }))+'</div><p class="dim">各ステージをクリアすると、その面のハードに挑戦できます。</p>','worlds')
}
function party(){
 page('party','守護者の編成','<div class="copy">出撃する8人を選ぼう。選んだ仲間の詳細から入れ替えと訓練ができます。</div>'+(visitors.length?btn('bring','たんけんの3人を先頭にする','full')+'<br><br>':'')+'<div class="grid">'+plural(names.map((n,i)=>{
 let on=save.team.includes(i),ok=owned(save,i)
 return btn('profile:'+i,portrait(i)+'<br>'+n+'<br><small>'+(ok?(on?'✦ 出撃':'ひかえ')+' Lv.'+heroLevel(save,i):'第'+(i-5)+'章で加入')+'</small>',on?'chosen':'')
 }))+'</div>'+btn('book:links','連携技を見る','full'))
}
function profile(i){
 let r=roles[i],ok=owned(save,i),cost=(1+save.lv[i])*8,can=save.lv[i]<10
 sheet('<div class="row">'+portrait(i,9)+'<div><h2>'+names[i]+'　Lv.'+heroLevel(save,i)+'</h2><div class="gold">'+r[0]+'　'+cash+r[1]+'</div></div></div><p>攻撃 '+Math.round(r[2]*(1+.05*save.lv[i]))+'　射程 '+r[4]+'　間隔 '+r[3]+' 秒<br>必殺技「'+r[5]+'」　'+skillDescription(r[6])+'<br>進化　'+r[7]+' ／ '+r[8]+'</p><div class="dim">'+pairs.filter(a=>a.slice(0,2).includes(i)).map(p=>p[2]+' ＋ '+names[p[0]===i?p[1]:p[0]]).join('<br>')+'</div><hr>'+
 (ok?'<div class="tabs">'+btn('swap:'+i,'入れ替え')+btn('train:'+i,can?'訓練　✦ '+cost:'訓練完了','hot',!can||save.dust<cost)+'</div><p class="dim">星のかけら ✦ '+save.dust+'　訓練ごとに攻撃 +5％</p>'+btn('style:'+i,'星飾り　'+['なし','金の星','水の星','花の星'][save.style[i]]+'　›','full'):'第'+(i-5)+'章をクリアすると仲間になります。')+btn('close','閉じる','full'))
}
function swap(i){
 let list=names.map((_,j)=>j).filter(j=>owned(save,j)&&save.team.includes(j)!==save.team.includes(i))
 sheet(title(names[i]+' と交代')+(list.length?'<div class="grid">'+plural(list.map(j=>btn('change:'+i+':'+j,portrait(j)+'<br>'+names[j])))+'</div>':'<p>第1章をクリアすると、ひかえの仲間が増えます。</p>')+btn('close','戻る','full'))
}
function town(){
 let n=save.progress,can=Date.now()>=save.harvest
 page('town','星あかりの王国','<div class="mapcard" style="height:47cqw;background-image:linear-gradient(transparent,#16142dcf),url('+url('m'+[0,7,4,3,11][Math.min(4,Math.floor(n/25))])+')">'+portrait(n%6,14)+'<h2>王国 Lv.'+(1+Math.floor(n/10))+'</h2>'+portrait(1,8)+'</div><p class="dim">防衛の報酬で施設を育てよう。効果は次の出撃から反映されます。</p>'+
 plural(['宝物庫','鍛冶屋','星の研究所'].map((s,i)=>{
 let cost=25*(save.boost[i]+1)
 return '<div class="tile line"><div><b>'+s+'　Lv.'+save.boost[i]+'</b><br><small>'+['初期コイン ＋10','全員の攻撃 ＋4％','必殺ゲージの回復 ＋0.4/秒'][i]+'</small></div>'+btn('build:'+i,save.boost[i]===5?'完成':'強化 ✦'+cost,'',save.boost[i]>=5||save.dust<cost)+'</div>'
 }))+'<div class="tile line"><div><b>星の果樹園</b><br><small>30分ごとに ✦ 8 を収穫</small></div>'+btn('pick',can?'収穫する':'あと '+Math.ceil((save.harvest-Date.now())/60000)+'分',can?'hot':'')+'</div><div class="tabs">'+btn('party','訓練・星飾り')+btn('extra','監視塔')+'</div>'+btn('ach','王国の勲章','full'))
}
const goals=[['はじめの一歩',s=>s.progress>0],['星の探偵団',s=>s.progress>=60],['星空の守護者',s=>s.progress===120],['ふたりの絆',s=>Object.keys(s.link).length>=1],['連携の名人',s=>Object.keys(s.link).length>=10],['星の収集家',s=>stars(s)>=180],['鍛冶の匠',s=>s.boost[1]===5],['塔の覇者',s=>s.tower===30]]
function achievements(){page('ach','王国の勲章',plural(goals.map(([n,f],i)=>'<div class="tile line"><div><b>'+n+'</b><br><small>'+['初勝利','第6章クリア','物語を全てクリア','初めての連携技','連携技を10種使用','星を180個獲得','鍛冶屋を最大強化','塔の30階を突破'][i]+'</small></div>'+btn('claim:'+i,save.ach[i]?'受取済':'✦ 30','',!!save.ach[i]||!f(save))+'</div>')),'town')}
function book(tab='foes',w=0){
 let tabs='<div class="tabs">'+['foes','links','story'].map((k,i)=>btn('book:'+k,['魔物','連携技','物語'][i],tab===k?'hot':'')).join('')+'</div>'
 let list=''
 if(tab==='foes'){
 list='<p class="dim">発見 '+Object.keys(save.found).length+' / 80　通常16種とその変種、ボス16種</p><div class="tabs">'+['通常','疾風','鋼','星影','ボス'].map((k,j)=>btn('book:foes:'+j,k,j===w?'chosen':'')).join('')+'</div>'+Array.from({length:16},(_,j)=>{
 const id=w===4?j+16:j
 return '<div class="row tile">'+enemyIcon(id)+'<div><b>'+(save.found[id+'-'+(w===4?0:w)]?'★ ':'')+mobNames[id]+'</b><br><small>'+(id>=16?['仲間を呼ぶ','仲間の攻撃を遅くする','急加速する','自分を回復する'][id%4]:traits[j]+['','・加速','・高体力','・隠れ身'][w])+'</small></div></div>'
 }).join('')
 }else if(tab==='links'){
 list='<p class="copy">二人の射程を重ね、両方のゲージが満タンになったら、どちらかを選んで連携技を発動。</p>'+pairs.map(([i,j,n,d],k)=>'<div class="tile row">'+portrait(i)+portrait(j)+'<div><b>'+(save.link[k]?'★ ':'')+n+'</b><br>'+names[i]+' × '+names[j]+'<br><small>'+skillDescription(d)+'</small></div></div>').join('')
 }else list=tales.map((s,i)=>'<div class="tile"><b>第'+(i+1)+'章　'+worldNames[i]+'</b><p>'+(i*10<=save.progress?s:'未開放')+'</p></div>').join('')
 page('book','星の図鑑',tabs+list)
}
function extra(){
 let l=Math.min(29,save.tower)
 page('extra','特別な防衛','<p class="dim">自由演習では、最初から全マップを選べます。</p>'+[
 ['free',0,'道づくりと全12マップ。報酬なし。'],['endless',0,'5波ごとにボスが出現。どこまで守れる？'],['daily',(dayNumber()*13)%120,'毎日0時に編成とマップを更新。育成効果なし。'],['puzzle',0,'215コインで3人。開始後は配置と強化が固定。'],['tower',l,'第'+(l+1)+'階 / 30　先頭の'+(3+l%3)+'人だけで守ろう。'],['boss',0,'12体のボスを連続で撃破しよう。']
 ].map(([m,n,s])=>btn(m==='free'?'worlds:free':'start:'+n+':'+m,'<div class="row">'+enemyIcon(m==='boss'?27:m==='free'?16:n%16)+'<div style="text-align:left"><b class="large">'+modes[m]+'</b><br><small>'+s+'</small></div></div>','full')).join(''))
}
function ranks(m='story'){
 const records=save.scores[m==='daily'?'daily'+dayNumber():m]||[]
 page('rank','端末内ランキング','<p class="dim">この端末の上位10件。成績は端末内だけに保存します。</p><div class="wrap">'+Object.keys(modes).filter(k=>k!=='free').map(k=>btn('rank:'+k,modes[k],m===k?'hot':'')).join('')+'</div>'+(records.length?records.map(([pts,l,n,date],i)=>'<div class="tile line"><b>'+(i+1)+'位</b><div>'+levelName(l)+'　'+n+'波<br><small>'+new Date(date).toLocaleDateString('ja-JP')+'</small></div><strong>'+pts.toLocaleString()+' pt</strong></div>').join(''):'<p class="copy">まだ記録がありません。</p>'))
}
function settings(){
 sheet(title('設定')+'<p class="dim">ポケットディフェンス専用のセーブです。元のポケットミステリーには影響しません。</p>'+showMode()+btn('audio','効果音　'+(save.sound?'オン':'オフ'),'full')+btn('export','セーブを書き出す','full')+btn('import','セーブを読み込む','full')+'<p class="dim">'+(offline?'オフラインの準備完了':'初回は通信環境で読み込んでください')+'　•　v2.3.1</p>'+btn('close','戻る','full hot'))
}
function help(){
 sheet(title('星の城を守ろう')+'<p>① 仲間を選び、枠のある空きマスをタップします。押したまま指を動かすと射程を確認でき、離すと配置します。地面が一段高い2マスは射程＋'+HIGH_RANGE+'。配置や移動のときは、今置ける高台の四隅が金色に光ります。コインが足りなくても、マスに指を置くと射程と不足額を確認できます。置いた仲間をタップすると射程を確認できます。自作の道には高台がありません。</p><p>②「開始」で敵が進みます。仲間が自動で攻撃し、倒すとコインを獲得。敵が城に着くとHPが減り、ボスが着くとHPが8減ります。HPが0になると敗北です。</p><p>③ 配置した仲間をタップして強化します。Lv.3で火力型か射程型に進化。移動は準備中は無料、戦闘中は15コインです。</p><p>④ 赤い予告円に入った仲間は、着弾前に移動すると妨害を避けられます。</p><p>⑤ ゲージが満タンの仲間は必殺技が使えます。相性の良い二人の射程を重ねると連携技も使えます。</p><p class="dim">★3は拠点無傷、★2は残りHP10以上。勝利で手に入る ✦ は訓練や施設に使えます。</p>'+btn(b?'pause':'close','戻る','full hot'))
}


function openBattle(run){
 clearGesture();b=run;save.run=b;finished=false;close();view='battle';screenEl.hidden=true;screenEl.innerHTML=''
 details=false;chosen=b.hero[0]?.i??b.team[0];moving=false;rangeOn=false;effects=[];banner=null;notice=null;accum=0;autoTime=0
 describeBattlefield()
 image('t'+b.map);hud();paintBattle(b,now,0);persist()
}
function describeBattlefield(){
 const map=land(b)
 const spots=map.sites.filter((n,p)=>highTile(map,p)).map(n=>'上から'+(row(n)+1)+'段目、左から'+(b.mirror?COLS-col(n):col(n)+1)+'列目')
 canvas.setAttribute('aria-label','戦場。枠のあるマスを選んで仲間を配置。'+(spots.length?'高台は射程＋'+HIGH_RANGE+'。'+spots.join('と'):''))
}
function start(l,m,force=false){
 if(save.run&&!force){sheet(title('中断中の防衛があります')+'<p>新しく始めると中断中の戦闘は終了します。育成とクリア記録はそのまま残ります。</p>'+btn('resume','つづきから','full hot')+btn('new:'+l+':'+m,'新しく始める','full')+btn('close','キャンセル','full'));return}
 const replay=m==='free'&&b?.custom?{cells:b.custom,blocked:b.blocked}:null
 openBattle(beginRun(l,m,save,replay))
 if((m==='story'&&l%10===0&&l>0&&l>=save.progress)||m==='puzzle')sheet(title(worldNames[b.w])+'<div class="row">'+portrait(b.w,14)+'<p>'+(m==='puzzle'?'215コインで3人を配置しよう。戦闘開始後は、全3波を通して配置も強化も変えられないよ。':tales[b.w])+'</p></div><p class="gold">'+rules[b.w]+'</p>'+btn('close','準備する','full hot'))
}
function nextEnemies(){
 let boss=b.foes.find(m=>m.boss&&m.hp>0)
 if(boss)return '<b>'+mobNames[boss.id]+'</b>'+barEl(100*boss.hp/boss.max,'hpbar')+'<span>'+Math.ceil(100*boss.hp/boss.max)+'%</span>'
 let ids=b.state==='prep'?predict(b):b.queue
 let count={}
 for(let i of ids)count[i]=(count[i]||0)+1
 let list=Object.keys(count).sort((i,j)=>Number(j>=16)-Number(i>=16)||count[j]-count[i])
 return '<b>'+(b.state==='prep'?'次の敵':'後続')+'</b>'+(ids.length?list.slice(0,4).map(i=>enemyIcon(i)+'×'+count[i]).join('')+(list.length>4?'ほか':''):'なし')+'<span class="push">'+(b.state==='prep'?routeNames[b.layout]:('残り '+(b.foes.length+ids.length)+' 体'))+'</span>'
}
function patch(id,html){if(holding)return;let e=$(id);if(e._last!==html){e.innerHTML=html;e._last=html}}
function placementPreview(map,u){
 if((u&&!moving)||(b.mode==='puzzle'&&b.wave>0)||hoverCell<0)return null
 const pad=map.padByCell[hoverCell]
 if(!(pad>=0)||b.hero.some(v=>v.pad===pad))return null
 const [x,y]=map.pads[pad]
 return {i:chosen,lv:1,branch:0,...u,pad,x,y}
}
// The default selection on opening or resuming a map does not request placement.
function showHighChoices(u,locked){
 return !locked&&!banner&&(moving||(!u&&(rangeOn||!!gesture)))&&b.coins>=deployCost(b,chosen)
}
function highHint(){
 return '<span class="highHint">高台効果 射程＋'+HIGH_RANGE+'</span>'
}
function hud(){
 if(!b)return
 let prep=b.state==='prep',n=chosen,r=roles[n],u=unitAt(b,n),s=u?power(b,u):null,locked=b.mode==='puzzle'&&b.wave>0
 const map=land(b),preview=placementPreview(map,u)
 const high=highTile(map,preview?.pad??(moving?null:u?.pad))
 const fromHigh=preview&&moving&&highTile(map,u?.pad)
 const cost=deployCost(b,n),missing=(!u||moving)&&!locked?Math.max(0,cost-b.coins):0
 const currentRange=s?.range
 const choosing=showHighChoices(u,locked)
 patch('head','<div class="stats"><div><span class="title">✧ '+worldNames[b.w]+'</span><span class="gold">WAVE　'+Math.min(b.wave+(prep?1:0),b.total||Infinity)+' / '+(b.total||'∞')+'</span></div><div><div class="row"><span class="hp">♥</span>'+barEl(b.hp*5,'hpbar')+b.hp+' / 20</div><div>'+cash+b.coins+'</div></div></div>'+btn('speed',save.speed+'×')+'<button data-a="pause" aria-label="一時停止">Ⅱ</button>')
 let team='<div class="team" style="justify-content:'+(b.team.length<6?'space-evenly':'space-between')+'">'+b.team.map(i=>{
 let a=unitAt(b,i)
 return btn('select:'+i,'<span class="portrait" style="--a:'+colors[i]+'">'+portrait(i)+'</span><em>'+(a?'Lv.'+a.lv:cash+roles[i][1])+'</em>',(n===i?'sel ':'')+(a?.gauge>=100?'ready':''))
 }).join('')+'</div>'
 let deck='<div class="preview">'+nextEnemies()+'</div>'+team
 if(preview)s=power(b,preview)
 let status=s?'<span class="minor">攻撃 '+s.atk+'　射程 '+s.range+'</span>':'<span class="minor">'+r[0]+'</span>'
 const gauge=u?Math.floor(u.gauge):0
 const resource=u?'<span class="charge">'+barEl(gauge)+'<small>'+gauge+'%</small></span>':'<span>'+cash+cost+'</span>'
 let body='<div class="line"><span class="title">'+names[n]+' '+(u?'Lv.'+u.lv:'')+'</span>'+status+resource+'</div>'
 let qs=u?linked(b,n):[],q=qs[0],ready=!!q&&q.a.gauge>=100&&q.z.gauge>=100
 let hint
 const skillName=q?'連携 '+q.p[2]:'必殺 '+r[5]
 if(high||fromHigh){
  // A move compares the two actual ranges, including evolution and temporary buffs.
  const before=preview&&u?currentRange:s.range-HIGH_RANGE
  const change=before===s.range?s.range+'のまま':before+' → '+s.range
  hint=(high?highHint():'<span class="descent">高台を降りる 射程−'+HIGH_RANGE+'</span>')+
       ' <span class="rangeValue">'+change+'</span>'
  if(!preview)hint+=' <span class="skillName">'+skillName+'</span>'
 }else if(choosing&&!preview&&map.pads.some((_,p)=>highTile(map,p)&&!b.hero.some(v=>v.pad===p))){
  hint=(moving?'移動先を選択':'空きマスをタップ')+'　<span class="highHint">四隅が光る高台は射程＋'+HIGH_RANGE+'</span>'
 }else if(missing)hint=moving?'移動に必要なコインが不足':'配置に必要なコインが不足'
 else if(moving)hint='移動先のマスを選択'
 else if(!u)hint='空きマスをタップ　｜　'+r[5]
 else if(prep&&!rangeOn&&!b.wave)hint='仲間を選んで空きマスをタップ'
 else hint=(u.branch?r[6+u.branch]:r[0])+'　'+skillName
 if(missing)hint+=' <strong class="shortage">あと'+missing+'コイン</strong>'
 body+='<div class="minor hintLine">'+hint+'</div><div class="row">'
 if(moving)body+=btn('cancel','やめる')
 else if(u){
 if(!locked)body+=btn('move','移動'+(cost?' '+cost:''))
 if(u.lv<3&&!locked)body+=btn('up',(u.lv===1?'強化 ':'進化 ')+cash+price(u),'',b.coins<price(u))
 else body+=btn('info','詳細')
 }
 if(prep)body+=btn('wave',autoTime?'開始 '+Math.ceil(autoTime):'第'+(b.wave+1)+'波 開始','hot big',!b.hero.length)
 else if(u)body+=btn('skill',ready?'✦ 連携技':'必殺技',u.gauge>=100?'hot':'',u.gauge<100||!b.foes.length||!!banner)
 else body+=btn('info','特技を見る')
 if(ready&&!details&&!prep&&!moving&&!banner){
 let cards='<div class="artpair">'+portrait(q.p[0],9)+portrait(q.p[1],15)+'</div>'
 let bar='<div class="duoinfo"><div class="line"><b>連携技</b><small>'+names[q.p[0]]+' × '+names[q.p[1]]+'</small></div><div class="title">'+q.p[2]+'</div><div class="row">'+btn('skill','✦ 連携を発動','hot',!b.foes.length)+btn('details','詳細')+'</div></div>'
 patch('dock',deck+'<div class="detail duo">'+cards+bar+'</div>');return
 }
 patch('dock',deck+'<div class="detail">'+body+'</div></div>')
}
function select(i){
 clearGesture();chosen=i;rangeOn=true;moving=false
 details=highTile(land(b),unitAt(b,i)?.pad)
 hud()
}
function place(p){
 if(unitAt(b,chosen)&&!moving){toast('「移動」を押してから移動先を選択');return}
 if(deploy(b,chosen,p)){
  const v=unitAt(b,chosen)
  if(highTile(land(b),v.pad))HighGround.arrive(v,moving&&b.state==='fight')
  else fx('burst',v.x,v.y,colors[v.i],42)
  details=highTile(land(b),v.pad);tone('up');moving=false;rangeOn=true;persist();hud()
 }else toast(b.mode==='puzzle'&&b.wave?'戦闘開始後は配置が固定です':'コインが足りません')
}
// Pointer coordinates are converted exactly once, including on a mirrored stage.
let hoverCell=-1,gesture=null
function hover(n){
 if(hoverCell===n)return
 hoverCell=n
 // Update the dock on the same frame as the range circle, even on a quick swipe.
 if(view==='battle'&&b&&(moving||!unitAt(b,chosen)))uiTick=-1
}
function pointerCell(e){
 const r=canvas.getBoundingClientRect()
 return cellAt((e.clientX-r.left)*COLS*TILE/r.width,(e.clientY-r.top)*ROWS*TILE/r.height,!!b?.mirror)
}
function chooseCell(n,dragged){
 if(!b||!modal.hidden||finished||banner||n<0)return
 const map=land(b),p=map.padByCell[n],existing=b.hero.find(u=>u.pad===p)
 if(existing){
  if(dragged||moving&&existing.i!==chosen){toast('このマスには仲間がいます');return}
  select(existing.i);return
 }
 if(b.mode==='puzzle'&&b.wave){rangeOn=false;return}
 if(p>=0){place(p);return}
 if(!unitAt(b,chosen)||moving){
  toast(n===map.goal?'お城には置けません':map.road.has(n)?'道には置けません':map.water.includes(n)?'水辺には置けません':'枠のあるマスを選んでください')
 }else rangeOn=false
}
function clearGesture(){
 hover(-1);gesture=null
}
canvas.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!modal.hidden||view!=='editor'&&(!b||finished||banner))return
 const n=pointerCell(e)
 if(!isCell(n))return
 e.preventDefault();canvas.setPointerCapture(e.pointerId)
 gesture={id:e.pointerId,view,start:n,chosen,moving}
 hover(n)
 if(view==='editor')editCell(n,true)
})
canvas.addEventListener('pointermove',e=>{
 if(!e.isPrimary||!modal.hidden)return
 let n=pointerCell(e)
 if(n===hoverCell)return
 hover(n)
 if(gesture?.id===e.pointerId&&view==='editor'&&isCell(n))editCell(n,false)
})
canvas.addEventListener('pointerup',e=>{
 if(!gesture||gesture.id!==e.pointerId)return
 const action=gesture,n=pointerCell(e)
 clearGesture()
 if(action.view!==view||!modal.hidden)return
 if(view==='editor'){savePlan();return}
 if(action.chosen===chosen&&action.moving===moving)chooseCell(n,action.start!==n)
})
canvas.addEventListener('pointerleave',()=>hover(-1))
for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
 if(gesture?.id===e.pointerId){clearGesture();if(view==='editor')savePlan()}
})
window.addEventListener('blur',clearGesture)


function improve(path){
 let u=unitAt(b,chosen);if(!u||u.lv===3||b.coins<price(u))return
 let r=roles[chosen]
 if(u.lv===2&&!path){sheet(title('進化先を選択',cash+price(u))+btn('branch:1',r[7]+'　攻撃力 ＋46%','full hot')+btn('branch:2',r[8]+'　射程 ＋46・連射','full blue')+btn('close','キャンセル','full'));return}
 if(upgrade(b,u,path)){fx('burst',u.x,u.y,gold,64);tone('up');persist();hud();close()}
}
function skill(){
 let u=unitAt(b,chosen)
 if(!u||u.gauge<100||banner||!b.foes.length)return
 let links=linked(b,chosen).filter(q=>q.a.gauge>=100&&q.z.gauge>=100)
 if(!links.length){unleash(b,chosen,-1,fx);return}
 sheet(title('星の連携')+links.map(({p,k})=>'<div class="tile"><div class="row">'+portrait(p[0],9)+portrait(p[1],9)+'<div><h3>'+p[2]+'</h3><small>'+skillDescription(p[3])+'</small></div></div>'+btn('cast:'+k,'✧　連携を発動　✧','full hot')+'</div>').join('')+btn('cast:-1',roles[chosen][5]+'（単独）','full')+btn('close','戻る','full'))
}
function pauseMenu(){
 if(!b||finished)return
 persist()
 sheet(title('一時停止',levelName(b.l)+'　'+modes[b.mode])+'<div class="row">'+portrait(chosen,9)+'<p>'+worldNames[b.w]+'<br>'+(b.custom&&b.w===0?'手づくりの道に高台はありません':rules[b.w])+'</p></div><p>得点 '+b.score+'　撃破 '+b.kills+'　最高連続 '+b.best+'</p>'+btn('close','再開','hot full')+btn('auto','次の波を自動開始　'+(b.auto?'オン':'オフ'),'full')+'<div class="tabs">'+btn('sound','効果音 '+(save.sound?'オン':'オフ'))+btn('help','遊び方')+'</div>'+showMode()+btn('restart','最初からやり直す','full')+btn('home','中断してホームへ','full')+btn('backPM','中断して本編へ','full'))
}
function finish(){
 if(finished)return;finished=true;save.run=null;let s=b.win?(b.hits===0?3:b.hp>=10?2:1):0,reward=0,join=''
 if(b.win&&['story','hard'].includes(b.mode)){
 let rec=b.mode==='hard'?save.hard:save.stars,first=!rec[b.l]
 rec[b.l]=Math.max(s,rec[b.l]||0);reward=first?28+s*4:6+s
 if(b.mode==='story'){save.progress=Math.max(save.progress,b.l+1);if(first&&b.l%10===9&&b.w<6)join=names[b.w+6]+' が仲間になった！'}
 }else if(b.win&&b.mode!=='free'){reward=15;if(b.mode==='tower')save.tower=Math.max(save.tower,b.l+1)}
 if(b.mode!=='free'){
 let list=save.scores[rankKey(b)]||[]
 list.push([b.score,b.l,b.wave,Date.now()]);save.scores[rankKey(b)]=list.sort((a,b)=>b[0]-a[0]).slice(0,10)
 for(let k in save.scores)if(k.startsWith('daily')&&Number(k.slice(5))<dayNumber()-14)delete save.scores[k]
 }
 save.dust+=reward;persist();tone(b.win?'win':'boss')
 let next=b.win&&((b.mode==='story'&&b.l<119)||(b.mode==='tower'&&b.l<29)||(b.mode==='hard'&&b.l+1<save.progress))
 sheet('<div class="center"><h2>'+(b.win?'防衛成功！':b.mode==='endless'?'防衛記録':'拠点が陥落…')+'</h2><div class="gold" style="font-size:7cqw">'+('★'.repeat(s)+'☆'.repeat(3-s))+'</div>'+b.team.slice(0,4).map(i=>portrait(i,b.win?15:19)).join('')+'<p>'+modes[b.mode]+'　'+levelName(b.l)+'　 第'+b.wave+'波<br>'+b.kills+'体撃破　'+b.best+' 連続　'+b.score+' pt</p><b>'+(reward?'星のかけら ＋'+reward:'')+'</b><p>'+join+(b.win&&b.l===119&&b.mode==='story'?'十二の星は、ふたたび王国の空へ。<br>探偵団の冒険は、これからも続く。':!b.win?'曲がり角の内側に範囲攻撃の仲間を置こう。':'')+'</p></div>'+(next?btn('new:'+(b.l+1)+':'+b.mode,'次へ　›','hot full'):'')+btn('new:'+b.l+':'+b.mode,'もう一度','full')+btn('home','ホームに戻る','full'))
}
let prevSound=0
function tone(which){
 if(!save.sound||!soundCtx)return
 const ctx=soundCtx,t=ctx.currentTime
 if(['shot','ice','slash','impact'].includes(which)&&t-prevSound<.12)return
 prevSound=t
 const [freq,end,len,volume]=({warn:[340,101,.23,.022],impact:[128,32,.27,.044],ice:[1620,660,.22,.017],slash:[750,90,.13,.019],up:[410,1060,.17,.045],skill:[240,1440,.5,.062],shot:[610,290,.06,.014],kill:[1100,1700,.078,.015],boss:[170,51,.48,.08],leak:[250,120,.24,.055],win:[350,1750,.7,.045]})[which]
 let o=ctx.createOscillator(),v=ctx.createGain()
 o.type=which==='boss'?'triangle':'sine';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 v.gain.setValueAtTime(.00001,t);v.gain.exponentialRampToValueAtTime(volume,t+.01);v.gain.exponentialRampToValueAtTime(.00001,t+len);o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+len)
}
function unlock(){try{if(save.sound){soundCtx??=new (window.AudioContext||window.webkitAudioContext)();if(soundCtx.state==='suspended')soundCtx.resume()}}catch{}}
function wave(){if(b&&startWave(b)){clearGesture();moving=false;rangeOn=false;autoTime=0;notice={title:'WAVE　'+b.wave,time:1.1};hud();persist()}}
function download(){
 let a=document.createElement('a'),src=URL.createObjectURL(new Blob([JSON.stringify(save)],{type:'application/json'}));a.download='Pocket-Defense-save.json';a.href=src;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(src),30000)
}
$('file').onchange=async e=>{
 let f=e.target.files?.[0];e.target.value='';if(!f)return
 try{if(f.size>1e6)throw Error('size');queueImport=clean(JSON.parse(await f.text()));sheet(title('データを復元')+'<p>現在の記録をクリア済み '+queueImport.progress+'面のデータで上書きしますか？</p>'+btn('confirmImport','復元する','full hot')+btn('close','やめる','full'))}catch{toast('セーブ形式を確認してください')}
}
document.addEventListener('pointerdown',e=>{if(e.target.closest('#dock,#head'))holding=true})
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>{holding=false})
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-a]');if(!el||el.disabled)return
 let [act,id,sub]=el.dataset.a.split(':'),i=Number(id),j=Number(sub);unlock()
 switch(act){
 case 'editor':openEditor();break
 case 'edit':editAction(id);break
 case 'bring':save.team=[...new Set([...visitors,...save.team])].slice(0,8);save.visitors=[...new Set([...save.visitors,...visitors])];persist();party();toast('編成を更新しました');break
 case 'backPM':if(host)host.leave();else location.assign('../');break
 case 'show':save.show=(save.show+1)%3;persist();if(b)pauseMenu();else settings();break
 case 'home':home();break
 case 'close':close();break
 case 'settings':settings();break
 case 'help':help();break
 case 'audio':case 'sound':save.sound=!save.sound;unlock();tone('up');persist();if(b)pauseMenu();else settings();break
 case 'export':download();break
 case 'import':$('file').click();break
 case 'confirmImport':if(queueImport){save=queueImport;save.visitors=[...new Set([...save.visitors,...visitors])];queueImport=null;persist();home();toast('復元しました')}break
 case 'start':case 'new':start(i,sub,act==='new');break
 case 'resume':if(save.run)openBattle(save.run);break
 case 'worlds':worldSelect(id);break
 case 'levels':levels(i,sub);break
 case 'party':party();break
 case 'profile':profile(i);break
 case 'train':{let cost=8*(save.lv[i]+1);if(owned(save,i)&&save.lv[i]<10&&save.dust>=cost){save.dust-=cost;save.lv[i]++;tone('up');persist();party();profile(i)}}break
 case 'style':save.style[i]=(save.style[i]+1)%4;persist();profile(i);break
 case 'swap':swap(i);break
 case 'change':{let p=save.team.indexOf(i);if(p<0)save.team[save.team.indexOf(j)]=i;else save.team[p]=j;persist();party()}break
 case 'town':town();break
 case 'build':{let cost=25*(1+save.boost[i]);if(save.dust>=cost&&save.boost[i]<5){save.dust-=cost;save.boost[i]++;tone('up');persist();town()}}break
 case 'pick':if(Date.now()>=save.harvest){save.harvest=Date.now()+1800000;save.dust+=8;tone('up');persist()}town();break
 case 'ach':achievements();break
 case 'claim':if(!save.ach[i]&&goals[i][1](save)){save.ach[i]=1;save.dust+=30;persist();achievements()}break
 case 'book':book(id,j||0);break
 case 'extra':extra();break
 case 'rank':ranks(id);break
 case 'speed':save.speed=save.speed%3+1;hud();persist();break
 case 'pause':pauseMenu();break
 case 'auto':b.auto=!b.auto;autoTime=b.auto&&b.state==='prep'?5:0;persist();pauseMenu();break
 case 'restart':sheet(title('やり直しますか？')+'<p>この戦闘を最初からやり直します。</p>'+btn('new:'+b.l+':'+b.mode,'やり直す','full hot')+btn('pause','やめる','full'));break
 case 'wave':wave();break
 case 'select':select(i);break
 case 'details':details=true;hud();break
 case 'move':moving=true;rangeOn=true;hud();break
 case 'cancel':moving=false;hud();break
 case 'up':improve(0);break
 case 'branch':improve(i);break
 case 'info':{let r=roles[chosen],u=unitAt(b,chosen),s=u?power(b,u):null;sheet(title(names[chosen])+portrait(chosen,10)+'<p>'+r[0]+'　攻撃 '+(s?s.atk:r[2])+'　射程 '+(s?s.range:r[4])+(u&&highTile(land(b),u.pad)?'　'+highHint():'')+'<br>「'+r[5]+'」'+skillDescription(r[6])+'</p>'+btn('close','戻る','full'))}break
 case 'skill':skill();break
 case 'cast':close();unleash(b,chosen,i,fx);hud();break
 }
})
function loop(ms){
 requestAnimationFrame(loop)
 let dt=Math.min(.1,(ms-last)/1000)
 if(dt<.015||document.hidden)return
 last=ms
 if(!modal.hidden)return
 now+=dt
 if(view==='home'){paintHome(now);return}
 if(view==='editor'){paintEditor(now);return}
 if(!b||finished)return
 if(banner){banner.t+=dt;if(!banner.hit&&banner.t>=banner.d*.56){banner.hit=true;tone('impact');if(save.show!==2)shake=.24}if(banner.t>=banner.d){fx('burst',280,330,banner.c,210);banner=null}}
 else if(b.state==='fight'){
 accum+=dt*save.speed
 while(accum>=1/60&&b.state==='fight'){tick(b,1/60,fx);accum-=1/60}
 if(b.state==='prep'){if(b.mode==='boss'){let w=b.wave;b.w=w;b.map=maps[w];image('t'+b.map);setLayout(b);describeBattlefield()}autoTime=b.auto?5:0;persist();hud()}
 if(b.state==='over'){paintBattle(b,now,dt);finish();return}
 if(now-lastSave>3){persist();lastSave=now}
 }else if(autoTime>0&&!gesture){autoTime-=dt;if(autoTime<=0)wave()}
 if(now-uiTick>.18){hud();uiTick=now}
 paintBattle(b,now,dt)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&b&&!finished){persist();if(modal.hidden&&b.state==='fight')pauseMenu()}})
window.addEventListener('pagehide',()=>{if(b&&!finished)persist()})
;['m1','t0','forts','foes'].forEach(image)
liveCast.atlas.decode().then(portraits).catch(()=>toast('本編の画像を再読み込みしてください'))
window.defenseSuspend=()=>{if(b&&!finished)save.run=b;persist();soundCtx?.close()}
home();if(badSave)toast('保存情報を確認できませんでした')
requestAnimationFrame(loop)
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(reg=>offline=reg.scope===new URL('./',location.href).href).catch(()=>{})

