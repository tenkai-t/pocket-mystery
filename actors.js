// cast.png is a 18-column atlas. Each cell is 112 × 104, ground at y=100.
// Keep the 2x canvas backing store and the original in-world foot coordinates.
const Cast=(()=>{
 // In atlas order. Guest IDs also identify party members in saved games.
 const guests={
  shion:{name:'シオン',ability:'hint',talent:'紫星の導き',birthday:'02-18',line:'小さな星をつないだら、鍵の形になったよ。',effect:'星をたどって、次の手がかりを教える。'},
  riku:{name:'リク',ability:'hint',talent:'音の反響',birthday:'06-09',line:'耳をすまして。足音が一つ多くない？',effect:'音の反響で、新章の次の印の方向と距離を探る。'},
  kanata:{name:'カナタ',ability:'light',talent:'案内灯',birthday:'08-24',line:'最終列車の切符に、小さな暗号があるんだ。',effect:'ランタンの光で目的地への道しるべを灯す。'},
  rei:{name:'レイ',ability:'wind',talent:'風の一閃',birthday:'04-12',line:'この風、壁のすき間から吹いているよ。',effect:'新章で風を切り、一時的に近道を開く。'},
  kaede:{name:'かえで',ability:'hint',talent:'紅葉のしおり',birthday:'11-16',line:'この押し葉、本のどのページに挟まっていたと思う？',effect:'新章で集めた二つの手がかりを読み返す。'},
  belle:{name:'ベル',ability:'shadow',talent:'くまの影渡り',birthday:'12-03',line:'この子がね、夜中に動く肖像画を見たんだって。',effect:'新章で、くまの影と一緒に川の反対側へ渡る。'}
 };
 const ids=['witch','ribbon','maid','neko','miko','kohaku','astra','rake','puppet','onsen','kiyomebi','shiratuki',...Object.keys(guests)];
 const W=112,H=104,BASE=100,cache=new Map(),atlas=new Image();
 atlas.src=window.CAST_DATA||new URL('cast.png',document.currentScript.src).href;
 const walkAtlas=new Image(),walkKeys=window.WALK_KEYS||[];
 if(window.WALK_DATA)walkAtlas.src=window.WALK_DATA;
 const idle=[640,260,390,220,390,95,270,380],walk=Array(8).fill(85);
 const times={idle,walk,idle_side:idle,walk_side:walk,idle_up:idle,walk_up:walk,
  joy:[110,90,120,190,150,120,120,180],sleep:[560,500,650,550,550,700],
  special:[150,110,100,145,145,150,130,210]};
 function install(chars){
  for(const id in guests)chars[id]={kind:'h',w:112,items:{}};
  for(const id of ids){
   const d=chars[id],pet=d.kind==='k';
   d.anims={};
   for(const [name,durations] of Object.entries(times)){
    let a=name;
    // Pets use the unsuffixed action for profile views.
    if(pet&&/^(idle|walk)$/.test(name))a+='_down';
    if(pet&&name.endsWith('_side'))a=name.split('_')[0];
    const pace=id==='astra'&&durations===idle?[210,170,180,200,220,120,180,210]:durations;
    d.anims[a]=pace.map(d=>({d}))
   }
   d.sleepIdx=times.sleep.map((_,i)=>i)
  }
 }
 const front=c=>c==='astra'||c==='kohaku'?'idle_down':'idle';
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 // Eye centers (front, profile, celebration, ability), hip split and leg length.
 const eyes=[
 [[55,52],[70,51],[58,41],[62,49]],
 [[58,50],[70,51],[58,45],[53,48]],
 [[56,51],[68,51],[58,44],[63,49]],
 [[54,50],[68,50],[62,43],[56,47]],
 [[52,48],[66,46],[61,45],[61,47]],
 [[56,59],[68,60],[72,70],[44,68],[74,83],[75,72]],
 [[55,62],[65,61],[54,56],[55,59]],
 [[56,49],[69,49],[61,45],[65,47]],
 [[55,48],[65,48],[57,45],[60,47]],
 [[57,50],[68,50],[55,48],[50,48]],
 [[56,50],[70,49],[56,47],[54,49]],
 [[56,50],[69,50],[57,46],[55,48]]
 ];
 const hips=[[56,58,54,10],[58,60,56,10],[56,56,56,9],[54,56,60,13],[55,55,53,5],[56,50,55,12],
  [55,56,56,6],[56,55,56,10],[54,53,58,13],[57,57,57,9],[56,56,56,8],[55,55,57,12],
  [56,65,56,7],[56,61,56,11],[53,62,57,9],[56,60,55,8],[55,59,55,8],[56,65,56,7]];
 function outfit(g,c,e,i,r,dx,dy){
  if(guests[c]||(!e.head&&!e.face&&!e.neck))return;
  const d=D.chars[c],side=r===1,back=r===2,sleep=r===4;
  const [ex,ey]=r===8?prepEyes[i]:eyes[i][back?0:r===3?2:r===5?3:r>5?r-2:r]||eyes[i][0];
  g.save();g.translate(dx,dy);
  if(sleep){g.translate(i===6?69:i===5?68:70,i===5?83:81);g.rotate(.29)}
  for(const slot of ['neck','face','head']){
   const id=e[slot];if(!id||!d.items[id]||back&&slot==='face')continue;
   const cells=(side?d.profile:back?d.rear:null)?.[id]||d.items[id];
   if(!cells.length)continue;
   const [l,t,w,h]=bounds(cells);
   const scale=id==='glasses'&&!side&&i===6?1.6:2;
   let x=sleep?0:ex,y=sleep?0:ey;
   if(slot==='neck'){
    x+=sleep?-13:side?-5:0;y+=sleep?6:i===6?11:i===5?14:16;
    // When the fox bows, the collar sits behind the chin, above the paws.
    if(i===5&&(r===6||r===7)){x-=14;y=ey+4}
    if(id==='chain')y+=2
   }else if(slot==='head'){
    x+=side?-8:0;y-=id==='wizard'?21:i===6?17:i===5?19:26;
    if(id==='ribbon')x-=8;
    if(i===0&&id!=='wizard')y-=4
   }
   for(const [a,b,k] of cells){
    g.fillStyle=D.pal[k];g.fillRect(Math.round(x+(a-l-w/2)*scale),Math.round(y+(b-t-h/2)*scale),2,2)
   }
  }
  g.restore()
 }
 const itemBoxes=new WeakMap();
 function bounds(cells){
  if(!itemBoxes.has(cells)){
   const x=cells.map(p=>p[0]),y=cells.map(p=>p[1]),l=Math.min(...x),t=Math.min(...y);
   itemBoxes.set(cells,[l,t,Math.max(...x)-l+1,Math.max(...y)-t+1])
  }
  return itemBoxes.get(cells)
 }
 function spark(g,x,y,color,n=2){
  g.fillStyle=color;g.fillRect(x-n,y,2*n+1,2);g.fillRect(x,y-n,2,2*n+1);
  g.fillStyle='#fff9d5';g.fillRect(x,y,2,2)
 }
 const colors=['#ffd054','#ff8197','#95c8ff','#ff98a6','#ff6767','#80caf4','#ff823d','#edd584','#d8aafa','#79dcee','#92d6bc','#ffca58',
  '#c68aff','#78b8ff','#ff9552','#56ceb8','#f27942','#f595bf'];
 function accent(g,i,r,f,dy){
  if(r===4){
   g.fillStyle='#725387';
   const x=84+f*2,y=33-f*4;
   ['11111','00010','00100','01000','11111'].forEach((row,j)=>[...row].forEach((c,k)=>{if(c==='1')g.fillRect(x+k*2,y+j*2,2,2)}));return
  }
  if(r!==3&&r!==5&&!(i===7&&r===8))return;
  const color=r!==5?'#f9bc4e':colors[i];
  if(r===5&&i>=12){
   const phase=f-2;
   const symbols=[
    ['0001000','0011100','0111110','1111111','0111110','0011100','0001000'],
    ['0001111','0001001','0001001','0001001','0111011','1111011','0110000'],
    ['00100','01110','11111','01110','00100'],
    ['0000011','0001100','0110000','1100000'],
    ['0001000','0101010','0111110','1111111','0111110','0001000','0010000'],
    ['0110110','1111111','1111111','0111110','0011100','0001000']
   ];
   const motif=symbols[i-12];
   const x=i===15?87-phase*3:i===17?10+phase:9+phase*2,y=64-phase*9;
   g.fillStyle=color;
   motif.forEach((row,j)=>[...row].forEach((p,k)=>{if(p==='1')g.fillRect(x+k*2,y+j*2,2,2)}));

   if(i===15)spark(g,22+phase*2,24+dy+phase*4,'#c6ffff',3);
  }
  for(let j=0;j<(r===5&&i<12?6:3);j++){
   const p=(f+j*3)%7,x=j%2?88+p*3:22-p*3,y=80-p*9-(j%3)*10+dy;
   spark(g,x,y,color,p===3?4:2)
  }
  if(r===5&&i===10){
   for(let j=0;j<2;j++){
    g.fillStyle=j?'#dcfff0':color;
    for(let k=0;k<20;k++){
     const u=(k+f*5+j*24)%48;
     g.fillRect(8+u*2,82-j*6-Math.round(8*Math.sin(u/11)),2,2)
    }
   }
  }
 }
 // Cut at a joint on the current tile. The inner strip at the pivot is
 // retained as an overlap, so the moving part stays connected to its base.
 const layer=canvas(W,126),part=layer.getContext('2d');
 const under=canvas(W,126).getContext("2d");
 function pivot(g,points,x,y,angle,tx=0,ty=0){
  if(!angle&&!tx&&!ty)return;
  part.clearRect(0,0,W,126);
  part.save();part.translate(0,22);part.beginPath();
  for(let j=0;j<points.length;j+=2)part.lineTo(points[j],points[j+1]);
  part.closePath();part.clip();part.drawImage(g.canvas,0,-22);part.restore();
  // Retain interior pixels along moving seams, excluding the outer outline.
  under.clearRect(0,0,W,126);under.drawImage(layer,0,0);
  under.save();under.globalCompositeOperation='destination-in';
  for(const [u,v] of [[2,0],[-2,0],[0,2],[0,-2]])under.drawImage(g.canvas,u,v);
  under.restore();
  g.save();g.globalCompositeOperation='destination-out';g.drawImage(layer,0,-22);
  g.globalCompositeOperation='source-over';if(!tx&&!ty)g.drawImage(under.canvas,0,-22);
  g.drawImage(layer,x-5,y+17,10,10,x-5,y-5,10,10);
  g.translate(x+tx,y+ty);g.rotate(angle);g.drawImage(layer,-x,-22-y);g.restore()
 }
 // Stance lasts for half a cycle. The far paw passes under the belly
 // opposite the near one, in a diagonal trot. The head stays level.
 function trot(g,blit,f,dy){
  const cut=90;
  blit(0,0,W,cut,0,dy);
  blit(0,cut,38,10,0,dy);
  for(const far of [true,false])for(const fore of [false,true]){
   const p=(f+(fore===far?0:4))%8;
   const x=fore?58:42,w=fore?14:12,h=10-dy-[0,2,4,2,0,0,0,0][p]-(far?1:0);
   const shift=[-4,-2,0,3,4,2,0,-2][p]+(far?2:-1);
   for(let j=0;j<h;j++){
    const sy=cut+Math.floor(j*10/h);
    blit(x,sy,w,1,Math.round(shift*(j+1)/h),cut+dy+j-sy)
   }
  }
 }
 function gait(g,i,r,f,dx,dy){
  if(i===5||i===6)return;
  const s=[1,.68,0,-.68,-1,-.68,0,.68][f];
  if(r===1)return;
  // Alternate shoulder swing with the opposite supporting leg. Do not
  // break a two-handed grip, the skirt edge or a staff that meets the floor.
  if([1,2,5,6,9,10,14,17].includes(i))return;
  for(let side of [-1,1]){
   if((i===0||i===7||i===8)&&side===(r===0?-1:1))continue;
   const x=56+dx+side*(i===4?17:14),y=dy+64;
   const edge=x+side*10;
   pivot(g,[x,y,edge,y,edge+side*5,y+15,x+side*4,y+21,x-side*3,y+15],x,y,.035*s,0,Math.round(side*s))
  }
 }
 function mirror(c,a){
  return a.endsWith('_side')||a==='sleep'||(c==='kohaku'||c==='astra')&&(a==='walk'||a==='idle')||c==='kohaku'&&a==='joy'
 }
 // A single boot is visible in each standing profile. Animate two overlapping
 // copies below the hem, leaving the conductor's lamp in front of both.
 const boots=[[58,72,95],[53,71,93],[62,69,93],[54,67,94],[53,66,94],[57,71,94]];
 function profileStep(blit,i,f,dy){
  const [l,r,y]=boots[i-12],sole=BASE-y;
  blit(0,0,W,y,0,dy);
  for(let k=0;k<2;k++){
   const phase=(f+4*k)%8,reach=i===15||i===16?7:6;
   const shift=Math.round(reach*[-1,-.7,0,.75,1,.5,0,-.5][phase]);
   const lift=[0,2,3,2,0,0,0,0][phase];
   // Keep the shoe and its dark sole intact. Extend the ankle under the hem.
   const offset=-lift-(k?0:1),join=Math.max(0,offset-dy);
   for(let j=0;j<join;j++)blit(l,y,r-l,1,Math.round(shift*(j+1)/(join+1)),dy+j);
   blit(l,y,r-l,sole,shift,offset)
  }
  if(i===14)blit(49,82,13,18,0,dy)
 }
 // Split below the hem. Each shoe has a contact, lift and passing phase.
 function stride(blit,i,r,f,dx,dy){
  if(r===1){
   // Side walk for the redrawn sprites: bob the body and step only the
   // shoe band, so skirts, tails and staffs never tear.
   const cut=93,x0=48,x1=70,dy2=dy;
   blit(0,0,W,cut,0,dy2);
   blit(0,cut,x0,H-cut,0,dy2);
   blit(x1,cut,W-x1,H-cut,0,dy2);
   for(let k=0;k<2;k++){
    const phase=(f+4*k)%8;
    const shift=[-3,-2,0,2,3,2,0,-2][phase],lift=[0,2,3,2,0,0,0,0][phase];
    for(let y=cut;y<BASE;y++){
     const t=(y-cut+1)/(BASE-cut);
     blit(x0,y,x1-x0,1,Math.round(shift*t),dy2-lift)
    }
   }
   return
  }
  const hip=hips[i],cut=BASE-hip[3],mid=hip[r];
  let left=0,right=W;
  if(i===0){if(r===0)left=46;else right=r===1?70:66}
  if(i===7&&r===0)left=43;
  // Keep the lamp and scabbard rigid as the legs move behind them.
  if(i===14)right=r===0?63:68;
  if(i===15&&r===2)left=42;
  blit(0,0,W,cut,dx,dy);
  if(left)blit(0,cut,left,BASE-cut,dx,dy);
  if(right<W)blit(right,cut,W-right,BASE-cut,dx,dy);
  for(let foot=0;foot<2;foot++){
   const phase=(f+4*foot)%8,lift=[0,1,4,3,0,0,0,0][phase],x=foot?mid:left,w=foot?right-mid:mid-left;
   const step=lift?(foot?1:-1):0;
   const shift=r===1?[-4,-2,0,3,5,3,0,-2][phase]:step;
   const len=hip[3]+Math.abs(dy)-lift;
   for(let q=0;q<len;q++){
    const sy=cut+Math.floor(q*hip[3]/len),sx=dx+Math.round((shift-dx)*Math.min(1,(q+1)*1.65/len));
    blit(x,sy,w,1,sx,cut+dy+q-sy)
   }
  }
 }

 // Separate flight feathers at the shoulder joint so they pivot independently.
 const flight=[];
 function phoenix(g,r,f,moving){
  if(!flight[r]){
   let layers=[0,1,2].map(()=>canvas(W,H)),grids=layers.map(cv=>cv.getContext('2d'));
   grids[0].drawImage(atlas,6*W,r*H,W,H,0,0,W,H);
   let pixels=grids.map(ctx=>ctx.getImageData(0,0,W,H)),data=pixels.map(p=>new Uint32Array(p.data.buffer));
   for(let y=38;y<84;y++)for(let x=0;x<W;x++){
    let wing=0;
    if(r===1){
     if(y>=52&&y<=80&&x<Math.min(55,(y<57?38:43)+Math.max(0,y-59))&&x<52-Math.max(0,y-76)*2)wing=1
    }else{
     const low=r===5?39:r===2?55:51;
     if(y>=low&&y<=(r===5?81:83)){
      const inset=Math.max(0,Math.min(8,y-60));
      const outer=Math.abs(x-55);
      if(outer>=19-inset&&!(r===5&&y<56&&x<=76&&x>=40))wing=x<55?1:2;
      if(r===0&&y<61)wing=x<=36?1:x>=74+(y<59?1:0)?2:0;
      if(r===2&&y<61)wing=x<=38?1:x>=74?2:0;
      if(r===5&&y>=56&&y<=60)wing=x<=38?1:x>=73?2:0
     }
    }
    if(wing){
     const p=y*W+x; data[wing][p]=data[0][p];
     if(r===1?x<44||y<61:y<66||x<42||x>69)data[0][p]=0
    }
   }
   grids.forEach((ctx,n)=>ctx.putImageData(pixels[n],0,0));flight[r]=layers
  }
  const angle=[0,.12,.38,.64,.72,.49,.15,-.09][f]*(moving?1:.24);
  const [body,l,rw]=flight[r];
  const wing=(cv,x,y,dir)=>{g.save();g.translate(x,y);g.rotate(angle*dir);g.drawImage(cv,-x,-y);g.restore()};
  if(r!==1){wing(l,44,73,-1);wing(rw,67,73,1)}
  g.drawImage(body,0,0);
  if(r===1)wing(l,52,72,-1)
 }
 // The witch's eight-pixel eye: curved outer lash, shaded sclera, dark pupil,
 // three lighter rows of iris. Smaller masks keep the fox and bird muzzles clear.
 // [left x, top, right x, top] in each tile; a missing eye is covered by hair.
 const faces=[
 [[43,47,59,47],[66,46],[51,47,67,46]],
 [[46,45,62,45],[68,47],[43,46,59,45]],
 [[43,47,60,47],[65,48],[51,46,67,46]],
 [[42,46,59,46],[66,47],[42,46,59,46]],
 [[39,44,57,44],[62,43],[47,43,63,43]],
 [[45,55,61,55],[66,58],[45,67,57,64]],
 [[47,58,60,58],[63,58],[46,56,59,56]],
 [[42,45,60,45],[59,44],[47,45,64,45]],
 [[58,43],[64,42],[62,42]],
 [[44,47,61,47],[65,44],[41,45,57,45]],
 [[42,46,60,46],[67,46],[44,45,60,44]],
 [[42,45,60,45],[66,43],[41,42,57,41]],
 [[43,50,61,50],[69,50],[37,50,56,47]],
 [[43,48,61,48],[69,48],[48,49,65,46]],
 [[41,48,60,48],[67,49],[43,48,62,45]],
 [[46,49,62,49],[69,50],[50,50,66,52]],
 [[43,45,59,45],[68,45],[45,48,60,47]],
 [[44,46,60,46],[70,47],[46,44,61,41]]
 ];
 const irises=['a4af95','d79a91','a5add4','ac92b6','9dad87','9eb2da','c98961','a0a9c5','a795bc',
  'a2abc6','e49562','e6a56b','ab85cd','91bcb1','9696cd','89acca','cf8976','b491d2'];
 const eyeTiles=new Map();
 function eyeTile(i,side,closed){
  const key=i+'-'+side+'-'+closed;
  if(eyeTiles.has(key))return eyeTiles.get(key);
  const pet=i===5||i===6;
  const cv=canvas(pet?5:side?6:8,pet?7:8),p=cv.getContext('2d');
  const iris=irises[i].match(/../g).map(v=>parseInt(v,16));
  const palette=['#ffeadc','#efd0c3','#a37775','#65374b','#391c34','#512e46','#624258','#b49ba4','#e9d8d4'];
  for(let t of [.27,.62,.88,1])palette.push('rgb('+iris.map((v,k)=>Math.round(v*t+[52,28,53][k]*(1-t))).join(',')+')');
  const mask=closed?(pet?['.....','.....','.....','.....','4...4','.444.','.....']:side?
   ['......','......','......','......','4....4','.4444.','......','......']:
   ['........','........','........','........','4......4','.444444.','........','........']):
   pet?['.343.','34443','45554','45554','39993','2aaa2','.bbb.']:side?
   ['.34443','344444','579993','786663','089996','08aaa7','08bbb7','..ccc.']:
   ['.2344443','34444444','45765555','37865556','27899999','108baaaa','100cbbbb','...0ccc1'];
  mask.forEach((row,y)=>[...row].forEach((v,x)=>{
   if(v!=='.'){p.fillStyle=palette[parseInt(v,16)];p.fillRect(x,y,1,1)}
  }));
  eyeTiles.set(key,cv);return cv
 }
 function gaze(g,i,r,closed){
  const side=r===1,points=faces[i][side?1:r===5?2:0],pet=i===5||i===6;
  const eye=eyeTile(i,side,closed);
  for(let j=0;j<points.length;j+=2){
   const x=points[j],y=points[j+1],w=eye.width,h=eye.height;
   g.save();g.translate(x,y);
   // Trim the straight lashes from the old portraits without clearing the fringe.
   if(i>=12){
    g.fillStyle='#ffe6d8';
    g.fillRect(-1,0,w+2,2);g.fillRect(0,2,w,h-1);
    if(i===15||side)g.fillRect(1,h,w-2,2)
   }
   if(closed){
    g.fillStyle=pet?(i===5?'#fff5ef':'#ffead1'):'#ffe7d9';g.fillRect(0,0,w,h);
    if(!pet)g.fillRect(-1,1,w+2,2)
   }
   if(j===2||i===8&&!side){g.translate(w,0);g.scale(-1,1)}
   g.drawImage(eye,0,0);
   g.restore()
  }
 }
 // The final atlas row is the anticipation and landing pose. Row 6 is
 // reserved for the fox's bow and crouch (logical poses 6 and 7).
 const prepEyes=[[56,62],[56,61],[56,61],[56,60],[53,59],[],[56,63],[60,59],[58,58],[55,59],[55,59],[56,59]];
 const jump=[[0,0,-5,-13,-11,-4,0,0],[0,0,-7,-14,-10,-3,0,0],[0,0,-2,-5,-5,-2,0,0],
  [0,0,-9,-17,-12,-5,0,0],[0,0,-5,-9,-8,-3,0,0],[],[0,-1,-9,-17,-20,-14,-5,0],
  [0,0,-1,-2,-2,-1,0,0],[0,0,-4,-10,-9,-4,0,0],[0,0,-6,-12,-9,-3,0,0],
  [0,0,-4,-8,-8,-3,0,0],[0,0,-7,-14,-12,-6,0,0],[0,0,-2,-5,-5,-3,0,0],
  [0,0,-6,-10,-3,-7,0,0],[0,0,-4,-9,-9,-4,0,0],[0,0,-8,-13,-9,-2,0,0],
  [0,0,-2,-4,-4,-2,0,0],[0,0,-3,-8,-8,-4,0,0]];
 function celebration(i,f){
  if(i===5)return [[7,6,3,3,3,7,6,7][f],[0,-3,-3,0,3,3,1,0][f],[0,0,-10,-21,-14,-2,0,0][f]];
  if(i===7)return [[0,8,8,8,8,8,8,0][f],0,jump[i][f]];
  const dx=i===13?[0,-1,-3,-2,0,3,1,0]:i===11?[0,-2,-4,0,3,4,1,0]:[0,0,0,0,0,0,0,0];
  return [[0,8,3,3,3,3,8,0][f],dx[f],jump[i][f]]
 }
 // Breath only raises the shoulders; keep the ground and bedside props still.
 function rest(blit,i,dy){
  const cut=[86,87,86,88,85,88,84,89,86,79,87,86,88,88,88,86,87,87][i];
  const right=i===14?85:W;
  blit(0,0,right,cut,0,dy);
  if(dy<0)blit(0,cut,right,-dy,0,dy);
  blit(0,cut,right,H-cut);
  if(right<W)blit(right,0,W-right,H)
 }
 // The ends of the hair, clothing and feathers lag behind the torso.
 // Coordinates are local to the body, never the equipped items.
 function follow(g,i,r,f,walk,dx,dy){
  const s=[0,.65,1,.55,0,-.65,-1,-.55][f]*(walk?1:.65);
  if(!s||r>2&&r!==4)return;
  const move=(points,x,y,a)=>pivot(g,points.map((v,k)=>v+(k%2?dy:dx)),x+dx,y+dy,a*s);
  if(r===4){
   if(i===5)move([0,54,43,54,41,74,30,89,0,89],35,78,.09);
   if(i===3)move([0,48,41,48,39,74,24,84,0,84],31,75,.08);
   return
  }
  if(r===0){
   switch(i){
    case 0:
     move([36,28,42,0,98,0,98,35,73,29,59,33],56,29,.049);
     move([68,77,89,77,89,100,71,100],69,78,-.12);break;
    case 1:
     move([13,48,30,48,35,59,40,66,40,72,13,72],31,53,.12);
     move([80,48,100,48,100,75,72,75,77,62],82,53,.12);break;
    case 3:
     move([0,64,34,64,33,78,38,81,44,88,38,95,0,95],38,86,.17);
     move([24,40,24,14,45,14,45,25,35,35],34,33,.075);
     move([68,27,68,14,88,14,88,41,78,35],78,32,-.075);break;
    case 4:
     move([69,22,97,22,97,56,79,53,74,41],76,37,.085);
     move([59,71,68,70,78,79,71,89,57,87],62,72,-.08);break;
    case 6:
     move([24,87,47,83,50,98,22,98],46,87,.095);
     move([65,84,88,85,89,99,61,99],66,88,-.095);break;
    case 10:
     move([25,32,26,10,89,10,89,34,72,34,60,27,49,27,37,33],56,26,.047);
     move([21,58,34,58,37,77,31,87,21,87],34,65,.075);
     move([77,58,88,58,88,87,81,84,75,77],78,65,.075);break;
    case 12:
     move([35,86,49,83,48,96,32,96],45,85,.13);
     move([64,84,77,87,80,97,64,97],66,86,-.13);break;
    case 17:
     move([7,53,30,52,37,77,10,77],27,54,.09);
     move([81,51,105,51,103,77,79,77],84,54,.09);break;
   }
  }else if(r===1){
   if(i===5)move([10,48,42,56,44,74,38,88,37,93,13,93],39,81,.115);

   if(i===3)move([17,60,37,68,34,78,48,84,44,92,16,92],42,86,.115);
   if(i===0)move([25,63,42,67,50,72,39,82,21,82],43,68,.09)
  }else if(i===5)move([44,79,56,72,66,78,62,101,50,101],56,78,.113)
 }
 // Animate the held objects from the hand or elbow. Only the splash
 // and magic detach from the actor; equipment stays anchored to the face.
 function ability(g,i,f,dy){
  const phase=f-2,a=[-1,-.4,.45,1,.3][phase];
  const turn=(pts,x,y,t,tx=0,ty=0)=>pivot(g,pts.map((v,k)=>k%2?v+dy:v),x,y+dy,t,tx,ty);
  switch(i){
   case 0:turn([0,25,30,25,50,56,45,67,5,54],44,58,-.105*a);break;
   case 1:turn([22,76,52,72,70,73,91,67,92,82,70,93,31,90],56,75,.05*a);break;
   case 2:{
    // Keep the tea service level on the palm.
    const lift=[2,0,-3,-3,0][phase];
    turn([10,46,34,46,38,56,49,63,51,75,14,76],47,68,0,0,lift);
    for(let j=0;j<2;j++){
     const x=28+Math.round(2*Math.sin(f+j*3)),y=46+dy+lift-3*phase-5*j;
     g.fillStyle='#fff7eb';g.fillRect(x,y,2,5);g.fillRect(x+2,y-2,2,2)
    }
    break
   }
   case 3:turn([9,42,29,39,40,64,26,72,10,70],36,63,.135*a);break;
   case 4:turn([0,15,38,18,38,53,31,60,4,58],34,55,.16*a);break;
   case 7:turn([1,24,29,24,46,61,41,71,3,54],41,63,.1*a);break;
   case 8:
    turn([7,26,33,25,38,48,43,52,39,64,9,65],36,54,[.15,-.12,.07,-.15,.05][phase]);break;
   case 9:{
    // Rotate the bucket first, then let the spray clear its rim and fall.
    const rise=[5,1,-3,-2,5][phase],x=[-4,-2,0,1,2][phase];
    turn([75,36,109,36,109,86,80,86,73,69],75,65,.042*a,x,rise);
    turn([61,55,73,56,75,69,70,78,55,75,54,65],59,67,.12*a);
    for(let j=0;j<3;j++){
     const t=phase-j;if(t<0)continue;
     const xx=79+t*6,yy=60-10*t+3*t*t+j*5+dy;
     g.fillStyle='#4199cc';g.fillRect(xx,yy,4,5);
     g.fillStyle='#ddffff';g.fillRect(xx,yy,3,2)
    }
    break
   }
   case 10:turn([64,49,106,36,107,66,76,71],72,61,-.08*a);break;
   case 11:
    turn([21,66,51,65,64,68,93,72,92,91,64,92,61,84,54,84,46,92,18,86],56,73,.115*a);
    turn([17,48,44,55,47,63,18,65],44,60,.16*a);break;
   case 12:
    turn([76,25,105,22,105,54,81,55,76,47],84,46,.11*a,0,[3,0,-4,-6,-2][phase]);
    turn([17,84,43,75,47,94,26,96],42,81,.12*a);
    turn([64,76,83,81,75,96,62,90],65,82,-.13*a);break;
   case 13:turn([67,53,96,32,102,51,78,72],74,64,.12*a);break;
   case 14:
    turn([71,61,91,62,92,90,72,90],78,64,.14*a);
    spark(g,81-Math.round(a*2),78+dy,'#ffbf56',2+phase%3);break;
   case 15:turn([6,19,26,19,36,51,40,60,33,64,14,57],34,59,.165*a);break;
   case 16:turn([29,59,80,58,81,85,35,85],54,75,.049*a,0,Math.round(-2*a));break;
   case 17:turn([66,28,96,24,97,60,72,62,66,53],74,58,.105*a,0,Math.round(-2*a));break
  }
 }
 function render(c,action,frame){
  const id=ids.indexOf(c),pet=D.chars[c].kind==='k',e=S.cur[c]||{};
  const f=frame%D.chars[c].anims[action].length,key=[c,e.head,e.face,e.neck,action,f].join('|');
  if(cache.has(key))return cache.get(key);
  const result={cv:canvas(224,252),base:244,cx:112};
  if(!atlas.naturalWidth)return result;
  let r=action.endsWith('_up')?2:action.endsWith('_side')||pet&&['idle','walk'].includes(action)?1:0;
  const walk=action.startsWith('walk'),idle=action.startsWith('idle'),bird=c==='astra';
  let dx=0,dy=0;
  if(action==='sleep'){
   r=4;dy=(id===5||id===3?[0,-1,-2,-2,-1,0]:id===7||id===12?[0,0,-1,-1,-1,0]:[0,-1,-2,-1,0,0])[f]
  }else if(action==='joy'){
   [r,dx,dy]=celebration(id,f)
  }else if(action==='special'){
   r=f>=2&&f<=6?5:0;dy=pet?[0,2,-4,-10,-13,-10,-4,0][f]:[0,2,0,-1,-2,-1,0,0][f]
  }else if(walk){
   dy=bird?[-3,-5,-8,-10,-9,-6,-4,-3][f]:[0,-1,-2,-1,0,-1,-2,-1][f];
   dx=r===1||bird?0:[0,1,1,1,0,-1,-1,-1][f]
  }else dy=[0,-1,-2,-1,0,0,0,-1][f];
  // A page restored while the previous offline atlas is still cached.
  if(r===8&&atlas.naturalHeight<8*H)r=0;
  const tile=canvas(W,126),g=tile.getContext('2d');
  g.imageSmoothingEnabled=false;g.translate(0,22);
  const blit=(x,y,w,h,u=0,v=0)=>g.drawImage(atlas,(r===7?6:id)*W+x,(r===8?7:Math.min(6,r))*H+y,w,h,x+u,y+v,w,h);
  const walkRow=walk?walkKeys.indexOf(c+':'+(r===0?'front':r===1?'side':'back')):-1;
  if(walkRow>=0&&walkAtlas.naturalWidth){
   // Hand-drawn 4-frame walk cycle.
   g.drawImage(walkAtlas,(f%4)*W,walkRow*H,W,H,0,dy,W,H);
  }else if(walk){
   // Until a character's walk frames are drawn, bob the whole sprite
   // instead of cutting it apart.
   blit(0,0,W,H,dx,dy);
  }else if(bird&&(r<3||r===5)){
   blit(0,0,W,H,dx,dy);
   if(f===2||f===3||f===6)spark(g,r===1?39:68,26+dy,f===3?'#f45f39':'#ffb653',f===3?2:1)
  }
  else if(r===4)rest(blit,id,dy);
  else if(idle){
   const cut=74;
   blit(0,0,W,cut,0,dy);
   if(dy<0)blit(0,cut,W,-dy,0,dy);
   blit(0,cut,W,H-cut)
  }else blit(0,0,W,H,dx,dy);


  // Pivot deformations cut the sprite, so they are no longer used.
  outfit(g,c,e,id,r,dx,dy);
  accent(g,id,r,f,dy);
  const ctx=result.cv.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.drawImage(tile,0,0,224,252);
  if(cache.size>=108)cache.delete(cache.keys().next().value);
  cache.set(key,result);return result
 }
 function preview(target,c,action,frame){
  const g=target.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,target.width,target.height);
  g.drawImage(render(c,action,frame).cv,0,0,target.width,target.height)
 }
 return {install,render,preview,front,atlas,guests,mirror}
})();
