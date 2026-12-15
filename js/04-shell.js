/* 04-shell.js — app shell: sticky top bar, bottom tabs / sidebar, router,
   confirm dialog, toast, live announcements, confetti (calm-safe). */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h;
var shell = CAL.shell = {};
var fxLayers = [];

/* ---------- top bar ---------- */
shell.updateBar = function(){
  var sp = h.$('starPill');
  if (sp) sp.innerHTML = CAL.ico('star',20,true) + ' <span class="num">'+CAL.state.stars+'</span> <span class="lbl">'+h.t('stars')+'</span>';
  var dp = h.$('dayPill');
  if (dp) dp.innerHTML = CAL.ico('calendar',20,true) + ' <span class="num">'+CAL.state.daysPlayed+'</span> <span class="lbl">'+h.t('daysPlayed')+'</span>';
  if (dp) dp.setAttribute('title', h.tf('daysLine',{a:CAL.state.daysPlayed}));

  var bs = h.$('btnSound');
  if (bs){ bs.innerHTML = CAL.ico(CAL.ui.sound?'speaker':'speaker-off',22,true) + '<span class="ct">'+h.esc(CAL.ui.sound?h.t('soundOn'):h.t('soundOff'))+'</span>';
           bs.setAttribute('aria-pressed', String(CAL.ui.sound)); bs.setAttribute('aria-label', CAL.ui.sound?h.t('soundOn'):h.t('soundOff')); }
  var bc = h.$('btnCalm');
  if (bc){ bc.innerHTML = CAL.ico('leaf',22,true) + '<span class="ct">'+h.esc(CAL.ui.calm?h.t('calmOn'):h.t('calmOff'))+'</span>';
           bc.setAttribute('aria-pressed', String(CAL.ui.calm)); bc.setAttribute('aria-label', CAL.ui.calm?h.t('calmOn'):h.t('calmOff')); }
  var bl = h.$('btnLang');
  if (bl){ bl.innerHTML = CAL.ico('earth',22,true) + '<span class="ct">'+h.esc(h.t('langBtn'))+'</span>';
           bl.setAttribute('aria-label', h.t('langBtn')); }
  var bn = h.$('brandCali');
  if (bn) bn.innerHTML = CAL.mascot('hello', 44, '');
};

/* ---------- navigation ---------- */
var TABS = [
  {id:'learn',    ico:'book',  lbl:function(){ return h.t('tabLearn'); }},
  {id:'quiz',     ico:'path',  lbl:function(){ return h.t('tabQuiz'); }},
  {id:'stickers', ico:'star',  lbl:function(){ return h.t('tabStickers'); }},
  {id:'progress', ico:'chart', lbl:function(){ return h.t('tabProgress'); },
                                 short:function(){ return h.t('tabProgressShort'); }},
  {id:'store',    ico:'shop',  lbl:function(){ return h.t('tabStore'); }},
  {id:'settings', ico:'gear',  lbl:function(){ return h.t('tabSettings'); }}
];
function tabHtml(t, mobile){
  var label = (mobile && t.short) ? t.short() : t.lbl();   /* short labels keep 6 tabs tidy on phones */
  return '<button class="tab" type="button" data-tab="'+t.id+'"'+
         (CAL.vars.tab===t.id?' aria-current="page"':'')+'>'+
         CAL.ico(t.ico, mobile?26:24, true)+'<span>'+h.esc(label)+'</span></button>';
}
shell.renderNav = function(){
  var tb = h.$('tabbar'), sb = h.$('sidebar');
  if (tb) tb.innerHTML = TABS.map(function(t){ return tabHtml(t,true); }).join('');
  if (sb) sb.innerHTML = TABS.map(function(t){ return tabHtml(t,false); }).join('');
  [tb,sb].forEach(function(nav){
    if (!nav) return;
    nav.querySelectorAll('.tab').forEach(function(b){
      b.addEventListener('click', function(){ shell.go(b.getAttribute('data-tab')); });
    });
  });
};
shell.go = function(tab){
  if (CAL.lesson && CAL.lesson.isOpen()) return;   /* focus mode owns the screen */
  document.body.classList.remove('picking');        /* tab open → hide the picker chrome */
  CAL.vars.tab = tab;
  var fn = tab==='quiz'     ? (CAL.path && CAL.path.render)
        :  tab==='stickers' ? (CAL.rewards && CAL.rewards.render)
        :  tab==='progress' ? (CAL.progress && CAL.progress.render)
        :  tab==='store'    ? (CAL.store && CAL.store.render)
        :  tab==='settings' ? (CAL.settings && CAL.settings.render)
        :  (CAL.learn && CAL.learn.render);
  if (fn) fn();
  shell.renderNav();
  h.$('app').focus({preventScroll:true});
};
shell.rerender = function(){ shell.renderNav(); shell.go(CAL.vars.tab); };

/* ---------- announcements ---------- */
shell.announce = function(msg){
  var el = h.$('live');
  if (el) el.textContent = msg;
};
var toastTimer = null;
shell.toast = function(msg){
  var old = h.$('toast');
  if (old) old.parentNode.removeChild(old);
  if (toastTimer) clearTimeout(toastTimer);
  var d = document.createElement('div');
  d.id = 'toast'; d.setAttribute('role','status');
  d.textContent = msg;
  document.body.appendChild(d);
  shell.announce(msg);
  toastTimer = setTimeout(function(){ var t=h.$('toast'); if(t) t.parentNode.removeChild(t); }, 2600);
};

/* ---------- confirm dialog (big buttons, keyboard friendly) ---------- */
shell.confirm = function(opts){
  var prevFocus = document.activeElement;
  var dim = document.createElement('div');
  dim.className = 'modal-dim';
  dim.innerHTML = '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="mcTitle">'+
    '<h2 id="mcTitle">'+h.esc(opts.title)+'</h2>'+
    (opts.note ? '<p style="color:var(--ink-2)">'+h.esc(opts.note)+'</p>' : '')+
    '<div class="row">'+
      '<button class="btn primary big" id="mcOk" type="button">'+h.esc(opts.primary)+'</button>'+
      '<button class="btn big" id="mcNo" type="button">'+h.esc(opts.secondary)+'</button>'+
    '</div></div>';
  document.body.appendChild(dim);
  function close(){ if (dim.parentNode) dim.parentNode.removeChild(dim); document.removeEventListener('keydown', onKey); if (prevFocus && prevFocus.focus) try{ prevFocus.focus(); }catch(e){} }
  function onKey(e){ if (e.key === 'Escape'){ e.stopPropagation(); close(); } }
  document.addEventListener('keydown', onKey);
  dim.querySelector('#mcOk').addEventListener('click', function(){ close(); if (opts.onOk) opts.onOk(); });
  dim.querySelector('#mcNo').addEventListener('click', function(){ close(); if (opts.onCancel) opts.onCancel(); });
  dim.querySelector('#mcOk').focus();
  return close;
};

/* ---------- confetti (decorative only; calm & reduced-motion = none) ---------- */
var PIECE_COLORS = ['#3cb878','#4c8df6','#f2b300','#ff9f43','#95d5b2','#a5d8ff'];
function starSvg(c){
  return '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 2l2.7 6 6.8.9-5 4.7 1.3 6.7L12 17l-5.8 3.3L7.5 13.6 2.5 8.9l6.8-.9z" fill="'+c+'" stroke="#243b53" stroke-width="1.4" stroke-linejoin="round"/></svg>';
}
function makeLayer(){
  var l = document.createElement('div');
  l.className = 'fx-layer';
  l.setAttribute('aria-hidden','true');
  document.body.appendChild(l);
  return l;
}
function newPiece(layer, x, y, dy, dur){
  var p = document.createElement('span');
  p.className = 'confetti';
  var c = PIECE_COLORS[Math.floor(Math.random()*PIECE_COLORS.length)];
  var star = Math.random() < 0.5;
  var sz = Math.round(10 + Math.random()*12);
  p.innerHTML = star ? starSvg(c)
    : '<span class="pc" style="display:block;width:'+sz+'px;height:'+sz+'px;border-radius:'+(Math.random()<.5?'50%':'3px')+';background:'+c+'"></span>';
  p.style.left = x + 'px';
  p.style.top  = y + 'px';
  p.style.setProperty('--dx', Math.round(Math.random()*160-80)+'px');
  p.style.setProperty('--dy', dy+'px');
  p.style.setProperty('--rot', Math.round(Math.random()*720-360)+'deg');
  p.style.setProperty('--dur', dur+'s');
  layer.appendChild(p);
}
shell.confetti = function(){
  if (!h.motionOK()) return;
  var v = Math.max(window.innerHeight || 0, 480), w = Math.max(window.innerWidth || 0, 320);
  var layer = makeLayer();
  for (var i=0;i<36;i++){
    newPiece(layer, Math.round(Math.random()*w), Math.round(-30 - Math.random()*v*0.4),
             Math.round(v + 120 + Math.random()*160), (1.7 + Math.random()*1.5).toFixed(2));
  }
  var to = setTimeout(function(){ if (layer.parentNode) layer.parentNode.removeChild(layer); }, 5200);
  fxLayers.push({el:layer, to:to});
};
shell.confettiBurst = function(x, y){
  if (!h.motionOK()) return;
  var layer = makeLayer();
  for (var i=0;i<18;i++){
    var ang = Math.random()*Math.PI*2, dist = 60 + Math.random()*180;
    var p = document.createElement('span');
    p.className = 'confetti burst';
    var c = PIECE_COLORS[Math.floor(Math.random()*PIECE_COLORS.length)];
    p.innerHTML = starSvg(c);
    p.style.left = x+'px'; p.style.top = y+'px';
    p.style.setProperty('--dx', Math.round(Math.cos(ang)*dist)+'px');
    p.style.setProperty('--dy', Math.round(Math.sin(ang)*dist*0.8 + 60)+'px');
    p.style.setProperty('--rot', Math.round(Math.random()*540-270)+'deg');
    p.style.setProperty('--dur', (0.8 + Math.random()*0.7).toFixed(2)+'s');
    layer.appendChild(p);
  }
  var to = setTimeout(function(){ if (layer.parentNode) layer.parentNode.removeChild(layer); }, 2200);
  fxLayers.push({el:layer, to:to});
};
shell.clearFx = function(){
  fxLayers.forEach(function(l){ clearTimeout(l.to); if (l.el.parentNode) l.el.parentNode.removeChild(l.el); });
  fxLayers.length = 0;
};

/* ---------- top bar events ---------- */
function refreshScreen(){
  if (CAL.lesson && CAL.lesson.isOpen()) CAL.lesson.redraw();
  else if (document.body.classList.contains('picking')) CAL.topics.render();
  else shell.rerender();
}
shell.wire = function(){
  h.$('brandHome').addEventListener('click', function(){
    if (CAL.lesson && CAL.lesson.isOpen()) return;
    CAL.topics.render();
  });
  h.$('btnSound').addEventListener('click', function(){
    CAL.ui.sound = !CAL.ui.sound;
    if (!CAL.ui.sound){ h.stopSpeech(); shell.clearFx(); }
    h.savePrefs(); shell.updateBar();
  });
  h.$('btnCalm').addEventListener('click', function(){
    CAL.ui.calm = !CAL.ui.calm;
    document.body.classList.toggle('calm', CAL.ui.calm);
    if (CAL.ui.calm) shell.clearFx();
    h.savePrefs(); shell.updateBar();
  });
  h.$('btnLang').addEventListener('click', function(){
    CAL.ui.lang = CAL.ui.lang === 0 ? 1 : 0;
    h.savePrefs(); shell.updateBar(); shell.renderNav();
    refreshScreen();
  });
};

})(window.CAL);
