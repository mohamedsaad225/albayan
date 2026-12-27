/* AlBayan v190 clean build: diagnostic box (180/181),
   EVENTS187 log and FIRST/FINAL188 logging removed.
   Kept, as proven on Mohamed's device raw: converter
   (176/188 IPA unification), alignment fix (183), iqlab
   unification (184), catch enabled (185), sticky catch
   (186), particle check + report-card repair (189).
   Evidence from his 44 copied events: every partial reads
   وما / بمؤمنين exact, no ولا / مؤمنون ever reached JS,
   so the engine corrects the deliberate error upstream
   of onGoldenProgress; no UI layer can catch what it
   never receives. */
(function(){
'use strict';
window.__bayanVersion=190;
try{APP_VER=190;}catch(e){}
function fix190(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v190')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v190');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix190);
else fix190();
[400,1200,2600].forEach(function(ms){setTimeout(fix190,ms)});
['__v189','__v188','__v186','__v185','__v184','__v183','__v182',
 '__v179','__v178','__v177','__v176','__v175','__v174','__v169']
 .forEach(function(k){if(window[k])window[k].version=190;});
window.__v190={version:190};
})();
