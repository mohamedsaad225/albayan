/* v213 (Mohamed): the mini player belongs to the audio library only.
   It appears only inside «مكتبة الصوتيات» and only once a track is
   actually chosen/playing (a saved resume position alone does not
   count), sitting exactly above the main navigation bar without
   covering any of it. Everywhere else, and when nothing is chosen,
   it does not exist on screen. Playback itself is untouched. */
(function(){
'use strict';
window.__bayanVersion=213;
try{APP_VER=213;}catch(e){}
try{if(window.__v194){__v194.version='1.0.110';__v194.versionCode=213;}}catch(e){}
try{
 var cd213=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cd213&&cd213.set&&cd213.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cd213.enumerable,
   get:function(){return cd213.get.call(this)},
   set:function(v){
    if(typeof v==='string')v=v.replace(/البيان v\d+/g,'البيان v213');
    cd213.set.call(this,v);
   }});
 }
}catch(e){}
function el(id){return document.getElementById(id)}

/* A track counts as chosen only when Mohamed tapped one this
   session, or the native service reports playback already running.
   S.audio82 (saved resume spot) deliberately does NOT count. */
var chosen213=false;
document.addEventListener('click',function(e){
 var t=e.target;
 if(!t||!t.closest)return;
 if(t.closest('[data-fav212],[data-dl212]'))return;
 if(t.closest('[data-track212]')||t.closest('#miniPlay212')
    ||t.closest('#play212')||t.closest('#miniNext212')
    ||t.closest('#miniPrev212')||t.closest('#next212')
    ||t.closest('#prev212')){
  chosen213=true;
  setTimeout(enforce213,60);
 }
},true);

function nativeActive213(){
 if(window.Android&&Android.audioPlaybackState){
  try{return !!JSON.parse(Android.audioPlaybackState()||'{}').active}
  catch(e){return false}
 }
 var a=el('audio');
 return !!(a&&a.src&&!a.paused&&!a.ended);
}
function inAudio213(){
 var sec=el('pg-audio');
 return !!(sec&&!sec.classList.contains('hidden'));
}
function overlayOpen213(){
 var f=el('full212'),q=el('queue212');
 return !!((f&&!f.classList.contains('hidden212'))
        ||(q&&!q.classList.contains('hidden212')));
}
function place213(mini){
 var nav=document.querySelector('nav');
 if(!nav)return;
 var r=nav.getBoundingClientRect();
 if(!r.height)return;
 /* exactly above the main bar: 8px clear gap, same left/right
    edges as the bar, never eating into it */
 mini.style.insetInline='auto';
 mini.style.bottom=(window.innerHeight-r.top+8)+'px';
 mini.style.left=r.left+'px';
 mini.style.right=(window.innerWidth-r.right)+'px';
 mini.style.width=r.width+'px';
}
function enforce213(){
 var mini=el('mini212');
 if(!mini)return;
 if(nativeActive213())chosen213=true;
 var show=inAudio213()&&chosen213&&!overlayOpen213();
 if(show)place213(mini);
 mini.classList.toggle('hidden212',!show);
}
setInterval(enforce213,150);
window.addEventListener('resize',enforce213);
window.addEventListener('orientationchange',function(){
 setTimeout(enforce213,250);
});
var prevShow213=window.show;
if(typeof prevShow213==='function'){
 window.show=function(){
  var r=prevShow213.apply(this,arguments);
  enforce213();
  setTimeout(enforce213,80);
  return r;
 };
}
[100,500,1200,2500].forEach(function(ms){
 setTimeout(enforce213,ms);
});
enforce213();

/* ---- v213: «إظهار الكلمة/الآية» must reveal the first word that
   is actually still hidden on screen. The old handlers targeted
   goldenCurrentPos(), which in a live Saad session can point at a
   word the engine already judged (visible) — the press then only
   toasted «ظاهرة بالفعل» and revealed nothing. ---- */
function ts213(){
 try{return (typeof TS!=='undefined'&&TS)?TS:null}
 catch(e){return null}
}
function firstHidden213(){
 var ts=ts213();if(!ts)return null;
 for(var ai=ts.from;ai<=ts.to;ai++){
  var words=[];
  try{words=tasmeeWords(ai)}catch(e){}
  for(var wi=0;wi<words.length;wi++){
   if(ts.helpWords&&ts.helpWords[ai+'-'+wi])continue;
   if(ts.manual&&ts.manual[ai+'-'+wi])continue;
   var cls='pending';
   try{cls=goldenCls(goldenWordAt(ai,wi),ai,wi)}catch(e){}
   if(cls==='pending'||cls==='current')return{ai:ai,wi:wi};
  }
 }
 return null;
}
function afterReveal213(ai,wi,msg){
 try{drawGolden()}catch(e){}
 var node=document.querySelector(
  '.gword[data-k="'+ai+'-'+wi+'"]');
 if(node&&node.scrollIntoView)
  node.scrollIntoView({block:'center',behavior:'smooth'});
 if(typeof toast==='function')toast(msg);
}
window.revealGoldenWord=function(){
 var ts=ts213();if(!ts||ts.done)return;
 var pos=firstHidden213();
 if(!pos){
  if(typeof toast==='function')
   toast('لا توجد كلمة مخفية — كل الكلمات ظاهرة');
  return;
 }
 ts.helpWords=ts.helpWords||{};
 ts.helpWords[pos.ai+'-'+pos.wi]=1;
 afterReveal213(pos.ai,pos.wi,
  'أظهرنا لك الكلمة — تُحسب مساعدة، أكمل التسميع');
};
window.revealGoldenAyah=function(){
 var ts=ts213();if(!ts||ts.done)return;
 var pos=firstHidden213();
 if(!pos){
  if(typeof toast==='function')
   toast('لا توجد آية مخفية — كل الكلمات ظاهرة');
  return;
 }
 ts.helpWords=ts.helpWords||{};ts.helpAyahs=ts.helpAyahs||{};
 var words=[];try{words=tasmeeWords(pos.ai)}catch(e){}
 var added=0;
 words.forEach(function(t,wi){
  var k=pos.ai+'-'+wi;
  if(ts.helpWords[k])return;
  if(ts.manual&&ts.manual[k])return;
  var cls='pending';
  try{cls=goldenCls(goldenWordAt(pos.ai,wi),pos.ai,wi)}catch(e){}
  if(cls==='pending'||cls==='current'){
   ts.helpWords[k]=1;added++;
  }
 });
 ts.helpAyahs[pos.ai]=1;
 afterReveal213(pos.ai,pos.wi,added
  ?('أظهرنا لك الآية '+pos.ai+' — تُحسب مساعدة، أكمل التسميع')
  :('الآية '+pos.ai+' ظاهرة بالفعل'));
};

/* ---- v213: tasmee must never hang dead on restart. A fresh
   start first stops any previous native session outright (no
   queueing behind a phantom drain), and a startup watchdog
   resets a session whose engine never reported listening, so
   the mic press always works again instead of «بنجهز…» forever. */
var lastAlive213=0,watch213=null;
function markAlive213(){lastAlive213=Date.now()}
['onGoldenProgress','onGoldenListening','onSaadResult']
 .forEach(function(fn){
  if(typeof window[fn]!=='function')return;
  var prev=window[fn];
  window[fn]=function(){
   markAlive213();
   return prev.apply(this,arguments);
  };
 });
function armWatch213(ts){
 if(watch213)clearTimeout(watch213);
 if(!ts)return;
 var startedAt=Date.now();
 watch213=setTimeout(function(){
  if(ts213()!==ts||ts.done||ts.ending)return;
  if(ts.goldenOn&&!ts.listening&&lastAlive213<startedAt){
   /* engine never came up: reset to a clean retry state and
      stop native so the next press starts from zero */
   ts.goldenOn=false;ts.listening=false;
   try{
    if(window.Android&&Android.stopGoldenTasmee)
     Android.stopGoldenTasmee();
   }catch(e){}
   try{drawGolden()}catch(e){}
   var st=el('gStatus');
   if(st)st.textContent=
    'المحرك لم يبدأ — اضغط الميكروفون لإعادة المحاولة';
  }
 },7000);
}
if(typeof window.startGoldenSession==='function'){
 var prevStart213=window.startGoldenSession;
 window.startGoldenSession=function(){
  var r=prevStart213.apply(this,arguments);
  armWatch213(ts213());
  return r;
 };
}
if(typeof window.startTasmee==='function'){
 var prevStartTasmee213=window.startTasmee;
 window.startTasmee=function(){
  var old=ts213();
  if(old&&(old.goldenOn||old.ending||old._endWait167)){
   /* never let a new session queue behind a hung old one */
   old._endWait167=false;old.ending=false;
   try{
    if(window.Android&&Android.stopGoldenTasmee)
     Android.stopGoldenTasmee();
   }catch(e){}
  }
  var r=prevStartTasmee213.apply(this,arguments);
  armWatch213(ts213());
  return r;
 };
}
/* ending must also never stick: if the report wait overruns,
   finish with what was heard instead of freezing the session */
setInterval(function(){
 var ts=ts213();
 if(ts&&ts.ending&&ts._endingSince213
    &&Date.now()-ts._endingSince213>9000){
  ts.ending=false;
  try{finishGoldenReport()}catch(e){}
 }
 if(ts&&ts.ending&&!ts._endingSince213)
  ts._endingSince213=Date.now();
 if(ts&&!ts.ending)ts._endingSince213=0;
},1000);
window.__v213={
 state:function(){
  var mini=el('mini212'),nav=document.querySelector('nav');
  var mr=mini?mini.getBoundingClientRect():null;
  var nr=nav?nav.getBoundingClientRect():null;
  return{version:window.__bayanVersion,
   inAudio:inAudio213(),chosen:chosen213,
   miniVisible:!!(mini&&!mini.classList.contains('hidden212')),
   miniBottom:mr?mr.bottom:null,navTop:nr?nr.top:null,
   gap:(mr&&nr)?Math.round(nr.top-mr.bottom):null,
   miniLeft:mr?Math.round(mr.left):null,
   navLeft:nr?Math.round(nr.left):null,
   miniRight:mr?Math.round(mr.right):null,
   navRight:nr?Math.round(nr.right):null};
 },
 enforce:enforce213
};
})();
