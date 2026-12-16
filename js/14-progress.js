/* 14-progress.js — Progress tab: the child's own statistics, always kind.
    Lifetime counters, a 7-day star chart, chapter progress bars and
    milestone badges. Read-only; numbers only ever grow (except the Settings
    reset). Empty states encourage, never scold — same rules as everywhere. */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, shell = CAL.shell;
var progress = CAL.progress = {};

function pct(n, d){ return d ? Math.round(n / d * 100) : 0; }

function statCard(tint, icon, value, label, sub){
  return '<div class="statcard'+(tint ? ' '+tint : '')+'" role="listitem">'
    + '<span class="sic" aria-hidden="true">'+CAL.ico(icon,28,true)+'</span>'
    + '<span class="sv">'+h.esc(value)+'</span>'
    + '<span class="sl">'+h.esc(label)+'</span>'
    + (sub ? '<span class="sl sub">'+h.esc(sub)+'</span>' : '')
    + '</div>';
}

/* ---------- the last 7 days, as a friendly star bar chart ---------- */
function weekPanel(){
  var keys = h.lastNDays(7);
  var today = h.today();
  var max = 1, totalS = 0, totalP = 0;
  var days = keys.map(function(k){
    var a = CAL.state.activity[k] || {s:0, p:0, c:0, w:0};
    totalS += a.s; totalP += a.p;
    if (a.s > max) max = a.s;
    var di = 0;
    try { di = new Date(k + 'T00:00:00Z').getUTCDay(); } catch(e){}
    return { k:k, s:a.s, min:D.DAY_MIN[CAL.ui.lang][di] || '' };
  });
  var cols = days.map(function(d){
    return '<div class="wcol'+(d.k === today ? ' today' : '')+'">'
      + '<span class="wnum">'+(d.s || '')+'</span>'
      + '<span class="wtrack"><span class="wbar'+(d.s ? '' : ' zero')+'" style="height:'+Math.max(pct(d.s, max), 5)+'%"></span></span>'
      + '<span class="wday">'+h.esc(d.min)+'</span>'
      + '</div>';
  }).join('');
  /* the chart is decoration — the summary line below it carries the meaning
     for screen readers (and for everyone at a glance) */
  return '<div class="panel">'
    + '<h2>'+CAL.ico('chart',24,true)+' '+h.esc(h.t('weekTitle'))+'</h2>'
    + '<div class="weekchart" aria-hidden="true">'+cols+'</div>'
    + '<p class="note">'+CAL.ico('star',18,true)+' '
    +   h.esc(h.tf('weekTotal',{a:totalS, b:totalP}))+'</p>'
    + '</div>';
}

/* ---------- chapter progress bars for the current topic ---------- */
function chaptersPanel(){
  var rows = h.topicUnits().map(function(u){
    var total = u.lessons.length;
    var done = u.lessons.filter(h.lessonDone).length;
    var stars = u.lessons.reduce(function(s, id){ return s + h.lessonStars(id); }, 0);
    return '<div class="chaprow">'
      + '<span class="cbub" aria-hidden="true">'+CAL.ico(u.ico,24,true)+'</span>'
      + '<span class="cmain">'
      +   '<span class="ctop"><span class="cnm">'+h.esc(u.nm[CAL.ui.lang])+'</span>'
      +   '<span class="cnums">'+h.esc(h.tf('of',{a:done, b:total}))+'</span></span>'
      +   '<span class="cbar" role="img" aria-label="'+h.esc(h.tf('of',{a:done, b:total}))+'">'
      +     '<span style="width:'+pct(done, total)+'%"></span></span>'
      +   '<span class="cstars">'+CAL.ico('star',15,true)+' '+h.esc(h.tf('chapStars',{a:stars, b:total*3}))+'</span>'
      + '</span></div>';
  }).join('');
  return '<div class="panel">'
    + '<h2>'+CAL.ico('path',24,true)+' '+h.esc(h.t('chaptersTitle'))+'</h2>'
    + rows
    + '</div>';
}

/* ---------- milestone badges: little goals, never a failure ---------- */
var MILES = [
  { ico:'check-badge', k:'msFirstLesson', test:function(s,x){ return x.done >= 1; } },
  { ico:'retry',  k:'msPlays10',  test:function(s,x){ return s.stats.plays >= 10; },
                                   prog:function(s){ return Math.min(s.stats.plays,10)+'/10'; } },
  { ico:'star',   k:'msStars50',  test:function(s,x){ return s.earned >= 50; },
                                   prog:function(s){ return Math.min(s.earned,50)+'/50'; } },
  { ico:'star',   k:'msStars100', test:function(s,x){ return s.earned >= 100; },
                                   prog:function(s){ return Math.min(s.earned,100)+'/100'; } },
  { ico:'gift',   k:'msFirstGold', test:function(s,x){ return x.gold >= 1; } },
  { ico:'bulb',   k:'msPerfect',  test:function(s,x){ return s.stats.perfect >= 1; } },
  { ico:'fire',   k:'msStreak3',  test:function(s,x){ return s.streak.best >= 3; },
                                   prog:function(s){ return Math.min(s.streak.best,3)+'/3'; } },
  { ico:'fire',   k:'msStreak7',  test:function(s,x){ return s.streak.best >= 7; },
                                   prog:function(s){ return Math.min(s.streak.best,7)+'/7'; } },
  { ico:'crown',  k:'msChampion', test:function(s,x){ return x.total > 0 && x.done >= x.total; },
                                   prog:function(s,x){ return x.done+'/'+x.total; } }
];
function badgesPanel(x){
  var s = CAL.state;
  return MILES.map(function(m){
    var won = m.test(s, x);
    var sub = won ? CAL.ico('check',15,true)+' '+h.esc(h.t('badgeDone'))
                  : h.esc(m.prog ? m.prog(s, x) : h.t('badgeTodo'));
    var aria = h.t(m.k) + ' — ' + (won ? h.t('badgeDone') : (m.prog ? m.prog(s, x) : h.t('badgeTodo')));
    return '<div class="badge'+(won ? ' won' : ' todo')+'" role="img" aria-label="'+h.esc(aria)+'">'
      + '<span class="bic" aria-hidden="true">'+CAL.ico(m.ico,32,true)+'</span>'
      + '<span class="bnm">'+h.esc(h.t(m.k))+'</span>'
      + '<span class="bsub">'+sub+'</span>'
      + '</div>';
  }).join('');
}

/* ---------- rocket progress: a friendly "how far you've flown" ---------- */
function rocketPanel(x){
  var p = pct(x.done, x.total);
  var shipP = Math.min(Math.max(p, 4), 96); /* keep the rocket inside the track */
  var msg = p >= 100 ? h.t('rocketDone')
          : p >= 75  ? h.t('rocketAlmost')
          : p > 0    ? h.t('rocketGo')
          : h.t('rocketReady');
  var label = h.tf('of',{a:x.done, b:x.total}) + ' (' + p + '%)';
  return '<div class="panel rocket-panel">'
    + '<h2>'+CAL.ico('rocket',24,true)+' '+h.esc(h.t('rocketTitle'))+'</h2>'
    + '<div class="rocket-wrap">'
    +   '<div class="rocket-track" role="img" aria-label="'+h.esc(h.t('rocketTitle')+': '+label)+'">'
    +     '<span class="rocket-fill" style="width:'+p+'%"></span>'
    +     '<span class="rocket-ship" style="left:'+shipP+'%"><span class="rocket-bob">'+CAL.ico('rocket',40,true)+'</span></span>'
    +   '</div>'
    +   '<span class="rocket-goal" aria-hidden="true">'+CAL.ico('star',28,true)+'</span>'
    + '</div>'
    + '<p class="note">'+CAL.ico('leaf',18,true)+' '+h.esc(msg)+' <span class="rocket-count">'+h.esc(label)+'</span></p>'
    + '</div>';
}

/* ---------- screen ---------- */
progress.render = function(){
  shell.updateBar();
  var s = CAL.state;
  var done = h.doneCount(), total = D.ORDER.length;
  var gold = D.ORDER.filter(h.isGold).length;
  var answers = s.stats.correct + s.stats.wrong;
  var hasAny = answers > 0 || s.earned > 0;
  var x = { done:done, total:total, gold:gold };

  var cards =
      statCard('gold',  'star',        s.earned,        h.t('statStars'))
    + statCard('blue',  'calendar',    s.daysPlayed,    h.t('statDays'))
    + statCard('orange','fire',        s.streak.cur,    h.t('statStreak'), h.tf('statBest',{a:s.streak.best}))
    + statCard('green', 'check-badge', done+' / '+total, h.t('statLessons'))
    + statCard('gold',  'gift',        gold+' / '+total, h.t('statGold'))
    + statCard('green', 'check',       answers ? pct(s.stats.correct, answers)+'%' : '—',
                 h.t('statAccuracy'),  answers ? h.tf('statAccSub',{a:s.stats.correct, b:answers}) : '')
    + statCard('blue',  'bulb',        s.stats.perfect, h.t('statPerfect'))
    + statCard('',      'retry',       s.stats.plays,   h.t('statPlays'));

  h.$('app').innerHTML =
      '<section class="screen">'
    + '<div class="home-head"><div class="txt">'
    +   '<h1 id="pageTitle" tabindex="-1">'+CAL.ico('chart',30,true)+' '+h.esc(h.t('tabProgress'))+'</h1>'
    +   '<p class="tagline">'+h.esc(h.t('progressIntro'))+'</p></div>'
    +   CAL.mascot('streak', 152, 'Cali')
    + '</div>'
    + (hasAny ? '' :
        '<div class="progress-note">'+CAL.ico('leaf',22,true)+' '+h.esc(h.t('statsEmpty'))+'</div>')
    + rocketPanel(x)
    + '<div class="statgrid" role="list" aria-label="'+h.esc(h.t('tabProgress'))+'">'+cards+'</div>'
    + weekPanel()
    + chaptersPanel()
    + '<div class="panel">'
    +   '<h2>'+CAL.ico('crown',24,true)+' '+h.esc(h.t('badgesTitle'))+'</h2>'
    +   '<p class="note">'+h.esc(h.t('badgesNote'))+'</p>'
    +   '<div class="badgegrid">'+badgesPanel(x)+'</div>'
    + '</div>'
    + '</section>';
};
})(window.CAL);
