const version='pd-kingdom-v5',base=self.registration.scope
const files=['index.html','app.js','world.js','paint.js','battle.js','manifest.webmanifest','style.css','art/icon192.png','art/icon512.png','art/foes.webp','effects.js','highground.js','course.js','art/forts.webp','../actors.js','../cast-data.js','../walk-data.js','../cast.png',...Array.from({length:12},(_,i)=>'art/t'+i+'.webp'),...Array.from({length:12},(_,i)=>'art/m'+i+'.webp')]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version)
 await c.addAll(files.map(k=>new Request(new URL(k,base),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(let k of await caches.keys())if(/^pd-kingdom-v\d+$/.test(k)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url);u.search='';u.hash=''
 if(e.request.method!=='GET')return
 let k=u.href===base?'index.html':files.find(f=>new URL(f,base).href===u.href)
 if(files.includes(k))e.respondWith(caches.open(version).then(c=>c.match(new URL(k,base).href)).then(r=>r||fetch(e.request)))
})
