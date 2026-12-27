/* AlBayan v206 (Mohamed + ChatGPT diagnosis, 2026-12-25): Saad judged
   but its verdict never entered the tasmee3 word classification or
   counters — patch200 only rendered the Saad panel, so a suspect word
   stayed green under Golden and the error counter never moved.
   v206 wires ayah+word-index from each Saad verdict into the mushaf
   word state: suspect -> red (wrong) immediately, uncertain -> yellow
   without counting an error, counters recomputed from scratch on
   every live update (no double counting), Golden keeps every word
   Saad did not examine. Local test build only — nothing published. */
(function(){
'use strict';
window.__bayanVersion=206;
try{APP_VER=206;}catch(e){}
try{if(window.__v194){__v194.version='1.0.103';__v194.versionCode=206;}}catch(e){}

/* take back the version-text setter from patch205 for v206 */
try{
 var cdDesc206=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc206&&cdDesc206.set&&cdDesc206.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc206.enumerable,
   get:function(){return cdDesc206.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v\d+/.test(v))
     v=v.replace(/البيان v\d+/g,'البيان v206');
    cdDesc206.set.call(this,v);
   }});
 }
}catch(e){}
function fix206(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(/البيان v\d+/.test(n.nodeValue)&&n.nodeValue.indexOf('البيان v206')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v\d+/g,'البيان v206');
  }
 }catch(e){}
}

try{
 if(!window.TS)Object.defineProperty(window,'TS',{
  configurable:true,get:function(){return TS;}});
}catch(e){}

/* ---- Saad verdicts keyed ayah-index, scoped to the live session ---- */
var saadMap206={};       /* "ayah-index" -> {status,alt,margin,word} */
var saadKey206='';
var saadStart206=0;
function sessionKey206(){
 /* range only: nativeToken160 is assigned after the session starts,
    so including it made every live verdict miss its own session */
 try{
  if(!window.TS)return '';
  return TS.s+':'+TS.from+'-'+TS.to;
 }catch(e){return ''}
}
function storeVerdicts206(data){
 try{
  var key=sessionKey206();
  var startAt=(window.TS&&TS.startAt)||0;
  if(key!==saadKey206||(startAt&&saadStart206&&startAt!==saadStart206)){
   saadMap206={};saadKey206=key;}
  if(startAt)saadStart206=startAt;
  if(!data||!data.verdicts)return;
  data.verdicts.forEach(function(v){
   if(v==null||v.ayah==null||v.index==null)return;
   if(v.status!=='suspect'&&v.status!=='uncertain'&&v.status!=='ok')
    return;
   saadMap206[v.ayah+'-'+v.index]=
    {status:v.status,alt:v.alt||'',margin:v.margin,word:v.word||''};
  });
  try{if(window.TS)TS.saadVerdicts=saadMap206;}catch(e){}
 }catch(e){}
}

/* Effective class of one word: Saad suspect/uncertain override the
   Golden class; ok/no verdict leaves Golden untouched. Helped,
   manual and peek states keep their existing meaning. */
function effCls206(baseCls,ai,wi){
 var v=saadMap206[ai+'-'+wi];
 if(!v)return baseCls;
 if(baseCls==='helped'||baseCls==='peek')return baseCls;
 if(v.status==='suspect')return'wrong';
 if(v.status==='uncertain')
  return (baseCls==='wrong'||baseCls==='harakat')?baseCls:'uncertain';
 return baseCls;
}
function effState206(state,ai,wi){
 var v=saadMap206[ai+'-'+wi];
 if(!v)return state;
 if(typeof goldenHelped==='function'&&goldenHelped(ai,wi))return state;
 if(v.status==='suspect')return'WRONG';
 if(v.status==='uncertain')
  return (state==='WRONG'||state==='HARAKAT')?state:'UNCERTAIN';
 return state;
}

/* After every drawGolden: repaint Saad-judged words and recompute
   the counters from scratch (goldenData + Saad overrides), so a
   suspect word turns red and the error counter moves exactly once
   however many live updates arrive. */
function apply206(){
 try{
  if(!window.TS||!Object.keys(saadMap206).length)return;
  if(sessionKey206()!==saadKey206){saadMap206={};saadKey206=sessionKey206();return;}
  var box=document.getElementById('tasmeeBox');
  if(box){
   box.querySelectorAll('.gword').forEach(function(el){
    var p=(el.dataset.k||'').split('-');
    if(p.length!==2)return;
    var ai=+p[0],wi=+p[1];
    if(!saadMap206[ai+'-'+wi])return;
    var w=(typeof goldenWordAt==='function')
     ?goldenWordAt(ai,wi):{s:'PENDING'};
    var base=(typeof goldenCls==='function')
     ?goldenCls(w,ai,wi):'pending';
    var cls='gword '+effCls206(base,ai,wi);
    if(el.className!==cls&&el.className!==cls+' just')
     el.className=cls;
    var v=saadMap206[ai+'-'+wi];
    if(v.status==='suspect')
     el.title='محرك السعد: سمعها أقرب إلى '+(v.alt||'بديل آخر');
    else if(v.status==='uncertain')
     el.title='محرك السعد: غير مؤكدة — لم تُحسب خطأ';
   });
  }
  if(!TS.goldenData||!TS.goldenData.ayahs)return;
  var counts={CORRECT:0,HARAKAT:0,WRONG:0,PENDING:0,CURRENT:0,
   UNCERTAIN:0,HELP:(typeof goldenHelpCount==='function')
    ?goldenHelpCount():0};
  TS.goldenData.ayahs.forEach(function(x,i){
   x.words.forEach(function(w,wi){
    var ai=TS.from+i;
    if(typeof goldenHelped==='function'&&goldenHelped(ai,wi))return;
    var s=effState206(w.s,ai,wi);
    counts[s]=(counts[s]||0)+1;
   });
  });
  var sc=document.getElementById('gScore');
  if(sc)sc.innerHTML='<b>'+counts.CORRECT+' صحيحة</b>'
   +' • <span class="o">'+counts.HARAKAT+' حركة</span>'
   +' • <span class="r">'+counts.WRONG+' خطأ</span>'
   +(counts.HELP?' • <span class="h">'+counts.HELP+' مساعدة</span>':'');
  var mk=document.getElementById('gMarks');
  if(mk)mk.innerHTML='<span class="ok">✅ صحيحة '+counts.CORRECT+'</span>'
   +'<span class="o">🟠 حركة '+counts.HARAKAT+'</span>'
   +'<span class="r">❌ خطأ '+counts.WRONG+'</span>'
   +(counts.UNCERTAIN
     ?'<span class="o">❔ غير مؤكدة '+counts.UNCERTAIN+'</span>':'')
   +(counts.HELP?'<span class="h">🔵 مساعدة '+counts.HELP+'</span>':'')
   +'<span>باقي '+(counts.PENDING+counts.CURRENT)+' كلمة</span>';
 }catch(e){try{window.__v206Err=String(e&&e.stack||e);}catch(_){}}
}

/* hook the Saad result stream (patch200 panel keeps working) */
var prevOnSaad206=window.onSaadResult;
window.onSaadResult=function(data){
 storeVerdicts206(data);
 if(typeof prevOnSaad206==='function')prevOnSaad206(data);
 try{if(typeof drawGolden==='function'&&window.TS)drawGolden();}catch(e){}
 apply206();
};

/* hook every repaint so Golden snapshots cannot repaint a Saad
   suspect back to green */
if(typeof window.drawGolden==='function'&&!window.__drawGolden206){
 var origDraw206=window.drawGolden;
 window.__drawGolden206=origDraw206;
 window.drawGolden=function(){
  var r=origDraw206.apply(this,arguments);
  apply206();
  return r;
 };
}

setInterval(fix206,1000);
[400,1400,3000].forEach(function(ms){setTimeout(fix206,ms)});
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fix206);
else fix206();

window.__v206={
 apply:apply206,
 store:storeVerdicts206,
 map:function(){return saadMap206;},
 state:function(){
  var words={};
  document.querySelectorAll('.gword').forEach(function(el){
   words[el.dataset.k]=el.className;});
  var mk=document.getElementById('gMarks');
  var sc=document.getElementById('gScore');
  return{
   version:window.__bayanVersion,
   verdicts:Object.keys(saadMap206).length,
   suspect:Object.keys(saadMap206).filter(function(k){
    return saadMap206[k].status==='suspect';}),
   uncertain:Object.keys(saadMap206).filter(function(k){
    return saadMap206[k].status==='uncertain';}),
   words:words,
   marks:mk?mk.textContent:null,
   score:sc?sc.textContent:null,
   versionText:(Array.prototype.map.call(
     document.querySelectorAll('.sadaqa'),
     function(e){return e.textContent}).join(' ')
     .match(/البيان v\d+/)||[])[0]||null};
 }};
})();
