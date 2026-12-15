/* 13-topics.js — the topic picker: the very first screen on every load.
   The child picks a topic, then the app continues into Learn / Quiz as
   before. Only one topic ("My Calendar") is real today; the rest are gentle
   "coming soon" placeholders that never feel like an error. */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, shell = CAL.shell;
var topics = CAL.topics = {};

/* "{Topic} · Topics" chip shown at the top of Learn + Quiz — one tap back
   to the picker. Re-rendered in the right language by each screen. */
topics.chip = function(){
  return '<button class="chip topic-chip" id="pickChip" type="button" aria-label="'+h.esc(h.t('changeTopic'))+'">'
    + CAL.ico('book', 20, true)
    + '<span class="ct">'+h.esc(h.topicName())+' · '+h.esc(h.t('topics'))+'</span>'
    + '</button>';
};

topics.render = function(){
  document.body.classList.add('picking');          /* hide tab bar + sidebar */
  shell.updateBar();

  var cards = D.TOPICS.map(function(t){
    /* each tile wears its own colour (the deep shade of its first card set) */
    var tileColor = D.PASTEL_DEEP[(t.coff || 0) % D.PASTEL_DEEP.length];
    var label = '<span class="lico">'+CAL.ico(t.ico, 46, true)+'</span>'
      + '<span class="lnm">'+h.esc(t.nm[CAL.ui.lang])+'</span>'
      + '<span class="ldsc">'+h.esc(t.dsc[CAL.ui.lang])+'</span>';
    if (t.soon){
      return '<button class="ttile soon" type="button" data-topic="'+t.id+'" aria-disabled="true">'
        + label + '<span class="soon-pill">'+h.esc(h.t('soonLbl'))+'</span></button>';
    }
    return '<button class="ttile '+t.hue+'" style="background:'+tileColor+'" type="button" data-topic="'+t.id+'">'
      + label + '</button>';
  }).join('');

  h.$('app').innerHTML =
      '<section class="screen">'
    + '<div class="home-head"><div class="txt">'
    +   '<h1 id="pageTitle" tabindex="-1">'+h.esc(h.t('pickTitle'))+'</h1>'
    +   '<p class="tagline">'+h.esc(h.t('pickNote'))+'</p></div>'
    +   CAL.mascot('hello', 168, 'Cali')
    + '</div>'
    + '<div class="pick-grid">'+cards+'</div>'
    + '</section>';

  CAL.vars.app.querySelectorAll('[data-topic]').forEach(function(b){
    b.addEventListener('click', function(){
      var id = b.getAttribute('data-topic');
      var t = h.topicById(id);
      if (!t || t.soon){
        shell.toast(h.t('soonTip'));
        CAL.sfx.tap();
        return;
      }
      CAL.sfx.select();
      CAL.ui.topic = id;
      h.savePrefs();
      shell.go('learn');
    });
  });

  if (h.$('pageTitle')) h.$('pageTitle').focus({preventScroll:true});
};

/* one delegated listener for the "{Topic} · Topics" chips (Learn + Quiz) */
document.addEventListener('click', function(e){
  var el = e.target;
  while (el && el !== document){
    if (el.id === 'pickChip'){ CAL.sfx.tap(); topics.render(); return; }
    el = el.parentNode;
  }
});

})(window.CAL);