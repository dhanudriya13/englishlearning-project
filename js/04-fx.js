/* 03-fx.js — celebration effects for correct answers.
   Hard rules: nothing fires in calm mode or with prefers-reduced-motion,
   and effects never block or change the game state. */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h;
var fx = CAL.fx = {};
var layers = []; /* every generated effect element {el, to} */

function motionOK(){
  if (CAL.ui.calm) return false;
  try { return !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  catch(e){ return true; }
}
fx.motionOK = motionOK;

function track(el, ms){
  var to = setTimeout(function(){ remove(el); }, ms);
  layers.push({el:el, to:to});
}
function remove(el){
  if (el && el.parentNode) el.parentNode.removeChild(el);
}
function newLayer(){
  var layer = document.createElement('div');
  layer.className = 'fx-layer';
  layer.setAttribute('aria-hidden','true');
  document.body.appendChild(layer);
  return layer;
}
function viewSize(){
  return { w: Math.max(window.innerWidth  || 0, 320),
           hh: Math.max(window.innerHeight || 0, 480) };
}
function piece(layer, kind, glyphs, palette){
  var p = document.createElement('span');
  p.className = 'confetti ' + kind;
  if (kind === 'glyph') p.textContent = glyphs[Math.floor(Math.random()*glyphs.length)];
  p.style.setProperty('--cl', palette[Math.floor(Math.random()*palette.length)]);
  return p;
}
var GLYPHS = ['⭐','✨','🌟','💫','🎉','🎊','🌈'];

/* ---------- radial burst from a point (bigger pieces) ---------- */
fx.burstAt = function(x, y, count, soft){
  if (!motionOK()) return;
  var layer = newLayer();
  for (var i=0;i<count;i++){
    var kind = Math.random();
    var p = piece(layer, kind < 0.5 ? 'square' : kind < 0.75 ? 'round' : 'glyph',
                  soft ? D.SOFT_GLYPHS : GLYPHS, soft ? D.SOFT_PALETTE : D.PALETTE);
    var ang  = Math.random()*Math.PI*2;
    var dist = (120 + Math.random()*260) * (soft ? 0.55 : 1);   /* softer drift */
    p.style.left = x + 'px';
    p.style.top  = y + 'px';
    p.style.setProperty('--dx', (Math.cos(ang)*dist).toFixed(1) + 'px');
    p.style.setProperty('--dy', ((Math.sin(ang)*dist*0.85 + 120 + Math.random()*140) * (soft ? 0.7 : 1)).toFixed(1) + 'px');
    p.style.setProperty('--rot', Math.round(Math.random()*900-450) + 'deg');
    p.style.setProperty('--dur', ((1.0 + Math.random()*0.9) * (soft ? 1.4 : 1)).toFixed(2) + 's');
    p.style.setProperty('--sz', Math.round(kind >= 0.75 ? 22+Math.random()*20 : 10+Math.random()*12) + 'px');
    layer.appendChild(p);
  }
  track(layer, soft ? 3400 : 2400);
};
fx.burstAtEl = function(el, count, soft){
  if (!el || !el.getBoundingClientRect) return;
  var r = el.getBoundingClientRect();
  var v = viewSize();
  var x = r.width  ? r.left + r.width/2  : Math.floor(v.w/2);
  var y = r.height ? r.top  + r.height/2 : Math.floor(v.hh/2);
  fx.burstAt(x, y, count, soft);
};

/* ---------- full-screen confetti rain ---------- */
fx.rain = function(count, soft){
  if (!motionOK()) return;
  var layer = newLayer();
  var v = viewSize();
  for (var i=0;i<count;i++){
    var kind = Math.random();
    var p = piece(layer, kind < 0.5 ? 'square' : kind < 0.75 ? 'round' : 'glyph',
                  soft ? D.SOFT_GLYPHS : GLYPHS, soft ? D.SOFT_PALETTE : D.PALETTE);
    p.classList.add('rain');
    p.style.left = Math.round(Math.random()*v.w) + 'px';
    p.style.top  = Math.round(-40 - Math.random()*v.hh*0.3) + 'px';
    p.style.setProperty('--dx', Math.round(Math.random()*180-90) + 'px');
    p.style.setProperty('--dy', Math.round(v.hh + 160 + Math.random()*120) + 'px');
    p.style.setProperty('--rot', Math.round(Math.random()*1080-540) + 'deg');
    /* gentle: slower, steadier fall */
    p.style.setProperty('--dur', ((1.6 + Math.random()*1.4) * (soft ? 1.6 : 1)).toFixed(2) + 's');
    p.style.setProperty('--sz', Math.round(kind >= 0.75 ? 24+Math.random()*22 : 12+Math.random()*14) + 'px');
    layer.appendChild(p);
  }
  track(layer, soft ? 5200 : 3400);
};

/* ---------- giant center stamp (🌟 / 🎁 / 🌈) ---------- */
fx.bigStamp = function(glyph, soft){
  if (!motionOK()) return;
  var layer = newLayer();
  var s = document.createElement('span');
  s.className = 'fx-stamp' + (soft ? ' soft' : '');
  s.textContent = glyph;
  layer.appendChild(s);
  track(layer, soft ? 2000 : 1300);
};

/* ---------- soft full-screen glow wash ---------- */
fx.glow = function(soft){
  if (!motionOK()) return;
  var layer = document.createElement('div');
  layer.className = 'fx-layer';
  layer.setAttribute('aria-hidden','true');
  var g = document.createElement('div');
  g.className = 'fx-glow' + (soft ? ' soft' : '');
  layer.appendChild(g);
  document.body.appendChild(layer);
  track(layer, soft ? 1500 : 1000);
};

/* ---------- star pill: floating +n and bump ---------- */
fx.pillFloat = function(n){
  var pill = h.$('starPill');
  if (!pill) return;
  if (!motionOK()) return;
  var s = document.createElement('span');
  s.className = 'starfloat';
  s.textContent = '+' + n + ' ⭐';
  pill.appendChild(s);
  pill.classList.remove('bump');
  void pill.offsetWidth; /* restart animation */
  pill.classList.add('bump');
  track(s, 1250);
  setTimeout(function(){ pill.classList.remove('bump'); }, 600);
};

/* ---------- rank-up overlay ---------- */
fx.rankUp = function(r){
  var d = document.createElement('div');
  d.className = 'rankup';
  d.setAttribute('role','dialog');
  d.setAttribute('aria-modal','true');
  d.innerHTML = '<div class="rankupcard">'
    + '<span class="big" aria-hidden="true">' + r.ico + '</span>'
    + '<h3>' + h.t('newRank') + '</h3>'
    + '<p class="rkname">' + h.esc(h.rankName(r)) + ' · ⭐ ' + CAL.state.stars + '</p>'
    + '<button class="btn primary" type="button">' + h.esc(h.t('okBtn')) + '</button>'
    + '</div>';
  document.body.appendChild(d);
  layers.push({el:d, to:null});
  var b = d.querySelector('button');
  b.focus();
  b.addEventListener('click', function(){ remove(d); });
  fx.glow();
  fx.rain(40);
  fx.burstAt(Math.floor(viewSize().w/2), Math.floor(viewSize().hh*0.4), 50);
};

/* ---------- combined: answered correctly ---------- */
fx.onCorrect = function(btn, pts, beforeRank){
  fx.glow(false);                       /* warm gold screen wash        */
  fx.rain(55);                          /* confetti rains full screen   */
  fx.burstAtEl(btn, 40);                /* + burst from the tapped card */
  fx.bigStamp('🌟');                    /* giant star stamps the middle */
  fx.pillFloat(pts);
  if (h.rankIdx() > beforeRank) fx.rankUp(D.RANKS[h.rankIdx()]);
};

/* ---------- combined: answered incorrectly — same scale, gentle tone ---------- */
fx.onWrong = function(btn){
  fx.glow(true);                        /* soft blue/lavender wash      */
  fx.rain(40, true);                    /* slow, gentle full-screen rain*/
  fx.burstAtEl(btn, 26, true);          /* small soft puff from the card*/
  fx.bigStamp('🌈', true);              /* comforting rainbow, not a win*/
};

/* ---------- cleanup: every screen render clears leftover effects ---------- */
fx.clearAll = function(){
  for (var i=0;i<layers.length;i++){
    clearTimeout(layers[i].to);
    remove(layers[i].el);
  }
  layers.length = 0;
  var pill = h.$('starPill');
  if (pill) pill.classList.remove('bump');
};

})(window.CAL);
