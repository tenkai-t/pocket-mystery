const version='pd-kingdom-v1',base=self.registration.scope
const files=['index.html','app.js','world.js','paint.js','battle.js','manifest.webmanifest','style.css','art/icon192.png','art/icon512.png','art/foes.webp',...Array.from({length:4},(_,i)=>'art/c'+i+'.webp'),...Array.from({length:12},(_,i)=>'art/m'+i+'.webp')]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version)
 await c.addAll(files.map(k=>new Request(base+k,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(let k of await caches.keys())if(/^pd-kingdom-v\d+$/.test(k)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url);u.search='';u.hash=''
 if(!u.href.startsWith(base)||e.request.method!=='GET')return
 let k=u.href.slice(base.length)||'index.html'
 if(files.includes(k))e.respondWith(caches.open(version).then(c=>c.match(base+k)).then(r=>r||fetch(e.request)))
})
