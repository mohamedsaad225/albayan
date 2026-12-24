/* AlBayan v167 mushaf (2026-12-24): aggressive-test fixes.
   Load AFTER patch166.js (coordinator: add the script tag
   after patch166; this file edits no other file).

   1) LONG-PRESS DEAD AFTER ANY DRAG FLIP (0/135 words).
      Root cause: the joined under-page builder pageHTML()
      (index.html) emits ayah spans WITHOUT id and WITHOUT
      onclick, unlike renderPage/pageData/pageContent142.
      patch152 then promotes that settled under-page verbatim
      into #rBody and swallows the re-render, so after one
      swipe-flip every word has lost its ayah identity and
      patch166's ayahAt() can resolve nothing - tafsir never
      opens again until a fresh renderPage. Fresh page, edge
      tap, vertical roll and enlarged font all re-render with
      onclick, which is why only the drag path was dead.
      Fix, three layers, none of which re-renders or refits
      (the v152 anti-tremor freeze is untouched):
      a) repair pass: any mushaf word/ayah span missing its
         onclick (and id) gets it back, resolved positionally
         from the page's ayah list + medallion grouping, so
         it works even before typesetting. A MutationObserver
         repairs the under-page as it is built (typesetter
         then propagates onclick to every word) and any
         promoted page that slips through.
      b) own long-press handler (420ms, 30px drift tolerance,
         highlight, gap-to-nearest-word, contextmenu - the
         v166 behaviour kept) that also resolves a word
         positionally if its attributes are still missing.
      c) an ayahTap gate: the older timers (index 500ms,
         patch140 480ms, patch142 480ms, patch166 420ms) can
         still fire for a genuine still hold, but never for
         a pinch (patch166's pointer path re-armed on the
         second finger), never for a slow short swipe that
         is still moving at timer time or at release, and
         never from the click synthesised after a flip,
         pinch or tap. A hold that drifts then settles fires
         once the finger is still; release alone never fires.
      Vertical<->horizontal switching already re-renders
      correctly (verified by real-touch test); the repair
      pass covers both movements, tajweed and enlarged font.

   2) WAQF SIGNS + MADDA UNIFIED BETWEEN PLAIN AND TAJWEED.
      The two modes render from two different texts: plain
      from MUSHAF124 (KFGQPC), tajweed from the Tanzil-based
      ayahs[i][3]. Their sign layers disagree:
      - waqf: plain has NO U+06D9 (small high lam-alef, the
        "la" sign) at all (0 vs 68), half the U+06DB
        mu'anaqa pairs (6 vs 12), 21 vs 22 U+06D8, and
        163 words carry a different sign (mostly U+06DA vs
        U+06D6/U+06D7) while 51 plain-only signs have no
        tajweed counterpart. The plain sign layer is the
        lossy one (its own header says signs were
        re-attached), so the tajweed sign per word becomes
        canonical for plain: 138 signs added (incl. all 68
        "la"), 51 removed, 163 corrected, 328 ayahs touched.
        After: both modes U+06D6=1682 U+06D7=603 U+06D8=22
        U+06D9=68 U+06DA=1972 U+06DB=12 U+06DC=7.
      - madda U+0653: plain 5652 vs tajweed 5376. Every one
        of the 277 missing is the same pattern - plain
        U+0623 U+0653 (alif-hamza + madda, e.g. al-akhira)
        written as bare U+0623 in tajweed - plus one extra
        tajweed madda plain does not have (17:7). Tajweed
        display gains the 277 and drops that one: 5652 both.
      Alignment is per ayah by letter skeleton (marks,
      tatweel, hamza seats and dagger-alif conventions
      normalised), which aligns all 6236 ayahs including
      the 3 merged/split-word ayahs and the 15 sajdah ayahs.
      Display layer only: data, search and tasmee untouched
      (normalisation strips both sign classes anyway).
      Nothing else in the text is touched: tatweel hamza
      seats, iqlab marks (U+06E2 510 + U+06ED 99), sajdah
      signs and the ayah medallion are byte-identical;
      word counts per line do not change, so the Madinah
      15-line layout and justification are unaffected. */
(function(){
'use strict';
window.__bayanVersion=167;
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v167');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels167(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v167')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v167');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels167);
else fixVersionLabels167();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels167,ms)});
['__v166','__v164','__v163','__v162','__v161','__v160','__v159',
 '__v158','__v157','__v156','__v155','__v154','__v153','__v152',
 '__v151','__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){if(window[k])window[k].version=167;});

function el(id){return document.getElementById(id)}
function readerVisible(){
 var r=el('pg-reader');
 return r&&!r.classList.contains('hidden');
}

/* ================= waqf + madda unification ================= */
var WAQF167=/[\u06D6-\u06DC]/g;
function stripTj167(t){
 return String(t||'').replace(/\[[a-z](?::\d+)?\[/g,'')
  .replace(/[\[\]]/g,'').replace(/^\u06DE\s*/,'');
}
/* letter skeleton for alignment only - never displayed */
function skel167(w){
 return w.replace(/[\u0649\u066E]\u0670/g,'')
  .replace(/[\u200C\u200D]/g,'')
  .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED\u08D3-\u08FF]/g,'')
  .replace(/[\u0672\u0673\u0621]/g,'')
  .replace(/[\u0671\u0625\u0622\u0623]/g,'\u0627')
  .replace(/[\u0649\u066E]/g,'\u064A').replace(/\u0629/g,'\u0647')
  .replace(/\u0624/g,'\u0648').replace(/\u0626/g,'\u064A');
}
/* group plain/tajweed words whose skeletons match, allowing
   merged/split words (ba'da ma / ba'dama, lawma / law ma) and
   the standalone sajdah token. Returns null on any mismatch:
   the caller then leaves the text exactly as it was. */
function align167(pw,tw){
 var pi=0,ti=0,groups=[];
 while(pi<pw.length||ti<tw.length){
  var ps='',ts='',p0=pi,t0=ti;
  do{
   if(pi<pw.length&&(ps.length<=ts.length||ti>=tw.length))
    ps+=skel167(pw[pi++]);
   else if(ti<tw.length)ts+=skel167(tw[ti++]);
   else break;
  }while(ps!==ts&&(pi<pw.length||ti<tw.length));
  if(ps!==ts)return null;
  groups.push({p:pw.slice(p0,pi),t:tw.slice(t0,ti),
               p0:p0,t0:t0});
 }
 return groups;
}
var planCache167={};
function plan167(s,i,plainText){
 var key=s.n+':'+i;
 if(planCache167[key])return planCache167[key];
 var plan=null;
 try{
  var pw=String(plainText||'').split(/\s+/)
   .filter(function(x){return x.length});
  var tw=stripTj167(s.ayahs[i][3]).split(/\s+/)
   .filter(function(x){return x.length});
  var groups=align167(pw,tw);
  if(groups){
   plan={plainWords:pw,groups:groups,
         maddaAdd:{},maddaDrop:{}};
   groups.forEach(function(g){
    /* madda: tajweed word must carry plain's count */
    var pc=(g.p.join(' ').match(/\u0653/g)||[]).length;
    var tc=(g.t.join(' ').match(/\u0653/g)||[]).length;
    if(pc>tc){
     var need=pc-tc;
     g.t.forEach(function(w,wi){
      if(!need)return;
      var occ=0;
      for(var k=0;k<w.length&&need;k++){
       if(w[k]==='\u0623'){
        if(w[k+1]!=='\u0653'){
         (plan.maddaAdd[g.t0+wi]=plan.maddaAdd[g.t0+wi]||[])
          .push(occ);
         need--;
        }
        occ++;
       }
      }
     });
     if(need)plan=null; /* never guess a position */
    }else if(tc>pc){
     var drop=tc-pc;
     for(var wi2=g.t.length-1;wi2>=0&&drop;wi2--){
      var w2=g.t[wi2],total=(w2.match(/\u0653/g)||[]).length;
      for(var o=total-1;o>=0&&drop;o--){
       (plan.maddaDrop[g.t0+wi2]=plan.maddaDrop[g.t0+wi2]||[])
        .push(o);
       drop--;
      }
     }
    }
   });
  }
 }catch(e){plan=null}
 planCache167[key]=plan||false;
 return plan;
}
function unifyWaqf167(plainText,plan){
 if(!plan)return plainText;
 var out=[];
 plan.groups.forEach(function(g){
  var signs=(g.t.join(' ').match(WAQF167)||[]).join('');
  var words=g.p.map(function(w){return w.replace(WAQF167,'')});
  if(!words.length){
   if(signs)out.push(signs);
   return;
  }
  var last=words[words.length-1];
  if(last.charAt(last.length-1)==='\u06E9')
   last=last.slice(0,-1)+signs+'\u06E9';
  else last=last+signs;
  words[words.length-1]=last;
  words.forEach(function(w){out.push(w)});
 });
 return out.join(' ');
}
/* insert/drop madda in tajweed HTML: walk tags vs text,
   counting words and U+0623/U+0653 occurrences exactly as
   in the stripped tajweed text the plan was built from */
function unifyMaddaHtml167(html,plan){
 if(!plan)return html;
 if(!Object.keys(plan.maddaAdd).length&&
    !Object.keys(plan.maddaDrop).length)return html;
 var out='',i=0,wordIdx=0,inWord=false,dropFatha=false;
 var hamzaOcc={},maddaOcc={};
 function textChunk(t){
  var r='';
  for(var k=0;k<t.length;k++){
   var ch=t[k];
   if(/\s/.test(ch)){
    if(inWord){wordIdx++;inWord=false}
    r+=ch;continue;
   }
   inWord=true;
   if(dropFatha){
    dropFatha=false;
    /* plain writes U+0623 U+0653 with no fatha; tajweed
       writes U+0623 U+064E - the madda replaces the fatha,
       it does not stack on it */
    if(ch==='\u064E')continue;
   }
   if(ch==='\u0623'){
    var o=hamzaOcc[wordIdx]||0;hamzaOcc[wordIdx]=o+1;
    r+=ch;
    var add=plan.maddaAdd[wordIdx];
    if(add&&add.indexOf(o)>=0){r+='\u0653';dropFatha=true}
    continue;
   }
   if(ch==='\u0653'){
    var o2=maddaOcc[wordIdx]||0;maddaOcc[wordIdx]=o2+1;
    var drop=plan.maddaDrop[wordIdx];
    if(drop&&drop.indexOf(o2)>=0)continue;
    r+=ch;continue;
   }
   r+=ch;
  }
  return r;
 }
 while(i<html.length){
  var lt=html.indexOf('<',i);
  if(lt<0){out+=textChunk(html.slice(i));break}
  if(lt>i)out+=textChunk(html.slice(i,lt));
  var gt=html.indexOf('>',lt);
  if(gt<0){out+=html.slice(lt);break}
  out+=html.slice(lt,gt+1);
  i=gt+1;
 }
 return out;
}
if(typeof window.ayahPlain==='function'&&
   !window.ayahPlain.__v167){
 var prevPlain167=window.ayahPlain;
 var plain167=function(s,i){
  var t=prevPlain167(s,i);
  try{
   return unifyWaqf167(t,plan167(s,i,t));
  }catch(e){return t}
 };
 plain167.__v167=true;
 window.ayahPlain=plain167;
}
if(typeof window.ayahShown==='function'&&
   !window.ayahShown.__v167){
 var prevShown167=window.ayahShown;
 var shown167=function(s,i){
  var h=prevShown167(s,i);
  try{
   if(typeof S!=='undefined'&&S.tj){
    var plain=(typeof window.ayahPlain==='function')
     ?window.ayahPlain(s,i):'';
    return unifyMaddaHtml167(h,plan167(s,i,plain));
   }
  }catch(e){}
  return h;
 };
 shown167.__v167=true;
 window.ayahShown=shown167;
}

/* ================= word identity repair ================= */
var pageAyahsCache167={};
function pageAyahs167(pg){
 if(pageAyahsCache167[pg])return pageAyahsCache167[pg];
 var list=[];
 if(typeof QURAN!=='undefined')
  QURAN.forEach(function(s){
   s.ayahs.forEach(function(a,i){
    if(a[5]===pg)list.push({s:s.n,i:i});
   });
  });
 pageAyahsCache167[pg]=list;
 return list;
}
function arDigits167(t){
 var n=String(t||'').replace(/[\u0660-\u0669]/g,function(d){
  return String(d.charCodeAt(0)-0x660);
 }).match(/\d+/);
 return n?+n[0]:0;
}
function assign167(elm,info,idPrefix,wantId){
 if(!elm.getAttribute('onclick'))
  elm.setAttribute('onclick',
   'ayahTap('+info.s+','+info.i+')');
 if(wantId&&idPrefix&&!elm.id){
  var id=idPrefix+info.s+'_'+(info.i+1);
  if(!document.getElementById(id))elm.id=id;
 }
}
/* returns number of elements repaired in this body */
function repairBody167(body,pg,idPrefix){
 if(!body||!pg)return 0;
 var ayahs=pageAyahs167(pg);
 if(!ayahs.length)return 0;
 var fixed=0;
 var words=body.querySelectorAll('.mw.ayah');
 if(words.length){
  var gi=0,group=[];
  var flush=function(anumWord){
   if(gi>=ayahs.length)return false;
   var info=ayahs[gi];
   if(anumWord){
    var num=arDigits167(anumWord.textContent);
    if(num&&num!==info.i+1)return false;
   }
   var idGiven=false;
   group.forEach(function(w){
    var isRub=!!w.querySelector('.rubmark');
    var isAnum=!!w.querySelector('.anum');
    var wantId=!idGiven&&!isRub&&!isAnum;
    if(wantId)idGiven=true;
    if(!w.getAttribute('onclick'))fixed++;
    assign167(w,info,idPrefix,wantId);
   });
   gi++;group=[];
   return true;
  };
  for(var k=0;k<words.length;k++){
   group.push(words[k]);
   if(words[k].querySelector('.anum')){
    if(!flush(words[k]))return fixed;
   }
  }
  if(group.length)flush(null);
  return fixed;
 }
 /* pre-typeset: one .ayah span per ayah */
 var spans=body.querySelectorAll('.ayah');
 if(spans.length&&spans.length<=ayahs.length){
  spans.forEach(function(sp,idx){
   if(!sp.getAttribute('onclick'))fixed++;
   assign167(sp,ayahs[idx],idPrefix,true);
  });
 }
 return fixed;
}
function bodyPage167(body){
 if(body.id==='rBody')
  return (typeof curPage!=='undefined')?curPage:0;
 if(body.id==='rBody2'){
  var mp2=el('mPage2');
  if(mp2&&mp2.dataset&&mp2.dataset.page)
   return +mp2.dataset.page;
  if(typeof curPage!=='undefined'){
   var odd=(curPage%2===1)?curPage:curPage-1;
   return curPage===odd?odd+1:odd;
  }
  return 0;
 }
 var holder=body.closest?body.closest('[data-page],[data-vpage]')
  :null;
 if(holder&&holder.dataset)
  return +(holder.dataset.page||holder.dataset.vpage)||0;
 var page=body.closest?body.closest('.mushafpage'):null;
 var foot=page?page.querySelector('.pgfoot'):null;
 if(foot)return arDigits167(foot.textContent);
 return 0;
}
function repairAll167(){
 var reader=el('pg-reader');
 if(!reader)return 0;
 var total=0;
 reader.querySelectorAll(
  '#rBody,#rBody2,#vPages .vbody,#rollUnder .ubody')
 .forEach(function(body){
  var prefix=body.id==='rBody'?'ay'
   :body.id==='rBody2'?'ay2_'
   :body.classList.contains('vbody')?'vay':'ay';
  try{total+=repairBody167(body,bodyPage167(body),prefix)}
  catch(e){}
 });
 return total;
}
var repairQueued167=false;
function queueRepair167(){
 if(repairQueued167)return;
 repairQueued167=true;
 var run=function(){repairQueued167=false;repairAll167()};
 if(window.queueMicrotask)queueMicrotask(run);
 else setTimeout(run,0);
}
var readerEl167=el('pg-reader');
if(readerEl167&&window.MutationObserver){
 new MutationObserver(function(muts){
  for(var i=0;i<muts.length;i++){
   if(muts[i].addedNodes&&muts[i].addedNodes.length){
    queueRepair167();return;
   }
  }
 }).observe(readerEl167,{childList:true,subtree:true});
}
repairAll167();
[300,900,2000].forEach(function(ms){
 setTimeout(repairAll167,ms);
});

/* ================= long-press + ayahTap gate ================= */
var HOLD167=420,DRIFT167=30;
var gesture167=null;   /* active reader touch/pointer */
var lastGesture167=null;
var suppressUntil167=0; /* pinch tail */
var firing167=false;
try{
 var css167=document.createElement('style');css167.id='v167css';
 css167.textContent='.lp167{background:rgba(232,199,102,.35)'
  +'!important;border-radius:8px;transition:background .15s}';
 document.head.appendChild(css167);
}catch(e){}

function infoFromEl167(a){
 if(!a)return null;
 var oc=a.getAttribute&&a.getAttribute('onclick');
 if(oc){
  var m=oc.match(/ayahTap\((\d+)\s*,\s*(\d+)\)/);
  if(m)return{s:+m[1],i:+m[2],el:a};
 }
 var m2=(a.id||'').match(/v?ay2?_?(\d+)_(\d+)/);
 if(m2)return{s:+m2[1],i:+m2[2]-1,el:a};
 return null;
}
function positionalInfo167(word){
 /* last resort: word's place among the body's medallion
    groups, against the page's ayah list */
 var body=word.closest?word.closest(
  '#rBody,#rBody2,.vbody,.ubody'):null;
 if(!body)return null;
 var pg=bodyPage167(body);
 var ayahs=pageAyahs167(pg);
 if(!ayahs.length)return null;
 var words=body.querySelectorAll('.mw.ayah');
 var gi=0;
 for(var k=0;k<words.length;k++){
  if(words[k]===word)
   return gi<ayahs.length
    ?{s:ayahs[gi].s,i:ayahs[gi].i,el:word}:null;
  if(words[k].querySelector('.anum'))gi++;
 }
 return null;
}
function ayahAt167(target,x,y){
 if(window.__v166&&window.__v166.ayahAt){
  var info=window.__v166.ayahAt(target,x,y);
  if(info)return info;
 }
 if(!target||!target.closest)return null;
 if(target.closest('#rollbar,.modal,nav,button,input,'+
    'select,textarea,a'))return null;
 var a=target.closest('#pg-reader .ayah');
 var info=infoFromEl167(a);
 if(info)return info;
 if(a&&a.classList.contains('mw')){
  info=positionalInfo167(a);
  if(info)return info;
 }
 var line=target.closest('#pg-reader .mline');
 if(line){
  var best=null,bd=1e18;
  line.querySelectorAll('.mw.ayah').forEach(function(w){
   var r=w.getBoundingClientRect();
   var cx=r.left+r.width/2,cy=r.top+r.height/2;
   var d=(cx-x)*(cx-x)+(cy-y)*(cy-y);
   if(d<bd){bd=d;best=w}
  });
  return infoFromEl167(best)||
   (best?positionalInfo167(best):null);
 }
 if(x!=null&&document.elementFromPoint){
  var e=document.elementFromPoint(x,y);
  if(e&&e!==target)return ayahAt167(e,x,y);
 }
 return null;
}
function recentMove167(g,ms){
 var now=Date.now(),ref=null;
 for(var k=g.path.length-1;k>=0;k--){
  if(now-g.path[k].t>=ms){ref=g.path[k];break}
 }
 if(!ref)ref=g.path[0];
 if(!ref)return 0;
 var dx=g.x-ref.x,dy=g.y-ref.y;
 return Math.sqrt(dx*dx+dy*dy);
}
function still167(g){
 /* a slow swipe moves ~5px per 200ms steadily; a holding
    finger that drifted and settled moves ~0. The 4px floor
    is placement jitter, not travel. */
 return g.drift<=4||recentMove167(g,200)<=2.5;
}
function clearTimers167(g){
 if(g.timer)clearTimeout(g.timer);
 if(g.hlTimer)clearTimeout(g.hlTimer);
 g.timer=g.hlTimer=null;
 if(g.el)g.el.classList.remove('lp167');
}
function fire167(g){
 if(!g||g.fired||g.pinch)return;
 if(!readerVisible())return;
 g.fired=true;
 clearTimers167(g);
 var stop=function(ev){
  ev.preventDefault();ev.stopPropagation();
  ev.stopImmediatePropagation();
  document.removeEventListener('click',stop,true);
 };
 document.addEventListener('click',stop,true);
 setTimeout(function(){
  document.removeEventListener('click',stop,true);
 },900);
 firing167=true;
 try{
  if(typeof window.ayahTap==='function'){
   window.ayahTap(g.s,g.i);
   if(navigator.vibrate)navigator.vibrate(25);
  }
 }finally{firing167=false}
}
function checkHold167(){
 var g=gesture167;
 if(!g||g.fired||g.pinch)return;
 if(g.drift>DRIFT167){clearTimers167(g);return}
 if(Date.now()-g.t0>=HOLD167&&still167(g)){fire167(g);return}
 g.timer=setTimeout(checkHold167,110);
}
function startGesture167(target,x,y,kind){
 if(!readerVisible())return;
 if(!target||!target.closest||
    !target.closest('#pg-reader'))return;
 if(target.closest('#rollbar,.modal,nav,button,input,'+
    'select,textarea,a'))return;
 var info=ayahAt167(target,x,y);
 gesture167={kind:kind,t0:Date.now(),x0:x,y0:y,x:x,y:y,
  drift:0,path:[{t:Date.now(),x:x,y:y}],maxTouches:1,
  pinch:false,fired:false,
  s:info?info.s:null,i:info?info.i:null,
  el:info?info.el:null,timer:null,hlTimer:null};
 if(info){
  var g=gesture167;
  g.hlTimer=setTimeout(function(){
   if(gesture167===g&&g.el&&!g.pinch&&g.drift<=DRIFT167)
    g.el.classList.add('lp167');
  },140);
  g.timer=setTimeout(checkHold167,HOLD167);
 }
}
function moveGesture167(x,y){
 var g=gesture167;
 if(!g)return;
 g.x=x;g.y=y;
 var dx=x-g.x0,dy=y-g.y0;
 g.drift=Math.sqrt(dx*dx+dy*dy);
 g.path.push({t:Date.now(),x:x,y:y});
 if(g.path.length>80)g.path.splice(0,g.path.length-80);
 if(g.drift>DRIFT167)clearTimers167(g);
}
function endGesture167(cancelled){
 var g=gesture167;
 if(!g)return;
 /* browser scroll takeover / native long-press cancel: a
    genuine still hold opens; a moving slow swipe does not */
 if(cancelled&&!g.fired&&!g.pinch&&g.s!=null&&
    Date.now()-g.t0>=180&&g.drift<=22&&still167(g))
  fire167(g);
 clearTimers167(g);
 g.endedAt=Date.now();
 g.wasPinch=g.pinch;
 lastGesture167=g;
 gesture167=null;
 if(g.pinch)suppressUntil167=Date.now()+350;
}
function pinchGesture167(){
 var g=gesture167;
 if(g){
  g.pinch=true;g.maxTouches=2;
  clearTimers167(g);
 }
 suppressUntil167=Date.now()+350;
}
/* Movement is tracked from pointer events for EVERY pointer
   type: Chrome/WebView withhold touchmove until the touch
   slop (~16px) is passed, so a slow short swipe looks like
   a perfectly still hold to touch handlers and every timer
   fires before the first touchmove arrives. Pointermove is
   delivered from the first pixel. Touch events still count
   fingers for pinch; distinct pointerIds do too. */
var activePointers167={};
window.addEventListener('touchstart',function(e){
 if(e.touches.length>=2){pinchGesture167();return}
 if(e.touches.length===1&&!gesture167)
  startGesture167(e.target,e.touches[0].clientX,
   e.touches[0].clientY,'touch');
},{passive:true,capture:true});
window.addEventListener('touchmove',function(e){
 if(e.touches.length>=2){pinchGesture167();return}
 if(e.touches.length===1)
  moveGesture167(e.touches[0].clientX,
   e.touches[0].clientY);
},{passive:true,capture:true});
window.addEventListener('touchend',function(e){
 if(e.touches&&e.touches.length>=1){
  /* one finger of a pinch lifted: stay suppressed */
  if(gesture167&&gesture167.pinch)
   suppressUntil167=Date.now()+350;
  return;
 }
 endGesture167(false);
},{passive:true,capture:true});
window.addEventListener('touchcancel',function(){
 endGesture167(true);
},{passive:true,capture:true});
window.addEventListener('pointerdown',function(e){
 if(e.pointerType==='mouse'&&e.button!==0)return;
 var already=Object.keys(activePointers167).length;
 activePointers167[e.pointerId]=1;
 if(already>=1){pinchGesture167();return}
 if(!gesture167)
  startGesture167(e.target,e.clientX,e.clientY,'pointer');
 if(gesture167)gesture167.pointerId=e.pointerId;
},{passive:true,capture:true});
window.addEventListener('pointermove',function(e){
 if(gesture167&&
    (gesture167.pointerId==null||
     gesture167.pointerId===e.pointerId))
  moveGesture167(e.clientX,e.clientY);
},{passive:true,capture:true});
function pointerEnd167(e,cancelled){
 delete activePointers167[e.pointerId];
 if(gesture167&&gesture167.pinch){
  suppressUntil167=Date.now()+350;
  if(!Object.keys(activePointers167).length)
   endGesture167(false);
  return;
 }
 if(gesture167&&
    (gesture167.pointerId==null||
     gesture167.pointerId===e.pointerId))
  endGesture167(cancelled);
}
window.addEventListener('pointerup',function(e){
 pointerEnd167(e,false);
},{passive:true,capture:true});
window.addEventListener('pointercancel',function(e){
 pointerEnd167(e,true);
},{passive:true,capture:true});
/* Android native long-press */
window.addEventListener('contextmenu',function(e){
 if(!readerVisible())return;
 if(gesture167&&gesture167.pinch||
    Date.now()<suppressUntil167){
  e.preventDefault();e.stopPropagation();
  return;
 }
 var info=ayahAt167(e.target,e.clientX,e.clientY);
 if(!info)return;
 e.preventDefault();e.stopPropagation();
 if(gesture167&&(gesture167.drift>DRIFT167||
    !still167(gesture167)))return;
 var g=gesture167||{s:info.s,i:info.i,el:info.el,
  fired:false,pinch:false,drift:0,t0:Date.now()-HOLD167,
  path:[],timer:null,hlTimer:null};
 g.s=info.s;g.i=info.i;g.el=info.el||g.el;
 fire167(g);
},true);

/* gate: older long-press timers and synthesised clicks may
   open tafsir only for a genuine still hold (or with no
   reader gesture at all: search, modal buttons, tests) */
if(typeof window.ayahTap==='function'&&
   !window.ayahTap.__v167){
 var prevTap167=window.ayahTap;
 var tap167=function(n,i){
  if(firing167)return prevTap167.apply(this,arguments);
  var modal=el('modal');
  if(modal&&!modal.classList.contains('hidden'))
   return prevTap167.apply(this,arguments);
  var now=Date.now();
  if(Date.now()<suppressUntil167)return;
  var g=gesture167;
  if(g){
   if(g.pinch)return;
   var held=now-g.t0;
   if(held>=330&&g.drift<=DRIFT167+2&&still167(g))
    return prevTap167.apply(this,arguments);
   return; /* tap, drag, flip or moving slow swipe */
  }
  var last=lastGesture167;
  if(last&&now-(last.endedAt||0)<700&&
     (last.wasPinch||last.drift>DRIFT167||
      now-last.t0<330||!still167(last)))
   return; /* click tail of pinch/flip/tap/slow swipe */
  return prevTap167.apply(this,arguments);
 };
 tap167.__v167=true;
 window.ayahTap=tap167;
}

window.__v167={version:167,
 repairAll:repairAll167,
 ayahAt:ayahAt167,
 gestureState:function(){
  var g=gesture167;
  return g?{s:g.s,i:g.i,drift:Math.round(g.drift),
   held:Date.now()-g.t0,pinch:g.pinch,fired:g.fired,
   still:still167(g)}:null;
 },
 /* diagnostic counts over every ayah, both modes */
 signCounts:function(){
  var out={plain:{},tajweed:{}};
  if(typeof QURAN==='undefined')return out;
  var wasTj=(typeof S!=='undefined'&&S.tj);
  QURAN.forEach(function(s){
   s.ayahs.forEach(function(a,i){
    if(typeof S!=='undefined')S.tj=false;
    var p=window.ayahShown(s,i).replace(/<[^>]*>/g,'');
    if(typeof S!=='undefined')S.tj=true;
    var t=window.ayahShown(s,i).replace(/<[^>]*>/g,'');
    [[out.plain,p],[out.tajweed,t]].forEach(function(pair){
     var o=pair[0],txt=pair[1];
     (txt.match(/[\u06D6-\u06DC\u0653]/g)||[])
      .forEach(function(ch){
       var k='U+'+ch.charCodeAt(0).toString(16)
        .toUpperCase();
       o[k]=(o[k]||0)+1;
      });
    });
   });
  });
  if(typeof S!=='undefined')S.tj=wasTj;
  return out;
 }};
})();
/* AlBayan v167 tasmee3 fixes (2026-12-24), tasmee axis only.
   Aggressive-test defects on v166 and their root causes:
   1) As-Saffat 130 dead session: the engine segments
      «إِلْ يَاسِينَ» as ONE word (3 words) while the mushaf
      text here has 4 tokens. patch157's structure check
      rejected EVERY progress snapshot (initial included), so
      the session never judged a word and sat on
      «بنجهز الميكروفون…»/a dead listening screen forever.
      Fix: reshape each ayah's engine words onto the expected
      mushaf tokens (1 engine word -> k tokens, k engine
      words -> 1 token) by spoken-text alignment BEFORE the
      downstream chain, so counts always match and every
      token incl. the last is shown and judged. Plus a
      preparing watchdog: no listening + no snapshot in 10s
      becomes an honest retry state, never a forever freeze.
   2) «العالمون» for «ٱلْعَٰلَمِينَ» passed green: the ين/ون
      rule (patch140) compared stems literally, but the
      dagger alif is stripped from the mushaf word
      (العلمين) while the heard word keeps its alif
      (العالمون), so stems never matched. Fix: post-chain
      ين/ون check with alif-insensitive stems, both ways.
   3) Auto-detect never found Al-Fatiha/Al-Baqara from their
      start and could open the wrong session for Ayat
      al-Kursi: matching was confined to ONE ayah (Fatiha 2
      caps at 4 words and ties with 6:45/37:182/...; the
      trigger needed 5), candidate generation looked only at
      the first 3 spoken words (الم heard as «الف لام ميم»
      pushed ذلك الكتاب out of reach), and score>=5 waived
      uniqueness (الله لا إله إلا هو = 5 words, tied across
      many ayahs, fired immediately on the first candidate).
      Fix: continuous cross-ayah stream matching, muqattaat
      letter-name collapsing, fire only on a UNIQUE best.
   4) End races / mic press zeroing the verdict and losing
      the report: toggleGoldenMic/startGoldenSession after
      done or during ending restarted the engine and zeroed
      verdicts/goldenData. Fix: mic/start are refused while
      done/ending (report stays), end waits for pending
      pause-drains, pending progress flushes before
      end/pause/ended/error.
      Large ranges (whole Al-Baqara) froze ~0.6-0.9s per
      event spaced and 5-7s glued (headless): patch164
      re-segmented the whole heard history x3 strings,
      patch140 re-ran skeleton regexes over 19 offsets x
      6116 words, accept157 rebuilt expected words, and the
      heard strip rebuilt thousands of spans per event.
      Fix: memoize the pure normalizers + tasmeeWords,
      per-token segmentation cache (history tokens are
      cache hits), incremental heard-strip DOM for large
      ranges (append new words, recolour only the tail),
      and burst coalescing (latest snapshot wins) for large
      ranges. Headless whole-Baqara event call: spaced
      599-754ms -> 22-38ms warm, glued 5.1-7.2s -> 20-23ms
      warm (deferred draw flush ~120-160ms total).
      Mohamed's rules are untouched: what he says
      is written verbatim in «سمعناك تقول», no word is
      marked before he says it, every word incl. the last
      is judged. */
(function(){
'use strict';
function ts167(){
 try{return (typeof TS!=='undefined'&&TS)?TS:null}
 catch(e){return null}
}
function status167(text){
 var e=document.getElementById('gStatus');
 if(e)e.textContent=text;
}

/* ---------- memoize pure helpers (large-range cost) ---------- */
function memo167(fn,maxKeyLen,cap){
 var cache={},n=0;
 return function(x){
  if(typeof x!=='string'||x.length>maxKeyLen)return fn(x);
  if(Object.prototype.hasOwnProperty.call(cache,x))
   return cache[x];
  var r=fn(x);
  if(n>=cap){cache={};n=0}
  cache[x]=r;n++;
  return r;
 };
}
if(typeof window.normAr==='function')
 window.normAr=memo167(window.normAr,160,20000);
if(typeof window.normTasmee==='function')
 window.normTasmee=memo167(window.normTasmee,80,20000);
if(typeof window.tasmeeSkeleton==='function')
 window.tasmeeSkeleton=memo167(window.tasmeeSkeleton,80,20000);
if(typeof window.tasmeeWords==='function'){
 var prevTasmeeWords167=window.tasmeeWords;
 var wordsCache167={};
 window.tasmeeWords=function(ai){
  var ts=ts167();
  if(!ts)return prevTasmeeWords167(ai);
  var key=ts.s+'|'+ai;
  if(wordsCache167[key])return wordsCache167[key];
  var r=prevTasmeeWords167(ai);
  wordsCache167[key]=r;
  return r;
 };
}
function totalWords167(ts){
 if(!ts)return 0;
 if(ts._total167&&ts._totalKey167===ts.s+'|'+ts.from+'|'+ts.to)
  return ts._total167;
 var n=0;
 try{
  for(var ai=ts.from;ai<=ts.to;ai++)n+=tasmeeWords(ai).length;
 }catch(e){}
 ts._total167=n;ts._totalKey167=ts.s+'|'+ts.from+'|'+ts.to;
 return n;
}
function large167(ts){return totalWords167(ts)>600}

/* ---------- 1) reshape engine words onto mushaf tokens ---------- */
function norm167(w){
 var s=String(w||'');
 if(typeof spokenArabic==='function'){
  var sp=spokenArabic(s);if(sp)s=sp;
 }
 if(typeof normAr==='function')return normAr(s).replace(/\s+/g,'');
 return s.replace(/[ً-ٰٟۖ-ۭـ]/g,'').replace(/\s+/g,'');
}
function sim167(a,b){
 if(!a||!b)return 0;
 if(a===b)return 1;
 if(a.replace(/ا/g,'')===b.replace(/ا/g,''))return 0.95;
 if(Math.abs(a.length-b.length)>2)return 0.1;
 if(typeof editDist==='function'){
  var d=editDist(a,b);
  return Math.max(0,1-d/Math.max(a.length,b.length));
 }
 return 0;
}
function splitSpoken167(spoken,expected){
 /* split one heard blob across k mushaf tokens, cut points
    proportional to expected normalized lengths; the slices
    are the heard text itself, only boundaries are added */
 var parts=[],i;
 if(!spoken||expected.length<2){
  for(i=0;i<expected.length;i++)
   parts.push(i===0?(spoken||''):'');
  return parts;
 }
 var map=[],norm='';
 for(i=0;i<spoken.length;i++){
  var c=spoken[i];
  var nc=(typeof normAr==='function')?normAr(c):c;
  if(nc){norm+=nc;map.push(i)}
 }
 var expLens=expected.map(function(w){
  return Math.max(1,norm167(w).length)});
 var expTotal=expLens.reduce(function(a,b){return a+b},0);
 var cuts=[0],acc=0;
 for(i=0;i<expected.length-1;i++){
  acc+=expLens[i];
  var cut=Math.round(norm.length*acc/expTotal);
  cut=Math.max(cuts[cuts.length-1],
   Math.min(norm.length-(expected.length-1-i),cut));
  cuts.push(cut);
 }
 cuts.push(norm.length);
 for(i=0;i<expected.length;i++){
  var a=cuts[i],b=cuts[i+1];
  if(a>=norm.length){parts.push('');continue}
  var start=map[a];
  var end=(b<norm.length)?map[b]:spoken.length;
  parts.push(spoken.slice(start,end).trim());
 }
 return parts;
}
var JUDGED167={CORRECT:1,HARAKAT:1,WRONG:1,UNCERTAIN:1};
function reshapeAyah167(ay,expected){
 var eng=ay.words;
 if(!Array.isArray(eng)||!expected||!expected.length)return ay;
 if(eng.length===expected.length){
  /* counts agree: only repair dagger-alif spelling of t so
     the structure check passes; a genuinely foreign t is
     left alone for patch157 to reject */
  var same=true;
  for(var i=0;i<eng.length;i++){
   var t=eng[i]&&eng[i].t;
   if(t&&norm167(t)!==norm167(expected[i])){same=false;break}
  }
  if(same){
   eng.forEach(function(w,i){w.t=expected[i]});
  }
  return ay;
 }
 var m=eng.length,n=expected.length;
 if(!m||m>n*3||n>m*3)return ay; /* hopeless: downstream rejects */
 var expNorm=expected.map(norm167);
 var engNorm=eng.map(function(w){
  return norm167(w.spoken||w.t||'')});
 /* DP alignment: (1,1) (1,k) (k,1), k<=3 */
 var NEG=-1e9,dp=[],back=[];
 for(var a=0;a<=m;a++){dp.push([]);back.push([]);
  for(var b=0;b<=n;b++){dp[a].push(NEG);back[a].push(null)}}
 dp[0][0]=0;
 var trans=[[1,1],[1,2],[1,3],[2,1],[3,1]];
 for(a=0;a<=m;a++)for(b=0;b<=n;b++){
  if(dp[a][b]===NEG)continue;
  for(var ti=0;ti<trans.length;ti++){
   var de=trans[ti][0],dx=trans[ti][1];
   if(a+de>m||b+dx>n)continue;
   var ec=engNorm.slice(a,a+de).join('');
   var xc=expNorm.slice(b,b+dx).join('');
   var score=dp[a][b]+sim167(ec,xc)*2-
    ((de===1&&dx===1)?0:0.3);
   if(score>dp[a+de][b+dx]){
    dp[a+de][b+dx]=score;back[a+de][b+dx]=[a,b];
   }
  }
 }
 if(dp[m][n]===NEG)return ay;
 var groups=[],ca=m,cb=n;
 while(ca>0||cb>0){
  var p=back[ca][cb];
  if(!p)return ay;
  groups.push([p[0],ca,p[1],cb]);ca=p[0];cb=p[1];
 }
 groups.reverse();
 var out=[];
 groups.forEach(function(g){
  var e0=g[0],e1=g[1],x0=g[2],x1=g[3];
  var de=e1-e0,dx=x1-x0;
  if(de===1&&dx===1){
   var w={};for(var k in eng[e0])w[k]=eng[e0][k];
   w.t=expected[x0];out.push(w);return;
  }
  if(de===1){ /* one engine word covers dx mushaf tokens */
   var ew=eng[e0];
   var spokenParts=splitSpoken167(
    String(ew.spoken||'').trim(),expected.slice(x0,x1));
   for(var j=0;j<dx;j++){
    var sw={};for(var k2 in ew)sw[k2]=ew[k2];
    sw.t=expected[x0+j];
    sw.spoken=spokenParts[j]||'';
    if(ew.s==='CURRENT')
     sw.s=(j===0)?'CURRENT':'PENDING';
    else sw.s=ew.s;
    sw._merged167=1;sw._engS167=ew.s;
    out.push(sw);
   }
   return;
  }
  /* de engine words cover one mushaf token */
  var parts=eng.slice(e0,e1);
  var prio={WRONG:5,HARAKAT:4,UNCERTAIN:3,CORRECT:2,
   CURRENT:1,PENDING:0};
  var worst=parts[0];
  parts.forEach(function(pw){
   if((prio[pw.s]||0)>(prio[worst.s]||0))worst=pw});
  var anyUnjudged=parts.some(function(pw){
   return !JUDGED167[pw.s]});
  var s=worst.s;
  if(anyUnjudged&&s!=='WRONG'&&s!=='HARAKAT')
   s='CURRENT'; /* not fully said yet: never mark correct */
  var cw={};for(var k3 in worst)cw[k3]=worst[k3];
  cw.t=expected[x0];cw.s=s;
  cw.spoken=parts.map(function(pw){
   return String(pw.spoken||'').trim()})
   .filter(Boolean).join(' ');
  cw.excluded=parts.some(function(pw){return !!pw.excluded});
  cw._combined167=1;cw._engS167=s;
  out.push(cw);
 });
 if(out.length!==n)return ay;
 var copy={};for(var k4 in ay)copy[k4]=ay[k4];
 copy.words=out;
 return copy;
}
function reshape167(data){
 var ts=ts167();
 if(!ts||!data||!Array.isArray(data.ayahs))return data;
 if(data.surah!=null&&+data.surah!==+ts.s)return data;
 var base=(data.from!=null)?+data.from:ts.from;
 data.ayahs=data.ayahs.map(function(ay,i){
  var ai=(ay&&ay.n!=null)?+ay.n:base+i;
  var expected=null;
  try{expected=tasmeeWords(ai)}catch(e){}
  return expected?reshapeAyah167(ay,expected):ay;
 });
 return data;
}

/* ---------- 2) ين/ون with dagger alif (post-chain) ---------- */
function endSwap167(spoken,t){
 var na=norm167(spoken),nb=norm167(t);
 if(!na||!nb||na===nb)return false;
 var swap=(/ين$/.test(na)&&/ون$/.test(nb))||
          (/ون$/.test(na)&&/ين$/.test(nb));
 if(!swap)return false;
 var sa=na.slice(0,-2).replace(/ا/g,'');
 var sb=nb.slice(0,-2).replace(/ا/g,'');
 return sa.length>=2&&sa===sb;
}
if(typeof window.adjustGoldenWord==='function'){
 var prevAdjust167=window.adjustGoldenWord;
 window.adjustGoldenWord=function(w){
  var r=prevAdjust167(w);
  try{
   if(w&&w.spoken&&w.t&&!/\s/.test(String(w.spoken).trim())){
    if(endSwap167(w.spoken,w.t)&&!w.excluded&&
       (w.s==='CORRECT'||w.s==='HARAKAT'||w.s==='UNCERTAIN'))
     w.s='WRONG';
    else if((w._merged167||w._combined167)&&
       w.s==='WRONG'&&w._engS167&&w._engS167!=='WRONG')
     /* a merged/split unit is judged by the engine as one
        word; orthographic layers must not false-red its
        parts (إلياسين split across إِلْ + يَاسِينَ) */
     w.s=w._engS167;
   }
  }catch(e){}
  return r;
 };
}

/* ---------- heard segmentation cache (history = hits) ---------- */
var segCache167={},segCacheKey167='',segExp167=null;
function segExpected167(ts){
 var key=ts?(ts.s+'|'+ts.from+'|'+ts.to):'';
 if(segExp167&&segExp167.key===key)return segExp167;
 var set={},alifSet={},maxLen=0;
 try{
  for(var ai=ts.from;ai<=ts.to;ai++)
   tasmeeWords(ai).forEach(function(w){
    var n=norm167(w);
    if(n.length>=2&&!set[n]){
     set[n]=1;
     alifSet[n.replace(/ا/g,'')]=1;
     if(n.length>maxLen)maxLen=n.length;
    }
   });
 }catch(e){}
 segExp167={key:key,set:set,alifSet:alifSet,maxLen:maxLen};
 return segExp167;
}
function segmentToken167(tok,exp){
 /* exact-cover DP with hash lookups (patch164's candidate
    lists are hundreds long on a whole-Baqara vocabulary,
    ~15ms per glued ayah token; this is O(n x maxWordLen)).
    Same contract as patch164 v165: split only on an exact
    (or dagger-alif) cover, slices are the heard text
    itself, never fuzzy-mangle what he said. */
 var norm='',map=[],i;
 for(i=0;i<tok.length;i++){
  var nc=(typeof normAr==='function')?normAr(tok[i]):tok[i];
  if(nc){norm+=nc;map.push(i)}
 }
 var n=norm.length;
 if(n<6||exp.set[n])return tok;
 var dp=new Array(n+1);
 dp[0]={cov:0,pieces:0,prev:-1};
 for(var pos=0;pos<n;pos++){
  if(!dp[pos])continue;
  var maxL=Math.min(exp.maxLen+2,n-pos);
  for(var len=2;len<=maxL;len++){
   var sub=norm.slice(pos,pos+len);
   var exact=!!exp.set[sub];
   if(!exact&&!exp.alifSet[sub.replace(/ا/g,'')])continue;
   var cand={cov:dp[pos].cov+len+(exact?0.5:0),
    pieces:dp[pos].pieces+1,prev:pos};
   var cur=dp[pos+len];
   if(!cur||cand.cov>cur.cov||
      (cand.cov===cur.cov&&cand.pieces<cur.pieces))
    dp[pos+len]=cand;
  }
  var skip={cov:dp[pos].cov,pieces:dp[pos].pieces,prev:pos,
   skip:true};
  if(!dp[pos+1]||skip.cov>dp[pos+1].cov)dp[pos+1]=skip;
 }
 if(!dp[n]||dp[n].cov<n-1||dp[n].pieces<2)return tok;
 var cuts=[],at=n;
 while(at>0){
  var prev=dp[at].prev;if(prev<0)break;
  if(!dp[at].skip||at-prev>1)cuts.push([prev,at]);
  at=prev;
 }
 cuts.reverse();
 if(cuts.length<2)return tok;
 return cuts.map(function(cut){
  var start=map[cut[0]];
  var end=(cut[1]<n)?map[cut[1]]:tok.length;
  return tok.slice(start,end);
 }).join(' ');
}
var segLast167={key:'',text:'',result:''};
function segmentCached167(text){
 if(!text||typeof text!=='string')return text;
 var ts=ts167();
 if(!ts)return text;
 var key=ts.s+'|'+ts.from+'|'+ts.to;
 if(key!==segCacheKey167){
  segCache167={};segCacheKey167=key;
  segLast167={key:'',text:'',result:''};
 }
 /* finals history is append-only: segment only the suffix */
 if(segLast167.key===key&&segLast167.text&&
    text.length>segLast167.text.length&&
    text.indexOf(segLast167.text)===0&&
    /\s/.test(text[segLast167.text.length])){
  var suffix=segmentCached167(
   text.slice(segLast167.text.length).trim());
  var joined=segLast167.result+(suffix?' '+suffix:'');
  segLast167={key:key,text:text,result:joined};
  return joined;
 }
 if(segLast167.key===key&&segLast167.text===text)
  return segLast167.result;
 var exp=segExpected167(ts);
 var result=text.split(/\s+/).filter(Boolean).map(function(tok){
  if(tok.length<6)return tok;
  if(Object.prototype.hasOwnProperty.call(segCache167,tok))
   return segCache167[tok];
  var r=segmentToken167(tok,exp);
  if(Object.keys(segCache167).length>8000)segCache167={};
  segCache167[tok]=r;
  return r;
 }).join(' ');
 if(text.length>200)
  segLast167={key:key,text:text,result:result};
 return result;
}

/* ---------- progress pipeline: reshape, segment, coalesce ---------- */
var pending167=null,pendingTimer167=null,lastProcess167=0;
var prevProgress167=null,inProgress167=false;
var drawTimer167=null,lastDraw167=0;
function process167(data){
 try{
  reshape167(data);
  var ts=ts167();
  if(ts&&large167(ts)&&typeof data.heardReadable==='string'&&
     data.heardReadable.length>200){
   /* large range: heardReadable is only patch140's
      alignment input + a watchdog signal; the verbatim
      strip lives in heardFinals/Live. Feeding the whole
      history made patch140 align 19 offsets x 6116 words
      and patch164 re-segment it on every event. Keep a
      short tail: alignment spoken-borrowing (exact-count
      only, v165) does not apply at this size anyway, and
      the engine's per-word spoken stays the judge input. */
   var tail=data.heardReadable.slice(-160);
   var sp=tail.indexOf(' ');
   data.heardReadable=(sp>=0?tail.slice(sp+1):tail).trim();
  }
  ['heardReadable','heardFinalsReadable','heardLiveReadable']
   .forEach(function(k){
    if(typeof data[k]==='string'&&data[k])
     data[k]=segmentCached167(data[k]);
   });
 }catch(e){}
 inProgress167=true;
 try{var r=prevProgress167.call(window,data)}
 finally{inProgress167=false}
 lastProcess167=Date.now();
 return r;
}
function flush167(){
 if(pendingTimer167){clearTimeout(pendingTimer167);
  pendingTimer167=null}
 var did=false;
 if(pending167){
  var d=pending167;pending167=null;
  process167(d);did=true;
 }
 if(drawTimer167){
  clearTimeout(drawTimer167);drawTimer167=null;
  if(typeof drawGolden==='function')drawGolden();
  did=true;
 }
 return did;
}
if(typeof window.onGoldenProgress==='function'){
 prevProgress167=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  var ts=ts167();
  if(!data||!ts)return prevProgress167.apply(this,arguments);
  /* a progress event from the current token proves the
     engine is listening even if onGoldenListening was
     dropped (native fires it before acceptingGen is set
     when start() calls back synchronously): never sit on
     «بنجهز الميكروفون…» while words are being judged */
  if(ts.goldenOn&&data.session!=null&&ts.nativeToken160&&
     +data.session===+ts.nativeToken160)
   ts.listening=true;
  if(data.complete){
   pending167=null;
   if(pendingTimer167){clearTimeout(pendingTimer167);
    pendingTimer167=null}
   return process167(data);
  }
  /* burst coalescing, large ranges only: the first event of
     a burst is processed at once; snapshots arriving while
     the previous one is still fresh supersede each other,
     latest wins, so the UI never queues seconds of stale
     snapshots. complete/ended/end/pause flush first. */
  if(large167(ts)&&lastProcess167&&
     Date.now()-lastProcess167<50){
   pending167=data;
   if(!pendingTimer167)
    pendingTimer167=setTimeout(function(){
     pendingTimer167=null;flush167();
    },55);
   return;
  }
  return process167(data);
 };
}

/* ---------- incremental heard strip for large ranges ---------- */
var stripCache167=null;
if(typeof window.heardWordsHTML==='function'){
 var prevHeardHTML167=window.heardWordsHTML;
 window.heardWordsHTML=function(final){
  var ts=ts167();
  if(!final&&ts&&large167(ts)){
   /* return exactly what drawGolden already put in the
      strip (minus its label) so its innerHTML comparison
      is a no-op and the incrementally built strip is
      never wiped; syncStrip167 appends the new words */
   var gh=document.getElementById('gHeard');
   var c=stripCache167;
   if(gh&&c&&c.label&&c.label.parentNode===gh)
    return gh.innerHTML.substring(c.label.outerHTML.length);
   return '<span class="hw held">…</span>';
  }
  return prevHeardHTML167.apply(this,arguments);
 };
}
function stripClass167(ts,idx){
 var v=ts.verdicts&&ts.verdicts[idx];
 var judged=ts.done||idx<=(ts.frontier==null?-1:ts.frontier);
 if(!v||!judged)return 'held';
 return v.s==='WRONG'?'wrong':v.s==='HARAKAT'?'harakat':
  v.s==='UNCERTAIN'?'uncertain':'correct';
}
function syncStrip167(){
 var ts=ts167();
 if(!ts||!large167(ts))return;
 var gh=document.getElementById('gHeard');
 if(!gh)return;
 var heard=ts.goldenHeard||{};
 var readable=((heard.finals||'')+' '+(heard.live||'')).trim();
 var words=readable?readable.split(/\s+/):[];
 var key=ts.s+'|'+ts.from+'|'+ts.to+'|'+
  (ts.nativeToken160||0);
 var c=stripCache167;
 var rebuild=!c||c.key!==key||!c.label||
  c.label.parentNode!==gh||words.length<c.words.length;
 if(!rebuild){
  for(var i=0;i<c.words.length;i++)
   if(c.words[i]!==words[i]){rebuild=true;break}
 }
 if(rebuild){
  gh.innerHTML='';
  var label=document.createElement('span');
  label.className='ghlabel';
  label.textContent='🎧 سمعناك تقول: ';
  gh.appendChild(label);
  c={key:key,label:label,words:[],spans:[]};
  stripCache167=c;
  if(!words.length){
   var held=document.createElement('span');
   held.className='hw held';held.textContent='…';
   gh.appendChild(held);c.held=held;
  }
 }
 if(words.length&&c.held){c.held.remove();c.held=null}
 var from=c.words.length;
 for(var j=from;j<words.length;j++){
  var sp=document.createElement('span');
  sp.className='hw '+stripClass167(ts,j);
  sp.textContent=words[j];
  gh.appendChild(sp);
  gh.appendChild(document.createTextNode(' '));
  c.spans.push(sp);
 }
 c.words=words;
 /* recolour only the provisional tail near the frontier */
 var start=Math.max(0,Math.min(from,
  (ts.frontier||0)-40));
 for(var k=start;k<c.spans.length;k++){
  var cls='hw '+stripClass167(ts,k);
  if(c.spans[k].className!==cls)c.spans[k].className=cls;
 }
 gh.scrollTop=1e9; /* clamp to bottom, no forced layout read */
}
if(typeof window.drawGolden==='function'){
 var prevDrawGolden167=window.drawGolden;
 window.drawGolden=function(){
  var ts=ts167();
  if(ts&&large167(ts)&&!ts.done&&inProgress167&&
     lastDraw167&&Date.now()-lastDraw167<200){
   /* large-range draw throttle during progress bursts:
      state/verdicts update every event, the DOM repaint
      (strip + counts + layout) at most every 200ms;
      done/end/pause draws are immediate */
   if(!drawTimer167)
    drawTimer167=setTimeout(function(){
     drawTimer167=null;
     if(typeof drawGolden==='function')drawGolden();
    },205);
   return;
  }
  lastDraw167=Date.now();
  if(ts&&large167(ts)&&!ts.done&&document.createRange){
   /* drawGolden's vertical-centering measurement reads a
      Range rect on every draw, forcing a full layout of
      the page incl. the thousands-of-spans heard strip
      (~100ms/event on whole Al-Baqara). For large ranges
      skip that measurement (padding stays as first drawn);
      verdicts, strip and counts still update every event. */
   var realCreateRange=document.createRange;
   document.createRange=function(){
    return {selectNodeContents:function(){},
     getBoundingClientRect:function(){
      var gt=document.querySelector('#tasmeeBox .gtext');
      return {height:gt?gt.clientHeight:0};
     }};
   };
   try{
    var r=prevDrawGolden167.apply(this,arguments);
   }finally{document.createRange=realCreateRange}
   try{syncStrip167()}catch(e){}
   return r;
  }
  var r2=prevDrawGolden167.apply(this,arguments);
  try{syncStrip167()}catch(e){}
  return r2;
 };
}

/* ---------- 4) mic/end guards, drain wait, watchdog ---------- */
function armWatchdog167(ts){
 if(!ts||!ts.goldenOn||ts.done)return;
 var token=ts.nativeToken160||0;
 setTimeout(function(){
  if(ts167()!==ts)return;
  if(ts.goldenOn&&!ts.listening&&!ts.goldenData&&
     !ts.done&&!ts.ending&&
     (ts.nativeToken160||0)===token){
   /* engine never started (dead session): honest retry
      state instead of «بنجهز الميكروفون…» forever. Nothing
      was judged yet, so a mic press safely restarts. */
   ts.goldenOn=false;
   if(typeof drawGolden==='function')drawGolden();
   status167('المحرك لم يبدأ بعد — اضغط الميكروفون لإعادة المحاولة');
  }
 },10000);
}
if(typeof window.startGoldenSession==='function'){
 var prevStartGolden167=window.startGoldenSession;
 window.startGoldenSession=function(){
  var ts=ts167();
  if(ts&&(ts.done||ts.ending||ts._endWait167)){
   status167(ts.done?
    'انتهت الجلسة — التقرير أمامك، أو اضغط إعادة المحاولة':
    'بنحكم على آخر كلماتك بما فيها آخر آية…');
   return;
  }
  var r=prevStartGolden167.apply(this,arguments);
  armWatchdog167(ts167());
  return r;
 };
}
if(typeof window.toggleGoldenMic==='function'){
 var prevToggle167=window.toggleGoldenMic;
 window.toggleGoldenMic=function(){
  var ts=ts167();
  if(ts&&(ts.done||ts.ending||ts._endWait167)){
   /* a mic press must never zero the verdict/report */
   status167(ts.done?
    'انتهت الجلسة — التقرير أمامك، أو اضغط إعادة المحاولة':
    'بنحكم على آخر كلماتك بما فيها آخر آية…');
   return;
  }
  flush167(); /* pause snapshot includes the latest words */
  var r=prevToggle167.apply(this,arguments);
  armWatchdog167(ts167());
  return r;
 };
}
if(typeof window.endGoldenSession==='function'){
 var prevEnd167=window.endGoldenSession;
 window.endGoldenSession=function(){
  var ts=ts167();
  flush167();
  if(ts&&!ts.done&&!ts.ending&&ts._drains162&&
     Object.keys(ts._drains162).length){
   /* a stopped engine's drain final is still in flight:
      judge it before the report, bounded wait */
   if(ts._endWait167)return;
   ts._endWait167=true;
   status167('بنحكم على آخر كلماتك بما فيها آخر آية…');
   var waited=0;
   var poll=setInterval(function(){
    waited+=200;
    if(ts167()!==ts||!ts._endWait167){
     clearInterval(poll);return;
    }
    if(!ts._drains162||
       !Object.keys(ts._drains162).length||waited>=3000){
     clearInterval(poll);
     ts._endWait167=false;
     if(ts167()===ts&&!ts.done&&!ts.ending)
      prevEnd167.call(window);
    }
   },200);
   return;
  }
  return prevEnd167.apply(this,arguments);
 };
}
['onEngineEnded','onGoldenError'].forEach(function(fn){
 if(typeof window[fn]!=='function')return;
 var prev=window[fn];
 window[fn]=function(){
  flush167(); /* latest snapshot judged before ended/error */
  return prev.apply(this,arguments);
 };
});
if(typeof window.onGoldenListening==='function'){
 var prevListening167=window.onGoldenListening;
 window.onGoldenListening=function(){
  var r=prevListening167.apply(this,arguments);
  var ts=ts167();
  var e=document.getElementById('gStatus');
  if(ts&&ts.listening&&e&&
     e.textContent.indexOf('بنجهز')>=0)
   e.textContent='نسمعك… اقرأ من حفظك';
  return r;
 };
}
if(typeof window.startTasmee==='function'){
 var prevStartTasmee167=window.startTasmee;
 window.startTasmee=function(){
  pending167=null;stripCache167=null;lastProcess167=0;lastDraw167=0;
  if(pendingTimer167){clearTimeout(pendingTimer167);
   pendingTimer167=null}
  return prevStartTasmee167.apply(this,arguments);
 };
}
if(typeof window.tasmeeBackHome==='function'){
 var prevBackHome167=window.tasmeeBackHome;
 window.tasmeeBackHome=function(){
  pending167=null;stripCache167=null;
  if(pendingTimer167){clearTimeout(pendingTimer167);
   pendingTimer167=null}
  var ts=ts167();
  if(ts)ts._endWait167=false;
  return prevBackHome167.apply(this,arguments);
 };
}

/* ---------- 3) auto-detect: cross-ayah, unique best ---------- */
var autoStream167=null,autoIndex167=null,autoGen167=0;
function buildAuto167(){
 if(autoStream167)return;
 autoStream167=[];autoIndex167={};
 try{
  QURAN.forEach(function(surah){
   surah.ayahs.forEach(function(a,i){
    var ws=(typeof wordsOf==='function'&&
      typeof ayahPlain==='function')
     ?wordsOf(ayahPlain(surah,i)):[];
    if(i===0&&surah.n!==1&&surah.n!==9&&
       ws.slice(0,4).join(' ')==='بسم الله الرحمن الرحيم')
     ws=ws.slice(4); /* basmala is the header, not ayah 1 */
    ws.forEach(function(w,wi){
     var pos=autoStream167.length;
     autoStream167.push({s:surah.n,a:i+1,wi:wi,w:w});
     (autoIndex167[w]=autoIndex167[w]||[]).push(pos);
    });
   });
  });
 }catch(e){}
}
var MUQATTAAT167=[
 [['الف','لام','ميم','صاد'],'المص'],
 [['الف','لام','ميم','را'],'المر'],
 [['الف','لام','ميم'],'الم'],
 [['الف','لام','را'],'الر'],
 [['كاف','ها','يا','عين','صاد'],'كهيعص'],
 [['حا','ميم','عين','سين','قاف'],'حم عسق'],
 [['طا','سين','ميم'],'طسم'],
 [['طا','سين'],'طس'],
 [['طا','ها'],'طه'],
 [['يا','سين'],'يس'],
 [['حا','ميم'],'حم'],
 [['قاف'],'ق'],[['نون'],'ن'],[['صاد'],'ص']
];
function collapseMuqattaat167(sw){
 for(var i=0;i<MUQATTAAT167.length;i++){
  var seq=MUQATTAAT167[i][0];
  if(sw.length>=seq.length&&
     seq.every(function(w,j){return sw[j]===w}))
   return MUQATTAAT167[i][1].split(' ')
    .concat(sw.slice(seq.length));
 }
 return sw;
}
function detect167(spoken){
 var sw=(typeof wordsOf==='function'&&
   typeof bestAlt==='function')
  ?wordsOf(bestAlt(spoken)):[];
 var basmala=false;
 if(sw.join(' ').indexOf('اعوذ بالله من الشيطان الرجيم')===0)
  sw=sw.slice(5);
 if(sw.join(' ').indexOf('بسم الله الرحمن الرحيم')===0){
  if(sw.length===4)return null; /* basmala alone: keep listening */
  sw=sw.slice(4);basmala=true;
 }
 sw=collapseMuqattaat167(sw);
 if(sw.length<3)return null;
 buildAuto167();
 if(!autoStream167||!autoStream167.length)return null;
 var cand={},off,posList,p,start;
 for(off=0;off<Math.min(4,sw.length);off++){
  posList=autoIndex167[sw[off]]||[];
  for(p=0;p<posList.length;p++){
   start=posList[p]-off;
   if(start>=0)cand[start]=1;
  }
 }
 var best=null,second=0;
 Object.keys(cand).forEach(function(key){
  var st=+key,matched=0;
  while(matched<sw.length&&st+matched<autoStream167.length&&
     typeof strictMatch==='function'&&
     strictMatch(autoStream167[st+matched].w,sw[matched]))
   matched++;
  if(!matched)return;
  var entry=autoStream167[st];
  if(!best||matched>best.score){
   second=best?best.score:second;
   best={s:entry.s,a:entry.a,wi:entry.wi,score:matched,
    spoken:sw.length,basmala:basmala};
  }else if(matched>second)second=matched;
 });
 if(!best)return null;
 best.second=second;
 return best;
}
window.detectAyah=detect167;
window.autoHeard=function(t,isFinal){
 var autoOn=false;
 try{autoOn=!!(typeof AUTO!=='undefined'&&AUTO.on)}catch(e){}
 if(!autoOn)return;
 var heard=(typeof bestAlt==='function')?bestAlt(t):t;
 var statusEl=document.getElementById('autoStatus');
 if(heard&&statusEl)statusEl.textContent='سمعتك تقول: '+heard;
 var d=detect167(t);
 var need=isFinal?3:4;
 /* fire only on a UNIQUE best: a tied phrase (الحمد لله رب
    العالمين / الله لا إله إلا هو الحي القيوم) keeps
    listening until the next words disambiguate, instead of
    opening whichever session the index happened to list
    first */
 if(d&&d.score>=need&&d.score>d.second){
  var s=d.s,a=d.a;
  if(d.basmala&&s===1&&a===2)a=1; /* Fatiha from its start */
  if(typeof stopAutoDetect==='function')stopAutoDetect();
  var gen=autoGen167;
  if(statusEl)statusEl.textContent='تم التعرف: '+
   QURAN[s-1].name+' — الآية '+a+'… بنجهز الميكروفون';
  if(typeof toast==='function')
   toast('🎙️ '+QURAN[s-1].name+' — الآية '+a+
    ' — ابدأ من أول الآية');
  document.getElementById('tSurah').value=s;
  if(typeof tasmeeSurahChanged==='function')
   tasmeeSurahChanged();
  document.getElementById('tFrom').value=a;
  document.getElementById('tTo').value=
   Math.min(QURAN[s-1].ayahs.length,a+9);
  setTimeout(function(){
   if(gen!==autoGen167)return; /* cancelled meanwhile */
   if(typeof startTasmee==='function')startTasmee();
   status167('بنجهز الميكروفون… ابدأ من أول الآية '+a);
  },1100);
  return;
 }
 if(isFinal){
  try{
   if(typeof AUTO!=='undefined'&&AUTO.on){
    AUTO.restarts++;
    if(AUTO.restarts<=12){
     setTimeout(function(){
      if(AUTO.on&&typeof nativeListen==='function'&&
         !nativeListen()&&typeof webRec!=='undefined'&&webRec){
       try{webRec.start()}catch(e){}
      }
     },120);
    }else{
     if(typeof stopAutoDetect==='function')stopAutoDetect();
     if(statusEl)statusEl.textContent=
      'لم أتعرف على الموضع بعد؛ اقرأ آية كاملة بصوت واضح أو اختر السورة';
    }
   }
  }catch(e){}
 }
};
if(typeof window.stopAutoDetect==='function'){
 var prevStopAuto167=window.stopAutoDetect;
 window.stopAutoDetect=function(){
  autoGen167++;
  return prevStopAuto167.apply(this,arguments);
 };
}
if(typeof window.toggleAutoDetect==='function'){
 var prevToggleAuto167=window.toggleAutoDetect;
 window.toggleAutoDetect=function(){
  autoGen167++; /* cancels a pending auto-start */
  buildAuto167();
  return prevToggleAuto167.apply(this,arguments);
 };
}

window.__v167={version:167,detect:detect167,flush:flush167,
 reshape:reshape167,endSwap:endSwap167,
 pending:function(){return !!pending167},
 segCacheSize:function(){
  return Object.keys(segCache167).length}};
})();
/* AlBayan v167 tasmee3 round-2 fixes (2026-12-24).
   Load AFTER patch167.js (coordinator merges the script tag;
   this file edits no other file). Tasmee axis only.
   Mohamed's rules untouched: what he says is written verbatim
   in «سمعناك تقول», no word is marked before he says it,
   every word incl. the last is judged.

   1) BASMALA AS SAFE TIE-BREAK. «بسم الله الرحمن الرحيم
      الحمد لله رب العالمين» stopped there tied 4/4 (Fatiha 2
      vs 6:45/37:182/...) and never opened, because patch167
      strips the basmala and throws the context away. The
      basmala is the header of a surah (ayah 1 of Al-Fatiha),
      so when the stripped words tie AND exactly one tied
      candidate starts a surah (ayah 1, or Fatiha ayah 2 right
      after its basmala ayah), that candidate wins. A real tie
      still never opens: basmala + «الله لا إله إلا هو الحي
      القيوم» ties Ayat al-Kursi (2:255) with Aal-Imran (3:2),
      neither is a surah start, so it keeps listening until
      the next words disambiguate. Basmala/isti'adha alone
      open nothing. Unique detections are delegated to
      patch167 unchanged (Kursi, Aal-Imran, Baqara starts).

   2) DRAIN WAIT. After a fast pause/resume the stopped
      engine's drain entry in _drains162 was never cleared
      when the drain/ended arrived, so endGoldenSession
      always waited the full 3s. Now: a complete drain, an
      ended or an error for that token clears the entry at
      once; a non-complete drain marks it arrived and end
      waits only a 350ms grace for a follow-up final. A drain
      that never arrived is still waited for, capped at 3s.
      Pending coalesced snapshots are flushed BEFORE any
      entry is dropped, so no judged word is lost.

   3) WHOLE-BAQARA EVENT COST. Per event the chain
      reprocessed the whole heard history: reshape norm
      checks, patch164 re-segmentation, patch157 accept,
      patch140 flat/phonemes, adjustGoldenWord on all 6116
      words, verdicts rebuild, drawGolden counts + heard
      strip innerHTML compare + syncStrip split/compare +
      forced strip layout. Event cost grew with the heard
      history (~0.9-1.4s at 6000 words headless loaded).
      For large ranges (>600 words) this file now applies a
      DELTA: diff the incoming snapshot against the last
      applied one (field compares only), run the existing
      adjustGoldenWord chain on changed words only, update
      verdicts/frontier/counts incrementally, segment only
      the appended heard suffix, and draw light (page words,
      score/marks/status, chunked heard strip appended in
      place - finals chunks are never rebuilt, the live
      partial lives in its own tail element, no strip
      innerHTML serialisation, no forced layout read).
      Anything unusual - complete, drain, pause snapshot,
      word-count reshape, heard history revised, mass
      revision, token/range mismatch - delegates to the
      patch167 chain unchanged and recaptures the baseline,
      so judging/strip/report semantics stay the chain's. */
(function(){
'use strict';
function tsB(){
 try{return (typeof TS!=='undefined'&&TS)?TS:null}
 catch(e){return null}
}
function elB(id){return document.getElementById(id)}
function statusB(text){
 var e=elB('gStatus');if(e)e.textContent=text;
}
var totalCacheB={};
function totalWordsB(ts){
 if(!ts)return 0;
 var key=ts.s+'|'+ts.from+'|'+ts.to;
 if(totalCacheB[key]!=null)return totalCacheB[key];
 var n=0,lens={};
 try{
  for(var ai=ts.from;ai<=ts.to;ai++){
   var l=tasmeeWords(ai).length;lens[ai]=l;n+=l;
  }
 }catch(e){}
 totalCacheB[key]=n;
 totalCacheB[key+'|lens']=lens;
 return n;
}
function largeB(ts){return totalWordsB(ts)>600}
function rangeKeyB(ts){return ts.s+'|'+ts.from+'|'+ts.to}

/* ================= 1) basmala tie-break ================= */
var autoStreamB=null,autoStartsB=null,autoGenB=0;
function buildAutoB(){
 if(autoStreamB)return;
 autoStreamB=[];autoStartsB=[];
 try{
  QURAN.forEach(function(surah){
   surah.ayahs.forEach(function(a,i){
    var ws=(typeof wordsOf==='function'&&
      typeof ayahPlain==='function')
     ?wordsOf(ayahPlain(surah,i)):[];
    if(i===0&&surah.n!==1&&surah.n!==9&&
       ws.slice(0,4).join(' ')==='بسم الله الرحمن الرحيم')
     ws=ws.slice(4); /* basmala header, not ayah 1 */
    ws.forEach(function(w,wi){
     var pos=autoStreamB.length;
     autoStreamB.push({s:surah.n,a:i+1,wi:wi,w:w});
     if(wi===0&&(i===0||(surah.n===1&&i===1)))
      autoStartsB.push(pos); /* surah start (+ Fatiha 2) */
    });
   });
  });
 }catch(e){}
}
var MUQATTAAT_B=[
 [['الف','لام','ميم','صاد'],'المص'],
 [['الف','لام','ميم','را'],'المر'],
 [['الف','لام','ميم'],'الم'],
 [['الف','لام','را'],'الر'],
 [['كاف','ها','يا','عين','صاد'],'كهيعص'],
 [['حا','ميم','عين','سين','قاف'],'حم عسق'],
 [['طا','سين','ميم'],'طسم'],
 [['طا','سين'],'طس'],
 [['طا','ها'],'طه'],
 [['يا','سين'],'يس'],
 [['حا','ميم'],'حم'],
 [['قاف'],'ق'],[['نون'],'ن'],[['صاد'],'ص']
];
function collapseMuqattaatB(sw){
 for(var i=0;i<MUQATTAAT_B.length;i++){
  var seq=MUQATTAAT_B[i][0];
  if(sw.length>=seq.length&&
     seq.every(function(w,j){return sw[j]===w}))
   return MUQATTAAT_B[i][1].split(' ')
    .concat(sw.slice(seq.length));
 }
 return sw;
}
/* returns {s,a} only for the safe basmala tie-break case */
function basmalaTieBreakB(t,isFinal){
 try{
  if(typeof wordsOf!=='function'||
     typeof bestAlt!=='function'||
     typeof strictMatch!=='function'||
     typeof window.detectAyah!=='function')return null;
  var sw=wordsOf(bestAlt(t));
  if(sw.join(' ').indexOf(
      'اعوذ بالله من الشيطان الرجيم')===0)
   sw=sw.slice(5);
  if(sw.join(' ').indexOf('بسم الله الرحمن الرحيم')!==0)
   return null; /* no basmala context: no tie-break */
  if(sw.length===4)return null; /* basmala alone */
  sw=collapseMuqattaatB(sw.slice(4));
  if(sw.length<3)return null;
  var d=window.detectAyah(t);
  var need=isFinal?3:4;
  /* only intervene on a genuine tie patch167 cannot open;
     a unique best is patch167's to fire */
  if(!d||!d.basmala||d.score<need||d.score!==d.second)
   return null;
  buildAutoB();
  if(!autoStreamB||!autoStreamB.length)return null;
  var starts=[];
  autoStartsB.forEach(function(pos){
   var matched=0;
   while(matched<sw.length&&
      pos+matched<autoStreamB.length&&
      strictMatch(autoStreamB[pos+matched].w,sw[matched]))
    matched++;
   if(matched===d.score){
    var e=autoStreamB[pos];
    starts.push({s:e.s,a:e.a});
   }
  });
  /* exactly one surah-start among the tied candidates:
     basmala + that start can only be that surah's opening.
     Zero (Kursi/Aal-Imran) or two+ starts: real tie, wait. */
  if(starts.length!==1)return null;
  var hit=starts[0];
  return {s:hit.s,a:(hit.s===1&&hit.a===2)?1:hit.a,
   score:d.score};
 }catch(e){return null}
}
if(typeof window.autoHeard==='function'){
 var prevAutoHeardB=window.autoHeard;
 window.autoHeard=function(t,isFinal){
  var autoOn=false;
  try{autoOn=!!(typeof AUTO!=='undefined'&&AUTO.on)}
  catch(e){}
  if(!autoOn)return prevAutoHeardB.apply(this,arguments);
  var hit=basmalaTieBreakB(t,isFinal);
  if(!hit)return prevAutoHeardB.apply(this,arguments);
  var heard=(typeof bestAlt==='function')?bestAlt(t):t;
  var statusEl=elB('autoStatus');
  if(heard&&statusEl)
   statusEl.textContent='سمعتك تقول: '+heard;
  var s=hit.s,a=hit.a;
  if(typeof stopAutoDetect==='function')stopAutoDetect();
  var gen=autoGenB; /* after stop: its bump must not cancel us */
  if(statusEl)statusEl.textContent='تم التعرف: '+
   QURAN[s-1].name+' — الآية '+a+'… بنجهز الميكروفون';
  if(typeof toast==='function')
   toast('🎙️ '+QURAN[s-1].name+' — الآية '+a+
    ' — ابدأ من أول الآية');
  elB('tSurah').value=s;
  if(typeof tasmeeSurahChanged==='function')
   tasmeeSurahChanged();
  elB('tFrom').value=a;
  elB('tTo').value=Math.min(QURAN[s-1].ayahs.length,a+9);
  setTimeout(function(){
   if(gen!==autoGenB)return; /* cancelled meanwhile */
   if(typeof startTasmee==='function')startTasmee();
   statusB('بنجهز الميكروفون… ابدأ من أول الآية '+a);
  },1100);
 };
}
['stopAutoDetect','toggleAutoDetect'].forEach(function(fn){
 if(typeof window[fn]!=='function')return;
 var prev=window[fn];
 window[fn]=function(){
  autoGenB++; /* cancels a pending tie-break auto-start */
  return prev.apply(this,arguments);
 };
});

/* ================= 2) drain clearing ================= */
function tokenOfB(data){
 if(!data)return null;
 return (data.session!=null)?data.session
  :(data.session157!=null)?data.session157
  :(data.sessionId!=null)?data.sessionId
  :(data.token!=null)?data.token:null;
}
function pendingB(){
 return !!(window.__v167&&window.__v167.pending&&
  window.__v167.pending());
}
function flushB(){
 if(window.__v167&&window.__v167.flush)window.__v167.flush();
}
/* clear complete drains once their snapshot is truly applied
   (not still coalesced in patch167's pending slot) */
function sweepDrainsB(ts){
 if(!ts||!ts._drains162||pendingB())return;
 Object.keys(ts._drains162).forEach(function(k){
  var entry=ts._drains162[k];
  if(entry&&entry._complete167b)delete ts._drains162[k];
 });
}
['onEngineEnded','onGoldenError'].forEach(function(fn){
 if(typeof window[fn]!=='function')return;
 var prev=window[fn];
 window[fn]=function(engineOrMsg,token){
  var r=prev.apply(this,arguments); /* patch167 flushes first */
  try{
   var ts=tsB();
   if(ts&&token!=null&&ts._drains162&&
      ts._drains162[String(token)]&&
      +token!==+(ts.nativeToken160||0))
    delete ts._drains162[String(token)];
   sweepDrainsB(ts);
  }catch(e){}
  return r;
 };
});
if(typeof window.endGoldenSession==='function'){
 var prevEndB=window.endGoldenSession;
 window.endGoldenSession=function(){
  var ts=tsB();
  sweepDrainsB(ts);
  if(!ts||ts.done||ts.ending||!ts._drains162||
     !Object.keys(ts._drains162).length)
   return prevEndB.apply(this,arguments);
  if(ts._endWait167b)return;
  flushB(); /* pending snapshot judged before any drop */
  sweepDrainsB(ts);
  if(ts.done||ts.ending||!ts._drains162||
     !Object.keys(ts._drains162).length)
   return prevEndB.apply(this,arguments);
  var started=Date.now();
  function settled(){
   var keys=Object.keys(ts._drains162||{});
   if(!keys.length)return true;
   var lastArrived=0,allArrived=true;
   keys.forEach(function(k){
    var entry=ts._drains162[k];
    if(entry&&entry._arrived167b)
     lastArrived=Math.max(lastArrived,entry._arrived167b);
    else allArrived=false;
   });
   /* arrived drain: short grace for a follow-up final;
      never-arrived drain: bounded wait, as before */
   if(allArrived&&Date.now()-lastArrived>=350)return true;
   return Date.now()-started>=3000;
  }
  if(settled()){
   ts._drains162={};
   return prevEndB.apply(this,arguments);
  }
  ts._endWait167b=true;
  ts._endWait167=true; /* patch167 mic/start guard */
  statusB('بنحكم على آخر كلماتك بما فيها آخر آية…');
  var poll=setInterval(function(){
   if(tsB()!==ts||ts.done||ts.ending||!ts._endWait167b){
    clearInterval(poll);
    if(tsB()===ts){ts._endWait167b=false;
     ts._endWait167=false;}
    return;
   }
   sweepDrainsB(ts);
   if(!settled())return;
   clearInterval(poll);
   ts._endWait167b=false;ts._endWait167=false;
   flushB(); /* apply any coalesced drain before dropping */
   ts._drains162={};
   if(tsB()===ts&&!ts.done&&!ts.ending)
    prevEndB.call(window);
  },20);
 };
}

/* ================= 3) large-range delta ================= */
var C=null; /* cache: baseline + counts + strip, one session */
function resetCacheB(){C=null}
function normB(w){
 return (typeof normAr==='function')
  ?normAr(String(w||'')):String(w||'');
}
/* heard segmentation, suffix only (same exact-cover contract
   as patch167: split only on an exact or dagger-alif cover,
   slices are the heard text itself) */
var segExpB=null;
function segExpectedB(ts){
 var key=rangeKeyB(ts);
 if(segExpB&&segExpB.key===key)return segExpB;
 var set={},alifSet={},maxLen=0;
 try{
  for(var ai=ts.from;ai<=ts.to;ai++)
   tasmeeWords(ai).forEach(function(w){
    var n=normB(w).replace(/\s+/g,'');
    if(n.length>=2&&!set[n]){
     set[n]=1;alifSet[n.replace(/ا/g,'')]=1;
     if(n.length>maxLen)maxLen=n.length;
    }
   });
 }catch(e){}
 segExpB={key:key,set:set,alifSet:alifSet,maxLen:maxLen};
 return segExpB;
}
function segmentTokenB(tok,exp){
 var norm='',map=[],i;
 for(i=0;i<tok.length;i++){
  var nc=(typeof normAr==='function')?normAr(tok[i]):tok[i];
  if(nc){norm+=nc;map.push(i)}
 }
 var n=norm.length;
 if(n<6||exp.set[n])return tok;
 var dp=new Array(n+1);
 dp[0]={cov:0,pieces:0,prev:-1};
 for(var pos=0;pos<n;pos++){
  if(!dp[pos])continue;
  var maxL=Math.min(exp.maxLen+2,n-pos);
  for(var len=2;len<=maxL;len++){
   var sub=norm.slice(pos,pos+len);
   var exact=!!exp.set[sub];
   if(!exact&&!exp.alifSet[sub.replace(/ا/g,'')])continue;
   var cand={cov:dp[pos].cov+len+(exact?0.5:0),
    pieces:dp[pos].pieces+1,prev:pos};
   var cur=dp[pos+len];
   if(!cur||cand.cov>cur.cov||
      (cand.cov===cur.cov&&cand.pieces<cur.pieces))
    dp[pos+len]=cand;
  }
  var skip={cov:dp[pos].cov,pieces:dp[pos].pieces,prev:pos,
   skip:true};
  if(!dp[pos+1]||skip.cov>dp[pos+1].cov)dp[pos+1]=skip;
 }
 if(!dp[n]||dp[n].cov<n-1||dp[n].pieces<2)return tok;
 var cuts=[],at=n;
 while(at>0){
  var prev=dp[at].prev;if(prev<0)break;
  if(!dp[at].skip||at-prev>1)cuts.push([prev,at]);
  at=prev;
 }
 cuts.reverse();
 if(cuts.length<2)return tok;
 return cuts.map(function(cut){
  var start=map[cut[0]];
  var end=(cut[1]<n)?map[cut[1]]:tok.length;
  return tok.slice(start,end);
 }).join(' ');
}
function segmentTextB(ts,text){
 if(!text||typeof text!=='string')return text||'';
 var exp=segExpectedB(ts);
 return text.split(/\s+/).filter(Boolean).map(function(tok){
  return tok.length<6?tok:segmentTokenB(tok,exp);
 }).join(' ');
}
function splitWordsB(text){
 text=String(text||'').trim();
 return text?text.split(/\s+/):[];
}
function recountB(ts){
 var counts={CORRECT:0,HARAKAT:0,WRONG:0,PENDING:0,
  CURRENT:0,UNCERTAIN:0};
 if(ts.goldenData&&Array.isArray(ts.goldenData.ayahs))
  ts.goldenData.ayahs.forEach(function(x,i){
   (x.words||[]).forEach(function(w,wi){
    if(typeof goldenHelped==='function'&&
       goldenHelped(ts.from+i,wi))return;
    counts[w.s]=(counts[w.s]||0)+1;
   });
  });
 else counts.PENDING=totalWordsB(ts);
 return counts;
}
function stripClassB(ts,idx){
 var v=ts.verdicts&&ts.verdicts[idx];
 var judged=ts.done||idx<=(ts.frontier==null?-1:ts.frontier);
 if(!v||!judged)return 'held';
 return v.s==='WRONG'?'wrong':v.s==='HARAKAT'?'harakat':
  v.s==='UNCERTAIN'?'uncertain':'correct';
}
/* chunked heard strip: finals in block chunks of <=200 spans
   (layout invalidation stays in the last chunk), live partial
   in its own tail element. Text/classes match patch167's
   flat strip; only the grouping differs. */
function rebuildStripB(ts){
 var gh=elB('gHeard');
 if(!gh||!C)return false;
 gh.innerHTML='';
 var label=document.createElement('span');
 label.className='ghlabel';
 label.textContent='🎧 سمعناك تقول: ';
 gh.appendChild(label);
 C.strip={gh:gh,label:label,chunks:[],spans:[],
  liveEl:null,liveWords:[],held:null,nearBottom:true,
  scrollQueued:false};
 if(!gh.dataset.strip167b){
  gh.dataset.strip167b='1';
  gh.addEventListener('scroll',function(){
   if(C&&C.strip&&C.strip.gh===gh)
    C.strip.nearBottom=
     gh.scrollTop+gh.clientHeight>=gh.scrollHeight-90;
  },{passive:true});
 }
 appendFinalsB(ts,C.finalsWords);
 setLiveB(ts,C.liveWords);
 return true;
}
function appendFinalsB(ts,words){
 var st=C&&C.strip;if(!st)return;
 if(words.length&&st.held){st.held.remove();st.held=null}
 var startIdx=st.spans.length;
 words.forEach(function(w,j){
  var idx=startIdx+j;
  var chunk=st.chunks[st.chunks.length-1];
  if(!chunk||chunk.childElementCount>=200){
   chunk=document.createElement('div');
   chunk.className='hchunk167b';
   if(st.liveEl)st.gh.insertBefore(chunk,st.liveEl);
   else st.gh.appendChild(chunk);
   st.chunks.push(chunk);
  }
  var sp=document.createElement('span');
  sp.className='hw '+stripClassB(ts,idx);
  sp.textContent=w;
  chunk.appendChild(sp);
  chunk.appendChild(document.createTextNode(' '));
  st.spans.push(sp);
 });
 if(!st.spans.length&&!st.liveWords.length&&!st.held){
  var held=document.createElement('span');
  held.className='hw held';held.textContent='…';
  st.gh.appendChild(held);st.held=held;
 }
}
function setLiveB(ts,words){
 var st=C&&C.strip;if(!st)return;
 if(words.length&&st.held){st.held.remove();st.held=null}
 if(!st.liveEl){
  st.liveEl=document.createElement('span');
  st.liveEl.className='hlive167b';
  st.gh.appendChild(st.liveEl);
 }
 var same=st.liveWords.length===words.length&&
  st.liveWords.every(function(w,i){return w===words[i]});
 if(!same){
  st.liveEl.innerHTML='';
  words.forEach(function(w){
   var sp=document.createElement('span');
   sp.className='hw held';sp.textContent=w;
   st.liveEl.appendChild(sp);
   st.liveEl.appendChild(document.createTextNode(' '));
  });
  st.liveWords=words.slice();
 }
 var base=st.spans.length;
 for(var j=0;j<st.liveEl.children.length;j++){
  var cls='hw '+stripClassB(ts,base+j);
  if(st.liveEl.children[j].className!==cls)
   st.liveEl.children[j].className=cls;
 }
 if(!st.spans.length&&!words.length&&!st.held){
  var held=document.createElement('span');
  held.className='hw held';held.textContent='…';
  st.gh.appendChild(held);st.held=held;
 }
}
function queueStripScrollB(){
 var st=C&&C.strip;
 if(!st||st.scrollQueued||!st.nearBottom)return;
 st.scrollQueued=true;
 var gh=st.gh;
 requestAnimationFrame(function(){
  st.scrollQueued=false;
  if(C&&C.strip===st)gh.scrollTop=1e9; /* clamp, no read */
 });
}
function recolourB(ts,idx){
 var st=C&&C.strip;if(!st)return;
 var sp=st.spans[idx];
 if(sp){
  var cls='hw '+stripClassB(ts,idx);
  if(sp.className!==cls)sp.className=cls;
 }
}
/* make caches match TS state; O(N) only on identity/help/
   strip mismatch (resume clone, reveal, delegate draw) */
function ensureCachesB(ts){
 if(!C||C.ts!==ts||C.key!==rangeKeyB(ts)){
  C={ts:ts,key:rangeKeyB(ts),data:null,flat:null,
   counts:null,helpCount:-1,finalsWords:[],liveWords:[],
   prevRawFinals:null,segRawFinals:null,segSettled:false,
   mergedRaw:'',strip:null,lastPage:-1,lastScoreHtml:'',
   lastMarksHtml:''};
 }
 var help=(typeof goldenHelpCount==='function')
  ?goldenHelpCount():0;
 if(ts.goldenData!==C.data){
  /* state replaced outside delta (resume clone, delegate):
     recount + strip from current heard; baseline invalid
     until the next delegated progress recaptures it */
  C.data=ts.goldenData;C.flat=null;C.engS=null;
  C.counts=recountB(ts);C.helpCount=help;
  var heard=ts.goldenHeard||{};
  C.finalsWords=splitWordsB(heard.finals);
  C.liveWords=splitWordsB(heard.live);
  C.mergedRaw=heard.raw||'';
  C.strip=null;
 }else if(help!==C.helpCount){
  C.counts=recountB(ts);C.helpCount=help;
 }
 if(!C.counts){C.counts=recountB(ts);C.helpCount=help}
 var gh=elB('gHeard');
 if(gh&&(!C.strip||C.strip.gh!==gh||
    !C.strip.label||C.strip.label.parentNode!==gh||
    C.strip.spans.length!==C.finalsWords.length))
  rebuildStripB(ts);
 return C;
}
function captureBaselineB(ts,pre){
 if(!ts||!largeB(ts)||ts.done||!ts.goldenData||
    !Array.isArray(ts.goldenData.ayahs)||pendingB()){
  if(C&&C.ts===ts)C.flat=null;
  return;
 }
 ensureCachesB(ts);
 C.data=ts.goldenData;
 C.flat=[];
 ts.goldenData.ayahs.forEach(function(x){
  (x.words||[]).forEach(function(w){C.flat.push(w)});
 });
 if(C.flat.length!==totalWordsB(ts)){C.flat=null;return}
 /* engine-side baseline: unchanged engine words are not
    re-adjusted every event just because a layer flipped
    their verdict once */
 C.engS=C.flat.map(function(w){return w.s});
 C.engSpoken=C.flat.map(function(w){return w.spoken||''});
 C.engExcluded=C.flat.map(function(w){return !!w.excluded});
 C.engReason=C.flat.map(function(w){return w.reason||''});
 C.engTentative=C.flat.map(function(w){return !!w.tentative});
 C.engExpected=C.flat.map(function(w){
  return w.expectedText||''});
 C.counts=recountB(ts);
 C.helpCount=(typeof goldenHelpCount==='function')
  ?goldenHelpCount():0;
 var heard=ts.goldenHeard||{};
 C.finalsWords=splitWordsB(heard.finals);
 C.liveWords=splitWordsB(heard.live);
 C.mergedRaw=heard.raw||'';
 if(pre&&pre.shape==='full'){
  C.prevRawFinals=pre.rawFinals;
  C.segRawFinals=null;C.segSettled=false;
 }else if(pre&&pre.shape==='segment'){
  C.segRawFinals=pre.rawFinals;
  var overlap=0;
  try{
   var r=ts._resume162;
   var baseAy=r&&r.baseData&&r.baseData.ayahs&&
    r.baseData.ayahs[r.from-ts.from];
   if(baseAy&&baseAy.words)
    baseAy.words.forEach(function(w){
     if(w.s&&w.s!=='PENDING'&&w.s!=='CURRENT')overlap++;
    });
  }catch(e){}
  C.segSettled=splitWordsB(pre.rawFinals).length>overlap;
 }else{
  C.prevRawFinals=null;C.segRawFinals=null;
  C.segSettled=false;
 }
 C.strip=null;
 rebuildStripB(ts);
}
/* delta-apply one large snapshot; false = delegate to chain.
   Nothing is mutated until every check has passed. */
function deltaProgressB(data){
 var ts=tsB();
 if(!ts||!largeB(ts)||!data||!Array.isArray(data.ayahs)||
    data.heardOnly||!ts.goldenData||
    ts.done||ts.ending||ts._pause162)return false;
 if(data.complete&&pendingB())return false;
  /* chain clears its coalesced pending on complete */
 var token=tokenOfB(data);
 if(token==null||!ts.nativeToken160||
    +token!==+ts.nativeToken160||ts._dead157)return false;
 if(data.surah!=null&&+data.surah!==+ts.s)return false;
 if(typeof data.engineEvents==='number'&&
    typeof ts._ev157==='number'&&
    data.engineEvents<ts._ev157)return false;
 ensureCachesB(ts);
 if(!C.flat||!C.engS||C.data!==ts.goldenData)
  return false;
 var rangeLen=ts.to-ts.from+1,shape=null,offsetAyah=0;
 if(data.ayahs.length===rangeLen&&!ts._resume162){
  shape='full';
  if(data.from!=null&&+data.from!==+ts.from)return false;
  if(data.to!=null&&+data.to!==+ts.to)return false;
 }else if(ts._resume162&&
    data.ayahs.length===ts.to-ts._resume162.from+1){
  shape='segment';
  offsetAyah=ts._resume162.from-ts.from;
 }else return false;
 /* heard finals: append-only suffix only */
 var rawFinals=typeof data.heardFinalsReadable==='string'
  ?data.heardFinalsReadable:'';
 var prevRaw=(shape==='full')?C.prevRawFinals:C.segRawFinals;
 if(shape==='segment'&&!C.segSettled)return false;
 if(prevRaw==null)return false;
 var suffixRaw='';
 if(rawFinals!==prevRaw){
  if(rawFinals.indexOf(prevRaw)!==0)return false;
  suffixRaw=rawFinals.slice(prevRaw.length);
  if(suffixRaw&&prevRaw&&!/^\s/.test(suffixRaw))
   return false; /* boundary inside a glued token */
  suffixRaw=suffixRaw.trim();
  if(suffixRaw.length>80000)return false;
 }
 var rawLive=typeof data.heardLiveReadable==='string'
  ?data.heardLiveReadable:'';
 if(rawLive.length>2000)return false;
 /* diff scan: field compares only, changed words collected */
 var lens=totalCacheB[rangeKeyB(ts)+'|lens']||{};
 var ayahOffset=[],acc=0;
 for(var ai0=ts.from;ai0<=ts.to;ai0++){
  ayahOffset[ai0-ts.from]=acc;acc+=lens[ai0]||0;
 }
 var changed=[];
 for(var i=0;i<data.ayahs.length;i++){
  var ai=ts.from+offsetAyah+i;
  var ay=data.ayahs[i];
  if(!ay||!Array.isArray(ay.words))return false;
  if(ay.n!=null&&+ay.n!==ai)return false;
  if(ay.words.length!==(lens[ai]||0))return false;
   /* count mismatch = reshape case: chain handles it */
  var baseIdx=ayahOffset[offsetAyah+i];
  for(var j=0;j<ay.words.length;j++){
   var w=ay.words[j],bw=C.flat[baseIdx+j];
   if(!w||!bw)return false;
   if(w.t!==bw.t&&normB(w.t)!==normB(bw.t))
    return false; /* foreign/reshape spelling: chain */
   var bi=baseIdx+j;
   if(w.s!==C.engS[bi]||
      (w.spoken||'')!==C.engSpoken[bi]||
      !!w.excluded!==C.engExcluded[bi]||
      (w.reason||'')!==C.engReason[bi]||
      !!w.tentative!==C.engTentative[bi]||
      (w.expectedText||'')!==C.engExpected[bi])
    changed.push({idx:baseIdx+j,ai:ai,wi:j,w:w,bw:bw});
  }
 }
 if(changed.length>10000)return false; /* sanity cap */
 /* ---- apply ---- */
 ts.listening=true;
 if(typeof data.engineEvents==='number'){
  ts.engineEvents=data.engineEvents;
  ts._ev157=data.engineEvents;
 }
 if(shape==='segment'){
  /* patch162 provenance: resumed-judged words are protected
     from a later drain; raw heard kept for drain merge */
  ts._resumedJudged162=ts._resumedJudged162||{};
  data.ayahs.forEach(function(ay,i){
   (ay.words||[]).forEach(function(w,j){
    if(w.s&&w.s!=='PENDING'&&w.s!=='CURRENT')
     ts._resumedJudged162[(ts.from+offsetAyah+i)+'-'+j]=1;
   });
  });
  ts._rawHeard162={
   heardFinalsReadable:rawFinals,
   heardLiveReadable:rawLive,
   heardReadable:data.heardReadable||'',
   heardRaw:data.heardRaw||''};
 }
 var helpWords=ts.helpWords||{};
 changed.forEach(function(ch){
  var bw=ch.bw,w=ch.w,oldS=bw.s;
  C.engS[ch.idx]=w.s;C.engSpoken[ch.idx]=w.spoken||'';
  C.engExcluded[ch.idx]=!!w.excluded;
  C.engReason[ch.idx]=w.reason||'';
  C.engTentative[ch.idx]=!!w.tentative;
  C.engExpected[ch.idx]=w.expectedText||'';
  bw.s=w.s;bw.spoken=w.spoken||'';
  bw.reason=w.reason;bw.expectedText=w.expectedText;
  bw.tentative=w.tentative;bw.excluded=w.excluded;
  delete bw._merged167;delete bw._combined167;
  delete bw._engS167;delete bw._phMatch;
  if(bw.excluded&&bw.s==='CORRECT')bw.s='UNCERTAIN';
  var phArr=window.PHONEMES&&window.PHONEMES.v&&
   window.PHONEMES.v[ts.s+':'+ch.ai];
  bw.ph=(phArr&&phArr[ch.wi])||bw.ph||'';
  if(typeof window.adjustGoldenWord==='function')
   window.adjustGoldenWord(bw);
  if(!helpWords[ch.ai+'-'+ch.wi]&&oldS!==bw.s){
   if(C.counts[oldS]!=null)C.counts[oldS]--;
   C.counts[bw.s]=(C.counts[bw.s]||0)+1;
  }
  if(bw.s!=='PENDING'&&bw.s!=='CURRENT'){
   ts.verdicts[ch.idx]={s:bw.s,spoken:bw.spoken||'',
    reason:bw.reason||'NONE',
    expectedText:bw.expectedText||'',
    tentative:!!bw.tentative,excluded:!!bw.excluded};
   if(ch.idx>(ts.frontier==null?-1:ts.frontier))
    ts.frontier=ch.idx;
  }else{
   delete ts.verdicts[ch.idx];
   if(ch.idx===ts.frontier)
    while(ts.frontier>=0&&!ts.verdicts[ts.frontier])
     ts.frontier--;
  }
  recolourB(ts,ch.idx);
 });
 ts.lastJudged=ts.frontier;
 /* heard text: segment only what is new */
 var suffixSeg=suffixRaw?segmentTextB(ts,suffixRaw):'';
 var newFinalWords=suffixSeg?splitWordsB(suffixSeg):[];
 if(newFinalWords.length){
  C.finalsWords=C.finalsWords.concat(newFinalWords);
  appendFinalsB(ts,newFinalWords);
 }
 var liveSeg=rawLive?segmentTextB(ts,rawLive.trim()):'';
 C.liveWords=splitWordsB(liveSeg);
 setLiveB(ts,C.liveWords);
 var readableRaw=typeof data.heardReadable==='string'
  ?data.heardReadable:'';
 var tail=readableRaw.slice(-160);
 var sp=tail.indexOf(' ');
 tail=(sp>=0?tail.slice(sp+1):tail).trim();
 var readableSeg=tail?segmentTextB(ts,tail):'';
 var finalsSeg=(ts.goldenHeard&&ts.goldenHeard.finals)||'';
 if(suffixSeg)
  finalsSeg=finalsSeg?(finalsSeg+' '+suffixSeg):suffixSeg;
 if(shape==='full'){
  C.prevRawFinals=rawFinals;
  C.mergedRaw=data.heardRaw||'';
 }else{
  C.segRawFinals=rawFinals;
  if(suffixRaw)
   C.mergedRaw=C.mergedRaw
    ?(C.mergedRaw+' '+suffixRaw):suffixRaw;
 }
 ts.goldenHeard={finals:finalsSeg,live:liveSeg,
  readable:readableSeg,raw:C.mergedRaw,
  settled:!!data.settled};
 var gd=ts.goldenData;
 gd.heardFinalsReadable=finalsSeg;
 gd.heardLiveReadable=liveSeg;
 gd.heardReadable=readableSeg;
 gd.heardRaw=C.mergedRaw;
 gd.current=(typeof data.current==='number')
  ?(shape==='segment'?offsetAyah+data.current:data.current)
  :gd.current;
 gd.complete=!!data.complete;gd.session=token;
 gd.surah=ts.s;gd.from=ts.from;gd.to=ts.to;
 if(typeof gd.current==='number'){
  ts.idx=Math.min(ts.to-1,
   ts.from-1+Math.max(0,gd.current));
  if(typeof goldenChunkOf==='function'){
   var np=goldenChunkOf(ts.from+Math.max(0,
    Math.min(ts.to-ts.from,gd.current)));
   if(np!==ts.gpageAuto){ts.gpageAuto=np;ts.gview=null}
  }
 }
 if(data.complete){
  /* finish exactly as the chain's complete block, then
     the report draw (delegated: done) renders whole */
  ts._resume162=null;ts._pause162=null;
  ts._drains162=null;ts._resumedJudged162=null;
  ts._rawHeard162=null;
  if(!ts.scored){
   ts.scored=true;ts.done=true;ts.goldenOn=false;
   var ok=0,bad=0;
   gd.ayahs.forEach(function(x,i){
    var wrong=x.words.some(function(w,wi){
     return w.s==='WRONG'||w.s==='HARAKAT'||
      (typeof goldenHelped==='function'&&
       goldenHelped(ts.from+i,wi));});
    if(wrong){bad++;ts.idx=ts.from-1+i;
     if(typeof markWeak==='function')markWeak();}
    else ok++;
   });
   ts.correct=ok;ts.wrong=bad;
   if(typeof tasmeeStats==='function'&&
      typeof logTasmeeDay==='function'){
    var st=tasmeeStats();
    st.correct+=ok;st.wrong+=bad;st.points+=ok*10;
    logTasmeeDay(ok,bad);
   }
   if(typeof save==='function')save();
  }
  ts.peek=true;
 }
 if(typeof saveTasmeeLast==='function')saveTasmeeLast();
 if(newFinalWords.length||C.liveWords.length)
  queueStripScrollB();
 if(typeof drawGolden==='function')drawGolden();
 return true;
}
/* light draw for large ranges: page words + score/marks/
   status/mic + chunked strip. No counts scan, no strip
   serialisation, no layout-forcing reads. */
function lightDrawB(ts){
 var box=elB('tasmeeBox');
 if(!box||!box.querySelector('.gwrap'))return false;
 if(typeof goldenPageRange!=='function'||
    typeof goldenWordsHTML!=='function'||
    typeof goldenCls!=='function'||
    typeof goldenWordAt!=='function')return false;
 ensureCachesB(ts);
 var pr=goldenPageRange();
 var surah=QURAN[ts.s-1];
 var flip=(ts.gpageShown!==-1&&ts.gpageShown!==pr.pg);
 if(pr.pg!==C.lastPage||flip){
  var gt=box.querySelector('.gtext');
  if(gt)gt.innerHTML=goldenWordsHTML();
  var meta=box.querySelectorAll('.gmeta span');
  var a=surah.ayahs[pr.from-1];
  if(meta.length>=3&&a){
   meta[0].textContent='الآيات '+pr.from+' – '+pr.to;
   meta[1].textContent='الصفحة '+a[5];
   meta[2].textContent='الجزء '+a[6];
  }
  var pager=box.querySelector('.gpager');
  if(pager&&typeof goldenPages==='function'){
   var btns=pager.querySelectorAll('button');
   var lbl=pager.querySelector('span');
   if(lbl)lbl.textContent='صفحة التسميع '+(pr.pg+1)+
    ' من '+goldenPages();
   if(btns[0])btns[0].disabled=pr.pg<=0;
   if(btns[1])btns[1].disabled=
    pr.pg>=goldenPages()-1;
  }
  var gpage=box.querySelector('.gpage');
  if(gpage&&flip){
   gpage.classList.remove('flip');
   void gpage.offsetWidth;
   gpage.classList.add('flip');
  }
  C.lastPage=pr.pg;
 }
 ts.gpageShown=pr.pg;
 ts._gKey=[ts.s,ts.from,ts.to,pr.pg,ts.peek?1:0,
  ts.engine].join('|');
 document.body.classList.add('gsession');
 document.body.classList.toggle('gdone',!!ts.done);
 box.querySelectorAll('.gword').forEach(function(elm){
  var p=elm.dataset.k.split('-');
  var w=goldenWordAt(+p[0],+p[1]);
  var cls='gword '+goldenCls(w,+p[0],+p[1]);
  if(elm.className!==cls&&elm.className!==cls+' just'){
   var wasBlank=/pending|current/.test(elm.className);
   elm.className=cls+((wasBlank&&
    /correct|harakat|wrong|helped/.test(cls))?' just':'');
  }
 });
 if(typeof goldenAyahDone==='function')
  box.querySelectorAll('.ganum').forEach(function(elm){
   elm.classList.toggle('ghide',
    !goldenAyahDone(+elm.dataset.anum));
  });
 var counts=C.counts;
 var help=(typeof goldenHelpCount==='function')
  ?goldenHelpCount():0;
 var scoreHtml='<b>'+counts.CORRECT+' صحيحة</b> • '+
  '<span class="o">'+counts.HARAKAT+' حركة</span> • '+
  '<span class="r">'+counts.WRONG+' خطأ</span>'+
  (help?' • <span class="h">'+help+' مساعدة</span>':'');
 var sc=elB('gScore');
 if(sc&&C.lastScoreHtml!==scoreHtml){
  sc.innerHTML=scoreHtml;C.lastScoreHtml=scoreHtml;
 }
 var marksHtml='<span class="ok">✅ صحيحة '+
  counts.CORRECT+'</span><span class="o">🟠 حركة '+
  counts.HARAKAT+'</span><span class="r">❌ خطأ '+
  counts.WRONG+'</span>'+
  (counts.UNCERTAIN?'<span class="o">❔ غير مؤكدة '+
   counts.UNCERTAIN+'</span>':'')+
  (help?'<span class="h">🔵 مساعدة '+help+'</span>':'')+
  '<span>باقي '+(counts.PENDING+counts.CURRENT)+
  ' كلمة</span>';
 var mk=elB('gMarks');
 if(mk&&C.lastMarksHtml!==marksHtml){
  mk.innerHTML=marksHtml;C.lastMarksHtml=marksHtml;
 }
 var noBridge=!(window.Android&&
  Android.startGoldenTasmee);
 var statusText=(noBridge&&ts.voice&&!ts.goldenOn)
  ?'محرك التسميع يعمل داخل نسخة الأندرويد من التطبيق؛ الميكروفون غير متاح هنا. افتح التطبيق على هاتفك للتسميع بالصوت، أو أكمل بدون صوت بكشف الكلمات.'
  :!ts.voice?'اقرأ في سرّك ومرّر إصبعك أو اضغط لتكشف الكلمات'
  :!ts.goldenOn?'اضغط الميكروفون واقرأ'
  :!ts.listening?'بنجهز الميكروفون…'
  :'نسمعك… اقرأ من حفظك';
 var st=elB('gStatus');
 if(st&&st.textContent!==statusText)
  st.textContent=statusText;
 var mic=elB('gMic');
 if(mic){
  mic.classList.toggle('on',!!ts.goldenOn);
  var mt=ts.goldenOn?'⏸':'🎙️';
  if(mic.textContent!==mt)mic.textContent=mt;
 }
 var rs=elB('gResult');
 if(rs&&rs.innerHTML)rs.innerHTML='';
 /* strip live colours follow the frontier */
 if(C.strip)setLiveB(ts,C.liveWords);
 return true;
}
if(typeof window.drawGolden==='function'){
 var prevDrawB=window.drawGolden;
 window.drawGolden=function(){
  var ts=tsB();
  if(ts&&largeB(ts)&&!ts.done&&ts.goldenData){
   try{if(lightDrawB(ts))return}
   catch(e){resetCacheB()}
  }
  return prevDrawB.apply(this,arguments);
 };
}
if(typeof window.onGoldenProgress==='function'){
 var prevProgressB=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  var ts=tsB();
  sweepDrainsB(ts);
  /* drain arrival bookkeeping (before the chain merges it) */
  var drainEntry=null,drainToken=tokenOfB(data);
  if(ts&&drainToken!=null&&ts._drains162&&
     ts._drains162[String(drainToken)]&&
     +drainToken!==+(ts.nativeToken160||0)){
   drainEntry=ts._drains162[String(drainToken)];
   drainEntry._arrived167b=Date.now();
   if(data&&data.complete)drainEntry._complete167b=true;
  }
  var handled=false;
  try{handled=deltaProgressB(data)}
  catch(e){handled=false;resetCacheB()}
  if(handled)return;
  var pre=null;
  if(ts&&largeB(ts)&&data){
   var shape=null;
   if(Array.isArray(data.ayahs)){
    if(data.ayahs.length===ts.to-ts.from+1&&
       !ts._resume162)shape='full';
    else if(ts._resume162&&data.ayahs.length===
       ts.to-ts._resume162.from+1)shape='segment';
   }
   pre={shape:shape,
    rawFinals:typeof data.heardFinalsReadable==='string'
     ?data.heardFinalsReadable:''};
  }
  var r=prevProgressB.apply(this,arguments);
  try{
   var ts2=tsB();
   if(drainEntry&&data&&data.complete&&!pendingB()&&
      ts2&&ts2._drains162&&
      ts2._drains162[String(drainToken)]===drainEntry)
    delete ts2._drains162[String(drainToken)];
   sweepDrainsB(ts2);
   if(pre&&ts2===ts)captureBaselineB(ts2,pre);
   else if(ts2&&largeB(ts2)&&ts2.done)resetCacheB();
  }catch(e){}
  return r;
 };
}
if(typeof window.startTasmee==='function'){
 var prevStartTasmeeB=window.startTasmee;
 window.startTasmee=function(){
  resetCacheB();
  return prevStartTasmeeB.apply(this,arguments);
 };
}
if(typeof window.tasmeeBackHome==='function'){
 var prevBackHomeB=window.tasmeeBackHome;
 window.tasmeeBackHome=function(){
  autoGenB++;resetCacheB();
  var ts=tsB();
  if(ts){ts._endWait167b=false;ts._endWait167=false}
  return prevBackHomeB.apply(this,arguments);
 };
}
try{
 var cssB=document.createElement('style');
 cssB.id='v167tasmee2css';
 cssB.textContent='.hchunk167b{display:block}';
 document.head.appendChild(cssB);
}catch(e){}
window.__v167tasmee2={version:167,
 basmalaTieBreak:basmalaTieBreakB,
 state:function(){
  var ts=tsB();
  return {large:ts?largeB(ts):false,
   baseline:!!(C&&C.flat),
   finalsWords:C?C.finalsWords.length:0,
   stripSpans:C&&C.strip?C.strip.spans.length:0,
   counts:C?C.counts:null,
   pendingDrains:ts&&ts._drains162
    ?Object.keys(ts._drains162).length:0};
 }};
if(window.__v167)window.__v167.tasmee2=window.__v167tasmee2;
})();
/* AlBayan v167 UI round-2 (2026-12-24): Quran search + language.
   Load AFTER patch167.js (coordinator: add the script tag after
   patch167; this file edits no other file).

   1) QURAN SEARCH: «الكرسي» found nothing in either entry
      (#qSearch top bar, #search drawer) while «كرسي» found
      2:255 and 38:34, and references («2:255», «٢:٢٥٥»,
      «البقرة 255») found nothing.
      Root cause A: the ayah text carries the word with a
      pronoun suffix («كُرْسِيُّهُ»), never with the definite
      article, so the normalised query «الكرسي» is not a
      substring, the alif-less retry («لكرسي») is not either,
      and the strict fuzzy stage rightly rejects it
      (distance 3 from «كرسيه»). Nothing ever stripped «ال».
      Root cause B: no surah:ayah reference parser existed;
      «2:255» normalised to the digit phrase «2 255», which
      no ayah text contains.
      Fix: a reference parser runs first (Latin, Arabic-Indic
      and Eastern digits; «2:255» / «2/255» / «البقرة 255» /
      «سورة البقرة آية 255» / «آية 255 من البقرة» / English
      «Al-Baqara 255»), validated against the real ayah
      count, so an out-of-range reference is honestly empty.
      The existing patch157 pipeline (exact -> variant ->
      alif-less -> AND -> strict fuzzy, hamza kept so «آلاء»
      stays 34) is delegated to unchanged whenever it finds
      anything; only when it finds NOTHING does a bounded
      article-stripped fallback run: strip «ال» (or «وال/فال/
      بال») from each query word (remainder >= 3 letters, so
      «الله»/«اليد» are never stripped) and require a
      word-START match in the ayah, never a loose substring.
      «الكرسي» -> «كرسي» word-start-matches «كرسيه» in
      exactly 2:255 and 38:34; «العبثية»/«عبثية» still match
      nothing. Both entries and the legacy searchAyahs100
      signature share this one search; the drawer renderer
      and the top-bar listener are re-rendered by this file
      (with a correction pass after patch157's own 80ms
      re-render and the v82 30ms page-row prepend, so exactly
      one result list, page row included once, survives).

   2) LANGUAGE SWITCH FREEZE: setLang82('en') returned, then
      the main thread hung (>45s headless in the retest;
      pre-existing, present with patch167 blocked).
      Root cause: patch153's language MutationObserver
      watches the whole body (childList + characterData) and
      ANY added node or Arabic text change queues, via rAF,
      applyLang153() = a FULL-DOM retranslation
      (__applyLang82 walks every text node in body, then the
      scope walks with closest() per node and the phrase
      table, then fixVersionLabels153 walks body again).
      The langApplying153 guard cannot stop self-retrigger:
      observer callbacks are delivered asynchronously, after
      the guard has reset. And the app mutates the DOM every
      second forever (drawPrayers rewrites #pClock/#pCount
      via textContent = childList, which the observer's
      clock exclusion does not cover - it only excludes
      characterData), plus 500ms audio refreshes, bell badge,
      organisers moving settings/tools cards, toasts. So in
      English the app re-translated the entire DOM on every
      mutation batch, unbounded and perpetual (measured here:
      ~480 mutations on switch, then a full pass every second
      indefinitely, ~7ms/pass at desktop speed with a small
      DOM; on a slower CPU / larger state the passes queue
      back-to-back and starve the main thread).
      Fix: this file owns the language switch. The UI
      language is kept in its own storage key and S.lang82
      is pinned to 'ar', which makes patch153's observer and
      applyLang153 permanently inert (their langIsEn153()
      check) - the perpetual full-DOM pass can never run.
      English is applied by a bounded translator here: one
      full pass on switch/boot (same dictionaries: patch153's
      exposed EN/PH plus the index EN82 strings), then an
      observer that translates ONLY newly added/changed
      subtrees (the per-second countdown is one text node),
      debounced, ignoring its own writes. Quran/hadith/azkar
      content stays Arabic via the same skip selectors.
      Returning to Arabic keeps the old clean behaviour
      (persist + reload); English persists across reloads
      via the own key, and a legacy S.lang82='en' is
      migrated on first load. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,
 function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;',
 '"':'&quot;'}[c]})}

/* ==================================================================
   1) QURAN SEARCH
   ================================================================== */
function digits167(t){
 return String(t==null?'':t)
  .replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)})
  .replace(/[۰-۹]/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)});
}
/* same normalisation as patch157 normQ157 (hamza kept), plus
   Eastern digits; delegate when available so they never drift */
function normQ167(t){
 t=digits167(t);
 if(window.__v157&&typeof __v157.normQ==='function')
  return __v157.normQ(t);
 return String(t||'')
  .replace(/[ً-ٰٟۖ-ۭـ]/g,'')
  .replace(/[ٱإآأٲٳ]/g,'ا').replace(/ى/g,'ي')
  .replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
  .replace(/ی/g,'ي').replace(/ک/g,'ك')
  .replace(/[^ء-ي0-9 ]/g,' ')
  .replace(/\s+/g,' ').trim();
}
function stripArticle167(w){
 var m=w.match(/^(?:وال|فال|بال|ال)(.+)$/);
 if(m&&m[1].length>=3)return m[1];
 return w;
}
/* ---- surah name maps for references ---- */
var nameMap167=null;
function buildNameMap167(){
 if(nameMap167)return nameMap167;
 nameMap167={};
 if(typeof QURAN==='undefined')return nameMap167;
 function put(key,n){
  if(key&&!(key in nameMap167))nameMap167[key]=n;
 }
 QURAN.forEach(function(s){
  var nm=normQ167(s.name).replace(/^سوره /,'');
  put(nm,s.n);
  put(nm.split(' ').map(stripArticle167).join(' '),s.n);
  put(stripArticle167(nm.replace(/ /g,'')),s.n);
  var en=String(s.en||'').toLowerCase().replace(/[^a-z]/g,'');
  put('en:'+en,s.n);
  put('en:'+en.replace(/^(al|an|as|ash|at|ad|ar|az|aal)/,''),s.n);
 });
 /* common aliases people actually type */
 var alias={'ياسين':36,'ال عمران':3,'عمران':3,'الكهف':18,
  'الاسراء':17,'بني اسرائيل':17,'الملك':67,'تبارك':67,
  'الانسان':76,'الدهر':76,'الاخلاص':112,'الكافرون':109,
  'الفلق':113,'الناس':114,'الفاتحه':1,'ام الكتاب':1};
 Object.keys(alias).forEach(function(k){put(k,alias[k])});
 return nameMap167;
}
function surahByName167(raw){
 var map=buildNameMap167();
 var nm=normQ167(raw).replace(/^سوره /,'').trim();
 if(map[nm])return map[nm];
 var stripped=nm.split(' ').map(stripArticle167).join(' ');
 if(map[stripped])return map[stripped];
 if(map[nm.replace(/ /g,'')])return map[nm.replace(/ /g,'')];
 var en=String(raw||'').toLowerCase().replace(/[^a-z]/g,'');
 if(en){
  if(map['en:'+en])return map['en:'+en];
  var en2=en.replace(/^(al|an|as|ash|at|ad|ar|az|aal)/,'');
  if(map['en:'+en2])return map['en:'+en2];
 }
 return 0;
}
function refResult167(sn,an){
 if(typeof QURAN==='undefined')return{invalid:true};
 if(sn<1||sn>114)return{invalid:true};
 var s=QURAN[sn-1];
 if(!s||an<1||an>s.ayahs.length)return{invalid:true};
 return{s:s,i:an-1};
}
/* returns {s,i} for a valid reference, {invalid:true} for a
   reference-shaped but out-of-range query, null otherwise */
function parseRef167(q){
 var raw=digits167(String(q||'')).trim();
 if(!raw)return null;
 var m=raw.match(/^(\d{1,3})\s*[:\/\-：]\s*(\d{1,3})$/);
 if(m)return refResult167(+m[1],+m[2]);
 /* آية 255 من (سورة) البقرة */
 var nq=normQ167(raw);
 m=nq.match(/^ايه (\d{1,3}) من (.+)$/);
 if(m){
  var sn1=surahByName167(m[2]);
  if(sn1)return refResult167(sn1,+m[1]);
  return null;
 }
 /* (سورة) البقرة (آية) 255  /  Al-Baqara 255 */
 m=raw.match(/^(.+?)[\s:\-]+(?:آية|ايه|ayah)?\s*(\d{1,3})$/i);
 if(m){
  var sn2=surahByName167(m[1]);
  if(sn2)return refResult167(sn2,+m[2]);
 }
 /* 255 البقرة */
 m=raw.match(/^(\d{1,3})\s+(.+)$/);
 if(m){
  var sn3=surahByName167(m[2]);
  if(sn3)return refResult167(sn3,+m[1]);
 }
 return null;
}
/* ---- article-stripped word-start fallback ---- */
var qWords167=null;
function qWordsIndex167(){
 if(qWords167)return qWords167;
 qWords167=[];
 if(typeof QURAN!=='undefined'){
  QURAN.forEach(function(s){
   s.ayahs.forEach(function(a,i){
    var t=normQ167((typeof ayahPlain==='function')
     ?ayahPlain(s,i):a[1]);
    var ws=t?t.split(' '):[];
    qWords167.push({s:s,i:i,ws:ws,
     wss:ws.map(stripArticle167)});
   });
  });
 }
 return qWords167;
}
function articleSearch167(q){
 var qw=normQ167(q).split(' ').filter(Boolean);
 if(!qw.length)return null;
 var stripped=qw.map(stripArticle167);
 var changed=stripped.some(function(w,i){return w!==qw[i]});
 if(!changed)return null;
 if(stripped.some(function(w){return w.length<2}))return null;
 var all=qWordsIndex167(),hits=[];
 function wordHit(x,qi,wi){
  return x.ws[wi].indexOf(stripped[qi])===0||
   x.wss[wi].indexOf(stripped[qi])===0;
 }
 all.forEach(function(x){
  /* consecutive word-start phrase */
  for(var start=0;start+stripped.length<=x.ws.length;start++){
   var ok=true;
   for(var k=0;k<stripped.length;k++)
    if(!wordHit(x,k,start+k)){ok=false;break}
   if(ok){hits.push({s:x.s,i:x.i});return}
  }
 });
 if(!hits.length&&stripped.length>1){
  all.forEach(function(x){
   var ok=stripped.every(function(w,qi){
    for(var wi=0;wi<x.ws.length;wi++)
     if(wordHit(x,qi,wi))return true;
    return false;
   });
   if(ok)hits.push({s:x.s,i:x.i});
  });
 }
 return hits.length?{hits:hits,total:hits.length,
  kind:'article'}:null;
}
function searchQuran167(q){
 var ref=parseRef167(q);
 if(ref){
  if(ref.invalid)return{hits:[],total:0,kind:'ref-invalid'};
  return{hits:[{s:ref.s,i:ref.i}],total:1,kind:'ref'};
 }
 var base=null;
 if(window.__v157&&typeof __v157.searchQuran==='function')
  base=__v157.searchQuran(q);
 if(base&&base.total>0)return base;
 var art=articleSearch167(q);
 if(art)return art;
 return base||{hits:[],total:0,kind:'none'};
}
window.searchAyahs100=function(q,limit){
 var r=searchQuran167(q);
 var out=r.hits.slice(0,limit||30);
 out.total=r.total;out.kind=r.kind;
 return out;
};
/* ---- result rendering (both entries, one builder) ---- */
function pageNum167(q){
 q=digits167(String(q||'').trim());
 var m=q.match(/^(?:صفحة|صفحه|page)?\s*(\d{1,3})$/i);
 if(!m)return 0;
 var n=+m[1];
 return (n>=1&&n<=604)?n:0;
}
var qUi167={roll:{q:'',shown:20},drawer:{q:'',shown:30}};
function ayahRow167(x){
 return '<div class="surah" onclick="qGo('+x.s.n+','+(x.i+1)+
  ')"><span>'+esc(x.s.name)+' '+(x.i+1)+'</span></div>'+
  '<div class="ayah">'+esc((typeof ayahPlain==='function')
   ?ayahPlain(x.s,x.i):'')+'</div>';
}
function qResultsHTML167(which,q){
 var st=qUi167[which];
 if(st.q!==q){st.q=q;st.shown=(which==='roll'?20:30)}
 var ref=parseRef167(q);
 if(ref){
  if(ref.invalid)return '<div class="surah">لا توجد نتائج</div>';
  return ayahRow167(ref);
 }
 var pg=pageNum167(q),h='';
 if(pg)
  h+='<div class="surah" onclick="openPage82('+pg+')">'+
   '<span>📖 صفحة '+pg+'</span> <span class="mut">'+
   'اضغط للذهاب إلى الصفحة</span></div>';
 if(typeof QURAN!=='undefined'&&
    typeof surahMatch100==='function'){
  QURAN.forEach(function(s){
   if(surahMatch100(s,q))
    h+='<div class="surah" onclick="qGo('+s.n+')"><span>'+
     s.n+'. '+esc(s.name)+'</span> <span class="mut">'+
     s.ayahs.length+' آية</span></div>';
  });
 }
 var numeric=/^[\d٠-٩۰-۹\s]+$/.test(q);
 if(!numeric&&normQ167(q).length>=2){
  var r=searchQuran167(q);
  if(r.total){
   h+='<div class="qcount157">نتائج في الآيات: المعروض '+
    Math.min(st.shown,r.total)+' من '+r.total+'</div>';
   h+=r.hits.slice(0,st.shown).map(ayahRow167).join('');
   if(st.shown<r.total)
    h+='<button class="gold qmore157" '+
     'onclick="qMore167ui(\''+which+'\')">عرض المزيد ('+
     (r.total-st.shown)+' متبقٍّ)</button>';
  }
 }
 if(!h)h='<div class="surah">لا توجد نتائج</div>';
 return h;
}
window.qMore167ui=function(which){
 var st=qUi167[which];
 st.shown+=(which==='roll'?20:30);
 if(which==='roll'){
  var res=el('qResults'),qs=el('qSearch');
  if(res&&qs){
   res.innerHTML=qResultsHTML167('roll',qs.value.trim());
   res.classList.remove('hidden');
  }
 }else if(typeof window.renderSurahs==='function'){
  window.renderSurahs();
 }
};
/* drawer: same contract as patch157's renderer, our results */
var drawerTimer167=null;
window.renderSurahs=function(){
 var input=el('search'),list=el('surahList');
 if(!input||!list)return;
 var q=input.value.trim();
 if(!q){
  qUi167.drawer.q='';
  var h='';
  if(typeof QURAN!=='undefined'){
   QURAN.forEach(function(s){
    h+='<div class="surah" onclick="openSurah('+s.n+')">'+
     '<span>'+s.n+'. '+esc(s.name)+
     ((typeof S!=='undefined'&&S.mark&&S.mark.s===s.n)
      ?' <span class="markbadge">🔖 صفحة '+S.mark.page+
       '</span>':'')+
     '</span><span class="mut">'+s.ayahs.length+' آية • '+
     (s.rev==='Meccan'?'مكية':'مدنية')+'</span></div>';
   });
  }
  list.innerHTML=h;
  return;
 }
 list.innerHTML=qResultsHTML167('drawer',q);
 /* the v82 listener prepends its own page row after 30ms;
    re-render once after it so there is exactly one */
 clearTimeout(drawerTimer167);
 drawerTimer167=setTimeout(function(){
  if(input.value.trim()!==q)return;
  list.innerHTML=qResultsHTML167('drawer',q);
 },140);
};
/* top bar: our listener is registered last, and a correction
   pass runs after patch157's 80ms re-render, so the final
   list is always this file's */
var rollTimer167=null;
function wireQSearch167(){
 var qs=el('qSearch');
 if(!qs||qs.__wired167ui)return;
 qs.__wired167ui=true;
 qs.addEventListener('input',function(){
  var q=qs.value.trim(),res=el('qResults');
  if(!res)return;
  if(!q){res.classList.add('hidden');res.innerHTML='';return}
  res.innerHTML=qResultsHTML167('roll',q);
  res.classList.remove('hidden');
  clearTimeout(rollTimer167);
  rollTimer167=setTimeout(function(){
   if(qs.value.trim()!==q)return;
   var r2=el('qResults');
   if(!r2)return;
   r2.innerHTML=qResultsHTML167('roll',q);
   r2.classList.remove('hidden');
  },140);
 });
}
wireQSearch167();
setTimeout(wireQSearch167,600);

/* ==================================================================
   2) LANGUAGE: bounded translator, patch153 observer inert
   ================================================================== */
var LANG_KEY167='bayanLang167ui';
var lang167='ar';
try{
 var stored167=localStorage.getItem(LANG_KEY167);
 if(stored167==='en'||stored167==='ar')lang167=stored167;
 else if(typeof S!=='undefined'&&S.lang82==='en')lang167='en';
}catch(e){}
/* pin S.lang82: patch153's observer/applyLang153 key off it */
try{
 if(typeof S!=='undefined'&&S.lang82!=='ar'){
  S.lang82='ar';
  if(typeof save==='function')save();
 }
}catch(e){}
var SKIP167='#rBody,#vPages,.aztext,.azfit,.hitem,.hadithitem,'+
 '.duaItem,.gtext,.gword,.asmadetail,#ayahDay,#ayahDayTafsir,'+
 '#ayahDayWords,#duaDay,.ayah,#dhikrName,#dhikrPhrase,'+
 '.tsurah h4,option,script,style';
var PH_SCOPES167='#pg-settings,#pg-tools,#pg-tasmee';
/* index EN82 strings (not all are in patch153's EN) */
var EN_EXTRA167={'المصحف':'Mushaf','التسميع':'Recitation',
 'الأذكار':'Azkar','المسبحة':'Tasbeeh','ملفي':'Profile',
 'الأدوات':'Tools','الإعدادات':'Settings',
 'المظهر والقراءة':'Appearance & Reading','الوضع':'Mode',
 'نهاري أو ليلي':'Day or night','☀️ نهاري':'☀️ Day',
 '🌙 ليلي':'🌙 Night','📖 حركة الصفحات':'📖 Page movement',
 '↔ حركة أفقية':'↔ Horizontal','↕ حركة رأسية':'↕ Vertical',
 '🎨 التجويد الملون':'🎨 Coloured tajweed','مفعّل':'On',
 'مغلق':'Off','🌐 لغة البرنامج':'🌐 App language',
 'الواجهة فقط':'Interface only','العربية':'Arabic',
 '🔔 التنبيهات':'🔔 Notifications','مواقيت الصلاة':'Prayer times',
 'القبلة':'Qibla','منبه الفجر':'Fajr alarm','الصوتيات':'Audio',
 '🎧 الصوتيات':'🎧 Audio','آية اليوم':'Ayah of the day',
 'تفسيرها ومعناها':'Tafsir & meaning',
 '✅ مهامي اليومية':'✅ My daily tasks','⭐ المفضلة':'⭐ Favourites',
 '📊 إحصائيتي الأسبوعية':'📊 My weekly stats','أدعية':'Duas',
 'أحاديث':'Hadiths','الرقية الشرعية':'Ruqyah',
 'الأسماء الحسنى':"Allah's Names",
 '→ رجوع للأذكار':'→ Back to Azkar','التالي':'Next',
 'السابق':'Previous','↻ من البداية':'↻ Restart',
 'تصفير الجلسة':'Reset session',
 'اضغط في أي مكان في الشاشة للتسبيح 📿':'Tap anywhere to count 📿',
 '← كل الأذكار':'← All azkar','شرح الحديث':'Hadith explanation',
 '📋 نسخ':'📋 Copy','↗ مشاركة':'↗ Share','بحث':'Search',
 'الفهرس':'Index','وضع كبار السن':'Elderly mode',
 '🎛️ تخصيص الويدجت':'🎛️ Widget customisation',
 'القارئ':'Reciter','السورة':'Surah',
 '▶ استماع عبر الإنترنت':'▶ Listen online',
 '⬇ تحميل داخل التطبيق':'⬇ Download in app',
 '▶ تشغيل المحمّلة':'▶ Play downloaded','⏹ إيقاف':'⏹ Stop',
 'حذف التحميل':'Delete download',
 '⭐ المفضلة — أحاديث وأدعية وصوتيات':
  '⭐ Favourites — Hadith, Duas & Audio',
 'لا توجد نتائج':'No results','عرض المزيد':'Show more',
 '📿 المسبحة':'📿 Tasbeeh','🤲 دعاء اليوم':'🤲 Dua of the day'};
var PH_EXTRA167={
 'ابحث عن سورة أو كلمة أو رقم صفحة…':
  'Search surah, word or page number…',
 'ابحث عن سورة أو كلمة في الآيات…':
  'Search surah or a word in the ayahs…',
 'ابحث باسم السورة أو رقمها':'Search by surah name or number',
 'ابحث برقم السورة أو اسمها أو كلمة في الآيات…':
  'Search by surah number, name or a word in the ayahs…',
 'ابحث في الحديث…':'Search hadith…',
 'ابحث في الأحاديث…':'Search hadiths…',
 'ابحث في الأدعية…':'Search duas…',
 'ابحث عن شيخ…':'Search reciter…',
 'مهمة جديدة… (مثلًا: الصلاة على النبي 1000)':
  'New task… (e.g. salawat 1000)'};
/* dynamic prayer strings, applied only inside prayer widgets */
var PRAYER_PH167=[['الصلاة القادمة:','Next prayer:'],
 ['الصلاة القادمة','Next prayer'],['المتبقي','Remaining'],
 ['متبقي','remaining'],['(غدًا)','(tomorrow)'],
 ['الفجر','Fajr'],['الشروق','Sunrise'],['الظهر','Dhuhr'],
 ['العصر','Asr'],['المغرب','Maghrib'],['العشاء','Isha']];
var langStats167={fullPasses:0,scopedBatches:0,nodes:0};
function enDict167(){
 var d={};
 var base=(window.__v153&&__v153.EN)||
  (window.__v157&&__v157.EN)||{};
 Object.keys(base).forEach(function(k){d[k]=base[k]});
 Object.keys(EN_EXTRA167).forEach(function(k){
  if(!(k in d))d[k]=EN_EXTRA167[k]});
 return d;
}
function phList167(){
 return (window.__v153&&__v153.PH)||
  (window.__v157&&__v157.PH)||[];
}
function translateTextNode167(n,EN,PH){
 var parent=n.parentElement;
 if(!parent||parent.closest(SKIP167))return;
 var t=n.nodeValue.trim();
 if(t&&EN[t]){
  n.nodeValue=n.nodeValue.replace(t,EN[t]);
  langStats167.nodes++;
  return;
 }
 var v=n.nodeValue,orig=v;
 if(parent.closest('#nextPrayer,#nextPrayer2,#pCount,'+
    '#pCount2,#prayers,.pnext,.pcount')){
  for(var i=0;i<PRAYER_PH167.length;i++)
   if(v.indexOf(PRAYER_PH167[i][0])>=0)
    v=v.split(PRAYER_PH167[i][0]).join(PRAYER_PH167[i][1]);
 }else if(parent.closest(PH_SCOPES167)){
  for(var j=0;j<PH.length;j++)
   if(v.indexOf(PH[j][0])>=0)
    v=v.split(PH[j][0]).join(PH[j][1]);
 }
 if(v!==orig){n.nodeValue=v;langStats167.nodes++}
}
function translateSubtree167(root){
 if(!root)return;
 var EN=enDict167(),PH=phList167();
 if(root.nodeType===3){translateTextNode167(root,EN,PH);return}
 if(root.nodeType!==1)return;
 if(root.closest&&root.closest(SKIP167)&&
    !root.matches(SKIP167))return;
 var walker=document.createTreeWalker(root,
  NodeFilter.SHOW_TEXT);
 var nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(function(n){translateTextNode167(n,EN,PH)});
 root.querySelectorAll&&root.querySelectorAll(
  'input[placeholder]').forEach(function(inp){
   if(PH_EXTRA167[inp.placeholder])
    inp.placeholder=PH_EXTRA167[inp.placeholder];
  });
 root.querySelectorAll&&root.querySelectorAll('[aria-label]')
  .forEach(function(e2){
   var a=e2.getAttribute('aria-label');
   if(a&&EN[a.trim()])e2.setAttribute('aria-label',EN[a.trim()]);
  });
}
function syncCapsule167(){
 var a=el('langAr82'),b=el('langEn82');
 if(a)a.classList.toggle('on',lang167!=='en');
 if(b)b.classList.toggle('on',lang167==='en');
}
var applying167=false,observer167=null,pending167=[],
 pendingTimer167=null;
function flushPending167(){
 pendingTimer167=null;
 if(lang167!=='en'||!pending167.length)return;
 var roots=pending167;pending167=[];
 applying167=true;
 try{
  langStats167.scopedBatches++;
  roots.forEach(function(r){
   if(r&&document.contains(r))translateSubtree167(r);
  });
  syncCapsule167();
 }finally{
  applying167=false;
  if(observer167)observer167.takeRecords();
 }
}
function startObserver167(){
 if(observer167||!window.MutationObserver||!document.body)
  return;
 observer167=new MutationObserver(function(muts){
  if(applying167||lang167!=='en')return;
  for(var i=0;i<muts.length;i++){
   var m=muts[i];
   if(m.type==='characterData'){
    if(/[ء-ي]/.test(m.target.nodeValue||''))
     pending167.push(m.target);
   }else if(m.addedNodes){
    for(var j=0;j<m.addedNodes.length;j++){
     var n=m.addedNodes[j];
     if(n.nodeType===1||n.nodeType===3)pending167.push(n);
    }
   }
  }
  if(pending167.length&&!pendingTimer167)
   pendingTimer167=setTimeout(flushPending167,60);
 });
 observer167.observe(document.body,{childList:true,
  subtree:true,characterData:true});
}
function applyEnglish167(){
 lang167='en';
 document.body.classList.add('lang-en');
 document.documentElement.lang='en';
 document.documentElement.dir='ltr';
 applying167=true;
 try{
  langStats167.fullPasses++;
  translateSubtree167(document.body);
  syncCapsule167();
 }finally{
  applying167=false;
  if(observer167)observer167.takeRecords();
 }
 startObserver167();
}
window.setLang82=function(l){
 if(l==='en'){
  try{localStorage.setItem(LANG_KEY167,'en')}catch(e){}
  try{
   if(typeof S!=='undefined'&&S.lang82!=='ar'){
    S.lang82='ar';if(typeof save==='function')save();
   }
  }catch(e){}
  applyEnglish167();
  if(typeof toast==='function')
   toast('Interface language: English — content stays Arabic');
  return;
 }
 try{localStorage.setItem(LANG_KEY167,'ar')}catch(e){}
 lang167='ar';
 try{
  if(typeof S!=='undefined'){
   S.lang82='ar';if(typeof save==='function')save();
  }
 }catch(e){}
 location.reload();
};
/* any legacy caller of the old applier gets the bounded one */
window.__applyLang82=function(){
 if(lang167==='en'){applyEnglish167();return}
 document.body.classList.remove('lang-en');
 document.documentElement.lang='ar';
 document.documentElement.dir='rtl';
 syncCapsule167();
};
if(lang167==='en'){
 var bootLang167=function(){applyEnglish167()};
 if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',bootLang167);
 else bootLang167();
 /* late injections (settings card, organisers) - bounded */
 setTimeout(bootLang167,400);
 setTimeout(bootLang167,1500);
}
window.__v167ui={version:167,searchQuran:searchQuran167,
 parseRef:parseRef167,lang:function(){return lang167},
 applyLang:applyEnglish167,stats:langStats167};
})();

/* v167 round 2: sound-warning banner wiring. Native
   soundWarningState(forFajr) returns codes; show a dismissible
   fusha banner (like the full-screen one) so muting after
   enabling is noticed on app open / return, not only at toggle. */
(function(){
 var TEXT167={
  'silent':'⚠️ الهاتف على الصامت أو الاهتزاز — قد لا يُسمَع الأذان. انقر هنا لفتح إعدادات الإشعارات',
  'dnd':'⚠️ وضع عدم الإزعاج مفعّل — قد لا يُسمَع الأذان. انقر هنا لفتح إعدادات الإشعارات',
  'ring-volume-zero':'⚠️ حجم صوت الرنين صفر — لن يُسمَع الأذان. انقر هنا لفتح الإعدادات',
  'alarm-volume-zero':'⚠️ حجم صوت المنبه صفر — لن يُسمَع منبه الفجر. انقر هنا لفتح الإعدادات',
  'adhan-volume-zero':'⚠️ حجم صوت الأذان داخل التطبيق صفر — ارفعه من إعدادات الأذان',
  'notifications-off':'⚠️ إشعارات التطبيق مقفولة — لن تظهر شاشة منبه الفجر. انقر هنا لفتح إعدادات الإشعارات',
  'channel-low':'⚠️ أهمية قناة إشعارات الأذان/الفجر منخفضة — قد لا تظهر شاشة المنبه. انقر هنا لرفعها من إعدادات الإشعارات'};
 var dismissed167='';
 function codes167(){
  try{
   if(!window.Android||!Android.soundWarningState)return '';
   var a=Android.soundWarningState(false)||'';
   var f=Android.soundWarningState(true)||'';
   var seen={},out=[];
   (a+','+f).split(',').forEach(function(c){
    c=c.trim();if(c&&TEXT167[c]&&!seen[c]){seen[c]=1;out.push(c)}});
   return out.join(',');
  }catch(e){return ''}
 }
 function render167(){
  try{
   var codes=codes167();
   var old=document.getElementById('soundWarn167');
   if(!codes||codes===dismissed167){if(old)old.remove();return}
   if(old&&old.getAttribute('data-codes')===codes)return;
   if(old)old.remove();
   var b=document.createElement('div');
   b.id='soundWarn167';b.setAttribute('data-codes',codes);
   b.style.cssText='position:fixed;left:12px;right:12px;'
    +'bottom:calc(84px + env(safe-area-inset-bottom,0px));'
    +'z-index:299;background:#3a2c07;color:#fff7e0;'
    +'border:1.5px solid #d9a441;border-radius:16px;'
    +'padding:12px 14px;display:flex;align-items:center;gap:10px;'
    +'box-shadow:0 8px 28px rgba(0,0,0,.45);cursor:pointer;'
    +'font-size:15px;line-height:1.55;text-align:right;'
    +'max-width:640px;margin:0 auto';
   var txt=document.createElement('div');
   txt.style.cssText='flex:1;min-width:0';
   txt.textContent=codes.split(',').map(function(c){
    return TEXT167[c]}).join(' ');
   var close=document.createElement('button');
   close.type='button';close.textContent='✕';
   close.setAttribute('aria-label','إغلاق التنبيه');
   close.style.cssText='flex:none;background:transparent;'
    +'color:#fff7e0;border:0;padding:8px 4px;'
    +'font-size:18px;cursor:pointer';
   b.appendChild(txt);b.appendChild(close);
   ['touchstart','touchend','pointerdown','pointerup']
    .forEach(function(ev){
     b.addEventListener(ev,function(e){e.stopPropagation()},
      {passive:true});});
   b.addEventListener('click',function(e){
    e.stopPropagation();
    if(e.target===close){dismissed167=codes;b.remove();return}
    try{if(Android.openNotificationSettings)
     Android.openNotificationSettings()}catch(_){}
   });
   document.body.appendChild(b);
  }catch(e){}
 }
 window.__soundWarn167=render167;
 if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',function(){
   setTimeout(render167,600)});
 else setTimeout(render167,600);
 document.addEventListener('visibilitychange',function(){
  if(!document.hidden)setTimeout(render167,300)});
 window.addEventListener('focus',function(){
  setTimeout(render167,300)});
})();
