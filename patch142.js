/* AlBayan v142 (2026-12-22, Mohamed «نفّذ»):
   1) Mushaf landscape on a normal phone: ONE enlarged page filling
      the width, big clear lines, vertical scroll inside the page,
      no green screen, no clipped ayahs. Wide / foldable screens:
      TWO pages side by side in printed reading order (odd right,
      even left), flipping two pages at a time.
      Geometry: the official 15-line page is typeset once at a
      canonical width (so the typesetter's font/kashida maths stay
      in their approved range) and zoomed to fill the real screen.
      Lines, words, tajweed, madda, long-press tafsir unchanged.
   2) Profile: «ملفي» + bell first (resume card after .bellbar,
      fixed in patch140 injectResume + enforced here).
   3) Tasbeeh bottom nav behaves like Profile: content scrolls
      behind the transparent floating nav, visible above and
      below it; the last content can scroll clear above it.
   4) Pinch zoom in the WHOLE app (Mohamed: still not working on
      his device): two fingers anywhere. In the mushaf it drives
      the mushaf font scale only; everywhere else the app font
      scale only. The two settings stay separate and in sync.
      Native WebView zoom is disabled in MainActivity and the
      viewport forbids user scaling, so the gesture reaches JS. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}
function readerVisible(){var r=el('pg-reader');return r&&!r.classList.contains('hidden')}
function flipMode(){return !(window.pageMode&&pageMode()==='scroll')}

/* ---------- CSS ---------- */
var css=document.createElement('style');css.id='v142css';css.textContent=[
"/* pinch: browser/WebView must not take the two-finger gesture",
"   anywhere; pan-x/pan-y keep normal scrolling, pinch goes to JS */",
"html,body,main,section,nav,#dhikrCounter{touch-action:pan-x pan-y!important}",
"/* ---- tasbeeh nav like profile: no reserved solid strip;",
"   the list runs the full height behind the transparent nav,",
"   and its inner bottom padding lets the last card scroll",
"   clear above the nav ---- */",
"#pg-tasbeeh{padding-bottom:0!important}",
"#dhikrList{height:100%!important;overflow-y:auto!important;padding-bottom:calc(124px/var(--appz,1))!important}",
"#dhikrCounter{height:100%!important;overflow-y:auto!important;padding-bottom:calc(110px/var(--appz,1))!important;box-sizing:border-box}",
"/* ---- landscape / spread mushaf ---- */",
"#spread142{height:100dvh}",
"#mPage2{display:none}",
"body.land142 #pg-reader,body.spread142 #pg-reader{background:radial-gradient(120% 90% at 50% 0%,#faf5e9 0%,#f7f0de 55%,#efe5cf 100%)!important}",
"body.dark.land142 #pg-reader,body.dark.spread142 #pg-reader{background:radial-gradient(120% 90% at 50% 0%,#173a2b 0%,#102a20 55%,#0b2017 100%)!important}",
"body.land142 #spread142{display:block;height:100dvh}",
"body.land142 #pg-reader #mPage.mushafpage{width:100%!important;max-width:none!important;height:100dvh!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;display:block!important;margin:0!important}",
"body.spread142 #spread142{display:flex;flex-direction:row;height:100dvh;overflow-y:auto;overflow-x:hidden}",
"body.spread142 #pg-reader #mPage.mushafpage,body.spread142 #mPage2{flex:0 0 50%!important;width:50%!important;max-width:50%!important;height:auto!important;min-height:100dvh!important;overflow:hidden!important;display:block!important;margin:0!important;position:relative}",
"body.spread142 #mPage2{box-shadow:inset -18px 0 28px -18px rgba(90,70,30,.45)}",
"body.spread142.vmode142 #mPage2{display:none!important}",
"body.vmode142 #spread142{display:none!important}",
"body.spread142 #rTitle,body.spread142 #pg-reader .pgprog{display:none!important}",
"body.land142 #pg-reader #rBody,body.spread142 #pg-reader #rBody,#pg-reader #rBody2,",
"body.land142 #pg-reader #vPages .vbody,body.spread142 #pg-reader #vPages .vbody,",
"body.land142 #pg-reader #rollUnder .ubody,body.spread142 #pg-reader #rollUnder .ubody{",
" width:var(--w142)!important;height:var(--h142)!important;zoom:var(--z142);",
" flex:none!important;overflow:hidden!important;margin:0 auto!important}",
"body.land142 #vPages .vpage{height:auto!important;min-height:0!important;display:block!important}",
"/* patch140 landscape forced 54px rows; v142 rows are exactly",
"   the official pitch (avail/15) at every geometry */",
"body.land142 #pg-reader #rBody.mgrid:not(.opening) .mline,body.spread142 #pg-reader #rBody.mgrid:not(.opening) .mline,",
"body.land142 #pg-reader #rBody.mgrid:not(.opening) .mhead,body.spread142 #pg-reader #rBody.mgrid:not(.opening) .mhead,",
"#pg-reader #rBody2.mgrid:not(.opening) .mline,#pg-reader #rBody2.mgrid:not(.opening) .mhead,",
"body.land142 #pg-reader #vPages .vbody.mgrid:not(.opening) .mline,body.spread142 #pg-reader #vPages .vbody.mgrid:not(.opening) .mline,",
"body.land142 #pg-reader #vPages .vbody.mgrid:not(.opening) .mhead,body.spread142 #pg-reader #vPages .vbody.mgrid:not(.opening) .mhead,",
"body.land142 #pg-reader #rollUnder .ubody.mgrid:not(.opening) .mline,body.spread142 #pg-reader #rollUnder .ubody.mgrid:not(.opening) .mline,",
"body.land142 #pg-reader #rollUnder .ubody.mgrid:not(.opening) .mhead,body.spread142 #pg-reader #rollUnder .ubody.mgrid:not(.opening) .mhead{height:var(--pitch)!important;flex:0 0 var(--pitch)!important}",
"body.land142 #pg-reader #rBody.mgrid.opening .mline,body.spread142 #pg-reader #rBody.mgrid.opening .mline,",
"#pg-reader #rBody2.mgrid.opening .mline,",
"body.land142 #pg-reader #vPages .vbody.mgrid.opening .mline,body.spread142 #pg-reader #vPages .vbody.mgrid.opening .mline{height:calc(100%/11)!important;flex:0 0 calc(100%/11)!important}",
"body.land142 #pg-reader #vPages .vpage.mushafpage{max-width:none!important;width:100%!important;margin:0!important}",
"body.spread142 #pg-reader #vPages .pair142 .vpage.mushafpage{max-width:50%!important;width:50%!important;margin:0!important}",
"body.land142 #rollUnder .mushafpage,body.spread142 #rollUnder .mushafpage{height:100dvh!important;display:block!important;overflow:hidden!important}",
".pair142{display:flex;flex-direction:row}",
".pair142 .vpage{flex:0 0 50%!important;width:50%!important;max-width:50%!important;height:auto!important;min-height:100dvh!important;display:block!important;margin:0!important}",
".flipclone142{position:fixed;inset:0;z-index:70;pointer-events:none;overflow:hidden;transition:transform .34s cubic-bezier(.25,.8,.35,1);will-change:transform;box-shadow:0 0 44px rgba(0,0,0,.35);background:#faf5e9}",
"body.dark .flipclone142{background:#102a20}"
].join('\n');
/* append to BODY, not head: the app has <style> blocks throughout
   the body, and a head stylesheet loses to them in cascade order
   at equal specificity (tasbeeh padding-bottom stayed 96px) */
(document.body||document.head).appendChild(css);

/* ---------- spread container + second page ---------- */
var reader=el('pg-reader'),mp=el('mPage'),spread=null,mp2=null,rb2=null;
if(reader&&mp){
 spread=document.createElement('div');spread.id='spread142';
 reader.insertBefore(spread,mp);
 mp2=document.createElement('div');
 mp2.className='mushafpage';mp2.id='mPage2';
 mp2.innerHTML='<div class="markribbon hidden" id="markRibbon2">🔖</div>'
  +'<div class="pghead"><span id="pgSurah2"></span><span id="pgPage2"></span><span id="pgJuz2"></span></div>'
  +'<div id="rBody2"></div>'
  +'<div class="pgfoot" id="pgFoot2"></div>';
 spread.appendChild(mp);spread.appendChild(mp2);
 rb2=el('rBody2');
}

/* ---------- mode + geometry ---------- */
function mode142(){
 var w=window.innerWidth||412,h=window.innerHeight||915;
 if(w>=760&&h>=700)return 'spread';
 if(w>h)return 'land';
 return 'port';
}
var lastGeoKey='',lastLandPage=0;
function applyMode(){
 var m=mode142(),w=window.innerWidth||412,h=window.innerHeight||915;
 var scale=window.__mfsScale88||1,ps=Math.max(1,scale);
 document.body.classList.toggle('land142',m==='land');
 document.body.classList.toggle('spread142',m==='spread');
 document.body.classList.toggle('vmode142',!flipMode());
 if(m==='port'){lastGeoKey='port'+w+'x'+h;return m}
 var z,Wc,Hc;
 if(m==='land'){
  var targetFs=Math.max(38,Math.min(52,w*0.052));
  z=targetFs/25;Wc=(w-48)/z;Hc=810*ps;
 }else{
  var pageW=w/2,pitchEff=(h-112)/15;
  var tFs=Math.max(18,Math.min(pageW*0.0563,pitchEff/1.72));
  z=tFs/25;Wc=(pageW-48)/z;Hc=((h-112)/z)*ps;
 }
 if(reader){
  reader.style.setProperty('--w142',Wc.toFixed(1)+'px');
  reader.style.setProperty('--h142',Hc.toFixed(1)+'px');
  reader.style.setProperty('--z142',z.toFixed(4));
 }
 var key=m+w+'x'+h+'s'+scale;
 if(key!==lastGeoKey){
  lastGeoKey=key;
  window.__mGeo=null; /* frozen portrait geometry must not leak in */
  [el('rBody'),rb2].forEach(function(b){
   if(b){delete b.dataset.mgridKey;delete b.dataset.frozenPage}});
  document.querySelectorAll('#vPages .vbody,#rollUnder .ubody')
   .forEach(function(b){delete b.dataset.mgridKey});
 }
 return m;
}

/* ---------- page content builder (second page / vertical pairs) ---------- */
function pageContent142(pg,idPrefix){
 var h='',first=null,lastSurah=null;
 QURAN.forEach(function(s){s.ayahs.forEach(function(a,i){
  if(a[5]!==pg)return;
  if(!first)first=[s,i];
  if(lastSurah!==s.n){lastSurah=s.n;
   if(i===0)h+=head127(s,pg)
    +(s.n!==9&&s.n!==1?'<div class="bism">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>':'')}
  h+=rubMark(s,i)+'<span class="ayah" id="'+idPrefix+s.n+'_'+(i+1)
   +'" onclick="ayahTap('+s.n+','+i+')">'+ayahShown(s,i)
   +' <span class="anum"><b>۝'+arNum(i+1)+'</b></span></span> ';
 })});
 h+=tailHead127(pg);
 return {h:h,first:first};
}
function pairOdd(pg){return pg%2===1?pg:pg-1}
function otherPage(){var o=pairOdd(curPage);return curPage===o?o+1:o}
function renderSecond(){
 if(!mp2||!rb2)return;
 var pg=otherPage();
 /* odd page right, even left: RTL flex row puts order 1 at right */
 var oddIsMain=(curPage%2===1);
 mp.style.order=oddIsMain?'1':'2';
 mp2.style.order=oddIsMain?'2':'1';
 mp2.dataset.page=pg;
 var c=pageContent142(pg,'ay2_');
 rb2.innerHTML=c.h;
 delete rb2.dataset.mgridKey;
 if(c.first){
  el('pgSurah2').textContent=c.first[0].name;
  el('pgJuz2').textContent='الجزء '+arNum(c.first[0].ayahs[c.first[1]][6]);
  el('pgPage2').textContent=(typeof rubLabel106==='function')?rubLabel106(c.first[0],c.first[1]):'';
 }
 el('pgFoot2').innerHTML='<span>'+arNum(pg)+'</span>';
 var rib=el('markRibbon2');
 if(rib)rib.classList.toggle('hidden',
  !(typeof S!=='undefined'&&S.mark&&S.mark.page===pg));
 if(window.__fitBodyFull)window.__fitBodyFull(rb2);
 var n=el('pgNum');
 if(n)n.textContent='صفحتا '+arNum(pairOdd(curPage))+'–'+arNum(pairOdd(curPage)+1)+' / '+arNum(604);
}

/* ---------- vertical spread: pairs of pages, continuous scroll ---------- */
function pageEl142(pg){
 var d=document.createElement('div');
 d.className='mushafpage vpage';d.dataset.page=pg;
 if(pg>604){d.innerHTML='<div class="vbody"></div>';return d}
 var c=pageContent142(pg,'vay');
 d.innerHTML='<div class="pghead"><span>'+(c.first?c.first[0].name:'')
  +'</span><span>'+(c.first&&typeof rubLabel106==='function'?rubLabel106(c.first[0],c.first[1]):'')
  +'</span><span>الجزء '+(c.first?arNum(c.first[0].ayahs[c.first[1]][6]):'')
  +'</span></div><div class="vbody">'+c.h+'</div>'
  +'<div class="pgfoot"><span>'+arNum(pg)+'</span></div>';
 d._first=c.first;
 return d;
}
function pairEl142(odd){
 var row=document.createElement('div');
 row.className='pair142';row.dataset.odd=odd;
 row.appendChild(pageEl142(odd));
 row.appendChild(pageEl142(odd+1));
 return row;
}
function fitPair142(row){
 row.querySelectorAll('.vbody').forEach(function(b){
  delete b.dataset.mgridKey;
  if(window.__fitBodyFull)window.__fitBodyFull(b);});
}
var vBusy142=false,vSuppress142=0,lastMode142='';
function renderVertical142(){
 var box=el('vPages');if(!box||!mp)return;
 mp.classList.add('hidden');if(mp2)mp2.classList.add('hidden');
 box.classList.remove('hidden');box.innerHTML='';
 var odd=pairOdd(curPage);
 [odd-2,odd,odd+2,odd+4].forEach(function(o){
  if(o<1||o>603)return;
  var row=pairEl142(o);box.appendChild(row);fitPair142(row);});
 vSuppress142=Date.now()+900;
 var cur=box.querySelector('[data-odd="'+odd+'"]');
 if(cur)box.scrollTop=cur.offsetTop;
 requestAnimationFrame(function(){
  var c2=box.querySelector('[data-odd="'+odd+'"]');
  if(c2)box.scrollTop=c2.offsetTop;
 });
 var n=el('pgNum');
 if(n)n.textContent='صفحتا '+arNum(odd)+'–'+arNum(odd+1)+' / '+arNum(604);
}
/* the original vertical scroller must not run in spread mode:
   it appends single pages and would break the pairs */
document.addEventListener('scroll',function(e){
 if(mode142()==='spread'&&!flipMode()&&e.target===el('vPages')){
  e.stopPropagation();onVScroll142();}
},true);
function onVScroll142(){
 var box=el('vPages');if(!box||vBusy142||Date.now()<vSuppress142)return;
 var mid=box.scrollTop+box.clientHeight*0.35,best=null;
 box.querySelectorAll('.pair142').forEach(function(r){
  if(r.offsetTop<=mid)best=r;});
 if(best){
  var odd=+best.dataset.odd;
  if(curPage!==odd&&curPage!==odd+1){
   curPage=odd;
   var c=pageContent142(odd,'vay');
   if(c.first){cur=c.first[0].n;
    S.bookmark={s:cur,a:c.first[1]+1,page:odd,ts:Date.now()};save();
    if(typeof drawMark==='function')drawMark();}
   var n=el('pgNum');
   if(n)n.textContent='صفحتا '+arNum(odd)+'–'+arNum(odd+1)+' / '+arNum(604);
  }
 }
 var rows=box.querySelectorAll('.pair142');if(!rows.length)return;
 var firstOdd=+rows[0].dataset.odd,lastOdd=+rows[rows.length-1].dataset.odd;
 if(box.scrollTop+box.clientHeight>box.scrollHeight-box.clientHeight*0.7&&lastOdd<603){
  vBusy142=true;
  var row=pairEl142(lastOdd+2);box.appendChild(row);fitPair142(row);
  rows=box.querySelectorAll('.pair142');
  while(rows.length>5){var hh=rows[0].offsetHeight;rows[0].remove();
   box.scrollTop-=hh;rows=box.querySelectorAll('.pair142');}
  vBusy142=false;
 }else if(box.scrollTop<box.clientHeight*0.7&&firstOdd>1){
  vBusy142=true;
  var row2=pairEl142(firstOdd-2);
  box.insertBefore(row2,box.firstChild);fitPair142(row2);
  box.scrollTop+=row2.offsetHeight;
  rows=box.querySelectorAll('.pair142');
  while(rows.length>5){rows[rows.length-1].remove();
   rows=box.querySelectorAll('.pair142');}
  vBusy142=false;
 }
}

/* ---------- render / nav / flip wrappers ---------- */
if(typeof window.renderPage==='function'){
 var _render=window.renderPage;
 window.renderPage=function(){
  var m=applyMode();
  if(m==='spread'&&!flipMode()&&readerVisible()){
   renderVertical142();return;}
  if(mp2)mp2.classList.remove('hidden');
  var out=_render.apply(this,arguments);
  if(m==='spread'&&flipMode()&&readerVisible())renderSecond();
  if(m==='land'&&flipMode()&&curPage!==lastLandPage){
   lastLandPage=curPage;if(mp)mp.scrollTop=0;}
  return out;
 };
}
if(typeof window.pageNav==='function'){
 var _nav=window.pageNav;
 window.pageNav=function(d){
  /* spread: one flip = two pages, like the printed mushaf */
  if(mode142()==='spread'&&flipMode()&&Math.abs(d)===1)
   return _nav(d*2);
  return _nav(d);
 };
}
if(typeof window.flipClone==='function'){
 var _flip=window.flipClone;
 window.flipClone=function(dir){
  var m=mode142();
  if(m==='port'||!dir||!flipMode())return _flip(dir);
  try{
   document.querySelectorAll('.flipclone142,.flipclone141')
    .forEach(function(e){e.remove()});
   if(mp)mp.style.transform='translateX(0px)';
   var c=spread.cloneNode(true);
   c.removeAttribute('id');
   c.querySelectorAll('[id]').forEach(function(e){e.removeAttribute('id')});
   c.classList.add('flipclone142');
   c.style.transform='translateX(0px)';
   document.body.appendChild(c);
   var cm=c.querySelector('.mushafpage');
   if(m==='land'&&cm&&mp)cm.scrollTop=mp.scrollTop;
   if(m==='spread')c.scrollTop=spread.scrollTop;
   var W=window.innerWidth||412,sgn=dir>0?1:-1;
   requestAnimationFrame(function(){requestAnimationFrame(function(){
    c.style.transform='translateX('+(sgn*W)+'px)';
    setTimeout(function(){c.remove()},400);
   });});
  }catch(e){}
 };
}

/* ---------- land/spread flip touch: drag-follow DISABLED in
   both modes (the reel only knows the single main page and
   would tear the spread / fight the landscape scroll).
   Swipe or edge-tap flips, long-press tafsir, tap toggles bars,
   vertical scroll stays native. ---------- */
var spDrag=null,suppressClick142=0;
function ayahFromTarget(t){
 var a=t.closest?t.closest('#pg-reader .ayah'):null;if(!a)return null;
 var oc=a.getAttribute&&a.getAttribute('onclick');
 if(oc){var m=oc.match(/ayahTap\((\d+)\s*,\s*(\d+)\)/);
  if(m)return{s:+m[1],i:+m[2]};}
 return null;
}
document.addEventListener('touchstart',function(e){
 if(mode142()==='port'||!flipMode()||!readerVisible())return;
 if(e.touches.length!==1){if(spDrag&&spDrag.timer)clearTimeout(spDrag.timer);spDrag=null;return}
 if(!e.target.closest||!e.target.closest('#spread142'))return;
 if(e.target.closest('button,input,select,#rollbar'))return;
 e.stopPropagation();
 var info=ayahFromTarget(e.target);
 spDrag={x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0,
  active:false,t:Date.now(),info:info,timer:null,long:false};
 if(info)spDrag.timer=setTimeout(function(){
  if(!spDrag)return;spDrag.long=true;suppressClick142=Date.now()+800;
  if(typeof ayahTap==='function'){ayahTap(info.s,info.i);
   if(navigator.vibrate)navigator.vibrate(25);}
 },480);
},{passive:true,capture:true});
document.addEventListener('touchmove',function(e){
 if(!spDrag||e.touches.length!==1)return;
 var dx=e.touches[0].clientX-spDrag.x,dy=e.touches[0].clientY-spDrag.y;
 if(dx*dx+dy*dy>144&&spDrag.timer){clearTimeout(spDrag.timer);spDrag.timer=null}
 if(!spDrag.active&&Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)*1.3)
  spDrag.active=true;
 if(spDrag.active){spDrag.dx=dx;e.stopPropagation();}
},{passive:false,capture:true});
function spEnd(e){
 if(!spDrag)return;
 var d=spDrag;spDrag=null;
 if(d.timer)clearTimeout(d.timer);
 e.stopPropagation();
 if(d.long)return;
 if(d.active){
  suppressClick142=Date.now()+700;
  if(Math.abs(d.dx)>55)pageNav(d.dx>0?1:-1);
  return;
 }
 if(Date.now()-d.t<=400){
  suppressClick142=Date.now()+700;
  document.body.classList.toggle('bars-on');
 }
}
document.addEventListener('touchend',function(e){
 if(spDrag)spEnd(e);
},{passive:true,capture:true});
document.addEventListener('touchcancel',function(e){
 if(spDrag)spEnd(e);
},{passive:true,capture:true});

/* ---------- pinch zoom in the WHOLE app ----------
   Reader: mushaf font scale only (__applyScale88, same as its
   settings slider). Everywhere else: app font scale only
   (setAppFs, same as its settings slider). Default is a detent
   in both: pinching back stops AT default, never overshoots. */
var pinch142=null,pinchAt142=0;
function dist142(t){var dx=t[0].clientX-t[1].clientX,
 dy=t[0].clientY-t[1].clientY;return Math.sqrt(dx*dx+dy*dy)}
function pinchTarget142(ratio){
 if(!pinch142)return;
 if(pinch142.kind==='mushaf'){
  var t=pinch142.start*ratio;
  if(Math.abs(t-1)<=0.06)t=1;
  if(pinch142.start>1&&t<1)t=1;
  if(pinch142.start<1&&t>1)t=1;
  if(window.__applyScale88)window.__applyScale88(t,false);
 }else{
  var v=pinch142.start*ratio;
  if(Math.abs(v-100)<=3)v=100;
  if(pinch142.start>100&&v<100)v=100;
  if(pinch142.start<100&&v>100)v=100;
  v=Math.max(70,Math.min(120,Math.round(v/5)*5)); /* v145 cap: two degrees above normal */
  if(window.setAppFs)window.setAppFs(v);
 }
}
document.addEventListener('touchstart',function(e){
 if(e.touches.length!==2)return;
 if(e.target.closest&&e.target.closest('input,select,textarea'))return;
 var inReader=readerVisible()&&e.target.closest&&
  e.target.closest('#pg-reader')&&!e.target.closest('#rollbar');
 pinch142={d:Math.max(1,dist142(e.touches)),ratio:1,
  kind:inReader?'mushaf':'app',
  start:inReader?(window.__mfsScale88||1)
               :((typeof S!=='undefined'&&S.appFs)||100)};
 pinchAt142=0;suppressClick142=Date.now()+900;
 if(e.cancelable)e.preventDefault();
},{passive:false,capture:true});
document.addEventListener('touchmove',function(e){
 if(!pinch142||e.touches.length!==2)return;
 e.stopPropagation();
 if(e.cancelable)e.preventDefault();
 pinch142.ratio=dist142(e.touches)/pinch142.d;
 suppressClick142=Date.now()+900;
 var now=Date.now();
 if(now-pinchAt142>=70){pinchAt142=now;pinchTarget142(pinch142.ratio);}
},{passive:false,capture:true});
function pinchEnd142(e){
 if(!pinch142||e.touches.length>=2)return;
 pinchTarget142(pinch142.ratio); /* exact final position */
 pinch142=null;suppressClick142=Date.now()+700;
 e.stopPropagation();
}
document.addEventListener('touchend',pinchEnd142,{passive:true,capture:true});
document.addEventListener('touchcancel',pinchEnd142,{passive:true,capture:true});
['gesturestart','gesturechange'].forEach(function(ev){
 document.addEventListener(ev,function(e){e.preventDefault()},{passive:false});
});
/* a pinch / spread gesture must never become a tap: no tasbeeh
   count, no azkar advance, no edge flip, no ayah open */
document.addEventListener('click',function(e){
 if(Date.now()<suppressClick142){
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();}
},true);

/* ---------- profile: bell first, resume card after it ---------- */
function fixProfileOrder(){
 var pg=el('pg-profile');if(!pg)return;
 var bell=pg.querySelector('.bellbar'),card=el('resume139');
 if(bell&&card&&pg.firstElementChild!==bell&&bell.after)bell.after(card);
}
if(typeof window.show==='function'){
 var _show=window.show;
 window.show=function(){
  var out=_show.apply(this,arguments);
  applyMode();fixProfileOrder();
  return out;
 };
}

/* ---------- rotation / resize ---------- */
var rz142=null;
function onResize142(){
 clearTimeout(rz142);
 rz142=setTimeout(function(){
  var m=applyMode(),changed=(m!==lastMode142);lastMode142=m;
  if(!readerVisible())return;
  if(changed||flipMode()){
   if(typeof renderPage==='function')renderPage();
  }else{
   /* same mode, vertical: refit in place, never reset scroll */
   document.querySelectorAll('#vPages .vbody').forEach(function(b){
    delete b.dataset.mgridKey;
    if(window.__fitBodyFull)window.__fitBodyFull(b);});
  }
 },220);
}
window.addEventListener('resize',onResize142);
window.addEventListener('orientationchange',onResize142);

/* ---------- boot ---------- */
function boot142(){
 lastMode142=applyMode();fixProfileOrder();
 var tries=0;
 var iv=setInterval(function(){
  fixProfileOrder();
  if(++tries>20||el('resume139'))clearInterval(iv);
 },300);
 if(readerVisible()&&typeof renderPage==='function')renderPage();
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',function(){setTimeout(boot142,80)});
else setTimeout(boot142,80);
window.__v142={version:142,mode:mode142,applyMode:applyMode,
 otherPage:otherPage,pairOdd:pairOdd};
if(window.__v140)window.__v140.version=146;
})();
