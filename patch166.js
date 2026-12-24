/* AlBayan v166 (2026-12-24): Mohamed: «الضغطة المطولة ما
   بتفتحش التفسير» on his real device (v165).
   Why the old handlers missed on a real finger, although a
   clean synthetic hold worked headless:
   1) both old timers (index 500ms, patch140 480ms) cancelled
      on >12px of finger drift - a real finger on glass drifts
      more than that while holding;
   2) in vertical-scroll / enlarged-font mode the browser
      takes the gesture over for scrolling and fires
      touchcancel before the timer, killing the press;
   3) Android's native long-press fires contextmenu, which
      nothing listened to;
   4) a press landing in the gap between words (or on line
      padding) has no .ayah ancestor, so nothing armed.
   Fix: one robust handler - 420ms, 30px drift tolerance
   (a real flip/scroll drag passes that quickly and still
   cancels), touch/pointer cancel after a genuine hold still
   opens, contextmenu on the page opens, gap presses resolve
   to the nearest word in the line, and the pressed word is
   highlighted while holding so he can see it register.
   Single tap behaviour, flip, scroll, pinch unchanged. */
(function(){
'use strict';
window.__bayanVersion=166;
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v166');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels166(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v166')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v166');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels166);
else fixVersionLabels166();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels166,ms)});
['__v164','__v163','__v162','__v161','__v160','__v159','__v158',
 '__v157','__v156','__v155','__v154','__v153','__v152','__v151',
 '__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){if(window[k])window[k].version=166;});

/* ---------- robust long-press ayah -> tafsir ---------- */
var HOLD_MS=420,DRIFT=30;
var press=null; /* {s,i,x,y,t0,timer,hlTimer,el,fired} */
function readerVisible(){
 var r=document.getElementById('pg-reader');
 return r&&!r.classList.contains('hidden');
}
function infoFromEl(a){
 if(!a)return null;
 var m=(a.id||'').match(/v?ay(\d+)_(\d+)/);
 if(m)return{s:+m[1],i:+m[2]-1,el:a};
 var oc=a.getAttribute&&a.getAttribute('onclick');
 if(oc){var m2=oc.match(/ayahTap\((\d+)\s*,\s*(\d+)\)/);
  if(m2)return{s:+m2[1],i:+m2[2],el:a};}
 return null;
}
function ayahAt(target,x,y){
 if(!target||!target.closest)return null;
 if(target.closest('#rollbar,.modal,nav,button,input,select,textarea,a'))
  return null;
 var a=target.closest('#pg-reader .ayah');
 var info=infoFromEl(a);
 if(info)return info;
 /* gap between words / line padding: nearest word in the line */
 var line=target.closest('#pg-reader .mline');
 if(line){
  var best=null,bd=1e18;
  line.querySelectorAll('.mw.ayah').forEach(function(w){
   var r=w.getBoundingClientRect();
   var cx=r.left+r.width/2,cy=r.top+r.height/2;
   var d=(cx-x)*(cx-x)+(cy-y)*(cy-y);
   if(d<bd){bd=d;best=w;}
  });
  return infoFromEl(best);
 }
 /* page body padding: element under the finger */
 if(x!=null&&document.elementFromPoint){
  var e=document.elementFromPoint(x,y);
  if(e&&e!==target)return ayahAt(e,x,y);
 }
 return null;
}
function clearPress(){
 if(!press)return;
 if(press.timer)clearTimeout(press.timer);
 if(press.hlTimer)clearTimeout(press.hlTimer);
 if(press.el)press.el.classList.remove('lp166');
 press=null;
}
function firePress(){
 if(!press||press.fired)return;
 if(!readerVisible()){clearPress();return;}
 press.fired=true;
 var s=press.s,i=press.i;
 if(press.el)press.el.classList.remove('lp166');
 /* swallow the click that follows release */
 var stop=function(ev){
  ev.preventDefault();ev.stopPropagation();
  ev.stopImmediatePropagation();
  document.removeEventListener('click',stop,true);
 };
 document.addEventListener('click',stop,true);
 setTimeout(function(){
  document.removeEventListener('click',stop,true);
 },900);
 if(typeof window.ayahTap==='function'){
  window.ayahTap(s,i);
  if(navigator.vibrate)navigator.vibrate(25);
 }
}
function armPress(target,x,y){
 clearPress();
 if(!readerVisible())return;
 var info=ayahAt(target,x,y);
 if(!info)return;
 press={s:info.s,i:info.i,x:x,y:y,t0:Date.now(),el:info.el,
        fired:false,timer:null,hlTimer:null};
 press.hlTimer=setTimeout(function(){
  if(press&&press.el)press.el.classList.add('lp166');
 },140);
 press.timer=setTimeout(firePress,HOLD_MS);
}
function movePress(x,y){
 if(!press||press.fired)return;
 var dx=x-press.x,dy=y-press.y;
 press.drift=Math.sqrt(dx*dx+dy*dy);
 if(press.drift>DRIFT)clearPress(); /* flip/scroll drag */
}
function endPress(cancelled){
 if(!press)return;
 /* browser took the gesture (scroll takeover fires
    pointercancel on the first small move, ~200ms into a
    hold) or native long-press cancelled the touch: a
    genuine hold with small drift still opens. A decisive
    scroll/flip drag drifts past 22px and never opens. */
 if(cancelled&&!press.fired&&Date.now()-press.t0>=180&&
    (press.drift||0)<=22)
  firePress();
 clearPress();
}
try{
 var css=document.createElement('style');css.id='v166css';
 css.textContent='.lp166{background:rgba(232,199,102,.35)!important;'
  +'border-radius:8px;transition:background .15s}';
 document.head.appendChild(css);
}catch(e){}
/* touch path (capture so no page handler can starve it) */
document.addEventListener('touchstart',function(e){
 if(e.touches.length!==1){clearPress();return;}
 armPress(e.target,e.touches[0].clientX,e.touches[0].clientY);
},{passive:true,capture:true});
document.addEventListener('touchmove',function(e){
 if(e.touches.length===1)
  movePress(e.touches[0].clientX,e.touches[0].clientY);
},{passive:true,capture:true});
document.addEventListener('touchend',function(){endPress(false);},
 {passive:true,capture:true});
document.addEventListener('touchcancel',function(){endPress(true);},
 {passive:true,capture:true});
/* pointer path: some WebViews deliver pointercancel instead */
document.addEventListener('pointerdown',function(e){
 if(e.pointerType==='mouse'&&e.button!==0)return;
 if(!press)armPress(e.target,e.clientX,e.clientY);
},{passive:true,capture:true});
document.addEventListener('pointermove',function(e){
 movePress(e.clientX,e.clientY);
},{passive:true,capture:true});
document.addEventListener('pointerup',function(){endPress(false);},
 {passive:true,capture:true});
document.addEventListener('pointercancel',function(){endPress(true);},
 {passive:true,capture:true});
/* Android native long-press: contextmenu on the page = open */
document.addEventListener('contextmenu',function(e){
 if(!readerVisible())return;
 var info=ayahAt(e.target,e.clientX,e.clientY);
 if(!info)return;
 e.preventDefault();
 if(press&&press.s===info.s&&press.i===info.i){firePress();clearPress();}
 else{
  press={s:info.s,i:info.i,x:e.clientX,y:e.clientY,
         t0:Date.now()-HOLD_MS,el:info.el,fired:false,
         timer:null,hlTimer:null};
  firePress();clearPress();
 }
},true);
window.__v166={version:166,ayahAt:ayahAt,
 pressState:function(){return press?{s:press.s,i:press.i,
  fired:press.fired,held:Date.now()-press.t0}:null}};
})();
