const cacheName='garage-afce6a3950b688',shell=["./","app.js","engine.js","hangar.js","icon180.png","icon192.png","icon512.png","index.html","library.js","manifest.webmanifest","nunito.woff2","stills.js","style.css","models/catalog.json"];
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell)).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('garage-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
   const cache=await caches.open(cacheName),hit=await cache.match(req);
   if(hit&&url.pathname.endsWith('.glb'))return hit;
   try{const r=await fetch(req);if(r.ok)await cache.put(req,r.clone());return r}
   catch{if(hit)return hit;throw Error('Offline')}
 })())
}
