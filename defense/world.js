'use strict';
const names='モモ ルナ こゆき ひばね ちはや つむぎ リゼ そういち よい ゆのすけ きよめび こはく シオン リク カナタ レイ かえで ベル'.split(' '),
colors=['#ff91af','#c194ff','#75e5ff','#ff8946','#9ceea6','#ffbfdf','#acc9ff','#ffd781','#c99cff','#70c6ff','#69efcf','#fff7be','#d89bff','#93d6ff','#ffca70','#6aefda','#ff9060','#ff9ec7'],
// Passive ability, cost, power, attack delay, range, special, effect, class choices
roles=[
 ['星の連射',60,18,.51,164,'星降る夜','全体に星の雨','流星術士','星の賢者'],
 ['範囲魔法',90,43,1.1,175,'メテオストーム','全体に大ダメージ','紅蓮の魔女','月光の魔女'],
 ['氷で減速',65,18,.8,153,'絶対零度','敵を4秒凍結','氷晶の狩人','氷雪の守護獣'],
 ['炎上',80,24,.82,164,'不死鳥の炎','全体を焼き尽くす','朱雀','太陽鳥'],
 ['味方を鼓舞',85,20,.79,144,'神聖結界','拠点HPを5回復','護法巫女','神楽巫女'],
 ['高速の爪',55,12,.24,116,'千本ねこ爪','先頭の敵に大打撃','黒猫忍者','白猫忍者'],
 ['砲台の二連撃',95,18,.74,181,'巨大からくり砲','敵の装甲を破壊','重砲技師','時計技師'],
 ['押し戻す',65,48,.89,110,'大地一閃','全体を押し戻す','拳聖','剣聖'],
 ['人形で拘束',75,27,.91,148,'百鬼人形劇','全体を拘束','幻影師','傀儡師'],
 ['水流で減速',75,21,.73,166,'大津波','全体を押し戻し回復','海王','泉の守人'],
 ['風で貫通',80,20,.67,172,'竜巻乱舞','味方を8秒加速','嵐の舞姫','風の巫女'],
 ['月の弱体化',100,37,.95,190,'月蝕の審判','全体の被ダメージ増加','月の女王','星の守護者'],
 ['紫星の導き',75,28,.74,174,'紫星の天球儀','星印で敵の防御を下げる','紫星術師','占星術師'],
 ['音の反響',80,22,.74,155,'蒼の大合奏','音波で敵を押し戻す','共鳴術師','奏者'],
 ['案内灯',85,30,.82,178,'銀河急行','敵の隠れ身を解き全体攻撃','星の車掌','夜の案内人'],
 ['風の一閃',70,34,.64,129,'翠風の十字斬り','先頭の敵に斬撃を集中','剣豪','風の剣士'],
 ['紅葉のしおり',70,23,.72,161,'千紅の舞','紅葉で敵の足を止める','紅葉姫','楓の巫女'],
 ['くまの影渡り',85,32,.85,151,'真夜中のくま劇場','影で敵を拘束し拠点を回復','影の女王','夢の人形師']
];
const pairs=[
 [2,9,'氷結地帯','全体を6秒凍結'],[3,10,'火炎旋風','猛火と風で全体攻撃'],[4,8,'影絵結界','敵を止めて拠点を回復'],[1,5,'空の追跡','全体を追撃・飛行に特効'],[6,7,'からくり要塞','全体を押し戻し硬直'],[0,11,'星月の奇跡','全体攻撃とHP回復'],[2,3,'熱衝撃','凍った敵に特効'],[1,10,'魔力暴風','全員の射程と速度が上昇'],[5,8,'分身の術','全員の連撃速度が上昇'],[4,9,'癒やしの雨','拠点HPを10回復'],[12,13,'星座の交響曲','共鳴で敵の防御を下げる'],[14,15,'疾風の夜行列車','列車が敵を押し戻す'],[16,17,'もみじの夢芝居','全体を拘束し拠点を回復']
];
const maps=[0,4,7,8,2,5,6,9,10,3,1,11]
const worldNames='ひかりのはらっぱ コンパスの森 水車の村 かずのどうくつ きせつの橋 こおりの湖 火の山 でんきの回廊 にじの泉 天空の城 月しずくの森 星の記憶の王国'.split(' ')
const rules=['高台の仲間は射程が伸びる','木もれ日の加護で攻撃が速くなる','水門が開き、敵を定期的に押し戻す','水晶の力で必殺ゲージが速くたまる','風が吹くと敵の足が速くなる','氷上では敵も味方の魔法も加速する','溶岩が定期的に全ての敵を焼く','雷が周期的に先頭の敵を止める','各波の終わりに拠点を2回復','翼を持つ敵が速く飛ぶ','月光の間、敵が姿を隠す','星の力で敵が周期的に加速する']
const tales=['空から落ちた星のかけら。草むらに、小さな足あとが続いているよ。','方位磁石がぐるぐる回ってる。あの大樹が呼んでいるのかな。','止まった水車を回せば、水門を開けるはず！','壁の数字は星の数だ。結晶を守って光を取り戻そう。','橋のたもとの赤い葉っぱに、星の模様があるよ。','凍った湖の下に王国の地図が眠っているみたい。','山の向こうに光るのは、星を溶かす炉だ！','眠っていた機械が動き出した。雷を味方につけよう。','泉に映った虹の先に、空へ続く階段を見つけたよ。','雲の上まで来たね。羽ばたく音が聞こえたら気をつけて。','最後の道しるべは月の光。消える足あとを見逃さないで。','探偵団のみんなが集めた星を、王国の空へ返そう！']
const mobNames='しずくスライム ふたごスライム コウモリ ゴブリン 岩ゴーレム 盗賊ネズミ ゴースト 毒キノコ 盾の騎士 モグラ 星術師 時計ウサギ 飛竜 ミミック 鉄カブト 火のキツネ 王冠スライム 古樹の主 河童の大将 水晶巨兵 紅葉の九尾 氷の女王 溶岩の巨人 雷獣 虹の大蛇 天空竜 月影の魔女 星喰いの魔王 白銀の騎士 不死鳥 海月姫 鬼将軍'.split(' ')
const traits=['群れでやって来る','倒すと二体に分裂','飛行・速い','駆け足で突進','とても頑丈','突破するとコインを盗む','ときどき姿を隠す','周囲の仲間を毒で減速','攻撃を軽減','地中を移動','近くの魔物を回復','周囲の魔物を加速','飛行・炎に強い','倒すとコインが多い','硬い装甲で攻撃を軽減','炎上を無効化']
const modes={story:'物語',hard:'ハード',endless:'無限防衛',daily:'日替わり',puzzle:'パズル防衛',tower:'試練の塔',boss:'ボス連戦',free:'自由演習'}

// A0..H9. Paths, targets and taps share one coordinate system.
// The first two pads are the opening team. Pads 3 and 5 are the two high tiles.
const COLS=8,ROWS=10,TILE=70,CELLS=COLS*ROWS
const col=n=>n%COLS, row=n=>Math.floor(n/COLS)
const center=n=>[(col(n)+.5)*TILE,(row(n)+.5)*TILE]
const isCell=n=>Number.isInteger(n)&&n>=0&&n<CELLS
const adjacent=(a,z)=>Math.abs(col(a)-col(z))+Math.abs(row(a)-row(z))===1
function cellAt(x,y,mirror=false){
 if(!(x>=0&&x<COLS*TILE&&y>=0&&y<ROWS*TILE))return -1
 const c=Math.floor(x/TILE)
 return Math.floor(y/TILE)*COLS+(mirror?COLS-1-c:c)
}
const routeNames=['星のつづら折り','星環の渦','双子の街道','迷いの回廊','水門と五つの橋','二階の渡り廊下','三重の城壁','交替の分かれ道','手づくりの道']
const layouts=[
 {roads:['B0 B1 G1 G3 C3 C5 F5 F7 B7 B9 E9'],
  sites:'D2 D4 C6 F4 C2 F2 B4 E6  B2 E2 B3 E4 G4 B5 B6 D6 G7 C8 D8 E8 F8 G8 C0 D0 E0 F0',
  water:'G5 G6'},
 {roads:['A0 A8 H8 H1 C1 C6 F6 F3 E3'],
  sites:'D2 D5 B4 G4 B2 F2 B6 E5  B1 B3 B5 B7 E2 G2 D3 G3 D4 E4 G5 G6 C7 D7 E7 F7 G7 D0'},
 {roads:['A0 A1 C1 C3 A3 A5 D5 D7 H7 H9 B9','G0 G1 E1 E3 G3 G5 D5 D7 H7 H9 B9'],
  sites:'D2 D4 C6 F4 B2 F2 C4 E6  D1 G2 D3 B4 E4 B6 F6 G6 B7 C7 B8 C8 D8 E8 F8 G8 C0 E0'},
 {roads:['A0 A4 C4 C1 F1 F4 H4 H6 B6 B8 F8 F9'],
  sites:'D2 D5 C5 F5 B3 G2 E3 E7  B1 B2 G1 E2 D3 G3 D4 E4 B5 E5 G5 C7 D7 F7 G7 G8 C0 D0'},
 {roads:['B0 B1 G1 G3 A3 A5 G5 G7 B7 B9 F9'],
  sites:'E2 C4 C6 F4 C2 F2 B4 E6  B2 E4 G4 B6 F6 C8 E8 F8 G8 C0 E0 F0 G0 A2 H3 A6 H6 H7',
  water:'D0 D2 D4 D6 D8',bridges:'D1 D3 D5 D7 D9'},
 {roads:['B0 B1 E1 E5 B5 B3 G3 G7 B7 B9 E9'],
  sites:'D2 D4 C6 F4 C4 F2 B2 E6  F1 G1 C2 G2 F5 B6 D6 F6 C8 D8 E8 F8 G8 C0 D0 E0 A3 A4',
  bridges:'E3'},
 {roads:['G0 G4 E4 E1 B1 B6 G6 G8 C8 C9'],
  sites:'D2 E5 C5 F3 C3 F2 C2 D7  F1 D3 C4 D4 D5 F5 G5 B7 C7 E7 F7 B8 C0 D0 E0 A3 A4 E9',
  gates:'G2 B3 G7'},
 {roads:['B0 B1 G1 G3 B3 B5 D5 D6 G6 G9 D9','B0 B1 G1 G3 B3 B5 D5 D6 A6 A9 D9'],
  sites:'D2 E5 C4 F4 C2 F2 B7 F7  B2 E2 D4 E4 G4 F5 G5 C7 D7 E7 B8 C8 D8 E8 F8 C0 D0 E0'}
]
function parseTiles(s){
 return s?s.split(/\s+/).map(k=>k.charCodeAt(0)-65+COLS*Number(k[1])):[]
}
// Expand straight sections explicitly. A crossing may be visited from two directions.
function routeCells(s){
 const [first,...rest]=parseTiles(s),cells=[first]
 for(let n of rest){
  let a=cells.at(-1)
  if(col(a)!==col(n)&&row(a)!==row(n))throw Error('Diagonal path')
  const step=(col(a)===col(n)?COLS:1)*Math.sign(n-a)
  while(a!==n){a+=step;cells.push(a)}
 }
 return cells
}
function lane(cells){
 const line=cells.map(center)
 line.unshift([line[0][0],-TILE/2])
 return {cells,line,len:cells.length*TILE}
}
function at(path,d){
 const pos=Math.max(0,Math.min(path.cells.length,d/TILE))
 const i=Math.min(path.cells.length-1,Math.floor(pos)),[x,y]=path.line[i],[a,z]=path.line[i+1]
 return [x+(a-x)*(pos-i),y+(z-y)*(pos-i),a<x]
}
function ground(kind,routes,sites,water=[],bridges=[],gates=[]){
 const paths=routes.map(lane),goal=routes[0].at(-1),castle=center(goal)
 const road=new Set(routes.flat()),padByCell=Array(CELLS).fill(-1)
 const pads=sites.map((n,i)=>{
  if(!isCell(n)||road.has(n)||water.includes(n)||padByCell[n]!==-1)throw Error('Invalid site '+kind+' / '+n)
  padByCell[n]=i
  return center(n)
 })
 return {...paths[0],kind,paths,goal,castle,road,sites,pads,padByCell,water,bridges,gates}
}
const grounds=layouts.map(({roads,sites,water,bridges,gates},kind)=>
 ground(kind,roads.map(routeCells),parseTiles(sites),parseTiles(water),parseTiles(bridges),parseTiles(gates)))
const layoutFor=(l,mode)=>mode==='free'?[0,1,2,3,4,5,6,7,2,5,1,6][zone(l)]:l===0?0:(l%10+zone(l)*3)%8
const customBoards=new WeakMap()
const land=b=>customBoards.get(b)||grounds[b.layout]
const pathFor=(b,m)=>land(b).paths[m.lane||0]||land(b)
const highTile=(map,p)=>map.kind!==8&&(p===3||p===5)
const allCells=Array.from({length:CELLS},(_,n)=>n)
function validRoute(cells,blocked=[],finished=true){
 return Array.isArray(cells)&&Array.isArray(blocked)&&cells.length+blocked.length<CELLS&&
  new Set([...cells,...blocked]).size===cells.length+blocked.length&&blocked.every(isCell)&&
  cells.every((n,i)=>isCell(n)&&(i?adjacent(n,cells[i-1]):row(n)===0))&&
  (!finished||row(cells.at(-1))===ROWS-1)
}
function setLayout(b){
 if(b.custom){
  if(b.mode!=='free'||!validRoute(b.custom,b.blocked))throw Error('Invalid practice route')
  b.layout=8
  customBoards.set(b,ground(8,[b.custom],allCells.filter(n=>!b.custom.includes(n)&&!b.blocked.includes(n))))
 }else b.layout=b.mode==='boss'?b.w%8:layoutFor(b.l,b.mode)
 for(let u of b.hero)[u.x,u.y]=land(b).pads[u.pad]
}

// Before the grid, heroes were saved at their feet and each of the two map
// revisions measured path progress in its own pixel coordinates.
function migrateBoard(r,firstRelease){
 const oldLen=firstRelease?
  [1013,950,942,1108,994,1029,1029,1108,961,990,943,1014][r.map]:
  [2380.319,2934.255,1924.915,2425.666,2217.018,2423.614,2509.643,1993.761][r.layout]
 const map=land(r),used=new Set(),target=new Map()
 for(const u of r.hero){
  let best=Infinity,pad=-1
  for(let [k,[x,y]] of map.pads.entries()){
   if(used.has(k))continue
   let penalty=highTile(map,k)===highTile(map,u.pad)?0:2000
   let score=penalty+Math.hypot(x-u.x,y+23-u.y)
   if(score<best){best=score;pad=k}
  }
  if(pad<0)throw Error('Saved position')
  used.add(pad)
  target.set(u.x+','+u.y,map.pads[pad])
  u.pad=pad;u.move=0;u.cast=0;delete u.from
 }
 for(let m of r.foes){
  if(firstRelease)m.lane=0
  const path=pathFor(r,m)
  m.d=Math.max(0,Math.min(1,m.d/oldLen))*path.len
  const aim=target.get(m.tx+','+m.ty)
  if(aim)[m.tx,m.ty]=aim
 }
}


const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const heroLevel=(save,i)=>1+(save.lv[i]||0)
const dayNumber=()=>Math.floor((Date.now()+32400000)/86400000)
const levelName=l=> (1+Math.floor(l/10))+'-'+(l%10+1)
const zone=l=>Math.floor(l/10)
const rankKey=b=> b.mode==='daily'?'daily'+b.day:b.mode
const foeName=m=>mobNames[m.id]+(['','・疾風','・鋼','・星影'][m.tier]||'')
const dist=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y)
const rewardAt=[6,7,8,9,10,11]
function fresh(){return {v:1,progress:0,lv:Array(18).fill(0),team:[0,1,2,3,4,5,12,15],show:0,hard:{},stars:{},dust:0,found:{},link:{},scores:{},run:null,train:0,style:Array(18).fill(0),boost:[0,0,0],sound:false,speed:1,tower:0,harvest:0,fruits:0,ach:{},daily:0}}
function owned(save,i){return save.visitors?.includes(i)||i<6||i>=12||save.progress>=(i-5)*10}
function stars(save){return Object.values(save.stars).reduce((a,b)=>a+b,0)}
function predict(b){return wavePlan(b,b.wave+1)}

