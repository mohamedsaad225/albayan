/* AlBayan v204 (Mohamed, 2026-12-25): v203 caught «ولا» for «وما» but
   missed «بمؤمنون» for «بمؤمنين». The fix is in the native SaadJudge:
   ينَ/ونَ with a final vowel (the common mid-ayah form) and pronoun
   endings with ikhfa shafawi (هُمْ بِـ) now generate alternatives,
   ending swaps flag at a lighter margin, and a local ending-window
   GOP backs up the global margin. Shape/nav untouched from v203.
   Local test build only — nothing published. */
(function(){
'use strict';
window.__bayanVersion=204;
try{APP_VER=204;}catch(e){}

/* take back the version-text setter from patch203 for v204 */
try{
 var cdDesc204=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc204&&cdDesc204.set&&cdDesc204.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc204.enumerable,
   get:function(){return cdDesc204.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v\d+/.test(v))
     v=v.replace(/البيان v\d+/g,'البيان v204');
    cdDesc204.set.call(this,v);
   }});
 }
}catch(e){}
function fix204(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v\d+/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v204')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v\d+/g,'البيان v204');
  }
 }catch(e){}
}
setInterval(fix204,1000);
[400,1400,3000].forEach(function(ms){setTimeout(fix204,ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix204);
else fix204();

window.__v204={
 state:function(){
  return{
   version:window.__bayanVersion,
   versionText:(Array.prototype.map.call(
     document.querySelectorAll('.sadaqa'),
     function(e){return e.textContent}).join(' ')
     .match(/البيان v\d+/)||[])[0]||null};
 }};
})();
