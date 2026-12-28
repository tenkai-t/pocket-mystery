'use strict';
const gold='#ffe396',white='#fffdf5',JP='sans-serif',ser='serif',N='system-ui';let g
function grad(y,h,...cs){let l=g.createLinearGradient(0,y,0,y+h);cs.forEach((c,i)=>l.addColorStop(i/(cs.length-1),c));return l}
function box(x,y,w,h,c,r=0,s=null,l=2){g.beginPath();if(r)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}}
function oval(x,y,w,h,c,s,l=2){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}}
function poly(pts,c,s,l=2,close=true){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath();if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}}
function line(p,c,l=2){poly(p,null,c,l,false)}
function tx(t,x,y,size,col=white,align='center',font=JP,weight=700,outline=null,l=4){
g.font=weight+' '+size+'px "'+font+'"';g.textAlign=align;g.textBaseline='alphabetic';let m=g.measureText(t);y+=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
if(outline){g.strokeStyle=outline;g.lineWidth=l;g.strokeText(t,x,y)}g.fillStyle=col;g.fillText(t,x,y)}
function num(t,x,y,z,c=white,al='center',ol=null,l=4){tx(t,x,y,z,c,al,N,900,ol,l)}
function glow(x,y,r,c){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,a)}
function spark(x,y,r,c=white,edge=null){poly([[x,y-r],[x+r*.24,y-r*.24],[x+r*.78,y],[x+r*.24,y+r*.22],[x,y+r],[x-r*.24,y+r*.22],[x-r*.78,y],[x-r*.24,y-r*.24]],c,edge,1)}
function star(x,y,r,c='#ffe559',s='#71372d',l=1.5){poly(Array.from({length:10},(_,i)=>[x+Math.sin(i*Math.PI/5)*r*(i%2?.52:1),y-Math.cos(i*Math.PI/5)*r*(i%2?.52:1)]),c,s,l)}
function coin(x,y,r=13){oval(x,y+1,r*.88,r,'#d67920','#572f2a',2);oval(x,y-1,r*.84,r*.92,'#ffdf43','#fff4a8',1.5);oval(x,y-1,r*.55,r*.67,'#ffbb20','#e99518',1.5);box(x-r*.13,y-r*.5,r*.26,r*.8,'#fff29e');spark(x-r*.55,y-r*.7,r*.37)}
function bar(x,y,w,h,f,col,back='#312132',edge='#371e29'){box(x,y,w,h,back,h/2,edge,1.5);box(x+1,y+1,Math.max(1,(w-2)*f),h-2,col,h/2);if(h>=8)box(x+3,y+2,Math.max(1,(w-2)*f-5),2,'#ffffff77',2)}

const art={},TAU=2*Math.PI, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const url=k=>'./art/'+k+'.webp'
function image(k){
 if(!art[k]){let a=new Image();a.src=url(k);art[k]=a}
 return art[k]
}
const ready=k=>image(k).naturalWidth>0
function actor(i,f,x,y,h,flip=false,angle=0){
 let k='c'+Math.floor(i/3)
 if(!ready(k))return
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);g.scale(flip?-1:1,1)
 g.imageSmoothingEnabled=false;g.drawImage(art[k],96*f,96*(i%3),96,96,-Math.round(h/2),-h,h,h);g.restore()
}
function mob(id,x,y,h,flip=false,tilt=0,stretch=1){
 if(!ready('foes'))return
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(flip?-1:1,1);g.drawImage(art.foes,id%8*116,Math.floor(id/8)*116,116,116,-h/2,-h*stretch,h,h*stretch);g.restore()
}
function ring(x,y,r,c,t){
 glow(x,y,r*1.4,c+'66');oval(x,y,r,r*.34,c+'4a',c,2);oval(x,y,r-5,r*.34-3,null,white,1)
 for(let j=0;j<6;j++)spark(x+Math.sin(t+j*TAU/6)*r,y+Math.cos(t+j*TAU/6)*r*.34,4,c)
}
function background(id,t,mirror=false){
 let k='m'+id
 if(!ready(k)){box(0,0,560,700,'#241f43');tx('星を集めています…',280,350,22);return}
 g.save();if(mirror){g.translate(560,0);g.scale(-1,1)}
 g.drawImage(image(k),0,0,560,700)
 let night=[1,8,11].includes(id),petal=[2,10].includes(id),snow=id===5
 if(night)glow(280,592,94+Math.sin(t*2)*7,'#ffaf4c57')
 if(id===1){for(let [x,y] of [[192,58],[520,319],[461,135],[80,538]])glow(x,y,40,'#38cfff55')}
 if(id===3||id===7||id===9||id===2)for(let i=0;i<20;i++){let x=id===2?35+i*5:525-i%4*11,y=(id===2?358:280)+Math.sin(i*54)*36+(i%5)*6+Math.sin(t+i)*3;let r=Math.sin(i*4+t*3);if(r>0)spark(x,y,r*5)}
 for(let i=0;i<(reduced?6:night?46:27);i++){
 let a=i*32.71,x=(109+i*173+Math.sin(a+t*.69)*18+(petal?t*20:0))%560,y=(997+i*67+(petal||snow?t*(16+i%18):-(t*9)%700))%700
 let z=2.4+1.85*Math.sin(a+t*2)
 if(petal){g.save();g.translate(x,y);g.rotate(a+t);oval(0,0,z*1.3,z*.64,id===2?'#ff8f36':'#ffccda');g.restore()}
 else if(snow)oval(x,y,z*.6,z*.6,white)
 else if(night||id===6){glow(x,y,z*3,id===6?'#ff501dad':'#ffcf5c9b');spark(x,y,z,gold)}
 else if(z>3.1)spark(x,y,z,white)
 }
 g.restore()
}
function paintHome(t){
 let el=document.getElementById('home');if(!el)return
 g=el.getContext('2d');g.setTransform(2,0,0,2,0,0)
 box(0,0,560,1120,'#14132e')
 g.save();g.translate(0,145);background(1,t);g.restore()
 box(0,0,560,433,grad(0,433,'#0c0f2b','#291b4c','#3f3375cd','#22225200'))
 box(0,690,560,430,grad(690,430,'#100b2100','#1d1839','#171432','#120f29'))
 for(let i=0;i<108;i++)spark((i*79+34)%560,(i*143+66)%408,1.6+1.25*Math.sin(i+t*2),i%3?white:gold)
 glow(279,95,89,'#f7baff59');oval(277,92,32,32,'#fff1bd');oval(289,81,29,29,'#2f2051');spark(291,93,12,gold)
 let off=(t*110)%900
 if(off<400)for(let j=0;j<40;j++)box(505-off+j*2,29+off*.55-j,2,1.3,'rgba(255,235,175,'+(1-j/40)+')')
 g.save();g.translate(0,9*Math.sin(t*.6));let p=t*.25
 for(let i=0;i<5;i++){
 let n=[3,2,0,1,5][i],x=280+(i-2)*101,y=719+Math.cos(i-2)*37,h=i===2?134:109
 oval(x,y-5,42,11,'#12082088')
 let phase=(t*.62+i*.5)%5
 actor(n,phase<.72?7+Math.floor(phase*8):0,x,y+2*Math.sin(t*3+i),h, false,.015*Math.sin(t*2+i))
 }
 g.restore()
 for(let j=0;j<24;j++)spark(22+j*54%522,745-j*133%181+Math.sin(t*2+j)*9,2+Math.sin(j+t)*2,gold)
}
let effects=[],banner=null,notice=null,shake=0
function fx(kind,x,y,c,v,a,z){
 if(kind==='spawn'){if(b.mode!=='free')save.found[v+'-'+a]=1;if(v>=16){notice={title:mobNames[v]+'　出現！',time:1.65};tone('boss')}return}
 if(kind==='phase'){notice={title:'第二形態　'+mobNames[v],time:1.4};shake=.23;return}
 if(kind==='ultimate'){banner={who:v,name:a,c,duo:z,t:0,d:1.34};tone('skill');shake=.1;if(z>=0&&b.mode!=='free')save.link[z]=1;return}
 if(kind==='field'){notice={title:({2:'水門解放',6:'溶岩噴出',7:'天のいかずち'})[v],time:1.1};return}
 if(kind==='leak'){shake=.35;tone('leak')}
 if(kind==='hit'&&y<30)y=30
 if(kind==='kill')tone('kill')
 if(kind==='bolt')tone('shot')
 if(effects.length<110)effects.push({kind,x,y,c,v,a,z,t:0,d:({bolt:.23,hit:.58,kill:.68,leak:.45,burst:.58})[kind]||.6})
}
function unitDraw(u,t,b,x){
 let {i,y}=u,sel=chosen===i,glowC=colors[i],fl=(u.side<0)!==b.mirror
 let f=u.side?1:0,dx=0,dy=0,rot=0,s=i===2||i===3?82:92
 if(u.move>0&&u.from&&b.state==='fight'){
 const p=1-u.move/.46;x=(b.mirror?560-u.from[0]:u.from[0])*(1-p)+x*p;y=u.from[1]*(1-p)+y*p;f=3+Math.floor(p*10)%4;dy=-Math.abs(Math.sin(p*12))*4
 }else if(u.skill>0)f=7+clamp(Math.floor((1.1-u.skill)*5.45),0,5)
 else if(b.win)f=13+Math.floor(t*7)%6
 else if(b.defeat)f=19
 else if(u.cast>0&&b.state==='fight'){
 let p=1-u.cast/.34;dx=(fl?-1:1)*Math.sin(p*Math.PI)*6;dy=-4*Math.sin(p*Math.PI);rot=dx*.015
 if([1,3,4,10].includes(i)&&power(b,u).cd>.6){f=7+Math.floor(p*5)}
 else f=[4,5,6,1][Math.floor(p*4)]
 }else{dy=Math.sin(t*3+i)*1.7;rot=.016*Math.sin(t*2+i)}
 oval(x,y,31,10,'#100c255c');oval(x,y-1,24,6,'#15091b57')
 if(sel||u.gauge>=100)ring(x,y-2,39,sel?'#ffe784':glowC,t*1.9)
 if(u.branch){glow(x,y-39,58,u.branch===1?'#ff815f74':'#8af6f684');for(let j=0;j<6;j++)spark(x+Math.sin(j*11+t)*32,y-(j*11+t*19)%74,3,u.branch===1?'#ffd87f':'#d6fcff')}
 actor(i,f,x+dx,y+dy+3,s,fl&&f!==0,rot)
 if(save.style[i]){let a=save.style[i];let col=['',gold,'#80fffc','#ffb1ec'][a];spark(x+28,y-63+Math.sin(t*4+i)*5,10,col,'#683c65');for(let j=0;j<a;j++)spark(x-25+j*8,y-60+Math.sin(j+t)*6,5,col)}
 for(let j=0;j<u.lv;j++)star(x+(j-(u.lv-1)/2)*13,y+7,7,'#ffe161','#582633',1.7)
 if(u.sick>0)tx('↓',x,y-88,22,'#fcaaff','center',JP,800,'#38224d',3)
}
function enemyDraw(m,t,x,mirror){
 let y=m.y,h=m.small?33:m.boss?95:m.id===4?66:55,ph=m.age*9+m.uid*2,air=flying(m.id)
 let bounce=m.ice>0?0:air?9+Math.sin(ph*.5)*5:Math.max(0,Math.sin(ph))*5
 oval(x,y+1,h*.33,h*.11,'#251c325e');y-=bounce
 g.save()
 if(m.hidden)g.globalAlpha=.32
 if(m.phase)glow(x,y-h/2,65,'#ff468aa8')
 if(m.burn>0)for(let j=-2;j<3;j++){let l=(t*53+j*25)%37;glow(x+j*7,y-l,14,'#ff5211bb');spark(x+j*7,y-l,4,'#ffdf61')}
 mob(m.id,x,y+4,h,(!m.left)!==mirror,m.ice>0?0:Math.sin(ph)*.052,m.id<=1?1+.085*Math.sin(ph):1)
 if(m.flash>.04)glow(x,y-h*.5,h*.6,'#fff5cdbb')
 if(m.slow>0||m.ice>0){oval(x,y-4,h*.42,7,'#5eeeff88','#ceffff',2);spark(x+15,y-24,7,'#c1ffff');if(m.ice>0)poly([[x-h*.44,y],[x-h*.42,y-h*.6],[x,y-h],[x+h*.42,y-h*.6],[x+h*.44,y]],'#6abfff5e','#b1fbff',2)}
 g.restore()
 if(m.tier) spark(x-h*.38,y-h+5,8,['',gold,'#95eeff','#de97ff'][m.tier],'#28213f')
 bar(x-h*.33,y-h-5,h*.66,6,clamp(m.hp/m.max,0,1),m.weak>0?'#d5a3ff':'#ff5973')
}
function particle(e,x,p,mirror){
 let {y,c,v,a,z}=e
 g.save()
 if(e.kind==='bolt'){
 let end=mirror?560-a:a
 for(let j=0;j<6;j++){
 let k=clamp(p*1.25-j*.065,0,1),xx=x+(end-x)*k,yy=y+(z-y)*k-Math.sin(k*Math.PI)*(v===1?29:10)
 g.globalAlpha=1-j*.135
 glow(xx,yy,14-j,c+'be')
 if(j>0){oval(xx,yy,(6-j)*.84,(6-j)*.84,c);continue}
 g.save();g.translate(xx,yy);g.rotate(k*4.2)
 if(v===2||v===9){
 for(let n=0;n<3;n++){g.rotate(Math.PI/3);line([[-12,0],[12,0]],'#175488',3);line([[-12,0],[12,0]],'#d9ffff',2);line([[6,-4],[9,0],[6,4]],'#ccffff',1.8)}
 }else if(v===3){glow(0,0,21,'#ff772678');oval(0,0,9,8,'#ff6a24','#ffe265',1.8);spark(0,0,7,'#fff1b3')}
 else if(v===5||v===7){for(let q=-1;q<=1;q++)line([[-11,-7+q*6],[3,1+q*6],[12,2+q*6]],'#fff0cb',2.3)}
 else if(v===1||v===11){oval(0,0,11,11,null,c,2);spark(0,0,11,'#faf2ff',c);spark(-10,6,5,gold)}
 else if(v===6){oval(0,0,8,8,'#363356','#b8e2ff',2);oval(-3,-2,3,3,white)}
 else star(0,0,11,gold,white,1.3)
 g.restore()
 }
 }else if(e.kind==='hit'){
 if(p<.28){spark(x,y,16*(1-p*2),white,c);spark(x+11,y+5,7,c)}
 g.globalAlpha=Math.min(1,(1-p)*3);num(v,x+10,Math.max(17,y-33-p*32),v>=100?25:20,v>=100?'#ffe14d':white,'center','#391633',4)
 }else{
 g.globalAlpha=1-p;let r=e.kind==='burst'?v:33
 oval(x,y,3+r*p,3+r*p,null,c,2)
 for(let j=0;j<9;j++)spark(x+Math.sin(j*7)*p*r*1.6,y+Math.cos(j*7)*p*r*1.6-p*12,7-5*p,c)
 if(e.kind==='kill'&&v>0){coin(x-10,y-p*45,8);num('+'+v,x+10,y-p*45,16,gold,'center','#341930',3)}
 }
 g.restore()
}
function cinematic(t){
 let {who,name,c,d,duo}=banner,p=banner.t/d
 let a=Math.min(1,p*6,(1-p)*5)
 g.save();g.globalAlpha=clamp(a,0,1)
 box(0,0,560,700,'#0e0b3588')
 for(let i=0;i<30;i++){
 let x=(i*271+100*p)%560,y=(i*137+690*p)%700
 glow(x,y,23,c+'a5');spark(x,y,3+Math.sin(i)*3)
 }
 let y=342,slide=(1-a)*185
 g.translate(slide,0);poly([[-250,y-60],[697,y-135],[690,y+43],[-250,y+124]],grad(y-90,180,'#302056','#121634','#493079'),gold,3)
 glow(126,y,127,c+'9a')
 for(let i=0;i<10;i++)spark(106+Math.cos(t+i)*94,y+Math.sin(t+i)*81,6+i%4,gold)
 who.forEach((i,j)=>actor(i,7+clamp(Math.floor(p*7),0,5),who.length===1?128:78+j*113,y+93,who.length===1?196:154,j===1))
 tx(duo<0?'✧  '+names[who[0]]+'   必殺技  ✧':'✧  連 携 技  ✧',387,y-43,21,gold)
 tx(name,386,y+9,Math.min(34,308/Math.max(1,name.length)),white,'center',ser,800,'#372052')
 line([[274,y+44],[502,y+44]],gold,1.5);spark(388,y+44,8,gold)
 g.restore()
}
function paintBattle(b,t,dt){
 g=canvas.getContext('2d');g.setTransform(2,0,0,2,0,0);g.lineJoin='round';g.lineCap='round'
 let map=grounds[b.map],X=x=>b.mirror?560-x:x,u=unitAt(b,chosen)
 g.save()
 if(shake>0&&!reduced){g.translate(Math.sin(t*66)*shake*12,Math.cos(t*62)*shake*9);shake-=dt}
 background(b.map,t,b.mirror)
 if(b.state==='prep'){
 for(let j=0;j<8;j++){
 let [x,y]=at(map,(t*96+j*map.len/8)%map.len);spark(X(x),y,9,'#fff7bf','#a46937')
 }
 }
 if(u&&rangeOn){let x=X(u.x),r=power(b,u).range
 oval(x,u.y,r,r,'#40cbd931','#ffffdc',2.6);g.setLineDash([8,7]);oval(x,u.y,r-5,r-5,null,'#267784',2);g.setLineDash([])
 }
 if(u&&rangeOn)for(let q of linked(b,u.i)){let v=q.a===u?q.z:q.a;g.setLineDash([4,6]);line([[X(u.x),u.y],[X(v.x),v.y]],'#fff6a0',2.5);g.setLineDash([])}
 map.pads.forEach(([x,y],p)=>{
 if(b.hero.some(q=>q.pad===p))return
 x=X(x);let big=(!u||moving)&&p>=0
 if(!big&&b.state!=='prep')return
 let a=big?25:18,c=[3,5].includes(p)?'#ffdc75':'#fff9d3'
 if(big)glow(x,y,38,'#ffdf748a')
 oval(x,y,a,a*.72,'#1f163ba8',c,2);box(x-9,y-2,18,4,c,1);box(x-2,y-9,4,18,c,1)
 if([3,5].includes(p))star(x+15,y-12,7)
 })
 for(let v of [...b.hero,...b.foes].sort((a,z)=>a.y-z.y))if(v.uid)enemyDraw(v,t,X(v.x),b.mirror);else unitDraw(v,t,b,X(v.x))
 for(let e of effects){e.t+=dt;particle(e,X(e.x),Math.min(1,e.t/e.d),b.mirror)}
 effects=effects.filter(e=>e.t<e.d)
 if(b.state==='prep'){
 let msg=moving?'移動先の ＋ をタップ':!u?names[chosen]+' を置く ＋ をタップ':b.wave?'第'+b.wave+'波を防衛！　次の準備をしよう':'仲間を選んで ＋ に配置'
 box(84,632,392,49,'#15102cd9',24,gold,1.6);tx(msg,280,657,19,white)
 }
 let boss=b.foes.find(m=>m.boss)
 if(boss){box(28,8,504,53,'#17102ae8',12,gold,1);tx(mobNames[boss.id],280,25,19,gold);bar(57,42,446,10,clamp(boss.hp/boss.max,0,1),'#ef416e')}
 if(b.combo>=4&&b.comboT>0)num(b.combo+' COMBO',535,608,23,gold,'right','#452643')
 if(notice&&!banner){notice.time-=dt;if(notice.time<0)notice=null;else{box(93,492,374,52,'#251632e8',8,gold);tx(notice.title,280,518,22,gold)}}
 if(banner)cinematic(t)
 g.restore()
}

