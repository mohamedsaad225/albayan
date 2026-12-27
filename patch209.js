/* AlBayan v209 (Mohamed + ChatGPT isolation plan, 2026-12-26):
   Saad OFF test build. Native SaadSession.ENABLED=false (model never
   loads, no saad thread, no verdicts). This patch is the UI half of
   the same switch: any onSaadResult that somehow arrives is ignored
   (counted, never rendered, never recolouring a word), the Saad
   panel is hidden, and a small banner states the isolation so the
   Baqara 7-9 test is unambiguous. Golden verdicts and the v208
   monotonic alignment gate are untouched.
   Note: patch206-208 DID wire onSaadResult/setSaadExpected into word
   classification + counters (the zip ChatGPT inspected predated
   them); v209 disables that path on purpose for one-variable
   isolation. Local test build only — nothing published. */
(function(){
'use strict';
window.__bayanVersion=209;
try{APP_VER=209;}catch(e){}
try{if(window.__v194){__v194.version='1.0.106';__v194.versionCode=209;}}catch(e){}

window.__saadEnabled209=false;
var ignored209=0;

try{
 var cdDesc209=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc209&&cdDesc209.set&&cdDesc209.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc209.enumerable,
   get:function(){return cdDesc209.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v\d+/.test(v))
     v=v.replace(/البيان v\d+/g,'البيان v209');
    cdDesc209.set.call(this,v);
   }});
 }
}catch(e){}

/* Ignore every Saad result: isolation means Golden alone decides. */
window.onSaadResult=function(data){ignored209++;return false;};

function fix209(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v\d+/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v209')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v\d+/g,'البيان v209');
  }
 }catch(e){}
 try{
  var panel=document.getElementById('saad200');
  if(panel)panel.style.display='none';
  var heard=document.getElementById('gHeard')||panel||
   document.getElementById('pg-tasmee');
  var banner=document.getElementById('saadOff209');
  if(heard&&(heard.parentNode||heard.id==='pg-tasmee')){
   if(!banner){
    banner=document.createElement('div');
    banner.id='saadOff209';
    banner.setAttribute('aria-label','محرك السعد مقفول في نسخة الاختبار');
    banner.style.cssText='margin:6px 14px;padding:8px 10px;'+
     'border:1px solid #a98a56;border-radius:10px;font-size:13px;'+
     'font-weight:700;text-align:center';
    banner.textContent='نسخة اختبار v209: محرك السعد مقفول — التسميع بـ Golden ومحاذاة v208 فقط';
   }
   if(heard.id==='pg-tasmee'){
    if(banner.parentNode!==heard)heard.insertBefore(banner,heard.firstChild);
   }else if(banner.parentNode!==heard.parentNode||banner.previousSibling!==heard)
    heard.parentNode.insertBefore(banner,heard.nextSibling);
  }
 }catch(e){}
}

setInterval(fix209,700);
[400,1400,3000].forEach(function(ms){setTimeout(fix209,ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix209);
else fix209();

window.__v209={
 saadEnabled:false,
 state:function(){
  var banner=document.getElementById('saadOff209');
  var panel=document.getElementById('saad200');
  return{version:window.__bayanVersion,saadEnabled:false,
   ignored:ignored209,
   bannerShown:!!(banner&&banner.textContent.indexOf('السعد مقفول')>=0),
   saadPanelHidden:!panel||panel.style.display==='none',
   versionText:(Array.prototype.map.call(
    document.querySelectorAll('.sadaqa'),
    function(e){return e.textContent}).join(' ')
    .match(/البيان v\d+/)||[])[0]||null};
 }};
})();
