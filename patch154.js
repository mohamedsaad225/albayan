/* AlBayan v154 (2026-12-23): Mohamed, from ملفي «تحميلاتي» card -
   «عايز أقدر أشغل التحميلات من هنا». Before: tapping a downloaded
   surah in the card only navigated to الأدوات and selected it in
   the audio library; it never played. Now:
   - tapping any download in «تحميلاتي» plays it immediately, in
     place, staying on ملفي (downloaded files, offline);
   - if that reciter+surah is the last thing he listened to, it
     resumes from the saved ayah, otherwise from ayah 1;
   - «آخر ما سمعته» already resumed in place; both now show the
     live playback state inside the card with a stop button, so
     he never has to leave ملفي to see or stop what is playing.
   Playback itself is the existing audioPlay82/audioResume82
   queue (per-ayah files, position saved per ayah) - unchanged. */
(function(){
'use strict';
function el(id){return document.getElementById(id)}

var css=document.createElement('style');css.id='v154css';css.textContent=[
"#favAudio154{margin-top:10px}",
"#favAudio154 .mut{display:block;margin-bottom:8px}",
"#favAudioStop154{width:100%}"
].join('\n');
(document.body||document.head).appendChild(css);

/* ---------- playback state + stop inside the downloads card ---------- */
function ensureState154(){
 var card=el('fav82Card');if(!card)return null;
 var box=el('favAudio154');
 if(!box){
  box=document.createElement('div');box.id='favAudio154';
  box.innerHTML='<span class="mut" id="favAudioState154"></span>'
   +'<button class="ghost" id="favAudioStop154" style="display:none" '
   +'onclick="audioStop82()">⏹ إيقاف</button>';
  card.appendChild(box);
 }
 return box;
}
function mirrorState154(){
 var src=el('audioState'),dst=el('favAudioState154'),stop=el('favAudioStop154');
 if(!src||!dst)return;
 var txt=src.textContent||'';
 /* guarded: the mirror observer fires on every state write,
    rewriting the same text here flickers the card copy */
 if(dst.textContent!==txt)dst.textContent=txt;
 if(stop){var disp=
  /^(تشغيل المحمّلة|استماع عبر الإنترنت|متوقف مؤقتًا|جارٍ تحضير|تعذّر تشغيل)/
   .test(txt)?'':'none';
  if(stop.style.display!==disp)stop.style.display=disp;}
}
var mirrorWired154=false;
function wireMirror154(){
 if(mirrorWired154)return;
 var src=el('audioState');if(!src)return;
 mirrorWired154=true;
 new MutationObserver(mirrorState154)
  .observe(src,{childList:true,characterData:true,subtree:true});
 mirrorState154();
}

/* ---------- tap a download: play here, resume if it is the last ---------- */
window.openFavAudio82=function(key){
 var i=String(key).lastIndexOf('-'),
     recId=String(key).slice(0,i),surah=+String(key).slice(i+1);
 var r=el('audioReciter'),s=el('audioSurah');
 if(r&&window.RECITERS82&&RECITERS82.some(function(x){return x.id===recId}))
  r.value=recId;
 if(s)s.value=surah;
 var startAyah=1,last=(typeof S!=='undefined'&&S.audio82)||null;
 if(last&&last.recId===recId&&+last.surah===surah&&last.ayah>1)
  startAyah=last.ayah;
 ensureState154();wireMirror154();
 if(typeof audioPlay82==='function')audioPlay82(true,startAyah);
 mirrorState154();
};

/* «آخر ما سمعته» resumes in place (unchanged); make sure the card
   state/stop row exists before it starts so it is visible here. */
var origResume154=window.audioResume82;
if(typeof origResume154==='function'){
 window.audioResume82=function(){
  ensureState154();wireMirror154();
  var r=origResume154.apply(this,arguments);
  mirrorState154();
  return r;
 };
}

/* stopping from the card (or anywhere) updates the card at once */
var origStop154=window.audioStop82;
if(typeof origStop154==='function'){
 window.audioStop82=function(){
  var r=origStop154.apply(this,arguments);
  mirrorState154();
  return r;
 };
}

/* ---------- drawFav82: keep the card, add play hint + state row ---------- */
var origDrawFav154=window.drawFav82;
if(typeof origDrawFav154==='function'){
 window.drawFav82=function(){
  var r=origDrawFav154.apply(this,arguments);
  var body=el('fav82Body');
  if(body){
   body.querySelectorAll('.favitem[onclick^="openFavAudio82"]')
    .forEach(function(item){
     if(item.textContent.indexOf('اضغط للتشغيل')<0){
      var hint=document.createElement('span');
      hint.className='mut';hint.textContent=' — اضغط للتشغيل ▶';
      item.appendChild(hint);
     }
    });
  }
  ensureState154();wireMirror154();mirrorState154();
  return r;
 };
}

/* ---------- version labels (after patch153's 400/1500ms timers) ---------- */
function ver154(){return window.__bayanVersion||154}
function fixVersionLabels154(){
 try{
  var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=walker.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v'+ver154())<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v'+ver154());
  }
 }catch(e){}
}
/* patch153's label timers (400/1500ms) would rewrite v153 over
   this; re-fix on any later text change instead of racing timers */
var labelObs154=null;
function wireLabel154(){
 if(labelObs154||!document.body)return;
 labelObs154=new MutationObserver(function(records){
  for(var i=0;i<records.length;i++){
   var t=records[i].target;
   if(t&&t.nodeType===3&&/البيان v1\d\d/.test(t.nodeValue)
      &&t.nodeValue.indexOf('البيان v'+ver154())<0){fixVersionLabels154();return}
   var added=records[i].addedNodes||[];
   for(var j=0;j<added.length;j++){
    if(added[j].textContent&&/البيان v1\d\d/.test(added[j].textContent)
       &&added[j].textContent.indexOf('البيان v'+ver154())<0){
     fixVersionLabels154();return}
   }
  }
 });
 labelObs154.observe(document.body,
  {childList:true,characterData:true,subtree:true});
}
function boot154(){
 ensureState154();wireMirror154();mirrorState154();
 fixVersionLabels154();wireLabel154();
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',boot154);
else boot154();
setTimeout(boot154,500);
setTimeout(boot154,1600);
setTimeout(boot154,3200);

window.__v154={version:154,
 hadithSearch:window.__v153&&window.__v153.hadithSearch,
 normH:window.__v153&&window.__v153.normH,
 fitAzkar:window.__v153&&window.__v153.fitAzkar,
 applyLang:window.__v153&&window.__v153.applyLang,
 EN:window.__v153&&window.__v153.EN,
 PH:window.__v153&&window.__v153.PH,
 hadithState:window.__v153&&window.__v153.hadithState,
 buildHadithIndex:window.__v153&&window.__v153.buildHadithIndex};
['__v153','__v152','__v151','__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){if(window[k])window[k].version=154});
})();
