const CACHE='cuentas-v4',OCR='ocr-7',FILES=['./','manifest.webmanifest','inter.woff2','icon-180.png','icon-192.png','icon-512.png'];
const READER=['ocr/tesseract.min.js','ocr/worker.min.js','ocr/tesseract-core-simd-lstm.wasm.js','ocr/por.traineddata.gz'];
// The photo reader is big and never changes, so it is kept apart and downloaded once.
async function install(){
  const o=await caches.open(OCR);for(const f of READER)if(!await o.match(f))await o.add(f);
  await(await caches.open(CACHE)).addAll(FILES.map(f=>new Request(f,{cache:'reload'})));await self.skipWaiting()}
self.addEventListener('install',e=>e.waitUntil(install()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^(cuentas|ocr)-/.test(x)&&x!==CACHE&&x!==OCR).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Answer from the phone at once and refresh the copy when there is a connection.
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/ocr/')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return}
  const key=e.request.mode==='navigate'?'./':e.request;
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await caches.open(CACHE)).put(key,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.match(key).then(r=>r||net))});
