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

// Centerlines are shared by navigation, drawing, damage effects and save migration.
const routeNames=['星のつづら折り','星環の渦','双子の街道','迷いの回廊','水門と五つの橋','二階の渡り廊下','三重の城壁','交替の分かれ道']
const switchback=[[70,-24],[70,69],[486,69],[486,191],[70,191],[70,313],[486,313],[486,435],[70,435],[70,568],[280,568],[280,612]]
const spiral=[[56,-24],[56,615],[502,615],[502,68],[176,68],[176,478],[380,478],[380,196],[280,196],[280,280]]
const forks=[[62,-24],[62,55],[221,55],[221,161],[62,161],[62,269],[280,269],[280,370],[492,370],[492,478],[65,478],[65,608],[292,608]]
const labyrinth=[[58,-25],[58,270],[170,270],[170,66],[375,66],[375,260],[486,260],[486,372],[70,372],[70,585],[191,585],[191,479],[392,479],[392,606],[480,606]]
const bridges=[[95,-20],[95,90],[461,90],[461,235],[95,235],[95,382],[461,382],[461,532],[95,532],[95,635],[296,635]]
const cross=[[74,-25],[74,103],[350,103],[350,360],[77,360],[77,230],[486,230],[486,503],[79,503],[79,619],[316,619]]
const keep=[[494,-24],[494,91],[61,91],[61,218],[494,218],[494,340],[61,340],[61,473],[494,473],[494,614],[296,614]]
const gates=[[70,-24],[70,77],[490,77],[490,195],[71,195],[71,322],[280,322],[280,444],[489,444],[489,574],[280,574],[280,622]]
const designs=[switchback,spiral,forks,labyrinth,bridges,cross,keep,gates]
function rounded(pts,r){
 let out=[pts[0]]
 for(let i=1;i<pts.length-1;i++){
  let [x,y]=pts[i],near=([a,b])=>[x+Math.sign(a-x)*r,y+Math.sign(b-y)*r]
  let [a,b]=near(pts[i-1]),[c,d]=near(pts[i+1])
  for(let j=0;j<=6;j++){let t=j/6,u=1-t;out.push([u*u*a+2*t*u*x+t*t*c,u*u*b+2*t*u*y+t*t*d])}
 }
 return out.concat([pts.at(-1)])
}
function lane(pts,r){
 let line=rounded(pts,r),len=0,seg=line.slice(1).map(([x,y],i)=>{let [a,b]=line[i],l=Math.hypot(x-a,y-b);len+=l;return {a,b,dx:x-a,dy:y-b,l,end:len}})
 return {line,len,seg}
}
function at(map,d){
 let lo=0,hi=map.seg.length-1
 while(lo<hi){let n=(lo+hi)>>1;if(map.seg[n].end<d)lo=n+1;else hi=n}
 let s=map.seg[lo],p=Math.max(0,Math.min(1,1-(s.end-d)/s.l))
 return [s.a+p*s.dx,s.b+p*s.dy,s.dx<0]
}
function ground(kind){
 let points=designs[kind],r=[34,34,26,16,30,24,17,31][kind],paths=[lane(points,r)],castle=points.at(-1)
 if(kind===2)paths.push(lane([...points.slice(0,6).map(([x,y])=>[560-x,y]),...points.slice(6)],r))
 if(kind===7)paths.push(lane([...points.slice(0,7),...points.slice(7).map(([x,y])=>[560-x,y])],r))
 let candidates=[],pads=[],sample=paths.flatMap(p=>Array.from({length:Math.ceil(p.len/14)},(_,k)=>at(p,14*k)))
 for(let y=92;y<654;y+=9)for(let x=36;x<530;x+=9){
  if(Math.abs(x-castle[0])<93&&Math.abs(y-castle[1])<91)continue
  if(kind===4&&Math.abs(x-280)<44)continue
  let nearest=Infinity,reach=0
  for(let [a,b] of sample){
   let d=(x-a)**2+(y-b)**2;nearest=Math.min(d,nearest);if(d<154**2)reach++
  }
  if(nearest>43**2&&nearest<125**2)candidates.push({x,y,score:reach*.7-Math.abs(Math.sqrt(nearest)-64)*.6})
 }
 for(let [x,y] of [[266,160],[267,380],[156,380],[399,260],[144,240],[405,145],[156,146],[390,387]]){
  let choices=candidates.filter(q=>pads.every(([a,b])=>Math.hypot(q.x-a,q.y-b)>78))
  choices.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)-(a.score-b.score)*.6)
  if(choices.length)pads.push([choices[0].x,choices[0].y])
 }
 candidates.sort((a,b)=>b.score-a.score)
 for(let gap of [85,74,65,58])for(let {x,y} of candidates){
  if(pads.length<26&&pads.every(([a,b])=>Math.hypot(x-a,y-b)>gap))pads.push([x,y])
 }
 return {...paths[0],paths,pads,castle,kind}
}
const grounds=designs.map((_,i)=>ground(i))
const layoutFor=(l,mode)=>mode==='free'?[0,1,2,3,4,5,6,7,2,5,1,6][zone(l)]:l===0?0:(l%10+zone(l)*3)%8
const land=b=>grounds[b.layout]
const pathFor=(b,m)=>land(b).paths[m.lane||0]||land(b)
function setLayout(b){
 b.layout=layoutFor(b.l,b.mode)
 if(b.mode==='boss')b.layout=b.w%8
 for(let u of b.hero)[u.x,u.y]=land(b).pads[u.pad]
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

