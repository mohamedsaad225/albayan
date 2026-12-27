/* v215 (Mohamed batch):
   1) Download icon in the surah list looked dead: the download
      started (or not) with NO visible progress in the library —
      progress text went to the hidden old card and the icon
      never changed, and a 286-ayah surah takes minutes. Now the
      tap calls the native downloader directly for exactly that
      reciter+surah, the icon shows live %, completion flips it
      to ✓, toasts, and تحميلاتي refreshes. A poll of the native
      downloaded list is the fallback if a callback is missed.
   2) Full player: surah/reciter/ayah names removed.
   3) Full player artwork smaller, page fits one screen, no scroll.
   4) «إظهار الآية» did nothing on device while «إظهار الكلمة»
      worked: reveal now works from the DOM word nodes
      themselves (data-k), reveals every word of the first
      hidden ayah unconditionally, paints them helped at once,
      then redraws.
   5) Leaving the app and returning to tasmee froze it: native
      onPause stops the engine, but the page kept believing it
      was listening (ended event lost while timers paused).
      Native now tells the page on pause (only when a session
      was really running, so the mic-permission dialog is
      untouched) and on resume; the page resets to a clean
      «اضغط الميكروفون» retry state. */
(function(){
'use strict';
window.__bayanVersion=215;
try{APP_VER=215;}catch(e){}
try{if(window.__v194){__v194.version='1.0.112';__v194.versionCode=215;}}catch(e){}
try{
 var cd215=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cd215&&cd215.set&&cd215.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cd215.enumerable,
   get:function(){return cd215.get.call(this)},
   set:function(v){
    if(typeof v==='string')v=v.replace(/البيان v\d+/g,'البيان v215');
    cd215.set.call(this,v);
   }});
 }
}catch(e){}
function el(id){return document.getElementById(id)}
function toast215(m){try{if(typeof toast==='function')toast(m)}catch(e){}}

/* ---------- 2+3: full player, one screen, no names ---------- */
var st215=document.createElement('style');
st215.textContent=
 '#fullTitle212,#fullRec212,#fullAyah212{display:none!important}'
 +'#full212{overflow:hidden!important;padding:12px 18px 16px!important;'
 +'display:flex;flex-direction:column}'
 +'#full212.hidden212{display:none!important}'
 +'.fullTop212{width:100%;margin-bottom:6px!important}'
 +'.fullBody212{flex:1;width:100%;display:flex;flex-direction:column;'
 +'justify-content:center;min-height:0}'
 +'#fullArt212 .art212.big212{width:min(46vw,215px)!important;'
 +'height:min(46vw,215px)!important;border-radius:24px!important}'
 +'#fullArt212 .big212 .artSurah212{font-size:64px!important}'
 +'#fullArt212 .big212 .artNote212{font-size:30px!important}'
 +'.seekRow212{margin:16px 0 2px!important}'
 +'.controls212{margin:6px 0 2px!important}'
 +'#play212{font-size:50px!important}'
 +'.fullTools212{margin-top:8px!important}'
 +'#fullState212{margin:6px 0 0!important;min-height:18px}'
 +'@media(max-height:640px){'
 +'#fullArt212 .art212.big212{width:min(34vw,150px)!important;'
 +'height:min(34vw,150px)!important}'
 +'#fullArt212 .big212 .artSurah212{font-size:46px!important}'
 +'#play212{font-size:42px!important}'
 +'.fullTools212 button{padding:8px 12px!important}'
 +'.seekRow212{margin:8px 0 0!important}'
 +'.fullTop212{margin-bottom:2px!important}'
 +'#fullState212{min-height:0!important;margin:2px 0 0!important}}';
document.head.appendChild(st215);

/* ---------- 1: download with visible progress ---------- */
var dl215=null; /* {key,recId,surah,done,count,startedAt} */
var dlPoll215=null;
function rec215(id){
 var l=window.RECITERS82||[];
 for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];
 return l[0]||{id:id,name:'',folder:''};
}
function ayahCount215(n){
 try{return QURAN[n-1].ayahs.length}catch(e){return 0}
}
function downloadedKeys215(){
 var out={};
 if(window.Android&&Android.listDownloadedAudio){
  try{JSON.parse(Android.listDownloadedAudio()||'[]')
   .forEach(function(x){if(x&&x.key)out[x.key]=x.size||0})}
  catch(e){}
 }
 return out;
}
function paintDl215(){
 if(!dl215)return;
 var pct=dl215.count?Math.floor(dl215.done/dl215.count*100):0;
 document.querySelectorAll('[data-dl212="'+dl215.key+'"]')
  .forEach(function(b){
   b.textContent=pct+'٪';
   b.classList.add('on212');
   b.setAttribute('aria-label','جارٍ التحميل '+pct+'٪');
  });
 var btn=el('dl212');
 if(btn)btn.textContent='⬇ جارٍ التحميل '+pct+'٪ ('+dl215.done
  +' / '+dl215.count+')';
}
function finishDl215(ok,err){
 var d=dl215;dl215=null;
 if(dlPoll215){clearInterval(dlPoll215);dlPoll215=null}
 document.querySelectorAll('[data-dl212="'+(d?d.key:'')+'"]')
  .forEach(function(b){b.classList.remove('on212')});
 try{if(window.__v212&&__v212.render)__v212.render()}catch(e){}
 if(ok)toast215('اكتمل التحميل ✓ — السورة موجودة في «تحميلاتي»');
 else toast215('تعذّر إكمال التحميل'
  +(err?' ('+err+')':'')+' — تحقق من الإنترنت وحاول مجددًا');
}
function startDl215(recId,surah){
 var key=recId+'-'+surah;
 if(downloadedKeys215()[key]!==undefined){
  toast215('هذه السورة محمّلة داخل التطبيق ✓');
  try{if(window.__v212)__v212.render()}catch(e){}
  return;
 }
 if(dl215){
  toast215(dl215.key===key
   ?'التحميل جارٍ بالفعل — '+dl215.done+' / '+dl215.count
   :'يوجد تحميل جارٍ الآن، انتظر اكتماله أولًا');
  paintDl215();
  return;
 }
 var rec=rec215(recId),count=ayahCount215(surah);
 if(!rec.folder||!count){
  toast215('تعذّر بدء التحميل — بيانات القارئ غير متاحة');
  return;
 }
 dl215={key:key,recId:recId,surah:surah,done:0,count:count,
  startedAt:Date.now()};
 paintDl215();
 toast215('بدأ التحميل… 0 / '+count);
 if(window.Android&&Android.downloadAudioSurah){
  try{Android.downloadAudioSurah(rec.folder,surah,count,key)}
  catch(e){finishDl215(false,String(e&&e.message||e));return}
 }else{
  /* web fallback: old path via the selects */
  var r=el('audioReciter'),s=el('audioSurah');
  if(r)r.value=recId;if(s)s.value=surah;
  if(typeof window.audioDownload82==='function')
   window.audioDownload82();
 }
 if(dlPoll215)clearInterval(dlPoll215);
 dlPoll215=setInterval(function(){
  if(!dl215){clearInterval(dlPoll215);dlPoll215=null;return}
  if(downloadedKeys215()[dl215.key]!==undefined){
   dl215.done=dl215.count;paintDl215();finishDl215(true);
   return;
  }
  paintDl215();
  /* hard stop so a dead download never spins forever */
  if(Date.now()-dl215.startedAt>30*60*1000)
   finishDl215(false,'انتهت مهلة التحميل');
 },1500);
}
/* capture download taps before patch212's silent handler */
document.addEventListener('click',function(e){
 var t=e.target;
 if(!t||!t.closest)return;
 var b=t.closest('[data-dl212]');
 if(b){
  e.preventDefault();e.stopPropagation();
  var key=b.dataset.dl212,i=String(key).lastIndexOf('-');
  startDl215(String(key).slice(0,i),+String(key).slice(i+1));
  return;
 }
 if(t.closest('#dl212')){
  e.preventDefault();e.stopPropagation();
  var cur=null;
  try{cur=window.__v212&&__v212.state().current}catch(e2){}
  if(cur)startDl215(cur.recId,cur.surah);
 }
},true);
/* native progress/completion -> visible icon + toast */
var prevProg215=window.onAudioDownloadProgress;
window.onAudioDownloadProgress=function(done,count,size){
 if(dl215){dl215.done=done;dl215.count=count||dl215.count;
  paintDl215()}
 if(typeof prevProg215==='function')
  try{prevProg215.apply(this,arguments)}catch(e){}
};
var prevDone215=window.onAudioDownloaded;
window.onAudioDownloaded=function(key,size,err){
 if(dl215&&key===dl215.key){
  if(err)finishDl215(false,err);
  else{dl215.done=dl215.count;paintDl215();finishDl215(true)}
 }else if(!err){
  try{if(window.__v212)__v212.render()}catch(e){}
 }
 if(typeof prevDone215==='function')
  try{prevDone215.apply(this,arguments)}catch(e){}
};

/* ---------- 4: reveal ayah from the DOM itself ---------- */
function ts215(){
 try{return (typeof TS!=='undefined'&&TS)?TS:null}
 catch(e){return null}
}
window.revealGoldenAyah=function(){
 var ts=ts215();if(!ts||ts.done)return;
 var nodes=Array.prototype.slice.call(
  document.querySelectorAll('.gword[data-k]'));
 var first=null;
 for(var i=0;i<nodes.length;i++){
  if(/pending|current/.test(nodes[i].className)){
   first=nodes[i];break;
  }
 }
 if(!first){
  toast215('لا توجد آية مخفية — كل الكلمات ظاهرة');
  return;
 }
 var ai=+String(first.dataset.k).split('-')[0];
 ts.helpWords=ts.helpWords||{};ts.helpAyahs=ts.helpAyahs||{};
 var added=0;
 nodes.forEach(function(n){
  var p=String(n.dataset.k).split('-');
  if(+p[0]!==ai)return;
  if(ts.manual&&ts.manual[n.dataset.k])return;
  if(!ts.helpWords[n.dataset.k])added++;
  ts.helpWords[n.dataset.k]=1;
  n.className='gword helped';
 });
 /* words of this ayah not on the shown page count too */
 try{
  var words=tasmeeWords(ai);
  words.forEach(function(t,wi){
   var k=ai+'-'+wi;
   if(ts.manual&&ts.manual[k])return;
   if(!ts.helpWords[k]){ts.helpWords[k]=1;added++}
  });
 }catch(e){}
 ts.helpAyahs[ai]=1;
 try{drawGolden()}catch(e){}
 /* drawGolden rewrites classes in place; make sure the
    revealed ayah is visibly painted even if it disagrees */
 document.querySelectorAll('.gword[data-k]').forEach(function(n){
  var p=String(n.dataset.k).split('-');
  if(+p[0]===ai&&!(ts.manual&&ts.manual[n.dataset.k])
     &&/pending|current/.test(n.className))
   n.className='gword helped';
 });
 if(first.scrollIntoView)
  first.scrollIntoView({block:'center',behavior:'smooth'});
 toast215('أظهرنا لك الآية '+ai+' — تُحسب مساعدة، أكمل التسميع');
 return added;
};

/* ---------- 5: exit/return must never freeze tasmee ---------- */
var pausedRunning215=false,hiddenAt215=0;
function resetTasmee215(){
 var ts=ts215();
 pausedRunning215=false;
 if(!ts||ts.done)return false;
 if(!ts.goldenOn&&!ts.listening&&!ts.ending)return false;
 ts.goldenOn=false;ts.listening=false;ts.ending=false;
 ts._endingSince213=0;ts._endWait167=false;
 try{
  if(window.Android&&Android.stopGoldenTasmee)
   Android.stopGoldenTasmee();
 }catch(e){}
 try{drawGolden()}catch(e){}
 var st=el('gStatus');
 if(st)st.textContent='اضغط الميكروفون واقرأ';
 return true;
}
window.__bayanPause215=function(wasRunning){
 if(wasRunning)pausedRunning215=true;
};
window.__bayanResume215=function(){
 if(pausedRunning215)resetTasmee215();
};
document.addEventListener('visibilitychange',function(){
 if(document.hidden){hiddenAt215=Date.now();return}
 var ts=ts215();
 /* returned after really leaving (not a permission dialog
    flicker): a session that claims to listen while the
    engine was stopped in onPause is reset to clean retry */
 if(ts&&(ts.listening||ts.ending)
    &&Date.now()-hiddenAt215>1200)
  resetTasmee215();
 else if(pausedRunning215)resetTasmee215();
});
window.addEventListener('pageshow',function(){
 if(pausedRunning215)resetTasmee215();
});

window.__v215={
 state:function(){
  var f=el('full212');
  return{version:window.__bayanVersion,
   downloading:dl215?{key:dl215.key,done:dl215.done,
    count:dl215.count}:null,
   fullOverflow:f?getComputedStyle(f).overflowY:null,
   namesHidden:['fullTitle212','fullRec212','fullAyah212']
    .every(function(id){var n=el(id);
     return !n||getComputedStyle(n).display==='none'})};
 },
 startDownload:startDl215,
 revealAyah:window.revealGoldenAyah,
 resetTasmee:resetTasmee215
};
})();
