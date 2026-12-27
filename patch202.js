/* AlBayan v202 (Mohamed, 2026-12-25): v201's tasmee session became a
   narrow centred column with black sides on his device, and the bottom
   nav was clipped on the left. Root cause: patch201 capped .gwrap at
   max-width:760px (and ancestors carry their own caps: main 820px,
   .thome 760px), so on a wide CSS viewport the session shrank to a
   column. v202 removes EVERY width cap on the session ancestors and
   forces the session to the full device width, like v199/v168, keeping
   the Saad panel, the bigger page and the bigger reveal buttons.
   Bottom nav: all items share the width (flex:1 1 0, min-width:0)
   instead of flex:1 0 74px overflowing/clipping in RTL.
   Local test build only — nothing published. */
(function(){
'use strict';
window.__bayanVersion=202;
try{APP_VER=202;}catch(e){}

/* take back the version-text setter from patch201 for v202 */
try{
 var cdDesc202=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc202&&cdDesc202.set&&cdDesc202.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc202.enumerable,
   get:function(){return cdDesc202.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v\d+/.test(v))
     v=v.replace(/البيان v\d+/g,'البيان v202');
    cdDesc202.set.call(this,v);
   }});
 }
}catch(e){}
function fix202(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v\d+/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v202')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v\d+/g,'البيان v202');
  }
 }catch(e){}
}

var css=document.createElement('style');
css.id='patch202css';
css.textContent=
/* --- session fills the WHOLE device width, no caps anywhere --- */
'html,body{width:100%!important;max-width:none!important;overflow-x:hidden!important}'+
'body.gsession{background:#0b3d2e!important}'+
'body.gsession main{width:100%!important;max-width:none!important;'+
'margin:0!important;padding:0!important;box-sizing:border-box!important}'+
'body.gsession #pg-tasmee{width:100%!important;max-width:none!important;'+
'margin:0!important;padding:0!important;box-sizing:border-box!important;'+
'overflow-x:hidden!important;background:#0b3d2e!important}'+
'body.gsession #tasmeeSession,body.gsession #tasmeeSession>.card,'+
'body.gsession .thome{width:100%!important;max-width:none!important;'+
'margin:0!important;padding:0!important;box-sizing:border-box!important}'+
'body.gsession .gwrap{width:100%!important;max-width:none!important;'+
'margin:0!important;box-sizing:border-box!important;overflow-x:hidden!important}'+
'body.gsession .gwrap>*{min-width:0!important;max-width:100%!important;box-sizing:border-box!important}'+
/* reveal buttons span the full width too (no 560px cap) */
'body.gsession .greveal{max-width:none!important;width:100%!important;'+
'margin:0!important;padding:6px 12px 2px!important}'+
/* Saad panel full width inside its margins */
'#saad200{max-width:none!important;width:auto!important}'+
/* --- bottom nav: every item visible, nothing clipped --- */
'body nav{left:10px!important;right:10px!important;width:auto!important;'+
'max-width:none!important;overflow-x:hidden!important;box-sizing:border-box!important}'+
'body nav button{flex:1 1 0!important;min-width:0!important;'+
'padding:7px 0 6px!important;font-size:11.5px!important;line-height:1.35!important;'+
'white-space:nowrap!important;overflow:hidden!important}';
(document.body||document.head).appendChild(css);

setInterval(fix202,1000);
[400,1400,3000].forEach(function(ms){setTimeout(fix202,ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix202);
else fix202();

window.__v202={
 state:function(){
  function rect(el){if(!el)return null;var r=el.getBoundingClientRect();
   return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,
          center:(r.left+r.right)/2};}
  var nav=document.querySelector('nav');
  var navBtns=nav?Array.prototype.slice.call(nav.querySelectorAll('button')):[];
  return{
   version:window.__bayanVersion,
   viewport:window.innerWidth,
   docScrollWidth:document.documentElement.scrollWidth,
   wrap:rect(document.querySelector('.gwrap')),
   page:rect(document.querySelector('.gpage')),
   reveal:rect(document.querySelector('.greveal')),
   saad:rect(document.getElementById('saad200')),
   nav:rect(nav),
   navBtnCount:navBtns.length,
   navBtnsVisible:navBtns.filter(function(b){
    var r=b.getBoundingClientRect();
    return r.width>10&&r.left>=-1&&r.right<=window.innerWidth+1;}).length,
   navLabels:navBtns.map(function(b){return b.textContent.trim()}),
   versionText:(Array.prototype.map.call(
     document.querySelectorAll('.sadaqa'),
     function(e){return e.textContent}).join(' ')
     .match(/البيان v\d+/)||[])[0]||null};
 }};
})();
