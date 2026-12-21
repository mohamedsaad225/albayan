/* AlBayan web shim v138: browser implementations of the Android bridge.
   Honest limits: adhan/iqama/Fajr/reminders run while the page is open
   (browsers cannot ring reliably in background); tasmee uses Web Speech
   (Chrome/Edge); sink photo uses the in-page fingerprint match. */
(function(){
'use strict';
var LS=function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
var LSW=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function norm(w){return (w||'').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g,'')
 .replace(/[إأآٱ]/g,'ا').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ى/g,'ي')
 .replace(/ة/g,'ه').replace(/[^\u0621-\u064A]/g,'')}
function edit(a,b){var la=a.length,lb=b.length,p=[],i,j;for(j=0;j<=lb;j++)p[j]=j;
 for(i=1;i<=la;i++){var c=[i];for(j=1;j<=lb;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[lb]}
function sim(a,b){a=norm(a);b=norm(b);if(!a||!b)return 0;if(a===b)return 1;
 var strip=function(w){return w.length>3&&w.indexOf('ال')===0?w.slice(2):w};
 if(strip(a)===strip(b))return .95;
 return 1-edit(a,b)/Math.max(a.length,b.length)}
var VARIANTS={'الرحمن':['الرحمان'],'مالك':['ملك'],'ملك':['مالك'],'الصراط':['السراط','صراط'],
 'الذين':['اللذين'],'الضالين':['الظالين'],'اياك':['اياكا'],'اهدنا':['اهدينا']};
function wordOk(heard,expected){
 if(sim(heard,expected)>=.72)return true;
 var v=VARIANTS[norm(expected)]||[];
 return v.some(function(x){return sim(heard,x)>=.8});
}
/* ---------- speech recognition ---------- */
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var rec=null,recWant=false,recMode=null,golden=null;
function makeRec(){
 var r=new SR();r.lang='ar-SA';r.continuous=true;r.interimResults=true;r.maxAlternatives=3;
 r.onresult=function(ev){
  var interim='',final='';
  for(var i=ev.resultIndex;i<ev.results.length;i++){
   var t=ev.results[i][0].transcript;
   if(ev.results[i].isFinal)final+=t+' ';else interim+=t+' ';
  }
  if(recMode==='golden'&&golden){
   if(interim)goldenFeed(interim,false);
   if(final)goldenFeed(final,true);
  }else{
   if(interim&&window.onSpeechPartial)window.onSpeechPartial(interim.trim());
   if(final&&window.onSpeechResult)window.onSpeechResult(final.trim());
  }
 };
 r.onerror=function(ev){
  if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){
   recWant=false;
   if(recMode==='golden'&&window.onGoldenError)window.onGoldenError('إذن الميكروفون مرفوض — اسمح به من إعدادات المتصفح');
   else if(window.onSpeechError)window.onSpeechError('mic-denied');
  }
 };
 r.onend=function(){if(recWant){try{r.start()}catch(e){setTimeout(function(){if(recWant)try{r.start()}catch(_){}},400)}}};
 return r;
}
function startRec(mode){
 if(!SR){
  if(mode==='golden'&&window.onGoldenError)window.onGoldenError('التسميع الصوتي في الويب يعمل في متصفح كروم أو إيدج');
  else if(window.onSpeechError)window.onSpeechError('no-sr');
  return false;
 }
 recMode=mode;recWant=true;
 if(!rec)rec=makeRec();
 try{rec.start()}catch(e){}
 if(window.onSpeechReady)window.onSpeechReady();
 return true;
}
function stopRec(){recWant=false;if(rec){try{rec.stop()}catch(e){}}}
/* ---------- golden tasmee (web engine) ---------- */
function goldenEmit(){
 if(!golden)return;
 var ayahs=golden.words.map(function(ws,ai){
  return{words:ws.map(function(w,wi){
   var st=golden.state[ai][wi];
   if(st==='PENDING'&&ai===golden.ai&&wi===golden.wi)st='CURRENT';
   return{s:st};
  })};
 });
 var complete=golden.ai>=golden.words.length;
 if(window.onGoldenProgress)window.onGoldenProgress({ayahs:ayahs,current:Math.min(golden.ai,golden.words.length-1),complete:complete});
}
function goldenAdvance(state){
 golden.state[golden.ai][golden.wi]=state;golden.wi++;
 if(golden.wi>=golden.words[golden.ai].length){golden.ai++;golden.wi=0}
 goldenEmit();
 if(golden.ai>=golden.words.length)stopRec();
}
function goldenFeed(text,isFinal){
 if(!golden||golden.ai>=golden.words.length)return;
 var heard=text.split(/\s+/).filter(function(w){return norm(w).length>0});
 /* interim: only advance on confident matches, never mark wrong */
 var consumed=golden.consumed||0;
 if(!isFinal){
  for(var i=consumed;i<heard.length;i++){
   if(golden.ai>=golden.words.length)break;
   var exp=golden.words[golden.ai][golden.wi];
   if(wordOk(heard[i],exp)){goldenAdvance('CORRECT');golden.consumed=i+1}
   else break;
  }
  return;
 }
 golden.consumed=0;
 for(var j=0;j<heard.length;j++){
  if(golden.ai>=golden.words.length)break;
  var e2=golden.words[golden.ai][golden.wi];
  if(wordOk(heard[j],e2))goldenAdvance('CORRECT');
  else if(golden.wi+1<golden.words[golden.ai].length&&wordOk(heard[j],golden.words[golden.ai][golden.wi+1])){
   goldenAdvance('WRONG');goldenAdvance('CORRECT');
  }else if(sim(heard[j],e2)>=.45)goldenAdvance('HARAKAT');
  else goldenAdvance('WRONG');
 }
}
/* ---------- audio: adhan / iqama / fajr ---------- */
var prefs=LS('bayanWebPrefs',{voice:'default',volume:100,short:false,iqama:false,iqamaMin:10,fajrSound:'default'});
var adhanCfg=LS('bayanWebAdhan',{auto:false,lat:21.42,lon:39.82});
var fajrCfg=LS('bayanWebFajr',{auto:false,offset:0,lat:21.42,lon:39.82});
var VOICE_URLS={
 'ali-mulla':'https://archive.org/download/Muadhins1/024.aliAhmedMullah.mp3',
 'esam-bukhari':'https://archive.org/download/Muadhins1/008.esamHassanBukhari.mp3',
 'ahmed-khoja':'https://archive.org/download/Muadhins1/021.ahmedYunusKhoja.mp3',
 'naif-faydah':'https://archive.org/download/Muadhins1/018.naifSalehFaydah.mp3',
 'majid-abbas':'https://archive.org/download/Muadhins1/026.majidIbrahimAbbas.mp3',
 'alafasy':'https://cdn.aladhan.com/audio/adhans/a9.mp3',
 'al-nafees':'https://cdn.aladhan.com/audio/adhans/a1.mp3',
 'ozcan':'https://cdn.aladhan.com/audio/adhans/a2.mp3',
 'zahrani':'https://cdn.aladhan.com/audio/adhans/a11-mansour-al-zahrani.mp3',
 'minshawi':'https://archive.org/download/90---azan---90---azan--many----sound----mp3---alazan_662/048-.mp3',
 'abdul-basit':'https://archive.org/download/90---azan---90---azan--many----sound----mp3---alazan_662/041--.mp3',
 'iqama98':'https://www.salaattime.com/downloads/wave/iqama/Iqama1.wav',
 'fajr-makkah99':'https://www.salaattime.com/downloads/wave/athans/FajrMakkah.wav',
 'fajr-madina99':'https://www.salaattime.com/downloads/wave/athans/FajrMadina.wav',
 'fajr-afeefi99':'https://archive.org/download/September112013MadeenahFajr/SheikhAfeefi_FajrAdhan_9-11-13.mp3',
 'fajr-thubayty99':'https://archive.org/download/September112013MadeenahFajr/SheikhThubayty_Fajr_9-11-13_32kbps.mp3'
};
var voiceCache={}; /* id -> objectURL */
function cacheVoice(id,url){
 return fetch(url).then(function(r){if(!r.ok)throw new Error(r.status);return r.blob()})
 .then(function(b){
  voiceCache[id]=URL.createObjectURL(b);
  var ready=LS('bayanWebVoices',{});ready[id]=1;LSW('bayanWebVoices',ready);
  if(window.caches){caches.open('albayan-voices-v138').then(function(c){c.put('voice:'+id,new Response(b))}).catch(function(){})}
  return true;
 });
}
function voiceSrc(id){
 if(!id||id==='default')return 'adhan.mp3';
 if(voiceCache[id])return voiceCache[id];
 return VOICE_URLS[id]||'adhan.mp3';
}
var adhanAu=null,shortTimer=null,iqamaTimer=null;
function playAdhanWeb(){
 stopAdhanWeb();
 adhanAu=new Audio(voiceSrc(prefs.voice));
 adhanAu.volume=Math.max(0,Math.min(1,(prefs.volume||100)/100));
 adhanAu.play().catch(function(){});
 if(prefs.short)shortTimer=setTimeout(stopAdhanWeb,45000);
 if(prefs.iqama){
  clearTimeout(iqamaTimer);
  iqamaTimer=setTimeout(function(){
   var iq=new Audio(voiceSrc('iqama98'));
   iq.volume=adhanAu?adhanAu.volume:1;iq.play().catch(function(){});
   notify('حان وقت الإقامة','');
  },(prefs.iqamaMin||10)*60000);
 }
}
function stopAdhanWeb(){
 if(adhanAu){adhanAu.pause();adhanAu=null}
 clearTimeout(shortTimer);
}
function notify(title,body){
 logNotif(title,body);
 if(window.Notification&&Notification.permission==='granted'){
  try{new Notification(title,{body:body||'',icon:'icon.png'})}catch(e){}
 }
}
function logNotif(title,body){
 var log=LS('bayanWebNotifLog',[]);
 log.unshift({id:Date.now(),title:title,body:body||'',time:Date.now(),read:false});
 LSW('bayanWebNotifLog',log.slice(0,200));
}
/* scheduler while page open */
var fired={};
setInterval(function(){
 try{
  if(typeof prayerTimes!=='function'||typeof S==='undefined')return;
  var now=new Date(),hm=('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2);
  var day=now.toDateString();
  if(adhanCfg.auto){
   var hit=prayerTimes(S.lat,S.lon,now).filter(function(p){return p[0]!=='الشروق'})
    .find(function(p){return typeof fmt==='function'&&fmt(p[1])===hm});
   var key=day+hm;
   if(hit&&!fired[key]){fired[key]=1;notify('حان وقت '+hit[0],'');playAdhanWeb();
    if(typeof toast==='function')toast('🕌 حان وقت '+hit[0]);}
  }
  if(fajrCfg.auto){
   var f=prayerTimes(S.lat,S.lon,now)[0][1];
   var mins=Math.floor(f*60)+(fajrCfg.offset||0);
   var cur=now.getHours()*60+now.getMinutes();
   var fk=day+'fajr';
   if(cur===mins&&!fired[fk]){fired[fk]=1;
    if(typeof ring==='function')ring();
    notify('منبه الفجر','حان وقت صلاة الفجر');}
  }
 }catch(e){}
},15000);
/* reminders/habits while open */
var reminderPayload=null,habitPayload=null;
setInterval(function(){
 try{
  var now=new Date(),hm=('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2);
  if(reminderPayload){
   var items=typeof reminderPayload==='string'?JSON.parse(reminderPayload):reminderPayload;
   (items.items||items||[]).forEach(function(it){
    var t=it.time||it.at;var key=now.toDateString()+(it.title||it.name)+t;
    if(t===hm&&!fired[key]){fired[key]=1;notify(it.title||it.name||'تذكير',it.body||'')}
   });
  }
 }catch(e){}
},20000);
/* wake lock */
var wakeLock=null;
function setAwake(on){
 if(on&&navigator.wakeLock){navigator.wakeLock.request('screen').then(function(w){wakeLock=w}).catch(function(){})}
 else if(wakeLock){wakeLock.release().catch(function(){});wakeLock=null}
}
document.addEventListener('visibilitychange',function(){
 if(document.visibilityState==='visible'&&wakeLock===null&&document.body.classList.contains('reading'))setAwake(true);
});
/* audio downloads registry (blobs in Cache API, list in localStorage) */
function dlRegistry(){return LS('bayanWebAudioDl',{})}
function pad3(n){return ('00'+n).slice(-3)}
/* ---------- the bridge ---------- */
window.Android={
 /* tasmee */
 startGoldenTasmee:function(s,from,to,json){
  var words;try{words=JSON.parse(json)}catch(e){words=[]}
  golden={words:words,ai:0,wi:0,consumed:0,
   state:words.map(function(ws){return ws.map(function(){return 'PENDING'})})};
  if(startRec('golden')){
   if(window.onGoldenListening)window.onGoldenListening();
   goldenEmit();
  }
 },
 stopGoldenTasmee:function(){stopRec()},
 startListening:function(){startRec('speech')},
 startListeningBias:function(){startRec('speech')},
 stopListening:function(){stopRec()},
 preloadAsr:function(){},selfTestAsr:function(){},
 /* adhan */
 setAdhan:function(auto,lat,lon){
  adhanCfg={auto:!!auto,lat:lat,lon:lon};LSW('bayanWebAdhan',adhanCfg);
  if(auto&&window.Notification&&Notification.permission==='default')Notification.requestPermission();
  try{
   if(typeof prayerTimes==='function'&&typeof fmt==='function'){
    var now=new Date(),nh=now.getHours()+now.getMinutes()/60;
    var pt=prayerTimes(lat,lon,now).filter(function(p){return p[0]!=='الشروق'});
    var nx=pt.find(function(p){return p[1]>nh});
    if(nx)return nx[0]+' '+fmt(nx[1]);
    var tom=new Date(now.getTime()+864e5);
    return 'الفجر '+fmt(prayerTimes(lat,lon,tom)[0][1])+' (غدًا)';
   }
  }catch(e){}
  return '';
 },
 setAdhanPrefs:function(voice,volume,short,iqama){
  prefs.voice=voice;prefs.volume=volume;prefs.short=!!short;prefs.iqama=!!iqama;
  LSW('bayanWebPrefs',prefs);
 },
 setIqamaMinutes:function(m){prefs.iqamaMin=m;LSW('bayanWebPrefs',prefs)},
 testAdhan:function(){playAdhanWeb()},
 stopAdhanNative:function(){stopAdhanWeb();clearTimeout(iqamaTimer)},
 downloadAdhanVoice:function(id,url){
  cacheVoice(id,url||VOICE_URLS[id]).then(function(){
   if(window.__adhanDl)window.__adhanDl(id,'ready');
  }).catch(function(){if(window.__adhanDl)window.__adhanDl(id,'error')});
 },
 adhanVoiceState:function(id){
  if(id==='default')return 'ready';
  return LS('bayanWebVoices',{})[id]?'ready':'none';
 },
 /* fajr */
 setFajrAlarm:function(auto,offset,lat,lon){
  fajrCfg={auto:!!auto,offset:offset||0,lat:lat,lon:lon};LSW('bayanWebFajr',fajrCfg);
  try{
   if(typeof prayerTimes==='function'&&typeof fmt==='function'){
    var f=prayerTimes(lat,lon,new Date())[0][1]+(offset||0)/60;
    return fmt(f);
   }
  }catch(e){}
  return '';
 },
 setFajrSound:function(id){prefs.fajrSound=id;LSW('bayanWebPrefs',prefs)},
 testFajrAlarm:function(){if(typeof ring==='function')ring()},
 stopFajrAlarm:function(){if(typeof stopRing==='function')stopRing()},
 classifySink:function(){return JSON.stringify({label:'unknown',score:0})},
 /* notifications / habits / reminders */
 syncReminders:function(payload){reminderPayload=payload},
 syncHabits:function(on,json){habitPayload=json},
 testHabitReminder:function(){notify('تذكير','هذا تذكير تجريبي من البيان')},
 setPrayerCheck:function(){},
 getNotificationLog:function(){return JSON.stringify(LS('bayanWebNotifLog',[]))},
 deleteNotificationLogEntry:function(id){
  LSW('bayanWebNotifLog',LS('bayanWebNotifLog',[]).filter(function(x){return String(x.id)!==String(id)}));
 },
 clearNotificationLog:function(){LSW('bayanWebNotifLog',[])},
 getPrayed:function(date){return LS('bayanWebPrayed',{})[date]||''},
 setPrayed:function(date,csv){var o=LS('bayanWebPrayed',{});o[date]=csv;LSW('bayanWebPrayed',o)},
 /* compass: web DeviceOrientation handled in page; native is a no-op here */
 startCompass:function(){},stopCompass:function(){},
 /* share */
 share:function(text){
  if(navigator.share)navigator.share({text:text}).catch(function(){});
  else if(navigator.clipboard)navigator.clipboard.writeText(text);
 },
 shareImage:function(b64,title){
  try{
   var bin=atob(b64),arr=new Uint8Array(bin.length);
   for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
   var file=new File([arr],'albayan.png',{type:'image/png'});
   if(navigator.canShare&&navigator.canShare({files:[file]}))
    navigator.share({files:[file],title:title}).catch(function(){});
   else{
    var a=document.createElement('a');a.href=URL.createObjectURL(file);
    a.download='albayan.png';a.click();
   }
  }catch(e){}
 },
 /* backup */
 exportBackup:function(json){
  var a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
  a.download='albayan-backup.json';a.click();
  if(window.onBackupExported)window.onBackupExported(true);
 },
 importBackup:function(){
  var inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';
  inp.onchange=function(){
   var f=inp.files[0];if(!f)return;
   f.text().then(function(t){if(window.onImportBackup)window.onImportBackup(t)});
  };
  inp.click();
 },
 /* audio downloads */
 downloadAudioSurah:function(folder,surah,count,key){
  var reg=dlRegistry();var done=0,size=0;var urls=[];
  var chain=Promise.resolve();
  for(var i=1;i<=count;i++)(function(ayah){
   chain=chain.then(function(){
    var url='https://everyayah.com/data/'+folder+'/'+pad3(surah)+pad3(ayah)+'.mp3';
    return fetch(url).then(function(r){if(!r.ok)throw new Error(r.status);return r.blob()})
    .then(function(b){
     size+=b.size;done++;urls.push(URL.createObjectURL(b));
     if(window.caches)caches.open('albayan-audio-v138').then(function(c){c.put(key+':'+ayah,new Response(b))}).catch(function(){});
     if(window.onAudioDownloadProgress)window.onAudioDownloadProgress(done,count,size);
    });
   });
  })(i);
  chain.then(function(){
   reg[key]={key:key,size:size,count:count};LSW('bayanWebAudioDl',reg);
   window.__bayanDlUrls=window.__bayanDlUrls||{};window.__bayanDlUrls[key]=urls;
   if(window.onAudioDownloaded)window.onAudioDownloaded(key,size,null);
  }).catch(function(e){
   if(window.onAudioDownloaded)window.onAudioDownloaded(key,0,String(e&&e.message||e));
  });
 },
 listDownloadedAudio:function(){
  var reg=dlRegistry();
  return JSON.stringify(Object.keys(reg).map(function(k){return reg[k]}));
 },
 downloadedAudioFiles:function(key){
  var urls=(window.__bayanDlUrls||{})[key];
  return JSON.stringify(urls||[]);
 },
 deleteDownloadedAudio:function(key){
  var reg=dlRegistry();delete reg[key];LSW('bayanWebAudioDl',reg);
 },
 /* misc */
 setKeepScreenAwake:function(on){setAwake(!!on)},
 setSecure:function(){},setWidget:function(){},
 syncTasbeeh:function(){},pullTasbeehPending:function(){return '{}'},
 batterySettings:function(){
  if(typeof toast==='function')toast('في نسخة الويب يعمل الأذان والمنبه ما دامت الصفحة مفتوحة — للعمل في الخلفية استخدم تطبيق أندرويد');
 }
};
window.__bayanWeb=true;
/* v138 additions: honest web limits */
if(window.Android){
 Android.setTasmeeRecording=Android.setTasmeeRecording||function(){};
 Android.shareTasmeeRecording=Android.shareTasmeeRecording||function(){};
 Android.deleteTasmeeRecording=Android.deleteTasmeeRecording||function(){};
 Android.pickFajrTone=Android.pickFajrTone||function(){};
}
})();
