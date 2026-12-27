/* AlBayan v193 (Mohamed clarification, 2026-12-25): the tasbeeh
   section title/list comes first, then the free-tasbeeh card,
   then the adhkar. Inside the free counter page, raise the bead
   ring and count toward the top, well clear of the bottom nav,
   so a tap near the bottom does not land on another tab.
   Scroll guard from v192 kept. Local test only. */
(function(){
'use strict';
window.__bayanVersion=193;
try{APP_VER=193;}catch(e){}
function fix193(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v193')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v193');
  }
 }catch(e){}
}

var css=document.createElement('style');
css.textContent=
/* list order: section title, free card, adhkar (normal spacing) */
'#dhikrList>.free191card{margin:10px 0 14px!important}'+
'#dhikrList>.free191card:after{content:none!important}'+
/* counter page: content anchored to the top, clear of bottom nav */
'#freeTasbeeh191{padding-bottom:118px;box-sizing:border-box}'+
'#freeTasbeeh191 .card{justify-content:flex-start!important;'+
'padding-top:6px!important;padding-bottom:10px!important;gap:4px!important}'+
'#freeTasbeeh191 .free191ringwrap{--fr:min(272px,74vw);margin:2px auto 34px!important}'+
'#freeTasbeeh191 h2{margin:0!important}'+
'#freeTasbeeh191 .big{margin:2px 0!important}'+
'@media (max-height:640px){#freeTasbeeh191 .free191ringwrap{--fr:min(164px,50vw);'+
'margin-bottom:28px!important}#freeTasbeeh191 .free191num{font-size:44px}'+
'#freeTasbeeh191 .big{font-size:16px}}';
document.head.appendChild(css);

function order193(){
 var list=document.getElementById('dhikrList');
 var card=document.getElementById('free191Card');
 var cards=document.getElementById('dhikrCards');
 if(!list||!card||!cards)return false;
 /* title card = the section header card (contains the h2 المسبحة) */
 var title=null;
 for(var i=0;i<list.children.length;i++){
  var el=list.children[i];
  if(el!==card&&el!==cards&&el.querySelector&&el.querySelector('h2')){
   title=el;break;
  }
 }
 if(title&&list.firstElementChild!==title)
  list.insertBefore(title,list.firstChild);
 if(card.nextElementSibling!==cards)
  list.insertBefore(card,cards);
 return true;
}

/* Tap safety: taps in the bottom nav zone never count. */
function tapGuard193(){
 var free=document.getElementById('freeTasbeeh191');
 if(!free||free.__guard193)return;
 free.__guard193=true;
 free.addEventListener('click',function(e){
  var nav=document.querySelector('nav');
  var navH=nav?nav.getBoundingClientRect().height:76;
  if(e.clientY>window.innerHeight-navH-8&&
     !(e.target.closest&&e.target.closest('button'))){
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  }
 },true);
}
function build193(){order193();tapGuard193();}
/* run after v192's own timers so its raise does not win */
[500,1300,2700,4200].forEach(function(ms){
 setTimeout(function(){build193();fix193()},ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',function(){build193();fix193()});
else{build193();fix193();}
window.__v193={
 order:order193,
 state:function(){
  var list=document.getElementById('dhikrList');
  var card=document.getElementById('free191Card');
  var cards=document.getElementById('dhikrCards');
  var title=list?list.firstElementChild:null;
  var ring=document.getElementById('free191Wrap');
  var nav=document.querySelector('nav');
  var rr=ring?ring.getBoundingClientRect():null;
  var nr=nav?nav.getBoundingClientRect():null;
  return{
   titleFirst:!!(title&&title!==card&&title.querySelector&&title.querySelector('h2')),
   freeSecond:!!(card&&cards&&card.nextElementSibling===cards),
   guard192:!!(list&&list.__guard192),
   tapGuard:!!(document.getElementById('freeTasbeeh191')||{}).__guard193,
   ringBottom:rr?Math.round(rr.bottom):null,
   navTop:nr?Math.round(nr.top):null,
   clearance:(rr&&nr)?Math.round(nr.top-rr.bottom):null};
 }};
})();
