/* 99-app.js — boot: prefs, progress, shell wiring, first screen. */
(function(CAL){
'use strict';
var h = CAL.h, shell = CAL.shell;

CAL.vars.app = h.$('app');

h.loadPrefs();      /* sound / calm / language / profile / teacher unlock */
h.loadState();      /* stars, lesson progress, days-played counter, store */
CAL.store.apply();  /* bought theme before body paints */
shell.updateBar();
shell.wire();
CAL.topics.render();   /* first screen: pick a topic */

/* Phones block sound until a tap has actually made noise. Keep probing on
   the first few gestures (iOS remembers one success for the whole session),
   then stop. Chrome is happy either way; this is what makes Safari, Firefox
   and in-app browsers on phones produce sound at all. */
var gestures = ['pointerdown', 'touchend', 'keydown'];
function unlockAudio(){
  if (h.unlockAudio()) gestures.forEach(function(ev){ window.removeEventListener(ev, unlockAudio); });
}
gestures.forEach(function(ev){ window.addEventListener(ev, unlockAudio, {passive:true}); });
})(window.CAL);
