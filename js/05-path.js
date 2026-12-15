/* 05-path.js — Home: a winding vertical path of big round lesson nodes,
   grouped into units. No tiles, no grids, no pressure: locked nodes only
   whisper "take your time", nothing is ever lost. */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, shell = CAL.shell;
var path = CAL.path = {};

/* zig-zag offsets in % of path width (safe at 360px) */
function offAt(i){ return [0,-14,2,14,-2][i % 5]; }
var STEP_H = 136, TALL_H = 172, NODE_TOP = 8, TALL_TOP = 44, NR = 42;

function nodeState(id){
  if (h.lessonDone(id)) return 'done';
  if (!h.isUnlocked(id)) return 'locked';
  /* "current" = the first unfinished quiz of its chapter (one START per chapter) */
  var u = h.unitOf(id);
  var li = u ? u.lessons.indexOf(id) : 0;
  for (var k=0;k<li;k++){ if (!h.lessonDone(u.lessons[k])) return 'open'; }
  return 'current';
}
/* row geometry: the current node gets extra headroom for its START bubble */
function geom(ids){
  var cum = 0, g = [];
  ids.forEach(function(id){
    var tall = nodeState(id) === 'current';
    var hgt = tall ? TALL_H : STEP_H, top = tall ? TALL_TOP : NODE_TOP;
    g.push({ off: offAt(D.ORDER.indexOf(id)), h: hgt, top: top, cy: cum + top + NR, done: h.lessonDone(id) });
    cum += hgt;
  });
  return { rows:g, height:cum };
}
function starsRow(n){
  var s = '<span class="stars" aria-hidden="true">';
  for (var i=0;i<3;i++) s += CAL.ico(i<n ? 'star' : 'star-soft', 17, true);
  return s + '</span>';
}
function nodeHtml(id, g){
  var L = D.LESSONS[id], st = nodeState(id);
  var nm = h.lessonName(id);
  var aria = nm + ' — ' + ({done:h.tf('of',{a:h.lessonStars(id),b:3})+' stars',
                            current:h.t('start'),
                            open:'ready to play',
                            locked:h.tf('lockedTip',{a:nm}).replace('. Take your time!','')})[st];
  var face = st==='done' ? CAL.ico('check',40,true)
          : st==='locked' ? CAL.ico('lock',32,true)
          : CAL.ico(L.ico,40,true);
  var bubble = st==='current' ? '<span class="bubble-start" aria-hidden="true">'+h.esc(h.t('start'))+'</span>' : '';
  var stars = st==='done' ? starsRow(h.lessonStars(id)) : '';
  return '<div class="step" style="--nx:'+g.off+'%;height:'+g.h+'px">'
    + '<button class="node '+st+'" type="button" data-lesson="'+id+'" aria-label="'+h.esc(aria)+'" style="top:'+g.top+'px">'
    + bubble + face
    + '<span class="lbl"><span class="nm">'+h.esc(nm)+'</span>'+stars+'</span>'
    + '</button></div>';
}
function trailHtml(rows, height){
  /* one dashed polyline per gap; finished hops drawn in gold */
  var s = '';
  for (var i=1;i<rows.length;i++){
    var on = rows[i-1].done ? ' on' : '';
    s += '<svg class="trail" viewBox="0 0 100 '+height+'" preserveAspectRatio="none" aria-hidden="true">'
       + '<polyline class="'+on.trim()+'" vector-effect="non-scaling-stroke" points="'+
         (50+rows[i-1].off)+','+rows[i-1].cy+' '+(50+rows[i].off)+','+rows[i].cy+'"/></svg>';
  }
  return s;
}

path.render = function(){
  CAL.vars.resetArmed = false;
  shell.updateBar();
  /* count progress across only the current topic's lessons */
  var lessons = [];
  h.topicUnits().forEach(function(u){ lessons = lessons.concat(u.lessons); });
  var done = lessons.filter(h.lessonDone).length, total = lessons.length;

  var units = h.topicUnits().map(function(u){
    var d = u.lessons.filter(h.lessonDone).length;
    var gm = geom(u.lessons);
    var notes = d === u.lessons.length
      ? CAL.ico('check-badge',22,true) + ' ' + h.esc(u.nm[CAL.ui.lang])
      : h.esc(u.nm[CAL.ui.lang]);
    return '<div class="path-unit '+u.hue+'">'
      + '<div class="sec-head"><span class="bub">'+CAL.ico(u.ico,30,true)+'</span>'
      + '<div class="tx"><div class="nm">'+notes+'</div>'
      + '<div class="dsc">'+h.esc(h.tf('of',{a:d,b:u.lessons.length}))+'</div></div></div>'
      + '<div class="path" style="height:'+gm.height+'px">'+trailHtml(gm.rows, gm.height)
      + gm.rows.map(function(g,gi){ return nodeHtml(u.lessons[gi], g); }).join('')+'</div>'
      + '</div>';
  }).join('');

  var champion = done === total
    ? '<div class="progress-note" style="background:var(--gold-t)">'+CAL.mascot('streak',44,'')+' '
      + h.esc(h.tf('champion',{b:total}))+'</div>'
    : '';

  h.$('app').innerHTML =
      '<section class="screen">'
    + '<div class="topic-bar">'+CAL.topics.chip()+'</div>'
    + '<div class="home-head">'
    +   '<div class="txt"><h1 id="pageTitle" tabindex="-1">'+h.esc(h.t('appName'))+'</h1>'
    +   '<p class="tagline">'+h.esc(h.t('tagline'))+'</p></div>'
    +   CAL.mascot('hello', 168, 'Cali')
    + '</div>'
    + '<div class="progress-note">'+CAL.ico('star',22,true)+' '
    +   h.esc(h.tf('lessonsDone',{a:done,b:total}))+'</div>'
    + champion
    + units
    + '</section>';

  CAL.vars.app.querySelectorAll('[data-lesson]').forEach(function(b){
    b.addEventListener('click', function(){
      var id = b.getAttribute('data-lesson');
      var st = nodeState(id);
      if (st === 'locked'){
        var u = h.unitOf(id);
        var li = u.lessons.indexOf(id);
        var prev = u.lessons[li-1];   /* locked nodes always have a previous quiz in-chapter */
        shell.toast(h.tf('lockedTip',{a:h.lessonName(prev)}));
        CAL.sfx.tap();
        return;
      }
      CAL.sfx.select();
      CAL.lesson.open(id);
    });
  });
};
})(window.CAL);
