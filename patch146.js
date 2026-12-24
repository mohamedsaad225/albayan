/* AlBayan v146 (2026-12-22, Mohamed batch):
   1) Mushaf flip green page, worst when font enlarged/shrunk:
      the flip clone was appended to <body>, outside #pg-reader,
      so it lost every reader rule - green body.dark .mushafpage
      background, default 28px ayah font (not the mushaf size),
      wrong padding/height - and slid over the real page for
      .34s. Screenshot = that clone mid-slide. Now the clone
      lives INSIDE #pg-reader with the page's exact computed
      background/padding/rect and its body keeps the #rBody
      typography via .rb146. No green, no clipped/shifted page,
      at every mushaf font size, both movements.
   2) Pinch in the mushaf dead on his device: THREE handlers
      (original + patch140 + patch142) each applied the same
      move; the second apply while scale!=1 hit the broken
      anchor (paginate() is null since v127, anchorToken
      returned 0) and jumped curPage to 1, and every apply
      re-rendered innerHTML under the fingers, killing the
      touch sequence. Now ONE owner intercepts at window
      capture (before every document handler), previews with a
      transform only (no re-render under the fingers), and
      applies the exact final scale once on release.
      __applyScale88 is wrapped so changing size at any scale
      keeps the printed page (slider too, same bug).
   3) Qibla compass wrong + low accuracy: v144 switched to
      the geomagnetic rotation vector (magnetometer-only,
      noisy indoors). Back to the fused rotation vector first
      (native), magnetometer accuracy drives the readout,
      and the status line here never claims "high" on unknown
      accuracy and opens calibration guidance when low.
   4) Evening azkar reminder at 17:00 (native slot + text). */
(function(){
'use strict';
function el(id){return document.getElementById(id)}
function readerVisible(){var r=el('pg-reader');return r&&!r.classList.contains('hidden')}

/* ---------- CSS ---------- */
var css=document.createElement('style');css.id='v146css';css.textContent=[
".flipclone146{position:fixed!important;margin:0!important;z-index:70;pointer-events:none;overflow:hidden;transition:transform .34s cubic-bezier(.25,.8,.35,1);will-change:transform;box-shadow:0 0 44px rgba(0,0,0,.35)}",
/* clone body keeps #rBody typography after its id is stripped */
".flipclone146 .rb146{flex:1 1 auto;min-height:0;overflow:hidden;font-size:var(--mfs,28px);line-height:var(--mlh,1.9);text-align:justify;text-justify:inter-word;word-spacing:.02em}",
".flipclone146 .rb146 .ayah{font-size:1em;line-height:var(--mlh,1.9)!important;padding:1px 2px}",
".flipclone146 .rb146 .bism{font-size:1.02em;margin:6px 0;text-align:center}",
".flipclone146 .rb146 .surahhead{font-size:1.05em;margin:6px 0 2px;padding:2px 0;text-align:center}",
".flipclone146 .rb146.mgrid{display:flex;flex-direction:column;overflow:hidden}",
".flipclone146 .rb146.mgrid.opening{justify-content:flex-start!important}",
".flipclone146 .rb146.mgrid.opening .mline,.flipclone146 .rb146.mgrid.opening .mhead{height:calc(100%/11)!important;flex:0 0 calc(100%/11)!important}",
".flipclone146 .rb146.mgrid .mline,.flipclone146 .rb146.mgrid .mhead{height:var(--pitch,54px)!important;flex:0 0 var(--pitch,54px)!important}",
".flipclone146 .rb146.mgrid.shortpage .mline,.flipclone146 .rb146.mgrid.shortpage .mhead{height:auto!important;flex:1 1 0!important}",
"body.land142 .flipclone146 .rb146,body.spread142 .flipclone146 .rb146{width:var(--w142)!important;height:var(--h142)!important;zoom:var(--z142);flex:none!important;margin:0 auto!important}"
].join('\n');document.body.appendChild(css);

/* ---------- 1) flip clone inside the reader, exact page look ---------- */
window.flipClone=function(dir){
 try{
  if(typeof pageMode==='function'&&pageMode()!=='flip')return;
  var reader=el('pg-reader'),mp=el('mPage');
  if(!reader||!mp||!dir)return;
  var under=el('rollUnder');
  if(under){under.classList.add('hidden');under.innerHTML='';under.style.transform='';}
  mp.classList.remove('rollmove','rollhold','newpagein');
  mp.style.transform='translateX(0px)';mp.style.boxShadow='';
  document.querySelectorAll('.flipclone141,.flipclone142,.flipclone146')
   .forEach(function(e){e.remove()});
  var spread=document.body.classList.contains('spread142')?el('spread142'):null;
  var src=spread||mp;
  var rect=src.getBoundingClientRect();
  var c=src.cloneNode(true);
  c.removeAttribute('id');
  c.querySelectorAll('[id]').forEach(function(e){
   if(e.id==='rBody'||e.id==='rBody2')e.classList.add('rb146');
   e.removeAttribute('id');});
  c.classList.remove('hidden','rollmove','rollhold');
  c.classList.add('flipclone146');
  /* exact geometry + look of the page being left */
  var cs=getComputedStyle(mp);
  c.style.left=rect.left+'px';c.style.top=rect.top+'px';
  c.style.width=rect.width+'px';c.style.height=rect.height+'px';
  c.style.right='auto';c.style.bottom='auto';
  if(!spread){
   c.style.background=cs.background;
   c.style.color=cs.color;
   c.style.padding=cs.padding;
   c.style.display='flex';c.style.flexDirection='column';
  }else{
   c.style.display='flex';c.style.flexDirection='row';
   c.style.background=cs.background;
  }
  c.style.transform='translateX(0px)';
  reader.appendChild(c);
  /* keep the scaled page's scroll position in the clone */
  var rb=el('rBody'),crb=c.querySelector('.rb146');
  if(rb&&crb)crb.scrollTop=rb.scrollTop;
  if(spread)c.scrollLeft=spread.scrollLeft;
  var W=window.innerWidth||412;
  requestAnimationFrame(function(){requestAnimationFrame(function(){
   c.style.transform='translateX('+(dir*W)+'px)';
   setTimeout(function(){c.remove()},400);
  });});
 }catch(e){}
};

/* ---------- 2a) changing mushaf size keeps the printed page ---------- */
if(typeof window.__applyScale88==='function'&&!window.__applyScale88.__v146){
 var origApply146=window.__applyScale88;
 var apply146=function(v,announce){
  var pg=(typeof curPage!=='undefined')?curPage:null;
  var r=origApply146(v,announce);
  if(pg&&typeof curPage!=='undefined'&&curPage!==pg){
   curPage=pg;
   if(readerVisible()&&typeof renderPage==='function')renderPage();
  }
  return r;
 };
 apply146.__v146=true;window.__applyScale88=apply146;
}

/* ---------- 2b) ONE pinch owner for the mushaf ---------- */
var pinch146=null,pinchSuppress146=0,pinchTail146=false;
function dist146(t){var dx=t[0].clientX-t[1].clientX,
 dy=t[0].clientY-t[1].clientY;return Math.sqrt(dx*dx+dy*dy)}
function target146(ratio){
 var t=pinch146.start*ratio;
 if(Math.abs(t-1)<=0.06)t=1;
 if(pinch146.start>1&&t<1)t=1;
 if(pinch146.start<1&&t>1)t=1;
 return Math.max(0.65,Math.min(1.35,t));
}
function preview146(){
 var mp=el('mPage');if(!mp||!pinch146)return;
 var t=target146(pinch146.ratio);
 var k=t/pinch146.start;
 mp.style.transformOrigin=pinch146.ox+'px '+pinch146.oy+'px';
 mp.style.transform='scale('+k.toFixed(4)+')';
 pinch146.target=t;
}
window.addEventListener('touchstart',function(e){
 if(pinch146||pinchTail146){e.stopPropagation();return}
 if(e.touches.length!==2||!readerVisible())return;
 if(!e.target.closest||!e.target.closest('#pg-reader'))return;
 if(e.target.closest('#rollbar,button,input,select,textarea'))return;
 /* ours alone: no older handler ever sees this gesture */
 e.stopPropagation();
 if(e.cancelable)e.preventDefault();
 var mp=el('mPage'),rect=mp?mp.getBoundingClientRect():{left:0,top:0};
 pinch146={d:Math.max(1,dist146(e.touches)),ratio:1,
  start:window.__mfsScale88||1,target:window.__mfsScale88||1,
  ox:(e.touches[0].clientX+e.touches[1].clientX)/2-rect.left,
  oy:(e.touches[0].clientY+e.touches[1].clientY)/2-rect.top};
 pinchSuppress146=Date.now()+900;
 preview146();
},{passive:false,capture:true});
window.addEventListener('touchmove',function(e){
 if(pinchTail146){e.stopPropagation();if(e.cancelable)e.preventDefault();return}
 if(!pinch146)return;
 e.stopPropagation();
 if(e.cancelable)e.preventDefault();
 if(e.touches.length===2){
  pinch146.ratio=dist146(e.touches)/pinch146.d;
  pinchSuppress146=Date.now()+900;
  preview146(); /* transform only: nothing re-renders under fingers */
 }
},{passive:false,capture:true});
function pinchEnd146(e){
 /* the finger that lifts last must not become a sideways flip:
    swallow every touch event until all fingers are up */
 if(pinchTail146){
  e.stopPropagation();pinchSuppress146=Date.now()+700;
  if(e.touches.length===0)pinchTail146=false;
  return;
 }
 if(!pinch146)return;
 e.stopPropagation();
 pinchSuppress146=Date.now()+700;
 if(e.touches.length>=2)return;
 pinchTail146=e.touches.length>0;
 var mp=el('mPage'),t=pinch146.target,start=pinch146.start;
 pinch146=null;
 if(mp){mp.style.transform='';mp.style.transformOrigin='';}
 /* exact final scale, applied once, page preserved */
 if(Math.abs(t-start)>0.001&&window.__applyScale88)
  window.__applyScale88(t,false);
}
window.addEventListener('touchend',pinchEnd146,{passive:true,capture:true});
window.addEventListener('touchcancel',pinchEnd146,{passive:true,capture:true});
window.addEventListener('click',function(e){
 if(Date.now()<pinchSuppress146&&readerVisible()){
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();}
},true);

/* ---------- 3) compass status: honest accuracy + calibration ---------- */
if(typeof window.onCompass==='function'&&!window.onCompass.__v146){
 var prevCompass146=window.onCompass;
 var compass146=function(h,acc,field){
  var r=prevCompass146.apply(this,arguments);
  var box=el('qStatus144');
  if(box){
   var interference=(typeof field==='number'&&field>0&&(field<20||field>70));
   if(interference||acc===0||acc===1){
    box.innerHTML='<span class="qbad">⚠️ دقة البوصلة منخفضة</span><br>'
     +'ابعد عن المعادن والمغناطيس والسماعات، وعايرها بحركة رقم ٨ بالهاتف في الهواء، ثم امسك الهاتف مستويًا.';
    var cal=el('qCal144');if(cal)cal.classList.add('on');
   }else if(acc===2){
    box.innerHTML='<span class="qmid">دقة البوصلة متوسطة</span> — امسك الهاتف مستويًا وثبّت يدك، ولو استمر الانحراف عايرها بحركة رقم ٨.';
   }else if(acc===3){
    box.innerHTML='<span class="qgood">دقة البوصلة عالية ✓</span>';
   }else{
    box.innerHTML='<span class="qmid">جارٍ ضبط البوصلة…</span> امسك الهاتف مستويًا وحرّكه ببطء.';
   }
  }
  return r;
 };
 compass146.__v146=true;window.onCompass=compass146;
}

/* ---------- 4) evening azkar reminder text (17:00) ---------- */
function fixHabitText146(){
 document.querySelectorAll('p.mut').forEach(function(p){
  if(p.textContent.indexOf('10:30 صباحًا')>=0&&p.textContent.indexOf('5:00 مساءً')<0)
   p.textContent='يصل التنبيه حتى والتطبيق مغلق: 10:30 صباحًا إن لم تُتمّ أذكار الصباح، و5:00 مساءً إن لم تُتمّ أذكار المساء، و9:00 مساءً بما تبقّى من وردك وأذكارك وعاداتك اليومية لتداركه قبل انتهاء اليوم. لا يصل شيء إن أتممتها كلها.';
 });
}
fixHabitText146();
document.addEventListener('DOMContentLoaded',fixHabitText146);

window.__v146={version:146,
 pinchState:function(){return pinch146?{start:pinch146.start,target:pinch146.target,ratio:pinch146.ratio}:null}};
if(window.__v140)window.__v140.version=146;
})();
