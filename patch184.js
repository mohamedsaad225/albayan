/* AlBayan v184 (2026-12-24): Mohamed copied RAW/CONVERTED/PH
   from v183, Baqara 7-10, clean recitation this time.
   Alignment quality 0.993, 43/45 words exact. The only two
   mismatches are the iqlab words: هم (expected هuن, heard
   هuم) and أليمًا (expected ءaلIمuن, heard ءaلIمuم). The
   engine writes iqlab as small meem U+06FE; expected ŋ
   maps to ن. patch183 was supposed to unify U+06FE->ن by
   wrapping __v176.heardRaw, but his CONVERTED still shows
   هuم and doubled consonants (وو نن يي مم), i.e. that
   wrapper is not in effect on his device, so those two
   words can never be cleared by reconciliation.
   Fix that cannot be bypassed: preprocess data.heardRaw
   in the OUTERMOST onGoldenProgress wrapper (patch184
   loads last), before reconcile179 and the diagnostic
   box ever see it. U+06FE -> ن. Doubled consonants are
   left alone: expected forms carry the same doubles
   (ñ->نن, m̃->مم, w̃->وو, j̃->يي) and they matched.
   CATCH stays off: this only clears false reds. */
(function(){
'use strict';
window.__bayanVersion=184;
try{APP_VER=184;}catch(e){}
function fix184(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v184')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v184');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix184);
else fix184();
[400,1200,2600].forEach(function(ms){setTimeout(fix184,ms)});
['__v183','__v182','__v181','__v180','__v179','__v178','__v177',
 '__v176','__v175','__v174','__v169'].forEach(function(k){
  if(window[k])window[k].version=184;});
if(typeof window.onGoldenProgress==='function'){
 var prev184=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  try{
   if(data&&typeof data.heardRaw==='string')
    data.heardRaw=data.heardRaw.replace(/\u06FE/g,'\u0646');
  }catch(e){}
  return prev184.apply(this,arguments);
 };
}
window.__v184={version:184};
})();
