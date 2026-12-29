'use strict';
// IDs are stable even though the defense save predates the main atlas.
const ids=['ribbon','witch','kohaku','astra','miko','neko','maid','rake','puppet','onsen','kiyomebi','shiratuki','shion','riku','kanata','rei','kaede','belle']
const host=(()=>{try{return parent!==window&&parent.PMDefense||null}catch{return null}})()
const D={chars:Object.fromEntries(ids.map((id,i)=>[id,{kind:i===2||i===3?'k':'h',items:{}}]))},S={cur:{}}
const liveCast=host?.Cast||Cast
if(host)ids.forEach((id,i)=>names[i]=host.labels[id]||names[i])
else Cast.install(D.chars)
function actor(i,f,x,y,h,flip=false,angle=0){
 const id=ids[i],side=i===2||i===3?'':'_side'
 let a=f===0?liveCast.front(id):f===1?'idle'+side:f===2?'idle_up':f<7?'walk'+side:f<13?'special':f<19?'joy':'sleep'
 let k=f<3?Math.floor(now*3+i)%8:f<7?(f-3)*2:f<13?f-6:f<19?f-12:0
 let {cv,cx,base}=liveCast.render(id,a,k),scale=h/200
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);g.scale(flip&&liveCast.mirror(id,a)?-1:1,1)
 g.imageSmoothingEnabled=false;g.drawImage(cv,-cx*scale,-base*scale,cv.width*scale,cv.height*scale);g.restore()
}
let fieldArt,cacheId
function roads(map,id,t){
 let key=map.kind+'-'+id
 if(key!==cacheId){
  cacheId=key
  let prev=g;fieldArt=document.createElement('canvas');fieldArt.width=560;fieldArt.height=700
  g=fieldArt.getContext('2d');g.lineCap='round';g.lineJoin='round'
  const dark=[1,8,11].includes(id),ice=id===5,lava=id===6
  const palette=dark?['#1c1947','#756bac','#a09ade','#786eb4']:ice?['#547aaf','#91ceeb','#fffefc','#c2e6fe']:lava?['#5a2521','#eb854f','#ffbb6c','#b56c51']:['#744332','#b47b44','#ffde89','#eab564']
  if(map.kind===4){
   box(248,0,64,700,'#444544');box(250,0,60,700,'#6ddaf5');box(254,0,52,700,'#288bb2')
   for(let y=0;y<700;y+=7)box(254+Math.sin(y*6)*18+18,y,8+y%13,2,'#8aeaffaa')
  }
  for(let [width,color] of [[47,'#1a0a2455'],[43,palette[0]],[40,palette[1]],[36,palette[2]],[30,palette[3]]])
   for(let p of map.paths)line(p.line,color,width)
  for(let p of map.paths){
   for(let v=0;v<p.len;v+=5){
    let [x,y]=at(p,v),[a,d]=at(p,v+1),r=Math.sin(v*456)*14
    g.save();g.translate(Math.round(x),Math.round(y));g.rotate(Math.atan2(d-y,a-x))
    for(let j of [-1,1]){box(-2,j*19,4,2,palette[v%3?1:2]);if(v%4===0)box(1,j*21,3,2,palette[0])}
    box(-2,r,3+v%6,2,v%3?'#ffefb753':'#58373438',1);box(-2,r+2,4,1,'#4e2d2a24')
    if(v%25===0)line([[0,-11],[2,-4],[0,1],[2,11]],'#632d341c',1)
    g.restore()
   }
  }
  function bridge(x,y,w){
   box(x-w/2-3,y-24,w+6,56,'#1a132c77',5)
   for(let j=-w/2;j<w/2;j+=8){box(x+j,y-21,8,42,'#81402b');box(x+j+1,y-21,6,39,j%3?'#d18346':'#e69d50');box(x+j+1,y-18,1,36,gold)}
   for(let k of [-23,20]){box(x-w/2,y+k,w,5,'#542437');box(x-w/2,y+k,w,2,gold);for(let j of [-w/2,0,w/2])box(x+j-4,y+k-5,8,10,'#9e4c32',1,gold,1)}
  }
  if(map.kind===4)for(let y of [90,235,382,532,635])bridge(280,y,80)
  if(map.kind===5)bridge(350,230,64)
  if(map.kind===6)for(let y of [218,340,473])for(let k of [-1,1]){
   let x=280+k*12
   box(x-8,y+k*28-14,16,28,'#49354c',2,gold,1);box(x-6,y+k*28-12,12,19,'#c24c4f');star(x,y+k*28-3,5)
  }
  g=prev
 }
 g.save();g.imageSmoothingEnabled=false;g.drawImage(fieldArt,0,0)
 let [x,y]=map.castle;oval(x,y,51,13,'#20162677');glow(x,y-40,75,'#fff7bb8a')
 if(ready('forts'))g.drawImage(image('forts'),id%4*160,Math.floor(id/4)*160,160,160,x-55,y-99,110,110)
 spark(x,y-82+Math.cos(t*3)*3,9,gold);g.restore()
}
function alerts(b,X,t){
 for(let m of b.foes)if(m.warn>0){
  let x=X(m.tx),y=m.ty,r=m.radius,p=1-m.warn/m.wind
  line([[X(m.x),m.y-19],[x,y]],'#ff4433ab',2)
  oval(x,y,r,r,'#ff29342d','#9d102b',4);oval(x,y,r,r,null,'#ffd899',1.6)
  oval(x,y,r*p,r*p,'#ff382344','#ff422e',3)
  tx('!',x,y+22,24,white,'center',N,900,'#b30028')
  spark(X(m.x)+(x-X(m.x))*p**4,m.y-19+(y-m.y+19)*p**4,11,'#ffae55','#b42334')
 }
}
function accessory(u,x,y,dir,t){
 const c=u.branch===1?'#ff9455':u.branch===2?'#9cffff':colors[u.i]
 g.save();g.translate(x,y);g.scale(dir,1)
 if(u.branch){
  if(u.branch===1){
   poly([[-4,-41],[-21,-40],[-35,-15],[-41,-5],[-23,-9],[-12,-2],[0,-14]],'#a32b38',gold,1.6)
   line([[-34,-9],[-26,-13],[-16,-8]],'#ffce6d',2)
  }else for(let j=0;j<3;j++)poly([[-14,-20],[-38-j*3,-32-j*9],[-30,-12-j*6]],c,'#533551',1)
  for(let j of [-1,1])spark(j*33,-49+Math.cos(t*4)*5,6,c)
 }
 if(u.cast>0||u.skill>0){
  let p=u.skill>0?.64:1-u.cast/u.span
  g.translate(22,-26);g.rotate((p-.5)*2)
  if([5,7,15].includes(u.i)){
   for(let j=0;j<(u.i===5?3:1);j++)poly([[0,j*6],[12,-27+j*6],[31,-40+j*6],[16,-24+j*6]],white,c,2)
  }else if(u.i===6){
   box(-5,-7,34,14,'#47385d',3,gold);box(21,-10,7,20,'#5a7599',2,gold);spark(35,0,12,gold)
  }else{
   glow(4,0,24,c+'ab');spark(5,0,10,c,white)
   for(let j=0;j<4;j++)spark(5+Math.cos(j*1.57+t*9)*17,Math.sin(j*1.57+t*9)*14,4,c)
  }
 }
 g.restore()
}

// Each combo uses both participants' motifs and a shared impact.
function motif(i,p,t,X){
 let c=colors[i],s=Math.sin(Math.PI*p),x=280,y=350
 const targets=b.foes.length?b.foes:[{x,y}]
 const point=j=>[X(targets[j%targets.length].x),Math.max(40,targets[j%targets.length].y-20)]
 const beam=(a,d,h=15)=>{line([a,d],c+'77',h*2);line([a,d],c,h);line([a,d],white,h*.34)}
 g.save()
 if(i===0||i===1||i===16){
  for(let j=0;j<32;j++){
   let v=(p*1.7+j*.137)%1,[a,d]=point(j)
   let xx=j%2?a+(1-v)*190:(j*83+47)%560,yy=j%2?d-(1-v)*700:v*780-52
   if(i===16){xx+=Math.sin(j+v*7)*50;g.save();g.translate(xx,yy);g.rotate(v*9);poly([[0,-19],[4,-7],[13,-12],[9,-3],[18,-2],[5,6],[1,5],[0,13],[-2,6],[-15,1],[-9,-3],[-13,-10],[-4,-6]],j%2?'#f84026':'#ffaf28',gold);g.restore()}
   else{let r=i===1?21:10;line([[xx+26,yy-82],[xx,yy]],c+'78',r);glow(xx,yy,r*2,c+'b0');if(i)oval(xx,yy,r,r,'#f14c21',gold,4);star(xx,yy,r,gold,white)}
  }
 }else if(i===2||i===9){
  for(let path of land(b).paths)for(let v=0;v<path.len;v+=17){
   let [a,d]=at(path,v),u=p*1.7+v/path.len-1
   if(u<0)continue
   let h=(i===2?48:26)*Math.min(1,u*7)*(1+Math.cos(v+t*5)*.25)
   a=X(a)
   if(i===2){
    let k=Math.sin(v*83),angle=Math.cos(v*9),breakAt=.62+.15*k
    if(u>breakAt){
     let f=(u-breakAt)*2,z=d-24-Math.sin(f*3)*61+f*f*90
     if(f<1){spark(a+f*angle*48,z,10*(1-f),'#89e5ff',white);spark(a+f*k*54,z-15,6*(1-f))}
     continue
    }
    h*=.95+k*.52;a+=angle*9;d+=k*8
    let xx=a+angle*17
    glow(a,d-8,27,'#66d3ff99')
    poly([[a-12,d+4],[a-8,d-h*.54],[xx,d-h],[a+12,d-6],[a+7,d+6]],'#69baffbb','#bfffff',1.5)
    poly([[xx,d-h],[a+1,d-1],[a+9,d-5]],'#e7feffb5')
    if(k>.35)spark(xx,d-h,6)
   }
   else{oval(a,d,28,h,'#208df396','#85faff',2);spark(a,d-h,8)}
  }
 }else if(i===3){
  g.translate(280+Math.sin(p*6)*90,735-p*800)
  for(let dir of [-1,1]){
   g.save();g.scale(dir,1)
   for(let j=0;j<13;j++){
    let a=194-j*9,d=-112+j*14-Math.cos(p*10)*a*.28
    let points=[[21,-32],[a*.55,d*.56-40],[a,d-24],[a*.88,d-3],[a*.53,d*.52+5],[21,-7]]
    poly(points,j%2?'#f94216cc':'#ff981ccc','#ffcf69',2)
    line([[33,-23],[a*.63,d*.61-11],[a-16,d-18]],'#fff2a8',2)
    spark(a+Math.cos(j*7+t*9)*16,d-24,5+j%7,gold)
   }g.restore()
  }
  for(let j=0;j<22;j++)glow(Math.sin(t*8+j)*j*2,j*8,37,'#ff7d36b5')
  actor(3,10,0,75,178)
 }else if(i===4||i===11||i===12){
  let r=65+s*165;glow(x,y,r*1.6,c+'a1')
  if(i===11){oval(x,y,r,r,'#211443',gold,6);oval(x+26,y-20,r*.9,r*.9,'#100c23');spark(x-r,y,40)}
  if(i===4){for(let j of [-1,1])box(x+j*94-11,y-90,22,240,'#dc403d',2,gold);for(let k of [-109,-65])box(x-147,y+k,294,17,'#b72543',4,gold)}
  for(let j=0;j<12;j++){
   let a=t+j*TAU/12,d=a+TAU*5/12
   line([[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(d)*r,y+Math.sin(d)*r]],c,2)
   star(x+Math.cos(a)*r,y+Math.sin(a)*r,13,white,c)
  }
 }else if(i===5||i===15){
  for(let j=0;j<12;j++){
   let [a,d]=point(j),k=(j%2?1:-1),v=(p*2+j/12)%1
   if(v>.52)continue
   for(let z=0;z<(i===5?3:1);z++)beam([a-k*71,d-81+z*16],[a+k*92,d+66+z*16],9)
   spark(a,d,24)
  }
 }else if(i===6||i===7){
  if(i===6)actor(i,10,280,681,157)
  targets.slice(0,12).forEach((m,j)=>{
   let [a,d]=point(j)
   if(i===6)beam([280,591],[a,d],18)
   else for(let q=0;q<6;q++){let k=q*TAU/6;line([[a,d],[a+Math.sin(k)*41,d+Math.cos(k)*37],[a+Math.sin(k+.27)*100*s,d+Math.cos(k+.27)*100*s]],'#41253e',9);spark(a,d,18,gold)}
  })
 }else if(i===8||i===17){
  targets.slice(0,14).forEach((m,j)=>{
   let [a,d]=point(j)
   for(let k of [-1,1])line([[a+k*75,0],[a+k*19,d]],c,2)
   if(i===8)actor(i,10,a,d+6,64)
   else{for(let k of [-1,1])oval(a+k*25,d-17,13,14,'#2d123e',c);oval(a,d,33,29,'#2d123e',c);spark(a-13,d,7);spark(a+13,d,7)}
  })
 }else if(i===10){
  for(let j=0;j<72;j++){
   let a=t*16+j*.8,r=17+2.8*j,d=624-j*7
   line(Array.from({length:14},(_,k)=>[280+Math.cos(a+k*.14)*r,d+Math.sin(a+k*.14)*r*.3]),j%3?c+'ab':white,5)
  }
 }else if(i===13){
  for(let j=0;j<9;j++){let r=(p*690+j*60)%540;oval(x,y,r,r,null,c,6);oval(x,y,r+4,r+4,null,white,2);tx('♫',x+Math.cos(j+t)*r,y+Math.sin(j+t)*r,36,gold)}
 }else if(i===14){
  let road=land(b)
  for(let v=0;v<9;v++){let d=(1-p)*road.len+v*51;if(d>road.len)continue
   let [a,h]=at(road,d),[aa,hh]=at(road,d+1);g.save();g.translate(X(a),h);g.rotate(Math.atan2(hh-h,X(aa)-X(a)));box(-25,-19,49,38,'#36264c',6,gold);for(let k=-1;k<2;k++)box(k*13-5,-11,9,17,gold,2);for(let z of [-14,14]){oval(z,18,6,6,'#19152b',gold);star(z,18,4,gold)}
   if(!v){box(-29,-16,13,33,'#763842',3,gold);box(-21,-29,11,14,'#3e2754',1,gold)
    for(let n=0;n<7;n++)oval(-19+n*10,-32-n*6+Math.cos(t*14+n)*6,6+n,7+n,'#fff5d382')
    glow(-32,0,72,'#ffea85ee');spark(-30,0,28)}g.restore()
  }
 }
 g.restore()
}
function flourish(t,X){
 let {who,duo,c}=banner,p=banner.t/banner.d
 if(save.show===2||reduced){tx(banner.name,280,105,28,gold,'center',ser,900,'#391430',6);return}
 if(p<.36){cinematic(t,p/.36);return}
 let q=(p-.36)/.64
 g.save();g.globalAlpha=Math.min(1,q*8,(1-q)*5)
 box(0,0,560,700,'#140a35a8')
 for(let i of who)motif(i,q,t,X)
 if(duo>=0){
  let [u,v]=who.map(i=>unitAt(b,i))
  line([[X(u.x),u.y],[X(v.x),v.y]],gold,3)
  for(let j=0;j<20;j++){let a=t*4+TAU*j/20;spark(280+Math.cos(a)*q*390,350+Math.sin(a)*q*390,12,colors[who[j%2]])}
 }
 for(let m of b.foes){let r=80*q;oval(X(m.x),m.y,r,r*.5,null,c,4);spark(X(m.x),m.y-20,28*Math.sin(q*Math.PI))}
 tx(banner.name,280,99,29,gold,'center',ser,900,'#2f1740',6)
 g.restore()
}
