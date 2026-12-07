/* 04-home.js — map screen: hero + rank, profiles, tiles, sticker book, reset */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, S = CAL.screens = CAL.screens || {};

S.renderHome = function(keepArmed){
  if (keepArmed !== true) CAL.vars.resetArmed = false;   /* navigation always disarms reset */
  CAL.vars.current = { name:'home' };
  h.updateBar();
  var won = h.wonCount();
  var state = CAL.state;

  var learnTiles = Object.keys(D.LESSONS).map(function(id){
    var L = D.LESSONS[id];
    return '<button class="tile" type="button" data-lesson="'+id+'" style="--hue:'+L.hue+'">'
      + '<span class="ico">'+CAL.ico(L.ico,46,true)+'</span><span class="nm">'+h.esc(L.name)+'</span>'
      + '<span class="dsc">'+h.esc(h.tf('nCards',{a:L.cards.length}))+'</span></button>';
  }).join('');

  var playTiles = D.GAME_INFO.map(function(g){
    var mark = state.done[g.id] ? ' ✅' : '';
    var d = g.intro ? h.tf('storyN',{a:g.q}) : h.tf('nQ',{a:g.q});
    return '<button class="tile" type="button" data-game="'+g.id+'" style="--hue:'+g.hue+'">'
      + '<span class="ico">'+CAL.ico(g.ico,46,true)+'</span><span class="nm">'+h.esc(g.name)+mark+'</span>'
      + '<span class="dsc">'+h.esc(d)+'</span></button>';
  }).join('');
  playTiles += '<button class="tile birthday" type="button" data-birthday="1" style="--hue:var(--yellow)">'
    + '<span class="ico">'+CAL.ico('cake',46,true)+'</span><span class="nm">'+h.t('bdayTitle')+'</span>'
    + '<span class="dsc">'+h.t('bdaySub')+'</span></button>';

  var slots = D.GAME_INFO.map(function(g){
    var got  = !!state.done[g.id];
    var gold = got && h.isGold(g.id);
    var label = g.name + ' sticker ' + (gold ? 'earned, golden' : got ? 'earned' : 'not earned yet');
    return '<div class="slot'+(got?' won':'')+(gold?' gold':'')+'" style="--hue:'+g.hue+'" aria-label="'+h.esc(label)+'">'
         + '<span class="ico">'+(got ? CAL.ico(g.ico,34,true)+(gold?' ✨':'') : '❔')+'</span><span class="nm">'+h.esc(g.name)+'</span></div>';
  }).join('');

  var avatars = D.PROFILES.map(function(p, i){
    var active = i === CAL.ui.profile;
    return '<button class="avatar'+(active?' on':'')+'" type="button" data-prof="'+i+'" '
      + 'aria-pressed="'+active+'"><span class="ico">'+CAL.ico(p.ico,36,true)+'</span><span>'+p.name+'</span>'
      + (active?' ✅':'')+'</button>';
  }).join('');

  var champion = won === D.GAME_INFO.length
    ? '<p class="champion">'+h.esc(h.tf('champion',{b:D.GAME_INFO.length}))+'</p>' : '';
  var superc = h.goldCount() === D.GAME_INFO.length
    ? '<p class="champion">'+h.esc(h.tf('superChamp',{b:D.GAME_INFO.length}))+'</p>' : '';

  var ri = h.rankIdx(), r = D.RANKS[ri], nx = D.RANKS[ri+1];
  var pct = nx ? Math.round((state.stars - r.n) / (nx.n - r.n) * 100) : 100;
  var rankHtml = '<p class="rankline">'+r.ico+' '+h.esc(h.tf('rankStars',{r:h.rankName(r), a:state.stars}))+'</p>'
    + '<div class="rankbar" aria-hidden="true"><div class="rankfill" style="width:'+pct+'%"></div></div>'
    + '<p class="dsc">'+(nx ? h.esc(h.tf('nextRank',{r:h.rankName(nx), n:nx.n})) : h.esc(h.t('topRank')))+'</p>';

  h.render(
    '<section class="screen">'
    + '<div class="hero"><h1 id="pageTitle" tabindex="-1">'+h.t('title')+'</h1>'
    + '<p class="tagline">'+h.t('tagline')+'</p>' + rankHtml + '</div>'
    + superc
    + champion
    + '<h2 class="sec who-b">'+h.t('whoPlays')+'</h2><div class="profiles">'+avatars+'</div>'
    + '<h2 class="sec learn-b">'+h.t('learn')+'</h2><div class="tiles">'+learnTiles+'</div>'
    + '<h2 class="sec play-b">'+h.t('play')+'</h2><div class="tiles">'+playTiles+'</div>'
    + '<h2 class="sec sticker-b">'+h.t('stickerbook')+'</h2>'
    + '<p class="qcount">'+h.esc(h.tf('stickersOf',{a:won,b:D.GAME_INFO.length}))+'</p>'
    + '<div class="slots">'+slots+'</div>'
    + '<div class="row">'
    + '<button class="btn danger" id="resetBtn" type="button">'
    + (CAL.vars.resetArmed ? h.t('confirmRst') : h.t('startover'))
    + '</button></div>'
    + '</section>', 'pageTitle');

  var app = CAL.vars.app;
  app.querySelectorAll('[data-lesson]').forEach(function(b){
    b.addEventListener('click', function(){ S.openLesson(b.getAttribute('data-lesson')); });
  });
  app.querySelectorAll('[data-game]').forEach(function(b){
    b.addEventListener('click', function(){ S.startGame(b.getAttribute('data-game')); });
  });
  app.querySelectorAll('[data-prof]').forEach(function(b){
    b.addEventListener('click', function(){
      var i = parseInt(b.getAttribute('data-prof'),10);
      if (i !== CAL.ui.profile){ CAL.ui.profile = i; h.savePrefs(); h.loadState(); S.renderHome(); }
    });
  });
  var bt = app.querySelector('[data-birthday]');
  if (bt) bt.addEventListener('click', function(){ S.renderBirthday('pageTitle'); });
  h.$('resetBtn').addEventListener('click', function(){
    if (!CAL.vars.resetArmed){
      CAL.vars.resetArmed = true;        /* first tap: ask to confirm (no re-render) */
      this.innerHTML = h.t('confirmRst');
      this.classList.add('primary');
    } else {
      CAL.state.stars = 0; CAL.state.done = {}; CAL.state.play = {};
      try { localStorage.removeItem(h.storeKey()); } catch(e){}
      h.saveState();                     /* write the cleared state back */
      CAL.vars.resetArmed = false;
      S.renderHome();
    }
  });
};

})(window.CAL);
