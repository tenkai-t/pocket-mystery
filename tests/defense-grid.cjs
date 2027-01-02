// Start python3 -m http.server 8135 at the project root, then run with Playwright.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=process.env.PM_BROWSER==='webkit'
  ?await webkit.launch({executablePath:webkit.executablePath()})
  :await chromium.launch({executablePath:process.env.PM_CHROME||undefined})
 try{
  const page=await browser.newPage({viewport:{width:390,height:820},isMobile:true,hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)})
  page.setDefaultTimeout(8000)
  const snapshot=async (name)=>{
   if(!process.env.PM_SHOTS)return
   await page.waitForTimeout(180)
   await page.screenshot({path:process.env.PM_SHOTS+'/'+name+'.png'})
  }
  await page.goto('http://127.0.0.1:8135/defense/')
  const tap=a=>page.tap('[data-a="'+a+'"]')
  const map=page.locator('#map')
  const point=async(c,r,offsetX=.5,offsetY=.5)=>{
   const rect=await map.boundingBox()
   return {x:rect.x+rect.width*(c+offsetX)/8,y:rect.y+rect.height*(r+offsetY)/10}
  }
  const cell=async(...args)=>{let {x,y}=await point(...args);await page.touchscreen.tap(x,y)}
  const follow=async(...points)=>{
   for(let [i,[c,r]] of points.entries()){
    let {x,y}=await point(c,r)
    await page.mouse.move(x,y,{steps:i?7:1})
    if(!i)await page.mouse.down()
   }
   await page.mouse.up()
  }
  const whenReady=()=>page.waitForFunction(()=>liveCast.atlas.naturalWidth&&ready('forts'))
  await whenReady()
  await tap('worlds');await tap('worlds:free');await tap('editor')
  await page.waitForFunction(()=>ready('t0'))
  await snapshot('gridEmpty')
  await cell(2,3)
  assert.equal(await page.evaluate(()=>plan.cells.length),0)
  await follow([1,0],[1,2],[6,2],[6,4],[2,4])
  await cell(2,7);await cell(5,7);await cell(5,9)
  assert.ok(await page.evaluate(()=>validRoute(plan.cells,plan.blocked)))
  await snapshot('gridDraw')
  await tap('edit:sites');await follow([3,5],[4,5])
  assert.deepEqual(await page.evaluate(()=>plan.blocked),[43,44])
  await tap('edit:clear');await tap('edit:undo')
  await tap('edit:next');await tap('edit:prev')
  const original=await page.evaluate(()=>plan)
  await page.reload();await whenReady();await tap('extra');await tap('worlds:free');await tap('editor')
  assert.deepEqual(await page.evaluate(()=>plan),original)
  await page.setViewportSize({width:844,height:390})
  await snapshot('gridWide')
  await tap('edit:play')
  const units=()=>page.evaluate(()=>[b.coins,b.hero.map(u=>[u.i,u.x,u.y])])
  const before=await units()
  assert.equal(await page.locator('.highHint').count(),0)
  assert.doesNotMatch(await map.getAttribute('aria-label'),/高台/)
  for(let pos of [[1,2],[6,2],[3,5],[5,9]])await cell(...pos)
  assert.deepEqual(await units(),before)
  await cell(2,3,.9,.89)
  assert.deepEqual(await units(),[540,[[0,175,245]]])
  await tap('select:1');await follow([3,3],[4,3])
  assert.deepEqual(await units(),[450,[[0,175,245],[1,315,245]]])
  await tap('move');await cell(2,3)
  assert.deepEqual(await units(),[450,[[0,175,245],[1,315,245]]])
  await cell(7,9)
  assert.deepEqual(await units(),[450,[[0,175,245],[1,525,665]]])
  await tap('wave');await page.waitForFunction(()=>b.foes.length)
  await tap('pause');await tap('home');await page.reload();await whenReady();await tap('resume')
  assert.deepEqual(await page.evaluate(()=>[b.custom,b.blocked,land(b).goal,b.hero[1].x]),[original.cells,original.blocked,77,525])
  console.log('PASS custom course, restricted cells, undo, reload, exact taps, dragging, placement, move and combat')
  await page.setViewportSize({width:390,height:820})
  await page.evaluate(async()=>{await Promise.all(maps.map(i=>image('t'+i).decode()))})
  // Sample the placement cues in a single frame so timings are deterministic.
  const cues=await page.evaluate(()=>{
   const original={...HighGround},themes=new Set(),lit=[],stages=[]
   const show=save.show
   const sample=()=>{
    lit.length=0
    paintBattle(b,now,0)
    stages.push(lit.slice())
   }
   HighGround.corners=(x,y,t,focus)=>{lit.push([x,y,focus]);original.corners(x,y,t,focus)}
   try{
    const tile=document.createElement('canvas')
    tile.width=tile.height=TILE
    for(let w=0;w<12;w++){
     openBattle(beginRun(w*10,'free',fresh()))
     g=tile.getContext('2d')
     g.clearRect(0,0,TILE,TILE)
     HighGround.draw(land(b),5,b.map,TILE/2,TILE/2,false)
     if(!g.getImageData(35,35,1,1).data[3])throw Error('empty ledge '+w)
     themes.add(tile.toDataURL())
    }
    openBattle(beginRun(1,'story',fresh()))
    const pads=[3,5].map(p=>{const [x,y]=land(b).pads[p];return [560-x,y,false]})
    sample()
    select(2);sample()
    hoverCell=land(b).sites[5];sample();clearGesture()
    place(5);sample()
    const u=unitAt(b,2),before=JSON.stringify(b)
    const offset=t=>HighGround.landing(u,0,0,now+t,b.map)
    const hop=offset(0)<0&&offset(.82)===0&&before===JSON.stringify(b)
    select(1);sample()
    select(2);sample()
    moving=true;sample()
    place(1);sample()
    const settled=u.move===0&&power(b,u).range===roles[2][4]
    u.move=.46 // interrupted save from v2.2
    wave()
    const ready=u.move===0
    moving=true;sample()
    place(3);sample()
    const travel=u.move>0
    u.move=0
    const landed=Math.abs(offset(0))<1e-6&&offset(.06)<0&&offset(.82)===0
    save.show=2
    moving=true;place(5)
    const simple=offset(0)===0&&offset(.06)===0
    openBattle(beginRun(0,'puzzle',fresh()))
    deploy(b,0,0);wave();select(1);sample()
    openBattle(beginRun(0,'free',fresh(),save.plan));select(0);sample()
    return {count:themes.size,stages,pads,hop,settled,ready,travel,landed,simple}
   }finally{Object.assign(HighGround,original);save.show=show}
  })
  const [a,z]=cues.pads
  assert.equal(cues.count,12)
  assert.deepEqual(cues.stages,[[],[a,z],[a,[z[0],z[1],true]],[],[a],[],[a],[],[a,z],[],[],[]])
  for(const key of ['hop','settled','ready','travel','landed','simple'])assert.ok(cues[key],key)
  console.log('PASS 12 ledges, selection-only corners, landing, low motion and mid-wave travel')
  await page.setViewportSize({width:320,height:568})
  const checks=await page.evaluate(()=>{
   const wrap=[],label=()=>document.querySelector('.hintLine')
   openBattle(beginRun(0,'free',fresh()))
   for(let i=0;i<roles.length;i++){
    b.team=[i];b.hero=[];b.coins=600
    deploy(b,i,5);Object.assign(b.hero[0],{lv:3,branch:2,gauge:100})
    select(i)
    const el=label()
    if(el.offsetHeight>parseFloat(getComputedStyle(el).lineHeight)+1||el.scrollWidth>el.clientWidth+1)wrap.push(i)
   }
   const size=parseFloat(getComputedStyle(label().querySelector('.highHint')).fontSize)
   openBattle(beginRun(0,'story',fresh()))
   select(2);place(5);select(3)
   const preview=p=>{hover(land(b).sites[p]);hud();return label().innerText}
   const low=preview(3),available=showHighChoices(null,false)
   const before=JSON.stringify(b)
   place(3)
   const rejected=JSON.stringify(b)===before
   select(2);moving=true
   const across=preview(3),down=preview(4)
   b.focus=1;const buffed=preview(4)
   wave();b.coins=14;moving=true
   const need=preview(3)
   b.coins=15;const enough=preview(3)
   place(3)
   return {wrap,size,low,available,rejected,across,down,buffed,need,enough,paid:b.coins,pad:unitAt(b,2).pad}
  })
  assert.deepEqual(checks.wrap,[])
  assert.ok(checks.size>=11)
  assert.match(checks.low,/164 → 188.*あと5コイン/)
  assert.equal(checks.available,false)
  assert.ok(checks.rejected)
  assert.match(checks.across,/177のまま/)
  assert.match(checks.down,/射程−24.*177 → 153/)
  assert.match(checks.buffed,/247 → 223/)
  assert.match(checks.need,/あと1コイン/)
  assert.doesNotMatch(checks.enough,/あと/)
  assert.deepEqual([checks.paid,checks.pad],[0,3])
  await page.setViewportSize({width:390,height:820})
  console.log('PASS small screens, high-to-high moves, range buffs and coin shortfalls')
  for(let j=0;j<8;j++){
   await page.evaluate(j=>{openBattle(beginRun(j*10,'free',save))},j)
   await snapshot('layout'+j)
   assert.ok(await page.evaluate(()=>{const map=land(b);return map.sites.every((n,p)=>{
    const [x,y]=map.pads[p]
    return cellAt(x,y)===n&&cellAt(560-x,y,true)===n&&!map.road.has(n)&&!map.water.includes(n)
   })}))
  }
  await page.evaluate(()=>openBattle(beginRun(1,'story',save)))
  const [x,y,cost]=await page.evaluate(()=>[...land(b).pads[3],roles[0][1]])
  const [coins]=await units()
  assert.match(await map.getAttribute('aria-label'),/上から5段目、左から2列目/)
  await cell(7-Math.floor(x/70),Math.floor(y/70))
  assert.deepEqual(await units(),[coins-cost,[[0,x,y]]])
  assert.match(await page.locator('#dock').innerText(),/高台.*射程＋24.*164 → 188/)
  assert.ok(await page.evaluate(()=>power(b,b.hero[0]).range===roles[0][4]+24))
  await page.evaluate(()=>openBattle(beginRun(0,'story',save)))
  await snapshot('gridStory')
  assert.doesNotMatch(await page.locator('#dock').innerText(),/四隅/)
  await tap('select:3')
  assert.match(await page.locator('#dock').innerText(),/四隅が光る高台は射程＋24/)
  const high=await point(5,2)
  await page.mouse.move(high.x,high.y);await page.mouse.down()
  await page.waitForFunction(()=>document.querySelector('#dock').innerText.includes('164 → 188'))
  await page.mouse.up()
  await tap('move')
  await tap('cancel')
  assert.match(await page.locator('#dock').innerText(),/高台効果.*射程＋24.*164 → 188/)
  await tap('move')
  const other=await point(5,4)
  await page.mouse.move(other.x,other.y)
  await page.waitForFunction(()=>document.querySelector('#dock').innerText.includes('188のまま'))
  const preview=await point(4,6)
  await page.mouse.move(preview.x,preview.y);await page.mouse.down()
  await page.waitForFunction(()=>document.querySelector('#dock').innerText.includes('188 → 164'))
  await snapshot('gridTarget')
  await page.mouse.up()
  assert.equal(await page.locator('.highHint').count(),0)
  assert.equal(await page.evaluate(()=>power(b,unitAt(b,3)).range),164)
  await tap('wave')
  await page.waitForFunction(()=>b.foes.length>=3)
  await snapshot('gridFight')
  console.log('PASS eight boards, flipped hit testing and high ground')
  assert.ok(await page.evaluate(()=>{
   const lengths=[2380.319,2934.255,1924.915,2425.666,2217.018,2423.614,2509.643,1993.761]
   for(let j=0;j<8;j++){
    let old=fresh(),run=old.run=beginRun(j*10,'free',old)
    delete run.grid
    run.coins=900
    for(let [k,i] of run.team.entries()){
     deploy(run,i,k)
     run.hero[k].x=201+k*30;run.hero[k].y=288
    }
    startWave(run)
    let m=spawn(run,7,.42*lengths[j])
    m.tx=run.hero[2].x;m.ty=run.hero[2].y;m.warn=.5;m.wind=.82
    let next=clean(JSON.parse(JSON.stringify(old))),r=next.run
    if(new Set(r.hero.map(u=>u.pad)).size!==8||r.foes[0].tx!==r.hero[2].x||
      Math.abs(r.foes[0].d/pathFor(r,r.foes[0]).len-.42)>1e-6||
      !highTile(land(r),r.hero[3].pad)||!highTile(land(r),r.hero[5].pad))return false
    let roundtrip=clean(JSON.parse(JSON.stringify(next)))
    if(JSON.stringify(roundtrip.run)!==JSON.stringify(r))return false
   }
   return true
  }))
  console.log('PASS previous battle saves, active warnings, high tiles and round trips')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
