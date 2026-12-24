/* AlBayan v151 (2026-12-23, Mohamed screenshot, Al-A'raf ~179-185
   enlarged): when the mushaf font grows, words were eaten at the
   line edges - the last word of every line was clipped.

   ROOT CAUSE reproduced headless on page 174 at scale 1.35:
   v150's fixLines set .mfit width to (100/fit)% of the line.
   With justify-content:space-between inside .mfit, the visual
   word span is ALWAYS the full line width W, whatever target
   the fit maths used (visual gaps absorb the difference). The
   extra translateX(-inset/2) then shifted the whole line left:
   measured word boxes ran 4px past the body's left edge with
   only 4px spare on the right, and KFGQPC glyph ink overhangs
   its word box by up to ~9px at enlarged sizes, so the edge
   words were visibly clipped by the page frame on his device.

   FIX: the fit now sizes .mfit so the VISUAL span is exactly
   W - 2*inset (layout width = span/fit, transform-origin at
   the right edge, then translateX(-inset)), reserving a real
   edge margin on BOTH sides at every font size, enlarged or
   not, while keeping the natural word-gap reserve and the
   official Madinah 15-line layout untouched. Centred lines
   (surah endings, opening pages) shrink to the same span.
   Direct-word fallback lines (opening/short pages, no .mfit)
   are scaled to the same span so their edge words keep the
   margin too. Runs after every v150 fit (observer, scale,
   show, movement switch, resize) so it always has the last
   word; __v150.fixLines is repointed here.

   PLUS (same batch, Mohamed): with FAST page changing the
   motion itself seemed to change, sideways and scrolling
   down. Causes: the rapid-flip queue stepped every 330ms
   while the flip transition runs 380ms, so fast flips
   stacked mid-motion; a drag settle always took the full
   380ms whatever distance remained, so its speed varied
   with release point; and every vertical append re-fitted
   EVERY line in the reader during the scroll. Now: one
   motion token (.38s, same easing) for every full flip,
   the queue steps only after a flip fully lands, drag
   settle duration is proportional to the remaining
   distance (same speed profile at any release point),
   vertical scroll is instant-anchored (no smooth-scroll
   or scroll-anchoring fighting trim adjustments), and
   line re-fits are scoped to newly added pages and are
   exact no-ops when a line is already correct. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}
function readerVisible(){var r=el('pg-reader');
 return r&&!r.classList.contains('hidden')}
function verticalMode(){return window.pageMode&&pageMode()==='scroll'}

function insetFor(fs){return Math.min(13,Math.max(9,fs*0.32))}
/* browsers reserialise transforms (translateX(-10px) for -10.0px),
   so compare numerically: already-correct lines are exact no-ops,
   tampered/stale styles still get healed */
function sameFit151(mf,tr,pct){
 var cur=mf.style.transform||'';
 var a=cur.match(/-?\d*\.?\d+/g),b=tr.match(/-?\d*\.?\d+/g);
 if(!a||!b||a.length!==b.length)return false;
 for(var i=0;i<a.length;i++)
  if(Math.abs(parseFloat(a[i])-parseFloat(b[i]))>0.001)return false;
 if(pct!=null&&Math.abs(parseFloat(mf.style.width)-parseFloat(pct))>0.01)
  return false;
 return true;
}
function fixLines151(root){
 var scope=root||el('pg-reader');if(!scope)return 0;
 var fixed=0;
 scope.querySelectorAll('.mline .mfit').forEach(function(mf){
  var line=mf.parentNode;if(!line)return;
  var words=mf.querySelectorAll('.mw');if(!words.length)return;
  var W=line.clientWidth;if(W<80)return;
  var nat=0;words.forEach(function(w){nat+=w.offsetWidth});
  if(nat<=0)return;
  var body=mf.closest('#rBody,.vbody,.ubody,#rBody2');
  var fs=body?parseFloat(getComputedStyle(body).fontSize)||23:23;
  var inset=insetFor(fs);
  var span=W-2*inset;              /* visual span, margin both sides */
  var n=words.length,fit;
  if(line.classList.contains('mcenter')){
   var gapC=fs*0.38;
   var tot=nat+gapC*Math.max(0,n-1);
   fit=tot>span?span/tot:1;
   if(Math.abs(fit-1)<0.001){
    if(mf.getAttribute('style'))mf.removeAttribute('style');
    return}
   var trC='scaleX('+fit.toFixed(4)+')';
   if(sameFit151(mf,trC,null)&&mf.style.width==='auto')return;
   mf.style.width='auto';mf.style.flex='0 0 auto';
   mf.style.transform=trC;
   mf.style.transformOrigin='50% 50%';
   fixed++;return;
  }
  var wantGap=Math.min(6,Math.max(4,fs*0.16));
  fit=(span-wantGap*Math.max(0,n-1))/nat;
  fit=Math.min(1.35,fit);
  if(fit<=0)fit=span/nat;
  /* layout width = span/fit so that, after scaleX(fit) about the
     right edge, the visual span is exactly `span`; translateX
     then leaves `inset` clear on the right and on the left */
  var pct=(100*span/(W*fit)).toFixed(3);
  var tr='translateX('+(-inset).toFixed(1)+'px) scaleX('+fit.toFixed(4)+')';
  /* exact no-op when already correct: re-fitting during a fast
     vertical scroll must not repaint or shift a settled line */
  if(sameFit151(mf,tr,pct))return;
  mf.style.width=pct+'%';
  mf.style.flex='0 0 '+pct+'%';
  mf.style.transform=tr;
  mf.style.transformOrigin='100% 50%';
  fixed++;
 });
 /* direct-word fallback lines (no .mfit): justified ones spread
    edge-to-edge, centred ones can overflow when enlarged - scale
    the whole line to the same margined span */
 scope.querySelectorAll('.mline').forEach(function(line){
  if(line.querySelector('.mfit'))return;
  var words=line.querySelectorAll(':scope > .mw');
  if(!words.length){line.style.transform='';return}
  var W=line.clientWidth;if(W<80)return;
  var body=line.closest('#rBody,.vbody,.ubody,#rBody2');
  var fs=body?parseFloat(getComputedStyle(body).fontSize)||23:23;
  var inset=insetFor(fs),span=W-2*inset;
  var nat=0;words.forEach(function(w){nat+=w.offsetWidth});
  var visual;
  if(line.classList.contains('mcenter')){
   visual=nat+fs*0.38*Math.max(0,words.length-1);
  }else visual=W; /* space-between spreads to both edges */
  if(visual<=span){if(line.style.transform)line.style.transform='';return}
  var trD='scaleX('+(span/visual).toFixed(4)+')';
  if(sameFit151(line,trD,null))return;
  line.style.transform=trD;
  line.style.transformOrigin='50% 50%';
  fixed++;
 });
 return fixed;
}
var fixQueued151=false,fixScopes151=[];
function queueFix151(scope){
 if(scope)fixScopes151.push(scope);
 if(fixQueued151)return;fixQueued151=true;
 requestAnimationFrame(function(){
  fixQueued151=false;
  var scopes=fixScopes151;fixScopes151=[];
  if(!scopes.length){fixLines151();return}
  scopes.forEach(function(s){
   if(s&&s.isConnected)fixLines151(s.nodeType===1?s:undefined);
  });
 });
}
/* any typeset/render inside the reader: v150's observer queues
   first, this one second, so the margined fit lands last.
   Scoped to the newly added subtree only - during a fast
   vertical scroll an append must never re-fit every page. */
var reader=el('pg-reader');
if(reader&&window.MutationObserver){
 new MutationObserver(function(muts){
  muts.forEach(function(m){
   if(m.addedNodes)m.addedNodes.forEach(function(n){
    if(n.nodeType===1&&(n.querySelector&&
       (n.classList.contains('mline')||n.querySelector('.mline'))))
     queueFix151(n.classList.contains('mline')?(n.parentNode||n):n);
   });
  });
 }).observe(reader,{childList:true,subtree:true});
}
if(typeof window.__applyScale88==='function'&&!window.__applyScale88.__v151){
 var prevApply151=window.__applyScale88;
 var apply151=function(v,announce){
  var r=prevApply151(v,announce);
  fixLines151();queueFix151();
  return r;
 };
 apply151.__v151=true;window.__applyScale88=apply151;
}
if(typeof window.show==='function'&&!window.show.__v151){
 var prevShow151=window.show;
 var show151=function(p){
  var r=prevShow151.apply(this,arguments);
  if(p==='reader'||p==='mushaf'){fixLines151();queueFix151();}
  return r;
 };
 show151.__v151=true;window.show=show151;
}
if(typeof window.setPageMode==='function'&&!window.setPageMode.__v151){
 var prevSetMode151=window.setPageMode;
 var setMode151=function(m){
  var r=prevSetMode151.apply(this,arguments);
  fixLines151();queueFix151();
  setTimeout(function(){if(readerVisible())fixLines151()},320);
  return r;
 };
 setMode151.__v151=true;window.setPageMode=setMode151;
}
var rz151=null;
function onResize151(){
 clearTimeout(rz151);
 rz151=setTimeout(function(){if(readerVisible())fixLines151()},340);
}
window.addEventListener('resize',onResize151);
window.addEventListener('orientationchange',onResize151);
queueFix151();
setTimeout(queueFix151,600);
setTimeout(queueFix151,1400);

/* ---------- ONE motion, fast or slow, sideways or down ---------- */
var DUR151=380,EASE151='cubic-bezier(.22,1,.36,1)';
var mcss=document.createElement('style');mcss.id='v151css';mcss.textContent=[
":root{--dur151:.38s;--ease151:"+EASE151+"}",
"#mPage.rollmove,#rollUnder.rollmove{transition:transform var(--dur151) var(--ease151),box-shadow var(--dur151) ease!important}",
".flipclone146,.flipclone142,.pageclone{transition:transform var(--dur151) var(--ease151)!important}",
"#mPage.reelsnap{transition:transform var(--dur151) var(--ease151)!important}",
".flipnext,.flipprev,.newpagein{animation-duration:var(--dur151)!important;animation-timing-function:var(--ease151)!important}",
/* vertical: programmatic trim/anchor adjustments are instant,
   never smoothed or re-anchored under a fast scroll */
"#vPages{scroll-behavior:auto!important;overflow-anchor:none!important}",
"#vPages .vpage{overflow-anchor:none!important}",
"@media (prefers-reduced-motion:reduce){#mPage.rollmove,#rollUnder.rollmove,.flipclone146,.flipclone142{transition:none!important}}"
].join('\n');
(document.body||document.head).appendChild(mcss);

/* drag settle: same speed profile whatever the release point -
   duration proportional to remaining distance, full page = .38s */
function settleDur151(remaining,W){
 if(!(W>0))return DUR151;
 return Math.round(Math.max(160,Math.min(DUR151,DUR151*Math.abs(remaining)/W)));
}
var drag151=null,settleReset151=null;
window.addEventListener('touchstart',function(e){
 drag151=null;
 if(e.touches.length!==1||!readerVisible())return;
 if(window.pageMode&&pageMode()!=='flip')return;
 if(!e.target.closest||!e.target.closest('#mPage'))return;
 if(e.target.closest('button,input,select,#rollbar'))return;
 drag151={x:e.touches[0].clientX,y:e.touches[0].clientY,
  lx:e.touches[0].clientX,lt:Date.now(),vel:0,dx:0};
},{passive:true,capture:true});
window.addEventListener('touchmove',function(e){
 if(!drag151||e.touches.length!==1)return;
 var now=Date.now(),x=e.touches[0].clientX;
 if(now>drag151.lt){drag151.vel=(x-drag151.lx)/(now-drag151.lt);
  drag151.lx=x;drag151.lt=now}
 drag151.dx=x-drag151.x;
},{passive:true,capture:true});
function dragEnd151(){
 if(!drag151)return;
 var d=drag151;drag151=null;
 /* a tap or vertical touch is not a drag settle: leave the
    full-flip duration untouched */
 if(Math.abs(d.dx)<=12)return;
 if(typeof mq151!=='undefined')mq151.last=Date.now();
 var W=(el('pg-reader')&&el('pg-reader').clientWidth)||window.innerWidth||412;
 var shown=Math.max(-W,Math.min(W,d.dx));
 var flick=Math.abs(d.vel)>.45&&Math.abs(shown)>28&&
  Math.sign(d.vel)===Math.sign(shown);
 var commit=Math.abs(shown)>=42||flick;
 var remaining=commit?W-Math.abs(shown):Math.abs(shown);
 var dur=settleDur151(remaining,W);
 /* inline on the moving elements only, cleared after: the
    full-flip .38s token itself never changes */
 ['mPage','rollUnder'].forEach(function(id){
  var e=el(id);if(e)e.style.setProperty(
   'transition-duration',dur+'ms','important');});
 clearTimeout(settleReset151);
 settleReset151=setTimeout(function(){
  ['mPage','rollUnder'].forEach(function(id){
   var e=el(id);if(e)e.style.removeProperty('transition-duration');});
 },dur+120);
}
window.addEventListener('touchend',dragEnd151,{passive:true,capture:true});
window.addEventListener('touchcancel',dragEnd151,{passive:true,capture:true});

/* rapid flips: queue steps only after the previous flip has
   fully landed (386ms > .38s transition), so every flip -
   first or fifth in a fast burst - runs the identical motion
   instead of stacking mid-animation (old queue stepped 330ms) */
var mq151={pending:0,timer:null,last:0,STEP:386};
function runNav151(prev,d){
 /* this queue is the only queue: bypass the old 330ms queue
    inside prev so flips can never double-queue or stack */
 var was=window.__rollSettling;
 window.__rollSettling=true;
 try{return prev(d)}finally{window.__rollSettling=was}
}
function mqRun151(prev){
 mq151.timer=null;
 if(!mq151.pending)return;
 var d=mq151.pending>0?1:-1;mq151.pending-=d;mq151.last=Date.now();
 runNav151(prev,d);
 if(mq151.pending)mq151.timer=setTimeout(function(){mqRun151(prev)},mq151.STEP);
}
if(typeof window.pageNav==='function'&&!window.pageNav.__v151){
 var prevNav151=window.pageNav;
 var nav151=function(d){
  if(window.__rollSettling||!d||Math.abs(d)!==1||
     (window.pageMode&&pageMode()!=='flip'))
   return prevNav151(d);
  var wait=mq151.STEP-(Date.now()-mq151.last);
  if(wait<=0&&!mq151.timer){mq151.last=Date.now();
   return runNav151(prevNav151,d)}
  mq151.pending+=d;
  if(mq151.pending>6)mq151.pending=6;
  if(mq151.pending<-6)mq151.pending=-6;
  if(!mq151.timer)mq151.timer=setTimeout(
   function(){mqRun151(prevNav151)},Math.max(0,wait));
 };
 nav151.__v151=true;window.pageNav=nav151;
}

window.__v151={version:151,fixLines:fixLines151,
 dur:DUR151,ease:EASE151,settleDur:settleDur151,
 motionQueue:function(){return mq151.pending},
 cancelMotionQueue:function(){mq151.pending=0;
  if(mq151.timer){clearTimeout(mq151.timer);mq151.timer=null}},
 resetMotionClock:function(){mq151.last=0}};

if(window.__v150){window.__v150.version=151;
 window.__v150.fixLines=fixLines151;}
if(window.__v149)window.__v149.version=151;
if(window.__v148)window.__v148.version=151;
if(window.__v147)window.__v147.version=151;
if(window.__v146)window.__v146.version=151;
if(window.__v140)window.__v140.version=151;
})();
