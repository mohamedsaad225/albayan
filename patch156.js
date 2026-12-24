/* AlBayan v156 (2026-12-23): downloaded audio plays offline.
   Root cause of Mohamed's «تعذر التشغيل — تحقق من الإنترنت» on his
   downloaded Al-Baqara (45.5MB): the page runs on https://app.local
   and the bridge handed the <audio> element file:// URLs, which the
   WebView blocks from an https origin. Native now serves downloads
   same-origin at https://app.local/dl-audio/<key>/<file> (Range
   aware), JS converts any legacy file:// URL, and a missing/corrupt
   local file or an incomplete download says the real reason.
   This patch bumps the version label/markers. */
(function(){
'use strict';
window.__bayanVersion=156;
/* azkar done screen (found by v156 regression, landscape 120%):
   content taller than the fixed page pushed the nav buttons out
   and max-scroll clipped them at the top. The done text now
   scrolls inside its own box; head/bar/nav stay on screen. */
var css156=document.createElement('style');css156.id='v156css';
css156.textContent='#pg-azkar .azdone{flex:1 1 auto;min-height:0;overflow-y:auto}'
 +'@media (max-height:520px){#pg-azkar .azdone{padding:8px 6px;font-size:21px;line-height:1.7}'
 +'#pg-azkar .azpage{padding:10px 18px 8px}#pg-azkar .azhead{margin-bottom:2px;padding-bottom:2px}'
 +'#pg-azkar .azhead{font-size:13px;line-height:1.25}#pg-azkar .azhead span{padding:1px 10px}#pg-azkar .aznav{margin-top:3px;padding-top:4px}'
 +'#pg-azkar .aznav button{padding:4px;font-size:14px;line-height:1.25}}';
(document.body||document.head).appendChild(css156);

function boot156(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue))
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v156');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',boot156);
else boot156();
setTimeout(boot156,500);
setTimeout(boot156,1600);
setTimeout(boot156,3200);
window.__v156={version:156,
 hadithSearch:window.__v154&&window.__v154.hadithSearch,
 normH:window.__v154&&window.__v154.normH,
 fitAzkar:window.__v154&&window.__v154.fitAzkar,
 applyLang:window.__v154&&window.__v154.applyLang,
 EN:window.__v154&&window.__v154.EN,
 PH:window.__v154&&window.__v154.PH,
 hadithState:window.__v154&&window.__v154.hadithState,
 buildHadithIndex:window.__v154&&window.__v154.buildHadithIndex};
['__v155','__v154','__v153','__v152','__v151','__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){if(window[k])window[k].version=156});
})();

/* AlBayan v156 batch (Mohamed 2026-12-23):
   (2) every notification is a button to its own place: salawat
       notification opens the salawat counter, istighfar opens the
       istighfar counter, wird opens the wird, morning/evening
       azkar open those azkar, hadith opens hadith, Kahf opens
       Al-Kahf. Native sends openTarget; bell-list items route by
       their title/body too.
   (3) settings organised in sections, all settings in one place:
       font & reading together, adhan/prayer/notifications
       together, wird together, app together. Prayer-times, Fajr
       alarm and wird cards move out of Tools into Settings; the
       duplicate support card leaves Tools. Tools keeps tools only:
       habit, qibla, audio. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}

/* ---------- (2) notification routing ---------- */
function route156(target){
 target=String(target||'');
 try{
  if(target.indexOf('dhikr:')===0){
   if(typeof show==='function')show('tasbeeh');
   if(typeof openDhikr==='function')openDhikr(target.slice(6));
   return true;
  }
  if(target.indexOf('azkar:')===0){
   if(typeof show==='function')show('azkar');
   if(typeof azOpen==='function')azOpen(target.slice(6));
   return true;
  }
  if(target.indexOf('surah:')===0){
   if(typeof openSurah==='function')openSurah(+target.slice(6));
   return true;
  }
  if(target==='wird'){
   if(typeof openOnWird145==='function')openOnWird145();
   else if(typeof show==='function')show('reader');
   return true;
  }
  if(target==='tasbeeh'){
   if(typeof show==='function')show('tasbeeh');
   if(typeof drawDhikrList==='function')drawDhikrList();
   return true;
  }
  if(target==='adhan'){
   /* v162: adhan lives in Tools (v158), not Settings */
   if(typeof show==='function')show('tools');
   if(typeof organize158==='function')organize158();
   setTimeout(function(){var c=el('adhanCard97');
    if(c&&c.scrollIntoView)c.scrollIntoView({block:'start'})},350);
   return true;
  }
  if(target==='settings'){
   if(typeof show==='function')show('settings');organize156();return true;
  }
  if(target==='profile'){
   if(typeof show==='function')show('profile');return true;
  }
 }catch(e){}
 return false;
}
/* real true/false for the caller (native): a known target
   is accepted (queued while cold-starting), anything else
   is refused at once instead of returning undefined */
function knownTarget156(target){
 target=String(target||'');
 if(target.indexOf('dhikr:')===0)return target.length>6;
 if(target.indexOf('azkar:')===0)return target.length>6;
 if(target.indexOf('surah:')===0){
  var n=+target.slice(6);
  return n>=1&&n<=114&&String(n)===target.slice(6);
 }
 return ['wird','tasbeeh','adhan','settings','profile']
  .indexOf(target)>=0;
}
window.openTarget156=function(target){
 if(!knownTarget156(target))return false;
 /* cold start: page functions may not be ready on first call */
 var tries=0;
 return (function attempt(){
  tries++;
  var ready=typeof show==='function'
   &&(String(target).indexOf('dhikr:')!==0||typeof openDhikr==='function')
   &&(String(target).indexOf('azkar:')!==0||typeof azOpen==='function');
  if(ready||tries>20)return route156(target);
  setTimeout(attempt,300);
  return true; /* known target, queued for the retry */
 })();
};
/* bell list: tapping an item goes to its place (swipe still deletes) */
function targetForNotif156(title,body){
 var t=String(title||'')+' '+String(body||'');
 if(/أذكار الصباح/.test(t))return 'azkar:أذكار الصباح';
 if(/أذكار المساء/.test(t))return 'azkar:أذكار المساء';
 if(/سورة الكهف/.test(t))return 'surah:18';
 if(/صلِّ على النبي|الصلاة على النبي|صلى الله عليه/.test(t))return 'dhikr:salawat';
 if(/استغفر|الاستغفار/.test(t))return 'dhikr:istighfar';
 if(/حديث نبوي/.test(t))return 'azkar:أحاديث';
 if(/وردك|الورد/.test(t))return 'wird';
 if(/هل صليت|تبقّى من وردك/.test(t))return 'profile';
 if(/منبه الفجر/.test(t))return 'adhan';
 if(/الأذان|أذان/.test(t))return 'adhan';
 return 'profile';
}
var origOpenNotif156=window.openNotifications92;
if(typeof origOpenNotif156==='function'){
 window.openNotifications92=function(){
  var r=origOpenNotif156.apply(this,arguments);
  document.querySelectorAll('.notifwrap88').forEach(function(wrap){
   var item=wrap.querySelector('.notifslide88');
   if(!item||item.__route156)return;item.__route156=true;
   item.style.cursor='pointer';
   var downX=null;
   item.addEventListener('pointerdown',function(e){downX=e.clientX});
   item.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('button'))return;
    if(downX!==null&&Math.abs(e.clientX-downX)>12)return; /* swipe */
    var b=item.querySelector('b'),p=item.querySelector('p');
    var target=targetForNotif156(b?b.textContent:'',p?p.textContent:'');
    if(typeof closeModal==='function')closeModal();
    window.openTarget156(target);
   });
  });
  return r;
 };
}

/* ---------- (3) settings sections, tools without settings ---------- */
var cssOrg=document.createElement('style');cssOrg.id='v156orgcss';
cssOrg.textContent='.setsec156{margin:22px 4px 10px;font-size:20px;font-weight:900;'
 +'color:#e8c766}body:not(.dark) .setsec156{color:#7a5c14}';
(document.body||document.head).appendChild(cssOrg);

function cardByHeading156(root,re){
 if(!root)return null;
 var cards=root.querySelectorAll(':scope > .card');
 for(var i=0;i<cards.length;i++){
  var h=cards[i].querySelector('h2,h3');
  if(h&&re.test(h.textContent))return cards[i];
 }
 return null;
}
function sectionHead156(id,text){
 var h=el(id);
 if(!h){h=document.createElement('div');h.id=id;h.className='setsec156';
  h.textContent=text}
 return h;
}
var organizing156=false;
function organize156(){
 /* v158: superseded by patch158 organise (adhan/fajr/prayer are
    Tools, wird is in ملفي); this organiser must not pull them back. */
 return;
 if(organizing156)return;
 var settings=el('pg-settings'),tools=el('pg-tools');
 if(!settings||!tools)return;
 organizing156=true;
 try{
  /* settings cards that lived in Tools move to Settings */
  var prayerCard=cardByHeading156(tools,/مواقيت الصلاة/);
  var fajrCard=cardByHeading156(tools,/منبه الفجر/);
  var wirdCard=cardByHeading156(tools,/وردي اليومي وختمتي/);
  /* duplicate support card leaves Tools (Settings keeps its own) */
  var toolsSupport=cardByHeading156(tools,/ادعم البيان/);
  if(toolsSupport&&el('supportCard92'))toolsSupport.remove();

  var header=cardByHeading156(settings,/^⚙️ الإعدادات/);
  var appFont=el('v139Settings');
  var mushafFont=el('mfsCard88');
  var appearance=cardByHeading156(settings,/المظهر والقراءة/);
  var elderly=cardByHeading156(settings,/وضع كبار السن/);
  var adhan=el('adhanCard97');
  var notif=cardByHeading156(settings,/^🔔 التنبيهات/);
  var reminders=el('remCard82');
  var widget=cardByHeading156(settings,/تخصيص الويدجت/);
  var backup=el('backupCard82');
  var update=el('updCard83');
  var support=el('supportCard92');
  var licences=el('licCard125');
  var foot=el('setFoot92');
  if(!prayerCard)prayerCard=cardByHeading156(settings,/مواقيت الصلاة/);
  if(!fajrCard)fajrCard=cardByHeading156(settings,/منبه الفجر/);
  if(!wirdCard)wirdCard=cardByHeading156(settings,/وردي اليومي وختمتي/);

  var order=[
   header,
   sectionHead156('setSecFont156','🔤 الخط والقراءة'),
   appFont,mushafFont,appearance,elderly,
   sectionHead156('setSecAdhan156','🕌 الأذان والصلاة والتنبيهات'),
   adhan,prayerCard,fajrCard,notif,reminders,
   sectionHead156('setSecWird156','📖 الورد والختمة'),
   wirdCard,
   sectionHead156('setSecApp156','📱 التطبيق والبيانات'),
   widget,backup,update,support,licences,foot
  ];
  order.forEach(function(node){
   if(node)settings.appendChild(node);
  });
 }catch(e){}
 organizing156=false;
}
window.organizeSettings156=organize156;
function bootOrg156(){organize156()}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',bootOrg156);
else bootOrg156();
[400,900,1600,2600,4000].forEach(function(ms){setTimeout(bootOrg156,ms)});
/* cards injected late (adhan/support/licences) get organised too */
var orgObs156=null;
function wireOrg156(){
 if(orgObs156||!document.body)return;
 orgObs156=new MutationObserver(function(records){
  for(var i=0;i<records.length;i++){
   var t=records[i].target;
   if(t&&(t.id==='pg-settings'||t.id==='pg-tools')){
    if(!organizing156)setTimeout(bootOrg156,60);
    return;
   }
  }
 });
 orgObs156.observe(document.body,{childList:true,subtree:false});
 var settings=el('pg-settings'),tools=el('pg-tools');
 if(settings)orgObs156.observe(settings,{childList:true});
 if(tools)orgObs156.observe(tools,{childList:true});
}
wireOrg156();setTimeout(wireOrg156,900);setTimeout(wireOrg156,2600);
if(window.__v156){window.__v156.openTarget156=window.openTarget156;
 window.__v156.organizeSettings156=organize156;
 window.__v156.targetForNotif156=targetForNotif156}
})();
