/* AlBayan v150 (2026-12-23, Mohamed approved the design):
   VERTICAL = ONE SCROLL ONLY. At normal size the page fits the
   screen and the one scroll flips between pages; enlarged, the
   page itself grows taller than the screen and the SAME scroll
   walks inside the page to its end, then straight into the next
   page. No nested inner-page scroller fighting the page scroller.
   SWITCHING movement (vertical <-> horizontal) or rotating the
   phone redraws the page in the approved Madinah layout: 15
   official lines, natural word gaps, never words stuck together
   or the page stretched (his page-172 screenshot).

   ROOT CAUSES reproduced headless on page 172:
   1) Nested scroll: at scale 1.35 #vPages scrolled AND every
      .vbody had overflow-y:auto (scrollHeight 1068 > client 817)
      inside a fixed 100svh .vpage - two vertical scrollers.
   2) Stuck words after switching/rotating: a line fit measured
      in the previous geometry (landscape canonical width / zoom)
      was reused after returning to portrait, so adjust128's
      scaleX left exactly 0px between words and clipped the edge
      word. At scale 1.35 the same zero-gap squeeze happened in
      both movements: the fit target spent the whole frame on
      glyphs and reserved nothing for the spaces.
   FIX: vertical pages are auto-height (min one screen) with the
   body overflow visible, so #vPages is the only scroller and an
   enlarged page is simply taller; snap/content-visibility from
   v149 are removed in vertical mode (they fought the walk
   through an enlarged page). Every line fit reserves a real
   minimum word gap plus a small edge inset at every size, and
   movement/orientation switches clear the frozen geometry +
   typeset keys and redraw + refit before the page rests. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}
function readerVisible(){var r=el('pg-reader');
 return r&&!r.classList.contains('hidden')}
function verticalMode(){return window.pageMode&&pageMode()==='scroll'}

var css=document.createElement('style');css.id='v150css';css.textContent=[
/* --- ONE vertical scroll: #vPages only, page grows when enlarged --- */
"#vPages{overflow-y:auto!important;overflow-x:hidden!important;scroll-snap-type:none!important;overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch}",
"body:not(.land142):not(.spread142) #pg-reader #vPages .vpage.mushafpage{height:auto!important;min-height:100svh!important;overflow:visible!important;display:flex!important;flex-direction:column!important;scroll-snap-align:none!important;content-visibility:visible!important;contain:none!important}",
"body:not(.land142):not(.spread142) #pg-reader #vPages .vbody{flex:none!important;height:auto!important;max-height:none!important;overflow:visible!important}",
/* landscape/spread vertical: outer scroll only too, no inner body scroll */
"body.land142 #pg-reader #vPages .vbody,body.spread142 #pg-reader #vPages .vbody{overflow:visible!important}",
/* landscape/spread vertical: the page box is as tall as its
   zoomed body, so the one outer scroll walks the whole page
   before the next page starts (no overlap, no clipped tail) */
"body.land142 #pg-reader #vPages .vpage.mushafpage{height:calc(var(--h142)*var(--z142) + 98px)!important;min-height:100svh!important;overflow:visible!important}",
"body.spread142 #pg-reader #vPages .pair142{height:calc(var(--h142)*var(--z142) + 98px)!important;min-height:100svh!important}",
"body.spread142 #pg-reader #vPages .pair142 .vpage.mushafpage{height:100%!important;min-height:0!important;overflow:visible!important}",
"#vPages .vpage{scroll-snap-align:none!important;content-visibility:visible!important}",
/* direct-word lines (no .mfit) keep a real gap too */
"#pg-reader .mline{gap:.16em}",
"#pg-reader .mline .mfit{gap:0}"
].join('\n');
(document.body||document.head).appendChild(css);

/* ---------- line fit: always reserve natural word gaps ---------- */
function fixLines150(root){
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
  var inset=Math.min(12,Math.max(6,W*0.02));
  var target=W-inset;
  var n=words.length,fit;
  if(line.classList.contains('mcenter')){
   var gapC=fs*0.38;
   var tot=nat+gapC*Math.max(0,n-1);
   fit=tot>target?target/tot:1;
   if(Math.abs(fit-1)<0.001){mf.removeAttribute('style');return}
   mf.style.width='auto';mf.style.flex='0 0 auto';
   mf.style.transform='scaleX('+fit.toFixed(4)+')';
   fixed++;return;
  }
  var wantGap=Math.max(4,fs*0.20);
  fit=(target-wantGap*Math.max(0,n-1))/nat;
  fit=Math.min(1.35,fit);
  if(fit<=0)fit=target/nat;
  mf.style.width=(100/fit).toFixed(3)+'%';
  mf.style.flex='0 0 '+(100/fit).toFixed(3)+'%';
  /* visual width = target, centred: half the inset each side so
     edge glyphs/diacritics are never clipped */
  mf.style.transform='translateX('+(-inset/2).toFixed(1)+'px) scaleX('+fit.toFixed(4)+')';
  mf.style.transformOrigin='100% 50%';
  fixed++;
 });
 return fixed;
}
function fitVisible150(){
 document.querySelectorAll('#vPages .vbody,#rollUnder .ubody')
  .forEach(function(b){
   if(window.__fitBodyFull)try{window.__fitBodyFull(b)}catch(e){}
  });
 fixLines150();
}
var fixQueued150=false;
function queueFix150(){
 if(fixQueued150)return;fixQueued150=true;
 requestAnimationFrame(function(){fixQueued150=false;fitVisible150()});
}
/* any typeset/render inside the reader gets the gap reserve */
var reader=el('pg-reader');
if(reader&&window.MutationObserver){
 new MutationObserver(function(muts){
  for(var i=0;i<muts.length;i++)
   if(muts[i].addedNodes&&muts[i].addedNodes.length){queueFix150();return}
 }).observe(reader,{childList:true,subtree:true});
}

/* ---------- switching movement / rotating: full clean redraw ---------- */
function clearGeometry150(){
 window.__mGeo=null;
 document.querySelectorAll('#rBody,#rBody2,#vPages .vbody,#rollUnder .ubody')
  .forEach(function(b){delete b.dataset.mgridKey;
   delete b.dataset.frozenPage;delete b.dataset.frozenTj;
   delete b.dataset.frozenScale;delete b.dataset.frozenW;});
 var under=el('rollUnder');
 if(under){under.innerHTML='';under.classList.add('hidden');
  under.style.transform='';}
 document.querySelectorAll('.flipclone146,.flipclone142,.pageclone')
  .forEach(function(e){e.remove()});
 var mp=el('mPage');
 if(mp){mp.style.transform='';mp.style.boxShadow='';
  mp.classList.remove('rollmove','rollhold','reeldrag','reelsnap');}
}
function redraw150(){
 if(!readerVisible())return;
 clearGeometry150();
 if(typeof window.renderPage==='function')renderPage();
 fitVisible150();
 requestAnimationFrame(function(){fixLines150()});
}
/* rebuilding the vertical roll must never change the current
   page: a stale scroll position from the previous movement made
   updateVisible jump to another page during the rebuild */
if(typeof window.renderPage==='function'&&!window.renderPage.__v150){
 var prevRender150=window.renderPage;
 var render150=function(){
  var pg=(typeof curPage!=='undefined')?curPage:null;
  var vp=el('vPages');
  var vert=verticalMode()&&readerVisible()&&vp&&
   !document.body.classList.contains('spread142');
  if(vert){
   var ps=Math.max(1,window.__mfsScale88||1);
   vp.scrollTop=(window.innerHeight||915)*ps;
  }
  var r=prevRender150.apply(this,arguments);
  if(vert&&pg){
   if(typeof curPage!=='undefined'&&curPage!==pg)curPage=pg;
   fitVisible150();
   var cur=vp.querySelector('[data-page="'+pg+'"]');
   if(cur)vp.scrollTop=cur.offsetTop;
  }
  return r;
 };
 render150.__v150=true;window.renderPage=render150;
}
if(typeof window.setPageMode==='function'&&!window.setPageMode.__v150){
 var prevSetMode150=window.setPageMode;
 var setMode150=function(m){
  var before=(typeof window.pageMode==='function')?pageMode():'flip';
  var r=prevSetMode150.apply(this,arguments);
  var after=(typeof window.pageMode==='function')?pageMode():'flip';
  if(before!==after){
   /* redraw in the new movement with fresh geometry: 15 official
      lines, natural gaps, page anchored at its start */
   redraw150();
   setTimeout(function(){if(readerVisible()){fixLines150();
    if(verticalMode()){
     var vp=el('vPages');
     var cur=vp&&vp.querySelector('[data-page="'+
      (typeof curPage!=='undefined'?curPage:1)+'"]');
     if(cur&&Math.abs(vp.scrollTop-cur.offsetTop)>4)
      vp.scrollTop=cur.offsetTop;
    }}},260);
  }
  return r;
 };
 setMode150.__v150=true;window.setPageMode=setMode150;
}
/* rotation / real width change: same clean redraw, keeping the
   reader's place inside an enlarged vertical page */
var lastW150=window.innerWidth||412,rz150=null;
function onResize150(){
 var w=window.innerWidth||412;
 if(Math.abs(w-lastW150)<=2)return;
 lastW150=w;
 clearTimeout(rz150);
 rz150=setTimeout(function(){
  if(!readerVisible()){clearGeometry150();return}
  var vp=el('vPages'),frac=null,pg=(typeof curPage!=='undefined')?curPage:null;
  if(verticalMode()&&vp&&pg){
   var cur=vp.querySelector('[data-page="'+pg+'"]');
   if(cur&&cur.offsetHeight>0)
    frac=Math.max(0,Math.min(1,(vp.scrollTop-cur.offsetTop)/cur.offsetHeight));
  }
  redraw150();
  setTimeout(function(){
   fixLines150();
   if(frac!==null&&verticalMode()&&vp){
    var cur2=vp.querySelector('[data-page="'+pg+'"]');
    if(cur2)vp.scrollTop=cur2.offsetTop+frac*cur2.offsetHeight;
   }
  },280);
 },240);
}
window.addEventListener('resize',onResize150);
window.addEventListener('orientationchange',onResize150);

/* scale changes and returning to the reader also get the reserve */
if(typeof window.__applyScale88==='function'&&!window.__applyScale88.__v150){
 var prevApply150=window.__applyScale88;
 var apply150=function(v,announce){
  var r=prevApply150(v,announce);
  fixLines150();queueFix150();
  return r;
 };
 apply150.__v150=true;window.__applyScale88=apply150;
}
if(typeof window.show==='function'&&!window.show.__v150){
 var prevShow150=window.show;
 var show150=function(p){
  var r=prevShow150.apply(this,arguments);
  if(p==='reader'||p==='mushaf'){fixLines150();queueFix150();}
  return r;
 };
 show150.__v150=true;window.show=show150;
}
queueFix150();
setTimeout(queueFix150,600);

window.__v150={version:150,fixLines:fixLines150,fitVisible:fitVisible150,redraw:redraw150,
 clearGeometry:clearGeometry150};
if(window.__v149)window.__v149.version=150;
if(window.__v148)window.__v148.version=150;
if(window.__v147)window.__v147.version=150;
if(window.__v146)window.__v146.version=150;
if(window.__v140)window.__v140.version=150;
})();
