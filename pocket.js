// Pocket Mystery • 星を追う探偵団
'use strict';
window.Pocket=(()=>{
 const boots=[],setup=[],gates=[],actions=[],layers=[],jobs=[],pages=[],badges=[],marks=[];
 const $=id=>document.getElementById(id), keys=['mv_explore1','mv_room2','mv_dress1','mv_photos1','mv_detective'];
 let book,modal,body,bar,route=[],tipTimer,pin,tx,ty,walking=false;
 const name=()=>AREAS[AREA].name;
 const el=(tag,txt,cl)=>{let n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cl)n.className=cl;return n};
 function put(t,c='line',p=body){let n=el('div',t,c);p.append(n);return n}
 function row(p=body){return put(null,'pm-row',p)}
 function btn(t,fn,p=body,c=''){let n=el('button',t,c);n.type='button';n.onclick=fn;p.append(n);return n}
 function tip(t){let n=$('pmtip');n.textContent=t;n.hidden=false;clearTimeout(tipTimer);tipTimer=setTimeout(()=>n.hidden=true,2800)}
 function save(){
  try{localStorage.setItem(SK('mv_detective'),JSON.stringify(book));return true}
  catch(e){tip('保存容量が不足しています。写真を減らしてね');return false}
 }
 function stop(){route=[];if(walking)dir={x:0,y:0};walking=false}
 function close(){modal.close()}
 function view(t,back=home){stop();stickUp();bar.replaceChildren();body.replaceChildren();
  if(back)btn('‹ 戻る',back,bar);bar.append(el('strong',t));btn('閉じる',close,bar);
  if(!modal.open)modal.showModal();modal.scrollTop=0;return body}
 function home(){view('星あかりの探偵手帳',null);
  put('FILE '+String(SLOT).padStart(2,'0')+'　✦　'+name(),'pm-caption');
  for(const fn of badges)fn();
  const grid=put(null,'pm-grid');for(const [s,f] of pages)btn(s,f,grid);
  if(book.history.length)put('最近の会話　'+book.history.at(-1),'pm-card')
 }
 function log(t){if(!t||book.history.at(-1)===t)return;book.history=[...book.history,t].slice(-50);save()}
 function record(k,text){if(!book.clues[k]){book.clues[k]=text;save()}}
 function clues(){return {...Object.fromEntries(EX.notes.filter(k=>NOTES[k]).map(k=>NOTES[k])),...book.clues}}
 function library(fav=false){view(fav?'お気に入り':'証拠と発見');let n=0;
  for(const [t,v] of Object.entries(clues()).reverse()){let on=book.fav.includes(t);if(fav&&!on)continue;n++;let card=put(null,'pm-card');
   btn((on?'★ ':'☆ ')+t,()=>{book.fav=on?book.fav.filter(k=>k!==t):book.fav.concat(t);save();library(fav)},card,'mark');put(v,'line',card)}
  if(!n)put('調べたことがここに残るよ。☆でお気に入りに登録しよう。')}
 function board(){
  view('推理ボード');let ts=Object.keys(clues());put('関係のある証拠を２つ選ぼう。線をタップすると外せるよ。');
  let a,links=put(null,'pm-links'),list=put(null,'pm-grid');
  for(const [i,p] of book.links.entries())btn(p.join(' ━ '),()=>{book.links.splice(i,1);save();board()},links);
  for(const t of ts)btn(t,e=>{if(!a){a=t;e.currentTarget.classList.add('sel');return}if(a!==t&&!book.links.some(p=>p.includes(a)&&p.includes(t)))book.links.push([a,t]);save();board()},list)
 }
 function sketch(){
  view('自由メモ');let cv=mkCv(560,420),g=cv.getContext('2d'),down=false;cv.className='pm-pad';body.append(cv);
  function draw(){g.fillStyle='#fff8da';g.fillRect(0,0,560,420);g.fillStyle='#c6bba2';for(let i=12;i<560;i+=24)for(let j=12;j<420;j+=24)g.fillRect(i,j,2,2);
   g.lineWidth=4;g.lineCap='round';g.strokeStyle='#423258';for(let path of book.lines){g.beginPath();for(const [x,y] of path)g.lineTo(x,y);g.stroke()}}
  function line(e){let r=cv.getBoundingClientRect();book.lines.at(-1).push([Math.round((e.clientX-r.x)*560/r.width),Math.round((e.clientY-r.y)*420/r.height)]);draw()}
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);down=true;book.lines.push([]);line(e)};
  cv.onpointermove=e=>{if(down)line(e)};cv.onlostpointercapture=()=>{down=false;save()};draw();
  btn('ひとつ戻す',()=>{book.lines.pop();draw();save()});let input=el('textarea');input.placeholder='わかったこと、ためしたいこと';input.value=book.memo||'';input.maxLength=2000;input.oninput=()=>{book.memo=input.value;save()};body.append(input)
 }
 function shot(){
  if(mode!=='explore'){tip('たんけん中に撮影できます');return}
  if(book.photos.length>=8){tip('アルバムの写真を１枚整理しよう');return}
  let cv=mkCv(480,600);cv.getContext('2d').drawImage(exCv,0,0,480,600);
  book.photos.push([name(),cv.toDataURL('image/webp',.84)]);if(!save())book.photos.pop();album()
 }
 function anchor(){pin.hidden=!book.photos[book.pin];if(!pin.hidden)pin.src=book.photos[book.pin][1]}
 function album(){view('写真アルバム');btn('現在の風景を撮る　'+book.photos.length+' / 8',shot);
  book.photos.forEach(([title,url],i)=>{let card=put(title,'pm-card'),img=el('img');img.src=url;img.className='pm-pic';img.onclick=()=>img.classList.toggle('zoom');card.append(img);
   let r=row(card);btn(book.pin===i?'固定を外す':'画面に固定',()=>{book.pin=book.pin===i?-1:i;save();anchor();close()},r);
   btn('削除',()=>{if(!confirm('この写真を削除しますか？'))return;book.photos.splice(i,1);book.pin=book.pin===i?-1:book.pin>i?book.pin-1:book.pin;anchor();save();album()},r)})
 }
 function backup(){
  view('セーブの引っ越し');put('この枠の冒険・部屋・写真・手帳をまとめます。個人の写真が入るため、自分の端末だけで使ってね。');
  btn('ファイルに保存',()=>{saveEx();save();let data={v:1,items:keys.map(k=>st.get(k)),secret:shiraUnlocked(),label:JSON.parse(localStorage.mv_slotnames||'{}')[SLOT]};
   const a=el('a');a.download='PocketMystery-'+SLOT+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)});
  const input=el('input');input.type='file';input.accept='.json';input.hidden=true;body.append(input);btn('空き枠へ読み込む',()=>input.click());
  input.onchange=async()=>{let staged=[];try{
   const f=input.files[0];if(!f||f.size>6000000)throw Error();
   const safe=(k,v)=>{if(['__proto__','prototype','constructor'].includes(k)||/[<>]/.test(k)||typeof v==='string'&&(/<\/?[a-z!]|javascript:|^https?:/i.test(v)))throw Error();return v};
   const d=JSON.parse(await f.text());if(d.v!==1||d.items?.length!==keys.length)throw Error();
   const [e,r,s,p,b]=d.items.map(v=>v===null?null:JSON.parse(v,safe));
   if(!e?.f||!e.stats||!Array.isArray(e.notes)||!AREAS[e.area]||!e.order?.every(c=>ALL7.includes(c))||r&&!Array.isArray(r.items)||b&&(!Array.isArray(b.lines)||!Array.isArray(b.photos)||b.photos.some(a=>!/^data:image\/(png|webp|jpeg);base64,/.test(a[1]))))throw Error();
   const key=(i,k)=>i===1?k:k.replace('mv_','mv_s'+i+'_'),names=JSON.parse(localStorage.mv_slotnames||'{}');
   let i=1;while(i<=20&&(i===SLOT||names[i]||localStorage['pm_shiratuki_s'+i]||keys.some(k=>localStorage.getItem(key(i,k))!==null)))i++;
   if(i>20)return tip('空き枠がありません');if(!confirm('空き枠 '+i+' に復元しますか？'))return;
   function store(k,v){localStorage.setItem(k,v);staged.push(k)}
   keys.forEach((k,j)=>{if(d.items[j]!=null)store(key(i,k),d.items[j])});if(d.secret)store('pm_shiratuki_s'+i,'1');
   if(typeof d.label==='string'){names[i]=d.label.slice(0,12);localStorage.mv_slotnames=JSON.stringify(names)}
   localStorage.mv_activeslot=i;location.reload()
  }catch(e){for(const k of staged)localStorage.removeItem(k);tip('読み込めません。ファイルと空き容量を確認してね')}};
 }
 function fieldMap(big=false){
  let cv=mkCv(MW*12,MH*12),g=cv.getContext('2d');g.drawImage(mapCv||makeMap(),0,0,cv.width,cv.height);
  for(const o of OBJ)if(objOn(o)){g.fillStyle='#402341';g.fillRect(o.x*12+1,o.y*12+1,10,10);g.fillStyle=o.id==='gate'?'#72fbff':'#ffda64';g.fillRect(o.x*12+3,o.y*12+3,6,6)}
  let x=leader().x/4,y=leader().y/4;disc(g,'#fff',x,y,7);disc(g,'#e33754',x,y,5);return cv
 }
 function mapPage(){view('探検マップ');let cv=fieldMap();cv.className='pm-pad';body.append(cv);put('赤が現在地、黄色が調べられる場所、水色が出口。地面をタップして移動できます。');
  cv.onclick=e=>{let r=cv.getBoundingClientRect();close();walk((e.clientX-r.x)*MW*TS/r.width,(e.clientY-r.y)*MH*TS/r.height)}}
 function walk(x,y){
  stop();if(dlg||fly||mode!=='explore')return false;
  const L=leader(),sx=Math.floor(L.x/TS),sy=Math.floor(L.y/TS),gx=Math.floor(x/TS),gy=Math.floor(y/TS);
  const queue=[[sx,sy,[]]],seen=new Set([sx+','+sy]);let best=Infinity;
  for(const [i,j,path] of queue){let d=Math.abs(gx-i)+Math.abs(gy-j);
   if(d<best){best=d;route=path;if(!d)break}
   for(let [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=i+u,b=j+v,key=a+','+b,X=a*TS+HT,Y=b*TS+FT;
    if(seen.has(key)||!canStand(X,Y))continue;seen.add(key);queue.push([a,b,path.concat([[X,Y]])])}}
  if(best>1){route=[];tip('そこへはまだ行けないよ');return false}
  walking=route.length>0;return walking
 }
 const recipes=[['磁石の釣り竿','棒','糸','磁石'],['懐中電灯','電池','豆電球','導線'],['古地図','左の地図','右の地図']];
 function toolsPage(){view('道具袋');let g=put(null,'pm-grid');
  for(let t of ['虫眼鏡','カメラ','方位磁針','ランタン','手鏡','磁石','定規','古びた鍵',...book.made])
   btn((book.tool===t?'◆ ':'')+t,()=>{if(t==='カメラ')return shot();if(t==='古地図')return mapPage();book.tool=book.tool===t?'':t;save();close();if(book.tool)tip(t+'を使用中。もう一度選ぶと外せます')},g);
  put('工房　•　調べた場所で素材を集めよう','pm-caption');
  recipes.forEach(([t,...parts])=>{if(book.made.includes(t))return;let n=btn(t+'　'+parts.map(x=>(book.parts.includes(x)?'✓':'□')+x).join(' '),()=>{book.made.push(t);save();toolsPage();sfx('ok')});n.disabled=!parts.every(x=>book.parts.includes(x))});
  put('磁石は調査地点の方角を、定規は距離を示すよ。鍵は古い扉で使おう。','pm-card')
 }
 function loot(id){let k=AREA+':'+id;if(book.seen.includes(k))return;book.seen.push(k);
  let p=['棒','糸','磁石','電池','豆電球','導線','左の地図','右の地図'][book.parts.length];if(p){book.parts.push(p);tip('素材を発見　＋'+p)}save()}
 function hud(g,t){
  let L=leader(),cx=L.x-xcam[0],cy=L.y-xcam[1],tool=book.tool,o=nearest();
  g.save();g.textAlign='center';g.font='bold 16px sans-serif';
  if(!dlg&&!fly&&o){g.fillStyle='#432d49';g.fillRect(cx-10,cy-82,20,22);g.fillStyle='#ffe16a';g.fillText('！',cx,cy-65)}
  if(route.length){let [a,b]=route.at(-1);sym11(g,'star',a-xcam[0],b-xcam[1],10,'#ffd54f','#482548')}
  if(tool==='虫眼鏡'||tool==='手鏡'){let z=tool==='虫眼鏡'?2:1,w=104,h=76;let X=12;if(z===1){g.translate(12+2*w,0);g.scale(-1,1);X=0;w*=2;h*=2}
   let a=o?o.x*TS+24-xcam[0]:cx,b=o?o.y*TS+12-xcam[1]:cy-42;g.drawImage(exCv,4*(a-w/z/2),4*(b-h/z/2),4*w/z,4*h/z,X,60,w,h);g.strokeStyle='#fff0ac';g.strokeRect(X,60,w,h)}
  if(['ランタン','懐中電灯'].includes(tool)){let fill=g.createRadialGradient(cx,cy-30,5,cx,cy-30,tool==='ランタン'?88:156);fill.addColorStop(0,'#fff6b947');fill.addColorStop(1,'#ffde8400');g.fillStyle=fill;g.fillRect(0,0,VW,VH)}
  if(['方位磁針','磁石','磁石の釣り竿','定規','古びた鍵'].includes(tool)){
   let r=OBJ.filter(objOn).map(o=>[o.x*TS+24-L.x,o.y*TS+24-L.y]).sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))[0]||[0,0];
   let txt=tool==='方位磁針'?'↑北　→東　↓南　←西':tool==='定規'?'最寄りまで '+(Math.hypot(...r)/TS).toFixed(1)+' マス':tool==='古びた鍵'?'古びた鍵　装備中':'最寄りの印　'+'→↘↓↙←↖↑↗'[(Math.round(Math.atan2(r[1],r[0])*4/Math.PI)+8)%8];
   g.fillStyle='#261e49e8';g.fillRect(86,57,212,28);g.fillStyle='#ffe7a9';g.fillText(txt,192,77)}
  g.restore()
 }
 function register(){for(let f of setup)f()}
 function start(){
  book=Object.assign({history:[],fav:[],lines:[],clues:{},photos:[],links:[],made:[],seen:[],parts:[],pin:-1},JSON.parse(st.get('mv_detective')||'{}'));
  document.head.append(el('style',CSS));
  modal=el('dialog');modal.id='handbook';bar=put(null,'pm-head',modal);body=put(null,'pm-body',modal);
  let n=el('div');n.id='pmtip';n.hidden=true;modal.append(n);document.body.append(modal);modal.onclose=()=>document.body.append(n);modal.addEventListener('beforetoggle',e=>{if(e.newState==='open')modal.append(n)});
  pin=el('img');pin.id='pm-pin';pin.onclick=()=>pin.classList.toggle('zoom');exCv.parentNode.append(pin);anchor();
  let menu=el('div',null,'mini pm-menu');$('mtabs').after(menu);
  btn('✦ 探偵手帳',home,menu);btn('道具',toolsPage,menu);btn('地図',mapPage,menu);btn('特技',()=>{if(mode!=='explore')setMode('explore');if(api.skills)api.skills();else{$('pty').hidden=false;renderParty();$('pty').scrollIntoView()}},menu);
  pages.push(['証拠と発見',()=>library()],['お気に入り',()=>library(true)],['手書きメモ',sketch],['写真アルバム',album],['推理ボード',board],['会話履歴',()=>{view('会話履歴');for(let t of book.history.slice().reverse())put(t,'pm-card')}],['セーブの引っ越し',backup],['道具と合成',toolsPage],['ふりがな',reading]);
  let oldDraw=exDraw,oldUpdate=exUpdate,oldAct=interact,oldDlg=renderDlg,oldSet=setArea,oldMode=setMode;
  setArea=n=>{stop();oldSet(n)};setMode=m=>{stop();oldMode(m)};
  renderDlg=()=>{oldDlg();if(dlg){stop();log(dlg.pages[dlg.i]);ruby($('dlg').querySelector('.dtx'))}};
  interact=()=>{stop();if(!dlg&&!fly){let o=nearest();if(o)loot(o.id);for(const f of actions)if(f(o))return}oldAct()};
  $('exLook').onclick=$('dA').onclick=()=>interact();
  exCv.addEventListener('pointerdown',e=>{stop();tx=e.clientX;ty=e.clientY});
  exCv.addEventListener('pointerup',e=>{if(Math.hypot(tx-e.clientX,ty-e.clientY)>7)return;let r=exCv.getBoundingClientRect();walk(xcam[0]+(e.clientX-r.x)*VW/r.width,xcam[1]+(e.clientY-r.y)*VH/r.height)});
  addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')&&walking)stop()},true);
  let stuck=0;
  exUpdate=dt=>{if(modal.open)return;let l=leader(),x=l.x,y=l.y;
   if(walking){if(fly||dlg||stick.a)stop();else{
    while(route.length&&Math.hypot(route[0][0]-x,route[0][1]-y)<4)route.shift();
    if(!route.length)stop();else{let [a,b]=route[0];dir={x:a-x,y:b-y}}}}
   oldUpdate(dt);if(walking&&l.x===x&&l.y===y){stuck+=dt;if(stuck>230)stop()}else stuck=0};
  exDraw=t=>{oldDraw(t);let g=exCv.getContext('2d');g.save();for(let f of layers)f(g,t);hud(g,t);g.restore()};
  for(let f of boots)f();for(let f of jobs)f();
  let label=document.querySelector('#titleScr .tnote');if(label)label.textContent='全 '+Object.keys(AREAS).length+' ステージ　／　おとが でます';
  $('pg3').querySelector('p').prepend('地面をタップで自動移動。地図からも移動できます。')
 }
 function reading(){book.ruby=!book.ruby;save();if(dlg)renderDlg();tip('会話のふりがな　'+(book.ruby?'オン':'オフ'))}
 const readings={宝石:'ほうせき',石碑:'せきひ',手紙:'てがみ',調査:'ちょうさ',推理:'すいり',観察:'かんさつ',発見:'はっけん',証言:'しょうげん',証拠:'しょうこ',事件:'じけん',実験:'じっけん',星:'ほし',光:'ひかり',扉:'とびら',時計:'とけい',氷:'こおり',森:'もり',橋:'はし',謎:'なぞ',鍵:'かぎ',道:'みち',地図:'ちず',時間:'じかん',数字:'すうじ',東:'ひがし',西:'にし',南:'みなみ',北:'きた',門:'もん',天秤:'てんびん',部屋:'へや',図書館:'としょかん',順番:'じゅんばん',文字:'もじ',暗号:'あんごう',石板:'せきばん'};
 function ruby(n){if(!book.ruby||!n)return;let s=n.textContent;n.replaceChildren();for(let t of s.split(new RegExp('('+Object.keys(readings).join('|')+')','g'))){if(!readings[t])n.append(t);else{let r=el('ruby',t);r.append(el('rt',readings[t]));n.append(r)}}}
 const CSS=`
 .pm-menu{margin:0 auto 8px;max-width:388px}.pm-menu button{font-weight:700;white-space:nowrap;padding:9px 2px}.pm-menu button:first-child{flex:1.5;background:#332754;color:#ffde93;border-color:#856296}
 #handbook{padding:0;box-sizing:border-box;width:min(94vw,438px);max-height:84dvh;background:#fff5da;color:#362548;border:3px solid #594065;border-radius:16px;box-shadow:0 5px #332349,0 15px 50px #21163266;overscroll-behavior:contain}
 #handbook::backdrop{background:#17142db0}
 .pm-head,.pm-row{display:flex;align-items:center;gap:7px}.pm-head{z-index:3;position:sticky;top:0;background:#352852;color:#ffe7a6;padding:9px 10px;justify-content:space-between;font-size:16px}.pm-row{flex-wrap:wrap;margin:6px 0}.pm-row>*{flex:1}
 .pm-body{padding:12px 15px 17px;background:repeating-linear-gradient(#fffae8 0 26px,#f6edd6 26px 27px);line-height:1.75;font-size:14px;overflow-wrap:anywhere}
 #handbook button{cursor:pointer;box-sizing:border-box;min-height:43px;width:100%;font:inherit;font-size:14px;font-weight:bold;background:#fffdf6;color:#453555;border:2px solid #d6bf9b;box-shadow:0 2px #dcc59c;border-radius:10px;padding:6px;margin:4px 0}
 #handbook .pm-head button{width:auto;background:#524072;border:1px solid #816797;color:#fff;padding:5px 10px;min-height:36px;box-shadow:none;margin:0;white-space:nowrap}
 #handbook button:disabled{opacity:.6}#handbook button:active,#handbook button.sel{background:#ffda77;border-color:#a66550}
 #handbook button.mark{background:#ffedbc;text-align:left;border:0;box-shadow:none}.pm-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 9px}
 .pm-caption{color:#895341;font-weight:bold;letter-spacing:1px;font-size:13px;margin:4px 0 8px}
 .pm-card{background:#f6e8cc;border-radius:10px;padding:10px 13px;margin:9px 0;white-space:pre-line}
 #handbook textarea,#handbook input:not([hidden]),#handbook select{font:inherit;font-size:16px;box-sizing:border-box;padding:9px;border-radius:10px;width:100%;margin:6px 0;border:1px solid #9e7b6e;background:white;color:#342850}
 .pm-pad{width:100%;touch-action:none;border-radius:8px}.pm-pic{display:block;width:100px;margin:8px auto;image-rendering:pixelated}.pm-pic.zoom{width:100%}
 #pm-pin{position:absolute;top:7px;left:6%;width:21%;border:2px solid #ffd580;box-shadow:0 2px 8px #25154377;image-rendering:pixelated}#pm-pin.zoom{width:64%}
 #pmtip{position:fixed;bottom:11dvh;left:50%;transform:translateX(-50%);width:max-content;max-width:80vw;border:2px solid #ecc47a;background:#34254b;color:white;z-index:9999;padding:10px 16px;border-radius:12px;pointer-events:none;font-size:14px}
 #modeRow,#stgTabs{flex-wrap:wrap}#stgTabs button{min-width:38%;padding:7px 2px}#titleScr{overflow-y:auto}
 @media(max-height:780px){.w{padding-top:4px}.w h1{display:none}#ex{max-width:calc(54dvh * .8)}.pm-menu{margin-bottom:4px}}
 `;
 const api={register,start,exit:()=>gates.some(f=>f()),get data(){return book},walk,home,save,close,setup,boots,pages};
// 2. Field routes, interactive locks and clue cards
 const quests={},wins=[],widgets={};
 function add(mode,id,rows){
  for(let line of rows.trim().split('\n')){
   const [title,a,b,q,answer,choices,why,type]=line.split('|');
   if(!why||quests[id])throw Error('Invalid quest '+id);
   quests[id++]={title,a,b,q,answer,choices:choices.split('/'),why,type,mode}
  }
 }
 function terrain(n){
  let o=AREAS[n].objs,grid=Array.from({length:MH},(_,y)=>Array.from({length:MW},(_,x)=>{
   if(!x||x===19||!y||y===17)return y===0&&(x===9||x===10)?'G':'#';
   if([9,10].includes(x)||o.some(p=>p.x===x&&p.y===y))return '=';
   if([o[0].y,o[1].y,o[2].y,15].includes(y))return x>2&&x<17?'=':'.';
   if(y===8)return n%2?'~':'#';
   let z=hsh(x+n,y,n+4);return z<.09&&x!==8&&x!==11?'#':z<.23?',':'.'
  }));return grid
 }
 setup.push(()=>{
  for(const [id,q] of Object.entries(quests)){let n=+id;
   if(!MODES[q.mode])MODES[q.mode]={label:'事件簿',areas:[]};
   MODES[q.mode].areas.push(n);
   let a=n%2?5:14,b=19-a;
   AREAS[n]={name:q.title,start:[10,15],build:()=>terrain(n),objs:[
    {id:'pmA',x:a+n%3-1,y:12+n%3},{id:'pmB',x:b-n%3+1,y:5+n%3},
    {id:'pmLock',x:n%2?8:11,y:2},{id:'gate',x:9,y:0,w:2}]}
  }
  for(const [k,m] of Object.entries(MODES)){let high=EX.maxm[k]||1;
   m.areas.forEach((id,i)=>{if(clearedStage(id))high=Math.max(high,i+2)});EX.maxm[k]=Math.min(m.areas.length,high)}
 });
 const flag=(key,n=AREA)=>'pm'+key+n;
 function panel(q,back){view(q.title,back);for(const k of ['a','b'])if(EX.f[flag(k)])q[k]&&put(q[k],'pm-card');let t=put(q.q,'pm-caption');ruby(t)}
 function mix(list,n=AREA){return list.map((item,i)=>[item,hsh(i+4,n+3,771)]).sort((a,b)=>a[1]-b[1]).map(a=>a[0])}
 function challenge(q,done,back=close){
  panel(q,back);
  function check(v){if(v!==q.answer){sfx('bad');tip('まだ違うみたい。手がかりを読み直そう');return false}
   sfx('ok');done();return true}
  if(widgets[q.type])return widgets[q.type](q,check);
  const opts=mix(q.choices);
  if(q.type==='seq'||q.type==='sound'){
   if(q.type==='sound')btn('鐘をもう一度聞く',()=>q.answer.split('').forEach((a,i)=>setTimeout(()=>bellTone(q.choices.indexOf(a)),440*i)));
   let seq=[],label=put('…','pm-card'),r=put(null,'pm-grid'),show=()=>label.textContent=seq.join('  ›  ')||'…';
   for(let a of opts)btn(a,()=>{if(seq.length>=10)return;if(q.type==='sound')bellTone(q.choices.indexOf(a));seq.push(a);show()},r);
   let controls=row();btn('１つ戻す',()=>{seq.pop();show()},controls);btn('決定',()=>check(seq.join('')),controls,'sel')
  }else if(q.type==='number'){
   let v=el('input');v.inputMode='numeric';v.placeholder='数字を入力';body.append(v);btn('錠を開ける',()=>check(v.value.trim().replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248))))
  }else for(let v of mix([q.answer,...opts]))btn(v,()=>check(v))
 }
 widgets.clock=(q,check)=>{
  let c=mkCv(240,170),g=c.getContext('2d'),m=60;body.append(c);c.style='display:block;margin:auto';
  function hand(a,len,col){g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.moveTo(120,85);g.lineTo(120+Math.sin(a)*len,85-Math.cos(a)*len);g.stroke()}
  function draw(){disc(g,'#39284f',120,85,82);disc(g,'#fbe5af',120,85,76);g.font='bold 15px sans-serif';g.textAlign='center';for(let i=1;i<=12;i++){g.fillStyle='#382657';g.fillText(i,120+Math.sin(i*Math.PI/6)*62,90-Math.cos(i*Math.PI/6)*62)}
   hand(m*Math.PI/360,36,'#49395d');hand(m*Math.PI/30,52,'#cf5365');disc(g,'#c47d35',120,85,5)}
  draw();let r=row();for(let [d,t] of [[60,'時 ＋'],[-60,'時 −'],[5,'分 ＋'],[-5,'分 −']])btn(t,()=>{m=(m+d+720)%720;draw()},r);btn('針を止める',()=>check(String(m)))
 };
 widgets.water=(q,check)=>{
  let a=[0,0],cap=[5,3],label=put('','pm-card'),draw=()=>label.textContent=a.map((v,i)=>['大','小'][i]+'　'+'■'.repeat(v)+'□'.repeat(cap[i]-v)+'　'+v+' L').join('\n');
  draw();for(let i=0;i<2;i++){let j=1-i,r=row(),t=i?'小':'大';btn(t+'を満タン',()=>{a[i]=cap[i];draw()},r);btn(t+'を空に',()=>{a[i]=0;draw()},r);btn(t+'→'+(i?'大':'小'),()=>{let k=Math.min(a[i],cap[j]-a[j]);a[i]-=k;a[j]+=k;draw()},r)}
  btn('大きなつぼを渡す',()=>check(''+a[0]))
 };
 widgets.beam=(q,check)=>{
  let a=[0,0],c=mkCv(300,168),g=c.getContext('2d');body.append(c);
  function draw(){g.fillStyle='#2a2247';g.fillRect(0,0,300,168);
   for(let i=0;i<2;i++){let x=72+150*i;g.strokeStyle='#b3eaf7';g.lineWidth=7;g.beginPath();g.moveTo(x-15,a[i]?85:55);g.lineTo(x+15,a[i]?55:85);g.stroke()}
   sym11(g,'star',222,142,16,'#fac85f');g.strokeStyle='#ffe891';g.lineWidth=3;g.beginPath();g.moveTo(72,164);g.lineTo(72,70);g.lineTo(a[0]?222:0,70);if(a[0])g.lineTo(222,a[1]?0:142);g.stroke()}
  draw();let r=row();for(let i=0;i<2;i++)btn((i?'右':'左')+'を回す',()=>{a[i]^=1;draw()},r);btn('光を送る',()=>check(a.join('')))
 };
 function unlock(q){
  let f=EX.f;f[flag('open')]=true;record(q.title+'・解決',q.why);saveEx();close();sfx('gate');say(['封印がとけた！　'+q.why,'北の門をくぐろう。'])
 }
 function investigate(o){let q=quests[AREA];if(!q)return false;
  if(!o){say([hintText()]);return true}
  if(o.id==='gate'){say([gateOpen()?'門の奥へ歩いて進もう。':hintText()]);return true}
  if(o.id==='pmLock'){
   if(gateOpen())say([q.why]);else if(!EX.f[flag('a')]||!EX.f[flag('b')])say([hintText()]);
   else challenge(q,()=>unlock(q));return true
  }
  if(!['pmA','pmB'].includes(o.id))return false;
  const k=o.id.slice(-1).toLowerCase();EX.f[flag(k)]=true;saveEx();record(q.title+'・'+k.toUpperCase(),q[k]);say([q[k],hintText()]);return true
 }
 actions.push(investigate);
 function hint(){if(gateOpen())return '北の門をくぐろう';
  let i=!EX.f[flag('a')]?0:!EX.f[flag('b')]?1:2,o=OBJ[i];return (o.y>8?'南':o.y>3?'北':'いちばん北')+(o.x<9?'西':'東')+'の'+['印 Ａ を調べよう','印 Ｂ を調べよう','金の宝箱を開けよう'][i]}
 function finish(n){
  let key=n===1?'cleared':'cleared'+n,md=modeOfArea(n),i=stageNoOf(n),next=MODES[md].areas[i];
  if(!EX.f[key]){EX.f[key]=true;for(let c of order){addStat(c,'c',3);addStat(c,'b',2)}
   EX.maxm[md]=Math.max(EX.maxm[md],next?i+1:i);saveEx();sfx('gate')}
  for(let w of wins)w(n);gateBack();
  say(['✦ '+name()+'　クリア！',next?'次は「'+AREAS[next].name+'」へ。':'この章をすべて解決したよ！'],[next?'次へ':'ステージ選択','ここに残る'],k=>{if(!k){if(next)doStageJump(next);else openStageSel(null)}})
 }
 gates.push(()=>{if(AREA<10)return false;finish(AREA);return true});
 boots.push(()=>{
  let oldGate=gateOpen,oldGoal=goalText,oldHint=hintText,oldDraw=drawObj,oldNear=nearest;
  for(let n of Object.keys(quests))STAGE_FLAGS[n]=['a','b','open','skill'].map(k=>flag(k,n));
  gateOpen=()=>quests[AREA]?!!EX.f[flag('open')]:oldGate();
  goalText=()=>quests[AREA]?hint():oldGoal();hintText=()=>quests[AREA]?hint():oldHint();
  nearest=()=>{let o=oldNear();if(!quests[AREA])return o;let p=leader();return OBJ.find(a=>a.id.startsWith('pm')&&Math.hypot(p.x-a.x*48-24,p.y-a.y*48-30)<48)||o};
  drawObj=(g,o,t)=>{
   if(!o.id.startsWith('pm'))return oldDraw(g,o,t);
   let x=o.x*48+24,y=o.y*48+20,m=o.id==='pmLock',k=o.id.slice(-1),ok=m?gateOpen():EX.f[flag(k.toLowerCase())];
   if(!m)oldDraw(g,{...o,id:'tablet'},t);
   else{for(let [a,b,w,h,c] of [[-22,-9,44,30,'#442644'],[-19,-7,38,25,'#b35834'],[-17,-4,34,6,'#ed9850'],[-22,2,44,4,'#ffcf68'],[-16,-9,4,29,'#ffd574'],[12,-9,4,29,'#ffd574'],[-5,0,10,10,'#ffdc75'],[-2,2,4,6,'#663039']])R_(g,c,x+a,y+b,w,h)}
   y+=Math.round(2*Math.sin(t/360))-40;R_(g,'#31234a',x-13,y-13,26,26);R_(g,ok?'#a4e8b9':'#ffde7c',x-11,y-11,22,22);g.fillStyle='#39294f';g.textAlign='center';g.font='bold 16px sans-serif';g.fillText(ok?'✓':m?'★':k,x,y+6)
  };
  let stage=$('stgBtnT');stage.addEventListener('click',()=>{},true);
  const oldJump=doStageJump;doStageJump=n=>{oldJump(n);if(mode!=='explore')setMode('explore')};
  api.quests=quests;api.challenge=challenge;api.finish=finish;
 });
 add('kids',21,`
時計職人の家|長い針は真上を向く。|短い針は西を指す。|時計を合わせて鐘を鳴らそう。|540|-|長い針が12、短い針が9で9時。|clock
水の神殿|大きなつぼは5 L。小さなつぼは3 L。|移すときは、片方が空か満タンになるまで。|大きなつぼに4 Lを作ろう。|4|-|5から3を移し、残った2を小へ。大を満たして小に1移そう。|water
分数のケーキ屋さん|ケーキを同じ大きさの8切れにした。|半分と、さらに全体の4分の1が売れた。|何切れ残った？|2|0|半分は4切れ、4分の1は2切れ。残りは2切れ。|number
星降る丘|北の星から始める。星は東西南北に１つずつ。|時計回りに一周し、最初の星に戻る。|星を順につなごう。|北東南西北|北/南/西/東|北→東→南→西→北で、ひし形ができた。|seq
光の研究所|光は左下から上へ進む。|鏡に当たると直角に曲がる。|２つの鏡を回して星に光を送ろう。|10|-|光を右へ、次に下へ反射させた。|beam
サイコロの迷宮|横に ①②③④ が並ぶ。|②の上に⑤、下に⑥がある展開図。|組み立てたとき④の向かいは？|②|①/③/⑤/⑥|横４枚は筒になるので１枚飛ばした面と向かい合う。
漢字の森|木へんで始まる３文字。|右側の部品は、毎・寸・交 の順。|３文字を順に作ろう。|梅村校|校/海/村/梅/林|木に毎で梅、寸で村、交で校。|seq
音の洞窟|鐘はド・レ・ミ・ソ。音は何度でも聞ける。|楽譜にも ミ ド ソ レ ミ と記されている。|洞窟の音を再現しよう。|ミドソレミ|ド/レ/ミ/ソ|最後も最初と同じミだよ。|sound
立体の遺跡|下は縦3、横3のすきまのない正方形。|その上は縦2、横2。さらに上に1つ。|積み木は全部でいくつ？|14|-|下から9＋4＋1で14個。|number
お買い物の街|りんごは80円。みかんは50円。|合計で5個買って310円。|りんごは何個？|2|-|全部みかんなら250円。30円ずつ増やして2個。|number
点字の図書館|左の列は上から1・2・3。右の列は4・5・6。|あ=1　い=12　か=16　き=126。|「16」「126」を読もう。|かき|きか/いき/あか|1と6が「か」、1と2と6が「き」。
十二支の神社|北は子、東は卯、南は午、西は酉。|神さまの道は日の出から時計回りに一周。|東から４つの石を押そう。|卯午酉子|子/卯/午/酉|東、南、西、北の順。|seq`);
 add('nazo',51,`
消えた郵便屋さん|たびに出ます。／きっと戻る。|のこした手紙。／うらを見て。|４行の頭をつなぐと、どこへ行く？|滝の裏|駅の裏/木の上/塔の中|「た・き・の・う・ら」だ。
逆さまの世界|鏡の地図には ↑ → ↓ → 。|地図を180度回転。矢印を読む順番は同じ。|進む向きを入力しよう。|↓←↑←|↑/↓/←/→|上下も左右も逆になる。|seq
嘘つきの村|アオ「ミドリが持ってる」 アカ「ぼくじゃない」|ミドリ「アオはうそつき」 本当は１人。宝石の持ち主も１人。|持っているのは？|アカ|アオ/ミドリ|アオとミドリは逆の証言。アカは必ずうそになる。
無限回廊|最初の部屋の紋章は ◆◇○◇◆。|同じ並びの部屋に戻るとやり直し。|違う部屋を選ぼう。|◆◇○◆◇|◆◇○◇◆/◆◇○◇◆|右端の２つが入れ替わっていた。
忘れられた図書館|背表紙の数字は 旅=4、星=2、夜=1、の=3。|小さい順で１つの題名になる。|本棚に並べよう。|夜星の旅|の/夜/星/旅|本の題名は「夜星の旅」だった。|seq
月の満ち欠けの神殿|見えない月から始め、次第に明るくなる。|満月のあとにも半月がある。上弦は満月の前。|月を１周期分並べよう。|新月上弦満月下弦|下弦/上弦/新月/満月|新月から上弦を経て満月、次いで下弦。|seq
透明な文字の研究室|紙の上には 日木月火星水 とある。|光を当てると２、４、６番目の文字だけが残った。|残る文字を順に押そう。|木火水|日/月/木/火/水/星|偶数の位置の文字が残った。|seq
時を戻す時計塔|現在の表示は午前1時20分。|塔が止まったのはその95分前。|過去の時刻に時計を戻そう。|705|-|日付をまたいで午後11時45分になる。|clock
ふたつの世界|表で白を押すと裏の黒と青が反転。黒を押すと裏の白だけ反転。|裏はすべて消灯。表の青を押すと裏の青だけ反転。|裏の白と黒だけを点灯させるには？|３色すべて|白と黒/青と黒/白と青|白と黒で全点灯。青だけもう一度反転する。
記憶を失った屋敷|停電の前に足音。その前に鍵が鳴った。|窓が開いたのは停電の直後。その後に雨が降った。|出来事を復元しよう。|鍵足音停電窓雨|雨/鍵/停電/足音/窓|鍵、足音、停電、窓、雨の順だ。|seq
0番線の夜行列車|停車順は「みなと」「たけやま」「いずみ」。|古い切符の穴は左から順に３、２、１文字目。|次に調べるものは？|時計|汽笛/切符/座席|と・け・い。持ち帰った時計を覚えておこう。
すべてを見ていた星|星は月のあと、雲より前。太陽は一番最後。|空には４つの印が１回ずつ輝く。|光る順を再現しよう。|月星雲太陽|星/月/雲/太陽|月から星へ、雲を通って太陽へ。|seq`);
 add('kyoyo',86,`
歴史の砂時計|動乱の時代から統一の時代へ。|本能寺は1582年、関ヶ原は1600年。|古い出来事から並べよう。|本能寺関ヶ原江戸開府明治維新|明治維新/江戸開府/本能寺/関ヶ原|1582、1600、1603、1868年の順。|seq
元素の工房|壁に 金・銀・鉄・銅 と刻まれた。|鉄はFe、銅はCu。|対応する元素記号で錠を開こう。|AuAgFeCu|Ag/Au/Fe/Cu|金Au、銀Ag、鉄Fe、銅Cu。|seq
国旗の港|赤い円、赤いカエデ、緑の地に黄色いひし形。|旗は順に日本、カナダ、ブラジル。|世界地図上の地域を順に選ぼう。|アジア北米南米|南米/北米/アジア/欧州|日本は東アジア、カナダは北米、ブラジルは南米。|seq
絵画修復室|北斎の「神奈川沖浪裏」を修復中。|波の奥に山、手前に小舟が描かれている。|後から描き足されたものは？|蒸気機関車|富士山/小舟/白い波頭|巨大な波、富士山、舟が見える浮世絵。
古代文字の石室|遺跡の数字は加算式。縦棒は1、弓形は10。|渦巻は100。渦が２、弓が４、棒が３。|石室の番号は？|243|-|200＋40＋3。|number
確率の扉|当たり１つ、はずれ２つ。扉を１つ選んだ。|正解を知る案内人は必ず別のはずれを１つ開け、必ず変更を勧める。|必ず変更する作戦の当たる確率は？|2/3|1/3|最初にはずれを選んだときに変更で勝てる。`.replace('2/3|1/3','３分の２|３分の１/２分の１'));


// 3. Field skills and two-character shortcuts
 const combos=[['kohaku','onsen','氷の階段','水を凍らせ、川岸をつないだ。'],['astra','kiyomebi','熱風','風にのせた炎で氷壁がとけた。'],['miko','puppet','影絵','光と影を重ね、壁に通路が現れた。'],['witch','neko','空の追跡','上空から甘い香りのする道を発見。'],['maid','rake','遺跡の復元','歯車の砂を払い、跳ね橋を修理した。']];
 const talents=['ひらめき','空から観察','機械の修理','足跡を追う','隠し文字','凍結','解凍','石碑の掃除','影渡り','水位調整','風おこし','星の道'];
 function pair(n=AREA){return combos[n%5]}
 function channel(n=AREA){return n%2?5:14}
 function nextObj(){return OBJ.find(o=>o.id==='pmA'&&!EX.f[flag('a')]||o.id==='pmB'&&!EX.f[flag('b')])||OBJ.find(o=>o.id==='pmLock')||OBJ.filter(objOn).find(o=>o.id!=='gate')}
 function skills(){
  view('仲間の特技',close);let q=quests[AREA];
  let a=put(null,'pm-row');
  for(const c of order){let b=btn(NAMES2[c],()=>cast(c),a);b.prepend(charIcon(c));b.append(el('div',talents[ALL7.indexOf(c)]))}
  put('リーダーを切り替えて使います。編成は「へんせい」から。','pm-caption');
  if(q)put('この場所の近道　✦ '+pair()[2]+'\n'+pair()[3].split('、')[0]+'…','pm-card');
  for(const p of combos){
   const [c,d,t]=p,ready=order.includes(c)&&order.includes(d);
   btn(t+'　'+NAMES2[c]+' ＋ '+NAMES2[d]+(ready?'':'　編成'),()=>{
    if(!ready){let rest=order.filter(v=>v!==c&&v!==d);order=[rest[0],c,d];EX.order=order.slice();saveEx();renderLeaders();resetToParty();skills();return}
    if(q&&p===pair()){bridge(p);return}
    if(!q){tip('追加ステージで連携が使えるよ');return}
    tip('この場所では「'+pair()[2]+'」が使えます')
   },body,ready?'sel':'')
  }
 }
 function resetToParty(){let L=leader();for(let c of order.slice(1)){P(c).x=L.x;P(c).y=L.y}}
 function bridge(p){
  if(!EX.f[flag('skill')]){for(let c of p.slice(0,2))addStat(c,'b',2);EX.f[flag('skill')]=true;saveEx()}
  MAP[8][channel()]='=';mapCv=null;close();sfx('freeze');say([p[2]+'！　'+p[3],channel()===5?'西側に近道ができたよ。':'東側に近道ができたよ。'])
 }
 let tracking=0;
 function cast(c){
  close();setLeader(c);let q=quests[AREA],o=nextObj();
  if(c==='ribbon')return say([hintText(),q&&EX.f[flag('a')]?q.a:'手帳で手がかりを見比べてね。']);
  if(c==='witch')return mapPage();
  if(c==='neko'||c==='shiratuki'){tracking=performance.now()+18000;tip('次の印まで道しるべが輝くよ');return}
  if(!q)return interact();
  if(['rake','miko'].includes(c)){let k=c==='rake'?'a':'b';return investigate(OBJ[k==='a'?0:1])}
  if(c==='puppet'){let l=leader(),y=l.y<8*48?9:7,X=10*48+24;l.x=X;l.y=y*48+30;trail=[[l.x,l.y]];resetToParty();sfx('fly');return}
  if(pair().includes(c)&&order.includes(pair()[0])&&order.includes(pair()[1]))return bridge(pair());
  if(c==='maid'&&o.id==='pmLock')return investigate(o);
  let k={kohaku:'水が凍った',astra:'氷がとけた',onsen:'水位が下がった',kiyomebi:'霧が晴れた',maid:'橋が直った'}[c];
  if(k){let x=channel();MAP[8][x]='=';mapCv=null;sfx('freeze');tip(k+'！ 今だけ近道が使えるよ')}
 }
 layers.push((g,t)=>{if(t<tracking){let o=nextObj();if(!o)return;let p=leader();for(let i=1;i<11;i++){let u=((i+t/480)%11)/11;sym11(g,'star',p.x+(o.x*TS+24-p.x)*u-xcam[0],p.y+(o.y*TS+24-p.y)*u-xcam[1],5,'#fff3a1','#a2613d')}}});
 boots.push(()=>{
  api.skills=skills;
  for(const n in quests){let old=AREAS[n].build;AREAS[n].build=()=>{let grid=old();if(EX.f[flag('skill',n)])grid[8][channel(n)]='=';return grid}}
  if(quests[AREA])MAP=AREAS[AREA].build();
  pages.unshift(['新章から遊ぶ',()=>{view('新章の入口');put('これまでの冒険を残したまま、各章の最初の謎から遊べます。');for(let m of Object.values(MODES)){let n=m.areas.find(id=>quests[id]);if(n)btn(m.label+'　'+AREAS[n].name,()=>{close();doStageJump(n)})}}]);
  let prev=renderStageSel;renderStageSel=()=>{prev();let m=MODES[stgMode],n=m.areas.find(id=>quests[id]);if(n){let b=$('stgList').querySelectorAll('.stgB')[m.areas.indexOf(n)];if(b.disabled&&AREA!==n){b.disabled=false;b.querySelector('small').textContent='新章の入口'}}};
  document.head.append(el('style','.pm-row button canvas{display:block;margin:auto;width:44px;height:48px;object-fit:contain}.pm-row button div{font-size:11px}'));
 })


// 4. Witness files and deductions
 add('cases',111,`
消えたショートケーキ|菓子屋のミナ「席には猫のミケ、犬のポチ、弟のソラ。床に白いクリームが…」|給仕のレン「皿から続く足跡は小さな肉球。先に三角の印があるのはミケだけで、白い跡にも同じ印があった」|ケーキを運んだのは？|ミケ|ソラ/ポチ|ミケは箱を押して、子猫のいる棚の下へ。ケーキは箱ごと無事だった。
真夜中のピアノ|先生のスイ「鍵盤のふたは閉じたまま。毎晩０時ちょうどに同じ８音だけが鳴る」|時計屋のトワ「ピアノの下に置いた柱時計の中に、０時に回る８つの突起の円筒と金属のくし歯があるよ」|音を出したのは？|時計のオルゴール|鍵盤を弾く猫/隣の合唱団|円筒の突起がくし歯を弾く音だった。時計を止めると音も消えた。
盗まれた王冠|衛兵のナツ「王冠が動いたのは３時。アイは３時に広場に、ソウは２時半に港にいた」|庭師のユキ「塔まで広場から40分、港から10分。残る候補のリクは３時に私と庭にいた。候補は３人だけ」|３時に塔へ行けたのは？|ソウ|アイ/リク|ソウは修理の依頼を受けて運んでいた。記録を忘れて大騒ぎに。
届かなかった手紙|局員のキリ「宛先は西の町。青い袋は東行き、赤い袋は西行き。便は直行だよ」|配達人のトキ「西宛ての封筒の写真に、青袋専用の魚の消印が残ってる」|手紙を探すべき場所は？|東の郵便局|西の駅/南の港|魚の消印から誤配が分かった。西に転送して無事に届いた。
透明人間の正体|舞台係のユウ「正面から見ると箱の中の人だけが消え、左右の壁と同じ縞が見えた」|大工のシン「横からは人が見える。箱の中に45度の角度で立てた銀色の板があった」|人を隠した仕掛けは？|鏡の反射|透明なガラス/落とし穴|斜めの鏡が側壁を映し、その後ろに立った人を隠していた。
雪の日の足跡|門番のリリ「雪は６時に降り始め８時に止んだ。庭の足跡は全部くっきりして、上に雪がない」|宿のアキ「庭を歩いたのは５時にハル、７時にユイ、９時にカイ。雪は止むまで絶えず降った」|残っている足跡の主は？|カイ|ハル/ユイ|雪が止んでから歩いたのはカイだけ。郵便を届けに来たのだ。
存在しない部屋|建築家のネネ「屋敷の内側は横12mで、左から書庫4m、空白、居間5m。壁の厚みは除いたよ」|司書のフウ「空白に通ずる扉が本棚に隠れている。錠には空白の幅を入れるの」|隠し部屋の幅は？|3m|2m/4m/5m|12から4と5を引くと3。奥に昔の地図があった。
100年前の約束|写真家のヒロ「古い写真の時計台の右に宝箱。写真は北を向いて撮ったと書いてある」|歴史家のナギ「今の写真は南向き。時計台と宝箱の位置は100年間変わっていないよ」|今の写真では時計台のどちら？|左|右/真後ろ|昔の右は東。南を向く今の写真では東は左になる。
港の消えた灯り|船長のシオ「赤い灯台は３秒ごと、青は５秒ごとに光る。両方が同時に光ってから12秒後、海面は暗かった」|技師のハル「故障はひとつ。どちらも一瞬だけ光るよ。もう片方は正しい間隔で動く」|故障した灯台は？|赤い灯台|青い灯台/どちらでもない|12は3の倍数。赤い灯台の電球を取り替えた。
最後の招待状|絵師のソラ「差出人は星の観測係。手紙には『ほたる・しずく・のみもの』と書いてあった」|助手のユイ「単語の頭をつないだ名前だよ。候補はホシノ、タズミ、ルクノ」|観測係の名前は？|ホシノ|タズミ/ルクノ|ほ・し・の。観測係が残した招待状の裏には12枚の星の地図があった。`);
 const proof=['三角の肉球の跡','突起のついた円筒','港から塔まで10分','青い袋の消印','斜めの銀色の板','雪が積もっていない跡','部屋２つの合計９m','写真を撮った方角','12は３で割り切れる','３語の頭文字'];
 for(let i=111;i<=120;i++)quests[i].type='case';
 widgets.case=(q,check)=>{
  let i=proofIndex(q);put('１　推理を選ぶ','pm-caption');
  let choice,buttons=[],sel=put(null,'pm-grid');
  for(let t of mix([q.answer,...q.choices]))buttons.push(btn(t,e=>{choice=t;for(let b of buttons)b.classList.toggle('sel',b===e.currentTarget)},sel));
  put('２　決め手になった証拠を示す','pm-caption');
  for(let a of mix([proof[i],proof[(i+1)%10],proof[(i+6)%10]]))btn(a,()=>{if(!choice)return tip('先に推理を選ぼう');check(a===proof[i]?choice:'')})
 };
 function proofIndex(q){return +Object.keys(quests).find(k=>quests[k]===q)-111}
 function witnesses(){
  view('人物図鑑と相関図');let count=0;for(let i=111;i<=120;i++){
   let q=quests[i],a=book.clues[q.title+'・A'],b=book.clues[q.title+'・B'];if(!a&&!b)continue;
   count++;put(q.title,'pm-caption');let r=row(),pair=[a,b].map((s,j)=>{let n=put(null,'pm-card',r);if(s)n.append(charIcon(ALL7[(i+j)%10]));put(s?s.split('「')[0]:'未発見','line',n);return s});
   r.firstChild.after(el('b','─'));for(let s of pair)if(s)put(s);if(clearedStage(i))put('決め手　'+proof[i-111],'pm-card')
  }if(!count)put('事件簿で住人に話しかけて、２人の証言を見比べよう。')
 }
 boots.push(()=>{
  pages.unshift(['人物と相関図',witnesses]);let m=el('button','事件簿');m.dataset.m='cases';m.onclick=()=>pickMode('cases');$('modeRow')?.append(m);modeBtns();
  let prev=drawObj;
  drawObj=(g,o,t)=>{
   if(modeOfArea(AREA)!=='cases'||!['pmA','pmB'].includes(o.id))return prev(g,o,t);
   let j=o.id==='pmA'?0:1,c=ALL7[(AREA+j)%10],a=D.chars[c].kind==='k'?'idle_down':'idle',s=charSpr(c,a,Math.floor(t/360)%D.chars[c].anims[a].length);
   let x=o.x*48+24,y=o.y*48+38;
   disc(g,'#7a6946',x,y,6);g.drawImage(s.cv,x-s.cx/4,y-s.base/4,s.cv.width/4,s.cv.height/4);
   R_(g,EX.f[flag(j?'b':'a')]?'#376557':'#352446',x-15,y-76,30,23);g.fillStyle='#ffdc8c';g.textAlign='center';g.font='bold 15px sans-serif';g.fillText(j?'Ｂ':'Ａ',x,y-59)
  };
  api.proof=proof;
 });


// 5. Weather and stage arrangements use the game's Web Audio instruments.
 let shine=-5000,scene=0,breeze=0;
 function light(g,x,y,r,alpha){
  let z=g.createRadialGradient(x,y,1,x,y,r);z.addColorStop(0,'rgba(255,223,123,'+alpha+')');z.addColorStop(1,'rgba(255,176,63,0)');g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2)
 }
 const climate=()=>[8,116].includes(AREA)?2:[24,62,111,112,119].includes(AREA)?4:AREA%6;
 function weather(g,t){
  const w=climate(),a=t*.001,win=t-shine,dim=w===4||w===3;
  if(!book.quiet){
   if(dim)R_(g,w===4?'#1a17465c':'#5d508528',0,0,VW,VH);
   for(let y=Math.max(0,Math.floor(xcam[1]/TS));y<Math.min(MH,2+(xcam[1]+VH)/TS);y++)for(let x=Math.floor(xcam[0]/TS);x<Math.min(MW,1+(xcam[0]+VW)/TS);x++){
    let j=x*TS-xcam[0],k=y*TS-xcam[1],s=Math.sin(a*2+y+x);
    if(MAP[y][x]==='~'){
     R_(g,'#dffcff9c',j+16+s*6,k+19,12+s*6,2);R_(g,'#e4ffff8c',j+27-s*5,k+30,8,2);
     if(y>0&&MAP[y-1][x]!=='~'){g.globalAlpha=.18;g.save();g.translate(0,k*2);g.scale(1,-1);g.drawImage(mapCv,x*48,(y-1)*48,48,48,j,k-19,48,19);g.restore();g.globalAlpha=1}
    }else if(MAP[y][x]===','||MAP[y][x]==='#'&&AREA!==2&&AREA!==4){
     for(let b=0;b<4;b++)R_(g,b%2?'#b2de75':'#5aaf68',j+8+6*b+Math.round(s*2),k+20+b%2*5,5,2)
    }
   }
   for(let i=0;i<30;i++){
    let x=(hsh(i,AREA,2)*500+a*(w===1?36:9)+8*Math.cos(a+i))%500-50,y=(hsh(i,AREA,3)*550+a*[17,215,24,7,4,20][w])%550-32;
    if(w===1)R_(g,'#c3dcfb96',x,y,1,10);
    if(w===2)R_(g,'#fffdfbdb',x,y,i%2+2,i%2+2);
    if(w===3&&i<8){g.fillStyle='#fff5f01a';g.fillRect(x-140,y,300,17)}
    if(w===4){g.globalAlpha=.55+.45*Math.sin(2*a+i);light(g,x,y,9,.55);R_(g,'#fff7a3',x,y,2,2);g.globalAlpha=1}
    if(w===0||w===5){R_(g,w===0?'#ffbecc':'#efae64',x,y,5,3);R_(g,w===0?'#fff1ef':'#ffd686',x+2,y-2,2,2)}
   }
   for(let o of OBJ)if(o.id==='pmLock'||o.id==='gate'||o.id.startsWith('chest')){
    let x=o.x*48-xcam[0]+24,y=o.y*48-xcam[1]+20;
    if(y<-50||y>540)continue;
    if(o.id==='gate')for(let d of [-52,98]){
     R_(g,'#623c38',x+d-3,y+24,6,18);R_(g,'#ff9a41',x+d-5,y+12,10,13);R_(g,'#fff4ae',x+d-2,y+10+3*Math.sin(a*8),4,12);light(g,x+d,y+15,46+Math.sin(a*7)*5,.55)
    }else light(g,x,y,40+4*Math.sin(a*4),.28)
   }
  }
  if(win>=0&&win<1800&&scene===AREA){
   let f=win/1800,x=leader().x-xcam[0],y=leader().y-xcam[1]-24;light(g,x,y,115,.6*(1-f));
   for(let i=0;i<18;i++){g.globalAlpha=1-f;sym11(g,'star',x+Math.sin(i*8)*110*f,y+Math.cos(i*8)*90*f-86*f,6-i%4,i%2?'#fff8ba':'#ffd46e','#a87539')}
   g.globalAlpha=1
  }
 }
 layers.push(weather);
 boots.push(()=>{
  let effect=sfx,anim=animChars,base=bgmTick;
  sfx=k=>{if(k==='gate'||k==='ok'){shine=performance.now();scene=AREA}effect(k)};
  animChars=dt=>{anim(dt);let u=performance.now()-shine;if(u<1080&&scene===AREA&&!fly&&!book.quiet)for(let c of order){let o=P(c),a=D.chars[c].anims.joy;if(a&&!o.moving){o.an='joy';o.fi=Math.floor(u/185)%a.length}}};
  bgmTick=()=>{
   if(!bgmOn||!ac)return;if(bgmNext<ac.currentTime-.4)bgmNext=ac.currentTime+.04;
   if(mode!=='explore'||AREA===1)return base();
   let m=modeOfArea(AREA),minor=m==='cases'||m==='nazo',step=.29+AREA%7*.017,root=196*Math.pow(2,(AREA%8)/12);
   while(bgmNext<ac.currentTime+.35){
    let beat=bgmStep%64,bar=beat>>4,offset=(minor?[0,-2,-5,-7]:[0,5,-3,-5])[bar];
    let chord=[0,minor&&(bar===0||bar===2)?3:4,7].map(k=>root*Math.pow(2,(k+offset)/12));
    if(beat%16===0)mbPad(chord,bgmNext,step*16);
    if(beat%4===0||beat%2===0&&hsh(beat,AREA,13)>.42){let j=Math.floor(hsh(AREA,beat%32,3)*3);mbNote(chord[j]*(beat%8===6?1:2),bgmNext)}
    bgmStep++;bgmNext+=step
   }
  };
  pages.push(['光・天候の切替',()=>{book.quiet=!book.quiet;save();tip(book.quiet?'演出をひかえめにしました':'演出をオンにしました')}]);
  // Keep the full playfield visible beneath the controls on compact phones.
  document.head.append(el('style','#modeRow button{white-space:nowrap;font-size:12px;padding:8px 9px}#modeRow{gap:4px}#dlg{z-index:6;max-height:93%;overflow:auto}#titleScr .tnote{color:#c0b4ec}.pm-body .pm-row{align-items:stretch}'));
 });


// 6. The annex and garden keep coordinates independent of original furniture.
 const decor=[[2,'光る水晶'],[8,'氷のオルゴール'],[24,'天体望遠鏡'],[58,'振り子時計'],[29,'古代の石像'],[61,'夜行列車'],[55,'魔法の本棚'],[22,'熱帯魚の水槽']];
 let floor=0,dragPiece,activePiece=-1,touchAt=0;
 const totalClear=()=>Object.keys(AREAS).filter(n=>clearedStage(+n)).length;
 const dayKey=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
 function catalogue(){
  view('２階のコレクション');put('入手した家具を飾ろう。指で移動できるよ。振り子時計には秘密があるみたい。');
  for(const [i,[n,t]] of decor.entries()){
   let ok=clearedStage(n),on=!!book.decor[i];let b=btn((on?'しまう　':ok?'飾る　':'◇　')+t+'　／　'+AREAS[n].name,()=>{
    if(on)delete book.decor[i];else book.decor[i]=[54+(i%4)*92,100+Math.floor(i/4)*90];
    save();changeFloor(1);close()
   });b.disabled=!ok
  }
 }
 function changeFloor(i){floor=i;activePiece=-1;setMode('room');$('editUI').hidden=true;
  $('editToggle').hidden=i>0;document.querySelectorAll('#pmFloors button').forEach((b,j)=>b.classList.toggle('on',j===i));
  $('annex').hidden=i===0;$('annex').textContent=i===1?'家具を選ぶ':'畑を育てる';$('annex').onclick=i===1?catalogue:garden;
  $('pmInfo').textContent=['','家具をドラッグで移動。タップして調べよう。','畑をタップして種まき・水やり・収穫。'][i]
 }
 function fieldTick(v){return Math.min(3,(v.water?1:0)+Math.floor((Date.now()-v.time)/120000))}
 function garden(){
  view('星の菜園');put('２分で１段階育ちます。水やりで１段階進みます。収穫した実は仲間に贈れます。');
  put('星の実　× '+book.fruit,'pm-caption');
  for(let i=0;i<4;i++){let v=book.plot[i],k=v?fieldTick(v):0;
   let b=btn((i+1)+'番畑　'+(!v?'種をまく':k>=3?'収穫する':v.water?'育ち中　'+k+'/3':'水をあげる'),()=>{
    if(!v)book.plot[i]={time:Date.now()};else if(k>=3){book.fruit++;delete book.plot[i]}else v.water=true;save();garden()
   });b.disabled=!!v&&!!v.water&&k<3}
 }
 function wardrobe(c=room.mem[0]){
  view('衣装と仲間');let s=el('select');body.append(s);
  for(const id of ALL7.filter(k=>k!=='shiratuki'||shiraUnlocked()))s.add(new Option(NAMES2[id],id,false,c===id));s.onchange=()=>wardrobe(s.value);
  let i=ALL7.indexOf(c),bday=String(i+1).padStart(2,'0')+'-'+String((i*7)%26+1).padStart(2,'0'),gift=dayKey().endsWith(bday);
  let card=put(null,'pm-card');card.append(charIcon(c));put('きずな '+EX.stats[c].b+'　誕生日 '+bday.replace('-','月')+'日','line',card);
  if(gift)btn('誕生日を祝う',()=>{if(book.partyDay?.[c]===dayKey())return tip('今日はお祝い済み！');(book.partyDay??={})[c]=dayKey();book.fruit+=3;save();sfx('gate');tip('お礼に星の実を３個もらったよ')});
  let h=btn('星の実を贈る　× '+book.fruit,()=>{book.fruit--;addStat(c,'b',3);saveEx();save();wardrobe(c);sfx('ok')});h.disabled=!book.fruit;
  btn('一緒にお話しする',()=>{let c2=room.mem.find(k=>k!==c)||'ribbon',t=NAMES2[c]+'「'+['あの石板、何かの地図みたい。','雲の上に小さな島が見えたよ。','時計の針を直してみたいな。','甘い匂いがする…おやつかな？','星の道を照らしてあげる。','雪のお城を作ろうよ。','炎の色が変わったよ！','砂を払うと何か読めそう。','影がもうひとつあるよ。','水の音、聞こえる？','風の向きが変わったね。','十三番目の星を見たことがある？'][i]+'」';
   let line=t+'\n'+NAMES2[c2]+'「'+(EX.stats[c].b>=15?'今度はふたりで秘密の場所へ行こうね。':'次の探検も一緒に行こう！')+'」';if(EX.stats[c].b>=15)record(NAMES2[c]+'の約束',line);log(line);put(line,'pm-card',card)});
  if(!D.chars[c].items?.wizard)return put('この仲間は専用の衣装で冒険します。');
  let grid=put(null,'pm-grid');for(let [j,it] of D.items.entries()){
   let need=[0,8,1,2,0,0,3,4,5][j],eq=S.cur[c]?.[it.slot]===it.id;let b=btn(it.name+(eq?' ✓':totalClear()<need?'（'+need+'面）':''),()=>{
    (S.cur[c]??={})[it.slot]=eq?null:it.id;persist();delete icrop[c];renderLeaders();wardrobe(c)
   },grid,eq?'sel':'');b.disabled=!eq&&totalClear()<need;b.prepend(thumb(c,it.id))
  }
 }
 function furnishing(g,i,x,y,t){
  g.save();g.translate(Math.round(x),Math.round(y));let b=(c,x,y,w,h)=>R_(g,c,x,y,w,h),brown='#764455',gold='#efbb64',dk='#352647',z=Math.sin(t/360);
  b('#53234555',-29,-3,58,6);b(brown,-25,-10,50,9);b(gold,-26,-12,52,4);
  if(i===0){b(gold,-4,-9,8,5);light(g,0,-36,36,.75);for(let j=-2;j<=2;j++)b(j<0?'#c8ffff':'#769cf3',j*5,-55+Math.abs(j)*8+3*z,6,39-12*Math.abs(j))}
  if(i===1){b('#678ac2',-21,-30,42,18);b('#c1ffff',-25,-36,50,8);b('#365d80',-8,-28,16,8);b(gold,-2,-26,5,5);b('#ebfdff',-21,-35,39,3);sym11(g,'star',0,-47+z*4,11,gold)}
  if(i===2||i===4){let s=furnSpr(i===2?'scope':'pot',0);g.drawImage(s.cv,-s.w/2,-s.h-10);if(i===4){b('#978397',-12,-52,24,30);b('#393451',-8,-42,4,4);b('#393451',5,-42,4,4);b(gold,-14,-54,28,5)}}
  if(i===3){b(gold,-18,-74,36,3);b(brown,-16,-73,32,61);b(dk,-10,-46,20,31);b(gold,Math.round(4*z)-1,-45,3,21);disc(g,gold,Math.round(6*z),-22,5);disc(g,'#ffeab2',0,-58,13);b(dk,-1,-67,2,10);b(dk,-9,-59,9,2)}
  if(i===5){let u=Math.round(z*12);b(dk,-33,-16,66,3);for(let j=-1;j<=1;j++){b(j?'#da6955':'#7295ba',u+j*19-8,-32,17,13);b('#ffe1a5',u+j*19-6,-30,10,5);disc(g,dk,u+j*19,-18,3)}}
  if(i===6){b(dk,-28,-64,56,52);b(brown,-26,-61,52,47);b(gold,-29,-65,58,4);b('#c07c56',-26,-39,52,4);for(let j=0;j<2;j++)for(let k=0;k<6;k++){b([gold,'#a4dfc2','#c55768'][k%3],k*8-23,j*22-56+(k===1?Math.round(6*z):0),6,16)}}
  if(i===7){b(dk,-30,-48,60,36);b('#61bbda',-28,-46,56,30);b('#adeef2',-28,-46,56,3);for(let j=0;j<6;j++){b('#ffe5bc',-27+j*9,-19,10,3);b('#82db7d',-25+j*9,-22-j%3*3,3,5+j%3*3);b('#e2ffff',-24+j*8,-42+Math.round(5*z+j),2,2)}for(let j=0;j<3;j++){let u=Math.round(16*Math.sin(t/670+j*2));b(j?gold:'#ed6858',u-5,j*7-40,9,5);b('#fff7df',u-8,j*7-40,3,3)}}
  if(activePiece===i&&performance.now()-touchAt<1800)for(let j=0;j<5;j++)sym11(g,'star',Math.sin(t/250+j)*22,-57-j*6+z*4,4,'#fff3a2');
  g.restore()
 }
 function annexDraw(){
  let g=roomCv.getContext('2d'),t=performance.now();g.setTransform(4,0,0,4,0,0);g.imageSmoothingEnabled=false;
  let garden=floor===2;
  if(!garden){
   g.drawImage(bgc&&bgBand===skyBand()?bgc:makeBg(skyBand()),0,0);
   for(let [i,[x,y]] of Object.entries(book.decor))furnishing(g,+i,x,y,t);
   if(!Object.keys(book.decor).length){g.fillStyle='#392743';g.font='bold 15px sans-serif';g.textAlign='center';g.fillText('探索で集めた家具を飾ろう',192,210)}
  }else{
   R_(g,'#7fbd79',0,0,384,336);for(let i=0;i<120;i++)R_(g,'#ade184',hsh(i,3)*384,hsh(i,4)*336,5,2);
   for(let i=0;i<=7;i++)g.drawImage(treeSpr(i%3),i*53-22,0);
   for(let i=0;i<4;i++){let x=55+i%2*142,y=90+Math.floor(i/2)*72,v=book.plot[i],k=v?fieldTick(v):0;R_(g,'#81563f',x,y,130,60);
    for(let j=0;j<4;j++){R_(g,v?.water?'#855346':'#b67e52',x+5,y+j*13+5,120,10);if(v){let a=x+20+j*29;R_(g,'#418453',a,y+30-k*8,4,12+k*8);disc(g,'#aada65',a-3,y+29-k*8,6);if(k===3)sym11(g,'star',a,y+9,10,'#ffdb50',brownLine)}}}
   if(skyBand()==='night')R_(g,'#15245154',0,0,384,336)
  }
  room.mem.forEach((c,i)=>{let a=D.chars[c].kind==='k'?'idle_down':'idle',s=charSpr(c,a,Math.floor(t/460)%D.chars[c].anims[a].length);g.drawImage(s.cv,93+96*i-s.cx/4,293-s.base/4,s.cv.width/4,s.cv.height/4)})
 }
 document.head.append(el('style','#pmFloors button{font-size:13px;padding:10px 3px;white-space:nowrap}.pm-grid button canvas{display:block;max-height:36px;margin:auto}#pmInfo{margin-top:6px}'));
 const brownLine='#74443d';
 boots.push(()=>{
  book.decor??={};book.plot??={};book.fruit??=0;
  let tabs=el('div',null,'tabs');tabs.id='pmFloors';roomCv.before(tabs);
  ['１階','２階','庭・畑'].forEach((t,i)=>btn(t,()=>changeFloor(i),tabs,i===0?'on':''));btn('衣装・お話',()=>wardrobe(),tabs);
  let info=el('div',null,'lab');info.id='pmInfo';roomCv.after(info);
  let a=btn('家具を選ぶ',catalogue,$('memBtn').parentNode);a.id='annex';a.hidden=true;
  pages.push(['限定家具',catalogue],['衣装と仲間',()=>wardrobe()],['星の菜園',garden]);
  let draw=roomDraw;roomDraw=()=>floor?annexDraw():draw();
  for(let type of ['pointerdown','pointerup','pointermove','pointercancel'])roomCv.addEventListener(type,e=>{
   if(!floor)return;e.stopImmediatePropagation();let r=roomCv.getBoundingClientRect(),x=(e.clientX-r.left)*384/r.width,y=(e.clientY-r.top)*336/r.height;
   if(type==='pointerdown'){if(floor===2)return garden();let a=Object.entries(book.decor).reverse().find(([i,[u,v]])=>Math.abs(x-u)<32&&y<=v+6&&y>=v-78);if(!a)return;activePiece=+a[0];touchAt=performance.now();dragPiece=[x-a[1][0],y-a[1][1],x,y];roomCv.setPointerCapture(e.pointerId)}
   if(!dragPiece)return;
   if(type==='pointermove')book.decor[activePiece]=[Math.max(32,Math.min(352,x-dragPiece[0])),Math.max(78,Math.min(324,y-dragPiece[1]))];
   if(type==='pointerup'||type==='pointercancel'){let tap=Math.hypot(x-dragPiece[2],y-dragPiece[3])<8;dragPiece=null;save();
    if(tap){sfx('pick');if(activePiece===3){book.clock=true;record('振り子時計の裏','「北、西、星。針を９時に重ねたら、星の地図をひらけ」');save();tip('時計の裏の暗号を探偵手帳に写したよ')}else tip(decor[activePiece][1]+'　✦　'+AREAS[decor[activePiece][0]].name)}}},true);
  api.floor=changeFloor;api.dress=wardrobe;api.garden=garden;api.catalogue=catalogue;
 });


// 7. Per-stage medals and optional searches
 const ranks=['かけだし探検家','見習い探偵','ひらめきの探偵','一人前の名探偵','真実の探究者','星読みの賢者','伝説の名探偵','ミステリーマスター'];
 const thresholds=[0,3,12,30,60,120,240,360];
 const medals=n=>[clearedStage(n),!!book.gems[n],!!book.bonus[n]];
 const stars=()=>Object.keys(AREAS).reduce((a,n)=>a+medals(+n).filter(Boolean).length,0);
 function rank(){let s=stars();return thresholds.filter(k=>s>=k).length-1}
 function label(n){return medals(n).map(k=>k?'★':'☆').join('')}
 let spotId,spot,radar=0;
 function hidden(){
  if(spotId===AREA)return spot;
  spotId=AREA;
  let [u,v]=AREAS[AREA].start,q=[[u,v]],seen=new Set([u+','+v]),ok=[];
  for(let [x,y] of q){
   if(y>9&&Math.abs(x-u)+Math.abs(y-v)>3&&!OBJ.some(o=>x===o.x&&y===o.y))ok.push([x*48+24,y*48+30]);
   for(let [i,j] of [[x-1,y],[x+1,y],[x,y+1],[x,y-1]]){let k=i+','+j;
    if(!seen.has(k)&&j>=9&&canStand(i*48+24,j*48+30)){q.push([i,j]);seen.add(k)}}}
  spot=ok[(AREA*13)%ok.length]||[u*48+24,v*48+30];return spot
 }
 function searchGem(){
  let [a,b]=hidden(),dist=Math.hypot(leader().x-a,leader().y-b);
  if(dist>44&&!(book.tool==='磁石の釣り竿'&&dist<138)){
   radar=performance.now()+20000;close();setMode('explore');tip('入口付近の光る星を探そう。近づいたら「しらべる」');return
  }
  book.gems[AREA]=true;save();close();sfx('ok');tip('隠し宝物を見つけた！ ★ ＋１')
 }
 actions.unshift(o=>{if(o||book.gems[AREA])return false;let [a,b]=hidden();if(Math.hypot(leader().x-a,leader().y-b)>44)return false;searchGem();return true});
 layers.push((g,t)=>{if(book.gems[AREA])return;let [a,b]=hidden(),x=a-xcam[0],y=b-xcam[1];
  if(t<radar||book.tool==='古びた鍵'){
   sym11(g,'star',Math.max(17,Math.min(367,x)),Math.max(17,Math.min(457,y)),12,'#ffdb50','#654044');light(g,x,y,32,.5)
  }else if(t%2400<740)sym11(g,'star',x,y,5,'#fffbad','#a57530')
 });
 function riddle(n){
  let a=2+n%8,b=1+Math.floor(n/8)%9,c=2+Math.floor(n/5)%6;
  let [q,v,why]=[
   ['★＋★＝'+2*a+'、★＋月＝'+(a+b)+'。月はいくつ？',b,'★は'+a+'。'],
   [''+a+'、'+(a+c)+'、'+(a+2*c)+'… 同じ間隔なら次は？',a+3*c,c+'ずつ増える。'],
   [a+'人が１回ずつ、全員と握手。全部で何回？',a*(a-1)/2,'全員の回数の合計を２で割る。'],
   ['今は'+a+'時。'+(12+b)+'時間後は12時間時計で何時？',(a+b-1)%12+1,'12時間でひと回り。'],
   ['一辺'+a+'cmの正方形を横に'+b+'個、隙間なく並べた。外周は何cm？',2*a*(b+1),'たてと横の合計を２倍。'],
   ['１段目は'+a+'個。１段ごとに１個増やすと'+c+'段で全部いくつ？',a*c+c*(c-1)/2,'初めと終わりの個数を足し、段数をかけて２で割る。']
  ][n%6];
  return {title:'星の特別問題',q,why,answer:String(v),choices:[],type:'number'}
 }
 function medalsPage(){
  view('探偵ライセンス');let i=rank(),s=stars();put('RANK '+(i+1)+'　'+ranks[i]+'　★ '+s+' / '+Object.keys(AREAS).length*3,'pm-card');
  if(i<7)put('次のランクまであと '+(thresholds[i+1]-s)+' 星');
  put(name()+'　'+label(AREA),'pm-caption');put('① クリア　② 隠し宝物　③ 特別問題');
  btn(book.gems[AREA]?'宝物を発見済み':'宝物を探す',searchGem).disabled=!!book.gems[AREA];
  btn(book.bonus[AREA]?'特別問題は解決済み':'特別問題に挑戦',()=>{let q=riddle(AREA);challenge(q,()=>{book.bonus[AREA]=true;save();medalsPage();tip(q.why+'　★ ＋１')},medalsPage)}).disabled=!!book.bonus[AREA];
  for(let m of Object.values(MODES)){let a=el('details'),count=m.areas.filter(clearedStage).length;a.append(el('summary',m.label+'　'+count+' / '+m.areas.length));body.append(a);
   for(let n of m.areas)put(label(n)+'　'+AREAS[n].name,'line',a)}
 }
 boots.push(()=>{
  book.gems??={};book.bonus??={};
  badges.push(()=>btn('★ '+stars()+'　'+ranks[rank()]+'　›　'+label(AREA),medalsPage));
  let oldSel=renderStageSel;renderStageSel=()=>{oldSel();let ids=MODES[stgMode].areas;$('stgList').querySelectorAll('.stgB').forEach((b,j)=>b.querySelector('small').prepend(label(ids[j])+'　'))};
  let oldSave=saveEx;saveEx=()=>{if(AREA<10&&clearedStage(AREA))EX.maxm.kids=Math.max(EX.maxm.kids,AREA+1);oldSave()};
  api.medals=medalsPage;api.stars=stars;api.hidden=hidden;api.riddle=riddle;
 });


// 8. Japan time, offline; rewards are unique to the assignment, not the attempt.
 const dayNumber=()=>Math.floor(Date.parse(dayKey())/86400000);
 const weekNumber=(d=dayNumber())=>Math.floor((d+3)/7);
 const weekDays=['月','火','水','木','金','土','日'];
 function dailyMaze(seed){
  let squares=new Set([0]),stack=[0],dirs=[-9,1,9,-1],i=0;
  while(stack.length){
   let a=stack.at(-1),d=dirs.filter(k=>{let b=a+2*k;return b>=0&&b<81&&Math.abs(b%9-a%9)<=2&&!squares.has(b)});
   if(!d.length){stack.pop();continue}
   let k=d[Math.floor(hsh(seed,i++,27)*d.length)];
   squares.add(a+k);squares.add(a+2*k);stack.push(a+2*k)
  }
  let list=[...squares].filter(x=>x!==0&&x!==80);
  return {squares,keys:mix(list,seed).slice(0,3)}
 }
 function award(id,t){
  if(!book.stamps[id]){book.stamps[id]=1;book.fruit++;save();sfx('gate');t+='　星の実 ＋１'}
  daily();tip(t)
 }
 function maze(d){
  view('日替わり星の迷宮',daily);put('３つの星を集めて扉へ。となりのマスをタップしても移動できるよ。','pm-card');
  const {squares,keys}=dailyMaze(d),need=new Set(keys);let pos=0,moves=0,cv=mkCv(324,324),g=cv.getContext('2d');body.append(cv);cv.style='display:block;width:min(100%,36dvh);touch-action:none;margin:auto';
  let desc=put(null,'pm-caption');
  function draw(){
   R_(g,'#272343',0,0,324,324);
   for(let v of squares){let x=(v%9)*36,y=Math.floor(v/9)*36;
    R_(g,'#59477d',x,y,36,36);R_(g,'#77619a',x+2,y+2,32,31);
    if(need.has(v))sym11(g,'star',x+18,y+18,13,'#ffe188','#5b3727');
    if(v===80){R_(g,'#352547',x+7,y+4,22,29);R_(g,need.size?'#a67459':'#7de9c4',x+10,y+7,16,24);R_(g,'#ffcf67',x+19,y+17,4,4)}
    if(v===pos)g.drawImage(charIcon(order[0]),x+2,y+1,32,34)
   }
   desc.textContent='★ '+(3-need.size)+' / 3　・　'+moves+' 歩'
  }
  function move(to){
   if(!squares.has(to)||Math.abs(pos%9-to%9)+Math.abs(Math.floor(pos/9)-Math.floor(to/9))!==1)return;
   pos=to;moves++;if(need.delete(to))sfx('pick');draw();
   if(pos===80&&!need.size){book.bestMaze=Math.min(book.bestMaze||Infinity,moves);award('m'+d,moves+'歩で脱出！')}
  }
  cv.onclick=e=>{let r=cv.getBoundingClientRect();move(Math.floor((e.clientX-r.x)*9/r.width)+9*Math.floor((e.clientY-r.y)*9/r.height))};
  let r=row();for(let [label,k] of [['←',-1],['↑',-9],['↓',9],['→',1]])btn(label,()=>move(pos+k),r);draw()
 }
 const seasons=['初詣のおみくじ','雪あかりの小径','ひな祭り','桜の道','こいのぼり','雨の日の図書館','七夕の短冊','夏祭り','十五夜','仮装パレード','もみじの庭','星降るクリスマス'];
 const events=[
 ['「い・ろ・は・に・ほ」を逆から読むと？','ほにはろい','いろはにほ'],
 ['六角形の雪の結晶が５つ。角は全部で？','30','25'],
 ['ひな壇に３人、５人、７人。合わせて何人？','15','12'],
 ['桜の花びらを５枚ずつ７組に。全部で何枚？','35','30'],
 ['風が西から東へ。風上を向くこいのぼりの口は？','西','東'],
 ['９時から正午まで本を読むと何分？','180','120'],
 ['短冊に「たぬき」とある。「たほたした」から「た」を抜くと？','ほし','たほし'],
 ['屋台は右から４番目、左から５番目。全部で何軒？','8','9'],
 ['15個の団子を同じ数ずつ３皿に。１皿は？','5','6'],
 ['かぼちゃは２個で１組。13個で何組できる？','6','7'],
 ['赤が８枚、黄が５枚。赤を何枚取ると同じ？','3','2'],
 ['星飾りは２個から始まり、段ごとに２倍。４段目はいくつ？','16','8']
 ];
 function weekly(d){
  let week=weekNumber(d),idx=(d+3)%7,code=mix(['青','白','金','緑','紅','紫','銀'],week),drop=mix(['庭','塔','港','森','池','丘','駅'],week+81);
  let wanted=(week*3+1)%7;
  view('週替わり事件簿',daily);
  put('姿を消した星の配達人。最後の手紙には「'+code[wanted]+'の印の場所で待つ」とだけ書かれている。','pm-card');
  put('月曜から１日１通、証言が届くよ。前の曜日もまとめて調べられます。');
  for(let j=0;j<7;j++){
   let k='w'+week+'-'+j;
   let b=btn(weekDays[j]+'曜　'+(book.stamps[k]?code[j]+'の印は「'+drop[j]+'」':j<=idx?'封を開ける':'まだ届いていません'),()=>{
    let q=riddle(week*7+j);q.title=weekDays[j]+'曜の手紙';
    challenge(q,()=>{book.stamps[k]=1;save();weekly(d)},()=>weekly(d))
   });b.disabled=j>idx||!!book.stamps[k]
  }
  let b=btn('配達人の行き先を推理',()=>challenge({title:'最後の手紙',q:code[wanted]+'の印があるのは？',answer:drop[wanted],choices:drop.filter(t=>t!==drop[wanted])},()=>award('w'+week,'配達人の落とした星を届けたよ'),()=>weekly(d)));
  b.disabled=!book.stamps['w'+week+'-'+wanted]&&code.filter((_,j)=>book.stamps['w'+week+'-'+j]).length<6
 }
 function daily(){
  let d=dayNumber(),m=Number(dayKey().slice(5,7))-1,week=weekNumber(d);
  view('本日の依頼');put(dayKey()+'　日本時間　・　初回は星の実をプレゼント','pm-caption');
  const task=(id,t,f)=>btn((book.stamps[id]?'✓　':'◇　')+t,f);
  let q=riddle(d*7+3);q.title='今日の謎解き';
  task('q'+d,q.title,()=>challenge(q,()=>award('q'+d,q.why),daily));
  task('m'+d,'日替わり星の迷宮',()=>maze(d));
  task('w'+week,'週替わり事件簿　消えた配達人',()=>weekly(d));
  let [t,v,a]=events[m],key=dayKey().slice(0,7);
  task(key,seasons[m],()=>challenge({title:seasons[m],q:t,answer:v,choices:[a]},()=>award(key,'季節の印を獲得！'),daily));
  put('これまでの依頼達成　'+Object.keys(book.stamps).filter(k=>!/^w\d+-/.test(k)).length+'件','pm-card')
 }
 boots.push(()=>{
  book.stamps??={};pages.unshift(['本日の依頼',daily]);api.daily=daily;api.maze=dailyMaze;api.today=dayNumber;
  let shortcut=btn('本日の依頼',daily,$('pg3').querySelector('#stgbtn').parentNode);
  document.head.append(el('style','#pg3 .mini button{padding:8px 3px}#pg3 .mini{gap:3px}#handbook summary{padding:8px 0;font-weight:bold}'));
 });


 // EXTENSIONS
 return api
})();
