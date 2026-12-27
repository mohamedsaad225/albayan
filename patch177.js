/* AlBayan v177 (2026-12-24): Mohamed's phoneme-comparison
   tuning, applied where it is true for THIS engine.
   Study of his TypeScript proposal vs the Golden raw stream:
   CORRECT and applied:
   - Split every phoneme into base + tags. v176 stripped
     ':' (length) and '~' (nasalisation) before comparing,
     and expRaw merged the expected ghunnah tokens
     (ñ ŋ m̃ j̃ w̃) into plain ن/م/ي/و and dropped Q
     (qalqala) - the same collapse, one layer down.
   - Consonants + short-vowel QUALITY are the memorization/
     i'rab check: tail quality swap (I<->U ين/ون, final
     a/i/u) = morph_ending_mismatch, WRONG.
   - Madd LENGTH is tajweed, not a word error: A->a / I->i /
     U->u (same quality, shortened) anywhere including the
     tail (العالمِين said العالمِن) is a madd note, never
     red. v176 reddened that as i'rab - fixed here.
     Internal lengthening a->A is likewise a madd note;
     lengthening the last vowel is not flagged (a pause
     lengthens it naturally).
   - Ghunnah absence is a tajweed note, never red, and only
     when this session's raw stream actually carries nasal
     markers (~ / N / M) somewhere - proof the engine emits
     them when present. If it never emits them, absence
     proves nothing and nothing is flagged (no false notes).
   - Gate: a word that failed memorization gets no tajweed
     penalty on top (findings recorded, status untouched),
     except a length-only v176 red is corrected down.
   NOT applied, because the evidence does not exist here:
   - durationMs / beats / baseBeatMs calibration: the engine
     emits NO per-token timestamps, so madd/ghunnah are
     judged symbolically (short vs long, marker present vs
     absent), never with invented millisecond thresholds.
     Extra ':' length is not flagged either: expected
     phonemes carry no beat count (a: only), so a correct
     madd muttasil must not be called over-long.
   - Sequential index comparison from the proposal: one
     deleted phoneme shifts every later index and invents
     substitutions. The v169 alignment is kept instead.
   - normalizeSymbol stripping ':' - that merges exactly
     the madd distinction this layer exists to keep.
   - Qalqala (expected Q) and digit tokens: heard alphabet
     has no Q and digit semantics are undocumented, so both
     are preserved as tags and never judged. No invented
     verdicts. Findings carry wordIndex and expected/heard
     slices; no timestamp is fabricated. */
(function(){
'use strict';
window.__bayanVersion=177;
try{APP_VER=177;}catch(e){}
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v177');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels177(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v177')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v177');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels177);
else fixVersionLabels177();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels177,ms)});
['__v176','__v175','__v174','__v169','__v168','__v166','__v164',
 '__v163','__v162','__v161','__v160','__v159','__v158','__v157',
 '__v156','__v155','__v154','__v153','__v152','__v151','__v150',
 '__v149','__v148','__v147','__v146','__v140'].forEach(function(k){
  if(window[k])window[k].version=177;});

/* ---------- token model: base + kind + tags ---------- */
var IPA2G177={'b':'ب','t':'ت','θ':'ث','ʒ':'ج','ħ':'ح','x':'خ',
 'd':'د','ð':'ذ','r':'ر','z':'ز','s':'س','ʃ':'ش','sˤ':'ص',
 'dˤ':'ض','tˤ':'ط','ðˤ':'ظ','ʕ':'ع','ɣ':'غ','f':'ف','q':'ق',
 'k':'ك','l':'ل','m':'م','n':'ن','h':'ه','w':'و','j':'ي',
 'ʔ':'ء','a':'a','i':'i','u':'u','a:':'A','i:':'I','u:':'U',
 'aˤ':'a','aˤ:':'A'};
var NASAL177={'ñ':'ن','ŋ':'ن','ŋˤ':'ن','m̃':'م','j̃':'ي','w̃':'و'};
var VOW177={'a':1,'i':1,'u':1,'A':1,'I':1,'U':1};
function kind177(base){
 if(base==='a'||base==='i'||base==='u')return 'short_vowel';
 if(base==='A'||base==='I'||base==='U')return 'madd';
 return 'consonant';
}
function tok177(base,tags){
 var t={base:base,kind:kind177(base)};
 if(tags)for(var k in tags)t[k]=tags[k];
 return t;
}
/* expected: quranic-phonemizer string -> tokens, ghunnah and
   qalqala preserved as tags instead of merged/dropped */
function parseExpected177(ph){
 var out=[];
 if(!ph)return out;
 String(ph).split(/\s+/).forEach(function(t){
  if(!t)return;
  if(t==='Q'||t==='QQ'){
   if(out.length)out[out.length-1].qalqala=true;
   return;
  }
  if(NASAL177[t]!==undefined){
   out.push(tok177(NASAL177[t],{ghunnah:true}));return;
  }
  if(IPA2G177[t]!==undefined){out.push(tok177(IPA2G177[t]));return;}
  var half=t.length/2;
  if(t.length>=2&&t.length%2===0&&
     t.slice(0,half)===t.slice(half)){
   var g=t.slice(0,half);
   if(NASAL177[g]!==undefined){
    out.push(tok177(NASAL177[g],{ghunnah:true}));
    out.push(tok177(NASAL177[g],{ghunnah:true,geminate:true}));
    return;
   }
   if(IPA2G177[g]!==undefined){
    out.push(tok177(IPA2G177[g]));
    out.push(tok177(IPA2G177[g],{geminate:true}));
    return;
   }
  }
  var buf=[];
  for(var ci=0;ci<t.length;ci++){
   var ch=t[ci];
   if(ch==='ˤ')continue;
   if(ch===':'){
    if(buf.length){
     var last=buf[buf.length-1];
     last.base=last.base.replace(/^a$/,'A')
      .replace(/^i$/,'I').replace(/^u$/,'U');
     last.kind=kind177(last.base);
    }
    continue;
   }
   if(ch==='̃'&&buf.length){buf[buf.length-1].ghunnah=true;continue;}
   buf.push(tok177(IPA2G177[ch]!==undefined?IPA2G177[ch]:ch));
  }
  out=out.concat(buf);
 });
 return out;
}
/* heard: Golden raw string -> tokens. ':' length, '~' nasal
   and digits attach as tags to the previous base; N/M are
   nasal consonants. Nothing is stripped into oblivion. */
function parseHeard177(s){
 var out=[];
 String(s||'').replace(/ۦ/g,'I').replace(/ٰ/g,'A')
  .replace(/[ً-ٟۖ-ۭـ\s|]/g,'')
  .split('').forEach(function(ch){
   if(ch===':'||ch==='~'||/[0-9]/.test(ch)){
    if(!out.length)return;
    var last=out[out.length-1];
    if(ch===':')last.len=(last.len||0)+1;
    else if(ch==='~')last.nasal=true;
    else (last.digits=last.digits||[]).push(ch);
    return;
   }
   if(ch==='N'){out.push(tok177('ن',{nasal:true}));return;}
   if(ch==='M'){out.push(tok177('م',{nasal:true}));return;}
   out.push(tok177(ch));
  });
 return out;
}
function baseStr177(toks){
 return toks.map(function(t){return t.base}).join('');
}
function quality177(v){return v.toLowerCase()}
/* evaluate one word: memorization findings vs tajweed
   findings, kept apart. opts.sessionNasal gates ghunnah. */
function evaluate177(wordIndex,expToks,heardToks,opts){
 opts=opts||{};
 var mem=[],taj=[];
 var exp=baseStr177(expToks),heard=baseStr177(heardToks);
 function lastVowelIdx(str){
  for(var j=str.length-1;j>=0;j--)
   if(VOW177[str[j]])return j;
  return -1;
 }
 if(exp&&heard&&exp.length===heard.length){
  var subs=[];
  for(var i=0;i<exp.length;i++)
   if(exp[i]!==heard[i])subs.push(i);
  if(subs.length===1){
   var p=subs[0],e=exp[p],h=heard[p];
   if(VOW177[e]&&VOW177[h]){
    if(quality177(e)===quality177(h)){
     /* length only: madd shortened/lengthened = tajweed.
        Lengthening the last vowel may just be a pause. */
     var shortened=(e==='A'||e==='I'||e==='U');
     if(shortened||p!==lastVowelIdx(exp))
      taj.push({wordIndex:wordIndex,rule:'madd_duration',
       code:'madd',expectedSlice:[e],heardSlice:[h],
       severity:'minor'});
    }else if(p===lastVowelIdx(exp)||
       (e==='I'&&h==='U')||(e==='U'&&h==='I')){
     mem.push({wordIndex:wordIndex,
      code:'morph_ending_mismatch',
      expectedSlice:[e],heardSlice:[h],severity:'major'});
    }else{
     taj.push({wordIndex:wordIndex,rule:'harakat',
      code:'harakat',expectedSlice:[e],heardSlice:[h],
      severity:'minor'});
    }
   }
   /* consonant swap: letter judge (169/174) owns it */
  }
  /* ghunnah: expected nasal, heard plain, bases otherwise
     matching at that position. Session gate in opts. */
  if(opts.sessionNasal&&!mem.length){
   for(var g=0;g<expToks.length;g++){
    if(expToks[g].ghunnah&&heardToks[g]&&
       heardToks[g].base===expToks[g].base&&
       !heardToks[g].nasal){
     taj.push({wordIndex:wordIndex,rule:'missing_ghunnah',
      code:'ghunnah',expectedSlice:[expToks[g].base+'~'],
      heardSlice:[heardToks[g].base],severity:'major'});
     break;
    }
   }
  }
 }else if(exp&&heard&&exp.length-heard.length===1){
  for(var k=0;k<exp.length;k++){
   if(VOW177[exp[k]]&&
      exp.slice(0,k)+exp.slice(k+1)===heard){
    var isMadd=(exp[k]==='A'||exp[k]==='I'||exp[k]==='U');
    taj.push({wordIndex:wordIndex,
     rule:isMadd?'madd_duration':'harakat',
     code:isMadd?'madd':'harakat',
     expectedSlice:[exp[k]],heardSlice:[],
     severity:'minor'});
    break;
   }
  }
 }
 return {wordIndex:wordIndex,memorizationFindings:mem,
  tajweedFindings:taj,isWordAcceptable:!mem.length};
}
function expectedPh177(surah,ayah,wi){
 var v=window.PHONEMES&&window.PHONEMES.v;
 var arr=v&&v[surah+':'+ayah];
 return (arr&&arr[wi])||'';
}
function apply177(w,ev){
 try{
  if(!w||w.excluded)return 0;
  w._findings177=ev;
  var mode=(window.__v175&&window.__v175.mode&&
    window.__v175.mode())||'comprehensive';
  if(ev.memorizationFindings.length){
   if(w.s==='CORRECT'||w.s==='HARAKAT'||w.s==='UNCERTAIN'){
    w.s='WRONG';w.reason='wrong_word';w._raw177='irab';
    return 1;
   }
   return 0;
  }
  if(!ev.tajweedFindings.length)return 0;
  var code=ev.tajweedFindings[0].code;
  /* gate: memorization failure keeps its verdict; only a
     length-only red from v176 is corrected down */
  if(w.s==='WRONG'){
   if(w._raw176==='irab'){
    if(mode==='memorization'){w.s='CORRECT';w.reason='NONE';}
    else{w.s='HARAKAT';w.reason=code;}
    w._raw177=code;return 1;
   }
   return 0;
  }
  if(w.s==='CORRECT'&&mode!=='memorization'){
   w.s='HARAKAT';w.reason=code;w._raw177=code;return 1;
  }
 }catch(e){}
 return 0;
}
function judge177(data){
 try{
  if(!data||!Array.isArray(data.ayahs))return 0;
  var flat=[],pos=[];
  data.ayahs.forEach(function(ay,xi){
   (ay&&ay.words||[]).forEach(function(w,wi){
    if(w){flat.push(w);pos.push([xi,wi]);}
   });
  });
  if(!flat.length)return 0;
  var surah=(window.TS&&TS.s)||data.surah||0;
  var from=(window.TS&&TS.from)||data.from||1;
  var JUDGED={CORRECT:1,HARAKAT:1,UNCERTAIN:1};
  var lastJudged=-1;
  flat.forEach(function(w,i){
   if(JUDGED[w.s]||w.s==='WRONG')lastJudged=i;});
  if(lastJudged<0)return 0;
  var expToks=flat.map(function(w,i){
   return parseExpected177(
    w.ph||expectedPh177(surah,from+pos[i][0],pos[i][1]));
  });
  var sessionNasal=/[~NM]/.test(String(data.heardRaw||''))||
   flat.some(function(w){return /[~NM]/.test(String(w.spoken||''))});
  var flipped=0;
  for(var a=0;a<=lastJudged;a++){
   var sp=String(flat[a].spoken||'').trim();
   if(sp&&!/\s/.test(sp)&&/[aiuAIU~|]/.test(sp)&&
      expToks[a].length)
    flipped+=apply177(flat[a],evaluate177(a,expToks[a],
     parseHeard177(sp),{sessionNasal:sessionNasal}));
  }
  if(!/[aiuAIU]/.test(String(data.heardRaw||'')))
   return flipped;
  var heardToks=parseHeard177(data.heardRaw||'');
  var heard=baseStr177(heardToks);
  if(!heard||heard.length<2)return flipped;
  if(!(window.__v169&&window.__v169.align))return flipped;
  var upto=Math.min(flat.length,lastJudged+2);
  var spans=[],exp='';
  for(var i=0;i<upto;i++){
   var b=baseStr177(expToks[i]);
   spans.push([exp.length,exp.length+b.length]);exp+=b;
  }
  if(!exp)return flipped;
  var expWin=exp,heardWin=heard,winOff=0,heardOff=0;
  if(exp.length>2600){
   winOff=exp.length-2600;
   expWin=exp.slice(winOff);
   heardOff=Math.max(0,heard.length-2700);
   heardWin=heard.slice(heardOff);
  }
  var al=window.__v169.align(expWin,heardWin);
  if(!al||al.quality<0.7)return flipped;
  var finalish=!!(data.complete||data['final']||data.settled);
  function formOf(wi){
   var s=spans[wi][0]-winOff,e=spans[wi][1]-winOff;
   if(s<0||e>expWin.length)return null;
   var toks=[],del=0,ins=0,lastH=-1;
   for(var p=s;p<e;p++){
    var h=al.map[p];
    if(h<0)del++;
    else{
     var ht=heardToks[heardOff+h];
     toks.push(ht||tok177(al.heard[h]));lastH=h;
    }
    if(p>s&&al.ins[p])ins+=al.ins[p];
   }
   return {toks:toks,del:del,ins:ins,lastH:lastH};
  }
  var forms=[];
  for(var f=0;f<upto;f++)forms.push(formOf(f));
  for(var wi=0;wi<=lastJudged;wi++){
   var fm=forms[wi];
   if(!fm||!fm.toks.length||!expToks[wi].length)continue;
   var nextStarted=wi+1<upto&&forms[wi+1]&&
    forms[wi+1].toks.length>0;
   var caughtUp=fm.lastH>=0&&fm.lastH>=al.heard.length-2;
   if(!nextStarted&&!finalish&&!caughtUp)continue;
   if(fm.ins)continue;
   if(fm.del>1)continue;
   flipped+=apply177(flat[wi],evaluate177(wi,expToks[wi],
    fm.toks,{sessionNasal:sessionNasal}));
  }
  return flipped;
 }catch(e){return 0;}
}
if(typeof window.onGoldenProgress==='function'){
 var prevProgress177=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  var r=prevProgress177.apply(this,arguments);
  judge177(data);
  return r;
 };
}
window.__v177={version:177,parseExpected:parseExpected177,
 parseHeard:parseHeard177,evaluate:evaluate177,
 judge:judge177};
})();
