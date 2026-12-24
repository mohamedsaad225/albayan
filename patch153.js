/* AlBayan v153 (2026-12-23): fixes from the v152 harsh-test report.
   1) Hadith search: real full count, «عرض المزيد» batches, AND
      search over non-adjacent words in any order (phrase matches
      first), Latin letters searched against source names instead
      of being silently stripped (before: "bukhari" normalised to
      "" and the first 60 hadiths were shown as if they matched),
      sharh-500 in batches to the end, sources line lists every
      source actually in hadith-full.js with its real count.
   2) Hadith first open: the 22.5MB file is still lazy (only on
      opening the section); the normalised index now builds in
      idle slices instead of one ~0.6s block, search is debounced
      and time-sliced, results render 30 at a time.
   3) Tasbeeh: the 650ms opening guard ate intentional taps. Now
      only the opening gesture's own ghost click (no new
      pointerdown since the counter opened) is ignored; every
      intentional tap counts, however fast.
   4) Language capsule: much larger EN dictionary for Settings /
      Tasmee / Tools (Quran, hadith, azkar content stays Arabic),
      the permanent 900ms interval is gone (index.html now exposes
      applyLang82; a MutationObserver re-applies only on change),
      version label v153.
   5) Sleep azkar at 360x740 after many font changes: the page is
      a fixed-height flex column, the dhikr text scrolls inside
      its own box, counter/progress stay on screen at any font
      sequence; refit also runs on app-font change, not only draw.
   6) Rapid azkar flipping (200 flips, 968ms frame): flips are
      coalesced to one draw per frame, running animations are
      cancelled, and the text fit is a binary search (~5 layout
      reads) with a cache instead of up to 80 forced reflows.
   7) Quran fuzzy search (106-219ms on no-match): typing is
      debounced so it never freezes, and the fuzzy scan prunes by
      a length upper bound + precomputed word lists. Same results.
   8) Tasmee honesty: the legacy mic's "offline model" label was
      false - engineMode changed nothing, the same Google/native
      recogniser ran either way. Label corrected, toggle no
      longer claims offline. Golden mic without the Android
      bridge shows a clear Arabic message instead of silence. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function idle(fn){if(window.requestIdleCallback)requestIdleCallback(fn,{timeout:400});
 else setTimeout(fn,0)}

/* ---------- CSS ---------- */
var css=document.createElement('style');css.id='v153css';css.textContent=[
/* azkar: fixed-height page, text scrolls in its own box, the
   counter and progress can never be pushed off screen */
"#pg-azkar .azpage{display:flex!important;flex-direction:column!important;flex:1 1 auto!important;min-height:0!important;max-height:100%!important;overflow:hidden!important}",
"#pg-azkar .azhead,#pg-azkar .aztitle,#pg-azkar .azleft,#pg-azkar .azpct,#pg-azkar .azbar{flex:0 0 auto!important}",
"#pg-azkar .aztext{flex:1 1 auto!important;min-height:0!important;display:block!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}",
"#pg-azkar .azfit{margin:0 auto!important}",
"#pg-azkar.azrapid153 .azpage,#pg-azkar.azrapid153 .azpage *{animation:none!important;transition:none!important}",
".hmore153{display:block;width:100%;margin:14px 0 6px;padding:14px;font-size:18px}",
".hcount153{font-weight:700}"
].join('\n');
(document.body||document.head).appendChild(css);

/* ---------- version labels ---------- */
function fixVersionLabels153(){
 try{
  var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=walker.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue))
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v153');
  }
 }catch(e){}
}

/* ==================================================================
   1+2) HADITH: full count, AND search, batches, lazy idle index
   ================================================================== */
var H153={index:null,indexing:false,ready:false,mode:'all',
 hits:[],shown:0,query:'',seq:0,prev:null,loading:false};
var H_ALIAS153={'بخاري':'bukhari sahih al-bukhari','مسلم':'muslim sahih muslim',
 'الأربعون النووية':'nawawi forty arbaeen','الأربعون القدسية':'qudsi forty',
 'أبو داود':'abu dawud dawood','الترمذي':'tirmidhi','النسائي':'nasai',
 'ابن ماجه':'ibn majah','مالك':'malik muwatta'};
function normH153(s){
 return String(s||'').toLowerCase()
  .replace(/[ً-ٰٟۖ-ۭـ]/g,'')
  .replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
  .replace(/ؤ/g,'و').replace(/ئ/g,'ي')
  .replace(/[^ء-ي0-9a-z ]/g,' ').replace(/\s+/g,' ').trim();
}
function hadithIndexSlice153(done){
 if(H153.ready){done&&done();return}
 if(!window.HADITH_FULL)return;
 if(!H153.index){H153.index=new Array(window.HADITH_FULL.length);
  H153._built=0}
 if(H153.indexing){(H153._waiters=H153._waiters||[]).push(done);return}
 H153.indexing=true;
 var all=window.HADITH_FULL;
 (function slice(){
  var t0=Date.now();
  while(H153._built<all.length&&Date.now()-t0<12){
   var h=all[H153._built];
   H153.index[H153._built]=normH153(h.t)+' '+normH153(h.b)+' '+
    (H_ALIAS153[h.b]||'')+' '+(h.n||'');
   H153._built++;
  }
  var st=el('hState153');
  if(st&&H153._built<all.length)
   st.textContent='جارٍ تجهيز البحث… '+
    Math.round(H153._built/all.length*100)+'٪';
  if(H153._built<all.length){idle(slice);return}
  H153.indexing=false;H153.ready=true;
  if(st)st.textContent='';
  var w=H153._waiters||[];H153._waiters=[];
  w.forEach(function(f){try{f&&f()}catch(e){}});
  done&&done();
 })();
}
/* pure search over the built index: AND over all words, any
   order, phrase matches ranked first. Returns ranked indices. */
function hadithSearch153(q){
 var nq=normH153(q);
 var toks=nq.split(' ').filter(Boolean);
 if(!toks.length||!H153.ready)return[];
 var phrase=[],rest=[],idx=H153.index;
 for(var i=0;i<idx.length;i++){
  var t=idx[i],ok=true;
  for(var k=0;k<toks.length;k++)
   if(t.indexOf(toks[k])<0){ok=false;break}
  if(!ok)continue;
  if(toks.length>1&&t.indexOf(nq)>=0)phrase.push(i);
  else rest.push(i);
 }
 return phrase.concat(rest);
}
function hadithItemHTML153(h){
 return '<div class="hitem"><p class="big">«'+esc(h.t)+'»</p>'
  +'<p class="mut">'+esc(h.b||'')+(h.n?' • رقم '+h.n:'')+'</p></div>';
}
function hadithCountLine153(){
 var r=el('hCount153');if(!r)return;
 if(H153.mode==='sharh')
  r.textContent='المعروض '+H153.shown+' من '+
   (window.HADITH500||[]).length+' حديثًا بشرح مختصر';
 else if(H153.mode==='search')
  r.textContent=H153.hits.length
   ?'المعروض '+H153.shown+' من '+H153.hits.length+' نتيجة'
   :'لا نتائج';
 else if(H153.mode==='pick')
  r.textContent='حديث واحد مختار';
 else
  r.textContent='المعروض '+H153.shown+' من '+
   (window.HADITH_FULL?window.HADITH_FULL.length:0)+' حديثًا';
}
function hadithMoreBtn153(){
 var b=el('hMore153');if(!b)return;
 var total=H153.mode==='sharh'?(window.HADITH500||[]).length
  :H153.mode==='pick'?1:H153.hits.length;
 b.style.display=H153.shown<total?'':'none';
 if(H153.shown<total)
  b.textContent='عرض المزيد ('+(total-H153.shown)+' متبقٍّ)';
}
window.hadithMore153=function(){
 var r=el('hResults');if(!r)return;
 var batch=30,html='';
 if(H153.mode==='sharh'){
  var list=window.HADITH500||[];
  var end=Math.min(list.length,H153.shown+25);
  for(var i=H153.shown;i<end;i++){var h=list[i];
   html+='<div class="hitem"><p class="big">'+esc(h.text||'')+'</p>'
    +'<p class="mut">'+esc(h.source||'')+'</p>'
    +'<button class="gold" onclick="var e=document.getElementById(\'hsh153-'+i+'\');e.classList.toggle(\'hidden\')">شرح الحديث</button>'
    +'<p id="hsh153-'+i+'" class="hidden big">'+esc(h.sharh||'')+'</p></div>';
  }
  H153.shown=end;
 }else{
  var end2=Math.min(H153.hits.length,H153.shown+batch);
  for(var j=H153.shown;j<end2;j++)
   html+=hadithItemHTML153(window.HADITH_FULL[H153.hits[j]]);
  H153.shown=end2;
 }
 r.insertAdjacentHTML('beforeend',html);
 hadithCountLine153();hadithMoreBtn153();
};
function hadithShow153(mode,hits,query){
 H153.mode=mode;H153.hits=hits||[];H153.shown=0;
 H153.query=query||'';
 var r=el('hResults');if(r)r.innerHTML='';
 var back=el('hBack153');
 if(back)back.style.display=mode==='pick'?'':'none';
 window.hadithMore153();
}
window.hadithSharh500=function(){
 var s=el('hSugg');if(s)s.innerHTML='';
 hadithShow153('sharh',[],'');
};
window.hadithPick=function(i){
 if(H153.mode!=='pick')
  H153.prev={mode:H153.mode,hits:H153.hits,query:H153.query};
 var s=el('hSugg');if(s)s.innerHTML='';
 hadithShow153('pick',[i],'');
};
window.hadithBack153=function(){
 var p=H153.prev||{mode:'all',
  hits:window.HADITH_FULL?window.HADITH_FULL.map(function(_,i){return i}):[],
  query:''};
 hadithShow153(p.mode,p.hits,p.query);
};
function hadithRunSearch153(q){
 var sugg=el('hSugg'),msg=el('hMsg153');
 var raw=String(q||'').trim();
 var nq=normH153(raw);
 if(!raw||nq.length<2){
  if(sugg)sugg.innerHTML='';
  if(msg)msg.textContent=raw&&!nq
   ?'اكتب كلمة عربية من الحديث، أو اسم مصدر بالأحرف اللاتينية مثل bukhari أو muslim، أو رقم الحديث.'
   :'';
  if(window.HADITH_FULL)
   hadithShow153('all',
    window.HADITH_FULL.map(function(_,i){return i}),'');
  return;
 }
 if(!H153.ready){
  if(msg)msg.textContent='جارٍ تجهيز البحث، لحظة واحدة…';
  hadithIndexSlice153(function(){
   var inp=el('hSearch');
   if(inp&&inp.value===q)hadithRunSearch153(q);});
  return;
 }
 /* time-sliced scan so typing never freezes */
 var seq=++H153.seq,toks=nq.split(' ').filter(Boolean);
 var phrase=[],rest=[],i=0,idx=H153.index;
 (function scan(){
  if(seq!==H153.seq)return;
  var t0=Date.now();
  while(i<idx.length&&Date.now()-t0<12){
   var t=idx[i],ok=true;
   for(var k=0;k<toks.length;k++)
    if(t.indexOf(toks[k])<0){ok=false;break}
   if(ok){
    if(toks.length>1&&t.indexOf(nq)>=0)phrase.push(i);
    else rest.push(i);
   }
   i++;
  }
  if(i<idx.length){setTimeout(scan,0);return}
  var hits=phrase.concat(rest);
  var hasLatin=/[a-z]/.test(nq);
  if(msg)msg.textContent=hits.length?''
   :hasLatin
    ?'لا نتائج. البحث في نص الحديث بالعربية، وبالأحرف اللاتينية يبحث في أسماء المصادر فقط: bukhari، muslim، dawud، tirmidhi، nasai، majah، malik، nawawi، qudsi.'
    :'لا نتائج مطابقة لكل الكلمات معًا. جرّب كلمات أقل أو كلمة أخرى من الحديث.';
  if(sugg)sugg.innerHTML=hits.length
   ?'<div class="hsugg">'+hits.slice(0,8).map(function(ix){
      var h=window.HADITH_FULL[ix];
      return '<div onclick="hadithPick('+ix+')">'
       +esc(String(h.t).slice(0,90))+'… <span class="mut">'
       +esc(h.b||'')+'</span></div>'}).join('')+'</div>':'';
  hadithShow153('search',hits,raw);
 })();
}
var hDeb153=null;
window.hadithSuggest=function(q){
 clearTimeout(hDeb153);
 hDeb153=setTimeout(function(){hadithRunSearch153(q)},160);
};
window.hadithResults=function(list,total){
 /* legacy entry point kept working */
 var r=el('hResults');if(!r)return;
 r.innerHTML=(list||[]).map(hadithItemHTML153).join('');
 var c=el('hCount153');
 if(c)c.textContent='المعروض '+(list||[]).length+
  (total?' من '+total:'');
};
function hadithSourcesLine153(){
 var by={},order=[];
 window.HADITH_FULL.forEach(function(h){
  if(!(h.b in by)){by[h.b]=0;order.push(h.b)}by[h.b]++});
 var names={'بخاري':'صحيح البخاري','مسلم':'صحيح مسلم',
  'الأربعون النووية':'الأربعون النووية',
  'الأربعون القدسية':'الأربعون القدسية',
  'أبو داود':'سنن أبي داود','الترمذي':'سنن الترمذي',
  'النسائي':'سنن النسائي','ابن ماجه':'سنن ابن ماجه',
  'مالك':'موطأ مالك'};
 return 'نصوص كاملة: '+order.map(function(b){
  return (names[b]||b)+' ('+by[b]+')'}).join('، ')
  +'. ما عدا الصحيحين والأربعين، لم يُدخل من السنن والموطأ إلا ما صحّ عند أهل الحديث في مصدر البيانات.';
}
window.drawHadithFull=function(){
 var box=el('azkarBox');if(!box)return;
 function render(){
  if(window.__azView==='home'||
     el('pg-azkar').classList.contains('hidden'))return;
  var total=window.HADITH_FULL.length;
  box.innerHTML='<div class="card"><h2>📜 أحاديث صحيحة فقط ('+total+')</h2>'
   +'<p class="mut">'+esc(hadithSourcesLine153())
   +' ابحث بأي كلمات من الحديث، بأي ترتيب وغير متلاصقة، من غير تشكيل.</p>'
   +'<button class="ghost" onclick="hadithSharh500()">📖 الشرح المختصر (٥٠٠ حديث من الصحيحين)</button>'
   +'<input id="hSearch" placeholder="ابحث في الحديث…" autocomplete="off" oninput="hadithSuggest(this.value)">'
   +'<p class="mut" id="hState153"></p><p class="mut" id="hMsg153"></p>'
   +'<div id="hSugg"></div>'
   +'<button class="ghost" id="hBack153" style="display:none" onclick="hadithBack153()">→ عودة إلى كل النتائج</button>'
   +'<p class="mut hcount153" id="hCount153"></p>'
   +'<div id="hResults"></div>'
   +'<button class="gold hmore153" id="hMore153" onclick="hadithMore153()">عرض المزيد</button></div>';
  hadithShow153('all',
   window.HADITH_FULL.map(function(_,i){return i}),'');
  hadithIndexSlice153();
 }
 if(window.HADITH_FULL){render();return}
 box.innerHTML='<div class="card"><h2>📜 أحاديث صحيحة</h2><p class="mut">جارٍ تحميل النصوص الكاملة…</p></div>';
 if(H153.loading)return;
 H153.loading=true;
 var s=document.createElement('script');s.src='hadith-full.js';
 s.onload=function(){H153.loading=false;render()};
 s.onerror=function(){H153.loading=false;
  box.innerHTML='<div class="card"><h2>📜 أحاديث</h2><p>تعذر تحميل نصوص الحديث.</p></div>'};
 document.body.appendChild(s);
};

/* ==================================================================
   3) TASBEEH: only the opening gesture's ghost click is ignored
   ================================================================== */
var tasbeehSuppress153=false;
['pointerdown','touchstart'].forEach(function(ev){
 document.addEventListener(ev,function(){
  /* a NEW gesture after the counter opened: its tap is
     intentional and must count, however soon it comes */
  tasbeehSuppress153=false;
 },{passive:true,capture:true});
});
if(typeof window.openDhikr==='function'){
 var prevOpen153=window.openDhikr;
 window.openDhikr=function(id){
  var r=prevOpen153.apply(this,arguments);
  /* if the opening tap synthesises a click on the counter that
     just appeared under the finger, ignore that one click only */
  tasbeehSuppress153=true;
  setTimeout(function(){tasbeehSuppress153=false},400);
  return r;
 };
}
window.tapTasbeeh=function(e){
 if(tasbeehSuppress153){tasbeehSuppress153=false;return}
 if(typeof curDhikr==='undefined'||!curDhikr)return;
 if(typeof pullWidgetTasbeeh==='function')pullWidgetTasbeeh();
 if(!curDhikr)return;
 var id=curDhikr.id,r=dhikrRec(id),d=today();
 sessionCounts[id]=(sessionCounts[id]||0)+1;
 r.total=(r.total||0)+1;r.days[d]=(r.days[d]||0)+1;
 save();drawT();
 if(typeof checkWird==='function')checkWird();
 if(typeof pushWidgetTasbeeh==='function')pushWidgetTasbeeh();
 if(navigator.vibrate)
  navigator.vibrate(sessionCounts[id]===dhikrGoal(id)?[120,60,200]:15);
};

/* ==================================================================
   5+6) AZKAR: fit that always keeps counter on screen, rapid
   flipping coalesced to one draw per frame, animations cancelled
   ================================================================== */
var azFitCache153={};
function fitAzkar153(){
 var box=document.querySelector('#pg-azkar .aztext');
 var fit=document.querySelector('#pg-azkar .azfit');
 if(!box||!fit)return;
 var len=(fit.textContent||'').trim().length;
 /* v149 agreed sizes, one step up */
 var base=len<=45?56:len<=90?50:len<=150?44:len<=230?38:
          len<=360?33:len<=560?29:26;
 var avail=box.clientHeight;
 if(avail<60)return; /* hidden / not laid out yet */
 var key=(typeof azCat!=='undefined'?azCat:'')+'|'+len+'|'+
  Math.round(avail/10)+'|'+((typeof S!=='undefined'&&S.appFs)||100)+
  '|'+((typeof S!=='undefined'&&S.mushafFont)||'')+'|'+box.clientWidth;
 if(azFitCache153.key===key){
  fit.style.fontSize=azFitCache153.size+'px';return;
 }
 var hi=len<=90?60:base,lo=18,best=lo;
 /* binary search: ~6 measurements instead of up to 80 reflows */
 while(lo<=hi){
  var mid=(lo+hi)>>1;
  fit.style.fontSize=mid+'px';
  if(fit.scrollHeight<=avail){best=mid;lo=mid+1}
  else hi=mid-1;
 }
 fit.style.fontSize=best+'px';
 azFitCache153={key:key,size:best};
 return best;
}
window.fitAzkarText=fitAzkar153;
if(window.__v148)window.__v148.fitAzkar=fitAzkar153;
if(window.__v149)window.__v149.fitAzkar=fitAzkar153;
/* patch148's draw wrapper schedules its own fitAzkar148 directly
   (up to 80 forced reflows, the rapid-flip frame killer). Swap
   that one scheduled callback for the binary-search fit. */
if(typeof window.drawAzkar==='function'){
 var prevDrawAz153=window.drawAzkar;
 window.drawAzkar=function(){
  var realRAF=window.requestAnimationFrame;
  if(realRAF)window.requestAnimationFrame=function(cb){
   if(cb&&cb.name==='fitAzkar148')return realRAF(fitAzkar153);
   return realRAF(cb);
  };
  try{return prevDrawAz153.apply(this,arguments)}
  finally{if(realRAF)window.requestAnimationFrame=realRAF}
 };
}
function refitAzkarSoon153(){
 if(window.requestAnimationFrame)
  requestAnimationFrame(function(){azFitCache153={};fitAzkar153()});
}
if(typeof window.setAppFs==='function'){
 var prevSetFs153=window.setAppFs;
 window.setAppFs=function(v){
  var r=prevSetFs153.apply(this,arguments);
  refitAzkarSoon153();return r;
 };
}
if(typeof window.setMushafFont==='function'){
 var prevMFont153=window.setMushafFont;
 window.setMushafFont=function(f){
  var r=prevMFont153.apply(this,arguments);
  refitAzkarSoon153();return r;
 };
}
window.addEventListener('resize',refitAzkarSoon153);
window.addEventListener('orientationchange',refitAzkarSoon153);

/* rapid flipping: state advances on every tap, drawing is
   coalesced to the next frame; no animation pile-up */
var azDrawQueued153=false,azLastDraw153=0,azRapidTimer153=null;
function azQueueDraw153(){
 var pg=el('pg-azkar');
 if(pg)pg.classList.add('azrapid153');
 clearTimeout(azRapidTimer153);
 azRapidTimer153=setTimeout(function(){
  if(pg)pg.classList.remove('azrapid153')},350);
 if(azDrawQueued153)return;
 azDrawQueued153=true;
 requestAnimationFrame(function(){
  azDrawQueued153=false;azLastDraw153=Date.now();
  var page=document.querySelector('#pg-azkar .azpage');
  if(page&&page.getAnimations)
   page.getAnimations().forEach(function(a){try{a.cancel()}catch(e){}});
  if(typeof drawAzkar==='function')drawAzkar();
 });
}
if(typeof window.azGo==='function'){
 var prevAzGo153=window.azGo;
 window.azGo=function(i,dir){
  var now=Date.now();
  if(now-azLastDraw153<70||azDrawQueued153){
   /* advance state exactly as azGo does, draw once per frame */
   try{
    var list=AZKAR[azCat],st=azState();
    st.i=Math.max(0,Math.min(list.length,i));
    if(typeof azSlide!=='undefined')azSlide='';
    if(st.i>=list.length){st.done=1;save();
     if(window.checkAzkarSmart)checkAzkarSmart()}
    else if(typeof azSaveSoon==='function')azSaveSoon();
    azQueueDraw153();return;
   }catch(e){}
  }
  azLastDraw153=now;
  return prevAzGo153.apply(this,arguments);
 };
}

/* ==================================================================
   7) QURAN SEARCH: debounce typing + pruned fuzzy scan, same hits
   ================================================================== */
var qCache153=null;
function qIndex153(){
 if(qCache153)return qCache153;
 var all=(typeof normAyahs100==='function')?normAyahs100():[];
 all.forEach(function(x){
  if(!x.ws153){x.ws153=x.t.split(' ');x.ta153=x.t.replace(/ا/g,'')}});
 qCache153=all;return all;
}
if(typeof window.searchAyahs100==='function'||
   typeof searchAyahs100==='function'){
 window.searchAyahs100=function(q,limit){
  var nq=normAr(q);if(nq.length<2)return[];
  var all=qIndex153();
  var hits=all.filter(function(x){return x.t.indexOf(nq)>=0});
  if(hits.length)return hits.slice(0,limit||30);
  var nqA=nq.replace(/ا/g,'');
  if(nqA.length>=3){
   hits=all.filter(function(x){return x.ta153.indexOf(nqA)>=0});
   if(hits.length)return hits.slice(0,limit||30);
  }
  var qw=nq.split(' ').filter(Boolean);
  if(qw.length>1){
   hits=all.filter(function(x){
    return qw.every(function(w){return x.t.indexOf(w)>=0})});
   if(hits.length)return hits.slice(0,limit||30);
  }
  var scored=[];
  all.forEach(function(x){
   var score=0;
   qw.forEach(function(w){
    var best=0;
    for(var k=0;k<x.ws153.length;k++){
     var cand=x.ws153[k];
     /* length upper bound on similarity: exact prune, the
        wordSim result can never beat it, so results are
        identical to the unpruned scan */
     var ub=1-Math.abs(w.length-cand.length)/
            Math.max(w.length,cand.length);
     if(ub<=best)continue;
     var sim=wordSim(w,cand);
     if(sim>best)best=sim;
     if(best===1)break;
    }
    score+=best;
   });
   score/=qw.length;
   if(score>=0.72)scored.push({s:x.s,i:x.i,score:score});
  });
  scored.sort(function(a,b){return b.score-a.score});
  return scored.slice(0,limit||30);
 };
}
/* debounce the search inputs: the heavy handler runs once, after
   typing pauses (300ms, v162), never on every keystroke; the
   result itself is cached per query in patch157, so the
   several listeners on #qSearch never re-run the same scan */
var debTimers153={},debBypass153=false;
document.addEventListener('input',function(e){
 if(debBypass153)return;
 var t=e.target;
 if(!t||['qSearch','search','tSearch'].indexOf(t.id)<0)return;
 e.stopPropagation();
 clearTimeout(debTimers153[t.id]);
 debTimers153[t.id]=setTimeout(function(){
  debBypass153=true;
  try{t.dispatchEvent(new Event('input',{bubbles:true}))}
  finally{debBypass153=false}
 },300);
},true);

/* ==================================================================
   8) TASMEE HONESTY: no false offline claim, clear no-bridge msg
   ================================================================== */
try{if(typeof engineMode!=='undefined')engineMode='google'}catch(e){}
window.micLabel=function(){
 return '🎙️ سمّع بصوتك — تعرّف صوتي عبر الجهاز/جوجل (يحتاج إنترنت غالبًا)';
};
window.toggleEngine=function(){
 /* the old offline/google toggle changed only the label; the
    same recogniser ran either way. Say so plainly. */
 try{if(typeof engineMode!=='undefined')engineMode='google'}catch(e){}
 if(typeof refreshChunkUI==='function')refreshChunkUI();
 if(typeof toast==='function')
  toast('التعرّف الصوتي في هذا الوضع عبر الجهاز/جوجل ويحتاج إنترنت غالبًا؛ محرك التسميع الأساسي يعمل على الجهاز دون إنترنت');
};
function goldenBridge153(){
 return !!(window.Android&&Android.startGoldenTasmee);
}
var GOLDEN_NOBRIDGE153='محرك التسميع يعمل داخل نسخة الأندرويد من التطبيق؛ الميكروفون غير متاح هنا. افتح التطبيق على هاتفك للتسميع بالصوت، أو أكمل بدون صوت بكشف الكلمات.';
if(typeof window.startGoldenSession==='function'){
 var prevGolden153=window.startGoldenSession;
 window.startGoldenSession=function(){
  var r=prevGolden153.apply(this,arguments);
  if(!goldenBridge153()){
   var st=el('gStatus');if(st)st.textContent=GOLDEN_NOBRIDGE153;
   if(typeof toast==='function')toast(GOLDEN_NOBRIDGE153);
  }
  return r;
 };
}
if(typeof window.drawGolden==='function'){
 var prevDrawGolden153=window.drawGolden;
 window.drawGolden=function(){
  var r=prevDrawGolden153.apply(this,arguments);
  try{
   if(!goldenBridge153()&&typeof TS!=='undefined'&&TS&&
      TS.voice&&!TS.done&&!TS.goldenOn){
    var st=el('gStatus');if(st)st.textContent=GOLDEN_NOBRIDGE153;
   }
  }catch(e){}
  return r;
 };
}

/* ==================================================================
   4) LANGUAGE: bigger dictionary + MutationObserver, no interval
   ================================================================== */
var EN153={
'🔤 حجم خط التطبيق':'🔤 App font size',
'حجم خط التطبيق كله':'Whole app font size',
'(ما عدا المصحف، له حجمه الخاص)':'(except the mushaf, which has its own size)',
'الحالي:':'Current:','خط المصحف':'Mushaf font',
'مصحف المدينة':'Madinah mushaf',
'شهرزاد (بديل خط مكة المرخّص)':'Scheherazade (licensed Makkah-style alternative)',
'المصحف المصري':'Egyptian mushaf',
'تلوين أحكام التجويد في المصحف':'Colour tajweed rules in the mushaf',
'📸 لقطة الشاشة ومشاركة الشاشة مفتوحة. تحديد النص ونسخه مقفول.':'📸 Screenshots and screen sharing are open. Text selection and copying are locked.',
'📸 لقطة الشاشة ومشاركة الشاشة مفتوحة عادي. تحديد النص ونسخه مقفول.':'📸 Screenshots and screen sharing are open. Text selection and copying are locked.',
'👴 وضع كبار السن':'👴 Elderly mode',
'خط كبير وتمرير بطيء داخل المصحف':'Large font and slow scrolling inside the mushaf',
'تفعيل':'Enable','إيقاف التمرير':'Stop scrolling',
'السماح بالتنبيهات وإعداداتها. كل تنبيه يصلك يُسجَّل ويظهر من زر الجرس في «ملفي».':'Allow notifications and their settings. Every notification you receive is logged and shown from the bell button in Profile.',
'إشعار «هل صليت؟» بعد الأذان بنصف ساعة':'“Did you pray?” notification half an hour after adhan',
'🔔 تنبيهي إن فاتني الورد أو الأذكار أو أي عادة':'🔔 Remind me if I miss my wird, azkar or any habit',
'تجربة تنبيه الفوات الآن':'Test the missed-habit reminder now',
'🔋 السماح بالعمل في الخلفية (مهم للأذان)':'🔋 Allow background work (important for adhan)',
'الأذان تلقائيًا عند دخول كل وقت (حتى والتطبيق مغلق)':'Adhan automatically at each prayer time (even when the app is closed)',
'المنبه تلقائيًا على موعد الفجر كل يوم (صوت واهتزاز، حتى والتطبيق مغلق)':'Alarm automatically at Fajr every day (sound and vibration, even when the app is closed)',
'ℹ️ حول التطبيق والتراخيص':'ℹ️ About the app & licences',
'المصادر والتراخيص':'Sources & licences',
'صدقة جارية عن والدي رحمه الله.':'An ongoing charity for my father, may Allah have mercy on him.',
'🤲 صدقة جارية عن والدي رحمه الله':'🤲 An ongoing charity for my father, may Allah have mercy on him',
'التصحيح في التسميع مساعد وقد يخطئ، وليس بديلًا عن معلّم مجاز.':'Recitation correction is an aid and may err; it is not a substitute for a qualified teacher.',
'نص المصحف وخطه:':'Mushaf text & font:','محرك التسميع:':'Recitation engine:',
'فونيمات التسميع:':'Recitation phonemes:',
'تقسيم صفحات وسطور المصحف:':'Mushaf page & line layout:',
'التلاوات الصوتية:':'Audio recitations:','مواقيت الصلاة:':'Prayer times:',
'التعرف على حوض الوضوء:':'Wudu sink recognition:',
'🕌 إعدادات الأذان':'🕌 Adhan settings','الأذان كامل':'Full adhan',
'جزء منه':'Part of it','مدة الأذان':'Adhan length',
'🔊 مستوى صوت الأذان':'🔊 Adhan volume',
'🔊 صوت منبه الفجر':'🔊 Fajr alarm sound',
'🕌 الإقامة بعد كل صلاة':'🕌 Iqamah after each prayer',
'تفعيل الإقامة':'Enable iqamah',
'⏱️ وقت الإقامة بعد الأذان (دقيقة)':'⏱️ Iqamah time after adhan (minutes)',
'🔄 تحديث البرنامج':'🔄 App update','حفظ':'Save','إلغاء':'Cancel',
'⭐ أذكاري المفضلة':'⭐ My favourite azkar','📿 كل الأذكار':'📿 All azkar',
'🌿 عادتك اليومية':'🌿 Your daily habit','💚 دعم البيان':'💚 Support AlBayan',
'⬆️ قبل':'⬆️ Before','⬇️ بعد':'⬇️ After',
/* tasmee */
'تسميع القرآن':'Quran recitation',
'اقرأ، وسيراجع التطبيق كل كلمة':'Recite, and the app will check every word',
'التعرّف التلقائي على السورة والآية':'Automatic surah & ayah detection',
'ابدأ التلاوة وسنحدد السورة والآية':'Start reciting and we will find the surah and ayah',
'أكمل من حيث توقفت':'Continue where you stopped',
'أو اختر سورة':'Or choose a surah',
'→ عودة إلى التسميع':'→ Back to recitation',
'🎙️ جلسة التسميع':'🎙️ Recitation session',
'السورة:':'Surah:','من الآية:':'From ayah:','إلى الآية:':'To ayah:',
'▶ بدء التسميع':'▶ Start recitation',
'إعدادات محرك التسميع والتشخيص':'Recitation engine settings & diagnostics',
'مستوى صوت الميكروفون ↑ — يجب أن يتحرك أثناء الكلام':'Microphone level ↑ — it should move while you speak',
'تشخيص التسميع':'Recitation diagnostics',
'بالصوت':'With voice','اقرأ بصوتك والتطبيق يستمع ويصحّح':'Recite aloud; the app listens and corrects',
'بدون صوت':'Without voice','اقرأ في سرّك ومرّر إصبعك لتكشف الكلمات':'Read silently and swipe to reveal the words',
'الخيارات':'Options','👁 إظهار النص':'👁 Show the text',
'قراءة عادية (بدون ترتيل)':'Normal reading (without tarteel)',
'قد تكون أنسب للقراءة السريعة وللأطفال الصغار — والتصحيح يبقى صارمًا في الحروف والحركات':'May suit fast reading and young children — correction stays strict on letters and vowels',
'نطاق الآيات':'Ayah range','من آية':'From ayah','إلى آية':'To ayah',
'🎙️ ابدأ التسميع':'🎙️ Start recitation',
'📈 تقدم الحفظ':'📈 Memorisation progress',
'ابدأ جلسة تسميع وسيظهر تقدمك هنا يومًا بيوم.':'Start a recitation session and your progress will appear here day by day.',
'لا توجد سورة بهذا الاسم أو الرقم':'No surah with this name or number',
'الأحد':'Sunday','الاثنين':'Monday','الثلاثاء':'Tuesday',
'الأربعاء':'Wednesday','الخميس':'Thursday','الجمعة':'Friday','السبت':'Saturday',
'🎧 الحصري ×3':'🎧 Al-Husary ×3','🎙️ أعد تسميعها':'🎙️ Recite it again',
'→ عودة':'→ Back','إنهاء':'Finish','👁 إظهار الكلمة':'👁 Show the word',
'📜 إظهار الآية':'📜 Show the ayah','تقبّل الله منك':'May Allah accept it from you',
'اضغط الميكروفون واقرأ':'Tap the microphone and recite',
'نسمعك… اقرأ من حفظك':'Listening… recite from memory',
'بنجهز الميكروفون…':'Preparing the microphone…',
/* tools */
'🌙 الوضع الليلي / النهاري':'🌙 Night / day mode',
'↔️ بكرة بالجنب':'↔ Horizontal','↕️ بكرة رأسية (تمرير لتحت)':'↕ Vertical (scroll down)',
'🎨 التجويد الملون:':'🎨 Coloured tajweed:',
'(جازان افتراضيًا)':'(Jazan by default)','(موقعك)':'(your location)',
'🕌 البيان — مواقيت الصلاة':'🕌 AlBayan — Prayer times',
'الصلاة القادمة والعدّاد وكل المواقيت':'Next prayer, countdown and all times',
'لون الخلفية:':'Background colour:','كريمي':'Cream','أبيض':'White',
'أخضر':'Green','أسود':'Black','كحلي':'Navy','بني':'Brown',
'لون الكلام:':'Text colour:','تلقائي':'Automatic','فاتح':'Light','غامق':'Dark',
'الشفافية:':'Transparency:','شفاف تمامًا':'Fully transparent','معتم':'Opaque',
'حجم خط الويدجت:':'Widget font size:','استدارة الحواف:':'Corner roundness:',
'إطار حول الويدجت':'Border around the widget',
'أي تغيير يصل للويدجت على الشاشة الرئيسية فورًا.':'Any change reaches the home-screen widget immediately.',
'📍 موقعي':'📍 My location','🔊 تشغيل الأذان':'🔊 Play adhan','⏹ إيقاف':'⏹ Stop',
'حساب تقريبي (أم القرى) — يُرجى التأكد من تقويم منطقتك.':'Approximate calculation (Umm al-Qura) — please check your local calendar.',
'🧭 القبلة':'🧭 Qibla','اتجاه الهاتف':'Phone direction',
'تفعيل البوصلة':'Enable compass',
'أمسك الهاتف مستويًا وبعيدًا عن المعادن والمغناطيس. إن اهتز الاتجاه، حرّك الهاتف على شكل رقم 8 لمعايرة البوصلة. سيهتز الهاتف عند مواجهة القبلة.':'Hold the phone level and away from metal and magnets. If the direction shakes, move the phone in a figure 8 to calibrate the compass. The phone will vibrate when facing the qibla.',
'📖 وردي اليومي وختمتي':'📖 My daily wird & khatmah',
'⏰ منبه الفجر':'⏰ Fajr alarm','لا يتوقف إلا بعد تصوير':'It stops only after photographing',
'حوض وضوء حقيقي':'a real wudu sink',
'بالكاميرا مباشرة (بدون معرض). التطبيق يحلّل الصورة على جهازك ويبحث عن علامات الحوض: حوض أبيض واسع، فتحة صرف داكنة، وحنفية فوقه.':'with the camera directly (no gallery). The app analyses the photo on your device and looks for sink signs: a wide white basin, a dark drain hole, and a tap above it.',
'📷 تسجيل حوضي (أول مرة)':'📷 Register my sink (first time)',
'🔍 تجربة التعرف الآن':'🔍 Test recognition now','حذف التسجيل':'Delete registration',
'التوقيت:':'Timing:','قبل الفجر بـ30 دقيقة':'30 minutes before Fajr',
'قبل الفجر بـ15 دقيقة':'15 minutes before Fajr','عند أذان الفجر تمامًا':'Exactly at Fajr adhan',
'بعد الفجر بـ15 دقيقة':'15 minutes after Fajr','تجربة الآن':'Test now',
'📸 التقطت صورة حوض الوضوء — إيقاف':'📸 I photographed the wudu sink — stop',
'✕ إلغاء التجربة':'✕ Cancel test',
'دعمك بنشر التطبيق والدعاء صدقة جارية بإذن الله.':'Supporting by sharing the app and making dua is an ongoing charity, by Allah’s leave.',
'🤲 زر الدعم — شارك التطبيق':'🤲 Support button — share the app',
'طريقة الورد':'Wird method','عدد صفحات يوميًا':'Pages per day',
'ختمة على عدد أيام':'Khatmah over a number of days',
'صفحات يوميًا':'Pages per day','الختمة على كم يوم؟ (اختياري)':'Khatmah over how many days? (optional)',
'غير محدد':'Not set','رقم آخر…':'Another number…','عدد الأيام':'Number of days',
'▶ أكمل من آخر موضع':'▶ Continue from last place',
'✔ أتممت الورد':'✔ I completed the wird',
'✅ أتممت الورد — اضغط للإلغاء':'✅ Wird completed — tap to undo',
'خصّصه كما تشاء: مثلًا 3 صفحات يوميًا، أو ختمة على 30 يومًا. الصفحات التي تفتحها تُعرض كتقدم فقط ولا تُتمّ الورد تلقائيًا؛ الإتمام بعلامة صح يدوية تضغطها أنت بنفسك بعد القراءة فعلًا.':'Customise it as you like: e.g. 3 pages a day, or a khatmah over 30 days. Pages you open count as progress only and never complete the wird automatically; completion is a manual check you tap yourself after actually reading.',
/* audio */
'استمع عبر الإنترنت، أو حمّل السورة داخل التطبيق للاستماع دون إنترنت. لا تُحمَّل أي ملفات إلا بطلبك. مصدر الصوت: everyayah.com مع نسبة التلاوة لقارئها.':'Listen online, or download the surah inside the app to listen offline. No files are downloaded except at your request. Audio source: everyayah.com, credited to its reciter.',
/* tasbeeh / profile labels */
'اختر الذكر، ويُحسب كل ذكر على حدة: اليوم والشهر والجلسة والمجموع الكلي':'Choose a dhikr; each is counted separately: today, month, session and grand total',
'+ إضافة ذكر':'+ Add dhikr','نص الذكر:':'Dhikr text:','إضافة الذكر':'Add dhikr',
'العدد المستهدف:':'Target count:','الهدف:':'Target:',
'آية اليوم':'Ayah of the day','تفسيرها ومعناها':'Its tafsir & meaning',
'📖 اقرأها في المصحف':'📖 Read it in the mushaf',
'الربط الذكي:':'Smart link:','إضافة المهمة':'Add task',
'↩️ تراجع عن الحذف':'↩️ Undo deletion',
'👤 ملفي':'👤 Profile','⚙️ الإعدادات':'⚙️ Settings',
'🔖 علامة الوقوف':'🔖 Stopping mark','☰ الفهرس':'☰ Index',
'🌙 الليلي / النهاري':'🌙 Night / Day','☀️ النهاري':'☀️ Day','🌙 الليلي':'🌙 Night',
'👴 تمرير بطيء':'👴 Slow scroll','🎨 تجويد:':'🎨 Tajweed:',
/* status / toast strings in settings, tools, tasmee */
'هذه السورة غير محمّلة بعد لهذا القارئ — اضغط «تحميل داخل التطبيق» أولًا.':'This surah is not downloaded yet for this reciter — tap “Download in app” first.',
'تعذر التشغيل — تحقق من الإنترنت ثم حاول مجددًا.':'Playback failed — check the internet and try again.',
'حُذف التحميل المحدد من داخل التطبيق.':'The selected download was deleted from the app.',
'التحميل جارٍ الآن لهذه السورة، فلم يُحذف شيء — انتظر انتهاء التحميل ثم احذف.':'This surah is downloading right now, so nothing was deleted — wait for the download to finish, then delete.',
'هذه التلاوة تعمل الآن ولم يتأكد إيقافها، فلم يُحذف شيء — أوقف التشغيل ثم حاول الحذف مجددًا.':'This recitation is playing and its stop could not be confirmed, so nothing was deleted — stop playback, then try deleting again.',
'لا يوجد تحميل محفوظ لهذه السورة عند هذا القارئ، فلم يُحذف شيء.':'There is no saved download of this surah for this reciter, so nothing was deleted.',
'الحذف جارٍ بالفعل لهذه السورة — انتظر لحظة ثم حدّث القائمة.':'Deletion is already in progress for this surah — wait a moment, then refresh the list.',
'تعذر حذف التحميل — حاول مجددًا.':'Could not delete the download — try again.',
'حذف التحميل متاح في نسخة الأندرويد.':'Deleting downloads is available in the Android app.',
'انتهت السورة — تقبّل الله منك.':'Surah finished — may Allah accept it from you.',
'اضغط «اختيار» لاختيار ملف من جهازك':'Tap “Choose” to pick a file from your device',
'⭐ أُضيف إلى أذكارك المفضلة':'⭐ Added to your favourite azkar',
'✅ البيانات محدّثة، لا جديد':'✅ Data is up to date, nothing new',
'البيانات محدّثة — لا جديد':'Data is up to date — nothing new',
'يُنزَّل عند الاختيار':'Downloaded when chosen',
'معاني الكلمات (بالإنجليزية حاليًا)':'Word meanings (currently in English)',
'داخل التطبيق — يعمل دون إنترنت':'Inside the app — works offline',
'الأذان: جزء منه (أول ٤٥ ثانية)':'Adhan: part of it (first 45 seconds)',
'تعذّر التنزيل — سيُستخدم الأذان الافتراضي حتى ينجح':'Download failed — the default adhan will be used until it succeeds',
'⬇️ جارٍ تنزيل صوت الإقامة داخل التطبيق…':'⬇️ Downloading the iqamah sound inside the app…',
'🔖 إلغاء علامة الوقوف عن هذه الصفحة':'🔖 Remove the stopping mark from this page',
'🔖 ضع علامة الوقوف على هذه الصفحة':'🔖 Put the stopping mark on this page',
'تم تغيير خط المصحف':'Mushaf font changed',
'أُزيل من المفضلة':'Removed from favourites',
'⭐ أُضيف إلى المفضلة':'⭐ Added to favourites'
};
/* phrase replacements, UI sections only, longest first */
var PH153=[
['الصفحة كاملة أمامك والكلمات مخفية؛ اقرأ من حفظك وستظهر كلمة كلمة: الصحيحة خضراء، وخطأ الحركات برتقالي، والخاطئة حمراء. يعمل دون إنترنت على الجهاز.',
 'The full page is before you with the words hidden; recite from memory and they appear word by word: correct in green, vowel errors in orange, wrong in red. The recitation engine runs on the device, offline.'],
['محرك التسميع — يعمل على الجهاز دون إنترنت ودون تتبّع، ولا يُرسل الصوت لأي خادم. الإسناد في الإعدادات ← حول التطبيق والتراخيص.',
 'Recitation engine — runs on the device, offline, with no tracking; audio is never sent to any server. Attribution in Settings ← About the app & licences.'],
['محرك التسميع يعمل على الجهاز دون إنترنت ودون إرسال الصوت لأي خادم. التصحيح مساعد وقد يخطئ، وليس بديلًا عن معلّم مجاز.',
 'The recitation engine runs on the device, offline, without sending audio to any server. Correction is an aid and may err; it is not a substitute for a qualified teacher.'],
['لأفضل نتيجة: سجّل حوضك أول مرة، فيقارن التطبيق صورتك عند الفجر بحوضك المسجل، إضافة إلى التعرف العام على علامات الحوض (حوض واسع، فتحة صرف داكنة، حنفية فوقه). صوّر الحوض كاملًا من الأعلى في إضاءة جيدة؛ فالصورة العادية لا توقف المنبه. يمكنك تسجيل أكثر من صورة من زوايا مختلفة لزيادة الدقة.',
 'For the best result: register your sink first, so the app compares your Fajr photo with your registered sink, in addition to general sink-sign recognition (wide basin, dark drain hole, tap above it). Photograph the whole sink from above in good light; an ordinary photo will not stop the alarm. You can register several photos from different angles for more accuracy.'],
['📱 يوجد أيضًا ويدجت للشاشة الرئيسية: اضغط مطوّلًا على الشاشة الرئيسية ← Widgets ← البيان ← مواقيت الصلاة. بعد إضافته اضغط عليه مطوّلًا لتكبيره أو تصغيره من الأطراف، وسيتكيّف شكله مع الحجم تلقائيًا.',
 '📱 There is also a home-screen widget: long-press the home screen ← Widgets ← AlBayan ← Prayer times. After adding it, long-press to resize it from the edges; its shape adapts to the size automatically.'],
['بالجنب: انزلاق خفيف شفاف. رأسي: الصفحات تحت بعضها وتمرير مستمر لتحت وفوق من غير أي حركة انتقالية.',
 'Horizontal: a light transparent slide. Vertical: pages stacked with continuous scrolling up and down, no transition motion.'],
['البيان — مصحف وأذكار ومواقيت صلاة وتسميع صوتي، مجانًا بلا إعلانات.',
 'AlBayan — mushaf, azkar, prayer times and voice recitation, free with no ads.'],
['آيات تحتاج مراجعة','Ayahs needing review'],
['أخطأت فيها','you erred in it'],[' مرة)',' times)'],
['وردك اليوم:','Your wird today:'],['صفحة','pages'],
['أتممت ورد اليوم بعلامتك اليدوية','You completed today’s wird with your manual check'],
['يومًا','days'],['آية متقنة • آخر ٧ أيام:','mastered ayahs • last 7 days:'],
['اليوم:','Today:'],['آية','ayahs'],['مكية','Meccan'],['مدنية','Medinan'],
['الفاتحة','Al-Fatiha'],
['الفجر','Fajr'],['الظهر','Dhuhr'],['العصر','Asr'],['المغرب','Maghrib'],['العشاء','Isha'],
['الصلاة القادمة','Next prayer'],['متبقي','remaining']
];
var PH153_PLACEHOLDERS={
'ابحث باسم السورة أو رقمها':'Search by surah name or number',
'ابحث في الحديث…':'Search hadith…','ابحث في الأحاديث…':'Search hadiths…',
'ابحث في الأدعية…':'Search duas…','ابحث عن شيخ…':'Search reciter…',
'ابحث عن سورة أو كلمة أو رقم صفحة…':'Search surah, word or page number…',
'ابحث عن سورة أو كلمة في الآيات…':'Search surah or a word in the ayahs…',
'مهمة جديدة… (مثلًا: الصلاة على النبي 1000)':'New task… (e.g. salawat 1000)'
};
var SKIP153='#rBody,#vPages,.aztext,.azfit,.hitem,.hadithitem,.duaItem,'+
 '.gtext,.gword,.asmadetail,#ayahDay,#ayahDayTafsir,#ayahDayWords,'+
 '#duaDay,.ayah,#dhikrName,#dhikrPhrase,.tsurah h4,option,script,style';
var langApplying153=false;
function langIsEn153(){
 return typeof S!=='undefined'&&S.lang82==='en';
}
function applyLang153(){
 if(!langIsEn153()||langApplying153)return;
 langApplying153=true;
 try{
  if(typeof window.__applyLang82==='function')window.__applyLang82();
  var scopes=['nav','#pg-settings','#pg-tools','#pg-tasmee',
   '#pg-tasbeeh','#pg-profile','#indexDrawer','#modal','header',
   '#pg-reader .rollbar','#toast'];
  scopes.forEach(function(sel){
   document.querySelectorAll(sel).forEach(function(root){
    var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(function(n){
     var parent=n.parentElement;
     if(!parent||parent.closest(SKIP153))return;
     var t=n.nodeValue.trim();
     if(t&&EN153[t]){n.nodeValue=n.nodeValue.replace(t,EN153[t]);return}
     if(sel==='#pg-settings'||sel==='#pg-tools'||sel==='#pg-tasmee'){
      var v=n.nodeValue;
      for(var i=0;i<PH153.length;i++)
       if(v.indexOf(PH153[i][0])>=0)
        v=v.split(PH153[i][0]).join(PH153[i][1]);
      if(v!==n.nodeValue)n.nodeValue=v;
     }
    });
   });
  });
  document.querySelectorAll('input[placeholder]').forEach(function(inp){
   if(PH153_PLACEHOLDERS[inp.placeholder])
    inp.placeholder=PH153_PLACEHOLDERS[inp.placeholder];
  });
  document.querySelectorAll('[aria-label]').forEach(function(e2){
   var a=e2.getAttribute('aria-label');
   if(a&&EN153[a.trim()])e2.setAttribute('aria-label',EN153[a.trim()]);
  });
 }finally{langApplying153=false}
}
var langQueued153=false;
function queueLang153(){
 if(langQueued153||!langIsEn153())return;
 langQueued153=true;
 requestAnimationFrame(function(){
  langQueued153=false;applyLang153();fixVersionLabels153()});
}
if(window.MutationObserver&&document.body){
 new MutationObserver(function(muts){
  if(langApplying153||!langIsEn153())return;
  for(var i=0;i<muts.length;i++){
   var m=muts[i];
   if(m.type==='characterData'&&
      /[ء-ي]/.test(m.target.nodeValue||'')){
    var p=m.target.parentElement;
    if(p&&p.closest('.pclock,.pnext,.pcount,#gStatus,#gDiag'))continue;
    queueLang153();return}
   if(m.addedNodes&&m.addedNodes.length){queueLang153();return}
  }
 }).observe(document.body,{childList:true,subtree:true,
  characterData:true});
}
if(typeof window.setLang82==='function'){
 var prevSetLang153=window.setLang82;
 window.setLang82=function(l){
  var r=prevSetLang153.apply(this,arguments);
  if(l==='en')queueLang153();
  return r;
 };
}

/* ---------- boot ---------- */
function boot153(){
 fixVersionLabels153();
 if(langIsEn153())applyLang153();
 /* settings card is injected by patch140 on a timer; catch the
    version label and language when it lands */
 setTimeout(function(){fixVersionLabels153();queueLang153()},400);
 setTimeout(function(){fixVersionLabels153();queueLang153()},1500);
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',boot153);
else boot153();

window.__v153={version:153,hadithSearch:hadithSearch153,
 normH:normH153,fitAzkar:fitAzkar153,applyLang:applyLang153,
 EN:EN153,PH:PH153,hadithState:function(){return H153},
 buildHadithIndex:hadithIndexSlice153};
['__v152','__v151','__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){if(window[k])window[k].version=153});
})();
