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
shell.go('learn');

/* Browsers may block speech before the first tap — prime it on first interaction. */
window.addEventListener('pointerdown', unlockAudio);
window.addEventListener('keydown', unlockAudio);
function unlockAudio(){
  try {
    if ('speechSynthesis' in window && window.speechSynthesis.getVoices) window.speechSynthesis.getVoices();
  } catch(e){}
  window.removeEventListener('pointerdown', unlockAudio);
  window.removeEventListener('keydown', unlockAudio);
}
})(window.CAL);
