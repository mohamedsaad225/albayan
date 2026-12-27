/* AlBayan v188: Mohamed asked why CONVERTED mixes Arabic
   consonants with Latin vowels - unify the alphabet. And
   Gemini's point: a deeper engine layer may correct the
   error before output, so log raw_first_pass vs raw_final.
   Fix: ONE alphabet everywhere - IPA, same as PH.
   Expected (PHONEMES IPA) and heard (Arabic-script stream)
   both convert to canonical IPA: vowels a i u, long a: i: u:,
   emphatics sˤ dˤ tˤ ðˤ kept distinct, Allah lˤ -> l and
   aˤ -> a (emphasis is the tajweed layer, not memorization),
   ghunna ñ/m̃/j̃/w̃ -> doubled n/m/j/w, iqlab ŋ and small
   meem -> n, Q dropped. CONVERTED in the box now reads in
   the same IPA as PH, directly comparable letter by letter.
   Box also gains FIRST188 (first raw snapshot JS received)
   and FINAL188 (latest), beside EVENTS187 full log. */
(function(){
'use strict';
window.__bayanVersion=188;
try{APP_VER=188;}catch(e){}
function fix188(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v188')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v188');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix188);
else fix188();
[400,1200,2600].forEach(function(ms){setTimeout(fix188,ms)});
['__v187','__v186','__v185','__v184','__v183','__v182','__v181',
 '__v180','__v179','__v178','__v177','__v176','__v175','__v174',
 '__v169'].forEach(function(k){if(window[k])window[k].version=188;});

function canon188(s){
 s=String(s||'');
 var prev;
 do{prev=s;
  s=s.replace(/([aiu]):\1:/g,'$1:')
     .replace(/([aiu])\1:/g,'$1:')
     .replace(/([aiu]):\1(?![aiu:])/g,'$1:');
 }while(s!==prev);
 return s.replace(/([^aiu:ˤ])\1{2,}/g,'$1$1');
}
var AR2IPA188={'ب':'b','ت':'t','ث':'θ','ج':'ʒ','ح':'ħ','خ':'x',
 'د':'d','ذ':'ð','ر':'r','ز':'z','س':'s','ش':'ʃ','ص':'sˤ',
 'ض':'dˤ','ط':'tˤ','ظ':'ðˤ','ع':'ʕ','غ':'ɣ','ف':'f','ق':'q',
 'ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'w','ي':'j','ء':'ʔ','ة':'t'};
function heardIPA188(s){
 s=String(s||'').trim();
 for(var k=s.indexOf(' ');k>=0;k=s.indexOf(' ',k+1)){
  var head=s.slice(0,k).trim(),tail=s.slice(k+1).trim();
  if(head.length>20&&tail.indexOf(head)===0){s=tail;k=-1;}
 }
 s=s.replace(/ً/g,'an').replace(/ٌ/g,'un').replace(/ٍ/g,'in')
  .replace(/َ/g,'a').replace(/ُ/g,'u').replace(/ِ/g,'i')
  .replace(/[اٰ]/g,'a:').replace(/ۥ/g,'u:').replace(/ۦ/g,'i:')
  .replace(/ں/g,'n').replace(/۾/g,'n');
 var out='';
 for(var i=0;i<s.length;i++){
  var ch=s[i];
  if(AR2IPA188[ch]!==undefined)out+=AR2IPA188[ch];
  else if('aiu:'.indexOf(ch)>=0)out+=ch;
  /* spaces, tatweel, marks, digits dropped */
 }
 return canon188(out);
}
function expIPA188(ph){
 if(!ph)return '';
 var out='';
 String(ph).split(/\s+/).forEach(function(tok){
  if(!tok||tok==='Q'||tok==='QQ')return;
  tok=tok.replace(/ñ/g,'nn').replace(/m̃/g,'mm')
         .replace(/j̃/g,'jj').replace(/w̃/g,'ww')
         .replace(/ŋˤ?/g,'n')
         .replace(/lˤ/g,'l').replace(/rˤ/g,'r').replace(/aˤ/g,'a');
  out+=tok;
 });
 return canon188(out);
}
var VOW188={'a':1,'i':1,'u':1};
function rawVerdict188(heard,exp){
 if(!heard||!exp||heard===exp)return '';
 if(heard.length!==exp.length)return '';
 var subs=[];
 for(var i=0;i<exp.length;i++)
  if(heard[i]!==exp[i])subs.push(i);
 if(subs.length!==1)return '';
 var p=subs[0];
 if(!VOW188[exp[p]]||!VOW188[heard[p]])return '';
 var lastV=-1;
 for(var j=exp.length-1;j>=0;j--)
  if(VOW188[exp[j]]){lastV=j;break;}
 var longSwap=exp[p+1]===':'&&heard[p+1]===':';
 if(p===lastV||longSwap)return 'irab';
 return 'haraka';
}
if(window.__v176){
 window.__v176.expRaw=expIPA188;
 window.__v176.heardRaw=heardIPA188;
 window.__v176.rawVerdict=rawVerdict188;
}

window.__v188={version:188,heardIPA:heardIPA188,expIPA:expIPA188,
};
})();
