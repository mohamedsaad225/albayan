/* AlBayan v198 (Mohamed, 2026-12-25): free-tasbeeh order —
   back button, title «مسبحة حرة», ring (number only inside),
   reset «تصفير», then cycle/target/total line below reset,
   then ONE typed target box + «تعيين» (preset 33/100/1000
   chips removed). Target still persisted/applied as before.
   Local test only, not published. */
(function(){
'use strict';
window.__bayanVersion=198;
try{APP_VER=198;}catch(e){}
function fix198(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v198')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v198');
  }
 }catch(e){}
}

var css=document.createElement('style');
css.textContent=
/* cycle line now sits below the reset button */
'#freeTasbeeh191 .free197below{margin:8px 0 0;text-align:center}'+
'#freeTasbeeh191 .free197below .free191cycle{margin:0 auto;font-size:16px;line-height:1.5;max-width:92%}'+
/* single typed target box, a bit wider since chips are gone */
'#freeTasbeeh191 .free195goal{margin-top:10px;gap:7px}'+
'#freeTasbeeh191 .free195goal input{width:110px;padding:8px 8px;font-size:16px}'+
'@media (max-height:820px) and (min-height:641px){'+
'#freeTasbeeh191 .free197below .free191cycle{font-size:15px}}'+
'@media (max-height:640px) and (min-height:501px){'+
'#freeTasbeeh191 .free197below{margin-top:6px}'+
'#freeTasbeeh191 .free197below .free191cycle{font-size:13.5px}'+
'#freeTasbeeh191 .free195goal{margin-top:6px}'+
'#freeTasbeeh191 .free195goal input{width:92px;padding:6px 6px;font-size:15px}}'+
'@media (max-height:500px){'+
'#freeTasbeeh191 .free197below{margin-top:3px}'+
'#freeTasbeeh191 .free197below .free191cycle{font-size:12px}'+
'#freeTasbeeh191 .free195goal{margin-top:4px}'+
'#freeTasbeeh191 .free195goal input{width:80px;padding:4px 5px;font-size:14px}}';
document.head.appendChild(css);

function build198(){
 var free=document.getElementById('freeTasbeeh191');
 if(!free)return false;
 var card=free.querySelector('.card');
 if(!card)return false;
 /* reset button wrapper */
 var resetBtn=null,btns=card.querySelectorAll('button.ghost');
 for(var i=0;i<btns.length;i++)
  if(btns[i].textContent.indexOf('تصفير')>=0)resetBtn=btns[i];
 if(!resetBtn)return false;
 var resetWrap=resetBtn.parentNode;
 /* 1) cycle line below reset */
 var below=card.querySelector('.free197below');
 var cy=document.getElementById('free191Cycle');
 if(!below){
  below=document.createElement('div');
  below.className='free197below';
 }
 if(cy&&cy.parentNode!==below)below.appendChild(cy);
 if(resetWrap.nextSibling!==below)
  card.insertBefore(below,resetWrap.nextSibling);
 /* 2) goal row: one typed box only, after the cycle line */
 var goal=document.getElementById('free195Goal');
 if(goal){
  var presets=goal.querySelectorAll('.free195chip[data-t]');
  for(var j=0;j<presets.length;j++)
   presets[j].parentNode.removeChild(presets[j]);
  var inp=document.getElementById('free195Custom');
  if(inp)inp.setAttribute('placeholder','اكتب الرقم');
  if(below.nextSibling!==goal)
   card.insertBefore(goal,below.nextSibling);
 }
 return true;
}
[500,1300,2700,4200].forEach(function(ms){
 setTimeout(function(){build198();fix198()},ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',function(){build198();fix198()});
else{build198();fix198();}

window.__v198={
 state:function(){
  var card=document.querySelector('#freeTasbeeh191 .card');
  var wrap=document.getElementById('free191Wrap');
  var nav=document.querySelector('nav');
  var goal=document.getElementById('free195Goal');
  var cy=document.getElementById('free191Cycle');
  var resetBtn=null;
  if(card){var btns=card.querySelectorAll('button.ghost');
   for(var i=0;i<btns.length;i++)
    if(btns[i].textContent.indexOf('تصفير')>=0)resetBtn=btns[i];}
  function top(el){return el?el.getBoundingClientRect().top:null}
  function bottom(el){return el?el.getBoundingClientRect().bottom:null}
  var gr=goal?goal.getBoundingClientRect():null;
  var nr=nav?nav.getBoundingClientRect():null;
  return{
   orderOk:!!(wrap&&resetBtn&&cy&&goal&&
    bottom(wrap)<=top(resetBtn)+2&&
    bottom(resetBtn)<=top(cy)+2&&
    bottom(cy)<=top(goal)+2),
   presets:document.querySelectorAll('#free195Goal .free195chip[data-t]').length,
   custom:!!document.getElementById('free195Custom'),
   cycleBelowReset:!!(resetBtn&&cy&&top(cy)>=bottom(resetBtn)-2),
   goalBelowCycle:!!(cy&&goal&&top(goal)>=bottom(cy)-2),
   goalBottom:gr?Math.round(gr.bottom):null,
   navTop:nr?Math.round(nr.top):null,
   clearance:(gr&&nr)?Math.round(nr.top-gr.bottom):null};
 }};
})();
