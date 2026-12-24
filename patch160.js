/* AlBayan v160 (2026-12-24): extreme-test blockers fixed.
   1) Tasmee3: JS mints a real session token before every mic
      start, native echoes it in progress/listening/ended/error,
      and tokenless or stale same-surah events are rejected.
   2) Tomorrow-Fajr countdown uses the native PrayerCalc minute
      (same source as adhan/widget), JS only when no bridge.
   3) Iqama wording is truthful: it works even if adhan is off.
   4) Recitation UI: native toggle semantics (manual hold only),
      preparing/error/pause-reason states shown honestly, exact
      downloaded filename-set check, and resume from the native
      saved position (offset + completed) after process death. */
(function(){
'use strict';
window.__bayanVersion=160;
function el(id){return document.getElementById(id)}
function esc160(s){return String(s==null?'':s).replace(/[&<>"']/g,
 function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',
  "'":'&#39;'}[c]})}
function pad3(n){n=+n||0;return (n<10?'00':n<100?'0':'')+n}

/* version labels: v160 wins, same-value writes dropped */
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v160');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels160(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v160')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v160');
  }
 }catch(e){}
}

/* tasbih list at narrow widths: never spill sideways */
var css=document.createElement('style');css.id='v160css';
css.textContent=[
"#dhikrList{overflow-x:hidden!important;box-sizing:border-box;max-width:100%}",
"#dhikrCards{max-width:100%;box-sizing:border-box}",
"#dhikrCards .dhikrcard{min-width:0;box-sizing:border-box;overflow-wrap:anywhere}",
"@media (max-width:360px){#dhikrCards{grid-template-columns:1fr 1fr;gap:8px}",
"#dhikrCards .dhikrcard{padding:12px 9px}#dhikrCards .dhikrcard h3{font-size:17px}}"
].join('\n');
(document.body||document.head).appendChild(css);

/* ==================================================================
   1) TASMEE3 REAL SESSION TOKEN
   ================================================================== */
var tasmeeCounter160=0,lastToken160=0,rejected160=0;
function currentTS160(){
 try{return (typeof TS!=='undefined'&&TS)?TS:null}catch(e){return null}
}
function mintToken160(){
 var ts=currentTS160();if(!ts)return 0;
 tasmeeCounter160++;
 var token=Math.max(Date.now()*1000+tasmeeCounter160,lastToken160+1);
 lastToken160=token;
 ts.nativeToken160=token;
 ts.session157=token; /* patch157 accept compares against this */
 ts._dead157=false;ts._ev157=null;ts._expSet160=null;
 return token;
}
function invalidateToken160(ts){
 ts=ts||currentTS160();if(!ts)return;
 ts.nativeToken160=0;ts._dead157=true;
}
function tokenOk160(token){
 var ts=currentTS160();
 return !!(ts&&!ts._dead157&&ts.nativeToken160&&
  token!=null&&+token===+ts.nativeToken160);
}
if(typeof window.startGoldenSession==='function'){
 var prevStartGolden160=window.startGoldenSession;
 window.startGoldenSession=function(){
  var ts=currentTS160();
  var token=mintToken160(); /* before native start reads it */
  var r=prevStartGolden160.apply(this,arguments);
  /* patch157 minted its own small session inside; re-align it
     with the native token so its accept check stays true. */
  if(ts&&token){ts.nativeToken160=token;ts.session157=token;
   ts._dead157=false;}
  return r;
 };
}
if(typeof window.onGoldenProgress==='function'){
 var prevProgress160=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  var token=data?(data.session!=null?data.session
   :(data.session157!=null?data.session157
   :(data.sessionId!=null?data.sessionId
   :(data.token!=null?data.token:null)))):null;
  if(!tokenOk160(token)){rejected160++;return}
  return prevProgress160.apply(this,arguments);
 };
}
['onGoldenListening','onEngineEnded','onGoldenError'].forEach(function(fn){
 if(typeof window[fn]!=='function')return;
 var prev=window[fn];
 window[fn]=function(){
  if(!tokenOk160(arguments[1])){rejected160++;return}
  return prev.apply(this,arguments);
 };
});
if(typeof window.toggleGoldenMic==='function'){
 var prevToggleMic160=window.toggleGoldenMic;
 window.toggleGoldenMic=function(){
  var ts=currentTS160(),wasOn=!!(ts&&ts.goldenOn);
  var r=prevToggleMic160.apply(this,arguments);
  if(wasOn)invalidateToken160(ts); /* stale drain rejected */
  return r;
 };
}
if(typeof window.endGoldenSession==='function'){
 var prevEndGolden160=window.endGoldenSession;
 window.endGoldenSession=function(){
  var ts=currentTS160(),token=ts&&ts.nativeToken160;
  var r=prevEndGolden160.apply(this,arguments);
  if(ts&&ts.done&&!ts.ending)invalidateToken160(ts);
  else if(ts&&token)setTimeout(function(){
   if(currentTS160()===ts&&ts.nativeToken160===token&&!ts.goldenOn)
    invalidateToken160(ts);
  },6500);
  return r;
 };
}
if(typeof window.tasmeeBackHome==='function'){
 var prevBackHome160=window.tasmeeBackHome;
 window.tasmeeBackHome=function(){
  var ts=currentTS160();
  var r=prevBackHome160.apply(this,arguments);
  invalidateToken160(ts);
  return r;
 };
}

/* ==================================================================
   2) TOMORROW FAJR FROM NATIVE
   ================================================================== */
var nativePrayerCache160={key:'',at:0,value:null};
function nativePrayer160(lat,lon){
 var fn=null,owner=null;
 if(window.Android&&typeof Android.getPrayerTimesJson==='function'){
  fn=Android.getPrayerTimesJson;owner=window.Android;
 }else if(window.Bridge&&typeof Bridge.getPrayerTimesJson==='function'){
  fn=Bridge.getPrayerTimesJson;owner=window.Bridge;
 }
 if(!fn)return null;
 var now=new Date();
 var key=now.getFullYear()+'-'+now.getMonth()+'-'+now.getDate()+
  '|'+(+lat).toFixed(3)+'|'+(+lon).toFixed(3);
 if(nativePrayerCache160.key===key&&
    Date.now()-nativePrayerCache160.at<60000)
  return nativePrayerCache160.value;
 try{
  var raw=fn.call(owner,lat,lon);
  var obj=(typeof raw==='string')?JSON.parse(raw):raw;
  if(!obj||obj.tomorrowFajr==null||obj.isha==null)return null;
  nativePrayerCache160={key:key,at:Date.now(),value:obj};
  return obj;
 }catch(e){return null}
}
function fmtMin160(min){
 min=((Math.round(min)%1440)+1440)%1440;
 var h=Math.floor(min/60),m=min%60;
 return (h<10?'0':'')+h+':'+(m<10?'0':'')+m;
}
if(typeof window.drawPrayers==='function'){
 var prevDrawPrayers160=window.drawPrayers;
 window.drawPrayers=function(){
  var r=prevDrawPrayers160.apply(this,arguments);
  try{
   var lat=(typeof S!=='undefined'&&S.lat)||16.89;
   var lon=(typeof S!=='undefined'&&S.lon)||42.55;
   var nat=nativePrayer160(lat,lon);
   if(!nat)return r; /* no bridge: JS fallback already drawn */
   var now=new Date();
   var nowMin=now.getHours()*60+now.getMinutes()+now.getSeconds()/60;
   if(nowMin<+nat.isha)return r; /* today still has a prayer */
   var tf=+nat.tomorrowFajr;
   var en=(typeof S!=='undefined'&&S.lang82==='en');
   var nextTxt=(en?'Next prayer: Fajr — ':'الصلاة القادمة: الفجر — ')+
    fmtMin160(tf)+(en?' (tomorrow)':' (غدًا)');
   ['nextPrayer','nextPrayer2'].forEach(function(id){
    var e=el(id);if(e&&e.textContent!==nextTxt)e.textContent=nextTxt;
   });
   var rs=Math.max(0,Math.floor((1440-nowMin+tf)*60));
   var cd=String(Math.floor(rs/3600)).padStart(2,'0')+':'+
    String(Math.floor(rs%3600/60)).padStart(2,'0')+':'+
    String(rs%60).padStart(2,'0');
   var cdTxt=(en?'Remaining ':'المتبقي ')+cd;
   ['pCount','pCount2'].forEach(function(id){
    var e=el(id);if(e&&e.textContent!==cdTxt)e.textContent=cdTxt;
   });
  }catch(e){}
  return r;
 };
}

/* ==================================================================
   3) IQAMA TRUTHFUL WORDING
   ================================================================== */
function fixIqama160(){
 var ip=el('iqamaDesc100');if(!ip)return;
 var mins=10,on=false,adhanOn=false;
 try{
  if(typeof S!=='undefined'&&S.adhan97){
   mins=S.adhan97.iqamaMin||10;on=!!S.adhan97.iqama;
  }
  adhanOn=!!(typeof S!=='undefined'&&S.adhanAuto);
 }catch(e){}
 var txt;
 if(on&&!adhanOn)
  txt='الإقامة مفعّلة وتعمل حتى لو الأذان التلقائي متوقف: تُسمَع بعد وقت كل صلاة بـ'+mins+' دقيقة وبنفس مستوى الصوت، حتى لو التطبيق مقفول. صوت الإقامة يُنزَّل داخل التطبيق مرة واحدة فيعمل دون إنترنت.';
 else if(on)
  txt='الإقامة مفعّلة: تُسمَع بعد الأذان بـ'+mins+' دقيقة وبنفس مستوى الصوت، حتى لو التطبيق مقفول، وتعمل أيضًا لو أوقفت الأذان التلقائي. صوت الإقامة يُنزَّل داخل التطبيق مرة واحدة فيعمل دون إنترنت.';
 else
  txt='عند التفعيل تُسمَع الإقامة بعد وقت كل صلاة بـ'+mins+' دقيقة وبنفس مستوى الصوت، حتى لو التطبيق مقفول، وتعمل حتى لو الأذان التلقائي متوقف. اختر الوقت بنفسك على حسب مسجدك. صوت الإقامة يُنزَّل داخل التطبيق مرة واحدة فيعمل دون إنترنت.';
 if(ip.textContent!==txt)ip.textContent=txt;
}

/* ==================================================================
   4) RECITATION UI: toggle semantics, states, exact files, resume
   ================================================================== */
function nativeAudio160(){
 return !!(window.Android&&Android.playAudioNative&&
  Android.audioPlaybackState);
}
function audioState160(){
 if(!nativeAudio160())return {active:false};
 try{return JSON.parse(Android.audioPlaybackState()||'{}')}
 catch(e){return {active:false}}
}
function savedPosition160(){
 if(!(window.Android&&Android.audioSavedPosition))return null;
 try{
  var p=JSON.parse(Android.audioSavedPosition()||'{}');
  if(!p||!p.recId||!p.surah||!p.ayah)return null;
  return p;
 }catch(e){return null}
}
var lastMergedTs160=0;
function mergeSaved160(){
 var p=savedPosition160();if(!p)return null;
 try{
  if(typeof S==='undefined')return p;
  var cur=S.audio82||null;
  if(p.ts&&p.ts>lastMergedTs160&&(!cur||!cur.ts||p.ts>=cur.ts)){
   lastMergedTs160=p.ts;
   S.audio82={recId:p.recId,surah:+p.surah,ayah:+p.ayah,
    downloaded:!!p.downloaded,offsetMs:+p.offsetMs||0,
    completed:!!p.completed,count:+p.count||0,ts:p.ts};
   if(typeof save==='function')save();
  }
 }catch(e){}
 return p;
}
function recById160(id){
 var list=window.RECITERS82||[];
 for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];
 return null;
}
function selectedRec160(){
 var s=el('audioReciter'),list=window.RECITERS82||[];
 for(var i=0;i<list.length;i++)
  if(list[i].id===(s?s.value:''))return list[i];
 return list[0]||{id:'',name:'',folder:''};
}
function selectedSurah160(){
 var s=el('audioSurah');
 return Math.max(1,Math.min(114,+((s&&s.value)||1)));
}
function exactDownload160(recId,surah,count){
 var files=[];
 try{files=JSON.parse(
  Android.downloadedAudioFiles(recId+'-'+surah)||'[]')}catch(e){}
 var have={};
 files.forEach(function(f){
  var name=String(f).split('/').pop().split('?')[0];
  have[name]=1;
 });
 var missing=[];
 for(var i=1;i<=count;i++){
  var want=pad3(surah)+pad3(i)+'.mp3';
  if(!have[want])missing.push(i);
 }
 return {ok:missing.length===0,missing:missing,found:count-missing.length};
}
function setAudioText160(t){
 ['audioState','favAudioState154'].forEach(function(id){
  var e=el(id);if(e&&e.textContent!==t)e.textContent=t;
 });
 var stop=el('favAudioStop154');
 if(stop)stop.style.display=
  /^(تشغيل المحمّلة|استماع عبر الإنترنت|متوقف مؤقتًا|جارٍ تحضير|تعذّر تشغيل)/.test(t)?'':'none';
}
function reasons160(st){
 return Array.isArray(st.reasons)?st.reasons:[];
}
function holdText160(st){
 var r=reasons160(st);
 if(r.indexOf('ADHAN')>=0)return 'متوقف مؤقتًا أثناء الأذان';
 if(r.indexOf('FAJR')>=0)return 'متوقف مؤقتًا أثناء منبه الفجر';
 if(r.indexOf('FOCUS')>=0)return 'متوقف مؤقتًا — مكالمة أو صوت آخر';
 if(r.indexOf('MANUAL')>=0)return 'متوقف مؤقتًا';
 return 'متوقف مؤقتًا';
}
var lastSavedSig160='';
function refreshAudio160(){
 if(!nativeAudio160())return {active:false};
 var st=audioState160();
 var r=reasons160(st);
 var manual=r.indexOf('MANUAL')>=0||(st.paused&&r.length===0);
 var error=!!st.error||r.indexOf('ERROR')>=0;
 /* big buttons: ❚❚ while sounding or held by adhan/fajr/call
    (tap adds Mohamed's hold), ▶ when his own hold is on,
    ↻ on error (tap retries the same ayah). */
 document.querySelectorAll('.favplay158[data-key]').forEach(function(btn){
  var mine=st.active&&st.key===btn.dataset.key;
  var sym='▶',label='تشغيل';
  if(mine&&error){sym='↻';label='حاول مجددًا'}
  else if(mine&&(st.playing||!manual)){sym='❚❚';label='إيقاف مؤقت'}
  if(btn.textContent!==sym)btn.textContent=sym;
  btn.setAttribute('aria-label',label);
  var item=btn.closest('.favitem158');
  if(item)item.classList.toggle('playing158',!!mine);
 });
 var tog=el('audioToggle158');
 if(tog){
  var tt='▶ تشغيل';
  if(st.active&&error)tt='↻ حاول مجددًا';
  else if(st.active&&(st.playing||!manual))tt='❚❚ إيقاف مؤقت';
  if(tog.textContent!==tt)tog.textContent=tt;
 }
 if(st.active){
  var where=(st.reciterName||'')+' • سورة '+(st.surahName||'')+
   ' • الآية '+st.ayah+' من '+st.count;
  if(error)setAudioText160(st.error||('تعذّر تشغيل الآية '+st.ayah));
  else if(st.preparing&&!manual&&r.length===0)
   setAudioText160('جارٍ تحضير التلاوة — '+where);
  else if(st.paused||r.length)
   setAudioText160(holdText160(st)+' — '+where);
  else setAudioText160((st.downloaded?'تشغيل المحمّلة — '
   :'استماع عبر الإنترنت — ')+where);
  /* keep «آخر ما سمعته» true, with offset, without saving
     on every tick */
  try{
   if(typeof S!=='undefined'){
    var dash=String(st.key||'').lastIndexOf('-');
    var recId=dash>0?String(st.key).slice(0,dash):'';
    var off=+st.positionMs||0;
    var sig=recId+'|'+st.surah+'|'+st.ayah+'|'+st.downloaded+
     '|'+Math.floor(off/4000)+'|'+(error?'e':'');
    if(sig!==lastSavedSig160){
     lastSavedSig160=sig;
     S.audio82={recId:recId,surah:st.surah,ayah:st.ayah,
      downloaded:!!st.downloaded,offsetMs:error?0:off,
      completed:false,count:st.count,ts:Date.now()};
     if(typeof save==='function')save();
    }
   }
  }catch(e){}
 }else{
  mergeSaved160();
 }
 return st;
}
var prevPlay160=window.audioPlay82;
window.audioPlay82=function(downloaded,startAyah,startOffsetMs){
 if(!nativeAudio160()){
  var r0=prevPlay160&&prevPlay160.apply(this,arguments);
  return r0;
 }
 var rec=selectedRec160(),surah=selectedSurah160();
 var count=QURAN[surah-1].ayahs.length;
 var ayah=Math.max(1,Math.min(count,startAyah||1));
 var offset=Math.max(0,+startOffsetMs||0);
 if(downloaded){
  var chk=exactDownload160(rec.id,surah,count);
  if(!chk.ok){
   setAudioText160(chk.found===0
    ?'هذه السورة غير محمّلة بعد لهذا القارئ — اضغط «تحميل داخل التطبيق» أولًا.'
    :('التحميل ناقص أو تالف: ينقص ملف الآية '+chk.missing[0]+
      (chk.missing.length>1?' و'+(chk.missing.length-1)+' ملفًا آخر':'')+
      ' من '+count+' — أعد تحميل السورة لإكماله.'));
   return false;
  }
 }
 try{var a=el('audio');if(a){a.pause();a.removeAttribute('src')}}catch(e){}
 if(Android.playAudioNativeAt)
  Android.playAudioNativeAt(rec.id+'-'+surah,rec.folder,surah,count,
   ayah,!!downloaded,rec.name,QURAN[surah-1].name,offset);
 else
  Android.playAudioNative(rec.id+'-'+surah,rec.folder,surah,count,
   ayah,!!downloaded,rec.name,QURAN[surah-1].name);
 setTimeout(refreshAudio160,150);
 setTimeout(refreshAudio160,700);
 return true;
};
window.audioPause158=function(){
 if(nativeAudio160()&&Android.pauseAudioNative)Android.pauseAudioNative();
 setTimeout(refreshAudio160,120);
};
window.audioResumePlayback158=function(){
 if(nativeAudio160()&&Android.resumeAudioNative)Android.resumeAudioNative();
 setTimeout(refreshAudio160,120);
};
window.audioToggle158=function(){
 var st=audioState160();
 if(st.active){
  if(Android.toggleAudioNative)Android.toggleAudioNative();
  else if(st.playing||(reasons160(st).length&&
    reasons160(st).indexOf('MANUAL')<0&&
    reasons160(st).indexOf('ERROR')<0))
   window.audioPause158();
  else window.audioResumePlayback158();
  setTimeout(refreshAudio160,150);
  return;
 }
 if(typeof window.audioResume82==='function')window.audioResume82();
};
var prevResume160=window.audioResume82;
window.audioResume82=function(){
 mergeSaved160();
 var st=audioState160();
 if(st.active){
  var r=reasons160(st);
  if(st.error||r.indexOf('ERROR')>=0||r.indexOf('MANUAL')>=0)
   window.audioResumePlayback158();
  else refreshAudio160(); /* held by adhan/fajr/call: queued */
  return;
 }
 var p=(typeof S!=='undefined'&&S.audio82)||null;
 if(!p){if(prevResume160)return prevResume160.apply(this,arguments);return}
 var selR=el('audioReciter'),selS=el('audioSurah');
 if(selR&&recById160(p.recId))selR.value=p.recId;
 if(selS)selS.value=p.surah;
 if(p.completed)window.audioPlay82(!!p.downloaded,1,0);
 else window.audioPlay82(!!p.downloaded,p.ayah||1,p.offsetMs||0);
};
window.toggleFavAudio158=function(key){
 var st=audioState160();
 if(st.active&&st.key===key){
  if(Android.toggleAudioNative)Android.toggleAudioNative();
  else if(st.playing||(reasons160(st).length&&
    reasons160(st).indexOf('MANUAL')<0&&
    reasons160(st).indexOf('ERROR')<0))
   window.audioPause158();
  else window.audioResumePlayback158();
  setTimeout(refreshAudio160,150);
  return;
 }
 window.openFavAudio82(key);
};
window.openFavAudio82=function(key){
 mergeSaved160();
 var i=String(key).lastIndexOf('-');
 var recId=String(key).slice(0,i),surah=+String(key).slice(i+1);
 var selR=el('audioReciter'),selS=el('audioSurah');
 if(selR&&recById160(recId))selR.value=recId;
 if(selS)selS.value=surah;
 var startAyah=1,offset=0;
 var last=(typeof S!=='undefined'&&S.audio82)||null;
 if(last&&last.recId===recId&&+last.surah===surah&&!last.completed){
  startAyah=last.ayah||1;offset=last.offsetMs||0;
 }
 window.audioPlay82(true,startAyah,offset);
};
var prevDrawFav160=window.drawFav82;
if(typeof prevDrawFav160==='function'){
 window.drawFav82=function(){
  mergeSaved160();
  var r=prevDrawFav160.apply(this,arguments);
  try{
   var last=(typeof S!=='undefined'&&S.audio82)||null;
   var box=el('fav82Body');
   var first=box&&box.querySelector('.favitem158 .favtxt158');
   if(last&&first){
    var rec=recById160(last.recId);
    var name=QURAN[(last.surah||1)-1].name;
    if(last.completed){
     first.innerHTML='<b>آخر ما سمعته — أتممتها ✓</b>'+
      esc160(rec?rec.name:'')+' • سورة '+esc160(name)+
      ' — اضغط للبدء من أولها';
    }else if(last.offsetMs>3000){
     var sec=Math.floor(last.offsetMs/1000);
     var at=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
     first.innerHTML='<b>آخر ما سمعته</b>'+
      esc160(rec?rec.name:'')+' • سورة '+esc160(name)+
      ' • الآية '+(last.ayah||1)+' عند '+at+' — اضغط للإكمال';
    }
   }
  }catch(e){}
  refreshAudio160();
  return r;
 };
}
var prevStop160=window.audioStop82;
window.audioStop82=function(){
 var r=prevStop160&&prevStop160.apply(this,arguments);
 setTimeout(function(){mergeSaved160();refreshAudio160()},250);
 return r;
};

/* boot + steady state */
function boot160(){
 fixVersionLabels160();fixIqama160();mergeSaved160();refreshAudio160();
 if(typeof drawPrayers==='function')drawPrayers();
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',boot160);
else boot160();
[400,1200,2600].forEach(function(ms){setTimeout(boot160,ms)});
setInterval(function(){fixIqama160();refreshAudio160()},500);

['__v159','__v158','__v157','__v156','__v155','__v154','__v153',
 '__v152','__v151','__v150','__v149','__v148','__v147','__v146',
 '__v140'].forEach(function(k){
  if(window[k])window[k].version=160;
 });
window.__v160={version:160,
 mintToken:mintToken160,
 tokenOk:tokenOk160,
 tasmeeRejected:function(){return rejected160},
 nativePrayer:nativePrayer160,
 tomorrowFajr:function(lat,lon){
  var n=nativePrayer160(lat,lon);
  return n?+n.tomorrowFajr:null;
 },
 fixIqama:fixIqama160,
 audioState:audioState160,
 refreshAudio:refreshAudio160,
 savedPosition:savedPosition160,
 mergeSaved:mergeSaved160,
 exactDownload:exactDownload160};
})();
