/* AlBayan v157 (2026-12-23): fixes from the v156 x3 harsh test.
   JS layer only; index.html and native are untouched by this file
   (the parent build adds the <script> tag and the native bridge).
   1) MutationObserver loop killed: settings organisation is now
      idempotent. patch156's organize156 appendChild()s every card
      on every call, its own observer sees those moves and calls it
      again for ever (measured 13,027 mutations / 3.2s idle on
      v156, settings inputs lose focus). Here: appending a card
      that is already in its correct place in #pg-settings is a
      no-op, organisation runs only when the order is actually
      wrong, and focus/selection survive a real move.
   2) Prayer times: one source for display + countdown. Native
      Bridge.getPrayerTimesJson(lat,lon) (or the same method on
      the Android bridge) wins when present; otherwise a correct
      JS fallback: real device timezone, equation of time,
      Umm al-Qura angles, Isha = Maghrib+90 (+120 in Ramadan via
      the islamic-umalqura calendar), every time rounded UP to
      the next minute so adhan is never early.
   3) Tasmee session token: every start mints a new generation
      bound to surah+range; progress/verdict events from an old
      or foreign session (token, surah, range, ayah numbers, word
      texts, or heard text that is not this range) are rejected.
      Injecting Al-Ikhlas results into an Al-Fatiha session fails.
   4) Bell-list routing: stored target/type first, then title
      before body with correct priorities (hadith -> hadith even
      when its body says «صلى الله عليه وسلم»; «تبقّى من وردك»
      -> profile, not morning azkar; «هل صليت» -> profile).
   5) Back button: ONE navigation stack with a fixed root (the
      mushaf). The old index hist[] + patch140 secStack[] pushed
      into each other and ping-ponged between two sections.
      Back now walks the stack down to the mushaf and stays;
      it never exits the app.
   6) Mushaf edge tap flips (narrow edge only, horizontal mode;
      drag, long-press tafsir and centre tap for bars untouched),
      and rapid flips are queued/merged without loss: 20 requests
      30ms apart move 20 pages (patch151 capped its queue at 6).
   7) Hadith duplicates: exact-text duplicates are merged in the
      display/search layer only (source data untouched, every
      book+number reference shown on the merged item). Counter
      tells the truth: 20,397 distinct texts of 20,778 records;
      «الصلاة» search 1,124 -> 1,099 after de-duplication.
      Sharh-500 is unchanged (it has no exact duplicates).
   8) Quran search: «السراط» finds Al-Fatiha 1:6 first (spelling
      variant -> Uthmani «الصرط»), a non-Quran phrase returns no
      false positive (strict fuzzy), page-number search never
      shows «لا توجد نتائج» under the page result, and truncated
      results («الله», «آلاء») show the real total + «عرض المزيد».
      «آلاء» also stops matching every «الا» (hamza is kept). */
(function(){
'use strict';
function el(id){return document.getElementById(id)}
function esc157(s){return String(s==null?'':s).replace(/[&<>"']/g,
 function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',
  "'":'&#39;'}[c]})}
function idle157(fn){if(window.requestIdleCallback)
  requestIdleCallback(fn,{timeout:400});else setTimeout(fn,0)}
window.__bayanVersion=157;
var css157=document.createElement('style');css157.id='v157css';
css157.textContent='.qmore157,.hmore157{display:block;width:100%;'
 +'margin:12px 0 6px;padding:13px;font-size:17px}'
 +'.qcount157{font-weight:700;padding:8px 4px}';
(document.body||document.head).appendChild(css157);

/* Version-label loop breaker. patch153's label fixer rewrites
   ANY «البيان v1xx» to v153 unconditionally and runs from its
   language observer; patch154's observer then rewrites it back
   to the current version, which re-triggers the language
   observer for ever in English mode (measured hundreds of
   characterData mutations while idle). Intercept the write
   itself: a version label is normalised to v157 before it
   lands, and a same-value write is dropped entirely. */
try{
 var cdDesc=Object.getOwnPropertyDescriptor(
   CharacterData.prototype,'nodeValue')||
  Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v157');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
/* version labels: rewrite only a wrong label, never our own,
   so this can never feed an observer loop */
function fixVersionLabels157(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v157')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v157');
  }
 }catch(e){}
}

/* ==================================================================
   1) SETTINGS ORGANISATION: idempotent, loop-proof, focus-safe
   ================================================================== */
function cardByHeading157(root,re){
 if(!root)return null;
 var cards=root.querySelectorAll(':scope > .card');
 for(var i=0;i<cards.length;i++){
  var h=cards[i].querySelector('h2,h3');
  if(h&&re.test(h.textContent))return cards[i];
 }
 return null;
}
function sectionHead157(id,text,create){
 var h=el(id);
 if(!h&&create){h=document.createElement('div');h.id=id;
  h.className='setsec156';h.textContent=text}
 return h;
}
/* the exact order patch156 established, recomputed from the DOM */
function desiredOrder157(create){
 var settings=el('pg-settings'),tools=el('pg-tools');
 if(!settings||!tools)return null;
 function card(re){
  return cardByHeading157(tools,re)||cardByHeading157(settings,re);
 }
 var order=[
  cardByHeading157(settings,/^⚙️ الإعدادات/),
  sectionHead157('setSecFont156','🔤 الخط والقراءة',create),
  el('v139Settings'),el('mfsCard88'),
  cardByHeading157(settings,/المظهر والقراءة/),
  cardByHeading157(settings,/وضع كبار السن/),
  sectionHead157('setSecAdhan156','🕌 الأذان والصلاة والتنبيهات',create),
  el('adhanCard97'),card(/مواقيت الصلاة/),card(/منبه الفجر/),
  cardByHeading157(settings,/^🔔 التنبيهات/),el('remCard82'),
  sectionHead157('setSecWird156','📖 الورد والختمة',create),
  card(/وردي اليومي وختمتي/),
  sectionHead157('setSecApp156','📱 التطبيق والبيانات',create),
  cardByHeading157(settings,/تخصيص الويدجت/),
  el('backupCard82'),el('updCard83'),el('supportCard92'),
  el('licCard125'),el('setFoot92')
 ].filter(Boolean);
 return {settings:settings,tools:tools,order:order};
}
function orderIsCorrect157(d){
 if(!d)return false;
 var pos=-1;
 for(var i=0;i<d.order.length;i++){
  var node=d.order[i];
  if(node.parentNode!==d.settings)return false;
  var idx=Array.prototype.indexOf.call(d.settings.children,node);
  if(idx<pos)return false;
  pos=idx;
 }
 return true;
}
var organizing157=false,organizeRuns157=0,organizeMoves157=0;
function organize157(){
 /* v158: superseded by patch158 organise; see patch156 note. */
 return false;
 if(organizing157)return false;
 var d=desiredOrder157(true);
 if(!d)return false;
 var toolsSupport=cardByHeading157(d.tools,/ادعم البيان/);
 var dupSupport=!!(toolsSupport&&el('supportCard92'));
 if(orderIsCorrect157(d)&&!dupSupport)return false; /* zero writes */
 organizing157=true;organizeRuns157++;
 var active=document.activeElement,selStart=null,selEnd=null;
 try{
  if(active&&d.settings.contains(active)&&
     typeof active.selectionStart==='number'){
   selStart=active.selectionStart;selEnd=active.selectionEnd;
  }
 }catch(e){}
 try{
  if(dupSupport){toolsSupport.remove();organizeMoves157++}
  d.order.forEach(function(node){
   /* move only a node that is not already after its predecessor */
   var prev=node.previousElementSibling;
   var wantPrev=null,seen=false;
   for(var i=0;i<d.order.length;i++){
    if(d.order[i]===node){seen=true;break}
    wantPrev=d.order[i];
   }
   if(seen&&node.parentNode===d.settings&&
      (!wantPrev||prev===wantPrev||
       (wantPrev.parentNode===d.settings&&
        Array.prototype.indexOf.call(d.settings.children,node)>
        Array.prototype.indexOf.call(d.settings.children,wantPrev)&&
        orderIsCorrect157(d))))
    return;
   origAppend157.call(d.settings,node);organizeMoves157++;
  });
  /* one language pass after a real move, not one per mutation */
  try{
   if(typeof S!=='undefined'&&S.lang82==='en'&&
      window.__v153&&__v153.applyLang)__v153.applyLang();
  }catch(e){}
 }catch(e){}
 organizing157=false;
 /* a moved focused field keeps focus and caret */
 try{
  if(active&&document.contains(active)&&
     document.activeElement!==active){
   active.focus();
   if(selStart!==null&&active.setSelectionRange)
    active.setSelectionRange(selStart,selEnd);
  }
 }catch(e){}
 return true;
}
/* The loop-breaker: patch156's internal organize156 (called by
   its MutationObserver and boot timers, unreachable from here)
   appendChild()s every card every time. When the order is
   already correct that append is a pure mutation with no visual
   effect, so it becomes a no-op. A genuinely misplaced or
   newly injected card still moves, once, and then it stops. */
var origAppend157=Node.prototype.appendChild;
Node.prototype.appendChild=function(node){
 try{
  if(this&&this.id==='pg-settings'&&node&&
     node.parentNode===this&&!organizing157){
   var d=desiredOrder157(false);
   if(d&&d.order.indexOf(node)>=0&&orderIsCorrect157(d))
    return node;
  }
 }catch(e){}
 return origAppend157.call(this,node);
};
window.organizeSettings157=organize157;
window.organizeSettings156=organize157;

/* ==================================================================
   2) PRAYER TIMES: native bridge first, correct JS fallback
   ================================================================== */
var PRAYER_KEYS157=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
var PRAYER_NAMES157={fajr:'الفجر',sunrise:'الشروق',dhuhr:'الظهر',
 asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
function ceilMinute157(hours){
 /* round UP: a displayed/adhan time is never before its moment */
 return Math.ceil(hours*60-1e-9);
}
function isRamadan157(date){
 try{
  var parts=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',
   {month:'numeric'}).formatToParts(date);
  for(var i=0;i<parts.length;i++)
   if(parts[i].type==='month')return +parts[i].value===9;
 }catch(e){}
 try{
  var p2=new Intl.DateTimeFormat('en-u-ca-islamic',
   {month:'numeric'}).formatToParts(date);
  for(var j=0;j<p2.length;j++)
   if(p2[j].type==='month')return +p2[j].value===9;
 }catch(e2){}
 return false;
}
function isValidLocation157(lat,lon){
 /* v162 audit-2: coordinates must BE numbers. Boolean true
    (+true===1) and numeric strings ("16.89") used to be
    coerced into a real place; they are rejected explicitly,
    never coerced. */
 return typeof lat==='number'&&typeof lon==='number'&&
  isFinite(lat)&&isFinite(lon)&&
  Math.abs(lat)<=90&&Math.abs(lon)<=180;
}
function normWall157(min){
 min=Math.round(min)%1440;
 return min<0?min+1440:min;
}
function wallOfEpoch157(epoch){
 var d=new Date(epoch);
 return d.getHours()*60+d.getMinutes();
}
function prayerCalc157(lat,lon,date){
 /* v161: invalid coordinates are refused explicitly, never
    silently replaced by another city (mirrors PrayerCalc). */
 if(!isValidLocation157(lat,lon))
  return {error:'invalid-location',source:'js'};
 date=date||new Date();
 var rad=Math.PI/180;
 /* target calendar date, DST-free day-of-year */
 var y=date.getFullYear(),mo=date.getMonth(),d=date.getDate();
 var doy=(Date.UTC(y,mo,d)-Date.UTC(y,0,0))/864e5;
 /* NOAA fractional-year solar position: declination + equation
    of time, instead of the old fixed declination-only formula */
 var gamma=2*Math.PI/365*(doy-1+(date.getHours()-12)/24);
 var eqTime=229.18*(0.000075+0.001868*Math.cos(gamma)
  -0.032077*Math.sin(gamma)-0.014615*Math.cos(2*gamma)
  -0.040849*Math.sin(2*gamma)); /* minutes */
 var decl=0.006918-0.399912*Math.cos(gamma)+0.070257*Math.sin(gamma)
  -0.006758*Math.cos(2*gamma)+0.000907*Math.sin(2*gamma)
  -0.002697*Math.cos(3*gamma)+0.00148*Math.sin(3*gamma); /* rad */
 /* v161: prayers are computed as absolute (UTC) instants for the
    TARGET date first, exactly like native PrayerCalc. The zone
    offset is then taken at EACH PRAYER'S OWN instant - not the
    offset of the moment this function was called, and not one
    offset for the whole day. On the DST-transition night the
    old single-offset form put tomorrow's Fajr (and its
    countdown) an hour out. */
 var noonUtc=12-lon/15-eqTime/60; /* solar noon, UTC hours */
 /* v162 audit-2: high-latitude fallback mirrors native
    PrayerCalc exactly. Per-angle nearest latitude (48.5),
    the Asr shadow angle RECOMPUTED at the fallback latitude
    (it is latitude-dependent; the old JS kept the real-lat
    angle, so polar Asr drifted from native), and a day that
    is still disordered by mixing latitudes is recomputed
    WHOLE at the single nearest latitude, like native. */
 function haCos157(la,angleDeg){
  return (Math.sin(rad*angleDeg)-Math.sin(rad*la)*Math.sin(decl))/
        (Math.cos(rad*la)*Math.cos(decl));
 }
 function haDefined157(la,angleDeg){
  var c=haCos157(la,angleDeg);
  return c>=-1&&c<=1;
 }
 function hourAngleAt157(la,angleDeg){
  return Math.acos(Math.max(-1,Math.min(1,
   haCos157(la,angleDeg))))/rad/15;
 }
 function asrAngle157(la){
  return Math.atan(1/(1+Math.tan(Math.abs(rad*la-decl))))/rad;
 }
 var nearest157=(lat<0?-48.5:48.5);
 var latF157=haDefined157(lat,-18.5)?lat:nearest157;
 var latS157=haDefined157(lat,-0.833)?lat:nearest157;
 var latA157=haDefined157(lat,asrAngle157(lat))?lat:nearest157;
 var fajrUtc=noonUtc-hourAngleAt157(latF157,-18.5);
 var sunriseUtc=noonUtc-hourAngleAt157(latS157,-0.833);
 var maghribUtc=noonUtc+hourAngleAt157(latS157,-0.833);
 var asrUtc=noonUtc+hourAngleAt157(latA157,asrAngle157(latA157));
 if(!(fajrUtc<sunriseUtc&&sunriseUtc<noonUtc&&
      noonUtc<asrUtc&&asrUtc<maghribUtc)){
  fajrUtc=noonUtc-hourAngleAt157(nearest157,-18.5);
  sunriseUtc=noonUtc-hourAngleAt157(nearest157,-0.833);
  maghribUtc=noonUtc+hourAngleAt157(nearest157,-0.833);
  asrUtc=noonUtc+hourAngleAt157(nearest157,
   asrAngle157(nearest157));
 }
 var utcHours={
  fajr:fajrUtc,                            /* Umm al-Qura */
  sunrise:sunriseUtc,
  dhuhr:noonUtc,
  asr:asrUtc,
  maghrib:maghribUtc
 };
 var ramadan=isRamadan157(date);
 var utcMidnight=Date.UTC(y,mo,d);
 var out={source:'js',ramadan:ramadan,epochMs:{},
  equationOfTimeMinutes:eqTime};
 PRAYER_KEYS157.forEach(function(k){
  if(k==='isha')return;
  var instant=utcMidnight+utcHours[k]*3600000;
  /* ceil to the adhan minute; sunrise floored (end of Fajr),
     the same convention as the native bridge */
  var epoch=(k==='sunrise')?Math.floor(instant/60000)*60000
   :Math.ceil(instant/60000-1e-9)*60000;
  out.epochMs[k]=epoch;
  out[k+'EpochMs']=epoch;
  /* wall minutes with the offset in force at THIS prayer,
     normalised 0..1439 like native (ordering/countdown use
     epochMs, never these) */
  out[k]=normWall157(Math.round((epoch-utcMidnight)/60000)
   -new Date(epoch).getTimezoneOffset());
 });
 /* Isha is Maghrib+90 elapsed minutes, +120 in Ramadan
    (Umm al-Qura): elapsed, so a DST jump between Maghrib and
    Isha cannot stretch or shrink the interval. */
 var ishaEpoch=out.epochMs.maghrib+(ramadan?120:90)*60000;
 out.epochMs.isha=ishaEpoch;
 out.ishaEpochMs=ishaEpoch;
 out.isha=normWall157(Math.round((ishaEpoch-utcMidnight)/60000)
  -new Date(ishaEpoch).getTimezoneOffset());
 out.tzOffsetMinutes=-new Date(out.epochMs.dhuhr).getTimezoneOffset();
 return out;
}
var bridgeCache157={key:'',value:null,at:0};
function bridgePrayer157(lat,lon,date){
 date=date||new Date();
 var now=new Date();
 if(date.getFullYear()!==now.getFullYear()||
    date.getMonth()!==now.getMonth()||
    date.getDate()!==now.getDate())
  return null; /* bridge contract is today only */
 var fn=null,owner=null;
 if(window.Bridge&&typeof Bridge.getPrayerTimesJson==='function'){
  fn=Bridge.getPrayerTimesJson;owner=window.Bridge;
 }else if(window.Android&&
    typeof Android.getPrayerTimesJson==='function'){
  fn=Android.getPrayerTimesJson;owner=window.Android;
 }
 if(!fn)return null;
 if(!isValidLocation157(lat,lon))return null;
 var key=date.getFullYear()+'-'+date.getMonth()+'-'+date.getDate()+
  '|'+lat.toFixed(3)+'|'+lon.toFixed(3);
 if(bridgeCache157.key===key&&Date.now()-bridgeCache157.at<60000)
  return bridgeCache157.value;
 try{
  var raw=fn.call(owner,lat,lon);
  var obj=(typeof raw==='string')?JSON.parse(raw):raw;
  if(!obj)return null;
  /* v161: native refusal is explicit - surface it, do not fall
     back to JS times for a location that does not exist */
  if(obj.error==='invalid-location')
   return {error:'invalid-location',source:'native'};
  var out={source:'native',ramadan:isRamadan157(date),nextRaw:obj.next};
  /* v162 audit-2: a WALL-clock order break never rejects the
     native payload. At high latitude / far from the zone,
     Isha falls past midnight and its normalised wall minute
     (00:30 = 30) is smaller than Maghrib's (23:40) - the old
     fajr<...<isha wall test threw the whole native payload
     away and displayed JS-fallback times that disagree with
     the adhan. Display and countdown come from the native
     EPOCH always; wall minutes are derived from the epoch.
     Only an EPOCH order break (absolute instants disordered)
     is implausible. Numbers must be numbers (no coercion). */
  var wall={},epochs={},haveEpochs=0;
  for(var i=0;i<PRAYER_KEYS157.length;i++){
   var k=PRAYER_KEYS157[i],v=obj[k];
   if(typeof v!=='number'||!isFinite(v)||Math.abs(v)>2880)
    return null;
   wall[k]=normWall157(Math.ceil(v-1e-9));
   var ev=obj[k+'EpochMs'];
   if(typeof ev==='number'&&isFinite(ev)&&ev>0){
    epochs[k]=ev;haveEpochs++;
   }
  }
  out.epochMs={};
  if(haveEpochs===PRAYER_KEYS157.length){
   for(var j=1;j<PRAYER_KEYS157.length;j++)
    if(!(epochs[PRAYER_KEYS157[j-1]]<epochs[PRAYER_KEYS157[j]]))
     return null; /* disordered absolute instants: JS fallback */
   PRAYER_KEYS157.forEach(function(k2){
    out.epochMs[k2]=epochs[k2];
    out[k2+'EpochMs']=epochs[k2];
    out[k2]=wallOfEpoch157(epochs[k2]); /* display from epoch */
   });
  }else{
   /* legacy payload without epochs: accept it (wall wrap and
      all) and reconstruct monotonic instants from the wall
      minutes so next/countdown stay wrap-aware */
   var anchor=new Date(date.getFullYear(),date.getMonth(),
    date.getDate()).getTime();
   var prev=-Infinity;
   PRAYER_KEYS157.forEach(function(k3){
    out[k3]=wall[k3];
    var ep=anchor+wall[k3]*60000;
    while(ep<=prev)ep+=86400000;
    out.epochMs[k3]=ep;out[k3+'EpochMs']=ep;prev=ep;
   });
  }
  if(typeof obj.tomorrowFajrEpochMs==='number'&&
     isFinite(obj.tomorrowFajrEpochMs)&&
     obj.tomorrowFajrEpochMs>0){
   out.tomorrowFajrEpochMs=obj.tomorrowFajrEpochMs;
   out.tomorrowFajr=wallOfEpoch157(obj.tomorrowFajrEpochMs);
  }else if(typeof obj.tomorrowFajr==='number'&&
     isFinite(obj.tomorrowFajr))
   out.tomorrowFajr=normWall157(obj.tomorrowFajr);
  bridgeCache157={key:key,value:out,at:Date.now()};
  return out;
 }catch(e){return null}
}
function prayerTimes157(lat,lon,date){
 if(!isValidLocation157(lat,lon))
  return {error:'invalid-location',source:'js'};
 var b=bridgePrayer157(lat,lon,date);
 if(b&&b.error)return b;
 return b||prayerCalc157(lat,lon,date);
}
var INVALID_LOCATION_MSG157=
 '⚠️ الموقع غير صالح، فلا يمكن حساب مواقيت الصلاة. '+
 'حدّد موقعك الصحيح من «موقعي» ثم حاول مجددًا.';
/* legacy shape kept: [[name, hours], ...] for any old caller */
window.prayerTimes=function(lat,lon,date){
 var t=prayerTimes157(lat,lon,date||new Date());
 if(t.error)return PRAYER_KEYS157.map(function(k){
  return [PRAYER_NAMES157[k],NaN]});
 return PRAYER_KEYS157.map(function(k){
  return [PRAYER_NAMES157[k],t[k]/60]});
};
function fmtMinutes157(min){
 min=((min%1440)+1440)%1440;
 var h=Math.floor(min/60),m=min%60;
 return (h<10?'0':'')+h+':'+(m<10?'0':'')+m;
}
/* display + countdown from the SAME minutes object; DOM is
   written only when the string actually changes (the old code
   rewrote innerHTML every second) */
var prayerDomCache157={};
function writeIfChanged157(id,value,isHTML){
 if(prayerDomCache157[id]===value)return;
 prayerDomCache157[id]=value;
 var e=el(id);if(!e)return;
 if(isHTML)e.innerHTML=value;else e.textContent=value;
}
window.drawPrayers=function(){
 try{
  var now=new Date();
  /* v162: lat/lon 0 is a real place; a stored-but-invalid
     pair is an explicit invalid state, NEVER swapped for
     Jazan. The announced Jazan default applies only on
     complete absence (both missing, first run - boot in
     index.html normally materialises it with locDefault). */
  var absent157=function(v){
   return v===undefined||v===null||v===''};
  var lat,lon;
  if(typeof S==='undefined'||(absent157(S.lat)&&
     absent157(S.lon)&&!S.locInvalid)){lat=16.89;lon=42.55}
  else if(isValidLocation157(S.lat,S.lon)){
   /* a valid numeric pair is authoritative: a locInvalid
      flag left over from before an import/sync that brought
      this location is stale and clears itself */
   lat=S.lat;lon=S.lon;
   if(S.locInvalid){
    S.locInvalid=false;
    try{if(typeof save==='function')save()}catch(e){}
    var ln157=el('locName');
    if(ln157)ln157.textContent=S.locDefault
     ?'(جازان افتراضيًا)':'(موقعك)';
   }
  }
  else{
   /* absent one side, boolean/string/out-of-range: explicit
      invalid, never coerced, never Jazan */
   lat=NaN;lon=NaN; /* -> invalid-location below */
  }
  var t=prayerTimes157(lat,lon,now);
  var en0=(typeof S!=='undefined'&&S.lang82==='en');
  if(t.error==='invalid-location'){
   var msg=en0?'Invalid location: prayer times cannot be '+
    'calculated. Set your correct location and try again.'
    :INVALID_LOCATION_MSG157;
   writeIfChanged157('nextPrayer',msg,false);
   writeIfChanged157('nextPrayer2',msg,false);
   writeIfChanged157('pCount','',false);
   writeIfChanged157('pCount2','',false);
   writeIfChanged157('prayers','',true);
   writeIfChanged157('prayers2','',true);
   return;
  }
  var nowMin=now.getHours()*60+now.getMinutes()+
   now.getSeconds()/60;
  var nextKey=null;
  for(var i=0;i<PRAYER_KEYS157.length;i++){
   var k=PRAYER_KEYS157[i];
   if(k==='sunrise')continue;
   /* v161: pick the next prayer by absolute instant when the
      bridge/fallback supplied epochs - wall minutes repeat in
      the fall-back hour and skip in the spring-forward gap */
   if(t.epochMs&&isFinite(t.epochMs[k])){
    if(t.epochMs[k]>now.getTime()){nextKey=k;break}
   }else if(t[k]>nowMin){nextKey=k;break}
  }
  /* render in the UI language directly: rewriting Arabic
     names every minute only to have the language observer
     translate them back is mutation churn */
  var en=(typeof S!=='undefined'&&S.lang82==='en');
  var names=en?{fajr:'Fajr',sunrise:'Sunrise',dhuhr:'Dhuhr',
   asr:'Asr',maghrib:'Maghrib',isha:'Isha'}:PRAYER_NAMES157;
  var remainSec,nextTxt,nextIdx;
  if(nextKey){
   nextIdx=PRAYER_KEYS157.indexOf(nextKey);
   /* v161: countdown from the absolute instant, never a
      wall-clock difference (DST-transition night) */
   remainSec=(t.epochMs&&isFinite(t.epochMs[nextKey]))
    ?(t.epochMs[nextKey]-now.getTime())/1000
    :(t[nextKey]-nowMin)*60;
   nextTxt=(en?'Next prayer: ':'الصلاة القادمة: ')+
    names[nextKey]+' — '+fmtMinutes157(t[nextKey]);
  }else{
   /* v161: tomorrow by calendar date at local noon - now+24h
      lands on the day AFTER tomorrow across spring-forward,
      and the countdown subtracts epoch millis, so the DST
      hour is neither lost nor double-counted */
   var tom=new Date(now.getFullYear(),now.getMonth(),
    now.getDate()+1,12);
   var tomT=prayerTimes157(lat,lon,tom);
   nextIdx=0;
   var tfEpoch=(t.tomorrowFajrEpochMs!=null)
    ?t.tomorrowFajrEpochMs
    :(tomT.epochMs?tomT.epochMs.fajr:null);
   /* display from the epoch too, not a wall minute that may
      have wrapped past midnight */
   var tf=isFinite(tfEpoch)?wallOfEpoch157(tfEpoch)
    :(t.tomorrowFajr!=null)?t.tomorrowFajr:tomT.fajr;
   remainSec=isFinite(tfEpoch)
    ?(tfEpoch-now.getTime())/1000
    :(1440-nowMin+tf)*60;
   nextTxt=(en?'Next prayer: Fajr — ':'الصلاة القادمة: الفجر — ')+
    fmtMinutes157(tf)+(en?' (tomorrow)':' (غدًا)');
  }
  var cells=PRAYER_KEYS157.map(function(k2,i2){
   return '<div class="pcell'+(i2===nextIdx?' next':'')+
    '"><div class="pn">'+names[k2]+
    '</div><div class="pt">'+fmtMinutes157(t[k2])+'</div></div>';
  }).join('');
  var rs=Math.max(0,Math.floor(remainSec));
  var cd=String(Math.floor(rs/3600)).padStart(2,'0')+':'+
   String(Math.floor(rs%3600/60)).padStart(2,'0')+':'+
   String(rs%60).padStart(2,'0');
  var clk=String(now.getHours()).padStart(2,'0')+':'+
   String(now.getMinutes()).padStart(2,'0')+':'+
   String(now.getSeconds()).padStart(2,'0');
  writeIfChanged157('prayers',cells,true);
  writeIfChanged157('prayers2',cells,true);
  writeIfChanged157('nextPrayer',nextTxt,false);
  writeIfChanged157('nextPrayer2',nextTxt,false);
  writeIfChanged157('pCount',(en?'Remaining ':'المتبقي ')+cd,false);
  writeIfChanged157('pCount2',(en?'Remaining ':'المتبقي ')+cd,false);
  writeIfChanged157('pClock',clk,false);
  writeIfChanged157('pClock2',clk,false);
 }catch(e){}
};

/* ==================================================================
   3) TASMEE SESSION TOKEN: stale/foreign events are rejected
   ================================================================== */
var tasmeeGen157=0,tasmeeRejected157=0;
function mintTasmeeSession157(){
 tasmeeGen157++;
 try{
  if(typeof TS!=='undefined'&&TS){
   TS.session157=tasmeeGen157;
   TS.sessionKey157=TS.s+':'+TS.from+'-'+TS.to+'#'+tasmeeGen157;
   TS._dead157=false;TS._ev157=null;
  }
 }catch(e){}
 return tasmeeGen157;
}
function currentTasmee157(){
 try{return (typeof TS!=='undefined'&&TS)?TS:null}catch(e){return null}
}
function normWord157(w){
 var s=String(w||'');
 if(typeof normAr==='function')return normAr(s);
 return s.replace(/[ً-ٰٟۖ-ۭـ]/g,'').trim();
}
function expectedWords157(ts){
 var out=[];
 try{
  for(var ai=ts.from;ai<=ts.to;ai++){
   var words=(typeof tasmeeWords==='function')
    ?tasmeeWords(ai):[];
   out.push(words.map(normWord157));
  }
 }catch(e){}
 return out;
}
/* heard text must plausibly be THIS range: longest common
   subsequence of heard tokens inside the expected token stream.
   A foreign surah's phrase scores near zero and is rejected;
   a real recitation with errors still scores high. */
function heardBelongs157(ts,heardText){
 /* v160: was an O(heard x range) LCS over the whole range on
    EVERY event - a Baqara-sized range froze 7.6-10.8s per event,
    and reading Al-Fatiha 3x for correction scored <0.5 and was
    rejected. Now: last 80 heard tokens vs the expected token
    SET (cached per session), O(80). Repetition stays accepted;
    a foreign surah still scores near zero. The strict native
    session token (patch160) is the primary guard. */
 var heard=String(heardText||'').trim().split(/\s+/)
  .map(normWord157).filter(Boolean);
 if(heard.length<3)return true;
 if(!ts._expSet160){
  var set={};
  expectedWords157(ts).forEach(function(ws){
   ws.forEach(function(w){set[w]=1})});
  ts._expSet160=set;
 }
 var win=heard.slice(-80),hit=0;
 for(var i=0;i<win.length;i++)if(ts._expSet160[win[i]])hit++;
 if(hit/win.length>=0.5)return true;
 /* v164 (Mohamed, Al-Fatiha on device): the native readable
    text glues each ayah into ONE token with no spaces
    («الحمدللهربالعالمين»), so token matching scored 0 once
    three ayah-segments had accumulated and EVERY later
    progress event was rejected - the session froze after
    ayah 2, the last provisional verdict (العالمين red) stuck,
    and later ayahs stayed hidden. Glued-aware fallback:
    expected words found inside the glued heard string cover
    at least half of it. Foreign spaced speech still fails. */
 var glued=win.join('');
 if(glued.length>=6){
  var covered=0,seen={};
  Object.keys(ts._expSet160).forEach(function(w){
   if(w.length>=3&&!seen[w]&&glued.indexOf(w)>=0){
    seen[w]=1;covered+=w.length;}});
  if(covered>=glued.length*0.5)return true;
 }
 return false;
}
function acceptGolden157(data){
 var ts=currentTasmee157();
 if(!ts||!data)return false;
 if(ts._dead157)return false;
 /* a session created outside startTasmee (tests, restore) is
    adopted once, bound to its surah+range, then enforced */
 if(!ts.session157)mintTasmeeSession157();
 var token=(data.session157!=null)?data.session157
  :(data.session!=null)?data.session
  :(data.sessionId!=null)?data.sessionId
  :(data.token!=null)?data.token:null;
 if(token!==null&&+token!==ts.session157)return false;
 var surah=(data.surah!=null)?data.surah
  :(data.s!=null)?data.s:null;
 if(surah!==null&&+surah!==+ts.s)return false;
 if(data.from!=null&&+data.from!==+ts.from)return false;
 if(data.to!=null&&+data.to!==+ts.to)return false;
 if(typeof data.engineEvents==='number'&&
    typeof ts._ev157==='number'&&data.engineEvents<ts._ev157)
  return false; /* an older snapshot than one already applied */
 if(data.ayahs){
  if(!Array.isArray(data.ayahs))return false;
  if(data.ayahs.length!==ts.to-ts.from+1)return false;
  var exp=expectedWords157(ts);
  for(var x=0;x<data.ayahs.length;x++){
   var ay=data.ayahs[x];
   if(ay.n!=null&&+ay.n!==ts.from+x)return false;
   if(!ay.words||!Array.isArray(ay.words))return false;
   if(exp[x]&&exp[x].length&&ay.words.length!==exp[x].length)
    return false;
   for(var wi=0;wi<ay.words.length;wi++){
    var t=ay.words[wi]&&ay.words[wi].t;
    if(t&&exp[x]&&exp[x][wi]&&
       normWord157(t)!==exp[x][wi])
     return false; /* foreign session's words */
   }
  }
 }
 /* v165: heard text never gates progress (Mohamed Fatiha
    freeze). Token + surah/range + word structure above are
    the guard; readable text is display only. */
 if(typeof data.engineEvents==='number')
  ts._ev157=data.engineEvents;
 return true;
}
if(typeof window.startTasmee==='function'){
 var prevStartTasmee157=window.startTasmee;
 window.startTasmee=function(){
  var r=prevStartTasmee157.apply(this,arguments);
  mintTasmeeSession157();
  return r;
 };
}
if(typeof window.startGoldenSession==='function'){
 var prevStartGolden157=window.startGoldenSession;
 window.startGoldenSession=function(){
  mintTasmeeSession157(); /* every mic start = new generation */
  return prevStartGolden157.apply(this,arguments);
 };
}
if(typeof window.onGoldenProgress==='function'){
 var prevGoldenProgress157=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  if(!acceptGolden157(data)){tasmeeRejected157++;return}
  return prevGoldenProgress157.apply(this,arguments);
 };
}
['onGoldenListening','onEngineEnded','onGoldenError']
 .forEach(function(fn){
  if(typeof window[fn]!=='function')return;
  var prev=window[fn];
  window[fn]=function(){
   var ts=currentTasmee157();
   if(ts&&ts._dead157){tasmeeRejected157++;return}
   var token=arguments[1];
   if(ts&&token!=null&&ts.session157&&
      +token!==ts.session157){tasmeeRejected157++;return}
   return prev.apply(this,arguments);
  };
 });
if(typeof window.tasmeeBackHome==='function'){
 var prevBackHome157=window.tasmeeBackHome;
 window.tasmeeBackHome=function(){
  var r=prevBackHome157.apply(this,arguments);
  var ts=currentTasmee157();
  if(ts){ts._dead157=true;tasmeeGen157++}
  return r;
 };
}
/* legacy speech events obey the same dead-session rule */
['onSpeechPartial','handleSpeechFinal'].forEach(function(fn){
 if(typeof window[fn]!=='function')return;
 var prev=window[fn];
 window[fn]=function(){
  var ts=currentTasmee157();
  var auto=false;
  try{auto=!!(typeof AUTO!=='undefined'&&AUTO.on)}catch(e){}
  if(ts&&ts._dead157&&!auto){tasmeeRejected157++;return}
  return prev.apply(this,arguments);
 };
});

/* ==================================================================
   4) NOTIFICATION ROUTING: stored target/type, then priorities
   ================================================================== */
function normNotif157(s){
 return String(s||'')
  .replace(/[ً-ٰٟۖ-ۭـ]/g,'')
  .replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
  .replace(/\s+/g,' ').trim();
}
function validTarget157(t){
 t=String(t||'');
 return /^(dhikr:|azkar:|surah:)/.test(t)||
  ['wird','tasbeeh','adhan','settings','profile','hadith',
   'reader','mushaf','tools','tasmee','azkar'].indexOf(t)>=0;
}
function targetForNotif157(title,body,entry){
 entry=entry||{};
 /* 1) an explicit stored target always wins over any wording */
 var stored=entry.target||entry.openTarget||entry.route||'';
 if(validTarget157(stored))return String(stored);
 var T=normNotif157(title),B=normNotif157(body);
 var type=String(entry.type||entry.kind||'');
 /* 2) stored type (NotifLog types), title breaks its ties */
 if(type==='prayer_check')return 'profile';
 if(type==='wird_warn')return 'wird';
 if(type==='adhan'||type==='fajr_alarm')return 'adhan';
 if(type==='habit_morning')return 'azkar:أذكار الصباح';
 if(type==='habit_evening'){
  if(/تبقي من وردك|تبقى من وردك/.test(T))return 'profile';
  return 'azkar:أذكار المساء';
 }
 if(type==='friday'){
  if(/الكهف/.test(T))return 'surah:18';
  return 'dhikr:salawat';
 }
 if(type==='periodic'){
  if(/حديث/.test(T))return 'azkar:أحاديث';
  if(/استغفر/.test(T))return 'dhikr:istighfar';
  if(/صل علي النبي|الصلاه علي النبي/.test(T))return 'dhikr:salawat';
  return 'tasbeeh';
 }
 /* 3) title before body, specific before generic. A hadith
    whose BODY says «صلى الله عليه وسلم» is still a hadith;
    «تبقّى من وردك» listing morning azkar in its body is still
    the profile habits list. */
 if(/حديث نبوي|^📜 حديث|حديث/.test(T))return 'azkar:أحاديث';
 if(/تبقي من وردك|تبقى من وردك/.test(T))return 'profile';
 if(/هل صليت/.test(T))return 'profile';
 if(/اذكار الصباح/.test(T))return 'azkar:أذكار الصباح';
 if(/اذكار المساء/.test(T))return 'azkar:أذكار المساء';
 if(/اذكار النوم/.test(T))return 'azkar:أذكار النوم';
 if(/سورة الكهف|الكهف/.test(T))return 'surah:18';
 if(/وردك اليوم لم يكتمل|وردك.*لم يكتمل/.test(T))return 'wird';
 if(/منبه الفجر|حان وقت الفجر/.test(T))return 'adhan';
 if(/حان وقت|الاذان|اذان/.test(T))return 'adhan';
 if(/صل علي النبي|الصلاه علي النبي/.test(T))return 'dhikr:salawat';
 if(/استغفر|الاستغفار/.test(T))return 'dhikr:istighfar';
 if(/تذكره/.test(T))return 'tasbeeh';
 if(/وردك|الورد/.test(T))return 'wird';
 /* 4) body only when the title said nothing recognisable */
 if(/حديث نبوي/.test(B))return 'azkar:أحاديث';
 if(/تبقي من وردك|تبقى من وردك/.test(B))return 'profile';
 if(/هل صليت/.test(B))return 'profile';
 if(/اذكار الصباح/.test(B))return 'azkar:أذكار الصباح';
 if(/اذكار المساء/.test(B))return 'azkar:أذكار المساء';
 if(/سورة الكهف/.test(B))return 'surah:18';
 return 'profile';
}
function route157(target){
 target=String(target||'');
 try{
  if(target.indexOf('dhikr:')===0){
   if(typeof show==='function')show('tasbeeh');
   if(typeof openDhikr==='function')openDhikr(target.slice(6));
   return true;
  }
  if(target==='hadith'||target==='azkar:أحاديث'){
   if(typeof show==='function')show('azkar');
   if(typeof azOpen==='function')azOpen('أحاديث');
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
   /* openOnWird145 is a patch145 closure, exposed as
      __v145.openOnWird; the bare name never existed globally */
   if(window.__v145&&typeof __v145.openOnWird==='function')
    __v145.openOnWird();
   else if(typeof show==='function')show('reader');
   return true;
  }
  if(target==='tasbeeh'){
   if(typeof show==='function')show('tasbeeh');
   if(typeof drawDhikrList==='function')drawDhikrList();
   return true;
  }
  if(target==='adhan'){
   /* v162: adhan/iqama/prayer/Fajr live in Tools (v158
      organisation) - EVERY route lands there, including this
      local route157 the bell closure calls directly. It used
      to send adhan to Settings, bypassing patch158. */
   if(typeof show==='function')show('tools');
   if(typeof organize158==='function')organize158();
   else organize157();
   setTimeout(function(){
    var c=el('adhanCard97');
    if(c&&c.scrollIntoView)c.scrollIntoView({block:'start'});
   },350);
   return true;
  }
  if(target==='settings'){
   if(typeof show==='function')show('settings');
   organize157();
   return true;
  }
  if(target==='profile'||target==='tools'||target==='tasmee'){
   if(typeof show==='function')show(target);
   return true;
  }
  if(target==='reader'||target==='mushaf'){
   if(typeof show==='function')show('reader');
   return true;
  }
  if(target==='azkar'){
   if(typeof show==='function')show('azkar');
   return true;
  }
 }catch(e){}
 return false;
}
/* real true/false for the caller (native): known target
   accepted (queued while cold-starting), else refused */
function knownTarget157(target){
 target=String(target||'');
 if(target.indexOf('dhikr:')===0)return target.length>6;
 if(target.indexOf('azkar:')===0)return target.length>6;
 if(target.indexOf('surah:')===0){
  var n=+target.slice(6);
  return n>=1&&n<=114&&String(n)===target.slice(6);
 }
 return ['hadith','wird','tasbeeh','adhan','settings',
  'profile','tools','tasmee','reader','mushaf','azkar']
  .indexOf(target)>=0;
}
function openTarget157(target){
 if(!knownTarget157(target))return false;
 var tries=0;
 return (function attempt(){
  tries++;
  var ready=typeof show==='function'&&
   (String(target).indexOf('dhikr:')!==0||
    typeof openDhikr==='function')&&
   (String(target).indexOf('azkar:')!==0||
    typeof azOpen==='function');
  if(ready||tries>20)return route157(target);
  setTimeout(attempt,300);
  return true; /* known target, queued for the retry */
 })();
}
window.openTarget157=openTarget157;
window.openTarget156=openTarget157; /* native calls this name */
window.targetForNotif157=targetForNotif157;
/* stored bell entries, same merge/sort the list itself uses,
   so data-idx maps to the entry with its type/target */
function storedNotifs157(){
 var list=[];
 try{
  if(window.Android&&Android.getNotificationLog){
   var parsed=JSON.parse(Android.getNotificationLog()||'[]');
   if(Array.isArray(parsed))list=parsed;
  }
 }catch(e){}
 try{
  var local=JSON.parse(
   localStorage.getItem('bayanNotifications')||'[]');
  if(Array.isArray(local))list=list.concat(local);
 }catch(e){}
 var seen={};
 list=list.filter(function(x){
  if(!x)return false;
  var k=(x.ts||'')+'|'+(x.title||'')+'|'+(x.body||'');
  if(seen[k])return false;seen[k]=1;return true;
 });
 list.sort(function(a,b){return (b.ts||0)-(a.ts||0)});
 return list.slice(0,200);
}
/* the bell button calls openNotifications81; the v92 function
   itself is an index.html closure and was never on window
   (patch156 wrapped the missing name, so its bell routing
   never installed). Wrap the real entry point. */
var prevOpenNotif157=(typeof window.openNotifications81==='function')
 ?window.openNotifications81
 :(typeof window.openNotifications92==='function')
  ?window.openNotifications92:null;
if(prevOpenNotif157){
 window.openNotifications92=function(){
  var r=prevOpenNotif157.apply(this,arguments);
  var entries=storedNotifs157();
  document.querySelectorAll('.notifwrap88').forEach(function(wrap){
   if(wrap.__route157)return;wrap.__route157=true;
   var downX=null;
   wrap.addEventListener('pointerdown',function(e){
    downX=e.clientX;
   },true);
   /* capture on the wrapper: runs before patch156's item
      handler, whose title/body routing this replaces */
   wrap.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('button'))return;
    if(downX!==null&&Math.abs(e.clientX-downX)>12)return;
    e.stopPropagation();e.preventDefault();
    var item=wrap.querySelector('.notifslide88');
    var b=item&&item.querySelector('b');
    var p=item&&item.querySelector('p');
    var entry=entries[+wrap.dataset.idx]||{};
    var target=targetForNotif157(
     entry.title||(b?b.textContent:''),
     entry.body||(p?p.textContent:''),entry);
    if(typeof closeModal==='function')closeModal();
    /* v162: go through the CURRENT window router (patch158's
       Tools routing), never this closure's local copy - a
       later alias of window.openTarget157 cannot reach a
       direct local call. route157 itself also lands adhan
       in Tools now, so both paths agree. */
    if(typeof window.openTarget156==='function')
     window.openTarget156(target);
    else openTarget157(target);
   },true);
  });
  return r;
 };
 window.openNotifications81=window.openNotifications92;
}

/* ==================================================================
   5) BACK: one stack, fixed mushaf root, never exits, no ping-pong
   ================================================================== */
var SECTIONS157=['reader','tasmee','azkar','tasbeeh','profile',
 'tools','settings'];
function currentSection157(){
 for(var i=0;i<SECTIONS157.length;i++){
  var s=el('pg-'+SECTIONS157[i]);
  if(s&&!s.classList.contains('hidden'))return SECTIONS157[i];
 }
 return 'reader';
}
var navStack157=['reader'],navBack157=false;
(function(){
 var cur=currentSection157();
 if(cur!=='reader')navStack157=['reader',cur];
})();
if(typeof window.show==='function'){
 var prevShow157=window.show;
 window.show=function(p){
  var dest=(p==='mushaf')?'reader':p;
  var snapshot=navStack157.slice();
  if(!navBack157&&SECTIONS157.indexOf(dest)>=0){
   var at=navStack157.indexOf(dest);
   if(at>=0){
    /* revisiting a section already in the stack truncates to
       it: A->B->A leaves [A], so back can never bounce A<->B */
    navStack157=navStack157.slice(0,at+1);
   }else{
    navStack157.push(dest);
    if(navStack157.length>30)
     navStack157=['reader'].concat(navStack157.slice(-29));
   }
  }
  var r;
  try{r=prevShow157.apply(this,arguments)}
  catch(e){navStack157=snapshot;throw e}
  if(dest==='settings')organize157();
  return r;
 };
}
function goSection157(dest){
 navBack157=true;
 try{window.show(dest)}finally{navBack157=false}
}
window.handleBack=function(){
 var modal=el('modal');
 if(modal&&!modal.classList.contains('hidden')){
  if(typeof closeModal==='function')closeModal();
  return true;
 }
 var dr=el('indexDrawer');
 if(dr&&dr.classList.contains('open')){
  if(typeof closeDrawer==='function')closeDrawer();
  return true;
 }
 if(document.body.classList.contains('elderly-on')){
  if(typeof exitElderly==='function')exitElderly();
  return true;
 }
 var counter=el('dhikrCounter');
 if(counter&&!counter.classList.contains('hidden')&&
    currentSection157()==='tasbeeh'){
  if(typeof closeDhikr==='function')closeDhikr();
  return true;
 }
 var tsEl=el('tasmeeSession');
 if(tsEl&&!tsEl.classList.contains('hidden')&&
    currentSection157()==='tasmee'){
  if(typeof tasmeeBackHome==='function')tasmeeBackHome();
  return true;
 }
 if(currentSection157()==='azkar'&&
    window.__azView&&window.__azView!=='home'){
  if(typeof azHome==='function')azHome();
  return true;
 }
 if(document.body.classList.contains('bars-on')){
  document.body.classList.remove('bars-on');
  return true;
 }
 /* walk the one stack down to the mushaf root, then stay */
 var cur=currentSection157();
 var at=navStack157.lastIndexOf(cur);
 if(at>=0)navStack157=navStack157.slice(0,at+1);
 else navStack157=['reader',cur];
 if(navStack157.length>1){
  navStack157.pop();
  goSection157(navStack157[navStack157.length-1]);
  return true;
 }
 if(cur!=='reader'){
  navStack157=['reader'];
  goSection157('reader');
  return true;
 }
 navStack157=['reader'];
 return true; /* at the root: handled, never exits the app */
};

/* ==================================================================
   6) EDGE TAP + LOSSLESS RAPID FLIPS
   ================================================================== */
var flipPending157=0,flipUntil157=0,flipTimer157=null,
    flipsExecuted157=0;
function flipMode157(){
 return !(window.pageMode&&pageMode()==='scroll');
}
function executeFlip157(prev,steps){
 /* merged jump: the clone animates by ONE page width in the
    right direction while the page itself lands on the target;
    no blank page, no 19-screen-wide clone flight */
 var sign=steps>0?1:-1;
 var pages=steps;
 if(document.body.classList.contains('spread142')&&
    Math.abs(steps)>1)
  pages=steps*2; /* a spread flip is two printed pages */
 var fc=window.flipClone;
 window.flipClone=function(){return fc&&fc(sign)};
 try{prev(pages)}finally{window.flipClone=fc}
 flipsExecuted157+=Math.abs(steps);
 flipUntil157=Date.now()+390;
}
function flushFlips157(prev){
 flipTimer157=null;
 if(!flipPending157)return;
 var steps=flipPending157;flipPending157=0;
 executeFlip157(prev,steps);
 if(flipPending157&&!flipTimer157)
  flipTimer157=setTimeout(function(){flushFlips157(prev)},390);
}
if(typeof window.pageNav==='function'){
 var prevPageNav157=window.pageNav;
 window.pageNav=function(d){
  d=+d||0;
  if(!d)return;
  /* drag-settle completion and vertical mode pass straight
     through: the drag already animated, vertical has no queue */
  if(window.__rollSettling||!flipMode157())
   return prevPageNav157(d);
  var now=Date.now();
  if(now<flipUntil157||flipTimer157){
   flipPending157+=d; /* no cap: every request is kept */
   if(!flipTimer157)
    flipTimer157=setTimeout(function(){
     flushFlips157(prevPageNav157);
    },Math.max(0,flipUntil157-now));
   return;
  }
  var sign=d>0?1:-1;
  executeFlip157(prevPageNav157,sign);
  var rest=d-sign;
  if(rest){
   flipPending157+=rest;
   flipTimer157=setTimeout(function(){
    flushFlips157(prevPageNav157);
   },390);
  }
 };
}
/* cancelling the v151 motion queue also cancels ours, so a
   settled/reset state never leaves a stale queued flip behind */
if(window.__v151&&typeof __v151.cancelMotionQueue==='function'){
 var prevCancel157=__v151.cancelMotionQueue;
 __v151.cancelMotionQueue=function(){
  flipPending157=0;flipUntil157=0;
  if(flipTimer157){clearTimeout(flipTimer157);
   flipTimer157=null}
  return prevCancel157.apply(this,arguments)};
}
/* narrow-edge classifier, pure for testing */
function edgeSide157(x,y,rect){
 if(!rect||!rect.width)return 0;
 var edgeW=Math.min(46,Math.max(28,rect.width*0.09));
 if(y<rect.top+40||y>rect.bottom-40)return 0;
 if(x>=rect.left&&x<rect.left+edgeW)return 1;   /* left = next */
 if(x<=rect.right&&x>rect.right-edgeW)return -1; /* right = prev */
 return 0;
}
var edgeTouch157=null,edgeFlipAt157=0,edgeFlipXY157=null;
function edgeRect157(){
 var spread=document.body.classList.contains('spread142')
  ?el('spread142'):null;
 var mp=spread||el('mPage');
 return mp?mp.getBoundingClientRect():null;
}
function edgeTargetOk157(t){
 if(!t||!t.closest)return false;
 if(t.closest('button,input,select,textarea,a,#rollbar,nav,'+
    'header,.modal,#indexDrawer'))return false;
 return !!(t.closest('#mPage')||t.closest('#spread142'));
}
function doEdgeFlip157(side,x,y){
 edgeFlipAt157=Date.now();edgeFlipXY157=[x,y];
 if(typeof pageNav==='function')pageNav(side);
}
window.addEventListener('touchstart',function(e){
 edgeTouch157=null;
 if(e.touches.length!==1||!flipMode157())return;
 if(currentSection157()!=='reader')return;
 if(!edgeTargetOk157(e.target))return;
 var t=e.touches[0];
 var side=edgeSide157(t.clientX,t.clientY,edgeRect157());
 if(!side)return;
 edgeTouch157={x:t.clientX,y:t.clientY,side:side,at:Date.now()};
},{passive:true,capture:true});
window.addEventListener('touchend',function(e){
 if(!edgeTouch157)return;
 var start=edgeTouch157;edgeTouch157=null;
 var t=e.changedTouches&&e.changedTouches[0];
 if(!t)return;
 var dx=t.clientX-start.x,dy=t.clientY-start.y;
 /* a drag is a drag, a long press is tafsir: neither flips */
 if(dx*dx+dy*dy>144)return;
 if(Date.now()-start.at>400)return;
 if(edgeSide157(t.clientX,t.clientY,edgeRect157())!==start.side)
  return;
 /* window capture: stop the tap-to-bars / ayah handlers below */
 e.stopPropagation();e.preventDefault();
 doEdgeFlip157(start.side,t.clientX,t.clientY);
},{passive:false,capture:true});
window.addEventListener('touchcancel',function(){
 edgeTouch157=null;
},{passive:true,capture:true});
/* mouse / synthetic click on the edge (headless, desktop) */
window.addEventListener('click',function(e){
 if(!flipMode157()||currentSection157()!=='reader')return;
 if(!edgeTargetOk157(e.target))return;
 var side=edgeSide157(e.clientX,e.clientY,edgeRect157());
 if(!side)return;
 /* the click synthesised after our touch flip is not a 2nd flip */
 if(Date.now()-edgeFlipAt157<700&&edgeFlipXY157&&
    Math.abs(e.clientX-edgeFlipXY157[0])<24&&
    Math.abs(e.clientY-edgeFlipXY157[1])<24){
  e.stopPropagation();e.preventDefault();return;
 }
 e.stopPropagation();e.preventDefault();
 doEdgeFlip157(side,e.clientX,e.clientY);
},true);

/* ==================================================================
   7) HADITH: exact duplicates merged in display/search only
   ================================================================== */
var H157={dedup:null,refs:null,index:null,indexing:false,
 ready:false,mode:'all',hits:[],shown:0,query:'',prev:null,
 loading:false,seq:0,rawTotal:0,uniqueTotal:0,byBook:null};
var H_ALIAS157={'بخاري':'bukhari sahih al-bukhari',
 'مسلم':'muslim sahih muslim',
 'الأربعون النووية':'nawawi forty arbaeen',
 'الأربعون القدسية':'qudsi forty',
 'أبو داود':'abu dawud dawood','الترمذي':'tirmidhi',
 'النسائي':'nasai','ابن ماجه':'ibn majah',
 'مالك':'malik muwatta'};
function normH157(s){
 /* v162: Arabic-Indic digits are hadith numbers too; the
    base normaliser would strip them to spaces */
 s=String(s==null?'':s).replace(/[٠-٩]/g,function(c){
  return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)});
 if(window.__v153&&__v153.normH)return __v153.normH(s);
 return String(s||'').toLowerCase()
  .replace(/[ً-ٰٟۖ-ۭـ]/g,'')
  .replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
  .replace(/ؤ/g,'و').replace(/ئ/g,'ي')
  .replace(/[^ء-ي0-9a-z ]/g,' ').replace(/\s+/g,' ').trim();
}
/* first occurrence wins; every later exact copy contributes
   only its book+number reference to the merged item */
function buildDedup157(){
 if(H157.dedup||!window.HADITH_FULL)return !!H157.dedup;
 var seen={},dedup=[],refs=[],byBook={},byBookRaw={};
 window.HADITH_FULL.forEach(function(h,i){
  byBookRaw[h.b]=(byBookRaw[h.b]||0)+1; /* records, pre-merge */
  var key=h.t;
  if(key in seen){
   refs[seen[key]].push({b:h.b,n:h.n});
   return;
  }
  seen[key]=dedup.length;
  dedup.push(i);
  refs.push([{b:h.b,n:h.n}]);
 });
 /* distinct texts per book, counted from the merged items'
    references: exactly what browsing/searching that book
    shows (e.g. bukhari 7,275), NOT the raw record count
    (7,580). First-occurrence counting would undercount a
    book whose copy of a text is not the first occurrence. */
 refs.forEach(function(rs){
  var books={};
  rs.forEach(function(r){books[r.b]=1});
  Object.keys(books).forEach(function(b){
   byBook[b]=(byBook[b]||0)+1});
 });
 H157.dedup=dedup;H157.refs=refs;H157.byBook=byBook;
 H157.byBookRaw=byBookRaw;
 H157.rawTotal=window.HADITH_FULL.length;
 H157.uniqueTotal=dedup.length;
 return true;
}
function hadithIndex157(done){
 if(H157.ready){done&&done();return}
 if(!buildDedup157())return;
 if(H157.indexing){(H157._waiters=H157._waiters||[]).push(done);return}
 if(!H157.index){H157.index=new Array(H157.dedup.length);
  H157.textIndex=new Array(H157.dedup.length);
  H157._built=0}
 H157.indexing=true;
 (function slice(){
  var t0=Date.now();
  while(H157._built<H157.dedup.length&&Date.now()-t0<12){
   var pos=H157._built;
   var h=window.HADITH_FULL[H157.dedup[pos]];
   var refText=H157.refs[pos].map(function(r){
    return normH157(r.b)+' '+(H_ALIAS157[r.b]||'')+' '+(r.n||'');
   }).join(' ');
   H157.textIndex[pos]=normH157(h.t);
   H157.index[pos]=H157.textIndex[pos]+' '+refText;
   H157._built++;
  }
  var st=el('hState153');
  if(st&&H157._built<H157.dedup.length)
   st.textContent='جارٍ تجهيز البحث… '+
    Math.round(H157._built/H157.dedup.length*100)+'٪';
  if(H157._built<H157.dedup.length){idle157(slice);return}
  H157.indexing=false;H157.ready=true;
  if(st)st.textContent='';
  var w=H157._waiters||[];H157._waiters=[];
  w.forEach(function(f){try{f&&f()}catch(e){}});
  done&&done();
 })();
}
/* ranked dedup positions; AND over all words, any order,
   phrase matches first (patch153 semantics, deduped corpus) */
function finishHadithIndex157(){
 if(H157.ready||!buildDedup157())return;
 if(!H157.index){H157.index=new Array(H157.dedup.length);
  H157.textIndex=new Array(H157.dedup.length);
  H157._built=0}
 while(H157._built<H157.dedup.length){
  var pos=H157._built;
  var h=window.HADITH_FULL[H157.dedup[pos]];
  var refText=H157.refs[pos].map(function(r){
   return normH157(r.b)+' '+(H_ALIAS157[r.b]||'')+' '+(r.n||'');
  }).join(' ');
  H157.textIndex[pos]=normH157(h.t);
  H157.index[pos]=H157.textIndex[pos]+' '+refText;
  H157._built++;
 }
 H157.indexing=false;H157.ready=true;
}
/* v162: a numeric token matches the hadith NUMBER exactly,
   never as a substring («بخاري 1» used to hit every text/ref
   containing the digit 1: 10, 21, 100...). Arabic-Indic digits
   count too. When a book token is present, the number must
   belong to THAT book's reference on the merged item, not to
   another book's copy of the same text.
   v162 audit-2: with TEXT words (no book name) a numeric
   token also matches the hadith TEXT - as a digit token or
   as its Arabic number word («100 مرة» must find «مائة
   مرة», the corpus writes numbers as words) - even when
   its reference number is not 100. Book+number stays
   exact-reference only, and a bare number stays number-only.
   Forms below are in normH157-normalised spelling. */
var H_NUM_WORDS157={
 1:['واحد','واحده','احد','احدي'],
 2:['اثنين','اثنان','اثنتين','اثنتان','مرتين'],
 3:['ثلاث','ثلاثه'],4:['اربع','اربعه'],5:['خمس','خمسه'],
 6:['ست','سته'],7:['سبع','سبعه'],8:['ثمان','ثمانيه'],
 9:['تسع','تسعه'],10:['عشر','عشره'],
 11:['احد عشر','احدي عشره'],12:['اثنا عشر','اثني عشر'],
 13:['ثلاثه عشر'],14:['اربعه عشر'],15:['خمسه عشر'],
 16:['سته عشر'],17:['سبعه عشر'],18:['ثمانيه عشر'],
 19:['تسعه عشر'],
 20:['عشرين','عشرون'],30:['ثلاثين','ثلاثون'],
 40:['اربعين','اربعون'],50:['خمسين','خمسون'],
 60:['ستين','ستون'],70:['سبعين','سبعون'],
 80:['ثمانين','ثمانون'],90:['تسعين','تسعون'],
 100:['مايه','ميه','مايتي'],
 200:['مايتين','ميتين','مايتان','ميتان'],
 300:['ثلاثمايه'],400:['اربعمايه'],500:['خمسمايه'],
 600:['ستمايه'],700:['سبعمايه'],800:['ثمانمايه'],
 900:['تسعمايه'],1000:['الف','الاف']};
function hadithNumTok157(tok){
 var d=String(tok).replace(/[٠-٩]/g,function(c){
  return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)});
 return /^\d+$/.test(d)?+d:null;
}
function hadithMatch157(pos,toks){
 var t=H157.index[pos];
 var nums=[],words=[];
 toks.forEach(function(tok){
  var n=hadithNumTok157(tok);
  if(n===null)words.push(tok);else nums.push(n);
 });
 for(var k=0;k<words.length;k++)
  if(t.indexOf(words[k])<0)return false;
 if(!nums.length)return true;
 var refs=H157.refs[pos]||[];
 /* book words in the query: a ref whose book/alias matches
    every book word that names a known book */
 var bookWords=words.filter(function(w){
  return Object.keys(H_ALIAS157).some(function(b){
   return normH157(b)===w||normH157(b).split(' ')
    .indexOf(w)>=0||
    (H_ALIAS157[b]||'').split(' ').indexOf(w)>=0})});
 var text157=(H157.textIndex&&H157.textIndex[pos])||'';
 return nums.every(function(n){
  var refHit=refs.some(function(r){
   if(+r.n!==n)return false;
   if(!bookWords.length)return true;
   var refText=normH157(r.b)+' '+(H_ALIAS157[r.b]||'');
   return bookWords.every(function(w){
    return refText.split(' ').indexOf(w)>=0});
  });
  if(refHit)return true;
  /* text words but no book name: whole-token text match,
     digit form or Arabic number word */
  if(words.length&&!bookWords.length&&text157){
   var padded=' '+text157+' ';
   if(padded.indexOf(' '+n+' ')>=0)return true;
   var forms=H_NUM_WORDS157[n]||[];
   for(var fi=0;fi<forms.length;fi++)
    if(padded.indexOf(' '+forms[fi]+' ')>=0)return true;
  }
  return false;
 });
}
function hadithSearchPos157(q){
 finishHadithIndex157();
 var nq=normH157(q);
 var toks=nq.split(' ').filter(Boolean);
 if(!toks.length||!H157.ready)return[];
 var phrase=[],rest=[];
 for(var i=0;i<H157.index.length;i++){
  if(!hadithMatch157(i,toks))continue;
  var t=H157.index[i];
  if(toks.length>1&&t.indexOf(nq)>=0)phrase.push(i);
  else rest.push(i);
 }
 return phrase.concat(rest);
}
/* legacy signature: ranked indices into HADITH_FULL */
function hadithSearch157(q){
 return hadithSearchPos157(q).map(function(pos){
  return H157.dedup[pos]});
}
function hadithItemHTML157(pos){
 var h=window.HADITH_FULL[H157.dedup[pos]];
 var refs=H157.refs[pos].map(function(r){
  return esc157(r.b||'')+(r.n?' • رقم '+r.n:'');
 }).join('، ');
 return '<div class="hitem"><p class="big">«'+esc157(h.t)+
  '»</p><p class="mut">'+refs+'</p></div>';
}
function hadithCountLine157(){
 var r=el('hCount153');if(!r)return;
 if(H157.mode==='sharh')
  r.textContent='المعروض '+H157.shown+' من '+
   (window.HADITH500||[]).length+' حديثًا بشرح مختصر';
 else if(H157.mode==='search')
  r.textContent=H157.hits.length
   ?'المعروض '+H157.shown+' من '+H157.hits.length+' نتيجة'
   :'لا نتائج';
 else if(H157.mode==='pick')
  r.textContent='حديث واحد مختار';
 else
  r.textContent='المعروض '+H157.shown+' من '+
   H157.uniqueTotal+' حديثًا مميزًا';
}
function hadithMoreBtn157(){
 var b=el('hMore153');if(!b)return;
 var total=H157.mode==='sharh'?(window.HADITH500||[]).length
  :H157.mode==='pick'?1:H157.hits.length;
 b.style.display=H157.shown<total?'':'none';
 if(H157.shown<total)
  b.textContent='عرض المزيد ('+(total-H157.shown)+' متبقٍّ)';
}
window.hadithMore157=function(){
 var r=el('hResults');if(!r)return;
 var html='';
 if(H157.mode==='sharh'){
  var list=window.HADITH500||[];
  var end=Math.min(list.length,H157.shown+25);
  for(var i=H157.shown;i<end;i++){
   var h=list[i];
   html+='<div class="hitem"><p class="big">'+
    esc157(h.text||'')+'</p><p class="mut">'+
    esc157(h.source||'')+'</p>'
    +'<button class="gold" onclick="var e=document.'+
    'getElementById(\'hsh153-'+i+'\');e.classList.'+
    'toggle(\'hidden\')">شرح الحديث</button>'
    +'<p id="hsh153-'+i+'" class="hidden big">'+
    esc157(h.sharh||'')+'</p></div>';
  }
  H157.shown=end;
 }else{
  var end2=Math.min(H157.hits.length,H157.shown+30);
  for(var j=H157.shown;j<end2;j++)
   html+=hadithItemHTML157(H157.hits[j]);
  H157.shown=end2;
 }
 r.insertAdjacentHTML('beforeend',html);
 hadithCountLine157();hadithMoreBtn157();
};
window.hadithMore153=window.hadithMore157;
function hadithShow157(mode,hits,query){
 H157.mode=mode;H157.hits=hits||[];H157.shown=0;
 H157.query=query||'';
 var r=el('hResults');if(r)r.innerHTML='';
 var back=el('hBack153');
 if(back)back.style.display=mode==='pick'?'':'none';
 window.hadithMore157();
}
window.hadithSharh500=function(){
 var s=el('hSugg');if(s)s.innerHTML='';
 hadithShow157('sharh',[],'');
};
function hadithPickPos157(pos){
 if(H157.mode!=='pick')
  H157.prev={mode:H157.mode,hits:H157.hits,query:H157.query};
 var s=el('hSugg');if(s)s.innerHTML='';
 hadithShow157('pick',[pos],'');
}
window.hadithPick157=hadithPickPos157;
/* legacy entry: index into HADITH_FULL (favourites, old links) */
window.hadithPick=function(i){
 if(!buildDedup157())return;
 var pos=H157.dedup.indexOf(i);
 if(pos<0){
  /* a duplicate record resolves to its merged item */
  var t=window.HADITH_FULL[i]&&window.HADITH_FULL[i].t;
  for(var k=0;k<H157.dedup.length;k++)
   if(window.HADITH_FULL[H157.dedup[k]].t===t){pos=k;break}
 }
 if(pos>=0)hadithPickPos157(pos);
};
window.hadithBack153=function(){
 var p=H157.prev||{mode:'all',
  hits:H157.dedup?H157.dedup.map(function(_,i){return i}):[],
  query:''};
 hadithShow157(p.mode,p.hits,p.query);
};
window.hadithBack157=window.hadithBack153;
function hadithRunSearch157(q){
 var sugg=el('hSugg'),msg=el('hMsg153');
 var raw=String(q||'').trim(),nq=normH157(raw);
 /* v162: a bare hadith number («1») is a real search */
 if(!raw||(nq.length<2&&hadithNumTok157(nq)===null)){
  if(sugg)sugg.innerHTML='';
  if(msg)msg.textContent=raw&&!nq
   ?'اكتب كلمة عربية من الحديث، أو اسم مصدر بالأحرف اللاتينية مثل bukhari أو muslim، أو رقم الحديث.'
   :'';
  if(buildDedup157())
   hadithShow157('all',
    H157.dedup.map(function(_,i){return i}),'');
  return;
 }
 if(!H157.ready){
  if(msg)msg.textContent='جارٍ تجهيز البحث، لحظة واحدة…';
  hadithIndex157(function(){
   var inp=el('hSearch');
   if(inp&&inp.value===q)hadithRunSearch157(q);
  });
  return;
 }
 var seq=++H157.seq,toks=nq.split(' ').filter(Boolean);
 var phrase=[],rest=[],i=0;
 (function scan(){
  if(seq!==H157.seq)return;
  var t0=Date.now();
  while(i<H157.index.length&&Date.now()-t0<12){
   var t=H157.index[i];
   /* v162: same matcher as hadithSearchPos157 - numeric
      tokens match the hadith number exactly */
   if(hadithMatch157(i,toks)){
    if(toks.length>1&&t.indexOf(nq)>=0)phrase.push(i);
    else rest.push(i);
   }
   i++;
  }
  if(i<H157.index.length){setTimeout(scan,0);return}
  var hits=phrase.concat(rest);
  var hasLatin=/[a-z]/.test(nq);
  if(msg)msg.textContent=hits.length?''
   :hasLatin
    ?'لا نتائج. البحث في نص الحديث بالعربية، وبالأحرف اللاتينية يبحث في أسماء المصادر فقط: bukhari، muslim، dawud، tirmidhi، nasai، majah، malik، nawawi، qudsi.'
    :'لا نتائج مطابقة لكل الكلمات معًا. جرّب كلمات أقل أو كلمة أخرى من الحديث.';
  if(sugg)sugg.innerHTML=hits.length
   ?'<div class="hsugg">'+hits.slice(0,8).map(function(pos){
      var h=window.HADITH_FULL[H157.dedup[pos]];
      return '<div onclick="hadithPick157('+pos+')">'
       +esc157(String(h.t).slice(0,90))+'… <span class="mut">'
       +esc157(h.b||'')+'</span></div>';
     }).join('')+'</div>':'';
  hadithShow157('search',hits,raw);
 })();
}
var hDeb157=null;
window.hadithSuggest=function(q){
 clearTimeout(hDeb157);
 hDeb157=setTimeout(function(){hadithRunSearch157(q)},160);
};
window.hadithResults=function(list,total){
 var r=el('hResults');if(!r)return;
 var seen={},uniq=(list||[]).filter(function(h){
  if(!h||seen[h.t])return false;seen[h.t]=1;return true;
 });
 r.innerHTML=uniq.map(function(h){
  return '<div class="hitem"><p class="big">«'+esc157(h.t)+
   '»</p><p class="mut">'+esc157(h.b||'')+
   (h.n?' • رقم '+h.n:'')+'</p></div>';
 }).join('');
 var c=el('hCount153');
 if(c)c.textContent='المعروض '+uniq.length+
  (total?' من '+total:'');
};
function hadithSourcesLine157(){
 var names={'بخاري':'صحيح البخاري','مسلم':'صحيح مسلم',
  'الأربعون النووية':'الأربعون النووية',
  'الأربعون القدسية':'الأربعون القدسية',
  'أبو داود':'سنن أبي داود','الترمذي':'سنن الترمذي',
  'النسائي':'سنن النسائي','ابن ماجه':'سنن ابن ماجه',
  'مالك':'موطأ مالك'};
 var order=['بخاري','مسلم','الأربعون النووية','الأربعون القدسية',
  'أبو داود','الترمذي','النسائي','ابن ماجه','مالك'];
 /* every book labelled both ways, so no counter can be read
    as the other: distinct texts shown vs raw records held */
 var parts=order.filter(function(b){return H157.byBook[b]})
  .map(function(b){
   return (names[b]||b)+' ('+H157.byBook[b]+' نصًا مميزًا من '+
    ((H157.byBookRaw||{})[b]||H157.byBook[b])+' سجلًا)';
  });
 return 'لكل كتاب: النصوص المميزة المعروضة دون تكرار حرفي '+
  'مقابل سجلاته في البيانات: '+parts.join('، ')+
  '. المجموع '+H157.uniqueTotal+' نصًا مميزًا من '+
  H157.rawTotal+' سجلًا؛ النص المكرر حرفيًا يظهر مرة واحدة '+
  'ومعه كل مراجعه (الكتاب والرقم). ما عدا الصحيحين '+
  'والأربعين، لم يُدخل من السنن والموطأ إلا ما صحّ عند أهل '+
  'الحديث في مصدر البيانات.';
}
window.drawHadithFull=function(){
 var box=el('azkarBox');if(!box)return;
 function render(){
  if(window.__azView==='home'||
     el('pg-azkar').classList.contains('hidden'))return;
  buildDedup157();
  box.innerHTML='<div class="card"><h2>📜 أحاديث صحيحة فقط ('+
   H157.uniqueTotal+' نصًا مميزًا)</h2>'
   +'<p class="mut">'+esc157(hadithSourcesLine157())+
   ' ابحث بأي كلمات من الحديث، بأي ترتيب وغير متلاصقة، '+
   'من غير تشكيل.</p>'
   +'<button class="ghost" onclick="hadithSharh500()">'+
   '📖 الشرح المختصر (٥٠٠ حديث من الصحيحين)</button>'
   +'<input id="hSearch" placeholder="ابحث في الحديث…" '+
   'autocomplete="off" oninput="hadithSuggest(this.value)">'
   +'<p class="mut" id="hState153"></p>'+
   '<p class="mut" id="hMsg153"></p>'
   +'<div id="hSugg"></div>'
   +'<button class="ghost" id="hBack153" style="display:none" '+
   'onclick="hadithBack153()">→ عودة إلى كل النتائج</button>'
   +'<p class="mut hcount153" id="hCount153"></p>'
   +'<div id="hResults"></div>'
   +'<button class="gold hmore153" id="hMore153" '+
   'onclick="hadithMore153()">عرض المزيد</button></div>';
  hadithShow157('all',
   H157.dedup.map(function(_,i){return i}),'');
  hadithIndex157();
 }
 if(window.HADITH_FULL){render();return}
 box.innerHTML='<div class="card"><h2>📜 أحاديث صحيحة</h2>'+
  '<p class="mut">جارٍ تحميل النصوص الكاملة…</p></div>';
 if(H157.loading)return;
 H157.loading=true;
 var s=document.createElement('script');s.src='hadith-full.js';
 s.onload=function(){H157.loading=false;render()};
 s.onerror=function(){H157.loading=false;
  box.innerHTML='<div class="card"><h2>📜 أحاديث</h2>'+
   '<p>تعذر تحميل نصوص الحديث.</p></div>'};
 document.body.appendChild(s);
};

/* ==================================================================
   8) QURAN SEARCH: variants, strict fuzzy, totals, show more
   ================================================================== */
function normQ157(t){
 return String(t||'')
  .replace(/[ً-ٰٟۖ-ۭـ]/g,'')
  .replace(/[ٱإآأٲٳ]/g,'ا').replace(/ى/g,'ي')
  .replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
  .replace(/ی/g,'ي').replace(/ک/g,'ك')
  .replace(/[٠-٩]/g,function(d){
   return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)})
  /* hamza is KEPT: normAr drops it, which turned «آلاء» into
     «الا» and matched ~1,699 ayahs instead of the real ones */
  .replace(/[^ء-ي0-9 ]/g,' ')
  .replace(/\s+/g,' ').trim();
}
var Q_VARIANTS157={
 'السراط':'الصرط','سراط':'صرط',
 'الصراط':'الصرط','صراط':'صرط',
 'الرحمان':'الرحمن','اللاه':'الله'
};
function variantQ157(nq){
 return nq.split(' ').map(function(w){
  return Q_VARIANTS157[w]||w}).join(' ');
}
var qIndexCache157=null;
function qIndex157(){
 if(qIndexCache157)return qIndexCache157;
 var all=[];
 if(typeof QURAN!=='undefined'){
  QURAN.forEach(function(s){
   s.ayahs.forEach(function(a,i){
    var t=normQ157(
     (typeof ayahPlain==='function')?ayahPlain(s,i):a[1]);
    all.push({s:s,i:i,t:t,ws:t.split(' '),
     ta:t.replace(/ا/g,'')});
   });
  });
 }
 qIndexCache157=all;
 return all;
}
function editDist157(a,b){
 var prev=[],i,j;
 for(j=0;j<=b.length;j++)prev[j]=j;
 for(i=1;i<=a.length;i++){
  var cur=[i];
  for(j=1;j<=b.length;j++)
   cur[j]=Math.min(prev[j]+1,cur[j-1]+1,
    prev[j-1]+(a[i-1]===b[j-1]?0:1));
  prev=cur;
 }
 return prev[b.length];
}
/* v162: one computation per query. Three input listeners
   (legacy index, v82 page row, wireQSearch157 + its 80ms
   correction re-render) and «عرض المزيد» all ask for the
   same query; the cached result serves them without
   re-running the scan. Small LRU, keyed by normalised q. */
var qCache162={},qCacheOrder162=[],qRuns162=0,qCacheHits162=0;
function searchQuran157(q){
 var key=normQ157(q);
 if(key.length>=2&&qCache162[key]){
  qCacheHits162++;return qCache162[key];
 }
 qRuns162++;
 var r=searchQuranCompute157(q);
 if(key.length>=2){
  qCache162[key]=r;qCacheOrder162.push(key);
  if(qCacheOrder162.length>24)
   delete qCache162[qCacheOrder162.shift()];
 }
 return r;
}
/* full result set with its kind; callers slice for display */
function searchQuranCompute157(q){
 var nq=normQ157(q);
 if(nq.length<2)return{hits:[],total:0,kind:'none'};
 var all=qIndex157();
 function exact(needle){
  return all.filter(function(x){
   return x.t.indexOf(needle)>=0});
 }
 var hits=exact(nq);
 if(hits.length)return{hits:hits,total:hits.length,kind:'exact'};
 var vq=variantQ157(nq);
 if(vq!==nq){
  hits=exact(vq);
  if(hits.length)
   return{hits:hits,total:hits.length,kind:'variant'};
 }
 var nqA=vq.replace(/ا/g,'');
 if(nqA.length>=3){
  hits=all.filter(function(x){
   return x.ta.indexOf(nqA)>=0});
  if(hits.length)
   return{hits:hits,total:hits.length,kind:'alifless'};
 }
 var qw=vq.split(' ').filter(Boolean);
 if(qw.length>1){
  hits=all.filter(function(x){
   return qw.every(function(w){
    return x.t.indexOf(w)>=0})});
  if(hits.length)
   return{hits:hits,total:hits.length,kind:'and'};
 }
 /* strict fuzzy: a phrase that is not from the Quran must not
    produce a confident-looking false positive. Every query
    word needs a near-exact word in the ayah. */
 var scored=[];
 all.forEach(function(x){
  var sum=0,ok=true;
  for(var k=0;k<qw.length;k++){
   var w=qw[k],best=0,bestDist=99;
   for(var j=0;j<x.ws.length;j++){
    var cand=x.ws[j];
    var ub=1-Math.abs(w.length-cand.length)/
           Math.max(w.length,cand.length);
    if(ub<=best)continue;
    var sim=(typeof wordSim==='function')
     ?wordSim(w,cand):0;
    if(sim>best){best=sim;bestDist=editDist157(w,cand)}
    if(best===1)break;
   }
   var maxDist=w.length<=5?1:2;
   if(best<0.8||bestDist>maxDist){ok=false;break}
   sum+=best;
  }
  if(!ok)return;
  var avg=sum/qw.length;
  if(avg>=0.86)scored.push({s:x.s,i:x.i,score:avg});
 });
 scored.sort(function(a,b){
  return b.score-a.score||a.s.n-b.s.n||a.i-b.i});
 return{hits:scored,total:scored.length,kind:'fuzzy'};
}
/* legacy signature, now with the real total attached */
window.searchAyahs100=function(q,limit){
 var r=searchQuran157(q);
 var out=r.hits.slice(0,limit||30);
 out.total=r.total;out.kind=r.kind;
 return out;
};
function pageNum157(q){
 q=String(q||'').trim().replace(/[٠-٩]/g,function(d){
  return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)});
 var m=q.match(/^(?:صفحة|صفحه|page)?\s*(\d{1,3})$/i);
 if(!m)return 0;
 var n=+m[1];
 return (n>=1&&n<=604)?n:0;
}
var qUi157={roll:{q:'',shown:20},drawer:{q:'',shown:30}};
function qResultsHTML157(which,q){
 var st=qUi157[which];
 if(st.q!==q){st.q=q;st.shown=(which==='roll'?20:30)}
 var pg=pageNum157(q),h='';
 if(pg)
  h+='<div class="surah" onclick="openPage82('+pg+')">'+
   '<span>📖 صفحة '+pg+'</span> <span class="mut">'+
   'اضغط للذهاب إلى الصفحة</span></div>';
 if(typeof QURAN!=='undefined'&&typeof surahMatch100==='function'){
  QURAN.forEach(function(s){
   if(surahMatch100(s,q))
    h+='<div class="surah" onclick="qGo('+s.n+')"><span>'+
     s.n+'. '+esc157(s.name)+'</span> <span class="mut">'+
     s.ayahs.length+' آية</span></div>';
  });
 }
 var numeric=/^[\d٠-٩\s]+$/.test(q);
 if(!numeric&&normQ157(q).length>=2){
  var r=searchQuran157(q);
  if(r.total){
   h+='<div class="qcount157">نتائج في الآيات: المعروض '+
    Math.min(st.shown,r.total)+' من '+r.total+'</div>';
   h+=r.hits.slice(0,st.shown).map(function(x){
    return '<div class="surah" onclick="qGo('+x.s.n+','+
     (x.i+1)+')"><span>'+esc157(x.s.name)+' '+(x.i+1)+
     '</span></div><div class="ayah">'+
     esc157((typeof ayahPlain==='function')
      ?ayahPlain(x.s,x.i):'')+'</div>';
   }).join('');
   if(st.shown<r.total)
    h+='<button class="gold qmore157" '+
     'onclick="qMore157(\''+which+'\')">عرض المزيد ('+
     (r.total-st.shown)+' متبقٍّ)</button>';
  }
 }
 if(!h)h='<div class="surah">لا توجد نتائج</div>';
 return h;
}
window.qMore157=function(which){
 var st=qUi157[which];
 st.shown+=(which==='roll'?20:30);
 if(which==='roll'){
  var res=el('qResults'),qs=el('qSearch');
  if(res&&qs){
   res.innerHTML=qResultsHTML157('roll',qs.value.trim());
   res.classList.remove('hidden');
  }
 }else if(typeof renderSurahs==='function'){
  renderSurahs();
 }
};
/* keep the results open while tapping «عرض المزيد» */
document.addEventListener('mousedown',function(e){
 if(e.target.closest&&e.target.closest('.qmore157'))
  e.preventDefault();
},true);
/* top search: our render runs after the legacy listeners and
   again after v82's 30ms page-result prepend, so the page
   result appears once and never above «لا توجد نتائج» */
var qRollTimer157=null;
function wireQSearch157(){
 var qs=el('qSearch');
 if(!qs||qs.__wired157)return;
 qs.__wired157=true;
 qs.addEventListener('input',function(){
  var q=qs.value.trim(),res=el('qResults');
  if(!res)return;
  if(!q){res.classList.add('hidden');res.innerHTML='';return}
  res.innerHTML=qResultsHTML157('roll',q);
  res.classList.remove('hidden');
  clearTimeout(qRollTimer157);
  qRollTimer157=setTimeout(function(){
   if(qs.value.trim()!==q)return;
   res.innerHTML=qResultsHTML157('roll',q);
   res.classList.remove('hidden');
  },80);
 });
}
wireQSearch157();
setTimeout(wireQSearch157,600);
/* drawer search: same results, surah list preserved when empty */
var drawerCorrecting157=false;
window.renderSurahs=function(){
 var input=el('search'),list=el('surahList');
 if(!input||!list)return;
 var q=input.value.trim();
 if(!q){
  qUi157.drawer.q='';
  var h='';
  if(typeof QURAN!=='undefined'){
   QURAN.forEach(function(s){
    h+='<div class="surah" onclick="openSurah('+s.n+')">'+
     '<span>'+s.n+'. '+esc157(s.name)+
     ((typeof S!=='undefined'&&S.mark&&S.mark.s===s.n)
      ?' <span class="markbadge">🔖 صفحة '+S.mark.page+
       '</span>':'')+
     '</span><span class="mut">'+s.ayahs.length+' آية • '+
     (s.rev==='Meccan'?'مكية':'مدنية')+'</span></div>';
   });
  }
  list.innerHTML=h;
  return;
 }
 list.innerHTML=qResultsHTML157('drawer',q);
 if(pageNum157(q)&&!drawerCorrecting157){
  /* v82 prepends its own page row after 30ms; re-render once
     after it so there is exactly one page result */
  setTimeout(function(){
   if(input.value.trim()!==q)return;
   drawerCorrecting157=true;
   try{window.renderSurahs()}finally{
    drawerCorrecting157=false}
  },80);
 }
};

/* ---------- bell badge: write only on change ---------- */
if(typeof window.refreshBell81==='function'){
 var prevRefreshBell157=window.refreshBell81;
 var bellCache157=null;
 window.refreshBell81=function(){
  var b=el('bellBadge');
  if(!b)return prevRefreshBell157.apply(this,arguments);
  var n=storedNotifs157().length;
  var label=n>99?'99+':String(n);
  if(bellCache157===label&&
     b.classList.contains('hidden')===(n===0))
   return;
  bellCache157=label;
  if(b.textContent!==label)b.textContent=label;
  b.classList.toggle('hidden',n===0);
 };
}

/* ==================================================================
   BOOT + SELF-TESTS
   ================================================================== */
function boot157(){
 fixVersionLabels157();
 organize157();
 if(typeof drawPrayers==='function')drawPrayers();
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',boot157);
else boot157();
[500,1700,3400].forEach(function(ms){
 setTimeout(boot157,ms);
});
function selfTest157(){
 var out={version:157};
 try{
  out.notifHadith=targetForNotif157('📜 حديث نبوي',
   'قال رسول الله صلى الله عليه وسلم…',{});
  out.notifWirdLeft=targetForNotif157(
   '🔔 تبقّى من وردك اليوم (3)','أذكار الصباح، ورد القرآن',
   {type:'habit_evening'});
  out.notifPrayed=targetForNotif157('هل صليت الفجر؟','',
   {type:'prayer_check'});
  out.notifStoredTarget=targetForNotif157('حديث نبوي','',
   {target:'dhikr:salawat'});
  var ram=prayerCalc157(16.89,42.55,new Date(2026,1,20,12));
  out.ramadanIshaGap=ram.isha-ram.maghrib;
  var normal=prayerCalc157(16.89,42.55,new Date(2026,11,23,12));
  out.normalIshaGap=normal.isha-normal.maghrib;
  out.prayerSource=prayerTimes157(16.89,42.55,new Date()).source;
  var sirat=searchQuran157('السراط');
  out.siratFirst=sirat.hits.length
   ?sirat.hits[0].s.n+':'+(sirat.hits[0].i+1):null;
  out.fakePhraseTotal=
   searchQuran157('عبارة ليست من القرآن أبدا').total;
  out.allahTotal=searchQuran157('الله').total;
  out.alaaTotal=searchQuran157('آلاء').total;
  out.navStack=navStack157.slice();
  out.flipPending=flipPending157;
  out.organizeRuns=organizeRuns157;
  out.organizeMoves=organizeMoves157;
  out.tasmeeRejected=tasmeeRejected157;
  if(window.HADITH_FULL&&buildDedup157()){
   out.hadithRaw=H157.rawTotal;
   out.hadithUnique=H157.uniqueTotal;
   out.hadithSalah=hadithSearchPos157('الصلاة').length;
  }
 }catch(e){out.error=String(e&&e.stack||e)}
 return out;
}
window.__v157={version:157,
 organizeSettings:organize157,
 organizeStats:function(){
  return{runs:organizeRuns157,moves:organizeMoves157}},
 prayerTimes:prayerTimes157,
 prayerCalc:prayerCalc157,
 isValidLocation:isValidLocation157,
 invalidLocationMsg:INVALID_LOCATION_MSG157,
 bridgePrayer:bridgePrayer157,
 isRamadan:isRamadan157,
 fmtMinutes:fmtMinutes157,
 tasmeeSession:function(){
  var ts=currentTasmee157();
  return ts?{session:ts.session157,key:ts.sessionKey157,
   surah:ts.s,from:ts.from,to:ts.to,dead:!!ts._dead157}:null},
 acceptGolden:acceptGolden157,
 tasmeeRejected:function(){return tasmeeRejected157},
 targetForNotif:targetForNotif157,
 route:route157,openTarget:openTarget157,
 navStack:function(){return navStack157.slice()},
 currentSection:currentSection157,
 edgeSide:edgeSide157,
 flipCancel:function(){
  flipPending157=0;flipUntil157=0;
  if(flipTimer157){clearTimeout(flipTimer157);
   flipTimer157=null}},
 flipFlush:function(){
  if(flipTimer157){clearTimeout(flipTimer157);
   flipTimer157=null}
  flipUntil157=0;flushFlips157(prevPageNav157)},
 flipQueue:function(){
  return{pending:flipPending157,
   executed:flipsExecuted157,until:flipUntil157}},
 hadithSearch:hadithSearch157,
 hadithSearchPos:hadithSearchPos157,
 hadithStats:function(){
  if(window.HADITH_FULL)buildDedup157();
  return{raw:H157.rawTotal,unique:H157.uniqueTotal,
   ready:H157.ready,byBook:H157.byBook,
   byBookRaw:H157.byBookRaw}},
 buildHadithIndex:hadithIndex157,
 hadithState:function(){return H157},
 searchQuran:searchQuran157,
 qSearchStats:function(){return{runs:qRuns162,
  cacheHits:qCacheHits162,cached:qCacheOrder162.length}},
 normQ:normQ157,
 selfTest:selfTest157,
 hadithSearchLegacy:window.__v154&&__v154.hadithSearch,
 normH:normH157,
 fitAzkar:window.__v154&&__v154.fitAzkar,
 applyLang:window.__v154&&__v154.applyLang,
 EN:window.__v154&&__v154.EN,
 PH:window.__v154&&__v154.PH};
['__v156','__v155','__v154','__v153','__v152','__v151','__v150',
 '__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){
  if(window[k])window[k].version=157;
 });
if(window.__v154){
 window.__v154.hadithSearch=hadithSearch157;
 window.__v154.hadithState=function(){
  finishHadithIndex157();
  return{ready:H157.ready,unique:H157.uniqueTotal,
   raw:H157.rawTotal}};
}
if(window.__v156){
 window.__v156.targetForNotif156=function(t,b){
  return targetForNotif157(t,b,{})};
 window.__v156.openTarget156=openTarget157;
 window.__v156.organizeSettings156=organize157;
}
})();
