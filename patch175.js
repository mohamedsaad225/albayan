/* AlBayan v175 (2026-12-24): Mohamed's five suggestions for
   the tasmee3/tajweed engine, studied and the sound parts
   applied on OUR Golden engine (v174 base):
   1. Phoneme layer WITH vowels/madd (patch140 compared
      consonants only and dropped every vowel - part of the
      ين/ون blindness). Heard word -> G2P phonemes; expected
      from the Uthmani phoneme corpus (quranic-phonemizer,
      MIT, already in the app). A tail long-vowel swap
      (i: <-> u: <-> a:) on an equal consonant skeleton is
      an i'rab/word error (WRONG) even when the letter
      judge's neighbour anchor failed - that is the
      "sometimes it passes ين/ون" gap. A deleted madd
      letter (قال heard قل) is a tajweed note (HARAKAT,
      reason madd), never red.
   2. Tajweed judged/reported separately from word
      correctness: the report gains two rows - دقة
      النص والحروف vs الحركات والتجويد - plus which rules
      exist in the range (ghunna/madd/qalqala/tafkhim from
      the phoneme corpus). Rules the engine cannot hear
      are stated as not measured, never counted as errors.
   3. Engine settings reviewed: Golden exposes no beam/
      threshold API (native lane judge, GoldenBridge), so
      no honest knob exists there; settle timing already
      guards the tail word. What WAS a real gap: phonemes
      lazy-loaded at session start, so early events could
      judge without w.ph. v175 preloads them when the
      tasmee tab is shown. Forced alignment here is our
      letter/phoneme alignment against Uthmani text +
      Uthmani phonemes, not imla'i text.
   4. Strict (حفظ وتجويد, default = v174 behaviour plus
      the phoneme layer) vs Practice (مراجعة سريعة):
      practice keeps word/order errors red (ين/ون, وما/ولا
      stay WRONG) but orthographic-only substitutions
      (ى/ي, ة/ه, ؤ/و, ئ/ي) and harakat/madd notes do not
      stop the reader.
   5. Golden test set: v175-test/extreme175.js, 20 traps.
   Nothing else changes; no sherpa/Abdou in this build. */
(function(){
'use strict';
window.__bayanVersion=175;
try{APP_VER=175;}catch(e){}
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v175');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels175(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v175')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v175');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels175);
else fixVersionLabels175();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels175,ms)});
['__v174','__v169','__v168','__v166','__v164','__v163','__v162','__v161',
 '__v160','__v159','__v158','__v157','__v156','__v155','__v154',
 '__v153','__v152','__v151','__v150','__v149','__v148','__v147',
 '__v146','__v140'].forEach(function(k){
  if(window[k])window[k].version=175;});


/* two-colour tracks UI (Mohamed's design): memorization
   errors red solid, tajweed notes blue dotted - in the
   live words, heard strip and report alike. */
try{
 var st175=document.createElement('style');
 st175.textContent=
  '.gword.wrong,.hw.wrong{color:#dc2626!important;'+
  'text-decoration:underline solid #dc2626 2px!important;'+
  'text-underline-offset:5px}'+
  '.gword.harakat,.hw.harakat{color:#2563eb!important;'+
  'background:rgba(37,99,235,.12)!important;'+
  'text-decoration:underline dotted #2563eb 2px!important;'+
  'text-underline-offset:5px}'+
  '.gmistake .gayah .mw{color:#dc2626!important;'+
  'text-decoration:underline solid #dc2626 2px!important}'+
  '.gmistake .gayah .mh{color:#2563eb!important;'+
  'text-decoration:underline dotted #2563eb 2px!important}'+
  '.track175-mem{border-inline-start:4px solid #dc2626}'+
  '.track175-taj{border-inline-start:4px dotted #2563eb}';
 document.head.appendChild(st175);
}catch(e){}

/* ---------- modes: حفظ / تجويد / شامل ---------- */
/* فصل المحاكمات: ثلاثة أوضاع - حفظ / تجويد / شامل.
   legacy strict=comprehensive, practice=memorization. */
function mode175(){
 try{var m=localStorage.getItem('bayanTasmeeMode175');
  if(m==='practice')return 'memorization';
  if(m==='memorization'||m==='tajweed')return m;
  return 'comprehensive';}catch(e){return 'comprehensive';}
}
function setMode175(m){
 if(m==='practice')m='memorization';
 if(m==='strict')m='comprehensive';
 try{localStorage.setItem('bayanTasmeeMode175',
  (m==='memorization'||m==='tajweed')?m:'comprehensive');}catch(e){}
 paintMode175();
 try{if(typeof drawGolden==='function'&&window.TS&&TS.golden)
  drawGolden();}catch(e){}
}
window.setTasmeeMode175=setMode175;
function paintMode175(){
 try{
  var box=document.getElementById('tasmeeMode175');
  if(!box)return;
  var m=mode175();
  box.querySelectorAll('button').forEach(function(b){
   var on=b.getAttribute('data-mode')===m;
   b.style.fontWeight=on?'800':'400';
   b.style.opacity=on?'1':'.65';
  });
 }catch(e){}
}
function injectMode175(){
 try{
  if(document.getElementById('tasmeeMode175')){paintMode175();return;}
  var det=document.querySelector('#tasmeeSession .tdetails div');
  if(!det)return;
  var d=document.createElement('div');
  d.id='tasmeeMode175';
  d.style.cssText='margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap';
  d.innerHTML='<span class="mut">وضع التسميع:</span>'
   +'<button type="button" data-mode="memorization" '
   +'onclick="setTasmeeMode175(\'memorization\')">حفظ</button>'
   +'<button type="button" data-mode="tajweed" '
   +'onclick="setTasmeeMode175(\'tajweed\')">تجويد</button>'
   +'<button type="button" data-mode="comprehensive" '
   +'onclick="setTasmeeMode175(\'comprehensive\')">شامل</button>'
   +'<span class="mut">مساران متوازيان: الحفظ يحكم على '
   +'الكلمة والترتيب، والتجويد على الحركات والأحكام، '
   +'والشامل يجمعهما. كلمة فشلت في الحفظ يُتخطى تجويدها.</span>';
  det.appendChild(d);
  paintMode175();
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',injectMode175);
else injectMode175();
[600,1600].forEach(function(ms){setTimeout(injectMode175,ms)});

/* preload phonemes when tasmee is shown, not at session
   start, so the first events already carry w.ph */
if(typeof window.show==='function'){
 var prevShow175=window.show;
 window.show=function(){
  var r=prevShow175.apply(this,arguments);
  try{if(arguments[0]==='tasmee'&&
      typeof loadPhonemes==='function')loadPhonemes();
      injectMode175();}catch(e){}
  return r;
 };
}

/* ---------- G2P: heard Arabic word -> phoneme tokens ------
   Only what the comparison needs, honestly: consonants
   (emphatics kept distinct), long vowels from madd
   letters (ا/ى = a:, و between consonants = u:, ي between
   consonants = i:), short vowels only when tashkeel is
   actually carried. No assimilation is invented: idgham/
   ikhfa/iqlab live in the expected corpus, and the heard
   strip cannot evidence them. */
var CONS175={'ب':'b','ت':'t','ث':'θ','ج':'ʒ','ح':'ħ','خ':'x',
 'د':'d','ذ':'ð','ر':'r','ز':'z','س':'s','ش':'ʃ','ص':'sˤ',
 'ض':'dˤ','ط':'tˤ','ظ':'ðˤ','ع':'ʕ','غ':'ɣ','ف':'f','ق':'q',
 'ك':'k','ل':'l','م':'m','ن':'n','ه':'h','ء':'ʔ','ؤ':'ʔ',
 'ئ':'ʔ','ة':'t'};
function g2p175(word){
 var s=String(word||'');
 if(typeof spokenArabic==='function'){
  var sp=spokenArabic(s);if(sp)s=sp;
 }
 s=s.replace(/[إأآٱ]/g,'ا').replace(/ٰ/g,'ا')
    .replace(/[ۖ-ۭـ]/g,'');
 var out=[];
 for(var i=0;i<s.length;i++){
  var c=s[i];
  if(c==='ً'||c==='ٌ'||c==='ٍ'){out.push('n');continue;}
  if(c==='َ'){out.push('a');continue;}
  if(c==='ُ'){out.push('u');continue;}
  if(c==='ِ'){out.push('i');continue;}
  if(c==='ْ'||c==='ّ')continue;
  if(c==='ا'||c==='ى'){out.push('a:');continue;}
  if(c==='و'){
   var prevC=out.length&&!/^[aiu]:?$/.test(out[out.length-1]);
   var nextC=i+1<s.length&&/[ء-ي]/.test(s[i+1])&&
     s[i+1]!=='ا'&&s[i+1]!=='ى';
   out.push(prevC&&nextC?'u:':'w');continue;}
  if(c==='ي'){
   var pC=out.length&&!/^[aiu]:?$/.test(out[out.length-1]);
   var nC=i+1<s.length&&/[ء-ي]/.test(s[i+1])&&
     s[i+1]!=='ا'&&s[i+1]!=='ى';
   out.push(pC&&nC?'i:':'j');continue;}
  if(CONS175[c])out.push(CONS175[c]);
 }
 return out;
}
function consOf175(toks){
 return toks.filter(function(t){
  return !/^(a|i|u|a:|i:|u:|aˤ|aˤ:|Q|QQ)$/.test(t);
 }).map(function(t){
  var map={'ñ':'n','ŋ':'n','ŋˤ':'n','m̃':'m','j̃':'j','w̃':'w'};
  if(map[t])return map[t];
  var half=t.length/2;
  if(t.length>=2&&t.length%2===0&&
     t.slice(0,half)===t.slice(half))return t.slice(0,half);
  return t;
 });
}
function tailLongVowel175(toks){
 for(var i=toks.length-1;i>=0;i--){
  if(/^(a:|i:|u:)$/.test(toks[i]))return toks[i];
  if(/^(a|i|u)$/.test(toks[i]))return '';
 }
 return '';
}
function expectedPh175(surah,ayah,wi){
 var v=window.PHONEMES&&window.PHONEMES.v;
 var arr=v&&v[surah+':'+ayah];
 return (arr&&arr[wi])||'';
}
/* phoneme verdict for one word.
   Returns 'irab' (tail long-vowel swap, equal skeleton),
   'madd' (madd letter deleted, rest equal), or ''. */
function phonemeVerdict175(heardWord,expWord,expPh){
 if(!heardWord||!expWord)return '';
 var hToks=g2p175(heardWord);
 var eToks=expPh?String(expPh).split(/\s+/).filter(Boolean)
                :g2p175(expWord);
 if(!hToks.length||!eToks.length)return '';
 var hc=consOf175(hToks).join(' '),
     ec=consOf175(eToks).join(' ');
 if(hc&&hc===ec){
  var ht=tailLongVowel175(hToks),et=tailLongVowel175(eToks);
  if(ht&&et&&ht!==et)return 'irab';
 }
 /* madd deletion on strict letters: قال heard قل */
 if(window.__v174&&window.__v174.letters){
  var hl=window.__v174.letters(heardWord),
      el=window.__v174.letters(expWord);
  if(el.length-hl.length===1){
   for(var i=0;i<el.length;i++){
    /* dagger-alif madd (الرحمن) is spelling, not a
       deleted madd letter - never flag it */
    if('اوي'.indexOf(el[i])>=0&&i>0&&i<el.length-1&&
       !(el[i]==='ا'&&/ٰ/.test(expWord))&&
       el.slice(0,i)+el.slice(i+1)===hl)return 'madd';
   }
  }
 }
 return '';
}
var ORTHO175={'ى':'ي','ي':'ى','ة':'ه','ه':'ة','ؤ':'و','و':'ؤ',
 'ئ':'ي'};
function orthoOnly175(heardForm,expForm){
 if(!heardForm||!expForm||
    heardForm.length!==expForm.length)return false;
 var diff=0;
 for(var i=0;i<expForm.length;i++){
  if(heardForm[i]!==expForm[i]){
   diff++;
   if(ORTHO175[expForm[i]]!==heardForm[i])return false;
  }
 }
 return diff>0;
}
function applyPhoneme175(w,heardWord){
 try{
  if(!w||!w.t||!heardWord||/\s/.test(String(heardWord).trim()))
   return;
  if(w.excluded)return;
  if(!(w.s==='CORRECT'||w.s==='HARAKAT'||w.s==='UNCERTAIN'))
   return;
  var v=phonemeVerdict175(heardWord,w.t,w.ph||'');
  if(v==='irab'){w.s='WRONG';w.reason='wrong_word';
   w._ph175='irab';}
  else if(v==='madd'&&mode175()!=='memorization'&&
          w.s==='CORRECT'){
   w.s='HARAKAT';w.reason='madd';w._ph175='madd';}
 }catch(e){}
}
/* per-word spoken path */
if(typeof window.adjustGoldenWord==='function'){
 var prevAdjust175=window.adjustGoldenWord;
 window.adjustGoldenWord=function(w){
  var r=prevAdjust175(w);
  try{
   if(w&&w.spoken)applyPhoneme175(w,String(w.spoken).trim());
   if(w&&mode175()==='memorization'){
    if(w.s==='HARAKAT')w.s='CORRECT';
    else if(w.s==='WRONG'&&w._heard174&&window.__v174&&
       orthoOnly175(w._heard174,
        window.__v174.letters(w.t||'')))
     w.s='CORRECT';
   }
  }catch(e){}
  return r;
 };
}
/* heard-strip path: after the v174 judge ran inside prev,
   phoneme-check the aligned heard form of judged words.
   Reuses the v169 aligner; gates: judged, fully said
   (next word started or final), alignment quality. The
   neighbour anchor is NOT required here - equal consonant
   skeleton + tail-vowel swap is its own evidence. */
function judge175(data){
 try{
  if(!data||!Array.isArray(data.ayahs))return 0;
  if(!(window.__v169&&window.__v169.align))return 0;
  if(!(window.__v174&&window.__v174.letters))return 0;
  var heardRaw=String(data.heardReadable||'').trim();
  var flat=[],pos=[];
  data.ayahs.forEach(function(ay,xi){
   (ay&&ay.words||[]).forEach(function(w,wi){
    if(w){flat.push(w);pos.push([xi,wi]);}
   });
  });
  if(!flat.length)return 0;
  var JUDGED={CORRECT:1,HARAKAT:1,UNCERTAIN:1};
  var lastJudged=-1;
  flat.forEach(function(w,i){
   if(JUDGED[w.s]||w.s==='WRONG')lastJudged=i;});
  if(lastJudged<0)return 0;
  var upto=Math.min(flat.length,lastJudged+2);
  var spans=[],exp='';
  for(var i=0;i<upto;i++){
   var en=window.__v174.letters(flat[i].t||'');
   spans.push([exp.length,exp.length+en.length,en]);
   exp+=en;
  }
  var heard=window.__v174.letters(heardRaw);
  if(!heard||heard.length<2)return 0;
  var expWin=exp,heardWin=heard,winOff=0;
  if(exp.length>2600){
   winOff=exp.length-2600;
   expWin=exp.slice(winOff);
   heardWin=heard.slice(Math.max(0,heard.length-2700));
  }
  var al=window.__v169.align(expWin,heardWin);
  if(!al||al.quality<0.65)return 0;
  var surah=(window.TS&&TS.s)||data.surah||0;
  var from=(window.TS&&TS.from)||data.from||1;
  var finalish=!!(data.complete||data['final']||data.settled);
  var flipped=0;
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
   if(!fm||!fm.form)continue;
   var nextStarted=wi+1<upto&&forms[wi+1]&&
    forms[wi+1].form.length>0;
   var caughtUp=fm.lastH>=0&&fm.lastH>=al.heard.length-2;
   if(!nextStarted&&!finalish&&!caughtUp)continue;
   if(mode175()==='memorization'&&w.s==='WRONG'&&
      orthoOnly175(fm.form,spans[wi][2])){
    w.s='CORRECT';continue;
   }
   if(!JUDGED[w.s]||w.excluded)continue;
   if(fm.ins)continue;
   if(!w.ph&&surah)
    w.ph=expectedPh175(surah,from+pos[wi][0],pos[wi][1]);
   var before=w.s;
   applyPhoneme175(w,fm.form);
   if(w.s!==before)flipped++;
  }
  if(mode175()==='memorization'){
   flat.forEach(function(w){
    if(w.s==='HARAKAT')w.s='CORRECT';});
  }
  return flipped;
 }catch(e){return 0;}
}
if(typeof window.onGoldenProgress==='function'){
 var prevProgress175=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  var r=prevProgress175.apply(this,arguments);
  judge175(data);
  return r;
 };
}
/* ---------- separate text / tajweed report ---------- */
function report175(){
 var out={textOk:0,textBad:0,tajweed:0,uncert:0,unread:0,
  rules:{ghunna:0,madd:0,qalqala:0,tafkhim:0}};
 try{
  if(!(window.TS&&TS.goldenData))return out;
  TS.goldenData.ayahs.forEach(function(x,xi){
   x.words.forEach(function(w,wi){
    if(typeof goldenHelped==='function'&&
       goldenHelped(TS.from+xi,wi)){out.textBad++;return;}
    if(w.s==='CORRECT')out.textOk++;
    else if(w.s==='WRONG')out.textBad++;
    else if(w.s==='HARAKAT')out.tajweed++;
    else if(w.s==='UNCERTAIN')out.uncert++;
    else out.unread++;
    var ph=w.ph||expectedPh175(TS.s,TS.from+xi,wi);
    if(ph){
     var toks=String(ph).split(/\s+/);
     if(toks.some(function(t){
       return /^(ñ|ŋ|ŋˤ|m̃|j̃|w̃)$/.test(t);}))
      out.rules.ghunna++;
     if(toks.some(function(t){
       return /^(a:|i:|u:|aˤ:)$/.test(t);}))
      out.rules.madd++;
     if(toks.some(function(t){return t==='Q'||t==='QQ';}))
      out.rules.qalqala++;
     if(toks.some(function(t){return /ˤ/.test(t);}))
      out.rules.tafkhim++;
    }
   });
  });
 }catch(e){}
 return out;
}
if(typeof window.goldenResultHTML==='function'){
 var prevResult175=window.goldenResultHTML;
 window.goldenResultHTML=function(){
  var html=prevResult175.apply(this,arguments);
  try{
   if(!html)return html;
   var r=report175();
   var rows='<div class="grow ok track175-mem"><span>🔴 دقة النص والحروف (حفظ)'
    +' — صحيحة '+r.textOk+' • خطأ كلمة '+r.textBad
    +'</span></div>'
    +'<div class="grow un track175-taj"><span>🔵 الحركات والتجويد (أزرق منقط)'
    +' — ملاحظات '+r.tajweed
    +' (وضع '+({memorization:'حفظ',tajweed:'تجويد',
      comprehensive:'شامل'}[mode175()])+')</span></div>'
    +'<p class="grmeta">أحكام في هذا المدى: غنة '
    +r.rules.ghunna+' • مد '+r.rules.madd+' • قلقلة '
    +r.rules.qalqala+' • تفخيم '+r.rules.tafkhim
    +' — ما لا يقيسه المحرك صوتيًا لا يُحسب خطأ.</p>';
   var model=tracks175();
   rows+='<p class="grmeta">مسار الحفظ: صحيحة '
    +model.summary.memorization.correct+' • خطأ '
    +model.summary.memorization.wrong
    +' | مسار التجويد: ملاحظات '
    +model.summary.tajweed.notes+' • متخطاة '
    +model.summary.tajweed.skipped
    +' (كلمة فشلت في الحفظ لا يُحكم على تجويدها)</p>'
    +'<details><summary>نموذج النتيجة JSON</summary>'
    +'<pre style="white-space:pre-wrap;font-size:11px;'
    +'direction:ltr;text-align:left">'
    +esc175(JSON.stringify(model,null,1))+'</pre></details>';
   html=html.replace('<div class="grow ok">',
    rows+'<div class="grow ok">');
  }catch(e){}
  return html;
 };
}

/* ---------- فصل المحاكمات: مساران متوازيان ----------
   Memorization track judges word/order/i'rab. Tajweed
   track judges harakat/madd/ghunna/qalqala/tafkhim/shadda.
   GATE: a word that failed memorization is NOT judged for
   tajweed (status skipped) - its pronunciation cannot be
   assessed against a word that was not said. Rules the
   engine cannot hear are notMeasured, never errors. */
var TAJWEED_REASONS175={madd:1,madd_natural:1,long_vowel:1,
 vowel_length:1,ghunna:1,GHUNNAH:1,qalqalah:1,tafkheem:1,
 shadda:1,missing_shadda:1,vowel:1,VOWEL:1,harakat:1,
 short_vowel:1,MADD:1};
function classify175(w){
 if(!w)return {track:'memorization',errorType:'unread'};
 if(w._ph175==='irab')
  return {track:'memorization',errorType:'irab'};
 if(w._ph175==='madd')
  return {track:'tajweed',errorType:'madd'};
 var r=String(w.reason||'');
 if(w.s==='HARAKAT'||TAJWEED_REASONS175[r])
  return {track:'tajweed',
   errorType:TAJWEED_REASONS175[r]?r.toLowerCase():'harakat'};
 if(w.s==='WRONG'){
  if(r==='omitted_word'||r==='skipped_passage')
   return {track:'memorization',errorType:'omitted'};
  if(r==='added_word')
   return {track:'memorization',errorType:'added'};
  if(r.indexOf('consonant_')===0)
   return {track:'tajweed',errorType:'makharij'};
  return {track:'memorization',errorType:'wrong_word'};
 }
 if(w.s==='UNCERTAIN')
  return {track:'memorization',errorType:'uncertain'};
 if(w.s==='CORRECT')
  return {track:'memorization',errorType:null};
 return {track:'memorization',errorType:'unread'};
}
function rulesOf175(ph){
 var out=[];
 if(!ph)return out;
 var toks=String(ph).split(/\s+/);
 if(toks.some(function(t){return /^(ñ|ŋ|ŋˤ|m̃|j̃|w̃)$/.test(t);}))
  out.push('ghunna');
 if(toks.some(function(t){return /^(a:|i:|u:|aˤ:)$/.test(t);}))
  out.push('madd');
 if(toks.some(function(t){return t==='Q'||t==='QQ';}))
  out.push('qalqala');
 if(toks.some(function(t){return /ˤ/.test(t);}))
  out.push('tafkhim');
 return out;
}
function tracks175(data){
 var gd=data&&data.ayahs?data:(window.TS&&TS.goldenData);
 var model={version:175,mode:mode175(),
  surah:(window.TS&&TS.s)||(data&&data.surah)||null,
  from:(window.TS&&TS.from)||(data&&data.from)||null,
  to:(window.TS&&TS.to)||(data&&data.to)||null,
  summary:{memorization:{correct:0,wrong:0,uncertain:0,unread:0},
   tajweed:{notes:0,skipped:0,clean:0}},
  words:[]};
 if(!gd||!gd.ayahs)return model;
 gd.ayahs.forEach(function(x,xi){
  var ai=(model.from||1)+xi;
  (x.words||[]).forEach(function(w,wi){
   var c=classify175(w);
   var ph=w.ph||expectedPh175(model.surah,ai,wi);
   var mem,taj;
   if(w.s==='CORRECT'){
    mem={status:'correct',errorType:null};
    taj={status:'clean',errorType:null,rules:rulesOf175(ph)};
    model.summary.memorization.correct++;
    model.summary.tajweed.clean++;
   }else if(w.s==='HARAKAT'){
    mem={status:'correct',errorType:null};
    taj={status:'note',errorType:c.errorType,
     rules:rulesOf175(ph)};
    model.summary.memorization.correct++;
    model.summary.tajweed.notes++;
   }else if(w.s==='WRONG'&&c.track==='tajweed'){
    mem={status:'correct',errorType:null};
    taj={status:'note',errorType:c.errorType,
     rules:rulesOf175(ph)};
    model.summary.memorization.correct++;
    model.summary.tajweed.notes++;
   }else if(w.s==='WRONG'){
    mem={status:'wrong',errorType:c.errorType};
    /* gate: failed memorization -> tajweed skipped */
    taj={status:'skipped',errorType:null,
     reason:'memorization_failed',rules:rulesOf175(ph)};
    model.summary.memorization.wrong++;
    model.summary.tajweed.skipped++;
   }else if(w.s==='UNCERTAIN'){
    mem={status:'uncertain',errorType:'uncertain'};
    taj={status:'skipped',errorType:null,
     reason:'memorization_uncertain',rules:rulesOf175(ph)};
    model.summary.memorization.uncertain++;
    model.summary.tajweed.skipped++;
   }else{
    mem={status:'unread',errorType:'unread'};
    taj={status:'skipped',errorType:null,
     reason:'not_read',rules:rulesOf175(ph)};
    model.summary.memorization.unread++;
    model.summary.tajweed.skipped++;
   }
   model.words.push({ayah:ai,index:wi,expected:w.t||'',
    heard:(typeof spokenArabic==='function'
      ?(spokenArabic(w.spoken)||w.spoken||''):(w.spoken||'')),
    memorization:mem,tajweed:taj});
  });
 });
 return model;
}
function esc175(s){return String(s).replace(/&/g,'&amp;')
 .replace(/</g,'&lt;').replace(/>/g,'&gt;');}

window.__v175={version:175,mode:mode175,setMode:setMode175,
 g2p:g2p175,phonemeVerdict:phonemeVerdict175,
 judge:judge175,report:report175,orthoOnly:orthoOnly175,
 tracks:tracks175,classify:classify175};
})();
