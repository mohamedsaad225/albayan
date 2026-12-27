/* AlBayan v201 (Mohamed, 2026-12-25): tasmee screen layout fix.
   v200's Saad panel joined the session grid and its long raw-phoneme
   content could widen the grid past the viewport, shifting/clipping
   the screen toward the left on his device. v201 pins the session to
   the viewport width, centred, every row min-width:0, the Saad panel
   wraps/scrolls inside its own box, the middle tasmee page is larger,
   and the reveal buttons are bigger and centred. Engine unchanged.
   Local test build only — nothing published. */
(function(){
'use strict';
window.__bayanVersion=201;
try{APP_VER=201;}catch(e){}

/* take back the version-text setter from patch200 for v201 */
try{
 var cdDesc201=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc201&&cdDesc201.set&&cdDesc201.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc201.enumerable,
   get:function(){return cdDesc201.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v\d+/.test(v))
     v=v.replace(/البيان v\d+/g,'البيان v201');
    cdDesc201.set.call(this,v);
   }});
 }
}catch(e){}
function fix201(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v\d+/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v201')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v\d+/g,'البيان v201');
  }
 }catch(e){}
}

var css=document.createElement('style');
css.id='patch201css';
css.textContent=
/* --- pin the whole session inside the viewport, centred --- */
'html,body{overflow-x:hidden!important;max-width:100vw!important}'+
'body.gsession #pg-tasmee{width:100%!important;max-width:100vw!important;'+
'margin:0 auto!important;overflow-x:hidden!important;box-sizing:border-box!important}'+
'body.gsession #tasmeeSession,body.gsession #tasmeeBox{width:100%!important;'+
'max-width:100%!important;margin:0 auto!important;box-sizing:border-box!important;'+
'overflow-x:hidden!important}'+
'body.gsession .gwrap{width:100%!important;max-width:760px!important;'+
'margin:0 auto!important;box-sizing:border-box!important;overflow-x:hidden!important;'+
'grid-template-columns:minmax(0,1fr)!important;'+
/* bigger middle tasmee page: 44dvh -> 50dvh, extra row for Saad panel */
'grid-template-rows:auto 47dvh auto auto auto auto auto auto auto auto auto auto auto auto!important}'+
'body.gsession .gwrap>*{min-width:0!important;max-width:100%!important;box-sizing:border-box!important}'+
'body.gsession .gpage{height:47dvh!important;max-height:47dvh!important;margin:2px 8px 0!important}'+
'body.gsession .gtext{font-size:29px!important;line-height:2.1!important;'+
'overflow-x:hidden!important;overflow-wrap:break-word!important}'+
'@media (max-width:420px){body.gsession .gtext{font-size:28px!important}}'+
/* heard strip + Saad panel: inside the width, wrap, own scroll */
'body.gsession .gheard{margin:6px 8px 0!important;overflow-x:hidden!important;'+
'overflow-wrap:anywhere!important;word-break:break-word!important}'+
'#saad200{margin:6px 8px!important;max-width:calc(100% - 16px)!important;'+
'box-sizing:border-box!important;overflow-x:hidden!important;'+
'overflow-y:auto!important;min-height:54px!important;max-height:18dvh!important;flex:none!important;'+
'overflow-wrap:anywhere!important;word-break:break-word!important}'+
'#saad200 .saadraw,#saad200 .saadnote,#saad200 .saadmeta,'+
'#saad200 .saadsus,#saad200 .saadunc{overflow-wrap:anywhere!important;'+
'word-break:break-word!important;max-width:100%!important}'+
/* reveal buttons: bigger, centred, equal halves */
'body.gsession .greveal{display:grid!important;grid-template-columns:1fr 1fr!important;'+
'gap:10px!important;padding:6px 12px 2px!important;max-width:560px!important;'+
'margin:0 auto!important;width:100%!important;box-sizing:border-box!important}'+
'body.gsession .grevealbtn{display:flex!important;align-items:center!important;'+
'justify-content:center!important;gap:8px!important;padding:14px 10px!important;'+
'font-size:17px!important;font-weight:800!important;border-radius:999px!important;'+
'min-width:0!important;white-space:nowrap!important;height:52px!important;box-sizing:border-box!important}'+
'body.gsession .grevealbtn .greye{font-size:19px!important;line-height:1!important}'+
/* bottom nav stays centred inside the viewport too */
'body nav{max-width:calc(100vw - 20px)!important;box-sizing:border-box!important}'+
/* small/landscape screens: keep everything reachable */
'@media (max-height:520px){body.gsession .gwrap{grid-template-rows:auto 32dvh auto auto auto auto auto auto auto auto auto auto auto auto!important}'+
'body.gsession .gpage{height:32dvh!important;max-height:32dvh!important}'+
'body.gsession .gheard{height:36px!important;max-height:36px!important}'+
'#saad200{min-height:34px!important;max-height:12dvh!important}'+
'body.gsession .gstatusbar{min-height:18px!important}'+
'body.gsession .gmic{height:36px!important}'+
'body.gsession .gtop{padding:2px 12px 0!important}'+
'body.gsession .gmarks{font-size:12px!important;padding:0 10px!important}'+
'body.gsession .greveal{padding:3px 12px 0!important}'+
'body.gsession .gtext{font-size:20px!important;line-height:1.8!important;flex:1 1 0!important;min-height:0!important}'+
'body.gsession .ghead{padding-bottom:2px!important;margin-bottom:2px!important}'+
'body.gsession .gstrip{font-size:14px!important}'+
'body.gsession .gmeta{display:none!important}'+
'body.gsession .grevealbtn{height:42px!important;padding:6px 8px!important}'+
'body.gsession .grevealbtn{padding:9px 8px!important;font-size:15px!important}}';
(document.body||document.head).appendChild(css);

setInterval(fix201,1000);
[400,1400,3000].forEach(function(ms){setTimeout(fix201,ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix201);
else fix201();

window.__v201={
 state:function(){
  var wrap=document.querySelector('.gwrap');
  var page=document.querySelector('.gpage');
  var rev=document.querySelector('.greveal');
  var btns=document.querySelectorAll('.grevealbtn');
  var saad=document.getElementById('saad200');
  function rect(el){if(!el)return null;var r=el.getBoundingClientRect();
   return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,
          center:(r.left+r.right)/2};}
  return{
   version:window.__bayanVersion,
   viewport:window.innerWidth,
   docScrollWidth:document.documentElement.scrollWidth,
   bodyScrollWidth:document.body?document.body.scrollWidth:0,
   wrap:rect(wrap),page:rect(page),reveal:rect(rev),
   btnCount:btns.length,
   btnHeights:Array.prototype.map.call(btns,function(b){
    return b.getBoundingClientRect().height}),
   saad:rect(saad),
   saadPresent:!!saad,
   versionText:(Array.prototype.map.call(
     document.querySelectorAll('.sadaqa'),
     function(e){return e.textContent}).join(' ')
     .match(/البيان v\d+/)||[])[0]||null};
 }};
})();
