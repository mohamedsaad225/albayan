/* AlBayan v155 (2026-12-23): prayer widget fits every size (native
   layout/provider change); carries v154 play-downloads-in-place.
   This patch only bumps the version label/markers. */
(function(){
'use strict';
function boot155(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue))
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v155');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',boot155);
else boot155();
setTimeout(boot155,500);
setTimeout(boot155,1600);
setTimeout(boot155,3200);
window.__v155={version:155,
 hadithSearch:window.__v154&&window.__v154.hadithSearch,
 normH:window.__v154&&window.__v154.normH,
 fitAzkar:window.__v154&&window.__v154.fitAzkar,
 applyLang:window.__v154&&window.__v154.applyLang,
 EN:window.__v154&&window.__v154.EN,
 PH:window.__v154&&window.__v154.PH,
 hadithState:window.__v154&&window.__v154.hadithState,
 buildHadithIndex:window.__v154&&window.__v154.buildHadithIndex};
['__v154','__v153','__v152','__v151','__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){if(window[k])window[k].version=155});
})();
