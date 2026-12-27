/* AlBayan v191 (Mohamed, 2026-12-25): «مسبحة حرة» above the
   adhkar in the tasbeeh section — count any dhikr, no fixed
   phrase. Elegant bead ring: each tap rotates the ring one bead
   and a bead drops, like a real misbaha. Count persists locally
   (S.free191), reset button, back returns to the list.
   Nothing else changes; not published. */
(function(){
'use strict';
window.__bayanVersion=191;
try{APP_VER=191;}catch(e){}
function fix191(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v191')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v191');
  }
 }catch(e){}
}

var BEADS=33;
S.free191=S.free191&&typeof S.free191==='object'?S.free191:{count:0,total:0};
if(!(S.free191.count>=0))S.free191.count=0;
if(!(S.free191.total>=S.free191.count))S.free191.total=S.free191.count;

var css=document.createElement('style');
css.textContent=
/* entry card above the adhkar */
'.free191card{cursor:pointer;text-align:center;margin:10px 0;padding:18px 14px 14px;'+
'background:linear-gradient(160deg,rgba(20,83,45,.92),rgba(6,61,43,.96))!important;'+
'color:#f3ecd9!important;border:1px solid rgba(201,162,39,.45)!important}'+
'body:not(.dark) .free191card{color:#f3ecd9!important}'+
'.free191card h3{margin:6px 0 2px;font-size:26px;color:#e8c766}'+
'.free191card .mut{color:rgba(243,236,217,.8)!important}'+
'.free191mini{display:flex;justify-content:center;gap:5px;direction:ltr}'+
'.free191mini i{width:13px;height:13px;border-radius:50%;display:block;'+
'background:radial-gradient(circle at 35% 30%,#7fb069,#14532d 70%);'+
'box-shadow:inset 0 -2px 3px rgba(0,0,0,.45),0 1px 2px rgba(0,0,0,.3)}'+
'.free191mini i.g{background:radial-gradient(circle at 35% 30%,#f6e27a,#b8860b 75%)}'+
/* free counter page */
'#freeTasbeeh191{height:100%;min-height:0;overflow:hidden;touch-action:manipulation;'+
'cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}'+
'#freeTasbeeh191 .card{height:100%;max-height:100%;overflow:hidden;margin:0;'+
'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}'+
'#freeTasbeeh191 h2{margin:2px 0;color:var(--gold);line-height:1.4}'+
'.free191ringwrap{--fr:min(300px,80vw);position:relative;width:var(--fr);height:var(--fr);'+
'margin:4px auto 38px;flex:none}'+
'.free191string{position:absolute;inset:16px;border-radius:50%;'+
'border:2px solid rgba(201,162,39,.35)}'+
'.free191ring{position:absolute;inset:0;transition:transform .38s cubic-bezier(.34,1.3,.5,1)}'+
'.free191bead{position:absolute;left:50%;top:50%;width:24px;height:24px;margin:-12px;'+
'border-radius:50%;background:radial-gradient(circle at 35% 30%,#8fbc7a,#14532d 72%);'+
'box-shadow:inset 0 -3px 5px rgba(0,0,0,.5),0 2px 4px rgba(0,0,0,.35)}'+
'.free191bead.g{background:radial-gradient(circle at 35% 30%,#f6e27a,#b8860b 78%);'+
'width:27px;height:27px;margin:-13.5px}'+
'.free191tassel{position:absolute;left:50%;bottom:-34px;transform:translateX(-50%);'+
'text-align:center;color:#c9a227;font-size:15px;line-height:1;pointer-events:none}'+
'.free191tassel:before{content:"";display:block;width:2px;height:20px;margin:0 auto;'+
'background:rgba(201,162,39,.7)}'+
'.free191count{position:absolute;inset:0;display:flex;flex-direction:column;'+
'align-items:center;justify-content:center;pointer-events:none}'+
'.free191num{font-size:72px;font-weight:900;line-height:1.1}'+
'body:not(.dark) .free191num{color:#064e3b}'+
'.free191cycle{font-size:15px;opacity:.75}'+
'.free191drop{position:absolute;left:50%;bottom:2px;width:24px;height:24px;'+
'margin-left:-12px;border-radius:50%;pointer-events:none;'+
'background:radial-gradient(circle at 35% 30%,#f6e27a,#b8860b 78%);'+
'box-shadow:0 2px 5px rgba(0,0,0,.4);animation:free191fall .55s ease-in forwards}'+
'@keyframes free191fall{0%{transform:translateY(0) scale(1);opacity:1}'+
'70%{transform:translateY(52px) scale(.96);opacity:1}'+
'100%{transform:translateY(72px) scale(.9);opacity:0}}'+
'.free191num.pop191{animation:free191pop .18s ease}'+
'@keyframes free191pop{50%{transform:scale(1.07)}}'+
'@media (max-height:640px){.free191ringwrap{--fr:min(230px,72vw)}'+
'.free191num{font-size:54px}}';
document.head.appendChild(css);

function beadsHTML(cls,n){
 var h='';
 for(var i=0;i<n;i++)h+='<i class="'+(i%11===10?'g':'')+'"></i>';
 return h;
}
function drawFree191(){
 var num=document.getElementById('free191Num');
 if(num)num.textContent=S.free191.count;
 var cy=document.getElementById('free191Cycle');
 if(cy)cy.textContent='الدورة: '+(Math.floor(S.free191.count/BEADS)+1)+
  ' — المجموع: '+S.free191.total;
 var ring=document.getElementById('free191Ring');
 if(ring)ring.style.transform='rotate('+(-(S.free191.count%BEADS)*(360/BEADS))+'deg)';
 var cardCount=document.getElementById('free191CardCount');
 if(cardCount)cardCount.textContent=S.free191.count>0?
  'العدد الحالي: '+S.free191.count:'';
}
window.openFree191=function(){
 var list=document.getElementById('dhikrList'),
     counter=document.getElementById('dhikrCounter'),
     free=document.getElementById('freeTasbeeh191');
 if(!free)return;
 if(list)list.classList.add('hidden');
 if(counter)counter.classList.add('hidden');
 free.classList.remove('hidden');
 drawFree191();window.scrollTo(0,0);
};
window.closeFree191=function(){
 var free=document.getElementById('freeTasbeeh191'),
     list=document.getElementById('dhikrList');
 if(free)free.classList.add('hidden');
 if(list)list.classList.remove('hidden');
 if(typeof drawDhikrList==='function')drawDhikrList();
 drawFree191();
};
window.tapFree191=function(){
 S.free191.count++;S.free191.total++;save();drawFree191();
 var wrap=document.getElementById('free191Wrap');
 if(wrap){
  var d=document.createElement('span');d.className='free191drop';
  wrap.appendChild(d);
  setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d)},600);
 }
 var num=document.getElementById('free191Num');
 if(num){num.classList.remove('pop191');void num.offsetWidth;
  num.classList.add('pop191');}
 if(navigator.vibrate)
  navigator.vibrate(S.free191.count%BEADS===0?[120,60,200]:15);
};
window.resetFree191=function(){
 S.free191.count=0;save();drawFree191();
 if(navigator.vibrate)navigator.vibrate(30);
};

function build191(){
 var cards=document.getElementById('dhikrCards');
 var list=document.getElementById('dhikrList');
 var sec=document.getElementById('pg-tasbeeh');
 if(!cards||!list||!sec||document.getElementById('free191Card'))return false;

 var card=document.createElement('div');
 card.className='card free191card';card.id='free191Card';
 card.setAttribute('onclick','openFree191()');
 card.innerHTML='<div class="free191mini">'+beadsHTML('',11)+'</div>'+
  '<h3>📿 مسبحة حرة</h3>'+
  '<p class="mut">سبِّح بما شئت، دون ذكرٍ محدد — اضغط وستنزل خرزة مع كل تسبيحة</p>'+
  '<p class="mut" id="free191CardCount"></p>';
 list.insertBefore(card,cards);

 var free=document.createElement('div');
 free.id='freeTasbeeh191';free.className='hidden';
 var ring='';
 for(var i=0;i<BEADS;i++){
  var a=i*(360/BEADS);
  ring+='<span class="free191bead'+(i%11===10?' g':'')+'" style="transform:'+
   'rotate('+a+'deg) translateY(calc(var(--fr)/-2 + 16px))"></span>';
 }
 free.innerHTML='<div class="card">'+
  '<button class="ghost" onclick="event.stopPropagation();closeFree191()">← كل الأذكار</button>'+
  '<h2>📿 مسبحة حرة</h2>'+
  '<p class="big">سبِّح بما شئت</p>'+
  '<div class="free191ringwrap" id="free191Wrap">'+
   '<div class="free191string"></div>'+
   '<div class="free191ring" id="free191Ring">'+ring+'</div>'+
   '<div class="free191count"><div class="free191num" id="free191Num">0</div>'+
   '<div class="free191cycle" id="free191Cycle"></div></div>'+
   '<div class="free191tassel">◆</div>'+
  '</div>'+
  '<p class="big">اضغط في أي مكان في الشاشة للتسبيح 📿</p>'+
  '<div onclick="event.stopPropagation()">'+
  '<button class="ghost" onclick="resetFree191()">تصفير</button></div>'+
  '</div>';
 sec.appendChild(free);

 free.addEventListener('click',function(e){
  if(e.target.closest&&e.target.closest('button,input,select,textarea,a,label,nav'))
   return;
  window.tapFree191();
 });

 /* back: free page returns to the list, never exits */
 var prevBack=window.handleBack;
 window.handleBack=function(){
  var f=document.getElementById('freeTasbeeh191');
  if(f&&!f.classList.contains('hidden')&&
     !document.getElementById('pg-tasbeeh').classList.contains('hidden')){
   window.closeFree191();return true;}
  if(typeof prevBack==='function')return prevBack();
  return false;
 };

 /* opening a fixed dhikr hides the free page too */
 var prevOpen=window.openDhikr;
 if(typeof prevOpen==='function'){
  window.openDhikr=function(id){
   free.classList.add('hidden');
   return prevOpen.apply(this,arguments);
  };
 }
 drawFree191();
 return true;
}
if(!build191()){
 document.addEventListener('DOMContentLoaded',build191);
 setTimeout(build191,600);
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix191);
else fix191();
[400,1200,2600].forEach(function(ms){setTimeout(fix191,ms)});
window.__v191={open:window.openFree191,close:window.closeFree191,
 tap:window.tapFree191,reset:window.resetFree191,
 state:function(){return{count:S.free191.count,total:S.free191.total,
  card:!!document.getElementById('free191Card'),
  page:!!document.getElementById('freeTasbeeh191'),
  beads:document.querySelectorAll('.free191bead').length}}};
})();
