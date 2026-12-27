/* AlBayan v178 (2026-12-24): Mohamed tested v177 -
   "نفس المشكله". Root cause found in the wrapper chain,
   not in the phoneme math: patch169/174 judge BEFORE
   calling the previous onGoldenProgress (which snapshots
   TS.verdicts and drawGolden()s), but patch175/176/177
   judge AFTER prev returns. So every raw-phoneme flip
   mutated the data object after the UI verdicts were
   already copied and drawn; the next engine event
   arrives as fresh JSON, so the flip was never visible
   on screen. The golden tests passed because they
   inspected the mutated data object, not TS.verdicts.
   Fix: run judge175 + judgeRaw176 + judge177 BEFORE
   prev, in their original order, so flips land in the
   verdicts snapshot and the draw. Their post-render
   re-runs inside prev are then no-ops on already-flipped
   words. adjustGoldenWord cannot undo a raw WRONG: its
   restore only fires when the word entered CORRECT/
   HARAKAT, and a raw-flipped word enters WRONG.
   Diagnostic (existing gDiag line only, report shape
   untouched): on settled/final/complete events, show
   the raw stream tail exactly as it reached JS, whether
   it carries vowel markers, and how many words the raw
   layers flipped pre-render. If Mohamed still sees no
   catch, one screenshot of that line separates the
   remaining hypotheses: no vowel markers = heardRaw
   shape/gate; markers present but ending already
   correct in raw = engine/forced-alignment correction;
   flips>0 but word green = render path again. */
(function(){
'use strict';
window.__bayanVersion=178;
try{APP_VER=178;}catch(e){}
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v178');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels178(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v178')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v178');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels178);
else fixVersionLabels178();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels178,ms)});
['__v177','__v176','__v175','__v174','__v169','__v168','__v166',
 '__v164','__v163','__v162','__v161','__v160','__v159','__v158',
 '__v157','__v156','__v155','__v154','__v153','__v152','__v151',
 '__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){
  if(window[k])window[k].version=178;});

/* Second half of the same bug, caught by the new
   verdicts-snapshot trap: base adjustGoldenWord (and
   the patch140 phoneme guard) downgrade WRONG ->
   UNCERTAIN when the READABLE spoken skeleton matches
   the mushaf word - exactly the ين/ون collapse, since
   readable is where the ending was already merged.
   A word flipped by raw-phoneme i'rab evidence
   (_raw176/_raw177/_ph175) must survive adjust. */
if(typeof window.adjustGoldenWord==='function'){
 var prevAdjust178=window.adjustGoldenWord;
 window.adjustGoldenWord=function(w){
  var r=prevAdjust178(w);
  try{
   if(w&&!w.excluded&&
      (w._raw177==='irab'||w._ph175==='irab'||
       (w._raw176==='irab'&&!w._raw177))){
    w.s='WRONG';w.reason='wrong_word';
   }
  }catch(e){}
  return r;
 };
}
var diag178={rawTail:'',readableTail:'',vowelMarkers:false,
 flips175:0,flips176:0,flips177:0,events:0};
function judgePre178(data){
 var f={f175:0,f176:0,f177:0};
 try{
  if(window.__v175&&window.__v175.judge)
   f.f175=window.__v175.judge(data)||0;
 }catch(e){}
 try{
  if(window.__v176&&window.__v176.judgeRaw)
   f.f176=window.__v176.judgeRaw(data)||0;
 }catch(e){}
 try{
  if(window.__v177&&window.__v177.judge)
   f.f177=window.__v177.judge(data)||0;
 }catch(e){}
 return f;
}
if(typeof window.onGoldenProgress==='function'){
 var prevProgress178=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  var f={f175:0,f176:0,f177:0};
  try{
   if(data&&Array.isArray(data.ayahs))f=judgePre178(data);
  }catch(e){}
  var r=prevProgress178.apply(this,arguments);
  try{
   if(data&&(data.settled||data['final']||data.complete)){
    var raw=String(data.heardRaw||'');
    diag178.rawTail=raw.slice(-90);
    diag178.readableTail=
     String(data.heardReadable||'').slice(-60);
    diag178.vowelMarkers=/[aiuAIU]/.test(raw);
    diag178.flips175=f.f175;diag178.flips176=f.f176;
    diag178.flips177=f.f177;diag178.events++;
    var dg=document.getElementById('gDiag');
    if(dg)dg.textContent='تشخيص فونيمات: خام «'+
     (diag178.rawTail||'فارغ')+'» • علامات حركات '+
     (diag178.vowelMarkers?'موجودة':'غير موجودة')+
     ' • قلبات قبل الرسم '+(f.f175+f.f176+f.f177);
   }
  }catch(e){}
  return r;
 };
}
window.__v178={version:178,judgePre:judgePre178,diag:diag178};
})();
