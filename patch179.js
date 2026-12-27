/* AlBayan v179 (2026-12-24): Mohamed tested v178 on
   Baqara 7-12 - "لسه برضو". Screenshot: وَمِن / هُمْ /
   يَشْعُرُونَ red, وَبِالْيَوْمِ / وَالَّذِينَ blue, 24
   correct / 2 harakat / 7 error, heard strip glued into
   long tokens, and no phoneme diagnostic line visible.

   Causes found in our own chain, not the engine:
   1. Every judge layer only ADDS red. The readable-text
      judges (169/174) run AFTER the raw-phoneme layers
      (175-177 pre-judge in v178) and can false-red a word
      the raw stream proves exact; an engine WRONG is
      never cleared by exact raw phonemes either. So false
      reds accumulate and a deliberate error can land on
      the neighbouring word (يشعرون red, وما green).
      Fix: one final reconciliation AFTER the whole chain
      has drawn, then sync TS.verdicts and redraw, so the
      UI itself - words, counters, strip, report - shows
      the reconciled verdicts. Raw exact (consonants +
      every vowel) clears WRONG/HARAKAT/UNCERTAIN to
      CORRECT; a tail-vowel swap (ين/ون) or one anchored
      consonant swap (وما/ولا) is WRONG; a harakat/madd
      -only difference is a blue note and never cancels
      or creates a memorization WRONG (skip gate: a word
      that failed memorization gets no tajweed note on
      top, and a tajweed note never erases WRONG).
      Deletions/insertions/garble judge nothing. The tail
      word is only reconciled once fully said (next word
      started, settled/final, or stream caught up), so a
      VAD pause alone never reddens it - VAD is decoupled
      from the verdict timer here.
   2. Heard strip glued: readable() arrives without word
      spaces on device, so whitespace tokens are long
      glued chunks and colouring token i by verdict i
      shifts every colour. Fix: strip tokens are built
      per judged word from its own spoken fragment, each
      span dir=rtl + unicode-bidi:isolate + data-idx, so
      RTL order and colours cannot bleed between words.
      If spoken fragments are mostly absent, readable
      tokens are shown isolated and UNcoloured (held)
      rather than coloured by a shifted index. Ayah label
      in the fallback is the ayah that just ended.
   3. Phoneme diagnostic never visible: onAudioLevel
      rewrites #gDiag every 400 ms and onAsrDiag
      overwrites it too, erasing the v178 line. Fix: the
      phoneme line is re-appended after both, on every
      progress event (not only settled), and the level
      label no longer says "لا كلام بعد" when audio has
      already arrived (it was a between-words pause).
   Report shape untouched, nothing new added to it. */
(function(){
'use strict';
window.__bayanVersion=179;
try{APP_VER=179;}catch(e){}
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v179');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels179(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v179')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v179');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels179);
else fixVersionLabels179();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels179,ms)});
['__v178','__v177','__v176','__v175','__v174','__v169','__v168',
 '__v166','__v164','__v163','__v162','__v161','__v160','__v159',
 '__v158','__v157','__v156','__v155','__v154','__v153','__v152',
 '__v151','__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){
  if(window[k])window[k].version=179;});

try{
 var st179=document.createElement('style');
 st179.textContent=
  '.gheard .hw{display:inline-block;unicode-bidi:isolate;'+
  'margin:0 2px}'+
  '.gheard{direction:rtl;text-align:right}'+'.gheard .hw.harakat,.gword.harakat{color:#2563eb!important;'+'text-decoration:underline dotted #2563eb 2px!important;'+'text-underline-offset:5px}';
 document.head.appendChild(st179);
}catch(e){}

var diag179={rawTail:'',vowelMarkers:false,cleared:0,caught:0,
 noted:0,events:0};
function diagLine179(){
 return 'تشخيص فونيمات: خام «'+(diag179.rawTail||'فارغ')+
  '» • علامات حركات '+(diag179.vowelMarkers?'موجودة':'غير موجودة')+
  ' • مصالحة: مسح '+diag179.cleared+' حمرا كاذبة • مسك '+
  diag179.caught+' • ملاحظات '+diag179.noted;
}
function showDiag179(){
 try{
  var dg=document.getElementById('gDiag');
  if(!dg)return;
  var base=dg.innerHTML.replace(
   /<br>تشخيص فونيمات:[\s\S]*$/,'')
   .replace(/^تشخيص فونيمات:[\s\S]*$/,'');
  dg.innerHTML=(base?base+'<br>':'')+
   diagLine179().replace(/</g,'&lt;');
 }catch(e){}
}

/* ---------- final raw-phoneme reconciliation ---------- */
var VOW179={'a':1,'i':1,'u':1,'A':1,'I':1,'U':1};
function consSwap179(heard,exp){
 if(!heard||!exp||heard.length!==exp.length||heard===exp)
  return false;
 var subs=[];
 for(var i=0;i<exp.length;i++)
  if(heard[i]!==exp[i])subs.push(i);
 if(subs.length!==1)return false;
 var p=subs[0];
 return !VOW179[exp[p]]&&!VOW179[heard[p]];
}
/* v185: CATCH ON. Alignment on Mohamed's own device raw
   (Baqara 7-10) reached quality 1.0, 45/45 words exact,
   so the final reconciliation now also CATCHES deliberate
   errors: tail-vowel swap (ين/ون) and one anchored
   consonant swap (وما/ولا) become WRONG on that word.
   Gates against false reds: stream path only (per-word
   fragments only clear), alignment quality >=0.7, no
   deletion/insertion in the word, word fully said,
   consonant swap needs an exact neighbour, and a short
   final vowel at ayah end (waqf) is a haraka note, never
   red. Exact raw still clears false reds first. */
var CATCH179=true;
function reconcile179(data){
 var out={cleared:0,caught:0,noted:0};
 try{
  if(!data||!Array.isArray(data.ayahs))return out;
  if(!(window.__v176&&window.__v176.expRaw&&
       window.__v176.heardRaw&&window.__v176.rawVerdict))
   return out;
  var flat=[],pos=[];
  data.ayahs.forEach(function(ay,xi){
   (ay&&ay.words||[]).forEach(function(w,wi){
    if(w){flat.push(w);pos.push([xi,wi]);}
   });
  });
  if(!flat.length)return out;
  var surah=((typeof TS!=='undefined'?TS:null)&&TS.s)||data.surah||0;
  var from=((typeof TS!=='undefined'?TS:null)&&TS.from)||data.from||1;
  var JUDGED={CORRECT:1,HARAKAT:1,UNCERTAIN:1,WRONG:1};
  var lastJudged=-1;
  flat.forEach(function(w,i){
   if(JUDGED[w.s])lastJudged=i;});
  if(lastJudged<0)return out;
  var expForms=flat.map(function(w,i){
   var ph=w.ph;
   if(!ph&&window.PHONEMES&&window.PHONEMES.v){
    var arr=window.PHONEMES.v[surah+':'+(from+pos[i][0])];
    ph=arr&&arr[pos[i][1]];
   }
   return window.__v176.expRaw(ph||'');
  });
  var mode=(window.__v175&&window.__v175.mode&&
   window.__v175.mode())||'comprehensive';
  function apply179(w,form,exp,anchored,opts){
   if(!w||w.excluded||!form||!exp)return;
   if(form===exp){
    /* raw stream proves the word exact, vowels included:
       a false red/blue from readable garble or the engine
       is cleared - this is the وَمِن/هُمْ/يَشْعُرُونَ case */
    var tajNote={ghunnah:1,madd:1,qalqalah:1,tafkhim:1,
     shadda:1};
    if(w.s==='WRONG'||w.s==='UNCERTAIN'||
       (w.s==='HARAKAT'&&!tajNote[w.reason])){
     w.s='CORRECT';w.reason='NONE';w._raw179='exact';
     out.cleared++;
    }
    return;
   }
   if(!CATCH179||(opts&&opts.noCatch))return;
   var v=window.__v176.rawVerdict(form,exp);
   if(v==='irab'&&form.length===exp.length){
    for(var q=0;q<exp.length;q++){
     if(form[q]!==exp[q]&&
        form[q].toLowerCase()===exp[q].toLowerCase()&&
        VOW179[exp[q]]&&VOW179[form[q]])
      v='haraka'; /* I->i madd shortened, same quality */
    }
   }
   if(v==='irab'&&opts&&opts.ayahEnd&&form.length===exp.length){
    for(var q2=0;q2<exp.length;q2++){
     if(form[q2]!==exp[q2]&&
        'aiu'.indexOf(exp[q2])>=0&&'aiu'.indexOf(form[q2])>=0)
      v='haraka'; /* waqf ending: note, never red */
    }
   }
   if(v==='irab'||(anchored&&consSwap179(form,exp))){
    if(w.s!=='WRONG'){
     w.s='WRONG';w.reason='wrong_word';w._raw179='irab';
     out.caught++;
    }
    return;
   }
   if(v==='haraka'){
    /* harakat layer is separate: it downgrades a red
       that was only a vowel difference to a blue note,
       and notes a correct word - it never creates WRONG
       and never erases a memorization WRONG (that case
       is handled above, form!==exp with cons/irab) */
    if(w.s==='WRONG'||w.s==='UNCERTAIN'){
     w.s='HARAKAT';w.reason='harakat';w._raw179='haraka';
     out.noted++;
    }else if(w.s==='CORRECT'&&mode!=='memorization'){
     w.s='HARAKAT';w.reason='harakat';w._raw179='haraka';
     out.noted++;
    }
   }
  }
  /* per-word spoken fragment (engine detail) */
  for(var a=0;a<=lastJudged;a++){
   var sp=String(flat[a].spoken||'').trim();
   var cv=sp&&!/\s/.test(sp)?window.__v176.heardRaw(sp):'';
   if(cv&&/[aiuAIU]/.test(cv)&&expForms[a])
    apply179(flat[a],cv,expForms[a],true,{noCatch:true});
  }
  /* full raw stream, aligned */
  var heard=window.__v176.heardRaw(data.heardRaw||'');
  if(!heard||heard.length<2||!/[aiuAIU]/.test(heard))return out;
  if(!(window.__v169&&window.__v169.align))return out;
  var upto=Math.min(flat.length,lastJudged+2);
  var spans=[],exp='';
  for(var i=0;i<upto;i++){
   spans.push([exp.length,exp.length+expForms[i].length]);
   exp+=expForms[i];
  }
  if(!exp)return out;
  var expWin=exp,heardWin=heard,winOff=0;
  if(exp.length>2600){
   winOff=exp.length-2600;
   expWin=exp.slice(winOff);
   heardWin=heard.slice(Math.max(0,heard.length-2700));
  }
  var al=window.__v169.align(expWin,heardWin);
  if(!al||al.quality<0.7)return out;
  var finalish=!!(data.complete||data['final']||data.settled);
  function formOf(wi){
   var s=spans[wi][0]-winOff,e=spans[wi][1]-winOff;
   if(s<0||e>expWin.length)return null;
   var o='',del=0,ins=0,lastH=-1;
   for(var p=s;p<e;p++){
    var h=al.map[p];
    if(h<0)del++;else{o+=al.heard[h];lastH=h;}
    if(p>s&&al.ins[p])ins+=al.ins[p];
   }
   return {form:o,del:del,ins:ins,lastH:lastH,
    exact:del===0&&ins===0&&o===expForms[wi]};
  }
  var forms=[];
  for(var f=0;f<upto;f++)forms.push(formOf(f));
  for(var wi=0;wi<=lastJudged;wi++){
   var fm=forms[wi];
   if(!fm||!fm.form||!expForms[wi])continue;
   if(fm.del||fm.ins)continue; /* garble judges nothing */
   var nextStarted=wi+1<upto&&forms[wi+1]&&
    forms[wi+1].form.length>0;
   var caughtUp=fm.lastH>=0&&fm.lastH>=al.heard.length-2;
   if(!nextStarted&&!finalish&&!caughtUp)continue;
   var anchored=(wi>0&&forms[wi-1]&&forms[wi-1].exact)||
    (wi+1<upto&&forms[wi+1]&&forms[wi+1].exact);
   var ayahEnd=pos[wi][1]===
    ((data.ayahs[pos[wi][0]].words||[]).length-1);
   apply179(flat[wi],fm.form,expForms[wi],anchored,
    {ayahEnd:ayahEnd});
  }
  return out;
 }catch(e){return out;}
}
function syncVerdicts179(data){
 try{
  if(!(typeof TS!=='undefined'?TS:null)||TS.goldenData!==data)return;
  TS.verdicts={};var i=0;
  data.ayahs.forEach(function(x){
   x.words.forEach(function(w){
    var idx=i++;
    if(w.s!=='PENDING'&&w.s!=='CURRENT')
     TS.verdicts[idx]={s:w.s,spoken:w.spoken||'',
      reason:w.reason||'NONE',
      expectedText:w.expectedText||'',
      tentative:!!w.tentative,excluded:!!w.excluded};
   });
  });
  var judged=Object.keys(TS.verdicts).map(Number);
  TS.lastJudged=judged.length?Math.max.apply(null,judged):-1;
  TS.frontier=TS.lastJudged;
 }catch(e){}
}
if(typeof window.onGoldenProgress==='function'){
 var prevProgress179=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  var r=prevProgress179.apply(this,arguments);
  try{
   if(data&&Array.isArray(data.ayahs)){
    var raw=String(data.heardRaw||'');
    diag179.rawTail=raw.slice(-90);
    diag179.vowelMarkers=!!(window.__v176&&window.__v176.heardRaw&&
     /[aiuAIU]/.test(window.__v176.heardRaw(raw)||''));
    diag179.events++;
    if(!data.heardOnly){
     var res=reconcile179(data);
     diag179.cleared=res.cleared;
     diag179.caught=res.caught;
     diag179.noted=res.noted;
     if(res.cleared||res.caught||res.noted){
      syncVerdicts179(data);
      if(typeof drawGolden==='function'&&(typeof TS!=='undefined'?TS:null)&&
         TS.goldenData===data)
       drawGolden();
     }
    }
    showDiag179();
   }
  }catch(e){}
  return r;
 };
}

/* ---------- heard strip: isolated per-word tokens ---- */
if(typeof window.heardWordsHTML==='function'){
 var prevHeard179=window.heardWordsHTML;
 window.heardWordsHTML=function(final){
  try{
   if(!(typeof TS!=='undefined'?TS:null)||!TS.goldenData)
    return prevHeard179.apply(this,arguments);
   var judgedCls=function(idx,v){
    var judged=final||TS.done||
     idx<=(TS.frontier===undefined?-1:TS.frontier);
    if(!v||!judged)return 'held';
    return v.s==='WRONG'?'wrong':
     v.s==='HARAKAT'?'harakat':
     v.s==='UNCERTAIN'?'uncertain':'correct';
   };
   var esc=(typeof escHtml==='function')?escHtml:
    function(s){return String(s).replace(/</g,'&lt;')};
   var wrap=(typeof wrapMeem109==='function')?wrapMeem109:
    function(s){return s};
   var toAr=(typeof spokenArabic==='function')?spokenArabic:
    function(s){return s};
   /* per-word spoken fragments, in word order */
   var toks=[],i=0,judgedN=0,spokenN=0;
   TS.goldenData.ayahs.forEach(function(x,xi){
    var ai=TS.from+xi;
    x.words.forEach(function(w){
     var idx=i++;
     if(w.s==='PENDING'||w.s==='CURRENT')return;
     judgedN++;
     var sp=toAr(w.spoken)||'';
     if(sp){spokenN++;toks.push({idx:idx,ai:ai,
      text:sp,cls:judgedCls(idx,TS.verdicts&&
       TS.verdicts[idx])});}
    });
   });
   var h='',lastAyah=-1;
   if(judgedN&&spokenN>=Math.ceil(judgedN/2)){
    toks.forEach(function(tk){
     if(lastAyah!==-1&&tk.ai!==lastAyah)
      h+='<span class="ghlabel" dir="rtl">۝'+
       String(lastAyah).replace(/\d/g,function(d){
        return '٠١٢٣٤٥٦٧٨٩'[d]})+'</span> ';
     lastAyah=tk.ai;
     h+='<span class="hw '+tk.cls+'" dir="rtl" '+
      'data-idx="'+tk.idx+'">'+wrap(esc(tk.text))+
      '</span> ';
    });
    /* unjudged live tail: split readable tokens beyond
       the judged count, shown uncoloured (held) - never
       coloured by a shifted verdict index */
    var gh2=TS.goldenHeard||{};
    var rd2=((gh2.finals||'')+' '+(gh2.live||'')).trim();
    if(rd2){
     var rt=rd2.split(/\s+/);
     if(rt.length>judgedN)
      rt.slice(judgedN).forEach(function(w){
       h+='<span class="hw held" dir="rtl">'+
        wrap(esc(w))+'</span> ';
      });
    }
    return h;
   }
   /* spoken fragments mostly absent: readable tokens
      isolated, never coloured by a shifted index */
   var gh=TS.goldenHeard||{};
   var readable=((gh.finals||'')+' '+(gh.live||'')).trim();
   if(readable){
    readable.split(/\s+/).forEach(function(w,wi2){
     h+='<span class="hw held" dir="rtl" data-idx="'+
      wi2+'">'+wrap(esc(w))+'</span> ';
    });
    return h;
   }
   return prevHeard179.apply(this,arguments);
  }catch(e){
   return prevHeard179.apply(this,arguments);
  }
 };
}

/* ---------- diagnostic line survives level/diag writes - */
if(typeof window.onAudioLevel==='function'){
 var prevLevel179=window.onAudioLevel;
 window.onAudioLevel=function(rms,inSpeech){
  var r=prevLevel179.apply(this,arguments);
  try{
   var dg=document.getElementById('gDiag');
   if(dg&&(typeof TS!=='undefined'?TS:null)&&(TS._levelEvents||0)>0&&
      (TS._levelMax||0)>0.02&&!inSpeech)
    dg.innerHTML=dg.innerHTML.replace('لا كلام بعد',
     'بين الكلمات');
   if(diag179.events)showDiag179();
  }catch(e){}
  return r;
 };
}
if(typeof window.onAsrDiag==='function'){
 var prevDiag179=window.onAsrDiag;
 window.onAsrDiag=function(t){
  var r=prevDiag179.apply(this,arguments);
  try{if(diag179.events)showDiag179();}catch(e){}
  return r;
 };
}
window.__v179={version:179,reconcile:reconcile179,
 diag:diag179,diagLine:diagLine179};
})();
