/* AlBayan v158 (2026-12-24): Mohamed's batch after v157.
   1) «تحميلاتي» in ملفي: a BIG play button in front of every
      downloaded recitation - tap ▶ it plays, tap ❚❚ it pauses,
      tap again it resumes. Bare symbol, 64px touch target, no
      circle/square around it (his design rule).
   2) Background playback: recitation (downloaded AND online) now
      runs in the native foreground mediaPlayback service
      (AudioPlaybackService), so leaving the app - or swiping it
      away - keeps the Quran playing, with a notification
      (play/pause + stop) and lock-screen controls. Web fallback
      keeps the old <audio> queue when no native bridge exists.
   3) Sections as Mohamed settled them: adhan/iqama/prayer times
      and the Fajr alarm are TOOLS (things he uses daily), wird +
      khatma live in ملفي (his own progress), tasbeeh + azkar stay
      their own bottom-menu sections (never inside Tools), and
      Settings controls the app itself only (font & reading,
      language, app & data). */
(function(){
'use strict';
function el(id){return document.getElementById(id)}
function esc158(s){return String(s==null?'':s).replace(/[&<>\"']/g,
 function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',
  "'":'&#39;'}[c]})}
window.__bayanVersion=158;

var css=document.createElement('style');css.id='v158css';
css.textContent=[
".favitem158{display:flex;align-items:center;gap:10px;padding:10px 2px;",
"border-bottom:1px solid rgba(140,116,74,.3);text-align:right}",
".favitem158 .favtxt158{flex:1;min-width:0;cursor:pointer}",
".favitem158 .favtxt158 b{display:block}",
".favplay158{flex:0 0 auto;width:64px;height:64px;min-width:64px;",
"padding:0!important;margin:0!important;background:transparent!important;",
"border:0!important;box-shadow:none!important;color:#c99700!important;",
"font-size:42px;line-height:1;cursor:pointer;",
"-webkit-tap-highlight-color:transparent}",
"body.dark .favplay158{color:#e8c766!important}",
".favplay158:active{transform:scale(.92)}",
".favitem158.playing158 .favtxt158 b{color:#c99700}",
"body.dark .favitem158.playing158 .favtxt158 b{color:#e8c766}"
].join('\n');
(document.body||document.head).appendChild(css);

/* version labels: v158 wins over every older fixer, and a
   same-value write is dropped so no observer loop can start */
try{
 /* Node.prototype still holds the ORIGINAL descriptor;
    CharacterData.prototype now holds patch157's v157-normalising
    setter, which would rewrite v158 straight back to v157. */
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v158');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels158(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v158')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v158');
  }
 }catch(e){}
}

/* ==================================================================
   3) SECTION ORGANISATION (idempotent, loop-proof)
   The v156/v157 organisers keep trying to pull adhan/prayer/fajr/
   wird back into Settings. Their appends are neutralised below:
   a card that now belongs to Tools/Profile can never be appended
   to Settings, and re-appending a card already inside a section
   is a no-op unless THIS organiser is the one moving it. That
   also kills any MutationObserver ping-pong between organisers.
   ================================================================== */
function cardByHeading158(root,re){
 if(!root)return null;
 var cards=root.querySelectorAll(':scope > .card');
 for(var i=0;i<cards.length;i++){
  var h=cards[i].querySelector('h2,h3');
  if(h&&re.test(h.textContent))return cards[i];
 }
 return null;
}
function findCard158(re){
 return cardByHeading158(el('pg-tools'),re)||
        cardByHeading158(el('pg-settings'),re)||
        cardByHeading158(el('pg-profile'),re);
}
function sectionHead158(id,text,create){
 var h=el(id);
 if(!h&&create){h=document.createElement('div');h.id=id;
  h.className='setsec156';h.textContent=text}
 return h;
}
var organizing158=false,organizeMoves158=0;
var origAppend158=Node.prototype.appendChild;
Node.prototype.appendChild=function(node){
 try{
  if(!organizing158&&node&&this&&this.id){
   if(this.id==='pg-settings'&&
      (node.id==='adhanCard97'||node.id==='setSecAdhan156'||
       node.id==='setSecWird156'||
       (node.classList&&node.classList.contains('card')&&
        /مواقيت الصلاة|منبه الفجر|وردي اليومي وختمتي/
         .test((node.querySelector('h2,h3')||{}).textContent||''))))
    return node; /* tools/profile cards never enter Settings */
   if((this.id==='pg-settings'||this.id==='pg-tools'||
       this.id==='pg-profile')&&node.parentNode===this)
    return node; /* already here: re-append is a pure mutation */
  }
 }catch(e){}
 return origAppend158.call(this,node);
};
function place158(parent,node,before){
 if(!parent||!node)return;
 if(node.parentNode===parent){
  if(before&&node.nextElementSibling===before)return;
  if(!before&&parent.lastElementChild===node)return;
 }
 organizing158=true;
 try{
  if(before&&before.parentNode===parent)parent.insertBefore(node,before);
  else origAppend158.call(parent,node);
  organizeMoves158++;
 }catch(e){}
 organizing158=false;
}
function organize158(){
 var tools=el('pg-tools'),settings=el('pg-settings'),
     profile=el('pg-profile');
 if(!tools||!settings||!profile)return false;
 var prayer=findCard158(/مواقيت الصلاة/);
 var fajr=findCard158(/منبه الفجر/);
 var wird=findCard158(/وردي اليومي وختمتي/);
 var qibla=findCard158(/القبلة/);
 var habit=el('habit106Card')||findCard158(/عادتك اليومية/);
 var audio=el('audioCard');
 var adhan=el('adhanCard97');
 /* duplicate support card leaves Tools (Settings keeps its own) */
 var toolsSupport=cardByHeading158(tools,/ادعم البيان/);
 if(toolsSupport&&el('supportCard92'))toolsSupport.remove();
 /* Tools: things he USES - prayer times, adhan/iqama, Fajr
    alarm, qibla, audio, daily habit. Order by successive
    insertion before the next anchor, only when misplaced. */
 var sadaqa=tools.querySelector(':scope > .sadaqa');
 var toolsOrder=[prayer,adhan,fajr,qibla,audio,habit,sadaqa]
  .filter(Boolean);
 for(var i=toolsOrder.length-1;i>=0;i--)
  place158(tools,toolsOrder[i],
   i+1<toolsOrder.length?toolsOrder[i+1]:null);
 /* ملفي: wird + khatma with his own progress, before تحميلاتي */
 var fav=el('fav82Card');
 if(wird)place158(profile,wird,fav||null);
 /* Settings: the app itself only. Adhan/wird section heads go. */
 ['setSecAdhan156','setSecWird156'].forEach(function(id){
  var h=el(id);if(h&&h.parentNode===settings)h.remove();});
 var settingsOrder=[
  cardByHeading158(settings,/^⚙️ الإعدادات/),
  sectionHead158('setSecFont156','🔤 الخط والقراءة',true),
  el('v139Settings'),el('mfsCard88'),
  cardByHeading158(settings,/المظهر والقراءة/),
  cardByHeading158(settings,/وضع كبار السن/),
  sectionHead158('setSecApp156','📱 التطبيق والبيانات',true),
  cardByHeading158(settings,/^🔔 التنبيهات/),el('remCard82'),
  cardByHeading158(settings,/تخصيص الويدجت/),
  el('backupCard82'),el('updCard83'),el('supportCard92'),
  el('licCard125'),el('setFoot92')
 ].filter(Boolean);
 for(var j=settingsOrder.length-1;j>=0;j--)
  place158(settings,settingsOrder[j],
   j+1<settingsOrder.length?settingsOrder[j+1]:null);
 return true;
}
window.organize158=organize158;
window.organizeSettings158=organize158;
window.organizeSettings157=organize158;
window.organizeSettings156=organize158;

/* notification routing follows the new homes: adhan -> Tools,
   audio notification -> ملفي تحميلاتي */
var origOpenTarget158=window.openTarget156;
window.openTarget156=function(target){
 target=String(target||'');
 /* real true/false on every path, including the ones
    handled here and the no-router fallthrough */
 try{
  if(target==='adhan'){
   if(typeof show==='function')show('tools');
   organize158();
   setTimeout(function(){var c=el('adhanCard97');
    if(c&&c.scrollIntoView)c.scrollIntoView({block:'start'})},350);
   return true;
  }
  if(target==='audio'){
   if(typeof show==='function')show('profile');
   organize158();
   setTimeout(function(){var c=el('fav82Card');
    if(c&&c.scrollIntoView)c.scrollIntoView({block:'start'})},350);
   return true;
  }
  if(target==='settings'){
   if(typeof show==='function')show('settings');
   organize158();return true;
  }
 }catch(e){return false}
 return origOpenTarget158?!!origOpenTarget158(target):false;
};

/* ==================================================================
   1+2) PLAYBACK: native background service + big play/pause
   ================================================================== */
function native158(){
 return !!(window.Android&&Android.playAudioNative&&
           Android.audioPlaybackState);
}
function rec158(){
 var s=el('audioReciter'),list=window.RECITERS82||[];
 for(var i=0;i<list.length;i++)
  if(list[i].id===(s?s.value:''))return list[i];
 return list[0]||{id:'',name:'',folder:''};
}
function recById158(id){
 var list=window.RECITERS82||[];
 for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];
 return null;
}
function surah158(){
 var s=el('audioSurah');
 return Math.max(1,Math.min(114,+((s&&s.value)||1)));
}
function state158(){
 if(!native158())return {active:false};
 try{return JSON.parse(Android.audioPlaybackState()||'{}')}
 catch(e){return {active:false}}
}
function ensureFavState158(){
 var card=el('fav82Card');if(!card)return null;
 var box=el('favAudio154');
 if(!box){
  box=document.createElement('div');box.id='favAudio154';
  box.innerHTML='<span class="mut" id="favAudioState154"></span>'
   +'<button class="ghost" id="favAudioStop154" style="display:none" '
   +'onclick="audioStop82()">⏹ إيقاف</button>';
  card.appendChild(box);
 }
 return box;
}
function mirrorWebState158(){
 ensureFavState158();
 var src=el('audioState');
 if(src)setStateText158(src.textContent||'');
}
function setStateText158(t){
 /* write only on a real change: this runs on a 1s timer and
    patch160's 500ms timer writes the same elements, so an
    unguarded (or differently-worded) write here flickers the
    pause-reason text every second */
 var e=el('audioState');
 if(e&&e.textContent!==t)e.textContent=t;
 var f=el('favAudioState154');
 if(f&&f.textContent!==t)f.textContent=t;
 var stop=el('favAudioStop154');
 if(stop){var disp=
  /^(تشغيل المحمّلة|استماع عبر الإنترنت|متوقف مؤقتًا|جارٍ تحضير|تعذّر تشغيل)/
   .test(t)?'':'none';
  if(stop.style.display!==disp)stop.style.display=disp;}
}
/* SAME wording as patch160's holdText160/refreshAudio160: the
   two timers must never alternate two texts for one state */
function holdText158(st){
 var r=Array.isArray(st.reasons)?st.reasons:[];
 if(r.indexOf('ADHAN')>=0)return 'متوقف مؤقتًا أثناء الأذان';
 if(r.indexOf('FAJR')>=0)return 'متوقف مؤقتًا أثناء منبه الفجر';
 if(r.indexOf('FOCUS')>=0)return 'متوقف مؤقتًا — مكالمة أو صوت آخر';
 return 'متوقف مؤقتًا';
}
var lastSig158='',lastSavedSig158='',wasActive158=false,lastKey158='';
function refreshAudioUI158(force){
 var st=state158();
 var sig=JSON.stringify(st);
 if(!force&&sig===lastSig158)return st;
 lastSig158=sig;
 var r158=Array.isArray(st.reasons)?st.reasons:[];
 var manual158=r158.indexOf('MANUAL')>=0||
  (st.paused&&r158.length===0);
 var error158=!!st.error||r158.indexOf('ERROR')>=0;
 /* every big button reflects its own recitation (patch160
    semantics: ❚❚ while sounding or held, ↻ on error) */
 document.querySelectorAll('.favplay158[data-key]').forEach(
  function(btn){
   var mine=st.active&&st.key===btn.dataset.key;
   var sym='▶',label='تشغيل';
   if(mine&&error158){sym='↻';label='حاول مجددًا'}
   else if(mine&&(st.playing||!manual158)){
    sym='❚❚';label='إيقاف مؤقت'}
   if(btn.textContent!==sym)btn.textContent=sym;
   if(btn.getAttribute('aria-label')!==label)
    btn.setAttribute('aria-label',label);
   var item=btn.closest('.favitem158');
   if(item)item.classList.toggle('playing158',!!mine);
  });
 var tog=el('audioToggle158');
 if(tog){var tt='▶ تشغيل';
  if(st.active&&error158)tt='↻ حاول مجددًا';
  else if(st.active&&(st.playing||!manual158))
   tt='❚❚ إيقاف مؤقت';
  if(tog.textContent!==tt)tog.textContent=tt;}
 if(st.active){wasActive158=true;lastKey158=st.key||'';
  var where158=(st.reciterName||'')+' • سورة '+
   (st.surahName||'')+' • الآية '+st.ayah+' من '+st.count;
  if(error158)
   setStateText158(st.error||('تعذّر تشغيل الآية '+st.ayah));
  else if(st.preparing&&!manual158&&r158.length===0)
   setStateText158('جارٍ تحضير التلاوة — '+where158);
  else if(st.paused||r158.length)
   setStateText158(holdText158(st)+' — '+where158);
  else setStateText158((st.downloaded?'تشغيل المحمّلة — '
   :'استماع عبر الإنترنت — ')+where158);
  /* keep «آخر ما سمعته» true while it plays in background,
     but only when the ayah actually changes, and never drop
     the offset patch160 saved (rewriting S.audio82 every
     second clobbered offsetMs) */
  try{
   if(typeof S!=='undefined'){
    var dash=String(st.key||'').lastIndexOf('-');
    var recId158=dash>0?String(st.key).slice(0,dash):'';
    var saveSig158=recId158+'|'+st.surah+'|'+st.ayah+'|'+
     st.downloaded;
    if(saveSig158!==lastSavedSig158){
     lastSavedSig158=saveSig158;
     var prev158=S.audio82||{};
     var sameAyah158=prev158.recId===recId158&&
      +prev158.surah===+st.surah&&+prev158.ayah===+st.ayah;
     S.audio82={recId:recId158,surah:st.surah,ayah:st.ayah,
      downloaded:!!st.downloaded,
      offsetMs:sameAyah158?(+prev158.offsetMs||0):0,
      completed:false,count:st.count,ts:Date.now()};
     if(typeof save==='function')save();
    }
   }
  }catch(e){}
 }else if(wasActive158){
  /* v162: natural end of the surah - update the status text
     and hide the stop button (setStateText158 hides it for
     any text outside the playing/paused prefixes). A manual
     stop already set «أُوقف التشغيل.» and saved completed=
     false, so it is not overwritten. */
  wasActive158=false;
  var saved158=null;
  try{
   if(window.Android&&Android.audioSavedPosition)
    saved158=JSON.parse(Android.audioSavedPosition()||'{}');
  }catch(e){}
  var dash158=String(lastKey158).lastIndexOf('-');
  var rec158b=dash158>0?String(lastKey158).slice(0,dash158):'';
  var sur158b=dash158>0?+String(lastKey158).slice(dash158+1):0;
  if(saved158&&saved158.completed&&
     saved158.recId===rec158b&&+saved158.surah===sur158b)
   setStateText158('انتهت السورة — تقبّل الله منك.');
 }
 return st;
}
setInterval(function(){refreshAudioUI158(false)},1000);

var origPlay158=window.audioPlay82;
var origStop158=window.audioStop82;
var origResume158=window.audioResume82;

window.audioPlay82=function(downloaded,startAyah){
 if(!native158()){
  var r=origPlay158&&origPlay158.apply(this,arguments);
  mirrorWebState158();refreshAudioUI158(true);return r;
 }
 var rec=rec158(),surah=surah158(),
     count=QURAN[surah-1].ayahs.length;
 if(downloaded){
  /* same honesty as before: incomplete download says so */
  var files=[];
  try{files=JSON.parse(
   Android.downloadedAudioFiles(rec.id+'-'+surah)||'[]')}catch(e){}
  if(!files.length||files.length<count){
   setStateText158(files.length
    ?('التحميل ناقص: وُجد '+files.length+' ملفًا من '+count
      +' — اضغط «تحميل داخل التطبيق» لإكماله.')
    :'هذه السورة غير محمّلة بعد لهذا القارئ — اضغط «تحميل داخل التطبيق» أولًا.');
   return;
  }
 }
 /* stop any web-queue playback so the two never overlap */
 try{var a=el('audio');if(a){a.pause();a.removeAttribute('src')}}catch(e){}
 Android.playAudioNative(rec.id+'-'+surah,rec.folder,surah,count,
  Math.max(1,Math.min(count,startAyah||1)),!!downloaded,
  rec.name,QURAN[surah-1].name);
 setTimeout(function(){refreshAudioUI158(true)},150);
 setTimeout(function(){refreshAudioUI158(true)},700);
};
window.audioPause158=function(){
 if(native158())Android.pauseAudioNative();
 setTimeout(function(){refreshAudioUI158(true)},120);
};
window.audioResumePlayback158=function(){
 if(native158())Android.resumeAudioNative();
 setTimeout(function(){refreshAudioUI158(true)},120);
};
window.audioToggle158=function(){
 var st=state158();
 if(st.active&&st.playing)window.audioPause158();
 else if(st.active&&st.paused)window.audioResumePlayback158();
 else if(typeof window.audioResume82==='function')
  window.audioResume82();
};
window.audioStop82=function(){
 if(native158()){
  Android.stopAudioNative();
  setStateText158('أُوقف التشغيل.');
  setTimeout(function(){refreshAudioUI158(true)},150);
  return;
 }
 var r=origStop158&&origStop158.apply(this,arguments);
 mirrorWebState158();refreshAudioUI158(true);return r;
};
window.audioResume82=function(){
 var p=(typeof S!=='undefined'&&S.audio82)||null;
 if(!p){if(origResume158)return origResume158.apply(this,arguments);
  return}
 var st=state158();
 if(st.active&&st.paused){window.audioResumePlayback158();return}
 var r=el('audioReciter'),s=el('audioSurah');
 if(r&&recById158(p.recId))r.value=p.recId;
 if(s)s.value=p.surah;
 window.audioPlay82(!!p.downloaded,p.ayah||1);
};

/* big button in front of a download: ▶ play / ❚❚ pause / ▶ resume */
window.toggleFavAudio158=function(key){
 var st=state158();
 if(st.active&&st.key===key){
  if(st.playing)window.audioPause158();
  else window.audioResumePlayback158();
  return;
 }
 window.openFavAudio82(key);
};
window.openFavAudio82=function(key){
 var i=String(key).lastIndexOf('-'),
     recId=String(key).slice(0,i),surah=+String(key).slice(i+1);
 var r=el('audioReciter'),s=el('audioSurah');
 if(r&&recById158(recId))r.value=recId;
 if(s)s.value=surah;
 var startAyah=1,last=(typeof S!=='undefined'&&S.audio82)||null;
 if(last&&last.recId===recId&&+last.surah===surah&&last.ayah>1)
  startAyah=last.ayah;
 window.audioPlay82(true,startAyah);
};

/* «تحميلاتي» redrawn with the big button before every recitation */
window.drawFav82=function(){
 var box=el('fav82Body');if(!box)return;
 var h='',last=(typeof S!=='undefined'&&S.audio82)||null;
 if(last){
  var lrec=recById158(last.recId);
  var lkey=last.recId+'-'+last.surah;
  h+='<div class="favitem158">'
   +'<button class="favplay158" data-key="'+esc158(lkey)+'" '
   +'aria-label="تشغيل" onclick="toggleFavAudio158(\''
   +esc158(lkey)+'\')">▶</button>'
   +'<div class="favtxt158" onclick="toggleFavAudio158(\''
   +esc158(lkey)+'\')"><b>آخر ما سمعته</b>'
   +esc158(lrec?lrec.name:'')+' • سورة '
   +esc158(QURAN[(last.surah||1)-1].name)
   +' • الآية '+(last.ayah||1)+' — اضغط للإكمال</div></div>';
 }
 var list=[];
 if(window.Android&&Android.listDownloadedAudio){
  try{list=JSON.parse(Android.listDownloadedAudio()||'[]')}catch(e){}
 }
 /* v162: «تحميلاتي» shows only an EXACT filename set for the
    surah - native listDownloadedAudio counts signature-valid
    mp3s, so wrong/extra/duplicated names used to list a
    surah that cannot actually play through. */
 list=list.filter(function(x){
  try{
   var i=String(x.key).lastIndexOf('-');
   var surah=+String(x.key).slice(i+1);
   if(!(surah>=1&&surah<=114)||!QURAN[surah-1])return false;
   var count=QURAN[surah-1].ayahs.length;
   if(!Android.downloadedAudioFiles)return false;
   var files=JSON.parse(
    Android.downloadedAudioFiles(x.key)||'[]');
   if(!Array.isArray(files)||files.length!==count)return false;
   var have={};
   for(var j=0;j<files.length;j++){
    var name=String(files[j]).split('/').pop().split('?')[0];
    if(have[name])return false;
    have[name]=1;
   }
   for(var a=1;a<=count;a++){
    var want=('00'+surah).slice(-3)+('00'+a).slice(-3)+'.mp3';
    if(!have[want])return false;
   }
   return true;
  }catch(e){return false}
 });
 if(list.length){
  h+=list.map(function(x){
   var i=String(x.key).lastIndexOf('-'),
       rec=recById158(String(x.key).slice(0,i)),
       surah=+String(x.key).slice(i+1);
   return '<div class="favitem158">'
    +'<button class="favplay158" data-key="'+esc158(x.key)+'" '
    +'aria-label="تشغيل" onclick="toggleFavAudio158(\''
    +esc158(x.key)+'\')">▶</button>'
    +'<div class="favtxt158" onclick="toggleFavAudio158(\''
    +esc158(x.key)+'\')"><b>'+esc158(rec?rec.name:x.key)+'</b>'
    +'سورة '+esc158(QURAN[surah-1]?QURAN[surah-1].name:surah)
    +' <span class="mut">('+((x.size||0)/1048576).toFixed(1)
    +' MB)</span></div></div>';
  }).join('');
 }else{
  h+='<p class="mut">لا توجد ملفات صوتية محمّلة بعد — حمّل سورة من «الصوتيات» في الأدوات وستظهر هنا.</p>';
 }
 box.innerHTML=h;
 ensureFavState158();mirrorWebState158();
 refreshAudioUI158(true);
};

/* pause/resume control inside the Tools audio card too */
function ensureAudioToggle158(){
 var card=el('audioCard');
 if(!card||el('audioToggle158'))return;
 var btns=card.querySelectorAll('.audiobtns');
 if(!btns.length)return;
 var b=document.createElement('button');
 b.id='audioToggle158';b.className='gold';
 b.textContent='▶ تشغيل';
 b.onclick=function(){window.audioToggle158()};
 btns[btns.length-1].appendChild(b);
}

/* show(): organise on entry so late-injected cards land right */
var origShow158=window.show;
if(typeof origShow158==='function'){
 window.show=function(p){
  var r=origShow158.apply(this,arguments);
  if(p==='tools'||p==='settings'||p==='profile'){
   organize158();ensureAudioToggle158();
   if(p==='profile'&&typeof drawFav82==='function')drawFav82();
   if(p==='tools'&&typeof drawWird==='function')drawWird();
  }
  return r;
 };
}

function boot158(){
 organize158();ensureAudioToggle158();
 fixVersionLabels158();refreshAudioUI158(true);
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',boot158);
else boot158();
[400,900,1600,2600,4000].forEach(function(ms){
 setTimeout(boot158,ms)});

window.__v158={version:158,organize158:organize158,
 organizeMoves:function(){return organizeMoves158},
 audioState158:state158,refreshAudioUI158:refreshAudioUI158,
 hadithSearch:window.__v157&&window.__v157.hadithSearch,
 normH:window.__v157&&window.__v157.normH,
 fitAzkar:window.__v157&&window.__v157.fitAzkar,
 applyLang:window.__v157&&window.__v157.applyLang,
 EN:window.__v157&&window.__v157.EN,
 PH:window.__v157&&window.__v157.PH,
 hadithState:window.__v157&&window.__v157.hadithState,
 buildHadithIndex:window.__v157&&window.__v157.buildHadithIndex,
 selfTest:window.__v157&&window.__v157.selfTest};
['__v157','__v156','__v155','__v154','__v153','__v152','__v151',
 '__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){if(window[k])window[k].version=158});
})();

/* v158 addendum (Mohamed, same night): azkar circles become a
   horizontal scrolling row (right/left, first to last) including
   أذكار الخروج من المنزل and أذكار الخروج من المسجد, and
   أدعية السفر joins the azkar section. Texts from Hisn al-Muslim
   with their sources shown; nothing doubtful included. */
(function(){
'use strict';
try{
AZKAR['أذكار الخروج من المنزل']=[
 ['بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
  'رواه أبو داود 5095 والترمذي 3426',1],
 ['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أَضِلَّ أَوْ أُضَلَّ، أَوْ أَزِلَّ أَوْ أُزَلَّ، أَوْ أَظْلِمَ أَوْ أُظْلَمَ، أَوْ أَجْهَلَ أَوْ يُجْهَلَ عَلَيَّ',
  'رواه أبو داود 5094 والترمذي 3427 والنسائي وابن ماجه',1]];
AZKAR['أذكار الخروج من المسجد']=[
 ['بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ، اللَّهُمَّ اعْصِمْنِي مِنَ الشَّيْطَانِ الرَّجِيمِ',
  'يبدأ برجله اليسرى — رواه مسلم 713 وابن ماجه 771 و773',1]];
AZKAR['أدعية السفر']=[
 ['اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ، اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ، اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ، وَالْخَلِيفَةُ فِي الْأَهْلِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ وَعْثَاءِ السَّفَرِ، وَكَآبَةِ الْمَنْظَرِ، وَسُوءِ الْمُنْقَلَبِ فِي الْمَالِ وَالْأَهْلِ',
  'دعاء السفر — رواه مسلم 1342',1],
 ['أَسْتَوْدِعُكُمُ اللَّهَ الَّذِي لَا تَضِيعُ وَدَائِعُهُ',
  'دعاء المسافر للمقيم — رواه ابن ماجه 2825',1],
 ['أَسْتَوْدِعُ اللَّهَ دِينَكَ وَأَمَانَتَكَ وَخَوَاتِيمَ عَمَلِكَ',
  'دعاء المقيم للمسافر — رواه أبو داود 2600 والترمذي 3443',1],
 ['زَوَّدَكَ اللَّهُ التَّقْوَى، وَغَفَرَ ذَنْبَكَ، وَيَسَّرَ لَكَ الْخَيْرَ حَيْثُمَا كُنْتَ',
  'دعاء المقيم للمسافر — رواه الترمذي 3444',1],
 ['اللَّهُ أَكْبَرُ',
  'التكبير عند الصعود، والتسبيح «سُبْحَانَ اللَّهِ» عند النزول — رواه البخاري 2993',1],
 ['سَمَّعَ سَامِعٌ بِحَمْدِ اللَّهِ، وَحُسْنِ بَلَائِهِ عَلَيْنَا، رَبَّنَا صَاحِبْنَا، وَأَفْضِلْ عَلَيْنَا، عَائِذًا بِاللَّهِ مِنَ النَّارِ',
  'دعاء المسافر إذا أسحر — رواه مسلم 2718',1],
 ['أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
  'الدعاء إذا نزل منزلًا — رواه مسلم 2708',1],
 ['اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، آيِبُونَ تَائِبُونَ عَابِدُونَ لِرَبِّنَا حَامِدُونَ، صَدَقَ اللَّهُ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ',
  'ذكر الرجوع من السفر — متفق عليه',1]];
}catch(e){}

var css=document.createElement('style');css.id='v158azcss';
css.textContent=[
".azcircles{display:flex!important;overflow-x:auto;overflow-y:hidden;",
"-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;",
"gap:12px;padding:4px 2px 10px;scrollbar-width:none}",
".azcircles::-webkit-scrollbar{display:none}",
".azcircle{flex:0 0 auto;width:96px;height:96px;scroll-snap-align:start}",
".azcircle.leaving{background:radial-gradient(circle at 50% 30%,#3f8f6f,#0d4a38 78%)!important}",
".azcircle.mosque{background:radial-gradient(circle at 50% 30%,#7a5ea8,#2a1c4e 78%)!important}",
".azcircle .lb{font-size:12.5px!important}",
"body[data-azcat='أذكار الخروج من المنزل'] #pg-azkar,",
"body[data-azcat='أذكار الخروج من المسجد'] #pg-azkar,",
"body[data-azcat='أدعية السفر'] #pg-azkar{",
"background:linear-gradient(180deg,#0a2e26 0%,#0e4a3a 55%,#17614d 100%)}"
].join('\n');
(document.body||document.head).appendChild(css);

var NEWC=[['أذكار الخروج من المنزل','🚪','أذكار<br>الخروج<br>من المنزل','leaving'],
          ['أذكار الخروج من المسجد','🕌','أذكار<br>الخروج<br>من المسجد','mosque']];
function inject158az(){
 var box=document.getElementById('azkarBox');
 if(!box||window.__azView!=='home')return;
 var row=box.querySelector('.azcircles');
 if(row&&!row.querySelector('.azcircle.leaving')){
  NEWC.forEach(function(c){
   var b=document.createElement('button');
   b.className='azcircle '+c[3];
   b.setAttribute('onclick',"azOpen('"+c[0]+"')");
   b.innerHTML='<span class="ic">'+c[1]+'</span><span class="lb">'+c[2]+'</span>';
   row.appendChild(b);
  });
 }
 if(!box.querySelector('.azbox.travel158')){
  var boxes=box.querySelectorAll('.azbox');
  var t=document.createElement('button');
  t.className='azbox travel158';
  t.setAttribute('onclick',"azOpen('أدعية السفر')");
  t.innerHTML='<span class="ic">🧳</span><b>أدعية السفر</b><span class="chev">‹</span>';
  if(boxes.length)box.insertBefore(t,boxes[0]);else box.appendChild(t);
 }
}
var prevDraw158az=window.drawAzkar;
if(typeof prevDraw158az==='function'){
 window.drawAzkar=function(){
  var r=prevDraw158az.apply(this,arguments);
  inject158az();
  return r;
 };
}
inject158az();
window.__v158az={inject:inject158az,
 counts:function(){return{
  leaving:(AZKAR['أذكار الخروج من المنزل']||[]).length,
  mosque:(AZKAR['أذكار الخروج من المسجد']||[]).length,
  travel:(AZKAR['أدعية السفر']||[]).length}}};
})();
