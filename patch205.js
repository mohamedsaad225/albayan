/* AlBayan v205 (Mohamed, 2026-12-25): v203 caught «ولا» for «وما» but
   missed «بمؤمنون» for «بمؤمنين». The fix is in the native SaadJudge:
   ينَ/ونَ with a final vowel (the common mid-ayah form) and pronoun
   endings with ikhfa shafawi (هُمْ بِـ) now generate alternatives,
   ending swaps flag at a lighter margin, and a local ending-window
   GOP backs up the global margin. Shape/nav untouched from v203.
   Local test build only — nothing published. */
(function(){
'use strict';
window.__bayanVersion=205;
try{APP_VER=205;}catch(e){}

/* take back the version-text setter from patch203 for v205 */
try{
 var cdDesc205=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc205&&cdDesc205.set&&cdDesc205.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc205.enumerable,
   get:function(){return cdDesc205.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v\d+/.test(v))
     v=v.replace(/البيان v\d+/g,'البيان v205');
    cdDesc205.set.call(this,v);
   }});
 }
}catch(e){}
function fix205(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v\d+/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v205')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v\d+/g,'البيان v205');
  }
 }catch(e){}
}
setInterval(fix205,1000);
[400,1400,3000].forEach(function(ms){setTimeout(fix205,ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix205);
else fix205();

window.__v205={
 state:function(){
  return{
   version:window.__bayanVersion,
   versionText:(Array.prototype.map.call(
     document.querySelectorAll('.sadaqa'),
     function(e){return e.textContent}).join(' ')
     .match(/البيان v\d+/)||[])[0]||null};
 }};
})();
