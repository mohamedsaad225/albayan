/* AlBayan v163 (2026-12-24): Mohamed said أذكار بعد الصلاة was
   incomplete (it had only 3 slides). Completed from Hisn al-Muslim
   chapter «الأذكار بعد السلام من الصلاة» (items 66-73) plus the
   authenticated «اللهم أعني على ذكرك» (Abu Dawud 1522). Every
   slide carries its source and count. Deliberately NOT included:
   «اللهم أجرني من النار» x7 after Fajr/Maghrib - its hadith is
   graded weak (al-Albani), and doubtful material does not enter.
   The [ثلاثاً] addition to the Mughira tahlil (one Bukhari copy,
   6473) is shadh per al-Albani, so that tahlil is once, as in
   Bukhari 844 / Muslim 593. Mu'awwidhat are once after every
   prayer (Abu Dawud 1523) and three times morning/evening
   (Abu Dawud 5082) - the note says so, counter stays 1 here. */
(function(){
'use strict';
window.__bayanVersion=163;
try{
 var cdDesc=Object.getOwnPropertyDescriptor(Node.prototype,'nodeValue');
 if(cdDesc&&cdDesc.set&&cdDesc.get){
  Object.defineProperty(CharacterData.prototype,'nodeValue',{
   configurable:true,enumerable:cdDesc.enumerable,
   get:function(){return cdDesc.get.call(this)},
   set:function(v){
    if(typeof v==='string'&&/البيان v1\d\d/.test(v)){
     v=v.replace(/البيان v1\d\d/g,'البيان v163');
     if(v===cdDesc.get.call(this))return;
    }
    cdDesc.set.call(this,v);
   }
  });
 }
}catch(e){}
function fixVersionLabels163(){
 try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var n;while((n=w.nextNode())){
   if(/البيان v1\d\d/.test(n.nodeValue)&&
      n.nodeValue.indexOf('البيان v163')<0)
    n.nodeValue=n.nodeValue.replace(/البيان v1\d\d/g,'البيان v163');
  }
 }catch(e){}
}
if(document.readyState==='loading')
 document.addEventListener('DOMContentLoaded',fixVersionLabels163);
else fixVersionLabels163();
[400,1200,2600].forEach(function(ms){setTimeout(fixVersionLabels163,ms)});
['__v162','__v161','__v160','__v159','__v158','__v157','__v156',
 '__v155','__v154','__v153','__v152','__v151','__v150','__v149',
 '__v148','__v147','__v146','__v140'].forEach(function(k){
  if(window[k])window[k].version=163;
 });

/* ---- أذكار بعد الصلاة كاملة: 15 ذكرًا بمصدره وعدده ---- */
try{
AZKAR['بعد الصلاة']=[
['أَسْتَغْفِرُ اللَّهَ','رواه مسلم 591',3],
['اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ','رواه مسلم 591',1],
['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ','متفق عليه: البخاري 844 ومسلم 593',1],
['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، لَا إِلَهَ إِلَّا اللَّهُ، وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لَا إِلَهَ إِلَّا اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ','رواه مسلم 594',1],
['سُبْحَانَ اللَّهِ','رواه مسلم 597',33],
['الْحَمْدُ لِلَّهِ','رواه مسلم 597',33],
['اللَّهُ أَكْبَرُ','رواه مسلم 597 — وفي رواية مسلم 596 أربع وثلاثون تكبيرة',33],
['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ','تمام المائة — رواه مسلم 597',1],
['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ﴾','سورة الإخلاص — مرة بعد كل صلاة، وثلاثًا صباحًا ومساءً: أبو داود 1523 و5082',1],
['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ﴾','سورة الفلق — مرة بعد كل صلاة، وثلاثًا صباحًا ومساءً: أبو داود 1523 و5082',1],
['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ﴾','سورة الناس — مرة بعد كل صلاة، وثلاثًا صباحًا ومساءً: أبو داود 1523 و5082',1],
['أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ، بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ﴾','آية الكرسي — البقرة 255: النسائي في الكبرى 9928 وصححه الألباني',1],
['اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ','رواه أبو داود 1522 والنسائي 1303 — صحيح',1],
['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ','بعد صلاة المغرب والفجر — رواه الترمذي 3474 وأحمد وابن حبان',10],
['اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا','بعد السلام من صلاة الفجر — رواه ابن ماجه 925',1]
];
}catch(e){}

/* old saved progress pointed into the 3-slide list; reset this
   category once so nobody lands mid-list on a different dhikr */
try{
 if(typeof S!=='undefined'&&S&&!S.azProg163){
  S.azProg163=1;
  if(S.azProg)delete S.azProg['بعد الصلاة'];
  if(typeof save==='function')save();
 }
}catch(e){}

/* drawAzkar hides the title line on the Kursi slide (its title
   must start with آية الكرسي for the verse layout), which would
   hide its source; show the source under the head instead */
var prevDraw163=window.drawAzkar;
if(typeof prevDraw163==='function'){
 window.drawAzkar=function(){
  var r=prevDraw163.apply(this,arguments);
  try{
   if(window.__azView!=='home'&&typeof azCat!=='undefined'&&
      azCat==='بعد الصلاة'){
    var box=document.getElementById('azkarBox');
    var page=box&&box.querySelector('.azpage');
    if(page&&!page.querySelector('.azsrc163')){
     var st=(typeof azState==='function')?azState():null;
     var z=st&&AZKAR[azCat][st.i];
     if(z&&z[1]&&z[1].indexOf('الكرسي')>=0){
      var d=document.createElement('div');
      d.className='aztitle azsrc163';
      d.textContent=z[1];
      var head=page.querySelector('.azhead');
      if(head&&head.nextSibling)page.insertBefore(d,head.nextSibling);
      else page.appendChild(d);
     }
    }
   }
  }catch(e){}
  fixVersionLabels163();
  return r;
 };
}

window.__v163={version:163,
 afterPrayer:function(){return (AZKAR['بعد الصلاة']||[]).map(
  function(z){return{text:z[0],source:z[1],count:z[2]}})}};
})();
