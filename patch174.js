/* AlBayan v174 (2026-12-24): back to OUR engine (Golden,
   the v169 frozen build Mohamed told us to return to) with
   Mohamed's preprocessing fix applied on top:
   «ما نشيلش التشكيل ولا نعمل توحيد للحروف قبل المقارنة،
   ونوقف أي Normalization بيحول الياء المقصورة لياء عادية
   أو بيدمج الحركات».

   What was merging distinctions before this patch:
   - normTasmee (index) stripped all tashkeel AND unified
     ى->ي, ة->ه, ؤ->و, ئ->ي, إأآٱ->ا, and deleted ء.
   - tasmeeSkeleton deleted every medial ا/و/ي, so
     المؤمنين/المؤمنون had the SAME skeleton (…م ن) - the
     exact blindness Mohamed kept reporting.
   - norm169 (heard judge) did the same unification and
     deleted every ا.

   v174 stops that in the judging path:
   - normTasmee/tasmeeSkeleton are replaced with strict
     letter forms: ى, ة, ؤ, ئ, ء stay themselves, no
     medial ا/و/ي is ever deleted. The ONLY equivalence
     left is hamza-seat alifs إأآٱ -> ا, because the heard
     strip writes plain ا («امنا» for آمنا); that is
     spelling of the strip, not a sound distinction.
     Dagger alif ٰ becomes ا (it is a pronounced madd).
   - A strict heard judge aligns the verbatim heard text
     against the range on strict letters and flags ANY
     single distinct-letter substitution (ى/ي, ة/ه, ؤ/و,
     ئ/ي, ين/ون, وما/ولا, ص/س, ك/ه...) as WRONG, with the
     same gates as v169 (already judged, fully said,
     alignment quality, neighbour anchor). Deletions and
     insertions (mic garble dropping sounds) never redden.
   - Tashkeel is no longer discarded where the heard side
     carries it: if a heard word carries a vowel mark that
     differs from the mushaf word's vowel on the same
     letter, the word becomes HARAKAT (orange), never
     silently merged into correct. Where the heard strip
     carries no tashkeel at all (its usual form), absence
     is not treated as a harakat error - that would redden
     every correct word, and absence of evidence is not
     evidence of a wrong haraka.
   Nothing else changes: same Golden engine, same v169
   app, no sherpa/Abdou code or model in this build. */
(function(){
'use strict';
window.__bayanVersion=174;
try{APP_VER=174;}catch(e){}
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v174');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels174(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v174')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v174');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels174);
else fixVersionLabels174();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels174,ms)});
['__v169','__v168','__v166','__v164','__v163','__v162','__v161',
 '__v160','__v159','__v158','__v157','__v156','__v155','__v154',
 '__v153','__v152','__v151','__v150','__v149','__v148','__v147',
 '__v146','__v140'].forEach(function(k){
  if(window[k])window[k].version=174;});

/* strict base letters: no ى/ي, ة/ه, ؤ/و, ئ/ي merging, ء
   kept, ا/و/ي never deleted. Hamza-seat alifs -> ا and
   dagger alif -> ا are the only equivalences (see header).
   Tashkeel/annotation marks are not letters; they are
   compared separately in units174, not merged here. */
function letters174(s){
 s=String(s||'');
 if(typeof spokenArabic==='function'){
  var sp=spokenArabic(s);if(sp)s=sp;
 }
 return s.replace(/([ىا])ٰ/g,'$1').replace(/ٰ/g,'ا')
  .replace(/[إأآٱ]/g,'ا')
  .replace(/[ً-ٟۖ-ۭـ]/g,'')
  .replace(/[^ء-ي]/g,'');
}
/* units: base letter + its harakat, kept as written */
function units174(s){
 s=String(s||'');
 if(typeof spokenArabic==='function'){
  var sp=spokenArabic(s);if(sp)s=sp;
 }
 var out=[];
 for(var i=0;i<s.length;i++){
  var c=s[i];
  if(c==='ٰ'){var prev=out[out.length-1];
   if(!prev||(prev.b!=='ى'&&prev.b!=='ا'))out.push({b:'ا',h:''});
   continue;}
  if(/[إأآٱ]/.test(c)){out.push({b:'ا',h:''});continue;}
  if(/[ء-ي]/.test(c)){out.push({b:c,h:''});continue;}
  if(/[ً-ٟ]/.test(c)){
   if(out.length)out[out.length-1].h+=c;
   continue;
  }
  /* waqf/annotation marks, tatweel, spaces, punctuation:
     not letters, not harakat - skipped */
 }
 return out;
}
function vowel174(h){
 var m=String(h||'').match(/[ً-ِ]/);
 return m?m[0]:'';
}
/* harakat conflict: both sides carry a vowel on the same
   letter and they differ. Absence on the heard side is
   not a conflict. */
function harakatConflict174(expUnits,heardUnits){
 if(!expUnits||!heardUnits)return false;
 if(expUnits.length!==heardUnits.length)return false;
 for(var i=0;i<expUnits.length;i++){
  if(expUnits[i].b!==heardUnits[i].b)return false;
  var ve=vowel174(expUnits[i].h),vh=vowel174(heardUnits[i].h);
  if(ve&&vh&&ve!==vh)return true;
 }
 return false;
}
/* stop the old unification in every earlier judging layer */
window.normTasmee=function(w){return letters174(w);};
window.tasmeeSkeleton=function(w){
 return letters174((typeof spokenArabic==='function'
  ?spokenArabic(w):'')||w);
};

var JUDGED174={CORRECT:1,HARAKAT:1,UNCERTAIN:1};
function judge174(data){
 try{
  if(!data||!Array.isArray(data.ayahs))return 0;
  if(!(window.__v169&&window.__v169.align))return 0;
  var heardRaw=String(data.heardReadable||'').trim();
  var flat=[];
  data.ayahs.forEach(function(ay){
   (ay&&ay.words||[]).forEach(function(w){
    if(w)flat.push(w);
   });
  });
  if(!flat.length)return 0;
  var lastJudged=-1;
  flat.forEach(function(w,i){
   if(JUDGED174[w.s]||w.s==='WRONG')lastJudged=i;
  });
  if(lastJudged<0)return 0;
  var upto=Math.min(flat.length,lastJudged+2);
  var spans=[],exp='';
  for(var i=0;i<upto;i++){
   var en=letters174(flat[i].t||'');
   spans.push([exp.length,exp.length+en.length,en]);
   exp+=en;
  }
  var heard=letters174(heardRaw);
  var flipped=0;
  if(!heard||heard.length<2)return flipped;
  var expWin=exp,heardWin=heard,winOff=0;
  if(exp.length>2600){
   winOff=exp.length-2600;
   expWin=exp.slice(winOff);
   heardWin=heard.slice(Math.max(0,heard.length-2700));
  }
  var al=window.__v169.align(expWin,heardWin);
  if(!al||al.quality<0.65)return flipped;
  function wordForm(wi){
   var s=spans[wi][0]-winOff,e=spans[wi][1]-winOff;
   if(s<0||e>expWin.length)return null;
   var out='',del=0,insN=0;
   for(var p=s;p<e;p++){
    var h=al.map[p];
    if(h<0)del++;else out+=al.heard[h];
    if(p>s&&al.ins[p])insN+=al.ins[p];
   }
   var lastH=-1;
   for(var p2=e-1;p2>=s;p2--)if(al.map[p2]>=0){lastH=al.map[p2];break;}
   return {form:out,del:del,ins:insN,lastH:lastH,
    exact:del===0&&insN===0&&out===spans[wi][2]};
  }
  var forms=[];
  for(var f=0;f<upto;f++)forms.push(wordForm(f));
  var finalish=!!(data.complete||data['final']||data.settled);
  for(var wi=0;wi<=lastJudged;wi++){
   var w=flat[wi];
   if(!JUDGED174[w.s]||w.excluded)continue;
   var fm=forms[wi];
   if(!fm||fm.del||fm.ins)continue;
   var expL=spans[wi][2];
   if(fm.form===expL||fm.form.length!==expL.length)continue;
   var subs=0,hamzaOnly=true;
   for(var q=0;q<expL.length;q++){
    if(fm.form[q]!==expL[q]){
     subs++;
     /* ء dropped/seated differently in the strip is
        orthography, not a different word */
     if(fm.form[q]!=='ء'&&expL[q]!=='ء')hamzaOnly=false;
    }
   }
   if(!subs||hamzaOnly)continue;
   var nextStarted=wi+1<upto&&forms[wi+1]&&
    forms[wi+1].form.length>0;
   var caughtUp=fm.lastH>=0&&fm.lastH>=al.heard.length-2;
   if(!nextStarted&&!finalish&&!caughtUp)continue;
   var anchored=subs===1&&expL.length<=3||
    (wi>0&&forms[wi-1]&&forms[wi-1].exact)||
    (wi+1<upto&&forms[wi+1]&&forms[wi+1].exact);
   if(!anchored)continue;
   w.s='WRONG';w.reason='wrong_word';
   w._heard174=fm.form;flipped++;
  }
  return flipped;
 }catch(e){return 0;}
}
/* per-word spoken path: strict letters + harakat.
   - strict-equal spoken must never be reddened by an
     orthographic layer underneath;
   - a distinct-letter substitution in the engine's own
     spoken text is WRONG (ى/ي included, no merging);
   - same letters, different carried vowel -> HARAKAT. */
if(typeof window.adjustGoldenWord==='function'){
 var prevAdjust174=window.adjustGoldenWord;
 window.adjustGoldenWord=function(w){
  var before=w?w.s:'';
  var r=prevAdjust174(w);
  try{
   if(w&&w.t&&w.spoken&&
      !/\s/.test(String(w.spoken).trim())){
    var spL=letters174(w.spoken),exL=letters174(w.t);
    if(spL&&exL&&spL===exL){
     if(harakatConflict174(units174(w.t),units174(w.spoken))){
      if(w.s==='CORRECT')w.s='HARAKAT';
     }else if((before==='CORRECT'||before==='HARAKAT')&&
              w.s==='WRONG')
      w.s=before;
    }else if(spL&&exL&&spL.length===exL.length&&
             (w.s==='CORRECT'||w.s==='HARAKAT'||w.s==='UNCERTAIN')){
     var subs=0,hamzaOnly=true;
     for(var q=0;q<exL.length;q++){
      if(spL[q]!==exL[q]){
       subs++;
       if(spL[q]!=='ء'&&exL[q]!=='ء')hamzaOnly=false;
      }
     }
     if(subs&&!hamzaOnly)w.s='WRONG';
    }
   }
  }catch(e){}
  return r;
 };
}
if(typeof window.onGoldenProgress==='function'){
 var prevProgress174=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  judge174(data);
  return prevProgress174.apply(this,arguments);
 };
}
window.__v174={version:174,judge:judge174,letters:letters174,
 norm:letters174,
 units:units174,harakatConflict:harakatConflict174};
})();
