const CACHE='cuentas-v3',FILES=['./','manifest.webmanifest','inter.woff2','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cuentas-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Answer from the phone at once and refresh the copy when there is a connection.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const key=e.request.mode==='navigate'?'./':e.request;
  const net=fetch(e.request).then(async r=>{if(r.ok)await(await caches.open(CACHE)).put(key,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.match(key).then(r=>r||net))});
