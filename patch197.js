/* AlBayan v197 (Mohamed, 2026-12-25): free-tasbeeh cleanup —
   «مسبحة حرة» is the page title at top under the back button,
   ring lowered a bit with only the number inside; «سبِّح بما
   شئت» removed entirely; cycle/target/total line below the ring;
   whole block lowered a little more. Local test only. */
(function(){
'use strict';
window.__bayanVersion=197;
try{APP_VER=197;}catch(e){}
function fix197(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v197')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v197');
  }
 }catch(e){}
}

var css=document.createElement('style');
css.textContent=
/* whole block a little lower than v196 */
'#freeTasbeeh191 .card{padding-top:84px!important;gap:6px}'+
'#freeTasbeeh191 .free191ringwrap{margin:4px auto 14px!important}'+
/* inside the ring: title + number only, centred */
'#freeTasbeeh191 .free191count{justify-content:center;padding-top:0;gap:0}'+
'#freeTasbeeh191 .card>h2.free197title{margin:6px 0 2px;font-size:30px;line-height:1.35;text-align:center}'+
'#freeTasbeeh191 .free191num{font-size:92px;line-height:1.1;margin-top:0}'+
/* below the ring: subtitle + cycle line */
'#freeTasbeeh191 .free197below{margin:2px 0 0;text-align:center}'+
'#freeTasbeeh191 .free191sub{display:none!important}'+
'#freeTasbeeh191 .free197below .free191cycle{margin:2px auto 0;font-size:16px;line-height:1.5;max-width:92%}'+
'@media (max-height:820px) and (min-height:641px){'+
'#freeTasbeeh191 .card{padding-top:64px!important}'+
'#freeTasbeeh191 .free191ringwrap{margin-bottom:10px!important}'+
'#freeTasbeeh191 .card>h2.free197title{font-size:27px}'+
'#freeTasbeeh191 .free191num{font-size:68px}'+

'#freeTasbeeh191 .free197below .free191cycle{font-size:15px}}'+
'@media (max-height:640px) and (min-height:501px){'+
'#freeTasbeeh191 .card{padding-top:52px!important}'+
'#freeTasbeeh191 .free191ringwrap{margin-bottom:8px!important}'+
'#freeTasbeeh191 .card>h2.free197title{font-size:24px}'+
'#freeTasbeeh191 .free191num{font-size:54px}'+

'#freeTasbeeh191 .free197below .free191cycle{font-size:13.5px}}'+
/* landscape / very short: compact, text still below the ring */
'@media (max-height:500px){'+
'#freeTasbeeh191 .card{padding-top:2px!important;gap:1px}'+
'#freeTasbeeh191 .free191ringwrap{--fr:min(116px,29vh);margin-bottom:4px!important}'+
'#freeTasbeeh191 .free191count{padding-top:0;gap:0}'+
'#freeTasbeeh191 .card>h2.free197title{font-size:18px;margin:2px 0 0}'+
'#freeTasbeeh191 .free191num{font-size:28px}'+

'#freeTasbeeh191 .free197below .free191cycle{font-size:12px}}';
document.head.appendChild(css);

function build197(){
 var free=document.getElementById('freeTasbeeh191');
 if(!free)return false;
 var card=free.querySelector('.card');
 var wrap=document.getElementById('free191Wrap');
 var count=free.querySelector('.free191count');
 if(!card||!wrap||!count)return false;
 var sub=count.querySelector('.free191sub')||
         card.querySelector(':scope > p.big');
 var h2=count.querySelector('h2')||card.querySelector(':scope > h2');
 if(h2){
  h2.classList.add('free197title');
  var back=card.querySelector(':scope > button.ghost');
  if(back&&back.nextSibling!==h2)card.insertBefore(h2,back.nextSibling);
 }
 var cy=document.getElementById('free191Cycle');
 var below=card.querySelector('.free197below');
 if(!below){
  below=document.createElement('div');
  below.className='free197below';
  if(wrap.nextSibling)card.insertBefore(below,wrap.nextSibling);
  else card.appendChild(below);
 }
 if(sub&&sub.parentNode)sub.parentNode.removeChild(sub);
 if(cy)below.appendChild(cy);
 return true;
}
[500,1300,2700,4200].forEach(function(ms){
 setTimeout(function(){build197();fix197()},ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',function(){build197();fix197()});
else{build197();fix197();}

window.__v197={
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
  function belowRing(el){
   if(!el||!wr)return false;
   return el.getBoundingClientRect().top>=wr.bottom-2;
  }
  var h2=document.querySelector('#freeTasbeeh191 .card>h2.free197title');
  var sub=document.querySelector('#freeTasbeeh191 .free191sub');
  var num=document.getElementById('free191Num');
  var cy=document.getElementById('free191Cycle');
  return{
   padTop:card?getComputedStyle(card).paddingTop:null,
   ringSize:wr?Math.round(wr.width):null,
   titleAboveRing:!!(h2&&wr&&h2.getBoundingClientRect().bottom<=wr.top+2),numInside:inside(num),
   subGone:!sub,cycleBelow:belowRing(cy),
   subInside:inside(sub),cycleInside:inside(cy),
   insideChildren:count?count.children.length:0,
   goalBottom:gr?Math.round(gr.bottom):null,
   navTop:nr?Math.round(nr.top):null,
   clearance:(gr&&nr)?Math.round(nr.top-gr.bottom):null};
 }};
})();
