/* AlBayan v168 (2026-12-24): version label only.
   The v168 fix is native (AudioPlaybackService): a
   notification sound no longer pauses the recitation -
   it only lowers the volume briefly. A call still pauses.
   Mohamed: nothing else in the app changes. */
(function(){
'use strict';
window.__bayanVersion=168;
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v168');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels168(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v168')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v168');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels168);
else fixVersionLabels168();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels168,ms)});
['__v166','__v164','__v163','__v162','__v161','__v160','__v159',
 '__v158','__v157','__v156','__v155','__v154','__v153','__v152',
 '__v151','__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){if(window[k])window[k].version=168;});
})();
