// Run with a local server on port 8321 or PM_URL. Chromium uses a fresh profile.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const url=process.env.PM_URL||'http://127.0.0.1:8321/';
const proxy=process.env.PM_URL&&(process.env.HTTPS_PROXY||process.env.https_proxy);
async function run(){
 const browser=await chromium.launch({executablePath:process.env.PM_CHROME||undefined,proxy:proxy?{server:proxy}:undefined});
 try{
  const old=process.env.PM_SAVE&&JSON.parse(fs.readFileSync(process.env.PM_SAVE,'utf8'));
  const context=await browser.newContext({viewport:{width:375,height:740},isMobile:true,hasTouch:true,
   storageState:old?{cookies:[],origins:[{origin:new URL(url).origin,localStorage:Object.entries(old).map(([name,value])=>({name,value}))}]}:undefined});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url,{timeout:90000});
  await page.evaluate(()=>Cast.atlas.decode());
  const state=()=>page.evaluate(()=>[S.cur.witch?.face,Pocket.data.memo,Pocket.stars(),room.mem,EX.order]);
  const before=await state();
  if(old){
   assert.deepEqual(before,['glasses','引継ぎテスト',1,JSON.parse(old.mv_room2).mem,JSON.parse(old.mv_explore1).order]);
   console.log('PASS old save equipped item, memo, bonus, room and party')
  }
  await page.locator('#startBtn').tap();
  const dialog=page.locator('#handbook');
  const tap=t=>dialog.getByText(t,{exact:true}).tap();
  await page.locator('.pm-menu button').first().tap();await tap('衣装と仲間');
  assert.equal(await dialog.locator('select option').count(),17);
  const guests=await page.evaluate(()=>Object.entries(Cast.guests));
  assert.equal(guests.length,6);
  for(const [id,info] of guests){
   await dialog.locator('select').selectOption(id);
   await tap('一緒にお話しする');
   const text=await dialog.innerText();
   assert.ok(text.includes(info.line)&&text.includes(info.talent)&&!text.includes('undefined'));
   assert.match(text,/誕生日 (0[1-9]|1[012])月[0-3]\d日/);
   await tap(info.name+'の動きを見る');await tap('特技');await tap('‹ 戻る')
  }
  await dialog.locator('select').selectOption('kohaku');
  await tap('こゆきの動きを見る');await tap('喜ぶ');await tap('一時停止');await tap('再生');
  assert.equal(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth),true);
  await tap('‹ 戻る');await dialog.locator('select').selectOption('astra');await tap('ひばねの動きを見る');await tap('特技');await tap('閉じる');
  const result=await page.evaluate(()=>{
   let n=0,poses=0,items=0;
   const fail=(...details)=>{throw Error(details.join(' '))};
   const check=(c,a,i)=>{
    const s=charSpr(c,a,i),ctx=s.cv.getContext('2d'),pixels=new Uint32Array(ctx.getImageData(0,0,224,252).data.buffer);
    let count=0,hash=0;
    for(let y=0;y<252;y+=2)for(let x=0;x<224;x+=2){
     const v=pixels[y*224+x];if(!v)continue;
     if(x===0||x===222||y===0||y===250)fail(c,a,i,'clipped at',x,y);
     hash=(Math.imul(hash,31)+v+x+y*224)|0;count++
    }
    if(count<600||s.base!==244||s.cx!==112)fail(c,a,i,'blank or off-center');
    return hash
   };
   if(shiraUnlocked())fail('Unexpected hidden character');
   // Deliberately render the locked sprite without changing unlock state.
   if(Cast.atlas.naturalWidth!==112*18||Cast.atlas.naturalHeight!==104*8)fail('wrong atlas version');
   for(const c of ALL7){
    const d=D.chars[c],saved=S.cur[c];S.cur[c]={};
    if(animList(c).length!==9)fail(c,'missing actions');
    const actions=animList(c).map(([name])=>name);
    for(const j of [0,1,2,3,4,5]){
     if(Cast.mirror(c,actions[j])!==[2,4].includes(j))fail(c,'wrong facing',actions[j])
    }
    for(const j of [0,2]){
     if(check(c,actions[j],0)===check(c,actions[j],5))fail(c,'missing blink',actions[j])
    }
    for(const [a] of animList(c)){
     const hashes=d.anims[a].map((_,i)=>check(c,a,i));
     if(new Set(hashes).size<3)fail(c,a,'static pose');
     n+=hashes.length;poses++
    }
    if(d.items.wizard){
     for(const item of D.items){
      S.cur[c]={[item.slot]:item.id};
      if(!thumb(c,item.id).width)fail(c,item.id);
      for(const [a] of animList(c))for(const f of d.anims[a].keys())check(c,a,f);
      items++
     }
    }
    if(saved)S.cur[c]=saved;else delete S.cur[c]
   }
   return [ALL7.length,poses,n,items]
  });
  console.log('Roster, actions, frames, accessories',result);
  assert.deepEqual(result,[18,162,1260,63]);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:55000});
  await context.setOffline(true);await page.reload({timeout:40000});
  await page.evaluate(()=>Cast.atlas.decode());
  assert.deepEqual(await state(),before);
  await page.locator('#startBtn').tap();await page.locator('[data-m=explore]').tap();
  await page.locator('.pm-menu button').first().tap();await tap('衣装と仲間');
  await dialog.locator('select').selectOption('kiyomebi');
  await tap('きよめびの動きを見る');await tap('横歩き');
  await tap('閉じる');
  for(const group of [guests.slice(0,3),guests.slice(3)]){
   const ids=group.map(([id])=>id);
   await page.locator('[data-m=room]').tap();
   await page.locator('#memBtn').tap();
   for(const id of ids){
    await page.locator('#memGrid .on').first().tap();
    await page.locator('#memGrid [data-c="'+id+'"]').tap()
   }
   await page.locator('#memClose').tap();
   await page.locator('[data-m=explore]').tap();
   await page.evaluate(()=>doStageJump(21));
   if(!await page.locator('#pty').isVisible())await page.locator('#pbtn').tap();
   for(const [i,[,info]] of group.entries()){
    await page.locator('#pty .on').nth(i).tap();
    await page.locator('#pty button').filter({hasText:info.name}).tap()
   }
   assert.deepEqual(await page.evaluate(()=>EX.order),ids);
   for(const [id,info] of group){
    await page.evaluate(()=>doStageJump(21));
    await page.locator('.pm-menu button').last().tap();
    await dialog.locator('button').filter({hasText:info.talent}).tap();
    assert.equal(await page.evaluate(()=>leader().c),id);
    assert.ok(await page.evaluate(()=>canStand(leader().x,leader().y)));
    if(id==='belle')assert.equal(await page.evaluate(()=>Math.floor(leader().y/TS)),7);
    if(id==='rei')assert.equal(await page.evaluate(()=>MAP[8][5]),'=');
    if(id==='riku')assert.match(await page.locator('#dlg').innerText(),/音が/)
   }
   const party=await page.evaluate(()=>order.slice());
   await page.reload({timeout:40000});
   await page.evaluate(()=>Cast.atlas.decode());
   assert.deepEqual(await page.evaluate(()=>room.mem),ids);
   assert.deepEqual(await page.evaluate(()=>EX.order),party);
   await page.locator('#startBtn').tap()
  }
  console.log('PASS six guest conversations, skills, parties and offline room saves');
  assert.deepEqual(errors,[]);
  console.log('PASS offline, animation controls and reload')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

