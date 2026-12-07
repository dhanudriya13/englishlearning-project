/* 08-app.js — top bar wiring + init */
(function(CAL){
'use strict';
var h = CAL.h, S = CAL.screens;

CAL.vars.app = h.$('app');

h.$('navMap').addEventListener('click', function(){ S.renderHome(); });
h.$('navSound').addEventListener('click', function(){
  CAL.ui.sound = !CAL.ui.sound;
  if (!CAL.ui.sound){
    h.stopSpeech();                    /* turning sound off stops speech immediately */
    CAL.fx.clearAll();                 /* and the celebrations go quiet too */
  }
  h.savePrefs(); h.updateBar();
});
h.$('navCalm').addEventListener('click', function(){
  CAL.ui.calm = !CAL.ui.calm;
  document.body.classList.toggle('calm', CAL.ui.calm);
  if (CAL.ui.calm) CAL.fx.clearAll();  /* calm mode disables the animations */
  h.savePrefs(); h.updateBar();
});
h.$('navLang').addEventListener('click', function(){
  CAL.ui.lang = CAL.ui.lang === 0 ? 1 : 0;
  h.savePrefs(); h.updateBar();
  h.rerender();
});
window.addEventListener('keydown', function(e){
  if (e.key === 'Escape') S.renderHome();
});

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

/* ---------- init ---------- */
h.loadPrefs();
h.loadState();
h.updateBar();
S.renderHome();

})(window.CAL);
