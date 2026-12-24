/* AlBayan v144 (2026-12-22, Mohamed):
   1) Scroll at big app font: every screen scrolls to the very end
      (azkar done screen buttons were cut behind the bottom bar).
   2) Notifications: «مسح الكل» option at the TOP of the bell list.
   3) Qibla compass steadier: spike/median filtering, stability +
      accuracy readout, clear figure-8 calibration guidance. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}

/* ---------- 1) scroll everywhere at 80-140% app font ---------- */
var css=document.createElement('style');css.id='v144css';css.textContent=[
"html{scroll-padding-bottom:120px}",
/* azkar page itself scrolls; the dhikr text keeps its own inner
   scroll (flex:1) so normal azkar look exactly as before, while
   the done screen (no .aztext) grows and scrolls to its buttons */
"#pg-azkar .azpage{overflow-y:auto!important;overflow-x:hidden!important;touch-action:pan-y!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-bottom:calc(150px/var(--appz,1))!important}",
"#pg-azkar .azpage>*{flex-shrink:0}",
"#pg-azkar .azpage>.aztext{flex:1 1 0;min-height:0}",
"#azkarBox .card{overflow-y:auto!important;-webkit-overflow-scrolling:touch;padding-bottom:calc(150px/var(--appz,1))!important}",
/* tasbeeh list + counter scroll to the end, clear of the nav bar */
"#dhikrList{overflow-y:auto!important;-webkit-overflow-scrolling:touch;padding-bottom:calc(124px/var(--appz,1))!important}",
"#dhikrCounter{overflow-y:auto!important;-webkit-overflow-scrolling:touch}",
"#dhikrCounter .card{overflow-y:auto!important;padding-bottom:calc(124px/var(--appz,1))!important}",
/* tasmee session: if big font makes it taller than the screen it
   scrolls instead of clipping the controls */
"body.gsession .gwrap{overflow-y:auto!important;-webkit-overflow-scrolling:touch}",
/* modal sheets (notifications etc.) scroll fully */
".modal>div{max-height:92dvh!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch;padding-bottom:30px!important}",
/* notifications clear-all bar pinned at the top of the sheet */
".notifTop144{position:sticky;top:-20px;z-index:6;display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--card);padding:14px 2px 10px;margin:-6px 0 4px;border-bottom:1px solid rgba(140,116,74,.4)}",
".notifTop144 h2{margin:0}",
".notifTop144 button{margin:0;padding:10px 20px;font-size:17px;font-weight:900;border-radius:999px;background:#c0392b;color:#fff;border:0;box-shadow:none;white-space:nowrap}",
/* compass status + calibration */
"#qStatus144{text-align:center;font-size:17px;line-height:1.9;margin-top:6px}",
"#qStatus144 .qgood{color:#1e8449;font-weight:800}",
"#qStatus144 .qmid{color:#b7791f;font-weight:800}",
"#qStatus144 .qbad{color:#c0392b;font-weight:800}",
"#qCal144{display:none;text-align:right;line-height:2;font-size:17px;background:rgba(140,116,74,.12);border:1px solid rgba(140,116,74,.45);border-radius:16px;padding:14px 18px;margin-top:10px}",
"#qCal144.on{display:block}"
].join('\n');document.head.appendChild(css);

/* scrolling the azkar page must not count a tap, and must not flip
   to the next dhikr (vertical swipe in scroll page-mode) */
var azTouchY144=null,azScrolled144=false;
document.addEventListener('touchstart',function(e){
 var p=e.target&&e.target.closest&&e.target.closest('#pg-azkar .azpage');
 azTouchY144=p?e.touches[0].clientY:null;azScrolled144=false;
},{passive:true,capture:true});
document.addEventListener('touchmove',function(e){
 if(azTouchY144===null)return;
 if(Math.abs(e.touches[0].clientY-azTouchY144)>14)azScrolled144=true;
},{passive:true,capture:true});
document.addEventListener('touchend',function(e){
 if(azScrolled144)e.stopPropagation();
 azTouchY144=null;
},{passive:true,capture:true});
document.addEventListener('click',function(e){
 if(azScrolled144&&e.target&&e.target.closest&&e.target.closest('#pg-azkar .azpage')){
  e.stopPropagation();e.preventDefault();azScrolled144=false;
 }
},true);

/* ---------- 2) notifications: «مسح الكل» at the top ---------- */
if(typeof window.openNotifications81==='function'&&!window.openNotifications81.__v144){
 var prevOpen144=window.openNotifications81;
 var open144=function(){
  var r=prevOpen144.apply(this,arguments);
  var mb=el('modalBody');if(!mb)return r;
  var items=mb.querySelectorAll('.notifwrap88,.notifitem');
  if(!items.length)return r;
  /* remove the old bottom clear button; the top one replaces it */
  mb.querySelectorAll('button').forEach(function(b){
   if((b.getAttribute('onclick')||'').indexOf('clearNotifications81')>=0)b.remove();
  });
  var h2=mb.querySelector('h2');
  var bar=document.createElement('div');bar.className='notifTop144';
  var title=document.createElement('h2');title.textContent='🔔 التنبيهات';
  var btn=document.createElement('button');btn.type='button';
  btn.id='notifClearAll144';btn.textContent='🗑 مسح الكل';
  btn.onclick=function(){if(typeof clearNotifications81==='function')clearNotifications81()};
  bar.appendChild(title);bar.appendChild(btn);
  if(h2)h2.replaceWith(bar);else mb.insertBefore(bar,mb.firstChild);
  return r;
 };
 open144.__v144=true;window.openNotifications81=open144;
}

/* ---------- 3) compass: filter spikes, show accuracy/stability --- */
var qHist144=[],qField144=-1;
function circMed144(a){
 /* circular median of up to 3 headings */
 if(a.length<3)return a[a.length-1];
 var best=a[0],bestCost=1e9;
 a.forEach(function(c){var cost=0;
  a.forEach(function(x){cost+=Math.abs(((x-c+540)%360)-180)});
  if(cost<bestCost){bestCost=cost;best=c}});
 return best;
}
function qStatus144(acc){
 var box=el('qStatus144');if(!box)return;
 var now=Date.now();
 qHist144=qHist144.filter(function(p){return now-p.t<2500});
 var spread=0;
 if(qHist144.length>2){
  var ref=qHist144[qHist144.length-1].h;
  qHist144.forEach(function(p){
   spread=Math.max(spread,Math.abs(((p.h-ref+540)%360)-180))});
 }
 var interference=qField144>0&&(qField144<20||qField144>70);
 var html;
 if(interference||acc===0)
  html='<span class="qbad">⚠️ دقة البوصلة منخفضة</span><br>ابعد عن المعادن والمغناطيس والسماعات، وعايرها بحركة رقم ٨ بالهاتف في الهواء.';
 else if(acc===1||spread>14)
  html='<span class="qmid">دقة البوصلة متوسطة</span> — امسك الهاتف مستويًا وثبّت يدك، ولو استمر الاهتزاز عايرها بحركة رقم ٨.';
 else
  html='<span class="qgood">دقة البوصلة عالية ✓</span>';
 box.innerHTML=html;
}
if(typeof window.onCompass==='function'&&!window.onCompass.__v144){
 var prevCompass144=window.onCompass,lastH144=null,medBuf144=[];
 var compass144=function(h,acc,field){
  if(typeof field==='number'&&field>0)qField144=field;
  h=((h%360)+360)%360;
  /* reject single-sample spikes (magnetic glitches) */
  if(lastH144!==null){
   var d=((h-lastH144+540)%360)-180;
   if(Math.abs(d)>55&&acc!==3)h=lastH144+Math.sign(d)*55;
  }
  medBuf144.push(h);if(medBuf144.length>3)medBuf144.shift();
  var mh=circMed144(medBuf144);
  lastH144=mh;
  qHist144.push({t:Date.now(),h:mh});
  var r=prevCompass144.call(this,mh,acc);
  qStatus144(acc);
  return r;
 };
 compass144.__v144=true;window.onCompass=compass144;
}
/* calibration guidance under the compass button */
function injectCal144(){
 var btn=el('qBtn');if(!btn||el('qCalBtn144'))return;
 var st=document.createElement('div');st.id='qStatus144';
 btn.parentNode.insertBefore(st,btn);
 var cal=document.createElement('button');cal.type='button';
 cal.id='qCalBtn144';cal.className='ghost';
 cal.style.cssText='width:100%;margin-top:8px';
 cal.textContent='🧭 معايرة البوصلة';
 var box=document.createElement('div');box.id='qCal144';
 box.innerHTML='<b>معايرة البوصلة:</b><br>'
  +'١) ابعد عن المعادن والمغناطيس والسماعات وأغطية الهاتف المغناطيسية.<br>'
  +'٢) حرّك الهاتف في الهواء على شكل رقم ٨ عدة مرات.<br>'
  +'٣) امسك الهاتف مستويًا (الشاشة لأعلى) وثبّت يدك ثواني حتى تستقر الدقة على «عالية».';
 cal.onclick=function(){box.classList.toggle('on')};
 btn.after(box);btn.after(cal);
}
injectCal144();
document.addEventListener('DOMContentLoaded',injectCal144);
/* tools card may re-render; keep calibration UI attached */
setInterval(injectCal144,2000);

window.__v144={version:144,circMed:circMed144,
 qHist:function(){return qHist144}};
})();
