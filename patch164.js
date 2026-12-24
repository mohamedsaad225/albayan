/* AlBayan v164 (2026-12-24): Mohamed tapped the Fajr-alarm
   full-screen-intent warning and nothing happened - it was an
   Android Toast, and a Toast is not clickable at all. The
   warning is now an in-app banner: tapping it (or its «منح
   الإذن» button) opens the system full-screen-intent toggle
   directly via Bridge.openFullScreenIntentSettings(), which
   itself falls back to the app-details settings screen if the
   specific toggle cannot be opened. The banner stays up after
   the tap, so returning from settings still-denied leaves a
   working retry (and an explicit ✕ to dismiss); it removes
   itself once the permission is actually granted. */
(function(){
'use strict';
window.__bayanVersion=164;
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v164');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels164(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v164')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v164');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels164);
else fixVersionLabels164();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels164,ms)});
['__v163','__v162','__v161','__v160','__v159','__v158','__v157',
 '__v156','__v155','__v154','__v153','__v152','__v151','__v150',
 '__v149','__v148','__v147','__v146','__v140'].forEach(function(k){
  if(window[k])window[k].version=164;
 });

/* ---- clickable full-screen-intent warning banner ---- */
var BANNER_ID='fsWarn164';
function bannerEl(){return document.getElementById(BANNER_ID)}
function hideFullScreenWarn164(){
 var b=bannerEl();if(b)b.remove();return true;
}
function openFullScreenSettings164(){
 try{
  if(window.Android&&Android.openFullScreenIntentSettings){
   Android.openFullScreenIntentSettings();return true;}
 }catch(e){}
 /* No native bridge (web) or it threw: say where the toggle
    lives instead of failing silently like the old Toast. */
 try{
  var t=document.querySelector('#'+BANNER_ID+' .fsw164-text');
  if(t)t.textContent='⚠️ منبه الفجر مفعّل لكن إذن «الإشعارات '
   +'بملء الشاشة» غير ممنوح — لن يوقظ الشاشة وقت الفجر. '
   +'فعّله من إعدادات التطبيق في إعدادات الجهاز';
 }catch(e){}
 return false;
}
function showFullScreenWarn164(){
 try{
  if(!document.body)return false; /* route queue retries */
  if(bannerEl())return true;      /* never stack two banners */
  var b=document.createElement('div');
  b.id=BANNER_ID;
  b.setAttribute('dir','rtl');
  b.setAttribute('role','alert');
  b.style.cssText='position:fixed;left:12px;right:12px;'
   +'bottom:calc(84px + env(safe-area-inset-bottom,0px));'
   +'z-index:300;background:#3a2c07;color:#fff7e0;'
   +'border:1.5px solid #d9a441;border-radius:16px;'
   +'padding:12px 14px;display:flex;align-items:center;gap:10px;'
   +'box-shadow:0 8px 28px rgba(0,0,0,.45);cursor:pointer;'
   +'font-size:15px;line-height:1.55;text-align:right;'
   +'max-width:640px;margin:0 auto';
  var txt=document.createElement('div');
  txt.className='fsw164-text';
  txt.style.cssText='flex:1;min-width:0';
  txt.textContent='⚠️ منبه الفجر مفعّل لكن إذن «الإشعارات '
   +'بملء الشاشة» غير ممنوح — لن يوقظ الشاشة وقت الفجر. '
   +'انقر هنا لمنح الإذن';
  var btn=document.createElement('button');
  btn.type='button';btn.className='fsw164-open';
  btn.textContent='منح الإذن';
  btn.style.cssText='flex:none;background:#d9a441;color:#241a02;'
   +'border:0;border-radius:12px;padding:10px 14px;'
   +'font-size:15px;font-weight:700;cursor:pointer';
  var close=document.createElement('button');
  close.type='button';close.className='fsw164-close';
  close.textContent='✕';
  close.setAttribute('aria-label','إغلاق التنبيه');
  close.style.cssText='flex:none;background:transparent;'
   +'color:#fff7e0;border:0;padding:8px 4px;'
   +'font-size:18px;cursor:pointer';
  b.appendChild(txt);b.appendChild(btn);b.appendChild(close);
  /* A tap anywhere on the banner (text or button) opens the
     permission settings; only ✕ dismisses. Touch/pointer
     events stop here so the mushaf flip/pinch handlers under
     the banner never see the tap. The banner is NOT removed
     on open: if he returns still-denied it is still there to
     tap again or dismiss. */
  ['touchstart','touchend','pointerdown','pointerup']
   .forEach(function(ev){
    b.addEventListener(ev,function(e){e.stopPropagation()},
     {passive:true});
   });
  b.addEventListener('click',function(e){
   e.stopPropagation();
   if(e.target===close){hideFullScreenWarn164();return;}
   openFullScreenSettings164();
  });
  document.body.appendChild(b);
  return true;
 }catch(e){return false}
}
/* Granted while away in settings: on return the banner must
   not linger. Native onResume also dispatches the hide. */
function recheckFullScreen164(){
 try{
  if(bannerEl()&&window.Android&&
     Android.fullScreenIntentAllowed&&
     Android.fullScreenIntentAllowed())
   hideFullScreenWarn164();
 }catch(e){}
}
document.addEventListener('visibilitychange',function(){
 if(!document.hidden)recheckFullScreen164();});
window.addEventListener('focus',recheckFullScreen164);

/* ---- hadith scroll (Mohamed: «الرول ف الاحاديث مش شغال») ----
   Entering أحاديث straight from azkar home left the 'azhome'
   class on #azkarBox: the box became the scroller, the hadith
   card stretched to its full content height, and the card's
   overscroll-behavior:contain swallowed the gesture without
   scrolling anything - list, search results and sharh alike,
   and «عرض المزيد» was unreachable. drawHadithFull (patch157)
   never removed the class the way the normal azkar draw does.
   Remove it on every hadith draw, and guard in CSS so no
   sub-list card can ever trap the gesture under azhome again
   (dua-of-the-day is not a .card, so home is unaffected). */
try{
 var css164=document.createElement('style');css164.id='v164css';
 css164.textContent='#azkarBox.azhome>.card{overflow-y:visible!important;'
  +'overscroll-behavior:auto!important}';
 document.body.appendChild(css164);
}catch(e){}
try{
 var prevDrawHadith164=window.drawHadithFull;
 if(typeof prevDrawHadith164==='function'){
  window.drawHadithFull=function(){
   var box=document.getElementById('azkarBox');
   if(box)box.classList.remove('azhome');
   var r=prevDrawHadith164.apply(this,arguments);
   box=document.getElementById('azkarBox');
   if(box)box.classList.remove('azhome');
   return r;
  };
 }
}catch(e){}

/* ---- tasmee3 heard text glued (Mohamed, Al-Fatiha) ----
   Native readable() returns each ayah as ONE glued token
   («الحمدللهربالعالمين»): the «سمعناك تقول» strip showed it
   spaceless, patch140's per-word alignment glued the wrong
   spoken text onto words (العالمين red though said right),
   and patch157's heard gate rejected every event from the
   third segment on, freezing the session after ayah 2.
   Segment glued tokens against the session range's expected
   words BEFORE any downstream layer sees them. Slices are
   the heard text itself (verbatim), only spaces are added;
   a one-letter-off word (عليكم for عليهم) still segments as
   heard, so the error stays visible and judged. */
function normChar164(c){
 if(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/.test(c))return '';
 if('إأآٱ'.indexOf(c)>=0)return 'ا';
 if(c==='ى')return 'ي';if(c==='ة')return 'ه';
 if(c==='ؤ')return 'و';if(c==='ئ')return 'ي';
 return /[\u0621-\u064A]/.test(c)?c:'';
}
function norm164(t){
 var out='';t=String(t||'');
 for(var i=0;i<t.length;i++)out+=normChar164(t[i]);
 return out;
}
var expCache164={key:'',byFirst:null,set:null};
function expected164(){
 var ts=null;
 try{ts=(typeof TS!=='undefined'&&TS)?TS:null}catch(e){}
 if(!ts||typeof tasmeeWords!=='function')return null;
 var key=ts.s+'|'+ts.from+'|'+ts.to;
 if(expCache164.key===key)return expCache164;
 var set={},byFirst={};
 for(var ai=ts.from;ai<=ts.to;ai++){
  tasmeeWords(ai).forEach(function(w){
   var n=norm164(w);
   if(n.length>=2&&!set[n]){
    set[n]=1;
    (byFirst[n[0]]=byFirst[n[0]]||[]).push(n);
   }
  });
 }
 expCache164={key:key,byFirst:byFirst,set:set};
 return expCache164;
}
function edit1_164(a,b){
 /* true if edit distance <=1 */
 var la=a.length,lb=b.length;
 if(Math.abs(la-lb)>1)return false;
 var i=0,j=0,diff=0;
 while(i<la&&j<lb){
  if(a[i]===b[j]){i++;j++;continue}
  if(++diff>1)return false;
  if(la>lb)i++;else if(lb>la)j++;else{i++;j++}
 }
 return diff+(la-i)+(lb-j)<=1;
}
function segmentToken164(tok,exp){
 /* map normalized index -> original index */
 var norm='',map=[];
 for(var i=0;i<tok.length;i++){
  var c=normChar164(tok[i]);
  if(c){norm+=c;map.push(i)}
 }
 if(norm.length<6||exp.set[norm])return tok;
 var n=norm.length,dp=new Array(n+1);
 dp[0]={cov:0,pieces:0,prev:-1};
 for(var pos=0;pos<n;pos++){
  if(!dp[pos])continue;
  var cands=exp.byFirst[norm[pos]]||[];
  for(var ci=0;ci<cands.length;ci++){
   var w=cands[ci];
   for(var len=w.length-1;len<=w.length+1;len++){
    if(len<2||pos+len>n)continue;
    var sub=norm.slice(pos,pos+len);
    /* fuzzy slice at least 3 letters: a 2-letter fuzzy match
       (ول for ولا) stole the alif of الضالين - ولاالضالين
       segmented as ول االضالين. Exact matches also score a
       bonus so an exact split always beats a fuzzy one. */
    /* v165 exact-only, except dagger-alif spelling (العلمين
       in mushaf norm vs العالمين heard): equal once ا dropped.
       Never fuzzy-mangle heard text. */
    if(sub!==w&&sub.replace(/ا/g,'')!==w.replace(/ا/g,''))continue;
    var cand={cov:dp[pos].cov+len+(sub===w?0.5:0),
     pieces:dp[pos].pieces+1,prev:pos};
    var cur=dp[pos+len];
    if(!cur||cand.cov>cur.cov||
       (cand.cov===cur.cov&&cand.pieces<cur.pieces))
     dp[pos+len]=cand;
   }
  }
  /* skip one heard char (error) at a coverage cost */
  var skip={cov:dp[pos].cov,pieces:dp[pos].pieces,prev:pos,skip:true};
  if(!dp[pos+1]||skip.cov>dp[pos+1].cov)dp[pos+1]=skip;
 }
 if(!dp[n]||dp[n].cov<n-1||dp[n].pieces<2)return tok;
 var cuts=[],at=n;
 while(at>0){var prev=dp[at].prev;if(prev<0)break;
  if(!dp[at].skip||at-prev>1)cuts.push([prev,at]);
  at=prev;}
 cuts.reverse();
 if(cuts.length<2)return tok;
 return cuts.map(function(cut){
  var start=map[cut[0]];
  var end=(cut[1]<n)?map[cut[1]]:tok.length;
  return tok.slice(start,end);
 }).join(' ');
}
function segmentHeard164(text){
 try{
  if(!text||typeof text!=='string')return text;
  var exp=expected164();if(!exp)return text;
  return text.split(/\s+/).filter(Boolean).map(function(tok){
   return segmentToken164(tok,exp);
  }).join(' ');
 }catch(e){return text}
}
try{
 if(typeof window.onGoldenProgress==='function'){
  var prevProgress164=window.onGoldenProgress;
  window.onGoldenProgress=function(data){
   try{
    if(data){
     ['heardReadable','heardFinalsReadable','heardLiveReadable']
      .forEach(function(k){
       if(typeof data[k]==='string'&&data[k])
        data[k]=segmentHeard164(data[k]);
      });
    }
   }catch(e){}
   return prevProgress164.apply(this,arguments);
  };
 }
}catch(e){}
/* a glued spoken blob must never downgrade a word the engine
   judged CORRECT/HARAKAT to red: if spoken contains the
   expected word or is far longer than it, keep the engine
   verdict (the segmentation above normally prevents this;
   this is the belt to its braces). */
try{
 if(typeof window.adjustGoldenWord==='function'){
  var prevAdjust164=window.adjustGoldenWord;
  window.adjustGoldenWord=function(w){
   var before=w?w.s:'';
   var r=prevAdjust164(w);
   try{
    if(w&&w.s==='WRONG'&&(before==='CORRECT'||before==='HARAKAT')&&
       w.spoken&&w.t){
     var sp=norm164(w.spoken),ex=norm164(w.t);
     if(ex&&(sp.indexOf(ex)>=0||sp.length>ex.length+3))
      w.s=before;
    }
   }catch(e){}
   return r;
  };
 }
}catch(e){}

/* ---- ayah tafsir sheet hang (Mohamed: «شغال بس بيعلق») ----
   Two long-press handlers (patch140 480ms + index 500ms)
   both opened the sheet: ayahTap ran twice, modal DOM built
   twice, vibrate twice. Dedupe same ayah within 800ms.
   Word-meaning chips are built at open (the old 1.2s
   interval rewrote the open sheet = layout hitch). No
   backdrop blur over the heavy mushaf page, sheet rises in
   .25s. (The 1s prayer clock stays: with the watchers on
   added-nodes only it no longer feeds a body-wide walk.) */
try{
 var css164b=document.createElement('style');css164b.id='v164css2';
 css164b.textContent='.modal{backdrop-filter:none!important;'
  +'-webkit-backdrop-filter:none!important}'
  +'.modal>div{animation-duration:.25s!important}';
 document.body.appendChild(css164b);
}catch(e){}
try{
 if(typeof window.ayahTap==='function'){
  var prevAyahTap164=window.ayahTap,lastAyah164='',lastAyahAt164=0;
  window.ayahTap=function(n,i){
   var key=n+':'+i,now=Date.now();
   var modal=document.getElementById('modal');
   if(key===lastAyah164&&now-lastAyahAt164<800&&
      modal&&!modal.classList.contains('hidden'))
    return; /* second long-press handler: already open */
   lastAyah164=key;lastAyahAt164=now;
   var r=prevAyahTap164.apply(this,arguments);
   try{
    document.querySelectorAll('#modalBody p').forEach(function(p){
     if(p.textContent.indexOf(' = ')>0&&
        p.innerHTML.indexOf('<br>')>=0&&
        !p.classList.contains('wmgrid')){
      p.innerHTML=p.innerHTML.split('<br>').map(function(x){
       var k=x.indexOf('=');
       return k<0?'':'<span class="wm"><b>'+x.slice(0,k).trim()
        +'</b><span>'+x.slice(k+1).trim()+'</span></span>';
      }).join('');
      p.classList.add('wmgrid');
     }
    });
   }catch(e){}
   return r;
  };
 }
}catch(e){}
window.__fullScreenWarn164=showFullScreenWarn164;
window.__fullScreenWarnHide164=hideFullScreenWarn164;
window.__v164={version:164,
 showFullScreenWarn:showFullScreenWarn164,
 hideFullScreenWarn:hideFullScreenWarn164,
 openFullScreenSettings:openFullScreenSettings164,
 bannerVisible:function(){return !!bannerEl()},
 segmentHeard:segmentHeard164};
})();
