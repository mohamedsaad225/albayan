/* AlBayan v203 (Mohamed, 2026-12-25): v202 shrank the bottom nav icons
   and cancelled its scroll — he never asked for that. v203 restores the
   nav exactly as v199: buttons flex:1 0 74px, padding 10px 2px,
   font-size 14px, nav overflow-x:auto (scrollable, hidden scrollbar).
   The full-width tasmee session from v202 and the Saad engine stay.
   Local test build only — nothing published. */
(function(){
'use strict';
window.__bayanVersion=203;
try{APP_VER=203;}catch(e){}

/* take back the version-text setter from patch202 for v203 */
try{
 var cdDesc203=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc203&&cdDesc203.set&&cdDesc203.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc203.enumerable,
   get:function(){return cdDesc203.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v\d+/.test(v))
     v=v.replace(/البيان v\d+/g,'البيان v203');
    cdDesc203.set.call(this,v);
   }});
 }
}catch(e){}
function fix203(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v\d+/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v203')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v\d+/g,'البيان v203');
  }
 }catch(e){}
}

var css=document.createElement('style');
css.id='patch203css';
css.textContent=
/* --- bottom nav restored to v199 size + scroll --- */
'body nav{left:10px!important;right:10px!important;width:auto!important;'+
'max-width:none!important;overflow-x:auto!important;scrollbar-width:none!important;'+
'box-sizing:border-box!important}'+
'body nav::-webkit-scrollbar{display:none!important}'+
'body nav button{flex:1 0 74px!important;min-width:74px!important;'+
'padding:10px 2px!important;font-size:14px!important;line-height:normal!important;'+
'white-space:nowrap!important;overflow:visible!important}';
(document.body||document.head).appendChild(css);

setInterval(fix203,1000);
[400,1400,3000].forEach(function(ms){setTimeout(fix203,ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix203);
else fix203();

window.__v203={
 state:function(){
  function rect(el){if(!el)return null;var r=el.getBoundingClientRect();
   return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,
          center:(r.left+r.right)/2};}
  var nav=document.querySelector('nav');
  var navBtns=nav?Array.prototype.slice.call(nav.querySelectorAll('button')):[];
  var cs=navBtns[0]?getComputedStyle(navBtns[0]):null;
  var ncs=nav?getComputedStyle(nav):null;
  return{
   version:window.__bayanVersion,
   viewport:window.innerWidth,
   docScrollWidth:document.documentElement.scrollWidth,
   wrap:rect(document.querySelector('.gwrap')),
   page:rect(document.querySelector('.gpage')),
   reveal:rect(document.querySelector('.greveal')),
   saad:rect(document.getElementById('saad200')),
   nav:rect(nav),
   navOverflowX:ncs?ncs.overflowX:null,
   navScrollWidth:nav?nav.scrollWidth:null,
   navClientWidth:nav?nav.clientWidth:null,
   navBtnCount:navBtns.length,
   navBtnWidth:navBtns[0]?navBtns[0].getBoundingClientRect().width:null,
   navBtnHeight:navBtns[0]?navBtns[0].getBoundingClientRect().height:null,
   navFontSize:cs?cs.fontSize:null,
   navLabels:navBtns.map(function(b){return b.textContent.trim()}),
   versionText:(Array.prototype.map.call(
     document.querySelectorAll('.sadaqa'),
     function(e){return e.textContent}).join(' ')
     .match(/البيان v\d+/)||[])[0]||null};
 }};
})();
