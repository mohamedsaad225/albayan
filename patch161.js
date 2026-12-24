/* AlBayan v161 (2026-12-24): tajweed words stay connected.
   Mohamed page 175: coloured letters were disconnected and the
   colour cut each word apart. Root cause: .mline .mw is
   inline-flex, so every coloured fragment became its own flex
   item and Arabic shaping broke at each colour boundary; and
   tajHTML put ZWJ around every colour span, which breaks the
   letter+tashkeel cluster itself. Fix: no ZWJ at colour
   boundaries, and the typesetter (index.html tokenize) wraps all
   fragments of a word in ONE inner span (.mww161) - a single
   flex item, a single inline shaping run. Verified visually:
   coloured word widths then match plain rendering exactly.
   Normal mushaf and the ayah medallion are untouched. */
(function(){
'use strict';
window.__bayanVersion=161;
var css=document.createElement('style');css.id='v161css';
css.textContent=[
".mline .mw>.mww161{display:inline}",
/* safety: no other flex container may split a coloured word */
".mline .mw{flex-wrap:nowrap}"
].join('\n');
(document.body||document.head).appendChild(css);

/* version labels: v161 wins, same-value writes dropped */
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v161');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels161(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v161')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v161');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels161);
else fixVersionLabels161();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels161,ms)});

['__v160','__v159','__v158','__v157','__v156','__v155','__v154',
 '__v153','__v152','__v151','__v150','__v149','__v148','__v147',
 '__v146','__v140'].forEach(function(k){
  if(window[k])window[k].version=161;
 });

/* v161 extreme-diagnosis blockers (audit 2026-12-24):
   1) Tasmee3 was dead from the main start button: patch157's
      startTasmee wrapper minted its small session AFTER the
      session (and native token) had started, overwriting
      session157, so acceptGolden157 rejected every native
      event. Re-align session157 with the native token after
      startTasmee returns (covers auto-detect/retry too).
   2) Bell adhan taps called openTarget157 directly, bypassing
      patch158's Tools routing - alias it to the 158 wrapper.
   3) Backup confirm also applies the stashed native prefs
      (native now stashes instead of applying before confirm). */
if(typeof window.startTasmee==='function'){
 var prevStartTasmee161=window.startTasmee;
 window.startTasmee=function(){
  var r=prevStartTasmee161.apply(this,arguments);
  try{
   if(typeof TS!=='undefined'&&TS&&TS.nativeToken160){
    TS.session157=TS.nativeToken160;TS._dead157=false;
   }
  }catch(e){}
  return r;
 };
}
if(typeof window.openTarget156==='function')
 window.openTarget157=window.openTarget156;
/* v162 import hardening (import part only):
   - data.S as an ARRAY is rejected: typeof [] is 'object', so the
     old check accepted it, then localStorage 'bayan' became a
     JSON array and the app state was corrupt on reload.
   - Native prefs are applied only AFTER the JS confirm has fully
     succeeded (the old order applied them first, so a JS-side
     failure - e.g. localStorage quota - left native alarms/widget
     changed while the JS state was not). Success is verified by
     reading back exactly what confirmImport82 writes; on any
     mismatch the native stash is discarded, never applied. */
function plainState161(v){
 return !!v&&typeof v==='object'&&!Array.isArray(v);
}
function discardNative161(){
 try{
  if(window.Android&&Android.discardNativeImport)
   Android.discardNativeImport();
 }catch(e){}
}
if(typeof window.onImportBackup==='function'){
 var prevOnImport161=window.onImportBackup;
 window.onImportBackup=function(json){
  var data=null;
  try{data=JSON.parse(json)}catch(e){data=null}
  if(data&&data.app==='albayan'&&!plainState161(data.S)){
   discardNative161();
   if(typeof toast==='function')
    toast('ملف غير صالح — لم تتغير بياناتك');
   return;
  }
  return prevOnImport161.apply(this,arguments);
 };
}
if(typeof window.confirmImport82==='function'){
 var prevConfirm161=window.confirmImport82;
 window.confirmImport82=function(){
  var data=window.__pendingImport82;
  if(!data||!plainState161(data.S)){
   discardNative161();
   if(typeof toast==='function')
    toast('ملف غير صالح — لم تتغير بياناتك');
   return;
  }
  var r=prevConfirm161.apply(this,arguments);
  var ok=false;
  try{
   ok=localStorage.getItem('bayan')===JSON.stringify(data.S)
    &&(!data.engine
       ||localStorage.getItem('bayan_engine')===String(data.engine));
  }catch(e){ok=false}
  if(ok){
   try{
    if(window.Android&&Android.confirmNativeImport)
     Android.confirmNativeImport();
   }catch(e){}
  }else discardNative161();
  return r;
 };
}

window.__v161={version:161,
 /* diagnostic: coloured words whose fragments are NOT inside a
    single wrapper (the v160 disconnected-letters defect) */
 splitWords:function(root){
  var bad=0,total=0;
  (root||document).querySelectorAll('.mline .mw').forEach(function(w){
   if(w.querySelector('.anum,.rubmark'))return;
   total++;
   var kids=0;
   w.childNodes.forEach(function(n){
    if(n.nodeType===1||(n.nodeType===3&&n.textContent.trim()))kids++;
   });
   if(kids!==1||!w.querySelector(':scope>.mww161'))bad++;
  });
  return {total:total,bad:bad};
 }};
})();
