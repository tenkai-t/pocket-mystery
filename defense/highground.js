'use strict'
// A ledge is visual only. Hits, tap targets and range circles keep their grid centres.
const HighGround=(()=>{
 const lift=7
 // In background asset order (b.map). Rock shadow, face, highlight, surface edge, rim and motes.
 const palettes=[
  ['#674427','#986432','#cf9850','#5d8725','#d4ec55','#fff399'], // meadow
  ['#1c294e','#285178','#4796ae','#226477','#5acabd','#86f9ff'], // moon forest
  ['#6d3921','#aa5931','#e7a352','#7e9222','#ffdc63','#ffd477'], // autumn
  ['#736784','#b2a8ba','#eee3cf','#a6b99d','#fff9d8','#fff0ae'], // sky
  ['#4f3d2a','#815737','#b68a47','#42682a','#adcd46','#d6ff85'], // compass forest
  ['#405d85','#648fab','#b0e4fa','#83bcdc','#ffffff','#e4feff'], // ice
  ['#291d30','#483442','#85605b','#543846','#ad7765','#ffb066'], // volcano
  ['#625140','#9d8161','#ddc494','#7f9029','#ece578','#ffe798'], // village
  ['#301f55','#513782','#9062b0','#76589f','#b091da','#e8b6ff'], // cavern
  ['#424833','#7d8051','#b4aa6f','#659328','#e4ef64','#ffeb74'], // thunder
  ['#375b56','#598575','#9fc4a6','#70a242','#f1f49d','#ffbcdf'], // spring
  ['#211c50','#403579','#8071c5','#5b54aa','#8eaddf','#ffe597']  // star kingdom
 ]
 const stone=new Set([3,7,9,10,11])
 const tiles=new WeakMap()
 const arrivals=new WeakMap()
 const simple=()=>reduced||save.show===2

 // Paint each of the two ledges once, sampling its own tile so the surface blends into the map.
 function build(terrain,id,x,y){
  const cv=document.createElement('canvas')
  cv.width=cv.height=TILE
  const c=cv.getContext('2d')
  c.translate(TILE/2,TILE/2);c.imageSmoothingEnabled=false
  const [dark,rock,light,lip,rim]=palettes[id]
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const blocks=stone.has(id),snow=id===5
  const cut=[9,5,3,2,1,1,1,1,1,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,3,4,6,9]
  const ragged=[-1,-1,-2,-2,-2,0,0,0,2,2,2,0,0,-1,-1,0,0,1,1,0,0,-1,-1,-1,1,1,2,2,1,0,0,1]
  for(let i=0;i<32;i++){
   const a=i*2-32,n=noise(i,id+5),step=blocks?Math.max(0,4-2*Math.min(i,31-i)):cut[i]
   const top=-30+step,edge=19-step+(blocks?0:ragged[i]),base=31-Math.round(step*.7)
   rect(a,edge+3,2,base-edge+1,'#1b173342')
   rect(a,edge,2,base-edge,dark)
   rect(a,edge+2,2,base-edge-4,rock)
   if(n<.54)rect(a,base-5,2,3,dark+'a8')
   if(n>.35)rect(a,edge+3,2,3,light)
   if(i%7===0)rect(a,base-6,2,4,dark+'ab')
   rect(a,top,2,edge-top,lip)
   if(i===0||i===31)continue
   c.drawImage(terrain,x+a,y+top+7,2,edge-top-4,a,top+2,2,edge-top-4)
   rect(a,top+2,2,edge-top-4,rim+(snow?'36':'16'))
   rect(a,top,2,2,n>.65?rim+'77':lip)
   rect(a,top+2,2,2,rim+'88')
   rect(a,edge-4,2,5,lip)
   if(!blocks&&(i%6===1||i%7===0))rect(a,edge-3,2,7,lip)
   rect(a,edge-6,2,3,rim+(n>.35?'85':'46'))
   if(n>.57)rect(a,edge-6,2,2,rim)
  }
  if(blocks){
   for(let j=0;j<5;j++){
    const a=-30+j*12
    rect(a,21,11,8,rock);rect(a,21,11,3,light);rect(a,27,11,2,dark+'60')
    rect(a+1,22,1,5,light+'9e');rect(a+9,24,2,3,dark+'68')
   }
  }
  function sprig(a,d,flower){
   rect(a-4,d,8,2,lip);rect(a-1,d-4,2,5,lip)
   rect(a-4,d-2,2,3,lip);rect(a+2,d-2,3,2,rim);rect(a-2,d-4,2,3,rim)
   if(flower){
    rect(a-3,d-6,6,2,flower);rect(a-1,d-8,2,6,flower)
    rect(a-1,d-6,2,2,'#f7b439')
   }
  }
  function crystal(a,d,h,shade,shine){
   rect(a-3,d-h+3,6,h-3,dark);rect(a-1,d-h,3,4,shade)
   rect(a-2,d-h+3,4,h-5,shade);rect(a-2,d-h+3,2,h-8,shine)
   rect(a-1,d-h+2,2,2,'#fffdfb');rect(a+2,d-5,3,3,lip)
  }
  function steps(){
   for(let j=0;j<3;j++){
    let a=8+2*j,d=15+6*j
    rect(-a-1,d,2*a+2,6,dark);rect(-a,d+1,a*2,4,rock)
    rect(-a,d+1,a*2,2,light);rect(-a,d+1,a,1,'#fffad6')
   }
  }
  function cloud(a,d){
   rect(a-8,d,16,4,'#adaac4');rect(a-9,d-3,18,5,'#e7edff')
   rect(a-5,d-6,9,6,'#fdfcff');rect(a+4,d-4,4,4,'#fff')
  }
  switch(id){
   case 0: // Daisy tufts and blades hanging over the bank.
    sprig(-19,9,'#fffde7');sprig(-24,12);sprig(20,-16,'#ffffdf');sprig(13,-15);sprig(24,12)
    rect(-22,18,2,8,lip);rect(-20,21,3,3,'#8db535');rect(14,20,3,6,'#728e28')
    break
   case 1:
    crystal(-22,10,14,'#40bbcf','#a4ffef');crystal(-16,12,9,'#777cdd','#afb3ff')
    sprig(19,-14,'#a2f5ff');sprig(24,-11);sprig(18,21,'#93ccff')
    break
   case 2:
    for(let [a,d] of [[-20,-19],[-24,10],[16,9],[20,13],[23,-13]]){
     rect(a-3,d-1,7,4,'#bb431d');rect(a-1,d-4,3,6,'#fc7422')
     rect(a-4,d-2,2,2,'#ffb929');rect(a+1,d+3,2,2,'#89311b')
    }
    sprig(-17,11);sprig(25,12)
    break
   case 3:
    steps();cloud(-23,26);cloud(23,24);cloud(20,29)
    rect(-26,-26,52,2,'#fff8ce');sprig(-21,-16,'#ffffef')
    break
   case 4:
    for(let a of [-22,12,21]){
     rect(a,16,3,10,'#59492a');rect(a-3,23,4,4,lip);rect(a+2,19,3,3,'#8cb539')
    }
    for(let [a,d] of [[-24,11],[-19,9],[-23,6],[18,-17],[23,-14],[23,14]])sprig(a,d)
    rect(-23,-17,7,3,'#694838');rect(-22,-19,5,3,'#f89c47')
    break
   case 5:
    for(let [a,h] of [[-22,8],[-16,5],[11,11],[17,6],[24,7]]){
     rect(a-1,17,5,h-2,'#92cde7');rect(a,17,2,h,'#dcfbff')
    }
    for(let [a,d] of [[-17,-16],[16,7],[18,-20]]){
     rect(a-5,d,9,2,'#bbdafa');rect(a-3,d-2,9,3,'#fff')
    }
    break
   case 6:
    for(let a of [-23,-10,6,19]){
     rect(a,18,3,11,dark);rect(a+2,24,2,6,'#f6541e')
     rect(a,19,2,6,'#ff972e');rect(a-2,17,4,3,'#ffcf63')
    }
    for(let a of [-22,21]){
     let d=a<0?11:-12
     rect(a-6,d-3,12,5,dark);rect(a-4,d-6,7,6,rock);rect(a-3,d-6,6,2,light)
    }
    break
   case 7:
    steps();sprig(-24,13);sprig(19,-16,'#fff4d0');sprig(24,-14)
    for(let a of [-26,16]){rect(a,17,9,5,rock);rect(a,17,9,2,light)}
    break
   case 8:
    for(let [a,d,h] of [[-24,10,11],[-19,11,17],[17,-13,9],[22,-10,14]])crystal(a,d,h,'#ba67ec','#f6c8ff')
    rect(-12,21,3,7,'#b082e5');rect(14,19,2,5,'#a59df8')
    break
   case 9:
    for(let a of [-24,24]){
     rect(a-5,18,10,12,dark);rect(a-4,18,8,10,'#b7964f')
     rect(a-3,19,6,3,'#ffdf84');rect(a-2,23,4,4,'#398338')
    }
    sprig(-20,-17);sprig(20,10)
    rect(-17,24,34,2,'#e1c75d');rect(-2,22,4,5,'#ffffa6')
    break
   case 10:
    for(let [a,d] of [[-23,11],[-16,8],[14,-15],[21,-18],[22,14]])sprig(a,d,'#ffc3dd')
    for(let a of [-19,17]){rect(a,16,3,12,'#6fcbba');rect(a,17,1,8,'#e9ffec')}
    break
   case 11:
    crystal(-22,10,14,'#5a87f7','#bdeaff');crystal(21,-12,13,'#c38bff','#f9d9ff')
    for(let a of [-24,-12,0,12,24]){
     rect(a-3,22,6,3,'#866bce');rect(a-1,21,2,6,'#ffd698')
     rect(a-1,28,2,3,'#6f83db')
    }
    break
  }
  return cv
 }

 function draw(map,p,id,x,y,mirror){
  if(!ready('t'+id))return
  const bg=terrainLayer(id,map)
  let cache=tiles.get(bg)
  if(!cache){cache=new Map();tiles.set(bg,cache)}
  if(!cache.has(p))cache.set(p,build(bg,id,...map.pads[p]))
  g.save();g.imageSmoothingEnabled=false;g.translate(x,y)
  if(mirror)g.scale(-1,1)
  g.drawImage(cache.get(p),-TILE/2,-TILE/2)
  g.restore()
 }
 // Gold is reserved for the placement operation. Never animate static scenery.
 function corners(x,y,t,focus){
  const strength=focus||simple()?1:.84+.16*Math.sin(t*4)
  const length=focus?14:10
  g.save();g.translate(x,y);g.globalAlpha=strength
  for(let a of [-1,1])for(let d of [-1,1]){
   g.save();g.scale(a,d);g.translate(-31,-31)
   glow(2,2,focus?15:11,'#ffce5394')
   line([[length,0],[0,0],[0,length]],'#72451cbd',5)
   line([[length,0],[0,0],[0,length]],'#ffdb5b',3.5)
   line([[length,0],[0,0],[0,length]],'#fffbd3',1.8)
   g.restore()
  }
  g.restore()
 }

 // Transient visual state stays out of saves. A moving character lands on arrival,
 // even when combat is accelerated or the user pauses half-way through the move.
 function arrive(u,travel){
  if(simple()){arrivals.delete(u);return}
  arrivals.set(u,{pad:u.pad,start:travel?null:now})
 }
 function landing(u,x,y,t,id){
  const entry=arrivals.get(u)
  if(!entry)return 0
  if(entry.pad!==u.pad||simple()){arrivals.delete(u);return 0}
  if(entry.start===null)entry.start=t-.18
  const elapsed=t-entry.start
  if(elapsed<.18)return -12*(1-(elapsed/.18)**2)
  const p=(elapsed-.18)/.56
  if(p>=1){arrivals.delete(u);return 0}
  const tint=palettes[id][5]
  g.save();g.translate(x,y-4)
  g.globalAlpha=1-p
  oval(0,0,15+19*p,4+6*p,null,'#fff1bd',2*(1-p))
  for(let j=0;j<8;j++){
   const side=j%2?1:-1,k=Math.min(1,p*(1+noise(j,22)*.5))
   const a=side*(15+noise(j,4)*8+Math.sin(k*2)*10)
   const d=3-k*(20+30*noise(j,6))
   g.globalAlpha=1-k*k
   glow(a,d,8,tint+'88');spark(a,d,4+noise(j,5)*1.6,j%3?tint:'#fffbe1')
  }
  g.restore()
  return p<.28?-3*Math.sin(p/.28*Math.PI):0
 }
 return {draw,corners,arrive,landing,lift}
})()
