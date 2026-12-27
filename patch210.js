/* v210: Saad alone decides which words are reached and their colour.
   Golden only drives the microphone. Load after patch209.js. */
(function(){
'use strict';
window.__bayanVersion=210;
try{APP_VER=210;}catch(e){}
try{if(window.__v194){__v194.version='1.0.107';__v194.versionCode=210;}}catch(e){}
try{
 var cd210=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cd210&&cd210.set&&cd210.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cd210.enumerable,
   get:function(){return cd210.get.call(this)},
   set:function(v){
    if(typeof v==='string')v=v.replace(/البيان v\d+/g,'البيان v210');
    cd210.set.call(this,v);
   }});
 }
}catch(e){}
var draw=window.__onGolden208||window.onGoldenProgress;
var prevSaad210=window.__onSaad208||null;
var map={},raw='',session=null,last=null,startAt=0,finished=false;
var STATE={ok:'CORRECT',suspect:'WRONG',uncertain:'UNCERTAIN'};
var css=document.createElement('style');
css.textContent='#saadOff209{display:none!important}#saad200{display:block!important}';
document.head.appendChild(css);
function sync(){
 if(typeof TS==='undefined'||!TS)return false;
 if(TS.startAt!==startAt){startAt=TS.startAt;map={};raw='';last=null;finished=false;}
 return true;
}
function paint(){
 if(!sync())return;
 var base=last||TS.goldenData;
 if(!base||!base.ayahs)return;
 var d=JSON.parse(JSON.stringify(base)),current=false,left=0;
 d.ayahs.forEach(function(a,i){a.words.forEach(function(w,wi){
  var v=map[(TS.from+i)+'-'+wi];
  w.tentative=false;w.spoken='';w.reason='NONE';
  if(v){w.s=STATE[v]||'UNCERTAIN';return;}
  w.s=current?'PENDING':'CURRENT';current=true;left++;
 });});
 d.complete=finished&&!left;
 d.heardFinalsReadable=d.heardReadable=raw;
 d.heardLiveReadable='';
 draw.call(window,d);
}
window.onGoldenProgress=function(data){
 if(!sync())return;
 last=data;paint();
};
window.onSaadResult=function(data){
 if(!data)return;
 if(!sync()){if(typeof prevSaad210==='function'){try{prevSaad210(data);}catch(e){}}return;}
 if(data.session!==session){session=data.session;map={};raw='';finished=false;}
 (data.verdicts||[]).forEach(function(v){map[v.ayah+'-'+v.index]=v.status;});
 raw=data.raw||raw;finished=!!data.final;
 paint();
 if(typeof prevSaad210==='function'){try{prevSaad210(data);}catch(e){}}
};
window.__v210={state:function(){return{version:window.__bayanVersion,
 judged:Object.keys(map).length,finished:finished,
 panelHidden:(function(){var p=document.getElementById('saad200');
  return !p||getComputedStyle(p).display==='none';})(),
 versionText:(Array.prototype.map.call(
  document.querySelectorAll('.sadaqa'),
  function(e){return e.textContent}).join(' ')
  .match(/البيان v\d+/)||[])[0]||null};}};
})();
