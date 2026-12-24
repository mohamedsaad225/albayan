/* AlBayan v147 (2026-12-22, Mohamed: green screen on flip still
   there in v146):
   ROOT CAUSE (reproduced in simulation before fixing): the v146
   clone fix addressed the edge-tap clone, but Mohamed flips by
   dragging. In the drag roll, the landing page is the joined
   under-page (#rollUnder) built by pageHTML(). Since v127
   paginate() returns null at every size, __underHTML88 returned
   '' and pageHTML returned that empty string whenever the mushaf
   font size was not default - so during the drag/settle at any
   enlarged or shrunk size the landing page was blank and
   transparent, the green #pg-reader gradient showed through
   exactly where the page slid away ("the page I flip to is all
   green for a moment, then the Quran comes back"), and the
   settled render restored the text. At default size pageHTML
   built the real page, so flipping was fine - matching his
   report exactly. Measured pre-fix: under-page innerHTML length
   1996 at scale 1, 0 at 1.35 and 0 at 0.8.
   FIX: pageHTML now falls through to the real printed-page
   builder when the reflow builder has nothing (index.html,
   same guard pageData already had), __underHTML88 returns null
   never '', and as belt-and-braces the reader background itself
   becomes the page background in both modes, so no exposed
   strip during any flip/drag/edge-resistance can ever be green. */
(function(){
'use strict';
var css=document.createElement('style');css.id='v147css';css.textContent=[
/* reader backdrop = page backdrop: an exposed strip mid-flip,
   at the first/last page edge resistance, or between joined
   pages is page-coloured, never the old green gradient */
"#pg-reader{background:radial-gradient(120% 90% at 50% 0%,#faf5e9 0%,#f7f0de 55%,#efe5cf 100%)!important}",
"body.dark #pg-reader{background:radial-gradient(120% 90% at 50% 0%,#173a2b 0%,#102a20 55%,#0b2017 100%)!important}"
].join('\n');
(document.body||document.head).appendChild(css);
window.__v147={version:147};
if(window.__v146)window.__v146.version=147;
if(window.__v140)window.__v140.version=147;
})();
