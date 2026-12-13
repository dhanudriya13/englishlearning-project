/* 08-rewards.js — the sticker book: one sticker per lesson, gold after
   3 plays. Stickers are never taken away. */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, shell = CAL.shell;
var rewards = CAL.rewards = {};

rewards.render = function(){
  shell.updateBar();
  var won = D.ORDER.filter(h.lessonDone).length;
  var gold = D.ORDER.filter(h.isGold).length;

  var cards = D.ORDER.map(function(id){
    var L = D.LESSONS[id], nm = h.lessonName(id);
    var got = h.lessonDone(id), isGold = h.isGold(id);
    var plays = h.playsOf(id);
    var x = got ? (isGold ? CAL.ico('star',16,true) : CAL.ico('check',16,true))
                : '<span class="st-empty">'+h.esc(h.t('stickerEmpty'))+'</span>';
    var aria = nm + (isGold ? ' — golden' : got ? ' — earned, play '+plays+' of '+D.GOLD_AT+' for gold' : ' — not earned yet');
    return '<div class="stcard'+(got?' won':'')+(isGold?' gold':'')+'" role="img" aria-label="'+h.esc(aria)+'">'
      + '<span class="sx" aria-hidden="true">'+x+'</span>'
      + '<span class="sic">'+(got ? CAL.ico(L.ico, 56, true) : CAL.ico('lock', 34, true))+'</span>'
      + '<span class="snm">'+h.esc(nm)+'</span>'
      + '</div>';
  }).join('');

  var allGold = gold === D.ORDER.length;
  var msg = won === D.ORDER.length
    ? '<div class="progress-note" style="background:var(--gold-t)">'+CAL.mascot(allGold?'streak':'encourage',44,'')+' '
      + h.esc(h.tf('champion',{b:D.ORDER.length}))
      + (allGold ? ' ' + h.esc(h.t('allGold')) : '') + '</div>'
    : '';

  h.$('app').innerHTML =
      '<section class="screen">'
    + '<div class="home-head"><div class="txt">'
    +   '<h1 id="pageTitle" tabindex="-1">'+CAL.ico('star',30,true)+' '+h.esc(h.t('tabStickers'))+'</h1>'
    +   '<p class="tagline">'+h.esc(h.t('stickersIntro'))+'</p></div>'
    +   CAL.mascot('encourage',152,'Cali')
    + '</div>'
    + '<div class="progress-note">'+CAL.ico('gift',22,true)+' '+h.esc(h.tf('bookOf',{a:won,b:D.ORDER.length}))
    +   (gold?' &nbsp;·&nbsp; '+CAL.ico('star',20,true)+' '+gold:'')+'</div>'
    + msg
    + '<div class="stgrid">'+cards+'</div>'
    + '</section>';
};
})(window.CAL);
