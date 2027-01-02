'use strict';
// Fixed time simulation. All state required to resume a run lives in b.
function beginRun(l,mode,save,custom=null){
 const w=zone(l),i=l%10,day=dayNumber()
 const team=mode==='puzzle'?[0,1,2]:mode==='daily'?[0,1,2,3,4,5].sort((a,b)=>(day*17+a*13)%31-(day*17+b*13)%31).slice(0,4):mode==='tower'?save.team.slice(0,3+l%3):save.team.slice()
 const fair=['daily','puzzle','free'].includes(mode)
 const b={mode,l,w,map:maps[w],mirror:i%2===1,day,team,hero:[],foes:[],clock:0,wave:0,queue:[],timer:0,uid:0,
 total:mode==='endless'?0:mode==='boss'?12:mode==='puzzle'?3:mode==='daily'?6:mode==='tower'?4:mode==='free'?4:(l===0?4:i===9?8:5+i%4),
 level:fair?Array(18).fill(0):save.lv.slice(),buff:fair?[0,0,0]:save.boost.slice(),
 hp:20,coins:mode==='puzzle'?215:mode==='free'?600:mode==='boss'?490:290+l*3+(fair?0:save.boost[0]*10),
 state:'prep',score:0,kills:0,hits:0,live:0,turbo:0,focus:0,mark:0,combo:0,comboT:0,best:0,auto:false,win:false,
 varSeed:(l*37+day*(mode==='daily'?1:0))%127,goal:0,field:7,defeat:false}
 if(custom){b.custom=custom.cells.slice();b.blocked=custom.blocked.slice()}
 b.grid=1
 setLayout(b)
 if(l===0&&mode==='story'&&team.includes(0)&&team.includes(1)){deploy(b,0,0);deploy(b,1,1)}
 return b
}
function wavePlan(b,n){
 const {mode,w,l}=b
 if(mode==='boss')return [16+n-1]
 const size=mode==='puzzle'?6+n:mode==='endless'?Math.min(40,7+n):6+Math.floor(n*1.25)+l%3+Math.floor(w/3)
 let pool=[0,2,3,1,4,5,7,11,8,6,10,9,14,12,13,15].slice(0,Math.min(16,1+Math.floor((l+1)*.44)+n-1+w))
 const a=Array.from({length:size},(_,k)=>{
 let idx=(b.varSeed+n*7+Math.floor(k/3)*5+k%2)%pool.length
 return (k%4===3&&n>1&&w>0)?[0,7,5,4,15,6,14,8,10,12,2,11][w]:pool[idx]
 })
 if(mode==='endless'&&n%5===0)a.push(16+((n/5-1)%12))
 else if(mode!=='endless'&&n===b.total){
 if(l%10===9||mode==='free')a.push(16+w)
 else if(l%10===4||mode==='daily'||mode==='tower')a.push(28+w%4)
 else a.push(l===0?4:pool.at(-1))
 }
 return a
}
function startWave(b){
 if(b.state!=='prep'||!b.hero.length)return false
 // Older saves could retain a pending travel animation after a preparation move.
 for(let u of b.hero)u.move=0
 b.state='fight';b.queue=predict(b);b.wave++;b.goal=b.queue.length;b.timer=0;b.live=0;return true
}
function unitAt(b,i){return b.hero.find(u=>u.i===i)}
function deployCost(b,i){
 return unitAt(b,i)?(b.state==='prep'?0:15):roles[i][1]
}
function deploy(b,i,p){
 if(!['prep','fight'].includes(b.state)||!b.team.includes(i)||!Number.isInteger(p)||!land(b).pads[p]||b.hero.some(u=>u.pad===p))return false
 let u=unitAt(b,i),cost=deployCost(b,i)
 if(b.coins<cost||(b.mode==='puzzle'&&b.wave>0))return false
 b.coins-=cost
 if(!u){u={i,lv:1,cd:0,pay:cost,gauge:28,side:0,cast:0,move:0,skill:0,branch:0};b.hero.push(u)}
 // Only an in-wave move has travel time. A preparation move has already landed.
 else if(b.state==='fight'){u.from=[u.x,u.y];u.move=.46}
 u.pad=p;[u.x,u.y]=land(b).pads[p];return true
}
const price=u=>u.lv===1?70:120
function upgrade(b,u,path=0){
 if(!u||u.lv>=3||price(u)>b.coins||(u.lv===2&&!path)||(b.mode==='puzzle'&&b.wave>0))return false
 b.coins-=price(u);u.pay+=price(u);u.lv++;if(u.lv===3)u.branch=path;u.gauge=Math.min(100,u.gauge+20);return true
}
function power(b,u){
 let i=u.i,r=roles[i],aura=i!==4&&b.hero.some(v=>v.i===4&&dist(u,v)<180)
 let atk=r[2]*(1+.05*b.level[i]+b.buff[1]*.04)*(1+(u.lv-1)*.65)*(u.branch===1?1.46:1)*(aura?1.24:1)
 let range=r[4]+(u.lv-1)*9+(highTile(land(b),u.pad)?HIGH_RANGE:0)+(u.branch===2?46:0)+(b.focus>0?FOCUS_RANGE:0)
 let cd=r[3]*(b.w===1||b.w===5?.91:1)*(b.turbo>0?TURBO_DELAY:1)*(u.branch===2?.81:1)*(u.sick>0?1.55:1)
 return {atk:Math.round(atk),range,cd}
}
const flying=id=>[2,6,12,25,26,29,30].includes(id)
const tierFor=b=>b.mode==='puzzle'?0:b.mode==='endless'?Math.min(3,Math.floor(b.wave/7)):Math.min(3,Math.floor(b.w/4)+(b.mode==='hard'?1:0))
function spawn(b,id,d=0,small=false,lane=b.layout===2?b.uid%2:b.layout===7?(b.wave-1)&1:0){
 const boss=id>=16,n=b.wave,w=b.w
 let p=[1,1.08,.71,.99,2.72,.75,1.06,1.28,1.88,.83,1.3,.91,1.55,1.28,1.7,1.19][id]||1
 let sp=[1,.89,1.55,1.23,.62,1.68,1,.87,.82,1.3,.82,1.4,1.16,1,.85,1.16][id]||1
 let k=1+b.l*.012+n*.16+.036*n*n
 if(b.mode==='endless')k=(1+n*.13+n*n*.024)*(1+n*.016)
 if(b.mode==='puzzle')k=1.3+.32*n
 if(b.mode==='hard')k*=1.17
 if(b.mode==='boss')k=1+n*.51
 let tier=boss||small?0:tierFor(b)
 let factor=['story','hard'].includes(b.mode)?1.16+.055*b.l+(b.mode==='hard'?.55:0):b.mode==='puzzle'?2.3:b.mode==='boss'?1.6:1.3
 let max=Math.round(factor*54*p*k*(boss?(id>=28?10:15):1)*(small?.31:1)*(tier===2?1.2:1))
 let speed=(boss?43:70*sp)*(1+w*.016)*(tier===1?1.13:1)*(b.mode==='hard'?1.1:1)
 let road=pathFor(b,{lane}),[x,y,left]=at(road,d);speed*=Math.pow(road.len/1750,.65);max=Math.round(max*(b.mode==="hard"?1.86+b.l*.003:b.mode==="story"?1.24+b.l*.005:b.mode==="tower"?1.25:b.mode==="boss"?2.6:1.44))
 if(b.mode==="hard"&&id===27)max=Math.round(max*.85)
 let m={id,lane,warn:0,tier,boss,small,d,x,y,left,max,hp:max,speed,age:0,uid:++b.uid,slow:0,ice:0,burn:0,dot:0,weak:0,flash:0,cd:2.6,phase:0,hidden:false,boost:0}
 b.foes.push(m);return m
}
function hurt(m,dmg,fx,color,plain=false){
 if(m.hp<=0)return
 let val=Math.max(1,Math.round(dmg*(m.weak>0?WEAK_HIT:!plain&&[8,14].includes(m.id)?.72:1)))
 m.hp-=val;m.flash=.11
 if(fx)fx('hit',m.x,m.y,color,val)
}
function strike(b,u,m,s,fx){
 const i=u.i,c=colors[i],h=s.atk,ds=dist(u,m)
 u.side=m.x<u.x?-1:1;u.tx=m.x;u.ty=m.y;u.span=Math.min(.51,s.cd*.91);u.cast=u.span;u.cd=s.cd
 u.gauge=Math.min(100,u.gauge+2.1)
 if(fx)fx('bolt',u.x,u.y-10,c,i,m.x,m.y)
 const hit=(v,n)=>hurt(v,n,fx,c)
 if(i===1||i===9||i===10){
 for(let v of b.foes){
 if(v.hp<=0)continue
 const inLine=i===10&&Math.abs((v.x-u.x)*(m.y-u.y)-(v.y-u.y)*(m.x-u.x))<27*ds&&dist(v,u)<s.range+26
 if(v===m||inLine||(i!==10&&dist(m,v)<(i===1?62:46))){
 hit(v,h*(v===m?1:.8));if(i===9)v.slow=Math.max(v.slow,.8)
 }}
 }else{
 hit(m,h)
 // A normal hit must not cut short a longer special or combo.
 if(i===2){m.slow=Math.max(m.slow,1.36);if(u.branch===2)m.ice=Math.max(m.ice,.28)}
 if(i===3&&![12,15].includes(m.id)){
  if(m.burn<=0||m.dot<=h*.48){m.burn=Math.max(m.burn,2.4);m.dot=h*.48}
 }
 if(i===6){let v=b.foes.find(x=>x!==m&&x.hp>0&&dist(u,x)<s.range)||m;hit(v,h);if(fx)fx('bolt',u.x,u.y,c,i,v.x,v.y)}
 if(i===7&&!m.boss)m.d=Math.max(0,m.d-18)
 if(i===8)m.ice=Math.max(m.ice,m.boss?.14:.38)
 if(i===11||i===12)m.weak=Math.max(m.weak,2.6)
 if(i===13)for(let v of b.foes)if(v!==m&&dist(v,m)<60)hit(v,h*.56)
 if(i===14)for(let v of b.foes)if(dist(v,m)<80)v.weak=Math.max(v.weak,2)
 if(i===15&&(u.swings=(u.swings||0)+1)%3===0)hit(m,h*.55)
 if(i===16)m.slow=Math.max(m.slow,1.2)
 if(i===17)m.ice=Math.max(m.ice,m.boss?.1:.25)
 }
}
function linked(b,i){
 return pairs.map((p,k)=>({p,k,a:unitAt(b,p[0]),z:unitAt(b,p[1])})).filter(q=>q.a&&q.z&&q.p.slice(0,2).includes(i)&&dist(q.a,q.z)<=power(b,q.a).range+power(b,q.z).range).sort((x,y)=>Math.min(y.a.gauge,y.z.gauge)-Math.min(x.a.gauge,x.z.gauge))
}
function unleash(b,i,duo=-1,fx){
 let u=unitAt(b,i),q=duo<0?null:linked(b,i).find(x=>x.k===duo)
 if(b.state!=='fight'||!u||u.gauge<100||!b.foes.length||(duo>=0&&(!q||q.a.gauge<100||q.z.gauge<100)))return false
 // Effects live with the description. No shared numeric offsets between solo and duo skills.
 const who=q?[q.a,q.z]:[u],effect=q?q.p[3]:roles[i][6]
 for(let a of who){a.skill=1.1;a.gauge=0}
 const dmg=(q?260:130)*(1+b.l*.009+b.wave*.1)*(1+.2*(u.lv-1))
 const first=effect.front&&b.foes.reduce((a,v)=>a.d>v.d?a:v)
 if(effect.heal)b.hp=Math.min(20,b.hp+effect.heal)
 if(effect.turbo)b.turbo=Math.max(b.turbo,effect.turbo)
 if(effect.focus)b.focus=Math.max(b.focus,effect.focus)
 for(let m of b.foes){
  let mult=effect.mult||1
  if(effect.front)mult=m===first?effect.front:effect.others
  if(effect.thermal)mult=m.ice>0||m.slow>0?effect.thermal:effect.others
  if(effect.antiAir&&flying(m.id))mult=effect.antiAir
  hurt(m,dmg*mult,fx,colors[i],true)
  if(effect.stop)m.ice=Math.max(m.ice,effect.stop*(m.boss?BOSS_STOP:1))
  if(effect.push){
   m.d=Math.max(0,m.d-(m.boss?BOSS_PUSH:PUSH))
   ;[m.x,m.y,m.left]=at(pathFor(b,m),m.d)
  }
  if(effect.weak){m.weak=Math.max(m.weak,effect.weak);m.hidden=false}
  if(effect.burn){m.burn=effect.burn;m.dot=dmg*.39}
 }
 if(fx)fx('ultimate',280,330,colors[i],who.map(x=>x.i),q?q.p[2]:roles[i][5],duo)
 return true
}
function tick(b,dt,fx){
 if(b.state!=='fight')return
 b.clock+=dt;b.live+=dt;b.timer-=dt;b.field-=dt;b.turbo-=dt;b.focus-=dt;b.comboT-=dt
 if(b.timer<=0&&b.queue.length){let m=spawn(b,b.queue.shift());b.timer=Math.max(.52,1.14-b.wave*.04-b.w*.019)+(m.boss?1:0);if(fx)fx('spawn',m.x,m.y,'',m.id,m.tier)}
 if(b.field<=0){
 b.field=8
 for(let m of b.foes){
 if(b.w===2)m.d=Math.max(0,m.d-62)
 if(b.w===6)hurt(m,65,fx,'#ff8f37')
 }
 if(b.w===7&&b.foes.length){let a=b.foes.reduce((v,m)=>m.d>v.d?m:v);a.ice=Math.max(a.ice,2);hurt(a,125,fx,'#b6faff')}
 if(fx&&[2,6,7].includes(b.w))fx('field',280,280,colors[b.w],b.w)
 }
 
 for(let m of b.foes){
 let map=pathFor(b,m);m.age+=dt;for(let k of ['slow','ice','burn','weak','flash','cd','boost'])m[k]-=dt
 if(m.burn>0)m.hp-=dt*m.dot
 if(m.hp<=0)continue
 m.hidden=!m.boss&&m.weak<=0&&m.d<map.len-150&&((m.id===6||m.id===9||m.tier===3)&&m.age%5>3.8||b.w===10&&b.field<1.15)
 if(m.boss){
 let phase=m.id===27?(m.hp<m.max*.28?2:m.hp<m.max*.68?1:0):m.hp<m.max*.5?1:0
 if(phase>m.phase){m.phase=phase;m.speed*=1.21;m.cd=0;if(fx)fx('phase',m.x,m.y,'#f399ee',m.id,phase)}
 }
 hostile(b,m,dt,fx)
 let speed=m.speed*(m.warn>0?.34:1)*(m.slow>0?.52:1)*(m.ice>0?0:1)*(m.boost>0?1.32:1)*(b.w===5||b.w===9&&flying(m.id)?1.14:1)*([4,11].includes(b.w)&&b.field<2?1.3:1)
 m.d+=dt*speed;[m.x,m.y,m.left]=at(map,m.d)
 }
 for(let u of b.hero){
 u.stun=(u.stun||0)-dt;u.cd-=dt;u.cast-=dt;u.skill-=dt;u.move-=dt;u.sick=(u.sick||0)-dt
 u.gauge=Math.min(100,u.gauge+dt*(4.4+b.buff[2]*.4)*(b.w===3?1.35:1))
 if(u.stun>0||u.cd>0||u.move>0)continue
 let s=power(b,u),m=null
 for(let v of b.foes)if(v.hp>0&&v.y>=0&&(!v.hidden||[5,11,14].includes(u.i))&&dist(u,v)<=s.range&&(!m||v.d>m.d))m=v
 if(m)strike(b,u,m,s,fx)
 }
 let alive=[],split=[]
 for(let m of b.foes){
 if(m.hp<=0){
 if(m.id===1&&!m.small)split.push(m)
 b.combo=b.comboT>0?b.combo+1:1;b.best=Math.max(b.best,b.combo);b.comboT=1.9
 let pay=m.boss?85:m.small?2:m.id===13?28:9
 if(b.mode!=='puzzle')b.coins+=pay
 b.score+=Math.round((m.boss?500:30)*(1+.05*Math.min(12,b.combo)));b.kills++
 if(fx)fx('kill',m.x,m.y,m.boss?'#ffca60':'#ffe4a5',b.mode==='puzzle'?0:pay,m.id)
 }else if(m.d>=pathFor(b,m).len){b.hp=Math.max(0,b.hp-(m.boss?8:m.id===4?3:1));b.hits++;if(m.id===5)b.coins=Math.max(0,b.coins-25);if(fx)fx('leak',m.x,m.y,'#ff5566',m.id)}
 else alive.push(m)
 }
 b.foes=alive
 for(let m of split)for(let offset of [8,42])spawn(b,0,Math.max(0,m.d-offset),true,m.lane)
 if(b.hp<=0){b.defeat=true;b.state='over'}
 else if(!b.queue.length&&!b.foes.length){
 b.score+=100+b.hp*4
 if(b.w===8)b.hp=Math.min(20,b.hp+2)
 if(b.wave===b.total){b.win=true;b.state='over'}
 else{b.state='prep';if(b.mode!=='puzzle')b.coins+=42+b.wave*3;for(let u of b.hero){u.cast=0;u.skill=0;u.cd=0;u.move=0;u.gauge=Math.min(100,u.gauge+13)}}
 }
}


function hostile(b,m,dt,fx){
 if(m.ice>0||m.small)return
 if(m.warn>0){
  m.warn-=dt
  if(m.warn>0)return
  if(fx)fx('impact',m.tx,m.ty,'#ff7343',m.radius,m.id)
  for(let u of b.hero)if(Math.hypot(u.x-m.tx,u.y-m.ty)<m.radius){
   if(m.id===7||m.id===6||m.boss&&m.id%4===1)u.sick=2.6
   else u.stun=m.boss?.85+m.phase*.25:.38
  }
  if(m.boss){
   if(m.id%4===0||m.phase===2)for(let j=0;j<=m.phase;j++)spawn(b,0,Math.max(0,m.d-50*j),true,m.lane)
   if(m.id%4===2)m.boost=1.75
   if(m.id%4===3&&m.phase<2)m.hp=Math.min(m.max,m.hp+m.max*.025)
  }
  return
 }
 if(m.cd>0)return
 if(m.id===10||m.id===11){
  m.cd=3.4
  for(let v of b.foes)if(v.hp>0&&dist(m,v)<155){if(m.id===10)v.hp=Math.min(v.max,v.hp+v.max*.09);else v.boost=1.5}
  if(fx)fx('burst',m.x,m.y,m.id===10?'#6affad':'#ffd271',80)
  return
 }
 let u=null,reach=m.boss?800:[6,7,12,15].includes(m.id)?132:74
 for(let h of b.hero){let d=dist(m,h);if(d<reach){reach=d;u=h}}
 if(!u||m.hidden){m.cd=.3;return}
 m.cd=m.boss?5.1-m.phase*.8:5.7
 m.warn=m.wind=m.boss?1.65:.82;m.tx=u.x;m.ty=u.y;m.radius=m.boss?77+21*m.phase:m.id===7?78:38
 if(fx&&m.boss)fx('warn',m.tx,m.ty,'#ff5e51',m.id)
}
