/* AlBayan v199 (Mohamed, 2026-12-25): final fixes from the
   v198 code review — no design change, local test only.
   1) Free-tasbeeh layout is (re)applied by a MutationObserver
      and on openFree191(), not only by timers that expire at
      4.2s, so a slow device can never keep the old shape.
   2) Target box placeholder «اكتب الرقم» actually shows: the
      box is left empty when unfocused (current target is in
      the cycle line above it).
   3) Invalid target shows a hint instead of silent refusal.
   4) Version text regex accepts any version number (v200+). */
(function(){
'use strict';
window.__bayanVersion=199;
try{APP_VER=199;}catch(e){}

/* patch179 hijacked CharacterData.nodeValue to force v179;
   take it back so the version label can move past it. */
try{
 var cdDesc199=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc199&&cdDesc199.set&&cdDesc199.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc199.enumerable,
   get:function(){return cdDesc199.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v\d+/.test(v))
     v=v.replace(/البيان v\d+/g,'البيان v199');
    cdDesc199.set.call(this,v);
   }});
 }
}catch(e){}

function fix199(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v\d+/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v199')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v\d+/g,'البيان v199');
  }
 }catch(e){}
}

var css=document.createElement('style');
css.textContent=
'#freeTasbeeh191 .free199hint{display:none;margin-top:6px;text-align:center;'+
'font-size:14px;color:#e8c766}'+
'#freeTasbeeh191 .free199hint.on{display:block}';
document.head.appendChild(css);

var applying=false;
function hint199(show){
 var goal=document.getElementById('free195Goal');
 if(!goal)return;
 var h=document.getElementById('free199Hint');
 if(!h){
  h=document.createElement('div');
  h.id='free199Hint';h.className='free199hint';
  h.textContent='أدخل رقمًا بين 1 و100000';
  goal.parentNode.insertBefore(h,goal.nextSibling);
 }
 h.classList.toggle('on',!!show);
}
function clearBox199(){
 var inp=document.getElementById('free195Custom');
 if(inp&&document.activeElement!==inp){
  inp.setAttribute('placeholder','اكتب الرقم');
  if(inp.value!=='')inp.value='';
 }
}

function build199(){
 if(applying)return false;
 var free=document.getElementById('freeTasbeeh191');
 if(!free)return false;
 var card=free.querySelector('.card');
 var wrap=document.getElementById('free191Wrap');
 var count=free.querySelector('.free191count');
 if(!card||!wrap||!count)return false;
 applying=true;
 try{
  /* title above ring, subtitle gone (v197 layout) */
  var sub=count.querySelector('.free191sub')||
          card.querySelector(':scope > p.big');
  if(sub&&sub.parentNode)sub.parentNode.removeChild(sub);
  var h2=count.querySelector('h2')||card.querySelector(':scope > h2');
  if(h2){
   h2.classList.add('free197title');
   var back=card.querySelector(':scope > button.ghost');
   if(back&&back.nextSibling!==h2)card.insertBefore(h2,back.nextSibling);
  }
  /* reset button */
  var resetBtn=null,btns=card.querySelectorAll('button.ghost');
  for(var i=0;i<btns.length;i++)
   if(btns[i].textContent.indexOf('تصفير')>=0)resetBtn=btns[i];
  if(!resetBtn)return false;
  var resetWrap=resetBtn.parentNode;
  /* cycle line below reset (v198 layout) */
  var below=card.querySelector('.free197below');
  var cy=document.getElementById('free191Cycle');
  if(!below){
   below=document.createElement('div');
   below.className='free197below';
  }
  if(cy&&cy.parentNode!==below)below.appendChild(cy);
  if(resetWrap.nextSibling!==below)
   card.insertBefore(below,resetWrap.nextSibling);
  /* typed target box only; create it if patch195 never built */
  var goal=document.getElementById('free195Goal');
  if(!goal){
   goal=document.createElement('div');
   goal.className='free195goal';goal.id='free195Goal';
   goal.setAttribute('onclick','event.stopPropagation()');
   goal.innerHTML='<span class="lbl">الهدف:</span>'+
    '<input id="free195Custom" type="number" inputmode="numeric" '+
    'min="1" max="100000" aria-label="هدف مخصص" placeholder="اكتب الرقم">'+
    '<button class="free195chip" '+
    'onclick="setFreeTarget195(document.getElementById(\'free195Custom\').value)">تعيين</button>';
  }
  var presets=goal.querySelectorAll('.free195chip[data-t]');
  for(var j=0;j<presets.length;j++)
   presets[j].parentNode.removeChild(presets[j]);
  if(below.nextSibling!==goal)
   card.insertBefore(goal,below.nextSibling);
  clearBox199();
  return true;
 }finally{applying=false;}
}

/* invalid target: hint instead of silent refusal */
var prevSet=window.setFreeTarget195;
window.setFreeTarget195=function(t){
 var ok=prevSet?prevSet(t):false;
 hint199(!ok);
 if(ok)clearBox199();
 return ok;
};
/* draw195 refills the box; keep placeholder visible after actions */
['tapFree191','resetFree191','openFree191'].forEach(function(name){
 var prev=window[name];
 if(typeof prev!=='function')return;
 window[name]=function(){
  var r=prev.apply(this,arguments);
  build199();clearBox199();
  return r;
 };
});

/* MutationObserver: layout follows the DOM whenever it appears,
   however slow the device; timers kept only as a first paint. */
var pending=false;
function schedule199(){
 if(pending||applying)return;
 pending=true;
 setTimeout(function(){pending=false;build199();fix199();},60);
}
try{
 new MutationObserver(schedule199)
  .observe(document.documentElement,{childList:true,subtree:true,characterData:true});
}catch(e){}
[500,1300,2700,4200].forEach(function(ms){
 setTimeout(function(){build199();fix199()},ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',function(){build199();fix199()});
else{build199();fix199();}

window.__v199={
 build:build199,
 state:function(){
  var inp=document.getElementById('free195Custom');
  var hint=document.getElementById('free199Hint');
  return{
   placeholder:inp?inp.getAttribute('placeholder'):null,
   boxValue:inp?inp.value:null,
   hintShown:!!(hint&&hint.classList.contains('on')),
   versionText:(Array.prototype.map.call(document.querySelectorAll('.sadaqa'),function(e){return e.textContent}).join(' ').match(/البيان v\d+/)||[])[0]||null};
 }};
})();
