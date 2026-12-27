/* v212: Samsung Music-style audio library + mini/full player.
   Playback itself stays on the existing native background service
   (online/downloaded/resume untouched); this patch is the library
   surface plus seek/skip/repeat/shuffle/favourites/playlist. */
(function(){
'use strict';
window.__bayanVersion=212;
try{APP_VER=212;}catch(e){}
try{if(window.__v194){__v194.version='1.0.109';__v194.versionCode=212;}}catch(e){}
try{
 var cd212=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cd212&&cd212.set&&cd212.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cd212.enumerable,
   get:function(){return cd212.get.call(this)},
   set:function(v){
    if(typeof v==='string')v=v.replace(/البيان v\d+/g,'البيان v212');
    cd212.set.call(this,v);
   }});
 }
}catch(e){}
function el(id){return document.getElementById(id)}
function esc212(s){return String(s==null?'':s).replace(/[&<>\"']/g,
 function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',
  "'":'&#39;'}[c]})}
function norm212(s){
 try{if(typeof norm==='function')return norm(s)}catch(e){}
 return String(s||'').toLowerCase()
  .replace(/[ً-ٰٟ]/g,'').replace(/[إأآ]/g,'ا')
  .replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
}
function reciters212(){return window.RECITERS82||[]}
function recById212(id){
 var l=reciters212();
 for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];
 return l[0]||{id:'',name:'',folder:''};
}
function surahName212(n){
 try{return QURAN[n-1].name}catch(e){return 'سورة '+n}
}
function ayahCount212(n){
 try{return QURAN[n-1].ayahs.length}catch(e){return 0}
}
function hue212(str){
 var h=0,s=String(str||'');
 for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;
 return h;
}
function art212(recId,surah,big){
 var h=hue212(recId+'-'+surah);
 return '<div class="art212'+(big?' big212':'')+'" style="background:'
  +'linear-gradient(145deg,hsl('+h+',55%,30%),hsl('+((h+70)%360)
  +',65%,16%))"><span class="artSurah212">'+surah+'</span>'
  +'<span class="artNote212">♪</span></div>';
}
function fmt212(ms){
 ms=Math.max(0,+ms||0);
 var s=Math.floor(ms/1000),h=Math.floor(s/3600),
     m=Math.floor(s%3600/60),ss=s%60;
 return (h?h+':'+String(m).padStart(2,'0'):m)+':'
  +String(ss).padStart(2,'0');
}

/* ---------------- state ---------------- */
var prefs212={repeat:0,shuffle:false,speed:1};
try{
 if(typeof S!=='undefined'&&S.audio212)
  prefs212={repeat:+S.audio212.repeat||0,
            shuffle:!!S.audio212.shuffle,
            speed:+S.audio212.speed||1};
}catch(e){}
function savePrefs212(){
 try{
  if(typeof S!=='undefined'){
   S.audio212={repeat:prefs212.repeat,shuffle:prefs212.shuffle,speed:prefs212.speed};
   if(typeof save==='function')save();
  }
 }catch(e){}
}
var tab212='download',downloadStage212='surahs',query212='';
var current212=null;      /* {recId,surah,downloaded} */
var queue212=[];          /* [{recId,surah}] playlist order */
var downloaded212={};     /* key -> size */
var native212={active:false};
var wasActive212=false,seeking212=false,started212=false;

function favs212(){
 try{
  if(typeof S!=='undefined'){
   S.fav82=S.fav82||{hadith:[],dua:[],audio:[]};
   S.fav82.audio=S.fav82.audio||[];
   return S.fav82.audio;
  }
 }catch(e){}
 return [];
}
function isFav212(key){return favs212().indexOf(key)>=0}
function refreshDownloaded212(){
 downloaded212={};
 if(window.Android&&Android.listDownloadedAudio){
  try{
   JSON.parse(Android.listDownloadedAudio()||'[]').forEach(function(x){
    if(x&&x.key)downloaded212[x.key]=x.size||0;
   });
  }catch(e){}
 }
 return downloaded212;
}
function selectedRec212(){
 var s=el('audioReciter');
 if(s&&s.value)return recById212(s.value);
 try{
  if(typeof S!=='undefined'&&S.audio82&&S.audio82.recId)
   return recById212(S.audio82.recId);
 }catch(e){}
 return reciters212()[0]||{id:'',name:'',folder:''};
}
function ensureCurrent212(){
 if(current212)return current212;
 try{
  if(typeof S!=='undefined'&&S.audio82&&S.audio82.recId){
   current212={recId:S.audio82.recId,
    surah:+S.audio82.surah||1,
    downloaded:!!S.audio82.downloaded};
   return current212;
  }
 }catch(e){}
 var r=selectedRec212();
 current212={recId:r.id,surah:1,downloaded:false};
 return current212;
}
function key212(t){return t.recId+'-'+t.surah}

/* ---------------- styles ---------------- */
var css=document.createElement('style');css.id='v212css';
css.textContent=[
'#audioCard,#fav82Card,#player211{display:none!important}',
'#pg-audio{padding:0 0 190px!important;background:#0b0f0e!important;color:#f5f2ea}',
'body:not(.dark) #pg-audio{background:#f7f4ec!important;color:#1d1a12}',
'#music212{max-width:860px;margin:0 auto;padding:18px 14px 10px}',
'#music212 h1{font-size:30px;margin:4px 2px 14px;font-weight:800}',
'.tabs212{display:flex;gap:22px;overflow-x:auto;padding:2px 2px 10px;scrollbar-width:none}',
'.tabs212::-webkit-scrollbar{display:none}',
'.tabs212 button{background:none!important;border:0;color:inherit;opacity:.55;font-size:19px;font-weight:700;padding:6px 2px;white-space:nowrap;cursor:pointer}',
'.tabs212 button.on212{opacity:1;border-bottom:3px solid #35c48d}',
'.search212{width:100%;box-sizing:border-box;border:0;border-radius:999px;padding:13px 18px;font-size:16px;background:rgba(127,140,135,.22);color:inherit;margin:4px 0 14px}',
'.row212{display:flex;align-items:center;gap:13px;padding:9px 4px;border-bottom:1px solid rgba(127,140,135,.18);cursor:pointer;border-radius:14px}',
'.row212:active{background:rgba(127,140,135,.16)}',
'.row212.playing212 .t212{color:#35c48d}',
'.art212{position:relative;width:58px;height:58px;flex:0 0 58px;border-radius:13px;display:flex;align-items:center;justify-content:center;color:#fff;overflow:hidden}',
'.art212.big212{width:min(72vw,330px);height:min(72vw,330px);flex:none;border-radius:28px;margin:0 auto}',
'.artSurah212{font-size:21px;font-weight:800;text-shadow:0 2px 8px rgba(0,0,0,.45)}',
'.big212 .artSurah212{font-size:92px}',
'.artNote212{position:absolute;inset-inline-end:7px;bottom:3px;font-size:17px;opacity:.85}',
'.big212 .artNote212{font-size:44px;inset-inline-end:18px;bottom:10px}',
'.meta212{flex:1;min-width:0}',
'.t212{font-size:18px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.s212{font-size:14px;opacity:.62;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px}',
'.icon212{background:none!important;border:0;color:inherit;font-size:21px;padding:8px;cursor:pointer;opacity:.85}',
'.icon212.on212{color:#35c48d;opacity:1}',
'.badge212{font-size:12px;color:#35c48d;font-weight:700}',
'.empty212{text-align:center;opacity:.65;padding:42px 16px;font-size:16px}',
'#mini212{position:fixed;inset-inline:10px;bottom:88px;z-index:900;display:flex;align-items:center;gap:11px;padding:8px 10px;border-radius:22px;background:rgba(35,43,41,.96);color:#fff;box-shadow:0 12px 34px rgba(0,0,0,.38);cursor:pointer}',
'body:not(.dark) #mini212{background:rgba(255,255,255,.97);color:#1d1a12}',
'#mini212 .art212{width:48px;height:48px;flex-basis:48px;border-radius:11px}',
'#mini212 .artSurah212{font-size:17px}',
'#mini212.hidden212,#full212.hidden212,#queue212.hidden212{display:none!important}',
'.miniBtn212{background:none!important;border:0;color:inherit;font-size:25px;padding:7px;cursor:pointer}',
'#full212{position:fixed;inset:0;z-index:1000;background:linear-gradient(180deg,#17211e,#090d0c 65%);color:#fff;overflow-y:auto;padding:18px 20px 34px;box-sizing:border-box}',
'body:not(.dark) #full212{background:linear-gradient(180deg,#f3ecdc,#e9dfc8);color:#1d1a12}',
'.fullTop212{display:flex;justify-content:space-between;align-items:center;max-width:560px;margin:0 auto 18px}',
'.fullBody212{max-width:560px;margin:0 auto;text-align:center}',
'#fullTitle212{font-size:29px;font-weight:800;margin:24px 0 5px}',
'#fullRec212{font-size:17px;opacity:.68;margin-bottom:4px}',
'#fullAyah212{font-size:14px;opacity:.55}',
'.seekRow212{display:flex;align-items:center;gap:10px;margin:24px 0 4px;font-size:13px;direction:ltr}',
'#seek212{flex:1;accent-color:#35c48d;height:28px}',
'.controls212{display:flex;align-items:center;justify-content:space-between;margin:14px 0 6px;direction:ltr}',
'.controls212 button{background:none!important;border:0;color:inherit;cursor:pointer;padding:10px}',
'#play212{font-size:58px;line-height:1}',
'.skip212{font-size:34px}.mode212{font-size:23px;opacity:.55}.mode212.on212{color:#35c48d;opacity:1}',
'.fullTools212{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin-top:16px}',
'.fullTools212 button{background:rgba(127,140,135,.18)!important;border:0;color:inherit;border-radius:999px;padding:10px 15px;font-size:15px;cursor:pointer}',
'#queue212{position:fixed;inset:0;z-index:1010;background:#0b0f0e;color:#f5f2ea;overflow-y:auto;padding:18px 14px 40px;box-sizing:border-box}',
'body:not(.dark) #queue212{background:#f7f4ec;color:#1d1a12}',
'#queue212 .wrap212{max-width:700px;margin:0 auto}',
'#queue212 h2{margin:4px 2px 14px}',
'@media(max-width:420px){#music212 h1{font-size:26px}.tabs212{gap:16px}.tabs212 button{font-size:17px}.t212{font-size:16px}}'
].join('\n');
document.head.appendChild(css);

/* ---------------- library UI ---------------- */
function build212(){
 var sec=el('pg-audio');
 if(!sec)return false;
 if(!el('music212')){
  var root=document.createElement('div');
  root.id='music212';
  root.innerHTML='<h1>مكتبة الصوتيات</h1>'
   +'<div class="tabs212" role="tablist">'
   +'<button data-tab212="downloads">تحميلاتي</button>'
   +'<button data-tab212="download">تحميل</button>'
   +'<button data-tab212="favs">المفضلة</button></div>'
   +'<div id="musicHead212"></div>'
   +'<input id="musicSearch212" class="search212" '
   +'placeholder="ابحث عن سورة أو قارئ…">'
   +'<div id="musicList212"></div>';
  sec.insertBefore(root,sec.firstChild);
  root.querySelectorAll('[data-tab212]').forEach(function(b){
   b.onclick=function(){
    tab212=b.dataset.tab212;
    if(tab212==='download')downloadStage212='reciters';
    query212='';var inp=el('musicSearch212');if(inp)inp.value='';
    render212()};
  });
  el('musicSearch212').oninput=function(){
   query212=this.value;render212();
  };
 }
 if(!el('mini212')){
  var mini=document.createElement('div');
  mini.id='mini212';mini.className='hidden212';
  mini.innerHTML='<div id="miniArt212"></div>'
   +'<div class="meta212"><div class="t212" id="miniTitle212"></div>'
   +'<div class="s212" id="miniRec212"></div></div>'
   +'<button class="miniBtn212" id="miniPrev212" aria-label="السابق">⏮</button>'
   +'<button class="miniBtn212" id="miniPlay212" aria-label="تشغيل أو إيقاف مؤقت">▶</button>'
   +'<button class="miniBtn212" id="miniNext212" aria-label="التالي">⏭</button>'
   +'<button class="miniBtn212" id="miniQueue212" aria-label="قائمة التشغيل">☰</button>';
  document.body.appendChild(mini);
  mini.onclick=function(e){
   if(e.target.closest('button'))return;
   openFull212();
  };
  el('miniPlay212').onclick=function(){toggle212()};
  el('miniPrev212').onclick=function(){step212(-1)};
  el('miniNext212').onclick=function(){step212(1)};
  el('miniQueue212').onclick=function(){openQueue212()};
 }
 if(!el('full212')){
  var full=document.createElement('div');
  full.id='full212';full.className='hidden212';
  full.innerHTML='<div class="fullTop212">'
   +'<button class="icon212" id="fullClose212" aria-label="إغلاق">⌄</button>'
   +'<b>الآن يُشغَّل</b>'
   +'<button class="icon212" id="fullQueue212" aria-label="قائمة التشغيل">☰</button></div>'
   +'<div class="fullBody212"><div id="fullArt212"></div>'
   +'<div id="fullTitle212"></div><div id="fullRec212"></div>'
   +'<div id="fullAyah212"></div>'
   +'<div class="seekRow212"><span id="cur212">0:00</span>'
   +'<input id="seek212" type="range" min="0" max="1000" value="0" '
   +'aria-label="تقدم الآية"><span id="dur212">0:00</span></div>'
   +'<div class="controls212">'
   +'<button class="mode212" id="shuffle212" aria-label="تشغيل عشوائي">🔀</button>'
   +'<button class="skip212" id="prev212" aria-label="السابق">⏮</button>'
   +'<button id="play212" aria-label="تشغيل أو إيقاف مؤقت">▶</button>'
   +'<button class="skip212" id="next212" aria-label="التالي">⏭</button>'
   +'<button class="mode212" id="repeat212" aria-label="التكرار">🔁</button></div>'
   +'<div class="fullTools212">'
   +'<button id="fav212">♡ المفضلة</button>'
   +'<button id="ayahPrev212">الآية السابقة</button>'
   +'<button id="ayahNext212">الآية التالية</button>'
   +'<button id="speed212">1× السرعة</button>'
   +'<button id="dl212">⬇ تحميل</button></div>'
   +'<p id="fullState212" style="opacity:.65"></p></div>';
  document.body.appendChild(full);
  el('fullClose212').onclick=closeFull212;
  el('fullQueue212').onclick=openQueue212;
  el('play212').onclick=function(){toggle212()};
  el('prev212').onclick=function(){step212(-1)};
  el('next212').onclick=function(){step212(1)};
  el('shuffle212').onclick=function(){
   prefs212.shuffle=!prefs212.shuffle;savePrefs212();sync212();
  };
  el('repeat212').onclick=function(){
   prefs212.repeat=(prefs212.repeat+1)%3;savePrefs212();
   applyRepeat212();sync212();
  };
  el('fav212').onclick=function(){toggleFav212(ensureCurrent212())};
  el('dl212').onclick=function(){download212(ensureCurrent212())};
  el('speed212').onclick=function(){
   var speeds=[0.5,0.75,1,1.25,1.5,2];
   var i=speeds.indexOf(prefs212.speed);
   prefs212.speed=speeds[(i+1)%speeds.length];
   savePrefs212();applySpeed212();sync212();
  };
  el('ayahPrev212').onclick=function(){skipAyah212(-1)};
  el('ayahNext212').onclick=function(){skipAyah212(1)};
  var seek=el('seek212');
  seek.addEventListener('pointerdown',function(){seeking212=true});
  seek.addEventListener('input',function(){
   var dur=+native212.durationMs||webDuration212();
   el('cur212').textContent=fmt212(dur*(+seek.value)/1000);
  });
  seek.addEventListener('change',function(){
   var dur=+native212.durationMs||webDuration212();
   seekTo212(dur*(+seek.value)/1000);
   seeking212=false;
  });
 }
 if(!el('queue212')){
  var q=document.createElement('div');
  q.id='queue212';q.className='hidden212';
  q.innerHTML='<div class="wrap212"><div class="fullTop212">'
   +'<button class="icon212" id="queueClose212" aria-label="إغلاق">⌄</button>'
   +'<h2>قائمة التشغيل</h2><span></span></div>'
   +'<div id="queueList212"></div></div>';
  document.body.appendChild(q);
  el('queueClose212').onclick=function(){
   q.classList.add('hidden212');
  };
 }
 return true;
}
function tracksForTab212(){
 var rec=selectedRec212(),q=norm212(query212),out=[];
 if(tab212==='download'&&downloadStage212==='reciters'){
  return reciters212().filter(function(r){
   return !q||norm212(r.name).indexOf(q)>=0
    ||norm212(r.folder).indexOf(q)>=0;
  }).map(function(r){return{reciterOnly:true,recId:r.id,surah:1}});
 }
 if(tab212==='favs'||tab212==='downloads'){
  var keys=tab212==='favs'?favs212().slice()
   :Object.keys(downloaded212);
  keys.forEach(function(k){
   var i=String(k).lastIndexOf('-');
   if(i<1)return;
   var t={recId:String(k).slice(0,i),surah:+String(k).slice(i+1)};
   if(!(t.surah>=1&&t.surah<=114))return;
   if(q&&norm212(surahName212(t.surah)).indexOf(q)<0
      &&norm212(recById212(t.recId).name).indexOf(q)<0)return;
   out.push(t);
  });
  return out;
 }
 for(var n=1;n<=114;n++){
  if(q&&norm212(surahName212(n)).indexOf(q)<0
     &&norm212(rec.name).indexOf(q)<0
     &&String(n)!==q)continue;
  out.push({recId:rec.id,surah:n});
 }
 return out;
}
function row212(t){
 if(t.reciterOnly){
  var r=recById212(t.recId);
  return '<div class="row212" data-rec212="'+esc212(r.id)+'">'
   +art212(r.id,(r.name||'ق').trim().charAt(0))+'<div class="meta212"><div class="t212">'
   +esc212(r.name)+'</div><div class="s212">114 سورة</div></div>'
   +'<span class="icon212">‹</span></div>';
 }
 var rec=recById212(t.recId),key=key212(t);
 var cur=ensureCurrent212();
 var playing=native212.active&&native212.key===key;
 var isCur=cur.recId===t.recId&&cur.surah===t.surah;
 var dl=downloaded212[key]!==undefined;
 return '<div class="row212'+(playing||isCur?' playing212':'')
  +'" data-track212="'+esc212(key)+'">'
  +art212(t.recId,t.surah)
  +'<div class="meta212"><div class="t212">'
  +esc212(surahName212(t.surah))+'</div><div class="s212">'
  +esc212(rec.name)+' • '+ayahCount212(t.surah)+' آية'
  +(dl?' • <span class="badge212">محمّلة ⬇</span>':'')
  +'</div></div>'
  +'<button class="icon212'+(isFav212(key)?' on212':'')
  +'" data-fav212="'+esc212(key)+'" aria-label="المفضلة">'
  +(isFav212(key)?'♥':'♡')+'</button>'
  +'<button class="icon212" data-dl212="'+esc212(key)
  +'" aria-label="تحميل">'+(dl?'✓':'⬇')+'</button></div>';
}
function render212(){
 if(!build212())return;
 refreshDownloaded212();
 document.querySelectorAll('[data-tab212]').forEach(function(b){
  b.classList.toggle('on212',b.dataset.tab212===tab212);
 });
 var list=tracksForTab212();
 var head=el('musicHead212');
 if(head){
  if(tab212==='download'&&downloadStage212==='surahs'){
   var recH=selectedRec212();
   head.innerHTML='<div class="row212" id="changeRec212">'
    +art212(recH.id,(recH.name||'ق').trim().charAt(0))+'<div class="meta212"><div class="t212">'
    +esc212(recH.name)+'</div><div class="s212">اختر السورة للاستماع أو التحميل</div></div>'
    +'<span class="badge212">تغيير الشيخ</span></div>';
   el('changeRec212').onclick=function(){
    downloadStage212='reciters';render212()};
  }else if(tab212==='download'){
   head.innerHTML='<p class="s212" style="margin:2px 2px 10px">اختر الشيخ أولًا</p>';
  }else head.innerHTML='';
 }
 var box=el('musicList212');
 box.innerHTML=list.length?list.map(row212).join('')
  :'<div class="empty212">'+(tab212==='downloads'
    ?'لا توجد سور محمّلة بعد — حمّل من تبويب «تحميل».'
    :'لا توجد نتائج هنا بعد.')+'</div>';
 box.querySelectorAll('[data-rec212]').forEach(function(row){
  row.onclick=function(){
   var s=el('audioReciter');
   if(s)s.value=row.dataset.rec212;
   current212={recId:row.dataset.rec212,
    surah:ensureCurrent212().surah,downloaded:false};
   tab212='download';downloadStage212='surahs';query212='';
   var inp=el('musicSearch212');if(inp)inp.value='';
   render212();sync212();
  };
 });
 box.querySelectorAll('[data-track212]').forEach(function(row){
  row.onclick=function(e){
   if(e.target.closest('button'))return;
   playTrack212(parseKey212(row.dataset.track212),list);
  };
 });
 box.querySelectorAll('[data-fav212]').forEach(function(b){
  b.onclick=function(){toggleFav212(parseKey212(b.dataset.fav212))};
 });
 box.querySelectorAll('[data-dl212]').forEach(function(b){
  b.onclick=function(){download212(parseKey212(b.dataset.dl212))};
 });
 sync212();
}
function parseKey212(key){
 var i=String(key).lastIndexOf('-');
 return{recId:String(key).slice(0,i),
        surah:+String(key).slice(i+1)};
}
function setSelects212(t){
 var r=el('audioReciter'),s=el('audioSurah');
 if(r)r.value=t.recId;
 if(s)s.value=t.surah;
}
function playTrack212(t,list){
 if(!t||!(t.surah>=1&&t.surah<=114))return false;
 refreshDownloaded212();
 current212={recId:t.recId,surah:t.surah,
  downloaded:downloaded212[key212(t)]!==undefined};
 if(list&&list.length&&!list[0].reciterOnly)
  queue212=list.map(function(x){
   return{recId:x.recId,surah:x.surah}});
 else if(!queue212.length)
  queue212=tracksForTab212().filter(function(x){
   return !x.reciterOnly});
 setSelects212(current212);
 started212=true;
 var ok=true;
 if(typeof window.audioPlay82==='function')
  ok=window.audioPlay82(current212.downloaded,1,0)!==false;
 applyRepeat212();applySpeed212();
 render212();sync212();
 return ok;
}
function toggle212(){
 var cur=ensureCurrent212();
 if(native212.active||started212){
  if(typeof window.audioToggle158==='function')
   window.audioToggle158();
  else{
   var a=el('audio');
   if(a){if(a.paused)a.play().catch(function(){});else a.pause()}
  }
 }else{
  /* first tap after opening: resume saved position if it is
     this track, otherwise start the shown track */
  var last=null;
  try{last=(typeof S!=='undefined'&&S.audio82)||null}catch(e){}
  if(last&&last.recId===cur.recId&&+last.surah===cur.surah
     &&typeof window.audioResume82==='function'){
   started212=true;window.audioResume82();applyRepeat212();applySpeed212();
  }else playTrack212(cur);
 }
 setTimeout(sync212,180);
}
function step212(delta){
 var cur=ensureCurrent212();
 if(!queue212.length)
  queue212=tracksForTab212().filter(function(x){
   return !x.reciterOnly});
 if(!queue212.length){
  queue212=[];
  for(var n=1;n<=114;n++)queue212.push({recId:cur.recId,surah:n});
 }
 var idx=-1;
 for(var i=0;i<queue212.length;i++)
  if(queue212[i].recId===cur.recId
     &&queue212[i].surah===cur.surah){idx=i;break}
 var next;
 if(prefs212.shuffle&&queue212.length>1){
  do{next=queue212[Math.floor(Math.random()*queue212.length)]}
  while(next.recId===cur.recId&&next.surah===cur.surah);
 }else{
  if(idx<0)idx=0;
  next=queue212[(idx+delta+queue212.length)%queue212.length];
 }
 return playTrack212(next,queue212);
}
function skipAyah212(delta){
 if(window.Android&&Android.skipAudioNative){
  Android.skipAudioNative(delta);
 }else if(native212.active){
  /* older bridge: restart at neighbouring ayah */
  var ayah=Math.max(1,(+native212.ayah||1)+delta);
  setSelects212(ensureCurrent212());
  if(typeof window.audioPlay82==='function')
   window.audioPlay82(!!native212.downloaded,ayah,0);
 }
 setTimeout(sync212,180);
}
function seekTo212(ms){
 ms=Math.max(0,Math.round(+ms||0));
 if(window.Android&&Android.seekAudioNative)
  Android.seekAudioNative(ms);
 else{
  var a=el('audio');
  if(a&&isFinite(a.duration))a.currentTime=ms/1000;
 }
 setTimeout(sync212,180);
}
function webDuration212(){
 var a=el('audio');
 return a&&isFinite(a.duration)?a.duration*1000:0;
}
function applySpeed212(){
 if(window.Android&&Android.setAudioSpeedNative){
  try{Android.setAudioSpeedNative(prefs212.speed)}catch(e){}
 }else{
  var a=el('audio');if(a)a.playbackRate=prefs212.speed;
 }
}
function applyRepeat212(){
 if(window.Android&&Android.setAudioRepeatNative){
  try{Android.setAudioRepeatNative(prefs212.repeat)}catch(e){}
 }
}
function toggleFav212(t){
 if(!t)return;
 var key=key212(t),arr=favs212(),i=arr.indexOf(key);
 if(i>=0)arr.splice(i,1);else arr.push(key);
 try{if(typeof save==='function')save()}catch(e){}
 render212();sync212();
}
function download212(t){
 if(!t)return;
 setSelects212(t);
 if(downloaded212[key212(t)]!==undefined){
  if(typeof toast==='function')toast('هذه السورة محمّلة داخل التطبيق ✓');
  return;
 }
 if(typeof window.audioDownload82==='function')
  window.audioDownload82();
 setTimeout(function(){refreshDownloaded212();render212()},1200);
}
function openFull212(){
 build212();el('full212').classList.remove('hidden212');sync212();
}
function closeFull212(){
 var f=el('full212');if(f)f.classList.add('hidden212');
}
function openQueue212(){
 build212();
 var cur=ensureCurrent212();
 if(!queue212.length)
  queue212=tracksForTab212().filter(function(x){
   return !x.reciterOnly});
 if(!queue212.length){
  queue212=[];
  for(var n=1;n<=114;n++)queue212.push({recId:cur.recId,surah:n});
 }
 refreshDownloaded212();
 var box=el('queueList212');
 box.innerHTML=queue212.map(row212).join('');
 box.querySelectorAll('[data-track212]').forEach(function(row){
  row.onclick=function(e){
   if(e.target.closest('button'))return;
   playTrack212(parseKey212(row.dataset.track212),queue212);
   el('queue212').classList.add('hidden212');
   openFull212();
  };
 });
 box.querySelectorAll('[data-fav212]').forEach(function(b){
  b.onclick=function(){
   toggleFav212(parseKey212(b.dataset.fav212));openQueue212();
  };
 });
 box.querySelectorAll('[data-dl212]').forEach(function(b){
  b.onclick=function(){download212(parseKey212(b.dataset.dl212))};
 });
 el('queue212').classList.remove('hidden212');
}

/* ---------------- sync with native state ---------------- */
function readNative212(){
 if(window.Android&&Android.audioPlaybackState){
  try{return JSON.parse(Android.audioPlaybackState()||'{}')}
  catch(e){return{active:false}}
 }
 var a=el('audio');
 if(a&&a.src&&!a.paused&&started212){
  var cur=ensureCurrent212();
  return{active:true,playing:true,key:key212(cur),
   surah:cur.surah,ayah:1,count:ayahCount212(cur.surah),
   downloaded:cur.downloaded,
   reciterName:recById212(cur.recId).name,
   surahName:surahName212(cur.surah),
   positionMs:(a.currentTime||0)*1000,
   durationMs:webDuration212(),reasons:[]};
 }
 return{active:false};
}
function sync212(){
 if(!build212())return;
 native212=readNative212();
 if(native212.active&&native212.key){
  var t=parseKey212(native212.key);
  if(t.surah>=1&&t.surah<=114)
   current212={recId:t.recId,surah:t.surah,
    downloaded:!!native212.downloaded};
 }
 var cur=ensureCurrent212(),rec=recById212(cur.recId);
 var playing=!!(native212.active&&native212.playing);
 var title=surahName212(cur.surah);
 /* mini */
 var mini=el('mini212');
 var showMini=started212||native212.active
  ||!!(typeof S!=='undefined'&&S.audio82);
 mini.classList.toggle('hidden212',!showMini
  ||!el('full212').classList.contains('hidden212'));
 el('miniArt212').innerHTML=art212(cur.recId,cur.surah);
 el('miniTitle212').textContent=title;
 el('miniRec212').textContent=rec.name
  +(native212.active?' • الآية '+(native212.ayah||1)
    +' من '+(native212.count||ayahCount212(cur.surah)):'');
 el('miniPlay212').textContent=playing?'❚❚':'▶';
 /* full */
 el('fullArt212').innerHTML=art212(cur.recId,cur.surah,true);
 el('fullTitle212').textContent=title;
 el('fullRec212').textContent=rec.name;
 el('fullAyah212').textContent=native212.active
  ?('الآية '+(native212.ayah||1)+' من '
    +(native212.count||ayahCount212(cur.surah))
    +(native212.downloaded?' • محمّلة':' • عبر الإنترنت'))
  :(ayahCount212(cur.surah)+' آية');
 el('play212').textContent=playing?'❚❚':'▶';
 el('shuffle212').classList.toggle('on212',prefs212.shuffle);
 var rep=el('repeat212');
 rep.classList.toggle('on212',prefs212.repeat>0);
 rep.textContent=prefs212.repeat===2?'🔂':'🔁';
 rep.title=prefs212.repeat===0?'التكرار: متوقف'
  :prefs212.repeat===1?'تكرار السورة':'تكرار الآية';
 var fav=el('fav212'),isFav=isFav212(key212(cur));
 fav.textContent=isFav?'♥ في المفضلة':'♡ المفضلة';
 refreshDownloaded212();
 el('dl212').textContent=
  downloaded212[key212(cur)]!==undefined?'✓ محمّلة':'⬇ تحميل';
 el('speed212').textContent=prefs212.speed+'× السرعة';
 var pos=+native212.positionMs||0,dur=+native212.durationMs||0;
 if(!native212.active){pos=0;dur=0}
 el('cur212').textContent=fmt212(pos);
 el('dur212').textContent=fmt212(dur);
 if(!seeking212)
  el('seek212').value=dur>0?Math.round(pos/dur*1000):0;
 var st=el('audioState');
 el('fullState212').textContent=
  native212.error?native212.error
  :(st&&native212.active?st.textContent:'');
 /* natural surah end -> next in playlist (repeat handled
    natively; manual stop has completed=false) */
 if(wasActive212&&!native212.active&&prefs212.repeat===0){
  var saved=null;
  if(window.Android&&Android.audioSavedPosition){
   try{saved=JSON.parse(Android.audioSavedPosition()||'{}')}
   catch(e){}
  }
  if(saved&&saved.completed&&saved.key===key212(cur)
     &&queue212.length>1){
   wasActive212=false;
   step212(1);
   return;
  }
 }
 wasActive212=!!native212.active;
}
setInterval(sync212,600);
[300,1000,2200,4000].forEach(function(ms){
 setTimeout(function(){build212();render212()},ms);
});
build212();render212();

/* back steps out of playlist/full player first */
var prevBack212=window.handleBack;
if(typeof prevBack212==='function'){
 window.handleBack=function(){
  var q=el('queue212'),f=el('full212');
  if(q&&!q.classList.contains('hidden212')){
   q.classList.add('hidden212');return true;
  }
  if(f&&!f.classList.contains('hidden212')){
   f.classList.add('hidden212');sync212();return true;
  }
  return prevBack212.apply(this,arguments);
 };
}
window.__v212={
 state:function(){
  var cur=ensureCurrent212();
  return{version:window.__bayanVersion,tab:tab212,
   rows:document.querySelectorAll('#musicList212 .row212').length,
   mini:!!el('mini212'),full:!!el('full212'),
   queue:queue212.length,current:cur,
   repeat:prefs212.repeat,shuffle:prefs212.shuffle,speed:prefs212.speed,stage:downloadStage212,
   fav:isFav212(key212(cur)),
   seek:!!el('seek212'),
   versionText:(Array.prototype.map.call(
    document.querySelectorAll('.sadaqa'),
    function(e){return e.textContent}).join(' ')
    .match(/البيان v\d+/)||[])[0]||null};
 },
 render:render212,openFull:openFull212,openQueue:openQueue212,
 playTrack:playTrack212,step:step212,toggle:toggle212,
 setTab:function(t){tab212=t;if(t==='download')downloadStage212='reciters';render212()},
 search:function(q){query212=q;render212()}
};
})();
