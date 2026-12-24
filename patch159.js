/* AlBayan v159 (2026-12-24): Mohamed corrected the azkar circles:
   he does NOT want أذكار الخروج من المسجد; أدعية السفر takes its
   place as a circle in the horizontally scrolling row instead.
   أذكار الخروج من المنزل stays exactly as it was. The old travel
   box is removed so travel lives in the circle only. */
(function(){
'use strict';
window.__bayanVersion=159;

/* version labels: v159 wins over every older fixer, same-value
   writes dropped so no observer loop can start (v157/v158 pattern) */
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v159');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels159(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v159')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v159');
  }
 }catch(e){}
}

/* the mosque-leaving category is gone entirely */
try{delete AZKAR['أذكار الخروج من المسجد']}catch(e){}

var css=document.createElement('style');css.id='v159css';
css.textContent=[
".azcircle.travel159{background:radial-gradient(circle at 50% 30%,#c98a3f,#5e3a10 78%)!important}"
].join('\n');
(document.body||document.head).appendChild(css);

function fix159az(){
 var box=document.getElementById('azkarBox');
 if(!box)return;
 /* remove the mosque circle wherever v158 injected it */
 var mosque=box.querySelectorAll('.azcircle.mosque');
 for(var i=0;i<mosque.length;i++)mosque[i].remove();
 /* remove the old travel box: travel is a circle now */
 var tbox=box.querySelectorAll('.azbox.travel158');
 for(var j=0;j<tbox.length;j++)tbox[j].remove();
 if(window.__azView!=='home')return;
 var row=box.querySelector('.azcircles');
 if(row&&!row.querySelector('.azcircle.travel159')){
  var b=document.createElement('button');
  b.className='azcircle travel159';
  b.setAttribute('onclick',"azOpen('أدعية السفر')");
  b.innerHTML='<span class="ic">🧳</span><span class="lb">أدعية<br>السفر</span>';
  row.appendChild(b);
 }
}
var prevDraw159=window.drawAzkar;
if(typeof prevDraw159==='function'){
 window.drawAzkar=function(){
  var r=prevDraw159.apply(this,arguments);
  fix159az();
  fixVersionLabels159();
  return r;
 };
}
fix159az();
fixVersionLabels159();
['__v158','__v157','__v156','__v155','__v154','__v153','__v152',
 '__v151','__v150','__v149','__v148','__v147','__v146','__v140']
 .forEach(function(k){if(window[k])window[k].version=159});
window.__v159={version:159,fixAzkar:fix159az,
 counts:function(){return{
  leaving:(AZKAR['أذكار الخروج من المنزل']||[]).length,
  mosque:(AZKAR['أذكار الخروج من المسجد']||[]).length,
  travel:(AZKAR['أدعية السفر']||[]).length}}};
})();

/* v159 addendum (Mohamed): choosing anything in a list threw the
   screen back to the top of the list; he wants it to stay exactly
   where it was. Scroll position is now remembered per section and
   per inner list: selecting an option, redrawing a list, switching
   sections and coming back, and returning from an azkar category
   all restore the same place. Opening a category still starts at
   its top. The Fajr alarm is untouched. */
(function(){
'use strict';
var SECTIONS=['reader','tasmee','azkar','tasbeeh','profile','tools','settings'];
var winY={},innerY={},azHomeY=0,azHomeInner=0,restoring=false;
/* v162: any intentional move - manual scroll gesture, Fajr
   camera/alarm, deliberate navigation - cancels every pending
   restore. The guard must never snatch the screen back from
   the Fajr camera or cancel a scroll he just made by hand. */
var intentGen159=0;
function cancelRestore159(){intentGen159++}
function fajrActive159(){
 try{
  if(window.__fajrRing162||window.__trial124)return true;
  var cam=document.getElementById('cam');
  if(cam&&!cam.classList.contains('hidden'))return true;
  var snap=document.getElementById('snapBtn');
  if(snap&&!snap.classList.contains('hidden'))return true;
  var st=document.getElementById('alarmState');
  if(st&&/حان وقت الفجر/.test(st.textContent||''))return true;
 }catch(e){}
 return false;
}
['touchmove','wheel'].forEach(function(ev){
 window.addEventListener(ev,cancelRestore159,{passive:true});
});
window.addEventListener('keydown',function(e){
 if(/^(PageDown|PageUp|Home|End|ArrowDown|ArrowUp| )$/
    .test(e.key||''))cancelRestore159();
},true);
window.addEventListener('pointermove',function(e){
 if(e.buttons)cancelRestore159(); /* scrollbar / drag scroll */
},{passive:true});
function curSection(){
 for(var i=0;i<SECTIONS.length;i++){
  var s=document.getElementById('pg-'+SECTIONS[i]);
  if(s&&!s.classList.contains('hidden'))return SECTIONS[i];
 }
 return 'reader';
}
function scrollers(root){
 var out=[];
 if(!root)return out;
 var els=root.querySelectorAll('*');
 for(var i=0;i<els.length;i++){
  var e=els[i];
  if(e.scrollHeight>e.clientHeight+4||e.scrollWidth>e.clientWidth+4){
   var cs=getComputedStyle(e);
   if(/(auto|scroll)/.test(cs.overflowY+cs.overflowX))out.push(e);
  }
 }
 return out;
}
function keyOf(e){
 if(e.id)return '#'+e.id;
 var path=[],n=e;
 while(n&&n!==document.body&&path.length<6){
  var p=n.parentNode;if(!p)break;
  var idx=0,sib=n;
  while((sib=sib.previousElementSibling))idx++;
  path.unshift(n.tagName+'.'+(n.className||'').toString().split(' ')[0]+':'+idx);
  n=p;
 }
 return path.join('>');
}
function snapshot(sec){
 sec=sec||curSection();
 winY[sec]=window.scrollY||0;
 var root=document.getElementById('pg-'+sec);
 scrollers(root).forEach(function(e){
  innerY[sec+'|'+keyOf(e)]={top:e.scrollTop,left:e.scrollLeft};
 });
 return sec;
}
function restore(sec,topIfNew){
 sec=sec||curSection();
 var y=winY[sec];
 if(typeof y!=='number'&&topIfNew)y=0;
 restoring=true;
 try{
  if(typeof y==='number'){
   var maxY=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
   window.scrollTo({top:Math.min(y,maxY),left:0,behavior:'instant'});
  }
  var root=document.getElementById('pg-'+sec);
  scrollers(root).forEach(function(e){
   var saved=innerY[sec+'|'+keyOf(e)];
   if(saved){e.scrollTop=saved.top;e.scrollLeft=saved.left}
  });
 }finally{restoring=false}
}
function restoreSoon(sec,topIfNew){
 var gen=intentGen159;
 function go(){
  if(gen!==intentGen159)return; /* he moved on purpose */
  if(curSection()!==sec)return; /* navigated away */
  if(sec==='tools'&&fajrActive159())return; /* Fajr camera */
  restore(sec,topIfNew);
 }
 requestAnimationFrame(go);
 setTimeout(go,60);
 setTimeout(go,180);
}
/* keep the memory current as he scrolls */
var scrollTick=false;
window.addEventListener('scroll',function(){
 if(restoring||scrollTick)return;
 scrollTick=true;
 requestAnimationFrame(function(){
  scrollTick=false;
  if(!restoring)winY[curSection()]=window.scrollY||0;
 });
},{passive:true});
document.addEventListener('scroll',function(e){
 if(restoring||!e.target||e.target===document)return;
 var sec=curSection();
 var root=document.getElementById('pg-'+sec);
 if(root&&root.contains(e.target))
  innerY[sec+'|'+keyOf(e.target)]={top:e.target.scrollTop,left:e.target.scrollLeft};
},true);

/* section switches: save where he was, return to where he was */
var prevShow159=window.show;
if(typeof prevShow159==='function'){
 window.show=function(p){
  var from=curSection();
  snapshot(from);
  var dest=(p==='mushaf')?'reader':p;
  window.__keepScroll124=true;
  var r;
  try{r=prevShow159.apply(this,arguments)}
  finally{window.__keepScroll124=false}
  if(dest!=='reader'){
   if(dest==='tools'&&fajrActive159()){
    /* ring()/trial brought him here for the camera: land on
       the alarm/camera, never on the remembered Tools scroll */
    var genF=intentGen159;
    setTimeout(function(){
     if(genF!==intentGen159)return;
     var cam=document.getElementById('cam');
     var tgt=(cam&&!cam.classList.contains('hidden'))?cam
      :document.getElementById('alarmState');
     if(tgt&&tgt.scrollIntoView)
      tgt.scrollIntoView({block:'nearest'});
    },60);
   }else restoreSoon(dest,true);
  }
  return r;
 };
}

/* azkar: opening a category starts at its top (as before), but
   coming back home returns to the same place in the home list */
var prevAzOpen159=window.azOpen,prevAzHome159=window.azHome;
if(typeof prevAzOpen159==='function'){
 window.azOpen=function(cat){
  azHomeY=window.scrollY||0;
  var box=document.getElementById('azkarBox');
  azHomeInner=box?box.scrollTop:0;
  snapshot('azkar');
  return prevAzOpen159.apply(this,arguments);
 };
}
if(typeof prevAzHome159==='function'){
 window.azHome=function(){
  var r=prevAzHome159.apply(this,arguments);
  winY['azkar']=azHomeY;
  restoreSoon('azkar');
  var genAz=intentGen159;
  setTimeout(function(){
   if(genAz!==intentGen159)return;
   var box=document.getElementById('azkarBox');
   if(box&&azHomeInner)box.scrollTop=azHomeInner;
  },70);
  return r;
 };
}

/* selections inside a list: a redraw must not throw him to the top.
   Navigation (bottom bar, azkar circles/boxes, back buttons) and
   the mushaf/tasmee session are left alone. */
function isNavigation(t){
 if(!t||!t.closest)return true;
 if(t.closest('nav'))return true;
 if(t.closest('.azcircle,.azbox,.azbackbar'))return true;
 /* v162: Fajr camera/alarm controls are intentional moves */
 if(t.closest('#cam,#snapBtn,#cancelTrialBtn,#camPerm'))
  return true;
 var oc=(t.closest('[onclick]')||{}).getAttribute?
  (t.closest('[onclick]').getAttribute('onclick')||''):'';
 if(/^(show|azOpen|azHome|handleBack|openDrawer|closeDrawer|goPage|openSurah|openPage|openTarget|tasmee|ring|testAlarm|enrollRef|testRef|openCam|snap|cancelTrial|retryCam161|requestCamPerm|openCamSettings|clearRef|toggleFavAudio|openFavAudio|audioPlay|audioResume)/.test(oc))return true;
 if(/scrollIntoView/.test(oc))return true;
 return false;
}
function guardSelection(e){
 var sec=curSection();
 if(sec==='reader'||sec==='tasmee')return;
 if(isNavigation(e.target))return;
 snapshot(sec);
 var y0=winY[sec],gen=intentGen159;
 function back(){
  if(gen!==intentGen159)return; /* manual scroll: leave it */
  if(sec==='tools'&&fajrActive159())return; /* Fajr camera */
  if(curSection()!==sec)return; /* he navigated: leave it */
  if(Math.abs((window.scrollY||0)-y0)>2){
   winY[sec]=y0;restore(sec);
  }
 }
 setTimeout(back,0);
 requestAnimationFrame(back);
 setTimeout(back,120);
 setTimeout(back,300);
}
document.addEventListener('click',guardSelection,true);
document.addEventListener('change',guardSelection,true);

window.__v159scroll={snapshot:snapshot,restore:restore,
 winY:function(){return winY},curSection:curSection,
 cancelRestore:cancelRestore159,fajrActive:fajrActive159,
 intentGen:function(){return intentGen159}};
})();
