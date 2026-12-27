/* AlBayan v186 (2026-12-24): Mohamed on device v185 -
   deliberate مؤمنون and ولا both pass, وما feels impossible,
   although the copied raw stream catches both in the harness.
   Difference device vs harness: the harness feeds ONE settled
   complete event whose raw still contains the error. On device
   the engine streams partials per ayah and revises them; the
   final raw he copied (7-9) already reads وما / بمؤمنين exact
   and only shows deletions at ayah starts (ومن->من,
   يخادعون->خادعون - engine stream-reset clipping, never red).
   So a substitution the engine wrote in a partial can be
   revised away before the settled event reconcile179 sees.
   Fix: sticky catch. Every progress event (heardOnly too) is
   scanned with the same gates as reconcile179 (alignment
   quality >=0.7 over the heard prefix, no deletion/insertion
   in the word, exact neighbour anchor, consSwap or irab).
   A caught word index stays WRONG for the session even if a
   later event's raw is revised exact; exact-stream clearing
   in 179 runs first, sticky reapply runs after. Diagnostic
   box gains a STICKY186 line per catch so his next copy
   proves whether a partial ever contained ولا/ون. */
(function(){
'use strict';
window.__bayanVersion=186;
try{APP_VER=186;}catch(e){}
function fix186(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v186')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v186');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix186);
else fix186();
[400,1200,2600].forEach(function(ms){setTimeout(fix186,ms)});
['__v185','__v184','__v183','__v182','__v181','__v180','__v179',
 '__v178','__v177','__v176','__v175','__v174','__v169'].forEach(function(k){
  if(window[k])window[k].version=186;});

var VOW186={'a':1,'i':1,'u':1,'A':1,'I':1,'U':1};
function consSwap186(heard,exp){
 if(!heard||!exp||heard.length!==exp.length||heard===exp)return false;
 var subs=[];
 for(var i=0;i<exp.length;i++)if(heard[i]!==exp[i])subs.push(i);
 if(subs.length!==1)return false;
 var p=subs[0];
 return !VOW186[exp[p]]&&!VOW186[heard[p]];
}
var sticky186={},stickySession186=null,stickyLog186=[];
function scan186(data){
 try{
  if(!data||!Array.isArray(data.ayahs))return;
  if(!(window.__v176&&window.__v176.expRaw&&window.__v176.heardRaw&&
       window.__v176.rawVerdict&&window.__v169&&window.__v169.align))return;
  var sess=data.session;
  if(sess!==undefined&&sess!==stickySession186){
   stickySession186=sess;sticky186={};stickyLog186=[];
  }
  var flat=[],pos=[];
  data.ayahs.forEach(function(ay,xi){
   (ay&&ay.words||[]).forEach(function(w,wi){
    if(w){flat.push(w);pos.push([xi,wi]);}});
  });
  if(!flat.length)return;
  var surah=((typeof TS!=='undefined'?TS:null)&&TS.s)||data.surah||0;
  var from=((typeof TS!=='undefined'?TS:null)&&TS.from)||data.from||1;
  var expForms=flat.map(function(w,i){
   var ph=w.ph;
   if(!ph&&window.PHONEMES&&window.PHONEMES.v){
    var arr=window.PHONEMES.v[surah+':'+(from+pos[i][0])];
    ph=arr&&arr[pos[i][1]];
   }
   return window.__v176.expRaw(ph||'');
  });
  var heard=window.__v176.heardRaw(data.heardRaw||'');
  if(!heard||heard.length<2||!/[aiuAIU]/.test(heard))return;
  /* expected prefix the heard stream could have reached */
  var upto=0,acc=0;
  while(upto<flat.length&&acc<=heard.length+12){
   acc+=expForms[upto].length;upto++;
  }
  if(upto<2)return;
  /* Try several expected-prefix lengths: when the stream
     ends right at the error word, a longer expected prefix
     lets alignment steal ون for the next word's ending
     (يخادعون) and delete ين instead of substituting I->U.
     The prefix ending at the error word itself catches it. */
  for(var endW=upto;endW>=Math.max(2,upto-3);endW--){
  var spans=[],exp='';
  for(var i=0;i<endW;i++){
   spans.push([exp.length,exp.length+expForms[i].length]);
   exp+=expForms[i];
  }
  if(!exp)continue;
  var al=window.__v169.align(exp,heard);
  if(!al||al.quality<0.7)continue;
  function formOf(wi){
   var s=spans[wi][0],e=spans[wi][1],o='',del=0,ins=0;
   for(var p=s;p<e;p++){
    var h=al.map[p];
    if(h<0)del++;else o+=al.heard[h];
    if(p>s&&al.ins[p])ins+=al.ins[p];
   }
   return {form:o,del:del,ins:ins,
    exact:del===0&&ins===0&&o===expForms[wi]};
  }
  var forms=[];
  for(var f=0;f<endW;f++)forms.push(formOf(f));
  for(var wi=0;wi<endW;wi++){
   var fm=forms[wi];
   if(!fm||!fm.form||!expForms[wi]||fm.del||fm.ins)continue;
   if(fm.form===expForms[wi])continue;
   var anchored=(wi>0&&forms[wi-1]&&forms[wi-1].exact)||
    (wi+1<endW&&forms[wi+1]&&forms[wi+1].exact);
   if(!anchored)continue;
   var v=window.__v176.rawVerdict(fm.form,expForms[wi]);
   /* madd shortening I->i is a haraka note, never sticky red */
   if(v==='irab'&&fm.form.length===expForms[wi].length){
    for(var q=0;q<expForms[wi].length;q++){
     if(fm.form[q]!==expForms[wi][q]&&
        fm.form[q].toLowerCase()===expForms[wi][q].toLowerCase()&&
        VOW186[expForms[wi][q]]&&VOW186[fm.form[q]])v='haraka';
    }
   }
   if(v==='irab'||consSwap186(fm.form,expForms[wi])){
    if(!sticky186[wi]){
     sticky186[wi]=fm.form+'≠'+expForms[wi];
     stickyLog186.push('STICKY186 ayah '+(from+pos[wi][0])+
      ' word '+(pos[wi][1]+1)+' heard '+fm.form+
      ' expected '+expForms[wi]);
    }
   }
  }
  }
 }catch(e){}
}
function applySticky186(data){
 try{
  var keys=Object.keys(sticky186);
  if(!keys.length||!data||!Array.isArray(data.ayahs))return;
  var flat=[];
  data.ayahs.forEach(function(ay){
   (ay&&ay.words||[]).forEach(function(w){if(w)flat.push(w);});
  });
  var changed=false;
  keys.forEach(function(k){
   var w=flat[Number(k)];
   if(w&&!w.excluded&&w.s!=='WRONG'){
    w.s='WRONG';w.reason='wrong_word';w._sticky186=sticky186[k];
    changed=true;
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
 var prevProgress186=window.onGoldenProgress;
 window.onGoldenProgress=function(data){
  scan186(data);
  var r=prevProgress186.apply(this,arguments);
  applySticky186(data);
  return r;
 };
}
window.__v186={version:186,sticky:function(){return sticky186;},
 log:function(){return stickyLog186;}};
})();
