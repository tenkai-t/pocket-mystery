const PM_VER='pm-v120';
const assets=['./index.html','./pocket.js','./actors.js','./cast-data.js','./walk-data.js','./icon-192.png','./icon-180.png','./icon-512.png','./manifest.json'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(PM_VER);
 await c.addAll(assets.map(a=>new Request(new URL(a,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>/^pm-v\d+$/.test(k)&&k!==PM_VER).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url),scope=self.registration.scope;
 if(req.method!=='GET'||!url.href.startsWith(scope))return;
 const file=url.pathname.slice(new URL(scope).pathname.length)||'index.html';
 if(!assets.includes('./'+file))return;
 e.respondWith((async()=>{
  const c=await caches.open(PM_VER),key=scope+file;
  try{let res=await fetch(req,{cache:'no-cache'});if(res.ok){await c.put(key,res.clone());return res}
   return await c.match(key)||res}
  catch{ return await c.match(key)||Response.error() }
 })());
});
