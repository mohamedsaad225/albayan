/* AlBayan v152 (2026-12-23, Mohamed: «في رعشه بعد التقليب ف
   الكلام» in BOTH movements, worse horizontal): after a flip
   lands, the words trembled/shifted once at rest.

   ROOT CAUSES (measured headless + code audit):
   1) Edge-tap clone was removed by a fixed 400ms timer while
      its .38s transition only starts after a double rAF, so
      the clone vanished ~30ms before it finished leaving -
      the last sliver + its shadow popped off the settled page.
   2) Drag flip: the landing page the reader watched settle
      (#rollUnder) was then thrown away and the same page was
      RE-RENDERED into #mPage (innerHTML replace + re-typeset
      + refits on later frames). Identical geometry, different
      DOM/layer - the text re-rasterised a pixel away at rest.
   3) Late refits: render/append queued fitMushaf + v150 fit +
      v151 fit on separate rAFs; on a busy device those can
      land on different frames, so line transforms changed
      AFTER the page had already rested (both movements:
      vertical append/prepend/trim refits did the same).
   4) box-shadow was in the rollmove transition, fading on a
      second clock and popping when classes were cleaned.

   FIX - the settled page is frozen exactly as it landed:
   - Clone leaves on its real transitionend (fallback only),
     integer geometry, transform-only transition, no shadow
     animation; page/under/clone keep a permanent compositor
     layer so rest never demotes/re-rasterises the text.
   - Drag commit promotes the settled under-page itself into
     #mPage in the transitionend frame (fitted lines copied
     verbatim, header/footer/bookmark synced) and the core
     settle pageNav re-render is swallowed - no swap, no
     re-typeset, no refit after rest.
   - Every render/append is line-fitted synchronously before
     paint (render wrapper + MutationObserver microtask, incl.
     healing any older fit's style write in the same microtask),
     and fitMushaf is a no-op during the post-flip freeze at
     the same page/scale/width. Scale/resize/mode changes
     clear the freeze first, so real refits still happen. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}
function readerVisible(){var r=el('pg-reader');
 return r&&!r.classList.contains('hidden')}
function flipMode152(){return !(window.pageMode&&pageMode()==='scroll')}
function fixNow152(scope){
 if(window.__v151&&__v151.fixLines)
  try{return __v151.fixLines(scope)}catch(e){}
 return 0;
}

/* ---------- CSS: one transform clock, permanent layer ---------- */
var css=document.createElement('style');css.id='v152css';css.textContent=[
"#mPage,#rollUnder,.flipclone146{will-change:transform;backface-visibility:hidden}",
"#mPage{transform:translateX(0px)}",
"#mPage.rollmove,#rollUnder.rollmove{transition:transform .38s cubic-bezier(.22,1,.36,1)!important}",
".flipclone146,.flipclone142,.pageclone{transition:transform .38s cubic-bezier(.22,1,.36,1)!important;box-shadow:none!important}",
"#mPage.reelsnap{transition:transform .38s cubic-bezier(.22,1,.36,1)!important}",
"@media (prefers-reduced-motion:reduce){#mPage.rollmove,#rollUnder.rollmove,.flipclone146{transition:none!important}}"
].join('\n');
(document.body||document.head).appendChild(css);

/* ---------- post-flip freeze ---------- */
var freeze152={until:0,page:null,scale:1,width:0};
function freezeNow152(ms){
 freeze152.until=Date.now()+(ms||650);
 freeze152.page=(typeof curPage!=='undefined')?curPage:null;
 freeze152.scale=window.__mfsScale88||1;
 freeze152.width=window.innerWidth||0;
}
function frozen152(){
 return Date.now()<freeze152.until&&readerVisible()&&
  (typeof curPage==='undefined'||curPage===freeze152.page)&&
  (window.__mfsScale88||1)===freeze152.scale&&
  Math.abs((window.innerWidth||0)-freeze152.width)<=2;
}
function clearFreeze152(){freeze152.until=0}
window.addEventListener('resize',clearFreeze152);
window.addEventListener('orientationchange',clearFreeze152);
if(typeof window.__applyScale88==='function'&&!window.__applyScale88.__v152){
 var prevApply152=window.__applyScale88;
 var apply152=function(v,announce){
  clearFreeze152();
  var r=prevApply152(v,announce);
  fixNow152();
  return r;
 };
 apply152.__v152=true;window.__applyScale88=apply152;
}
if(typeof window.setPageMode==='function'&&!window.setPageMode.__v152){
 var prevSetMode152=window.setPageMode;
 var setMode152=function(m){
  clearFreeze152();
  var r=prevSetMode152.apply(this,arguments);
  fixNow152();
  return r;
 };
 setMode152.__v152=true;window.setPageMode=setMode152;
}
/* fitMushaf during the freeze at same page/scale/width is a
   no-op: the page already rests in its final fit */
if(typeof window.fitMushaf==='function'&&!window.fitMushaf.__v152){
 var prevFit152=window.fitMushaf;
 var fit152=function(){
  if(frozen152())return;
  var r=prevFit152.apply(this,arguments);
  fixNow152();
  return r;
 };
 fit152.__v152=true;window.fitMushaf=fit152;
}
/* typesetting any joined body ends with the final line fit in
   the same task, never a frame later */
if(typeof window.__fitBodyFull==='function'&&!window.__fitBodyFull.__v152){
 var prevFitBody152=window.__fitBodyFull;
 var fitBody152=function(body){
  var r=prevFitBody152.apply(this,arguments);
  if(body&&body.parentNode)fixNow152(body.parentNode);
  return r;
 };
 fitBody152.__v152=true;window.__fitBodyFull=fitBody152;
}

/* ---------- synchronous final fit before paint ---------- */
/* render: fit in the same task as the innerHTML replace */
if(typeof window.renderPage==='function'&&!window.renderPage.__v152){
 var prevRender152=window.renderPage;
 var render152=function(){
  var r=prevRender152.apply(this,arguments);
  if(readerVisible())fixNow152();
  return r;
 };
 render152.__v152=true;window.renderPage=render152;
}
/* any line added or any older fit writing a line style is
   healed to the final fit in the MutationObserver microtask,
   before the browser paints - a late refit can never be seen.
   fixLines151 is an exact no-op when already correct, so the
   observer cannot loop. */
var healing152=false;
var reader152=el('pg-reader');
if(reader152&&window.MutationObserver){
 new MutationObserver(function(muts){
  if(healing152||!readerVisible())return;
  var need=false;
  for(var i=0;i<muts.length;i++){
   var m=muts[i];
   if(m.type==='attributes'){need=true;break}
   if(m.addedNodes)for(var j=0;j<m.addedNodes.length;j++){
    var n=m.addedNodes[j];
    if(n.nodeType===1&&n.querySelector&&
       (n.classList.contains('mline')||n.querySelector('.mline'))){
     need=true;break;
    }
   }
   if(need)break;
  }
  if(!need)return;
  healing152=true;
  try{fixNow152()}finally{healing152=false}
 }).observe(reader152,{childList:true,subtree:true,
  attributes:true,attributeFilter:['style']});
}

/* ---------- edge-tap clone: leaves on transitionend ---------- */
window.flipClone=function(dir){
 try{
  if(!flipMode152()||!dir)return;
  var reader=el('pg-reader'),mp=el('mPage');
  if(!reader||!mp)return;
  var under=el('rollUnder');
  if(under){under.classList.add('hidden');under.innerHTML='';
   under.style.transform='translateX(0px)';}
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
  var cs=getComputedStyle(mp);
  /* integer geometry: fractional clone rects re-rasterise the
     text a sub-pixel away from the real page */
  c.style.left=Math.round(rect.left)+'px';
  c.style.top=Math.round(rect.top)+'px';
  c.style.width=Math.round(rect.width)+'px';
  c.style.height=Math.round(rect.height)+'px';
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
  c.style.boxShadow='none';
  c.style.transform='translateX(0px)';
  reader.appendChild(c);
  var rb=el('rBody'),crb=c.querySelector('.rb146');
  if(rb&&crb)crb.scrollTop=rb.scrollTop;
  if(spread)c.scrollLeft=spread.scrollLeft;
  var W=window.innerWidth||412;
  var gone152=false;
  function drop152(){
   if(gone152)return;gone152=true;
   c.removeEventListener('transitionend',te152);
   c.remove();
   freezeNow152(500);
  }
  function te152(e){
   if(e.target===c&&e.propertyName==='transform')drop152();
  }
  c.addEventListener('transitionend',te152);
  void c.offsetWidth; /* commit start state, one rAF is enough */
  requestAnimationFrame(function(){
   c.style.transform='translateX('+(dir*W)+'px)';
   /* fallback only if transitionend never fires */
   setTimeout(drop152,620);
  });
 }catch(e){}
};

/* ---------- drag commit: promote the settled page itself ---------- */
var drag152=null,pending152=null,promoted152=null;
window.addEventListener('touchstart',function(e){
 drag152=null;
 if(e.touches.length!==1||!readerVisible()||!flipMode152())return;
 if(document.body.classList.contains('land142')||
    document.body.classList.contains('spread142'))return;
 if(!e.target.closest||!e.target.closest('#mPage'))return;
 if(e.target.closest('button,input,select,#rollbar'))return;
 drag152={x:e.touches[0].clientX,y:e.touches[0].clientY,
  lx:e.touches[0].clientX,lt:Date.now(),vel:0,dx:0};
},{passive:true,capture:true});
window.addEventListener('touchmove',function(e){
 if(!drag152||e.touches.length!==1)return;
 var now=Date.now(),x=e.touches[0].clientX;
 if(now>drag152.lt){
  drag152.vel=(x-drag152.lx)/(now-drag152.lt);
  drag152.lx=x;drag152.lt=now;
 }
 drag152.dx=x-drag152.x;
},{passive:true,capture:true});
function dragEnd152(){
 if(!drag152)return;
 var d=drag152;drag152=null;
 var W=(el('pg-reader')&&el('pg-reader').clientWidth)||
  window.innerWidth||412;
 var shown=Math.max(-W,Math.min(W,d.dx));
 var flick=Math.abs(d.vel)>.45&&Math.abs(shown)>28&&
  Math.sign(d.vel)===Math.sign(shown);
 var commit=Math.abs(shown)>=42||flick;
 if(!commit||typeof curPage==='undefined')return;
 var sign=shown>0?1:-1;
 var total=window.__totalPages88?__totalPages88():604;
 var page=curPage+sign;
 if(page<1||page>total)return;
 pending152={sign:sign,page:page,until:Date.now()+1200};
}
window.addEventListener('touchend',dragEnd152,
 {passive:true,capture:true});
window.addEventListener('touchcancel',function(){drag152=null},
 {passive:true,capture:true});

function promote152(){
 var p=pending152;pending152=null;
 if(!p||Date.now()>p.until)return false;
 var under=el('rollUnder'),mp=el('mPage'),rb=el('rBody');
 if(!under||!mp||!rb||under.classList.contains('hidden'))
  return false;
 var ub=under.querySelector('.ubody');
 if(!ub||!ub.querySelector('.mline,.ayah'))return false;
 /* final fit while it is still the visible settled page;
    a very fast drag may settle before the typeset observer
    ran, so typeset synchronously here if lines are missing */
 if(!ub.querySelector('.mline')&&window.__fitBodyFull)
  try{window.__fitBodyFull(ub)}catch(e){}
 fixNow152(under);
 /* copy the settled fitted lines verbatim into the main page:
    same DOM content, same inline fits, same frame */
 rb.innerHTML=ub.innerHTML;
 rb.className=ub.className.replace(/\bubody\b/g,'').trim();
 ['--mfs','--mlh','--pitch','--sgap','--rows88','--ofs']
  .forEach(function(k){
   var v=ub.style.getPropertyValue(k);
   if(v)rb.style.setProperty(k,v);
   else rb.style.removeProperty(k);
  });
 rb.style.width='';rb.style.transform='';
 rb.style.paddingTop='0px';
 rb.style.overflowY=ub.style.overflowY||'';
 if(ub.dataset.mgridKey){
  /* main-page variant of the same typeset key, so the next
     fitMushaf recognises this page as already typeset */
  rb.dataset.mgridKey=ub.dataset.mgridKey.replace(/:0:/,':1:');
 }
 ['fitMode','fitFs','fitLines'].forEach(function(k){
  if(ub.dataset[k]!=null)rb.dataset[k]=ub.dataset[k];
 });
 delete rb.dataset.frozenPage;delete rb.dataset.frozenTj;
 delete rb.dataset.frozenScale;delete rb.dataset.frozenW;
 /* header/footer from the settled page itself */
 var head=under.querySelectorAll('.pghead span');
 if(head.length>=3){
  if(el('pgSurah'))el('pgSurah').textContent=head[0].textContent;
  if(el('pgPage'))el('pgPage').textContent=head[1].textContent;
  if(el('pgJuz'))el('pgJuz').textContent=head[2].textContent;
 }
 var foot=under.querySelector('.pgfoot');
 if(foot&&el('pgFoot'))el('pgFoot').innerHTML=foot.innerHTML;
 curPage=p.page;
 mp.classList.toggle('opening',curPage<=2);
 var n=el('pgNum');
 if(n)n.textContent='صفحة '+curPage+' / 604';
 var prog=el('pgProg');
 if(prog)prog.style.width=(curPage/604*100)+'%';
 var rib=el('markRibbon');
 if(rib&&typeof S!=='undefined')
  rib.classList.toggle('hidden',
   !(S.mark&&(window.__markOnPage88?
     __markOnPage88(S.mark.page):S.mark.page===curPage)));
 /* bookmark/last-read exactly as renderPage records it */
 if(typeof QURAN!=='undefined'&&typeof S!=='undefined'){
  for(var si=0;si<QURAN.length;si++){
   var done=false;
   for(var ai=0;ai<QURAN[si].ayahs.length;ai++){
    if(QURAN[si].ayahs[ai][5]===curPage){
     cur=QURAN[si].n;
     S.bookmark={s:cur,a:ai+1,page:curPage,ts:Date.now()};
     if(typeof save==='function')save();
     if(typeof drawMark==='function')drawMark();
     done=true;break;
    }
   }
   if(done)break;
  }
 }
 /* rest state in the same frame: no layer demotion, no shadow */
 mp.classList.remove('rollmove','rollhold','reeldrag','reelsnap');
 mp.style.transform='translateX(0px)';
 mp.style.boxShadow='';
 under.classList.add('hidden');
 under.innerHTML='';
 under.style.transform='translateX(0px)';
 promoted152={sign:p.sign,page:p.page,until:Date.now()+900};
 freezeNow152(700);
 return true;
}
/* capture: promote in the transitionend frame, before the
   core double-rAF swap can re-render the settled page */
document.addEventListener('transitionend',function(e){
 var mp=el('mPage');
 if(!mp||e.target!==mp||e.propertyName!=='transform')return;
 if(pending152){promote152();return}
 /* non-commit settle: normalise rest state in the same frame */
 if(readerVisible()&&flipMode152()){
  mp.style.transform='translateX(0px)';
  mp.style.boxShadow='';
  freezeNow152(450);
 }
},true);

/* ---------- pageNav: swallow the settle re-render ---------- */
if(typeof window.pageNav==='function'&&!window.pageNav.__v152){
 var prevNav152=window.pageNav;
 var nav152=function(d){
  if(window.__rollSettling&&promoted152&&
     d===promoted152.sign&&
     typeof curPage!=='undefined'&&curPage===promoted152.page&&
     Date.now()<promoted152.until){
   promoted152=null;
   return; /* already resting on the promoted settled page */
  }
  promoted152=null;
  var r=prevNav152(d);
  /* landing page fitted synchronously, then frozen at rest */
  if(readerVisible()&&flipMode152()){
   fixNow152();
   freezeNow152(750);
  }
  return r;
 };
 nav152.__v152=true;window.pageNav=nav152;
}

/* vertical: appended/prepended pages are fitted by the
   microtask observer above before paint; also freeze the
   visible page briefly once scrolling rests so a late
   append/trim refit cannot move the words under the reader */
var vRest152=null;
document.addEventListener('scroll',function(e){
 if(!e.target||e.target.id!=='vPages')return;
 clearTimeout(vRest152);
 vRest152=setTimeout(function(){
  if(readerVisible()&&!flipMode152()){
   fixNow152(el('vPages'));
   freezeNow152(450);
  }
 },140);
},{passive:true,capture:true});

window.__v152={version:152,fixNow:fixNow152,
 freeze:function(){return freeze152},
 frozen:frozen152,promote:promote152,
 pending:function(){return pending152},
 promoted:function(){return promoted152}};
if(window.__v151)window.__v151.version=152;
if(window.__v150)window.__v150.version=152;
if(window.__v149)window.__v149.version=152;
if(window.__v148)window.__v148.version=152;
if(window.__v147)window.__v147.version=152;
if(window.__v146)window.__v146.version=152;
if(window.__v140)window.__v140.version=152;
})();
