/* AlBayan v143 (2026-12-22, Mohamed screenshot): black strip on the
   left of ملفي/الأدوات/الإعدادات. Cause: the v141 fit rule
   main>section{max-width:100%} capped these three bleed sections
   (margin:-14px over main's padding) at main's content width, so
   in RTL they sat flush right and left a body-coloured strip on
   the left. Fix: max-width:none for the three bleed sections and
   explicit compensated width at EVERY app-font size incl. 100%.
   v142: landscape rule removed (560px page + 54px rows
   caused the clipped/green landscape); patch142 owns landscape.
   v141 (2026-12-22): v140 + app-font fit fix. At 140% the
   zoomed section rendered wider than the screen and text was clipped
   on the right (Mohamed's screenshot). Zoom is now width/height
   compensated so every screen fits at 80-140%, mushaf excluded.
   v140: FULL Quran phonemes (quranic-phonemizer, MIT, run locally
   with Mohamed's approval) in tasmee alignment, lazy-loaded. */
(function(){
'use strict';
var APP_VER=167; /* v164: was stuck at 146 - false update dialog once manifest passed it; bump every release */
function el(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function normAr2(s){return String(s||'').replace(/[ً-ٰٟۖ-ۭـ]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^ء-ي0-9 ]/g,' ').replace(/\s+/g,' ').trim()}

/* ---------- CSS ---------- */
var css=document.createElement('style');css.id='v139css';css.textContent=[
"@font-face{font-family:'BayanMakkah';src:url('mushaf-makkah.ttf') format('truetype');font-display:swap}",
"@font-face{font-family:'BayanEgypt';src:url('mushaf-egypt.ttf') format('truetype');font-display:swap}",
"body.mfont-makkah .ayah,body.mfont-makkah .bism,body.mfont-makkah .surahhead,body.mfont-makkah .aztext{font-family:'BayanMakkah','BayanNaskh','BayanFallback',serif}",
"body.mfont-egypt .ayah,body.mfont-egypt .bism,body.mfont-egypt .surahhead,body.mfont-egypt .aztext{font-family:'BayanEgypt','BayanNaskh','BayanFallback',serif}",
"/* azkar fit: first line never clipped, any screen. v141: text",
"   scrolls inside its own box (overflow:visible made long azkar",
"   overlap the nav buttons at 140% app font) */",
"#pg-azkar .azpage{overflow:hidden!important;min-height:0!important}",
"#pg-azkar .aztext{align-items:flex-start!important;justify-content:flex-start!important;overflow-y:auto!important;overflow-x:hidden!important;padding-top:14px!important;line-height:2.15!important;min-height:0!important}",
"#pg-azkar .azfit{padding-top:6px;margin:0 auto!important}",
"@media (max-height:700px){#pg-azkar .aztext{line-height:1.95!important}}",
".v139card{border:2px solid var(--gold)}",
".hsugg{background:var(--card);border:1px solid var(--gold);border-radius:12px;margin:4px 0;overflow:hidden}",
".hsugg div{padding:10px 12px;border-bottom:1px solid rgba(169,138,86,.25);cursor:pointer;font-size:17px;line-height:1.7}",
".hsugg div:last-child{border-bottom:0}",
".hitem{padding:12px 4px;border-bottom:1px solid rgba(169,138,86,.3)}",
".hitem .big{line-height:2}",
"#updDlg{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:200;display:flex;align-items:center;justify-content:center;padding:20px}",
"#updDlg .box{background:var(--card);color:var(--ink);border-radius:18px;padding:22px;max-width:420px;width:100%;text-align:center}",
"#updDlg button{min-width:120px;font-size:18px;padding:13px 18px}",
"/* v141 fit at every app-font size 80-140% (mushaf excluded):",
"   zoomed sections are width-compensated in applyAppFs; here the",
"   full-height boxes and negative margins are divided by --appz",
"   so their rendered size stays exactly one screen, and nothing",
"   may stick out sideways or clip its text. */",
"html,body{overflow-x:hidden!important;max-width:100vw}",
"main>section:not(#pg-reader){max-width:100%}",
"/* v143: bleed sections must exceed main's content width by the",
"   28px of padding they bleed over; the 100% cap above left a",
"   black strip on the left of profile/tools/settings (RTL) */",
"#pg-tools,#pg-profile,#pg-settings{max-width:none!important}",
"main>section:not(#pg-reader) *,#indexDrawer *{overflow-wrap:break-word}",
"main>section:not(#pg-reader) img,main>section:not(#pg-reader) svg,main>section:not(#pg-reader) video,main>section:not(#pg-reader) canvas,main>section:not(#pg-reader) table{max-width:100%!important;height:auto}",
"main>section:not(#pg-reader) input,main>section:not(#pg-reader) select,main>section:not(#pg-reader) textarea{max-width:100%}",
"#pg-tools,#pg-profile,#pg-settings{margin:calc(-14px/var(--appz,1))!important;min-height:calc(100dvh/var(--appz,1))!important}",
"#pg-tasbeeh{height:calc((100dvh - var(--sat,0px))/var(--appz,1))!important;max-height:calc((100dvh - var(--sat,0px))/var(--appz,1))!important;min-height:calc((100dvh - var(--sat,0px))/var(--appz,1))!important}",
"#dhikrList{padding-bottom:calc(24px/var(--appz,1))!important}",
"#pg-tasmee{min-height:calc((100dvh - 76px)/var(--appz,1))!important}",
".gwrap{min-height:calc((100dvh - 76px)/var(--appz,1))!important}",
"body.gsession .gwrap{height:calc((100dvh - var(--sat,0px))/var(--appz,1))!important;min-height:0!important}",
"body.gsession.gdone .gwrap{height:auto!important;min-height:calc(100dvh/var(--appz,1))!important}",
"#pg-azkar .azpage{min-height:calc((100dvh - 196px)/var(--appz,1))!important}",
"#dhikrCounter{min-height:calc(72vh/var(--appz,1))!important}",
"body.azfull #pg-azkar{height:calc((100dvh - var(--sat,0px))/var(--appz,1))!important;overflow:hidden}",
"body.azfull #azkarBox{height:100%}",
"#updDlg .box{max-width:min(420px,calc(100vw - 40px))}",
"/* vw-sized boxes inside a zoomed section must divide by --appz,",
"   otherwise 82vw renders as 82vw*1.4 and sticks out (qibla dial,",
"   tasbeeh progress) */",
".qiblawrap{width:min(300px,calc(82vw/var(--appz,1)))!important;max-width:100%}",
"#dhikrCounter progress{width:min(420px,calc(88vw/var(--appz,1)))!important;max-width:100%}",
"/* grids/flex rows whose content min-size blew the column out at",
"   140%: allow shrinking and wrapping instead of clipping */",
"#dhikrCards{grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr))!important}",
"#dhikrCards .dhikrcard{min-width:0}",
"#pg-azkar .aznav{flex-wrap:wrap}",
"#pg-azkar .aznav button{flex:1 1 28%;min-width:0;white-space:nowrap;padding:9px 0!important;font-size:13px}",
"#pg-azkar .azhead{flex-wrap:wrap}",
"#pg-azkar .azhead span{white-space:normal}",
".dstats span{white-space:normal}",
".statgrid{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)!important}",
".tbars{max-width:100%}",
".tbar{min-width:0}",
".tbar span{white-space:normal;text-align:center;overflow-wrap:anywhere}",
".tsurah{min-width:0}",
".tsurah>span{min-width:0}",
".tsurah .meta{white-space:normal;text-align:center}",
".tsurah .chev{flex:0 0 auto}",
".trow>span,.autocard>span{min-width:0}",
".azcircles{max-width:100%}",
"/* v141 flip: reader backdrop is page-coloured, never green, so",
"   no green screen can show while a page turns */",
"#pg-reader{background:radial-gradient(120% 90% at 50% 0%,#faf5e9 0%,#f7f0de 55%,#efe5cf 100%)!important}",
"/* v141 pinch: browser must not take the two-finger gesture;",
"   pan-y keeps vertical scroll, pinch-zoom excluded -> JS gets it */",
"#mPage{touch-action:pan-y!important}",
"#vPages{touch-action:pan-y!important}",
".flipclone141{position:fixed;inset:0;z-index:70;pointer-events:none;overflow:hidden;transition:transform .34s cubic-bezier(.25,.8,.35,1);will-change:transform;box-shadow:0 0 44px rgba(0,0,0,.35)}"
].join('\n');document.head.appendChild(css);

/* ---------- app font scale (everything except mushaf) ---------- */
function applyAppFs(){
 var v=(typeof S!=='undefined'&&S.appFs)||100;v=Math.max(70,Math.min(120,v)) /* v145: max two degrees above normal */;
 var z=v/100;
 document.documentElement.style.setProperty('--appz',z);
 document.querySelectorAll('main>section').forEach(function(s){
   if(s.id==='pg-reader'){s.style.zoom='';s.style.width='';return}
   /* v143: percentage widths inside a zoomed section already
      resolve against the unzoomed containing block, so width:100%
      renders exactly the containing width at any zoom. The v141
      1/z compensation double-compensated and rendered every
      section narrower than the screen (black side strip, flush
      right in RTL on the bleed screens). Only the fixed-px bleed
      needs dividing: +28px of main padding, as 28/z layout px. */
   s.style.zoom=z;
   if(s.id==='pg-tools'||s.id==='pg-profile'||s.id==='pg-settings'){
     s.style.width='calc(100% + '+(28/z)+'px)';
     s.style.marginLeft='';s.style.marginRight='';
   }else{
     s.style.width='100%';
     s.style.marginLeft='auto';s.style.marginRight='auto';
   }});
 var r=el('appFsRange');if(r)r.value=v;
 var l=el('appFsVal');if(l)l.textContent=v+'٪';
}
window.setAppFs=function(v){S.appFs=Math.max(70,Math.min(120,+v||100));save();applyAppFs()};

/* ---------- mushaf font choice ---------- */
function applyMFont(){
 var f=(typeof S!=='undefined'&&S.mushafFont)||'madinah';
 document.body.classList.toggle('mfont-makkah',f==='makkah');
 document.body.classList.toggle('mfont-egypt',f==='egypt');
 var sel=el('mFontSel');if(sel)sel.value=f;
}
window.setMushafFont=function(f){S.mushafFont=f;save();applyMFont();
 if(typeof renderPage==='function'&&!el('pg-reader').classList.contains('hidden'))renderPage();
 toast('تم تغيير خط المصحف')};

/* ---------- tasbih starts at 0 ---------- */
var dhikrOpenedAt=0;
if(typeof openDhikr==='function'){var _openDhikr=openDhikr;
 window.openDhikr=function(id){dhikrOpenedAt=Date.now();
   if(typeof sessionCounts!=='undefined'&&!(id in sessionCounts))sessionCounts[id]=0;
   _openDhikr(id);
   /* the opening tap must never count as a tasbeeha */
   if(typeof drawT==='function')drawT();};}
if(typeof tapTasbeeh==='function'){var _tap=tapTasbeeh;
 window.tapTasbeeh=function(e){
   if(Date.now()-dhikrOpenedAt<650)return; /* opening tap guard */
   return _tap(e);};}
/* fresh dhikr records are explicit zeros */
if(typeof dhikrStats==='function'){var _stats=dhikrStats;
 window.dhikrStats=function(id){var st=_stats(id);
   ['today','month','session','total'].forEach(function(k){if(!(st[k]>0))st[k]=0});
   return st;};}

/* ---------- resume markers: where he stopped + reopen there ---------- */
function lastSection(){return (S&&S.lastSection)||'reader'}
/* v141 back stack: phone back steps back one layer, never exits */
var secStack=['reader'],secBackNav=false;
if(typeof show==='function'){var _show=show;
 window.show=function(p){var dest=(p==='mushaf')?'reader':p;
   try{S.lastSection=dest;S.lastAt=Date.now();save()}catch(e){}
   if(!secBackNav&&secStack[secStack.length-1]!==dest){
     secStack.push(dest);if(secStack.length>30)secStack.shift();}
   var r=_show.apply(this,arguments);applyAppFs();return r;};}
function goPrevSection(){
  if(secStack.length>1)secStack.pop();
  var prev=secStack[secStack.length-1]||'reader';
  secBackNav=true;
  try{show(prev)}finally{secBackNav=false}
  return true;
}
/* v141 azkar back (Mohamed on v140: inside azkar, phone back did
   not return to the list). Two causes: the hadith route redrew
   itself after azHome (fixed in drawAzkar below), and at azkar
   home the old handler swallowed back entirely. Now: inside a
   category -> azkar list; at the list -> previous section;
   never exits the app. Same for the tasbeeh list. */
if(typeof window.handleBack==='function'){var _handleBack=window.handleBack;
 window.handleBack=function(){
   var modal=el('modal'),dr=el('indexDrawer');
   var layerOpen=(modal&&!modal.classList.contains('hidden'))||
     (dr&&dr.classList.contains('open'));
   var az=el('pg-azkar');
   if(az&&!az.classList.contains('hidden')&&!layerOpen){
     if(window.__azView!=='home'){if(typeof azHome==='function')azHome();return true}
     return goPrevSection();
   }
   var tb=el('pg-tasbeeh'),counter=el('dhikrCounter');
   if(tb&&!tb.classList.contains('hidden')&&!layerOpen&&
      (!counter||counter.classList.contains('hidden')))
     return goPrevSection();
   return _handleBack();
 };}
function resumeHTML(){
 var b=S.bookmark||S.mark||{};var page=b.page||(typeof curPage!=='undefined'?curPage:1);
 var surah=(b.s&&typeof QURAN!=='undefined'&&QURAN[b.s-1])?QURAN[b.s-1].name:'';
 var az=S.azProg||{};var azTxt=Object.keys(az).filter(function(k){return az[k]&&az[k].i>0})
   .map(function(k){return k+': الذكر '+(az[k].i+1)}).join(' • ');
 var t=S.tasmeeLast||{};
 return '<div class="card v139card" id="resume139"><h2>🔖 وقفت فين؟</h2>'
 +'<p class="big">المصحف: صفحة '+page+(surah?' — '+esc(surah):'')+(b.a?' • آية '+b.a:'')+'</p>'
 +(azTxt?'<p>الأذكار: '+esc(azTxt)+'</p>':'')
 +(t.s?'<p>التسميع: '+(typeof QURAN!=='undefined'&&QURAN[t.s-1]?esc(QURAN[t.s-1].name):'')+' '+(t.from||'')+'–'+(t.to||'')+'</p>':'')
 +'<button class="gold" style="width:100%" onclick="openMushaf()">📖 أكمل من مكان ما وقفت</button>'
 +'<label class="chk"><input type="checkbox" style="width:auto" '+(S.resumeOn===false?'':'checked')
 +' onchange="S.resumeOn=this.checked;save()"> يفتح التطبيق على المصحف عند آخر صفحة في وردك</label></div>';
}
function injectResume(){
 var pg=el('pg-profile');if(!pg||el('resume139'))return;
 var d=document.createElement('div');d.innerHTML=resumeHTML();
 /* v142 (Mohamed): «ملفي» + bell first at the top; the resume card
    goes AFTER .bellbar, never before it. */
 var bell=pg.querySelector('.bellbar');
 if(bell&&bell.after)bell.after(d.firstChild);
 else pg.insertBefore(d.firstChild,pg.firstChild);
}

/* ---------- settings card: app font + mushaf font ---------- */
function injectSettings(){
 /* v141: Mohamed looked for mushaf-font choice in الإعدادات and
    found nothing - the card was in الأدوات. It now lives at the
    top of the Settings section itself, first card after header. */
 var tools=el('pg-settings')||el('pg-tools');if(!tools||el('v139Settings'))return;
 var d=document.createElement('div');d.className='card';d.id='v139Settings';
 d.innerHTML='<h2>🔤 حجم خط التطبيق</h2>'
 +'<p><b>حجم خط التطبيق كله</b> (ما عدا المصحف، له حجمه الخاص)</p>'
 +'<input type="range" id="appFsRange" min="70" max="120" step="5" oninput="setAppFs(this.value)">'
 +'<p class="mut">الحالي: <b id="appFsVal"></b></p>'
 +'<p class="mut">البيان v145</p>';
 if(tools.id==='pg-settings'&&tools.firstChild&&tools.firstChild.nextSibling)
   tools.insertBefore(d,tools.firstChild.nextSibling);
 else tools.insertBefore(d,tools.firstChild);
 applyAppFs();applyMFont();placeMushafFont();
}
/* Mohamed: mushaf-font choice directly under «حجم خط المصحف»
   in Settings - appended inside that card, retrying until the
   slider card exists. */
function placeMushafFont(tries){
 tries=tries||0;
 if(el('mFontSel')){applyMFont();return}
 var card=el('mfsCard88');
 if(!card){if(tries<20)setTimeout(function(){placeMushafFont(tries+1)},300);return}
 var d=document.createElement('div');d.id='mFontBlock141';
 d.innerHTML='<p style="margin-top:16px"><b>خط المصحف</b></p>'
 +'<select id="mFontSel" onchange="setMushafFont(this.value)">'
 +'<option value="madinah">مصحف المدينة</option>'
 +'<option value="makkah">شهرزاد (بديل خط مكة المرخّص)</option>'
 +'<option value="egypt">المصحف المصري</option></select>';
 card.appendChild(d);applyMFont();
}

/* ---------- long-press ayah -> tafsir, every layout incl. short surahs ---------- */
(function(){
 var timer=null,sx=0,sy=0,fired=false;
 function ayahInfo(t){
   var a=t.closest?t.closest('#pg-reader .ayah'):null;if(!a)return null;
   var m=(a.id||'').match(/v?ay(\d+)_(\d+)/);
   if(m)return{s:+m[1],i:+m[2]-1};
   var oc=a.getAttribute&&a.getAttribute('onclick');
   if(oc){var m2=oc.match(/ayahTap\((\d+)\s*,\s*(\d+)\)/);
     if(m2)return{s:+m2[1],i:+m2[2]};}
   /* grid words: nearest word carries onclick on itself or parent */
   var p=a.parentElement;
   while(p&&p.id!=='pg-reader'){var o=p.getAttribute&&p.getAttribute('onclick');
     if(o){var m3=o.match(/ayahTap\((\d+)\s*,\s*(\d+)\)/);
       if(m3)return{s:+m3[1],i:+m3[2]};}
     p=p.parentElement;}
   return null;
 }
 document.addEventListener('touchstart',function(e){
   fired=false;if(timer){clearTimeout(timer);timer=null}
   if(e.touches.length!==1)return;
   var info=ayahInfo(e.target);if(!info)return;
   sx=e.touches[0].clientX;sy=e.touches[0].clientY;
   timer=setTimeout(function(){timer=null;fired=true;
     if(typeof ayahTap==='function'){ayahTap(info.s,info.i);
       if(navigator.vibrate)navigator.vibrate(25);}},480);
 },{passive:true});
 document.addEventListener('touchmove',function(e){
   if(!timer||!e.touches.length)return;
   var dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;
   if(dx*dx+dy*dy>144){clearTimeout(timer);timer=null}
 },{passive:true});
 ['touchend','touchcancel'].forEach(function(ev){
   document.addEventListener(ev,function(){
     if(timer){clearTimeout(timer);timer=null}
     if(fired){var stop=function(ev2){ev2.preventDefault();
       ev2.stopPropagation();ev2.stopImmediatePropagation();
       document.removeEventListener('click',stop,true)};
       document.addEventListener('click',stop,true);
       setTimeout(function(){document.removeEventListener('click',stop,true)},700);
       fired=false;}
   },{passive:true});});
})();

/* ---------- hadith: full texts, search without tashkeel, live suggestions ---------- */
var hadithLoading=false,hadithNorm=null;
function loadHadith(cb){
 if(window.HADITH_FULL)return cb();
 if(hadithLoading){var t=setInterval(function(){
   if(window.HADITH_FULL){clearInterval(t);cb()}},200);return}
 hadithLoading=true;
 var s=document.createElement('script');s.src='hadith-full.js';
 s.onload=function(){hadithLoading=false;cb()};
 s.onerror=function(){hadithLoading=false;
   var b=el('azkarBox');if(b)b.innerHTML='<div class="card"><h2>📜 أحاديث</h2><p>تعذر تحميل نصوص الحديث.</p></div>'};
 document.body.appendChild(s);
}
function buildHadithIndex(){
 if(hadithNorm||!window.HADITH_FULL)return;
 hadithNorm=window.HADITH_FULL.map(function(h){
   return normAr2((h.s||'')+' '+(h.t||''))});
}
window.drawHadithFull=function(){
 var box=el('azkarBox');if(!box)return;
 box.innerHTML='<div class="card"><h2>📜 أحاديث صحيحة</h2><p class="mut">جارٍ تحميل النصوص الكاملة…</p></div>';
 loadHadith(function(){
  if(window.__azView==='home'||el('pg-azkar').classList.contains('hidden'))return;
  buildHadithIndex();
  var total=window.HADITH_FULL.length;
  box.innerHTML='<div class="card"><h2>📜 أحاديث صحيحة فقط ('+total+')</h2>'
  +'<p class="mut">نصوص كاملة من صحيح البخاري ومسلم والأربعين النووية والقدسية. ابحث بأي كلمة من الحديث أو السند، من غير تشكيل.</p>'
  +'<button class="ghost" onclick="hadithSharh500()">📖 الشرح المختصر (٥٠٠ حديث من الصحيحين)</button>'
  +'<input id="hSearch" placeholder="ابحث في الحديث أو السند…" autocomplete="off" oninput="hadithSuggest(this.value)">'
  +'<div id="hSugg"></div><div id="hResults"></div></div>';
  window.hadithResults(window.HADITH_FULL.slice(0,30),total);
 });
};
window.hadithResults=function(list,total){
 var r=el('hResults');if(!r)return;
 r.innerHTML='<p class="mut">المعروض '+list.length+(total?' من '+total:'')+'</p>'
 +list.map(function(h){
   return '<div class="hitem"><p class="big">«'+esc(h.t)+'»</p>'
   +(h.s?'<p class="mut">'+esc(h.s)+'</p>':'')
   +'<p class="mut">'+esc(h.b||'')+(h.n?' • رقم '+h.n:'')+'</p></div>'}).join('');
};
window.hadithSuggest=function(q){
 var sugg=el('hSugg');if(!sugg||!window.HADITH_FULL)return;
 buildHadithIndex();
 var nq=normAr2(q);
 if(nq.length<2){sugg.innerHTML='';
   window.hadithResults(window.HADITH_FULL.slice(0,30),window.HADITH_FULL.length);return}
 var hits=[];
 for(var i=0;i<hadithNorm.length&&hits.length<60;i++){
   if(hadithNorm[i].indexOf(nq)>=0)hits.push(i);}
 sugg.innerHTML=hits.length?'<div class="hsugg">'+hits.slice(0,8).map(function(i){
   var h=window.HADITH_FULL[i];
   return '<div onclick="hadithPick('+i+')">'+esc(String(h.t).slice(0,90))+'… <span class="mut">'+esc(h.b||'')+'</span></div>'}).join('')+'</div>':'';
 window.hadithResults(hits.map(function(i){return window.HADITH_FULL[i]}),hits.length);
};
window.hadithSharh500=function(){
 var list=window.HADITH500||[];var r=el('hResults');if(!r)return;
 r.innerHTML='<p class="mut">شرح مختصر — '+list.length+' حديث</p>'+list.slice(0,50).map(function(h,i){
  return '<div class="hitem"><p class="big">'+esc(h.text||'')+'</p><p class="mut">'+esc(h.source||'')+'</p>'
  +'<button class="gold" onclick="var e=document.getElementById(\'hsh139-'+i+'\');e.classList.toggle(\'hidden\')">شرح الحديث</button>'
  +'<p id="hsh139-'+i+'" class="hidden big">'+esc(h.sharh||'')+'</p></div>'}).join('');};
window.hadithPick=function(i){
 var h=window.HADITH_FULL[i];if(!h)return;
 var sugg=el('hSugg');if(sugg)sugg.innerHTML='';
 window.hadithResults([h],1);
};
/* route the أحاديث tab to the full collection */
if(typeof drawAzkar==='function'){var _drawAzkar=drawAzkar;
 window.drawAzkar=function(){
   /* v141: at azkar home the list wins - routing hadith here
      regardless of __azView redrew hadith after phone-back */
   if(typeof azCat!=='undefined'&&azCat==='أحاديث'&&window.__azView!=='home'){
     document.body.dataset.azcat=azCat;
     if(typeof azTabsCat!=='undefined'&&azTabsCat!==azCat){
       azTabsCat=azCat;
       var cats=Object.keys(AZKAR).concat(['أحاديث']);
       el('azTabs').innerHTML=cats.map(function(c){
         return '<button class="'+(c===azCat?'on':'')+'" onclick="azCat=\''+c+'\';azSlide=\'\';drawAzkar()">'+c+'</button>'}).join('');}
     window.drawHadithFull();return;}
   return _drawAzkar();};}

/* ---------- tasmee alignment + full-Quran phonemes (v140) ----------
   Phoneme data: phonemes.js, generated by running quranic-phonemizer
   (QUD-Technologies, MIT) locally with Mohamed's explicit approval:
   6236 ayahs / 77430 words, Hafs Uthmani, wasl in-ayah, waqf last word.
   Lazy-loaded when tasmee starts so boot/mushaf stay fast.
   Use is conservative and never a judging engine by itself:
   - offset alignment scoring gets a phoneme-consonant bonus, so the
     heard strip lines up with the right verdict positions;
   - a word whose heard consonants match the expected phoneme
     consonants is never marked WRONG by the skeleton rule alone
     (downgraded to UNCERTAIN, never upgraded to CORRECT);
   - ولا heard on وما still differs by one consonant phoneme (l vs m)
     and stays WRONG; matching words never false-red. */
var phonemeLoading=false,phonemeWaiters=[];
function loadPhonemes(cb){
 if(window.PHONEMES&&window.PHONEMES.meta&&window.PHONEMES.meta.complete){
   if(cb)cb(true);return}
 if(cb)phonemeWaiters.push(cb);
 if(phonemeLoading)return;
 phonemeLoading=true;
 var sc=document.createElement('script');sc.src='phonemes.js';
 sc.onload=function(){phonemeLoading=false;
   var w=phonemeWaiters;phonemeWaiters=[];
   w.forEach(function(f){try{f(true)}catch(e){}})};
 sc.onerror=function(){phonemeLoading=false;
   var w=phonemeWaiters;phonemeWaiters=[];
   w.forEach(function(f){try{f(false)}catch(e){}})};
 document.body.appendChild(sc);
}
window.loadPhonemes=loadPhonemes;
/* preload when a tasmee session starts */
['startTasmee','startGoldenSession'].forEach(function(fn){
 if(typeof window[fn]==='function'){var orig=window[fn];
  window[fn]=function(){loadPhonemes();return orig.apply(this,arguments)};}});
/* expected phoneme consonants: drop vowels/Q, un-geminate, map nasals */
function phCons(ph){
 var out=[];
 String(ph||'').split(/\s+/).forEach(function(tok){
   if(!tok)return;
   if(/^(a|i|u|a:|i:|u:|aˤ:|aˤ|Q|QQ)$/.test(tok))return;
   var map={'ñ':'n','ŋ':'n','ŋˤ':'n','m̃':'m','j̃':'j','w̃':'w'};
   if(map[tok]){out.push(map[tok]);return}
   /* geminate token (dd, ll, sˤsˤ, rˤrˤ...) -> single consonant */
   var half=tok.length/2;
   if(tok.length>=2&&tok.length%2===0&&tok.slice(0,half)===tok.slice(half))
     tok=tok.slice(0,half);
   out.push(tok);});
 return out;
}
/* heard Arabic word -> consonant phonemes (same alphabet as phCons) */
var AR2PH={'ب':'b','ت':'t','ث':'θ','ج':'ʒ','ح':'ħ','خ':'x','د':'d','ذ':'ð',
 'ر':'r','ز':'z','س':'s','ش':'ʃ','ص':'sˤ','ض':'dˤ','ط':'tˤ','ظ':'ðˤ','ع':'ʕ',
 'غ':'ɣ','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'w',
 'ي':'j','ء':'ʔ','ة':'t'};
function heardCons(hw){
 var n=(typeof normTasmee==='function')
   ?normTasmee((typeof spokenArabic==='function'?spokenArabic(hw):'')||hw)
   :String(hw||'');
 var out=[];
 for(var i=0;i<n.length;i++){var c=n[i];
   if(c==='ا')continue; /* madd / wasl alif: not a consonant here */
   if(AR2PH[c])out.push(AR2PH[c]);}
 return out;
}
function isSubseq(a,b){var i=0;for(var j=0;j<b.length&&i<a.length;j++)
  if(a[i]===b[j])i++;return i===a.length}
/* match = equal consonants, or one side missing a single consonant
   (tajweed assimilation / dropped ال in the readable strip) */
function phMatch(heardWord,expectedPh){
 var hc=heardCons(heardWord),ec=phCons(expectedPh);
 if(!hc.length||!ec.length)return false;
 if(hc.join(' ')===ec.join(' '))return true;
 if(Math.abs(hc.length-ec.length)===1)
   return hc.length<ec.length?isSubseq(hc,ec):isSubseq(ec,hc);
 return false;
}
function expectedPh(surah,ayah,wi){
 var v=window.PHONEMES&&window.PHONEMES.v;
 var arr=v&&v[surah+':'+ayah];
 return (arr&&arr[wi])||'';
}
/* guard: phoneme-matching heard word is never skeleton-WRONG */
if(typeof adjustGoldenWord==='function'){var _adjust=adjustGoldenWord;
 window.adjustGoldenWord=function(w){
   var before=w?w.s:'';
   var r=_adjust(w);
   if(!w)return r;
   var spoken=String(w.spoken||'').trim();
   /* v141 (Mohamed on v140): «المؤمنون» said for «المؤمنين» passed.
      Skeleton drops و/ي and phoneme consonants are identical
      (…m n), so neither layer saw it. The ين/ون ending is a real
      word change: same stem, ending swapped either way -> WRONG,
      and the phoneme guard below must not restore it. Correct
      recitation (ending matches) is untouched. */
   if(spoken&&!/\s/.test(spoken)&&w.t&&
      (w.s==='CORRECT'||w.s==='HARAKAT'||w.s==='WRONG'||w.s==='UNCERTAIN')&&
      typeof normTasmee==='function'){
     var na=normTasmee((typeof spokenArabic==='function'?spokenArabic(spoken):'')||spoken);
     var nb=normTasmee(w.t);
     var endSwap=(/ين$/.test(na)&&/ون$/.test(nb))||(/ون$/.test(na)&&/ين$/.test(nb));
     if(endSwap&&na.length>3&&na.slice(0,-2)===nb.slice(0,-2)){
       w.s='WRONG';return r;}}
   if(spoken&&!/\s/.test(spoken)&&w.ph){
     var match=(typeof w._phMatch==='boolean')?w._phMatch:phMatch(spoken,w.ph);
     if(match&&w.s==='WRONG')
       /* engine itself was happy and phonemes match: the WRONG came
          only from orthographic skeleton (الآخر) - restore engine
          verdict. Engine WRONG + phoneme match stays UNCERTAIN. */
       w.s=(before==='CORRECT'||before==='HARAKAT')?before:'UNCERTAIN';
     /* consonant substitution the skeleton rule cannot see when the
        first letter itself changed (سراط heard on صراط): same-length
        consonant sequence, different skeleton, not a ال/و/ف variant,
        and phonemes do not match -> WRONG, never on doubt alone. */
     else if(!match&&(w.s==='CORRECT'||w.s==='HARAKAT')&&w.t&&
       typeof tasmeeSkeleton==='function'){
       var hc=heardCons(spoken),ec=phCons(w.ph);
       var a=tasmeeSkeleton(spoken),b=tasmeeSkeleton(w.t);
       var variant=(typeof tasmeeVariant==='function'&&
         typeof normTasmee==='function')?
         tasmeeVariant(normTasmee(spoken),normTasmee(w.t)):false;
       if(hc.length>=2&&hc.length===ec.length&&a&&b&&a!==b&&!variant)
         w.s='WRONG';}}
   return r;};}
if(typeof onGoldenProgress==='function'){var _onGolden=onGoldenProgress;
 window.onGoldenProgress=function(data){
  try{
   if(!(window.PHONEMES&&window.PHONEMES.meta.complete))loadPhonemes();
   if(data&&data.ayahs){
     var flat=[],pos=[];
     data.ayahs.forEach(function(x,xi){x.words.forEach(function(w,wi){
       flat.push(w);pos.push([xi,wi])})});
     var heard=String(data.heardReadable||'').trim().split(/\s+/).filter(Boolean);
     var surah=(typeof TS!=='undefined'&&TS)?TS.s:0;
     var from=(typeof TS!=='undefined'&&TS)?TS.from:1;
     function expPh(i){return surah?expectedPh(surah,from+pos[i][0],pos[i][1]):''}
     if(heard.length&&flat.length&&typeof tasmeeSkeleton==='function'){
       var bestOff=0,bestScore=-1;
       for(var off=-6;off<=12;off++){
         var score=0;
         for(var i=0;i<flat.length;i++){
           var hw=heard[i+off];if(!hw)continue;
           if(tasmeeSkeleton(hw)===tasmeeSkeleton(flat[i].t))score+=2;
           else if(phMatch(hw,expPh(i)))score+=1;}
         if(score>bestScore){bestScore=score;bestOff=off;}}
       /* v165: an aligned heard token may stand as spoken ONLY
          when alignment is exact-count (heard tokens == judged
          words, offset 0): then ولا/عليكم/ين-ون errors are
          caught. A partial/garbled heard strip (Mohamed Fatiha:
          4 heard tokens vs 8 judged) must never borrow tokens
          onto words and turn correct words red. */
       var judged165=flat.filter(function(w){
         return w.s==='CORRECT'||w.s==='HARAKAT'||w.s==='WRONG'}).length;
       var exactAlign165=(bestOff===0&&heard.length===judged165);
       flat.forEach(function(w,i){
         var hw=heard[i+bestOff];
         w.ph=expPh(i)||w.ph;
         if(hw&&(w.s==='CORRECT'||w.s==='HARAKAT'||w.s==='WRONG')){
           if(!w.spoken&&exactAlign165)w.spoken=hw;
           w._phMatch=phMatch(w.spoken||hw,w.ph);}});
     }else{
       flat.forEach(function(w,i){w.ph=expPh(i)||w.ph});
     }
   }
  }catch(e){}
  return _onGolden(data);
 };}

/* ---------- update dialog: تحديث / لاحقًا, reminds next open ---------- */
function checkUpdate(){
 try{
  fetch('https://mohamedsaad225.github.io/albayan/data/manifest.json?ts='+Date.now(),
    {cache:'no-store'}).then(function(r){return r.json()}).then(function(m){
     var remote=+(m&&(m.appVersionCode||m.versionCode))||0;
     if(remote>APP_VER&&!el('updDlg')){
       var d=document.createElement('div');d.id='updDlg';
       d.innerHTML='<div class="box"><h2>🔄 يوجد تحديث جديد للبيان</h2>'
       +'<p>نزل إصدار أحدث من التطبيق. حدّث الآن من Google Play، أو لاحقًا وسنذكّرك عند الفتح التالي.</p>'
       +'<button class="gold" onclick="window.open(\'https://play.google.com/store/apps/details?id=com.mohamedsaad225.albayan\',\'_blank\')">تحديث</button>'
       +'<button class="ghost" onclick="document.getElementById(\'updDlg\').remove()">لاحقًا</button></div>';
       document.body.appendChild(d);}
   }).catch(function(){});
 }catch(e){}
}

/* ---------- v141 mushaf flip: no green/empty flash ----------
   Old flipClone slid the NEW page in from off-screen over the
   dark-green reader backdrop with an empty/wrong under-page, so
   the first frame of every flip (worst while zoomed, when the
   typeset is heaviest) was a green empty screen. Now: clone the
   OLD page on top, the new page renders underneath immediately,
   and the old clone slides away revealing it. Reader backdrop is
   page-coloured in CSS above as a second guard. */
window.flipClone=function(dir){
 try{
  if(typeof pageMode==='function'&&pageMode()!=='flip')return;
  var mp=el('mPage');if(!mp||!dir)return;
  var under=el('rollUnder');
  if(under){under.classList.add('hidden');under.innerHTML='';under.style.transform='';}
  mp.classList.remove('rollmove','rollhold','newpagein');
  mp.style.transform='translateX(0px)';mp.style.boxShadow='';
  document.querySelectorAll('.flipclone141').forEach(function(e){e.remove()});
  var c=mp.cloneNode(true);
  c.removeAttribute('id');
  c.querySelectorAll('[id]').forEach(function(e){e.removeAttribute('id')});
  c.classList.remove('hidden','rollmove','rollhold');
  c.classList.add('flipclone141');
  c.style.transform='translateX(0px)';
  document.body.appendChild(c);
  var W=window.innerWidth||412;
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    c.style.transform='translateX('+(dir*W)+'px)';
    setTimeout(function(){c.remove()},400);
  });});
 }catch(e){}
};

/* ---------- v141 pinch: zoom OUT back to default ----------
   Zoom-in worked; returning did not: moves were throttled to
   120ms and the final finger position on touchend was never
   applied, so a quick pinch-out stopped short of default, and
   the snap-to-1 window was only ±0.026. This handler covers the
   whole reader (side page AND vertical pages), applies live at
   40ms, applies the exact final ratio on release, and snaps to
   default within ±0.06 so pinch-out reliably lands on 1. */
(function(){
 var pinch=null,lastAt=0,lastRatio=1;
 function dist(t){var dx=t[0].clientX-t[1].clientX,dy=t[0].clientY-t[1].clientY;
   return Math.sqrt(dx*dx+dy*dy)}
 function inReader(e){
   var rd=el('pg-reader');
   return rd&&!rd.classList.contains('hidden')&&e.target.closest&&
     e.target.closest('#pg-reader')&&!e.target.closest('#rollbar,button,input,select');
 }
 function apply(ratio){
   if(!window.__applyScale88||!pinch)return;
   var target=pinch.scale0*ratio;
   if(Math.abs(target-1)<=0.06)target=1; /* easy return to default */
   /* default is a detent: pinching out from zoomed-in stops AT
      default instead of overshooting below it (zoom-in is capped
      at 1.35 while fingers keep spreading, so the reverse travel
      would otherwise land under 1). Going smaller than default
      starts from a fresh gesture at default. */
   if(pinch.scale0>1&&target<1)target=1;
   if(pinch.scale0<1&&target>1)target=1;
   window.__applyScale88(target,false);
 }
 document.addEventListener('touchstart',function(e){
   if(e.touches.length===2&&inReader(e)){
     pinch={d:Math.max(1,dist(e.touches)),scale0:window.__mfsScale88||1};
     lastRatio=1;lastAt=0;
     if(e.cancelable)e.preventDefault();
   }
 },{passive:false,capture:true});
 document.addEventListener('touchmove',function(e){
   /* v142: a stale mushaf pinch (its touchend can be swallowed by
      an older capture handler) must never hijack the whole-app
      pinch outside the reader */
   if(pinch&&el('pg-reader').classList.contains('hidden'))pinch=null;
   if(pinch&&e.touches.length===2){
     if(e.cancelable)e.preventDefault();
     lastRatio=dist(e.touches)/pinch.d;
     var now=Date.now();
     if(now-lastAt>=40){lastAt=now;apply(lastRatio);}
   }
 },{passive:false,capture:true});
 function end(e){
   if(pinch&&el('pg-reader').classList.contains('hidden'))pinch=null;
   if(pinch&&e.touches.length<2){
     apply(lastRatio); /* exact final position, never dropped */
     pinch=null;
   }
 }
 document.addEventListener('touchend',end,{passive:true,capture:true});
 document.addEventListener('touchcancel',end,{passive:true,capture:true});
})();

/* ---------- v141 dua of the day: azkar HOME only ----------
   Mohamed: «دعاء اليوم» shows on the azkar home screen only;
   entering hadith or any subcategory it must disappear.
   The hadith route bypassed the old hide, so enforce centrally
   on every azkar draw / open / home / section change. */
function syncDuaDay(){
  var dd=el('duaDay');if(!dd)return;
  var az=el('pg-azkar');
  var home=az&&!az.classList.contains('hidden')&&window.__azView==='home';
  dd.style.display=home?'':'none';
}
['azOpen','azHome','drawAzkar'].forEach(function(fn){
  if(typeof window[fn]==='function'){var orig=window[fn];
    window[fn]=function(){var r=orig.apply(this,arguments);syncDuaDay();return r;};}});
if(typeof show==='function'){var _showDua=show;
  window.show=function(){var r=_showDua.apply(this,arguments);syncDuaDay();return r;};}

/* ---------- boot ---------- */
function boot139(){
 applyAppFs();applyMFont();injectSettings();injectResume();
 /* reopen where he stopped (mushaf page already restored by v138) */
 /* v145 (Mohamed): app always opens on the mushaf at the last
    wird page (patch145 openOnWird145); last section never reopens. */
 setTimeout(checkUpdate,2500);
}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',function(){setTimeout(boot139,60)});
else setTimeout(boot139,60);
window.__v140={version:APP_VER,applyAppFs:applyAppFs,applyMFont:applyMFont,loadPhonemes:loadPhonemes,phMatch:phMatch,phCons:phCons,heardCons:heardCons};
window.__v139=window.__v140;
})();
