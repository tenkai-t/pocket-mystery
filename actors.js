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
 atlas.src='cast.png';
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
 [[55,52],[70,51],[55,47],[62,49]],
 [[58,50],[70,51],[60,46],[53,48]],
 [[56,51],[68,51],[57,47],[63,49]],
 [[54,50],[68,50],[56,46],[56,47]],
 [[52,48],[66,46],[58,45],[61,47]],
 [[56,59],[68,60],[72,70],[44,68],[74,83],[75,72]],
 [[55,62],[65,61],[54,56],[55,59]],
 [[56,49],[69,49],[61,45],[65,47]],
 [[55,48],[65,48],[57,45],[60,47]],
 [[57,50],[68,50],[55,46],[50,48]],
 [[56,50],[70,49],[56,47],[54,49]],
 [[56,50],[69,50],[57,46],[55,48]]
 ];
 const hips=[[56,58,54,10],[58,60,56,10],[56,56,56,9],[54,56,60,13],[55,55,53,5],[56,50,55,12],
  [55,56,56,6],[56,55,56,10],[54,53,58,13],[57,57,57,9],[56,56,56,8],[55,55,57,12],
  [56,65,56,7],[56,61,56,11],[53,62,57,9],[56,60,55,8],[55,59,55,8],[56,65,56,7]];
 function outfit(g,c,e,i,r,dx,dy){
  if(guests[c]||(!e.head&&!e.face&&!e.neck))return;
  const d=D.chars[c],side=r===1,back=r===2,sleep=r===4;
  const [ex,ey]=eyes[i][back?0:r===3?2:r===5?3:r>5?r-2:r]||eyes[i][0];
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
   const x=85+f*2,y=48-f*4;
   ['11111','00010','00100','01000','11111'].forEach((row,j)=>[...row].forEach((c,k)=>{if(c==='1')g.fillRect(x+k*2,y+j*2,2,2)}));return
  }
  if(r!==3&&r!==5)return;
  const color=r===3?'#f9bc4e':colors[i];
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
   if(i===14)spark(g,81,78+dy,'#ffbf56',phase+1);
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
 // A single boot is visible in each standing profile. Animate two overlapping
 // copies below the hem, leaving the conductor's lamp in front of both.
 const boots=[[58,72,95],[53,71,93],[62,69,93],[54,67,95],[53,66,94],[57,71,94]];
 function profileStep(blit,i,f,dy){
  const [l,r,y]=boots[i-12],length=BASE-y;
  blit(0,0,W,y,0,dy);
  for(let k=0;k<2;k++){
   const phase=(f+4*k)%8,shift=[-6,-3,2,6,6,3,-2,-6][phase],lift=[0,2,3,2,0,0,0,0][phase];
   const h=length-lift-dy;
   for(let j=0;j<h;j++){
    const sy=y+Math.floor(j*length/h);
    blit(l,sy,r-l,1,Math.round(shift*Math.min(1,(j+1)*2/h)),y+dy+j-sy)
   }
  }
  if(i===14)blit(49,82,13,18,0,dy)
 }
 // Split below the hem. Each shoe has a contact, lift and passing phase.
 function stride(blit,i,r,f,dx,dy){
  if(i>=12&&r===1)return profileStep(blit,i,f,dy);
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
   const shift=r===1?(foot?-1:1)*[-2,1,5,3,-2,1,5,3][f]:step;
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
 // Bounds of the open eyes. Preserve bangs, asymmetric fringes and animal muzzles.
 const lids=[
  [47,8,43,59],[45,8,46,62],[47,8,43,60],[46,8,42,59],[44,8,39,57],
  [55,7,45,61],[58,7,47,60],[45,8,42,60],[43,8,58],[47,8,44,61],
  [46,9,43,60],[45,9,42,60],
  [51,8,43,61],[48,9,43,61],[48,8,41,59],[49,10,45,61],[45,9,43,59],[46,9,44,60]
 ];
 function blink(g,id){
  const [y,h,...xs]=lids[id],animal=id===5||id===6;
  for(const x of xs){
   const w=animal?5:id>=15?9:8;
   g.fillStyle=animal?(id===5?'#fff5ef':'#ffead1'):'#ffe7d9';
   g.fillRect(x,y,w,h);
   // Continue the fringe above the wide lashes through the blink.
   if(id>=15){
    const fringe=id===15?[3,2,1,0]:[2,1,0,0];
    const inward=x===xs[0]?1:-1;
    for(let j=0;j<fringe.length;j++){
     const px=x+(inward>0?w-1-j:j);
     if(fringe[j])g.drawImage(atlas,id*W+px,y-1,1,1,px,y,1,fringe[j])
    }
   }
   g.fillStyle='#512940';g.fillRect(x+1,y+h-3,w-2,2);
   g.fillRect(x,y+h-4,1,2);g.fillRect(x+w-1,y+h-4,1,2)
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
   r=4;dy=[0,-1,-2,-1,0,0][f]
  }else if(action==='joy'){
   r=f>=2&&f<=5?3:0;dy=[0,2,-8,-15,-12,-5,2,0][f]
  }else if(action==='special'){
   r=f>=2&&f<=6?5:0;dy=pet?[0,2,-4,-10,-13,-10,-4,0][f]:[0,2,0,-1,-2,-1,0,0][f]
  }else if(walk){
   dy=bird?[-3,-5,-8,-10,-9,-6,-4,-3][f]:[0,-1,-2,-1,0,-1,-2,-1][f];
   dx=r===1||bird?0:[0,1,1,1,0,-1,-1,-1][f]
  }else dy=[0,-1,-2,-1,0,0,0,-1][f];
  if(c==='kohaku'&&action==='joy'){
   // Bow, tuck the front paws under the chin in flight, then land on all fours.
   r=[7,6,3,3,3,7,6,7][f];dy=[0,0,-10,-21,-14,-2,0,0][f];dx=[0,-3,-3,0,3,3,1,0][f]
  }
  const tile=canvas(W,126),g=tile.getContext('2d');
  g.imageSmoothingEnabled=false;g.translate(0,22);
  const blit=(x,y,w,h,u=0,v=0)=>g.drawImage(atlas,(r===7?6:id)*W+x,Math.min(6,r)*H+y,w,h,x+u,y+v,w,h);
  if(bird&&(r<3||r===5)){
   g.save();g.translate(dx,dy);
   phoenix(g,r,f,walk||r===5);g.restore();
   if(f===2||f===3||f===6)spark(g,r===1?39:68,26+dy,f===3?'#f45f39':'#ffb653',f===3?2:1)
  }else if(walk)stride(blit,id,r,f,dx,dy);
  else if(idle||r===4){
   const cut=r===4?88:74;
   blit(0,0,W,cut,0,dy);
   if(dy<0)blit(0,cut,W,-dy,0,dy);
   blit(0,cut,W,H-cut)
  }else blit(0,0,W,H,dx,dy);
  if(idle&&r===0&&f===5)blink(g,id);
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
 return {install,render,preview,front,atlas,guests}
})();
