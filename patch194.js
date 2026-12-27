/* AlBayan v194 (Mohamed, 2026-12-25): app-update dialog, same system
   as Pharmacy Assistant exactly, names/links adapted. On open, check
   the published version file on the AlBayan web site
   (version.json, same shape as Pharmacy Assistant's manifest:
   {"app":{"version":"1.0.91","versionCode":194}}).
   1-3 versions behind: «تحديث / لاحقًا» dialog.
   More than 3 versions behind: forced update, Update button only,
   cannot be dismissed by tapping outside or by the back button.
   Update opens AlBayan on Google Play. Offline / no file: silent.
   Local test build only — nothing published. */
(function(){
'use strict';
window.__bayanVersion=194;
try{APP_VER=194;}catch(e){}
var BAYAN_APP_VERSION='1.0.112',BAYAN_APP_VERSION_CODE=215;
var BAYAN_VERSION_URL='https://mohamedsaad225.github.io/albayan/version.json';
var BAYAN_PLAY_URL='https://play.google.com/store/apps/details?id=com.mohamedsaad225.albayan';
function bayanVerCmp(a,b){
 var pa=String(a).split(/[^0-9]+/).filter(Boolean).map(Number);
 var pb=String(b).split(/[^0-9]+/).filter(Boolean).map(Number);
 for(var i=0;i<Math.max(pa.length,pb.length);i++){
  var d=(pa[i]||0)-(pb[i]||0);if(d)return d;}
 return 0;}
var _bayanUpdShown=false,_bayanUpdForced=false;
window.bayanCloseAppUpdate=function(){
 if(_bayanUpdForced)return;
 var o=document.getElementById('bayanAppUpd');if(o)o.remove();
 _bayanUpdShown=false;};
window.bayanOpenPlayUpdate=function(){
 window.open(BAYAN_PLAY_URL,'_blank');};
function bayanMaybeAppUpdate(man){
 try{
  if(_bayanUpdShown||!man||typeof man!=='object')return false;
  var app=(man.app&&typeof man.app==='object')?man.app:{};
  var rv=app.version||app.versionName||man.latestVersion||man.appVersion||null;
  var rc=parseInt(app.versionCode||man.latestVersionCode||man.appVersionCode||'',10);
  var diff=(!isNaN(rc)&&rc>0)?(rc-BAYAN_APP_VERSION_CODE):null;
  var newer=false;
  if(diff!==null)newer=diff>0;
  else if(rv)newer=bayanVerCmp(rv,BAYAN_APP_VERSION)>0;
  if(!newer)return false;
  /* Mohamed 2026-12-25: >3 versions behind = forced update, no Later. */
  _bayanUpdForced=(diff!==null&&diff>3);
  _bayanUpdShown=true;
  var ov=document.createElement('div');
  ov.id='bayanAppUpd';
  ov.setAttribute('role','dialog');
  ov.setAttribute('aria-modal','true');
  if(_bayanUpdForced)ov.dataset.forced='1';
  ov.style.cssText='position:fixed;inset:0;z-index:99999;'+
   'background:rgba(0,0,0,.55);display:flex;align-items:center;'+
   'justify-content:center;padding:20px;box-sizing:border-box';
  ov.innerHTML=
   '<div style="max-width:480px;width:100%;margin:auto;'+
   'border-radius:16px;padding:22px;box-sizing:border-box;'+
   'background:var(--card,#123528);color:var(--ink,#f3ead2);'+
   'box-shadow:0 18px 50px rgba(0,0,0,.45);text-align:center">'+
   '<h3 style="margin-top:0">⬆️ توجد نسخة أحدث من التطبيق</h3>'+
   '<p>النسخة <b dir="ltr">'+String(rv||rc)+'</b> متاحة على '+
   'Google Play، وأنت على <b dir="ltr">'+BAYAN_APP_VERSION+'</b>.</p>'+
   (_bayanUpdForced
     ?'<p>هذا التحديث إجباري لمتابعة استخدام التطبيق.</p>':'')+
   '<div style="display:flex;gap:10px;margin-top:14px">'+
   '<button style="flex:1;padding:12px;border:0;border-radius:12px;'+
   'font-size:17px;font-weight:700;cursor:pointer;'+
   'background:#c9a227;color:#123528" '+
   'onclick="bayanOpenPlayUpdate()">تحديث</button>'+
   (_bayanUpdForced?''
     :'<button style="flex:1;padding:12px;border-radius:12px;'+
      'font-size:17px;cursor:pointer;background:transparent;'+
      'color:inherit;border:1.5px solid #c9a227" '+
      'onclick="bayanCloseAppUpdate()">لاحقًا</button>')+
   '</div></div>';
  ov.addEventListener('click',function(e){
   if(e.target===ov&&!_bayanUpdForced)bayanCloseAppUpdate();});
  document.body.appendChild(ov);
  return true;
 }catch(e){return false;}}
/* Back button: forced dialog consumes the press and stays;
   optional dialog closes. Never exits the app. */
var prevBack194=window.handleBack;
window.handleBack=function(){
 var o=document.getElementById('bayanAppUpd');
 if(o){
  if(_bayanUpdForced)return true;
  bayanCloseAppUpdate();return true;
 }
 return prevBack194?prevBack194.apply(this,arguments):false;
};
function bayanCheckAppUpdate(){
 try{
  fetch(BAYAN_VERSION_URL+'?ts='+Date.now(),{cache:'no-store'})
   .then(function(r){return r.ok?r.json():null;})
   .then(function(man){if(man)bayanMaybeAppUpdate(man);})
   .catch(function(){});
 }catch(e){}}
function fix194(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v194')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v194');
  }
 }catch(e){}
}
[500,1600,3000].forEach(function(ms){setTimeout(fix194,ms);});
setTimeout(bayanCheckAppUpdate,1500);
window.__v194={
 maybe:bayanMaybeAppUpdate,
 close:function(){bayanCloseAppUpdate();},
 check:bayanCheckAppUpdate,
 version:BAYAN_APP_VERSION,
 versionCode:BAYAN_APP_VERSION_CODE,
 versionUrl:BAYAN_VERSION_URL,
 playUrl:BAYAN_PLAY_URL,
 state:function(){
  var o=document.getElementById('bayanAppUpd');
  return{shown:!!o,forced:_bayanUpdForced,
   hasLater:!!(o&&o.textContent.indexOf('لاحقًا')>=0),
   hasUpdate:!!(o&&o.textContent.indexOf('تحديث')>=0)};
 }};
})();
