/* البيان — نسخة الويب: ارفع رقم الإصدار مع كل تحديث حتى لا يبقى كاش قديم */
const C='albayan-web-v2';
const ASSETS=['./','index.html','data.js','quran.ttf','adhan.mp3','icon.png','manifest.webmanifest','tasmee-licenses.txt'];
self.addEventListener('install',e=>e.waitUntil(
  caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()).catch(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==C).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  let url;try{url=new URL(req.url)}catch(_){return}
  if(url.origin!==self.location.origin)return; /* الصوتيات الخارجية من الشبكة مباشرة */
  if(req.headers.get('range'))return; /* طلبات المدى للصوت لا تُخزَّن جزئيًا */
  e.respondWith(fetch(req).then(r=>{
    if(r&&r.ok){const x=r.clone();caches.open(C).then(c=>c.put(req,x)).catch(()=>{})}
    return r;
  }).catch(()=>caches.match(req).then(m=>m||caches.match('index.html'))));
});
