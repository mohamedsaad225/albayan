/* AlBayan v189: report cards showed empty dashes in
   «ما سمعناه منك» over وَبِالْيَوْمِ / وَالَّذِينَ although the
   diagnostic log held STICKY186 catches (ayah 8 and 12),
   a card titled «خطأ في المد» over a memorization WRONG,
   and a card ayah number disagreeing with the STICKY log.
   Causes: sticky/reconcile layers set s/reason but never
   w.spoken, so the card builder (spokenArabic(w.spoken)
   or '—') had nothing to show; reason was left as the
   engine's tajweed reason when a later layer flipped the
   word to WRONG; card ayah = TS.from+i while the engine
   data carries its own data.from.
   Fix, report shape untouched:
   1. Before goldenResultHTML builds cards, fill missing
      spoken from (a) sticky186/189 catch heard form,
      (b) raw-stream alignment slice for that word,
      converted IPA -> Arabic script for display.
   2. Title follows verdict class: WRONG never carries a
      tajweed reason, HARAKAT never carries wrong_word.
   3. Cards are built with TS.from temporarily set to
      data.from (engine truth) so ayah numbers match the
      STICKY log.
   Plus Mohamed's short-particle analysis: لا/ما/ولا/وما
   are short tools where boundary merging / context bias /
   verdict dropping hides the first-consonant swap.
   Dedicated pre-alignment check: for an expected short
   particle, search the heard IPA stream for the anchored
   sequence prev-suffix + l<->m variant + next-prefix.
   A variant found between exact neighbours is a sticky
   WRONG on that word, even if alignment later merges
   the boundary or the final raw is revised exact. */
(function(){
'use strict';
window.__bayanVersion=189;
try{APP_VER=189;}catch(e){}
function fix189(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v189')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v189');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix189);
else fix189();
[400,1200,2600].forEach(function(ms){setTimeout(fix189,ms)});
['__v188','__v187','__v186','__v185','__v184','__v183','__v182',
 '__v181','__v180','__v179','__v178','__v177','__v176','__v175',
 '__v174','__v169'].forEach(function(k){
  if(window[k])window[k].version=189;});

/* IPA (canonical v188) -> Arabic script, display only */
var IPA2AR189={'b':'ب','t':'ت','θ':'ث','ʒ':'ج','ħ':'ح','x':'خ',
 'd':'د','ð':'ذ','r':'ر','z':'ز','s':'س','ʃ':'ش','q':'ق','k':'ك',
 'l':'ل','m':'م','n':'ن','h':'ه','w':'و','j':'ي','ʔ':'ء','f':'ف',
 'ɣ':'غ','ʕ':'ع'};
function ipaToArabic189(s){
 s=String(s||'').trim();
 if(!s)return '';
 if(/[\u0621-\u064a]/.test(s)&&!/[aiu:]/.test(s))return s;
 /* old alphabet: Arabic consonants + aiuAIU vowels */
 if(/[\u0621-\u064a]/.test(s))
  return s.replace(/A/g,'ا').replace(/I/g,'ي').replace(/U/g,'و')
    .replace(/a/g,'َ').replace(/i/g,'ِ').replace(/u/g,'ُ');
 var out='';
 for(var i=0;i<s.length;i++){
  var ch=s[i];
  if(ch==='s'&&s[i+1]==='ˤ'){out+='ص';i++;continue;}
  if(ch==='d'&&s[i+1]==='ˤ'){out+='ض';i++;continue;}
  if(ch==='t'&&s[i+1]==='ˤ'){out+='ط';i++;continue;}
  if(ch==='ð'&&s[i+1]==='ˤ'){out+='ظ';i++;continue;}
  if(ch==='ˤ')continue;
  if(ch==='a'&&s[i+1]===':'){out+='ا';i++;continue;}
  if(ch==='i'&&s[i+1]===':'){out+='ي';i++;continue;}
  if(ch==='u'&&s[i+1]===':'){out+='و';i++;continue;}
  if(ch==='a'){out+='َ';continue;}
  if(ch==='i'){out+='ِ';continue;}
  if(ch==='u'){out+='ُ';continue;}
  if(ch===':')continue;
  out+=IPA2AR189[ch]||'';
 }
 return out;
}

function flat189(data){
 var flat=[],pos=[];
 (data&&data.ayahs||[]).forEach(function(ay,xi){
  (ay&&ay.words||[]).forEach(function(w,wi){
   if(w){flat.push(w);pos.push([xi,wi]);}});
 });
 return {flat:flat,pos:pos};
}
function expForms189(data,flat,pos){
 var surah=((typeof TS!=='undefined'?TS:null)&&TS.s)||data.surah||0;
 var from=(data.from!=null?+data.from:
  ((typeof TS!=='undefined'?TS:null)&&TS.from)||1);
 return flat.map(function(w,i){
  var ph=w.ph;
  if(!ph&&window.PHONEMES&&window.PHONEMES.v){
   var arr=window.PHONEMES.v[surah+':'+(from+pos[i][0])];
   ph=arr&&arr[pos[i][1]];
  }
  return (window.__v176&&window.__v176.expRaw)?
   window.__v176.expRaw(ph||''):'';
 });
}

/* ---- short-particle pre-alignment check ---- */
var PARTICLE189={'la:':'ma:','ma:':'la:','wala:':'wama:',
 'wama:':'wala:','lam':'nam','lan':'man'};
var sticky189={},stickyLog189=[],sess189=null;
function scanParticles189(data){
 try{
  if(!data||!Array.isArray(data.ayahs))return;
  if(!(window.__v176&&window.__v176.expRaw&&window.__v176.heardRaw))
   return;
  if(data.session!==undefined&&data.session!==sess189){
   sess189=data.session;sticky189={};stickyLog189=[];
  }
  var heard=window.__v176.heardRaw(data.heardRaw||'');
  if(!heard||heard.length<4)return;
  var f=flat189(data),flat=f.flat,pos=f.pos;
  var exp=expForms189(data,flat,pos);
  var from=(data.from!=null?+data.from:
   ((typeof TS!=='undefined'?TS:null)&&TS.from)||1);
  for(var wi=0;wi<flat.length;wi++){
   var variant=PARTICLE189[exp[wi]];
   if(!variant||sticky189[wi])continue;
   /* first consonant is the whole point: l vs m */
   var prev=wi>0?exp[wi-1].slice(-4):'';
   var next=wi+1<flat.length?exp[wi+1].slice(0,4):'';
   if(!prev&&!next)continue;
   var good=prev+exp[wi]+next, bad=prev+variant+next;
   /* anchored variant present, anchored correct absent
      at that same anchor: boundary merging in alignment
      cannot hide it, and a revised final cannot unsee it */
   if(heard.indexOf(bad)>=0&&heard.indexOf(good)<0){
    sticky189[wi]={heard:variant,expected:exp[wi],
     ayah:from+pos[wi][0],word:pos[wi][1]+1};
    stickyLog189.push('PARTICLE189 ayah '+(from+pos[wi][0])+
     ' word '+(pos[wi][1]+1)+' heard '+variant+
     ' expected '+exp[wi]);
   }
  }
 }catch(e){}
}
function applyParticles189(data){
 try{
  var keys=Object.keys(sticky189);
  if(!keys.length||!data||!Array.isArray(data.ayahs))return;
  var flat=flat189(data).flat,changed=false;
  keys.forEach(function(k){
   var w=flat[Number(k)],st=sticky189[k];
   if(w&&!w.excluded){
    if(w.s!=='WRONG'){w.s='WRONG';changed=true;}
    w.reason='wrong_word';
    if(!w.spoken)w.spoken=ipaToArabic189(st.heard);
    w._particle189=st.heard+'≠'+st.expected;
   }
  });
  if(changed&&typeof TS!=='undefined'&&TS&&TS.goldenData===data){
   TS.verdicts={};var i=0;
   data.ayahs.forEach(function(x){
    x.words.forEach(function(w){
     var idx=i++;
     if(w.s!=='PENDING'&&w.s!=='CURRENT')
      TS.verdicts[idx]={s:w.s,spoken:w.spoken||'',
       reason:w.reason||'NONE',expectedText:w.expectedText||'',
       tentative:!!w.tentative,excluded:!!w.excluded};
    });
   });
   if(typeof drawGolden==='function')drawGolden();
  }
 }catch(e){}
}
if(typeof window.onGoldenProgress==='function'){
 var prevProgress189=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  scanParticles189(data);
  var r=prevProgress189.apply(this,arguments);
  applyParticles189(data);
  return r;
 };
}

/* ---- report card repair ---- */
var TAJREASON189={MADD:1,GHUNNAH:1,VOWEL:1,madd:1,madd_natural:1,
 ghunna:1,qalqalah:1,tafkheem:1,makharij:1,harakat:1,vowel:1,
 shadda:1,missing_shadda:1,short_vowel:1,long_vowel:1,
 vowel_length:1};
function enrichReport189(){
 try{
  if(typeof TS==='undefined'||!TS||!TS.goldenData||
     !Array.isArray(TS.goldenData.ayahs))return;
  var data=TS.goldenData,f=flat189(data),flat=f.flat,pos=f.pos;
  var sticky186=(window.__v186&&window.__v186.sticky)?
   window.__v186.sticky():{};
  /* raw alignment slice per word, as spoken fallback */
  var slices={};
  try{
   if(window.__v176&&window.__v176.heardRaw&&
      window.__v169&&window.__v169.align&&data.heardRaw){
    var exp=expForms189(data,flat,pos),spans=[],expAll='';
    exp.forEach(function(e){
     spans.push([expAll.length,expAll.length+e.length]);
     expAll+=e;});
    var heard=window.__v176.heardRaw(data.heardRaw||'');
    var al=expAll&&heard?window.__v169.align(expAll,heard):null;
    if(al&&al.quality>=0.5){
     flat.forEach(function(w,wi){
      var o='',del=0;
      for(var p=spans[wi][0];p<spans[wi][1];p++){
       var h=al.map[p];
       if(h<0)del++;else o+=al.heard[h];
      }
      if(o&&!del)slices[wi]=o;
     });
    }
   }
  }catch(e){}
  flat.forEach(function(w,wi){
   /* title follows verdict class */
   if(w.s==='WRONG'&&TAJREASON189[w.reason])
    w.reason='wrong_word';
   if(w.s==='HARAKAT'&&w.reason==='wrong_word')
    w.reason='harakat';
   /* spoken fallback: sticky catch first, then raw slice */
   var has=(typeof spokenArabic==='function')?
    spokenArabic(w.spoken):(w.spoken||'');
   if(!has&&(w.s==='WRONG'||w.s==='HARAKAT')){
    var heardForm='';
    if(sticky189[wi])heardForm=sticky189[wi].heard;
    else if(sticky186[wi])
     heardForm=String(sticky186[wi]).split('≠')[0];
    else if(slices[wi])heardForm=slices[wi];
    var ar=ipaToArabic189(heardForm);
    if(ar)w.spoken=ar;
   }
  });
 }catch(e){}
}
if(typeof window.goldenResultHTML==='function'){
 var prevResult189=window.goldenResultHTML;
 window.goldenResultHTML=function(){
  enrichReport189();
  /* card ayah numbers from engine data.from, matching
     the STICKY log, not a possibly shifted TS.from */
  var restore=null;
  try{
   if(typeof TS!=='undefined'&&TS&&TS.goldenData&&
      TS.goldenData.from!=null&&+TS.goldenData.from!==+TS.from){
    restore=TS.from;TS.from=+TS.goldenData.from;
   }
  }catch(e){}
  var r=prevResult189.apply(this,arguments);
  if(restore!==null){try{TS.from=restore;}catch(e2){}}
  return r;
 };
}
window.__v189={version:189,sticky:function(){return sticky189;},
 log:function(){return stickyLog189;},
 ipaToArabic:ipaToArabic189,enrich:enrichReport189};
})();
