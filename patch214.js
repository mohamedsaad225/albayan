/* v214 (Mohamed): kill the mini-player flicker for good.
   Root cause: patch212's 600ms sync un-hid #mini212 everywhere
   and patch213's 150ms enforce hid it again outside the library
   — the player flashed over mushaf/tasmee/azkar and the Fajr
   alarm, and its position was measured mid nav-transition so it
   could cover the bar inside the library.
   v214: visibility is a strict CSS gate on body state classes
   (in-audio + chosen + no overlay + no Fajr), which no periodic
   class toggle can override in either direction. State updates
   happen ONLY on real change: section switch, track choice,
   playback event, overlay open/close, Fajr ring/stop, resize.
   No interval here, and identical mini content is never
   re-rendered. Position derives from the nav bar's height, not
   its animated rect, with a clear 14px gap above it. */
(function(){
'use strict';
window.__bayanVersion=214;
try{APP_VER=214;}catch(e){}
try{if(window.__v194){__v194.version='1.0.111';__v194.versionCode=214;}}catch(e){}
try{
 var cd214=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cd214&&cd214.set&&cd214.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cd214.enumerable,
   get:function(){return cd214.get.call(this)},
   set:function(v){
    if(typeof v==='string')v=v.replace(/البيان v\d+/g,'البيان v214');
    cd214.set.call(this,v);
   }});
 }
}catch(e){}
function el(id){return document.getElementById(id)}

/* ---- strict CSS gate: periodic toggles cannot paint it ---- */
var st214=document.createElement('style');
st214.textContent=
 '#mini212{transition:none!important;animation:none!important;'
 +'left:10px!important;right:10px!important;width:auto!important;'
 +'inset-inline:10px!important;'
 +'bottom:calc(var(--navH214,64px) + 24px)!important}'
 +'body:not(.audio214) #mini212,'
 +'body:not(.chosen214) #mini212,'
 +'body.overlay214 #mini212,'
 +'body.fajr214 #mini212'
 +'{display:none!important;visibility:hidden!important;'
 +'pointer-events:none!important}'
 +'body.audio214.chosen214:not(.overlay214):not(.fajr214) #mini212'
 +'{display:flex!important;visibility:visible!important;'
 +'pointer-events:auto!important}';
document.head.appendChild(st214);

/* ---- never re-render identical mini content ---- */
try{
 var ih214=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 if(ih214&&ih214.set&&ih214.get){
  Object.defineProperty(Element.prototype,'innerHTML',{
   configurable:true,enumerable:ih214.enumerable,
   get:function(){return ih214.get.call(this)},
   set:function(v){
    if(this.id==='miniArt212'&&this.__last214===v)return;
    if(this.id==='miniArt212')this.__last214=v;
    ih214.set.call(this,v);
   }});
 }
 var tc214=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
 if(tc214&&tc214.set&&tc214.get){
  Object.defineProperty(Node.prototype,'textContent',{
   configurable:true,enumerable:tc214.enumerable,
   get:function(){return tc214.get.call(this)},
   set:function(v){
    if((this.id==='miniTitle212'||this.id==='miniRec212'
        ||this.id==='miniPlay212')&&this.__last214===v)return;
    if(this.id==='miniTitle212'||this.id==='miniRec212'
       ||this.id==='miniPlay212')this.__last214=v;
    tc214.set.call(this,v);
   }});
 }
}catch(e){}

/* ---- state: touched only when it really changes ---- */
var chosen214=false,last214='';
function nativeActive214(){
 if(window.Android&&Android.audioPlaybackState){
  try{return !!JSON.parse(Android.audioPlaybackState()||'{}').active}
  catch(e){return false}
 }
 var a=el('audio');
 return !!(a&&a.src&&!a.paused&&!a.ended);
}
function navHeight214(){
 var nav=document.querySelector('nav');
 if(!nav)return;
 var h=nav.offsetHeight||0;
 if(h)document.documentElement.style
  .setProperty('--navH214',h+'px');
}
function update214(checkNative){
 if(checkNative&&nativeActive214())chosen214=true;
 var sec=el('pg-audio');
 var inAudio=!!(sec&&!sec.classList.contains('hidden'));
 var f=el('full212'),q=el('queue212');
 var overlay=!!((f&&!f.classList.contains('hidden212'))
             ||(q&&!q.classList.contains('hidden212')));
 var fajr=!!(window.__fajrRing162||window.__trial124);
 var key=[inAudio,chosen214,overlay,fajr].join('|');
 if(key===last214)return; /* no change: no DOM touch, no repaint */
 last214=key;
 var b=document.body;
 b.classList.toggle('audio214',inAudio);
 b.classList.toggle('chosen214',chosen214);
 b.classList.toggle('overlay214',overlay);
 b.classList.toggle('fajr214',fajr);
 if(inAudio)navHeight214();
}

/* track choice (real user action) */
document.addEventListener('click',function(e){
 var t=e.target;
 if(!t||!t.closest)return;
 if(t.closest('[data-fav212],[data-dl212]'))return;
 if(t.closest('[data-track212]')||t.closest('#miniPlay212')
    ||t.closest('#play212')||t.closest('#miniNext212')
    ||t.closest('#miniPrev212')||t.closest('#next212')
    ||t.closest('#prev212')){
  chosen214=true;
  update214(false);
  /* after the click handlers run (full player may open) */
  setTimeout(function(){update214(false)},0);
 }
},true);

/* section switch: gate flips synchronously, before any paint */
var prevShow214=window.show;
if(typeof prevShow214==='function'){
 window.show=function(p){
  var dest=(p==='mushaf')?'reader':p;
  if(dest!=='audio')document.body.classList.remove('audio214');
  var r=prevShow214.apply(this,arguments);
  last214=''; /* force one recompute for the new section */
  update214(dest==='audio');
  return r;
 };
}

/* overlay / section class changes (microtask: still pre-paint) */
if(window.MutationObserver){
 var mo214=new MutationObserver(function(){update214(false)});
 ['pg-audio','full212','queue212'].forEach(function(id){
  var n=el(id);
  if(n)mo214.observe(n,{attributes:true,attributeFilter:['class']});
 });
}

/* playback + Fajr + viewport real-change events */
var audio214=el('audio');
if(audio214){
 audio214.addEventListener('play',function(){
  chosen214=true;update214(false);
 });
 ['pause','ended'].forEach(function(ev){
  audio214.addEventListener(ev,function(){update214(false)});
 });
}
['ring','testAlarm','cancelTrial','stopCam'].forEach(function(fn){
 if(typeof window[fn]!=='function')return;
 var prev=window[fn];
 window[fn]=function(){
  var r=prev.apply(this,arguments);
  last214='';update214(false);
  return r;
 };
});
window.addEventListener('resize',function(){
 navHeight214();last214='';update214(false);
});
window.addEventListener('orientationchange',function(){
 setTimeout(function(){navHeight214();last214='';update214(false)},250);
});
document.addEventListener('visibilitychange',function(){
 if(!document.hidden)update214(true);
});
window.addEventListener('focus',function(){update214(true)});

navHeight214();
update214(true);

window.__v214={
 state:function(){
  var mini=el('mini212'),nav=document.querySelector('nav');
  var mr=mini?mini.getBoundingClientRect():null;
  var nr=nav?nav.getBoundingClientRect():null;
  var cs=mini?getComputedStyle(mini):null;
  return{version:window.__bayanVersion,
   inAudio:document.body.classList.contains('audio214'),
   chosen:chosen214,
   overlay:document.body.classList.contains('overlay214'),
   fajr:document.body.classList.contains('fajr214'),
   display:cs?cs.display:null,
   miniVisible:!!(cs&&cs.display!=='none'
     &&cs.visibility!=='hidden'),
   gap:(mr&&nr&&cs&&cs.display!=='none')
     ?Math.round(nr.top-mr.bottom):null,
   miniLeft:mr?Math.round(mr.left):null,
   navLeft:nr?Math.round(nr.left):null,
   miniRight:mr?Math.round(mr.right):null,
   navRight:nr?Math.round(nr.right):null};
 },
 update:update214
};
})();
