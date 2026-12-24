/* v88: mushaf font scale with a marked "default" + real reflow,
   tajweed toggle only in the Aa menu (legend in the drawer),
   bell read state + swipe-to-delete one notification.
   Default (scale 1) = the approved printed-mushaf pagination:
   same ayahs on the same page number as every printed mushaf,
   17 justified lines, frozen formatting untouched.
   Smaller: more ayahs are pulled from the following pages and
   the page is filled. Larger: ayahs are spread over more pages.
   No ayah is ever hidden below the page: every word token of the
   Quran belongs to exactly one display page, and each display
   page is typeset into exactly its row count. */
(function(){
 'use strict';
 var scale=(typeof S!=='undefined'&&+S.mfsScale88)||1;
 if(!(scale>=0.6&&scale<=1.4))scale=1;
 scale=Math.round(scale*20)/20;
 window.__mfsScale88=scale;
 window.__rows88=function(){return 15}; /* v127: official Madina lines at every size */

 function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function fixedFs(){
  var w=Math.min((typeof window!=='undefined'&&window.innerWidth)||412,520);
  return Math.max(19.5,Math.min(23.5,w*0.052)); /* v100 KFGQPC Hafs narrower advances */
 }
 function bodyW(){
  var r=(typeof document!=='undefined')&&document.getElementById('rBody');
  if(r&&r.clientWidth>80)return r.clientWidth;
  return Math.max(200,((typeof window!=='undefined'&&window.innerWidth)||412)-32);
 }

 /* ---------- word tokens for the whole Quran (built once) ---------- */
 var tokens=null, ayahToken={}, printedFirstAyah={}, spaceUnit=0.25;
 function measurer(){
  try{
   var c=document.createElement('canvas').getContext('2d');
   c.font='500 100px BayanNaskh,"BayanFallback",serif';
   return function(t){return c.measureText(t).width/100};
  }catch(e){
   return function(t){return t.replace(/[\u064B-\u0652\u0670\u0640]/g,'').length*0.42};
  }
 }
 /* tajweed-marked text -> per-word coloured HTML, aligned with the
    plain words; markup may span a space, so open spans are closed
    at a word end and reopened on the next word. */
 function tjWords(s,i,plainCount){
  var raw=(s.ayahs[i][3]||'');
  var marked=raw.replace(/\[([a-z])(?::\d+)?\[([^\]]*)\]/g,function(m,c,x){
   return '\u0001'+c+'\u0002'+x+'\u0003';});
  var frags=marked.split(/\s+/).filter(function(x){return x.length});
  var open=null,out=[];
  frags.forEach(function(f){
   var html=open?'<span style="color:'+(TJ[open]||'#888')+'">':'';
   var j=0;
   while(j<f.length){
    var ch=f[j];
    if(ch==='\u0001'){open=f[j+1];html+='<span style="color:'+(TJ[open]||'#888')+'">';j+=3;}
    else if(ch==='\u0003'){open=null;html+='</span>';j++;}
    else{var k=j;while(k<f.length&&f[k]!=='\u0001'&&f[k]!=='\u0003')k++;
     html+=esc(f.slice(j,k));j=k;}
   }
   if(open)html+='</span>';
   out.push(html);
  });
  return out.length===plainCount?out:null;
 }
 function buildTokens(){
  if(tokens)return tokens;
  var measure=measurer(),cache={};
  function wUnit(t){
   if(cache[t]==null)cache[t]=measure(t);
   return cache[t];
  }
  spaceUnit=wUnit(' ');
  tokens=[];ayahToken={};printedFirstAyah={};
  var lastJuz=null;
  QURAN.forEach(function(s){
   s.ayahs.forEach(function(a,i){
    var printed=a[5],juz=a[6];
    if(!printedFirstAyah[printed])printedFirstAyah[printed]={s:s.n,a:i+1};
    /* v123: juz/hizb/rub text lives in the top header only - no
       inline juz banner between ayahs at any size (۞ stays inline). */
    lastJuz=juz;
    if(i===0){
     tokens.push({head:1,s:s.n,i:i,printed:printed,juz:juz,
      html:'<div class="surahhead">'+s.name+'</div>'});
     if(s.n!==9&&s.n!==1)tokens.push({head:1,s:s.n,i:i,printed:printed,juz:juz,
      html:'<div class="bism">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>'});
    }
    var plain=[];
    ayahPlain(s,i).split(/\s+/).filter(function(x){return x.length})
     .forEach(function(w){
      /* waqf marks are separate tokens in the plain text but attached
         in the tajweed text: merge so coloured words align */
      if(plain.length&&/^[\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]+$/.test(w))
       plain[plain.length-1]+=' '+w;
      else plain.push(w);
     });
    var tj=tjWords(s,i,plain.length);
    var rub=(typeof rubMark==='function')?rubMark(s,i):'';
    ayahToken[s.n+':'+(i+1)]=tokens.length;
    plain.forEach(function(w,wi){
     /* v123: display parity with the default page - alif-madda
        (ala'/bil-akhira), pause marks zero-width above the word,
        ayah number inside its medallion - and unit widths measured
        on what is actually rendered (pause mark 0, medallion fixed
        0.87em incl. margins, rub star 0.61em). */
     var pm=w.match(/^(.*?)\s+([\u06D6-\u06DC]+)$/);
     var base=pm?pm[1]:w, mark=pm?pm[2]:'';
     var shown=base;
     var unit=wUnit(shown.replace(/[\u06D6-\u06DC\u06E9]+$/,'')),prefix='',suffix='';
     var plainHtml=esc(shown).replace(/([\u06D6-\u06DC\u06E9]+)$/,'<span class="pmark124">$1</span>')
       +(mark?'<span class="pmark124">'+mark+'</span>':'');
     var tjHtml=tj?tj[wi].replace(/\u0621\u064E\u0627/g,'\u0622')
       .replace(/([^\s<>])([\u06D6-\u06DC])(?=\s|<|$)/g,
        '$1<span class="pmark124">$2</span>'):null;
     if(wi===0&&rub){prefix=rub;unit+=0.61+0.30;}
     if(wi===plain.length-1){
      suffix=' <span class="anum"><b>۝'+arNum(i+1)+'</b></span>';
      unit+=0.30+0.87;
     }
     tokens.push({head:0,s:s.n,i:i,printed:printed,juz:juz,unit:unit,
      html:(tjHtml||plainHtml),plainHtml:plainHtml,prefix:prefix,suffix:suffix});
    });
   });
  });
  return tokens;
 }

 /* ---------- pagination at the current scale / width ---------- */
 var pages=null,pagesKey='';
 function paginate(){
  /* v127: no re-pagination ever - the printed page/line layout is
     fixed; font size only scales the type on the official lines. */
  pages=null;pagesKey='';return null;
  var sc=window.__mfsScale88||1;
  if(sc===1){pages=null;pagesKey='';return null;}
  var W=bodyW(),fs=fixedFs()*sc,R=window.__rows88();
  var key=sc.toFixed(2)+'x'+Math.round(W);
  if(pages&&pagesKey===key)return pages;
  buildTokens();
  /* v123: pack each page by total width budget, not greedy lines.
     Greedy line packing left up to a whole word of slack at every
     line end; the typesetter then spread that slack into the word
     gaps (the ugly stretched justification at large sizes). With a
     page budget the typesetter's DP balances near-target gaps on
     every line. A header costs one full row; every word costs its
     rendered width plus one target gap. The reserve absorbs
     word indivisibility so no row needs to overflow. */
  var rowEm=W/fs,budget=R*rowEm*0.955;
  pages=[];
  var curStart=0,curCost=0,curHeads=0;
  function pushPage(start,end){
   if(end<start)return;
   var first=null;
   for(var k=start;k<=end;k++){if(!tokens[k].head){first=tokens[k];break;}}
   if(!first)first=tokens[start];
   pages.push({start:start,end:end,lines:R,
    s:first.s,i:first.i,printedFirst:tokens[start].printed,
    printedLast:tokens[end].printed,juz:first.juz});
  }
  tokens.forEach(function(t,idx){
   var cost=t.head?rowEm:(t.unit+0.30);
   if(idx>curStart&&curCost+cost>budget){
    /* a header never ends a page: carry trailing headers over */
    var end=idx-1,carryStart=idx;
    while(end>curStart&&tokens[end].head){carryStart=end;end--;}
    pushPage(curStart,end);
    curStart=carryStart;curCost=0;curHeads=0;
    for(var k=curStart;k<idx;k++){
     curCost+=tokens[k].head?rowEm:(tokens[k].unit+0.30);
     if(tokens[k].head)curHeads++;
    }
   }
   curCost+=cost;if(t.head)curHeads++;
  });
  pushPage(curStart,tokens.length-1);
  pagesKey=key;
  return pages;
 }
 function pageOfToken(idx){
  var ps=paginate();if(!ps)return tokens[idx].printed;
  var lo=0,hi=ps.length-1,ans=0;
  while(lo<=hi){var mid=(lo+hi)>>1;
   if(ps[mid].start<=idx){ans=mid;lo=mid+1;}else hi=mid-1;}
  return ans+1;
 }
 window.__totalPages88=function(){
  if((window.__mfsScale88||1)===1)return 604;
  var ps=paginate();return ps?ps.length:604;
 };
 window.__pageOfAyah88=function(s,a){
  buildTokens();
  var idx=ayahToken[s+':'+a];
  if(idx==null)return QURAN[s-1].ayahs[a-1][5];
  if((window.__mfsScale88||1)===1)return tokens[idx].printed;
  return pageOfToken(idx);
 };
 window.__pageOfPrinted88=function(pg){
  buildTokens();
  var f=printedFirstAyah[pg]||{s:1,a:1};
  return window.__pageOfAyah88(f.s,f.a);
 };
 function curInfo(){
  if((window.__mfsScale88||1)===1)
   return {printedFirst:curPage,printedLast:curPage};
  var ps=paginate();if(!ps)return {printedFirst:curPage,printedLast:curPage};
  var pg=Math.max(1,Math.min(ps.length,curPage));
  return ps[pg-1];
 }
 window.__printedPage88=function(){return curInfo().printedFirst};
 window.__printedRange88=function(){
  var c=curInfo();return [c.printedFirst,c.printedLast];};
 window.__markOnPage88=function(mp){
  var c=curInfo();return mp>=c.printedFirst&&mp<=c.printedLast;};
 function printedLabel(c){
  return c.printedFirst===c.printedLast?arNum(c.printedFirst)
   :arNum(c.printedFirst)+'–'+arNum(c.printedLast);
 }
 window.__pageLabel88=function(pg){
  if((window.__mfsScale88||1)===1)return 'صفحة '+pg+' / 604';
  var ps=paginate();if(!ps)return 'صفحة '+pg+' / 604';
  var c=ps[Math.max(1,Math.min(ps.length,pg))-1];
  return 'صفحة '+printedLabel(c)+' / 604';
 };

 /* ---------- page content in reflow mode ---------- */
 window.__content88=function(pg,idPrefix){
  var ps=paginate();if(!ps)return null;
  pg=Math.max(1,Math.min(ps.length,pg));
  var p=ps[pg-1],h='',openKey=null;
  function closeAyah(){if(openKey!==null){h+='</span> ';openKey=null;}}
  for(var k=p.start;k<=p.end;k++){
   var t=tokens[k];
   if(t.head){closeAyah();h+=t.html;continue;}
   var key=t.s+':'+t.i;
   if(key!==openKey){
    closeAyah();openKey=key;
    h+='<span class="ayah"'+(idPrefix?' id="'+idPrefix+t.s+'_'+(t.i+1)+'"':'')
      +' onclick="ayahTap('+t.s+','+t.i+')">';
   }else h+=' ';
   h+=t.prefix+((typeof S!=='undefined'&&S.tj)?t.html:t.plainHtml)+t.suffix;
  }
  closeAyah();
  var surah=QURAN[p.s-1];
  return {h:h,first:[surah,p.i],printedFirst:p.printedFirst,
   printedLast:p.printedLast,
   headLabel:(typeof rubLabel106==='function'?rubLabel106(surah,p.i):''),footLabel:printedLabel(p),
   surahName:surah.name,juz:p.juz};
 };
 window.__underHTML88=function(pg){
  var c=window.__content88(pg,'');if(!c)return null; /* v147: null, never '' - an empty under-page showed the green reader bg mid-flip at non-default sizes */
  return '<div class="mushafpage" data-vpage="'+pg+'"><div class="pghead"><span>'+c.surahName
   +'</span><span>'+c.headLabel+'</span><span>الجزء '+arNum(c.juz)
   +'</span></div><div class="ubody">'+c.h+'</div>'
   +'<div class="pgfoot"><span>'+c.footLabel+'</span></div></div>';
 };
 /* main horizontal page render in reflow mode (called from renderPage) */
 window.__renderReflow88=function(){
  if((window.__mfsScale88||1)===1)return false;
  var c=window.__content88(curPage,'ay');if(!c)return false;
  var $=function(id){return document.getElementById(id)};
  $('rBody').innerHTML=c.h;
  cur=c.first[0].n;
  if($('rTitle'))$('rTitle').textContent='';
  if($('rMeta'))$('rMeta').textContent='';
  $('pgSurah').textContent=c.surahName;
  $('pgJuz').textContent='الجزء '+arNum(c.juz);
  $('pgPage').textContent=c.headLabel;
  S.bookmark={s:c.first[0].n,a:c.first[1]+1,page:c.printedFirst,ts:Date.now()};
  save();if(typeof drawMark==='function')drawMark();
  if($('pgNum'))$('pgNum').textContent=window.__pageLabel88(curPage);
  $('pgFoot').innerHTML='<span>'+c.footLabel+'</span>';
  if($('pgProg'))$('pgProg').style.width=(c.printedFirst/604*100)+'%';
  $('mPage').classList.remove('opening');
  var lg=$('legend');
  if(lg){lg.classList.toggle('hidden',!S.tj);
   lg.innerHTML=S.tj?'<b>أحكام التجويد:</b>'+Object.keys(TJN).map(function(k){
    return '<span style="background:'+TJ[k]+'">'+TJN[k]+'</span>'}).join(''):'';}
  var rib=$('markRibbon');
  if(rib)rib.classList.toggle('hidden',
   !(Array.isArray(S.marks)&&S.marks.some(function(m){
     return window.__markOnPage88(m.page);})));
  var mp=$('mPage');mp.classList.remove('slideL','slideR');void mp.offsetWidth;
  if(typeof slideDir!=='undefined'&&slideDir)mp.classList.add(slideDir);
  try{slideDir='';}catch(e){}
  if(window.fitMushaf)requestAnimationFrame(function(){fitMushaf(false)});
  return true;
 };

 /* ---------- applying a new scale, keeping the reader's place ---------- */
 function anchorToken(){
  buildTokens();
  if((window.__mfsScale88||1)===1){
   var f=printedFirstAyah[Math.max(1,Math.min(604,curPage))]||{s:1,a:1};
   return ayahToken[f.s+':'+f.a]||0;
  }
  var ps=paginate();
  if(!ps)return 0;
  return ps[Math.max(1,Math.min(ps.length,curPage))-1].start;
 }
 window.__applyScale88=function(newScale,announce){
  newScale=Math.max(0.65,Math.min(1.35,Math.round(newScale*20)/20));
  if(Math.abs(newScale-1)<0.026)newScale=1;
  var anchor=anchorToken();
  window.__mfsScale88=newScale;scale=newScale;
  if(typeof S!=='undefined'){S.mfsScale88=newScale;save();}
  pages=null;pagesKey='';
  curPage=tokens[anchor].printed; /* v127: same printed page at every size */
  var r=document.getElementById('rBody');
  if(r)delete r.dataset.mgridKey;
  if(typeof renderPage==='function')renderPage();
  syncSlider88();
  if(announce&&typeof toast==='function')
   toast(newScale===1?'حجم الخط: default — صفحات وسطور المصحف المطبوع كما هي'
    :'حجم الخط '+(newScale<1?'أصغر':'أكبر')+' — نفس الصفحات والسطور الرسمية، الخط فقط يكبر أو يصغر');
 };

 /* ---------- settings slider with a marked default ---------- */
 function scaleLabel(sc){
  if(sc===1)return 'default';
  return (sc<1?'أصغر ':'أكبر ')+Math.round(sc*100)+'٪';
 }
 function syncSlider88(){
  var inp=document.getElementById('mfsRange88');
  if(inp)inp.value=Math.round((window.__mfsScale88||1)*100);
  var lab=document.getElementById('mfsVal88');
  if(lab)lab.textContent=scaleLabel(window.__mfsScale88||1);
 }
 var applyTimer=null;
 function buildSlider88(){
  var settings=document.getElementById('pg-settings');
  if(!settings||document.getElementById('mfsCard88'))return;
  var card=document.createElement('div');
  card.className='card';card.id='mfsCard88';
  card.innerHTML='<h2>📖 حجم خط المصحف</h2>'
   +'<p class="mut">العلامة في المنتصف هي <b>default</b>: الحجم الطبيعي، والصفحة بسطورها الخمسة عشر كما في مصحف المدينة المطبوع — نفس الكلمة في نفس المكان في كل صفحة. التكبير والتصغير يغيّران حجم الخط فقط، وترتيب السطور الرسمي لا يتغير أبدًا.</p>'
   +'<div class="setrow"><b>المستوى</b><b id="mfsVal88">default</b></div>'
   +'<div dir="ltr" style="position:relative;padding:14px 2px 2px">'
   +'<div style="position:absolute;left:50%;top:2px;transform:translateX(-50%);text-align:center;font-size:13px;font-weight:800;color:#c9ae76">default<br>▼</div>'
   +'<input id="mfsRange88" type="range" min="65" max="135" step="5" value="100" '
   +'style="width:100%;margin-top:22px" aria-label="تكبير وتصغير خط المصحف">'
   +'<div style="display:flex;justify-content:space-between" class="mut"><span>أصغر</span><span>أكبر</span></div></div>'
   +'<button class="gold" id="mfsDefault88" style="width:100%">العودة إلى default</button>';
  /* v90: program-font slider removed; only mushaf default slider remains */
  var cards=settings.querySelectorAll(':scope > .card');
  if(cards.length>1)settings.insertBefore(card,cards[1].nextSibling);
  else settings.appendChild(card);
  var inp=card.querySelector('#mfsRange88');
  inp.addEventListener('input',function(){
   var v=+inp.value/100;
   var lab=document.getElementById('mfsVal88');
   if(lab)lab.textContent=scaleLabel(Math.abs(v-1)<0.026?1:v);
   clearTimeout(applyTimer);
   applyTimer=setTimeout(function(){window.__applyScale88(v,false)},280);
  });
  inp.addEventListener('change',function(){
   clearTimeout(applyTimer);window.__applyScale88(+inp.value/100,true);});
  card.querySelector('#mfsDefault88').addEventListener('click',function(){
   window.__applyScale88(1,true);});
  syncSlider88();
 }

 /* ---------- tajweed restored (v89): drawer toggle + legend,
    settings capsule - as before the Aa menu existed ---------- */
 function drawDrawerTj88(){
  var st=document.getElementById('tjStateD');
  if(st)st.textContent=(typeof S!=='undefined'&&S.tj)?'مفعّل':'مغلق';
  var lg=document.getElementById('tjLegendD');if(!lg)return;
  if(!(typeof S!=='undefined'&&S.tj)){lg.innerHTML='';return;}
  var light={h:1,c:1,i:1,o:1,s:1};
  lg.innerHTML='<div class="tjhead">شرح أحكام التجويد</div>'
   +Object.keys(TJN).map(function(k){
     return '<span style="background:'+TJ[k]+(light[k]?';color:#1d1605;text-shadow:none':'')+'">'
      +TJN[k]+'</span>'}).join('');
 }
 function tajweedOnlyAa88(){
  /* v89: nothing is removed - the drawer toggle, its legend and
     the settings capsule all stay; just keep them in sync. */
  window.drawDrawerTj=drawDrawerTj88;
  drawDrawerTj88();
  if(window.syncTajweed82)syncTajweed82();
  document.querySelectorAll('button').forEach(function(b){
   var oc=b.getAttribute('onclick')||'';
   if(oc.indexOf('toggleTajweed')>=0&&!b.dataset.v89){b.dataset.v89='1';
    b.addEventListener('click',function(){setTimeout(function(){
     drawDrawerTj88();if(window.syncTajweed82)syncTajweed82();},30)});}
  });
 }

 /* ---------- bell: read on open, swipe one away, clear all stays ---------- */
 function notifList88(){
  var list=[];
  try{
   if(window.Android&&Android.getNotificationLog){
    var parsed=JSON.parse(Android.getNotificationLog()||'[]');
    if(Array.isArray(parsed))list=parsed;
   }
  }catch(e){}
  try{
   var local=JSON.parse(localStorage.getItem('bayanNotifications')||'[]');
   if(Array.isArray(local))list=list.concat(local);
  }catch(e){}
  var seen={};
  list=list.filter(function(x){if(!x)return false;
   var k=(x.ts||'')+'|'+(x.title||'')+'|'+(x.body||'');
   if(seen[k])return false;seen[k]=1;return true;});
  list.sort(function(a,b){return (b.ts||0)-(a.ts||0)});
  return list.slice(0,200);
 }
 function unread88(list){
  var at=(typeof S!=='undefined'&&+S.notifReadAt88)||0;
  return list.filter(function(x){return (+x.ts||0)>at}).length;
 }
 function refreshBell88(){
  var n=unread88(notifList88()),b=document.getElementById('bellBadge');
  if(b){b.textContent=n>99?'99+':String(n);b.classList.toggle('hidden',n===0);}
 }
 function deleteNotif88(x){
  try{
   if(window.Android&&Android.deleteNotificationLogEntry)
    Android.deleteNotificationLogEntry(String(x.ts||0),x.title||'',x.body||'');
  }catch(e){}
  try{
   var local=JSON.parse(localStorage.getItem('bayanNotifications')||'[]');
   if(Array.isArray(local)){
    local=local.filter(function(y){
     return !((y.ts||0)===(x.ts||0)&&(y.title||'')===(x.title||'')
      &&(y.body||'')===(x.body||''));});
    localStorage.setItem('bayanNotifications',JSON.stringify(local));
   }
  }catch(e){}
 }
 function openNotifications88(){
  var list=notifList88();
  /* opening the list marks everything read: badge disappears */
  if(typeof S!=='undefined'){
   S.notifReadAt88=list.length?Math.max.apply(null,list.map(function(x){return +x.ts||0})):Date.now();
   save();
  }
  refreshBell88();
  var h='<h2>🔔 التنبيهات</h2>';
  if(!list.length)
   h+='<p class="big">لا توجد تنبيهات مسجلة بعد.</p><p class="mut">من الآن، كل تنبيه يرسله التطبيق — هل صليت، فوات الورد والأذكار والعادات، الأذان، ومنبه الفجر — سيظهر هنا بوقته ونصه.</p>';
  else{
   h+='<p class="mut">اسحب أي تنبيه على الجنب لمسحه وحده.</p>'
    +list.map(function(x,idx){
      var when=x.ts?new Date(x.ts).toLocaleString('ar-EG',
       {dateStyle:'medium',timeStyle:'short'}):'';
      return '<div class="notifwrap88" data-idx="'+idx+'">'
       +'<div class="notifdel88">🗑 مسح</div>'
       +'<div class="notifitem notifslide88"><b>'+esc(x.title||'تنبيه')
       +'</b><p>'+esc(x.body||'')+'</p><small>'+esc(when)+'</small></div></div>';
     }).join('')
    +'<button class="ghost" style="width:100%;margin-top:14px" '
    +'onclick="clearNotifications81()">مسح كل التنبيهات</button>';
  }
  if(typeof openModal==='function')openModal(h);
  else{var m=document.getElementById('modal'),mb=document.getElementById('modalBody');
   if(m&&mb){mb.innerHTML=h;m.classList.remove('hidden');}}
  /* swipe sideways to delete one */
  document.querySelectorAll('.notifwrap88').forEach(function(wrap){
   var item=wrap.querySelector('.notifslide88');
   var startX=null,dx=0;
   item.style.touchAction='pan-y';
   item.addEventListener('pointerdown',function(e){
    startX=e.clientX;dx=0;item.style.transition='none';
    try{item.setPointerCapture(e.pointerId)}catch(err){}
   });
   item.addEventListener('pointermove',function(e){
    if(startX===null)return;
    dx=e.clientX-startX;
    item.style.transform='translateX('+dx+'px)';
   });
   function end(){
    if(startX===null)return;
    var gone=Math.abs(dx)>90;startX=null;
    item.style.transition='transform .25s ease,opacity .25s ease,height .25s ease';
    if(gone){
     var x=list[+wrap.dataset.idx];
     item.style.transform='translateX('+(dx>0?110:-110)+'%)';
     item.style.opacity='0';
     setTimeout(function(){
      deleteNotif88(x);refreshBell88();
      wrap.style.height=wrap.offsetHeight+'px';
      requestAnimationFrame(function(){wrap.style.height='0px';wrap.style.opacity='0'});
      setTimeout(function(){
       wrap.remove();
       if(!document.querySelector('.notifwrap88'))openNotifications88();
      },260);
      if(typeof toast==='function')toast('مُسح التنبيه');
     },240);
    }else{
     item.style.transform='translateX(0px)';
    }
    dx=0;
   }
   item.addEventListener('pointerup',end);
   item.addEventListener('pointercancel',end);
  });
 }
 function bell88(){
  var st=document.createElement('style');
  st.textContent='.notifwrap88{position:relative;overflow:hidden;transition:height .25s ease,opacity .25s ease}'
   +'.notifdel88{position:absolute;inset:0;background:#b91c1c;color:#fff;'
   +'display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px}'
   +'.notifslide88{position:relative;background:var(--card,#171716);cursor:grab;user-select:none;-webkit-user-select:none}';
  document.head.appendChild(st);
  window.refreshBell81=refreshBell88;
  window.openNotifications81=openNotifications88;
  var prevClear=window.clearNotifications81;
  window.clearNotifications81=function(){
   try{localStorage.removeItem('bayanNotifications')}catch(e){}
   try{if(window.Android&&Android.clearNotificationLog)Android.clearNotificationLog()}catch(e){}
   if(typeof S!=='undefined'){S.notifReadAt88=Date.now();save();}
   refreshBell88();openNotifications88();
   if(typeof toast==='function')toast('مُسحت التنبيهات المسجلة');
  };
  refreshBell88();
  setInterval(refreshBell88,15000);
 }

 /* ---------- init ---------- */
 function init88(){
  if(typeof document==='undefined'||!document.getElementById('pg-settings'))return;
  buildSlider88();
  tajweedOnlyAa88();
  bell88();
  if(scale!==1&&typeof renderPage==='function')renderPage(); /* v127: printed page kept */
  /* v123: if tokens were measured before the mushaf font arrived
     (app reopened at a zoom size), pagination used fallback-font
     widths forever. Rebuild once fonts are ready, keeping place. */
  if(document.fonts&&document.fonts.ready){
   document.fonts.ready.then(function(){
    tokens=null;pages=null;pagesKey='';
    buildTokens();
    var rF=document.getElementById('rBody');
    if(rF)delete rF.dataset.mgridKey;
    if(typeof renderPage==='function'
     &&!document.getElementById('pg-reader').classList.contains('hidden'))
     renderPage();
   });
  }
  var lastW=window.innerWidth,rt=null;
  window.addEventListener('resize',function(){
   if(Math.abs((window.innerWidth||0)-lastW)<=2)return;
   lastW=window.innerWidth;
   if((window.__mfsScale88||1)===1)return;
   clearTimeout(rt);
   rt=setTimeout(function(){
    pages=null;pagesKey='';
    if(typeof renderPage==='function'
     &&!document.getElementById('pg-reader').classList.contains('hidden'))
     renderPage();
   },250);
  });
 }
 window.__reflowTest88={buildTokens:buildTokens,paginate:paginate,
  tokens:function(){return tokens},pages:function(){return pages},
  setScale:function(sc){window.__mfsScale88=sc;pages=null;pagesKey='';}};
 if(typeof document!=='undefined'&&document.getElementById
    &&document.getElementById('pg-settings'))init88();
})();
