/* 11-learn.js — Learn tab: calm study material (PRD §4.3 "Learn first, then play").
   One card per screen: picture, big word, sentence, Hear it, Back/Next.
   No stars, no scoring, no locks. The last card of a topic offers the quiz. */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, shell = CAL.shell;
var learn = CAL.learn = {};

var view = { topic:null, card:0 };
learn.view = view;

/* ---------- topic list ---------- */
learn.render = function(){
  view.topic = null;
  shell.updateBar();
  var tiles = h.topicCards().map(function(t){
    /* each topic tile wears its own colour (the deep shade of its first card) */
    var tileColor = D.PASTEL_DEEP[(t.coff||0) % D.PASTEL_DEEP.length];
    return '<button class="ltile '+t.hue+'" style="background:'+tileColor+'" type="button" data-topic="'+t.id+'">'
      + '<span class="lico">'+CAL.ico(t.ico, 46, true)+'</span>'
      + '<span class="lnm">'+h.esc(t.nm[CAL.ui.lang])+'</span>'
      + '<span class="ldsc">'+h.esc(h.tf('nCards',{a:t.cards.length}))+'</span>'
      + '</button>';
  }).join('');

  h.$('app').innerHTML =
      '<section class="screen">'
    + '<div class="topic-bar">'+CAL.topics.chip()+'</div>'
    + '<div class="home-head"><div class="txt">'
    +   '<h1 id="pageTitle" tabindex="-1">'+CAL.ico('book',30,true)+' '+h.esc(h.t('tabLearn'))+'</h1>'
    +   '<p class="tagline">'+h.esc(h.t('learnNote'))+'</p></div>'
    +   CAL.mascot('think', 152, 'Cali')
    + '</div>'
    + '<div class="learn-grid">'+tiles+'</div>'
    + '</section>';

  CAL.vars.app.querySelectorAll('[data-topic]').forEach(function(b){
    b.addEventListener('click', function(){
      CAL.sfx.select();
      learn.open(b.getAttribute('data-topic'));
    });
  });
};

/* ---------- card viewer ---------- */
learn.open = function(id){
  view.topic = id; view.card = 0;
  learn.renderCard(true);
};

learn.renderCard = function(autoSpeak){
  var t = null;
  D.CARD_TOPICS.forEach(function(x){ if (x.id===view.topic) t = x; });
  if (!t){ learn.render(); return; }
  var c = t.cards[view.card];
  var last = view.card === t.cards.length - 1;
  /* the toggle only governs translation lines ("Bahasa: …");
     content lines like the in/on rules are always visible */
  var isTr  = c.sub && /^Bahasa:/.test(c.sub);
  var sub   = c.letter && c.phon
    ? '<p class="sub letterphon"><span class="ipapill">'+h.esc(c.phon)+'</span><span class="objword">'+h.esc(c.word)+'</span></p>'
    : (c.sub && (!isTr || CAL.ui.showTr)) ? '<p class="sub">'+h.esc(c.sub)+'</p>' : '';
  var hasTr = t.cards.some(function(x){ return /^Bahasa:/.test(x.sub || ''); });
  var trBtn = hasTr
    ? '<button class="chip trbtn" id="trBtn" type="button" aria-pressed="'+CAL.ui.showTr+'" '
      + 'aria-label="'+h.esc(CAL.ui.showTr ? h.t('trOn') : h.t('trOff'))+'">'
      + CAL.ico(CAL.ui.showTr ? 'eye' : 'eye-off', 22, true)
      + '<span class="ct">'+h.esc(CAL.ui.showTr ? h.t('trOn') : h.t('trOff'))+'</span></button>'
    : '';
  var isNum = typeof c.pic === 'string' && /^\d/.test(c.pic);
  var isBunnyNum = isNum && c.n >= 1 && c.n <= 10;   /* 1-10 use the bunny photo sheet */
  /* every card gets its own colour + its own picture: the whole card is
     tinted its pastel (no more white cards), its band wears the deeper shade;
     numbers live in a shape, days/months/rules sit on a coloured disc */
  var colorIdx = (view.card + (t.coff||0)) % D.PASTELS.length;
  var color = D.PASTELS[colorIdx];
  var deep  = D.PASTEL_DEEP[colorIdx];
  var photo = c.photo;
  var picHtml = c.letter
    ? (c.img
        ? '<span class="cardpic realpic"><img src="'+h.esc(c.img)+'" alt="'+h.esc(c.word)+'" loading="eager" decoding="async"></span>'
        : '<span class="cardpic letterpic" role="img" aria-label="'+h.esc(c.letter)+'">'+h.esc(c.letter)+'</span>')
    : isBunnyNum
    ? CAL.numPhoto(c.n, 'cardpic numphoto', D.oForm(c.n))
    : isNum
      ? '<span class="cardpic">'+CAL.numBadge(c.shape||0, c.n, D.oSuffix(c.n), 164, color)+'</span>'
      : photo
        ? (function(p){
            var style, cls = 'cardpic numphoto';
            if (p.band) {
              /* sprite is a row of cells; `band` trims the empty margins so each
                 card frames just its own bunny + label, undistorted. */
              var rh = p.band[1] - p.band[0];
              var k  = p.h / rh;                                  /* scale factor  */
              var x  = p.cols > 1 ? (p.i * 100 / (p.cols - 1)) : 0;
              var y  = 100 * (p.band[0] / p.h) * k / (k - 1);
              style = 'background-position:'+x.toFixed(3)+'% '+y.toFixed(3)+'%;'
                    + 'background-size:'+(p.cols*100)+'% '+(k*100).toFixed(2)+'%;';
              cls += ' cell';
            } else if (p.full) {
              style = 'background-size:100% 100%;background-position:0% 0%;';
              cls += ' wide';
            } else {
              var col = (p.i % p.cols) * (100 / Math.max(1, p.cols - 1));
              var row = Math.floor(p.i / p.cols) * (100 / Math.max(1, (p.rows||1) - 1));
              style = 'background-position:'+col+'% '+row+'%;background-size:'+(p.cols*100)+'% '+((p.rows||1)*100)+'%;';
            }
            return '<span class="'+cls+'" role="img" aria-label="'+h.esc(c.big)+'"'
              + ' style="background-image:url(\''+p.src+'\');'+style+'"></span>';
          })(photo)
        : '<span class="cardpic picdot" style="--pb:'+color+'">'+CAL.ico(c.pic, 120)+'</span>';

  var endBtns = last
    ? '<button class="btn" id="againBtn" type="button">'+CAL.ico('retry',22,true)+' '+h.esc(h.t('learnAgain'))+'</button>'
      + '<button class="btn primary" id="quizBtn" type="button">'+CAL.ico('star',22,true)+' '+h.esc(h.t('tryQuiz'))+'</button>'
    : '<button class="btn primary" id="nextBtn" type="button">'+h.esc(h.t('next'))+'</button>';

  h.$('app').innerHTML =
      '<section class="screen '+t.hue+'">'
    + '<div class="learnbar">'
    +   '<button class="chip" id="topicsBtn" type="button" aria-label="'+h.esc(h.t('home'))+'">'+CAL.ico('home',20,true)+'<span class="ct">'+h.esc(h.t('home'))+'</span></button>'
    +   '<span class="lq">'+h.esc(t.nm[CAL.ui.lang])+'</span>'
    +   trBtn
    + '</div>'
    + '<p class="progress" id="pageTitle" tabindex="-1">'+h.esc(h.tf('cardOf',{a:view.card+1,b:t.cards.length}))+'</p>'
    + '<div class="card pop'+(c.letter ? ' card-letter' : '')+'" style="background:'+color+'">'
    +   '<div class="band" style="background:'+deep+'">'+picHtml+'</div>'
    +   '<div class="word">'+h.esc(c.big)+'</div>'+sub
    +   '<p class="sent">'+h.esc(c.sent)+'</p>'
    + '</div>'
    + '<div class="row center">'
    +   '<button class="btn" id="backBtn" type="button"'+(view.card===0?' disabled':'')+'>'+CAL.ico('back',20,true)+' '+h.esc(h.t('back'))+'</button>'
    +   '<button class="btn secondary" id="hearBtn" type="button">'+CAL.ico('speaker',22,true)+' '+h.esc(h.t('hear'))+'</button>'
    +   endBtns
    + '</div>'
    + '</section>';

  h.$('topicsBtn').addEventListener('click', function(){ CAL.sfx.tap(); learn.render(); });
  var trb = h.$('trBtn');
  if (trb) trb.addEventListener('click', function(){
    CAL.ui.showTr = !CAL.ui.showTr;
    h.savePrefs();
    CAL.sfx.select();
    learn.renderCard(false);          /* no re-read when just toggling */
  });
  h.$('hearBtn').addEventListener('click', function(){ h.speak(c.say, 'content'); });
  h.$('backBtn').addEventListener('click', function(){ if (view.card>0){ view.card--; learn.renderCard(true); } });
  if (last){
    h.$('againBtn').addEventListener('click', function(){ view.card = 0; learn.renderCard(true); });
    h.$('quizBtn').addEventListener('click', function(){ CAL.lesson.open(t.quiz); });
  } else {
    h.$('nextBtn').addEventListener('click', function(){ view.card++; learn.renderCard(true); });
  }
  if (autoSpeak) h.speak(c.say, 'content');
  h.preload(t.cards.map(function(x){ return x.say; }));   /* next card is ready instantly */
  h.$('pageTitle') && h.$('pageTitle').focus({preventScroll:true});
};

/* keyboard: Left/Right flip cards while on the Learn tab */
document.addEventListener('keydown', function(e){
  if (CAL.vars.tab !== 'learn' || CAL.lesson.isOpen() || !view.topic) return;
  var t = null;
  D.CARD_TOPICS.forEach(function(x){ if (x.id===view.topic) t = x; });
  if (!t) return;
  if (e.key === 'ArrowRight' && view.card < t.cards.length - 1){
    e.preventDefault(); view.card++; learn.renderCard(true);
  } else if (e.key === 'ArrowLeft' && view.card > 0){
    e.preventDefault(); view.card--; learn.renderCard(true);
  }
});
})(window.CAL);
