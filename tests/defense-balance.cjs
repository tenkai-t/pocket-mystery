const fs=require('fs')
eval(fs.readFileSync('defense/world.js','utf8')+'\n'+fs.readFileSync('defense/battle.js','utf8')+'\n'+` 
if(grounds.some(m=>m.pads.length!==26||m.paths.some(p=>p.len<1800)))throw Error('layout')
for(let map of grounds){
 for(let path of map.paths){
  if(row(path.cells[0])!==0||path.cells.at(-1)!==map.goal)throw Error('entry/exit')
  for(let [i,n] of path.cells.entries()){
   if(!isCell(n)||map.padByCell[n]!==-1||(i&&!adjacent(n,path.cells[i-1])))throw Error('route')
   let [x,y]=at(path,(i+1)*TILE)
   if(x!==center(n)[0]||y!==center(n)[1])throw Error('center')
  }
 }
 for(let [p,n] of map.sites.entries()){
  if(map.padByCell[n]!==p||map.water.includes(n)||map.road.has(n))throw Error('pad')
  for(let flipped of [false,true])for(let dx of [-34,34])for(let dy of [-34,34]){
   let [x,y]=map.pads[p]
   if(cellAt((flipped?COLS*TILE-x:x)+dx,y+dy,flipped)!==n)throw Error('boundary')
  }
 }
}
if(validRoute([0,9,17,25,33,41,49,57,65,73])||validRoute([7,8,16,24,32,40,48,56,64,72])||
 validRoute([0,8,16,24,32,40,48,56,64,72],[16]))throw Error('invalid course')
for(let mode of ['story','hard','free','boss','daily','tower','puzzle']){
 let lose=[],hps=[],seconds=[]
 let count=['story','hard'].includes(mode)?120:mode==='tower'?30:mode==='free'?12:1
 for(let j=0;j<count;j++){
 let save=fresh();if(mode==='hard'){save.lv.fill(10);save.boost.fill(5)}if(mode==='story'){save.lv.fill(Math.floor(j/16));save.boost.fill(Math.floor(j/28))}let b=beginRun(mode==='free'?j*10:mode==='daily'?25:j,mode,save)
 let steps=0
 while(b.state!=='over'&&steps<60000){
 if(b.state==='prep'){
 if(mode==='puzzle'){deploy(b,0,1);deploy(b,1,0);deploy(b,2,2)}
 else{
 for(let i of b.team)if(!unitAt(b,i))deploy(b,i,b.team.indexOf(i))
 for(let lv of [1,2])for(let u of b.hero)if(u.lv===lv)upgrade(b,u,1)
 }
 if(!startWave(b))throw Error(mode+j)
 }
 tick(b,1/60);steps++
 if(steps%24===0&&b.foes.some(m=>m.d>235)&&(b.foes.length>3||b.foes.some(m=>m.boss)))for(let u of b.hero)if(unleash(b,u.i))break
 }
 if(!b.win)lose.push(j+1)
 hps.push(b.hp);seconds.push(Math.round(b.clock))
 }
 console.log(mode,count,'failed stages',lose);if(lose.length)process.exitCode=1
}
`)
