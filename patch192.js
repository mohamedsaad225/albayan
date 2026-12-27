/* AlBayan v192 (Mohamed, 2026-12-25): raise the free-tasbeeh card
   to the very top of the tasbeeh section, clearly separated from
   the adhkar list, so swiping/scrolling down does not land him
   inside a dhikr by accident. A drag/scroll guard suppresses the
   click that a scroll gesture would otherwise fire on a card;
   a deliberate tap still opens normally. Local test only. */
(function(){
'use strict';
window.__bayanVersion=192;
try{APP_VER=192;}catch(e){}
function fix192(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v192')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v192');
  }
 }catch(e){}
}

var css=document.createElement('style');
css.textContent=
/* free card: first thing in the section, clear gap before adhkar */
'#dhikrList>.free191card{margin:0 0 34px!important;position:relative}'+
'#dhikrList>.free191card:after{content:"";position:absolute;left:6%;right:6%;'+
'bottom:-19px;height:1px;background:linear-gradient(90deg,transparent,'+
'rgba(201,162,39,.55),transparent)}'+
/* vertical scroll gestures belong to scrolling, not to card taps */
'#dhikrList .dhikrcard,#dhikrList .free191card{touch-action:pan-y}';
document.head.appendChild(css);

function raise192(){
 var list=document.getElementById('dhikrList');
 var card=document.getElementById('free191Card');
 if(!list||!card)return false;
 if(list.firstElementChild!==card)list.insertBefore(card,list.firstChild);
 return true;
}

/* Drag/scroll guard: if the finger travelled, the click that
   follows pointerup is the tail of a scroll, not a tap. */
var startX=0,startY=0,dragged=false,suppressUntil=0,scrolling=false,scrollTimer=null;
function guard192(){
 var list=document.getElementById('dhikrList');
 if(!list||list.__guard192)return;
 list.__guard192=true;
 function down(x,y){startX=x;startY=y;dragged=false;}
 function move(x,y){
  if(Math.abs(y-startY)>10||Math.abs(x-startX)>14)dragged=true;
 }
 function up(){
  if(dragged)suppressUntil=Date.now()+350;
  dragged=false;
 }
 list.addEventListener('pointerdown',function(e){down(e.clientX,e.clientY)},{passive:true});
 list.addEventListener('pointermove',function(e){move(e.clientX,e.clientY)},{passive:true});
 list.addEventListener('pointerup',up,{passive:true});
 list.addEventListener('pointercancel',up,{passive:true});
 list.addEventListener('touchstart',function(e){
  if(e.touches&&e.touches[0])down(e.touches[0].clientX,e.touches[0].clientY);
 },{passive:true});
 list.addEventListener('touchmove',function(e){
  if(e.touches&&e.touches[0])move(e.touches[0].clientX,e.touches[0].clientY);
 },{passive:true});
 list.addEventListener('touchend',up,{passive:true});
 list.addEventListener('touchcancel',up,{passive:true});
 list.addEventListener('scroll',function(){
  scrolling=true;
  if(scrollTimer)clearTimeout(scrollTimer);
  scrollTimer=setTimeout(function(){scrolling=false},180);
 },{passive:true});
 list.addEventListener('click',function(e){
  if(Date.now()<suppressUntil||scrolling){
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  }
 },true);
}
function build192(){raise192();guard192();}
if(!raise192()){
 document.addEventListener('DOMContentLoaded',build192);
 setTimeout(build192,600);
}else guard192();
/* drawDhikrList redraws only #dhikrCards, but keep the card pinned
   first even if something re-inserts content above it. */
[400,1200,2600].forEach(function(ms){setTimeout(function(){build192();fix192()},ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix192);
else fix192();
window.__v192={
 raise:raise192,
 state:function(){
  var list=document.getElementById('dhikrList');
  var card=document.getElementById('free191Card');
  var cards=document.getElementById('dhikrCards');
  return{first:!!(list&&card&&list.firstElementChild===card),
   gap:card&&cards?Math.round(cards.getBoundingClientRect().top-
    card.getBoundingClientRect().bottom):null,
   guard:!!(list&&list.__guard192)};
 }};
})();
