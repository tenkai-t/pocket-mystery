// Run from the project root. No browser, clock or saved data required.
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=['world','battle'].map(k=>fs.readFileSync('defense/'+k+'.js','utf8')).join('\n')
eval(source+'\n('+test.toString()+')()')
function test(){
 // Expected outcomes are independent of the records used by skillDescription().
 const solos=[
  {hit:1.75},{hit:1.75},{stop:4},{burn:6},{heal:5},{front:true},
  {weak:9},{push:true},{stop:4},{push:true,heal:3},{turbo:8},{weak:9},
  {weak:9},{push:true},{weak:9},{front:true},{stop:4},{stop:4,heal:4}
 ]
 const combos=[
  {stop:6},{hit:1.75,burn:6},{stop:4,heal:5},{air:true},{push:true,stop:4},
  {heal:7},{thermal:true},{focus:12,turbo:9},{turbo:16},{heal:10},
  {weak:9},{push:true},{stop:4,heal:4}
 ]
 assert.equal(roles.length,solos.length)
 assert.equal(pairs.length,combos.length)
 function fire(team,duo=-1,hp=1){
  const b=beginRun(0,'free',{...fresh(),team})
  for(const [p,i] of team.entries()){
   assert.ok(deploy(b,i,p));b.hero[p].gauge=100
  }
  assert.ok(startWave(b));b.queue=[];b.hp=hp
  for(const [id,d] of [[0,600],[2,500],[16,900],[5,620]]){
   const m=spawn(b,id,d)
   m.max=m.hp=50000;m.hidden=true
  }
  b.foes[3].slow=1
  assert.ok(unleash(b,team[0],duo))
  assert.ok(b.hero.every(u=>u.gauge===0))
  return b
 }
 function check(team,duo,e){
  const b=fire(team,duo)
  const [name,record]=duo<0?roles[team[0]].slice(5,7):pairs[duo].slice(2)
  const label=skillDescription(record)
  assert.doesNotMatch(label,/undefined|NaN|object Object/,name)
  for(const k of ['stop','burn','weak','focus','turbo'])if(e[k])assert.ok(label.includes(e[k]+'秒'),name)
  if(e.heal)assert.ok(label.includes('HPを'+e.heal+'回復'),name)
  if(e.push)assert.match(label,/2.93マス押し戻す.*1.14マス/,name)
  assert.equal(b.hp,1+(e.heal||0),name)
  if(e.heal)assert.equal(fire(team,duo,19).hp,20,name)
  assert.equal(b.turbo,e.turbo||0,name)
  assert.equal(b.focus,e.focus||0,name)
  for(const u of b.hero){
   const s=power(b,u)
   assert.equal(s.cd,roles[u.i][3]*(e.turbo?.56:1),name)
   assert.equal(s.range,roles[u.i][4]+(e.focus?70:0),name)
  }
  const base=duo<0?143:286
  for(const [j,m] of b.foes.entries()){
   const mult=e.front?(j===2?5:.45):e.air&&j===1?3:e.thermal?(j===3?3:1.6):e.hit||1
   assert.equal(m.max-m.hp,Math.round(base*mult),name)
   assert.equal(m.ice,(e.stop||0)*(j===2?.52:1),name)
   assert.equal(m.burn,e.burn||0,name)
   assert.equal(m.weak,e.weak||0,name)
   assert.equal(m.hidden,!e.weak,name)
   assert.equal(m.d,[600,500,900,620][j]-(e.push?(j===2?80:205):0),name)
   assert.deepEqual([m.x,m.y,m.left],at(pathFor(b,m),m.d),name)
  }
  return b
 }
 solos.forEach((e,i)=>check([i],-1,e))
 combos.forEach((e,k)=>{
  const team=pairs[k].slice(0,2)
  check(team,k,e);check(team.reverse(),k,e)
 })
 console.log('PASS all 18 specials and 13 combos from either partner, including bosses and HP cap')
 // A hit by one of the same units must not replace a long effect with a shorter one.
 for(const k of [0,1,10,12]){
  const b=fire(pairs[k].slice(0,2),k),m=b.foes[0]
  const state=()=>[m.ice,m.weak,m.burn,m.dot]
  const before=state()
  for(const u of b.hero){u.branch=2;strike(b,u,m,power(b,u))}
  assert.deepEqual(state(),before)
  if(k===10){
   const hp=m.hp;hurt(m,100)
   assert.equal(hp-m.hp,142)
  }
 }
 const b=fire([10])
 for(const u of b.hero)u.cd=12
 for(let i=0;i<479;i++)tick(b,1/60)
 assert.ok(b.turbo>0)
 tick(b,2/60)
 assert.ok(b.turbo<=0)
 assert.equal(power(b,b.hero[0]).cd,roles[10][3])
 console.log('PASS normal hits preserve long effects and 竜巻乱舞 expires after eight seconds')
 for(const map of grounds){
  const pads=map.sites.map((n,p)=>p).filter(p=>highTile(map,p))
  assert.equal(pads.length,2)
  const run=beginRun(map.kind*10,'free',fresh())
  assert.equal(land(run),map)
  for(const pad of [...pads,0]){
   assert.ok(deploy(run,0,pad))
   assert.equal(power(run,run.hero[0]).range,pad?188:164)
  }
 }
 const plan={cells:[0,8,16,24,32,40,48,56,64,72],blocked:[]}
 const custom=land(beginRun(0,'free',fresh(),plan))
 assert.ok(!custom.sites.some((n,p)=>highTile(custom,p)))
 console.log('PASS two +24 sites per board and none on player-created courses')
}
