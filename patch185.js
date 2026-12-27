/* AlBayan v185: CATCH enabled in patch179 final raw-phoneme
   reconciliation (see patch179 CATCH179). Diagnostic box
   (180) + PH (181) kept for this test build only. */
(function(){
'use strict';
window.__bayanVersion=185;
try{APP_VER=185;}catch(e){}
function fix185(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v185')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v185');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix185);
else fix185();
[400,1200,2600].forEach(function(ms){setTimeout(fix185,ms)});
['__v184','__v183','__v182','__v181','__v180','__v179','__v178',
 '__v177','__v176','__v175','__v174','__v169'].forEach(function(k){
  if(window[k])window[k].version=185;});
window.__v185={version:185,catchEnabled:true};
})();
