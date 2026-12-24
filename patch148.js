/* AlBayan v148 (2026-12-23, Mohamed: sleep azkar completely broken
   on v147; and sometimes after touring the app he returns to the
   mushaf and finds the page empty with no words).

   SLEEP AZKAR ROOT CAUSE (reproduced in simulation, screenshots):
   v145 made the dhikr text a normal auto-height block inside a
   scrolling page (to stop top-clipping at big font), but the old
   fitAzkarText still measured "overflow" against the text box's
   own clientHeight. An auto-height box is always exactly as tall
   as its content, so it never overflowed and the grow loop pushed
   EVERY dhikr to the 64px maximum. Long sleep texts (Ayat
   al-Kursi, Khawatim al-Baqara) became a giant justified wall
   with huge word gaps, and the counter, progress and prev/next
   buttons were pushed far below the screen. Morning/evening had
   the same fault, sleep showed it worst. Also the v82 wrapper
   deleted the istiadha/basmala line above Ayat al-Kursi.
   FIX: fitAzkarText now fits the text into the height actually
   available on the page (page height minus header, title,
   counter, progress and nav), never grows past its length-based
   size except for short adhkar that truly fit, and shrinks long
   texts until counter + nav are on screen (page still scrolls
   as a safety net at the largest app font). The istiadha/basmala
   line is restored above Ayat al-Kursi.

   BLANK MUSHAF ON RETURN: returning only unhides the frozen page
   (v78, by design, so formatting never changes). If anything
   left that page blank or shifted while he was away (interrupted
   drag transform, a re-typeset measured while hidden, a cleared
   body), the blank page stayed blank. FIX: a return guard that
   verifies the visible page really shows words in place; a
   healthy page is left pixel-for-pixel untouched, a blank or
   shifted one has stale transforms/clones cleared and is
   re-rendered on the same page. Rechecked after the tab
   animation and on visibility resume. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}

var css=document.createElement('style');css.id='v148css';css.textContent=[
"#pg-azkar .aztext.long .azfit{line-height:2.0!important}",
"#pg-azkar .azfit .azbism{font-size:.8em!important;line-height:1.8!important;margin:0 0 .35em!important;text-align:center}",
"#pg-azkar .azpage{scroll-padding-bottom:170px}"
].join('\n');
(document.body||document.head).appendChild(css);

/* ---------- azkar text fit (all categories, sleep worst) ---------- */
var lastFitKey148='';
function fitAzkar148(){
 var box=document.querySelector('#pg-azkar .aztext');
 var fit=document.querySelector('#pg-azkar .azfit');
 var page=document.querySelector('#pg-azkar .azpage');
 if(!box||!fit||!page)return;
 var len=(fit.textContent||'').trim().length;
 var base=len<=45?54:len<=90?48:len<=150?42:len<=230?36:
          len<=360?31:len<=560?27:24;
 /* height really available for the text on this page */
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
  /* the page can be taller than the visible screen (it scrolls);
     cap by what is actually visible above the bottom nav so the
     counter and buttons land on screen, not below the fold */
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
 while(fit.scrollHeight>avail&&size>19&&guard++<80){
  size-=1;fit.style.fontSize=size+'px';
 }
 /* short adhkar may grow a little, only while everything fits */
 guard=0;
 while(len<=90&&size<58&&guard++<30){
  size+=1;fit.style.fontSize=size+'px';
  if(fit.scrollHeight>avail){size-=1;fit.style.fontSize=size+'px';break;}
 }
 /* a new dhikr starts at the top; a resize refit keeps his place */
 var head=page.querySelector('.azhead');
 var key=(typeof azCat!=='undefined'?azCat:'')+'|'+
   (head?head.textContent:'')+'|'+len;
 if(key!==lastFitKey148){lastFitKey148=key;page.scrollTop=0;}
 return size;
}
window.fitAzkarText=fitAzkar148;

/* restore istiadha/basmala above Ayat al-Kursi (v82 removed it),
   and refit after every azkar draw */
if(typeof window.drawAzkar==='function'&&!window.drawAzkar.__v148){
 var prevDraw148=window.drawAzkar;
 var draw148=function(){
  var r=prevDraw148.apply(this,arguments);
  try{
   var fit=document.querySelector('#pg-azkar .azfit');
   if(fit&&!fit.querySelector('.azbism')&&
      fit.textContent.indexOf('الْحَيُّ الْقَيُّوم')>=0){
    var pre=document.createElement('div');
    pre.className='azbism';
    pre.textContent='أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ، '+
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
    fit.insertBefore(pre,fit.firstChild);
   }
  }catch(e){}
  if(window.requestAnimationFrame)
   requestAnimationFrame(fitAzkar148);
  return r;
 };
 draw148.__v148=true;window.drawAzkar=draw148;
}

/* ---------- blank mushaf on return guard ---------- */
function readerBlank148(){
 var rd=el('pg-reader');
 if(!rd||rd.classList.contains('hidden'))return false;
 var mode=(typeof window.pageMode==='function')?pageMode():'flip';
 if(mode==='scroll'){
  var vp=el('vPages');
  if(!vp)return true;
  var cur=vp.querySelector('[data-page="'+
    (typeof curPage!=='undefined'?curPage:1)+'"]')||
    vp.querySelector('.vpage');
  if(!cur)return true;
  var t=(cur.textContent||'').replace(/\s+/g,'');
  if(t.length<20)return true;
  var r=cur.getBoundingClientRect();
  return !(r.width>50&&r.height>50&&
    r.bottom>40&&r.top<window.innerHeight-40);
 }
 var body=el('rBody'),mp=el('mPage');
 if(!body||!mp)return true;
 var txt=(body.textContent||'').replace(/\s+/g,'');
 if(txt.length<20)return true;
 if(!body.querySelector('.mline,.ayah'))return true;
 var cs=getComputedStyle(mp);
 if(cs.visibility==='hidden'||+cs.opacity===0)return true;
 var rect=mp.getBoundingClientRect();
 if(!(rect.width>50&&rect.height>50))return true;
 /* page shifted mostly off-screen by a stale drag transform */
 var vw=window.innerWidth||412;
 if(rect.right<vw*0.35||rect.left>vw*0.65)return true;
 return false;
}
function healReader148(){
 var rd=el('pg-reader');
 if(!rd||rd.classList.contains('hidden'))return false;
 /* always drop stale drag artefacts; a healthy page is untouched */
 var mp=el('mPage');
 if(mp&&(mp.classList.contains('rollmove')||
         mp.classList.contains('rollhold'))){
  mp.classList.remove('rollmove','rollhold');
  mp.style.transform='';mp.style.transition='';
 }
 document.querySelectorAll('.pageclone').forEach(function(e){
  e.remove();});
 /* vertical roll: if the current page exists but the scroll box
    is parked away from it (trim/resize while hidden), snap back */
 if(typeof window.pageMode==='function'&&pageMode()==='scroll'){
  var vp=el('vPages');
  var curEl=vp&&vp.querySelector('[data-page="'+
    (typeof curPage!=='undefined'?curPage:1)+'"]');
  if(curEl&&(curEl.textContent||'').replace(/\s+/g,'').length>=20){
   var cr=curEl.getBoundingClientRect();
   if(cr.bottom<40||cr.top>window.innerHeight-40)
    vp.scrollTop=curEl.offsetTop;
  }
 }
 if(!readerBlank148())return false;
 var under=el('rollUnder');
 if(under)under.innerHTML='';
 if(mp){mp.style.transform='';mp.style.transition='';
  mp.classList.remove('rollmove','rollhold','slideL','slideR');}
 var body=el('rBody');
 if(body){delete body.dataset.frozenPage;
  delete body.dataset.frozenTj;delete body.dataset.frozenScale;
  delete body.dataset.frozenW;}
 if(typeof window.renderPage==='function')renderPage();
 /* vertical rebuild positions in rAF; snap now too so the page
    is never seen blank for a frame */
 if(typeof window.pageMode==='function'&&pageMode()==='scroll'){
  var vp2=el('vPages');
  var cur2=vp2&&vp2.querySelector('[data-page="'+
    (typeof curPage!=='undefined'?curPage:1)+'"]');
  if(cur2)vp2.scrollTop=cur2.offsetTop;
 }
 if(window.requestAnimationFrame)requestAnimationFrame(function(){
  if(readerBlank148()&&typeof window.renderPage==='function')
   renderPage();
 });
 return true;
}
if(typeof window.show==='function'&&!window.show.__v148){
 var prevShow148=window.show;
 var show148=function(p){
  var r=prevShow148.apply(this,arguments);
  if(p==='reader'||p==='mushaf'){
   healReader148();
   setTimeout(healReader148,380);
  }
  return r;
 };
 show148.__v148=true;window.show=show148;
}
document.addEventListener('visibilitychange',function(){
 if(!document.hidden)setTimeout(healReader148,120);
});
window.addEventListener('pageshow',function(){
 setTimeout(healReader148,120);
});

window.__v148={version:148,fitAzkar:fitAzkar148,
 readerBlank:readerBlank148,healReader:healReader148};
if(window.__v147)window.__v147.version=148;
if(window.__v146)window.__v146.version=148;
if(window.__v140)window.__v140.version=148;
})();
