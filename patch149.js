/* AlBayan v149 (2026-12-23, Mohamed: smooth the page movement in
   BOTH modes, better page design at enlarge/shrink, extract better
   motion + font sizes from the two saved references; plus the
   agreed next-patch items: tasbih layout on wide/foldable, and
   azkar flipping sticking shifted/clipped in his screenshot).

   Motion values extracted (not copied code):
   - ios-motion-system (MIT): interactiveSpring response 0.35 /
     damping 0.86 for gesture release, snappy 0.35/0.86, full-screen
     pager ~0.4s ease-out, page transition ~0.4s system spring.
     CSS equivalent used here: .38s cubic-bezier(.22,1,.36,1)
     (easeOutQuint family, no overshoot - a mushaf page must never
     bounce past its rest position).
   - ui-ux-pro-max (MIT): readable type scale, generous line-height
     for long Arabic text, content max-width on wide screens.

   AZKAR STICKING ROOT CAUSE: the azkar drag-follow transformed
   .azpage on touchmove but had NO touchcancel reset, and nothing
   locked horizontal viewport pan - an interrupted/second-finger
   gesture left the whole screen shifted right with text clipped
   on the left (his screenshot, bottom nav shifted too). Fixed:
   touchcancel/touchend always spring the page back to transform
   none, horizontal overflow clipped at html/body/azkar, a real
   horizontal drag preventDefaults so the viewport never pans,
   and every azkar draw starts untransformed at scrollLeft 0.

   VERTICAL ROLL (الحركة الملغبطة): native scroll over 100svh
   joined pages with append/prepend/trim during the gesture.
   Smoothed without changing free-roll behaviour: gentle proximity
   snap to page starts (only when already near one), offscreen
   pages content-visibility:auto so the compositor only paints
   the visible page, layout/paint containment per page, and
   rAF-throttled prefetch scroll handling is left to the existing
   handler (append threshold unchanged) - no page is ever blank:
   content-visibility keeps intrinsic size = one full page.

   TASBIH WIDE/FOLDABLE (the v148 254/255 failure he told us to
   fix in this patch): at >=700px the cards form 3 columns so the
   list became shorter than the screen and could not scroll -
   last content never passed under the nav. Now wide layout is a
   centred max-width column, cards keep a min-height so the list
   always scrolls and the last card clears/passes the nav exactly
   like portrait.

   FONT: azkar base sizes raised one step (long texts stay fitted
   on screen by the v148 fit, floor 20px), line-height 2.15 for
   long dhikr. Mushaf typesetting untouched (approved Madinah
   15-line layout); pinch preview keeps the page centred in place
   via the existing transform-only preview + exact apply. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}

var css=document.createElement('style');css.id='v149css';css.textContent=[
/* --- motion tokens: interactiveSpring .35/.86 + pager .4s ease-out --- */
":root{--ease149:cubic-bezier(.22,1,.36,1);--dur149:.38s}",
"#mPage.rollmove,#rollUnder.rollmove{transition:transform var(--dur149) var(--ease149),box-shadow var(--dur149) ease!important}",
".flipclone146,.flipclone142{transition:transform var(--dur149) var(--ease149)!important}",
"#mPage.reelsnap{transition:transform var(--dur149) var(--ease149)!important}",
"section.tabin{animation-duration:.34s!important;animation-timing-function:var(--ease149)!important}",
/* --- no horizontal viewport pan anywhere (azkar screenshot) --- */
"html,body{overflow-x:clip!important;overscroll-behavior-x:none!important}",
"#pg-azkar{overflow-x:clip!important}",
"#pg-azkar .azpage{backface-visibility:hidden;will-change:transform}",
/* --- vertical roll: gentle page snap + paint only visible page --- */
"#vPages{scroll-snap-type:y proximity!important;overscroll-behavior:contain!important}",
"#vPages .vpage{scroll-snap-align:start;contain:layout paint;content-visibility:auto;contain-intrinsic-size:auto 100svh}",
"#mPage,#rollUnder{backface-visibility:hidden}",
/* --- azkar type: one step up, calmer leading (ui-ux-pro-max) --- */
"#pg-azkar .aztext.long .azfit{line-height:2.15!important}",
"#pg-azkar .azfit{letter-spacing:0!important}",
/* --- tasbih wide/foldable: centred column, always scrollable --- */
"@media (min-width:700px){",
" #dhikrList>*{max-width:980px;margin-left:auto!important;margin-right:auto!important}",
" #dhikrCards{grid-template-columns:repeat(3,1fr)!important;align-content:start;min-height:calc((100dvh - 150px)/var(--appz,1))}",
" #dhikrCounter .card{max-width:760px;margin-left:auto!important;margin-right:auto!important}",
"}",
"@media (prefers-reduced-motion:reduce){#mPage.rollmove,#rollUnder.rollmove,.flipclone146{transition:none!important}#vPages{scroll-snap-type:none!important}}"
].join('\n');
(document.body||document.head).appendChild(css);

/* ---------- azkar: never leave the page shifted ---------- */
function azReset149(){
 var pg=document.querySelector('#pg-azkar .azpage');
 if(pg){pg.style.transition='transform var(--dur149) var(--ease149)';
  pg.style.transform='';pg.style.boxShadow='';}
 if(document.documentElement)document.documentElement.scrollLeft=0;
 if(document.body)document.body.scrollLeft=0;
 var sec=el('pg-azkar');if(sec)sec.scrollLeft=0;
 var box=el('azkarBox');if(box)box.scrollLeft=0;
}
/* capture on window: older spread/pinch handlers stopPropagation
   on touchcancel in landscape, which is exactly how the page
   stayed shifted - reset must run before them */
window.addEventListener('touchcancel',function(){
 if(!el('pg-azkar').classList.contains('hidden'))azReset149();
},{passive:true,capture:true});
window.addEventListener('touchend',function(){
 if(!el('pg-azkar').classList.contains('hidden'))
  setTimeout(azReset149,60);
},{passive:true,capture:true});
/* a real horizontal azkar drag must not pan the viewport */
var azStart149=null;
document.addEventListener('touchstart',function(e){
 azStart149=null;
 if(e.touches.length!==1||el('pg-azkar').classList.contains('hidden'))return;
 if(!e.target.closest||!e.target.closest('.azpage'))return;
 azStart149={x:e.touches[0].clientX,y:e.touches[0].clientY};
},{passive:true,capture:true});
document.addEventListener('touchmove',function(e){
 if(!azStart149||e.touches.length!==1)return;
 var dx=e.touches[0].clientX-azStart149.x,
     dy=e.touches[0].clientY-azStart149.y;
 if(Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)*1.3&&e.cancelable)
  e.preventDefault();
},{passive:false,capture:true});
/* every azkar draw starts clean, untransformed */
if(typeof window.drawAzkar==='function'&&!window.drawAzkar.__v149){
 var prevDraw149=window.drawAzkar;
 var draw149=function(){
  var r=prevDraw149.apply(this,arguments);
  var pg=document.querySelector('#pg-azkar .azpage');
  if(pg){pg.style.transform='';pg.style.boxShadow='';}
  if(document.documentElement)document.documentElement.scrollLeft=0;
  return r;
 };
 draw149.__v149=true;window.drawAzkar=draw149;
}

/* ---------- azkar font: one step up, still fitted on screen ---------- */
function fitAzkar149(){
 var box=document.querySelector('#pg-azkar .aztext');
 var fit=document.querySelector('#pg-azkar .azfit');
 var page=document.querySelector('#pg-azkar .azpage');
 if(!box||!fit||!page)return;
 var len=(fit.textContent||'').trim().length;
 var base=len<=45?56:len<=90?50:len<=150?44:len<=230?38:
          len<=360?33:len<=560?29:26;
 var avail=page.clientHeight||0;
 if(avail>0){
  var used=0;
  Array.prototype.forEach.call(page.children,function(ch){
   if(ch===box)return;
   var cs=getComputedStyle(ch);
   used+=(ch.offsetHeight||0)+
     (parseFloat(cs.marginTop)||0)+(parseFloat(cs.marginBottom)||0);
  });
  var pcs=getComputedStyle(page);
  used+=(parseFloat(pcs.paddingTop)||0)+(parseFloat(pcs.paddingBottom)||0);
  avail=avail-used-6;
  var z=((typeof S!=='undefined'&&S.appFs)||100)/100;
  var rect=page.getBoundingClientRect();
  var visible=((window.innerHeight||915)-rect.top-84)/z-used-6;
  if(visible>170)avail=Math.min(avail,visible);
  avail=Math.max(170,avail);
 }else{
  avail=Math.max(220,(window.innerHeight||700)-330);
 }
 var size=base,guard=0;
 fit.style.fontSize=size+'px';
 while(fit.scrollHeight>avail&&size>20&&guard++<80){
  size-=1;fit.style.fontSize=size+'px';
 }
 guard=0;
 while(len<=90&&size<60&&guard++<30){
  size+=1;fit.style.fontSize=size+'px';
  if(fit.scrollHeight>avail){size-=1;fit.style.fontSize=size+'px';break;}
 }
 return size;
}
window.fitAzkarText=fitAzkar149;
if(window.__v148)window.__v148.fitAzkar=fitAzkar149;

/* ---------- mushaf: page stays put at every size ---------- */
/* after any scale apply (pinch/slider), refit once and keep the
   page anchored at its start - no shifted/clipped rest state */
if(typeof window.__applyScale88==='function'&&!window.__applyScale88.__v149){
 var prevApply149=window.__applyScale88;
 var apply149=function(v,announce){
  var r=prevApply149(v,announce);
  var mp=el('mPage');
  if(mp){mp.style.transform='';mp.style.boxShadow='';
   mp.classList.remove('rollmove','rollhold','reeldrag','reelsnap');}
  var under=el('rollUnder');
  if(under){under.classList.add('hidden');under.innerHTML='';
   under.style.transform='translateX(0px)';}
  document.querySelectorAll('.flipclone146,.flipclone142,.pageclone')
   .forEach(function(e){e.remove()});
  if(window.requestAnimationFrame)requestAnimationFrame(function(){
   if(typeof window.fitMushaf==='function')try{fitMushaf()}catch(e){}
  });
  return r;
 };
 apply149.__v149=true;window.__applyScale88=apply149;
}

window.__v149={version:149,fitAzkar:fitAzkar149,azReset:azReset149,
 ease:'cubic-bezier(.22,1,.36,1)',dur:'.38s'};
if(window.__v148)window.__v148.version=149;
if(window.__v147)window.__v147.version=149;
if(window.__v146)window.__v146.version=149;
if(window.__v140)window.__v140.version=149;
})();
