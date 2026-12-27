/* v211: Saad alone decides which words are reached and their colour.
   Golden only drives the microphone. Load after patch209.js. */
(function(){
'use strict';
window.__bayanVersion=211;
try{APP_VER=211;}catch(e){}
try{if(window.__v194){__v194.version='1.0.108';__v194.versionCode=211;}}catch(e){}
try{
 var cd211=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cd211&&cd211.set&&cd211.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cd211.enumerable,
   get:function(){return cd211.get.call(this)},
   set:function(v){
    if(typeof v==='string')v=v.replace(/البيان v\d+/g,'البيان v211');
    cd211.set.call(this,v);
   }});
 }
}catch(e){}
var draw=window.__onGolden208||window.onGoldenProgress;
var prevSaad211=window.__onSaad208||null;
var map={},raw='',session=null,last=null,startAt=0,finished=false;
var STATE={ok:'CORRECT',suspect:'WRONG',uncertain:'UNCERTAIN'};
var css=document.createElement('style');
css.textContent='#saadOff209{display:none!important}#saad200{display:block!important}#saad200.saadHome211{display:none!important}';
document.head.appendChild(css);
function sync(){
 if(typeof TS==='undefined'||!TS)return false;
 if(TS.startAt!==startAt){startAt=TS.startAt;map={};raw='';last=null;finished=false;}
 return true;
}
function paint(){
 if(!sync())return;
 var base=last||TS.goldenData;
 if(!base||!base.ayahs)return;
 var d=JSON.parse(JSON.stringify(base)),current=false,left=0;
 d.ayahs.forEach(function(a,i){a.words.forEach(function(w,wi){
  var v=map[(TS.from+i)+'-'+wi];
  w.tentative=false;w.spoken='';w.reason='NONE';
  if(v){w.s=STATE[v]||'UNCERTAIN';return;}
  w.s=current?'PENDING':'CURRENT';current=true;left++;
 });});
 d.complete=finished&&!left;
 d.heardFinalsReadable=d.heardReadable=raw;
 d.heardLiveReadable='';
 draw.call(window,d);
}
var paintQueued211=false,lastPaintKey211='';
function queuePaint211(){
 if(paintQueued211)return;paintQueued211=true;
 requestAnimationFrame(function(){paintQueued211=false;paint();});
}
window.onGoldenProgress=function(data){
 if(!sync())return;
 last=data;paint();
};
window.onSaadResult=function(data){
 if(!data)return;
 if(!sync()){if(typeof prevSaad211==='function'){try{prevSaad211(data);}catch(e){}}return;}
 if(data.session!==session){session=data.session;map={};raw='';finished=false;}
 var changed211=false;
 (data.verdicts||[]).forEach(function(v){
  var k=v.ayah+'-'+v.index;
  if(map[k]!==v.status){map[k]=v.status;changed211=true;}});
 if(data.raw&&data.raw!==raw){raw=data.raw;changed211=true;}
 if(!!data.final!==finished){finished=!!data.final;changed211=true;}
 if(changed211)queuePaint211();
 if((changed211||data.final)&&typeof prevSaad211==='function'){
  try{prevSaad211(data);}catch(e){}}
};

/* v211 (Mohamed): remove the Saad card from the tasmee3 home screen
   entirely; it only appears inside a live session (AI notice kept). */
function syncCard211(){
 var panel=document.getElementById('saad200');
 if(!panel)return;
 var home=document.getElementById('tasmeeHome');
 var sess=document.getElementById('tasmeeSession');
 var inSession=!!(sess&&!sess.classList.contains('hidden')&&
   (!home||home.classList.contains('hidden')));
 panel.classList.toggle('saadHome211',!inSession);
}
setInterval(syncCard211,700);
syncCard211();

/* v211 (Mohamed): independent «مكتبة الصوتيات» section. The existing
   audio card (online play + download) and «تحميلاتي» card move here
   with their background-playback controls untouched; nothing audio
   stays in ملفي or الأدوات. */
var cssAudio211=document.createElement('style');
cssAudio211.textContent=
'#pg-audio{background:linear-gradient(180deg,#10231c,#1d3a2e 55%,#31543f);'+
'min-height:calc(100dvh - 76px);padding:14px 14px 150px;overflow-y:auto}'+
'#pg-audio .card{background:rgba(255,255,255,.08)!important;color:#f3ecd9;'+
'border-radius:26px;box-shadow:0 14px 34px rgba(30,25,10,.10)}'+
'#pg-audio h2,#pg-audio h3{color:#e8c766}'+
'#pg-audio .mut{color:rgba(243,236,217,.75)}'+
'#pg-audio button{background:rgba(255,255,255,.12);color:#f3ecd9}'+
'#pg-audio button.gold{background:#e8c766;color:#241a05}'+
'#pg-audio button.ghost{background:transparent;color:#e8c766}'+
'#pg-audio input,#pg-audio select{background:rgba(255,255,255,.10);color:#f3ecd9}'+
'body:not(.dark) #pg-audio{background:linear-gradient(180deg,#f7efdb,#efe3c2 55%,#e6d5ab);color:#2c2412}'+
'body:not(.dark) #pg-audio .card{background:rgba(255,255,255,.72)!important;color:#2c2412!important}'+
'body:not(.dark) #pg-audio h2,body:not(.dark) #pg-audio h3{color:#7a5c14}'+
'body:not(.dark) #pg-audio .mut{color:rgba(44,36,18,.72)}'+
'body:not(.dark) #pg-audio button{background:rgba(255,255,255,.75);color:#2c2412}';
document.head.appendChild(cssAudio211);
function audioSection211(){
 var sec=document.getElementById('pg-audio');
 if(!sec){
  sec=document.createElement('section');
  sec.id='pg-audio';sec.className='hidden';
  var tools=document.getElementById('pg-tools');
  if(tools&&tools.parentNode)tools.parentNode.insertBefore(sec,tools);
  else document.querySelector('main').appendChild(sec);
 }
 return sec;
}
function homeAudio211(){
 var sec=audioSection211();
 var card=document.getElementById('audioCard');
 var fav=document.getElementById('fav82Card');
 if(card){
  var h=card.querySelector('h2');
  if(h&&h.textContent.indexOf('مكتبة الصوتيات')<0)
   h.textContent='🎧 مكتبة الصوتيات';
  if(card.parentNode!==sec)sec.appendChild(card);
 }
 if(fav&&fav.parentNode!==sec)sec.appendChild(fav);
 var nav=document.querySelector('nav');
 if(nav&&!nav.querySelector('[data-p="audio"]')){
  var b=document.createElement('button');
  b.dataset.p='audio';b.innerHTML='🎧<br>الصوتيات';
  b.onclick=function(){show('audio')};
  var prof=nav.querySelector('[data-p="profile"]');
  if(prof)nav.insertBefore(b,prof);else nav.appendChild(b);
 }
 var dn=document.querySelector('.drawerNav');
 if(dn&&!dn.querySelector('[data-audio211]')){
  var db=document.createElement('button');
  db.dataset.audio211='1';db.textContent='🎧 مكتبة الصوتيات';
  db.onclick=function(){closeDrawer();show('audio')};
  dn.appendChild(db);
 }
 return sec;
}
var prevShow211=window.show;
if(typeof prevShow211==='function'){
 window.show=function(p){
  var r=prevShow211.apply(this,arguments);
  var sec=homeAudio211();
  if(p==='audio'){
   ['pg-reader','pg-tasmee','pg-azkar','pg-tasbeeh','pg-profile',
    'pg-tools','pg-settings'].forEach(function(id){
     var e=document.getElementById(id);if(e)e.classList.add('hidden');});
   sec.classList.remove('hidden');
   if(typeof rebuildAudio82==='function')rebuildAudio82();
   if(typeof drawFav82==='function')drawFav82();
   homeAudio211();
  }else sec.classList.add('hidden');
  document.querySelectorAll('nav button').forEach(function(b){
   b.classList.toggle('on',b.dataset.p===p||
    (p==='reader'&&b.dataset.p==='mushaf'));});
  return r;
 };
}
var prevOrganize211=window.organize158;
if(typeof prevOrganize211==='function'){
 var org211=function(){var r=prevOrganize211.apply(this,arguments);
  homeAudio211();return r;};
 window.organize158=org211;
 window.organizeSettings158=org211;
 window.organizeSettings157=org211;
 window.organizeSettings156=org211;
}
var prevTarget211=window.openTarget156;
if(typeof prevTarget211==='function'){
 window.openTarget156=function(target){
  if(String(target||'')==='audio'){
   show('audio');
   setTimeout(function(){var c=document.getElementById('fav82Card');
    if(c&&c.scrollIntoView)c.scrollIntoView({block:'start'})},350);
   return true;
  }
  return prevTarget211.apply(this,arguments);
 };
}
var prevFavAudio211=window.openFavAudio82;
window.openFavAudio82=function(key){
 show('audio');
 setTimeout(function(){
  var i=String(key).lastIndexOf('-'),recId=String(key).slice(0,i),
      surah=+String(key).slice(i+1);
  var r=document.getElementById('audioReciter'),
      s=document.getElementById('audioSurah');
  if(r&&window.RECITERS82&&RECITERS82.some(function(x){return x.id===recId}))
   r.value=recId;
  if(s)s.value=surah;
  var c=document.getElementById('audioCard');
  if(c)c.scrollIntoView({block:'center'});
 },200);
};
var prevDrawFav211=window.drawFav82;
if(typeof prevDrawFav211==='function'){
 window.drawFav82=function(){
  var r=prevDrawFav211.apply(this,arguments);
  var box=document.getElementById('fav82Body');
  if(box)box.innerHTML=box.innerHTML.replace(
   'حمّل سورة من «الصوتيات» في الأدوات وستظهر هنا',
   'حمّل سورة من مكتبة الصوتيات وستظهر هنا');
  homeAudio211();
  return r;
 };
}
setInterval(homeAudio211,700);
[300,900,1800,3200,5000].forEach(function(ms){setTimeout(homeAudio211,ms)});
homeAudio211();

/* v211 lag: tasmee home rebuilt its 114-surah list (innerHTML) on
   every entry. Cache it; rebuild only when search/selection/range/
   options actually change. */
var prevRenderSurahs211=window.renderTasmeeSurahs;
if(typeof prevRenderSurahs211==='function'){
 var surahKey211='';
 window.renderTasmeeSurahs=function(){
  var box=document.getElementById('tSurahList');
  var q=document.getElementById('tSearch');
  var sel=document.getElementById('tSurah');
  var from=document.getElementById('tFrom'),to=document.getElementById('tTo');
  var opts='';
  try{opts=JSON.stringify(S.tasmeeOpts||{});}catch(e){}
  var key=[q?q.value:'',sel?sel.value:'',from?from.value:'',
           to?to.value:'',opts].join('|');
  if(box&&box.children.length&&key===surahKey211)return;
  surahKey211=key;
  return prevRenderSurahs211.apply(this,arguments);
 };
}
/* v211 smooth player bar at the top of the audio library: one big
   play/pause for the current recitation + stop + now-playing label,
   riding the existing background service (audioToggle158). */
function playerBar211(){
 var sec=audioSection211();
 var bar=document.getElementById('player211');
 if(!bar){
  bar=document.createElement('div');
  bar.id='player211';bar.className='card';
  bar.innerHTML='<h2>🎧 مكتبة الصوتيات</h2>'
   +'<p class="mut" id="player211Label">اختر القارئ والسورة ثم استمع عبر الإنترنت أو حمّلها داخل التطبيق.</p>'
   +'<div class="audiobtns"><button class="gold" id="player211Toggle" '
   +'style="font-size:20px;padding:14px">▶ تشغيل</button>'
   +'<button class="ghost" id="player211Stop">⏹ إيقاف</button></div>';
  sec.insertBefore(bar,sec.firstChild);
  document.getElementById('player211Toggle').onclick=function(){
   if(typeof window.audioToggle158==='function')window.audioToggle158();
   else if(typeof window.audioPlay82==='function')window.audioPlay82(false);
   setTimeout(syncPlayer211,200);
  };
  document.getElementById('player211Stop').onclick=function(){
   if(typeof window.audioStop82==='function')window.audioStop82();
   setTimeout(syncPlayer211,200);
  };
 }
 return bar;
}
function syncPlayer211(){
 var sec=document.getElementById('pg-audio');
 if(!sec||sec.classList.contains('hidden'))return;
 playerBar211();
 var tog=document.getElementById('audioToggle158');
 var mine=document.getElementById('player211Toggle');
 if(tog&&mine&&mine.textContent!==tog.textContent)
  mine.textContent=tog.textContent;
 var st=document.getElementById('audioState');
 var lab=document.getElementById('player211Label');
 if(st&&lab&&st.textContent&&lab.textContent!==st.textContent)
  lab.textContent=st.textContent;
}
setInterval(syncPlayer211,1000);
window.__v211={state:function(){return{version:window.__bayanVersion,
 judged:Object.keys(map).length,finished:finished,
 audioHome:(function(){var c=document.getElementById('audioCard'),f=document.getElementById('fav82Card');return{cardInAudio:!!(c&&c.parentNode&&c.parentNode.id==='pg-audio'),favInAudio:!!(f&&f.parentNode&&f.parentNode.id==='pg-audio'),nav:!!document.querySelector('nav [data-p="audio"]')};})(),panelHidden:(function(){var p=document.getElementById('saad200');
  return !p||getComputedStyle(p).display==='none';})(),
 versionText:(Array.prototype.map.call(
  document.querySelectorAll('.sadaqa'),
  function(e){return e.textContent}).join(' ')
  .match(/البيان v\d+/)||[])[0]||null};}};
})();
