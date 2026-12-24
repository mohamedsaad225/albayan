/* AlBayan v162 (2026-12-24): remaining extreme-diagnosis defects.
   Native: adhan queued behind iqama (never lost), iqama download
   single-flight + one sound per token, Audio Focus for adhan/Fajr,
   camera-permission exit on the Fajr notification and in the alarm
   card, no ghost recitation notification. Prayer: absolute instants
   with per-prayer timezone offset (DST-safe), (0,0) is a real
   location, invalid location rejected explicitly. UI: pause-reason
   text no longer flickers, hadith book counters labelled distinct
   texts of records. JS audit: bell->Tools, tasmee pause/resume
   with drain judged, invalid location explicit (no Jazan
   substitute written over native), scroll guard respects
   Fajr camera/manual scroll, recitation end state, exact
   download set + duration, Quran search cache/debounce,
   hadith number token exact, geo errors, camera lifecycle,
   stored secure setting respected. */
(function(){
'use strict';
window.__bayanVersion=162;
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v162');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels162(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v162')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v162');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels162);
else fixVersionLabels162();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels162,ms)});
['__v161','__v160','__v159','__v158','__v157','__v156','__v155','__v154',
 '__v153','__v152','__v151','__v150','__v149','__v148','__v147',
 '__v146','__v140'].forEach(function(k){
  if(window[k])window[k].version=162;
 });

/* ==================================================================
   v162 JS audit fixes (this layer; source fixes live in
   index/patch153/156/157/158/159/160):
   (5) bell/adhan routing lands in Tools on every path.
   (10) mic pause/resume never zeroes the tasmee session.
   ================================================================== */
/* (5) window routers all point at patch158's Tools routing;
   patch157's bell closure also calls window.openTarget156
   dynamically now, and route157 itself lands adhan in Tools */
if(typeof window.openTarget156==='function'){
 window.openTarget157=window.openTarget156;
 if(window.__v157)window.__v157.openTarget=window.openTarget156;
 if(window.__v156)window.__v156.openTarget156=window.openTarget156;
}

/* (10) TASMEE PAUSE / RESUME
   Old behaviour: toggle off invalidated the session token at
   once (patch160), so the engine's drain-final snapshot was
   rejected unjudged; toggle on called startGoldenSession,
   which zeroed verdicts/frontier/goldenData and restarted
   from the first ayah. Now:
   - pause keeps the token alive for the drain: final
     progress/ended for that token are judged normally;
   - the judged state is snapshotted;
   - resume starts the engine at the first unjudged ayah
     (new token) and merges its snapshots into the full
     range, preserving every earlier verdict - a word the
     resumed engine has not re-judged yet keeps its verdict. */
function ts162(){
 try{return (typeof TS!=='undefined'&&TS)?TS:null}
 catch(e){return null}
}
function clone162(x){
 if(x==null)return x;
 try{return JSON.parse(JSON.stringify(x))}catch(e){return x}
}
function snapshot162(ts){
 return {
  verdicts:clone162(ts.verdicts||{}),
  goldenData:clone162(ts.goldenData||null),
  goldenHeard:clone162(ts.goldenHeard||null),
  frontier:ts.frontier,lastJudged:ts.lastJudged,idx:ts.idx
 };
}
function resumeFrom162(ts,snap){
 var data=snap&&snap.goldenData;
 if(data&&Array.isArray(data.ayahs)){
  for(var i=0;i<data.ayahs.length;i++){
   var words=data.ayahs[i].words||[];
   for(var j=0;j<words.length;j++)
    if(words[j].s==='CURRENT'||words[j].s==='PENDING')
     return ts.from+i;
  }
  return ts.to; /* all judged, not complete: re-read last */
 }
 return ts.from;
}
function status162(text){
 var e=document.getElementById('gStatus');
 if(e)e.textContent=text;
}
function pause162(ts){
 var snap=snapshot162(ts);
 var pauseObj={snap:snap,token:ts.nativeToken160||0,
  draining:true,at:Date.now()};
 ts._pause162=pauseObj;
 ts.goldenOn=false;ts.listening=false;
 if(window.Android&&Android.stopGoldenTasmee)
  Android.stopGoldenTasmee();
 if(typeof drawGolden==='function')drawGolden();
 status162('متوقف مؤقتًا — اضغط الميكروفون للإكمال من حيث وقفت');
 /* drain window: after it, a late final is stale. Identity
    check: a fast pause->resume->pause must not let the FIRST
    pause's timer kill the second pause's drain/token. */
 setTimeout(function(){
  if(ts162()===ts&&ts._pause162===pauseObj&&
     pauseObj.draining&&!ts.goldenOn){
   pauseObj.draining=false;
   ts.nativeToken160=0;ts._dead157=true;
  }
 },6500);
}
function resume162(ts){
 var pause=ts._pause162;
 if(!pause||!pause.snap)return false;
 var snap=pause.snap;
 var from=resumeFrom162(ts,snap);
 /* restore judged state exactly as paused/drained */
 ts.verdicts=clone162(snap.verdicts||{});
 ts.goldenData=clone162(snap.goldenData||null);
 ts.goldenHeard=clone162(snap.goldenHeard||null);
 ts.frontier=snap.frontier;ts.lastJudged=snap.lastJudged;
 ts.idx=snap.idx;
 ts._resume162={from:from,baseData:clone162(snap.goldenData),
  baseHeard:clone162(snap.goldenHeard)};
 ts._pause162=null;
 ts._rawHeard162=null;ts._endAfterDrain162=false;
 if(!(window.Android&&(Android.startGoldenTasmeeToken||
      Android.startGoldenTasmee))){
  ts.goldenOn=false;
  if(typeof drawGolden==='function')drawGolden();
  status162('محرك التسميع يعمل داخل نسخة الأندرويد من التطبيق؛ الميكروفون غير متاح هنا.');
  /* keep the snapshot so a later attempt still resumes */
  ts._pause162=pause;ts._resume162=null;
  return true;
 }
 var token=0;
 if(window.__v160&&__v160.mintToken)token=__v160.mintToken();
 /* FAST pause->resume: the stopped engine's drain-final may
    not have arrived yet. Remember its token (a map: several
    fast cycles can each leave one pending) so the drain is
    still accepted and merged into the base snapshot after
    the resume, instead of patch160 rejecting it as stale
    and the stale base rolling its verdicts back. */
 if(pause.draining&&pause.token&&+pause.token!==+token){
  ts._drains162=ts._drains162||{};
  var drainEntry={token:pause.token,
   baseHeard:clone162(snap.goldenHeard),at:Date.now()};
  ts._drains162[String(pause.token)]=drainEntry;
  setTimeout(function(){
   if(ts._drains162&&
      ts._drains162[String(drainEntry.token)]===drainEntry)
    delete ts._drains162[String(drainEntry.token)];
  },10000);
 }
 ts.goldenOn=true;ts.listening=false;
 ts.engine=(typeof tasmeeEngine==='function')
  ?tasmeeEngine():'golden';
 if(window.Android&&Android.setTasmeeRecording&&
    typeof tasmeeRecOn==='function')
  Android.setTasmeeRecording(tasmeeRecOn());
 if(typeof loadPhonemes==='function')loadPhonemes();
 var words=JSON.stringify(
  QURAN[ts.s-1].ayahs.slice(from-1,ts.to)
   .map(function(a,i){return tasmeeWords(from+i)}));
 if(Android.startGoldenTasmeeToken)
  Android.startGoldenTasmeeToken(ts.engine,ts.s,from,ts.to,
   words,token);
 else
  Android.startGoldenTasmee(ts.engine,ts.s,from,ts.to,words);
 if(typeof drawGolden==='function')drawGolden();
 status162('أكمل من الآية '+from+'…');
 return true;
}
function judged162(w){
 return !!(w&&w.s&&w.s!=='PENDING'&&w.s!=='CURRENT');
}
/* words already judged in the resume ayah of a base snapshot:
   the resumed engine re-reads that ayah from its start, so
   its heard segment repeats exactly those words - the only
   overlap mergeHeard162 may dedupe (a coincidental same word
   across an ayah boundary is new speech, never dropped). */
function baseOverlap162(baseData,from,tsFrom){
 var ay=baseData&&baseData.ayahs&&baseData.ayahs[from-tsFrom];
 if(!ay||!ay.words)return 0;
 var n=0;
 ay.words.forEach(function(w){if(judged162(w))n++});
 return n;
}
function mergeHeard162(out,bh,maxOverlap162){
 /* v162 audit-2: the literal heard strip survives resume
    whole - finals AND the live partial that was on screen
    at pause (folded into finals, it was really said), the
    readable text, and heardRaw verbatim. The old merge
    prepended finals/readable only, so raw reset to the
    resumed segment and live-at-pause words vanished from
    «سمعناك تقول». */
 bh=bh||{};
 var finals=(bh.finals||'').trim();
 var live=(bh.live||'').trim();
 var strip=finals;
 if(live&&strip!==live&&
    strip.slice(-(live.length+1))!==' '+live)
  strip=(strip?strip+' ':'')+live;
 var readable=(bh.readable||'').trim()||strip;
 [['heardFinalsReadable',strip],
  ['heardReadable',readable],
  ['heardRaw',(bh.raw||'').trim()]].forEach(function(pair){
   var pre=pair[1];
   if(!pre)return;
   if(typeof out[pair[0]]!=='string'||!out[pair[0]].trim())
    out[pair[0]]=pre;
   else if(out[pair[0]].indexOf(pre)!==0){
    /* drop the re-read overlap (capped, see baseOverlap162)
       so the strip stays one continuous recitation and the
       heard/word alignment downstream does not shift */
    var preW=pre.split(/\s+/),outW=out[pair[0]].trim().split(/\s+/);
    var ov=0,cap=Math.min(maxOverlap162||0,preW.length,outW.length);
    for(var n=cap;n>0;n--){
     if(preW.slice(-n).join(' ')===outW.slice(0,n).join(' ')){
      ov=n;break}
    }
    out[pair[0]]=pre+(ov<outW.length
     ?' '+outW.slice(ov).join(' '):'');
   }
  });
 return out;
}
function mergeResume162(ts,data){
 var r=ts._resume162;
 if(!r||!data)return data;
 if(!Array.isArray(data.ayahs)){
  /* heard-only snapshot of the resumed engine: still merge
     the pre-pause strip/raw into it */
  var heardOnly={};for(var hk in data)heardOnly[hk]=data[hk];
  return mergeHeard162(heardOnly,r.baseHeard,
   baseOverlap162(r.baseData,r.from,ts.from));
 }
 /* only transform the resumed engine's own snapshot */
 if(data.ayahs.length!==ts.to-r.from+1)return data;
 var base=(r.baseData&&r.baseData.ayahs)||[];
 var full=[];
 for(var ai=ts.from;ai<r.from;ai++){
  var b=base[ai-ts.from];
  if(b)full.push(clone162(b));
  else full.push({n:ai,words:tasmeeWords(ai).map(
   function(t){return{t:t,s:'PENDING'}})});
 }
 data.ayahs.forEach(function(ay,i){
  var baseAy=base[r.from-ts.from+i];
  var words=(ay.words||[]).map(function(w,j){
   var bw=baseAy&&baseAy.words&&baseAy.words[j];
   /* not re-judged yet: keep the earlier verdict */
   if(bw&&(w.s==='PENDING'||w.s==='CURRENT')&&
      bw.s!=='PENDING'&&bw.s!=='CURRENT')
    return clone162(bw);
   return w;
  });
  var copy={};for(var k in ay)copy[k]=ay[k];
  copy.words=words;full.push(copy);
 });
 var out={};for(var k2 in data)out[k2]=data[k2];
 out.ayahs=full;out.from=ts.from;out.to=ts.to;
 if(typeof data.current==='number')
  out.current=(r.from-ts.from)+data.current;
 return mergeHeard162(out,r.baseHeard,
  baseOverlap162(r.baseData,r.from,ts.from));
}
function tokenOf162(data){
 if(!data)return null;
 return (data.session!=null)?data.session
  :(data.session157!=null)?data.session157
  :(data.sessionId!=null)?data.sessionId
  :(data.token!=null)?data.token:null;
}
/* heard strip of a goldenHeard-shaped object (finals + the
   live partial folded in, as mergeHeard162 does) */
function strip162(h){
 h=h||{};
 var finals=(h.finals||'').trim(),live=(h.live||'').trim();
 if(live&&finals!==live&&
    finals.slice(-(live.length+1))!==' '+live)
  return (finals?finals+' ':'')+live;
 return finals;
}
/* splice the drain's heard into the CURRENT base heard: the
   base at pause time (old) is replaced by the drain's fuller
   version, keeping whatever a later cycle appended after it.
   Already-applied or unrecognisable shapes keep the base. */
function spliceHeard162(cur,old,drain){
 cur=(cur||'').trim();old=(old||'').trim();
 drain=(drain||'').trim();
 if(!drain)return cur;
 if(cur&&cur.indexOf(drain)===0)return cur;
 if(old&&cur.indexOf(old)===0)
  return drain+cur.slice(old.length);
 if(cur&&drain.indexOf(cur)===0)return drain;
 if(!cur)return drain;
 return cur;
}
function drainBaseHeard162(ts,entry,data){
 var base=(ts._resume162&&ts._resume162.baseHeard)||
  (ts._pause162&&ts._pause162.snap&&
   ts._pause162.snap.goldenHeard)||{};
 var old=entry.baseHeard||{};
 var dh={finals:data.heardFinalsReadable||'',
  live:data.heardLiveReadable||'',
  readable:data.heardReadable||'',raw:data.heardRaw||''};
 return {
  finals:spliceHeard162(strip162(base),strip162(old),
   strip162(dh)),
  live:'',
  readable:spliceHeard162(base.readable,old.readable,
   dh.readable||strip162(dh)),
  raw:spliceHeard162(base.raw,old.raw,dh.raw),
  settled:true};
}
if(typeof window.onGoldenProgress==='function'){
 var prevProgress162=window.onGoldenProgress;
 /* Drain-final of a stopped engine arriving AFTER a fast
    resume (its token is no longer current, so patch160
    would reject it unjudged). Accept it, merge its verdicts
    into the base snapshot and the live state - never over
    a word the resumed engine has already judged - and run
    the merged full-range snapshot through the normal
    judging chain with the drain token temporarily current.
    complete is stripped: the resumed engine is live and
    finishes/scores the session itself. */
 function applyDrain162(ts,data,entry){
  if(!data||!Array.isArray(data.ayahs))return false;
  if(data.ayahs.length!==ts.to-ts.from+1)return false;
  if(data.surah!=null&&+data.surah!==+ts.s)return false;
  if(data.from!=null&&+data.from!==+ts.from)return false;
  if(data.to!=null&&+data.to!==+ts.to)return false;
  var cur=(ts.goldenData&&Array.isArray(ts.goldenData.ayahs)&&
    ts.goldenData.ayahs.length===ts.to-ts.from+1)
   ?ts.goldenData.ayahs:null;
  var prot=ts._resumedJudged162||{};
  var resumeFrom=ts._resume162?ts._resume162.from:null;
  var adoptedAtResume=0,full=[];
  for(var i=0;i<data.ayahs.length;i++){
   var ai=ts.from+i,exp=tasmeeWords(ai),day=data.ayahs[i];
   if(!day||!Array.isArray(day.words)||
      day.words.length!==exp.length)return false;
   if(day.n!=null&&+day.n!==ai)return false;
   var words=exp.map(function(t,j){
    var cw=cur&&cur[i]&&cur[i].words&&cur[i].words[j];
    var dw=day.words[j];
    if(judged162(dw)&&!prot[ai+'-'+j]){
     if(ai===resumeFrom)adoptedAtResume++;
     var c=clone162(dw);if(!c.t)c.t=t;return c;
    }
    if(cw)return clone162(cw);
    return {t:t,s:'PENDING'};
   });
   full.push({n:ai,words:words});
  }
  var baseHeard=drainBaseHeard162(ts,entry,data);
  var merged={};for(var k in data)merged[k]=data[k];
  merged.ayahs=full;merged.from=ts.from;merged.to=ts.to;
  merged.surah=ts.s;merged.session=entry.token;
  merged.complete=false;
  delete merged.engineEvents;
  if(ts._rawHeard162&&ts.goldenData&&
     typeof ts.goldenData.current==='number')
   merged.current=ts.goldenData.current;
  var heard=mergeHeard162(
   ts._rawHeard162?clone162(ts._rawHeard162):{},
   baseHeard,adoptedAtResume);
  merged.heardFinalsReadable=heard.heardFinalsReadable||'';
  merged.heardReadable=heard.heardReadable||
   merged.heardFinalsReadable;
  merged.heardRaw=heard.heardRaw||'';
  merged.heardLiveReadable=(ts._rawHeard162&&
   ts._rawHeard162.heardLiveReadable)||'';
  var saved={tok:ts.nativeToken160,sess:ts.session157,
   dead:ts._dead157,ev:ts._ev157};
  ts.nativeToken160=entry.token;ts.session157=entry.token;
  ts._dead157=false;ts._ev157=undefined;
  try{prevProgress162.call(window,merged)}
  finally{
   if(ts162()===ts){
    ts.nativeToken160=saved.tok;ts.session157=saved.sess;
    ts._dead157=saved.dead;ts._ev157=saved.ev;
   }
  }
  if(ts162()!==ts)return true;
  /* base snapshot now carries the drain verdicts, so the
     next resumed snapshot / pause / resume cannot roll
     them back */
  if(ts._resume162){
   ts._resume162.baseHeard=baseHeard;
   if(ts.goldenData)
    ts._resume162.baseData=clone162(ts.goldenData);
  }
  if(ts._pause162)ts._pause162.snap=snapshot162(ts);
  return true;
 }
 window.onGoldenProgress=function(data){
  var ts=ts162();
  var tok=tokenOf162(data);
  if(ts&&tok!==null&&ts._drains162&&
     ts._drains162[String(tok)]&&
     +tok!==+(ts.nativeToken160||0)&&!ts.done){
   /* pending drain of a stopped engine, after the resume
      (or after a second pause): merge it, never reject it
      as stale and never let it fall through to patch160 */
   if(applyDrain162(ts,data,ts._drains162[String(tok)])&&
      !ts.goldenOn&&ts._pause162&&!ts.done)
    status162(
     'متوقف مؤقتًا — اضغط الميكروفون للإكمال من حيث وقفت');
   return;
  }
  if(ts&&ts._pause162&&ts._pause162.draining){
   if(tok===null||+tok===+ts._pause162.token){
    /* drain final while still paused: normal chain */
    var r=prevProgress162.call(this,data);
    if(ts162()===ts&&ts._pause162){
     ts._pause162.snap=snapshot162(ts);
     if(data&&data.complete)ts._pause162=null;
     else status162(
      'متوقف مؤقتًا — اضغط الميكروفون للإكمال من حيث وقفت');
    }
    return r;
   }
  }
  if(ts&&ts._resume162&&data&&
     (data.ayahs||data.heardOnly||data.heardRaw!=null||
      data.heardReadable!=null||
      data.heardFinalsReadable!=null)){
   /* provenance: words the resumed engine itself judged
      are protected from a later drain; its raw heard is
      kept so a drain can rebuild the full strip */
   if(tok!==null&&ts.nativeToken160&&
      +tok===+ts.nativeToken160){
    ts._resumedJudged162=ts._resumedJudged162||{};
    if(Array.isArray(data.ayahs)){
     var segFrom=(data.ayahs.length===
       ts.to-ts._resume162.from+1)?ts._resume162.from
      :(data.ayahs.length===ts.to-ts.from+1)?ts.from:null;
     if(segFrom!==null)
      data.ayahs.forEach(function(ay,i){
       (ay.words||[]).forEach(function(w,j){
        if(judged162(w))
         ts._resumedJudged162[(segFrom+i)+'-'+j]=1;
       });
      });
    }
    ts._rawHeard162={
     heardFinalsReadable:data.heardFinalsReadable||'',
     heardLiveReadable:data.heardLiveReadable||'',
     heardReadable:data.heardReadable||'',
     heardRaw:data.heardRaw||''};
   }
   var merged=mergeResume162(ts,data);
   var r2=prevProgress162.call(this,merged);
   if(data.complete){
    ts._resume162=null;ts._pause162=null;ts._drains162=null;
   }
   return r2;
  }
  var r3=prevProgress162.apply(this,arguments);
  if(ts&&data&&data.complete)ts._drains162=null;
  return r3;
 };
}
if(typeof window.onEngineEnded==='function'){
 var prevEnded162=window.onEngineEnded;
 window.onEngineEnded=function(engine,token){
  var ts=ts162();
  if(ts&&ts._pause162&&ts._pause162.draining&&
     (token==null||+token===+ts._pause162.token)){
   var r=prevEnded162.apply(this,arguments);
   if(ts162()===ts&&ts._pause162){
    ts._pause162.snap=snapshot162(ts);
    ts._pause162.draining=false;
    ts.nativeToken160=0;ts._dead157=true;
    status162(
     'متوقف مؤقتًا — اضغط الميكروفون للإكمال من حيث وقفت');
    if(ts._endAfterDrain162){
     ts._endAfterDrain162=false;
     if(typeof window.endGoldenSession==='function')
      window.endGoldenSession();
    }
   }
   return r;
  }
  /* a stopped engine's late ended (non-current token) or
     an ended while the resumed engine is live must never
     create a _pause162: that stale snapshot blocked the
     genuine one and rolled verdicts back on resume */
  var current162=!!(ts&&token!=null&&ts.nativeToken160&&
   +token===+ts.nativeToken160);
  var r2=prevEnded162.apply(this,arguments);
  if(ts&&ts162()===ts&&current162&&!ts.goldenOn&&
     !ts.done&&!ts.ending&&
     ts.verdicts&&Object.keys(ts.verdicts).length&&
     !ts._pause162)
   ts._pause162={snap:snapshot162(ts),
    token:ts.nativeToken160||0,draining:false,at:Date.now()};
  if(ts&&ts.done)ts._drains162=null;
  return r2;
 };
}
if(typeof window.onGoldenError==='function'){
 var prevError162=window.onGoldenError;
 window.onGoldenError=function(msg,token){
  var ts=ts162();
  /* same guard as onEngineEnded: only the current engine,
     and only once it is actually off (a genuine error
     clears goldenOn in the chain; a stale one is rejected
     there and must not snapshot over the live session) */
  var current162=!!(ts&&token!=null&&ts.nativeToken160&&
   +token===+ts.nativeToken160);
  var r=prevError162.apply(this,arguments);
  if(ts&&ts162()===ts&&current162&&!ts.goldenOn&&!ts.done&&
     ts.verdicts&&Object.keys(ts.verdicts).length&&
     !ts._pause162)
   ts._pause162={snap:snapshot162(ts),
    token:ts.nativeToken160||0,draining:false,at:Date.now()};
  return r;
 };
}
if(typeof window.toggleGoldenMic==='function'){
 var prevToggle162=window.toggleGoldenMic;
 window.toggleGoldenMic=function(){
  var ts=ts162();
  if(!ts||ts.done||ts.ending)
   return prevToggle162.apply(this,arguments);
  if(ts.goldenOn){pause162(ts);return}
  if(ts._pause162&&ts._pause162.snap&&resume162(ts))return;
  return prevToggle162.apply(this,arguments);
 };
}
if(typeof window.startGoldenSession==='function'){
 var prevStart162=window.startGoldenSession;
 window.startGoldenSession=function(){
  var ts=ts162();
  /* any restart path with a paused snapshot resumes it;
     a fresh session (new TS, no snapshot) starts normally */
  if(ts&&!ts.goldenOn&&!ts.done&&ts._pause162&&
     ts._pause162.snap&&resume162(ts))return;
  /* fresh start on a reused TS: no pending drain or
     provenance from the previous session may leak in */
  if(ts){ts._drains162=null;ts._resumedJudged162=null;
   ts._rawHeard162=null}
  return prevStart162.apply(this,arguments);
 };
}
if(typeof window.endGoldenSession==='function'){
 var prevEnd162=window.endGoldenSession;
 window.endGoldenSession=function(){
  var ts=ts162();
  if(ts&&!ts.done&&ts._pause162&&ts._pause162.draining){
   /* judge the drain final before the report */
   ts._endAfterDrain162=true;
   status162('بنحكم على آخر كلماتك بما فيها آخر آية…');
   setTimeout(function(){
    if(ts162()===ts&&ts._endAfterDrain162&&!ts.goldenOn){
     ts._endAfterDrain162=false;
     if(ts._pause162)ts._pause162.draining=false;
     prevEnd162.call(window);
    }
   },6000);
   return;
  }
  var r=prevEnd162.apply(this,arguments);
  if(ts&&ts.done){ts._pause162=null;ts._resume162=null;
   ts._drains162=null;ts._resumedJudged162=null;
   ts._rawHeard162=null}
  return r;
 };
}
if(typeof window.tasmeeBackHome==='function'){
 var prevBack162=window.tasmeeBackHome;
 window.tasmeeBackHome=function(){
  var ts=ts162();
  if(ts){ts._pause162=null;ts._resume162=null;
   ts._drains162=null;ts._resumedJudged162=null;
   ts._rawHeard162=null;ts._endAfterDrain162=false}
  return prevBack162.apply(this,arguments);
 };
}
window.__v162tasmee={
 pause:function(){var ts=ts162();if(ts&&ts.goldenOn)pause162(ts)},
 resume:function(){var ts=ts162();return ts?resume162(ts):false},
 state:function(){
  var ts=ts162();if(!ts)return null;
  return {goldenOn:!!ts.goldenOn,
   verdicts:Object.keys(ts.verdicts||{}).length,
   paused:!!ts._pause162,
   draining:!!(ts._pause162&&ts._pause162.draining),
   resumeFrom:ts._resume162?ts._resume162.from:null,
   pendingDrains:Object.keys(ts._drains162||{}).length,
   pausedVerdicts:ts._pause162&&ts._pause162.snap
    ?Object.keys(ts._pause162.snap.verdicts||{}).length:null};
 }};

window.__v162={version:162,tasmee:window.__v162tasmee};
})();
