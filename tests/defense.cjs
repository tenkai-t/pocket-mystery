// Local integration regression. Serve the repository root on port 8135.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PM_CHROME||undefined})
 try{
 const ctx=await browser.newContext({viewport:{width:390,height:810},isMobile:true,hasTouch:true})
 const page=await ctx.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.stack))
 const shot=async n=>{if(process.env.PM_SHOTS){await page.waitForTimeout(280);await page.screenshot({path:process.env.PM_SHOTS+'/'+n+'.png'})}}
 await page.goto('http://127.0.0.1:8135/')
 const open=async id=>{
  await page.tap('#'+id)
  let f=await page.locator('#pdPortal iframe').elementHandle().then(h=>h.contentFrame())
  await f.waitForFunction(()=>window.defenseSuspend&&liveCast.atlas.naturalWidth)
  return f
 }
 const state=()=>page.evaluate(()=>JSON.stringify([S.cur,order,room.mem,EX.area,mode,SLOT]))
 let original=await state(),f=await open('pdLaunch')
 const tap=a=>f.tap('[data-a="'+a+'"]')
 assert.ok(await f.evaluate(()=>host.Cast===liveCast&&ids.every((id,i)=>host.labels[id]===names[i])&&ids.length===18))
 await tap('party')
 assert.equal(await f.locator('[data-a^="profile:"]').count(),18)
 await tap('profile:10')
 assert.match(await f.locator('#modal').innerText(),/竜巻乱舞.*8秒間.*56％/)
 await tap('close')
 await tap('book:links')
 const book=await f.locator('#screen').innerText()
 assert.match(book,/防御を9秒下げ、隠れ身を解除/)
 assert.match(book,/全体を4秒拘束（ボスは2.08秒）。拠点HPを4回復/)
 assert.doesNotMatch(book,/object Object|undefined/)
 await tap('home')
 await tap('party')
 await tap('bring')
 assert.ok(await f.evaluate(()=>visitors.every((v,j)=>v===save.team[j])))
 await tap('home')
 await tap('start:0:story')
 await tap('select:3')
 let pos=await f.evaluate(()=>{let [x,y]=land(b).pads[2],r=canvas.getBoundingClientRect();return {x:r.width*x/560,y:r.height*y/700}})
 await f.tap('#map',{position:pos})
 assert.equal(await f.evaluate(()=>b.hero.length),3)
 await shot('ready2')
 await tap('wave')
 await f.waitForFunction(()=>b.foes.length>0)
 await page.setViewportSize({width:844,height:390})
 await tap('pause');await shot('widepause2')
 await tap('backPM')
 assert.equal(await state(),original)
 await page.setViewportSize({width:390,height:810})
 f=await open('pdLaunch')
 await tap('resume')
 assert.equal(await f.evaluate(()=>b.hero.length),3)
 await f.waitForFunction(()=>offline)
 await tap('pause');await tap('backPM')
 assert.equal(await state(),original)
 console.log('PASS title, return, shared party, deployment and resumption')
 await ctx.setOffline(true)
 await page.reload()
 f=await open('pdLaunch');await tap('resume')
 await f.evaluate(async()=>{await Promise.all(['forts','foes',...maps.map(n=>'t'+n)].map(k=>image(k).decode()))})
 console.log('PASS offline restart')
 const count=await f.evaluate(()=>{
  save.show=0
  let n=0
  for(let k=-18;k<pairs.length;k++){
   const team=k<0?[-1-k]:pairs[k].slice(0,2)
   const game=beginRun((k+18)%12*10,'free',{...fresh(),team})
   openBattle(game)
   team.forEach((i,j)=>{deploy(b,i,j);unitAt(b,i).gauge=100})
   if(!startWave(b))throw Error('wave')
   for(let j=0;j<7;j++)spawn(b,j,138*j+100)
   for(let h of b.hero){h.lv=3;h.branch=1;strike(b,h,b.foes[1],power(b,h),fx)}
   if(!unleash(b,team[0],k<0?-1:k,fx))throw Error('skill '+k)
   for(let p of [.17,.51,.84]){banner.t=banner.d*p;paintBattle(b,2,.015)}
   n++
  }
  return n
 })
 assert.equal(count,31)
 if(process.env.PM_SHOTS)for(let j of [1,6,11,12]){
  await f.evaluate(j=>{
   let team=pairs[j].slice(0,2);openBattle(beginRun(j%12*10,'free',{...fresh(),team}))
   team.forEach((i,k)=>{deploy(b,i,k);unitAt(b,i).gauge=100})
   startWave(b);for(let i=0;i<6;i++)spawn(b,i,180+215*i)
   unleash(b,team[0],j,fx);banner.t=banner.d*.59
  },j)
  await shot('fx'+j)
 }
 await f.evaluate(()=>{openBattle(beginRun(12,'free',fresh()));pauseMenu()})
 await tap('backPM');await ctx.setOffline(false)
 await page.goto('http://127.0.0.1:8135/defense/')
 await page.waitForFunction(()=>liveCast.atlas.naturalWidth)
 assert.ok(await page.evaluate(()=>{
  let old=fresh();old.progress=43;old.team.length=6;old.lv.length=old.style.length=12;old.lv[4]=9
  old.scores.story=[[100,0,1,1]]
  let r=old.run=beginRun(0,'story',old);startWave(r);spawn(r,0,500);delete r.layout
  let result=clean(JSON.parse(JSON.stringify(old)))
  return !host&&result.lv[4]===9&&result.team.length===8&&result.run.team.length===6&&result.run.foes[0].d>1000&&result.scores.story[0][0]===100
 }))
 console.log('PASS standalone, old saves, 18 specials and 13 combos')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
