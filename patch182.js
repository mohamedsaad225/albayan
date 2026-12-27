/* AlBayan v182: replaced patch176+patch179 (converter fix,
   CATCH off in both). Diagnostic box (180) + PH (181) kept
   for this test build only. */
(function(){
'use strict';
window.__bayanVersion=182;
try{APP_VER=182;}catch(e){}
function fix182(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v182')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v182');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix182);
else fix182();
[400,1200,2600].forEach(function(ms){setTimeout(fix182,ms)});
})();
