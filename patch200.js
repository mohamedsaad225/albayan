/* AlBayan v200 (Mohamed, 2026-12-25): محرك السعد — muaalem phoneme
   CTC on-device (ONNX int8, offline) analysing the same session audio
   Golden hears. Raw phonemes + tajweed signals during the session;
   at the end, a generic GOP judgement over generated alternatives
   (pronoun endings هم/كم/هن/كن/هما/كما/نا/ني, ين/ون, ما/لا, sensitive
   phonemes) — e.g. «غير المغضوب عليهم» said as عليكم is caught.
   Golden verdicts are unchanged; Saad is shown in its own panel.
   QML 1.0 licence conditions honoured in the UI: visible AI notice,
   not a substitute for a qualified teacher, app free, no ads.
   Local test build only — nothing published. */
(function(){
'use strict';
window.__bayanVersion=200;
try{APP_VER=200;}catch(e){}

/* patch199 hijacked nodeValue to force v199; take it back for v200 */
try{
 var cdDesc200=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc200&&cdDesc200.set&&cdDesc200.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc200.enumerable,
   get:function(){return cdDesc200.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v\d+/.test(v))
     v=v.replace(/البيان v\d+/g,'البيان v200');
    cdDesc200.set.call(this,v);
   }});
 }
}catch(e){}
function fix200(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v\d+/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v200')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v\d+/g,'البيان v200');
  }
 }catch(e){}
}

var QML_NOTICE='تنبيه: محرك السعد ذكاء اصطناعي قد يخطئ، وليس بديلًا عن معلّم مُجاز. التطبيق مجاني وبلا إعلانات.';
var lastSaad=null;

var css=document.createElement('style');
css.textContent=
'#saad200{margin:6px 14px;padding:8px 10px;border:1px solid #a98a56;'+
'border-radius:10px;background:#0003;color:inherit;font-size:14px;line-height:1.6}'+
'#saad200 .saadttl{font-weight:800}'+
'#saad200 .saadnotice{font-size:12.5px;opacity:.85}'+
'#saad200 .saadraw{direction:rtl;font-size:16px;word-break:break-all}'+
'#saad200 .saadsus{color:#ff9d8a;font-weight:700}'+
'#saad200 .saadunc{color:#e8c766}'+
'#saad200 .saadnote{font-size:13px;opacity:.92}'+
'#saad200 .saadmeta{font-size:12px;opacity:.75}';
document.head.appendChild(css);

function esc200(s){
 return String(s==null?'':s).replace(/&/g,'&amp;')
  .replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function panelHTML200(){
 var h='<div class="saadttl">🧠 محرك السعد — يسمع ما قلته فعلًا</div>'
  +'<div class="saadnotice">'+esc200(QML_NOTICE)+'</div>';
 var d=lastSaad;
 if(!d){
  h+='<div class="saadnote">يبدأ التحليل مع جلسة التسميع، وتظهر هنا الفونيمات الخام وإشارات التجويد، ثم حكم المواضع الحساسة (نهايات الضمائر، ين/ون، ما/لا) عند نهاية الجلسة.</div>';
  return h;
 }
 h+='<div class="saadraw">🎧 خام السعد: '+esc200(d.raw||'—')+'</div>';
 if(d.rawRuns&&d.rawRuns!==d.raw)
  h+='<div class="saadnote">الخام بالمدد: '+esc200(d.rawRuns)+'</div>';
 var sg=d.signals||{};
 h+='<div class="saadnote">إشارات: إخفاء ں×'+(sg.ikhfaFrames||0)
  +' • إقلاب ۾×'+(sg.iqlabFrames||0)
  +' • قلقلة ڇ×'+(sg.qalqalaFrames||0)
  +' ('+esc200(sg.qalqala||'')+'، logp ‏'+(sg.qalqalaMaxLogp==null?'—':sg.qalqalaMaxLogp)+')'
  +' • أطول ميم ×'+(sg.maxMeemRun||0)
  +' • أطول مد ×'+(sg.maxMaddRun||0)+' إطارًا</div>';
 (d.notes||[]).forEach(function(n){
  h+='<div class="saadnote">• '+esc200(n)+'</div>';});
 var vs=d.verdicts||[];
 if(true){
  var sus=vs.filter(function(v){return v.status==='suspect'});
  var unc=vs.filter(function(v){return v.status==='uncertain'});
  var ok=vs.filter(function(v){return v.status==='ok'});
  if(sus.length){
   sus.forEach(function(v){
    h+='<div class="saadsus">⚠ آية '+v.ayah+' «'+esc200(v.word)
     +'»: سمعها السعد أقرب إلى '+esc200(v.alt)
     +' (فرق GOP ‏'+v.margin+(v.local!=null?'، محلي ‏'+v.local:'')+')</div>';});
  }else{
   h+='<div class="saadnote">✓ لا مواضع مشتبه فيها عند السعد في المواضع الحساسة.</div>';
  }
  unc.forEach(function(v){
   h+='<div class="saadunc">❔ آية '+v.ayah+' «'+esc200(v.word)
    +'»: غير مؤكدة (أقرب بديل '+esc200(v.alt)
    +'، فرق GOP ‏'+v.margin+(v.local!=null?'، محلي ‏'+v.local:'')+') — لم تُحسب خطأ.</div>';});
  h+='<div class="saadmeta">مواضع حساسة سليمة عند السعد: '+ok.length
   +' • مرشحات مولّدة لكل كلمة حتى '+
   vs.reduce(function(m,v){return Math.max(m,v.candidates||0)},0)+'</div>';
 }
 if(d.diag)h+='<div class="saadmeta">تشخيص: '+esc200(d.diag)+'</div>';
 h+='<div class="saadmeta">'+(d['final']?'نتيجة نهائية':'حكم لايف أثناء الجلسة…')
  +' • صوت '+(d.seconds||0)+'ث • إطارات '+(d.frames||0)
  +' • استدلال '+(d.inferMs||0)+'ms'
  +(d.judgeMs!=null?' • حكم '+d.judgeMs+'ms':'')
  +' • تحميل النموذج '+(d.loadMs==null?'—':d.loadMs)+'ms</div>';
 return h;
}
function ensurePanel200(){
 try{
  var panel=document.getElementById('saad200');
  if(!panel){
   panel=document.createElement('div');
   panel.id='saad200';
   panel.setAttribute('aria-label','محرك السعد');
  }
  var heard=document.getElementById('gHeard');
  var page=document.getElementById('pg-tasmee');
  if(heard&&heard.parentNode){
   if(panel.parentNode!==heard.parentNode||panel.previousSibling!==heard)
    heard.parentNode.insertBefore(panel,heard.nextSibling);
  }else if(page){
   if(panel.parentNode!==page||panel!==page.firstChild)
    page.insertBefore(panel,page.firstChild);
  }else return false;
  var html=panelHTML200();
  if(panel.innerHTML!==html)panel.innerHTML=html;
  return true;
 }catch(e){return false}
}
window.onSaadResult=function(data){
 lastSaad=data||null;
 ensurePanel200();
};

/* ---- expected words + IPA phonemes -> native Saad judgement ---- */
function expectedJson200(s,from,to){
 if(!(window.PHONEMES&&PHONEMES.v))return null;
 var ayahs=[];
 for(var a=from;a<=to;a++){
  var ph=PHONEMES.v[s+':'+a]||[];
  var words=[];
  try{
   if(window.TS&&TS.s===s&&typeof tasmeeWords==='function')
    words=tasmeeWords(a);
   else if(window.QURAN&&typeof ayahWords==='function'){
    words=ayahWords(QURAN[s-1].ayahs[a-1][1]);
    if(a===1&&s!==1&&s!==9)words=words.slice(4);
   }
  }catch(e){words=[];}
  var ws=[];
  for(var i=0;i<Math.max(ph.length,words.length);i++)
   ws.push({t:words[i]||'',ph:ph[i]||''});
  ayahs.push({n:a,words:ws});
 }
 return JSON.stringify({sura:s,from:from,to:to,ayahs:ayahs});
}
var sentKey200='';
function sendExpected200(){
 try{
  if(!(window.Android&&Android.setSaadExpected))return false;
  if(!(window.TS&&TS.goldenOn))return false;
  var key=TS.s+':'+TS.from+'-'+TS.to+':'+(TS.nativeToken160||0);
  if(key===sentKey200)return true;
  var json=expectedJson200(TS.s,TS.from,TS.to);
  if(!json){
   if(typeof loadPhonemes==='function')loadPhonemes();
   return false;
  }
  Android.setSaadExpected(json);
  sentKey200=key;
  return true;
 }catch(e){return false}
}
setInterval(function(){ensurePanel200();sendExpected200();fix200();},1000);
[400,1400,3000].forEach(function(ms){
 setTimeout(function(){ensurePanel200();fix200();},ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',function(){ensurePanel200();fix200();});
else{ensurePanel200();fix200();}
try{
 new MutationObserver(function(){ensurePanel200();})
  .observe(document.documentElement,{childList:true,subtree:true});
}catch(e){}

window.__v200={
 notice:QML_NOTICE,
 expectedJson:expectedJson200,
 sendExpected:sendExpected200,
 render:function(d){window.onSaadResult(d);return true;},
 state:function(){
  var p=document.getElementById('saad200');
  return{
   panel:!!p,
   noticeShown:!!(p&&p.textContent.indexOf('ذكاء اصطناعي')>=0
     &&p.textContent.indexOf('ليس بديلًا عن معلّم مُجاز')>=0
     &&p.textContent.indexOf('مجاني وبلا إعلانات')>=0),
   rawShown:!!(p&&lastSaad&&p.textContent.indexOf(lastSaad.raw||'§')>=0),
   suspectShown:!!(p&&p.querySelector('.saadsus')),
   versionText:(Array.prototype.map.call(
     document.querySelectorAll('.sadaqa'),
     function(e){return e.textContent}).join(' ')
     .match(/البيان v\d+/)||[])[0]||null};
 }};
})();
