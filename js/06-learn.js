/* 05-learn.js — lesson card viewer (one card per screen, no scoring) */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, S = CAL.screens;

S.openLesson = function(id){
  CAL.vars.learn = {id:id, card:0};
  CAL.vars.current = {name:'learn'};
  S.renderLesson(true);
};

S.renderLesson = function(autoSpeak){
  CAL.vars.current.name = 'learn';
  var learn = CAL.vars.learn;
  var L = D.LESSONS[learn.id];
  var c = L.cards[learn.card];
  var last = learn.card === L.cards.length - 1;
  var sub = c.sub ? '<p class="sub">'+h.esc(c.sub)+'</p>' : '';
  var isNum = typeof c.pic === 'string' && /^\d/.test(c.pic);
  var picHtml = isNum
    ? '<span class="cardpic num">'+h.esc(c.pic)+'</span>'
    : '<span class="cardpic">'+CAL.ico(c.pic, 84)+'</span>';
  var endButtons = last
    ? '<button class="btn" id="againBtn" type="button">'+h.esc(h.t('learnagain'))+'</button>'
    + '<button class="btn primary" id="playBtn" type="button">'+h.esc(h.t('playgame'))+'</button>'
    : '<button class="btn primary" id="nextBtn" type="button">'+h.esc(h.t('next'))+'</button>';

  h.render(
    '<section class="screen">'
    + '<h1 id="pageTitle" tabindex="-1"><span class="hico">'+CAL.ico(L.ico, 34,true)+'</span> '+h.esc(L.name)+'</h1>'
    + '<p class="progress">'+h.esc(h.tf('cardOf',{a:learn.card+1,b:L.cards.length}))+'</p>'
    + '<div class="card pop" style="--hue:'+L.hue+'">'
    +   '<div class="band">'+picHtml+'</div>'
    +   '<div class="word">'+h.esc(c.big)+'</div>' + sub
    +   '<p class="sent">'+h.esc(c.sent)+'</p>'
    + '</div>'
    + '<div class="row center">'
    +   '<button class="btn" id="backBtn" type="button" '+(learn.card===0?'disabled':'')+'>'+h.esc(h.t('back'))+'</button>'
    +   '<button class="btn" id="hearBtn" type="button">'+h.esc(h.t('hear'))+'</button>'
    +   endButtons
    + '</div>'
    + '</section>', 'pageTitle');

  h.$('hearBtn').addEventListener('click', function(){ h.speak(c.say); });
  var bb = h.$('backBtn');
  if (bb) bb.addEventListener('click', function(){ if (learn.card>0){ learn.card--; S.renderLesson(true); } });
  if (last){
    h.$('againBtn').addEventListener('click', function(){ learn.card = 0; S.renderLesson(true); });
    h.$('playBtn').addEventListener('click', function(){ S.startGame(L.game); });
  } else {
    h.$('nextBtn').addEventListener('click', function(){ learn.card++; S.renderLesson(true); });
  }
  if (autoSpeak) h.speak(c.say);
};

})(window.CAL);
