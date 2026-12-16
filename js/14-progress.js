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

/* ---------- rocket progress: a curved space journey with topic checkpoints ---------- */
function rocketPanel(){
  var topics = D.TOPICS.filter(function(t){ return !t.soon; }).map(function(t){
    var ids = [];
    (t.units || []).forEach(function(uid){
      D.UNITS.forEach(function(u){ if (u.id === uid) ids = ids.concat(u.lessons); });
    });
    var done = ids.filter(h.lessonDone).length;
    return { id:t.id, ico:t.ico, name:(t.nm[CAL.ui.lang]||t.nm[0]), done:done, total:ids.length, complete: ids.length>0 && done>=ids.length };
  });
  var totalLessons = 0, doneLessons = 0;
  topics.forEach(function(tp){ totalLessons += tp.total; doneLessons += tp.done; });
  var p = pct(doneLessons, totalLessons);
  var topicsDone = topics.filter(function(tp){ return tp.complete; }).length;
  var msg = p >= 100 ? h.t('rocketDone')
          : p >= 75  ? h.t('rocketAlmost')
          : p > 0    ? h.t('rocketGo')
          : h.t('rocketReady');
  var label = h.tf('rocketTopics',{a:topicsDone, b:topics.length}) + ' · ' + h.tf('of',{a:doneLessons, b:totalLessons}) + ' (' + p + '%)';

  /* layout: start point + one checkpoint per topic on one horizontal lane */
  var n = topics.length;
  var W = 760, H = 320, padX = 62, laneY = H / 2;
  var stepX = n ? (W - padX*2) / n : (W - padX*2);
  var pts = [];
  for (var i=0; i<=n; i++){
    pts.push({ x: padX + i * stepX, y: laneY });
  }

  /* smooth cubic path through the points */
  function segPath(a, b){
    var dx = (b.x - a.x) * 0.5;
    return 'C '+(a.x+dx).toFixed(1)+' '+a.y.toFixed(1)+' '+(b.x-dx).toFixed(1)+' '+b.y.toFixed(1)+' '+b.x.toFixed(1)+' '+b.y.toFixed(1);
  }
  var d = 'M '+pts[0].x.toFixed(1)+' '+pts[0].y.toFixed(1);
  for (var i=1; i<pts.length; i++) d += ' ' + segPath(pts[i-1], pts[i]);

  /* map overall lesson progress onto the path; the rocket rides the exact
     point where the glowing trail currently ends (same arc-length fraction) */
  var prog = totalLessons ? doneLessons/totalLessons : 0;
  var samples = [], totalLen = 0;
  function pushSample(x, y){
    if (samples.length){
      var prev = samples[samples.length-1];
      var ddx = x - prev.x, ddy = y - prev.y;
      totalLen += Math.sqrt(ddx*ddx + ddy*ddy);
    }
    samples.push({ x:x, y:y, len:totalLen });
  }
  for (var si=1; si<pts.length; si++){
    var a = pts[si-1], b = pts[si], cdx = (b.x - a.x) * 0.5;
    var c1x = a.x + cdx, c1y = a.y, c2x = b.x - cdx, c2y = b.y;
    for (var j = (si === 1 ? 0 : 1); j <= 50; j++){
      var t = j / 50, mt = 1 - t;
      pushSample(
        mt*mt*mt*a.x + 3*mt*mt*t*c1x + 3*mt*t*t*c2x + t*t*t*b.x,
        mt*mt*mt*a.y + 3*mt*mt*t*c1y + 3*mt*t*t*c2y + t*t*t*b.y
      );
    }
  }
  var rpos = pts[0];
  if (samples.length && totalLen > 0 && prog > 0){
    var target = prog * totalLen, k = 1;
    while (k < samples.length && samples[k].len < target) k++;
    var s0 = samples[k-1], s1 = samples[Math.min(k, samples.length-1)];
    var span = s1.len - s0.len;
    var frac = span > 0 ? (target - s0.len) / span : 0;
    rpos = { x: s0.x + (s1.x - s0.x) * frac, y: s0.y + (s1.y - s0.y) * frac };
  }

  /* space background decorations (deterministic) */
  var stars = '';
  var starPts = [[40,30,2.2],[120,90,1.5],[200,40,2.8],[310,70,1.6],[430,35,2.4],[540,85,1.8],[640,45,2.6],[700,100,1.4],[90,260,1.8],[260,270,2.2],[470,255,1.6],[610,275,2.0],[730,240,1.5],[360,150,1.2],[160,170,1.0],[580,160,1.3],[680,190,1.1],[30,180,1.4]];
  starPts.forEach(function(s, idx){
    stars += '<circle cx="'+s[0]+'" cy="'+s[1]+'" r="'+s[2]+'" fill="#fff" opacity="'+(0.35 + (idx%3)*0.2).toFixed(2)+'"/>';
  });
  /* a couple of little planets */
  stars += '<circle cx="690" cy="58" r="18" fill="#7c5cff" opacity="0.35"/><circle cx="684" cy="52" r="5" fill="#b197fc" opacity="0.35"/>';
  stars += '<circle cx="95" cy="58" r="10" fill="#4dabf7" opacity="0.25"/>';
  stars += '<path d="M668 58c10-8 30-8 44 0" fill="none" stroke="#d0bfff" stroke-width="2" opacity="0.35" stroke-linecap="round"/>';

  /* checkpoints (start + each topic) */
  var markers = '';
  function marker(pt, cls, icon, label, sub, above){
    var lx = (pt.x / W * 100);
    var ly = (pt.y / H * 100);
    var labClass = above ? ' above' : ' below';
    markers += '<div class="rj-node '+cls+'" style="left:'+lx+'%;top:'+ly+'%">'
      + '<span class="rj-dot" aria-hidden="true">'+CAL.ico(icon, 20, true)+'</span>'
      + '<span class="rj-lab'+labClass+'"><span class="rj-name">'+h.esc(label)+'</span>'
      + (sub ? '<span class="rj-sub">'+h.esc(sub)+'</span>' : '')
      + '</span></div>';
  }
  /* one horizontal lane: Start label above, topic labels alternate below/above */
  marker(pts[0], (p>0 ? 'done' : 'here'), 'path', h.t('rocketStart'), '', true);
  topics.forEach(function(tp, ti){
    var pt = pts[ti+1];
    var cls = tp.complete ? 'done' : (tp.done > 0 ? 'here' : 'todo');
    var sub = tp.done + '/' + tp.total;
    marker(pt, cls, tp.ico, tp.name, sub, ti % 2 === 1);
  });

  var rLeft = (rpos.x / W * 100);
  var rTop = (rpos.y / H * 100);
  var dashOffset = (1000 - (prog * 1000)).toFixed(1);

  return '<div class="panel rocket-panel">'
    + '<h2>'+CAL.ico('rocket',24,true)+' '+h.esc(h.t('rocketTitle'))+'</h2>'
    + '<div class="rj rj-space" style="aspect-ratio:'+W+' / '+H+'" role="img" aria-label="'+h.esc(h.t('rocketTitle')+': '+label)+'">'
    +   '<svg class="rj-svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">'
    +     '<defs>'
    +       '<linearGradient id="rjSpaceBg" x1="0%" y1="0%" x2="100%" y2="100%">'
    +         '<stop offset="0%" stop-color="#1a1b4b"/><stop offset="55%" stop-color="#243b7a"/><stop offset="100%" stop-color="#2b1f5e"/>'
    +       '</linearGradient>'
    +       '<linearGradient id="rjGrad" x1="0%" y1="0%" x2="100%" y2="0%">'
    +         '<stop offset="0%" stop-color="#7fd7ff"/><stop offset="50%" stop-color="#b197fc"/><stop offset="100%" stop-color="#ffd45e"/>'
    +       '</linearGradient>'
    +       '<filter id="rjGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    +     '</defs>'
    +     '<rect x="0" y="0" width="'+W+'" height="'+H+'" rx="22" fill="url(#rjSpaceBg)"/>'
    +     stars
    +     '<path d="'+d+'" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="12" stroke-linecap="round"/>'
    +     '<path d="'+d+'" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 16"/>'
    +     (prog > 0 ? '<path d="'+d+'" fill="none" stroke="url(#rjGrad)" stroke-width="7" stroke-linecap="round" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="'+dashOffset+'" filter="url(#rjGlow)"/>' : '')
    +   '</svg>'
    +   markers
    +   '<div class="rj-rocket" style="left:'+rLeft+'%;top:'+rTop+'%" aria-hidden="true"><span class="rocket-bob">'+CAL.ico('rocket',44,true)+'</span></div>'
    + '</div>'
    + '<p class="note rj-summary">'+CAL.ico('leaf',18,true)+' '+h.esc(msg)+' <span class="rocket-count">'+h.esc(label)+'</span></p>'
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
