/* AlBayan v169 (2026-12-24): ROOT fix for tasmee3 judging.
   Mohamed: «المؤمنون/المؤمنين ما بيتمسكش، ووما/ولا يشعرون
   ما بيتلقطش» and «حل جذري لمحرك التسميع مش ترقيع».

   Root cause, finally named: every verdict layer before this
   judged from the ENGINE's per-word spokenText. On device that
   field is empty or already aligned to the expected mushaf
   word, so ين/ون (same consonant skeleton …م ن) and وما/ولا
   sailed through green - while the heard strip, fed by the
   real ASR transcript (heardReadable), wrote exactly what he
   said: «ولا». Verdict and heard text disagreed (v138) and
   the v165 exact-count gate meant the transcript only reached
   the verdict when token counts matched exactly, which real
   recitation (glued tokens, extra leading words, partials)
   rarely does.

   Root fix: an independent heard-transcript judge at the data
   entry point. Before any progress event enters the chain,
   the verbatim heard transcript is aligned character-by-
   character (banded edit DP, alif-less normalisation so
   dagger-alif/Uthmani spelling cannot break it) against the
   expected words of the range. Each judged word's aligned
   heard form is then compared with the mushaf word:
   - ending ين <-> ون with identical stem  -> WRONG
   - one consonant substituted, same length, rest identical
     (وما/ولا, عليكم/عليهم, سراط/صراط, يكتمون/يكتبون...)
     -> WRONG, with an exactly-matching neighbour as anchor
   - deletions / insertions / length change (mic garble that
     only drops sounds, v165 «المين») -> never flagged here;
     doubt stays doubt, correct words never turn red from a
     partial transcript.
   Gates: word already judged by the engine (never pre-mark),
   next word started or event final/complete/settled (the word
   was fully said), overall alignment quality >= 0.65 (an
   unrelated/garbled transcript judges nothing), excluded
   words untouched. Only CORRECT/HARAKAT/UNCERTAIN can become
   WRONG; this layer never turns a WRONG green.
   Because the flip happens in the event data itself, counts,
   strip colour, final report and scoring all agree, in
   normal and auto tasmee3 alike. Nothing else changes. */
(function(){
'use strict';
window.__bayanVersion=169;
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v169');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels169(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v169')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v169');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels169);
else fixVersionLabels169();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels169,ms)});
['__v168','__v166','__v164','__v163','__v162','__v161','__v160',
 '__v159','__v158','__v157','__v156','__v155','__v154','__v153',
 '__v152','__v151','__v150','__v149','__v148','__v147','__v146',
 '__v140'].forEach(function(k){if(window[k])window[k].version=169;});

/* alif-less normalisation: madd/wasl/dagger alif are spelling,
   not sound identity here; و and ي are KEPT because ين/ون and
   عليهم/عليكم live in them. */
function norm169(s){
 s=String(s||'');
 if(typeof spokenArabic==='function'){
  var sp=spokenArabic(s);if(sp)s=sp;
 }
 return s.replace(/[ً-ٰٟۖ-ۭـ]/g,'')
  .replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
  .replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'')
  .replace(/ا/g,'').replace(/[^ء-ي]/g,'');
}
var VOWEL169={'و':1,'ي':1};
/* compare one aligned heard form with the mushaf word;
   returns 'ending' | 'cons' | '' */
function swap169(heard,exp){
 if(!heard||!exp||heard===exp)return '';
 if(heard.length!==exp.length)return '';
 var subs=[];
 for(var i=0;i<exp.length;i++)
  if(heard[i]!==exp[i])subs.push(i);
 if(subs.length!==1)return '';
 var p=subs[0];
 /* ين <-> ون ending, identical stem (المؤمنون/المؤمنين,
    العالمون/العالمين, المسلمون/المسلمين...) */
 if(p===exp.length-2&&exp[exp.length-1]==='ن'&&
    ((exp[p]==='ي'&&heard[p]==='و')||
     (exp[p]==='و'&&heard[p]==='ي'))&&
    heard.slice(0,p)===exp.slice(0,p))
  return 'ending';
 /* one consonant substituted (وما/ولا: م/ل, عليكم/عليهم:
    ك/ه, سراط/صراط: س/ص...) - vowel-letter swaps elsewhere
    are harakat/madd territory, never flagged here */
 if(!VOWEL169[exp[p]]&&!VOWEL169[heard[p]])return 'cons';
 return '';
}
/* banded edit alignment exp -> heard; returns
   {map:[heardIdx|-1 per exp char], ins:{expPos:count},
    quality:matched/expLen} or null */
function align169(exp,heard){
 var n=exp.length,m=heard.length;
 if(!n||!m)return null;
 /* extra leading heard words (he started before the range):
    anchor on the expected opening, else keep the tail */
 if(m>n+40){
  var at=heard.indexOf(exp.slice(0,Math.min(10,n)));
  if(at>0){heard=heard.slice(at);m=heard.length;}
  else if(m>n+40){heard=heard.slice(m-(n+40));m=heard.length;}
 }
 var shift=m-n;
 var B=Math.min(220,Math.abs(shift)+48);
 var W=2*B+1,INF=1e9;
 var costs=[],dirs=[];
 function idx(i,j){return j-(i+shift-B);}
 for(var i=0;i<=n;i++){
  var row=new Int32Array(W),drow=new Int8Array(W);
  for(var k=0;k<W;k++)row[k]=INF;
  costs.push(row);dirs.push(drow);
 }
 function get(i,j){
  if(i<0||j<0||i>n||j>m)return INF;
  var k=idx(i,j);
  if(k<0||k>=W)return INF;
  return costs[i][k];
 }
 for(var i2=0;i2<=n;i2++){
  var j0=Math.max(0,i2+shift-B),j1=Math.min(m,i2+shift+B);
  for(var j=j0;j<=j1;j++){
   var k2=idx(i2,j),best=INF,dir=0;
   if(i2===0&&j===0){best=0;}
   else{
    var diag=get(i2-1,j-1);
    if(diag<INF){
     var c=diag+(exp[i2-1]===heard[j-1]?0:1);
     if(c<best){best=c;dir=1;}
    }
    var up=get(i2-1,j);
    if(up<INF&&up+1<best){best=up+1;dir=2;}
    var left=get(i2,j-1);
    if(left<INF&&left+1<best){best=left+1;dir=3;}
   }
   costs[i2][k2]=best;dirs[i2][k2]=dir;
  }
 }
 if(get(n,m)>=INF)return null;
 var map=new Array(n),ins={},matched=0;
 for(var q=0;q<n;q++)map[q]=-1;
 var ci=n,cj=m,guard=n+m+5;
 while((ci>0||cj>0)&&guard-->0){
  var d=dirs[ci][idx(ci,cj)];
  if(d===1){
   map[ci-1]=cj-1;
   if(exp[ci-1]===heard[cj-1])matched++;
   ci--;cj--;
  }else if(d===2){ci--;}
  else if(d===3){ins[ci]=(ins[ci]||0)+1;cj--;}
  else break;
 }
 return {map:map,ins:ins,quality:n?matched/n:0,heard:heard};
}
var JUDGED169={CORRECT:1,HARAKAT:1,UNCERTAIN:1};
function judge169(data){
 try{
  if(!data||!Array.isArray(data.ayahs))return 0;
  var heardRaw=String(data.heardReadable||'').trim();
  var flat=[];
  data.ayahs.forEach(function(ay){
   (ay&&ay.words||[]).forEach(function(w){
    if(w)flat.push(w);
   });
  });
  if(!flat.length)return 0;
  /* only up to the last engine-judged word (+1 lookahead for
     the fully-said gate); never pre-mark unjudged words */
  var lastJudged=-1;
  flat.forEach(function(w,i){
   if(JUDGED169[w.s]||w.s==='WRONG')lastJudged=i;
  });
  if(lastJudged<0)return 0;
  var upto=Math.min(flat.length,lastJudged+2);
  var spans=[],exp='';
  for(var i=0;i<upto;i++){
   var en=norm169(flat[i].t||'');
   spans.push([exp.length,exp.length+en.length,en]);
   exp+=en;
  }
  var heard=norm169(heardRaw);
  var flipped=0;
  /* direct per-word spoken first (engine form, when present) */
  for(var a=0;a<=lastJudged;a++){
   var wa=flat[a];
   if(!JUDGED169[wa.s]||wa.excluded)continue;
   var sp=String(wa.spoken||'').trim();
   if(sp&&!/\s/.test(sp)&&swap169(norm169(sp),spans[a][2])){
    wa.s='WRONG';wa.reason='wrong_word';flipped++;
   }
  }
  if(!heard||heard.length<2)return flipped;
  /* large ranges: align a tail window; earlier words were
     judged in earlier events when the window covered them */
  var expWin=exp,heardWin=heard,winOff=0;
  if(exp.length>2600){
   winOff=exp.length-2600;
   expWin=exp.slice(winOff);
   heardWin=heard.slice(Math.max(0,heard.length-2700));
  }
  var al=align169(expWin,heardWin);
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
   if(!JUDGED169[w.s]||w.excluded)continue;
   var fm=forms[wi];
   if(!fm||fm.del||fm.ins)continue;
   var kind=swap169(fm.form,spans[wi][2]);
   if(!kind)continue;
   /* fully said: next word started, or final event */
   var nextStarted=wi+1<upto&&forms[wi+1]&&
    forms[wi+1].form.length>0;
   /* transcript caught up to this word's end: its ending
      was actually heard (ين/ون cannot appear before the
      vowel is said), even if it is the range's last word */
   var caughtUp=fm.lastH>=0&&
    fm.lastH>=al.heard.length-2;
   if(!nextStarted&&!finalish&&!caughtUp)continue;
   /* anchor: an exactly-matching neighbour, unless the swap
      is self-identifying (ending / وما-ولا shape) */
   var selfId=kind==='ending'||
    (spans[wi][2].length<=3&&/[مل]/.test(spans[wi][2]));
   var anchored=selfId||
    (wi>0&&forms[wi-1]&&forms[wi-1].exact)||
    (wi+1<upto&&forms[wi+1]&&forms[wi+1].exact);
   if(!anchored)continue;
   w.s='WRONG';w.reason='wrong_word';
   w._heard169=fm.form;flipped++;
  }
  return flipped;
 }catch(e){return 0;}
}
/* exact heard form (alif-less) must never be reddened by
   orthographic layers: ءَامَنُوا heard «امنوا» is the same
   word, hamza seat is spelling. Only protects an engine-
   happy verdict; engine WRONG is never turned green here. */
if(typeof window.adjustGoldenWord==='function'){
 var prevAdjust169=window.adjustGoldenWord;
 window.adjustGoldenWord=function(w){
  var before=w?w.s:'';
  var r=prevAdjust169(w);
  try{
   if(w&&(before==='CORRECT'||before==='HARAKAT')&&
      w.s==='WRONG'&&w.t&&w.spoken&&
      !/\s/.test(String(w.spoken).trim())&&
      norm169(w.spoken)===norm169(w.t))
    w.s=before;
  }catch(e){}
  return r;
 };
}
if(typeof window.onGoldenProgress==='function'){
 var prevProgress169=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  judge169(data);
  return prevProgress169.apply(this,arguments);
 };
}
window.__v169={version:169,judge:judge169,norm:norm169,
 swap:swap169,align:align169};
})();
