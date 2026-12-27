/* AlBayan v183 (2026-12-24): Mohamed copied RAW/CONVERTED/PH
   from v182 on Baqara 7-12. PH is IPA (x a t a m a,
   lˤlˤ aˤ: h u, q u l u: b i h i m) and CONVERTED is
   Arabic consonants + Latin vowels (خaتaمaللAهu...).
   expRaw176 already converts IPA into that same Arabic+
   aiuAIU alphabet - checked word by word on his stream,
   ayah 7 matches almost exactly. The match still never
   ran, for three concrete reasons found on his recording:
   1. align169 truncation: heard (327) is much longer than
      expected 7-9 (216) because of garble speech after
      يشعرون. m>n+40 anchors on the expected opening at
      position 0, but the code only keeps the anchor when
      at>0, else it slices the TAIL m-(n+40) and throws
      away the start of the recitation. Quality fell to
      0.31 < 0.7, so reconcile179 returned cleared=0.
      Fix: align183 keeps an anchor at 0, never tail-slices
      an anchored stream, and tries the heard prefix window
      (expected + 60) as well as the full stream, keeping
      the higher-quality alignment. Garble after the range
      can no longer poison the words inside it.
   2. Iqlab alphabet split: expected ŋ (هم بمؤمنين) maps
      to ن, but the engine writes small meem U+06FE and
      heardRaw176 maps it to م, so هuن vs هuم never match.
      Fix: U+06FE unifies to ن, same as U+06BA and ŋ/ñ.
   3. Doubled consonants: engine stream doubles freely
      (وو, ننن, يي, عع, ءامنّا) while expected forms carry
      shadda once or not at all. Fix: canon183 collapses a
      repeated consonant to one on BOTH sides (expected
      and heard). Vowels untouched, so ين/ون still differ.
      CATCH stays off in 176/179: this only clears false
      reds, it adds no new verdicts.
   Diagnostic box (180) + PH (181) kept for this test. */
(function(){
'use strict';
window.__bayanVersion=183;
try{APP_VER=183;}catch(e){}
function fix183(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v183')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v183');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix183);
else fix183();
[400,1200,2600].forEach(function(ms){setTimeout(fix183,ms)});
['__v182','__v181','__v180','__v179','__v178','__v177','__v176',
 '__v175','__v174','__v169'].forEach(function(k){
  if(window[k])window[k].version=183;});

/* --- one alphabet: collapse doubled consonants both sides,
       iqlab small-meem = noon like expected ŋ --- */
function canon183(s){
 return String(s||'').replace(/([^aiuAIU])\1+/g,'$1');
}
if(window.__v176){
 var expRaw0=window.__v176.expRaw;
 var heardRaw0=window.__v176.heardRaw;
 window.__v176.expRaw=function(ph){return canon183(expRaw0(ph));};
 window.__v176.heardRaw=function(s){
  /* U+06FE small meem (iqlab) -> noon, matching ŋ->ن;
     do it before heardRaw176 turns it into م */
  s=String(s||'').replace(/\u06FE/g,'\u0646');
  return canon183(heardRaw0(s));
 };
 window.__v176.canon183=canon183;
}

/* --- alignment that cannot throw away the recitation --- */
function align183(exp,heard){
 var n=exp.length,m=heard.length;
 if(!n||!m)return null;
 /* anchor on the expected opening, position 0 included */
 var at=heard.indexOf(exp.slice(0,Math.min(10,n)));
 if(at>0){heard=heard.slice(at);m=heard.length;}
 function run(h){
  var mm=h.length,shift=mm-n;
  var B=Math.min(260,Math.abs(shift)+64);
  var W=2*B+1,INF=1e9,costs=[],dirs=[];
  function idx(i,j){return j-(i+shift-B);}
  for(var i=0;i<=n;i++){
   var row=new Int32Array(W),drow=new Int8Array(W);
   for(var k=0;k<W;k++)row[k]=INF;
   costs.push(row);dirs.push(drow);
  }
  function get(i,j){
   if(i<0||j<0||i>n||j>mm)return INF;
   var k=idx(i,j);
   if(k<0||k>=W)return INF;
   return costs[i][k];
  }
  for(var i2=0;i2<=n;i2++){
   var j0=Math.max(0,i2+shift-B),j1=Math.min(mm,i2+shift+B);
   for(var j=j0;j<=j1;j++){
    var k2=idx(i2,j),best=INF,dir=0;
    if(i2===0&&j===0){best=0;}
    else{
     var diag=get(i2-1,j-1);
     if(diag<INF){
      var c=diag+(exp[i2-1]===h[j-1]?0:1);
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
  /* free trailing heard: extra speech after the range is
     not an insertion inside the last word */
  var endJ=-1,endCost=INF;
  for(var ej=0;ej<=mm;ej++){
   var ec=get(n,ej);
   if(ec<endCost){endCost=ec;endJ=ej;}
  }
  if(endJ<0||endCost>=INF)return null;
  var map=new Array(n),ins={},matched=0;
  for(var q=0;q<n;q++)map[q]=-1;
  var ci=n,cj=endJ,guard=n+mm+5;
  while((ci>0||cj>0)&&guard-->0){
   var d=dirs[ci][idx(ci,cj)];
   if(d===1){
    map[ci-1]=cj-1;
    if(exp[ci-1]===h[cj-1])matched++;
    ci--;cj--;
   }else if(d===2){ci--;}
   else if(d===3){ins[ci]=(ins[ci]||0)+1;cj--;}
   else break;
  }
  return {map:map,ins:ins,quality:n?matched/n:0,heard:h};
 }
 var full=run(heard);
 /* garble/extra speech after the range: also try the
    heard prefix window and keep the better alignment */
 if(m>n+24){
  var pre=run(heard.slice(0,n+60));
  if(pre&&(!full||pre.quality>full.quality))return pre;
 }
 return full;
}
if(window.__v169)window.__v169.align=align183;
window.__v183={version:183,align:align183,canon:canon183};
})();
