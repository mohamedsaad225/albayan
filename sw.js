/* البيان — نسخة الويب v160 */
const C='albayan-web-v160';
const ASSETS=["./", "adhan.mp3", "asma-detail.js", "data.js", "duas82.js", "hadith-full.js", "hadith500.js", "icon.png", "index.html", "manifest.webmanifest", "mushaf-egypt-license.txt", "mushaf-egypt.ttf", "mushaf-font-license.txt", "mushaf-layout.js", "mushaf-makkah-license.txt", "mushaf-makkah.ttf", "mushaf-text.js", "mushaf.ttf", "patch140.js", "patch142.js", "patch144.js", "patch145.js", "patch146.js", "patch147.js", "patch148.js", "patch149.js", "patch150.js", "patch151.js", "patch152.js", "patch153.js", "patch154.js", "patch155.js", "patch156.js", "patch157.js", "patch158.js", "patch159.js", "patch160.js", "phonemes.js", "quran.ttf", "reciters82.js", "reflow88.js", "tasmee-licenses.txt", "tasmee/tokens.txt", "tasmee/word_spans.json"];
self.addEventListener('install',e=>e.waitUntil(
  caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()).catch(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==C).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  let url;try{url=new URL(req.url)}catch(_){return}
  if(url.origin!==self.location.origin)return;
  if(req.headers.get('range'))return;
  e.respondWith(fetch(req).then(r=>{
    if(r&&r.ok){const x=r.clone();caches.open(C).then(c=>c.put(req,x)).catch(()=>{})}
    return r;
  }).catch(()=>caches.match(req).then(m=>m||caches.match('index.html'))));
});
