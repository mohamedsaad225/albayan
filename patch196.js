/* AlBayan v196 (Mohamed, 2026-12-25): free-tasbeeh polish —
   content lowered a bit more, bead ring enlarged with bigger
   beads, and all the words (title, «سبِّح بما شئت», count,
   cycle/target/total) sit inside the ring, lowered a little.
   Local test only, not published. */
(function(){
'use strict';
window.__bayanVersion=196;
try{APP_VER=196;}catch(e){}
function fix196(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v196')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v196');
  }
 }catch(e){}
}

var css=document.createElement('style');
css.textContent=
/* whole block a bit lower than v195 (46px -> 68px) */
'#freeTasbeeh191 .card{padding-top:68px!important;gap:8px}'+
/* bigger ring + bigger beads */
'#freeTasbeeh191 .free191ringwrap{--fr:min(348px,90vw);margin:6px auto 40px!important}'+
'#freeTasbeeh191 .free191bead{width:28px;height:28px;margin:-14px}'+
'#freeTasbeeh191 .free191bead.g{width:31px;height:31px;margin:-15.5px}'+
'#freeTasbeeh191 .free191string{inset:18px}'+
/* all words inside the ring, lowered a little */
'#freeTasbeeh191 .free191count{justify-content:center;padding-top:30px;gap:2px}'+
'#freeTasbeeh191 .free191count h2{margin:0;font-size:27px;line-height:1.35}'+
'#freeTasbeeh191 .free191sub{margin:0;font-size:19px;line-height:1.4;opacity:.92}'+
'#freeTasbeeh191 .free191num{font-size:76px;line-height:1.15;margin-top:4px}'+
'#freeTasbeeh191 .free191cycle{font-size:15.5px;line-height:1.5;max-width:78%}'+
/* wide screens keep the big ring */
'@media (min-width:900px){#freeTasbeeh191 .free191ringwrap{--fr:min(368px,80vw)}}'+
/* shorter portrait: still big, goal row clear of nav */
'@media (max-height:820px) and (min-height:641px){'+
'#freeTasbeeh191 .card{padding-top:52px!important}'+
'#freeTasbeeh191 .free191ringwrap{--fr:min(284px,82vw);margin-bottom:30px!important}'+
'#freeTasbeeh191 .free191count{padding-top:24px}'+
'#freeTasbeeh191 .free191count h2{font-size:24px}'+
'#freeTasbeeh191 .free191sub{font-size:17px}'+
'#freeTasbeeh191 .free191num{font-size:62px}'+
'#freeTasbeeh191 .free191cycle{font-size:14px}}'+
/* short screens */
'@media (max-height:640px) and (min-height:501px){'+
'#freeTasbeeh191 .card{padding-top:44px!important}'+
'#freeTasbeeh191 .free191ringwrap{--fr:min(232px,72vw);margin-bottom:28px!important}'+
'#freeTasbeeh191 .free191bead{width:22px;height:22px;margin:-11px}'+
'#freeTasbeeh191 .free191bead.g{width:25px;height:25px;margin:-12.5px}'+
'#freeTasbeeh191 .free191count{padding-top:18px}'+
'#freeTasbeeh191 .free191count h2{font-size:21px}'+
'#freeTasbeeh191 .free191sub{font-size:15px}'+
'#freeTasbeeh191 .free191num{font-size:48px}'+
'#freeTasbeeh191 .free191cycle{font-size:13px;max-width:82%}}'+
/* landscape / very short: compact, words stay inside the ring */
'@media (max-height:500px){'+
'#freeTasbeeh191 .card{padding-top:6px!important;gap:2px}'+
'#freeTasbeeh191 .card>button.ghost{padding:4px 12px;font-size:14px}'+
'.free195goal{margin-top:4px}.free195chip{padding:4px 8px;font-size:13px}'+
'#freeTasbeeh191 .card>p.big:last-of-type{display:none}'+
'#freeTasbeeh191 .free191ringwrap{--fr:min(148px,38vh);margin:0 auto 16px!important}'+
'#freeTasbeeh191 .free191bead{width:19px;height:19px;margin:-9.5px}'+
'#freeTasbeeh191 .free191bead.g{width:21px;height:21px;margin:-10.5px}'+
'#freeTasbeeh191 .free191count{padding-top:8px;gap:0}'+
'#freeTasbeeh191 .free191count h2{display:block!important;font-size:16px}'+
'#freeTasbeeh191 .free191sub{display:block!important;font-size:12px}'+
'#freeTasbeeh191 .free191num{font-size:32px;margin-top:0}'+
'#freeTasbeeh191 .free191cycle{font-size:11.5px;max-width:84%}}';
document.head.appendChild(css);

function build196(){
 var free=document.getElementById('freeTasbeeh191');
 if(!free)return false;
 var card=free.querySelector('.card');
 var count=free.querySelector('.free191count');
 if(!card||!count)return false;
 if(!count.querySelector('h2')){
  var h2=card.querySelector(':scope > h2');
  var sub=card.querySelector(':scope > p.big');
  var num=document.getElementById('free191Num');
  if(h2)count.insertBefore(h2,num);
  if(sub){sub.classList.add('free191sub');count.insertBefore(sub,num);}
 }
 return true;
}
[500,1300,2700,4200].forEach(function(ms){
 setTimeout(function(){build196();fix196()},ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',function(){build196();fix196()});
else{build196();fix196();}

window.__v196={
 state:function(){
  var card=document.querySelector('#freeTasbeeh191 .card');
  var wrap=document.getElementById('free191Wrap');
  var count=document.querySelector('#freeTasbeeh191 .free191count');
  var nav=document.querySelector('nav');
  var goal=document.getElementById('free195Goal');
  var wr=wrap?wrap.getBoundingClientRect():null;
  var nr=nav?nav.getBoundingClientRect():null;
  var gr=goal?goal.getBoundingClientRect():null;
  function inside(el){
   if(!el||!wr)return false;
   var r=el.getBoundingClientRect();
   return r.top>=wr.top-2&&r.bottom<=wr.bottom+2&&
          r.left>=wr.left-2&&r.right<=wr.right+2;
  }
  var h2=count?count.querySelector('h2'):null;
  var sub=count?count.querySelector('.free191sub'):null;
  var num=document.getElementById('free191Num');
  var cy=document.getElementById('free191Cycle');
  var bead=document.querySelector('#freeTasbeeh191 .free191bead');
  return{
   padTop:card?getComputedStyle(card).paddingTop:null,
   ringSize:wr?Math.round(wr.width):null,
   beadSize:bead?Math.round(bead.getBoundingClientRect().width):null,
   titleInside:inside(h2),subInside:inside(sub),
   numInside:inside(num),cycleInside:inside(cy),
   titleText:h2?h2.textContent:'',
   goalBottom:gr?Math.round(gr.bottom):null,
   navTop:nr?Math.round(nr.top):null,
   clearance:(gr&&nr)?Math.round(nr.top-gr.bottom):null};
 }};
})();
