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
function mob(id,x,y,h,flip=false,tilt=0,stretch=1){
 if(!ready('foes'))return
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(flip?-1:1,1);g.drawImage(art.foes,id%8*116,Math.floor(id/8)*116,116,116,-h/2,-h*stretch,h,h*stretch);g.restore()
}
function ring(x,y,r,c,t){
 glow(x,y,r*1.4,c+'66');oval(x,y,r,r*.34,c+'4a',c,2);oval(x,y,r-5,r*.34-3,null,white,1)
 for(let j=0;j<6;j++)spark(x+Math.sin(t+j*TAU/6)*r,y+Math.cos(t+j*TAU/6)*r*.34,4,c)
}
function background(id,t,mirror=false,field,terrain=false){
 let k=(field||terrain?'t':'m')+id
 if(!ready(k)){box(0,0,560,700,'#241f43');tx('星を集めています…',280,350,22);return}
 g.save();if(mirror){g.translate(560,0);g.scale(-1,1)}
 g.drawImage(field||terrain?terrainLayer(id,field):image(k),0,0,560,700)
 if(field)roads(field,id,t)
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
 if(kind==='phase'){notice={title:(a===2?'最終形態　':'第二形態　')+mobNames[v],time:1.4};shake=.23;return}
 if(kind==='ultimate'){banner={who:v,name:a,c,duo:z,t:0,d:reduced?.48:[z>=0?3.6:3.15,1.35,.46][save.show]};tone('skill');shake=.1;if(z>=0&&b.mode!=='free')save.link[z]=1;return}
 if(kind==='field'){notice={title:({2:'水門解放',6:'溶岩噴出',7:'天のいかずち'})[v],time:1.1};return}
 if(kind==='leak'){shake=.35;tone('leak')}
 if(kind==='hit'&&y<30)y=30
 if(kind==='kill')tone('kill')
 if(kind==='warn'){tone('warn');return}
 if(kind==='impact')tone('impact')
 if(kind==='bolt')tone([5,7,15].includes(v)?'slash':[2,9,12].includes(v)?'ice':'shot')
 if(effects.length<110)effects.push({kind,x,y,c,v,a,z,t:0,d:({bolt:.23,hit:.58,kill:.68,leak:.45,burst:.58})[kind]||.6})
}
function unitDraw(u,t,b,x){
 let {i,y}=u,sel=chosen===i,glowC=colors[i],fl=(u.side<0)!==b.mirror
 let f=u.side?1:0,dx=0,dy=0,rot=0,s=i===2||i===3?68:71
 if(u.move>0&&u.from&&b.state==='fight'){
 const p=1-u.move/.46;x=(b.mirror?560-u.from[0]:u.from[0])*(1-p)+x*p;y=u.from[1]*(1-p)+y*p;f=3+Math.floor(p*10)%4;dy=-Math.abs(Math.sin(p*12))*4
 }else if(u.skill>0)f=7+clamp(Math.floor((1.1-u.skill)*5.45),0,5)
 else if(b.win)f=13+Math.floor(t*7)%6
 else if(b.defeat)f=19
 else if(u.cast>0&&b.state==='fight'){
 let p=1-u.cast/u.span,melee=[5,7,15].includes(i),step=Math.sin(p*Math.PI)
 dx=(fl?-1:1)*step*(melee?16:i===6?-6:5);dy=-step*([2,3,5,10,15].includes(i)?11:4);rot=dx*.012
 let up=u.ty<u.y-55&&Math.abs(u.tx-u.x)<67
 f=p<.24&&up?2:melee?[3,4,6,1][Math.floor(p*4)]:7+Math.floor(p*6)
 }else{dy=Math.sin(t*3+i)*1.7;rot=.016*Math.sin(t*2+i)}
 y+=23
 oval(x,y,28,9,'#100c255c');oval(x,y-1,24,6,'#15091b57')
 if(sel||u.gauge>=100)ring(x,y-2,31,sel?'#ffe784':glowC,t*1.9)
 if(u.branch){glow(x,y-39,58,u.branch===1?'#ff815f74':'#8af6f684');for(let j=0;j<6;j++)spark(x+Math.sin(j*11+t)*32,y-(j*11+t*19)%74,3,u.branch===1?'#ffd87f':'#d6fcff')}
 if(u.branch)accessory({...u,cast:0,skill:0},x+dx,y+dy,fl?-1:1,t)
 actor(i,f,x+dx,y+dy+3,s,fl&&f!==0,rot)
 if(u.cast>0||u.skill>0)accessory({...u,branch:0},x+dx,y+dy,fl?-1:1,t)
 if(u.stun>0)for(let j=0;j<3;j++)star(x+Math.sin(t*9+j*2.1)*22,y-70+Math.cos(t*9+j*2.1)*6,6)
 if(save.style[i]){let a=save.style[i];let col=['',gold,'#80fffc','#ffb1ec'][a];spark(x+28,y-63+Math.sin(t*4+i)*5,10,col,'#683c65');for(let j=0;j<a;j++)spark(x-25+j*8,y-60+Math.sin(j+t)*6,5,col)}
 for(let j=0;j<u.lv;j++)star(x+(j-(u.lv-1)/2)*13,y+7,7,'#ffe161','#582633',1.7)
 if(u.sick>0)tx('↓',x,y-88,22,'#fcaaff','center',JP,800,'#38224d',3)
}
function enemyDraw(m,t,x,mirror){
 let y=m.y,h=m.small?33:m.boss?95:m.id===4?66:55,ph=m.age*9+m.uid*2,air=flying(m.id)
 if(m.phase)h+=6*m.phase
 y+=m.boss?31:m.small?13:21
 if(m.warn>0){
  let p=1-m.warn/m.wind
  y-=m.id===16?Math.sin(p*Math.PI)*52:0
  x+=clamp((mirror?560-m.tx:m.tx)-x,-24,24)*Math.sin(p**5*Math.PI)
  glow(x,y-27,h,'#fa395698')
 }
 let hop=m.id===11||m.id===5?13:m.id===4||m.id===14?2:m.id===0||m.id===1?8:5
 let bounce=m.ice>0?0:air?9+Math.sin(ph*.5)*5:Math.max(0,Math.sin(ph))*hop
 if(!m.ice&&m.y>10){
  if(air)for(let j of [-1,1])line([[x+j*h*.22,y-32],[x+j*h*.42,y-31+Math.sin(ph)*8]],'#edffff96',2)
  if([3,4,5,8,14].includes(m.id)&&Math.cos(ph)>.54)for(let j of [-1,1])oval(x+j*14,y-2,5,2,'#ffeeac91')
  if(m.id===15||m.id===12)glow(x,y-bounce-14,26,'#ff682ab3')
  if(m.id===9&&m.hidden)for(let j=0;j<4;j++)oval(x-16+j*10,y-5+Math.sin(t*9+j)*3,5,4,'#8d5637')
 }
 oval(x,y+1,h*.33,h*.11,'#251c325e');y-=bounce
 g.save()
 if(m.hidden)g.globalAlpha=.32
 if(m.phase)glow(x,y-h/2,65,'#ff468aa8')
 if(m.burn>0)for(let j=-2;j<3;j++){let l=(t*53+j*25)%37;glow(x+j*7,y-l,14,'#ff5211bb');spark(x+j*7,y-l,4,'#ffdf61')}
 mob(m.id,x,y+4,h,(!m.left)!==mirror,m.ice>0?0:Math.sin(ph)*.052,m.id<=1?1+.085*Math.sin(ph):1)
 if(m.id===16&&m.phase){star(x,y-h+7+Math.sin(t*4)*5,15,gold,'#ae3c4a')}
 if(m.phase===2)for(let j=0;j<7;j++)spark(x+Math.cos(t*4+j)*57,y-50+Math.sin(t*4+j)*56,12,'#ff91ff')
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
 if(v===13)tx('♪',0,0,23,c,'center',JP,800,'#30243b')
 else if(v===4||v===8||v===16){box(-5,-12,10,24,white,1,c,2);spark(0,0,6,v===16?'#d3422d':'#a5529a')}
 else if(v===10||v===15){line([[-15,-9],[-5,4],[12,7],[18,0]],c,5);spark(4,6,6)}
 else if(v===17){oval(0,0,10,10,'#4d2855',c);for(let a of [-1,1])oval(a*7,-9,4,4,c)}
 else if(v===2||v===9){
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
 g.globalAlpha=1-p;let r=e.kind==='burst'||e.kind==='impact'?v:33
 oval(x,y,3+r*p,3+r*p,null,c,2)
 for(let j=0;j<9;j++)spark(x+Math.sin(j*7)*p*r*1.6,y+Math.cos(j*7)*p*r*1.6-p*12,7-5*p,c)
 if(e.kind==='kill'&&p<.68)mob(a,x,y+14-19*Math.sin(p*4),Math.max(8,(a>=16?90:46)*(1-p)),false,p*.52)
 if(e.kind==='kill'&&v>0){coin(x-10,y-p*45,8);num('+'+v,x+10,y-p*45,16,gold,'center','#341930',3)}
 }
 g.restore()
}
function cinematic(t,p){
 let {who,name,c,d,duo}=banner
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
// The coloured pedestal stays on the cell even after its unit moves or attacks.
function highPlatform(x,y,t,occupied,focus){
 g.save();g.translate(x,y)
 const shine=!reduced&&!occupied?Math.sin(t*3):0
 const edge=focus?'#fffef2':'#ffdf74'
 if(!occupied)glow(0,0,49+shine*3,'#ffde6aae')
 box(-33,-30,66,64,'#a1511e',8,'#4b281e',3)
 box(-33,-33,66,62,'#ffbf39',8,'#572e23',2.5)
 box(-30,-30,60,56,occupied?'#67421fbf':'#2c2353',6,edge,3)
 for(let a of [-1,1]){
  line([[a*26,29],[a*16,29]],'#ffdc70',2)
  if(!occupied)spark(a*20,-10+shine*1.6,4+shine,'#fff6b3')
 }
 if(occupied){
  // Keep the badge clear of both the portrait and the level stars at the feet.
  box(-33,-33,23,23,'#322052',6,'#ffda69',2)
  star(-21.5,-21,9.5,'#ffcb36','#fffaad',1.3)
 }else{
  star(0,-12,14+shine,'#ffca34','#fff4a8',2)
  tx('高台',0,13,19,'#fff5bb','center',JP,900)
 }
 g.restore()
}
function siteFrame(x,y,active,focus,dim=false){
 const edge=focus?'#ffe182':active?'#fffbd2c4':'#fffde480'
 const inner=focus?'#fff6a250':active?'#e1ffc72b':'#ffffee0a'
 g.save()
 if(dim)g.globalAlpha=.60
 box(x-33.5,y-33.5,67,67,inner,3,focus?'#55331b':active?'#214336b8':'#112f4085',focus?4:2.5)
 box(x-32.5,y-32.5,65,65,null,3,edge,focus?3:1.25)
 if(active||focus){
  for(let a of [-1,1])for(let k of [-1,1]){
   line([[x+a*23,y+k*32],[x+a*32,y+k*32],[x+a*32,y+k*23]],focus?'#fff4b7':'#fffddba1',focus?4:2)
  }
 }
 g.restore()
}
function guidance(board,t,X){
 const paths=board.kind===7?[board.paths[b.wave%2]]:board.paths
 for(let path of paths){
  let [px]=path.line[1],y=11+(reduced?0:Math.sin(t*4)*3)
  let x=X(px)
  for(let j=0;j<2;j++){
   let h=y+j*9
   line([[x-9,h],[x,h+6],[x+9,h]],'#652c26',6)
   line([[x-9,h],[x,h+6],[x+9,h]],'#fff5b9',3.2)
  }
  for(let d=(reduced?0:t*62)%(TILE*2);d<path.len-TILE*.7;d+=TILE*2){
   let [a,h]=at(path,d),[e,k]=at(path,d+1)
   if(h<42)continue
   g.save();g.translate(X(a),h);g.rotate(Math.atan2(k-h,X(e)-X(a)))
   line([[-4,-6],[3,0],[-4,6]],'#69432c9e',4.5)
   line([[-4,-6],[3,0],[-4,6]],'#fff9dabb',2.5);g.restore()
  }
 }
}
function drawSites(map,t,X,u){
 const locked=b.mode==='puzzle'&&b.wave>0
 const placing=(!u||moving)&&!locked
 const showPads=!locked&&(placing||b.state==='prep')
 const preview=placementPreview(map,u)
 for(let [p,[x,y]] of map.pads.entries()){
  const high=highTile(map,p)
  if(!showPads&&!high)continue
  const taken=b.hero.some(q=>q.pad===p)
  const focus=preview?.pad===p
  if(high)highPlatform(X(x),y,t,taken||focus,focus)
  else if(!taken)siteFrame(X(x),y,placing,focus)
 }
 if(!preview)return
 let x=X(preview.x),y=preview.y,r=power(b,preview).range
 let ok=b.coins>=(u?(b.state==='prep'?0:15):roles[chosen][1])
 oval(x,y,r,r,ok?'#14dfff28':'#ff3b4227',ok?'#d3fffb':'#ff7969',2)
 for(let q of b.hero)if(q!==u&&pairs.some(a=>a[0]===q.i&&a[1]===chosen||a[0]===chosen&&a[1]===q.i)&&dist(preview,q)<=r+power(b,q).range){
  g.setLineDash([6,4]);line([[x,y],[X(q.x),q.y]],'#fff49e',3);g.setLineDash([])
 }
 g.save();g.globalAlpha=.72;actor(chosen,0,x,y+26,71);g.restore()
}

function paintBattle(b,t,dt){
 g=canvas.getContext('2d');g.setTransform(2,0,0,2,0,0);g.lineJoin='round';g.lineCap='round'
 let map=land(b),X=x=>b.mirror?560-x:x,u=unitAt(b,chosen)
 g.save()
 if(shake>0&&!reduced&&save.show!==2){g.translate(Math.sin(t*66)*shake*12,Math.cos(t*62)*shake*9);shake-=dt}
 background(b.map,t,b.mirror,map)
 if(b.state==='prep')guidance(map,t,X)
 if(rangeOn)for(let v of b.hero)if(v!==u){
  let r=power(b,v).range;oval(X(v.x),v.y,r,r,'#49edff0e','#dafeff8a',1.7)
 }
 if(u&&rangeOn&&!moving){let x=X(u.x),r=power(b,u).range
 oval(x,u.y,r,r,'#40cbd931','#ffffdc',2.6);g.setLineDash([8,7]);oval(x,u.y,r-5,r-5,null,'#267784',2);g.setLineDash([])
 }
 if(u&&rangeOn&&!moving)for(let q of linked(b,u.i)){let v=q.a===u?q.z:q.a;g.setLineDash([4,6]);line([[X(u.x),u.y],[X(v.x),v.y]],'#fff6a0',2.5);g.setLineDash([])}
 drawSites(map,t,X,u)
 alerts(b,X,t)
 for(let v of [...b.hero,...b.foes].sort((a,z)=>a.y-z.y))if(v.uid)enemyDraw(v,t,X(v.x),b.mirror);else unitDraw(v,t,b,X(v.x))
 for(let e of effects){e.t+=dt;particle(e,X(e.x),Math.min(1,e.t/e.d),b.mirror)}
 effects=effects.filter(e=>e.t<e.d)
 if(b.combo>=4&&b.comboT>0)num(b.combo+' COMBO',535,608,23,gold,'right','#452643')
 if(notice&&!banner){notice.time-=dt;if(notice.time<0)notice=null;else{box(93,492,374,52,'#251632e8',8,gold);tx(notice.title,280,518,22,gold)}}
 if(banner)flourish(t,X)
 g.restore()
}

