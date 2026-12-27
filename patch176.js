/* AlBayan v176 (2026-12-24): Mohamed's v175 screenshot -
   a dark block covering the report text above the bottom
   bar and a black strip below it, plus added report text
   that was never there before: "مش هنحسن حاجة تبوظ حاجة".
   1. Report restored to its pre-v175 shape: the v175 track
      rows / rules line / JSON details are stripped back out
      of goldenResultHTML. Nothing new is shown.
   2. Cover/black strip root: .greport is position:fixed
      inset:0 INSIDE the app-font-zoomed section
      (patch140 s.style.zoom=z). At z<1 the fixed overlay
      renders z of the screen, so it ends above the bottom
      nav (nav z80 shows through, session page + black body
      below it). Zoom-compensate its size like every other
      full-screen box: width/height divided by --appz, so
      it covers the whole screen at 70-120% and the nav
      stays under it (greport z120) as designed.
   3. Engine collapse, verified in the Golden AAR: the ASR
      DOES emit per-word phonetic detail. Partials/finals
      are a phoneme string (consonants + a/i/u short vowels
      + A/I/U madd + : ~), TrackedWord.spokenText is the
      per-word phoneme fragment, and heardRaw carries the
      full stream to JS. The collapse was OURS: every judge
      layer (169/174/175) read heardReadable - the native
      readable() Arabic, where short harakat and word
      endings are already merged/dropped - and letters174
      strips what tashkeel remained. v175's G2P then
      reconstructed phonemes from that collapsed text, so
      dropped endings could never come back.
      Fix: judge the RAW phoneme stream directly against
      the expected Uthmani phonemes converted into the
      engine's own alphabet. Only vowel evidence is used
      here (consonant swaps stay with 169/174): a tail
      vowel swap (I<->U ين/ون, or final a/i/u i'rab) on an
      otherwise identical word = WRONG; an internal short
      vowel swap or a deleted vowel = HARAKAT note, never
      red. Deletions/insertions of consonants, garble and
      doubt are never flagged. Gates as before: judged
      words only, fully said, alignment quality, excluded
      untouched, only CORRECT/HARAKAT/UNCERTAIN can flip. */
(function(){
'use strict';
window.__bayanVersion=176;
try{APP_VER=176;}catch(e){}
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v176');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels176(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v176')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v176');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels176);
else fixVersionLabels176();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels176,ms)});
['__v175','__v174','__v169','__v168','__v166','__v164','__v163',
 '__v162','__v161','__v160','__v159','__v158','__v157','__v156',
 '__v155','__v154','__v153','__v152','__v151','__v150','__v149',
 '__v148','__v147','__v146','__v140'].forEach(function(k){
  if(window[k])window[k].version=176;});

/* --- report overlay: cover the whole screen at any zoom --- */
try{
 var st176=document.createElement('style');
 st176.textContent=
  '.greport{width:calc(100vw/var(--appz,1))!important;'+
  'height:calc(100dvh/var(--appz,1))!important;'+
  'inset:calc(-4px/var(--appz,1)) auto auto 0!important;'+
  'padding-bottom:calc(110px/var(--appz,1))!important;'+
  'box-sizing:border-box!important}';
 document.head.appendChild(st176);
}catch(e){}

/* --- report back to its pre-v175 shape --- */
if(typeof window.goldenResultHTML==='function'){
 var prevResult176=window.goldenResultHTML;
 window.goldenResultHTML=function(){
  var html=prevResult176.apply(this,arguments);
  try{
   if(!html)return html;
   html=html
    .replace(/<div class="grow ok track175-mem">[\s\S]*?<\/span><\/div>/,'')
    .replace(/<div class="grow un track175-taj">[\s\S]*?<\/span><\/div>/,'')
    .replace(/<p class="grmeta">أحكام في هذا المدى:[\s\S]*?<\/p>/,'')
    .replace(/<p class="grmeta">مسار الحفظ:[\s\S]*?<\/p>/,'')
    .replace(/<details><summary>نموذج النتيجة JSON<\/summary>[\s\S]*?<\/details>/,'');
  }catch(e){}
  return html;
 };
}

/* ---------- raw phoneme judge (no readable collapse) ------
   Expected: quranic-phonemizer tokens (w.ph / PHONEMES)
   converted into the Golden alphabet. Heard: data.heardRaw
   and per-word w.spoken, both already in that alphabet. */
var IPA2G176={'b':'ب','t':'ت','θ':'ث','ʒ':'ج','ħ':'ح','x':'خ',
 'd':'د','ð':'ذ','r':'ر','z':'ز','s':'س','ʃ':'ش','sˤ':'ص',
 'dˤ':'ض','tˤ':'ط','ðˤ':'ظ','ʕ':'ع','ɣ':'غ','f':'ف','q':'ق',
 'k':'ك','l':'ل','m':'م','n':'ن','h':'ه','w':'و','j':'ي',
 'ʔ':'ء','ñ':'نن','ŋ':'ن','ŋˤ':'ن','m̃':'مم','j̃':'يي','w̃':'وو',
 'a':'a','i':'i','u':'u','a:':'A','i:':'I','u:':'U',
 'aˤ':'a','aˤ:':'A','Q':'','QQ':''};
function expRaw176(ph){
 if(!ph)return '';
 var out='';
 String(ph).split(/\s+/).forEach(function(tok){
  if(!tok)return;
  if(IPA2G176[tok]!==undefined){out+=IPA2G176[tok];return;}
  /* geminate token (ll, dd, rˤrˤ, sˤsˤ) -> doubled letter */
  var half=tok.length/2;
  if(tok.length>=2&&tok.length%2===0&&
     tok.slice(0,half)===tok.slice(half)&&
     IPA2G176[tok.slice(0,half)]!==undefined){
   out+=IPA2G176[tok.slice(0,half)]+IPA2G176[tok.slice(0,half)];
   return;
  }
  /* compound token (uʔ, aʔ...): map char by char, keeping
     the vowel and the hamza both - never merge them away */
  var buf='';
  for(var ci=0;ci<tok.length;ci++){
   var ch=tok[ci];
   if(ch==='ˤ')continue; /* emphatic mark: letter already mapped */
   if(ch===':'){ /* lengthen previous short vowel */
    buf=buf.replace(/a$/,'A').replace(/i$/,'I').replace(/u$/,'U');
    continue;
   }
   buf+=(IPA2G176[ch]!==undefined?IPA2G176[ch]:ch);
  }
  out+=buf;
 });
 return canon176(out);
}
/* same shape for expected and heard: one symbol per long
   vowel, at most two of a repeated consonant */
function canon176(s){
 return String(s||'')
  .replace(/a?A+/g,'A').replace(/i?I+/g,'I').replace(/u?U+/g,'U')
  .replace(/([^aiuAIU])\1{2,}/g,'$1$1');
}
/* the device stream is Arabic-script phonetics */
function heardRaw176(s){
 s=String(s||'').trim();
 /* drop a leading chunk that is repeated by what follows */
 for(var k=s.indexOf(' ');k>=0;k=s.indexOf(' ',k+1)){
  var head=s.slice(0,k).trim(),tail=s.slice(k+1).trim();
  if(head.length>20&&tail.indexOf(head)===0){s=tail;k=-1;}
 }
 return canon176(s
  .replace(/\u064E/g,'a').replace(/\u064F/g,'u').replace(/\u0650/g,'i')
  .replace(/[\u0627\u0670]/g,'A').replace(/\u06E5/g,'U').replace(/\u06E6/g,'I')
  .replace(/\u06BA/g,'\u0646').replace(/\u06FE/g,'\u0645')
  .replace(/[\s|~:0-9\u0640\u064B-\u065F\u0687\u06D6-\u06ED]/g,''));
}
var VOW176={'a':1,'i':1,'u':1,'A':1,'I':1,'U':1};
/* compare aligned heard form with expected raw form.
   'irab'  tail vowel swap, rest identical -> WRONG
   'haraka' internal vowel swap / deleted vowel -> HARAKAT
   ''      anything else (consonants, garble, doubt) */
function rawVerdict176(heard,exp){
 if(!heard||!exp||heard===exp)return '';
 if(heard.length===exp.length){
  var subs=[];
  for(var i=0;i<exp.length;i++)
   if(heard[i]!==exp[i])subs.push(i);
  if(subs.length!==1)return '';
  var p=subs[0];
  if(!VOW176[exp[p]]||!VOW176[heard[p]])return '';
  /* last vowel of the word = ending / i'rab evidence;
     a long-vowel swap anywhere in the tail syllable
     (I<->U, ين/ون) is a different word, not a haraka */
  var lastV=-1;
  for(var j=exp.length-1;j>=0;j--)
   if(VOW176[exp[j]]){lastV=j;break;}
  if(p===lastV)return 'irab';
  if((exp[p]==='I'&&heard[p]==='U')||
     (exp[p]==='U'&&heard[p]==='I'))return 'irab';
  return 'haraka';
 }
 /* one vowel deleted, everything else identical:
    madd/haraka shortened - note, never red */
 if(exp.length-heard.length===1){
  for(var k=0;k<exp.length;k++){
   if(VOW176[exp[k]]&&
      exp.slice(0,k)+exp.slice(k+1)===heard)
    return 'haraka';
  }
 }
 return '';
}
var CATCH176=false;
function applyRaw176(w,heardForm,expForm){
 /* adds no verdicts until cross-word idgham/ikhfa and waqf
    are modelled in the expected forms */
 if(!CATCH176)return 0;
 try{
  if(!w||w.excluded)return 0;
  if(!(w.s==='CORRECT'||w.s==='HARAKAT'||w.s==='UNCERTAIN'))
   return 0;
  var v=rawVerdict176(heardForm,expForm);
  if(v==='irab'){
   w.s='WRONG';w.reason='wrong_word';w._raw176='irab';
   return 1;
  }
  if(v==='haraka'&&w.s==='CORRECT'&&
     !(window.__v175&&window.__v175.mode&&
       window.__v175.mode()==='memorization')){
   w.s='HARAKAT';w.reason='harakat';w._raw176='haraka';
   return 1;
  }
 }catch(e){}
 return 0;
}
function expectedPh176(surah,ayah,wi){
 var v=window.PHONEMES&&window.PHONEMES.v;
 var arr=v&&v[surah+':'+ayah];
 return (arr&&arr[wi])||'';
}
function judgeRaw176(data){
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
  var expForms=flat.map(function(w,i){
   var ph=w.ph||expectedPh176(surah,from+pos[i][0],pos[i][1]);
   return expRaw176(ph);
  });
  var flipped=0;
  /* per-word phoneme fragment first (engine detail) */
  for(var a=0;a<=lastJudged;a++){
   var wa=flat[a];
   var sp=String(wa.spoken||'').trim();
   /* only a real phoneme fragment carries vowel markers;
      a borrowed readable token (قد) must never be judged
      as raw phonemes - that was the collapse itself */
   if(sp&&!/\s/.test(sp)&&/[aiuAIU]/.test(heardRaw176(sp))&&expForms[a])
    flipped+=applyRaw176(wa,heardRaw176(sp),expForms[a]);
  }
  /* full raw stream, aligned - endings/harakat intact.
     No vowel markers = not a phoneme stream, judge nothing. */
  var heard=heardRaw176(data.heardRaw||'');
  if(!heard||heard.length<2||!/[aiuAIU]/.test(heard))
   return flipped;
  if(!(window.__v169&&window.__v169.align))return flipped;
  var upto=Math.min(flat.length,lastJudged+2);
  var spans=[],exp='';
  for(var i=0;i<upto;i++){
   spans.push([exp.length,exp.length+expForms[i].length]);
   exp+=expForms[i];
  }
  if(!exp)return flipped;
  var expWin=exp,heardWin=heard,winOff=0;
  if(exp.length>2600){
   winOff=exp.length-2600;
   expWin=exp.slice(winOff);
   heardWin=heard.slice(Math.max(0,heard.length-2700));
  }
  var al=window.__v169.align(expWin,heardWin);
  if(!al||al.quality<0.7)return flipped;
  var finalish=!!(data.complete||data['final']||data.settled);
  function formOf(wi){
   var s=spans[wi][0]-winOff,e=spans[wi][1]-winOff;
   if(s<0||e>expWin.length)return null;
   var out='',del=0,ins=0,lastH=-1;
   for(var p=s;p<e;p++){
    var h=al.map[p];
    if(h<0)del++;else{out+=al.heard[h];lastH=h;}
    if(p>s&&al.ins[p])ins+=al.ins[p];
   }
   return {form:out,del:del,ins:ins,lastH:lastH};
  }
  var forms=[];
  for(var f=0;f<upto;f++)forms.push(formOf(f));
  for(var wi=0;wi<=lastJudged;wi++){
   var w=flat[wi],fm=forms[wi];
   if(!fm||!fm.form||!expForms[wi])continue;
   var nextStarted=wi+1<upto&&forms[wi+1]&&
    forms[wi+1].form.length>0;
   var caughtUp=fm.lastH>=0&&fm.lastH>=al.heard.length-2;
   if(!nextStarted&&!finalish&&!caughtUp)continue;
   if(fm.ins)continue;
   /* a deleted consonant is garble/doubt, never evidence;
      only a deleted vowel may speak (rawVerdict checks) */
   if(fm.del>1)continue;
   flipped+=applyRaw176(w,fm.form,expForms[wi]);
  }
  return flipped;
 }catch(e){return 0;}
}
if(typeof window.onGoldenProgress==='function'){
 var prevProgress176=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  var r=prevProgress176.apply(this,arguments);
  judgeRaw176(data);
  return r;
 };
}
window.__v176={version:176,expRaw:expRaw176,
 heardRaw:heardRaw176,rawVerdict:rawVerdict176,
 judgeRaw:judgeRaw176};
})();
