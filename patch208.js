/* AlBayan v208 (Mohamed, 2026-12-25): Monotonic Sequence Alignment
   design (ChatGPT design Mohamed brought). Reader position is
   derived ONLY from aligning the LATEST heard hypothesis against
   the reference text, in a limited window around the current
   position, with weighted edit distance + beam search at character
   level (heard readable merges words, so spaces are ignored).
   No future word turns green without acoustic evidence: Golden
   verdicts beyond the aligned evidence frontier are demoted to
   PENDING/CURRENT. Position is monotonic — never moves backwards,
   never jumps to a later repeated word (skipping reference words
   is expensive), and updates are never accumulated: each snapshot
   re-aligns its own latest hypothesis only.
   Fixes v207 gate strangling progress (stuck 7/109) and the
   original race-ahead on repeated words.
   Local test build only — nothing published. */
(function(){
'use strict';
window.__bayanVersion=208;
try{APP_VER=208;}catch(e){}
try{if(window.__v194){__v194.version='1.0.105';__v194.versionCode=208;}}catch(e){}

try{
 var cdDesc208=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc208&&cdDesc208.set&&cdDesc208.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc208.enumerable,
   get:function(){return cdDesc208.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v\d+/.test(v))
     v=v.replace(/البيان v\d+/g,'البيان v208');
    cdDesc208.set.call(this,v);
   }});
 }
}catch(e){}
function fix208(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v\d+/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v208')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v\d+/g,'البيان v208');
  }
 }catch(e){}
}

/* ---- monotonic alignment ---- */
var WIN_BACK208=4, WIN_FWD208=18, BEAM208=48;
var gate208={key:'',startAt:0,cap:0,pos:0,demoted:0,alignCost:null,
             heardLen:0,prefix:0};
function sessionKey208(){
 try{
  if(!window.TS)return '';
  return TS.s+':'+TS.from+'-'+TS.to;
 }catch(e){return ''}
}
function norm208(s){
 return String(s||'')
  .replace(/[ً-ٰٟۖ-ۭ]/g,'')          /* diacritics */
  .replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
  .replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'')
  .replace(/[^ء-ي]/g,'');
}
var SIM208={'سص':1,'تط':1,'دض':1,'زذ':1,'حخ':1,'عغ':1,'قف':1,'ثس':1};
function subCost208(a,b){
 if(a===b)return 0;
 if(SIM208[a+b]||SIM208[b+a])return 0.45;
 return 1;
}
/* Align heard chars H to reference chars R (window slice).
   Beam search over heard position j; state = ref position i.
   Costs: match 0, similar sub .45, sub 1, heard insertion .7,
   reference deletion (skipping a reference char/word) 1.25 —
   expensive, so a later repeated word cannot steal the alignment.
   Returns {endI, cost} best end ref index with all heard consumed,
   or null if alignment quality is too poor to be evidence. */
function align208(H,R){
 var h=H.length,r=R.length;
 if(!h||!r)return null;
 /* beam: map i -> cost, after consuming j heard chars */
 var beam={0:0};
 for(var j=0;j<h;j++){
  var next={};
  var put=function(i,c){
   if(i<0||i>r)return;
   if(next[i]==null||c<next[i])next[i]=c;
  };
  for(var ks in beam){
   var i=+ks,c=beam[ks];
   /* insertion: heard char with no reference counterpart */
   put(i,c+0.7);
   /* match / substitution */
   if(i<r)put(i+1,c+subCost208(H[j],R[i]));
   /* deletion(s): skip reference chars, then match */
   if(i+1<r)put(i+2,c+1.25+subCost208(H[j],R[i+1]));
   if(i+2<r)put(i+3,c+2.5+subCost208(H[j],R[i+2]));
  }
  /* prune to beam width, preferring lower cost; also allow pure
     deletions between heard chars via closure below */
  var arr=Object.keys(next).map(function(k){return[+k,next[k]];});
  arr.sort(function(a,b){return a[1]-b[1];});
  beam={};
  arr.slice(0,BEAM208).forEach(function(p){beam[p[0]]=p[1];});
 }
 /* trailing reference deletions are free (he has not said them);
    choose end minimising cost, tie-break smallest end (no jump) */
 var bestI=null,bestC=1e9;
 for(var ks2 in beam){
  var i2=+ks2,c2=beam[ks2];
  if(c2<bestC-1e-9||(Math.abs(c2-bestC)<=1e-9&&(bestI==null||i2<bestI))){
   bestC=c2;bestI=i2;
  }
 }
 if(bestI==null)return null;
 /* quality gate: average cost per heard char must be plausible
    speech of this text, else it is not evidence */
 if(bestC/h>0.62)return null;
 return{endI:bestI,cost:bestC};
}
function gate208Apply(data){
 try{
  if(!data||!data.ayahs||!window.TS)return data;
  var key=sessionKey208(),startAt=TS.startAt||0;
  if(key!==gate208.key||(startAt&&gate208.startAt&&startAt!==gate208.startAt)){
   gate208={key:key,startAt:startAt,cap:0,pos:0,demoted:0,
            alignCost:null,heardLen:0,prefix:0};
  }
  if(startAt)gate208.startAt=startAt;
  var words=[];
  data.ayahs.forEach(function(x){x.words.forEach(function(w){words.push(w);});});
  var total=words.length;
  var prefix=0;
  while(prefix<total&&words[prefix].s!=='PENDING'&&words[prefix].s!=='CURRENT')
   prefix++;
  gate208.prefix=prefix;
  /* latest hypothesis only — never accumulate updates */
  var heardTxt=((data.heardFinalsReadable||'')+' '+(data.heardLiveReadable||'')).trim()
            ||(data.heardReadable||'');
  var H=norm208(heardTxt);
  gate208.heardLen=H.length;
  if(H.length>=3){
   /* reference window around reader position */
   /* Long hypothesis = cumulative from session start: align it
      whole against reference from the start to pos+window.
      Short hypothesis = live fragment: align against the limited
      window around the reader position only. */
   var cumulative=H.length>90;
   var wStart=cumulative?0:Math.max(0,gate208.pos-WIN_BACK208);
   var wEnd=Math.min(total,gate208.pos+WIN_FWD208);
   var refChars='',charWord=[];
   for(var wi=wStart;wi<wEnd;wi++){
    var nw=norm208(words[wi].t);
    for(var ci=0;ci<nw.length;ci++){refChars+=nw[ci];charWord.push(wi);}
   }
   var Huse=cumulative?H.slice(-700):H;
   var al=align208(Huse,refChars);
   if(al&&al.endI>0){
    var endWord=charWord[Math.min(al.endI-1,charWord.length-1)];
    gate208.alignCost=al.cost;
    /* monotonic: position only moves forward, and by at most the
       evidence in this hypothesis (+2 tolerance) */
    var heardWords=Math.max(1,heardTxt.split(/\s+/).filter(Boolean).length);
    var maxAdvance=Math.max(6,heardWords+3);
    var newPos=Math.min(endWord,gate208.pos+maxAdvance);
    if(newPos>gate208.pos)gate208.pos=newPos;
   }
  }
  var cap=gate208.pos+2; /* aligned word + next may be judged */
  if(data.final&&data.complete)cap=total;
  if(cap>gate208.cap)gate208.cap=cap;
  cap=gate208.cap;
  if(data.complete&&cap<total-2)data.complete=false;
  var demoted=0;
  words.forEach(function(w,i){
   if(i>=cap&&(w.s!=='PENDING'&&w.s!=='CURRENT')){
    w.s=(i===cap)?'CURRENT':'PENDING';
    w.spoken='';w.tentative=true;demoted++;
   }else if(i===cap&&w.s==='PENDING'){
    w.s='CURRENT';
   }
  });
  gate208.demoted+=demoted;
  return data;
 }catch(e){try{window.__v208Err=String(e&&e.stack||e);}catch(_){}return data;}
}

/* Bypass v207 gate wrapper; route through alignment gate only. */
if(typeof window.onGoldenProgress==='function'&&!window.__onGolden208){
 var origProgress208=window.__onGolden207||window.onGoldenProgress;
 window.__onGolden208=origProgress208;
 window.onGoldenProgress=function(data){
  return origProgress208.call(this,gate208Apply(data));
 };
}
if(typeof window.onSaadResult==='function'&&!window.__onSaad208){
 var origSaad208=window.__onSaad207||window.onSaadResult;
 window.__onSaad208=origSaad208;
 window.onSaadResult=function(data){
  try{
   if(data&&data.verdicts&&window.TS&&TS.goldenData){
    var offsets={},acc=0;
    TS.goldenData.ayahs.forEach(function(x,i){
     offsets[TS.from+i]=acc;acc+=x.words.length;});
    data.verdicts=data.verdicts.filter(function(v){
     var off=offsets[v.ayah];
     if(off==null)return true;
     if(!gate208.cap)return true;
     return (off+v.index)<gate208.cap+8;
    });
   }
  }catch(e){}
  return origSaad208.call(this,data);
 };
}

setInterval(fix208,1000);
[400,1400,3000].forEach(function(ms){setTimeout(fix208,ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix208);
else fix208();

window.__v208={
 gate:gate208Apply,align:align208,norm:norm208,
 state:function(){
  return{version:window.__bayanVersion,cap:gate208.cap,pos:gate208.pos,
   prefix:gate208.prefix,heardLen:gate208.heardLen,
   alignCost:gate208.alignCost,demoted:gate208.demoted,
   versionText:(Array.prototype.map.call(
    document.querySelectorAll('.sadaqa'),
    function(e){return e.textContent}).join(' ')
    .match(/البيان v\d+/)||[])[0]||null};
 }};
})();
