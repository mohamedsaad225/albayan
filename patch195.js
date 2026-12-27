/* AlBayan v195 (Mohamed, 2026-12-25): free-tasbeeh content moved
   one finger-joint (~40px) down as one block, and the target
   inside the ring is user-settable (33/100/1000 or custom),
   persisted locally; a cycle completes at the chosen target.
   Local test only, not published. */
(function(){
'use strict';
window.__bayanVersion=195;
try{APP_VER=195;}catch(e){}
function fix195(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v195')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v195');
  }
 }catch(e){}
}

S.free191=S.free191&&typeof S.free191==='object'?S.free191:{count:0,total:0};
function target195(){
 var t=parseInt(S.free191.target,10);
 return (t>=1&&t<=100000)?t:33;
}
if(!S.free191.target)S.free191.target=33;

var css=document.createElement('style');
css.textContent=
/* whole free-counter block one finger-joint lower than v193/v194 */
'#freeTasbeeh191 .card{padding-top:46px!important}'+
'@media (max-height:640px){#freeTasbeeh191 .card{padding-top:40px!important}}'+
/* target picker */
'.free195goal{display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;'+
'gap:5px;margin-top:10px;max-width:100%}'+
'.free195goal .lbl{font-size:15px;opacity:.85;white-space:nowrap}'+
'.free195chip{padding:7px 11px;border-radius:999px;font-size:15px;font-weight:700;'+
'background:transparent;color:inherit;border:1px solid rgba(201,162,39,.55);cursor:pointer}'+
'.free195chip.on{background:linear-gradient(160deg,#14532d,#064e3b);color:#f3ecd9;'+
'border-color:#c9a227}'+
'.free195goal input{width:62px;padding:7px 6px;border-radius:999px;font-size:15px;'+
'text-align:center;background:transparent;color:inherit;'+
'border:1px solid rgba(201,162,39,.55)}'+
/* shorter screens: smaller ring so goal row stays clear of the nav */
'@media (max-height:820px){#freeTasbeeh191 .free191ringwrap{--fr:min(214px,60vw);'+
'margin-bottom:26px!important}#freeTasbeeh191 .free191num{font-size:54px}}'+
'@media (max-height:640px){#freeTasbeeh191{padding-bottom:84px}'+
'#freeTasbeeh191 .card>p.big:last-of-type{display:none}'+
'#freeTasbeeh191 .free191ringwrap{--fr:min(104px,34vw);'+
'margin-bottom:20px!important}#freeTasbeeh191 .free191num{font-size:32px}'+
'#freeTasbeeh191 h2{font-size:20px}#freeTasbeeh191 .big{font-size:14px!important}'+
'.free195goal{margin-top:6px}.free195chip{padding:5px 9px;font-size:14px}'+
'.free195goal input{width:54px;padding:5px 4px;font-size:14px}}'+
'@media (max-height:500px){#freeTasbeeh191 .card{padding-top:40px!important}'+
'#freeTasbeeh191 h2,#freeTasbeeh191 .card>p.big{display:none}'+
'#freeTasbeeh191 .free191ringwrap{--fr:min(92px,30vw)}}';
document.head.appendChild(css);

function draw195(){
 var t=target195(),c=S.free191.count||0;
 var cy=document.getElementById('free191Cycle');
 if(cy)cy.textContent='الدورة: '+(Math.floor(c/t)+1)+' — الهدف: '+t+
  ' — المجموع: '+(S.free191.total||0);
 var ring=document.getElementById('free191Ring');
 if(ring)ring.style.transform='rotate('+(-(c%t)*(360/t))+'deg)';
 var chips=document.querySelectorAll('.free195chip');
 for(var i=0;i<chips.length;i++)
  chips[i].classList.toggle('on',parseInt(chips[i].dataset.t,10)===t);
 var inp=document.getElementById('free195Custom');
 if(inp&&document.activeElement!==inp)inp.value=t;
}
window.setFreeTarget195=function(t){
 t=parseInt(t,10);
 if(!(t>=1&&t<=100000))return false;
 S.free191.target=t;save();draw195();
 if(navigator.vibrate)navigator.vibrate(20);
 return true;
};

/* wrap tap/reset/open so cycle + ring follow the chosen target */
var prevTap=window.tapFree191,prevReset=window.resetFree191,
    prevOpen=window.openFree191;
window.tapFree191=function(){
 if(prevTap)prevTap();
 draw195();
 var t=target195();
 if(S.free191.count>0&&S.free191.count%t===0&&navigator.vibrate)
  navigator.vibrate([120,60,200]);
};
window.resetFree191=function(){
 if(prevReset)prevReset();
 draw195();
};
window.openFree191=function(){
 if(prevOpen)prevOpen();
 draw195();
};

function build195(){
 var free=document.getElementById('freeTasbeeh191');
 if(!free)return false;
 if(!document.getElementById('free195Goal')){
  var card=free.querySelector('.card');
  if(!card)return false;
  var row=document.createElement('div');
  row.className='free195goal';row.id='free195Goal';
  row.setAttribute('onclick','event.stopPropagation()');
  row.innerHTML='<span class="lbl">الهدف:</span>'+
   '<button class="free195chip" data-t="33" onclick="setFreeTarget195(33)">33</button>'+
   '<button class="free195chip" data-t="100" onclick="setFreeTarget195(100)">100</button>'+
   '<button class="free195chip" data-t="1000" onclick="setFreeTarget195(1000)">1000</button>'+
   '<input id="free195Custom" type="number" inputmode="numeric" min="1" max="100000" aria-label="هدف مخصص">'+
   '<button class="free195chip" onclick="setFreeTarget195(document.getElementById(\'free195Custom\').value)">تعيين</button>';
  card.appendChild(row);
 }
 draw195();
 return true;
}
[500,1300,2700,4200].forEach(function(ms){
 setTimeout(function(){build195();fix195()},ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',function(){build195();fix195()});
else{build195();fix195();}
window.__v195={
 target:target195,setTarget:window.setFreeTarget195,draw:draw195,
 state:function(){
  var card=document.querySelector('#freeTasbeeh191 .card');
  var ring=document.getElementById('free191Wrap');
  var nav=document.querySelector('nav');
  var rr=ring?ring.getBoundingClientRect():null;
  var nr=nav?nav.getBoundingClientRect():null;
  var goal=document.getElementById('free195Goal');
  var gr=goal?goal.getBoundingClientRect():null;
  return{
   target:target195(),
   goalRow:!!goal,
   chips:document.querySelectorAll('.free195chip[data-t]').length,
   custom:!!document.getElementById('free195Custom'),
   padTop:card?getComputedStyle(card).paddingTop:null,
   cycle:(document.getElementById('free191Cycle')||{}).textContent||'',
   ringBottom:rr?Math.round(rr.bottom):null,
   goalBottom:gr?Math.round(gr.bottom):null,
   navTop:nr?Math.round(nr.top):null,
   clearance:(gr&&nr)?Math.round(nr.top-gr.bottom):null};
 }};
})();
