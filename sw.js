const CACHE='albayan-web-v138';
const ASSETS=['./','index.html','web-shim.js','data.js','asma-detail.js','hadith500.js','duas82.js','reciters82.js','reflow88.js','mushaf-layout.js','mushaf-text.js','adhan.mp3','quran.ttf','mushaf.ttf','icon.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('albayan-web-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  if(u.pathname.includes('/data/'))return; /* content updates always fresh */
  e.respondWith(fetch(e.request).then(r=>{
    const copy=r.clone();
    caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
