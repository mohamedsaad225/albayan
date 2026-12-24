/* AlBayan v145 (2026-12-22, Mohamed batch):
   1) App opens straight on the mushaf at the last wird page
      (S.bookmark.page, auto-saved on every page render) - never
      reopens the last section, never a "go to last page" step.
      The manual ribbon mark (S.mark) no longer overrides it.
   2) Azkar at enlarged font was broken (his screenshots): home
      list could not scroll down, and inside a category the dhikr
      text was clipped to diacritics only. Causes: dua-of-the-day
      sat OUTSIDE the home scroll area eating the height, the
      dhikr text was flex-centred inside an overflow box (top
      clipped when taller than the box), and a vertical scroll
      swipe also flipped to the next dhikr. Fixed below.
   3) Enlargement cap: two degrees above normal (100 -> 110 ->
      120 max). Shrinking stays free and proper (down to 70).
      Enforced in patch140 setAppFs/applyAppFs + patch142 pinch.
   4) Automatic scroll everywhere: whenever enlarged content
      flows below the screen, that screen scrolls up/down freely
      to the very end, clear of the bottom nav. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}

/* ---------- CSS ---------- */
var css=document.createElement('style');css.id='v145css';css.textContent=[
"html,body{overflow-y:auto!important}",
"main>section:not(#pg-reader){touch-action:pan-x pan-y}",
/* azkar home: ONE scroll area holding dua-of-the-day + folder +
   boxes (dua moved inside by syncAz145); last box clears the nav */
"#azkarBox.azhome{flex:1 1 auto!important;min-height:0!important;height:auto!important;overflow-y:auto!important;overflow-x:hidden!important;display:block!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y!important;padding-bottom:calc(150px/var(--appz,1))!important}",
"#azkarBox.azhome #duaDay{margin:calc(var(--sat,0px) + 10px) 2px 4px!important;flex-shrink:0}",
"#azkarBox.azhome>*{flex-shrink:0}",
/* azkar category: the whole page scrolls; the dhikr text is a
   normal block (never flex-centred in an overflow box, which
   clipped its top to diacritics at big font), full line-height
   so letters + tashkeel show whole */
"#pg-azkar .azpage{overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y!important}",
"#pg-azkar .aztext{display:block!important;flex:0 0 auto!important;overflow:visible!important;min-height:0!important;height:auto!important;padding-top:.45em!important;padding-bottom:.3em!important;line-height:2.2!important}",
"#pg-azkar .azfit{margin:0 auto!important;padding-top:.25em!important;line-height:2.2!important}",
"#pg-azkar .aztext.long .azfit{line-height:2.05!important}",
"#pg-azkar .azpage>*{flex-shrink:0}",
/* sub-lists (hadith/ruqyah/duas/asma cards) scroll to the end */
"#azkarBox:not(.azhome){flex:1 1 auto!important;min-height:0!important}",
"#azkarBox .card{overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y!important;padding-bottom:calc(150px/var(--appz,1))!important}",
"#azkarBox .card>*{flex-shrink:0}",
/* every other screen: content taller than the screen scrolls */
"#pg-profile,#pg-tools,#pg-settings,#pg-tasmee{overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch;touch-action:pan-y!important;padding-bottom:calc(140px/var(--appz,1))!important}",
"#dhikrList,#dhikrCounter{overflow-y:auto!important;touch-action:pan-y!important}",
"body.gsession .gwrap{overflow-y:auto!important;touch-action:pan-y!important}"
].join('\n');document.body.appendChild(css);

/* ---------- azkar home: dua inside the scroll area ---------- */
function syncAz145(){
 var box=el('azkarBox'),dd=el('duaDay'),sec=el('pg-azkar');
 if(!box||!sec)return;
 if(window.__azView==='home'){
  if(dd&&dd.parentNode!==box)box.insertBefore(dd,box.firstChild);
  if(dd)dd.style.display='';
 }else{
  if(dd&&dd.parentNode===box)sec.insertBefore(dd,box);
  if(dd)dd.style.display='none';
 }
}
['azOpen','azHome','drawAzkar','show'].forEach(function(fn){
 if(typeof window[fn]==='function'&&!window[fn].__v145){
  var orig=window[fn];
  var wrapped=function(){
   /* renderHome rewrites azkarBox.innerHTML: park dua-of-the-day
      outside first so it is never wiped, syncAz145 puts it back */
   var dd=el('duaDay'),box=el('azkarBox'),sec=el('pg-azkar');
   if(dd&&box&&sec&&dd.parentNode===box)sec.insertBefore(dd,box);
   var r=orig.apply(this,arguments);syncAz145();return r};
  wrapped.__v145=true;window[fn]=wrapped;
 }});
syncAz145();

/* a vertical scroll inside azkar must not flip to the next dhikr
   (the old document touchend swipe did exactly that), and must
   not count as a tap (v144 guard kept). Capture-phase stop only
   when the gesture really scrolled a scrollable azkar area. */
var azStart145=null;
document.addEventListener('touchstart',function(e){
 var p=e.target&&e.target.closest&&e.target.closest('#pg-azkar');
 if(!p||e.touches.length!==1){azStart145=null;return}
 var sc=e.target.closest('#azkarBox,#pg-azkar .azpage');
 azStart145={y:e.touches[0].clientY,x:e.touches[0].clientX,
  top:sc?sc.scrollTop:0,sc:sc,
  scrollable:!!(sc&&sc.scrollHeight>sc.clientHeight+4)};
},{passive:true,capture:true});
document.addEventListener('touchend',function(e){
 if(!azStart145)return;
 var dy=e.changedTouches[0].clientY-azStart145.y;
 var scrolled=azStart145.sc&&Math.abs(azStart145.sc.scrollTop-azStart145.top)>2;
 if(Math.abs(dy)>14&&(scrolled||azStart145.scrollable))
  e.stopPropagation();
 azStart145=null;
},{passive:true,capture:true});

/* ---------- open on the mushaf at the last wird page ---------- */
function openOnWird145(){
 try{
  var page=(typeof S!=='undefined'&&S.bookmark&&S.bookmark.page)||1;
  page=Math.max(1,Math.min(604,page|0));
  if(typeof curPage!=='undefined')curPage=page;
  if(typeof show==='function')show('reader');
  if(typeof renderPage==='function')renderPage();
  return page;
 }catch(e){return 1}
}
/* run after patch140 boot (60ms) so nothing reopens a section;
   patch140 no longer reopens last section at all (v145 edit),
   this also fixes mark-over-bookmark precedence from init. */
setTimeout(openOnWird145,120);

window.__v145={version:145,openOnWird:openOnWird145,syncAz:syncAz145,
 cap:{min:70,normal:100,max:120}};
})();
