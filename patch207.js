/* AlBayan v207 (Mohamed, 2026-12-25): detection works, but when a
   word he already said repeats later in the text the engine adds it
   by itself and races ahead of his voice, marking words he has not
   reached yet. Fix: a frontier gate on every Golden snapshot — a
   word may only be judged if the heard text actually contains
   enough spoken words to reach it. Judged words beyond the heard
   frontier are demoted back to PENDING (CURRENT at the frontier),
   a false "complete" from a race-ahead is cancelled, and the gate
   only ever moves forward with his voice. Saad verdicts (v206)
   are likewise only applied at/before the heard frontier.
   Local test build only — nothing published. */
(function(){
'use strict';
window.__bayanVersion=207;
try{APP_VER=207;}catch(e){}
try{if(window.__v194){__v194.version='1.0.104';__v194.versionCode=207;}}catch(e){}

try{
 var cdDesc207=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc207&&cdDesc207.set&&cdDesc207.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc207.enumerable,
   get:function(){return cdDesc207.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v\d+/.test(v))
     v=v.replace(/البيان v\d+/g,'البيان v207');
    cdDesc207.set.call(this,v);
   }});
 }
}catch(e){}
function fix207(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v\d+/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v207')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v\d+/g,'البيان v207');
  }
 }catch(e){}
}

/* ---- frontier gate ---- */
var gate207={key:'',startAt:0,cap:0,heard:0,demoted:0};
function sessionKey207(){
 try{
  if(!window.TS)return '';
  return TS.s+':'+TS.from+'-'+TS.to;
 }catch(e){return ''}
}
function heardTokens207(data){
 /* spoken-word estimate from the verbatim heard text. Finals +
    live fragment; readable merges some words, so the gate adds a
    small tolerance instead of trusting the count exactly. */
 var txt='';
 try{
  txt=((data&&data.heardFinalsReadable)||'')+' '
     +((data&&data.heardLiveReadable)||'');
  if(!txt.trim())txt=(data&&data.heardReadable)||'';
 }catch(e){}
 return txt.trim()?txt.trim().split(/\s+/).length:0;
}
function gate207Apply(data){
 try{
  if(!data||!data.ayahs||!window.TS)return data;
  var key=sessionKey207(),startAt=TS.startAt||0;
  if(key!==gate207.key||(startAt&&gate207.startAt&&startAt!==gate207.startAt)){
   gate207={key:key,startAt:startAt,cap:0,heard:0,demoted:0};
  }
  if(startAt)gate207.startAt=startAt;
  var heard=heardTokens207(data);
  if(heard>gate207.heard)gate207.heard=heard;
  /* frontier = spoken words + tolerance for merged readable words.
     It never moves backwards and never past what he has said. */
  var cap=Math.max(gate207.cap,gate207.heard+2);
  gate207.cap=cap;
  var idx=0,demoted=0,total=0;
  data.ayahs.forEach(function(x){total+=x.words.length;});
  /* a race-ahead must not finish the session for him */
  if(data.complete&&cap<total-2)data.complete=false;
  data.ayahs.forEach(function(x){
   x.words.forEach(function(w){
    var i=idx++;
    if(i>=cap&&(w.s!=='PENDING'&&w.s!=='CURRENT')){
     w.s=(i===cap)?'CURRENT':'PENDING';
     w.spoken='';w.tentative=true;demoted++;
    }else if(i===cap&&w.s==='PENDING'){
     w.s='CURRENT';
    }
   });
  });
  gate207.demoted+=demoted;
  return data;
 }catch(e){try{window.__v207Err=String(e&&e.stack||e);}catch(_){}return data;}
}

/* wrap the Golden progress stream before the app handler sees it */
if(typeof window.onGoldenProgress==='function'&&!window.__onGolden207){
 var origProgress207=window.onGoldenProgress;
 window.__onGolden207=origProgress207;
 window.onGoldenProgress=function(data){
  return origProgress207.call(this,gate207Apply(data));
 };
}

/* Saad verdicts only at/before the heard frontier: a suspect for a
   word he has not reached yet is held, not painted. */
if(typeof window.onSaadResult==='function'&&!window.__onSaad207){
 var origSaad207=window.onSaadResult;
 window.__onSaad207=origSaad207;
 window.onSaadResult=function(data){
  try{
   if(data&&data.verdicts&&window.TS&&TS.goldenData){
    var offsets={},acc=0;
    TS.goldenData.ayahs.forEach(function(x,i){
     offsets[TS.from+i]=acc;acc+=x.words.length;});
    data.verdicts=data.verdicts.filter(function(v){
     var off=offsets[v.ayah];
     if(off==null)return true;
     if(!gate207.cap)return true; /* frontier unknown yet */
     return (off+v.index)<gate207.cap;
    });
   }
  }catch(e){}
  return origSaad207.call(this,data);
 };
}

setInterval(fix207,1000);
[400,1400,3000].forEach(function(ms){setTimeout(fix207,ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix207);
else fix207();

window.__v207={
 gate:gate207Apply,
 state:function(){
  return{version:window.__bayanVersion,cap:gate207.cap,
   heard:gate207.heard,demoted:gate207.demoted,
   versionText:(Array.prototype.map.call(
    document.querySelectorAll('.sadaqa'),
    function(e){return e.textContent}).join(' ')
    .match(/البيان v\d+/)||[])[0]||null};
 }};
})();
