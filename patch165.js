/* AlBayan v165 (2026-12-24): Mohamed recited Al-Fatiha on
   v164 and بسم الله الرحمن الرحيم + العالمين came out red,
   5 wrong / 3 correct, then the session stopped.
   Three stacked causes, all in our glue, none in his voice:
   1) mic gain started at 3.5x (v136) so the first ayah was
      soft-clipped before the gain could fall - fixed natively
      in TasmeeMicReader (gain starts at 1, fast release).
   2) patch140 assigned an aligned heard-strip token as a
      word's spoken text, and the verdict layers then judged
      that borrowed token: a correct word could turn WRONG.
      Spoken text now comes only from the engine per word.
      Doubt is still never CORRECT (excluded -> UNCERTAIN).
   3) patch157's heard-belongs gate rejected progress events
      whose readable text did not token-match the range, which
      froze the session mid-surah. Removed in patch157: the
      native session token + surah/range/word-structure checks
      are the guard; heard text is display, never a gate.
   Heard segmentation (patch164) is exact-only now: a glued
   token is split only when expected words cover it exactly,
   so the strip can never mangle what he said. */
(function(){
'use strict';
window.__bayanVersion=165;
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v165');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels165(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v165')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v165');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels165);
else fixVersionLabels165();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels165,ms)});
['__v164','__v163','__v162','__v161','__v160','__v159','__v158',
 '__v157','__v156','__v155','__v154','__v153','__v152','__v151',
 '__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){if(window[k])window[k].version=165;});

/* Verdict layers stay, but they may only judge from the
   engine's own per-word spoken text - patch140 no longer
   assigns an aligned heard-strip token as a word's spoken
   text, which was turning correct words red. */
/* Heard garble that only DROPS consonants (المين for
   العالمين: ع swallowed by mic/engine) is doubt, never a
   wrong word: keep engine CORRECT/HARAKAT, and an engine
   WRONG becomes UNCERTAIN, not red. A substituted consonant
   (عليكم, ولا, سراط) still goes through the strict layers. */
try{
 if(typeof window.adjustGoldenWord==='function'){
  var prevAdjust165=window.adjustGoldenWord;
  window.adjustGoldenWord=function(w){
   try{
    if(w&&w.spoken&&w.t&&!/\s/.test(String(w.spoken).trim())&&
       typeof tasmeeSkeleton==='function'){
     var a=tasmeeSkeleton(w.spoken),b=tasmeeSkeleton(w.t);
     if(a&&b&&a!==b&&a.length>=2&&b.length>a.length){
      var i=0;for(var j=0;j<b.length&&i<a.length;j++)
       if(a[i]===b[j])i++;
      if(i===a.length){ /* spoken = expected minus consonants */
       if(w.s==='WRONG')w.s='UNCERTAIN';
       return w;
      }
     }
    }
   }catch(e){}
   return prevAdjust165(w);
  };
 }
}catch(e){}
window.__v165={version:165};
})();
